// Proper heads: a jaw, hair in locks, and a face drawn the way the portraits are.
import * as THREE from 'three';
import { ball } from './kit.js'; import { eye, brow } from '../ui/portraits.js'; import { toon } from './shade.js';

// the shape of a head: round above, narrowing to a chin. Middle of the skull is the origin.
const shape = (x, y, z) => { const t = Math.max(0, -y / 0.17); return [x * (0.97 - 0.36 * t ** 1.7), y * (y < 0 ? 1.06 : 1.02), z * (0.97 - 0.16 * t * t) + 0.022 * t]; };
const bend = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shape(p.getX(i), p.getY(i), p.getZ(i))); return g; };
export const skull = (() => { let g; return () => { if (!g) { g = bend(new THREE.SphereGeometry(0.165, 24, 18)); g.computeVertexNormals(); g = g.toNonIndexed(); } return g; }; })();
// the front of it, for the face to sit on
const mask = (() => { let g; return () => { if (g) return g; const s = new THREE.SphereGeometry(0.1665, 28, 22, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.74), p = s.attributes.position, uv = s.attributes.uv; bend(s); s.computeVertexNormals(); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.36 + 0.5, p.getY(i) / 0.4 + 0.5); s.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(p.count).fill(0.2), 1)); return g = s; }; })();

// one lock of hair: a cone, flattened. Hangs from its root and leans.
export const lock = (() => { const m = new Map(); return (r, h) => { const k = r + ',' + h; if (!m.has(k)) { const g = new THREE.ConeGeometry(r, h, 7, 1).toNonIndexed(); g.rotateX(Math.PI); g.translate(0, -h / 2, 0); g.scale(1, 1, 0.42); g.computeVertexNormals(); m.set(k, g); } return m.get(k); }; })();
// round the forehead: a angle from the front, y height, then size, lean and colour
export const fringe = (a, list, y0 = 0.1) => { for (const [an, y, r, h, lean, c, out = 0.158] of list) a('head', lock(r, h), c, { p: [Math.sin(an) * out, y0 + y, Math.cos(an) * out * 0.97], r: [-0.16, an, lean], shade: 0.05 }); };

const W = 512, H = 569, FACES = {
  rabbit: { iris: ['#7d1f35', '#ee5268'], lash: '#2a1a28', liner: true, brow: '#4b322d', line: '#9c5552', lip: '#c2555c', tilt: 9, open: 1.08, extra: '<path d="M249 238 l13 13" stroke="#c98078" stroke-width="3.4" stroke-linecap="round"/>' },
  frog: { iris: ['#235c24', '#86d850'], lash: '#3a2620', brow: '#7a5230', line: '#a4604f', lip: '#b5685c', tilt: 2, open: 0.74 },
  civ: { iris: ['#3a2f3c', '#7a6470'], lash: '#2a2028', brow: '#3a2a2a', line: '#8a5548', lip: '#9c5a52', tilt: -7, open: 1.05 },
};
const LOOKS = { calm: { open: 1, tilt: 0 }, aim: { open: 0.72, tilt: 4, wink: 0.42 }, shout: { open: 1.08, tilt: 7, mouth: 'shout' }, hurt: { open: 0.55, tilt: 7, wink: 0.12, mouth: 'grit' } };
const MOUTH = {
  calm: f => `<path d="M185 270 Q200 ${f.tilt > 5 ? 264 : 274} 216 ${f.tilt > 5 ? 271 : 266}" stroke="${f.line}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M193 280 Q201 283 209 280" stroke="${f.line}" stroke-width="2.4" opacity=".5" fill="none" stroke-linecap="round"/>`,
  shout: f => `<path d="M179 262 Q200 252 222 262 Q224 290 201 293 Q178 290 179 262Z" fill="#4a1420" stroke="${f.line}" stroke-width="3"/><path d="M182 263 Q200 255 219 263 L217 269 Q200 263 184 269Z" fill="#fff"/><path d="M189 287 Q201 276 213 287 Q202 294 189 287Z" fill="#d8606a"/>`,
  grit: f => `<path d="M181 265 Q200 259 221 265 L218 277 Q200 282 184 277Z" fill="#fff" stroke="${f.line}" stroke-width="3.4"/><path d="M182 271 Q200 272 220 271 M193 262 V280 M206 262 V280" stroke="${f.line}" stroke-width="1.8"/>`,
};
const paint = (kind, look) => { const f = FACES[kind], l = LOOKS[look], e = { ...f, look: 0, tilt: -f.tilt * 0.35 }, w = kind === 'rabbit' ? 31 : 28, id = `${kind}${look}`, y = kind === 'rabbit' ? 214 : 209, t = f.tilt + l.tilt; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="110 109 180 200">${eye(id + 'a', 162, y, w, -1, { ...e, open: f.open * l.open })}${eye(id + 'b', 238, y, w, 1, { ...e, open: f.open * (l.wink || l.open) })}${brow(160, y - 33 + t * 0.4, 28, -1, t, f.brow, 9)}${brow(240, y - 33 + t * 0.4, 28, 1, t, f.brow, 9)}<path d="M201 226 L197 243 Q201 247 206 244" stroke="${f.line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${MOUTH[l.mouth || 'calm'](f)}${f.extra || ''}</svg>`; };
const made = new Map();
function drawn(kind, look) {
  const k = kind + look; if (made.has(k)) return made.get(k); const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; made.set(k, t);
  const i = new Image(); t.done = new Promise(ok => { i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, W, H); t.needsUpdate = true; ok(); }; i.onerror = ok; }); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(paint(kind, look)); return t;
}
export const looks = () => Promise.all(Object.keys(FACES).flatMap(k => Object.keys(LOOKS).map(l => drawn(k, l).done)));
// puts a face on a head and returns the switch that changes its expression
export function faceOn(bone, kind) {
  const m = toon({ map: drawn(kind, 'calm'), transparent: true, noDark: true }); m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; const f = new THREE.Mesh(mask(), m); f.position.y = 0.1; f.renderOrder = 2; bone.add(f); let now = 'calm';
  const set = l => { if (l !== now) { now = l; m.map = drawn(kind, l); } }; set.mesh = f; return set;
}
