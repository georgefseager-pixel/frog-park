// Finds somewhere to put a street-level camera: tries the shots it would like, in order, and takes the first with nothing in the way.
import * as THREE from 'three';
import { MAT } from './shade.js';
// Everything solid in the street, cut into triangles and sorted by which tile it's over, so a line only has to be tested against what it passes
class Grid {
  constructor(solid) {
    const v = new THREE.Vector3(), M = new THREE.Matrix4(), T = [], own = []; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    solid.forEach((s, n) => { const g = s.o.geometry, P = g.attributes.position, I = g.index, count = I ? I.count : P.count; for (let k = 0; k < (s.o.isInstancedMesh ? s.o.count : 1); k++) { if (s.o.isInstancedMesh) { s.o.getMatrixAt(k, M); M.premultiply(s.o.matrixWorld); } else M.copy(s.o.matrixWorld); for (let i = 0; i < count; i++) { v.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(M); T.push(v.x, v.y, v.z); } for (let i = 0; i < count / 3; i++) own.push(n); } });
    this.t = new Float32Array(T); this.own = new Uint16Array(own); this.solid = solid; for (let i = 0; i < T.length; i += 3) { x0 = Math.min(x0, T[i]); x1 = Math.max(x1, T[i]); z0 = Math.min(z0, T[i + 2]); z1 = Math.max(z1, T[i + 2]); }
    this.x0 = Math.floor(x0); this.z0 = Math.floor(z0); this.w = Math.floor(x1) - this.x0 + 1; this.h = Math.floor(z1) - this.z0 + 1; const cells = Array.from({ length: this.w * this.h }, () => []);
    for (let n = 0; n < own.length; n++) { const i = n * 9, a = q => Math.floor(Math.min(T[i + q], T[i + 3 + q], T[i + 6 + q])), b = q => Math.floor(Math.max(T[i + q], T[i + 3 + q], T[i + 6 + q])); for (let z = a(2) - this.z0; z <= b(2) - this.z0; z++) for (let x = a(0) - this.x0; x <= b(0) - this.x0; x++) cells[z * this.w + x].push(n); }
    this.cells = cells.map(c => c.length ? new Uint32Array(c) : null); this.seen = new Uint32Array(own.length); this.stamp = 0;
  }
  // how far along `d` (one long) from `o` the first solid thing is, or 0 for nothing. any: the first one found will do. fixed: only what can't be broken
  hit(o, d, near, far, any, fixed) {
    const { t, own, solid, cells, w, h, seen } = this, stamp = ++this.stamp, [ox, oy, oz] = o, [dx, dy, dz] = d; let best = 0, x = Math.floor(ox) - this.x0, z = Math.floor(oz) - this.z0; const sx = dx < 0 ? -1 : 1, sz = dz < 0 ? -1 : 1, ax = Math.abs(1 / dx), az = Math.abs(1 / dz); let nx = dx ? (dx < 0 ? ox - Math.floor(ox) : Math.floor(ox) + 1 - ox) * ax : Infinity, nz = dz ? (dz < 0 ? oz - Math.floor(oz) : Math.floor(oz) + 1 - oz) * az : Infinity;
    for (let from = 0; from <= far && !(best && best < from);) {
      const c = x >= 0 && z >= 0 && x < w && z < h && cells[z * w + x];
      if (c) for (let q = 0; q < c.length; q++) {
        const n = c[q]; if (seen[n] === stamp) continue; seen[n] = stamp; const s = solid[own[n]].prop; if (s && (fixed || s.broken)) continue; const i = n * 9;
        const ex = t[i + 3] - t[i], ey = t[i + 4] - t[i + 1], ez = t[i + 5] - t[i + 2], fx = t[i + 6] - t[i], fy = t[i + 7] - t[i + 1], fz = t[i + 8] - t[i + 2], px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (det < 1e-9) continue;   // the back of something doesn't count
        const rx = ox - t[i], ry = oy - t[i + 1], rz = oz - t[i + 2], u = rx * px + ry * py + rz * pz; if (u < 0 || u > det) continue; const qx = ry * ez - rz * ey, qy = rz * ex - rx * ez, qz = rx * ey - ry * ex, v = dx * qx + dy * qy + dz * qz; if (v < 0 || u + v > det) continue; const k = (fx * qx + fy * qy + fz * qz) / det;
        if (k >= near && k <= far && (!best || k < best)) { best = k; if (any) return k; }
      }
      if (nx < nz) { from = nx; nx += ax; x += sx; } else { from = nz; nz += az; z += sz; } if (from === Infinity) break;
    }
    return best;
  }
}
const line = (a, b) => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(...v) || 1e-6; return [v.map(q => q / d), d]; };
export class Lens {
  constructor(stage, city, level) { this.st = stage; this.city = city; this.level = level; this.flip = 1; const stubs = new Set(); for (const h of city.houses) h.stub.traverse(o => stubs.add(o)); this.solid = []; city.group.updateMatrixWorld(true); city.group.traverse(o => { if (o.isMesh && !stubs.has(o) && o.material === MAT.city) { let p = o, prop = null; while (p) { if (city.props.includes(p)) prop = p; p = p.parent; } this.solid.push({ o, prop }); } }); this.grid = new Grid(this.solid); }
  // nothing solid between two points, and a little room behind the second
  clear(a, b, room = 0.3) { const [d, L] = line(a, b); return !this.grid.hit(a, d, 0.02, L + room, true); }
  // the first solid thing along a line, for a round that missed
  first(a, dir, far) { const [d] = line([0, 0, 0], dir), k = this.grid.hit(a, d, 0.02, far); return k ? a.map((v, i) => v + d[i] * k) : null; }
  // would a camera going straight from one to the other go through a building?
  walled(a, b) { const [d, L] = line(a, b); return !!this.grid.hit(a, d, 0, L, true, true); }
  // somebody in view properly: their middle, and either side of it
  whole(p, at) { const dx = at[0] - p[0], dz = at[2] - p[2], d = Math.hypot(dx, dz) || 1, r = 0.27; return this.clear(p, at) && [r, -r].every(q => this.clear([p[0] - dz / d * q, p[1] - 0.1, p[2] + dx / d * q], at, 0)); }
  floor(p, at) { const dx = at[0] - p[0], dz = at[2] - p[2], d = Math.hypot(dx, dz) || 1; return [0, 0.8, -0.8].every(q => this.clear([p[0] - dz / d * q, p[1], p[2] + dx / d * q], at)); }
  // is this inside a phone box, a bus or a shelter? You can see out through the glass of one, so nothing else notices
  inside(at) { return this.level.props.some((p, n) => { const x = at[0] - p.x, z = at[2] - p.z; return x > -0.12 && z > -0.12 && x < p.w + 0.12 && z < p.d + 0.12 && p.h >= 1.2 && at[1] < 2.6 && !this.city.props[n]?.broken; }); }
  // list: shots. see: { S, T }, the points that must be in view (each shot says which it needs). crowd: people who shouldn't be stood in front of the camera
  pick(list, see, crowd = []) {
    for (const s of list) { const need = [...(s.need || { front: 'S', hit: 'T', past: 'T', wide: 'T' }[s.kind] || 'ST')].map(k => see[k]).filter(Boolean);
      const at = typeof s.at === 'function' ? s.at(0) : s.at; if (at[1] < 0.15) at[1] = 0.15; if (this.inside(at) || (s.to?.at && this.inside(s.to.at))) continue; if (crowd.some(p => need.some(q => near(p, at, q) < 0.42))) continue;
      if (s.near && !this.floor(s.near, at)) continue;   // the ground in front has to show, not the roof of a bus
      if (need.every(p => this.whole(p, at)) && (!s.to?.at || (this.clear(at, s.to.at, 0.2) && need.every(p => this.whole(p, s.to.at))))) return s;
    }
    return null;
  }
  frame(S, T) { const dx = T[0] - S[0], dz = T[2] - S[2], d = Math.hypot(dx, dz) || 1, u = [dx / d, 0, dz / d]; return { u, r: [-u[2], 0, u[0]], d }; }
  // from p: `a` forward along the line, `b` to the side, at height y above p
  put(p, f, a, b, y) { return [p[0] + f.u[0] * a + f.r[0] * b, p[1] + y, p[2] + f.u[2] * a + f.r[2] * b]; }

