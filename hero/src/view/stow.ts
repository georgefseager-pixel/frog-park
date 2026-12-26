import type { Graphics } from 'pixi.js';
import { BUNDLE } from '../sim/stow';
import { Pin, type Outfit } from './people';
type P2 = [number, number];
const ROPE = 0xe6c79a, DARK = 0x9a7a4c, SILK = 0xf2f6ff;
/** What's round a man who's been put out of the way. He's drawn already; `x`, `y` is the bottom of the bundle, in metres. */
export function net(g: Graphics, x: number, y: number, lean: number, S: number) {
  const top = y - BUNDLE, R = (s: number) => 0.5 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 1.35))), 0.6), P = (u: number, s: number): P2 => { const Y = 0.13 + s * (BUNDLE - 0.09); return [(x + u + Math.sin(lean) * Y) * S, (top + Y) * S]; };
  const N = 22, edge: number[] = []; for (let i = 0; i <= N; i++) edge.push(...P(R(i / N), i / N)); for (let i = N; i >= 0; i--) edge.push(...P(-R(i / N), i / N)); g.poly(edge).fill({ color: 0x3a2c18, alpha: 0.16 });
  for (const d of [1, -1]) for (let n = 0; n < 11; n++) { let on = false; for (let i = 0; i <= N; i++) { const s = i / N, a = n * 0.571 + d * s * 1.5; if (Math.cos(a) < -0.05) { on = false; continue; } const q = P(Math.sin(a) * R(s), s); if (on) g.lineTo(...q); else g.moveTo(...q); on = true; } } g.stroke({ width: 1.9, color: ROPE, cap: 'round', join: 'round' });
  for (const k of [1, -1]) { for (let i = 0; i <= N; i++) { const q = P(k * R(i / N), i / N); if (i) g.lineTo(...q); else g.moveTo(...q); } } g.stroke({ width: 3, color: 0xc9a574, cap: 'round', join: 'round' });
  const N1 = P(0, 0.04); g.moveTo(x * S, (top - 0.02) * S).lineTo(...N1).stroke({ width: 6, color: DARK, cap: 'round' }).moveTo(x * S, (top - 0.02) * S).lineTo(...N1).stroke({ width: 3, color: ROPE, cap: 'round' }); g.roundRect(N1[0] - 5, N1[1] - 4, 10, 8, 3).fill(DARK);
}
/** Head down, wrapped up, and saved for later. */
export function cocoon(g: Graphics, x: number, y: number, lean: number, id: number, K: Outfit, f: number, bald: boolean, S: number) {
  const top = y - BUNDLE, c = Math.cos(lean), n = Math.sin(lean), P = (u: number, v: number): P2 => [(x + u * c + v * n) * S, (top + v * c - u * n) * S], W = 0.31;
  for (let i = -3; i < 4; i++) g.moveTo((x + i * 0.17 + ((i * i * id) % 3) * 0.03) * S, top * S).quadraticCurveTo((x + i * 0.07) * S, (top + 0.09) * S, ...P(i * 0.03, 0.2)).stroke({ width: 2.4, color: SILK, alpha: 0.75 });
  for (const d of [-0.09, 0.07]) g.moveTo(...P(d, 0.24)).lineTo(...P(d, 0.13)).lineTo(...P(d + 0.1 * f, 0.1)).stroke({ width: 0.1 * S, color: K.skin.boot ?? 0x14121a, cap: 'round', join: 'round' });
  { const at = (u: number, v: number): P2 => P(u * f + 0.01, 0.93 - v), q = new Pin(g, at); q.c(0, 0, 0.125, K.skin.head).p(K.hair, -0.12, 0.02, -0.11, -0.1, 0, -0.14, 0.09, -0.1, 0.05, -0.04, -0.06, -0.03).l(0.016, 0x14111b, 0.03, 0.0, 0.085, -0.012); if (!bald && K.hat) K.hat(new Pin(g, at), id, 0, 'calm'); }
  g.moveTo(...P(0, 0.12)).bezierCurveTo(...P(W * 1.1, 0.2), ...P(W * 1.25, 0.62), ...P(0.14, 0.84)).lineTo(...P(-0.14, 0.84)).bezierCurveTo(...P(-W * 1.25, 0.62), ...P(-W * 1.1, 0.2), ...P(0, 0.12)).fill(0xe4eaf6);
  g.moveTo(...P(0, 0.12)).bezierCurveTo(...P(-W * 1.1, 0.2), ...P(-W * 1.25, 0.62), ...P(-0.14, 0.84)).lineTo(...P(-0.05, 0.84)).bezierCurveTo(...P(-W * 0.5, 0.6), ...P(-W * 0.4, 0.3), ...P(0, 0.12)).fill(0xb9c4da);
  for (let i = 0; i < 8; i++) { const v = 0.2 + i * 0.083, w = W * Math.sin(((v - 0.06) / 0.86) * Math.PI) * 0.94 + 0.03, d = i % 2 ? 0.07 : -0.05; g.moveTo(...P(-w, v + d * 0.4)).quadraticCurveTo(...P(0, v + d + 0.05), ...P(w, v - d * 0.4)); } g.stroke({ width: 2.2, color: 0x93a0bd, alpha: 0.8 });
}
/** Nothing up there to hang him from, so it brought its own. */
export function pole(g: Graphics, x: number, y: number, h: number, f: number, S: number) {
  const X = x + f * 1.25, go = (w: number, col: number) => g.moveTo(X * S, y * S).bezierCurveTo((X + f * 0.12) * S, (y - h * 0.75) * S, (X - f * 0.1) * S, (y - h * 1.12) * S, x * S, (y - h) * S).stroke({ width: w, color: col, cap: 'round' }); go(9, 0x5b3f22); go(4, 0xa87f4a);
}
