// Towns that last: clean water, wintering, old graves, and a past that does not weigh the town down.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { KINDS, DAY, addBuilding, capacity, storeFull } from '../js/town.js';
import { murkOf, dip, waterTick, skim, MURKY } from '../js/water.js';
import { checkup } from '../js/checkup.js';
import { rationTick, forTheTaking } from '../js/stores.js';
import { raidNow } from '../js/rabbits.js';
import { die, bury, freePlot, GRAVE_DAYS } from '../js/lives.js';

const run = (sim, secs) => { for (let i = 0; i < secs * 60; i++) sim.update(1 / 60); };
const put = (sim, kind, cx, cy) => { const b = addBuilding(sim.town, kind, cx, cy); b.built = true; b.progress = 1; sim.refreshBoxes(); return b; };
const types = (sim) => sim.drainEvents().map((e) => e.type);

test('a small town\'s pond stays clean, and a crowd turns it murky', () => {
  const day = (sim, dips) => { for (let i = 0; i < dips; i++) { dip(sim, sim.frogs[i % 6], sim.world.ponds[0]); waterTick(sim, DAY / dips); } };
  const small = new Sim(1), big = new Sim(1);
  for (let d = 0; d < 6; d++) { day(small, 20); day(big, 90); }
  assert.ok(murkOf(small.town, 0) < 0.05, `small town ${murkOf(small.town, 0)}`);
  assert.ok(murkOf(big.town, 0) >= MURKY, `big town ${murkOf(big.town, 0)}`);
  assert.equal(types(big).filter((t) => t === 'murky').length, 1, 'the player is told once');
});

test('only dirty water gives pond rot, and only that pond', () => {
  const sim = new Sim(1), [a, b] = sim.world.ponds;
  assert.equal(dip(sim, sim.frogs[0], a), 0);
  sim.town.murk = [0.9, 0];
  assert.ok(dip(sim, sim.frogs[0], a) > 0.02);
  assert.equal(dip(sim, sim.frogs[0], b), 0);
});

test('a pond keeper goes to the bank and cleans a foul pond', () => {
  const sim = new Sim(3);
  sim.town.size = 1;
  sim.town.murk = [0.8, 0];
  sim.town.flies = 15;
  const hut = put(sim, 'hut', 9, 11);
  assert.equal(sim.useBuilding(sim.frogs[0], hut), 'job');
  sim.town.clock = 0.06 * DAY;
  run(sim, 0.5 * DAY);
  const n = types(sim).filter((t) => t === 'skim').length;
  assert.ok(n >= 4, `only ${n} sweeps in half a day`);
  assert.ok(murkOf(sim.town, 0) < 0.8 - 0.12 - n * 0.02, `still ${murkOf(sim.town, 0)}`);
  sim.town.murk = [0.23, 0]; sim.town.warned = [true, false];
  skim(sim, 0);
  assert.ok(types(sim).includes('cleared'));
});

test('water survives a save, and towns saved before it start clean', () => {
  const sim = new Sim(4);
  sim.town.murk = [0.5, 0.2]; sim.town.warned = [true];
  const data = JSON.parse(JSON.stringify(sim.save()));
  assert.deepEqual(new Sim(4, data).town.murk, [0.5, 0.2]);
  delete data.town.murk; delete data.town.warned; data.town.taint = 40;
  const old = new Sim(4, data);
  assert.equal(murkOf(old.town, 0), 0);
  run(old, 2);
});

test('the stump says what the town is short of', () => {
  const sim = new Sim(5);
  sim.town.size = 1; sim.town.day = 9;
  const of = (id) => checkup(sim).find((c) => c.id === id);
  assert.equal(of('beds').ok, false);
  assert.equal(of('stores').ok, false);
  put(sim, 'larder', 3, 3);
  for (const x of [6, 9, 12]) put(sim, 'house', x, 3);
  assert.equal(of('beds').ok, true);
  assert.equal(of('stores').ok, true);
  assert.equal(of('water').ok, true);
  sim.town.murk = [0.6, 0];
  assert.match(of('water').text, /murky.*pond hut/);
});

test('a larder can be made bigger, and keeps all it holds overnight', () => {
  const sim = new Sim(6);
  sim.town.size = 2; sim.town.reeds = 40;
  const b = put(sim, 'larder', 3, 3), before = capacity(sim.town, 'flies');
  assert.equal(sim.enlarge(b.id), true);
  assert.equal(capacity(sim.town, 'flies'), before + 60);
  assert.equal(sim.town.reeds, 24);
  sim.town.flies = 100; sim.town.clock = DAY - 0.02;
  sim.drainEvents();
  run(sim, 0.1);
  assert.equal(sim.drainEvents().find((e) => e.type === 'dawn').spoiled, 0);
});

test('a grave a season old makes way in a full graveyard, and a new one does not', () => {
  const sim = new Sim(7), yard = put(sim, 'graveyard', 3, 3), base = sim.frogs[0];
  const lay = (day) => {
    sim.town.day = day;
    const f = sim.addFrog({ ...sim.save().frogs[1], id: sim.frogs.length, name: `Old ${sim.frogs.length}`, partner: null, kids: [], parents: [base.id], job: null, home: null });
    die(sim, f, 'old');
    return bury(sim, f, yard) ? f : null;
  };
  const first = lay(5);
  for (let i = 1; i < KINDS.graveyard.plots; i++) lay(6);
  assert.equal(freePlot(yard, sim), -1);
  assert.equal(lay(4 + GRAVE_DAYS), null, 'too soon');
  const next = lay(5 + GRAVE_DAYS);
  assert.ok(next, 'a season on there is room');
  assert.equal(yard.graves[0], next.id);
  assert.equal(yard.graves.length, KINDS.graveyard.plots);
  assert.equal(yard.past, 1);
  assert.equal(first.grave.past, true);
});

