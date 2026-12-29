// The people caught out in the street. tools/model/folk.py sculpts them (nothing bought): one shape each in models/folk-<name>.bin, and every corner
// says what it's made of, not what colour it is. The colours are here, so each shape is several different people. If the files don't arrive, people.js builds the old ones out of blocks.
import * as THREE from 'three'; import { unpack } from './models.js';
const MATS = 'skin hair hair2 top top2 inner legs shoe sole bag bag2 scarf scarf2 metal glass dark hat hat2 glow lips'.split(' ');   // the order folk.py has them in
const PLAIN = { sole: '#d8d2c8', metal: '#c9ab62', glass: '#8fb4c9', dark: '#23222c', glow: '#ffe9b0', lips: '#a8505a', shoe: '#2a2530', legs: '#2f3348', inner: '#e8e2dc', bag: '#4b3a34', bag2: '#372a28', hat: '#33343f', hat2: '#4a4b58' };
// how: what's drawn on their face. brow: how thick. lash: how long. lip: whether their mouth has a colour of its own
const SHAPES = {
  commuter: { how: { brow: 2.6, lash: 1, lip: true }, who: [
    { skin: '#8a5539', hair: '#1d1519', top: '#b98a52', top2: '#8f6638', scarf: '#2f6f73', scarf2: '#24575b', legs: '#23222c', shoe: '#1c1a22', bag: '#5a2f2c', bag2: '#44221f' },
    { skin: '#eab896', hair: '#a8492f', top: '#3f4a6b', top2: '#2e3752', scarf: '#d8b04a', scarf2: '#b18c32', legs: '#1d1c26', shoe: '#4a2a26', bag: '#8a5c38', bag2: '#6e4728' },
    { skin: '#f0cdb2', hair: '#17161f', top: '#8f3d45', top2: '#6d2b34', scarf: '#e6dccb', scarf2: '#c6baa5', legs: '#2c2a38', shoe: '#17161f', bag: '#33343f', bag2: '#23242e' }] },
  student: { how: { brow: 3.4, lash: 0 }, who: [
    { skin: '#6d412b', hair: '#17131a', top: '#d9763a', top2: '#b85c26', inner: '#efe9df', scarf2: '#efe9df', legs: '#31405f', shoe: '#efe9df', sole: '#c9c2b6', bag: '#2f5a55', bag2: '#234542' },
    { skin: '#e6b48f', hair: '#6a4028', top: '#4f7f58', top2: '#3c6444', inner: '#22232c', scarf2: '#efe9df', legs: '#2a2b36', shoe: '#b8433c', sole: '#efe9df', bag: '#c79a3d', bag2: '#9c7629' },
    { skin: '#c98d62', hair: '#1b1720', top: '#7a5aa0', top2: '#5f4483', inner: '#efe9df', scarf2: '#f3d25a', legs: '#4c4f5c', shoe: '#23222c', sole: '#d8d2c8', bag: '#3a4a7a', bag2: '#2b385f' }] },
  grandad: { how: { brow: 0, lash: 0, own: true, iris: '#5b7f8f', under: 'M22 53 Q30 56.4 38 53.4' }, who: [
    { skin: '#edc3a6', hair: '#e4e0dc', hair2: '#efece8', hat: '#6f6a55', hat2: '#5c5846', top: '#7d765c', top2: '#696349', scarf: '#8f3d45', inner: '#efe9df', legs: '#4c4038', shoe: '#4a2f22', glass: '#2a2530', metal: '#3a2f26' },
    { skin: '#7b4c33', hair: '#cfcac6', hair2: '#dedad6', hat: '#39455f', hat2: '#2d374d', top: '#44536f', top2: '#36435b', scarf: '#d8a63a', inner: '#e6edf2', legs: '#33343f', shoe: '#23222c', glass: '#c9ab62', metal: '#23222c' },
    { skin: '#d9a57c', hair: '#8a8590', hair2: '#9a95a0', hat: '#7a4a3a', hat2: '#643a2d', top: '#8a5a45', top2: '#744835', scarf: '#2f5a55', inner: '#f3e9cf', legs: '#3f3a44', shoe: '#33251f', glass: '#2a2530', metal: '#4a3426' }] },
  nights: { how: { brow: 4.4, lash: 0 }, who: [
    { skin: '#e2ab86', hair: '#8f4a26', hat: '#d2553a', hat2: '#b3432c', top: '#2c3450', top2: '#232a42', scarf: '#d9e64a', scarf2: '#eef2f4', legs: '#3a3f52', shoe: '#a8763f', sole: '#2a2530', inner: '#efe9df' },
    { skin: '#5f3a28', hair: '#17131a', hat: '#3f4a6b', hat2: '#333d5a', top: '#454a55', top2: '#383c46', scarf: '#ff8a3a', scarf2: '#eef2f4', legs: '#2a2b36', shoe: '#6b4a32', sole: '#1d1a20', inner: '#efe9df' },
    { skin: '#c48c62', hair: '#231a1c', hat: '#4f6f52', hat2: '#405c43', top: '#6a4038', top2: '#55322c', scarf: '#d9e64a', scarf2: '#eef2f4', legs: '#33405c', shoe: '#8a5c38', sole: '#2a2530', inner: '#efe9df' }] },
  raincoat: { how: { brow: 2.5, lash: 1, lip: true }, who: [
    { skin: '#f0c9ad', hair: '#c98a42', top: '#f2c230', top2: '#d8a51e', metal: '#8a5c38', legs: '#33405c', shoe: '#2f6f73', scarf: '#efe9df', sole: '#1f4a4d' },
    { skin: '#b97a50', hair: '#231a1c', top: '#d2453f', top2: '#b03632', metal: '#efe9df', legs: '#2a2b36', shoe: '#2b2a35', scarf: '#d2453f', sole: '#1b1a22' },
    { skin: '#e9b99a', hair: '#2b1d1a', top: '#3f8f86', top2: '#31756e', metal: '#efe9df', legs: '#3f3a44', shoe: '#e0a93a', scarf: '#efe9df', sole: '#a87a22' }] },
  hijab: { how: { brow: 2.6, lash: 1, lip: true, hair: '#2b1d1a' }, who: [
    { skin: '#c98d62', scarf: '#c9808f', scarf2: '#8f4f5f', top: '#4a4f6b', top2: '#3a3e56', legs: '#ddd3c4', shoe: '#2a2530', bag: '#7a3f3a', bag2: '#5f2f2c' },
    { skin: '#a56d48', scarf: '#2f6f73', scarf2: '#1f4f53', top: '#c4a27a', top2: '#a98760', legs: '#3f3a44', shoe: '#4a2f22', bag: '#23222c', bag2: '#17161f' },
    { skin: '#eebfa0', scarf: '#e6dccb', scarf2: '#b3a58f', top: '#5f4a6b', top2: '#4c3a57', legs: '#22232c', shoe: '#17161f', bag: '#c9ab62', bag2: '#a88c48' }] },
};
export const FOLK = [];   // everybody there could be, in an order that never puts the same shape next to itself
const RGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// a paintbox: a column for each thing they're wearing, dark at the top where the sculpting tucks in, its own colour at the bottom
function box(P) {
  const H = 32, c = document.createElement('canvas'); c.width = MATS.length; c.height = H; const x = c.getContext('2d'); MATS.forEach((m, i) => { const base = RGB(P[m] || PLAIN[m] || '#ff00ff'), low = mix(base.map(v => v * 0.42), [40, 26, 64], 0.28); if (m === 'skin') low[0] += 34; for (let j = 0; j < H; j++) { const t = Math.min(1, j / (H - 1) * 1.18), k = t * t * (3 - 2 * t); x.fillStyle = `rgb(${mix(low, base, k).map(Math.round)})`; x.fillRect(i, j, 1, 1); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.keep = true; return t;
}
// ---- their faces: drawn, and only what goes on top of the skin, so it's the same drawing whoever they are ----
const INK = '#1a1014', EYE = [30.7, 45.5], MOUTH = 73;
const both = f => f(1) + `<g transform="translate(100 0) scale(-1 1)">${f(-1)}</g>`;
const eye = (h, { open = 1, up = 0, small = 1, wet } = {}) => both(s => { const [x, y] = EYE, w = 10.6, t = 8.2 * open, b = 5.4 * open, X = x + (s > 0 ? 0 : 0), r = 5.5 * small; return `<clipPath id="e${s}"><path d="M${x - w} ${y + 1.5} Q${x - w * 0.62} ${y - t} ${x + 1.5} ${y - t} Q${x + w * 0.8} ${y - t * 0.9} ${x + w} ${y + 2.6} Q${x + 2} ${y + b + 3} ${x - w} ${y + 1.5}Z"/></clipPath><g clip-path="url(#e${s})"><rect x="${x - 14}" y="${y - 14}" width="28" height="28" fill="#f7f2ec"/><rect x="${x - 14}" y="${y - t - 1}" width="28" height="4.6" fill="#8d7f92" opacity=".5"/><circle cx="${X + 0.6}" cy="${y - 0.4 - up}" r="${r}" fill="${h.iris}"/><circle cx="${X + 0.6}" cy="${y - 0.4 - up}" r="${r * 0.52}" fill="${INK}"/><circle cx="${X - 1.4}" cy="${y - 2.8 - up}" r="1.7" fill="#fff"/></g><path d="M${x - w - 1.2} ${y + 2.4} Q${x - w * 0.66} ${y - t - 0.6} ${x + 1.5} ${y - t} Q${x + w * 0.8} ${y - t * 0.9} ${x + w + 0.4} ${y + 2.6}" fill="none" stroke="${INK}" stroke-width="${2.5 + h.lash * 0.7}" stroke-linecap="round"/>${h.lash ? `<path d="M${x - w} ${y + 0.4} l-3.6 -3 M${x - w + 2} ${y - 3.4} l-3 -3.6" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>` : ''}<path d="M${x - w * 0.5} ${y + b + 1.2} Q${x + 2} ${y + b + 2.8} ${x + w * 0.7} ${y + b}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>${wet ? `<path d="M${x - 3} ${y + b + 2} q-2.4 6 0 9 q3.4 -2 2 -9Z" fill="#cfeaff" opacity=".85"/>` : ''}`; });
const shut = h => both(() => { const [x, y] = EYE; return `<path d="M${x - 10} ${y - 1} Q${x} ${y + 5} ${x + 10} ${y - 0.4}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${x - 11} ${y - 4} L${x - 6} ${y + 1.6} M${x - 10.4} ${y + 5} L${x - 6} ${y + 2}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>${h.lash ? `<path d="M${x - 8} ${y + 1.6} l-3.4 3.4" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>` : ''}`; });
const brows = (h, rise, tilt) => !h.brow ? '' : both(() => { const [x, y] = EYE, Y = y - 15 - rise; return `<path d="M${x - 11.5} ${Y + tilt} Q${x} ${Y - 3.4} ${x + 11} ${Y - tilt}" fill="none" stroke="${h.brows}" stroke-width="${h.brow * 1.45}" stroke-linecap="round"/>`; });
const nose = `<path d="M46.4 60.6 Q50 62.8 53.6 60.6" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M53 48 Q54.6 55 53.8 59" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round"/>`;
const lips = h => h.lip ? '#8e3440' : '#5a2a30';
const MOUTHS = {
  worried: h => `<g transform="${h.own ? 'translate(15 24) scale(.7)' : ''}"><path d="M42 ${MOUTH + 1.6} Q46 ${MOUTH - 2.2} 50 ${MOUTH - 0.6} Q54 ${MOUTH - 2.2} 58 ${MOUTH + 1.6}" fill="none" stroke="${lips(h)}" stroke-width="${h.lip ? 3.2 : 2.3}" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  shout: h => `<g transform="${h.own ? 'translate(15 24) scale(.7)' : ''}"><path d="M40.5 ${MOUTH - 3} Q50 ${MOUTH - 7.4} 59.5 ${MOUTH - 3} Q60 ${MOUTH + 9} 50 ${MOUTH + 10} Q40 ${MOUTH + 9} 40.5 ${MOUTH - 3}Z" fill="#3a0f18" stroke="${lips(h)}" stroke-width="2.4" stroke-linejoin="round"/><path d="M42.6 ${MOUTH - 2.6} Q50 ${MOUTH - 6} 57.4 ${MOUTH - 2.6} L56.6 ${MOUTH} Q50 ${MOUTH - 1.6} 43.4 ${MOUTH}Z" fill="#f6efe9"/><path d="M44.8 ${MOUTH + 7.4} Q50 ${MOUTH + 3.4} 55.2 ${MOUTH + 7.4} Q50 ${MOUTH + 9.6} 44.8 ${MOUTH + 7.4}Z" fill="#b04a55"/></g>`,
  grit: h => `<g transform="${h.own ? 'translate(15 24) scale(.7)' : ''}"><path d="M40.5 ${MOUTH - 1} Q50 ${MOUTH - 4.6} 59.5 ${MOUTH - 1} L58 ${MOUTH + 4.4} Q50 ${MOUTH + 6.4} 42 ${MOUTH + 4.4}Z" fill="#f6efe9" stroke="${lips(h)}" stroke-width="2.3" stroke-linejoin="round"/><path d="M42 ${MOUTH + 1.8} Q50 ${MOUTH + 0.6} 58 ${MOUTH + 1.8} M46 ${MOUTH - 2.4} V${MOUTH + 5} M50 ${MOUTH - 3} V${MOUTH + 5.4} M54 ${MOUTH - 2.4} V${MOUTH + 5}" stroke="#7a6068" stroke-width=".8" fill="none"/></g>`,
};
const LOOKS = {   // own: there's a moustache in the way, so their mouth is lower and smaller
  calm: h => brows(h, 0.5, 2.6) + eye(h, { small: 0.86 }) + nose + MOUTHS.worried(h),
  aim: h => brows(h, -3, 3.4) + shut(h) + nose + MOUTHS.grit(h),   // can't look
  shout: h => brows(h, 3.4, 2) + eye(h, { open: 1.18, small: 0.7 }) + nose + MOUTHS.shout(h),
  hurt: h => brows(h, -3, 3.8) + shut(h) + nose + MOUTHS.grit(h),
};
const draw = (h, look) => { const c = document.createElement('canvas'); c.width = c.height = 512; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; t.keep = true; const i = new Image(); t.done = new Promise(ok => { i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, 512, 512); t.needsUpdate = true; ok(); }; i.onerror = ok; }); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100">${LOOKS[look](h)}${h.under ? both(() => `<path d="${h.under}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="1.3" stroke-linecap="round"/>`) : ''}</svg>`); return t; };
let once; export const folk = (at = 'models/') => once ||= (async () => {
  const got = await Promise.all(Object.entries(SHAPES).map(async ([k, o]) => { const m = unpack(await fetch(`${at}folk-${k}.bin`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); })); return o.who.map((P, i) => { const h = { iris: ['#4a2c1c', '#4f7a8c', '#3a2a22'][RGB(P.skin)[0] < 215 ? 0 : i % 3], brow: 3, lash: 0, ...o.how, brows: P.hair || o.how.hair }, looks = {}; for (const l in LOOKS) Object.defineProperty(looks, l, { configurable: true, enumerable: true, get() { const t = draw(h, l); Object.defineProperty(looks, l, { value: t, enumerable: true }); return t; } }); return { ...m, name: k, map: box(P), looks }; }); }));
  for (let i = 0; i < 3; i++) for (const w of got) FOLK.push(w[i]); await Promise.all(FOLK.map(f => f.looks.calm.done));
})().catch(() => { FOLK.length = 0; });
// ---- what they do while they wait to be found. Five ways of being frightened, and the closer an Ant is the worse it gets ----
const LOWER = { hip: 0.3, lean: 0.55, hx: 0.35, hL: [0.09, 0.42, 0.13], hR: [-0.09, 0.42, 0.13], fL: [0.12, 0.12], fR: [-0.12, -0.05] };
const WAITS = [
  { hip: 0.55, lean: 0.2, hx: 0.12, hL: [0.06, 0.62, 0.02], hR: [-0.02, 0.28, 0.17], pL: [1, 0.2, 0.3], fL: [0.08, 0.03], fR: [-0.085, -0.03] },   // a hand on the back of their neck
  { hip: 0.55, lean: 0.12, hx: 0.1, hL: [0.12, 0.6, 0], hR: [-0.12, 0.6, 0], pL: [1, 0.1, 0.4], pR: [-1, 0.1, 0.4], fL: [0.085, 0.02], fR: [-0.08, -0.03] },   // both behind their head
  LOWER,
  { hip: 0.53, lean: 0.24, hx: 0.08, hL: [0.05, 0.45, 0.16], hR: [-0.03, 0.44, 0.17], fL: [0.09, 0.07], fR: [-0.1, -0.05] },   // both hands to their mouth
  { hip: 0.34, lean: 0.24, hx: -0.05, hL: [0.02, 0.27, 0.18], hR: [-0.2, 0.03, 0.2], fL: [0.13, 0.2], fR: [-0.1, -0.17], kR: [-0.12, -0.4, 1] },   // down on one knee, a hand to their chest
];
const HIDE = { hip: 0.28, lean: 0.7, hx: 0.5, hL: [0.075, 0.72, 0.07], hR: [-0.075, 0.7, 0.03], pL: [1, -0.1, 0.7], pR: [-1, -0.1, 0.7], fL: [0.11, 0.1], fR: [-0.11, -0.06] };   // arms over their head
export const waits = a => { const f = a.fear || 0; return f > 1 ? HIDE : f ? LOWER : WAITS[(a.id + (a.look || 0)) % WAITS.length]; };
// a: whoever it is. Now and then they look round, or at whatever it is if there's something to look at, and they shake
export function fret(a, dt) {
  const r = a.rig, w = a.wary ||= { t: Math.random() * 0.4, next: 0, hy: 0, k: Math.random() * 9 }; w.k += dt;
  if ((w.t -= dt) < 0) { w.t = 0.35; let near = null, d = 1e9; for (const o of a.play.actors.values()) if (o.side === 'moth' && o.on && !o.hid && o.state === 'ok' && !o.gone) { const q = Math.hypot(o.x - a.x, o.z - a.z); if (q < d) { d = q; near = o; } } const was = a.fear || 0; w.of = d < 9 ? near : null; a.fear = d < 2.7 ? 2 : d < 5.5 ? 1 : 0;
    if (a.fear !== was) { a.rest(); r.speed = a.fear > was ? 15 : 5; r.face?.(a.fear > 1 ? 'aim' : a.fear ? 'shout' : 'calm'); if (a.fear === 1 && was === 0) w.cry = 1.1; if (a.fear > 1) a.face = Math.atan2(a.x - near.x, a.z - near.z); } }
  if (w.cry > 0 && (w.cry -= dt) <= 0 && a.fear < 2) r.face?.('calm'); if ((w.next -= dt) < 0) { w.next = a.fear ? 0.6 + Math.random() : 1.3 + Math.random() * 2.4; w.want = a.fear > 1 ? 0 : w.of ? Math.atan2(w.of.x - a.x, w.of.z - a.z) - a.a : (Math.random() - 0.5) * 2; w.want = Math.max(-0.95, Math.min(0.95, Math.atan2(Math.sin(w.want), Math.cos(w.want)))); }
  w.hy += ((w.want || 0) - w.hy) * (1 - Math.exp(-dt * (a.fear ? 9 : 5))); const s = (a.fear ? 0.011 : 0.004) * (Math.sin(w.k * 41) + Math.sin(w.k * 57.3)); r.goal.hy = w.hy + s; r.goal.roll = s * 0.7; r.goal.twist = w.hy * 0.25; r.goal.sway = s * 0.15;
}
