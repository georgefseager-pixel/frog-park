// Towns that grow by deeds, the buildings that come with them, and the great works.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { KINDS, SIZES, DAY, addBuilding, canPlace, capacity, rect, sizeCost, spot, refundOf } from '../js/town.js';
import { DEEDS, deedsFor, isWaiting, stageBlock, stagesOf, finished } from '../js/works.js';
import { growBlock } from '../js/progress.js';
import { boardOf, SCHOOLING } from '../js/outings.js';
import { skillLevel } from '../js/life.js';
import { lookoutOn } from '../js/rabbits.js';

const town = (seed = 3, size = 7) => { const s = new Sim(seed); s.town.size = size; s.town.day = 3; s.town.clock = 0.1 * DAY; s.world.frozen = false; s.raids.off = true; s.town.flies = 50; return s; };
const put = (s, kind, cx, cy) => { const b = addBuilding(s.town, kind, cx, cy); b.built = true; b.progress = 1; return b; };
const run = (s, secs, each) => { for (let i = 0; i < secs * 60; i++) { s.update(1 / 60); if (each && each()) return true; } return false; };
const rich = (s) => { for (const g of ['reeds', 'pebbles', 'rope', 'bricks', 'pies', 'herbs', 'tonic']) s.town[g] = 200; };
const froglet = (s, f) => { f.born = s.town.day - 2.1; f.stage = 'froglet'; };

import { keeps } from '../js/goods.js';

test('every deed a size asks for exists, and nothing asks for something that comes later', () => {
  const comes = (kind) => SIZES.findIndex((z) => z.unlocks.includes(kind));
  SIZES.forEach((z, i) => { for (const id of z.deeds || []) { assert.ok(DEEDS[id], id); if (KINDS[id]) assert.ok(comes(id) < i, id); } });
  assert.ok(comes('school') < SIZES.findIndex((z) => z.deeds?.includes('scholars')));
});

test('past a town, growing takes deeds and goods, not frogs', () => {
  const s = town(3, 3); rich(s);
  assert.match(growBlock(s), /3 deeds/);
  s.progress.count.spare = 60;
  s.town.open = ['home', 'marsh'];
  for (let i = 0; i < 8; i++) { const b = put(s, 'bench', i, 25); b.kind = 'farm'; b.level = 2; }
  assert.equal(deedsFor(s, SIZES[4]).filter((d) => !d.done).length, 0);
  assert.equal(growBlock(s), '');
  const rope = s.town.rope;
  assert.ok(s.growTown());
  assert.equal(s.town.size, 4);
  assert.equal(s.town.rope, rope - sizeCost(SIZES[4]).rope);
});

test('food left on the first day of spring count, unless somebody starved', () => {
  for (const [starved, want] of [[false, true], [true, false]]) {
    const s = town(3, 3); s.town.day = 20; s.town.clock = 0.98 * DAY; s.town.pies = 14; s.town.flies = 200;
    if (starved) s.progress.count.starvedDay = 18;
    run(s, 12);
    assert.equal(s.town.day, 21);
    assert.equal(s.progress.count.spare >= 50, want);
  }
});

test('a froglet at school with a teacher learns its lessons, and is a level better at every job for life', () => {
  const s = town(); const b = put(s, 'school', 12, 12), f = s.frogs[1];
  s.useBuilding(s.frogs[0], b, true); s.frogs[0].food = 1; s.frogs[0].rest = 1;
  froglet(s, f); f.food = 1; f.rest = 1; f.wet = 1;
  const r = rect(b); f.x = r.mx; f.y = r.y1 + 30; f.state = 'idle'; f.t = 0;
  assert.equal(skillLevel(f, 'farm'), 1);
  assert.ok(run(s, SCHOOLING * 4, () => f.taught), 'it graduates');
  assert.equal(skillLevel(f, 'farm'), 2);
  const t = new Sim(1, JSON.parse(JSON.stringify(s.save())));
  assert.ok(t.frogs[1].taught);
});

test('no teacher, no lessons', () => {
  const s = town(); put(s, 'school', 12, 12); froglet(s, s.frogs[1]); run(s, 60);
  assert.ok(!s.frogs[1].school);
});

test('the band plays of a fine evening, frogs come to listen, and everyone goes to bed after', () => {
  const s = town(); const b = put(s, 'band', 12, 12); s.town.clock = 0.63 * DAY; s.town.weather = { kind: 'clear', from: 0, to: 0 };
  for (const f of s.frogs) { f.food = 1; f.rest = 1; f.wet = 1; }
  let played = 0, heard = 0;
  run(s, 20, () => { played = Math.max(played, s.here.filter((f) => f.act?.type === 'play').length); heard = Math.max(heard, s.here.filter((f) => f.act?.type === 'listen').length); });
  assert.ok(played >= 1 && played <= 3, `${played} playing`);
  assert.ok(played + heard >= 3);
  run(s, 60);
  assert.equal(s.here.filter((f) => ['play', 'listen'].includes(f.act?.type)).length, 0);
  assert.ok(b.built);
});

