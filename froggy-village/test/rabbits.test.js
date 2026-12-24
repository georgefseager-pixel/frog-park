// Rabbits: raids and their warnings, stomping, guards, snares, the bell, flicking,
// wrecked buildings and saving in the middle of a raid. Run without any drawing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY, addBuilding, rect } from '../js/town.js';
import { BOUNDS } from '../js/world.js';
import { seasonOf } from '../js/seasons.js';
import { RABBITS, FIRST_SCOUT, FIRST_RAID, ARRIVE, active, wreck } from '../js/rabbits.js';
import { playerStep } from './player.js';

const DT = 1 / 60;
const run = (sim, seconds, each) => { for (let i = 0; i < seconds * 60; i++) { each?.(); sim.update(DT); } };
const runUntil = (sim, seconds, done) => { for (let i = 0; i < seconds * 60; i++) { sim.update(DT); if (done()) return true; } return false; };
const built = (sim, kind, cx, cy) => { const b = addBuilding(sim.town, kind, cx, cy, true); sim.refreshBoxes(); return b; };
const alive = (sim) => sim.frogs.filter((f) => !f.dead);
const keepFed = (sim) => { for (const f of alive(sim)) f.food = Math.max(f.food, 0.8); };
const inTown = (sim) => sim.rabbits.filter(active);

// A summer town with a raid of these rabbits planned for this evening, warned and about to arrive.
function raidTonight(seed, kinds, setup) {
  const sim = new Sim(seed);
  sim.town.day = 8; sim.town.clock = 0.3 * DAY;
  sim.town.weather = { kind: 'clear', from: 0, to: 0 };
  sim.raids.n = 1;
  setup?.(sim);
  sim.raids.next = 8;
  sim.update(DT);
  assert.ok(sim.raid, 'a raid should be planned');
  sim.raid.kinds = [...kinds];
  sim.raid.day = 8;
  sim.town.clock = (ARRIVE - 0.002) * DAY;
  assert.ok(runUntil(sim, 5, () => sim.raid?.stage === 'on'), 'the raid should arrive');
  return sim;
}

test('the four kinds of rabbit differ the way the design says', () => {
  const { scout, raider, bruiser, digger } = RABBITS;
  assert.ok(scout.size < digger.size && digger.size < raider.size && raider.size < bruiser.size);
  assert.equal(scout.stomp, 0, 'scouts never stomp');
  assert.equal(bruiser.flicks, 0, 'bruisers are too heavy to flick');
  assert.ok(bruiser.smash && digger.digs);
  assert.ok(bruiser.hp > raider.hp && raider.hp > scout.hp);
});

test('raids keep to a calendar: a lone scout first, then a warned raid in the first winter', () => {
  const sim = new Sim(4);
  const raids = [], warns = [];
  let t = 0;
  while (sim.town.day <= FIRST_RAID) {
    sim.update(DT);
    if ((t += DT) > 5) { t = 0; playerStep(sim); }
    for (const e of sim.drainEvents()) {
      if (e.type === 'raid') raids.push({ day: sim.town.day, kinds: e.kinds });
      if (e.type === 'raidWarn') warns.push({ day: sim.town.day, raid: e.day });
    }
  }
  assert.ok(raids.length >= 2, `two raids by day ${FIRST_RAID}, saw ${JSON.stringify(raids)}`);
  assert.equal(raids[0].day, FIRST_SCOUT);
  assert.deepEqual(raids[0].kinds, ['scout']);
  assert.equal(raids[1].day, FIRST_RAID);
  assert.equal(seasonOf(raids[1].day), 'winter');
  assert.ok(raids[1].kinds.length >= 2 && raids[1].kinds.length <= 3, 'the first real raid is small');
  // Every raid is announced, at the latest on the evening before.
  for (const r of raids) assert.ok(warns.some((w) => w.raid === r.day && w.day <= r.day), `raid on day ${r.day} was not warned`);
});

test('a lookout up the tower tells the town how many rabbits are coming, and from where', () => {
  const sim = new Sim(5);
  sim.town.day = 8; sim.town.clock = 0.1 * DAY;
  const tower = built(sim, 'tower', 6, 6);
  const f = alive(sim).find((x) => x.stage === 'adult');
  sim.useBuilding(f, tower);
  assert.ok(runUntil(sim, 120, () => f.state === 'inside' && f.post), 'the lookout should climb the tower');
  sim.raids.n = 1; sim.raids.next = 9;
  sim.drainEvents();
  run(sim, 1);
  const warn = sim.drainEvents().find((e) => e.type === 'raidWarn');
  assert.ok(warn, 'with a lookout the warning comes a whole day early');
  assert.equal(warn.told, true);
  assert.equal(warn.day, 9);
  assert.ok(warn.n >= 2 && ['west', 'east', 'north'].includes(warn.side));
});

