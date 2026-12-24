// The models of the school, bandstand, café and diving board, of the three great works stage
// by stage, and of what the town stump gains in its later sizes. Lists of simple shapes,
// joined into single meshes by buildings.js.
import * as THREE from '../lib/three.module.min.js';
import { TAU, mat, cyl, box, dome, lump, ball, porthole, doorway } from './geo.js';

const WOOD = 0x9a6a3e, PALE = 0xc79a5e, DARK = 0x6f4a2c, CREAM = 0xf8efda, STONE = 0xc9c3b4, GOLD = 0xffc93c, BRICK = 0xcf7252;
const ring = (r, tube, x, y, z, color, seg = 26, rx = Math.PI / 2) => ({ g: new THREE.TorusGeometry(r, tube, 7, seg), m: mat(x, y, z, 1, 1, 1, rx), color });
const cone = (r, h, x, y, z, color, seg = 20) => ({ g: new THREE.ConeGeometry(r, h, seg), m: mat(x, y, z), color });
const floor = (color, rx, rz) => ({ g: new THREE.CylinderGeometry(1, 1.03, 2.4, 28), m: mat(0, 1.2, 0, rx, 1, rz), color });

// An open-air school: a big blackboard with sums on it, a bell, and rows of toadstool seats.
export function school() {
  const p = [floor(0xe4d0a4, 72, 47)];
  p.push(box(84, 40, 5, 10, 34, -40, 0x2f6b57));
  for (const y of [13, 55]) p.push(box(92, 4.4, 7, 10, y, -40, PALE));
  for (const x of [-34, 54]) p.push(box(4.4, 44, 7, x, 34, -40, PALE), cyl(3, 3.4, 16, x, 8, -40, WOOD, 8));
  // Chalk: a fly and a fly make two flies, and a wobbly frog.
  const chalk = (w, h, x, y, rz = 0) => p.push(box(w, h, 1, x, y, -37, 0xf7f7ee, 0, 0, rz));
  for (const x of [-20, -4]) { p.push(lump(3.4, x, 44, -37, 1, 1, 0.3, 0xf7f7ee)); chalk(6, 1.6, x - 3, 48, 0.6); chalk(6, 1.6, x + 3, 48, -0.6); }
  chalk(6, 1.4, -12, 44); chalk(1.4, 6, -12, 44); chalk(6, 1.4, 5, 46); chalk(6, 1.4, 5, 42);
  p.push(ring(5, 0.8, 16, 44, -37, 0xf7f7ee, 14, 0));
  p.push(ring(9, 0.9, 38, 34, -37, 0xffe48a, 18, 0), ring(3, 0.9, 32, 43, -37, 0xffe48a, 12, 0), ring(3, 0.9, 44, 43, -37, 0xffe48a, 12, 0));
  chalk(40, 1.3, -8, 32); chalk(34, 1.3, -11, 26); chalk(22, 1.3, -17, 20);
  // The bell on its post.
  p.push(cyl(2.4, 3, 56, -60, 28, -30, WOOD, 8), box(16, 3, 3, -54, 55, -30, WOOD), dome(6.5, 9, -48, 42, -30, GOLD, 14), lump(2, -48, 41.5, -30, 1, 1, 1, DARK));
  // Twelve toadstools to sit on.
  for (let i = 0; i < 12; i++) {
    const x = ((i % 4) - 1.5) * 27, z = 12 + Math.floor(i / 4) * 19;
    p.push(cyl(2.8, 3.4, 5, x, 3, z, CREAM, 8), dome(8, 4, x, 5, z, [0xe8685a, 0xf2a63c, 0x6fb6e8][Math.floor(i / 4)], 14));
  }
  // The teacher's desk, with an apple and a pile of books.
  p.push(box(20, 3, 12, -60, 15, 6, PALE), box(16, 14, 9, -60, 7, 6, WOOD), lump(3, -65, 19, 6, 1, 1, 1, 0xe8574a));
  p.push(box(9, 2.4, 7, -55, 17.6, 6, 0x4f8fc9, 0.3), box(9, 2.4, 7, -55, 20, 6, 0xe8a33c, -0.2));
  return p;
}

