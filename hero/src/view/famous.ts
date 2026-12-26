import type { Graphics } from 'pixi.js';
import { nookNear, nookOf, type Ball, type Trap } from '../sim/famous';
import { clamp, lerp } from '../sim/geom';
import { TO_HAND } from '../sim/powers';
import { ready, type Guard, type World } from '../sim/sim';
import { T } from '../sim/tuning';
import { things } from '../sim/wreck';
import type { Look } from '../looks';
import { fit, lit } from './costume';
import { onSlope, pose, type Drawn, type Pose } from './figure';
import { thing } from './flair';
import { fallPose, walkPose } from './motion';
import { Pin, type Outfit } from './people';
import { S } from './scale';
/** Tea, a phone box, something under your cape, a poltergeist, a fan, a hanky, a shark, a wardrobe and twelve tons of iron: what they look like, and what men look like when they meet them. */

const INK = 0x070b18, mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)) << s; return f(16) | f(8) | f(0); };
const soft = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, wob = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
/** Out to full size and a touch over. */
const boing = (k: number) => { const q = clamp(k, 0, 1) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** A pencil with its feet on the floor at x, y: `u` along, `v` up. */
const stood = (g: Graphics, x: number, y: number, f = 1, tint?: (c: number) => number, a = 1) => new Pin(g, (u, v) => [(x + u * f) * S, (y - v) * S], tint, a);

// ---------------------------------------------------------------- things to put on the floor

function mug(q: Pin, u: number, v: number, z = 1) {
  const R = (c: number, ...l: number[]) => q.p(c, ...l.map((n, i) => (i % 2 ? v : u) + n * z)); q.o(u + 0.14 * z, v + 0.14 * z, 0.06 * z, 0.032 * z, 0xd9e0ec); R(0xf4f7fc, -0.12, 0.28, 0.12, 0.28, 0.1, 0, -0.1, 0); R(0xcfd8e8, -0.12, 0.28, -0.07, 0.28, -0.055, 0, -0.1, 0); R(0x7a4526, -0.1, 0.28, 0.1, 0.28, 0.096, 0.235, -0.096, 0.235); R(0xe0483a, -0.114, 0.18, 0.114, 0.18, 0.106, 0.09, -0.106, 0.09);
}
function steam(g: Graphics, x: number, y: number, t: number, k = 1, high = 0.85) {
  for (let i = 0; i < 3; i++) { const X = x + (i - 1) * 0.075; for (let n = 0; n < 7; n++) { const a = n / 7, b = (n + 1) / 7, at = (q: number): [number, number] => [(X + Math.sin(q * 6 - t * 3.4 + i * 1.7) * 0.055 * (0.4 + q)) * S, (y - q * high * (0.75 + i * 0.12)) * S]; g.moveTo(...at(a)).lineTo(...at(b)).stroke({ width: (4.4 - a * 1.8), color: 0xffffff, alpha: 0.62 * k * (1 - b * 0.92) * (0.72 + 0.28 * Math.sin(t * 2.2 + i * 2)), cap: 'round' }); } }
}
function pot(q: Pin) {
  q.l(0.045, 0x5a2f1c, -0.2, 0.3, -0.34, 0.31, -0.35, 0.16, -0.19, 0.1).p(0x6f3b23, 0.16, 0.12, 0.33, 0.27, 0.41, 0.35, 0.36, 0.37, 0.27, 0.32, 0.14, 0.27).p(0x7d4529, -0.15, 0, 0.15, 0, 0.225, 0.1, 0.225, 0.24, 0.14, 0.35, -0.14, 0.35, -0.225, 0.24, -0.225, 0.1).p(0x9a5a38, -0.15, 0.32, -0.02, 0.33, -0.08, 0.1, -0.17, 0.12, -0.19, 0.22).p(0x5a2f1c, -0.13, 0.35, 0.13, 0.35, 0.08, 0.4, -0.08, 0.4).c(0, 0.42, 0.032, 0x5a2f1c);
}
function scones(q: Pin, u: number) { q.p(0xe6ecf6, u - 0.24, 0.05, u + 0.24, 0.05, u + 0.16, 0.0, u - 0.16, 0.0); for (const [a, b] of [[-0.1, 0.05], [0.1, 0.05], [0, 0.16]]) q.p(0xd9a45c, u + a - 0.09, b, u + a + 0.09, b, u + a + 0.085, b + 0.1, u + a + 0.05, b + 0.13, u + a - 0.05, b + 0.13, u + a - 0.085, b + 0.1).p(0xb3202f, u + a - 0.075, b + 0.07, u + a + 0.075, b + 0.07, u + a + 0.07, b + 0.045, u + a - 0.07, b + 0.045).p(0xfffaf0, u + a - 0.08, b + 0.09, u + a + 0.08, b + 0.09, u + a + 0.075, b + 0.068, u + a - 0.075, b + 0.068); }


// ---------------------------------------------------------------- whatever it is

const TAR = 0x0d0b18, SHEEN = 0x5a4fa0;
/** Its head, on the end of its neck. `m`: how wide its mouth is; `look`: where it's looking. */
function beastie(g: Graphics, X: number, Y: number, a: number, f: number, m: number, z: number, t: number, look: number, full: number) {
  const c = Math.cos(a), n = Math.sin(a), q = new Pin(g, (u, v) => [X + (u * c - v * n * f) * f * z * S, Y - (u * n * f + v * c) * z * S], undefined, 1, S * z), o = 0.06 + m * 0.34, b = full * 0.09;
  q.p(TAR, -0.3, 0.02, -0.26, 0.22, -0.08, 0.33 + b, 0.14, 0.3 + b, 0.33, 0.12 + o * 0.45, 0.36, o * 0.5, 0.06, 0.02, 0.33, -o * 0.55, 0.27, -0.12 - o * 0.62, 0.02, -0.24 - o * 0.35 - b, -0.2, -0.2 - b); // one piece, with a corner in it
  if (m > 0.06) { q.p(0x6a1030, 0.35, o * 0.48, 0.03, 0.02, 0.32, -o * 0.53).p(0xe0567a, 0.05, -0.01, 0.22, -o * 0.18, 0.34 + m * 0.08, -o * 0.3 + Math.sin(t * 17) * 0.02, 0.3, -o * 0.44, 0.12, -o * 0.24); }
  for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.05, k = u / 0.36, L = 0.05 + (i % 2) * 0.03; q.p(0xf6f8ff, u - 0.022, o * 0.5 * k + 0.02, u + 0.026, o * 0.5 * (k + 0.1) + 0.02, u + 0.005, o * 0.5 * k - L).p(0xf6f8ff, u - 0.022, -o * 0.55 * k - 0.012, u + 0.022, -o * 0.55 * (k + 0.1) - 0.012, u + 0.002, -o * 0.55 * k + L * 0.8); }
  q.l(0.03, SHEEN, -0.2, 0.2, -0.07, 0.275 + b, 0.08, 0.265 + b); for (const [u, v, r] of [[0.03, 0.19 + b * 0.6, 0.085], [0.18, 0.2 + b * 0.5, 0.062]]) q.c(u, v, r, 0xffffff).c(u + 0.025 + look * 0.012, v - 0.005 + look * 0.01, r * 0.42, INK); if (m > 0.3) q.l(0.035, TAR, -0.07, 0.31 + b, 0.1, 0.24 + b).l(0.03, TAR, 0.13, 0.25 + b, 0.26, 0.27 + b);
}
const thick = (g: Graphics, x: number, y: number, cx: number, cy: number, X: number, Y: number, w0: number, w1: number, col: number, n = 9) => { let px = x, py = y; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * x + 2 * u * t * cx + t * t * X, b = u * u * y + 2 * u * t * cy + t * t * Y; g.moveTo(px * S, py * S).lineTo(a * S, b * S).stroke({ width: lerp(w0, w1, t) * S, color: col, cap: 'round' }); px = a; py = b; } };

