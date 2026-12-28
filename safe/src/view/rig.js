// Bodies. A person or a two-legged moth is one mesh on a simple skeleton. Poses say where the feet, hands and
// gun should be; the elbows and knees work themselves out.
import * as THREE from 'three';
import { Build } from './kit.js';
import { MAT, toon } from './shade.js'; import { weld } from './models.js';

const DOWN = new THREE.Vector3(0, -1, 0), V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), p = V(), q = new THREE.Quaternion(), qi = new THREE.Quaternion();
// bend two bones so the end of the second reaches `to` (in the frame the first hangs in)
// show: which way the outside of the lower one should face, for somebody with a shield on it. side: 1 left, -1 right
function reach(up, low, from, to, L1, L2, pole, show, side) {
  a.subVectors(to, from); let d = a.length(); const max = (L1 + L2) * 0.999; if (d > max) { a.multiplyScalar(max / d); d = max; } d = Math.max(d, Math.abs(L1 - L2) + 0.01); a.normalize();
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)); p.copy(pole).addScaledVector(a, -pole.dot(a)).normalize(); b.copy(a).multiplyScalar(x).addScaledVector(p, h); c.copy(a).multiplyScalar(d).sub(b).normalize();
  up.quaternion.setFromUnitVectors(DOWN, b.normalize()); q.setFromUnitVectors(DOWN, c); if (show) { a.set(side, 0, 0).applyQuaternion(q); b.copy(show).addScaledVector(c, -c.dot(show)); q.premultiply(qi.setFromAxisAngle(c, Math.atan2(p.crossVectors(a, b).dot(c), a.dot(b)))); } low.quaternion.copy(qi.copy(up.quaternion).invert().multiply(q));
}

// how a hand made palm down, fingers out to the side, has to turn to go round a grip (right) and under a barrel (left)
const ROUND = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))), UNDER = new THREE.Quaternion(0, 0, 1, 0), OTHER = new THREE.Quaternion(ROUND.x, -ROUND.y, -ROUND.z, ROUND.w), NONE = new THREE.Quaternion();
export const BONES = ['hips', 'spine', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'legR', 'shinR', 'gun', 'wingL', 'wingR', 'earL', 'earR', 'heldL', 'heldR', 'footL', 'footR', 'handL', 'handR', 'padL', 'padR', 'kneeL', 'kneeR', 'slide', 'drum', 'gun2', 'slide2'];   // the last four are for the real models: shoulder armour turns half as far as the arm, and a knee pad half as far as the shin
const B = Object.fromEntries(BONES.map((n, i) => [n, i]));

