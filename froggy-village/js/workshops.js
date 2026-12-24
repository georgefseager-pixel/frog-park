// The models of the workshops and the storehouse, and the finery that shows a building has
// been improved. Each is a list of simple shapes, joined into one mesh by buildings.js.
import * as THREE from '../lib/three.module.min.js';
import { TAU, mat, cyl, box, dome, lump, porthole, doorway } from './geo.js';
import { KINDS, CELL } from './town.js';

const WOOD = 0x9a6a3e, PALE = 0xc79a5e, DARK = 0x6f4a2c, CREAM = 0xf6ead0, ROPE = 0xe2c37c;
const ring = (r, tube, x, y, z, color, rx = 0, ry = 0, rz = 0) => ({ g: new THREE.TorusGeometry(r, tube, 6, 18), m: mat(x, y, z, 1, 1, 1, rx, ry, rz), color });
const cone = (r, h, x, y, z, color, seg = 18) => ({ g: new THREE.ConeGeometry(r, h, seg), m: mat(x, y, z), color });
const floor = (color, rx = 46, rz = 44) => ({ g: new THREE.CylinderGeometry(1, 1.03, 2.4, 26), m: mat(0, 1.2, 0, rx, 1, rz), color });

// A striped awning on two posts, sloping forward. It covers the back half of a workshop's yard.
function awning(p, w, x, y, z, a, b) {
  for (const s of [-1, 1]) {
    p.push(cyl(2.4, 2.8, y - 4, x + s * (w / 2 - 3), (y - 4) / 2, z + 12, PALE, 8));
    p.push(cyl(2.4, 2.8, y + 4, x + s * (w / 2 - 3), (y + 4) / 2, z - 12, PALE, 8));
  }
  const n = 7, d = w / n;
  for (let i = 0; i < n; i++) {
    const at = x - w / 2 + d * (i + 0.5), c = i % 2 ? a : b;
    p.push(box(d + 0.2, 3, 36, at, y, z, c, 0, 0.26));
    p.push(lump(d * 0.52, at, y - 5.6, z + 17.5, 1, 0.9, 0.35, c));
  }
}

// A rope walk: two posts with ropes strung between them, a big wooden wheel, coils and a stack of reeds.
export function ropewalk() {
  const p = [floor(0xd9c08c)];
  for (const x of [-34, 30]) {
    p.push(cyl(3, 3.6, 34, x, 17, -20, WOOD, 10));
    p.push(lump(4.2, x, 35, -20, 1, 0.8, 1, PALE));
  }
  for (const [y, c] of [[18, ROPE], [24, 0xd0ad62], [30, ROPE]]) p.push(cyl(1.5, 1.5, 64, -2, y, -20, c, 8, 0, 0, Math.PI / 2));
  // The wheel that does the twisting.
  p.push(ring(15, 2.4, -34, 24, -12, 0xc98a4a, 0, 0.15));
  for (let i = 0; i < 3; i++) p.push(cyl(1.3, 1.3, 29, -34, 24, -12, PALE, 6, 0, 0.15, (i * Math.PI) / 3));
  p.push(lump(3.6, -34, 24, -10, 1, 1, 1, DARK));
  // Finished coils, stacked like doughnuts.
  for (const [x, z, n, r] of [[26, 14, 3, 11], [-8, 22, 2, 9.5]]) for (let i = 0; i < n; i++) p.push(ring(r - i * 0.8, 3.6, x, 4 + i * 5.4, z, i % 2 ? 0xd0ad62 : ROPE, Math.PI / 2));
  for (let i = 0; i < 9; i++) p.push(cyl(2, 2.2, 34, -26 + (i % 3) * 5 - (i > 5 ? 0 : 1), 3.6 + Math.floor(i / 3) * 3.8, 10, [0x8fbf5a, 0x79ad4c, 0xa3c96b][i % 3], 7, Math.PI / 2, 0.12));
  return p;
}

// A pie: a crimped crust with a slit or two and a little glazed bug on top.
function pie(p, x, y, z, s = 1) {
  p.push(cyl(8.4 * s, 6.4 * s, 4 * s, x, y + 2 * s, z, 0xc98744, 16));
  p.push(ring(8 * s, 1.5 * s, x, y + 4.4 * s, z, 0xe9b567, Math.PI / 2));
  p.push(dome(7.6 * s, 4 * s, x, y + 3.8 * s, z, 0xf0c67c, 16));
  p.push(lump(1.9 * s, x, y + 8 * s, z, 1.4, 0.8, 1, 0x4d4a63));
}

