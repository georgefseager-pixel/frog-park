// The frog as a soft jelly toy. Its head, body and feet are smooth lumps with the
// eye bumps and toes swelling out of them and the belly, blush and spots painted on.
// The body stretches between the hips and the head, and the arms and legs are bendy
// tubes rooted on it, so the pieces can never come apart. Everything is placed each
// frame from the nine body points in ragdoll.js.
import * as THREE from '../lib/three.module.min.js';
import { merge, blob, tinted, Tube, mat, ball } from './geo.js';
import { Limb } from './crowd.js';
import { colours } from './coats.js';
import { HEAD, SHL, SHR, HIPL, HIPR, HANDL, HANDR, FOOTL, FOOTR, UNIT, ARM, LEG } from './ragdoll.js';

// Half-sizes of the head, in frog units: across, up, front to back.
const R = { x: 17, y: 13.5, z: 14.5 };
const HEAD_TILT = 0.22; // the face is tipped up a little, towards the camera
const SMILE_Y = -4.2;
const BODY_HALF = 14.75; // half the body's height when standing

const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const angle = (d, c) => Math.acos(Math.max(-1, Math.min(1, d.x * c[0] + d.y * c[1] + d.z * c[2])));
const unit = (x, y, z) => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};

// The direction to a point on the front of the head, given how far across and up it is.
function front(x, y) {
  const dx = x / R.x, dy = y / R.y;
  return [dx, dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))];
}

// The eye nubs stand up from the top of the head, and each eye lies on the front of its nub.
const EYE_BUMP = [unit(-0.46, 0.86, 0.2), unit(0.46, 0.86, 0.2)];
const EYE_SPOT = [unit(-0.45, 0.73, 0.5), unit(0.45, 0.73, 0.5)];
const CHEEKS = [unit(...front(-12.2, -3.2)), unit(...front(12.2, -3.2))];
const SPOTS = [[-0.5, 0.75, -0.3, 0.2], [0.45, 0.8, -0.45, 0.17], [0, 0.6, -0.8, 0.22], [-0.78, 0.3, -0.55, 0.16],
  [0.8, 0.25, -0.5, 0.18], [0.62, 0.1, -0.78, 0.14], [-0.3, 0.2, -0.93, 0.17]].map(([x, y, z, r]) => [...unit(x, y, z), r]);
const FRECKLES = [];
for (const side of [-1, 1]) {
  for (const [x, y] of [[8.4, 1.2], [10.8, 0.2], [9.4, -1.3], [6.8, -0.3]]) FRECKLES.push([...unit(...front(side * x, y)), 0.055]);
}

// The head: a smooth lump with two round nubs on top for the eyes.
function headGeo(pattern, lo = false) {
  const marks = pattern === 'spots' ? SPOTS : pattern === 'freckles' ? FRECKLES : [];
  return blob({
    rx: R.x, ry: R.y, rz: R.z, w: lo ? 26 : 56, h: lo ? 17 : 36,
    bumps: EYE_BUMP.map(([x, y, z]) => ({ x, y, z, amp: 0.44, width: 0.56 })),
    paint: (d) => {
      let pink = 0, dark = 0;
      for (const c of CHEEKS) pink = Math.max(pink, 0.85 * (1 - smooth(0.1, 0.24, angle(d, c))));
      for (const m of marks) dark = Math.max(dark, 1 - smooth(m[3] * 0.7, m[3] * 1.15, angle(d, m)));
      return [Math.max(0, 1 - pink - dark), 0, dark, pink];
    },
  });
}

