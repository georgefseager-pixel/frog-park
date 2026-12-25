// A frog's whole life: growing up, falling in love, eggs and tadpoles, growing old,
// dying and being remembered. Nothing here draws or touches the page.
import { clamp, makeRng } from './rng.js';
import { season, isWinter } from './seasons.js';
import { DEATHS, catchIll } from './health.js';
import { pondAt, pondAngle, pondEdge, areaAt } from './world.js';
import { KINDS, DAY, dayFrac, rect, buildingById, bedCount, bedsOf, broodOf } from './town.js';
import { TRAITS, OPPOSITE, has, liking, changeLiking, pickTraits } from './social.js';
import { newCoat, colours, hueGap, nearestCoat, COATS, MARSH_COATS } from './coats.js';
import { fromMarsh } from './valley.js';
import { makeRag, ragPose } from './ragdoll.js';

// Ages in days: an egg hatches into a tadpole after a day, the tadpole leaves the
// nursery as a froglet at 4 days, and the froglet is grown up at 9. The last 16 days
// of a frog's life it is an elder.
export const EGG_DAYS = 0.5, HATCH_AT = 2, GROWN_AT = 5, ELDER_DAYS = 16;
export const LIFESPAN = [58, 72];
const STARVE_DAYS = 2;        // days at zero food before a frog starves to death
const TADPOLE_FOOD = 0.7;     // days a fed tadpole lasts before it is hungry
const TADPOLE_STARVE = 0.35;  // days a hungry tadpole lasts
const FEED = 0.75;            // how much one fly fills a tadpole
const LAY_GAP = [6, 9];       // days between clutches
const MUTATION = 1 / 30;
const ROOM_OVER_BEDS = 4;     // a town lays no more eggs once it has this many more frogs than beds

export const NAMES = [
  'Pip', 'Mabel', 'Bogart', 'Clementine', 'Nub', 'Dottie', 'Gus', 'Wilbur', 'Figgy', 'Mossy',
  'Tater', 'Juniper', 'Bean', 'Pudding', 'Olive', 'Squish', 'Bramble', 'Toffee', 'Noodle',
  'Hazel', 'Pickle', 'Biscuit', 'Fern', 'Wobble', 'Plum', 'Sprout', 'Gilbert', 'Mavis',
  'Bubbles', 'Crumpet', 'Dumpling', 'Peaches', 'Waffles', 'Muffin', 'Pebble', 'Clover', 'Basil', 'Ziggy',
  'Gumdrop', 'Marigold', 'Nutmeg', 'Poppy', 'Rolo', 'Scamp', 'Tilly', 'Wiggles', 'Bertie', 'Doris',
  'Ferdinand', 'Gertie', 'Horace', 'Ivy', 'Jellybean', 'Kipper', 'Lulu', 'Marmalade', 'Nibbles', 'Otto',
  'Puddle', 'Quince', 'Rosie', 'Splodge', 'Truffle', 'Umber', 'Velvet', 'Winnie', 'Yam', 'Zest',
  'Acorn', 'Blossom', 'Cinnamon', 'Dandelion', 'Earl', 'Fudge', 'Gherkin', 'Hopsworth', 'Inky', 'Jasper',
  'Kiwi', 'Lentil', 'Maple', 'Nettle', 'Oswald', 'Pansy', 'Radish', 'Sage', 'Thimble', 'Ursula',
  'Wanda', 'Barnaby', 'Cosmo', 'Daisy', 'Elmo', 'Flossie', 'Gravy', 'Humbug', 'Iggy', 'Jam',
  'Kettle', 'Lemon', 'Mittens', 'Nugget', 'Oatcake', 'Parsnip', 'Ripple', 'Sausage', 'Turnip', 'Bloop',
  'Chester', 'Dimple', 'Eggbert', 'Frodo', 'Gloop', 'Hubert', 'Ivor', 'Jiggles', 'Kevin', 'Lettuce',
  'Mungo', 'Nellie', 'Orla', 'Percy', 'Rumble', 'Snoozy', 'Tumble', 'Willow', 'Barley', 'Custard',
  'Dewdrop', 'Fizz', 'Ginger', 'Honey', 'Jelly', 'Lark', 'Minnow', 'Peony', 'Reggie', 'Smudge',
];

// ---- ages and stages ----

