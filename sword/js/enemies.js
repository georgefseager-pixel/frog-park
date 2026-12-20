// The frog army: how each frog looks and how it behaves.
// Normal frogs are one of two Meshy models (grunt or brute, js/frogs.js) in their own colour, plus a
// few props made here. Bosses (and Biggle and Tiggle) are the rigged stuffed frog (js/bossfrog.js),
// each painted with its own skin (js/skins.js). AI sets e.mvx / e.mvz (the speed it wants to move at); the game does the moving.
import * as THREE from 'three';
import { makeFrog, frogModel, GHOST } from './frogs.js';
import { BossFrog, BOSS_HEAD_TOP, prepSkin } from './bossfrog.js';
import { ginghamTexture } from './skins.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
const sphere = r => new THREE.SphereGeometry(r, 18, 12);

// Colours (hue in degrees, saturation and brightness multipliers). null keeps the model's green.
export const COLOURS = {
  green: null, lime: { hue: 58, sat: 1.1, val: 1.05 }, red: { hue: 2, sat: 1.15 }, blue: { hue: 205 }, purple: { hue: 280 },
  pink: { hue: 335, sat: 0.9, val: 1.05 }, orange: { hue: 28, sat: 1.1 }, teal: { hue: 172 }, slate: { hue: 222, sat: 0.45, val: 0.75 },
  swamp: { hue: 88, sat: 0.7, val: 0.7 }, rose: { hue: 318, sat: 0.95 }, lilac: { hue: 262, sat: 0.55, val: 1.1 }, olive: { hue: 62, sat: 0.75, val: 0.85 }, brown: { hue: 28, sat: 0.6, val: 0.72 },
  frost: { hue: 198, sat: 0.4, val: 1.25 }, ice: { hue: 192, sat: 0.85, val: 1.1 }, snowy: { hue: 210, sat: 0.1, val: 1.4 }, navy: { hue: 225, sat: 0.9, val: 0.7 },
  zombie: { hue: 100, sat: 0.32, val: 0.78, bandage: 1 }, rot: { hue: 75, sat: 0.38, val: 0.62, bandage: 1 },
};

// Put a frog in g, `r` being its hit radius. Returns its height.
function frog(g, kind, r, colour, o = {}) {
  const m = makeFrog(kind, r * (kind === 'brute' ? 2.3 : 2.15), COLOURS[colour]);
  if (o.puff) m.scale.multiplyScalar(o.puff);
  m.position.y = o.lift || 0;
  g.add(m);
  return m.userData.height * (o.puff || 1);
}
function wings(g, r, y) {
  const w = M(0xeaf6ff, { transparent: true, opacity: 0.75, roughness: 0.2 }), out = new THREE.Group(); out.position.y = y; g.add(out);
  for (const sx of [-1, 1]) { const m = add(out, sphere(r * 0.55), w, sx * r * 0.7, 0, -r * 0.35); m.scale.set(1, 0.12, 0.55); m.rotation.y = sx * 0.5; }
  return out;
}
function barrel(g, r, y) {
  // a cannon held in its mouth
  const b = add(g, new THREE.CylinderGeometry(r * 0.2, r * 0.26, r * 0.8, 12), M(0x3a3f4f, { metalness: 0.4 }), 0, y, r * 0.85);
  b.rotation.x = Math.PI / 2;
  add(g, new THREE.TorusGeometry(r * 0.21, r * 0.06, 6, 14), M(0xffd23f, { metalness: 0.5 }), 0, y, r * 1.25);
}
const look = (h, sy = 1) => ({ capY: h * 0.5, sy });
// A boss (or one of Friggle's team): the rigged stuffed frog, standing 2r tall, painted with a skin
// from js/skins.js. Props go on b.head / b.torso, in model units (the frog is 1.1 tall there);
// BOSS_HEAD_TOP is the top of its head above the head bone.
function bossFrog(g, e, r, skin, kind = 'boss') {
  const b = new BossFrog(kind, 2 * r, skin);
  g.add(b.group); e.anim = b;
  return b;
}
// what a boss's AI asks its body to do this frame (BossFrog.update reads these)
const pose = (e, o = {}) => { e.armsUp = o.up || 0; e.armsFwd = o.fwd || 0; e.crouch = o.crouch || 0; e.dizzy = o.dizzy || 0; };
const state = (e, s, t) => { e.state = s; e.t = t; e.n = 0; };
const isMad = e => e.hp < e.maxHp * (e.madAt || 0.5);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function go(e, ang, speed) { e.mvx = Math.sin(ang) * speed; e.mvz = Math.cos(ang) * speed; e.face = ang; }
function ringShot(e, G, n, speed, off = 0, o) { for (let i = 0; i < n; i++) G.shoot(e.x, e.z, off + i / n * Math.PI * 2, speed, o); G.fx.sfx.shoot(); }
function fan(e, G, n, spread, speed, o) { const a = angTo(e, G.p); for (let i = 0; i < n; i++) G.shoot(e.x, e.z, a + (i - (n - 1) / 2) * spread, speed, o); G.fx.sfx.shoot(); }
// run from Rae: of 16 ways to go, the one that ends furthest from her without running into a wall
function flee(e, G, speed) {
  let best = 0, bs = -1e9;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, qx = e.x + Math.sin(a) * 1.6, qz = e.z + Math.cos(a) * 1.6;
    const out = Math.max(0, Math.abs(qx) - (G.W / 2 - e.r - 0.2)) + Math.max(0, Math.abs(qz) - (G.H / 2 - e.r - 0.2));
    const sc = Math.hypot(qx - G.p.x, qz - G.p.z) - out * 4 + Math.cos(a - (e.fleeA ?? a)) * 0.6;
    if (sc > bs) { bs = sc; best = a; }
  }
  e.fleeA = best; go(e, best, speed);
}
// fade a frog in and out (a = 1 solid)
function fade(e, a) { for (const m of e.mats) { m.transparent = a < 1; m.opacity = a; m.depthWrite = a > 0.6; } }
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

// ---- winter things
// a bobble hat on top of a frog `h` tall
function bobble(g, h, r, color) {
  const m = M(color, { roughness: 0.95 }), hat = add(g, new THREE.SphereGeometry(r * 0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, h * 0.82, -r * 0.1);
  hat.scale.set(1, 0.9, 1); add(g, new THREE.TorusGeometry(r * 0.4, r * 0.09, 6, 16), M(0xffffff, { roughness: 1 }), 0, h * 0.83, -r * 0.1).rotation.x = Math.PI / 2;
  add(g, sphere(r * 0.15), M(0xffffff, { roughness: 1 }), 0, h * 0.82 + r * 0.42, -r * 0.1);
}
function frogScarf(g, h, r, color) {
  const m = M(color, { roughness: 0.95 }); add(g, new THREE.TorusGeometry(r * 0.55, r * 0.11, 6, 16), m, 0, h * 0.42, 0).rotation.x = Math.PI / 2;
  const t = add(g, new THREE.BoxGeometry(r * 0.2, r * 0.05, r * 0.55), m, r * 0.25, h * 0.38, -r * 0.6); t.rotation.x = 0.5;
}
// an icicle that falls from the sky at (x, z) after `t` seconds; a shadow grows where it will land
function icicleDrop(G, x, z, t) {
  if (G.blocked(x, z, 0.2)) return;
  x = clamp(x, -G.W / 2 + 0.3, G.W / 2 - 0.3); z = clamp(z, -G.H / 2 + 0.3, G.H / 2 - 0.3);
  const g = new THREE.Group(), sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a3a6a, transparent: true, opacity: 0, depthWrite: false }));
  sh.position.set(x, 0.025, z); g.add(sh);
  const ic = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.75, 7), M(0xcff4ff, { roughness: 0.15, transparent: true, opacity: 0.92 })); ic.rotation.x = Math.PI; g.add(ic);
  let k = 0;
  G.prop(g, dt => {
    k += dt / t; sh.material.opacity = Math.min(0.45, k * 0.5); sh.scale.setScalar(0.4 + 0.6 * Math.min(1, k));
    ic.position.set(x, 0.4 + Math.max(0, 1 - k) * 9, z);
    if (k >= 1) { G.fx.puff(x, 0.3, z, 10, [0xcff4ff, 0xffffff], 3, 0.07); G.fx.sfx.block(); G.crackAt(x, z, 0, 0.35); if (dist(G.p, { x, z }) < 0.42 + G.p.r * 0.5) G.hurt(1); return false; }
  });
}
// the string between two Mitten Frogs: it hurts to touch
const mittenString = (G, a, b) => rope(G, a, b, 0.035, 0xfff1e0);
// a rope between two enemies that hurts Rae; gone when either is (or when until() says so)
function rope(G, a, b, w, color, until = () => false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5), M(color, { roughness: 1 }));
  G.prop(m, () => {
    if (a.dead || b.dead || until()) return false;
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz);
    m.position.set(a.x, 0.35, a.z); m.rotation.y = Math.atan2(dx, dz); m.scale.set(1, 1, L);
    if (!a.spawnT && !b.spawnT && segDist(G.p.x, G.p.z, a.x, a.z, b.x, b.z) < G.p.r * 0.6 + 0.05 && dist(G.p, a) > a.r && dist(G.p, b) > b.r) G.hurt(1);
  });
}

// a line on the floor showing where something is about to come (fades after t seconds)
function lineWarn(G, x0, z0, x1, z1, t, color = 0xff4d6d) {
  const L = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
  m.position.set(x0, 0.03, z0); m.rotation.y = Math.atan2(x1 - x0, z1 - z0); m.scale.set(1, 1, L);
  let k = 0; G.prop(m, dt => { k += dt; m.material.opacity = 0.25 + 0.2 * Math.sin(k * 25); return k < t; });
}

// ---- shots
const PAPER = { color: 0xf6f3ea, shape: 'paper', r: 0.17 };
const BEAN = { color: 0x6b3e1f, shape: 'bean', r: 0.15 };
const HEART = { color: 0xff5fa8, shape: 'heart', r: 0.2 };
const WATER = { color: 0x3fc4ff, r: 0.16 };
const GOLD = { color: 0xf2c230, r: 0.15 };
const RED = { color: 0xff2040, r: 0.17 };
const SNOW = { color: 0xffffff, r: 0.2 };
const ICE = { color: 0x9fe3ff, r: 0.15, shape: 'cube' };
const BUBBLE = { color: 0xbfe9ff, r: 0.34, opacity: 0.55, home: 0.7, life: 4.5, pop: { n: 6, speed: 3, color: 0x7fd0f5, r: 0.13 } };
const BAUBLES = [0xff5252, 0xffe066, 0x8fd9ff, 0xff8fb8, 0xb9a3ff];
const RAINBOW = [0xff4b4b, 0xff9a3c, 0xffe14d, 0x5fd35a, 0x3fa7ff, 0x9a5cff];
const PASTEL = [0xff9ccf, 0xffe680, 0x8fdcff, 0xc3a8ff, 0x9ff0c8];

// ---- things bosses leave about (see Game.prop)
function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}
// a puddle that hurts Rae while she stands in it
function puddle(G, x, z, r, life, color, arm = 0.5) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
  m.position.set(x, 0.02 + Math.random() * 0.01, z);
  let t = 0;
  return G.prop(m, dt => {
    t += dt; const k = Math.min(1, t / arm);
    m.scale.setScalar(0.3 + 0.7 * k); m.material.opacity = 0.75 * Math.min(k, (life - t) / 0.6);
    if (t > arm && t < life - 0.3 && dist(G.p, { x, z }) < r + G.p.r * 0.2) G.hurt(1);
    return t < life;
  });
}
// a laser from (x, z) along ang: a thin flicker as a warning, then the real thing.
// o: { x, z, ang, len, w, warn, on, colors, follow (an enemy it comes out of), spin, track (aims at Rae while warning) }
function beam(G, o) {
  const g = new THREE.Group(), cols = o.colors || [0xff2040];
  cols.forEach((c, i) => g.add(new THREE.Mesh(new THREE.BoxGeometry(1 / cols.length, 0.14, 1).translate((i + 0.5) / cols.length - 0.5, 0, 0.5), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, depthWrite: false }))));
  g.position.y = 0.45;
  const b = { len: 16, w: 0.5, spin: 0, ...o, t: 0 };
  G.prop(g, dt => {
    b.t += dt;
    if (b.follow) { if (b.follow.dead) return false; b.x = b.follow.x; b.z = b.follow.z; }
    if (b.track && b.t < b.warn * 0.65) b.ang = angTo(b, G.p) + (b.off || 0);
    b.ang += b.spin * dt;
    const on = b.t > b.warn;
    g.position.x = b.x; g.position.z = b.z; g.rotation.y = b.ang;
    g.scale.set(on ? b.w : b.w * 0.2, on ? 1 : 0.4, b.len);
    for (const m of g.children) m.material.opacity = on ? 0.88 : 0.22 + 0.18 * Math.sin(b.t * 30);
    if (on && segDist(G.p.x, G.p.z, b.x, b.z, b.x + Math.sin(b.ang) * b.len, b.z + Math.cos(b.ang) * b.len) < b.w / 2 + G.p.r * 0.55) G.hurt(1);
    return b.t < b.warn + b.on;
  });
  return b;
}
// throw `mesh` in an arc to (tx, tz), with a ring showing where it will land
function lob(G, x, z, tx, tz, dur, mesh, onLand, h = 2.6) {
  const g = new THREE.Group();
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.45, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.7, depthWrite: false }));
  mark.position.set(tx, 0.03, tz); g.add(mark, mesh);
  let t = 0;
  G.prop(g, dt => {
    t += dt; const k = Math.min(1, t / dur);
    mesh.position.set(x + (tx - x) * k, 0.5 + Math.sin(Math.PI * k) * h, z + (tz - z) * k); mesh.rotation.y += dt * 5;
    mark.scale.setScalar(1.3 - 0.3 * k);
    if (k >= 1) { onLand(tx, tz); return false; }
  });
}
const candyMat = (() => { let m; return () => {
  if (m) return m;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#e2283b';
  for (let i = 0; i < 8; i += 2) { g.beginPath(); g.moveTo(32, 32); for (let k = 0; k <= 10; k++) { const a = (i + k / 10) / 8 * Math.PI * 2 + k * 0.08; g.lineTo(32 + Math.cos(a) * 34, 32 + Math.sin(a) * 34); } g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }); m.userData.keep = true;
  return m;
}; })();

// a tadpole: a round body, big eyes and a wiggly tail (the tail is returned, to wiggle)
function tadpole(g, r) {
  const skin = M(0x3d3b5c, { roughness: 0.45 });
  add(g, sphere(r), skin, 0, r * 0.8, 0).scale.set(1, 0.85, 1.1);
  for (const sx of [-1, 1]) { add(g, sphere(r * 0.3), M(0xffffff), sx * r * 0.45, r * 1.25, r * 0.55); add(g, sphere(r * 0.16), M(0x111111), sx * r * 0.48, r * 1.3, r * 0.75); }
  const tail = new THREE.Group(); tail.position.set(0, r * 0.75, -r * 0.8); g.add(tail);
  const t = add(tail, new THREE.ConeGeometry(r * 0.55, r * 2.2, 8), skin, 0, 0, -r * 1.05); t.rotation.x = -Math.PI / 2; t.scale.x = 0.35;
  return tail;
}

