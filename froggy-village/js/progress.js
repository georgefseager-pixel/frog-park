// The town's shape over a long game: growing from a camp into a town, the milestones
// it passes, the frog book of every colour it has seen, and falling quiet and being
// founded again if every grown frog is lost. Nothing here draws or touches the page.
import { KINDS, SIZES, nextSize, unlocked, rect, dayFrac } from './town.js';
import { canPay, shortOf, pay, sizeCost } from './town.js';
import { deedsFor, deedTick, deedEvent } from './works.js';
import { COATS, MARSH_COATS, PATTERNS } from './coats.js';
import { grown, record, RARE, wanderer, pairUp } from './lives.js';

// The milestones, in about the order a town meets them.
export const MILESTONES = [
  { id: 'home', name: 'A roof overhead', about: 'Build a mushroom house.' },
  { id: 'farm', name: 'Bugs for supper', about: 'Give a frog a job at a bug farm.' },
  { id: 'couple', name: 'Love is in the air', about: 'See two frogs fall in love.' },
  { id: 'eggs', name: 'Frogspawn', about: 'A couple lays eggs in the nursery pond.' },
  { id: 'hatch', name: 'Hop out', about: 'A tadpole grows legs and hops out as a froglet.' },
  { id: 'hamlet', name: 'A proper hamlet', about: 'Grow the camp into a hamlet.' },
  { id: 'grownup', name: 'All grown up', about: 'A frog born in the town grows up.' },
  { id: 'rabbit', name: 'Rabbit beaten', about: 'Beat a rabbit in a raid.' },
  { id: 'raid', name: 'Not one lost', about: 'Come through a rabbit raid without losing a frog.' },
  { id: 'winter', name: 'Spring again', about: 'Bring the town through its first winter.' },
  { id: 'village', name: 'A village', about: 'Grow the hamlet into a village.' },
  { id: 'gens', name: 'Three generations', about: 'A frog, its parent and its grandparent all alive at once.' },
  { id: 'rare', name: 'Something special', about: 'A rare frog hatches: golden, albino or glass.' },
  { id: 'colours', name: 'A rainbow of frogs', about: 'Fill 20 colours in the frog book.' },
  { id: 'old', name: 'A long life', about: 'A frog lives to a ripe old age.' },
  { id: 'town', name: 'A town at last', about: 'Grow the village into a town.' },
  { id: 'golden', name: 'Pure gold', about: 'Raise a golden frog.' },
  { id: 'fifty', name: 'Fifty frogs', about: 'Fifty frogs have called the town home.' },
  { id: 'pretty', name: 'Pretty as a picture', about: 'Have five decorations in the town.' },
  { id: 'explorer', name: 'Over the hedge', about: 'A frog comes home from exploring the valley.' },
  { id: 'marsh', name: 'Into the marsh', about: 'Clear the way into Reed Marsh.' },
  { id: 'hill', name: 'On the hill', about: 'Clear the way onto Pebble Hill.' },
  { id: 'made', name: 'Made by hand', about: 'Make rope, a pie, a brick or a tonic.' },
  { id: 'feast', name: 'Pies for everyone', about: 'Hold a feast.' },
  { id: 'finest', name: 'Nothing but the best', about: 'Bring a building to level three.' },
  { id: 'market town', name: 'Market day', about: 'Become a market town.' },
  { id: 'taught', name: 'Top of the class', about: 'A froglet finishes school.' },
  { id: 'borough', name: 'A proud borough', about: 'Become a borough.' },
  { id: 'windmill', name: 'Wind in the sails', about: 'Finish the windmill.' },
  { id: 'city', name: 'City lights', about: 'Become a city.' },
  { id: 'dive', name: 'Belly flop', about: 'A frog leaps from the diving board.' },
  { id: 'lighthouse', name: 'A light in the dark', about: 'Finish the lighthouse.' },
  { id: 'capital', name: 'Capital of the valley', about: 'Become the capital.' },
  { id: 'fountain', name: 'The great frog', about: 'Finish the giant frog fountain.' },
  { id: 'crowd', name: 'Standing room only', about: 'Seventy-five frogs live in the town at once.' },
];
const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const REFOUND_DAYS = 2; // how long a quiet town waits for new frogs

