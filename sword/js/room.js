// Builds what a room looks like: floor, walls, doors, toy blocks.
import * as THREE from 'three';

export const THEMES = [
  { name: 'The Garden', a: '#c9ecb4', b: '#bbe3a4', wall: 0xf6d7a7, trim: 0xe8b877, bg: 0x8fc79a, blocks: [0xff9aa2, 0xffdac1, 0xb5ead7, 0xc7ceea] },
  { name: 'Candy Corridor', a: '#ffd9ea', b: '#ffc9e0', wall: 0xc9a7f2, trim: 0xa57fe0, bg: 0xe79cc2, blocks: [0xfff1a8, 0xa8e6ff, 0xffb3c8, 0xb8f2c2] },
  { name: 'The Toy Box at Night', a: '#c9cdf5', b: '#b9bdec', wall: 0x6f79c9, trim: 0x4f58a8, bg: 0x4a4f8a, blocks: [0xffd166, 0xef8fb0, 0x8fd3ef, 0xa5e6a0] },
];
const DOOR_W = 1.5, WALL_H = 0.8, WALL_T = 0.8;
const texCache = {};
function checker(a, b) {
  const k = a + b; if (texCache[k]) return texCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  return texCache[k] = t;
}
export function emojiTexture(ch) {
  if (texCache[ch]) return texCache[ch];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return texCache[ch] = t;
}

export function buildRoom(room, W, H, floorNum) {
  const th = THEMES[(floorNum - 1) % THEMES.length];
  const g = new THREE.Group();
  const box = (w, h, d, color, x, y, z, shadow = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };

  const tex = checker(th.a, th.b).clone(); tex.needsUpdate = true; tex.repeat.set(W / 2, H / 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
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
  wall('n', true, -H / 2 - WALL_T / 2, W, WALL_H);
  wall('s', true, H / 2 + WALL_T / 2, W, WALL_H * 0.45);
  wall('w', false, -W / 2 - WALL_T / 2, H, WALL_H);
  wall('e', false, W / 2 + WALL_T / 2, H, WALL_H);

  room.blocks.forEach((b, i) => {
    const m = box(0.92, 0.7, 0.92, th.blocks[(i * 7 + room.gx * 3 + room.gy * 5 + 40) % th.blocks.length], b.x, 0.35, b.z);
    m.rotation.y = ((i * 37) % 7 - 3) * 0.02;
  });
  return { group: g, doors, theme: th };
}

export function makePedestal(icon) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.3, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
  base.position.y = 0.15; base.castShadow = true; g.add(base);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(icon), transparent: true }));
  spr.scale.setScalar(0.85); spr.position.y = 0.95; g.add(spr); g.userData.spr = spr;
  return g;
}
export function makeHeart() {
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('❤️'), transparent: true }));
  spr.scale.setScalar(0.55); spr.position.y = 0.4; return spr;
}
export function makeTrapdoor() {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x241b2f })); hole.position.y = 0.02; g.add(hole);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffd23f, emissiveIntensity: 0.4 })); rim.position.y = 0.025; g.add(rim);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('⬇️'), transparent: true })); spr.scale.setScalar(0.6); spr.position.y = 1; g.add(spr); g.userData.spr = spr;
  return g;
}
