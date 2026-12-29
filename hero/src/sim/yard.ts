
import { FOES, type FoeId } from './foes';
import { BOUND, fit } from './panels';
import { Builder, dueLine, H, lamps, least, type Goal, type GoalKind, type GuardDef, type Kind, type Level, type Pipe, type Span, type Spot, type Stair } from './level';
/** Places that aren't like the others: a moving train, a building site, the docks, a funfair, a motorway, a theatre with a play on, a mech out for a walk, a zoo, an airship, and a prison. */
export type Outside = 'train' | 'site' | 'docks' | 'fair' | 'road' | 'theatre' | 'mech' | 'zoo' | 'blimp' | 'prison';
export const OUTSIDE: Outside[] = ['train', 'site', 'docks', 'fair', 'road', 'theatre', 'mech', 'zoo', 'blimp', 'prison'];
export const isOutside = (s: string): s is Outside => (OUTSIDE as string[]).includes(s);
export interface R { /** Whose place it is, if it's a villain's. */ foe?: FoeId; /** Wants turning round once it's furnished. */ half?: boolean; (): number; in: (a: number, b: number) => number; of: <X>(l: readonly X[]) => X; yes: (p: number) => boolean }
export type Deco = [name: string, style: string, lit: number, props: string[]];
export const near = (v: number) => Math.round(v * 10) / 10, WEIGH: Record<Kind, number> = { thug: 1, gun: 1.5, look: 1.5, shot: 2, taker: 2, snipe: 2 }, BUDGET = [7, 9, 10.5, 12, 13.5, 15];
const GOALS: Record<Outside, GoalKind[]> = { train: ['steal', 'boss', 'free', 'bomb', 'clear'], site: ['boss', 'bomb', 'free', 'steal', 'clear'], docks: ['steal', 'boss', 'free', 'steal', 'clear'], fair: ['free', 'boss', 'steal', 'bomb', 'clear'], road: ['steal', 'steal', 'free', 'boss', 'bomb', 'clear'], theatre: ['steal', 'boss', 'free', 'bomb', 'clear'], mech: ['stop', 'stop', 'free', 'boss', 'clear'], zoo: ['free', 'steal', 'boss', 'bomb', 'clear'], blimp: ['stop', 'free', 'steal', 'boss', 'bomb', 'clear'], prison: ['free', 'boss', 'steal', 'free', 'bomb', 'clear'] };
const LOOT: Record<Outside, string[]> = { train: ['mail', 'diamonds', 'briefcase'], site: ['wages'], docks: ['cargo', 'idol'], fair: ['takings'], road: ['bank\u2019s money', 'gold'], theatre: ['takings', 'necklace', 'violin'], mech: [], zoo: ['penguin', 'penguin', 'rare egg', 'takings'], blimp: ['mail', 'necklace', 'diamonds', 'gold'], prison: ['master keys', 'master keys', 'diamonds', 'cash'] };
const BOSSES = ['Big Sal', 'The Accountant', 'Mother Quill', 'Tommy Teeth', 'The Dentist', 'Uncle Benny', 'Lady Wick', 'Two-Times', 'The Upholsterer', 'Nice Dave', 'Aunt Agatha', 'Mister Pike'];
const THEM: Record<Outside, string> = { train: 'train robbers', site: 'gunmen', docks: 'smugglers', fair: 'gangsters', road: 'hijackers', theatre: 'ticket touts', mech: 'raiders', zoo: 'poachers', blimp: 'air pirates', prison: 'jailbreakers' };
export const STREET = ['Larkin', 'Dorsey', 'Penhallow', 'Quill', 'Ashby', 'Marlowe', 'Tanner', 'Bellweather', 'Cutter', 'Sable', 'Finch', 'Harrow', 'Osprey', 'Vesper', 'Lantern', 'Orchard', 'Pike', 'Garnet', 'Hollis', 'Wick'];
const WIDE: Record<string, number> = { cockpit: 1.2, helm: 0.55, cogs: 1.15, shells: 0.88, cistern: 1.05, gauges: 0.64, bed: 1.4, sofa: 1.3, table: 1.2, reception: 1.4, bench: 1.1, boxes: 1, crates: 1, bar: 1.7, mixer: 0.8, bricks: 0.9, stall: 1.3, seats2: 1.5, bunks: 1.3, engine: 1.6, coffin: 0.7, benches: 2, cannon: 1.2, containerbox: 1.2, wheelhouse: 0.9, casks: 1.1, booth: 1.4, mailbags: 1, luggage: 0.8, poles2: 0.9, net: 0.9, cards: 1.1, banquet: 2, stalls: 1.4, billiards: 1.4, vanity: 0.9, props: 1, rail: 1.1, wigs: 0.75, winch: 0.8, mattress: 1.1, trunk: 0.8, cello: 0.7, sewing: 0.8, boat: 2.8, ring: 2.4, car: 1.9, aquarium: 1.9, piano: 1.6, organ: 1.65, tree: 1.6, racking: 1.5, fountain: 1.3, forklift: 1.35, container: 1.7, bunting: 2, dj: 1.2, roulette: 1.15, slots: 1.05, screens: 1.05, bath: 1.05, seats: 1.05, gurney: 1.1, slab: 1.05, cubicle: 1.05, chandelier: 1, parasol: 1.05, lounger: 1, bikes: 1, bins: 1, rope: 1, poles: 1.05, weights: 1, moped: 0.95, planter: 0.95, bookcase: 0.95, tank: 0.9, bench2: 0.9, gold: 0.9, boiler: 0.9, carcass: 0.9, whiteboard: 0.85, wine: 0.85, cash: 0.85, vivarium: 1.05, hay: 0.95, torpedo: 1.55, still: 1.05, harmonium: 1.2 }, UP = new Set(['art', 'clock', 'disco', 'bunting', 'poster', 'darts', 'chandelier', 'mirrorball']);
/** From the ceiling: over the furniture, not instead of it. */
const HUNG = new Set(['disco', 'bunting', 'chandelier', 'mirrorball']);
/** How high it goes, if that's higher than one floor: it can't stand under a gallery. */
const HEAD: Record<string, number> = { chandelier: 6.5, disco: 6.3, bunting: 5.4, tree: 5, organ: 5, racking: 4.7 };
/** Somewhere a man can walk up and down. `far`: how deep in it is; `solo`: he can't leave it, so only a lookout goes there. */
export interface Area { y: number; x0: number; x1: number; room: number; men: number; far: number; solo?: boolean; keep?: boolean; /** Where the passengers are. */ folk?: boolean; /** In front of everybody: no place to keep a hostage. */ crowd?: boolean; /** Nor to leave anything lying about. */ bare?: boolean; /** There's always one of these on it. */ must?: Kind }
export class Yard extends Builder {
  spans: Span[] = []; props: Level['props'] = []; pipes: Pipe[] = []; stairs: Stair[] = []; areas: Area[] = []; guards: GuardDef[] = []; hostages: Spot[] = []; items: Spot[] = [];
  constructor(public r: R) { super(); }
  span(y: number, x0: number, x1: number) { if (x1 - x0 > 0.8) this.spans.push({ y, x0: near(x0), x1: near(x1) }); }
  flight(x0: number, y0: number, x1: number, y1: number) { this.stairs.push({ x0: near(x0), y0, x1: near(x1), y1 }); }
  /** Things to turn off, if it's got its own idea of what those are. */ taps: Spot[] = [];
  /** Where you'll be standing when it starts. */ home: Spot = { x: 0, y: 0 };
  /** What it's made of, in order: two with the same are the same place twice. */ marks: string[] = [];
  /** Nothing in the way of a flight or a ladder here: no walls, no doorways, no glass, no other stairs. */
  private fits(x0: number, x1: number, y0: number, y1: number, ladder: boolean) {
    const a = Math.min(x0, x1) - (ladder ? 0.3 : 0.1), c = Math.max(x0, x1) + (ladder ? 0.3 : 0.1);
    if (this.doors.some((d) => (Math.abs(d.y - y0) < 0.1 && d.x > a - 0.6 && d.x < c + 0.6) || (Math.abs(d.y - y1) < 0.1 && Math.abs(d.x - x1) < 0.95))) return false; if (this.panes.some((p) => p.flat && Math.abs(p.y0 - y1) < 0.3 && p.x1 > a - 0.2 && p.x0 < c + 0.2)) return false;
    if (this.solids.some((q) => q.k !== 'slab' && q.k !== 'ground' && q.k !== 'out' && q.x1 > a && q.x0 < c && q.y1 > y1 - 1.8 && q.y0 < y0 - 0.05 && !(q.y0 > y1 - 0.05 && Math.abs(q.y0 - y1) < 0.1 && x1 > q.x0 - 0.1 && x1 < q.x1 + 0.1))) return false; if (this.solids.some((q) => q.k === 'slab' && q.x1 > a && q.x0 < c && q.y0 > y1 + 0.1 && q.y0 < y0 - 0.1)) return false;
    return !this.stairs.some((s) => Math.min(s.y0, y0) - Math.max(s.y1, y1) > -0.1 && Math.min(Math.max(s.x0, s.x1), c) - Math.max(Math.min(s.x0, s.x1), a) > (s.ladder && ladder ? -0.4 : -0.75));
  }
  /** A way up from one floor to the next, somewhere between `lo` and `hi`: stairs, or a ladder if there's no room for stairs, or it's `ladder` likely. */
  climb(y0: number, y1: number, lo: number, hi: number, ladder = 0.35): boolean {
    const odd = Math.abs(y0 - y1 - H) > 0.4, only = odd || hi - lo < 3.4 || this.r.yes(ladder); for (let t = 0; t < 60; t++) {
      const l = only || t > 34, d = this.r.yes(0.5) ? 1 : -1, x = l ? near(this.r.in(lo + 0.3, hi - 0.3)) : near(this.r.in(lo, Math.max(lo, hi - 2.6))), x0 = l || d > 0 ? x : near(x + 2.6), x1 = l ? near(x + d * 0.6) : near(x0 + d * 2.6); if (Math.min(x0, x1) < lo - 0.05 || Math.max(x0, x1) > hi + 0.05 || !this.fits(x0, x1, y0, y1, l)) continue;
      this.stairs.push(l ? { x0, y0, x1, y1, ladder: true } : { x0, y0, x1, y1 }); return true;
    } return false;
  }
  /** A ladder up the end of something: from the ground beside it on to the top. `side`: which way it is from the ladder. */
  rung(x: number, y0: number, y1: number, side: number) { this.stairs.push({ x0: near(x - side * 0.45), y0, x1: near(x + side * 0.5), y1, ladder: true }); }
  /** Roof with glass in it: none, a hatch, a couple, or most of it. Gives back what's left to stand on. */
  roof(a: number, c: number, y: number, style = this.r.of(['one', 'one', 'two', 'long', 'none'])): string {
    const L = c - a, holes: [number, number][] = [], r = this.r; if (style === 'long' && L > 7) { const p = r.in(1.1, L * 0.3), z = L - r.in(1.1, L * 0.3), n = Math.max(1, Math.round((z - p) / 2.8)), w = (z - p) / n; for (let i = 0; i < n; i++) holes.push([a + p + i * w + (i ? 0.15 : 0), a + p + (i + 1) * w - (i < n - 1 ? 0.15 : 0)]); }
    else if (style === 'two' && L > 8.6) holes.push([a + 1.4, a + 3.4], [c - 3.4, c - 1.4]); else if (style !== 'none' && L > 5) { const x = r.in(a + 1.4, c - 3.8); holes.push([x, x + 2.4]); }
    let x = a; for (const [p, z] of holes) { this.slab(near(x), near(p), y); this.skylight(near(p), near(z), y); x = z; } this.slab(near(x), c, y); return !holes.length ? '-' : style[0];
  }
  /** Works out where anybody can walk, from what there is to stand on. `skip`: not down there. */
  walk(skip: (y: number, x0: number, x1: number) => boolean = () => false, lo = -5.9, hi = 999) {
    const tops = this.solids.filter((q) => q.k === 'slab' || q.k === 'ground' || q.k === 'cargo' || q.k === 'hull'), ys = [...new Set(tops.map((q) => q.y0))]; for (const y of ys) {
      let l: [number, number][] = []; for (const q of tops.filter((o) => Math.abs(o.y0 - y) < 0.02).sort((p, z) => p.x0 - z.x0)) { const o = l[l.length - 1], a = Math.max(lo, q.x0), c = Math.min(hi, q.x1); if (c <= a) continue; if (o && a <= o[1] + 0.05) o[1] = Math.max(o[1], c); else l.push([a, c]); }
      for (const q of this.solids) if (q.y0 < y - 0.2 && q.y1 > y - 1.9) l = l.flatMap(([a, c]): [number, number][] => (q.x1 <= a || q.x0 >= c ? [[a, c]] : ([[a, q.x0], [q.x1, c]] as [number, number][]).filter(([p, z]) => z - p > 0.05)));
      for (const p of this.panes) if (!p.flat && p.y0 < y - 0.3 && p.y1 > y - 1) l = l.flatMap(([a, c]): [number, number][] => (p.x1 <= a || p.x0 >= c ? [[a, c]] : [[a, p.x0], [p.x1, c]]));
      for (const [a, c] of l) if (c - a > 1.4 && !skip(y, a, c)) this.spans.push({ y, x0: near(a + 0.3), x1: near(c - 0.3) });
    }
  }
  /** Which floor, of the ones they can walk on. */
  on(x: number, y: number) { return this.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.35 && x <= s.x1 + 0.35); }
  /** Which floors you can walk to from there. */
  reach(x: number, y: number, more: number[] = []) { const seen = new Set([this.on(x, y), ...more]); for (let go = true; go; ) { go = false; for (const s of this.stairs) { const a = this.on(s.x0, s.y0), b = this.on(s.x1, s.y1); if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); go = true; } } } return seen; }
  /** Ladders to anywhere indoors that's been left out. */
  link(x: number, y: number) {
    for (let n = 0; n < 12; n++) { const seen = this.reach(x, y), lost = this.spans.map((s, i) => ({ s, i })).filter(({ s, i }) => !seen.has(i) && s.x1 - s.x0 > 1.6 && this.solids.some((q) => q.k === 'slab' && q.y0 < s.y - 3 && q.y0 > s.y - 7 && Math.min(q.x1, s.x1) - Math.max(q.x0, s.x0) > 1.5)); let got = false;
      for (const { s } of lost) { for (const i of seen) { const t = this.spans[i], d = Math.abs(t?.y - s.y); if (!t || !(d > 2.5 && d < 3.6)) continue; const a = Math.max(s.x0, t.x0) + 0.3, c = Math.min(s.x1, t.x1) - 0.3; if (c - a > 1.2 && this.climb(Math.max(s.y, t.y), Math.min(s.y, t.y), a, c, 0.8)) { got = true; break; } } if (got) break; }
      if (!got) return; }
  }
  /** Ladders up the outside of any roof there's no other way on to. */
  ledges(x: number, y: number) {
    const seen = this.reach(x, y); this.spans.forEach((s, i) => {
      if (seen.has(i) || s.y > -2 || s.x1 - s.x0 < 3 || this.pipes.some((p) => Math.abs(p.y0 - s.y) < 0.2 && p.x > s.x0 - 1.5 && p.x < s.x1 + 1.5) || this.stairs.some((q) => this.on(q.x1, q.y1) === i)) return;
      const ways = ([[1, s.x0 - 0.3], [-1, s.x1 + 0.3]] as const).flatMap(([d, e]) => this.spans.filter((t) => t.y > s.y + 1 && t.y < s.y + 11 && e - d * 0.45 > t.x0 - 0.2 && e - d * 0.45 < t.x1 + 0.2).map((t) => ({ d, e, t }))).filter(({ d, e, t }) => { const a = Math.min(e - d * 0.8, e - d * 0.05), c = Math.max(e - d * 0.8, e - d * 0.05); return !this.solids.some((q) => q.x1 > a && q.x0 < c && q.y1 > s.y - 1.6 && q.y0 < t.y - 0.05) && !this.doors.some((q) => Math.abs(q.y - t.y) < 0.1 && Math.abs(q.x - e) < 1) && !this.panes.some((q) => !q.flat && Math.abs(q.x0 - e) < 0.8 && q.y1 > s.y && q.y0 < t.y); }).sort((p, q) => p.t.y - q.t.y);
      if (ways.length) { this.rung(ways[0].e, ways[0].t.y, s.y, ways[0].d); return; } // or a drainpipe, down to the top of whatever's in the way
      for (const [d, e] of [[1, s.x0 - 0.3], [-1, s.x1 + 0.3]] as const) { const t = this.spans.filter((o) => o.y > s.y + 1 && e - d * 0.7 > o.x0 - 0.3 && e - d * 0.7 < o.x1 + 0.3).sort((p, q) => p.y - q.y)[0]; if (!t || this.solids.some((q) => q.x1 > Math.min(e - d * 0.62, e - d * 0.02) && q.x0 < Math.max(e - d * 0.62, e - d * 0.02) && q.y1 > s.y - 1 && q.y0 < t.y - 0.05)) continue; this.pipes.push({ x: near(e - d * 0.31), y0: s.y, y1: this.doors.some((q) => Math.abs(q.y - t.y) < 0.1 && Math.abs(q.x - e) < 1) ? near(t.y - 2.5) : t.y, side: d }); return; } });
  }
  /** Once it's all there: beats have to fit the floor, nobody's posted where he can't get to, and what's left of the roofs is somewhere for a lookout. */
  settle(x: number, y: number, tops = true, far = 0, more: number[] = []) {
    const seen = this.reach(x, y, more);
    for (const a of this.areas) { let best = -1, w = 0; this.spans.forEach((s, i) => { const o = Math.min(s.x1, a.x1) - Math.max(s.x0, a.x0); if (Math.abs(s.y - a.y) < 0.1 && o > w) { best = i; w = o; } }); if (best < 0 || w < 2.6) { a.keep = true; continue; } a.x0 = Math.max(a.x0, this.spans[best].x0); a.x1 = Math.min(a.x1, this.spans[best].x1); if (!seen.has(best)) { if (a.room < 0) a.solo = true; else a.keep = true; } }
    if (tops) this.spans.forEach((s, i) => { if (s.y < -2 && s.x1 - s.x0 > 3.4 && !this.areas.some((a) => Math.abs(a.y - s.y) < 0.1 && a.x0 < s.x1 && a.x1 > s.x0) && !this.rooms.some((q) => s.y > q.y0 && s.y < q.y1 + 0.1 && q.x0 < s.x1 - 1 && q.x1 > s.x0 + 1)) this.areas.push({ y: s.y, x0: s.x0, x1: s.x1, room: -1, men: 0, far, solo: !seen.has(i) || this.r.yes(0.7) }); });
  }
  /** Anything this place knows better about: how wide things really are. */
  wide: Record<string, number> = {};
  broad(k: string) { return this.wide[k] ?? WIDE[k] ?? 0.65; }
  hangs(k: string) { return HUNG.has(k); }
  /** Stairs don't go through furniture, and nobody walks into a wardrobe. */
  furnish(y: number, x0: number, x1: number, sw: number, l: string[]) {
    const took: number[][] = [], up = lamps({ x0, x1 }).map((q) => [q - 0.35, q + 0.35]), busy = this.stairs.filter((s) => Math.abs(s.y0 - y) < 0.1).map((s) => [Math.min(s.x0, s.x1) - (s.ladder ? 0.45 : 0.3), Math.max(s.x0, s.x1) + (s.ladder ? 0.45 : 0.3)]);
    for (const k of l) for (let i = 0, all = k === 'bunting' ? [] : HUNG.has(k) ? up : took, h = this.broad(k), top = y - (HEAD[k] ?? 0) + 0.05, lids = HEAD[k] ? this.solids.filter((s) => s.y1 > top && s.y1 < y - 0.6) : []; i < 24; i++) { if (x1 - x0 < h * 2 + 0.6) break; const c = near(this.r.in(x0 + h + 0.2, x1 - h - 0.2)); if (lids.some((s) => c + h > s.x0 && c - h < s.x1) || (!UP.has(k) && busy.some(([a, q]) => c + h > a && c - h < q)) || all.some(([a, q]) => c + h > a && c - h < q) || (all === took && Math.abs(c - sw) < h + 0.2)) continue; all.push([c - h, c + h]); this.props.push({ k, x: c, y }); break; }
  }
  /** A room, or a stretch of outdoors with its own lights, and somebody to stand in it. */
  put(d: Deco, y: number, x0: number, x1: number, far: number, h = H, walk: [number, number] = [x0, x1]) {
    x0 = near(x0); x1 = near(x1); const sw = near(this.r.yes(0.5) ? x0 + 0.7 : x1 - 0.7); this.room(d[0], y, x0, x1, sw, this.r.yes(d[2]), d[1], h); this.furnish(y, x0, x1, sw, d[3]); this.areas.push({ y, x0: near(walk[0]), x1: near(walk[1]), room: this.rooms.length - 1, men: 0, far });
  }
  post(kind: Kind, a: Area, lo = a.x0 + 0.9, hi = a.x1 - 0.9, wait = this.r.in(1.6, 3.2)) { a.men++; lo = Math.max(lo, a.x0 + 0.5); hi = Math.min(hi, a.x1 - 0.5); this.guards.push({ kind, x: near(this.r.in(lo, hi)), y: a.y, f: this.r.yes(0.5) ? 1 : -1, a: near(lo), b: near(hi), wait: near(wait) }); }
}
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'];
/** The rooms with something in them to turn off. */
const tapped = (b: Yard, room: Area[]) => { b.items.push(...b.taps.map((q) => ({ ...q }))); return b.taps.flatMap((q) => room.filter((a) => Math.abs(a.y - q.y) < 0.1 && q.x > a.x0 - 0.6 && q.x < a.x1 + 0.6).slice(0, 1)); };
/** The job, and who's standing about. */
export function cast(b: Yard, kind: Outside, step: number): Goal {
  const r = b.r, v = r.foe, k: GoalKind = v ? 'lord' : r.of(GOALS[kind]), late = step >= 2, goal: Goal = { k, ...(v ? { v } : {}), what: v ? FOES[v].what : k === 'boss' ? r.of(BOSSES) : k === 'steal' ? r.of(LOOT[kind]) : k === 'stop' ? (b.taps.length ? 'clouds' : r.of(BOUND)) : '' }, room = b.areas.filter((a) => !a.solo && !a.keep), deep = room.filter((a) => !a.bare && a.x1 - a.x0 > 3.6).sort((p, q) => q.far - p.far), budget = BUDGET[step] + (k === 'clear' ? 0 : 1), cost = () => b.guards.reduce((a, g) => a + WEIGH[g.kind], 0);
  const light = (a: Area) => { if (a.room >= 0) b.rooms[a.room].on = true; };
  if (v && deep[0]) { goal.boss = 0; b.post(FOES[v].kind, deep[0]); light(deep[0]); }
  if (k === 'boss' && deep[0]) { goal.boss = 0; b.post(late ? 'shot' : 'gun', deep[0]); light(deep[0]); }
  if (k === 'steal' && deep[0]) { b.items.push({ x: near(r.in(deep[0].x0 + 1.2, deep[0].x1 - 1.2)), y: deep[0].y }); b.post('gun', deep[0]); }
  if (k === 'bomb') { const n = step ? 3 : 2, use: Area[] = []; for (const a of deep) if (use.length < n && !use.some((q) => Math.abs(q.y - a.y) < 1 && Math.min(Math.abs(q.x1 - a.x0), Math.abs(a.x1 - q.x0)) < 1)) use.push(a); for (const a of deep) if (use.length < n && !use.includes(a)) use.push(a); for (const a of use) { b.items.push({ x: near(r.in(a.x0 + 1.2, a.x1 - 1.2)), y: a.y }); if (!a.men) b.post(r.yes(0.6) ? 'gun' : 'thug', a); } }
  if (k === 'stop') for (const a of b.taps.length ? tapped(b, room) : fit(b, room, step ? 3 : 2, b.home)) { light(a); if (!a.men) b.post(r.yes(0.6) ? 'gun' : 'thug', a); }
  if (k === 'free' || (k !== 'bomb' && k !== 'stop' && k !== 'lord' && r.yes(0.4))) {
    const main = deep.find((a) => a.folk && !a.men) ?? deep.find((a) => !a.men && !a.crowd) ?? deep[0], hold = (a: Area, n: number) => { const m = near(r.in(a.x0 + 1.3, Math.max(a.x0 + 1.3, a.x1 - 1.3 - (n - 1) * 1.7))); for (let i = 0; i < n; i++) b.hostages.push({ x: near(Math.min(a.x1 - 0.8, m + i * 1.7)), y: a.y }); return m + (n - 1) * 0.85; };
    if (main) { const m = hold(main, step ? r.of([1, 2, 2]) : r.of([1, 2])); light(main); b.post(step ? 'taker' : 'gun', main, m - 1.2, m + 1.2, 4); const rest = room.filter((a) => a !== main && !a.crowd && a.x1 - a.x0 > 4 && !b.items.some((q) => q.y === a.y && q.x > a.x0 && q.x < a.x1)); if (k === 'free' && rest.length && r.yes(0.7)) { const a = r.of(rest); hold(a, 1); if (!a.men) b.post(r.yes(0.6) ? 'gun' : 'thug', a); } }
  }
  for (const a of b.areas) if (a.must && !a.men) b.post(a.must, a, a.x0 + 0.5, a.x1 - 0.5, 3); for (const a of b.areas) if (a.solo && !a.must && r.yes(late ? 0.8 : 0.55) && cost() + 1.5 <= budget) b.post('look', a, a.x0 + 0.8, a.x1 - 0.8, r.in(2.6, 3.6));
  if (late && r.yes(0.6) && cost() + 2 <= budget) { const a = room.filter((q) => !q.men)[0]; if (a) b.post('shot', a); }
  for (let t = 0; t < 80 && cost() < budget - 0.6; t++) { const a = least(room, (q) => q.men * 9 - (q.x1 - q.x0) * 0.4 + r() * 5), left = budget - cost(), L = a.x1 - a.x0 - 1.8, len = Math.min(L, r.in(3, 8)), s = a.x0 + 0.9 + r() * (L - len); b.post(left < 1.4 || r.yes(0.35) ? 'thug' : 'gun', a, s, s + len); }
  if (b.rooms.every((q) => q.on)) r.of(b.rooms.filter((_, i) => i !== b.areas[0].room)).on = false; for (const q of b.rooms) if (b.rooms.filter((o) => o.on).length < b.rooms.length * 0.45 && b.rooms.filter((o) => !o.on).length > 1) q.on = true;
  return goal;
}
export function level(b: Yard, kind: Outside, step: number, code: string, goal: Goal, name: string, place: string, o: Pick<Level, 'deep' | 'safe' | 'exits' | 'start' | 'bounds' | 'building' | 'out'> & { police?: Level['police'] }): Level {
  const n = b.guards.length, k = b.hostages.length, low = (v: number) => (NUM[v] ?? String(v)).toLowerCase(), brief = `${NUM[n] ?? n} men${k ? `, ${low(k)} ${k === 1 ? 'hostage' : 'hostages'}` : ''}.`;
  const tip: Record<Outside, string> = { train: 'Mind the tunnels.', site: 'Mind the edges.', docks: 'Nobody looks in the water. None of them can swim.', fair: 'The music covers a lot.', road: 'Stay off the road.', theatre: 'The show\u2019s still on. Nobody will shoot in front of the audience.', mech: 'Jump off and you\u2019ve left.', zoo: 'The animals haven\u2019t been fed.', blimp: '', prison: 'Some of the cells are taken.' };
  const F = goal.v && FOES[goal.v]; if (F) return { ...level(b, kind, step, code, { ...goal, v: undefined }, F.place, F.place, o), goal, them: F.them, call: F.tip };
  return { id: code, name, place, them: THEM[kind], sort: kind, danger: step, goal, items: b.items, brief: brief + (o.police?.here ? ' Police outside.' : ''), call: `${brief} ${goal.secs ? dueLine(goal, b.items.length) : tip[kind]}`.trim(), solids: b.solids, panes: b.panes, doors: b.doors, rooms: b.rooms, balconies: b.balconies, stairs: b.stairs, spans: b.spans, pipes: b.pipes, guards: b.guards, hostages: b.hostages, props: b.props, plan: b.marks.join('.'), ...(kind === 'fair' ? { music: true } : {}), ...o };
}
/** Rooms there's no way of walking to. */
export function cutOff(l: Level): string[] {
  const on = (x: number, y: number) => l.spans.findIndex((q) => Math.abs(q.y - y) < 0.2 && x >= q.x0 - 0.35 && x <= q.x1 + 0.35), seen = new Set([on(l.safe.x, l.safe.y)]); for (let go = true; go; ) { go = false; for (const q of l.stairs) { const a = on(q.x0, q.y0), b = on(q.x1, q.y1); if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); go = true; } } }
  return l.rooms.filter((q) => !l.spans.some((o, k) => seen.has(k) && Math.abs(o.y - q.y1) < 0.2 && o.x0 < q.x1 - 0.5 && o.x1 > q.x0 + 0.5)).map((q) => q.name);
}
