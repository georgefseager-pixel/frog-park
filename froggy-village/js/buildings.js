// The buildings as chunky toy models. Each is made once from simple shapes and
// joined into a single mesh; windows are a second material so they can light up at night.
import * as THREE from '../lib/three.module.min.js';
import { TAU, merge, mat, ball, cyl, box, dome, lump, porthole, doorway } from './geo.js';
import { school, band, cafe, board, GREAT, sails, scaffold, grandStump } from './landmarks.js';
import { picket, arch, topiary, pinwheels, pinwheel, PINWHEELS, hammock, sundial, lilytub, blossom, fairylights, bulbs, gnome } from './pretty.js';
import { seasonOf } from './seasons.js';
import { dress } from './yearlook.js';
import { boardOf, BOARD_HIGH } from './outings.js';
import { ropewalk, kitchen, still, kiln, store, dressing } from './workshops.js';
import { KINDS, CELL, UPGRADES, rect, bedsOf, tierOf, hpOf, dayFrac, NIGHT_AT } from './town.js';
import { areaAt } from './world.js';
import { today, EGG_DAYS, plotSpot } from './lives.js';
import { paintFace } from './faces.js';
import { lookKey } from './coats.js';

// Each neighbourhood builds its mushroom houses its own way: red caps in the meadow, mossy
// teal ones in the marsh, and golden ones with a warm stone wall up on the hill.
const CAPS = {
  home: { wall: 0xfff0d2, cap: 0xe8574a, gill: 0xffdfb8, dot: 0xfffaf0, door: 0x9a6a3e },
  marsh: { wall: 0xe6efd8, cap: 0x3f9c97, gill: 0xc3e0c4, dot: 0xe3f7dc, door: 0x5d6f4a, moss: 0x79b35a },
  hill: { wall: 0xe4dccb, cap: 0xeda23c, gill: 0xf7dca6, dot: 0xfff6dc, door: 0x7a5a86 },
};
function house(area = 'home') {
  const p = [], look = CAPS[area];
  const cream = look.wall, red = look.cap;
  p.push(cyl(29, 35, 50, 0, 25, 0, cream, 22));
  p.push(cyl(55, 49, 6, 0, 43, 0, look.gill, 26));
  p.push(dome(56, 46, 0, 45, 0, red, 28));
  // White spots, half sunk into the cap.
  for (const [a, up, r] of [[0.5, 0.55, 8.5], [2.0, 0.42, 7], [3.5, 0.6, 9], [5.0, 0.4, 7.5], [1.2, 0.86, 6.5], [4.2, 0.9, 6], [5.9, 0.72, 6.5], [2.9, 0.2, 5.5], [0.0, 0.22, 5.5]]) {
    const out = Math.sqrt(1 - up * up) * 0.95;
    p.push(ball(r, Math.sin(a) * 56 * out, 45 + 46 * up * 0.95, Math.cos(a) * 56 * out, 1, 0.8, 1, { color: look.dot, w: 10, h: 7 }));
  }
  if (look.moss) for (const [a, d, r] of [[0.2, 30, 11], [2.4, 26, 13], [4.6, 34, 10]]) p.push(lump(r, Math.sin(a) * d, 89 - d * 0.3, Math.cos(a) * d, 1.2, 0.35, 1, look.moss));
  doorway(p, 31.5, 20, 34, look.door);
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

// A little round pond ringed with pebbles, for eggs and tadpoles.
function nursery() {
  const p = [];
  p.push(cyl(44, 46, 3, 0, 1.5, 0, 0x8d6b45, 30));
  p.push(cyl(39, 39, 1.2, 0, 3.4, 0, 0x7fd0e2, 30));
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    p.push(lump(6 + (i % 3), Math.sin(a) * 43, 3.5, Math.cos(a) * 43, 1.2, 0.7, 1, [0xd9d2c3, 0xc9c0ae, 0xe6dfd0][i % 3]));
  }
  // A lily pad with a flower, and a tuft of reeds at the back.
  p.push(cyl(9, 9, 0.8, -18, 4.2, -14, 0x5fae55, 18));
  p.push(lump(3, -18, 6, -14, 1, 0.8, 1, 0xff9ec4));
  p.push(cyl(7, 7, 0.8, 22, 4.2, 10, 0x6cbb5c, 16));
  for (const [x, z, h] of [[26, -30, 26], [31, -24, 20], [20, -34, 22]]) {
    p.push({ g: new THREE.CylinderGeometry(0.8, 1.1, h, 5).translate(0, h / 2, 0), m: mat(x, 3, z, 1, 1, 1, 0.08), color: 0x5fa34c });
    p.push({ g: new THREE.CapsuleGeometry(2.2, 6, 3, 8).translate(0, h - 6, 0), m: mat(x, 3, z, 1, 1, 1, 0.08), color: 0x8a5632 });
  }
  return p;
}

// A quiet green plot inside a white picket fence, with a little tree at the back.
function graveyard() {
  const p = [];
  p.push(box(144, 1.4, 94, 0, 0.7, 0, 0x5aa65a));
  fence(p, 148, 98, 0xf4f1e6);
  p.push(cyl(3, 3.8, 30, -60, 15, -36, 0x8a5d39, 8));
  p.push(lump(17, -60, 38, -36, 1, 0.85, 1, 0x4f9d4f));
  p.push(lump(12, -50, 33, -30, 1, 0.8, 1, 0x5fae55));
  for (const [x, z, c] of [[62, -38, 0xffffff], [-64, 38, 0xffd84a], [64, 36, 0xff9ec4]]) {
    p.push(lump(5, x, 3, z, 1, 0.6, 1, 0x4fa551));
    p.push(lump(2.2, x, 6, z, 1, 0.8, 1, c));
  }
  return p;
}

// A round stone well with a little tiled roof and a bucket.
function well() {
  const p = [];
  const stone = 0xb9b6ad, pale = 0xd3d0c4, wood = 0x9a6a3e;
  p.push(cyl(17, 18.5, 15, 0, 7.5, 0, stone, 16));
  p.push(cyl(18.5, 18.5, 3, 0, 15.5, 0, pale, 16));
  p.push(cyl(13.5, 13.5, 1, 0, 16.6, 0, 0x4fb4d0, 16));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    p.push(lump(4.2, Math.sin(a) * 17.6, 5 + (i % 2) * 5, Math.cos(a) * 17.6, 1, 0.7, 0.5, i % 2 ? pale : 0xa5a29a));
  }
  p.push(cyl(1.8, 2, 30, -15, 28, 0, wood, 7));
  p.push(cyl(1.8, 2, 30, 15, 28, 0, wood, 7));
  p.push(cyl(1.3, 1.3, 30, 0, 36, 0, 0x7a5236, 7, 0, 0, Math.PI / 2));
  p.push({ g: new THREE.ConeGeometry(23, 12, 4), m: mat(0, 47, 0, 1, 1, 0.8, 0, Math.PI / 4), color: 0xe8574a });
  // The bucket, hanging on its rope.
  p.push(cyl(0.5, 0.5, 9, 3, 31, 0, 0xf2e6c8, 5));
  p.push(cyl(4.2, 3.4, 6, 3, 24, 0, 0xc79a5e, 10));
  p.push(cyl(4.4, 4.4, 1, 3, 26.6, 0, 0x8a5d39, 10));
  return p;
}

// Neat rows of herbs in a raised bed, some in flower.
function herbs() {
  const p = [];
  p.push(box(92, 4, 88, 0, 2, 0, 0x9b7448));
  p.push(box(84, 1.2, 80, 0, 4.2, 0, 0x6f4f31));
  for (const [x, z] of [[-46, -44], [46, -44], [-46, 44], [46, 44]]) p.push(cyl(4.5, 5, 10, x, 5, z, 0xc79a5e, 8));
  const leaf = [0x58ad4c, 0x6cb555, 0x4f9d47, 0x7fc46a];
  const bloom = [0xb9a2ff, 0xffffff, 0xffd84a, 0xff9ec4];
  let n = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const x = -32 + col * 16 + (row % 2) * 3, z = -29 + row * 19.5;
      const h = 6 + ((n * 7) % 5);
      p.push(lump(6.2, x, 4.5 + h * 0.5, z, 1, 0.5 + h * 0.07, 1, leaf[n % 4]));
      p.push(lump(3.6, x + 3, 6 + h, z - 2, 1, 1, 1, leaf[(n + 1) % 4]));
      if (n % 3 !== 1) p.push(lump(2.2, x - 1, 9.5 + h, z + 1, 1, 0.8, 1, bloom[row]));
      n++;
    }
  }
  // A basket for the pickings.
  p.push(cyl(7, 5.5, 7, 34, 8, 34, 0xd9b98a, 12));
  p.push(lump(5.5, 34, 12, 34, 1, 0.5, 1, 0x6cb555));
  return p;
}

