// Step 6: the town's shape over a long game. Growing from a camp, unlocks, bigger houses,
// milestones, the frog book, and falling quiet and being founded again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY, KINDS, SIZES, addBuilding, canPlace, unlocked, bedsOf, bedCount, capacity, dayFrac } from '../js/town.js';
import { growBlock, living, bookCount, MILESTONES } from '../js/progress.js';
import { die, grown, wanderer, HATCH_AT } from '../js/lives.js';
import { makeNovice } from './novice.js';

const DT = 1 / 60;
const run = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.update(DT); };
const built = (sim, kind, cx, cy) => { const b = addBuilding(sim.town, kind, cx, cy, true); sim.refreshBoxes(); return b; };
const events = (sim, type) => sim.drainEvents().filter((e) => e.type === type);

test('the camp grows into a hamlet once it has the frogs and the reeds, and new buildings open up', () => {
  const sim = new Sim(31);
  run(sim, 2);
  assert.equal(sim.town.size, 0);
  assert.ok(!unlocked(sim.town, 'well'));
  assert.ok(unlocked(sim.town, 'house') && unlocked(sim.town, 'graveyard'));
  // Locked buildings cannot be placed, and say what they are waiting for.
  const check = canPlace(sim.town, sim.world, 'well', 3, 3);
  assert.equal(check.ok, false);
  assert.match(check.why, /hamlet/);

  sim.town.reeds = 40;
  assert.match(growBlock(sim), /Needs 8 frogs/);
  assert.equal(sim.growTown(), false);
  while (living(sim).length < SIZES[1].frogs) wanderer(sim, 500);
  const before = capacity(sim.town, 'reeds');
  sim.drainEvents();
  assert.equal(growBlock(sim), '');
  assert.equal(sim.growTown(), true);
  assert.equal(sim.town.size, 1);
  assert.equal(sim.town.reeds, 40 - SIZES[1].cost);
  assert.ok(capacity(sim.town, 'reeds') > before, 'a bigger town stores more');
  const grew = events(sim, 'grew');
  assert.equal(grew.length, 1);
  assert.ok(grew[0].unlocks.includes('well'));
  assert.ok(unlocked(sim.town, 'well') && unlocked(sim.town, 'guard'));
  assert.ok(sim.chronicle.some((c) => c.kind === 'grow'));
  // Every buildable kind opens up at some size, or comes with one of the valley's other areas.
  for (const k of Object.keys(KINDS).filter((k) => k !== 'stump' && !KINDS[k].from)) assert.ok(SIZES.some((z) => z.unlocks.includes(k)), `${k} never unlocks`);
});

test('a village can make a house big enough for four', () => {
  const sim = new Sim(32);
  run(sim, 1);
  const house = built(sim, 'house', 3, 3);
  sim.town.reeds = 30;
  assert.equal(sim.enlarge(house.id), false, 'not before the town is a village');
  sim.town.size = 2;
  const beds = bedCount(sim.town);
  assert.equal(sim.enlarge(house.id), true);
  assert.equal(bedsOf(house), 4);
  assert.equal(bedCount(sim.town), beds + 2);
  assert.equal(sim.enlarge(house.id), false, 'only once');
  // It stays big after a save.
  const copy = new Sim(32, JSON.parse(JSON.stringify(sim.save())));
  assert.equal(copy.town.size, 2);
  assert.equal(bedsOf(copy.town.buildings.find((b) => b.id === house.id)), 4);
});

test('milestones and the frog book fill in as the town lives, and are kept in the save', () => {
  const sim = new Sim(33);
  run(sim, 3);
  const n = bookCount(sim);
  assert.ok(n.coats >= 3, `only ${n.coats} colours in the book`);
  assert.ok(n.patterns >= 1);
  // The founders do not each announce themselves.
  assert.equal(events(sim, 'book').length, 0);
  // A newcomer of a colour not seen before is.
  const f = wanderer(sim, 500);
  Object.assign(f, { hue: 205, sat: 70, light: 58, rare: null, pattern: 'spots' });
  delete sim.progress.book.coats.Sky;
  run(sim, 1.5);
  assert.ok(events(sim, 'book').length >= 1 || sim.progress.book.coats.Sky, 'a new colour goes in the book');

  built(sim, 'house', 3, 3);
  sim.emit('built', { kind: 'house', id: 99, x: 0, y: 0 });
  assert.ok(sim.progress.milestones.home);
  assert.ok(sim.chronicle.some((c) => c.kind === 'milestone'));
  assert.ok(MILESTONES.length >= 15);

  const copy = new Sim(33, JSON.parse(JSON.stringify(sim.save())));
  assert.deepEqual(copy.progress.milestones, sim.progress.milestones);
  assert.deepEqual(copy.progress.book, sim.progress.book);
  // Restoring does not shout about everything again.
  run(copy, 2);
  assert.equal(events(copy, 'milestone').length, 0);
});

