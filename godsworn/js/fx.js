// ============================================================
// fx.js — juice: sound, shake, flashes, sparks and little rewards
// ============================================================
// Everything here is made on the spot (no sound files): a WebAudio synth
// for bells, chimes, clangs, thuds and footsteps, played through a stone
// room's echo; a camera shake; full-screen flashes and a vignette; and
// floating "+5 merit" / "Lore +1" / "▲ 3 in the Standing" rewards, which
// it notices by itself by watching the saved numbers change.
//
//   GW.fx.play(name, opts)   a sound: tap page choose bell good great bad hit
//                            clang hurt whoosh heart dread step door coin stamp
//   GW.fx.shake(amount)      0..1, adds to the camera's trauma
//   GW.fx.flash(colour, a)   the whole screen, for a moment
//   GW.fx.pulse(colour)      the edges of the screen
//   GW.fx.pop(text, kind)    a floating reward (kind: good / bad / skill / rank / heart)

GW.fx = (function () {
  const api = {};
  const reduce = matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- sound ----------
  let ctx = null, master = null, dry = null, wet = null, noise = null, unlocked = false;
  api.soundOn = () => GW.state.settings.sound !== false;
  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain(); master.gain.value = api.soundOn() ? 0.8 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    dry = ctx.createGain(); dry.connect(master);
    // a stone room: a convolver fed with decaying noise
    const verb = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 2.4), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = 0.32; wet.connect(verb); verb.connect(master);
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    noise = nb;
    return ctx;
  }
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === "suspended") ctx.resume();
    if (!unlocked) {          // older iPhones: a silent sound inside the first touch opens the door
      const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination);
      try { b.start(0); } catch (e) { /* fine */ }
      unlocked = true;
    }
  }
  api.setSound = function (on) {
    GW.state.settings.sound = !!on;
    if (master) master.gain.value = on ? 0.8 : 0;
  };

  // for the score, the weather and the voices (music.js): the context and the shared buses
  api.audio = () => (ctx && ctx.state === "running") ? { ctx, master, wet, noise } : null;

  // one voice: an oscillator with a quick attack and an exponential fall
  function tone(type, f, t0, dur, gain, o) {
    o = o || {};
    const os = ctx.createOscillator(), g = ctx.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t0);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + (o.glide || dur));
    if (o.detune) os.detune.value = o.detune;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    os.connect(g); route(g, o.verb);
    os.start(t0); os.stop(t0 + dur + 0.05);
  }
  function hiss(t0, dur, gain, filter, f, q, o) {
    o = o || {};
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.playbackRate.value = o.rate || 1;
    fl.type = filter; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q || 1;
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl); fl.connect(g); route(g, o.verb);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
  }
  function route(node, verb) {
    node.connect(dry);
    if (verb) { const s = ctx.createGain(); s.gain.value = verb; node.connect(s); s.connect(wet); }
  }

  const SOUNDS = {
    // the interface
    tap(t) { tone("triangle", 740, t, 0.07, 0.07, { to: 520 }); hiss(t, 0.03, 0.03, "highpass", 3000); },
    page(t) { hiss(t, 0.12, 0.05, "bandpass", 1800, 0.8, { to: 3200 }); },
    choose(t) { tone("triangle", 392, t, 0.16, 0.08, { verb: 0.3 }); tone("sine", 784, t + 0.03, 0.2, 0.04, { verb: 0.3 }); },
    // the four courtesies each have a note, so a sequence is a little tune
    note(t, o) { const f = [392, 494, 587, 784][(o.k || 0) % 4]; tone("triangle", f, t, 0.5, 0.09, { verb: 0.6 }); tone("sine", f * 2, t, 0.3, 0.025, { verb: 0.6 }); },
    coin(t) { tone("sine", 1320, t, 0.14, 0.06, { verb: 0.4 }); tone("sine", 1760, t + 0.06, 0.22, 0.05, { verb: 0.5 }); },
    // the hours: a big bronze bell, far off across the quad (o.n strokes)
    bell(t, o) {
      const n = (o && o.n) || 1, f0 = (o && o.f) || 196;
      for (let k = 0; k < n; k++) {
        const s = t + k * 1.7;
        const P = [[0.5, 0.20, 4.2], [1, 0.16, 3.2], [1.19, 0.09, 2.6], [1.5, 0.06, 2.0], [2, 0.06, 1.7], [2.74, 0.035, 1.2], [3.76, 0.02, 0.8], [5.4, 0.012, 0.5]];
        for (const [r, a, d] of P) tone("sine", f0 * r, s, d, a * 0.55, { attack: 0.004, verb: 0.9, detune: (Math.random() - 0.5) * 6 });
        hiss(s, 0.06, 0.04, "bandpass", 2400, 2, { verb: 0.6 });
      }
    },
    // doing well, and doing very well
    good(t) { tone("sine", 659, t, 0.35, 0.09, { verb: 0.6 }); tone("sine", 988, t + 0.08, 0.5, 0.08, { verb: 0.6 }); },
    great(t) {
      [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, t + i * 0.075, 0.6, 0.07, { verb: 0.7 }));
      tone("sine", 2093, t + 0.3, 0.8, 0.03, { verb: 1 });
    },
    // something went wrong
    bad(t) { tone("sine", 140, t, 0.35, 0.18, { to: 70 }); hiss(t, 0.18, 0.06, "lowpass", 600); },
    // steel on steel
    clang(t) {
      for (const [f, a, d] of [[880, 0.07, 0.35], [1327, 0.05, 0.3], [2103, 0.04, 0.25], [3311, 0.02, 0.18]]) tone("square", f, t, d, a * 0.5, { verb: 0.5 });
      hiss(t, 0.08, 0.12, "bandpass", 4200, 1.5, { verb: 0.4 });
    },
    hit(t) { hiss(t, 0.09, 0.12, "bandpass", 1200, 1.2); tone("triangle", 260, t, 0.12, 0.1, { to: 120 }); },
    hurt(t) { tone("sine", 95, t, 0.3, 0.25, { to: 45 }); hiss(t, 0.15, 0.12, "lowpass", 900); },
    whoosh(t) { hiss(t, 0.22, 0.07, "bandpass", 500, 1.2, { to: 2600, attack: 0.06 }); },
    // a warm chord, slow to arrive
    heart(t) { [220, 277, 330, 440].forEach((f, i) => tone("sine", f, t + i * 0.05, 1.6, 0.05, { attack: 0.25, verb: 0.8 })); },
    // a low swell: bodies, culls, being caught
    dread(t) {
      tone("sawtooth", 55, t, 2.6, 0.06, { attack: 0.6, detune: -8, verb: 0.6 });
      tone("sawtooth", 55, t, 2.6, 0.06, { attack: 0.6, detune: 9, verb: 0.6 });
      tone("sine", 41, t, 2.8, 0.18, { attack: 0.4 });
      hiss(t, 1.6, 0.04, "lowpass", 300, 1, { attack: 0.5, verb: 0.8 });
    },
    // a great door, or a stamp on parchment
    door(t) { hiss(t, 0.35, 0.05, "bandpass", 300, 3, { to: 180, attack: 0.05, verb: 0.5 }); tone("sine", 70, t + 0.28, 0.25, 0.2, { to: 45, verb: 0.4 }); },
    stamp(t) { tone("sine", 120, t, 0.18, 0.22, { to: 60 }); hiss(t, 0.06, 0.1, "lowpass", 2000, 1, { verb: 0.3 }); },
    // a crow: a harsh, falling caw (o.n of them), and wings going up
    caw(t, o) {
      const v = o.v == null ? 1 : o.v, f = 640 * (o.f || 1);
      for (let k = 0; k < (o.n || 1); k++) {
        const s = t + k * 0.34;
        tone("sawtooth", f, s, 0.24, 0.045 * v, { to: f * 0.68, attack: 0.02, verb: 0.7 });
        tone("square", f * 1.9, s, 0.18, 0.01 * v, { to: f * 1.3, attack: 0.02, verb: 0.5 });
        hiss(s, 0.2, 0.03 * v, "bandpass", 1500, 3, { attack: 0.02, verb: 0.5 });
      }
    },
    flap(t, o) {
      const v = o.v == null ? 1 : o.v;
      for (let k = 0; k < 5; k++) hiss(t + k * 0.085, 0.07, 0.07 * v * (1 - k * 0.12), "lowpass", 700, 1, { attack: 0.015 });
    },
    // shouldering into someone: cloth and a grunt of air
    sit(t) { hiss(t, 0.16, 0.04, "lowpass", 520, 0.8); tone("sine", 96, t + 0.04, 0.14, 0.07, { to: 70 }); tone("triangle", 230, t + 0.02, 0.18, 0.015, { to: 205 }); },
    eat(t) { [0, 0.22, 0.5, 0.9, 1.3].forEach((d, i) => { tone("triangle", 2300 + i * 170, t + d, 0.09, 0.025, { verb: 0.3 }); hiss(t + d, 0.04, 0.02, "highpass", 4200); }); },
    bump(t) { hiss(t, 0.14, 0.06, "lowpass", 380, 0.8); tone("sine", 82, t, 0.1, 0.05); },
    // feet: gravel outside, stone within
    step(t, o) {
      const inside = o && o.inside;
      if (inside) { hiss(t, 0.05, 0.035, "bandpass", 900, 1.5, { verb: 0.25 }); tone("sine", 110, t, 0.05, 0.03); }
      else hiss(t, 0.09, 0.03, "bandpass", 2600, 0.7, { rate: 0.7 });
    },
  };
  let lastPlay = {};
  api.play = function (name, o) {
    if (!api.soundOn() || !ctx || ctx.state !== "running" || !SOUNDS[name]) return;
    const now = ctx.currentTime;
    if (lastPlay[name] && now - lastPlay[name] < 0.03) return;      // the same sound twice in a frame is one sound
    lastPlay[name] = now;
    try { SOUNDS[name](now + 0.01, o || {}); } catch (e) { /* never let a sound break the game */ }
  };

  api.audioState = () => ctx ? ctx.state : "none";
  api.sounds = () => Object.keys(SOUNDS);
  api.test = (name) => { ensure(); SOUNDS[name](ctx.currentTime + 0.01, {}); };    // for checking: errors are not swallowed

  // ---------- the camera: trauma, shaken ----------
  let trauma = 0, kick = 0;
  const saved = { x: 0, y: 0, z: 0, rz: 0, fov: 0 };
  api.shake = function (a) { if (!reduce) trauma = Math.min(1, trauma + a); };
  api.kick = function (a) { kick = Math.max(kick, a); };            // a punch of field of view
  let fovRun = 0;
  // called just before the frame is drawn, and undone just after
  api.apply = function (camera, dt, running) {
    trauma = Math.max(0, trauma - dt * 1.6);
    kick = Math.max(0, kick - dt * 3);
    fovRun = GW.lerp(fovRun, running ? 1 : 0, GW.ease(running ? 2.5 : 4, dt));
    const s = trauma * trauma, t = performance.now() / 1000;
    saved.x = camera.position.x; saved.y = camera.position.y; saved.z = camera.position.z; saved.rz = camera.rotation.z; saved.fov = camera.fov;
    if (s > 0.001) {
      camera.position.x += Math.sin(t * 41.3) * 0.12 * s;
      camera.position.y += Math.sin(t * 37.1 + 1.3) * 0.09 * s;
      camera.position.z += Math.sin(t * 45.7 + 2.1) * 0.12 * s;
      camera.rotation.z += Math.sin(t * 29.3 + 0.7) * 0.035 * s;
    }
    const extra = fovRun * 4.5 + kick * 6;
    if (extra > 0.01) { camera.fov += extra; camera.updateProjectionMatrix(); }
  };
  api.restore = function (camera) {
    camera.position.set(saved.x, saved.y, saved.z); camera.rotation.z = saved.rz;
    if (camera.fov !== saved.fov) { camera.fov = saved.fov; camera.updateProjectionMatrix(); }
  };

  // ---------- the screen ----------
  let flashEl, vigEl, popsEl;
  api.flash = function (colour, a) {
    if (reduce) a = (a || 0.5) * 0.4;
    flashEl.style.transition = "none"; flashEl.style.background = colour; flashEl.style.opacity = String(a || 0.5);
    void flashEl.offsetWidth;
    flashEl.style.transition = "opacity 0.7s ease-out"; flashEl.style.opacity = "0";
  };
  api.pulse = function (colour) {
    vigEl.style.setProperty("--vig", colour || "rgba(142, 31, 38, 0.85)");
    vigEl.classList.remove("on"); void vigEl.offsetWidth; vigEl.classList.add("on");
  };

  // ---------- a banner across the middle: a new day ----------
  let bannerT = 0;
  api.banner = function (title, sub) {
    const b = document.getElementById("banner");
    if (!b) return;
    b.innerHTML = "";
    const t = document.createElement("div"); t.className = "btitle"; t.textContent = title; b.appendChild(t);
    if (sub) { const s = document.createElement("div"); s.className = "bsub"; s.textContent = sub; b.appendChild(s); }
    b.classList.remove("on"); void b.offsetWidth; b.classList.add("on");
    clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove("on"), 3600);
  };
  // the day, and how the year stands
  api.dayBanner = function () {
    const d = GW.state.day, Y = GW.year;
    if (d > Y.DAYS) return;
    const left = Y.TERM - ((d - 1) % Y.TERM) - 1, t = Y.term(d);
    api.banner("Day " + d, Y.TERMS[t - 1].replace(/^the /, "The ") + " · " + (left ? (left === 1 ? "one day to the trial" : Y.num(left) + " days to the trial") : "the trial is today"));
  };

  // ---------- floating rewards ----------
  const queue = []; let popWait = 0;
  api.pop = function (text, kind) { if (queue.length < 8) queue.push({ text, kind: kind || "good" }); };
  function showPop(p) {
    const n = document.createElement("div");
    n.className = "pop " + p.kind; n.textContent = p.text;
    n.style.top = Math.min(4, popsEl.children.length) * 32 + "px";      // stack under any still rising
    popsEl.appendChild(n);
    setTimeout(() => n.remove(), 2300);
    if (p.kind === "good" || p.kind === "rank") api.play("coin");
    else if (p.kind === "skill") api.play("good");
    else if (p.kind === "bad" || p.kind === "fall") api.play("bad");
  }

  // ---------- watching the numbers ----------
  // merit, skills and your place: whatever changed them, you see it change
  let seen = null;
  api.rebase = function () {
    const s = GW.state;
    seen = { merit: s.merit, skills: Object.assign({}, s.skills), rank: rankNow() };
  };
  function rankNow() {
    const b = GW.state.board;
    if (!b || !b.order) return 0;
    const i = b.order.indexOf("me");
    return i < 0 ? 0 : i + 1;
  }
  const NAMES = { blade: "Blade", lore: "Lore", grace: "Grace", guile: "Guile", nerve: "Nerve" };
  function watch() {
    if (!seen) return api.rebase();
    const s = GW.state;
    if (s.merit !== seen.merit) {
      const d = s.merit - seen.merit;
      api.pop((d > 0 ? "+" : "−") + Math.abs(d) + " merit", d > 0 ? "good" : "bad");
      bump(d > 0);
      seen.merit = s.merit;
    }
    for (const k in NAMES) {
      const now = s.skills[k] || 0, was = seen.skills[k] || 0;
      if (now !== was) { if (Math.round(now) !== Math.round(was) && now > was) api.pop(NAMES[k] + " +" + Math.max(1, Math.round(now - was)), "skill"); seen.skills[k] = now; }
    }
    const r = rankNow();
    if (r && seen.rank && r !== seen.rank) {
      const up = r < seen.rank;
      api.pop((up ? "▲ " : "▼ ") + Math.abs(r - seen.rank) + " · " + GW.day.ordinal(r) + " in the Standing", up ? "rank" : "fall");
    }
    if (r) seen.rank = r;
  }
  // the clock panel glints when merit moves
  function bump(up) {
    const c = document.getElementById("clock");
    if (!c) return;
    c.classList.remove("glint", "dim"); void c.offsetWidth; c.classList.add(up ? "glint" : "dim");
  }

  // ---------- footsteps ----------
  let stride = 0;
  function feet(dt) {
    const p = GW.player;
    if (!p || p.held || p.speed < 0.3) { stride = 0.35; return; }
    stride += p.speed * dt;
    const len = p.speed > 3 ? 1.35 : 0.8;
    if (stride >= len) { stride = 0; api.play("step", { inside: GW.world.current && GW.world.current.id !== "quad" }); }
  }

  api.init = function () {
    flashEl = document.getElementById("flash"); vigEl = document.getElementById("vignette"); popsEl = document.getElementById("pops");
    for (const ev of ["pointerdown", "touchend", "keydown"]) addEventListener(ev, unlock, true);
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (e) { /* fine */ }
    });
    // every button sounds when pressed (the act button and choices have their own)
    addEventListener("pointerdown", e => {
      const b = e.target.closest && e.target.closest("button");
      if (!b || b.id === "btn-act" || b.closest("#talk-choices")) return;
      api.play("tap");
    }, true);
  };
  api.update = function (dt, mode) {
    popWait -= dt;
    if (queue.length && popWait <= 0) { showPop(queue.shift()); popWait = 0.42; }
    if (mode === "title" || mode === "create" || mode === "arrival" || mode === "ended") { seen = null; return; }
    watch();
    if (mode === "play") feet(dt);
  };
  return api;
})();