// A round white hut with a soft green roof and a red cross over the door.
function clinic() {
  const p = [];
  const wall = 0xfdfaf2, roof = 0x8fd0b0, cross = 0xe8574a;
  p.push(cyl(33, 36, 44, 0, 22, 0, wall, 24));
  p.push(cyl(46, 42, 5, 0, 44, 0, 0xe6f4ea, 26));
  p.push(dome(46, 38, 0, 46, 0, roof, 28));
  p.push(lump(6, 0, 84, 0, 1, 0.8, 1, 0xfdfaf2));
  doorway(p, 33.5, 20, 32, 0x7fb89c, 0xfdfaf2);
  p.push(lump(13, 0, 0.5, 45, 1, 0.22, 0.7, 0xcfc6b4));
  porthole(p, 1.0, 33, 27, 6.5, 0x8fd0b0);
  porthole(p, -1.0, 33, 27, 6.5, 0x8fd0b0);
  // The sign: a white disc with a red cross, tipped forward on the roof over the door.
  p.push(cyl(11, 11, 2.5, 0, 58, 33, 0xffffff, 20, 1.05));
  p.push(box(14, 4.6, 2, 0, 58.6, 34.2, cross, 0, 1.05 - Math.PI / 2));
  p.push(box(4.6, 14, 2, 0, 58.6, 34.2, cross, 0, 1.05 - Math.PI / 2));
  return p;
}

// ---- against the rabbits ----

// A bramble hedge: a row of dark green lumps with thorns and a few berries.
function hedge() {
  const p = [];
  const greens = [0x3f8f3a, 0x4ea245, 0x367f33];
  for (let i = 0; i < 7; i++) {
    const x = -20 + (i % 4) * 13.5 + (i > 3 ? 6 : 0), z = i > 3 ? 8 : -6;
    p.push(lump(13 - (i % 2) * 2, x, 13 + (i % 3) * 3, z, 1, 1.05, 1, greens[i % 3]));
  }
  p.push(lump(12, 0, 25, 0, 1.4, 0.8, 1, 0x47973f));
  for (const [x, y, z] of [[-14, 22, 15], [9, 27, 13], [19, 16, 14], [-3, 31, 6], [-22, 12, 12]]) p.push(lump(2.4, x, y, z, 1, 1, 1, 0x7b2d5a));
  for (const [x, y, z, rz] of [[-8, 20, 16, 0.6], [13, 12, 16, -0.5], [2, 30, 11, 0.2]]) {
    p.push({ g: new THREE.ConeGeometry(1.4, 5, 5), m: mat(x, y, z, 1, 1, 1, Math.PI / 2.4, 0, rz), color: 0xe9e3c4 });
  }
  return p;
}

// A snare: a loop of plaited reed on a bent stick, pegged to the ground.
function snare() {
  const p = [];
  const reed = 0xc9b06a, stick = 0x8a5d39;
  p.push({ g: new THREE.TorusGeometry(14, 1.6, 6, 22), m: mat(0, 1.6, 2, 1, 1, 1, Math.PI / 2), color: reed });
  p.push(cyl(1.6, 2, 26, -16, 11, -10, stick, 6, 0, 0, 0.35));
  p.push(cyl(0.6, 0.6, 22, -8, 18, -4, reed, 5, 0.4, 0, -1.1));
  for (const [x, z] of [[14, 2], [-14, 2], [0, 16], [0, -12]]) p.push(cyl(1.2, 0.5, 6, x, 2, z, stick, 5));
  p.push(lump(3, -18, 2, -12, 1, 0.6, 1, 0x8e8b82));
  return p;
}

// A guard post: a little sandy yard with a spear rack, a straw target and a flag.
function guard() {
  const p = [];
  const wood = 0x9a6a3e, straw = 0xe8c862;
  p.push(cyl(42, 44, 2, 0, 1, 2, 0xd8c08a, 22));
  // The rack, with reed spears leaning in it.
  p.push(box(40, 3, 3, -18, 20, -30, wood));
  p.push(cyl(1.8, 2, 24, -36, 12, -30, wood, 6));
  p.push(cyl(1.8, 2, 24, 0, 12, -30, wood, 6));
  for (let i = 0; i < 4; i++) {
    p.push(cyl(0.9, 0.9, 40, -30 + i * 8, 20, -27, 0xc9b06a, 5, -0.2, 0, 0.06 * (i - 1.5)));
    p.push({ g: new THREE.ConeGeometry(2, 6, 5), m: mat(-30 + i * 8 + 0.06 * (i - 1.5) * -20, 41, -23, 1, 1, 1, -0.2), color: 0xd8d4c8 });
  }
  // A straw target on a post.
  p.push(cyl(1.8, 2, 22, 26, 11, -22, wood, 6));
  p.push(cyl(12, 12, 5, 26, 26, -22, straw, 16, Math.PI / 2));
  p.push(cyl(7, 7, 5.4, 26, 26, -22, 0xe8574a, 16, Math.PI / 2));
  p.push(cyl(2.6, 2.6, 5.8, 26, 26, -22, straw, 12, Math.PI / 2));
  // A pennant on a tall pole.
  p.push(cyl(1.4, 1.6, 56, 38, 28, 22, wood, 6));
  p.push({ g: new THREE.ConeGeometry(7, 20, 3), m: mat(48, 49, 22, 1, 1, 0.2, 0, 0, Math.PI / 2), color: 0xe8574a });
  return p;
}

// A watchtower: four stilts, a ladder, a lookout platform with a rail and a little roof.
function tower() {
  const p = [];
  const wood = 0x9a6a3e, dark = 0x7a5236;
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) p.push(cyl(2.4, 3.2, 112, x, 56, z, wood, 7, 0, 0, x * -0.004));
  p.push(box(36, 2.4, 2.4, 0, 46, -12, dark)); p.push(box(36, 2.4, 2.4, 0, 46, 12, dark));
  p.push(box(2.4, 2.4, 28, -14, 70, 0, dark)); p.push(box(2.4, 2.4, 28, 14, 70, 0, dark));
  // The ladder up the front.
  p.push(cyl(1.2, 1.2, 108, -6, 54, 20, 0xc79a5e, 5, 0.12)); p.push(cyl(1.2, 1.2, 108, 6, 54, 20, 0xc79a5e, 5, 0.12));
  for (let i = 0; i < 9; i++) p.push(cyl(0.9, 0.9, 12, 0, 8 + i * 11.5, 26 - i * 1.4, 0xc79a5e, 5, 0, 0, Math.PI / 2));
  // The platform and its rail.
  p.push(box(40, 4, 36, 0, 110, 0, 0xc79a5e));
  for (const [x, z, w, d] of [[0, -17, 40, 2], [0, 17, 40, 2], [-19, 0, 2, 36], [19, 0, 2, 36]]) p.push(box(w, 9, d, x, 117, z, 0xd9b98a));
  for (const [x, z] of [[-18, -16], [18, -16], [-18, 16], [18, 16]]) p.push(cyl(1.6, 1.6, 34, x, 127, z, wood, 6));
  p.push({ g: new THREE.ConeGeometry(31, 16, 4), m: mat(0, 150, 0, 1, 1, 1, 0, Math.PI / 4), color: 0xe8574a });
  // A pile of pebbles ready on the platform.
  for (const [x, z] of [[10, -8], [13, -4], [8, -4], [11, -6]]) p.push(lump(2.6, x, 114, z, 1, 0.8, 1, 0x9c998f));
  return p;
}

