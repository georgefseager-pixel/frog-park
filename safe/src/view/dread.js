// The one from the end of the first day, after its portrait: plum-dark, a pale ruff, ribs outside, ragged wings, and two scythes it holds over its head.
import * as THREE from 'three';
import { box, cyl, ball, pill, slab } from './kit.js';
import { Rig } from './rig.js';

const SKIN = '#4a2b45', DEEP = '#2c1a2e', PLATE = '#5c3550', BONE = '#e6d3b4', PALE = '#f2e4ca', WING = '#8f7a92', WING2 = '#6d5a74', G = 0.13, EYE = '#ff9500', INK = '#1a1020';
const UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Euler();
// a spike from `at` pointing along `dir`
const spike = (a, bone, at, dir, len, rad, col, o = {}) => { v.set(...dir).normalize(); q.setFromUnitVectors(UP, v); e.setFromQuaternion(q); a(bone, cyl(0.002, rad, len, o.n || 5), col, { p: at.map((c, k) => c + v.getComponent(k) * len / 2), r: [e.x, e.y, e.z], ...o }); };
const flip = (pts, k) => pts.map(([x, y]) => [x * k, y]);
const upper = [[0, 0.1], [0.3, 0.16], [0.62, 0.02], [0.9, -0.3], [1.08, -0.72], [1.16, -1.2], [1.02, -1.08], [1.0, -1.42], [0.86, -1.16], [0.8, -1.56], [0.66, -1.2], [0.56, -1.46], [0.44, -1.06], [0.3, -1.12], [0.16, -0.6], [0.04, -0.3]];
const lower = [[0, -0.2], [0.3, -0.5], [0.62, -0.86], [0.9, -1.28], [1.04, -1.78], [0.9, -1.66], [0.88, -2.06], [0.72, -1.76], [0.66, -2.18], [0.5, -1.8], [0.4, -2.0], [0.26, -1.5], [0.12, -1.2], [0.03, -0.6]];
const almond = (w, h) => [[0, h], [w * 0.7, h * 0.35], [w, -h * 0.1], [w * 0.6, -h * 0.6], [0, -h], [-w * 0.7, -h * 0.35], [-w, h * 0.1], [-w * 0.6, h * 0.6]];
// the blade: hangs from the wrist along -y, bowed out to one side and coming to a point
const blade = k => slab(flip([[-0.07, 0.06], [0.1, 0.08], [0.2, -0.1], [0.25, -0.36], [0.22, -0.66], [0.12, -0.96], [-0.04, -1.22], [0.04, -0.9], [0.07, -0.62], [0.05, -0.36], [-0.02, -0.14]], k), 0.075);

