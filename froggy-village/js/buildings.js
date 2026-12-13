// The buildings as chunky toy models. Each is made once from simple shapes and
// joined into a single mesh; windows are a second material so they can light up at night.
import * as THREE from '../lib/three.module.min.js';
import { merge, mat, ball } from './geo.js';
import { KINDS, CELL, rect } from './town.js';

const TAU = Math.PI * 2;

const cyl = (rt, rb, h, x, y, z, color, seg = 16, rx = 0, ry = 0, rz = 0, group) => (
  { g: new THREE.CylinderGeometry(rt, rb, h, seg), m: mat(x, y, z, 1, 1, 1, rx, ry, rz), color, group }
);
const box = (w, h, d, x, y, z, color, ry = 0, rx = 0, rz = 0) => (
  { g: new THREE.BoxGeometry(w, h, d), m: mat(x, y, z, 1, 1, 1, rx, ry, rz), color }
);
const dome = (rx, ry, x, y, z, color, seg = 24) => (
  { g: new THREE.SphereGeometry(1, seg, 12, 0, TAU, 0, Math.PI / 2), m: mat(x, y, z, rx, ry, rx), color }
);
const lump = (r, x, y, z, sx, sy, sz, color) => ball(r, x, y, z, sx, sy, sz, { color, w: 10, h: 7 });

// A round window on a round wall: at angle `a` round from the front, `r` out from the middle, `y` up.
function porthole(parts, a, r, y, size, frame) {
  const x = Math.sin(a) * r, z = Math.cos(a) * r;
  parts.push(cyl(size + 2.6, size + 2.6, 3, x, y, z, frame, 16, Math.PI / 2, a));
  parts.push(cyl(size, size, 4.4, x, y, z, 0xffffff, 16, Math.PI / 2, a, 0, 1));
}

// An arched door on the front of a round wall.
function doorway(parts, r, w, h, color, knob = 0xffd84a) {
  parts.push(box(w, h - w / 2, 6, 0, (h - w / 2) / 2, r, color));
  parts.push(cyl(w / 2, w / 2, 6, 0, h - w / 2, r, color, 16, Math.PI / 2));
  parts.push(lump(1.9, w * 0.26, h * 0.42, r + 3.4, 1, 1, 1, knob));
}

function house() {
  const p = [];
  const cream = 0xfff0d2, red = 0xe8574a;
  p.push(cyl(29, 35, 50, 0, 25, 0, cream, 22));
  p.push(cyl(55, 49, 6, 0, 43, 0, 0xffdfb8, 26));
  p.push(dome(56, 46, 0, 45, 0, red, 28));
  // White spots, half sunk into the cap.
  for (const [a, up, r] of [[0.5, 0.55, 8.5], [2.0, 0.42, 7], [3.5, 0.6, 9], [5.0, 0.4, 7.5], [1.2, 0.86, 6.5], [4.2, 0.9, 6], [5.9, 0.72, 6.5], [2.9, 0.2, 5.5], [0.0, 0.22, 5.5]]) {
    const out = Math.sqrt(1 - up * up) * 0.95;
    p.push(ball(r, Math.sin(a) * 56 * out, 45 + 46 * up * 0.95, Math.cos(a) * 56 * out, 1, 0.8, 1, { color: 0xfffaf0, w: 10, h: 7 }));
  }
  doorway(p, 31.5, 20, 34, 0x9a6a3e);
  p.push(lump(13, 0, 0.5, 44, 1, 0.22, 0.7, 0xcfc6b4));
  porthole(p, 0.95, 31, 30, 6.5, 0xd9b98a);
  porthole(p, -0.95, 31, 30, 6.5, 0xd9b98a);
  // A crooked little chimney.
  p.push(cyl(4.6, 5.2, 18, 24, 80, -10, cream, 10, 0, 0, -0.18));
  p.push(cyl(6, 6, 3, 25.6, 89, -10, 0xd9b98a, 10, 0, 0, -0.18));
  return p;
}

