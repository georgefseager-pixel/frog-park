// The town's rules, run without any drawing: building, jobs, hunger, sleep, day and night, saving.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { KINDS, DAY, CELL, BED_AT, canPlace, capacity, bedCount, rect, dayFrac, isNight, buildingById, squareFor } from '../js/town.js';
import { skillLevel } from '../js/life.js';
import { BOUNDS } from '../js/world.js';

const DT = 1 / 60;
const run = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.update(DT); };
const events = (sim) => sim.drainEvents();

// Runs until something is true, or fails after a time limit.
function until(sim, seconds, done, what) {
  for (let i = 0; i < seconds * 60; i++) {
    sim.update(DT);
    if (done()) return i / 60;
  }
  assert.fail(`${what} did not happen within ${seconds} s`);
}

function assertSane(sim) {
  const t = sim.town;
  assert.ok(Number.isInteger(t.flies) && t.flies >= 0 && t.flies <= capacity(t, 'flies'), `flies ${t.flies}`);
  assert.ok(Number.isInteger(t.reeds) && t.reeds >= 0 && t.reeds <= capacity(t, 'reeds'), `reeds ${t.reeds}`);
  for (const f of sim.frogs) {
    for (const k of ['x', 'y', 'z', 'food', 'rest', 'mood']) assert.ok(Number.isFinite(f[k]), `${f.name}.${k} is ${f[k]}`);
    assert.ok(f.food >= 0 && f.food <= 1 && f.rest >= 0 && f.rest <= 1 && f.mood >= 0 && f.mood <= 1);
    assert.ok(f.x >= BOUNDS.minX - 1 && f.x <= BOUNDS.maxX + 1 && f.y >= BOUNDS.minY - 1 && f.y <= BOUNDS.maxY + 1, `${f.name} left the meadow`);
    if (f.job !== null) assert.ok(buildingById(t, f.job).workers.includes(f.id), `${f.name}'s job does not know about it`);
    if (f.home !== null) assert.ok(buildingById(t, f.home).residents.includes(f.id), `${f.name}'s home does not know about it`);
  }
  for (const b of t.buildings) {
    const k = KINDS[b.kind];
    assert.ok(b.workers.length <= (k.jobs || 0) && b.residents.length <= (k.beds || 0), `${k.name} is over-full`);
    for (const id of b.workers) assert.equal(sim.frogs[id].job, b.id);
    for (const id of b.residents) assert.equal(sim.frogs[id].home, b.id);
  }
}

// Stands in for the player's finger: carry a frog to a spot and let it go gently.
function dropOn(sim, f, x, y) {
  assert.ok(sim.grab(f.id, f.x, f.y, 118), `could not pick up ${f.name}`);
  run(sim, 0.2);
  for (let i = 1; i <= 30; i++) { sim.moveHeld(f.x + ((x - f.x) * i) / 30, f.y + ((y - f.y) * i) / 30, 118); sim.update(DT); }
  sim.moveHeld(x, y, 118);
  run(sim, 0.3);
  sim.release(0, 0, false);
}
const middle = (b) => { const r = rect(b); return [r.mx, r.my]; };

// Builds a working camp the way a player would: farm, reed bed, three houses, a larder.
function foundCamp(sim) {
  const farm = sim.place('farm', 4, 9);
  const reeds = sim.place('reeds', 13, 9);
  assert.ok(farm && reeds);
  const [a, b, c, d] = sim.frogs;
  until(sim, 200, () => farm.built && reeds.built, 'building the farm and reed bed');
  dropOn(sim, a, ...middle(farm));
  dropOn(sim, b, ...middle(farm));
  dropOn(sim, c, ...middle(reeds));
  dropOn(sim, d, ...middle(reeds));
  return { farm, reeds };
}

test('a new camp has a stump, six frogs, and a little food and reeds', () => {
  const sim = new Sim(3);
  const t = sim.town;
  assert.equal(t.buildings.length, 1);
  assert.equal(t.buildings[0].kind, 'stump');
  assert.ok(t.buildings[0].built);
  assert.equal(sim.frogs.length, 6);
  assert.equal(t.day, 1);
  assert.ok(t.flies > 0 && t.flies <= capacity(t, 'flies'));
  assert.ok(t.reeds > 0 && t.reeds <= capacity(t, 'reeds'));
  assert.equal(bedCount(t), 0);
  assertSane(sim);
});