// A pie kitchen: a domed clay oven with a glowing mouth, a table of pies, and a striped awning.
export function kitchen() {
  const p = [floor(0xe6cfa2)];
  p.push(cyl(25, 27, 8, -16, 6, -18, 0xb98f6e, 22));
  p.push(dome(24, 27, -16, 9, -18, 0xd98a5c, 22));
  p.push(cyl(9.5, 9.5, 5, -16, 16, 4, 0xf1d2ae, 18, Math.PI / 2 - 0.12));
  p.push(cyl(7.4, 7.4, 6.4, -16, 16, 4.2, 0xffffff, 18, Math.PI / 2 - 0.12, 0, 0, 1));
  p.push(cyl(5, 6, 20, -22, 40, -24, 0xb8683f, 12));
  p.push(cyl(7, 6.4, 4, -22, 50, -24, 0xe5a878, 12));
  awning(p, 42, 25, 38, -20, 0xf26d5b, 0xfff6e2);
  // A long table, with the day's baking set out to cool.
  p.push(box(40, 4, 17, 22, 16, 14, 0xc58a4e));
  for (const [x, z] of [[6, 8], [38, 8], [6, 20], [38, 20]]) p.push(cyl(1.8, 1.8, 15, x, 7.5, z, WOOD, 7));
  pie(p, 12, 18, 14); pie(p, 31, 18, 14);
  pie(p, 22, 1, -22, 1.2);
  // A sack of flour.
  p.push(lump(8, -36, 8, 22, 1, 1.2, 0.9, CREAM));
  p.push(ring(3, 1.2, -36, 16.4, 22, 0xc9a46a, Math.PI / 2));
  p.push(lump(3.4, -36, 18.6, 22, 1, 0.7, 1, CREAM));
  return p;
}

// A stoppered bottle.
function bottle(p, x, y, z, color, s = 1) {
  p.push(lump(5.4 * s, x, y + 5 * s, z, 1, 1, 1, color));
  p.push(cyl(1.9 * s, 2.4 * s, 6 * s, x, y + 11 * s, z, color, 10));
  p.push(cyl(2.4 * s, 2 * s, 3 * s, x, y + 15 * s, z, 0xb98350, 10));
  p.push(lump(1.5 * s, x - 2 * s, y + 6.6 * s, z + 4 * s, 1, 1.4, 0.5, 0xffffff));
}

// A tonic still: a round-bellied copper pot with a curly pipe, a cask, and a shelf of bright bottles.
export function still() {
  const p = [floor(0xcfd9b4)];
  p.push(cyl(17, 19, 9, -14, 5.5, -14, 0x9c948a, 16));
  p.push(cyl(11, 11, 4, -14, 7, 0, 0xffffff, 14, 0, 0, 0, 1));
  p.push(lump(18, -14, 24, -14, 1, 0.95, 1, 0xe08a4f));
  p.push(ring(18, 1.6, -14, 24, -14, 0xf5b77c, Math.PI / 2));
  p.push(cyl(5, 9, 12, -14, 43, -14, 0xe08a4f, 14));
  p.push(lump(6.4, -14, 50, -14, 1, 0.8, 1, 0xf5b77c));
  // The pipe, over and round into the cask.
  p.push(cyl(2, 2, 34, 3, 49, -14, 0xf5b77c, 8, 0, 0, Math.PI / 2 - 0.18));
  for (let i = 0; i < 3; i++) p.push(ring(7, 1.7, 22, 42 - i * 6, -14, 0xf5b77c, Math.PI / 2 + 0.18));
  p.push(cyl(11, 10, 24, 22, 14, -14, 0xa8713f, 16));
  for (const y of [8, 20]) p.push(cyl(11.4, 11.4, 2.4, 22, y, -14, 0x6d7480, 16));
  // The shelf.
  p.push(box(48, 3.4, 12, 6, 12, 24, PALE));
  for (const x of [-14, 26]) p.push(cyl(2, 2, 12, x, 6, 24, WOOD, 8));
  [0x8c6be0, 0x4fc3a1, 0xff7fa6, 0x5aa8ee].forEach((c, i) => bottle(p, -10 + i * 11, 13.6, 24, c, 0.82));
  for (const [x, z] of [[-38, 14], [-34, 24], [-42, 25]]) p.push(lump(5.6, x, 5, z, 1, 0.9, 1, z > 20 ? 0x6cb555 : 0x58ad4c), lump(2, x + 1, 10, z + 2, 1, 1, 1, 0xb9a2ff));
  return p;
}

