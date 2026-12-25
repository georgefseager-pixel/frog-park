import type { Graphics } from 'pixi.js';
import { S } from './scale';
/** What it looks like when somebody's hit. It goes off behind the two of them, so you can see who's doing what to whom. */
interface Pow { x: number; y: number; /** Which way it went, if it went any way in particular. */ a: number | null; big: number; col: number; /** In a dark room, so it goes in front of the dark. */ dark: boolean; /** Real seconds, and how much of it has gone. */ age: number; t: number; seed: number }
/** Something moving fast enough to leave lines behind it. */
interface Streak { pts: { x: number; y: number; t: number }[]; col: number; w: number; seen: boolean }
const SPIKES = 13, ease = (t: number) => 1 - (1 - t) ** 3, rnd = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export class Impacts {
  private pows: Pow[] = []; private streaks = new Map<string, Streak>(); private n = 0;
  clear() { this.pows = []; this.streaks.clear(); }
  pow(x: number, y: number, big: number, col: number, a: number | null = null, dark = false) { this.pows.push({ x, y, a, big, col, dark, age: 0, t: 0, seed: ++this.n }); }
  /** Whoever `key` is, he's here now, and going fast enough to notice. */
  streak(key: string, x: number, y: number, w: number, col: number) { let s = this.streaks.get(key); if (!s) this.streaks.set(key, (s = { pts: [], col, w, seen: true })); s.seen = true; s.col = col; const l = s.pts[0]; if (l && Math.hypot(l.x - x, l.y - y) > 3) s.pts = []; if (!l || Math.hypot(l.x - x, l.y - y) > 0.12) s.pts.unshift({ x, y, t: 0 }); else { l.x = x; l.y = y; } }
  /** Behind everybody: `dt` is real time, `gdt` the game's, `fade` how fast the flash goes. */
  back(lit: Graphics, unlit: Graphics, dt: number, gdt: number, fade = gdt) {
    const g = lit;
    for (const [k, s] of this.streaks) {
      for (const p of s.pts) p.t += gdt * 5.5; s.pts = s.pts.filter((p) => p.t < 1); if (!s.pts.length) { this.streaks.delete(k); continue; } const l = s.pts, n = l.length; if (n > 2) {
        const A: number[] = [], B: number[] = []; l.forEach((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1, w = s.w * (1 - p.t) * Math.min(1, i / 1.5) * (1 - (i / (n - 1)) ** 2 * 0.9); A.push((p.x + (dy / m) * w) * S, (p.y - (dx / m) * w) * S); B.unshift((p.x - (dy / m) * w) * S, (p.y + (dx / m) * w) * S); }); g.poly([...A, ...B]).fill({ color: s.col, alpha: 0.4 }); }
      s.seen = false;
    }
    for (const p of this.pows) {
      const g = p.dark ? unlit : lit; p.age += dt; p.t += fade * 6.5; if (p.t >= 1) continue; const out = ease(p.t), u = Math.min(1, p.age / 0.05), pop = 0.55 + 0.45 * u + Math.sin(u * Math.PI) * 0.16, R = p.big * 1.5 * pop, j = Math.floor(p.age * 30);
      // each spike leaves the middle behind as it goes
      for (const [k, col, al] of [[1, 0xffffff, 0.96], [0.62, p.col, 1]] as const) {
        const core = R * 0.36 * k * (1 - out) ** 1.5; if (core > 0.02) g.circle(p.x * S, p.y * S, core * S).fill({ color: col, alpha: al });
        for (let i = 0; i < SPIKES; i++) { const a = (i / SPIKES) * 6.283 + p.seed + (rnd(i + p.seed) - 0.5) * 0.3 + (rnd(i + j * 3.7) - 0.5) * 0.05, way = p.a === null ? 1 : 0.86 + 0.5 * Math.max(0, Math.cos(a - p.a)) ** 3 - 0.2 * Math.max(0, -Math.cos(a - p.a)), L = R * k * (0.68 + rnd(i * 5 + p.seed) * 0.5) * way * (0.97 + rnd(i + j) * 0.06), r0 = L * out * 0.94, r1 = L * (1 + out * 0.42), w = R * 0.17 * k * (1 - out) ** 0.8, c = Math.cos(a), n = Math.sin(a), q = r0 + (r1 - r0) * 0.22; if (w > 0.004) g.poly([(p.x + c * r0) * S, (p.y + n * r0) * S, (p.x + c * q - n * w) * S, (p.y + n * q + c * w) * S, (p.x + c * r1) * S, (p.y + n * r1) * S, (p.x + c * q + n * w) * S, (p.y + n * q - c * w) * S]).fill({ color: col, alpha: al }); }
      }
    }
  }
  /** In front of everybody, and gone in a blink: the exact spot. */
  front(g: Graphics) {
    for (const p of this.pows) { const k = 1 - p.age / 0.07; if (k <= 0) continue; const R = p.big * 0.62 * (0.5 + 0.5 * k), a0 = p.a ?? 0.4; for (let i = 0; i < 4; i++) { const a = a0 + i * 1.5708, L = R * (i % 2 ? 0.6 : 1), c = Math.cos(a), n = Math.sin(a), w = R * 0.13; g.poly([p.x * S, p.y * S, (p.x + c * L * 0.25 - n * w) * S, (p.y + n * L * 0.25 + c * w) * S, (p.x + c * L) * S, (p.y + n * L) * S, (p.x + c * L * 0.25 + n * w) * S, (p.y + n * L * 0.25 - c * w) * S]).fill({ color: 0xffffff, alpha: Math.min(1, k * 1.6) }); } }
    this.pows = this.pows.filter((p) => p.t < 1);
  }
}

/** The camera's on springs. Something hits, and it goes with it, and comes back. */
export class Mount {
  x = 0; y = 0; /** How much closer, as a share. */ z = 0; private vx = 0; private vy = 0; private vz = 0; private rumble = 0; private t = 0;
  /** Off by about this much, in metres, before it comes back. */
  kick(x: number, y: number) { this.vx += x * 66; this.vy += y * 74; }
  push(k: number) { this.vz += k * 30; }
  /** Everything's shaking, and goes on shaking. */
  rock(k: number) { this.rumble = Math.max(this.rumble, k); }
  go(dt: number) {
    this.t += dt; const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { this.vx += (-1850 * this.x - 32 * this.vx) * h; this.x += this.vx * h; this.vy += (-2350 * this.y - 36 * this.vy) * h; this.y += this.vy * h; this.vz += (-190 * this.z - 21 * this.vz) * h; this.z += this.vz * h; }
    this.rumble *= Math.exp(-dt * 5.5);
  }
  /** Where it's got to. */
  at(): [number, number] { const r = this.rumble, t = this.t; return [this.x + r * (Math.sin(t * 71) * 0.6 + Math.sin(t * 113 + 2) * 0.4), this.y + r * (Math.sin(t * 83 + 1) * 0.6 + Math.sin(t * 127) * 0.4)]; }
}
