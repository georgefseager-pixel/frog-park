import { clamp, lerp } from '../sim/geom';
import type { Draw } from './furniture';
/** A parachute, and what it does once there's nobody hanging off it. */
const mix = (a: number, b: number, k: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s; return f(16) | f(8) | f(0); };
const smooth = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
export const SILK = [0xc8622c, 0xa84a48, 0x4f7ab8, 0xb89a4e];
/** `x`, `y`: his feet. `up`: how far open it is. `t`: how long he's been down. `sw`: where it is in its swing. `f`: which way he was going. */
export function canopy(A: Draw, x: number, y: number, up: number, t: number, sw: number, id: number, f: number, c = SILK[id % 4], c2 = mix(c, 0xffffff, 0.55)) {
  const flop = clamp(t / 0.9, 0, 1), k = Math.sin(sw) * 0.16 * (1 - flop), W = 1.45 * (0.25 + 0.75 * up) * (1 + flop * 0.15), T = 0.95 * up * (1 - flop * 0.88), X = x + k * 2 - f * flop * 1.5, C = lerp(y - 3.5 * up - 1.4 * (1 - up), y - 0.02, smooth(flop)), n = 6;
  if (flop < 0.6) for (const u of [-1, -0.45, 0.45, 1]) A.l([X + u * W, C, x + Math.sign(u) * 0.13, y - 1.35], 0.02, 0xd8c79a, 0.8 * (1 - flop));
  for (let i = 0; i < n; i++) { const a = X - W + (2 * W * i) / n, b = X - W + (2 * W * (i + 1)) / n, Ya = C - T * Math.sin((Math.PI * i) / n) ** 0.6, Yb = C - T * Math.sin((Math.PI * (i + 1)) / n) ** 0.6; A.p([a, C, a, Ya, (a + b) / 2, C - T * Math.sin((Math.PI * (i + 0.5)) / n) ** 0.6, b, Yb, b, C, (a + b) / 2, C - 0.14 * T], i % 2 ? c2 : c); }
}