test('raiders steal flies, and stomp frogs; an unguarded town can lose one', () => {
  const thieves = raidTonight(1, ['raider', 'raider']);
  thieves.town.flies = 60;
  assert.ok(runUntil(thieves, 120, () => !thieves.raid), 'the raid should end');
  const stolen = 60 - thieves.town.flies;
  assert.ok(stolen >= 12, `raiders should carry off flies (took ${stolen})`);
  // With nothing to steal they go after the frogs, and in winter there is no diving into the pond.
  let stomps = 0, kills = 0;
  for (const seed of [1, 2, 3]) {
    const sim = raidTonight(seed, ['raider', 'raider', 'raider'], (s) => s.setFrozen(true));
    sim.town.flies = 0;
    for (const f of alive(sim)) f.health = 0.5;
    run(sim, 90, () => {
      for (const e of sim.drainEvents()) {
        if (e.type === 'stomp' && e.hit) stomps++;
        if (e.type === 'death' && e.cause === 'rabbit') {
          kills++;
          const f = sim.frogs[e.id];
          assert.equal(f.flat, 1, 'a stomped frog lies flat');
        }
      }
    });
  }
  assert.ok(stomps > 0, 'raiders should stomp frogs');
  assert.ok(kills > 0, 'a weak, unguarded town should lose a frog');
});

test('guards with spears beat off a small raid without losing anyone', () => {
  let lost = 0, beaten = 0;
  for (const seed of [6, 7, 8]) {
    const sim = raidTonight(seed, ['raider', 'raider'], (s) => {
      const post = built(s, 'guard', 9, 10);
      const grown = alive(s).filter((f) => f.stage === 'adult');
      s.useBuilding(grown[0], post); s.useBuilding(grown[1], post);
    });
    sim.town.flies = 0;
    const before = alive(sim).length;
    assert.ok(runUntil(sim, 200, () => !sim.raid), 'the raid should end');
    lost += before - alive(sim).length;
    beaten += sim.rabbits.filter((r) => r.state === 'dead' || r.routed).length;
  }
  assert.equal(lost, 0, 'guards should keep the frogs safe');
  assert.ok(beaten >= 3, `guards should kill or rout most raiders (${beaten} of 6)`);
});

test('a snare holds a rabbit that hops onto it, and is set again at dawn', () => {
  const sim = raidTonight(9, ['raider']);
  const snare = built(sim, 'snare', 3, 18);
  run(sim, 4);
  const r = sim.rabbits.find((q) => q.kind === 'raider');
  const c = rect(snare);
  r.state = 'run'; r.path = null; r.x = c.mx - 40; r.y = c.my;
  r.hop = { sx: r.x, sy: r.y, tx: c.mx, ty: c.my, t: 0, dur: 0.3, h: 20 };
  assert.ok(runUntil(sim, 3, () => r.state === 'snared'), 'the snare should catch the rabbit');
  assert.equal(snare.armed, false);
  assert.equal(snare.holding, r.id);
  run(sim, 2);
  assert.equal(r.state === 'snared' || r.state === 'dead', true, 'it should still be held');
  sim.town.clock = DAY - 0.5;
  run(sim, 1);
  assert.equal(snare.armed, true, 'the snare is set again in the morning');
});

test('the alarm bell sends frogs to shelter, and stopping it lets them out', () => {
  const sim = raidTonight(10, ['raider', 'raider'], (s) => { built(s, 'bell', 10, 10); built(s, 'house', 4, 10); });
  const exposed = () => alive(sim).filter((f) => f.stage !== 'egg' && f.stage !== 'tadpole' && f.state !== 'inside' && f.state !== 'swim' && !f.shelter && f.state !== 'dead');
  sim.town.flies = 0;
  assert.equal(sim.ringBell(true), true);
  assert.equal(sim.raid.bell, true);
  const hiding = () => alive(sim).filter((f) => f.state === 'inside' || f.state === 'swim' || (f.state === 'act' && f.act.type === 'hide')).length;
  let most = 0;
  run(sim, 12, () => { keepFed(sim); if (sim.raid?.bell) most = Math.max(most, hiding()); });
  assert.ok(most >= alive(sim).length - 1, `nearly everyone should hide (${most} of ${alive(sim).length}, out: ${exposed().map((f) => f.state).join(',')})`);
  if (sim.raid) {
    assert.equal(sim.ringBell(false), true);
    assert.equal(sim.raid.bell, false);
  }
  assert.ok(runUntil(sim, 120, () => !sim.raid));
  run(sim, 20);
  assert.ok(hiding() < alive(sim).length - 1, 'after the raid the frogs come back out');
});

