// Boss skins. Every boss is the one stuffed-frog model (models/boss.glb), painted here in code: tie-dye,
// swirls, spots, stripes, suits and onesies. Each pixel of the texture is painted by where it sits on
// the 3D frog (so a stripe goes round the body, not across the jumbled texture) and by which body part
// it is on, then shaded by the model's own fur so it still looks plush.
// To add a frog: add an entry to SKINS. paint(p) gets a point on the frog and returns its colour.
import * as THREE from 'three';
import { frogModel, findEye, bandagePaint } from './frogs.js';

// ---- colours and noise
const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const fract = x => x - Math.floor(x);
function hash(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = hash(X, Y, Z), b = hash(X + 1, Y, Z), c = hash(X, Y + 1, Z), d = hash(X + 1, Y + 1, Z);
  const e = hash(X, Y, Z + 1), f = hash(X + 1, Y, Z + 1), g = hash(X, Y + 1, Z + 1), h = hash(X + 1, Y + 1, Z + 1);
  const ab = a + (b - a) * u, cd = c + (d - c) * u, ef = e + (f - e) * u, gh = g + (h - g) * u;
  const l1 = ab + (cd - ab) * v, l2 = ef + (gh - ef) * v;
  return l1 + (l2 - l1) * w;
}
const fbm = (x, y, z) => noise(x, y, z) * 0.6 + noise(x * 2.1 + 5.2, y * 2.1, z * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 3.1, z * 4.3) * 0.1;
// t in 0..1 round a loop of colours, blending softly from one to the next
function cycle(t, cols, soft = 0.3) {
  const n = cols.length, f = fract(t) * n, i = Math.floor(f), k = f - i;
  return lerp3(cols[i], cols[(i + 1) % n], sstep(1 - soft, 1, k));
}

// ---- patterns (whole-body)
const plain = c => () => c;
const tiedye = (cols, scale = 2.4, soft = 0.55) => p => cycle(fbm(p.x * scale + 3, p.y * scale, p.z * scale) * 2.3 + p.y * 0.6, cols, soft);
const swirl = (base, band, scale = 1) => p => {
  const v = Math.sin(p.y * 15 * scale + fbm(p.x * 2.6, p.y * 2.6, p.z * 2.6) * 10 + p.ang * 2);
  const edge = sstep(0.05, 0.3, v) - sstep(0.55, 0.8, v) * 0.35;
  return lerp3(base, band, edge);
};
// round spots of many colours: one possible spot per cell, kept clear of the cell's sides so only
// the cell a point is in needs checking
const spots = (base, cols, cell = 0.075, rad = 0.021) => p => {
  const X = Math.floor(p.x / cell), Y = Math.floor(p.y / cell), Z = Math.floor(p.z / cell);
  if (hash(X, Y, Z + 7) < 0.25) return base;
  const m = rad / cell, c = [X + m + hash(X, Y, Z) * (1 - 2 * m), Y + m + hash(X + 3, Y, Z) * (1 - 2 * m), Z + m + hash(X, Y + 5, Z) * (1 - 2 * m)];
  const d = Math.hypot(p.x / cell - c[0], p.y / cell - c[1], p.z / cell - c[2]) * cell;
  return lerp3(base, cols[Math.floor(hash(X + 9, Y, Z) * cols.length)], 1 - sstep(rad * 0.75, rad, d));
};
const RAINBOW = [0xff4b4b, 0xff9a3c, 0xffe14d, 0x5fd35a, 0x3fa7ff, 0x9a5cff].map(hex);
const rainbow = p => cycle(p.y * 3.2 + Math.sin(p.ang * 2 + p.y * 9) * 0.05 + 0.1, RAINBOW, 0.22);
const sparkle = (pat, k = 0.012) => p => { const s = hash(Math.floor(p.x * 260), Math.floor(p.y * 260), Math.floor(p.z * 260)); return s < k ? [1, 1, 1] : pat(p); };
const gingham = (a, b, size = 0.045) => p => {
  const u = fract((p.x + p.z * 0.6) / size) < 0.5, v = fract(p.y / size) < 0.5;
  return u && v ? b : u || v ? lerp3(a, b, 0.5) : a;
};