export class Rig {
  // d: sizes. dress(add): puts shapes on bones, add(bone, geometry, colour, options)
  constructor(d, dress) {
    this.d = d = { hip: 0.6, thigh: 0.3, shin: 0.3, spine: 0.44, neck: 0.12, shoulder: 0.21, stance: 0.1, arm: 0.21, fore: 0.21, ...d };
    this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip); const bone = this.bone = {}; for (const n of BONES) bone[n] = new THREE.Bone();
    this.tip.add(bone.hips); bone.hips.position.y = d.hip; bone.hips.add(bone.spine, bone.legL, bone.legR); bone.spine.position.y = 0.04; bone.spine.add(bone.head, bone.armL, bone.armR, bone.gun, bone.wingL, bone.wingR, bone.padL, bone.padR); bone.head.position.set(0, d.spine + d.neck, d.headZ || 0); bone.head.add(bone.earL, bone.earR); bone.earL.position.set(...(d.ear || [0.1, 0.15, 0])); bone.earR.position.set(-(d.ear?.[0] ?? 0.1), d.ear?.[1] ?? 0.15, d.ear?.[2] ?? 0);
    bone.armL.position.set(d.shoulder, d.spine - 0.05, 0); bone.armR.position.set(-d.shoulder, d.spine - 0.05, 0); bone.foreL.position.y = bone.foreR.position.y = -d.arm; bone.armL.add(bone.foreL); bone.armR.add(bone.foreR); bone.foreL.add(bone.heldL); bone.foreR.add(bone.heldR); bone.heldL.position.y = bone.heldR.position.y = -d.fore - 0.02; bone.legL.position.x = d.stance; bone.legR.position.x = -d.stance; bone.shinL.position.y = bone.shinR.position.y = -d.thigh; bone.legL.add(bone.shinL, bone.kneeL); bone.legR.add(bone.shinR, bone.kneeR); bone.wingL.position.set(0.09, d.spine - 0.06, -0.12); bone.wingR.position.set(-0.09, d.spine - 0.06, -0.12); if (d.tails) { bone.wingL.position.set(0, 0.07, 0); bone.wingR.position.set(0, 0.07, 0); }
    bone.gun.add(bone.slide, bone.drum); bone.spine.add(bone.gun2); bone.gun2.add(bone.slide2); bone.drum.position.y = -0.062;
    if (d.model) this.fitTo(d.model);
    this.root.updateMatrixWorld(true); const list = BONES.map(n => bone[n]), bld = new Build(list); dress((n, g, col, o = {}) => bld.add(g, col, { ...o, bone: B[n] }));
    const hang = (at, slide) => ({ g: d.gun, bone: B[at], moves: B[slide], turns: B.drum, at: bone[at].matrixWorld }), g = d.model ? weld(d.model, bld.geometry(), d.gun ? [hang('gun', 'slide'), ...(d.twin ? [hang('gun2', 'slide2')] : [])] : []) : bld.geometry(), sk = new THREE.Skeleton(list), mesh = (mat, cast) => { const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = cast; this.tip.add(m); m.bind(sk, new THREE.Matrix4()); return m; };
    if (d.model) { this.map = d.model.map; d.mat = d.model.mat ||= toon({ rim: 0.35, noDark: true, map: this.map, skin: true }); } this.body = mesh(d.mat || MAT.body, true); this.line = mesh(d.model ? MAT.inkFine : MAT.inkBody, false);
    this.pose = this.rest(); this.goal = this.rest(); this.t = Math.random() * 9; this.gait = 0; this.mode = 'idle'; this.speed = 10; this.jolt = { back: 0, vb: 0, rise: 0, vr: 0, body: 0, vy: 0, side: 0, vs: 0 }; this.work = [0, 0]; this.spun = 0;
  }
  // A real model: its joints are where its joints are, and it was made with its arms straight out. Poses are written for the block figures, so
  // `fit` turns their measurements into this person's: hip and up are heights, out is how far they can reach
  fitTo(m) {
    const o = this.bone, j = m.joints, v = k => new THREE.Vector3(...j[k]), hip = v('hip'), knee = v('knee'), ank = v('ankle'), sh = v('shoulder'), el = v('elbow'), wr = v('wrist'), palm = v('palm'), neck = v('neck'), flip = (q, s) => s < 0 ? q.set(-q.x, q.y, q.z) : q, H = hip.y, S = H + 0.04, d = this.d;
    const f = this.fit = { H, thigh: hip.distanceTo(knee), shin: knee.distanceTo(ank), arm: sh.distanceTo(el), fore: el.distanceTo(wr), sole: ank.y, hip: H / d.hip, up: (sh.y - S) / (d.spine - 0.05), out: (sh.distanceTo(el) + el.distanceTo(palm)) / (d.arm + d.fore), hand: palm.clone().sub(wr), wide: Math.max(1, hip.x / d.stance * 1.05) };
    o.hips.position.y = H; o.head.position.set(0, neck.y - S, neck.z); for (const [s, e] of [[1, 'L'], [-1, 'R']]) {
      const a = flip(sh.clone(), s), b = flip(el.clone(), s), c = flip(wr.clone(), s), h = flip(hip.clone(), s), k = flip(knee.clone(), s), n = flip(ank.clone(), s), aim = (up, low, end, A, B, C, L1, L2) => { up.quaternion.setFromUnitVectors(DOWN, B.clone().sub(A).normalize()); q.setFromUnitVectors(DOWN, C.clone().sub(B).normalize()); low.quaternion.copy(up.quaternion).invert().multiply(q); low.position.set(0, -L1, 0); end.position.set(0, -L2, 0); end.quaternion.copy(q).invert(); };
      o['arm' + e].position.set(a.x, a.y - S, a.z); o['leg' + e].position.set(h.x, 0, h.z); o['fore' + e].add(o['hand' + e]); o['shin' + e].add(o['foot' + e]); aim(o['arm' + e], o['fore' + e], o['hand' + e], a, b, c, f.arm, f.fore); aim(o['leg' + e], o['shin' + e], o['foot' + e], h, k, n, f.thigh, f.shin); f['easy' + e] = o['hand' + e].quaternion.clone(); f['arm' + e] = o['arm' + e].quaternion.clone().invert(); f['shin' + e] = o['shin' + e].quaternion.clone().invert(); o['pad' + e].position.copy(o['arm' + e].position); o['knee' + e].position.copy(o['shin' + e].position);
      const w = o['wing' + e], h0 = new THREE.Group(); if (d.tails) w.position.set(0, m.belt - S, 0); else if (d.cloak) w.position.set(s * 0.075, sh.y - S - 0.02, m.back - 0.035); else w.position.set(s * 0.09, w.position.y * f.up, m.back);
      h0.position.set(s * f.hand.x, f.hand.y - 0.03, f.hand.z); h0.quaternion.setFromUnitVectors(DOWN, c.clone().sub(b).normalize()); o['hand' + e].add(h0); h0.add(o['held' + e]); o['held' + e].position.set(0, 0, 0); f['fist' + e] = h0;   // what's in a fist: down is away from the elbow
      const r = j.ear[s > 0 ? 0 : 1]; if (r) o['ear' + e].position.set(r[0], r[1] - neck.y, r[2] - neck.z); }
  }
  rest() { const d = this.d; return { hip: d.hip, sway: 0, back: 0, lean: 0, twist: 0, roll: 0, hx: 0, hy: 0, fL: [d.stance * 1.2, 0.02], fR: [-d.stance * 1.2, -0.02], fLy: 0, fRy: 0, gun: [0, 0.2, 0.2], gr: [0, 0, 0], hL: [0.05, 0.2, 0.2], hR: [-0.08, 0.2, 0.2], tipX: 0, tipY: 0, wing: 0, ear: 0, fold: 0, edge: 0, aim: 0, up: 0 }; }   // aim: 1 is stock to the shoulder and an eye to the sights. up: how far above level they're pointing
  set(o) { this.goal = { ...this.rest(), ...o }; this.nod = this.goal.hx; }
  snap(o) { if (o) this.set(o); this.pose = JSON.parse(JSON.stringify(this.goal)); }
  // ---- firing. k: how hard it kicks. left: the pistol in the other hand ----
  fire(k = 1, left) { const j = this.jolt, w = Math.random() - 0.5; j.vb += 3.1 * k; j.vr += 5.2 * k; j.vy += 2.3 * k; j.vs += (left ? -1 : 1) * 1.4 * k + w * k; j.left = !!left; const g = this.d.gun; if (g && g.how !== 'pump') this.work[left ? 1 : 0] = 1; this.turnTo = (this.turnTo || 0) + Math.PI / 3; }
  pump() { this.racking = 1e-6; }
  springs(dt) {
    const j = this.jolt, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) for (const [x, v, w, z] of [['back', 'vb', 27, 0.62], ['rise', 'vr', 19, 0.55], ['body', 'vy', 12, 0.62], ['side', 'vs', 15, 0.6]]) { j[v] += (-w * w * j[x] - 2 * z * w * j[v]) * h; j[x] += j[v] * h; }
    const o = this.bone, g = this.d.gun; if (!g) return; let s0 = this.work[0] > 0 ? Math.sin(Math.PI * Math.min(1, (1 - this.work[0]) * 1.15 + 0.25)) : 0; this.work = this.work.map(v => Math.max(0, v - dt / 0.11)); if (this.racking) { this.racking += dt / 0.36; const q = this.racking; if (q >= 1) this.racking = 0; else s0 = Math.sin(Math.PI * Math.min(1, q)) ** 0.7; }
    this.slid = s0 * g.slide; o.slide.position.z = this.slid; o.slide2.position.z = this.work[1] > 0 ? Math.sin(Math.PI * Math.min(1, (1 - this.work[1]) * 1.15 + 0.25)) * g.slide : 0; this.spun += ((this.turnTo || 0) - this.spun) * (1 - Math.exp(-dt * 30)); o.drum.rotation.z = this.spun;
  }
  // up off the ground again: from however they were lying to however they'd be standing
  getUp() { if (!this.rag) return; const o = this.bone; this.rag = null; this.mix = 0; this.waist = true; this.from = ['hips', 'spine', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'handL', 'handR', 'padL', 'padR', 'kneeL', 'kneeR', 'gun', 'gun2', 'wingL', 'wingR'].map(n => [o[n], o[n].position.clone(), o[n].quaternion.clone()]); }
  solve(dt) {
    if (this.rag) { this.t += dt; this.rag.tick(dt); return; } const P = this.pose, G = this.goal, k = 1 - Math.exp(-dt * this.speed); for (const n in G) { if (Array.isArray(G[n])) for (let i = 0; i < G[n].length; i++) P[n][i] += (G[n][i] - P[n][i]) * k; else P[n] += (G[n] - P[n]) * k; }
    this.springs(dt); const j = this.jolt, o = this.bone, d = this.d, f = this.fit, A = f && d.gun ? P.aim : 0, tw = P.twist + ((d.twin ? 0.04 : -0.5) - P.twist) * A - j.body * 0.35 * (1 - A * 0.3) * (d.twin ? (j.left ? -1 : 1) : 1), lean = P.lean - j.body * 0.5;
    o.hips.position.set(P.sway, P.hip * (f ? f.hip : 1), P.back - j.body * 0.09); o.hips.rotation.set(0, tw * 0.35, P.roll); o.spine.rotation.set(lean, tw, 0); o.head.rotation.set(P.hx - lean * 0.7 - j.body * 0.22, P.hy - tw * (0.8 + 0.5 * A), -P.roll + (d.twin ? 0 : 0.17 * A));
    if (f) this.limbs(P, f); else { const hy = P.hip, knee = V().set(0, 0, 1); for (const [s, up, low, f, fy] of [[1, o.legL, o.shinL, P.fL, P.fLy], [-1, o.legR, o.shinR, P.fR, P.fRy]]) { const to = V().set(f[0] - P.sway, fy + 0.0 - hy, f[1] - P.back); reach(up, low, up.position, to, d.thigh, d.shin, knee.set(s * 0.18, 0.1, 1)); }
    o.gun.position.set(P.gun[0], P.gun[1], P.gun[2] - j.back); o.gun.rotation.set(P.gr[0] - j.rise, P.gr[1], P.gr[2]); o.gun.updateMatrix(); const L = V().set(...P.hL), R = V().set(...P.hR); if (d.grip && !this.free) { R.set(...d.grip[0]).applyMatrix4(o.gun.matrix); L.set(...d.grip[1]).applyMatrix4(o.gun.matrix); if (this.freeL) L.set(...P.hL); }
    if (d.scythes) { o.heldL.rotation.z = P.fold; o.heldR.rotation.z = -P.fold; o.heldL.rotation.y = P.edge; o.heldR.rotation.y = -P.edge; } const out = q => d.scythes ? V().set(q, 0.15, 0.25) : d.gorget && V().set(q * 0.75, 0.2, 0.75); reach(o.armL, o.foreL, o.armL.position, L, d.arm, d.fore, p.set(0.7, -0.9, -0.35).clone(), out(1), 1); reach(o.armR, o.foreR, o.armR.position, R, d.arm, d.fore, p.set(-0.7, -0.9, -0.35).clone(), out(-1), -1); }
    if (d.cloak) { const w = Math.sin(this.t * 1.9) * 0.02, f = this.flow = (this.flow || 0) + ((this.blown ? 1 : 0) - (this.flow || 0)) * (1 - Math.exp(-dt * 6)), u = 0.16 + f * (0.75 + Math.sin(this.t * 17) * 0.07) - P.lean * 0.55 * (1 - f); o.wingL.rotation.set(u + w, 0, 0.13 + f * 0.16); o.wingR.rotation.set(u - w, 0, -0.13 - f * 0.16); }   // blown: running, so it streams out behind
    else if (d.tails) { const w = Math.sin(this.t * 1.9) * 0.025, f = this.flow = (this.flow || 0) + ((this.blown ? 1 : 0) - (this.flow || 0)) * (1 - Math.exp(-dt * 6)), u = 0.03 + f * (0.62 + Math.sin(this.t * 17) * 0.08) - P.lean * 0.8 * (1 - f); o.wingL.rotation.set(u + w, 0, 0.03 + f * 0.1); o.wingR.rotation.set(u - w, 0, -0.03 - f * 0.1); }
    else if (d.saucer) { const t = this.t, f = this.rise = (this.rise || 0) + ((this.sent ? 1 : 0) - (this.rise || 0)) * (1 - Math.exp(-dt * 7)); o.wingL.position.set(0.37 + Math.sin(t * 0.9) * 0.015 - f * 0.05, (this.fit ? 0.7 * this.fit.up : 0.7) + Math.sin(t * 1.7) * 0.022 + f * 0.42, -0.1 + f * 0.12); o.wingL.rotation.set(0.14 + Math.sin(t * 1.3) * 0.05 - P.lean, t * 0.8, 0); }   // floats at her shoulder, turning. sent: up in the air, doing something
    else if (d.gorget) { const h = this.hang || 0; o.wingL.position.set(0, 0, 0); o.wingL.scale.setScalar(Math.max(0.001, 1 - h)); o.wingR.position.set(0, 0, 0); o.wingR.scale.setScalar(Math.max(0.001, h)); }   // the front of a collar, and the broken edges it leaves
    else { o.wingL.rotation.set(0.1, -0.25 - P.wing, 0); o.wingR.rotation.set(0.1, 0.25 + P.wing, 0); } const e = f ? 0 : (d.splay ?? 0.12) - (d.saucer ? P.fold * 0.62 : 0); this.hang = (this.hang || 0) + ((this.flop ? 1 : 0) - (this.hang || 0)) * k; o.earL.rotation.set(d.slip ? 0 : P.ear, 0, -e - this.hang * (d.slip || 1.35)); o.earR.rotation.set(P.ear, 0, e); if (d.loose || d.hood) o.earR.scale.setScalar(Math.max(0.001, this.hang)); if (d.hood) { o.earL.rotation.set(-this.hang * 1.2, 0, 0); o.earL.scale.setScalar(Math.max(0.001, 1 - this.hang)); }
    if (d.paddles) { const h = this.held = (this.held || 0) + ((this.out ? 1 : 0) - (this.held || 0)) * (1 - Math.exp(-dt * 22)), up = Math.max(0.001, h), away = Math.max(0.001, 1 - h), back = P.fold * 0.75 - this.d.dangle; o.earL.scale.setScalar(Math.max(0.001, away - this.hang)); o.earR.scale.setScalar(away); o.earL.rotation.set(P.ear + back, 0, -e); o.earR.rotation.set(P.ear * 0.8 + back, 0, e); this.palm = (this.palm || 0) + ((this.show ? Math.PI : 0) - (this.palm || 0)) * k; o.heldL.rotation.y = -this.palm; o.heldR.rotation.y = this.palm; o.heldL.scale.setScalar(up); o.heldR.scale.setScalar(up); o.gun.scale.setScalar(away); }
    // fold: aerials pulled in, out of the way of a shot. flop: one ear knocked loose. slip: a visor instead, knocked crooked. hood: that comes down. paddles: they hang beside her face, one gets torn off, and out: they are in her hands and the gun is put away. show: held up with the faces turned to whoever is in front
    if (this.waist) { this.bone.spine.position.set(0, 0.04, 0); this.waist = !!this.from; }
    this.tip.rotation.x = P.tipX; this.tip.position.y = P.tipY; if (this.from) { this.mix += dt / 0.8; if (this.mix >= 1) this.from = null; else { const k = this.mix * this.mix * (3 - 2 * this.mix); for (const [b, at, turn] of this.from) { b.position.lerpVectors(at, a.copy(b.position), k); b.quaternion.copy(turn.clone().slerp(b.quaternion, k)); } } }
  }
  // the same for a real model: feet stay flat on the ground, and hands turn to fit what they're holding
  limbs(P, f) {
    const o = this.bone, d = this.d, pole = V(), to = V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), H = P.hip * f.hip;
    for (const [s, e, w, wy] of [[1, 'L', P.fL, P.fLy], [-1, 'R', P.fR, P.fRy]]) {
      const up = o['leg' + e], low = o['shin' + e], foot = o['foot' + e], lift = Math.min(1, wy * 4); to.set(w[0] * f.wide - P.sway, f.sole + wy * f.hip - H, w[1] * f.hip - P.back); reach(up, low, up.position, to, f.thigh, f.shin, pole.set(s * 0.16, 0.1, 1));
      qa.copy(o.hips.quaternion).multiply(up.quaternion).multiply(low.quaternion); foot.quaternion.copy(qa.invert()).multiply(qb.setFromEuler(new THREE.Euler(lift * (w[1] < 0 ? 0.9 : -0.25), s * 0.1, 0))); o['knee' + e].quaternion.copy(NONE).slerp(qa.copy(low.quaternion).multiply(f['shin' + e]), 0.5); }
    this.hold(P, f);
    for (const [s, e, h, i] of [[1, 'L', P.hL, 1], [-1, 'R', P.hR, 0]]) {
      const up = o['arm' + e], low = o['fore' + e], hand = o['hand' + e], held = d.grip && !this.free && !(s > 0 && this.freeL), two = s > 0 && d.twin && d.gun, G = two ? o.gun2 : o.gun; pole.set(s * 0.7, -0.9, -0.35);
      if (held && d.gun) {   // round the grip, or under the barrel as far along as they can reach
        qa.copy(G.quaternion).multiply(two ? OTHER : s > 0 ? UNDER : ROUND); const palm = V().set(s * f.hand.x, f.hand.y - 0.03, f.hand.z).applyQuaternion(qa), at = d.grip[two ? 0 : i], far = f.arm + f.fore - 0.012; let z = at[2] + (s > 0 && !two && d.gun.how === 'pump' ? this.slid || 0 : 0);
        for (let k = 0; k < 9; k++) { to.set(at[0], at[1], z).applyMatrix4(G.matrix).sub(palm); if (s < 0 || two || z < 0.13 || to.distanceTo(up.position) < far) break; z -= 0.025; }
      } else if (held) { qa.copy(o.gun.quaternion).multiply(s > 0 ? UNDER : ROUND); to.set(s * f.hand.x, f.hand.y - 0.03, f.hand.z).applyQuaternion(qa).negate().add(a.set(...d.grip[i]).multiplyScalar(i ? 0.8 : 1).applyMatrix4(o.gun.matrix)); } else to.set(h[0], h[1] * f.up, h[2] * f.out);
      reach(up, low, up.position, to.clone(), f.arm, f.fore, pole.clone()); if (held) hand.quaternion.slerpQuaternions(f['easy' + e], qb.copy(up.quaternion).multiply(low.quaternion).invert().multiply(qa), 0.85); else hand.quaternion.copy(f['easy' + e]); o['pad' + e].quaternion.copy(NONE).slerp(qa.copy(up.quaternion).multiply(f['arm' + e]), 0.5); }
  }
  // where the gun is. Down at the ready it's wherever the pose says; aimed, it goes where this person's shoulder and eye are
  hold(P, f) {
    const o = this.bone, d = this.d, j = this.jolt, g = d.gun, G = o.gun, twin = d.twin && g; G.position.set(P.gun[0], P.gun[1] * f.up, P.gun[2] * f.out); G.rotation.set(...P.gr);
    if (twin) { if (!this.free) { G.position.set(Math.min(P.gun[0], -0.2), P.gun[1] * f.up - 0.12, P.gun[2] * f.out); G.rotation.set(P.gr[0] + 0.25, -0.12, 0); } o.gun2.position.set(-G.position.x, G.position.y, G.position.z); o.gun2.rotation.set(G.rotation.x, -G.rotation.y, -G.rotation.z); }
    if (g && P.aim > 0.01) {
      o.hips.updateMatrix(); o.spine.updateMatrix(); const m = new THREE.Matrix4().multiplyMatrices(o.hips.matrix, o.spine.matrix), qs = new THREE.Quaternion().setFromRotationMatrix(m), un = m.clone().invert(), qu = qs.clone().invert(), eye = V().set(0, d.eye, 0.02).applyQuaternion(o.head.quaternion).add(o.head.position).applyMatrix4(m), sh = o.armR.position.clone().applyMatrix4(m), k = P.aim * P.aim * (3 - 2 * P.aim);
      const at = twin ? V().set(eye.x - 0.13, eye.y - g.sight - 0.15, sh.z + 0.35) : V().set(eye.x - d.cheek, eye.y - g.sight - (d.drop || 0), sh.z + 0.055 - g.butt), turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(-P.up, 0, twin ? 0.16 : 0.05)); const put = (b, at, turn) => { b.position.lerp(at.applyMatrix4(un), k); b.quaternion.slerp(turn.premultiply(qu), k); };
      if (twin) put(o.gun2, at.clone().setX(eye.x + 0.13), new THREE.Quaternion().setFromEuler(new THREE.Euler(-P.up, 0, -0.16))); put(G, at, turn);
    }
    const kick = (b, w) => { a.set(0, 0, -j.back * w).applyQuaternion(b.quaternion); b.position.add(a); b.quaternion.multiply(q.setFromEuler(new THREE.Euler(-j.rise * w, -j.side * 0.4 * w, j.side * w))); b.updateMatrix(); }; kick(G, twin && j.left ? 0.15 : 1); if (twin) kick(o.gun2, j.left ? 1 : 0.15);
  }
}
