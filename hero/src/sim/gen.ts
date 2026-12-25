import { ALL_FOES, FOES, isFoe, type FoeId } from './foes';
import { isJail, lockup, snags, type Jail } from './cell';
import { Builder, H, LEVELS, perch, WALL, type Goal, type GoalKind, type GuardDef, type Kind, type Level, type Solid, type Span, type Spot, type Stair } from './level';
import { flaws, isOutside, outdoors, OUTSIDE, turned as turnedOut, type Outside } from './out';
import { streetWay, waysIn } from './ways';
/** Buildings made by rule, from a code like "flats-7k3f-2": what sort, which one, and how dangerous. The same code always gives the same building. */
export type Sort = 'flats' | 'bank' | 'depot' | 'tower' | 'house' | 'museum' | 'club' | 'hospital' | 'lord';
/** Everywhere that isn't the Landlord's. */
export const SORTS: Sort[] = ['flats', 'bank', 'depot', 'tower', 'house', 'museum', 'club', 'hospital'];
/** Anywhere there might be a call. */
export const PLACES: (Sort | Outside)[] = [...SORTS, ...OUTSIDE];
/** Danger allowed for each call of the week. Mercer Street scores 8.5, the bank 10.5 and the flats 12. */
export const BUDGET = [7, 9, 10.5, 12, 13.5, 15];
export const WEIGHT: Record<Kind, number> = { thug: 1, gun: 1.5, look: 1.5, shot: 2, taker: 2, snipe: 2 };
export const danger = (l: Level) => l.guards.reduce((a, g) => a + WEIGHT[g.kind], 0);
const CODE = /^(flats|bank|depot|tower|house|museum|club|hospital|lord|twins|surgeon|major|overtime|switch|everyman|hush|cells|den|train|site|docks|fair|road)-([0-9a-z]{1,6})-([0-5])$/;
export const isCode = (s: string) => CODE.test(s);
export const newCode = (sort: Sort | FoeId | Jail | Outside, step: number, rnd: () => number) => `${sort}-${Math.floor(rnd() * 36 ** 4).toString(36).padStart(4, '0')}-${Math.max(0, Math.min(BUDGET.length - 1, step))}`;
/** Any building, hand-made or not, by its id. */
export const levelOf = (id: string): Level => (isCode(id) ? generate(id) : (LEVELS[id] ?? LEVELS.mercer)());

const mulberry = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
type R = { (): number; in(a: number, b: number): number; of<X>(l: readonly X[]): X; yes(p: number): boolean };
const dice = (seed: number): R => { const r = mulberry(seed); return Object.assign(() => r(), { in: (a: number, b: number) => a + r() * (b - a), of: <X>(l: readonly X[]) => l[Math.floor(r() * l.length)], yes: (p: number) => r() < p }); };
const near = (v: number, s = 0.1) => Math.round(v / s) * s;
const last = new Map<string, Level>();
/** Late in the week, some of the lookouts have rifles. Rolled on its own so nothing else in the building moves. */
function rifles(l: Level, seed: number, step: number): Level {
  if (step < 2 || dice(seed * 31 + step * 7 + 5)() > (step > 3 ? 0.6 : 0.45)) return l; if (l.guards.some((g, i) => g.kind === 'look' && i !== l.goal?.boss && perch(l, g))) l.call = l.call.replace('Lookout on', 'Sniper on').replace(/ (Mind the edges|Nobody looks in the water\. None of them can swim|The music covers a lot)\./, ' Sniper up top.'); return l;
}
export function generate(code: string): Level {
  const had = last.get(code); if (had) return had; const m = CODE.exec(code)!, seed = parseInt(m[2], 36), step = +m[3]; let lv: Level | null = null; if (isJail(m[1])) { for (let k = 0; k < 60; k++) { const r = dice(seed * 1213 + k * 5381 + step * 37 + (m[1] === 'den' ? 7 : 0)), q = lockup(m[1], r, step, code); if (snags((lv = r.yes(0.5) ? flip(q, q.building.x1) : q)).length === 0) break; } last.set(code, lv!); return lv!; }
  if (isOutside(m[1])) { const kind = m[1]; for (let k = 0; k < 80; k++) { const r = dice(seed * 1409 + k * 6607 + step * 41 + OUTSIDE.indexOf(kind) * 90011), q = outdoors(kind, r, step, code); if (flaws((lv = r.yes(0.5) && kind !== 'road' ? flip(q, q.building.x1) : q)).length === 0) break; } if (last.size > 40) last.clear(); last.set(code, rifles(lv!, seed, step)); return lv!; }
  for (let k = 0; k < 60; k++) { const q = draft(isFoe(m[1]) ? FOES[m[1]].home : (m[1] as Sort), dice(seed * 977 + k * 7919 + step * 31 + (isFoe(m[1]) ? 8 + ALL_FOES.indexOf(m[1]) : SORTS.indexOf(m[1] as Sort)) * 104729), step, code, isFoe(m[1]) ? m[1] : undefined); lv = q; if (!faults(q).length && waysIn(q, 3).size >= 3) break; }
  if (last.size > 40) last.clear(); last.set(code, isFoe(m[1]) ? lv! : rifles(lv!, seed, step)); return lv!;
}

