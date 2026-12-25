// The town: its clock, its stores of flies and reeds, and the buildings on the grid.
// Nothing here draws or touches the page.
import { AREAS, areaAt, pondDepth, pondEdge, pondAngle, spanOf } from './world.js';

export const CELL = 50;     // buildings sit on a grid of squares this big
export const DAY = 240;     // seconds in one day
export const NIGHT_AT = 0.75; // the share of the day that is light; the rest is night
export const WORK_FROM = 0.03, WORK_TO = 0.64, BED_AT = 0.735;

// w, h: size in grid squares.  cost: reeds to place.  work: seconds of frog labour to build.
// jobs: places for workers.  makes / every: what a worker produces, and how many seconds each takes.
// beds: frogs that can live there.  flies / reeds: how much the town can store because of it.
// solid: frogs walk round it and bounce off it.  tall: how high it stands.
export const KINDS = {
  stump: {
    name: 'Town stump', w: 2, h: 2, cost: 0, work: 0, solid: true, tall: 92, flies: 15, reeds: 40, herbs: 4, pebbles: 10, rope: 8, pies: 8, bricks: 8, tonic: 3,
    about: 'The heart of the town. Holds a few flies and the reed pile.',
  },
  house: {
    name: 'Mushroom house', w: 2, h: 2, cost: 10, work: 36, solid: true, tall: 96, beds: 2, hp: 30,
    about: 'Beds for two frogs.',
  },
  farm: {
    name: 'Bug farm', w: 3, h: 2, cost: 8, work: 28, solid: false, tall: 14, jobs: 2, makes: 'flies', every: 17, job: 'Bug catcher', hp: 10,
    about: 'Two bug catchers raise flies here. Flies are food.',
  },
  reeds: {
    name: 'Reed bed', w: 2, h: 2, cost: 5, work: 20, solid: false, tall: 14, jobs: 2, makes: 'reeds', every: 13, job: 'Reed cutter',
    about: 'Two reed cutters grow reeds here. Reeds are for building.',
  },
  larder: {
    name: 'Larder', w: 2, h: 2, cost: 12, work: 36, solid: true, tall: 80, flies: 40, hp: 34,
    about: 'Keeps 40 more flies and stops them spoiling.',
  },
  nursery: {
    name: 'Nursery pond', w: 2, h: 2, cost: 8, work: 26, solid: false, tall: 14, jobs: 1, every: 7, job: 'Nursery minder', tool: 'net', brood: 6,
    about: 'Couples lay their eggs here. A minder feeds the tadpoles flies until they hop out as froglets.',
  },
  graveyard: {
    name: 'Graveyard', w: 3, h: 2, cost: 6, work: 24, solid: false, tall: 16, jobs: 1, every: 30, job: 'Undertaker', tool: 'sickle', plots: 8,
    about: 'A quiet place to rest. The undertaker carries the departed here, and families come to visit.',
  },
  well: {
    name: 'Well', w: 1, h: 1, cost: 6, work: 18, solid: true, tall: 40, hp: 20,
    about: 'Clean water close to hand, whatever the weather: in a drought, and when the ponds freeze.',
  },
  herbs: {
    name: 'Herb garden', w: 2, h: 2, cost: 6, work: 22, solid: false, tall: 14, jobs: 1, makes: 'herbs', every: 34, job: 'Herbalist', tool: 'sickle',
    about: 'A herbalist grows herbs here for the clinic. Nothing grows in winter.',
  },
  clinic: {
    name: 'Clinic', w: 2, h: 2, cost: 14, work: 40, solid: true, tall: 88, jobs: 1, every: 30, job: 'Nurse', tool: 'none', ward: 2, herbs: 8, hp: 30,
    about: 'Drop a sick frog here and the nurse will treat it. Most cures take a herb.',
  },
  // ---- against the rabbits ----
  hedge: {
    name: 'Hedge', w: 1, h: 1, cost: 2, work: 7, solid: false, tall: 34, hp: 8, fence: true,
    about: 'A thick bramble hedge. Frogs hop over it; rabbits have to chew through. Build them in a row.',
  },
  snare: {
    name: 'Snare', w: 1, h: 1, cost: 3, work: 8, solid: false, tall: 10, trap: true, hp: 10,
    about: 'Catches the first rabbit that steps in it and holds it for a while. Set again each dawn.',
  },
  guard: {
    name: 'Guard post', w: 2, h: 2, cost: 8, work: 24, solid: false, tall: 30, jobs: 2, every: 30, job: 'Guard', tool: 'spear', hp: 14,
    about: 'Guards drill here with reed spears. When rabbits come, the guards fight them, day or night.',
  },
  tower: {
    name: 'Watchtower', w: 1, h: 1, cost: 10, work: 30, solid: true, tall: 150, jobs: 1, every: 30, job: 'Lookout', tool: 'none', post: true, hp: 24,
    about: 'A lookout up top spots a raid half a day sooner, sees where it will come from, and throws pebbles at rabbits.',
  },
  // ---- for a bigger town ----
  flowers: {
    name: 'Flower bed', w: 1, h: 1, cost: 3, work: 8, solid: false, tall: 18, deco: true, hp: 6,
    about: 'Pretty flowers. Frogs nearby are a little happier.',
  },
  lantern: {
    name: 'Lantern', w: 1, h: 1, cost: 5, work: 12, solid: true, tall: 70, deco: true, hp: 10,
    about: 'A glow-worm lantern on a post. Frogs nearby are a little happier, and it lights the way at night.',
  },
  // More decorations. Each lifts the mood of frogs nearby, like the flower bed, and has a
  // little touch of its own. near: how close a frog must be for that touch.
  bench: {
    name: 'Log bench', w: 1, h: 1, cost: 3, work: 8, solid: false, tall: 20, deco: true, hp: 8, near: 80,
    about: 'Frogs like to sit by it, and a sit here rests them a little.',
  },
  dew: {
    name: 'Dew bowl', w: 1, h: 1, cost: 5, work: 12, solid: true, tall: 30, deco: true, hp: 10, near: 130,
    about: 'A stone bowl of rain and dew. Frogs nearby dry out more slowly.',
  },
  ring: {
    name: 'Fairy ring', w: 2, h: 2, cost: 6, work: 14, solid: false, tall: 14, deco: true, hp: 8, near: 50,
    about: 'A ring of little toadstools. Idle frogs hop in to dance, which is great fun.',
  },
  owl: {
    name: 'Owl totem', w: 1, h: 1, cost: 6, work: 16, solid: true, tall: 80, deco: true, hp: 14, near: 150,
    about: 'A carved owl on a post. Rabbits near it get nervous and take shorter hops.',
  },
  chimes: {
    name: 'Wind chimes', w: 1, h: 1, cost: 4, work: 10, solid: true, tall: 64, deco: true, hp: 8, near: 150,
    about: 'Shells and reeds that tinkle in the breeze. Frogs asleep in houses nearby rest better.',
  },
  statue: {
    name: 'Frog statue', w: 1, h: 1, cost: 12, work: 30, solid: true, tall: 70, deco: true, hp: 30, reach: 240, weight: 2,
    about: 'A stone frog, striking a pose. Cheers up frogs from further away, and counts as two decorations.',
  },
  picket: {
    name: 'Picket fence', w: 1, h: 1, cost: 1, work: 3, solid: false, tall: 28, deco: true, hp: 4, row: true, weight: 0.34,
    about: 'White pickets that join up as you lay them. Just for looks: anyone can hop over.',
  },
  pinwheels: {
    name: 'Pinwheels', w: 1, h: 1, cost: 3, work: 6, solid: false, tall: 50, deco: true, hp: 5,
    about: 'Three bright pinwheels. The wilder the weather, the faster they whirl.',
  },
  lilytub: {
    name: 'Lily tub', w: 1, h: 1, cost: 4, work: 8, solid: true, tall: 40, deco: true, hp: 8,
    about: 'Half a barrel of water with lilies and bulrushes in it.',
  },
  arch: {
    name: 'Rose arch', w: 2, h: 1, cost: 6, work: 14, solid: false, tall: 70, deco: true, hp: 8,
    about: 'An arch of climbing roses. Lovely over a path, and frogs can hop right through.',
  },
  topiary: {
    name: 'Frog topiary', w: 1, h: 1, cost: 8, work: 20, solid: true, tall: 60, deco: true, hp: 12,
    about: 'A bush, clipped with great care into the shape of a frog.',
  },
  hammock: {
    name: 'Hammock', w: 2, h: 1, cost: 5, needs: { rope: 2 }, work: 12, solid: false, tall: 38, deco: true, hp: 8, near: 85,
    about: 'Slung between two posts. Like a bench, a sit beside it rests a tired frog.',
  },
  fairylights: {
    name: 'Fairy lights', w: 2, h: 1, cost: 4, needs: { rope: 1 }, work: 12, solid: false, tall: 56, deco: true, hp: 8,
    about: 'A string of coloured bulbs that glow all night.',
  },
  gnome: {
    name: 'Garden gnome', w: 1, h: 1, cost: 2, needs: { bricks: 1 }, work: 10, solid: true, tall: 52, deco: true, hp: 12,
    about: 'A small gnome, fishing. Was it facing that way yesterday?',
  },
  blossom: {
    name: 'Blossom tree', w: 2, h: 2, cost: 14, work: 30, solid: true, tall: 96, deco: true, hp: 30, reach: 240, weight: 2,
    about: 'Pink in spring, green in summer, gold in autumn and white in winter. Counts as two decorations.',
  },
  sundial: {
    name: 'Sundial', w: 1, h: 1, cost: 0, stone: 8, work: 20, solid: true, tall: 36, deco: true, hp: 20,
    about: 'It really does tell the time, as long as the sun is out.',
  },
  // One keeper looks after the water for about twenty-five frogs.
  hut: {
    name: 'Pond hut', w: 1, h: 1, cost: 6, work: 18, solid: true, tall: 56, jobs: 1, every: 9, job: 'Pond keeper', tool: 'net', keeps: true, hp: 16,
    about: 'A pond keeper goes round the banks from here and skims the ponds clean. Dirty water gives frogs pond rot.',
  },
  // ---- from Reed Marsh and Pebble Hill ----
  // from: only once that area is open.  only: can only stand in that area.  stone: pebbles to place.
  bigreeds: {
    name: 'Giant reed bed', w: 3, h: 2, cost: 12, work: 34, solid: false, tall: 30, jobs: 2, makes: 'reeds', every: 6.5, job: 'Reed cutter', reeds: 40, from: 'marsh', only: 'marsh',
    about: 'Reeds as tall as a house grow twice as fast, and it stacks 40 of them. Only in Reed Marsh.',
  },
  quarry: {
    name: 'Pebble quarry', w: 3, h: 2, cost: 14, work: 36, solid: false, tall: 20, jobs: 2, makes: 'pebbles', every: 16, job: 'Quarrier', tool: 'hammer', pebbles: 40, from: 'hill', only: 'hill',
    about: 'Two quarriers dig up pebbles, winter and summer. Only on Pebble Hill.',
  },
  cottage: {
    name: 'Stone cottage', w: 2, h: 2, cost: 12, stone: 14, work: 60, solid: true, tall: 92, beds: 4, hp: 95, from: 'hill',
    about: 'Beds for four frogs behind thick stone walls. Even a bruiser struggles to knock it down.',
  },
  wall: {
    name: 'Pebble wall', w: 1, h: 1, cost: 0, stone: 3, work: 9, solid: false, tall: 30, hp: 26, tough: 26, fence: true, from: 'hill',
    about: 'Much tougher than a hedge. Frogs hop over it; rabbits would rather go round.',
  },
  stones: {
    name: 'Stepping stones', w: 1, h: 1, cost: 0, stone: 1, work: 0, solid: false, tall: 3, paving: true, from: 'hill',
    about: 'Frogs hop along them half as fast again, even over mud. Lay them in a row.',
  },
  // ---- goods made from goods ----
  // uses: what each batch takes.  yields: how many it makes.  keep: what it always leaves in the store.
  ropewalk: {
    name: 'Rope walk', w: 2, h: 2, cost: 12, work: 34, solid: false, tall: 40, jobs: 1, makes: 'rope', every: 26, uses: { reeds: 4 }, job: 'Rope maker', tool: 'none', rope: 12, hp: 14,
    about: 'A rope maker twists four reeds into a length of rope. Rope is for better buildings.',
  },
  store: {
    name: 'Storehouse', w: 3, h: 2, cost: 18, work: 50, solid: true, tall: 84, reeds: 60, pebbles: 40, herbs: 10, hp: 44, holds: { rope: 30, pies: 40, bricks: 30, tonic: 10 },
    needs: { rope: 4 },
    about: 'A big barn with room for reeds, pebbles, and everything the town makes.',
  },
  kitchen: {
    name: 'Pie kitchen', w: 2, h: 2, cost: 14, work: 40, solid: false, tall: 44, jobs: 1, makes: 'pies', every: 34, uses: { flies: 4 }, yields: 2, job: 'Pie maker', tool: 'none', pies: 12, hp: 14, needs: { rope: 2 },
    about: 'A pie maker bakes four flies into two pies. A pie fills a frog right up, never goes off, and rabbits leave it alone.',
  },
  still: {
    name: 'Tonic still', w: 2, h: 2, cost: 14, work: 40, solid: false, tall: 44, jobs: 1, makes: 'tonic', every: 48, uses: { herbs: 2 }, job: 'Tonic maker', tool: 'none', tonic: 8, hp: 14, needs: { rope: 3 },
    about: 'Two herbs make a bottle of tonic. A nurse with tonic cures any illness in a fraction of the time.',
  },
  kiln: {
    name: 'Brick kiln', w: 2, h: 2, cost: 14, work: 44, solid: false, tall: 44, jobs: 1, makes: 'bricks', every: 32, uses: { pebbles: 3, reeds: 2 }, job: 'Brick maker', tool: 'none', bricks: 12, hp: 20, needs: { rope: 3 }, from: 'hill',
    about: 'Three pebbles, fired with two reeds, make a brick. Bricks are for the finest buildings.',
  },
  // ---- a town worth living in ----
  school: {
    name: 'School', w: 3, h: 2, cost: 24, work: 70, solid: false, tall: 50, jobs: 1, every: 30, job: 'Teacher', tool: 'none', seats: 6, hp: 26, needs: { rope: 6 },
    about: 'A teacher gives froglets their lessons. A frog that has been to school does every job a level better, all its life.',
  },
  band: {
    name: 'Bandstand', w: 2, h: 2, cost: 20, work: 60, solid: false, tall: 60, hear: 420, hp: 24, needs: { rope: 6 },
    about: 'Three frogs play here every fine evening. Everyone in earshot comes to listen and sway.',
  },
  cafe: {
    name: 'Fly café', w: 3, h: 2, cost: 30, work: 80, solid: false, tall: 50, jobs: 1, every: 30, job: 'Cook', tool: 'none', hp: 26, needs: { rope: 8, bricks: 8 },
    about: 'With a cook in the kitchen, every fly fills a frog a third further, and lunch is a treat.',
  },
  board: {
    name: 'Diving board', w: 2, h: 2, cost: 16, work: 50, solid: false, tall: 60, hp: 20, needs: { rope: 8, bricks: 4 }, bank: true,
    about: 'Goes beside a pond. Frogs climb up, bounce, and fling themselves in. Great fun.',
  },
  // ---- the great works ----
  // stages: what each needs. The first is paid when the work is begun; `work` is for all of it.
  windmill: {
    name: 'Windmill', w: 3, h: 3, cost: 40, stone: 40, work: 1500, solid: true, tall: 190, great: true,
    stages: [{ name: 'footings' }, { name: 'tower', cost: { bricks: 24, rope: 8 } }, { name: 'cap', cost: { reeds: 60, rope: 16 } }, { name: 'sails', cost: { reeds: 40, rope: 26 } }],
    about: 'A great work. Its sails drive every workshop in the town, half as fast again.', done: 'its sails turn over the rooftops.',
  },
  lighthouse: {
    name: 'Lighthouse', w: 3, h: 3, cost: 40, stone: 60, needs: { bricks: 12 }, work: 2200, solid: true, tall: 250, great: true,
    stages: [{ name: 'footings' }, { name: 'lower tower', cost: { bricks: 36, pebbles: 40 } }, { name: 'upper tower', cost: { bricks: 40, rope: 20 } }, { name: 'gallery', cost: { reeds: 60, rope: 30 } }, { name: 'lamp', cost: { bricks: 16, herbs: 16, tonic: 4 } }],
    about: 'A great work. Every raid is seen coming, wherever it starts, through mist and all. No explorer is ever lost again.', done: 'its light sweeps the whole valley.',
  },
  fountain: {
    name: 'Giant frog fountain', w: 4, h: 4, cost: 60, stone: 80, needs: { bricks: 30 }, work: 3200, solid: true, tall: 170, great: true, deco: true, reach: 480, weight: 4, near: 380,
    stages: [{ name: 'basin' }, { name: 'plinth', cost: { bricks: 50, pebbles: 60 } }, { name: 'great frog', cost: { bricks: 70, rope: 30 } }, { name: 'gilding', cost: { bricks: 40, tonic: 8 } }, { name: 'water', cost: { rope: 40, pies: 40 } }],
    about: 'A great work. Frogs near it never dry out, every pond stays cleaner, and it is a joy to look at.', done: 'the great frog spouts, and everybody cheers.',
  },
  bell: {
    name: 'Alarm bell', w: 1, h: 1, cost: 5, work: 14, solid: true, tall: 74, hp: 16, alarm: true,
    about: 'Ring it when rabbits come, and the frogs hide in the houses and the ponds.',
  },
};
// The order they appear in the build menu.
export const BUILDABLE = ['farm', 'reeds', 'house', 'larder', 'nursery', 'graveyard', 'well', 'hut', 'herbs', 'clinic', 'hedge', 'snare', 'guard', 'bell', 'tower',
  'store', 'ropewalk', 'kitchen', 'still', 'bigreeds', 'quarry', 'kiln', 'cottage', 'wall', 'stones',
  'school', 'band', 'cafe', 'board', 'windmill', 'lighthouse', 'fountain',
  'bench', 'flowers', 'dew', 'ring', 'owl', 'chimes', 'statue', 'lantern',
  'picket', 'pinwheels', 'lilytub', 'arch', 'topiary', 'hammock', 'fairylights', 'gnome', 'sundial', 'blossom'];

