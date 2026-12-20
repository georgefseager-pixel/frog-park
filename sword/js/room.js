// Builds what a room looks like: a grassy floor with ponds painted in, hedges for walls, doors,
// lily pads, reeds and toadstools.
import * as THREE from 'three';
import { iconCanvas } from './icons.js';

// Each chapter of the run (three floors) has its own look; each floor of a chapter one of its themes.
export const CHAPTERS = [
  { name: 'The Pond', themes: [
    { name: 'The Meadow', a: '#c4e8a6', b: '#b6df97', tuft: '#9fd27f', wall: 0x8fcf73, bush: 0x79c262, trim: 0xd9b98a, bg: 0x8fc79a, water: '#8fd6e6', deep: '#6cc0d8', bank: '#d9c08f', blocks: [0xff9aa2, 0xffdac1, 0xb5ead7, 0xc7ceea], flowers: [0xff8fb8, 0xfff07a, 0xffffff] },
    { name: 'The Lily Pond', a: '#c6ebdd', b: '#b6e2d1', tuft: '#98d4bd', wall: 0x6fc4a8, bush: 0x5fb596, trim: 0x6db8a3, bg: 0x5fae9c, water: '#7fcfd9', deep: '#5ab8c9', bank: '#a8d9b0', blocks: [0x9ad97f, 0xf7a8c9, 0xfff1a8, 0xb8e0ff], flowers: [0xf7a8c9, 0xffffff, 0xfff1a8] },
    { name: 'The Bog at Night', a: '#b9c3e6', b: '#adb6dd', tuft: '#98a3d2', wall: 0x5f6fb3, bush: 0x50609f, trim: 0x4f58a8, bg: 0x4a4f8a, water: '#6b7fc9', deep: '#5466b3', bank: '#8f8fc4', blocks: [0xffd166, 0xef8fb0, 0x8fd3ef, 0xa5e6a0], flowers: [0xffe680, 0xb8f0ff, 0xef8fb0] },
  ] },
  // Chapter 2: the ponds are frozen. Rae can walk (and slide) on the ice, but it cracks under her.
  { name: 'The Frozen Pond', themes: [
    { name: 'Frosty Meadow', ice: true, a: '#eaf1fa', b: '#dbe6f4', tuft: '#c6d7ec', wall: 0xcfdff0, bush: 0xeef5fc, trim: 0xd4e0ee, bg: 0xb8cde3, water: '#bfe7f6', deep: '#a6daf0', bank: '#ffffff', hole: 0x3f86bd, blocks: [], flowers: [0xff6b6b, 0xffd84d, 0x6fd3ff, 0x8fe388], lights: true },
    { name: 'The Frozen Pond', ice: true, a: '#e3edf9', b: '#d3e1f2', tuft: '#bdd1ea', wall: 0xb9d3ec, bush: 0xe4effa, trim: 0xb9cbe2, bg: 0x93b4d8, water: '#a9def3', deep: '#8bcdec', bank: '#f4f9ff', hole: 0x2f6fae, blocks: [], flowers: [0xff8fb8, 0xffe680, 0x8fdcff, 0xc3a8ff], lights: true },
    { name: 'Snowy Night', ice: true, a: '#c7d1ee', b: '#bcc7e8', tuft: '#aab7e0', wall: 0x7f8fc8, bush: 0xc9d3f0, trim: 0x7c87bf, bg: 0x3e4680, water: '#8fb6e6', deep: '#7aa3dc', bank: '#dfe6fa', hole: 0x23306e, blocks: [], flowers: [0xffe066, 0xff6b9a, 0x7ff0ff, 0xb98cff], lights: true },
  ] },
  // Chapter 3: the jungle. Monkeys, palm trees, vines over the walls, mossy old temple stones, and at
  // night fireflies.
  { name: 'The Jungle', themes: [
    { name: 'Jungle Clearing', jungle: true, a: '#9fd67a', b: '#93cc6d', tuft: '#74b552', wall: 0x4f9a45, bush: 0x3f8f3c, trim: 0x8a6a42, bg: 0x4f8f5a, water: '#5fbfa8', deep: '#45a892', bank: '#b89a62', blocks: [0xa7b08a, 0xb9b393, 0x95a882], flowers: [0xff5a7a, 0xffb43d, 0xff7ac8, 0xfff07a] },
    { name: 'The Banana Grove', jungle: true, a: '#c2dd7a', b: '#b6d46d', tuft: '#9bc255', wall: 0x6aa548, bush: 0x5a9c3c, trim: 0xa07a48, bg: 0x7fa85a, water: '#6cc9b0', deep: '#52b49a', bank: '#d1b06e', blocks: [0xc9bd8f, 0xb4a985, 0xa8b38a], flowers: [0xffd23f, 0xff8a3d, 0xff5a7a, 0xffffff] },
    { name: 'The Jungle at Night', jungle: true, flies: true, a: '#5f8f6c', b: '#578664', tuft: '#47785a', wall: 0x2f5f45, bush: 0x2a5a40, trim: 0x4f4a3a, bg: 0x1f3a3a, water: '#3f8f9a', deep: '#337d88', bank: '#6f6a4f', blocks: [0x7f8f7a, 0x8a8a72, 0x6f8670], flowers: [0xff7ac8, 0x8fe3ff, 0xfff07a, 0xb98cff] },
  ] },
  // Chapter 4: the graveyard, the last three floors. Zombies, ghosts and skeletons; tombstones, dead
  // trees, candles and mist, and will-o'-the-wisps at midnight. Beat its boss on floor 12 and the run is won.
  { name: 'The Graveyard', themes: [
    { name: 'The Old Graveyard', grave: true, a: '#a7b39a', b: '#9da990', tuft: '#88987a', wall: 0x8a8c96, bush: 0x4c634f, trim: 0x8a8476, bg: 0x5c5f78, water: '#6f8f82', deep: '#5c7a6e', bank: '#8f8a78', blocks: [0x9a9aa6, 0x8c8c98, 0xa8a49a], flowers: [0xd8c8f0, 0xffffff, 0xf0b0cc] },
    { name: 'The Pumpkin Patch', grave: true, pumpkins: true, a: '#b9ab86', b: '#afa17c', tuft: '#978a66', wall: 0x8f8378, bush: 0x6a5a3c, trim: 0x8f7a5c, bg: 0x6f5a5a, water: '#7a8f7a', deep: '#667a66', bank: '#a8946e', blocks: [0xa29a8c, 0x948c80, 0xb0a596], flowers: [0xff9a3c, 0xffd23f, 0xd8c8f0] },
    { name: 'Midnight Graves', grave: true, flies: 0x9ff0ff, a: '#626a86', b: '#5a627d', tuft: '#4c5372', wall: 0x4d5068, bush: 0x2c3848, trim: 0x403f57, bg: 0x1b1d33, water: '#3f5a7f', deep: '#344b6d', bank: '#5f5f7a', blocks: [0x70728a, 0x7c7c94, 0x66687e], flowers: [0xb8a8ff, 0x8fe3ff, 0xffffff] },
  ] },
];
// floors 1-3: chapter 1, 4-6: chapter 2, 7-9: chapter 3, 10-12: chapter 4 (the last)
export const LAST_FLOOR = 12;
export const chapterOf = floorNum => floorNum <= 3 ? 1 : floorNum <= 6 ? 2 : floorNum <= 9 ? 3 : 4;
export const chapterStart = ch => (ch - 1) * 3 + 1;   // its first floor
// Under the last floor: the arena where Jiggle Jaggle waits. Royal purple walls, gold trim, torches.
export const ARENA = { name: 'The Throne Pond', arena: true, flies: 0xffd23f, a: '#86c06c', b: '#7bb562', tuft: '#649f50', wall: 0x5a3f8a, bush: 0x3a5f3a, trim: 0xb08a3a, bg: 0x22183a, water: '#3f8fb0', deep: '#2f7090', bank: '#8a7a50', blocks: [0x7a6a9a, 0x8a7aaa, 0x6a5a8a], flowers: [0xffd23f, 0xff8fb8, 0xffffff] };
export const themeFor = floorNum => { if (floorNum > LAST_FLOOR) return ARENA; const c = CHAPTERS[chapterOf(floorNum) - 1]; return c.themes[(floorNum - 1) % c.themes.length]; };
const DOOR_W = 1.5, WALL_H = 0.8, WALL_T = 0.8;
const texCache = {};
const loader = new THREE.TextureLoader();
// the little pictures cut from the icon sheets (see art/make_art.py)
export function iconTexture(id) {
  if (texCache[id]) return texCache[id];
  const c = iconCanvas(id);   // (from the icon sheet, js/icons.js: already here, no fetching)
  const t = c ? new THREE.CanvasTexture(c) : loader.load(`ui/${id}.png?v=${window.ART_VERSION || window.GAME_VERSION || ''}`);
  t.colorSpace = THREE.SRGBColorSpace;
  return texCache[id] = t;
}
function arrowTexture() {
  if (texCache.arrow) return texCache.arrow;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.beginPath(); g.moveTo(44, 14); g.lineTo(84, 14); g.lineTo(84, 62); g.lineTo(108, 62); g.lineTo(64, 112); g.lineTo(20, 62); g.lineTo(44, 62); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#5a3a2e'; g.stroke();
  const gr = g.createLinearGradient(0, 14, 0, 112); gr.addColorStop(0, '#fff6e6'); gr.addColorStop(1, '#ffd23f'); g.fillStyle = gr; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return texCache.arrow = t;
}

