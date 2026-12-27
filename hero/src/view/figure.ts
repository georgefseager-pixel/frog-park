import type { Graphics } from 'pixi.js';
import { lerp } from '../sim/geom';
/** A jointed paper figure. Poses are targets; the body always eases towards them, so every move blends. */
type P = [number, number];
export interface Pose { hip: P; neck: P; head: P; hl: P; hr: P; fl: P; fr: P; rot: number; /** Toes: up is more than nought. */ tl?: number; tr?: number; /** How high up he turns about. */ piv?: number; /** Elbows and knees, when something else has worked out where they go. */ el?: P; er?: P; kl?: P; kr?: P; /** How far his head has tipped back from where it usually sits. */ nod?: number; /** Turned away from you, for a ladder: 1 is all the way round, and `x` is then across the screen. */ back?: number }
/** Points are in the figure's own space: x forward, y up from the feet, in metres. */
export const pose = (o: Partial<Pose> = {}): Pose => ({ hip: [0, 0.92], neck: [0.03, 1.45], head: [0.06, 1.65], hl: [-0.14, 0.88], hr: [0.19, 0.88], fl: [-0.13, 0], fr: [0.14, 0], rot: 0, ...o });
export const KEYS = ['hip', 'neck', 'head', 'hl', 'hr', 'fl', 'fr'] as const;
export function easePose(p: Pose, to: Pose, k: number) { for (const n of KEYS) { p[n][0] = lerp(p[n][0], to[n][0], k); p[n][1] = lerp(p[n][1], to[n][1], k); } p.rot = lerp(p.rot, to.rot, k); }

/** On a slope: each foot finds its own step, and you lean into the climb or away from the drop. `k` is how much it rises per metre ahead of him. */
export function onSlope(p: Pose, k: number): Pose {
  const up = Math.max(0, k), dn = Math.max(0, -k); p.fl[1] += p.fl[0] * k; p.fr[1] += p.fr[0] * k; for (const q of [p.hip, p.neck, p.head]) q[1] -= 0.05 + dn * 0.03;
  p.neck[0] += up * 0.1 - dn * 0.05; p.head[0] += up * 0.13 - dn * 0.02; p.hl[0] += up * 0.06; p.hr[0] += up * 0.06; return p;
}
export interface Skin { near: number; far: number; body: number; head: number; hero: boolean; bulk: number; /** Trousers and boots, when they aren't all one colour. */ leg?: number; legFar?: number; boot?: number; /** Gloves, if he's got any. */ hand?: number; /** His sleeves stop at the elbow. */ bare?: boolean; /** Boots up to the knee, and gloves up to the elbow. */ shin?: number; cuff?: number; /** What hangs down his back, seen from behind. */ drape?: Drape }
export interface Drape { c: number; d: number; /** 1 comes to his knees. */ long: number; sway: number; stripe?: boolean }
/** You're looking at his back. */
export const behind = (p: Pose) => (p.back ?? 0) > 0.5;
/** To pin things to the back of his head. */
export const nape = (d: Drawn, k: number) => (u: number, v: number): P => [d.head[0] + u * k, d.head[1] - v * k];
/** What there is to see of it from behind: not what's stuck on the front of him. `u`: where it starts, back to front; `v`: the top of it. */
export const showsBehind = (u: number, v: number) => u < -0.03 && v > 0.03;

