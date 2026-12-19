// Ealing Broadway, built from OpenStreetMap data (data/ealing.json, made by tools/build_ealing.py).
// Map space: x = east, y = north, origin at the station. Game space: x = east, z = -north. 1 unit = 1 metre.
import * as THREE from 'three';
import * as Mdl from './models.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { Builder, C, hash, polyArea, centroid, pointInPoly, nearestOnSeg, addPoly, addRibbon, addDisc, addWalls, canvasTexture } from './geo.js';

const FLOOR = 3.3, BAY = 3.2, SHOP_H = 4.3, TRENCH = -5.5;
// Ealing Broadway station: the ticket hall sits on a deck over the main lines; its east edge is at HALL_E, where three staircases go down to the platforms.
const HALL_E = 27, PLAT = TRENCH + 1, STAIR_RUN = 9;
const STAIRS = [[-27, -23.8, 0], [-11, -7.8, 1], [5.2, 8.4, 2]];      // [south edge, north edge, which sign]

// Facade looks. Each is one texture tile = one bay wide, one storey tall.
const PALETTES = {
  // img: a photo-style tile (img/tile_<name>.jpg), two bays wide and two storeys tall
  red:      { wall: '#8e4a3a', img: 'red' },
  stock:    { wall: '#a08a5c', img: 'stock' },
  thirties: { wall: '#8a6a45', img: 'thirties' },
  centre:   { wall: '#8a4636', img: 'centre' },
  stucco:   { wall: '#e2e0da', img: 'stucco' },
  modern:   { wall: '#93503f', img: 'modern' },
  stone:    { wall: '#8a8679', img: 'stone' },
  concrete: { wall: '#8f8a80', img: 'concrete', mortar: '#827d73', trim: '#a39e93', glass: '#2a3540', style: 'ribbon' },
  office:   { wall: '#c9b79a', img: 'office', mortar: '#bdab8e', trim: '#4a4a4c', glass: '#33414d', style: 'big' },
  glass:    { wall: '#4d5a63', mortar: '#3f4a52', trim: '#c9ced1', glass: '#6f8a99', style: 'curtain' },
};

function facadeTexture(p) {
  return canvasTexture(128, 128, (g, W, H) => {
    g.fillStyle = p.wall; g.fillRect(0, 0, W, H);
    if (p.style !== 'curtain' && p.style !== 'ribbon' && p.style !== 'big') {
      g.strokeStyle = p.mortar; g.lineWidth = 1;        // brick courses
      for (let y = 0; y < H; y += 6) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
      for (let y = 0; y < H; y += 6) for (let x = (y / 6 % 2) * 8; x < W; x += 16) { g.beginPath(); g.moveTo(x + 0.5, y); g.lineTo(x + 0.5, y + 6); g.stroke(); }
    }
    if (p.style === 'ribbon') {
      g.fillStyle = p.trim; g.fillRect(0, 0, W, 10);
      g.fillStyle = p.glass; g.fillRect(0, 36, W, 56);
      g.fillStyle = p.wall; for (let x = 0; x < W; x += 32) g.fillRect(x, 36, 4, 56);
    } else if (p.style === 'big') {
      g.fillStyle = p.trim; g.fillRect(16, 16, 96, 100);
      g.fillStyle = p.glass; g.fillRect(20, 20, 88, 92);
      g.fillStyle = p.trim; g.fillRect(62, 20, 4, 92);
    } else if (p.style === 'curtain') {
      g.fillStyle = p.glass; g.fillRect(0, 0, W, H);
      g.fillStyle = p.trim; g.fillRect(0, 0, W, 4); g.fillRect(0, 0, 4, H); g.fillRect(62, 0, 3, H);
    }
  });
}

