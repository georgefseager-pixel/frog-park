// Falling over. A body is a handful of points held together by sticks: gravity pulls it down, the shot throws it, and the street stops it.
// The street is a map of how high everything is around them, made when they fall, so nobody ends up inside a car or half through a wall.
import * as THREE from 'three';

const DOWN = new THREE.Vector3(0, -1, 0), v3 = (...a) => new THREE.Vector3(...a), A = v3(), B = v3(), C = v3(), X = v3(), Y = v3(), Z = v3(), M = new THREE.Matrix4(), N = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), ONE = new THREE.Quaternion(), H = 1 / 90, rnd = k => (Math.random() - 0.5) * 2 * k;
const box = new THREE.Box3();

// ---- how high things are near a spot ----
export class Ground {
  constructor(lens, x, y, z, R = 2.7, c = 0.065) {
    const n = this.n = Math.ceil(R * 2 / c), h = this.h = new Float32Array(n * n); this.c = c; this.x0 = x - R; this.z0 = z - R; this.y = y; const top = y + 1.3, x1 = x + R, z1 = z + R, m = new THREE.Matrix4();
    const put = (px, py, pz) => { if (py > top) return; const i = Math.floor((px - this.x0) / c), j = Math.floor((pz - this.z0) / c); if (i < 0 || j < 0 || i >= n || j >= n) return; const k = j * n + i; if (py > h[k]) h[k] = py; };
    const mesh = (g, mat) => {
      if (!g.boundingBox) g.computeBoundingBox(); box.copy(g.boundingBox).applyMatrix4(mat); if (box.max.x < this.x0 || box.min.x > x1 || box.max.z < this.z0 || box.min.z > z1 || box.min.y > top || box.max.y < 0.03) return;
      const P = g.attributes.position, ix = g.index, L = ix ? ix.count : P.count, at = (v, i) => v.fromBufferAttribute(P, ix ? ix.getX(i) : i).applyMatrix4(mat);
      for (let i = 0; i < L; i += 3) { at(A, i); at(B, i + 1); at(C, i + 2); if (Math.min(A.y, B.y, C.y) > top || Math.max(A.x, B.x, C.x) < this.x0 || Math.min(A.x, B.x, C.x) > x1 || Math.max(A.z, B.z, C.z) < this.z0 || Math.min(A.z, B.z, C.z) > z1) continue;
        const s = Math.min(90, Math.ceil(Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) / (c * 0.75))); for (let a = 0; a <= s; a++) for (let b = 0; b <= s - a; b++) { const u = a / s, v = b / s, w = 1 - u - v; put(A.x * w + B.x * u + C.x * v, A.y * w + B.y * u + C.y * v, A.z * w + B.z * u + C.z * v); } }
    };
    for (const s of lens.solid) { if (s.prop?.broken) continue; if (s.o.isInstancedMesh) for (let i = 0; i < s.o.count; i++) { s.o.getMatrixAt(i, m); mesh(s.o.geometry, m.premultiply(s.o.matrixWorld)); } else mesh(s.o.geometry, s.o.matrixWorld); }
    // anywhere they couldn't have got to from where they're standing is the inside of something: fill it in
    const seen = new Uint8Array(n * n), free = k => h[k] < y + 0.3; let from = -1, best = 1e9; const mid = n >> 1; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const k = (mid + j) * n + mid + i, d = i * i + j * j; if (d < best && free(k)) { best = d; from = k; } }
    if (from >= 0) { const Q = [from]; seen[from] = 1; while (Q.length) { const k = Q.pop(), i = k % n; for (const q of [i ? k - 1 : -1, i < n - 1 ? k + 1 : -1, k - n, k + n]) if (q >= 0 && q < n * n && !seen[q] && free(q)) { seen[q] = 1; Q.push(q); } } for (let k = 0; k < n * n; k++) if (!seen[k] && free(k)) h[k] = top + 0.4; }
  }
  at(x, z) { const i = Math.max(0, Math.min(this.n - 1, Math.floor((x - this.x0) / this.c))), j = Math.max(0, Math.min(this.n - 1, Math.floor((z - this.z0) / this.c))); return this.h[j * this.n + i]; }
  // keep a ball of size r out of everything. Returns whether it's resting on something
  stop(p, r) {
    const lip = p.y + Math.min(0.1, r * 0.6), here = this.at(p.x, p.z); let sx = 0, sz = 0, up = -1;
    if (here > lip) { let best = 1e9, bx = 0, bz = 0; for (let k = 1; k < 9 && best > 1e8; k++) for (let a = 0; a < 12; a++) { const t = a * 0.5236, x = Math.cos(t) * k * 0.07, z = Math.sin(t) * k * 0.07; if (this.at(p.x + x, p.z + z) <= lip && k < best) { best = k; bx = x; bz = z; } } if (best < 1e8) { p.x += bx * 0.6; p.z += bz * 0.6; } else p.y += 0.02; } else up = here;
    for (let a = 0; a < 8; a++) { const t = a * 0.7854, cx = Math.cos(t), cz = Math.sin(t), h = this.at(p.x + cx * r, p.z + cz * r); if (h > lip) { const k = this.at(p.x + cx * r * 0.5, p.z + cz * r * 0.5) > lip ? 0.6 : 0.22; sx -= cx * k; sz -= cz * k; } else { const e = this.at(p.x + cx * r * 0.55, p.z + cz * r * 0.55); if (e <= lip && e > up) up = e; } }
    p.x += Math.max(-1, Math.min(1, sx)) * r * 0.5; p.z += Math.max(-1, Math.min(1, sz)) * r * 0.5; if (up >= 0 && p.y - r < up) { p.y = up + r; return true; } return false;
  }
}