function stump() {
  const p = [];
  const bark = 0xa8774b, dark = 0x8a5d39;
  p.push(cyl(40, 47, 60, 0, 30, 0, bark, 24));
  p.push(cyl(41.5, 41.5, 3, 0, 59.5, 0, dark, 24));
  p.push(cyl(38, 38, 2.4, 0, 61, 0, 0xf2d6a2, 24));
  p.push(cyl(27, 27, 2.8, 0, 61, 0, 0xe2bd85, 24));
  p.push(cyl(15, 15, 3.2, 0, 61, 0, 0xf2d6a2, 20));
  // Roots spreading out at the foot.
  for (const a of [0.75, 2.0, 3.1, 4.3, 5.5]) p.push(lump(14, Math.sin(a) * 45, 4, Math.cos(a) * 45, 0.9, 0.6, 1.25, bark));
  doorway(p, 43.5, 22, 36, 0x6f4a2c);
  p.push(lump(14, 0, 0.5, 56, 1, 0.2, 0.7, 0xcfc6b4));
  porthole(p, 0.8, 42, 36, 7, 0xe2bd85);
  porthole(p, -0.8, 42, 36, 7, 0xe2bd85);
  // Moss, a sprouting twig and the camp's flag.
  for (const [a, r] of [[1.6, 9], [2.3, 7], [4.6, 8], [5.2, 6]]) p.push(lump(r, Math.sin(a) * 34, 61, Math.cos(a) * 34, 1.2, 0.45, 1, 0x6cb555));
  p.push(cyl(1.6, 2, 22, -20, 72, -12, 0x7a5a36, 6, 0, 0, 0.15));
  p.push(lump(8, -27, 83, -12, 1, 0.22, 0.55, 0x6cb555));
  p.push(lump(7, -15, 86, -12, 1, 0.22, 0.55, 0x7cc65f));
  p.push(cyl(1.3, 1.3, 36, 22, 79, -8, 0x7a5a36, 6));
  p.push(box(17, 11, 1.2, 31, 90, -8, 0xffd84a));
  p.push(lump(2.2, 22, 97.5, -8, 1, 1, 1, 0xffd84a));
  return p;
}

function larder() {
  const p = [];
  const clay = 0xd98652, band = 0xf2c48d, wood = 0x9a6a3e;
  // A big clay jar with a wooden lid.
  p.push(ball(40, 0, 33, 0, 1, 0.84, 1, { color: clay, w: 24, h: 14 }));
  p.push(cyl(40.6, 40.6, 7, 0, 36, 0, band, 28));
  p.push(cyl(26, 31, 9, 0, 66, 0, clay, 22));
  p.push(cyl(29, 29, 4, 0, 71.5, 0, band, 22));
  p.push(cyl(24, 28, 5, 0, 76, 0, wood, 22));
  p.push(lump(5.5, 0, 81.5, 0, 1, 0.9, 1, 0x7a5a36));
  doorway(p, 36.5, 18, 26, 0x7a5236);
  p.push(lump(12, 0, 0.5, 47, 1, 0.2, 0.7, 0xcfc6b4));
  // A zigzag painted round the shoulder.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.26;
    p.push(lump(3.4, Math.sin(a) * 33.5, 54, Math.cos(a) * 33.5, 1, 1, 1, 0xfff0d2));
  }
  return p;
}

// A low fence round a plot, with a gap at the front.
function fence(p, w, d, color) {
  const x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2;
  const post = (x, z) => p.push(cyl(2.6, 3, 15, x, 7.5, z, color, 7));
  const rail = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az);
    p.push(box(len, 2.4, 1.8, (ax + bx) / 2, 10.5, (az + bz) / 2, color, Math.atan2(-(bz - az), bx - ax)));
    p.push(box(len, 2.2, 1.8, (ax + bx) / 2, 5.5, (az + bz) / 2, color, Math.atan2(-(bz - az), bx - ax)));
  };
  const nx = Math.round(w / 36), nz = Math.round(d / 36);
  for (let i = 0; i <= nx; i++) { post(x0 + (w * i) / nx, z0); if (i !== nx / 2) post(x0 + (w * i) / nx, z1); }
  for (let j = 1; j < nz; j++) { post(x0, z0 + (d * j) / nz); post(x1, z0 + (d * j) / nz); }
  rail(x0, z0, x1, z0); rail(x0, z0, x0, z1); rail(x1, z0, x1, z1);
  rail(x0, z1, -18, z1); rail(18, z1, x1, z1);
  post(-18, z1); post(18, z1);
}