test('a flicked rabbit flies; flicked out of the meadow it is gone, and bruisers just shrug', () => {
  const sim = raidTonight(11, ['raider', 'bruiser']);
  assert.ok(runUntil(sim, 10, () => sim.rabbits.filter(active).length === 2));
  const [raider, bruiser] = ['raider', 'bruiser'].map((k) => sim.rabbits.find((r) => r.kind === k));
  sim.town.flies = 30;
  raider.load = 6;
  assert.equal(sim.flickRabbit(raider.id, -3000, 0), true);
  assert.equal(raider.state, 'air');
  assert.equal(raider.load, 0, 'a flicked rabbit drops what it stole');
  assert.ok(runUntil(sim, 4, () => raider.state !== 'air'));
  assert.notEqual(raider.state, 'gone', 'one flick in the middle of town does not get rid of it');
  // A raider takes three flicks before it gives up...
  for (let i = 0; i < 2; i++) {
    raider.state = 'run';
    sim.flickRabbit(raider.id, 0, 3000);
    runUntil(sim, 4, () => raider.state !== 'air');
  }
  assert.equal(raider.leaving, true, 'three flicks and it gives up');
  // ...but one flicked clean out of the meadow is gone at once.
  const other = raidTonight(12, ['raider']);
  assert.ok(runUntil(other, 10, () => other.rabbits.some(active)));
  const r = other.rabbits.find(active);
  r.state = 'run'; r.hop = null; r.x = BOUNDS.minX + 60;
  other.flickRabbit(r.id, -3000, 0);
  assert.ok(runUntil(other, 4, () => r.state !== 'air'));
  assert.equal(r.state, 'gone');
  bruiser.state = 'run';
  assert.equal(sim.flickRabbit(bruiser.id, 3000, 0), false, 'bruisers are too heavy to flick');
  assert.notEqual(bruiser.state, 'air');
});

test('a wrecked building is a ruin that its frogs rebuild', () => {
  const sim = new Sim(12);
  sim.town.day = 6; sim.town.clock = 0.1 * DAY;
  const larder = built(sim, 'larder', 7, 9);
  const f = alive(sim).find((x) => x.stage === 'adult');
  sim.useBuilding(f, larder);
  run(sim, 5);
  wreck(sim, larder);
  assert.equal(larder.built, false);
  assert.equal(larder.ruin, true);
  assert.ok(runUntil(sim, DAY, () => larder.built), 'the larder should be mended within a day');
  assert.ok(!larder.ruin);
  assert.ok(sim.drainEvents().some((e) => e.type === 'built' && e.repaired));
});

test('a raid survives saving: the rabbits, the bell and the snares come back as they were', () => {
  const sim = raidTonight(13, ['raider', 'scout', 'raider'], (s) => built(s, 'bell', 10, 10));
  run(sim, 12);
  sim.ringBell(true);
  run(sim, 2);
  const copy = new Sim(sim.seed, JSON.parse(JSON.stringify(sim.save())));
  assert.equal(copy.raid.stage, 'on');
  assert.equal(copy.raid.bell, true);
  assert.deepEqual(copy.raid.kinds, sim.raid.kinds);
  const live = sim.rabbits.filter((r) => r.state !== 'gone');
  assert.ok(live.length > 0);
  assert.equal(copy.rabbits.length, live.length);
  for (const [a, b] of live.map((r, i) => [r, copy.rabbits[i]])) {
    assert.equal(b.kind, a.kind);
    assert.equal(b.hp, a.hp);
    assert.equal(Math.round(b.x), Math.round(a.x));
  }
  assert.ok(runUntil(copy, 200, () => !copy.raid), 'the loaded raid plays out and ends');
});

