import { SLOWER, deal, DOOR, H, outer, walled, type Breach, type GuardDef, type Level, type Rect, type Siege } from './level';
import { segBox } from './geom';
import { things } from './wreck';
/** Any ordinary building, turned inside out: you and somebody who saw something are in it, and everyone who was in it is on the way. */
type R = () => number;
/** Who it is, and why anybody would mind. */
export const WITNESS: Record<string, [who: string, why: string][]> = {
  flats: [['neighbour', 'The neighbour saw it all from the window.'], ['caretaker', 'The caretaker found the body.']],
  bank: [['cashier', 'The cashier saw them with their masks off.'], ['bank manager', 'The bank manager knows whose money it was.']],
  depot: [['night watchman', 'The night watchman wrote down the number plate.'], ['driver', 'The driver knows what was in the boxes.']],
  tower: [['accountant', 'The accountant kept both sets of books.'], ['cleaner', 'The cleaner went through the bins.']],
  house: [['housekeeper', 'The housekeeper heard everything.'], ['gardener', 'The gardener dug something up.']],
  museum: [['guide', 'The guide knows which one\u2019s the fake.'], ['restorer', 'The restorer painted the fake.']],
  club: [['singer', 'The singer\u2019s ready to talk.'], ['barman', 'The barman listens to everybody.']],
  hospital: [['patient', 'The patient\u2019s woken up, and remembers.'], ['night nurse', 'The night nurse dug the bullet out.']],
};
const TALL = 1.75;
/** Nothing solid between here and there. */
const open = (l: Level, x0: number, y0: number, x1: number, y1: number, but?: (s: Rect) => boolean) => !l.solids.some((s) => !(but && but(s)) && segBox(x0, y0, x1 - x0, y1 - y0, s) < 1) && !l.doors.some((d) => segBox(x0, y0, x1 - x0, y1 - y0, { x0: d.x - 0.08, x1: d.x + 0.08, y0: d.y - d.h, y1: d.y }) < 1);
const spanAt = (l: Level, x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.35 && x <= s.x1 + 0.35);
/** Everywhere you can walk to from there, doors and stairs and all. */
export function reach(l: Level, x: number, y: number): Set<number> {
  const got = new Set<number>(), todo = [spanAt(l, x, y)]; while (todo.length) { const n = todo.pop()!; if (n < 0 || got.has(n)) continue; got.add(n); for (const s of l.stairs) { const a = spanAt(l, s.x0, s.y0), b = spanAt(l, s.x1, s.y1); if (a === n) todo.push(b); if (b === n) todo.push(a); } } return got;
}
/** The buildings either side: where the edge of the roof is, and how high. */
export const beside = (l: Level, side: number) => l.solids.filter((s) => s.k === 'out' && s.y1 > -0.1 && (side < 0 ? s.x1 <= l.building.x0 + 0.1 : s.x0 >= l.building.x1 - 0.1)).sort((a, b) => (side < 0 ? b.x1 - a.x1 : a.x0 - b.x0))[0];
/** Places there's a way in from outside, above the street: a window, or the edge of anything flat. `x`, `y`: where the end of a ladder goes. */
function sills(l: Level, side: number, inside: Set<number>): { x: number; y: number; in: { x: number; y: number }; pane?: number }[] {
  const out: { x: number; y: number; in: { x: number; y: number }; pane?: number }[] = [], ok = (x: number, y: number) => inside.has(spanAt(l, x, y));
  l.panes.forEach((p, i) => { const y = p.y1 + 0.3, x = (p.x0 + p.x1) / 2, to = { x: x - side * 0.8, y }; if (p.flat || y > -1 || !outer(l.rooms, p) || !ok(to.x, y)) return; const o = l.rooms.some((r) => walled(r) && x + side * 0.7 > r.x0 && x + side * 0.7 < r.x1 && p.y1 - 0.6 > r.y0 && p.y1 - 0.6 < r.y1); if (!o) out.push({ x: x + side * 0.2, y: y - 0.32, in: to, pane: i }); });
  for (const s of l.solids) if (s.k === 'slab' && s.y0 < -1) { const x = side < 0 ? s.x0 : s.x1, to = { x: x - side * 0.6, y: s.y0 }; if (ok(to.x, to.y) && open(l, x + side * 0.05, s.y0 - 0.2, x + side * 0.4, s.y0 - 0.2) && open(l, x - side * 0.5, s.y0 - 0.15, x + side * 0.3, s.y0 - 0.15) && open(l, to.x, to.y - 0.15, to.x, to.y - TALL)) out.push({ x: x + side * 0.02, y: s.y0, in: to }); }
  return out;
}
/** Every way in there is, for somebody with a van and a ladder. */
export function breaches(l: Level, inside: Set<number>): Breach[] {
  const out: Breach[] = [], B = l.building;
  for (const side of [-1, 1]) {
    const n = beside(l, side); if (!n) continue; const edge = side < 0 ? n.x1 : n.x0, walls = l.solids.filter((s) => s.k === 'wall' && s.y1 > -DOOR - 0.1 && s.y1 <= 0.01).map((s) => (s.x0 + s.x1) / 2), ds = l.doors.map((d, i) => ({ d, i })).filter(({ d }) => Math.abs(d.y) < 0.05).sort((a, b) => (b.d.x - a.d.x) * side)[0];
    if (ds && !walls.some((x) => (x - ds.d.x) * side > 0.3) && inside.has(spanAt(l, ds.d.x + side * 0.8, 0))) out.push({ k: 'door', side, x0: ds.d.x + side * 0.7, y0: 0, x1: ds.d.x, y1: 0, in: { x: ds.d.x - side * 0.8, y: 0 }, door: ds.i });
    for (const q of sills(l, side, inside)) {
      const up = -q.y, foot = near2(q.x + side * (0.35 + up * 0.27)); // against the wall, from the street
      if (up > 2 && up < 2 * H + 0.5 && (edge - foot) * side > 0.5 && inside.has(spanAt(l, foot, 0)) && [0.02, 0.5, 1.0].every((k) => open(l, foot + side * k, -0.1, q.x + side * (0.1 + k), q.y - 0.1)) && !l.pipes.some((p) => p.y1 > -0.5 && Math.abs(p.x - foot) < 0.4)) out.push({ k: 'ladder', side, x0: foot, y0: 0, x1: q.x, y1: q.y, in: q.in, pane: q.pane });
      const Y = n.y0, X = edge + side * 0.25, dx = Math.abs(edge - q.x), dy = q.y - Y; // across, from next door
      if (Math.abs(dy) < Math.min(2.6, dx * 0.42) && dx > 2 && dx < 10.5 && [0.1, 0.9, TALL].every((k) => open(l, X, Y - k, q.x + side * 0.1, q.y - k)) && open(l, X, Y - 0.9, X + side * 9, Y - 0.9)) out.push({ k: 'plank', side, x0: X, y0: Y, x1: q.x, y1: q.y, in: q.in, pane: q.pane });
    }
  }
  return out.filter((q) => q.k === 'door' || (q.x1 > B.x0 - 4 && q.x1 < B.x1 + 4));
}
const near2 = (n: number) => Math.round(n * 100) / 100;
/** Every door they could use, and a couple of the more athletic ways, no two of them on top of each other. */
function choose(r: R, all: Breach[]): Breach[] {
  const out = all.filter((q) => q.k === 'door'), far = (q: Breach) => out.every((o) => o.k === 'door' || Math.hypot(o.x1 - q.x1, o.y1 - q.y1) > 3 && (o.k !== q.k || o.side !== q.side)); for (const k of deal(r, ['ladder', 'plank'] as const)) for (const q of deal(r, all.filter((o) => o.k === k)).slice(0, 9)) if (out.length < 5 && far(q)) out.push(q); return out;
}
/** Null if the place won't do. */
/** They all come at you, so fewer of them is plenty. */
const MOST = 9;
export function besiege(l: Level, r: R): Level | null {
  const roll = r(), said = WITNESS[l.sort ?? '']; if (!said || !l.guards.length) return null;
  // somewhere to be: a proper room, off the street, and as far from the ways in as can be had
  const D = things(l), rooms = l.rooms.map((q, i) => ({ q, i })).filter(({ q }) => walled(q) && q.x1 - q.x0 > 4.2 && spanAt(l, (q.x0 + q.x1) / 2, q.y1) >= 0 && l.spans.some((s) => Math.abs(s.y - q.y1) < 0.1 && s.x0 < q.x0 + 0.8 && s.x1 > q.x1 - 0.8)); if (rooms.length < 3) return null;
  const best = deal(r, rooms).map(({ q, i }) => { const x = (q.x0 + q.x1) / 2, inside = reach(l, x, q.y1), all = breaches(l, inside); return { q, i, x, inside, all, kinds: new Set(all.map((o) => o.k)).size, far: Math.min(...all.map((o) => Math.abs(o.in.x - x) + Math.abs(o.in.y - q.y1) * 2.2)) }; }).filter((o) => o.all.length > 2 && o.kinds > 1).sort((a, b) => b.kinds - a.kinds || Math.min(11, b.far) - Math.min(11, a.far))[0];
  if (!best) return null; const ways = choose(r, best.all); if (ways.length < 3 || !ways.some((w) => w.k === 'door') || !ways.some((w) => w.k !== 'door')) return null;
  for (const side of [-1, 1]) if (ways.some((w) => w.side === side && w.k !== 'plank') && !ways.some((w) => w.side === side && w.k === 'door')) for (let i = ways.length - 1; i >= 0; i--) if (ways[i].side === side && ways[i].k === 'ladder') ways.splice(i, 1); // with the ladder gone they'd be stuck out there
  if (ways.length < 3) return null;
  const { q } = best, clearOf = (x: number) => !D.some((t) => t.y1 > q.y1 - 0.3 && t.x1 - t.x0 > 0.7 && Math.abs(t.y - q.y1) < 0.2 && x > t.x0 - 0.1 && x < t.x1 + 0.1), spots = [0, 0.8, -0.8, 1.6, -1.6, 2.2, -2.2].map((d) => best.x + d).filter((x) => x > q.x0 + 0.8 && x < q.x1 - 0.8), at = { x: near2(spots.find(clearOf) ?? best.x), y: q.y1 }, side = at.x + 1.3 < q.x1 - 0.6 ? 1 : -1;
  const men: GuardDef[] = l.guards.filter((g) => !g.fake && !g.off).slice(0, MOST).map((g) => ({ ...g, kind: g.kind === 'taker' || g.kind === 'snipe' ? 'gun' : g.kind === 'look' ? 'thug' : g.kind })), order = deal(r, men.map((_, i) => i)).sort((a, b) => +(men[a].kind === 'shot') - +(men[b].kind === 'shot')); // whoever's got the shotgun comes last
  const n = men.length, waves = n < 5 ? 2 : n < 9 ? 3 : 4, size = Array.from({ length: waves }, (_, i) => Math.floor(n / waves) + (i >= waves - (n % waves) ? 1 : 0)), S: Siege = { who: '', why: '', at, ways, waves: [], quiet: 35 }; let used: number[] = [], k = 0;
  for (const m of size) { const split = m > 2 || (m > 1 && S.waves.length > 0) ? 2 : 1, wave: Siege['waves'][0] = []; for (let j = 0; j < split; j++) { const left = ways.map((_, i) => i).filter((i) => !wave.some((p) => p.way === i)), fresh = left.filter((i) => !used.includes(i)), way = deal(r, fresh.length ? fresh : left)[0]; used = [...(fresh.length > 1 ? used : []), way]; wave.push({ way, men: [] }); } for (let i = 0; i < m; i++) wave[i % split].men.push(order[k++]); S.waves.push(wave); }
  const [who, why] = said[Math.floor(roll * said.length)]; S.who = who; S.why = why;
  return { ...l, props: l.props.slice(), goal: { k: 'keep', what: `the ${who}` }, items: [], guards: men.map((g) => ({ ...g, x: at.x, y: at.y, a: at.x, b: at.x })), hostages: [at], police: l.police && { ...l.police, here: false }, start: { x: near2(at.x + side * 1.2), y: at.y }, siege: S, brief: `${why} ${count(n)} men on their way.`, call: `${why} ${count(n)} men on their way.${SLOWER}` };
}
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen'], count = (n: number) => NUM[n] ?? String(n);
