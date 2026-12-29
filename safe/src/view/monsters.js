// The Nipper, a nest's eggs, and the things a job is about. The rest of the Ants are in bugs.js, and the Moth is in dread.js.
import * as THREE from 'three';
import { Build, box, cyl, ball, slab } from './kit.js'; import { tube, plate, segs, curve, thorn, turn } from './chitin.js';
import { MAT } from './shade.js';
import { dread } from './dread.js'; import { BUGS } from './bugs.js';

const { sin, cos, PI } = Math, B = '#e6d3b4', C1 = '#40304c', C2 = '#231a2c', FLESH = '#8c7480', HOT = '#a040f0', EYE = '#ffa01f', put = (b, i) => (g, c, o = {}) => b.add(g, c, { ...o, bone: i });
// the Nipper: a string of armoured segments that ripples along the ground, with a pair of sickles on the front
export class Grub {
  constructor() {
    this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip); const n = 6, bones = Array.from({ length: n }, () => new THREE.Bone()); bones.forEach((b, i) => { b.position.set(0, 0.2, 0.36 - i * 0.16); this.tip.add(b); }); this.bones = bones; this.root.updateMatrixWorld(true);
    if (!Grub.made) { const b = new Build(bones), w = [0.16, 0.2, 0.215, 0.19, 0.145, 0.09]; for (let i = 0; i < n; i++) { const W = w[i], a = put(b, i); a(tube([[0, 0, 0.1], [0, 0, 0], [0, 0, -0.1]], [[W * 0.78, W * 0.7], [W * 0.92, W * 0.82], [W * 0.74, W * 0.66]], { n: 8 }), FLESH, { shade: 0.4 });
        // a plate over each, lying back over the next one, lit from underneath
        a(plate([[W * 0.5, 0.1, 0.4], [W * 1.12, 0.05, 0.8], [W * 1.2, -0.06, 1], [W * 0.6, -0.15, 1], [0, -0.24, 0.8]], { bulge: W * 0.75, wrap: W * 0.55, rim: 2.4 }), i % 2 ? C2 : C1, { p: [0, W * 0.5, 0.0], r: [-PI / 2 - 0.28, 0, 0], shade: 0.1 }); if (i) thorn(a, [0, W * 1.2, -0.05], [0, 1, -0.9], 0.15 - i * 0.012, 0.03, B); for (const q of [-1, 1]) { if (i < 5) a(tube([[q * W * 0.72, W * 0.42, 0.075], [q * W * 0.98, W * 0.1, 0.08], [q * W * 0.8, -W * 0.3, 0.07]], [0.008, 0.026, 0.008], { n: 5 }), HOT, { glow: 0.3, noInk: true });
          if (i) { a(tube([[q * W * 0.75, -0.02, 0], [q * (W + 0.1), 0.05, 0.02], [q * (W + 0.15), -0.06, 0.0], [q * (W + 0.12), -0.2, 0.03]], [0.034, 0.034, 0.024, 0.001], { n: 5, ridge: 0.3, up: [0, 0, 1] }), C2); thorn(a, [q * W * 1.02, 0.06, 0], [q, 0.5, -0.4], 0.1, 0.022, B); } } if (i === 5) for (const q of [-1, 1]) thorn(a, [q * 0.04, 0.0, -0.08], [q * 0.55, 0.45, -1], 0.24, 0.024, B, [q * 0.0, 0.25, 0]); }
      const h = put(b, 0); h(tube([[0, 0.02, 0.04], [0, 0.03, 0.14], [0, 0.0, 0.25]], [[0.15, 0.12], [0.2, 0.12], [0.12, 0.06]], { n: 8, ridge: 0.2 }), C2); h(plate([[0.1, 0.12, 0.4], [0.21, 0.06, 0.9], [0.16, -0.06, 1], [0.07, -0.12, 1], [0, -0.17, 0.7]], { bulge: 0.075, wrap: 0.09, rim: 2.4 }), C1, { p: [0, 0.12, 0.13], r: [-1.2, 0, 0] }); h(tube([[0, -0.03, 0.24], [0, -0.035, 0.285]], [[0.07, 0.045], [0.05, 0.03]], { n: 7 }), '#d02a50', { glow: 0.12, noInk: true });
      for (const q of [-1, 1]) { h(tube([[q * 0.055, 0.075, 0.245], [q * 0.115, 0.09, 0.2], [q * 0.17, 0.1, 0.12]], [[0.008, 0.008], [0.026, 0.02], [0.008, 0.008]], { n: 5 }), EYE, { glow: 0.4, noInk: true }); h(tube([[q * 0.05, 0.125, 0.18], [q * 0.085, 0.13, 0.15]], [0.014, 0.005], { n: 4 }), EYE, { glow: 0.4, noInk: true }); thorn(h, [q * 0.16, 0.09, 0.1], [q, 0.35, -0.5], 0.17, 0.035, B);
        h(tube([[q * 0.1, -0.02, 0.2], [q * 0.22, -0.03, 0.29], [q * 0.235, -0.03, 0.44], [q * 0.14, -0.02, 0.57], [q * 0.02, -0.01, 0.6]], [[0.045, 0.04], [0.05, 0.035], [0.04, 0.026], [0.026, 0.018], [0.001, 0.001]], { n: 5, ridge: 0.3, t: [0.7, 0.95, 1.05, 1.1, 1.2] }), B, { shade: 0.1 }); thorn(h, [q * 0.2, -0.03, 0.34], [-q, 0, 0.35], 0.09, 0.02, B); thorn(h, [q * 0.19, -0.03, 0.45], [-q, 0, 0.3], 0.07, 0.016, B); h(tube([[q * 0.07, 0.12, 0.2], [q * 0.15, 0.24, 0.24], [q * 0.24, 0.27, 0.36]], [0.014, 0.01, 0.002], { n: 4 }), C2); }
      Grub.made = b.geometry(); }
    const g = Grub.made, sk = new THREE.Skeleton(bones); for (const [m, c] of [[MAT.body, true], [MAT.inkBody, false]]) { const s = new THREE.SkinnedMesh(g, m); s.frustumCulled = false; s.castShadow = c; s.receiveShadow = c; this.tip.add(s); s.bind(sk, new THREE.Matrix4()); if (c) this.body = s; else this.line = s; }
    this.t = Math.random() * 9; this.kind = 'grub'; this.top = 0.75; this.go = 0; this.rear = 0; this.want = 0;
  }
  solve(dt) { this.t += dt * (this.go ? 17 : 2.4); this.rear += (this.want - this.rear) * (1 - Math.exp(-dt * 12)); this.bones.forEach((b, i) => { const a = Math.sin(this.t - i * 0.95) * (this.go ? 0.075 : 0.018), f = Math.max(0, 1 - i / 2.6) * this.rear; b.position.set(Math.sin(this.t * 0.5 - i * 0.7) * (this.go ? 0.05 : 0.02), 0.19 + a + f * 0.34, 0.36 - i * 0.16 - f * 0.1); b.rotation.x = -f * 0.9 + a * 2; }); }
}
// a nest's eggs: claws of shell that have come up through the ground and closed round them
export class Clutch {
  constructor() {
    this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip); const b = new Build(), a = (g, c, o) => b.add(g, c, o), egg = (x, y, z, r, h, lean) => { a(tube([[0, -h * 0.5, 0], [0, -h * 0.28, 0], [0, 0.02, 0], [0, h * 0.3, 0], [0, h * 0.5, 0]], [r * 0.45, r * 0.9, r, r * 0.72, r * 0.12], { n: 9, up: [0, 0, 1], t: [0.6, 0.8, 1, 1.2, 1.4] }), HOT, { p: [x, y, z], r: lean, glow: 0.18, shade: 0.4 }); };
    egg(0, 0.86, 0, 0.36, 1.3, [0, 0, 0]); for (const [t, d, r, h] of [[0.5, 0.42, 0.2, 0.62], [1.9, 0.44, 0.17, 0.5], [3.0, 0.4, 0.21, 0.66], [4.2, 0.45, 0.16, 0.46], [5.4, 0.42, 0.19, 0.58]]) egg(sin(t) * d, h * 0.46, cos(t) * d, r, h, [cos(t) * 0.28, 0, -sin(t) * 0.28]);
    // something curled up inside the big one
    for (const [i, y] of [[0, 1.08], [1, 0.92], [2, 0.76], [3, 0.64]]) a(tube([[-0.1 + i * 0.02, y + 0.03, 0.31], [0.02, y, 0.355], [0.12 - i * 0.02, y + 0.03, 0.31]], [0.012, 0.045 - i * 0.006, 0.012], { n: 5 }), '#4a1f66', { noInk: true });
    for (let k = 0; k < 7; k++) { const t = k / 7 * PI * 2 + 0.25, s = sin(t), c = cos(t), h = 1.45 + (k % 3) * 0.22, at = (r, y) => [s * r, y, c * r], P = curve([at(0.74, -0.05), at(0.66, 0.3), at(0.56, 0.8), at(0.42, h * 0.8), at(0.16, h)], 6); segs([at(0.74, -0.05), at(0.66, 0.3), at(0.56, 0.8), at(0.42, h * 0.8), at(0.16, h)], [[0.16, 0.1], [0.13, 0.09], [0.1, 0.075], [0.07, 0.055], [0.008, 0.008]], 6, { n: 6, up: [s, 0.2, c], rim: 2.3, lip: 0.14, ridge: 0.35 }).forEach((g, i) => a(g, i % 2 ? C2 : C1, {})); for (const i of [2, 4]) thorn((g, col, o) => a(g, col, o), P[i], [s, 0.5, c], 0.2 - i * 0.02, 0.04, B, [0, 0.3, 0]); }
    for (let k = 0; k < 9; k++) { const t = k / 9 * PI * 2, s = sin(t), c = cos(t); a(plate([[0.1, 0.05, 0.6], [0.2, -0.06, 1], [0.13, -0.26, 1], [0, -0.42, 0.6]], { bulge: 0.08, wrap: 0.05, rim: 2 }), k % 2 ? C1 : C2, { p: [s * 0.5, 0.18, c * 0.5], r: turn([c, 0, -s], [-s, 0.42, -c]) }); }
    const m = b.mesh({ mat: MAT.body }); this.tip.add(m); this.body = m.body; this.line = m.line; this.t = 0; this.kind = 'clutch'; this.top = 1.7;
  }
  solve(dt) { this.t += dt; const k = 1 + Math.sin(this.t * 1.6) * 0.025; this.tip.scale.set(k, 2 - k, k); }
}
// Things the job is about: they stand still, and have health of their own
export class Item {
  constructor(kind) {
    this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip); const b = new Build(); this.kind = kind; this.t = 0;
    if (kind === 'genny') {
      b.add(box(0.9, 0.12, 0.7, 0.03), '#1a1d2b', { p: [0, 0.1, 0] }); b.add(box(0.82, 0.62, 0.6, 0.06), '#d8a02c', { p: [0, 0.5, 0], shade: 0.4 }); b.add(box(0.5, 0.3, 0.02, 0.01), '#1a1d2b', { p: [-0.1, 0.55, 0.305] }); for (let k = 0; k < 5; k++) b.add(box(0.46, 0.025, 0.03, 0.005), '#5b6078', { p: [-0.1, 0.44 + k * 0.055, 0.31], noInk: true }); b.add(cyl(0.045, 0.045, 0.34, 8), '#5b6078', { p: [0.28, 0.94, -0.14] }); b.add(box(0.12, 0.12, 0.03, 0.01), '#7dffb0', { p: [0.28, 0.6, 0.31], glow: 1.4 }); for (const x of [-0.36, 0.36]) b.add(cyl(0.13, 0.13, 0.1, 12), '#14151f', { p: [x, 0.13, 0.34], r: [Math.PI / 2, 0, 0] });
      b.add(cyl(0.035, 0.045, 2.0, 8), '#4a4f68', { p: [-0.28, 1.7, -0.16] }); b.add(box(0.76, 0.06, 0.06, 0.01), '#4a4f68', { p: [-0.28, 2.66, -0.16] }); for (const x of [-0.58, 0.02]) { b.add(box(0.26, 0.22, 0.14, 0.03), '#2a2d40', { p: [x, 2.72, -0.12], r: [0.5, 0, 0] }); b.add(box(0.21, 0.17, 0.03, 0.01), '#fff6d8', { p: [x, 2.69, -0.04], r: [0.5, 0, 0], glow: 2, noInk: true }); }
      this.top = 1.05;
    } else {
      b.add(box(0.7, 0.1, 0.42, 0.02), '#5f6376', { p: [0, 0.05, 0] }); b.add(box(0.62, 1.05, 0.34, 0.04), '#3f6a5c', { p: [0, 0.6, 0], shade: 0.4 }); b.add(box(0.68, 0.07, 0.4, 0.02), '#55806f', { p: [0, 1.15, 0] }); b.add(box(0.02, 0.9, 0.02, 0.004), '#182820', { p: [0, 0.6, 0.175] }); b.add(slab([[-0.03, 0.14], [0.05, 0.02], [0.0, 0.02], [0.03, -0.14], [-0.05, 0.0], [0.0, 0.0]], 0.01), '#ffd23e', { p: [-0.16, 0.8, 0.18], glow: 0.6 }); b.add(box(0.05, 0.16, 0.05, 0.01), '#c9cbd8', { p: [0.08, 0.62, 0.19] });
      const lamp = c => { const q = new Build(); q.add(ball(0.065, 10, 8), c, { p: [0.17, 0.92, 0.18], glow: 2.2 }); const m = q.mesh({ mat: MAT.body, ink: false }); this.tip.add(m); return m; }; this.red = lamp('#ff4d3e'); this.green = lamp('#7dffb0'); this.top = 1.3;
    }
    const m = b.mesh({ mat: MAT.body }); this.tip.add(m); this.body = m.body; this.line = m.line; this.set1(false);
  }
  set1(on) { this.on = on; if (this.red) { this.red.visible = !on; this.green.visible = on; } }
  solve(dt) { this.t += dt; if (this.kind === 'genny') this.tip.position.y = Math.sin(this.t * 40) * 0.004; }
}
const BODIES = { ...BUGS, dread, great: dread }; export const monster = k => k === 'grub' ? new Grub() : k === 'clutch' ? new Clutch() : BODIES[k]();
