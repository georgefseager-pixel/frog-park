// Willow's Lab: a room that sometimes stands in for Pip's shop. Willow (js/rabbits.js) keeps a lab bench
// at the back, and sells love pills: little capsules, half white and half a colour, with a happy face
// (heart eyes, a smile). All built in code.
// Made in Willow's own frame, like Pip's stall: Willow at the origin, the wall behind her at z = -1.6,
// the room (and the pills, at z = +1.6) towards +z.
import * as THREE from 'three';
import { signSprite } from './pipshop.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n);

// the love pills' colours (the other half is white): their names match the icons (ui/pill-<name>.png)
export const PILLS = { pink: 0xff7fae, blue: 0x6fb6ff, yellow: 0xffd84a, green: 0x8fdc6a, purple: 0xb58cff, orange: 0xff9a3c };
const WHITE = 0xfbf8f2, MINT = 0x9fe3d3, MINTD = 0x5fb8a6, PINK = 0xff8fb8;

// the pills' faces: two red heart eyes and a smile, drawn once onto a strip that wraps the front
let faceTex = null;
function face() {
  if (faceTex) return faceTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  const heart = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); g.fill(); };
  g.fillStyle = '#e8283c'; heart(98, 50, 17); heart(158, 50, 17);
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(92, 42, 4, 0, 7); g.arc(152, 42, 4, 0, 7); g.fill();
  g.strokeStyle = '#4a2a2a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(128, 74, 18, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.fillStyle = 'rgba(255,120,150,0.45)'; g.beginPath(); g.ellipse(70, 82, 13, 8, 0, 0, 7); g.ellipse(186, 82, 13, 8, 0, 0, 7); g.fill();
  faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4;
  return faceTex;
}
// A love pill standing on its end, `h` tall: white below, its colour above, its face across the middle.
// Facing +z. userData.body is what to bob and wobble.
export function makePill(colour, h = 0.5) {
  const g = new THREE.Group(), lean = new THREE.Group(), body = new THREE.Group(); g.add(lean); lean.add(body); g.userData.body = body;
  lean.rotation.x = -0.6; lean.position.z = -h * 0.15;   // leaning back, so its face looks up at the camera
  const r = h * 0.27, L = h - 2 * r, col = PILLS[colour] ?? colour;
  const shiny = c => M(c, { roughness: 0.28, metalness: 0.02 });
  const white = shiny(WHITE), top = shiny(col);
  add(body, cyl(r, r, L / 2, 20), white, 0, r + L / 4);
  add(body, new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white, 0, r);
  add(body, cyl(r, r, L / 2, 20), top, 0, r + L * 0.75);
  add(body, new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), top, 0, r + L);
  // the face: a band round the front, just proud of the pill
  const f = add(body, new THREE.CylinderGeometry(r * 1.015, r * 1.015, h * 0.5, 24, 1, true, -1.1, 2.2), new THREE.MeshStandardMaterial({ map: face(), transparent: true, roughness: 0.4, depthWrite: false }), 0, h * 0.5, 0, false);
  f.renderOrder = 2;
  return g;
}

// what a pill stands on in the lab: a little white pedestal with a mint top and a pink cushion
export function makeLabStand() {
  const g = new THREE.Group();
  add(g, cyl(0.22, 0.27, 0.36, 20), M(WHITE, { roughness: 0.5 }), 0, 0.18, 0);
  add(g, cyl(0.29, 0.29, 0.05, 24), M(MINT, { roughness: 0.45 }), 0, 0.385, 0);
  add(g, cyl(0.29, 0.29, 0.025, 24), M(MINTD), 0, 0.02, 0);
  const cushion = add(g, new THREE.SphereGeometry(0.2, 18, 10), M(PINK, { roughness: 0.9 }), 0, 0.42, 0); cushion.scale.y = 0.28;
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb3d1, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.y = 0.475; g.add(glow); g.userData.glow = glow;
  return { g, top: 0.47 };
}

