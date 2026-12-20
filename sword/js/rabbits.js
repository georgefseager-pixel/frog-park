// The rabbits Rae rescues: two Meshy models (models/bunny.glb, lop.glb; see art/STYLE.md), made plain white
// so they can be recoloured here. Only the white fur is tinted: the pink noses, ears and cheeks and the
// black eyes stay as they are. Also the cage they're kept in and the balloons they float home on.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { placesFor } from './frogs.js';

const MODELS = {};
const HEIGHT = 0.82;   // how tall a rabbit stands in the room
let loading = null;

async function load(kind) {
  const gltf = await new GLTFLoader().loadAsync(`models/${kind}.glb?v=${window.GAME_VERSION}`);
  let src = null; gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
  const geo = src.geometry.clone(); geo.computeBoundingBox();
  const bb = geo.boundingBox, k = HEIGHT / (bb.max.y - bb.min.y);
  geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); geo.scale(k, k, k);
  const img = src.material.map.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  MODELS[kind] = { geo, pixels: g.getImageData(0, 0, c.width, c.height), normalMap: src.material.normalMap, tex: new Map() };
}
// loads in the background; a rabbit asked for before then is made of plain shapes instead
export const rabbitsReady = () => !!(MODELS.bunny || MODELS.lop);
export const loadRabbits = () => loading || (loading = Promise.all(['bunny', 'lop'].map(k => load(k).catch(err => console.warn('rabbit', k, err)))));

// fur colours (white is multiplied by these) and names
export const COATS = [
  { id: 'white', tint: [1, 1, 1] }, { id: 'cream', tint: [1, 0.9, 0.74] }, { id: 'brown', tint: [0.6, 0.4, 0.26] },
  { id: 'grey', tint: [0.62, 0.64, 0.7] }, { id: 'black', tint: [0.24, 0.22, 0.25] }, { id: 'ginger', tint: [1, 0.62, 0.32] },
  { id: 'lilac', tint: [0.82, 0.74, 0.95] }, { id: 'honey', tint: [0.95, 0.78, 0.45] },
];
const NAMES = ['Biscuit', 'Pip', 'Mochi', 'Bramble', 'Clementine', 'Pudding', 'Juniper', 'Nutmeg', 'Hazel', 'Basil', 'Poppy', 'Turnip', 'Waffles', 'Pebble', 'Marshmallow', 'Dumpling', 'Fudge', 'Bluebell', 'Crumpet', 'Toffee', 'Sprout', 'Button', 'Parsnip', 'Willow'];
export function randomRabbit() {
  const pick = a => a[(Math.random() * a.length) | 0];
  return { kind: Math.random() < 0.5 ? 'bunny' : 'lop', coat: pick(COATS).id, name: pick(NAMES) };
}

// the model's texture with its white fur tinted (made once for each model and coat)
function coatTexture(M, coat) {
  if (M.tex.has(coat.id)) return M.tex.get(coat.id);
  const src = M.pixels, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d'), out = g.createImageData(src.width, src.height), d = src.data, o = out.data, [tr, tg, tb] = coat.tint;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = mx ? (mx - mn) / mx : 0;
    const k = (1 - smooth(0.1, 0.25, sat)) * smooth(110, 170, mx);   // pale, unsaturated: fur
    o[i] = r * (1 - k + k * tr); o[i + 1] = gg * (1 - k + k * tg); o[i + 2] = b * (1 - k + k * tb); o[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false;
  M.tex.set(coat.id, t);
  return t;
}

// A rabbit, standing on y = 0, facing +z. userData.body is what to bob about.
export function makeRabbit(r) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
  const coat = COATS.find(c => c.id === r.coat) || COATS[0], M = MODELS[r.kind] || MODELS.bunny || MODELS.lop;
  if (M) {
    const m = new THREE.Mesh(M.geo, new THREE.MeshStandardMaterial({ map: coatTexture(M, coat), normalMap: M.normalMap || null, roughness: 0.85 }));
    m.castShadow = true; body.add(m);
  } else {   // the models haven't loaded: a rabbit made of balls (swapped for the real one when it has)
    g.userData.stand = true;
    const fur = new THREE.MeshStandardMaterial({ color: new THREE.Color(...coat.tint), roughness: 0.9 }), pink = new THREE.MeshStandardMaterial({ color: 0xffb3c6 });
    const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; body.add(o); };
    ball(0.2, fur, 0, 0.18, -0.03, 1, 0.9, 1.1); ball(0.16, fur, 0, 0.4, 0.08);
    for (const sx of [-1, 1]) { ball(0.05, fur, sx * 0.07, 0.6, 0.06, 0.8, 2.6, 0.6); ball(0.03, pink, sx * 0.07, 0.6, 0.095, 0.6, 2, 0.3); ball(0.025, new THREE.MeshStandardMaterial({ color: 0x1d1414 }), sx * 0.06, 0.43, 0.22); }
    ball(0.025, pink, 0, 0.38, 0.24); ball(0.07, fur, 0, 0.16, -0.24);
  }
  return g;
}