export function newProgress() {
  return { milestones: {}, book: { coats: {}, patterns: {}, rare: {} }, foundings: 1, collapsed: null, quiet: true, t: 0, deeds: {}, count: {} };
}

export function saveProgress(sim) {
  const P = sim.progress;
  return {
    milestones: { ...P.milestones },
    book: { coats: { ...P.book.coats }, patterns: { ...P.book.patterns }, rare: { ...P.book.rare } },
    foundings: P.foundings, collapsed: P.collapsed && { ...P.collapsed },
    ...(Object.keys(P.deeds).length ? { deeds: { ...P.deeds } } : {}), ...(Object.keys(P.count).length ? { count: { ...P.count } } : {}), ...(P.seen ? { seen: [...P.seen] } : {}),
  };
}

export function restoreProgress(sim, data) {
  sim.progress = newProgress();
  if (data) {
    const P = sim.progress, B = data.book || {};
    P.milestones = { ...data.milestones };
    P.book = { coats: { ...B.coats }, patterns: { ...B.patterns }, rare: { ...B.rare } };
    P.foundings = data.foundings || 1;
    P.deeds = { ...data.deeds };
    P.count = { ...data.count };
    if (Array.isArray(data.seen)) P.seen = data.seen.filter((k) => KINDS[k]);
    P.collapsed = data.collapsed ? { ...data.collapsed } : null;
  }
  // A town saved before towns had sizes is as big as its frogs make it.
  if (sim.town.size === undefined || sim.town.size === null) {
    const n = living(sim).length;
    sim.town.size = Math.max(0, SIZES.findLastIndex((z) => !z.deeds && z.frogs <= n));
  }
  // The first look round after loading fills in anything already done, without fuss.
  sim.progress.quiet = true;
}

export const living = (sim) => sim.here.filter((f) => !f.dead && f.state !== 'gone' && !f.away);

// ---- growing the town ----

// Why the town cannot grow yet, or '' if it can.
export function growBlock(sim) {
  const next = nextSize(sim.town);
  if (!next) return 'The town is as big as it gets';
  const n = living(sim).length;
  if (n < next.frogs) return `Needs ${next.frogs} frogs (the town has ${n})`;
  const left = deedsFor(sim, next).filter((d) => !d.done).length;
  if (left) return `${left} ${left === 1 ? 'deed' : 'deeds'} still to do`;
  return canPay(sim.town, sizeCost(next)) ? '' : shortOf(sim.town, sizeCost(next));
}

export function growTown(sim) {
  if (growBlock(sim)) return false;
  const town = sim.town;
  const was = SIZES[town.size].name;
  const next = nextSize(town);
  pay(town, sizeCost(next));
  town.size++;
  record(sim, 'grow', [], `The ${was.toLowerCase()} grew into a ${next.name.toLowerCase()}.`);
  const stump = town.buildings.find((b) => b.kind === 'stump');
  const c = stump ? rect(stump) : { mx: 500, my: 400 };
  sim.emit('grew', { size: town.size, name: next.name, unlocks: next.unlocks.filter((k) => KINDS[k]), x: c.mx, y: c.my });
  hit(sim, next.name.toLowerCase());
  return true;
}

export { enlargeBlock, enlarge } from './goods.js';

// Decorations cheer up the frogs near them: one a little, two or three a bit more,
// and a really pretty corner (four or more) a touch more still. A statue counts twice.
// Also says which decorations' own touches reach the frog (see `near` in town.js).
export function decoNear(sim, f) {
  let n = 0;
  const near = { mood: 0 };
  for (const b of sim.town.buildings) {
    const k = KINDS[b.kind];
    if (!b.built || !k.deco) continue;
    const c = rect(b);
    const d = Math.hypot(c.mx - f.x, c.my - f.y);
    if (d < (k.reach || 160)) n += k.weight || 1;
    if (k.near && d < k.near) near[b.kind] = b.id;
  }
  // (A few pickets make one decoration.)
  n = Math.floor(n + 0.01);
  near.mood = n === 0 ? 0 : n === 1 ? 0.08 : n < 4 ? 0.12 : 0.15;
  return near;
}
export const decoMood = (sim, f) => decoNear(sim, f).mood;
export const decorations = (town) => town.buildings.filter((b) => b.built && KINDS[b.kind].deco && !KINDS[b.kind].row).length;