function farm() {
  const p = [];
  p.push(box(138, 2.4, 88, 0, 1.2, 0, 0x9b7448));
  for (const z of [-26, -4, 18]) p.push(lump(1, 0, 2.2, z, 58, 1.6, 6, 0x86623c));
  fence(p, 142, 92, 0xd0a56a);
  // Flowering bushes that the flies like.
  const bush = (x, z, r, flower) => {
    p.push(lump(r, x, r * 0.72, z, 1, 0.8, 1, 0x4fa551));
    for (const [dx, dy, dz] of [[0.55, 0.95, 0.5], [-0.6, 0.85, 0.3], [0.1, 1.2, -0.1], [0.3, 0.6, 0.85], [-0.35, 0.55, 0.8]]) {
      p.push(lump(r * 0.26, x + dx * r * 0.8, r * 0.72 + dy * r * 0.5, z + dz * r * 0.8, 1, 0.8, 1, flower));
    }
  };
  bush(-22, -20, 14, 0xff9ec4);
  bush(16, -24, 12, 0xffd84a);
  bush(-2, 8, 13, 0xffffff);
  // A bug house on a post at the back.
  p.push(cyl(2.4, 2.8, 22, 44, 11, -28, 0x8a5d39, 7));
  p.push(box(20, 16, 12, 44, 28, -28, 0xc79a5e));
  p.push(box(17, 3, 15, 38, 38, -28, 0x9a5a3a, 0, 0, 0.6));
  p.push(box(17, 3, 15, 50, 38, -28, 0x9a5a3a, 0, 0, -0.6));
  for (const [x, y] of [[40, 30], [48, 30], [44, 24]]) p.push(cyl(2.3, 2.3, 1, x, y, -21.6, 0x5b3b22, 10, Math.PI / 2));
  return p;
}

function reeds() {
  const p = [];
  p.push(box(94, 3.4, 90, 0, 1.7, 0, 0x8d6b45));
  p.push(box(82, 1.2, 78, 0, 3.5, 0, 0x74c7da));
  for (const [x, z] of [[-47, -45], [47, -45], [-47, 45], [47, 45]]) p.push(cyl(5, 5.5, 9, x, 4.5, z, 0x9a6a3e, 9));
  // Cattails standing in the water.
  const stalk = (x, z, h, lean, turn) => {
    p.push({ g: new THREE.CylinderGeometry(0.9, 1.2, h, 5).translate(0, h / 2, 0), m: mat(x, 3, z, 1, 1, 1, lean, turn), color: 0x5fa34c });
    p.push({ g: new THREE.CapsuleGeometry(2.7, 8, 3, 8).translate(0, h - 8, 0), m: mat(x, 3, z, 1, 1, 1, lean, turn), color: 0x8a5632 });
    p.push({ g: new THREE.SphereGeometry(1, 6, 5), m: mat(x + 5 * Math.sin(turn), 11, z + 5 * Math.cos(turn), 1.6, 9, 0.8, 0.5, turn), color: 0x6cb555 });
  };
  const spots = [[-26, -24, 50], [-6, -28, 42], [18, -22, 54], [30, -4, 40], [-30, 2, 44], [-12, 8, 52], [10, 10, 38], [26, 22, 46], [-24, 26, 40], [0, 28, 44]];
  spots.forEach(([x, z, h], i) => stalk(x, z, h, 0.05 + (i % 3) * 0.05, i * 1.7));
  p.push(lump(7, 16, 4, 26, 1.3, 0.25, 1, 0x58ad4c));
  p.push(lump(6, -8, 4, -8, 1.2, 0.25, 1, 0x58ad4c));
  return p;
}

const MAKERS = { house, stump, larder, farm, reeds };
const geos = new Map();

// The joined-up model for a kind of building. Material 0 is paint, 1 is window glass.
export function modelGeo(kind) {
  if (!geos.has(kind)) {
    const parts = MAKERS[kind]().map((p) => ({ ...p, group: p.group ?? 0 }));
    geos.set(kind, merge(parts));
  }
  return geos.get(kind);
}