test('long-gone frogs take little room in a save and no time in the day', () => {
  const sim = new Sim(8), yard = put(sim, 'graveyard', 3, 3), f = sim.frogs[2];
  sim.bonds['2-3'] = 0.5; sim.bonds['0-1'] = 0.5;
  die(sim, f, 'old'); bury(sim, f, yard);
  run(sim, 1);
  assert.ok(sim.frogs.includes(f) && !sim.here.includes(f));
  const data = JSON.parse(JSON.stringify(sim.save())), kept = data.frogs[2];
  assert.ok(JSON.stringify(kept).length < JSON.stringify(data.frogs[1]).length * 0.55);
  assert.equal(data.bonds['2-3'], undefined);
  assert.ok(data.bonds['0-1'] !== undefined);
  const again = new Sim(8, data), g = again.frogs[2];
  for (const k of ['name', 'pattern', 'gen', 'state']) assert.equal(g[k], f[k], k);
  assert.deepEqual(g.traits, f.traits);
  assert.equal(g.dead.cause, 'old');
  assert.equal(g.grave.b, yard.id);
  assert.ok(!again.here.includes(g));
  run(again, 2);
});

test('a farm only says the store is full while it is', () => {
  const sim = new Sim(2), b = put(sim, 'farm', 3, 3);
  b.stalled = true;
  sim.town.flies = capacity(sim.town, 'flies');
  assert.equal(storeFull(sim.town, b), true);
  sim.town.flies -= 5;
  assert.equal(storeFull(sim.town, b), false);
});

test('a town with nothing to eat dwindles rather than dying in a day', () => {
  const lost = [];
  const sim = new Sim(9);
  sim.town.day = 6;
  const start = sim.town.day;
  while (sim.here.some((f) => !f.dead) && sim.town.day < start + 9) {
    sim.town.flies = 0;
    run(sim, 5);
    for (const e of sim.drainEvents()) if (e.type === 'death' || e.type === 'left') lost.push(sim.town.day - start + sim.town.clock / DAY);
  }
  assert.ok(lost.length >= 4, 'hunger still costs the town dear');
  assert.ok(lost[0] > 2, `the first lost after ${lost[0].toFixed(1)} days`);
  assert.ok(lost[3] - lost[0] > 0.9, `four gone within ${(lost[3] - lost[0]).toFixed(2)} days`);
});

test('a town that will run out before spring goes on short rations, and says so once', () => {
  const sim = new Sim(11);
  put(sim, 'larder', 3, 3);
  sim.town.day = 17; sim.town.clock = 0.1 * DAY;
  sim.town.flies = 55; rationTick(sim);
  assert.equal(sim.town.thrift, false);
  sim.town.flies = 10; rationTick(sim); rationTick(sim);
  assert.equal(sim.town.thrift, true);
  assert.equal(types(sim).filter((t) => t === 'rationing').length, 1);
  assert.match(checkup(sim).find((c) => c.id === 'stores').text, /Only 10 flies for 6 frogs/);
  sim.town.day = 21; rationTick(sim);
  assert.equal(sim.town.thrift, false, 'spring ends it');
});

test('the stump warns of an empty larder before winter, however big it is', () => {
  const sim = new Sim(11);
  put(sim, 'larder', 3, 3); put(sim, 'larder', 6, 3);
  sim.town.day = 14; sim.town.flies = 5;
  assert.match(checkup(sim).find((c) => c.id === 'stores').text, /Winter is near, with only 5 flies/);
});

test('one raid cannot empty a full larder', () => {
  const sim = new Sim(12);
  sim.town.size = 2; sim.town.day = 12;
  for (const x of [3, 6, 9]) put(sim, 'larder', x, 3);
  sim.town.flies = 120;
  raidNow(sim);
  assert.equal(sim.raid.most, 30);
  sim.raid.stolen = 30;
  assert.equal(forTheTaking(sim), 0);
  for (let i = 0; i < 120 && sim.raid; i++) run(sim, 1);
  assert.equal(sim.raid, null, 'they go home');
  assert.ok(sim.town.flies > 80, `only ${sim.town.flies} left`);
});

test('the cough goes no faster through a crowd than from one frog to the next', () => {
  // One coughing frog standing in a tight crowd of thirty, for a minute, in several towns.
  let caught = 0;
  for (let seed = 20; seed < 26; seed++) {
    const sim = new Sim(seed), like = sim.save().frogs[1];
    for (let i = 0; i < 25; i++) sim.addFrog({ ...like, id: sim.frogs.length, name: `Crowd ${i}`, partner: null, kids: [], job: null, home: null });
    sim.town.flies = 15;
    sim.frogs[0].ill = { kind: 'cough', t: 0, cure: 0, dosed: false };
    for (let i = 0; i < 60 * 60; i++) {
      for (const f of sim.frogs) if (f.state === 'idle') { f.x = 300 + (f.id % 6) * 8; f.y = 500 + Math.floor(f.id / 6) * 8; }
      sim.update(1 / 60);
    }
    caught += sim.frogs.filter((f) => f.ill?.kind === 'cough').length - 1;
  }
  assert.ok(caught <= 9, `${caught} caught it in six minutes`);
});