// A pond keeper's hut: a little blue boathouse with a reed roof, a net leaning on the wall,
// a bucket of green scum and a life ring over the door.
function hut() {
  const p = [];
  const blue = 0x6fb7d6, trim = 0xf6f1e0, wood = 0x9a6a3e, reed = 0xe2bd6a;
  p.push(box(36, 3, 32, 0, 1.5, 0, wood));
  p.push(box(31, 26, 26, 0, 15, 0, blue));
  for (const x of [-15.5, 15.5]) p.push(box(2.6, 27, 27, x, 15, 0, trim));
  for (const y of [9, 16, 23]) p.push(box(31.4, 0.9, 26.4, 0, y, 0, 0x5aa3c4));
  p.push({ g: new THREE.ConeGeometry(28, 22, 4), m: mat(0, 38, 0, 1, 1, 0.92, 0, Math.PI / 4), color: reed });
  p.push({ g: new THREE.ConeGeometry(18, 14, 4), m: mat(0, 45, 0, 1, 1, 0.92, 0, Math.PI / 4), color: 0xf0d08a });
  p.push(lump(3, 0, 52, 0, 1, 1, 1, 0xe8574a));
  p.push(box(12, 15, 2, -3, 10, 13.4, 0x7a5236)); p.push(lump(1.2, 1, 10, 15, 1, 1, 1, 0xffd84a));
  // The life ring, in red and white.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    p.push(lump(2.1, -3 + Math.sin(a) * 4.6, 23 + Math.cos(a) * 4.6, 14.2, 1, 1, 0.7, i % 2 ? 0xe8574a : 0xffffff));
  }
  // The bucket, and a net leaning by the door.
  p.push(cyl(4.6, 3.6, 7, 12, 4, 19, 0xb9c3cf, 12)); p.push(cyl(4.2, 4.2, 1, 12, 7.4, 19, 0x7fa648, 12));
  p.push(cyl(0.8, 0.8, 36, -14, 19, 17, 0xc79a5e, 6, -0.12, 0, 0.1));
  p.push({ g: new THREE.TorusGeometry(5, 0.8, 6, 16), m: mat(-16, 40, 14.5), color: 0x7a5236 });
  p.push({ g: new THREE.SphereGeometry(4.6, 10, 8), m: mat(-16, 39.5, 13, 1, 1, 0.5), color: 0xf2f6ee });
  return p;
}

// The alarm bell: a brass bell hanging in a little wooden frame with a roof.
function bell() {
  const p = [];
  const wood = 0x9a6a3e;
  p.push(cyl(1.4, 1.4, 1, 0, 0, 0, wood, 4));
  p.push(cyl(2.4, 3, 60, -14, 30, 0, wood, 7)); p.push(cyl(2.4, 3, 60, 14, 30, 0, wood, 7));
  p.push(box(36, 4, 5, 0, 58, 0, 0x7a5236));
  p.push({ g: new THREE.ConeGeometry(25, 14, 4), m: mat(0, 67, 0, 1, 1, 0.55, 0, Math.PI / 4), color: 0xe8574a });
  p.push(lump(8, -14, 4, 0, 1, 0.4, 1, 0x8e8b82)); p.push(lump(8, 14, 4, 0, 1, 0.4, 1, 0x8e8b82));
  p.push(cyl(0.7, 0.7, 20, 13, 30, 6, 0xf2e6c8, 4, 0.2));
  return p;
}

// The bell itself swings, so it is a part of its own.
export function bellGeo() {
  return merge([
    { g: new THREE.CylinderGeometry(5, 11, 15, 16, 1, true), m: mat(0, -9.5, 0), color: 0xf0c23c, group: 0 },
    { g: new THREE.SphereGeometry(5, 12, 8, 0, TAU, 0, Math.PI / 2), m: mat(0, -2, 0), color: 0xf0c23c, group: 0 },
    { g: new THREE.SphereGeometry(2.4, 8, 6), m: mat(0, -16, 0), color: 0x8a5d39, group: 0 },
  ]);
}

// What the stump gains as the town grows: bunting for a hamlet, a mushroom turret for a
// village, and a golden star on top for a town.
function stumpTier(n) {
  if (n > 3) return grandStump(n);
  const p = [];
  if (n === 1) {
    // Bunting from the flagpole down to the sprouting twig and round to the back.
    const flags = [0xe8574a, 0xffd84a, 0x6cb555, 0x6fb6ff, 0xff9ec4, 0xffffff];
    const strings = [[22, 94, -8, -20, 80, -12], [22, 94, -8, 30, 62, 26], [-20, 80, -12, -36, 62, 18]];
    let i = 0;
    for (const [x0, y0, z0, x1, y1, z1] of strings) {
      const at = (u) => new THREE.Vector3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 6, z0 + (z1 - z0) * u);
      const across = Math.atan2(x1 - x0, z1 - z0);
      for (let k = 0; k < 6; k++) {
        // The string, in short straight pieces along its sag.
        const a = at(k / 6), b = at((k + 1) / 6), mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a), len = dir.length();
        const m = new THREE.Matrix4().compose(mid, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()), new THREE.Vector3(1, 1, 1));
        p.push({ g: new THREE.CylinderGeometry(0.45, 0.45, len, 4), m, color: 0xf4f1e6 });
        // A flag hanging point-down from it, flat across the string.
        if (k > 0) {
          const f = at(k / 6);
          p.push({ g: new THREE.ConeGeometry(3.4, 7.5, 3), m: mat(f.x, f.y - 4, f.z, 1, 1, 0.3, Math.PI, across + Math.PI / 2), color: flags[i++ % flags.length] });
        }
      }
    }
  }
  if (n === 2) {
    // A little mushroom turret growing out of the top, with its own window.
    p.push(cyl(13, 16, 26, 8, 74, 6, 0xfff0d2, 16));
    p.push(dome(24, 19, 8, 86, 6, 0xe8574a, 20));
    for (const [a, up, r] of [[0.4, 0.5, 4.5], [2.2, 0.4, 4], [3.8, 0.6, 4.5], [5.2, 0.45, 4]]) {
      const out = Math.sqrt(1 - up * up) * 0.95;
      p.push(ball(r, 8 + Math.sin(a) * 24 * out, 86 + 19 * up * 0.95, 6 + Math.cos(a) * 24 * out, 1, 0.8, 1, { color: 0xfffaf0, w: 8, h: 6 }));
    }
    porthole(p, 0, 15.5, 74, 4.5, 0xd9b98a);
    p[p.length - 2].m = mat(8, 74, 21.5, 1, 1, 1, Math.PI / 2, 0);
    p[p.length - 1].m = mat(8, 74, 21.5, 1, 1, 1, Math.PI / 2, 0);
  }
  if (n === 3) {
    // A golden star on a tall pole, and window boxes of flowers.
    p.push(cyl(1.6, 1.8, 46, -6, 84, 4, 0x7a5a36, 6));
    p.push({ g: new THREE.OctahedronGeometry(9, 0), m: mat(-6, 112, 4, 1, 1.25, 0.5), color: 0xffd84a });
    for (const a of [0.8, -0.8]) {
      p.push(box(16, 5, 6, Math.sin(a) * 47, 27, Math.cos(a) * 47, 0x9a6a3e, a));
      for (const k of [-5, 0, 5]) p.push(lump(3, Math.sin(a) * 47 + Math.cos(a) * k, 31.5, Math.cos(a) * 47 - Math.sin(a) * k, 1, 1, 1, [0xff9ec4, 0xffd84a, 0xffffff][k / 5 + 1]));
    }
  }
  return p;
}
const tierGeos = [];
function tierGeo(n) {
  if (!tierGeos[n]) tierGeos[n] = merge(stumpTier(n).map((p) => ({ ...p, group: p.group ?? 0 })));
  return tierGeos[n];
}

// A round bed of flowers in a ring of pebbles: frogs nearby are a little happier.
function flowers() {
  const p = [];
  p.push(cyl(20, 21, 3, 0, 1.5, 0, 0x6f4f31, 18));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    p.push(lump(3.4, Math.sin(a) * 21, 2, Math.cos(a) * 21, 1, 0.7, 1, i % 2 ? 0xd3d0c4 : 0xb9b6ad));
  }
  const bloom = [0xff9ec4, 0xffd84a, 0xffffff, 0xb9a2ff, 0xff7a6b, 0x6fb6ff];
  const spots = [[0, 0, 13], [-10, -6, 9], [9, -8, 10], [-8, 9, 8], [10, 7, 9], [0, -14, 7], [-15, 2, 7], [15, -1, 7]];
  spots.forEach(([x, z, h], i) => {
    p.push(cyl(0.9, 1.1, h, x, 3 + h / 2, z, 0x4f9d47, 5));
    p.push(lump(4.4, x - 2.5, 3 + h * 0.45, z + 1, 1, 0.4, 0.6, 0x6cb555));
    for (let k = 0; k < 5; k++) {
      const b = (k / 5) * TAU + i;
      p.push(lump(2.6, x + Math.sin(b) * 2.8, 3.5 + h, z + Math.cos(b) * 2.8, 1, 0.6, 1, bloom[i % bloom.length]));
    }
    p.push(lump(1.8, x, 4.4 + h, z, 1, 1, 1, 0xffd84a));
  });
  return p;
}

