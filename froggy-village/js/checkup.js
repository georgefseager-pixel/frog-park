// How the town is doing as it grows: what it needs for the number of frogs it has.
// The stump's card shows the list, and the hints at the bottom of the screen draw on it.
// Nothing here draws or touches the page.
import { KINDS, unlocked, bedCount, capacity, jobsOf, mealsIn, tierOf, wardOf, speedOf, upgradeCost, levelUnlock } from './town.js';
import { grown, freePlot } from './lives.js';
import { seasonOf, daysToWinter } from './seasons.js';
import { winterNeed, daysToSpring } from './stores.js';
import { isMurky, pondName } from './water.js';

// How many frogs one of each can look after.
export const FROGS_PER = { farm: 7, clinic: 20, guard: 12, hut: 25 };

const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Each is { id, name, ok, text }: text says how things stand, or what to do about it.
export function checkup(sim) {
  const town = sim.town;
  const frogs = sim.here.filter((f) => !f.dead && !f.away), n = frogs.length;
  const count = (kind) => town.buildings.filter((b) => b.kind === kind).length;
  const staff = (kind) => town.buildings.reduce((s, b) => s + (b.kind === kind && b.built ? b.workers.length : 0), 0);
  const out = [];
  const add = (id, name, ok, text) => out.push({ id, name, ok, text });
  // Enough of a building, and enough hands in it.
  // An improved building does the work of more than one, so it counts for more.
  const provide = (id, name, kind, want, good, why) => {
    const jobs = KINDS[kind].jobs, all = town.buildings.filter((b) => b.kind === kind);
    const worth = (b) => (KINDS[kind].ward ? wardOf(b) / KINDS[kind].ward : speedOf(b)); // for each place filled, against a plain one
    const have = all.reduce((s, b) => s + (worth(b) * jobsOf(b)) / jobs, 0);
    const got = all.reduce((s, b) => s + (b.built ? (worth(b) * b.workers.length) / jobs : 0), 0);
    const called = KINDS[kind].name.toLowerCase(), worker = KINDS[kind].job.toLowerCase();
    if (have < want - 0.01) add(id, name, false, `${why} Build ${all.length ? `another ${called}${all.some((b) => upgradeCost(b) && unlocked(town, levelUnlock(tierOf(b) + 1))) ? ' or improve one' : ''} (you have ${all.length} for ${n} frogs)` : `a ${called}`}.`);
    else if (got < want - 0.01) {
      const more = Math.max(1, Math.ceil(((want - got) * jobs * all.length) / all.reduce((s, b) => s + worth(b), 0) - 0.01));
      add(id, name, false, `${some(more, `more ${worker}`)} needed: drop ${more === 1 ? 'a frog' : 'frogs'} on the ${called}.`);
    } else add(id, name, true, good);
  };

  const adults = frogs.filter(grown).length, beds = bedCount(town);
  add('beds', 'Beds', beds >= adults, beds >= adults ? `${some(beds, 'bed')} for ${some(adults, 'grown frog')}.` : `${some(adults - beds, 'frog has', 'frogs have')} no bed. Build houses.`);

  if (seasonOf(town.day) !== 'winter') provide('food', 'Food', 'farm', Math.max(1, Math.ceil(n / FROGS_PER.farm)), 'Enough bug farms for everyone.', 'More mouths than the farms can feed.');

  // Nothing flies in winter: a frog eats four or five flies before spring, and rabbits help
  // themselves. First there must be room for them all, and then the flies themselves.
  if (town.day > 6) {
    // (Pies in store count too: they keep through the winter.)
    const store = mealsIn(town), room = capacity(town, 'flies') + store - town.flies, want = Math.ceil(n * 5.5), away = daysToWinter(town.day);
    const need = winterNeed(n, away ? undefined : daysToSpring(town)), have = `${some(town.flies, 'fly', 'flies')}${town.pies ? ` and ${some(town.pies, 'pie')}` : ''} for ${some(n, 'frog')}`;
    const small = unlocked(town, 'bighouse') && town.buildings.some((b) => b.kind === 'larder' && b.built && tierOf(b) < (unlocked(town, 'finest') ? 3 : 2));
    if (!away) add('stores', 'Winter stores', store >= need, store >= need ? `${have}, which should last till spring.` : `Only ${have}, who need about ${need} to reach spring. Everyone is eating less to make them last.`);
    else if (room < want) add('stores', 'Winter stores', false, `Room for ${room} flies, but ${n} frogs need about ${want} to see out a winter. ${small ? 'Make a larder bigger' : 'Build another larder'}.`);
    else if (away <= 3 && store < need) add('stores', 'Winter stores', false, `Winter is near, with only ${have}. They need about ${need}: put every spare frog on the bug farms, and guard the larders.`);
    else add('stores', 'Winter stores', true, `Room for ${room} flies, and ${town.flies} in store.`);
  }

  if (unlocked(town, 'hut')) {
    const bad = sim.world.ponds.find((p) => isMurky(town, p.id));
    // Once a pond has turned, it takes one more keeper than usual to win it back.
    const want = Math.floor((n + 5) / FROGS_PER.hut) + (bad ? 1 : 0);
    const why = bad ? `${pondName(bad.id)} is murky and can give frogs pond rot.` : 'So many frogs dirty the ponds.';
    if (want) provide('water', 'Water', 'hut', want, bad ? `${pondName(bad.id)} is murky, but the keepers are on it.` : 'The keepers have the ponds in hand.', why);
    else add('water', 'Water', true, 'The ponds are clear.');
  }

  if (unlocked(town, 'clinic') && n >= 9) {
    provide('care', 'Care', 'clinic', Math.max(1, Math.ceil(n / FROGS_PER.clinic)), 'Enough nurses, if illness comes.', 'Too few beds for the sick if illness spreads.');
    const care = out[out.length - 1];
    if (care.ok && !staff('herbs') && town.herbs < 4 && seasonOf(town.day) !== 'winter') { care.ok = false; care.text = 'The nurses are short of herbs. Put a frog to work in a herb garden.'; }
  }

  // The dead left lying spread pond rot to everyone near them.
  const lying = sim.here.filter((f) => f.state === 'dead').length;
  if (town.day > 3 && (lying || count('graveyard'))) {
    const yards = town.buildings.filter((b) => b.kind === 'graveyard' && b.built);
    const room = yards.some((b) => freePlot(b, sim) >= 0);
    const why = lying ? `${some(lying, 'body lies', 'bodies lie')} unburied, and can spread pond rot.` : '';
    if (!lying || (room && staff('graveyard') && lying < 3)) add('graves', 'Graves', true, 'The dead are laid to rest.');
    else if (!yards.length) add('graves', 'Graves', false, `${why} Build a graveyard.`);
    else if (!room) add('graves', 'Graves', false, `${why} The graveyard is full: build another.`);
    else add('graves', 'Graves', false, `${why} ${staff('graveyard') ? 'The undertaker cannot keep up: carry some to the graveyard yourself.' : 'Drop a frog on the graveyard to be the undertaker.'}`);
  }

  if (unlocked(town, 'guard') && town.day >= 8) provide('guards', 'Guards', 'guard', Math.max(1, Math.ceil(n / FROGS_PER.guard)), 'Enough guards for a raid.', 'Bigger towns draw more rabbits.');

  // Old frogs with too few young ones coming up behind them: the town will shrink.
  if (n >= 10) {
    const old = frogs.filter((f) => f.stage === 'elder').length;
    const young = frogs.filter((f) => !grown(f)).length + town.buildings.reduce((s, b) => s + (b.brood ? b.brood.length : 0), 0);
    const fresh = frogs.filter((f) => f.stage === 'adult' && sim.town.day - f.born < 15).length;
    const ok = old <= young + fresh;
    add('young', 'Young', ok, ok ? 'Plenty of young frogs growing up.' : `${some(old, 'frog is', 'frogs are')} getting old, with few young to follow. Couples need free beds, a good mood and room in a nursery pond.`);
  }
  return out;
}
