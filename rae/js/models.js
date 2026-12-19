// Street furniture and props, modelled in code. Each one draws into a Builder in its own space: ground at y = 0, front facing +z,
// length along x. Stamp them with b.place(x, y, z, rotY) ... b.unplace(). Colours are vertex colours.
import * as THREE from 'three';
import { C, hash } from './geo.js';

const K = {
  iron: C('#1b1d20'), ironHi: C('#2a2d31'), gold: C('#c9a227'), red: C('#c8102e'), pillar: C('#d0141f'), white: C('#f2f2ee'),
  steel: C('#a9aeb3'), galv: C('#8e9499'), grey: C('#5c6166'), dark: C('#2b2e31'), wood: C('#8a5d36'), woodD: C('#5e3d22'),
  glass: C('#3b4c57'), amber: C('#e8a531'), orange: C('#ff6a13'), lime: C('#3fb950'),
};
export const PAL = K;

// London litter bin: black, fluted, a gold band and a hooded slot
export function bin(b) {
  b.lathe([[0.22, 0], [0.26, 0.03], [0.26, 0.08], [0.24, 0.1], [0.255, 0.7], [0.275, 0.72]], 0, 0, 0, K.iron, 16);
  b.lathe([[0.28, 0.72], [0.29, 0.74], [0.29, 0.8], [0.28, 0.82]], 0, 0, 0, K.gold, 16);
  b.lathe([[0.28, 0.82], [0.28, 0.9], [0.24, 0.96], [0.12, 1.0], [0.04, 1.01], [0.0001, 1.01]], 0, 0, 0, K.iron, 16);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.box(Math.cos(a) * 0.255, 0.4, Math.sin(a) * 0.255, 0.03, 0.56, 0.03, K.ironHi, -a); }   // flutes
  b.rbox(0, 0.88, 0.25, 0.3, 0.1, 0.06, 0.02, C('#0a0b0c'));                 // the slot
  b.rbox(0, 0.5, 0.262, 0.1, 0.12, 0.02, 0.01, K.gold);                      // borough crest
}

// Park bench: cast-iron ends, timber slats, curved arms. 1.8 m long.
export function bench(b, L = 1.8) {
  const slat = (y, z, rx, w = 0.09) => b.rbox(0, y, z, L, 0.035, w, 0.012, K.wood.clone().multiplyScalar(0.9 + hash(y * 99 + z) * 0.2), 0, rx);
  for (let i = 0; i < 4; i++) slat(0.44, 0.2 - i * 0.11, 0);
  for (let i = 0; i < 3; i++) slat(0.56 + i * 0.12, -0.25 - i * 0.025, -0.25, 0.1);
  for (const e of [-L / 2 + 0.12, L / 2 - 0.12]) {
    b.tube([[e, 0, 0.27], [e, 0.2, 0.24], [e, 0.42, 0.22], [e, 0.43, 0.0], [e, 0.42, -0.2]], 0.025, K.iron, 6, 20);
    b.tube([[e, 0, -0.24], [e, 0.42, -0.2], [e, 0.7, -0.28], [e, 0.9, -0.33]], 0.025, K.iron, 6, 20);
    b.tube([[e, 0.43, 0.24], [e, 0.62, 0.24], [e, 0.66, 0.1], [e, 0.66, -0.12]], 0.022, K.iron, 6, 20);
    b.box(e, 0.015, 0.27, 0.07, 0.03, 0.08, K.iron); b.box(e, 0.015, -0.24, 0.07, 0.03, 0.08, K.iron);
  }
}

// Royal Mail pillar box
export function postbox(b) {
  b.lathe([[0.3, 0], [0.3, 0.1], [0.27, 0.12]], 0, 0, 0, K.iron, 20);
  b.lathe([[0.265, 0.12], [0.265, 1.3]], 0, 0, 0, K.pillar, 20);
  b.lathe([[0.285, 1.3], [0.3, 1.33], [0.3, 1.37], [0.27, 1.42], [0.2, 1.5], [0.11, 1.55], [0.03, 1.575], [0.0001, 1.58]], 0, 0, 0, K.pillar, 20);
  b.rbox(0, 1.2, 0.25, 0.28, 0.05, 0.06, 0.015, C('#120808'));                  // posting slot
  b.rbox(0, 1.26, 0.255, 0.34, 0.03, 0.05, 0.012, K.pillar);                    // its hood
  b.rbox(0, 0.92, 0.257, 0.16, 0.12, 0.03, 0.01, K.white);                      // collection plate
  b.rbox(0, 0.68, 0.258, 0.1, 0.1, 0.02, 0.01, K.gold);                         // royal cipher
  b.rbox(0, 0.6, 0.26, 0.22, 0.6, 0.015, 0.01, C('#b80f1a'));                   // the door
}

