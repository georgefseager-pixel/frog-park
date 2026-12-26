import type { Graphics } from 'pixi.js';
import { clamp, lerp } from '../sim/geom';
type P2 = [number, number];
const FUR = 0xc7d0e2, PALE = 0xf0f4fb, FAR = 0x7c86a3, BACK = 0x8f9ab8, INK = 0x1a1e2c, EYE = 0xffc62e;
/** What it's doing: `run` how fast, `leap` 0 to 1 through the jump, `sit` how far down, `howl` how far back his head is. */
export interface Lope { x: number; y: number; a: number; run: number; leap: number; sit: number; howl: number }
const mid = (a: P2, b: P2, bend: number): P2 => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [(a[0] + b[0]) / 2 - (dy / m) * bend, (a[1] + b[1]) / 2 + (dx / m) * bend]; };
/** A big one. `x`, `y` is the floor under the middle of it, in metres. */
export function drawWolf(g: Graphics, q: Lope, f: number, al: number, t: number, S: number, slope = 0) {
  const s = Math.cos(q.a) * q.run, up = Math.max(0, Math.sin(q.a)) * 0.13 * q.run, pit = Math.sin(q.a + 0.5) * 0.1 * q.run, L = q.leap > 0 && q.leap < 1 ? Math.sin(q.leap * Math.PI) : 0, sit = q.sit, tilt = L > 0 ? Math.cos(q.leap * Math.PI) * 0.42 : slope, ca = Math.cos(tilt), sa = Math.sin(tilt), high = up + L * 0.55;
  // along and up from the middle of him, tipped by however he's jumping
  const P = (u: number, v: number): P2 => { const V = v - 0.62; return [(q.x + (u * ca - V * sa) * f) * S, (q.y - (0.62 + u * sa + V * ca) - high) * S]; }, F = (u: number, v: number): P2 => (L > 0 ? P(u, v) : [(q.x + u * f) * S, (q.y - v - Math.tan(slope) * u) * S]);
  const rump: P2 = [lerp(-0.5 - 0.05 * s, -0.36, sit), lerp(0.68 - pit * 0.5, 0.27, sit)], chest: P2 = [lerp(0.38 + 0.05 * s, 0.17, sit), lerp(0.66 + pit * 0.5, 0.66, sit)], h = q.howl, head: P2 = [lerp(lerp(0.8 + 0.05 * s, 0.4, sit), 0.33, h), lerp(lerp(0.98 + pit * 0.5, 1.12, sit), 1.2, h)], ang = lerp(lerp(-0.16 + pit, 0.02, sit), 1.02, h) + L * 0.25;
  const leg = (top: P2, foot: P2, bend: number, w: number, c: number) => { const k = mid(top, foot, bend), A = P(...top), B = P(...k), C = F(...foot), D = F(foot[0] + 0.09, foot[1] - 0.01); g.moveTo(...A).lineTo(...B).stroke({ width: w * 1.5 * S, color: c, alpha: al, cap: 'round' }).moveTo(...B).lineTo(...C).lineTo(...D).stroke({ width: w * S, color: c, alpha: al, cap: 'round', join: 'round' }); };
  const legs = (o: number, c: number) => {
    const S1 = Math.cos(q.a - o * 0.55) * q.run, l1 = Math.max(0, Math.sin(q.a - o * 0.55)) * 0.26 * q.run, l2 = Math.max(0, -Math.sin(q.a - o * 0.55 + 0.6)) * 0.22 * q.run;
    if (L > 0) { leg([rump[0] + 0.06, rump[1] - 0.05], [rump[0] - 0.5 + o * 0.1, 0.32 - o * 0.05], 0.12, 0.085, c); leg([chest[0], chest[1] - 0.12], [chest[0] + 0.6 - o * 0.1, 0.72 + o * 0.12], -0.06, 0.08, c); return; }
    const back: P2 = [lerp(rump[0] + 0.04 - 0.52 * S1 - o * 0.09 * (1 - q.run), -0.02 - o * 0.06, sit), lerp(l2 + 0.03, 0.03, sit)], front: P2 = [lerp(chest[0] + 0.06 + 0.52 * S1 + o * 0.1 * (1 - q.run), 0.24 - o * 0.09, sit), lerp(l1 + 0.03, 0.03, sit)];
    leg([rump[0] + 0.06, rump[1] - 0.04], back, lerp(0.13, 0.16, sit), 0.085, c); leg([chest[0], chest[1] - 0.12], front, lerp(-0.05, 0.01, sit), 0.08, c);
  };
  legs(1, FAR);
  // the tail
  { const w = Math.sin(t * 9) * 0.03 + s * 0.05, a = P(rump[0] - 0.06, rump[1] + 0.08), b = P(...[lerp(rump[0] - 0.36, -0.62, sit), lerp(rump[1] + 0.12 + w, 0.13, sit)] as P2), c = P(...[lerp(rump[0] - 0.66, -0.86, sit), lerp(rump[1] + 0.02 + w * 3, 0.07 + w, sit)] as P2); g.moveTo(...a).quadraticCurveTo(...b, ...c).stroke({ width: 0.17 * S, color: BACK, alpha: al, cap: 'round' }); const e = P(...[lerp(rump[0] - 0.7, -0.9, sit), lerp(rump[1] + 0.01 + w * 3, 0.065 + w, sit)] as P2); g.circle(...e, 0.075 * S).fill({ color: PALE, alpha: al }); }
  // the barrel of him: deep in front, nothing behind
  const ux = chest[0] - rump[0], uy = chest[1] - rump[1], m = Math.hypot(ux, uy) || 1, nx = -uy / m, ny = ux / m, B = (k: number, o: number): P2 => P(rump[0] + ux * k + nx * o, rump[1] + uy * k + ny * o), arch = 0.05 * Math.max(0, -s);
  g.poly([B(-0.22, 0.02), B(-0.08, 0.17), B(0.35, 0.17 + arch), B(0.8, 0.23), B(1.12, 0.2), B(1.24, 0), B(1.12, -0.24), B(0.8, -0.25), B(0.42, -0.1), B(0.05, -0.17), B(-0.18, -0.12)].flat()).fill({ color: FUR, alpha: al });
  g.poly([B(-0.22, 0.02), B(-0.08, 0.17), B(0.35, 0.17 + arch), B(0.8, 0.23), B(0.7, 0.08), B(0.35, 0.05 + arch), B(-0.05, 0.05)].flat()).fill({ color: BACK, alpha: al });
  legs(0, FUR);
  // the ruff, the head, the ears
  const c = Math.cos(ang), n = Math.sin(ang), H = (u: number, v: number): P2 => P(head[0] + u * c - v * n, head[1] + u * n + v * c), N = B(1.0, 0.24), N2 = B(1.2, -0.16), N3 = B(0.62, 0.22);
  g.poly([...N3, ...H(-0.24, 0.16), ...H(-0.1, 0.17), ...H(0.02, -0.13), ...N2, ...B(1.05, -0.26)]).fill({ color: PALE, alpha: al }); g.poly([...N3, ...H(-0.3, 0.1), ...H(-0.2, 0.19), ...H(-0.06, 0.16), ...H(-0.12, -0.02), ...N]).fill({ color: BACK, alpha: al });
  const open = L > 0 ? 0.16 : h > 0.4 ? 0.09 : 0.03 + 0.03 * q.run;
  g.poly([...H(-0.13, 0.09), ...H(-0.17, 0.3), ...H(-0.02, 0.14)]).fill({ color: FAR, alpha: al });
  g.poly([...H(0.02, -0.07), ...H(0.3, -0.06 - open), ...H(0.31, -0.03 - open), ...H(0.12, 0.01)]).fill({ color: PALE, alpha: al }); if (open > 0.05) g.poly([...H(0.1, 0), ...H(0.33, 0.01), ...H(0.28, -0.03 - open), ...H(0.12, -0.05)]).fill({ color: 0x7d1a26, alpha: al });
  g.poly([...H(-0.16, 0.05), ...H(-0.08, 0.15), ...H(0.08, 0.14), ...H(0.17, 0.07), ...H(0.37, 0.045), ...H(0.38, -0.01), ...H(0.12, -0.03), ...H(-0.06, -0.12)]).fill({ color: FUR, alpha: al }); g.poly([...H(0.12, 0.02), ...H(0.37, 0.01), ...H(0.38, -0.01), ...H(0.12, -0.03)]).fill({ color: PALE, alpha: al });
  if (L > 0 || h < 0.2) for (const u of [0.32, 0.25, 0.18]) g.poly([...H(u, -0.005), ...H(u + 0.022, -0.055), ...H(u + 0.04, -0.005)]).fill({ color: 0xffffff, alpha: al });
  g.poly([...H(-0.06, 0.1), ...H(-0.05, 0.33), ...H(0.07, 0.13)]).fill({ color: FUR, alpha: al }).poly([...H(-0.03, 0.12), ...H(-0.035, 0.26), ...H(0.04, 0.13)]).fill({ color: INK, alpha: al * 0.55 });
  g.circle(...H(0.37, 0.03), 0.028 * S).fill({ color: INK, alpha: al }); if (h > 0.5) g.moveTo(...H(0.07, 0.075)).lineTo(...H(0.14, 0.055)).stroke({ width: 0.02 * S, color: INK, alpha: al, cap: 'round' }); else g.poly([...H(0.06, 0.055), ...H(0.12, 0.1), ...H(0.16, 0.055)]).fill({ color: EYE, alpha: al }).circle(...H(0.12, 0.068), 0.012 * S).fill({ color: INK, alpha: al });
  return H(0.42, 0);
}
/** Eased from one thing to the next. `far` is how much further he's got to go, and `done` how long since he got there. */
export function lope(b: Lope, x: number, y: number, dt: number, far: number, done: number) {
  const e = (k: number) => 1 - Math.exp(-dt * k), was = b.x; b.x = Math.abs(b.x - x) > 1.5 ? x : lerp(b.x, x, e(34)); b.y = y; const on = done < 0; b.a += Math.abs(b.x - was) * 2.5; b.run = lerp(b.run, on ? 1 : 0, e(on ? 20 : 12)); b.leap = on ? clamp(1 - far / 2.4, 0, 0.72) : b.leap > 0 ? (b.leap += dt * 2.6) >= 1 ? 0 : b.leap : 0;
  b.sit = lerp(b.sit, !on && done > 0.28 ? 1 : 0, e(12)); b.howl = lerp(b.howl, !on && done > 0.5 && done < 1.45 ? 1 : 0, e(11));
}
