// ============================================================
// crows.js — the Academy's crows
// ============================================================
// A small flock lives on the quad: on the merlons of the south wall, the
// gatehouse, the tower ledges, the buttresses of the cloister, the dead trees,
// the bench backs, the statue's shoulders, and down on the lawns, pecking.
// Come close (or run) and the near ones go up with a caw, wheel over the quad
// and settle somewhere else. At night most of them go off to roost.
//
// They know things. Over a death no one has found yet, two or three of them
// circle, low and patient, until someone does.
//
// The whole flock is three instanced meshes (bodies, left wings, right wings),
// so it costs three draw calls however many birds there are.
//
//   GW.crows.build(scene)            once
//   GW.crows.update(dt, time)        every frame (does nothing off the quad)
//   GW.crows.scare(x, z, r)          put up every crow within r of a point

GW.crows = (function () {
  const api = {};
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- where a crow can sit ----------
  const PERCH = [];
  const perch = (x, y, z, kind) => PERCH.push({ p: V(x, y, z), kind, taken: null });
  for (let x = -26; x <= 26; x += 2) if (Math.abs(x) > 6 && Math.abs(x) % 4 === 2) perch(x, 8.9, 22.6, "high");    // south wall merlons
  for (const x of [-4.5, -0.9, 2.7]) perch(x, 12.4, 21.8, "high");                                                    // the gatehouse
  for (const s of [-1, 1]) { perch(s * 15, 22.35, -21.3, "high"); perch(s * 19, 22.35, -21.3, "high"); }              // tower ledges
  for (const s of [-1, 1]) for (const i of [1, 3, 4, 7, 9]) perch(s * 21.82, 4.55, -22 + 4 * i, "mid");               // cloister buttresses
  for (const [x, z, h] of [[12.5, -10.5, 3.6], [-11, -12.5, 4.2], [-14.5, 14, 3.4], [16.5, 15.5, 3.9]]) perch(x, h + 0.02, z, "mid");   // dead trees
  for (const [x, z] of [[9, 3.6], [9, -3.6], [-9, 3.6], [-9, -3.6]]) perch(x - 0.6, 0.58, z, "low");                  // bench seats
  for (const s of [-1, 1]) perch(s * 0.56, 5.5, 0.0, "mid");                                                           // the Unseeing's shoulders
  for (const [x, z] of [[10, 8], [15, 6], [7, 15], [-12, 9], [-6, 16], [-15, 5], [11, -14], [16, -7], [-9, -16], [-16, -10]]) perch(x, 0.03, z, "ground");   // the lawns

  // ---------- the bird ----------
  function bodyGeometry() {
    const B = new GW.build.Builder(GW.rng(5));
    const ink = 0x14141a, beak = 0x2a2724;
    B.add(new THREE.OctahedronGeometry(1, 1), 0, 0.15, 0, ink, { sx: 0.11, sy: 0.1, sz: 0.21 });
    B.add(new THREE.IcosahedronGeometry(0.075, 0), 0, 0.24, 0.16, ink);
    B.add(new THREE.ConeGeometry(0.028, 0.11, 4), 0, 0.225, 0.27, beak, { rx: Math.PI / 2 });
    B.box(0.11, 0.018, 0.18, 0, 0.15, -0.24, ink, { rx: -0.2 });
    for (const s of [-1, 1]) B.box(0.014, 0.1, 0.014, s * 0.04, 0.05, 0.02, beak, { jitter: 0 });
    return B.geometry();
  }
  function wingGeometry(side) {
    // a flat, swept wing, the shoulder at the origin
    const pts = [[0, 0.07], [0.2, 0.05], [0.36, -0.04], [0.3, -0.12], [0.16, -0.16], [0, -0.12]];
    const pos = [], col = [];
    for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) {
      pos.push(side * pts[k][0], 0, pts[k][1]); col.push(0.08, 0.08, 0.1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

  // ---------- the flock ----------
  const birds = [];
  let bodies, wingL, wingR, group, count = 0;
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S1 = V(1.3, 1.3, 1.3);
  const AWAY = [V(-45, 22, -10), V(45, 24, 8), V(0, 26, 48), V(-20, 28, -50)];

  api.build = function (scene) {
    count = GW.quality && GW.quality.level >= 3 ? 7 : 10;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const wmat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    bodies = new THREE.InstancedMesh(bodyGeometry(), mat, count);
    wingL = new THREE.InstancedMesh(wingGeometry(-1), wmat, count);
    wingR = new THREE.InstancedMesh(wingGeometry(1), wmat, count);
    group = new THREE.Group(); group.name = "crows";
    for (const m of [bodies, wingL, wingR]) { m.frustumCulled = false; m.castShadow = true; group.add(m); }
    scene.add(group);
    const r = GW.rng(9);
    for (let i = 0; i < count; i++) {
      const b = { i, pos: V(), from: V(), to: V(), yaw: r() * 6.28, pitch: 0, bank: 0, flap: r() * 6, wing: 0,
        state: "perched", perch: null, t: 0, dur: 1, wait: 1 + r() * 6, circle: null, away: false, hop: 0, peck: 0 };
      // start on a free perch (ground ones only by day; the high ones keep the rest)
      const p = freePerch(b, i % 3 === 0 ? "ground" : null, r);
      sit(b, p);
      birds.push(b);
    }
  };

  function freePerch(b, kind, r, avoid) {
    r = r || Math.random;
    const night = GW.sky.night > 0.6;
    const ok = PERCH.filter(p => !p.taken && (!kind || p.kind === kind) && !(night && (p.kind === "ground" || p.kind === "low")) &&
      !(avoid && Math.hypot(p.p.x - avoid.x, p.p.z - avoid.z) < 9));
    return ok.length ? ok[Math.floor(r() * ok.length)] : PERCH.find(p => !p.taken) || PERCH[0];
  }
  function sit(b, p) {
    if (b.perch) b.perch.taken = null;
    b.perch = p; p.taken = b;
    b.pos.copy(p.p); b.state = "perched"; b.pitch = 0; b.bank = 0; b.wait = 2 + Math.random() * 8;
  }
  function fly(b, to, then) {
    if (b.perch) { b.perch.taken = null; b.perch = null; }
    b.state = "flying"; b.from.copy(b.pos); b.to.copy(to); b.then = then; b.t = 0;
    b.dur = Math.max(0.8, b.from.distanceTo(b.to) / 7.5);
  }
  function wheel(b, cx, cz, y, r, time, keep) {
    b.state = "circling";
    b.circle = { x: cx, z: cz, y, r, a: Math.atan2(b.pos.z - cz, b.pos.x - cx), dir: Math.random() < 0.5 ? 1 : -1, left: keep ? 1e9 : time };
  }
  const caw = (b, n) => {
    const P = GW.player.pos, d = Math.hypot(b.pos.x - P.x, b.pos.z - P.z, b.pos.y - 1.5);
    GW.fx.play("caw", { n: n || 1 + Math.floor(Math.random() * 3), v: GW.clamp(1.2 - d / 28, 0.12, 1), f: 0.9 + (b.i % 4) * 0.06 });
  };
  function takeOff(b, delay) {
    if (b.state !== "perched") return;
    b.state = "startled"; b.t = delay || 0;
  }
  api.scare = function (x, z, r) {
    for (const b of birds) if (b.state === "perched" && Math.hypot(b.pos.x - x, b.pos.z - z) < r) takeOff(b, Math.random() * 0.3);
  };

  // ---------- what the crows know ----------
  function unfound() {
    const D = GW.state.blood && GW.state.blood.dead;
    if (!D) return null;
    for (const id in D) { const d = D[id]; if (d.place === "quad" && !d.found) return d; }
    return null;
  }

  // ---------- each frame ----------
  let quiet = 0, lastSpot = null;
  api.update = function (dt, time) {
    if (!group) return;
    const here = GW.world.current && GW.world.current.id === "quad";
    group.visible = here;
    if (!here) return;
    const P = GW.player.pos, running = GW.player.speed > 3, night = GW.sky.night, wet = GW.weather.now();
    // how many are about: fewer at night and in a storm
    const awake = Math.round(count * (night > 0.6 ? 0.3 : 1) * (wet.storm > 0.5 ? 0.5 : 1));
    const spot = unfound();
    if (spot !== lastSpot) { lastSpot = spot; for (const b of birds) if (b.watch) { b.watch = false; if (b.state === "circling") b.circle.left = time + 2; } }
    let watching = birds.filter(b => b.watch).length;

    for (const b of birds) {
      // too many awake: the extras go off to roost; too few: they come back
      if (b.i >= awake && !b.away && !b.watch && b.state !== "flying") {
        if (b.state === "perched" && b.perch.kind === "high" && Math.random() > dt * 0.05) { /* sits it out on a high ledge */ }
        else { const to = AWAY[b.i % AWAY.length]; fly(b, to, "away"); }
      } else if (b.i < awake && b.away) {
        b.away = false; b.pos.copy(AWAY[b.i % AWAY.length]);
        const p = freePerch(b, null, null, P); p.taken = b; fly(b, p.p, p);
      }
      // the dead draw them
      if (spot && !b.watch && watching < 3 && !b.away && b.i < count && (b.state === "perched" || b.state === "circling") && Math.random() < dt * 0.3) {
        b.watch = true; watching++;
        if (b.perch) { b.perch.taken = null; b.perch = null; }
        b.state = "circling";
        b.circle = { x: spot.x, z: spot.z, y: 4.5 + Math.random() * 2.5, r: 2.2 + Math.random() * 1.6, a: Math.random() * 6.28, dir: b.i % 2 ? 1 : -1, left: 1e9 };
      }

      if (b.state === "perched") {
        const kind = b.perch.kind, d = Math.hypot(b.pos.x - P.x, b.pos.z - P.z);
        const near = kind === "ground" ? (running ? 7 : 4.2) : kind === "low" ? (running ? 5 : 3) : kind === "mid" ? (running ? 3.5 : 2) : 0;
        if (d < near && GW.mode() !== "title") { takeOff(b, 0); api.scare(b.pos.x, b.pos.z, 4); continue; }
        // after dark, up off the ground to somewhere high
        if (night > 0.6 && (kind === "ground" || kind === "low") && Math.random() < dt * 0.3) {
          const p = freePerch(b, "high"); p.taken = b; fly(b, p.p, p); continue;
        }
        // small business: turn, peck, hop, caw
        b.wait -= dt;
        b.peck = Math.max(0, b.peck - dt * 3);
        b.hop = Math.max(0, b.hop - dt * 4);
        if (b.wait <= 0) {
          b.wait = 1.2 + Math.random() * 4;
          const roll = Math.random();
          if (roll < 0.35) b.yaw += (Math.random() - 0.5) * 2.4;
          else if (roll < 0.6 && kind === "ground") b.peck = 1;
          else if (roll < 0.75 && kind === "ground") {
            b.hop = 1; b.yaw += (Math.random() - 0.5) * 1.2;
            b.pos.x += Math.sin(b.yaw) * 0.25; b.pos.z += Math.cos(b.yaw) * 0.25;
          } else if (roll < 0.8 && quiet <= 0) { caw(b); quiet = 5 + Math.random() * 8; }
          else if (roll < 0.86 && kind !== "high") { takeOff(b, 0); }     // restless: goes elsewhere on its own
        }
        b.wing = -1.35; b.pitch = b.peck ? -0.8 * Math.sin(b.peck * Math.PI) : 0;
      } else if (b.state === "startled") {
        b.t -= dt;
        if (b.t <= 0) {
          caw(b, 2); GW.fx.play("flap", { v: GW.clamp(1.2 - Math.hypot(b.pos.x - P.x, b.pos.z - P.z) / 20, 0.1, 1) });
          if (b.perch) { b.perch.taken = null; b.perch = null; }
          b.state = "flying"; b.from.copy(b.pos);
          b.to.set(b.pos.x + (b.pos.x - P.x) * 0.6, 8 + Math.random() * 4, b.pos.z + (b.pos.z - P.z) * 0.6);
          b.to.x = GW.clamp(b.to.x, -18, 18); b.to.z = GW.clamp(b.to.z, -18, 18);
          b.dur = 1.1; b.t = 0; b.then = "wheel";
        }
      } else if (b.state === "flying") {
        b.t += dt / b.dur;
        const k = Math.min(1, b.t), e = GW.smooth(k);
        const lift = Math.sin(Math.PI * k) * Math.min(4, b.from.distanceTo(b.to) * 0.2);
        const nx = GW.lerp(b.from.x, b.to.x, e), ny = GW.lerp(b.from.y, b.to.y, e) + lift, nz = GW.lerp(b.from.z, b.to.z, e);
        const vx = nx - b.pos.x, vy = ny - b.pos.y, vz = nz - b.pos.z;
        if (Math.abs(vx) + Math.abs(vz) > 1e-4) b.yaw = Math.atan2(vx, vz);
        b.pitch = GW.clamp(-Math.atan2(vy, Math.hypot(vx, vz) + 1e-4), -0.6, 0.6);
        b.pos.set(nx, ny, nz);
        b.flap += dt * (vy > -0.01 || k > 0.85 ? 20 : 6);
        b.wing = vy > -0.01 || k > 0.85 ? Math.sin(b.flap) * 0.95 : 0.12 + Math.sin(b.flap) * 0.08;
        if (k >= 1) {
          if (b.then === "away") { b.away = true; b.state = "gone"; }
          else if (b.then === "wheel") wheel(b, 0, 0, 9 + Math.random() * 5, 8 + Math.random() * 6, time + 3 + Math.random() * 5);
          else if (b.then && b.then.p) { b.then.taken = null; sit(b, b.then); }
        }
      } else if (b.state === "circling") {
        const c = b.circle;
        c.a += dt * c.dir * (5.5 / c.r) * 0.55;
        const tx = c.x + Math.cos(c.a) * c.r, tz = c.z + Math.sin(c.a) * c.r;
        b.pos.x += (tx - b.pos.x) * Math.min(1, dt * 2); b.pos.z += (tz - b.pos.z) * Math.min(1, dt * 2);
        b.pos.y += (c.y + Math.sin(c.a * 2) * 0.4 - b.pos.y) * Math.min(1, dt * 1.2);
        b.yaw = Math.atan2(-Math.sin(c.a) * c.dir, Math.cos(c.a) * c.dir);
        b.bank = -0.45 * c.dir; b.pitch = 0;
        b.flap += dt * 9;
        b.wing = Math.sin(b.flap) > 0.6 ? Math.sin(b.flap * 2) * 0.7 : 0.1;     // flap, flap, glide
        if (!b.watch && time > c.left) {
          const p = freePerch(b, Math.random() < 0.5 ? null : "ground", null, P); p.taken = b;
          b.bank = 0; fly(b, p.p, p);
        }
      }
    }
    quiet -= dt;

    // ---------- into the instances ----------
    for (const b of birds) {
      const show = b.state !== "gone";
      E.set(b.pitch, b.yaw, b.bank, "YXZ"); Q.setFromEuler(E);
      M.compose(b.pos, Q, show ? S1 : ZERO);
      if (b.state === "perched" && b.hop) M.elements[13] += Math.sin(b.hop * Math.PI) * 0.12;
      bodies.setMatrixAt(b.i, M);
      for (const [mesh, s] of [[wingL, -1], [wingR, 1]]) {
        if (b.state === "perched") {
          // folded along the back
          W.makeTranslation(s * 0.045, 0.215, 0.1);
          T.makeRotationY(s * (Math.PI / 2 - 0.12)); W.multiply(T);
          T.makeRotationZ(s * 0.25); W.multiply(T);
        } else {
          W.makeTranslation(s * 0.07, 0.2, 0.06);
          T.makeRotationZ(s * b.wing); W.multiply(T);
        }
        mesh.setMatrixAt(b.i, T.multiplyMatrices(M, W));
      }
    }
    bodies.instanceMatrix.needsUpdate = wingL.instanceMatrix.needsUpdate = wingR.instanceMatrix.needsUpdate = true;
  };
  const ZERO = V(0.0001, 0.0001, 0.0001);
  api.birds = birds;
  return api;
})();
