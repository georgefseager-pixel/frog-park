// Pip's shop: the market stall Pip keeps at the back of a shop room, the stands his wares sit on,
// and his top hat. All built in code.
// The stall is made in Pip's own frame: Pip at the origin, the wall behind him at z = -1.6, the room
// (and the wares, at z = +1.6) towards +z.
import * as THREE from 'three';
import { iconCanvas, iconUrl } from './icons.js';
import { BOSS_HEAD_TOP } from './bossfrog.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, n = 14) => new THREE.CylinderGeometry(rt, rb, h, n);

const PURPLE = 0xa47ef0, LILAC = 0xd9c8ff, CREAM = 0xfff6e8, GOLD = 0xffc93d, WOOD = 0x9a6438, WOOD2 = 0xc48a52, DARK = 0x5e3a22;
const gold = () => M(GOLD, { metalness: 0.55, roughness: 0.32 });
// a fixed shuffle of colours, so the shelves are stocked the same way every time
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const pick = a => a[(rnd() * a.length) | 0];

// planks, running out from the wall
function plankTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  const tones = ['#c9935a', '#bf8850', '#d29d63', '#c48c55'];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = tones[i % 4]; g.fillRect(i * 32, 0, 32, 256);
    g.fillStyle = 'rgba(90,50,20,0.55)'; g.fillRect(i * 32, 0, 2, 256);
    const cut = (i * 97) % 256; g.fillRect(i * 32, cut, 32, 2);
    g.fillStyle = 'rgba(80,45,20,0.7)'; for (const y of [cut + 8, cut - 8]) { g.beginPath(); g.arc(i * 32 + 8, (y + 256) % 256, 1.6, 0, 7); g.arc(i * 32 + 24, (y + 256) % 256, 1.6, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,230,190,0.18)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); const x = i * 32 + 6 + k * 9; g.moveTo(x, 0); g.bezierCurveTo(x + 3, 80, x - 3, 170, x + 1, 256); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