export const today = (town) => town.day + dayFrac(town);
export const ageOf = (sim, f) => today(sim.town) - f.born;
export const grown = (f) => f.stage === 'adult' || f.stage === 'elder';
export const STAGE_WORDS = { froglet: 'Froglet', adult: 'Adult', elder: 'Elder', dead: 'Departed' };

export function stageOf(sim, f) {
  if (f.dead) return 'dead';
  const a = ageOf(sim, f);
  if (a < GROWN_AT) return 'froglet';
  return a >= f.lifespan - ELDER_DAYS ? 'elder' : 'adult';
}

// A froglet comes out of the water a little over half size and grows into its full size.
function sizeFor(sim, f) {
  if (f.stage !== 'froglet') return f.grownSize;
  const u = clamp((ageOf(sim, f) - HATCH_AT) / (GROWN_AT - HATCH_AT), 0, 1);
  return f.grownSize * (0.55 + 0.45 * u);
}

// ---- the chronicle ----

// `text` names frogs as {0}, {1}... for the frogs in `ids`, so the page can show their faces.
export function record(sim, kind, ids, text) {
  sim.chronicle.push({ day: sim.town.day, kind, ids, text });
  if (sim.chronicle.length > 500) sim.chronicle.splice(0, sim.chronicle.length - 500);
}

// ---- family ----

const parentsOf = (sim, f) => (f.parents || []).map((id) => sim.frogs[id]).filter(Boolean);
export const kidsOf = (sim, f) => (f.kids || []).map((id) => sim.frogs[id]).filter(Boolean);

export function siblingsOf(sim, f) {
  const ps = f.parents || [];
  if (!ps.length) return [];
  return sim.frogs.filter((o) => o !== f && (o.parents || []).some((id) => ps.includes(id)));
}

// Parent and child, brothers and sisters, grandparents, aunts and uncles never pair up.
// Cousins may.
export function related(sim, a, b) {
  const pa = a.parents || [], pb = b.parents || [];
  if (pa.includes(b.id) || pb.includes(a.id)) return true;
  if (pa.some((id) => pb.includes(id))) return true;
  for (const [x, y] of [[a, b], [b, a]]) {
    for (const p of parentsOf(sim, x)) {
      const pp = p.parents || [];
      if (pp.includes(y.id)) return true;                              // grandparent
      if (pp.some((id) => (y.parents || []).includes(id))) return true; // aunt or uncle
    }
  }
  return false;
}

// ---- love ----

export const single = (f) => !f.dead && grown(f) && f.partner === null && (f.grief || 0) < 0.5;

export function canPair(sim, a, b) {
  return a !== b && single(a) && single(b) && !related(sim, a, b) && liking(sim, a, b) > -0.2;
}

