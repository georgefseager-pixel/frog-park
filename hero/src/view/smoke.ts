import type { Graphics } from 'pixi.js';
import { S } from './art';

const TAU = Math.PI * 2, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** How far it can spread before it meets something. */
export interface Room { l: number; r: number; top: number; low: number }
/** Smoke, cut out of paper: one shape with a scalloped edge, lit from above. `age` seconds old, and `k` of it left. */
export function cloud(g: Graphics, x: number, y: number, R: number, t: number, age: number, k: number, c: [number, number, number], q: Room) {
  const big = R * (1 - Math.exp(-age * 7)) * (1 + 0.12 * Math.exp(-age * 5) * Math.sin(age * 16)), up = (1 - k) * 0.55, a = Math.min(1, k * 1.5); if (big < 0.05 || a <= 0) return;
  const puffs = Array.from({ length: 13 }, (_, i) => { const w = (i / 13) * TAU + Math.sin(t * 0.32 + i * 1.7) * 0.17, d = big * (0.52 + ((i * 7) % 10) / 48), s = big * (0.35 + ((i * 3) % 10) / 62 + Math.sin(t * 0.8 + i * 2.1) * 0.028) * (0.45 + 0.55 * k); return [x + Math.cos(w) * d * 1.06, y - up + Math.sin(w) * d * 0.88, s]; });
  /** All the way round the outside of them, `grow` as big and moved over by that much. */
  const edge = (dx: number, dy: number, grow: number, pad = 0) => { const l: number[] = [], X = x + dx, Y = y - up + dy; for (let i = 0; i < 90; i++) { const w = (i / 90) * TAU, ux = Math.cos(w), uy = Math.sin(w); let d = big * 0.4 * k * grow; for (const [px, py, s] of puffs) { const ex = px + dx - X, ey = py + dy - Y, b = ex * ux + ey * uy, e = b * b - ex * ex - ey * ey + (s * grow) ** 2; if (e > 0) d = Math.max(d, b + Math.sqrt(e)); } l.push(clamp(X + ux * d, q.l, q.r) * S, clamp(Y + uy * d, q.top, q.low - pad) * S); } return l; };
  g.poly(edge(0, 0, 1)).fill({ color: c[0], alpha: 0.82 * a }); g.poly(edge(-0.05 * big, -0.1 * big, 0.8, 0.1)).fill({ color: c[1], alpha: 0.62 * a });
  for (let i = 0; i < 13; i++) { const [px, py, s] = puffs[i]; if (py > y + big * 0.3 || i % 2) continue; const X = clamp(px, q.l + s, q.r - s), r = s * 0.72; if (py - r < q.top) continue; g.moveTo((X + Math.cos(3.5) * r) * S, (py + Math.sin(3.5) * r) * S).arc(X * S, py * S, r * S, 3.5, 5.1).stroke({ width: Math.max(2, s * 0.1 * S), color: c[2], alpha: 0.75 * a, cap: 'round' }); }
  for (let i = 0; i < 4; i++) { const n = (t * 0.3 + i * 0.25) % 1, X = x + Math.sin(i * 2.6) * big * 0.8 + Math.sin(t + i) * 0.1, Y = y - up - big * (0.75 + n * 0.55), r = big * 0.13 * Math.sin(n * Math.PI); if (r > 0.02 && Y - r > q.top && X - r > q.l && X + r < q.r) g.circle(X * S, Y * S, r * S).fill({ color: c[1], alpha: 0.7 * a * (1 - n) }); }
}
/** A gust you can see: long strokes with a curl on the end of some of them. `d` which way, `t` seconds in. */
export interface Wind { x: number; y: number; d: number; t: number; v: number; L: number; ph: number; curl: boolean; /** Out of the oven. */ hot?: boolean }
export function wind(g: Graphics, q: Wind, l: number, r: number) {
  if (q.t < 0) return; const run = q.v * q.t * (1 - 0.28 * Math.min(1, q.t)), a = Math.min(1, q.t * 14) * Math.max(0, 1 - q.t / 0.62), L = q.L * Math.min(1, q.t * 7), X = (u: number) => clamp(q.x + q.d * (run - L * (1 - u)), l, r) * S, Y = (u: number) => (q.y + Math.sin(u * 3.2 + q.ph + q.t * 5) * 0.09) * S; if (a <= 0) return;
  const col = q.hot ? 0xffa24a : 0xf4f8ff, up: number[] = [], back: number[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, w = 0.4 + u * 2.4; up.push(X(u), Y(u) - w); back.unshift(X(u), Y(u) + w); } g.poly([...up, ...back]).fill({ color: col, alpha: a * 0.8 });
  if (!q.curl || X(1) >= r * S || X(1) <= l * S) return; const cx = X(1), R = 0.17 * S, cy = Y(1) - R; g.moveTo(cx, cy + R); for (let i = 1; i <= 12; i++) { const w = Math.PI / 2 - q.d * (i / 12) * 4.6, k = R * (1 - i * 0.05); g.lineTo(cx + Math.cos(w) * k, cy + Math.sin(w) * k); } g.stroke({ width: 5.5, color: col, alpha: a * 0.9, cap: 'round', join: 'round' });
}
