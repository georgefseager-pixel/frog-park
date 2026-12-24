// The models of the later decorations. Lists of simple shapes, joined up by buildings.js.
import * as THREE from '../lib/three.module.min.js';
import { TAU, mat, cyl, box, lump } from './geo.js';

const WOOD = 0x9a6a3e, PALE = 0xc79a5e, DARK = 0x6f4a2c, WHITE = 0xfffaf0, STONE = 0xcfc8b8, GOLD = 0xffc93c;
const LEAF = [0x58ad4c, 0x6cb555, 0x4f9d47], BLOOMS = [0xff8fb8, 0xffd84a, 0xffffff, 0xc98bff, 0xff8a5c];
const cone = (r, h, x, y, z, color, seg = 14, rx = 0, rz = 0) => ({ g: new THREE.ConeGeometry(r, h, seg), m: mat(x, y, z, 1, 1, 1, rx, 0, rz), color });

// One square of white picket fence. `links` says which sides carry on into more fence:
// 1 east, 2 south, 4 west, 8 north. On its own it runs east to west.
export function picket(links = 0) {
  const p = [], arms = links ? [[1, 1, 0], [2, 0, 1], [4, -1, 0], [8, 0, -1]].filter(([bit]) => links & bit) : [[1, 1, 0], [4, -1, 0]];
  p.push(cyl(2.8, 3, 25, 0, 12.5, 0, WHITE, 8), lump(3.8, 0, 26, 0, 1, 0.9, 1, WHITE));
  for (const [, dx, dz] of arms) {
    const ry = dz ? Math.PI / 2 : 0;
    for (const y of [8, 17]) p.push(box(25, 2.6, 2, dx * 12.5, y, dz * 12.5, 0xefe8d8, ry));
    for (const d of [9, 19]) p.push(box(5, 19, 2.2, dx * d, 10.5, dz * d, WHITE, ry), { g: new THREE.ConeGeometry(3.5, 4.4, 4), m: mat(dx * d, 22, dz * d, 1, 1, 0.5, 0, Math.PI / 4 + ry), color: WHITE });
  }
  p.push(lump(4.4, 7, 2.5, 6, 1, 0.7, 1, LEAF[0]), lump(2, 9, 6, 7.4, 1, 0.8, 1, BLOOMS[0]), lump(2, 4.6, 5.4, 8, 1, 0.8, 1, BLOOMS[1]));
  return p;
}

// An arch of climbing roses, wide enough to hop under.
export function arch() {
  const p = [];
  for (const s of [-1, 1]) for (const z of [-7, 7]) p.push(cyl(1.8, 2.2, 42, s * 36, 21, z, WHITE, 8));
  for (let y = 9; y < 42; y += 10) for (const s of [-1, 1]) p.push(box(2, 2, 15, s * 36, y, 0, WHITE));
  let i = 0;
  for (let k = 0; k <= 16; k++) {
    const a = (k / 16) * Math.PI, x = Math.cos(a) * 36, y = 42 + Math.sin(a) * 24;
    for (const z of [-6, 6]) p.push(lump(6.6, x, y, z, 1, 0.9, 1, LEAF[i % 3]), ...(i % 2 ? [lump(3.4, x * 1.04, y + 4.4, z + 3, 1, 0.9, 1, BLOOMS[i % 5])] : [])), i++;
  }
  for (const s of [-1, 1]) for (let y = 4; y < 42; y += 7) p.push(lump(5.6, s * 36, y, (y % 3) * 4 - 4, 1, 1, 1.4, LEAF[(y + 3) % 3]), lump(2.8, s * 38, y + 3, 7 - (y % 2) * 6, 1, 0.9, 1, BLOOMS[y % 5]));
  return p;
}

