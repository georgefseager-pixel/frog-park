// Lives: growing up and old, love, eggs and tadpoles, death, the graveyard and grief,
// and a town that carries on for generations. Run without any drawing.
import { coatName } from '../js/progress.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY, addBuilding, rect, buildingById } from '../js/town.js';
import {
  stageOf, ageOf, related, canPair, pairUp, readyToLay, layEggs, die, bury, inherit, GROWN_AT, HATCH_AT, ELDER_DAYS, isTadpole, today,
} from '../js/lives.js';
import { begin } from '../js/social.js';
import { playerStep } from './player.js';

const DT = 1 / 60;
const run = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.update(DT); };
const until = (sim, seconds, done, what) => {
  for (let i = 0; i < seconds * 60; i++) {
    sim.update(DT);
    if (done()) return;
  }
  assert.fail(`${what} did not happen within ${seconds} s`);
};
// Ready-made buildings, without waiting for them to be built.
const built = (sim, kind, cx, cy) => { const b = addBuilding(sim.town, kind, cx, cy, true); sim.refreshBoxes(); return b; };
const keepFed = (sim) => { for (const f of sim.frogs) if (!f.dead) f.food = Math.max(f.food, 0.8); };

test('frogs grow up and grow old: froglet, adult, elder', () => {
  const sim = new Sim(5);
  const f = sim.frogs[0];
  const now = sim.town.day + sim.town.clock / DAY;
  f.born = now - (GROWN_AT - 1);
  assert.equal(stageOf(sim, f), 'froglet');
  f.born = now - GROWN_AT - 1;
  assert.equal(stageOf(sim, f), 'adult');
  f.born = now - (f.lifespan - ELDER_DAYS + 1);
  assert.equal(stageOf(sim, f), 'elder');
  // The first settlers are all grown, and each lives somewhere between 58 and 72 days.
  for (const o of sim.frogs) {
    assert.ok(['adult', 'elder'].includes(o.stage));
    assert.ok(o.lifespan >= 58 && o.lifespan <= 72);
  }
});

test('close relatives never pair up, but cousins may', () => {
  const sim = new Sim(6);
  const [a, b, c, d, e, g] = sim.frogs;
  const kid = (id, parents) => Object.assign(sim.frogs[id], { parents });
  // a and b are a couple; c and d are their children; e is c's child; g is d's child.
  kid(c.id, [a.id, b.id]); kid(d.id, [a.id, b.id]); kid(e.id, [c.id]); kid(g.id, [d.id]);
  assert.ok(related(sim, a, c), 'parent and child');
  assert.ok(related(sim, c, d), 'brother and sister');
  assert.ok(related(sim, a, e), 'grandparent');
  assert.ok(related(sim, d, e), 'aunt and nephew');
  assert.ok(!related(sim, e, g), 'cousins');
  assert.ok(!related(sim, a, b), 'strangers');
  assert.ok(!canPair(sim, c, d));
});

test('two single frogs who like each other court, fall in love and move in together', () => {
  let paired = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const sim = new Sim(seed);
    const [a, b] = sim.frogs;
    sim.bonds[`${a.id}-${b.id}`] = 0.7;
    a.mood = b.mood = 0.8;
    const house = built(sim, 'house', 2, 5);
    for (const [f, x] of [[a, 300], [b, 340]]) { f.x = x; f.y = 640; sim.idle(f, 5); }
    begin(sim, a, b, 'court');
    const evs = [];
    for (let i = 0; i < 9 * 60; i++) { sim.update(DT); evs.push(...sim.drainEvents()); }
    assert.ok(evs.some((e) => e.type === 'gift'), 'a gift of a fly');
    if (a.partner === b.id) {
      paired++;
      assert.equal(b.partner, a.id);
      assert.equal(a.home, house.id);
      assert.equal(b.home, house.id);
      assert.ok(sim.chronicle.some((c) => c.kind === 'love'));
    }
  }
  assert.ok(paired >= 3, `only ${paired} of 6 courtships worked`);
});