const loader = new THREE.TextureLoader();
const texCache = {};
function imageTexture(file, repeat) {
  if (texCache[file + repeat]) return texCache[file + repeat];
  const t = texCache[file + repeat] = loader.load(file);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Fronts that are one flat picture (img/face_<name>.webp) standing just proud of the real wall.
// w, h: size in metres. eaves: how much of the height the box behind it should reach.
// Whole buildings wrapped in one picture that repeats along every wall (w = metres per repeat).
const WRAPS = [
  { name: 'Villiers House', img: 'villiers', w: 20.5 },
  { name: 'Metro Bank', img: 'metro', w: 19.5, h: 13 },
];
const FACES = [
  { re: /north star/i, img: 'northstar', w: 9.5, h: 9.5, eaves: 0.74 },
  { re: /natwest/i, img: 'natwest', w: 16, h: 24, eaves: 0.5, tower: [0.64, 0.83, 0.72] },
  { re: /hsbc/i, img: 'hsbc', w: 16.5, h: 11, eaves: 0.95 },
  { re: /sports direct/i, img: 'sports', w: 30, h: 20, keepH: true },
  { re: /lloyds/i, img: 'lloyds', w: 12.5, h: 8.3, keepH: true },
  { re: /caff. nero/i, img: 'nero', w: 21, h: 14, eaves: 0.85 },
  { re: /tk maxx/i, img: 'arcadia', w: 12, h: 18, eaves: 0.79, corner: [-160.2, -151.4], fold: [0.25, 0.75] },   // the cut-off corner facing the junction; the picture's wings fold back along the two streets
  // Fronts pinned to a spot on a particular wall (pin = a point just outside it). uv picks one house out of a picture of three.
  { pin: [-53, 10.5], re: /shanakee/i, img: 'shanakee', w: 15.5, h: 10.2 },
  { pin: [-37.6, -13], re: /five guys|subway|bagel bite/i, img: 'havenpar', w: 31, h: 14.4 },
  { pin: [-112.3, -158.3], re: /holland/i, img: 'hb', w: 12, h: 4.2 },
  { pin: [-79.2, -139.8], re: /itsu|body shop|blank street/i, img: 'centre3', w: 18, h: 5.2 },
  { pin: [49.7, -74], re: /monty/i, img: 'mallA', w: 6, h: 11.6, uv: [0, 1 / 3], eaves: 0.93 },
  { pin: [55.4, -74], re: /fireaway/i, img: 'mallA', w: 6, h: 11.6, uv: [1 / 3, 2 / 3], eaves: 0.93 },
  { pin: [67.6, -74], re: /^stack/i, img: 'mallA', w: 6, h: 11.6, uv: [2 / 3, 1], eaves: 0.93 },
  { pin: [61.3, -74], re: /dental gallery/i, img: 'mallB', w: 6.3, h: 12.4, uv: [0, 1 / 3], eaves: 0.9 },
  { pin: [80.4, -74], re: /^kfc/i, img: 'mallB', w: 6.3, h: 12.4, uv: [1 / 3, 2 / 3], eaves: 0.9 },
  { pin: [86.7, -74], re: /paddy power/i, img: 'mallB', w: 6.3, h: 12.4, uv: [2 / 3, 1], eaves: 0.9 },
  { pin: [39.6, -92.5], re: /cancer research/i, img: 'mallS', w: 5.2, h: 10.2, uv: [0, 1 / 3], eaves: 0.72 },
  { pin: [48.3, -91.5], re: /halifax/i, img: 'mallS', w: 5.6, h: 11, uv: [1 / 3, 2 / 3], eaves: 0.72 },
  { pin: [99.9, -87.5], re: /pepe/i, img: 'mallS', w: 5.2, h: 10.2, uv: [2 / 3, 1], eaves: 0.72 },
];

// Inside Ealing Broadway station. Street level: shops, ticket machines, the gateline. Beyond it three staircases drop to the platforms.
// Laid out from photos and the map; the positions of things inside the hall are a best guess.
function buildStationInside({ scene, world, station, solid, decor, collide, data, P, len, rot, H, white }) {
  const IN = (s, t) => P(s, -t);                       // s metres along the front, t metres in from it
  const glass = new Builder(), lit = new Builder(), signs = new Builder();
  const steel = C('#8f969b'), teal = C('#1f7f86'), cream = C('#e8e2d0'), dark = C('#2a2d31');
  const wall = (b, p, q, y0, y1, th, col) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); b.box((p[0] + q[0]) / 2, (y0 + y1) / 2, -(p[1] + q[1]) / 2, l, y1 - y0, th, col, Math.atan2(q[1] - p[1], q[0] - p[0])); };
  const both = (b, v) => { b.quad(v[0], v[1], v[2], v[3]); b.quad(v[1], v[0], v[3], v[2]); };
  // one sheet of signs
  const R = { ms: [0, 0, 512, 128], smith: [512, 0, 512, 128], p0: [0, 128, 341, 128], p1: [341, 128, 341, 128], p2: [682, 128, 342, 128], board: [0, 256, 1024, 256], pucc: [0, 512, 512, 128], out: [512, 512, 512, 128], liz: [0, 640, 512, 256], tube: [512, 640, 512, 256] };
  const tex = canvasTexture(1024, 1024, g => {
    const band = (r, bg, fg, text, px = 78, w = 700) => { g.fillStyle = bg; g.fillRect(r[0], r[1], r[2], r[3]); g.fillStyle = fg; fitText(g, text, r[0] + r[2] / 2, r[1] + r[3] / 2 + 4, r[2] - 30, px, w); };
    band(R.ms, '#111111', '#ffffff', 'M&S  FOOD'); band(R.smith, '#0b3f9c', '#ffffff', 'WHSmith');
    band(R.p0, '#12143a', '#ffffff', 'Platform 1  →', 44, 600); band(R.p1, '#12143a', '#ffffff', '↑  Platforms 2 & 3', 40, 600); band(R.p2, '#12143a', '#ffffff', '←  Platforms 4 – 9', 40, 600);
    g.fillStyle = '#0a0a0a'; g.fillRect(...R.board); g.font = '600 34px monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
    [['1', 'Elizabeth line  Heathrow T5', '2 min'], ['3', 'Elizabeth line  Abbey Wood', '4 min'], ['5', 'Central line  Epping', '1 min'], ['8', 'District line  Upminster', '6 min'], ['', 'Rabbits must be carried on escalators', '']].forEach((r, i) => {
      const y = 256 + 30 + i * 48; g.fillStyle = i === 4 ? '#ffffff' : '#ffb000'; g.fillText(r[0], 24, y); g.fillText(r[1], 90, y); g.textAlign = 'right'; g.fillText(r[2], 1000, y); g.textAlign = 'left';
    });
    band(R.pucc, '#3a2418', '#f3e3c2', "Puccino's", 86, 600); band(R.out, '#12143a', '#ffe14d', 'Way out  ↑', 64, 600);
    for (const [r, ringC] of [[R.liz, '#6950a1'], [R.tube, '#dc241f']]) {
      g.fillStyle = '#ffffff'; g.fillRect(...r); const cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
      g.strokeStyle = ringC; g.lineWidth = 34; g.beginPath(); g.arc(cx, cy, 88, 0, 7); g.stroke();
      g.fillStyle = '#0019a8'; g.fillRect(cx - 235, cy - 30, 470, 60); g.fillStyle = '#ffffff'; fitText(g, 'EALING BROADWAY', cx, cy + 3, 440, 40, 600);
    }
  }, false);
  // a sign from p to q (map points, p on the reader's left), between heights y0 and y1
  const sign = (r, p, q, y0, y1, twoSided) => {
    const u0 = r[0] / 1024, u1 = (r[0] + r[2]) / 1024, v0 = 1 - (r[1] + r[3]) / 1024, v1 = 1 - r[1] / 1024;
    signs.quad(signs.vert(p[0], y0, -p[1], white, u0, v0), signs.vert(q[0], y0, -q[1], white, u1, v0), signs.vert(q[0], y1, -q[1], white, u1, v1), signs.vert(p[0], y1, -p[1], white, u0, v1));
    if (twoSided) sign(r, q, p, y0, y1, false);
  };

  // ---- the hall: glass all round (so the camera can see in), a roof, a pale floor
  const E0 = len / 2 - 5.5, E1 = len / 2 + 5.5, DOOR = 3.1, [f0, f1, se, ne] = station.p;
  for (const [s0, s1, y0] of [[0, E0, 0], [E1, len, 0], [E0, E1, DOOR]]) { wall(collide, P(s0, -0.15), P(s1, -0.15), y0, H - 0.4, 0.3, white); wall(glass, P(s0, -0.1), P(s1, -0.1), y0, H - 0.4, 0.1, white); }
  for (let s = 0; s <= len + 0.01; s += len / 16) { const q = P(s, -0.1); if (s < E0 - 0.3 || s > E1 + 0.3) decor.box(q[0], (H - 0.4) / 2, -q[1], 0.14, H - 0.4, 0.22, steel, rot); else decor.box(q[0], (H - 0.4 + DOOR) / 2, -q[1], 0.14, H - 0.4 - DOOR, 0.22, steel, rot); }
  wall(decor, P(E0, -0.1), P(E1, -0.1), DOOR, DOOR + 0.25, 0.3, steel);
  for (const [p, q] of [[f0, ne], [f1, se]]) { wall(collide, p, q, 0, H - 0.4, 0.3, white); wall(glass, p, q, 1.2, H - 0.4, 0.1, white); wall(decor, p, q, 0, 1.2, 0.24, C('#d9dcdc')); }
  const mid = IN(len / 2, 15.3);
  decor.box(mid[0], H - 0.2, -mid[1], len + 0.6, 0.3, 32.5, C('#eef0f0'), rot); lit.box(mid[0], H - 0.38, -mid[1], len + 0.2, 0.04, 32.1, C('#d4d8d9'), rot); collide.box(mid[0], H - 0.25, -mid[1], len + 0.6, 0.3, 32.5, white, rot);
  addPoly(decor, station.ring, 0.02, C('#cfccc4'));
  for (let t = 4; t < 28; t += 4.8) for (const s of [len * 0.2, len * 0.5, len * 0.8]) { const q = IN(s, t); if (q[0] < HALL_E - 1) lit.box(q[0], H - 0.43, -q[1], 7, 0.06, 0.5, C('#ffffff'), rot); }

  for (const [s0, s1] of [[0, len / 2 - 5.2], [len / 2 + 5.2, len]]) wall(decor, P(s0, 0.05), P(s1, 0.05), 3.2, 4.0, 0.05, C('#6950a1'));      // the purple band across the glass
  for (let s = 3.6; s < len - 2; s += 6.4) { const q = P(s, 3.3); lit.box(q[0], H - 0.1, -q[1], 3.4, 0.05, 1.5, C('#f4f6f6'), rot); }                    // rooflights in the canopy
  // ---- shops either side of the way in, facing the street and the hall
  for (const [s0, s1, r, col] of [[1.2, E0 - 1.2, R.ms, '#2e3a2c'], [E1 + 1.2, len - 1.2, R.smith, '#27406e']]) {
    const m = IN((s0 + s1) / 2, 3);
    solid.box(m[0], 1.6, -m[1], s1 - s0, 3.2, 5, C(col), rot, C('#4a4d52'));
    lit.box(m[0], 1.35, -m[1], s1 - s0 - 0.8, 2.1, 5.06, C('#f1e6c4'), rot);                      // lit shop windows, front and back
    const sm = (s0 + s1) / 2; sign(r, P(sm - 2.6, 0.14), P(sm + 2.6, 0.14), 2.35, 3.65); sign(r, IN(sm + 2.2, 5.56), IN(sm - 2.2, 5.56), 2.45, 3.55);
  }
  // ---- ticket machines along the back of the first shop
  for (let i = 0; i < 5; i++) {
    const q = IN(3 + i * 1.5, 6.0), sc = IN(3 + i * 1.5, 6.33);
    solid.box(q[0], 0.95, -q[1], 0.95, 1.9, 0.6, C(i < 3 ? '#5b4a9a' : '#22408f'), rot, steel);
    lit.box(sc[0], 1.3, -sc[1], 0.55, 0.42, 0.04, C('#bfe3ff'), rot);
  }
  // ---- the gateline: fifteen gates, glass either side. She does not have a ticket.
  const GT = 10.5, G0 = len / 2 - 7, G1 = len / 2 + 7;
  for (let s = G0; s <= G1 + 0.01; s += 1) {
    const q = IN(s, GT); solid.box(q[0], 0.5, -q[1], 0.3, 1.0, 1.5, C('#aeb3b6'), rot, C('#e3e5e6'));
    const y = IN(s, GT - 0.5); lit.box(y[0], 1.02, -y[1], 0.16, 0.03, 0.16, C('#ffd21f'), rot);       // the yellow card reader
    if (s + 1 <= G1 + 0.01) { const pq = IN(s + 0.5, GT); solid.box(pq[0], 0.62, -pq[1], 0.7, 0.72, 0.07, C('#33373c'), rot, C('#e8742a')); }
  }
  for (const [s0, s1] of [[0.3, G0 - 0.15], [G1 + 0.15, len - 0.3]]) {
    let a2 = IN(s0, GT), b2 = IN(s1, GT);
    if (b2[0] > HALL_E || a2[0] > HALL_E) continue;
    wall(collide, a2, b2, 0, 2.2, 0.2, white); wall(glass, a2, b2, 0, 2.2, 0.08, white); wall(decor, a2, b2, 2.2, 2.3, 0.12, steel);
  }
  sign(R.board, IN(len / 2 - 4, GT - 1), IN(len / 2 + 4, GT - 1), 3.3, 5.3);
  sign(R.out, IN(len / 2 + 3, GT + 1), IN(len / 2 - 3, GT + 1), 3.6, 5.1);

  // ---- stairs down to the platforms
  const X0 = HALL_E, X1 = HALL_E + STAIR_RUN, STEPS = 12, rise = -PLAT / STEPS, run = STAIR_RUN / STEPS;
  for (const [ya, yb, k] of STAIRS) {
    collide.quad(collide.vert(X0 - 0.05, 0.03, -ya, white), collide.vert(X1, PLAT, -ya, white), collide.vert(X1, PLAT, -yb, white), collide.vert(X0 - 0.05, 0.03, -yb, white));
    for (let i = 0; i < STEPS; i++) { const top = -(i + 1) * rise, h = top - TRENCH; decor.box(X0 + (i + 0.5) * run, top - h / 2, -(ya + yb) / 2, run, h, yb - ya, C('#9a9892'), 0, C('#b9b7b0')); }
    for (const y of [ya, yb]) {      // teal railings, solid
      both(decor, [decor.vert(X0, 0, -y, teal), decor.vert(X1, PLAT, -y, teal), decor.vert(X1, PLAT + 1.05, -y, teal), decor.vert(X0, 1.05, -y, teal)]);
      collide.quad(collide.vert(X0, 0, -y, white), collide.vert(X1, PLAT, -y, white), collide.vert(X1, PLAT + 1.3, -y, white), collide.vert(X0, 1.3, -y, white));
    }
    sign(R['p' + k], [X0 - 0.2, yb + 0.6], [X0 - 0.2, ya - 0.6], 2.6, 3.3, true);
    solid.box(X0 - 0.2, 1.65, -(yb + 0.7), 0.12, 3.3, 0.12, steel); solid.box(X0 - 0.2, 1.65, -(ya - 0.7), 0.12, 3.3, 0.12, steel);
    sign(R.out, [X1 + 1.5, ya], [X1 + 1.5, yb], PLAT + 2.5, PLAT + 3.2);                             // seen from the platform, looking back up
    for (const y of [ya, yb]) decor.box(X1 + 1.5, PLAT + 1.6, -y, 0.1, 3.2, 0.1, steel);
  }

  // ---- platform level
  const K = [40.2, 13.6];                      // Puccino's: a kiosk at the head of platforms 4 and 5
  solid.box(K[0], PLAT + 1.3, -K[1], 3.4, 2.6, 2.6, teal, 0, C('#3a2418'));
  decor.box(K[0], PLAT + 2.75, -(K[1] - 0.3), 4.2, 0.12, 3.6, C('#3a2418'));                          // roof oversailing the counter
  decor.box(K[0], PLAT + 1.0, -(K[1] - 1.45), 3.0, 0.1, 0.5, C('#d9c9a8'));                           // the counter
  lit.box(K[0], PLAT + 1.75, -(K[1] - 1.31), 2.8, 1.2, 0.04, C('#f6e7c1'));                           // the lit serving hatch
  for (let i = 0; i < 4; i++) solid.cyl(K[0] - 1.1 + i * 0.5, PLAT + 1.05, -(K[1] - 1.5), 0.06, 0.05, 0.16, C('#ffffff'), 6);   // cups waiting on the counter
  sign(R.pucc, [K[0] - 1.6, K[1] - 1.32], [K[0] + 1.6, K[1] - 1.32], PLAT + 2.15, PLAT + 2.7);
  sign(R.pucc, [K[0] - 1.72, K[1] + 1.2], [K[0] - 1.72, K[1] - 1.2], PLAT + 2.0, PLAT + 2.6);
  // name boards, benches
  for (const [x, y, r] of [[47, -8.5, R.liz], [70, -8.5, R.liz], [96, -8.6, R.liz], [43, 6.5, R.liz], [47, 17.3, R.tube], [72, 18, R.tube]]) {
    for (const o of [-0.95, 0.95]) decor.box(x + o, PLAT + 1.1, -y, 0.08, 2.2, 0.08, steel);
    sign(r, [x - 0.9, y], [x + 0.9, y], PLAT + 1.25, PLAT + 2.15, true);
  }
  for (const [x, y] of [[52, -8.5], [60, -8.5], [84, -8.6], [50, 6.8], [54, 17.6], [42, -24]]) { solid.box(x, PLAT + 0.42, -y, 1.8, 0.1, 0.5, C('#c8382f')); solid.box(x, PLAT + 0.2, -y, 1.5, 0.4, 0.1, C('#8f969b')); }
  // glazed trainshed on green ironwork over the Underground platforms
  for (let x = 46; x <= 82; x += 9) for (const y of [11, 27.5]) { decor.cyl(x, PLAT, -y, 0.14, 0.11, 4.6, C('#2e6b4a'), 8); decor.box(x, PLAT + 4.6, -19.25, 0.2, 0.3, 16.5, C('#2e6b4a')); }
  glass.box(64, PLAT + 4.85, -19.25, 37, 0.08, 17, white);
  // parked Underground trains: Central line at platform 6, District line at platform 8
  const east = p => p[0][0] < p[p.length - 1][0] ? p : [...p].reverse();
  world.parkedCars = [];
  const parked = (rail, d0, n, door, skirt, buffer) => {
    const at = d => { let i = 0; while (i < rail.length - 2 && Math.hypot(rail[i + 1][0] - rail[i][0], rail[i + 1][1] - rail[i][1]) < d) { d -= Math.hypot(rail[i + 1][0] - rail[i][0], rail[i + 1][1] - rail[i][1]); i++; } const a = rail[i], b = rail[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    if (buffer) { const bs = at(d0 - 11); solid.box(bs[0], TRENCH + 0.7, -bs[1], 0.6, 1.4, 2.2, C('#c8382f'), bs[2], C('#f2f2ee')); }
    for (let k = 0; k < n; k++) {
      const [x, y, r] = at(d0 + k * 15.5), y0 = TRENCH + 0.35;
      collide.box(x, y0 + 2.2, -y, 15.2, 3.5, 2.8, white, r);         // drawn with the train model (see life.js)
      world.parkedCars.push([x, y, r, TRENCH + 0.25, k % 2 === 1]);
    }
  };
  const central = data.rails.filter(r => /central/i.test(r.n) && r.p.some(p => p[0] < 52)).map(r => east(r.p)).sort((p, q) => q.length - p.length)[0];
  if (central) parked(central, 11.5, 4, '#dc241f', '#1c3f94', true);
  const district = data.rails.filter(r => /district/i.test(r.n) && Math.min(...r.p.map(p => p[0])) < 10 && Math.max(...r.p.map(p => p[0])) > 200).map(r => east(r.p))[0];
  if (district) parked(district, 48, 6, '#dc241f', '#1c3f94', false);

  // ---- along the platforms (worked out from the platform outlines, which slant across the map)
  const yr = (refs, x) => { let lo = 1e9, hi = -1e9; for (const p of data.platforms) if (refs.includes(p.ref)) p.p.forEach((a, i) => { const b = p.p[(i + 1) % p.p.length]; if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) return; const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); lo = Math.min(lo, y); hi = Math.max(hi, y); }); return hi - lo > 1 ? [lo, hi] : null; };
  const grey = C('#6f767c'), pale = C('#c9ced2');
  // flat steel canopies. Solid: she can land on them.
  for (const [refs, xa, xb] of [[['2', '3'], 38, 96], [['1'], 36, 84], [['4'], 46, 100]]) for (let x = xa; x < xb; x += 9) {
    const r = yr(refs, x + 4.5); if (!r) continue;
    const cy = (r[0] + r[1]) / 2, w = Math.max(2.4, r[1] - r[0] - 1.6);
    solid.box(x + 4.5, PLAT + 3.55, -cy, 9.02, 0.22, w, grey, 0, pale); lit.box(x + 4.5, PLAT + 3.42, -cy, 9.0, 0.04, w - 0.3, C('#b9bec2'));
    solid.box(x + 0.3, PLAT + 1.72, -cy, 0.22, 3.44, 0.22, grey);
  }
  // overhead line gantries across the four main-line tracks
  for (const x of [60, 112, 164, 214]) {
    const a = yr(['1'], x), b = yr(['4'], x); if (!a || !b) continue;
    const y0 = a[0] + 0.5, y1 = b[1] - 0.5;
    for (const y of [y0, y1]) solid.box(x, PLAT + 3.4, -y, 0.3, 6.8, 0.3, pale);
    for (const h of [6.2, 6.9]) decor.box(x, PLAT + h, -(y0 + y1) / 2, 0.14, 0.14, y1 - y0, pale);
    for (let y = y0 + 1; y < y1; y += 1.6) decor.box(x, PLAT + 6.55, -y, 0.08, 0.7, 0.08, pale);
    for (const tr of [['1', '2'], ['3', '4']]) { const p = yr([tr[0]], x), q = yr([tr[1]], x); if (p && q) for (const o of [-1.9, 1.9]) decor.box(x, PLAT + 5.7, -((p[1] + q[0]) / 2 + o), 0.08, 1.0, 0.08, pale); }
  }
  // a waiting shelter with blue lower panels, lamp posts further out
  { const r = yr(['2', '3'], 104); if (r) { const cy = (r[0] + r[1]) / 2; collide.box(104, PLAT + 1.2, -cy, 5, 2.4, 1.8, white); glass.box(104, PLAT + 1.65, -cy, 5, 1.5, 1.8, white); decor.box(104, PLAT + 0.45, -cy, 5.02, 0.9, 1.82, C('#2b4f9c')); decor.box(104, PLAT + 2.45, -cy, 5.4, 0.1, 2.2, pale); } }
  for (let x = 110; x < 220; x += 22) for (const refs of [['2', '3'], ['1'], ['4']]) { const r = yr(refs, x); if (!r) continue; const cy = (r[0] + r[1]) / 2; solid.cyl(x, PLAT, -cy, 0.07, 0.06, 4.4, pale, 6); decor.box(x, PLAT + 4.4, -cy, 0.9, 0.08, 0.25, pale); }
  // the footbridge at the far end, with stairs down to the islands
  const flight = (xTop, xBot, ya, yb, top, col) => {
    const n = 12, rise = (top - PLAT) / n, run = (xBot - xTop) / n;
    collide.quad(collide.vert(xTop, top, -ya, white), collide.vert(xBot, PLAT, -ya, white), collide.vert(xBot, PLAT, -yb, white), collide.vert(xTop, top, -yb, white));
    for (let i = 0; i < n; i++) { const t = top - (i + 1) * rise, h = Math.min(0.6, t - PLAT + 0.01); decor.box(xTop + (i + 0.5) * run, t - h / 2, -(ya + yb) / 2, Math.abs(run), h, yb - ya, C('#8d9297'), 0, C('#b4b8bc')); }
    for (const y of [ya, yb]) { both(decor, [decor.vert(xTop, top, -y, col), decor.vert(xBot, PLAT, -y, col), decor.vert(xBot, PLAT + 1.05, -y, col), decor.vert(xTop, top + 1.05, -y, col)]); collide.quad(collide.vert(xTop, top, -y, white), collide.vert(xBot, PLAT, -y, white), collide.vert(xBot, PLAT + 1.3, -y, white), collide.vert(xTop, top + 1.3, -y, white)); }
  };
  const waiting = [];
  {
    const BX = 172, a = yr(['2', '3'], BX), b = yr(['5', '6'], BX) || yr(['4'], BX);
    if (a && b) {
      const ya = (a[0] + a[1]) / 2, yb = (b[0] + b[1]) / 2, top = PLAT + 5.3;
      solid.box(BX + 1.2, top - 0.15, -(ya + yb) / 2, 2.6, 0.3, yb - ya + 4, grey, 0, C('#8d9297'));
      for (const o of [-0.1, 2.5]) { solid.box(BX + o, top + 0.6, -(ya + yb) / 2, 0.1, 1.2, yb - ya + 4, grey); }
      for (const y of [ya, yb]) { flight(BX - 0.1, BX - 10.5, y - 1.2, y + 1.2, top, grey); for (const o of [0.2, 2.2]) solid.box(BX + o, PLAT + 2.5, -y, 0.25, 5, 0.25, grey); }
    }
  }
  // people waiting for trains (and a few in the hall)
  for (const [refs, x, f] of [[['2', '3'], 50, 0.25], [['2', '3'], 58, 0.75], [['2', '3'], 71, 0.3], [['2', '3'], 88, 0.7], [['2', '3'], 120, 0.25], [['4'], 64, 0.3], [['4'], 90, 0.35], [['4'], 126, 0.3], [['1'], 48, 0.7], [['1'], 70, 0.65], [['5', '6'], 60, 0.5], [['5', '6'], 78, 0.4]]) {
    const r = yr(refs, x); if (r) waiting.push([x, r[0] + (r[1] - r[0]) * f, PLAT, f < 0.5 ? Math.PI : 0]);
  }
  for (const [s2, t] of [[len / 2 - 3, 6], [len / 2 + 4, 7.5], [5, 8], [len / 2 + 1, 16]]) { const q = IN(s2, t); waiting.push([q[0], q[1], 0, rot + (t > 12 ? Math.PI : 0)]); }
  scene.add(glass.mesh(new THREE.MeshStandardMaterial({ color: 0xbfd6dd, transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide })));
  scene.add(lit.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
  scene.add(signs.mesh(new THREE.MeshBasicMaterial({ map: tex })));
  const g0 = IN(len / 2, GT);
  world.station = { hall: station.p, gate: { at: g0, n: [-Math.sin(rot), Math.cos(rot)], half: (G1 - G0) / 2 + 1 }, kiosk: K, plat: PLAT, waiting };
}