// A bush clipped into the shape of a frog, in a square planter.
export function topiary() {
  const p = [box(36, 12, 32, 0, 6, 0, 0xc98757), box(39, 3, 35, 0, 12.5, 0, 0xe0a678)];
  const g = LEAF;
  p.push(lump(15.5, 0, 26, 0, 1.05, 0.95, 0.95, g[0]), lump(12.8, 0, 42, 1, 1.15, 0.85, 1, g[1]));
  for (const s of [-1, 1]) {
    p.push(lump(6.2, s * 8, 52, 2, 1, 1, 1, g[1]), lump(3.2, s * 8, 53, 6.4, 1, 1, 0.7, WHITE), lump(1.7, s * 8, 53, 8.6, 1, 1, 0.6, 0x2a2f2a));
    p.push(lump(7.4, s * 14, 19, 6, 0.9, 0.8, 1.3, g[2]), lump(4, s * 13, 29, 11, 0.8, 1.4, 0.8, g[2]));
  }
  for (const [x, y, z, c] of [[-9, 31, 12, 0], [7, 24, 14, 1], [-4, 20, 14.5, 3], [12, 38, 7, 4], [-11, 44, 9, 2]]) p.push(lump(1.9, x, y, z, 1, 1, 0.7, BLOOMS[c]));
  return p;
}

// Three pinwheels in a tuft of grass. Their sails are separate, so that they can spin.
export const PINWHEELS = [[-11, 34, 4, 0], [10, 44, -5, 1], [13, 25, 10, 2]];
export function pinwheels() {
  const p = [];
  for (const [x, y, z] of PINWHEELS) p.push(cyl(1, 1.2, y, x, y / 2, z - 1, WHITE, 6));
  for (let i = 0; i < 7; i++) p.push(lump(4.2, Math.cos(i * 0.9) * 13, 2.4, Math.sin(i * 0.9) * 11, 1, 0.8, 1, LEAF[i % 3]));
  for (const [x, z, c] of [[-4, 11, 0], [3, -10, 3], [-14, -4, 1]]) p.push(lump(2.1, x, 6, z, 1, 0.8, 1, BLOOMS[c]));
  return p;
}
export function pinwheel(i) {
  const [a, b] = [[0xff6b6b, 0xffd9a0], [0x57b8ea, 0xffffff], [0xffc93c, 0xff8fb8]][i], p = [];
  for (let k = 0; k < 4; k++) {
    const t = (k / 4) * TAU;
    p.push({ g: new THREE.ConeGeometry(5, 11, 3), m: mat(Math.cos(t) * 5.6, Math.sin(t) * 5.6, 0, 1, 1, 0.28, 0, 0, t - Math.PI / 2 + 0.5), color: k % 2 ? a : b });
  }
  p.push(lump(1.8, 0, 0, 1.6, 1, 1, 1, GOLD));
  return p;
}

// A hammock slung between two posts.
export function hammock() {
  const p = [];
  for (const s of [-1, 1]) p.push(cyl(2.8, 3.6, 34, s * 40, 17, 0, WOOD, 9), lump(4.4, s * 40, 35, 0, 1, 0.8, 1, PALE), lump(5, s * 40 + 3, 2, 5, 1.1, 0.6, 1, LEAF[0]));
  const n = 9;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * 2 - 1, y = 9 + 15 * u * u;
    p.push({ g: new THREE.BoxGeometry(6.6, 1.8, 21 - Math.abs(u) * 6), m: mat(u * 29, y, 0, 1.05, 1, 1, 0, 0, u * 0.72), color: [0xff8a7a, WHITE, 0x6fc3d6][i % 3] });
  }
  for (const s of [-1, 1]) for (const z of [-6, 0, 6]) p.push({ g: new THREE.CylinderGeometry(0.5, 0.5, 13, 4), m: mat(s * 34.5, 27, z * 0.5, 1, 1, 1, 0, 0, s * -0.95), color: 0xe2c37c });
  p.push(lump(5.4, -21, 19.5, 0, 1.1, 0.7, 1.5, 0xffe27a));
  return p;
}