// A paper lantern on a crooked pole: it glows at night.
function lantern() {
  const p = [];
  p.push(lump(8, 0, 1, 0, 1, 0.4, 1, 0xb9b6ad));
  p.push(cyl(2.2, 2.8, 58, 0, 29, 0, 0x7a5a36, 8));
  p.push(cyl(1.6, 1.6, 22, 9, 57, 0, 0x7a5a36, 6, 0, 0, Math.PI / 2.4));
  p.push(cyl(0.5, 0.5, 6, 19, 59, 0, 0x3a3a3a, 4));
  p.push({ g: new THREE.SphereGeometry(9, 16, 12), m: mat(19, 48, 0, 1, 1.15, 1), color: 0xfff1c9 });
  p.push(cyl(5, 5, 2.4, 19, 58.5, 0, 0xe8574a, 12));
  p.push(cyl(5, 5, 2.4, 19, 37.5, 0, 0xe8574a, 12));
  p.push(lump(2, 19, 34.5, 0, 1, 1.4, 1, 0xe8574a));
  return p;
}

const cone = (r, h, x, y, z, color, rx = 0, rz = 0) => ({ g: new THREE.ConeGeometry(r, h, 10), m: mat(x, y, z, 1, 1, 1, rx, 0, rz), color });

// A half-sawn log on two stubby stumps, with a cushion of moss.
function bench() {
  const p = [], bark = 0x9a6a3e, wood = 0xe9c993;
  for (const x of [-15, 15]) {
    p.push(cyl(5.5, 6.2, 9, x, 4.5, 0, bark, 10));
    p.push(cyl(5.6, 5.6, 0.8, x, 9.1, 0, wood, 10));
  }
  p.push(cyl(7, 7, 46, 0, 15, 0, bark, 14, 0, 0, Math.PI / 2));
  for (const x of [-23.2, 23.2]) p.push(cyl(6.4, 6.4, 1, x, 15, 0, wood, 14, 0, 0, Math.PI / 2));
  p.push(box(44, 1.6, 9.5, 0, 21.2, 1, wood));
  p.push(lump(5, -12, 21.5, -3, 1.2, 0.4, 0.8, 0x6cb555));
  p.push(lump(3, 16, 20, 5, 1, 0.5, 1, 0x7cc65f));
  return p;
}

// A stone bowl of dew on a stout pedestal, with a lily pad afloat.
function dew() {
  const p = [], stone = 0xcfcbbf;
  p.push(lump(13, 0, 1, 0, 1, 0.3, 1, 0xb9b6ad));
  p.push(cyl(5.5, 7.5, 16, 0, 9, 0, stone, 12));
  p.push(cyl(16, 8, 9, 0, 21, 0, stone, 20));
  p.push({ g: new THREE.TorusGeometry(15.4, 1.6, 8, 28), m: mat(0, 25.4, 0, 1, 1, 1, Math.PI / 2), color: 0xe0dccf });
  p.push(cyl(14.8, 14.8, 1, 0, 25.9, 0, 0x6cc5ee, 24));
  p.push(cyl(4.5, 4.5, 0.6, 5, 26.6, 3, 0x6cb555, 12));
  p.push(lump(1.8, 4.5, 27.3, 2.5, 1, 0.8, 1, 0xff9ec4));
  // Moss creeping up the foot.
  p.push(lump(4, -6, 3, 5, 1, 0.6, 0.8, 0x6cb555));
  return p;
}

// A ring of little toadstools on a darker circle of grass.
function ring() {
  const p = [];
  p.push(cyl(42, 42, 0.6, 0, 0.3, 0, 0x5c9e46, 32));
  p.push(cyl(33, 33, 0.7, 0, 0.35, 0, 0x7cc65f, 32));
  const caps = [0xe8574a, 0xfff0d2, 0xc98a52, 0xe8574a, 0xb9a2ff, 0xfff0d2];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2, r = 37 + (i % 3) * 1.5, h = 5 + (i * 7 % 4);
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    p.push(cyl(1.5, 2, h, x, h / 2, z, 0xfff6e2, 8));
    p.push(dome(4.2 + (i % 2), 3.6, x, h, z, caps[i % caps.length], 12));
    if (caps[i % caps.length] === 0xe8574a) p.push(lump(0.9, x + 1.5, h + 2.6, z + 1.5, 1, 1, 1, 0xffffff));
  }
  return p;
}

// A carved wooden owl on a post, with big round eyes that rabbits do not like.
function owl() {
  const p = [], wood = 0x9a6a3e, light = 0xe9c993;
  p.push(lump(9, 0, 1, 0, 1, 0.35, 1, 0xb9b6ad));
  p.push(cyl(3.2, 3.8, 44, 0, 22, 0, 0x7a5a36, 8));
  p.push(lump(13, 0, 56, 0, 1, 1.25, 0.9, wood));
  p.push(lump(8.5, 0, 52, 6.5, 1, 1.2, 0.6, light));
  for (const s of [-1, 1]) {
    p.push(cyl(5.4, 5.4, 2, s * 5.6, 62, 10, 0xfff6e2, 16, Math.PI / 2));
    p.push(cyl(3, 3, 2.4, s * 5.6, 62, 10.6, 0x2b2b2b, 12, Math.PI / 2));
    p.push(lump(0.9, s * 5.6 - 1, 63.2, 12, 1, 1, 1, 0xffffff));
    p.push(cone(3, 8, s * 8, 73, 0, wood, 0, -s * 0.4));
    p.push(lump(5, s * 11, 54, 0, 0.5, 1.4, 0.9, 0x7a5236));
  }
  p.push(cone(2.2, 5, 0, 57.5, 11.5, 0xf0a63c, Math.PI));
  return p;
}

// A post with a crossbar; the chimes themselves hang from it and sway (see BuildingView).
function chimes() {
  const p = [];
  p.push(lump(8, 0, 1, 0, 1, 0.35, 1, 0xb9b6ad));
  p.push(cyl(2.4, 3, 58, -10, 29, 0, 0x7a5a36, 8));
  p.push(cyl(1.6, 1.6, 26, 2, 57, 0, 0x7a5a36, 6, 0, 0, Math.PI / 2));
  p.push(lump(2.4, 15, 57, 0, 1, 1, 1, 0x7a5a36));
  return p;
}
export function chimeGeo() {
  const p = [];
  p.push(cyl(9, 9, 1.4, 0, -4, 0, 0xc98a52, 14));
  p.push(cyl(0.3, 0.3, 4, 0, -2, 0, 0x5a5a5a, 4));
  const tubes = [[0, 7, 0xe8f2df], [-6, 5, 0xfff0d2], [6, 5, 0xffd9e6], [-3, 3.5, 0xd8ecff], [3, 3.5, 0xfff0d2]];
  for (const [x, z, color] of tubes) {
    const h = 9 + Math.abs(x) * 0.8;
    p.push(cyl(0.25, 0.25, 4, x, -6.5, z * 0.7 - 2.5, 0x5a5a5a, 4));
    p.push(cyl(1.4, 1.4, h, x, -8.5 - h / 2, z * 0.7 - 2.5, color, 8));
  }
  p.push(lump(2.6, 0, -24, 0, 1, 1.4, 0.4, 0xff9ec4));
  return merge(p.map((q) => ({ ...q, group: 0 })));
}

// A stone frog on a plinth, one arm up in a grand wave.
function statue() {
  const p = [], stone = 0xc9c5ba, dark = 0xaeaa9e;
  p.push(box(34, 12, 34, 0, 6, 0, dark));
  p.push(box(30, 3, 30, 0, 13.5, 0, stone));
  p.push(lump(13, 0, 26, 0, 1, 0.85, 0.9, stone));
  p.push(lump(11, 0, 40, 2, 1.15, 0.85, 1, stone));
  for (const s of [-1, 1]) {
    p.push(lump(4.2, s * 6.5, 47, 5, 1, 1, 1, stone));
    p.push(lump(1.6, s * 6.5, 48, 8.7, 1, 1, 0.5, dark));
    p.push(lump(4.4, s * 10, 16.5, 7, 1.3, 0.55, 1.2, stone));
  }
  p.push(cyl(2.6, 2.6, 16, 14, 40, 0, stone, 8, 0, 0, -0.5));
  p.push(lump(3.6, 18, 47.5, 0, 1, 1, 1, stone));
  p.push(cyl(2.6, 2.6, 12, -11, 23, 6, stone, 8, 0.4, 0, 0.6));
  p.push(box(14, 0.6, 1, 0, 37, 12, dark));
  // Moss in the cracks.
  p.push(lump(4, -12, 12.5, 12, 1, 0.5, 0.6, 0x6cb555));
  p.push(lump(3, 8, 32, -8, 1, 0.6, 1, 0x7cc65f));
  return p;
}

// ---- from Reed Marsh and Pebble Hill ----