export function buildRoom(room, W, H, floorNum) {
  const th = themeFor(floorNum);
  const g = new THREE.Group();
  const box = (w, h, d, color, x, y, z, shadow = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: floorTexture(room, W, H, th), roughness: 1 }));
  floor.receiveShadow = true; g.add(floor);
  // ground under the doorways
  const under = new THREE.Mesh(new THREE.PlaneGeometry(W + WALL_T * 2, H + WALL_T * 2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: th.trim, roughness: 1 }));
  under.position.y = -0.01; g.add(under);

  const doors = {};
  const doorColor = o => o.type === 'boss' ? 0xe5484d : o.type === 'item' ? 0xffd23f : o.type === 'rabbit' ? 0xff8fc7 : o.type === 'shop' ? (o.lab ? 0x7fd3c1 : 0xb58cff) : 0x9a6b4b;
  // each wall: one piece, or two pieces with a gap for the door
  const wall = (d, horizontal, fixed, len, h) => {
    if (d === room.shore) return;   // the sea: no wall
    const other = room.doors[d];
    const piece = (from, to) => { const l = to - from, c = (from + to) / 2; if (horizontal) box(l, h, WALL_T, th.wall, c, h / 2, fixed); else box(WALL_T, h, l, th.wall, fixed, h / 2, c); };
    const half = len / 2 + WALL_T;
    if (!other) { piece(-half, half); return; }
    piece(-half, -DOOR_W / 2); piece(DOOR_W / 2, half);
    const leaf = horizontal ? box(DOOR_W, h * 1.05, WALL_T * 0.6, doorColor(other), 0, h / 2, fixed) : box(WALL_T * 0.6, h * 1.05, DOOR_W, doorColor(other), fixed, h / 2, 0);
    const mat = horizontal ? box(DOOR_W * 0.9, 0.02, 0.3, doorColor(other), 0, 0.011, fixed - Math.sign(fixed) * (WALL_T / 2 + 0.2), false) : box(0.3, 0.02, DOOR_W * 0.9, doorColor(other), fixed - Math.sign(fixed) * (WALL_T / 2 + 0.2), 0.011, 0, false);
    mat.castShadow = false;
    doors[d] = { leaf, h: h * 1.05 };
  };
  // hedges: a row of bushes along the top of each wall
  const bushM = new THREE.MeshStandardMaterial({ color: th.bush, roughness: 1 }), bushG = new THREE.SphereGeometry(1, 10, 8);
  const hedge = (x0, z0, x1, z1, y) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.75); for (let i = 0; i <= n; i++) { const k = i / n, m = new THREE.Mesh(bushG, bushM), r = 0.36 + ((i * 7) % 5) * 0.03; m.scale.set(r, r * 0.8, r); m.position.set(x0 + (x1 - x0) * k, y, z0 + (z1 - z0) * k); m.castShadow = true; g.add(m); } };
  const ex = W / 2 + WALL_T / 2, ez = H / 2 + WALL_T / 2;
  for (const [d, x0, z0, x1, z1, y] of [['n', -ex, -ez, ex, -ez, WALL_H], ['w', -ex, -ez, -ex, ez, WALL_H], ['e', ex, -ez, ex, ez, WALL_H]]) {
    if (d === room.shore) continue;
    if (room.doors[d]) { const hz = d === 'n'; hedge(x0, z0, hz ? -DOOR_W / 2 - 0.3 : x1, hz ? z1 : -DOOR_W / 2 - 0.3, y); hedge(hz ? DOOR_W / 2 + 0.3 : x0, hz ? z0 : DOOR_W / 2 + 0.3, x1, z1, y); }
    else hedge(x0, z0, x1, z1, y);
  }
  wall('n', true, -H / 2 - WALL_T / 2, W, WALL_H);
  wall('s', true, H / 2 + WALL_T / 2, W, WALL_H * 0.45);
  wall('w', false, -W / 2 - WALL_T / 2, H, WALL_H);
  wall('e', false, W / 2 + WALL_T / 2, H, WALL_H);

  decorate(g, room, W, H, th);
  outskirts(g, room, W, H, th);
  if (room.shore) seaside(g, room.shore, W, H, th);
  room.blocks.forEach((b, i) => {
    const m = box(0.92, 0.7, 0.92, th.blocks[(i * 7 + room.gx * 3 + room.gy * 5 + 40) % th.blocks.length], b.x, 0.35, b.z);
    m.rotation.y = ((i * 37) % 7 - 3) * 0.02;
  });
  return { group: g, doors, theme: th };
}