// bistro table and chair (aluminium)
export function cafeTable(b) {
  const m = C('#c3c7cb');
  b.lathe([[0.36, 0.7], [0.37, 0.72], [0.37, 0.74], [0.0001, 0.745]], 0, 0, 0, m, 20);
  b.lathe([[0.0001, 0.7], [0.36, 0.7]], 0, 0, 0, C('#9da2a7'), 20);
  b.rod([0, 0.06, 0], [0, 0.7, 0], 0.03, m, 8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; b.rod([0, 0.06, 0], [Math.cos(a) * 0.3, 0.02, Math.sin(a) * 0.3], 0.02, m, 6); }
}
export function cafeChair(b) {
  const m = C('#8f9498');
  b.rbox(0, 0.45, 0, 0.42, 0.03, 0.4, 0.012, m);
  for (const [x, z] of [[-0.18, 0.17], [0.18, 0.17], [-0.18, -0.17], [0.18, -0.17]]) b.rod([x, 0.45, z], [x * 1.12, 0, z * 1.12], 0.014, m, 6);
  b.tube([[-0.18, 0.45, -0.18], [-0.19, 0.7, -0.22], [-0.1, 0.86, -0.24], [0.1, 0.86, -0.24], [0.19, 0.7, -0.22], [0.18, 0.45, -0.18]], 0.014, m, 6, 30);
  for (let i = 0; i < 3; i++) b.rbox(0, 0.62 + i * 0.08, -0.215, 0.34, 0.03, 0.012, 0.005, m, 0, -0.18);
}

// A-board: two chalkboards hinged at the top, in a wooden frame; scribbled specials in chalk
export function aboard(b, frame) {
  for (const s of [-1, 1]) {
    const rx = s * 0.2, z = s * 0.1;
    b.rbox(0, 0.48, z, 0.62, 0.96, 0.04, 0.012, frame, 0, rx);
    b.rbox(0, 0.5, z + s * 0.022, 0.5, 0.78, 0.01, 0.003, C('#23272a'), 0, rx);
    for (let k = 0; k < 6; k++) { const y = 0.78 - k * 0.11, w = 0.18 + hash(k * 7 + s) * 0.24; b.box(-0.2 + w / 2 + (k === 0 ? 0.05 : 0), y, z + s * (0.03 - (y - 0.5) * 0.2), w, k === 0 ? 0.04 : 0.022, 0.004, k === 0 ? C('#f2d16b') : C('#e9e9e2'), 0); }
  }
}

