import type { Graphics } from 'pixi.js';
import type { Soul } from '../sim/soul';
import { drawFigure, pose, type Pose } from './figure';
type P2 = [number, number];
/** Somebody in it. `loll` is how much of the fight has gone out of him; `go` is how hard he's hanging on. */
export function sitPose(t: number, go: number, loll: number, tilt = 0): Pose {
  const z = Math.sin(t * 15), u = Math.cos(t * 12), k = go * (1 - loll), m = (a: number, b: number, c: number) => a + (b - a) * k + (c - a) * loll;
  return pose({ rot: tilt, piv: 0.1, hip: [-0.07, 0.62], neck: [m(-0.09, -0.16, 0.06), m(1.13, 1.12, 1.08)], head: [m(-0.03, -0.14, 0.2), m(1.33, 1.32, 1.2)], hl: [m(0.14, -0.42 + z * 0.08, 0.0), m(0.8, 1.52 + u * 0.12, 0.34)], hr: [m(0.24, 0.42 + u * 0.08, 0.1), m(0.82, 1.5 + z * 0.12, 0.3)], fl: [m(0.34, 0.6, 0.36), m(0.05, 0.5 + z * 0.09, 0.03)], fr: [m(0.42, 0.66, 0.46), m(0.07, 0.36 - z * 0.09, 0.05)] });
}
/** You in it, and rather enjoying yourself. `push` is the stick; `ph` how far it's rolled. */
export function coastPose(t: number, v: number, push: number, ph: number, up: boolean, tilt: number, aim: number | null, f: number): Pose {
  const kick = push * (v < 8.6 ? 1 : 0.35), s = Math.sin(ph * 2.6), free = !push && Math.abs(v) > 2.5, lean = push ? 0.1 : free ? -0.1 : 0;
  const p = pose({ rot: tilt, piv: 0.1, hip: [-0.06, 0.62], neck: [-0.03 + lean, 1.13], head: [0.03 + lean * 1.3, 1.33], hl: [0.12, 0.82], hr: [0.24, 0.82], fl: kick ? [0.3 - s * 0.24, Math.max(0, s) * 0.1] : free || up ? [0.52, 0.4 + Math.sin(t * 6) * 0.03] : [0.32, 0], fr: kick ? [0.34 + s * 0.24, Math.max(0, -s) * 0.1] : free || up ? [0.6, 0.52 - Math.sin(t * 6) * 0.03] : [0.4, 0] });
  if (up) { p.hl = [-0.3, 1.5 + Math.sin(t * 13) * 0.08]; if (aim === null) p.hr = [0.34, 1.48 - Math.sin(t * 13) * 0.08]; } if (aim !== null) { p.hr = [p.neck[0] + Math.cos(aim) * f * 0.46, p.neck[1] - 0.16 - Math.sin(aim) * 0.46]; p.hl = [p.neck[0] + Math.cos(aim) * f * 0.3, p.neck[1] - 0.24 - Math.sin(aim) * 0.3]; } return p;
}
const CLOTH = 0xf0803c, SHADE = 0xa8481f, STEEL = 0x8c98b8, DARK = 0x20263a;
export function drawChair(g: Graphics, x: number, y: number, f: number, tilt: number, ph: number, S: number) {
  const c = Math.cos(tilt), n = Math.sin(tilt), P = (a: number, b: number): P2 => [(x + (a * c - (b - 0.05) * n) * f) * S, (y - 0.05 - a * n - (b - 0.05) * c) * S], bar = (a: P2, b: P2, w: number, col: number) => g.moveTo(...P(...a)).lineTo(...P(...b)).stroke({ width: w * S, color: col, cap: 'round' });
  g.ellipse(x * S, y * S, 0.4 * S, 0.045 * S).fill({ color: 0x05070e, alpha: 0.35 });
  for (const a of [-0.31, -0.12, 0.14, 0.31]) { bar([0, 0.2], [a, 0.13], 0.055, STEEL); g.circle(...P(a, 0.055), 0.058 * S).fill(DARK); const q = ph * 9 + a * 5; g.circle(...P(a + Math.cos(q) * 0.028, 0.055 + Math.sin(q) * 0.028), 0.016 * S).fill(STEEL); }
  bar([0, 0.18], [0, 0.46], 0.07, STEEL); bar([0, 0.4], [0, 0.46], 0.12, DARK); // the bit that hisses
  bar([-0.24, 0.5], [-0.35, 0.72], 0.05, DARK); g.poly([P(-0.3, 0.66), P(-0.39, 1.12), P(-0.35, 1.2), P(-0.27, 1.2), P(-0.21, 1.1), P(-0.2, 0.66)].flat()).fill(CLOTH).stroke({ width: 0.05 * S, color: SHADE, join: 'round' });
  g.poly([P(-0.29, 0.47), P(-0.3, 0.55), P(0.27, 0.56), P(0.33, 0.51), P(0.27, 0.46)].flat()).fill(CLOTH).stroke({ width: 0.05 * S, color: SHADE, join: 'round' });
}
/** The near arm goes over whoever's sitting there. */
export function drawArm(g: Graphics, x: number, y: number, f: number, tilt: number, S: number) { const c = Math.cos(tilt), n = Math.sin(tilt), P = (a: number, b: number): P2 => [(x + (a * c - (b - 0.05) * n) * f) * S, (y - 0.05 - a * n - (b - 0.05) * c) * S]; g.moveTo(...P(0.02, 0.52)).lineTo(...P(0.02, 0.76)).stroke({ width: 0.045 * S, color: DARK }).moveTo(...P(-0.14, 0.77)).lineTo(...P(0.17, 0.77)).stroke({ width: 0.075 * S, color: DARK, cap: 'round' }); }
/** Red, heavy, and pointing the other way. */
export function drawTank(g: Graphics, X: number, Y: number, a: number, S: number) {
  const c = Math.cos(a), n = Math.sin(a), P = (u: number, v: number): P2 => [X + (u * c - v * n) * S, Y + (u * n + v * c) * S]; g.moveTo(...P(-0.36, 0.03)).lineTo(...P(-0.02, 0.03)).stroke({ width: 0.17 * S, color: 0xe3352c, cap: 'round' }).moveTo(...P(-0.34, -0.01)).lineTo(...P(-0.06, -0.01)).stroke({ width: 0.035 * S, color: 0xff9a8c, cap: 'round' }).moveTo(...P(-0.2, -0.045)).lineTo(...P(-0.2, 0.105)).stroke({ width: 0.09 * S, color: 0xf6f0e2 }).moveTo(...P(0.05, 0.02)).lineTo(...P(0.15, 0)).stroke({ width: 0.06 * S, color: 0x1a1e2c }).moveTo(...P(0.13, 0)).lineTo(...P(0.27, 0)).stroke({ width: 0.11 * S, color: 0x1a1e2c, cap: 'round' });
}
/** What's left of you when you've left. */
export function drawSoul(g: Graphics, q: Soul, x: number, y: number, body: P2, t: number, watched: number, S: number) {
  const L = Math.hypot(body[0] - x, body[1] - y), wob = Math.sin(t * 2.3) * Math.min(1.1, L * 0.16), mx = (x + body[0]) / 2, my = (y + body[1]) / 2 + Math.min(1.6, L * 0.14), nx = L ? -(body[1] - y) / L : 0, ny = L ? (body[0] - x) / L : 0, cord = watched > 0.6 ? 0xff3b4e : watched > 0.05 ? 0xffb53d : 0xcfeeff, N = Math.max(4, Math.round(L / 0.35)); // still attached, just about
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 0.55) / N, at = (k: number): P2 => { const u = 1 - k, w = Math.sin(k * Math.PI); return [(u * u * x + 2 * u * k * mx + k * k * body[0] + nx * wob * w * 0.4) * S, (u * u * (y + 0.15) + 2 * u * k * my + k * k * body[1] + ny * wob * w * 0.4) * S]; }; g.moveTo(...at(a)).lineTo(...at(b)); } g.stroke({ width: watched > 0.05 ? 4 : 2.5, color: cord, alpha: watched > 0.05 ? 0.95 : 0.6, cap: 'round' });
  const v = Math.hypot(q.vx, q.vy), k = Math.min(1, v / 6), fw = (q.vx / (v || 1)) * q.f, dn = q.vy / (v || 1), bob = Math.sin(t * 2.6) * 0.05 * (1 - k), Y = y + 0.86 + bob, lean = fw * k, wag = Math.sin(t * 7) * 0.07, sway = Math.sin(t * 2.1) * 0.04, mix = (a: P2, b: P2): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (let i = 0; i < 4; i++) g.ellipse(x * S, (Y - 0.95) * S, (0.95 - i * 0.18) * S, (1.25 - i * 0.2) * S).fill({ color: 0x9fdcff, alpha: 0.05 });
  const p = pose({ hip: [-0.1 * lean, 0.86], neck: [0.3 * lean, 1.34 - 0.08 * k], head: [0.4 * lean + 0.03, 1.53 - 0.1 * k], hl: mix([-0.31, 0.88 + sway], [0.4 * lean, 1.0 - dn * 0.36 + wag * 0.5]), hr: mix([0.33, 0.92 - sway], [0.76 * lean, 1.04 - dn * 0.42 - wag * 0.5]), fl: mix([-0.2 - sway, -0.08], [-0.1 - 0.5 * lean, 0.34 + dn * (dn < 0 ? 0.42 : 0.3) + wag]), fr: mix([-0.02 + sway, -0.15], [0.06 - 0.44 * lean, 0.3 + dn * (dn < 0 ? 0.44 : 0.26) - wag]), tl: -0.9, tr: -0.9 }), d = drawFigure(g, x, Y, q.f, p, { near: 0xd9f3ff, far: 0x86b9dc, body: 0xbfe6fb, head: 0xf0fbff, hero: true, bulk: 1 }, S);
  const [hx, hy] = d.hip; for (let i = -1; i < 2; i++) { const b = -lean * q.f * 0.5 * S + Math.sin(t * 5 + i * 1.7) * 0.12 * S; g.moveTo(hx + i * 0.09 * S, hy).bezierCurveTo(hx + i * 0.13 * S + b * 0.2, hy + 0.3 * S, hx + i * 0.05 * S + b * 0.7, hy + 0.5 * S, hx + i * 0.03 * S + b * 1.3, hy + (0.86 + 0.1 * Math.sin(t * 3 + i)) * S).stroke({ width: (0.15 - Math.abs(i) * 0.04) * S, color: 0xbfe6fb, alpha: 0.42, cap: 'round' }); }
}