// ---- props (model units: the boss frog is 1.1 tall; head bone at the neck, torso bone at the hips)
const HEAD = BOSS_HEAD_TOP;
function santaHat(head) {
  const g = new THREE.Group(); g.position.set(0, HEAD - 0.05, -0.02); g.rotation.set(-0.15, 0, -0.35); head.add(g);
  add(g, new THREE.ConeGeometry(0.15, 0.34, 16), M(0xd62839), 0, 0.17, 0);
  add(g, new THREE.TorusGeometry(0.15, 0.045, 8, 20).rotateX(Math.PI / 2), M(0xffffff, { roughness: 1 }), 0, 0, 0);
  add(g, sphere(0.055), M(0xffffff, { roughness: 1 }), 0, 0.35, 0);
}
function tiara(head) {
  const gold = M(0xffd23f, { metalness: 0.6, roughness: 0.3 }), g = new THREE.Group(); g.position.set(0, HEAD - 0.02, 0.02); g.rotation.x = -0.2; head.add(g);
  add(g, new THREE.TorusGeometry(0.1, 0.015, 6, 20).rotateX(Math.PI / 2), gold);
  for (let i = -2; i <= 2; i++) { const a = i * 0.45, c = add(g, new THREE.ConeGeometry(0.022, i ? 0.07 : 0.11, 6), gold, Math.sin(a) * 0.1, i ? 0.035 : 0.055, Math.cos(a) * 0.1); c.rotation.x = 0; }
  add(g, sphere(0.025), M(0xff5fa8, { roughness: 0.2 }), 0, 0.03, 0.11);
}
function skirt(torso, tex) {
  const m = add(torso, new THREE.CylinderGeometry(0.235, 0.36, 0.24, 28, 1, true), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }), 0, 0.0, 0.03);
  add(torso, new THREE.TorusGeometry(0.36, 0.022, 6, 32).rotateX(Math.PI / 2), M(0xffffff, { roughness: 1 }), 0, -0.12, 0.03);
  return m;
}
function bearskin(head) {
  // the tall fur hat of the Queen's Guard: a fluffy dome, taller than it is wide
  const fur = M(0x17171d, { roughness: 1 });
  const g = new THREE.Group(); g.position.set(0, HEAD - 0.04, -0.05); head.add(g);
  add(g, new THREE.SphereGeometry(0.175, 20, 14), fur, 0, 0.17, 0).scale.set(1, 1.6, 1);
  add(g, new THREE.CylinderGeometry(0.155, 0.16, 0.16, 18), fur, 0, 0.07, 0);
  const strap = add(g, new THREE.TorusGeometry(0.16, 0.012, 6, 20, Math.PI), M(0xf2c230, { metalness: 0.5 }), 0, -0.02, 0.02); strap.rotation.z = Math.PI;
}
function coffeeCup(head) {
  const g = new THREE.Group(); g.position.set(0.02, HEAD + 0.03, -0.03); g.rotation.z = -0.15; head.add(g);
  add(g, new THREE.CylinderGeometry(0.1, 0.08, 0.14, 18), M(0xffffff, { roughness: 0.3 }), 0, 0.07, 0);
  add(g, new THREE.CylinderGeometry(0.09, 0.09, 0.01, 18), M(0x5a3214), 0, 0.135, 0);
  add(g, new THREE.TorusGeometry(0.04, 0.013, 6, 12), M(0xffffff, { roughness: 0.3 }), 0.1, 0.07, 0);
  for (const [x, y, r] of [[0, 0.16, 0.06], [0.03, 0.2, 0.04], [-0.02, 0.22, 0.03]]) add(g, sphere(r), M(0xfff6e6, { roughness: 0.9 }), x, y, 0);
  add(g, new THREE.CylinderGeometry(0.105, 0.105, 0.03, 18), M(0xd8892e), 0, 0.05, 0);   // sleeve
  return g;
}
function scarf(torso) {
  const t = M(0x2bb5a5, { roughness: 0.9 });
  add(torso, new THREE.TorusGeometry(0.15, 0.05, 8, 20).rotateX(Math.PI / 2), t, 0, 0.32, 0.02);
  add(torso, new THREE.BoxGeometry(0.08, 0.2, 0.035), t, 0.08, 0.22, 0.17).rotation.z = 0.15;
  for (const y of [0.15, 0.25]) add(torso, new THREE.BoxGeometry(0.082, 0.02, 0.037), M(0xffffff), 0.08 + (0.22 - y) * 0.15, y, 0.17).rotation.z = 0.15;
}
function bowtie(torso, color, size = 1) {
  const g = new THREE.Group(); g.position.set(0, 0.32, 0.16); g.scale.setScalar(size); g.rotation.x = -0.45 * Math.min(1, size - 1); torso.add(g);
  const m = M(color);
  for (const sx of [-1, 1]) { const c = add(g, new THREE.ConeGeometry(0.045, 0.08, 10), m, sx * 0.04, 0, 0); c.rotation.z = sx * Math.PI / 2; }
  add(g, sphere(0.022), m); return g;
}
function briefcase(b) {
  const arm = b.limbs[1].pivot, g = new THREE.Group(); g.position.set(0.27, -0.29, 0.03); arm.add(g);
  add(g, new THREE.BoxGeometry(0.06, 0.15, 0.2), M(0x6b3b1f, { roughness: 0.5 }));
  add(g, new THREE.TorusGeometry(0.035, 0.01, 6, 10, Math.PI), M(0x2b1a10), 0, 0.075, 0).rotation.y = Math.PI / 2;
  add(g, new THREE.BoxGeometry(0.065, 0.02, 0.05), M(0xf2c230, { metalness: 0.6 }), 0, 0.03, 0);
}
function starClip(head) {
  const s = add(head, new THREE.OctahedronGeometry(0.06), M(0xffe14d, { emissive: 0xffe14d, emissiveIntensity: 0.3, metalness: 0.3 }), 0.16, HEAD - 0.05, 0.06);
  s.scale.set(1, 1, 0.4);
}
function teamShield(g, r) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.15, 2), new THREE.MeshStandardMaterial({ color: 0xffd23f, transparent: true, opacity: 0.22, roughness: 0.2, wireframe: true, depthWrite: false }));
  m.position.y = r; g.add(m); m.visible = false;
  return m;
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

  // ------------------------------------------------------------ pond life
  tad: { name: 'Tadpole', hp: 3, r: 0.2, speed: 3.2, cost: 2, floor: 1, pack: 4, swim: 1.5,
    build(g, r, e) { e.tail = tadpole(g, r); return { capY: r * 0.8, sy: 1 }; },
    ai(e, dt, G) { go(e, angTo(e, G.p) + Math.sin(e.age * 6 + e.seed) * 0.6, e.speed); e.tail.rotation.y = Math.sin(e.age * 22 + e.seed) * 0.6; } },
  lurker: { name: 'Pond Lurker', hp: 10, r: 0.36, speed: 0, cost: 2, floor: 1, needsPond: true, heavy: true,
    build(g, r, e) { e.h = frog(g, 'grunt', r, 'swamp'); return look(e.h); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt; e.face = angTo(e, G.p);
      const under = -e.h * 0.78, gone = -e.h - 0.3;
      if (e.state === 'up') { e.y += (0 - e.y) * Math.min(1, dt * 12); if (e.t <= 0.35 && !e.shot) { e.shot = true; fan(e, G, 3, 0.3, 4.2, { color: 0x9fd27f }); e.sq = -0.3; } if (e.t <= 0) { state(e, 'down', 0.4); } }
      else if (e.state === 'down') { e.y += (gone - e.y) * Math.min(1, dt * 10); e.hidden = true; if (e.t <= 0) { const s = G.pondSpot(); e.x = s.x; e.z = s.z; e.y = gone; state(e, 'eyes', 1.4 + Math.random()); } }
      else { e.hidden = true; e.harmless = true; e.y += (under - e.y) * Math.min(1, dt * 6); if (e.t <= 0) { e.hidden = false; e.harmless = false; e.shot = false; state(e, 'up', 1.3); G.fx.ring(e.x, e.z, 0.8, 0xe8fbff); } }
      if (e.state !== 'eyes') e.harmless = false;
    } },
  tongue: { name: 'Tongue Frog', hp: 11, r: 0.38, speed: 2, cost: 2, floor: 1,
    build(g, r) { return look(frog(g, 'grunt', r, 'rose')); },
    ai(e, dt, G) {
      e.t -= dt; const d = dist(e, G.p);
      if (e.state === 'lick') { e.mvx = e.mvz = 0; e.jit = e.t > 0.3 ? 0.5 : 0; if (e.t <= 0) state(e, 'walk', 1.4 + Math.random()); return; }
      go(e, angTo(e, G.p), d > 2.2 ? e.speed : -e.speed * 0.4); e.face = angTo(e, G.p); e.hop = 6;
      if (e.t <= 0 && d < 3.2) { state(e, 'lick', 0.75); beam(G, { follow: e, x: e.x, z: e.z, ang: e.face, len: 3, w: 0.24, warn: 0.45, on: 0.25, track: true, colors: [0xff7fa8] }); }
    } },
  bubbler: { name: 'Bubble Frog', hp: 10, r: 0.36, speed: 1.6, cost: 2, floor: 1,
    build(g, r) { return look(frog(g, 'grunt', r, 'lilac')); },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p);
      if (d < 3.5) go(e, a + Math.PI, e.speed); else if (d > 5.5) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.5);
      e.face = a; e.t -= dt;
      if (e.t <= 0) { e.t = 2.8 + Math.random(); e.sq = -0.3; G.shoot(e.x, e.z, a, 1.4, BUBBLE); G.fx.sfx.shoot(); }
    } },
  croaker: { name: 'Croaker', hp: 22, r: 0.5, speed: 1.1, cost: 3, floor: 2, heavy: true,
    build(g, r, e) { const h = frog(g, 'brute', r, 'olive'); e.sac = add(g, sphere(r * 0.42), M(0xffe9a8, { roughness: 0.4 }), 0, h * 0.3, r * 0.72); e.sac.scale.setScalar(0.2); return look(h); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'puff') {
        e.mvx = e.mvz = 0; e.sac.scale.setScalar(0.2 + 0.9 * (1 - Math.max(0, e.t) / 0.8)); e.jit = 0.3;
        if (e.t <= 0) { e.jit = 0; e.sac.scale.setScalar(0.2); e.sq = -0.4; const gap = Math.random() * 6; for (let i = 0; i < 18; i++) { const a = gap + i / 18 * Math.PI * 2; if (i % 9 < 2) continue; G.shoot(e.x, e.z, a, 3, { color: 0xc9b458, r: 0.15 }); } G.fx.ring(e.x, e.z, 2, 0xffe9a8); G.fx.sfx.pop(); state(e, 'walk', 2.4 + Math.random()); }
        return;
      }
      go(e, angTo(e, G.p), e.speed); e.hop = 4;
      if (e.t <= 0) state(e, 'puff', 0.8);
    } },
  mama: { name: 'Mama Toad', hp: 32, r: 0.68, speed: 0.8, cost: 4, floor: 2, heavy: true,
    build(g, r) { return look(frog(g, 'brute', r, 'brown')); },
    ai(e, dt, G) {
      go(e, angTo(e, G.p) + e.side * 0.6, e.speed); e.hop = 3; e.t -= dt;
      if (e.t <= 0) { e.t = 3.6 + Math.random(); e.sq = -0.35; if (G.enemies.length < 16) for (let k = 0; k < 3; k++) G.spawn('tad', e.x + (Math.random() - 0.5), e.z + (Math.random() - 0.5), { quick: true }); }
    } },

  // ------------------------------------------------------------ chapter 2: the frogs of the Frozen Pond (ch: 2)
  flake: { name: 'Frost Froglet', ch: 2, hp: 8, r: 0.38, speed: 2, cost: 1, floor: 1,
    build(g, r) { const h = frog(g, 'grunt', r, 'frost'); bobble(g, h, r, 0xff6b6b); return look(h); },
    ai(e, dt, G) { go(e, angTo(e, G.p) + Math.sin(e.age * 2 + e.seed) * 0.4, e.speed); e.hop = 6; } },
  // rolls at you inside a snowball that grows as it goes, and bursts against walls
  snowball: { name: 'Snowball Frog', ch: 2, hp: 12, r: 0.4, speed: 0, cost: 2, floor: 1,
    build(g, r, e) {
      const h = frog(g, 'grunt', r * 0.7, 'ice', { lift: r * 0.9 });
      e.ball = add(g, new THREE.IcosahedronGeometry(r * 0.95, 2), M(0xffffff, { roughness: 0.95, flatShading: true }), 0, r * 0.9, 0);
      e.r0 = e.r; return look(h + r * 0.9);
    },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'roll') {
        const want = angTo(e, G.p), a = e.face + clamp(wrap(want - e.face), -1, 1) * dt * 0.9;
        e.v = Math.min(6.5, (e.v || 1) + dt * 3); go(e, a, e.v);
        e.grow = Math.min(1.7, (e.grow || 1) + dt * 0.18); e.r = e.r0 * e.grow; e.ball.scale.setScalar(e.grow);
        e.ball.rotation.x += dt * e.v * 2;
        if (e.hitX || e.hitZ || e.t <= 0) {   // splat!
          G.fx.puff(e.x, 0.5, e.z, 18, [0xffffff, 0xdff3ff], 4, 0.12); G.fx.sfx.pop(); G.fx.ring(e.x, e.z, 1.2 * e.grow, 0xffffff);
          ringShot(e, G, Math.round(4 + e.grow * 4), 3.4, Math.random() * 6, SNOW); G.crackAt(e.x, e.z, 0.8, 0.5);
          e.grow = 1; e.r = e.r0; e.ball.scale.setScalar(1); e.v = 0; state(e, 'dizzy', 1.4); e.sq = -0.4;
        }
      } else { e.mvx = e.mvz = 0; e.face = angTo(e, G.p); e.jit = e.t < 0.4 ? 0.5 : 0; if (e.t <= 0) { e.jit = 0; state(e, 'roll', 4); } }
    } },
  // keeps away, and drops icicles round you: a shadow shows where each will land
  icicle: { name: 'Icicle Frog', ch: 2, hp: 10, r: 0.36, speed: 1.5, cost: 2, floor: 1,
    build(g, r) { const h = frog(g, 'grunt', r, 'ice'); const m = M(0xcff4ff, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9 });
      for (let i = -1; i <= 1; i++) { const c = add(g, new THREE.ConeGeometry(r * 0.12, r * (i ? 0.45 : 0.65), 6), m, i * r * 0.28, h * 0.98, 0); c.rotation.z = -i * 0.25; } return look(h); },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p);
      if (d < 3.2) go(e, a + Math.PI, e.speed); else if (d > 5) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.6);
      e.face = a; e.t -= dt;
      if (e.t <= 0) { e.t = 2.6 + Math.random(); e.sq = -0.35; G.fx.sfx.shoot();
        const n = G.floorNum >= 5 ? 4 : 3; for (let i = 0; i < n; i++) { const r = i ? 0.9 + Math.random() * 0.9 : 0, b = Math.random() * 6; icicleDrop(G, G.p.x + Math.sin(b) * r + G.p.vx * 0.4, G.p.z + Math.cos(b) * r + G.p.vz * 0.4, 0.9 + i * 0.15); } }
    } },
  // zooms in a straight line, bouncing off the walls, then stops to spin and pick a new line
  skater: { name: 'Skater Frog', ch: 2, hp: 9, r: 0.34, speed: 7, cost: 2, floor: 1,
    build(g, r) { const h = frog(g, 'grunt', r, 'blue'); frogScarf(g, h, r, 0xff5a7a);
      const bl = M(0xdfe6ee, { metalness: 0.7, roughness: 0.25 }); for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(r * 0.08, r * 0.08, r * 0.9), bl, sx * r * 0.35, r * 0.04, 0); return look(h); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'skate') {
        if (e.hitX) e.dx = -e.dx; if (e.hitZ) e.dz = -e.dz; if (e.hitX || e.hitZ) { e.n++; G.fx.ring(e.x, e.z, 0.6, 0xdff6ff, 0.3); }
        e.mvx = e.dx * e.speed; e.mvz = e.dz * e.speed; e.face = Math.atan2(e.dx, e.dz);
        e.tr = (e.tr || 0) - dt; if (e.tr <= 0) { e.tr = 0.08; G.fx.puff(e.x, 0.05, e.z, 1, 0xffffff, 0.5, 0.05); }
        if (e.n >= 3 || e.t <= 0) state(e, 'spin', 0.9);
      } else { e.mvx = e.mvz = 0; e.face += dt * 14; if (e.t <= 0) { const a = angTo(e, G.p) + (Math.random() - 0.5) * 0.3; e.dx = Math.sin(a); e.dz = Math.cos(a); state(e, 'skate', 4); } }
    } },
  // hides as a heap of snow that creeps up on you, then bursts out
  drift: { name: 'Snow Frog', ch: 2, hp: 14, r: 0.4, speed: 2.6, cost: 2, floor: 1,
    build(g, r, e) { e.h = frog(g, 'grunt', r, 'snowy'); e.frog = g.children[g.children.length - 1];
      e.heap = add(g, new THREE.SphereGeometry(r * 1.25, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffffff, { roughness: 1 }), 0, 0, 0); e.heap.scale.y = 0.55; return look(e.h); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'out') {
        go(e, angTo(e, G.p), e.speed); e.hop = 7;
        if (e.t <= 0) {   // back under the snow
          e.mvx = e.mvz = 0; ringShot(e, G, 6, 3, Math.random() * 6, SNOW); G.fx.puff(e.x, 0.2, e.z, 12, 0xffffff, 2.5, 0.1);
          e.hidden = e.harmless = true; e.heap.visible = true; e.frog.visible = false; e.hop = 0; state(e, 'hide', 1.5);
        }
        return;
      }
      e.hidden = e.harmless = true; e.heap.visible = true; e.frog.visible = false;
      go(e, angTo(e, G.p), 0.9); e.heap.scale.y = 0.55 + Math.sin(e.age * 8) * 0.05;
      if (dist(e, G.p) < 2.3 && e.t <= 0) {   // burst out
        e.hidden = e.harmless = false; e.heap.visible = false; e.frog.visible = true; e.sq = 0.5;
        G.fx.puff(e.x, 0.4, e.z, 20, [0xffffff, 0xe6f4ff], 4, 0.12); G.fx.sfx.pop(); state(e, 'out', 2.6);
      }
    } },
  // come in twos, tied together by a mitten string that hurts: they circle you on opposite sides
  mitten: { name: 'Mitten Frogs', ch: 2, hp: 10, r: 0.34, speed: 2.4, cost: 2, floor: 1, pack: 2,
    build(g, r, e) { const c = Math.random() < 0.5 ? ['red', 0xff4d5e] : ['navy', 0x5b8cff]; const h = frog(g, 'grunt', r, c[0]); bobble(g, h, r, c[1]);
      for (const sx of [-1, 1]) add(g, sphere(r * 0.2), M(c[1], { roughness: 0.9 }), sx * r * 0.75, h * 0.3, r * 0.2).scale.set(1, 1.2, 0.8); return look(h); },
    ai(e, dt, G) {
      if (!e.partner) { const o = G.enemies.find(o => o !== e && o.type === 'mitten' && !o.partner && !o.dead); if (o) { e.partner = o; o.partner = e; e.lead = true; mittenString(G, e, o); } else e.partner = 'none'; }
      const pt = e.partner !== 'none' && !e.partner.dead ? e.partner : null;
      const mad = !pt && e.partner !== 'none';
      if (pt && !e.lead) e.orb = pt.orb + Math.PI;   // always on the other side of Rae from its partner
      else e.orb = (e.orb ?? angTo(G.p, e)) + dt * (mad ? 1.6 : 1.1);
      const R = 2.2 + Math.sin(e.age * 0.8) * 0.8, tx = G.p.x + Math.sin(e.orb) * R, tz = G.p.z + Math.cos(e.orb) * R;
      const d = Math.hypot(tx - e.x, tz - e.z); go(e, Math.atan2(tx - e.x, tz - e.z), Math.min(e.speed * (mad ? 1.6 : 1), d * 3)); e.face = angTo(e, G.p); e.hop = 7;
    } },
  // breathes in, then blows a freezing wind that pushes you across the ice, with a few snowflakes in it
  puffer: { name: 'Frosty Puffer', ch: 2, hp: 16, r: 0.48, speed: 1, cost: 3, floor: 2, heavy: true,
    build(g, r) { const h = frog(g, 'brute', r, 'frost'); bobble(g, h, r, 0x7fd3ff); return look(h); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'inhale') { e.mvx = e.mvz = 0; e.face = angTo(e, G.p); e.sq = 0.25 * (1 - e.t / 1); e.jit = 0.3; if (e.t <= 0) { e.jit = 0; state(e, 'blow', 1.6); e.sq = -0.4; G.fx.sfx.shoot(); } return; }
      if (e.state === 'blow') {
        e.mvx = e.mvz = 0;
        const a = e.face, d = dist(e, G.p), off = Math.abs(wrap(angTo(e, G.p) - a));
        if (d < 7 && off < 0.5) G.push(Math.sin(a) * 9, Math.cos(a) * 9, dt);
        e.st = (e.st || 0) - dt; if (e.st <= 0) { e.st = 0.12; G.fx.puff(e.x + Math.sin(a) * 0.6, 0.4, e.z + Math.cos(a) * 0.6, 3, [0xffffff, 0xcfefff], 6, 0.06); if (Math.random() < 0.4) G.shoot(e.x, e.z, a + (Math.random() - 0.5) * 0.7, 4.5, SNOW); }
        if (e.t <= 0) state(e, 'walk', 2.5 + Math.random());
        return;
      }
      go(e, angTo(e, G.p), e.speed); e.hop = 3;
      if (e.t <= 0 && dist(e, G.p) < 6) state(e, 'inhale', 1);
    } },

  // ------------------------------------------------------------ Friggle Fraggle's team (rare in normal rooms)
  // ------------------------------------------------------------ chapter 3: the monkeys of the Jungle (ch: 3)
  // All one model (models/monkey.glb), rigged like the stuffed frogs and recoloured (APE colours).
  monk: { name: 'Cheeky Monkey', ch: 3, model: 'monkey', skin: 'chimp', hp: 9, r: 0.38, speed: 2.2, cost: 1, floor: 1,
    build(g, r, e) { return ape(g, e, r, 'chimp'); },
    ai(e, dt, G) { const d = dist(e, G.p); go(e, angTo(e, G.p) + Math.sin(e.age * 2.6 + e.seed) * 0.55, e.speed); pose(e, { up: d < 1.8 ? 0.6 + 0.4 * Math.sin(e.age * 14) : 0 }); } },
  // keeps back and throws bananas that loop round like boomerangs
  tosser: { name: 'Banana Monkey', ch: 3, model: 'monkey', skin: 'golden', hp: 10, r: 0.36, speed: 1.8, cost: 2, floor: 1,
    build(g, r, e) { return ape(g, e, r, 'golden'); },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p);
      if (d < 3.4) go(e, a + Math.PI, e.speed); else if (d > 5.5) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.6);
      e.face = a; e.t -= dt; pose(e, { fwd: e.t > 2.1 ? 1 : 0 });
      if (e.t <= 0) { e.t = 2.4 + Math.random(); e.sq = -0.25; for (const s of [-1, 1]) G.shoot(e.x, e.z, a - s * 0.55, 4, { ...BANANA, turn: s * 1.5, life: 3.2 }); G.fx.sfx.shoot(); }
    } },
  // lobs coconuts at where you're going: they crack open into a ring of shots
  coco: { name: 'Coconut Monkey', ch: 3, model: 'monkey', skin: 'grey', hp: 12, r: 0.38, speed: 1.5, cost: 2, floor: 1,
    build(g, r, e) { return ape(g, e, r, 'grey'); },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p);
      if (d < 3) go(e, a + Math.PI, e.speed); else if (d > 6) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.4);
      e.face = a; e.t -= dt; pose(e, { up: e.t < 0.4 ? 1 : 0 });
      if (e.t <= 0) { e.t = 3 + Math.random(); coconut(e, G, G.p.x + G.p.vx * 0.5, G.p.z + G.p.vz * 0.5, 6); }
    } },
  // swings in on a vine: a big leap to near you, and a ring of shots where it lands
  swinger: { name: 'Vine Swinger', ch: 3, model: 'monkey', skin: 'orange', hp: 13, r: 0.4, speed: 0, cost: 3, floor: 1,
    build(g, r, e) { return ape(g, e, r, 'orange'); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0;
      if (e.state !== 'jump') { e.t -= dt; e.face = angTo(e, G.p); pose(e, { crouch: e.t < 0.4 ? 0.8 : 0 }); e.jit = e.t < 0.3 ? 0.6 : 0; if (e.t <= 0) { e.state = 'jump'; e.jit = 0; startLeap(e, G, 4); } }
      else { pose(e, { up: 1 }); if (leap(e, dt, G, 0.75, 2.2)) { e.state = 'sit'; e.t = 1.3 + Math.random() * 0.5; e.sq = -0.4; ringShot(e, G, 8, 3.4, Math.random() * 6, { color: 0xffb43d, r: 0.16 }); G.fx.ring(e.x, e.z, 1.1, 0xffb43d); } }
    } },
  // little ones, three at a time, circling in
  babymonk: { name: 'Baby Monkey', ch: 3, model: 'monkey', skin: 'pinky', hp: 4, r: 0.25, speed: 3.2, cost: 2, floor: 1, pack: 3,
    build(g, r, e) { return ape(g, e, r, 'pinky'); },
    ai(e, dt, G) { const d = dist(e, G.p); go(e, angTo(e, G.p) + (d > 1.3 ? e.side * 0.9 : 0), e.speed); pose(e, { up: Math.max(0, Math.sin(e.age * 10 + e.seed)) * 0.6 }); } },
  // sits behind its bongos and drums out rings of shots
  drummer: { name: 'Bongo Monkey', ch: 3, model: 'monkey', skin: 'red', hp: 20, r: 0.5, speed: 0.7, cost: 3, floor: 2, heavy: true,
    build(g, r, e) { const l = ape(g, e, r, 'red'); bongos(g, r); return l; },
    ai(e, dt, G) {
      e.t -= dt; e.face = angTo(e, G.p);
      if (e.state === 'drum') {
        e.mvx = e.mvz = 0; e.st = (e.st || 0) - dt; pose(e, { fwd: 0.5 + 0.5 * Math.sin(e.age * 22) });
        if (e.st <= 0 && e.n < 3) { e.st = 0.42; e.n++; e.sq = -0.2; ringShot(e, G, 10, 3, e.n * 0.31, { color: 0xff7a3d, r: 0.15 }); G.fx.ring(e.x, e.z, 1.2, 0xffb43d, 0.25); }
        if (e.t <= 0) state(e, 'walk', 2.4 + Math.random());
        return;
      }
      pose(e); go(e, angTo(e, G.p) + e.side * 0.8, e.speed);
      if (e.t <= 0) state(e, 'drum', 1.4);
    } },
  // runs in, grabs a coin (or a key) and runs off with it: catch it to get it back
  thief: { name: 'Sneaky Monkey', ch: 3, model: 'monkey', skin: 'purple', hp: 8, r: 0.34, speed: 3.4, cost: 2, floor: 2,
    build(g, r, e) { return ape(g, e, r, 'purple'); },
    ai(e, dt, G) {
      const p = G.p;
      if (e.loot) { flee(e, G, e.speed * 1.25); pose(e, { up: 1 }); return; }
      go(e, angTo(e, p), e.speed); pose(e, { fwd: dist(e, p) < 1.6 ? 1 : 0 });
      if (dist(e, p) < p.r + e.r + 0.05) {
        if (p.coins > 0) { p.coins--; G.hud.coins(p.coins, true); e.loot = 'coin'; }
        else if (p.keys > 0) { p.keys--; G.hud.keys(p.keys, true); e.loot = 'key'; }
        else e.loot = 'none';
        e.harmless = true; G.fx.sfx.pickup(); G.fx.puff(e.x, 0.8, e.z, 8, 0xfff27a, 2, 0.06); e.sq = 0.4;
        if (e.loot !== 'none') { e.bag = add(e.body, sphere(e.r * 0.35), M(e.loot === 'coin' ? 0xf2c230 : 0xffd23f, { metalness: 0.4 }), 0, e.r * 2.3, 0); G.hud.banner('Hey!', 'A monkey took your ' + e.loot + '. Catch it!', 1.6, false, e.loot); }
        G.later(0.6, () => { e.harmless = false; });
      }
    },
    death(e, G) { if (e.loot === 'coin' || e.loot === 'key') G.addThing(e.loot, { x: e.x, z: e.z }, { x: e.x, z: e.z }); } },
  // a big ape: beats its chest (a ring of shots), then charges
  bigape: { name: 'Big Ape', ch: 3, model: 'monkey', skin: 'slate', hp: 32, r: 0.68, speed: 1, cost: 4, floor: 2, heavy: true,
    build(g, r, e) { return ape(g, e, r, 'slate'); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'beat') {
        e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { fwd: 0.6 + 0.4 * Math.sin(e.age * 26) }); e.jit = 0.3;
        if (e.t <= 0) { e.jit = 0; e.sq = -0.4; ringShot(e, G, 14, 3.2, Math.random() * 6, { color: 0x8a6a4a, r: 0.17 }); G.fx.ring(e.x, e.z, 1.8, 0xc9a27a); G.fx.sfx.pop(); state(e, 'aim', 0.5); }
        return;
      }
      if (e.state === 'aim') { e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { crouch: 0.8 }); if (e.t <= 0) { e.dir = e.face; state(e, 'charge', 1.1); G.fx.sfx.shoot(); } return; }
      if (e.state === 'charge') { go(e, e.dir, 6.5); pose(e, { fwd: 1 }); if (e.hitX || e.hitZ) { G.fx.shake = Math.max(G.fx.shake, 0.3); e.sq = -0.4; state(e, 'walk', 1.6); } else if (e.t <= 0) state(e, 'walk', 2); return; }
      pose(e); go(e, angTo(e, G.p), e.speed); e.hop = 3;
      if (e.t <= 0) state(e, 'beat', 1);
    } },

  // ------------------------------------------------------------ chapter 4: the Graveyard (ch: 4)
  // Zombie frogs (the frog model, gone grey-green, with bandages), ghosts (models/gengar.glb, pale), and
  // skeletons (models/skelefrog.glb, small). The skeletons fall to pieces when beaten, and some get up again.
  // shambles at you, then lunges when it gets close
  zomb: { name: 'Zombie Froglet', ch: 4, hp: 10, r: 0.38, speed: 1.15, cost: 1, floor: 1,
    build(g, r) { const h = frog(g, 'grunt', r, 'zombie'); return look(h); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state === 'lunge') { go(e, e.dir, 5.2); if (e.t <= 0) state(e, 'walk', 1.3); return; }
      go(e, angTo(e, G.p) + Math.sin(e.age * 1.7 + e.seed) * 0.35, e.speed * (0.6 + 0.4 * Math.abs(Math.sin(e.age * 2.2 + e.seed)))); e.hop = 4;
      if (dist(e, G.p) < 1.9 && e.t <= 0) { e.dir = angTo(e, G.p); state(e, 'lunge', 0.3); e.sq = 0.3; }
    } },
  // a little ghost: drifts through anything, fades away, and comes back near you to spit a wisp
  ghost: { name: 'Ghost', ch: 4, model: 'gengar', hp: 9, r: 0.36, speed: 1.5, cost: 2, floor: 1, flying: true,
    build(g, r, e) { return spirit(g, e, r, 'gengar', 'white'); },
    ai(e, dt, G) { haunt(e, dt, G, () => G.shoot(e.x, e.z, angTo(e, G.p), 3.6, WISP)); } },
  // a little flame spirit: three at a time, circling you, then darting in
  wisp: { name: "Will-o'-the-Wisp", ch: 4, hp: 5, r: 0.28, speed: 2.4, cost: 3, floor: 1, pack: 3, flying: true,
    build(g, r, e) {
      const f = new THREE.Group(); f.position.y = r * 1.6; g.add(f); e.flame = f;
      const glow = new THREE.MeshStandardMaterial({ color: 0xbff6ff, emissive: 0x5fe0ff, emissiveIntensity: 0.9, roughness: 0.3 });
      add(f, sphere(r * 0.75), glow); const tip = add(f, new THREE.ConeGeometry(r * 0.55, r * 1.3, 12), glow, 0, r * 0.75, 0); tip.castShadow = false;
      for (const sx of [-1, 1]) add(f, sphere(r * 0.13), M(0x1d2340), sx * r * 0.28, r * 0.12, r * 0.62);
      return look(r * 2.4);
    },
    ai(e, dt, G) {
      e.t -= dt; e.flame.scale.set(1 + Math.sin(e.age * 13 + e.seed) * 0.08, 1 + Math.sin(e.age * 9 + e.seed) * 0.12, 1); e.flame.position.y = e.r * 1.6 + Math.sin(e.age * 3 + e.seed) * 0.08;
      if (e.state === 'dart') { go(e, e.dir, 6.5); if (e.t <= 0) state(e, 'walk', 1.8 + Math.random() * 1.5); return; }
      const a = angTo(G.p, e) + e.side * 0.9, R = 2.3;   // round and round her
      const tx = G.p.x + Math.sin(a) * R, tz = G.p.z + Math.cos(a) * R; go(e, Math.atan2(tx - e.x, tz - e.z), e.speed);
      if (e.t <= 0) { e.dir = angTo(e, G.p); state(e, 'dart', 0.45); G.fx.sfx.whoosh(); }
    } },
  // a skeleton frog: throws bones that loop back like boomerangs. Beaten, it may fall into a heap of
  // bones that pulls itself together again (hit the heap to finish it)
  skelly: { name: 'Skeleton Frog', ch: 4, model: 'skelefrog', hp: 11, r: 0.38, speed: 1.7, cost: 2, floor: 1,
    build(g, r, e) { return skeleton(g, e, r); },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p); e.t -= dt;
      if (e.state === 'throw') { e.mvx = e.mvz = 0; e.face = a; pose(e, { up: 1 }); if (e.t <= 0) { G.shoot(e.x, e.z, a + e.side * 0.5, 4, { ...BONE, turn: -e.side * 1.35, life: 3.2 }); G.fx.sfx.shoot(); state(e, 'walk', 2 + Math.random()); } return; }
      pose(e); go(e, d < 2.6 ? a + e.side * Math.PI / 2 : a, e.speed);
      if (e.t <= 0) state(e, 'throw', 0.45);
    },
    death(e, G) { regroup(e, G); } },
  // the heap a skeleton falls into: it rattles, then gets back up (once)
  bonepile: { name: 'Pile of Bones', ch: 4, hp: 5, r: 0.36, speed: 0, cost: 99, floor: 99,
    build(g, r) { heap(g, r); return look(r * 0.8); },
    ai(e, dt, G) {
      e.harmless = true; e.mvx = e.mvz = 0; e.t -= dt; e.jit = e.t < 0.8 ? 0.7 : 0;
      if (e.t <= 0) {   // up it gets: not a kill, the same skeleton
        const s = G.spawn(e.kind || 'skelly', e.x, e.z, { quick: true }); s.reborn = true; s.hp = s.maxHp * 0.6;
        G.fx.puff(e.x, 0.4, e.z, 12, [0xf2ead8, 0xffffff], 2.5, 0.07); e.dead = true; G.actors.remove(e.mesh);
      }
    } },
  // waits underground (a mound of earth that moves), bursts up under you, swipes, and digs back down
  digger: { name: 'Grave Frog', ch: 4, hp: 13, r: 0.4, speed: 2.2, cost: 2, floor: 1,
    build(g, r, e) {
      e.frog = new THREE.Group(); g.add(e.frog); const h = frog(e.frog, 'grunt', r, 'rot');
      e.heap = add(g, sphere(r * 0.9), M(0x6b5340, { roughness: 1 }), 0, 0, 0); e.heap.scale.set(1, 0.35, 1.2);
      return look(h);
    },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.state !== 'up' && e.state !== 'rise') {   // under the ground
        e.hidden = e.harmless = true; e.frog.visible = false; e.heap.visible = true; e.hop = 0;
        go(e, angTo(e, G.p), e.speed); e.heap.rotation.y += dt * 4;
        if (e.t <= 0 || dist(e, G.p) < 0.5) { e.mvx = e.mvz = 0; state(e, 'rise', 0.55); G.fx.ring(e.x, e.z, 0.8, 0x6b5340); }
        return;
      }
      if (e.state === 'rise') { e.mvx = e.mvz = 0; e.jit = 0.8; if (e.t <= 0) { e.jit = 0; e.hidden = e.harmless = false; e.frog.visible = true; e.heap.visible = false; e.sq = 0.6; ringShot(e, G, 8, 3.2, Math.random(), { color: 0x7a5a3a, r: 0.15 }); G.fx.puff(e.x, 0.3, e.z, 14, [0x6b5340, 0x8a6f4f], 3, 0.09); state(e, 'up', 2.6); } return; }
      go(e, angTo(e, G.p), e.speed * 0.45); e.hop = 4;
      if (e.t <= 0) { G.fx.puff(e.x, 0.3, e.z, 10, [0x6b5340, 0x8a6f4f], 2, 0.08); state(e, 'under', 2.2 + Math.random()); }
    } },
  // a big zombie: slow, heavy, and sick everywhere (puddles that sting), then it lurches at you
  bigzomb: { name: 'Big Zombie', ch: 4, hp: 34, r: 0.66, speed: 0.9, cost: 4, floor: 2, heavy: true,
    build(g, r) { const h = frog(g, 'brute', r, 'zombie'); return look(h); },
    ai(e, dt, G) {
      e.t -= dt; const a = angTo(e, G.p);
      if (e.state === 'sick') { e.mvx = e.mvz = 0; e.face = a; e.jit = 0.4; if (e.t <= 0) { e.jit = 0; e.sq = -0.3; for (let i = 0; i < 3; i++) { const d = 1.4 + i * 1.1, x = e.x + Math.sin(a + (i - 1) * 0.3) * d, z = e.z + Math.cos(a + (i - 1) * 0.3) * d; if (!G.blocked(x, z, 0.3)) puddle(G, x, z, 0.55, 4, 0x8fd14a); } fan(e, G, 5, 0.3, 3.4, SLIME); state(e, 'walk', 1.2); } return; }
      if (e.state === 'lurch') { go(e, e.dir, 5); if (e.t <= 0 || e.hitX || e.hitZ) state(e, 'walk', 2.4); return; }
      go(e, a, e.speed); e.hop = 3;
      if (e.t <= 0) { if (Math.random() < 0.5) state(e, 'sick', 0.8); else { e.dir = a; state(e, 'lurch', 0.7); e.sq = 0.4; } }
    } },
  // a skeleton with a bow: keeps its distance, takes aim (a line on the floor) and looses three arrows
  archer: { name: 'Skeleton Archer', ch: 4, model: 'skelefrog', hp: 12, r: 0.4, speed: 1.6, cost: 3, floor: 2,
    build(g, r, e) { const l = skeleton(g, e, r); bow(e); return l; },
    ai(e, dt, G) {
      const d = dist(e, G.p), a = angTo(e, G.p); e.t -= dt;
      if (e.state === 'aim') { e.mvx = e.mvz = 0; e.face = e.dir; pose(e, { fwd: 1 }); if (e.t <= 0) { for (let i = 0; i < 3; i++) G.later(i * 0.12, () => { if (!e.dead) G.shoot(e.x, e.z, e.dir + (i - 1) * 0.1, 6.5, ARROW); }); G.fx.sfx.shoot(); state(e, 'walk', 2.2 + Math.random()); } return; }
      pose(e); if (d < 3.2) flee(e, G, e.speed); else if (d > 5.5) go(e, a, e.speed); else go(e, a + e.side * Math.PI / 2, e.speed * 0.5);
      if (e.t <= 0) { e.dir = a; lineWarn(G, e.x, e.z, e.x + Math.sin(a) * 12, e.z + Math.cos(a) * 12, 0.7, 0xd8c8a8); state(e, 'aim', 0.75); }
    },
    death(e, G) { regroup(e, G); } },
  // a wailing ghost: fades in and out like the others, and wails out rings of sound
  banshee: { name: 'Wailing Ghost', ch: 4, model: 'gengar', hp: 16, r: 0.46, speed: 1.3, cost: 3, floor: 2, flying: true,
    build(g, r, e) { return spirit(g, e, r, 'gengar', 'blue'); },
    ai(e, dt, G) { haunt(e, dt, G, () => { ringShot(e, G, 12, 2.8, 0, WISP); G.later(0.35, () => { if (!e.dead) ringShot(e, G, 12, 2.8, Math.PI / 12, WISP); }); G.fx.ring(e.x, e.z, 1.6, 0x9ff0ff); }); } },
  // Zombiggle's hand: thrown, it lands and scuttles after you on its fingers
  zhand: { name: 'Zombie Hand', ch: 4, hp: 6, r: 0.32, speed: 2.6, cost: 99, floor: 99,
    build(g, r) { handMesh(g, r); return look(r * 1.3); },
    ai(e, dt, G) { go(e, angTo(e, G.p) + Math.sin(e.age * 6 + e.seed) * 0.4, e.speed); e.hop = 16; } },
  // Gengar's look-alikes: gone in one hit
  fakegar: { name: 'Gengar?', ch: 4, model: 'gengar', hp: 1, r: 0.6, speed: 2, cost: 99, floor: 99, flying: true,
    build(g, r, e) { return spirit(g, e, r, 'gengar', 'gengar'); },
    ai(e, dt, G) { ghostly(e, dt, 0.55); go(e, angTo(e, G.p) + e.side * 0.7, e.speed); e.t -= dt; if (e.t <= 0) { e.t = 2.4; G.shoot(e.x, e.z, angTo(e, G.p), 3.4, { ...SHADOW, r: 0.2, pop: null, home: 0 }); } } },

  biggle: { name: 'Biggle Baggle', skin: 'biggle', hp: 16, r: 0.48, speed: 1.5, cost: 3, floor: 1, rare: true,
    build(g, r, e) { const b = bossFrog(g, e, r, 'biggle'); bowtie(b.torso, 0xff6fae, 2.6); return look(2 * r); },
    ai(e, dt, G) {
      e.t -= dt;
      if (e.t < 0.4) {
        e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { fwd: 1 });
        if (e.t <= 0) { e.t = 2.4 + Math.random(); fan(e, G, 2, 0.4, 4, PAPER); }
      } else { pose(e); go(e, angTo(e, G.p) + (dist(e, G.p) < 2.4 ? Math.PI / 2 * e.side : 0), e.speed); }
    } },
  tiggle: { name: 'Tiggle Taggle', skin: 'tiggle', hp: 6, r: 0.3, speed: 3.1, cost: 1, floor: 1, rare: true,
    build(g, r, e) { bossFrog(g, e, r, 'tiggle'); return look(2 * r); },
    ai(e, dt, G) { go(e, angTo(e, G.p) + Math.sin(e.age * 5 + e.seed) * 0.8, e.speed); pose(e, { up: 0.35 + 0.35 * Math.sin(e.age * 14) }); } },
  // Fraggle Friggle's shadows: gone in one hit
  shade: { name: 'Shadow Frog', skin: 'fraggle', hp: 1, r: 0.5, speed: 2.2, cost: 99, floor: 99,
    build(g, r, e) { bossFrog(g, e, r, 'fraggle'); return look(2 * r); },
    ai(e, dt, G) {
      if (!e.faded) { fade(e, 0.5); e.faded = true; }
      go(e, angTo(e, G.p), e.speed); pose(e, { fwd: 0.6 }); e.t -= dt;
      if (e.t <= 0) { e.t = 2.2; G.shoot(e.x, e.z, angTo(e, G.p), 3.8, RED); }
    } },

  // ------------------------------------------------------------ bosses: the stuffed frogs
  // Friggle Fraggle: walks at you in his suit, throws memos, slams down his briefcase, and calls a
  // meeting: Biggle and Tiggle come to help, and while they are about he is hard to hurt.
  friggle: { name: 'Friggle Fraggle', title: 'The Boss', skin: 'friggle', adds: ['biggle', 'tiggle'], boss: true, hp: 230, r: 1.05, speed: 1.3, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, 'friggle'); briefcase(b); e.shield = teamShield(g, r); return look(2 * r); },
    onHit(e, G) { if (e.dmgMult < 1) G.fx.sfx.block(); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e), team = G.enemies.filter(o => !o.dead && (o.type === 'biggle' || o.type === 'tiggle')).length;
      e.dmgMult = team ? 0.5 : 1; e.shield.visible = team > 0; e.shield.rotation.y += dt * 0.8;
      if (e.state === 'slam') {
        pose(e, { up: 1 });
        if (leap(e, dt, G, 0.75, 2.2)) { e.sq = -0.5; G.fx.shake = 0.5; G.fx.ring(e.x, e.z, 2.2, 0xf6f3ea); G.fx.sfx.pop(); ringShot(e, G, (mad ? 14 : 10) + G.floorNum, 3.4, Math.random() * 6, PAPER); state(e, 'walk', 1.3); }
      } else if (e.state === 'memo') {
        e.face = angTo(e, G.p); pose(e, { fwd: e.t > 0.3 ? 1 : 0.2 });
        if (e.t <= 0) { const n = mad ? 7 : 5; for (let i = 0; i < n; i++) G.shoot(e.x, e.z, e.face + (i - (n - 1) / 2) * 0.28, 4, { ...PAPER, turn: (e.n % 2 ? 0.5 : -0.5) }); G.fx.sfx.shoot(); e.n++; e.t = 0.55; if (e.n >= 3) state(e, 'walk', 1.4); }
      } else if (e.state === 'meeting') {
        pose(e, { up: 1 }); e.jit = 0.3;
        if (e.t <= 0) {
          e.jit = 0;
          const want = mad ? ['biggle', 'tiggle', 'tiggle'] : ['biggle', 'tiggle'];
          want.slice(0, Math.max(0, 4 - team)).forEach((t, i) => { const a = e.face + (i - 1) * 1.2 + Math.PI; const s = G.freeSpot(e.x + Math.sin(a) * 1.6, e.z + Math.cos(a) * 1.6, 0.5) || { x: e.x, z: e.z }; G.spawn(t, s.x, s.z, { quick: true }); });
          G.fx.ring(e.x, e.z, 2.5, 0xffd23f); G.fx.sfx.synergy(); state(e, 'walk', 1.8);
        }
      } else {
        pose(e); go(e, angTo(e, G.p), e.speed * (mad ? 1.3 : 1));
        if (e.t <= 0) {
          e.k = ((e.k ?? -1) + 1) % 4;
          const next = ['memo', 'meeting', 'slam', 'memo'][e.k];
          if (next === 'slam') { state(e, 'slam', 0); startLeap(e, G, 5); } else state(e, next === 'meeting' && team >= 2 ? 'memo' : next, next === 'meeting' ? 0.9 : 0.5);
        }
      }
    } },

  // Fraggle Friggle, the evil twin: copies Rae from the other side of the room, fires red eye lasers
  // and sends shadow frogs.
  fraggle: { name: 'Fraggle Friggle', title: 'The Evil Twin', ch: 4, skin: 'fraggle', adds: ['shade'], boss: true, hp: 240, r: 1.05, speed: 3.2, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, 'fraggle'); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const p = G.p, mad = isMad(e);
      e.face = angTo(e, p);
      if (e.state === 'aim') {
        pose(e, { crouch: 0.4, fwd: 0.4 }); e.jit = 0.4;
        if (e.t <= 0) { e.jit = 0; G.fx.sfx.zap(); state(e, 'walk', mad ? 1.3 : 1.8); }
        return;
      }
      if (e.state === 'shadows') {
        pose(e, { up: 1 });
        if (e.t <= 0) {
          const have = G.enemies.filter(o => o.type === 'shade' && !o.dead).length;
          for (const [x, z] of [[p.x, -p.z], [-p.x, p.z], [-p.x, -p.z]].slice(0, Math.max(0, (mad ? 3 : 2) - have))) { const s = G.freeSpot(x, z, 0.5); if (s && dist(s, p) > 1.5) G.spawn('shade', s.x, s.z, { quick: true }); }
          G.fx.puff(e.x, 1, e.z, 20, [0x141417, 0xd8203a], 4, 0.12); state(e, 'walk', 1.6);
        }
        return;
      }
      // mirror Rae through the middle of the room
      const tx = clamp(-p.x, -G.W / 2 + e.r, G.W / 2 - e.r), tz = clamp(-p.z, -G.H / 2 + e.r, G.H / 2 - e.r), d = Math.hypot(tx - e.x, tz - e.z);
      if (d > 0.15) { go(e, Math.atan2(tx - e.x, tz - e.z), Math.min(e.speed, d * 3)); e.face = angTo(e, p); }
      pose(e);
      if (e.t <= 0) {
        e.k = (e.k || 0) + 1;
        if (e.k % 4 === 0) { state(e, 'shadows', 0.8); return; }
        if (e.k % 4 === 2) {   // (in the graveyard) a cross of beams that sweeps round the room
          for (let i = 0; i < 4; i++) beam(G, { follow: e, x: e.x, z: e.z, ang: e.face + i * Math.PI / 2, w: 0.42, warn: 1, on: mad ? 2.2 : 1.6, spin: e.side * (mad ? 1.1 : 0.8), colors: [0xff2040] });
          state(e, 'aim', mad ? 3.2 : 2.6); return;
        }
        const n = mad ? 3 : 2, warn = 0.95;
        for (let i = 0; i < n; i++) beam(G, { follow: e, x: e.x, z: e.z, ang: e.face, w: 0.42, warn, on: 0.45, track: true, off: (i - (n - 1) / 2) * 0.45, colors: [0xff2040] });
        state(e, 'aim', warn + 0.5);
      }
    } },

  // Gecko is shy: point your sword at him and he hides his face and runs; look away and he peeks out
  // and shoots. Hit him too much and he vanishes in a puff, and pops up somewhere else.
  gecko: { name: 'Gecko', title: 'Too Shy to Fight', ch: 3, skin: 'gecko', boss: true, hp: 200, r: 0.85, speed: 3,
    build(g, r, e) { bossFrog(g, e, r, 'gecko'); e.alpha = 1; return look(2 * r); },
    onHit(e) { e.shy = (e.shy || 0) + 1; },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const p = G.p, mad = isMad(e);
      e.alpha += ((e.state === 'gone' ? 0 : 1) - e.alpha) * Math.min(1, dt * 8); fade(e, e.alpha);
      if (e.state === 'gone') {
        if (e.t <= 0) {
          const s = G.randomSpot(3.8); e.x = s.x; e.z = s.z; e.hidden = false; e.shy = 0;
          ringShot(e, G, mad ? 14 : 10, 3.2, Math.random() * 6, { color: 0xb9a3ff }); G.fx.puff(e.x, 0.8, e.z, 16, [0xb9a3ff, 0x9ff0d0], 3, 0.1);
          state(e, 'peek', 0.6);
        }
        return;
      }
      if (e.shy >= (mad ? 3 : 4)) { state(e, 'gone', 1.1); e.hidden = true; e.jit = 0; G.fx.puff(e.x, 0.8, e.z, 24, [0xb9a3ff, 0x9ff0d0, 0xffffff], 4, 0.12); G.fx.sfx.pop(); return; }
      const looked = Math.abs(wrap(p.angle - angTo(p, e))) < 0.6;
      if (looked) {
        pose(e, { up: 0.75, fwd: 0.55 }); e.jit = 0.35;   // hands over his face, blushing
        flee(e, G, e.speed * (mad ? 1.15 : 1));
        e.face = angTo(e, p);
        e.st = Math.max(e.st || 0, 0.5);
      } else {
        e.jit = 0; pose(e, { crouch: 0.3 }); e.face = angTo(e, p);
        if (dist(e, p) > 3) go(e, angTo(e, p), 1); e.face = angTo(e, p);
        e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = mad ? 0.75 : 1; fan(e, G, mad ? 5 : 3, 0.22, 4.6, { color: 0xb9a3ff }); e.sq = -0.2; }
      }
    } },

  // Cino gets more and more caffeinated: faster dashes, coffee puddles and beans, until he crashes
  // and sits there half asleep (and takes double damage), then has another cup.
  cino: { name: 'Cino', title: 'Double Shot', skin: 'cino', boss: true, hp: 210, r: 0.95, speed: 6,
    build(g, r, e) { const b = bossFrog(g, e, r, 'cino'); coffeeCup(b.head); e.caf = 0; return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e), H = 2 * e.r;
      e.dmgMult = e.state === 'crash' ? 2 : 1;
      if (Math.random() < dt * (2 + e.caf * 10)) G.fx.puff(e.x, H + 0.3, e.z, 1, 0xffffff, 0.4, 0.07);   // steam
      if (e.state === 'crash') {
        pose(e, { crouch: 0.9, dizzy: 0.25 }); e.jit = 0;
        if (Math.random() < dt * 2) G.fx.puff(e.x + 0.4, H + 0.2, e.z, 1, 0xbfe0ff, 0.5, 0.12);
        if (e.t <= 0) state(e, 'drink', 0.9);
        return;
      }
      if (e.state === 'drink') { pose(e, { up: 1 }); e.caf = 0; if (e.t <= 0) state(e, 'wait', 0.7); return; }
      e.caf = Math.min(1, e.caf + dt * (mad ? 0.12 : 0.085));
      if (e.caf >= 1 && e.state !== 'dash') { state(e, 'crash', 3.2); e.sq = -0.4; G.fx.sfx.fall(); G.fx.puff(e.x, H, e.z, 12, 0x6b3e1f, 2, 0.1); return; }
      if (e.state === 'dash') {
        pose(e, { fwd: 0.7 }); go(e, e.dir, e.speed * (0.75 + 0.7 * e.caf));
        if (e.t <= 0 || e.hitX || e.hitZ) {
          puddle(G, e.x, e.z, 0.65 + 0.35 * e.caf, 5.5, 0x6b3e1f);
          ringShot(e, G, 5 + Math.round(e.caf * (mad ? 7 : 5)), 3.3, Math.random() * 6, BEAN);
          state(e, 'wait', 1.1 - 0.65 * e.caf);
        }
        return;
      }
      e.face = angTo(e, G.p); e.jit = 0.25 + e.caf * 0.75; pose(e, { crouch: e.t < 0.3 ? 0.6 : 0 });
      if (e.t <= 0) { state(e, 'dash', 0.5); e.dir = e.face + (Math.random() - 0.5) * 0.3; e.jit = 0; }
    } },

  // Chriggle Chraggle: throws presents (that burst into baubles, or a frog), strings of fairy lights
  // and snowballs.
  chriggle: { name: 'Chriggle Chraggle', title: 'Mistle-Toad', skin: 'chriggle', ch: 2, boss: true, hp: 220, r: 1, speed: 1.7, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, 'chriggle'); santaHat(b.head); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e);
      if (e.state === 'gifts') {
        e.face = angTo(e, G.p); pose(e, { fwd: e.t > 0.25 ? 1 : 0 });
        if (e.t <= 0) { present(e, G); e.n++; e.t = 0.45; if (e.n >= (mad ? 5 : 3)) state(e, 'walk', 2); }
      } else if (e.state === 'lights') {
        pose(e, { up: 0.6 });
        if (e.t <= 0) { const n = 12; for (let i = 0; i < n; i++) G.shoot(e.x, e.z, e.n * 0.14 + i / n * Math.PI * 2, 3, { color: BAUBLES[i % BAUBLES.length], r: 0.16 }); G.fx.sfx.shoot(); e.n++; e.t = 0.32; if (e.n >= (mad ? 7 : 5)) state(e, 'walk', 1.8); }
      } else if (e.state === 'snow') {
        e.face = angTo(e, G.p); pose(e, { fwd: 1 });
        if (e.t <= 0) { fan(e, G, mad ? 9 : 7, 0.2, 1.6, { ...SNOW, accel: 2.4 }); e.n++; e.t = 0.6; if (e.n >= 3) state(e, 'walk', 1.6); }
      } else {
        pose(e); const a = angTo(e, G.p), d = dist(e, G.p);
        go(e, a + (d < 3 ? Math.PI * 0.75 : Math.PI / 2) * e.side, e.speed); e.face = a;
        if (e.hitX || e.hitZ) e.side *= -1;
        if (e.t <= 0) { e.k = ((e.k ?? -1) + 1) % 3; state(e, ['gifts', 'lights', 'snow'][e.k], 0.5); }
      }
    } },

  // Princess: twirls round the room in a spiral of hearts, blows kisses that follow you, and curtsies
  // a ring of hearts with a gap in it to slip through.
  princess: { name: 'Princess', title: 'Her Royal Highness', skin: 'princess', boss: true, hp: 210, r: 0.95, speed: 5.2, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, 'princess'); tiara(b.head); skirt(b.torso, ginghamTexture()); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e), spin = e.anim.group;
      if (e.state === 'twirl') {
        pose(e, { up: 0.5 });
        if (!e.dx) { e.dx = Math.random() < 0.5 ? -1 : 1; e.dz = Math.random() < 0.5 ? -1 : 1; }
        if (e.hitX) e.dx = -e.dx; if (e.hitZ) e.dz = -e.dz;
        e.mvx = e.dx * e.speed * 0.71; e.mvz = e.dz * e.speed * 0.71;
        spin.rotation.y += dt * 14;
        e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = mad ? 0.1 : 0.14; e.sa = (e.sa || 0) + 0.5; G.shoot(e.x, e.z, e.sa, 2.2, HEART); if (mad) G.shoot(e.x, e.z, e.sa + Math.PI, 2.2, HEART); }
        if (e.t <= 0) { spin.rotation.y = 0; state(e, 'kiss', 0.6); }
      } else if (e.state === 'kiss') {
        e.face = angTo(e, G.p); pose(e, { fwd: e.t > 0.3 ? 1 : 0.2 });
        if (e.t <= 0) { fan(e, G, 3, 0.7, 2.7, { ...HEART, home: 1.3, life: 4.5 }); G.fx.sfx.heart(); e.n++; e.t = 0.8; if (e.n >= (mad ? 3 : 2)) state(e, 'curtsy', 0.9); }
      } else if (e.state === 'curtsy') {
        pose(e, { crouch: e.t > 0.2 ? 1 : 0 }); e.face = angTo(e, G.p);
        if (e.t <= 0) {
          const rings = mad ? 2 : 1;
          for (let k = 0; k < rings; k++) G.later(k * 0.7, () => { if (e.dead) return; const n = 24, gap = Math.random() * Math.PI * 2; for (let i = 0; i < n; i++) { const a = gap + i / n * Math.PI * 2; if (i < 4) continue; G.shoot(e.x, e.z, a, 2.8, HEART); } G.fx.sfx.shoot(); });
          state(e, 'rest', 1.4);
        }
      } else {
        pose(e); go(e, angTo(e, G.p), 1.2);
        if (e.t <= 0) state(e, 'twirl', mad ? 3.4 : 2.8);
      }
    } },

  // Rhubarb, the Queen's Guard: marches up and down, halts and fires volleys in a straight line (with a
  // gap to get through), and charges with a bayonet.
  rhubarb: { name: 'Rhubarb', title: "The Queen's Guard", skin: 'rhubarb', boss: true, hp: 230, r: 1, speed: 2.6, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, 'rhubarb'); bearskin(b.head); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e), p = G.p;
      pose(e, { fwd: e.state === 'charge' ? 0.8 : e.state === 'volley' ? 1 : 0, crouch: e.state === 'aim' || e.state === 'present' ? 0.5 : 0, dizzy: e.state === 'stun' ? 1 : 0 });
      e.hop = 0;
      if (e.state === 'present') {
        e.face = e.dir; e.jit = 0.3;
        if (e.t <= 0) { e.jit = 0; volley(e, G); e.n++; if (mad && e.n < 2) e.t = 0.7; else { e.v = (e.v || 0) + 1; state(e, 'march', 2.2); } }
      } else if (e.state === 'aim') {
        e.face = angTo(e, p); e.jit = 0.7;
        if (e.t <= 0) { state(e, 'charge', 3); e.dir = e.face; e.jit = 0; }
      } else if (e.state === 'charge') {
        go(e, e.dir, 9 * (mad ? 1.2 : 1));
        if (e.hitX || e.hitZ || e.t <= 0) { state(e, 'stun', 1.1); G.fx.shake = 0.6; G.fx.sfx.pop(); e.sq = -0.4; ringShot(e, G, 8 + G.floorNum, 3.6, Math.random() * 6, GOLD); }
      } else if (e.state === 'stun') {
        if (e.t <= 0) state(e, 'march', 1.6);
      } else {
        // march along the room's lines, turning smartly
        e.hop = 9; e.mt = (e.mt || 0) - dt;
        if (e.mdir === undefined || e.hitX || e.hitZ || e.mt <= 0) {
          const dx = p.x - e.x, dz = p.z - e.z, along = Math.random() < 0.5;
          e.mdir = along ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : (dz > 0 ? 0 : Math.PI);
          if (e.hitX || e.hitZ) e.mdir += Math.PI;
          e.mt = 1 + Math.random() * 0.6;
        }
        go(e, e.mdir, e.speed);
        if (e.t <= 0) {
          if ((e.v || 0) % 3 === 2) { state(e, 'aim', 0.8); e.v++; return; }
          const dx = p.x - e.x, dz = p.z - e.z;
          e.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : (dz > 0 ? 0 : Math.PI);
          state(e, 'present', 0.6);
        }
      }
    } },

  // Mermiggle Mermaggle, the mermaid: dives into the floor and swims under it towards you (only a ripple
  // shows), bursts up in a ring of water, then spits curling streams.
  mermiggle: { name: 'Mermiggle Mermaggle', title: 'From the Deep', ch: 3, skin: 'mermiggle', model: 'merm', boss: true, hp: 210, r: 0.95, speed: 3.3, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, 'mermiggle', 'merm'); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e), deep = -2 * e.r - 0.6;
      if (e.state === 'sink') {
        pose(e, { up: 1 }); e.y = deep * (1 - Math.max(0, e.t) / 0.6);
        if (e.t <= 0) { e.hidden = true; state(e, 'swim', mad ? 3 : 2.4); G.fx.puff(e.x, 0.2, e.z, 14, [0x3fc4ff, 0xbfefff], 3, 0.1); }
      } else if (e.state === 'swim') {
        e.y = deep; go(e, angTo(e, G.p), e.speed * (mad ? 1.25 : 1));
        e.rt = (e.rt || 0) - dt; if (e.rt <= 0) { e.rt = 0.2; G.fx.ring(e.x, e.z, 1.1, 0x2ec4b6, 0.5); G.fx.puff(e.x, 0.1, e.z, 2, 0xbfefff, 1.5, 0.06); }
        if (e.t <= 0) state(e, 'warn', 0.6);
      } else if (e.state === 'warn') {
        e.y = deep; e.rt = (e.rt || 0) - dt; if (e.rt <= 0) { e.rt = 0.1; G.fx.ring(e.x, e.z, 1.6, 0xffffff, 0.3); }
        if (e.t <= 0) { e.hidden = false; state(e, 'rise', 0.3); }
      } else if (e.state === 'rise') {
        pose(e, { up: 1 }); e.y = deep * Math.max(0, e.t) / 0.3;
        if (e.t <= 0) {
          e.y = 0; G.fx.shake = 0.5; G.fx.sfx.pop(); G.fx.ring(e.x, e.z, 2.4, 0x3fc4ff); G.fx.puff(e.x, 0.4, e.z, 30, [0x3fc4ff, 0xbfefff, 0xffffff], 5, 0.12);
          ringShot(e, G, mad ? 16 : 12, 3.4, Math.random() * 6, WATER);
          if (mad) G.later(0.35, () => { if (!e.dead && !e.hidden) ringShot(e, G, 16, 2.6, Math.random() * 6, WATER); });
          state(e, 'spit', 2.6);
        }
      } else if (e.state === 'spit') {
        e.face = angTo(e, G.p); pose(e, { fwd: Math.sin(e.age * 10) > 0 ? 0.7 : 0.2 });
        e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = mad ? 0.24 : 0.34; e.sw = -(e.sw || 1); G.shoot(e.x, e.z, e.face - e.sw * 0.5, 3.6, { ...WATER, turn: e.sw * 0.9 }); G.fx.sfx.shoot(); }
        if (e.t <= 0) state(e, 'sink', 0.6);
      } else { pose(e); e.face = angTo(e, G.p); if (e.t <= 0) state(e, 'sink', 0.6); }
    } },

  // Tilly Tealbottom: hops about the room with a splash every landing, and blows big bubbles that drift
  // after you and burst into a ring of shots when they pop (cut them from far away, or dodge them).
  tilly: { name: 'Tilly Tealbottom', title: 'Bubble Bath', skin: 'tilly', boss: true, hp: 210, r: 0.95, speed: 0, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, 'tilly'); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e);
      if (e.state === 'jump') {
        pose(e, { up: 1 });
        if (leap(e, dt, G, mad ? 0.5 : 0.62, 1.8)) { e.sq = -0.45; G.fx.shake = 0.3; G.fx.ring(e.x, e.z, 1.8, 0x3cc2b4); G.fx.puff(e.x, 0.3, e.z, 16, [0x3cc2b4, 0xbfefff, 0xffffff], 3.5, 0.1); ringShot(e, G, mad ? 10 : 8, 3.2, Math.random() * 6, WATER); state(e, 'sit', mad ? 0.45 : 0.7); }
      } else if (e.state === 'bubbles') {
        e.face = angTo(e, G.p); pose(e, { fwd: e.t % 0.5 > 0.3 ? 1 : 0.3 });
        if (e.t <= 0) { G.shoot(e.x, e.z, e.face + (Math.random() - 0.5) * 1.2, 1.5, BUBBLE); G.fx.sfx.shoot(); e.n++; e.t = 0.5; if (e.n >= (mad ? 5 : 3)) state(e, 'sit', 1); }
      } else if (e.state === 'bath') {
        pose(e, { up: 0.5 }); e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = 0.09; e.sa = (e.sa || 0) + 0.62; G.shoot(e.x, e.z, e.sa, 2.4, { color: 0xbfe9ff, r: 0.14, opacity: 0.6 }); }
        if (e.t <= 0) state(e, 'sit', 1);
      } else {
        e.face = angTo(e, G.p); pose(e, { crouch: e.t < 0.3 ? 1 : 0 });
        if (e.t <= 0) {
          e.k = (e.k || 0) + 1;
          const next = ['jump', 'jump', 'bubbles', 'jump', 'bath'][e.k % 5];
          if (next === 'jump') { state(e, 'jump', 0); startLeap(e, G, 4.5); } else state(e, next, next === 'bath' ? 2.4 : 0.4);
        }
      }
    } },

  // Fig: spinning rainbow beams that sweep the room, and fans of rainbow shots between.
  fig: { name: 'Fig', title: 'Over the Rainbow', skin: 'fig', boss: true, hp: 220, r: 1, speed: 1.5, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, 'fig'); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e);
      if (e.state === 'beams') {
        pose(e, { up: 1 }); e.face += dt * e.spin;
        if (e.t <= 0) state(e, 'drift', 1.6);
        return;
      }
      const tx = 0, tz = -0.6, d = Math.hypot(tx - e.x, tz - e.z);
      if (d > 0.3) go(e, Math.atan2(tx - e.x, tz - e.z), e.speed);
      e.face = angTo(e, G.p);
      if (e.state === 'arcs') {
        pose(e, { fwd: e.t > 0.25 ? 1 : 0 });
        if (e.t <= 0) { const n = 7, a = angTo(e, G.p); for (let i = 0; i < n; i++) G.shoot(e.x, e.z, a + (i - 3) * 0.24 + (e.n % 2) * 0.12, 4, { color: RAINBOW[i % 6], r: 0.17 }); G.fx.sfx.shoot(); e.n++; e.t = 0.5; if (e.n >= (mad ? 4 : 3)) state(e, 'drift', 1.2); }
        return;
      }
      pose(e);
      if (e.t <= 0) {
        e.k = (e.k || 0) + 1;
        if (e.k % 2) state(e, 'arcs', 0.4);
        else {
          const n = mad ? 3 : 2, warn = 1.1, on = mad ? 5 : 4.2, start = angTo(e, G.p) + Math.PI / n;
          e.spin = (Math.random() < 0.5 ? -1 : 1) * (mad ? 0.75 : 0.55);
          for (let i = 0; i < n; i++) beam(G, { follow: e, x: e.x, z: e.z, ang: start + i / n * Math.PI * 2, w: 0.75, warn, on, spin: e.spin, colors: RAINBOW });
          state(e, 'beams', warn + on);
        }
      }
    } },

  // Glitter: vanishes in a puff of sparkles and pops up somewhere else, throwing glitter that bounces
  // off the walls, or a ring of sparkles that stops, then all comes at you.
  glitter: { name: 'Glitter', title: 'Sparkle Sparkle', skin: 'glitter', ch: 2, boss: true, hp: 200, r: 0.9, speed: 1.6,
    build(g, r, e) { const b = bossFrog(g, e, r, 'glitter'); starClip(b.head); e.alpha = 1; return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e);
      e.alpha += ((e.state === 'gone' ? 0 : 1) - e.alpha) * Math.min(1, dt * 10); fade(e, e.alpha);
      if (Math.random() < dt * 6) G.fx.puff(e.x + (Math.random() - 0.5) * e.r * 2, Math.random() * 2 * e.r, e.z + (Math.random() - 0.5) * e.r, 1, PASTEL, 0.6, 0.05);
      if (e.state === 'gone') {
        if (e.t <= 0) { const s = G.randomSpot(3.2); e.x = s.x; e.z = s.z; e.hidden = false; G.fx.puff(e.x, 0.8, e.z, 18, PASTEL, 3, 0.08); e.k = (e.k || 0) + 1; state(e, e.k % 2 ? 'bomb' : 'storm', 0.5); }
        return;
      }
      e.face = angTo(e, G.p);
      if (e.state === 'bomb') {
        pose(e, { fwd: e.t > 0.2 ? 1 : 0 });
        if (e.t <= 0) {
          const n = mad ? 9 : 6, a = angTo(e, G.p);
          for (let i = 0; i < n; i++) G.shoot(e.x, e.z, a + (i - (n - 1) / 2) * 0.5, 4, { color: PASTEL[i % 5], r: 0.16, shape: 'cube', bounce: 3, life: 6 });
          G.fx.sfx.shoot(); e.n++; e.t = 0.6; if (e.n >= 2) state(e, 'wait', 1.4);
        }
      } else if (e.state === 'storm') {
        pose(e, { up: 1 });
        if (e.t <= 0) { ringShot(e, G, mad ? 22 : 16, 3, Math.random() * 6, { color: 0xffffff, r: 0.14, shape: 'cube', stopAt: 0.55, wait: 0.55, go: 1.3, life: 6 }); state(e, 'wait', 1.8); }
      } else if (e.state === 'wait') {
        pose(e); go(e, angTo(e, G.p), e.speed); e.face = angTo(e, G.p);
        if (e.t <= 0) { state(e, 'gone', mad ? 0.45 : 0.6); e.hidden = true; G.fx.puff(e.x, 0.8, e.z, 24, PASTEL, 4, 0.08); G.fx.sfx.block(); }
      } else { pose(e); if (e.t <= 0) state(e, 'wait', 0.4); }
    } },

  // Peppermint the gingerbread frog runs away (you can't catch him...), leaving peppermint mines
  // behind. Corner him and he spins out in a whirl of candy.
  peppermint: { name: 'Peppermint', title: 'Run, Run, Run', skin: 'peppermint', ch: 2, boss: true, hp: 200, r: 0.85, speed: 3.6,
    build(g, r, e) { const b = bossFrog(g, e, r, 'peppermint'); scarf(b.torso); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const mad = isMad(e), spin = e.anim.group;
      if (e.state === 'whirl') {
        pose(e, { up: 0.6 }); spin.rotation.y += dt * 16;
        e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = 0.07; e.sa = (e.sa || 0) + 0.45; G.shoot(e.x, e.z, e.sa, 3.2, { color: (e.n++ % 2) ? 0xffffff : 0xe2283b, r: 0.15 }); }
        if (e.t <= 0) { spin.rotation.y = 0; state(e, 'dash', 0.45); e.dir = angTo(G.p, e) + (Math.random() - 0.5); G.fx.sfx.shoot(); }
        return;
      }
      if (e.state === 'dash') { pose(e, { fwd: 0.6 }); go(e, e.dir, 8); if (e.t <= 0 || e.hitX || e.hitZ) state(e, 'run', mad ? 4 : 5.5); return; }
      pose(e); flee(e, G, e.speed * (mad ? 1.12 : 1));
      e.mt = (e.mt || 0) - dt;
      if (e.mt <= 0 && G.props.length < 9) { e.mt = mad ? 0.6 : 0.85; mine(G, e.x, e.z, mad ? 8 : 6); }
      e.close = dist(e, G.p) < 2 ? (e.close || 0) + dt : 0;
      if (e.close > 0.5 || e.t <= 0) { state(e, 'whirl', 1.3); e.close = 0; e.sq = -0.3; }
    } },

  // ------------------------------------------------------------ chapter 2 bosses (the Frozen Pond)
  // Moss the goblin: smashes the ice round him into open water, throws snowy rocks, and charges, and
  // when he hits a wall icicles come down.
  moss: { name: 'Moss', title: 'The Goblin', ch: 2, model: 'moss', icon: 'boss-moss', boss: true, hp: 270, r: 1.2, speed: 1.5, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, null, 'moss'); return look(2 * r); },
    ai(e, dt, G) {
      e.t -= dt; const mad = isMad(e);
      if (e.state === 'lift') {   // fists up... and SMASH
        e.mvx = e.mvz = 0; pose(e, { up: 1 }); e.jit = 0.4;
        if (e.t <= 0) {
          e.jit = 0; e.sq = -0.5; G.fx.shake = 0.8; G.fx.sfx.pop(); G.fx.ring(e.x, e.z, 3.4, 0xdff6ff); G.fx.puff(e.x, 0.3, e.z, 30, [0xffffff, 0xcfefff, 0x8fbf6a], 5, 0.12);
          G.crackAt(e.x, e.z, mad ? 3.2 : 2.4, 1.2); ringShot(e, G, mad ? 20 : 15, 3.2, Math.random() * 6, SNOW);
          G.later(0.3, () => { if (!e.dead) ringShot(e, G, mad ? 20 : 15, 2.3, Math.random() * 6, ICE); });
          e.smash = (e.smash || 0) + 1; state(e, mad && e.smash % 2 ? 'lift' : 'rest', mad && e.smash % 2 ? 0.5 : 1.1);
        }
        return;
      }
      if (e.state === 'throw') {   // snowy rocks, lobbed where you're going
        e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { fwd: (e.t % 0.6) > 0.3 ? 1 : 0.2 });
        e.st = (e.st || 0) - dt;
        if (e.st <= 0 && e.n < (mad ? 5 : 3)) {
          e.st = 0.55; e.n++;
          const tx = clamp(G.p.x + G.p.vx * 0.6 + (Math.random() - 0.5) * 1.6, -G.W / 2 + 0.5, G.W / 2 - 0.5), tz = clamp(G.p.z + G.p.vz * 0.6 + (Math.random() - 0.5) * 1.6, -G.H / 2 + 0.5, G.H / 2 - 0.5);
          const rock = new THREE.Group(); add(rock, new THREE.DodecahedronGeometry(0.34), M(0x8f949c, { flatShading: true, roughness: 0.9 })); add(rock, new THREE.SphereGeometry(0.26, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffffff), 0, 0.12, 0);
          lob(G, e.x, e.z, tx, tz, 0.9, rock, (x, z) => {
            G.fx.puff(x, 0.3, z, 14, [0xffffff, 0x8f949c], 3.5, 0.1); G.fx.sfx.pop(); G.crackAt(x, z, 0.7, 0.8);
            for (let i = 0; i < 6; i++) G.shoot(x, z, i / 6 * Math.PI * 2 + Math.random(), 3, SNOW);
            if (dist(G.p, { x, z }) < 0.6) G.hurt(1);
          });
        }
        if (e.t <= 0) state(e, 'rest', 0.7);
        return;
      }
      if (e.state === 'aim') { e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { crouch: 0.7 }); e.jit = 0.5; if (e.t <= 0) { e.jit = 0; state(e, 'charge', 2); } return; }
      if (e.state === 'charge') {
        pose(e, { fwd: 1 }); go(e, e.face, mad ? 8.5 : 7);
        if (e.hitX || e.hitZ) {   // CRASH: down come the icicles
          G.fx.shake = 0.9; G.fx.sfx.pop(); G.fx.ring(e.x, e.z, 2.4, 0xffffff); e.sq = -0.5;
          for (let i = 0; i < (mad ? 8 : 5); i++) { const a = Math.random() * 6, r = Math.random() * 3; icicleDrop(G, G.p.x + Math.sin(a) * r, G.p.z + Math.cos(a) * r, 0.7 + i * 0.12); }
          state(e, 'dizzy', 1.5);
        } else if (e.t <= 0) state(e, 'rest', 0.6);
        return;
      }
      if (e.state === 'dizzy') { e.mvx = e.mvz = 0; pose(e, { dizzy: 1 }); if (e.t <= 0) state(e, 'walk', 1.2); return; }
      pose(e); e.face = angTo(e, G.p);
      if (e.state === 'rest') { e.mvx = e.mvz = 0; } else go(e, e.face, e.speed * (mad ? 1.3 : 1));
      if (e.t <= 0) { const d = dist(e, G.p), r = Math.random(); state(e, d < 3.4 && r < 0.55 ? 'lift' : r < 0.5 ? 'throw' : r < 0.8 ? 'aim' : 'lift', d < 3.4 ? 0.7 : r < 0.5 ? 2.2 : 0.6); if (e.state === 'lift') e.t = 0.75; }
    } },

  // Snow the bat: flies too high to reach, swoops low across the room along a line shown on the floor,
  // then perches, puffed out: hit her then. Screeches rings of snowflakes; angry, she brings a blizzard.
  snow: { name: 'Snow', title: 'Night Flyer', ch: 2, model: 'snow', icon: 'boss-snow', boss: true, hp: 230, r: 0.85, speed: 3, flying: true,
    build(g, r, e) { bossFrog(g, e, r, null, 'snow'); e.y = 2.4; e.flapping = 1; return look(2 * r); },
    ai(e, dt, G) {
      e.t -= dt; const mad = isMad(e), high = 2.4, fly = (y, k = 3) => { e.y += (y - e.y) * Math.min(1, dt * k); };
      e.mvx = e.mvz = 0; e.flapping = e.state === 'perch' ? 0.08 : 1;
      if (e.state === 'swoop') {
        const s = e.sw; s.k += dt / s.dur; const k = Math.min(1, s.k);
        e.x = s.x0 + (s.x1 - s.x0) * k; e.z = s.z0 + (s.z1 - s.z0) * k; e.face = Math.atan2(s.x1 - s.x0, s.z1 - s.z0);
        e.y = 0.15 + (high - 0.15) * Math.pow(Math.abs(Math.cos(Math.PI * k)), 3); pose(e, { fwd: 0.6 });
        if (k >= 1) { e.n++; if (e.n >= (mad ? 3 : 2)) state(e, 'perch', mad ? 1.8 : 2.4); else { e.t = 0.5; e.state = 'aim'; } }
      } else if (e.state === 'aim') {   // pick a line through Rae, show it, then dive along it
        fly(high); e.face = angTo(e, G.p); pose(e);
        if (!e.sw || e.sw.k >= 1) {
          const a = angTo(e, G.p), x1 = clamp(G.p.x + Math.sin(a) * 4, -G.W / 2 + 1, G.W / 2 - 1), z1 = clamp(G.p.z + Math.cos(a) * 4, -G.H / 2 + 1, G.H / 2 - 1);
          e.sw = { x0: e.x, z0: e.z, x1, z1, k: 0, dur: Math.max(0.6, Math.hypot(x1 - e.x, z1 - e.z) / (mad ? 11 : 9)) };
          lineWarn(G, e.x, e.z, x1, z1, Math.max(0.1, e.t), 0x7fd3ff); e.sw.k = -0.001;
        }
        if (e.t <= 0) { e.sw.k = 0; e.state = 'swoop'; G.fx.sfx.shoot(); }
      } else if (e.state === 'perch') {   // landed, puffed out: hittable
        fly(0, 6); pose(e, { crouch: 0.4 });
        if (e.t <= 0) { state(e, 'screech', 1.4); }
      } else if (e.state === 'screech') {   // three rings of snowflakes, each with a gap
        fly(0.9, 4); pose(e, { up: 0.6 }); e.st = (e.st || 0) - dt;
        if (e.st <= 0 && e.n < 3) { e.st = 0.38; e.n++; G.fx.ring(e.x, e.z, 2.5, 0xffc2e2); const gap = Math.random() * 6; for (let i = 0; i < 22; i++) { const a = gap + i / 22 * Math.PI * 2; if (i < 3) continue; G.shoot(e.x, e.z, a, 2.8 + e.n * 0.4, SNOW); } G.fx.sfx.pop(); }
        if (e.t <= 0) state(e, mad && Math.random() < 0.6 ? 'blizzard' : 'circle', mad ? 3 : 3.4);
      } else if (e.state === 'blizzard') {   // wind across the room, with snow in it
        fly(high); if (!e.wind) { const a = (Math.random() * 4 | 0) * Math.PI / 2; e.wind = { x: Math.sin(a), z: Math.cos(a) }; }
        G.push(e.wind.x * 7, e.wind.z * 7, dt);
        e.st = (e.st || 0) - dt;
        if (e.st <= 0) { e.st = 0.11; const w = e.wind, sx = -w.x * (G.W / 2 - 0.2) + (w.x ? 0 : (Math.random() - 0.5) * G.W), sz = -w.z * (G.H / 2 - 0.2) + (w.z ? 0 : (Math.random() - 0.5) * G.H); G.shoot(sx, sz, Math.atan2(w.x, w.z) + (Math.random() - 0.5) * 0.3, 4.2, SNOW); G.fx.puff(G.p.x - w.x * 3 + (Math.random() - 0.5) * 4, 1, G.p.z - w.z * 3 + (Math.random() - 0.5) * 4, 1, 0xffffff, 6, 0.06); }
        if (e.t <= 0) { e.wind = null; state(e, 'circle', 2.6); }
      } else {   // circle high over the room, dropping a spiral of snowflakes
        fly(high); e.ca = (e.ca ?? angTo({ x: 0, z: 0 }, e)) + dt * 0.9;
        const R = Math.min(G.W, G.H) / 2 - 1.2, tx = Math.sin(e.ca) * R, tz = Math.cos(e.ca) * R;
        e.x += (tx - e.x) * Math.min(1, dt * 2); e.z += (tz - e.z) * Math.min(1, dt * 2); e.face = e.ca + Math.PI / 2; pose(e);
        e.st = (e.st || 0) - dt; if (e.st <= 0) { e.st = mad ? 0.16 : 0.22; e.sa = (e.sa || 0) + 0.7; G.shoot(e.x, e.z, e.sa, 2.6, SNOW); }
        if (e.t <= 0 && e.state) { e.n = 0; e.sw = null; state(e, 'aim', 0.9); }
        if (!e.state) state(e, 'circle', 2.5);
      }
      e.hidden = e.y > 1.25;   // too high for the sword (and too high to bump into)
    } },

  // Mucky & Crusty, the dogs: one health bar between them. Mucky digs under the snow and leaves mud;
  // Crusty plays fetch with a bouncing ball and barks. Together they come at you from both sides, or run
  // round you with a rope between them. Knock one out and the other gets cross.
  mucky: { name: 'Mucky & Crusty', short: 'Mucky', title: 'Good Boys', ch: 2, model: 'mucky', partner: 'crusty', icon: 'boss-dogs', boss: true, hp: 150, r: 0.82, speed: 3.4, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, null, 'mucky'); return look(2 * r); },
    ai(e, dt, G) { dog(e, dt, G, true); },
    palDown(e, G) { howl(e, G); } },
  crusty: { name: 'Crusty', ch: 2, model: 'crusty', icon: 'boss-dogs', boss: true, hp: 150, r: 0.82, speed: 3.6, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, null, 'crusty'); return look(2 * r); },
    ai(e, dt, G) { dog(e, dt, G, false); },
    palDown(e, G) { howl(e, G); } },

  // ------------------------------------------------------------ chapter 3 bosses (the Jungle)
  // Aurora: the dark brown monkey, queen of the trees. Swings across the room on a vine (high up, then
  // low through the middle: the line on the floor shows where), lobs coconuts, and throws bananas that
  // loop back like boomerangs. Cross, she drums on her chest.
  aurora: { name: 'Aurora', title: 'Queen of the Canopy', ch: 3, model: 'monkey', skin: 'aurora', icon: 'boss-aurora', boss: true, hp: 230, r: 0.95, speed: 3.4, heavy: true,
    build(g, r, e) { const l = ape(g, e, r, 'aurora'); hibiscus(e.anim.head, 0xff5a8a); return l; },
    ai(e, dt, G) {
      e.t -= dt; const mad = isMad(e), high = 2.3;
      e.hidden = e.y > 1.25;
      if (e.state === 'up') {   // up into the trees...
        e.mvx = e.mvz = 0; pose(e, { up: 1 }); e.y += (high - e.y) * Math.min(1, dt * 6);
        if (e.t <= 0) {   // ...pick a line through Rae to the far side, and show it
          const a = angTo(e, G.p), L = 4.5, x1 = clamp(G.p.x + Math.sin(a) * L, -G.W / 2 + 1, G.W / 2 - 1), z1 = clamp(G.p.z + Math.cos(a) * L, -G.H / 2 + 1, G.H / 2 - 1);
          e.sw = { x0: e.x, z0: e.z, x1, z1, k: 0, dur: Math.max(0.8, Math.hypot(x1 - e.x, z1 - e.z) / (mad ? 9 : 7.5)) };
          lineWarn(G, e.x, e.z, x1, z1, 0.7, 0xffb43d); state(e, 'warn', 0.7);
        }
        return;
      }
      if (e.state === 'warn') { e.mvx = e.mvz = 0; e.face = Math.atan2(e.sw.x1 - e.x, e.sw.z1 - e.z); if (e.t <= 0) { state(e, 'swing', 9); G.fx.sfx.whoosh ? G.fx.sfx.whoosh() : G.fx.sfx.shoot(); } return; }
      if (e.state === 'swing') {   // down along the vine, low through the middle, and up the other side
        const s = e.sw; s.k += dt / s.dur; const k = Math.min(1, s.k);
        e.mvx = e.mvz = 0; e.x = s.x0 + (s.x1 - s.x0) * k; e.z = s.z0 + (s.z1 - s.z0) * k; e.y = high * (1 - Math.sin(Math.PI * k)) ** 1.5; pose(e, { up: 1 });
        e.st = (e.st || 0) - dt; if (e.st <= 0 && e.y < 1.2) { e.st = 0.16; G.shoot(e.x, e.z, e.face + Math.PI / 2 * (e.n++ % 2 ? 1 : -1), 2.6, BANANA); }
        if (k >= 1) { e.swings = (e.swings || 0) + 1; if (mad && e.swings % 2) state(e, 'up', 0.15); else state(e, 'drop', 0.4); }
        return;
      }
      if (e.state === 'drop') { e.mvx = e.mvz = 0; e.y += (0 - e.y) * Math.min(1, dt * 10); pose(e, { crouch: 0.6 }); if (e.t <= 0) { e.y = 0; e.sq = -0.4; ringShot(e, G, mad ? 14 : 10, 3, Math.random() * 6, BANANA); state(e, 'walk', 1.4); } return; }
      if (e.state === 'coco') {   // coconuts, lobbed where you're going
        e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { up: (e.t % 0.45) > 0.22 ? 1 : 0.3 }); e.st = (e.st || 0) - dt;
        if (e.st <= 0 && e.n < (mad ? 5 : 3)) { e.st = 0.45; e.n++; coconut(e, G, G.p.x + G.p.vx * 0.55 + (Math.random() - 0.5) * 1.4, G.p.z + G.p.vz * 0.55 + (Math.random() - 0.5) * 1.4, 7); }
        if (e.t <= 0) state(e, 'walk', 1.2);
        return;
      }
      if (e.state === 'bananas') {   // a fan of boomerang bananas, looping out and back
        e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { fwd: 1 });
        if (!e.n) { e.n = 1; const n = mad ? 7 : 5; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, off = (i - (n - 1) / 2) * 0.32; G.shoot(e.x, e.z, e.face + off - s * 0.6, 4.6, { ...BANANA, turn: s * 1.9, life: 3.3 }); } G.fx.sfx.shoot(); e.sq = -0.3; }
        if (e.t <= 0) state(e, 'walk', 1.1);
        return;
      }
      if (e.state === 'drums') {   // cross: drums on her chest, rings of shots
        e.mvx = e.mvz = 0; pose(e, { fwd: 0.6 + 0.4 * Math.sin(e.age * 28) }); e.st = (e.st || 0) - dt;
        if (e.st <= 0 && e.n < 3) { e.st = 0.4; e.n++; ringShot(e, G, 16, 3.1, e.n * 0.2, { color: 0x8a5a3b, r: 0.16 }); G.fx.ring(e.x, e.z, 2, 0xffb43d, 0.3); G.fx.shake = Math.max(G.fx.shake, 0.2); }
        if (e.t <= 0) state(e, 'walk', 1);
        return;
      }
      pose(e); e.y = 0; e.face = angTo(e, G.p); go(e, e.face + Math.sin(e.age * 1.8) * 0.5, e.speed * (mad ? 1.2 : 1));
      if (e.t <= 0) { const r = Math.random(); if (mad && r < 0.22) state(e, 'drums', 1.4); else if (r < 0.55) state(e, 'up', 0.45); else if (r < 0.8) state(e, 'coco', 1.6); else state(e, 'bananas', 0.8); }
    } },

  // Speshul: the bright green monkey, a bit much. Leaves banana peels about (step on one and Rae
  // skids), cartwheels round the room off the walls, copies you from the far side of the room
  // (monkey see, monkey do), and cross, has a tantrum: big bouncy stomps and his baby monkeys join in.
  speshul: { name: 'Speshul', title: 'Totally Speshul', ch: 3, model: 'monkey', skin: 'speshul', icon: 'boss-speshul', boss: true, hp: 220, r: 0.9, speed: 4,
    build(g, r, e) { const l = ape(g, e, r, 'speshul'); e.beanie = beanie(e.anim.head); return l; },
    ai(e, dt, G) {
      e.t -= dt; const mad = isMad(e), p = G.p;
      e.beanie.rotation.y += dt * (e.state === 'cartwheel' ? 30 : 9);
      if (e.state === 'peels') {
        e.mvx = e.mvz = 0; e.face = angTo(e, p); pose(e, { up: (e.t % 0.4) > 0.2 ? 1 : 0.2 }); e.st = (e.st || 0) - dt;
        if (e.st <= 0 && e.n < (mad ? 5 : 3)) { e.st = 0.35; e.n++; const a = Math.random() * 6, d = 0.8 + Math.random() * 2; peel(e, G, p.x + Math.sin(a) * d, p.z + Math.cos(a) * d); }
        if (e.t <= 0) state(e, 'walk', 1);
        return;
      }
      if (e.state === 'cartwheel') {   // round and round, off the walls
        if (e.hitX) e.dir = -e.dir;
        if (e.hitZ) e.dir = Math.PI - e.dir;
        go(e, e.dir, mad ? 8 : 7); e.anim.group.rotation.z += dt * 14; pose(e, { up: 1 });
        e.st = (e.st || 0) - dt; if (e.st <= 0) { e.st = mad ? 0.22 : 0.3; G.shoot(e.x, e.z, e.dir + Math.PI, 2.4, BANANA); }
        if (e.t <= 0) { e.anim.group.rotation.z = 0; state(e, 'walk', 1.2); e.sq = -0.3; }
        return;
      }
      if (e.state === 'copy') {   // the mirror image of Rae through the middle of the room, and shooting at her
        const tx = clamp(-p.x, -G.W / 2 + e.r, G.W / 2 - e.r), tz = clamp(-p.z, -G.H / 2 + e.r, G.H / 2 - e.r), d = Math.hypot(tx - e.x, tz - e.z);
        go(e, Math.atan2(tx - e.x, tz - e.z), Math.min(9, d * 5)); e.face = angTo(e, p); pose(e, { fwd: (e.t % 0.6) > 0.4 ? 1 : 0 });
        e.st = (e.st || 0) - dt; if (e.st <= 0) { e.st = mad ? 0.5 : 0.65; fan(e, G, 3, 0.25, 4, BANANA); }
        if (e.t <= 0) state(e, 'walk', 1);
        return;
      }
      if (e.state === 'tantrum') {   // big bouncy stomps
        e.mvx = e.mvz = 0; pose(e, { up: 1 }); e.j = (e.j || 0) + dt * 2.2;
        e.y = Math.abs(Math.sin(e.j * Math.PI)) * 1.3;
        if (Math.floor(e.j) > e.n) { e.n++; e.sq = -0.5; G.fx.shake = Math.max(G.fx.shake, 0.4); G.fx.ring(e.x, e.z, 2.6, 0x9fe35a); ringShot(e, G, 14, 3, e.n * 0.25, { color: 0x9fe35a, r: 0.16 }); G.fx.sfx.pop(); }
        if (e.n >= 3) { e.y = 0; e.j = 0; if (G.enemies.length < 9) for (let k = 0; k < 2; k++) G.spawn('babymonk', e.x + (Math.random() - 0.5) * 1.5, e.z + (Math.random() - 0.5) * 1.5, { quick: true }); state(e, 'walk', 1.4); }
        return;
      }
      // dashing about all over the place, more or less at Rae
      pose(e); e.y = 0; e.wt = (e.wt || 0) - dt;
      if (e.wt <= 0) { e.wt = 0.35 + Math.random() * 0.3; e.wa = angTo(e, p) + (Math.random() - 0.5) * 2.2; }
      go(e, e.wa, e.speed); e.face = e.wa; e.hop = 9;
      if (e.t <= 0) { const r = Math.random(); e.hop = 0; if (mad && r < 0.25) state(e, 'tantrum', 9); else if (r < 0.5) state(e, 'peels', 1.4); else if (r < 0.75) { state(e, 'cartwheel', mad ? 3.2 : 2.6); e.dir = angTo(e, p); } else state(e, 'copy', 3.5); }
    } },

  // Cornelius: the big old orangutan, in his monocle and bow tie. Slow, heavy and very long-armed:
  // slams both fists (rings of shots), sweeps an arm right round him, throws big spiky durian fruit,
  // and leaps across the room to land on you.
  cornelius: { name: 'Cornelius', title: 'Old Man of the Forest', ch: 3, model: 'cornelius', icon: 'boss-cornelius', boss: true, hp: 280, r: 1.25, speed: 1.3, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, null, 'cornelius'); monocle(b.head); bowtie(b.torso, 0x3f7fe0, 1.6).position.set(0, 0.36, 0.27); return look(2 * r); },
    ai(e, dt, G) {
      e.t -= dt; const mad = isMad(e);
      if (e.state === 'lift') {   // both fists up... SLAM
        e.mvx = e.mvz = 0; pose(e, { up: 1 }); e.jit = 0.4;
        if (e.t <= 0) {
          e.jit = 0; e.sq = -0.5; G.fx.shake = 0.8; G.fx.sfx.pop(); G.fx.ring(e.x, e.z, 3.6, 0xffb43d); G.fx.puff(e.x, 0.3, e.z, 26, [0xc9a27a, 0x8a6a4a, 0x7fb069], 5, 0.12);
          ringShot(e, G, mad ? 20 : 16, 3, Math.random() * 6, { color: 0xff8a3d, r: 0.17 });
          G.later(0.35, () => { if (!e.dead) ringShot(e, G, mad ? 16 : 12, 2.2, Math.random() * 6, { color: 0xffb43d, r: 0.15 }); });
          state(e, 'rest', 1);
        }
        return;
      }
      if (e.state === 'sweep') {   // a long arm sweeping round (once it starts it's on for a while: get out of reach)
        e.mvx = e.mvz = 0; pose(e, { fwd: 1, crouch: 0.3 });
        if (!e.n) { e.n = 1; const a = angTo(e, G.p), s = Math.random() < 0.5 ? 1 : -1; for (const o of mad ? [0, Math.PI] : [0]) beam(G, { follow: e, x: e.x, z: e.z, ang: a - s * 1.4 + o, len: 3.4, w: 0.75, warn: 0.6, on: 1.1, spin: s * 2.6, colors: [0xff8a3d, 0xffb43d] }); }
        if (e.t <= 0) state(e, 'rest', 0.6);
        return;
      }
      if (e.state === 'throw') {   // a big spiky durian
        e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { up: e.t > 0.5 ? 1 : 0.2 });
        if (e.t <= 0.5 && !e.n) { e.n = 1; for (let i = 0; i < (mad ? 2 : 1); i++) durian(e, G, G.p.x + G.p.vx * 0.6 + (i ? (Math.random() - 0.5) * 3 : 0), G.p.z + G.p.vz * 0.6 + (i ? (Math.random() - 0.5) * 3 : 0)); }
        if (e.t <= 0) state(e, 'walk', 1.2);
        return;
      }
      if (e.state === 'crouch') { e.mvx = e.mvz = 0; e.face = angTo(e, G.p); pose(e, { crouch: 1 }); e.jit = 0.5; if (e.t <= 0) { e.jit = 0; startLeap(e, G, 5); state(e, 'leap', 9); } return; }
      if (e.state === 'leap') {
        pose(e, { up: 1 });
        if (leap(e, dt, G, 1, 2.6)) { e.sq = -0.6; G.fx.shake = 0.7; G.fx.sfx.pop(); G.fx.ring(e.x, e.z, 3, 0xffb43d); ringShot(e, G, mad ? 18 : 14, 3.2, Math.random() * 6, { color: 0xff8a3d, r: 0.17 }); state(e, 'rest', 1.1); }
        return;
      }
      if (e.state === 'rest') { e.mvx = e.mvz = 0; pose(e, { crouch: 0.3 }); if (e.t <= 0) state(e, 'walk', 1.2); return; }
      pose(e); e.face = angTo(e, G.p); go(e, e.face, e.speed * (mad ? 1.3 : 1));
      if (e.t <= 0) { const d = dist(e, G.p), r = Math.random(); if (d < 3.2 && r < 0.5) state(e, 'lift', 0.8); else if (d < 4 && r < 0.75) state(e, 'sweep', 1.9); else if (r < 0.6) state(e, 'throw', 1.1); else state(e, 'crouch', 0.7); }
    } },

  // Rosita: the stuffed rose, planted in a big flowerpot in the middle of the room. She can't move, so
  // everything comes to you: spirals of petals, thorny vines that burst up out of the ground along a line
  // to you, clouds of pollen, and little rosebuds that walk over and pop. Cross, a ring of thorns grows
  // round her pot, so keep your distance.
  rosita: { name: 'Rosita', title: 'Every Rose Has Its Thorns', ch: 3, model: 'rosita', icon: 'boss-rosita', boss: true, hp: 240, r: 1, speed: 0, heavy: true, rooted: true,
    build(g, r, e) { return rose(g, e, r); },
    ai(e, dt, G) {
      if (e.ax === undefined) { e.ax = e.x; e.az = e.z; }
      e.t -= dt; e.mvx = e.mvz = 0; e.kx = e.kz = 0; e.x = e.ax; e.z = e.az; e.face = angTo(e, G.p); const mad = isMad(e);
      if (mad && !e.ring) { e.ring = true; thornRing(e, G); }
      if (e.state === 'petals') {   // a spiral of petals
        e.st = (e.st || 0) - dt; e.sa = (e.sa || 0) + dt * (mad ? 3.2 : 2.6); e.bloom = 1;
        if (e.st <= 0) { e.st = mad ? 0.07 : 0.09; for (let k = 0; k < (mad ? 3 : 2); k++) G.shoot(e.x, e.z, e.sa + k * Math.PI * 2 / (mad ? 3 : 2), 3.1, PETAL); }
        if (e.t <= 0) state(e, 'rest', 0.9);
        return;
      }
      if (e.state === 'thorns') {   // thorny vines burst up along lines to Rae
        e.bloom = 0.5;
        if (!e.n) { e.n = 1; const a = angTo(e, G.p); for (const o of mad ? [-0.5, 0, 0.5] : [0]) thornLine(e, G, a + o); }
        if (e.t <= 0) state(e, 'rest', 0.7);
        return;
      }
      if (e.state === 'pollen') {   // clouds of pollen: they hang about and sting
        e.bloom = 0.8;
        if (!e.n) { e.n = 1; for (let i = 0; i < (mad ? 4 : 3); i++) { const a = Math.random() * 6, d = i ? 1 + Math.random() * 2 : 0; G.later(i * 0.3, () => { if (!e.dead) pollen(G, G.p.x + Math.sin(a) * d, G.p.z + Math.cos(a) * d); }); } G.fx.puff(e.x, 2, e.z, 20, [0xfff27a, 0xffe14d], 3, 0.1); }
        if (e.t <= 0) state(e, 'rest', 0.8);
        return;
      }
      if (e.state === 'buds') {   // little rosebuds hop out of the pot
        e.bloom = 0.3;
        if (!e.n) { e.n = 1; if (G.enemies.length < 9) for (let k = 0; k < (mad ? 3 : 2); k++) { const a = Math.random() * 6; G.spawn('bud', e.x + Math.sin(a) * 1.4, e.z + Math.cos(a) * 1.4, { quick: true }); } }
        if (e.t <= 0) state(e, 'rest', 0.8);
        return;
      }
      e.bloom = 0;
      if (e.t <= 0) { const r = Math.random(); state(e, r < 0.35 ? 'petals' : r < 0.65 ? 'thorns' : r < 0.85 ? 'pollen' : 'buds', r < 0.35 ? 3 : 1.2); }
    } },
  // Rosita's little rosebuds: hop over and pop into petals
  bud: { name: 'Rosebud', ch: 3, hp: 5, r: 0.28, speed: 2.4, cost: 99, floor: 99,
    build(g, r, e) {
      const s = add(g, new THREE.CylinderGeometry(r * 0.12, r * 0.15, r * 0.9, 6), M(0x5fae4f), 0, r * 0.45, 0);
      e.bud = add(g, sphere(r * 0.62), M(0xe8203a, { roughness: 0.5 }), 0, r * 1.15, 0); e.bud.scale.set(1, 1.25, 1);
      for (let i = 0; i < 3; i++) { const l = add(g, new THREE.ConeGeometry(r * 0.25, r * 0.55, 4), M(0x5fae4f), Math.sin(i * 2.1) * r * 0.4, r * 0.85, Math.cos(i * 2.1) * r * 0.4); l.rotation.set(Math.cos(i * 2.1) * 0.9, 0, -Math.sin(i * 2.1) * 0.9); }
      void s; return look(r * 1.8);
    },
    ai(e, dt, G) { go(e, angTo(e, G.p), e.speed); e.hop = 9; e.bud.scale.setScalar(1 + Math.max(0, e.age - 3) * 0.12); if (e.age > 4.5 || dist(e, G.p) < 0.9) G.damage(e, 999, { silent: true }); },
    death(e, G) { ringShot(e, G, 8, 3, Math.random() * 6, PETAL); G.fx.puff(e.x, 0.4, e.z, 10, [0xe8203a, 0xff7a8a], 3, 0.08); } },

  // ------------------------------------------------------------ chapter 4 bosses: the Graveyard
  // Zombiggle Zombaggle: Friggle Fraggle back from the dead. Shambles at you with his arms out, is sick
  // (puddles), throws his hand (it scuttles after you), raises zombies from the ground, and when angry
  // lurches across the room.
  zombiggle: { name: 'Zombiggle Zombaggle', title: 'Back from the Dead', ch: 4, skin: 'zombiggle', icon: 'boss-zombiggle', adds: ['zomb', 'zhand'], boss: true, hp: 260, r: 1.05, speed: 1.3, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, 'zombiggle'); return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt; e.sway = 0;
      const p = G.p, mad = isMad(e), a = angTo(e, p);
      if (e.state === 'rise') {   // arms up: zombies claw their way out of the ground
        pose(e, { up: 1 }); e.jit = 0.4; e.face = a;
        if (e.t <= 0) {
          e.jit = 0; const have = G.enemies.filter(o => o.type === 'zomb' && !o.dead).length;
          for (let i = 0; i < (mad ? 4 : 3) - have; i++) { const s = G.randomSpot(2.5); if (dist(s, p) < 2) continue; G.fx.puff(s.x, 0.2, s.z, 12, [0x6b5340, 0x8a6f4f], 2.5, 0.09); G.spawn('zomb', s.x, s.z, { quick: true }); }
          G.fx.sfx.boss(); state(e, 'walk', 2.6);
        }
        return;
      }
      if (e.state === 'sick') {   // green sick in a fan, and puddles where it lands
        e.face = a; pose(e, { fwd: 0.5, crouch: 0.4 }); e.jit = 0.3;
        if (e.t <= 0) {
          e.jit = 0; e.sq = -0.3; fan(e, G, mad ? 7 : 5, 0.26, 3.6, SLIME);
          for (let i = 0; i < (mad ? 3 : 2); i++) { const tx = p.x + (Math.random() - 0.5) * 3, tz = p.z + (Math.random() - 0.5) * 3; if (!G.blocked(tx, tz, 0.3)) lob(G, e.x, e.z, tx, tz, 0.8, add(new THREE.Group(), sphere(0.2), M(0x8fd14a)), (x, z) => puddle(G, x, z, 0.65, 4.5, 0x8fd14a), 2); }
          state(e, 'walk', 2);
        }
        return;
      }
      if (e.state === 'hand') {   // off comes his hand, and he throws it
        e.face = a; pose(e, { fwd: 1 });
        if (e.t <= 0) {
          for (let i = 0; i < (mad ? 2 : 1); i++) { const s = G.freeSpot(p.x + (Math.random() - 0.5) * 2, p.z + (Math.random() - 0.5) * 2, 0.3); if (s) { const m = new THREE.Group(); handMesh(m, 0.26); lob(G, e.x, e.z, s.x, s.z, 0.75, m, (x, z) => G.spawn('zhand', x, z, { quick: true }), 2.2); } }
          G.fx.sfx.whoosh(); state(e, 'walk', 1.8);
        }
        return;
      }
      if (e.state === 'aim') { e.face = e.dir; pose(e, { crouch: 0.7, fwd: 1 }); e.jit = 0.5; if (e.t <= 0) { e.jit = 0; state(e, 'lurch', 1.1); G.fx.sfx.shoot(); } return; }
      if (e.state === 'lurch') {
        go(e, e.dir, 7.5); pose(e, { fwd: 1 });
        if (e.hitX || e.hitZ) { G.fx.shake = Math.max(G.fx.shake, 0.5); e.sq = -0.4; ringShot(e, G, 12, 3, 0, SLIME); state(e, 'walk', 1.6); } else if (e.t <= 0) state(e, 'walk', 1.4);
        return;
      }
      // shambling, arms out, swaying
      pose(e, { fwd: 1 }); go(e, a + Math.sin(e.age * 1.5) * 0.35, e.speed * (0.6 + 0.4 * Math.abs(Math.sin(e.age * 2)))); e.sway = 1;
      if (e.t <= 0) {
        e.k = (e.k || 0) + 1; const m = e.k % 4;
        if (m === 1) state(e, 'sick', 0.8); else if (m === 2) state(e, 'hand', 0.6);
        else if (m === 3 && mad) { e.dir = a; lineWarn(G, e.x, e.z, e.x + Math.sin(a) * 14, e.z + Math.cos(a) * 14, 0.85, 0x8fd14a); state(e, 'aim', 0.85); }
        else state(e, 'rise', 1);
      }
    } },

  // Skelefrog: all bones. Throws boomerang bones, makes bones burst out of the ground in lines, falls to
  // pieces (can't be hurt) and pulls himself together somewhere else, and when angry throws his own skull.
  skelefrog: { name: 'Skelefrog', title: 'Bad to the Bone', ch: 4, model: 'skelefrog', icon: 'boss-skelefrog', boss: true, hp: 250, r: 1, speed: 2.4, heavy: true,
    build(g, r, e) { const b = bossFrog(g, e, r, null, 'skelefrog'); e.b = b; e.pile = heap(g, r); e.pile.visible = false; return look(2 * r); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const p = G.p, mad = isMad(e), a = angTo(e, p);
      if (e.state === 'bones') {
        e.face = a; pose(e, { up: 1 });
        if (e.t <= 0) { const n = mad ? 5 : 3; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; G.shoot(e.x, e.z, a + k * 0.45, 4.2, { ...BONE, r: 0.22, turn: (k < 0 ? 1 : k > 0 ? -1 : e.side) * 1.3, life: 3.6 }); } G.fx.sfx.shoot(); state(e, 'walk', 1.8); }
        return;
      }
      if (e.state === 'spikes') {
        e.face = a; pose(e, { crouch: 1 }); e.jit = 0.3;
        if (e.t <= 0) { e.jit = 0; e.sq = -0.4; const n = mad ? 3 : 2; for (let i = 0; i < n; i++) thornLine(e, G, a + (i - (n - 1) / 2) * 0.5, BONES); G.fx.shake = Math.max(G.fx.shake, 0.4); state(e, 'walk', 1.8); }
        return;
      }
      if (e.state === 'collapse') {   // a heap of bones: can't be hurt
        e.hidden = e.harmless = true; e.b.group.visible = false; e.pile.visible = true; e.jit = e.t < 0.4 ? 0.6 : 0;
        if (e.t <= 0) {
          let s = null; for (let i = 0; i < 12 && !s; i++) { const q = G.randomSpot(3.5); if (dist(q, p) > 3) s = q; }
          s = s || G.randomSpot(3.5);
          for (let i = 0; i < 7; i++) { const m = new THREE.Group(); boneMesh(m, 0.5); lob(G, e.x, e.z, s.x + (Math.random() - 0.5), s.z + (Math.random() - 0.5), 0.6 + Math.random() * 0.2, m, () => {}, 1.8); }
          e.x = s.x; e.z = s.z; e.pile.visible = false; e.jit = 0; state(e, 'gather', 0.8);
        }
        return;
      }
      if (e.state === 'gather') {
        if (e.t <= 0) { e.hidden = e.harmless = false; e.b.group.visible = true; e.sq = 0.6; ringShot(e, G, mad ? 16 : 12, 3.2, Math.random(), BONE); G.fx.puff(e.x, 0.8, e.z, 16, [0xf2ead8, 0xffffff], 3, 0.09); state(e, 'walk', 1.5); }
        return;
      }
      if (e.state === 'skull') {   // throws his head: it bounces round the room
        e.face = a; pose(e, { up: 1 });
        if (e.t <= 0) { G.shoot(e.x, e.z, a, 5.5, { color: 0xf2ead8, r: 0.38, bounce: 4, life: 6 }); G.fx.sfx.boss(); state(e, 'walk', 2); }
        return;
      }
      pose(e); go(e, a + e.side * 0.7, e.speed); if (e.hitX || e.hitZ) e.side = -e.side;
      if (e.t <= 0) {
        e.k = (e.k || 0) + 1; const m = e.k % 4;
        if (m === 1) state(e, 'bones', 0.5); else if (m === 2) state(e, 'spikes', 0.7);
        else if (m === 3) { state(e, 'collapse', 1.3); e.pile.visible = true; e.b.group.visible = false; G.fx.puff(e.x, 0.6, e.z, 16, [0xf2ead8, 0xffffff], 3, 0.09); G.fx.sfx.block(); }
        else state(e, mad ? 'skull' : 'bones', 0.5);
      }
    } },

  // Love Ghost: kind, but a boss all the same. She floats round you blowing hearts in spirals and kisses
  // (hearts that follow you), fades away and comes back for a hug, and when angry brings friends.
  loveghost: { name: 'Love Ghost', title: 'Killing You with Kindness', ch: 4, model: 'loveghost', icon: 'boss-loveghost', adds: ['ghost'], boss: true, hp: 240, r: 0.85, speed: 2.2, flying: true,
    build(g, r, e) { return spirit(g, e, r, 'loveghost', null); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt; ghostly(e, dt);
      const p = G.p, mad = isMad(e), a = angTo(e, p);
      if (e.state === 'spiral') {   // hearts in a spiral, two arms (three when angry)
        e.face = a; e.st = (e.st || 0) - dt; e.spin = (e.spin || 0) + dt * 2.2;
        if (e.st <= 0) { e.st = 0.11; const n = mad ? 3 : 2; for (let i = 0; i < n; i++) G.shoot(e.x, e.z, e.spin + i / n * Math.PI * 2, 3.4, { ...HEART, r: 0.17 }); }
        if (e.t <= 0) state(e, 'walk', 1.6);
        return;
      }
      if (e.state === 'kiss') { e.face = a; e.sq = 0.2; if (e.t <= 0) { for (let i = 0; i < (mad ? 4 : 3); i++) G.shoot(e.x, e.z, a + (i - 1) * 0.6, 2.6, { ...HEART, r: 0.26, home: 0.9, life: 4.5 }); G.fx.sfx.pop(); state(e, 'walk', 1.6); } return; }
      if (e.state === 'fade') {
        e.fadeTo = 0.12; e.hidden = e.harmless = true;
        if (e.t <= 0) { const b = Math.random() * 6; const s = G.freeSpot(p.x + Math.sin(b) * 2.8, p.z + Math.cos(b) * 2.8, e.r) || G.randomSpot(3); e.x = s.x; e.z = s.z; state(e, 'appear', 0.7); }
        return;
      }
      if (e.state === 'appear') { e.fadeTo = 1; e.face = a; if (e.t <= 0) { e.hidden = e.harmless = false; e.dir = a; state(e, 'hug', 0.7); G.fx.sfx.whoosh(); } return; }
      if (e.state === 'hug') { go(e, e.dir, 6.5); if (e.t <= 0 || e.hitX || e.hitZ) { ringShot(e, G, 10, 3, 0, { ...HEART, r: 0.17 }); state(e, 'walk', 1.4); } return; }
      if (e.state === 'friends') { e.sq = 0.3; if (e.t <= 0) { const have = G.enemies.filter(o => o.type === 'ghost' && !o.dead).length; for (let i = have; i < 2; i++) { const s = G.randomSpot(3); G.spawn('ghost', s.x, s.z, { quick: true }); } state(e, 'walk', 1.5); } return; }
      // float round Rae, about three away
      const d = dist(e, p); go(e, a + e.side * (d < 2.4 ? 2 : d > 4 ? 0.3 : 1.4), e.speed); e.face = a; if (e.hitX || e.hitZ) e.side = -e.side;
      if (e.t <= 0) {
        e.k = (e.k || 0) + 1; const m = e.k % 4;
        if (m === 1) state(e, 'spiral', 2); else if (m === 2) state(e, 'kiss', 0.6); else if (m === 3) state(e, 'fade', 1.1);
        else state(e, mad ? 'friends' : 'spiral', mad ? 0.6 : 2);
      }
    } },

  // Gengar: up to no good. Throws big slow shadow balls that burst, vanishes and pops up beside you,
  // curses the ground under you, and when angry makes look-alikes and spins a purple beam.
  gengar: { name: 'Gengar', title: 'Up to No Good', ch: 4, model: 'gengar', icon: 'boss-gengar', adds: ['fakegar'], boss: true, hp: 240, r: 0.95, speed: 2.6, flying: true,
    build(g, r, e) { return spirit(g, e, r, 'gengar', 'gengar'); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt; ghostly(e, dt);
      const p = G.p, mad = isMad(e), a = angTo(e, p);
      if (e.state === 'balls') { e.face = a; e.sq = 0.15; if (e.t <= 0) { for (let i = 0; i < (mad ? 3 : 2); i++) G.shoot(e.x, e.z, a + (i - (mad ? 1 : 0.5)) * 0.7, 2.4, SHADOW); G.fx.sfx.shoot(); state(e, 'walk', 1.8); } return; }
      if (e.state === 'vanish') {
        e.fadeTo = 0; e.hidden = e.harmless = true;
        if (e.t <= 0) { const b = Math.random() * 6; const s = G.freeSpot(p.x + Math.sin(b) * 2.3, p.z + Math.cos(b) * 2.3, e.r) || G.randomSpot(3); e.x = s.x; e.z = s.z; state(e, 'boo', 0.65); G.fx.ring(e.x, e.z, 1.2, 0xb36bff); }
        return;
      }
      if (e.state === 'boo') { e.fadeTo = 1; e.face = a; e.jit = 0.4; if (e.t <= 0) { e.jit = 0; e.hidden = e.harmless = false; e.sq = 0.5; fan(e, G, 7, 0.2, 4.6, { color: 0xb36bff, r: 0.16 }); state(e, 'walk', 1.6); } return; }
      if (e.state === 'curse') { e.face = a; pose(e, { up: 1 }); if (e.t <= 0) { curse(G, p.x, p.z); for (let i = 0; i < (mad ? 4 : 2); i++) { const s = G.randomSpot(1.5); curse(G, s.x, s.z); } state(e, 'walk', 1.6); } return; }
      if (e.state === 'tricks') { if (e.t <= 0) { const have = G.enemies.filter(o => o.type === 'fakegar' && !o.dead).length; for (let i = have; i < 2; i++) { const s = G.randomSpot(3); G.spawn('fakegar', s.x, s.z, { quick: true }); } G.fx.puff(e.x, 1, e.z, 20, [0xb36bff, 0x3a2050], 4, 0.12); state(e, 'spin', 2.6); beam(G, { follow: e, x: e.x, z: e.z, ang: a, w: 0.4, warn: 0.9, on: 1.6, spin: 1, colors: [0xb36bff] }); beam(G, { follow: e, x: e.x, z: e.z, ang: a + Math.PI, w: 0.4, warn: 0.9, on: 1.6, spin: 1, colors: [0xb36bff] }); } return; }
      if (e.state === 'spin') { e.face += dt * 3; if (e.t <= 0) state(e, 'walk', 1.2); return; }
      // zig-zags about, grinning, keeping a little way off
      const d = dist(e, p); go(e, a + e.side * (d < 2.6 ? 2.2 : 1) + Math.sin(e.age * 3) * 0.5, e.speed); e.face = a; if (e.hitX || e.hitZ) e.side = -e.side;
      if (e.t <= 0) {
        e.k = (e.k || 0) + 1; const m = e.k % 4;
        if (m === 1) state(e, 'balls', 0.5); else if (m === 2) state(e, 'vanish', 0.8); else if (m === 3) state(e, 'curse', 0.6);
        else state(e, mad ? 'tricks' : 'balls', 0.5);
      }
    } },
};
// a present: thrown at Rae, it sits and wobbles, then bursts into baubles (or out hops a frog)
function present(e, G) {
  const p = G.p, tx = clamp(p.x + (Math.random() - 0.5) * 3, -G.W / 2 + 0.6, G.W / 2 - 0.6), tz = clamp(p.z + (Math.random() - 0.5) * 3, -G.H / 2 + 0.6, G.H / 2 - 0.6);
  const box = new THREE.Group(), col = BAUBLES[(Math.random() * BAUBLES.length) | 0];
  add(box, new THREE.BoxGeometry(0.42, 0.36, 0.42), M(col));
  add(box, new THREE.BoxGeometry(0.44, 0.38, 0.08), M(0xffffff)); add(box, new THREE.BoxGeometry(0.08, 0.38, 0.44), M(0xffffff));
  add(box, new THREE.TorusGeometry(0.06, 0.025, 6, 10), M(0xffffff), 0, 0.22, 0);
  lob(G, e.x, e.z, tx, tz, 0.8, box, (x, z) => {
    const sit = new THREE.Group(); sit.add(box); box.position.set(0, 0.18, 0); box.rotation.set(0, Math.random() * 3, 0); sit.position.set(x, 0, z);
    let t = 0;
    G.prop(sit, dt => {
      t += dt; const w = Math.sin(t * (10 + t * 14)) * 0.12 * t;
      box.rotation.z = w; box.scale.setScalar(1 + t * 0.15);
      if (t < 1.5) return true;
      G.fx.puff(x, 0.4, z, 14, BAUBLES, 3, 0.09); G.fx.sfx.pop();
      if (Math.random() < 0.25 && G.enemies.length < 8) G.spawn('bit', x, z, { quick: true });
      else for (let i = 0; i < 8; i++) G.shoot(x, z, i / 8 * Math.PI * 2 + t, 3.2, { color: BAUBLES[i % 5], r: 0.16 });
      return false;
    });
  });
}
// a peppermint left on the floor: it blinks faster and faster, then pops into shots
function mine(G, x, z, n) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 20), candyMat());
  m.position.set(x, 0.06, z);
  let t = 0; const fuse = 2.3, turn = Math.random() * Math.PI;
  G.prop(m, dt => {
    t += dt; m.rotation.y += dt * 3;
    m.scale.setScalar(1 + (Math.sin(t * t * 6) > 0.6 ? 0.2 : 0) * (t / fuse));
    if (t < fuse) return true;
    for (let i = 0; i < n; i++) G.shoot(x, z, i / n * Math.PI * 2 + turn, 3.4, { color: i % 2 ? 0xffffff : 0xe2283b, r: 0.15 });
    G.fx.puff(x, 0.2, z, 8, [0xffffff, 0xe2283b], 2.5, 0.07); G.fx.sfx.pop();
    return false;
  });
}
// a straight line of shots across the room with a gap in it
function volley(e, G) {
  const a = e.dir, sx = Math.sin(a), sz = Math.cos(a), px = Math.cos(a), pz = -Math.sin(a);
  const p = G.p, lat = (p.x - e.x) * px + (p.z - e.z) * pz;
  const gap = lat + (Math.random() - 0.5) * 3, step = 0.55;
  for (let k = -14; k <= 14; k++) {
    const l = k * step; if (Math.abs(l - gap) < 0.9) continue;
    const x = e.x + px * l + sx * 0.6, z = e.z + pz * l + sz * 0.6;
    if (Math.abs(x) > G.W / 2 || Math.abs(z) > G.H / 2) continue;
    G.shoot(x, z, a, 3, GOLD);
  }
  G.fx.sfx.pop(); G.fx.shake = Math.max(G.fx.shake, 0.25); e.sq = -0.3;
}