// ---- where clothes go (model units: the frog is 1.1 tall, feet on y = 0, facing +Z)
const isArm = p => p.part === 'armL' || p.part === 'armR';
const isLeg = p => p.part === 'legL' || p.part === 'legR';
const front = p => p.nz > 0.2 && p.z > -0.02;
const sleeve = (p, len) => isArm(p) && p.armT < len;
const trousers = (p, bottom = 0.13) => isLeg(p) && p.y > bottom;
// layers: each returns a colour or null to show what is underneath
const outfit = (skin, ...layers) => p => { for (const l of layers) { const c = l(p); if (c) return c; } return skin(p); };

function tieShape(p, top = 0.555) {
  if (p.part !== 'torso' || !front(p) || p.y > top || p.y < 0.28) return false;
  const half = p.y > top - 0.035 ? 0.03 : 0.02 + (top - p.y) * 0.05;
  return Math.abs(p.x) < Math.min(half, (p.y - 0.28) * 0.9);
}
const suit = (jacket, shirt, tie) => p => {
  if (p.part === 'torso') {
    if (tieShape(p)) return tie;
    const dx = Math.abs(p.x);
    if (front(p) && p.y > 0.33 && dx < (p.y - 0.33) * 0.62) return shirt;
    if (front(p) && p.y > 0.33 && dx < (p.y - 0.33) * 0.62 + 0.02) return lerp3(jacket, [1, 1, 1], 0.12);   // lapels
    if (front(p) && dx < 0.014 && (Math.abs(p.y - 0.3) < 0.012 || Math.abs(p.y - 0.24) < 0.012)) return hex(0x10162e);   // buttons
    return jacket;
  }
  if (sleeve(p, 0.74)) return jacket;
  if (sleeve(p, 0.79)) return shirt;
  if (trousers(p)) return jacket;
  return null;
};
const tieOnly = tie => p => tieShape(p, 0.565) ? tie : null;
// a shopkeeper's striped apron: a bib up to the chest, a pocket, a hem
const apron = (a, b, hem) => p => {
  if (p.part !== 'torso' || !front(p) || p.y < 0.1 || p.y > 0.46) return null;
  const ax = Math.abs(p.x), half = p.y > 0.34 ? 0.1 : 0.17;
  if (ax > half) return p.y > 0.34 && p.y < 0.36 && ax < 0.19 ? hem : null;   // the ties round the back
  if (ax > half - 0.014 || p.y < 0.115 || p.y > 0.445) return hem;
  if (ax < 0.075 && Math.abs(p.y - 0.21) < 0.045) return Math.abs(p.y - 0.21) > 0.033 || ax > 0.063 ? hem : a;   // pocket
  return fract(p.x / 0.05 + 0.25) < 0.5 ? a : b;
};
const onesie = (cloth, bone, heart) => p => {
  const ax = Math.abs(p.x);
  if (p.part === 'torso') {
    if (front(p)) {
      if (Math.hypot((p.x - 0.065) / 1.1, p.y - 0.47 + Math.abs(p.x - 0.065) * 0.5) < 0.022) return heart;
      if (ax < 0.013 && p.y > 0.25 && p.y < 0.53) return bone;                                       // spine
      const ry = p.y + ax * ax * 3;                                                                  // ribs curve down to the sides
      if (ry > 0.35 && ry < 0.53 && ax > 0.022 && ax < 0.14 && fract((ry - 0.35) / 0.045) < 0.45) return bone;
      if (p.y > 0.2 && p.y < 0.28 && Math.hypot(p.x / 1.8, p.y - 0.245) < 0.05 && ax > 0.015) return bone;   // hips
      if (p.y > 0.53 && ax > 0.04 && ax < 0.16 && Math.abs(p.y - 0.545 - ax * 0.05) < 0.01) return bone;     // collar bones
    }
    return cloth;
  }
  if (isArm(p) && p.armT < 0.86) {
    if (p.nz > 0.1 && p.armT > 0.12 && p.armT < 0.8 && Math.abs(p.y - p.armY) < (p.armT < 0.2 || p.armT > 0.72 ? 0.028 : 0.014)) return bone;
    return cloth;
  }
  if (trousers(p, 0.075)) {
    if (front(p) && p.y > 0.09 && p.y < 0.2 && Math.abs(Math.abs(p.x) - 0.16) < (p.y < 0.11 || p.y > 0.18 ? 0.028 : 0.014)) return bone;
    return cloth;
  }
  return null;
};
const tunic = (red, gold, white, navy) => p => {
  if (p.part === 'torso') {
    const ax = Math.abs(p.x);
    if (p.y > 0.53) return navy;
    if (Math.abs(p.y - 0.27) < 0.016) return front(p) && ax < 0.035 ? gold : white;
    if (front(p) && [0.31, 0.37, 0.43, 0.49].some(y => Math.hypot(p.x, p.y - y) < 0.014)) return gold;
    if (front(p) && Math.abs(ax - 0.02) < 0.004 && p.y > 0.29) return lerp3(red, [0, 0, 0], 0.25);
    return red;
  }
  if (sleeve(p, 0.68)) return red;
  if (sleeve(p, 0.78)) return navy;
  return null;
};
const tshirt = (white, sleeveLen, ...marks) => p => {
  if (p.part === 'torso') { for (const m of marks) { const c = m(p); if (c) return c; } return white; }
  if (sleeve(p, sleeveLen)) return white;
  return null;
};
const mistleToad = p => {
  if (!front(p)) return null;
  if (Math.hypot(p.x, p.y - 0.38) < 0.055) return Math.hypot(Math.abs(p.x) - 0.022, p.y - 0.405) < 0.012 ? hex(0x1d3b2a) : hex(0x7fcf7a);
  if (p.y > 0.455 && p.y < 0.49 && Math.abs(p.x) < 0.12 && fract(p.x * 55) < 0.55) return hex(0xd62839);
  return null;
};
const icing = white => p => {
  if (isArm(p) && Math.abs(p.armT - 0.7 - 0.02 * Math.sin(p.y * 160)) < 0.02) return white;
  if (isLeg(p) && Math.abs(p.y - 0.14 - 0.01 * Math.sin(p.ang * 14)) < 0.009) return white;
  if (p.part === 'torso' && front(p)) {
    for (const y of [0.44, 0.33]) {
      const dx = p.x, dy = p.y - y, d = Math.hypot(dx, dy);
      if (d < 0.04) return d > 0.033 ? white : Math.floor((Math.atan2(dy, dx) + d * 60) / (Math.PI / 4)) % 2 ? hex(0xe2283b) : white;
    }
  }
  return null;
};