// which way something is facing, from three of its points: l and r are its left and right, t is above them
const face = (l, r, t, out) => { X.subVectors(l, r).normalize(); Y.addVectors(l, r).multiplyScalar(-0.5).add(t); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); return out.setFromRotationMatrix(M.makeBasis(X, Y, Z)); };
const stand = (y, z, out) => { Y.copy(y).normalize(); X.crossVectors(Y, z).normalize(); Z.crossVectors(X, Y); return out.setFromRotationMatrix(M.makeBasis(X, Y, Z)); };

class Points {
  constructor(ground) { this.dead = 1; this.g = ground; this.p = []; this.o = []; this.r = []; this.w = []; this.on = []; this.sticks = []; }
  add(p, r, w = 1) { this.p.push(p.clone()); this.o.push(p.clone()); this.r.push(r); this.w.push(w); this.on.push(false); return this.p.length - 1; }
  // two points that stay `len` apart, or anywhere from lo to hi times it
  tie(a, b, len, lo = 1, hi = 1, k = 1) { this.sticks.push([a, b, len * lo, len * hi, k]); }
  push(i, x, y, z) { this.o[i].x -= x * H; this.o[i].y -= y * H; this.o[i].z -= z * H; }
  step(G, drag = 0.997) {
    const { p, o, w } = this; for (let i = 0; i < p.length; i++) { const a = p[i], b = o[i], f = this.on[i] ? this.grip?.[i] ?? 0.72 : drag, x = (a.x - b.x) * f, y = (a.y - b.y) * (a.y > b.y ? drag * this.dead : drag), z = (a.z - b.z) * f; const m = Math.min(1, 7.5 * H / (Math.hypot(x, y, z) || 1)); b.copy(a); a.x += x * m; a.y += y * m - G * H * H; a.z += z * m; }
    for (let n = 0; n < 7; n++) { for (const s of this.sticks) { const a = p[s[0]], b = p[s[1]], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6, want = d < s[2] ? s[2] : d > s[3] ? s[3] : d; if (want === d) continue; const k = (d - want) / d * s[4] / (w[s[0]] + w[s[1]]), ka = k * w[s[0]], kb = k * w[s[1]]; a.x += dx * ka; a.y += dy * ka; a.z += dz * ka; b.x -= dx * kb; b.y -= dy * kb; b.z -= dz * kb; } this.also?.(); if (n > 3) for (let i = 0; i < p.length; i++) { B.copy(p[i]); const hit = this.g.stop(p[i], this.r[i]); this.soak(i, A.subVectors(p[i], B)); this.on[i] = n > 4 ? this.on[i] || hit : hit; }
      if (n > 3 && this.mids) for (const [i, j, r] of this.mids) { const a = p[i], b = p[j]; A.addVectors(a, b).multiplyScalar(0.5); B.copy(A); this.g.stop(A, r); A.sub(B); a.add(A); b.add(A); this.soak(i, A); this.soak(j, A); } }
  }
  // being pushed out of something doesn't send you flying: it only stops you going any further in
  soak(i, d) { const l = d.length(); if (l < 1e-7) return; const a = this.p[i], b = this.o[i].add(d), v = ((a.x - b.x) * d.x + (a.y - b.y) * d.y + (a.z - b.z) * d.z) / l / l; if (v < 0) b.addScaledVector(d, v); }
  get speed() { let m = 0; for (let i = 0; i < this.p.length; i++) m = Math.max(m, this.p[i].distanceToSquared(this.o[i])); return Math.sqrt(m) / H; }
}