// ---- glassware
const glass = () => new THREE.MeshStandardMaterial({ color: 0xeaf8ff, transparent: true, opacity: 0.35, roughness: 0.08, depthWrite: false });
const liquid = c => M(c, { roughness: 0.2, emissive: c, emissiveIntensity: 0.35 });
function flask(c, s = 1) {   // round-bottomed, with a neck
  const g = new THREE.Group();
  add(g, new THREE.SphereGeometry(0.12 * s, 16, 12), glass(), 0, 0.12 * s, 0, false);
  const l = add(g, new THREE.SphereGeometry(0.105 * s, 16, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), liquid(c), 0, 0.12 * s, 0, false); void l;
  add(g, cyl(0.035 * s, 0.04 * s, 0.14 * s, 10), glass(), 0, 0.29 * s, 0, false);
  return g;
}
function beaker(c, s = 1) {
  const g = new THREE.Group();
  add(g, cyl(0.075 * s, 0.07 * s, 0.2 * s, 14), glass(), 0, 0.1 * s, 0, false);
  add(g, cyl(0.066 * s, 0.064 * s, 0.12 * s, 14), liquid(c), 0, 0.062 * s, 0, false);
  return g;
}
function tubes(cols) {   // a rack of test tubes
  const g = new THREE.Group(), wood = M(0xc48a52);
  add(g, box(0.34, 0.03, 0.1), wood, 0, 0.02, 0); add(g, box(0.34, 0.03, 0.1), wood, 0, 0.16, 0);
  for (const x of [-0.16, 0.16]) add(g, box(0.02, 0.17, 0.1), wood, x, 0.09, 0);
  cols.forEach((c, i) => { const x = -0.1 + i * 0.1; add(g, cyl(0.026, 0.026, 0.22, 10), glass(), x, 0.13, 0, false); add(g, cyl(0.022, 0.022, 0.12, 10), liquid(c), x, 0.08, 0, false); });
  return g;
}
function bottleBox(c) {   // a box of pills, with a heart on it
  const g = new THREE.Group();
  add(g, box(0.18, 0.13, 0.12), M(WHITE), 0, 0.065, 0);
  add(g, box(0.185, 0.04, 0.125), M(c), 0, 0.11, 0, false);
  const h = add(g, new THREE.CircleGeometry(0.025, 12), M(0xe8283c), 0, 0.055, 0.061, false); h.castShadow = false;
  return g;
}
// floor tiles: white and mint
function tileTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#d7f3ec' : '#fbfbf6'; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = 'rgba(95,184,166,0.35)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

