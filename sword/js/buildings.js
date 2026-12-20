// The buildings on Rae's ship. The Juice Bar, Trinket Shop and Toy Workshop are Meshy models
// (models/bar.glb, trinket.glb, workshop.glb; see art/STYLE.md); the Notice Board and the Carrot Patch,
// and the roped-off plots where a building can go, are made here.
import * as THREE from 'three';
import { iconUrl } from './icons.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const MODELS = {};
const WIDTH = { bar: 2.5, trinket: 2.3, workshop: 2.4 };   // how wide each stands on deck
let loading = null;
export const loadBuildings = () => loading || (loading = Promise.all(Object.keys(WIDTH).map(id =>
  new GLTFLoader().loadAsync(`models/${id}.glb?v=${window.GAME_VERSION}`).then(gltf => {
    const m = gltf.scene; m.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(m), k = WIDTH[id] / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
    const g = new THREE.Group(); m.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.add(m); g.scale.setScalar(k);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.map) o.material.roughness = 0.85; } });
    MODELS[id] = g;
  }).catch(err => console.warn('building', id, err)))));
export const buildingsReady = () => Object.keys(MODELS).length > 0;

const M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });

// A shop, standing on y = 0, its front to +z. A little hut of plain shapes until the model has loaded.
export function makeBuilding(id) {
  const g = new THREE.Group();
  if (MODELS[id]) { g.add(MODELS[id].clone()); return g; }
  g.userData.stand = true;
  const col = { bar: [0xffe0c2, 0xff8fb0], trinket: [0xb58cff, 0xffd23f], workshop: [0xfff1d6, 0x6fb7ff] }[id] || [0xffffff, 0xff8fb0];
  const w = WIDTH[id] || 2.3;
  const box = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 1.1, 1.4), M(col[0])); box.position.y = 0.55; box.castShadow = true; g.add(box);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, 0.8, 4), M(col[1])); roof.rotation.y = Math.PI / 4; roof.position.y = 1.5; roof.castShadow = true; g.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), M(0x5a3a2e)); door.position.set(0, 0.36, 0.71); g.add(door);
  return g;
}

function planks(c1, c2) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(0, i * 16, 64, 16); }
  g.strokeStyle = 'rgba(90,50,30,.5)'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 16); g.lineTo(64, i * 16); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// The Notice Board: a wooden board on two legs with notes pinned to it. userData.bang: a "!" over it
// when there's a new blueprint to look at.
export function makeBoard() {
  const g = new THREE.Group(), wood = M(0x9a6438);
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), wood); leg.position.set(sx * 0.6, 0.65, 0); leg.castShadow = true; g.add(leg); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 0.1), [wood, wood, wood, wood, M(0xffffff, { map: planks('#c98a55', '#b97a48') }), wood]);
  board.position.y = 1.2; board.castShadow = true; g.add(board);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.32), M(0xff8fb0)); roof.position.set(0, 1.72, 0.04); roof.rotation.x = 0.15; roof.castShadow = true; g.add(roof);
  [[-0.45, 1.3, 0xffc2d6, 0.1], [0.05, 1.05, 0xfff1a8, -0.08], [0.45, 1.32, 0xbfe6ff, 0.06], [-0.2, 0.95, 0xd8f5c4, -0.12]].forEach(([x, y, c, r]) => {
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.3), M(c)); note.position.set(x, y, 0.056); note.rotation.z = r; g.add(note);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0xe8343a)); pin.position.set(x, y + 0.11, 0.07); g.add(pin);
  });
  const bang = makeSign('blueprint', 'New!'); bang.position.y = 2.35; bang.visible = false; g.add(bang);
  g.userData.bang = bang;
  return g;
}