// greengrocer's crate: green plastic, slotted sides, heaped with fruit
export function crate(b, fruit) {      // fruit null: an empty crate
  const g = C('#2f7a3f'), gd = C('#245f31');
  b.rbox(0, 0.02, 0, 0.6, 0.04, 0.4, 0.01, gd);
  for (const s of [-1, 1]) { b.rbox(0, 0.16, s * 0.19, 0.6, 0.28, 0.02, 0.008, g); b.rbox(s * 0.29, 0.16, 0, 0.02, 0.28, 0.4, 0.008, g); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.box(-0.21 + k * 0.14, 0.17, s * 0.201, 0.08, 0.14, 0.004, C('#1a4a25'));
  if (!fruit) return;
  const f = C(fruit);
  for (let k = 0; k < 14; k++) { const x = -0.22 + (k % 5) * 0.11, z = -0.13 + Math.floor(k / 5) * 0.13, y = 0.27 + (k % 2) * 0.03 + (Math.abs(x) < 0.15 && Math.abs(z) < 0.1 ? 0.05 : 0); b.sphere(x, y, z, 0.058, f.clone().multiplyScalar(0.85 + hash(k) * 0.3), 7, 5); }
}

// traffic cone with a reflective collar
export function cone(b) {
  b.rbox(0, 0.02, 0, 0.42, 0.04, 0.42, 0.03, C('#1f1f1f'));
  b.lathe([[0.17, 0.04], [0.13, 0.3], [0.115, 0.3]], 0, 0, 0, K.orange, 16);
  b.lathe([[0.115, 0.3], [0.085, 0.44]], 0, 0, 0, C('#f4f4f4'), 16);
  b.lathe([[0.085, 0.44], [0.03, 0.66], [0.02, 0.67], [0.0001, 0.67]], 0, 0, 0, K.orange, 16);
}

// supermarket trolley: a wire basket on castors, red handle
export function trolley(b) {
  const m = C('#aeb4b9'), r = C('#d2202f'), y0 = 0.38, y1 = 0.9;
  const box = [[-0.4, 0.26], [0.42, 0.24]];      // back and front: half-widths
  for (let k = 0; k <= 6; k++) { const t = k / 6, x = -0.4 + t * 0.82, w = 0.26 - t * 0.02; for (const s of [-1, 1]) b.rod([x, y0 + 0.02, s * w], [x - 0.02, y1, s * (w + 0.01)], 0.006, m, 4); }
  for (const y of [y0, (y0 + y1) / 2, y1]) { b.rod([-0.4, y, -0.26], [0.42, y, -0.24], 0.008, m, 4); b.rod([-0.4, y, 0.26], [0.42, y, 0.24], 0.008, m, 4); b.rod([0.42, y, -0.24], [0.42, y, 0.24], 0.008, m, 4); b.rod([-0.41, y, -0.26], [-0.41, y, 0.26], 0.008, m, 4); }
  for (let k = 0; k <= 8; k++) { const z = -0.24 + k * 0.06; b.rod([0.42, y0, z], [0.42, y1, z], 0.005, m, 4); b.rod([-0.4, y0, z], [-0.41, y1, z], 0.005, m, 4); b.rod([-0.4, y0, z], [0.42, y0, z], 0.005, m, 4); }
  for (const s of [-1, 1]) { b.rod([-0.42, y1, s * 0.25], [-0.55, 1.0, s * 0.27], 0.012, m, 6); b.rod([-0.38, 0.1, s * 0.22], [0.4, 0.1, s * 0.2], 0.014, m, 6); b.rod([-0.38, 0.1, s * 0.22], [-0.4, y0, s * 0.25], 0.012, m, 6); }
  b.rod([-0.55, 1.0, -0.3], [-0.55, 1.0, 0.3], 0.022, r, 10);
  for (const x of [-0.36, 0.38]) for (const z of [-0.21, 0.19]) { b.box(x, 0.11, z, 0.03, 0.06, 0.04, C('#333')); b.torus(x, 0.055, z, 0.04, 0.015, C('#151515'), 0, 0, 0, 10, 5); }
  b.rbox(-0.05, y0 - 0.005, 0, 0.86, 0.01, 0.5, 0.004, C('#9aa0a5'));        // basket floor
}

// London cast-iron bollard
export function bollard(b) {
  b.lathe([[0.11, 0], [0.11, 0.04], [0.095, 0.07], [0.085, 0.12], [0.08, 0.68], [0.098, 0.7], [0.098, 0.76], [0.08, 0.78], [0.075, 0.86], [0.092, 0.88], [0.085, 0.92], [0.05, 0.98], [0.0001, 1.0]], 0, 0, 0, K.iron, 12);
}

// UK traffic signal: grey pole, a two-sided head with hoods and a black backboard edged in white, a push-button box
export function trafficLight(b, h = 3.2) {
  b.lathe([[0.1, 0], [0.09, 0.08], [0.065, 0.14], [0.06, h], [0.0001, h + 0.02]], 0, 0, 0, K.grey, 10);
  const hy = h + 0.55;
  b.rbox(0, hy, 0, 0.3, 0.95, 0.22, 0.04, C('#16181a'));
  for (const s of [-1, 1]) {
    b.rbox(0, hy, s * 0.115, 0.5, 1.15, 0.015, 0.02, C('#0d0e0f'));              // backboard
    for (const y of [-0.575, 0.575]) b.box(0, hy + y * 0.98, s * 0.124, 0.5, 0.035, 0.004, K.white);
    for (const x of [-0.25, 0.25]) b.box(x * 0.98, hy, s * 0.124, 0.035, 1.15, 0.004, K.white);
    [['#e23b2e', 0.3], ['#e8a531', 0], ['#3fb950', -0.3]].forEach(([c, y]) => {
      b.geo(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 14), C(c).multiplyScalar(0.55), 0, hy + y, s * 0.12, Math.PI / 2, 0, 0);
      b.geo(new THREE.CylinderGeometry(0.105, 0.105, 0.14, 12, 1, true, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), C('#111'), 0, hy + y, s * 0.19, Math.PI / 2 * s, 0, 0);      // visor over the top half
    });
  }
  b.rbox(0, 1.15, 0.085, 0.14, 0.24, 0.09, 0.02, C('#d9d9d6')); b.rbox(0, 1.13, 0.132, 0.06, 0.06, 0.01, 0.01, C('#333'));      // push button
}

// modern street lamp: a tapered grey column, a gentle arm, a slim LED head. Arm reaches along +x.
export function streetLamp(b, h = 8, reach = 1.4) {
  b.lathe([[0.13, 0], [0.12, 0.6], [0.1, 0.65], [0.08, h * 0.6], [0.06, h]], 0, 0, 0, K.galv, 10);
  b.tube([[0, h - 0.4, 0], [0, h, 0], [reach * 0.4, h + 0.18, 0], [reach, h + 0.14, 0]], 0.045, K.galv, 6, 16);
  b.rbox(reach + 0.15, h + 0.1, 0, 0.6, 0.09, 0.26, 0.04, C('#6e7378'));
  b.rbox(reach + 0.15, h + 0.05, 0, 0.5, 0.02, 0.2, 0.01, C('#fff6d8'));
  b.rbox(0, 0.9, 0.11, 0.14, 0.4, 0.06, 0.02, K.galv);            // access door
}