// The town grows in sizes. Each needs so many frogs, and reeds to grow the stump;
// each unlocks more buildings and lets the stump hold more.
export const SIZES = [
  { name: 'Camp', frogs: 0, cost: 0, flies: 0, reeds: 0, unlocks: ['farm', 'reeds', 'house', 'larder', 'nursery', 'graveyard', 'bench'] },
  { name: 'Hamlet', frogs: 8, cost: 20, flies: 10, reeds: 20, unlocks: ['well', 'hut', 'herbs', 'clinic', 'hedge', 'snare', 'guard', 'bell', 'tower', 'dew', 'ring', 'owl', 'picket', 'pinwheels', 'lilytub'] },
  { name: 'Village', frogs: 14, cost: 35, flies: 20, reeds: 40, unlocks: ['ropewalk', 'store', 'flowers', 'bighouse', 'chimes', 'statue', 'arch', 'topiary', 'hammock'] },
  { name: 'Town', frogs: 24, cost: 50, flies: 35, reeds: 60, unlocks: ['kitchen', 'still', 'kiln', 'lantern', 'finest', 'fairylights', 'gnome'] },
  // From here a town grows by what it has done, not by how many frogs it has. The deeds are in works.js.
  { name: 'Market town', frogs: 0, cost: 60, needs: { rope: 10 }, flies: 50, reeds: 90, deeds: ['valley', 'better', 'winter'], unlocks: ['school', 'band', 'blossom'] },
  { name: 'Borough', frogs: 0, cost: 80, needs: { rope: 20, bricks: 20 }, flies: 70, reeds: 130, deeds: ['scholars', 'both', 'finest'], unlocks: ['cafe', 'windmill', 'sundial'] },
  { name: 'City', frogs: 0, cost: 100, needs: { rope: 30, bricks: 40 }, flies: 100, reeds: 180, deeds: ['windmill', 'bravely', 'feasts'], unlocks: ['board', 'lighthouse'] },
  { name: 'Capital', frogs: 0, cost: 120, needs: { rope: 40, bricks: 60, tonic: 6 }, flies: 140, reeds: 240, deeds: ['lighthouse', 'plenty', 'grand'], unlocks: ['fountain'] },
];

