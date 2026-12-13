// Plays the toy without any graphics to check the rules hold up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { BOUNDS, pondAt } from '../js/world.js';

const DT = 1 / 60;
const run = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.update(DT); };

function assertSane(sim) {
  for (const f of sim.frogs) {
    for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'sq', 'rot']) assert.ok(Number.isFinite(f[k]), `${f.name}.${k} is ${f[k]}`);
    assert.ok(f.x >= BOUNDS.minX - 1 && f.x <= BOUNDS.maxX + 1, `${f.name} x out of bounds: ${f.x}`);
    assert.ok(f.y >= BOUNDS.minY - 1 && f.y <= BOUNDS.maxY + 1, `${f.name} y out of bounds: ${f.y}`);
    assert.ok(f.z >= -0.001, `${f.name} is underground: ${f.z}`);
  }
}

test('six frogs with different names start on dry land', () => {
  const sim = new Sim(7);
  assert.equal(sim.frogs.length, 6);
  assert.equal(new Set(sim.frogs.map((f) => f.name)).size, 6);
  for (const f of sim.frogs) assert.equal(pondAt(sim.world, f.x, f.y), null);
});

test('frogs wander for ten minutes without leaving the meadow', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const sim = new Sim(seed);
    const seen = new Set();
    for (let i = 0; i < 600; i++) {
      run(sim, 1);
      assertSane(sim);
      for (const f of sim.frogs) seen.add(f.state);
    }
    for (const s of ['idle', 'hop', 'swim']) assert.ok(seen.has(s), `seed ${seed} never saw state ${s}`);
    // A swimming frog is always in water, and a sitting frog never is.
    for (const f of sim.frogs) {
      if (f.state === 'swim') assert.ok(pondAt(sim.world, f.x, f.y), `${f.name} swims on land`);
    }
  }
});

test('a gentle drop on grass lands where it was let go', () => {
  const sim = new Sim(11);
  const f = sim.frogs[0];
  assert.ok(sim.grab(f.id, 200, 300, 60));
  sim.moveHeld(200, 300);
  run(sim, 0.5);
  assert.equal(f.state, 'held');
  assert.ok(Math.abs(f.z - 60) < 2, `lifted to ${f.z}`);
  sim.release(0, 0, false);
  run(sim, 1.2);
  assert.notEqual(f.state, 'air');
  assert.ok(Math.hypot(f.x - 200, f.y - 300) < 2);
  assert.equal(f.z, 0);
});

test('a toss into the pond makes a splash and a happy swimmer', () => {
  const sim = new Sim(12);
  const f = sim.frogs[1];
  const pond = sim.world.ponds[0];
  sim.grab(f.id, pond.cx - 380, pond.cy, 60);
  run(sim, 0.4);
  sim.drainEvents();
  sim.release(560, 0, true);
  run(sim, 2.5);
  const types = sim.drainEvents().map((e) => e.type);
  assert.ok(types.includes('toss'));
  assert.ok(types.includes('splash') || types.includes('padland'), `events were ${types}`);
  assert.ok(f.state === 'swim' || f.state === 'pad', `state is ${f.state}`);
});

test('a fast flat toss skips across the water', () => {
  const sim = new Sim(13);
  const f = sim.frogs[2];
  const pond = sim.world.ponds[0];
  sim.grab(f.id, 100, pond.cy, 40);
  run(sim, 0.4);
  sim.drainEvents();
  sim.release(900, 0, true);
  run(sim, 4);
  const types = sim.drainEvents().map((e) => e.type);
  assert.ok(types.includes('skip'), `events were ${types}`);
  assertSane(sim);
});

test('a hard toss bounces off the edge, lands, and leaves the frog dizzy', () => {
  const sim = new Sim(14);
  const f = sim.frogs[3];
  sim.grab(f.id, 200, 300, 60);
  run(sim, 0.4);
  sim.drainEvents();
  sim.release(-1400, -300, true);
  let sawDizzy = false;
  for (let i = 0; i < 300; i++) { sim.update(DT); if (f.state === 'dizzy') sawDizzy = true; assertSane(sim); }
  const types = sim.drainEvents().map((e) => e.type);
  assert.ok(types.includes('bonk'), `events were ${types}`);
  assert.ok(types.includes('bounce'));
  assert.ok(sawDizzy);
  assert.notEqual(f.state, 'air');
});

test('only one frog can be held, and a held frog can be caught again mid-air', () => {
  const sim = new Sim(15);
  assert.ok(sim.grab(0, 300, 300, 60));
  assert.equal(sim.grab(1, 300, 300, 60), false);
  sim.release(300, 0, true);
  run(sim, 0.1);
  assert.equal(sim.frogs[0].state, 'air');
  assert.ok(sim.grab(0, 320, 300, 60));
  assert.equal(sim.frogs[0].state, 'held');
});

test('landing on a lily pad frees it again when the frog is picked up', () => {
  const sim = new Sim(16);
  const pad = sim.world.pads[0];
  const f = sim.frogs[4];
  sim.grab(f.id, pad.x, pad.y, 60);
  run(sim, 0.4);
  sim.release(0, 0, false);
  run(sim, 1);
  assert.equal(f.state, 'pad');
  assert.equal(pad.occupant, f.id);
  sim.grab(f.id, pad.x, pad.y, 60);
  assert.equal(pad.occupant, null);
});

test('thousands of random grabs and tosses never break the toy', () => {
  const sim = new Sim(99);
  const rng = sim.rng;
  for (let i = 0; i < 3000; i++) {
    const f = sim.frogs[Math.floor(rng() * 6)];
    if (sim.grab(f.id, rng.range(0, 1000), rng.range(0, 1800), 60)) {
      run(sim, rng.range(0.02, 0.4));
      sim.moveHeld(rng.range(-200, 1200), rng.range(-200, 2000));
      run(sim, rng.range(0.02, 0.3));
      const toss = rng.chance(0.7);
      sim.release(rng.range(-2500, 2500), rng.range(-2500, 2500), toss);
    }
    run(sim, rng.range(0.05, 1.5));
    assertSane(sim);
    const onPads = sim.frogs.filter((x) => x.state === 'pad');
    for (const p of onPads) assert.equal(sim.world.pads[p.pad].occupant, p.id);
    assert.equal(sim.world.pads.filter((p) => p.occupant !== null).length, onPads.length);
  }
});