// Victorian-style park lamp: fluted black column, a lantern with a cap and finial
export function parkLamp(b, h = 3.3) {
  b.lathe([[0.17, 0], [0.17, 0.08], [0.13, 0.12], [0.13, 0.4], [0.09, 0.5], [0.07, 0.6], [0.06, h - 0.25], [0.08, h - 0.2], [0.1, h - 0.1], [0.06, h]], 0, 0, 0, K.iron, 10);
  b.lathe([[0.1, h], [0.13, h + 0.05], [0.2, h + 0.55], [0.0001, h + 0.55]], 0, 0, 0, C('#fbf0c8'), 6);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.rod([Math.cos(a) * 0.13, h + 0.05, Math.sin(a) * 0.13], [Math.cos(a) * 0.205, h + 0.56, Math.sin(a) * 0.205], 0.008, K.iron, 4); }
  b.lathe([[0.24, h + 0.55], [0.25, h + 0.58], [0.12, h + 0.75], [0.04, h + 0.8], [0.0001, h + 0.82]], 0, 0, 0, K.iron, 6);
  b.lathe([[0.03, h + 0.82], [0.04, h + 0.86], [0.0001, h + 0.95]], 0, 0, 0, K.iron, 6);
}

// a tree: tapering trunk with a few limbs, leafy clumps at their ends. kind 'plane' (London plane, mottled bark) or 'park'
export function tree(b, s = 1, kind = 'park', seed = 1) {
  const bark = kind === 'plane' ? C('#9b927a') : C('#5b4a3a'), leaf = kind === 'plane' ? C('#6f9a4c') : C('#4f8a3c');
  const H = 4.2 * s, r = 0.3 * s;
  b.lathe([[r * 1.35, 0], [r, 0.4 * s], [r * 0.85, H * 0.6], [r * 0.6, H]], 0, 0, 0, bark, 9);
  if (kind === 'plane') for (let k = 0; k < 4; k++) { const a = hash(seed * 3 + k) * 6.28, y = 0.4 + hash(seed + k * 5) * (H - 0.6); b.sphere(Math.cos(a) * r * 0.86, y, Math.sin(a) * r * 0.86, r * 0.34, C('#c8c09e'), 5, 3); }      // pale bark patches
  const limbs = 3 + Math.floor(hash(seed) * 2);
  for (let k = 0; k < limbs; k++) {
    const a = k / limbs * 6.28 + hash(seed * 7 + k) * 1.2, out = (1.4 + hash(seed + k) * 0.8) * s, up = H + (0.6 + hash(seed * 5 + k) * 1.4) * s;
    const end = [Math.cos(a) * out, up, Math.sin(a) * out];
    b.tube([[0, H * 0.75, 0], [end[0] * 0.4, (H * 0.75 + up) / 2 + 0.2 * s, end[2] * 0.4], end], r * 0.32, bark, 5, 5);
    b.foliage(end[0], end[1] + 0.6 * s, end[2], 2.0 * s, 1.6 * s, 2.0 * s, leaf, seed * 11 + k, 1);
  }
  b.foliage(0, H + 2.6 * s, 0, 2.8 * s, 2.3 * s, 2.8 * s, leaf, seed * 13, 1);
}