// A giant reed bed: a wide dark paddy of reeds as tall as a house, with a plank to walk along.
function bigreeds() {
  const p = [];
  p.push(box(144, 3.6, 92, 0, 1.8, 0, 0x7a5f41));
  p.push(box(130, 1.2, 80, 0, 3.7, 0, 0x5fb4b8));
  for (const [x, z] of [[-72, -46], [72, -46], [-72, 46], [72, 46]]) p.push(cyl(5.5, 6, 11, x, 5.5, z, 0x8a5d39, 9));
  const stalk = (x, z, h, lean, turn) => {
    p.push({ g: new THREE.CylinderGeometry(1.4, 2.1, h, 6).translate(0, h / 2, 0), m: mat(x, 3, z, 1, 1, 1, lean, turn), color: 0x5b9d4d });
    p.push({ g: new THREE.CapsuleGeometry(4.2, 15, 3, 8).translate(0, h - 14, 0), m: mat(x, 3, z, 1, 1, 1, lean, turn), color: 0x7d4a2a });
    p.push({ g: new THREE.SphereGeometry(1, 6, 5), m: mat(x + 7 * Math.sin(turn), 20, z + 7 * Math.cos(turn), 2.4, 19, 1.2, 0.4, turn), color: 0x6cb555 });
  };
  [[-56, -26, 88], [-34, -30, 74], [-12, -24, 94], [12, -30, 80], [36, -26, 92], [56, -28, 72], [-46, 4, 70], [-22, 0, 82], [4, 2, 68], [28, -2, 78], [52, 4, 66], [-58, 27, 52], [58, 28, 50]]
    .forEach(([x, z, h], i) => stalk(x, z, h, 0.03 + (i % 4) * 0.035, i * 1.9));
  // The plank along the front, and a bundle of cut reeds on it.
  p.push(box(100, 3, 13, 0, 6, 30, 0xb98a55));
  for (let i = 0; i < 5; i++) p.push(cyl(2.2, 2.6, 34, -20 + (i % 3) * 4.5, 10 + Math.floor(i / 3) * 4, 30 + (i % 2) * 2, 0x9ab85c, 6, 0, 0, Math.PI / 2));
  return p;
}

// A quarry: a sandy hollow with a face of stone at the back, heaps of pebbles and a barrow.
function quarry() {
  const p = [];
  const stone = [0xb9b4a6, 0xcfc9b9, 0xa7a294];
  p.push(cyl(1, 1, 2.4, 0, 1.2, 4, 0xd9c79a, 26));
  p.at(-1).m = mat(0, 1.2, 4, 71, 1, 44);
  for (const [x, z, r, h, i] of [[-52, -28, 21, 0.95, 0], [-26, -34, 25, 1.15, 1], [4, -35, 23, 0.95, 2], [32, -33, 25, 1.2, 0], [57, -26, 19, 0.85, 1]]) {
    p.push({ g: new THREE.DodecahedronGeometry(r, 0), m: mat(x, r * h * 0.5, z, 1, h, 0.8, 0, x * 0.3), color: stone[i] });
  }
  // Heaps of sorted pebbles.
  for (const [cx, cz, c] of [[-40, 18, 0xe3dccb], [44, 20, 0xc4c2ba]]) {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, d = i < 7 ? 11 : 4;
      p.push(lump(5.4, cx + Math.cos(a) * d, i < 7 ? 4 : 10.5, cz + Math.sin(a) * d * 0.8, 1.1, 0.8, 1, i % 3 ? c : 0xb0aa9b));
    }
  }
  // The barrow: a leaf-green tub on one wheel.
  p.push(box(24, 9, 16, 2, 12, 14, 0x5fa668, 0.3));
  p.push(cyl(5.5, 5.5, 3, 15, 5.5, 10, 0x8a5d39, 14, Math.PI / 2, 0.3));
  for (const s of [-1, 1]) p.push(box(20, 2.4, 2.4, -16, 12, 20 + s * 6, 0x9a6a3e, 0.3));
  for (const [x, z] of [[-3, 13], [4, 17], [7, 11]]) p.push(lump(4.6, x, 18, z, 1, 0.8, 1, 0xe3dccb));
  return p;
}

// A stone cottage: round pebbled walls, a mossy thatched roof and a fat chimney.
function cottage() {
  const p = [];
  p.push(cyl(38, 41, 42, 0, 21, 0, 0xcfc8b8, 26));
  // Cobbles set in the wall, in staggered rows.
  for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) {
    const a = ((i + (row % 2) / 2) / 14) * TAU, y = 6 + row * 10.5, r = 41 - y * 0.07;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.34) continue; // the doorway
    p.push(lump(7.2, Math.sin(a) * r, y, Math.cos(a) * r, 0.95, 0.62, 0.95, [0xb8b2a4, 0xe0d9c9, 0xa9a497, 0xd2c6ae][(i * 3 + row) % 4]));
  }
  p.push({ g: new THREE.ConeGeometry(55, 40, 26), m: mat(0, 61, 0), color: 0xd0a650 });
  p.push({ g: new THREE.ConeGeometry(38, 29, 24), m: mat(0, 69, 0), color: 0xe0b962 });
  p.push(cyl(55, 52, 5, 0, 42, 0, 0xb98d40, 26));
  for (const [a, d, r] of [[0.9, 34, 9], [2.6, 38, 11], [4.1, 30, 8], [5.4, 40, 10]]) p.push(lump(r, Math.sin(a) * d, 81 - d * 0.72, Math.cos(a) * d, 1.2, 0.4, 1, 0x79b35a));
  doorway(p, 39.5, 21, 33, 0x4f8f6a);
  p.push(lump(13, 0, 0.5, 51, 1, 0.22, 0.6, 0xb8b2a4));
  porthole(p, 0.85, 40, 25, 7, 0xe8e1d0);
  porthole(p, -0.85, 40, 25, 7, 0xe8e1d0);
  p.push(cyl(7.5, 8.5, 34, -26, 70, -12, 0xb8b2a4, 10));
  p.push(cyl(9.5, 9.5, 4, -26, 87, -12, 0xd8d1c0, 10));
  return p;
}

// One square of dry-stone wall.
function wall() {
  const p = [], c = [0xb8b2a4, 0xdad3c3, 0xa39e92, 0xcabfa8];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) for (const z of [-7, 7]) {
    p.push(lump(9 - row * 0.7, -20 + i * 13 + (row % 2) * 5 - 2, 6 + row * 9, z * (1 - row * 0.2), 1, 0.72, 1, c[(i + row * 2 + (z > 0 ? 1 : 0)) % 4]));
  }
  for (let i = 0; i < 3; i++) p.push(lump(10, -16 + i * 16, 29, 0, 1, 0.5, 0.95, c[(i + 1) % 4]));
  return p;
}

// Three flat stones, as they lie on the ground.
function stones() {
  return [[-10, -11, 11, 0xd8d3c6], [12, -4, 10, 0xc3bfb4], [-4, 13, 11.5, 0xcdc6b4]].map(([x, z, r, c]) => cyl(r * 0.92, r, 3, x, 1.5, z, c, 9));
}

// A great work, whole: all its stages together (for the see-through plan before it is begun).
const whole = (kind) => () => [...GREAT[kind]().flatMap((s) => s.parts), ...(kind === 'windmill' ? sails().map((p) => ({ ...p, m: new THREE.Matrix4().makeTranslation(0, 128, 54).multiply(p.m) })) : [])];
const MAKERS = { picket: () => picket(), arch, topiary, pinwheels: () => pinwheels(), hammock, sundial, lilytub, blossom: () => blossom(), fairylights: () => fairylights(), gnome, school, band, cafe, board: () => board(), windmill: whole('windmill'), lighthouse: whole('lighthouse'), fountain: whole('fountain'), ropewalk, kitchen, still, kiln, store, bigreeds, quarry, cottage, wall, stones, bench, dew, ring, owl, chimes, statue, flowers, lantern, house, stump, larder, farm, reeds, nursery, graveyard, well, herbs, clinic, hedge, snare, guard, tower, bell, hut };
const geos = new Map();

// The joined-up model for a kind of building. Material 0 is paint, 1 is window glass.
// `area`: a house looks different in each part of the valley.
export function modelGeo(kind, area = 'home') {
  const key = kind === 'house' ? `${kind}-${area}` : kind;
  if (!geos.has(key)) {
    const parts = MAKERS[kind](area).map((p) => ({ ...p, group: p.group ?? 0 }));
    geos.set(key, merge(parts));
  }
  return geos.get(key);
}

// Everything a menu's picture of a building shows: the model, and the parts of it that move.
export function portraitOf(kind) {
  const list = [{ geo: modelGeo(kind) }];
  if (kind === 'pinwheels') PINWHEELS.forEach((at, i) => list.push({ geo: kept(`pinwheel${i}`, () => plain(pinwheel(i))), at: at.slice(0, 3) }));
  if (kind === 'bell') list.push({ geo: bellGeo(), at: [0, 56, 0] });
  if (kind === 'chimes') list.push({ geo: chimeGeo(), at: [15, 57, 0] });
  if (kind === 'fairylights') list.push({ geo: kept('bulbs', () => plain(bulbs())) });
  return list;
}