// Everything the town keeps in store. raw: gathered; the rest are made from them.
export const GOODS = {
  flies: { name: 'Flies', one: 'fly', many: 'flies', icon: 'i-fly', from: 'farm', raw: true, use: 'What frogs eat.' },
  reeds: { name: 'Reeds', one: 'reed', many: 'reeds', icon: 'i-reed', from: 'reeds', raw: true, use: 'For building almost anything.' },
  herbs: { name: 'Herbs', one: 'herb', many: 'herbs', icon: 'i-herb', from: 'herbs', raw: true, use: 'The nurse cures the sick with them.' },
  pebbles: { name: 'Pebbles', one: 'pebble', many: 'pebbles', icon: 'i-pebble', from: 'quarry', raw: true, use: 'For cottages, walls and stepping stones.' },
  rope: { name: 'Rope', one: 'rope', many: 'rope', icon: 'i-rope', from: 'ropewalk', use: 'For better buildings.' },
  pies: { name: 'Fly pies', one: 'pie', many: 'pies', icon: 'i-pie', from: 'kitchen', use: 'Winter food, and feasts. They never go off.' },
  bricks: { name: 'Bricks', one: 'brick', many: 'bricks', icon: 'i-brick', from: 'kiln', use: 'For the finest buildings.' },
  tonic: { name: 'Tonic', one: 'tonic', many: 'tonics', icon: 'i-tonic', from: 'still', use: 'Cures the sick in a fraction of the time.' },
};
export const MADE = Object.keys(GOODS).filter((g) => !GOODS[g].raw);