// K6 telephone kiosk: red, glazed on three sides, domed roof with crowns, white TELEPHONE panels
export function phoneBox(b) {
  const red = C('#c8161d'), w = 0.9, H = 2.45;
  b.rbox(0, 0.06, 0, w + 0.06, 0.12, w + 0.06, 0.02, red);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.rbox(x * (w / 2 - 0.05), H / 2, z * (w / 2 - 0.05), 0.1, H - 0.1, 0.1, 0.02, red);
  for (let side = 0; side < 4; side++) {
    const ry = side * Math.PI / 2, sn = Math.sin(ry), cs = Math.cos(ry), P = (u, y, d = 0) => [u * cs + (w / 2 - 0.03 + d) * sn, y, -u * sn + (w / 2 - 0.03 + d) * cs];
    const glass = side !== 2;
    b.rbox(...P(0, 1.2), w - 0.16, 1.66, 0.03, 0.01, glass ? C('#233038') : red, ry);
    if (glass) { for (const u of [-0.12, 0.12]) b.box(...P(u, 1.2, 0.015), 0.03, 1.66, 0.03, red, ry); for (let k = 0; k <= 8; k++) b.box(...P(0, 0.37 + k * 0.207, 0.015), w - 0.16, 0.025, 0.03, red, ry); }
    b.rbox(...P(0, 0.2), w - 0.16, 0.3, 0.04, 0.01, red, ry);
    b.box(...P(0, 2.2, 0.01), w - 0.2, 0.14, 0.03, C('#f6f4ec'), ry);           // TELEPHONE
    for (let k = 0; k < 9; k++) b.box(...P(-0.27 + k * 0.067, 2.2, 0.03), 0.04, 0.06, 0.005, C('#222'), ry);
  }
  b.rbox(0, H - 0.1, 0, w + 0.06, 0.12, w + 0.06, 0.03, red);
  // the roof: two barrel vaults crossed, so each face ends in a shallow arch and the top rises like a dome
  const a = w / 2 + 0.03, R = w * 0.72, cy = H - 0.47, f = u => cy + Math.sqrt(R * R - u * u), N = 8, top = (u, v) => Math.max(f(u), f(v));
  const g = [];
  for (let i = 0; i <= N; i++) { g.push([]); for (let j = 0; j <= N; j++) { const u = -a + 2 * a * i / N, v = -a + 2 * a * j / N; g[i].push(b.vert(u, top(u, v), v, red)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) b.quad(g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]);
  for (let side = 0; side < 4; side++) {      // the arched pediment on each face
    const ry = side * Math.PI / 2, sn = Math.sin(ry), cs = Math.cos(ry), P = (u, y) => b.vert(u * cs + a * sn, y, -u * sn + a * cs, red);
    for (let i = 0; i < N; i++) { const u0 = -a + 2 * a * i / N, u1 = u0 + 2 * a / N; b.quad(P(u0, H - 0.04), P(u1, H - 0.04), P(u1, f(u1)), P(u0, f(u0))); }
  }
  for (let side = 0; side < 4; side++) { const ry = side * Math.PI / 2; b.sphere(Math.sin(ry) * (w / 2 + 0.035), H + 0.05, Math.cos(ry) * (w / 2 + 0.035), 0.06, C('#d9b13d'), 8, 5); }   // embossed crowns
}

// bus shelter: steel frame, glass back and end, a canopy, a lit advert, a perch seat. Length along x, open side +z.
export function busShelter(b, L = 4) {
  const f = C('#3a3d40'), glass = C('#a9c2cc');
  for (const x of [-L / 2, L / 2]) for (const z of [-0.65, 0.35]) b.rod([x, 0, z], [x, 2.45, z], 0.04, f, 8);
  b.rbox(0, 2.55, -0.1, L + 0.3, 0.1, 1.6, 0.03, C('#2c2f32'));
  b.rbox(0, 2.5, 0.68, L + 0.3, 0.14, 0.06, 0.02, C('#dc241f'));                // red fascia
  b.rbox(0, 1.3, -0.65, L - 0.1, 2.1, 0.02, 0.005, glass);
  b.box(0, 1.3, -0.635, L - 0.1, 0.06, 0.01, C('#dfe8ec'));                      // frit band on the glass
  b.rbox(L / 2, 1.3, -0.15, 0.02, 2.1, 0.9, 0.005, glass);
  b.rbox(-L / 2 + 0.05, 1.3, -0.15, 0.14, 2.1, 1.0, 0.02, f);                      // advert case
  for (const s of [-1, 1]) b.rbox(-L / 2 + 0.05 + s * 0.075, 1.35, -0.15, 0.01, 1.7, 0.85, 0.005, C(s > 0 ? '#f4d03f' : '#e84a8a'));
  b.rbox(0.3, 0.62, -0.5, 2.2, 0.06, 0.22, 0.02, C('#9aa0a5')); for (const x of [-0.7, 1.3]) b.rod([x, 0, -0.55], [x, 0.6, -0.55], 0.025, f, 6);
}

// a bus stop flag pole (the flag itself is textured elsewhere)
export function stopPole(b, h = 3.1) { b.lathe([[0.07, 0], [0.06, 0.05], [0.05, h], [0.0001, h + 0.02]], 0, 0, 0, C('#c9ccce'), 8); }

// road works barrier (red/white), on rubber feet
export function barrier(b) {
  b.rbox(0, 0.8, 0, 1.9, 0.26, 0.05, 0.02, C('#e23b2e'));
  for (let k = 0; k < 3; k++) b.rbox(-0.6 + k * 0.6, 0.8, 0.028, 0.3, 0.26, 0.01, 0.005, C('#f4f4f4'));
  b.rbox(0, 0.5, 0, 1.9, 0.08, 0.04, 0.015, C('#f4f4f4'));
  for (const e of [-0.85, 0.85]) { b.rod([e, 0.02, 0], [e, 0.95, 0], 0.025, C('#e23b2e'), 6); b.rbox(e, 0.04, 0, 0.12, 0.08, 0.6, 0.02, C('#1f1f1f')); }
}

// ice cream van: a cream box body on a little cab, pink skirt, blue stripe, a serving hatch with a striped awning on +x,
// and a giant 99 on the roof. Front +z, about 2 m wide and 4.8 m long.
export function iceCreamVan(b) {
  const cream = C('#f7f3ea'), pink = C('#f28cb1'), blue = C('#6fb7e0'), tyre = C('#1b1b1b'), glass = C('#2f4552'), chrome = C('#cfd3d6');
  b.rbox(0, 1.55, -0.45, 2.0, 2.0, 3.8, 0.14, cream);                                 // the box
  b.rbox(0, 1.05, 1.75, 1.96, 1.0, 1.3, 0.16, cream);                                  // cab
  b.rbox(0, 1.85, 1.3, 1.9, 0.75, 0.5, 0.12, cream);                                   // cab roof
  b.rbox(0, 1.9, 1.78, 1.76, 0.72, 0.05, 0.02, glass, 0, -0.55);                        // raked windscreen
  for (const s of [-1, 1]) b.rbox(s * 0.985, 1.65, 1.55, 0.03, 0.5, 0.6, 0.02, glass); // cab side windows
  b.rbox(0, 0.72, -0.2, 2.03, 0.36, 4.62, 0.06, pink);                                 // pink skirt
  b.rbox(0, 2.25, -0.45, 2.03, 0.14, 3.82, 0.04, blue);                                // blue stripe
  for (let k = 0; k < 7; k++) b.sphere(-0.9 + k * 0.3, 2.62, -0.45, 0.07, k % 2 ? pink : blue, 6, 4);   // bobbles along the roof edge
  b.rbox(0, 0.65, 2.42, 2.0, 0.18, 0.1, 0.04, chrome);                                 // bumper
  b.rbox(0, 0.62, -2.37, 2.0, 0.18, 0.1, 0.04, chrome);
  for (const s of [-1, 1]) { b.sphere(s * 0.72, 1.02, 2.4, 0.11, C('#fff8d8'), 8, 6); b.rbox(s * 0.72, 0.85, 2.41, 0.18, 0.08, 0.04, 0.01, C('#f0a020')); }
  for (const [x, z] of [[-1, 1.75], [1, 1.75], [-1, -1.45], [1, -1.45]]) {
    b.torus(x * 0.93, 0.37, z, 0.25, 0.12, tyre, 0, Math.PI / 2, 0, 14, 6);
    b.rod([x * 0.86, 0.37, z], [x * 1.03, 0.37, z], 0.17, chrome, 10);
    b.rbox(x * 0.98, 0.62, z, 0.08, 0.2, 0.95, 0.04, C('#d06d95'));                     // wheel arch
  }
  // the serving side (+x): hatch, counter, striped awning, menu boards
  b.rbox(1.0, 1.6, -0.35, 0.04, 0.85, 1.7, 0.02, C('#1f1f1f'));
  b.rbox(1.12, 1.15, -0.35, 0.28, 0.05, 1.8, 0.02, chrome);
  for (let k = 0; k < 6; k++) b.rbox(1.2, 2.1, -1.1 + k * 0.3, 0.42, 0.04, 0.3, 0.01, k % 2 ? cream : pink, 0, 0, -0.35);
  for (const z of [-1.65, 0.9]) b.rbox(1.015, 1.6, z, 0.02, 0.6, 0.45, 0.01, C('#fbe3a0'));
  // the giant 99 on the roof
  b.lathe([[0.02, 2.62], [0.3, 3.4], [0.34, 3.46], [0.0001, 3.46]], 0, 0, -0.6, C('#d9a043'), 12);
  b.lathe([[0.34, 3.44], [0.38, 3.56], [0.3, 3.72], [0.22, 3.86], [0.12, 4.0], [0.0001, 4.08]], 0, 0, -0.6, C('#fff9ee'), 12);
  b.rod([0.08, 3.7, -0.58], [0.2, 4.05, -0.52], 0.05, C('#6b3a1e'), 6);
}

// film camera on a tripod, about 1.7 m tall, lens toward +z
export function filmCamera(b) {
  const blk = C('#1c1c1c'), steel = C('#8d9399');
  for (let k = 0; k < 3; k++) { const a = k * 2.09 + 0.5; b.rod([0, 1.3, 0], [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], 0.025, steel, 6); }
  b.rbox(0, 1.36, 0, 0.18, 0.1, 0.18, 0.03, blk);
  b.rbox(0, 1.55, 0, 0.32, 0.3, 0.55, 0.05, blk);
  b.rod([0, 1.55, 0.27], [0, 1.55, 0.5], 0.09, C('#2c2c2c'), 14); b.rod([0, 1.55, 0.5], [0, 1.55, 0.56], 0.11, blk, 14);
  b.geo(new THREE.CircleGeometry(0.08, 14), C('#30506a'), 0, 1.55, 0.561);
  for (const z of [-0.15, 0.16]) { b.torus(0, 1.86, z, 0.14, 0.035, blk, 0, Math.PI / 2, 0, 14, 5); b.rod([-0.03, 1.86, z], [0.03, 1.86, z], 0.12, C('#333'), 12); }
  b.rod([0, 1.55, -0.28], [0, 1.45, -0.6], 0.025, steel, 6);                            // pan handle
}

// canvas director's chair, seat 0.5 m high, facing +z
export function directorsChair(b) {
  const wood = C('#6b4a2e'), canvas = C('#1f1f1f');
  for (const s of [-1, 1]) {
    b.rod([s * 0.25, 0, -0.2], [s * 0.25, 0.5, 0.2], 0.02, wood, 6); b.rod([s * 0.25, 0, 0.2], [s * 0.25, 0.5, -0.2], 0.02, wood, 6);   // X legs
    b.rod([s * 0.25, 0.5, 0.22], [s * 0.25, 0.72, 0.22], 0.02, wood, 6); b.rod([s * 0.25, 0.5, -0.22], [s * 0.25, 1.05, -0.22], 0.02, wood, 6);
    b.rbox(s * 0.25, 0.72, 0, 0.05, 0.03, 0.5, 0.01, wood);                              // arm rests
  }
  b.rbox(0, 0.5, 0, 0.48, 0.02, 0.42, 0.01, canvas);
  b.rbox(0, 0.92, -0.23, 0.5, 0.2, 0.01, 0.005, canvas);
}

// space hopper: orange ball, two horn handles, a grinning face on +z. Drawn around its centre (radius 0.34).
export function spaceHopper(b) {
  const o = C('#ff7a1a');
  b.sphere(0, 0, 0, 0.34, o, 16, 12);
  for (const s of [-1, 1]) { b.tube([[s * 0.1, 0.3, 0.1], [s * 0.13, 0.42, 0.14], [s * 0.09, 0.5, 0.12]], 0.035, o, 6, 8); b.sphere(s * 0.09, 0.5, 0.12, 0.04, o, 6, 4); }
  for (const s of [-1, 1]) { b.sphere(s * 0.1, 0.1, 0.31, 0.04, C('#fff'), 6, 4); b.sphere(s * 0.1, 0.1, 0.335, 0.02, C('#111'), 6, 4); }
  b.torus(0, -0.02, 0.315, 0.1, 0.016, C('#111'), -0.25, 0, Math.PI, 10, 4, Math.PI);         // the grin (half a ring)
}

// a white goat in two parts so the head can butt: goatBody (hooves on y = 0, facing +z) and goatHead (drawn around the poll, muzzle +z)
export function goatBody(b) {
  const wool = C('#ece7dc'), shade = C('#d9d2c2'), hoof = C('#3a3430');
  b.geo(new THREE.SphereGeometry(1, 14, 10), wool, 0, 0.64, -0.02, 0, 0, 0, 0.24, 0.25, 0.45);       // barrel
  b.geo(new THREE.SphereGeometry(1, 10, 8), shade, 0, 0.6, -0.3, 0, 0, 0, 0.22, 0.22, 0.2);         // haunch
  b.tube([[0, 0.72, 0.3], [0, 0.82, 0.4], [0, 0.88, 0.44]], 0.1, wool, 8, 6);                        // neck
  for (const [x, z, back] of [[-0.12, 0.28, 0], [0.12, 0.28, 0], [-0.12, -0.3, 1], [0.12, -0.3, 1]]) {
    const knee = [x, 0.24, z + (back ? -0.05 : 0.02)];
    b.rod([x, 0.55, z], knee, 0.045, wool, 6, 0.035); b.rod(knee, [x, 0.05, z], 0.03, wool, 6, 0.028);
    b.rod([x, 0, z], [x, 0.06, z], 0.035, hoof, 6, 0.03);
  }
  b.tube([[0, 0.8, -0.44], [0, 0.9, -0.5], [0, 0.95, -0.47]], 0.03, wool, 5, 4);                     // perky tail
}
export function goatHead(b) {
  const wool = C('#ece7dc'), muzzle = C('#ddd5c6'), horn = C('#8a7a5c'), dark = C('#2a2522');
  b.geo(new THREE.SphereGeometry(1, 12, 8), wool, 0, 0, 0.08, 0, 0, 0, 0.12, 0.13, 0.16);
  b.geo(new THREE.SphereGeometry(1, 10, 8), muzzle, 0, -0.06, 0.24, -0.35, 0, 0, 0.075, 0.07, 0.13);
  b.sphere(0, -0.06, 0.365, 0.025, C('#b9a99a'), 6, 4);
  b.lathe([[0.03, 0], [0.012, -0.14], [0.0001, -0.16]], 0, -0.16, 0.24, C('#d0c8b8'), 6);   // beard
  for (const s of [-1, 1]) {
    b.tube([[s * 0.05, 0.1, 0.04], [s * 0.08, 0.22, -0.04], [s * 0.1, 0.24, -0.16], [s * 0.11, 0.16, -0.22]], 0.025, horn, 6, 10);   // swept-back horns
    b.geo(new THREE.SphereGeometry(1, 8, 6), wool, s * 0.16, 0.02, 0.02, 0, 0, s * -0.5, 0.11, 0.025, 0.05);   // floppy ears
    b.sphere(s * 0.085, 0.04, 0.17, 0.028, C('#d6a72b'), 8, 6);                                 // amber eyes...
    b.box(s * 0.1, 0.04, 0.178, 0.005, 0.012, 0.03, dark, s * 0.5);                             // ...with sideways pupils
  }
}

// feral pigeon: plump grey body, iridescent neck, dark wing bars, pink feet. Ground y = 0, facing +z
export function pigeon(b) {
  const grey = C('#8a929c'), dark = C('#4f5761'), neck = C('#5d7a6e');
  b.geo(new THREE.SphereGeometry(1, 8, 6), grey, 0, 0.1, 0, -0.25, 0, 0, 0.065, 0.065, 0.11);
  b.geo(new THREE.SphereGeometry(1, 7, 5), neck, 0, 0.15, 0.07, 0.5, 0, 0, 0.045, 0.06, 0.045);
  b.sphere(0, 0.19, 0.1, 0.035, C('#6b7480'), 7, 5);
  b.rod([0, 0.185, 0.13], [0, 0.18, 0.155], 0.008, C('#3a3a3a'), 4, 0.002, false);
  for (const s of [-1, 1]) { b.box(s * 0.05, 0.11, -0.03, 0.02, 0.01, 0.05, dark); b.box(s * 0.05, 0.11, -0.06, 0.02, 0.01, 0.03, dark); b.sphere(s * 0.018, 0.195, 0.115, 0.007, C('#e06a2a'), 4, 3); b.rod([s * 0.02, 0.06, 0], [s * 0.02, 0, 0.01], 0.006, C('#d77a8a'), 4); }
  b.geo(new THREE.BoxGeometry(0.06, 0.012, 0.09), dark, 0, 0.09, -0.13, -0.3, 0, 0);
}

// a carrot: tapered, ribbed orange root with a leafy top. Root tip at y = -0.3, leaves up to about 0.45
export function carrot(b) {
  const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([0.0001 + 0.13 * Math.pow(t, 0.7) * (1 + 0.06 * Math.sin(k * 2.4)), -0.3 + t * 0.55]); } pts.push([0.0001, 0.27]);
  b.lathe(pts, 0, 0, 0, C('#ff7a1a'), 12);
  for (let k = 0; k < 4; k++) b.torus(0, -0.15 + k * 0.1, 0, 0.04 + k * 0.025, 0.006, C('#d9611a'), Math.PI / 2, 0, 0, 12, 3);
  for (let k = 0; k < 5; k++) { const a = k * 1.26; b.tube([[0, 0.24, 0], [Math.cos(a) * 0.04, 0.34, Math.sin(a) * 0.04], [Math.cos(a) * 0.1, 0.45, Math.sin(a) * 0.1]], 0.018, C('#3fae2a'), 5, 5); b.sphere(Math.cos(a) * 0.1, 0.45, Math.sin(a) * 0.1, 0.035, C('#4cbf35'), 6, 4); }
}

