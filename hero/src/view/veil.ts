import { hushed } from '../sim/show';
import { Graphics, Matrix, type Texture } from 'pixi.js';
import { down, upright, type Guard, type World } from '../sim/sim';
import { BLACK } from '../sim/woes';
import { C, holeTex, S } from './art';
import type { View } from './street';

/** How much of the world the hole's cut out of, before there's another one. */
const WIDE = 84;
interface Ring { x: number; y: number; t: number; len: number; r0: number; r1: number; col: number; a: number; flat: boolean }
/** What a man sounds like, by how he's feeling. */
const tone = (e: Guard) => (e.cop ? 0x6fb0ff : e.st === 'fight' || e.st === 'threat' ? C.danger : e.st === 'search' || e.st === 'curious' ? C.warn : 0xdfe8ff);

/** Blindness: a few metres of light, and then only what you can hear. */
export class Veil {
  fog = new Graphics(); ears = new Graphics(); private k = 0; private glimpse = 0; private rings: Ring[] = []; private gait = new Map<number, { x: number; y: number; d: number; t: number }>();
  /** Lights out from the start, if that's how it's going to be. */
  clear(blind: boolean) { this.rings = []; this.notes = []; this.gait.clear(); this.k = +blind; this.glimpse = 0; }
  /** Somebody's whistling. */
  private notes: { x: number; y: number; t: number; k: number }[] = [];
  note(x: number, y: number, k: number) { this.notes.push({ x, y, t: 0, k }); }
  /** Something's lit the whole place up. */
  dazzle(t: number) { this.glimpse = Math.max(this.glimpse, t); }
  private ring(x: number, y: number, r0: number, r1: number, col: number, a: number, len: number, flat = true) { if (this.rings.length < 60) this.rings.push({ x, y, t: 0, len, r0, r1, col, a, flat }); }
  /** `x`, `y`: his eyes, or his ghost's. `now`: how much time's gone by out there. `flash`: lightning. `bangs`: noises going off, and shots. */
  draw(w: World, on: boolean, dt: number, now: number, v: View, x: number, y: number, al: number, flash: number, bangs: { x: number; y: number; r: number; t: number; what: string }[], shots: { x: number; y: number; x2: number; y2: number; t: number }[]) {
    this.k = Math.max(0, Math.min(1, this.k + (on ? dt / 0.5 : -dt / 0.7))); const f = this.fog.clear(), g = this.ears.clear(); f.visible = this.k > 0; g.visible = f.visible || this.notes.length > 0; if (!g.visible) return;
    for (const n of this.notes) { n.t += now / 1.5; if (n.t >= 1) continue; const X = (n.x + Math.sin(n.t * 7 + n.k * 2) * 0.09 + (n.k % 2 ? 0.14 : -0.1)) * S, Y = (n.y - 0.2 - n.t * 0.75) * S, a = Math.min(1, n.t * 7, (1 - n.t) * 2.5), h = 0.2 * S, two = n.k % 3 === 2, r = 0.058 * S; for (const [q, c, o] of [[1.5, 0x0a1030, 0.55], [0, 0xf1ead9, 1]]) { g.ellipse(X, Y, r + q, r * 0.76 + q).fill({ color: c, alpha: a * o }); g.moveTo(X + r * 0.85, Y).lineTo(X + r * 0.85, Y - h); if (two) { g.lineTo(X + r * 3.6, Y - h * 1.1).lineTo(X + r * 3.6, Y - h * 0.1); } else g.quadraticCurveTo(X + r * 1.4, Y - h * 0.7, X + r * 2.6, Y - h * 0.55); g.stroke({ width: 2.4 + q * 2, color: c, alpha: a * o, cap: 'round', join: 'round' }); if (two) g.ellipse(X + r * 2.75, Y - h * 0.1, r + q, r * 0.76 + q).fill({ color: c, alpha: a * o }); } } this.notes = this.notes.filter((n) => n.t < 1); if (!f.visible) return;
    this.glimpse = Math.max(0, this.glimpse - dt); const k = this.k * (1 - 0.8 * Math.max(Math.min(1, this.glimpse / 0.35), y < 0.3 ? flash : 0)), q = (WIDE * S) / 1024, at = { texture: holeTex() as Texture, matrix: new Matrix(q, 0, 0, q, (x - WIDE / 2) * S, (y - WIDE / 2) * S), textureSpace: 'global' as const };
    f.rect(v.x0 * S, v.y0 * S, (v.x1 - v.x0) * S, (v.y1 - v.y0) * S).fill({ ...at, color: 0x04060e, alpha: 0.99 * k });
    // the shape of the place: that doesn't go anywhere
    const see = (a: number, b: number, c: number, d: number) => c > v.x0 && a < v.x1 && d > v.y0 && b < v.y1; let any = false; const thick = (s: { x0: number; y0: number; x1: number; y1: number }) => s.x1 - s.x0 > 1.2 && s.y1 - s.y0 > 1.2, box = (s: { x0: number; y0: number; x1: number; y1: number }) => { f.rect(s.x0 * S, s.y0 * S, (s.x1 - s.x0) * S, Math.min(s.y1 - s.y0, 60) * S); any = true; };
    for (const l of [w.lv.solids, w.cars]) for (const s of l) if (thick(s) && see(s.x0, s.y0, s.x1, s.y1)) box(s); if (any) f.fill({ ...at, color: 0x0a1229, alpha: k }).stroke({ ...at, width: 4, color: 0x1f3266, alpha: k, alignment: 1 });
    any = false; for (const l of [w.lv.solids, w.cars]) for (const s of l) if (!thick(s) && see(s.x0, s.y0, s.x1, s.y1)) box(s); if (any) f.fill({ ...at, color: 0x1c2d5c, alpha: k });
    any = false; for (const s of w.lv.stairs) if (see(Math.min(s.x0, s.x1), s.y1, Math.max(s.x0, s.x1), s.y0)) { f.moveTo(s.x0 * S, s.y0 * S).lineTo((s.ladder ? s.x0 : s.x1) * S, s.y1 * S); any = true; } if (any) f.stroke({ ...at, width: 5, color: 0x243a72, alpha: k });
    any = false; w.lv.panes.forEach((p, i) => { if (w.panes[i].st === 0 && see(p.x0, p.y0, p.x1, p.y1)) { f.rect(p.x0 * S, p.y0 * S, Math.max(0.1, p.x1 - p.x0) * S, Math.max(0.1, p.y1 - p.y0) * S); any = true; } }); if (any) f.fill({ ...at, color: 0x3f6ea8, alpha: k });
    any = false; w.lv.doors.forEach((d, i) => { if (!w.doors[i].open && see(d.x - 0.1, d.y - d.h, d.x + 0.1, d.y)) { f.rect((d.x - 0.07) * S, (d.y - d.h) * S, 0.14 * S, d.h * S); any = true; } }); if (any) f.fill({ ...at, color: 0x5a4636, alpha: k });
    // and everybody in it
    const far = (a: number, b: number) => Math.hypot(a - x, b - 0.9 - y), hid = (a: number, b: number) => far(a, b) > BLACK - 0.9, loud = (a: number, b: number) => Math.max(0.3, Math.min(1, 1.3 - far(a, b) / 20));
    const listen = (id: number, a: number, b: number, moving: boolean, col: number, every: number, r: number) => { let o = this.gait.get(id); if (!o) this.gait.set(id, (o = { x: a, y: b, d: (Math.abs(id) * 0.37) % 0.7, t: (Math.abs(id) * 0.61) % every })); const m = Math.hypot(a - o.x, b - o.y); o.x = a; o.y = b; if (m > 2) return; o.d += m; o.t += now; if (!hid(a, b) || now <= 0) return; if (o.d > 0.72) { o.d = 0; o.t = 0; this.ring(a, b - 0.04, 0.16, 0.8, col, 0.75 * loud(a, b), 0.55); } else if (!moving && o.t > every && far(a, b) < 15) { o.t = 0; this.ring(a, b - r, 0.1, 0.42, col, 0.5 * loud(a, b), 0.9, false); } };
    for (const e of w.guards) if (upright(e) && e.st !== 'away' && !down(e)) { listen(e.id, e.x, e.y, e.moving, tone(e), 2.6, 1.5); if (hid(e.x, e.y) && e.st === 'fight' && e.aimT > 0.05 && e.kind !== 'thug' && !hushed(w, e)) { const X = (e.px + (e.x - e.px) * al) * S, Y = (e.y - 1.35) * S, p = Math.min(1, e.aimT / 0.8); g.circle(X, Y, (0.95 - 0.7 * p) * S).stroke({ width: 3 + p * 2, color: C.danger, alpha: (0.35 + 0.6 * p) * k }); } }
    { const T = w.tail, e = T && T.wind > 0 ? w.guards[T.id] : null; if (e && hid(e.x, e.y)) g.circle(e.x * S, (e.y - 1.35) * S, (0.4 + T!.wind) * S).stroke({ width: 5, color: C.danger, alpha: k }); }
    for (const q of w.hostages) if (q.st === 'held' || q.st === 'free') listen(-10 - q.id, q.x, q.y, q.moving, C.mint, 3.1, 0.8);
    for (const s of shots) if (s.t < 1 && s.t >= 0) g.moveTo(s.x * S, s.y * S).lineTo(s.x2 * S, s.y2 * S).stroke({ width: 3, color: 0xffe0a0, alpha: 0.8 * (1 - s.t) * k });
    for (const r of bangs) if (r.t < 1 && hid(r.x, r.y)) { const p = 1 - (1 - r.t) ** 3; g.circle(r.x * S, r.y * S, r.r * p * S).stroke({ width: r.r >= 9 ? 4 : 2, color: r.what === 'shot' ? C.danger : r.r >= 9 ? C.warn : 0xcfe0ff, alpha: (1 - r.t) * 0.75 * k }); }
    for (const r of this.rings) { r.t += now / r.len; if (r.t >= 1) continue; const p = 1 - (1 - r.t) ** 2, R = (r.r0 + (r.r1 - r.r0) * p) * S, a = r.a * (1 - r.t) * k; if (r.flat) g.ellipse(r.x * S, r.y * S, R, R * 0.3).stroke({ width: 2.4, color: r.col, alpha: a }); else g.circle(r.x * S, r.y * S, R).stroke({ width: 2, color: r.col, alpha: a }); } this.rings = this.rings.filter((r) => r.t < 1);
  }
}
