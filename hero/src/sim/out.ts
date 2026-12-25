
import { Builder, H, WALL, type Goal, type GoalKind, type GuardDef, type Kind, type Level, type Pipe, type Span, type Spot, type Stair } from './level';
import { PARTS, ROUND, SHIFT, TAR, type Big, type Cargo, type Ride, type Rig, type Vehicle } from './road';
/** Five places without much of a roof: a moving train, a building site, the docks, a funfair and a motorway. */
export type Outside = 'train' | 'site' | 'docks' | 'fair' | 'road';
export const OUTSIDE: Outside[] = ['train', 'site', 'docks', 'fair', 'road'];
export const isOutside = (s: string): s is Outside => (OUTSIDE as string[]).includes(s);
interface R { (): number; in: (a: number, b: number) => number; of: <X>(l: readonly X[]) => X; yes: (p: number) => boolean }
type Deco = [name: string, style: string, lit: number, props: string[]];
/** Rooms with no walls: you can see the sky. */
export const OPEN = new Set(['raw', 'deck', 'yard', 'midway', 'wagon']);
const near = (v: number) => Math.round(v * 10) / 10, WEIGH: Record<Kind, number> = { thug: 1, gun: 1.5, look: 1.5, shot: 2, taker: 2, snipe: 2 }, BUDGET = [7, 9, 10.5, 12, 13.5, 15];
const GOALS: Record<Outside, GoalKind[]> = { train: ['steal', 'boss', 'free', 'bomb', 'clear'], site: ['boss', 'bomb', 'free', 'clear'], docks: ['steal', 'boss', 'free', 'steal', 'clear'], fair: ['free', 'boss', 'bomb', 'clear'], road: ['steal', 'steal', 'free', 'boss', 'bomb', 'clear'] };
const LOOT: Record<Outside, string[]> = { train: ['mail', 'diamonds', 'briefcase'], site: ['wages'], docks: ['cargo', 'idol'], fair: ['takings'], road: ['bank\u2019s money', 'gold'] };
const BOSSES = ['Big Sal', 'The Accountant', 'Mother Quill', 'Tommy Teeth', 'The Dentist', 'Uncle Benny', 'Lady Wick', 'Two-Times', 'The Upholsterer', 'Nice Dave', 'Aunt Agatha', 'Mister Pike'];
const THEM: Record<Outside, string> = { train: 'train robbers', site: 'gunmen', docks: 'smugglers', fair: 'gangsters', road: 'hijackers' };
const STREET = ['Larkin', 'Dorsey', 'Penhallow', 'Quill', 'Ashby', 'Marlowe', 'Tanner', 'Bellweather', 'Cutter', 'Sable', 'Finch', 'Harrow', 'Osprey', 'Vesper', 'Lantern', 'Orchard', 'Pike', 'Garnet', 'Hollis', 'Wick'];
const WIDE: Record<string, number> = { bed: 1.4, sofa: 1.3, table: 1.2, reception: 1.4, bench: 1.1, boxes: 1, crates: 1, bar: 1.7, mixer: 0.8, bricks: 0.9, stall: 1.3, seats2: 1.5, bunks: 1.3, engine: 1.6, coffin: 0.7, benches: 2, cannon: 1.2, containerbox: 1.2, wheelhouse: 0.9, casks: 1.1, booth: 1.4, mailbags: 1, luggage: 0.8, poles2: 0.9, net: 0.9, cards: 1.1, banquet: 2 }, UP = new Set(['art', 'clock', 'disco', 'bunting']);
/** Somewhere a man can walk up and down. `far`: how deep in it is; `solo`: he can't leave it, so only a lookout goes there. */
interface Area { y: number; x0: number; x1: number; room: number; men: number; far: number; solo?: boolean; keep?: boolean; /** Where the passengers are. */ folk?: boolean }
class Yard extends Builder {
  spans: Span[] = []; props: Level['props'] = []; pipes: Pipe[] = []; stairs: Stair[] = []; areas: Area[] = []; guards: GuardDef[] = []; hostages: Spot[] = []; items: Spot[] = [];
  constructor(public r: R) { super(); }
  span(y: number, x0: number, x1: number) { if (x1 - x0 > 0.8) this.spans.push({ y, x0: near(x0), x1: near(x1) }); }
  flight(x0: number, y0: number, x1: number, y1: number) { this.stairs.push({ x0: near(x0), y0, x1: near(x1), y1 }); }
  /** Stairs don't go through furniture, and nobody walks into a wardrobe. */
  furnish(y: number, x0: number, x1: number, sw: number, l: string[]) {
    const took: number[][] = [], busy = this.stairs.filter((s) => Math.abs(s.y0 - y) < 0.1).map((s) => [Math.min(s.x0, s.x1) - 0.3, Math.max(s.x0, s.x1) + 0.3]);
    for (const k of l) for (let i = 0; i < 16; i++) { const h = WIDE[k] ?? 0.65; if (x1 - x0 < h * 2 + 0.6) break; const c = near(this.r.in(x0 + h + 0.2, x1 - h - 0.2)); if ((!UP.has(k) && busy.some(([a, q]) => c + h > a && c - h < q)) || took.some(([a, q]) => c + h > a && c - h < q) || Math.abs(c - sw) < h + 0.2) continue; took.push([c - h, c + h]); this.props.push({ k, x: c, y }); break; }
  }
  /** A room, or a stretch of outdoors with its own lights, and somebody to stand in it. */
  put(d: Deco, y: number, x0: number, x1: number, far: number, h = H, walk: [number, number] = [x0, x1]) {
    x0 = near(x0); x1 = near(x1); const sw = near(this.r.yes(0.5) ? x0 + 0.7 : x1 - 0.7); this.room(d[0], y, x0, x1, sw, this.r.yes(d[2]), d[1], h); this.furnish(y, x0, x1, sw, d[3]); this.areas.push({ y, x0: near(walk[0]), x1: near(walk[1]), room: this.rooms.length - 1, men: 0, far });
  }
  post(kind: Kind, a: Area, lo = a.x0 + 0.9, hi = a.x1 - 0.9, wait = this.r.in(1.6, 3.2)) { a.men++; lo = Math.max(lo, a.x0 + 0.5); hi = Math.min(hi, a.x1 - 0.5); this.guards.push({ kind, x: near(this.r.in(lo, hi)), y: a.y, f: this.r.yes(0.5) ? 1 : -1, a: near(lo), b: near(hi), wait: near(wait) }); }
}
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'];
/** The job, and who's standing about. */
function cast(b: Yard, kind: Outside, step: number): Goal {
  const r = b.r, k = r.of(GOALS[kind]), late = step >= 2, goal: Goal = { k, what: k === 'boss' ? r.of(BOSSES) : k === 'steal' ? r.of(LOOT[kind]) : '' }, room = b.areas.filter((a) => !a.solo && !a.keep), deep = room.filter((a) => a.x1 - a.x0 > 3.6).sort((p, q) => q.far - p.far), budget = BUDGET[step] + (k === 'clear' ? 0 : 1), cost = () => b.guards.reduce((a, g) => a + WEIGH[g.kind], 0);
  const light = (a: Area) => { if (a.room >= 0) b.rooms[a.room].on = true; };
  if (k === 'boss' && deep[0]) { goal.boss = 0; b.post(late ? 'shot' : 'gun', deep[0]); light(deep[0]); }
  if (k === 'steal' && deep[0]) { b.items.push({ x: near(r.in(deep[0].x0 + 1.2, deep[0].x1 - 1.2)), y: deep[0].y }); b.post('gun', deep[0]); }
  if (k === 'bomb') { const n = step ? 3 : 2, use: Area[] = []; for (const a of deep) if (use.length < n && !use.some((q) => Math.abs(q.y - a.y) < 1 && Math.min(Math.abs(q.x1 - a.x0), Math.abs(a.x1 - q.x0)) < 1)) use.push(a); for (const a of deep) if (use.length < n && !use.includes(a)) use.push(a); for (const a of use) { b.items.push({ x: near(r.in(a.x0 + 1.2, a.x1 - 1.2)), y: a.y }); if (!a.men) b.post(r.yes(0.6) ? 'gun' : 'thug', a); } }
  if (k === 'free' || (k !== 'bomb' && r.yes(0.4))) {
    const main = deep.find((a) => a.folk && !a.men) ?? deep.find((a) => !a.men) ?? deep[0], hold = (a: Area, n: number) => { const m = near(r.in(a.x0 + 1.3, Math.max(a.x0 + 1.3, a.x1 - 1.3 - (n - 1) * 1.7))); for (let i = 0; i < n; i++) b.hostages.push({ x: near(Math.min(a.x1 - 0.8, m + i * 1.7)), y: a.y }); return m + (n - 1) * 0.85; };
    if (main) { const m = hold(main, step ? r.of([1, 2, 2]) : r.of([1, 2])); light(main); b.post(step ? 'taker' : 'gun', main, m - 1.2, m + 1.2, 4); const rest = room.filter((a) => a !== main && a.x1 - a.x0 > 4 && !b.items.some((q) => q.y === a.y && q.x > a.x0 && q.x < a.x1)); if (k === 'free' && rest.length && r.yes(0.7)) { const a = r.of(rest); hold(a, 1); if (!a.men) b.post(r.yes(0.6) ? 'gun' : 'thug', a); } }
  }
  for (const a of b.areas) if (a.solo && r.yes(late ? 0.8 : 0.55) && cost() + 1.5 <= budget) b.post('look', a, a.x0 + 0.8, a.x1 - 0.8, r.in(2.6, 3.6));
  if (late && r.yes(0.6) && cost() + 2 <= budget) { const a = room.filter((q) => !q.men)[0]; if (a) b.post('shot', a); }
  for (let t = 0; t < 80 && cost() < budget - 0.6; t++) { const a = room.slice().sort((p, q) => p.men * 9 - q.men * 9 + (q.x1 - q.x0 - p.x1 + p.x0) * 0.4 + (r() - 0.5) * 7)[0], left = budget - cost(), L = a.x1 - a.x0 - 1.8, len = Math.min(L, r.in(3, 8)), s = a.x0 + 0.9 + r() * (L - len); b.post(left < 1.4 || r.yes(0.35) ? 'thug' : 'gun', a, s, s + len); }
  if (b.rooms.every((q) => q.on)) r.of(b.rooms.filter((_, i) => i !== b.areas[0].room)).on = false; for (const q of b.rooms) if (b.rooms.filter((o) => o.on).length < b.rooms.length * 0.45 && b.rooms.filter((o) => !o.on).length > 1) q.on = true;
  return goal;
}
function level(b: Yard, kind: Outside, step: number, code: string, goal: Goal, name: string, place: string, o: Pick<Level, 'deep' | 'safe' | 'exits' | 'start' | 'bounds' | 'building' | 'out'> & { police?: Level['police'] }): Level {
  const n = b.guards.length, k = b.hostages.length, low = (v: number) => (NUM[v] ?? String(v)).toLowerCase(), brief = `${NUM[n] ?? n} men${k ? `, ${low(k)} ${k === 1 ? 'hostage' : 'hostages'}` : ''}.`;
  const tip: Record<Outside, string> = { train: 'Mind the tunnels.', site: 'Mind the edges.', docks: 'Nobody looks in the water. None of them can swim.', fair: 'The music covers a lot.', road: 'Stay off the road.' };
  return { id: code, name, place, them: THEM[kind], sort: kind, danger: step, goal, items: b.items, brief: brief + (o.police?.here ? ' Police outside.' : ''), call: `${brief} ${tip[kind]}`, solids: b.solids, panes: b.panes, doors: b.doors, rooms: b.rooms, balconies: b.balconies, stairs: b.stairs, spans: b.spans, pipes: b.pipes, guards: b.guards, hostages: b.hostages, props: b.props, ...(kind === 'fair' ? { music: true } : {}), ...o };
}
// ---------------------------------------------------------------- the train

