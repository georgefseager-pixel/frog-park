import { deal, H, SLAB, WALL, type Level, type Rect } from './level';
import { cast, level, near, Yard, type Deco, type R } from './yard';
import { round } from './panels';
/** A walking mech, put together differently every time. You live in it, it does the walking. Built facing right and turned round elsewhere. */
export type Body = 'titan' | 'strider' | 'crab' | 'house';
/** Which bit of it something is, so it can be drawn like one. */
export type Part = 'hips' | 'chest' | 'head' | 'pack' | 'gun' | 'barrel' | 'arm' | 'hand' | 'pod' | 'neck' | 'tail' | 'shell' | 'turret' | 'keep' | 'house' | 'attic' | 'porch' | 'keel' | 'ring' | 'car' | 'gantry' | 'top' | 'nacelle';
export interface Piece extends Rect { k: Part }
/** `f`: which way it's walking; `street`: how far down the road is; `v`: how fast it goes past; `legs`: where they join on; `hue`: what it's painted. */
export interface Mech { f: number; body: Body; street: number; v: number; legs: number[]; hue: number; parts: Piece[]; /** What it's called, and painted on it. */ name: string; no: number }
/** Metres a second. It covers a lot of ground without looking like it's in a hurry. */
export const STRIDE = 5.4;
/** What a row of rooms is before anything's built. `k`: which floor; `tall`: goes up through the next; `n`: how many rooms. */
export interface Row { k: number; a: number; c: number; part: Part; n?: number; tall?: boolean; d?: Deco[]; /** How far in the goal ought to think it is. */ far?: number }
/** Somewhere to stand with no roof. `d`: lit, and somebody's beat. */
export interface Plat { k: number; a: number; c: number; part: Part; d?: Deco }
const LOW: Deco[] = [['Engine room', 'steel', 0.6, ['engine', 'gauges']], ['Boiler room', 'steel', 0.5, ['boiler', 'gauges', 'boiler']], ['Coal hold', 'cave', 0.3, ['barrow', 'barrels', 'barrels']], ['Gear room', 'steel', 0.5, ['cogs', 'bench']], ['Workshop', 'bay', 0.6, ['bench', 'barrels', 'tyres']], ['Fuel store', 'store', 0.3, ['barrels', 'cistern', 'barrels']], ['Water tank', 'tile', 0.4, ['cistern', 'gauges', 'cistern']]];
const CREW: Deco[] = [['Crew bunks', 'bed', 0.3, ['bunks', 'lockers', 'bunks']], ['Galley', 'kitchen', 0.7, ['stove', 'fridge', 'shelf']], ['Mess', 'dining', 0.8, ['table', 'table', 'darts']], ['Shell store', 'store', 0.4, ['shells', 'shells', 'crates']], ['Radio room', 'office', 0.6, ['servers', 'desk']], ['Map room', 'library', 0.6, ['meeting', 'whiteboard']], ['Sick bay', 'ward', 0.7, ['gurney', 'cabinet', 'drip']], ['Armoury', 'steel', 0.5, ['lockers', 'shells', 'lockers']], ['Washroom', 'tile', 0.6, ['basin', 'basin', 'bath']], ['Laundry', 'tile', 0.5, ['washer', 'washer', 'basket']], ['Brig', 'steel', 0.4, ['bench2', 'lockers']], ['Control room', 'office', 0.7, ['screens', 'gauges', 'desk']], ['Officers\u2019 mess', 'library', 0.7, ['billiards', 'bookcase']], ['Captain\u2019s cabin', 'pent', 0.6, ['bed', 'globe']], ['Greenhouse', 'jungle', 0.7, ['planter', 'palm', 'planter']]];
const HALL: Deco[] = [['Engine hall', 'steel', 0.6, ['engine', 'cogs', 'boiler', 'gauges']], ['Magazine', 'store', 0.5, ['shells', 'racking', 'shells', 'crates']], ['Hangar', 'bay', 0.6, ['heli', 'barrels', 'bench']], ['Boiler hall', 'steel', 0.5, ['boiler', 'organ', 'boiler', 'gauges']]];
const FLAT: Deco[] = [['Parlour', 'pent', 0.7, ['sofa', 'piano', 'plant']], ['Kitchen', 'kitchen', 0.8, ['stove', 'table']], ['Bedroom', 'bed', 0.4, ['bed', 'wardrobe']], ['Bathroom', 'tile', 0.6, ['bath', 'basin']], ['Study', 'library', 0.6, ['bookcase', 'desk']], ['Pantry', 'store', 0.3, ['shelf', 'casks', 'crates']], ['Spare room', 'bed', 0.3, ['bunks', 'trunk']], ['Dining room', 'dining', 0.8, ['banquet', 'plant']], ['Conservatory', 'jungle', 0.7, ['planter', 'parasol', 'planter']], ['Front room', 'pent', 0.7, ['fire', 'sofa']]];
const BRIDGE: Deco[] = [['Cockpit', 'office', 0.9, ['cockpit', 'helm', 'gauges']], ['Bridge', 'steel', 0.9, ['cockpit', 'helm', 'screens']], ['Driver\u2019s cab', 'bay', 0.9, ['cockpit', 'helm', 'lockers']]];
/** Something small, for a room that's nearly all ladder. */
export const SMALL: Record<string, string> = { steel: 'gauges', tile: 'basin', cave: 'barrels', store: 'barrels', bay: 'tyres', library: 'globe', office: 'cabinet', kitchen: 'fridge', ward: 'drip', jungle: 'plant', garden: 'plant' };
export const WIDTH = { heli: 3.5, meeting: 1.85, fire: 1, piano: 1.75, barrow: 0.8, desk: 0.85, cannon: 1.35, telescope: 0.75, palm: 0.75, barrels: 0.78, wardrobe: 0.75, lockers: 0.75, tyres: 0.5, fridge: 0.5, basin: 0.45, washer: 0.5, globe: 0.5, drip: 0.35, cabinet: 0.55, servers: 0.55, stove: 0.55, plant: 0.5 };
const NAMES = ['Big Maureen', 'The Iron Bishop', 'Little Colin', 'The Lord Mayor', 'Her Indoors', 'Sir Reginald', 'The Doorstep', 'Uncle Clive', 'The Night Bus', 'Mrs Tremlett', 'The Understudy', 'Gentle Dennis', 'The Landslide', 'Auntie Jean', 'The Good Neighbour', 'Slow Gordon'];
type Kit = { rows: Row[]; plats: Plat[]; boxes: Piece[]; legs: number[]; mark: string };
/** Whatever's peculiar to the thing you're putting together. `on`: which bit of deck you get on at; `blind`: ends with nothing on the other side of them; `rungs`: ladders that go further than one floor; `skin`: what else is solid, before anybody works out where they can walk. */
export type Build = Omit<Kit, 'legs'> & { on?: number; blind?: number[]; rungs?: { x: number; k0: number; k1: number; side: number }[]; skin?: (b: Yard, X: (v: number) => number) => void };
/** On two legs, with shoulders, a head and something on the end of its arm. */
function titan(r: R): Kit {
  const rows: Row[] = [], plats: Plat[] = [], boxes: Piece[] = [], w0 = r.in(10.5, 13), hall = r.of(['none', 'front', 'back'] as const), w1 = hall === 'none' ? r.in(13, 16) : r.in(17.5, 20), up = hall === 'none' ? r.in(0.6, 1.8) : 0, a = -w1 / 2, c = w1 / 2, h = r.in(6.4, 7.6), hx = r.in(-0.5, Math.min(3.5, c - h / 2 - 1)), pk = r.of([1, 2]), ak = r.of([1, 2]), arm = r.of(['gun', 'gun', 'hand'] as const);
  rows.push({ k: 0, a: -w0 / 2, c: w0 / 2, part: 'hips', n: w0 > 11.6 ? 2 : 1 });
  if (hall === 'none') { rows.push({ k: 1, a, c, part: 'chest', n: 2 }, { k: 2, a: a - up, c: c + up, part: 'chest', n: 2 }); }
  else { const m = hall === 'back' ? a + r.in(8.4, 9.6) : c - r.in(8.4, 9.6), [p, q, u, v] = hall === 'back' ? [a, m, m, c] : [m, c, a, m]; rows.push({ k: 1, a: p, c: q, part: 'chest', tall: true }, { k: 1, a: u, c: v, part: 'chest' }, { k: 2, a: u, c: v, part: 'chest' }); }
  rows.push({ k: 3, a: hx - h / 2, c: hx + h / 2, part: 'head', d: [r.of(BRIDGE)], far: 1.5 });
  const L = (k: number) => (k === 2 ? a - up : a), Q = (k: number) => (k === 2 ? c + up : c), pw = r.in(5, 6.4); rows.push({ k: pk, a: L(pk) - pw, c: L(pk), part: 'pack' }); plats.push({ k: pk, a: L(pk) - pw - r.in(3.8, 4.6), c: L(pk) - pw, part: 'porch' });
  if (arm === 'gun') { const w = r.in(7, 9); rows.push({ k: ak, a: Q(ak), c: Q(ak) + w, part: 'gun', d: [['Gun arm', 'steel', 0.6, ['shells', 'cannon']]], far: 1 }); boxes.push({ k: 'barrel', x0: Q(ak) + w, x1: Q(ak) + w + r.in(3.4, 4.6), y0: -ak * H - 2.35, y1: -ak * H - 0.85 }); }
  else { const w = r.in(4, 5.4), g = r.in(5.4, 6.6); plats.push({ k: ak, a: Q(ak), c: Q(ak) + w, part: 'arm' }, { k: ak, a: Q(ak) + w, c: Q(ak) + w + g, part: 'hand', d: ['Hand', 'deck', 0.7, r.of([['car'], ['crates', 'barrels'], ['containerbox']])] }); }
  if (hx - h / 2 - a > 6.6 && r.yes(0.7)) { const x = a - up + r.in(0.8, 1.6); boxes.push({ k: 'pod', x0: x, x1: x + r.in(2.6, 3.2), y0: -3 * H - 1.7, y1: -3 * H }); }
  return { rows, plats, boxes, legs: [-w0 / 4, w0 / 4], mark: `titan.${hall}.${arm}${ak}.p${pk}` };
}
/** Long in the body, on four legs, with its head out in front and people living on its back. */
function strider(r: R): Kit {
  const rows: Row[] = [], plats: Plat[] = [], boxes: Piece[] = [], W = r.in(22, 27), hall = r.yes(0.5), a = 0, c = W, up = r.yes(0.5) ? 2 : 1, nk = r.in(3.4, 4.8), h = r.in(6.4, 7.6), tail = r.of(['plain', 'low', 'sting'] as const), inset = hall ? 0 : r.in(0.8, 2.4), a1 = a + inset, c1 = c - inset;
  if (hall) { const p = r.in(6.6, W - 16), q = p + r.in(8.6, 10); rows.push({ k: 0, a: p, c: q, part: 'chest', tall: true }); for (const [u, v] of [[a, p], [q, c]]) { const n = v - u > 9.6 ? 2 : 1; rows.push({ k: 0, a: u, c: v, part: 'chest', n }, { k: 1, a: u, c: v, part: 'chest', n: 1 }); } }
  else rows.push({ k: 0, a, c, part: 'chest', n: r.of([3, 4]) }, { k: 1, a: a1, c: c1, part: 'chest', n: r.of([2, 3]) });
  plats.push({ k: up, a: c1, c: c1 + nk, part: 'neck' }); rows.push({ k: up, a: c1 + nk, c: c1 + nk + h, part: 'head', d: [r.of(BRIDGE)], far: 1.5 }); if (r.yes(0.4)) rows.push({ k: up + 1, a: c1 + nk + 0.8, c: c1 + nk + 0.8 + r.in(4.2, 5), part: 'attic', d: [['Lookout post', 'steel', 0.5, ['telescope', 'bench2']]], far: 0.5 });
  const n = W > 24.5 && r.yes(0.6) ? 2 : 1, room = c1 - a1, w = n === 2 ? r.in(5.6, 6.6) : r.in(7.6, 10); if (n === 2) { const x = a1 + r.in(2.6, 3.4), y = c1 - r.in(2.8, 3.6) - w; rows.push({ k: 2, a: x, c: x + w, part: 'keep' }, { k: 2, a: y, c: y + w, part: 'keep' }); if (r.yes(0.7)) { const q = r.yes(0.5) ? x : y; rows.push({ k: 3, a: q, c: q + w, part: 'keep' }); } }
  else { const x = a1 + r.in(3, room - w - 3); rows.push({ k: 2, a: x, c: x + w, part: 'keep', n: w > 9.4 ? 2 : 1 }); if (r.yes(0.75)) { const q = r.in(5.8, Math.min(w, 7)), s = x + (r.yes(0.5) ? 0 : w - q); rows.push({ k: 3, a: s, c: s + q, part: 'keep' }); } }
  if (tail === 'sting') { plats.push({ k: 1, a: a1 - 5.4, c: a1, part: 'tail', d: ['Tail', 'deck', 0.4, ['bench2', 'barrels']] }, { k: 2, a: a1 - 9.6, c: a1 - 4.4, part: 'tail' }); } else plats.push({ k: tail === 'low' ? 0 : 1, a: (tail === 'low' ? a : a1) - r.in(4, 5.2), c: tail === 'low' ? a : a1, part: 'porch' });
  return { rows, plats, boxes, legs: [a + 3, a + 6.2, c - 6.2, c - 3], mark: `strider.${hall ? 'hall' : 'rows'}.${tail}.n${up}.k${n}${rows.some((q) => q.part === 'keep' && q.k === 3) ? 'h' : ''}` };
}
/** Low and wide, a turret on top of it, and a claw at each end. */
function crab(r: R): Kit {
  const rows: Row[] = [], plats: Plat[] = [], W = r.in(24, 29), at = r.in(0.32, 0.68), w1 = r.in(11.5, 14), x = Math.max(2.8, Math.min(W - w1 - 2.8, W * at - w1 / 2)), w2 = r.in(7, 8.6), y = x + (w1 - w2) * r.in(0.2, 0.8), hall = r.yes(0.4), n = r.of([3, 4]);
  if (hall) { rows.push({ k: 0, a: x + w1 - 9, c: x + w1, part: 'shell', tall: true }, { k: 0, a: 0, c: x + w1 - 9, part: 'shell', n: x + w1 - 9 > 13.5 ? 3 : x + w1 - 9 > 9.4 ? 2 : 1 }); if (W - x - w1 > 4.4) rows.push({ k: 0, a: x + w1, c: W, part: 'shell' }); if (w1 - 9 > 3.4) rows.push({ k: 1, a: x, c: x + w1 - 9, part: 'turret' }); }
  else rows.push({ k: 0, a: 0, c: W, part: 'shell', n }, { k: 1, a: x, c: x + w1, part: 'turret', n: 2 });
  rows.push({ k: 2, a: y, c: y + w2, part: 'head', d: [r.of(BRIDGE)], far: 1.5 }); const end = rows.filter((q) => q.k === 0).reduce((m, q) => Math.max(m, q.c), 0), stub = end - (x + w1) > 2.4 ? end : 0;
  const fk = stub || end - x - w1 > 1 ? 1 : 0, arm = r.in(4, 5.6), claw = r.in(4.6, 5.8); plats.push({ k: fk, a: end, c: end + arm, part: 'arm' }, { k: fk, a: end + arm, c: end + arm + claw, part: 'hand', d: ['Claw', 'deck', 0.7, r.of([['car'], ['containerbox'], ['crates', 'casks']])] }, { k: 1, a: -r.in(4.4, 5.6), c: 0, part: 'hand' });
  const pod = r.yes(0.5) && W - (x + w1) > 8; if (pod && !hall) rows.push({ k: 1, a: W - 4.6, c: W, part: 'turret', d: [['Gun turret', 'steel', 0.6, ['shells']]] });
  return { rows, plats, boxes: [], legs: [2.4, 6, W * 0.4, W * 0.6, end - 6, end - 2.4], mark: `crab.${hall ? 'hall' : n}.${at < 0.44 ? 'rear' : at > 0.56 ? 'fore' : 'mid'}.${pod && !hall ? 'pod' : '-'}.f${fk}` };
}
/** Somebody's house. They didn't want to move, so it does. */
function house(r: R): Kit {
  const rows: Row[] = [], plats: Plat[] = [], w0 = r.in(12, 15.5), w1 = r.in(14.6, 18), s1 = r.in(-2.4, 2.4), a1 = s1 - w1 / 2, c1 = s1 + w1 / 2, u = r.in(6, 7.4), v = r.in(5.6, 6.8), lean = r.in(0, 1.6), left = r.yes(0.5), hang = r.in(-1.4, 0.8), cab: Deco[] = [['Wheelhouse', 'steel', 0.9, ['cockpit', 'helm', 'gauges']]];
  rows.push({ k: 0, a: -w0 / 2, c: w0 / 2, part: 'house', n: 2 }, { k: 1, a: a1, c: c1, part: 'house', n: w1 > 16.4 && r.yes(0.4) ? 3 : 2 }); const A = a1 + hang, C = c1 - lean; rows.push({ k: 2, a: A, c: A + u, part: 'house' }, { k: 2, a: C - v, c: C, part: 'house' });
  const [p, q] = left ? [A, A + u] : [C - v, C], o = r.in(-1, 1); rows.push({ k: 3, a: p + o, c: q + o * 0.4, part: 'attic', ...(r.yes(0.5) ? { d: cab, far: 1.5 } : { d: [['Attic', 'store', 0.3, ['trunk', 'crates', 'trunk']] as Deco], far: 1 }) }); if (rows[rows.length - 1].d !== cab) { rows[left ? 3 : 2].d = cab; rows[left ? 3 : 2].far = 1.4; }
  const porch = r.of([0, 1]), [b0, b1] = porch ? [a1, c1] : [-w0 / 2, w0 / 2]; plats.push({ k: porch, a: b0 - r.in(3.6, 4.6), c: b0, part: 'porch' }); if (r.yes(0.75)) plats.push({ k: porch ? 0 : 1, a: porch ? w0 / 2 : c1, c: (porch ? w0 / 2 : c1) + r.in(3, 4.4), part: 'porch', d: [r.of(['Balcony', 'Vegetable patch']), 'deck', 0.6, r.of([['planter', 'planter'], ['bench2', 'plant'], ['parasol']])] }); else plats.push({ k: 2, a: C, c: C + r.in(2.8, 3.6), part: 'porch' });
  return { rows, plats, boxes: [], legs: [-w0 / 4, w0 / 4], mark: `house.${left ? 'l' : 'r'}.b${porch}.${rows[rows.length - 1].d === cab ? 'top' : 'side'}.${plats[1].k}${w1 > 16.4 ? 'w' : ''}${b1 > 7 ? 'x' : ''}` };
}
/** How long before it gets there: enough to go round the lot with the men in the way, and not enough to stop and look at the view. */
export const clock = (walk: number, step: number) => Math.round((45 + walk * 2.5 + step * 2) / 5) * 5;
const between = (l: [number, number][], a: number, c: number): [number, number][] => l.flatMap(([p, q]): [number, number][] => (q <= a || p >= c ? [[p, q]] : ([[p, a], [c, q]] as [number, number][]).filter(([u, v]) => v - u > 0.12)));
const join = (l: [number, number][]) => l.sort((p, q) => p[0] - q[0]).reduce<[number, number][]>((o, [p, q]) => { const e = o[o.length - 1]; if (e && p <= e[1] + 0.05) e[1] = Math.max(e[1], q); else o.push([p, q]); return o; }, []);
/** What goes in a room: which floor, whose bit it is, and how tall. */
export type Fill = (q: Row) => Deco;
/** Floors, walls, doors, roofs, ways up, furniture and somewhere to stand, from a list of what goes where. */
export function assemble(b: Yard, K: Build, street: number, fills: (r: R) => Fill) {
  const r = b.r, min = Math.min(...K.rows.map((q) => q.a), ...K.plats.map((q) => q.a)), X = (v: number) => near(v - min); b.wide = WIDTH;
  const rows = K.rows.map((q) => ({ ...q, a: X(q.a), c: X(q.c) })), plats = K.plats.map((q) => ({ ...q, a: X(q.a), c: X(q.c) })), boxes = K.boxes.map((q) => ({ ...q, x0: X(q.x0), x1: X(q.x1), y0: near(q.y0), y1: near(q.y1) })), top = Math.max(...rows.map((q) => q.k + (q.tall ? 2 : 1)), ...plats.map((q) => q.k)), W = Math.max(...rows.map((q) => q.c), ...plats.map((q) => q.c), ...boxes.map((q) => q.x1));
  /** Round the back, where you get on. */
  const porch = K.on !== undefined ? plats[K.on] : plats.reduce((m, q) => (q.a < m.a ? q : m)), inside = (k: number, x: number) => rows.some((q) => (q.k === k || (q.tall && q.k + 1 === k)) && x > q.a && x < q.c);
  // ---- the floors: whatever's under a room, over one, or stuck on the side
  const deck: [number, number][][] = []; for (let k = 0; k <= top; k++) {
    let l = join([...rows.filter((q) => q.k === k || q.k + (q.tall ? 2 : 1) === k).map((q): [number, number] => [q.a, q.c]), ...plats.filter((q) => q.k === k).map((q): [number, number] => [q.a, q.c])]); for (const q of rows) if (q.tall && q.k + 1 === k) l = between(l, q.a, q.c); deck.push(l);
  }
  const stand = (k: number, x: number, d: number) => !inside(k, x + d * 0.6) && deck[k].some(([p, q]) => x + d * 1.5 > p && x + d * 1.5 < q && x + d * 0.2 > p - 0.1 && x + d * 0.2 < q + 0.1);
  // ---- the outside walls and the ones between rooms. A door if there's anywhere to go
  const end = (x: number, k: number, d: number) => { const at = near(d < 0 ? x : x - WALL), y = -k * H; if (k && K.blind?.some((v) => Math.abs(X(v) - x) < 0.05)) b.wall(at, y); else if (stand(k, x, d) || inside(k, x + d * 0.3)) b.door(at, y); else if (r.yes(0.6)) b.window(at, y); else b.wall(at, y); };
  const cells: { row: (typeof rows)[number]; x0: number; x1: number; g: [number, number][] }[] = [];
  for (const q of rows) { const y = -q.k * H, beside = rows.some((o) => o !== q && Math.abs(o.c - q.a) < 0.05 && (o.k === q.k || (o.tall && o.k + 1 === q.k))), upper = (d: number) => rows.some((o) => o !== q && Math.abs((d < 0 ? o.c : o.a) - (d < 0 ? q.a : q.c)) < 0.05 && (o.k === q.k + 1 || (o.tall && o.k + 1 === q.k + 1))); const g: [number, number][] = [];
    if (!beside) end(q.a, q.k, -1); end(q.c, q.k, 1); if (q.tall) { // a gallery wherever there's a door on to one
      const l = upper(-1), s = upper(1), both = l && s; if (!l) end(q.a, q.k + 1, -1); end(q.c, q.k + 1, 1); const w = near(r.in(2.8, 3.6)); for (const d of both ? [-1, 1] : [s ? 1 : -1]) { const [p, z] = d < 0 ? [q.a, near(q.a + w)] : [near(q.c - w), q.c]; b.slab(p, z, y - H); g.push([p, z]); b.rung(d < 0 ? z : p, y, y - H, -(d < 0 ? 1 : -1)); }
      if (r.yes(0.5) && !both) { const [p, z] = s ? [q.a, near(q.a + 1.9)] : [near(q.c - 1.9), q.c]; b.slab(p, z, y - H); g.push([p, z]); } }
    const n = q.n ?? 1, x0 = beside ? q.a : near(q.a + WALL), x1 = near(q.c - WALL), l = (x1 - x0) / n, cut = Array.from({ length: n - 1 }, (_, i) => near(x0 + l * (i + 1) + r.in(-0.16, 0.16) * l)); for (const m of cut) b.door(m, y); let s = x0; for (const m of [...cut, x1]) { cells.push({ row: q, x0: s, x1: m, g }); s = near(m + WALL); } }
  // ---- roofs: some with glass in them
  let glass = 0; deck.forEach((l, k) => { let s = l; if (k) for (const [p, q] of rows.filter((o) => o.k + (o.tall ? 2 : 1) === k).map((o): [number, number] => [o.a, o.c])) { let open: [number, number][] = [[p, q]]; for (const o of rows) if (o.k === k || (o.tall && o.k + 1 === k)) open = between(open, o.a, o.c); for (const o of plats) if (o.k === k) open = between(open, o.a, o.c); for (const o of boxes) if (Math.abs(o.y1 + k * H) < 0.1) open = between(open, o.x0, o.x1); for (const [u, v] of open) if (v - u > 5 && glass < 2 && k !== porch.k && r.yes(0.5)) { const x = near(r.in(u + 1.2, v - 3.4)); if (K.rungs?.some((o) => o.k0 === k && x < X(o.x) + 0.8 && x + 2.2 > X(o.x) - 1.4) || cells.some((o) => x < o.x1 + 0.5 && x + 2.2 > o.x1 - 0.1 && x > o.x0 - 0.5 && o.row.k + (o.row.tall ? 2 : 1) === k)) continue; s = between(s, x, near(x + 2.2)); b.skylight(x, near(x + 2.2), -k * H); glass++; } } for (const [p, q] of s) b.slab(near(p), near(q), -k * H); });
  for (const q of join(rows.filter((o) => o.k === 0).map((o): [number, number] => [o.a, o.c]))) b.box('hull', q[0], SLAB, q[1], 1.3); for (const q of boxes) b.box('cargo', q.x0, q.y0, q.x1, q.y1);
  for (const q of plats) b.balconies.push({ x0: q.a, x1: q.c, y: -q.k * H });
  // ---- the way up from each to the one over it, and out on to the top
  for (const q of rows) for (const o of rows) if (o.k + (o.tall ? 2 : 1) === q.k) { const lo = Math.max(o.a, q.a) + 0.9, hi = Math.min(o.c, q.c) - 0.9; if (hi - lo > 1.2 && !o.tall) { b.climb(-o.k * H, -q.k * H, lo, hi, 0.4); if (hi - lo > 11 && r.yes(0.6)) b.climb(-o.k * H, -q.k * H, lo, hi, 0.6); } }
  for (const q of rows) if (!q.tall && !rows.some((o) => o.k === q.k + 1 && o.a < q.c - 0.5 && o.c > q.a + 0.5) && (K.rungs?.some((o) => o.k0 === q.k + 1 && X(o.x) > q.a && X(o.x) < q.c) || r.yes(0.45))) b.climb(-q.k * H, -(q.k + 1) * H, q.a + 0.9, q.c - 0.9, 1);
  for (const q of plats) for (const o of plats) if (o.k === q.k - 1 && o.c > q.c + 0.7 && o.a < q.c) b.rung(q.c, -o.k * H, -q.k * H, -1);
  for (const q of boxes) if (q.k === 'pod') b.rung(q.x1, q.y1, q.y0, -1);
  for (const q of K.rungs ?? []) b.rung(X(q.x), near(-q.k0 * H), near(-q.k1 * H), q.side); K.skin?.(b, X);
  const sy = -porch.k * H, sx = near(porch.a + 1.2); b.walk((y) => y > 0.2, -9, W + 9); b.link(sx, sy); b.ledges(sx, sy);
  const far = (x: number, k: number, more = 0) => Math.abs(x - sx) / 9 + Math.abs(k - porch.k) * 0.5 + more, fill = fills(r); for (const q of cells) { const d = q.row.d?.[0] ?? fill(q.row); b.put(d, -q.row.k * H, q.x0, q.x1, far((q.x0 + q.x1) / 2, q.row.k, q.row.far), q.row.tall ? 2 * H : H); if (q.row.tall) for (const [p, z] of q.g) b.areas.push({ y: -(q.row.k + 1) * H, x0: p + 0.4, x1: z - 0.4, room: b.rooms.length - 1, men: 0, far: far(p, q.row.k + 1) }); }
  for (const q of plats) if (q.d) b.put(q.d, -q.k * H, q.a, q.c, far((q.a + q.c) / 2, q.k, 0.6), H, [q.a + 0.3, q.c - 0.3]);
  for (const q of boxes) if (q.k === 'pod') b.props = b.props.filter((o) => Math.abs(o.y - q.y1) > 0.1 || o.x < q.x0 - 0.8 || o.x > q.x1 + 0.8);
  b.box('ground', -170, street, W + 170, street + 12); b.settle(sx, sy, true, 0.6);
  for (const a of b.areas) if (Math.abs(a.y - sy) < (a.room < 0 ? 9 : 2.4) && a.x0 < sx + 11.4) { if (a.x1 - (sx + 11.4) > 3.4) a.x0 = near(sx + 11.4); else a.keep = true; } b.areas = b.areas.filter((a) => !(a.keep && a.room < 0)); b.marks.push(...K.mark.split('.')); if (!b.areas.some((a) => !a.keep && !a.solo)) for (const a of b.areas) a.keep = false; // no good, and it'll be thrown out for it
  for (const q of b.rooms) for (let i = 0; i < 4 && !b.props.some((o) => o.x > q.x0 && o.x < q.x1 && Math.abs(o.y - q.y1) < 0.1); i++) if (q.style !== 'deck') b.furnish(q.y1, q.x0, q.x1, q.sw, [SMALL[q.style] ?? 'plant']);
  if (b.props.some((q) => q.k === 'cockpit')) b.props = b.props.filter((q) => q.k !== 'helm'); // one set of controls: the big one, if there was room for it
  b.home = { x: near(sx + 1), y: sy };
  return { rows, plats, boxes, W, sx, sy, porch, X, parts: [...rows.map((q) => ({ k: q.part, x0: q.a, x1: q.c, y0: near(-(q.k + (q.tall ? 2 : 1)) * H), y1: near(-q.k * H) })), ...plats.map((q) => ({ k: q.part, x0: q.a, x1: q.c, y0: near(-q.k * H), y1: near(-q.k * H + SLAB) })), ...boxes] as Piece[] };
}
export function mech(r: R, step: number, code: string): Level {
  const b = new Yard(r), body = r.of(['titan', 'titan', 'titan', 'strider', 'strider', 'crab', 'crab', 'house', 'house'] as const), K = { titan, strider, crab, house }[body](r), street = near(r.in(8.2, 9.2)), { W, sx, sy, porch, X, parts } = assemble(b, K, street, (o) => { const low = deal(o, LOW), crew = deal(o, CREW), hall = deal(o, HALL), flat = deal(o, FLAT); return (q) => (q.tall ? hall.pop()! : body === 'house' ? flat.pop() ?? crew.pop()! : q.k === 0 || q.part === 'pack' ? low.pop() ?? crew.pop()! : crew.pop() ?? low.pop()!); });
  const y0 = Math.min(...b.solids.map((q) => q.y0)), goal = cast(b, 'mech', step), name = r.of(NAMES);
  if (goal.k === 'stop') goal.secs = clock(round(b, b.home, b.items), step);
  return level(b, 'mech', step, code, goal, name, name, { deep: street, safe: { x: sx, y: sy }, exits: [{ x: near(porch.a + 0.7), y: sy }], start: b.home, bounds: { x0: -16, y0: y0 - 12, x1: W + 16, y1: street + 2 }, building: { x0: 0, y0, x1: W, y1: 0 }, police: { x: sx, here: false, air: true }, out: { mech: { f: 1, body, street, v: STRIDE, legs: K.legs.map(X), hue: Math.floor(r() * 5), parts, name, no: 1 + Math.floor(r() * 98) } } });
}
