import { clamp, lerp } from '../sim/geom';
import { KEYS, pose, type Pose } from './figure';
/** How bodies move: a gait whose feet stay where they're put, and joints with some weight to them. */
const soft = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, TAU = Math.PI * 2;
export const mixPose = (a: Pose, b: Pose, k: number): Pose => { const o = pose(); for (const n of KEYS) o[n] = [lerp(a[n][0], b[n][0], k), lerp(a[n][1], b[n][1], k)]; o.rot = lerp(a.rot, b.rot, k); o.tl = lerp(a.tl ?? 0, b.tl ?? 0, k); o.tr = lerp(a.tr ?? 0, b.tr ?? 0, k); o.piv = lerp(a.piv ?? 0.12, b.piv ?? 0.12, k); if (a.nod || b.nod) o.nod = lerp(a.nod ?? 0, b.nod ?? 0, k); return o; };
/** Key frames: [when, pose] in order, eased from one to the next. */
export function keys(t: number, ...l: [number, Pose][]): Pose { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) return mixPose(l[i - 1][1], l[i][1], soft((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0]))); return l[l.length - 1][1]; }

// ---------------------------------------------------------------- walking and running
const HALF = (run: number) => lerp(0.29, 0.44, run), DUTY = (run: number) => lerp(0.6, 0.34, run);
/** 0 is a stroll, 1 is flat out, by metres a second. */
export const pace = (v: number) => clamp((v - 1.5) / 3.5, 0, 1);
/** How far through the stride a metre takes you. Get this wrong and the feet slide. */
export const cadence = (v: number) => (Math.PI * DUTY(pace(v))) / HALF(pace(v));
/** One foot, `u` of the way round. On the ground it goes back at exactly the speed the body goes forward. */
export function foot(u: number, run: number): { x: number; y: number; toe: number; down: boolean } {
  u -= Math.floor(u); const d = DUTY(run), s = HALF(run);
  if (u < d) { const k = u / d, off = clamp((k - 0.55) / 0.45, 0, 1); return { x: s - 2 * s * k, y: 0, toe: 0.32 * (1 - run * 0.8) * (1 - clamp(k / 0.18, 0, 1)) - off * off * lerp(0.7, 0.95, run), down: true }; }
  const k = (u - d) / (1 - d), m = (-2 * s * (1 - d)) / d, k2 = k * k, k3 = k2 * k, x = (2 * k3 - 3 * k2 + 1) * -s + (k3 - 2 * k2 + k) * m + (3 * k2 - 2 * k3) * s + (k3 - k2) * m;
  return { x, y: Math.sin(Math.PI * k ** lerp(0.8, 0.72, run)) * lerp(0.1, 0.4, run), toe: lerp(-lerp(0.7, 0.95, run), 0.32 * (1 - run * 0.8), soft(k * 1.05)), down: false };
}
export function walkPose(ph: number, run: number, lean = 0): Pose {
  const u = ph / TAU, L = foot(u, run), R = foot(u + 0.5, run), d = DUTY(run), a = Math.cos(ph - 0.25), bob = Math.cos(2 * (ph - Math.PI * d)) * lerp(0.02, -0.045, run);
  const y = lerp(0.915, 0.865, run) + bob, l = 0.03 + run * 0.2 + lean, nx = l + a * 0.012, ny = y + 0.54 - run * 0.03;
  const hand = (q: number): [number, number] => { const g = q * 0.52 + 0.05, r: [number, number] = [nx + 0.04 + q * 0.33, ny - 0.33 + q * 0.09 + q * q * 0.07]; return [lerp(nx + Math.sin(g) * 0.58, r[0], run), lerp(ny - 0.07 - Math.cos(g) * 0.58 + Math.max(0, q) * 0.05, r[1], run)]; };
  return pose({ hip: [0, y], neck: [nx, ny], head: [nx + 0.04 + run * 0.06, ny + 0.2 - run * 0.02 - bob * 0.4], fl: [L.x, L.y], fr: [R.x, R.y], tl: L.toe, tr: R.toe, hl: hand(-a), hr: hand(a) });
}