// The floor, painted: soft grass squares with tufts and petals, and the ponds (each pond tile rounded
// off where it has no pond next to it, with a sandy bank round the edge).
function floorTexture(room, W, H, th) {
  const T = 40, c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d'), rnd = seeded(room.gx * 31 + room.gy * 17 + 5);
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { g.fillStyle = (i + j) % 2 ? th.a : th.b; g.fillRect(i * T, j * T, T, T); }
  if (th.ice) {   // soft snow: drifts of shade and little sparkles
    for (let n = W * H * 2; n--;) { const x = rnd() * c.width, y = rnd() * c.height; g.fillStyle = th.tuft; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(x, y, 6 + rnd() * 8, 2 + rnd() * 3, 0, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = '#ffffff';
    for (let n = W * H * 4; n--;) { const x = rnd() * c.width, y = rnd() * c.height, r = 0.8 + rnd() * 1.4; g.fillRect(x - r, y - r * 0.3, r * 2, r * 0.6); g.fillRect(x - r * 0.3, y - r, r * 0.6, r * 2); }
  } else for (let n = W * H * 3; n--;) { const x = rnd() * c.width, y = rnd() * c.height; g.strokeStyle = th.tuft; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 3, y + 3); g.lineTo(x - 4, y - 3); g.moveTo(x, y + 3); g.lineTo(x, y - 5); g.moveTo(x + 3, y + 3); g.lineTo(x + 4, y - 3); g.stroke(); }
  const cx = (W - 1) / 2, cy = (H - 1) / 2, wet = new Set(room.ponds.map(p => Math.round(p.x + cx) + ',' + Math.round(p.z + cy)));
  const has = (i, j) => wet.has(i + ',' + j);
  const shape = (i, j, grow, r) => {
    const rad = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => !has(i + a, j) && !has(i, j + b) ? r : 0);
    const x = i * T - (has(i - 1, j) ? 0 : grow), y = j * T - (has(i, j - 1) ? 0 : grow);
    const w = T + (has(i - 1, j) ? 0 : grow) + (has(i + 1, j) ? 0 : grow), h = T + (has(i, j - 1) ? 0 : grow) + (has(i, j + 1) ? 0 : grow);
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, rad); else g.rect(x, y, w, h); g.fill();
  };
  g.fillStyle = th.bank; for (const k of wet) { const [i, j] = k.split(',').map(Number); shape(i, j, 4, T * 0.45); }
  g.fillStyle = th.water; for (const k of wet) { const [i, j] = k.split(',').map(Number); shape(i, j, 0, T * 0.42); }
  g.fillStyle = th.deep; for (const k of wet) { const [i, j] = k.split(',').map(Number); if (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1)) { g.beginPath(); g.arc(i * T + T / 2, j * T + T / 2, T * 0.55, 0, 7); g.fill(); } }
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2;
  if (th.ice) {   // shine on the ice: short diagonal streaks
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineCap = 'round';
    for (const k of wet) { const [i, j] = k.split(',').map(Number); if (rnd() < 0.7) { const x = i * T + T * (0.2 + rnd() * 0.4), y = j * T + T * (0.3 + rnd() * 0.4); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 8, y); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, y + 10); g.lineTo(x + 11, y + 5); g.stroke(); } }
  } else for (const k of wet) { const [i, j] = k.split(',').map(Number); if (rnd() < 0.6) { g.beginPath(); g.arc(i * T + T * (0.3 + rnd() * 0.4), j * T + T * (0.3 + rnd() * 0.4), T * 0.12, 3.6, 5.8); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function seeded(n) { let x = ((n * 9301 + 49297) % 233280 + 233280) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }   // 0..1, also for rooms left of or above the start
// Lily pads on the ponds, reeds at their edges, toadstools and flowers on the grass. None of it gets in the way.
function decorate(g, room, W, H, th) {
  if (th.ice) return winter(g, room, W, H, th);
  if (th.jungle) jungle(g, room, W, H, th);
  if (th.grave) graveyard(g, room, W, H, th);
  if (th.arena) arena(g, room, W, H, th);
  const rnd = seeded(room.gx * 13 + room.gy * 29 + 11), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const pad = new THREE.CylinderGeometry(0.28, 0.28, 0.03, 18, 1, false, 0.3, Math.PI * 2 - 0.6), padM = M(0x5fb84a);
  const wet = new Set(room.ponds.map(p => p.x + ',' + p.z));
  for (const p of room.ponds) {
    if (rnd() < 0.45) { const m = new THREE.Mesh(pad, padM); const s = 0.6 + rnd() * 0.6; m.scale.set(s, 1, s); m.position.set(p.x + (rnd() - 0.5) * 0.4, 0.02, p.z + (rnd() - 0.5) * 0.4); m.rotation.y = rnd() * 6; g.add(m);
      if (rnd() < 0.3) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), M(th.flowers[0])); f.scale.y = 0.6; f.position.set(m.position.x, 0.08, m.position.z); g.add(f); } }
    // reeds on a pond's edge
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!wet.has((p.x + dx) + ',' + (p.z + dz)) && rnd() < 0.18) {
      const x = p.x + dx * 0.45, z = p.z + dz * 0.45;
      for (let k = 0; k < 3; k++) { const h = 0.5 + rnd() * 0.35, r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, h, 5), M(0x6aa84f)); r.position.set(x + (rnd() - 0.5) * 0.25, h / 2, z + (rnd() - 0.5) * 0.25); r.rotation.z = (rnd() - 0.5) * 0.3; g.add(r);
        if (k === 0) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 8), M(0x8a5a3b)); t.position.set(r.position.x, h - 0.02, r.position.z); g.add(t); } }
    }
  }
  // toadstools and flowers, kept away from the middle and the doors (in the jungle: just flowers)
  const n = Math.round(W * H / (th.jungle || th.grave ? 26 : 18));
  for (let k = 0; k < n; k++) {
    const x = (rnd() - 0.5) * (W - 0.8), z = (rnd() - 0.5) * (H - 0.8);
    if (Math.abs(x) < 1 || Math.abs(z) < 1 || wet.has(Math.round(x) + ',' + Math.round(z))) continue;
    if (rnd() < 0.35 && !th.jungle) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.14, 8), M(0xfff6e6)); st.position.set(x, 0.07, z); g.add(st);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(rnd() < 0.7 ? 0xe5484d : 0xf2a03d)); cap.position.set(x, 0.13, z); cap.castShadow = true; g.add(cap);
      for (let d = 0; d < 3; d++) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), M(0xffffff)); const a = d * 2.1 + rnd(); dot.position.set(x + Math.sin(a) * 0.08, 0.21, z + Math.cos(a) * 0.08); g.add(dot); }
    } else {
      const c = th.flowers[(rnd() * th.flowers.length) | 0];
      for (let d = 0; d < 5; d++) { const a = d / 5 * Math.PI * 2, pe = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), M(c)); pe.scale.y = 0.4; pe.position.set(x + Math.sin(a) * 0.05, 0.03, z + Math.cos(a) * 0.05); g.add(pe); }
      const mid = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), M(0xffd23f)); mid.position.set(x, 0.04, z); g.add(mid);
    }
  }
}