// The lab: a tiled floor, a bench between Willow and her pills, shelves of glassware behind her, two big
// bubbling tanks, and her sign. userData: solids (what Rae can't walk through), bubbles (to animate:
// tick(dt)).
export function makeLab({ half = 3 }) {
  const g = new THREE.Group(), solids = [], bubbles = [];
  const PW = Math.min(3.1, half - 0.25);
  const tex = tileTexture(); tex.repeat.set(PW, 2.15);
  add(g, box(PW * 2, 0.03, 4.3), [M(MINT), M(MINT), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), M(MINT), M(MINTD), M(MINTD)], 0, 0.015, 0.55, false);
  // the bench
  {
    const c = new THREE.Group(); c.position.z = 0.72; g.add(c);
    add(c, box(3.0, 0.56, 0.46), M(WHITE, { roughness: 0.5 }), 0, 0.28, 0);
    add(c, box(3.14, 0.06, 0.58), M(MINTD, { roughness: 0.4 }), 0, 0.59, 0);
    for (const x of [-0.75, 0.75]) { add(c, box(1.3, 0.4, 0.02), M(MINT), x, 0.3, 0.235, false); add(c, box(0.14, 0.03, 0.03), M(0xc9ced6, { metalness: 0.5, roughness: 0.3 }), x, 0.42, 0.25, false); }
    const top = 0.62;
    const f = flask(0xff7fae, 1.2); f.position.set(-1.05, top, 0); c.add(f);
    bubbles.push({ x: -1.05, y: top + 0.42, z: 0.72, c: 0xff7fae, parent: g });
    const b = beaker(0x6fb6ff); b.position.set(-0.7, top, 0.08); c.add(b);
    const t = tubes([0xff7fae, 0xffd84a, 0x8fdc6a]); t.position.set(0.85, top, 0); c.add(t);
    const bx = bottleBox(PINK); bx.position.set(1.2, top, 0.05); bx.rotation.y = -0.3; c.add(bx);
    solids.push({ x: 0, z: 0.72, hw: 1.56, hd: 0.3 });
  }
  // shelves behind her
  {
    const s = new THREE.Group(); s.position.z = -1.32; g.add(s);
    const W = 2.7, H = 1.85, D = 0.32, wood = M(WHITE, { roughness: 0.5 });
    add(s, box(W, H, 0.04), M(0xd7f3ec), 0, H / 2, -D / 2);
    for (const x of [-W / 2, W / 2]) add(s, box(0.08, H, D), wood, x, H / 2, 0);
    add(s, box(W + 0.16, 0.08, D + 0.06), M(MINTD), 0, H + 0.04, 0);
    const COLS = Object.values(PILLS);
    let k = 0;
    [0.06, 0.62, 1.18].forEach(y => {
      add(s, box(W - 0.08, 0.04, D), wood, 0, y, 0);
      for (let x = -W / 2 + 0.24; x < W / 2 - 0.15; x += 0.32) {
        const c = COLS[k++ % COLS.length], o = k % 4 === 0 ? flask(c, 0.8) : k % 4 === 1 ? beaker(c, 0.9) : k % 4 === 2 ? bottleBox(c) : tubes([c, COLS[(k + 2) % COLS.length], COLS[(k + 4) % COLS.length]]);
        if (k % 4 === 3) o.scale.setScalar(0.8);
        o.position.set(x, y + 0.02, 0); s.add(o);
      }
    });
    solids.push({ x: 0, z: -1.32, hw: W / 2 + 0.05, hd: D / 2 + 0.05 });
    const sign = signSprite("Willow's Lab", 'willow', { edge: '#2f6f64', board: '#7fd3c1', line: 'rgba(47,111,100,0.35)', stud: '#fbfbf6', ink: '#2f6f64' });
    sign.position.set(0, H + 0.55, -1.1); g.add(sign);
  }
  // two tall tanks of bubbling potion at the back corners
  for (const [x, c] of [[-2.2, 0xff7fae], [2.2, 0x6fb6ff]]) {
    const t = new THREE.Group(); t.position.set(x, 0, -1.05); g.add(t);
    add(t, cyl(0.3, 0.32, 0.14, 20), M(0xc9ced6, { metalness: 0.4, roughness: 0.35 }), 0, 0.07, 0);
    add(t, cyl(0.27, 0.27, 1.5, 20), glass(), 0, 0.89, 0, false);
    add(t, cyl(0.25, 0.25, 1.2, 20), liquid(c), 0, 0.74, 0, false);
    add(t, cyl(0.3, 0.3, 0.1, 20), M(0xc9ced6, { metalness: 0.4, roughness: 0.35 }), 0, 1.69, 0);
    bubbles.push({ x, y: 0.2, z: -1.05, c, top: 1.3, tank: true, parent: g });
    solids.push({ x, z: -1.05, r: 0.34 });
  }
  // bubbles: little spheres rising and popping
  const bub = [], bg = new THREE.SphereGeometry(1, 8, 6);
  for (const b of bubbles) for (let i = 0; i < (b.tank ? 6 : 3); i++) {
    const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: b.tank ? 0xffffff : b.c, transparent: true, opacity: 0.7 }));
    g.add(m); bub.push({ m, b, t: Math.random() * 2, s: b.tank ? 0.035 : 0.03, dx: (Math.random() - 0.5) * (b.tank ? 0.3 : 0.06), dz: (Math.random() - 0.5) * (b.tank ? 0.3 : 0.06) });
  }
  g.userData.solids = solids;
  g.userData.tick = dt => {
    for (const o of bub) {
      o.t += dt * (o.b.tank ? 0.5 : 0.7); if (o.t > 1) { o.t -= 1; }
      const rise = o.b.tank ? (o.b.top - o.b.y) : 0.35;
      o.m.position.set(o.b.x + o.dx + Math.sin(o.t * 9) * 0.02, o.b.y + o.t * rise, o.b.z + o.dz);
      o.m.scale.setScalar(o.s * (o.b.tank ? 1 : 0.6 + o.t)); o.m.material.opacity = 0.75 * (1 - o.t * o.t);
    }
  };
  return g;
}