// ---------------------------------------------------------------- joints
/** Where a body is, against where it's meant to be. The pose it's meant to be in is followed exactly, so nothing lags; only the difference left over from the last move springs away, and it keeps the speed it had. */
export interface Body { off: number[]; vel: number[]; last: number[]; lv: number[]; at: number[]; av: number[]; key: string; fresh: number }
const N = 18, LOOSE = [0.85, 0.85, 0.8, 0.8, 0.68, 0.68, 0.6, 0.6, 0.6, 0.6, 1, 1, 1, 1, 0.72, 0.8, 0.8, 1], ROT = 14;
const pack = (p: Pose, o: number[] = Array(N).fill(0)) => { KEYS.forEach((n, i) => { o[i * 2] = p[n][0]; o[i * 2 + 1] = p[n][1]; }); o[14] = p.rot; o[15] = p.tl ?? 0; o[16] = p.tr ?? 0; o[17] = p.piv ?? 0.12; return o; };
const wrap = (a: number) => a - Math.round(a / TAU) * TAU;
export const body = (p: Pose): Body => ({ off: Array(N).fill(0), vel: Array(N).fill(0), last: pack(p), lv: Array(N).fill(0), at: pack(p), av: Array(N).fill(0), key: '', fresh: 3 });
/** Move a body on by `dt`, towards `to`. `key` names the move: change it and he flows into the new one. `half` is how long half the difference takes to go. */
export function drive(b: Body, p: Pose, to: Pose, dt: number, key = '', half = 0.05) {
  if (b.fresh === 3) { plant(b, to); b.key = key; } // first time anybody's seen him
  const T = pack(to); if (T.some(Number.isNaN)) return; let cut = key !== b.key; const slack = Math.max(1, (dt * 60) ** 2);
  if (dt > 0 && !cut && b.fresh !== 1) for (let i = 0; i < N && !cut; i++) cut = Math.abs(T[i] - b.last[i] - b.lv[i] * dt) > (i >= ROT ? 0.4 : 0.1) * slack * (b.fresh ? 2.2 : 1); // it jumped, whatever it says
  if (cut) { for (let i = 0; i < N; i++) { b.off[i] = i === ROT ? wrap(b.at[i] - T[i]) : b.at[i] - T[i]; b.vel[i] = clamp(b.av[i], -14, 14); b.lv[i] = 0; } b.key = key; b.fresh = 2; }
  else if (dt > 0) { for (let i = 0; i < N; i++) { const v = (T[i] - b.last[i]) / dt; b.lv[i] = v; if (b.fresh === 2) b.vel[i] -= clamp(v, -14, 14); } b.fresh = 0; }
  const w = 1.68 / half, n = Math.max(1, Math.ceil(dt * w * 4)), h = dt / n;
  for (let i = 0; i < N; i++) { let x = b.off[i], v = b.vel[i]; const z = 2 * LOOSE[i] * w, was = b.at[i]; for (let k = 0; k < n; k++) { v += (-w * w * x - z * v) * h; x += v * h; } b.off[i] = x; b.vel[i] = v; b.last[i] = T[i]; const at = T[i] + x; if (dt > 0) b.av[i] = ((i === ROT ? wrap(at - was) : at - was)) / dt; b.at[i] = at; }
  KEYS.forEach((k, i) => { p[k][0] = b.at[i * 2]; p[k][1] = b.at[i * 2 + 1]; }); p.rot = wrap(b.at[ROT]); p.el = p.er = p.kl = p.kr = undefined; p.nod = lerp(to.nod ?? 0, p.nod ?? 0, Math.exp(-dt * 10)); { const k = lerp(to.back ?? 0, p.back ?? 0, Math.exp(-dt * 16)); p.back = k < 0.01 ? 0 : k; } p.tl = b.at[15]; p.tr = b.at[16]; p.piv = b.at[17]; if (Math.abs(p.rot) < 0.5) for (const k of ['hl', 'hr'] as const) if (to[k][1] >= 0.05 && p[k][1] < 0.05) p[k][1] = 0.05; // not through the floor
}
/** Something else is moving him: keep up with where he's got to and how fast, so that whatever he does next starts from there. */
export function follow(b: Body, p: Pose, dt: number) { const was = [...b.at]; pack(p, b.at); if (dt > 0) for (let i = 0; i < N; i++) b.av[i] = clamp((i === ROT ? wrap(b.at[i] - was[i]) : b.at[i] - was[i]) / dt, -14, 14); b.key = ''; b.off.fill(0); b.vel.fill(0); }
/** How he was standing, that long ago. */
export function ago(b: Body, dt: number): Pose { const a = b.at.map((v, i) => v - b.av[i] * dt), p = pose(); KEYS.forEach((k, i) => { p[k] = [a[i * 2], a[i * 2 + 1]]; }); p.rot = a[14]; p.tl = a[15]; p.tr = a[16]; p.piv = a[17]; return p; }
/** Knock part of him about. It springs back. */
export function jolt(b: Body, part: (typeof KEYS)[number], vx: number, vy: number) { const i = KEYS.indexOf(part) * 2; b.vel[i] += vx; b.vel[i + 1] += vy; }
/** Put him straight there, for the start of a scene. */
export function plant(b: Body, p: Pose) { pack(p, b.at); pack(p, b.last); b.off.fill(0); b.vel.fill(0); b.lv.fill(0); b.av.fill(0); b.fresh = 1; }