// a zombie: mottled grey-green skin with a stitched scar across the forehead and a stitched-on patch,
// in Friggle's suit gone to rags (faded, torn at the cuffs and hems)
const zombie = p => {
  const n = fbm(p.x * 7, p.y * 7, p.z * 7), base = lerp3(hex(0x7f9a74), hex(0x9cb08a), sstep(0.35, 0.65, n));
  const blot = noise(p.x * 13 + 4, p.y * 13, p.z * 13) > 0.72 ? lerp3(base, hex(0x5f7a5a), 0.6) : base;
  if (p.part === 'head' && front(p)) {   // the scar: a line across the forehead with little stitches across it
    const sy = 0.98 + Math.sin(p.x * 18) * 0.008, d = Math.abs(p.y - sy);
    if (Math.abs(p.x) < 0.17 && (d < 0.004 || (d < 0.022 && fract(p.x / 0.035) < 0.22))) return hex(0x2f2a33);
  }
  return blot;
};
const rags = (jacket, shirt, tie) => p => {
  const tear = noise(p.x * 40, p.y * 40, p.z * 40);
  if (p.part === 'torso') {
    if (tieShape(p)) return tie;
    const dx = Math.abs(p.x);
    if (front(p) && p.y > 0.33 && dx < (p.y - 0.33) * 0.62) return shirt;
    if (front(p) && Math.abs(p.x + 0.09) < 0.045 && Math.abs(p.y - 0.2) < 0.04) {   // a patch sewn on, a different cloth
      if (Math.abs(p.x + 0.09) > 0.038 || Math.abs(p.y - 0.2) > 0.033) return fract((p.x + p.y) / 0.012) < 0.5 ? hex(0x2f2a33) : hex(0x8a6f4f);
      return gingham(hex(0x8a6f4f), hex(0x6f553a), 0.02)(p);
    }
    if (p.y < 0.14 + tear * 0.06) return null;   // the jacket's hem, torn
    return jacket;
  }
  if (isArm(p)) return p.armT < 0.55 + tear * 0.15 ? jacket : null;   // the sleeves, torn off short
  if (isLeg(p)) return p.y > 0.16 + tear * 0.07 ? jacket : null;      // ragged trouser legs
  return null;
};