// Picture fronts: img/mask_<name>.png marks where the glass is. There the picture is sampled a little further along the line of
// sight, as if what is behind the glass sat 0.4 m back, with a dark reveal at the edge and a sky reflection. Windows look set in.
const MASKED = ['mallA', 'mallB', 'mallS', 'shanakee', 'havenpar', 'hb', 'centre3', 'hsbc', 'nero', 'lloyds', 'sports', 'northstar', 'natwest', 'arcadia'];
// Doorways and walk-in rooms are cut out of the buildings' outside walls with these (filled in by inside.js):
// a: centre x, z and the wall's direction; b: half width along it, height, half depth across it.
const HOLES = { a: { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 1, 0)) }, b: { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0)) } };
function withHoles(m) {
  const prev = m.onBeforeCompile, key = prev ? prev.toString() : 'plain';
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    sh.uniforms.uHoleA = HOLES.a; sh.uniforms.uHoleB = HOLES.b;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHoleW;').replace('#include <project_vertex>', '#include <project_vertex>\nvHoleW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHoleW; uniform vec4 uHoleA[16]; uniform vec4 uHoleB[16];')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        for (int i = 0; i < 16; i++) {
          vec4 A = uHoleA[i], Bh = uHoleB[i];
          if (Bh.x <= 0.0) continue;
          vec2 d = vHoleW.xz - A.xy;
          if (abs(dot(d, A.zw)) < Bh.x && abs(dot(d, vec2(-A.w, A.z))) < Bh.z && vHoleW.y < Bh.y) discard;
        }`);
  };
  m.customProgramCacheKey = () => key + '|holes';
  return m;
}

function faceMaterial(f, w, h) {
  const m = new THREE.MeshStandardMaterial({ map: imageTexture(`img/face_${f.img}.webp`), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  if (!MASKED.includes(f.img)) return m;
  const mask = texCache['mask' + f.img] || (texCache['mask' + f.img] = loader.load(`img/mask_${f.img}.png`));
  const [ua, ub] = f.uv || [0, 1], size = new THREE.Vector2(w / (ub - ua), h);
  m.onBeforeCompile = sh => {
    sh.uniforms.uMask = { value: mask }; sh.uniforms.uFace = { value: size };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; uniform sampler2D uMask; uniform vec2 uFace; float gGlass = 0.0;')
      .replace('#include <map_fragment>', `
        vec4 sampledDiffuseColor = texture2D(map, vMapUv);
        if (texture2D(uMask, vMapUv).r > 0.5) {
          vec3 N = normalize(vWn), V = normalize(vWp - cameraPosition);
          float facing = abs(dot(V, N));
          vec3 T0 = normalize(vec3(-N.z, 0.0, N.x));
          vec3 Tr = dFdx(vWp) * dFdy(vMapUv).y - dFdy(vWp) * dFdx(vMapUv).y;
          float sg = (dFdx(vMapUv).x * dFdy(vMapUv).y - dFdy(vMapUv).x * dFdx(vMapUv).y) * dot(Tr, T0) < 0.0 ? -1.0 : 1.0;
          vec2 uv2 = vMapUv + vec2(dot(V, T0) * sg, V.y) / max(facing, 0.25) * 0.4 / uFace;
          vec3 c = texture2D(uMask, uv2).r > 0.5 ? texture2D(map, uv2).rgb : sampledDiffuseColor.rgb * 0.16;
          sampledDiffuseColor.rgb = c * 0.95;
          gGlass = 0.05 + 0.6 * pow(1.0 - facing, 3.0);
        }
        diffuseColor *= sampledDiffuseColor;`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(0.5, 0.66, 0.8), gGlass);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'face-glass';
  return m;
}

// Generic shopfronts: the glass is not a flat picture. For each pixel of glass the shader works out where the line of sight
// would land inside a small box-shaped room behind it (back wall with shelves, floor, ceiling, side walls), so the inside
// shifts as you walk past, with a sky reflection that strengthens at a glancing angle.
function shopfrontMaterial() {
  const atlas = loader.load('img/shop_atlas.jpg'); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4;
  const mask = loader.load('img/shop_mask.png');
  const m = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.75 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uMask = { value: mask };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform sampler2D uMask; float gShopGlass = 0.0;
      float h1(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      vec3 shopRoom(vec2 uv, vec2 f, float bay) {
        vec3 N = normalize(vWn), V = normalize(vWp - cameraPosition);
        float facing = max(-dot(V, N), 0.05);
        vec3 T0 = normalize(vec3(-N.z, 0.0, N.x));
        vec3 Tr = dFdx(vWp) * dFdy(uv).y - dFdy(vWp) * dFdx(uv).y;
        float sg = (dFdx(uv).x * dFdy(uv).y - dFdy(uv).x * dFdx(uv).y) * dot(Tr, T0) < 0.0 ? -1.0 : 1.0;
        vec3 d = vec3(dot(V, T0) * sg, V.y, facing);
        const vec3 R = vec3(4.2, 4.3, 3.4);
        vec3 p = vec3(f.x * R.x, f.y * R.y, 0.0);
        vec3 tm = (step(0.0, d) * R - p) / (d + vec3(1e-5));
        float t = min(min(tm.x, tm.y), tm.z);
        vec3 hit = p + d * t, col;
        vec3 tint = 0.55 + 0.45 * vec3(h1(vec3(bay, 1.0, 0.0)), h1(vec3(bay, 2.0, 0.0)), h1(vec3(bay, 3.0, 0.0)));
        if (t == tm.z) {                                   // back wall: shelves of stock
          float row = floor(hit.y * 2.1), cell = floor(hit.x * 4.0 + row * 0.5);
          float board = step(0.9, fract(hit.y * 2.1));
          vec3 stock = 0.35 + 0.65 * vec3(h1(vec3(cell, row, bay)), h1(vec3(cell, row, bay + 5.0)), h1(vec3(cell, row, bay + 9.0)));
          float gap = step(0.12, fract(hit.x * 4.0 + row * 0.5)) * step(fract(hit.y * 2.1), 0.72);
          col = mix(tint * 0.75, stock, gap * step(hit.y, 3.0));
          col = mix(col, vec3(0.86, 0.84, 0.8), board);
        } else if (t == tm.y) {
          if (d.y < 0.0) { col = vec3(0.62, 0.52, 0.4) * (0.85 + 0.15 * step(0.5, fract(hit.x * 1.4))); }   // floorboards
          else { float lamp = smoothstep(0.35, 0.2, abs(fract(hit.z * 0.9) - 0.5)) * step(0.3, fract(hit.x * 0.8)); col = mix(vec3(0.8, 0.8, 0.78), vec3(1.6, 1.5, 1.3), lamp); }
        } else {
          col = tint * 0.9 * (0.8 + 0.2 * step(0.5, fract(hit.y * 0.7)));                                    // side walls
          float rack = step(0.4, fract(hit.z * 1.3)) * step(hit.y, 1.9) * step(0.5, hit.y);
          col = mix(col, 0.3 + 0.7 * vec3(h1(vec3(floor(hit.z * 1.3), bay, 1.0)), h1(vec3(floor(hit.z * 1.3), bay, 2.0)), h1(vec3(floor(hit.z * 1.3), bay, 3.0))), rack * 0.8);
        }
        col = pow(col, vec3(3.2)) * mix(0.42, 0.14, hit.z / R.z) * vec3(1.0, 0.9, 0.76);
        col *= 0.6 + 0.4 * smoothstep(0.8, 0.62, f.y);                      // shade under the fascia
        float fres = pow(1.0 - facing, 3.0);
        col = mix(col, vec3(0.5, 0.66, 0.8), 0.06 + 0.6 * fres);
        col += 0.035 * (1.0 - smoothstep(0.0, 0.06, abs(fract((f.x + f.y * 0.45) * 1.5 + vWp.x * 0.02) - 0.5) - 0.08));
        return col;
      }`).replace('#include <map_fragment>', `
        float bay = floor(vMapUv.x) + floor(vWp.x * 0.07) * 13.0 + floor(vWp.z * 0.07) * 7.0;
        vec2 bf = vec2(fract(vMapUv.x), clamp(vMapUv.y, 0.0, 1.0));
        float tile = floor(h1(vec3(bay, 4.0, 1.0)) * 5.999);
        vec2 auv = (vec2(mod(tile, 3.0), 1.0 - floor(tile / 3.0)) + clamp(bf, 0.004, 0.996)) / vec2(3.0, 2.0);
        vec2 gx = dFdx(vMapUv) / vec2(3.0, 2.0), gy = dFdy(vMapUv) / vec2(3.0, 2.0);
        vec4 sampledDiffuseColor = textureGrad(map, auv, gx, gy);
        sampledDiffuseColor.rgb *= 0.86 + 0.28 * h1(vec3(bay, 7.0, 2.0));
        gShopGlass = step(0.5, textureGrad(uMask, auv, gx, gy).r);
        diffuseColor *= sampledDiffuseColor;`)
      .replace('#include <opaque_fragment>', 'if (gShopGlass > 0.5 && dot(normalize(vWp - cameraPosition), normalize(vWn)) < 0.0) outgoingLight = shopRoom(vMapUv, bf, bay);\n#include <opaque_fragment>');
  };
  return m;
}

function shopfrontTexture() {
  return canvasTexture(128, 128, (g, W, H) => {
    g.fillStyle = '#3b3f45'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#3d5362'; g.fillRect(6, 34, 78, 68);            // window
    g.fillStyle = '#6f8fa3'; g.fillRect(6, 34, 78, 20);
    g.fillStyle = '#e8d9a8'; g.fillRect(12, 70, 30, 26); g.fillStyle = '#c96f4a'; g.fillRect(48, 76, 28, 20);
    g.fillStyle = '#18222a'; g.fillRect(92, 34, 30, 90);           // door
    g.fillStyle = '#6f8fa3'; g.fillRect(94, 36, 26, 60);
    g.fillStyle = '#c9a15a'; g.fillRect(114, 78, 3, 10);
    g.fillStyle = '#2a2d31'; g.fillRect(0, 102, 88, 26);           // stall riser
    g.fillStyle = '#54595f'; g.fillRect(0, 0, W, 30);              // fascia (the sign sits over this)
  });
}

// Sign colours for well-known names: [background, text]
const BRANDS = [
  ['mcdonald', '#c8102e', '#ffc72c'], ['starbucks', '#00704a', '#fff'], ['m&s', '#111', '#b9d77e'], ['marks', '#111', '#b9d77e'],
  ['boots', '#05054b', '#fff'], ['lloyds', '#006a4d', '#fff'], ['natwest', '#42145f', '#fff'], ['metro bank', '#0f3ea3', '#fff'],
  ['morrisons', '#00563f', '#ffd500'], ['tk maxx', '#d6001c', '#fff'], ['greggs', '#00539f', '#f9b000'], ['pret', '#7b1c2e', '#fff'],
  ['costa', '#6d1f37', '#fff'], ['subway', '#008c15', '#ffc600'], ['five guys', '#d21033', '#fff'], ['nando', '#161616', '#e4002b'],
  ['whsmith', '#0057b8', '#fff'], ['sainsbury', '#f06c00', '#fff'], ['tesco', '#00539f', '#ee1c2e'], ['waterstones', '#111', '#fff'],
  ['holland', '#00693c', '#fff'], ['halifax', '#005eb8', '#fff'], ['santander', '#ec0000', '#fff'], ['barclays', '#00aeef', '#fff'],
  ['hsbc', '#fff', '#db0011'], ['nationwide', '#1b2a6b', '#fff'], ['ee', '#007b85', '#ffe600'], ['three', '#111', '#fff'],
  ['vodafone', '#e60000', '#fff'], ['o2', '#0019a5', '#fff'], ['h&m', '#fff', '#e50010'], ['jd sports', '#111', '#fff'],
  ['superdrug', '#e6007e', '#fff'], ['specsavers', '#009b48', '#fff'], ['vision express', '#e2001a', '#fff'], ['clarks', '#00563f', '#fff'],
  ['ladbrokes', '#e1001a', '#fff'], ['betfred', '#00215e', '#e30613'], ['paddy power', '#004833', '#fff'], ['kfc', '#a3080c', '#fff'],
  ['popeyes', '#f25600', '#fff'], ['wingstop', '#00503c', '#fff'], ['wasabi', '#7ab800', '#111'], ['itsu', '#e5007d', '#fff'],
  ['rituals', '#111', '#d8c9a3'], ['tiger', '#111', '#fff'], ['decathlon', '#0082c3', '#fff'], ['miniso', '#e60012', '#fff'],
  ['river island', '#111', '#fff'], ['robert dyas', '#c8102e', '#fff'], ['card factory', '#00458a', '#ffdd00'], ['poundland', '#00a19a', '#fff'],
  ['game', '#111', '#a020f0'], ['deichmann', '#00843d', '#fff'], ['sports direct', '#16408b', '#e31b23'], ['body shop', '#004236', '#fff'],
  ['foot locker', '#111', '#fff'], ['warren james', '#111', '#c9a15a'], ['smiggle', '#ec008c', '#fff'], ['pandora', '#f3c6cf', '#111'],
  ['hotel chocolat', '#1c1410', '#d9b77a'], ['north star', '#1d3a2b', '#e9d9a6'], ['shanakee', '#12492f', '#f1d27a'], ['bagel', '#f2b632', '#111'],
  ['joe blake', '#222', '#fff'], ['puccino', '#3a2418', '#f4e3c1'], ['electric coffee', '#1b1b1b', '#f2c94c'], ['hare & tortoise', '#7a1420', '#fff'],
  ['black sheep', '#111', '#fff'], ['caff', '#5a3a26', '#fff'], ['timpson', '#1f1f1f', '#ffd200'], ['post office', '#da291c', '#fff'],
];
const SIGN_COLOURS = [['#27374d', '#fff'], ['#5c2a2a', '#f6e7c8'], ['#1f4d3a', '#fff'], ['#f3efe4', '#222'], ['#2b2b2b', '#e8c46a'], ['#3d2f5b', '#fff'], ['#a33b2a', '#fff'], ['#e9e2d0', '#7a1c1c'], ['#234e6b', '#fff'], ['#4a3b2a', '#f3e2c0']];
function signColours(name) {
  const n = name.toLowerCase();
  for (const [k, bg, fg] of BRANDS) if (n.includes(k)) return [bg, fg];
  return SIGN_COLOURS[Math.floor(hash(name) * SIGN_COLOURS.length)];
}

const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';
function fitText(g, text, cx, cy, maxW, px, weight = 700) {
  g.font = `${weight} ${px}px ${FONT}`;
  const w = g.measureText(text).width;
  g.save(); g.translate(cx, cy); if (w > maxW) g.scale(maxW / w, 1);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 0); g.restore();
}

