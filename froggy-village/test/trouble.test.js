// Trouble: seasons and weather, dry skin, illness and the clinic, cold nights,
// lightning, frail frogs and unhappy frogs leaving town. Run without any drawing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY, addBuilding, rect, KINDS } from '../js/town.js';
import { pondAt } from '../js/world.js';
import { seasonOf, rollWeather, weatherNow, SEASON } from '../js/seasons.js';
import { catchIll, recover, strike, ILLS, admit } from '../js/health.js';
import { playerStep, carelessStep } from './player.js';

const DT = 1 / 60;
const run = (sim, seconds, each) => { for (let i = 0; i < seconds * 60; i++) { each?.(); sim.update(DT); } };
const built = (sim, kind, cx, cy) => { const b = addBuilding(sim.town, kind, cx, cy, true); sim.refreshBoxes(); return b; };
const alive = (sim) => sim.frogs.filter((f) => !f.dead);
const keepFed = (sim) => { for (const f of alive(sim)) f.food = Math.max(f.food, 0.8); };
const fine = (sim) => { sim.town.weather = { kind: 'clear', from: 0, to: 0 }; sim.town.dry = 0; };
// Jumps the town to a day of the year, at dawn.
const goTo = (sim, day) => { sim.town.day = day; sim.town.clock = 0.04 * DAY; sim.setFrozen(seasonOf(day) === 'winter'); fine(sim); };

test('the year turns: four seasons of five days, and winter grows nothing', () => {
  assert.deepEqual([1, 5, 6, 10, 11, 15, 16, 20, 21].map(seasonOf),
    ['spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter', 'winter', 'spring']);
  assert.equal(SEASON.winter.flies, 0);
  assert.equal(SEASON.winter.herbs, 0);
  assert.equal(SEASON.winter.lay, false);
  // Winter comes on its own as the days pass, and the ponds freeze.
  const sim = new Sim(3);
  sim.town.day = 15; sim.town.clock = DAY - 2;
  run(sim, 4);
  assert.equal(sim.town.day, 16);
  assert.equal(sim.world.frozen, true);
  const pond = sim.world.ponds[0];
  assert.equal(pondAt(sim.world, pond.cx, pond.cy), null, 'a frozen pond is ground to walk on');
  assert.ok(sim.drainEvents().some((e) => e.type === 'season' && e.season === 'winter'));
});

test('weather suits the season, and the same town always gets the same weather', () => {
  const seen = new Set();
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const town = { day: 1, dry: 0 };
    for (let day = 1; day <= 80; day++) {
      town.day = day;
      const again = rollWeather(seed, { day, dry: town.dry });
      const w = rollWeather(seed, town);
      assert.equal(w.kind, again.kind);
      seen.add(w.kind);
      const s = seasonOf(day);
      if (day <= 2) assert.equal(w.kind, 'clear', 'the first two days are fine');
      if (w.kind === 'snow') assert.equal(s, 'winter');
      if (w.kind === 'drought' || w.kind === 'heat') assert.equal(s, 'summer');
      if (s === 'winter') assert.ok(['clear', 'snow', 'fog'].includes(w.kind), `${w.kind} in winter`);
    }
  }
  for (const k of ['clear', 'rain', 'storm', 'fog', 'snow']) assert.ok(seen.has(k), `no ${k} in six towns over four years`);
});

test('a frog whose skin is drying goes for a dip, and rain wets it where it stands', () => {
  const sim = new Sim(5);
  fine(sim);
  const f = sim.frogs[0];
  f.wet = 0.1;
  let swam = false;
  for (let i = 0; i < 120 * 60 && f.wet < 0.8; i++) { sim.update(DT); keepFed(sim); fine(sim); if (f.state === 'swim') swam = true; }
  assert.ok(swam, 'it never went into the pond');
  assert.ok(f.wet >= 0.8, `still dry: ${f.wet.toFixed(2)}`);
  // Rain.
  const g = sim.frogs[1];
  g.wet = 0.5;
  sim.town.weather = { kind: 'rain', from: 0, to: 1 };
  assert.equal(weatherNow(sim.town), 'rain');
  const before = g.wet;
  run(sim, 6, () => { if (g.state === 'swim' || g.state === 'pad') g.wet = before; });
  assert.ok(g.wet > before || g.state !== 'idle', 'rain did not wet it');
});