// The start of a run: one side of the first room is open sea, with a sandy beach (see makeRaft)
export const SEA_Y = -0.25;
// Outside the walls: the land the room sits in, so the screen round it (and under the thumbs) isn't a
// flat colour. Ground in the chapter's colours, a path out of each door towards the next room, and bushes
// and flowers dotted about (snow mounds on the ice, little gravestones in the graveyard). None of it is
// inside the room, and none of it casts shadows (cheap on phones).
const groundTex = {};
function outskirtsTexture(th) {
  if (groundTex[th.name]) return groundTex[th.name];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = seeded(77);
  const base = new THREE.Color(th.bg), hex = (col) => '#' + col.getHexString();
  x.fillStyle = hex(base); x.fillRect(0, 0, 256, 256);
  const light = base.clone().offsetHSL(0, -0.02, 0.035), dark = base.clone().offsetHSL(0, 0.02, -0.05);
  for (let i = 0; i < 26; i++) {   // soft lighter patches (drawn three times across the edges so it tiles)
    const px = r() * 256, py = r() * 256, rx = 18 + r() * 34, ry = 10 + r() * 20;
    x.fillStyle = hex(light); x.globalAlpha = 0.55;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { x.beginPath(); x.ellipse(px + ox, py + oy, rx, ry, 0, 0, 7); x.fill(); }
  }
  x.globalAlpha = 0.6; x.strokeStyle = hex(th.ice ? new THREE.Color(0xffffff) : dark); x.lineWidth = 2.2; x.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const px = 6 + r() * 244, py = 6 + r() * 244; x.beginPath();
    if (th.ice) { x.moveTo(px - 3, py); x.lineTo(px + 3, py); x.moveTo(px, py - 3); x.lineTo(px, py + 3); }
    else { x.moveTo(px - 3, py + 3); x.lineTo(px - 4, py - 2); x.moveTo(px, py + 3); x.lineTo(px, py - 4); x.moveTo(px + 3, py + 3); x.lineTo(px + 4, py - 2); }
    x.stroke();
  }
  x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return groundTex[th.name] = t;
}
function outskirts(g, room, W, H, th) {
  const r = seeded(room.gx * 13 + room.gy * 29 + 3), out = new THREE.Group(); g.add(out);
  const ex = W / 2 + WALL_T, ez = H / 2 + WALL_T, F = 26;   // the room's outer edge; how far the land goes
  const tex = outskirtsTexture(th), mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
  // four strips round the room (not on the shore side: that's the sea)
  for (const [d, x0, z0, x1, z1] of [['n', -ex - F, -ez - F, ex + F, -ez], ['s', -ex - F, ez, ex + F, ez + F], ['w', -ex - F, -ez, -ex, ez], ['e', ex, -ez, ex + F, ez]]) {
    if (d === room.shore) continue;
    const w = x1 - x0, h = z1 - z0, geo = new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * w) / 6, -(z0 + (1 - uv.getY(i)) * h) / 6);   // world-sized tiles, seamless between strips
    const m = new THREE.Mesh(geo, mat); m.position.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2); m.receiveShadow = true; out.add(m);
  }
  // paths out of the doors
  const pathM = new THREE.MeshStandardMaterial({ color: new THREE.Color(th.trim).lerp(new THREE.Color(th.bg), 0.25), roughness: 1 });
  for (const d in room.doors) {
    if (d === room.shore) continue;
    const L = 9, horiz = d === 'w' || d === 'e', m = new THREE.Mesh(new THREE.PlaneGeometry(horiz ? L : DOOR_W + 0.3, horiz ? DOOR_W + 0.3 : L).rotateX(-Math.PI / 2), pathM);
    const sx = d === 'e' ? 1 : d === 'w' ? -1 : 0, sz = d === 's' ? 1 : d === 'n' ? -1 : 0;
    m.position.set(sx * (ex + L / 2), -0.012, sz * (ez + L / 2)); m.receiveShadow = true; out.add(m);
  }
  const clear = (x, z) => {   // not on the room, its paths or the sea
    if (Math.abs(x) < ex + 0.5 && Math.abs(z) < ez + 0.5) return false;
    for (const d in room.doors) { const horiz = d === 'w' || d === 'e', s = d === 'e' || d === 's' ? 1 : -1;
      if (horiz ? Math.abs(z) < 1.5 && x * s > 0 : Math.abs(x) < 1.5 && z * s > 0) return false; }
    if (room.shore) { const s = room.shore; if ((s === 'n' && z < -ez + 1) || (s === 's' && z > ez - 1) || (s === 'w' && x < -ex + 1) || (s === 'e' && x > ex - 1)) return false; }
    return true;
  };
  const bushM = new THREE.MeshStandardMaterial({ color: new THREE.Color(th.bush).offsetHSL(0, 0, -0.03), roughness: 1 });
  const bushM2 = new THREE.MeshStandardMaterial({ color: new THREE.Color(th.wall), roughness: 1 });
  const ball = new THREE.SphereGeometry(1, 16, 12), petal = new THREE.SphereGeometry(0.07, 6, 5);
  const flowerM = th.flowers.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  const stoneM = new THREE.MeshStandardMaterial({ color: th.blocks[0] || 0x9a9aa6, roughness: 1 });
  const stoneG = new THREE.BoxGeometry(0.42, 0.5, 0.12);
  const spot = (near) => { for (let k = 0; k < 20; k++) { const x = (r() - 0.5) * 2 * (ex + near), z = -ez - near * 0.6 + r() * (2 * ez + near * 1.9); if (clear(x, z)) return [x, z]; } return null; };
  for (let i = 0; i < 34; i++) {   // bush clumps (or snow mounds)
    const p = spot(6); if (!p) continue;
    const n = 2 + (r() * 3 | 0);
    for (let j = 0; j < n; j++) {
      const m = new THREE.Mesh(ball, r() < 0.3 ? bushM2 : bushM), s = 0.28 + r() * 0.34;
      m.scale.set(s, s * (th.ice ? 0.55 : 0.8), s); m.position.set(p[0] + (r() - 0.5) * 0.9, s * 0.25, p[1] + (r() - 0.5) * 0.7); out.add(m);
    }
  }
  for (let i = 0; i < 26; i++) {   // little flower patches
    const p = spot(5); if (!p) continue;
    for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(petal, flowerM[(i + j) % flowerM.length]); m.position.set(p[0] + (r() - 0.5) * 0.8, 0.05, p[1] + (r() - 0.5) * 0.6); m.scale.y = 0.6; out.add(m); }
  }
  if (th.grave) for (let i = 0; i < 12; i++) {   // gravestones, leaning a bit
    const p = spot(5); if (!p) continue;
    const m = new THREE.Mesh(stoneG, stoneM); m.position.set(p[0], 0.22, p[1]); m.rotation.set((r() - 0.5) * 0.3, (r() - 0.5) * 0.5, (r() - 0.5) * 0.3); out.add(m);
  }
}