// ---------------------------------------------------------------- a shark

/** Everything above the water, and nothing below it. */
function dry(l: [number, number][], y: number): number[] { const o: number[] = []; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], A = a[1] <= y, B = b[1] <= y; if (A) o.push(a[0] * S, a[1] * S); if (A !== B) { const k = (y - a[1]) / (b[1] - a[1]); o.push((a[0] + (b[0] - a[0]) * k) * S, y * S); } } return o; }
/** Straight up, like in the poster. `h`: how far out of the water its nose is; `m`: how far apart its jaws are. */
function shark(g: Graphics, x: number, y: number, h: number, m: number, f: number) {
  const top = y - h, P = (c: number, l: [number, number][], a = 1) => { const o = dry(l.map(([u, v]): [number, number] => [x + u * f, top + v]), y); if (o.length > 5) g.poly(o).fill({ color: c, alpha: a }); }, w = 0.16 + m * 0.4, j = 0.55 + m * 0.42;
  P(0x59708c, [[-0.62, 1.0], [-0.72, 1.5], [-0.74, 2.6], [0.6, 2.6], [0.62, 1.5], [0.5, 1.05]]); P(0xe9eef4, [[0.02, 1.1], [0.52, 1.05], [0.64, 1.5], [0.6, 2.6], [-0.05, 2.6]]);
  P(0x7a1626, [[-w - 0.14, 0.42], [w + 0.1, 0.5], [0.46, j + 0.5], [-0.5, j + 0.5]]); P(0x3a0812, [[-w * 0.7, 0.62], [w * 0.7, 0.66], [0.26, j + 0.42], [-0.3, j + 0.42]]); // down there
  P(0x59708c, [[-w + 0.06, 0], [-w - 0.13, 0.05], [-w - 0.36, 0.62], [-0.66, 1.12], [-0.4, j + 0.52], [-0.33, j + 0.18], [-w - 0.04, 0.42]]); P(0x7f97b2, [[-w - 0.13, 0.07], [-w - 0.34, 0.62], [-0.62, 1.1], [-0.56, 1.1], [-w - 0.25, 0.6]]);
  P(0xd5dde8, [[w + 0.02, 0.24], [w + 0.17, 0.34], [w + 0.2, 0.7], [0.52, 1.1], [0.32, j + 0.52], [0.28, j + 0.2], [w - 0.02, 0.5]]);
  for (let i = 0; i < 5; i++) { const k = i / 5, a = lerp(-w + 0.05, -0.34, k), b = lerp(0.14, j + 0.2, k), c = lerp(w - 0.01, 0.29, k), d = lerp(0.34, j + 0.22, k); P(0xffffff, [[a - 0.03, b - 0.02], [a + 0.13, b + 0.09], [a - 0.05, b + 0.13]]); P(0xffffff, [[c + 0.03, d - 0.02], [c - 0.12, d + 0.09], [c + 0.04, d + 0.12]]); }
  { const X = x + (-w - 0.24) * f, Y = top + 0.66; if (Y < y) g.circle(X * S, Y * S, 0.055 * S).fill(0x05070e).circle((X - 0.012) * S, (Y - 0.018) * S, 0.017 * S).fill(0xffffff); } for (let i = 0; i < 4; i++) P(0x3a4a60, [[-0.46 + i * 0.09, 1.36], [-0.43 + i * 0.09, 1.36], [-0.47 + i * 0.09, 1.72], [-0.5 + i * 0.09, 1.72]]);
}
function hatch(g: Graphics, q: Trap, t: number, tint: (c: number) => number) {
  const shut = q.n > 0 ? 0 : soft((q.t - 1.3) / 0.14), k = soft(q.t / 0.18) * (1 - shut), x = q.x, y = q.y, W = T.trapWide * 1.05, H = 0.3; g.rect((x - W) * S, y * S, 2 * W * S, H * S).fill(tint(0x05070e)); if (q.t > 0.12) { const d = 0.07; g.rect((x - W) * S, (y + d) * S, 2 * W * S, (H - d) * S).fill(tint(0x1f6f9a)); const l: number[] = [(x - W) * S, (y + H * 0.6) * S]; for (let i = 0; i <= 12; i++) l.push((x - W + (i / 12) * 2 * W) * S, (y + d + Math.sin(i * 1.1 + t * 7) * 0.018) * S); l.push((x + W) * S, (y + H * 0.6) * S); g.poly(l).fill(tint(0x3fa8cf)); for (let i = 0; i < 3; i++) { const u = ((i * 0.37 + t * 0.21) % 1) * 2 * W - W; g.moveTo((x + u - 0.09) * S, (y + d + 0.035) * S).lineTo((x + u + 0.07) * S, (y + d + 0.035) * S).stroke({ width: 2.4, color: tint(0xd9f4ff), alpha: 0.9, cap: 'round' }); } }
  for (const d of [-1, 1]) { const a = k * 1.9, X = x + d * W, c = Math.cos(a), n = Math.sin(a); g.poly([X * S, y * S, (X - d * W * c) * S, (y + W * n * 0.42) * S, (X - d * W * c) * S, (y + W * n * 0.42 + 0.07) * S, X * S, (y + 0.08) * S]).fill(tint(0x7a5230)).stroke({ width: 1.5, color: tint(0x3a2414) }); g.circle((X - d * 0.05) * S, (y + 0.03) * S, 3).fill(tint(0xc9a050)); }
  g.rect((x - W - 0.05) * S, (y - 0.03) * S, 0.07 * S, 0.12 * S).rect((x + W - 0.02) * S, (y - 0.03) * S, 0.07 * S, 0.12 * S).fill(tint(0x8f98a8));
}

