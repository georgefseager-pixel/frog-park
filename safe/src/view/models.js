// The 3D models of the squad: a shape from Meshy, coloured from George's approved pictures by tools/model/, one .bin and one .webp each.
// Anybody whose files don't arrive is built out of blocks by people.js as before.
import * as THREE from 'three'; import { toon, U } from './shade.js'; import { folk } from './folk.js';
// Everybody but Rae has <kind>-face.webp as well: their face off George's approved picture (tools/model/face.py), four looks in one square
const LOOKS = ['calm', 'aim', 'shout', 'hurt'], FACED = kind => kind !== 'rabbit';

// what changes on a painted face when they aim, shout or get hurt. Drawn on a square laid over the front of the face (see `face` in tools/model), over the top of what's painted there
const INK = '#160d10', FACE = {
  rabbit: { skin: '#e39a74', dark: '#c4785a', lip: '#6a2440', eye: [79.4, 30], mouth: [56.3, 71], w: 14 },
};
const shut = (f, tight) => { const [x, y] = f.eye, w = f.w; return `<ellipse cx="${x}" cy="${y - 0.5}" rx="${w * 1.02}" ry="${w * 0.62}" fill="${f.skin}" filter="url(#s)"/><path d="M${x - w * 0.9} ${y + 1.5} Q${x} ${y + (tight ? -1 : 6)} ${x + w * 1.02} ${y - 2.4}" stroke="${INK}" stroke-width="2.9" fill="none" stroke-linecap="round"/><path d="M${x + w * 0.7} ${y - 0.6} L${x + w * 1.42} ${y - 5.6}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>${tight ? `<path d="M${x - w * 0.7} ${y + 5} Q${x} ${y + 3.4} ${x + w * 0.7} ${y + 4.4}" stroke="${f.dark}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : ''}`; };
const patch = f => `<ellipse cx="${f.mouth[0]}" cy="${f.mouth[1] + 0.5}" rx="22" ry="8.5" fill="${f.skin}" filter="url(#s)"/>`;
const MOUTHS = {
  shout: f => { const [x, y] = f.mouth; return `${patch(f)}<path d="M${x - 14} ${y - 5} Q${x} ${y - 9} ${x + 14} ${y - 5} Q${x + 13} ${y + 12} ${x} ${y + 13} Q${x - 13} ${y + 12} ${x - 14} ${y - 5}Z" fill="#3a0f18" stroke="${f.lip}" stroke-width="3.2" stroke-linejoin="round"/><path d="M${x - 11.5} ${y - 4.4} Q${x} ${y - 7.6} ${x + 11.5} ${y - 4.4} L${x + 10.4} ${y - 0.6} Q${x} ${y - 2.4} ${x - 10.4} ${y - 0.6}Z" fill="#f6efe9"/><path d="M${x - 7} ${y + 9.4} Q${x} ${y + 5} ${x + 7} ${y + 9.4} Q${x} ${y + 12.4} ${x - 7} ${y + 9.4}Z" fill="#b04a55"/>`; },
  grit: f => { const [x, y] = f.mouth; return `${patch(f)}<path d="M${x - 14} ${y - 2.6} Q${x} ${y - 6.6} ${x + 14} ${y - 3.4} L${x + 12} ${y + 5} Q${x} ${y + 7.4} ${x - 12.4} ${y + 5}Z" fill="#f6efe9" stroke="${f.lip}" stroke-width="2.8" stroke-linejoin="round"/><path d="M${x - 12} ${y + 1.4} Q${x} ${y - 0.4} ${x + 12} ${y + 1} M${x - 6.4} ${y - 3} V${y + 5} M${x} ${y - 3.8} V${y + 5.4} M${x + 6.4} ${y - 3} V${y + 5}" stroke="#7a6068" stroke-width="0.9" fill="none"/>`; },
};
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function painted(kind, at) {
  const f = FACE[kind], out = {}, sheet = FACED(kind) && await load(`${at}${kind}-face.webp`); if (!f && !sheet) return null; const over = f && { calm: '', aim: shut(f), shout: MOUTHS.shout(f), hurt: shut(f, true) + MOUTHS.grit(f) };
  for (const [n, look] of LOOKS.entries()) {
    const art = over?.[look], c = document.createElement('canvas'); c.width = c.height = sheet || art ? 512 : 4; const t = out[look] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; t.keep = true;
    if (sheet) { const w = sheet.width / 2; c.getContext('2d').drawImage(sheet, n % 2 * w, (n >> 1) * w, w, w, 0, 0, 512, 512); } else if (art) { const i = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 112 112"><filter id="s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.5"/></filter>${art}</svg>`)); i && c.getContext('2d').drawImage(i, 0, 0, 512, 512); }
  }
  return out;
}
// puts that square on a head, and returns the switch that changes the expression
export function looksOn(bone, m) {
  if (!m.looks) { const set = () => {}; set.crack = () => {}; return set; }
  const mat = toon({ map: m.looks.calm, transparent: true, noDark: true }); mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2; const f = new THREE.Mesh(m.face, mat); f.renderOrder = 2; bone.add(f); let now = 'calm'; const set = l => { if (l !== now) { now = l; mat.map = m.looks?.[l] || m.looks?.calm; } }; set.crack = () => {}; set.mesh = f; return set;
}
export const MODELS = {}, HAVE = ['rabbit', 'frog', 'wasp', 'shark', 'alien', 'ghost', 'lizard', 'doctor'];
const coming = {}, fetched = (k, at) => MODELS[k] || (coming[k] ||= one(k, at).then(m => { MODELS[k] = m; }).catch(() => { delete coming[k]; }));
export async function models(at = 'models/') { await Promise.all([ARMS.shotgun || arms(at).catch(() => {}), folk(at), ...HAVE.map(k => fetched(k, at))]); }
// the same people off duty (<kind>-off): only fetched when there's somebody about to be seen in their own clothes. If one doesn't arrive, they're in armour
export const offDuty = (kinds = HAVE, at = 'models/') => Promise.all(kinds.map(k => fetched(k + '-off', at)));
// one set of clothes at a time on the graphics chip: the other set's pictures come off it, and go back on by themselves the next time they're drawn
export const rest = off => { for (const k of HAVE) { const m = MODELS[k + (off ? '-off' : '')]; m?.map.dispose(); for (const l in m?.looks || {}) m.looks[l].dispose(); } };
// ---- what they're carrying: tools/model/guns.py makes them. All eight are in one file, with one picture between them ----
export const ARMS = {};
async function arms(dir) {
  const [buf, map] = await Promise.all([fetch(`${dir}guns.bin`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }), new THREE.TextureLoader().loadAsync(`${dir}guns.webp`)]), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; map.keep = true; U.uGuns.value = map;
  for (const k in H) { const g = H[k], N = g.n; let p = 4 + n + g.at; const take = (T, c) => { const a = new T(buf, p, c); p += Math.ceil(a.byteLength / 4) * 4; return a; }, q = take(Uint16Array, N * 3), uv = take(Uint16Array, N * 2), nor = take(Int8Array, N * 4), fat = take(Int8Array, N * 4), three = a => { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 4 + j] / 127; return o; };
    g.pos = Float32Array.from(q, v => v / 65535 * 2.4 - 1.2); g.uv = Float32Array.from(uv, v => v / 65535); g.nor = three(nor); g.fat = three(fat); g.moves = Uint8Array.from({ length: N }, (_, i) => nor[i * 4 + 3]); g.glow = Float32Array.from({ length: N }, (_, i) => fat[i * 4 + 3] * 0.9); g.index = take(Uint16Array, g.tris * 3); ARMS[k] = g; }
}
async function one(kind, dir) {
  const [buf, map] = await Promise.all([fetch(`${dir}${kind}.bin`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }), new THREE.TextureLoader().loadAsync(`${dir}${kind}.webp`)]), m = unpack(buf); if (m.face) m.looks = await painted(kind, dir);
  // how thick the outline is at each corner (joint.py says). None round Rae's lips: from the side it swallowed them
  const off = FACE[kind] ? [[...FACE[kind].mouth, 26, 15]] : [], F = m.fat;
  if (m.soft && off.length) m.soft.at.forEach((v, i) => { const u = (m.soft.f[i * 2] / 65535 * 3 - 1) * 112, w = (m.soft.f[i * 2 + 1] / 65535 * 3 - 1) * 112, far = Math.min(...off.map(([x, y, a, b]) => Math.hypot((u - x) / a, (w - y) / b))), k = Math.max(0, Math.min(1, (far - 0.75) / 0.5)) * 1.4 - 0.4; for (let j = 0; j < 3; j++) F[v * 3 + j] *= k; });
  map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; map.anisotropy = 4; map.keep = true; m.map = map; return m;
}
// the shape out of a .bin: joint.py and folk.py write them
export function unpack(buf) {
  const n = new DataView(buf).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), V = m.n; let p = 4 + n; const take = (T, c) => { const a = new T(buf, p, c); p += Math.ceil(a.byteLength / 4) * 4; return a; };
  const q = take(Uint16Array, V * 3), uv = take(Uint16Array, V * 2), nor = take(Int8Array, V * 4); m.bone = take(Uint8Array, V * 4); m.weight = take(Uint8Array, V * 4); m.index = take(Uint16Array, m.tris * 3);
  m.pos = Float32Array.from(q, (v, i) => m.lo[i % 3] + v / 65535 * m.size[i % 3]); m.nor = new Float32Array(V * 3); for (let i = 0; i < V; i++) for (let k = 0; k < 3; k++) m.nor[i * 3 + k] = nor[i * 4 + k] / 127; m.uv = Float32Array.from(uv, v => v / 65535);
  if (p < buf.byteLength) { const d = new DataView(buf), a = d.getUint32(p, true), t = d.getUint32(p + 4, true); p += 8; const at = take(Uint16Array, a), f = take(Uint16Array, a * 2), g = new THREE.BufferGeometry(), N = m.joints.neck, P = new Float32Array(a * 3), n = new Float32Array(a * 3); at.forEach((v, i) => { for (let k = 0; k < 3; k++) { P[i * 3 + k] = m.pos[v * 3 + k] - N[k]; n[i * 3 + k] = m.nor[v * 3 + k]; } }); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(a), 1)); g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(f, v => v / 65535 * 3 - 1), 2)); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, t * 3), 1)); m.face = g; m.soft = { at, f }; }
  const F = m.fat = m.nor.slice(); for (let i = 0; i < V; i++) { const k = nor[i * 4 + 3]; if (k < 0) F[i * 3] = F[i * 3 + 1] = F[i * 3 + 2] = 9; else if (k) for (let j = 0; j < 3; j++) F[i * 3 + j] *= k / 127; }   // 9 is no line at all
  return m;
}
// one shape out of several: the model, whatever is built out of blocks to go with it, and what they're carrying. `skin` says where a corner gets its colour: 0 its own, 1 the person's picture, 2 the guns' picture
// guns: [{ g, bone, moves, turns, at }]: which bones it, its sliding part and its drum hang from, and where it is before anybody's posed it
export function weld(m, g, guns = []) {
  const A = g.attributes, a = A.position.count, V = m.n, all = V + a + guns.reduce((n, o) => n + o.g.n, 0), out = new THREE.BufferGeometry(), one = new THREE.Vector3(), N3 = new THREE.Matrix3();
  const put = (n, k, first, blank, gun, T = Float32Array) => { const r = new T(all * k); r.set(first); if (A[n]) r.set(A[n].array, V * k); let p = (V + a) * k; for (const o of guns) { gun(o, r, p); p += o.g.n * k; } void blank; out.setAttribute(n, new THREE.BufferAttribute(r, k)); };
  const move = key => (o, r, p) => { const s = o.g[key]; if (key !== 'pos') N3.getNormalMatrix(o.at); for (let i = 0; i < o.g.n; i++) { one.fromArray(s, i * 3); if (key === 'pos') one.applyMatrix4(o.at); else one.applyMatrix3(N3).normalize().multiplyScalar(key === 'fat' ? Math.hypot(s[i * 3], s[i * 3 + 1], s[i * 3 + 2]) : 1); one.toArray(r, p + i * 3); } }, fill = v => (o, r, p) => r.fill(v, p, p + o.g.n);
  put('position', 3, m.pos, 0, move('pos')); put('normal', 3, m.nor, 0, move('nor')); put('fat', 3, m.fat || m.nor, 0, move('fat')); put('color', 3, new Float32Array(V * 3).fill(1), 0, (o, r, p) => r.fill(1, p, p + o.g.n * 3)); put('glow', 1, new Float32Array(V), 0, (o, r, p) => r.set(o.g.glow, p)); put('skin', 1, new Float32Array(V).fill(1), 0, fill(2)); put('uv', 2, m.uv, 0, (o, r, p) => r.set(o.g.uv, p));
  put('skinIndex', 4, m.bone, 0, (o, r, p) => { for (let i = 0; i < o.g.n; i++) r[p + i * 4] = [o.bone, o.moves, o.turns][o.g.moves[i]]; }, Uint16Array); put('skinWeight', 4, Float32Array.from(m.weight, v => v / 255), 0, (o, r, p) => { for (let i = 0; i < o.g.n; i++) r[p + i * 4] = 1; });
  const ix = new Uint16Array(m.tris * 3 + a + guns.reduce((n, o) => n + o.g.tris * 3, 0)); ix.set(m.index); for (let i = 0; i < a; i++) ix[m.tris * 3 + i] = V + i; let p = m.tris * 3 + a, v = V + a; for (const o of guns) { for (let i = 0; i < o.g.tris * 3; i++) ix[p + i] = o.g.index[i] + v; p += o.g.tris * 3; v += o.g.n; } out.setIndex(new THREE.BufferAttribute(ix, 1)); return out;
}