test('buildings only go on free, dry ground inside the meadow', () => {
  const sim = new Sim(3);
  const { town, world } = sim;
  assert.equal(canPlace(town, world, 'house', 4, 9).ok, true);
  assert.equal(canPlace(town, world, 'house', 9, 6).ok, false, 'on top of the stump');
  assert.equal(canPlace(town, world, 'house', 9, 8).ok, false, 'blocking the stump door');
  assert.equal(canPlace(town, world, 'house', 9, 4).ok, false, 'its own door would be inside the stump');
  assert.equal(canPlace(town, world, 'house', 9, 17).ok, false, 'in the pond');
  assert.equal(canPlace(town, world, 'house', 0, 9).ok, false, 'in the hedge');
  assert.equal(canPlace(town, world, 'house', 19, 34).ok, false, 'off the corner');
  const p = world.ponds[0];
  assert.equal(canPlace(town, world, 'farm', ...Object.values(squareFor('farm', p.cx, p.cy))).ok, false);
  town.reeds = 3;
  const poor = canPlace(town, world, 'house', 4, 9);
  assert.equal(poor.ok, false);
  assert.match(poor.why, /reeds/);
  assert.equal(sim.place('house', 4, 9), null);
  assert.equal(town.reeds, 3);
});

test('placing a building costs reeds, and idle frogs build it', () => {
  const sim = new Sim(5);
  const t = sim.town;
  const before = t.reeds;
  const b = sim.place('farm', 4, 9);
  assert.ok(b && !b.built);
  assert.equal(t.reeds, before - KINDS.farm.cost);
  assert.ok(events(sim).some((e) => e.type === 'placed'));
  const took = until(sim, 150, () => b.built, 'the farm being built');
  assert.ok(took > 5, `it went up in ${took.toFixed(1)} s`);
  assert.ok(events(sim).some((e) => e.type === 'built' && e.b === b.id));
  assert.equal(canPlace(t, sim.world, 'house', 4, 9).ok, false, 'the ground is taken now');
  assertSane(sim);
});

test('a frog dropped on a site builds even when volunteers have taken every place', () => {
  const sim = new Sim(5);
  const t = sim.town;
  t.reeds = KINDS.farm.cost;
  const b = sim.place('farm', 4, 9);
  const building = (f) => f.state === 'act' && f.act.type === 'build' && f.act.b === b.id;
  // Keep the site unfinished, and everyone fed and rested, so nothing else calls them away.
  const hold = () => { b.progress = 0; for (const f of sim.frogs) { f.food = 0.9; f.rest = Math.max(f.rest, 0.6); } };
  for (let i = 0; i < 120 * 60 && sim.frogs.filter(building).length < 4; i++) { hold(); sim.update(DT); }
  assert.equal(sim.frogs.filter(building).length, 4, 'four volunteers at work');
  const sent = sim.frogs.filter((f) => !building(f)).slice(0, 2);
  assert.equal(sent.length, 2);
  for (const f of sent) assert.equal(sim.useBuilding(f, b), 'build');
  for (let i = 0; i < 25 * 60; i++) { hold(); sim.update(DT); }
  for (const f of sent) assert.ok(building(f), `${f.name} is ${f.state} ${f.errand ? f.errand.type : ''} ${f.act ? f.act.type : ''}`);
  const slots = sim.frogs.filter(building).map((f) => f.act.slot);
  assert.equal(new Set(slots).size, slots.length, 'no two frogs share a place');
  assertSane(sim);
});

test('dropping a frog on a farm gives it a job, and a full farm turns frogs away', () => {
  const sim = new Sim(7);
  const farm = sim.place('farm', 4, 9);
  until(sim, 150, () => farm.built, 'the farm being built');
  const [a, b, c] = sim.frogs;
  events(sim);
  dropOn(sim, a, ...middle(farm));
  assert.equal(a.job, farm.id);
  assert.ok(events(sim).some((e) => e.type === 'assign' && e.role === 'job' && e.id === a.id));
  dropOn(sim, b, ...middle(farm));
  dropOn(sim, c, ...middle(farm));
  assert.deepEqual(farm.workers, [a.id, b.id]);
  assert.equal(c.job, null);
  assert.ok(events(sim).some((e) => e.type === 'full' && e.id === c.id));
  // Moving a frog to another job frees its old place.
  const reeds = sim.place('reeds', 13, 9);
  until(sim, 150, () => reeds.built, 'the reed bed being built');
  dropOn(sim, a, ...middle(reeds));
  assert.equal(a.job, reeds.id);
  assert.deepEqual(farm.workers, [b.id]);
  assertSane(sim);
});