test('when the ponds freeze, frogs dry out unless there is a well', () => {
  for (const well of [false, true]) {
    const sim = new Sim(8);
    goTo(sim, 17);
    for (const h of [[2, 4], [5, 4], [8, 4]]) built(sim, 'house', ...h);
    if (well) built(sim, 'well', 11, 8);
    for (const f of sim.frogs) f.wet = 0.3;
    let drank = 0;
    for (let i = 0; i < 3 * DAY * 60; i++) {
      sim.update(DT); keepFed(sim); fine(sim);
      for (const e of sim.drainEvents()) if (e.type === 'drink') drank++;
    }
    const driest = Math.min(...alive(sim).map((f) => f.wet));
    if (well) {
      assert.ok(drank >= 3, `only ${drank} trips to the well`);
      assert.ok(driest > 0.1, `a frog is parched beside a well: ${driest.toFixed(2)}`);
    } else {
      assert.equal(drank, 0);
      assert.ok(driest < 0.05, `no frog dried out with no water: ${driest.toFixed(2)}`);
      assert.ok(sim.frogs.some((f) => f.health < 0.9 && f.harm && f.harm.dry > 0), 'dry skin did no harm');
    }
  }
});

test('the sniffles clear up with rest at home; pond rot does not get better by itself', () => {
  const sim = new Sim(5);
  fine(sim);
  built(sim, 'larder', 2, 8);
  const house = built(sim, 'house', 4, 4);
  const [a, b] = sim.frogs;
  b.traits = b.traits.filter((t) => t !== 'hardy');
  sim.useBuilding(a, house, true);
  assert.ok(catchIll(sim, a, 'sniffles'));
  assert.ok(catchIll(sim, b, 'rot'));
  assert.equal(catchIll(sim, b, 'cough'), false, 'one illness at a time');
  run(sim, 3 * DAY, () => { keepFed(sim); fine(sim); });
  assert.equal(a.ill, null, 'the sniffles never cleared');
  assert.ok(b.dead || (b.ill && b.ill.kind === 'rot'), 'pond rot went away on its own');
  assert.ok(b.dead || b.health < 0.55, `pond rot did little harm: ${b.health}`);
});

test('untreated pond rot kills; the clinic cures it with a nurse and a herb', () => {
  // Left alone.
  let sim = new Sim(6);
  let f = sim.frogs[0];
  f.traits = [];
  catchIll(sim, f, 'rot');
  run(sim, 7 * DAY, () => { keepFed(sim); fine(sim); });
  assert.ok(f.dead && f.dead.cause === 'rot', 'it should have died of pond rot');
  assert.ok(sim.chronicle.some((c) => c.kind === 'death' && /pond rot/.test(c.text)));

  // Taken to the clinic.
  sim = new Sim(6);
  fine(sim);
  const clinic = built(sim, 'clinic', 4, 4);
  const [sick, nurse, well] = sim.frogs;
  sick.traits = [];
  sim.town.herbs = 2;
  assert.equal(sim.wouldAccept(well, clinic), 'job');
  assert.equal(sim.useBuilding(nurse, clinic, true), 'job');
  catchIll(sim, sick, 'rot');
  assert.equal(sim.wouldAccept(sick, clinic), 'treat');
  assert.equal(sim.useBuilding(sick, clinic, true), 'treat');
  assert.equal(sick.ward, clinic.id);
  const seen = new Set();
  for (let i = 0; i < 2 * DAY * 60 && (sick.ill || sick.ward !== null); i++) {
    sim.update(DT); keepFed(sim); fine(sim);
    for (const e of sim.drainEvents()) seen.add(e.type);
  }
  assert.equal(sick.ill, null, 'the clinic did not cure it');
  assert.equal(sick.ward, null, 'it was never sent home');
  assert.equal(sim.town.herbs, 1, 'the cure takes one herb');
  for (const k of ['dose', 'better', 'discharged']) assert.ok(seen.has(k), `no ${k}`);
  assert.equal(clinic.patients.length, 0);
  assert.ok(nurse.skill.clinic > 0, 'the nurse learned nothing');
});

test('the clinic has two beds, takes the young, and is slow with no herbs', () => {
  const sim = new Sim(7);
  fine(sim);
  const clinic = built(sim, 'clinic', 4, 4);
  const [a, b, c, nurse] = sim.frogs;
  sim.useBuilding(nurse, clinic, true);
  for (const f of [a, b, c]) { f.traits = []; catchIll(sim, f, 'tummy'); }
  c.stage = 'froglet';
  assert.equal(sim.useBuilding(c, clinic, true), 'treat', 'a sick froglet may be treated');
  assert.equal(sim.useBuilding(a, clinic, true), 'treat');
  assert.equal(sim.useBuilding(b, clinic, true), 'full');
  assert.equal(sim.wouldAccept(a, clinic), 'same');
  // No herbs: after the time a dosed cure takes, they are still ill.
  sim.town.herbs = 0;
  run(sim, ILLS.tummy.cure * DAY * 1.3, () => { keepFed(sim); fine(sim); });
  assert.ok(a.ill && a.ill.cure < 0.6, 'cured without a herb as fast as with one');
  // Removing the clinic sends the patients out again.
  sim.remove(clinic.id);
  assert.equal(a.ward, null);
  assert.notEqual(a.state, 'inside');
});