function seaside(g, dir, W, H, th) {
  const s = new THREE.Group(); s.rotation.y = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[dir]; g.add(s);   // made facing north (the sea at -z), then turned
  const e = dir === 'n' || dir === 's' ? H / 2 : W / 2, L = dir === 'n' || dir === 's' ? W : H;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = th.water; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; x.lineCap = 'round';
  const r = seeded(9); for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(r() * 128, r() * 128, 6 + r() * 8, 3.6, 5.8); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 8);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.3 }));
  water.position.set(0, SEA_Y, -e - WALL_T - 20); water.receiveShadow = true; s.add(water); g.userData.sea = t;
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(L + WALL_T * 2, WALL_T + 0.7).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: th.bank, roughness: 1 }));
  sand.position.set(0, 0.004, -e - WALL_T / 2 + 0.35); sand.receiveShadow = true; s.add(sand);
  const bank = new THREE.Mesh(new THREE.BoxGeometry(L + WALL_T * 2, -SEA_Y + 0.02, 0.12), new THREE.MeshStandardMaterial({ color: 0xc9a46e, roughness: 1 }));
  bank.position.set(0, SEA_Y / 2, -e - WALL_T); s.add(bank);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(L + WALL_T * 2, 0.16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  foam.position.set(0, SEA_Y + 0.01, -e - WALL_T - 0.12); s.add(foam);
  for (let i = 0; i < 5; i++) {   // shells and pebbles on the sand
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.04, 8, 6), new THREE.MeshStandardMaterial({ color: [0xffffff, 0xffc2cf, 0xd9d2c4][i % 3] }));
    m.scale.y = 0.5; m.position.set((r() - 0.5) * (L - 1), 0.02, -e - WALL_T / 2 + r() * 0.6); s.add(m);
  }
}
// The raft Rae arrives on: a few logs lashed together, with a little flag
export function makeRaft() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0xa8714f, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x7a4a30, roughness: 0.9 });
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.45 - (i % 2) * 0.1, 10).rotateZ(Math.PI / 2), wood); l.position.set(0, -0.1, (i - 2) * 0.28); l.castShadow = true; l.receiveShadow = true; g.add(l);
    for (const sx of [-1, 1]) { const end = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), new THREE.MeshStandardMaterial({ color: 0xe8c48f })); end.rotation.y = sx * Math.PI / 2; end.position.set(sx * (0.725 - (i % 2) * 0.05 + 0.002), -0.1, (i - 2) * 0.28); g.add(end); } }
  for (const x of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1.5), dark); b.position.set(x, 0.05, 0); g.add(b); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), dark); pole.position.set(0.55, 0.5, -0.55); g.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshStandardMaterial({ color: 0xff7fb0, side: THREE.DoubleSide })); flag.position.set(0.76, 0.86, -0.55); g.add(flag);
  return g;
}