const STREET = ['Larkin', 'Dorsey', 'Penhallow', 'Quill', 'Ashby', 'Marlowe', 'Tanner', 'Bellweather', 'Cutter', 'Sable', 'Finch', 'Harrow', 'Osprey', 'Vesper', 'Lantern', 'Orchard', 'Pike', 'Garnet', 'Hollis', 'Wick'];
const TITLE: Record<Sort, (r: R, s: string) => [string, string]> = { // on the card, and in the paper
  flats: (r, s) => { const n = `${s} ${r.of(['Flats', 'Court', 'House', 'Buildings', 'Mansions'])}`; return [n, n]; }, bank: (r, s) => { const n = `${s} ${r.of(['Savings', 'Trust', 'Credit Union', 'Mutual', '& Sons Bank'])}`; return [n, n]; },
  depot: (r, s) => { const n = `${s} ${r.of(['Freight', 'Cold Storage', 'Depot', 'Haulage', 'Wharf'])}`; return [n, n]; }, tower: (r, s) => { const n = `${s} ${r.of(['Tower', 'Insurance', 'Holdings', '& Partners', 'Media'])}`; return [n, n]; },
  house: (r, s) => { const n = `${s} ${r.of(['Manor', 'Lodge', 'Hall', 'Grange', 'Villa'])}`; return [n, n]; }, museum: (r, s) => { const n = r.of([`${s} Museum`, `The ${s} Collection`, `${s} Institute`]); return [n, n]; },
  club: (r, s) => { const n = r.of([`Club ${s}`, `The Blue ${s}`, `${s}\u2019s`, `The ${s} Rooms`]); return [n, n]; }, hospital: (r, s) => { const n = r.of([`St ${s}\u2019s`, `${s} General`, `${s} Infirmary`]); return [n, n]; }, lord: () => ['Eden Tower', 'Eden Tower'],
};
const THEM: Record<Sort, string> = { flats: 'gang members', bank: 'robbers', depot: 'smugglers', tower: 'gunmen', house: 'burglars', museum: 'thieves', club: 'gangsters', hospital: 'raiders', lord: 'enforcers' };
type Deco = [name: string, style: string, lit: number, props: string[]];
const ROOMS: Record<Sort, { ground: Deco[]; upper: Deco[]; hall: Deco; under: Deco }> = {
  flats: { hall: ['Landing', 'lobby', 0.8, []], under: ['Cellar', 'store', 0.3, ['crates', 'bikes', 'boiler']], ground: [['Laundry', 'tile', 0.4, ['washer', 'washer', 'basket']], ['Entrance', 'lobby', 0.9, ['post', 'plant', 'bikes']], ['Bike store', 'store', 0.3, ['bikes', 'crates', 'bikes']]], upper: [['Flat', 'pent', 0.7, ['sofa', 'tv', 'plant', 'art']], ['Flat', 'bed', 0.4, ['bed', 'art', 'wardrobe']], ['Flat', 'kitchen', 0.6, ['stove', 'fridge', 'table']], ['Flat', 'gallery', 0.7, ['sofa', 'shelf', 'easel']], ['Flat', 'tile', 0.4, ['bath', 'washer', 'plant']]] },
  bank: { hall: ['Banking hall', 'marble', 1, ['counter', 'atm', 'counter', 'clock', 'plant']], under: ['Vault', 'steel', 0.9, ['vault', 'cash', 'boxes', 'cash', 'boxes']], ground: [['Back office', 'office', 0.7, ['desk', 'shelf', 'desk']], ['Deposit boxes', 'steel', 0.4, ['boxes', 'boxes', 'safe']], ['Security', 'server', 0.6, ['screens', 'desk']]], upper: [['Manager', 'pent', 0.8, ['desk', 'art', 'sofa', 'safe']], ['Staff room', 'kitchen', 0.3, ['sofa', 'cooler', 'fridge']], ['Records', 'store', 0.3, ['shelf', 'cabinet', 'shelf']], ['Loans', 'office', 0.6, ['desk', 'plant', 'cooler']], ['Boardroom', 'panel', 0.6, ['meeting', 'art', 'clock']]] },
  depot: { hall: ['Loading hall', 'bay', 0.8, ['van', 'container', 'forklift', 'crates']], under: ['Cold store', 'cold', 0.4, ['carcass', 'crates', 'carcass', 'pallet']], ground: [['Goods in', 'store', 0.5, ['pallet', 'forklift', 'crates']], ['Workshop', 'bay', 0.7, ['bench', 'tyres', 'bench']], ['Paint shop', 'bay', 0.5, ['barrels', 'pallet', 'barrels']]], upper: [['Site office', 'office', 0.8, ['desk', 'whiteboard', 'cabinet']], ['Tea room', 'kitchen', 0.4, ['fridge', 'table', 'cooler']], ['Stock', 'store', 0.3, ['shelf', 'pallet', 'shelf']], ['Lockers', 'tile', 0.4, ['lockers', 'lockers']], ['Lost property', 'store', 0.3, ['crates', 'bikes', 'shelf']]] },
  tower: { hall: ['Lobby', 'marble', 0.9, ['reception', 'plant', 'sofa']], under: ['Boiler room', 'store', 0.3, ['boiler', 'crates', 'boiler']], ground: [['Post room', 'office', 0.5, ['shelf', 'copier', 'crates']], ['Storage', 'store', 0.2, ['crates', 'cabinet']], ['Garage', 'bay', 0.8, ['van', 'tyres']]], upper: [['Open plan', 'office', 0.7, ['cubicle', 'cubicle', 'cooler', 'cubicle']], ['Server room', 'server', 0.3, ['servers', 'servers', 'servers']], ['Boardroom', 'panel', 0.8, ['meeting', 'whiteboard', 'plant']], ['Corner office', 'pent', 0.8, ['desk', 'art', 'sofa', 'golf']], ['Break room', 'kitchen', 0.4, ['table', 'fridge', 'cooler']], ['Archive', 'store', 0.2, ['cabinet', 'shelf', 'cabinet']], ['Print room', 'office', 0.4, ['copier', 'copier', 'shelf']]] },
  house: { hall: ['Entrance hall', 'panel', 0.9, ['clock', 'armour', 'art']], under: ['Wine cellar', 'cave', 0.3, ['wine', 'casks', 'wine']], ground: [['Kitchen', 'kitchen', 0.7, ['stove', 'fridge', 'table']], ['Dining room', 'dining', 0.8, ['banquet', 'art', 'cabinet']], ['Garage', 'bay', 0.4, ['van', 'tyres']]], upper: [['Library', 'library', 0.7, ['bookcase', 'fire', 'bookcase', 'globe']], ['Music room', 'dining', 0.6, ['piano', 'art', 'plant']], ['Master bedroom', 'bed', 0.4, ['bed', 'wardrobe', 'art']], ['Bathroom', 'tile', 0.4, ['bath', 'basin']], ['Study', 'library', 0.6, ['desk', 'bookcase', 'fire']], ['Nursery', 'nursery', 0.4, ['cot', 'horse', 'blocks']], ['Trophy room', 'panel', 0.5, ['trophy', 'armour', 'trophy']]] },
  museum: { hall: ['Great hall', 'great', 0.9, ['dino', 'rope', 'column', 'column']], under: ['Conservation', 'steel', 0.4, ['bench', 'crates', 'statue', 'case']], ground: [['Gift shop', 'gallery', 0.6, ['case', 'shelf', 'reception']], ['Cloakroom', 'panel', 0.4, ['wardrobe', 'lockers']], ['Arms and armour', 'panel', 0.6, ['armour', 'case', 'armour']]], upper: [['Egypt', 'sand', 0.7, ['mummy', 'column', 'vase', 'mummy']], ['Old masters', 'dining', 0.8, ['art', 'rope', 'art', 'bench2']], ['Minerals', 'server', 0.6, ['case', 'case', 'gem']], ['Sculpture', 'gallery', 0.7, ['statue', 'column', 'statue']], ['Natural history', 'library', 0.5, ['bear', 'case', 'globe']], ['Store', 'store', 0.2, ['crates', 'vase', 'crates']]] },
  club: { hall: ['Dance floor', 'club', 1, ['disco', 'speaker', 'dj', 'speaker', 'poles']], under: ['Cellar', 'cave', 0.4, ['casks', 'crates', 'casks']], ground: [['Bar', 'club', 0.9, ['bar', 'stools']], ['Cloakroom', 'panel', 0.4, ['wardrobe', 'reception']], ['Kitchen', 'kitchen', 0.6, ['stove', 'fridge', 'crates']]], upper: [['VIP lounge', 'dining', 0.8, ['booth', 'bar', 'booth']], ['Dressing room', 'nursery', 0.6, ['mirror', 'wardrobe', 'mirror']], ['Card room', 'library', 0.6, ['cards', 'bar', 'cards']], ['Counting room', 'steel', 0.5, ['cash', 'safe', 'desk']], ['Toilets', 'tile', 0.4, ['stalls', 'basin']], ['Office', 'panel', 0.6, ['desk', 'sofa', 'tank']]] },
  lord: { hall: ['Reception', 'marble', 1, ['reception', 'statue', 'plant']], under: ['Boiler room', 'store', 0.3, ['boiler', 'crates']], ground: [['Post room', 'office', 0.5, ['shelf', 'copier', 'crates']], ['Arrears', 'store', 0.6, ['cabinet', 'cabinet', 'desk']]], upper: [['Monitoring', 'server', 0.7, ['screens', 'desk', 'servers']], ['Evictions', 'office', 0.7, ['cubicle', 'cabinet', 'cubicle']], ['Deeds', 'steel', 0.5, ['safe', 'boxes', 'cabinet']], ['Boardroom', 'panel', 0.8, ['meeting', 'art', 'clock']], ['Model city', 'gallery', 0.8, ['case', 'blocks', 'case']], ['Penthouse', 'pent', 0.9, ['desk', 'art', 'tank', 'golf']], ['Showroom', 'pent', 0.6, ['sofa', 'art', 'plant']], ['Rent room', 'steel', 0.6, ['cash', 'safe', 'desk']]] },
  hospital: { hall: ['Reception', 'ward', 1, ['reception', 'seats', 'plant']], under: ['Morgue', 'cold', 0.3, ['drawers', 'slab', 'drawers']], ground: [['Emergency', 'ward', 0.9, ['gurney', 'drip', 'gurney']], ['Pharmacy', 'ward', 0.6, ['pills', 'pills', 'reception']], ['Ambulance bay', 'bay', 0.6, ['ambulance']]], upper: [['Ward', 'ward', 0.6, ['gurney', 'drip', 'gurney', 'drip', 'gurney']], ['Theatre', 'tile', 0.8, ['optable', 'monitor', 'drip']], ['Radiology', 'server', 0.5, ['scanner', 'xray']], ['Nurses\u2019 station', 'office', 0.7, ['desk', 'cabinet', 'cooler']], ['Laboratory', 'steel', 0.5, ['lab', 'lab', 'fridge']], ['Waiting room', 'ward', 0.6, ['seats', 'tv', 'plant']], ['Linen', 'store', 0.2, ['shelf', 'basket']]] },
};
/** The job, by sort of place. */
const GOALS: Record<Sort, GoalKind[]> = { flats: ['free', 'free', 'clear', 'boss'], bank: ['free', 'free', 'steal', 'clear'], depot: ['bomb', 'boss', 'steal', 'clear'], tower: ['steal', 'bomb', 'boss', 'clear'], house: ['boss', 'steal', 'free', 'clear'], museum: ['steal', 'steal', 'bomb', 'clear'], club: ['boss', 'boss', 'free', 'clear'], hospital: ['free', 'bomb', 'free', 'clear'], lord: ['lord'] };
const LOOT: Record<Sort, string[]> = { flats: ['ledger'], bank: ['bonds', 'ledger'], depot: ['manifest', 'prototype'], tower: ['hard drive', 'contract'], house: ['will', 'necklace'], museum: ['mask', 'crown', 'idol'], club: ['ledger', 'tape'], hospital: ['vaccine'], lord: [] };
const BOSSES = ['Big Sal', 'The Accountant', 'Mother Quill', 'Tommy Teeth', 'The Dentist', 'Uncle Benny', 'Lady Wick', 'Two-Times', 'The Upholsterer', 'Nice Dave', 'Aunt Agatha', 'Mister Pike'];
/** Not taking everyone on is easier, so there are a few more of them. */
export const allowed = (l: { danger?: number; goal?: Goal }) => BUDGET[l.danger ?? 0] + (l.goal && l.goal.k !== 'clear' ? 1 : 0);
interface Area { floor: number; x0: number; x1: number; room: number; men: number; held: number }
type Gap = [number, number];

