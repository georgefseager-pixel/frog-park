import type { Graphics } from 'pixi.js';
import { lerp } from '../sim/geom';
/** A jointed paper figure. Poses are targets; the body always eases towards them, so every move blends. */
type P = [number, number];
export interface Pose { hip: P; neck: P; head: P; hl: P; hr: P; fl: P; fr: P; rot: number }
/** Points are in the figure's own space: x forward, y up from the feet, in metres. */
export const pose = (o: Partial<Pose> = {}): Pose => ({ hip: [0, 0.88], neck: [0.03, 1.42], head: [0.06, 1.62], hl: [-0.14, 0.8], hr: [0.2, 0.82], fl: [-0.13, 0], fr: [0.14, 0], rot: 0, ...o });
const KEYS = ['hip', 'neck', 'head', 'hl', 'hr', 'fl', 'fr'] as const;
export function easePose(p: Pose, to: Pose, k: number) { for (const n of KEYS) { p[n][0] = lerp(p[n][0], to[n][0], k); p[n][1] = lerp(p[n][1], to[n][1], k); } p.rot = lerp(p.rot, to.rot, k); }

export function walkPose(ph: number, run: number, lean = 0): Pose {
  const s = 0.26 + run * 0.24, a = Math.sin(ph), b = Math.cos(ph), lift = 0.08 + run * 0.2, bob = Math.abs(b) * (0.02 + run * 0.05);
  const l = 0.04 + run * 0.2 + lean, y = 0.86 - run * 0.06 + bob;
  return {
    hip: [0, y], neck: [l, y + 0.53], head: [l + 0.05 + run * 0.05, y + 0.73], fl: [a * s, Math.max(0, b) * lift], fr: [-a * s, Math.max(0, -b) * lift],
    hl: [l - a * s * 0.9 + run * 0.06, y - 0.02 + run * 0.18 + Math.abs(a) * 0.06], hr: [l + a * s * 0.9 + run * 0.06, y - 0.02 + run * 0.18 + Math.abs(a) * 0.06], rot: 0,
  };
}
/** On a slope: each foot finds its own step, and you lean into the climb or away from the drop. `k` is how much it rises per metre ahead of him. */
export function onSlope(p: Pose, k: number): Pose {
  const up = Math.max(0, k), dn = Math.max(0, -k); p.fl[1] += p.fl[0] * k; p.fr[1] += p.fr[0] * k; for (const q of [p.hip, p.neck, p.head]) q[1] -= 0.05 + dn * 0.03;
  p.neck[0] += up * 0.1 - dn * 0.05; p.head[0] += up * 0.13 - dn * 0.02; p.hl[0] += up * 0.06; p.hr[0] += up * 0.06; return p;
}
export interface Skin { near: number; far: number; body: number; head: number; hero: boolean; bulk: number }

/** Two-bone limb: where does the knee or elbow go? */
function joint(ax: number, ay: number, bx: number, by: number, l: number, bend: number): P {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy) || 0.001, l * 1.98), k = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [(ax + bx) / 2 - (dy / d) * k * bend, (ay + by) / 2 + (dx / d) * k * bend];
}
export interface Drawn { neck: P; hand: P; head: P; hip: P }
export function drawFigure(g: Graphics, x: number, y: number, f: number, p: Pose, s: Skin, S: number): Drawn {
  const c = Math.cos(p.rot), n = Math.sin(p.rot), py = 0.12;
  const T = (q: P): P => { const a = q[0], b = q[1] - py; return [(x + (a * c - b * n) * f) * S, (y - (py + a * n + b * c)) * S]; };
  const limb = (a: P, b: P, l: number, bend: number, w: number, w2: number, col: number) => {
    const j = joint(a[0], a[1], b[0], b[1], l, bend), A = T(a), J = T(j), B = T(b);
    g.moveTo(A[0], A[1]).lineTo(J[0], J[1]).stroke({ width: w * S, color: col, cap: 'round' });
    g.moveTo(J[0], J[1]).lineTo(B[0], B[1]).stroke({ width: w2 * S, color: col, cap: 'round' }); return B;
  };
  const B = s.bulk, sh: P = [p.neck[0] - 0.01, p.neck[1] - 0.07];
  limb(sh, p.hl, 0.31, -1, 0.12 * B, 0.1 * B, s.far);
  const foot = (q: P, col: number) => { const A = T([q[0] - 0.03, q[1] + 0.05]), E = T([q[0] + 0.13, q[1] + 0.045]); g.moveTo(A[0], A[1]).lineTo(E[0], E[1]).stroke({ width: 0.095 * S, color: col, cap: 'round' }); };
  limb(p.hip, [p.fl[0], p.fl[1] + 0.07], 0.45, 1, 0.17 * B, 0.12 * B, s.far); foot(p.fl, s.far);
  limb(p.hip, [p.fr[0], p.fr[1] + 0.07], 0.45, 1, 0.18 * B, 0.125 * B, s.near); foot(p.fr, s.near);
  // torso: broad at the shoulders, narrow at the waist
  const dx = p.neck[0] - p.hip[0], dy = p.neck[1] - p.hip[1], m = Math.hypot(dx, dy) || 1, ux = dy / m, uy = -dx / m, a = 0.165 * B, b = 0.105 * B;
  const poly = [[p.neck[0] + ux * a * 0.95, p.neck[1] - 0.04 + uy * a], [p.hip[0] + ux * b, p.hip[1] + uy * b], [p.hip[0] - ux * b, p.hip[1] - uy * b], [p.neck[0] - ux * a, p.neck[1] - 0.04 - uy * a]].map((q) => T(q as P));
  g.poly(poly.flat()).fill(s.body).stroke({ width: 0.07 * S, color: s.body, join: 'round' });
  const N = T(p.neck), D = T(p.head);
  g.moveTo(N[0], N[1]).lineTo(D[0], D[1]).stroke({ width: 0.09 * S, color: s.head, cap: 'round' });
  g.circle(D[0], D[1], 0.125 * S).fill(s.head);
  const H = limb(sh, p.hr, 0.31, -1, 0.125 * B, 0.105 * B, s.near); g.circle(H[0], H[1], 0.06 * S).fill(s.hero ? s.near : s.head);
  return { neck: N, hand: H, head: D, hip: T(p.hip) };
}