test('a cook makes every fly go further', () => {
  const fill = (cafe) => {
    const s = town(); const f = s.frogs[1];
    if (cafe) { const b = put(s, 'cafe', 12, 12); s.useBuilding(s.frogs[0], b, true); f.x = rect(b).mx; f.y = rect(b).y1 + 30; }
    f.food = 0.2; f.state = 'idle'; f.t = 0; s.town.pies = 0;
    let was = 0.2, best = 0; run(s, 40, () => { best = Math.max(best, f.food - was); was = f.food; return best > 0.1; });
    return best;
  };
  assert.ok(fill(true) > fill(false) + 0.1);
});

test('a diving board goes beside a pond and nowhere else, and frogs leap off it into the water', () => {
  const s = town(); rich(s);
  assert.match(canPlace(s.town, s.world, 'board', 12, 25).why, /beside a pond/);
  let at = null;
  for (let cy = 0; cy < 34 && !at; cy++) for (let cx = 0; cx < 18; cx++) if (canPlace(s.town, s.world, 'board', cx, cy).ok) { at = { cx, cy }; break; }
  assert.ok(at, 'there is somewhere for it');
  const b = put(s, 'board', at.cx, at.cy);
  const B = boardOf(s.world, b); assert.ok(B.far < 200);
  let dives = 0, wet = 0, sank = 0;
  s.town.clock = 0.31 * DAY;
  for (let i = 0; i < 200 * 60; i++) {
    for (const f of s.frogs) { f.food = 1; f.rest = Math.max(f.rest, 0.5); f.wet = 1; }
    s.update(1 / 60);
    for (const e of s.drainEvents()) { if (e.type === 'dive') dives++; if (e.type === 'splash' && e.strength === 1) wet++; }
    for (const f of s.here) if (f.state === 'idle' && f.z > 1) sank++;
  }
  assert.ok(dives > 0, 'someone dives');
  assert.ok(wet >= dives - 1, 'and lands in the water');
  assert.equal(sank, 0, 'nobody is left hanging in the air');
});

test('a great work goes up in stages, each paid for in turn', () => {
  const s = town(); rich(s); s.town.day = 2;
  let b = null; for (let cy = 14; cy < 30 && !b; cy++) for (let cx = 1; cx < 16 && !b; cx++) b = s.place('windmill', cx, cy);
  assert.ok(b);
  assert.match(canPlace(s.town, s.world, 'windmill', 1, 30).why, /only one/i);
  const n = stagesOf('windmill').length; KINDS.windmill.work = 120;
  try {
    for (let i = 1; i <= n; i++) {
      assert.ok(run(s, 900, () => { for (const f of s.frogs) { f.food = 1; f.rest = 1; f.wet = 1; } if (s.town.clock > 0.6 * DAY) s.town.clock = 0.1 * DAY; return b.built || isWaiting(b); }), `stage ${i} gets done`);
      if (i === n) break;
      assert.ok(isWaiting(b)); assert.ok(Math.abs(b.progress - i / n) < 1e-6);
      s.town.bricks = 0; if (stagesOf('windmill')[i].cost.bricks) assert.match(stageBlock(s, b), /bricks/);
      rich(s); assert.ok(s.payStage(b.id)); assert.ok(!isWaiting(b));
    }
  } finally { KINDS.windmill.work = 1500; }
  assert.ok(b.built && finished(s.town, 'windmill'));
  const back = refundOf(b); assert.ok(back.bricks === 12 && back.rope === 25);
});

test('a half-built great work is saved as it stands', () => {
  const s = town(); const b = addBuilding(s.town, 'lighthouse', 10, 20); b.stage = 2; b.progress = 0.4; b.waiting = true;
  const c = new Sim(1, JSON.parse(JSON.stringify(s.save()))).town.buildings.find((x) => x.kind === 'lighthouse');
  assert.deepEqual([c.stage, c.progress, c.waiting, c.built], [2, 0.4, true, false]);
});

test('with the lighthouse lit, every raid is seen coming', () => {
  const s = town(); s.town.open = ['home', 'marsh', 'hill'];
  assert.ok(!lookoutOn(s, { area: 'marsh' }));
  put(s, 'lighthouse', 10, 20);
  assert.ok(lookoutOn(s, { area: 'marsh' }));
});

test('the stores can hold what every size and stage asks for', () => {
  const s = town(); for (let i = 0; i < 3; i++) { const b = put(s, 'store', 2, 14 + i * 3); b.level = 3; }
  for (const k of ['windmill', 'lighthouse', 'fountain']) for (const st of stagesOf(k).slice(1)) for (const [g, n] of Object.entries(st.cost)) assert.ok(capacity(s.town, g) >= n, `${k} ${g}`);
  assert.ok(spot(s.town.buildings[0], 'door'));
});

test('the kiln leaves the pebbles that the next great work needs', () => {
  const s = town();
  s.town.size = 4;
  assert.equal(keeps(s, 'pebbles'), 0);
  s.town.size = 6;
  for (let i = 0; i < 3; i++) put(s, 'store', 2 + i * 4, 22);
  assert.equal(keeps(s, 'pebbles'), KINDS.lighthouse.stone);
});