// What something costs, as { good: how many }. A building's reeds are its `cost` and its
// pebbles its `stone`; anything else is in `needs`.
export function costOf(kind) {
  const k = KINDS[kind], c = {};
  if (k.cost) c.reeds = k.cost;
  if (k.stone) c.pebbles = k.stone;
  return Object.assign(c, k.needs);
}
const has = (town, what) => town[what] || 0;
export const canPay = (town, cost) => Object.entries(cost).every(([g, n]) => has(town, g) >= n);
// The first thing the town is short of, as words for the player, or ''.
export function shortOf(town, cost) {
  const g = Object.keys(cost).find((w) => has(town, w) < cost[w]);
  return g ? `Needs ${countOf(g, cost[g])}` : '';
}
export const countOf = (g, n) => `${n} ${n === 1 ? GOODS[g].one : GOODS[g].many}`;
export const costWords = (cost) => Object.entries(cost).map(([g, n]) => countOf(g, n)).join(', ').replace(/, ([^,]*)$/, ' and $1');
export function pay(town, cost) { for (const [g, n] of Object.entries(cost)) town[g] = has(town, g) - n; }

// Working buildings can be improved twice where they stand. Each list runs over the three
// levels: `beds`, `jobs` and so on are how many; `speed` is how fast the work goes. `gains` is what
// the second and third levels bring, for the player, and `names` what a grander one is called.
const QUICKER = { speed: [1, 1.35, 1.75], gains: ['Work goes a third faster', 'Work goes three quarters faster'] };
export const UPGRADES = {
  house: { beds: [2, 4, 6], names: ['Mushroom house', 'Big mushroom house', 'Grand mushroom house'], gains: ['Beds for 4', 'Beds for 6'], costs: [{ reeds: 12 }, { reeds: 20, rope: 4, bricks: 6 }] },
  cottage: { beds: [4, 6, 8], names: ['Stone cottage', 'Big stone cottage', 'Stone manor'], gains: ['Beds for 6', 'Beds for 8'] },
  larder: { flies: [40, 100, 200], names: ['Larder', 'Big larder', 'Great larder'], gains: ['Holds 100 flies', 'Holds 200 flies'], costs: [{ reeds: 16 }, { reeds: 24, rope: 5, bricks: 8 }] },
  store: { reeds: [60, 120, 200], pebbles: [40, 80, 140], herbs: [10, 20, 30], rope: [30, 50, 80], pies: [40, 80, 140], bricks: [30, 50, 80], tonic: [10, 20, 30], names: ['Storehouse', 'Big storehouse', 'Great storehouse'], gains: ['Room for twice as much', 'Room for more than three times as much'] },
  farm: QUICKER, reeds: QUICKER, bigreeds: QUICKER, quarry: QUICKER, herbs: QUICKER, hut: QUICKER,
  ropewalk: QUICKER, kitchen: QUICKER, still: QUICKER, kiln: QUICKER,
  nursery: { brood: [6, 9, 12], speed: [1, 1.35, 1.75], gains: ['Room for 9 eggs and tadpoles', 'Room for 12 eggs and tadpoles'] },
  clinic: { ward: [2, 3, 4], herbs: [8, 14, 20], gains: ['Three sickbeds', 'Four sickbeds'] },
  guard: { jobs: [2, 3, 4], gains: ['Room for a third guard', 'Room for a fourth guard'] },
  tower: { speed: [1, 1.35, 1.75], gains: ['Throws pebbles a third faster', 'Throws pebbles three quarters faster'] },
  graveyard: { ease: [0.4, 0.6, 0.85], gains: ['A visit eases more grief', 'A visit eases twice the grief'] },
  school: { speed: [1, 1.35, 1.75], seats: [6, 9, 12], gains: ['Seats for 9, and lessons go a third faster', 'Seats for 12, and lessons go three quarters faster'] },
  band: { reach: [420, 640, 1000], gains: ['Heard half as far again', 'Heard right across the valley'] },
  cafe: { fill: [0.6, 0.72, 0.9], gains: ['Meals are heartier', 'One meal fills a frog right up'] },
  board: { high: [34, 44, 56], fun: [0.4, 0.55, 0.75], gains: ['A higher board, for a bigger splash', 'The highest board in the valley'] },
  well: { drink: [0.8, 1, 1], gains: ['A drink wets the skin right through', 'A drink also lifts the spirits'] },
};
export const tierOf = (b) => b.level || (b.big ? 2 : 1);
// Something that changes with a building's level, or `base` if it does not.
const at = (b, what, base) => UPGRADES[b.kind]?.[what]?.[tierOf(b) - 1] ?? base;
export const jobsOf = (b) => at(b, 'jobs', KINDS[b.kind].jobs || 0);
export const wardOf = (b) => at(b, 'ward', KINDS[b.kind].ward || 0);
export const broodOf = (b) => at(b, 'brood', KINDS[b.kind].brood || 0);
export const speedOf = (b) => at(b, 'speed', 1);
export const gainAt = (b, what, base) => at(b, what, base);
export const hpOf = (b) => (KINDS[b.kind].hp ?? 20) * [1, 1.35, 1.8][tierOf(b) - 1];
export const nameOf = (b) => UPGRADES[b.kind]?.names?.[tierOf(b) - 1] || KINDS[b.kind].name;
// What the next level costs, or null at the top.
export function upgradeCost(b) {
  const U = UPGRADES[b.kind], l = tierOf(b), base = KINDS[b.kind].cost;
  if (!U || l >= 3) return null;
  return U.costs?.[l - 1] || (l === 1 ? { reeds: base + 4, rope: 3 } : { reeds: base + 10, rope: 6, bricks: 6 });
}
// Half of all that went into a building, for when it is taken down (all of it if it was never finished).
export function refundOf(b) {
  const c = { ...costOf(b.kind) }, half = b.built || b.ruin ? 2 : 1;
  for (let l = 1; l < (b.level || 1); l++) for (const [g, n] of Object.entries(upgradeCost({ ...b, level: l }))) c[g] = (c[g] || 0) + n;
  for (let s = 1; s < (b.stage || 1); s++) for (const [g, n] of Object.entries(KINDS[b.kind].stages[s].cost)) c[g] = (c[g] || 0) + n;
  for (const g of Object.keys(c)) { c[g] = Math.floor(c[g] / half); if (!c[g]) delete c[g]; }
  return c;
}
// What it takes to grow the stump to a size.
export const sizeCost = (z) => ({ reeds: z.cost, ...z.needs });
// The size a town must be before buildings can reach this level.
export const levelUnlock = (level) => (level === 2 ? 'bighouse' : 'finest');
// Food in store, counted in flies: a pie is worth a little over two.
export const PIE_WORTH = 2.2;
export const mealsIn = (town) => town.flies + Math.floor((town.pies || 0) * PIE_WORTH);
// Which size first allows this building (or 'bighouse' and 'finest', the second and third levels).
export function sizeFor(kind) {
  const i = SIZES.findIndex((z) => z.unlocks.includes(kind));
  return i < 0 ? 0 : i;
}
export const unlocked = (town, kind) => (town.size ?? 0) >= sizeFor(kind) && (!KINDS[kind]?.from || !!town.open?.includes(KINDS[kind].from));
// What has to happen before this can be built, for the build menu: '' if nothing.
export const comesWith = (town, kind) => (unlocked(town, kind) ? '' : KINDS[kind]?.from && !town.open?.includes(KINDS[kind].from) ? AREAS[KINDS[kind].from].name : SIZES[sizeFor(kind)].name);
// The size the town could grow into next, or null at the top.
export const nextSize = (town) => SIZES[(town.size ?? 0) + 1] || null;