const C = {
  spring: hex(0x86cc5c), navy: hex(0x23305e), white: hex(0xf4f1ea), red: hex(0xd62839), grey: hex(0x8d929c),
};
export const SKINS = {
  friggle: { paint: outfit(plain(C.spring), suit(C.navy, C.white, C.red)) },
  biggle: { paint: plain(C.spring) },
  jiggle: { paint: plain(C.spring) },   // Jiggle Jaggle: Friggle, but giant, and no suit
  tiggle: { paint: outfit(plain(C.spring), tieOnly(C.grey)) },
  fraggle: { paint: outfit(plain(hex(0x3e4a3f)), onesie(hex(0x141417), hex(0xf2f2ee), hex(0xd8203a))), eyes: [1, 0.12, 0.16], cheeks: 'skin' },
  gecko: { paint: tiedye([0x8f7cf0, 0x7fd8e8, 0xb9a3ff, 0x9ff0d0, 0x6f9cf2].map(hex), 2.2) },
  cino: { paint: swirl(hex(0xfff1dc), hex(0xd8892e)) },
  chriggle: { paint: outfit(spots(hex(0x2f6b66), [0xff8fb8, 0xffe066, 0xb9a3ff, 0xff5252, 0x8fd9ff, 0xffffff].map(hex)), tshirt(C.white, 0.3, mistleToad)) },
  princess: { paint: outfit(plain(hex(0xf59ac4)), p => (p.part === 'torso' || sleeve(p, 0.22)) ? gingham(hex(0xffffff), hex(0xf37fb0))(p) : null) },
  tilly: { paint: plain(hex(0x3cc2b4)) },
  // mermiggle: no skin, he keeps the colours his own model was made with (models/merm.glb)
  fig: { paint: rainbow },
  glitter: { paint: outfit(sparkle(tiedye([0xffb3d9, 0xfff0a8, 0xa8e6ff, 0xc9b6ff, 0xb5f5d0].map(hex), 2.8), 0.015), tshirt(hex(0x2a9d9a), 0.28)) },
  rhubarb: { paint: outfit(tiedye([0xff4fa0, 0xff9cd0, 0xe0218a, 0xffd1e8].map(hex), 2.6), tunic(hex(0xd11f2f), hex(0xf2c230), hex(0xf7f7f2), hex(0x1d2340))) },
  zombiggle: { paint: outfit(zombie, rags(hex(0x4f5670), hex(0xd6cfb8), hex(0x9a3a3f))), cheeks: [0.62, 0.72, 0.55], bandage: 1.45 },   // Zombiggle Zombaggle: Friggle, back from the dead
  pip: { paint: outfit(plain(hex(0x9d78ee)), tieOnly(hex(0xffc93d)), apron(hex(0xfff6e8), hex(0xc9b2ff), hex(0xffc93d))) },   // the shopkeeper: not a boss, a friend
  peppermint: { paint: outfit(plain(hex(0xb8692e)), icing(hex(0xfffaf2))), cheeks: [0.85, 0.12, 0.12] },
};