test('workers go to work and fill the stores, up to what the town can hold', () => {
  const sim = new Sim(9);
  const t = sim.town;
  const { farm, reeds } = foundCamp(sim);
  t.flies = 0; t.reeds = 0; t.clock = 0.05 * DAY;
  let working = 0;
  // 100 seconds of work, and the lunch break in the middle.
  const made = { flies: 0, reeds: 0 };
  for (let i = 0; i < 115 * 60; i++) {
    sim.update(DT);
    working = Math.max(working, sim.frogs.filter((f) => f.state === 'act' && f.act.type === 'work').length);
    for (const e of sim.drainEvents()) if (e.type === 'produce') made[e.what]++;
  }
  assert.equal(working, 4, 'all four workers were at work together');
  // Some of the flies are eaten as soon as they are caught.
  assert.ok(made.flies >= 5, `only ${made.flies} flies caught after 100 s`);
  assert.ok(t.reeds >= 6, `only ${t.reeds} reeds after 100 s`);
  // Stores do not overflow.
  t.reeds = capacity(t, 'reeds') - 1;
  t.clock = 0.05 * DAY;
  run(sim, 60);
  assert.equal(t.reeds, capacity(t, 'reeds'));
  assert.ok(reeds.stalled, 'the reed bed knows it has nowhere to put reeds');
  assert.ok(farm.built);
  assertSane(sim);
});

test('a thrown frog that hits a building is given to it and bounces off', () => {
  const sim = new Sim(11);
  const house = sim.place('house', 4, 9);
  until(sim, 200, () => house.built, 'the house being built');
  const f = sim.frogs[0];
  const r = rect(house);
  // Everyone else stands well out of the way, so the throw cannot bowl one of them over instead.
  sim.frogs.slice(1).forEach((o, i) => { o.state = 'idle'; o.t = 60; o.hop = null; o.errand = null; o.act = null; o.x = 700 + i * 40; o.y = 300; });
  // Stand the frog to one side and throw it at the wall.
  sim.grab(f.id, f.x, f.y, 118);
  run(sim, 0.2);
  for (let i = 0; i < 40; i++) { sim.moveHeld(r.x1 + 170, r.my, 60); sim.update(DT); }
  run(sim, 0.4);
  events(sim);
  sim.release(-700, 0, true);
  let inside = false;
  for (let i = 0; i < 240; i++) {
    sim.update(DT);
    if (f.state === 'air' && f.x > r.x0 + 20 && f.x < r.x1 - 20 && f.y > r.y0 + 20 && f.y < r.y1 - 20 && f.rag.pos[11] < 40) inside = true;
  }
  assert.equal(f.home, house.id, 'the house became its home');
  assert.equal(inside, false, 'it did not pass through the wall');
  assert.ok(f.x > r.x1 - 20 || f.x < r.x0 + 20 || f.y > r.y1 - 20 || f.y < r.y0 + 20, 'it ended up outside');
  assertSane(sim);
});

test('frogs eat when hungry, and go hungry when there is nothing to eat', () => {
  const sim = new Sim(13);
  const t = sim.town;
  for (const f of sim.frogs) f.food = 0.4;
  t.flies = 10; t.clock = 0.1 * DAY;
  run(sim, 40);
  assert.ok(events(sim).filter((e) => e.type === 'eat').length >= 5, 'most of them ate');
  assert.ok(t.flies <= 5);
  assert.ok(sim.frogs.every((f) => f.food > 0.5), 'and feel better for it');
  // With the larder bare they get hungrier and gloomier.
  t.flies = 0;
  for (const f of sim.frogs) { f.food = 0.2; f.mood = 0.7; }
  t.clock = 0.05 * DAY;
  run(sim, 110);
  assert.ok(sim.frogs.every((f) => f.food < 0.2), 'they are starving, but for a scrap or two');
  assert.ok(sim.frogs.every((f) => f.mood < 0.55), `moods: ${sim.frogs.map((f) => f.mood.toFixed(2))}`);
  assertSane(sim);
});

