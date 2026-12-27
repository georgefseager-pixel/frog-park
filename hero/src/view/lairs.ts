import type { Graphics } from 'pixi.js';
import { chief, foe } from '../sim/foe';
import { abed, bob, tucked, humming, shone, striking, SWAPS, WARN, type Bomb } from '../sim/lair';
import { roomAt, type World } from '../sim/sim';
import type { Lent } from './pairs';
import { looksOf } from './people';
import { S } from './scale';
/** What the villains have done to the place, drawn. The rules are in the sim. */
const GOLD = 0xffd34d, INK = 0x14161f, STEEL = 0xaab4c8, WHITE = 0xf4f1e8, RED = 0xe8323f, GAS = [0xff9ad8, 0xffc4ea, 0xd87ad0], HUES = [0xe8323f, 0x2a7ae0, 0xffc21a, 0x2fae5a];
const rnd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
export const LAIRS = new Set(['sprung', 'freed', 'chime', 'copied', 'squeal', 'jolt', 'juggle', 'kick', 'pop', 'giggle', 'winch', 'harpoon', 'ping', 'hooked', 'spotlit', 'shimmer', 'fizzle']);
export class Lairs {
  private snapped = new Map<number, number>(); private ring = 9; private printed = 9; private lurch = { t: 9, f: 1 }; private ha: { x: number; y: number; t: number; n: number }[] = []; private yank = 9;
  reset() { this.snapped.clear(); this.ring = this.printed = this.lurch.t = this.yank = 9; this.ha = []; }
  event(w: World, n: string, x: number, y: number, v: number, o: Lent) {
    switch (n) {
      case 'sprung': { const i = (w.lv.lair?.traps ?? []).findIndex((q) => Math.abs(q.x - x) < 0.1 && Math.abs(q.y - y - 0.1) < 0.1); this.snapped.set(i, 0); o.bits('spark', 9, x, y, 0, -2.4, 3.4, 0.045, 0.4); o.shake(0, 0.05); break; }
      case 'freed': o.bits('dust', 5, x, y, 0, -1, 1.6, 0.1, 0.4); break;
      case 'chime': this.ring = 0; o.ring(x, y + 1, 12); if (!v) o.shake(0, 0.04); break;
      case 'copied': this.printed = 0; o.flash(x, y, 7, 0xaef0ff); break;
      case 'squeal': o.shake(-v * 0.04, 0.02); break;
      case 'jolt': this.lurch = { t: 0, f: v }; o.shake(v * 0.34, 0.06); o.rock(v * 0.02); break;
      case 'juggle': o.bits('spark', 3, x, y, v * 2, -2, 1.5, 0.04, 0.3); break;
      case 'kick': o.star(x, y, 0.7, GOLD); o.bits('dust', 6, x, y + 0.3, v * 4, -1.4, 2, 0.12, 0.4); o.shake(v * 0.07, 0); break;
      case 'pop': o.star(x, y, 0.6, 0xff8ac0); o.bits('wood', 6, x, y, 0, -1.6, 3.4, 0.06, 0.6); break;
      case 'giggle': this.ha.push({ x, y, t: 0, n: w.tick }); break;
      case 'harpoon': this.yank = 0; o.pow(x, y, 0.8, v > 0 ? 0 : Math.PI); o.bits('dust', 8, x, y, v * 6, -0.6, 2, 0.14, 0.5); break;
      case 'ping': o.bits('spark', 10, x, y, 0, -2, 4, 0.05, 0.4); o.star(x, y, 0.45, WHITE); break;
      case 'hooked': o.star(x, y, 0.9, RED); o.shake(-v * 0.16, 0.02); break;
      case 'spotlit': o.flash(x, y, 5, 0xfff6c8); break;
      case 'fizzle': o.bits('spark', 6, x, y, 0, -1, 2, 0.04, 0.4); break;
    }
  }
  /** Behind everybody. */
  back(g: Graphics, w: World, dt: number, t: number) {
    const L = w.lv.lair, v = foe(w); if (!v || !L) return; this.ring += dt; this.printed += dt; this.lurch.t += dt; this.yank += dt; for (const [k, a] of this.snapped) this.snapped.set(k, a + dt);
    if (L.clock) this.clock(g, w, L.clock, t); if (L.lamp) this.lamp(g, w, L.lamp, t); if (v === 'surgeon') this.beds(g, w, t);
    (L.balloons ?? []).forEach((q, i) => { if (w.v.used.includes(i)) return; const sw = Math.sin(t * 1.3 + i * 1.9) * 0.07, X = (q.x + sw) * S, Y = (q.y + Math.sin(t * 1.7 + i) * 0.04) * S, c = HUES[i % 4], f = this.under(w, q.x, q.y); g.moveTo(X, Y + 0.3 * S).bezierCurveTo(X + sw * 60, Y + 0.7 * S, q.x * S - sw * 50, (q.y + f) * 0.5 * S, q.x * S, (f - 0.08) * S).stroke({ width: 1.3, color: 0xdfe6f2, alpha: 0.7 }); g.rect((q.x - 0.08) * S, (f - 0.12) * S, 0.16 * S, 0.12 * S).fill(0x5a6274);
      g.ellipse(X, Y, 0.235 * S, 0.285 * S).fill(c).poly([X, Y + 0.27 * S, X - 0.05 * S, Y + 0.34 * S, X + 0.05 * S, Y + 0.34 * S]).fill(c).ellipse(X - 0.08 * S, Y - 0.11 * S, 0.05 * S, 0.075 * S).fill({ color: 0xffffff, alpha: 0.6 }); for (const s of [-1, 1]) g.circle(X + s * 0.07 * S, Y - 0.02 * S, 0.02 * S).fill(INK); g.moveTo(X - 0.09 * S, Y + 0.08 * S).quadraticCurveTo(X, Y + 0.17 * S, X + 0.09 * S, Y + 0.08 * S).stroke({ width: 2, color: INK }); });
    if (L.copier) { const q = L.copier, on = humming(w), k = this.printed; if (on) { const next = (w.v.clock % 18) / 18; g.rect((q.x - 0.36) * S, (q.y - 1.08) * S, 0.72 * S * next, 0.035 * S).fill({ color: 0x9ff4ff, alpha: 0.9 }); if (next > 0.9) g.rect((q.x - 0.42 + ((t * 1.6) % 1) * 0.76) * S, (q.y - 1.03) * S, 0.08 * S, 0.06 * S).fill({ color: 0xffffff, alpha: 0.9 }); } if (k < 0.9) for (let i = 0; i < 6; i++) { const a = k + i * 0.05, X = q.x + (rnd(i) - 0.5) * 2.6 * k, Y = q.y - 1.1 - Math.sin(Math.min(1, a) * Math.PI) * (0.7 + rnd(i + 5) * 0.5); g.poly([(X - 0.09) * S, Y * S, (X + 0.08) * S, (Y - 0.05) * S, (X + 0.1) * S, (Y + 0.07) * S, (X - 0.07) * S, (Y + 0.11) * S]).fill({ color: 0xf6f8ff, alpha: 1 - k }); } }
  }
  private under(w: World, x: number, y: number) { let b = 999; for (const s of w.lv.spans) if (x > s.x0 - 0.2 && x < s.x1 + 0.2 && s.y > y && s.y < b) b = s.y; return b > 900 ? y + 2 : b; }
  /** Behind the pendulum: a face as big as a wall, going round. */
  private clock(g: Graphics, w: World, c: { x: number; y: number; len: number; wide: number }, t: number) {
    const r = Math.min(1.5, c.len * 0.27), X = c.x * S, Y = (c.y + r + 0.12) * S, R = r * S, on = striking(w), hit = Math.exp(-this.ring * 3); g.circle(X, Y, R * 1.12).fill(0x5a3a1c).circle(X, Y, R).fill(on ? 0xfff0c0 : 0xe6d8b4).circle(X, Y, R * 0.94).stroke({ width: 2, color: 0x8a5a2a });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, s = Math.sin(a), k = -Math.cos(a), q = i % 3 ? 0.84 : 0.76; g.moveTo(X + s * R * q, Y + k * R * q).lineTo(X + s * R * 0.91, Y + k * R * 0.91).stroke({ width: i % 3 ? 2 : 4, color: 0x2a1c12 }); }
    const m = (w.v.clock / 30) * Math.PI * 2, hr = m / 12 + 5.6; for (const [a, l, wd] of [[hr, 0.5, 5], [m, 0.78, 3]]) g.moveTo(X, Y).lineTo(X + Math.sin(a) * R * l, Y - Math.cos(a) * R * l).stroke({ width: wd, color: 0x2a1c12, cap: 'round' }); g.circle(X, Y, 5).fill(0xb9843c);
    for (const s of [-1, 1]) { const bx = X + s * R * 1.42, sw = hit * Math.sin(t * 30) * 0.12 * S; g.poly([bx - 0.2 * S + sw, Y + 0.24 * S, bx - 0.11 * S + sw * 0.4, Y - 0.12 * S, bx + 0.11 * S + sw * 0.4, Y - 0.12 * S, bx + 0.2 * S + sw, Y + 0.24 * S]).fill(0xc9943c).circle(bx + sw * 1.6, Y + 0.26 * S, 0.05 * S).fill(0x7a5218); }
  }
  /** Down through the middle of all of it. */
  private lamp(g: Graphics, w: World, l: { x: number; y: number }, t: number) {
    const G = chief(w), up = !!G && G.st !== 'ko' && G.st !== 'dead', s = shone(w), dx = s - l.x, dy = 0.6 - l.y, m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, hot = w.v.lit > 0, f = this.under(w, l.x, l.y);
    g.poly([(l.x - 0.26) * S, f * S, (l.x - 0.05) * S, (l.y + 0.1) * S, (l.x + 0.05) * S, (l.y + 0.1) * S, (l.x + 0.26) * S, f * S]).fill(0x39424f); for (let i = 1; i < 4; i++) { const k = i / 4, y = f + (l.y + 0.1 - f) * k, r = 0.26 * (1 - k) + 0.05 * k; g.moveTo((l.x - r) * S, y * S).lineTo((l.x + r) * S, y * S).stroke({ width: 2, color: 0x20262f }); }
    if (up) { const a = hot ? 0.24 + Math.sin(t * 18) * 0.03 : 0.13, c = hot ? 0xffd0b0 : 0xfff4c4, e = m; for (const [k, q] of [[1, a], [0.55, a * 0.7]]) g.poly([(l.x - uy * 0.24) * S, (l.y + ux * 0.24) * S, (l.x + ux * e - uy * (0.5 + e * 0.055) * k) * S, (l.y + uy * e + ux * (0.5 + e * 0.055) * k) * S, (l.x + ux * e + uy * (0.5 + e * 0.055) * k) * S, (l.y + uy * e - ux * (0.5 + e * 0.055) * k) * S, (l.x + uy * 0.24) * S, (l.y - ux * 0.24) * S]).fill({ color: c, alpha: q }); }
    g.poly([[-0.3, -0.2], [0.18, -0.27], [0.18, 0.27], [-0.3, 0.2]].flatMap(([a, b]) => [(l.x + ux * a - uy * b) * S, (l.y + uy * a + ux * b) * S])).fill(0x505b6c); g.circle((l.x + ux * 0.18) * S, (l.y + uy * 0.18) * S, 0.2 * S).fill(up ? (hot ? 0xffb08a : 0xfff8d8) : 0x6a7280);
  }
  private beds(g: Graphics, w: World, t: number) {
    w.lv.guards.forEach((d, i) => { if (d.off !== 'bed') return; const X = (a: number) => (d.x + a) * S, Y = (b: number) => (d.y - b) * S, room = roomAt(w.lv, d.x, d.y - 0.8), on = room < 0 || w.lights[room]; { const e = w.guards[i], full = tucked(w, e), [tone, hair] = looksOf(i);
      for (const a of [-1.02, 0.98]) g.rect(X(a) - 2, Y(0.44), 4, 0.36 * S).fill(0x8a96a8).circle(X(a), Y(0.05), 0.055 * S).fill(0x2a3240); g.rect(X(-1.12), Y(0.47), 2.2 * S, 0.06 * S).fill(0x8a96a8).roundRect(X(-1.1), Y(0.64), 2.16 * S, 0.18 * S, 5).fill(0xeef6f5); g.rect(X(-1.17), Y(1.02), 5, 0.72 * S).fill(0x8a96a8).rect(X(1.08), Y(0.82), 5, 0.52 * S).fill(0x8a96a8); g.roundRect(X(-1.04), Y(0.77), 0.46 * S, 0.15 * S, 6).fill(0xffffff);
      if (full) { const b = Math.sin(t * 1.5 + i) * 0.018; g.ellipse(X(-0.72), Y(0.86), 0.15 * S, 0.125 * S).fill(tone); g.poly([X(-0.87), Y(0.84), X(-0.85), Y(0.97), X(-0.74), Y(1.0), X(-0.68), Y(0.95), X(-0.8), Y(0.9)]).fill(hair); g.moveTo(X(-0.69), Y(0.88)).lineTo(X(-0.63), Y(0.88)).stroke({ width: 2, color: INK }); g.poly([X(-0.5), Y(0.62), X(-0.5), Y(0.86 + b), X(-0.3), Y(0.93 + b), X(0.2), Y(0.87 + b), X(0.72), Y(0.85), X(0.86), Y(0.94), X(0.98), Y(0.88), X(1.03), Y(0.62), X(1.03), Y(0.5), X(-0.5), Y(0.5)]).fill(0x5fb8ac).poly([X(-0.54), Y(0.6), X(-0.54), Y(0.87 + b), X(-0.36), Y(0.925 + b), X(-0.36), Y(0.58)]).fill(0xf6fbfa); if (i % 2) g.moveTo(X(0.5), Y(0.02)).lineTo(X(0.72), Y(0.9)).stroke({ width: 5, color: 0x8a5a34, cap: 'round' }); }
      else g.poly([X(-0.1), Y(0.62), X(0.1), Y(0.72), X(0.5), Y(0.68), X(1.03), Y(0.66), X(1.05), Y(0.3), X(0.6), Y(0.36), X(0.2), Y(0.46)]).fill(0x5fb8ac); }
      g.moveTo(X(-1.55), Y(0)).lineTo(X(-1.55), Y(1.55)).lineTo(X(-1.35), Y(1.55)).stroke({ width: 3, color: 0x8a96a8 }); g.roundRect(X(-1.43), Y(1.52), 0.17 * S, 0.3 * S, 4).fill(0xbff0e8); const beat = abed(w, w.guards[i]), p = (t * 0.8) % 1; g.rect(X(1.3), Y(1.35), 0.46 * S, 0.34 * S).fill(0x24303c); g.rect(X(1.51), Y(1.0), 3, S).fill(0x8a96a8); if (on) { const q: number[] = []; for (let k = 0; k <= 12; k++) { const u = k / 12, h = beat ? (Math.abs(u - p) < 0.09 ? 0.1 : 0) : 0; q.push(X(1.33 + u * 0.4), Y(1.17 + h * (k % 2 ? 1 : -0.6))); } g.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) g.lineTo(q[k], q[k + 1]); g.stroke({ width: 1.8, color: beat ? 0x6affb0 : 0xff6a6a }); } });
  }
  /** In front of everybody. */
  front(g: Graphics, w: World, dt: number, t: number) {
    const L = w.lv.lair, v = foe(w), h = w.hero, G = chief(w); if (!v || !L) return;
    (L.traps ?? []).forEach((q, i) => { const shut = w.v.used.includes(i), a = this.snapped.get(i) ?? 9, k = shut ? Math.min(1, a * 14) : 0, on = !shut || w.v.held <= 0 || Math.hypot(h.x - q.x, h.y - q.y) > 0.5 ? 1 : 1, X = q.x * S, Y = q.y * S, glint = shut ? 0 : Math.max(0, Math.sin(t * 2.3 + i * 1.7) - 0.82) * 5; g.rect(X - 0.4 * S, Y - 0.05 * S, 0.8 * S, 0.05 * S).fill({ color: 0x3a4252, alpha: on }); g.circle(X, Y - 0.06 * S, 0.07 * S).fill(0x6a7488);
      for (const s of [-1, 1]) { const A = Math.PI * (0.06 + 0.42 * k), ex = X + s * Math.cos(A) * 0.4 * S, ey = Y - 0.04 * S - Math.sin(A) * 0.4 * S; g.moveTo(X + s * 0.05 * S * k, Y - 0.04 * S).lineTo(ex, ey).stroke({ width: 4, color: STEEL, cap: 'round' }); for (let j = 1; j < 5; j++) { const u = j / 5, x = X + (ex - X) * u, y = Y - 0.04 * S + (ey - Y + 0.04 * S) * u, nx = -Math.sin(A) * s * (k > 0.5 ? 1 : 0.2), ny = -Math.cos(A) * (k > 0.5 ? 0.2 : 1); g.poly([x - 3, y, x + 3, y, x + nx * 8, y + ny * 8]).fill(0xd8dfec); } }
      if (glint) g.star(X + 0.3 * S, Y - 0.1 * S, 4, 10 * Math.min(1, glint), 2.5).fill({ color: 0xffffff, alpha: 0.9 }); });
    if (L.clock) { const c = L.clock, b = bob(w)!, X = b.x * S, Y = b.y * S, cx = c.x * S, cy = c.y * S, a = Math.atan2(Y - cy, X - cx) - Math.PI / 2, p = (u: number, q: number): number[] => [X + Math.cos(a) * u * S - Math.sin(a) * q * S, Y + Math.sin(a) * u * S + Math.cos(a) * q * S]; const fast = Math.min(1, Math.abs(b.vx) / 7); if (fast > 0.3) for (let i = 1; i < 5; i++) { const z = bob(w, w.v.clock - i * 0.035)!; g.circle(z.x * S, z.y * S, 0.6 * S).fill({ color: 0xffd98a, alpha: 0.1 * fast * (1 - i / 5) }); }
      g.moveTo(cx, cy).lineTo(X, Y).stroke({ width: 9, color: 0x6a4620 }).moveTo(cx - 1, cy).lineTo(X - 1, Y).stroke({ width: 4, color: 0xc9943c }); g.poly([...p(-0.62, 0.02), ...p(0, 0.62), ...p(0.62, 0.02), ...p(0.44, -0.44), ...p(0, -0.6), ...p(-0.44, -0.44)]).fill(0x8a5a20).circle(X, Y, 0.55 * S).fill(0xd9a23c).circle(X, Y, 0.44 * S).fill(0xf2c45c).ellipse(X - 0.14 * S, Y - 0.17 * S, 0.14 * S, 0.09 * S).fill({ color: 0xffffff, alpha: 0.55 }).circle(X, Y, 0.55 * S).stroke({ width: 2, color: 0x5a3a14 }); }
    for (const q of w.v.gas) { const k = Math.min(1, (5 - q.t) * 2.4, q.t * 0.9); for (let i = 0; i < 13; i++) { const a = i * 2.4 + t * (0.22 + rnd(i) * 0.2), r = 2.2 * k * Math.sqrt((i + 0.5) / 13), R = (0.55 + rnd(i + 3) * 0.4) * k; g.circle((q.x + Math.cos(a) * r) * S, (q.y + Math.sin(a) * r * 0.62) * S, R * S).fill({ color: GAS[i % 3], alpha: 0.17 }); } }
    for (const b of w.v.bombs) this.bomb(g, b, t);
    if (w.v.line && G) this.line(g, w, t); if (w.v.swap) { const q = w.guards[w.v.swap.id], k = 1 - w.v.swap.t / WARN; for (const [x, y] of [[h.x, h.y], [q.x, q.y]]) this.halo(g, x, y, k, t); }
    if (v === 'switch' && w.entered && G && !w.v.swap && (w.v.clock % SWAPS) > SWAPS - 0.02) this.halo(g, h.x, h.y, 0, t);
    this.ha = this.ha.filter((q) => { q.t += dt; const a = 1 - q.t / 1.1; if (a <= 0) return false; for (let i = 0; i < 3; i++) { const X = (q.x + (i - 1) * 0.22 + Math.sin(q.t * 9 + i) * 0.04) * S, Y = (q.y - q.t * 0.7 - (i % 2) * 0.16) * S; g.moveTo(X - 4, Y - 2).quadraticCurveTo(X, Y + 6, X + 4, Y - 2).stroke({ width: 2, color: 0xff9ad8, alpha: a }); } return true; });
    if (w.v.warn > 0) for (const x of [h.x - 3.4, h.x + 3.4]) for (let i = 0; i < 4; i++) { const k = (t * 7 + i * 0.37) % 1; g.moveTo(x * S, h.y * S).lineTo((x - this.way(w) * k * 0.9) * S, (h.y - k * 0.55) * S).stroke({ width: 2, color: 0xffb43a, alpha: 1 - k }); }
  }
  private way = (w: World) => w.lv.out?.rail?.f ?? 1;
  private halo(g: Graphics, x: number, y: number, k: number, t: number) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.09, r = 0.75 - k * 0.25; g.ellipse(x * S, (y - 0.15 - ((t * 1.3 + i / 3) % 1) * 1.6) * S, r * S, r * 0.26 * S).stroke({ width: 2.5, color: i % 2 ? 0xff8a2a : 0x7fd8ff, alpha: 0.35 + k * 0.5 }); g.circle((x + Math.cos(a) * r) * S, (y - 0.9 + Math.sin(a * 1.3) * 0.7) * S, 2.5).fill({ color: 0xffffff, alpha: 0.4 + k * 0.6 }); } }
  private bomb(g: Graphics, b: Bomb, t: number) {
    const X = b.x * S, Y = (b.y - 0.02) * S, r = 0.25 * S, hot = b.t < 0.9 && Math.sin(t * 34) > 0, a = b.x * 3.2; g.circle(X, Y, r).fill(hot ? 0xff5a3a : 0x1c1e2a).circle(X, Y, r).stroke({ width: 2, color: b.mine ? GOLD : 0x565c74 }); g.ellipse(X - r * 0.35, Y - r * 0.4, r * 0.28, r * 0.18).fill({ color: 0xffffff, alpha: 0.6 });
    const c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number): [number, number] => [X + (u * c - v * s) * r, Y + (u * s + v * c) * r]; for (const u of [-0.32, 0.32]) g.circle(...p(u, -0.12), r * 0.13).fill(0xffffff); const [x0, y0] = p(-0.42, 0.24), [x1, y1] = p(0, 0.66), [x2, y2] = p(0.42, 0.24); g.moveTo(x0, y0).quadraticCurveTo(x1, y1, x2, y2).stroke({ width: 2, color: 0xffffff });
    const [fx, fy] = p(0, -1), [gx, gy] = p(0.35, -1.75); g.moveTo(fx, fy).lineTo(gx, gy).stroke({ width: 2.5, color: 0xc9a06a }); g.star(gx, gy, 6, 5 + Math.sin(t * 40) * 3, 2.4, t * 9).fill(0xffe27a);
  }
  private line(g: Graphics, w: World, t: number) {
    const q = w.v.line!, G = chief(w)!, X = (G.x + G.f * 0.5) * S, Y = (G.y - 1.35) * S; if (q.ph === 'aim') { const k = q.t, lock = k > 0.7; g.moveTo(X, Y).lineTo(X + q.ux * 15 * S, Y + q.uy * 15 * S).stroke({ width: lock ? 3.5 : 1.5, color: lock ? 0xff5a3a : 0xffc46a, alpha: lock ? 0.75 + Math.sin(t * 40) * 0.2 : 0.4 }); this.spear(g, X, Y, q.ux, q.uy); return; }
    const x = q.x * S, y = q.y * S, slack = q.ph === 'out' ? 0.5 * S * Math.max(0, 1 - q.t * 2) : 0; g.moveTo(X, Y).quadraticCurveTo((X + x) / 2, (Y + y) / 2 + slack, x, y).stroke({ width: 3, color: 0xb08a4a }); this.spear(g, x, y, q.ph === 'out' ? q.ux : (x - X) / (Math.hypot(x - X, y - Y) || 1), q.ph === 'out' ? q.uy : (y - Y) / (Math.hypot(x - X, y - Y) || 1));
  }
  private spear(g: Graphics, x: number, y: number, ux: number, uy: number) { const p = (a: number, b: number): number[] => [x + (ux * a - uy * b) * S, y + (uy * a + ux * b) * S]; g.poly([...p(-0.7, -0.03), ...p(0.1, -0.03), ...p(0.1, 0.03), ...p(-0.7, 0.03)]).fill(0x7a5a34).poly([...p(0.42, 0), ...p(0.06, -0.12), ...p(0.14, -0.02), ...p(0.14, 0.02), ...p(0.06, 0.12)]).fill(0xdfe6f2); }
}