/** Twelve tons, and what it's on the end of. */
function iron(g: Graphics, b: Ball, top: number, t: number) {
  const out = -b.d, k = b.ph === 0 ? soft(b.t / T.craneWarn) : 0, x = b.ph === 0 ? b.x0 + out * (0.9 + 3 * k) : b.x, y = b.y - 1.35 - (b.ph === 0 ? 0.35 + k * 0.75 : 0), R = 0.95, px = lerp(b.x0, b.X, 0.55), py = b.y - 26, L = Math.hypot(px - x, py - y), ux = (px - x) / L, uy = (py - y) / L, a = Math.atan2(ux, -uy), c = Math.cos(a), n = Math.sin(a), q = new Pin(g, (u, v) => [(x + u * c + v * n) * S, (y + u * n - v * c) * S]);
  if (b.ph === 1) for (let i = 3; i > 0; i--) g.circle((x + out * i * 0.52) * S, y * S, R * (1 - i * 0.07) * S).fill({ color: 0x8a93a6, alpha: 0.2 - i * 0.04 });
  const far = Math.min(L, (y - top) / Math.max(0.2, -uy) + 1); for (let d = R + 0.32, i = 0; d < far; d += 0.27, i++) { const X = (x + ux * d) * S, Y = (y + uy * d) * S; if (i % 2) g.moveTo(X - ux * 0.13 * S, Y - uy * 0.13 * S).lineTo(X + ux * 0.13 * S, Y + uy * 0.13 * S).stroke({ width: 0.075 * S, color: 0x3c4454, cap: 'round' }); else { const l: number[] = []; for (let j = 0; j < 12; j++) { const w = (j / 12) * 6.283, e = Math.cos(w) * 0.17, h = Math.sin(w) * 0.085; l.push(X + (ux * e - uy * h) * S, Y + (uy * e + ux * h) * S); } g.poly(l).stroke({ width: 0.055 * S, color: 0x59647c }); } }
  g.circle(x * S, (y + 0.03) * S, (R + 0.05) * S).fill({ color: INK, alpha: 0.35 }); q.p(0x2a303d, -0.2, R - 0.06, 0.2, R - 0.06, 0.13, R + 0.2, -0.13, R + 0.2).o(0, R + 0.24, 0.12, 0.06, 0x59647c); g.circle(x * S, y * S, R * S).fill(0x2f3644).circle((x - 0.07) * S, (y - 0.1) * S, R * 0.86 * S).fill(0x3d4658).circle((x - 0.2) * S, (y - 0.26) * S, R * 0.58 * S).fill(0x4d5870).ellipse((x - 0.36) * S, (y - 0.45) * S, 0.2 * S, 0.11 * S).fill({ color: 0xdfe6f5, alpha: 0.5 });
  q.l(0.075, 0xffc400, -0.42, 0.18, -0.34, 0.26, -0.34, -0.22).l(0.075, 0xffc400, -0.16, 0.16, -0.08, 0.26, 0.06, 0.24, 0.1, 0.1, -0.17, -0.22, 0.12, -0.22).l(0.075, 0xffc400, 0.24, 0.25, 0.56, 0.25).l(0.075, 0xffc400, 0.4, 0.25, 0.4, -0.22); // in case anybody asks
  const on = b.ph === 0 ? (b.t % 0.36) < 0.2 : Math.sin(t * 16) > 0; q.p(0x20242e, -0.09, R + 0.36, 0.09, R + 0.36, 0.09, R + 0.42, -0.09, R + 0.42).p(on ? 0xffe08a : 0xb86a10, -0.07, R + 0.42, 0.07, R + 0.42, 0.05, R + 0.56, -0.05, R + 0.56); if (on) { const [X, Y] = [(x + n * (R + 0.5)) * S, (y - c * (R + 0.5)) * S]; for (let i = 0; i < 6; i++) g.circle(X, Y, (0.22 + i * 0.24) * S).fill({ color: 0xffa826, alpha: 0.085 }); }
}