export function dread() {
  const r = new Rig({ hip: 1.12, thigh: 0.62, shin: 0.64, spine: 1.0, shoulder: 0.4, arm: 0.62, fore: 0.56, stance: 0.24, headZ: 0.26, neck: 0.1, ear: [0.09, 0.3, 0.06], splay: 0.42, scythes: true }, a => {
    // hips: overlapping plates, like a skirt
    a('hips', box(0.44, 0.4, 0.38, 0.12), DEEP); for (let k = 0; k < 9; k++) { const t = k / 9 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); a('hips', box(0.3, 0.5, 0.05, 0.02, [0.7, 1]), k % 2 ? SKIN : PLATE, { p: [s * 0.29, -0.2, c * 0.26], r: [-c * 0.35, t, 0], shade: 0.5 }); }
    for (let k = 0; k < 6; k++) a('hips', ball(0.27 - k * 0.035, 10, 8), k % 2 ? PLATE : SKIN, { p: [0, 0.0 - k * 0.09, -0.26 - k * 0.17], s: [1, 0.85, 1.1], shade: 0.5 }); spike(a, 'hips', [0, -0.45, -1.18], [0, -0.3, -1], 0.42, 0.07, BONE);
    // a long body in rings, with its ribs on the outside
    a('spine', box(0.4, 0.5, 0.34, 0.1, [1.15, 1.05]), SKIN, { p: [0, 0.22, 0], shade: 0.4 }); a('spine', box(0.56, 0.56, 0.44, 0.15, [1.25, 1.1]), SKIN, { p: [0, 0.7, 0], shade: 0.35 }); for (let k = 0; k < 4; k++) a('spine', slab([[-0.2, 0.07], [0, 0], [0.2, 0.07], [0.16, -0.06], [0, -0.13], [-0.16, -0.06]], 0.06), k % 2 ? DEEP : PLATE, { p: [0, 0.38 - k * 0.12, 0.18 - k * 0.004], noInk: true });
    a('spine', box(0.07, 0.42, 0.06, 0.02, [1.4, 1]), BONE, { p: [0, 0.68, 0.27], r: [-0.06, 0, 0] }); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { a('spine', slab(flip([[0, 0.02], [0.16, 0.07], [0.29, 0.02], [0.35, -0.12], [0.27, -0.03], [0.15, 0.015], [0, -0.045]], s), 0.06), BONE, { p: [s * 0.02, 0.82 - k * 0.135, 0.265 - k * 0.018], r: [0, s * 0.42, 0], shade: 0.3 }); }
    // the ruff: three rings of spikes, swept out and up
    for (let k = 0; k < 24; k++) { const t = k / 24 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); spike(a, 'spine', [s * 0.24, 1.0, 0.06 + c * 0.2], [s, 0.35 + (k % 3) * 0.12 - c * 0.35, c * 0.85], 0.42 + (k % 2) * 0.12, 0.095, k % 2 ? PALE : BONE, { shade: 0.1 }); }
    for (let k = 0; k < 18; k++) { const t = (k + 0.5) / 18 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); spike(a, 'spine', [s * 0.2, 1.05, 0.1 + c * 0.17], [s, 0.95 - c * 0.5, c * 0.7], 0.34 + (k % 2) * 0.1, 0.09, k % 2 ? BONE : PALE, { shade: 0.1 }); } for (let k = 0; k < 7; k++) { const s = (k - 3) / 3; spike(a, 'spine', [s * 0.2, 0.96, 0.24], [s * 0.7, -0.75, 0.6], 0.34 - Math.abs(s) * 0.05, 0.085, k % 2 ? PALE : BONE, { shade: 0.1 }); }
    // the head: a bone mask, two lamps and two small ones, and a beak
    a('head', ball(0.23, 14, 10), SKIN, { p: [0, 0.1, -0.02], s: [1, 1.05, 1] }); a('head', slab([[-0.1, 0.33], [0, 0.46], [0.1, 0.33], [0.075, 0.2], [0.05, 0.06], [0.055, -0.08], [0, -0.24], [-0.055, -0.08], [-0.05, 0.06], [-0.075, 0.2]], 0.1), PALE, { p: [0, 0.05, 0.19], r: [-0.18, 0, 0], shade: 0.25 }); spike(a, 'head', [0, -0.06, 0.24], [0, -1, 0.35], 0.22, 0.05, BONE);
    for (const s of [-1, 1]) { a('head', ball(0.142, 14, 10), INK, { p: [s * 0.182, 0.12, 0.13] }); a('head', ball(0.13, 14, 10), EYE, { p: [s * 0.192, 0.12, 0.156], glow: G, noInk: true, shade: 0.1 }); a('head', ball(0.055, 9, 7), INK, { p: [s * 0.115, 0.295, 0.15] }); a('head', ball(0.048, 9, 7), EYE, { p: [s * 0.118, 0.297, 0.166], glow: G, noInk: true }); spike(a, 'head', [s * 0.07, -0.07, 0.17], [s * -0.2, -1, 0.55], 0.2, 0.035, INK);
      const E = s > 0 ? 'earL' : 'earR'; a(E, box(0.028, 0.86, 0.028, 0.006, [0.5, 0.5]), INK, { p: [0, 0.4, 0], r: [-0.1, 0, 0] }); for (let k = 0; k < 14; k++) for (const t of [-1, 1]) a(E, box(0.17 * (1 - k * 0.045), 0.022, 0.014, 0.004), k % 2 ? DEEP : SKIN, { p: [t * 0.075 * (1 - k * 0.045), 0.1 + k * 0.053, -k * 0.005], r: [0, 0, t * 0.7], noInk: k % 3 > 0 }); }
    for (const [S, s] of [['L', 1], ['R', -1]]) {
      // the big arms, plated at the shoulder and elbow, and the scythes
      a('arm' + S, pill(0.095, 0.42, 8), SKIN, { p: [0, -0.3, 0] }); a('arm' + S, box(0.24, 0.3, 0.28, 0.08, [0.8, 0.8]), PLATE, { p: [s * 0.03, -0.03, 0] }); spike(a, 'arm' + S, [s * 0.1, -0.05, 0], [s, 0.5, 0], 0.26, 0.055, BONE); spike(a, 'arm' + S, [s * 0.05, -0.55, 0], [s * 0.6, -1, 0], 0.24, 0.06, BONE);
      a('fore' + S, pill(0.078, 0.36, 8), DEEP, { p: [0, -0.26, 0] }); a('fore' + S, box(0.15, 0.3, 0.17, 0.05, [0.7, 0.7]), PLATE, { p: [0, -0.2, 0] }); spike(a, 'fore' + S, [s * 0.05, -0.42, 0], [s, 0.5, 0], 0.2, 0.045, BONE);
      const H = 'held' + S; a(H, ball(0.1, 10, 8), DEEP, {}); a(H, blade(s), BONE, { shade: 0.15 }); a(H, slab(flip([[0.03, 0.02], [0.13, 0], [0.17, -0.3], [0.13, -0.55], [0.09, -0.3]], s), 0.1), PALE, { noInk: true, shade: 0 });
      // the small ones, folded in front
      a('spine', pill(0.05, 0.3, 7), SKIN, { p: [s * 0.36, 0.42, 0.12], r: [-0.7, 0, s * 0.5] }); a('spine', pill(0.042, 0.28, 7), DEEP, { p: [s * 0.32, 0.26, 0.34], r: [-1.25, 0, -s * 0.75] }); spike(a, 'spine', [s * 0.43, 0.29, 0.22], [s, -0.6, 0], 0.18, 0.04, BONE); for (let k = 0; k < 3; k++) spike(a, 'spine', [s * (0.18 + k * 0.03), 0.27 - k * 0.04, 0.46], [-s * 0.7, -0.5 - k * 0.25, 0.5], 0.16, 0.024, BONE);
      // legs
      a('leg' + S, pill(0.13, 0.38, 9), SKIN, { p: [0, -0.28, 0] }); a('leg' + S, box(0.27, 0.44, 0.24, 0.08, [1, 1]), PLATE, { p: [s * 0.03, -0.2, 0.03], shade: 0.5 }); a('shin' + S, pill(0.082, 0.44, 8), DEEP, { p: [0, -0.3, 0] }); a('shin' + S, box(0.17, 0.36, 0.1, 0.04, [1.1, 1]), PLATE, { p: [0, -0.18, 0.08] }); spike(a, 'shin' + S, [0, 0.0, 0.08], [0, 0.9, 0.8], 0.22, 0.055, BONE); for (const k of [-1, 0, 1]) spike(a, 'shin' + S, [k * 0.06, -0.6, 0.06], [k * 0.45, -0.12, 1], 0.28, 0.05, BONE);
      // wings: two to a side, torn along the bottom, an eye on each
      const W = 'wing' + S; a(W, slab(flip(upper, s), 0.025), WING, { p: [0, 0.05, -0.12], shade: 0.35 }); a(W, slab(flip(lower, s), 0.025), WING2, { p: [0, 0.1, -0.2], shade: 0.35 }); for (let k = 0; k < 4; k++) a(W, box(0.02, 0.95 - k * 0.1, 0.012, 0.004), WING2, { p: [s * (0.32 + k * 0.17), -0.38 - k * 0.12, -0.1], r: [0, 0, s * (0.5 - k * 0.12)], noInk: true });
      for (const [x, y, z, k] of [[0.72, -0.55, -0.12, 1], [0.7, -1.22, -0.2, 0.9]]) for (const z1 of [0.02, -0.02]) { a(W, slab(flip(almond(0.15 * k, 0.24 * k), s), 0.02), INK, { p: [s * x, y, z + z1], r: [0, 0, -s * 0.35], noInk: true }); a(W, slab(flip(almond(0.105 * k, 0.185 * k), s), 0.02), EYE, { p: [s * x, y, z + z1 * 1.6], r: [0, 0, -s * 0.35], glow: G, noInk: true, shade: 0 }); }
    }
  }); r.free = true; r.kind = 'dread'; r.top = 3.05; return r;
}
// how it holds itself
export const DREAD = {
  loom: { hL: [0.72, 1.36, 0.1], hR: [-0.72, 1.36, 0.1], fold: 2.75, edge: 0.3, lean: 0.12, hip: 1.05, fL: [0.34, 0.22], fR: [-0.34, -0.18], wing: 0.1 },
  still: { hL: [0.66, 0.95, 0.3], hR: [-0.66, 0.95, 0.3], fold: 2.6, edge: 0.5, lean: 0.2, hip: 1.0, fL: [0.32, 0.2], fR: [-0.32, -0.16], wing: 0 },
  raise: { hL: [0.55, 1.95, -0.1], hR: [-0.55, 1.95, -0.1], fold: 1.9, edge: 0.9, lean: -0.22, hip: 1.14, fL: [0.34, 0.3], fR: [-0.34, -0.26], wing: 0.6 },
  strike: { hL: [0.22, 0.12, 1.0], hR: [-0.22, 0.12, 1.0], fold: 0.35, edge: 1.3, lean: 0.72, hip: 0.86, fL: [0.34, 0.52], fR: [-0.34, -0.36], wing: 0.3 },
  // both blades in the road
  stuck: { hL: [0.34, -0.42, 0.95], hR: [-0.34, -0.42, 0.95], fold: 0.1, edge: 1.2, lean: 0.95, hip: 0.8, fL: [0.42, 0.1], fR: [-0.42, -0.3], wing: 0.7 },
  // face down, everything out to the sides
  fallen: { hL: [1.05, 1.0, 0.1], hR: [-0.95, 0.75, 0.15], fold: 1.2, edge: 0.4, lean: 0.1, hip: 1.05, fL: [0.42, -0.1], fR: [-0.36, 0.05], wing: 0.85, hx: -0.35 },
  curl: { hL: [0.5, 0.5, 0.7], hR: [-0.5, 0.5, 0.7], fold: 2.3, edge: 0.6, lean: 0.75, hip: 0.72, fL: [0.4, 0.3], fR: [-0.4, -0.2], wing: 0.1, hx: 0.3 },
};