// The cage: a round iron birdcage on a base. userData.lift (the bars and the top) flies off when the
// rabbit is freed; the base stays.
export function makeCage() {
  const g = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: 0x5b3f63, roughness: 0.45, metalness: 0.4 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc93d, emissive: 0xffa000, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.3 });
  const R = 0.72, H = 1.2;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.08, R + 0.12, 0.12, 28), iron); base.position.y = 0.06; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const straw = new THREE.Mesh(new THREE.CircleGeometry(R, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe9d9a8, roughness: 1 })); straw.position.y = 0.125; g.add(straw);
  const lift = new THREE.Group(); g.add(lift);
  const barG = new THREE.CylinderGeometry(0.022, 0.022, H, 6).translate(0, 0.12 + H / 2, 0);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = new THREE.Mesh(barG, iron); b.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); b.castShadow = true; lift.add(b); }
  const ring = (y, r = R, t = 0.03) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 36).rotateX(Math.PI / 2), iron); m.position.y = y; lift.add(m); };
  ring(0.26); ring(0.12 + H);
  // the top: arches crossing over (open, so the rabbit can be seen), a gold knob and hook
  for (let i = 0; i < 2; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 6, 24, Math.PI), iron); a.scale.y = 0.5; a.rotation.y = i * Math.PI / 2; a.position.y = 0.12 + H; lift.add(a); }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), gold); knob.position.y = 0.12 + H + R * 0.5 + 0.03; lift.add(knob);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 16), gold); hook.position.y = knob.position.y + 0.11; lift.add(hook);
  const lock = new THREE.Group(); lock.position.set(0, 0.6, R + 0.04); lift.add(lock);
  lock.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.06), gold));
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 12, Math.PI), gold); sh.position.y = 0.08; lock.add(sh);
  g.userData = { lift, lock, R };
  return g;
}

// three balloons on strings, for floating home on
export function makeBalloons() {
  const g = new THREE.Group();
  [[0xff7fb0, -0.22, 1.25], [0xffd84d, 0.2, 1.32], [0x7fc8ff, 0, 1.55]].forEach(([c, x, y]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, emissive: c, emissiveIntensity: 0.15 }));
    b.scale.y = 1.18; b.position.set(x, y, 0); b.castShadow = true; g.add(b);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.06, 6), b.material); knot.position.set(x, y - 0.25, 0); g.add(knot);
    const s = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y - 0.27, 0), new THREE.Vector3(x * 0.2, y * 0.25, 0.02), new THREE.Vector3(0, 0.5, 0.05)]), new THREE.LineBasicMaterial({ color: 0xffffff }));
    g.add(s);
  });
  return g;
}

