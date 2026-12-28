// Bodies. A person or a two-legged moth is one mesh on a simple skeleton. Poses say where the feet, hands and
// gun should be; the elbows and knees work themselves out.
import * as THREE from 'three';
import { Build } from './kit.js';
import { MAT } from './shade.js';

const DOWN = new THREE.Vector3(0, -1, 0), V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), p = V(), q = new THREE.Quaternion(), qi = new THREE.Quaternion();
// bend two bones so the end of the second reaches `to` (in the frame the first hangs in)
// show: which way the outside of the lower one should face, for somebody with a shield on it. side: 1 left, -1 right
function reach(up, low, from, to, L1, L2, pole, show, side) {
  a.subVectors(to, from); let d = a.length(); const max = (L1 + L2) * 0.999; if (d > max) { a.multiplyScalar(max / d); d = max; } d = Math.max(d, Math.abs(L1 - L2) + 0.01); a.normalize();
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)); p.copy(pole).addScaledVector(a, -pole.dot(a)).normalize(); b.copy(a).multiplyScalar(x).addScaledVector(p, h); c.copy(a).multiplyScalar(d).sub(b).normalize();
  up.quaternion.setFromUnitVectors(DOWN, b.normalize()); q.setFromUnitVectors(DOWN, c); if (show) { a.set(side, 0, 0).applyQuaternion(q); b.copy(show).addScaledVector(c, -c.dot(show)); q.premultiply(qi.setFromAxisAngle(c, Math.atan2(p.crossVectors(a, b).dot(c), a.dot(b)))); } low.quaternion.copy(qi.copy(up.quaternion).invert().multiply(q));
}

export const BONES = ['hips', 'spine', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'legR', 'shinR', 'gun', 'wingL', 'wingR', 'earL', 'earR', 'heldL', 'heldR'];
const B = Object.fromEntries(BONES.map((n, i) => [n, i]));