// A bandstand: a scalloped shell of a stage, open to the front, with bulbs round the rim.
export function band() {
  const p = [];
  p.push(cyl(46, 48, 4, 0, 2, 0, 0xb98350, 28), cyl(43, 43, 1, 0, 4.4, 0, 0xe3bb80, 28));
  // The shell: tall wedges fanned round the back, each a different sugared-almond colour.
  const tones = [0xffb3c7, 0xfff0d0, 0xa9dcf0];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI, x = Math.cos(a) * 38, z = -Math.sin(a) * 34, h = 34 + Math.sin(a) * 22;
    p.push(box(15.5, h, 4, x, h / 2 + 3, z, tones[i % 3], Math.PI / 2 - a, 0));
    p.push(lump(8.2, x, h + 3, z, 1, 0.9, 0.5, tones[i % 3]));
    p.push(lump(2.2, x * 0.94, h + 5, z * 0.94 + 2.4, 1, 1, 1, 0xffe27a));
  }
  // Steps, music stands and a drum.
  p.push(box(26, 2.4, 9, 0, 1.2, 48, 0xd9b98a));
  for (const x of [-26, 26]) p.push(cyl(1, 1, 16, x * 0.7, 12, 24, DARK, 6), box(11, 8, 1.4, x * 0.7, 21, 23, 0xfff6e2, 0, -0.5));
  p.push(cyl(9, 9, 11, 0, 10, -14, 0xe8574a, 18), cyl(9.6, 9.6, 1.6, 0, 15.6, -14, 0xffffff, 18), cyl(9.6, 9.6, 1.6, 0, 5, -14, GOLD, 18));
  return p;
}

// The café: a counter under a scalloped awning, a chimney with a kettle, and two toadstool tables.
export function cafe() {
  const p = [floor(0xe9d6b0, 72, 47)];
  p.push(box(104, 38, 10, 0, 21, -42, 0xf6e2ba));
  p.push(box(100, 15, 11, 0, 9.5, -12, 0x4fa38f), box(106, 3.2, 15, 0, 18.5, -12, PALE));
  for (let i = 0; i < 6; i++) p.push(box(13, 10, 1.4, -42 + i * 16.8, 9.5, -6, i % 2 ? 0x67bda8 : 0xd8efe2));
  // Shelves of jars and cups at the back.
  p.push(box(92, 2.4, 6, 0, 26, -35, WOOD));
  for (let i = 0; i < 8; i++) p.push(cyl(3.2, 3.2, 7, -40 + i * 11.4, 30.7, -35, [0xe8685a, 0xf2c14e, 0x6cb555, 0x7fb6e8][i % 4], 10), cyl(3.5, 3.5, 1.6, -40 + i * 11.4, 35, -35, CREAM, 10));
  // The awning, leaning out from the back wall so that the cook can be seen.
  const w = 11.2;
  for (let i = 0; i < 10; i++) {
    const x = -50.4 + i * w, c = i % 2 ? 0xfff6e2 : 0x59b7a3;
    p.push(box(w + 0.2, 2.6, 22, x, 44, -36, c, 0, 0.3), lump(w * 0.52, x, 39.6, -25.6, 1, 0.9, 0.4, c));
  }
  p.push(cyl(5, 6, 26, 40, 54, -44, BRICK, 12), cyl(7, 6, 4, 40, 67, -44, 0xe5a878, 12));
  // Treats on the counter, and a steaming pot.
  for (const [x, c] of [[-34, 0xf0c67c], [-20, 0xffa9bf], [28, 0xf0c67c]]) p.push(cyl(6, 5, 2, x, 21, -11, 0xffffff, 14), dome(5, 5, x, 22, -11, c, 12), lump(1.5, x, 27.5, -11, 1, 1, 1, 0xe8574a));
  p.push(cyl(6.5, 5.5, 9, 42, 24.5, -11, 0x6d7480, 14), lump(1.8, 42, 31, -11, 1, 1, 1, DARK));
  // Two toadstool tables with four seats each.
  for (const x of [-42, 42]) {
    p.push(cyl(4, 5.4, 11, x, 6, 22, CREAM, 12), dome(17, 6, x, 11, 22, 0xe8574a, 22), cyl(17, 16, 1.8, x, 11, 22, 0xfff0d2, 22));
    for (const [a, r] of [[0.5, 9], [2.4, 10], [4.2, 8], [5.6, 11]]) p.push(lump(2.2, x + Math.cos(a) * r, 15.4, 22 + Math.sin(a) * r, 1, 0.5, 1, 0xffffff));
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; p.push(cyl(5.4, 4.6, 5, x + Math.cos(a) * 27, 3.4, 22 + Math.sin(a) * 20, PALE, 12)); }
  }
  return p;
}