// Something they were holding, once they've let go of it. at: three points on it (back, front, underneath)
class Loose {
  constructor(bone, ground, at, r, v, more) { this.bone = bone; this.P = new Points(ground); this.at = at; for (const q of [...at, ...(more || [])]) { const i = this.P.add(v3(...q).applyMatrix4(bone.matrixWorld), r); this.P.push(i, v.x + rnd(0.7), v.y + rnd(0.5), v.z + rnd(0.7)); } const L = at.map(q => v3(...q)); [...at, ...(more || [])].map(q => v3(...q)).forEach((p, k, l) => l.slice(k + 1).forEach((q, n) => this.P.tie(k, k + 1 + n, p.distanceTo(q)))); this.P.also = () => { const p = this.P.p, [lo, hi] = p[0].y < p[1].y ? [p[0], p[1]] : [p[1], p[0]], x = hi.x - lo.x, z = hi.z - lo.z, d = Math.hypot(x, z); if (hi.y - lo.y > d * 0.5 && this.P.on.some(Boolean)) { const k = 0.0011 / (d + 0.02); hi.x += (d < 0.01 ? 0.02 : x) * k; hi.z += z * k; } };   // nothing balances on its end
    this.rest = stand(L[0].clone().sub(L[2]), L[1].clone().sub(L[0]), new THREE.Quaternion()).invert(); this.mid = L[0]; }
  put(inv) { const p = this.P.p; stand(A.subVectors(p[0], p[2]), B.subVectors(p[1], p[0]), q0).multiply(this.rest); N.makeRotationFromQuaternion(q0).setPosition(C.copy(this.mid).applyQuaternion(q0).negate().add(p[0])); N.premultiply(inv); N.decompose(this.bone.position, this.bone.quaternion, C); }
}

// how thick somebody is, measured off their shape: front and back of the chest and hips, and the middle and size of the head
function girth(m) {
  if (m.girth) return m.girth; const at = {}, J = m.joints, S = J.hip[1] + 0.04, N = J.neck, name = { 0: 'hips', 1: 'spine', 2: 'head' }, pick = (l, k) => { l.sort((a, b) => a - b); return l[Math.floor((l.length - 1) * k)]; };
  for (let i = 0; i < m.n; i++) { let k = 0; for (let j = 1; j < 4; j++) if (m.weight[i * 4 + j] > m.weight[i * 4 + k]) k = j; const n = name[m.bone[i * 4 + k]]; if (!n) continue; const o = at[n] ||= [[], [], []]; for (let j = 0; j < 3; j++) o[j].push(m.pos[i * 3 + j]); }
  const h = at.head, c = [0, (pick(h[1], 0.04) + pick(h[1], 0.96)) / 2 - N[1], (pick(h[2], 0.04) + pick(h[2], 0.96)) / 2 - N[2]], size = Math.min(0.24, ((pick(h[0], 0.96) - pick(h[0], 0.04)) + (pick(h[1], 0.96) - pick(h[1], 0.04)) + (pick(h[2], 0.96) - pick(h[2], 0.04))) / 6 * 1.04); void S;
  return m.girth = { front: pick(at.spine[2], 0.93), back: pick(at.spine[2], 0.05), hipF: pick(at.hips[2], 0.93), hipB: pick(at.hips[2], 0.06), head: c, size };
}

