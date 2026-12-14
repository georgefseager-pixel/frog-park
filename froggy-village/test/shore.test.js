// Frogs climbing out of a pond: a building on the bank must never leave one stuck at the water's edge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY, addBuilding, rect } from '../js/town.js';
import { pondEdge, pondAt } from '../js/world.js';

const DT = 1 / 60;

test('a frog swimming home at bedtime gets out even with a house right on the bank', () => {
  const sim = new Sim(3);
  const p = sim.world.ponds[0];
  // A house over the spot where a frog leaving the bottom of the pond would land.
  const land = pondEdge(p, Math.PI / 2, 1.3);
  const home = addBuilding(sim.town, 'house', Math.floor(land.x / 50) - 1, Math.floor(land.y / 50) - 1, true);
  sim.refreshBoxes();
  const r = rect(home);
  assert.ok(land.x > r.x0 && land.x < r.x1 && land.y > r.y0 && land.y < r.y1, 'the house covers the landing spot');
  // Everyone else stays out of the way; one frog lives in the house and is in the water below it.
  for (const o of sim.frogs) { o.x = 150; o.y = 300; o.state = 'idle'; o.t = 999; }
  const f = sim.frogs[0];
  assert.equal(sim.useBuilding(f, home, true), "home");
  const start = pondEdge(p, Math.PI / 2, 0.85);
  f.x = start.x; f.y = start.y;
  sim.enterSwim(f, p, 0);
  sim.town.clock = DAY * 0.75;
  let out = false;
  for (let i = 0; i < 60 * 60 && !out; i++) {
    sim.update(DT);
    for (const o of sim.frogs) if (o !== f) o.t = 999;
    out = f.state === 'inside' || (!pondAt(sim.world, f.x, f.y) && f.state !== 'swim' && Math.hypot(f.x - start.x, f.y - start.y) > 80);
  }
  assert.ok(out, `still at the water's edge: ${f.state} at ${Math.round(f.x)},${Math.round(f.y)}`);
});