// ---------------------------------------------------------------- everybody

/** What the hero looks like. */
export interface Star { look: Look; L: number }
export class Famous {
  private boots: { id: number; x: number; y: number; f: number; col: number; t: number }[] = []; private smell: { m: number; id: number; t: number }[] = [];
  /** Where its head's got to. */ private maw = { x: 0, y: 0, vx: 0, vy: 0, m: 0, full: 0, k: 0 }; private clock = 0;
  /** What's flying about in there, and how far it's got off the ground. */ private din = { k: 0, x0: 0, x1: 0, y0: 0, y1: 0, sort: '' }; /** The remote. */ press = 9;
  reset() { this.boots = []; this.smell = []; this.maw.k = this.din.k = 0; this.press = 9; }
  /** Something from the list has happened. */
  event(w: World, n: string, x: number, y: number, v: number, id: number, out: Outfit | null) {
    if (n === 'sniff') { const m = w.mugs.findIndex((_, i) => i === w.guards[id]?.jobId); if (m >= 0) this.smell.push({ m, id, t: 0 }); }
    if (n === 'boots') { this.boots.push({ id, x, y, f: w.hero.f, col: out?.skin.boot ?? 0x14121a, t: 0 }); if (this.boots.length > 9) this.boots.shift(); } if (n === 'gobble') { this.maw.full = 1; this.maw.m = 0; } if (n === 'shark') this.press = 0;
  }

