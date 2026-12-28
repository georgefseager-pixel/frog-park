import { levelOf, newCode, PLACES } from './sim/gen';
import { ALL_POWERS, POWERS, slotted, type PowerId } from './sim/powers';
import { inPen } from './sim/pens';
import { rigAt } from './sim/road';
import { mood } from './sim/police';
import { bagman, running } from './sim/courier';
import { canLeap, clear, down, forecast, leapVel, roomAt, route, settled, spanOf, targets, type Cmd, type Forecast, type World } from './sim/sim';
/** Somebody else has a go, behind the menu. Keen, well equipped and not very good at it. */
const NOT: PowerId[] = ['box', 'chair', 'soul', 'clip', 'rewind', 'recall', 'regrow', 'sense', 'skin', 'sham', 'hide', 'side', 'trip', 'coin', 'voice', 'raise', 'guise', 'snare', 'crawl', 'bomb', 'pan', 'forget', 'hush', 'quick', 'herd', 'hole', 'tea', 'peek', 'portal', 'hard', 'bounce', 'behind', 'keys', 'rifle', 'flurry', 'spear', 'plank'];
const CAN = ALL_POWERS.filter((k) => !NOT.includes(k)), pick = <X>(l: readonly X[]) => l[Math.floor(Math.random() * l.length)];
/** Somewhere to go, and what he's brought: something to throw, something to press, and one for luck. */
export const venue = () => { let c = ''; do c = newCode(pick(PLACES), 2 + Math.floor(Math.random() * 4), Math.random); while (levelOf(c).siege); return c; };
export function bag(): PowerId[] { const l: PowerId[] = []; for (const f of [(k: PowerId) => POWERS[k].use === 'aim', (k: PowerId) => POWERS[k].use === 'tap', () => true]) l.push(pick(CAN.filter((k) => f(k) && !l.includes(k)))); return l; }
/** Something in the way, too tall to step over. */
const wall = (w: World, d: number) => { const h = w.hero, x = h.x + d * 0.75; return [...w.lv.solids, ...w.cars].some((s) => x > s.x0 && x < s.x1 && s.y0 < h.y - 0.6 && s.y1 > h.y - 0.9); };
/** The next step's the one over the edge, and there's something down there. */
const brink = (w: World, d: number) => { const h = w.hero, x = h.x + d * 0.8; return !!w.zoo && w.lv.out!.zoo!.pens.some((p) => x > p.x0 && x < p.x1 && h.y < p.y - 1.5 && !w.lv.spans.some((s) => x > s.x0 - 0.1 && x < s.x1 + 0.1 && s.y > h.y - 0.3 && s.y < p.y - 1.5)); };
/** Along the motorway: out on to the roof, up to the edge, and over to the next one when there's a jump that gets there. Null when who you're after is on the same one as you. */
export function onward(w: World, t: { x: number; y: number }, rnd: () => number): Cmd | null {
  if (!w.lv.out?.road) return null; const h = w.hero, a = rigAt(w.lv, h.x), b = rigAt(w.lv, t.x), on = h.x > a.x0 - 0.4 && h.x < a.x1 + 0.4; if (on && a === b) return null; const d = Math.sign(t.x - h.x) || 1;
  if (on && h.st === 'ground' && roomAt(w.lv, h.x, h.y - 0.8) >= 0) { const up = w.lv.spans.filter((s) => s.x0 > a.x0 && s.x1 < a.x1 + 0.2).sort((p, q) => p.y - q.y)[0], r = up && up.y < h.y - 1 ? route(w, spanOf(w, h.x, h.y), w.lv.spans.indexOf(up)) : null; if (r) { const s = w.lv.stairs[r.stair], x = r.dir > 0 ? s.x0 : s.x1; return Math.abs(x - h.x) < 0.7 ? { mx: 0, my: r.dir > 0 ? -1 : 1 } : { mx: Math.sign(x - h.x), my: 0 }; } }
  if (h.st === 'stairs') return { mx: 0, my: -1 }; if (h.st === 'cling') return { mx: 0, my: -1 }; if (h.st !== 'ground') return null;
  const shut = wall(w, d); let best: { v: [number, number]; s: number } | null = null; for (let n = 0; n < 7; n++) { const u = 0.15 + rnd() * 1.2, v = leapVel(w, Math.cos(u) * d, -Math.sin(u), 0.55 + rnd() * 0.45), f = forecast(w, v), s = (f.x - h.x) * d; if ((f.end === 'land' || f.end === 'mantle' || f.end === 'cling') && (s > 1.3 || (shut && f.end !== 'land')) && (!best || s > best.s)) best = { v, s }; }
  if (best) return { mx: 0, my: 0, leap: best.v }; const under = [...w.lv.solids, ...w.cars].some((s) => h.x + d * 0.75 > s.x0 && h.x + d * 0.75 < s.x1 && s.y0 > h.y - 0.2 && s.y0 < h.y + 2.2 && s.k !== 'ground'); return { mx: under ? d * 0.8 : 0, my: 0 };
}
/** How far it is on foot to somebody from anywhere else, stairs and all, and which way that is. */
class Way {
  private ends: { s: number; x: number; y: number; my: number; cost: number }[] = []; private to: number;
  constructor(private w: World, readonly t: { x: number; y: number }) {
    const l = w.lv, at = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3); this.to = spanOf(w, t.x, t.y);
    for (const s of l.stairs) for (const [x, y, my] of [[s.x0, s.y0, -1], [s.x1, s.y1, 1]]) { const n = at(x, y); this.ends.push({ s: n, x, y, my, cost: n === this.to ? Math.abs(x - t.x) : Infinity }); }
    for (let n = 0, more = true; more && n < 12; n++) { more = false; this.ends.forEach((e, i) => { const o = this.ends[i ^ 1]; let c = e.s < 0 || o.s < 0 ? Infinity : o.cost + 4; for (const q of this.ends) if (q.s === e.s && e.s >= 0) c = Math.min(c, q.cost + Math.abs(q.x - e.x)); if (c < e.cost - 0.01) { e.cost = c; more = true; } }); }
  }
  /** Which end of which stairs to make for. Null when he's on this floor, or there's no walking it. */
  next(x: number, y: number) { const n = spanOf(this.w, x, y); let b: Way['ends'][0] | null = null, c = Infinity; if (n !== this.to) this.ends.forEach((e, i) => { const k = this.ends[i ^ 1].cost + 4 + Math.abs(e.x - x); if (e.s === n && k < c) { b = e; c = k; } }); return b as Way['ends'][0] | null; }
  from(x: number, y: number) { const n = spanOf(this.w, x, y); if (n === this.to) return Math.abs(x - this.t.x) + Math.abs(y - this.w.lv.spans[n].y); const e = this.next(x, y); return e ? Math.abs(e.x - x) + 4 + this.ends[this.ends.indexOf(e) ^ 1].cost : 30 + Math.hypot(this.t.x - x, (this.t.y - y) * 1.6); }
}
export class Understudy {
  private c: Cmd = { mx: 0, my: 0 }; private cd = 90; private aim: { x: number; y: number } | null = null; private still = 0; private at = [0, 0]; private ran = 0; private got = 0;
  /** One of them at a time, and he sticks to it till it's done or he's sick of it. */ private who: { g: number; q: number; /** Or something that wants switching off. */ i?: number } | null = null; private best = 1e9; private slow = 0; private fed = 0; private shun = new Map<string, number>(); private way: Way | null = null; private whim = false; private rest = 0; private over = false; /** Looking for another way round: which end he's trying. */ private round: number | null = null; /** Where he's been hanging about, for how long, and how often he's changed his mind there. */ private spot = [0, 0]; private here = 0; private fuss = 0; private going = 0;
  /** Dead, finished, stuck, or it's gone on long enough: seconds since. */ done = 0;
  /** Called once a tick, after it. */
  mind(w: World) { const h = w.hero, n = w.guards.filter(down).length + w.hostages.filter((q) => q.st !== 'held').length + (w.lv.goal?.k === 'stop' ? w.items.filter(Boolean).length : 0); this.ran++; if (n > this.got || Math.hypot(h.x - this.spot[0], (h.y - this.spot[1]) * 1.5) > 4) { this.spot = [h.x, h.y]; this.here = this.fuss = 0; } else this.here++;
    { const d = Math.abs(h.vx) > 1 ? Math.sign(h.vx) : 0; if (d && d !== this.going) { this.going = d; this.fuss++; } if (this.here > 170 && this.fuss > 2) { this.here = this.fuss = 0; this.slow = 999; } } if (n > this.got) { this.got = n; this.fed = this.slow = 0; } if (Math.hypot(h.x - this.at[0], h.y - this.at[1]) > 1.2) { this.at = [h.x, h.y]; this.still = 0; } else this.still++; if (w.over || settled(w) || this.over || this.still > 260 || this.ran > 3300) this.done += 1 / 60; }
  /** Whoever's nearest on foot, or now and then whoever's next nearest. */
  private choose(w: World): { x: number; y: number } | null {
    const h = w.hero, i = w.tick, g0 = this.who && w.guards[this.who.g], q0 = this.who && w.hostages[this.who.q], ok = (g: World['guards'][0]) => !down(g) && g.st !== 'away' && g.st !== 'yield' && g.gone <= 0 && !g.risen && !g.tied && !(g.cop && mood(w) >= 0); { const c = w.courier, b = bagman(w); if (c && !w.items[0] && c.by === -1 && !c.set && w.loot[0]) { this.who = { g: c.own, q: -1 }; return w.loot[0]; } if (b && ok(b) && (running(w) || this.who?.g === b.id || !this.who)) { this.who = { g: b.id, q: -1 }; return b; } } { const p = this.who?.i ?? -1; if (p >= 0 && !w.items[p]) return w.loot[p]; } if (g0 && ok(g0)) return g0; if (q0 && q0.st === 'held') return q0;
    const l = [...w.guards.filter(ok).map((g) => ({ g: g.id, q: -1, x: g.x, y: g.y, k: 'g' + g.id })), ...w.hostages.filter((q) => q.st === 'held').map((q) => ({ g: -1, q: q.id, x: q.x, y: q.y, k: 'q' + q.id })), ...(w.lv.goal?.k === 'stop' ? w.loot.map((q, i) => ({ g: -1, q: -1, i, x: q.x, y: q.y, k: 'i' + i })).filter((_, i) => !w.items[i]) : [])], fresh = l.filter((o) => (this.shun.get(o.k) ?? 0) < i), me = new Way(w, h), s = (fresh.length ? fresh : l).map((o) => ({ o, d: me.from(o.x, o.y) + (o.g >= 0 && w.lv.goal?.k === 'stop' ? 6 : 0) })).sort((a, b) => a.d - b.d), o = (s.length > 1 && Math.random() < 0.25 ? s[1] : s[0])?.o; this.who = o ? { g: o.g, q: o.q, ...('i' in o ? { i: o.i as number } : {}) } : null; this.best = 1e9; this.slow = 0; return o ?? null;
  }
  /** How he'd spend this moment. */
  think(w: World): Cmd {
    const h = w.hero, i = w.tick, no: Cmd = { mx: 0, my: 0 }; if (i < 25) return no; // he takes it in first
    if (h.st === 'pin' && !down(w.guards[h.g])) return { ...no, hit: w.guards[h.g].st === 'pinned' && i % 26 === 0 }; if (['untie', 'choke', 'strike', 'tie', 'work', 'mantle', 'dead'].includes(h.st)) return no;
    if (this.aim && h.tool) { const a = this.aim; this.aim = null; return { ...no, cast: [a.x - h.x, a.y - 1 - (h.y - 1.1)] }; } this.aim = null; if (h.st === 'stairs') return { mx: 0, my: this.c.my || -1 }; // up or down, but not both
    const t = this.choose(w); if (!t) { this.over = true; return no; } if (!this.way || i % 6 === 0 || this.way.t !== t) this.way = new Way(w, t); const way = this.way, far = way.from(h.x, h.y), lost = far >= 30;
    if (far < this.best - 0.7) { this.best = far; this.slow = 0; } else if (++this.slow > (w.lv.out?.road ? 190 : 110)) { this.shun.set(this.who!.g >= 0 ? 'g' + this.who!.g : this.who!.i !== undefined ? 'i' + this.who!.i : 'q' + this.who!.q, i + 600); this.who = null; this.whim = true; if (++this.fed > 2) this.over = true; return this.c = no; } // sod this, then
    if (--this.cd < 0) { // something in the bag for this
      const g = w.guards.filter((q) => !down(q) && q.st !== 'away' && q.st !== 'yield' && q.gone <= 0 && Math.hypot(q.x - h.x, q.y - h.y) < 8 && clear(w, h.x, h.y - 1.2, q.x, q.y - 1.2)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0], l = slotted(h.kit).filter((k) => (h.ammo[k] ?? 1) > 0 && !((h.wait[k] ?? 0) > 0));
      if (g && l.length) { const k = pick(l); this.cd = 60 + Math.random() * 90; if (POWERS[k].use === 'aim') this.aim = { x: g.x + (Math.random() - 0.5) * 0.8, y: g.y }; return { ...no, pick: k }; }
    }
    const over = !this.whim && !!w.lv.out?.road && rigAt(w.lv, h.x) !== rigAt(w.lv, t.x); if (canLeap(h) && i % 8 === 0) { const q = targets(w).find((o) => o.kind === 'guard' || o.kind === 'hostage' || o.kind === 'tie' || (o.kind === 'item' && (!!w.courier || w.lv.goal?.k === 'stop'))); if (q && Math.random() < 0.5) return { ...no, use: [q.kind, q.id] }; if (!over && (!q || h.st !== 'ground')) { const v = this.leap(w, t, way, far, lost); if (v) { this.whim = false; this.rest = i + 45; this.c = no; return { ...no, leap: v }; } } }
    if (i % 6 === 0) { const q = onward(w, t, Math.random); if (q) { this.c = q.leap ? no : q; if (q.leap) this.rest = i + 45; return q; } }
    const dx = t.x - h.x, d = Math.sign(dx) || 1, n = i % 6; if (h.st === 'fly') return (this.c = { mx: Math.abs(dx) < 0.4 ? 0 : d, my: Math.max(-1, Math.min(1, (t.y - h.y) / 1.5)) }); if (h.st === 'swim') return (this.c = { mx: d, my: -1 });
    if (h.st === 'cling') return !w.lv.out?.road && w.lv.spans[spanOf(w, h.x, h.y)].y - h.y < 0.6 ? { mx: 0, my: 1 } : h.t < 0.5 || w.lv.out?.road ? { mx: 0, my: -1 } : h.t > 1.6 ? { mx: -h.side, my: 0 } : no; if (h.st === 'climb') return { mx: 0, my: t.y < h.y - 1 ? -1 : 1 }; if (h.st === 'hang') return { mx: d, my: h.t > 2.5 ? 1 : 0 }; if (h.st === 'pin') return { mx: d, my: 0 }; if (h.st !== 'ground') return no;
    if (!n || this.c.my) { const e = way.next(h.x, h.y), s = w.lv.spans[spanOf(w, h.x, h.y)]; if (!lost || h.x < s.x0 + 0.6 || h.x > s.x1 - 0.6) this.round = null; else if (this.round === null && Math.abs(dx) < 2.5 && Math.abs(t.y - h.y) > 1.5) this.round = h.x - s.x0 > s.x1 - h.x ? s.x0 : s.x1; const x = e ? e.x : this.round ?? t.x, by = Math.abs(x - h.x); this.c = e && by < 0.6 ? { mx: 0, my: e.my } : { mx: !e && by < 0.8 && Math.abs(t.y - h.y) < 0.6 ? 0 : Math.sign(x - h.x), my: 0 }; } // on foot, then
    if (this.c.mx && h.st === 'ground' && brink(w, Math.sign(this.c.mx))) { this.whim = true; return (this.c = { mx: 0, my: 0 }); } return this.c;
  }
  /** On to him if he can. Nearer to him if he can't. Anywhere at all, the further the better, if that's not working; and now and then for no reason. */
  private leap(w: World, t: { x: number; y: number }, way: Way, now: number, lost: boolean): [number, number] | null {
    const h = w.hero, d = Math.sign(t.x - h.x) || h.f, wild = this.whim || Math.random() < 0.006, free = lost || h.st !== 'ground', pit = !!w.zoo && inPen(w, h) >= 0, ready = w.tick >= this.rest || free || pit, shut = free && wall(w, d); let best: { v: [number, number]; s: number } | null = null;
    for (let n = 0; n < 8; n++) {
      const side = wild && Math.random() < 0.5 ? -d : d, a = -0.25 + Math.random() * 1.75, v = leapVel(w, Math.cos(a) * side, -Math.sin(a), (wild ? 0.75 : 0.35) + Math.random() * (wild ? 0.25 : 0.65)), f: Forecast = forecast(w, v);
      if (f.end === 'pin' && (h.st === 'pin' || w.tick >= this.rest)) return Math.random() < 0.3 ? leapVel(w, Math.cos(a) * side + (Math.random() - 0.5) * 0.5, -Math.sin(a) - Math.random() * 0.3, 0.4 + Math.random() * 0.6) : Math.random() < 0.4 ? v : null; if (f.end === 'dead' || f.end === 'fall' || f.end === 'off' || f.end === 'pin' || !ready || (w.zoo && !pit && inPen(w, { x: f.x, y: f.y }) >= 0)) continue; if (pit) { const s = h.y - f.y; if (s > 0.6 && (!best || s > best.s)) best = { v, s }; continue; }
      const s = wild ? Math.hypot(f.x - h.x, f.y - h.y) : now - way.from(f.x, f.y) - (f.end === 'cling' ? 2 : 0) + (shut && f.end !== 'land' && (f.y < h.y - 0.6 || w.lv.out?.road) ? 5 : 0); if (s > (wild ? 4 : free ? 1.2 : 4) && (!best || s > best.s)) best = { v, s };
    }
    return best && best.v;
  }
}