// ---- the final boss
// Jiggle Jaggle: a giant Friggle Fraggle (no suit, just spring green), waiting in the arena under the
// last floor. Beat him and the run is won. Three phases (at two thirds and one third of his health he
// roars, knocks Rae back and calls in a wave of frogs): stomps that send out rings, a tongue that lashes
// across the room, tadpoles raining down, bubble spirals, lily-pad puddles, and his bodyguards (Biggle and
// Tiggle): while any of them stand he takes half damage.
const TADPOLE = { color: 0x3b5d2a, r: 0.16 };
const LILY = { color: 0x6fd34a, r: 0.2, shape: 'bean' };
// a red circle on the floor that fills up, then goes off: hurts Rae if she's inside
function zone(G, x, z, r, t, onBoom, color = 0xff4d6d) {
  const g = new THREE.Group();
  const edge = new THREE.Mesh(new THREE.RingGeometry(r * 0.92, r, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, depthWrite: false }));
  const fill = new THREE.Mesh(new THREE.CircleGeometry(r, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false }));
  g.add(edge, fill); g.position.set(x, 0.035, z);
  let k = 0;
  G.prop(g, dt => {
    k += dt / t; fill.scale.setScalar(Math.min(1, k)); edge.material.opacity = 0.45 + 0.3 * Math.sin(k * 30);
    if (k >= 1) { if (dist(G.p, { x, z }) < r + G.p.r * 0.3) G.hurt(1); if (onBoom) onBoom(x, z); return false; }
  });
}
// a tadpole that falls out of the sky onto (x, z), and splashes into little shots
function tadpoleDrop(G, x, z, t, n) {
  x = clamp(x, -G.W / 2 + 0.4, G.W / 2 - 0.4); z = clamp(z, -G.H / 2 + 0.4, G.H / 2 - 0.4);
  const m = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M(0x3b5d2a)), tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 6), M(0x3b5d2a));
  tail.rotation.x = Math.PI; tail.position.y = 0.3; m.add(body, tail);
  let k = 0; G.prop(m, dt => { k += dt / t; m.position.set(x, 0.3 + Math.max(0, 1 - k) * 10, z); m.rotation.y += dt * 6; return k < 1; });
  zone(G, x, z, 0.75, t, () => { G.fx.puff(x, 0.3, z, 10, [0x3b5d2a, 0x7fd0f5, 0xffffff], 3, 0.07); G.fx.sfx.pop(); for (let i = 0; i < n; i++) G.shoot(x, z, i / n * Math.PI * 2 + Math.random(), 3.2, TADPOLE); });
}
const JIGGLE_ADDS = [['zomb', 'monk', 'wobble', 'flake'], ['skelly', 'ghost', 'swinger', 'mitten', 'zomb'], ['archer', 'banshee', 'bigzomb', 'skelly', 'wisp']];
function jiggleCall(e, G, n) {
  const ph = e.phase, pool = JIGGLE_ADDS[ph - 1].filter(t => TYPES[t]), live = G.enemies.filter(o => !o.dead && o !== e).length;
  for (let i = 0; i < Math.min(n, 12 + ph * 2 - live); i++) {
    const t = pool[(Math.random() * pool.length) | 0], s = G.randomSpot(3);
    for (let k = 0; k < (TYPES[t].pack || 1); k++) G.spawn(t, s.x + (k ? (Math.random() - 0.5) * 1.2 : 0), s.z + (k ? (Math.random() - 0.5) * 1.2 : 0), { quick: true });
  }
  // and his bodyguards: while any stand, he takes half damage
  const guards = G.enemies.filter(o => !o.dead && (o.type === 'biggle' || o.type === 'tiggle')).length;
  for (let i = guards; i < Math.min(2 + ph, guards + 2); i++) { const a = e.face + Math.PI + (i - 1) * 0.9, s = G.freeSpot(e.x + Math.sin(a) * (e.r + 1), e.z + Math.cos(a) * (e.r + 1), 0.5) || G.randomSpot(2); G.spawn(i % 2 ? 'tiggle' : 'biggle', s.x, s.z, { quick: true }); }
}
const JIGGLE = {
  jiggle: { name: 'Jiggle Jaggle', title: 'The Biggest Frog of All', ch: 5, skin: 'jiggle', icon: 'boss-jiggle', adds: ['biggle', 'tiggle', ...new Set(JIGGLE_ADDS.flat())].filter(t => TYPES[t]), boss: true, final: true, hp: 460, r: 2.2, speed: 1.1, heavy: true,
    build(g, r, e) { bossFrog(g, e, r, 'jiggle'); e.shield = teamShield(g, r); e.phase = 1; return look(2 * r); },
    onHit(e, G) { if (e.dmgMult < 1) G.fx.sfx.block(); },
    ai(e, dt, G) {
      e.mvx = e.mvz = 0; e.t -= dt;
      const p = G.p, f = e.hp / e.maxHp, ph = e.phase, team = G.enemies.filter(o => !o.dead && (o.type === 'biggle' || o.type === 'tiggle')).length;
      e.dmgMult = e.state === 'roar' ? 0 : team ? 0.5 : 1; e.shield.visible = team > 0 || e.state === 'roar'; e.shield.rotation.y += dt * 0.6;
      // a new phase: he roars (can't be hurt), Rae is blown back, and a wave of frogs comes
      if (e.state !== 'roar' && !e.air && ((ph === 1 && f < 0.66) || (ph === 2 && f < 0.33))) {
        e.phase++; state(e, 'roar', 1.6); G.fx.shake = 0.8; G.fx.sfx.boss();
        G.hud.banner(e.phase === 2 ? 'Jiggle Jaggle is cross!' : 'Jiggle Jaggle is FURIOUS!', e.phase === 2 ? 'Here come his friends' : 'This is it!', 2, true, 'boss');
        return;
      }
      if (e.state === 'roar') {
        pose(e, { up: 1 }); e.jit = 0.5; e.face = angTo(e, p);
        if (e.t <= 0) {
          e.jit = 0; const a = angTo(e, p); p.kx = (p.kx || 0) + Math.sin(a) * 14; p.kz = (p.kz || 0) + Math.cos(a) * 14;
          G.fx.ring(e.x, e.z, 7, 0x8fdc6a); ringShot(e, G, 28, 3, 0, LILY); jiggleCall(e, G, 4 + e.phase * 2); e.sq = 0.4;
          if (e.phase === 3) for (const m of e.mats) if (m.color) m.color.multiplyScalar(0.92).lerp(new THREE.Color(1, 0.75, 0.75), 0.25);   // red in the face
          state(e, 'walk', 1.2);
        }
        return;
      }
      if (e.state === 'slam') {   // leaps at Rae: a red circle where he'll land
        pose(e, { up: 1 });
        if (!e.marked) { e.marked = true; zone(G, e.tx, e.tz, e.r + 0.7, e.dur, null); }
        if (leap(e, dt, G, e.dur, 4)) {
          e.marked = false; e.sq = -0.6; G.fx.shake = 0.7; G.fx.ring(e.x, e.z, 4, 0xa8e070); G.fx.sfx.pop();
          ringShot(e, G, 16 + ph * 4, 3.3, Math.random() * 6, PAPER);
          if (ph >= 2) G.later(0.35, () => { if (!e.dead) ringShot(e, G, 16 + ph * 4, 2.6, Math.random() * 6, LILY); });
          e.n++;
          if (e.n < (ph === 3 ? 3 : ph === 2 ? 2 : 1)) { e.dur = ph === 3 ? 0.75 : 0.95; e.j = 0; startLeap(e, G, 7); e.state = 'slam'; }   // in a temper: hop, hop, hop
          else state(e, 'walk', ph === 3 ? 0.7 : 1.2);
        }
        return;
      }
      if (e.state === 'tongue') {   // the tongue: thick beams that lash out at Rae (a fan of them, then sweeping)
        pose(e, { fwd: 1, crouch: 0.3 }); e.face = angTo(e, p);
        if (e.t <= 0) {
          const n = ph === 1 ? 1 : ph === 2 ? 3 : 5;
          for (let i = 0; i < n; i++) beam(G, { follow: e, x: e.x, z: e.z, ang: e.face, w: 0.7, warn: 0.9, on: ph === 3 ? 1.2 : 0.5, track: true, off: (i - (n - 1) / 2) * 0.5, spin: ph === 3 ? e.side * 0.6 : 0, colors: [0xff7f9a, 0xff5f86] });
          G.fx.sfx.zap(); state(e, 'aim', ph === 3 ? 2.3 : 1.6);
        }
        return;
      }
      if (e.state === 'aim') { pose(e, { fwd: 0.6 }); e.jit = 0.2; if (e.t <= 0) { e.jit = 0; state(e, 'walk', 0.8); } return; }
      if (e.state === 'rain') {   // croaks at the sky: tadpoles rain down, some right where Rae is
        pose(e, { up: 1 }); e.jit = 0.25;
        if (e.t <= 0) {
          e.jit = 0; const n = 8 + ph * 5;
          for (let i = 0; i < n; i++) {
            const near = i % 3 === 0, x = near ? p.x + (Math.random() - 0.5) * 2 : (Math.random() - 0.5) * (G.W - 1), z = near ? p.z + (Math.random() - 0.5) * 2 : (Math.random() - 0.5) * (G.H - 1);
            G.later(i * 0.12, () => tadpoleDrop(G, x, z, 1.1, ph + 2));
          }
          state(e, 'walk', 1.6 + n * 0.05);
        }
        return;
      }
      if (e.state === 'spiral') {   // spins on the spot, spraying bubbles in a spiral (two arms, three when furious)
        pose(e, { up: 0.6 }); e.face += dt * 5; e.cd -= dt;
        if (e.cd <= 0) { e.cd = 0.09; e.sa = (e.sa || 0) + 0.32; const arms = ph === 3 ? 3 : 2; for (let i = 0; i < arms; i++) G.shoot(e.x, e.z, e.sa + i / arms * Math.PI * 2, 3.6, { ...LILY, r: 0.18 }); }
        if (e.t <= 0) state(e, 'walk', 1);
        return;
      }
      if (e.state === 'pads') {   // stinging lily-pad puddles round Rae: nowhere easy to stand
        pose(e, { fwd: 0.8 });
        if (e.t <= 0) {
          for (let i = 0; i < 3 + ph; i++) { const a = i / (3 + ph) * Math.PI * 2 + Math.random(), R = 1.6 + Math.random() * 1.4; puddle(G, clamp(p.x + Math.sin(a) * R, -G.W / 2 + 1, G.W / 2 - 1), clamp(p.z + Math.cos(a) * R, -G.H / 2 + 1, G.H / 2 - 1), 0.9, 7, 0x6fd34a, 0.8); }
          state(e, 'walk', 1);
        }
        return;
      }
      if (e.state === 'croak') {   // calls for help
        pose(e, { up: 1 }); e.jit = 0.3;
        if (e.t <= 0) { e.jit = 0; jiggleCall(e, G, 2 + ph); G.fx.ring(e.x, e.z, 3.5, 0xffd23f); G.fx.sfx.synergy(); state(e, 'walk', 1.2); }
        return;
      }
      // between moves: plods after Rae
      pose(e); go(e, angTo(e, p), e.speed * (ph === 3 ? 1.4 : 1));
      if (e.t <= 0) {
        const moves = ph === 1 ? ['slam', 'tongue', 'rain', 'croak', 'slam'] : ph === 2 ? ['slam', 'tongue', 'rain', 'spiral', 'pads', 'croak'] : ['slam', 'tongue', 'rain', 'spiral', 'pads', 'slam', 'croak'];
        let m; do m = moves[(Math.random() * moves.length) | 0]; while (m === e.last && Math.random() < 0.8);
        if (m === 'croak' && G.enemies.filter(o => !o.dead).length > 8 + ph * 2) m = 'slam';
        e.last = m;
        if (m === 'slam') { state(e, 'slam', 0); e.n = 0; e.dur = ph === 1 ? 1.1 : 0.95; startLeap(e, G, 7); }
        else state(e, m, m === 'spiral' ? 2.4 + ph * 0.4 : m === 'tongue' ? 0.4 : m === 'rain' ? 0.9 : m === 'pads' ? 0.6 : 0.9);
      }
    } },
};
Object.assign(TYPES, JIGGLE);