/** Two-bone limb: where does the knee or elbow go? */
function joint(ax: number, ay: number, bx: number, by: number, l: number, bend: number): P {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy) || 0.001, l * 1.98), k = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [(ax + bx) / 2 - (dy / d) * k * bend, (ay + by) / 2 + (dx / d) * k * bend];
}
/** Where an elbow or a knee goes, given both ends. */
export const elbow = (sh: P, hand: P): P => joint(sh[0], sh[1], hand[0], hand[1], 0.31, -1), knee = (hip: P, ankle: P): P => joint(hip[0], hip[1], ankle[0], ankle[1], 0.45, 1);
export interface Drawn { neck: P; hand: P; head: P; hip: P }
/** Where a foot has to be put for its ankle to come out at `k`, toes at `a`. */
export const footAt = (k: P, a: number): P => { const c = Math.cos(a), s = Math.sin(a), ox = a < 0 ? 0.13 : -0.03; return [k[0] - ox + ox * c + 0.023 * s, k[1] - 0.047 + ox * s - 0.023 * c]; };
/** `f` is which way he faces, 1 or -1, and anything in between is part of the way round: seen from the front, he has width. `on`: whatever goes over his body and under his near arm. */
export function drawFigure(g: Graphics, x: number, y: number, f: number, p: Pose, s: Skin, S: number, on?: (d: Drawn) => void): Drawn {
  if (behind(p)) return fromBehind(g, x, y, p, s, S, on);
  const c = Math.cos(p.rot), n = Math.sin(p.rot), py = p.piv ?? 0.12, F = Math.max(-1, Math.min(1, f)) * (1 - (p.back ?? 0) * 1.7), open = Math.sqrt(1 - F * F), B = s.bulk;
  const T = (q: P, out = 0): P => { const a = q[0], b = q[1] - py; return [(x + (a * c - b * n) * F + out * open) * S, (y - (py + a * n + b * c)) * S]; };
  const dim = (c: number) => ((c >> 16) * 0.7) << 16 | (((c >> 8) & 255) * 0.66) << 8 | ((c & 255) * 0.7), limb = (a: P, b: P, l: number, bend: number, w: number, w2: number, col: number, o0: number, o1: number, at?: P, low = col, over?: number) => {
    const j = at ?? joint(a[0], a[1], b[0], b[1], l, bend), A = T(a, o0), J = T(j, (o0 + o1) / 2 + Math.sign(o1) * 0.03), D = T(b, o1);
    g.moveTo(A[0], A[1]).lineTo(J[0], J[1]).stroke({ width: w * S, color: col, cap: 'round' });
    g.moveTo(J[0], J[1]).lineTo(D[0], D[1]).stroke({ width: w2 * S, color: low, cap: 'round' }); if (over !== undefined) g.moveTo(J[0] + (D[0] - J[0]) * 0.4, J[1] + (D[1] - J[1]) * 0.4).lineTo(D[0], D[1]).stroke({ width: (w2 + 0.022) * S, color: over, cap: 'round' }); return D;
  };
  const sh: P = [p.neck[0] - 0.01, p.neck[1] - 0.07];
  { const h = s.hand ?? s.head, a = limb(sh, p.hl, 0.31, -1, 0.12 * B, 0.1 * B, s.far, 0.17 * B, 0.23 * B, p.el, s.bare ? dim(h) : s.far, s.cuff === undefined ? undefined : dim(s.cuff)); if (!s.hero || s.hand !== undefined) g.circle(a[0], a[1], 0.055 * S).fill(dim(h)); }
  // a foot turns about whichever end of it is on the ground
  const leg = (q: P, a: number, bend: number, w: number, w2: number, col: number, boot: number, o: number, at?: P, over?: number) => {
    const ca = Math.cos(a), sa = Math.sin(a), ox = a < 0 ? 0.13 : -0.03, R = (u: number, v: number): P => [q[0] + ox + (u - ox) * ca - v * sa, q[1] + 0.047 + (u - ox) * sa + v * ca];
    limb(p.hip, R(0, 0.023), 0.45, bend, w, w2, col, o * 0.07 * B, o * 0.1 * B, at, col, over); const A = T(R(-0.03, 0), o * 0.1 * B), E = T(R(0.13, 0), o * 0.14 * B); g.moveTo(A[0], A[1]).lineTo(E[0], E[1]).stroke({ width: 0.095 * S, color: boot, cap: 'round' });
  };
  { const n1 = s.leg ?? s.near, f1 = s.legFar ?? s.far, b = s.boot; leg(p.fl, p.tl ?? 0, 1, 0.17 * B, 0.12 * B, f1, b === undefined ? f1 : dim(b), 1, p.kl, s.shin === undefined ? undefined : dim(s.shin)); leg(p.fr, p.tr ?? 0, 1, 0.18 * B, 0.125 * B, n1, b ?? n1, -1, p.kr, s.shin); }
  // torso: broad at the shoulders, narrow at the waist
  const N = T(p.neck), D = T(p.head), M = T(p.hip), dx = N[0] - M[0], dy = N[1] - M[1], m = Math.hypot(dx, dy) || 1, vx = -dy / m, vy = dx / m, a = 0.165 * B * S, b = 0.105 * B * S, ux = (dx / m) * 0.04 * S, uy = (dy / m) * 0.04 * S;
  g.poly([N[0] + vx * a - ux, N[1] + vy * a - uy, M[0] + vx * b, M[1] + vy * b, M[0] - vx * b, M[1] - vy * b, N[0] - vx * a - ux, N[1] - vy * a - uy]).fill(s.body).stroke({ width: 0.07 * S, color: s.body, join: 'round' });
  g.moveTo(N[0], N[1]).lineTo(D[0], D[1]).stroke({ width: 0.09 * S, color: s.head, cap: 'round' });
  g.circle(D[0], D[1], 0.125 * S).fill(s.head); on?.({ neck: N, hand: D, head: D, hip: M });
  const H = limb(sh, p.hr, 0.31, -1, 0.125 * B, 0.105 * B, s.near, -0.17 * B, -0.23 * B, p.er, s.bare ? s.hand ?? s.head : s.near, s.cuff); g.circle(H[0], H[1], 0.06 * S).fill(s.hand ?? (s.hero ? s.near : s.head));
  return { neck: N, hand: H, head: D, hip: M };
}
/** Up a ladder: his back to you, a hand and a foot either side, and everything he's holding on to is on the far side of him. */
function fromBehind(g: Graphics, x: number, y: number, p: Pose, s: Skin, S: number, on?: (d: Drawn) => void): Drawn {
  const B = s.bulk, T = (a: number, b: number): P => [(x + a) * S, (y - b) * S], line = (a: P, b: P, w: number, c: number) => g.moveTo(...a).lineTo(...b).stroke({ width: w * S, color: c, cap: 'round' });
  const limb = (ax: number, ay: number, q: P, side: number, l: number, out: number, w: number, w2: number, col: number, low: number, over?: number): P => {
    const dx = q[0] - ax, dy = q[1] - ay, d = Math.hypot(dx, dy) || 0.001, k = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * out, A = T(ax, ay), J = T((ax + q[0]) / 2 + (Math.abs(dy) / d) * k * side, (ay + q[1]) / 2 - Math.abs(dx / d) * k * 0.5), D = T(...q);
    line(A, J, w, col); line(J, D, w2, low); if (over !== undefined) line([J[0] + (D[0] - J[0]) * 0.4, J[1] + (D[1] - J[1]) * 0.4], D, w2 + 0.022, over); return D;
  };
  const [hx, hy] = p.hip, [nx, ny] = p.neck, skin = s.hand ?? s.head; let hand: P = [0, 0];
  for (const [side, h, a] of [[-1, p.hl, p.fl], [1, p.hr, p.fr]] as const) {
    const up = side > 0, leg = up ? s.leg ?? s.near : s.legFar ?? s.far, boot = s.boot ?? leg, ankle: P = [a[0], a[1] + 0.05];
    const D = limb(hx + side * 0.075 * B, hy, ankle, side, 0.45, 0.3, 0.175 * B, 0.125 * B, leg, leg, s.shin); line([D[0] - side * 0.01 * S, D[1]], [D[0] + side * 0.025 * S, D[1] + 0.02 * S], 0.105, boot);
    const E = limb(nx + side * 0.17 * B, ny - 0.08, h, side, 0.31, 0.8, 0.125 * B, 0.105 * B, up ? s.near : s.far, s.bare ? skin : up ? s.near : s.far, s.cuff); g.circle(E[0], E[1], 0.06 * S).fill(s.hand ?? (s.hero ? s.near : s.head)); if (up) hand = E;
  }
  const N = T(nx, ny), M = T(hx, hy), D = T(...p.head), a = 0.185 * B * S, b = 0.115 * B * S;
  g.poly([N[0] - a, N[1] + 0.03 * S, N[0] + a, N[1] + 0.03 * S, M[0] + b, M[1], M[0] - b, M[1]]).fill(s.body).stroke({ width: 0.07 * S, color: s.body, join: 'round' });
  g.moveTo(N[0], N[1] + 0.1 * S).lineTo(M[0], M[1] - 0.05 * S).stroke({ width: 0.02 * S, color: 0x05070e, alpha: 0.2, cap: 'round' });
  line(N, D, 0.1, s.head); const q = s.drape;
  if (q) { const L = 0.95 * q.long, w0 = 0.19 * B * S, w1 = (0.2 + 0.09 * q.long) * B * S, X = N[0] + q.sway * S, Y = N[1] + L * S, top = N[1] - 0.03 * S; g.poly([N[0] - w0, top, N[0] + w0, top, X + w1, Y, X + w1 * 0.35, Y + 0.04 * S, X - w1 * 0.3, Y - 0.01 * S, X - w1, Y + 0.02 * S]).fill(q.c).stroke({ width: 0.03 * S, color: q.c, join: 'round' }); if (q.stripe) for (const v of [0.35, 0.7]) line([N[0] - w0 + (X - w1 - N[0] + w0) * v, top + (Y - top) * v], [N[0] + w0 + (X + w1 - N[0] - w0) * v, top + (Y - top) * v], 0.06, q.d); else for (const u of [-0.45, 0.1, 0.55]) g.moveTo(N[0] + w0 * u, top + 0.12 * S).lineTo(X + w1 * u, Y - 0.05 * S).stroke({ width: 0.022 * S, color: q.d, alpha: 0.7, cap: 'round' }); }
  g.circle(D[0], D[1], 0.125 * S).fill(s.head); const d = { neck: N, hand, head: D, hip: M }; on?.(d); return d;
}
/** To pin things to his head: `u` out in front of it, `v` up from the middle, in metres. */
export const onHead = (d: Drawn, p: Pose, f: number, k: number) => { const a = p.rot + (p.nod ?? 0), c = Math.cos(a), s = Math.sin(a), F = Math.abs(f) < 0.55 ? (f < 0 ? -0.55 : 0.55) : f; return (u: number, v: number): P => [d.head[0] + (u * c - v * s) * F * k, d.head[1] - (u * s + v * c) * k]; };
/** And to his chest: `u` out in front, `b` of the way up from his belt to his collar. */
export const onChest = (d: Drawn, f: number, k: number) => { const x = d.neck[0] - d.hip[0], y = d.neck[1] - d.hip[1], q = (k * f) / (Math.hypot(x, y) || 1); return (u: number, b: number): P => [d.hip[0] + x * b - y * u * q, d.hip[1] + y * b + x * u * q]; };
/** Nearer lying down than standing up. */
export const flatOut = (d: Drawn) => Math.abs(d.neck[0] - d.hip[0]) > Math.abs(d.neck[1] - d.hip[1]) * 0.9;