// A marking that lies on the head's surface instead of sticking out of it: an oval
// patch of the surface itself, lifted a hair so it shows. `across` and `tall` are the
// oval's half-sizes as angles. The patch is built around `origin` so it can be scaled.
function patch(surf, dir, across, tall, lift, origin, turn = 0, rough = false) {
  const e = new THREE.Vector3(...dir).normalize();
  const t1 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), e).normalize();
  const t2 = new THREE.Vector3().crossVectors(e, t1);
  const rings = rough ? 3 : 6, segs = rough ? 14 : 24;
  const pos = [], idx = [];
  const d = new THREE.Vector3(), p = new THREE.Vector3();
  const put = (rho, phi) => {
    const u = Math.cos(phi) * rho * across, v = Math.sin(phi) * rho * tall;
    const cu = Math.cos(turn), su = Math.sin(turn);
    d.copy(e).addScaledVector(t1, u * cu - v * su).addScaledVector(t2, u * su + v * cu).normalize();
    surf(d, p);
    // Very slightly domed, so it catches the light like a bead without standing proud.
    p.multiplyScalar(1 + lift * (1 + 0.8 * (1 - rho * rho)));
    pos.push(p.x - origin.x, p.y - origin.y, p.z - origin.z);
  };
  put(0, 0);
  for (let r = 1; r <= rings; r++) for (let k = 0; k < segs; k++) put(r / rings, (k / segs) * Math.PI * 2);
  for (let k = 0; k < segs; k++) idx.push(0, 1 + k, 1 + ((k + 1) % segs));
  for (let r = 1; r < rings; r++) {
    for (let k = 0; k < segs; k++) {
      const a = 1 + (r - 1) * segs + k, b = 1 + (r - 1) * segs + ((k + 1) % segs), c = a + segs, f = b + segs;
      idx.push(a, c, b, b, c, f);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// The smile and nostrils, drawn flat on the face.
function faceGeo(surf, lo = false) {
  const d = new THREE.Vector3(), p = new THREE.Vector3();
  const at = (x, y) => surf(d.set(...front(x, y)).normalize(), p).multiplyScalar(1.006);
  const pos = [], idx = [];
  const n = lo ? 14 : 28;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = -8.4 + 16.8 * t;
    const y = SMILE_Y + 3.3 * (x / 8) ** 2;
    // The line is thickest in the middle and comes to rounded points at the corners.
    const w = 0.62 * Math.sqrt(Math.max(0.03, Math.sin(Math.PI * t)));
    for (const side of [1, -1]) {
      const q = at(x, y + side * w);
      pos.push(q.x, q.y, q.z);
    }
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const smile = new THREE.BufferGeometry();
  smile.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  smile.setIndex(idx);
  smile.computeVertexNormals();
  const zero = new THREE.Vector3();
  return merge([
    { g: smile },
    { g: patch(surf, front(-2.2, 1.4), 0.036, 0.045, 0.006, zero, 0, lo) },
    { g: patch(surf, front(2.2, 1.4), 0.036, 0.045, 0.006, zero, 0, lo) },
  ]);
}

// One eye, lying on the front of its nub: a glossy black oval and a small white glint.
// `open` runs from 1 (wide) down to a thin closed line. Materials: 0 black, 1 white.
function eyeGeo(surf, dir, open, origin, lo = false) {
  const parts = [{ g: patch(surf, dir, 0.2, 0.25 * open, lo ? 0.012 : 0.008, origin, 0, lo), group: 0 }];
  if (open > 0.5) {
    const glint = unit(dir[0] - 0.055, dir[1] + 0.085 * open, dir[2] + 0.03);
    parts.push({ g: patch(surf, glint, 0.055, 0.06, lo ? 0.026 : 0.022, origin, 0, lo), group: 1 });
  }
  return merge(parts);
}

// A cross for an eye: how a frog that has died looks, in a cartoon.
function crossEyeGeo(surf, dir, origin) {
  return merge([0.75, -0.75].map((turn) => ({ g: patch(surf, dir, 0.2, 0.035, 0.01, origin, turn), group: 0 })));
}

// The tongue: a soft rounded tab, wider at the tip, with a groove down the middle.
// It is rooted just inside the head under the middle of the smile and pokes out forward
// and down, so it comes out of the mouth line and never shows above it.
function tongueGeo(surf) {
  const g = new THREE.SphereGeometry(1, 20, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // y runs from the root (-1) to the tip (+1).
    x *= 0.78 + 0.22 * (y + 1) / 2;
    if (z > 0) z -= 0.55 * Math.exp(-((x / 0.22) ** 2)) * (1 - Math.abs(y)) ** 0.5;
    pos.setXYZ(i, x * 2.5, y * 3.3, z * 0.95);
  }
  // Where it leaves the face: in the black of the smile, a little below its middle.
  const e = new THREE.Vector3(...front(0, SMILE_Y - 0.25)).normalize();
  const root = surf(e, new THREE.Vector3());
  const across = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), e).normalize();
  const upT = new THREE.Vector3().crossVectors(e, across);
  const along = e.clone().multiplyScalar(0.62).addScaledVector(upT, -0.78).normalize();
  const flat = new THREE.Vector3().crossVectors(across, along);
  const m = new THREE.Matrix4().makeBasis(across, along, flat);
  // Built around the root, so it can pop out of the mouth by growing from there.
  m.setPosition(new THREE.Vector3().addScaledVector(along, 1.55).addScaledVector(e, -0.35));
  g.applyMatrix4(m);
  g.computeVertexNormals();
  g.userData = { root, normal: e };
  return g;
}

// Spots down the back of a spotted frog.
const BACK_SPOTS = [[-0.42, 0.4, -0.8, 0.24], [0.48, 0.15, -0.86, 0.21], [-0.05, -0.25, -0.97, 0.23], [-0.8, -0.15, -0.58, 0.18],
  [0.82, 0.35, -0.45, 0.17], [0.55, -0.5, -0.66, 0.16], [-0.1, 0.75, -0.66, 0.15]].map(([x, y, z, r]) => [...unit(x, y, z), r]);

// The body: a pear, one unit tall each way, with the pale belly painted on the front.
function bodyGeo(marks = [], lo = false) {
  return blob({
    rx: 1, ry: 1, rz: 1, w: lo ? 16 : 32, h: lo ? 11 : 22,
    shape: (p, d) => {
      const k = 1 - 0.14 * d.y;
      p.x *= k; p.z *= k;
    },
    paint: (d) => {
      const belly = d.z > 0 ? 1 - smooth(0.52, 0.72, Math.hypot(d.x / 0.9, (d.y + 0.12) / 0.95)) : 0;
      let dark = 0;
      for (const m of marks) dark = Math.max(dark, 1 - smooth(m[3] * 0.7, m[3] * 1.15, angle(d, m)));
      dark = Math.min(dark, 1 - belly);
      return [1 - belly - dark, belly, dark, 0];
    },
  });
}

// A foot: a flat-bottomed pad whose front swells into three webbed toes, with a pale sole.
function footGeo(lo = false) {
  return blob({
    rx: 6, ry: 3.4, rz: 7.4, w: lo ? 12 : 28, h: lo ? 8 : 18,
    bumps: [[-0.68, 0, 0.74], [0, 0, 1], [0.68, 0, 0.74]].map(([x, y, z]) => ({ x, y, z, amp: 0.24, sigma: 0.2 })),
    shape: (p) => {
      p.z += 2.4;
      if (p.y < -2.5) p.y = -2.5 + (p.y + 2.5) * 0.2;
    },
    paint: (d) => {
      const sole = smooth(-0.45, -0.7, d.y);
      return [1 - sole, sole, 0, 0];
    },
  });
}

