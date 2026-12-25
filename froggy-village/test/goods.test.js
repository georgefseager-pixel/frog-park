// Goods made from goods, and buildings with three levels.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import {
  KINDS, GOODS, MADE, UPGRADES, SIZES, addBuilding, capacity, costOf, upgradeCost, refundOf, bedsOf, jobsOf, wardOf, broodOf, tierOf, speedOf, hpOf, nameOf, DAY,
  holds,
} from '../js/town.js';
import { enlargeBlock, feastBlock, feastPies, waitingFor, keeps } from '../js/goods.js';
import { catchIll } from '../js/health.js';
const startIll = (s, f, k) => catchIll(s, f, k, 1);

const town = (seed = 3) => { const s = new Sim(seed); s.town.size = 3; s.town.day = 3; s.town.clock = 0.12 * DAY; s.world.frozen = false; return s; };
const put = (s, kind, cx, cy) => { const b = addBuilding(s.town, kind, cx, cy); b.built = true; b.progress = 1; return b; };
const run = (s, secs) => { for (let i = 0; i < secs * 60; i++) s.update(1 / 60); };

test('every good has somewhere to come from, somewhere to go, and a price in goods that exist', () => {
  for (const g of MADE) {
    assert.equal(KINDS[GOODS[g].from].makes, g);
    assert.ok(KINDS.stump[g] > 0 && KINDS.store.holds[g] > 0, `${g} can be stored`);
  }
  for (const kind in KINDS) for (const g in costOf(kind)) assert.ok(GOODS[g], `${kind} costs ${g}`);
  for (const kind in UPGRADES) {
    const b = { kind, level: 1 };
    for (const level of [1, 2]) { b.level = level; for (const g in upgradeCost(b)) assert.ok(GOODS[g]); assert.ok(UPGRADES[kind].gains[level - 1]); }
    b.level = 3; assert.equal(upgradeCost(b), null);
  }
  // Nothing needs a good that cannot be made before it is needed.
  for (const kind in KINDS) for (const g in KINDS[kind].needs || {}) if (!KINDS[kind].great) assert.ok(capacityAlone(g) >= KINDS[kind].needs[g], `${kind} can be paid for from the stump`);
  // Great works take storehouses too: two of the best are enough for any stage.
  const best = { kind: 'store', built: true, level: 3 };
  for (const kind in KINDS) for (const s of [{ cost: costOf(kind) }, ...(KINDS[kind].stages || [])]) {
    for (const g in s.cost || {}) assert.ok((capacityAlone(g) || 0) + 2 * holds(best, g) >= s.cost[g], `${kind}: ${s.cost[g]} ${g} fits in the stores`);
  }
});
const capacityAlone = (g) => KINDS.stump[g];

test('a rope maker turns reeds into rope, and leaves the builders some', () => {
  const s = town(); s.town.reeds = 40;
  const b = put(s, 'ropewalk', 12, 12);
  s.useBuilding(s.frogs[0], b, true);
  s.frogs[0].food = 1; s.frogs[0].rest = 1;
  run(s, 90);
  assert.ok(s.town.rope >= 1, 'some rope');
  s.town.reeds = keeps(s, 'reeds') + 3; b.batch = false; b.make = 0;
  const rope = s.town.rope; run(s, 30);
  assert.equal(waitingFor(s, b), 'reeds');
  assert.equal(s.town.rope, rope);
  assert.equal(s.town.reeds, keeps(s, 'reeds') + 3, 'the last reeds are left alone');
});

test('a full store stops a workshop without wasting anything', () => {
  const s = town(); s.town.reeds = 60; const b = put(s, 'ropewalk', 12, 12); s.town.rope = capacity(s.town, 'rope');
  s.useBuilding(s.frogs[0], b, true); run(s, 90);
  assert.equal(s.town.rope, capacity(s.town, 'rope'));
  assert.ok(s.town.reeds >= 60 - 4, 'one batch at the most waits on the bench');
});

test('pies feed the town when the flies are gone', () => {
  const s = town(); s.town.flies = 0; s.town.pies = 6;
  for (const f of s.frogs) f.food = 0.2;
  run(s, 40);
  assert.ok(s.town.pies < 6);
  assert.ok(s.frogs.some((f) => f.food > 0.9));
});