// a hole-in-the-wall cash machine, drawn around its centre, screen facing +z
export function atm(b, accent = '#2b6fd6') {
  b.rbox(0, 0, 0, 0.78, 1.15, 0.14, 0.03, C('#a4abb2'));
  b.rbox(0, 0.5, 0.06, 0.7, 0.12, 0.04, 0.02, C(accent));                                  // branded header
  b.rbox(0, 0.22, 0.07, 0.48, 0.36, 0.02, 0.01, C('#30363c'));                            // bezel
  b.box(0, 0.22, 0.082, 0.4, 0.28, 0.005, C('#3d8de8'));                                  // screen
  b.geo(new THREE.BoxGeometry(0.5, 0.04, 0.16), C('#8d949a'), 0, -0.02, 0.1, 0.45, 0, 0);  // sloped keypad shelf
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b.box(-0.08 + c * 0.06, -0.005 - r * 0.012, 0.11 + r * 0.035, 0.04, 0.01, 0.025, C(r === 3 && c === 2 ? '#2a9d4a' : '#e3e6e8'), 0);
  b.box(0.18, -0.02, 0.13, 0.08, 0.03, 0.04, C('#1c1c1c'));                              // card slot
  b.rbox(0, -0.3, 0.075, 0.34, 0.05, 0.03, 0.01, C('#1c1c1c'));                           // cash slot
  b.rbox(0, -0.3, 0.08, 0.36, 0.08, 0.02, 0.01, C('#bfc5ca'));
}