  // ---- shots of somebody at S (feet) firing at T (feet). th: how tall the target is ----
  shoulder(S, T, th) { const f = this.frame(S, T), w = this.st.wide, out = []; for (const [q, back, up] of [[1, 1, 0], [-1, 1, 0], [1, 0.8, 0.35], [-1, 0.8, 0.35], [1, 1.25, 0.9], [-1, 1.25, 0.9]]) { const s = q * this.flip; out.push({ kind: 'shoulder', fov: w ? 36 : 50, at: this.put(S, f, (w ? -1.7 : -2.05) * back, s * (w ? 0.72 : 0.54), (w ? 1.38 : 1.7) + up), look: this.put(T, f, 0, -s * Math.min(0.5, f.d * 0.05), th * 0.62), to: { at: this.put(S, f, (w ? -1.45 : -1.85) * back, s * (w ? 0.68 : 0.52), (w ? 1.36 : 1.66) + up), fov: w ? 32 : 45 } }); } return out; }
  front(S, T, big = 1, long = 0) { const f = this.frame(S, T), w = this.st.wide, out = []; for (const q of [1, -1]) for (const [a0, b, y] of w ? [[2.0, 1.5, 0.9], [1.6, 1.75, 1.1], [2.45, 1.15, 0.6]] : [[2.5, 1.2, 0.95], [2.1, 1.45, 1.12], [2.8, 0.95, 0.62]]) { const s = q * this.flip, more = w ? 0 : Math.max(0, long - 0.75), a = a0 + more * 1.7, out1 = w ? 0.45 : 0.42 + more * 0.5; out.push({ kind: 'front', fov: (w ? 36 : 48) * big, at: this.put(S, f, a, s * b, y), look: this.put(S, f, out1, -s * 0.02, (w ? 1.1 : 1.1) * big), to: { at: this.put(S, f, a * 0.92, s * b * 0.93, y + 0.05), fov: (w ? 33 : 44) * big } }); } return out; }
  // somebody with an arm up: all of them from the knees to the hand. see needs F, their face, and H, the hand
  raised(S, T, big = 1) { const w = this.st.wide; return this.front(S, T, big).flatMap(s => [s, { ...s, at: [S[0] + (s.at[0] - S[0]) * 1.2, s.at[1] + 0.35, S[2] + (s.at[2] - S[2]) * 1.2], to: null }]).map(s => { const at = s.at, to = [S[0] + (at[0] - S[0]) * 0.93, at[1] + 0.04, S[2] + (at[2] - S[2]) * 0.93]; return { ...s, need: 'SFH', fov: w ? 47 : 52, look: [S[0], S[1] + (w ? 1.42 : 1.3) * big, S[2]], to: { at: to, fov: w ? 44 : 49 } }; }); }
  // somebody getting down low: holds on all of them until go(), then follows them down
  low(S, T) { const f = this.frame(S, T), w = this.st.wide, out = []; for (const q of [1, -1]) for (const [a, b, y] of [[2.3, 1.0, 0.9], [2.0, 1.5, 1.15], [2.6, 0.5, 1.3]]) { const s = q * this.flip; out.push({ kind: 'front', hold: 99, secs: 0.6, fov: w ? 50 : 58, at: this.put(S, f, a, s * b, y), look: this.put(S, f, 0.1, 0, w ? 1.2 : 1.16), to: { at: this.put(S, f, a * 0.86, s * b * 0.8, y - 0.1), look: this.put(S, f, 0.1, 0, w ? 0.72 : 0.68), fov: w ? 38 : 42 } }); } return out; }
  both(S, T, th) { const f = this.frame(S, T), w = this.st.wide, out = [], mid = this.put(S, f, f.d / 2, 0, Math.max(0, (T[1] - S[1]) / 2)), h = w ? 38 : 48, half = Math.atan(Math.tan(h * Math.PI / 360) * innerWidth / innerHeight), away = (f.d / 2 + 0.75) / Math.tan(half); for (const s of [this.flip, -this.flip]) for (const y of [0.85, 1.5]) out.push({ kind: 'both', fov: h, at: this.put(mid, f, -away * 0.3, s * away * 0.95, y), look: this.put(mid, f, 0, 0, 0.72), to: { at: this.put(mid, f, -away * 0.24, s * away * 0.86, y) } }); return out; }
  // the target, from the shooter's side, or past it with the shooter in the distance
  hit(S, T, th, size = 1) { const f = this.frame(S, T), w = this.st.wide, out = [], m = (w ? 1 : 1.15) * size; for (const q of [1, -1]) { const s = q * this.flip; out.push({ kind: 'hit', fov: w ? 36 : 46, at: this.put(T, f, -2.1 * m, s * 1.0 * m, 0.5 + th * 0.28), look: this.put(T, f, 0.1, 0, th * 0.55), to: { at: this.put(T, f, -1.85 * m, s * 1.15 * m, 0.45 + th * 0.28) } }, { kind: 'past', fov: w ? 38 : 48, at: this.put(T, f, 1.9 * m, s * 0.8 * m, 0.4 + th * 0.35), look: this.put(T, f, -0.5, 0, th * 0.55 + 0.06), to: { at: this.put(T, f, 1.7 * m, s * 0.9 * m, 0.36 + th * 0.35) } }); } for (const s of [1, -1]) out.push({ kind: 'hit', fov: w ? 36 : 46, at: this.put(T, f, -2.4 * m, s * 0.6, 1.9 + th * 0.3), look: this.put(T, f, 0, 0, th * 0.5) }); return out; }
  // a wider look at a patch of ground, seen from the caster's side
  wide(S, C, r) { const f = this.frame(S, C), w = this.st.wide, out = [], d = (w ? 2.6 : 3.4) + r * (w ? 1.5 : 1.7), n = this.flip; for (const [y, k] of [[1.3, 1], [2.3, 1], [2.9, 0.8]]) for (const [a, b] of [[-0.9, n * 0.45], [-0.9, -n * 0.45], [-0.3, n * 0.95], [-0.3, -n * 0.95], [0.85, n * 0.5], [0.85, -n * 0.5]]) { const at = this.put(C, f, d * k * a, d * k * b, y), q = 1.1 / Math.hypot(at[0] - C[0], at[2] - C[2]); out.push({ kind: 'wide', fov: w ? 38 : 50, at, near: [C[0] + (at[0] - C[0]) * q, C[1] + 0.12, C[2] + (at[2] - C[2]) * q], look: this.put(C, f, 0, 0, 0.45), to: { at: this.put(C, f, d * k * a * 1.07, d * k * b * 0.88, y + 0.15) } }); } return out; }
}
function near(p, a, b) { const dx = b[0] - a[0], dz = b[2] - a[2], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / L)); return Math.hypot(p[0] - a[0] - dx * t, p[2] - a[2] - dz * t); }
