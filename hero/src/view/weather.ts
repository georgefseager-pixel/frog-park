import { Container, Graphics } from 'pixi.js';
import type { Level } from '../sim/level';
import type { World } from '../sim/sim';
import { FLASH } from '../sim/woes';
import { S } from './scale';
import type { View } from './street';

interface Drop { x: number; y: number; v: number; l: number; /** Where it'll land, and how long ago it did. */ f: number; t: number }
/** How bright it is out there: a couple of flickers on the way, then the flash, twice, then gone. */
const glow = (s: number) => (s < 0 ? (s > -0.95 && s < -0.82 ? 0.14 : s > -0.52 && s < -0.36 ? 0.24 : 0) : s < 0.09 ? 1 : s < 0.17 ? 0.42 : s < FLASH ? 1 - 0.7 * ((s - 0.17) / (FLASH - 0.17)) ** 2 : Math.max(0, 0.3 - (s - FLASH) * 1.4));
const lift = (a: number, b: number, k: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s; return f(16) | f(8) | f(0); };

/** It's coming down out there. */
export class Weather {
  /** In among the skyline; behind the building; in front of everything that's out in it; and coming in at the windows. */ sky = new Container(); back = new Graphics(); front = new Graphics(); cold = new Graphics();
  private deck = new Graphics(); private glare = new Graphics(); private fork: number[][] = []; private far: Drop[] = []; private near: Drop[] = []; private drift = 0; private on = false;
  /** How much of a flash there is this instant. */ flash = 0;
  constructor(private lv: Level, private town: Container, private land: (x: number, y: number) => number) { this.sky.addChild(this.deck, this.glare); this.glare.blendMode = 'add'; this.sky.visible = this.back.visible = this.front.visible = false; }
  /** Where one lands: on whatever's under it, or a skylight if nobody's been through it yet. */
  private glass: World['panes'] = [];
  private lands(x: number) { let f = this.land(x, -90); this.lv.panes.forEach((p, i) => { if (p.flat && p.y0 < f && x > p.x0 && x < p.x1 && !this.glass[i]?.st) f = p.y0; }); return f; }
  /** One comes down, somewhere over there. */
  strike(v: View) {
    const r = Math.random, x0 = v.x0 + (0.12 + r() * 0.76) * (v.x1 - v.x0), walk = (x: number, y: number, y1: number, lean: number, n: number) => { const l = [x, y]; for (let i = 1; i <= n; i++) l.push(x + lean * (i / n) + (r() - 0.5) * 1.5, y + ((y1 - y) * i) / n); return l; };
    const y0 = Math.min(v.y0, -9) - 1, y1 = Math.min(-2.5, v.y0 + 8.5), n = Math.max(8, Math.round((y1 - y0) / 0.95)), trunk = walk(x0, y0, y1, (r() - 0.5) * 5, n); this.fork = [trunk]; for (const i of [0.35, 0.5, 0.7].map((q) => Math.round(q * n))) { const x = trunk[i * 2], y = trunk[i * 2 + 1]; this.fork.push(walk(x, y, y + 2 + r() * 2.5, (r() < 0.5 ? -1 : 1) * (1.5 + r() * 2.5), 4)); }
  }
  /** What's overhead: low, black, and in no hurry. */
  private roof() { const g = this.deck.clear(), x1 = Math.max(180, this.lv.building.x1 + 150); g.rect(-90 * S, -60 * S, (x1 + 130) * S, 43 * S).fill({ color: 0x10162b, alpha: 0.96 }); for (const [y, col, big, n] of [[-15.5, 0x1b2340, 1.5, 5.2], [-16.6, 0x10162b, 1.25, 4.1]] as const) for (let x = -90, i = 0; x < x1; x += n, i++) { const a = Math.sin(i * 2.4) * 0.9, w = 3.2 * big + Math.sin(i * 1.7) * 0.9; g.ellipse((x + a) * S, (y + Math.sin(i * 3.1) * 0.5) * S, w * S, (1.35 * big + Math.cos(i * 2.2) * 0.3) * S); if (i % 1 === 0) g.fill({ color: col, alpha: 1 }); } }
  private fall(l: Drop[], n: number, v: View, dt: number, lean: number, near: boolean) {
    const W = v.x1 - v.x0 + 6, top = (d: Drop, high: boolean) => { d.v = near ? 21 + Math.random() * 6 : 14 + Math.random() * 4; d.l = near ? 0.55 + Math.random() * 0.4 : 0.32 + Math.random() * 0.25; d.y = v.y0 - 0.5 - Math.random() * (high ? 5 : v.y1 - v.y0); d.x = v.x0 - 3 + Math.random() * W; d.t = -1; if (!high) d.y = v.y0 + Math.random() * (v.y1 - v.y0); if (!near) { d.f = (this.lv.out?.sea ?? 0) - Math.random() * 0.5; return; } const at = this.lands(d.x), x = d.x + lean * Math.max(0, at - d.y); d.f = Math.min(this.lands(x), this.lands((x + d.x) / 2)); };
    while (l.length < n) { const d = { x: 0, y: 0, v: 0, l: 0, f: 0, t: -1 }; top(d, false); l.push(d); } if (l.length > n + 20) l.length = n;
    for (const d of l) { if (d.t >= 0) { if ((d.t += dt) > 0.13) top(d, true); continue; } d.y += d.v * dt; d.x += lean * d.v * dt; if (d.y >= d.f) { if (d.f < v.y0 || !near) top(d, true); else { d.y = d.f; d.t = 0; } } else if (d.y > v.y1 + 1 || d.y < v.y0 - 9 || d.x < v.x0 - 4 || d.x > v.x1 + 4) top(d, d.y > v.y1); }
  }
  private paint(g: Graphics, l: Drop[], lean: number, wide: number, col: number, a: number) {
    let any = false; for (const d of l) if (d.t < 0 && d.y < d.f) { g.moveTo((d.x - lean * d.l) * S, (d.y - d.l) * S).lineTo(d.x * S, d.y * S); any = true; } if (any) g.stroke({ width: wide, color: col, alpha: a, cap: 'round' });
    any = false; for (const d of l) if (d.t >= 0) { const k = d.t / 0.13, X = d.x * S, Y = d.f * S; g.moveTo(X - (1.5 + k * 4), Y - 2 - k * 4).lineTo(X - (3 + k * 5), Y - 3 - k * 5).moveTo(X + 1.5 + k * 4, Y - 2 - k * 4).lineTo(X + 3 + k * 5, Y - 3 - k * 5); any = true; } if (any) g.stroke({ width: 1.6, color: 0xdfeaff, alpha: a * 1.3, cap: 'round' });
  }
  /** It gets in everywhere. `dark`: how badly it's needed. */
  spill(r: View, dark: number) { if (dark > 0.02) this.cold.rect(r.x0 * S, r.y0 * S, (r.x1 - r.x0) * S, (r.y1 - r.y0) * S).fill({ color: 0xa9c4ff, alpha: 0.3 * this.flash * dark }); }
  /** `sweep`: how fast the road's going by. */
  draw(w: World, dt: number, v: View, far: Container, sweep: number) {
    const on = w.woes.includes('storm'); if (on !== this.on) { this.on = this.sky.visible = this.back.visible = this.front.visible = this.cold.visible = on; this.town.tint = on ? 0x8b97b8 : 0xffffff; if (on) this.roof(); } if (!on) { this.flash = 0; return; } this.cold.clear(); this.glass = w.panes;
    const s = w.sky, k = (this.flash = glow(s)), n = Math.min(2.4, ((v.x1 - v.x0) * (v.y1 - v.y0)) / 300), lean = -0.13 - sweep / 26; this.drift += dt * 0.35; this.deck.position.set(far.x + (this.drift % 40) * S - 20 * S, far.y); this.deck.tint = 0xffffff; this.town.tint = lift(0x8b97b8, 0xffffff, k);
    const g = this.glare.clear(); if (k > 0.01) { g.rect(v.x0 * S, v.y0 * S, (v.x1 - v.x0) * S, (v.y1 - v.y0) * S).fill({ color: 0x6f8ce8, alpha: 0.42 * k }); if (s >= 0 && s < 0.34) for (const [i, l] of this.fork.entries()) { const p = l.map((q) => q * S); for (const [W, c, a] of [[20, 0x9fb8ff, 0.18], [8, 0xbfd0ff, 0.4], [3.4, 0xffffff, 1]] as const) { g.moveTo(p[0], p[1]); for (let j = 2; j < p.length; j += 2) g.lineTo(p[j], p[j + 1]); g.stroke({ width: W * (i ? 0.5 : 1), color: c, alpha: a * k, join: 'round', cap: 'round' }); } } }
    this.fall(this.far, Math.round(130 * n), v, dt, lean * 0.9, false); this.fall(this.near, Math.round(125 * n), v, dt, lean, true); this.paint(this.back.clear(), this.far, lean * 0.9, 1.3, 0x9db4e6, 0.32 + 0.5 * k); const f = this.front.clear(); if (k > 0.02) f.rect(v.x0 * S, v.y0 * S, (v.x1 - v.x0) * S, (Math.min(v.y1, 0) - v.y0) * S).fill({ color: 0x9fbcff, alpha: 0.13 * k }); this.paint(f, this.near, lean, 1.9, 0xc6d8ff, 0.46 + 0.45 * k);
  }
}