// A stone sundial. The hand and its shadow are separate, and follow the day.
export function sundial() {
  const p = [cyl(19, 21, 5, 0, 2.5, 0, 0xb8b2a4, 20), cyl(7, 10, 18, 0, 13, 0, STONE, 14), cyl(18, 13, 5, 0, 24, 0, 0xe3dccb, 24), cyl(15, 15, 0.8, 0, 26.8, 0, WHITE, 24)];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.push(box(i % 3 ? 1 : 1.8, 0.8, i % 3 ? 2.6 : 4, Math.sin(a) * 12, 27.4, Math.cos(a) * 12, i % 3 ? 0xa39e92 : 0xd98a2c, a)); }
  p.push({ g: new THREE.ConeGeometry(7, 11, 3), m: mat(0, 32, -2, 0.16, 1, 1, 0, 0), color: GOLD });
  for (const [x, z] of [[-17, 9], [16, 12], [13, -13]]) p.push(lump(4.6, x, 3.5, z, 1, 0.7, 1, LEAF[1]), lump(2, x + 1, 7, z + 1, 1, 0.8, 1, BLOOMS[0]));
  return p;
}

// Half a barrel of water, with lilies.
export function lilytub() {
  const p = [cyl(20, 17, 17, 0, 8.5, 0, 0xb67c47, 20), cyl(18, 18, 1, 0, 16.4, 0, 0x5cc0de, 20)];
  for (const y of [4, 13]) p.push(cyl(y > 8 ? 20.2 : 18.4, y > 8 ? 19.6 : 17.9, 2.4, 0, y, 0, 0x6d7480, 20));
  for (const [x, z, r] of [[-7, 3, 7], [7, -5, 6.4], [6, 8, 5]]) p.push(cyl(r, r, 1.1, x, 17.6, z, 0x58ad4c, 14));
  for (const [x, z, c] of [[-7, 3, 0xffb3d1], [8, -5, 0xffffff]]) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.push(lump(2.6, x + Math.cos(a) * 3, 20, z + Math.sin(a) * 3, 1, 1.2, 1, c)); } p.push(lump(2, x, 21.5, z, 1, 1, 1, GOLD)); }
  p.push(cyl(0.9, 1.1, 26, -12, 26, -10, 0x6cb555, 6), cyl(2, 2, 9, -12, 37, -10, 0x7d4a2a, 8), cyl(0.9, 1.1, 20, -7, 24, -12, 0x6cb555, 6), cyl(1.8, 1.8, 7, -7, 33, -12, 0x7d4a2a, 8));
  return p;
}

// A blossom tree. Its leaves change with the season: see SEASON_LEAVES.
export const SEASON_LEAVES = { spring: [0xffb3d1, 0xffd0e2, 0xff9cc4], summer: [0x74c25c, 0x8ad06c, 0x5fae4e], autumn: [0xf2a03c, 0xe8743c, 0xf7c650], winter: [0xf4fbff, 0xe3f0f7, 0xffffff] };
export function blossom(season = 'spring') {
  const c = SEASON_LEAVES[season], p = [];
  p.push(cyl(6.5, 10, 38, 0, 19, 0, 0x8a5d39, 12), cyl(3.4, 5, 28, 13, 44, 2, 0x8a5d39, 9, 0, 0, -0.7), cyl(3.4, 5, 28, -13, 46, -2, 0x8a5d39, 9, 0, 0, 0.65), cyl(3, 5, 24, 0, 48, 6, 0x8a5d39, 9, 0.35));
  const heads = [[0, 80, 0, 23], [-23, 66, 2, 18], [23, 64, 3, 18], [3, 64, 18, 18], [-7, 66, -17, 18], [15, 78, -9, 15], [-15, 80, 9, 15]];
  heads.forEach(([x, y, z, r], i) => p.push({ ...lump(1, x, y, z, r, r * 0.82, r, c[i % 3]), g: new THREE.SphereGeometry(1, 14, 10) }));
  for (let i = 0; i < 22; i++) { const h = heads[i % 7], a = i * 2.4, u = 0.25 + ((i * 0.37) % 0.7), o = Math.sqrt(1 - u * u); p.push(lump(3.3, h[0] + Math.sin(a) * h[3] * o, h[1] + h[3] * 0.82 * u, h[2] + Math.cos(a) * h[3] * o, 1, 0.8, 1, i % 3 ? c[1] : season === 'spring' ? 0xffffff : c[2])); }
  // Petals or leaves lying on the grass.
  for (let i = 0; i < 14; i++) { const a = i * 2.2, r = 20 + ((i * 13) % 26); p.push(lump(2, Math.sin(a) * r, 0.7, Math.cos(a) * r * 0.9, 1.2, 0.25, 0.9, c[i % 3])); }
  return p;
}