// How many frogs can sleep in a building.
export const bedsOf = (b) => at(b, 'beds', KINDS[b.kind].beds || 0);

export function makeTown() {
  return { day: 1, clock: 0.06 * DAY, flies: 12, reeds: 40, herbs: 0, pebbles: 0, rope: 0, pies: 0, bricks: 0, tonic: 0, feast: 0, open: [], stones: {}, size: 0, buildings: [], nextId: 1, weather: { kind: 'clear', from: 0, to: 0 }, dry: 0, murk: [0, 0], warned: [] };
}

// How far through the day it is: 0 is dawn, NIGHT_AT is nightfall.
export const dayFrac = (town) => town.clock / DAY;
export const isNight = (town) => dayFrac(town) >= NIGHT_AT;
export const isBedtime = (town) => dayFrac(town) >= BED_AT;
export const isWorkTime = (town) => { const f = dayFrac(town); return f >= WORK_FROM && f < WORK_TO; };
// A short lunch break at midday, when the town downs tools and mingles.
export const LUNCH = [0.3, 0.35];
export const isLunch = (town) => { const f = dayFrac(town); return f >= LUNCH[0] && f < LUNCH[1]; };

// The ground a building covers, in meadow units.
export function rect(b) {
  const k = KINDS[b.kind];
  const x0 = b.cx * CELL, y0 = b.cy * CELL, x1 = x0 + k.w * CELL, y1 = y0 + k.h * CELL;
  return { x0, y0, x1, y1, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 };
}

// Just outside the front of a building, where frogs come and go.
export function door(b) {
  const r = rect(b);
  return { x: r.mx, y: r.y1 + 16 };
}

// Where a frog stands to do something at a building.
export function spot(b, what, slot = 0) {
  const r = rect(b);
  // A lookout goes in at the watchtower's door and climbs up.
  if (what === 'work' && KINDS[b.kind].post) what = 'door';
  // The teacher stands by the blackboard and the class sits in rows; the cook is behind the
  // counter and the customers round two tables; the band stands in a row.
  if (b.kind === 'school' && what === 'work') return { x: r.mx - 44, y: r.y0 + 34, face: { x: r.mx, y: r.y1 } };
  if (what === 'seat') return { x: r.mx + ((slot % 4) - 1.5) * 27, y: r.my + 4 + Math.floor(slot / 4) * 19, face: { x: r.mx, y: r.y0 } };
  if (b.kind === 'cafe' && what === 'work') return { x: r.mx, y: r.y0 + 24, face: { x: r.mx, y: r.y1 } };
  if (b.kind === 'cafe' && what === 'table') {
    const a = ((slot % 4) / 4) * Math.PI * 2 + Math.PI / 4, x = r.mx + (slot % 8 < 4 ? -42 : 42), y = r.my + 22;
    return { x: x + Math.cos(a) * 27, y: y + Math.sin(a) * 20, face: { x, y } };
  }
  if (b.kind === 'band' && what === 'work') return { x: r.mx + [0, -26, 26][slot % 3], y: r.my + [6, 12, 12][slot % 3], face: { x: r.mx, y: r.y1 + 60 } };
  if (what === 'work') {
    // In an open plot, one worker each side, facing in.
    const left = slot % 2 === 0;
    return { x: left ? r.x0 + 24 : r.x1 - 24, y: r.my + 10 + (slot > 1 ? -26 : 0), face: { x: r.mx, y: r.my + 10 } };
  }
  if (what === 'build' && KINDS[b.kind].great) {
    // Room for a crowd, all along the front and up the sides.
    const n = 12, u = ((slot * 5) % n) / (n - 1), side = u < 0.25 ? -1 : u > 0.75 ? 1 : 0;
    const x = side < 0 ? r.x0 - 14 : side > 0 ? r.x1 + 14 : r.x0 + ((u - 0.25) / 0.5) * (r.x1 - r.x0);
    return { x, y: side ? r.y1 - (side < 0 ? 0.25 - u : u - 0.75) * 4 * (r.y1 - r.y0) * 0.7 : r.y1 + 14 + (slot >= n ? 18 : 0), face: { x: r.mx, y: r.my } };
  }
  if (what === 'build') {
    // Builders gather along the front and at the two sides.
    // The last four are for extra hands the player sends once those are taken.
    const places = [[r.x0 + 26, r.y1 + 12], [r.x1 - 26, r.y1 + 12], [r.x0 - 13, r.my + 12], [r.x1 + 13, r.my + 12],
      [r.mx, r.y1 + 30], [r.x0 - 13, r.y0 + 14], [r.x1 + 13, r.y0 + 14], [r.mx, r.y0 - 12]];
    const [x, y] = places[slot % places.length];
    return { x, y, face: { x: r.mx, y: r.my } };
  }
  // Eating and going indoors both happen at the door, spread out a little.
  const d = door(b);
  return { x: d.x + ((slot % 3) - 1) * 24, y: d.y + (slot > 2 ? 14 : 0), face: { x: r.mx, y: r.my } };
}

