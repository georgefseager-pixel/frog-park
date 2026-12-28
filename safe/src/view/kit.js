// Shapes, and a builder that melts lots of them into one mesh with painted corners.
import * as THREE from 'three';
import { MAT } from './shade.js';

const cache = new Map(), memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const poly = (faces) => {   // flat faces of a convex solid round the origin, any winding
  const pos = [], nor = [], a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  for (let f of faces) { a.subVectors(f[1], f[0]); b.subVectors(f[2], f[0]); n.crossVectors(a, b).normalize(); const c = f.reduce((s, v) => s.add(v), new THREE.Vector3()); if (n.dot(c) < 0) { f = [...f].reverse(); n.negate(); } for (let k = 1; k < f.length - 1; k++) for (const v of [f[0], f[k], f[k + 1]]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
};
// a box with its edges shaved off, so they catch the light. top: scales the top face in (x, z) for a taper
export const box = (w, h, d, c = 0.04, top = [1, 1]) => memo(`b${w},${h},${d},${c},${top}`, () => {
  c = Math.min(c, w / 2.01, h / 2.01, d / 2.01); const X = w / 2, Y = h / 2, Z = d / 2, V = (x, y, z) => new THREE.Vector3(x * (y > 0 ? top[0] : 1), y, z * (y > 0 ? top[1] : 1));
  const px = (sx, sy, sz) => V(sx * X, sy * (Y - c), sz * (Z - c)), py = (sx, sy, sz) => V(sx * (X - c), sy * Y, sz * (Z - c)), pz = (sx, sy, sz) => V(sx * (X - c), sy * (Y - c), sz * Z), F = [], S = [-1, 1];
  for (const s of S) { F.push([px(s, -1, -1), px(s, 1, -1), px(s, 1, 1), px(s, -1, 1)], [py(-1, s, -1), py(1, s, -1), py(1, s, 1), py(-1, s, 1)], [pz(-1, -1, s), pz(1, -1, s), pz(1, 1, s), pz(-1, 1, s)]); }
  if (c > 0.0001) { for (const a of S) for (const b of S) { F.push([px(a, b, -1), px(a, b, 1), py(a, b, 1), py(a, b, -1)], [px(a, -1, b), px(a, 1, b), pz(a, 1, b), pz(a, -1, b)], [py(-1, a, b), py(1, a, b), pz(1, a, b), pz(-1, a, b)]); for (const k of S) F.push([px(a, b, k), py(a, b, k), pz(a, b, k)]); } }
  return poly(F);
});
export const cyl = (rt, rb, h, n = 10, flat = false) => memo(`c${rt},${rb},${h},${n},${flat}`, () => { const g = new THREE.CylinderGeometry(rt, rb, h, n).toNonIndexed(); if (flat) g.computeVertexNormals(); return g; });
export const ball = (r, n = 12, m = 9) => memo(`s${r},${n},${m}`, () => new THREE.SphereGeometry(r, n, m).toNonIndexed());
export const rock = (r, d = 0) => memo(`i${r},${d}`, () => { const g = new THREE.IcosahedronGeometry(r, d); return g.index ? g.toNonIndexed() : g; });
export const pill = (r, l, n = 8) => memo(`p${r},${l},${n}`, () => new THREE.CapsuleGeometry(r, l, 4, n).toNonIndexed());
export const ring = (r, t, n = 16, arc = Math.PI * 2) => memo(`t${r},${t},${n},${arc}`, () => new THREE.TorusGeometry(r, t, 6, n, arc).toNonIndexed());
// a flat shape from [x, y] points, given a thickness (front faces +z)
export const slab = (pts, t = 0.04) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); return g.index ? g.toNonIndexed() : g; };
// one half of a cloak: a rounded panel hanging from the origin, bellied out behind (-z). lean: how far the bottom swings to +x
export const drape = (w, h, lean = 0, t = 0.012) => memo(`d${w},${h},${lean},${t}`, () => {
  const n = 6, m = 11, at = (i, j, back) => { const u = i / n * 2 - 1, v = Math.sin(j / m * Math.PI / 2), half = w / 2 * Math.min(1, 0.5 + v * 1.15) * Math.sqrt(Math.max(0.03, 1 - Math.max(0, (v - 0.6) / 0.4) ** 2)), fold = Math.sin(u * 5 + v * 2) * 0.012 * v; return new THREE.Vector3(u * half + lean * v * v, -h * v, -0.09 * Math.sin(v * 2.4) - 0.045 * (1 - u * u) * v + fold - (back ? t : 0)); }, pos = [], tri = (...p) => p.forEach(q => pos.push(q.x, q.y, q.z));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const back of [false, true]) { const [a, b, c, d] = [at(i, j, back), at(i + 1, j, back), at(i + 1, j + 1, back), at(i, j + 1, back)]; if (back) { tri(a, b, c); tri(a, c, d); } else { tri(a, c, b); tri(a, d, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
});
// a sheet of cloth. f(u, v) gives [x, y, z, how light it is]; u goes across and v goes down, both 0 to 1. It has an edge all round, so it gets an outline
export const cloth = (key, f, n, m, t = 0.01) => memo(`c${key}`, () => {
  const V3 = (u, v) => new THREE.Vector3(...f(u, v)), P = [], pos = [], tint = [], put = (...q) => q.forEach(([i, j, b]) => { const c = P[i][j]; pos.push(...c[b]); tint.push(b ? c[2] * 0.9 : c[2]); });
  for (let i = 0; i <= n; i++) { P.push([]); for (let j = 0; j <= m; j++) { const u = i / n, v = j / m, e = 0.01, c = V3(u, v), h = V3(Math.min(1, u + e), v).sub(V3(Math.max(0, u - e), v)).cross(V3(u, Math.min(1, v + e)).sub(V3(u, Math.max(0, v - e)))).normalize().multiplyScalar(t / 2); P[i].push([c.clone().add(h).toArray(), c.clone().sub(h).toArray(), f(u, v)[3] ?? 1]); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const b of [0, 1]) { const q = [[i, j, b], [i + 1, j, b], [i + 1, j + 1, b], [i, j + 1, b]]; if (b) q.reverse(); put(q[0], q[1], q[2], q[0], q[2], q[3]); }
  const rim = (a, b) => put([...a, 0], [...a, 1], [...b, 1], [...a, 0], [...b, 1], [...b, 0]); for (let i = 0; i < n; i++) { rim([i, 0], [i + 1, 0]); rim([i + 1, m], [i, m]); } for (let j = 0; j < m; j++) { rim([0, j + 1], [0, j]); rim([n, j], [n, j + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 1)); g.computeVertexNormals();
  const N = g.attributes.normal, sum = new Map(), k = i => pos.slice(i * 3, i * 3 + 3).map(q => Math.round(q * 1e4)).join(); for (let i = 0; i < N.count; i++) { const s = sum.get(k(i)) || sum.set(k(i), new THREE.Vector3()).get(k(i)); s.add(new THREE.Vector3().fromBufferAttribute(N, i)); } for (let i = 0; i < N.count; i++) { const s = sum.get(k(i)).clone().normalize(); N.setXYZ(i, s.x, s.y, s.z); } return g;
});
export const spin = (pts, n = 12) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).toNonIndexed();

const M = new THREE.Matrix4(), N = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), v = new THREE.Vector3(), C = new THREE.Color();
export class Build {
  constructor(bones) { this.pos = []; this.nor = []; this.col = []; this.glow = []; this.fat = []; this.bone = bones ? [] : null; this.bones = bones; this.base = new THREE.Matrix4(); this.uv = null; }
  // o: p position, r turn (radians), s size, glow, bone, shade (how much darker the bottom is)
  add(geo, color, o = {}) {
    const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s;
    M.compose(P.set(...p), Q.setFromEuler(E.set(...r)), S.set(...s)); if (this.bones) M.premultiply(this.bones[o.bone || 0].matrixWorld); else M.premultiply(this.base);
    N.getNormalMatrix(M); const A = geo.attributes.position, B = geo.attributes.normal, T = geo.attributes.tint, flip = M.determinant() < 0; C.set(color);
    let lo = 1e9, hi = -1e9; const start = this.pos.length / 3, shade = o.shade ?? 0.22, soft = new Map();
    for (let i = 0; i < A.count; i++) { const k = flip ? i - (i % 3) + (2 - (i % 3)) : i; v.fromBufferAttribute(A, k).applyMatrix4(M); this.pos.push(v.x, v.y, v.z); if (v.y < lo) lo = v.y; if (v.y > hi) hi = v.y; v.fromBufferAttribute(B, k).applyMatrix3(N).normalize(); this.nor.push(v.x, v.y, v.z); this.glow.push(o.glow || 0); if (this.bone) this.bone.push(o.bone || 0); }
    for (let i = start; i < this.pos.length / 3; i++) {
      const y = (this.pos[i * 3 + 1] - lo) / (hi - lo || 1), f = (1 - shade * (1 - y)) * (T ? T.getX(flip ? (i - start) - ((i - start) % 3) + (2 - ((i - start) % 3)) : i - start) : 1); this.col.push(C.r * f, C.g * f, C.b * f);
      const key = this.pos.slice(i * 3, i * 3 + 3).map(q => Math.round(q * 500)).join(); const e = soft.get(key) || soft.set(key, [0, 0, 0]).get(key); for (let k = 0; k < 3; k++) e[k] += this.nor[i * 3 + k];
    }
    for (let i = start; i < this.pos.length / 3; i++) { const e = soft.get(this.pos.slice(i * 3, i * 3 + 3).map(q => Math.round(q * 500)).join()), l = Math.hypot(...e) || 1, k = o.noInk ? 0 : 1; this.fat.push(e[0] / l * k, e[1] / l * k, e[2] / l * k); }
    return this;
  }
  at(x, y, z, ry = 0, s = 1) { this.base.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), S.set(s, s, s)); return this; }
  geometry() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.pos, 3); f('normal', this.nor, 3); f('color', this.col, 3); f('glow', this.glow, 1); f('fat', this.fat, 3);
    if (this.bone) { const n = this.bone.length, a = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = this.bone[i]; w[i * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    return g;
  }
  mesh(o = {}) {
    const g = this.geometry(), grp = new THREE.Group(), m = new THREE.Mesh(g, o.mat || MAT.city); m.castShadow = o.cast ?? true; m.receiveShadow = true; grp.add(m); grp.body = m;
    if (o.ink !== false) { const l = new THREE.Mesh(g, MAT.ink); grp.add(l); grp.line = l; } return grp;
  }
}
// give back everything a thing was using on the graphics chip. Shapes that are shared just get sent again the next time they're drawn
export const free = top => top.traverse(o => { o.geometry?.dispose(); o.skeleton?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) if (m?.map) { if (!m.map.keep) m.map.dispose(); m.dispose(); } });
// signs and posters: words painted on a flat board
export function board(w, h, paint, o = {}) {
  const px = o.px || 128, c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); paint(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(w, h); g.setAttribute('glow', new THREE.Float32BufferAttribute(Array(4).fill(o.glow ?? 0.25), 1));
  const m = new THREE.Mesh(g, o.mat ? o.mat(t) : null); return m;
}
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
