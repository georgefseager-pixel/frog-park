// Builds what a room looks like: a grassy floor with ponds painted in, hedges for walls, doors,
// lily pads, reeds and toadstools.
import * as THREE from 'three';

export const THEMES = [
  { name: 'The Meadow', a: '#c4e8a6', b: '#b6df97', tuft: '#9fd27f', wall: 0x8fcf73, bush: 0x79c262, trim: 0xd9b98a, bg: 0x8fc79a, water: '#8fd6e6', deep: '#6cc0d8', bank: '#d9c08f', blocks: [0xff9aa2, 0xffdac1, 0xb5ead7, 0xc7ceea], flowers: [0xff8fb8, 0xfff07a, 0xffffff] },
  { name: 'The Lily Pond', a: '#c6ebdd', b: '#b6e2d1', tuft: '#98d4bd', wall: 0x6fc4a8, bush: 0x5fb596, trim: 0x6db8a3, bg: 0x5fae9c, water: '#7fcfd9', deep: '#5ab8c9', bank: '#a8d9b0', blocks: [0x9ad97f, 0xf7a8c9, 0xfff1a8, 0xb8e0ff], flowers: [0xf7a8c9, 0xffffff, 0xfff1a8] },
  { name: 'The Bog at Night', a: '#b9c3e6', b: '#adb6dd', tuft: '#98a3d2', wall: 0x5f6fb3, bush: 0x50609f, trim: 0x4f58a8, bg: 0x4a4f8a, water: '#6b7fc9', deep: '#5466b3', bank: '#8f8fc4', blocks: [0xffd166, 0xef8fb0, 0x8fd3ef, 0xa5e6a0], flowers: [0xffe680, 0xb8f0ff, 0xef8fb0] },
];
const DOOR_W = 1.5, WALL_H = 0.8, WALL_T = 0.8;
const texCache = {};
const loader = new THREE.TextureLoader();
// the little pictures cut from the icon sheets (see art/make_art.py)
export function iconTexture(id) {
  if (texCache[id]) return texCache[id];
  const t = loader.load(`ui/${id}.png?v=${window.GAME_VERSION || ''}`); t.colorSpace = THREE.SRGBColorSpace;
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
  const th = THEMES[(floorNum - 1) % THEMES.length];
  const g = new THREE.Group();
  const box = (w, h, d, color, x, y, z, shadow = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: floorTexture(room, W, H, th), roughness: 1 }));
  floor.receiveShadow = true; g.add(floor);
  // ground under the doorways
  const under = new THREE.Mesh(new THREE.PlaneGeometry(W + WALL_T * 2, H + WALL_T * 2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: th.trim, roughness: 1 }));
  under.position.y = -0.01; g.add(under);

  const doors = {};
  const doorColor = o => o.type === 'boss' ? 0xe5484d : o.type === 'item' ? 0xffd23f : 0x9a6b4b;
  // each wall: one piece, or two pieces with a gap for the door
  const wall = (d, horizontal, fixed, len, h) => {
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
    if (room.doors[d]) { const hz = d === 'n'; hedge(x0, z0, hz ? -DOOR_W / 2 - 0.3 : x1, hz ? z1 : -DOOR_W / 2 - 0.3, y); hedge(hz ? DOOR_W / 2 + 0.3 : x0, hz ? z0 : DOOR_W / 2 + 0.3, x1, z1, y); }
    else hedge(x0, z0, x1, z1, y);
  }
  wall('n', true, -H / 2 - WALL_T / 2, W, WALL_H);
  wall('s', true, H / 2 + WALL_T / 2, W, WALL_H * 0.45);
  wall('w', false, -W / 2 - WALL_T / 2, H, WALL_H);
  wall('e', false, W / 2 + WALL_T / 2, H, WALL_H);

  decorate(g, room, W, H, th);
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
  for (let n = W * H * 3; n--;) { const x = rnd() * c.width, y = rnd() * c.height; g.strokeStyle = th.tuft; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 3, y + 3); g.lineTo(x - 4, y - 3); g.moveTo(x, y + 3); g.lineTo(x, y - 5); g.moveTo(x + 3, y + 3); g.lineTo(x + 4, y - 3); g.stroke(); }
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
  for (const k of wet) { const [i, j] = k.split(',').map(Number); if (rnd() < 0.6) { g.beginPath(); g.arc(i * T + T * (0.3 + rnd() * 0.4), j * T + T * (0.3 + rnd() * 0.4), T * 0.12, 3.6, 5.8); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function seeded(n) { let x = n * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
// Lily pads on the ponds, reeds at their edges, toadstools and flowers on the grass. None of it gets in the way.
function decorate(g, room, W, H, th) {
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
  // toadstools and flowers, kept away from the middle and the doors
  const n = Math.round(W * H / 18);
  for (let k = 0; k < n; k++) {
    const x = (rnd() - 0.5) * (W - 0.8), z = (rnd() - 0.5) * (H - 0.8);
    if (Math.abs(x) < 1 || Math.abs(z) < 1 || wet.has(Math.round(x) + ',' + Math.round(z))) continue;
    if (rnd() < 0.35) {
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
export function makeHeart() {
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture('heart'), transparent: true }));
  spr.scale.setScalar(0.6); spr.position.y = 0.4; return spr;
}
export function makeTrapdoor() {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x241b2f })); hole.position.y = 0.02; g.add(hole);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffd23f, emissiveIntensity: 0.4 })); rim.position.y = 0.025; g.add(rim);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: arrowTexture(), transparent: true })); spr.scale.setScalar(0.6); spr.position.y = 1; g.add(spr); g.userData.spr = spr;
  return g;
}