  /** How he's standing, if it's because of one of these. */
  manner(w: World, g: Guard, r: { ph: number; v: number }, t: number, rise: number): Pose | null {
    const h = w.hero, s = Math.sin(t * 9 + g.id);
    if (g.st === 'ko' && g.cup) { const b = Math.sin(t * 1.5 + g.id) * 0.012; return pose({ hip: [-0.2, 0.13], neck: [-0.26, 0.64 + b], head: [-0.09, 0.76 + b * 1.6], nod: -0.55, hl: [0.02, 0.24], hr: [0.1, 0.32 + b], fl: [0.55, 0.01], fr: [0.66, 0.02], tl: 0.9, tr: 1.05 }); }
    if (h.bite === g.id && upright(g)) { const k = clamp(h.biteT / 0.3, 0, 1); return pose({ rot: 0.5 + k * 1.1, piv: 0.95, hip: [0, 0.9], neck: [0.03, 1.42], head: [0.09, 1.6], hl: [-0.4, 1.72 + s * 0.1], hr: [0.46, 1.7 - s * 0.1], fl: [-0.16 - s * 0.16, 0.14], fr: [0.24 + s * 0.16, 0.1] }); }
    if (h.nookG === g.id && upright(g)) { const k = clamp(h.nookT / 0.42, 0, 1); return pose({ rot: 0.25 + k * 0.75, piv: 0.5, hip: [-0.04, 0.84], neck: [0.02, 1.34], head: [0.1, 1.5], hl: [0.5, 1.5 + s * 0.08], hr: [0.6, 1.36 - s * 0.08], fl: [0.24 + s * 0.12, 0.06], fr: [0.46 - s * 0.12, 0.12] }); }
    if (g.st === 'stun') { const q = w.traps.find((o) => o.t < 0.56 && o.ids.includes(g.id)); if (!q) return null; if (q.t > 0.3) return fallPose(t * 1.7 + g.id, 9); return pose({ hip: [-0.02, 0.86], neck: [0.05, 1.37], head: [0.16, 1.51], nod: -0.5, hl: [-0.5, 1.22 + s * 0.05], hr: [0.52, 1.26 - s * 0.05], fl: [-0.34, 0.01], fr: [0.34, 0.01] }); }
    if (g.stair >= 0 && g.shy <= 0) return null;
    if (g.shy > 0 && g.st === 'search') { if (g.moving) { const p = walkPose(r.ph, 1); p.hl = [-0.12 + s * 0.09, 1.9]; p.hr = [0.3 - s * 0.09, 1.94]; p.neck = [p.neck[0] + 0.05, p.neck[1] - 0.02]; return rise ? onSlope(p, rise) : p; } return pose({ hip: [-0.1, 0.74], neck: [-0.06, 1.24], head: [0, 1.42], hl: [0.12, 1.5 + s * 0.02], hr: [0.2, 1.46 - s * 0.02], fl: [-0.2, 0], fr: [0.16, 0] }); }
    if (g.st === 'curious' && g.job === 'tea') {
      if (g.sip <= 0) { const p = g.moving ? walkPose(r.ph, 0.1) : pose(); p.neck = [p.neck[0] + 0.07, p.neck[1] + 0.01]; p.head = [p.neck[0] + 0.12, p.neck[1] + 0.19]; p.nod = 0.42; p.hr = [0.34, 1.16 + s * 0.02]; p.hl = [0.24, 1.2 - s * 0.02]; return p; } if (g.sip < 0.8) return null;
      const q = g.sip - 0.8, up = soft(q / 0.25), low = soft((q - 0.95) / 0.3), doze = soft((q - 1.15) / 0.5); return pose({ hip: [-0.03, 0.92 - doze * 0.2], neck: [lerp(0.02, -0.06, up) + low * 0.1, 1.45 - doze * 0.22], head: [lerp(0.06, -0.03, up) + low * 0.16, 1.64 - doze * 0.27], nod: 0.55 * up * (1 - low) - doze * 0.5, hr: [lerp(0.36, 0.17, up) + low * 0.1, lerp(1.3, 1.6, up) - low * 0.4 - doze * 0.2], hl: [-0.12, 0.92 - doze * 0.1], fl: [-0.16, 0], fr: [0.14, 0] });
    }
    return null;
  }
  /** And what he's got in his hand while he does it. */
  hold(g: Graphics, w: World, e: Guard, f: number, x: number, y: number, p: Pose, d: Drawn, t: number) {
    const at = (q: [number, number]): [number, number] => { const c = Math.cos(p.rot), n = Math.sin(p.rot), v = p.piv ?? 0.12; return [x + (q[0] * c - (q[1] - v) * n) * f, y - (v + q[0] * n + (q[1] - v) * c)]; }, F = f < 0 ? -1 : 1;
    if (e.cup && e.st === 'ko') { const [X, Y] = at(p.hr); mug(stood(g, X, Y + 0.12, F), 0.03, 0, 0.95); steam(g, X + 0.03 * F, Y - 0.16, t + e.id, 0.5, 0.4); return; }
    if (e.sip >= 0.8 && e.job === 'tea') { const [X, Y] = [d.hand[0] / S, d.hand[1] / S], q = e.sip - 0.8, k = soft(q / 0.25) * (1 - soft((q - 0.95) / 0.3)), a = k * 1.0, c = Math.cos(a), n = Math.sin(a); const m = new Pin(g, (u, v) => [(X + (u * c - v * n) * F) * S, (Y - (u * n + v * c)) * S]); mug(m, 0.04, -0.14, 0.95); if (k < 0.5) steam(g, X + 0.04 * F, Y - 0.16, t + e.id, 0.7, 0.45); return; }
  }