// Which sides of a picket fence have more fence beside them: see picket().
const links = (town, b) => [[1, 0, 1], [0, 1, 2], [-1, 0, 4], [0, -1, 8]].reduce((n, [dx, dy, bit]) => n + (town.buildings.some((o) => o.kind === b.kind && o.cx === b.cx + dx && o.cy === b.cy + dy) ? bit : 0), 0);
const dropM = new THREE.Matrix4();
const plain = (parts) => merge(parts.map((p) => ({ ...p, group: p.group ?? 0 })));
const kept = (key, make) => { if (!geos.has(key)) geos.set(key, make()); return geos.get(key); };
export const stageGeos = (kind) => kept(`${kind}/stages`, () => GREAT[kind]().map(({ base, top, parts }) => ({ base, top, geo: plain(parts) })));
const sailGeo = () => kept('sails', () => plain(sails()));
const scaffoldGeo = (r) => kept(`scaffold${r}`, () => plain(scaffold(r)));
const boardGeo = (tier) => kept(`board${tier}`, () => plain(board(BOARD_HIGH[tier - 1])));

// The finery of an improved building, as one mesh.
export function fineryGeo(kind, tier) {
  const key = `${kind}+${tier}`;
  if (!geos.has(key)) geos.set(key, merge(dressing(kind, tier).map((p) => ({ ...p, group: 0 }))));
  return geos.get(key);
}
// Where the little annexes stand: x, z, size, turn. The first half come with level two.
const ANNEXES = {
  house: [[50, 22, 0.55, 0.5], [-50, 14, 0.5, -0.5]],
  board: [],
  cottage: [[48, 24, 0.5, 0.5], [-49, 18, 0.46, -0.5]],
  larder: [[-39, 24, 0.46, -0.5], [40, 20, 0.4, 0.5], [-24, 42, 0.32, -0.3], [28, 40, 0.3, 0.3]],
};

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
    paint: dress(new THREE.MeshLambertMaterial({ vertexColors: true }), { snow: 0.9 }),
    glass: new THREE.MeshBasicMaterial({ color: 0x55657a }),
    earth: new THREE.MeshLambertMaterial({ color: 0xb89465 }),
    bulb: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0 }),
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
let nightNow = 0;
export function setNight(night) {
  nightNow = night;
  materials().bulb.emissiveIntensity = 0.12 + 0.55 * night;
  materials().glass.color.copy(dayGlass).lerp(nightGlass, night);
}

// ---- the name board outside a house ----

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
    const key = faces.map((f) => `${f.id}:${lookKey(f)}`).join('|') + `/${beds}`;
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

// ---- what lives in the nursery pond, and the graves ----

let bits = null;
function smallParts() {
  if (bits) return bits;
  bits = {
    egg: new THREE.SphereGeometry(1, 10, 8),
    jelly: new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.1, transparent: true, opacity: 0.6 }),
    yolk: new THREE.MeshLambertMaterial({ color: 0x2b2f3a }),
    tadBody: new THREE.SphereGeometry(1, 12, 8),
    tadTail: new THREE.ConeGeometry(1, 1, 8).rotateX(Math.PI / 2).translate(0, 0, -0.5),
    stone: merge([
      { g: new THREE.BoxGeometry(18, 13, 5), m: mat(0, 6.5, 0), color: 0xc4c1b8 },
      { g: new THREE.CylinderGeometry(9, 9, 5, 24), m: mat(0, 13, 0, 1, 1, 1, Math.PI / 2), color: 0xc4c1b8 },
      { g: new THREE.BoxGeometry(22, 2.5, 9), m: mat(0, 1.2, 0), color: 0x9c998f },
      { g: new THREE.BoxGeometry(14, 1.6, 16), m: mat(0, 0.8, 12), color: 0x6b8f4a },
    ]),
    stoneMat: new THREE.MeshLambertMaterial({ vertexColors: true }),
    flower: merge([
      { g: new THREE.SphereGeometry(2.2, 8, 6), m: mat(0, 2, 0), color: 0xffffff },
      { g: new THREE.SphereGeometry(1.1, 6, 5), m: mat(0, 3.2, 0.6), color: 0xffd84a },
    ]),
    plane: new THREE.PlaneGeometry(1, 1),
  };
  return bits;
}

// A clutch of frogspawn: clear jelly balls with a dark dot in each.
function spawnClump(parent) {
  const B = smallParts();
  const g = new THREE.Group();
  for (const [x, z] of [[0, 0], [3.2, 1], [-2.8, 1.8], [1, -3], [-1.5, -2.6]]) {
    const e = new THREE.Mesh(B.egg, B.jelly); e.position.set(x, 4.6, z); e.scale.setScalar(2.2); g.add(e);
    const y = new THREE.Mesh(B.egg, B.yolk); y.position.set(x, 5, z); y.scale.setScalar(0.8); g.add(y);
  }
  parent.add(g);
  return g;
}

function tadpole(parent) {
  const B = smallParts();
  const m = new THREE.MeshLambertMaterial({ color: 0x3a4a3a });
  const g = new THREE.Group();
  const body = new THREE.Mesh(B.tadBody, m); body.scale.set(2.8, 1.8, 3.4); g.add(body);
  const tail = new THREE.Mesh(B.tadTail, m); tail.scale.set(1.2, 1.6, 7); tail.position.z = -2.6; g.add(tail);
  g.userData = { tail, material: m };
  parent.add(g);
  return g;
}