// A brick kiln: a tall beehive of brick with a fire in its mouth, and neat stacks beside it.
export function kiln() {
  const p = [floor(0xdcb58c)];
  const tones = [0xc9694a, 0xd97d5b, 0xb95b40];
  for (let row = 0; row < 6; row++) {
    const r = [25, 25, 23.5, 20.5, 16, 11][row], n = Math.round(r * 0.52);
    p.push(cyl(r - 1.6, r - 0.6, 8.4, -12, 5 + row * 8, -14, 0x9c4d37, 20));
    for (let i = 0; i < n; i++) {
      const a = ((i + (row % 2) / 2) / n) * TAU;
      if (row < 2 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.42) continue;
      p.push(box((TAU * r) / n - 1.6, 6.6, 4, -12 + Math.sin(a) * (r - 1), 5 + row * 8, -14 + Math.cos(a) * (r - 1), tones[(i * 2 + row) % 3], a));
    }
  }
  p.push(cyl(8, 9, 9, -12, 54, -14, 0x9c4d37, 14));
  p.push(cyl(9.4, 9.4, 3, -12, 59, -14, 0xe39a79, 14));
  p.push(cyl(8, 8, 5, -12, 9, 9.4, 0xffffff, 16, Math.PI / 2, 0, 0, 1));
  // Bricks, stacked criss-cross to cool.
  for (const [cx, cz, h] of [[30, -12, 4], [28, 20, 3]]) for (let y = 0; y < h; y++) for (let i = 0; i < 3; i++) {
    const o = (i - 1) * 7;
    p.push(box(y % 2 ? 6 : 20, 5, y % 2 ? 20 : 6, cx + (y % 2 ? o : 0), 4.6 + y * 5.4, cz + (y % 2 ? 0 : o), tones[(i + y) % 3]));
  }
  // A basket of pebbles waiting.
  p.push(cyl(9, 7, 9, -30, 6, 24, 0xd9b98a, 14));
  for (let i = 0; i < 5; i++) p.push(lump(4, -30 + Math.cos(i * 1.3) * 4.5, 11.5, 24 + Math.sin(i * 1.3) * 4.5, 1, 0.8, 1, i % 2 ? 0xe3dccb : 0xb9b4a6));
  return p;
}

// A storehouse: a big barn on a stone foot, with a round green roof, wide doors and goods outside.
export function store() {
  const p = [];
  p.push(box(122, 8, 78, 0, 4, 0, 0xb8b2a4));
  p.push(box(114, 40, 70, 0, 27, 0, 0xe9bd7d));
  for (let i = 0; i < 9; i++) p.push(box(1.6, 38, 71, -48 + i * 12, 27, 0, 0xd2a061));
  // The roof: half a barrel laid on its side, with ribs and a leafy ridge.
  p.push({ g: new THREE.CylinderGeometry(1, 1, 126, 24, 1, false, 0, Math.PI), m: new THREE.Matrix4().multiplyMatrices(mat(0, 45, 0, 1, 34, 44), mat(0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2)), color: 0x5fae6b });
  for (const x of [-60, -30, 0, 30, 60]) p.push({ g: new THREE.TorusGeometry(1, 0.06, 6, 20, Math.PI), m: mat(x, 45, 0, 45, 35, 40, 0, Math.PI / 2), color: 0x4a9258 });
  for (const s of [-1, 1]) p.push({ g: new THREE.CircleGeometry(1, 20, 0, Math.PI), m: mat(s * 57.4, 45, 0, 43, 33, 1, 0, s * Math.PI / 2), color: 0xf4d6a0 });
  // Wide double doors with a cross on each.
  p.push(box(46, 34, 4, 0, 24, 34.6, 0x8a5d39));
  for (const s of [-1, 1]) {
    p.push(box(20, 30, 4, s * 10.6, 23, 36, 0x4f9d8a));
    for (const t of [-1, 1]) p.push(box(34, 2.8, 2, s * 10.6, 23, 38.4, 0xd8efe2, 0, 0, t * 0.98));
  }
  porthole(p, 0, 36, 60, 8, 0xf4d6a0);
  // Barrels, a crate and a sack by the wall.
  for (const [x, z, s] of [[-42, 42, 1], [-54, 36, 0.85]]) {
    p.push(cyl(8 * s, 7.4 * s, 18 * s, x, 9 * s, z, 0xb67c47, 14));
    for (const y of [4, 14]) p.push(cyl(8.4 * s, 8.4 * s, 2 * s, x, y * s, z, 0x6d7480, 14));
  }
  p.push(box(16, 14, 14, 42, 7, 42, 0xd9a865), box(17, 2, 15, 42, 11, 42, 0xb67c47), box(17, 2, 15, 42, 3, 42, 0xb67c47));
  p.push(lump(8, 57, 8, 40, 1, 1.15, 0.9, CREAM), lump(3, 57, 18, 40, 1, 0.8, 1, CREAM));
  return p;
}

