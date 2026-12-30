// What's inside a building, and how bad it is in there. Worked out from its use and size, the same way every time for the same game.
export const GOODS = ['food', 'water', 'medicine', 'materials', 'fuel', 'ammo'];
export const LABEL = { food: 'Food', water: 'Water', medicine: 'Medicine', materials: 'Materials', fuel: 'Fuel', ammo: 'Ammunition' };
export const SUPPLY = ['food', 'eats', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech', 'learning'];
export const KIT = { pack: 'Rucksack', crowbar: 'Crowbar', vest: 'Stab vest', radio: 'Wind-up radio' };

export function rand(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// [least, most] of each thing, before anyone else got to it
function range(s) {
  const A = Math.min(s.area * s.floors, 40000), up = (per, cap, from = 0) => { const v = Math.min(cap, from + A / per); return [v * .55, v]; };
  switch (s.what) {
    case 'Supermarket': return { food: up(14, 150, 26), water: up(28, 70, 14), medicine: [1, 4], fuel: [0, 2] };
    case 'Chemist': return { medicine: up(28, 16, 5), water: [1, 5], food: [0, 3] };
    case 'Hospital': case 'Hospital building': return { medicine: up(220, 34, 6), water: up(500, 14, 3), food: up(700, 12, 2) };
    case 'Fire station': return { materials: [6, 12], fuel: [5, 10], medicine: [2, 5], water: [4, 8] };
    case 'DIY store': case "Builders' merchant": return { materials: up(28, 90, 22), fuel: [2, 7], water: [0, 3] };
    case 'Garage': case 'Petrol station': if (s.kind !== 'fuel') return s.kind === 'outbuilding' ? { materials: [0, 3], fuel: [0, 2] } : { materials: [4, 9], fuel: [4, 9] }; break;
    case 'Pub': return { food: up(80, 14, 3), water: up(60, 14, 5), fuel: [0, 2] };
    case 'Warehouse': return { materials: up(90, 50, 5), fuel: [0, 5], food: [0, 8] };
    case 'Library': return { water: [1, 4], medicine: [0, 1] };
    case 'Flats': case 'Halls of residence': return { food: up(75, 60, 2), water: up(130, 34, 2), medicine: up(600, 8), materials: up(700, 7), fuel: [0, 1] };
    case 'Greenhouse': return { food: [1, 6] };
    case 'Museum': case 'Castle': return { materials: [1, 5], water: [1, 6], food: [0, 5] };
  }
  switch (s.kind) {
    case 'food': return { food: up(11, 36, 7), water: up(26, 18, 4), medicine: [0, 1], fuel: [0, 1] };
    case 'eats': return { food: up(60, 12, 3), water: up(70, 10, 2) };
    case 'medicine': return { medicine: up(90, 9, 3), water: [1, 4] };
    case 'tools': return { materials: up(18, 26, 7), fuel: [0, 3] };
    case 'fuel': return { fuel: [10, 22], food: [2, 7], water: [3, 8] };
    case 'arms': return { ammo: up(260, 26, 8), medicine: [1, 4], water: [2, 6], fuel: [0, 4] };
    case 'gear': return { materials: [1, 5], water: [0, 3], food: [0, 3] };
    case 'tech': return { materials: [1, 4] };
    case 'learning': return { food: up(260, 14, 2), water: up(300, 12, 3), medicine: [0, 3], materials: [1, 6] };
    case 'worship': return { food: [0, 8], water: [1, 4], fuel: [0, 3], materials: [0, 3] };
    case 'office': return { water: up(420, 14, 1), food: up(900, 6), medicine: [0, 1] };
    case 'industry': return { materials: up(80, 34, 4), fuel: [0, 5] };
    case 'station': return { food: up(900, 8, 1), water: up(700, 10, 1), medicine: [0, 2] };
    case 'hotel': return { food: up(320, 16, 3), water: up(220, 22, 4), medicine: [0, 2] };
    case 'farm': return { food: [2, 9], fuel: [0, 5], materials: [1, 6] };
    case 'shop': return { materials: [0, 4], water: [0, 2], food: [0, 1] };
    case 'landmark': case 'civic': return { water: up(500, 9, 1), food: up(800, 6), materials: [0, 4], medicine: [0, 2] };
    case 'outbuilding': return { materials: [0, 4], fuel: [0, 2] };
    default: return { food: up(62, 12, 1), water: up(110, 7, .6), medicine: [0, 1.4], materials: [0, 1.6], fuel: [0, .8] };
  }
}
// A building with several places in it (a parade, a shopping centre) has a bit of each
const EXTRA = { food: { food: [12, 26], water: [5, 12] }, eats: { food: [2, 7], water: [2, 6] }, medicine: { medicine: [4, 9] }, tools: { materials: [6, 14] }, fuel: { fuel: [6, 14] }, arms: { ammo: [5, 12] }, gear: { materials: [1, 3] }, tech: { materials: [1, 3] }, learning: {} };
function whole(s) {
  const r = range(s);
  SUPPLY.forEach((k, i) => { if (s.mask >> i & 1 && k !== s.kind) for (const [g, [a, b]] of Object.entries(EXTRA[k])) { r[g] ||= [0, 0]; r[g] = [r[g][0] + a, r[g][1] + b]; } });
  const doors = Math.min(14, 3 + Math.sqrt(s.area * s.floors) / 4), m = r.materials || [0, 0]; r.materials = [m[0] + 2, m[1] + doors];      // there are always doors and shelves
  return r;
}

export const expect = (s, rich = 1) => { const r = whole(s), o = {}; for (const g of GOODS) if (r[g] && r[g][1] >= 1) o[g] = (r[g][0] + r[g][1]) / 2 * .3 * rich; return o; };
export const amount = n => n < 2.5 ? 'Maybe a little' : n < 7 ? 'A little' : n < 16 ? 'Some' : n < 40 ? 'Plenty' : 'Loads';

const WANTED = { food: 1, medicine: .9, arms: 1, fuel: .8, eats: .6, tools: .45, gear: .6, shop: .3, hotel: .4, home: .35, station: .4 };
export function stock(s, seed, day, rich = 1) {
  const f = rand(Math.imul(s.id % 4294967296 ^ seed, 2654435761)), r = whole(s), left = {}; let all = 0;
  const luck = .1 + f() * .36, others = 1 - Math.min(.45, .014 * (day - 1)), stripped = f() < Math.min(.6, .05 + (WANTED[s.kind] ?? .2) * .028 * (day - 1));
  for (const g of GOODS) { const [a, b] = r[g] || [0, 0], n = (a + (b - a) * f()) * rich * luck * others * (stripped ? .15 : 1); left[g] = Math.floor(n) + (f() < n % 1 ? 1 : 0); all += left[g]; }
  let find = null; const q = f(), has = k => s.kind === k || s.mask >> SUPPLY.indexOf(k) & 1;
  if (!stripped) {
    if (has('gear') && q < .75) find = 'pack'; else if (has('arms') && q < .7) find = 'vest'; else if (has('tech') && q < .55) find = 'radio';
    else if ((has('tools') || s.kind === 'industry') && q < .35) find = 'crowbar'; else if (s.kind === 'learning' && q < .08) find = 'pack'; else if (s.kind === 'home' && q < .025) find = 'pack';
  }
  return { left, all, find, stripped };
}

const GRIM = { station: .24, medicine: .1, arms: .26, shop: .02, food: .05, learning: .08, hotel: .12, outbuilding: -.16, home: -.04, farm: -.1, fuel: .02, industry: -.06, eats: .02, landmark: .06, worship: -.02 };
const GRIMMER = { Hospital: .36, 'Hospital building': .3, Prison: .5, 'Shopping centre': .24, Stadium: .3, Supermarket: .1, 'Airport terminal': .4, Barracks: .34, Flats: .08, House: -.06 };
export const grim = s => (GRIMMER[s.what] ?? GRIM[s.kind] ?? 0) + clamp((s.floors - 4) * .012, 0, .16);
export const DANGER = ['Quiet', 'Uneasy', 'Risky', 'Bad', 'Don’t'];
export const rate = d => d < .24 ? 1 : d < .42 ? 2 : d < .62 ? 3 : d < .84 ? 4 : 5;