  /** On the floor, behind everybody. */
  back(g: Graphics, w: World, dt: number, t: number) {
    const none = (c: number) => c; this.clock += dt; this.press += dt;
    for (const q of w.traps) hatch(g, q, t, none);
    w.mugs.forEach((m, i) => { const q = stood(g, m.x, m.y), k = boing(m.t / 0.16), far = w.ups.includes('tea.far'); if (far) scones(q, m.pot ? 0.52 : 0.38); if (m.pot) { if (m.n > 0) { const z = stood(g, m.x - 0.05, m.y); pot(z); steam(g, m.x + 0.36, m.y - 0.38, t + i, 1, 0.75); } else pot(q); for (let n = 0; n < m.n; n++) { mug(q, -0.42 - n * 0.27, 0, 0.8); steam(g, m.x - 0.42 - n * 0.27, m.y - 0.24, t + n, 0.7, 0.4); } return; } if (m.n > 0) { q.p(0xdfe6f2, -0.2, 0.03, 0.2, 0.03, 0.13, 0, -0.13, 0); mug(q, 0, 0.02, k); steam(g, m.x, m.y - 0.34, t + i, 1); } else q.p(0xdfe6f2, -0.2, 0.03, 0.2, 0.03, 0.13, 0, -0.13, 0).o(0, 0.035, 0.07, 0.012, 0xa9774a); });
    this.boots = this.boots.filter((b) => { const e = w.guards[b.id]; return !!e && e.st === 'dead'; }); for (const b of this.boots) { b.t += dt; for (const d of [-0.17, 0.13]) stood(g, b.x + d, b.y, b.f).p(b.col, -0.075, 0, 0.17, 0, 0.17, 0.06, 0.07, 0.11, 0.065, 0.3, -0.075, 0.3).p(mix(b.col, 0xffffff, 0.22), -0.075, 0.3, 0.065, 0.3, 0.06, 0.25, -0.075, 0.25).p(0x05070e, -0.08, 0.025, 0.18, 0.025, 0.18, 0, -0.08, 0); if (b.t < 3.5) steam(g, b.x, b.y - 0.32, t, 0.8 * (1 - b.t / 3.5), 0.6); }
    this.whirl(g, w, dt, t, false); if (w.hero.nook >= 0) this.peeping(g, w, w.hero.nook, t, 1); else if (w.hero.kit.includes('peek') && w.hero.ammo.peek && ready(w.hero, 'peek') && w.hero.st === 'ground' && Math.abs(w.hero.vx) < 0.4 && !w.over) { const q = nookNear(w); if (q) this.peeping(g, w, q.i, t, 0.5); }
    for (const e of w.guards) if (e.nook >= 0) { const q = nookOf(w, e.nook); if (!q) continue; const s = e.id % 2 ? 1 : -1, X = s > 0 ? q.x1 : q.x0, k = Math.sin(t * 1.1 + e.id * 2), j = k > 0.96 ? Math.sin(t * 50) * 0.05 : 0; stood(g, X - s * 0.06, q.y1, s).l(0.15, 0x1a1d2a, -0.05, 0.16, 0.16, 0.12 + j).p(0x0e0f16, 0.13, 0.03 + j, 0.24, 0.02 + j, 0.27, 0.27 + j, 0.2, 0.31 + j, 0.17, 0.19 + j, 0.11, 0.17 + j); } // it didn't quite all go in
  }
  /** Somebody's looking out. */
  private peeping(g: Graphics, w: World, i: number, t: number, a: number) {
    const q = nookOf(w, i); if (!q) return; const h = q.y1 - q.y0, y = q.y1 - Math.min(1.32, h * 0.72), X = q.x, near = w.guards.filter((o) => upright(o) && Math.abs(o.y - q.y1) < 1).sort((p, r) => Math.abs(p.x - X) - Math.abs(r.x - X))[0], d = near ? clamp((near.x - X) / 3, -1, 1) : Math.sin(t * 0.9), shut = t % 3.1 < 0.1; g.roundRect((X - 0.2) * S, (y - 0.075) * S, 0.4 * S, 0.15 * S, 4).fill({ color: 0x05060d, alpha: 0.94 * a }); if (!shut) for (const u of [-0.085, 0.085]) g.ellipse((X + u) * S, y * S, 0.058 * S, 0.05 * S).fill({ color: 0xf2fbff, alpha: a }).circle((X + u + d * 0.024) * S, (y + 0.004) * S, 0.022 * S).fill({ color: 0x05060d, alpha: a });
  }
  /** Everything that wasn't nailed down, going round and round. `near`: this side of anybody in the way. */
  private whirl(g: Graphics, w: World, dt: number, t: number, near: boolean) {
    const q = w.haunt, d = this.din; if (!near) { if (q) { Object.assign(d, { x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, sort: w.lv.sort ?? '' }); d.k = Math.min(1, d.k + dt * 2.2); } else d.k = Math.max(0, d.k - dt * 3); } if (d.k <= 0) return;
    const l = [...(TO_HAND[d.sort] ?? TO_HAND.bank), 'book', 'plate', 'paper', 'mug', 'paper', 'shoe'], cx = (d.x0 + d.x1) / 2, W = Math.min(5.2, (d.x1 - d.x0) / 2 - 0.5), H = d.y1 - d.y0, k = soft(d.k), n = Math.round(6 + W * 1.3); for (let i = 0; i < n; i++) { const sp = 1.5 + wob(i) * 1.5, a = t * sp * (i % 3 ? 1 : -1) + i * 2.399, z = Math.sin(a); if (z > 0 !== near) continue; const hi = 0.45 + wob(i + 9) * (H - 1.15), X = cx + Math.cos(a) * W * (0.5 + wob(i + 4) * 0.5), Y = d.y1 - 0.12 - (hi + Math.sin(t * 2.3 + i) * 0.16) * k; thing(g, l[i % l.length], X, Y, t * (3 + wob(i + 2) * 5) * (i % 2 ? 1 : -1) * k, k, (0.95 + z * 0.3) * 1.15, t); }
    if (near) return; for (let i = 0; i < 3; i++) { const u = ((t * 0.13 + i / 3) % 1), X = lerp(d.x0 + 0.3, d.x1 - 0.3, u), Y = d.y0 + H * (0.35 + 0.22 * Math.sin(t * 1.7 + i * 2.1)), e = Math.sin(u * Math.PI) * k; for (let j = 0; j < 7; j++) { const m = j / 7; g.circle((X - m * 1.3) * S, (Y + Math.sin(t * 4 - j * 0.7 + i) * 0.12) * S, (0.23 - m * 0.17) * S).fill({ color: 0xa8ffe0, alpha: 0.13 * e }); } }
  }
  /** Over their heads, behind yours. */
  mid(g: Graphics, w: World, dt: number, t: number) {
    this.whirl(g, w, dt, t, true);
    for (const q of w.traps) { const soft2 = w.ups.includes('shark.veg'); if (q.t > 0.24 && q.t < 1.0) { const up = q.t < 0.55 ? soft((q.t - 0.24) / 0.3) : 1 - soft((q.t - 0.68) / 0.3), m = q.t < 0.46 ? 1 : 1 - soft((q.t - 0.46) / 0.1); shark(g, q.x + (q.t > 0.56 ? Math.sin(q.t * 60) * 0.03 : 0), q.y + 0.07, 2.15 * up, m, 1); } else if (soft2 && q.t >= 1.0 && q.t < 1.4 && q.n <= 0) shark(g, q.x, q.y + 0.07, 1.35 * Math.sin(((q.t - 1.0) / 0.4) * Math.PI), q.t < 1.12 ? 0 : 1, 1); else if (q.n > 0) { const u = Math.sin(t * 1.3) * 0.42, f = Math.cos(t * 1.3) < 0 ? -1 : 1; stood(g, q.x + u, q.y + 0.07, f).p(0x4a5e78, -0.17, 0, 0.13, 0, -0.07, 0.27).p(0x6f879f, -0.09, 0.0, 0.1, 0.0, -0.05, 0.2); } if (q.t > 0.24 && q.t < 0.9) for (let i = 0; i < 9; i++) { const u = (wob(i + 3) - 0.5) * 1.7, k = ((q.t * 3 + wob(i)) % 1); g.circle((q.x + u * (1 + k * 0.4)) * S, (q.y + 0.03 - Math.sin(k * Math.PI) * (0.25 + wob(i + 6) * 0.45)) * S, (0.06 + wob(i + 1) * 0.06) * (1 - k * 0.6) * S).fill({ color: 0xd9f4ff, alpha: 0.85 }); } }
  }
  /** Two arms, out of the furniture. */ star: Star | null = null;
  private arms(g: Graphics, w: World) {
    const h = w.hero, e = w.guards[h.nookG], q = nookOf(w, h.nook); if (!e || !q || !this.star) return; const k = clamp(h.nookT / 0.42, 0, 1), out = Math.min(1, k * 5), s = Math.sign(e.x - q.x) || 1, x0 = s > 0 ? Math.min(q.x1, e.x) : Math.max(q.x0, e.x), F = fit(this.star.look, this.star.L).skin, arm = lit(this.star.L)(this.star.look.suit[1]), hand = F.hand ?? arm; for (const v of [1.12, 1.38]) { const y0 = q.y1 - Math.min(v, (q.y1 - q.y0) * 0.86), X = lerp(x0 - s * 0.2, e.x - s * 0.02, out), Y = lerp(y0, e.y - v + 0.1 - k * 0.2, out); thick(g, x0 - s * 0.24, y0, (x0 + X) / 2, y0 + 0.16, X, Y, 0.14, 0.11, arm, 7); g.circle(X * S, Y * S, 0.08 * S).fill(hand); for (let i = 0; i < 3; i++) g.moveTo(X * S, Y * S).lineTo((X + s * 0.1) * S, (Y - 0.06 + i * 0.05) * S).stroke({ width: 4, color: hand, cap: 'round' }); }
  }