// A diving board, reaching out along +z: buildings.js turns it to face the water.
export function board(high = 34) {
  const p = [];
  for (const s of [-1, 1]) {
    p.push(cyl(2.4, 2.8, high + 14, s * 9, (high + 14) / 2, -36, WOOD, 8));
    p.push(cyl(2.6, 3.2, high, s * 10, high / 2, -4, WOOD, 8));
    p.push(box(2, 2, 34, s * 9, high + 13, -21, 0xf6c95a));
  }
  for (let y = 7; y < high; y += 7) p.push(box(17, 2, 2.4, 0, y, -37, PALE));
  p.push(box(18, 2.4, 4, 0, high * 0.5, -4, PALE));
  // The board: striped, and bending a little at the tip.
  for (let i = 0; i < 7; i++) p.push(box(17, 2.6, 11.6, 0, high - 2 - (i > 4 ? (i - 4) * 0.7 : 0), -34 + i * 11.4, i % 2 ? 0xffffff : 0x4fb3e0));
  p.push(lump(6, -26, 3.5, -26, 1, 0.8, 1, STONE), lump(4.4, 24, 2.6, -30, 1, 0.8, 1, 0xb0aa9b));
  // A rubber ring, leaning on the leg.
  p.push(ring(9, 3.4, 20, 11, -8, 0xff7d6b, 18, 0.25), ring(9, 3.5, 20, 11, -8, 0xff7d6b, 18, 0.25));
  return p;
}

// ---- the great works ----
// Each is a list of stages: { base, top, parts }. A stage rises from its base as it is built.

function windmill() {
  const foot = [], tower = [], cap = [];
  foot.push(cyl(66, 69, 6, 0, 3, 0, 0xb8b2a4, 30), cyl(55, 58, 9, 0, 9, 0, STONE, 28));
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; foot.push(lump(9, Math.sin(a) * 60, 6, Math.cos(a) * 60, 1, 0.7, 1, [0xdad3c3, 0xa39e92, 0xcabfa8][i % 3])); }
  foot.push(box(26, 5, 16, 0, 2.5, 66, 0xdad3c3));
  tower.push(cyl(33, 49, 104, 0, 64, 0, 0xfdf4e0, 28));
  for (const [y, r] of [[32, 45.6], [62, 41], [92, 36.2]]) tower.push(ring(r, 2, 0, y, 0, BRICK));
  doorway(tower, 47.5, 26, 36, 0x4f8f9d);
  for (const [a, y, r] of [[0.75, 58, 41], [-0.75, 58, 41], [0, 78, 38], [0.8, 92, 35.6], [-0.8, 92, 35.6]]) porthole(tower, a, r, y, 6.5, 0xe5a878);
  // A gallery to walk round, and sacks by the door.
  tower.push(cyl(47, 45, 3.4, 0, 47, 0, WOOD, 28));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; tower.push(cyl(1.2, 1.2, 10, Math.sin(a) * 45, 53, Math.cos(a) * 45, PALE, 6)); }
  tower.push(ring(45, 1.4, 0, 58, 0, PALE, 30));
  for (const [x, z] of [[-36, 46], [-46, 38]]) tower.push(lump(8.5, x, 9, z, 1, 1.15, 0.9, 0xf0e2c0), lump(3, x, 19, z, 1, 0.8, 1, 0xf0e2c0));
  cap.push(cyl(39, 36, 6, 0, 119, 0, PALE, 28), dome(38, 36, 0, 121, 0, 0xe8685a, 28));
  for (const [a, up, r] of [[0.7, 0.45, 6], [-0.8, 0.5, 5], [2.2, 0.4, 6], [3.6, 0.6, 5], [0, 0.85, 5], [5, 0.3, 6]]) {
    const out = Math.sqrt(1 - up * up) * 0.97;
    cap.push(ball(r, Math.sin(a) * 38 * out, 121 + 36 * up * 0.95, Math.cos(a) * 38 * out, 1, 0.7, 1, { color: 0xfffaf0, w: 9, h: 6 }));
  }
  cap.push(cyl(4.4, 5, 24, 0, 128, 41, DARK, 12, Math.PI / 2), lump(3.4, 0, 159, 0, 1, 1, 1, GOLD));
  return [{ base: 0, top: 14, parts: foot }, { base: 12, top: 118, parts: tower }, { base: 116, top: 160, parts: cap }, { base: 128, top: 160, parts: [lump(1, 0, 128, 40, 1, 1, 1, DARK)] }];
}
// The four sails, which turn: centred on the hub.
export function sails() {
  const p = [lump(8, 0, 0, 4, 1, 1, 0.8, GOLD), cyl(6, 6, 6, 0, 0, 0, DARK, 14, Math.PI / 2)];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU, c = Math.cos(a), s = Math.sin(a), at = (x, y) => [x * c - y * s, x * s + y * c];
    const bar = (w, h, d, x, y, z, color) => { const [px, py] = at(x, y); p.push(box(w, h, d, px, py, z, color, 0, 0, a)); };
    bar(4.4, 78, 4, 0, 40, 0, WOOD);
    bar(22, 56, 1.6, 12, 48, -1.4, 0xfff6e2);
    for (let k = 0; k < 5; k++) bar(23, 1.8, 2.6, 12, 22 + k * 13, 0, PALE);
    bar(1.8, 56, 2.6, 23, 48, 0, PALE);
    bar(22, 7, 2, 12, 72, -0.6, [0xe8685a, 0x59b7a3, 0xf2c14e, 0x7fb6e8][i]);
  }
  return p;
}