export function makePedestal(id) {
  // a little tree stump with the item floating over it
  const g = new THREE.Group();
  const bark = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.34, 14), new THREE.MeshStandardMaterial({ color: 0xa8714f, roughness: 0.9 }));
  bark.position.y = 0.17; bark.castShadow = true; g.add(bark);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0xf1d39b, roughness: 0.8 }));
  top.position.y = 0.345; g.add(top);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.18, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd6ad6e }));
  ring.position.y = 0.357; g.add(ring);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.5, depthWrite: false }));
  glow.position.y = 0.36; g.add(glow);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture(id), transparent: true }));
  spr.scale.setScalar(0.95); spr.position.y = 1; g.add(spr); g.userData.spr = spr;
  return g;
}
export function makeHeart(rose) {   // (rose: Rose Garden's rose, half a heart)
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture(rose ? 'thorns' : 'heart'), transparent: true }));
  spr.scale.setScalar(0.6); spr.position.y = 0.4; return spr;
}
export function makeTrapdoor() {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x241b2f })); hole.position.y = 0.02; g.add(hole);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffd23f, emissiveIntensity: 0.4 })); rim.position.y = 0.025; g.add(rim);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: arrowTexture(), transparent: true })); spr.scale.setScalar(0.6); spr.position.y = 1; g.add(spr); g.userData.spr = spr;
  return g;
}
// Winter: frosty reeds by the ice, snow heaps, little fir trees, the odd snowman, and fairy lights
// strung along the hedges.
function winter(g, room, W, H, th) {
  const rnd = seeded(room.gx * 13 + room.gy * 29 + 11), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const wet = new Set(room.ponds.map(p => p.x + ',' + p.z)), snow = M(0xffffff, { roughness: 1 });
  for (const p of room.ponds) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!wet.has((p.x + dx) + ',' + (p.z + dz)) && rnd() < 0.12) {
    const x = p.x + dx * 0.45, z = p.z + dz * 0.45;
    for (let k = 0; k < 3; k++) { const h = 0.35 + rnd() * 0.3, r = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, h, 5), M(0xa9c7a0)); r.position.set(x + (rnd() - 0.5) * 0.25, h / 2, z + (rnd() - 0.5) * 0.25); r.rotation.z = (rnd() - 0.5) * 0.3; g.add(r);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), snow); cap.position.set(r.position.x, h, r.position.z); g.add(cap); }
  }
  const n = Math.round(W * H / 16);
  for (let k = 0; k < n; k++) {
    const x = (rnd() - 0.5) * (W - 0.8), z = (rnd() - 0.5) * (H - 0.8);
    if (Math.abs(x) < 1 || Math.abs(z) < 1 || wet.has(Math.round(x) + ',' + Math.round(z))) continue;
    const near = Math.abs(x) > W / 2 - 1.2 || Math.abs(z) > H / 2 - 1.2, roll = rnd();
    if (near && roll < 0.45) {   // a little fir tree, near the edge so it's out of the way
      const s = 0.7 + rnd() * 0.5, tr = new THREE.Group(); tr.position.set(x, 0, z); tr.scale.setScalar(s); g.add(tr);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.15, 6), M(0x8a5a3b)); trunk.position.y = 0.07; tr.add(trunk);
      [[0.32, 0.36, 0.3], [0.25, 0.3, 0.52], [0.16, 0.24, 0.72]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), M(0x3f8f6a)); c.position.y = y; c.castShadow = true; tr.add(c); const sc = new THREE.Mesh(new THREE.ConeGeometry(r * 0.75, h * 0.35, 8), snow); sc.position.y = y + h * 0.3; tr.add(sc); });
    } else if (roll < 0.06) {   // a snowman
      const sm = new THREE.Group(); sm.position.set(x, 0, z); sm.rotation.y = rnd() * 6; g.add(sm);
      [[0.2, 0.18], [0.14, 0.46], [0.1, 0.66]].forEach(([r, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), snow); b.position.y = y; b.castShadow = true; sm.add(b); });
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 6), M(0xff8a2a)); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.66, 0.13); sm.add(nose);
      const sc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 12), M(th.flowers[0])); sc.rotation.x = Math.PI / 2; sc.position.y = 0.56; sm.add(sc);
    } else {   // a heap of snow
      const hp = new THREE.Mesh(new THREE.SphereGeometry(0.2 + rnd() * 0.15, 10, 6), snow); hp.scale.y = 0.35; hp.position.set(x, 0, z); g.add(hp);
    }
  }
  if (!th.lights) return;
  // fairy lights along the top of the walls
  const ex = W / 2 + 0.4, ez = H / 2 + 0.4, geo = new THREE.SphereGeometry(0.06, 8, 6);
  const mats = th.flowers.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 }));
  let i = 0;
  const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), m = Math.ceil(L / 0.45); for (let k = 0; k <= m; k++) { const t = k / m, b = new THREE.Mesh(geo, mats[i++ % mats.length]); b.position.set(x0 + (x1 - x0) * t, 1.05 + Math.sin(t * Math.PI * Math.max(1, L / 1.6)) * -0.08, z0 + (z1 - z0) * t); g.add(b); } };
  run(-ex, -ez, ex, -ez); run(-ex, -ez, -ex, ez); run(ex, -ez, ex, ez);
}