  /** Under his cape. */
  under(g: Graphics, w: World, neck: [number, number], f: number, dt: number, t: number) {
    const h = w.hero, m = this.maw, kept = !!w.k.gut, on = h.goo > 0 || h.bite >= 0 || kept; if (!on && m.k <= 0) return; if (m.k <= 0) { m.x = neck[0]; m.y = neck[1]; m.vx = m.vy = 0; m.m = m.full = 0; } m.k = clamp(m.k + (on ? dt * 4 : -dt * 3.4), 0, 1); const e = w.guards[h.bite], k = soft(m.k), early = !!e && h.biteT < 0.3, s = e ? Math.sign(e.x - neck[0]) || f : f;
    const tx = early ? lerp(neck[0] - f * 0.3, e.x - s * 0.32, Math.min(1, h.biteT / 0.12)) : neck[0] + (e ? s * 0.42 : -f * 0.34 + Math.sin(t * 1.9) * 0.1), ty = early ? lerp(neck[1] - 0.55, e.y - 1.15, Math.min(1, h.biteT / 0.12)) : neck[1] - (e ? 0.32 : 0.6 + Math.sin(t * 2.7) * 0.07), K = early ? 900 : 190; for (let i = 0; i < 3; i++) { const q = dt / 3; m.vx += ((lerp(neck[0], tx, k) - m.x) * K - m.vx * (early ? 44 : 17)) * q; m.vy += ((lerp(neck[1], ty, k) - m.y) * K - m.vy * (early ? 44 : 17)) * q; m.x += m.vx * q; m.y += m.vy * q; }
    m.m += ((early ? 1 : 0) - m.m) * (1 - Math.exp(-dt * (early ? 30 : 24))); m.full = kept ? Math.max(m.full - dt * 1.2, 0.8) : Math.max(0, m.full - dt * 1.7);
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.42 + Math.sin(t * 2.2 + i * 1.9) * 0.24, L = (0.5 + (i % 2) * 0.22) * k, X = neck[0] - f * 0.06, Y = neck[1] + 0.12, ex = X + Math.cos(a) * L * f, ey = Y + Math.sin(a) * L; thick(g, X, Y, X + Math.cos(a + 0.5) * L * 0.6 * f, Y + Math.sin(a + 0.5) * L * 0.6, ex, ey, 0.14 * k, 0.025, TAR, 6); } g.ellipse((neck[0] - f * 0.05) * S, (neck[1] + 0.1) * S, 0.25 * k * S, 0.2 * k * S).fill(TAR);
  }
  /** And over his shoulder. */
  over(g: Graphics, w: World, neck: [number, number], f: number, t: number) {
    const m = this.maw, h = w.hero, e = w.guards[h.bite]; if (m.k <= 0) return; const k = soft(m.k), X = neck[0] - f * 0.08, Y = neck[1] + 0.05, bulge = w.k.gut ? Math.sin(t * 11) * 0.05 * Math.max(0, Math.sin(t * 2.3)) : m.full > 0.4 ? Math.sin((1 - m.full) * 14) * 0.02 : 0; thick(g, X, Y, X - f * 0.3, Math.min(Y, m.y) - 0.18, m.x, m.y, 0.27 * k, 0.17 * k + m.full * 0.1, TAR, 10); thick(g, X - f * 0.05, Y - 0.06, X - f * 0.35, Math.min(Y, m.y) - 0.2, m.x - 0.02, m.y - 0.05, 0.03 * k, 0.02, SHEEN, 8);
    const go = e ? Math.sign(e.x - neck[0]) || f : f, chew = m.full > 0 && !w.k.gut && !(e && h.biteT < 0.3) ? Math.abs(Math.sin(t * 21)) * 0.22 : 0.05 + Math.max(0, Math.sin(t * 1.3)) * 0.05; if (e && h.biteT < 0.3) { const a = Math.min(1, h.biteT / 0.1), tx = lerp(m.x, e.x, a), ty = lerp(m.y, e.y - 1, a); thick(g, m.x + go * 0.1, m.y + 0.03, (m.x + tx) / 2, Math.max(m.y, ty) + 0.22, tx, ty, 0.12, 0.09, 0xe0567a, 9); for (let i = 0; i < 3; i++) g.ellipse(tx * S, (ty - 0.1 + i * 0.13) * S, 0.27 * S, 0.05 * S).stroke({ width: 5, color: 0xe0567a }); }
    beastie(g, m.x * S, m.y * S, Math.sin(t * 1.7) * 0.12 - (e ? 0 : 0.05), go, Math.max(m.m, chew), (0.72 + m.full * 0.42 + bulge) * k, t, Math.sin(t * 0.8), m.full); if (!e && Math.sin(t * 0.9) > 0.2) { const u = (t * 0.7) % 1; g.ellipse((m.x + go * 0.15) * S, (m.y + 0.14 + u * u * 0.9) * S, 3.4, 5.5).fill({ color: 0xbfe6ff, alpha: 0.8 * (1 - u) * k }); }
  }

  /** In front of everybody, you included. */
  front(g: Graphics, w: World, hero: Drawn | null, f: number, dt: number, t: number, L: number, top: number, floor: (x: number, y: number) => number) {
    const h = w.hero;
    this.arms(g, w); for (const s of this.smell) { s.t += dt; const m = w.mugs[s.m], e = w.guards[s.id]; if (!m || !e || e.job !== 'tea') { s.t = 9; continue; } const x0 = m.x, y0 = m.y - 0.6, x1 = e.x + Math.sign(m.x - e.x) * 0.3, y1 = e.y - 1.62, L = Math.max(0.5, Math.abs(x1 - x0)), k = Math.min(1, s.t / 0.35), fade = clamp((1.5 - s.t) / 0.5, 0, 1), n = 22; let on = false; for (let i = 0; i <= n * k; i++) { const u = i / n, X = lerp(x0, x1, u), Y = lerp(y0, y1, soft(u)) - Math.sin(u * Math.PI) * 0.5 + Math.sin(u * L * 3 - t * 6) * 0.09; if (on) g.lineTo(X * S, Y * S); else g.moveTo(X * S, Y * S); on = true; } g.stroke({ width: 7, color: 0xffffff, alpha: 0.42 * fade, cap: 'round', join: 'round' }); } this.smell = this.smell.filter((s) => s.t < 1.5);
    if (w.ball) iron(g, w.ball, top, t); if (this.press < 0.55 && hero && h.st !== 'dead') { const [X, Y] = [hero.hand[0] / S, hero.hand[1] / S], q = stood(g, X, Y, f), d = this.press < 0.2 ? 0 : 0.03; q.p(0x20242e, 0, -0.1, 0.12, -0.1, 0.12, 0.13, 0, 0.13).p(0xe9c476, 0.012, -0.03, 0.108, -0.03, 0.108, -0.045, 0.012, -0.045).p(this.press < 0.3 ? 0xff6a55 : 0xb3202f, 0.03, 0.13, 0.09, 0.13, 0.09, 0.155 + d, 0.03, 0.155 + d); }
  }
}
const upright = (g: Guard) => !['ko', 'dead', 'away'].includes(g.st);
/** Which bits of furniture are up in the air because nobody's holding them. */
export const possessed = (w: World): number[] => { const q = w.haunt; return !q || T.hauntTime - q.t < 0.1 ? [] : things(w.lv).filter((o) => o.k !== 'lamp' && o.x > q.x0 && o.x < q.x1 && o.y1 > q.y0 && o.y0 < q.y1).map((o) => o.i); };