const COACH: Deco[] = [['Dining car', 'dining', 0.9, ['table', 'bar', 'table']], ['First class', 'coach', 0.8, ['seats2', 'seats2', 'plant']], ['Second class', 'coach', 0.6, ['seats2', 'seats2', 'luggage']], ['Sleeper', 'bed', 0.3, ['bunks', 'bunks', 'luggage']], ['Smoking car', 'library', 0.6, ['booth', 'cards']], ['Mail car', 'store', 0.5, ['mailbags', 'shelf', 'mailbags']], ['Baggage car', 'store', 0.3, ['luggage', 'crates', 'luggage', 'crates']]];
function train(r: R, step: number, code: string): Level {
  const b = new Yard(r), GAP = 1.5, used = new Set<string>(), pick = (): Deco => { const d = r.of(COACH.filter((q) => !used.has(q[0]))); used.add(d[0]); return d; }, high = 1 + Math.floor(r() * 2), flat = r.yes(0.6) ? (high === 1 ? 2 : 1) : -1, roofs: [number, number, number, boolean][] = [];
  let x = 0; b.balcony(-1.8, 0, 0);
  for (let i = 0; i < 4; i++) {
    const L = near(i === 0 ? r.in(8.2, 9.4) : i === high ? r.in(11, 12.5) : i === flat ? r.in(7, 8.5) : r.in(9.6, 11.8)), a = x, c = near(x + L); b.slab(a, c, 0);
    if (i === flat) b.put(['Flat wagon', 'wagon', 0.25, r.yes(0.5) ? ['containerbox', 'crates', 'casks'] : ['crates', 'containerbox', 'barrels']], 0, a, c, i);
    else {
      b.door(a, 0); b.door(near(c - WALL), 0); const two = i === high, up = two ? 2 : 1, s = near(r.in(a + 2.2, a + L / 2 - 1.4)), turn = r.yes(0.5); if (two) b.flight(turn ? s : s + 2.6, 0, turn ? s + 2.6 : s, -H);
      if (two) { b.slab(a, c, -H); b.window(a, -H); b.window(near(c - WALL), -H); b.put(pick(), 0, a + WALL, c - WALL, i); b.put(['Observation deck', 'coach', 0.7, ['seats2', 'bar', 'seats2']], -H, a + WALL, c - WALL, i + 1.5); b.span(-H, a + 0.6, c - 0.6); }
      else { const d: Deco = i === 0 ? ['Guard\u2019s van', 'store', 0.4, ['luggage', 'shelf']] : pick(); b.put(d, 0, a + WALL, c - WALL, i); if (i === 0) b.areas[b.areas.length - 1].keep = true; }
      const sky = near(r.in(a + 1.6, c - 4.2)), top = -up * H; b.slab(a, sky, top); b.slab(near(sky + 2.4), c, top); b.skylight(sky, near(sky + 2.4), top); roofs.push([a, c, top, i > 0 && !two]); const wide = sky - a > c - sky - 2.4 ? [a + 0.4, sky - 0.3] : [sky + 2.7, c - 0.4]; b.span(top, wide[0], wide[1]); if (i > 0 && wide[1] - wide[0] > 3.2) b.areas.push({ y: top, x0: wide[0], x1: wide[1], room: -1, men: 0, far: 0, solo: true });
    }
    x = c; if (i < 3) { b.slab(x, near(x + GAP), 0); x = near(x + GAP); }
  }
  const end = x, eng = near(end + 0.9), nose = near(eng + 7), W = nose, top = Math.min(...roofs.map((q) => q[2])); b.slab(end, eng, 0); b.solids.push({ k: 'engine', x0: eng, y0: -2.9, x1: nose, y1: 0.3 }); b.span(0, -1.5, end - 0.6); b.box('ground', -170, 1.2, W + 170, 12);
  b.pipes.push({ x: -0.31, y0: -H, y1: 0, side: 1 }); for (const [a, c, t] of roofs) if (t < -H - 1) b.pipes.push({ x: near(a - 0.31), y0: t, y1: -H, side: 1 }, { x: near(c + 0.31), y0: t, y1: -H, side: -1 });
  const goal = cast(b, 'train', step), when = near(r.in(19, 24)), tunnels = [when]; for (let t = when; t < 900; ) { t += near(r.in(27, 36)); tunnels.push(near(t)); } const stop = near(r.in(70, 80)); for (let i = 0; i < tunnels.length; i++) if (Math.abs(tunnels[i] - stop) < 11) tunnels[i] = near(stop + 11);
  const to = r.of(STREET), name = `The ${r.of(['9.15', '10.40', '11.05', 'last train', 'night mail'])} to ${to}`;
  return level(b, 'train', step, code, goal, name, `the${name.slice(3)}`, { deep: 1.2, safe: { x: -1.1, y: 0 }, exits: [{ x: -0.9, y: 0 }], start: { x: 1.3, y: -H }, bounds: { x0: -14, y0: top - 12, x1: W + 14, y1: 4 }, building: { x0: 0, y0: top, x1: W, y1: 0 }, police: { x: -1.1, here: false, air: true }, out: { rail: { f: 1, ceil: near(top - 1), tunnels, stop, more: step >= 3 ? 3 : 2, on: { x: -1.1, y: 0 }, back: { pipe: 0 } } } });
}
// ---------------------------------------------------------------- the building site

