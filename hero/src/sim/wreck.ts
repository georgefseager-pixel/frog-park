import { boarded, breakPane, clear, cone, down, fair, fx, has, inCone, knockOut, lightsOut, noise, openDoor, racket, ram, roomAt, toAir, under, type World } from './sim';
import { lamps, type Level } from './level';
import { holeSize } from './wonders';
import { clamp, segBox } from './geom';
import { T } from './tuning';
/** Everything in the place that can be broken, which is nearly everything, what it cost, and what happens then. */
const DT = 1 / 60;
/** What it's made of, and so what comes out. */
export type Stuff = 'wood' | 'glass' | 'china' | 'metal' | 'paper' | 'soft' | 'cloth' | 'spark' | 'water' | 'drink' | 'green' | 'stone' | 'cash' | 'pills';
/** What it does when it goes: barrels blow, tanks leave a puddle, boilers steam, some take the lights with them, some are full of money, and some were hanging over somebody. */
export type Does = 'bang' | 'wet' | 'steam' | 'dark' | 'cash' | 'drop' | 'alarm' | 'lamp' | 'music';
/** Half as wide as it is, how high it goes, how much it takes, what it cost, what the paper calls it, what it's made of, how far off the floor it starts, and what it does. */
type Row = [w: number, h: number, hp: number, cost: number, name: string, of: Stuff, lo?: number, does?: Does];
const ALL: Record<string, Row> = {
  // the lock-up
  corkboard: [1.1, 2.55, 1, 20, 'corkboard', 'paper', 1.25], mat: [1.5, 0.12, 4, 60, 'crash mat', 'soft'], punchbag: [0.6, 2.4, 2, 90, 'punchbag', 'soft'], tarp: [1.4, 1.2, 4, 9000, 'whatever that was', 'metal'], circle: [0.9, 2.42, 9, 5, 'candles', 'soft'], cattree: [0.55, 2.2, 1, 70, 'cat tree', 'wood'], dummy: [0.45, 1.75, 2, 120, 'training dummy', 'wood'],
  // offices
  cubicle: [1.03, 1.5, 2, 900, 'cubicles', 'paper'], servers: [0.5, 2.2, 2, 38000, 'servers', 'spark', 0, 'dark'], meeting: [1.8, 1.03, 2, 2600, 'boardroom table', 'wood'], whiteboard: [0.85, 2.35, 1, 140, 'whiteboards', 'wood', 1.25], cooler: [0.28, 1.45, 1, 180, 'water coolers', 'water', 0, 'wet'],
  copier: [0.68, 1.12, 2, 3200, 'photocopiers', 'paper'], cabinet: [0.5, 1.45, 2, 160, 'filing', 'paper'], reception: [1.25, 1.48, 2, 4800, 'front desk', 'wood'], golf: [0.92, 0.8, 1, 60, 'indoor golf', 'soft'],
  // banks
  atm: [0.4, 1.75, 3, 9500, 'cash machines', 'cash', 0, 'cash'], boxes: [0.9, 2.15, 3, 22000, 'safe deposit boxes', 'cash'], vault: [1.25, 2.6, 6, 85000, 'vault door', 'metal'], screens: [1.05, 2.5, 1, 2400, 'monitors', 'spark', 1.25], clock: [0.36, 2.46, 1, 340, 'clocks', 'glass', 1.74],
  counter: [1.5, 1.83, 3, 3700, 'counter', 'wood'], cash: [0.82, 0.87, 1, 40000, 'cash', 'cash', 0, 'cash'], safe: [0.58, 1.24, 6, 3300, 'safe', 'cash', 0, 'cash'],
  // warehouses
  forklift: [1, 2.2, 5, 18000, 'forklift', 'metal'], container: [1.7, 2.25, 6, 2100, 'shipping containers', 'metal'], pallet: [0.75, 1.18, 2, 380, 'pallets', 'wood'], barrels: [0.76, 1.8, 2, 240, 'barrels', 'metal', 0, 'bang'], tyres: [0.45, 1.04, 2, 320, 'tyres', 'soft'],
  bench: [1, 1.95, 2, 280, 'tools', 'metal'], carcass: [0.75, 2.95, 1, 640, 'beef', 'soft', 1.27], lockers: [0.74, 1.95, 2, 450, 'lockers', 'metal'], van: [2.1, 2, 6, 24000, 'van', 'metal', 0, 'alarm'],
  // homes
  stove: [0.5, 2.6, 3, 780, 'cookers', 'metal'], fridge: [0.4, 1.85, 2, 520, 'fridges', 'china'], table: [1.08, 1, 2, 240, 'tables', 'china'], bath: [1.02, 0.8, 3, 640, 'baths', 'water', 0, 'wet'], basin: [0.4, 2, 2, 160, 'sinks', 'china', 0, 'wet'], washer: [0.42, 0.95, 2, 430, 'washing machines', 'water', 0, 'wet'],
  basket: [0.43, 0.77, 1, 20, 'laundry', 'cloth'], wardrobe: [0.72, 2.2, 2, 480, 'wardrobes', 'cloth'], easel: [0.42, 1.9, 1, 75, 'easel', 'wood'], post: [0.6, 1.75, 2, 310, 'letterboxes', 'paper', 0.9], bikes: [1, 0.95, 1, 640, 'bicycles', 'metal'], boiler: [0.58, 2.6, 3, 2900, 'boiler', 'metal', 0, 'steam'],
  tv: [0.62, 1.26, 1, 650, 'telly', 'spark'], plant: [0.5, 1.45, 1, 45, 'pot plants', 'green'], shelf: [0.7, 2.1, 2, 360, 'shelves', 'paper'], bed: [1.4, 1.12, 2, 590, 'bed', 'soft'], sofa: [1.27, 0.98, 2, 1250, 'sofa', 'soft'], desk: [0.82, 1.24, 2, 480, 'desks', 'paper'], crates: [0.8, 1.5, 2, 150, 'crates', 'wood'],
  // mansions
  armour: [0.45, 2.6, 1, 14000, 'suits of armour', 'metal'], banquet: [1.8, 1.36, 2, 7500, 'best china', 'china'], bookcase: [0.92, 2.68, 2, 3400, 'books', 'paper'], fire: [0.98, 1.75, 5, 5200, 'fireplace', 'stone'], globe: [0.42, 1.2, 1, 900, 'globe', 'wood'], piano: [1.4, 1.85, 2, 28000, 'piano', 'wood'],
  wine: [0.85, 2.1, 2, 16000, 'wine', 'drink'], casks: [0.97, 1.8, 2, 1900, 'whisky', 'drink', 0, 'wet'], cot: [0.6, 1, 1, 190, 'cot', 'wood'], horse: [0.6, 1.1, 1, 260, 'rocking horse', 'wood'], blocks: [0.43, 0.83, 1, 15, 'building blocks', 'wood'], trophy: [0.58, 2.65, 1, 1100, 'stag', 'wood', 1.45],
  // museums
  dino: [2.9, 4.55, 2, 900000, 'dinosaur', 'stone'], rope: [1, 1.05, 1, 420, 'velvet rope', 'metal'], column: [0.38, 3.1, 5, 9000, 'pillars', 'stone'], case: [0.54, 1.75, 1, 34000, 'exhibits', 'glass'], gem: [0.5, 1.9, 1, 60000, 'crystal', 'glass'], vase: [0.3, 1.54, 1, 46000, 'vase', 'china'],
  mummy: [0.5, 2.1, 2, 210000, 'mummy', 'stone'], bear: [0.6, 2.2, 2, 3800, 'stuffed bear', 'soft'], bench2: [0.9, 0.5, 2, 220, 'benches', 'wood'], statue: [0.42, 2.08, 2, 72000, 'statues', 'stone'], art: [0.7, 2.37, 1, 1800, 'art', 'wood', 1.36],
  // nightclubs
  disco: [0.42, 5.42, 1, 1200, 'glitter ball', 'glass', 4.58, 'drop'], speaker: [0.42, 1.9, 2, 2200, 'speakers', 'spark'], dj: [1.18, 1.3, 2, 9800, 'decks', 'spark', 0, 'music'], poles: [1, 3.1, 4, 600, 'poles', 'metal'], bar: [1.5, 2.4, 2, 6400, 'bar', 'drink'], stools: [0.75, 0.8, 1, 330, 'bar stools', 'metal'],
  booth: [1.35, 1.25, 2, 1700, 'booth', 'soft'], mirror: [0.7, 2.08, 1, 480, 'mirrors', 'glass'], cards: [1.1, 1, 1, 390, 'card table', 'paper'], stalls: [1.3, 2.05, 2, 1400, 'toilets', 'china', 0, 'wet'], tank: [0.9, 1.72, 1, 3600, 'fish tank', 'water', 0, 'wet'],
  // hospitals
  gurney: [1.1, 1.2, 2, 2300, 'trolleys', 'metal'], drip: [0.25, 1.9, 1, 110, 'drips', 'water'], seats: [1.04, 1, 2, 360, 'chairs', 'metal'], pills: [0.7, 2.2, 1, 5900, 'pills', 'pills'], ambulance: [2, 2.27, 6, 140000, 'ambulance', 'metal', 0, 'alarm'], drawers: [1.1, 2.1, 4, 4100, 'mortuary', 'metal'],
  slab: [1.05, 1.15, 4, 1500, 'slab', 'metal'], optable: [1, 1, 2, 42000, 'operating table', 'metal'], monitor: [0.38, 1.5, 1, 6700, 'heart monitor', 'spark'], scanner: [1.1, 2.1, 3, 480000, 'scanner', 'spark', 0, 'dark'], xray: [0.7, 2.4, 1, 1300, 'X-rays', 'spark', 1.4], lab: [1, 1.5, 1, 8200, 'test tubes', 'glass'],
  // walking mechs
  panel: [0.55, 1.75, 3, 96000, 'control panels', 'spark'], cockpit: [1.2, 2.45, 3, 420000, 'controls', 'spark'], helm: [0.52, 1.75, 2, 390000, 'controls', 'spark'], gauges: [0.62, 2.3, 2, 1900, 'gauges', 'glass', 0, 'steam'], cogs: [1.1, 2.4, 5, 31000, 'gears', 'metal'], shells: [0.85, 1.78, 2, 8800, 'shells', 'metal', 0, 'bang'], cistern: [1, 2.3, 4, 2600, 'water tank', 'water', 0, 'wet'],
  // out of doors
  mixer: [0.6, 1.5, 4, 740, 'cement mixer', 'metal'], bricks: [0.9, 0.99, 2, 190, 'bricks', 'stone'], poles2: [1.1, 0.6, 2, 260, 'scaffolding', 'metal'], barrow: [0.7, 0.8, 1, 55, 'wheelbarrow', 'metal'], seats2: [1.43, 1.4, 2, 1800, 'seats', 'soft'], bunks: [1.25, 2.1, 2, 340, 'bunk beds', 'soft'],
  luggage: [0.6, 1.08, 1, 420, 'luggage', 'cloth'], mailbags: [1, 1.05, 1, 90, 'post', 'paper'], containerbox: [1.1, 1.5, 5, 900, 'cargo', 'metal'], net: [0.95, 0.57, 1, 40, 'nets', 'cloth'], engine: [1.5, 1.85, 6, 64000, 'engine', 'metal', 0, 'steam'], wheelhouse: [0.95, 1.5, 2, 3900, 'wheelhouse', 'wood'],
  stall: [1.3, 2.65, 2, 800, 'stalls', 'wood'], teddy: [0.42, 1.52, 1, 35, 'teddy bears', 'soft'], coffin: [0.5, 2.1, 2, 240, 'coffin', 'wood'], benches: [1.8, 1.54, 2, 700, 'grandstand', 'wood'], cannon: [1, 1.85, 4, 2600, 'cannon', 'metal', 0, 'bang'], drum: [0.5, 0.6, 1, 130, 'drums', 'wood'], bunting: [2, 5.4, 1, 12, 'bunting', 'cloth', 4.6],
  // zoos
  vivarium: [0.98, 2.15, 2, 1900, 'reptile tanks', 'glass'], hay: [0.88, 1.16, 1, 45, 'hay', 'soft'], buckets: [0.66, 0.95, 1, 30, 'buckets', 'metal'], incubator: [0.66, 1.5, 1, 4800, 'incubators', 'spark'],
  // airships
  valve: [0.36, 1.6, 2, 850, 'valves', 'metal'], gasbag: [2.4, 6.2, 2, 31000, 'gas bags', 'cloth', 2.55],
  // theatres
  rail: [0.95, 1.76, 1, 3400, 'costumes', 'cloth'], umbrellas: [0.24, 1.26, 1, 90, 'umbrellas', 'cloth'], poster: [0.44, 2.5, 1, 70, 'posters', 'paper', 1.26], vanity: [0.8, 1.98, 1, 460, 'dressing tables', 'glass'], flowers: [0.32, 1.34, 1, 55, 'flowers', 'green'], mannequin: [0.36, 1.68, 1, 210, 'dummies', 'cloth'], sewing: [0.72, 1.24, 2, 390, 'sewing machine', 'metal'],
  wigs: [0.62, 1.98, 1, 2800, 'wigs', 'soft'], props: [0.92, 2.02, 2, 1900, 'props', 'wood'], trunk: [0.74, 1.14, 2, 240, 'dressing-up box', 'cloth'], cello: [0.62, 1.62, 1, 12000, 'cello', 'wood'], winch: [0.82, 1.1, 4, 2600, 'winch', 'wood'], mattress: [1, 0.6, 2, 120, 'mattresses', 'soft'], darts: [0.5, 2.42, 1, 60, 'dartboard', 'wood', 1.4],
  // what a place is known for
  stage: [2.1, 1.98, 3, 5200, 'stage', 'wood', 0, 'music'], roulette: [1.1, 1.1, 2, 8800, 'roulette', 'wood'], slots: [0.98, 1.95, 2, 5600, 'fruit machines', 'cash', 0, 'cash'], ring: [2.35, 2.15, 4, 7200, 'boxing ring', 'cloth'], lasers: [1.5, 6.1, 1, 6400, 'lasers', 'spark', 5.5, 'drop'], champagne: [0.5, 1.6, 1, 2900, 'champagne', 'drink'],
  arcade: [0.42, 1.95, 2, 3100, 'arcade machines', 'spark'], aquarium: [1.85, 2.65, 2, 26000, 'aquarium', 'water', 0, 'wet'], billiards: [1.3, 1, 3, 5400, 'billiards table', 'wood'], chandelier: [0.98, 5.5, 1, 32000, 'chandelier', 'glass', 4.4, 'drop'], whale: [4.1, 5.5, 2, 1200000, 'whale', 'stone', 3.6, 'drop'], biplane: [2.6, 5.6, 2, 310000, 'biplane', 'wood', 3.75, 'drop'],
  ticker: [1.7, 5.6, 1, 9400, 'share prices', 'spark', 4.45, 'drop'], rocket: [0.7, 5.2, 4, 640000, 'rocket', 'metal'], obelisk: [0.55, 4.85, 5, 420000, 'obelisk', 'stone'], sphinx: [1.65, 2.42, 5, 760000, 'sphinx', 'stone'], loco: [3.1, 3.2, 8, 380000, 'locomotive', 'metal', 0, 'steam'], mammoth: [1.75, 3, 3, 540000, 'mammoth', 'soft'],
  sculpture: [0.75, 2.6, 3, 88000, 'modern art', 'metal'], totem: [0.6, 2.76, 3, 61000, 'totem poles', 'wood'], skeleton: [0.4, 2, 1, 260, 'skeleton', 'stone'], telescope: [0.7, 1.75, 1, 2700, 'telescope', 'metal'], gold: [0.85, 1.06, 4, 900000, 'gold', 'metal'], fountain: [1.25, 2.1, 4, 16000, 'fountain', 'stone', 0, 'wet'],
  tree: [1.2, 5, 4, 3800, 'tree', 'green'], newsdesk: [1.6, 1.36, 2, 9600, 'news desk', 'wood'], camera: [0.45, 1.88, 1, 36000, 'cameras', 'spark'], slide: [2.3, 3.1, 3, 6200, 'slide', 'metal'], pingpong: [1.22, 1.05, 1, 420, 'ping-pong table', 'wood'], vending: [0.45, 1.95, 2, 3400, 'vending machines', 'drink'], weights: [0.95, 1.46, 3, 780, 'weights', 'metal'],
  racking: [1.4, 4.7, 4, 5200, 'racking', 'wood'], boat: [2.6, 2.75, 5, 46000, 'boat', 'wood'], press: [1.05, 3, 6, 68000, 'presses', 'metal'], conveyor: [1.85, 1.4, 3, 11000, 'conveyor belts', 'metal'], vat: [0.95, 4.5, 4, 14000, 'vats', 'drink', 0, 'wet'], car: [1.85, 1.45, 5, 18000, 'cars', 'metal', 0, 'alarm'], carlift: [1.8, 2.8, 6, 27000, 'car on the lift', 'metal', 0, 'alarm'], moped: [0.85, 1.3, 2, 1400, 'mopeds', 'metal'],
  organ: [1.6, 5, 4, 230000, 'organ', 'metal'], harmonium: [1.15, 2.85, 3, 38000, 'organ', 'metal'], still: [1, 2.62, 3, 5800, 'still', 'drink', 0, 'wet'], torpedo: [1.5, 1.7, 5, 310000, 'torpedoes', 'metal'], mirrorball: [0.34, 2.8, 1, 900, 'glitter ball', 'glass', 2.12, 'drop'], pews: [1.35, 1.1, 2, 900, 'pews', 'wood'], pool: [2.95, 1.15, 5, 32000, 'pool', 'water', 0, 'wet'], palm: [0.55, 2.6, 1, 240, 'palms', 'green'],
  planter: [0.85, 1.1, 2, 130, 'flower beds', 'green'], parasol: [1, 2.7, 1, 210, 'parasols', 'cloth'], lounger: [0.95, 0.98, 1, 180, 'sun loungers', 'cloth'], hvac: [0.9, 1.2, 4, 7600, 'air conditioning', 'metal', 0, 'steam'], dish: [0.5, 1.55, 1, 480, 'satellite dishes', 'metal'], bins: [0.7, 1.06, 2, 70, 'bins', 'metal'], washing: [1.42, 1.95, 1, 60, 'washing', 'cloth'], bbq: [0.42, 1.02, 1, 160, 'barbecue', 'metal'], pigeons: [1, 1.95, 2, 340, 'pigeon loft', 'wood'], heli: [3.1, 2.5, 8, 1900000, 'helicopter', 'metal', 0, 'alarm'],
};
/** One of them, where it is. */
export interface Thing { i: number; k: string; x: number; y: number; x0: number; x1: number; y0: number; y1: number; hp: number; cost: number; name: string; of: Stuff; does?: Does; /** Which room it lights. */ room: number }
/** These would look like part of whatever you've come for, if they stood next to it. */
const STANDS = new Set(['case', 'vase', 'statue', 'gem', 'column', 'armour', 'mummy', 'bear', 'plant', 'globe', 'basket', 'safe', 'cash', 'gold', 'totem', 'palm', 'skeleton', 'champagne']);
export { lamps };
const known = new WeakMap<object, Thing[]>();
/** Everything there is to break: the furniture first, in order, then the lights. */
export function things(lv: Level): Thing[] {
  const had = known.get(lv.props); if (had) return had; const out: Thing[] = [];
  lv.props.forEach((p, i) => { const r = ALL[p.k]; if (!r || (STANDS.has(p.k) && lv.items?.some((q) => Math.abs(q.x - p.x) < 1.15 && Math.abs(q.y - p.y) < 0.5))) return; const [w, h, hp, cost, name, of, lo = 0, does] = r, dear = p.k === 'art' ? (lv.sort === 'museum' ? 200 : lv.sort === 'house' ? 6 : 1) : 1; out.push({ i, k: p.k, x: p.x, y: p.y, x0: p.x - w, x1: p.x + w, y0: p.y - h, y1: p.y - lo, hp, cost: cost * dear, name, of, does, room: -1 }); });
  let n = lv.props.length; lv.rooms.forEach((r, room) => { for (const x of lamps(r)) out.push({ i: n++, k: 'lamp', x, y: r.y0 + 0.6, x0: x - 0.32, x1: x + 0.32, y0: r.y0, y1: r.y0 + 0.62, hp: 1, cost: 85, name: 'lights', of: 'glass', does: 'lamp', room }); });
  known.set(lv.props, out); return out;
}
/** Still in one piece, more or less. */
export const whole = (w: World, q: Thing) => (w.harm[q.i] ?? 0) < q.hp;
/** How far that is from any part of it. */
const far = (q: Thing, x: number, y: number) => Math.hypot(clamp(x, q.x0, q.x1) - x, clamp(y, q.y0, q.y1) - y);
/** Always the same, for the same thing at the same moment. */
const luck = (a: number, b: number, c = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
/** Put a room's lights out, for this long. */
function out(w: World, i: number, t: number) { if (i < 0) return; w.blown[i] = Math.max(w.blown[i], t); if (w.lights[i]) { w.lights[i] = false; lightsOut(w, i); } }
/** Hit it this hard, and send it that way. `mine`: it was you. `from`: whoever it was, if it wasn't. */
export function harm(w: World, q: Thing, n: number, vx: number, vy: number, mine: boolean, from = -1) {
  const had = w.harm[q.i] ?? 0; if (had >= q.hp || n <= 0) return; const now = (w.harm[q.i] = Math.min(q.hp, had + n)), done = now >= q.hp, y = (q.y0 + q.y1) / 2; w.ev.push({ k: 'wreck', i: q.i, x: q.x, y, vx, vy, done });
  if (!done) { if (q.does === 'alarm' && !had) { w.wail = [...w.wail, { x: q.x, y: q.y1, t: 7 }]; noise(w, q.x, q.y1, 16, 'wail', mine ? -1 : 999); } return; } if (mine) w.stats.smashed++;
  const r = racket(w, q.k === 'lamp' ? 4 : [0, 6, 8, 10, 11, 13, 14][q.hp] * (q.of === 'soft' || q.of === 'cloth' || q.of === 'green' ? 0.6 : 1)); if (!w.din || r > w.din.r) w.din = { x: q.x, y: q.y1, r, from: mine ? -1 : from >= 0 ? from : 999 };
  if (mine && q.k !== 'lamp' && Math.abs(vx) >= 10) { const d = Math.sign(vx), i = w.lv.panes.findIndex((p, k) => !p.flat && w.panes[k].st !== 2 && !boarded(w, k) && (p.x0 - q.x) * d > 0 && Math.abs(p.x0 - q.x) < 3.4 && p.y0 < q.y1 - 0.3 && p.y1 > q.y0 - 0.6 && clear(w, q.x, y, p.x0 - d * 0.2, y)); if (i >= 0) breakPane(w, i, w.lv.panes[i].x0, y, d * 7, -2); } // out of the window
  if (q.does === 'lamp') { if (!things(w.lv).some((o) => o.room === q.room && whole(w, o))) out(w, q.room, 9999); }
  else if (q.does === 'dark') out(w, roomAt(w.lv, q.x, q.y1 - 0.8), 14);
  else if (q.does === 'wet') { if (under(w, q.x, q.y1) && !w.wet.some((o) => Math.abs(o.y - q.y1) < 0.3 && Math.abs(o.x - q.x) < 1)) w.wet = [...w.wet, { x: q.x, y: q.y1, n: 2, spill: true }]; }
  else if (q.does === 'steam') { w.smoke = [...w.smoke, { x: q.x, y, r: 2, t: 6, steam: true }]; fx(w, 'steam', q.x, y, 2); }
  else if (q.does === 'cash') { if (!w.money && !w.lv.out?.road && !w.lv.out?.rail && under(w, q.x, q.y1)) { w.money = { x: q.x, y: q.y1 }; noise(w, q.x, q.y1 - 0.1, 7, 'coin', from); } }
  else if (q.does === 'alarm') w.wail = w.wail.filter((o) => Math.abs(o.x - q.x) > 0.1);
  else if (q.does === 'bang') w.bangs = [...w.bangs, { x: q.x, y: q.y1 - 0.9, t: 0.1 + luck(q.i, w.tick) * 0.14, mine }];
  else if (q.does === 'drop') { let f = q.y1; for (let d = 0; d < 9 && !under(w, q.x, f); d += 0.1) f += 0.1; for (const g of w.guards) if (fair(w, g) && g.stair < 0 && Math.abs(g.x - q.x) < 0.75 && Math.abs(g.y - f) < 0.5) { fx(w, 'clonk', g.x, g.y - 1.7, 0, g.id); knockOut(w, g, false, mine); } }
}
/** The one with the records has had it, so it isn't covering for anybody any more. */
export const silenced = (w: World) => things(w.lv).some((q) => q.does === 'music' && !whole(w, q));
/** Barrels: everybody near goes flying, and nobody dies of it. */
function bang(w: World, x: number, y: number, mine: boolean) {
  const R = 3.2, h = w.hero; fx(w, 'boom', x, y, R); burst(w, x, y, R, mine); noise(w, x, y, 24, 'blast', mine ? -1 : 999);
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && Math.hypot(clamp(x, p.x0, p.x1) - x, clamp(y, p.y0, p.y1) - y) < R) breakPane(w, i, p.x0, y, (Math.sign(p.x0 - x) || 1) * 9, -2); }); w.lv.doors.forEach((d, i) => { if (!w.doors[i].open && Math.hypot(d.x - x, d.y - 1.1 - y) < R) openDoor(w, i, Math.sign(d.x - x) || 1, 0); });
  for (const g of w.guards) if (fair(w, g) && Math.hypot(g.x - x, g.y - 0.9 - y) < R && clear(w, x, y - 0.3, g.x, g.y - 0.9)) { const d = Math.sign(g.x - x) || 1; if (mine) ram(w, g, d * 9, -5); else { knockOut(w, g, false, false); if (down(g)) { g.vx = d * 8; g.vy = -4; g.y -= 0.05; } } }
  if ((h.st === 'ground' || h.st === 'air') && h.field <= 0 && h.phase <= 0 && h.giant <= 0 && Math.hypot(h.x - x, h.y - 0.9 - y) < 2.3 && clear(w, x, y - 0.3, h.x, h.y - 0.8)) { if (h.st === 'ground') h.y -= 0.002; toAir(h); h.vx = (Math.sign(h.x - x) || 1) * 8; h.vy = -5; }
}
/** Can that get at it? */
const open = (w: World, q: Thing, x: number, y: number) => clear(w, x, y, clamp(x, q.x0 + 0.05, q.x1 - 0.05), clamp(y, q.y0 + 0.05, q.y1 - 0.05));
/** Something's gone off: the nearer, the worse. */
export function burst(w: World, x: number, y: number, R: number, mine: boolean, most = 4) {
  for (const q of things(w.lv)) { if (!whole(w, q)) continue; const d = far(q, x, y); if (d > R || (d > 0.6 && !open(w, q, x, y - 0.3))) continue; const a = Math.atan2((q.y0 + q.y1) / 2 - y, q.x - x), v = 13 - (d / R) * 7; harm(w, q, d < R * 0.4 ? most : d < R * 0.7 ? most - 1 : Math.max(1, most - 2), Math.cos(a) * v, Math.sin(a) * v * 0.6 - 4, mine); }
}
/** Everything a straight line goes through. */
export const inLine = (w: World, x: number, y: number, x2: number, y2: number) => things(w.lv).filter((q) => whole(w, q) && segBox(x, y, x2 - x, y2 - y, q) <= 1);
/** Light enough to blow over, and what a loud enough noise will do for. */
export const LIGHT = new Set<Stuff>(['paper', 'cloth', 'green', 'glass', 'china', 'pills', 'cash']), RINGS = new Set<Stuff>(['glass', 'china', 'drink', 'water', 'pills']);
/** Somebody coming through, fast. They don't stop for the furniture. */
function trample(w: World, b: { x: number; y: number; vx: number; vy: number }, hw: number, tall: number, n: number, every: number, most: number, mine: boolean) {
  const X = b.x - b.vx * DT * every, Y = b.y - b.vy * DT * every, x0 = Math.min(b.x, X) - hw, x1 = Math.max(b.x, X) + hw, y0 = Math.min(b.y, Y) - tall, y1 = Math.max(b.y, Y) - 0.02; for (const q of things(w.lv)) if (q.hp <= most && x0 < q.x1 && x1 > q.x0 && y0 < q.y1 && y1 > q.y0 && whole(w, q)) harm(w, q, n, b.vx * 0.75, b.vy * 0.5 - 2.5, mine);
}
/** What's floating about with everybody else. The heavy things stay where they are. */
export const hovering = (w: World): Thing[] => { const a = w.adrift; return !a ? [] : things(w.lv).filter((q) => q.k !== 'lamp' && q.hp <= 3 && whole(w, q) && (a.all ? Math.abs(q.y - a.y) < 1.7 && Math.abs(q.x - a.x) < a.R : far(q, a.x, a.y - 0.9) < a.R && open(w, q, a.x, a.y - 1))); };
/** Everything that's happened since the last tick, and what it's done to the furniture. `still`: nothing's moving but you. */
export function stepWreck(w: World, still = false) {
  const l = things(w.lv), h = w.hero, N = w.ev.length; if (!l.length) return;
  for (let e = 0; e < N; e++) {
    const v = w.ev[e]; if (v.k === 'shot' && v.ball) continue; if (v.k === 'shot') { // bullets go through things. Yours go through whatever you pointed at
      const mine = v.g < 0, hit = inLine(w, v.x, v.y, v.x2, v.y2); if (!hit.length) continue; const d = Math.hypot(v.x2 - v.x, v.y2 - v.y) || 1, ux = (v.x2 - v.x) / d, uy = (v.y2 - v.y) / d, one = luck(w.tick, v.g, e) < 0.8 ? hit[Math.floor(luck(w.tick, e, 3) * hit.length)] : null;
      for (const q of hit) if (q === one || (mine && (q.does === 'bang' || q.does === 'lamp'))) harm(w, q, 1, ux * 7, uy * 5 - 2, mine, v.g);
    } else if (v.k === 'beam') {
      if (v.what === 'bolt') { for (const q of l) if (q.of === 'spark' && whole(w, q) && far(q, v.x2, v.y2) < 0.8) harm(w, q, 2, 0, -4, true); continue; } if (!['laser', 'blade', 'toss', 'rang', 'gun'].includes(v.what)) continue;
      const d = Math.hypot(v.x2 - v.x, v.y2 - v.y) || 1, ux = (v.x2 - v.x) / d, uy = (v.y2 - v.y) / d, man = w.guards.some((g) => Math.abs(g.x - v.x2) < 0.7 && v.y2 < g.y + 0.2 && v.y2 > g.y - 2); // it stopped in him
      for (const q of inLine(w, v.x, v.y, v.x2 + ux * 0.4, v.y2 + uy * 0.4)) if (v.what === 'laser') harm(w, q, 2, ux * 4, -2, true); else if (q.does === 'lamp' || (!man && far(q, v.x2, v.y2) < 0.45 && (q.hp === 1 || v.what === 'gun'))) harm(w, q, 1, ux * 8, uy * 5 - 2, true);
    } else if (v.k === 'fx') {
      const { x, y, name } = v, a = v.v ?? 0, at = (R: number, n: number, up = -3, ok?: (q: Thing) => boolean) => { for (const q of l) { const d = far(q, x, y); if (d < R && whole(w, q) && (!ok || ok(q)) && (d < 0.5 || open(w, q, x, y - 0.3))) harm(w, q, n, (Math.sign(q.x - x) || 1) * (4 + n * 2), up, true); } };
      if (name === 'boom') burst(w, x, y, a || T.boomPush, true, 5); else if (name === 'melt') burst(w, x, y, a, true, 5); else if (name === 'crash') burst(w, x, y - 0.5, 2.6, true, 6);
      else if (name === 'blast') { const c = cone(w, 'blast'), wide = has(w, 'blast.wide') ? 1 : 0, ux = Math.cos(a), uy = Math.sin(a), X = x - ux * 0.5, Y = y - uy * 0.5; for (const q of l) { const px = clamp(X + ux * 2, q.x0, q.x1), py = clamp(Y + uy * 2, q.y0, q.y1), d = far(q, X, Y); if (whole(w, q) && d < c.R && (d < 0.5 || inCone(w, X, Y, ux, uy, px, py, c.R, c.half + 0.1)) && (wide || clear(w, X, Y, px, py))) harm(w, q, (d < c.R * 0.5 ? 3 : 2) + wide, has(w, 'blast.ring') ? (Math.sign(q.x - X) || 1) * 13 : ux * 15, uy * 9 - 3, true); } }
      else if (name === 'slam') at(2.8, 2, -5); else if (name === 'holed') at(3, 3, -5); else if (name === 'smash') at(1.2, 2); else if (name === 'claw') at(0.9, 2); else if (name === 'butt' || name === 'grow') at(0.9, 2, -4); else if (name === 'bonk') at(0.5, 1);
      else if (name === 'roar') at(a, 1, -2, (q) => RINGS.has(q.of) && q.does !== 'lamp'); else if (name === 'shatter') at(0.9, 1, -3, (q) => RINGS.has(q.of));
      else if (name === 'volt') at(3, 2, -4, (q) => q.of === 'spark' || q.does === 'lamp'); else if (name === 'zapped') at(1.1, 1, -4, (q) => q.of === 'spark');
      else if (name === 'thump') at(0.45, 1, -2.5, (q) => q.hp <= 2); else if (name === 'land' && a > 5) at(0.5, 1, -3, (q) => q.hp <= 2);
      else if (name === 'lift') w.adrift = { x: h.x, y: h.y, R: a, t: T.floatTime * (has(w, 'lift.long') ? 2 : 1), all: has(w, 'lift.long') };
      else if (name === 'gswing') { const g = w.guards.find((o) => Math.abs(o.x - x) < 0.01 && Math.abs(o.y - 1.2 - y) < 0.01); if (g && luck(w.tick, g.id) < 0.6 && !w.ev.some((o) => o.k === 'fx' && o.name === 'punch')) { const q = l.find((o) => o.hp <= 2 && o.k !== 'lamp' && whole(w, o) && far(o, x + g.f * 0.7, y) < 0.35); if (q) harm(w, q, 1, g.f * 6, -3, false, g.id); } } // he missed
    }
  }
  const now = (id: number, n: number) => (w.tick + id * 3) % n === 0;
  if (h.st !== 'dead' && h.phase <= 0 && now(0, 4)) { const s = Math.hypot(h.vx, h.vy), big = h.giant > 0, n = big && s > 0.6 ? 3 : h.rush > 0 || (h.mighty > 0 && s > 8) ? 3 : s > 6 && (h.mount >= 0 || h.seat >= 0 || (h.st === 'fly' && has(w, 'fly.ram') && s > T.ramSpeed) || (h.haste > 0 && has(w, 'speed.ram'))) ? 2 : 0; if (n) trample(w, h, big ? 0.6 : 0.4, big ? 2.8 : 1.6, n, 4, n > 2 ? 9 : 3, true); }
  if (still) { finish(w); return; }
  if (w.bangs.length) { const b = w.bangs; w.bangs = b.map((q) => ({ ...q, t: q.t - DT })).filter((q) => q.t > 0); for (const q of b) if (q.t - DT <= 0) bang(w, q.x, q.y, q.mine); }
  if (w.wail.length) { for (const q of w.wail) q.t -= DT; if (w.wail.some((q) => q.t <= 0)) w.wail = w.wail.filter((q) => q.t > 0); }
  if (w.adrift && (w.adrift.t -= DT) <= 0) { const all = hovering(w); w.adrift = null; for (const q of all) harm(w, q, 3, 0, 5, true); }
  while (w.gaps < w.holes.length) { const c = w.holes[w.gaps++]; if (c.x1 - c.x0 > c.y1 - c.y0) for (const q of l) if (q.k !== 'lamp' && whole(w, q) && Math.abs(q.y - c.y0) < 0.2 && q.x > c.x0 - 0.2 && q.x < c.x1 + 0.2) harm(w, q, 9, 0, 3, true); } // the floor's gone from under it
  const pit = w.hole; if (pit && !pit.out && w.tick % 11 === 0) for (const q of l) if (q.k !== 'lamp' && q.hp <= 4 && whole(w, q) && far(q, pit.x, pit.y) < holeSize(w) * 1.15 && open(w, q, pit.x, pit.y)) harm(w, q, 1, (pit.x - q.x) * 3, (pit.y - (q.y0 + q.y1) / 2) * 3 - 2, true);
  for (const g of w.guards) if (now(g.id, 8) && g.stair < 0 && g.gone <= 0 && (g.flung > 0 || g.st === 'ko' || g.st === 'dead' || g.st === 'stun')) { const s = Math.hypot(g.vx, g.vy); if (s > 4.5) trample(w, g, 0.4, 1.2, s > 9 ? 2 : 1, 8, 3, g.flung > 0 || g.put > 0); }
  for (const q of w.goats) if (h.mount !== q.id && Math.abs(q.vx) > 4 && now(q.id, 6)) trample(w, q, 0.5, 0.9, 2, 6, 3, true); for (const q of w.chairs) if (h.seat !== q.id && Math.abs(q.vx) > 4.5 && now(q.id, 6)) trample(w, q, 0.4, 0.9, q.who >= 0 ? 2 : 1, 6, 3, true);
  finish(w);
}
/** Ten things going at once is one noise: the loudest. */
function finish(w: World) { const o = w.din; w.din = null; if (o) noise(w, o.x, o.y, o.r, 'crash', o.from); }
/** What it'll all cost, and what most of that was. */
export function bill(w: World): { sum: number; most: string } {
  const by: Record<string, number> = {}, add = (k: string, n: number) => { if (n) by[k] = (by[k] ?? 0) + n; }; for (const q of things(w.lv)) if (!whole(w, q)) add(q.name, q.cost);
  add('windows', w.panes.filter((p) => p.st === 2).length * 380); add('doors', w.stats.burst * 220); add('walls', w.holes.length * 4200); let sum = 0, most = ''; for (const k in by) { sum += by[k]; if (!most || by[k] > by[most]) most = k; } return { sum, most };
}
/** In as few letters as it'll go. */
export const pounds = (n: number) => '\u00a3' + (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'm' : n.toLocaleString('en-GB'));