test('hopping cough passes between frogs, and nobody gets it twice', () => {
  const sim = new Sim(9);
  fine(sim);
  const [a, b, c, d] = sim.frogs;
  for (const f of [a, b, c, d]) f.traits = [];
  catchIll(sim, a, 'cough');
  // Kept side by side for a while.
  for (let i = 0; i < 4 * DAY * 60 && !b.ill; i++) {
    sim.update(DT); keepFed(sim); fine(sim);
    a.health = 1;
    if (a.state === 'idle' || a.state === 'act') for (const o of [b, c, d]) if (o.state === 'idle' || o.state === 'act') { o.x = a.x + 20; o.y = a.y; }
    if (c.ill || d.ill) break;
  }
  assert.ok([b, c, d].some((o) => o.ill && o.ill.kind === 'cough'), 'no neighbour ever caught it');
  recover(sim, a, 'itself');
  assert.equal(catchIll(sim, a, 'cough'), false, 'caught the hopping cough twice');
});

test('a winter night out of doors does real harm; a bed keeps a frog safe', () => {
  const sim = new Sim(11);
  goTo(sim, 17);
  built(sim, 'well', 11, 8);
  const house = built(sim, 'house', 4, 4);
  const [homed, rough] = sim.frogs;
  for (const f of sim.frogs) f.traits = f.traits.filter((t) => t !== 'hardy');
  sim.useBuilding(homed, house, true);
  let chilled = false;
  for (let i = 0; i < DAY * 60; i++) {
    sim.update(DT); keepFed(sim); fine(sim);
    for (const f of alive(sim)) f.wet = Math.max(f.wet, 0.6);
    if (rough.cold) chilled = true;
  }
  assert.ok(chilled, 'the frog sleeping out was never cold');
  assert.ok(homed.health > 0.95, `the frog in bed was harmed: ${homed.health}`);
  assert.ok(rough.health < 0.8, `a night in the cold cost only ${(1 - rough.health).toFixed(2)}`);
  assert.ok(rough.harm.cold > 0.2);
});

test('lightning frazzles a frog right under it and leaves the rest alone', () => {
  const sim = new Sim(12);
  const [near, far] = sim.frogs;
  near.x = 300; near.y = 300; near.state = 'idle';
  far.x = 700; far.y = 500;
  strike(sim, 310, 300);
  assert.ok(Math.abs(near.health - 0.7) < 1e-9);
  assert.equal(near.state, 'dizzy');
  assert.equal(far.health, 1);
  const e = sim.drainEvents().find((x) => x.type === 'lightning');
  assert.deepEqual(e.hit, [near.id]);
});

test('old and sick frogs are too frail to throw', () => {
  let died = 0, hurt = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const sim = new Sim(seed);
    fine(sim);
    const f = sim.frogs[0];
    catchIll(sim, f, 'sniffles');
    sim.grab(f.id, f.x, f.y, 40);
    sim.moveHeld(f.x, 250, 120);
    sim.release(0, -700, true);
    run(sim, 6);
    if (f.dead) { died++; assert.equal(f.dead.cause, 'toss'); } else if (f.health < 1) hurt++;
    // A healthy frog thrown the same way is none the worse.
    const g = sim.frogs.find((o) => o !== f && o.stage === 'adult' && !o.ill);
    sim.grab(g.id, g.x, g.y, 40);
    sim.moveHeld(g.x, 250, 120);
    sim.release(0, -700, true);
    run(sim, 6, () => { g.ill = null; });
    assert.ok(!g.dead && !(g.harm && g.harm.toss), `seed ${seed}: a healthy frog was hurt by a throw`);
  }
  assert.ok(died >= 1 && died <= 20, `${died} of 40 died`);
  assert.ok(hurt >= 10, `only ${hurt} of 40 were hurt`);
});

test('a frog that stays miserable packs a bundle and leaves; a cheered-up one stays', () => {
  const sim = new Sim(13);
  fine(sim);
  const [glum, saved] = sim.frogs;
  const types = [];
  const collect = () => { for (const e of sim.drainEvents()) if (['restless', 'leaving', 'stayed', 'left'].includes(e.type)) types.push(`${e.type}:${e.id}`); };
  let cheer = false;
  for (let i = 0; i < 2.2 * DAY * 60 && !(glum.dead && types.includes(`stayed:${saved.id}`)); i++) {
    glum.mood = 0.02;
    if (!cheer) saved.mood = 0.02;
    if (saved.away) cheer = true;
    if (cheer) saved.mood = Math.max(saved.mood, 0.6);
    sim.update(DT); keepFed(sim); fine(sim);
    for (const f of alive(sim)) f.wet = Math.max(f.wet, 0.6);
    collect();
  }
  assert.ok(types.includes(`restless:${glum.id}`), 'no warning that it was thinking of leaving');
  assert.ok(types.includes(`leaving:${glum.id}`));
  assert.ok(types.includes(`left:${glum.id}`), `it never left: ${types}`);
  assert.equal(glum.state, 'gone');
  assert.equal(glum.dead.cause, 'left');
  assert.ok(sim.chronicle.some((c) => c.kind === 'left' && c.ids[0] === glum.id));
  assert.ok(types.includes(`stayed:${saved.id}`), 'the cheered-up frog did not change its mind');
  assert.ok(!saved.dead && !saved.away);
});