export const buildingById = (town, id) => town.buildings.find((b) => b.id === id) || null;

// The building whose ground covers this point, if any.
export function buildingAt(town, x, y, pad = 0) {
  for (const b of town.buildings) {
    const r = rect(b);
    if (x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad) return b;
  }
  return null;
}

// A finished, solid building that a hopping frog may not land inside.
export function wallAt(town, x, y, pad = 12) {
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].solid) continue;
    const r = rect(b);
    if (x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad) return b;
  }
  return null;
}

// How much of something one building holds.
export const holds = (b, what) => at(b, what, KINDS[b.kind].holds?.[what] ?? KINDS[b.kind][what] ?? 0);

// How much the town can hold.
// Whether a workplace has stopped because the town cannot hold any more of what it makes.
// (`stalled` alone lingers until the next batch, which in winter never comes.)
export const storeFull = (town, b) => { const what = KINDS[b.kind].makes; return !!what && b.stalled && town[what] >= capacity(town, what); };

export function capacity(town, what) {
  let n = 0;
  for (const b of town.buildings) if (b.built) n += holds(b, what);
  // A grown stump holds more.
  if (town.buildings.some((b) => b.kind === 'stump')) n += SIZES[town.size ?? 0][what] || 0;
  return n;
}

export function bedCount(town) {
  let n = 0;
  for (const b of town.buildings) if (b.built) n += bedsOf(b);
  return n;
}

// ---- the grid ----

const inPond = (world, x, y) => world.ponds.some((p) => pondDepth(p, x, y) > -0.05);

// Can anything be built on this grid square at all? It must be inside the meadow and on dry land.
export function squareIsLand(world, cx, cy) {
  const x0 = cx * CELL, y0 = cy * CELL, BOUNDS = world.bounds;
  if (x0 < BOUNDS.minX + 10 || x0 + CELL > BOUNDS.maxX - 10 || y0 < BOUNDS.minY + 10 || y0 + CELL > BOUNDS.maxY - 30) return false;
  for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) {
    if (inPond(world, x0 + u * CELL, y0 + v * CELL)) return false;
  }
  return true;
}

// Squares taken by buildings ('b') and the strip kept clear in front of each solid one's door ('f').
function taken(town, skip = null) {
  const map = new Map();
  for (const b of town.buildings) {
    if (b === skip) continue;
    const k = KINDS[b.kind];
    for (let i = 0; i < k.w; i++) {
      for (let j = 0; j < k.h; j++) map.set(`${b.cx + i},${b.cy + j}`, 'b');
      if (k.solid) { const key = `${b.cx + i},${b.cy + k.h}`; if (!map.has(key)) map.set(key, 'f'); }
    }
  }
  return map;
}

// Whether a building of this kind fits with its top-left corner on square (cx, cy).
// Returns { ok, why } where `why` is a short reason for the player.
export function canPlace(town, world, kind, cx, cy) {
  const k = KINDS[kind];
  if (!k) return { ok: false, why: 'Unknown building' };
  if (!unlocked(town, kind)) return { ok: false, why: k.from && !town.open?.includes(k.from) ? `Comes with ${AREAS[k.from].name}` : `Unlocks when the town is a ${SIZES[sizeFor(kind)].name.toLowerCase()}` };
  if (k.great && town.buildings.some((b) => b.kind === kind)) return { ok: false, why: 'The town has one already' };
  if (k.bank && !world.ponds.some((p) => nearBank(p, (cx + k.w / 2) * CELL, (cy + k.h / 2) * CELL))) return { ok: false, why: 'It goes beside a pond' };
  if (k.paving) return canPave(town, world, k, cx, cy);
  const map = taken(town);
  for (let i = 0; i < k.w; i++) {
    for (let j = 0; j < k.h; j++) {
      if (!squareIsLand(world, cx + i, cy + j)) return { ok: false, why: inPond(world, (cx + i + 0.5) * CELL, (cy + j + 0.5) * CELL) ? 'Too wet here' : 'Outside the meadow' };
      if (k.only && areaAt((cx + i + 0.5) * CELL) !== k.only) return { ok: false, why: `Only in ${AREAS[k.only].name}` };
      if (map.has(`${cx + i},${cy + j}`)) return { ok: false, why: map.get(`${cx + i},${cy + j}`) === 'b' ? 'Something is already here' : 'That would block a door' };
    }
    if (k.solid) {
      // The door needs a clear square in front of it.
      if (!squareIsLand(world, cx + i, cy + k.h)) return { ok: false, why: 'No room for the door' };
      if (map.get(`${cx + i},${cy + k.h}`) === 'b') return { ok: false, why: 'No room for the door' };
    }
  }
  const short = shortOf(town, costOf(kind));
  return { ok: !short, why: short };
}

// Close enough to a pond for a diving board to reach the water.
function nearBank(p, x, y) {
  const e = pondEdge(p, pondAngle(p, x, y), 1);
  return Math.hypot(e.x - x, e.y - y) < 105;
}

// Stepping stones go anywhere on land that no building covers, doorsteps included. On a
// square that has them already, they are taken up again.
function canPave(town, world, k, cx, cy) {
  if (town.stones?.[stoneKey(cx, cy)]) return { ok: true, why: 'Take these stones up', lift: true };
  if (!squareIsLand(world, cx, cy)) return { ok: false, why: inPond(world, (cx + 0.5) * CELL, (cy + 0.5) * CELL) ? 'Too wet here' : 'Outside the meadow' };
  if (buildingAt(town, (cx + 0.5) * CELL, (cy + 0.5) * CELL)) return { ok: false, why: 'Something is already here' };
  if ((town.pebbles || 0) < k.stone) return { ok: false, why: `Needs ${k.stone} pebble` };
  return { ok: true, why: '' };
}

