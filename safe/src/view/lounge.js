// How people sit, lie about and work in the S.A.F.E. House, and what they've got in their hands.
// Every pose is one function of t (seconds, always going) and k (seconds spent actually doing the job, which stop when time does).
// Feet (fL, fR: across, forward; fLy, fRy: up) are measured from the floor under them. Hands (hL, hR: across, up, forward) are measured from the bottom of the spine,
// so they come along when the body leans: the shoulders are 0.39 up, the chin about 0.52. pel tips the hips back (less than 0) and lean bends the waist.
import { box, cyl, ball, ring } from './kit.js';
const sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, pi = Math.PI, clamp = (v, a, b) => max(a, min(b, v)), ease = k => k * k * (3 - 2 * k), now = (t, every, long) => { const q = (t % every) / long; return q < 1 ? sin(q * pi) : 0; };   // now: something that happens once in a while
const OUT = { pL: [1, -0.25, 0.1], pR: [-1, -0.25, 0.1] };

export const ACTS = {
  // in the armchair with a book, one ankle on the other knee
  read: t => ({ hip: 0.4, pel: -0.3, lean: 0.16, roll: 0.03, fL: [0.13, 0.36], fR: [0.05, 0.42], fRy: 0.27, kR: [-1, 0.35, 0.25], own: 1, tR: [-0.5, 0.9, 0], hL: [0.09, 0.2, 0.27], hR: [-0.09 + now(t, 7, 0.8) * 0.12, 0.2 + now(t, 7, 0.8) * 0.05, 0.27], hx: 0.42 + sin(t * 0.4) * 0.03, hy: sin(t * 0.9) * 0.07 }),
  // tipped back in a chair with both boots on the table
  feet: t => ({ hip: 0.4, pel: -0.6 + sin(t * 1.3) * 0.03, lean: 0.1, fL: [0.09, 0.56], fLy: 0.35, fR: [0.03, 0.54], fRy: 0.44 + now(t, 3.1, 0.5) * 0.02, kL: [0.2, 1, 0.2], kR: [-0.3, 1, 0.2], own: 1, tL: [-1.05, 0.15, 0], tR: [-1.1 + sin(t * 4) * 0.1, -0.2, 0], hL: [0.1, 0.55, -0.12], hR: [-0.1, 0.55, -0.12], pL: [0.8, 0.8, -0.1], pR: [-0.8, 0.8, -0.1], hx: 0.4, hy: sin(t * 0.45) * 0.22 }),
  // flat out along the sofa, one knee up and one arm hanging off it
  doze: t => { const b = sin(t * 1.1); return { hip: 0.42, pel: -1.3, lean: 0.2 + b * 0.02, roll: 0, fL: [0.1, 0.3], fLy: 0.35, fR: [-0.1, 0.57], fRy: 0.36, kL: [0.35, 1, 0], own: 1, tL: [0, 0.1, 0], tR: [-1.25, -0.4, 0], hL: [0.44, 0.26, -0.24], hR: [-0.02, 0.06, 0.2 + b * 0.012], pL: [0.8, -0.4, -0.6], pR: [-1, -0.3, 0.5], hx: 0.12, hy: 0.62 }; },
  // back against the lockers, arms folded, one boot up behind
  lean: t => ({ hip: 0.57, back: -0.02, pel: -0.1, lean: -0.1, sway: 0.02, roll: -0.05, fL: [0.1, 0.17], fR: [-0.09, -0.13], fRy: 0.2, kR: [-0.35, 0.1, 1], own: 1, tL: [0, 0.35, 0], tR: [0.75, -0.2, 0], hL: [-0.13, 0.23, 0.2], hR: [0.12, 0.29, 0.22], pL: [1, -0.7, 0.1], pR: [-1, -0.7, 0.1], hx: 0.14, hy: sin(t * 0.5) * 0.4, wL: [0, 0, 0] }),
  // cross-legged on a cushion on the floor
  floor: t => ({ hip: 0.2, pel: -0.12, lean: 0.12 + sin(t * 1.1) * 0.015, fL: [-0.1, 0.21], fR: [0.09, 0.3], fLy: 0.0, fRy: 0.01, kL: [1, 0.2, 0.3], kR: [-1, 0.2, 0.3], own: 1, tL: [0, -1.2, 0.5], tR: [0, 1.2, -0.5], hL: [0.24, 0.02, 0.25], hR: [-0.24, 0.02, 0.25], pL: [1, 0, -0.2], pR: [-1, 0, -0.2], hx: 0.02 + now(t, 5, 1.4) * 0.16, hy: sin(t * 0.36) * 0.34 }),
  // on a stool at the little table, filling something in
  write: t => ({ hip: 0.52, pel: 0.06, lean: 0.2, fL: [0.13, 0.24], fLy: 0.1, fR: [-0.11, 0.12], fRy: 0.1, kL: [0.3, 0.1, 1], kR: [-0.35, 0.1, 1], hL: [0.12, 0.14, 0.27], hR: [-0.04 + sin(t * 6) * 0.018 * (sin(t * 0.9) > -0.4), 0.2 + cos(t * 6) * 0.008, 0.29], hx: 0.34 - now(t, 6.5, 1.6) * 0.4, hy: now(t, 6.5, 1.6) * 0.3 }),
  // standing about with a cup of tea, all her weight on one leg
  tea: t => { const s = now(t, 5.2, 2.2) ** 0.7; return { hip: 0.585, sway: 0.05, roll: 0.09, lean: -0.04 - s * 0.05, fL: [0.13, 0], fR: [-0.1, 0.12], kR: [-0.5, 0.1, 1], own: 1, tL: [0, 0.2, 0], tR: [0, -0.55, 0], hL: [-0.1, 0.15, 0.19], hR: [-0.12 + s * 0.06, 0.32 + s * 0.17, 0.25 - s * 0.05], pR: [-1, -0.9, 0], pL: [1, -0.8, 0], hx: 0.08 - s * 0.2, hy: sin(t * 0.4) * 0.25 * (1 - s) }; },
  // leaning back on the counter with his ankles crossed, eating toast
  toast: t => { const s = now(t, 3.4, 1.5) ** 0.7; return { hip: 0.565, back: -0.02, pel: -0.12, lean: 0.02, fL: [0.03, 0.2], fR: [-0.02, 0.29], kR: [0.2, 0.1, 1], own: 1, tL: [0, 0.15, 0], tR: [0.25, 0.25, 0], fRy: 0.03, hL: [0.33, 0.08, -0.12], pL: [0.5, 0, -1], hR: [-0.17 + s * 0.12, 0.2 + s * 0.3, 0.26 - s * 0.04], pR: [-1, -0.8, 0], hx: 0.05 + (s > 0.6 ? sin(t * 15) * 0.04 : 0), hy: sin(t * 0.37) * 0.3 }; },
  // across the desk from you, elbows on it, making a point
  talk: (t, k) => { const g = max(0, sin(k * 0.8)) ** 0.5, w = sin(k * 5) * g, back = clamp(sin(k * 0.23) * 4 - 2.4, 0, 1); return { hip: 0.45, pel: -0.05 - back * 0.2, lean: 0.26 - back * 0.2, fL: [0.13, 0.32], fR: [-0.14, 0.2], roll: 0, twist: 0.1 * g, hL: [0.17 - back * 0.3, 0.13 + back * 0.12, 0.25 - back * 0.06], hR: [-0.17 - g * 0.05 + back * 0.29 * (1 - g), 0.13 + g * 0.33 + w * 0.06 + back * 0.12 * (1 - g), 0.27], pL: [1, -0.6, 0], pR: [-1, -0.6, 0], hx: -0.02 + sin(k * 1.9) * 0.06, hy: 0.2 + sin(k * 0.5) * 0.12 }; },
  // sitting up in bed with a blanket over their legs
  bed: t => { const b = sin(t * 1.2) * 0.012; return { hip: 0.45, back: -0.06, pel: -0.42, lean: -0.12 + b, fL: [0.1, 0.5], fLy: 0.34, fR: [-0.1, 0.49], fRy: 0.34, own: 1, tL: [-1.2, 0.2, 0], tR: [-1.2, -0.2, 0], hL: [0.2, 0.0, 0.24], hR: [-0.1, 0.05, 0.27], pL: [1, -0.3, -0.3], pR: [-1, -0.3, -0.2], hx: 0.3 + b, hy: -0.35 + sin(t * 0.33) * 0.28 }; },
  // left, left, right: her feet planted and her whole back in it
  punch: (t, k) => {
    const c = k * 1.5, n = Math.floor(c) % 4, q = c % 1, L = n !== 1 && n !== 3, w = q < 0.14 ? ease(q / 0.14) : q < 0.34 ? 1 : q < 0.68 ? 1 - ease((q - 0.34) / 0.34) : 0, load = q > 0.68 ? sin((q - 0.68) / 0.32 * pi) : 0, bob = sin(c * pi * 2) * 0.012;
    return { hip: 0.53 + bob - w * 0.02, sway: 0, back: w * 0.05, lean: 0.14 + w * 0.12, twist: (L ? -0.5 : 0.75) * w * 1 + (L ? 0.12 : -0.2) * load - 0.3 * (1 - w), fL: [0.13, 0.22], fR: [-0.15, -0.2], fRy: w * (L ? 0 : 0.06), kL: [0.3, 0.1, 1], kR: [-0.5, 0.1, 1], hL: L ? [0.1 + w * 0.18, 0.47 + w * 0.1, 0.2 + w * 0.3 - load * 0.05] : [0.1, 0.5, 0.17], hR: L ? [-0.09, 0.49, 0.15] : [-0.09 - w * 0.31, 0.48 + w * 0.1, 0.15 + w * 0.28 - load * 0.06], pL: [0.8, -1, 0], pR: [-0.8, -1, 0], hx: 0.12, hy: 0.15, hit: w > 0.9 };
  },
  // a bar off the floor, up to the chest and over his head
  lift: (t, k) => {
    const c = (k * 0.3) % 1, s = (a, b) => ease(clamp((c - a) / (b - a), 0, 1)), up = s(0.06, 0.24) - s(0.88, 0.99), rack = s(0.2, 0.32) - s(0.76, 0.88), over = s(0.4, 0.52) - s(0.66, 0.76), low = 1 - up, dip = now(c + 0.63, 1, 0.09) * 0.05, shake = over * sin(t * 24) * 0.005;
    return { hip: 0.58 - low * 0.24 - dip, back: -low * 0.13, pel: low * 0.25, lean: 0.02 + low * 0.55 - over * 0.05, fL: [0.18, 0.02], fR: [-0.18, 0.02], kL: [0.5, 0.1, 1], kR: [-0.5, 0.1, 1], own: 1, tL: [0, 0.35, 0], tR: [0, -0.35, 0], hL: [0.26 + shake, 0.0 + low * -0.02 + rack * 0.42 + over * 0.42, 0.13 + low * 0.16 + rack * 0.06 - over * 0.13], hR: [-0.26 + shake, 0.0 + low * -0.02 + rack * 0.42 + over * 0.42, 0.13 + low * 0.16 + rack * 0.06 - over * 0.13], pL: [1, -0.8 + rack * 0.6, 0.4 * rack - 0.3], pR: [-1, -0.8 + rack * 0.6, 0.4 * rack - 0.3], hx: -low * 0.25 - over * 0.12 };
  },
  // a proper swing, from right over their shoulder
  hammer: (t, k) => { const q = (k * 1.05) % 1, up = q < 0.55 ? ease(q / 0.55) : q < 0.64 ? 1 : max(0, 1 - ((q - 0.64) / 0.1) ** 1.6), down = q > 0.74 ? now(q - 0.74, 1, 0.26) : 0; return { hip: 0.585 - down * 0.02, pel: 0.05, lean: 0.32 - up * 0.36 + down * 0.08, twist: -up * 0.45, roll: 0, fL: [0.15, 0.1], fR: [-0.14, -0.12], hL: [0.15, -0.05, 0.36], hR: [-0.06 - up * 0.23, -0.12 + up * 0.86, 0.44 - up * 0.44], pL: [1, -0.5, 0], pR: [-1, -0.5 + up * 0.3, -0.2 + up * 0.5], hx: 0.3 - up * 0.05, hy: 0.05 + up * 0.3, hit: q > 0.74 && q < 0.82 }; },
  // bent right over something small and hot
  solder: (t, k) => ({ hip: 0.57, pel: 0.12, lean: 0.36 + sin(k * 0.7) * 0.02, fL: [0.13, 0.02], fR: [-0.13, -0.08], hL: [0.12, 0.1, 0.33], hR: [-0.07 + sin(k * 1.3) * 0.03, 0.2 + sin(k * 2.1) * 0.015, 0.32], ...OUT, hx: 0.24, hy: sin(k * 0.7) * 0.08, hit: sin(k * 9) * sin(k * 2.3) > 0.55 }),
  // one eye to the microscope, then up to write on something
  peer: (t, k) => { const c = k % 9, up = c > 6 ? ease(min(1, (c - 6) * 2.5, (9 - c) * 2.5)) : 0; return { hip: 0.57, pel: 0.14 * (1 - up), lean: 0.42 - up * 0.4, fL: [0.14, 0.02], fR: [-0.13, -0.1], hL: [0.15 - up * 0.02, 0.1 + up * 0.38, 0.3 - up * 0.08], hR: [-0.1 + sin(k * 2.4) * 0.014, 0.14 + up * 0.08, 0.33], ...OUT, hx: 0.22 - up * 0.3, hy: up * 0.25, roll: 0 }; },
  // ---- not from any room ----
  held: t => ({ hip: 0.62, lean: 0.12, fL: [0.13, sin(t * 7) * 0.16], fLy: 0.1 + sin(t * 7 + 1) * 0.06, fR: [-0.13, -sin(t * 7) * 0.16], fRy: 0.1 - sin(t * 7 + 1) * 0.06, own: 1, tL: [0.7, 0.2, 0], tR: [0.7, -0.2, 0], hL: [0.38, 0.4 + sin(t * 8) * 0.09, 0.08], hR: [-0.38, 0.4 + sin(t * 8 + 2) * 0.09, 0.08], pL: [0.4, -1, 0], pR: [-0.4, -1, 0], hx: 0.05, hy: sin(t * 3) * 0.2 }),
  cheer: t => { const j = abs(sin(t * 6.5)); return { hip: 0.55 + j * 0.05, lean: -0.08, fL: [0.15, 0.04], fR: [-0.13, -0.03], twist: 0.15, hL: [0.24, 0.1, 0.02], pL: [1, 0.1, -0.6], hR: [-0.16, 0.6 + j * 0.13, 0.14], pR: [-1, -0.6, 0.3], hx: -0.12 }; },
  alert: t => ({ hip: 0.56, lean: 0.14, fL: [0.15, 0.16], fR: [-0.14, -0.16], kL: [0.3, 0.1, 1], kR: [-0.5, 0.1, 1], twist: -0.2, hL: [0.2, 0.2, 0.24], hR: [-0.24, 0.1, 0.12], hx: -0.12, hy: sin(t * 3) * 0.25 }),
  stand: t => ({ hip: 0.59, sway: 0.03, roll: 0.05, fL: [0.12, 0.02], fR: [-0.12, 0.05], hL: [0.23, 0.0, 0.05], hR: [-0.23, 0.0, 0.05], hy: sin(t * 0.7) * 0.2 }),
};