test('a town that loses every grown frog falls quiet, and a wandering pair founds it again', () => {
  const sim = new Sim(34);
  run(sim, 2);
  sim.town.reeds = 30;
  const farm = built(sim, 'farm', 3, 3);
  const house = built(sim, 'house', 7, 3);
  // A froglet left behind.
  const young = wanderer(sim, 500);
  young.stage = 'froglet'; young.born = sim.town.day - HATCH_AT;
  assert.ok(!grown(young));
  sim.drainEvents();
  for (const f of sim.frogs) if (grown(f) && !f.dead) die(sim, f, 'hunger');
  run(sim, 1.5);
  assert.equal(events(sim, 'collapse').length, 1);
  assert.ok(sim.progress.collapsed);
  assert.ok(farm.ruin && !farm.built && house.ruin && !house.built, 'the buildings fall into ruin');
  assert.ok(sim.town.buildings.find((b) => b.kind === 'stump').built, 'the stump stands');
  assert.ok(sim.chronicle.some((c) => c.kind === 'quiet'));
  assert.equal(sim.raids.off, true);

  // A couple of days later, in the morning, two frogs come over the hill.
  const quietDay = sim.progress.collapsed.day;
  let found = null;
  for (let i = 0; i < 4 * DAY && !found; i++) {
    run(sim, 1);
    found = events(sim, 'refound')[0] || null;
    if (young.dead) break;
  }
  assert.ok(found, 'nobody came');
  assert.ok(sim.town.day >= quietDay + 2, `back on day ${sim.town.day}, quiet since ${quietDay}`);
  assert.equal(sim.progress.foundings, 2);
  assert.equal(sim.progress.collapsed, null);
  const [a, b] = [sim.frogs[found.a], sim.frogs[found.b]];
  assert.equal(a.partner, b.id);
  if (!young.dead) assert.deepEqual(young.parents, [a.id, b.id], 'they adopt the froglet');
  assert.ok(sim.chronicle.some((c) => c.kind === 'found' && /second time/.test(c.text)));
  assert.equal(sim.raids.off, false);
  assert.ok(sim.raids.next >= sim.town.day + 7);
  assert.ok(dayFrac(sim.town) < 0.55);
  // Ruins are quicker to put back up than building from nothing.
  assert.ok(farm.progress > 0.3);
});

// The balance pass by machine: a player who knows nothing and only does what the hint line
// says should get through the first hour (fifteen game days) without losing the town.
test('a new player who only follows the hints keeps the town going for an hour, and grows it', () => {
  for (const seed of [1, 3, 5]) {
    const sim = new Sim(seed);
    const bot = makeNovice();
    const lost = [];
    while (sim.town.day <= 15) {
      run(sim, 1);
      bot.step(sim);
      for (const e of sim.drainEvents()) if (e.type === 'death' || e.type === 'left') lost.push(e.cause || 'left');
    }
    assert.ok(!sim.progress.collapsed, `seed ${seed}: the town fell quiet`);
    assert.ok(lost.length <= 1, `seed ${seed}: lost ${lost}`);
    assert.ok(!lost.includes('hunger'), `seed ${seed}: a frog starved`);
    assert.ok(sim.town.size >= 1, `seed ${seed}: still a camp after an hour`);
    assert.ok(living(sim).length >= 8, `seed ${seed}: only ${living(sim).length} frogs`);
    for (const id of ['home', 'farm', 'couple', 'eggs', 'hatch', 'hamlet']) assert.ok(sim.progress.milestones[id], `seed ${seed}: no ${id} milestone`);
  }
});