// ---- painting
export const maps = {};   // (exported for checking coverage)
// for each texel of the model's texture: the point on the frog it covers, its normal and body part
function texelMap(kind, geo, J) {
  if (maps[kind]) return maps[kind];
  const M = frogModel(kind), W = M.pixels.width, H = M.pixels.height;
  const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, idx = geo.index, parts = geo.userData.parts;
  const NAMES = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'];
  const P = new Float32Array(W * H * 3), N = new Float32Array(W * H * 3), part = new Int8Array(W * H).fill(-1);
  const U = [0, 0, 0], V = [0, 0, 0];
  for (let t = 0; t < idx.count; t += 3) {
    const vi = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
    for (let k = 0; k < 3; k++) { U[k] = uv.getX(vi[k]) * W - 0.5; V[k] = uv.getY(vi[k]) * H - 0.5; }
    const den = (V[1] - V[2]) * (U[0] - U[2]) + (U[2] - U[1]) * (V[0] - V[2]);
    if (Math.abs(den) < 1e-9) continue;
    const named = parts[vi[0]] ?? parts[vi[1]] ?? parts[vi[2]];
    let pl = NAMES.indexOf(named);
    if (pl < 0) {   // not reached when the rig labelled the parts: guess from where it is
      const x = Math.abs(pos.getX(vi[0])), y = pos.getY(vi[0]);
      pl = y > J.neck[1] + 0.02 ? 0 : y < J.hip[1] - 0.02 ? (pos.getX(vi[0]) < 0 ? 4 : 5) : x > J.shoulder[0] + 0.03 ? (pos.getX(vi[0]) < 0 ? 2 : 3) : 1;
    }
    const x0 = Math.max(0, Math.floor(Math.min(...U))), x1 = Math.min(W - 1, Math.ceil(Math.max(...U)));
    const y0 = Math.max(0, Math.floor(Math.min(...V))), y1 = Math.min(H - 1, Math.ceil(Math.max(...V)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const a = ((V[1] - V[2]) * (x - U[2]) + (U[2] - U[1]) * (y - V[2])) / den;
      const b = ((V[2] - V[0]) * (x - U[2]) + (U[0] - U[2]) * (y - V[2])) / den, c = 1 - a - b;
      if (a < -0.02 || b < -0.02 || c < -0.02) continue;
      const i = y * W + x;
      if (part[i] >= 0 && (a < 0 || b < 0 || c < 0)) continue;   // a texel inside a triangle beats one just outside its neighbour
      part[i] = pl;
      for (let k = 0; k < 3; k++) {
        P[i * 3 + k] = a * pos.getComponent(vi[0], k) + b * pos.getComponent(vi[1], k) + c * pos.getComponent(vi[2], k);
        N[i * 3 + k] = a * nor.getComponent(vi[0], k) + b * nor.getComponent(vi[1], k) + c * nor.getComponent(vi[2], k);
      }
    }
  }
  return maps[kind] = { W, H, P, N, part, NAMES, J };
}

const textures = new Map();
export function skinTexture(kind, geo, J, name) {
  const key = kind + ':' + name;
  if (textures.has(key)) return textures.get(key);
  const S = SKINS[name], M = frogModel(kind), map = texelMap(kind, geo, J);
  const { W, H, P, N, part, NAMES } = map, src = M.pixels.data, out = new Uint8ClampedArray(src), done = new Uint8Array(W * H);
  const sh = J.shoulder, hd = J.hand, ax = hd[0] - sh[0], ay = hd[1] - sh[1], al = ax * ax + ay * ay;
  const p = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, part: '', armT: 0, armY: 0, ang: 0 };
  // how green (frog skin) and how pink (cheek) each pixel is, as the recolour in frogs.js measures it
  const hsv = i => {
    const r = src[i] / 255, g = src[i + 1] / 255, b = src[i + 2] / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0; if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, max ? d / max : 0, max, 0.299 * r + 0.587 * g + 0.114 * b];
  };
  let L0 = 0, n0 = 0;
  for (let i = 0; i < W * H; i += 7) { if (part[i] < 0) continue; const [h, s, , L] = hsv(i * 4); if (h > 70 && h < 140 && s > 0.25) { L0 += L; n0++; } }
  L0 /= n0 || 1;
  // a bandage over one eye (painted over everything there, eye included)
  const eye = S.bandage && findEye(P, N, src, W, H, i => part[i] === 0, J.neck[1] + 0.1);
  const wrap = eye ? bandagePaint(eye, { size: S.bandage, slope: 0.4 }) : null;
  for (let i = 0; i < W * H; i++) {
    if (part[i] < 0) continue;
    const [h, s, v, L] = hsv(i * 4);
    const green = sstep(60, 72, h) * (1 - sstep(130, 150, h)) * sstep(0.18, 0.3, s);
    const cheek = (h > 300 || h < 75) && s > 0.04 && v > 0.3 ? 1 : 0;   // and its edge, where pink fades to green
    p.x = P[i * 3]; p.y = P[i * 3 + 1]; p.z = P[i * 3 + 2];
    const nl = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1;
    p.nx = N[i * 3] / nl; p.ny = N[i * 3 + 1] / nl; p.nz = N[i * 3 + 2] / nl;
    p.part = NAMES[part[i]];
    // the rig's line between head and body is ragged: for clothes, the neck is the line
    if (p.part === 'head' && p.y < J.neck[1] + 0.005) p.part = 'torso'; else if (p.part === 'torso' && p.y > J.neck[1] + 0.04) p.part = 'head';
    if (p.part === 'torso' && p.y < J.hip[1] - 0.05) p.part = p.x < 0 ? 'legL' : 'legR';
    if (p.part === 'torso' && Math.abs(p.x) > J.shoulder[0] + 0.07 && p.y > J.hip[1]) p.part = p.x < 0 ? 'armL' : 'armR';
    p.ang = Math.atan2(p.x, p.z + 0.03);
    if (p.part === 'armL' || p.part === 'armR') { const t = ((Math.abs(p.x) - sh[0]) * ax + (p.y - sh[1]) * ay) / al; p.armT = t; p.armY = sh[1] + ay * Math.max(0, Math.min(1, t)); }
    let col = null, w = 0, shade = 1;
    const band = wrap && wrap(p.x, p.y, p.z);
    if (band) { col = band; w = 1; shade = Math.min(1.1, Math.max(0.85, 0.5 + 0.5 * L / L0)); }
    else if (green > 0) { col = S.paint(p); w = green; shade = Math.min(1.3, Math.max(0.55, L / L0)); }
    else if (S.cheeks && p.part === 'head' && (cheek || (S.cheeks === 'skin' && v > 0.3 && p.y < 0.85))) { col = S.cheeks === 'skin' ? S.paint(p) : S.cheeks; w = 1; shade = 0.95; }
    else if (S.eyes && p.part === 'head' && p.y > 0.85 && v < 0.25) { col = S.eyes; w = 1; shade = 1; }
    if (!col) continue;
    const o = i * 4;
    for (let k = 0; k < 3; k++) out[o + k] = src[o + k] + (Math.min(1, col[k] * shade) * 255 - src[o + k]) * w;
    done[i] = 1;
  }
  // bleed the paint a few pixels past the edge of each patch, so the seams don't show the old green
  for (let pass = 0; pass < 6; pass++) {
    const add = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (done[i] || part[i] >= 0) continue;
      const nb = done[i - 1] ? i - 1 : done[i + 1] ? i + 1 : done[i - W] ? i - W : done[i + W] ? i + W : -1;
      if (nb >= 0) add.push(i, nb);
    }
    for (let k = 0; k < add.length; k += 2) { const i = add[k], j = add[k + 1]; out[i * 4] = out[j * 4]; out[i * 4 + 1] = out[j * 4 + 1]; out[i * 4 + 2] = out[j * 4 + 2]; done[i] = 1; }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(new ImageData(out, W, H), 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  textures.set(key, tex);
  return tex;
}

// a gingham cloth texture, for skirts
export function ginghamTexture(a = 0xffffff, b = 0xf37fb0) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const A = new THREE.Color(a), B = new THREE.Color(b), mid = A.clone().lerp(B, 0.5);
  g.fillStyle = '#' + A.getHexString(); g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#' + mid.getHexString(); g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32);
  g.fillStyle = '#' + B.getHexString(); g.fillRect(0, 0, 32, 32);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 2); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