// ---- what's in their hands ----
// at: R or L is that palm, both is half way between the two. It stays the way up it's put, however the arm turns, and tips with r. up: how far above the hand it sits
const WOOD = '#8a5f42', STEEL = '#c9d0de', INK = '#0d0f1c', disc = [0, 0, pi / 2];
export const HOLDS = {
  read: [{ at: 'both', p: [0, 0.05, 0.03], r: [-0.55, 0, 0], f: b => { for (const q of [-1, 1]) { b.add(box(0.17, 0.23, 0.02, 0.004), '#a8433c', { p: [q * 0.082, 0, 0], r: [0, q * 0.28, 0] }); b.add(box(0.15, 0.21, 0.02, 0.002), '#f4efe4', { p: [q * 0.08, 0.004, -0.014], r: [0, q * 0.28, 0], noInk: true }); } } }],
  write: [{ at: 'L', p: [-0.05, 0.03, 0.03], r: [-1.15, 0, 0], f: b => { b.add(box(0.2, 0.26, 0.016, 0.004), WOOD); b.add(box(0.17, 0.22, 0.012, 0.002), '#f4efe4', { p: [0, -0.01, 0.008], noInk: true }); b.add(box(0.07, 0.03, 0.03, 0.005), STEEL, { p: [0, 0.12, 0.01] }); } }, { at: 'R', p: [0, 0.02, 0.02], r: [0.5, 0, 0.3], f: b => { b.add(cyl(0.008, 0.008, 0.13, 6), '#ffb23e'); } }],
  tea: [{ at: 'R', p: [0.01, 0.03, 0.045], f: b => { b.add(cyl(0.055, 0.046, 0.12, 12), '#f0c800'); b.add(ring(0.032, 0.011, 9), '#f0c800', { p: [-0.062, 0, 0], noInk: true }); b.add(cyl(0.046, 0.046, 0.01, 12), '#7a4a2a', { p: [0, 0.057, 0], shade: 0, noInk: true }); } }],
  toast: [{ at: 'R', p: [0.02, 0.05, 0.05], r: [-0.2, 0.3, 0], f: b => { b.add(box(0.15, 0.16, 0.034, 0.02), '#b9783a'); b.add(box(0.12, 0.125, 0.04, 0.015), '#f2d79a', { noInk: true }); } }],
  lift: [{ at: 'both', f: b => { b.add(cyl(0.016, 0.016, 1.06, 8), STEEL, { r: disc }); for (const q of [-1, 1]) { b.add(cyl(0.15, 0.15, 0.06, 16), '#d8443c', { p: [q * 0.43, 0, 0], r: disc }); b.add(cyl(0.11, 0.11, 0.05, 16), INK, { p: [q * 0.49, 0, 0], r: disc }); } } }],
  hammer: [{ at: 'R', fist: true, f: b => { b.add(cyl(0.015, 0.017, 0.34, 7), WOOD, { p: [0, 0, 0.1], r: [pi / 2, 0, 0] }); b.add(box(0.075, 0.17, 0.075, 0.012), '#8d94ab', { p: [0, 0, 0.27] }); } }],
  solder: [{ at: 'R', p: [0.02, 0, 0.03], r: [2.2, 0, 0.4], f: b => { b.add(cyl(0.018, 0.018, 0.12, 7), '#d8443c'); b.add(cyl(0.006, 0.01, 0.12, 6), STEEL, { p: [0, 0.11, 0] }); } }],
  bed: [{ at: 'root', p: [0, 0, 0], f: b => { b.add(box(0.5, 0.26, 0.74, 0.11), '#58a8b0', { p: [0, 0.55, 0.33] }); b.add(box(0.64, 0.05, 0.84, 0.02), '#4c97a0', { p: [0, 0.445, 0.3] }); b.add(ball(1, 14, 10), '#58a8b0', { p: [0, 0.58, 0.56], s: [0.2, 0.17, 0.13] }); b.add(box(0.52, 0.27, 0.11, 0.1), '#f6f3ee', { p: [0, 0.56, 0.0] }); } }],
};