// ---- work clothes and tools ----

const cylP = (rt, rb, h, x, y, z, color, rx = 0, ry = 0, rz = 0, seg = 18) => (
  { g: new THREE.CylinderGeometry(rt, rb, h, seg), m: mat(x, y, z, 1, 1, 1, rx, ry, rz), color }
);

// Hats sit on the back of the head, behind the eyes, in head units (the head is 34 across).
// Each is built round its own base, which is then put in place by HAT_AT: towards the
// back of the head and tipped back, so the brim rises clear over the eye nubs.
const HAT_AT = {
  straw: mat(0, 12.6, -6.6, 1.08, 1.2, 1.08, -0.7),
  bucket: mat(0, 12.2, -7.2, 1.05, 1.2, 1.05, -0.7),
  hard: mat(0, 12, -7.2, 1.05, 1.15, 1.05, -0.7),
  top: mat(0, 12.4, -7.4, 1, 1.1, 1, -0.75),
  bonnet: mat(0, 12.2, -6.8, 1.05, 1.15, 1.05, -0.7),
  nurse: mat(0, 12.4, -6.6, 1.05, 1.15, 1.05, -0.7),
  leaf: mat(0, 12.2, -7.2, 1.05, 1.2, 1.05, -0.7),
  acorn: mat(0, 12, -7, 1.05, 1.15, 1.05, -0.7),
  feather: mat(0, 12.2, -7, 1.05, 1.15, 1.05, -0.7),
  sou: mat(0, 12.2, -7, 1.06, 1.18, 1.06, -0.7),
};
function hatGeo(kind) {
  const p = [];
  if (kind === 'straw') {
    // A bug catcher's sun hat: a wide straw brim and a red band.
    p.push(cylP(12, 12, 0.9, 0, 0.4, 0, 0xf3d68c, 0, 0, 0, 28));
    p.push(cylP(5.6, 7, 5.2, 0, 3, 0, 0xf6dc96, 0, 0, 0, 22));
    p.push(ball(5.6, 0, 5.6, 0, 1, 0.42, 1, { color: 0xf6dc96 }));
    p.push(cylP(7.15, 7.3, 1.7, 0, 1.7, 0, 0xe8574a, 0, 0, 0, 22));
  } else if (kind === 'bucket') {
    // A reed cutter's floppy green hat, with a cattail tucked in the band.
    p.push(cylP(7.2, 10.5, 2.6, 0, 0.6, 0, 0x5f9e57, 0, 0, 0, 24));
    p.push(cylP(5.8, 7.2, 5, 0, 4.2, 0, 0x6aad60, 0, 0, 0, 22));
    p.push(ball(5.8, 0, 6.6, 0, 1, 0.35, 1, { color: 0x6aad60 }));
    p.push(cylP(7, 7.25, 1.5, 0, 2.6, 0, 0x3f7a45, 0, 0, 0, 22));
    p.push(cylP(0.45, 0.45, 13, 5.6, 8, -1.5, 0x7aa34a, 0, 0, -0.42, 6));
    p.push(cylP(1.3, 1.3, 4.4, 8.4, 14, -1.5, 0x8a5d39, 0, 0, -0.42, 8));
  } else if (kind === 'top') {
    // The undertaker's tall black hat, with a purple band.
    p.push(cylP(9.5, 9.5, 0.9, 0, 0.4, 0, 0x2b2c36, 0, 0, 0, 26));
    p.push(cylP(5.8, 5.4, 11, 0, 6, 0, 0x34353f, 0, 0, 0, 22));
    p.push(cylP(5.6, 5.6, 2, 0, 1.9, 0, 0x8a5bc4, 0, 0, 0, 22));
  } else if (kind === 'bonnet') {
    // The nursery minder's soft blue sun bonnet, with a ribbon bow.
    p.push(cylP(9, 10.5, 1, 0, 0.6, 0, 0xbfe3ff, 0, 0, 0, 26));
    p.push(ball(7, 0, 1, 0, 1, 0.75, 1, { color: 0xd6eeff }));
    p.push(cylP(7.05, 7.05, 1.6, 0, 1.8, 0, 0xff8fb1, 0, 0, 0, 22));
    p.push(ball(2.2, 6.6, 2.6, -2.4, 1, 0.7, 1.4, { color: 0xff8fb1 }));
    p.push(ball(2.2, 6.6, 2.6, 2.4, 1, 0.7, 1.4, { color: 0xff8fb1 }));
  } else if (kind === 'nurse') {
    // The nurse's white cap, with a red cross on the front.
    p.push(cylP(7.4, 7.8, 1.4, 0, 0.7, 0, 0xffffff, 0, 0, 0, 24));
    p.push(cylP(7, 7.4, 5, 0, 3.6, 0, 0xfdfdfd, 0, 0, 0, 24));
    p.push(ball(7, 0, 6, 0, 1, 0.3, 1, { color: 0xffffff }));
    p.push({ g: new THREE.BoxGeometry(5.4, 1.8, 1), m: mat(0, 3.8, 7.2), color: 0xe8574a });
    p.push({ g: new THREE.BoxGeometry(1.8, 5, 1), m: mat(0, 3.8, 7.2), color: 0xe8574a });
  } else if (kind === 'leaf') {
    // The herbalist's hat: a broad green leaf with a sprig of flowers.
    p.push(cylP(11, 12, 0.9, 0, 0.5, 0, 0x6cb555, 0, 0, 0, 12));
    p.push(ball(6.4, 0, 1.2, 0, 1, 0.6, 1, { color: 0x58ad4c }));
    p.push(cylP(0.5, 0.5, 6, 4, 5.5, -1, 0x4f9d47, 0, 0, -0.3, 6));
    p.push(ball(1.7, 5, 8.6, -1, 1, 1, 1, { color: 0xb9a2ff }));
    p.push(ball(1.4, 3, 7.2, 0.6, 1, 1, 1, { color: 0xffffff }));
  } else if (kind === 'acorn') {
    // A guard's helmet: an acorn cup, scaly, with a little stalk on top.
    p.push(ball(7, 0, 0.6, 0, 1, 0.9, 1, { color: 0x9a6b3c, w: 20, h: 12 }));
    p.push(cylP(7.9, 7.9, 1.6, 0, 0.8, 0, 0x7d5430, 0, 0, 0, 24));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      p.push(ball(1.4, Math.sin(a) * 6, 3.2 + (i % 2) * 1.5, Math.cos(a) * 6, 1, 0.7, 1, { color: 0x86592f }));
    }
    p.push(cylP(0.8, 1.1, 3, 0, 7.6, 0, 0x5e3f22, 0, 0, 0.2, 6));
  } else if (kind === 'sou') {
    // A pond keeper's yellow sou'wester, longer at the back.
    p.push(ball(7, 0, 0.8, 0, 1, 0.92, 1, { color: 0xffce3d, w: 20, h: 12 }));
    p.push(cylP(9.2, 11, 1.4, 0, 0.7, -1.6, 0xffc22a, 0.08, 0, 0, 26));
    p.push({ g: new THREE.BoxGeometry(1.2, 1, 13), m: mat(0, 6.8, 0, 1, 1, 1), color: 0xffe07a });
  } else if (kind === 'feather') {
    // A lookout's cap, with a tall feather to be seen by.
    p.push(cylP(7.2, 7.8, 3.6, 0, 1.8, 0, 0x3f78c4, 0, 0, 0, 22));
    p.push(ball(7.2, 0, 3.4, 0, 1, 0.4, 1, { color: 0x4f8ad6 }));
    p.push(ball(2.2, 0, 13, -4, 0.6, 3.6, 1.2, { color: 0xffd84a }));
    p.push(cylP(0.35, 0.35, 14, 0, 9, -3.6, 0xf4f1e4, 0, 0, 0, 5));
  } else {
    // A builder's hard hat, bright orange with a ridge over the top.
    p.push(ball(6.6, 0, 0.6, 0, 1, 0.95, 1, { color: 0xffa531, w: 20, h: 12 }));
    p.push(cylP(7.8, 7.8, 0.9, 0, 0.6, 0.6, 0xff9a1f, 0, 0, 0, 24));
    p.push({ g: new THREE.BoxGeometry(1.7, 1.5, 13.4), m: mat(0, 6.7, 0.3, 1, 1, 1, 0.06), color: 0xffb94d });
  }
  const g = merge(p);
  g.applyMatrix4(HAT_AT[kind] ?? HAT_AT.hard);
  return g;
}