// ---------------------------------------------------------------- the moves
const P = pose;
/** Curled up, turning about his middle. */
export const BALL = P({ piv: 0.45, hip: [-0.2, 0.39], neck: [0.14, 0.73], head: [0.27, 0.63], hl: [0.22, 0.33], hr: [0.27, 0.29], fl: [0.04, 0.1], fr: [0.1, 0.12], tl: -0.5, tr: -0.5 });
export const LOW = P({ hip: [-0.14, 0.44], neck: [0.16, 0.88], head: [0.28, 1.02], hr: [0.36, 0.07], hl: [-0.42, 0.98], fl: [-0.44, 0], fr: [0.2, 0], tl: -0.7 });
const RISE = P({ hip: [-0.04, 0.72], neck: [0.12, 1.22], head: [0.2, 1.4], hl: [-0.2, 0.7], hr: [0.28, 0.72], fl: [-0.3, 0], fr: [0.2, 0], tl: -0.35 });
export const STAND = P({ hip: [0, 0.93], neck: [0.03, 1.46], head: [0.07, 1.66], hl: [-0.16, 0.92], hr: [0.2, 0.9], fl: [-0.16, 0], fr: [0.15, 0] });
/** Head over heels, `turns` times in all, slowing down, and up on to his feet. `k` is how far through. */
export function tumble(k: number, turns: number, from = 0): Pose { const p = mixPose(BALL, LOW, soft((k - 0.74) / 0.26)); p.rot = from + (turns * TAU - from) * (1 - (1 - clamp(k, 0, 1)) ** 1.7); return p; }
/** Getting up after it. */
export const getUp = (t: number) => keys(t, [0, LOW], [0.18, LOW], [0.45, RISE], [0.8, STAND]);
/** A leap, by the speed he's doing: he pushes off, gathers himself at the top and reaches for the ground. Fast and flat, he dives. */
export function leapPose(vx: number, vy: number): Pose {
  const up = soft(-vy / 9), dn = soft(vy / 10), a = Math.atan2(-vy, Math.abs(vx) + 0.01), flat = soft((Math.abs(vx) - 4) / 5) * (1 - dn * 0.35);
  const UP = P({ hip: [-0.04, 0.74], neck: [0.12, 1.25], head: [0.2, 1.43], hr: [0.38, 1.78], hl: [-0.08, 0.9], fl: [-0.6, -0.14], fr: [0.16, 0.42], tl: -1.1, tr: -0.5 }), TOP = P({ hip: [-0.06, 0.66], neck: [0.14, 1.14], head: [0.27, 1.3], hr: [0.6, 1.2], hl: [-0.4, 1.22], fl: [-0.68, 0.34], fr: [0.32, 0.42], tl: -1.1, tr: -0.2 }), DN = P({ hip: [-0.08, 0.64], neck: [0.04, 1.14], head: [0.14, 1.32], hr: [0.46, 1.42], hl: [-0.42, 1.46], fl: [-0.14, 0.14], fr: [0.32, 0.1], tl: -0.3, tr: 0.25 });
  const p = up > 0 ? mixPose(TOP, UP, up) : mixPose(TOP, DN, dn), D = P({ hip: [-0.1, 0.62], neck: [0.2, 1.08], head: [0.38, 1.22], hr: [0.76, 1.3], hl: [0.04, 0.76], fl: [-1.0, 0.26], fr: [-0.96, 0.08], tl: -1.2, tr: -1.2, rot: (clamp(a, -0.9, 1.25) - 0.35) * 0.62 }); return mixPose(p, D, flat);
}
/** About to hit somebody: shoulder down, arms going round him, or both feet first if he's dropping in. */
export const tacklePose = (dn: number): Pose => mixPose(P({ hip: [-0.22, 0.62], neck: [0.1, 1.04], head: [0.17, 1.22], hr: [0.5, 1.2], hl: [0.44, 0.92], fl: [-0.86, 0.16], fr: [-0.62, -0.02], tl: -1.1, tr: -1, rot: -0.12 }), P({ hip: [-0.1, 0.62], neck: [-0.02, 1.13], head: [0.08, 1.31], hr: [0.4, 1.34], hl: [-0.36, 1.4], fl: [0.02, 0.02], fr: [0.2, -0.04], tl: 0.1, tr: 0.15 }), dn);
/** Hands out for a wall that's coming, or for the top of it if that's `up` above his feet and in reach. */
export const catchPose = (up: number): Pose => { const y = clamp(up, 0.75, 1.72); return P({ hip: [-0.17, 0.63], neck: [-0.02, 1.13], head: [0.05, 1.32], hr: [0.44, y], hl: [0.42, y - (up > 1.72 ? 0.32 : 0.06)], fl: [0.12, 0.14], fr: [0.34, 0.42], tl: 0.15, tr: 0.45 }); };
/** Something's about to break: forearms up over his face, one knee in front. */
export const bracePose = P({ hip: [-0.12, 0.62], neck: [0.1, 1.1], head: [0.17, 1.26], hr: [0.38, 1.44], hl: [0.42, 1.2], fl: [-0.62, 0.3], fr: [0.3, 0.5], tl: -1.1, tr: -0.35, rot: -0.12 });
/** Down he goes, flat on the roof with both hands on his hat, and he stays there till it's gone over. */
export const prone = (t: number): Pose => keys(t, [0, P({ hip: [-0.14, 0.52], neck: [0.14, 0.92], head: [0.26, 1.05], hl: [0.44, 0.5], hr: [0.5, 0.42], fl: [-0.42, 0], fr: [0.16, 0] })], [0.14, P({ hip: [-0.12, 0.24], neck: [0.34, 0.44], head: [0.51, 0.5], hl: [0.62, 0.12], hr: [0.7, 0.1], fl: [-0.8, 0.04], fr: [-0.5, 0.02] })], [0.3, P({ hip: [-0.12, 0.23], neck: [0.4, 0.24], head: [0.59, 0.2], hl: [0.66, 0.38], hr: [0.54, 0.4], fl: [-0.94, 0.06], fr: [-0.88, 0.1], kl: [-0.53, 0.2], kr: [-0.5, 0.22] })]);
/** He's ready for you: gives with it, turns his hips and puts you back where you came from. `t` is seconds since you landed on him. */
export const heavePose = (t: number): Pose => keys(t, [0, P({ hip: [-0.06, 0.74], neck: [0.08, 1.22], head: [0.15, 1.41], hr: [0.44, 1.36], hl: [0.46, 1.04], fl: [-0.44, 0], fr: [0.3, 0], tl: -0.4 })], [0.06, P({ hip: [-0.2, 0.64], neck: [-0.24, 1.12], head: [-0.2, 1.31], hr: [0.16, 1.38], hl: [0.22, 1.04], fl: [-0.5, 0], fr: [0.3, 0.02] })], [0.17, P({ hip: [0.13, 0.8], neck: [0.34, 1.25], head: [0.41, 1.43], hr: [0.88, 1.46], hl: [0.84, 1.2], fl: [-0.48, 0], fr: [0.42, 0], tl: -0.9 })], [0.27, P({ hip: [0.11, 0.78], neck: [0.31, 1.23], head: [0.38, 1.41], hr: [0.8, 1.32], hl: [0.76, 1.08], fl: [-0.46, 0], fr: [0.4, 0], tl: -0.9 })], [0.46, P({ hip: [-0.02, 0.82], neck: [0.06, 1.34], head: [0.12, 1.53], hr: [0.36, 1.1], hl: [0.24, 1.02], fl: [-0.36, 0], fr: [0.32, 0] })]);
/** Not a leap. He didn't mean to. */
export function fallPose(t: number, vy: number): Pose { const k = clamp(vy / 9, 0.25, 1), a = t * 12; return P({ hip: [-0.02, 0.72], neck: [0.02, 1.22], head: [0.06, 1.42], hl: [-0.36 + Math.cos(a) * 0.12 * k, 1.4 + Math.sin(a) * 0.2 * k], hr: [0.4 + Math.cos(a + 2.2) * 0.12 * k, 1.44 + Math.sin(a + 2.2) * 0.2 * k], fl: [-0.22 + Math.sin(t * 9) * 0.1 * k, 0.16], fr: [0.24 - Math.sin(t * 9) * 0.1 * k, 0.28], tl: -0.5, tr: -0.1 }); }
/** Skidding to a stop, low, then gathering himself up as it runs out. */
export const skidPose = (v: number) => mixPose(P({ hip: [-0.1, 0.62], neck: [0.02, 1.13], head: [0.12, 1.31], hl: [-0.36, 0.78], hr: [0.3, 0.9], fl: [-0.3, 0], fr: [0.3, 0], tl: -0.4 }), P({ hip: [-0.2, 0.4], neck: [-0.16, 0.92], head: [-0.04, 1.1], hl: [-0.46, 0.16], hr: [0.2, 1.02], fl: [0.06, 0.01], fr: [0.54, 0.03], tl: -0.3, tr: 0.45 }), soft((v - 0.8) / 4));
/** Up over an edge: reach, pull, a knee over, and a hand down to push off. */
export const mantlePose = (k: number) => keys(k, [0, P({ hip: [-0.06, 0.6], neck: [0.04, 1.12], head: [0.1, 1.3], hr: [0.34, 1.6], hl: [0.28, 1.54], fl: [-0.16, -0.06], fr: [0.14, 0.24], tl: -0.8, tr: -0.4 })], [0.4, P({ hip: [-0.1, 0.56], neck: [0.16, 1.02], head: [0.28, 1.18], hr: [0.42, 0.94], hl: [0.36, 0.88], fl: [-0.3, -0.04], fr: [0.1, 0.42], tl: -1, tr: -0.2 })], [0.75, P({ hip: [-0.06, 0.6], neck: [0.24, 1.0], head: [0.36, 1.14], hr: [0.44, 0.52], hl: [0.36, 0.46], fl: [-0.4, 0.14], fr: [0.26, 0.12], tl: -1 })], [1, P({ hip: [-0.06, 0.68], neck: [0.14, 1.17], head: [0.23, 1.34], hr: [0.34, 0.66], hl: [-0.12, 0.66], fl: [-0.24, 0], fr: [0.2, 0], tl: -0.4 })]);
/** A hand or foot going up a pipe, or along a ceiling: it takes hold, he goes past it, it reaches on. `u` is how far round; gives back -1 to 1, and how far off it's come. */
export function grip(u: number): [number, number] { u -= Math.floor(u); return u < 0.62 ? [1 - (u / 0.62) * 2, 0] : [soft((u - 0.62) / 0.38) * 2 - 1, Math.sin(((u - 0.62) / 0.38) * Math.PI)]; }
/** Up a ladder with his back to you. `h` is how far he is up it: a hand or a foot stays on its rung till the other's got hold of the next. */
export function rungPose(h: number): Pose {
  const D = 0.6, on = (u: number, at: number): [number, number] => { u -= Math.floor(u); const k = u < 0.62 ? u : lerp(0.62, 0, soft((u - 0.62) / 0.38)); return [at - k * D, u < 0.62 ? 0 : Math.sin(((u - 0.62) / 0.38) * Math.PI)]; }, u = h / D, s = Math.sin(u * TAU + 0.6) * 0.035;
  const [a, a1] = on(u, 1.755), [b, b1] = on(u + 0.5, 1.755), [c, c1] = on(u + 0.5, 0.555), [d, d1] = on(u, 0.555);
  return P({ hip: [-s * 0.6, 0.76], neck: [s, 1.26], head: [s * 1.1, 1.45], hr: [0.225 + a1 * 0.02, a], hl: [-0.225 - b1 * 0.02, b], fr: [0.1 + c1 * 0.03, c - 0.03], fl: [-0.1 - d1 * 0.03, d - 0.03], back: 1 });
}
/** Sliding down one: hands and the insides of his boots on the rails, knees out, and nothing on the rungs. */
export function slidePose(h: number): Pose { const s = Math.sin(h * 9) * 0.012; return P({ hip: [s, 0.6], neck: [-s, 1.09], head: [-s * 1.5, 1.29], hr: [0.235, 1.33], hl: [-0.235, 1.4], fr: [0.245, 0.13], fl: [-0.245, 0.1], back: 1 }); }
export function climbPose(y: number): Pose { const L = (u: number, mid: number, r: number, x: number): [number, number] => { const [a, o] = grip(u); return [x - o * 0.09, mid + a * r]; }, u = -y / 0.86, s = Math.sin(u * TAU) * 0.03; return P({ hip: [-0.18 + s * 0.4, 0.68], neck: [-0.05 - s * 0.5, 1.2], head: [0.02, 1.4], hr: L(u, 1.4, 0.24, 0.17), hl: L(u + 0.5, 1.4, 0.24, 0.17), fl: L(u + 0.08, 0.27, 0.2, 0.14), fr: L(u + 0.58, 0.27, 0.2, 0.14), tl: -0.3, tr: -0.3 }); }
/** Along the ceiling like a spider, `ph` metres so far. */
export function hangPose(d: number): Pose { const L = (u: number, mid: number, r: number, y: number): [number, number] => { const [a, o] = grip(u); return [mid + a * r, y - o * 0.1]; }, u = d / 0.8; return P({ hip: [-0.24, 0.72 + Math.sin(u * TAU * 2) * 0.015], neck: [0.24, 0.74], head: [0.43, 0.62], hl: L(u, 0.18, 0.2, 1.08), hr: L(u + 0.5, 0.46, 0.2, 1.08), fl: L(u + 0.55, -0.46, 0.18, 1.0), fr: L(u + 0.05, -0.22, 0.18, 1.0), tl: -0.9, tr: -0.9 }); }
/** Up off the floor, from flat on his back or flat on his face, in about 0.85 of a second. */
export function risePose(t: number, back: boolean): Pose {
  return back ? keys(t, [0, P({ hip: [-0.05, 0.13], neck: [-0.58, 0.16], head: [-0.76, 0.24], hl: [-0.3, 0.06], hr: [-0.16, 0.08], fl: [0.7, 0], fr: [0.52, 0], tl: 0.9, tr: 0.1 })], [0.2, P({ hip: [-0.1, 0.14], neck: [-0.44, 0.54], head: [-0.36, 0.75], hl: [-0.66, 0.05], hr: [-0.02, 0.44], fl: [0.46, 0], fr: [0.26, 0], tl: 0.2 })], [0.44, P({ hip: [-0.18, 0.34], neck: [0.02, 0.83], head: [0.15, 0.99], hl: [-0.42, 0.06], hr: [0.34, 0.5], fl: [-0.06, 0], fr: [0.2, 0], tl: -0.3 })], [0.64, RISE], [0.88, STAND])
    : keys(t, [0, P({ hip: [0.05, 0.13], neck: [0.58, 0.15], head: [0.77, 0.2], hl: [0.5, 0.05], hr: [0.62, 0.05], fl: [-0.82, 0], fr: [-0.7, 0], tl: -1.3, tr: -1.3 })], [0.2, P({ hip: [-0.06, 0.34], neck: [0.4, 0.56], head: [0.58, 0.64], hl: [0.44, 0.04], hr: [0.5, 0.04], fl: [-0.68, 0], fr: [-0.42, 0], tl: -1.2, tr: -1.1 })], [0.44, LOW], [0.64, RISE], [0.88, STAND]);
}
/** Seeing stars. `v` is how fast he's going backwards, and his feet are doing what they can about it. */
export function dazePose(t: number, ph: number, v: number): Pose {
  const k = soft(v / 1.2), s = Math.sin(t * 4.4), c = Math.sin(t * 2.9 + 1), a = P({ hip: [-0.05 + s * 0.05, 0.83], neck: [-0.03 + s * 0.12, 1.33], head: [0.03 + s * 0.16 + c * 0.03, 1.51 - Math.abs(s) * 0.02], hr: [0.13 + s * 0.13, 1.46], hl: [-0.24 + c * 0.1, 0.86 + s * 0.05], fl: [-0.27, 0], fr: [0.23, 0] }); if (k <= 0) return a;
  const q = walkPose(-ph, 0.3), y = q.hip[1] - 0.05; return mixPose(a, P({ ...q, hip: [-0.08, y], neck: [-0.3, y + 0.49], head: [-0.37, y + 0.67], hl: [0.24, y + 0.5], hr: [0.2, y + 0.28] }), k);
}
/** Coming down on somebody, knee first or feet first, `high` above the floor yet; then riding him, at `v`, till he runs out. */
export function ridePose(high: number, v: number, drop: boolean, t: number): Pose {
  const w = Math.sin(t * 17) * 0.02, sit = mixPose(poundPose(9, 0, t), P({ hip: [-0.14, 0.45], neck: [0.0, 0.95 + w], head: [0.1, 1.12 + w], hr: [0.42, 0.44], hl: [-0.52, 1.04 - w * 3], fl: [-0.42, 0.05], fr: [0.26, 0.12], tl: -0.8, tr: 0.2 }), soft((v - 0.8) / 4)); if (high < 0.02) return sit;
  return mixPose(sit, drop ? P({ hip: [-0.06, 0.52], neck: [0.02, 1.03], head: [0.1, 1.21], hl: [-0.44, 1.12], hr: [0.46, 1.16], fl: [-0.1, 0], fr: [0.18, -0.04] }) : P({ hip: [-0.08, 0.48], neck: [0.11, 0.97], head: [0.23, 1.13], hr: [0.48, 0.74], hl: [0.4, 1.02], fl: [-0.66, 0.2], fr: [-0.38, -0.04], tl: -1.1, tr: -1.1 }), soft(high / 0.5));
}
/** Punching somebody who's standing: a different one each time. `t` is seconds in; it lands at 0.1. */
export function strikePose(t: number, n: number, mighty: boolean, boot = 0): Pose {
  const G = P({ hip: [0, 0.8], neck: [0.12, 1.31], head: [0.17, 1.5], hr: [0.22, 1.2], hl: [0.32, 1.22], fl: [-0.26, 0], fr: [0.26, 0], tl: -0.2 });
  if (boot === 1) return keys(t, [0, P({ hip: [-0.02, 0.83], neck: [0.1, 1.34], head: [0.18, 1.52], hr: [-0.3, 1.1], hl: [0.44, 1.24], fl: [0.04, 0], fr: [-0.62, 0.5], tr: 1.1 })], [0.09, P({ hip: [0.06, 0.87], neck: [-0.1, 1.38], head: [-0.05, 1.57], hr: [0.44, 1.3], hl: [-0.44, 1.2], fl: [0, 0], fr: [0.6, 0.22], tr: -0.1 })], [0.17, P({ hip: [0.08, 0.89], neck: [-0.2, 1.38], head: [-0.17, 1.57], hr: [0.5, 1.42], hl: [-0.5, 1.12], fl: [0, 0], fr: [0.82, 1.12], tl: -0.3, tr: 0.9 })], [0.25, P({ hip: [0.06, 0.88], neck: [-0.15, 1.38], head: [-0.11, 1.57], hr: [0.4, 1.36], hl: [-0.42, 1.1], fl: [0, 0], fr: [0.76, 1.0], tl: -0.3, tr: 0.8 })], [0.4, G]);
  if (boot === 2) return keys(t, [0, P({ hip: [-0.04, 0.74], neck: [0.06, 1.24], head: [0.12, 1.43], hr: [-0.2, 1.0], hl: [0.3, 1.1], fl: [-0.05, 0], fr: [-0.3, 0.2], tr: 0.6 })], [0.09, P({ hip: [0.06, 0.92], neck: [-0.3, 1.26], head: [-0.3, 1.46], hr: [-0.52, 0.92], hl: [0.08, 1.02], fl: [-0.04, 0], fr: [0.62, 1.56], tl: -0.5, tr: 0.9 })], [0.18, P({ hip: [0.06, 0.92], neck: [-0.32, 1.24], head: [-0.33, 1.44], hr: [-0.54, 0.9], hl: [0.05, 1.0], fl: [-0.04, 0], fr: [0.56, 1.64], tl: -0.5, tr: 0.9 })], [0.38, G]);
  if (mighty) return keys(t, [0, P({ hip: [-0.1, 0.7], neck: [-0.08, 1.18], head: [0, 1.36], hr: [-0.42, 0.72], hl: [0.36, 1.1], fl: [-0.3, 0], fr: [0.26, 0] })], [0.1, P({ hip: [0.16, 0.84], neck: [0.3, 1.36], head: [0.3, 1.56], hr: [0.72, 1.74], hl: [-0.2, 0.98], fl: [-0.36, 0], fr: [0.36, 0], tl: -0.9 })], [0.17, P({ hip: [0.18, 0.86], neck: [0.28, 1.38], head: [0.28, 1.58], hr: [0.6, 1.9], hl: [-0.26, 0.95], fl: [-0.34, 0], fr: [0.36, 0], tl: -0.9 })], [0.3, G]);
  t -= 0.018; if (n % 3 === 0) return keys(t, [0, P({ hip: [-0.04, 0.78], neck: [0.02, 1.28], head: [0.1, 1.47], hr: [0.3, 1.22], hl: [-0.3, 1.2], fl: [-0.28, 0], fr: [0.26, 0] })], [0.1, P({ hip: [0.12, 0.8], neck: [0.3, 1.28], head: [0.34, 1.48], hl: [0.8, 1.38], hr: [0.08, 1.18], fl: [-0.36, 0], fr: [0.36, 0], tl: -0.8 })], [0.16, P({ hip: [0.13, 0.8], neck: [0.31, 1.27], head: [0.35, 1.47], hl: [0.78, 1.3], hr: [0.06, 1.16], fl: [-0.36, 0], fr: [0.36, 0], tl: -0.8 })], [0.3, G]);
  if (n % 3 === 2) return keys(t, [0, P({ hip: [-0.06, 0.8], neck: [-0.02, 1.32], head: [0.04, 1.51], hr: [0.24, 1.2], hl: [0.16, 1.1], fl: [-0.12, 0], fr: [0.2, 0.46], tr: 0.3 })], [0.1, P({ hip: [0.06, 0.88], neck: [-0.26, 1.3], head: [-0.24, 1.5], hr: [-0.42, 1.0], hl: [0.12, 1.1], fl: [-0.06, 0], fr: [0.8, 1.26], tl: -0.3, tr: 0.7 })], [0.16, P({ hip: [0.06, 0.88], neck: [-0.24, 1.3], head: [-0.22, 1.5], hr: [-0.4, 1.0], hl: [0.12, 1.1], fl: [-0.06, 0], fr: [0.74, 1.2], tl: -0.3, tr: 0.6 })], [0.32, G]);
  return keys(t, [0, P({ hip: [-0.04, 0.78], neck: [-0.02, 1.28], head: [0.06, 1.47], hr: [-0.34, 1.22], hl: [0.36, 1.24], fl: [-0.28, 0], fr: [0.26, 0] })], [0.1, P({ hip: [0.13, 0.8], neck: [0.32, 1.29], head: [0.36, 1.49], hr: [0.86, 1.42], hl: [0.1, 1.14], fl: [-0.38, 0], fr: [0.38, 0], tl: -0.85 })], [0.16, P({ hip: [0.14, 0.8], neck: [0.33, 1.28], head: [0.37, 1.48], hr: [0.82, 1.34], hl: [0.1, 1.12], fl: [-0.38, 0], fr: [0.38, 0], tl: -0.85 })], [0.3, G]);
}
/** With a bat: back it goes, it hangs there, and it comes over the top. `k` is how far through, and past 1 he's following it round. */
export function batPose(k: number): Pose {
  const G = P({ hip: [0, 0.82], neck: [0.1, 1.34], head: [0.15, 1.53], fl: [-0.3, 0], fr: [0.3, 0] }), UP = P({ hip: [-0.07, 0.8], neck: [-0.08, 1.31], head: [-0.05, 1.51], fl: [-0.34, 0], fr: [0.36, 0.02] }), HIT = P({ hip: [0.12, 0.79], neck: [0.27, 1.27], head: [0.32, 1.46], fl: [-0.38, 0], fr: [0.37, 0], tl: -0.8 }), up = soft(k / 0.45), dn = clamp((k - 0.74) / 0.26, 0, 1) ** 1.7, on = clamp(k - 1, 0, 1), p = mixPose(mixPose(G, UP, up), HIT, dn);
  const a = lerp(lerp(0.3, 2.25, up), -0.2, dn) - on * 0.95, R = lerp(0.4, 0.55, dn), x = p.neck[0], y = p.neck[1] - 0.06; p.hr = [x + Math.cos(a) * R, y + Math.sin(a) * R]; p.hl = [x + Math.cos(a - 0.12) * (R - 0.12), y + Math.sin(a - 0.12) * (R - 0.12)]; return p;
}
/** The same, with nothing in his hands: his fist comes back, and then it doesn't. `k` as above. */
export function cuffPose(k: number): Pose {
  const G = P({ hip: [0, 0.83], neck: [0.09, 1.35], head: [0.14, 1.54], hr: [0.3, 1.26], hl: [0.38, 1.3], fl: [-0.28, 0], fr: [0.28, 0] }), UP = P({ hip: [-0.09, 0.8], neck: [-0.07, 1.32], head: [-0.03, 1.51], hr: [-0.3, 1.2], hl: [0.42, 1.34], fl: [-0.36, 0], fr: [0.3, 0.02] }), HIT = P({ hip: [0.13, 0.8], neck: [0.27, 1.3], head: [0.31, 1.48], hr: [0.86, 1.36], hl: [0.12, 1.14], fl: [-0.42, 0.02], fr: [0.36, 0], tl: -0.9 }), on = clamp(k - 1, 0, 1);
  return mixPose(mixPose(mixPose(G, UP, soft(k / 0.5)), HIT, clamp((k - 0.76) / 0.24, 0, 1) ** 1.7), G, on * 0.7);
}
/** Which way the bat's pointing meanwhile: radians, nothing is straight ahead and up is positive. */
export const batAt = (k: number) => lerp(2.6, 0.1, clamp((k - 0.74) / 0.26, 0, 1) ** 1.7) - clamp(k - 1, 0, 1);
/** Kneeling on somebody, one fist and then the other. `t` is seconds since the last blow landed; `n` counts them. */
export function poundPose(t: number, n: number, time: number): Pose {
  const b = Math.sin(time * 5) * 0.012, near = n % 2 === 0, READY = P({ hip: [-0.06, 0.52], neck: [0.08, 1.03 + b], head: [0.18, 1.2 + b], hr: near ? [0.36, 0.9 + b] : [-0.16, 1.22 + b], hl: near ? [-0.14, 1.18 + b] : [0.36, 0.86 + b], fl: [-0.36, 0.02], fr: [0.3, 0.05], tl: -0.9 }); if (!n) return READY;
  const HIT = P({ hip: [0, 0.48], neck: [0.26, 0.9], head: [0.38, 1.04], hr: near ? [0.54, 0.3] : [0.02, 1.14], hl: near ? [0, 1.1] : [0.52, 0.32], fl: [-0.36, 0.02], fr: [0.3, 0.05], tl: -0.9 }); return keys(t, [0, HIT], [0.05, HIT], [0.2, READY]);
}