// A headstone with the frog's face on the front.
function headstone(parent, f) {
  const B = smallParts();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(B.stone, B.stoneMat));
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c4c1b8';
  ctx.fillRect(0, 0, 64, 64);
  paintFace(ctx, 32, 34, 24, f);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(B.plane, new THREE.MeshLambertMaterial({ map: tex }));
  face.scale.set(14, 14, 1);
  face.position.set(0, 12, 2.6);
  g.add(face);
  const flowers = new THREE.Group();
  g.add(flowers);
  g.rotation.x = -0.12;
  g.userData = { tex, face, flowers, shown: 0 };
  parent.add(g);
  return g;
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

    this.model = new THREE.Mesh(modelGeo(b.kind, areaAt(r.mx)), [S.paint, S.glass]);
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

    if (b.kind === 'stump') {
      this.tiers = [1, 2, 3, 4, 5, 6, 7].map((n) => {
        const m = new THREE.Mesh(tierGeo(n), [S.paint, S.glass]);
        m.visible = false;
        this.model.add(m);
        return m;
      });
    }
    if (b.kind === 'pinwheels') {
      this.spin = PINWHEELS.map(([x, y, z], i) => {
        const m = new THREE.Mesh(kept(`pinwheel${i}`, () => plain(pinwheel(i))), S.paint);
        m.position.set(x, y, z);
        this.model.add(m);
        return m;
      });
    }
    if (b.kind === 'fairylights') {
      this.bulbs = new THREE.Mesh(kept('bulbs', () => plain(bulbs())), S.bulb);
      this.model.add(this.bulbs);
    }
    if (b.kind === 'sundial') {
      // The shadow of the hand, creeping round the face.
      this.hand = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 12).rotateX(-Math.PI / 2).translate(0, 0, -6), new THREE.MeshBasicMaterial({ color: 0x5a5348, transparent: true, opacity: 0.55, depthWrite: false }));
      this.hand.position.set(0, 27.9, 0);
      this.model.add(this.hand);
    }
    if (k.great) this.makeStages(b.kind);
    if (k.bank) this.model.visible = false;
    // The finery of the second and third levels, made when it is first needed.
    if (UPGRADES[b.kind]) this.finery = [null, null];
    if (b.kind === 'lantern') {
      // A warm glow round the paper at night.
      this.lamp = new THREE.Mesh(new THREE.SphereGeometry(13, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffc85a, transparent: true, opacity: 0, depthWrite: false }));
      this.lamp.position.set(19, 48, 0);
      this.lamp.scale.y = 1.15;
      this.model.add(this.lamp);
      this.core = new THREE.Mesh(new THREE.SphereGeometry(9.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0 }));
      this.core.position.copy(this.lamp.position);
      this.core.scale.y = 1.15;
      this.model.add(this.core);
    }
    if (b.kind === 'chimes') {
      this.chime = new THREE.Mesh(chimeGeo(), S.paint);
      this.chime.position.set(15, 57, 0);
      this.model.add(this.chime);
    }
    if (b.kind === 'bell') {
      this.bell = new THREE.Mesh(bellGeo(), S.paint);
      this.bell.position.set(0, 56, 0);
      this.model.add(this.bell);
    }
    if (b.kind === 'tower') {
      // The lookout's head peeping over the rail when someone is up there.
      const head = merge([
        { g: new THREE.SphereGeometry(9, 14, 10), m: mat(0, 0, 0, 1, 0.8, 0.9), color: 0x6cc04a, group: 0 },
        { g: new THREE.SphereGeometry(3.6, 10, 8), m: mat(-4.5, 5.5, 6, 1, 1, 1), color: 0xffffff, group: 0 },
        { g: new THREE.SphereGeometry(3.6, 10, 8), m: mat(4.5, 5.5, 6, 1, 1, 1), color: 0xffffff, group: 0 },
        { g: new THREE.SphereGeometry(1.8, 8, 6), m: mat(-4.5, 5.8, 8.8, 1, 1, 1), color: 0x1e1e24, group: 0 },
        { g: new THREE.SphereGeometry(1.8, 8, 6), m: mat(4.5, 5.8, 8.8, 1, 1, 1), color: 0x1e1e24, group: 0 },
        { g: new THREE.SphereGeometry(9.6, 14, 8, 0, TAU, 0, Math.PI / 2), m: mat(0, 2, 0, 1, 0.75, 1), color: 0xa8774b, group: 0 },
      ]);
      this.lookout = new THREE.Mesh(head, S.paint);
      this.lookout.position.set(-4, 121, 4);
      this.lookout.visible = false;
      this.model.add(this.lookout);
    }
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
  update(b, t, dt, glow, residents = [], sim = null) {
    if (sim && b.built && KINDS[b.kind].brood) this.showBrood(b, sim, t);
    if (sim && KINDS[b.kind].plots) this.showGraves(b, sim);
    if (this.built !== null && b.built && !this.built) this.pop = 0.5;
    this.built = b.built;
    this.site.visible = !b.built;
    if (this.sign) {
      this.sign.group.visible = b.built;
      if (b.built) this.sign.show(residents, bedsOf(b));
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
    if (this.finery) {
      const tier = tierOf(b);
      if (this.tier && tier > this.tier) this.pop = 0.5;
      this.tier = tier;
      if (tier > 1 && !this.finery[tier - 2]) this.finery[tier - 2] = this.addFinery(b.kind, tier);
      this.finery.forEach((m, i) => { if (m) m.visible = b.built && i === tier - 2; });
      if (KINDS[b.kind].solid) s *= [1, 1.06, 1.12][tier - 1];
    }
    if (this.spin) {
      const gust = sim && sim.sky && sim.sky !== 'clear' ? 7 : 2.4;
      this.spin.forEach((m, i) => { m.rotation.z -= dt * gust * (1 + 0.3 * Math.sin(t * 0.7 + i * 2 + this.x)); });
    }
    if (this.hand && sim) {
      const u = dayFrac(sim.town) / NIGHT_AT;
      this.hand.visible = b.built && u < 1 && (!sim.sky || sim.sky === 'clear');
      this.hand.rotation.y = 1.9 - 3.8 * u;
      this.hand.scale.z = 0.75 + 0.5 * Math.abs(u - 0.5);
    }
    // The gnome has always turned a little by morning.
    if (b.kind === 'gnome' && sim) this.model.rotation.y = Math.sin(sim.town.day * 2.4 + b.id) * 0.9;
    // A blossom tree dresses for the season, and pickets join up with their neighbours.
    if (sim && (b.kind === 'blossom' || b.kind === 'picket')) {
      const look = b.kind === 'blossom' ? seasonOf(sim.town.day) : this.n !== sim.town.buildings.length ? links(sim.town, b) : this.looks;
      this.n = sim.town.buildings.length;
      if (look !== this.looks) {
        this.looks = look;
        this.model.geometry = kept(`${b.kind}/${look}`, () => plain(b.kind === 'blossom' ? blossom(look) : picket(look)));
      }
    }
    if (this.stages) s = this.showStages(b, t, dt);
    if (KINDS[b.kind].bank && sim) this.showBoard(b, sim);
    if (this.tiers && sim) {
      const size = sim.town.size || 0;
      if (this.size !== undefined && size > this.size) this.pop = 0.5;
      this.size = size;
      this.tiers.forEach((m, i) => { m.visible = i + 1 <= size; });
      // Bunting only until the turret grows: the turret has its own flags.
      if (size >= 2) this.tiers[0].visible = false;
      s *= 1 + 0.05 * Math.min(size, 3) + 0.03 * Math.max(0, size - 3);
    }
    this.model.scale.set(s, s * (b.built ? 1 : 0.9 + 0.1 * Math.sin(t * 9) * (b.busy ? 1 : 0)), s);
    // Knocked down by rabbits: the wreck lies askew. A building being battered shakes.
    this.model.rotation.z = !b.built && b.ruin ? 0.22 : 0;
    this.model.rotation.x = !b.built && b.ruin ? -0.12 : 0;
    if (b.built && (b.wear || 0) > 0) {
      const hp = hpOf(b);
      if (b.wear !== this.lastWear) { this.shake = 0.25; this.lastWear = b.wear; }
      if (this.shake > 0) { this.shake -= dt; this.model.position.x = Math.sin(t * 60) * 2.5 * Math.min(1, b.wear / hp + 0.3); }
      else this.model.position.x = 0;
      // A chewed hedge gets thinner.
      if (KINDS[b.kind].fence) this.model.scale.multiplyScalar(1 - 0.45 * Math.min(1, b.wear / hp));
    } else { this.model.position.x = 0; this.lastWear = 0; }
    // A sprung snare's loop is pulled tight.
    if (b.kind === 'snare') this.model.scale.x *= b.built && !b.armed ? 0.45 : 1;
    if (this.lamp) {
      this.lamp.visible = b.built && nightNow > 0.05;
      this.lamp.material.opacity = 0.45 * nightNow * (0.92 + 0.08 * Math.sin(t * 3 + this.x));
      this.core.visible = this.lamp.visible;
      this.core.material.opacity = Math.min(1, nightNow * 1.2);
    }
    if (this.chime) {
      // A lazy sway in the breeze, stronger in wind and rain.
      const gust = sim && sim.sky && sim.sky !== 'clear' ? 2.2 : 1;
      this.chime.rotation.z = Math.sin(t * 1.3 + this.x) * 0.08 * gust;
      this.chime.rotation.x = Math.sin(t * 0.9 + this.x * 0.3) * 0.06 * gust;
    }
    if (this.bell) {
      const ringing = sim && sim.raid && sim.raid.bell;
      this.bell.rotation.z = ringing ? Math.sin(t * 9) * 0.5 : 0;
    }
    if (this.lookout) {
      this.lookout.visible = !!(sim && b.built && sim.here.some((f) => f.state === 'inside' && f.post === b.id));
      this.lookout.rotation.y = Math.sin(t * 0.7) * 0.8;
    }

    this.ring.visible = glow > 0;
    if (glow) {
      const m = this.ring.material;
      m.color.set(glow === 4 ? 0xff7a6b : glow === 2 ? 0xffe14a : 0xffffff);
      m.opacity = glow === 1 ? 0.45 + 0.25 * Math.sin(t * 5) : 0.95;
      const k = glow === 2 ? 1.06 + 0.03 * Math.sin(t * 9) : 1;
      this.ring.scale.set((this.w + 8) * k, 1, (this.d + 8) * k);
    }

    if (this.flies) {
      this.flies.visible = b.built && !(sim && sim.world.frozen);
      const p = this.flies.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = t * (1.7 + i * 0.23) + i * 2.1, c = t * (2.3 + i * 0.31) + i;
        const bx = [-22, 16, -2, 44, -10, 20, 0][i], bz = [-20, -24, 8, -28, -8, 0, -18][i];
        p.setXYZ(i, bx + Math.sin(a) * 12, 26 + Math.sin(c * 1.3) * 7 + (i % 3) * 4, bz + Math.cos(c) * 10);
      }
      p.needsUpdate = true;
    }
  }

  // ---- great works ----

  // One mesh for each stage, and whatever turns, shines or splashes when it is done.
  makeStages(kind) {
    const S = materials();
    this.group.remove(this.model);
    this.model = new THREE.Group();
    this.group.add(this.model);
    this.stages = stageGeos(kind).map(({ base, top, geo }) => {
      const m = new THREE.Mesh(geo, [S.paint, S.glass]);
      m.visible = false;
      this.model.add(m);
      return { m, base, top };
    });
    this.frame = new THREE.Mesh(scaffoldGeo(this.w * 0.47), S.paint);
    this.model.add(this.frame);
    if (kind === 'windmill') {
      this.sails = new THREE.Mesh(sailGeo(), S.paint);
      this.sails.position.set(0, 128, 54);
      this.model.add(this.sails);
    } else if (kind === 'lighthouse') {
      // Two long soft beams, sweeping round at night.
      this.beam = new THREE.Group();
      this.beam.position.y = 194;
      const g = new THREE.CylinderGeometry(9, 74, 520, 14, 1, true).rotateX(Math.PI / 2).translate(0, 0, -270);
      // The light fades away with distance.
      const far = g.attributes.position, tint = new Float32Array(far.count * 3);
      for (let i = 0; i < far.count; i++) tint.fill(far.getZ(i) < -300 ? 0 : 1, i * 3, i * 3 + 3);
      g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
      this.beamMat = new THREE.MeshBasicMaterial({ color: 0xffeaa0, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      for (const turn of [0, Math.PI]) { const m = new THREE.Mesh(g, this.beamMat); m.rotation.y = turn; this.beam.add(m); }
      this.beam.rotation.x = 0;
      this.model.add(this.beam);
    } else {
      // Drops of water, thrown up from the frog's mouth and the rim of the basin.
      this.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshLambertMaterial({ color: 0xd4f4ff, emissive: 0x3a8fb0, transparent: true, opacity: 0.85 }), 84);
      this.drops.frustumCulled = false;
      this.model.add(this.drops);
    }
  }

  // Each stage rises from the one below as the work goes on. Returns the size of it all.
  showStages(b, t, dt) {
    const n = this.stages.length, done = b.built ? n : b.progress * n;
    let top = 24;
    this.stages.forEach((st, i) => {
      const u = Math.max(0, Math.min(1, done - i));
      st.m.visible = u > 0.01;
      const k = 0.08 + 0.92 * u;
      st.m.scale.set(u < 1 ? 0.96 + 0.04 * u : 1, k, u < 1 ? 0.96 + 0.04 * u : 1);
      st.m.position.y = st.base * (1 - k);
      if (u > 0.01) top = Math.max(top, st.base + (st.top - st.base) * u);
    });
    this.high = top;
    this.frame.visible = !b.built;
    this.frame.scale.y = (top + 16) / 108;
    if (this.sails) {
      const u = Math.max(0, Math.min(1, done - (n - 1)));
      this.sails.visible = u > 0.02;
      this.sails.scale.setScalar(Math.max(0.05, u));
      if (b.built) this.sails.rotation.z -= dt * 0.7;
    }
    if (this.beam) {
      this.beam.visible = b.built && nightNow > 0.05;
      this.beamMat.opacity = 0.2 * nightNow;
      this.beam.rotation.y = t * 0.55;
    }
    if (this.drops) {
      this.drops.visible = b.built;
      if (b.built) {
        const M = dropM;
        for (let i = 0; i < 84; i++) {
          const big = i < 36, a = big ? ((i % 3) - 1) * 0.36 : (((i - 36) % 8) / 8) * TAU + 0.2, u = (t * (big ? 0.62 : 0.8) + (big ? Math.floor(i / 3) / 12 : Math.floor((i - 36) / 8) / 6)) % 1;
          // From the frog's mouth out over the basin, or from the rim in towards the plinth.
          const r = big ? 34 + u * 40 : 78 - u * 26, y = big ? 98 + 34 * u - 122 * u * u : 18 + 4 * 26 * u * (1 - u) - 6 * u;
          const s = (big ? 3 : 2.1) * (0.75 + 0.25 * Math.sin(i * 7.3 + t * 9));
          M.makeScale(s, s * 1.25, s).setPosition(Math.sin(a) * r, y, Math.cos(a) * r);
          this.drops.setMatrixAt(i, M);
        }
        this.drops.instanceMatrix.needsUpdate = true;
      }
    }
    return b.built && this.pop > 0 ? 1 + Math.sin((1 - this.pop / 0.5) * Math.PI) * 0.06 : 1;
  }

  // The diving board faces the water, and grows taller with each level.
  showBoard(b, sim) {
    const tier = tierOf(b);
    if (this.boardTier !== tier) {
      this.boardTier = tier;
      this.model.geometry = boardGeo(tier);
    }
    if (!this.boardTo) { const B = boardOf(sim.world, b); this.boardTo = B; this.model.visible = true; }
    if (this.boardTo) this.model.rotation.y = this.boardTo.dir;
  }

  // Homes and stores gain little copies of themselves round the sides; the rest are dressed up.
  addFinery(kind, tier) {
    const S = materials(), g = new THREE.Group();
    const spots = ANNEXES[kind];
    if (spots) {
      for (const [x, z, k, turn] of spots.slice(0, tier === 2 ? spots.length / 2 : undefined)) {
        const m = new THREE.Mesh(modelGeo(kind, areaAt(this.x)), [S.paint, S.glass]);
        m.scale.setScalar(k);
        m.position.set(x, 0, z);
        m.rotation.y = turn;
        g.add(m);
      }
    } else g.add(new THREE.Mesh(fineryGeo(kind, tier), S.paint));
    this.model.add(g);
    return g;
  }

  // Eggs as frogspawn, tadpoles wriggling round the pond, tinted the colour they will be.
  showBrood(b, sim, t) {
    const brood = b.brood || [];
    if (!this.brood) this.brood = [];
    while (this.brood.length < brood.length) this.brood.push({ clump: spawnClump(this.group), tad: tadpole(this.group), hue: null });
    const now = today(sim.town);
    this.brood.forEach((v, i) => {
      const e = brood[i];
      v.clump.visible = !!e && now - e.laid < EGG_DAYS;
      v.tad.visible = !!e && !v.clump.visible;
      if (!e) return;
      const a = e.spot * TAU;
      if (v.clump.visible) v.clump.position.set(Math.cos(a) * 20, 0, Math.sin(a) * 20);
      else {
        // Round and round, a wriggle in the tail. A hungry tadpole goes slowly.
        const speed = 0.4 + 0.6 * Math.min(1, e.fed * 2);
        const ang = a + t * speed * (i % 2 ? 1 : -1), r = 14 + (i % 3) * 7;
        v.tad.position.set(Math.cos(ang) * r, 4.8, Math.sin(ang) * r);
        v.tad.rotation.y = -ang + (i % 2 ? 0 : Math.PI);
        v.tad.userData.tail.rotation.y = Math.sin(t * 14 * speed + i) * 0.5;
        const key = e.kid.hue;
        if (v.hue !== key) {
          v.hue = key;
          v.tad.userData.material.color.setHSL(e.kid.hue / 360, Math.min(1, e.kid.sat / 100) * 0.5, Math.min(0.32, e.kid.light / 100 * 0.45));
        }
      }
    });
  }

  // A headstone for each grave, with flowers on it once someone has visited.
  showGraves(b, sim) {
    const graves = b.graves || [];
    if (!this.stones) this.stones = [];
    const r = rect(b);
    while (this.stones.length < graves.length) {
      const i = this.stones.length;
      const f = sim.frogs[graves[i]];
      const st = headstone(this.group, f);
      st.userData.who = f?.id;
      const p = plotSpot(b, i);
      st.position.set(p.x - r.mx, 0, p.y - r.my - 6);
      this.stones.push(st);
    }
    for (let i = 0; i < this.stones.length; i++) {
      const st = this.stones[i];
      st.visible = b.built && i < graves.length;
      const f = sim.frogs[graves[i]];
      if (f && st.userData.who !== f.id) {
        // An old grave has made way for a new one: the same stone, carved afresh.
        st.userData.who = f.id;
        const ctx = st.userData.tex.image.getContext('2d');
        ctx.fillStyle = '#c4c1b8';
        ctx.fillRect(0, 0, 64, 64);
        paintFace(ctx, 32, 34, 24, f);
        st.userData.tex.needsUpdate = true;
      }
      const n = Math.min(3, (f && f.grave && f.grave.flowers) || 0);
      if (st.userData.shown !== n) {
        st.userData.shown = n;
        const fl = st.userData.flowers;
        fl.clear();
        const B = smallParts();
        for (let k = 0; k < n; k++) {
          const m = new THREE.Mesh(B.flower, this.flowerMat || (this.flowerMat = new THREE.MeshLambertMaterial({ vertexColors: true })));
          m.position.set(-5 + k * 5, 0.8, 9 + (k % 2) * 3);
          fl.add(m);
        }
      }
    }
  }

  dispose(parent) {
    parent.remove(this.group);
    for (const st of this.stones || []) { st.userData.tex.dispose(); st.userData.face.material.dispose(); }
    for (const v of this.brood || []) v.tad.userData.material.dispose();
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
    this.model.rotation.y = g.dir || 0;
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