// a rug for the wares: purple, a gold border, little diamonds
function rugTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#8f66de'; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#ffc93d'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 108);
  g.strokeStyle = '#fff6e8'; g.lineWidth = 3; g.strokeRect(22, 22, 468, 84);
  g.fillStyle = '#c9b2ff';
  for (let x = 48; x < 480; x += 40) { g.beginPath(); g.moveTo(x, 64 - 14); g.lineTo(x + 12, 64); g.lineTo(x, 64 + 14); g.lineTo(x - 12, 64); g.fill(); }
  g.fillStyle = '#ffc93d'; for (let x = 68; x < 470; x += 40) { g.beginPath(); g.arc(x, 64, 3.5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// Pip's sign: a painted wooden board (or another colour: Willow's Lab has one too). A sprite, so it
// reads from any side of the room
export function signSprite(text = "Pip's Shop", pic = 'pip', o = {}) {
  const P = { edge: '#5e3a22', board: '#b97a45', line: 'rgba(94,58,34,0.35)', stud: '#ffc93d', ink: '#5e3a22', ...o };
  const c = document.createElement('canvas'); c.width = 512; c.height = 176; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = img => {
    g.clearRect(0, 0, 512, 176);
    g.fillStyle = P.edge; g.beginPath(); g.roundRect(6, 10, 500, 156, 30); g.fill();
    g.fillStyle = P.board; g.beginPath(); g.roundRect(16, 20, 480, 136, 22); g.fill();
    g.strokeStyle = P.line; g.lineWidth = 3; for (const y of [62, 108]) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
    g.fillStyle = P.stud; for (const [x, y] of [[34, 38], [478, 38], [34, 138], [478, 138]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    if (img) g.drawImage(img, 36, 28, 120, 120);
    g.font = '900 72px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.lineWidth = 12; g.strokeStyle = P.ink; g.strokeText(text, 320, 92, 320);
    g.fillStyle = '#fff6e8'; g.fillText(text, 320, 92, 320);
    tex.needsUpdate = true;
  };
  const ic = iconCanvas(pic);
  draw(ic);
  if (!ic) { const img = new Image(); img.onload = () => draw(img); img.src = iconUrl(pic); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(2.3, 2.3 * 176 / 512, 1);
  return s;
}

// little things for the shelves and the counter
function jar(col) {
  const g = new THREE.Group();
  add(g, cyl(0.085, 0.085, 0.2, 12), M(0xe8f6ff, { transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 0.1, 0, false);
  add(g, cyl(0.07, 0.07, 0.13, 12), M(col, { roughness: 0.5 }), 0, 0.075, 0, false);
  add(g, cyl(0.092, 0.092, 0.04, 12), M(pick([0xd62839, 0x3f7fe0, GOLD, 0x2bb5a5])), 0, 0.215, 0, false);
  return g;
}
function bottle(col) {
  const g = new THREE.Group();
  add(g, new THREE.SphereGeometry(0.08, 12, 10), M(col, { roughness: 0.15, emissive: col, emissiveIntensity: 0.25 }), 0, 0.08, 0, false);
  add(g, cyl(0.025, 0.03, 0.08, 8), M(col, { roughness: 0.15 }), 0, 0.18, 0, false);
  add(g, cyl(0.03, 0.025, 0.04, 8), M(0xc48a52), 0, 0.235, 0, false);
  return g;
}
function parcel(col) {
  const g = new THREE.Group(), w = 0.15 + rnd() * 0.06;
  add(g, box(w, w * 0.8, w), M(col), 0, w * 0.4, 0, false);
  add(g, box(w + 0.005, w * 0.8 + 0.005, 0.03), M(CREAM), 0, w * 0.4, 0, false);
  add(g, box(0.03, w * 0.8 + 0.006, w + 0.006), M(CREAM), 0, w * 0.4, 0, false);
  return g;
}
function carrot() {
  const g = new THREE.Group();
  const c = add(g, new THREE.ConeGeometry(0.045, 0.2, 8), M(0xff8a2a), 0, 0.045, 0, false); c.rotation.z = Math.PI / 2;
  for (const a of [-0.4, 0, 0.4]) { const l = add(g, new THREE.ConeGeometry(0.018, 0.09, 5), M(0x4caf50), -0.12, 0.05 + Math.abs(a) * 0.02, a * 0.05, false); l.rotation.z = Math.PI / 2 + a; }
  return g;
}
function coins(n) {
  const g = new THREE.Group(), m = gold();
  for (let i = 0; i < n; i++) add(g, cyl(0.06, 0.06, 0.022, 14), m, (rnd() - 0.5) * 0.012, 0.011 + i * 0.024, (rnd() - 0.5) * 0.012, false);
  return g;
}
function bell() {
  const g = new THREE.Group(), m = gold();
  add(g, cyl(0.08, 0.08, 0.02, 16), M(DARK), 0, 0.01, 0, false);
  add(g, new THREE.SphereGeometry(0.065, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.02, 0, false);
  add(g, new THREE.SphereGeometry(0.016, 8, 6), m, 0, 0.095, 0, false);
  return g;
}
function lantern() {
  const g = new THREE.Group(), frame = M(DARK, { roughness: 0.5 });
  add(g, new THREE.ConeGeometry(0.11, 0.08, 4), frame, 0, 0.09, 0, false).rotation.y = Math.PI / 4;
  add(g, box(0.13, 0.16, 0.13), M(0xffe39a, { emissive: 0xffc04a, emissiveIntensity: 1.1, transparent: true, opacity: 0.92 }), 0, -0.04, 0, false);
  add(g, box(0.15, 0.02, 0.15), frame, 0, -0.13, 0, false);
  add(g, new THREE.TorusGeometry(0.025, 0.007, 5, 10), frame, 0, 0.15, 0, false);
  return g;
}
function barrel() {
  const g = new THREE.Group(), pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.27 + Math.sin(t * Math.PI) * 0.05, t * 0.62)); }
  add(g, new THREE.LatheGeometry(pts, 16), M(0xa8703f));
  for (const y of [0.1, 0.52]) add(g, new THREE.TorusGeometry(0.3, 0.014, 5, 20).rotateX(Math.PI / 2), M(0x5a5560, { metalness: 0.4 }), 0, y, 0, false);
  add(g, cyl(0.27, 0.27, 0.02, 16), M(0x6e4424), 0, 0.6, 0, false);
  for (let i = 0; i < 6; i++) { const c = carrot(); c.rotation.set(0, i * 1.05, -1.1 + rnd() * 0.4); c.position.set(Math.cos(i * 1.05) * 0.12, 0.62, Math.sin(i * 1.05) * 0.12); g.add(c); }
  return g;
}
function crate(s = 0.5) {
  const g = new THREE.Group(), slat = M(0xd9b07a), dark = M(0xa77c48);
  add(g, box(s, s, s), M(0xc89a62), 0, s / 2, 0);
  for (const y of [0.04, s - 0.04]) for (const z of [-1, 1]) add(g, box(s + 0.02, 0.06, 0.03), slat, 0, y, z * s / 2, false);
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(0.05, s + 0.01, 0.05), dark, x * (s / 2 - 0.01), s / 2, z * (s / 2 - 0.01), false);
  return g;
}
function sack() {
  const g = new THREE.Group(), cloth = M(0xd8c39a, { roughness: 1 });
  add(g, new THREE.SphereGeometry(0.26, 16, 12), cloth, 0, 0.22, 0).scale.set(1, 0.95, 0.9);
  add(g, cyl(0.07, 0.12, 0.12, 12), cloth, 0, 0.46, 0, false);
  add(g, new THREE.TorusGeometry(0.075, 0.018, 6, 12).rotateX(Math.PI / 2), M(0xa47ef0), 0, 0.44, 0, false);
  const c = add(g, cyl(0.09, 0.09, 0.01, 16), gold(), 0, 0.26, 0.235, false); c.rotation.x = Math.PI / 2;   // a coin painted on
  for (let i = 0; i < 4; i++) { const k = coins(1); k.position.set(Math.cos(i * 1.6) * 0.32, 0, Math.sin(i * 1.6) * 0.25 + 0.12); k.rotation.z = (rnd() - 0.5) * 0.3; g.add(k); }
  return g;
}
// bunting: a string of little flags hanging between two points
function bunting(a, b, sag) {
  const g = new THREE.Group(), cols = [PURPLE, GOLD, 0xff8fc7, CREAM];
  const at = t => new THREE.Vector3().lerpVectors(a, b, t).add(new THREE.Vector3(0, -Math.sin(t * Math.PI) * sag, 0));
  const pts = []; for (let i = 0; i <= 16; i++) pts.push(at(i / 16));
  add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 4), M(CREAM), 0, 0, 0, false);
  const tri = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.07, 0, 0, 0.07, 0, 0, 0, -0.15, 0], 3)); tri.computeVertexNormals();
  const n = 9, dir = new THREE.Vector3().subVectors(b, a).normalize();
  for (let i = 1; i < n; i++) {
    const f = new THREE.Mesh(tri, M(cols[i % cols.length], { side: THREE.DoubleSide, roughness: 0.9 })); f.position.copy(at(i / n));
    f.rotation.y = Math.atan2(-dir.z, dir.x); g.add(f);
  }
  return g;
}

