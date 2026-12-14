// ============================================================
// staff.js — the masters and the proctors, who wear the god's face
// ============================================================
// Everyone who works for the Academy goes masked: blank porcelain for the
// proctors, gilded for the masters. Masters teach the lessons and sit at
// the high table; proctors stand their posts by day and walk the quad
// with lanterns after curfew.
//
// After curfew, anywhere but the dormitory is out of bounds. A proctor who
// sees you there (close, in front of them, the statue not in the way)
// grows sure of you; look at the eye at the top of the screen. Stay in
// sight too long and you're caught. Break their line of sight and they
// lose you.
//
//   GW.staff.reset()             who should be here, now (on entering a place)
//   GW.staff.update(dt, ...)     every frame; returns "caught" when you are
//   GW.staff.lanterns            two lights, always in the scene

GW.staff = (function () {
  const api = { actors: [], suspicion: 0, chasing: false };
  let scene, block = -1, day = -1;
  const models = {};
  const PEOPLE = {
    "m-blade": { name: "The Master-at-Arms", mask: "master", height: 1.07, width: 1.12, hair: "#2a2a2c", style: "crop" },
    "m-lore": { name: "Master Orrin", mask: "master", height: 1.02, width: 1.0, hair: "#9a9690", style: "swept" },
    "m-guile": { name: "Mistress Sallow", mask: "master", height: 0.98, width: 0.92, hair: "#1d1819", style: "tail", lower: "skirt" },
    "m-grace": { name: "The Dancing Master", mask: "master", height: 1.03, width: 0.94, hair: "#cfc6b4", style: "long" },
    "m-nerve": { name: "The Warden", mask: "master", height: 1.05, width: 1.05, hair: "#4a4a4e", style: "crop" },
    "p1": { name: "A proctor", mask: "proctor", height: 1.04, width: 1.04, hair: "#141416", style: "crop" },
    "p2": { name: "A proctor", mask: "proctor", height: 1.02, width: 1.0, hair: "#141416", style: "swept" },
    "p3": { name: "A proctor", mask: "proctor", height: 1.03, width: 1.02, hair: "#141416", style: "crop" },
    "lib": { name: "Proctor Vane", mask: "proctor", height: 0.99, width: 0.95, hair: "#7a766f", style: "tail", lower: "skirt" },
  };
  const LESSON_SPOT = { blade: "drill", nerve: "vigil", grace: "grace", lore: "lesson", guile: "lesson" };

  // ---------- Masks ----------
  function maskTexture(kind) {
    const S = 512, cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const g = cv.getContext("2d");
    const { span, yMin } = PROTAGONIST_FACE_UV, K = S / span;
    const P = (x, y) => [(0.5 + x / span) * S, (1 - (y - yMin) / span) * S];
    const master = kind === "master";
    g.fillStyle = master ? "#cdbf9c" : "#e4e0d8"; g.fillRect(0, 0, S, S);
    // soft modelling, so it reads as a hard shell over a face
    const blob = (x, y, rx, ry, rgba) => {
      const [cx, cy] = P(x, y), gr = g.createRadialGradient(cx, cy, 0, cx, cy, rx * K);
      gr.addColorStop(0, rgba); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.translate(-cx, -cy);
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rx * K, 0, Math.PI * 2); g.fill(); g.restore();
    };
    blob(-0.55, -0.45, 0.25, 0.3, "rgba(60,50,40,0.18)"); blob(0.55, -0.45, 0.25, 0.3, "rgba(60,50,40,0.18)");
    blob(0, 0.4, 0.5, 0.25, "rgba(255,255,255,0.25)");
    // the eye slits: narrow and black
    for (const s of [-1, 1]) {
      g.fillStyle = "#050405";
      g.beginPath();
      const a = P(s * 0.2, -0.05), b = P(s * 0.42, 0.05), c = P(s * 0.64, -0.02), d = P(s * 0.42, -0.08);
      g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1] - 0.02 * K, c[0], c[1]); g.quadraticCurveTo(d[0], d[1] + 0.02 * K, a[0], a[1]);
      g.fill();
      if (master) {
        g.strokeStyle = "#9a7a3a"; g.lineWidth = 0.018 * K;
        g.beginPath(); const e = P(s * 0.16, 0.12), f = P(s * 0.7, 0.1); g.moveTo(e[0], e[1]); g.quadraticCurveTo(P(s * 0.42, 0.24)[0], P(s * 0.42, 0.24)[1], f[0], f[1]); g.stroke();
      }
    }
    if (master) {
      // a gilt line down the brow and nose, and a closed mouth
      g.strokeStyle = "#a8843e"; g.lineWidth = 0.02 * K;
      g.beginPath(); let p = P(0, 0.75); g.moveTo(p[0], p[1]); p = P(0, -0.3); g.lineTo(p[0], p[1]); g.stroke();
      g.strokeStyle = "rgba(90,70,40,0.6)"; g.lineWidth = 0.012 * K;
      g.beginPath(); p = P(-0.12, -0.72); g.moveTo(p[0], p[1]); p = P(0.12, -0.72); g.lineTo(p[0], p[1]); g.stroke();
    } else {
      // proctors: a single black tear under the left eye, and nothing else
      g.fillStyle = "#151215"; g.beginPath();
      const t = P(-0.44, -0.2); g.ellipse(t[0], t[1], 0.02 * K, 0.06 * K, 0, 0, Math.PI * 2); g.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    return tex;
  }

  function build(id) {
    if (models[id]) return models[id];
    const P = PEOPLE[id], master = P.mask === "master";
    const model = GW.anim.build({
      skin: "#2c2a2e", hair: P.hair, hairStyle: P.style, peaks: 0.7, height: P.height, width: P.width, lower: P.lower || "trousers",
      lining: master ? 0x1c1a20 : 0x121214, liningDark: 0x0c0c0e, metal: master ? [0xc9a35a, 0x8d6c34] : [0x6d6f75, 0x404248],
      gem: master ? 0x5a1a1a : 0x101012, cord: 0x1a1a1a, sash: master ? 0x3a1418 : 0x101012, faceSize: 64, seed: id.length * 7,
    });
    const fm = model.userData.faceMat, tex = maskTexture(P.mask);
    fm.map.dispose(); fm.map = tex; fm.emissiveMap = tex; fm.emissiveIntensity = 0.3; fm.needsUpdate = true;
    models[id] = model;
    return model;
  }

  // ---------- Lanterns ----------
  api.init = function (s) {
    scene = s;
    api.lanterns = [0, 1].map(() => {
      const l = new THREE.PointLight(0xffc070, 0, 11, 1.6);
      scene.add(l);
      return l;
    });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0xffd08a });
    api.lanternMeshes = [0, 1].map(() => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), glassMat));
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.1, 4), new THREE.MeshLambertMaterial({ color: 0x1b1b20 }));
      cap.position.y = 0.16; cap.rotation.y = Math.PI / 4; g.add(cap);
      return g;
    });
  };

  // ---------- Who is here ----------
  function plan() {
    const P = GW.world.current, sp = P.staff || {}, out = [];
    const b = GW.clock.blockIndex(GW.state.minutes), d = GW.state.day, B = GW.school.B;
    for (const sec of ["A", "B"]) {
      const l = GW.school.lesson(d, b, sec);
      if (l && GW.school.SUBJECT[l].place === P.id && sp[LESSON_SPOT[l]]) out.push({ id: "m-" + l, spot: sp[LESSON_SPOT[l]], pose: l === "grace" ? "bow" : "behind", gesture: true });
    }
    if (P.id === "hall" && (b === B.dawn || b === B.midday || b === B.dusk) && sp.meal) {
      ["m-lore", "m-guile", "m-grace", "m-nerve"].forEach((id, i) => out.push({ id, spot: sp.meal[i], pose: "eat" }));
    }
    if (b !== B.curfew && sp.posts) {
      const who = P.id === "library" ? ["lib"] : P.id === "quad" ? ["p1", "p2"] : ["p3"];
      // (a proctor is not always at their post: some bells, nobody is watching the room at all)
      const away = (i) => ((d * 31 + b * 17 + P.id.length * 7 + i * 13 + (GW.cast.seed % 11)) % 10) < Math.max(0, 4 - (GW.schemes ? GW.schemes.level() * 1.5 : 0));      // (fewer empty posts when the Academy is afraid)
      sp.posts.forEach((s, i) => { if (who[i] && !away(i) && !out.some(o => o.id === who[i])) out.push({ id: who[i], spot: s, pose: "behind" }); });
    }
    if (b === B.curfew && P.id === "quad" && sp.patrol) {
      out.push({ id: "p1", patrol: 0, pose: "stand" }, { id: "p2", patrol: Math.floor(sp.patrol.length / 2), pose: "stand" });
    }
    if (b === B.curfew && P.id === "dorm" && sp.posts) out.push({ id: "p3", spot: sp.posts[0], pose: "behind" });
    return out;
  }

  api.reset = function () {
    for (const a of api.actors) scene.remove(a.model);
    api.actors = [];
    api.suspicion = 0; api.chasing = false;
    block = GW.clock.blockIndex(GW.state.minutes); day = GW.state.day;
    for (const p of plan()) {
      const model = build(p.id);
      const a = { id: p.id, info: PEOPLE[p.id], model, rig: GW.anim.create(model), plan: p, pos: new THREE.Vector3(), yaw: 0, speed: 0, wp: p.patrol || 0, lookYaw: 0 };
      if (p.spot) { a.pos.set(p.spot.x, GW.world.heightAt(p.spot.x, p.spot.z), p.spot.z); a.yaw = Math.atan2(p.spot.fx - p.spot.x, p.spot.fz - p.spot.z); }
      else { const w = GW.world.current.staff.patrol[a.wp]; a.pos.set(w.x, 0, w.z); }
      GW.anim.temper(a.rig, p.id.charAt(0) === "m" ? ["proud", "bookish"] : ["watchful", "proud"], p.id.length * 31 + p.id.charCodeAt(p.id.length - 1));
      if (p.pose === "sit" || p.pose === "eat") { for (const k in a.rig.w) a.rig.w[k] = 0; a.rig.w[p.pose] = 1; }
      scene.add(model);
      api.actors.push(a);
    }
    api.lanterns.forEach((l, i) => { l.intensity = 0; if (api.lanternMeshes[i].parent) api.lanternMeshes[i].parent.remove(api.lanternMeshes[i]); });
    api.actors.filter(a => a.plan.patrol !== undefined).forEach((a, i) => {
      if (!api.lanternMeshes[i]) return;
      a.lantern = i;
      a.model.userData.elbowR.add(api.lanternMeshes[i]);
      api.lanternMeshes[i].position.set(0, -0.42, 0.05);
    });
  };

  // ---------- Sight ----------
  // can this proctor see the point? close and in front, and the statue not in the way
  const blockedByStatue = (a, p) => {
    if (GW.world.current.id !== "quad") return false;
    const dx = p.x - a.pos.x, dz = p.z - a.pos.z, L2 = dx * dx + dz * dz;
    const t = GW.clamp(-(a.pos.x * dx + a.pos.z * dz) / L2, 0, 1);
    return Math.hypot(a.pos.x + dx * t, a.pos.z + dz * t) < 2.6;
  };
  api.sees = function (a, p, range) {
    const dx = p.x - a.pos.x, dz = p.z - a.pos.z, d = Math.hypot(dx, dz);
    if (d > (range || 10) * GW.weather.sight()) return 0;      // fog and rain hide you
    const off = Math.abs(GW.angleDelta(a.yaw, Math.atan2(dx, dz)));
    if (d > 2.2 && off > 0.95) return 0;
    if (blockedByStatue(a, p)) return 0;
    const far = d / GW.weather.sight();
    return far < 4 ? 1.7 : far < 7 ? 1.0 : 0.6;        // how fast they grow sure
  };

  // ---------- Each frame ----------
  api.update = function (dt, time, player, camera) {
    const b = GW.clock.blockIndex(GW.state.minutes);
    if (b !== block || GW.state.day !== day) api.reset();
    const oob = GW.school.outOfBounds(GW.world.current.id, GW.state.minutes), out = oob && GW.mode() === "play";
    if (out) GW.state.wentOut = GW.state.minutes >= 22 * 60 ? GW.state.day : GW.state.day - 1;   // which night you were out
    let seenBy = null, rate = 0;
    for (const a of api.actors) {
      let pose = a.plan.pose, look = null, gesture = 0;
      if (a.plan.patrol !== undefined) {
        const route = GW.world.current.staff.patrol;
        let tgt = route[a.wp];
        const r = out ? api.sees(a, player.pos) : 0;
        if (r > 0) { seenBy = a; rate = Math.max(rate, r); }
        if (api.chasing && a === api.chaser) tgt = player.pos;
        const dx = tgt.x - a.pos.x, dz = tgt.z - a.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.4 && !(api.chasing && a === api.chaser)) a.wp = (a.wp + 1) % route.length;
        const pace = api.chasing && a === api.chaser ? 2.6 : 1.05;
        a.speed = GW.lerp(a.speed, d > 0.4 ? pace : 0, GW.ease(4, dt));
        a.yaw += GW.angleDelta(a.yaw, Math.atan2(dx, dz)) * GW.ease(api.chasing && a === api.chaser ? 8 : 3, dt);
        a.pos.x += Math.sin(a.yaw) * a.speed * dt; a.pos.z += Math.cos(a.yaw) * a.speed * dt;
        GW.world.resolve(a.pos, 0.32);
        // they look about as they walk
        a.lookYaw = Math.sin(time * 0.7 + a.wp) * 0.6;
        if (r > 0) look = player.pos;
        const L = api.lanterns[a.lantern];
        if (L) { api.lanternMeshes[a.lantern].getWorldPosition(L.position); L.intensity = 1.4 + 0.15 * Math.sin(time * 11 + a.wp); }
      } else if (a.plan.gesture) {
        gesture = Math.floor(time / 4) % 2 ? 0.9 : 0;
        if (a.plan.pose === "bow") pose = Math.floor(time / 3.2) % 3 === 0 ? "bow" : "stand";
      }
      // the masters and proctors don't move aside for a first-year
      if (!api.chasing || a !== api.chaser) {
        const px = player.pos.x - a.pos.x, pz = player.pos.z - a.pos.z, pd = Math.hypot(px, pz);
        if (pd < 0.68 && pd > 1e-4) { player.pos.x += px / pd * (0.68 - pd); player.pos.z += pz / pd * (0.68 - pd); GW.world.resolve(player.pos, player.radius); }
      }
      const lookYaw = look ? GW.clamp(GW.angleDelta(a.yaw, Math.atan2(look.x - a.pos.x, look.z - a.pos.z)), -1.1, 1.1) : a.plan.patrol !== undefined ? a.lookYaw : 0;
      const bob = GW.anim.update(a.rig, dt, a.speed, { pose, lookYaw, gesture, heading: a.yaw, seatY: a.plan.spot && a.plan.spot.sitY });
      a.model.position.set(a.pos.x, a.pos.y + bob, a.pos.z);
      a.model.rotation.y = a.yaw;
    }
    // a friend keeping watch: a whistle when a lantern comes your way, and they draw some of the looking
    const watcher = out && GW.bonds.watcher(GW.state.day, b) != null && GW.people.actors.find(x => x.id === GW.bonds.watcher(GW.state.day, b) && !(x.hidden > 0));
    if (watcher) {
      api.whistle = (api.whistle || 0) - dt;
      const close = api.actors.find(x => x.plan.patrol !== undefined && Math.hypot(x.pos.x - player.pos.x, x.pos.z - player.pos.z) < 11);
      if (close && api.whistle <= 0) { api.whistle = 18; GW.ui.toast(watcher.st.first + " whistles, low", "A lantern, coming your way."); GW.ui.buzz(30); }
      rate *= 0.6;
    }
    if (GW.year.boon("nerve")) rate *= 0.75;
    // how sure they are that someone's out of bed (held still while you're reading or talking)
    if (oob && !out) return null;
    if (seenBy) {
      api.suspicion = Math.min(1, api.suspicion + dt * rate * 0.55);
      if (api.suspicion > 0.35) { api.chasing = true; api.chaser = seenBy; }
    } else {
      api.suspicion = Math.max(0, api.suspicion - dt * 0.22);
      if (api.suspicion === 0) api.chasing = false;
    }
    if (!oob) { api.suspicion = 0; api.chasing = false; }
    if (api.chasing && api.chaser && Math.hypot(api.chaser.pos.x - player.pos.x, api.chaser.pos.z - player.pos.z) < 1.0) api.suspicion = 1;
    return api.suspicion >= 1 ? "caught" : null;
  };
  api.setGlow = function (k) { for (const a of api.actors) a.model.userData.faceMat.emissiveIntensity = 0.3 * k; };
  return api;
})();
