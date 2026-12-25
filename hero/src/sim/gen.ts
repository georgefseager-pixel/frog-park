import { Builder, H, LEVELS, WALL, type GuardDef, type Kind, type Level, type Solid, type Span, type Spot, type Stair } from './level';
import { waysIn } from './ways';
/** Buildings made by rule, from a code like "flats-7k3f-2": what sort, which one, and how dangerous. The same code always gives the same building. */
export type Sort = 'flats' | 'bank' | 'depot' | 'tower';
export const SORTS: Sort[] = ['flats', 'bank', 'depot', 'tower'];
/** Danger allowed for each call of the night. Mercer Street scores 8.5, the bank 10.5 and the flats 12. */
export const BUDGET = [7, 9, 10.5, 12, 13.5, 15];
export const WEIGHT: Record<Kind, number> = { thug: 1, gun: 1.5, look: 1.5, shot: 2, taker: 2 };
export const danger = (l: Level) => l.guards.reduce((a, g) => a + WEIGHT[g.kind], 0);
const CODE = /^(flats|bank|depot|tower)-([0-9a-z]{1,6})-([0-5])$/;
export const isCode = (s: string) => CODE.test(s);
export const newCode = (sort: Sort, step: number, rnd: () => number) => `${sort}-${Math.floor(rnd() * 36 ** 4).toString(36).padStart(4, '0')}-${Math.max(0, Math.min(BUDGET.length - 1, step))}`;
/** Any building, hand-made or not, by its id. */
export const levelOf = (id: string): Level => (isCode(id) ? generate(id) : (LEVELS[id] ?? LEVELS.mercer)());

const mulberry = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
type R = { (): number; in(a: number, b: number): number; of<X>(l: readonly X[]): X; yes(p: number): boolean };
const dice = (seed: number): R => { const r = mulberry(seed); return Object.assign(() => r(), { in: (a: number, b: number) => a + r() * (b - a), of: <X>(l: readonly X[]) => l[Math.floor(r() * l.length)], yes: (p: number) => r() < p }); };
const near = (v: number, s = 0.1) => Math.round(v / s) * s;
const last = new Map<string, Level>();
export function generate(code: string): Level {
  const had = last.get(code); if (had) return had; const m = CODE.exec(code)!, seed = parseInt(m[2], 36), step = +m[3]; let lv: Level | null = null;
  for (let k = 0; k < 60; k++) { const q = draft(m[1] as Sort, dice(seed * 977 + k * 7919 + step * 31 + SORTS.indexOf(m[1] as Sort) * 104729), step, code); lv = q; if (!faults(q).length && waysIn(q, 3).size >= 3) break; }
  if (last.size > 40) last.clear(); last.set(code, lv!); return lv!;
}