// The stall. awning: a striped awning over Pip (only with the wall behind him to the north: against a side
// wall, seen from above, it would hide him). half: how far it may reach along the wall either side of him.
// userData.solids: what Rae bumps into, in this frame ({x, z, r} circles, {x, z, hw, hd} boxes).
export function makeStall({ awning, half = 3 }) {
  const g = new THREE.Group(), solids = [];
  const wood = M(WOOD), wood2 = M(WOOD2), dark = M(DARK), purple = M(PURPLE), cream = M(CREAM, { roughness: 0.9 });
  const PW = Math.min(3.1, half - 0.25);
  // the boards: from the wall to just past the wares
  const tex = plankTexture(); tex.repeat.set(PW * 2 / 2, 4.3 / 2);
  const floor = add(g, box(PW * 2, 0.03, 4.3), [M(0xb57f48), M(0xb57f48), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), M(0xb57f48), M(0x8a5a30), M(0x8a5a30)], 0, 0.015, 0.55, false);
  floor.material.forEach(m => { m.roughness = 0.85; });
  const rug = add(g, new THREE.PlaneGeometry(Math.min(5.4, PW * 2 - 0.4), 1.25).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }), 0, 0.034, 1.62, false);
  rug.castShadow = false;

  // the counter, between Pip and his wares
  {
    const c = new THREE.Group(); c.position.z = 0.72; g.add(c);
    add(c, box(3.0, 0.56, 0.46), wood, 0, 0.28, 0);
    add(c, box(3.16, 0.07, 0.6), wood2, 0, 0.595, 0);
    add(c, box(2.86, 0.4, 0.02), purple, 0, 0.29, 0.235, false);   // the front panel
    for (const y of [0.1, 0.48]) add(c, box(2.9, 0.035, 0.03), gold(), 0, y, 0.245, false);
    for (let i = 0; i < 6; i++) { const d = add(c, new THREE.CircleGeometry(0.06, 4), M(GOLD, { metalness: 0.5, roughness: 0.35 }), -1.2 + i * 0.48, 0.29, 0.247, false); d.castShadow = false; }
    for (const x of [-1.5, 1.5]) add(c, box(0.08, 0.56, 0.5), dark, x, 0.28, 0);
    const top = 0.63;
    const b = bell(); b.position.set(-1.05, top, 0.05); c.add(b);
    const j = jar(0xff5fa8); j.position.set(1.15, top, -0.02); c.add(j);
    const j2 = jar(0x7fd8e8); j2.position.set(0.92, top, 0.1); j2.scale.setScalar(0.8); c.add(j2);
    const k = coins(5); k.position.set(-0.7, top, 0.08); c.add(k);
    const k2 = coins(3); k2.position.set(-0.56, top, -0.04); c.add(k2);
    solids.push({ x: 0, z: 0.72, hw: 1.58, hd: 0.3 });
  }
  // shelves behind him, full of stock
  {
    const s = new THREE.Group(); s.position.z = -1.32; g.add(s);
    const W = 2.7, H = 1.85, D = 0.32;
    add(s, box(W, H, 0.04), M(0x7a4a2a), 0, H / 2, -D / 2);
    for (const x of [-W / 2, W / 2]) add(s, box(0.08, H, D), wood, x, H / 2, 0);
    add(s, box(W + 0.16, 0.08, D + 0.06), wood2, 0, H + 0.04, 0);
    const COLS = [0xff5fa8, 0x7fd8e8, 0xffe066, 0x8be07a, 0xb9a3ff, 0xff9a3c, 0xff5252];
    [0.06, 0.62, 1.18].forEach((y, row) => {
      add(s, box(W - 0.08, 0.04, D), wood2, 0, y, 0);
      for (let x = -W / 2 + 0.22; x < W / 2 - 0.15; x += 0.27 + rnd() * 0.08) {
        const r = rnd(), o = row === 0 && r < 0.3 ? carrot() : r < 0.35 ? jar(pick(COLS)) : r < 0.7 ? bottle(pick(COLS)) : parcel(pick(COLS));
        o.position.set(x, y + 0.02, (rnd() - 0.5) * 0.06); o.rotation.y = (rnd() - 0.5) * 0.6; s.add(o);
      }
    });
    solids.push({ x: 0, z: -1.32, hw: W / 2 + 0.05, hd: D / 2 + 0.05 });
    const sign = signSprite(); sign.position.set(0, awning ? 3.2 : H + 0.55, awning ? -0.95 : -1.1); g.add(sign);
  }
  // posts at the back corners, with a lantern each; an awning between them, or bunting
  const PX = 1.75, TOP = awning ? 2.75 : 2.35;
  for (const x of [-PX, PX]) {
    add(g, cyl(0.07, 0.08, TOP, 8), wood, x, TOP / 2, -1.45);
    const l = lantern(); l.position.set(x + Math.sign(x) * 0.02, 1.95, -1.27); g.add(l);
    add(g, box(0.04, 0.04, 0.2), dark, x, 2.12, -1.36, false);
    solids.push({ x, z: -1.45, r: 0.12 });
  }
  if (awning) {
    const n = 9, w = (PX * 2 + 0.3) / n, white = cream;
    for (const x of [-PX, PX]) add(g, cyl(0.06, 0.07, 2.45, 8), wood, x, 2.45 / 2, -0.3);
    for (let i = 0; i < n; i++) {
      const x = -PX - 0.15 + (i + 0.5) * w;
      const st = add(g, box(w, 0.05, 1.35), i % 2 ? white : purple, x, 2.62, -0.92); st.rotation.x = 0.22;
      add(g, new THREE.CircleGeometry(w / 2, 12, Math.PI, Math.PI), M(i % 2 ? CREAM : PURPLE, { side: THREE.DoubleSide, roughness: 0.9 }), x, 2.48, -0.27, false);   // scalloped edge
    }
    g.add(bunting(new THREE.Vector3(-PX, 2.4, -0.24), new THREE.Vector3(PX, 2.4, -0.24), 0.12));
  } else {
    g.add(bunting(new THREE.Vector3(-PX, TOP - 0.05, -1.45), new THREE.Vector3(PX, TOP - 0.05, -1.45), 0.25));
  }
  // stock that wouldn't fit on the shelves
  const b = barrel(); b.position.set(-2.35, 0, -0.85); g.add(b); solids.push({ x: -2.35, z: -0.85, r: 0.33 });
  const c1 = crate(0.5); c1.position.set(2.35, 0, -1.05); c1.rotation.y = 0.15; g.add(c1);
  const c2 = crate(0.38); c2.position.set(2.32, 0.5, -1.08); c2.rotation.y = -0.25; g.add(c2);
  const pc = parcel(0xff8fc7); pc.position.set(2.3, 0.88, -1.08); g.add(pc);
  solids.push({ x: 2.35, z: -1.05, hw: 0.32, hd: 0.32 });
  const sk = sack(); sk.position.set(2.45, 0, -0.05); sk.rotation.y = -0.5; g.add(sk); solids.push({ x: 2.45, z: -0.05, r: 0.3 });
  g.userData.solids = solids;
  return g;
}