// Tools are held in the right hand. The handle runs on from the arm (local +y), and
// local +z is the side of the handle facing most nearly upwards.
function toolGeo(kind) {
  const p = [];
  const wood = 0xc79a5e;
  if (kind === 'net') {
    // A long handle, a hoop lying flat and a bag hanging under it.
    p.push(cylP(0.8, 0.8, 24, 0, 9, 0, wood, 0, 0, 0, 8));
    p.push({ g: new THREE.TorusGeometry(6.5, 0.7, 6, 22), m: mat(0, 27.5, 0), color: 0xf4f1e4 });
    p.push({ g: new THREE.ConeGeometry(6.2, 9, 14, 1, true), m: mat(0, 27.5, -4.5, 1, 1, 1, -Math.PI / 2), color: 0xdcefff });
  } else if (kind === 'sickle') {
    // A short grip and a curved blade hooking up and over.
    p.push(cylP(1.2, 1.2, 9, 0, 3.5, 0, wood, 0, 0, 0, 8));
    const blade = new THREE.TorusGeometry(6.5, 1, 6, 18, Math.PI * 1.1);
    p.push({ g: blade, m: mat(0, 8, 6.5, 0.45, 1, 1, 0, Math.PI / 2), color: 0xdfe6ee });
  } else if (kind === 'spear') {
    // A guard's reed spear with a flint point and a red tuft.
    p.push(cylP(0.8, 0.8, 40, 0, 14, 0, 0xc9b06a, 0, 0, 0, 7));
    p.push({ g: new THREE.ConeGeometry(2.2, 7, 6), m: mat(0, 37.5, 0), color: 0xd8d4c8 });
    p.push(ball(1.8, 0, 32.6, 0, 1, 0.8, 1, { color: 0xe8574a }));
  } else if (kind === 'bundle') {
    // Everything it owns, tied in a spotted cloth on the end of a stick.
    p.push(cylP(0.8, 0.8, 30, 0, 12, 0, wood, 0, 0, 0, 8));
    p.push(ball(6.5, 0, 26, -4.5, 1, 0.9, 1, { color: 0xe8574a }));
    p.push(ball(2, 0, 31.5, -2.5, 1, 1, 1, { color: 0xe8574a }));
    for (const [x, y, z] of [[4.5, 27, -2.5], [-4.2, 25, -2], [1, 22, -9.5], [-2, 30, -8]]) p.push(ball(1.5, x, y, z, 1, 1, 1, { color: 0xffffff }));
  } else {
    // A wooden mallet head on a stout handle.
    p.push(cylP(1, 1, 14, 0, 5, 0, wood, 0, 0, 0, 8));
    p.push({ g: new THREE.CylinderGeometry(2.6, 2.6, 8, 12), m: mat(0, 12.8, 0, 1, 1, 1, Math.PI / 2), color: 0xa0704a });
    p.push({ g: new THREE.CylinderGeometry(2.8, 2.8, 1, 12), m: mat(0, 12.8, -3.6, 1, 1, 1, Math.PI / 2), color: 0x7d5434 });
    p.push({ g: new THREE.CylinderGeometry(2.8, 2.8, 1, 12), m: mat(0, 12.8, 3.6, 1, 1, 1, Math.PI / 2), color: 0x7d5434 });
  }
  return merge(p);
}