export function buildEaling(scene, RAPIER, physics, data) {
  const [X0, X1, Y0, Y1] = data.bounds;
  // detail: a pattern worked out from the position on the ground (paving slabs, asphalt grain, grass), so flat colours get some surface
  const DETAIL = { paving: ['paving', 2.4], road: ['asphalt', 4], grass: ['grass', 6], roof: ['asphalt', 2.6] };      // img/floor_<name>.jpg, metres per repeat
  const detailTex = n => { if (!texCache['floor' + n]) { const t = texCache['floor' + n] = loader.load(`img/floor_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; } return texCache['floor' + n]; };
  const flatMat = (off = 0, detail = null) => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: off !== 0, polygonOffsetFactor: off, polygonOffsetUnits: off * 2 });      // matte anyway, and much cheaper per pixel than Standard
    if (detail) {
      m.onBeforeCompile = sh => {
        sh.uniforms.uDet = { value: detailTex(DETAIL[detail][0]) }; sh.uniforms.uDetS = { value: 1 / DETAIL[detail][1] };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform sampler2D uDet; uniform float uDetS;')
          .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= texture2D(uDet, vWp.xz * uDetS).rgb * 1.99;');
      };
      m.customProgramCacheKey = () => 'ground';
    }
    return m;
  };
  const solid = new Builder();        // anything in here is drawn AND is solid to bump into
  const decor = new Builder();        // drawn only
  const world = { data, solid, bounds: data.bounds, walls: [], trees: [], stopsInfo: [] };
  // posts and trunks people should walk round: a 4 m grid of [x, y, radius]
  const obsGrid = new Map(), obsKey = (i, j) => i * 100003 + j, EMPTY = [];
  const obstacle = (x, y, r) => { const k = obsKey(Math.floor(x / 4), Math.floor(y / 4)); if (!obsGrid.has(k)) obsGrid.set(k, []); obsGrid.get(k).push([x, y, r]); };
  world.obstacleNear = (x, y) => { const i = Math.floor(x / 4), j = Math.floor(y / 4), out = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = obsGrid.get(obsKey(i + a, j + b)); if (c) for (const o of c) if (Math.abs(o[0] - x) < 1.5 && Math.abs(o[1] - y) < 1.5) out.push(o); } return out.length ? out : EMPTY; };

  // ------------------------------------------------------------ buildings: classify
  const B = data.buildings;
  for (const b of B) { b.c = centroid(b.p); b.h = b.l <= 1.6 ? b.l * 4 : SHOP_H + (b.l - 1) * FLOOR; b.pois = []; }
  const byName = n => B.filter(b => b.n === n);
  {   // the mapped station outline also covers the platforms; keep only the ticket hall as a building
    const st = B.find(b => b.k === 'train_station');
    if (st) {
      const near = (x, y) => st.p.reduce((m, q) => Math.hypot(q[0] - x, q[1] - y) < Math.hypot(m[0] - x, m[1] - y) ? q : m);
      const f0 = near(-7.8, 7.5), f1 = near(-0.5, -32.4);
      st.front = [f0, f1]; st.p = [f0, f1, [HALL_E, f1[1] + 2], [HALL_E, f0[1] + 2.9]]; st.c = centroid(st.p);
      data.platforms.push({ p: [[36, 3.6], [44, 3.6], [44, 24], [36, 24]] });      // the head of platforms 4 to 6, where the stairs land
    }
  }
  const edges = [];                   // every outside wall: { b, a, c (ends), len }
  for (const b of B) {
    const ring = polyArea(b.p) > 0 ? b.p : [...b.p].reverse();
    b.ring = ring;
    for (let i = 0; i < ring.length; i++) edges.push({ b, a: ring[i], c: ring[(i + 1) % ring.length] });
  }
  // each named place goes on the nearest outside wall
  for (const poi of data.pois) {
    let best = null;
    for (const e of edges) {
      if (Math.abs(e.b.c[0] - poi.x) > 120 || Math.abs(e.b.c[1] - poi.y) > 120) continue;
      const n = nearestOnSeg(poi.x, poi.y, e.a, e.c);
      if (!best || n.d < best.d) best = { ...n, e };
    }
    if (best && best.d < 13) { poi.wall = best; best.e.b.pois.push(poi); }
  }
  const station = B.find(b => b.k === 'train_station') || byName('Ealing Broadway')[0];
  const church = byName('Christ The Saviour')[0];
  for (const b of B) {
    const a = Math.abs(polyArea(b.p));
    b.shop = b.pois.length > 0 || ['retail', 'commercial'].includes(b.k);
    if (b === station) { b.pal = 'glass'; b.shop = false; }
    else if (b === church || b.k === 'church' || b.n.includes('Church')) { b.pal = b === church ? 'stone' : 'red'; b.shop = false; }
    else if (b.n === 'Villiers House') b.pal = 'concrete';
    else if (b.n === 'Ealing Broadway Centre' || (a > 3000 && b.c[1] < -150 && b.c[0] > -200 && b.c[0] < 0)) b.pal = 'centre';
    else if (/House$/.test(b.n) && b.l >= 8) b.pal = 'office';
    else if (b.n === 'Springbridge Road' || b.k === 'parking') b.pal = 'concrete';
    else if (b.pois.some(p => /natwest/i.test(p.n))) { b.pal = 'stone'; b.oldTownHall = true; }
    else if (a > 2500) b.pal = 'office';
    else if (b.pois.some(p => /starbucks|shanakee/i.test(p.n))) b.pal = 'thirties';     // the 1930s parade facing the station
    else if (b.pois.some(p => /nero|sainsbury/i.test(p.n))) b.pal = 'modern';
    else if (b.pois.some(p => /hsbc/i.test(p.n))) b.pal = 'stucco';
    else if (b.pois.some(p => /north star|carphone|clark/i.test(p.n))) b.pal = 'red';
    else if (b.k === 'house' || b.k === 'residential') b.pal = hash(b.id) < 0.6 ? 'stock' : 'red';
    else b.pal = ['red', 'red', 'stock', 'red', 'stock', 'stucco', 'thirties', 'stock'][Math.floor(hash(b.id) * 8)];
  }
  if (station) station.h = 7.2;
  for (const w of WRAPS) { const b = byName(w.name)[0]; if (b) { b.wrap = w; b.shop = false; if (w.h) b.h = w.h; } }
  const faces = [];
  for (const f of FACES) {
    if (f.pin) {
      let e = null, bd = 9, hit = null;
      for (const c of edges) { const n = nearestOnSeg(f.pin[0], f.pin[1], c.a, c.c); if (n.d < bd) { bd = n.d; e = c; hit = n; } }
      if (!e) continue;
      if (f.eaves) e.b.h = f.h * f.eaves;
      for (const p of data.pois) if (f.re.test(p.n)) p.face = f;
      faces.push({ f, poi: { wall: { ...hit, e } }, e });
      continue;
    }
    const poi = data.pois.find(p => f.re.test(p.n) && p.wall);
    if (!poi) continue;
    // use the wall of that building that looks onto a street, not whichever happens to be nearest the map pin
    const bld = poi.wall.e.b, nearRoad = (x, y) => Math.min(...data.roads.filter(r => r.k !== 'service').flatMap(r => r.p.slice(0, -1).map((p, i) => nearestOnSeg(x, y, p, r.p[i + 1]).d)));
    let e = poi.wall.e, bestS = Infinity;
    for (const c of edges) {
      if (c.b !== bld) continue;
      if (f.corner) { const sc = Math.hypot((c.a[0] + c.c[0]) / 2 - f.corner[0], (c.a[1] + c.c[1]) / 2 - f.corner[1]); if (sc < bestS) { bestS = sc; e = c; } continue; }
      const len = Math.hypot(c.c[0] - c.a[0], c.c[1] - c.a[1]); if (len < 4.5) continue;
      const mx = (c.a[0] + c.c[0]) / 2, my = (c.a[1] + c.c[1]) / 2, nx = (c.c[1] - c.a[1]) / len, ny = -(c.c[0] - c.a[0]) / len;
      const sc = nearRoad(mx + nx * 6, my + ny * 6) - nearRoad(mx, my) + Math.hypot(mx - poi.x, my - poi.y) * 0.15 - Math.min(len, f.w) * 0.3;
      if (sc < bestS) { bestS = sc; e = c; }
    }
    poi.wall = { ...nearestOnSeg(poi.x, poi.y, e.a, e.c), e };
    if (!f.keepH) bld.h = f.h * f.eaves;
    poi.face = f;
    faces.push({ f, poi, e });
  }

  // ------------------------------------------------------------ buildings: geometry
  const white = C('#ffffff');
  const facades = {};                 // palette -> Builder
  const shopB = new Builder(), roofB = new Builder();
  const collide = new Builder();
  const sealed = [];
  for (const b of B) {
    const fb = facades[b.pal] || (facades[b.pal] = new Builder());
    const tint = C('#ffffff').multiplyScalar(0.88 + 0.12 * hash(b.id + 'tint'));
    const im = !!PALETTES[b.pal].img, vs = im ? FLOOR * 2 : FLOOR, uu = im ? 0.5 : 1;
    if (b === station) continue;       // the station is built by hand (see landmarks): you can go inside
    if (b === church) continue;        // the church is a model (see landmarks), and collides as its own shape
    sealed.push(b);              // its outside walls are made solid later, once the doorways are known (world.sealWalls)
    addPoly(collide, b.ring, b.h, white);
    if (b.wrap) { const wb = facades['wrap:' + b.wrap.img] || (facades['wrap:' + b.wrap.img] = new Builder()); let run = 0; b.ring.forEach((p, i) => { const q = b.ring[(i + 1) % b.ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u0 = run / b.wrap.w, u1 = (run += l) / b.wrap.w; wb.quad(wb.vert(p[0], 0, -p[1], white, u0, 0), wb.vert(q[0], 0, -q[1], white, u1, 0), wb.vert(q[0], b.h, -q[1], white, u1, 1), wb.vert(p[0], b.h, -p[1], white, u0, 1)); }); addPoly(roofB, b.ring, b.h, C('#5a5a5e')); continue; }
    if (b.shop && b.h > SHOP_H + 1) {
      addWalls(shopB, b.ring, 0, SHOP_H, white, 4.2, SHOP_H);
      addWalls(fb, b.ring, SHOP_H, b.h, tint, BAY, vs, 0, uu);
    } else {
      addWalls(fb, b.ring, 0, b.h, tint, BAY, vs, 0, uu);
    }
    const roofCol = b.pal === 'stone' || b.pal === 'centre' ? C('#4d5158') : C(hash(b.id + 'r') < 0.5 ? '#5a5a5e' : '#6b6660');
    addPoly(roofB, b.ring, b.h, roofCol);
    // parapet lip so roofs do not look like lids
    if (b.h > 5 && b.pal !== 'glass') addWalls(roofB, b.ring, b.h, b.h + 0.5, C(PALETTES[b.pal].wall).multiplyScalar(0.8));
  }
  for (const [pal, fb] of Object.entries(facades)) {
    const m = fb.mesh(withHoles(new THREE.MeshStandardMaterial({ map: pal.startsWith('wrap:') ? imageTexture(`img/wrap_${pal.slice(5)}.webp`, true) : PALETTES[pal].img ? imageTexture(`img/tile_${PALETTES[pal].img}.jpg`, true) : facadeTexture(PALETTES[pal]), vertexColors: true, roughness: 0.95 })));
    m.castShadow = true; scene.add(m);
  }
  scene.add(shopB.mesh(withHoles(shopfrontMaterial())));
  { const m = roofB.mesh(flatMat(0, 'roof')); m.castShadow = true; scene.add(m); }

  // ------------------------------------------------------------ what is up on the roofs
  // Plant, chimney stacks, skylights and odds and ends, so the roofs she can fling herself onto are worth the trip.
  world.roofs = [];
  for (const b of B) {
    if (b === station || b === church || b.pal === 'glass' || b.h > 40) continue;
    const xs = b.p.map(p => p[0]), ys = b.p.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const area = Math.abs(polyArea(b.p)); if (area < 30) continue;
    let seed = Math.floor(hash(b.id + 'roof') * 1e6) + 1; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const inside = (x, y, m) => pointInPoly(x, y, b.p) && pointInPoly(x + m, y, b.p) && pointInPoly(x - m, y, b.p) && pointInPoly(x, y + m, b.p) && pointInPoly(x, y - m, b.p);
    const taken = [];
    const spot = (m) => { for (let k = 0; k < 14; k++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (inside(x, y, m + 0.3) && !taken.some(t => Math.hypot(t[0] - x, t[1] - y) < t[2] + m)) { taken.push([x, y, m]); return [x, y]; } } return null; };
    const H = b.h, ang = Math.atan2(b.ring[1][1] - b.ring[0][1], b.ring[1][0] - b.ring[0][0]);
    const grey = C('#9a9c9e'), dark = C('#45484c'), metal = C('#c3c6c8');
    const victorian = ['red', 'stock', 'stucco'].includes(b.pal);
    // chimney stacks on the old brick terraces, with pots
    if (victorian) for (let i = 0, n = 1 + Math.floor(area / 90); i < Math.min(n, 4); i++) { const q = spot(0.9); if (!q) break; const col = C(PALETTES[b.pal].wall).multiplyScalar(0.85); solid.box(q[0], H + 0.8, -q[1], 1.4, 1.6, 0.6, col, ang, C('#8a8580')); for (let k = 0; k < 3; k++) decor.cyl(q[0] + Math.cos(ang) * (k - 1) * 0.42, H + 1.6, -(q[1] + Math.sin(ang) * (k - 1) * 0.42), 0.12, 0.1, 0.45, C(k === 1 ? '#a0522d' : '#b5653a'), 8); }
    // air conditioning on the shops and offices
    if (!victorian || b.shop) for (let i = 0, n = Math.min(9, 1 + Math.floor(area / 90)); i < n; i++) { const q = spot(0.8); if (!q) break; solid.box(q[0], H + 0.45, -q[1], 1.3, 0.9, 0.8, grey, ang, C('#b3b5b7')); decor.cyl(q[0], H + 0.9, -q[1], 0.3, 0.3, 0.03, dark, 12); }
    // skylights
    for (let i = 0; i < Math.min(3, Math.floor(area / 120)); i++) { const q = spot(1); if (!q) break; solid.box(q[0], H + 0.2, -q[1], 1.8, 0.4, 1.1, metal, ang, C('#5f7d8c')); }
    // vent pipes
    for (let i = 0, n = 1 + Math.floor(r() * 3); i < n; i++) { const q = spot(0.3); if (!q) break; decor.cyl(q[0], H, -q[1], 0.09, 0.09, 0.9, dark, 8); decor.cyl(q[0], H + 0.9, -q[1], 0.16, 0.05, 0.14, dark, 8); }
    // lift housing and a water tank on the big ones
    if (area > 450 && !victorian) { const q = spot(2.2); if (q) solid.box(q[0], H + 1.3, -q[1], 3.2, 2.6, 2.8, C(PALETTES[b.pal].wall).multiplyScalar(0.9), ang, C('#7d7f82')); const w = spot(1.2); if (w) { solid.box(w[0], H + 0.9, -w[1], 1.8, 1.4, 1.8, C('#6e7f89'), ang); for (const o of [-0.7, 0.7]) decor.box(w[0] + o, H + 0.1, -w[1], 0.12, 0.2, 1.8, dark, ang); } }
    // satellite dishes and aerials on the flats
    if (r() < 0.5) { const q = spot(0.5); if (q) { decor.cyl(q[0], H, -q[1], 0.04, 0.04, 0.7, metal, 6); decor.blob(q[0] + 0.12, H + 0.75, -q[1], 0.05, 0.3, 0.3, C('#e8e8e8'), 10, 4); } }
    if (victorian && r() < 0.5) { const q = spot(0.3); if (q) { decor.cyl(q[0], H, -q[1], 0.03, 0.03, 2.2, metal, 5); for (let k = 0; k < 5; k++) decor.box(q[0], H + 1.6 + k * 0.1, -q[1], 0.9 - k * 0.12, 0.025, 0.025, metal, ang); } }
    // solar panels on some
    if (r() < 0.25 && area > 120) for (let i = 0; i < 4; i++) { const q = spot(1); if (!q) break; decor.box(q[0], H + 0.35, -q[1], 1.7, 0.06, 1, C('#1d2a44'), ang, C('#2b3d63')); decor.box(q[0], H + 0.15, -q[1], 0.1, 0.3, 0.1, metal, ang); }
    // somewhere flat and clear: carrot hiding places (see fun.js)
    if (H > 3.5 && H < 16) { const q = spot(0.6); if (q) world.roofs.push({ x: q[0], y: q[1], h: H, id: b.id, n: b.n }); }
  }


  // ------------------------------------------------------------ shop signs
  {
    const CW = 340, CH = 56, COLS = 6, ROWS = 36;
    const quads = [];
    const used = new Map();           // wall -> list of [from, to] already taken
    const pois = data.pois.filter(p => p.wall);
    for (const poi of pois) {
      const e = poi.wall.e, len = Math.hypot(e.c[0] - e.a[0], e.c[1] - e.a[1]);
      if (len < 2.2 || e.b === station || poi.face || e.b.wrap) continue;
      if (faces.some(q => q.e === e && Math.abs(q.poi.wall.t - poi.wall.t) * len < q.f.w / 2 + 2)) continue;     // the picture front already shows this shop
      const w = Math.min(len - 0.4, 2.2 + poi.n.length * 0.22, 7);
      let at = Math.max(w / 2 + 0.2, Math.min(len - w / 2 - 0.2, poi.wall.t * len));
      const taken = used.get(e) || [];
      let ok = true;
      for (let tries = 0; tries < 8; tries++) {
        const clash = taken.find(t => at + w / 2 > t[0] && at - w / 2 < t[1]);
        if (!clash) { ok = true; break; }
        ok = false;
        at = at < (clash[0] + clash[1]) / 2 ? clash[0] - w / 2 - 0.15 : clash[1] + w / 2 + 0.15;
        if (at - w / 2 < 0.1 || at + w / 2 > len - 0.1) break;
      }
      if (!ok || at - w / 2 < 0.1 || at + w / 2 > len - 0.1) continue;
      taken.push([at - w / 2, at + w / 2]); used.set(e, taken);
      quads.push({ poi, e, len, at, w });
      poi.signAt = [e.a[0] + (e.c[0] - e.a[0]) * at / len, e.a[1] + (e.c[1] - e.a[1]) * at / len];
      if (quads.length >= COLS * ROWS) break;
    }
    const sb = new Builder();
    const tex = canvasTexture(COLS * CW, ROWS * CH, g => {
      quads.forEach((q, i) => {
        const cx = (i % COLS) * CW, cy = Math.floor(i / COLS) * CH;
        const [bg, fg] = signColours(q.poi.n);
        g.fillStyle = bg; g.fillRect(cx, cy, CW, CH);
        g.fillStyle = fg; fitText(g, q.poi.n, cx + CW / 2, cy + CH / 2 + 2, CW - 24, 34);
      });
    }, false);
    quads.forEach((q, i) => {
      const { e, len, at, w } = q;
      const dx = (e.c[0] - e.a[0]) / len, dy = (e.c[1] - e.a[1]) / len;
      const nx = dy, ny = -dx;          // outward for a counter-clockwise ring
      const u0 = (i % COLS) / COLS, v1 = 1 - Math.floor(i / COLS) / ROWS, u1 = u0 + 1 / COLS, v0 = v1 - 1 / ROWS;
      const P = (s, y, u, v) => sb.vert(e.a[0] + dx * s + nx * 0.12, y, -(e.a[1] + dy * s + ny * 0.12), white, u, v);
      const top = Math.min(SHOP_H - 0.1, q.e.b.h - 0.1), bot = top - 0.95;
      sb.quad(P(at - w / 2, bot, u0, v0), P(at + w / 2, bot, u1, v0), P(at + w / 2, top, u1, v1), P(at - w / 2, top, u0, v1));
    });
    scene.add(sb.mesh(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })));
    world.signs = quads;
  }

  // ------------------------------------------------------------ railway cutting
  // The railway runs in a cutting under the bridge. Work out, strip by strip, where the ground is open.
  const STRIP = 4, strips = [];
  const mainRoads = data.roads.filter(r => ['primary', 'secondary', 'tertiary'].includes(r.k));
  for (let x = X0 - 60; x < X1 + 60; x += STRIP) {
    const xc = x + STRIP / 2;
    let lo = Infinity, hi = -Infinity;
    for (const r of data.rails) for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1];
      if ((a[0] - xc) * (b[0] - xc) > 0 || a[0] === b[0]) continue;
      const y = a[1] + (b[1] - a[1]) * (xc - a[0]) / (b[0] - a[0]);
      lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
    const s = { x, xc, open: false, lo: 0, hi: 0 };
    if (lo < Infinity) {
      lo -= 3.2; hi += 3.2;
      for (const p of data.platforms) for (let i = 0; i < p.p.length; i++) {      // platforms are part of the cutting too
        const a = p.p[i], b = p.p[(i + 1) % p.p.length];
        if ((a[0] - xc) * (b[0] - xc) > 0 || a[0] === b[0]) continue;
        const y = a[1] + (b[1] - a[1]) * (xc - a[0]) / (b[0] - a[0]);
        lo = Math.min(lo, y - 0.4); hi = Math.max(hi, y + 0.4);
      }
      if (xc > HALL_E && xc < HALL_E + 14) lo = Math.min(lo, -28.6);
      let covered = 0;
      for (let k = 0; k <= 4; k++) {
        const y = lo + (hi - lo) * k / 4;
        if (B.some(b => Math.abs(b.c[0] - xc) < 90 && pointInPoly(xc, y, b.p)) ||
            mainRoads.some(r => r.p.some((p, i) => i < r.p.length - 1 && nearestOnSeg(xc, y, p, r.p[i + 1]).d < r.w / 2 + 3))) covered++;
      }
      s.open = covered < 2; s.lo = lo; s.hi = hi;
      if (xc > -12 && xc < HALL_E) s.open = false; else if (xc > HALL_E && xc < 110) s.open = true;      // the platforms are open to the sky all the way along
    }
    strips.push(s);
  }
  // short open gaps between covered bits are part of the bridge
  for (let i = 0; i < strips.length; i++) {
    if (!strips[i].open) continue;
    let j = i; while (j < strips.length && strips[j].open) j++;
    const before = i > 0 && strips[i - 1].lo !== strips[i - 1].hi, after = j < strips.length && strips[j].lo !== strips[j].hi;
    if (before && after && (j - i) * STRIP < 14) for (let k = i; k < j; k++) strips[k].open = false;
    i = j;
  }
  world.inCutting = (x, y) => { const s = strips[Math.floor((x - (X0 - 60)) / STRIP)]; return !!s && s.open && y > s.lo && y < s.hi; };

  const ground = new Builder(), paving = C('#b7b1a5'), brick = C('#8a5a48'), cutWall = C('#6b6259');
  const GN = Y1 + 60, GS = Y0 - 60;
  const slab = (x, ya, yb) => {
    const U = 1 / 2.4, a = ground.vert(x, 0, -ya, paving, x * U, ya * U), b = ground.vert(x + STRIP, 0, -ya, paving, (x + STRIP) * U, ya * U), c = ground.vert(x + STRIP, 0, -yb, paving, (x + STRIP) * U, yb * U), d = ground.vert(x, 0, -yb, paving, x * U, yb * U);
    ground.quad(a, b, c, d);
    physics.createCollider(RAPIER.ColliderDesc.cuboid(STRIP / 2, 1, (yb - ya) / 2).setTranslation(x + STRIP / 2, -1, -(ya + yb) / 2).setFriction(0.9));
  };
  const vface = (xa, ya, xb, yb, col) => {   // vertical face of the cutting, from ground down to the tracks
    const a = decor.vert(xa, TRENCH, -ya, col), b = decor.vert(xb, TRENCH, -yb, col), c = decor.vert(xb, 0, -yb, col), d = decor.vert(xa, 0, -ya, col);
    decor.quad(a, b, c, d); decor.quad(b, a, d, c);
  };
  const parapet = (xa, ya, xb, yb) => {
    const len = Math.hypot(xb - xa, yb - ya), rot = Math.atan2(yb - ya, xb - xa);
    solid.box((xa + xb) / 2, 0.6, -(ya + yb) / 2, len + 0.3, 1.2, 0.35, brick, rot, C('#b8b0a2'));
  };
  strips.forEach((s, i) => {
    if (!s.open) { slab(s.x, GS, GN); return; }
    slab(s.x, GS, s.lo); slab(s.x, s.hi, GN);
    const nx = strips[i + 1], pv = strips[i - 1];
    vface(s.x, s.lo, s.x + STRIP, s.lo, cutWall); vface(s.x, s.hi, s.x + STRIP, s.hi, cutWall);
    parapet(s.x, s.lo, s.x + STRIP, s.lo); parapet(s.x, s.hi, s.x + STRIP, s.hi);
    for (const [o, xe] of [[pv, s.x], [nx, s.x + STRIP]]) if (o && !o.open) {
      vface(xe, s.lo, xe, s.hi, C('#3a3531'));
      if (Math.abs(xe - HALL_E) > 0.1) { parapet(xe, s.lo, xe, s.hi); continue; }
      let y = s.lo;                                             // the edge of the station deck: leave the tops of the stairs open
      for (const st of STAIRS) { if (st[0] > y + 0.4) parapet(xe, y, xe, st[0]); y = st[1]; }
      parapet(xe, y, xe, s.hi);
    }
  });
  // plain ground beyond the map edge, so the streets do not hang in the sky
  {
    const far = 500, xa = X0 - 60, xb = strips[strips.length - 1].x + STRIP;
    for (const [x0, x1, y0, y1] of [[xa - far, xa, GS - far, GN + far], [xb, xb + far, GS - far, GN + far], [xa, xb, GN, GN + far], [xa, xb, GS - far, GS]]) {
      const U = 1 / 2.4, a = ground.vert(x0, 0, -y0, paving, x0 * U, y0 * U), b2 = ground.vert(x1, 0, -y0, paving, x1 * U, y0 * U), c = ground.vert(x1, 0, -y1, paving, x1 * U, y1 * U), d = ground.vert(x0, 0, -y1, paving, x0 * U, y1 * U);
      ground.quad(a, b2, c, d);
    }
  }
  {
    const tex = canvasTexture(256, 256, (g, W) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, W);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {     // paving slabs, laid in a staggered bond
        const v = 232 + Math.floor(Math.random() * 20);
        g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(((c + (r % 2) * 0.5) % 4) * 64, r * 64, 64, 64);
        if ((c + (r % 2) * 0.5) > 3.4) g.fillRect(0, r * 64, 32, 64);
      }
      g.strokeStyle = 'rgba(90,85,75,0.55)'; g.lineWidth = 1.5;
      for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64 + 0.5); g.lineTo(W, r * 64 + 0.5); g.stroke(); for (let c = 0; c < 4; c++) { const x = ((c + (r % 2) * 0.5) % 4) * 64; g.beginPath(); g.moveTo(x + 0.5, r * 64); g.lineTo(x + 0.5, r * 64 + 64); g.stroke(); } }
    });
    tex.anisotropy = 8;
    scene.add(ground.mesh(flatMat(0, 'paving')));
  }
  // track bed
  {
    const bed = new Builder(), ballast = C('#5d554c');
    // the cutting floor: granite ballast (from a photo on the platform), textured in world space
    { const gb = new Builder(), gc = C('#ffffff'), S = 2.5, V = (x, y) => gb.vert(x, TRENCH, -y, gc, x / S, y / S);
      const a = V(X0 - 60, Y0), b = V(X1 + 60, Y0), c = V(X1 + 60, Y1), d = V(X0 - 60, Y1); gb.quad(a, b, c, d);
      scene.add(gb.mesh(new THREE.MeshStandardMaterial({ map: imageTexture('img/floor_ballast.jpg', true), vertexColors: true, roughness: 1 }))); }
    physics.createCollider(RAPIER.ColliderDesc.cuboid((X1 - X0) / 2 + 60, 1, (Y1 - Y0) / 2).setTranslation((X0 + X1) / 2, TRENCH - 1, -(Y0 + Y1) / 2).setFriction(0.9));
    // each track: a bed of sleepers and clips, then real rails on top, plus (game licence: on every line)
    // the two conductor rails: a rusty one down the middle and one outside on white pots. Both are live (see world.liveRails).
    const tb = new Builder(), rb = new Builder(), wc = C('#ffffff');
    const steelTop = C('#d3d6d8'), steelSide = C('#4b3a2e'), rustTop = C('#7a5a3e'), rustSide = C('#8f5a28'), pot = C('#e9e6dc');
    world.liveRails = []; world.railY = TRENCH;
    const offsetLine = (pts, off) => pts.map((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], tx = q[0] - o[0], ty = q[1] - o[1], l = Math.hypot(tx, ty) || 1; return [p[0] - ty / l * off, p[1] + tx / l * off]; });
    const railLine = (pts, top, h, w, cTop, cSide) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.05) continue; rb.box((a[0] + b[0]) / 2, top - h / 2, -(a[1] + b[1]) / 2, L + 0.08, h, w, cSide, Math.atan2(dy, dx), cTop); } };
    for (const r of data.rails) {
      addRibbon(tb, r.p, 3.2, TRENCH + 0.035, wc, false);
      for (const off of [-0.7175, 0.7175]) railLine(offsetLine(r.p, off), TRENCH + 0.2, 0.16, 0.075, steelTop, steelSide);
      {                                                                                                // every line is live: more zaps
        railLine(r.p, TRENCH + 0.22, 0.13, 0.085, rustTop, rustSide);                                  // negative rail, centre
        const pos = offsetLine(r.p, 1.25); railLine(pos, TRENCH + 0.27, 0.12, 0.085, rustTop, rustSide);  // positive rail, outside
        for (let i = 0; i < pos.length - 1; i++) { const a = pos[i], b = pos[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 1.5; t < L; t += 3.2) rb.cyl(a[0] + (b[0] - a[0]) * t / L, TRENCH + 0.035, -(a[1] + (b[1] - a[1]) * t / L), 0.07, 0.06, 0.12, pot, 6); }
        for (const line of [r.p, pos]) for (let i = 0; i < line.length - 1; i++) world.liveRails.push([line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]]);
      }
    }
    { const t = imageTexture('img/track_bed.jpg', true); t.wrapS = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1 / 0.65);
      scene.add(tb.mesh(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1 }))); }
    { const m = rb.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.4 })); m.castShadow = true; scene.add(m); }
    // platform faces: weathered concrete panels under a white coping, grimy at the foot, with the odd warning sign
    const pw = new Builder();
    { const t = canvasTexture(384, 128, (g, W, H) => {
        g.fillStyle = '#8d8a83'; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 2600; i++) { const v = 110 + Math.random() * 60; g.fillStyle = `rgba(${v},${v - 2},${v - 6},0.35)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
        const gr = g.createLinearGradient(0, H * 0.55, 0, H); gr.addColorStop(0, 'rgba(40,32,26,0)'); gr.addColorStop(1, 'rgba(40,32,26,0.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(50,45,40,0.7)'; for (let x = 0; x < W; x += 128) g.fillRect(x, 14, 2, H);
        for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(70,50,30,0.35)'; g.fillRect(Math.random() * W, 16, 3, 20 + Math.random() * 60); }   // rust streaks
        g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, W, 12); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 12, W, 3);
        g.fillStyle = '#f2c500'; g.fillRect(250, 36, 44, 38); g.fillStyle = '#111'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center';
        g.fillText('DANGER', 272, 50); g.fillText('750V', 272, 62); g.fillText('DC', 272, 71);
      });
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4;
      world._platWallMat = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.95 }); }
    for (const p of data.platforms) {
      addPoly(bed, p.p, PLAT, C(+p.ref <= 4 ? '#a17a6c' : '#8f8f8c'));     // red block paving on the main line side
      addWalls(pw, p.p, TRENCH, PLAT, white, 3, 1);                        // the platform face you see from the cutting
      addPoly(collide, p.p, PLAT, white); addWalls(collide, p.p, TRENCH, PLAT, white);
      const sgn = polyArea(p.p) > 0 ? 1 : -1;
      p.p.forEach((a, i) => {                                                                        // yellow line and tactile strip along the track edges
        const b = p.p[(i + 1) % p.p.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
        const nx = -dy / l * sgn, ny = dx / l * sgn, mx = (a[0] + b[0]) / 2 - nx * 0.6, my = (a[1] + b[1]) / 2 - ny * 0.6;
        if (data.platforms.some(q => q !== p && pointInPoly(mx, my, q.p))) return;                 // the seam between two halves of an island
        addRibbon(bed, [a, b], 0.3, PLAT + 0.02, C('#e9e6dc'), false);                               // white edge
        if (l < 8 || Math.abs(dx) < Math.abs(dy) * 3 || Math.max(a[0], b[0]) < HALL_E + 4) return;
        const off = (o, w, c) => addRibbon(bed, [[a[0] + nx * o, a[1] + ny * o], [b[0] + nx * o, b[1] + ny * o]], w, PLAT + 0.025, c, false);
        off(0.8, 0.12, C('#e2b82a')); off(1.2, 0.4, C('#c9b98f'));
      });
    }
    scene.add(bed.mesh(flatMat()));
    { const m = pw.mesh(world._platWallMat); m.receiveShadow = true; scene.add(m); }
  }

  // ------------------------------------------------------------ grass, roads, paths, markings
  const grassB = new Builder(), kerbB = new Builder(), roadB = new Builder(), pathB = new Builder(), markB = new Builder();
  const parks = data.areas.filter(a => a.k === 'grass');
  world.parks = parks;
  for (const a of data.areas) addPoly(a.k === 'grass' ? grassB : pathB, a.p, 0, a.k === 'grass' ? C('#7fa35a') : C('#c4bcae'));
  const inPark = (x, y) => parks.some(p => pointInPoly(x, y, p.p));
  for (const p of data.paths) {
    if (p.k === 'sidewalk' || p.k === 'crossing') continue;
    const mid = p.p[Math.floor(p.p.length / 2)];
    if (inPark(mid[0], mid[1])) addRibbon(pathB, p.p, 2.6, 0, C('#a39a8c'));
  }
  const asphalt = C('#4b4d52'), kerb = C('#cfcac0');
  for (const r of data.roads) {
    addRibbon(kerbB, r.p, r.w + 0.7, 0, kerb);
    addRibbon(roadB, r.p, r.w, 0, r.k === 'service' ? C('#5a5b5e') : asphalt);
  }
  const paint = C('#e9e6dc'), yellow = C('#e0b83a');
  for (const r of data.roads) {
    if (r.k === 'service' || r.w < 6.5) continue;
    let carry = 0;
    for (let i = 0; i < r.p.length - 1; i++) {     // dashed centre line
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = carry; s + 2 < len; s += 6) addRibbon(markB, [[a[0] + (b[0] - a[0]) * s / len, a[1] + (b[1] - a[1]) * s / len], [a[0] + (b[0] - a[0]) * (s + 2) / len, a[1] + (b[1] - a[1]) * (s + 2) / len]], 0.14, 0, paint, false);
      carry = (6 - (len - carry) % 6) % 6;
    }
  }
  // crossings: stripes across the nearest road
  for (const c of data.crossings) {
    let best = null;
    for (const r of data.roads) for (let i = 0; i < r.p.length - 1; i++) { const n = nearestOnSeg(c[0], c[1], r.p[i], r.p[i + 1]); if (!best || n.d < best.d) best = { ...n, r, a: r.p[i], b: r.p[i + 1] }; }
    if (!best || best.d > 3 || best.r.k === 'service') continue;
    const len = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]), dx = (best.b[0] - best.a[0]) / len, dy = (best.b[1] - best.a[1]) / len;
    const w = best.r.w, zebra = c[2] === 'zebra' || c[2] === 'uncontrolled' || c[3] === 'zebra';
    if (zebra) for (let k = -w / 2 + 0.5; k < w / 2 - 0.3; k += 1.2) {
      const mx = best.x - dy * k, my = best.y + dx * k;
      addRibbon(markB, [[mx - dx * 1.6, my - dy * 1.6], [mx + dx * 1.6, my + dy * 1.6]], 0.6, 0, paint, false);
    } else for (const side of [-1.8, 1.8]) for (let k = -w / 2 + 0.3; k < w / 2 - 0.2; k += 0.6) {
      const mx = best.x - dy * k + dx * side, my = best.y + dx * k + dy * side;
      addRibbon(markB, [[mx - dy * 0.12, my + dx * 0.12], [mx + dy * 0.12, my - dx * 0.12]], 0.2, 0, paint, false);
    }
  }
  [[grassB, -1, 'grass'], [pathB, -2, 'paving'], [kerbB, -2], [roadB, -3, 'road'], [markB, -4]].forEach(([b, off, det]) => { if (b.count) { const m = b.mesh(flatMat(off, det)); m.position.y = 0.005 * -off; scene.add(m); } });
  world.onRoad = (x, y, margin = 0) => data.roads.some(r => r.k !== 'service' && r.p.some((p, i) => i < r.p.length - 1 && nearestOnSeg(x, y, p, r.p[i + 1]).d < r.w / 2 + margin));
  // is this bit of wall shop window glass? Then where, and which way it faces (for cracks: see fun.js)
  {
    const faceEdges = new Set(faces.map(q => q.e));
    world.glassAt = (x, y, h) => {
      let best = null;
      for (const e of edges) {
        if (Math.abs(e.b.c[0] - x) > 70 || Math.abs(e.b.c[1] - y) > 70) continue;
        const n = nearestOnSeg(x, y, e.a, e.c); if (n.d < 1.3 && (!best || n.d < best.d)) best = { ...n, e };
      }
      if (!best) return null;
      const b = best.e.b, glass = b === station ? h < 6.5 : b.shop && !b.wrap && b.h > SHOP_H + 1 && h > 0.25 && h < SHOP_H - 0.3;
      if (!glass) return null;
      const dx = best.e.c[0] - best.e.a[0], dy = best.e.c[1] - best.e.a[1], l = Math.hypot(dx, dy) || 1;
      const out = b === station ? -1 : 1;      // the station's glass is walked into from inside as often as out
      return { x: best.x, y: best.y, nx: dy / l * out, ny: -dx / l * out, off: faceEdges.has(best.e) ? 0.27 : 0.05, station: b === station };
    };
  }
  world.inBuilding = (x, y) => B.some(b => Math.abs(b.c[0] - x) < 90 && Math.abs(b.c[1] - y) < 90 && pointInPoly(x, y, b.p));
  world.inPark = inPark;

  // ------------------------------------------------------------ landmarks
  // Christ the Saviour: a model made from photos (models/church.glb). Tower and spire stand at the west end.
  if (church) {
    const T = [-234.3, -148.2];                         // middle of the tower on the map
    const ax = Math.atan2(-150.5 + 154.3, -199.3 + 220.1);   // which way the nave runs (it is about 10 degrees off east)
    const S = 43.5 / 1.58;                               // model is 1.58 long; the real church is about 43.5 m
    const th = Math.atan2(-Math.cos(ax), Math.sin(ax));  // turn so the model's tower end (+z) points west along the nave
    new GLTFLoader().load('models/church.glb', g => {
      const m = g.scene;
      m.scale.set(S * 1.15, S, S); m.rotation.y = th;
      m.position.set(T[0] - Math.sin(th) * 0.59 * S, 0.952 * S, -T[1] - Math.cos(th) * 0.59 * S);
      m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material.roughness = 0.95; o.material.metalness = 0; } });
      scene.add(m);
      // collide with the model's own shape: walls, roof slopes, tower and spire
      m.updateMatrixWorld(true);
      m.traverse(o => {
        if (!o.isMesh) return;
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld), vs = new Float32Array(g.attributes.position.array);
        const ix = g.index ? new Uint32Array(g.index.array) : Uint32Array.from({ length: vs.length / 3 }, (_, i) => i);
        physics.createCollider(RAPIER.ColliderDesc.trimesh(vs, ix).setFriction(0.8));
      });
    });
    world.church = T;
    // the churchyard: a low ragstone wall with a coping, broken where the paths come in
    const yard = data.areas.find(a => a.k === 'grass' && pointInPoly(T[0] + 12, T[1], a.p));
    if (yard) {
      const stone = C('#9c968a'), cope = C('#c9c3b6'), cuts = [];
      const X = (a, b, c, d) => { const r = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!r) return -1; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / r, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / r; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1; };
      yard.p.forEach((a, i) => {
        const b = yard.p[(i + 1) % yard.p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) return;
        const gaps = [];
        for (const q of [...data.paths, ...data.roads.filter(r => r.k === 'service')]) for (let k = 0; k < q.p.length - 1; k++) { const t = X(a, b, q.p[k], q.p[k + 1]); if (t >= 0) gaps.push(t * l); }
        let at = 0;
        for (const g of [...gaps.sort((x, y) => x - y), l + 1.4]) {
          const s0 = at, s1 = Math.min(l, g - 1.4); at = g + 1.4;
          if (s1 - s0 < 0.4) continue;
          const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, mx = a[0] + dx * (s0 + s1) / 2, my = a[1] + dy * (s0 + s1) / 2, r = Math.atan2(dy, dx);
          if (B.some(bb => bb !== church && pointInPoly(mx, my, bb.p))) continue;
          solid.box(mx, 0.3, -my, s1 - s0, 0.6, 0.4, stone, r);
          decor.box(mx, 0.64, -my, s1 - s0 + 0.04, 0.08, 0.5, cope, r);
          for (const e of [s0, s1]) solid.box(a[0] + dx * e, 0.4, -(a[1] + dy * e), 0.5, 0.8, 0.5, stone, r, cope);      // piers either side of each opening
        }
      });
    }
  }
  // Flat picture fronts (North Star, NatWest in the Old Town Hall)
  for (const { f, poi, e } of faces) {
    const len = Math.hypot(e.c[0] - e.a[0], e.c[1] - e.a[1]), dx = (e.c[0] - e.a[0]) / len, dy = (e.c[1] - e.a[1]) / len, nx = dy, ny = -dx;
    const w = Math.min(f.w, Math.max(len, f.w * 0.75)), h = f.h * w / f.w;
    const at = len <= w * 1.25 ? len / 2 : Math.max(w / 2, Math.min(len - w / 2, poi.wall.t * len));
    const fb = new Builder();
    const P = (sx, y, u, v) => fb.vert(e.a[0] + dx * sx + nx * 0.22, y, -(e.a[1] + dy * sx + ny * 0.22), white, u, v);
    if (f.fold) {
      // three panels: the middle of the picture on the corner wall, each side folded round onto the neighbouring wall
      const [u0, u1] = f.fold, hh = f.h, wing = (o, dir, ua, ub) => {
        if (!o) return;
        const ol = Math.hypot(o.c[0] - o.a[0], o.c[1] - o.a[1]), ox = (o.c[0] - o.a[0]) / ol, oy = (o.c[1] - o.a[1]) / ol, ww = Math.min(ol, len * Math.abs(ub - ua) / (u1 - u0));
        const Q = (t, y, u, v) => fb.vert(o.a[0] + ox * t + oy * 0.22, y, -(o.a[1] + oy * t - ox * 0.22), white, u, v);
        if (dir < 0) fb.quad(Q(ol - ww, 0, ua, 0), Q(ol + 0.2, 0, ub, 0), Q(ol + 0.2, hh, ub, 1), Q(ol - ww, hh, ua, 1));
        else fb.quad(Q(-0.2, 0, ua, 0), Q(ww, 0, ub, 0), Q(ww, hh, ub, 1), Q(-0.2, hh, ua, 1));
      };
      fb.quad(P(-0.1, 0, u0, 0), P(len + 0.1, 0, u1, 0), P(len + 0.1, hh, u1, 1), P(-0.1, hh, u0, 1));
      wing(edges.find(o => o.b === e.b && o.c === e.a), -1, 0, u0); wing(edges.find(o => o.b === e.b && o.a === e.c), 1, u1, 1);
    } else
    { const [ua, ub] = f.uv || [0, 1]; fb.quad(P(at - w / 2, 0, ua, 0), P(at + w / 2, 0, ub, 0), P(at + w / 2, h, ub, 1), P(at - w / 2, h, ua, 1)); }
    const m = fb.mesh(withHoles(faceMaterial(f, w, h)));
    m.castShadow = true; scene.add(m);
    if (f.tower) {       // something solid behind the picture of the tower
      const [u0, u1, top] = f.tower, sx = at - w / 2 + (u0 + u1) / 2 * w, tw = (u1 - u0) * w;
      const cx = e.a[0] + dx * sx - nx * (tw / 2 - 0.1), cy = e.a[1] + dy * sx - ny * (tw / 2 - 0.1);
      solid.box(cx, top * h / 2, -cy, tw, top * h, tw, C('#8a8679'), Math.atan2(dy, dx));
      decor.cyl(cx, top * h, -cy, tw * 0.62, tw * 0.2, (0.96 - top) * h, C('#5b5f66'), 4, false);
    }
    poi.signAt = [e.a[0] + dx * at, e.a[1] + dy * at];
    (world.faces = world.faces || []).push({ name: f.img, at: poi.signAt, n: [nx, ny], w, h, len });
  }
  // Ealing Broadway Centre: open malls under glass roofs leading to the Town Square, square brick towers with pointed slate roofs
  {
    const brick = C('#9a563f'), slate = C('#474b52'), cream = C('#e9e4d6'), CH = (B.find(b => b.pal === 'centre') || { h: 14 }).h;
    const tower = (x, y, w, h) => { solid.box(x, h / 2, -y, w, h, w, brick, 0.1); decor.box(x, h - 1.2, -y, w + 0.5, 0.5, w + 0.5, cream, 0.1); decor.cyl(x, h, -y, w * 0.78, 0.05, w * 1.1, slate, 4, false); };
    const malls = data.areas.filter(a => a.mall);
    const nearMall = (x, y) => malls.some(a => a.p.some((p, i) => nearestOnSeg(x, y, p, a.p[(i + 1) % a.p.length]).d < 14));
    world.inMall = (x, y) => { const a = malls.find(a => pointInPoly(x, y, a.p)); return a ? (a.mall === 'square' ? 'Town Square' : 'Ealing Broadway Centre') : null; };
    const placed = [];
    for (const blk of B.filter(b => b.n === 'Ealing Broadway Centre')) {
      const ring = blk.ring, n = ring.length;
      for (let i = 0; i < n; i++) {
        const p = ring[i], a = ring[(i + n - 1) % n], c = ring[(i + 1) % n];
        const turn = (p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0]);
        if (turn <= 0 || Math.hypot(p[0] - a[0], p[1] - a[1]) < 8 || Math.hypot(c[0] - p[0], c[1] - p[1]) < 8) continue;   // proper outside corners only
        if (nearMall(p[0], p[1]) || placed.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 45)) continue;
        placed.push(p); tower(p[0], p[1], 5, CH + 4);
      }
    }
    // glass roofs over the malls
    const gl = new Builder(), frame = C('#eef0ee');
    for (const p of data.paths) {
      if (!p.roof) continue;
      const RH = CH - 3.2;
      for (let i = 0; i < p.p.length - 1; i++) {
        const a = p.p[i], c = p.p[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / l, dy = (c[1] - a[1]) / l, hw = p.w / 2 + 0.6, rise = Math.min(2.2, hw * 0.4);
        const V = (t, o, y) => gl.vert(a[0] + dx * t - dy * o, y, -(a[1] + dy * t + dx * o), white);
        for (const sg of [-1, 1]) { const q = [V(-0.5, sg * hw, RH), V(l + 0.5, sg * hw, RH), V(l + 0.5, 0, RH + rise), V(-0.5, 0, RH + rise)]; gl.quad(q[0], q[1], q[2], q[3]); gl.quad(q[3], q[2], q[1], q[0]); }
        decor.box((a[0] + c[0]) / 2, RH + rise, -(a[1] + c[1]) / 2, 0.25, 0.25, l + 1, frame, Math.atan2(dx, -dy));
        for (let t = 2; t < l; t += 5) decor.box(a[0] + dx * t, RH - 0.1, -(a[1] + dy * t), hw * 2, 0.22, 0.22, frame, Math.atan2(-dy, dx));
      }
    }
    scene.add(gl.mesh(new THREE.MeshStandardMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false })));
    // Town Square: the pavilion, the twin towers, planters, deckchairs and bunting
    const sq = data.square;
    if (sq) {
      const [px, py] = sq.pavilion;
      solid.cyl(px, 0, -py, 4.6, 4.6, 3.4, brick, 8, false);
      solid.cyl(px, 3.4, -py, 5.6, 5.6, 0.35, cream, 8, true);
      solid.cyl(px, 3.75, -py, 5.0, 5.0, 3.4, C('#2f3a40'), 8, false);
      for (let i = 0; i < 8; i++) { const an = (i + 0.5) / 8 * Math.PI * 2; decor.box(px + Math.cos(an) * 5.0, 5.45, -py + Math.sin(an) * 5.0, 0.3, 3.4, 0.3, cream); }
      decor.cyl(px, 7.15, -py, 6.4, 0.6, 4.2, slate, 8, false); decor.cyl(px, 11.3, -py, 0.5, 0.05, 1.6, cream, 6, false);
      for (const t of sq.towers) tower(t[0], t[1], 4.6, CH + 9);
      // big screen on the first tower
      { const t = sq.towers[0]; decor.box(t[0] - 0.3, 9, -(t[1] - 2.5), 4.2, 2.6, 0.2, C('#101418'), 0.1, C('#101418')); decor.box(t[0] - 0.3, 9, -(t[1] - 2.62), 3.8, 2.2, 0.05, C('#3f8fd0'), 0.1); }
      for (const [x, y] of sq.planters) { solid.box(x, 0.45, -y, 2.4, 0.9, 2.4, C('#6d5a48'), 0.1, C('#3f5a34')); }
      const stripes = ['#d8433b', '#2f6fb5', '#e6b831', '#3c9a5f'];
      sq.chairs.forEach(([x, y, r], i) => { const c = C(stripes[i % 4]), wood = C('#a5814f');
        decor.box(x, 0.28, -y, 0.6, 0.06, 0.9, c, r); decor.box(x - Math.sin(r) * 0.5, 0.62, -y - Math.cos(r) * 0.5, 0.6, 0.75, 0.06, c, r); decor.box(x, 0.12, -y, 0.66, 0.05, 1.1, wood, r); });
      // bunting from the pavilion roof out to the buildings
      const flags = ['#e2483f', '#f2c230', '#3d8fd6', '#48a868', '#f08a2c', '#b55fc0'];
      sq.bunting.forEach((e2, k) => { const a = [px, py, 9.5], n = 22;
        for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (e2[0] - a[0]) * t, y = a[1] + (e2[1] - a[1]) * t, h = a[2] + (e2[2] - a[2]) * t - Math.sin(t * Math.PI) * 1.6, c = C(flags[(i + k) % 6]);
          const d = Math.hypot(e2[0] - a[0], e2[1] - a[1]), ux = (e2[0] - a[0]) / d * 0.3, uy = (e2[1] - a[1]) / d * 0.3;
          const v = [decor.vert(x - ux, h, -(y - uy), c), decor.vert(x + ux, h, -(y + uy), c), decor.vert(x, h - 0.55, -y, c)]; decor.tri(v[0], v[1], v[2]); decor.tri(v[2], v[1], v[0]); } });
    }
  }
  // Station (2021 rebuild): tall glass front, steel frame, deep canopy with a timber underside, the three signs on the glass.
  if (station) {
    const [a, c] = station.front, len = Math.hypot(c[0] - a[0], c[1] - a[1]), dx = (c[0] - a[0]) / len, dy = (c[1] - a[1]) / len, nx = dy, ny = -dx;
    const steel = C('#8f969b'), H = station.h + 0.5, D = 6.5;
    const P = (s, o) => [a[0] + dx * s + nx * o, a[1] + dy * s + ny * o];
    const mid = P(len / 2, D / 2), rot = Math.atan2(dy, dx);
    decor.box(mid[0], H + 0.2, -mid[1], len + 4, 0.4, D + 0.6, C('#e4e6e6'), rot);            // pale roof edge
    decor.box(mid[0], H - 0.04, -mid[1], len + 3.6, 0.08, D + 0.2, C('#7a4a2c'), rot);        // timber slats underneath
    for (let s = 1; s <= len; s += (len - 2) / Math.max(2, Math.round(len / 7))) {
      const q = P(s, D - 0.5), q2 = P(s, 0.25);
      if (Math.abs(s - len / 2) > 3) solid.box(q[0], H / 2, -q[1], 0.36, H, 0.36, steel, rot);
      decor.box(q2[0], H / 2, -q2[1], 0.2, H, 0.3, steel, rot);
    }
    for (let s = 2.4; s < len - 1; s += 2.3) { const q = P(s, D + 0.7); if (Math.abs(s - len / 2) > 6) { solid.cyl(q[0], 0, -q[1], 0.11, 0.11, 1.05, C('#c3c8cb'), 8); obstacle(q[0], q[1], 0.11); } }   // steel bollards
    const roundel = (g, x, y, r, ringC, barC, text) => {
      g.strokeStyle = ringC; g.lineWidth = r * 0.34; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = barC; g.fillRect(x - r * 1.5, y - r * 0.2, r * 3, r * 0.4);
      g.fillStyle = '#fff'; fitText(g, text, x, y + r * 0.02, r * 2.8, r * 0.3, 700);
    };
    const rail = (g, x, y, r) => {
      g.fillStyle = '#e32017'; g.fillRect(x - r, y - r, r * 2, r * 2); g.strokeStyle = '#fff'; g.lineWidth = r * 0.17; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.32); g.lineTo(x + r * 0.7, y - r * 0.32); g.moveTo(x - r * 0.7, y + r * 0.32); g.lineTo(x + r * 0.7, y + r * 0.32);
      g.moveTo(x - r * 0.1, y - r * 0.7); g.lineTo(x + r * 0.5, y - r * 0.32); g.lineTo(x - r * 0.5, y + r * 0.32); g.lineTo(x + r * 0.1, y + r * 0.7); g.stroke();
    };
    const tex = canvasTexture(1024, 384, g => {
      roundel(g, 200, 130, 92, '#6950a1', '#0019a8', 'ELIZABETH LINE'); roundel(g, 512, 130, 92, '#dc241f', '#0019a8', 'UNDERGROUND'); rail(g, 824, 130, 88);
      g.fillStyle = '#6950a1'; g.fillRect(0, 296, 1024, 80); g.fillStyle = '#fff'; fitText(g, 'Ealing Broadway', 512, 338, 900, 54, 500);
    }, false);
    const sb = new Builder(), sw = Math.min(len - 1, 10.4), s0 = (len - sw) / 2, sh = sw * 384 / 1024;
    const V = (s, y, u, v) => { const q = P(s, 0.06); return sb.vert(q[0], y, -q[1], white, u, v); };
    sb.quad(V(s0, H - 0.6 - sh, 0, 0), V(s0 + sw, H - 0.6 - sh, 1, 0), V(s0 + sw, H - 0.6, 1, 1), V(s0, H - 0.6, 0, 1));
    scene.add(sb.mesh(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, alphaTest: 0.4 })));
    // the sign on a post out on the pavement
    const tt = canvasTexture(160, 320, g => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 320);
      roundel(g, 80, 52, 30, '#6950a1', '#0019a8', ''); roundel(g, 80, 132, 30, '#dc241f', '#0019a8', ''); rail(g, 80, 210, 30);
      g.fillStyle = '#1c1f3b'; fitText(g, 'Ealing', 80, 270, 140, 26, 600); fitText(g, 'Broadway', 80, 298, 140, 26, 600);
    }, false);
    const tp = P(Math.min(len - 1, len / 2 + 9), D + 1.6), tb = new Builder();
    solid.cyl(tp[0], 0, -tp[1], 0.08, 0.08, 4.6, steel, 8);
    const hw = 0.5, TV = (k, y, u, v) => tb.vert(tp[0] + nx * k, y, -(tp[1] + ny * k), white, u, v);
    const q4 = [TV(-hw, 2.7, 0, 0), TV(hw, 2.7, 1, 0), TV(hw, 4.7, 1, 1), TV(-hw, 4.7, 0, 1)];
    tb.quad(q4[0], q4[1], q4[2], q4[3]); tb.quad(q4[1], q4[0], q4[3], q4[2]);
    scene.add(tb.mesh(new THREE.MeshStandardMaterial({ map: tt, roughness: 0.5 })));
    world.stationFront = { at: P(len / 2, D + 6), face: [nx, ny] };
    buildStationInside({ scene, world, station, solid, decor, collide, data, P, len, rot, H, white });
  }

  // ------------------------------------------------------------ trees
  const treeAt = (x, y, size, kind) => {
    const s = size;
    collide.cyl(x, 0, -y, 0.32 * s, 0.24 * s, 4.2 * s, white, 6, false); obstacle(x, y, 0.32 * s);
    decor.place(x, 0, -y, hash(x * 13 + y) * 6.28); Mdl.tree(decor, s, kind === 'plane' ? 'plane' : 'park', Math.floor(hash(x + y * 7) * 997)); decor.unplace();
    world.trees.push([x, y]);
  };
  for (const t of data.trees) treeAt(t[0], t[1], 0.7 + hash(t[0] * 7 + t[1]) * 0.3, 'plane');
  // Haven Green: ringed by big old horse chestnuts, with London planes inside.
  for (const park of parks) {
    const ring = park.p, ctr = centroid(ring);
    if (Math.abs(polyArea(ring)) < 800) continue;
    let carry = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = carry; s < len; s += 17) {
        let x = a[0] + (b[0] - a[0]) * s / len, y = a[1] + (b[1] - a[1]) * s / len;
        const dl = Math.hypot(ctr[0] - x, ctr[1] - y) || 1; x += (ctr[0] - x) / dl * 5; y += (ctr[1] - y) / dl * 5;
        if (pointInPoly(x, y, ring) && x > X0 && x < X1 && y > Y0 && y < Y1) treeAt(x, y, 1.15 + hash(x + y) * 0.35, 'chestnut');
      }
      carry = (17 - (len - carry) % 17) % 17;
    }
    for (let k = 0; k < 9; k++) {
      const x = ctr[0] + (hash('px' + k) - 0.5) * 120, y = ctr[1] + (hash('py' + k) - 0.5) * 90;
      if (pointInPoly(x, y, ring) && !data.paths.some(p => p.p.some((q, i) => i < p.p.length - 1 && nearestOnSeg(x, y, q, p.p[i + 1]).d < 4))) treeAt(x, y, 1.2 + hash(k) * 0.3, 'plane');
    }
  }

  // ------------------------------------------------------------ street furniture that does not move
  const black = C('#1d1f22');
  const nearRoad = (x, y) => {
    let best = null;
    for (const r of data.roads) for (let i = 0; i < r.p.length - 1; i++) { const n = nearestOnSeg(x, y, r.p[i], r.p[i + 1]); if (!best || n.d < best.d) best = { ...n, a: r.p[i], b: r.p[i + 1] }; }
    const l = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]) || 1;
    return { ...best, dx: (best.b[0] - best.a[0]) / l, dy: (best.b[1] - best.a[1]) / l };
  };
  for (const p of data.bollards) { decor.place(p[0], 0, -p[1]); Mdl.bollard(decor); decor.unplace(); collide.cyl(p[0], 0, -p[1], 0.1, 0.1, 1, white, 6); obstacle(p[0], p[1], 0.1); }
  for (const s of data.signals) {   // traffic lights, their heads facing along the nearest road
    const r = nearRoad(s[0], s[1]);
    const ry = Math.atan2(r.dx, -r.dy); (world.signalYaw = world.signalYaw || new Map()).set(s[0] + ',' + s[1], ry);
    decor.place(s[0], 0, -s[1], ry); Mdl.trafficLight(decor); decor.unplace();
    collide.cyl(s[0], 0, -s[1], 0.08, 0.08, 3.3, white, 6); obstacle(s[0], s[1], 0.08);
  }
  // red K6 phone boxes where the map has public phones (one per spot)
  world.phones = [];
  for (const [x, y] of data.phones || []) {
    if (world.phones.some(q => Math.hypot(q[0] - x, q[1] - y) < 3) || world.inBuilding(x, y) || world.onRoad(x, y, 0.4) || world.inCutting(x, y)) continue;
    const r = nearRoad(x, y), tx = r.x - x, ty = r.y - y, ry = Math.atan2(tx, -ty);   // door faces the road
    decor.place(x, 0, -y, ry); Mdl.phoneBox(decor); decor.unplace();
    collide.box(x, 1.3, -y, 0.98, 2.6, 0.98, white, ry); obstacle(x, y, 0.6);
    world.phones.push([x, y]);
  }
  // lamp posts along the main roads
  for (const r of mainRoads) {
    let carry = 8;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
      for (let s = carry; s < len; s += 34) {
        const side = Math.floor(s / 34 + i) % 2 ? 1 : -1, o = (r.w / 2 + 1.1) * side;
        const x = a[0] + dx * s - dy * o, y = a[1] + dy * s + dx * o;
        if (world.inBuilding(x, y) || world.inCutting(x, y) || world.onRoad(x, y, 0.3)) continue;
        collide.cyl(x, 0, -y, 0.12, 0.08, 8, white, 6); obstacle(x, y, 0.12);
        decor.place(x, 0, -y, Math.atan2(-side * dx, side * dy)); Mdl.streetLamp(decor, 8, 1.3); decor.unplace();
      }
      carry = (34 - (len - carry) % 34) % 34;
    }
  }

  // street trees: London planes line the big roads (seen in every photo of New Broadway and The Mall)
  for (const r of mainRoads) {
    if (!/Broadway|The Mall|Uxbridge|High Street/.test(r.n || '')) continue;
    let carry = 15;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
      for (let s = carry; s < len; s += 24) {
        for (const side of [1, -1]) {
          const o = (r.w / 2 + 2.3) * side, x = a[0] + dx * (s + side * 5) - dy * o, y = a[1] + dy * (s + side * 5) + dx * o;
          if (world.inBuilding(x, y) || world.inCutting(x, y) || world.onRoad(x, y, 1.2) || x < X0 || x > X1 || y < Y0 || y > Y1) continue;
          if (data.stops.some(q => Math.hypot(q.x - x, q.y - y) < 9) || world.trees.some(t => Math.hypot(t[0] - x, t[1] - y) < 10)) continue;
          if (world.stationFront && Math.hypot(world.stationFront.at[0] - x, world.stationFront.at[1] - y) < 22) continue;
          treeAt(x, y, 0.75 + hash(x * 3 + y) * 0.3, 'plane');
        }
      }
      carry = (24 - (len - carry) % 24) % 24;
    }
  }
  // double yellow lines down both sides of the main roads
  {
    const yb = new Builder(), yel = C('#d9b23a');
    for (const r of mainRoads) for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
      for (const o of [r.w / 2 - 0.25, r.w / 2 - 0.5, -r.w / 2 + 0.25, -r.w / 2 + 0.5]) {
        const p = [a[0] - dy * o, a[1] + dx * o], q = [b[0] - dy * o, b[1] + dx * o], m = [(p[0] + q[0]) / 2 - dy * Math.sign(o) * 0.9, (p[1] + q[1]) / 2 + dx * Math.sign(o) * 0.9];
        if (world.onRoad(m[0], m[1], -0.3)) continue;            // skip where another road joins
        addRibbon(yb, [p, q], 0.09, 0, yel, false);
      }
    }
    const m = yb.mesh(flatMat(-5)); m.position.y = 0.024; scene.add(m);
  }
  // Haven Green: the covered cycle parking by the station (zinc hipped roofs on timber posts), old-style lamps on the paths, flower beds
  {
    const zinc = C('#8f9391'), post = C('#6e6557');
    for (const [x, y, cap] of data.bikes) {
      if (cap < 40 || !(y > -5 && y < 45 && x < -20)) continue;
      let best = null;
      for (const r of data.roads) for (let i = 0; i < r.p.length - 1; i++) { const n = nearestOnSeg(x, y, r.p[i], r.p[i + 1]); if (!best || n.d < best.d) best = { ...n, a: r.p[i], b: r.p[i + 1] }; }
      const len = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]), dx = (best.b[0] - best.a[0]) / len, dy = (best.b[1] - best.a[1]) / len;
      const hw = 3.6, hd = 2.5, e = 2.5, top = 3.7;
      const Q = (u, v) => [x + dx * u - dy * v, y + dy * u + dx * v];
      const V = (u, v, h, c) => { const q = Q(u, v); return decor.vert(q[0], h, -q[1], c); };
      const lo = [V(-hw, -hd, e, zinc), V(hw, -hd, e, zinc), V(hw, hd, e, zinc), V(-hw, hd, e, zinc)], r0 = V(-hw + hd, 0, top, zinc), r1 = V(hw - hd, 0, top, zinc);
      const under = C('#5d5a52'), lu = [V(-hw, -hd, e, under), V(hw, -hd, e, under), V(hw, hd, e, under), V(-hw, hd, e, under)];
      decor.quad(lo[0], lo[1], r1, r0); decor.quad(lo[2], lo[3], r0, r1); decor.tri(lo[1], lo[2], r1); decor.tri(lo[3], lo[0], r0);
      decor.quad(lo[1], lo[0], r0, r1); decor.quad(lo[3], lo[2], r1, r0); decor.tri(lo[2], lo[1], r1); decor.tri(lo[0], lo[3], r0);
      decor.quad(lu[0], lu[1], lu[2], lu[3]); decor.quad(lu[3], lu[2], lu[1], lu[0]);
      for (const [u, v] of [[-hw + 0.5, -hd + 0.5], [hw - 0.5, -hd + 0.5], [hw - 0.5, hd - 0.5], [-hw + 0.5, hd - 0.5]]) { const q = Q(u, v); solid.box(q[0], e / 2, -q[1], 0.22, e, 0.22, post, Math.atan2(dy, dx)); }
    }
    let n = 0;
    for (const p of data.paths) {
      if (p.k === 'sidewalk' || p.k === 'crossing') continue;
      const mid = p.p[Math.floor(p.p.length / 2)];
      if (!inPark(mid[0], mid[1])) continue;
      let carry = 9;
      for (let i = 0; i < p.p.length - 1; i++) {
        const a = p.p[i], b = p.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
        for (let s = carry; s < len; s += 30) {
          const x = a[0] + dx * s - dy * 1.9, y = a[1] + dy * s + dx * 1.9;
          if (!inPark(x, y) || world.onRoad(x, y, 0.5) || n++ > 60) continue;
          collide.cyl(x, 0, -y, 0.15, 0.1, 3.3, white, 6); obstacle(x, y, 0.15);
          decor.place(x, 0, -y, hash(x) * 6.28); Mdl.parkLamp(decor); decor.unplace();
        }
        carry = (30 - (len - carry) % 30) % 30;
      }
    }
    const green = parks.filter(p => Math.abs(polyArea(p.p)) > 800).sort((p, q) => Math.hypot(...centroid(p.p)) - Math.hypot(...centroid(q.p)))[0];
    if (green) {      // formal beds at the corner of the green nearest the station (position is a guess from one photo)
      const ctr = centroid(green.p), v = [...green.p].sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]))[0];
      const dl = Math.hypot(ctr[0] - v[0], ctr[1] - v[1]), ux = (ctr[0] - v[0]) / dl, uy = (ctr[1] - v[1]) / dl;
      [['#c8413a', 16, -4], ['#e6d9e8', 22, 3], ['#d65a8a', 28, -3]].forEach(([col, along, across]) => {
        const x = v[0] + ux * along - uy * across, y = v[1] + uy * along + ux * across, rot = Math.atan2(uy, ux);
        if (!inPark(x, y) || world.onRoad(x, y, 2)) return;
        solid.box(x, 0.25, -y, 6.5, 0.5, 2.6, C('#3f6a34'), rot); decor.box(x, 0.56, -y, 5.7, 0.2, 1.8, C(col), rot);
      });
    }
  }

  // ------------------------------------------------------------ street name plates and bus stop flags (one shared texture)
  {
    const names = [...new Set(data.roads.filter(r => r.n && r.k !== 'service').map(r => r.n))];
    const stops = data.stops;
    const CW = 512, CH = 128, COLS = 4, cells = names.length + stops.length;
    const ROWS = Math.ceil(cells / COLS);
    const EXTRA = { A: ['E7', 'E8', 'E10'], C: ['65'], D: ['112', '226'], E: ['E2', 'E9'], F: ['E2', 'E7', 'E8'], H: ['207', 'SL8', '483', 'E11'], K: ['207', 'SL8', '112', 'E11'], Z4: ['297', 'E1', 'E2', 'E9', 'E10', 'N7'], Y: ['E1'], X: ['65'], M: ['207', '483', 'E8', 'SL8'], X2: ['297', 'E1'] };
    const tex = canvasTexture(COLS * CW, ROWS * CH, g => {
      names.forEach((n, i) => {
        const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
        g.fillStyle = '#f7f6f0'; g.fillRect(x, y, CW, CH);
        g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(x + 5, y + 5, CW - 10, CH - 10);
        g.fillStyle = '#111'; fitText(g, n.toUpperCase(), x + CW / 2 - 28, y + 54, CW - 120, 50, 800);
        g.fillStyle = '#c8102e'; fitText(g, 'W5', x + CW - 52, y + 54, 70, 46, 800);
        g.fillStyle = '#333'; fitText(g, 'LONDON BOROUGH OF EALING', x + CW / 2, y + 102, CW - 60, 19, 600);
      });
      stops.forEach((s, k) => {
        const i = names.length + k, x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
        const routes = [...new Set([...Object.keys(s.routes), ...(EXTRA[s.ref] || [])])].filter(r => !/^N\d/.test(r)).slice(0, 6);
        s.list = routes;
        g.fillStyle = '#fff'; g.fillRect(x, y, CW, CH);
        g.strokeStyle = '#dc241f'; g.lineWidth = 13; g.beginPath(); g.arc(x + 64, y + 64, 38, 0, 7); g.stroke();
        g.fillStyle = '#dc241f'; g.fillRect(x + 10, y + 53, 108, 22);
        g.fillStyle = '#fff'; fitText(g, 'BUS STOP', x + 64, y + 65, 100, 17, 800);
        g.fillStyle = '#dc241f'; g.beginPath(); g.arc(x + 172, y + 40, 30, 0, 7); g.fill();
        g.fillStyle = '#fff'; fitText(g, s.ref || '', x + 172, y + 42, 50, 34, 800);
        g.fillStyle = '#111'; fitText(g, (s.name || '').replace(' / ', ' /'), x + 356, y + 30, 290, 24, 700);
        routes.forEach((r, j) => { g.fillStyle = '#111'; g.fillRect(x + 140 + j * 60, y + 80, 54, 36); g.fillStyle = '#fff'; fitText(g, r, x + 167 + j * 60, y + 99, 48, 24, 800); });
      });
    }, false);
    const sb = new Builder(), rb = new Builder();
    const cell = (i, pts) => {       // pts: four corners, bottom-left first
      const u0 = (i % COLS) / COLS, v1 = 1 - Math.floor(i / COLS) / ROWS, u1 = u0 + 1 / COLS, v0 = v1 - 1 / ROWS;
      const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      const v = pts.map((p, k) => sb.vert(p[0], p[1], p[2], white, uv[k][0], uv[k][1]));
      sb.quad(v[0], v[1], v[2], v[3]);
      const bu = [[u1, v0], [u0, v0], [u0, v1], [u1, v1]], w = pts.map((p, k) => sb.vert(p[0], p[1], p[2], white, bu[k][0], bu[k][1]));     // the back reads the right way round too
      sb.quad(w[1], w[0], w[3], w[2]);
    };
    names.forEach((n, i) => {
      // one plate per road, beside the stretch nearest the middle of the map
      const segs = data.roads.filter(r => r.n === n).flatMap(r => r.p.slice(0, -1).map((p, k) => ({ a: p, b: r.p[k + 1], w: r.w })));
      const cands = segs.filter(s => { const mx = (s.a[0] + s.b[0]) / 2, my = (s.a[1] + s.b[1]) / 2; return mx > X0 + 10 && mx < X1 - 10 && my > Y0 + 10 && my < Y1 - 10 && Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 4; });
      for (const s of cands.sort((p, q) => Math.hypot(p.a[0] + 40, p.a[1] + 40) - Math.hypot(q.a[0] + 40, q.a[1] + 40))) {
        const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), dx = (s.b[0] - s.a[0]) / len, dy = (s.b[1] - s.a[1]) / len;
        let done = false;
        for (const side of [1, -1]) {
          const o = (s.w / 2 + 1.6) * side, x = (s.a[0] + s.b[0]) / 2 - dy * o, y = (s.a[1] + s.b[1]) / 2 + dx * o;
          if (world.inBuilding(x, y) || world.inCutting(x, y) || world.onRoad(x, y, 0.4)) continue;
          const hw = 0.75;
          cell(i, [[x - dx * hw, 0.55, -(y - dy * hw)], [x + dx * hw, 0.55, -(y + dy * hw)], [x + dx * hw, 0.93, -(y + dy * hw)], [x - dx * hw, 0.93, -(y - dy * hw)]].map(p => p));
          for (const e of [-0.62, 0.62]) solid.box(x + dx * e, 0.3, -(y + dy * e), 0.07, 0.6, 0.07, black);
          done = true; break;
        }
        if (done) break;
      }
    });
    stops.forEach((s, k) => {
      // flag on a pole, facing along the nearest road, plus a shelter
      let best = null;
      for (const r of data.roads) { if (!r.bus) continue; for (let i = 0; i < r.p.length - 1; i++) { const n = nearestOnSeg(s.x, s.y, r.p[i], r.p[i + 1]); if (!best || n.d < best.d) best = { ...n, a: r.p[i], b: r.p[i + 1], w: r.w }; } }
      if (!best || best.d > 14) return;
      const len = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]), dx = (best.b[0] - best.a[0]) / len, dy = (best.b[1] - best.a[1]) / len;
      let ox = s.x - best.x, oy = s.y - best.y; const ol = Math.hypot(ox, oy) || 1; ox /= ol; oy /= ol;
      const px = best.x + ox * (best.w / 2 + 0.9), py = best.y + oy * (best.w / 2 + 0.9);
      if (world.inBuilding(px, py) || world.inCutting(px, py)) return;
      decor.place(px, 0, -py); Mdl.stopPole(decor); decor.unplace(); collide.cyl(px, 0, -py, 0.07, 0.07, 3.1, white, 6); obstacle(px, py, 0.07);
      const hw = 0.42;
      cell(names.length + k, [[px - ox * 0.05, 2.45, -(py - oy * 0.05)], [px + ox * hw * 2, 2.45, -(py + oy * hw * 2)], [px + ox * hw * 2, 2.45 + hw * 0.5, -(py + oy * hw * 2)], [px - ox * 0.05, 2.45 + hw * 0.5, -(py - oy * 0.05)]]);
      // shelter: red roof, glass back
      const sx = px + dx * 4 + ox * 1.2, sy = py + dy * 4 + oy * 1.2, rot = Math.atan2(dy, dx);
      if (!world.inBuilding(sx, sy) && !world.inCutting(sx, sy) && !world.onRoad(sx, sy, 0.2)) {
        decor.place(sx, 0, -sy, Math.atan2(-ox, oy)); Mdl.busShelter(decor, 4); decor.unplace();
        (world.shelters = world.shelters || []).push([sx, sy, rot]);
        collide.box(sx + ox * 0.65, 1.3, -(sy + oy * 0.65), 4, 2.2, 0.06, white, rot);                  // glass back
        collide.box(sx + oy * 2 + ox * 0.15, 1.3, -(sy - ox * 2 + oy * 0.15), 0.06, 2.2, 0.9, white, rot);   // glass end
        collide.box(sx - oy * 2 + ox * 0.15, 1.3, -(sy + ox * 2 + oy * 0.15), 0.14, 2.2, 1.0, white, rot);   // advert
        for (const e of [-2, 2]) obstacle(sx + dx * e + ox * 0.5, sy + dy * e + oy * 0.5, 0.3);
      }
      {   // BUS STOP painted in the road, read in the direction buses arrive (kerb on their left)
        const sg = (-dy * ox + dx * oy) > 0 ? 1 : -1, tx = dx * sg, ty = dy * sg, cw = best.w / 2 - 1.55;
        const R = (al, ac, u, v) => rb.vert(best.x + tx * al + ox * (cw + ac), 0, -(best.y + ty * al + oy * (cw + ac)), white, u, v);
        rb.quad(R(-4, 1.15, 0, 0), R(-4, -1.15, 1, 0), R(4, -1.15, 1, 1), R(4, 1.15, 0, 1));
      }
      world.stopsInfo.push({ ...s, at: [px, py], dir: [dx, dy], out: [ox, oy] });
    });
    scene.add(sb.mesh(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })));
    if (rb.count) {
      const rt = canvasTexture(256, 512, g => {
        g.fillStyle = '#d9b23a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 64px Arial, sans-serif';
        [['STOP', 128], ['BUS', 384]].forEach(([t, y]) => { g.save(); g.translate(128, y); g.scale(1.25, 3.3); g.fillText(t, 0, 4); g.restore(); });
        g.fillRect(4, 0, 10, 512); g.fillRect(242, 0, 10, 512);
      }, false);
      const m = rb.mesh(new THREE.MeshStandardMaterial({ map: rt, transparent: true, depthWrite: false, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }));
      m.position.y = 0.03; scene.add(m);
    }
  }

  // ------------------------------------------------------------ finish: draw and make solid
  { const m = decor.mesh(flatMat()); m.castShadow = true; scene.add(m); }
  const solidMesh = solid.mesh(flatMat());
  solidMesh.castShadow = true; scene.add(solidMesh);
  const trimesh = b => physics.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(b.pos), new Uint32Array(b.idx)).setFriction(0.8).setRestitution(0.2));
  trimesh(solid);
  // The buildings' outside walls. cuts: oriented boxes on the map { x, y, ux, uy (along), hu, hv (half sizes), top } where the wall
  // is open from the ground up to `top` (a doorway, or a room built inside that reaches across party walls).
  world.holes = HOLES;
  world.sealWalls = (cuts = []) => {
    if (world.sealed) return; world.sealed = true;
    const wall = (p, q, y0, y1) => { if (y1 - y0 < 0.01) return; const a = collide.vert(p[0], y0, -p[1], white), bb = collide.vert(q[0], y0, -q[1], white), c = collide.vert(q[0], y1, -q[1], white), d = collide.vert(p[0], y1, -p[1], white); collide.quad(a, bb, c, d); };
    for (const b of sealed) for (let i = 0; i < b.ring.length; i++) {
      const p = b.ring[i], q = b.ring[(i + 1) % b.ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.05) continue;
      // where along this wall each cut opens it: [t0, t1, top]
      const open = [];
      for (const c of cuts) {
        if (Math.abs(c.x - p[0]) > 60 || Math.abs(c.y - p[1]) > 60) continue;
        const loc = pt => { const dx = pt[0] - c.x, dy = pt[1] - c.y; return [dx * c.ux + dy * c.uy, -dx * c.uy + dy * c.ux]; };
        const A = loc(p), Bq = loc(q); let t0 = 0, t1 = 1;
        for (const [a0, d, h] of [[A[0], Bq[0] - A[0], c.hu], [A[1], Bq[1] - A[1], c.hv]]) {
          if (Math.abs(d) < 1e-9) { if (Math.abs(a0) > h) { t0 = 1; t1 = 0; } continue; }
          let ta = (-h - a0) / d, tb = (h - a0) / d; if (ta > tb) [ta, tb] = [tb, ta];
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
        }
        if (t1 > t0) open.push([t0, t1, c.top]);
      }
      if (!open.length) { wall(p, q, 0, b.h); continue; }
      // walk along the wall: full height where nothing opens it, and above the opening where something does
      const marks = [...new Set([0, 1, ...open.flatMap(o => [o[0], o[1]])])].sort((x, y) => x - y);
      for (let k = 0; k < marks.length - 1; k++) {
        const m = (marks[k] + marks[k + 1]) / 2, top = Math.max(0, ...open.filter(o => o[0] <= m && o[1] >= m).map(o => o[2]));
        const P = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        wall(P(marks[k]), P(marks[k + 1]), Math.min(top, b.h), b.h);
      }
    }
    trimesh(collide);
  };
  // invisible walls at the edge of the map
  const M = 12;
  for (const [x, y, w, d] of [[(X0 + X1) / 2, Y1 + M, (X1 - X0) / 2 + M, 1], [(X0 + X1) / 2, Y0 - M, (X1 - X0) / 2 + M, 1], [X1 + M, (Y0 + Y1) / 2, 1, (Y1 - Y0) / 2 + M], [X0 - M, (Y0 + Y1) / 2, 1, (Y1 - Y0) / 2 + M]])
    physics.createCollider(RAPIER.ColliderDesc.cuboid(w, 40, d).setTranslation(x, 30, -y));

  world.spawn = world.stationFront ? world.stationFront.at : [-8, 8];
  world.spawnFace = world.stationFront ? world.stationFront.face : [-1, 0];
  return world;
}