test('the ponds freeze over and thaw: swimmers end up on the ice, then in the water', () => {
  const sim = new Sim(14);
  fine(sim);
  const pond = sim.world.ponds[0];
  const f = sim.frogs[0];
  f.x = pond.cx; f.y = pond.cy; f.z = 0; f.state = 'idle';
  run(sim, 1);
  assert.equal(f.state, 'swim');
  sim.setFrozen(true);
  assert.notEqual(f.state, 'swim');
  assert.equal(sim.freePad(pond.cx, pond.cy), -1, 'no lily pads in winter');
  run(sim, 20, () => keepFed(sim));
  assert.ok(alive(sim).every((o) => o.state !== 'swim' && o.state !== 'pad'), 'a frog is swimming in a frozen pond');
  f.x = pond.cx; f.y = pond.cy; f.z = 0; f.state = 'idle'; f.act = null; f.errand = null;
  sim.setFrozen(false);
  run(sim, 1);
  assert.equal(f.state, 'swim', 'it should fall in when the ice melts');
});

test('trouble survives saving: illness, patients, weather, herbs and luck', () => {
  const sim = new Sim(15);
  goTo(sim, 12);
  sim.town.weather = { kind: 'rain', from: 0, to: 0.6 };
  const clinic = built(sim, 'clinic', 4, 4);
  built(sim, 'herbs', 8, 4);
  sim.town.herbs = 5;
  const [a, b, c, d] = sim.frogs;
  sim.useBuilding(d, clinic, true);
  catchIll(sim, a, 'cough');
  admit(sim, a, clinic);
  catchIll(sim, b, 'sniffles');
  for (let i = 0; i < 200 * 60 && a.state !== 'inside'; i++) sim.update(DT);
  c.wet = 0.33; c.health = 0.61; c.immune = ['cough']; c.glumT = 77;
  const copy = new Sim(sim.seed, JSON.parse(JSON.stringify(sim.save())));
  assert.deepEqual(copy.town.weather, sim.town.weather);
  assert.equal(copy.town.herbs, sim.town.herbs);
  assert.equal(copy.world.frozen, false);
  for (const [x, y] of sim.frogs.map((f, i) => [f, copy.frogs[i]])) {
    assert.deepEqual(y.ill, x.ill);
    assert.equal(y.ward, x.ward);
    assert.equal(y.wet, x.wet);
    assert.equal(y.health, x.health);
    assert.deepEqual(y.immune, x.immune);
    assert.equal(y.glumT, x.glumT);
  }
  assert.deepEqual(copy.town.buildings.find((x) => x.id === clinic.id).patients, [a.id]);
  assert.equal(copy.frogs[a.id].state, 'inside', 'the patient should still be in the clinic');
  run(copy, 120);
  // A town saved in winter loads frozen.
  goTo(sim, 18);
  assert.equal(new Sim(sim.seed, JSON.parse(JSON.stringify(sim.save()))).world.frozen, true);
});

test('a careless player loses frogs in the first winter, and a careful one does not', () => {
  let toRabbits = 0;
  for (const seed of [1, 2, 3]) {
    const play = (step) => {
      const sim = new Sim(seed);
      const lost = [];
      while (sim.town.day <= 21) {
        run(sim, 5);
        step(sim);
        for (const e of sim.drainEvents()) if (e.type === 'death' || e.type === 'left') lost.push(`${e.type === 'left' ? 'left' : e.cause} on day ${sim.town.day}`);
      }
      return { sim, lost };
    };
    const careful = play(playerStep);
    // Raids are a fight, and now and then one goes wrong; but winter takes nobody.
    assert.deepEqual(careful.lost.filter((x) => !x.startsWith('rabbit')), [], `seed ${seed}: the careful town lost frogs`);
    toRabbits += careful.lost.length;
    assert.ok(alive(careful.sim).length >= 6);
    const careless = play(carelessStep);
    const inWinter = careless.lost.filter((x) => Number(x.split(' ').pop()) >= 16);
    assert.ok(inWinter.length >= 2, `seed ${seed}: the careless town lost only ${inWinter.length} in winter: ${careless.lost}`);
  }
  assert.ok(toRabbits <= 3, `the three careful towns lost ${toRabbits} to rabbits`);
});
