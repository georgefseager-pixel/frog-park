// The naughty toys: how they look and how they behave.
// AI sets e.mvx / e.mvz (the speed it wants to move at); the game does the moving and bumping.
import * as THREE from 'three';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
const sphere = r => new THREE.SphereGeometry(r, 20, 14);

// Eyes sit high on the front so they read from above.
function face(g, r, cy, o = {}) {
  const k = M(0x1d1a22, { roughness: 0.2 }), w = M(0xffffff, { roughness: 0.2 });
  const s = o.size || 0.16, y = cy + r * (o.up ?? 0.5), z = r * (o.fwd ?? 0.72);
  for (const sx of [-1, 1]) {
    add(g, sphere(r * s), k, sx * r * 0.36, y, z);
    add(g, sphere(r * s * 0.4), w, sx * r * 0.36 + r * 0.04, y + r * s * 0.6, z + r * s * 0.6);
    if (o.cheeks !== false) add(g, sphere(r * 0.12), M(o.cheeks || 0xff7fa8), sx * r * 0.62, y - r * 0.2, z - r * 0.08).scale.set(1, 0.6, 0.6);
  }
  if (o.angry) for (const sx of [-1, 1]) { const b = add(g, new THREE.BoxGeometry(r * 0.3, r * 0.06, r * 0.06), k, sx * r * 0.36, y + r * s * 1.3, z + r * 0.05); b.rotation.z = -sx * 0.45; }
}
function blob(g, r, color, sy = 0.85, o) { const b = add(g, sphere(r), M(color), 0, r * sy, 0); b.scale.y = sy; face(g, r, r * sy, o); return b; }
function crown(g, r, y) {
  const gold = M(0xffd23f, { metalness: 0.5, roughness: 0.35 });
  add(g, new THREE.CylinderGeometry(r, r * 0.9, r * 0.5, 14), gold, 0, y, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(g, new THREE.ConeGeometry(r * 0.25, r * 0.6, 6), gold, Math.cos(a) * r * 0.85, y + r * 0.5, Math.sin(a) * r * 0.85); }
}
function mouseBody(g, r) {
  const grey = M(0xaab4c8);
  const b = add(g, sphere(r), grey, 0, r * 0.8, 0); b.scale.set(0.9, 0.8, 1.15);
  for (const sx of [-1, 1]) { add(g, sphere(r * 0.38), grey, sx * r * 0.55, r * 1.45, r * 0.1).scale.z = 0.35; add(g, sphere(r * 0.24), M(0xffb3cf), sx * r * 0.55, r * 1.45, r * 0.16).scale.z = 0.3; }
  add(g, sphere(r * 0.14), M(0xff7fa8), 0, r * 0.85, r * 1.12);
  face(g, r, r * 0.8, { fwd: 0.85, up: 0.45, cheeks: false, angry: true });
  const key = new THREE.Group(); key.position.set(0, r * 1.25, -r * 0.75);
  const gold = M(0xffd23f, { metalness: 0.5, roughness: 0.35 });
  add(key, new THREE.CylinderGeometry(r * 0.06, r * 0.06, r * 0.5), gold, 0, 0.1 * r, 0);
  add(key, new THREE.TorusGeometry(r * 0.22, r * 0.07, 6, 14), gold, 0, r * 0.55, 0);
  g.add(key);
  return key;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function go(e, ang, speed) { e.mvx = Math.sin(ang) * speed; e.mvz = Math.cos(ang) * speed; e.face = ang; }
function ringShot(e, G, n, speed, off = 0) { for (let i = 0; i < n; i++) G.shoot(e.x, e.z, off + i / n * Math.PI * 2, speed); G.fx.sfx.shoot(); }
function fan(e, G, n, spread, speed) { const a = angTo(e, G.p); for (let i = 0; i < n; i++) G.shoot(e.x, e.z, a + (i - (n - 1) / 2) * spread, speed); G.fx.sfx.shoot(); }
// shared "sit, then leap at a spot, then land" behaviour
function leap(e, dt, G, dur, height) {
  e.j += dt / dur;
  const k = Math.min(1, e.j);
  e.x = e.fx0 + (e.tx - e.fx0) * k; e.z = e.fz0 + (e.tz - e.fz0) * k;
  e.y = Math.sin(Math.PI * k) * height; e.air = k < 1;
  return k >= 1;
}
function startLeap(e, G, range) {
  const p = G.p, d = Math.max(0.01, dist(e, p)), k = Math.min(1, range / d);
  const spot = G.freeSpot(e.x + (p.x - e.x) * k + (Math.random() - 0.5), e.z + (p.z - e.z) * k + (Math.random() - 0.5), e.r) || { x: e.x, z: e.z };
  e.fx0 = e.x; e.fz0 = e.z; e.tx = spot.x; e.tz = spot.z; e.j = 0; e.face = angTo(e, p); e.sq = 0.3;
}

export const TYPES = {
  wobble: { name: 'Wobble', hp: 8, r: 0.38, speed: 1.7, cost: 1, floor: 1,
    build(g, r) { blob(g, r, 0xff9ec4); return { capY: r * 0.85, sy: 0.85 }; },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 7; } },
  bit: { name: 'Jelly Bit', hp: 4, r: 0.26, speed: 2.5, cost: 1, floor: 99,
    build(g, r) { blob(g, r, 0x8be28f, 0.8); return { capY: r * 0.8, sy: 0.8 }; },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 10; } },
  mouse: { name: 'Windup Mouse', hp: 7, r: 0.34, speed: 7.5, cost: 2, floor: 1,
    build(g, r, e) { e.key = mouseBody(g, r); return { capY: r * 0.8, sy: 0.8 }; },
    ai(e, dt, G) {
      e.t -= dt; e.mvx = e.mvz = 0;
      if (e.state !== 'dash') {
        e.face = angTo(e, G.p); e.key.rotation.y += dt * 12; e.jit = e.t < 0.35 ? 1 : 0;
        if (e.t <= 0) { e.state = 'dash'; e.t = 0.55; e.dir = e.face; e.jit = 0; }
      } else { go(e, e.dir, e.speed); if (e.t <= 0 || e.hitX || e.hitZ) { e.state = 'wait'; e.t = 0.8 + Math.random() * 0.7; } }
    } },
  spitter: { name: 'Pea Shooter', hp: 9, r: 0.36, speed: 1.6, cost: 2, floor: 1,
    build(g, r) { blob(g, r, 0x5fd6c9, 0.95, { up: 0.6, fwd: 0.6 }); const s = add(g, new THREE.CylinderGeometry(r * 0.3, r * 0.36, r * 0.6, 12), M(0x3bb3a6), 0, r * 0.8, r * 0.95); s.rotation.x = Math.PI / 2; return { capY: r * 0.95, sy: 0.95 }; },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p);
      if (d < 2.8) go(e, a + Math.PI, e.speed); else if (d > 5) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.6);
      e.face = a; e.t -= dt;
      if (e.t <= 0) { e.t = 2 + Math.random(); e.sq = -0.25; G.shoot(e.x, e.z, a, 4.2); G.fx.sfx.shoot(); }
    } },
  balloon: { name: 'Bouncy Balloon', hp: 10, r: 0.4, speed: 3, cost: 2, floor: 1, flying: true,
    build(g, r) {
      const b = add(g, sphere(r), M(0xff6b6b, { roughness: 0.3 }), 0, r * 1.5, 0); b.scale.y = 1.12; face(g, r, r * 1.5, { cheeks: 0xffd0d0 });
      add(g, new THREE.ConeGeometry(r * 0.16, r * 0.2, 8), M(0xe04f4f), 0, r * 0.32, 0);
      add(g, new THREE.CylinderGeometry(0.012, 0.012, r * 0.4), M(0xffffff), 0, r * 0.1, 0);
      return { capY: r * 1.5, sy: 1.12 };
    },
    ai(e, dt, G) {
      if (!e.dx) { e.dx = Math.random() < 0.5 ? -1 : 1; e.dz = Math.random() < 0.5 ? -1 : 1; }
      if (e.hitX) e.dx = -e.dx; if (e.hitZ) e.dz = -e.dz;
      e.mvx = e.dx * e.speed * 0.71; e.mvz = e.dz * e.speed * 0.71; e.face = angTo(e, G.p); e.sway = 1;
    } },
  jelly: { name: 'Big Jelly', hp: 18, r: 0.6, speed: 1.2, cost: 3, floor: 1,
    build(g, r) { blob(g, r, 0x6fd67a, 0.75); return { capY: r * 0.75, sy: 0.75 }; },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 4; },
    death(e, G, n) { for (const s of [1, -1]) G.spawn('bit', e.x + n.x * s * 0.4, e.z + n.z * s * 0.4, { quick: true, kx: n.x * s * 5, kz: n.z * s * 5 }); } },
  hopper: { name: 'Springy', hp: 13, r: 0.4, speed: 0, cost: 3, floor: 1,
    build(g, r) { const s = add(g, new THREE.CylinderGeometry(r * 0.35, r * 0.45, r * 0.5, 10), M(0xd9dde6, { metalness: 0.5 }), 0, r * 0.25, 0); s.userData.spring = true; const b = add(g, sphere(r), M(0xb58cff), 0, r * 1.15, 0); b.scale.y = 0.85; face(g, r, r * 1.15, { angry: true }); return { capY: r * 1.1, sy: 0.9 }; },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0;
      if (e.state !== 'jump') { e.t -= dt; e.face = angTo(e, G.p); e.jit = e.t < 0.3 ? 0.6 : 0; if (e.t <= 0) { e.state = 'jump'; e.jit = 0; startLeap(e, G, 3.5); } }
      else if (leap(e, dt, G, 0.6, 1.5)) { e.state = 'sit'; e.t = 1.2 + Math.random() * 0.5; e.sq = -0.4; ringShot(e, G, 6, 3.6, Math.random() * 6); G.fx.ring(e.x, e.z, 1, 0xb58cff); }
    } },
  sock: { name: 'Lost Sock', hp: 8, r: 0.34, speed: 2.3, cost: 2, floor: 2, flying: true,
    build(g, r) {
      const w = M(0xf4f1ff);
      add(g, new THREE.CapsuleGeometry(r * 0.75, r * 0.9, 6, 14), w, 0, r * 1.5, 0);
      add(g, sphere(r * 0.75), w, 0, r * 0.95, r * 0.5).scale.set(1, 0.8, 1.4);
      add(g, new THREE.CylinderGeometry(r * 0.78, r * 0.78, r * 0.25, 14), M(0x7fb4ff), 0, r * 2.2, 0);
      face(g, r * 0.8, r * 1.6, { fwd: 0.85, cheeks: false });
      return { capY: r * 1.5, sy: 1.3 };
    },
    ai(e, dt, G) { go(e, angTo(e, G.p) + Math.sin(e.age * 3 + e.seed) * 0.9, e.speed); e.sway = 1; } },
  cannon: { name: 'Toy Cannon', hp: 20, r: 0.42, speed: 0, cost: 3, floor: 2, heavy: true,
    build(g, r) {
      add(g, new THREE.CylinderGeometry(r, r * 1.1, r * 0.9, 14), M(0x4b5fa8), 0, r * 0.45, 0);
      const b = add(g, new THREE.CylinderGeometry(r * 0.32, r * 0.4, r * 1.3, 12), M(0x2f3b6e), 0, r * 0.95, r * 0.55); b.rotation.x = Math.PI / 2 - 0.2;
      face(g, r, r * 0.75, { fwd: 0.3, up: 0.5, cheeks: false, angry: true });
      return { capY: r * 0.6, sy: 0.9 };
    },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.face = angTo(e, G.p); e.t -= dt; e.jit = e.t < 0.45 ? 0.5 : 0;
      if (e.t <= 0) { e.t = 2.4 + Math.random() * 0.6; e.sq = -0.3; fan(e, G, 3, 0.3, 4.6); }
    } },

  // ------------------------------------------------------------ bosses
  king: { name: 'King Jelly', boss: true, hp: 210, r: 1.05, speed: 0, heavy: true,
    build(g, r) { blob(g, r, 0x7fc8ff, 0.8, { size: 0.13, angry: true }); crown(g, r * 0.4, r * 1.65); return { capY: r * 0.8, sy: 0.8 }; },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0;
      const mad = e.hp < e.maxHp / 2;
      if (e.state === 'jump') {
        if (leap(e, dt, G, mad ? 0.55 : 0.7, 2.2)) {
          e.state = 'sit'; e.n = (e.n || 0) + 1; e.sq = -0.5; G.fx.shake = 0.5; G.fx.ring(e.x, e.z, 2.2, 0x7fc8ff); G.fx.sfx.pop();
          ringShot(e, G, (mad ? 12 : 9) + G.floorNum, 3.6, Math.random() * 6);
          e.t = e.n % 3 === 0 ? 1.8 : mad ? 0.55 : 0.85;
          if (e.n % 3 === 0 && G.enemies.length < 6) for (const s of [-1, 1]) G.spawn('wobble', e.x + s * 1.4, e.z + 0.5, { quick: true });
        }
      } else { e.t -= dt; e.face = angTo(e, G.p); e.jit = e.t < 0.3 ? 0.5 : 0; if (e.t <= 0) { e.state = 'jump'; e.jit = 0; startLeap(e, G, 5); } }
    } },
  sir: { name: 'Sir Windup', boss: true, hp: 190, r: 0.95, speed: 10, heavy: true,
    build(g, r, e) { e.key = mouseBody(g, r); crown(g, r * 0.25, r * 1.7); return { capY: r * 0.8, sy: 0.8 }; },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt; e.key.rotation.y += dt * (e.state === 'charge' ? 25 : 8);
      const mad = e.hp < e.maxHp / 2;
      if (e.state === 'charge') {
        go(e, e.dir, e.speed * (mad ? 1.25 : 1));
        if (e.hitX || e.hitZ) { e.state = 'stun'; e.t = 0.7; e.n++; G.fx.shake = 0.6; G.fx.sfx.pop(); e.sq = -0.4; ringShot(e, G, 8 + G.floorNum, 4, Math.random() * 6); }
      } else if (e.state === 'fan') {
        e.face = angTo(e, G.p);
        if (e.t <= 0) { fan(e, G, mad ? 7 : 5, 0.26, 4.8); e.sq = -0.25; e.n++; e.t = 0.6; if (e.n >= 3) { e.state = 'aim'; e.n = 0; e.t = 1; } }
      } else if (e.state === 'stun') {
        if (e.t <= 0) { if (e.n >= 3) { e.state = 'fan'; e.n = 0; e.t = 0.5; } else { e.state = 'aim'; e.t = mad ? 0.6 : 0.9; } }
      } else {
        e.face = angTo(e, G.p); e.jit = 0.7;
        if (e.t <= 0) { e.state = 'charge'; e.dir = e.face; e.jit = 0; e.n = e.n || 0; }
      }
    } },
  yarn: { name: 'Madame Yarn', boss: true, hp: 200, r: 0.95, speed: 6.2, heavy: true, flying: true,
    build(g, r, e) {
      const ball = new THREE.Group(); ball.position.y = r; g.add(ball); e.ball = ball;
      add(ball, sphere(r), M(0xe85d9f));
      for (let i = 0; i < 5; i++) { const t = add(ball, new THREE.TorusGeometry(r * 0.98, r * 0.05, 6, 28), M(0xff9cc8)); t.rotation.set(i * 1.1, i * 0.7, i * 0.4); }
      face(g, r, r, { size: 0.14, angry: true, up: 0.55 });
      return { capY: r, sy: 1 };
    },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = e.hp < e.maxHp / 2;
      if (e.state === 'roll') {
        if (!e.dx) { e.dx = Math.random() < 0.5 ? -1 : 1; e.dz = Math.random() < 0.5 ? -1 : 1; }
        if (e.hitX) { e.dx = -e.dx; G.fx.shake = 0.25; } if (e.hitZ) { e.dz = -e.dz; G.fx.shake = 0.25; }
        e.mvx = e.dx * e.speed * 0.71; e.mvz = e.dz * e.speed * 0.71; e.face = Math.atan2(e.dx, e.dz);
        e.ball.rotation.x += dt * 9;
        if (e.t <= 0) { e.state = 'burst'; e.n = 0; e.t = 0.6; }
      } else if (e.state === 'burst') {
        e.face = angTo(e, G.p);
        if (e.t <= 0) { fan(e, G, 3, 0.22, 5.2); e.sq = -0.25; e.n++; e.t = 0.5; if (e.n >= (mad ? 5 : 3)) { e.state = 'spiral'; e.t = 3.6; } }
      } else {
        const a = angTo(e, { x: 0, z: 0 }), d = Math.hypot(e.x, e.z); if (d > 0.3) { e.mvx = Math.sin(a) * 2; e.mvz = Math.cos(a) * 2; }
        e.face = angTo(e, G.p); e.ball.rotation.y += dt * 5;
        e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = mad ? 0.11 : 0.15; e.sa = (e.sa || 0) + 0.33; G.shoot(e.x, e.z, e.sa, 3.3); G.shoot(e.x, e.z, e.sa + Math.PI, 3.3); if (mad) G.shoot(e.x, e.z, e.sa + Math.PI / 2, 3.3); }
        if (e.t <= 0) { e.state = 'roll'; e.t = 4; }
      }
    } },
};
export const BOSSES = ['king', 'sir', 'yarn'];