// The nearest square to a point where this kind of building's middle would sit.
export function squareFor(kind, x, y) {
  const k = KINDS[kind];
  return { cx: Math.round(x / CELL - k.w / 2), cy: Math.round(y / CELL - k.h / 2) };
}

export function addBuilding(town, kind, cx, cy, built = false) {
  const b = { id: town.nextId++, kind, cx, cy, built, progress: built ? 1 : 0, workers: [], residents: [], make: 0, stalled: false };
  if (KINDS[kind].trap) { b.armed = true; b.holding = null; }
  town.buildings.push(b);
  return b;
}

// ---- finding the way ----

// The squares of the home meadow. A town with more areas open has more columns: see gridOf.
export const COLS = 20, ROWS = 36;
const grids = new WeakMap();
// The grid the open land sits on: its first column, and how many columns and rows there are.
// `edge` marks squares past the edge of the meadow, and `wet` the ones that are pond.
export function gridOf(world) {
  let g = grids.get(world);
  if (g && g.rev === world.rev) return g;
  const span = spanOf(world), ox = Math.round(span.x0 / CELL), cols = Math.round((span.x1 - span.x0) / CELL), rows = ROWS;
  g = { rev: world.rev, ox, cols, rows, n: cols * rows, edge: new Uint8Array(cols * rows), wet: new Uint8Array(cols * rows), mud: null, walls: new Map() };
  g.x = (i) => ((i % cols) + ox + 0.5) * CELL;
  g.y = (i) => (Math.floor(i / cols) + 0.5) * CELL;
  g.at = (x, y) => clampInt(Math.floor(y / CELL), 0, rows - 1) * cols + clampInt(Math.floor(x / CELL) - ox, 0, cols - 1);
  if (world.mud.length) g.mud = new Uint8Array(g.n);
  const b = world.bounds;
  for (let i = 0; i < g.n; i++) {
    const x = g.x(i), y = g.y(i);
    // A square whose middle is past the edge of the meadow is a last resort: the strip left
    // between a building and the edge is too narrow for frogs to pass each other in, but a
    // frog chased into it still has to be able to get out (and a body there fetched).
    if (x < b.minX || x > b.maxX || y < b.minY - 10 || y > b.maxY + 10) g.edge[i] = 2;
    g.wet[i] = world.ponds.some((p) => pondDepth(p, x, y) > -0.1) ? 1 : 0;
    if (g.mud) g.mud[i] = world.mud.some((m) => ((x - m.x) / m.rx) ** 2 + ((y - m.y) / m.ry) ** 2 < 1) ? 1 : 0;
  }
  grids.set(world, g);
  return g;
}

// The cheapest way over a grid from one square to another. `cost` is what each square costs to
// enter (Infinity: never), `solid` says which ones cannot be cut past at a corner, and `least`
// is the lowest cost any square has. Returns where each square was reached from, or -1.
export function search(g, start, goal, cost, solid, least = 1) {
  const { cols, rows, n } = g;
  const from = new Int32Array(n).fill(-1), sum = new Float32Array(n).fill(Infinity), score = new Float64Array(n);
  const order = new Int32Array(n), done = new Uint8Array(n);
  const tx = goal % cols, ty = Math.floor(goal / cols);
  const guess = (i) => Math.hypot((i % cols) - tx, Math.floor(i / cols) - ty) * least;
  // A heap of squares still to look at, the most promising on top; the one seen first wins a tie.
  const heapS = [], heapI = [];
  const before = (s1, i1, s2, i2) => s1 < s2 || (s1 === s2 && order[i1] < order[i2]);
  const push = (s, i) => {
    let k = heapS.length;
    heapS.push(s); heapI.push(i);
    while (k > 0) {
      const up = (k - 1) >> 1;
      if (!before(s, i, heapS[up], heapI[up])) break;
      heapS[k] = heapS[up]; heapI[k] = heapI[up]; k = up;
    }
    heapS[k] = s; heapI[k] = i;
  };
  const pop = () => {
    const top = heapI[0], s = heapS.pop(), i = heapI.pop(), len = heapS.length;
    if (len) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= len) break;
        if (c + 1 < len && before(heapS[c + 1], heapI[c + 1], heapS[c], heapI[c])) c++;
        if (!before(heapS[c], heapI[c], s, i)) break;
        heapS[k] = heapS[c]; heapI[k] = heapI[c]; k = c;
      }
      heapS[k] = s; heapI[k] = i;
    }
    return top;
  };
  let seen = 1;
  sum[start] = 0;
  score[start] = guess(start);
  push(score[start], start);
  while (heapS.length) {
    const cur = pop();
    if (done[cur]) continue;
    done[cur] = 1;
    if (cur === goal) break;
    const cx = cur % cols, cy = Math.floor(cur / cols);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const ni = ny * cols + nx;
        if (cost[ni] === Infinity) continue;
        // No squeezing diagonally between two buildings.
        if (dx && dy && (solid(cy * cols + nx) || solid(ny * cols + cx))) continue;
        const c = sum[cur] + (dx && dy ? 1.414 : 1) * cost[ni];
        if (c < sum[ni]) {
          if (sum[ni] === Infinity) order[ni] = seen++;
          sum[ni] = c;
          score[ni] = sum[ni] + guess(ni);
          from[ni] = cur;
          if (!done[ni]) push(score[ni], ni);
        }
      }
    }
  }
  from.sum = sum;
  return from;
}

// ---- stepping stones ----

// Squares laid with stepping stones, which frogs hop along faster.
export const stoneKey = (cx, cy) => `${cx},${cy}`;
export const stonesAt = (town, x, y) => !!town.stones && town.stones[stoneKey(Math.floor(x / CELL), Math.floor(y / CELL))] === 1;
const ON_STONES = 0.64;  // what a square of stones costs to cross, next to grass
const IN_MUD = 1.75;

// Is the straight line between two points clear of walls?
export function clearWay(town, ax, ay, bx, by, pad = 14) {
  const d = Math.hypot(bx - ax, by - ay);
  const n = Math.max(1, Math.ceil(d / 10));
  for (let i = 1; i < n; i++) {
    const u = i / n;
    if (wallAt(town, ax + (bx - ax) * u, ay + (by - ay) * u, pad)) return false;
  }
  return true;
}

