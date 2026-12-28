// Keeps people out of themselves. Everybody's a different shape, so a pose that rests a hand on one person's knee puts it through somebody else's.
// Each body is measured once: how thick the arms and legs are along their length, how far the chest sticks out, how big the head is. Then hands, elbows
// and crossed legs get pushed out to where the armour stops. Only used in the S.A.F.E. House: put a Skin on rig.skin.
import * as THREE from 'three'; import { BONES } from './rig.js';
const N = Object.fromEntries(BONES.map((n, i) => [n, i])), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BINS = 6, CELL = 0.05, max = Math.max, min = Math.min, clamp = (v, a, b) => max(a, min(b, v)), DOWN = V(0, -1, 0);
const pick = (l, q) => l.length ? l.sort((a, b) => a - b)[Math.floor((l.length - 1) * q)] : 0;
function measure(rig) {
  const g = rig.body.geometry.attributes, f = rig.fit, j = rig.d.model.joints, J = k => V(...j[k]), n = g.position.count, on = {}, S = f.H + 0.04, v = V(); for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const q = g.skinWeight.getComponent(i, k); if (q > w) { w = q; b = g.skinIndex.getComponent(i, k); } } (on[b] ||= []).push(V().fromBufferAttribute(g.position, i)); }
  const thick = (names, A, B, q) => { const d = B.clone().sub(A), L = d.lengthSq(), bin = Array.from({ length: BINS }, () => []); for (const k of names) for (const p of on[N[k]] || []) { const t = v.copy(p).sub(A).dot(d) / L; if (t < -0.12 || t > 1.12) continue; bin[clamp(Math.floor(t * BINS), 0, BINS - 1)].push(v.copy(d).multiplyScalar(t).add(A).distanceTo(p)); } const r = bin.map(l => pick(l, q)); for (let k = 0; k < BINS; k++) r[k] ||= r[k - 1] || r[k + 1] || 0.05; return r; };
  const M = { thigh: thick(['legL', 'kneeL'], J('hip'), J('knee'), 0.85), shin: thick(['shinL', 'kneeL'], J('knee'), J('ankle'), 0.85), arm: thick(['armL'], J('shoulder'), J('elbow'), 0.6), fore: thick(['foreL'], J('elbow'), J('wrist'), 0.85) };
  // the trunk, as how far forward, back and out it goes at each height and across, measured from the bottom of the spine
  M.front = new Map(); M.side = new Map(); const see = p => { const a = Math.round(p.x / CELL), b = Math.round((p.y - S) / CELL), k = a + ',' + b; M.front.set(k, max(M.front.get(k) ?? -1, p.z)); (M.side.get(b) || M.side.set(b, []).get(b)).push(Math.abs(p.x)); }, ix = rig.body.geometry.index, T = new Set([N.spine, N.hips]), at = i => ix ? ix.getX(i) : i, P = i => v.fromBufferAttribute(g.position, i).clone();
  for (let i = 0, m = ix ? ix.count : n; i < m; i += 3) { if (!T.has(g.skinIndex.getX(at(i)))) continue; const a = P(at(i)), b = P(at(i + 1)), c = P(at(i + 2)), k = Math.ceil(max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / CELL * 1.5); for (let x = 0; x <= k; x++) for (let y = 0; y <= k - x; y++) see(v.copy(a).multiplyScalar(1 - (x + y) / k).addScaledVector(b, x / k).addScaledVector(c, y / k)); } for (const [k, l] of M.side) M.side.set(k, pick(l, 0.96));
  const H = on[N.head] || [], neck = J('neck'), lo = [], hi = []; for (const a of ['x', 'y', 'z']) { const l = H.map(p => p[a]); lo.push(pick(l, a === 'y' ? 0.02 : 0.06)); hi.push(pick(l, a === 'y' ? 0.85 : 0.94)); } M.head = V((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2).sub(neck); M.ball = V((hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2);
  const F = on[N.footL] || [], a = J('ankle'); M.toe = max(...F.map(p => p.z)) - a.z; M.foot = pick(F.map(p => Math.abs(p.x - a.x)), 0.85); M.sole = a.y; const e = J('elbow'), h = J('wrist'), w = h.clone().sub(e).normalize(); M.hand = min(0.085, pick((on[N.handL] || []).map(p => v.copy(p).sub(h).addScaledVector(w, -v.dot(w)).length()), 0.8)) || 0.045; return M;
}
export class Skin {
  constructor(rig) { this.r = rig; this.m = rig.d.model.shape ||= measure(rig); this.caps = []; }
  wide(p, t) { const x = clamp(t, 0, 1) * (BINS - 1), i = Math.floor(x); return p[i] + ((p[min(BINS - 1, i + 1)]) - p[i]) * (x - i); }
  chest(x, y) { const a = x / CELL, b = y / CELL, i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j, g = (p, q) => this.m.front.get(p + ',' + q) ?? -0.2; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w; }
  // a point with some thickness: how far it has to move to be clear of everything. slack: armour is allowed to touch
  push(p, r, caps, trunk, out, elbow) {
    let deep = 0; out.set(0, 0, 0); const d = this._d ||= V(), q = this._q ||= V(); r -= 0.008;
    for (const c of caps) { d.copy(c.b).sub(c.a); const t = clamp(q.copy(p).sub(c.a).dot(d) / (d.lengthSq() || 1), 0, 1); q.copy(d).multiplyScalar(t).add(c.a); d.copy(p).sub(q); const L = d.length() || 1e-4, R = (Array.isArray(c.r) ? this.wide(c.r, t) : c.r) + r - L; if (R > deep) { deep = R; out.copy(d).multiplyScalar(R / L); } }
    if (trunk) {
      const f = this.chest(p.x, p.y) + r - p.z, s = (this.m.side.get(Math.round(p.y / CELL)) || 0) + r - Math.abs(p.x); if (f > 0 && s > 0 && p.y < 0.62) { if (p.z > -0.02 && f < s * (elbow ? 0.35 : 1.6)) { if (f > deep) { deep = f; out.set(0, 0, f); } } else if (s > deep) { deep = s; out.set(Math.sign(p.x) * s, 0, 0); } }
      const h = this.head; d.copy(p).sub(h.c).applyQuaternion(h.un); const a = this.m.ball.x + r, b = this.m.ball.y + r, e = this.m.ball.z + r, k = Math.hypot(d.x / a, d.y / b, d.z / e) || 1e-3; if (k < 1) { const R = d.length() * (1 / k - 1); if (R > deep) { deep = R; out.copy(d).multiplyScalar(1 / k - 1).applyQuaternion(h.q); } }
    }
    return deep;
  }
  // the joints of two bones that end at `to`
  bend(from, to, L1, L2, pole, el, wr) { const a = V().subVectors(to, from); let d = clamp(a.length(), Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.999); a.normalize(); const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(max(0, L1 * L1 - x * x)), p = pole.clone().addScaledVector(a, -pole.dot(a)).normalize(); wr.copy(a).multiplyScalar(d).add(from); el.copy(a).multiplyScalar(x).addScaledVector(p, h).add(from); }
  // the second leg round the first. Everything here is measured from the hips
  leg(e, to, pole, foot) {
    const o = this.r.bone, f = this.r.fit, m = this.m, one = this.legOf('L'), el = V(), wr = V(), p = V(), out = V(), from = o.legR.position; for (let n = 0; n < 4; n++) { this.bend(from, to, f.thigh, f.shin, pole, el, wr); let any = 0; for (const s of [0.45, 0.8, 1, 1.4]) { if (s > 1) p.copy(foot).multiplyScalar(m.toe * 0.55).add(wr); else p.lerpVectors(el, wr, s); const d = this.push(p, s > 1 ? m.foot : this.wide(m.shin, s) * 0.85, one, false, out); if (d < 0.004) continue; any = 1; to.addScaledVector(out, 0.7 * min(1, s)); pole.addScaledVector(out, (1 - min(1, s)) * 3); } if (!any) break; }
  }
  legOf(e) { const o = this.r.bone, f = this.r.fit, m = this.m, up = o['leg' + e], low = o['shin' + e], a = up.position.clone(), q = up.quaternion.clone(), k = DOWN.clone().applyQuaternion(q).multiplyScalar(f.thigh).add(a), n = DOWN.clone().applyQuaternion(q.multiply(low.quaternion)).multiplyScalar(f.shin).add(k), t = V(0, -m.sole * 0.45, m.toe * 0.8).applyQuaternion(q.multiply(o['foot' + e].quaternion)).add(n); return [{ a, b: k, r: m.thigh }, { a: k, b: n, r: m.shin }, { a: n, b: t, r: m.foot }]; }
  // once both legs are where they're going: the legs and head as the arms see them, from the bottom of the spine
  ready() { const o = this.r.bone, un = o.spine.quaternion.clone().invert(), at = v => v.sub(o.spine.position).applyQuaternion(un); this.caps = [...this.legOf('L'), ...this.legOf('R')]; const seen = new Set(); for (const c of this.caps) for (const k of ['a', 'b']) if (!seen.has(c[k])) { seen.add(c[k]); at(c[k]); } const q = o.head.quaternion.clone(); this.head = { q, un: q.clone().invert(), c: this.m.head.clone().applyQuaternion(q).add(o.head.position) }; }
  arm(e, to, pole, soft) {
    const o = this.r.bone, f = this.r.fit, m = this.m, el = V(), wr = V(), p = V(), out = V(), from = o['arm' + e].position, reach = 1 + f.hand.length() / f.fore; for (let n = 0; n < 9; n++) {
      this.bend(from, to, f.arm, f.fore, pole, el, wr); let any = 0; for (const s of [reach, 1, 0.75, 0.5, 0.2, -0.3]) {
        if (s < 0) p.lerpVectors(from, el, 0.75); else p.lerpVectors(el, wr, s); const d = this.push(p, s < 0 ? this.wide(m.arm, 0.75) * 0.8 : s > 1 ? m.hand : this.wide(m.fore, s), this.caps, true, out, s < 0.6); if (d < 0.004) continue; any = 1; const w = clamp(s, 0, 1); to.addScaledVector(out, 0.8 * w); if (w < 1) pole.addScaledVector(out, (1 - w) * 9);
      } if (!any) break; }
  }
}
