// Decorations: where they unlock, how they lift moods, and each one's little touch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY, KINDS, BUILDABLE, SIZES, addBuilding, rect, unlocked } from '../js/town.js';
import { decoNear, decorations } from '../js/progress.js';
import { updateNeeds } from '../js/life.js';
import { updateHealth } from '../js/health.js';
import { nearOwl } from '../js/rabbits.js';

const DT = 1 / 60;
const NEW = ['bench', 'dew', 'ring', 'owl', 'chimes', 'statue', 'picket', 'pinwheels', 'lilytub', 'arch', 'topiary', 'hammock', 'fairylights', 'gnome', 'sundial', 'blossom'];
const built = (sim, kind, cx, cy) => { const b = addBuilding(sim.town, kind, cx, cy, true); sim.refreshBoxes(); return b; };
const at = (f, b) => { const c = rect(b); f.x = c.mx; f.y = c.my + 10; };

test('the new decorations are buildable, and come as the town grows', () => {
  for (const k of NEW) {
    assert.ok(BUILDABLE.includes(k) && KINDS[k].deco, k);
    assert.ok(SIZES.some((s) => s.unlocks.includes(k)), `${k} never unlocks`);
  }
  const sim = new Sim(2);
  assert.ok(unlocked(sim.town, 'bench'));
  assert.ok(!unlocked(sim.town, 'ring') && !unlocked(sim.town, 'statue'));
  sim.town.size = 1;
  assert.ok(unlocked(sim.town, 'dew') && unlocked(sim.town, 'ring') && unlocked(sim.town, 'owl'));
  sim.town.size = 2;
  assert.ok(unlocked(sim.town, 'chimes') && unlocked(sim.town, 'statue'));
});

test('more decorations lift moods a little more, a statue counts twice and reaches further', () => {
  const sim = new Sim(3);
  const f = sim.frogs[0];
  const first = built(sim, 'flowers', 3, 3);
  at(f, first);
  assert.equal(decoNear(sim, f).mood, 0.08);
  built(sim, 'bench', 4, 3);
  assert.equal(decoNear(sim, f).mood, 0.12);
  built(sim, 'dew', 3, 4); built(sim, 'owl', 5, 3);
  assert.equal(decoNear(sim, f).mood, 0.15);
  // On its own, a statue counts as two, from further off than other decorations.
  const lone = new Sim(3);
  const g = lone.frogs[0];
  const st = built(lone, 'statue', 10, 3);
  const c = rect(st);
  g.x = c.mx + 200; g.y = c.my;
  assert.equal(decoNear(lone, g).mood, 0.12);
  g.x = c.mx + 260;
  assert.equal(decoNear(lone, g).mood, 0);
});

test('a dew bowl keeps nearby frogs damp for longer', () => {
  const dryness = (withBowl) => {
    const sim = new Sim(4);
    sim.town.weather = { kind: 'clear', from: 0, to: 0 };
    const f = sim.frogs[0];
    const b = withBowl ? built(sim, 'dew', 4, 3) : null;
    f.wet = 1;
    f.near = b ? { dew: b.id } : {};
    for (let i = 0; i < 60 * 20; i++) updateHealth(sim, DT);
    return f.wet;
  };
  assert.ok(dryness(true) > dryness(false));
});

test('a sit by a bench rests a frog; dancing in a fairy ring is fun', () => {
  const sim = new Sim(5);
  const f = sim.frogs[0];
  const bench = built(sim, 'bench', 4, 3);
  const ring = built(sim, 'ring', 8, 3);
  f.state = 'idle'; f.sit = true; f.rest = 0.5; f.fun = 0;
  at(f, bench); f.companyT = 0;
  for (let i = 0; i < 60 * 10; i++) updateNeeds(sim, f, DT);
  assert.ok(f.rest > 0.5, `rest ${f.rest}`);
  const c = rect(ring);
  f.x = c.mx; f.y = c.my; f.sit = false; f.companyT = 0;
  updateNeeds(sim, f, DT);
  assert.ok(f.fun >= 0.15);
});

test('idle frogs find their way into a fairy ring to dance', () => {
  const sim = new Sim(6);
  sim.town.size = 1;
  const pond = sim.world.ponds[0];
  const cx = Math.round((pond.cx - 50) / 50), cy = Math.round((pond.cy - 430) / 50);
  built(sim, 'ring', cx, cy);
  let danced = 0;
  for (let i = 0; i < 60 * 90; i++) {
    sim.update(DT);
    if (i % 60 === 0) danced += sim.frogs.filter((f) => f.near?.ring !== undefined).length;
    for (const f of sim.frogs) f.food = Math.max(f.food, 0.8);
  }
  assert.ok(danced > 0, 'nobody went dancing');
});

test('rabbits are nervous near an owl totem', () => {
  const sim = new Sim(7);
  const owl = built(sim, 'owl', 10, 10);
  const c = rect(owl);
  assert.ok(nearOwl(sim, { x: c.mx + 60, y: c.my }));
  assert.ok(!nearOwl(sim, { x: c.mx + 400, y: c.my }));
});

test('wind chimes help frogs asleep in houses nearby to rest', () => {
  const rested = (withChimes) => {
    const sim = new Sim(8);
    sim.town.clock = 0.9 * DAY;
    const house = built(sim, 'house', 4, 3);
    const chimes = withChimes ? built(sim, 'chimes', 6, 3) : null;
    const f = sim.frogs[0];
    f.home = house.id; house.residents = [f.id];
    at(f, house); f.state = 'inside'; f.rest = 0.2;
    f.near = chimes ? { chimes: chimes.id } : {};
    f.companyT = 99;
    for (let i = 0; i < 60 * 5; i++) sim.update(DT);
    return f.rest;
  };
  assert.ok(rested(true) > rested(false));
});

test('five decorations make a picture-pretty town', () => {
  const sim = new Sim(9);
  sim.update(DT);
  for (const [k, x] of [['bench', 2], ['flowers', 4], ['bench', 6], ['flowers', 8], ['bench', 10]]) built(sim, k, x, 3);
  assert.equal(decorations(sim.town), 5);
  for (let i = 0; i < 90; i++) sim.update(DT);
  assert.ok(sim.progress.milestones.pretty);
});

test('three pickets count as one decoration, and a fence is not five of them', () => {
  const sim = new Sim(3), f = sim.frogs[0];
  const a = built(sim, 'picket', 3, 3); at(f, a);
  assert.equal(decoNear(sim, f).mood, 0);
  built(sim, 'picket', 4, 3); built(sim, 'picket', 5, 3);
  assert.equal(decoNear(sim, f).mood, 0.08);
  assert.equal(decorations(sim.town), 0);
});

test('a hammock is as good a rest as a bench', () => {
  const sim = new Sim(5), f = sim.frogs[0], b = built(sim, 'hammock', 4, 3);
  f.state = 'idle'; f.sit = true; f.rest = 0.5; at(f, b);
  for (let i = 0; i < 300; i++) updateNeeds(sim, f, DT);
  assert.ok(f.rest > 0.5);
});
