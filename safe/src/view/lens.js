// Finds somewhere to put a street-level camera: tries the shots it would like, in order, and takes the first with nothing in the way.
import * as THREE from 'three';
import { MAT } from './shade.js';
const ray = new THREE.Raycaster(), A = new THREE.Vector3(), B = new THREE.Vector3();
export class Lens {
  constructor(stage, city, level) { this.st = stage; this.city = city; this.level = level; this.flip = 1; const stubs = new Set(); for (const h of city.houses) h.stub.traverse(o => stubs.add(o)); this.solid = []; city.group.updateMatrixWorld(true); city.group.traverse(o => { if (o.isMesh && !stubs.has(o) && o.material === MAT.city) { let p = o, prop = null; while (p) { if (city.props.includes(p)) prop = p; p = p.parent; } this.solid.push({ o, prop }); } }); }
  // nothing solid between two points, and a little room behind the second
  clear(a, b, room = 0.3) { A.set(...a); B.set(...b).sub(A); const d = B.length(); ray.set(A, B.normalize()); ray.near = 0.02; ray.far = d + room; for (const s of this.solid) if ((!s.prop || !s.prop.broken) && ray.intersectObject(s.o, false).length) return false; return true; }
  // the first solid thing along a line, for a round that missed
  first(a, dir, far) { A.set(...a); ray.set(A, B.set(...dir).normalize()); ray.near = 0.02; ray.far = far; let best = null; for (const s of this.solid) if (!s.prop || !s.prop.broken) for (const h of ray.intersectObject(s.o, false)) if (!best || h.distance < best.distance) best = h; return best && best.point.toArray(); }
  // would a camera going straight from one to the other go through a building?
  walled(a, b) { A.set(...a); B.set(...b).sub(A); const d = B.length(); ray.set(A, B.normalize()); ray.near = 0; ray.far = d; return this.solid.some(s => !s.prop && ray.intersectObject(s.o, false).length > 0); }
  // somebody in view properly: their middle, and either side of it
  whole(p, at) { const dx = at[0] - p[0], dz = at[2] - p[2], d = Math.hypot(dx, dz) || 1, r = 0.27; return this.clear(p, at) && [r, -r].every(q => this.clear([p[0] - dz / d * q, p[1] - 0.1, p[2] + dx / d * q], at, 0)); }
  floor(p, at) { const dx = at[0] - p[0], dz = at[2] - p[2], d = Math.hypot(dx, dz) || 1; return [0, 0.8, -0.8].every(q => this.clear([p[0] - dz / d * q, p[1], p[2] + dx / d * q], at)); }
  // list: shots. see: { S, T }, the points that must be in view (each shot says which it needs). crowd: people who shouldn't be stood in front of the camera
  pick(list, see, crowd = []) {
    for (const s of list) { const need = [...(s.need || { front: 'S', hit: 'T', past: 'T', wide: 'T' }[s.kind] || 'ST')].map(k => see[k]).filter(Boolean);
      const at = typeof s.at === 'function' ? s.at(0) : s.at; if (at[1] < 0.15) at[1] = 0.15; if (crowd.some(p => need.some(q => near(p, at, q) < 0.42))) continue;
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
