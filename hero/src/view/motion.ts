import { clamp, lerp } from '../sim/geom';
import { KEYS, pose, type Pose } from './figure';
/** How bodies move: a gait whose feet stay where they're put, and joints with some weight to them. */
const soft = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, TAU = Math.PI * 2;
export const mixPose = (a: Pose, b: Pose, k: number): Pose => { const o = pose(); for (const n of KEYS) o[n] = [lerp(a[n][0], b[n][0], k), lerp(a[n][1], b[n][1], k)]; o.rot = lerp(a.rot, b.rot, k); o.tl = lerp(a.tl ?? 0, b.tl ?? 0, k); o.tr = lerp(a.tr ?? 0, b.tr ?? 0, k); o.piv = lerp(a.piv ?? 0.12, b.piv ?? 0.12, k); return o; };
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
export const body = (p: Pose): Body => ({ off: Array(N).fill(0), vel: Array(N).fill(0), last: pack(p), lv: Array(N).fill(0), at: pack(p), av: Array(N).fill(0), key: '', fresh: 1 });
/** Move a body on by `dt`, towards `to`. `key` names the move: change it and he flows into the new one. `half` is how long half the difference takes to go. */
export function drive(b: Body, p: Pose, to: Pose, dt: number, key = '', half = 0.05) {
  const T = pack(to); let cut = key !== b.key; const slack = Math.max(1, (dt * 60) ** 2);
  if (dt > 0 && !cut && !b.fresh) for (let i = 0; i < N && !cut; i++) cut = Math.abs(T[i] - b.last[i] - b.lv[i] * dt) > (i >= ROT ? 0.4 : 0.1) * slack; // it jumped, whatever it says
  if (cut) { for (let i = 0; i < N; i++) { b.off[i] = i === ROT ? wrap(b.at[i] - T[i]) : b.at[i] - T[i]; b.vel[i] = clamp(b.av[i], -14, 14); b.lv[i] = 0; } b.key = key; b.fresh = 2; }
  else if (dt > 0) { for (let i = 0; i < N; i++) { const v = (T[i] - b.last[i]) / dt; b.lv[i] = v; if (b.fresh === 2) b.vel[i] -= clamp(v, -14, 14); } b.fresh = 0; }
  const w = 1.68 / half, n = Math.max(1, Math.ceil(dt * w * 4)), h = dt / n;
  for (let i = 0; i < N; i++) { let x = b.off[i], v = b.vel[i]; const z = 2 * LOOSE[i] * w, was = b.at[i]; for (let k = 0; k < n; k++) { v += (-w * w * x - z * v) * h; x += v * h; } b.off[i] = x; b.vel[i] = v; b.last[i] = T[i]; const at = T[i] + x; if (dt > 0) b.av[i] = ((i === ROT ? wrap(at - was) : at - was)) / dt; b.at[i] = at; }
  KEYS.forEach((k, i) => { p[k][0] = b.at[i * 2]; p[k][1] = b.at[i * 2 + 1]; }); p.rot = wrap(b.at[ROT]); p.tl = b.at[15]; p.tr = b.at[16]; p.piv = b.at[17]; if (Math.abs(p.rot) < 0.5) for (const k of ['hl', 'hr'] as const) if (to[k][1] >= 0.05 && p[k][1] < 0.05) p[k][1] = 0.05; // not through the floor
}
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
/** Not a leap. He didn't mean to. */
export function fallPose(t: number, vy: number): Pose { const k = clamp(vy / 9, 0.25, 1), a = t * 12; return P({ hip: [-0.02, 0.72], neck: [0.02, 1.22], head: [0.06, 1.42], hl: [-0.36 + Math.cos(a) * 0.12 * k, 1.4 + Math.sin(a) * 0.2 * k], hr: [0.4 + Math.cos(a + 2.2) * 0.12 * k, 1.44 + Math.sin(a + 2.2) * 0.2 * k], fl: [-0.22 + Math.sin(t * 9) * 0.1 * k, 0.16], fr: [0.24 - Math.sin(t * 9) * 0.1 * k, 0.28], tl: -0.5, tr: -0.1 }); }
/** Skidding to a stop, low, then gathering himself up as it runs out. */
export const skidPose = (v: number) => mixPose(P({ hip: [-0.1, 0.62], neck: [0.02, 1.13], head: [0.12, 1.31], hl: [-0.36, 0.78], hr: [0.3, 0.9], fl: [-0.3, 0], fr: [0.3, 0], tl: -0.4 }), P({ hip: [-0.2, 0.4], neck: [-0.16, 0.92], head: [-0.04, 1.1], hl: [-0.46, 0.16], hr: [0.2, 1.02], fl: [0.06, 0.01], fr: [0.54, 0.03], tl: -0.3, tr: 0.45 }), soft((v - 0.8) / 4));
/** Up over an edge: reach, pull, a knee over, and a hand down to push off. */
export const mantlePose = (k: number) => keys(k, [0, P({ hip: [-0.06, 0.6], neck: [0.04, 1.12], head: [0.1, 1.3], hr: [0.34, 1.6], hl: [0.28, 1.54], fl: [-0.16, -0.06], fr: [0.14, 0.24], tl: -0.8, tr: -0.4 })], [0.4, P({ hip: [-0.1, 0.56], neck: [0.16, 1.02], head: [0.28, 1.18], hr: [0.42, 0.94], hl: [0.36, 0.88], fl: [-0.3, -0.04], fr: [0.1, 0.42], tl: -1, tr: -0.2 })], [0.75, P({ hip: [-0.06, 0.6], neck: [0.24, 1.0], head: [0.36, 1.14], hr: [0.44, 0.52], hl: [0.36, 0.46], fl: [-0.4, 0.14], fr: [0.26, 0.12], tl: -1 })], [1, P({ hip: [-0.06, 0.68], neck: [0.14, 1.17], head: [0.23, 1.34], hr: [0.34, 0.66], hl: [-0.12, 0.66], fl: [-0.24, 0], fr: [0.2, 0], tl: -0.4 })]);
/** A hand or foot going up a pipe, or along a ceiling: it takes hold, he goes past it, it reaches on. `u` is how far round; gives back -1 to 1, and how far off it's come. */
export function grip(u: number): [number, number] { u -= Math.floor(u); return u < 0.62 ? [1 - (u / 0.62) * 2, 0] : [soft((u - 0.62) / 0.38) * 2 - 1, Math.sin(((u - 0.62) / 0.38) * Math.PI)]; }
export function climbPose(y: number): Pose { const L = (u: number, mid: number, r: number, x: number): [number, number] => { const [a, o] = grip(u); return [x - o * 0.09, mid + a * r]; }, u = -y / 0.86, s = Math.sin(u * TAU) * 0.03; return P({ hip: [-0.18 + s * 0.4, 0.68], neck: [-0.05 - s * 0.5, 1.2], head: [0.02, 1.4], hr: L(u, 1.4, 0.24, 0.17), hl: L(u + 0.5, 1.4, 0.24, 0.17), fl: L(u + 0.08, 0.27, 0.2, 0.14), fr: L(u + 0.58, 0.27, 0.2, 0.14), tl: -0.3, tr: -0.3 }); }
/** Along the ceiling like a spider, `ph` metres so far. */
export function hangPose(d: number): Pose { const L = (u: number, mid: number, r: number, y: number): [number, number] => { const [a, o] = grip(u); return [mid + a * r, y - o * 0.1]; }, u = d / 0.8; return P({ hip: [-0.24, 0.72 + Math.sin(u * TAU * 2) * 0.015], neck: [0.24, 0.74], head: [0.43, 0.62], hl: L(u, 0.18, 0.2, 1.08), hr: L(u + 0.5, 0.46, 0.2, 1.08), fl: L(u + 0.55, -0.46, 0.18, 1.0), fr: L(u + 0.05, -0.22, 0.18, 1.0), tl: -0.9, tr: -0.9 }); }
/** Punching somebody who's standing: a different one each time. `t` is seconds in; it lands at 0.1. */
export function strikePose(t: number, n: number, mighty: boolean): Pose {
  const G = P({ hip: [0, 0.8], neck: [0.12, 1.31], head: [0.17, 1.5], hr: [0.22, 1.2], hl: [0.32, 1.22], fl: [-0.26, 0], fr: [0.26, 0], tl: -0.2 });
  if (mighty) return keys(t, [0, P({ hip: [-0.1, 0.7], neck: [-0.08, 1.18], head: [0, 1.36], hr: [-0.42, 0.72], hl: [0.36, 1.1], fl: [-0.3, 0], fr: [0.26, 0] })], [0.1, P({ hip: [0.16, 0.84], neck: [0.3, 1.36], head: [0.3, 1.56], hr: [0.72, 1.74], hl: [-0.2, 0.98], fl: [-0.36, 0], fr: [0.36, 0], tl: -0.9 })], [0.17, P({ hip: [0.18, 0.86], neck: [0.28, 1.38], head: [0.28, 1.58], hr: [0.6, 1.9], hl: [-0.26, 0.95], fl: [-0.34, 0], fr: [0.36, 0], tl: -0.9 })], [0.3, G]);
  if (n % 3 === 1) return keys(t, [0, P({ hip: [-0.04, 0.78], neck: [0.02, 1.28], head: [0.1, 1.47], hr: [0.3, 1.22], hl: [-0.3, 1.2], fl: [-0.28, 0], fr: [0.26, 0] })], [0.1, P({ hip: [0.12, 0.8], neck: [0.3, 1.28], head: [0.34, 1.48], hl: [0.8, 1.38], hr: [0.08, 1.18], fl: [-0.36, 0], fr: [0.36, 0], tl: -0.8 })], [0.16, P({ hip: [0.13, 0.8], neck: [0.31, 1.27], head: [0.35, 1.47], hl: [0.78, 1.3], hr: [0.06, 1.16], fl: [-0.36, 0], fr: [0.36, 0], tl: -0.8 })], [0.3, G]);
  if (n % 3 === 2) return keys(t, [0, P({ hip: [-0.06, 0.8], neck: [-0.02, 1.32], head: [0.04, 1.51], hr: [0.24, 1.2], hl: [0.16, 1.1], fl: [-0.12, 0], fr: [0.2, 0.46], tr: 0.3 })], [0.1, P({ hip: [0.06, 0.88], neck: [-0.26, 1.3], head: [-0.24, 1.5], hr: [-0.42, 1.0], hl: [0.12, 1.1], fl: [-0.06, 0], fr: [0.8, 1.26], tl: -0.3, tr: 0.7 })], [0.16, P({ hip: [0.06, 0.88], neck: [-0.24, 1.3], head: [-0.22, 1.5], hr: [-0.4, 1.0], hl: [0.12, 1.1], fl: [-0.06, 0], fr: [0.74, 1.2], tl: -0.3, tr: 0.6 })], [0.32, G]);
  return keys(t, [0, P({ hip: [-0.04, 0.78], neck: [-0.02, 1.28], head: [0.06, 1.47], hr: [-0.34, 1.22], hl: [0.36, 1.24], fl: [-0.28, 0], fr: [0.26, 0] })], [0.1, P({ hip: [0.13, 0.8], neck: [0.32, 1.29], head: [0.36, 1.49], hr: [0.86, 1.42], hl: [0.1, 1.14], fl: [-0.38, 0], fr: [0.38, 0], tl: -0.85 })], [0.16, P({ hip: [0.14, 0.8], neck: [0.33, 1.28], head: [0.37, 1.48], hr: [0.82, 1.34], hl: [0.1, 1.12], fl: [-0.38, 0], fr: [0.38, 0], tl: -0.85 })], [0.3, G]);
}
/** Kneeling on somebody, one fist and then the other. `t` is seconds since the last blow landed; `n` counts them. */
export function poundPose(t: number, n: number, time: number): Pose {
  const b = Math.sin(time * 5) * 0.012, near = n % 2 === 0, READY = P({ hip: [-0.06, 0.52], neck: [0.08, 1.03 + b], head: [0.18, 1.2 + b], hr: near ? [0.36, 0.9 + b] : [-0.16, 1.22 + b], hl: near ? [-0.14, 1.18 + b] : [0.36, 0.86 + b], fl: [-0.36, 0.02], fr: [0.3, 0.05], tl: -0.9 }); if (!n) return READY;
  const HIT = P({ hip: [0, 0.48], neck: [0.26, 0.9], head: [0.38, 1.04], hr: near ? [0.54, 0.3] : [0.02, 1.14], hl: near ? [0, 1.1] : [0.52, 0.32], fl: [-0.36, 0.02], fr: [0.3, 0.05], tl: -0.9 }); return keys(t, [0, HIT], [0.05, HIT], [0.2, READY]);
}