function lighthouse() {
  const foot = [], low = [], high = [], gallery = [], lamp = [];
  foot.push(cyl(64, 70, 8, 0, 4, 0, 0xa7a294, 26));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.1; foot.push({ g: new THREE.DodecahedronGeometry(13 + (i % 3) * 3, 0), m: mat(Math.sin(a) * 58, 6, Math.cos(a) * 58, 1, 0.8, 1, 0, i), color: [0xb9b4a6, 0xcfc9b9, 0x9d988b][i % 3] }); }
  foot.push(cyl(50, 53, 9, 0, 12, 0, STONE, 28), box(26, 7, 22, 0, 3.5, 64, 0xdad3c3));
  const r = (y) => 45 - (y - 16) * 0.105; // how wide the tower is at a height
  const course = (list, y0, y1, color) => list.push(cyl(r(y1), r(y0), y1 - y0, 0, (y0 + y1) / 2, 0, color, 30));
  const RED = 0xe2574c, WHITE = 0xfdf8ec;
  course(low, 16, 56, WHITE); course(low, 56, 92, RED);
  doorway(low, 43.5, 26, 36, 0x3f7fa6);
  porthole(low, 0.85, r(44) - 0.4, 44, 6.5, 0xd8d1c0); porthole(low, -0.85, r(44) - 0.4, 44, 6.5, 0xd8d1c0); porthole(low, 0, r(76) - 0.4, 76, 7, WHITE);
  course(high, 92, 128, WHITE); course(high, 128, 164, RED);
  porthole(high, 0.5, r(110) - 0.4, 110, 6, 0xd8d1c0); porthole(high, -0.5, r(146) - 0.4, 146, 6, WHITE);
  gallery.push(cyl(42, 30, 8, 0, 168, 0, 0xd8d1c0, 28), cyl(43, 43, 3, 0, 173, 0, WOOD, 28));
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; gallery.push(cyl(1.2, 1.2, 13, Math.sin(a) * 40, 181, Math.cos(a) * 40, 0x4a5568, 6)); }
  gallery.push(ring(40, 1.5, 0, 187, 0, 0x4a5568, 30), ring(40, 1, 0, 181, 0, 0x4a5568, 30));
  // The lamp room: glass all round, a red cap and a golden ball.
  lamp.push(cyl(21, 23, 5, 0, 177, 0, 0x4a5568, 20), cyl(19, 19, 28, 0, 193, 0, 0xffffff, 20, 0, 0, 0, 1));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; lamp.push(cyl(1.3, 1.3, 28, Math.sin(a) * 19.6, 193, Math.cos(a) * 19.6, 0x4a5568, 6)); }
  lamp.push(cyl(26, 24, 4, 0, 208, 0, 0x4a5568, 22), dome(25, 22, 0, 210, 0, RED, 22), cyl(1.4, 1.4, 14, 0, 236, 0, 0x4a5568, 8), lump(4.4, 0, 244, 0, 1, 1, 1, GOLD));
  return [{ base: 0, top: 16, parts: foot }, { base: 16, top: 92, parts: low }, { base: 92, top: 164, parts: high }, { base: 164, top: 190, parts: gallery }, { base: 174, top: 248, parts: lamp }];
}

