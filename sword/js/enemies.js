// The frog army: how each frog looks and how it behaves.
// Every frog is one of two Meshy models (grunt or brute, js/frogs.js) in its own colour, plus a few
// props made here. AI sets e.mvx / e.mvz (the speed it wants to move at); the game does the moving.
import * as THREE from 'three';
import { makeFrog } from './frogs.js';
import { BossFrog, BOSS_HEAD_TOP } from './bossfrog.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
const sphere = r => new THREE.SphereGeometry(r, 18, 12);

// Colours (hue in degrees, saturation and brightness multipliers). null keeps the model's green.
export const COLOURS = {
  green: null, lime: { hue: 58, sat: 1.1, val: 1.05 }, red: { hue: 2, sat: 1.15 }, blue: { hue: 205 }, purple: { hue: 280 },
  pink: { hue: 335, sat: 0.9, val: 1.05 }, orange: { hue: 28, sat: 1.1 }, teal: { hue: 172 }, slate: { hue: 222, sat: 0.45, val: 0.75 },
  gold: { hue: 47, sat: 1.35, val: 1.3 }, crimson: { hue: 350, sat: 1.1, val: 0.8 }, rose: { hue: 312, sat: 0.95 },
};

// Put a frog in g, `r` being its hit radius. Returns its height.
function frog(g, kind, r, colour, o = {}) {
  const m = makeFrog(kind, r * (kind === 'brute' ? 2.3 : 2.15), COLOURS[colour]);
  if (o.puff) m.scale.multiplyScalar(o.puff);
  m.position.y = o.lift || 0;
  g.add(m);
  return m.userData.height * (o.puff || 1);
}
function crown(g, r, y, z = 0) {
  const gold = M(0xffd23f, { metalness: 0.5, roughness: 0.35 });
  add(g, new THREE.CylinderGeometry(r, r * 0.9, r * 0.5, 14), gold, 0, y, z);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(g, new THREE.ConeGeometry(r * 0.25, r * 0.6, 6), gold, Math.cos(a) * r * 0.85, y + r * 0.5, z + Math.sin(a) * r * 0.85); }
  add(g, sphere(r * 0.18), M(0xff4d6d), 0, y + r * 0.05, z + r * 0.95);
}
function wings(g, r, y) {
  const w = M(0xeaf6ff, { transparent: true, opacity: 0.75, roughness: 0.2 }), out = new THREE.Group(); out.position.y = y; g.add(out);
  for (const sx of [-1, 1]) { const m = add(out, sphere(r * 0.55), w, sx * r * 0.7, 0, -r * 0.35); m.scale.set(1, 0.12, 0.55); m.rotation.y = sx * 0.5; }
  return out;
}
function helmet(g, r, y, z = 0) {
  const steel = M(0x9aa6b8, { metalness: 0.6, roughness: 0.35 });
  add(g, new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), steel, 0, y, z);
  add(g, new THREE.CylinderGeometry(r * 1.12, r * 1.12, r * 0.12, 18), steel, 0, y, z);
  add(g, new THREE.ConeGeometry(r * 0.16, r * 0.5, 8), M(0xffd23f, { metalness: 0.5 }), 0, y + r * 1.1, z);
}
function bow(g, r, y, z) {
  const p = M(0xff5fa2);
  for (const sx of [-1, 1]) { const c = add(g, new THREE.ConeGeometry(r * 0.3, r * 0.5, 10), p, sx * r * 0.25, y, z); c.rotation.z = sx * Math.PI / 2; }
  add(g, sphere(r * 0.13), p, 0, y, z);
}
function barrel(g, r, y) {
  // a cannon held in its mouth
  const b = add(g, new THREE.CylinderGeometry(r * 0.2, r * 0.26, r * 0.8, 12), M(0x3a3f4f, { metalness: 0.4 }), 0, y, r * 0.85);
  b.rotation.x = Math.PI / 2;
  add(g, new THREE.TorusGeometry(r * 0.21, r * 0.06, 6, 14), M(0xffd23f, { metalness: 0.5 }), 0, y, r * 1.25);
}
const look = (h, sy = 1) => ({ capY: h * 0.5, sy });
// A boss: the rigged stuffed frog, standing 2r tall (its arms reach out to its hit radius).
// Props go on b.head, in model units (the frog is 1.1 tall there); BOSS_HEAD_TOP is the top of its head.
function bossFrog(g, e, r, colour) {
  const b = new BossFrog('boss', 2 * r, COLOURS[colour]);
  g.add(b.group); e.anim = b;
  return b;
}
// what a boss's AI asks its body to do this frame (BossFrog.update reads these)
const pose = (e, o = {}) => { e.armsUp = o.up || 0; e.armsFwd = o.fwd || 0; e.crouch = o.crouch || 0; e.dizzy = o.dizzy || 0; };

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
  wobble: { name: 'Froglet', hp: 8, r: 0.38, speed: 1.7, cost: 1, floor: 1,
    build(g, r) { return look(frog(g, 'grunt', r, 'green')); },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 7; } },
  bit: { name: 'Tiny Frog', hp: 4, r: 0.26, speed: 2.5, cost: 1, floor: 99,
    build(g, r) { return look(frog(g, 'grunt', r, 'lime')); },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 10; } },
  mouse: { name: 'Dart Frog', hp: 7, r: 0.34, speed: 7.5, cost: 2, floor: 1,
    build(g, r, e) { e.key = new THREE.Object3D(); return look(frog(g, 'grunt', r, 'red')); },
    ai(e, dt, G) {
      e.t -= dt; e.mvx = e.mvz = 0;
      if (e.state !== 'dash') {
        e.face = angTo(e, G.p); e.key.rotation.y += dt * 12; e.jit = e.t < 0.35 ? 1 : 0;
        if (e.t <= 0) { e.state = 'dash'; e.t = 0.55; e.dir = e.face; e.jit = 0; }
      } else { go(e, e.dir, e.speed); if (e.t <= 0 || e.hitX || e.hitZ) { e.state = 'wait'; e.t = 0.8 + Math.random() * 0.7; } }
    } },
  spitter: { name: 'Spitter', hp: 9, r: 0.36, speed: 1.6, cost: 2, floor: 1,
    build(g, r) { return look(frog(g, 'grunt', r, 'blue')); },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p);
      if (d < 2.8) go(e, a + Math.PI, e.speed); else if (d > 5) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.6);
      e.face = a; e.t -= dt;
      if (e.t <= 0) { e.t = 2 + Math.random(); e.sq = -0.25; G.shoot(e.x, e.z, a, 4.2); G.fx.sfx.shoot(); }
    } },
  balloon: { name: 'Puff Frog', hp: 10, r: 0.4, speed: 3, cost: 2, floor: 1, flying: true,
    build(g, r) { const h = frog(g, 'grunt', r, 'purple', { puff: 1.12, lift: r * 0.7 }); return { capY: r * 0.7 + h * 0.5, sy: 1 }; },
    ai(e, dt, G) {
      if (!e.dx) { e.dx = Math.random() < 0.5 ? -1 : 1; e.dz = Math.random() < 0.5 ? -1 : 1; }
      if (e.hitX) e.dx = -e.dx; if (e.hitZ) e.dz = -e.dz;
      e.mvx = e.dx * e.speed * 0.71; e.mvz = e.dz * e.speed * 0.71; e.face = angTo(e, G.p); e.sway = 1;
    } },
  jelly: { name: 'Big Toad', hp: 18, r: 0.6, speed: 1.2, cost: 3, floor: 1,
    build(g, r) { return look(frog(g, 'brute', r, 'pink')); },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 4; },
    death(e, G, n) { for (const s of [1, -1]) G.spawn('bit', e.x + n.x * s * 0.4, e.z + n.z * s * 0.4, { quick: true, kx: n.x * s * 5, kz: n.z * s * 5 }); } },
  hopper: { name: 'Leaper', hp: 13, r: 0.4, speed: 0, cost: 3, floor: 1,
    build(g, r) { return look(frog(g, 'grunt', r, 'orange')); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0;
      if (e.state !== 'jump') { e.t -= dt; e.face = angTo(e, G.p); e.jit = e.t < 0.3 ? 0.6 : 0; if (e.t <= 0) { e.state = 'jump'; e.jit = 0; startLeap(e, G, 3.5); } }
      else if (leap(e, dt, G, 0.6, 1.5)) { e.state = 'sit'; e.t = 1.2 + Math.random() * 0.5; e.sq = -0.4; ringShot(e, G, 6, 3.6, Math.random() * 6); G.fx.ring(e.x, e.z, 1, 0xffa94d); }
    } },
  sock: { name: 'Fly Frog', hp: 8, r: 0.34, speed: 2.3, cost: 2, floor: 2, flying: true,
    build(g, r, e) { const h = frog(g, 'grunt', r, 'teal', { lift: r * 0.6 }); e.wings = wings(g, r, r * 0.6 + h * 0.75); return { capY: r * 0.6 + h * 0.5, sy: 1 }; },
    ai(e, dt, G) { go(e, angTo(e, G.p) + Math.sin(e.age * 3 + e.seed) * 0.9, e.speed); e.sway = 1; e.wings.rotation.z = Math.sin(e.age * 40) * 0.35; } },
  cannon: { name: 'Toad Turret', hp: 20, r: 0.42, speed: 0, cost: 3, floor: 2, heavy: true,
    build(g, r) { const h = frog(g, 'brute', r, 'slate'); barrel(g, r, h * 0.42); return look(h); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.face = angTo(e, G.p); e.t -= dt; e.jit = e.t < 0.45 ? 0.5 : 0;
      if (e.t <= 0) { e.t = 2.4 + Math.random() * 0.6; e.sq = -0.3; fan(e, G, 3, 0.3, 4.6); }
    } },

  // ------------------------------------------------------------ bosses
  king: { name: 'King Croak', boss: true, hp: 210, r: 1.05, speed: 0, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, 'gold'); crown(b.head, 0.13, BOSS_HEAD_TOP - 0.02, -0.03); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0;
      const mad = e.hp < e.maxHp / 2;
      if (e.state === 'jump') {
        pose(e, { up: 1 });
        if (leap(e, dt, G, mad ? 0.55 : 0.7, 2.2)) {
          e.state = 'sit'; e.n = (e.n || 0) + 1; e.sq = -0.5; G.fx.shake = 0.5; G.fx.ring(e.x, e.z, 2.2, 0xffd23f); G.fx.sfx.pop();
          ringShot(e, G, (mad ? 12 : 9) + G.floorNum, 3.6, Math.random() * 6);
          e.t = e.n % 3 === 0 ? 1.8 : mad ? 0.55 : 0.85;
          if (e.n % 3 === 0 && G.enemies.length < 6) for (const s of [-1, 1]) G.spawn('wobble', e.x + s * 1.4, e.z + 0.5, { quick: true });
        }
      } else { e.t -= dt; pose(e, { crouch: e.t < 0.35 ? 1 : 0 }); e.face = angTo(e, G.p); e.jit = e.t < 0.3 ? 0.5 : 0; if (e.t <= 0) { e.state = 'jump'; e.jit = 0; startLeap(e, G, 5); } }
    } },
  sir: { name: 'General Hop', boss: true, hp: 190, r: 0.95, speed: 10, heavy: true,
    build(g, r, e) { e.key = new THREE.Object3D(); const b = bossFrog(g, e, r, 'crimson'); helmet(b.head, 0.13, BOSS_HEAD_TOP - 0.06, -0.03); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt; e.key.rotation.y += dt * (e.state === 'charge' ? 25 : 8);
      const mad = e.hp < e.maxHp / 2;
      pose(e, { fwd: e.state === 'charge' ? 0.7 : e.state === 'fan' && e.t > 0.42 ? 1 : 0, crouch: e.state === 'aim' ? 0.7 : 0, dizzy: e.state === 'stun' ? 1 : 0 });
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
  yarn: { name: 'Madame Ribbit', boss: true, hp: 200, r: 0.95, speed: 6.2, heavy: true, flying: true,
    build(g, r, e) {
      // she rolls up into a ball: the frog hangs inside a group that spins about her middle
      const ball = new THREE.Group(); g.add(ball); e.ball = ball;
      const inner = new THREE.Group(); ball.add(inner);
      const b = bossFrog(inner, e, r, 'rose'); bow(b.head, 0.3, BOSS_HEAD_TOP - 0.02, 0);
      const h = 2 * r;
      ball.position.y = h / 2; inner.position.y = -h / 2;
      return look(h);
    },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = e.hp < e.maxHp / 2;
      pose(e, { up: e.state === 'roll' ? 1 : e.state === 'spiral' || !e.state ? 0.45 : 0, fwd: e.state === 'burst' && e.t > 0.35 ? 1 : 0 });
      if (e.state === 'roll') {
        if (!e.dx) { e.dx = Math.random() < 0.5 ? -1 : 1; e.dz = Math.random() < 0.5 ? -1 : 1; }
        if (e.hitX) { e.dx = -e.dx; G.fx.shake = 0.25; } if (e.hitZ) { e.dz = -e.dz; G.fx.shake = 0.25; }
        e.mvx = e.dx * e.speed * 0.71; e.mvz = e.dz * e.speed * 0.71; e.face = Math.atan2(e.dx, e.dz);
        e.ball.rotation.x += dt * 9;
        if (e.t <= 0) { e.state = 'burst'; e.n = 0; e.t = 0.6; e.ball.rotation.set(0, 0, 0); }
      } else if (e.state === 'burst') {
        e.face = angTo(e, G.p);
        if (e.t <= 0) { fan(e, G, 3, 0.22, 5.2); e.sq = -0.25; e.n++; e.t = 0.5; if (e.n >= (mad ? 5 : 3)) { e.state = 'spiral'; e.t = 3.6; } }
      } else {
        const a = angTo(e, { x: 0, z: 0 }), d = Math.hypot(e.x, e.z); if (d > 0.3) { e.mvx = Math.sin(a) * 2; e.mvz = Math.cos(a) * 2; }
        e.face = angTo(e, G.p); e.ball.rotation.x = 0; e.ball.rotation.y += dt * 5;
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
  e.cap = { r: e.r * 0.97, y: cap.capY, sy: cap.sy };
  e.mats = []; e.mesh.traverse(o => { if (o.isMesh) e.mats.push(o.material); });
  e.mesh.position.set(x, 0, z);
  return e;
}
