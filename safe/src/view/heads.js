// Proper heads: a jaw, hair in locks, and a face drawn the way the portraits are.
import * as THREE from 'three';
import { toon } from './shade.js';

// the shape of a head: round above, narrowing to a chin. Middle of the skull is the origin.
// jaw: how much it narrows
const shape = (x, y, z, jaw = 0.36) => { const t = Math.max(0, -y / 0.17); return [x * (0.97 - jaw * t ** 1.7), y * (y < 0 ? 1.06 : 1.02), z * (0.97 - 0.16 * t * t) + 0.022 * t]; };
const bend = (g, jaw) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shape(p.getX(i), p.getY(i), p.getZ(i), jaw)); return g; };
export const skull = (() => { const m = new Map(); return jaw => { if (!m.has(jaw)) { const g = bend(new THREE.SphereGeometry(0.165, 24, 18), jaw); g.computeVertexNormals(); m.set(jaw, g.toNonIndexed()); } return m.get(jaw); }; })();
// the front of it, for the face to sit on
const mask = (() => { const m = new Map(); return jaw => { if (m.has(jaw)) return m.get(jaw); const s = new THREE.SphereGeometry(0.1665, 28, 22, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.74), p = s.attributes.position, uv = s.attributes.uv; bend(s, jaw); s.computeVertexNormals(); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.36 + 0.5, p.getY(i) / 0.4 + 0.5); s.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(p.count).fill(0.2), 1)); m.set(jaw, s); return s; }; })();

// one lock of hair: a cone, flattened. Hangs from its root and leans.
export const lock = (() => { const m = new Map(); return (r, h) => { const k = r + ',' + h; if (!m.has(k)) { const g = new THREE.ConeGeometry(r, h, 7, 1).toNonIndexed(); g.rotateX(Math.PI); g.translate(0, -h / 2, 0); g.scale(1, 1, 0.42); g.computeVertexNormals(); m.set(k, g); } return m.get(k); }; })();
// a spiral curl hanging from the origin
export const curl = (() => { const m = new Map(); return (r, h, turns = 2.5, t = 0.009) => { const k = [r, h, turns, t].join(); if (!m.has(k)) { const p = Array.from({ length: 18 }, (_, i) => { const v = i / 17, a = v * turns * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r, -h * v, Math.sin(a) * r); }), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 22, t, 5).toNonIndexed(); g.computeVertexNormals(); m.set(k, g); } return m.get(k); }; })();
// round the forehead: a angle from the front, y height, then size, lean and colour
export const fringe = (a, list, y0 = 0.1) => { for (const [an, y, r, h, lean, c, out = 0.158] of list) a('head', lock(r, h), c, { p: [Math.sin(an) * out, y0 + y, Math.cos(an) * out * 0.97], r: [-0.16, an, lean], shade: 0.05 }); };