let shared = null;
function materials() {
  if (shared) return shared;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.lineWidth = 9;
  g.strokeStyle = '#fff';
  g.beginPath();
  g.roundRect(8, 8, 112, 112, 22);
  g.stroke();
  const frame = new THREE.CanvasTexture(c);
  shared = {
    paint: new THREE.MeshLambertMaterial({ vertexColors: true }),
    glass: new THREE.MeshBasicMaterial({ color: 0x55657a }),
    earth: new THREE.MeshLambertMaterial({ color: 0xb89465 }),
    stake: new THREE.MeshLambertMaterial({ color: 0xc79a5e }),
    frame,
    flat: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    stakeGeo: new THREE.CylinderGeometry(2.4, 2.8, 20, 6).translate(0, 10, 0),
    fly: new THREE.PointsMaterial({ color: 0x2c2f3a, size: 4.2, sizeAttenuation: true }),
  };
  return shared;
}

// Windows glow at night. `night` runs from 0 (day) to 1 (dark).
const dayGlass = new THREE.Color(0x55657a), nightGlass = new THREE.Color(0xffd66e);
export function setNight(night) {
  materials().glass.color.copy(dayGlass).lerp(nightGlass, night);
}

// ---- the name board outside a house ----

// Paints a frog's face, the way it looks: its own colours and markings.
function paintFace(g, cx, cy, r, f) {
  const skin = `hsl(${f.hue}, ${f.sat}%, ${f.light}%)`;
  const shade = `hsl(${f.hue}, ${f.sat}%, ${f.light * 0.78}%)`;
  g.save();
  g.lineWidth = r * 0.09;
  g.strokeStyle = shade;
  g.fillStyle = skin;
  // The eye bumps, then the head over them.
  for (const side of [-1, 1]) {
    g.beginPath(); g.arc(cx + side * r * 0.52, cy - r * 0.55, r * 0.42, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.beginPath(); g.ellipse(cx, cy, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const side of [-1, 1]) {
    g.beginPath(); g.arc(cx + side * r * 0.52, cy - r * 0.55, r * 0.4, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  }
  if (f.pattern === 'spots') {
    g.fillStyle = shade;
    for (const [x, y, k] of [[-0.45, -0.15, 0.13], [0.5, -0.05, 0.11], [0.1, -0.42, 0.1]]) { g.beginPath(); g.arc(cx + x * r, cy + y * r, k * r, 0, Math.PI * 2); g.fill(); }
  } else if (f.pattern === 'freckles') {
    g.fillStyle = shade;
    for (const side of [-1, 1]) for (const [x, y] of [[0.5, 0.12], [0.64, 0.04], [0.56, 0.24]]) { g.beginPath(); g.arc(cx + side * x * r, cy + y * r, r * 0.045, 0, Math.PI * 2); g.fill(); }
  }
  // Eyes, with a glint.
  for (const side of [-1, 1]) {
    const ex = cx + side * r * 0.52, ey = cy - r * 0.55;
    g.fillStyle = '#1a1d24';
    g.beginPath(); g.ellipse(ex, ey, r * 0.2, r * 0.25, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(ex - r * 0.06, ey - r * 0.09, r * 0.07, 0, Math.PI * 2); g.fill();
  }
  // Pink cheeks and a smile.
  g.fillStyle = 'rgba(255, 130, 150, 0.55)';
  for (const side of [-1, 1]) { g.beginPath(); g.ellipse(cx + side * r * 0.66, cy + r * 0.2, r * 0.17, r * 0.11, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#4a2f3a';
  g.lineWidth = r * 0.08;
  g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy - r * 0.05, r * 0.42, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  g.restore();
}

// The board: up to two faces, and a dotted outline for a free bed.
function paintBoard(g, w, h, faces, beds) {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#8a5d39';
  g.beginPath(); g.roundRect(0, 0, w, h, 22); g.fill();
  g.fillStyle = '#f2d6a2';
  g.beginPath(); g.roundRect(9, 9, w - 18, h - 18, 15); g.fill();
  // Wood grain.
  g.strokeStyle = 'rgba(168, 119, 75, 0.25)';
  g.lineWidth = 3;
  for (const y of [0.3, 0.55, 0.8]) { g.beginPath(); g.moveTo(22, h * y); g.bezierCurveTo(w * 0.4, h * y - 6, w * 0.6, h * y + 6, w - 22, h * y); g.stroke(); }
  const r = h * 0.3;
  for (let i = 0; i < beds; i++) {
    const cx = w * (beds === 1 ? 0.5 : i === 0 ? 0.28 : 0.72), cy = h * 0.56;
    if (faces[i]) paintFace(g, cx, cy, r, faces[i]);
    else {
      g.save();
      g.setLineDash([9, 8]);
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(138, 93, 57, 0.55)';
      g.beginPath(); g.ellipse(cx, cy, r, r * 0.8, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
  }
}

class Sign {
  constructor(parent, x, z) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256; this.canvas.height = 150;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    const wood = new THREE.MeshLambertMaterial({ color: 0x8a5d39 });
    this.group = new THREE.Group();
    this.group.position.set(x, 0, z);
    this.group.rotation.y = 0.28;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.3, 30, 8).translate(0, 15, 0), wood);
    const board = new THREE.Group();
    board.position.set(0, 31, 0);
    board.rotation.x = -0.32; // leaning back a little, so it faces up at the camera
    const back = new THREE.Mesh(new THREE.BoxGeometry(42, 24.6, 2.2), wood);
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(42, 24.8), new THREE.MeshLambertMaterial({ map: this.texture }));
    this.face.position.z = 1.15;
    board.add(back, this.face);
    this.group.add(post, board);
    parent.add(this.group);
    this.key = null;
  }

  // `faces` are the frogs who live here; `beds` how many the house has.
  show(faces, beds) {
    const key = faces.map((f) => `${f.id}:${f.hue}:${f.sat}:${f.light}:${f.pattern}`).join('|') + `/${beds}`;
    if (key === this.key) return;
    this.key = key;
    paintBoard(this.canvas.getContext('2d'), this.canvas.width, this.canvas.height, faces, beds);
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
    this.face.material.dispose();
  }
}

// One building on the meadow.
export class BuildingView {
  constructor(b, parent, shadowMap) {
    const S = materials();
    const k = KINDS[b.kind], r = rect(b);
    this.id = b.id;
    this.kind = b.kind;
    this.built = null;
    this.pop = 0;
    this.w = k.w * CELL; this.d = k.h * CELL;
    this.x = r.mx; this.y = r.my; this.tall = k.tall;
    this.group = new THREE.Group();
    this.group.position.set(r.mx, 0, r.my);

    this.model = new THREE.Mesh(modelGeo(b.kind), [S.paint, S.glass]);
    this.group.add(this.model);

    // Bare earth and corner stakes while it is being built.
    this.site = new THREE.Group();
    const earth = new THREE.Mesh(S.flat, S.earth);
    earth.scale.set(this.w - 10, 1, this.d - 10);
    earth.position.y = 0.5;
    this.site.add(earth);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const st = new THREE.Mesh(S.stakeGeo, S.stake);
      st.position.set(sx * (this.w / 2 - 6), 0, sz * (this.d / 2 - 6));
      this.site.add(st);
    }
    this.group.add(this.site);

    if (k.solid) {
      this.shadow = new THREE.Mesh(S.flat, new THREE.MeshBasicMaterial({ map: shadowMap, color: 0x0d3a1e, transparent: true, opacity: 0.34, depthWrite: false }));
      this.shadow.scale.set(this.w * 1.25, 1, this.d * 1.2);
      this.shadow.position.set(4, 0.3, 6);
      this.shadow.renderOrder = 1;
      this.group.add(this.shadow);
    }

    // An outline on the ground, for showing where a carried frog can go.
    this.ring = new THREE.Mesh(S.flat, new THREE.MeshBasicMaterial({ map: S.frame, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false }));
    this.ring.scale.set(this.w + 8, 1, this.d + 8);
    this.ring.position.y = 0.9;
    this.ring.renderOrder = 4;
    this.ring.visible = false;
    this.group.add(this.ring);

    // A house has a board out front with the faces of whoever lives there.
    if (k.beds) this.sign = new Sign(this.group, -this.w / 2 + 8, this.d / 2 + 4);

    if (b.kind === 'farm') {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(7 * 3), 3));
      this.flies = new THREE.Points(g, S.fly);
      this.flies.frustumCulled = false;
      this.group.add(this.flies);
    }
    parent.add(this.group);
  }

  // glow: 0 none, 1 "a frog could go here", 2 "this is where it will go", 3 chosen, 4 "no room"
  update(b, t, dt, glow, residents = []) {
    if (this.built !== null && b.built && !this.built) this.pop = 0.5;
    this.built = b.built;
    this.site.visible = !b.built;
    if (this.sign) {
      this.sign.group.visible = b.built;
      if (b.built) this.sign.show(residents, KINDS[b.kind].beds);
    }
    if (this.shadow) this.shadow.visible = b.built;
    let s = 1;
    if (!b.built) {
      // It grows out of the ground as the work goes on.
      s = 0.22 + 0.68 * b.progress;
    } else if (this.pop > 0) {
      this.pop = Math.max(0, this.pop - dt);
      const u = 1 - this.pop / 0.5;
      s = 1 + Math.sin(u * Math.PI) * 0.16 * (1 - u);
    }
    this.model.scale.set(s, s * (b.built ? 1 : 0.9 + 0.1 * Math.sin(t * 9) * (b.busy ? 1 : 0)), s);

    this.ring.visible = glow > 0;
    if (glow) {
      const m = this.ring.material;
      m.color.set(glow === 4 ? 0xff7a6b : glow === 2 ? 0xffe14a : 0xffffff);
      m.opacity = glow === 1 ? 0.45 + 0.25 * Math.sin(t * 5) : 0.95;
      const k = glow === 2 ? 1.06 + 0.03 * Math.sin(t * 9) : 1;
      this.ring.scale.set((this.w + 8) * k, 1, (this.d + 8) * k);
    }

    if (this.flies) {
      this.flies.visible = b.built;
      const p = this.flies.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = t * (1.7 + i * 0.23) + i * 2.1, c = t * (2.3 + i * 0.31) + i;
        const bx = [-22, 16, -2, 44, -10, 20, 0][i], bz = [-20, -24, 8, -28, -8, 0, -18][i];
        p.setXYZ(i, bx + Math.sin(a) * 12, 26 + Math.sin(c * 1.3) * 7 + (i % 3) * 4, bz + Math.cos(c) * 10);
      }
      p.needsUpdate = true;
    }
  }

  dispose(parent) {
    parent.remove(this.group);
    this.ring.material.dispose();
    if (this.shadow) this.shadow.material.dispose();
    if (this.flies) this.flies.geometry.dispose();
    if (this.sign) this.sign.dispose();
  }
}