// a size 5 football: white with black patches
export function football(b) {
  b.sphere(0, 0, 0, 0.22, C('#f6f6f6'), 16, 12);
  const pts = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0.58, 0.58, 0.58], [-0.58, -0.58, 0.58], [0.58, -0.58, -0.58], [-0.58, 0.58, -0.58]];
  for (const [x, y, z] of pts) { const l = Math.hypot(x, y, z); b.geo(new THREE.CircleGeometry(0.065, 5), C('#1d1d1d'), x / l * 0.221, y / l * 0.221, z / l * 0.221, Math.asin(-y / l), Math.atan2(x, z), 0); }
}

// a five-a-side goal frame: posts and crossbar along z (3.6 m wide, 2 m tall), net running back toward +x
export function goal(b, depth = 1.2) {
  const white = C('#f4f4f4'), net = C('#dfe6e9');
  for (const z of [-1.8, 1.8]) { b.rod([0, 0, z], [0, 2, z], 0.06, white, 10); b.rod([0, 2, z], [depth, 1.6, z], 0.025, white, 6); b.rod([depth, 1.6, z], [depth, 0, z], 0.025, white, 6); b.rod([0, 0.02, z], [depth, 0.02, z], 0.025, white, 6); }
  b.rod([0, 2, -1.8], [0, 2, 1.8], 0.06, white, 10); b.rod([depth, 1.6, -1.8], [depth, 1.6, 1.8], 0.025, white, 6);
  for (let k = 0; k <= 12; k++) b.rod([0, 2, -1.8 + k * 0.3], [depth, 1.6, -1.8 + k * 0.3], 0.006, net, 3, 0.006, false);       // net: roof...
  for (let k = 0; k <= 12; k++) b.rod([depth, 1.6, -1.8 + k * 0.3], [depth, 0, -1.8 + k * 0.3], 0.006, net, 3, 0.006, false);   // ...and back
  for (let k = 1; k < 8; k++) b.rod([depth, k * 0.2, -1.8], [depth, k * 0.2, 1.8], 0.006, net, 3, 0.006, false);
}