export class Rig {
  // d: sizes. dress(add): puts shapes on bones, add(bone, geometry, colour, options)
  constructor(d, dress) {
    this.d = d = { hip: 0.6, thigh: 0.3, shin: 0.3, spine: 0.44, neck: 0.12, shoulder: 0.21, stance: 0.1, arm: 0.21, fore: 0.21, ...d };
    this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip); const bone = this.bone = {}; for (const n of BONES) bone[n] = new THREE.Bone();
    this.tip.add(bone.hips); bone.hips.position.y = d.hip; bone.hips.add(bone.spine, bone.legL, bone.legR); bone.spine.position.y = 0.04; bone.spine.add(bone.head, bone.armL, bone.armR, bone.gun, bone.wingL, bone.wingR); bone.head.position.set(0, d.spine + d.neck, d.headZ || 0); bone.head.add(bone.earL, bone.earR); bone.earL.position.set(...(d.ear || [0.1, 0.15, 0])); bone.earR.position.set(-(d.ear?.[0] ?? 0.1), d.ear?.[1] ?? 0.15, d.ear?.[2] ?? 0);
    bone.armL.position.set(d.shoulder, d.spine - 0.05, 0); bone.armR.position.set(-d.shoulder, d.spine - 0.05, 0); bone.foreL.position.y = bone.foreR.position.y = -d.arm; bone.armL.add(bone.foreL); bone.armR.add(bone.foreR); bone.foreL.add(bone.heldL); bone.foreR.add(bone.heldR); bone.heldL.position.y = bone.heldR.position.y = -d.fore - 0.02; bone.legL.position.x = d.stance; bone.legR.position.x = -d.stance; bone.shinL.position.y = bone.shinR.position.y = -d.thigh; bone.legL.add(bone.shinL); bone.legR.add(bone.shinR); bone.wingL.position.set(0.09, d.spine - 0.06, -0.12); bone.wingR.position.set(-0.09, d.spine - 0.06, -0.12); if (d.tails) { bone.wingL.position.set(0, 0.07, 0); bone.wingR.position.set(0, 0.07, 0); }
    this.root.updateMatrixWorld(true); const list = BONES.map(n => bone[n]), bld = new Build(list); dress((n, g, col, o = {}) => bld.add(g, col, { ...o, bone: B[n] }));
    const g = bld.geometry(), sk = new THREE.Skeleton(list), mesh = (mat, cast) => { const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = cast; this.tip.add(m); m.bind(sk, new THREE.Matrix4()); return m; };
    this.body = mesh(d.mat || MAT.body, true); this.line = mesh(MAT.inkBody, false);
    this.pose = this.rest(); this.goal = this.rest(); this.t = Math.random() * 9; this.gait = 0; this.mode = 'idle'; this.speed = 10;
  }
  rest() { const d = this.d; return { hip: d.hip, sway: 0, back: 0, lean: 0, twist: 0, roll: 0, hx: 0, hy: 0, fL: [d.stance * 1.2, 0.02], fR: [-d.stance * 1.2, -0.02], fLy: 0, fRy: 0, gun: [0, 0.2, 0.2], gr: [0, 0, 0], hL: [0.05, 0.2, 0.2], hR: [-0.08, 0.2, 0.2], tipX: 0, tipY: 0, wing: 0, ear: 0, fold: 0, edge: 0 }; }
  set(o) { this.goal = { ...this.rest(), ...o }; this.nod = this.goal.hx; }
  snap(o) { if (o) this.set(o); this.pose = JSON.parse(JSON.stringify(this.goal)); }
  solve(dt) {
    const P = this.pose, G = this.goal, k = 1 - Math.exp(-dt * this.speed); for (const n in G) { if (Array.isArray(G[n])) for (let i = 0; i < G[n].length; i++) P[n][i] += (G[n][i] - P[n][i]) * k; else P[n] += (G[n] - P[n]) * k; }
    const o = this.bone, d = this.d; o.hips.position.set(P.sway, P.hip, P.back); o.hips.rotation.set(0, P.twist * 0.35, P.roll); o.spine.rotation.set(P.lean, P.twist, 0); o.head.rotation.set(P.hx - P.lean * 0.7, P.hy - P.twist * 0.8, -P.roll);
    const hy = P.hip, knee = V().set(0, 0, 1); for (const [s, up, low, f, fy] of [[1, o.legL, o.shinL, P.fL, P.fLy], [-1, o.legR, o.shinR, P.fR, P.fRy]]) { const to = V().set(f[0] - P.sway, fy + 0.0 - hy, f[1] - P.back); reach(up, low, up.position, to, d.thigh, d.shin, knee.set(s * 0.18, 0.1, 1)); }
    o.gun.position.set(...P.gun); o.gun.rotation.set(...P.gr); o.gun.updateMatrix(); const L = V().set(...P.hL), R = V().set(...P.hR); if (d.grip && !this.free) { R.set(...d.grip[0]).applyMatrix4(o.gun.matrix); L.set(...d.grip[1]).applyMatrix4(o.gun.matrix); if (this.freeL) L.set(...P.hL); }
    if (d.scythes) { o.heldL.rotation.z = P.fold; o.heldR.rotation.z = -P.fold; o.heldL.rotation.y = P.edge; o.heldR.rotation.y = -P.edge; } const out = q => d.scythes ? V().set(q, 0.15, 0.25) : d.gorget && V().set(q * 0.75, 0.2, 0.75); reach(o.armL, o.foreL, o.armL.position, L, d.arm, d.fore, p.set(0.7, -0.9, -0.35).clone(), out(1), 1); reach(o.armR, o.foreR, o.armR.position, R, d.arm, d.fore, p.set(-0.7, -0.9, -0.35).clone(), out(-1), -1);
    if (d.cloak) { const w = Math.sin(this.t * 1.9) * 0.02, f = this.flow = (this.flow || 0) + ((this.blown ? 1 : 0) - (this.flow || 0)) * (1 - Math.exp(-dt * 6)), u = 0.16 + f * (0.75 + Math.sin(this.t * 17) * 0.07) - P.lean * 0.55 * (1 - f); o.wingL.rotation.set(u + w, 0, 0.13 + f * 0.16); o.wingR.rotation.set(u - w, 0, -0.13 - f * 0.16); }   // blown: running, so it streams out behind
    else if (d.tails) { const w = Math.sin(this.t * 1.9) * 0.025, f = this.flow = (this.flow || 0) + ((this.blown ? 1 : 0) - (this.flow || 0)) * (1 - Math.exp(-dt * 6)), u = 0.03 + f * (0.62 + Math.sin(this.t * 17) * 0.08) - P.lean * 0.8 * (1 - f); o.wingL.rotation.set(u + w, 0, 0.03 + f * 0.1); o.wingR.rotation.set(u - w, 0, -0.03 - f * 0.1); }
    else if (d.saucer) { const t = this.t, f = this.rise = (this.rise || 0) + ((this.sent ? 1 : 0) - (this.rise || 0)) * (1 - Math.exp(-dt * 7)); o.wingL.position.set(0.37 + Math.sin(t * 0.9) * 0.015 - f * 0.05, 0.7 + Math.sin(t * 1.7) * 0.022 + f * 0.42, -0.1 + f * 0.12); o.wingL.rotation.set(0.14 + Math.sin(t * 1.3) * 0.05 - P.lean, t * 0.8, 0); }   // floats at her shoulder, turning. sent: up in the air, doing something
    else if (d.gorget) { const h = this.hang || 0; o.wingL.position.set(0, 0, 0); o.wingL.scale.setScalar(Math.max(0.001, 1 - h)); o.wingR.position.set(0, 0, 0); o.wingR.scale.setScalar(Math.max(0.001, h)); }   // the front of a collar, and the broken edges it leaves
    else { o.wingL.rotation.set(0.1, -0.25 - P.wing, 0); o.wingR.rotation.set(0.1, 0.25 + P.wing, 0); } const e = (d.splay ?? 0.12) - (d.saucer ? P.fold * 0.62 : 0); this.hang = (this.hang || 0) + ((this.flop ? 1 : 0) - (this.hang || 0)) * k; o.earL.rotation.set(d.slip ? 0 : P.ear, 0, -e - this.hang * (d.slip || 1.35)); o.earR.rotation.set(P.ear, 0, e); if (d.loose || d.hood) o.earR.scale.setScalar(Math.max(0.001, this.hang)); if (d.hood) { o.earL.rotation.set(-this.hang * 1.2, 0, 0); o.earL.scale.setScalar(Math.max(0.001, 1 - this.hang)); }
    if (d.paddles) { const h = this.held = (this.held || 0) + ((this.out ? 1 : 0) - (this.held || 0)) * (1 - Math.exp(-dt * 22)), up = Math.max(0.001, h), away = Math.max(0.001, 1 - h), back = P.fold * 0.75 - this.d.dangle; o.earL.scale.setScalar(Math.max(0.001, away - this.hang)); o.earR.scale.setScalar(away); o.earL.rotation.set(P.ear + back, 0, -e); o.earR.rotation.set(P.ear * 0.8 + back, 0, e); this.palm = (this.palm || 0) + ((this.show ? Math.PI : 0) - (this.palm || 0)) * k; o.heldL.rotation.y = -this.palm; o.heldR.rotation.y = this.palm; o.heldL.scale.setScalar(up); o.heldR.scale.setScalar(up); o.gun.scale.setScalar(away); }
    // fold: aerials pulled in, out of the way of a shot. flop: one ear knocked loose. slip: a visor instead, knocked crooked. hood: that comes down. paddles: they hang beside her face, one gets torn off, and out: they are in her hands and the gun is put away. show: held up with the faces turned to whoever is in front
    this.tip.rotation.x = P.tipX; this.tip.position.y = P.tipY;
  }
}
