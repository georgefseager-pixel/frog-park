// ============================================================
// weather.js — rain, snow, fog, cloud and storm over the quad
// ============================================================
// Each day has its weather, dealt from the year's seed, so a replayed year
// rains on the same days. The term sets the odds: the Term of Ash is grey and
// wet, the Term of Frost brings snow, the Term of Embers brings storms.
// Within a day it moves with the hours: rain comes and goes, morning fog
// lifts by mid-morning and gathers again at dusk.
//
// It matters: fog and rain cut how far the proctors can see after curfew
// (GW.weather.sight()), so a foggy night is a good night to be out.
//
//   GW.weather.build(scene)           once, after the sky
//   GW.weather.update(dt, camera)     every frame, after GW.sky.update
//   GW.weather.now()                  { kind, rain, snow, fog, cloud, wind, storm }
//   GW.weather.sight()                1 in clear air, down to ~0.5 in thick fog
//   GW.weather.word()                 "Rain", "Fog", ... ("" when clear)
//   ?weather=rain                     (test) force a kind

GW.weather = (function () {
  const api = {};
  const KINDS = ["clear", "overcast", "rain", "storm", "fog", "snow"];
  const ODDS = [
    { clear: 3, overcast: 3, rain: 3, fog: 2 },              // Ash
    { clear: 2, overcast: 3, snow: 4, fog: 2 },              // Frost
    { clear: 3, overcast: 2, rain: 2, storm: 2, fog: 1 },    // Embers
  ];
  const forced = new URLSearchParams(location.search).get("weather");

  // ---------- the day's weather ----------
  let dayOf = -1, plan = null, snap = false;
  api.cover = 0; api.wet = 0;
  const key = () => GW.state.seed + ":" + GW.state.day;
  function dealt(day) {
    if (forced && KINDS.includes(forced)) return { kind: forced, from: 0, to: 24, amount: 1 };
    if (day <= 1) return { kind: "clear", from: 0, to: 0, amount: 0 };   // the first day is fair
    const r = GW.rng(((GW.state.seed || 1) ^ (day * 7919)) >>> 0);
    r(); r();
    const odds = ODDS[GW.year.term(day) - 1];
    let total = 0; for (const k in odds) total += odds[k];
    let pick = r() * total, kind = "clear";
    for (const k in odds) { pick -= odds[k]; if (pick <= 0) { kind = k; break; } }
    // a storm comes in the evening; rain and snow at any time
    const from = kind === "storm" ? 15 + r() * 4 : 5 + r() * 12;
    const to = kind === "storm" ? from + 4 + r() * 5 : from + 3 + r() * 9;
    return { kind, from, to, amount: 0.55 + r() * 0.45 };
  }
  api.today = (day) => dealt(day || GW.state.day).kind;

  // what the weather wants to be at this hour
  const want = { rain: 0, snow: 0, fog: 0, cloud: 0.1, wind: 0.25, storm: 0 };
  const cur = { kind: "clear", rain: 0, snow: 0, fog: 0, cloud: 0.1, wind: 0.25, storm: 0 };
  function aim(h) {
    const p = plan, k = p.kind;
    // 0..1 for how far into the wet spell we are, easing in and out over half an hour
    const on = GW.clamp(Math.min(h - p.from, p.to - h) / 0.5 + 0.5, 0, 1);
    want.rain = want.snow = want.fog = want.storm = 0; want.cloud = 0.1; want.wind = 0.25;
    if (k === "overcast") { want.cloud = 0.7; want.wind = 0.45; }
    else if (k === "rain") { want.cloud = 0.6 + 0.3 * on; want.rain = on * p.amount; want.wind = 0.35 + 0.2 * on; }
    else if (k === "storm") { want.cloud = 0.65 + 0.35 * on; want.rain = on; want.storm = on; want.wind = 0.5 + 0.5 * on; }
    else if (k === "snow") { want.cloud = 0.7; want.snow = on * p.amount; want.wind = 0.3; }
    else if (k === "fog") {
      // thick at dawn and after dusk, thin in the middle of the day
      const mid = GW.clamp(Math.min(h - 9.5, 18.5 - h) / 1.5, 0, 1);
      want.fog = 1 - 0.7 * mid; want.cloud = 0.5; want.wind = 0.1;
    }
  }
  // a line for the bell's note: the day's weather at dawn; at curfew, whether
  // the night will hide you
  const DAWN = {
    overcast: "Low cloud sits on the towers.",
    rain: "Rain on the way, by the look of the sky.",
    storm: "The air is heavy and still. A storm by evening.",
    fog: "Fog lies on the quad. The proctors see less in it.",
    snow: "Snow in the air.",
  };
  api.forecast = function (when) {
    if (dayOf !== key()) { dayOf = key(); plan = dealt(GW.state.day); }
    if (when === "dawn") return DAWN[api.today()] || "";
    if (when === "curfew") {
      const h = 21.5; aim(h);
      const fog = want.fog, wet = Math.max(want.rain, want.snow);
      aim(GW.clock.hours());
      if (fog > 0.5) return "Fog tonight: the proctors won't see far.";
      if (wet > 0.4) return (want.snow > want.rain ? "Snow" : "Rain") + " tonight: the proctors won't see far.";
    }
    return "";
  };
  api.now = () => cur;
  api.word = () => cur.storm > 0.4 ? "Storm" : cur.rain > 0.15 ? "Rain" : cur.snow > 0.15 ? "Snow" : cur.fog > 0.3 ? "Fog" : cur.cloud > 0.55 ? "Overcast" : "";
  api.sight = () => 1 - 0.45 * cur.fog - 0.15 * cur.rain - 0.1 * cur.snow;

  // ---------- falling things ----------
  // Each drop is a little quad, drawn wholly on the GPU: its place in a box
  // around the camera is fixed, and the shader moves it down (wrapping round)
  // with time, so nothing is touched per frame but two uniforms.
  const BOX = 16, HIGH = 9, COUNT = 2200;
  let rain, snow;
  const VERT = [
    "attribute vec3 seed; attribute vec2 corner;",
    "uniform float time, speed, len, width, sway; uniform vec3 centre; uniform vec2 wind;",
    "varying vec2 vUv; varying float vFade;",
    "void main(){",
    "  vec3 p = seed;",
    "  float fall = time * speed * (0.8 + 0.4 * fract(seed.x * 7.3));",
    "  p.y = mod(seed.y - fall, " + HIGH.toFixed(1) + ") - 2.0;",
    "  p.xz += wind * fall * 0.06 + sway * vec2(sin(time * 1.3 + seed.z), cos(time * 1.1 + seed.x)) ;",
    "  p.xz = mod(p.xz - centre.xz + " + (BOX / 2).toFixed(1) + ", " + BOX.toFixed(1) + ") - " + (BOX / 2).toFixed(1) + " + centre.xz;",
    "  p.y += centre.y - 3.0 + corner.y * len;",
    "  p.xz -= wind * 0.06 * corner.y * len;",
    "  vec4 mv = viewMatrix * vec4(p, 1.0);",
    "  mv.x += corner.x * width;",
    "  vUv = corner; vFade = clamp(1.0 - length(p.xz - centre.xz) / " + (BOX / 2).toFixed(1) + ", 0.0, 1.0) * clamp((p.y - 0.0) * 2.0, 0.0, 1.0);",
    "  gl_Position = projectionMatrix * mv;",
    "}",
  ].join("\n");
  const FRAG_RAIN = "uniform vec3 colour; uniform float opacity; varying vec2 vUv; varying float vFade;" +
    "void main(){ float a = (1.0 - vUv.x * vUv.x) * sqrt(vUv.y); gl_FragColor = vec4(colour, a * opacity * vFade); }";
  const FRAG_SNOW = "uniform vec3 colour; uniform float opacity; varying vec2 vUv; varying float vFade;" +
    "void main(){ vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0); float a = 1.0 - smoothstep(0.35, 1.0, length(q)); gl_FragColor = vec4(colour, a * opacity * vFade); }";

  function drops(frag, o) {
    const r = GW.rng(o.seed), seeds = [], corners = [], idx = [];
    for (let i = 0; i < COUNT; i++) {
      const x = (r() - 0.5) * BOX, y = r() * HIGH, z = (r() - 0.5) * BOX;
      for (const [cx, cy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { seeds.push(x, y, z); corners.push(cx, cy); }
      const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(seeds, 3));   // three wants one; the shader uses seed
    g.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 3));
    g.setAttribute("corner", new THREE.Float32BufferAttribute(corners, 2));
    g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }, speed: { value: o.speed }, len: { value: o.len }, width: { value: o.width }, sway: { value: o.sway },
        centre: { value: new THREE.Vector3() }, wind: { value: new THREE.Vector2() },
        colour: { value: new THREE.Color(o.colour) }, opacity: { value: 0 },
      },
      vertexShader: VERT, fragmentShader: frag, transparent: true, depthWrite: false,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5;
    return mesh;
  }

  let scene;
  api.build = function (sc) {
    scene = sc;
    rain = drops(FRAG_RAIN, { seed: 31, speed: 15, len: 0.55, width: 0.012, sway: 0, colour: 0xc8d3e4 });
    snow = drops(FRAG_SNOW, { seed: 32, speed: 1.2, len: 0.07, width: 0.035, sway: 0.4, colour: 0xf6f8fc });
    scene.add(rain); scene.add(snow);
  };

  // ---------- lightning ----------
  let boltIn = 8, bolt = 0;
  const grey = new THREE.Color(), ahead = new THREE.Vector3();
  function drift(dt) {
    const k = Math.min(1, dt * 0.35);
    for (const n of ["rain", "snow", "fog", "cloud", "wind", "storm"]) cur[n] += (want[n] - cur[n]) * k;
    cur.kind = plan.kind;
  }

  api.update = function (dt, camera, mode) {
    const s = GW.state;
    if (key() !== dayOf) {
      const first = dayOf === -1;
      dayOf = key(); plan = dealt(s.day);
      aim(GW.clock.hours());
      if (first) { Object.assign(cur, want); snap = true; }      // no fading in on a load
    }
    aim(GW.clock.hours());
    drift(dt);
    // what lies on the ground: snow gathers and melts slowly, rain dries slowly
    const sett = (v, to, up, down) => v + GW.clamp(to - v, -down * dt, up * dt);
    if (snap) { api.cover = Math.min(1, cur.snow * 1.4); api.wet = Math.min(1, cur.rain * 1.4); snap = false; }
    api.cover = sett(api.cover, Math.min(1, cur.snow * 1.4), 0.02, 0.006);
    api.wet = sett(api.wet, Math.min(1, cur.rain * 1.4 + cur.snow * 0.2 * (1 - api.cover)), 0.05, 0.01);
    const indoor = GW.sky.indoor, t = performance.now() / 1000;
    const low = GW.quality && GW.quality.level >= 3;

    // falling rain and snow, outdoors only
    const wx = Math.sin(t * 0.13) * cur.wind * 6, wz = cur.wind * 4;
    // the box of drops sits a little ahead of the camera, where you're looking
    camera.getWorldDirection(ahead); ahead.y = 0; ahead.normalize();
    ahead.multiplyScalar(BOX * 0.3).add(camera.position);
    for (const [m, amt, op] of [[rain, cur.rain, 0.6], [snow, cur.snow, 0.95]]) {
      m.visible = !indoor && amt > 0.02;
      if (!m.visible) continue;
      const u = m.material.uniforms;
      u.time.value = t; u.centre.value.copy(ahead); u.wind.value.set(wx, wz);
      u.opacity.value = op * Math.min(1, amt * 1.4);
      // fewer drops when the rain is light or the phone is struggling
      m.geometry.setDrawRange(0, 6 * Math.round(COUNT * (low ? 0.55 : 1) * (0.35 + 0.65 * amt)));
    }

    // the light: cloud greys and dims the sky; fog closes in
    if (!indoor) {
      const dome = GW.sky.domeColours();
      const night = GW.sky.night, cl = cur.cloud;
      grey.setRGB(0.55, 0.57, 0.6).multiplyScalar(1 - 0.85 * night);
      const g = Math.max(0, cl - 0.2) * 0.75 + cur.fog * 0.5;
      dome.top.lerp(grey, g * 0.8); dome.horizon.lerp(grey, g);
      GW.scene.fog.color.copy(dome.horizon);
      const dim = GW.clamp((cl - 0.25) / 0.7, 0, 1) * 0.75 + cur.fog * 0.2;
      GW.sky.sun.intensity *= 1 - Math.min(0.85, dim);
      GW.sky.hemi.intensity *= 1 + 0.25 * dim * (1 - night);      // flat, shadowless light under cloud
      GW.sky.stars(1 - Math.min(1, cl * 1.3 + cur.fog));
      const f = cur.fog, wet = Math.max(cur.rain, cur.snow);
      GW.scene.fog.near = GW.lerp(26, 3, f) * (1 - 0.35 * wet);
      GW.scene.fog.far = GW.lerp(165, 34, f) * (1 - 0.4 * wet);
    }

    // lightning: a white flash on the stones, then the thunder
    if (cur.storm > 0.4 && mode !== "title") {
      boltIn -= dt;
      if (boltIn <= 0) {
        boltIn = 7 + Math.random() * 16;
        bolt = 1;
        if (!indoor) GW.fx.flash("#dfe6ff", 0.22);
        GW.music.thunder(indoor || Math.random() < 0.5);
      }
    }
    if (bolt > 0) {
      bolt = Math.max(0, bolt - dt * 3.5);
      if (!indoor) GW.sky.hemi.intensity += bolt * bolt * 2.2;
    }
  };
  return api;
})();
