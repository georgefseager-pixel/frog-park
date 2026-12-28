import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
/** Anything on four legs, from the skeleton out: where its feet are, then what's between them and the rest of it. */
export type P2 = [number, number];
export const shade = (a: number, b: number, k: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s; return f(16) | f(8) | f(0); };
/** Round every corner of it. */
export const blob = (g: Graphics, l: P2[], color: number, alpha = 1) => { const m = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.moveTo(...m(l[l.length - 1], l[0])); l.forEach((p, i) => g.quadraticCurveTo(...p, ...m(p, l[(i + 1) % l.length]))); g.closePath().fill({ color, alpha }); };
/** Thick at one end and thin at the other. */
export const limb = (g: Graphics, a: P2, b: P2, ra: number, rb: number, color: number, alpha = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m; g.poly([a[0] + nx * ra, a[1] + ny * ra, b[0] + nx * rb, b[1] + ny * rb, b[0] - nx * rb, b[1] - ny * rb, a[0] - nx * ra, a[1] - ny * ra]).fill({ color, alpha }).circle(...a, ra).fill({ color, alpha }).circle(...b, rb).fill({ color, alpha }); };
/** What sort of thing it is, in metres: half its length, how high its hips and shoulders are, how deep it is at each end, how thick its legs are at each end, and its colours. */
export interface Build { L: number; hip: number; sh: number; deep: number; waist: number; top: number; leg: number; ankle: number; hoof: number; coat: number; far: number; pale: number; lit: number; /** How far it steps, walking and running, and how far off the ground its heel is. */ step: number; gal: number; hock: number; /** Its neck, when it's standing about. */ neck: P2; thick: [number, number]; size?: number }
/** What it's doing with itself, eased from one thing to the next. */
export interface Look { x: number; y: number; f: number; ph: number; go: number; run: number; lie: number; sit: number; low: number; air: number; tilt: number; nx: number; ny: number; ha: number; jaw: number; shake: number; seen: number; vx: number }
export const look1 = (x: number, y: number, f: number): Look => ({ x, y, f, ph: x * 3, go: 0, run: 0, lie: 0, sit: 0, low: 0, air: 0, tilt: 0, nx: 0, ny: 0, ha: 0, jaw: 0, shake: 0, seen: 0, vx: 0 });
/** Move it there, and work out how fast its legs have to go. */
export function pace(v: Look, K: Build, x: number, y: number, f: number, dt: number) {
  const e = (k: number) => 1 - Math.exp(-dt * k), was = v.x; v.x = Math.abs(x - v.x) > 1.5 ? x : lerp(v.x, x, e(34)); v.y = Math.abs(y - v.y) > 1.5 ? y : lerp(v.y, y, e(34)); v.f = lerp(v.f, f, e(13)); const dx = v.x - was, sp = dt > 0 ? Math.abs(dx) / dt : 0; v.vx = lerp(v.vx, sp, e(12)); v.go = lerp(v.go, sp > 0.25 ? 1 : 0, e(10)); v.run = lerp(v.run, clamp((sp - 2.6) / 2.4, 0, 1), e(10)); v.ph += dx * f * (Math.PI / 2) * lerp(1 / K.step, 0.62 / K.gal, v.run);
}
const ik = (a: P2, b: P2, l1: number, l2: number, bend: number): P2 => { const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 0.001, d = clamp(D, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.002), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), u = dx / D, w = dy / D; return [a[0] + u * k - w * h * bend, a[1] + w * k + u * h * bend]; };
export interface Drawn4 { /** Along it and up from the floor, wherever it's tipped. */ P: (u: number, v: number) => P2; /** Out from the back of its head along its nose. */ H: (u: number, n: number) => P2; /** Its back, from one end to the other, and how far down its side. */ B: (k: number, down: number) => P2; S: number; rump: P2; chest: P2 }
/** Draws it, less its head. `mid`: anything on its side, before the near legs go on; `tail` and `neck` for the bits that differ. */
export function quad(g: Graphics, K: Build, v: Look, S0: number, o: { tail?: (d: Drawn4) => void; mid?: (d: Drawn4) => void; ruff?: (d: Drawn4) => void; al?: number }): Drawn4 {
  const S = S0 * (K.size ?? 1), al = o.al ?? 1, sq = Math.abs(v.f) < 0.22 ? 0.22 * (Math.sign(v.f) || 1) : v.f, c = Math.cos(v.ph), n = Math.sin(v.ph), air = v.air, run = v.run * (1 - air), flat = 1 - Math.max(v.lie, v.sit), L = K.L * (1 - 0.13 * run * c + 0.1 * air), down = v.low * K.hip * 0.3;
  const hip = lerp(lerp(K.hip - down, K.waist * 0.72, v.lie), K.waist * 0.95, v.sit) + (Math.abs(n) * 0.05 * v.go * (1 - run) * 0.4 + run * (0.06 + 0.05 * n)) * flat, sh = lerp(lerp(K.sh - down * 1.15, K.deep * 0.72, v.lie), K.sh * 0.98, v.sit) + (Math.abs(c) * 0.02 * v.go * (1 - run) + run * (0.06 - 0.06 * n)) * flat, mid = (hip + sh) / 2;
  const ca = Math.cos(v.tilt), sa = Math.sin(v.tilt), X = v.x * S0, Y = v.y * S0, P = (u: number, w: number): P2 => { const W = w - mid; return [X + (u * ca - W * sa) * sq * S, Y - (mid + u * sa + W * ca) * S]; };
  const rump: P2 = [-L, hip], chest: P2 = [L * lerp(1, 0.72, v.sit), sh], arch = 0.09 * run * Math.max(0, c) * (K.hip + 0.2);
  // the legs: where each foot is, then back up to the body
  const leg = (hind: boolean, near: boolean) => {
    const w = v.go * (1 - run), off = hind ? (near ? 0 : lerp(Math.PI, 0.75, v.run)) : near ? lerp(1.5, 3.05, v.run) : lerp(4.64, 3.8, v.run), s = v.ph + off, A = (w * K.step + run * K.gal) * 1, side = near ? 0.05 : -0.06, col = near ? K.coat : K.far, r = K.leg, a = K.ankle;
    let foot: P2 = [(hind ? -L + 0.02 : L + 0.03) + Math.cos(s) * A + side * (1 - v.go), Math.max(0, -Math.sin(s)) * (w * 0.13 + run * 0.3) * K.hip];
    if (v.low > 0) foot[0] += v.low * (hind ? -0.12 : 0.16) * K.hip; const lie: P2 = hind ? [-L + 0.42 * K.hip + side, 0] : [L + 0.44 * K.sh + side * 2, 0], sit: P2 = hind ? [-L + 0.34 * K.hip + side, 0] : [L * 0.86 + side * 2, 0], leap: P2 = hind ? [-L - 0.52 * K.hip + side, hip - 0.62 * K.hip] : [L + 0.6 * K.sh - side, sh - 0.22 * K.sh];
    foot = [lerp(lerp(lerp(foot[0], lie[0], v.lie), sit[0], v.sit), leap[0], air), lerp(lerp(lerp(foot[1], lie[1], v.lie), sit[1], v.sit), leap[1], air)];
    const root: P2 = hind ? [rump[0] + 0.03, rump[1] - 0.02] : [chest[0], chest[1] - K.deep * 0.28], f: P2 = [foot[0], foot[1] + a * 0.8], G = (q: P2): P2 => P(q[0], q[1]);
    if (hind) { const D = K.hip - K.hock, up = Math.max(0, 1 - Math.max(v.lie, v.sit)), hk: P2 = [f[0] - 0.13 * K.hip * (0.4 + up * 0.6) - air * 0.06, f[1] + K.hock * lerp(0.3, 1, up) * (1 - air * 0.4)], kn = ik(root, hk, D * 0.56, D * 0.58, -1); kn[1] = Math.max(kn[1], r * 0.9); limb(g, G(root), G(kn), r * 1.35 * S, r * 0.85 * S, col, al); limb(g, G(kn), G(hk), r * 0.8 * S, a * 1.05 * S, col, al); limb(g, G(hk), G(f), a * 1.02 * S, a * 0.95 * S, col, al); }
    else { const D = K.sh - K.deep * 0.28 - a * 0.8, el = ik(root, f, D * 0.51, D * 0.515, 1); el[1] = Math.max(el[1], r * 0.75); limb(g, G(root), G(el), r * 1.1 * S, r * 0.76 * S, col, al); limb(g, G(el), G(f), r * 0.72 * S, a * S, col, al); }
    if (K.hoof) g.poly([...G([f[0] - a * 1.1, 0 + foot[1]]), ...G([f[0] + a * 1.5, foot[1]]), ...G([f[0] + a * 1.05, foot[1] + a * 1.6]), ...G([f[0] - a * 0.9, foot[1] + a * 1.6])]).fill({ color: K.hoof, alpha: al }); else limb(g, G([f[0] - a * 0.1, f[1] - a * 0.05]), G([f[0] + a * 1.35, f[1] - a * 0.22]), a * 1.02 * S, a * 0.8 * S, col, al);
  };
  const ux = chest[0] - rump[0], uy = chest[1] - rump[1], m = Math.hypot(ux, uy) || 1, B = (k: number, d: number): P2 => { const hump = Math.sin(clamp(k, 0, 1) * Math.PI) * arch, x = rump[0] + ux * k + (uy / m) * d, y = rump[1] + uy * k - (ux / m) * d + hump; return P(x, y); };
  const hx = chest[0] + v.nx, hy = chest[1] + v.ny, hc = Math.cos(v.ha + v.tilt * 0.4), hs = Math.sin(v.ha + v.tilt * 0.4), J = v.shake, H = (u: number, q: number): P2 => P(hx + J * 0.09 + u * hc - q * hs, hy + u * hs + q * hc), d: Drawn4 = { P, H, B, S, rump, chest };
  leg(false, false); leg(true, false); o.tail?.(d);
  const T = K.top, W = K.waist, C = K.deep; blob(g, [B(-0.2, -T * 0.1), B(-0.13, -T * 1.05), B(0.12, -T * 1.12), B(0.5, -T * 0.86), B(0.85, -T * 1.2), B(1.08, -T * 1.05), B(1.27, -T * 0.1), B(1.24, C * 0.62), B(0.98, C * 1.02), B(0.6, C * 0.86), B(0.26, W * 0.86), B(-0.08, W * 0.8), B(-0.22, W * 0.4)], K.coat, al);
  blob(g, [B(1.18, C * 0.5), B(1.0, C * 0.98), B(0.6, C * 0.84), B(0.24, W * 0.83), B(0.1, W * 0.7), B(0.55, C * 0.62), B(0.95, C * 0.62)], K.pale, al * 0.8);
  blob(g, [B(-0.13, -T * 0.98), B(0.12, -T * 1.08), B(0.5, -T * 0.82), B(0.85, -T * 1.14), B(1.04, -T * 0.98), B(0.85, -T * 0.72), B(0.5, -T * 0.42), B(0.12, -T * 0.7)], K.lit, al * 0.75);
  o.mid?.(d); leg(true, true); leg(false, true); limb(g, B(0.98, -T * 0.35), H(-0.04, -0.02), K.thick[0] * S, K.thick[1] * S, K.coat, al); o.ruff?.(d); return d;
}