test('day turns to night; frogs with beds sleep indoors and the rest sleep rough', () => {
  const sim = new Sim(15);
  const t = sim.town;
  const house = sim.place('house', 4, 9);
  until(sim, 200, () => house.built, 'the house being built');
  t.flies = 15;
  t.clock = 0.7 * DAY;
  let dusk = false;
  until(sim, 0.2 * DAY, () => { dusk = dusk || events(sim).some((e) => e.type === 'dusk'); return dayFrac(t) > 0.86; }, 'night falling');
  assert.ok(dusk && isNight(t));
  const indoors = sim.frogs.filter((f) => f.state === 'inside');
  // The rest sleep out: on the grass, or curled up on a lily pad.
  const rough = sim.frogs.filter((f) => (f.state === 'act' && f.act.type === 'sleep') || (f.state === 'pad' && f.padNap));
  assert.equal(indoors.length, 2, 'the two beds were taken without being told');
  assert.equal(house.residents.length, 2);
  assert.equal(rough.length, 4, `states: ${sim.frogs.map((f) => f.state)}`);
  assert.ok(sim.frogs.every((f) => f.state === 'pad' || Math.hypot(f.x - 500, f.y - 460) < 330), 'everyone is near the stump, at home or on a pad');
  // Frogs indoors cannot be picked up.
  assert.equal(sim.grab(indoors[0].id, 0, 0, 100), false);
  // Morning: everyone is up, the day number has moved on, and rough sleepers feel it.
  let dawn = null;
  until(sim, 0.3 * DAY, () => { dawn = dawn || events(sim).find((e) => e.type === 'dawn'); return dawn && dayFrac(t) > 0.06; }, 'morning');
  assert.equal(t.day, 2);
  assert.equal(dawn.day, 2);
  assert.ok(sim.frogs.every((f) => f.state !== 'inside' && !(f.state === 'act' && f.act.type === 'sleep') && !f.padNap), 'everyone is awake');
  assert.ok(sim.frogs.every((f) => f.rest > 0.7));
  assert.ok(rough.every((f) => f.rough) && indoors.every((f) => !f.rough));
  assertSane(sim);
});

test('flies spoil overnight unless a larder keeps them', () => {
  const bare = new Sim(17);
  bare.town.flies = 12;
  bare.town.clock = DAY - 1;
  for (const f of bare.frogs) f.food = 1;
  run(bare, 2);
  assert.equal(bare.town.flies, 9);
  assert.ok(events(bare).some((e) => e.type === 'dawn' && e.spoiled === 3));

  const kept = new Sim(17);
  const larder = kept.place('larder', 4, 9);
  until(kept, 240, () => larder.built, 'the larder being built');
  assert.equal(capacity(kept.town, 'flies'), 55);
  kept.town.flies = 30;
  kept.town.clock = DAY - 1;
  for (const f of kept.frogs) f.food = 1;
  run(kept, 2);
  assert.equal(kept.town.flies, 30);
});

test('removing a building gives reeds back and frees its frogs', () => {
  const sim = new Sim(19);
  const t = sim.town;
  const farm = sim.place('farm', 4, 9);
  until(sim, 150, () => farm.built, 'the farm being built');
  dropOn(sim, sim.frogs[0], ...middle(farm));
  const reeds = t.reeds;
  assert.equal(sim.remove(farm.id), true);
  assert.equal(t.reeds, reeds + 4);
  assert.equal(sim.frogs[0].job, null);
  assert.equal(t.buildings.length, 1);
  assert.equal(sim.remove(t.buildings[0].id), false, 'the stump cannot be removed');
  run(sim, 20);
  assertSane(sim);
});

test('a saved game carries on where it left off', () => {
  const sim = new Sim(21);
  const { farm } = foundCamp(sim);
  const house = sim.place('house', 2, 5);
  until(sim, 200, () => house.built, 'the house being built');
  sim.town.clock = 0.8 * DAY;
  run(sim, 30);
  const saved = JSON.parse(JSON.stringify(sim.save()));
  const again = new Sim(saved.seed, saved);
  const a = sim.town, b = again.town;
  assert.equal(b.day, a.day);
  assert.equal(b.clock, a.clock);
  assert.equal(b.flies, a.flies);
  assert.equal(b.reeds, a.reeds);
  assert.deepEqual(b.buildings, a.buildings);
  assert.equal(again.frogs.length, 6);
  again.frogs.forEach((f, i) => {
    const o = sim.frogs[i];
    for (const k of ['name', 'hue', 'size', 'job', 'home', 'food', 'rest', 'mood', 'born']) assert.equal(f[k], o[k], `${k} of ${o.name}`);
    assert.ok(Math.abs(f.x - o.x) < 0.01 && Math.abs(f.y - o.y) < 0.01);
    assert.equal(f.state === 'inside', o.state === 'inside');
  });
  assert.deepEqual(again.world.pads.map((p) => [p.x, p.y]), sim.world.pads.map((p) => [p.x, p.y]), 'the same meadow');
  assert.equal(again.boxes.length, sim.boxes.length);
  // And it keeps running sensibly: morning comes and the workers go back to work.
  until(again, DAY, () => dayFrac(b) > 0.2 && dayFrac(b) < 0.3, 'the next morning');
  assert.ok(again.frogs.filter((f) => f.job === farm.id).length === 2);
  assertSane(again);
});