// ---- the frog book ----

const gap = (a, b) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return Math.min(d, 360 - d); };
// The named colour nearest a frog's skin.
export function coatName(f) {
  let best = COATS[0], bestD = Infinity;
  for (const c of f.marsh ? [...MARSH_COATS, ...COATS] : COATS) {
    const d = (gap(c.h, f.hue) / 2) ** 2 * (Math.min(c.s, f.sat) / 60) + (c.s - f.sat) ** 2 * 0.15 + (c.l - f.light) ** 2;
    if (d < bestD) { best = c; bestD = d; }
  }
  return best.name;
}

function note(sim, f) {
  const B = sim.progress.book, day = sim.town.day;
  const fresh = [];
  if (f.rare) {
    if (!B.rare[f.rare]) { B.rare[f.rare] = day; fresh.push(RARE[f.rare].name); }
  } else {
    const c = coatName(f);
    if (!B.coats[c]) { B.coats[c] = day; fresh.push(c); }
  }
  if (PATTERNS.includes(f.pattern) && !B.patterns[f.pattern]) { B.patterns[f.pattern] = day; fresh.push(f.pattern); }
  if (fresh.length && !sim.progress.quiet) sim.emit('book', { id: f.id, what: fresh });
}

export const bookCount = (sim) => {
  const B = sim.progress.book;
  const marsh = MARSH_COATS.filter((c) => B.coats[c.name]).length;
  return { marsh, coats: Object.keys(B.coats).length - marsh, patterns: Object.keys(B.patterns).length, rare: Object.keys(B.rare).length };
};
export const BOOK_SIZE = { coats: COATS.length, patterns: PATTERNS.length, rare: Object.keys(RARE).length };

// ---- milestones ----

function hit(sim, id) {
  const P = sim.progress;
  if (P.milestones[id]) return;
  P.milestones[id] = sim.town.day;
  const m = MILESTONES.find((x) => x.id === id);
  if (m && !P.quiet) {
    record(sim, 'milestone', [], `Milestone: ${m.name}.`);
    sim.emit('milestone', { id, name: m.name, about: m.about });
  }
}

// What happens in the town that counts towards a milestone.
export function progressEvent(sim, type, e) {
  if (!sim.progress) return;
  deedEvent(sim, type, e);
  if (type === 'built' && e.kind === 'house') hit(sim, 'home');
  else if (type === 'couple') hit(sim, 'couple');
  else if (type === 'eggs') hit(sim, 'eggs');
  else if (type === 'hatch') {
    hit(sim, 'hatch');
    if (e.rare) hit(sim, 'rare');
  } else if (type === 'grownup') {
    hit(sim, 'grownup');
    const f = sim.frogs[e.id];
    if (f && f.rare === 'golden') hit(sim, 'golden');
  } else if (type === 'rabbitDead') hit(sim, 'rabbit');
  else if (type === 'raidOver' && !e.scout && e.lost === 0) hit(sim, 'raid');
  else if (type === 'death' && e.cause === 'old') hit(sim, 'old');
  else if (type === 'explored') hit(sim, 'explorer');
  else if (type === 'opened') hit(sim, e.area);
  else if (type === 'taught') hit(sim, 'taught');
  else if (type === 'feast') hit(sim, 'feast');
  else if (type === 'dive') hit(sim, 'dive');
  else if (type === 'enlarged' && e.level === 3) hit(sim, 'finest');
  if (type === 'built' && KINDS[e.kind].great) hit(sim, e.kind);
  if (type === 'produce' && KINDS.store.holds[e.what]) hit(sim, 'made');
}