// Two poles with a string of coloured bulbs between them; the bulbs are separate, to glow at night.
export function fairylights() {
  const p = [];
  for (const s of [-1, 1]) p.push(cyl(1.8, 2.4, 52, s * 42, 26, 0, DARK, 8), lump(3.6, s * 42, 53, 0, 1, 1, 1, GOLD), lump(4.6, s * 42, 2.4, 3, 1.2, 0.7, 1, LEAF[0]), lump(2, s * 40, 5.6, 5, 1, 0.8, 1, BLOOMS[s > 0 ? 1 : 0]));
  for (let i = 0; i < 8; i++) {
    const u0 = i / 4 - 1, u1 = (i + 1) / 4 - 1, y = (u) => 50 - 14 * (1 - u * u);
    p.push(cyl(0.6, 0.6, Math.hypot(10.5, y(u1) - y(u0)), ((u0 + u1) / 2) * 42, (y(u0) + y(u1)) / 2, 0, 0x4a5a48, 5, 0, 0, Math.PI / 2 + Math.atan2(y(u1) - y(u0), 10.5)));
  }
  return p;
}
export function bulbs() {
  const p = [];
  for (let i = 0; i < 9; i++) { const u = ((i + 0.5) / 9) * 2 - 1; p.push(lump(3.7, u * 42, 45.5 - 14 * (1 - u * u), 0, 1, 1.2, 1, [0xff7d7d, 0xffe27a, 0x86e08a, 0x8fd0ff, 0xe3a5ff][i % 5])); }
  return p;
}

// A garden gnome with a fishing rod. (Nobody has ever seen it move.)
export function gnome() {
  const p = [cyl(15, 17, 4, 0, 2, 0, 0x8fbf6a, 16)];
  p.push(lump(10, 0, 13, 0, 1, 1, 0.9, 0x4f8fc9), cyl(10, 10, 2.4, 0, 11, 0, DARK, 16), box(4, 3.4, 1.4, 0, 11, 9.8, GOLD));
  for (const s of [-1, 1]) p.push(lump(4.4, s * 5, 5, 5, 1, 0.7, 1.4, DARK), lump(3.4, s * 10, 15, 4, 1, 1.4, 1, 0x3f7fb9), lump(2.4, s * 10, 11.5, 7, 1, 1, 1, 0x8fd06a));
  p.push(lump(8, 0, 25, 0, 1.12, 0.85, 1, 0x8fd06a), lump(7, 0, 19.5, 5, 1, 1, 0.6, WHITE), lump(4.6, 0, 15, 6.5, 0.9, 1, 0.5, WHITE));
  for (const s of [-1, 1]) p.push(lump(3, s * 4.4, 30, 3, 1, 1, 1, 0x8fd06a), lump(1.9, s * 4.4, 30.4, 5, 1, 1, 0.6, WHITE), lump(1, s * 4.4, 30.4, 6.2, 1, 1, 0.5, 0x222222));
  p.push(cone(9, 22, 0, 41, -2, 0xe8574a, 16, -0.12), cyl(9.4, 9.4, 2.4, 0, 30.6, -2, 0xc9402f, 16));
  p.push({ g: new THREE.CylinderGeometry(0.6, 0.9, 32, 5), m: mat(15, 26, 10, 1, 1, 1, 0.5, 0, -0.3), color: PALE }, cyl(0.25, 0.25, 26, 20, 26, 18, 0xffffff, 4), lump(1.8, 20, 13, 18, 1, 0.8, 1, 0xe8574a));
  return p;
}