test('a camp of six with a farm, reed bed, houses and larder stays fed and housed for five days', () => {
  for (const seed of [31, 32, 33]) {
    const sim = new Sim(seed);
    const t = sim.town;
    foundCamp(sim);
    // The player adds houses and a larder as reeds allow.
    const wanted = [['house', 2, 5], ['house', 4, 5], ['house', 6, 5], ['larder', 12, 5]];
    let hungry = 0, samples = 0, roughNights = 0, lowest = 1;
    const days = 5;
    while (t.day <= days) {
      sim.update(DT);
      if (wanted.length && canPlace(t, sim.world, ...wanted[0]).ok) sim.place(...wanted.shift());
      if (sim.time % 5 < DT) {
        for (const f of sim.frogs) {
          samples++;
          if (f.food < 0.06) hungry++;
          if (t.day >= 4) lowest = Math.min(lowest, f.mood);
        }
        assertSane(sim);
      }
      for (const e of events(sim)) {
        if (e.type === 'dawn' && e.day >= 4) roughNights += sim.frogs.filter((f) => f.rough).length;
      }
    }
    assert.equal(wanted.length, 0, `seed ${seed}: never afforded ${wanted.map((w) => w[0])}`);
    assert.ok(t.buildings.every((b) => b.built), `seed ${seed}: something was left unbuilt`);
    assert.equal(bedCount(t), 6);
    assert.ok(sim.frogs.every((f) => f.home !== null), `seed ${seed}: someone has no home`);
    assert.equal(roughNights, 0, `seed ${seed}: frogs slept rough after day 3`);
    assert.ok(hungry / samples < 0.02, `seed ${seed}: frogs were starving ${(100 * hungry / samples).toFixed(1)}% of the time`);
    assert.ok(lowest > 0.6, `seed ${seed}: lowest mood late on was ${lowest.toFixed(2)}`);
    assert.ok(t.flies >= 5, `seed ${seed}: only ${t.flies} flies in store at the end`);
    assert.ok(sim.frogs.some((f) => skillLevel(f, 'farm') >= 2), `seed ${seed}: nobody got better at bug catching`);
  }
});

test('a camp that builds nothing goes hungry and sleeps rough', () => {
  const sim = new Sim(41);
  const t = sim.town;
  while (t.day <= 3) sim.update(DT);
  assert.equal(t.flies, 0);
  assert.ok(sim.frogs.every((f) => f.food < 0.06 && f.rough), 'everyone is starving and slept outside');
  assert.ok(sim.frogs.every((f) => f.mood < 0.3), `moods: ${sim.frogs.map((f) => f.mood.toFixed(2))}`);
  assertSane(sim);
});

test('frogs walk round buildings rather than through them', () => {
  const sim = new Sim(43);
  const t = sim.town;
  const house = sim.place('house', 9, 10);
  until(sim, 200, () => house.built, 'the house being built');
  const r = rect(house);
  let through = 0;
  t.clock = 0.1 * DAY;
  for (let i = 0; i < 180 * 60; i++) {
    sim.update(DT);
    if (t.clock > 0.6 * DAY) t.clock = 0.1 * DAY;
    for (const f of sim.frogs) {
      if ((f.state === 'idle' || f.state === 'act') && f.x > r.x0 + 4 && f.x < r.x1 - 4 && f.y > r.y0 + 4 && f.y < r.y1 - 4) through++;
    }
  }
  assert.equal(through, 0, 'no frog stood inside the house walls');
  assert.equal(CELL, 50);
});

