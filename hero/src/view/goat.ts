import type { Graphics } from 'pixi.js';
import type { Goat } from '../sim/goat';
import { T } from '../sim/tuning';
type P2 = [number, number];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** What it's doing with itself: eased from one thing to the next, so nothing snaps. */
export interface Look { x: number; y: number; head: number; crouch: number; run: number; ph: number; f: number; seen: boolean }
export const look0 = (q: Goat): Look => ({ x: q.x, y: q.y, head: 0, crouch: 0, run: 0, ph: 0, f: q.f, seen: false });
const WOOL = 0xe9e4d6, FAR = 0xb3ab99, HORN = 0x3a3026, HOOF = 0x2a231d;
export function drawGoat(g: Graphics, q: Goat, v: Look, t: number, dt: number, S: number) {
  const ease = (k: number) => 1 - Math.exp(-dt * k), fast = q.st === 'run' || q.st === 'off' || (q.moving && Math.abs(q.vx) > 4), walk = q.moving && !fast, was = v.x;
  v.x = mix(v.x, q.x, Math.abs(q.x - v.x) > 1.5 ? 1 : ease(34)); v.y = mix(v.y, q.y, Math.abs(q.y - v.y) > 1.5 ? 1 : ease(34)); v.f = mix(v.f, q.f, ease(16)); v.run = mix(v.run, fast ? 1 : walk ? 0.45 : 0, ease(12)); v.ph += (q.st === 'off' ? dt * Math.abs(q.vx) : Math.abs(v.x - was)) * 4.6;
  v.head = mix(v.head, q.st === 'paw' ? 1 : q.st === 'run' ? 0.85 : q.st === 'off' ? 0.45 : q.st === 'daze' ? 0.35 : q.st === 'lie' ? -0.1 : 0, ease(q.st === 'paw' ? 9 : 14)); v.crouch = mix(v.crouch, q.st === 'lie' ? 1 : 0, ease(5));
  const w = 1.24, sq = Math.abs(v.f) < 0.25 ? 0.25 * (Math.sign(v.f) || q.f) : v.f, bob = Math.abs(Math.sin(v.ph)) * 0.13 * v.run + (q.st === 'look' ? Math.sin(t * 2.2) * 0.008 : 0) - v.crouch * 0.4, sway = q.st === 'daze' ? Math.sin(t * 7) * 0.05 : 0, tilt = v.run > 0.6 ? Math.sin(v.ph + 0.7) * 0.1 : 0;
  const P = (a: number, b: number): P2 => { const y = b + bob + a * tilt; return [(v.x + (a + sway * b) * w * sq) * S, (v.y - y * w) * S]; }, G = (a: number, b: number): P2 => [(v.x + a * w * sq) * S, (v.y - b * w) * S];
  const line = (pts: P2[], width: number, color: number) => { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke({ width: width * S, color, cap: 'round', join: 'round' }); };
  g.ellipse(v.x * S, (q.y + 0.01) * S, 0.62 * S, 0.06 * S).fill({ color: 0x05070e, alpha: 0.35 });
  const paw = q.st === 'paw' ? Math.max(0, Math.sin(q.t * 17)) : 0;
  const leg = (root: number, i: number, near: boolean) => { // hip, knee, hoof
    const back = root < 0, a = v.ph + (near ? 0 : 0.9) + (back ? 2.5 : 0), s = Math.sin(a) * 0.3 * v.run, up = Math.max(0, Math.cos(a)) * 0.2 * v.run, c = near ? WOOL : FAR, scrape = !back && near ? paw : 0;
    if (v.crouch > 0.5) { const x = root + (back ? 0.12 : 0.16); line([P(root, 0.44), G(x, 0.07), G(x + (back ? 0.2 : -0.22), 0.05)], 0.09, c); return; }
    const foot = G(root + s - scrape * 0.2, up + 0.03 + scrape * 0.06), knee = P(root + s * 0.45 + (back ? -0.05 : 0.04) + scrape * 0.1, 0.24 + up * 0.4 - bob * 0.5 + scrape * 0.08); line([P(root, 0.44), knee, foot], 0.085, c); g.circle(foot[0], foot[1], 0.05 * S).fill(HOOF); void i;
  };
  leg(-0.27, 0, false); leg(0.25, 1, false);
  g.moveTo(...P(-0.42, 0.7)).quadraticCurveTo(...P(-0.56, 0.74), ...P(-0.55 + Math.sin(t * 9) * 0.015, 0.86 + Math.sin(t * 9) * 0.03)).stroke({ width: 0.075 * S, color: WOOL, cap: 'round' }); // tail
  g.poly([P(-0.45, 0.5), P(-0.46, 0.68), P(-0.36, 0.76), P(0.02, 0.73), P(0.3, 0.79), P(0.42, 0.64), P(0.38, 0.46), P(0.1, 0.38), P(-0.2, 0.37)].flat()).fill(WOOL).stroke({ width: 0.05 * S, color: WOOL, join: 'round' });
  for (const [a, b] of [[-0.3, 0.4], [-0.12, 0.37], [0.08, 0.37], [0.26, 0.42]]) g.poly([...P(a - 0.06, b + 0.04), ...P(a + 0.06, b + 0.04), ...P(a, b - 0.07)]).fill(FAR); // shaggy underneath
  leg(-0.33, 2, true); leg(0.32, 3, true);
  const k = v.head, hx = mix(0.55, 0.64, k), hy = mix(1.02, 0.66, k), a0 = mix(-0.22, -1.05, k), ca = Math.cos(a0), sa = Math.sin(a0), H = (u: number, n: number): P2 => P(hx + u * ca - n * sa, hy + u * sa + n * ca);
  g.poly([...P(0.24, 0.76), ...P(0.4, 0.5), ...H(0.02, -0.13), ...H(-0.1, 0.1)]).fill(WOOL).stroke({ width: 0.05 * S, color: WOOL, join: 'round' }); // neck
  const chew = q.st === 'look' || q.st === 'lie' ? Math.sin(t * 7) * 0.014 : 0;
  g.moveTo(...H(-0.02, 0.1)).bezierCurveTo(...H(-0.06, 0.34), ...H(-0.26, 0.38), ...H(-0.36, 0.2)).stroke({ width: 0.085 * S, color: 0x241d17, cap: 'round' });
  g.poly([...H(-0.12, 0.11), ...H(0.06, 0.12), ...H(0.31, 0.02), ...H(0.33, -0.05), ...H(0.27, -0.1 - chew), ...H(0.02, -0.14 - chew), ...H(-0.12, -0.08)]).fill(WOOL).stroke({ width: 0.03 * S, color: WOOL, join: 'round' });
  g.moveTo(...H(0.02, 0.1)).bezierCurveTo(...H(0, 0.36), ...H(-0.2, 0.42), ...H(-0.32, 0.25)).stroke({ width: 0.09 * S, color: HORN, cap: 'round' });
  const ear = Math.sin(t * 1.7 + q.id) > 0.93 ? 0.06 : 0; g.poly([...H(-0.1, 0.05), ...H(-0.26, 0.02 + ear), ...H(-0.12, -0.05)]).fill(FAR);
  g.poly([...H(0.12, -0.12 - chew), ...H(0.24, -0.1 - chew), ...H(0.16, -0.32 - chew)]).fill(FAR); g.circle(...H(0.3, -0.02), 0.022 * S).fill(0x6b4a44);
  const mad = q.st === 'paw' || q.st === 'run', shut = q.st === 'daze' || (q.st !== 'run' && Math.sin(t * 0.9 + q.id * 2) > 0.985), [ex, ey] = H(0.08, 0.03);
  if (shut) line([H(0.04, 0.03), H(0.12, 0.03)], 0.022, 0x11131b); else { g.circle(ex, ey, 0.05 * S).fill(mad ? 0xff4b3a : 0xf0c64a); line([H(0.05, 0.03), H(0.11, 0.03)], 0.026, 0x11131b); }
  if (q.st === 'daze') for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, [X, Y] = H(-0.05, 0.5); g.star(X + Math.cos(a) * 0.3 * S, Y + Math.sin(a) * 0.09 * S, 5, 0.085 * S, 0.04 * S, a).fill(0xffd34d); }
}
/** It's seen somebody. If it's you, you'll want to know. */
export function drawGlare(g: Graphics, q: Goat, v: Look, S: number) {
  if (q.st !== 'paw') return; const k = Math.min(1, q.t / T.goatPaw), you = q.eye < 0, col = you ? 0xff4b3a : 0xffd34d; for (let i = 0; i < 3; i++) { const on = k * 3.4 > i, X = (v.x + q.f * (1.35 + i * 0.42)) * S, Y = (v.y - 0.75) * S, r = 0.15 * S; if (on) g.moveTo(X - q.f * r * 0.7, Y - r).lineTo(X + q.f * r * 0.7, Y).lineTo(X - q.f * r * 0.7, Y + r).stroke({ width: 0.075 * S, color: col, cap: 'round', join: 'round' }); }
}