// ---- finery ----

const FLAGS = [0xff6b6b, 0xffd84a, 0x5ec26a, 0x57b8ea, 0xc98bff];

// A line of little pennants between two points, sagging in the middle.
function bunting(p, x0, z0, x1, z1, y, n) {
  const ry = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, sag = 7 * (1 - (2 * u - 1) ** 2);
    p.push({ g: new THREE.ConeGeometry(4, 8.5, 3), m: mat(x0 + (x1 - x0) * u, y - sag - 3, z0 + (z1 - z0) * u, 1, 1, 0.35, Math.PI, ry), color: FLAGS[i % 5] });
  }
}
// A tub of flowers.
function tub(p, x, z, c, s = 1) {
  p.push(cyl(7 * s, 5.4 * s, 8 * s, x, 4 * s, z, 0xb8683f, 12));
  p.push(lump(7 * s, x, 10 * s, z, 1, 0.7, 1, 0x58ad4c));
  for (let i = 0; i < 4; i++) p.push(lump(2.7 * s, x + Math.cos(i * 1.6 + x) * 4.4 * s, 13.4 * s, z + Math.sin(i * 1.6 + x) * 4 * s, 1, 0.8, 1, i % 2 ? 0xffffff : c));
}
// A gold star on a pole, for the very best.
function star(p, x, y, z, s = 1) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + Math.PI / 2, r = i % 2 ? 4.4 : 9.4; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false, steps: 1 });
  p.push({ g, m: mat(x, y, z - 1.5 * s, s), color: 0xffc93c });
}

// What an improved building gains, level by level, on top of its own model: a carved post at
// each corner and flowers for the second, bunting, gold caps and a star for the third.
export function dressing(kind, level) {
  const k = KINDS[kind], p = [], w = (k.w * CELL) / 2 - 5, d = (k.h * CELL) / 2 - 5, gold = level > 2;
  const cap = gold ? 0xffc93c : 0x6cc04a;
  if (k.solid) {
    tub(p, -w * 0.62, d + 1, 0xff9ec4);
    tub(p, w * 0.62, d + 1, 0xffd84a);
    const top = k.tall;
    p.push(cyl(1.4, 1.8, 24, 0, top + 8, 0, WOOD, 8));
    if (gold) star(p, 0, top + 27, 0, 1.1);
    else p.push({ g: new THREE.ConeGeometry(6, 16, 3), m: mat(8, top + 14, 0, 1, 1, 0.3, 0, 0, -Math.PI / 2), color: 0xff6b6b });
    if (gold) bunting(p, -w, d + 2, w, d + 2, 40, 7);
    return p;
  }
  const h = gold ? 46 : 28;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const y = sz > 0 ? h * 0.62 : h; // low at the front, so the work can be seen
    p.push(cyl(2.8, 3.6, y, sx * w, y / 2, sz * d, WOOD, 9));
    p.push(cyl(3.6, 3.6, 2.4, sx * w, y * 0.7, sz * d, cap, 9));
    p.push(lump(5.2, sx * w, y + 2.4, sz * d, 1, 0.85, 1, cap));
  }
  if (gold) {
    bunting(p, -w, -d, w, -d, h - 3, Math.round(w / 7));
    star(p, 0, h + 3, -d, 1.15);
    p.push(cyl(1.2, 1.2, w * 2, 0, h - 2, -d, 0xf6ead0, 6, 0, 0, Math.PI / 2));
  }
  return p;
}