test('no frog is left swimming for ever', () => {
  // A frog once got stuck paddling at the edge of the small pond, never quite out.
  for (const seed of [1, 4, 7]) {
    const sim = new Sim(seed);
    const run = sim.frogs.map(() => 0);
    let worst = 0;
    for (let i = 0; i < 60 * 240 * 2; i++) {
      sim.update(1 / 60);
      sim.drainEvents();
      sim.frogs.forEach((f, k) => { run[k] = f.state === 'swim' ? run[k] + 1 / 60 : 0; worst = Math.max(worst, run[k]); });
    }
    assert.ok(worst < 45, `seed ${seed}: a frog swam for ${worst.toFixed(1)} s`);
  }
});

test('frogs with no bed sometimes sleep on lily pads, and are up and about by day', () => {
  let onPads = 0, onGrass = 0;
  for (const seed of [41, 42]) {
    const sim = new Sim(seed);
    const t = sim.town;
    let counted = false, checked = false;
    while (t.day <= 3) {
      sim.update(DT);
      events(sim);
      const fr = dayFrac(t);
      if (fr > 0.97 && !counted) {
        counted = true;
        for (const f of sim.frogs) {
          if (f.state === 'pad' && f.padNap) onPads++;
          else if (f.state === 'act' && f.act.type === 'sleep') onGrass++;
        }
        // Only one frog to a pad.
        const pads = sim.frogs.filter((f) => f.state === 'pad').map((f) => f.pad);
        assert.equal(new Set(pads).size, pads.length);
      }
      if (fr > 0.3 && fr < 0.5 && !checked && t.day > 1) {
        checked = true;
        assert.ok(sim.frogs.every((f) => !f.padNap), `seed ${seed}: someone is still asleep on a pad at midday`);
      }
      if (fr < 0.2) { counted = false; checked = false; }
      // A frog asleep on a pad gets its rest back, as on the grass.
      for (const f of sim.frogs) {
        if (f.padNap && f.napFrom === undefined) f.napFrom = f.rest;
        if (!f.padNap && f.napFrom !== undefined) {
          assert.ok(f.rest > Math.min(0.85, f.napFrom + 0.3), `seed ${seed}: ${f.name} woke on its pad at ${f.rest.toFixed(2)} from ${f.napFrom.toFixed(2)}`);
          assert.ok(f.rough, 'sleeping on a pad counts as sleeping rough');
          delete f.napFrom;
        }
      }
      assertSane(sim);
    }
  }
  assert.ok(onPads >= 3, `only ${onPads} frog-nights on lily pads`);
  assert.ok(onGrass > onPads, `${onGrass} on the grass and ${onPads} on pads`);

  // Picking up a frog asleep on a pad wakes it.
  const sim = new Sim(41);
  while (!sim.frogs.some((f) => f.padNap) && sim.town.day <= 3) sim.update(DT);
  const f = sim.frogs.find((o) => o.padNap);
  assert.ok(f, 'nobody slept on a pad');
  sim.grab(f.id, f.x, f.y, 118);
  assert.equal(f.padNap, false);
  run(sim, 1);
  assert.ok(sim.world.pads.every((p) => p.occupant !== f.id));
});

test('frogs on the far side of the pond walk round it to bed, and swimmers get out at bedtime', () => {
  const sim = new Sim(5);
  const house = sim.place('house', 4, 4);
  house.built = true; house.progress = 1; sim.refreshBoxes();
  const [walker, swimmer] = sim.frogs;
  for (const f of sim.frogs) f.food = 1;
  sim.useBuilding(walker, house, true);
  sim.useBuilding(swimmer, house, true);
  const pond = sim.world.ponds[0];
  // One below the pond, one in the middle of it.
  walker.x = pond.cx; walker.y = pond.cy + pond.ry + 60;
  swimmer.x = pond.cx; swimmer.y = pond.cy; swimmer.z = 0; swimmer.state = 'idle';
  sim.update(DT);
  sim.town.clock = (BED_AT + 0.001) * DAY;
  let walkerSwam = false, t = 0;
  for (; t < 40 * 60 && !(walker.state === 'inside' && swimmer.state === 'inside'); t++) {
    sim.update(DT);
    for (const f of sim.frogs) f.food = 1;
    if (walker.state === 'swim') walkerSwam = true;
  }
  assert.equal(walker.state, 'inside', 'the walker never got to bed');
  assert.equal(swimmer.state, 'inside', 'the swimmer never got to bed');
  assert.ok(!walkerSwam, 'the walker swam across the pond to get home');
  assert.ok(t / 60 < 30, `bedtime took ${(t / 60).toFixed(0)} s`);
});