test('a frog set down beside a single one goes on a blind date: love or a slap', () => {
  const outcomes = { couple: 0, slap: 0 };
  for (let seed = 1; seed <= 12; seed++) {
    const sim = new Sim(seed);
    const [a, b] = sim.frogs;
    for (const f of sim.frogs.slice(2)) { f.x = 800; f.y = 300; }
    a.x = 290; a.y = 600; b.x = 340; b.y = 600;
    sim.idle(a, 3); sim.idle(b, 3);
    assert.ok(sim.introduce(a), 'they meet');
    assert.equal((a.errand || a.act).kind, 'date');
    for (let i = 0; i < 8 * 60; i++) {
      sim.update(DT);
      for (const e of sim.drainEvents()) if (e.type === 'couple' || e.type === 'slap') outcomes[e.type]++;
    }
  }
  assert.ok(outcomes.couple >= 2 && outcomes.slap >= 2, `couples ${outcomes.couple}, slaps ${outcomes.slap}`);
});

test('a happy couple lays eggs; fed tadpoles hatch into froglets that take after their parents', () => {
  const sim = new Sim(7);
  const [a, b, minder] = sim.frogs;
  const pond = built(sim, 'nursery', 3, 9);
  built(sim, 'house', 2, 5);
  built(sim, 'larder', 12, 5);
  built(sim, 'house', 4, 5);
  built(sim, 'house', 6, 5);
  pairUp(sim, a, b);
  a.mood = b.mood = 0.9;
  a.food = b.food = 0.9;
  a.born = b.born = sim.town.day - 20;
  sim.town.flies = 40;
  sim.useBuilding(minder, pond);
  assert.ok(readyToLay(sim, a));
  until(sim, 120, () => (pond.brood || []).length > 0, 'laying');
  const eggs = pond.brood.length;
  assert.ok(eggs >= 1 && eggs <= 3);
  assert.ok(!readyToLay(sim, a), 'not again straight away');
  // Days go by; the minder keeps the tadpoles fed.
  let fed = 0;
  for (let d = 0; d < HATCH_AT + 0.5; d += 0.25) {
    run(sim, DAY / 4);
    keepFed(sim);
    sim.town.flies = Math.max(sim.town.flies, 20);
    for (const e of sim.drainEvents()) if (e.type === 'feed') fed++;
  }
  assert.ok(fed >= eggs, `tadpoles were fed ${fed} times`);
  const kids = sim.frogs.filter((f) => f.parents.includes(a.id));
  assert.equal(kids.length, eggs, 'every egg hatched');
  for (const k of kids) {
    assert.deepEqual([...k.parents].sort(), [a.id, b.id].sort());
    assert.ok(a.kids.includes(k.id) && b.kids.includes(k.id));
    assert.equal(k.stage, 'froglet');
    assert.equal(k.gen, 2);
    assert.ok(k.size < k.grownSize * 0.8, 'froglets are small');
    assert.ok([...a.traits, ...b.traits].includes(k.traits[0]), 'one trait from a parent');
    assert.equal(sim.wouldAccept(k, pond), 'young', 'too young to work');
  }
  // In time they grow up to full size.
  const k = kids[0];
  run(sim, (GROWN_AT - ageOf(sim, k) + 0.2) * DAY);
  assert.equal(k.stage, 'adult');
  assert.ok(Math.abs(k.size - k.grownSize) < 0.02);
});

test('a baby\'s colour falls between its parents\' and leans to one of them', () => {
  const sim = new Sim(8);
  const [a, b] = sim.frogs;
  Object.assign(a, { hue: 100, sat: 60, light: 45, rare: null });
  Object.assign(b, { hue: 200, sat: 60, light: 45, rare: null });
  let between = 0, n = 0;
  for (let i = 0; i < 200; i++) {
    const k = inherit(sim, a, b);
    if (k.rare) continue;
    n++;
    if (k.hue > 85 && k.hue < 215) between++;
  }
  assert.ok(between / n > 0.9, `${between} of ${n} in between`);
});

test('a town keeps its colours, however many generations go by', () => {
  const sim = new Sim(21);
  let folk = sim.here.map((f) => Object.assign(f, { stage: 'adult' }));
  for (let g = 0; g < 16; g++) {
    const next = [];
    for (let i = 0; i < 48; i++) {
      const a = sim.rng.pick(folk), b = sim.rng.pick(folk.filter((f) => f !== a));
      sim.nextEgg++;
      sim.here = [...folk, ...next];
      const k = inherit(sim, a, b);
      next.push({ ...a, ...k, stage: 'adult', grownSize: k.size, dead: null });
    }
    folk = next;
  }
  const names = new Set(folk.map(coatName));
  assert.ok(names.size >= 16, `only ${names.size} colours left`);
});