// The jungle: palm trees and big ferns round the edges (never in the way, and not along the near wall where
// they would hide Rae), vines hanging over the hedges, big leaves on the ground, and at night fireflies.
// The fireflies drift about: g.userData.flies (see game.js).
function jungle(g, room, W, H, th) {
  const rnd = seeded(room.gx * 17 + room.gy * 31 + 5), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const wet = new Set(room.ponds.map(p => p.x + ',' + p.z));
  const leafM = M(0x3f9a48, { side: THREE.DoubleSide }), leafM2 = M(0x5cb84f, { side: THREE.DoubleSide }), bark = M(0x9a7048), barkD = M(0x7a5435);
  const leafGeo = (() => {   // a long leaf: a flat diamond with a fold down the middle
    const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.16, 0.3, 0, 0.9); s.quadraticCurveTo(-0.16, 0.3, 0, 0);
    return new THREE.ShapeGeometry(s, 6);
  })();
  const blocked = (x, z) => wet.has(Math.round(x) + ',' + Math.round(z)) || room.blocks.some(b => Math.abs(b.x - x) < 0.9 && Math.abs(b.z - z) < 0.9) || (Math.abs(x) < 1.1 && Math.abs(z) > H / 2 - 1.5) || (Math.abs(z) < 1.1 && Math.abs(x) > W / 2 - 1.5);
  const palm = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = rnd() * 6; g.add(t);
    let px = 0, py = 0; const lean = (rnd() - 0.5) * 0.25;
    for (let i = 0; i < 6; i++) {   // the trunk: rings, leaning a little
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.075 - i * 0.004, 0.09 - i * 0.004, 0.27, 8), i % 2 ? bark : barkD);
      seg.position.set(px, py + 0.13, 0); seg.rotation.z = -lean; seg.castShadow = true; t.add(seg); px += Math.sin(lean) * 0.26; py += 0.25;
    }
    for (let i = 0; i < 7; i++) {   // the fronds, drooping
      const a = i / 7 * Math.PI * 2 + rnd() * 0.4, f = new THREE.Mesh(leafGeo, i % 2 ? leafM : leafM2);
      f.scale.set(1.5, 1.15, 1); f.position.set(px, py + 0.05, 0);
      f.rotation.set(0, a, 0, 'YXZ'); f.rotateX(-1.95 + rnd() * 0.3); f.castShadow = true; t.add(f);
    }
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M(0x6b4a2b)); c.position.set(px + Math.sin(i * 2.1) * 0.08, py - 0.06, Math.cos(i * 2.1) * 0.08); t.add(c); }
  };
  const fern = (x, z, s) => {
    const f = new THREE.Group(); f.position.set(x, 0, z); f.scale.setScalar(s); g.add(f);
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(leafGeo, i % 2 ? leafM : leafM2); l.rotation.set(0, i / 6 * Math.PI * 2 + rnd(), 0, 'YXZ'); l.rotateX(-1.1 - rnd() * 0.3); l.castShadow = true; f.add(l); }
  };
  const flower = (x, z, c) => {   // a hibiscus: five big petals and a long yellow middle
    const f = new THREE.Group(); f.position.set(x, 0.05, z); f.rotation.y = rnd() * 6; g.add(f);
    for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M(c)); p.scale.set(1, 0.35, 0.65); const a = i / 5 * Math.PI * 2; p.position.set(Math.sin(a) * 0.07, 0, Math.cos(a) * 0.07); p.rotation.y = a; f.add(p); }
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), M(0xffd23f)); st.position.y = 0.06; st.rotation.x = 0.4; f.add(st);
  };
  // round the edges: palms and ferns along the far wall and the far halves of the sides
  const spots = [];
  for (let x = -W / 2 + 0.7; x <= W / 2 - 0.7; x += 1.4 + rnd() * 0.8) spots.push([x, -H / 2 + 0.55 + rnd() * 0.25]);
  for (const sx of [-1, 1]) for (let z = -H / 2 + 1.6; z < 0.6; z += 1.5 + rnd() * 0.8) spots.push([sx * (W / 2 - 0.55 - rnd() * 0.2), z]);
  for (const [x, z] of spots) {
    if (blocked(x, z)) continue;
    const r = rnd();
    if (r < 0.32) palm(x, z, 0.85 + rnd() * 0.35); else if (r < 0.75) fern(x, z, 0.6 + rnd() * 0.4);
  }
  // ferns, big leaves and flowers dotted about (out of the middle)
  const n = Math.round(W * H / 14);
  for (let k = 0; k < n; k++) {
    const x = (rnd() - 0.5) * (W - 0.9), z = (rnd() - 0.5) * (H - 0.9);
    if (Math.abs(x) < 1.2 && Math.abs(z) < 1.2 || blocked(x, z)) continue;
    const r = rnd();
    if (r < 0.3) { const l = new THREE.Mesh(leafGeo, rnd() < 0.5 ? leafM : leafM2); l.scale.setScalar(0.7 + rnd() * 0.5); l.rotation.set(-Math.PI / 2, 0, rnd() * 6); l.position.set(x, 0.012, z); l.receiveShadow = true; g.add(l); }
    else if (r < 0.5) fern(x, z, 0.35 + rnd() * 0.2);
    else if (r < 0.72) flower(x, z, th.flowers[(rnd() * th.flowers.length) | 0]);
  }
  // vines hanging over the hedges, with leaves on
  const ex = W / 2 + 0.4, ez = H / 2 + 0.4, vineM = M(0x2f7a35);
  const vine = (x, z, len) => {
    const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(x + Math.sin(t * 5 + x) * 0.05, 1.05 - t * len, z + Math.cos(t * 4 + z) * 0.05)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.02, 4), vineM); tube.castShadow = true; g.add(tube);
    for (let i = 1; i < 6; i++) { const l = new THREE.Mesh(leafGeo, leafM2); l.scale.setScalar(0.22); l.position.copy(pts[i]); l.rotation.set(0.4, rnd() * 6, (rnd() - 0.5) * 1.5); g.add(l); }
  };
  for (let x = -ex + 0.3; x < ex; x += 0.9 + rnd() * 1.2) if (Math.abs(x) > 1.1 || !room.doors.n) vine(x, -ez + 0.25, 0.4 + rnd() * 0.45);
  for (const sx of [-1, 1]) for (let z = -ez + 0.6; z < ez - 0.5; z += 1 + rnd() * 1.3) if (Math.abs(z) > 1.1 || !room.doors[sx < 0 ? 'w' : 'e']) vine(sx * (ex - 0.25), z, 0.35 + rnd() * 0.4);
  if (th.flies) fireflies(g, W, H, rnd, 0xfff27a);
}
// the arena: torches all round the walls, a gold ring on the grass, and golden fireflies
function arena(g, room, W, H, th) {
  const rnd = seeded(77), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const post = M(0x4a3a2a), gold = M(0xffc93d, { metalness: 0.5, roughness: 0.3 }), flame = new THREE.MeshBasicMaterial({ color: 0xffb347 }), core = new THREE.MeshBasicMaterial({ color: 0xfff2a8 });
  const torch = (x, z) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 8), post); p.position.set(x, 0.6, z); p.castShadow = true; g.add(p);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.16, 10), gold); cup.position.set(x, 1.24, z); g.add(cup);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 8), flame); f.position.set(x, 1.48, z); g.add(f);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), core); c.position.set(x, 1.42, z); g.add(c);
  };
  const ex = W / 2 - 0.45, ez = H / 2 - 0.45;
  for (let x = -ex + 0.5; x <= ex - 0.4; x += 2.6) { torch(x, -ez); torch(x, ez); }
  for (let z = -ez + 2.6; z <= ez - 2.2; z += 2.6) { torch(-ex, z); torch(ex, z); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(Math.min(W, H) * 0.3, Math.min(W, H) * 0.3 + 0.12, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.5 }));
  ring.position.y = 0.012; g.add(ring);
  fireflies(g, W, H, rnd, th.flies);
}
// fireflies (or will-o'-the-wisps): little glowing dots that drift about (moved by the game: userData.flies)
function fireflies(g, W, H, rnd, color) {
  const fm = new THREE.MeshBasicMaterial({ color }), geo = new THREE.SphereGeometry(0.035, 6, 4), flies = [];
  for (let i = 0; i < Math.round(W * H / 6); i++) {
    const m = new THREE.Mesh(geo, fm.clone()); m.material.transparent = true;
    const f = { m, x: (rnd() - 0.5) * W, z: (rnd() - 0.5) * H, y: 0.4 + rnd() * 1.2, p: rnd() * 6, s: 0.4 + rnd() * 0.5 };
    m.position.set(f.x, f.y, f.z); g.add(m); flies.push(f);
  }
  g.userData.flies = flies;
}