// A thermometer poking out of the corner of a sick frog's mouth.
function thermoGeo(surf) {
  const at = surf(new THREE.Vector3(...unit(...front(6.5, SMILE_Y - 0.6))), new THREE.Vector3());
  const p = [];
  p.push(cylP(0.75, 0.75, 9, 0, 4.5, 0, 0xffffff, 0, 0, 0, 8));
  p.push(cylP(0.36, 0.36, 5.5, 0, 4.8, 0.5, 0xe8574a, 0, 0, 0, 6));
  p.push(ball(1.35, 0, 9.4, 0, 1, 1, 1, { color: 0xe8574a }));
  const g = merge(p);
  // Sticking out forwards, up and to one side.
  g.applyMatrix4(mat(at.x, at.y, at.z, 1, 1, 1, 1.15, 0, -0.5));
  return g;
}

let shared = null;
export function getShared() {
  if (shared) return shared;
  const std = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });
  const flush = (m, by = -2) => { m.polygonOffset = true; m.polygonOffsetFactor = by; m.polygonOffsetUnits = by; return m; };
  const heads = { plain: headGeo('plain'), spots: headGeo('spots'), freckles: headGeo('freckles') };
  const surf = heads.plain.userData.surf;
  // Each eye comes in three shapes: open, half-closed (dizzy) and shut (blinking).
  const eyes = EYE_SPOT.map((dir) => {
    const origin = surf(new THREE.Vector3(...dir), new THREE.Vector3());
    return { origin, open: eyeGeo(surf, dir, 1, origin), half: eyeGeo(surf, dir, 0.5, origin), shut: eyeGeo(surf, dir, 0.1, origin), dead: crossEyeGeo(surf, dir, origin) };
  });
  shared = {
    heads, eyes,
    tongue: tongueGeo(surf),
    face: faceGeo(surf),
    bodies: { plain: bodyGeo(), spots: bodyGeo(BACK_SPOTS) },
    foot: footGeo(),
    ball: new THREE.SphereGeometry(1, 18, 14),
    // Plainer shapes for when the frogs are small on the screen: nobody can see the difference.
    lo: {
      heads: { plain: headGeo('plain', true), spots: headGeo('spots', true), freckles: headGeo('freckles', true) },
      bodies: { plain: bodyGeo([], true), spots: bodyGeo(BACK_SPOTS, true) },
      foot: footGeo(true),
      ball: new THREE.SphereGeometry(1, 9, 7),
      face: faceGeo(surf, true),
      eyes: EYE_SPOT.map((dir, k) => { const o = eyes[k].origin; return { open: eyeGeo(surf, dir, 1, o, true), half: eyeGeo(surf, dir, 0.5, o, true), shut: eyeGeo(surf, dir, 0.1, o, true), dead: eyes[k].dead }; }),
    },
    // Head, body and feet are painted with each frog's own colours, so they share one glossy finish.
    painted: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 }),
    // Markings sit a hair above the skin; this stops the two flickering against each other.
    black: flush(std(0x1a1d24, 0.1)),
    white: flush(new THREE.MeshBasicMaterial({ color: 0xffffff }), -6),
    mouthMat: flush(std(0x4a2f3a, 0.45)),
    tongueMat: std(0xff7d95, 0.32),
    hats: { straw: hatGeo('straw'), bucket: hatGeo('bucket'), hard: hatGeo('hard'), top: hatGeo('top'), bonnet: hatGeo('bonnet'), nurse: hatGeo('nurse'), leaf: hatGeo('leaf'), acorn: hatGeo('acorn'), feather: hatGeo('feather'), sou: hatGeo('sou') },
    thermo: thermoGeo(surf),
    pinkEye: flush(std(0xe0607a, 0.1)),
    tools: { net: toolGeo('net'), sickle: toolGeo('sickle'), hammer: toolGeo('hammer'), bundle: toolGeo('bundle'), spear: toolGeo('spear') },
    kit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }),
  };
  return shared;
}

