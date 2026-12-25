import { Builder, DOOR, H, WALL, type GuardDef, type Kind, type Level, type Span } from './level';
/** Where you wake up if they'd rather have you alive: a police station, or somewhere the police don't know about. */
export type Jail = 'cells' | 'den';
export const JAILS: Jail[] = ['cells', 'den'];
export const isJail = (s: string): s is Jail => (JAILS as string[]).includes(s);
interface R { (): number; in: (a: number, b: number) => number; of: <X>(l: readonly X[]) => X; yes: (p: number) => boolean }
type Deco = [string, string, string[]];
const IN: Record<Jail, { cell: Deco; low: Deco[]; high: Deco[]; street: Deco[] }> = {
  cells: { cell: ['Cells', 'steel', ['lockers']], low: [['Custody', 'office', ['desk', 'cabinet', 'cooler']], ['Evidence', 'store', ['shelf', 'boxes', 'crates']], ['Lockers', 'tile', ['lockers', 'lockers']], ['Interview room', 'panel', ['table', 'clock']], ['Boiler room', 'store', ['boiler', 'crates']]],
    street: [['Front desk', 'lobby', ['seats', 'reception', 'plant']], ['Garage', 'bay', ['tyres', 'bench']], ['Briefing room', 'office', ['whiteboard', 'seats']]], high: [['Detectives', 'office', ['cubicle', 'cooler', 'cubicle']], ['Canteen', 'kitchen', ['table', 'fridge', 'table']], ['Records', 'store', ['cabinet', 'shelf', 'cabinet']], ['Inspector', 'panel', ['desk', 'art']]] },
  den: { cell: ['Back room', 'cave', ['crates']], low: [['Armoury', 'steel', ['crates', 'boxes', 'bench']], ['Bunks', 'bed', ['bed', 'lockers', 'bed']], ['Counting room', 'steel', ['cash', 'desk', 'safe']], ['Workshop', 'bay', ['bench', 'barrels']], ['Monitors', 'server', ['screens', 'desk']], ['Loot', 'store', ['art', 'crates', 'shelf']], ['Card room', 'library', ['cards', 'sofa']], ['Tunnel', 'cave', ['barrels', 'crates']]],
    street: [['Launderette', 'tile', ['washer', 'washer', 'basket', 'washer']]], high: [] },
};
const WIDE: Record<string, number> = { bed: 1.4, sofa: 1.3, table: 1.2, reception: 1.4, bench: 1.1, cards: 1.2, boxes: 1, cubicle: 1.2, seats: 1.2, screens: 1, boiler: 0.9, crates: 1 }, UP = new Set(['art', 'clock', 'whiteboard']);
const near = (v: number) => Math.round(v * 10) / 10, WEIGH: Record<Kind, number> = { thug: 1, gun: 1.5, look: 1.5, shot: 2, taker: 2, snipe: 2 };
/** How many men it takes to keep hold of you. Fewer than usual: you're hurt, and you didn't choose to be here. */
export const watch = (step: number) => 5 + step * 1.2;
export function lockup(kind: Jail, r: R, step: number, code: string): Level {
  const b = new Builder(), I = IN[kind], law = kind === 'cells', W = near(law ? r.in(25, 30) : r.in(24, 29)), D = law ? 2 : 3, up = law ? 2 : 1, y = (f: number) => near(-f * H), spans: Span[] = [], props: Level['props'] = [], used = new Set<string>(), guards: GuardDef[] = [];
  const shaft = W - 2.8, s0 = law ? 0 : near(r.in(3, 6)), s1 = law ? W - 3.4 : near(s0 + r.in(10, 12)); // the bit you can see from the street
  b.box('ground', -40, 0, 0, D * H + 8); b.box('ground', W, 0, W + 40, D * H + 8); b.box('ground', 0, D * H, W, D * H + 8);
  for (let f = 0; f > -D; f--) b.slab(0, f > 1 - D ? shaft : W, y(f)); b.skylight(shaft, W, 0); // a shaft with a grating at the top, down as far as the floor above yours
  // ---- stairs, one flight a floor, never one above another
  const stairs: Level['stairs'] = [], far = 0.9; let left = false; // you're at the left-hand end, so the first flight is at the other
  for (let f = -D; f < up - 1; f++) { const lo = f + 1 >= 0 ? s0 + 1.6 : 1.8, hi = f + 1 >= 0 ? s1 - 1.6 : shaft - 1, mid = (lo + hi) / 2, x = near(left ? r.in(lo, Math.max(lo, mid - 2.8)) : r.in(mid + 0.2, Math.max(mid + 0.2, hi - 2.8))), t = r.yes(0.5); stairs.push({ x0: t ? x : x + 2.6, x1: t ? x + 2.6 : x, y0: y(f), y1: y(f + 1) }); left = !left; }
  const flights = (f: number) => stairs.filter((s) => Math.abs(s.y0 - y(f)) < 0.1 || Math.abs(s.y1 - y(f)) < 0.1).map((s) => [Math.min(s.x0, s.x1) - far, Math.max(s.x0, s.x1) + far]);
  const areas: { f: number; x0: number; x1: number; men: number }[] = [], furnish = (f: number, x0: number, x1: number, sw: number, l: string[], keep = x0) => { const took: number[][] = []; for (const k of l) for (let i = 0; i < 14; i++) { const h = WIDE[k] ?? 0.65; if (x1 - keep < h * 2 + 0.6) break; const c = near(r.in(keep + h + 0.2, x1 - h - 0.2)); if ((!UP.has(k) && flights(f).some(([a, q]) => c + h > a && c - h < q)) || took.some(([a, q]) => c + h > a && c - h < q) || Math.abs(c - sw) < h + 0.2) continue; took.push([c - h, c + h]); props.push({ k, x: c, y: y(f) }); break; } };
  const cell = near(r.in(8, 9.4));
  for (let f = -D; f < up; f++) {
    const top = f >= 0, x0 = top ? s0 : -WALL, x1 = top ? s1 - WALL : W, cuts: number[] = f === -D ? [cell] : [];
    for (let t = 0; t < 60 && cuts.length < (x1 - x0 > 20 ? 2 : 1); t++) { const x = near(r.in(x0 + 5, (top ? x1 : shaft) - 5)); if (cuts.some((c) => Math.abs(c - x) < 5.2) || flights(f).some(([a, q]) => x + WALL > a && x < q)) continue; cuts.push(x); }
    cuts.sort((a, c) => a - c); cuts.forEach((x) => b.door(x, y(f)));
    const xs = [x0, ...cuts, x1]; for (let i = 0; i + 1 < xs.length; i++) {
      const a = near(xs[i] + WALL), c = near(xs[i + 1]), mine = f === -D && i === 0, l = f > 0 ? I.high : top ? I.street : I.low, d = mine ? I.cell : l.find((q) => !used.has(q[0]) && r.yes(0.4)) ?? l.find((q) => !used.has(q[0])) ?? r.of(l); used.add(d[0]);
      const sw = near(mine ? c - 0.6 : r.yes(0.5) ? a + 0.6 : c - 0.6); b.room(d[0], y(f), a, c, sw, mine || r.yes(0.55), d[1]); furnish(f, a, c, sw, d[2], mine ? a + 4.4 : a); if (c - a > 3 && !mine) areas.push({ f, x0: a, x1: c, men: 0 });
    }
    if (!top) spans.push({ y: y(f), x0: 0.6, x1: f === -D || f === 1 - D ? W - 0.6 : shaft - 0.4 });
  }
  // ---- the part above ground
  b.door(s0, 0); b.door(s1 - WALL, 0); for (let f = 1; f < up; f++) { b.slab(s0, s1, y(f)); b.window(s0, y(f)); b.window(s1 - WALL, y(f)); spans.push({ y: y(f), x0: s0 + 0.6, x1: s1 - 0.6 }); } b.slab(s0, s1, y(up)); spans.push({ y: y(up), x0: s0 + 0.4, x1: s1 - 0.4 });
  spans.push({ y: 0, x0: -11.4, x1: shaft - 0.3 }, { y: 0, x0: W + 0.3, x1: W + 11.4 });
  // ---- who's in
  const post = (kind: Kind, f: number, x0: number, x1: number, wait = r.in(1.6, 3)) => { const x = near(r.in(x0, x1)); guards.push({ kind, x, y: y(f), f: r.yes(0.5) ? 1 : -1, a: near(x0), b: near(x1), wait: near(wait) }); };
  post('thug', -D, 4.2, cell - 0.9, r.in(2.4, 3.2)); guards[0].x = near(cell - 1); guards[0].f = 1; // the one keeping an eye on you
  let cost = 1; const door = areas.find((a) => a.f === 0)!; door.men++; post(step > 2 ? 'shot' : 'gun', 0, door.x0 + 1, Math.min(door.x1 - 0.9, door.x0 + 5)); cost += WEIGH[guards[1].kind];
  for (let t = 0; t < 60 && cost < watch(step) - 0.6; t++) { const a = areas.slice().sort((p, q) => p.men * 9 - q.men * 9 + (q.x1 - q.x0 - p.x1 + p.x0) * 0.4 + (r() - 0.5) * 7)[0], room = watch(step) - cost, k: Kind = room < 1.4 ? 'thug' : step > 2 && room >= 2 && r.yes(0.15) ? 'shot' : r.yes(law ? 0.55 : 0.35) ? 'thug' : 'gun', max = a.x1 > shaft && a.f < 0 && a.f > 1 - D ? shaft - 0.6 : a.x1 - 0.9; if (max - a.x0 < 2.4 || a.men > 1) { a.men++; continue; } a.men++; const n = near(r.in(a.x0 + 0.9, Math.max(a.x0 + 0.9, max - 6))); post(k, a.f, n, near(Math.min(max, n + r.in(3, 7)))); cost += WEIGH[k]; }
  if (b.rooms.every((q) => q.on)) b.rooms[1].on = false;
  const name = law ? r.of(['Harrow Street police station', 'Dock Road police station', 'Finch Lane police station']) : 'Somewhere underground';
  return { solids: b.solids, panes: b.panes, doors: b.doors, rooms: b.rooms, balconies: [], id: code, name, place: law ? name : 'a gang hideout', them: law ? 'police officers' : 'kidnappers', jail: kind, goal: { k: 'out', what: '' }, items: [], danger: step, brief: 'Tied to a chair.', call: law ? 'Under arrest, two floors down.' : 'Tied to a chair, three floors down.', deep: D * H,
    stairs, spans, pipes: [{ x: W - 0.31, y0: 0.45, y1: (D - 1) * H, side: 1 }], guards, hostages: [], safe: { x: -6, y: 0 }, exits: [{ x: -9.5, y: 0 }, { x: W + 9.5, y: 0 }], start: { x: 1.9, y: D * H }, bounds: { x0: -12.5, y0: y(up) - 12, x1: W + 12.5, y1: D * H + 3 }, building: { x0: 0, y0: y(up), x1: W, y1: 0 }, props };
}
/** Anything wrong with it that can be told by looking. */
export function snags(l: Level): string[] {
  const out: string[] = [], at = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3), seen = new Set([at(l.start.x, l.start.y)]);
  for (let more = true; more; ) { more = false; for (const s of l.stairs) { const a = at(s.x0, s.y0), b = at(s.x1, s.y1); if (a < 0 || b < 0) return ['stairs lead nowhere']; if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); more = true; } } }
  if (!l.spans.some((s, i) => s.y === 0 && seen.has(i))) out.push('no way out'); for (const g of l.guards) if (!seen.has(at(g.x, g.y)) || g.b - g.a < 1) out.push('a man who can\u2019t get to you');
  for (const s of l.stairs) { for (const d of l.doors) if ((Math.abs(d.y - s.y0) < 0.1 && Math.abs(d.x - s.x0) < 0.7) || (Math.abs(d.y - s.y1) < 0.1 && Math.abs(d.x - s.x1) < 0.7)) out.push('stairs in a doorway'); if (Math.abs(s.y0 - l.start.y) < 0.1 && l.solids.some((q) => q.k === 'wall' && Math.abs(q.y1 - (s.y0 - DOOR)) < 0.1 && q.x1 > Math.min(s.x0, s.x1) && q.x0 < Math.max(s.x0, s.x1))) out.push('stairs through a wall'); }
  if (l.rooms.some((q) => q.x1 - q.x0 < 3)) out.push('a cupboard'); if (l.guards.length < 4) out.push('too few men'); return out;
}