// A see-through copy of a building, for choosing where to put it.
export class Ghost {
  constructor(parent) {
    const S = materials();
    this.group = new THREE.Group();
    this.material = new THREE.MeshBasicMaterial({ color: 0x9dff8a, transparent: true, opacity: 0.6, depthWrite: false });
    this.model = new THREE.Mesh(modelGeo('house'), [this.material, this.material]);
    this.model.renderOrder = 6;
    this.pad = new THREE.Mesh(S.flat, new THREE.MeshBasicMaterial({ color: 0x9dff8a, transparent: true, opacity: 0.45, depthWrite: false }));
    this.pad.position.y = 0.8;
    this.pad.renderOrder = 5;
    this.frame = new THREE.Mesh(S.flat, new THREE.MeshBasicMaterial({ map: S.frame, transparent: true, depthWrite: false, depthTest: false }));
    this.frame.position.y = 1;
    this.frame.renderOrder = 6;
    // The square in front of the door that must stay clear.
    this.step = new THREE.Mesh(S.flat, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false }));
    this.step.position.y = 0.7;
    this.step.renderOrder = 5;
    this.group.add(this.model, this.pad, this.frame, this.step);
    this.group.visible = false;
    parent.add(this.group);
  }

  // `g` is { kind, cx, cy, ok } or null to hide it.
  set(g, t) {
    this.group.visible = !!g;
    if (!g) return;
    const k = KINDS[g.kind];
    const w = k.w * CELL, d = k.h * CELL;
    this.model.geometry = modelGeo(g.kind);
    this.group.position.set(g.cx * CELL + w / 2, 0, g.cy * CELL + d / 2);
    const color = g.ok ? 0x9dff8a : 0xff7a6b;
    this.material.color.set(color);
    this.material.opacity = 0.55 + 0.08 * Math.sin(t * 5);
    this.pad.material.color.set(color);
    this.pad.scale.set(w, 1, d);
    this.frame.material.color.set(g.ok ? 0xffffff : 0xffd0c8);
    this.frame.scale.set(w + 6, 1, d + 6);
    this.step.visible = !!k.solid;
    this.step.scale.set(w - 12, 1, CELL - 14);
    this.step.position.z = d / 2 + CELL / 2;
  }
}