/** One attempt. The front door is always on the left here; half of them are flipped at the end. */
function draft(sort: Sort, r: R, step: number, code: string, v?: FoeId): Level {
  const b = new Builder(), D = ROOMS[sort], late = step >= 2, y = (i: number) => (i === 0 ? 0 : -i * H);
  const [w0, w1] = { flats: [17, 21], bank: [29, 34], depot: [27, 33], tower: [20, 27], house: [19, 24], museum: [29, 35], club: [26, 31], hospital: [26, 32], lord: [25, 28] }[sort], W = near(r.in(w0, w1), 0.5);
  const n = sort === 'flats' ? (late ? r.of([4, 5]) : r.of([3, 4])) : sort === 'house' ? r.of([2, 3, 3]) : sort === 'lord' ? 4 : sort === 'hospital' ? r.of([3, 3, 4]) : sort !== 'tower' ? r.of([2, 2, 3]) : late ? r.of([4, 5]) : r.of([3, 4]);
  const base = r.yes({ flats: 0.25, bank: 0.85, depot: 0.4, tower: 0.25, house: 0.6, museum: 0.4, club: 0.6, hospital: 0.5, lord: 0 }[sort]), lo = base ? -1 : 0, bx0 = near(r.in(5, 8)), bx1 = near(W - r.in(1.5, 5));
  // ---- the big shapes: a hall two floors high, or a hole between two floors
  const gaps = new Map<number, Gap>(); let hall = 0, mezz = 0;
  if (sort === 'bank' || sort === 'museum' || sort === 'club' || (sort === 'depot' && r.yes(0.85))) { mezz = near(r.in(5, 6.4)); hall = near(W * r.in(0.46, 0.6)); gaps.set(1, [mezz, hall]); }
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
  const BIG: Record<string, number> = { van: 4.7, ambulance: 4.9, banquet: 4.7, meeting: 4.7, bar: 4.1, container: 4.3, stove: 2.9, gurney: 3.2, booth: 3.6, dj: 3.2 }; // don't call it a garage if the van won't go in
  const deco = (l: Deco[], room: number): Deco => { const fits = l.filter((d) => room > (BIG[d[3][0]] ?? 0)), q = fits.filter((d) => !used.has(d[0]) || sort === 'flats'), d = r.of(q.length ? q : fits.length ? fits : l); used.add(d[0]); return d; };
  const furnish = (f: number, x0: number, x1: number, sw: number, l: string[]) => {
    const wide: Record<string, number> = { van: 2, ambulance: 2.1, counter: 1.6, bed: 1.4, sofa: 1.3, table: 1.1, meeting: 2, banquet: 2, dino: 3.1, bar: 1.7, booth: 1.4, dj: 1.2, cubicle: 1.1, reception: 1.3, gurney: 1.2, scanner: 1.6, optable: 1.2, container: 1.8, forklift: 1.2, piano: 1.2, bath: 1.1, bench: 1.1, bench2: 1, lab: 1.2, cards: 1.1, drawers: 1.1, boxes: 0.9, vault: 1.2, casks: 1.1, stalls: 1.4, slab: 1.2, seats: 1.2, tank: 1, screens: 1.1, golf: 1, bikes: 1, wine: 0.9, disco: 0.6, bookcase: 0.9, rope: 1, poles: 1 }, high = new Set(['art', 'clock', 'xray', 'whiteboard', 'disco', 'trophy', 'carcass', 'screens']), busy = stairs.filter((s) => s.i === f).map((s): Gap => [Math.min(s.x0, s.x1) - 0.3, Math.max(s.x0, s.x1) + 0.3]), g = gaps.get(f), took: Gap[] = [], one = new Set(['dino', 'vault', 'banquet', 'meeting', 'disco', 'fire', 'dj', 'piano', 'scanner', 'optable', 'ambulance', 'van', 'counter', 'reception', 'clock', 'forklift', 'container', 'stove', 'bath', 'bar', 'bed', 'whiteboard', 'tank', 'rope', 'poles', 'globe', 'horse', 'cot', 'bear', 'golf', 'fridge', 'table', 'tv', 'screens']);
    // what the room is known for goes in first, wherever there's space; then a few more, if there's still a lot of floor
    const put = (p: string) => { const h = wide[p] ?? 0.65, over = high.has(p) || p === 'column'; if (x1 - x0 < h * 2 + 0.5) return; for (let k = 0; k < 16; k++) { const c = r.in(x0 + h + 0.2, x1 - h - 0.2), hit = (q: Gap, m: number) => c + h + m > q[0] && c - h - m < q[1]; if ((!over && busy.some((q) => hit(q, 0))) || took.some((q) => hit(q, 0.12)) || (g && hit(g, 0)) || Math.abs(c - sw) < h + 0.15) continue; took.push([c - h, c + h]); props.push({ k: p, x: near(c), y: y(f) }); return; } };
    for (const p of l) put(p); const more = l.filter((p) => !one.has(p)); for (let k = 0; more.length && k < (x1 - x0) / 3.4 - l.length; k++) put(more[k % more.length]);
  };
  for (let f = lo; f < n; f++) {
    const c = cuts(f), g = gaps.get(f), xs = f < 0 ? [bx0 - WALL, bx1] : [0, ...c, W - WALL], tall = hall > 0 && f >= 0 && f <= 1;
    if (f > 0) { if (g) { b.slab(0, g[0], y(f)); b.slab(g[1], W, y(f)); } else b.slab(0, W, y(f)); }
    if (f >= 0) c.forEach((x) => { if (tall && f === 1 && x === hall) b.window(x, y(f)); else b.door(x, y(f)); });
    for (let k = 0; k + 1 < xs.length; k++) {
      const x0 = near(xs[k] + WALL), x1 = near(xs[k + 1]); let room = b.rooms.length;
      if (tall && k === 0 && f === 1) room = b.rooms.findIndex((q) => q.name === D.hall[0]); // the gallery round the hall is part of it
      else {
        const d = f < 0 ? D.under : (tall && k === 0) || (sort === 'flats' && k === 1) ? D.hall : f === 0 && k === 0 && (sort === 'tower' || sort === 'house' || sort === 'hospital' || sort === 'lord') ? D.hall : deco(f === 0 ? D.ground : D.upper, x1 - x0 - (stairs.some((q) => q.i === f && Math.min(q.x0, q.x1) >= x0 && Math.max(q.x0, q.x1) <= x1) ? 3.6 : 0)), sw = near(r.yes(0.5) ? x0 + 0.6 : x1 - 0.6), name = d[0] === 'Flat' ? `Flat ${f}${k ? 'B' : 'A'}` : d[0];
        b.room(name, y(f), x0, x1, sw, r.yes(d[2]), d[1], tall && k === 0 ? 2 * H : H); furnish(f, x0, x1, sw, d[3]);
      }
      const parts: Gap[] = g && x0 < g[0] && x1 > g[0] ? [[x0, g[0] - 0.4], [g[1] + 0.4, x1]] : [[x0, x1]]; for (const [a, q] of parts) if (q - a > 2.4) areas.push({ floor: f, x0: a, x1: q, room, men: 0, held: 0 });
    }
  }
  // ---- outside walls: windows mostly, a balcony or two, the odd blank
  const pipes: Level['pipes'] = [{ x: -5.69, y0: -hl, y1: 0, side: -1 }, { x: rx - 0.31, y0: -hr, y1: 0, side: 1 }], ends: Record<number, [number, number]> = {}; let high = [0, 0];
  b.door(0, 0); if (sort === 'depot' || r.yes(0.65)) b.door(W - WALL, 0); else { r(); b.window(W - WALL, 0); } // never a blank wall: you might be out there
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
  const guards: GuardDef[] = [], hostages: Spot[] = [], cost = () => guards.reduce((a, g) => a + WEIGHT[g.kind], 0), aim = v ? 'lord' : r.of(GOALS[sort]), goal: Goal = { k: aim, ...(v ? { v } : {}), what: v ? FOES[v].what : aim === 'boss' ? r.of(BOSSES) : aim === 'steal' ? r.of(LOOT[sort]) : '' }, items: Spot[] = [], budget = allowed({ danger: step, goal });
  const post = (kind: Kind, a: Area, lo_ = a.x0 + 0.9, hi = a.x1 - 0.9, wait = r.in(1.6, 3.4)) => { a.men++; const l = Math.max(a.x0 + 0.5, lo_), h = Math.min(a.x1 - 0.5, hi), x = r.in(l, h); guards.push({ kind, x: near(x), y: y(a.floor) + (a.floor < 0 ? 0 : 0), f: r.yes(0.5) ? 1 : -1, a: near(l), b: near(h), wait: near(wait) }); };
  const front = areas.find((a) => a.floor === 0)!; post(late && r.yes(0.6) ? 'shot' : 'gun', front, front.x0 + 1.6, front.x0 + r.in(4, 5.5), r.in(3, 5)); guards[0].f = -1; // the way in they expect you to use
  const withHeld = aim === 'free' || (aim !== 'bomb' && aim !== 'lord' && r.yes(aim === 'clear' ? 0.6 : 0.35)), wide = areas.filter((a) => a.x1 - a.x0 > 4 && a !== front && !(sort === 'flats' && b.rooms[a.room].name === 'Landing'));
  if (withHeld) {
    const far = wide.slice().sort((p, q) => Math.abs(q.floor) + (q.floor < 0 ? 1.5 : 0) - Math.abs(p.floor) - (p.floor < 0 ? 1.5 : 0)), main = sort === 'bank' && r.yes(0.5) ? front : r.of(far.slice(0, 3)), hold = (a: Area, k: number) => { const m = a === front ? a.x1 - 3 : r.in(a.x0 + 1.4, a.x1 - 1.4 - (k - 1) * 1.7); for (let i = 0; i < k; i++) hostages.push({ x: near(Math.min(a.x1 - 0.8, m + i * 1.7)), y: y(a.floor) }); a.held += k; return m; };
    const k = r.of(step ? [1, 2, 2] : [1, 2]), m = hold(main, k); b.rooms[main.room].on = true; if (step > 0 || sort === 'bank') post('taker', main, m + (k - 1) * 0.85 - 1.1, m + (k - 1) * 0.85 + 1.1, 4); else post('gun', main);
    const rest = wide.filter((a) => a !== main && a.floor !== main.floor); for (let i = 0; i < (step ? r.of([1, 2]) : r.of([0, 1])) && rest.length; i++) { const a = rest.splice(Math.floor(r() * rest.length), 1)[0]; hold(a, 1); if (!a.men) post(r.yes(0.6) ? 'gun' : 'thug', a); }
  }
  if (aim === 'steal' || aim === 'bomb' || aim === 'boss') { // deep in the building, one to a floor where there are enough of them
    const far = wide.slice().sort((p, q) => Math.abs(q.floor) + (q.floor < 0 ? 1.5 : 0) + q.x1 / W * 0.4 - Math.abs(p.floor) - (p.floor < 0 ? 1.5 : 0) - p.x1 / W * 0.4), use: Area[] = aim === 'bomb' ? [] : far.slice(0, 1); if (aim === 'bomb') for (const a of far.concat(far)) if (use.length < (step ? 3 : 2) && !use.includes(a) && (!use.some((q) => q.floor === a.floor) || far.every((q) => use.some((o) => o.floor === q.floor)))) use.push(a);
    if (aim === 'boss' && use[0]) { goal.boss = guards.length; post(late ? 'shot' : 'gun', use[0], use[0].x0 + 1, use[0].x1 - 1); b.rooms[use[0].room].on = true; } else for (const a of use) { items.push({ x: near(r.in(a.x0 + 1.2, a.x1 - 1.2)), y: y(a.floor) }); if (!a.men) post(r.yes(0.6) ? 'gun' : 'thug', a); }
  }
  if (v && v !== 'lord') { // wherever's furthest from the front door; the others as far from there as they can get
    const deep = wide.slice().sort((p, q) => Math.abs(q.floor) + q.x1 / W * 0.4 - Math.abs(p.floor) - p.x1 / W * 0.4), a = deep[0], away = (l: Area[]) => wide.filter((q) => !l.includes(q) && !q.men).sort((p, q) => Math.min(...l.map((o) => Math.abs(o.floor - q.floor) * 12 + Math.abs(o.x0 - q.x0))) - Math.min(...l.map((o) => Math.abs(o.floor - p.floor) * 12 + Math.abs(o.x0 - p.x0))))[0];
    if (a) { goal.boss = guards.length; post(FOES[v].kind, a, a.x0 + 1, a.x1 - 1); b.rooms[a.room].on = true; const at = [a]; for (let i = 0; i < (v === 'twins' ? 1 : v === 'everyman' ? 3 : 0); i++) { const q = away(at) ?? areas.find((o) => !o.men && !at.includes(o)); if (!q) break; at.push(q); if (v === 'twins') goal.two = guards.length; post('gun', q); if (v === 'everyman') guards[guards.length - 1].fake = true; } }
  }
  if (v === 'lord') { // him at the top, and what he runs the place with on the three floors under him
    const top = wide.filter((a) => a.floor === n - 1).sort((p, q) => q.x1 - q.x0 - p.x1 + p.x0)[0]; if (top) { goal.boss = guards.length; post('shot', top, top.x0 + 1, top.x1 - 1); b.rooms[top.room].on = true; }
    for (let f = 0; f < n - 1; f++) { const l = areas.filter((a) => a.floor === f && a.x1 - a.x0 > 3.6).sort((p, q) => (f % 2 ? p.x0 - q.x0 : q.x0 - p.x0)), a = l[0]; if (a) { items.push({ x: near(r.in(a.x0 + 1.2, a.x1 - 1.2)), y: y(f) }); if (!a.men) post('gun', a); } }
  }
  if (hatch) { const s = spans.find((q) => q.y === y(n) && hatch.x1 >= q.x0 - 0.3 && hatch.x1 <= q.x1 + 0.3); if (s && s.x1 - s.x0 > 3) guards.push({ kind: 'look', x: near((s.x0 + s.x1) / 2), y: y(n), f: r.yes(0.5) ? 1 : -1, a: near(Math.max(1.6, s.x0 + 0.6)), b: near(s.x1 - 0.6), wait: near(r.in(2.8, 3.8)) }); }
  for (let t = 0; t < 80 && cost() < budget - 0.6; t++) { // then fill the emptiest places, biggest first
    const l = areas.filter((a) => a.men < (a.x1 - a.x0 > 8 ? 2 : 1) && a.x1 - a.x0 > 3.4), a = (l.length ? l : areas).slice().sort((p, q) => p.men * 9 - q.men * 9 + (q.x1 - q.x0 - p.x1 + p.x0) * 0.5 + (r() - 0.5) * 7)[0], room = budget - cost(), kind: Kind = room < 1.4 ? 'thug' : late && room >= 2 && r.yes(0.14) ? 'shot' : r.yes(0.3) ? 'thug' : 'gun', L = a.x1 - a.x0 - 1.8, len = Math.min(L, r.in(3, 9)), s = a.x0 + 0.9 + r() * (L - len);
    post(kind, a, s, s + len); const nx = areas.find((q) => q !== a && q.floor === a.floor && Math.abs(q.x0 - WALL - a.x1) < 0.05); if (nx && !gaps.get(a.floor) && r.yes(0.22)) guards[guards.length - 1].b = near(nx.x0 + 1.6); // some rounds go through a door
  }
  // ---- somewhere dark to work from: at least one dark room with a window or balcony on to the street
  const edge = b.rooms.filter((q) => q.y1 < -1 && (q.x0 < 0.4 || q.x1 > W - 0.4) && !hostages.some((h) => h.y === q.y1 && h.x > q.x0 && h.x < q.x1)); if (edge.length && !edge.some((q) => !q.on)) r.of(edge).on = false;
  b.rooms[front.room].on = true; for (const q of b.rooms.slice().sort((a, c) => c.x1 - c.x0 - (a.x1 - a.x0))) if (b.rooms.filter((o) => o.on).length < b.rooms.length * 0.45 && b.rooms.filter((o) => !o.on).length > 1 && !q.on && !(edge.includes(q) && edge.filter((o) => !o.on).length < 2)) q.on = true; // never a building that's all dark
  if (v === 'major') b.rooms.forEach((q) => { if (q !== b.rooms[front.room]) q.on = false; });
  const [name, place] = v ? [FOES[v].place, FOES[v].place] : TITLE[sort](r, r.of(STREET)), men = guards.filter((g) => !g.fake).length, k = hostages.length, lk = guards.some((g) => g.kind === 'look'), sh = guards[0].kind === 'shot';
  const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'], num = (v: number) => NUM[v] ?? String(v), low = (v: number) => num(v).toLowerCase();
  const tips = [guards.some((g) => g.kind === 'taker') && 'The hostage-taker shoots if he sees you.', lk && 'Lookout on the roof.', sh && 'Shotgun on the door.'].filter((q): q is string => !!q), tip = r.of(tips.length ? tips : ['']), brief = `${num(men)} men${k ? `, ${low(k)} ${k === 1 ? 'hostage' : 'hostages'}` : ''}.`;
  const lv: Level = { goal, items, sort, music: sort === 'club', solids: b.solids, panes: b.panes, doors: b.doors, rooms: b.rooms, balconies: b.balconies, id: code, name, place, them: v ? FOES[v].them : THEM[sort], danger: step, brief, call: v ? FOES[v].tip : `${brief} ${tip}`.trim(), deep: base ? H : 0,
    stairs: stairs.map(({ x0, x1, y0, y1 }) => ({ x0, x1, y0, y1 })), spans, pipes, guards, hostages, safe: { x: -4.6, y: 0 }, exits: [{ x: -14.4, y: -hl }, r.yes(0.5) ? { x: rx + 9, y: -hr } : { x: rx - 1.4, y: 0 }], start: { x: near(-r.in(9.6, 11)), y: -hl }, bounds: { x0: -19, y0: y(n) - 13, x1: rx + 13, y1: base ? 6 : 3 }, building: { x0: 0, y0: y(n), x1: W, y1: 0 }, props };
  const turned = r.yes(0.5), here = step > 0 && r.yes(aim === 'free' ? 0.65 : aim === 'bomb' ? 0.55 : aim === 'clear' && k ? 0.35 : 0); lv.police = { x: -5, here }; if (here) { lv.brief += ' Police outside.'; lv.call = lv.brief; }
  return turned ? flip(lv, W) : lv;
}
/** The same building the other way round. */
export function flip(l: Level, W: number): Level {
  const R2 = <X extends { x0: number; x1: number }>(q: X): X => ({ ...q, x0: W - q.x1, x1: W - q.x0 }), P = <X extends { x: number }>(q: X): X => ({ ...q, x: W - q.x });
  return { ...l, solids: l.solids.map(R2) as Solid[], panes: l.panes.map(R2), rooms: l.rooms.map((q) => ({ ...R2(q), sw: W - q.sw })), balconies: l.balconies.map(R2), spans: l.spans.map(R2), doors: l.doors.map(P), props: l.props.map(P), hostages: l.hostages.map(P), items: l.items?.map(P), exits: l.exits.map(P), safe: P(l.safe), police: l.police && P(l.police), start: P(l.start), ...(l.out ? { out: turnedOut(l.out, W) } : {}), bounds: R2(l.bounds), building: R2(l.building),
    stairs: l.stairs.map((s) => ({ ...s, x0: W - s.x0, x1: W - s.x1 })), pipes: l.pipes.map((p) => ({ ...P(p), side: -p.side })), guards: l.guards.map((g) => ({ ...P(g), f: -g.f, a: W - g.b, b: W - g.a })) };
}
/** Everything wrong with a building that can be told just by looking. Nothing with a fault is ever used. */
export function faults(l: Level): string[] {
  const out: string[] = [], at = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3), seen = new Set([at(l.safe.x, 0)]), B = l.building;
  for (let more = true; more; ) { more = false; for (const s of l.stairs) { const a = at(s.x0, s.y0), b = at(s.x1, s.y1); if (a < 0 || b < 0) { out.push('stairs lead nowhere'); return out; } if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); more = true; } } }
  l.spans.forEach((s, i) => { if (!seen.has(i) && s.y > B.y0 + 0.1) out.push('a floor you can\u2019t walk to'); });
  for (const g of l.guards) { if (!seen.has(at(g.x, g.y))) out.push('a man you can\u2019t reach'); if (g.b - g.a < 1 || at(g.a, g.y) !== at(g.b, g.y)) out.push('a beat that can\u2019t be walked'); if (Math.hypot(g.x - l.start.x, g.y - l.start.y) < 9.8 || Math.min(Math.abs(g.a - l.start.x), Math.abs(g.b - l.start.x)) < 9.6) out.push('start in view'); }
  for (const h of l.hostages) if (!seen.has(at(h.x, h.y))) out.push('a hostage who can\u2019t leave');
  for (const h of l.items ?? []) if (!seen.has(at(h.x, h.y))) out.push('a job you can\u2019t reach'); { const k = l.goal?.k, n = l.items?.length ?? 0; if ((k === 'steal' && n !== 1) || (k === 'bomb' && n < 2) || (k === 'lord' && l.goal!.v !== 'lord' && (l.goal!.boss === undefined || (l.goal!.v === 'twins' && l.goal!.two === undefined) || (l.goal!.v === 'everyman' && l.guards.filter((g) => g.fake).length < 3))) || (l.goal?.v === 'lord' && (n !== 3 || l.goal!.boss === undefined || new Set(l.items!.map((q) => q.y)).size < 3 || l.items!.some((q) => q.y <= l.guards[l.goal!.boss!].y))) || (k === 'boss' && l.goal!.boss === undefined) || (k === 'free' && !l.hostages.length)) out.push('nothing to do'); }
  l.rooms.forEach((a, i) => l.rooms.forEach((b, k) => { if (k > i && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.05 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.05) out.push('two rooms in one place'); })); // each patch of floor answers to one switch
  for (const s of l.stairs) for (const d of l.doors) if (Math.abs(d.y - s.y0) < 0.1 && Math.abs(d.x - s.x0) < 0.6) out.push('stairs in a doorway'); else if (Math.abs(d.y - s.y1) < 0.1 && Math.abs(d.x - s.x1) < 0.6) out.push('stairs in a doorway');
  const ways = l.panes.filter((p) => p.flat || Math.abs(p.x0 - B.x0) < 0.4 || Math.abs(p.x1 - B.x1) < 0.4).length + l.balconies.length; if (ways < 3) out.push('too few ways in'); if (!streetWay(l, -1) || !streetWay(l, 1)) out.push('no way back in from the street');
  if (l.rooms.filter((q) => !q.on).length < 1) out.push('nowhere dark'); if (l.rooms.some((q) => q.x1 - q.x0 < 3.5)) out.push('a cupboard'); if (l.guards.length < 4) out.push('too few men');
  if (l.danger !== undefined && Math.abs(danger(l) - allowed(l)) > 1.6) out.push('wrong danger'); if (new Set(l.guards.map((g) => g.y)).size < 2) out.push('all on one floor');
  return out;
}
