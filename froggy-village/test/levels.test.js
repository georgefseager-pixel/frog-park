// Difficulty: what each level changes, and that a town keeps its level when saved.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { DAY } from '../js/town.js';
import { LEVELS, townName, cleanName } from '../js/levels.js';

const DT = 1 / 60;

test('a new town starts with the larder its level gives it', () => {
  for (const [id, L] of Object.entries(LEVELS)) {
    const sim = new Sim(5, null, id);
    assert.equal(sim.level, id);
    assert.equal(sim.town.flies, L.flies);
    assert.equal(sim.town.reeds, L.reeds);
  }
  assert.equal(new Sim(5).level, 'normal');
  assert.equal(new Sim(5, null, 'nonsense').level, 'normal');
  // Names every object has are not levels.
  for (const odd of ['toString', '__proto__', 'constructor']) assert.equal(new Sim(5, null, odd).level, 'normal');
  const saved = new Sim(5).save();
  saved.level = 'toString';
  const back = new Sim(5, saved);
  for (let i = 0; i < 120; i++) back.update(1 / 60);
  assert.ok(back.frogs.every((f) => Number.isFinite(f.food)));
});

test('the level is kept in a save, and old saves count as normal', () => {
  const sim = new Sim(9, null, 'wild');
  const back = new Sim(9, JSON.parse(JSON.stringify(sim.save())));
  assert.equal(back.level, 'wild');
  const old = sim.save();
  delete old.level;
  assert.equal(new Sim(9, old).level, 'normal');
});

test('a town keeps the name it was given, tidied up', () => {
  const sim = new Sim(4, null, 'cosy', '  Moss\n  Hollow  ');
  assert.equal(sim.name, 'Moss Hollow');
  assert.equal(new Sim(4, JSON.parse(JSON.stringify(sim.save()))).name, 'Moss Hollow');
  assert.equal(cleanName('x'.repeat(40)).length, 24);
  assert.equal(new Sim(4).name, '');
  const fresh = new Sim(6);
  assert.ok(fresh.setLevel('grim', 'Bogwick'));
  assert.equal(fresh.name, 'Bogwick');
  for (let i = 0; i < 20; i++) assert.match(townName(), /^[A-Z][a-z]+( ?[A-Za-z]+)$/);
});

test('the level can be chosen before the town starts, but not after', () => {
  const sim = new Sim(3);
  assert.ok(sim.setLevel('cosy'));
  assert.equal(sim.town.flies, LEVELS.cosy.flies);
  sim.update(DT);
  assert.ok(!sim.setLevel('wild'));
  assert.equal(sim.level, 'cosy');
});

test('frogs get hungry slower in a cosy town and faster in a wild or grim one', () => {
  const left = (level) => {
    const sim = new Sim(11, null, level);
    for (const f of sim.frogs) f.food = 1;
    for (let i = 0; i < 60 * 30; i++) sim.update(DT);
    return sim.frogs.reduce((s, f) => s + f.food, 0);
  };
  const cosy = left('cosy'), normal = left('normal'), wild = left('wild'), grim = left('grim');
  assert.ok(cosy > normal && normal > wild && wild > grim, `${cosy} ${normal} ${wild} ${grim}`);
});

test('raids are smaller in a cosy town and bigger in wild and grim ones', () => {
  const size = (level) => {
    let total = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const sim = new Sim(seed, null, level);
      sim.town.day = 30; sim.town.clock = 0.3 * DAY; sim.town.flies = 150;
      sim.raids.n = 3; sim.raids.next = 30;
      sim.update(DT);
      total += sim.raid.kinds.length;
    }
    return total;
  };
  const cosy = size('cosy'), normal = size('normal'), wild = size('wild'), grim = size('grim');
  assert.ok(cosy < normal && normal < wild && wild < grim, `${cosy} ${normal} ${wild} ${grim}`);
});