test('a dead rabbit can be picked up, carried, dropped, thrown out or sunk in a pond', () => {
  const sim = raidTonight(14, ['raider', 'raider']);
  assert.ok(runUntil(sim, 10, () => sim.rabbits.filter(active).length === 2));
  const [a, b] = sim.rabbits;
  for (const r of [a, b]) { r.state = 'dead'; r.dead = sim.town.day; r.hop = null; r.z = 0; }
  // Carried to the grass below the stump and put down: it lies where it was dropped.
  const stump = rect(sim.town.buildings[0]);
  const gx = stump.mx, gy = stump.y1 + 90;
  assert.equal(sim.holdRabbit(a.id), true);
  sim.carryRabbit(a.id, gx, gy, 90);
  run(sim, 0.5);
  assert.equal(a.state, 'dead');
  assert.equal(Math.round(a.x), Math.round(gx));
  sim.letGoRabbit(a.id, 0, 0, false);
  assert.ok(runUntil(sim, 3, () => a.state !== 'air'));
  assert.equal(a.state, 'dead');
  assert.ok(Math.abs(a.x - gx) < 1 && Math.abs(a.y - gy) < 1);
  // Thrown hard off the side of the meadow: gone.
  sim.holdRabbit(a.id);
  sim.carryRabbit(a.id, BOUNDS.minX + 40, 700, 90);
  sim.letGoRabbit(a.id, -3000, 0, true);
  assert.ok(runUntil(sim, 4, () => a.state !== 'air'));
  assert.equal(a.state, 'gone');
  // Dropped in a pond: it sinks.
  const pond = sim.world.ponds[0];
  sim.holdRabbit(b.id);
  sim.carryRabbit(b.id, pond.cx, pond.cy, 90);
  sim.letGoRabbit(b.id, 0, 0, false);
  assert.ok(runUntil(sim, 3, () => b.state !== 'air'));
  assert.equal(b.state, 'gone');
});

// ---- the scout before a raid ----

// A town warned this evening of a raid tomorrow, with its frogs kept away from the edges.
function scouted(seed) {
  const sim = new Sim(seed);
  sim.town.day = 8; sim.town.clock = 0.76 * DAY;
  sim.raids.n = 1; sim.raids.next = 9;
  sim.update(DT);
  assert.ok(sim.raid && sim.raid.warned, 'the warning should have come');
  return { sim, scout: sim.rabbits.find((r) => r.state === 'watch') };
}

test('the scout comes and goes, and never just stands there', () => {
  for (const seed of [4, 5, 6]) {
    const { sim, scout } = scouted(seed);
    assert.ok(scout.hidden, 'it starts in the woods');
    let still = 0, longest = 0, x = 0, y = 0, visits = 0, was = true;
    while (sim.raid && sim.raid.stage === 'coming') {
      sim.update(DT);
      if (was && !scout.hidden) visits++;
      was = scout.hidden;
      still = scout.hidden || scout.x !== x || scout.y !== y ? 0 : still + DT;
      x = scout.x; y = scout.y;
      longest = Math.max(longest, still);
    }
    assert.ok(visits >= 3, `seed ${seed}: it peeped out ${visits} times`);
    assert.ok(longest < 13, `seed ${seed}: it sat still for ${longest.toFixed(1)} seconds`);
    run(sim, 6);
    assert.ok(!sim.rabbits.some((r) => r.state === 'watch'), 'and it is off once the raid is on');
  }
});

test('a tap, a swipe or a thrown frog sends the scout packing', () => {
  for (const [i, scare] of [(sim, r) => sim.pokeRabbit(r.id), (sim, r) => sim.flickRabbit(r.id, 900, 0)].entries()) {
    const { sim, scout } = scouted(4 + i);
    assert.equal(scare(sim, scout), false, 'it cannot be reached in the woods');
    assert.ok(runUntil(sim, 60, () => scout.peek.phase === 'sit'));
    sim.drainEvents();
    assert.ok(scare(sim, scout));
    assert.ok(sim.drainEvents().some((e) => e.type === 'scoutOff'));
    assert.ok(runUntil(sim, 5, () => scout.state === 'gone'), 'it should bolt');
  }
});

test('no raid, no scout: one left over from a fallen town or an older save goes home', () => {
  const { sim, scout } = scouted(7);
  assert.ok(runUntil(sim, 60, () => scout.peek.phase === 'sit'));
  const data = JSON.parse(JSON.stringify(sim.save()));
  const again = new Sim(7, data);
  assert.equal(again.rabbits.find((r) => r.state === 'watch').peek.phase, 'sit', 'a save keeps it where it was');
  // As older versions left it: out in the open with no plan, and the raid called off.
  data.rabbits.raid = null;
  data.rabbits.raids.off = true;
  for (const r of data.rabbits.rabbits) { delete r.peek; delete r.hidden; delete r.scared; }
  const old = new Sim(7, data), r = old.rabbits.find((q) => q.state === 'watch');
  assert.ok(runUntil(old, 10, () => r.state === 'gone'), 'it should go home');
});