export const BOSSES = ['friggle', 'fraggle', 'gecko', 'cino', 'chriggle', 'princess', 'rhubarb', 'tilly', 'mermiggle', 'fig', 'glitter', 'peppermint', 'moss', 'snow', 'mucky', 'aurora', 'speshul', 'cornelius', 'rosita', 'zombiggle', 'skelefrog', 'loveghost', 'gengar'];
// paint a frog's skin (and its helpers' skins) before it is needed
export function prepEnemy(type) { const T = TYPES[type]; if (T.skin || T.model) prepSkin(T.skin, T.model); for (const a of [...(T.adds || []), ...(T.partner ? [T.partner] : [])]) prepEnemy(a); }

// ---- the dogs (Mucky is `lead`: he starts their moves together)
function howl(e, G) { e.sq = 0.5; pose(e, { up: 1 }); G.fx.ring(e.x, e.z, 3, 0xffc2e2); ringShot(e, G, 18, 3, Math.random() * 6, RED); state(e, 'walk', 0.8); }
function dog(e, dt, G, lead) {
  const pal = e.pal && !e.pal.dead ? e.pal : null, cross = !pal, sp = e.speed * (cross ? 1.35 : 1);
  e.t -= dt; e.face = angTo(e, G.p);
  // together: the lead dog calls a move every so often, when both are free
  if (lead && pal) {
    e.tt = (e.tt ?? 4) - dt;
    if (e.tt <= 0 && e.state !== 'dig' && pal.state !== 'dig' && pal.state !== 'fetch') {
      e.tt = 7 + Math.random() * 2; const mv = Math.random() < 0.5 ? 'set' : 'tug';
      for (const d of [e, pal]) { state(d, mv, mv === 'set' ? 1.1 : 4.2); d.y = 0; d.hidden = false; }
      if (mv === 'tug') { e.orb = angTo(G.p, e); rope(G, e, pal, 0.07, 0xd94a78, () => e.state !== 'tug'); }
    }
  }
  if (e.state === 'set') {   // get either side of Rae...
    const side = lead ? 1 : -1, a = angTo(G.p, lead ? e : pal || e) + (lead ? 0 : Math.PI), tx = G.p.x + Math.sin(a) * 3.6, tz = G.p.z + Math.cos(a) * 3.6;
    go(e, Math.atan2(tx - e.x, tz - e.z), Math.min(sp * 1.6, Math.hypot(tx - e.x, tz - e.z) * 4)); pose(e, { crouch: 0.4 }); void side;
    if (e.t <= 0) { state(e, 'dash', 0.9); e.da = angTo(e, G.p); G.fx.sfx.shoot(); }
    return;
  }
  if (e.state === 'dash') { go(e, e.da, 10); pose(e, { fwd: 1 }); if (e.t <= 0) state(e, 'walk', 1.2); return; }   // ...and run straight through
  if (e.state === 'tug') {   // run round Rae on opposite sides, the rope between them
    if (lead || !pal) e.orb = (e.orb ?? 0) + dt * 1.25; else e.orb = (pal.orb ?? 0) + Math.PI;
    const R = 2.4 + Math.sin(e.age * 1.1) * 0.7, tx = G.p.x + Math.sin(e.orb) * R, tz = G.p.z + Math.cos(e.orb) * R;
    go(e, Math.atan2(tx - e.x, tz - e.z), Math.min(sp * 2, Math.hypot(tx - e.x, tz - e.z) * 4)); pose(e, { fwd: 0.5 });
    if (e.t <= 0) state(e, 'walk', 1.5);
    return;
  }
  if (lead) {   // Mucky: digs under the snow and comes up under you; leaves mud about
    if (e.state === 'dig') {
      e.hidden = true; e.y += (-2 * e.r - 0.5 - e.y) * Math.min(1, dt * 6); go(e, angTo(e, G.p), sp * 1.2);
      e.rt = (e.rt || 0) - dt; if (e.rt <= 0) { e.rt = 0.15; G.fx.puff(e.x, 0.1, e.z, 3, [0xffffff, 0x8a6a4a], 2, 0.09); G.fx.ring(e.x, e.z, 0.8, 0xffffff, 0.3); }
      if (e.t <= 0 || dist(e, G.p) < 0.6) {
        e.mvx = e.mvz = 0; e.y = 0; e.hidden = false; e.sq = 0.6; pose(e, { up: 1 }); G.fx.shake = 0.5; G.fx.sfx.pop();
        G.fx.puff(e.x, 0.4, e.z, 24, [0xffffff, 0x8a6a4a, 0x6b4a2b], 5, 0.12); ringShot(e, G, cross ? 14 : 10, 3.2, Math.random() * 6, SNOW); G.crackAt(e.x, e.z, 1.2, 1);
        state(e, 'walk', 1.6);
      }
      return;
    }
    pose(e); go(e, angTo(e, G.p) + Math.sin(e.age * 1.7) * 0.5, sp);
    e.mud = (e.mud || 0) - dt; if (e.mud <= 0) { e.mud = cross ? 0.55 : 0.8; puddle(G, e.x, e.z, 0.6, 3.5, 0x6b4a2b, 0.6); }
    if (e.t <= 0) { state(e, 'dig', cross ? 1.8 : 2.4); G.fx.puff(e.x, 0.2, e.z, 16, [0xffffff, 0x8a6a4a], 3, 0.1); }
    return;
  }
  // Crusty: plays fetch (throws a bouncy ball and runs after it) and barks
  if (e.state === 'fetch') {
    const b = e.ball && G.bullets.includes(e.ball) ? e.ball : null;
    if (b) go(e, Math.atan2(b.x - e.x, b.z - e.z), sp * 1.4); else e.mvx = e.mvz = 0;
    pose(e, { fwd: 0.5 }); if (e.t <= 0 || !b) state(e, 'walk', 1);
    return;
  }
  if (e.state === 'bark') {
    e.mvx = e.mvz = 0; e.st = (e.st || 0) - dt; pose(e, { fwd: e.st > 0.15 ? 0.2 : 1 });
    if (e.st <= 0 && e.n < 3) { e.st = 0.4; e.n++; e.sq = -0.3; fan(e, G, cross ? 7 : 5, 0.2, 4.2, { color: 0x2b2b33, r: 0.16, shape: 'bean' }); G.fx.ring(e.x + Math.sin(e.face) * 0.8, e.z + Math.cos(e.face) * 0.8, 0.6, 0xff6b6b, 0.25); }
    if (e.t <= 0) state(e, 'walk', 1.4);
    return;
  }
  pose(e); const d = dist(e, G.p); go(e, angTo(e, G.p) + (d < 3 ? Math.PI * 0.6 * e.side : 0), sp * 0.8);
  if (e.t <= 0) {
    if (Math.random() < 0.5) { e.ball = G.shoot(e.x, e.z, angTo(e, G.p), 5.5, { color: 0xff4d5e, r: 0.34, bounce: cross ? 5 : 3, life: 4 }); G.fx.sfx.shoot(); pose(e, { fwd: 1 }); state(e, 'fetch', 3); }
    else state(e, 'bark', 1.3);
  }
}