test('tadpoles with nobody to feed them go hungry and die', () => {
  const sim = new Sim(9);
  const [a, b] = sim.frogs;
  const pond = built(sim, 'nursery', 3, 9);
  pairUp(sim, a, b);
  layEggs(sim, a, pond);
  const n = pond.brood.length;
  let lost = 0;
  for (let i = 0; i < 4 * 4; i++) {
    run(sim, DAY / 4);
    keepFed(sim);
    for (const e of sim.drainEvents()) if (e.type === 'tadpoleLost') lost++;
  }
  assert.equal(lost, n);
  assert.equal(pond.brood.length, 0);
  assert.ok(!sim.frogs.some((f) => f.parents.includes(a.id)), 'none hatched');
});

test('a frog dies of old age; its family grieves and the undertaker lays it to rest', () => {
  const sim = new Sim(10);
  const [old, mate, kid, undertaker] = sim.frogs;
  pairUp(sim, old, mate);
  kid.parents = [old.id, mate.id];
  old.kids = [kid.id];
  const yard = built(sim, 'graveyard', 12, 9);
  sim.useBuilding(undertaker, yard);
  sim.town.clock = 0.1 * DAY;
  old.born = sim.town.day + 0.1 - old.lifespan + 0.002;
  until(sim, 30, () => old.dead, 'dying');
  assert.equal(old.dead.cause, 'old');
  assert.equal(old.state, 'dead');
  assert.equal(mate.partner, null);
  assert.equal(mate.widowed, old.id);
  assert.ok(mate.grief > 2.9 && kid.grief > 1.9, 'partner and child grieve');
  // A frog standing by the body is upset by it.
  const near = sim.frogs[4];
  near.x = old.x + 40; near.y = old.y;
  sim.idle(near, 5);
  run(sim, 1.2);
  assert.ok(near.nearBody);
  until(sim, 90, () => old.state === 'gone', 'burial');
  assert.ok(yard.graves.includes(old.id));
  assert.equal(old.grave.b, yard.id);
  assert.equal(undertaker.carrying, null);
  assert.ok(sim.chronicle.some((c) => c.kind === 'death') && sim.chronicle.some((c) => c.kind === 'grave'));
  // Grieving frogs visit the grave in their own time.
  sim.town.clock = 0.66 * DAY;
  mate.job = null;
  until(sim, 120, () => mate.visitDay === sim.town.day, 'a visit to the grave');
  assert.ok(old.grave.flowers >= 1);
});

test('a body dropped on the graveyard is buried; one dropped elsewhere lies there', () => {
  const sim = new Sim(11);
  const f = sim.frogs[0];
  const yard = built(sim, 'graveyard', 12, 9);
  die(sim, f, 'old');
  const [x, y] = [rect(yard).mx, rect(yard).my];
  assert.ok(sim.grab(f.id, f.x, f.y, 118));
  for (let i = 1; i <= 30; i++) { sim.moveHeld(f.x + (x - f.x) * i / 30, f.y + (y - f.y) * i / 30, 118); sim.update(DT); }
  sim.release(0, 0, false);
  assert.equal(f.state, 'gone');
  assert.ok(yard.graves.includes(f.id));

  const g = sim.frogs[1];
  die(sim, g, 'hunger');
  assert.ok(sim.grab(g.id, g.x, g.y, 118));
  sim.moveHeld(g.x + 60, g.y, 118);
  run(sim, 0.3);
  sim.release(0, 0, false);
  run(sim, 1.5);
  assert.equal(g.state, 'dead');
  // Bodies can't be given jobs, and are not knocked about by passing frogs.
  assert.equal(sim.wouldAccept(g, buildingById(sim.town, 1)), 'none');
  assert.ok(!sim.touchable(g));
});

test('a frog with nothing to eat for two days starves', () => {
  const sim = new Sim(12);
  sim.town.flies = 0;
  const f = sim.frogs[0];
  for (const o of sim.frogs) o.food = 0;
  let died = null;
  for (let s = 0; s < 3 * DAY && !died; s++) {
    run(sim, 1);
    sim.town.flies = 0;
    if (f.dead) died = sim.town.day + sim.town.clock / DAY;
  }
  assert.ok(f.dead && f.dead.cause === 'hunger');
  assert.ok(f.starve >= 2 * DAY);
});