// The graveyard: tombstones, crosses and dead trees round the edges, little graves, bones, candles and
// toadstools dotted about (none of it in the way), drifting mist, pumpkins in the pumpkin patch, and at
// midnight will-o'-the-wisps.
function graveyard(g, room, W, H, th) {
  const rnd = seeded(room.gx * 23 + room.gy * 37 + 9), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const wet = new Set(room.ponds.map(p => p.x + ',' + p.z));
  const blocked = (x, z) => wet.has(Math.round(x) + ',' + Math.round(z)) || room.blocks.some(b => Math.abs(b.x - x) < 0.9 && Math.abs(b.z - z) < 0.9) || (Math.abs(x) < 1.1 && Math.abs(z) > H / 2 - 1.5) || (Math.abs(z) < 1.1 && Math.abs(x) > W / 2 - 1.5);
  const stones = [M(0xa3a3ad), M(0x8f9099), M(0xb3aea2)], moss = M(0x6f8f5a), dirt = M(0x6b5340), bark = M(0x4a3f3a), bone = M(0xf2ead8), wax = M(0xfff4dc);
  const flame = new THREE.MeshBasicMaterial({ color: 0xffb43d });
  const put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  // a headstone: rounded on top, leaning a little; or a cross; or a little pointed obelisk
  const stone = (x, z, s, kind) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.set((rnd() - 0.5) * 0.15, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.2); g.add(t);
    const m = stones[(rnd() * stones.length) | 0];
    if (kind < 0.55) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.1), m); slab.position.y = 0.21; t.add(slab);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 16, 1, false, 0, Math.PI), m); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.y = 0.42; t.add(top);
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.02), M(0x6f707a)); line.position.set(0, 0.38, 0.055); t.add(line);
      const line2 = line.clone(); line2.scale.x = 0.7; line2.position.y = 0.31; t.add(line2);
      if (rnd() < 0.5) { const mo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), moss); mo.scale.set(1.3, 0.5, 0.8); mo.position.set(0.12, 0.04, 0.05); t.add(mo); }
    } else if (kind < 0.85) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), m); v.position.y = 0.3; t.add(v);
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.1), m); h.position.y = 0.43; t.add(h);
    } else {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 0.7, 4), m); o.position.y = 0.35; o.rotation.y = Math.PI / 4; t.add(o);
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), m); c.position.y = 0.78; c.rotation.y = Math.PI / 4; t.add(c);
    }
    t.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  };
  // a dead tree: a crooked trunk with bare branches that fork
  const tree = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = rnd() * 6; g.add(t);
    const branch = (from, dir, len, r, depth) => {
      const to = from.clone().addScaledVector(dir, len), mid = from.clone().lerp(to, 0.5);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 6), bark); b.position.copy(mid);
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); b.castShadow = true; t.add(b);
      if (depth > 0) for (let k = 0; k < 2; k++) {
        const d = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 1.6, 0.15 + rnd() * 0.3, (rnd() - 0.5) * 1.6)).normalize();
        branch(to, d, len * 0.68, r * 0.62, depth - 1);
      }
    };
    branch(new THREE.Vector3(0, 0, 0), new THREE.Vector3((rnd() - 0.5) * 0.3, 1, (rnd() - 0.5) * 0.3).normalize(), 0.75, 0.09, 3);
  };
  const candle = (x, z) => {
    const h = 0.12 + rnd() * 0.12, c = put(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, h, 8), wax), x, h / 2, z);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), flame); f.scale.y = 1.8; f.position.set(x, h + 0.04, z); g.add(f);
    void c;
  };
  const grave = (x, z) => {   // a little grave: a mound of earth with a small headstone at its head
    const ry = (rnd() - 0.5) * 0.3, mound = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), dirt);
    mound.scale.set(0.9, 0.22, 1.5); put(mound, x, 0, z + 0.15, ry); stone(x, z - 0.32, 0.6, rnd() * 0.8);
    if (rnd() < 0.4) candle(x + 0.25, z - 0.3);
  };
  const bones = (x, z) => {
    const b = new THREE.Group(); b.position.set(x, 0.03, z); b.rotation.y = rnd() * 6; g.add(b);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6), bone); shaft.rotation.z = Math.PI / 2; b.add(shaft);
    for (const sx of [-0.1, 0.1]) for (const sz of [-0.022, 0.022]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 4), bone); k.position.set(sx, 0, sz); b.add(k); }
  };
  const pumpkin = (x, z, s) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); p.rotation.y = rnd() * 6; g.add(p);
    const o = M(0xf28a2e, { roughness: 0.6 });
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), o); const a = i / 6 * Math.PI * 2; l.scale.set(0.55, 0.85, 1); l.position.set(Math.sin(a) * 0.08, 0.13, Math.cos(a) * 0.08); l.rotation.y = a; l.castShadow = true; p.add(l); }
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.08, 6), M(0x5a7a35)); st.position.y = 0.28; st.rotation.z = 0.3; p.add(st);
  };
  // round the edges: headstones, crosses and dead trees along the far wall and the far halves of the sides
  const spots = [];
  for (let x = -W / 2 + 0.6; x <= W / 2 - 0.6; x += 0.9 + rnd() * 0.7) spots.push([x, -H / 2 + 0.45 + rnd() * 0.25]);
  for (const sx of [-1, 1]) for (let z = -H / 2 + 1.4; z < 0.6; z += 1.1 + rnd() * 0.8) spots.push([sx * (W / 2 - 0.45 - rnd() * 0.2), z]);
  for (const [x, z] of spots) {
    if (blocked(x, z)) continue;
    const r = rnd();
    if (r < 0.18) tree(x, z, 0.9 + rnd() * 0.4); else if (r < 0.8) stone(x, z, 0.8 + rnd() * 0.45, rnd()); else if (th.pumpkins) pumpkin(x, z, 0.8 + rnd() * 0.5); else candle(x, z);
  }
  // dotted about (out of the middle): little graves, bones, candles, pumpkins
  const n = Math.round(W * H / 12);
  for (let k = 0; k < n; k++) {
    const x = (rnd() - 0.5) * (W - 1.2), z = (rnd() - 0.5) * (H - 1.2);
    if (Math.abs(x) < 1.4 && Math.abs(z) < 1.4 || blocked(x, z)) continue;
    const r = rnd();
    if (r < 0.22) grave(x, z); else if (r < 0.45) bones(x, z); else if (r < 0.58) candle(x, z); else if (r < 0.75 && th.pumpkins) pumpkin(x, z, 0.5 + rnd() * 0.4);
  }
  // mist: soft pale patches low over the ground, drifting (userData.mist, moved by the game)
  const mist = [], mm = new THREE.MeshBasicMaterial({ color: 0xeef0ff, transparent: true, opacity: 0.16, depthWrite: false });
  for (let i = 0; i < Math.round(W * H / 10); i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.8 + rnd() * 0.9, 20).rotateX(-Math.PI / 2), mm);
    const o = { m, x: (rnd() - 0.5) * W, z: (rnd() - 0.5) * H, p: rnd() * 6, s: 0.15 + rnd() * 0.2 };
    m.scale.set(1.6, 1, 1); m.position.set(o.x, 0.06 + i * 0.002, o.z); m.renderOrder = 1; g.add(m); mist.push(o);
  }
  g.userData.mist = { list: mist, W, H };
  if (th.flies) fireflies(g, W, H, rnd, th.flies);
}