function site(r: R, step: number, code: string): Level {
  const b = new Yard(r), late = step >= 2, n = late ? r.of([3, 4, 4]) : 3, W = near(r.in(24, 28)), y = (f: number) => near(-f * H) + 0, cut = near(W * r.in(0.42, 0.55)), G = 3.2, kit: Deco[] = [['Foundations', 'raw', 0.8, ['mixer', 'bricks', 'poles2']], ['Bare floor', 'raw', 0.5, ['bricks', 'poles2', 'barrow']], ['Bare floor', 'raw', 0.6, ['mixer', 'barrow', 'bricks']], ['Bare floor', 'raw', 0.35, ['poles2', 'bricks', 'crates']]];
  b.box('ground', -40, 0, W + 60, 12); const hl = near(H * r.in(1.6, 2.6)), rx = near(W + r.in(8.5, 9.5)), hr = near(H * r.in(1.4, 2.6)); b.box('out', -20, -hl, -6, 0); b.box('out', rx, -hr, rx + 14, 0);
  const hole = (f: number) => f > 0 && f < n && f !== bridge, bridge = n > 3 ? 1 + Math.floor(r() * (n - 1)) : -1, ends = (f: number): [number, number] => (f < n - 1 ? [0, W] : f === n - 1 ? tops : tops); const short = r.yes(0.5), tops: [number, number] = short ? [0, near(W - r.in(3, 4.5))] : [near(r.in(3, 4.5)), W];
  for (let f = 0; f < n; f++) { // a flight on each side of the hole, never one above another
    const [a, c] = [Math.max(ends(f)[0], ends(f + 1)[0]), Math.min(ends(f)[1], ends(f + 1)[1])], odd = f % 2, go = (lo: number, hi: number) => { if (hi - lo < 3.4) return; const m = (lo + hi) / 2, x = near(odd ? r.in(m, Math.max(m, hi - 2.7)) : r.in(lo, Math.max(lo, m - 2.7))), t = r.yes(0.5); b.flight(t ? x : x + 2.6, y(f), t ? x + 2.6 : x, y(f + 1)); }; go(a + 1.2, cut - 1.1); go(cut + G + 1.1, c - 1.2);
  }
  const office = r.yes(0.5); // one corner of the ground floor has walls: the site office
  for (let f = 0; f < n; f++) {
    const [a, c] = ends(f), open = hole(f); if (f) { if (open) { b.slab(a, cut, y(f)); b.slab(near(cut + G), c, y(f)); } else b.slab(a, c, y(f)); }
    const l = open || f === 0 ? cut : near(cut + G / 2), q = open || f === 0 ? near(cut + G) : l, busy = b.stairs.filter((s) => Math.abs(s.y0 - y(f)) < 0.1 || Math.abs(s.y1 - y(f)) < 0.1).map((s) => [Math.min(s.x0, s.x1) - 1, Math.max(s.x0, s.x1) + 1]), part = (lo: number, hi: number, wall: number, i: number) => {
      if (f === 0 && i === (office ? 0 : 1) && !busy.some(([p, z]) => wall + WALL > p && wall < z) && Math.abs(wall - (i ? hi : lo)) > 4) { b.door(wall, 0); const e = i ? near(hi - WALL) : lo; b.door(e, 0); const [p, z] = i ? [near(wall + WALL), e] : [near(e + WALL), wall]; b.put(['Site office', 'office', 0.7, ['desk', 'whiteboard', 'cooler']], 0, p, z, 0.5); if (i) b.put(kit[0], 0, lo, wall, f); else b.put(kit[0], 0, near(wall + WALL), hi, f); return; }
      b.put(kit[f === 0 ? 0 : 1 + Math.floor(r() * 3)], y(f), lo, hi, f + (f === n - 1 ? 0.5 : 0), H, [lo + (lo === a ? 0.3 : 0.4), hi - (hi === c ? 0.3 : 0.4)]);
    }; part(a, l, near(r.in(4.6, 6)), 0); part(q, c, near(W - r.in(5, 6.4)), 1); if (f === 0) b.areas.push({ y: 0, x0: cut + 0.2, x1: cut + G - 0.2, room: -1, men: 9, far: 0 });
    if (f === 1) for (const s of [0, 1]) if (r.yes(0.45)) b.window(s ? near(W - WALL) : 0, y(1)); // the first floor's getting its windows
    if (f) { if (open) { b.span(y(f), a + 0.4, cut - 0.4); b.span(y(f), cut + G + 0.4, c - 0.4); } else b.span(y(f), a + 0.4, c - 0.4); }
  }
  const [ta, tc] = ends(n); b.slab(ta, tc, y(n)); b.span(y(n), ta + 0.4, tc - 0.4); b.span(0, -5.6, rx - 0.4); b.areas.push({ y: y(n), x0: ta + 0.4, x1: tc - 0.4, room: -1, men: 0, far: n + 0.2, solo: false, keep: true });
  // ---- the crane, with something heavy on it over somewhere they walk
  const steel = b.stairs.map((s) => [Math.min(s.x0, s.x1) - 0.9, Math.max(s.x0, s.x1) + 0.9]), jib = near(y(n) - 7.2), mast = near(W + 3.4), w = 2.4, h = 1.3; let x = 0; for (let t = 0; t < 40; t++) { x = near(r.in(ta + 2, tc - 2)); if (!steel.some(([p, z], i) => b.stairs[i].y1 < y(n - 2) + 0.1 && x + w / 2 > p && x - w / 2 < z) && (x + w / 2 < cut - 0.2 || x - w / 2 > cut + G + 0.2)) break; }
  b.solids.push({ k: 'jib', x0: near(Math.min(ta, x - 4)), y0: jib, x1: near(mast + 3), y1: near(jib + 0.35) }); b.pipes.push({ x: mast, y0: jib, y1: 0, side: -1 }, { x: -5.69, y0: -hl, y1: 0, side: -1 }, { x: near(rx - 0.31), y0: -hr, y1: 0, side: 1 }); if (r.yes(0.7)) b.pipes.push({ x: -0.31, y0: y(tops[0] > 0 ? n - 2 : n), y1: 0, side: 1 }); b.span(jib, Math.min(ta, x - 4) + 0.3, mast + 2.7);
  const goal = cast(b, 'site', step), S = r.of(STREET), name = r.of([`${S} Heights`, `${S} Point`, `The ${S} Building`]), here = step > 0 && r.yes(goal.k === 'free' ? 0.6 : 0.2);
  const lookout = b.areas[b.areas.length - 1]; if (!lookout.men && r.yes(late ? 0.7 : 0.4)) { const i = b.guards.findIndex((g, k) => k !== goal.boss && g.kind === 'gun' && !b.items.some((q) => Math.abs(q.y - g.y) < 1)); if (i >= 0) Object.assign(b.guards[i], { kind: 'look', y: y(n), a: near(ta + 1.6), b: near(tc - 1.4), x: near((ta + tc) / 2) }); }
  return level(b, 'site', step, code, goal, `${name} site`, `the ${name.replace(/^The /, '')} site`, { deep: 0, safe: { x: -4.6, y: 0 }, exits: [{ x: -14.4, y: -hl }, { x: near(rx - 1.4), y: 0 }], start: { x: near(-r.in(9.8, 11)), y: -hl }, bounds: { x0: -19, y0: jib - 9, x1: rx + 13, y1: 3 }, building: { x0: 0, y0: y(n), x1: W, y1: 0 }, police: { x: -5, here }, out: { crane: { x, w, h, y: near(y(n) - 2.6), jib, mast, lever: { x: near(mast - 1.3), y: 0 } } } });
}
// ---------------------------------------------------------------- the docks