const K = 1.2;   // everything a bit chunkier so it reads on a phone
export function makeEnemy(type, x, z, floorNum) {
  const T = TYPES[type];
  const scale = 1 + 0.45 * (floorNum - 1);
  const e = {
    type, T, x, z, y: 0, r: T.r * K, hp: T.hp * (T.boss ? 1 + 0.6 * (floorNum - 1) : scale), speed: T.speed, boss: !!T.boss, flying: !!T.flying,
    kx: 0, kz: 0, mvx: 0, mvz: 0, face: 0, t: 0.6 + Math.random() * 1.2, age: 0, seed: Math.random() * 10, side: Math.random() < 0.5 ? -1 : 1,
    cd: 0, cdB: 0, cdZ: 0, burn: 0, chill: 0, poison: 0, poisonT: 0, tick: 0, flash: 0, sq: 0, sqV: 0, spawnT: 0.7, slowT: 0,
    dmg: floorNum >= 2 ? 2 : 1,
  };
  e.maxHp = e.hp;
  // bosses in later chapters are harder, not just tougher: they think faster (their timers run quicker, so
  // they rest less and attack more often), move faster, and get angry sooner
  if (T.boss) { const tier = Math.min(3, Math.floor((floorNum - 1) / 3)); e.tempo = 1 + 0.15 * tier; e.speed *= 1 + 0.12 * tier; e.madAt = Math.min(0.7, 0.5 + 0.1 * tier); }
  e.mesh = new THREE.Group();
  e.body = new THREE.Group(); e.mesh.add(e.body);
  const cap = T.build(e.body, e.r, e);
  e.cap = { r: e.r * 0.97, y: cap.capY, sy: cap.sy };
  e.mats = []; e.mesh.traverse(o => { if (o.isMesh) e.mats.push(o.material); });
  e.mesh.position.set(x, 0, z);
  return e;
}