// the same for a figure made of blocks, and for an Ant its tail and its wings as well
const blocky = r => r.shapeOf ||= (() => {
  const g = r.body.geometry, P = g.attributes.position, S = g.attributes.skinIndex, inv = r.body.skeleton.boneInverses, bones = r.body.skeleton.bones, by = {}, at = n => by[n] || []; for (let i = 0; i < P.count; i++) { const k = S.getX(i); (by[bones[k].name || k] ||= []).push(v3().fromBufferAttribute(P, i).applyMatrix4(inv[k])); }
  const idx = n => at(bones[bones.indexOf(r.bone[n])]?.name || bones.indexOf(r.bone[n])), far = (l, f) => l.reduce((m, v) => f(v) > f(m) ? v : m, l[0]), out = {}, h = idx('head'); if (h.length) { const c = v3(), s = 0.5; let R = 0; for (const v of h) c.add(v); c.multiplyScalar(1 / h.length); const d = h.map(v => v.distanceTo(c)).sort((a, b) => a - b); R = d[Math.floor(d.length * s)] * 1.08; out.head = c.toArray(); out.size = R; }
  const tail = far(idx('hips'), v => -v.z - v.y * 0.6); if (tail && -tail.z - tail.y * 0.6 > 0.34) out.tail = tail.toArray().map((q, i) => i ? q * 0.93 : 0);
  if (r.free) for (const n of ['wingL', 'wingR']) { const l = idx(n); if (l.length < 9) continue; const tip = far(l, v => v.length()), u = tip.clone().normalize(), edge = far(l, v => { const k = v.dot(u); return A.copy(v).addScaledVector(u, -k).length() + v.y * -0.3; }); if (tip.length() > 0.3) (out.wings ||= []).push([n, tip.clone(), edge.clone()]); }
  return out;
})();