const W = 512, H = 569, INK = '#0d090c';
// how each face is drawn. open: how wide the eyes are. tilt: how cross the brows are. up: one brow higher than the other
const FACES = {
  rabbit: { iris: ['#3a1c10', '#84472a'], liner: true, shadow: '#7c3440', brow: 10, lip: '#5d1c3a', line: '#4a1c22', tilt: 13, open: 0.7, extra: `${[[150, 238], [158, 243], [167, 239], [174, 246], [161, 250], [226, 246], [234, 239], [243, 243], [251, 238], [240, 250], [190, 236], [211, 236]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#a9552f" opacity=".75"/>`).join('')}<circle cx="211" cy="249" r="4.2" fill="none" stroke="#e8e6ec" stroke-width="2.2"/>` },
  frog: { iris: ['#1a4f30', '#3fa35a'], brow: 8.5, line: '#7a3f30', tilt: 5, up: 5, open: 0.6 },
  wasp: { iris: ['#0b080b', '#0b080b'], liner: true, spark: 2, big: 1.4, brow: 5, lip: '#7b3a2c', line: '#6d3323', tilt: 1, open: 0.98, smile: true },
  shark: { iris: ['#120d10', '#120d10'], jaw: 0.2, size: 0.84, spark: 1.2, big: 0.95, brow: 11.5, line: '#7d4128', tilt: 9, up: 4, open: 0.7, teeth: true, extra: '<path d="M243 237 L266 248 M262 233 L250 254" stroke="#93452c" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  alien: { iris: ['#120d10', '#120d10'], liner: true, spark: 1.25, big: 1.12, brow: 6, line: '#a4596a', tilt: 1, open: 0.66, gaze: 0.4, small: true, extra: `<g fill="#ee6f86" opacity=".38"><ellipse cx="156" cy="243" rx="17" ry="8.5"/><ellipse cx="244" cy="243" rx="17" ry="8.5"/></g><path d="M147 246 l5 -8 M155 247 l5 -8 M163 246 l4 -7 M236 246 l5 -8 M244 247 l5 -8 M252 246 l4 -7" stroke="#d2506c" stroke-width="1.8" opacity=".6" stroke-linecap="round"/><path d="M143 229 Q160 239 180 229 M220 229 Q240 239 257 229" stroke="#8a4f63" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>` },
  civ: { iris: ['#33272a', '#7a5a52'], brow: 6.5, line: '#7a4438', tilt: -9, open: 1.08 },
};
const LOOKS = { calm: { open: 1, tilt: 0 }, aim: { open: 0.8, tilt: 3, wink: 0.4 }, shout: { open: 1.16, tilt: 5, mouth: 'shout' }, hurt: { open: 0.75, tilt: 6, wink: 0.1, mouth: 'grit' } };
// x, y the middle, w half the width, s the side (1 is the right of the picture)
function eye(id, x, y, w, s, f, open, gaze = 0) {
  const h = w * 0.62 * open, G = (x + (0.06 * s + gaze) * w).toFixed(1), X = q => (x + q * w * s).toFixed(1), Y = q => (y + q * h).toFixed(1), out = f.liner ? [1.56, -1.05] : [1.24, -0.5], shape = `M${X(-1)} ${Y(0.5)} Q${X(-0.55)} ${Y(-0.85)} ${X(0.15)} ${Y(-0.95)} Q${X(0.8)} ${Y(-0.9)} ${X(1.05)} ${Y(-0.12)} Q${X(0.65)} ${Y(0.85)} ${X(-0.05)} ${Y(0.86)} Q${X(-0.65)} ${Y(0.84)} ${X(-1)} ${Y(0.5)}Z`;
  return `${f.shadow ? `<path d="M${X(-0.9)} ${Y(-0.2)} Q${X(-0.4)} ${Y(-2.5)} ${X(0.5)} ${Y(-2.4)} L${X(1.5)} ${Y(-1.5)} L${X(1.1)} ${Y(0)}Z" fill="${f.shadow}" opacity=".6"/>` : ''}<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f6f1ea"/><g clip-path="url(#${id})"><circle cx="${G}" cy="${y - w * 0.07}" r="${w * 0.47 * (f.big || 1)}" fill="${f.iris[0]}"/><circle cx="${G}" cy="${y + w * 0.02}" r="${w * 0.35}" fill="${f.iris[1]}"/><circle cx="${G}" cy="${y - w * 0.07}" r="${w * 0.19}" fill="${INK}"/><path d="M${x - w * 1.4} ${y - h * 1.4} h${w * 2.8} v${h * 0.85} q${-w * 1.4} ${-h * 0.35} ${-w * 2.8} 0z" fill="#3a2030" opacity=".38"/><circle cx="${x + (gaze - 0.1) * w}" cy="${y - h * 0.38}" r="${w * 0.1 * (f.spark || 1)}" fill="#fff"/></g>
  <path d="M${X(-1.12)} ${Y(0.72)} Q${X(-0.6)} ${Y(-0.82)} ${X(0.15)} ${Y(-0.88)} Q${X(0.8)} ${Y(-0.82)} ${X(1.08)} ${Y(0.05)} L${X(out[0])} ${Y(out[1])} Q${X(0.95)} ${Y(-1.62)} ${X(0.15)} ${Y(-1.72)} Q${X(-0.7)} ${Y(-1.6)} ${X(-1.12)} ${Y(0.72)}Z" fill="${INK}"/><path d="M${X(1.1)} ${Y(-0.1)} Q${X(0.68)} ${Y(1.02)} ${X(f.liner ? -0.7 : 0.05)} ${Y(f.liner ? 0.92 : 0.98)}" stroke="${INK}" stroke-width="${f.liner ? 4 : 2.4}" fill="none" stroke-linecap="round"/>`;
}
// heavy at the nose end, sharp at the other. t: how far the nose end comes down
const brow = (x, y, w, s, t, k) => `<path d="M${x - s * w} ${y + t} L${x - s * w * 0.92} ${y + t + k} L${x + s * w * 0.35} ${y - t * 0.35 + k * 0.62} L${x + s * w * 1.18} ${y + 2} L${x + s * w * 0.3} ${y - t * 0.35 - k * 0.4}Z" fill="${INK}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
// pointed teeth, meeting in the middle. l, r: the corners. up, low: how far the lips bow below them. n: how many teeth
const teeth = (l, r, up, low, n) => {
  const at = (u, bow) => [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u + bow * 4 * u * (1 - u)], mid = Array.from({ length: n * 2 - 1 }, (_, i) => { const u = (i + 1) / (n * 2); return at(u, up + (low - up) * (i % 2 ? 0.2 : 0.8)).map(v => v.toFixed(1)).join(' '); });
  const q = bow => `${(l[0] + r[0]) / 2} ${(l[1] + r[1]) / 2 + bow * 2}`; return `<path d="M${l} Q${q(up)} ${r} Q${q(low)} ${l}Z" fill="#fbf8f3" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M${l} L${mid.join(' L')} L${r}" stroke="${INK}" stroke-width="2" fill="none" stroke-linejoin="round"/>`;
};
const MOUTH = {
  calm: f => f.teeth ? teeth([170, 259], [234, 252], 5, 22, 8) + `<path d="M165 256 Q168 261 173 262 M239 248 Q237 254 231 256" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` : f.small ? `<path d="M187 270 Q200 268 212 269 Q216 268 218 264" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M195 279 Q201 281 207 279" stroke="${f.line}" stroke-width="2.6" opacity=".6" fill="none" stroke-linecap="round"/>` : f.smile ? `<path d="M180 266 L193 262 L201 265 L209 262 L222 266 Q203 287 180 266Z" fill="${f.lip}"/><path d="M173 262 Q200 277 229 262" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>` : f.lip ? `<path d="M181 271 L194 264 L201 267 L208 263 L222 268 Q203 285 181 271Z" fill="${f.lip}"/><path d="M178 272 Q200 270 226 265" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>` : f.tilt < 0 ? `<path d="M187 273 Q201 266 215 273" stroke="${f.line}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="M182 270 Q206 275 226 262" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M194 281 Q204 284 212 280" stroke="${f.line}" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>`,
  shout: f => f.teeth ? `<path d="M172 254 Q201 262 232 250 Q236 292 204 297 Q174 293 172 254Z" fill="#3a0d18" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M174 256 L181 268 L188 259 L195 271 L202 260 L209 271 L216 258 L223 267 L231 253 Q201 263 174 256Z M182 288 L188 278 L195 291 L202 281 L209 291 L216 279 L222 287 Q203 301 182 288Z" fill="#fbf8f3"/>` : `<path d="M176 262 Q200 250 226 260 Q229 292 203 296 Q178 293 176 262Z" fill="#3a0d18" stroke="${f.lip || INK}" stroke-width="${f.lip ? 5.5 : 3}"/><path d="M181 263 Q200 255 221 262 L218 270 Q200 264 184 271Z" fill="#fff"/><path d="M188 290 Q202 277 216 289 Q203 297 188 290Z" fill="#d8606a"/>`,
  grit: f => f.teeth ? teeth([174, 266], [228, 262], -4, 11, 7) : `<path d="M178 265 Q200 256 225 263 L221 280 Q200 286 181 279Z" fill="#fff" stroke="${f.lip || INK}" stroke-width="${f.lip ? 5.5 : 3.4}" stroke-linejoin="round"/><path d="M180 272 Q200 270 222 271 M192 262 V283 M206 261 V284" stroke="#6b5560" stroke-width="1.8"/>`,
};
const paint = (kind, look) => { const f = FACES[kind], l = LOOKS[look], w = 29 * (f.size || 1), y = 214, t = f.tilt + l.tilt, by = y - 30 * f.open ** 0.4 - 2, id = `${kind}${look}`; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="110 109 180 200">${eye(id + 'a', 161, y, w, -1, f, f.open * l.open, look === 'calm' ? f.gaze : 0)}${eye(id + 'b', 239, y, w, 1, f, f.open * (l.wink || l.open), look === 'calm' ? f.gaze : 0)}${brow(160, by, 28, -1, t, f.brow)}${brow(240, by - (f.up || 0), 28, 1, t, f.brow)}<path d="M203 226 L197 245 L205 247" stroke="${f.line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${MOUTH[l.mouth || 'calm'](f)}${f.extra || ''}</svg>`; };
const made = new Map();
function drawn(kind, look) {
  const k = kind + look; if (made.has(k)) return made.get(k); const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; made.set(k, t);
  const i = new Image(); t.done = new Promise(ok => { i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, W, H); t.needsUpdate = true; ok(); }; i.onerror = ok; }); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(paint(kind, look)); return t;
}
export const looks = () => Promise.all(Object.keys(FACES).flatMap(k => Object.keys(LOOKS).map(l => drawn(k, l).done)));
// puts a face on a head and returns the switch that changes its expression
export function faceOn(bone, kind) {
  const m = toon({ map: drawn(kind, 'calm'), transparent: true, noDark: true }); m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; const f = new THREE.Mesh(mask(FACES[kind].jaw), m); f.position.y = 0.1; f.renderOrder = 2; bone.add(f); let now = 'calm';
  const set = l => { if (l !== now) { now = l; m.map = drawn(kind, l); } }; set.mesh = f; return set;
}