// ---- the jungle
const BANANA = { color: 0xffe14d, r: 0.2, shape: 'banana' };
const PETAL = { color: 0xff3d5e, r: 0.18, shape: 'petal' };
// a monkey: the rigged monkey model in one of its colours (APE in js/frogs.js), a bit taller than 2r for its tail
function ape(g, e, r, colour) {
  const b = new BossFrog('monkey', 2.3 * r, colour);
  g.add(b.group); e.anim = b;
  return look(2 * r);
}
function bongos(g, r) {
  const wood = M(0x9a6438), skin = M(0xfff1d6, { roughness: 0.9 });
  for (const sx of [-1, 1]) {
    const d = add(g, new THREE.CylinderGeometry(r * 0.26, r * 0.2, r * 0.55, 12), wood, sx * r * 0.3, r * 0.28, r * 0.95);
    add(g, new THREE.CylinderGeometry(r * 0.27, r * 0.27, r * 0.03, 12), skin, sx * r * 0.3, r * 0.56, r * 0.95); void d;
  }
}
// a hibiscus flower tucked behind Aurora's ear (head bone units)
function hibiscus(head, color) {
  const f = new THREE.Group(); f.position.set(0.25, 0.31, 0.06); f.rotation.set(0.5, 0, -0.6); head.add(f);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, p = add(f, sphere(0.06), M(color)); p.scale.set(1, 0.35, 0.7); p.position.set(Math.sin(a) * 0.055, 0, Math.cos(a) * 0.055); p.rotation.y = a; }
  add(f, sphere(0.022), M(0xffd23f), 0, 0.02, 0);
}
// Speshul's propeller beanie: returns the propeller, to spin
function beanie(head) {
  const g = new THREE.Group(); g.position.set(0, 0.36, 0.07); g.rotation.x = 0.35; head.add(g);
  const cols = [0xff4b4b, 0xffe14d, 0x3fa7ff, 0x5fd35a];
  for (let i = 0; i < 4; i++) add(g, new THREE.SphereGeometry(0.17, 12, 6, i * Math.PI / 2, Math.PI / 2, 0, Math.PI / 2), M(cols[i]));
  add(g, new THREE.TorusGeometry(0.17, 0.02, 6, 20).rotateX(Math.PI / 2), M(0x3fa7ff));
  add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), M(0xffd23f), 0, 0.2, 0);
  const prop = new THREE.Group(); prop.position.y = 0.25; g.add(prop);
  for (const sx of [-1, 1]) { const b = add(prop, new THREE.BoxGeometry(0.16, 0.01, 0.05), M(sx > 0 ? 0xff4b4b : 0x5fd35a), sx * 0.08, 0, 0); b.rotation.x = sx * 0.3; }
  return prop;
}
// Cornelius's monocle, on its chain (head bone units: his right eye), and his bow tie
function monocle(head) {
  const gold = M(0xffd23f, { metalness: 0.6, roughness: 0.3 });
  add(head, new THREE.TorusGeometry(0.065, 0.012, 8, 24), gold, -0.095, 0.25, 0.31);
  const glass = add(head, new THREE.CircleGeometry(0.06, 20), M(0xe8f6ff, { transparent: true, opacity: 0.35, roughness: 0.05 }), -0.095, 0.25, 0.312); glass.castShadow = false;
  const pts = [new THREE.Vector3(-0.15, 0.22, 0.3), new THREE.Vector3(-0.2, 0.1, 0.28), new THREE.Vector3(-0.17, -0.02, 0.27)];
  add(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.006, 4), gold);
}
// a coconut, lobbed: it cracks open where it lands into a ring of n shots
function coconut(e, G, tx, tz, n) {
  tx = clamp(tx, -G.W / 2 + 0.5, G.W / 2 - 0.5); tz = clamp(tz, -G.H / 2 + 0.5, G.H / 2 - 0.5);
  const c = new THREE.Group(); add(c, new THREE.SphereGeometry(0.2, 10, 8), M(0x6b4a2b, { roughness: 1 })); add(c, new THREE.SphereGeometry(0.06, 6, 4), M(0x3a2414), 0, 0.12, 0.13);
  lob(G, e.x, e.z, tx, tz, 0.9, c, (x, z) => {
    G.fx.puff(x, 0.3, z, 12, [0xffffff, 0x6b4a2b], 3, 0.08); G.fx.sfx.pop();
    const off = Math.random() * 6; for (let i = 0; i < n; i++) G.shoot(x, z, off + i / n * Math.PI * 2, 3, { color: 0xfff6e8, r: 0.14 });
    if (dist(G.p, { x, z }) < 0.6) G.hurt(1);
  }, 2.2);
}
// a big spiky durian: lands with a thump and bursts
function durian(e, G, tx, tz) {
  tx = clamp(tx, -G.W / 2 + 0.6, G.W / 2 - 0.6); tz = clamp(tz, -G.H / 2 + 0.6, G.H / 2 - 0.6);
  const d = new THREE.Group(), green = M(0x9fc34a, { roughness: 0.8, flatShading: true });
  add(d, new THREE.IcosahedronGeometry(0.36, 1), green);
  const ico = new THREE.IcosahedronGeometry(0.36, 0), v = ico.attributes.position;
  for (let i = 0; i < v.count; i += 3) { const n = new THREE.Vector3(v.getX(i), v.getY(i), v.getZ(i)).normalize(), c = add(d, new THREE.ConeGeometry(0.06, 0.16, 5), M(0x7f9a35)); c.position.copy(n.clone().multiplyScalar(0.38)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); }
  lob(G, e.x, e.z, tx, tz, 1.1, d, (x, z) => {
    G.fx.puff(x, 0.3, z, 18, [0x9fc34a, 0xfff1a8], 4, 0.1); G.fx.sfx.pop(); G.fx.shake = Math.max(G.fx.shake, 0.35); G.fx.ring(x, z, 1.6, 0xfff1a8);
    const off = Math.random() * 6; for (let i = 0; i < 10; i++) G.shoot(x, z, off + i / 10 * Math.PI * 2, 3.2, { color: 0xd9e07a, r: 0.16 });
    G.later(0.35, () => { for (let i = 0; i < 8; i++) G.shoot(x, z, off + (i + 0.5) / 8 * Math.PI * 2, 2.2, { color: 0xfff1a8, r: 0.14 }); });
    if (dist(G.p, { x, z }) < 0.85) G.hurt(1);
  }, 3);
}
// a banana peel, thrown down: step on it and Rae skids off the way she was going (it's gone after a while)
function peel(e, G, tx, tz) {
  tx = clamp(tx, -G.W / 2 + 0.5, G.W / 2 - 0.5); tz = clamp(tz, -G.H / 2 + 0.5, G.H / 2 - 0.5);
  const mk = () => { const m = new THREE.Group(), y = M(0xffe14d, { roughness: 0.6 }); for (let i = 0; i < 3; i++) { const l = add(m, new THREE.SphereGeometry(0.12, 8, 6), y, Math.sin(i * 2.1) * 0.1, 0.03, Math.cos(i * 2.1) * 0.1); l.scale.set(0.6, 0.25, 1.4); l.rotation.y = i * 2.1; } add(m, new THREE.SphereGeometry(0.05, 6, 4), M(0x6b4a2b), 0, 0.06, 0); return m; };
  lob(G, e.x, e.z, tx, tz, 0.7, mk(), (x, z) => {
    const m = mk(); m.position.set(x, 0, z); m.rotation.y = Math.random() * 6; let t = 0;
    G.prop(m, dt => {
      t += dt; if (t > 8 || e.dead) return false;
      const p = G.p;
      if (t > 0.3 && dist(p, { x, z }) < 0.42 + p.r * 0.4) {   // whoops!
        const sp = Math.hypot(p.vx, p.vz), a = sp > 0.5 ? Math.atan2(p.vx, p.vz) : Math.atan2(p.x - x, p.z - z) || Math.random() * 6;
        p.kx = Math.sin(a) * 11; p.kz = Math.cos(a) * 11;
        G.fx.puff(x, 0.2, z, 8, [0xffe14d, 0xffffff], 2.5, 0.07); G.fx.sfx.squeak ? G.fx.sfx.squeak() : G.fx.sfx.pop();
        if (!G.hintT || G.hintT <= 0) { G.hintT = 1; G.hud.banner('Whoops!', 'Banana peel', 0.9, false, 'banana'); }
        return false;
      }
    });
  }, 1.6);
}
// Rosita: the rose model in a big terracotta pot. e.anim sways her about and opens her up (e.bloom 0..1).
function rose(g, e, r) {
  const Mo = frogModel('rosita'), potH = 0.62 * r, H = 2.1 * r, k = H / Mo.height;
  const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector2(0.5 * r + 0.16 * r * t, t * potH)); }
  const terracotta = M(0xd9774a, { roughness: 0.9 });
  add(g, new THREE.LatheGeometry(pts, 24), terracotta);
  add(g, new THREE.TorusGeometry(0.68 * r, 0.07 * r, 8, 28).rotateX(Math.PI / 2), M(0xe0875a, { roughness: 0.9 }), 0, potH, 0);
  add(g, new THREE.CircleGeometry(0.64 * r, 24).rotateX(-Math.PI / 2), M(0x5a3a22, { roughness: 1 }), 0, potH - 0.04 * r, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, h = add(g, new THREE.SphereGeometry(0.07 * r, 8, 6), M(0xff8fb8)); h.scale.set(1, 0.6, 1); h.position.set(Math.sin(a) * 0.6 * r, potH * 0.5, Math.cos(a) * 0.6 * r); }   // little hearts painted on the pot
  const sway = new THREE.Group(); sway.position.y = potH - 0.15 * r; g.add(sway);
  const mesh = new THREE.Mesh(Mo.geo, new THREE.MeshStandardMaterial({ map: Mo.map, normalMap: Mo.normalMap, roughness: 0.65, metalness: 0 }));
  mesh.scale.setScalar(k); mesh.castShadow = true; sway.add(mesh);
  let t = Math.random() * 5, open = 0;
  e.anim = { group: sway, update(dt, e) {
    t += dt; open += ((e.bloom || 0) - open) * Math.min(1, dt * 5);
    sway.rotation.z = Math.sin(t * 1.3) * 0.07 + Math.sin(t * 9) * 0.04 * open; sway.rotation.x = Math.sin(t * 0.9) * 0.05;
    mesh.scale.set(k * (1 + 0.08 * open), k * (1 + Math.sin(t * 2.2) * 0.02 - 0.03 * open), k * (1 + 0.08 * open));
  } };
  return look(potH + H * 0.85);
}
// thorny vines: they burst up out of the ground one after another along a line from Rosita
const THORNS = { cols: [0x5f8f3a, 0x7a5a2a], warn: 0x3f6a2a }, BONES = { cols: [0xf2ead8, 0xe2d6bc], warn: 0x4a3a5a };
function thornLine(e, G, a, look = THORNS) {
  for (let i = 0; i < 14; i++) {
    const d = e.r + 0.6 + i * 0.55, x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d;
    if (Math.abs(x) > G.W / 2 - 0.2 || Math.abs(z) > G.H / 2 - 0.2) break;
    G.later(i * 0.06, () => { if (!e.dead) spike(G, x, z, look); });
  }
}
function spike(G, x, z, look = THORNS) {
  const g = new THREE.Group(), warn = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: look.warn, transparent: true, opacity: 0, depthWrite: false }));
  warn.position.set(x, 0.025, z); g.add(warn);
  const th = new THREE.Group(); th.position.set(x, 0, z); g.add(th);
  for (let i = 0; i < 3; i++) { const c = add(th, new THREE.ConeGeometry(0.09, 0.6, 5), M(look.cols[i ? 0 : 1]), (i - 1) * 0.13, 0.3, (i % 2) * 0.1); c.rotation.z = (i - 1) * 0.3; }
  th.scale.set(1, 0.01, 1);
  let t = 0; const arm = 0.55;
  G.prop(g, dt => {
    t += dt; warn.material.opacity = t < arm ? 0.25 + 0.2 * Math.sin(t * 30) : 0.35;
    if (t > arm) { const k = Math.min(1, (t - arm) / 0.08); th.scale.set(1, k * (t > arm + 0.6 ? Math.max(0.01, 1 - (t - arm - 0.6) / 0.25) : 1), 1); if (t < arm + 0.6 && dist(G.p, { x, z }) < 0.3 + G.p.r * 0.6) G.hurt(1); }
    return t < arm + 0.85;
  });
}
// a cloud of pollen that hangs about and stings
function pollen(G, x, z) {
  x = clamp(x, -G.W / 2 + 0.6, G.W / 2 - 0.6); z = clamp(z, -G.H / 2 + 0.6, G.H / 2 - 0.6);
  puddle(G, x, z, 0.85, 4.5, 0xffe14d, 0.8);
  let t = 0; G.prop(null, dt => { t += dt; if (Math.random() < dt * 8) G.fx.puff(x + (Math.random() - 0.5) * 1.4, 0.3 + Math.random() * 0.6, z + (Math.random() - 0.5) * 1.4, 1, [0xfff27a, 0xffe14d], 0.6, 0.06); return t < 4.3; });
}
// once Rosita's cross: a ring of thorns round her pot. Too close and it hurts (and pushes Rae back)
function thornRing(e, G) {
  const g = new THREE.Group(), R = e.r + 0.45;
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, c = add(g, new THREE.ConeGeometry(0.08, 0.5, 5), M(i % 2 ? 0x5f8f3a : 0x7a5a2a), Math.sin(a) * R, 0.2, Math.cos(a) * R); c.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); }
  g.position.set(e.x, 0, e.z); g.scale.set(1, 0.01, 1);
  let t = 0;
  G.prop(g, dt => {
    if (e.dead) return false;
    t += dt; g.scale.set(1, Math.min(1, t / 0.4), 1);
    const p = G.p, d = dist(p, e);
    if (d < R + p.r * 0.5 && d > 1e-3) { G.hurt(1); const k = (R + p.r * 0.5) / d; p.x = e.x + (p.x - e.x) * k; p.z = e.z + (p.z - e.z) * k; }
  });
  G.fx.sfx.pop(); G.hud.banner('Thorns!', 'Rosita\'s cross. Keep your distance', 1.6, false, 'thorns');
}