// Willow, who keeps Willow's Lab: the lop rabbit in light grey, wearing a white lab coat painted onto her
// by where each texel sits on the model (front at +z, feet on y = 0, 0.82 tall): white body and sleeves,
// an open front, lapels, two pockets, a pink heart badge; grey paws, feet and head.
const C = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
let willowTex = null;
export const willowReady = () => !!MODELS.lop;
function willowTexture() {
  if (willowTex) return willowTex;
  const M = MODELS.lop, src = M.pixels, W = src.width, H = src.height, { P, N, hit } = placesFor(M.geo, W, H);
  const d = src.data, out = new Uint8ClampedArray(d), fur = [0.8, 0.81, 0.85], coat = C(0xfbfbf8), seam = C(0xc2c8d3);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // how far forward the body reaches at each height (to find the paws, held in front of her)
  let zMax = -9; for (let i = 0; i < W * H; i++) if (hit[i] && P[i * 3 + 1] > 0.2 && P[i * 3 + 1] < 0.36) zMax = Math.max(zMax, P[i * 3 + 2]);
  // her head: the round part above the shoulders (its widest point, and how far it reaches down)
  let top = 0; for (let i = 0; i < W * H; i++) if (hit[i]) top = Math.max(top, P[i * 3 + 1]);
  const headR = 0.23, head = [0, top - headR - 0.01, 0.02];
  const inHead = (x, y, z) => Math.hypot(x - head[0], (y - head[1]) * 1.05, z - head[2]) < headR + 0.035;
  for (let i = 0; i < W * H; i++) {
    const o = i * 4, r = d[o], g = d[o + 1], b = d[o + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
    const k = (1 - smooth(0.1, 0.25, sat)) * smooth(110, 170, mx);   // pale, unsaturated: fur
    let col = fur, cover = 0;
    if (hit[i] && sat < 0.2) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], ax = Math.abs(x), nz = N[i * 3 + 2];
      const feet = y < 0.17 && z > 0.04;                                 // her big round feet, out in front
      const body = y > 0.06 && y < 0.42 && ax < (y < 0.2 ? 0.36 : 0.24) && !feet && !inHead(x, y, z);   // below her head (a margin under the chin), not the ears
      const paw = z > zMax - 0.05 && y > 0.2 && y < 0.37;                // the paws held in front
      if (body && !paw) {
        col = coat; cover = 1;
        const front = nz > 0.25 && z > 0;
        const open = 0.4 - y, lap = open * 0.55;                       // the open V at the front, edged with lapels
        if (front && y > 0.25 && ax < lap) col = fur;
        else if (front && y > 0.25 && ax < lap + 0.012) col = seam;
        if (y < 0.075 || (feet === false && y < 0.19 && z > 0.02 && y > 0.17)) col = seam;   // the hem
        if (z > zMax - 0.075 && y > 0.2 && y < 0.37) col = seam;          // the cuffs, just behind the paws
      }
    }
    if (cover) { const sh = Math.min(1.04, Math.max(0.72, mx / 225)); for (let c = 0; c < 3; c++) out[o + c] = 255 * col[c] * sh; }   // the coat covers the fur completely (keeping its shading)
    else for (let c = 0; c < 3; c++) out[o + c] = d[o + c] * (1 - k + k * col[c]);
  }
  // bleed the edges of each painted patch outwards, so seams don't show lines of unpainted texture
  const done = hit.slice();
  for (let pass = 0; pass < 4; pass++) {
    const add = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (done[i]) continue;
      const nb = done[i - 1] ? i - 1 : done[i + 1] ? i + 1 : done[i - W] ? i - W : done[i + W] ? i + W : -1;
      if (nb >= 0) add.push(i, nb);
    }
    for (let q = 0; q < add.length; q += 2) { const i = add[q], j = add[q + 1]; for (let c = 0; c < 3; c++) out[i * 4 + c] = out[j * 4 + c]; done[i] = 1; }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(new ImageData(out, W, H), 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false;
  return willowTex = t;
}
// Willow, `tall` high, standing on y = 0, facing +z. userData.body is what to bob about.
export function makeWillow(tall = 1.15) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
  if (MODELS.lop) {
    const m = new THREE.Mesh(MODELS.lop.geo, new THREE.MeshStandardMaterial({ map: willowTexture(), normalMap: MODELS.lop.normalMap || null, roughness: 0.85 }));
    m.castShadow = true; m.scale.setScalar(tall / HEIGHT); body.add(m);
  }
  return g;
}