const STREET = ['Larkin', 'Dorsey', 'Penhallow', 'Quill', 'Ashby', 'Marlowe', 'Tanner', 'Bellweather', 'Cutter', 'Sable', 'Finch', 'Harrow', 'Osprey', 'Vesper', 'Lantern', 'Orchard', 'Pike', 'Garnet', 'Hollis', 'Wick'];
const TITLE: Record<Sort, (r: R, s: string) => [string, string]> = { // on the card, and in the paper
  flats: (r, s) => { const n = `${s} ${r.of(['Flats', 'Court', 'House', 'Buildings', 'Mansions'])}`; return [n, n]; }, bank: (r, s) => { const n = `${s} ${r.of(['Savings', 'Trust', 'Credit Union', 'Mutual', '& Sons Bank'])}`; return [n, n]; },
  depot: (r, s) => { const n = `${s} ${r.of(['Freight', 'Cold Storage', 'Depot', 'Haulage', 'Wharf'])}`; return [n, n]; }, tower: (r, s) => { const n = `${s} Street`; return [`${Math.floor(r.in(2, 99))} ${n}`, n]; },
};
const THEM: Record<Sort, string> = { flats: 'gang members', bank: 'robbers', depot: 'smugglers', tower: 'gunmen' };
type Deco = [name: string, style: string, lit: number, props: string[]];
const ROOMS: Record<Sort, { ground: Deco[]; upper: Deco[]; hall: Deco; under: Deco }> = {
  flats: { hall: ['Landing', 'lobby', 0.8, []], under: ['Cellar', 'store', 0.3, ['crates', 'shelf', 'crates']], ground: [['Laundry', 'bay', 0.4, ['crates', 'shelf']], ['Entrance', 'lobby', 0.9, ['plant', 'art']], ['Bike store', 'store', 0.3, ['crates']]], upper: [['Flat', 'pent', 0.7, ['sofa', 'tv', 'plant', 'art']], ['Flat', 'bed', 0.4, ['bed', 'art', 'shelf']], ['Flat', 'office', 0.6, ['desk', 'shelf', 'plant']], ['Flat', 'gallery', 0.7, ['art', 'sofa', 'desk']]] },
  bank: { hall: ['Banking hall', 'lobby', 1, ['counter', 'plant', 'counter', 'art']], under: ['Vault', 'store', 0.9, ['cash', 'safe', 'cash', 'safe']], ground: [['Back office', 'office', 0.7, ['desk', 'shelf', 'desk']], ['Deposit room', 'bay', 0.4, ['safe', 'crates']]], upper: [['Manager', 'pent', 0.8, ['desk', 'art', 'sofa']], ['Staff room', 'bed', 0.3, ['sofa', 'plant']], ['Records', 'store', 0.3, ['shelf', 'shelf']]] },
  depot: { hall: ['Loading hall', 'bay', 0.8, ['van', 'crates', 'crates']], under: ['Cold store', 'store', 0.4, ['crates', 'crates', 'shelf']], ground: [['Goods in', 'store', 0.5, ['crates', 'shelf']], ['Workshop', 'bay', 0.7, ['desk', 'crates']]], upper: [['Site office', 'office', 0.8, ['desk', 'shelf', 'plant']], ['Tea room', 'bed', 0.4, ['sofa', 'tv']], ['Stock', 'store', 0.3, ['shelf', 'crates', 'shelf']]] },
  tower: { hall: ['Lobby', 'lobby', 0.9, ['desk', 'plant', 'art']], under: ['Boiler room', 'store', 0.3, ['crates', 'shelf']], ground: [['Post room', 'office', 0.5, ['shelf', 'desk']], ['Storage', 'store', 0.2, ['crates', 'crates']], ['Garage', 'bay', 0.8, ['van']]], upper: [['Office', 'office', 0.7, ['desk', 'desk', 'plant']], ['Archive', 'store', 0.2, ['shelf', 'shelf']], ['Gallery', 'gallery', 0.8, ['art', 'statue', 'art']], ['Suite', 'pent', 0.8, ['sofa', 'art', 'safe']], ['Bedroom', 'bed', 0.3, ['bed', 'plant']]] },
};
interface Area { floor: number; x0: number; x1: number; room: number; men: number; held: number }
type Gap = [number, number];