const K = 1.2;   // everything a bit chunkier so it reads on a phone
export function makeEnemy(type, x, z, floorNum) {
  const T = TYPES[type];
  const scale = 1 + 0.35 * (floorNum - 1);
  const e = {
    type, T, x, z, y: 0, r: T.r * K, hp: T.hp * (T.boss ? 1 + 0.6 * (floorNum - 1) : scale), speed: T.speed, boss: !!T.boss, flying: !!T.flying,
    kx: 0, kz: 0, mvx: 0, mvz: 0, face: 0, t: 0.6 + Math.random() * 1.2, age: 0, seed: Math.random() * 10, side: Math.random() < 0.5 ? -1 : 1,
    cd: 0, cdB: 0, cdZ: 0, burn: 0, chill: 0, poison: 0, poisonT: 0, tick: 0, flash: 0, sq: 0, sqV: 0, spawnT: 0.7, slowT: 0,
    dmg: floorNum >= 3 ? 2 : 1,
  };
  e.maxHp = e.hp;
  e.mesh = new THREE.Group();
  e.body = new THREE.Group(); e.mesh.add(e.body);
  const cap = T.build(e.body, e.r, e);
  e.cap = { r: e.r * 0.97, y: cap.capY, sy: cap.sy, color: 0xfff3d6 };
  e.mats = []; e.mesh.traverse(o => { if (o.isMesh) e.mats.push(o.material); });
  e.mesh.position.set(x, 0, z);
  return e;
}
