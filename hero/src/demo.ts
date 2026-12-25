import { newCode, PLACES } from './sim/gen';
import { ALL_POWERS, POWERS, slotted, type PowerId } from './sim/powers';
import { canLeap, clear, down, forecast, leapVel, route, spanOf, targets, type Cmd, type Forecast, type World } from './sim/sim';
/** Somebody else has a go, behind the menu. Keen, well equipped and not very good at it. */
const NOT: PowerId[] = ['pizza', 'drill', 'clip', 'rewind', 'recall', 'regrow', 'sense', 'skin', 'sham', 'hide', 'side', 'trip', 'row', 'coin', 'voice', 'raise', 'guise', 'snare', 'crawl', 'bomb', 'pan', 'forget', 'hush'];
const CAN = ALL_POWERS.filter((k) => !NOT.includes(k)), pick = <X>(l: readonly X[]) => l[Math.floor(Math.random() * l.length)];
/** Somewhere to go, and what he's brought: something to throw, something to press, and one for luck. */
export const venue = () => newCode(pick(PLACES), 2 + Math.floor(Math.random() * 4), Math.random);
export function bag(): PowerId[] { const l: PowerId[] = []; for (const f of [(k: PowerId) => POWERS[k].use === 'aim', (k: PowerId) => POWERS[k].use === 'tap', () => true]) l.push(pick(CAN.filter((k) => f(k) && !l.includes(k)))); return l; }
export class Understudy {
  private c: Cmd = { mx: 0, my: 0 }; private hold = 0; private cd = 90; private aim: { x: number; y: number } | null = null; private far = 1e9; private bored = 0; private still = 0; private at = [0, 0]; private ran = 0;
  /** Dead, finished, stuck, or it's gone on long enough: seconds since. */ done = 0;
  /** Called once a tick, after it. */
  mind(w: World) { const h = w.hero; this.ran++; if (Math.hypot(h.x - this.at[0], h.y - this.at[1]) > 1.2) { this.at = [h.x, h.y]; this.still = 0; } else this.still++; if (w.over || w.cleared || this.still > 420 || this.ran > 3300) this.done += 1 / 60; }
  /** How he'd spend this moment. */
  think(w: World): Cmd {
    const h = w.hero, i = w.tick; if (i < 25) return { mx: 0, my: 0 }; // he takes it in first
    if (h.st === 'pin' && !down(w.guards[h.g])) return { mx: 0, my: 0, hit: w.guards[h.g].st === 'pinned' && i % 26 === 0 }; if (h.st === 'untie' || h.st === 'choke') return { mx: 0, my: 0 };
    if (this.aim && h.tool) { const a = this.aim; this.aim = null; return { mx: 0, my: 0, cast: [a.x - h.x, a.y - 1 - (h.y - 1.1)] }; } this.aim = null;
    const up = w.guards.filter((g) => !down(g) && g.st !== 'away' && g.gone <= 0), by = <T extends { x: number; y: number }>(l: T[]) => l.sort((a, b) => Math.hypot(a.x - h.x, (a.y - h.y) * 2) - Math.hypot(b.x - h.x, (b.y - h.y) * 2)), t = by([...up, ...w.hostages.filter((q) => q.st === 'held')])[0];
    const e: Cmd = { ...this.c }; if (--this.cd < 0) { // something in the bag for this
      const g = by(up.filter((q) => Math.hypot(q.x - h.x, q.y - h.y) < 8 && clear(w, h.x, h.y - 1.2, q.x, q.y - 1.2)))[0], l = slotted(h.kit).filter((k) => (h.ammo[k] ?? 1) > 0 && !((h.wait[k] ?? 0) > 0));
      if (g && l.length) { const k = pick(l); this.cd = 60 + Math.random() * 90; if (POWERS[k].use === 'aim') this.aim = { x: g.x + (Math.random() - 0.5) * 0.8, y: g.y }; return { mx: 0, my: 0, pick: k }; }
    }
    if (canLeap(h) && i % 8 === 0) { const q = targets(w).find((o) => o.kind === 'guard' || o.kind === 'hostage'); if (q && Math.random() < 0.3) return { ...e, use: [q.kind, q.id] }; const v = this.leap(w, t); if (v) { this.hold = 0; return { mx: 0, my: 0, leap: v }; } }
    if (--this.hold < 0 && t) { // on foot, then
      const r = route(w, spanOf(w, h.x, h.y), spanOf(w, t.x, t.y)); let x = t.x; this.hold = 15 + Math.random() * 40; if (r) { const s = w.lv.stairs[r.stair]; x = r.dir > 0 ? s.x0 : s.x1; if (Math.abs(x - h.x) < 0.8) { this.c = { mx: 0, my: r.dir > 0 ? -1 : 1 }; this.hold = 50; return this.c; } }
      this.hold = Math.min(this.hold, Math.max(4, Math.abs(x - h.x) * 11)); this.c = { mx: Math.sign(x - h.x) * (Math.random() < 0.93 ? 1 : -1), my: 0 };
    }
    return e;
  }
  /** On to somebody if he can; through a window, or nearer to somebody, if he can't; and now and then for no reason at all. */
  private leap(w: World, t?: { x: number; y: number }): [number, number] | null {
    const h = w.hero, gap = (x: number, y: number) => (t ? Math.hypot(t.x - x, (t.y - y) * 1.6) : 0), now = gap(h.x, h.y); if (now < this.far - 0.5) { this.far = now; this.bored = 0; } else if (++this.bored > 60) { this.far = 1e9; this.bored = 0; }
    let best: { v: [number, number]; s: number } | null = null; const d = t ? Math.sign(t.x - h.x) || h.f : h.f, keen = this.bored > 5 || h.st !== 'ground';
    for (let n = 0; n < 9; n++) { const a = -0.25 + Math.random() * 1.75, v = leapVel(w, Math.cos(a) * d, -Math.sin(a), 0.5 + Math.random() * 0.5), f: Forecast = forecast(w, v); if (f.end === 'pin') return Math.random() < 0.3 ? leapVel(w, Math.cos(a) * d + (Math.random() - 0.5) * 0.5, -Math.sin(a) - Math.random() * 0.3, 0.4 + Math.random() * 0.6) : Math.random() < 0.3 ? v : null; if (!keen || f.end === 'dead') continue; const s = now - gap(f.x, f.y) + (f.end === 'cling' ? -1.5 : 0); if (s > 1.5 && (!best || s > best.s)) best = { v, s }; }
    return best ? best.v : Math.random() < (h.st === 'cling' && this.bored > 15 ? 0.08 : 0.004) ? leapVel(w, Math.random() * 2 - 1, -Math.random(), Math.random()) : null;
  }
}