/** One attempt. The front door is always on the left here; half of them are flipped at the end. */
function draft(sort: Sort, r: R, step: number, code: string): Level {
  const b = new Builder(), D = ROOMS[sort], late = step >= 2, y = (i: number) => (i === 0 ? 0 : -i * H);
  const W = near(sort === 'flats' ? r.in(17, 21) : sort === 'bank' ? r.in(29, 34) : sort === 'depot' ? r.in(27, 33) : r.in(20, 27), 0.5);
  const n = sort === 'flats' ? (late ? r.of([4, 5]) : r.of([3, 4])) : sort === 'bank' ? r.of([2, 2, 3]) : sort === 'depot' ? r.of([2, 2, 3]) : late ? r.of([4, 5]) : r.of([3, 4]);
  const base = r.yes(sort === 'bank' ? 0.85 : sort === 'depot' ? 0.4 : 0.25), lo = base ? -1 : 0, bx0 = near(r.in(5, 8)), bx1 = near(W - r.in(1.5, 5));
  // ---- the big shapes: a hall two floors high, or a hole between two floors
  const gaps = new Map<number, Gap>(); let hall = 0, mezz = 0;
  if (sort === 'bank' || (sort === 'depot' && r.yes(0.85))) { mezz = near(r.in(5, 6.4)); hall = near(W * r.in(0.46, 0.6)); gaps.set(1, [mezz, hall]); }
  else if (sort === 'tower' && r.yes(0.6)) { const i = 1 + Math.floor(r() * (n - 1)), a = near(W * r.in(0.4, 0.5)); gaps.set(i, [a, a + 3.2]); }
  // ---- stairs: they swap sides, so the way up crosses each floor; where a floor is split, each part gets its own
  const stairs: (Stair & { i: number })[] = [], core = near(W / 2 - 1.3 + r.in(-1, 1)), turn = r.yes(0.5); let left = r.yes(0.5);
  const flight = (i: number, a: number, c: number) => { const x = near(r.in(a, Math.max(a, c - 2.6))), f = sort === 'flats' ? turn : r.yes(0.5); stairs.push({ i, x0: f ? x : x + 2.6, x1: f ? x + 2.6 : x, y0: y(i), y1: y(i + 1) }); };
  const skyRoof = n === 2 || r.yes(0.7), upTop = r.yes(late ? 0.75 : 0.45), top = upTop ? n : n - 1;
  for (let i = lo; i < top; i++) {
    const g = gaps.get(i + 1), h = gaps.get(i), min = i < 0 ? bx0 + 1 : 1.4, max = i < 0 ? bx1 - 1 : W - 1.4;
    if (sort === 'flats' && i >= 0) { flight(i, core, core + 2.6); continue; }
    if (g) { flight(i, min, g[0] - 0.9); flight(i, g[1] + 1.2, max); continue; }
    left = r.yes(0.75) ? !left : left; const mid = h ? 0 : W / 2; if (left) flight(i, min, h ? h[0] - 0.9 : mid - 1); else flight(i, h ? h[1] + 1.2 : mid + 1, max);
  }
  const zones = (f: number): Gap[] => stairs.filter((s) => s.i === f || s.i + 1 === f).map((s) => [Math.min(s.x0, s.x1) - 0.85, Math.max(s.x0, s.x1) + 0.55]);
  // ---- walls between rooms
  const cuts = (f: number): number[] => {
    if (f < 0) return []; if (sort === 'flats') return [near(core - 1.6), near(core + 4)];
    const out: number[] = [], from = hall && f <= 1 ? hall : 0, z = zones(f), g = gaps.get(f), above = gaps.get(f + 1); if (from) out.push(from);
    for (let t = 0; t < 60 && out.length < Math.max(1, Math.round(W / 8.5)) - (from ? 0 : 1) + (from ? 1 : 0); t++) { const x = near(r.in(from + 4.6, W - 4.4)); if (x < from + 4.6 || x > W - 4.4 || out.some((q) => Math.abs(q - x) < 4.6) || z.some(([a, c]) => x + WALL > a && x < c) || (g && x + WALL > g[0] - 1 && x < g[1] + 1) || (above && !hall && x + WALL > above[0] && x < above[1])) continue; out.push(x); }
    return out.sort((a, c) => a - c);
  };
  // ---- ground, floors, roof
  const rx = near(W + r.in(7, 8.5)), hl = near(H * r.in(1.55, 2.9)), hr = near(H * r.in(1.2, 2.8));
  if (base) { b.box('ground', -40, 0, bx0, 14); b.box('ground', bx0, H, bx1, 14); b.box('ground', bx1, 0, W + 60, 14); b.slab(bx0, bx1, 0); } else b.box('ground', -40, 0, W + 60, 12);
  b.box('out', -20, -hl, -6, 0); b.box('out', rx, -hr, rx + 14, 0);
  const areas: Area[] = [], spans: Span[] = [], props: Level['props'] = [], used = new Set<string>();
  const deco = (l: Deco[]): Deco => { const q = l.filter((d) => !used.has(d[0]) || sort === 'flats'), d = r.of(q.length ? q : l); used.add(d[0]); return d; };
  const furnish = (f: number, x0: number, x1: number, sw: number, l: string[]) => {
    const wide: Record<string, number> = { van: 2, counter: 1.6, bed: 1.4, sofa: 1.3 }, busy = stairs.filter((s) => s.i === f).map((s): Gap => [Math.min(s.x0, s.x1) - 0.3, Math.max(s.x0, s.x1) + 0.3]), g = gaps.get(f); let x = x0 + r.in(0.3, 1); const order = l.slice().sort(() => r() - 0.5);
    for (let k = 0; x < x1 - 0.8 && k < 9 && order.length; k++) { const p = order[k % order.length], h = wide[p] ?? 0.8, c = x + h; if (c + h > x1 - 0.2) break; const flat = p === 'art'; if ((flat || !busy.some(([a, q]) => c + h > a && c - h < q)) && Math.abs(c - sw) > h + 0.15 && !(g && c + h > g[0] && c - h < g[1])) props.push({ k: p, x: near(c), y: y(f) }); x = c + h + r.in(0.5, 1.8); }
  };
  for (let f = lo; f < n; f++) {
    const c = cuts(f), g = gaps.get(f), xs = f < 0 ? [bx0 - WALL, bx1] : [0, ...c, W - WALL], tall = hall > 0 && f <= 1;
    if (f > 0) { if (g) { b.slab(0, g[0], y(f)); b.slab(g[1], W, y(f)); } else b.slab(0, W, y(f)); }
    if (f >= 0) c.forEach((x) => { if (tall && f === 1 && x === hall) b.window(x, y(f)); else b.door(x, y(f)); });
    for (let k = 0; k + 1 < xs.length; k++) {
      const x0 = near(xs[k] + WALL), x1 = near(xs[k + 1]); let room = b.rooms.length;
      if (tall && k === 0 && f === 1) room = b.rooms.findIndex((q) => q.name === D.hall[0]); // the gallery round the hall is part of it
      else {
        const d = f < 0 ? D.under : (tall && k === 0) || (sort === 'flats' && k === 1) ? D.hall : f === 0 && k === 0 && sort === 'tower' ? D.hall : deco(f === 0 ? D.ground : D.upper), sw = near(r.yes(0.5) ? x0 + 0.6 : x1 - 0.6), name = d[0] === 'Flat' ? `Flat ${f}${k ? 'B' : 'A'}` : d[0];
        b.room(name, y(f), x0, x1, sw, r.yes(d[2]), d[1], tall && k === 0 ? 2 * H : H); furnish(f, x0, x1, sw, d[3]);
      }
      const parts: Gap[] = g && x0 < g[0] && x1 > g[0] ? [[x0, g[0] - 0.4], [g[1] + 0.4, x1]] : [[x0, x1]]; for (const [a, q] of parts) if (q - a > 2.4) areas.push({ floor: f, x0: a, x1: q, room, men: 0, held: 0 });
    }
  }
  // ---- outside walls: windows mostly, a balcony or two, the odd blank
  const pipes: Level['pipes'] = [{ x: -5.69, y0: -hl, y1: 0, side: -1 }, { x: rx - 0.31, y0: -hr, y1: 0, side: 1 }], ends: Record<number, [number, number]> = {}; let high = [0, 0];
  b.door(0, 0); if (sort === 'depot' || r.yes(0.65)) b.door(W - WALL, 0); else if (r.yes(0.6)) b.window(W - WALL, 0); else b.wall(W - WALL, 0);
  for (let f = 1; f < n; f++) { ends[f] = [0.6, W - 0.6]; for (const s of [0, 1]) { const x = s ? W - WALL : 0; if (high[s] < 2 && r.yes(0.24)) { b.door(x, y(f)); b.balcony(s ? W : -3, s ? W + 3 : 0, y(f)); ends[f][s] = s ? W + 2.7 : -2.7; high[s] = f; } else if (n > 2 && r.yes(0.14)) b.wall(x, y(f)); else b.window(x, y(f)); } }
  high.forEach((f, s) => { if (f) { if (r.yes(0.75)) pipes.push({ x: s ? W + 3.32 : -3.32, y0: y(f), y1: 0, side: s ? -1 : 1 }); } else if (r.yes(s ? 0.6 : 0.3)) pipes.push({ x: s ? W + 0.31 : -0.31, y0: y(n), y1: 0, side: s ? -1 : 1 }); });
  // ---- the roof
  let sky: Gap | null = null; const hatch = upTop ? stairs[stairs.length - 1] : null, clearOf = (a: number, c: number, l: (Gap | null)[]) => l.every((q) => !q || c < q[0] || a > q[1]), hz: Gap | null = hatch && [Math.min(hatch.x0, hatch.x1) - 1.4, Math.max(hatch.x0, hatch.x1) + 1.4];
  const walls = b.solids.filter((s) => s.k === 'wall' && s.y1 <= y(n - 1) && s.y0 < y(n - 1) - 2).map((s): Gap => [s.x0 - 0.2, s.x1 + 0.2]);
  if (skyRoof) for (let t = 0; t < 30 && !sky; t++) { const x = near(r.in(2, W - 5)); if (clearOf(x, x + 2.8, [hz, ...walls])) sky = [x, x + 2.8]; }
  if (sky) { b.slab(0, sky[0], y(n)); b.slab(sky[1], W, y(n)); b.skylight(sky[0], sky[1], y(n)); } else b.slab(0, W, y(n));
  let hut: Gap | null = null; for (let t = 0; t < 12 && !hut && r.yes(0.8); t++) { const x = near(r.in(1, W - 3.4)); if (clearOf(x, x + 2.3, [hz && [hz[0] - 2.5, hz[1] + 2.5], sky])) hut = [x, x + 2.3]; } if (hut) b.box('hut', hut[0], y(n) - r.in(1.3, 2.4), hut[1], y(n));
  // ---- where people can walk
  const walk = (yy: number, a: number, c: number, holes: (Gap | null | undefined)[]) => { let l: Gap[] = [[a, c]]; for (const h of holes) if (h) l = l.flatMap(([p, q]): Gap[] => (h[1] < p || h[0] > q ? [[p, q]] : [[p, h[0] - 0.3], [h[1] + 0.3, q]])); for (const [p, q] of l) if (q - p > 0.8) spans.push({ y: yy, x0: p, x1: q }); };
  if (base) walk(H, bx0 + 0.4, bx1 - 0.4, []); walk(0, -5.6, rx - 0.4, []); for (let f = 1; f < n; f++) walk(y(f), ends[f][0], ends[f][1], [gaps.get(f)]); walk(y(n), 0.4, W - 0.4, [sky, hut]);
  // ---- the problem: who's in there, and where
  const guards: GuardDef[] = [], hostages: Spot[] = [], cost = () => guards.reduce((a, g) => a + WEIGHT[g.kind], 0), budget = BUDGET[step];
  const post = (kind: Kind, a: Area, lo_ = a.x0 + 0.9, hi = a.x1 - 0.9, wait = r.in(1.6, 3.4)) => { a.men++; const l = Math.max(a.x0 + 0.5, lo_), h = Math.min(a.x1 - 0.5, hi), x = r.in(l, h); guards.push({ kind, x: near(x), y: y(a.floor) + (a.floor < 0 ? 0 : 0), f: r.yes(0.5) ? 1 : -1, a: near(l), b: near(h), wait: near(wait) }); };
  const front = areas.find((a) => a.floor === 0)!; post(late && r.yes(0.6) ? 'shot' : 'gun', front, front.x0 + 1.6, front.x0 + r.in(4, 5.5), r.in(3, 5)); guards[0].f = -1; // the way in they expect you to use
  const withHeld = sort === 'bank' || sort === 'flats' || r.yes(0.45), wide = areas.filter((a) => a.x1 - a.x0 > 4 && a !== front && !(sort === 'flats' && b.rooms[a.room].name === 'Landing'));
  if (withHeld) {
    const far = wide.slice().sort((p, q) => Math.abs(q.floor) + (q.floor < 0 ? 1.5 : 0) - Math.abs(p.floor) - (p.floor < 0 ? 1.5 : 0)), main = sort === 'bank' && r.yes(0.5) ? front : r.of(far.slice(0, 3)), hold = (a: Area, k: number) => { const m = a === front ? a.x1 - 3 : r.in(a.x0 + 1.4, a.x1 - 1.4 - (k - 1) * 1.7); for (let i = 0; i < k; i++) hostages.push({ x: near(Math.min(a.x1 - 0.8, m + i * 1.7)), y: y(a.floor) }); a.held += k; return m; };
    const k = r.of(step ? [1, 2, 2] : [1, 2]), m = hold(main, k); b.rooms[main.room].on = true; if (step > 0 || sort === 'bank') post('taker', main, m + (k - 1) * 0.85 - 1.1, m + (k - 1) * 0.85 + 1.1, 4); else post('gun', main);
    const rest = wide.filter((a) => a !== main && a.floor !== main.floor); for (let i = 0; i < (step ? r.of([1, 2]) : r.of([0, 1])) && rest.length; i++) { const a = rest.splice(Math.floor(r() * rest.length), 1)[0]; hold(a, 1); if (!a.men) post(r.yes(0.6) ? 'gun' : 'thug', a); }
  }
  if (hatch) { const s = spans.find((q) => q.y === y(n) && hatch.x1 >= q.x0 - 0.3 && hatch.x1 <= q.x1 + 0.3); if (s && s.x1 - s.x0 > 3) guards.push({ kind: 'look', x: near((s.x0 + s.x1) / 2), y: y(n), f: r.yes(0.5) ? 1 : -1, a: near(Math.max(1.6, s.x0 + 0.6)), b: near(s.x1 - 0.6), wait: near(r.in(2.8, 3.8)) }); }
  for (let t = 0; t < 80 && cost() < budget - 0.6; t++) { // then fill the emptiest places, biggest first
    const l = areas.filter((a) => a.men < (a.x1 - a.x0 > 8 ? 2 : 1) && a.x1 - a.x0 > 3.4), a = (l.length ? l : areas).slice().sort((p, q) => p.men * 9 - q.men * 9 + (q.x1 - q.x0 - p.x1 + p.x0) * 0.5 + (r() - 0.5) * 7)[0], room = budget - cost(), kind: Kind = room < 1.4 ? 'thug' : late && room >= 2 && r.yes(0.14) ? 'shot' : r.yes(0.3) ? 'thug' : 'gun', L = a.x1 - a.x0 - 1.8, len = Math.min(L, r.in(3, 9)), s = a.x0 + 0.9 + r() * (L - len);
    post(kind, a, s, s + len); const nx = areas.find((q) => q !== a && q.floor === a.floor && Math.abs(q.x0 - WALL - a.x1) < 0.05); if (nx && !gaps.get(a.floor) && r.yes(0.22)) guards[guards.length - 1].b = near(nx.x0 + 1.6); // some rounds go through a door
  }
  // ---- somewhere dark to work from: at least one dark room with a window or balcony on to the street
  const edge = b.rooms.filter((q) => q.y1 < -1 && (q.x0 < 0.4 || q.x1 > W - 0.4) && !hostages.some((h) => h.y === q.y1 && h.x > q.x0 && h.x < q.x1)); if (edge.length && !edge.some((q) => !q.on)) r.of(edge).on = false;
  b.rooms[front.room].on = true; for (const q of b.rooms.slice().sort((a, c) => c.x1 - c.x0 - (a.x1 - a.x0))) if (b.rooms.filter((o) => o.on).length < b.rooms.length * 0.45 && b.rooms.filter((o) => !o.on).length > 1 && !q.on && !(edge.includes(q) && edge.filter((o) => !o.on).length < 2)) q.on = true; // never a building that's all dark
  const [name, place] = TITLE[sort](r, r.of(STREET)), men = guards.length, k = hostages.length, lk = guards.some((g) => g.kind === 'look'), sh = guards[0].kind === 'shot';
  const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'], num = (v: number) => NUM[v] ?? String(v), low = (v: number) => num(v).toLowerCase();
  const who = k ? `${num(k)} ${k === 1 ? 'hostage' : 'hostages'}, ringed in green, and ${low(men)} men.` : `${num(men)} men, and nobody else inside.`, tips = [guards.some((g) => g.kind === 'taker') && 'The man in the pale coat will shoot them if he sees you.', lk && 'The lookout on the roof has a radio.', sh && 'The front door has a shotgun behind it.', gaps.size && sort === 'tower' && 'There\u2019s a hole between two of the floors.', base && 'It goes down as well as up.', !sh && 'They\u2019re expecting you at the front door.'].filter((q): q is string => !!q), tip = r.of(tips);
  const lv: Level = { solids: b.solids, panes: b.panes, doors: b.doors, rooms: b.rooms, balconies: b.balconies, id: code, name, place, them: THEM[sort], danger: step, brief: `${num(men)} men${k ? `, ${low(k)} ${k === 1 ? 'hostage' : 'hostages'}` : ', no hostages'}.`, call: `${who} ${tip}`, deep: base ? H : 0,
    stairs: stairs.map(({ x0, x1, y0, y1 }) => ({ x0, x1, y0, y1 })), spans, pipes, guards, hostages, safe: { x: -4.6, y: 0 }, exits: [{ x: -14.4, y: -hl }, r.yes(0.5) ? { x: rx + 9, y: -hr } : { x: rx - 1.4, y: 0 }], start: { x: near(-r.in(9.6, 11)), y: -hl }, bounds: { x0: -19, y0: y(n) - 13, x1: rx + 13, y1: base ? 6 : 3 }, building: { x0: 0, y0: y(n), x1: W, y1: 0 }, props };
  return r.yes(0.5) ? flip(lv, W) : lv;
}
/** The same building the other way round. */
export function flip(l: Level, W: number): Level {
  const R2 = <X extends { x0: number; x1: number }>(q: X): X => ({ ...q, x0: W - q.x1, x1: W - q.x0 }), P = <X extends { x: number }>(q: X): X => ({ ...q, x: W - q.x });
  return { ...l, solids: l.solids.map(R2) as Solid[], panes: l.panes.map(R2), rooms: l.rooms.map((q) => ({ ...R2(q), sw: W - q.sw })), balconies: l.balconies.map(R2), spans: l.spans.map(R2), doors: l.doors.map(P), props: l.props.map(P), hostages: l.hostages.map(P), exits: l.exits.map(P), safe: P(l.safe), start: P(l.start), bounds: R2(l.bounds), building: R2(l.building),
    stairs: l.stairs.map((s) => ({ ...s, x0: W - s.x0, x1: W - s.x1 })), pipes: l.pipes.map((p) => ({ ...P(p), side: -p.side })), guards: l.guards.map((g) => ({ ...P(g), f: -g.f, a: W - g.b, b: W - g.a })) };
}
/** Everything wrong with a building that can be told just by looking. Nothing with a fault is ever used. */
export function faults(l: Level): string[] {
  const out: string[] = [], at = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3), seen = new Set([at(l.safe.x, 0)]), B = l.building;
  for (let more = true; more; ) { more = false; for (const s of l.stairs) { const a = at(s.x0, s.y0), b = at(s.x1, s.y1); if (a < 0 || b < 0) { out.push('stairs lead nowhere'); return out; } if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); more = true; } } }
  l.spans.forEach((s, i) => { if (!seen.has(i) && s.y > B.y0 + 0.1) out.push('a floor you can\u2019t walk to'); });
  for (const g of l.guards) { if (!seen.has(at(g.x, g.y))) out.push('a man you can\u2019t reach'); if (g.b - g.a < 1 || at(g.a, g.y) !== at(g.b, g.y)) out.push('a beat that can\u2019t be walked'); if (Math.hypot(g.x - l.start.x, g.y - l.start.y) < 9.8 || Math.min(Math.abs(g.a - l.start.x), Math.abs(g.b - l.start.x)) < 9.6) out.push('start in view'); }
  for (const h of l.hostages) if (!seen.has(at(h.x, h.y))) out.push('a hostage who can\u2019t leave');
  for (const s of l.stairs) for (const d of l.doors) if (Math.abs(d.y - s.y0) < 0.1 && Math.abs(d.x - s.x0) < 0.6) out.push('stairs in a doorway'); else if (Math.abs(d.y - s.y1) < 0.1 && Math.abs(d.x - s.x1) < 0.6) out.push('stairs in a doorway');
  const ways = l.panes.filter((p) => p.flat || Math.abs(p.x0 - B.x0) < 0.4 || Math.abs(p.x1 - B.x1) < 0.4).length + l.balconies.length; if (ways < 3) out.push('too few ways in');
  if (l.rooms.filter((q) => !q.on).length < 1) out.push('nowhere dark'); if (l.rooms.some((q) => q.x1 - q.x0 < 3.5)) out.push('a cupboard'); if (l.guards.length < 4) out.push('too few men');
  if (l.danger !== undefined && Math.abs(danger(l) - BUDGET[l.danger]) > 1.6) out.push('wrong danger'); if (new Set(l.guards.map((g) => g.y)).size < 2) out.push('all on one floor');
  return out;
}