function docks(r: R, step: number, code: string): Level {
  const b = new Yard(r), SEA = 0.9, BED = 7.2, hl = near(H * r.in(1.5, 2.4)), box = (): Deco => ['Container', 'container', 0.4, r.of([['crates', 'crates'], ['barrels', 'crates'], ['casks', 'boxes'], ['tyres', 'crates']])];
  b.box('out', -20, -hl, -6, 0); b.pipes.push({ x: -5.69, y0: -hl, y1: 0, side: -1 });
  // ---- the quay: two containers side by side, another on top, and steps up to it
  const a = 2.2, m = near(a + r.in(6, 7)), c = near(m + r.in(6.2, 7.2)), hi = r.yes(0.5), u0 = hi ? near(a + 1.4) : near(m - 1.2), u1 = hi ? near(m + 1) : near(c - 0.4), Q = near(c + r.in(5, 6)); b.box('ground', -40, 0, Q, 14); b.box('ground', Q, BED, Q + 90, 14);
  b.door(a, 0); b.door(m, 0); b.door(near(c - WALL), 0); b.slab(a, c, -H); b.door(u0, -H); b.door(near(u1 - WALL), -H); const vent = near((u0 + u1) / 2 - 1); b.slab(u0, vent, -2 * H); b.slab(near(vent + 2), u1, -2 * H); b.skylight(vent, near(vent + 2), -2 * H);
  b.flight(near(c + 2.2), 0, near(c - 0.45), -H); b.put(box(), 0, a + WALL, m, 0.4); b.put(box(), 0, m + WALL, c - WALL, 0.6); b.put(box(), -H, u0 + WALL, u1 - WALL, 2.2); b.put(['Quay', 'yard', 0.75, ['net', 'poles2']], 0, c, Q, 0.5, H, [c + 0.3, Q - 0.3]); b.areas.push({ y: -H, x0: hi ? u1 + 0.2 : a + 0.2, x1: hi ? c - 0.2 : u0 - 0.2, room: -1, men: 0, far: 1.4 });
  // ---- the ship: hold at quay level, engines under the water, a cabin and a bridge
  const S0 = near(Q + 3.4), L = near(r.in(17, 20)), S1 = near(S0 + L), F = H + 0.35, mid = near(S0 + L * r.in(0.42, 0.56)), cab = near(S0 + L * r.in(0.5, 0.58)), hatch = near(S0 + r.in(2.2, 3.4));
  for (const [x0, y0, x1, y1] of [[S0, H, S1, F + 0.3]] as const) b.box('hull', x0, y0, x1, y1); b.box('hull', S0, 0, near(S0 + WALL), H); b.box('hull', near(S1 - WALL), 0, S1, H); b.window(S0, 0); b.window(near(S1 - WALL), 0);
  b.slab(near(S0 + WALL), near(S1 - WALL), 0); b.door(mid, 0); b.slab(S0, hatch, -H); b.slab(near(hatch + 2.4), S1, -H); b.skylight(hatch, near(hatch + 2.4), -H);
  const f1 = near(r.in(mid + 1.4, S1 - 5)), f2 = near(r.in(S0 + 1.8, mid - 3.8)); b.flight(f2, H, f2 + 2.6, 0); b.flight(f1 + 2.6, 0, f1, -H); b.flight(near(Q - 0.5), 0, near(S0 + 0.7), -H); const f4 = near(f1 < cab + 3.8 ? Math.min(S1 - 4.6, f1 + 3.8) : cab + 1.2); b.flight(f4, -H, f4 + 2.6, -2 * H);
  b.door(cab, -H); b.window(near(S1 - 1.2 - WALL), -H); b.slab(cab, near(S1 - 1.2), -2 * H); b.window(cab, -2 * H); b.window(near(S1 - 1.2 - WALL), -2 * H); b.slab(cab, near(S1 - 0.8), -3 * H);
  b.put(['Engine room', 'steel', 0.4, ['engine', 'barrels', 'bench']], H, S0 + WALL, S1 - WALL, 3); b.put(['Hold', 'store', 0.4, ['crates', 'casks', 'crates']], 0, S0 + WALL, mid, 1.8); b.put(['Crew', 'panel', 0.5, ['bunks', 'lockers']], 0, mid + WALL, S1 - WALL, 2.4); b.put(['Deck', 'deck', 0.7, ['net']], -H, S0, cab, 1.6, H, [S0 + 0.3, cab]); b.put(['Mess', 'kitchen', 0.6, ['table', 'fridge']], -H, cab + WALL, S1 - 1.2 - WALL, 2.6); b.put(['Bridge', 'panel', 0.7, ['wheelhouse', 'screens']], -2 * H, cab + WALL, S1 - 1.2 - WALL, 3.2);
  b.span(0, -5.6, Q - 0.3); b.span(-H, a + 0.3, c - 0.3); b.span(H, S0 + 0.6, S1 - 0.6); b.span(0, S0 + 0.6, S1 - 0.6); b.span(-H, S0 + 0.4, S1 - 1.6); b.span(-2 * H, cab + 0.6, S1 - 1.8); b.span(-3 * H, cab, S1 - 1.2); b.areas.push({ y: -3 * H, x0: cab, x1: S1 - 1.2, room: -1, men: 0, far: 0, solo: true });
  b.pipes.push({ x: near(cab - 0.31), y0: -3 * H, y1: -H, side: 1 }, { x: near(S1 + 0.31), y0: -H, y1: SEA + 0.4, side: -1 }, { x: near(Q + 0.31), y0: 0, y1: SEA + 1.6, side: -1 });
  const goal = cast(b, 'docks', step), S = r.of(STREET), pier = `Pier ${2 + Math.floor(r() * 40)}`, ship = `The ${r.of(['Lady', 'Mary', 'Star of', 'Pride of', 'Saint'])} ${S}`, end = near(S1 + 11), here = step > 0 && r.yes(goal.k === 'free' ? 0.6 : 0.15), under = near(F + 0.3);
  return level(b, 'docks', step, code, goal, ship, pier, { deep: near(BED - 2), safe: { x: -4.6, y: 0 }, exits: [{ x: -14.4, y: -hl }, { x: near(end - 2), y: SEA }], start: { x: near(-r.in(9.8, 11)), y: -hl }, bounds: { x0: -19, y0: -3 * H - 12, x1: end, y1: BED + 2 }, building: { x0: 0, y0: -3 * H, x1: S1, y1: 0 }, police: { x: -5, here }, out: { sea: SEA, water: [{ x0: Q, x1: S0, y0: SEA, y1: BED }, { x0: S0, x1: S1, y0: under, y1: BED }, { x0: S1, x1: end + 30, y0: SEA, y1: BED }] } });
}
// ---------------------------------------------------------------- the funfair