test('a feast cheers everyone up, and cannot be held again at once', () => {
  const s = town(); s.town.pies = 8;
  assert.equal(feastBlock(s), '');
  const n = feastPies(s); for (const f of s.frogs) f.mood = 0.4;
  assert.ok(s.feast());
  assert.equal(s.town.pies, 8 - n);
  assert.ok(s.frogs.every((f) => f.mood > 0.5));
  assert.match(feastBlock(s), /next feast/i);
});

test('buildings have three levels, paid for in goods, each better than the last', () => {
  const s = town(); s.town.size = 2; Object.assign(s.town, { reeds: 99, rope: 30, bricks: 8 });
  const farm = put(s, 'farm', 2, 14), house = put(s, 'house', 6, 14), guard = put(s, 'guard', 10, 14), clinic = put(s, 'clinic', 13, 14), nursery = put(s, 'nursery', 16, 14);
  const was = { speed: speedOf(farm), beds: bedsOf(house), jobs: jobsOf(guard), ward: wardOf(clinic), brood: broodOf(nursery), hp: hpOf(house) };
  for (const b of [farm, house, guard, clinic, nursery]) assert.ok(s.enlarge(b.id));
  assert.ok(speedOf(farm) > was.speed && bedsOf(house) > was.beds && jobsOf(guard) > was.jobs && wardOf(clinic) > was.ward && broodOf(nursery) > was.brood && hpOf(house) > was.hp);
  assert.equal(nameOf(house), 'Big mushroom house');
  assert.match(enlargeBlock(s, house), /town/, 'the third level waits for a town');
  s.town.size = 3; s.town.reeds = 90; s.town.rope = 8; s.town.bricks = 8;
  assert.ok(s.enlarge(house.id));
  assert.equal(bedsOf(house), 6);
  assert.equal(enlargeBlock(s, house), 'As good as it gets');
});

test('an old save with a big house has a house of level two', () => {
  const s = town(); const h = put(s, 'house', 6, 14); h.big = true;
  const t = new Sim(1, JSON.parse(JSON.stringify(s.save())));
  const b = t.town.buildings.find((x) => x.kind === 'house');
  assert.equal(tierOf(b), 2); assert.equal(bedsOf(b), 4);
});

test('goods, levels and half-made batches are saved', () => {
  const s = town(); Object.assign(s.town, { rope: 3, pies: 4, bricks: 5, tonic: 2, feast: 3 });
  const b = put(s, 'kitchen', 12, 12); b.level = 2; b.big = true; b.batch = true; b.make = 0.4;
  const t = new Sim(1, JSON.parse(JSON.stringify(s.save()))).town, c = t.buildings.find((x) => x.kind === 'kitchen');
  assert.deepEqual([t.rope, t.pies, t.bricks, t.tonic, t.feast], [3, 4, 5, 2, 3]);
  assert.deepEqual([c.level, c.batch, c.make], [2, true, 0.4]);
});

test('taking down an improved building gives back half of all that went into it', () => {
  const b = { kind: 'house', level: 3, big: true, built: true };
  assert.deepEqual(refundOf(b), { reeds: Math.floor((KINDS.house.cost + 32) / 2), rope: 2, bricks: 3 });
});

test('tonic cures a sick frog much faster than herbs', () => {
  const days = (what) => {
    const s = town(); s.town.herbs = 4; s.town.flies = 50; if (what) s.town.tonic = 2;
    const b = put(s, 'clinic', 12, 12); s.useBuilding(s.frogs[0], b, true);
    startIll(s, s.frogs[1], 'rot'); s.useBuilding(s.frogs[1], b, true);
    let t = 0; while (s.frogs[1].ill && t < 900) { run(s, 5); t += 5; }
    return t;
  };
  const plain = days(false), quick = days(true);
  assert.ok(quick < plain * 0.75, `${quick} s against ${plain} s`);
});

test('every building has a model, and every level that needs it has its finery', async () => {
  const { modelGeo, fineryGeo } = await import('../js/buildings.js');
  for (const kind in KINDS) assert.ok(modelGeo(kind).attributes.position.count > 20, kind);
  for (const kind in UPGRADES) for (const level of [2, 3]) assert.ok(fineryGeo(kind, level).attributes.position.count > 20, kind);
});