// ---- the graveyard
const WISP = { color: 0x9ff0ff, r: 0.16 };
const BONE = { color: 0xf2ead8, shape: 'bone', r: 0.2 };
const ARROW = { color: 0xd8c8a8, shape: 'arrow', r: 0.18 };
const SLIME = { color: 0x8fd14a, r: 0.17 };
const SHADOW = { color: 0x7a3fbf, r: 0.38, opacity: 0.8, home: 0.4, life: 3.2, pop: { n: 8, speed: 3, color: 0xb36bff, r: 0.13 } };
// a ghost: models/gengar.glb (or loveghost.glb) floating a little off the ground, bobbing and swaying;
// colour: a name in GHOST, or null to keep the model's own colours
function spirit(g, e, r, kind, colour) {
  const Mo = frogModel(kind), H = 2.2 * r, f = new THREE.Group(); f.position.y = 0.2 * r; g.add(f);
  f.add(makeFrog(kind, H / Mo.height, colour ? GHOST[colour] : null));
  e.alpha = 1; e.fadeTo = 1;
  let t = Math.random() * 6;
  e.anim = { group: f, update(dt, e) {
    t += dt; f.position.y = 0.2 * r + Math.sin(t * 2.2) * 0.08 * r;
    f.rotation.z = Math.sin(t * 1.4) * 0.06; f.rotation.x = Math.min(0.25, Math.hypot(e.mvx, e.mvz) * 0.05);
  } };
  return look(0.2 * r + H * 0.8);
}
// see-through, and fading towards e.fadeTo (1 there, 0 gone)
function ghostly(e, dt, most = 0.82) {
  const want = (e.fadeTo ?? 1) * most; e.alpha = (e.alpha ?? most) + (want - (e.alpha ?? most)) * Math.min(1, dt * 6);
  if (Math.abs(e.alpha - (e.shown ?? -1)) > 0.01) { fade(e, e.alpha); e.shown = e.alpha; }
}
// what the little ghosts do: drift at you, fade away, come back near you and attack()
function haunt(e, dt, G, attack) {
  e.t -= dt; ghostly(e, dt);
  const p = G.p;
  if (e.state === 'gone') {
    e.mvx = e.mvz = 0; e.fadeTo = 0.06; e.hidden = e.harmless = true;
    if (e.t <= 0) { const b = Math.random() * 6, s = G.freeSpot(p.x + Math.sin(b) * 2.8, p.z + Math.cos(b) * 2.8, e.r) || G.randomSpot(2); e.x = s.x; e.z = s.z; state(e, 'back', 0.6); }
    return;
  }
  if (e.state === 'back') { e.mvx = e.mvz = 0; e.fadeTo = 1; e.face = angTo(e, p); if (e.t <= 0) { e.hidden = e.harmless = false; attack(); state(e, 'walk', 2.6 + Math.random() * 1.5); } return; }
  go(e, angTo(e, p) + Math.sin(e.age * 1.3 + e.seed) * 0.6, e.speed);
  if (e.t <= 0) state(e, 'gone', 1 + Math.random() * 0.6);
}
// a skeleton: models/skelefrog.glb, rigged, small
function skeleton(g, e, r) {
  const b = new BossFrog('skelefrog', 2.15 * r, null);
  g.add(b.group); e.anim = b; e.b = b;
  return look(2 * r);
}
function boneMesh(g, len) {
  const m = M(0xf2ead8), s = add(g, new THREE.CylinderGeometry(len * 0.07, len * 0.07, len * 0.8, 6), m); s.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, sphere(len * 0.1), m, sx * len * 0.4, 0, sz * len * 0.08);
  return g;
}
// a heap of bones with a skull on top
function heap(g, r) {
  const h = new THREE.Group(); g.add(h);
  for (let i = 0; i < 7; i++) { const b = boneMesh(new THREE.Group(), r * 0.9); b.position.set((Math.random() - 0.5) * r * 1.2, r * 0.07 + i * 0.012 * r, (Math.random() - 0.5) * r * 1.2); b.rotation.set(0, Math.random() * 6, (Math.random() - 0.5) * 0.4); h.add(b); }
  const sk = add(h, sphere(r * 0.42), M(0xf2ead8), 0, r * 0.3, 0); sk.scale.set(1.25, 0.85, 1);
  for (const sx of [-1, 1]) add(h, sphere(r * 0.12), M(0x2a2233), sx * r * 0.2, r * 0.38, r * 0.3);
  return h;
}
// a beaten skeleton sometimes falls into a heap that gets up again (once)
function regroup(e, G) {
  if (e.reborn || Math.random() > 0.6) return;
  const p = G.spawn('bonepile', e.x, e.z, { quick: true }); p.kind = e.type; p.t = 2.8; p.harmless = true;
}
// a bow in a skeleton's right hand
function bow(e) {
  const arm = e.b.limbs[1].pivot, g = new THREE.Group(); g.position.set(0.21, -0.24, 0.07); arm.add(g);
  add(g, new THREE.TorusGeometry(0.16, 0.014, 6, 16, Math.PI), M(0x8a5a32), 0, 0, 0).rotation.set(0, Math.PI / 2, Math.PI / 2);
  add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.32, 4), M(0xfff6e6), 0, 0, -0.01);
}
// a green zombie hand, crawling on its fingers, with a scrap of sleeve
function handMesh(g, r) {
  const skin = M(0x8fae7a, { roughness: 0.8 });
  const palm = add(g, sphere(r * 0.6), skin, 0, r * 0.45, 0); palm.scale.set(1, 0.5, 1.1);
  for (let i = 0; i < 4; i++) { const f = add(g, new THREE.CylinderGeometry(r * 0.09, r * 0.11, r * 0.7, 6), skin, (i - 1.5) * r * 0.22, r * 0.28, r * 0.55); f.rotation.x = 1; }
  const th = add(g, new THREE.CylinderGeometry(r * 0.1, r * 0.12, r * 0.6, 6), skin, r * 0.55, r * 0.3, r * 0.1); th.rotation.z = -1;
  const cuff = add(g, new THREE.CylinderGeometry(r * 0.42, r * 0.48, r * 0.35, 8), M(0x4f5670), 0, r * 0.45, -r * 0.62); cuff.rotation.x = Math.PI / 2;
  return g;
}
// Gengar's curse: a purple ring on the floor that bursts a second later
function curse(G, x, z) {
  x = clamp(x, -G.W / 2 + 0.5, G.W / 2 - 0.5); z = clamp(z, -G.H / 2 + 0.5, G.H / 2 - 0.5);
  const m = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xb36bff, transparent: true, opacity: 0, depthWrite: false }));
  m.position.set(x, 0.03, z); let t = 0;
  G.prop(m, dt => {
    t += dt; m.material.opacity = 0.35 + 0.3 * Math.sin(t * 20); m.scale.setScalar(1.25 - 0.25 * Math.min(1, t));
    if (t < 1) return true;
    G.fx.ring(x, z, 0.9, 0xb36bff); G.fx.puff(x, 0.3, z, 12, [0xb36bff, 0x3a2050], 3, 0.09); G.fx.sfx.pop();
    if (dist(G.p, { x, z }) < 0.78 + G.p.r * 0.4) G.hurt(1);
    return false;
  });
}