// ---- small vector helpers on plain arrays ----
const V = () => new Float64Array(3);
const set = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; };
const sub = (o, a, b) => set(o, a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add = (o, a, b, k = 1) => set(o, a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k);
const mid = (o, a, b) => set(o, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (o, a, b) => set(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
const norm = (o) => {
  const l = Math.hypot(o[0], o[1], o[2]);
  if (l > 1e-9) { o[0] /= l; o[1] /= l; o[2] /= l; }
  return l;
};
// Removes from `o` any part that points along the unit vector `a`, then makes it one unit long.
const square = (o, a) => { add(o, o, a, -dot(o, a)); return norm(o); };

// Fills a piece's matrix: where it is, its three axes, and how much to scale each.
function place(o, p, x, y, z, sx, sy, sz) {
  const e = o.matrix.elements;
  e[0] = x[0] * sx; e[1] = x[1] * sx; e[2] = x[2] * sx; e[3] = 0;
  e[4] = y[0] * sy; e[5] = y[1] * sy; e[6] = y[2] * sy; e[7] = 0;
  e[8] = z[0] * sz; e[9] = z[1] * sz; e[10] = z[2] * sz; e[11] = 0;
  e[12] = p[0]; e[13] = p[1]; e[14] = p[2]; e[15] = 1;
  o.matrixWorldNeedsUpdate = true;
}

// Scratch space, reused every frame.
const pts = Array.from({ length: 9 }, V), vel = Array.from({ length: 9 }, V);
const smid = V(), hmid = V(), up = V(), across = V(), fwd = V(), centre = V(), bodyVel = V();
const SKY = set(V(), 0, 1, 0);
const hUp = V(), hAcross = V(), hFwd = V(), tUp = V(), tFwd = V();
const start = V(), ctrl = V(), bow = V(), lag = V(), leg = V(), fy = V(), fz = V(), fx = V(), tmp = V();

export class FrogView {
  constructor(f, parent) {
    const S = getShared();
    const hsl = ([h, s, l]) => new THREE.Color().setHSL((((h % 360) + 360) % 360) / 360, s / 100, l / 100);
    const c = colours(f);
    // An elder's colours fade a little.
    // A sick frog goes pale and a little green about the gills.
    const fade = f.stage === 'elder' ? ([h, sat, l]) => [h, sat * 0.6, l + (88 - l) * 0.3] : (x) => x;
    const age = f.ill && !f.dead ? (x) => { const [h, sat, l] = fade(x); return [h + (95 - h) * 0.12, sat * 0.5, l + (90 - l) * 0.4]; } : fade;
    const skinC = hsl(age(c.skin));
    const palette = [skinC, hsl(age(c.belly)), hsl(age(c.mark)), new THREE.Color(0xff93a2)];
    // Rare frogs have a finish of their own: gold that shines, or glass you can see into.
    const finish = f.rare === 'golden' ? { roughness: 0.16, metalness: 0.6 } : f.rare === 'glass' ? { roughness: 0.04, transparent: true, opacity: 0.58 } : { roughness: 0.25 };
    const painted = f.rare === 'golden' || f.rare === 'glass' ? new THREE.MeshStandardMaterial({ vertexColors: true, ...finish }) : S.painted;
    // Nearly every frog is drawn along with all the others (see crowd.js), and this model only
    // works out where its parts go. A rare one, with a finish of its own, is drawn by itself.
    this.crowd = !f.rare;
    this.palette = palette;
    this.look = 'open';
    const skin = this.crowd ? null : new THREE.MeshStandardMaterial({ color: skinC, ...finish });
    this.own = { painted: painted === S.painted ? null : painted, skin, geos: [] };
    this.group = new THREE.Group();
    const fixed = (o) => { o.matrixAutoUpdate = false; this.group.add(o); return o; };

    this.head = fixed(new THREE.Group());
    const tint = (g) => { if (this.crowd) return g; const t = tinted(g, palette); this.own.geos.push(t); return t; };
    this.headMesh = new THREE.Mesh(tint(S.heads[f.pattern] ?? S.heads.plain), painted);
    this.head.add(this.headMesh);
    this.tint = tint;
    this.pattern = f.pattern;
    this.lo = false;
    this.head.add(new THREE.Mesh(S.face, S.mouthMat));
    this.eyes = S.eyes.map((eye) => {
      const holder = new THREE.Group();
      holder.position.copy(eye.origin);
      const shapes = {};
      for (const k of ['open', 'half', 'shut', 'dead']) {
        shapes[k] = new THREE.Mesh(eye[k], [f.rare === 'albino' ? S.pinkEye : S.black, S.white]);
        holder.add(shapes[k]);
      }
      this.head.add(holder);
      return { holder, ...shapes };
    });
    // A tongue poked out in surprise, and a throat that puffs out for a croak.
    this.tongue = new THREE.Mesh(S.tongue, S.tongueMat);
    this.tongue.position.copy(S.tongue.userData.root);
    this.tongueAxis = S.tongue.userData.normal;
    this.tongueOut = 0;
    this.lick = 0;
    this.head.add(this.tongue);
    // A hat for the frog's job, and the tool it holds while working.
    this.hat = new THREE.Mesh(S.hats.straw, S.kit);
    this.hat.visible = false;
    this.head.add(this.hat);
    this.tool = fixed(new THREE.Mesh(S.tools.net, S.kit));
    this.tool.visible = false;
    this.thermo = new THREE.Mesh(S.thermo, S.kit);
    this.thermo.visible = false;
    this.head.add(this.thermo);
    this.dress = { hat: null, tool: null };
    this.own.sac = this.crowd ? null : new THREE.MeshStandardMaterial({ color: palette[1], roughness: 0.25 });
    this.sac = new THREE.Mesh(S.ball, this.own.sac);
    this.sac.position.set(0, -9.5, 8.2);
    this.head.add(this.sac);

    this.body = fixed(new THREE.Mesh(tint(S.bodies[f.pattern] ?? S.bodies.plain), painted));
    const footGeo = tint(S.foot);
    const limb = () => (this.crowd ? new Limb() : new Tube(skin));
    this.arms = [limb(), limb()];
    this.legs = [limb(), limb()];
    if (!this.crowd) for (const t of [...this.arms, ...this.legs]) this.group.add(t.mesh);
    this.hands = [fixed(new THREE.Mesh(S.ball, skin)), fixed(new THREE.Mesh(S.ball, skin))];
    this.feet = [fixed(new THREE.Mesh(footGeo, painted)), fixed(new THREE.Mesh(footGeo, painted))];
    if (!this.crowd) parent.add(this.group);

    // The middle of the body and the top of the head, in meadow coordinates.
    this.cx = f.x; this.cy = f.y; this.cz = 0;
    this.topX = f.x; this.topY = f.y; this.topZ = 0;
  }

  // Takes the model out of the scene and frees what was made for this frog alone.
  // Plain shapes when far away, fine ones close up. The plain ones are made the first time.
  setDetail(lo) {
    if (lo === this.lo || this.crowd) return;
    this.lo = lo;
    const S = getShared();
    if (!this.geo) this.geo = { hi: { head: this.headMesh.geometry, body: this.body.geometry, foot: this.feet[0].geometry, ball: S.ball } };
    if (lo && !this.geo.lo) {
      this.geo.lo = {
        head: this.tint(S.lo.heads[this.pattern] ?? S.lo.heads.plain),
        body: this.tint(S.lo.bodies[this.pattern] ?? S.lo.bodies.plain),
        foot: this.tint(S.lo.foot),
        ball: S.lo.ball,
      };
    }
    const g = lo ? this.geo.lo : this.geo.hi;
    this.headMesh.geometry = g.head;
    this.body.geometry = g.body;
    for (const m of this.feet) m.geometry = g.foot;
    for (const m of this.hands) m.geometry = g.ball;
    this.sac.geometry = g.ball;
  }

  dispose(parent) {
    if (this.crowd) return; // everything it uses is shared
    parent.remove(this.group);
    for (const g of this.own.geos) g.dispose();
    this.own.skin.dispose();
    this.own.sac.dispose();
    if (this.own.painted) this.own.painted.dispose();
    for (const t of [...this.arms, ...this.legs]) t.mesh.geometry.dispose();
  }

  // What it wears and holds: { hat: 'straw' | 'bucket' | 'hard' | null, tool: 'net' | 'sickle' | 'hammer' | null }.
  dressUp(hat, tool, thermo = false) {
    const S = getShared();
    this.thermo.visible = thermo;
    if (hat !== this.dress.hat) {
      this.dress.hat = hat;
      this.hat.visible = !!hat;
      if (hat) this.hat.geometry = S.hats[hat];
    }
    if (tool !== this.dress.tool) {
      this.dress.tool = tool;
      this.tool.visible = !!tool;
      if (tool) this.tool.geometry = S.tools[tool];
    }
  }

  update(f) {
    const p = f.rag.pos, v = f.rag.vel, s = f.size * UNIT;
    // Meadow (x, y, z-up) becomes scene (x, y-up, z).
    for (let i = 0; i < 9; i++) {
      set(pts[i], p[i * 3], p[i * 3 + 2], p[i * 3 + 1]);
      set(vel[i], v[i * 3], v[i * 3 + 2], v[i * 3 + 1]);
    }
    mid(smid, pts[SHL], pts[SHR]);
    mid(hmid, pts[HIPL], pts[HIPR]);

    // The body is a jelly bean running from the hips up into the head, so it
    // stretches thin when pulled and bulges when squashed.
    sub(up, pts[HEAD], hmid);
    const tall = norm(up);
    sub(across, pts[SHR], pts[SHL]);
    square(across, up);
    cross(fwd, across, up);
    const half = Math.max(7 * s, (tall - 2.5 * s) / 2);
    const wide = Math.min(1.32, Math.max(0.74, Math.sqrt((BODY_HALF * s) / half)));
    add(centre, hmid, up, half - 5.5 * s);
    const bw = 12 * s * wide, bd = 10.5 * s * wide;
    place(this.body, centre, across, up, fwd, bw, half, bd);
    set(bodyVel, 0, 0, 0);
    for (let i = SHL; i <= HIPR; i++) add(bodyVel, bodyVel, vel[i], 0.25);

    // The head sits on its own point and leans the way the neck does.
    sub(hUp, pts[HEAD], smid);
    norm(hUp);
    set(hAcross, across[0], across[1], across[2]);
    square(hAcross, hUp);
    cross(hFwd, hAcross, hUp);
    const ct = Math.cos(HEAD_TILT), st = Math.sin(HEAD_TILT);
    add(tUp, set(tmp, hUp[0] * ct, hUp[1] * ct, hUp[2] * ct), hFwd, -st);
    add(tFwd, set(tmp, hFwd[0] * ct, hFwd[1] * ct, hFwd[2] * ct), hUp, st);
    const hw = s * (1 + f.sq * 0.28), hh = s * (1 - f.sq * 0.42);
    place(this.head, pts[HEAD], hAcross, tUp, tFwd, hw, hh, hw);

    for (let k = 0; k < 2; k++) {
      const side = k ? 1 : -1;

      // Arm: rooted on the body's shoulder, bowing outwards when it is slack.
      const hand = pts[HANDL + k];
      add(start, centre, across, side * 0.66 * bw);
      add(start, start, up, 0.4 * half);
      add(bow, set(tmp, 0, 0, 0), across, side * 0.8);
      add(bow, bow, up, -0.3);
      add(bow, bow, fwd, -0.3);
      this.noodle(this.arms[k], start, hand, ARM * s, bow, vel[HANDL + k], 4.9 * s, 4.5 * s, fwd);
      const end = this.arms[k].end;
      cross(fx, fwd, end);
      if (norm(fx) < 0.05) { cross(fx, up, end); norm(fx); }
      cross(fz, fx, end);
      place(this.hands[k], hand, fx, end, fz, 5.7 * s, 5.9 * s, 5.3 * s);
      // The tool is gripped in the right fist, carrying on the line of the arm.
      if (k === 1 && this.tool.visible) {
        cross(fx, end, SKY);
        if (norm(fx) < 0.1) { set(fx, across[0], across[1], across[2]); }
        cross(fz, fx, end);
        place(this.tool, hand, fx, end, fz, 1.35 * s, 1.35 * s, 1.35 * s);
      }

      // Leg: rooted under the body, with the knee bowing out and forwards.
      const foot = pts[FOOTL + k];
      add(start, centre, across, side * 0.46 * bw);
      add(start, start, up, -0.56 * half);
      add(bow, set(tmp, 0, 0, 0), across, side * 0.75);
      add(bow, bow, fwd, 0.65);
      this.noodle(this.legs[k], start, foot, LEG * s, bow, vel[FOOTL + k], 4.7 * s, 4.1 * s, across, 0.3);

      // A foot lies flat when the leg hangs below the body, and shows its sole when the leg sticks out in front.
      sub(leg, foot, start);
      norm(leg);
      const w = Math.min(1, Math.max(0, -dot(leg, up) * 1.3));
      set(fy, -leg[0] + (up[0] + leg[0]) * w, -leg[1] + (up[1] + leg[1]) * w, -leg[2] + (up[2] + leg[2]) * w);
      norm(fy);
      add(fz, fwd, up, 0.6);
      if (square(fz, fy) < 0.05) { set(fz, up[0], up[1], up[2]); square(fz, fy); }
      cross(fx, fy, fz);
      place(this.feet[k], foot, fx, fy, fz, s, s, s);
    }

    // The face.
    const surprised = !f.dead && (f.state === 'held' || f.state === 'air');
    const sleeping = (f.state === 'act' && f.act && f.act.type === 'sleep') || (f.state === 'pad' && f.padNap);
    const look = f.dead ? 'dead' : f.blink < 0 || sleeping ? 'shut' : f.state === 'dizzy' ? 'half' : 'open';
    this.look = look;
    for (const eye of this.eyes) {
      eye.dead.visible = look === 'dead';
      eye.open.visible = look === 'open';
      eye.half.visible = look === 'half';
      eye.shut.visible = look === 'shut';
      eye.holder.scale.setScalar(surprised ? 1.1 : 1);
    }
    // The tongue pops out in surprise, and flicks out now and then while eating.
    const eating = f.state === 'act' && f.act && f.act.type === 'eat';
    this.lick = (this.lick + 1 / 60) % 0.9;
    const want = surprised ? 1 : eating && this.lick < 0.25 ? 0.85 : 0;
    this.tongueOut += (want - this.tongueOut) * (want > this.tongueOut ? 0.45 : 0.3);
    this.tongue.visible = this.tongueOut > 0.04;
    if (this.tongue.visible) {
      this.tongue.scale.setScalar(this.tongueOut);
      // A little wag from side to side.
      this.tongue.quaternion.setFromAxisAngle(this.tongueAxis, Math.sin(performance.now() / 95 + f.id) * 0.18 * this.tongueOut);
    }
    const croak = f.croakT > 0 ? Math.sin(Math.PI * Math.min(1, f.croakT / 0.75)) : 0;
    this.sac.visible = croak > 0.02;
    if (this.sac.visible) this.sac.scale.setScalar(2 + croak * 5.5);

    this.cx = centre[0]; this.cy = centre[2]; this.cz = centre[1];
    this.topX = pts[HEAD][0] + tUp[0] * 19 * s; this.topY = pts[HEAD][2] + tUp[2] * 19 * s; this.topZ = pts[HEAD][1] + tUp[1] * 19 * s;
  }

  // Bends a limb from its root to its end. A limb with slack in it bows out to the
  // side, and a fast-moving end drags the middle along behind it.
  noodle(tube, from, to, length, bowDir, endVel, r0, r1, ref, endCap = 1) {
    sub(tmp, to, from);
    const d = Math.hypot(tmp[0], tmp[1], tmp[2]);
    const slack = Math.max(0, length - d);
    const out = Math.min(length * 0.55, 2 * Math.sqrt((3 * d * slack) / 8));
    norm(bowDir);
    mid(ctrl, from, to);
    add(ctrl, ctrl, bowDir, out);
    sub(lag, endVel, bodyVel);
    const speed = Math.hypot(lag[0], lag[1], lag[2]);
    const pull = Math.min(length * 0.45, speed * 0.016);
    if (speed > 1) add(ctrl, ctrl, lag, -pull / speed);
    tube.bend(from, ctrl, to, r0, r1, ref, endCap);
  }
}