function fair(r: R, step: number, code: string): Level {
  const b = new Yard(r), hl = near(H * r.in(1.5, 2.3)), out: Outdoors = {}; b.box('out', -20, -hl, -6, 0); b.pipes.push({ x: -5.69, y0: -hl, y1: 0, side: -1 }); let x = 0;
  const HAUNT: Deco[] = [['Ghost train', 'club', 0.35, ['coffin', 'coffin', 'crates']], ['Hall of mirrors', 'server', 0.5, ['mirror', 'mirror', 'mirror']], ['Waxworks', 'dining', 0.4, ['statue', 'statue', 'armour']], ['Fortune teller', 'library', 0.6, ['cards', 'globe']]].sort(() => r() - 0.5) as Deco[];
  const house = () => { // two floors of it, and a roof
    const L = near(r.in(11, 12.5)), a = x, c = near(x + L), m = near(a + L * r.in(0.42, 0.56)), t = r.yes(0.5), left = r.yes(0.5), s = near(left ? r.in(a + 1.2, Math.max(a + 1.2, m - 3.5)) : r.in(m + 1.2, Math.max(m + 1.2, c - 3.9))); b.flight(t ? s : s + 2.6, 0, t ? s + 2.6 : s, -H); b.door(a, 0); b.door(near(c - WALL), 0); const split = !(m + WALL > s - 0.7 && m < s + 3.3); if (split) b.door(m, 0); b.slab(a, c, -H); b.window(a, -H); b.window(near(c - WALL), -H);
    if (split) { b.put(HAUNT[0], 0, a + WALL, m, 1); b.put(HAUNT[1], 0, m + WALL, c - WALL, 1.2); } else b.put(HAUNT[0], 0, a + WALL, c - WALL, 1.1); b.put(HAUNT[2], -H, a + WALL, c - WALL, 2.6); b.span(-H, a + 0.6, c - 0.6); const k = near(r.in(a + 2, c - 4.6)); b.slab(a, k, -2 * H); b.slab(near(k + 2.4), c, -2 * H); b.skylight(k, near(k + 2.4), -2 * H); b.pipes.push({ x: near(r.yes(0.5) ? a - 0.31 : c + 0.31), y0: -2 * H, y1: 0, side: 0 }); const p = b.pipes[b.pipes.length - 1]; p.side = p.x < a ? 1 : -1;
    b.span(-2 * H, k - a > c - k - 2.4 ? a + 0.4 : k + 2.7, k - a > c - k - 2.4 ? k - 0.3 : c - 0.4); const q = b.spans[b.spans.length - 1]; if (q.x1 - q.x0 > 3.4) b.areas.push({ y: -2 * H, x0: q.x0, x1: q.x1, room: -1, men: 0, far: 0, solo: true }); x = c;
  };
  const tent = () => { // the big top: one tall room, with a platform for the trapeze
    const L = near(r.in(12, 13.5)), a = x, c = near(x + L), left = r.yes(0.5), p = near(r.in(4, 4.6)); b.door(a, 0); b.door(near(c - WALL), 0); b.window(a, -H); b.window(near(c - WALL), -H); if (left) { b.slab(a, a + p, -H); b.flight(near(a + p + 1.6), 0, near(a + p - 0.8), -H); } else { b.slab(near(c - p), c, -H); b.flight(near(c - p - 1.6), 0, near(c - p + 0.8), -H); }
    b.put(['Big top', 'tent', 0.95, ['benches', 'cannon', 'drum', 'bunting']], 0, a + WALL, c - WALL, 2, 2 * H); const lo = left ? a + 0.6 : c - p + 0.4, hi = left ? a + p - 0.4 : c - 0.6; b.span(-H, lo, hi); b.areas.push({ y: -H, x0: lo - 0.2, x1: hi + 0.2, room: b.rooms.length - 1, men: 0, far: 2.4 }); const k = near((a + c) / 2 - 1.3); b.slab(a, k, -2 * H); b.slab(near(k + 2.6), c, -2 * H); b.skylight(k, near(k + 2.6), -2 * H); b.span(-2 * H, a + 0.4, k - 0.3); x = c;
  };
  const wheel = () => { const L = 14.4, a = x, c = near(x + L), k = near(a + L / 2); b.put(['Midway', 'midway', 0.85, ['stall', 'teddy', 'stall', 'bench2']], 0, a, c, 0.6, H, [a + 0.3, c - 0.3]); out.wheel = { x: k, y: -7.3, r: 5.5, n: 6 }; x = c; };
  const castle = () => { const L = near(r.in(6.4, 7.2)), a = x, c = near(x + L); b.put(['Bouncy castle', 'midway', 0.7, []], 0, a, c, 0.4, H, [a + 0.3, c - 0.3]); out.bounce = [{ x0: near(a + 0.7), x1: near(c - 0.7), y0: -0.4, y1: 0.1 }]; x = c; };
  const parts = r.of([[house, wheel, castle, tent], [tent, wheel, castle, house], [house, castle, wheel, tent], [tent, castle, wheel, house]]); for (const f of parts) f();
  const W = x, rx = near(W + 8), hr = near(H * r.in(1.3, 2.2)); b.box('ground', -40, 0, W + 60, 12); b.box('out', rx, -hr, rx + 14, 0); b.pipes.push({ x: near(rx - 0.31), y0: -hr, y1: 0, side: 1 }); b.span(0, -5.6, rx - 0.4);
  const goal = cast(b, 'fair', step), S = r.of(STREET), name = r.of([`${S} Funfair`, `${S} Pleasure Gardens`, `${S}\u2019s Travelling Fair`]), here = step > 0 && r.yes(goal.k === 'free' ? 0.6 : 0.2);
  return level(b, 'fair', step, code, goal, name, name, { deep: 0, safe: { x: -4.6, y: 0 }, exits: [{ x: -14.4, y: -hl }, { x: near(rx - 1.4), y: 0 }], start: { x: near(-r.in(9.8, 11)), y: -hl }, bounds: { x0: -19, y0: -24, x1: rx + 13, y1: 3 }, building: { x0: 0, y0: -2 * H, x1: W, y1: 0 }, police: { x: -5, here }, out });
}
// ---------------------------------------------------------------- the motorway