export class Rag {
  // push: which way they were hit, [x, z]. blow: how hard. now: already on the ground, for a fight picked up again
  constructor(a, lens, { push = [0, 0], blow = 0.6, now = false, up = 0.5 } = {}) {
    const r = this.r = a.rig, b = r.bone, d = r.d, f = r.fit; this.a = a; r.springs(9); a.nudge = null; a.pop = 0; r.tip.rotation.set(0, 0, 0); r.tip.position.y = 0; a.g.scale.setScalar(1); a.g.updateMatrixWorld(true); this.t = 0;
    const s = this.size = f ? 1 : d.hip / 0.6 * 0.86, g = this.g = new Ground(lens, a.g.position.x, a.y, a.g.position.z, 2.7 * Math.max(1, s * 0.9)), P = this.P = new Points(g), F = f && girth(d.model), O = f ? {} : blocky(r), W = (n, q) => b[n].localToWorld(v3(...q)), len = (n, i) => f ? f[n] : d[{ thigh: 'thigh', shin: 'shin', arm: 'arm', fore: 'fore' }[n]];
    const hip = b.legL.position, sh = b.armL.position, hd = b.head.scale.y * (f ? 1 : s), waist = 0.13 * s, back = F ? Math.max(-F.back, d.cloak || d.tails ? 0.02 - d.model.back : 0) - 0.05 : 0.09 * s, chest = F ? F.front - 0.05 : 0.07 * s, deep = F ? Math.min(0.15, (F.hipF - F.hipB) / 2) : 0.1 * s, hz = F ? (F.hipF + F.hipB) / 2 : 0, L = this.local = { hL: [hip.x, 0, hip.z], hR: [-hip.x, 0, hip.z], wH: [0, 0.04 + waist, 0], wS: [0, waist, 0], sL: sh.toArray(), sR: [-sh.x, sh.y, sh.z], n: b.head.position.toArray(), B: [0, sh.y * 0.72, -back], C: [0, sh.y * 0.66, chest], b: [0, sh.y * 0.2, -back * 0.9], Z: [0, -0.02, hz] };
    const i = this.i = {}; i.hL = P.add(W('hips', L.hL), 0.095 * s, 0.6); i.hR = P.add(W('hips', L.hR), 0.095 * s, 0.6); i.Z = P.add(W('hips', L.Z), deep, 0.6); i.b = P.add(W('spine', L.b), 0.05 * s, 0.7); i.W = P.add(W('spine', L.wS), 0.11 * s, 0.55); i.n = P.add(W('spine', L.n), 0.07 * s, 0.7); i.sL = P.add(W('spine', L.sL), 0.09 * s, 0.7); i.sR = P.add(W('spine', L.sR), 0.09 * s, 0.7); i.B = P.add(W('spine', L.B), 0.05 * s, 0.7); i.C = P.add(W('spine', L.C), 0.05 * s, 0.7);
    this.top = F ? F.head.map(q => q * hd) : O.head && r.free ? O.head.map((q, k) => k ? q * b.head.scale.y : 0) : [0, 0.165 * hd, 0]; this.nose = [0, this.top[1] - 0.04 * hd, this.top[2] + 0.12 * hd]; i.H = P.add(W('head', this.top.map(q => q / b.head.scale.y)), F ? F.size * 0.93 * hd : O.size && r.free ? O.size * b.head.scale.y : 0.155 * hd, 0.8); i.F = P.add(W('head', this.nose.map(q => q / b.head.scale.y)), 0.06 * hd, 0.9);
    for (const e of ['L', 'R']) { i['e' + e] = P.add(W('fore' + e, [0, 0, 0]), 0.055 * s, 1); i['w' + e] = P.add(W('fore' + e, [0, -len('fore') - 0.05 * s, 0]), 0.045 * s, 1.2); i['k' + e] = P.add(W('shin' + e, [0, 0, 0]), 0.075 * s, 1); i['a' + e] = P.add(W('shin' + e, [0, -len('shin'), 0]), (f ? 0.085 : 0.06) * s, 1); if (f) i['t' + e] = P.add(W('foot' + e, this.toe = [0, -f.sole + 0.045, 0.14]), 0.045, 1.2); }
    const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), solid = l => l.forEach(([x, p], k) => l.slice(k + 1).forEach(([y, q]) => P.tie(i[x], i[y], D(p, q)))), T = (x, y, l, lo, hi, k) => P.tie(i[x], i[y], l, lo, hi, k);
    solid([['W', L.wS], ['n', L.n], ['sL', L.sL], ['sR', L.sR], ['B', L.B], ['C', L.C], ['b', L.b]]); solid([['hL', L.hL], ['hR', L.hR], ['W', L.wH], ['Z', L.Z]]); solid([['n', [0, 0, 0]], ['H', this.top], ['F', this.nose]]);
    const near = D(L.hL, [L.sL[0], L.sL[1] + 0.04, L.sL[2]]), far = D(L.hL, [L.sR[0], L.sR[1] + 0.04, L.sR[2]]), hS = [L.n[0], L.n[1] + this.top[1], L.n[2]], fS = [0, L.n[1] + this.nose[1], L.n[2] + this.nose[2]]; for (const e of ['L', 'R']) { const o = e === 'L' ? 'R' : 'L'; T('h' + e, 's' + e, near, 0.7, 1.03); T('h' + e, 's' + o, far, 0.72, 1.05); T('H', 's' + e, D(hS, L['s' + e]), 0.86, 1.16); T('F', 's' + e, D(fS, L['s' + e]), 0.86, 1.1);
      T('s' + e, 'e' + e, len('arm')); T('e' + e, 'w' + e, len('fore') + 0.05 * s); T('s' + e, 'w' + e, len('arm') + len('fore') + 0.05 * s, 0.42, 1); T('e' + e, 'W', 0.2 * s, 1, 9); T('w' + e, 'C', 0.16 * s, 1, 9); T('w' + e, 'W', 0.18 * s, 1, 9); T('w' + e, 'H', 0.2 * s, 1, 9);
      T('h' + e, 'k' + e, len('thigh')); T('k' + e, 'a' + e, len('shin')); T('h' + e, 'a' + e, len('thigh') + len('shin'), 0.42, 0.995); T('k' + e, 'C', len('thigh') * 1.1, 0.85, 9); T('k' + e, 'h' + o, Math.hypot(len('thigh'), hip.x * 2), 0.8, 1.12); if (f) { T('a' + e, 't' + e, D([0, 0, 0], this.toe)); T('k' + e, 't' + e, D([0, len('shin'), 0], this.toe), 0.9, 1.1); } }
    T('F', 'C', D(fS, L.C), 0.5, 1.04); T('F', 'B', D(fS, L.B), 1.02, 9);   // necks only turn so far
    T('kL', 'kR', 0.17 * s, 1, 9); T('aL', 'aR', 0.16 * s, 1, 9); if (f) T('tL', 'tR', 0.13, 1, 9);
    P.also = () => this.knees(); P.mids = ['L', 'R'].flatMap(e => [[i['h' + e], i['k' + e], 0.09 * s], [i['k' + e], i['a' + e], 0.075 * s], [i['e' + e], i['w' + e], 0.05 * s], [i['s' + e], i['e' + e], 0.06 * s]]); P.mids.push([i.W, i.Z, 0.11 * s], [i.n, i.W, 0.11 * s]); this.grip = P.grip = P.p.map(() => 0.74); for (const e of ['L', 'R']) { P.grip[i['a' + e]] = 0.35; if (f) P.grip[i['t' + e]] = 0.35; }
    if (O.tail) { const m = O.tail.map(q => q * 0.6); i.q = P.add(W('hips', O.tail), 0.05 * s, 1.1); i.Q = P.add(W('hips', m), 0.08 * s, 1); for (const n of [['hL', L.hL], ['hR', L.hR], ['W', L.wH], ['Z', L.Z]]) { T('q', n[0], D(O.tail, n[1])); T('Q', n[0], D(m, n[1])); } T('q', 'Q', D(O.tail, m)); }
    // each wing is two points hinged on the back
    this.wings = (O.wings || []).map(([n, tip, edge], k) => { const w = b[n], root = w.position.toArray(), t = 't' + k + n, e = 'e' + k + n, V = q => b.spine.worldToLocal(w.localToWorld(q.clone())).toArray(), lt = V(tip), le = V(edge); i[t] = P.add(w.localToWorld(tip.clone()), 0.03, 1.3); i[e] = P.add(w.localToWorld(edge.clone()), 0.03, 1.3); for (const [a, l] of [[t, lt], [e, le]]) { T(a, 'B', D(l, L.B), 0.93, 1.05); T(a, 'sL', D(l, L.sL), 0.6, 1.12); T(a, 'sR', D(l, L.sR), 0.6, 1.12); T(a, 'W', D(l, L.wS), 0.6, 1.15); T(a, 'n', D(l, L.n), 0.6, 1.15); } T(t, e, tip.distanceTo(edge)); return { w, t, e, rest: stand(tip, edge, new THREE.Quaternion()).invert(), root }; });
    // the muscles go over the first moments, so they buckle and don't just drop
    this.tone = now ? 0 : 0.08 + Math.random() * 0.14; this.held = ['L', 'R'].map(e => { P.tie(i['h' + e], i['a' + e], P.p[i['h' + e]].distanceTo(P.p[i['a' + e]]), 1, 1, 0.5); return P.sticks.at(-1); }); this.held.push(...[['H', 'C'], ['hL', 'sL'], ['hR', 'sR']].map(([x, y]) => { P.tie(i[x], i[y], P.p[i[x]].distanceTo(P.p[i[y]]), 1, 1, 0.3); return P.sticks.at(-1); }));
    const [px, pz] = push, spin = rnd(1.2) * blow, give = (n, k, y = 0) => { if (i[n] !== undefined) P.push(i[n], px * k * blow, y * blow, pz * k * blow); }; for (const n of ['n', 'B', 'C']) give(n, 3.5, up); give('b', 3, up); give('Z', 2.3, up * 0.7); give('sL', 3.5 + spin, up); give('sR', 3.5 - spin, up); give('W', 2.9, up); give('H', 2.5, up); give('F', 2.7, up); for (const n of ['hL', 'hR']) give(n, 2.3, up * 0.7); for (const e of ['L', 'R']) { give('e' + e, 2.4, 0.6); give('w' + e, 1.6, 0.9); give('k' + e, 0.7); }
    if (Math.hypot(px, pz) < 0.1) { const t = Math.random() * 7; for (const n of ['n', 'sL', 'sR', 'H', 'F']) P.push(i[n], Math.cos(t) * 0.8, 0, Math.sin(t) * 0.8); }
    this.from = new Map(); for (const n of ['hips', 'spine', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'handL', 'handR']) this.from.set(b[n], b[n].quaternion.clone()); this.was = b.hips.position.clone(); this.wasS = b.spine.position.clone();
    const go = v3(px * 1.5 * blow, 1.1, pz * 1.5 * blow); this.loose = []; if (d.gun || d.grip) { const G = d.gun, l = G ? G.butt * 0.9 : -0.2, m = (r.tipLen || 0.5) * 0.94, y = G ? 0.04 : 0.03; const pts = [[0, y, l], [0, y, m], [0, -0.09, 0.02]], more = d.twin ? [] : [[0, y, m * 0.3], [0, y, m * 0.65], [0, (G?.sight || 0.1) - 0.02, 0.02]]; this.loose.push(new Loose(b.gun, g, pts, 0.036, go, more)); if (d.twin) this.loose.push(new Loose(b.gun2, g, pts, 0.03, go.clone().multiplyScalar(0.8), more)); }
    if (d.saucer) this.loose.push(new Loose(b.wingL, g, [[0, 0, -0.14], [0, 0, 0.14], [0.13, -0.02, 0]], 0.05, v3(rnd(0.6), 0, rnd(0.6)))); this.heart = [P.p[i.W].x, P.p[i.W].y, P.p[i.W].z]; if (now) { for (let k = 0; k < 230; k++) this.once(); this.t = 9; this.asleep = true; } this.put();
  }
  knees() { const P = this.P.p, i = this.i; face(P[i.hL], P[i.hR], P[i.W], q0); const f = C.set(0, 0, 1).applyQuaternion(q0), side = Z.set(1, 0, 0).applyQuaternion(q0); for (const e of ['L', 'R']) { const h = P[i['h' + e]], k = P[i['k' + e]], a = P[i['a' + e]]; A.addVectors(h, a).multiplyScalar(0.5); B.subVectors(k, A); const on = B.dot(f); if (on < 0.02) { k.addScaledVector(f, (0.02 - on) * 0.4); a.addScaledVector(f, -(0.02 - on) * 0.2); h.addScaledVector(f, -(0.02 - on) * 0.1); } const t = P[i['t' + e]]; if (t) { const out = A.subVectors(t, a).dot(side), over = Math.abs(out) - 0.05; if (over > 0) { t.addScaledVector(side, -Math.sign(out) * over * 0.5); a.addScaledVector(side, Math.sign(out) * over * 0.2); } } } }
  once() { const k = this.tone ? Math.max(0, 1 - this.t / this.tone) : 0; if (this.held) { this.held.forEach((s, n) => { s[4] = (n < 2 ? 0.5 : 0.3) * k; }); if (!k) { const h = new Set(this.held); this.P.sticks = this.P.sticks.filter(s => !h.has(s)); this.held = null; } } const drag = this.t < 1.3 ? 0.997 : this.t < 2.2 ? 0.98 : 0.9; this.P.dead = this.t < 0.3 ? 1 : 0.75; this.P.step(10, drag);   // (once they've gone, nothing in them pushes back up)
    for (const l of this.loose) l.P.step(9, drag); this.t += H; }
  // what they were lying on has gone
  wake(lens) { const g = this.g = new Ground(lens, this.heart[0], this.g.y, this.heart[2]); for (const P of [this.P, ...this.loose.map(l => l.P)]) { P.g = g; P.p.forEach((p, i) => P.o[i].copy(p)); } this.asleep = false; this.t = Math.min(this.t, 0.4); }
  tick(dt) {
    if (!this.asleep) { this.left = (this.left || 0) + Math.min(dt, 0.1); while (this.left >= H) { this.left -= H; this.once(); } const p = this.P; if (!this.landed && this.t > 0.1 && (p.on[this.i.B] || p.on[this.i.C] || p.on[this.i.sL] || p.on[this.i.sR] || p.on[this.i.H])) { this.landed = true; this.thump?.([p.p[this.i.W].x, this.g.at(p.p[this.i.W].x, p.p[this.i.W].z), p.p[this.i.W].z]); } if (this.t > 3.4 || (this.t > 1.5 && p.speed < 0.06 && this.loose.every(l => l.P.speed < 0.08))) this.asleep = true; }
    this.put();
  }
  // from the points back to the skeleton
  put() {
    const r = this.r, b = r.bone, f = r.fit, i = this.i, L = this.local; r.tip.updateWorldMatrix(true, false); const inv = r.tip.matrixWorld.clone().invert(), P = this.P.p.map(p => p.clone().applyMatrix4(inv)), V = q => v3(...q), aim = (up, low, a, m, e, Q) => { const u = Q.clone().invert(); A.subVectors(m, a).applyQuaternion(u).normalize(); B.subVectors(e, m).applyQuaternion(u).normalize(); const t = q0.setFromUnitVectors(DOWN, A).clone(); if (this.t > 0.2 && up.quaternion.angleTo(t) > 0.7) t.copy(up.quaternion.clone().slerp(t, 0.35)); up.quaternion.copy(t); low.quaternion.copy(t.invert().multiply(q1.setFromUnitVectors(DOWN, B))); };
    const Qh = face(P[i.hL], P[i.hR], P[i.W], new THREE.Quaternion()).multiply(face(V(L.hL), V(L.hR), V(L.wH), new THREE.Quaternion()).invert()); b.hips.quaternion.copy(Qh); b.hips.position.addVectors(P[i.hL], P[i.hR]).multiplyScalar(0.5).sub(A.set(0, 0, L.hL[2]).applyQuaternion(Qh)); const Qs = face(P[i.sL], P[i.sR], P[i.W], new THREE.Quaternion()), Rs = face(V(L.sL), V(L.sR), V(L.wS), new THREE.Quaternion());
    // (upside down on purpose: the waist is under the shoulders, and `face` only needs the same three points both times)
    Qs.multiply(Rs.invert()); b.spine.quaternion.copy(Qh).invert().multiply(Qs); b.spine.position.copy(P[i.W]).sub(A.set(...L.wS).applyQuaternion(Qs)).sub(b.hips.position).applyQuaternion(q0.copy(Qh).invert());   // they fold at the waist, which is a bit above the joint
    const Qd = stand(A.subVectors(P[i.H], P[i.n]), B.subVectors(P[i.F], P[i.H]), new THREE.Quaternion()).multiply(stand(A.set(...this.top), B.set(...this.nose).sub(C.set(...this.top)), new THREE.Quaternion()).invert()); b.head.quaternion.copy(Qs).invert().multiply(Qd);
    for (const e of ['L', 'R']) { aim(b['arm' + e], b['fore' + e], P[i['s' + e]], P[i['e' + e]], P[i['w' + e]], Qs); aim(b['leg' + e], b['shin' + e], P[i['h' + e]], P[i['k' + e]], P[i['a' + e]], Qh); if (f) { const Qf = stand(A.subVectors(P[i['k' + e]], P[i['a' + e]]), B.subVectors(P[i['t' + e]], P[i['a' + e]]), new THREE.Quaternion()).multiply(stand(A.set(0, 1, 0), B.set(...this.toe), new THREE.Quaternion()).invert()); b['foot' + e].quaternion.copy(Qh).multiply(b['leg' + e].quaternion).multiply(b['shin' + e].quaternion).invert().multiply(Qf); b['hand' + e].quaternion.copy(f['easy' + e]); } }
    const k = Math.min(1, this.t / 0.1); if (k < 1) { for (const [o, q] of this.from) { const to = o.quaternion.clone(); o.quaternion.copy(q).slerp(to, k); } b.hips.position.lerpVectors(this.was, b.hips.position.clone(), k); b.spine.position.lerpVectors(this.wasS, b.spine.position.clone(), k); }
    if (f) for (const e of ['L', 'R']) { b['pad' + e].quaternion.copy(ONE).slerp(q0.copy(b['arm' + e].quaternion).multiply(f['arm' + e]), 0.5); b['knee' + e].quaternion.copy(ONE).slerp(q0.copy(b['shin' + e].quaternion).multiply(f['shin' + e]), 0.5); }
    for (const w of this.wings) { const at = V(w.root).applyQuaternion(Qs).add(b.spine.position.clone().applyQuaternion(Qh)).add(b.hips.position); q0.copy(Qs).invert().multiply(stand(A.subVectors(P[i[w.t]], at), B.subVectors(P[i[w.e]], at), q1).multiply(w.rest)); w.w.quaternion.slerp(q0, Math.min(1, this.t / 0.15)); }
    b.hips.updateMatrix(); b.spine.updateMatrix(); const sp = N.copy(r.tip.matrixWorld).multiply(b.hips.matrix).multiply(b.spine.matrix).invert().clone(); for (const l of this.loose) l.put(sp); const p = this.P.p[i.W]; this.heart[0] = p.x; this.heart[1] = p.y; this.heart[2] = p.z; if (r.d.cloak || r.d.tails) for (const n of ['wingL', 'wingR']) b[n].rotation.x += (0.03 - b[n].rotation.x) * 0.15;
    if (r.d.cloak || r.d.tails) { b.hips.updateWorldMatrix(false, false); b.spine.updateWorldMatrix(false, false); for (const n of ['wingL', 'wingR']) { const w = b[n], l = r.d.cloak ? 0.78 : 0.5; for (let k = 0; k < 4; k++) { w.updateWorldMatrix(false, false); w.localToWorld(A.set(n === 'wingL' ? 0.08 : -0.08, -l, -0.03)); const under = this.g.at(A.x, A.z) + 0.03 - A.y; if (under <= 0) break; w.rotation.x += (w.matrixWorld.elements[9] < 0 ? 1 : -1) * Math.min(0.3, under / l); } } }   // cloth lies on the ground and doesn't go into it
  }
}