function fountain() {
  const basin = [], plinth = [], frog = [], gilt = [];
  const JADE = 0x5cb487, LIGHT = 0xbfe6b8, DEEP = 0x44956d;
  basin.push(cyl(94, 97, 5, 0, 2.5, 0, 0xb8b2a4, 40), ring(84, 8, 0, 9, 0, 0xe3dccb, 44), ring(84, 5, 0, 16, 0, 0xf3eddd, 44), cyl(80, 80, 4, 0, 7, 0, 0x8fbfca, 40));
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; basin.push(lump(7, Math.sin(a) * 92, 7, Math.cos(a) * 92, 1, 0.8, 0.8, [0xcabfa8, 0xa7a294][i % 2])); }
  plinth.push(cyl(40, 46, 16, 0, 14, 0, STONE, 28), cyl(46, 42, 6, 0, 25, 0, 0xf3eddd, 28));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; plinth.push(lump(9, Math.sin(a) * 45, 14, Math.cos(a) * 45, 1, 0.9, 0.7, 0xe3dccb)); }
  // Lily pads and flowers on the water.
  for (const [a, r] of [[0.5, 64], [1.9, 66], [3.5, 62], [4.6, 68], [5.7, 63]]) plinth.push(cyl(9.5, 9.5, 1.4, Math.sin(a) * r, 10, Math.cos(a) * r, 0x58ad4c, 16), lump(3.6, Math.sin(a) * r + 2, 12.4, Math.cos(a) * r, 1, 0.8, 1, 0xffb3d1));
  // The great frog itself, sitting up and smiling, with its hands on its knees.
  frog.push(lump(1, 0, 62, 0, 38, 35, 34, JADE), lump(1, 0, 58, 10, 29, 28, 27, LIGHT), lump(1, 0, 101, 4, 34, 25, 30, JADE), lump(1, 0, 95, 12, 27, 16, 24, LIGHT));
  for (const s of [-1, 1]) {
    frog.push(lump(1, s * 34, 41, 10, 17, 13, 27, JADE), lump(1, s * 33, 31, 34, 13, 5, 17, DEEP));
    for (const t of [-1, 0, 1]) frog.push(lump(3.8, s * 33 + t * 8, 30, 50, 1, 0.8, 1, DEEP));
    frog.push(cyl(6, 7.5, 40, s * 32, 60, 21, JADE, 12, 0.5, 0, s * 0.22), lump(8, s * 35, 44, 32, 1, 0.7, 1.1, DEEP));
    frog.push(lump(13, s * 19, 122, 8, 1, 1, 1, JADE), lump(9.6, s * 19, 124, 13.5, 1, 1, 0.8, 0xffffff), lump(5.4, s * 18, 124, 19.6, 1, 1.1, 0.6, 0x23302a), lump(1.8, s * 16.4, 126.6, 23, 1, 1, 1, 0xffffff));
    frog.push(lump(5, s * 25, 97, 25, 1, 0.6, 0.5, 0xff9fae));
  }
  frog.push({ g: new THREE.TorusGeometry(17, 1.7, 6, 20, Math.PI * 0.8), m: mat(0, 106, 29.5, 1, 0.62, 1, 0, 0, Math.PI * 1.1), color: DEEP });
  // Gilding: a crown, a chain, and gold on the rim.
  gilt.push(cyl(17, 15, 9, 0, 131, -1, GOLD, 22));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; gilt.push({ ...cone(4.6, 13, 0, 0, 0, GOLD, 10), m: mat(Math.sin(a) * 15, 141, -1 + Math.cos(a) * 15) }, lump(2.6, Math.sin(a) * 15, 148.5, -1 + Math.cos(a) * 15, 1, 1, 1, [0xe8574a, 0x7fd0ff, 0x8ce07a][i % 3])); }
  gilt.push(ring(84.5, 2.4, 0, 20.5, 0, GOLD, 44), ring(44, 2.2, 0, 28.4, 0, GOLD, 32));
  gilt.push({ g: new THREE.TorusGeometry(31, 2.4, 7, 30), m: mat(0, 82, 5, 1, 0.9, 1, Math.PI / 2 - 0.25), color: GOLD }, lump(6.5, 0, 74, 37, 1, 1, 0.6, GOLD), lump(3.4, 0, 74, 40.5, 1, 1, 0.6, 0xe8574a));
  return [{ base: 0, top: 20, parts: basin }, { base: 8, top: 28, parts: plinth }, { base: 28, top: 136, parts: frog }, { base: 20, top: 150, parts: gilt }, { base: 8, top: 150, parts: [{ g: new THREE.CylinderGeometry(77, 77, 2, 40), m: mat(0, 10, 0), color: 0x62c6e6 }] }];
}
export const GREAT = { windmill, lighthouse, fountain };