// A route for a hopping frog from one point to another, round the buildings.
// Returns the corners to head for in turn, ending with the destination itself; an
// empty list means there is no way through.
// Whether a straight hop from a to b stays out of the water (ice counts as dry).
// The furthest any pond's wobbly shore reaches, as a multiple of its radii.
const reach = new WeakMap();
const shoreMax = (p) => { let m = reach.get(p); if (m === undefined) { m = 1 + p.wob.reduce((a, [amp]) => a + Math.abs(amp), 0); reach.set(p, m); } return m; };
// Whether a point is in (or nearly in) a pond. Points plainly too far out skip the sums.
const nearWater = (p, x, y, edge) => {
  const dx = (x - p.cx) / p.rx, dy = (y - p.cy) / p.ry;
  if (Math.hypot(dx, dy) - shoreMax(p) >= -edge) return false;
  return pondDepth(p, x, y) > edge;
};

// Whether c carries straight on from a through b.
const inLine = (a, b, c) => Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) < 2;

function dryWay(world, ax, ay, bx, by) {
  if (world.frozen) return true;
  const d = Math.hypot(bx - ax, by - ay);
  const n = Math.max(1, Math.ceil(d / 12));
  for (let i = 1; i <= n; i++) {
    const u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
    if (world.ponds.some((p) => nearWater(p, x, y, -0.02))) return false;
  }
  return true;
}

// Something that changes whenever a building is put up, finished, or taken away.
function wallsMark(town) {
  let h = town.buildings.length;
  for (const b of town.buildings) h = (Math.imul(h, 31) + b.id * 4 + (b.built ? 1 : 0) + b.cx * 977 + b.cy * 7919) | 0;
  return h;
}

// Which solid buildings come near each square, so a line of sight only checks those.
function wallIndex(town, g, pad) {
  const mark = wallsMark(town), had = g.walls.get(pad);
  if (had && had.town === town && had.mark === mark) return had.test;
  const cells = Array.from({ length: g.n }, () => null);
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].solid) continue;
    const r = rect(b);
    const x0 = clampInt(Math.floor((r.x0 - pad) / CELL) - g.ox, 0, g.cols - 1), x1 = clampInt(Math.floor((r.x1 + pad) / CELL) - g.ox, 0, g.cols - 1);
    const y0 = clampInt(Math.floor((r.y0 - pad) / CELL), 0, g.rows - 1), y1 = clampInt(Math.floor((r.y1 + pad) / CELL), 0, g.rows - 1);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) (cells[cy * g.cols + cx] ||= []).push(r);
  }
  const test = (x, y) => {
    const list = cells[g.at(x, y)];
    if (list) for (const r of list) if (x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad) return true;
    return false;
  };
  g.walls.set(pad, { town, mark, test });
  return test;
}

export function findPath(town, world, from, to) {
  // Frogs on their way somewhere dry go round the ponds rather than swim across them.
  const wetGoal = !world.frozen && world.ponds.some((p) => pondDepth(p, to.x, to.y) > -0.15);
  // The same test as clearWay, against only the buildings near each point.
  const g = gridOf(world), BOUNDS = world.bounds;
  const wall = wallIndex(town, g, 14);
  const clear = (ax, ay, bx, by) => {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 10));
    for (let i = 1; i < n; i++) { const u = i / n; if (wall(ax + (bx - ax) * u, ay + (by - ay) * u)) return false; }
    return true;
  };
  const open_ = (a, b) => clear(a.x, a.y, b.x, b.y) && (wetGoal || dryWay(world, a.x, a.y, b.x, b.y));
  // Stepping stones are worth going a little out of the way for, on any journey of some length.
  const stones = town.stones && Object.keys(town.stones).length && Math.hypot(to.x - from.x, to.y - from.y) > 150 ? town.stones : null;
  const straight = open_(from, to);
  if (straight && !stones) return [{ x: to.x, y: to.y }];
  const start = g.at(from.x, from.y), goal = g.at(to.x, to.y);
  // Swimming is slow, so water counts as further than grass.
  const wetCost = world.frozen ? 1 : wetGoal ? 2.2 : 12;
  const cost = new Float64Array(g.n);
  const mud = world.frozen ? null : g.mud;
  const bare = (i) => (g.wet[i] ? wetCost : mud && mud[i] ? IN_MUD : 1);
  for (let i = 0; i < g.n; i++) cost[i] = bare(i) * (g.edge[i] ? 10 : 1);
  if (stones) {
    for (const k of Object.keys(stones)) {
      const [cx, cy] = k.split(',').map(Number);
      if (cx >= g.ox && cx < g.ox + g.cols && cy >= 0 && cy < g.rows) cost[cy * g.cols + cx - g.ox] = ON_STONES;
    }
  }
  for (const b of town.buildings) {
    if (!b.built || !KINDS[b.kind].solid) continue;
    const k = KINDS[b.kind];
    for (let i = 0; i < k.w; i++) for (let j = 0; j < k.h; j++) cost[(b.cy + j) * g.cols + b.cx + i - g.ox] = Infinity;
  }
  for (const i of [start, goal]) if (cost[i] !== ON_STONES) cost[i] = bare(i);
  const prev = search(g, start, goal, cost, (i) => cost[i] === Infinity, stones ? ON_STONES : 1);
  if (prev[goal] < 0 && goal !== start) return [];
  const cells = [];
  for (let i = goal; i !== start && i >= 0; i = prev[i]) {
    cells.push({ x: clampInt(g.x(i), BOUNDS.minX, BOUNDS.maxX), y: clampInt(g.y(i), BOUNDS.minY, BOUNDS.maxY), stone: !!stones && cost[i] === ON_STONES });
  }
  if (stones) {
    // Straight there, unless the stones would really be quicker.
    const on = cells.filter((c) => c.stone).length;
    if (straight && (on < 3 || prev.sum[goal] * CELL > Math.hypot(to.x - from.x, to.y - from.y) * 0.94)) return [{ x: to.x, y: to.y }];
  }
  cells.reverse();
  cells[cells.length - 1] = { x: to.x, y: to.y };
  // Cut the corners: from each point, head for the furthest one in plain sight.
  const path = [];
  let at = from, i = 0;
  while (i < cells.length) {
    let far = i;
    // Along the stones it keeps to them; over the grass it cuts across to the next of them.
    let end = cells.length - 1;
    if (stones) {
      if (cells[i].stone) {
        while (far < end && cells[far + 1].stone && inLine(at, cells[i], cells[far + 1])) far++;
        end = far;
      } else { const n = cells.findIndex((c, k) => k > i && c.stone); if (n > 0) end = n; }
    }
    for (let j = end; j > i; j--) if (j > far && open_(at, cells[j])) { far = j; break; }
    path.push({ x: cells[far].x, y: cells[far].y });
    at = cells[far];
    i = far + 1;
  }
  return path;
}

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