function checks(sim) {
  deedTick(sim);
  const town = sim.town;
  const alive = living(sim);
  if (town.buildings.some((b) => b.built && b.kind === 'farm' && b.workers.length)) hit(sim, 'farm');
  if (town.buildings.some((b) => b.built && b.kind === 'house')) hit(sim, 'home');
  for (let i = 1; i <= town.size; i++) hit(sim, SIZES[i].name.toLowerCase());
  if (town.day >= 21 && alive.length) hit(sim, 'winter');
  if (sim.frogs.length >= 50) hit(sim, 'fifty');
  if (alive.length >= 75) hit(sim, 'crowd');
  if (decorations(town) >= 5) hit(sim, 'pretty');
  if (bookCount(sim).coats >= 20) hit(sim, 'colours');
  if (alive.some((f) => f.rare === 'golden' && grown(f))) hit(sim, 'golden');
  const here = (id) => { const o = sim.frogs[id]; return o && !o.dead && o.state !== 'gone'; };
  if (alive.some((f) => (f.parents || []).some((p) => here(p) && (sim.frogs[p].parents || []).some(here)))) hit(sim, 'gens');
}

// ---- falling quiet, and starting again ----

function collapse(sim) {
  const P = sim.progress, town = sim.town;
  P.collapsed = { day: town.day };
  // The rabbits lose interest in an empty town.
  sim.raids.off = true;
  sim.raid = null;
  sim.rabbits = sim.rabbits.filter((r) => r.state === 'dead');
  // The buildings fall into ruin, all but the stump and the graveyard.
  for (const b of town.buildings) {
    if (b.kind === 'stump' || b.kind === 'graveyard' || KINDS[b.kind].great || !b.built && !b.ruin) continue;
    b.built = false;
    b.ruin = true;
    b.progress = Math.min(b.progress, KINDS[b.kind].fence ? 0.3 : 0.45);
    b.workers = [];
    b.residents = [];
  }
  for (const f of sim.here) {
    if (f.dead) continue;
    f.job = null; f.home = null; f.site = null;
    if (f.state === 'inside') sim.comeOut(f, null);
  }
  sim.refreshBoxes();
  record(sim, 'quiet', [], 'The last grown frog is gone, and the town has fallen quiet.');
  sim.emit('collapse', { day: town.day });
}

function refound(sim) {
  const P = sim.progress, town = sim.town;
  const a = wanderer(sim, 440), b = wanderer(sim, 560);
  for (const f of [a, b]) { f.mood = 0.75; f.food = 0.8; }
  pairUp(sim, a, b);
  // They take in any froglets they find.
  const young = sim.here.filter((f) => !f.dead && f.state !== 'gone' && !grown(f));
  for (const f of young) {
    f.parents = [a.id, b.id];
    a.kids = [...(a.kids || []), f.id];
    b.kids = [...(b.kids || []), f.id];
  }
  P.foundings++;
  P.collapsed = null;
  town.reeds = Math.max(town.reeds, 20);
  town.flies = Math.max(town.flies, 10);
  sim.raids.off = false;
  sim.raids.next = Math.max(sim.raids.next, town.day + 8);
  const nth = ORDINAL[P.foundings - 1] || `${P.foundings}th`;
  record(sim, 'found', [a.id, b.id, ...young.map((f) => f.id)],
    `{0} and {1} came over the hill and founded the town for the ${nth} time${young.length ? `, and took in ${young.map((_, i) => `{${i + 2}}`).join(', ').replace(/, ([^,]*)$/, ' and $1')}` : ''}.`);
  sim.emit('refound', { a: a.id, b: b.id, young: young.map((f) => f.id), n: P.foundings, x: (a.x + b.x) / 2, y: a.y });
}

// Once a second: the frog book, the milestones, and whether the town has fallen quiet.
export function progressTick(sim, dt) {
  const P = sim.progress;
  if ((P.t -= dt) > 0) return;
  P.t = 1;
  for (const f of sim.here) if (!f.dead && f.state !== 'gone') note(sim, f);
  checks(sim);
  if (!P.collapsed && sim.frogs.length && !sim.valley.trips.length && !sim.here.some((f) => !f.dead && f.state !== 'gone' && !f.away && grown(f))) collapse(sim);
  else if (P.collapsed && sim.town.day >= P.collapsed.day + REFOUND_DAYS && dayFrac(sim.town) > 0.05 && dayFrac(sim.town) < 0.5) refound(sim);
  P.quiet = false;
}