export function pairUp(sim, a, b) {
  a.partner = b.id; b.partner = a.id;
  a.widowed = null; b.widowed = null;
  const like = liking(sim, a, b);
  if (like < 0.6) changeLiking(sim, a, b, 0.6 - like);
  record(sim, 'love', [a.id, b.id], '{0} and {1} fell in love.');
  sim.emit('couple', { a: a.id, b: b.id, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  moveIn(sim, a, b);
}

// A couple shares one house: one of theirs if it has room for both, or any house that does.
export function moveIn(sim, a, b) {
  if (a.home !== null && a.home === b.home) return true;
  if (a.state === 'inside' || b.state === 'inside') return false;
  const town = sim.town;
  const room = (h) => h && h.built && KINDS[h.kind].beds && h.residents.filter((id) => id !== a.id && id !== b.id).length <= bedsOf(h) - 2;
  const h = [buildingById(town, a.home), buildingById(town, b.home), ...town.buildings].find(room);
  if (!h) return false;
  for (const f of [a, b]) {
    if (f.home === h.id) continue;
    sim.leaveHome(f);
    h.residents.push(f.id);
    f.home = h.id;
  }
  sim.emit('movein', { ids: [a.id, b.id], home: h.id });
  return true;
}

// ---- eggs, tadpoles and froglets ----

export const broodCount = (b) => (b.brood ? b.brood.length : 0);
export const nurseryRoom = (b) => broodOf(b) - broodCount(b);
export const isTadpole = (sim, egg) => today(sim.town) - egg.laid >= EGG_DAYS;

export function townSize(sim) {
  let n = 0;
  for (const f of sim.here) if (!f.dead) n++;
  for (const b of sim.town.buildings) n += broodCount(b);
  return n;
}
export const tooCrowded = (sim) => townSize(sim) >= bedCount(sim.town) + ROOM_OVER_BEDS;

export function nurseryFor(sim, f) {
  let best = null, bestD = Infinity;
  for (const b of sim.town.buildings) {
    if (b.kind !== 'nursery' || !b.built || nurseryRoom(b) <= 0) continue;
    // One with a minder first, however far: eggs nobody feeds do not live.
    const r = rect(b), d = Math.hypot(r.mx - f.x, r.my - f.y) + (b.workers.length ? 0 : 1e5);
    if (d < bestD) { best = b; bestD = d; }
  }
  return best;
}

// A happy, fed couple with room in the nursery lays eggs now and then.
export function readyToLay(sim, f) {
  if (f.partner === null || f.stage !== 'adult' || (f.layT || 0) > 0) return false;
  const p = sim.frogs[f.partner];
  if (!p || p.dead || p.stage !== 'adult' || (p.layT || 0) > 0) return false;
  if (f.mood < 0.5 || p.mood < 0.5 || f.food < 0.35 || p.food < 0.35) return false;
  // Eggs are for spring and summer, and for the well.
  if (!season(sim.town).lay || f.ill || p.ill) return false;
  return !tooCrowded(sim) && !!nurseryFor(sim, f);
}

export function layEggs(sim, f, b) {
  const p = sim.frogs[f.partner];
  if (!p || p.dead || !b || !b.built || b.kind !== 'nursery') return 0;
  if (f.layT > 0 || p.layT > 0) return 0; // its partner has just laid them
  const rng = sim.rng;
  const n = Math.min(rng.pick([1, 2, 2, 3]), nurseryRoom(b));
  if (n <= 0) return 0;
  if (!b.brood) b.brood = [];
  const laid = today(sim.town);
  for (let i = 0; i < n; i++) {
    b.brood.push({ id: sim.nextEgg++, parents: [f.id, p.id], laid, fed: 1, hungry: 0, kid: inherit(sim, f, p), spot: rng.range(0, 1) });
  }
  f.layT = rng.range(...LAY_GAP) * DAY;
  p.layT = f.layT;
  record(sim, 'eggs', [f.id, p.id], `{0} and {1} laid ${n === 1 ? 'an egg' : `${n} eggs`} in the nursery pond.`);
  const r = rect(b);
  sim.emit('eggs', { a: f.id, b: p.id, n, x: r.mx, y: r.my });
  return n;
}

// Rare kinds, for the odd mutation.
export const RARE = {
  golden: { name: 'Golden', hue: 45, sat: 92, light: 56, mark: [36, 90, 42], belly: [50, 90, 86] },
  albino: { name: 'Albino', hue: 350, sat: 30, light: 94, mark: [350, 55, 86], belly: [0, 0, 99] },
  glass: { name: 'Glass', hue: 150, sat: 45, light: 78, mark: [150, 40, 62], belly: [150, 30, 92] },
};

// Whether a frog's markings and belly are shades of its own skin, rather than colours of their own.
const shadeOf = (f) => { const m = colours(f).mark; return Math.abs(m[0] - f.hue) < 1 && Math.abs(m[2] - f.light * 0.73) < 1.5; };
const tintOf = (f) => { const b = colours(f).belly; return b[2] === 90 && Math.abs(b[0] - (f.hue + 7)) < 1; };

// What a baby gets from its parents: a colour between theirs, a pattern, markings and
// belly from one or the other, one trait from a parent and one of its own.
export function inherit(sim, a, b) {
  const rng = sim.rng;
  // Somewhere between the two, but nearer one parent than the other: an even mix every
  // time would turn the whole town the same muddy colour within a few generations.
  const w = rng.chance(0.5) ? rng.range(0.05, 0.35) : rng.range(0.65, 0.95);
  const gap = ((((b.hue - a.hue) % 360) + 540) % 360) - 180;
  const hue = ((((a.hue + gap * w + rng.range(-10, 10)) % 360) + 360) % 360);
  const sat = clamp(a.sat + (b.sat - a.sat) * w + rng.range(-8, 8), 8, 95);
  const light = clamp(a.light + (b.light - a.light) * w + rng.range(-6, 6), 30, 92);
  const look = { hue, sat, light, pattern: rng.pick([a.pattern, b.pattern]), rare: null, mutant: false };
  const m = rng.pick([a, b]);
  look.mark = shadeOf(m) ? [hue, sat, light * 0.72] : [...colours(m).mark];
  const bl = rng.pick([a, b]);
  look.belly = tintOf(bl) ? [hue + 7, sat * 0.75, 90] : [...colours(bl).belly];
  const rareParent = a.rare || b.rare;
  if (rareParent && rng.chance(0.25)) look.rare = rareParent;
  else if (rng.chance(MUTATION)) {
    look.mutant = true;
    if (rng.chance(0.5)) {
      const c = newCoat(rng);
      Object.assign(look, { hue: c.hue, sat: c.sat, light: c.light, mark: c.mark, belly: c.belly });
    } else look.rare = rng.pick(Object.keys(RARE));
  }
  if (!look.rare && !look.mutant) keepColourful(sim, look, a.marsh || b.marsh);
  if (look.rare) {
    const r = RARE[look.rare];
    Object.assign(look, { hue: r.hue, sat: r.sat, light: r.light, mark: [...r.mark], belly: [...r.belly] });
  }
  const t1 = rng.pick([...a.traits, ...b.traits]);
  const t2 = rng.pick(Object.keys(TRAITS).filter((t) => t !== t1 && t !== OPPOSITE[t1]));
  return {
    ...look, traits: [t1, t2],
    size: clamp(((a.grownSize ?? a.size) + (b.grownSize ?? b.size)) / 2 + rng.range(-0.05, 0.05), 0.88, 1.14),
    pitch: clamp((a.pitch + b.pitch) / 2 + rng.range(-0.08, 0.08), 0.8, 1.3),
    gen: Math.max(a.gen || 1, b.gen || 1) + 1, marsh: a.marsh || b.marsh || undefined,
  };
}

// Keeps a town colourful. Left to itself, a small town's frogs would all look like cousins
// after a dozen generations. So a baby's colour leans a little towards the nearest named
// one, which stops it washing out; and the more frogs there are of its sort already, the
// likelier it is to take after some long-forgotten ancestor instead. It has a dice of its
// own, so it changes nothing but looks.
function keepColourful(sim, look, marsh) {
  const dice = makeRng((sim.seed * 7919 + sim.nextEgg * 104729 + 13) >>> 0 || 1);
  const shade = shadeOf(look), tint = tintOf(look);
  const near = nearestCoat(look, marsh);
  look.sat += (near.s - look.sat) * 0.3;
  look.light += (near.l - look.light) * 0.3;
  const folk = sim.here.filter((f) => !f.dead && f.stage !== 'tadpole');
  const like = (c) => folk.filter((f) => (f.sat < 26 || c.sat < 26 ? f.sat < 26 && c.sat < 26 : hueGap(f.hue, c.hue) < 24)).length / folk.length;
  if (folk.length >= 12 && dice() < clamp((like(look) - 0.16) * 2.2, 0, 0.75)) {
    const from = marsh ? [...COATS, ...MARSH_COATS] : COATS;
    let best = null, fewest = Infinity;
    for (let i = 0; i < 4; i++) {
      const c = from[Math.floor(dice() * from.length)], n = like({ hue: c.h, sat: c.s });
      if (n < fewest) { fewest = n; best = c; }
    }
    Object.assign(look, { hue: (best.h + dice() * 8 - 4 + 360) % 360, sat: best.s, light: best.l });
  }
  if (shade) look.mark = [look.hue, look.sat, look.light * 0.72];
  if (tint) look.belly = [look.hue + 7, look.sat * 0.75, 90];
}

export function freshName(sim) {
  const used = new Set(sim.here.filter((f) => !f.dead).map((f) => f.name));
  const free = NAMES.filter((n) => !used.has(n));
  if (free.length) return sim.rng.pick(free);
  return `${sim.rng.pick(NAMES)} ${sim.rng.pick(['Junior', 'the Second', 'the Younger', 'Minor'])}`;
}

// The nursery minder feeds the hungriest tadpole a fly. Returns false if none needed it.
export function feedTadpole(sim, b) {
  if (!b.brood || sim.town.flies <= 0) return false;
  let best = null;
  for (const egg of b.brood) if (isTadpole(sim, egg) && egg.fed < 0.7 && (!best || egg.fed < best.fed)) best = egg;
  if (!best) return false;
  sim.town.flies--;
  best.fed = Math.min(1, best.fed + FEED);
  best.hungry = 0;
  const r = rect(b);
  sim.emit('feed', { b: b.id, x: r.mx, y: r.my });
  return true;
}

function nurseryTick(sim, b, dt) {
  if (!b.brood || !b.brood.length) return;
  const now = today(sim.town);
  let starving = false;
  for (const egg of [...b.brood]) {
    const age = now - egg.laid;
    if (age < EGG_DAYS) continue;
    egg.fed = Math.max(0, egg.fed - dt / (TADPOLE_FOOD * DAY));
    if (egg.fed <= 0) {
      egg.hungry += dt;
      starving = true;
      if (egg.hungry > TADPOLE_STARVE * DAY) {
        b.brood.splice(b.brood.indexOf(egg), 1);
        record(sim, 'lost', egg.parents, 'A tadpole of {0} and {1} went hungry and did not make it.');
        for (const id of egg.parents) { const p = sim.frogs[id]; if (p && !p.dead) p.grief = Math.max(p.grief || 0, 0.6); }
        const r = rect(b);
        sim.emit('tadpoleLost', { b: b.id, parents: egg.parents, x: r.mx, y: r.my });
        continue;
      }
    }
    if (age >= HATCH_AT) hatch(sim, b, egg);
  }
  // A warning, now and then, while tadpoles go hungry.
  if ((b.warnT = (b.warnT || 0) - dt) <= 0 && (starving || b.brood.some((e) => isTadpole(sim, e) && e.fed < 0.2))) {
    b.warnT = DAY / 3;
    const r = rect(b);
    sim.emit('tadpolesHungry', { b: b.id, minder: b.workers.length > 0, x: r.mx, y: r.my });
  }
}

function hatch(sim, b, egg) {
  b.brood.splice(b.brood.indexOf(egg), 1);
  const rng = sim.rng, k = egg.kid, r = rect(b);
  const at = sim.clearSpot(r.mx + rng.range(-30, 30), r.y1 + 20);
  const f = sim.addFrog({
    id: sim.frogs.length, name: freshName(sim),
    hue: k.hue, sat: k.sat, light: k.light, pattern: k.pattern, mark: k.mark, belly: k.belly, rare: k.rare,
    size: k.size * 0.55, grownSize: k.size, pitch: k.pitch,
    x: at.x, y: at.y, dir: rng.range(-0.5, 0.5), t: 1.2, blink: 2, age: 0,
    traits: [...k.traits],
    food: 0.9, rest: 1, mood: 0.7, fun: 0.1, job: null, home: null, site: null, rough: false, skill: {},
    born: egg.laid, lifespan: rng.range(...LIFESPAN), parents: [...egg.parents], gen: k.gen,
  });
  f.stage = 'froglet';
  f.sqV += 3;
  f.joy = 2;
  f.tag = 3;
  for (const p of parentsOf(sim, f)) {
    p.kids.push(f.id);
    changeLiking(sim, f, p, 0.5);
  }
  const ids = [f.id, ...egg.parents];
  record(sim, 'birth', ids, `{0} hatched${k.rare ? `, a ${RARE[k.rare].name.toLowerCase()} frog,` : ''} to {1} and {2}.`);
  sim.emit('hatch', { id: f.id, parents: egg.parents, rare: k.rare, mutant: k.mutant, x: f.x, y: f.y });
}

// ---- death ----

// Only a frog standing about on the grass can die there; one indoors, swimming or in
// the air waits until it is somewhere it can lie down.
const canDieNow = (f) => f.state === 'idle' || f.state === 'act' || f.state === 'dizzy';

export function die(sim, f, cause) {
  if (f.carrying !== null) dropBody(sim, sim.frogs[f.carrying]);
  sim.quitJob(f);
  sim.leaveHome(f);
  f.site = null; f.nest = null; f.bedPad = -1; f.padNap = false;
  if (f.ward !== null) {
    const w = buildingById(sim.town, f.ward);
    if (w && w.patients) w.patients = w.patients.filter((id) => id !== f.id);
    f.ward = null;
  }
  f.ill = null; f.away = false; f.cold = false;
  f.dead = { day: sim.town.day, at: today(sim.town), cause, age: Math.floor(ageOf(sim, f)) };
  f.stage = 'dead';
  f.state = 'dead';
  f.act = null; f.errand = null; f.hop = null; f.target = null; f.path = null; f.invite = null;
  f.z = 0; f.sit = false; f.wave = 0; f.croakT = 0; f.joy = 0; f.grief = 0;
  f.carrier = null;
  f.limp = 0.5;
  f.sqV += 2.5;
  // It keels over sideways to the camera, so it plainly lies on its back.
  f.dir = f.dirGoal = sim.rng.chance(0.5) ? Math.PI / 2 : -Math.PI / 2;
  if (f.partner !== null) {
    const p = sim.frogs[f.partner];
    if (p && !p.dead && p.partner === f.id) { p.partner = null; p.widowed = f.id; }
  }
  mourn(sim, f);
  record(sim, 'death', [f.id], (DEATHS[cause] || DEATHS.old)(f));
  sim.emit('death', { id: f.id, x: f.x, y: f.y, cause });
}

// Partner, family and friends grieve, for days.
function mourn(sim, f) {
  const sad = (o, days) => {
    if (!o || o.dead || o === f) return;
    days *= has(o, 'romantic') ? 1.5 : 1;
    if (days > (o.grief || 0)) { o.grief = days; o.mourning = f.id; }
  };
  for (const o of sim.here) if (!o.dead && liking(sim, f, o) >= 0.4) sad(o, 1);
  for (const o of siblingsOf(sim, f)) sad(o, 1.5);
  for (const o of parentsOf(sim, f)) sad(o, 2);
  for (const o of kidsOf(sim, f)) sad(o, 2);
  if (f.partner !== null) sad(sim.frogs[f.partner], 3);
}

const LINES = {
  brave: 'Brave. Too brave.', timid: 'Hid well, mostly.', hardworker: 'Finally having a rest.', lazy: 'Resting, as ever.',
  romantic: 'Loved, and was loved back.', glutton: 'Never said no to a fly.', hardy: 'Tough as old bark.', sickly: 'Sniffled bravely.',
  clumsy: 'Tripped over the finish line.', cheerful: 'Smiled to the very end.', grumpy: 'Still not impressed.', brainy: 'Knew a great deal about mud.',
};
const ENDINGS = {
  hunger: ' Went hungry.', cold: ' Caught cold.', dry: ' Missed the rain.', lightning: ' Went out with a bang.', toss: ' Flew once too often.',
  sniffles: ' Atchoo.', tummy: ' It was the fly.', rot: ' Mind the water.', cough: ' Coughed its last.',
  trip: ' Went over the hedge.',
};
export function epitaph(f) {
  const t = f.traits[f.id % f.traits.length];
  const end = (f.dead && ENDINGS[f.dead.cause]) || '';
  return `Here lies ${f.name}. ${LINES[t] || ''}${end}`;
}

// ---- bodies and the graveyard ----

export const plotCount = (b) => KINDS[b.kind].plots || 0;
// The next free plot in a graveyard, or -1. When every plot is taken, the oldest grave makes
// way once it is a season old: that frog is remembered on the graveyard's stone instead.
export const GRAVE_DAYS = 5;
export function freePlot(b, sim) {
  const graves = b.graves || [];
  if (graves.length < plotCount(b)) return graves.length;
  let best = -1, first = Infinity;
  graves.forEach((id, i) => { const day = sim.frogs[id]?.grave?.day ?? 0; if (day < first) { first = day; best = i; } });
  return first <= sim.town.day - GRAVE_DAYS ? best : -1;
}
export function plotSpot(b, i) {
  const r = rect(b);
  return { x: r.x0 + 21 + (i % 4) * 36, y: r.y0 + 32 + Math.floor(i / 4) * 42 };
}

export function bury(sim, body, b) {
  const i = freePlot(b, sim);
  if (i < 0 || !body.dead || body.state === 'gone') return false;
  if (!b.graves) b.graves = [];
  const before = sim.frogs[b.graves[i]];
  if (before) { b.past = (b.past || 0) + 1; before.grave = { ...before.grave, past: true }; }
  b.graves[i] = body.id;
  const c = body.carrier !== null ? sim.frogs[body.carrier] : null;
  if (c && c.carrying === body.id) c.carrying = null;
  const p = plotSpot(b, i);
  Object.assign(body, { carrier: null, claim: null, state: 'gone', x: p.x, y: p.y, z: 0 });
  body.grave = { b: b.id, plot: i, day: sim.town.day, flowers: 0 };
  record(sim, 'grave', [body.id], '{0} was laid to rest in the graveyard.');
  sim.emit('buried', { id: body.id, b: b.id, x: p.x, y: p.y });
  return true;
}

// Lets go of a body that was being carried: it falls where it is, or washes up on the bank.
export function dropBody(sim, body) {
  if (!body) return;
  const c = body.carrier !== null ? sim.frogs[body.carrier] : null;
  if (c && c.carrying === body.id) c.carrying = null;
  body.carrier = null;
  body.claim = null;
  body.z = 0;
  ashore(sim, body);
}

// A body never stays in the water: it drifts to the nearest bank.
export function ashore(sim, f) {
  const p = pondAt(sim.world, f.x, f.y);
  if (p) {
    const e = pondEdge(p, pondAngle(p, f.x, f.y), 1.12);
    const at = sim.clearSpot(e.x, e.y);
    f.x = at.x; f.y = at.y;
  }
  sim.clampToMeadow(f);
}

const CARRY_STATES = new Set(['idle', 'hop', 'swim']);

// Each tick, for a frog that has died.
export function updateBody(sim, f, dt) {
  if (f.state === 'held') { sim.updateHeld(f, dt); return; }
  if (f.state === 'air') { sim.updateAir(f, dt); return; }
  if (f.state === 'gone') return;
  if (f.state === 'drop') sim.updateDrop(f, dt);
  if (f.carrier !== null) {
    const c = sim.frogs[f.carrier];
    if (!c || c.dead || c.carrying !== f.id || !CARRY_STATES.has(c.state)) dropBody(sim, f);
    else {
      // Held up over the undertaker's head, lying across its hands.
      f.x = c.x; f.y = c.y + 2;
      f.dir = c.dir + Math.PI / 2;
      f.z = Math.max(8, c.z + (c.state === 'swim' ? -28 : 0) + 30 * c.size);
    }
  }
  ragPose(f, dt);
}

// ---- the slow clock of a life ----

export function lifeMood(sim, f) {
  let w = 0;
  const p = f.partner !== null ? sim.frogs[f.partner] : null;
  if (p && !p.dead) w += 0.1;
  if (f.grief > 0) w -= 0.3 * Math.min(1, f.grief);
  if (f.nearBody) w -= 0.15;
  return w;
}

// Called every tick; the bookkeeping happens once a second.
export function updateLives(sim, dt) {
  sim.lifeT = (sim.lifeT || 0) + dt;
  if (sim.lifeT < 1) return;
  const step = sim.lifeT;
  sim.lifeT = 0;
  const bodies = sim.here.filter((f) => f.state === 'dead');
  for (const f of sim.here) {
    if (f.dead) continue;
    const stage = stageOf(sim, f);
    if (stage !== f.stage) {
      const was = f.stage;
      f.stage = stage;
      if (was === 'froglet' && stage === 'adult') {
        f.nest = null;
        record(sim, 'grown', [f.id], '{0} grew up.');
        sim.emit('grownup', { id: f.id, x: f.x, y: f.y });
      } else if (was === 'adult' && stage === 'elder') {
        sim.emit('elder', { id: f.id, x: f.x, y: f.y });
      }
    }
    // A growing froglet's body is rebuilt now and then at its new size.
    const want = sizeFor(sim, f);
    if (Math.abs(want - f.size) > f.size * 0.015 && f.state !== 'held' && f.state !== 'air' && f.state !== 'drop' && f.state !== 'hop') {
      f.size = want;
      f.rag = makeRag(f);
    }
    if (f.layT > 0) f.layT -= step;
    if (f.grief > 0) f.grief = Math.max(0, f.grief - step / DAY);
    if (f.food <= 0.001) {
      const before = f.starve;
      f.starve += step;
      if (before < DAY && f.starve >= DAY) sim.emit('starving', { id: f.id, x: f.x, y: f.y });
    } else if (f.food > 0.12) f.starve = Math.max(0, f.starve - step * 2); // scraps only hold it off
    f.nearBody = bodies.some((o) => Math.abs(o.x - f.x) < 160 && Math.abs(o.y - f.y) < 160);
    if (canDieNow(f)) {
      if (f.starve >= STARVE_DAYS * DAY) die(sim, f, 'hunger');
      else if (ageOf(sim, f) >= f.lifespan) die(sim, f, 'old');
    }
  }
  for (const b of sim.town.buildings) if (b.kind === 'nursery' && b.built) nurseryTick(sim, b, step);
  // Couples who live apart move in together as soon as there is room.
  for (const f of sim.here) {
    if (f.dead || f.partner === null || f.partner < f.id) continue;
    const p = sim.frogs[f.partner];
    if (p && (f.home === null || f.home !== p.home)) moveIn(sim, f, p);
  }
}

// A wandering frog turns up at the edge of a happy town with a free bed.
export function maybeNewcomer(sim) {
  const rng = sim.rng;
  const living = sim.here.filter((f) => !f.dead);
  if (!living.length) return null;
  const adults = living.filter(grown).length;
  const mood = living.reduce((s, f) => s + f.mood, 0) / living.length;
  if (bedCount(sim.town) - adults < 1 || mood < 0.55 || tooCrowded(sim)) return null;
  // Newcomers come mostly in spring, and never in winter.
  if (!sim.luck.chance(season(sim.town).arrive)) return null;
  const f = wanderer(sim, undefined, { marsh: fromMarsh(sim) });
  record(sim, 'arrive', [f.id], f.marsh ? '{0} waded in out of the marsh.' : '{0} wandered into town.');
  sim.emit('newcomer', { id: f.id, x: f.x, y: f.y });
  // Now and then a stranger brings the hopping cough with it (never in the first days).
  if (sim.town.day > 8) catchIll(sim, f, 'cough', 0.12);
  return f;
}

// Marsh frogs also come for a bed of their own: a house in the marsh with room in it draws
// one in, the first of them the very next morning. (Only drawn for once the marsh is open.)
export function marshNewcomer(sim) {
  if (!sim.world.open.includes('marsh') || isWinter(sim.town)) return null;
  const room = sim.town.buildings.some((b) => b.built && bedsOf(b) > b.residents.length && areaAt(rect(b).mx) === 'marsh');
  if (!room) return null;
  const first = !sim.frogs.some((f) => f.marsh);
  if (!first && !sim.luck.chance(0.3)) return null;
  const f = wanderer(sim, undefined, { marsh: true });
  record(sim, 'arrive', [f.id], '{0} waded in out of the marsh.');
  sim.emit('newcomer', { id: f.id, x: f.x, y: f.y });
  return f;
}

// A grown frog from somewhere else, arriving at the bottom of the meadow.
// `marsh` makes it one of the marsh frogs, in colours of their own; `at` says where it turns up.
export function wanderer(sim, x, { marsh = false, at: from = null } = {}) {
  const rng = sim.rng;
  const { coat, ...look } = newCoat(rng, [], marsh ? MARSH_COATS : COATS);
  const b = sim.world.bounds;
  const at = from ? sim.clearSpot(from.x + 20, from.y + 26) : marsh ? sim.clearSpot(b.minX + 20, rng.range(b.minY + 200, b.maxY - 200)) : sim.clearSpot(x ?? rng.range(b.minX + 60, b.maxX - 60), b.maxY - 30);
  const size = rng.range(0.92, 1.1);
  const f = sim.addFrog({
    id: sim.frogs.length, name: freshName(sim), ...look, size, grownSize: size, pitch: rng.range(0.82, 1.25),
    x: at.x, y: at.y, dir: Math.PI, t: 1, blink: 2, age: 0, traits: pickTraits(sim.traitRng),
    food: 0.6, rest: 0.8, mood: 0.65, fun: 0, job: null, home: null, site: null, rough: false, skill: {},
    born: sim.town.day - rng.int(12, 22), lifespan: rng.range(...LIFESPAN), gen: 1, marsh,
  });
  f.stage = stageOf(sim, f);
  f.tag = 4;
  return f;
}