// The Carrot Patch: a bed of soil in a wooden frame. setCarrots(n): that many carrots poking up.
export function makePatch(lv = 1) {   // bigger at each level: 3x3 carrots, then 5x3, then 6x4
  const g = new THREE.Group(), W = 1.9, D = 1.5, [cols, rows] = [null, [3, 3], [5, 3], [6, 4]][lv] || [3, 3];
  const frame = M(lv >= 3 ? 0xd9a441 : 0xb9773e);
  for (const [x, z, w, d] of [[0, -D / 2, W + 0.16, 0.12], [0, D / 2, W + 0.16, 0.12], [-W / 2, 0, 0.12, D], [W / 2, 0, 0.12, D]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), frame); b.position.set(x, 0.1, z); b.castShadow = true; g.add(b); }
  const soil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.14, D), M(0x6b4226, { roughness: 1 })); soil.position.y = 0.07; soil.receiveShadow = true; g.add(soil);
  const dz = rows > 1 ? (D - 0.6) / (rows - 1) : 0, dx = cols > 1 ? (W - 0.7) / (cols - 1) : 0, sc = cols > 3 ? 0.8 : 1;
  for (let i = 0; i < rows; i++) { const row = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.06, 0.16 * sc), M(0x5a361e)); row.position.set(0, 0.15, -D / 2 + 0.3 + i * dz); g.add(row); }
  const carrots = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = new THREE.Group(); c.position.set(-W / 2 + 0.35 + (i % cols) * dx, 0.15, -D / 2 + 0.3 + Math.floor(i / cols) * dz); c.scale.setScalar(sc);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 8).rotateX(Math.PI), M(0xff8a2a)); top.position.y = 0.04; c.add(top);
    for (let k = 0; k < 3; k++) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M(0x4cc35b)); leaf.scale.set(0.5, 1.8, 0.5); leaf.position.set(Math.sin(k * 2.1) * 0.05, 0.2, Math.cos(k * 2.1) * 0.05); leaf.rotation.z = Math.sin(k * 2.1) * 0.4; leaf.castShadow = true; c.add(leaf); }
    g.add(c); carrots.push(c);
  }
  g.userData.setCarrots = n => carrots.forEach((c, i) => { c.visible = i < n; });
  g.userData.carrots = carrots;
  g.userData.setCarrots(0);
  return g;
}

// gold stars floating over an upgraded building: one for each level past the first
export function makeStars(n) {
  const g = new THREE.Group(), sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.1 : 0.24; if (i) sh.lineTo(Math.sin(a) * r, Math.cos(a) * r); else sh.moveTo(Math.sin(a) * r, Math.cos(a) * r); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }).center();
  const gold = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa31a, emissiveIntensity: 0.35, metalness: 0.3, roughness: 0.35 });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, gold); m.position.x = (i - (n - 1) / 2) * 0.58; m.castShadow = true; g.add(m); }
  return g;
}

// A plot: where a building can go. Stakes at the corners with a rope between them, and a sign.
export function makePlot(w, d) {
  const g = new THREE.Group(), wood = M(0xb9773e), rope = M(0xfff1d6);
  const pts = [[-w, -d], [w, -d], [w, d], [-w, d]];
  pts.forEach(([x, z], i) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.4, 8), wood); s.position.set(x, 0.2, z); s.castShadow = true; g.add(s);
    const [x2, z2] = pts[(i + 1) % 4], len = Math.hypot(x2 - x, z2 - z);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 5), rope); r.position.set((x + x2) / 2, 0.32, (z + z2) / 2); r.rotation.set(Math.PI / 2, 0, 0); r.rotation.y = Math.atan2(x2 - x, z2 - z); r.rotation.order = 'YXZ'; g.add(r);
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, d * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false })); floor.position.y = 0.02; g.add(floor);
  g.userData.floor = floor;
  return g;
}

// A floating sign: a little picture and a word or two. set(icon, text) changes it.
export function makeSign(icon, text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 112;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(1.3, 0.57, 1); s.renderOrder = 3;
  let cur = null;
  const draw = () => {
    const g = c.getContext('2d'), [ic, tx] = cur, img = pic(ic);
    g.clearRect(0, 0, 256, 112);
    g.font = '900 44px system-ui, sans-serif';
    const tw = tx ? g.measureText(tx).width : 0, w = Math.min(248, 96 + (tx ? tw + 22 : 0)), x0 = (256 - w) / 2;
    g.fillStyle = '#fff6e8'; g.strokeStyle = '#5a3a2e'; g.lineWidth = 6;
    g.beginPath(); g.roundRect ? g.roundRect(x0, 8, w, 96, 44) : g.rect(x0, 8, w, 96); g.fill(); g.stroke();
    if (img.complete && img.naturalWidth) g.drawImage(img, x0 + 8, 14, 84, 84);
    if (tx) { g.fillStyle = '#5a3a2e'; g.textBaseline = 'middle'; g.fillText(tx, x0 + 96, 58, w - 104); }
    tex.needsUpdate = true;
  };
  s.userData.set = (ic, tx) => {
    if (cur && cur[0] === ic && cur[1] === tx) return;
    cur = [ic, tx]; draw();
    const img = pic(ic); if (!img.complete) img.addEventListener('load', () => { if (cur && cur[0] === ic) draw(); }, { once: true });
  };
  s.userData.set(icon, text);
  return s;
}
const pics = {};
const pic = id => pics[id] || (pics[id] = Object.assign(new Image(), { src: iconUrl(id) }));