const HAUL: Deco[] = [['Removals', 'store', 0.5, ['wardrobe', 'sofa', 'piano']], ['Meat lorry', 'cold', 0.5, ['carcass', 'carcass', 'carcass']], ['Museum loans', 'store', 0.5, ['statue', 'mummy', 'vase']], ['Racing team', 'bay', 0.8, ['bench', 'tyres', 'tyres']], ['Parcels', 'store', 0.4, ['crates', 'shelf', 'crates']], ['Band on tour', 'club', 0.7, ['speaker', 'dj', 'speaker']], ['Wine merchant', 'cave', 0.4, ['casks', 'wine', 'casks']], ['Mobile library', 'library', 0.7, ['bookcase', 'cards', 'bookcase']]];
/** What fits on a flatbed: how wide, and what you can stand on, from its left and the deck. */
const LOADS: Record<Cargo, { w: number; box: [number, number, number, number][]; /** Room for a lookout up there. */ up?: [number, number, number] }> = {
  digger: { w: 5.8, box: [[0, 2.8, -1.7, 0], [0.9, 2.6, -3.1, -1.7], [4.7, 5.8, -0.9, 0]] }, pipes: { w: 4.5, box: [[0, 4.5, -1.5, 0], [0.75, 3.75, -2.8, -1.5], [1.5, 3, -4.1, -2.8]] }, head: { w: 4.2, box: [[0, 4.2, -2.5, 0], [1.6, 2.6, -3.3, -2.5]] }, boat: { w: 6.4, box: [[0, 6.4, -1.8, 0], [1.2, 3, -3.2, -1.8]] },
  house: { w: 6.2, box: [], up: [-3.4, 0, 6.2] }, box: { w: 6, box: [], up: [-3.4, 0, 6] },
};
/** One of the small ones, somewhere in this gap, never still for long. */
function drifter(r: R, k: Ride, x: number): Vehicle {
  const goes: [number, number][] = []; let s = r.yes(0.5) ? 1 : -1, t = r.in(2, 6); while (t < ROUND - SHIFT - 1) { goes.push([near(t), near(s * r.in(1, 1.7))]); s = -s; t += SHIFT + r.in(3.4, 7); } goes[goes.length - 1][1] = 0; if (goes.length > 1 && Math.abs(goes[goes.length - 2][1]) < 0.9) goes[goes.length - 2][1] = 1.2; return { k, x: near(x), L: PARTS[k].L, hue: Math.floor(r() * 6), parts: PARTS[k].parts, goes };
}
function motorway(r: R, step: number, code: string): Level {
  const b = new Yard(r), rigs: Rig[] = [], cars: Vehicle[] = [{ k: 'tow', x: 0, L: 7.4, hue: 0, parts: PARTS.tow.parts, goes: [] }], haul = HAUL.slice().sort(() => r() - 0.5), bus: Big = r.yes(0.3) ? 'open' : 'bus', all: Big[] = (['lorry', bus, 'flat'] as Big[]).sort(() => r() - 0.5), line: Big[] = [...all.slice(0, step > 2 ? 3 : 2), 'bank'], tops: number[] = [], ride = (): Ride => r.of(['hatch', 'hatch', 'van', 'pickup'] as const); let x = 7.4; b.span(0.05, 0.3, 5);
  const cab = (k: Big, a: number, c: number, len: number, h: number, top: number, inn: number, cargo?: Rig['cargo']) => { const x0 = near(c + 0.35), x1 = near(x0 + len); b.box('cab', x0, h, x1, 0.8); rigs.push({ k, x0: near(a - 1.3), body: c, x1, top, hue: Math.floor(r() * 6), cab: { x: near(inn), y: 0 }, cargo }); x = x1; };
  line.forEach((k, i) => {
    const wait = i === 0 || (i === line.length - 1) || !(step > 2 && i === 2) || r.yes(0.5); if (wait) { const m = ride(), g = near(r.in(2.9, 3.2)); cars.push(drifter(r, m, x + g)); x += g * 2 + PARTS[m].L; } else x += near(r.in(3.6, 4.4));
    const a = near(x + 1.3), far = k === 'bank' ? 9 : i + 1; b.balcony(near(a - 1.3), a, 0); // something to stand on at the back
    if (k === 'lorry' || k === 'bank') {
      const L = near(k === 'bank' ? r.in(9.4, 10.6) : r.in(11.4, 13.4)), c = near(a + L), turn = r.yes(0.5), s = near(a + r.in(1.9, 2.6)), hatch = near(c - r.in(4, 4.4)), split = near(a + r.in(6.1, 6.6)), two = L > 12 && r.yes(0.6);
      b.slab(a, c, 0); b.door(a, 0); b.wall(near(c - WALL), 0); b.flight(turn ? s : s + 2.6, 0, turn ? s + 2.6 : s, -H); b.slab(a, hatch, -H); b.slab(near(hatch + 2.2), c, -H); b.skylight(hatch, near(hatch + 2.2), -H); b.pipes.push({ x: near(a - 0.31), y0: -H, y1: 0, side: 1 });
      if (k === 'bank') b.put(['Money truck', 'steel', 0.9, ['cash', 'boxes', 'cash', 'safe']], 0, a + WALL, c - WALL, far); else if (two) { b.door(split, 0); b.put(haul[0], 0, a + WALL, split, far); b.put(haul[1], 0, split + WALL, c - WALL, far + 0.4); } else b.put(haul[0], 0, a + WALL, c - WALL, far);
      b.span(0, a - 1.1, c - 0.6); b.span(-H, a + 0.4, hatch - 0.3); b.areas.push({ y: -H, x0: near(a + 0.4), x1: near(hatch - 0.3), room: -1, men: 0, far: 0.3 }); tops.push(-H); cab(k, a, c, k === 'bank' ? 2.3 : 2.6, near(-r.in(1.7, 2.1)), -H, c - 0.9);
    } else if (k === 'bus' || k === 'open') {
      const L = near(r.in(12, 13.4)), c = near(a + L), m = near(c - 2.4), turn = r.yes(0.5), s = near(a + r.in(1.9, 3.2)); b.slab(a, c, 0); b.door(a, 0); b.wall(near(m - WALL), 0); b.box('cab', m, -H + 0.3, c, 0.8); b.flight(turn ? s : s + 2.6, 0, turn ? s + 2.6 : s, -H); b.slab(a, c, -H);
      b.put(['Lower deck', 'coach', 0.8, ['seats2', 'seats2']], 0, a + WALL, m - WALL, far); b.span(0, a - 1.1, m - 0.6);
      if (k === 'bus') { b.window(a, -H); b.window(near(c - WALL), -H); b.put(['Upper deck', 'coach', 0.7, ['seats2', 'seats2', 'seats2']], -H, a + WALL, c - WALL, far + 0.7); const u = near(a + r.in(5.6, 7)), t2 = r.yes(0.5); b.flight(t2 ? u : u + 2.6, -H, t2 ? u + 2.6 : u, -2 * H); const o = near(c - 3.4); b.slab(a, o, -2 * H); b.slab(near(o + 2.2), c, -2 * H); b.skylight(o, near(o + 2.2), -2 * H); b.span(-2 * H, a + 0.4, o - 0.3); b.areas.push({ y: -2 * H, x0: near(a + 0.4), x1: near(o - 0.3), room: -1, men: 0, far: 0.2, solo: true }); tops.push(-2 * H); }
      else { b.put(['Open top', 'deck', 0.6, ['seats2', 'seats2', 'seats2']], -H, a, c, far + 0.7, H, [a + 0.3, c - 0.3]); tops.push(-H * 1.75); }
      b.areas.slice(-3).forEach((q) => { if (q.room >= 0 && q.x0 >= a - 0.1) q.folk = true; }); b.span(-H, a + 0.6, c - 0.6); b.pipes.push({ x: near(a - 0.31), y0: k === 'bus' ? -2 * H : -H, y1: 0, side: 1 }); rigs.push({ k, x0: near(a - 1.3), body: c, x1: c, top: k === 'bus' ? -2 * H : -H, hue: Math.floor(r() * 6), cab: { x: near(m - 0.9), y: 0 } }); x = c;
    } else {
      const q = r.of(['digger', 'pipes', 'head', 'boat', 'house', 'box'] as const), D = LOADS[q], L = near(D.w + r.in(9.4, 10.6)), c = near(a + L), u = near(a + (L - D.w) * r.in(0.46, 0.54)), v = near(u + D.w); b.slab(a, c, 0);
      if (D.up) { b.door(u, 0); b.door(near(v - WALL), 0); b.slab(u, v, -H); b.put(q === 'house' ? ['Half a house', r.of(['bed', 'kitchen', 'nursery']), 0.6, r.of([['bed', 'art'], ['table', 'art'], ['sofa', 'tv']])] : ['Container', 'container', 0.4, r.of([['crates', 'crates'], ['boxes', 'crates']])], 0, u + WALL, v - WALL, far + 0.3); b.span(0, a - 1.1, c - 0.3); b.span(-H, u + 0.3, v - 0.3); b.areas.push({ y: -H, x0: near(u + 0.3), x1: near(v - 0.3), room: -1, men: 0, far: 0.1, solo: true }); tops.push(-H); }
      else { for (const [p, z, y0, y1] of D.box) b.box('cargo', near(u + p), y0, near(u + z), y1); b.span(0, a - 1.1, u - 0.3); b.span(0, v + 0.3, c - 0.3); tops.push(Math.min(...D.box.map((o) => o[2]))); }
      b.put(['Low loader', 'wagon', 0.5, ['crates']], 0, a, u, far - 0.2, H, [a + 0.2, u - 0.4]); b.put(['Low loader', 'wagon', 0.5, []], 0, v, c, far, H, [v + 0.4, c - 0.2]); cab(k, a, c, 2.6, near(-r.in(1.6, 1.9)), Math.min(-2, tops[tops.length - 1]), c - 0.8, { k: q, x: u, w: D.w });
    }
  });
  const W = x, top = Math.min(...tops); b.box('ground', -170, TAR, W + 170, 12); const goal = cast(b, 'road', step), bridges: number[] = []; for (let t = near(r.in(20, 28)); t < 900; t = near(t + r.in(24, 34))) bridges.push(t);
  const S = r.of(STREET), name = r.of([`${S} Bypass`, `${S} Expressway`, `${S} Ring Road`]);
  return level(b, 'road', step, code, goal, `The ${name}`, `the ${name}`, { deep: 1.2, safe: { x: rigs[0].cab.x, y: 0 }, exits: [{ x: 0.7, y: 0.05 }], start: { x: 3.1, y: 0.05 }, bounds: { x0: -14, y0: Math.min(top, -2 * H) - 12, x1: W + 14, y1: 4 }, building: { x0: 0, y0: top, x1: W, y1: 0 }, police: { x: rigs[0].x0 + 3, here: false, air: true }, out: { road: { cars, rigs, bridges, ceil: near(top - 1.05) } } });
}
type Outdoors = NonNullable<Level['out']>;
export const outdoors = (kind: Outside, r: R, step: number, code: string): Level => ({ train, site, docks, fair, road: motorway })[kind](r, step, code);
/** The other way round. The rest of the building is turned over elsewhere. */
export function turned(o: Outdoors, W: number): Outdoors {
  const X = (x: number) => near(W - x), B = <T extends { x0: number; x1: number }>(q: T): T => ({ ...q, x0: X(q.x1), x1: X(q.x0) });
  return { ...o, ...(o.rail ? { rail: { ...o.rail, f: -o.rail.f, on: { ...o.rail.on, x: X(o.rail.on.x) } } } : {}), ...(o.crane ? { crane: { ...o.crane, x: X(o.crane.x), mast: X(o.crane.mast), lever: { ...o.crane.lever, x: X(o.crane.lever.x) } } } : {}), ...(o.wheel ? { wheel: { ...o.wheel, x: X(o.wheel.x) } } : {}), ...(o.water ? { water: o.water.map(B) } : {}), ...(o.bounce ? { bounce: o.bounce.map(B) } : {}) };
}
/** Anything wrong with it that can be told by looking. */
export function flaws(l: Level): string[] {
  const out: string[] = [], at = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3), seen = new Set([at(l.safe.x, l.safe.y)]); if (l.out?.road) l.spans.forEach((s, i) => { if (Math.abs(s.y) < 0.1) seen.add(i); }); // from one to the next you jump
  if (seen.has(-1)) out.push('nowhere safe');
  for (let more = true; more; ) { more = false; for (const s of l.stairs) { const a = at(s.x0, s.y0), b = at(s.x1, s.y1); if (a < 0 || b < 0) return ['stairs lead nowhere']; if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); more = true; } } }
  l.guards.forEach((g) => { if (at(g.x, g.y) < 0 || (g.kind !== 'look' && g.kind !== 'snipe' && !seen.has(at(g.x, g.y)))) out.push('a man you can\u2019t reach'); if (g.b - g.a < 1 || at(g.a, g.y) !== at(g.b, g.y)) out.push('a beat that can\u2019t be walked'); if (Math.abs(g.y - l.start.y) < 2.4 && Math.min(Math.abs(g.a - l.start.x), Math.abs(g.b - l.start.x), Math.abs(g.x - l.start.x)) < 10) out.push('start in view'); });
  for (const q of [...l.hostages, ...(l.items ?? [])]) if (!seen.has(at(q.x, q.y))) out.push('a job you can\u2019t reach'); const k = l.goal!.k, n = l.items!.length; if ((k === 'steal' && n !== 1) || (k === 'bomb' && n < 2) || (k === 'boss' && l.goal!.boss === undefined) || (k === 'free' && !l.hostages.length)) out.push('nothing to do');
  l.rooms.forEach((a, i) => l.rooms.forEach((b, j) => { if (j > i && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.05 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.05) out.push('two rooms in one place'); }));
  for (const s of l.stairs) for (const d of l.doors) if ((Math.abs(d.y - s.y0) < 0.1 && Math.abs(d.x - s.x0) < 0.6) || (Math.abs(d.y - s.y1) < 0.1 && Math.abs(d.x - s.x1) < 0.6)) out.push('stairs in a doorway'); l.stairs.forEach((s, i) => l.stairs.forEach((q, j) => { if (j > i && Math.abs(s.y0 - q.y0) < 0.1 && Math.min(Math.max(s.x0, s.x1), Math.max(q.x0, q.x1)) > Math.max(Math.min(s.x0, s.x1), Math.min(q.x0, q.x1))) out.push('stairs on top of stairs'); }));
  if (l.rooms.every((q) => q.on)) out.push('nowhere dark'); if (l.rooms.some((q) => q.x1 - q.x0 < 2.8)) out.push('a cupboard'); if (l.guards.length < 4) out.push('too few men'); const cost = l.guards.reduce((a, g) => a + WEIGH[g.kind], 0); if (Math.abs(cost - BUDGET[l.danger!] - (k === 'clear' ? 0 : 1)) > 1.6) out.push('wrong danger'); return out;
}