test('lives survive saving: couples, eggs, the dead and the chronicle', () => {
  const sim = new Sim(13);
  const [a, b, c] = sim.frogs;
  const pond = built(sim, 'nursery', 3, 9);
  const yard = built(sim, 'graveyard', 12, 9);
  pairUp(sim, a, b);
  layEggs(sim, a, pond);
  die(sim, c, 'old');
  bury(sim, c, yard);
  const d = sim.frogs[3];
  die(sim, d, 'hunger');
  run(sim, 1);
  const copy = new Sim(13, JSON.parse(JSON.stringify(sim.save())));
  const [A, B, C, D] = copy.frogs;
  assert.equal(A.partner, B.id);
  assert.equal(buildingById(copy.town, pond.id).brood.length, pond.brood.length);
  assert.ok(isTadpole(copy, buildingById(copy.town, pond.id).brood[0]) === isTadpole(sim, pond.brood[0]));
  assert.equal(C.state, 'gone');
  assert.deepEqual(buildingById(copy.town, yard.id).graves, [C.id]);
  assert.equal(D.state, 'dead');
  assert.equal(D.dead.cause, 'hunger');
  assert.equal(copy.chronicle.length, sim.chronicle.length);
  run(copy, 2);
});

test('a town with a careful player runs for three generations', () => {
  for (const seed of [21, 22]) {
    const sim = new Sim(seed);
    let starved = 0, lostTadpoles = 0, samples = 0, moodSum = 0;
    while (sim.town.day <= 48) {
      run(sim, 5);
      playerStep(sim);
      for (const e of sim.drainEvents()) {
        if (e.type === 'death' && e.cause === 'hunger') starved++;
        if (e.type === 'tadpoleLost') lostTadpoles++;
      }
      const living = sim.frogs.filter((f) => !f.dead);
      for (const f of living) { samples++; moodSum += f.mood; }
    }
    const living = sim.frogs.filter((f) => !f.dead);
    const gens = new Set(living.map((f) => f.gen));
    const grandkids = living.filter((f) => f.gen >= 3);
    assert.ok(grandkids.length >= 2, `seed ${seed}: only ${grandkids.length} grandchildren of the settlers`);
    assert.ok(gens.has(2) && gens.has(3), `seed ${seed}: generations alive ${[...gens]}`);
    assert.ok(sim.frogs.some((f) => f.gen === 1 && f.dead), `seed ${seed}: no settler has died yet`);
    assert.ok(living.length >= 12, `seed ${seed}: only ${living.length} frogs alive`);
    assert.equal(starved, 0, `seed ${seed}: ${starved} starved`);
    assert.ok(lostTadpoles <= 1, `seed ${seed}: ${lostTadpoles} tadpoles lost`);
    assert.ok(moodSum / samples > 0.6, `seed ${seed}: mood ${(moodSum / samples).toFixed(2)}`);
    // The dead are laid to rest, not left lying about.
    const lying = sim.frogs.filter((f) => f.state === 'dead' && today(sim.town) - f.dead.at >= 1);
    assert.equal(lying.length, 0, `seed ${seed}: ${lying.length} bodies left lying for a day or more`);
    for (const k of ['found', 'love', 'eggs', 'birth', 'death', 'grave']) assert.ok(sim.chronicle.some((c) => c.kind === k), `seed ${seed}: no ${k} in the chronicle`);
  }
});

test('lazy frogs take little naps in the daytime, and wake up again', () => {
  const sim = new Sim(5);
  const lazy = sim.frogs[0], keen = sim.frogs[1];
  lazy.traits = ['lazy', 'cheerful'];
  keen.traits = ['hardworker', 'cheerful'];
  const dozes = new Map();
  let longest = 0;
  for (let i = 0; i < 2 * DAY * 60; i++) {
    sim.update(DT);
    keepFed(sim);
    for (const f of [lazy, keen]) {
      if (f.state === 'act' && f.act.doze !== undefined) {
        if (!f.act.seen) { f.act.seen = true; dozes.set(f, (dozes.get(f) || 0) + 1); }
        longest = Math.max(longest, (i - (f.act.i0 ??= i)) / 60);
      }
    }
  }
  assert.ok((dozes.get(lazy) || 0) >= 2, `lazy frog dozed ${dozes.get(lazy) || 0} times`);
  assert.equal(dozes.get(keen) || 0, 0);
  assert.ok(longest <= 31, `a doze lasted ${longest} s`);
});