// Poles and planks round a great work while it goes up: a hundred high, stretched to fit.
export function scaffold(r) {
  const p = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.39, b = ((i + 1) / 8) * TAU + 0.39, x = Math.sin(a) * r, z = Math.cos(a) * r, x1 = Math.sin(b) * r, z1 = Math.cos(b) * r;
    p.push(cyl(2, 2.4, 108, x, 54, z, PALE, 7));
    const len = Math.hypot(x1 - x, z1 - z), ry = Math.atan2(x1 - x, z1 - z) + Math.PI / 2;
    for (const y of [36, 72, 102]) p.push(box(len, 1.8, 7, (x + x1) / 2, y, (z + z1) / 2, WOOD, ry));
  }
  return p;
}

// ---- the stump, in its later sizes ----

export function grandStump(n) {
  const p = [];
  if (n === 4) {
    // Market day: a striped awning over the door and lanterns either side.
    for (let i = 0; i < 6; i++) p.push(box(8.2, 2.4, 20, -20 + i * 8, 41, 50, i % 2 ? 0xfff6e2 : 0xf26d5b, 0, 0.42), lump(4.2, -20 + i * 8, 36, 59, 1, 0.9, 0.4, i % 2 ? 0xfff6e2 : 0xf26d5b));
    for (const s of [-1, 1]) p.push(cyl(1.3, 1.6, 34, s * 34, 17, 54, DARK, 7), lump(5.5, s * 34, 37, 54, 1, 1.1, 1, 0xffd86b), cyl(3, 4, 3, s * 34, 43, 54, 0xe8574a, 10));
  } else if (n === 5) {
    // A second turret with a yellow cap.
    p.push(cyl(9, 11, 30, -24, 76, -10, 0xfff0d2, 14), dome(17, 14, -24, 90, -10, 0xf2b23c, 18));
    for (const [a, u] of [[0.4, 0.5], [2.4, 0.4], [4.4, 0.6]]) { const o = Math.sqrt(1 - u * u) * 0.95; p.push(ball(3.2, -24 + Math.sin(a) * 17 * o, 90 + 14 * u, -10 + Math.cos(a) * 17 * o, 1, 0.8, 1, { color: 0xfffaf0, w: 8, h: 6 })); }
    p.push(cyl(4, 4, 2, -24, 78, 0, 0xffffff, 12, Math.PI / 2, 0, 0, 1));
  } else if (n === 6) {
    // Long banners down the front, and a gilded rail round the top.
    p.push(ring(40, 1.6, 0, 66, 0, GOLD, 30));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.push(cyl(1.1, 1.1, 8, Math.sin(a) * 40, 62, Math.cos(a) * 40, GOLD, 6)); }
    for (const [a, c] of [[0.62, 0x5aa8ee], [-0.62, 0x8c6be0]]) p.push(box(11, 26, 1.6, Math.sin(a) * 46, 45, Math.cos(a) * 46, c, a), { g: new THREE.OctahedronGeometry(3.6, 0), m: mat(Math.sin(a) * 47.4, 48, Math.cos(a) * 47.4, 1, 1, 0.4, 0, a), color: GOLD });
  } else if (n === 7) {
    // A golden crown over it all.
    p.push(cyl(13, 11.5, 8, 8, 109, 6, GOLD, 20));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.push({ g: new THREE.ConeGeometry(3.8, 11, 9), m: mat(8 + Math.sin(a) * 11.4, 118, 6 + Math.cos(a) * 11.4), color: GOLD }, lump(2.1, 8 + Math.sin(a) * 11.4, 124.4, 6 + Math.cos(a) * 11.4, 1, 1, 1, [0xe8574a, 0x7fd0ff][i % 2])); }
  }
  return p;
}