// what a ware stands on: a little table with a purple cloth and gold trim. Returns {g, top}
export function makeStand() {
  const g = new THREE.Group(), cloth = M(PURPLE, { roughness: 0.9 }), trim = gold();
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(0.07, 0.36, 0.07), M(DARK), x * 0.27, 0.18, z * 0.27);
  add(g, box(0.7, 0.05, 0.7), M(WOOD2), 0, 0.37, 0);
  add(g, box(0.76, 0.04, 0.76), cloth, 0, 0.41, 0);
  for (let i = 0; i < 4; i++) {   // the cloth hangs down each side, a gold hem along the bottom
    const a = i * Math.PI / 2, s = new THREE.Group(); s.rotation.y = a; g.add(s);
    add(s, box(0.76, 0.2, 0.02), cloth, 0, 0.32, 0.38, false);
    add(s, box(0.78, 0.03, 0.025), trim, 0, 0.225, 0.385, false);
  }
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.y = 0.435; g.add(glow); g.userData.glow = glow;
  return { g, top: 0.43 };
}

// Pip's top hat, with a gold band and a little carrot stuck in it
export function dressPip(frog) {
  const g = new THREE.Group(), felt = M(0x4b2e83, { roughness: 0.85 });
  g.position.set(0.02, BOSS_HEAD_TOP - 0.06, -0.02); g.rotation.set(-0.12, 0, -0.18); frog.head.add(g);
  add(g, cyl(0.2, 0.2, 0.025, 24), felt, 0, 0.012, 0);
  add(g, cyl(0.125, 0.135, 0.26, 24), felt, 0, 0.15, 0);
  add(g, cyl(0.138, 0.138, 0.05, 24), M(GOLD, { metalness: 0.5, roughness: 0.35 }), 0, 0.05, 0);
  const c = carrot(); c.scale.setScalar(0.8); c.rotation.set(0, Math.PI / 2, -1.1); c.position.set(0.12, 0.1, 0.06); g.add(c);
  return g;
}
