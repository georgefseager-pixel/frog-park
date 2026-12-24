import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { AREAS, inMud, pondAt } from '../js/world.js';
import { KINDS, canPlace, unlocked, findPath, bedsOf, rect, buildingById } from '../js/town.js';
import { gapAt, atGap, openBlock, openUp, priceOf, neighbourhoods, settleNearWork, areaOfBuilding, trails, PRICES, lookoutSees, areaName } from '../js/valley.js';
import { raidEdges, active } from '../js/rabbits.js';
import { MARSH_COATS } from '../js/coats.js';
import { coatName } from '../js/progress.js';
import { wanderer } from '../js/lives.js';

const STEP = 1 / 60;
function run(sim, secs, each) {
  const out = [];
  for (let i = 0; i < secs * 60; i++) { sim.update(STEP); out.push(...sim.drainEvents()); if (each && each(out)) break; }
  return out;
}
// A hamlet in the morning, with plenty of everything and `n` extra grown frogs.
function hamlet(seed = 3, n = 6) {
  const sim = new Sim(seed);
  sim.town.size = 1;
  sim.town.clock = 30;
  for (let i = 0; i < n; i++) wanderer(sim, 300 + i * 40);
  for (const f of sim.here) { f.food = 1; f.rest = 1; f.wet = 1; f.health = 1; }
  sim.town.flies = 15; sim.town.reeds = 40;
  sim.drainEvents();
  return sim;
}
function built(sim, kind, cx, cy) {
  sim.town.reeds = 200; sim.town.pebbles = 200;
  // As near as it will go to the spot asked for.
  let at = null, bestD = 99;
  for (let x = cx - 6; x <= cx + 6; x++) for (let y = cy - 6; y <= cy + 6; y++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d < bestD && canPlace(sim.town, sim.world, kind, x, y).ok) { at = [x, y]; bestD = d; }
  }
  const b = at && sim.place(kind, ...at);
  assert.ok(b, `${kind} at ${cx},${cy}: ${canPlace(sim.town, sim.world, kind, cx, cy).why}`);
  b.built = true; b.progress = 1;
  return b;
}
function dropAt(sim, f, area) {
  const g = AREAS[area].gap;
  assert.ok(sim.grab(f.id, f.x, f.y, 60, 0));
  sim.moveHeld(g.x, g.y, 60);
  for (let i = 0; i < 40; i++) { sim.moveHeld(g.x + (AREAS[area].side === 'west' ? -30 : 30), g.y, 60); sim.update(STEP); }
  sim.release(0, 0, false, false);
}

test('a camp sees no trails, a hamlet sees both', () => {
  const sim = new Sim(3);
  assert.deepEqual(trails(sim), []);
  assert.equal(gapAt(sim, AREAS.marsh.gap.x, AREAS.marsh.gap.y), null);
  sim.town.size = 1;
  assert.deepEqual(trails(sim).sort(), ['hill', 'marsh']);
});

test('a frog dropped at the gap goes exploring and comes home with a tale', () => {
  const sim = hamlet();
  const f = sim.here[0];
  assert.equal(atGap(sim, f, 'marsh').what, 'explore');
  dropAt(sim, f, 'marsh');
  const ev = run(sim, 40, (o) => o.some((e) => e.type === 'setoff'));
  assert.ok(ev.some((e) => e.type === 'setoff' && e.area === 'marsh'));
  assert.equal(f.state, 'trip');
  // It takes no part in the day while it is gone.
  run(sim, 0.2);
  assert.ok(!sim.here.includes(f));
  assert.ok(!f.dead);
  // Only one frog to a trail at a time.
  assert.equal(atGap(sim, sim.here[0], 'marsh').what, 'no');
  // The town can be saved and loaded while it is out.
  const again = new Sim(sim.seed, JSON.parse(JSON.stringify(sim.save())));
  assert.equal(again.frogs[f.id].state, 'trip');
  assert.ok(!again.here.includes(again.frogs[f.id]));
  for (const s of [sim, again]) {
    const back = run(s, 720, (o) => o.some((e) => e.type === 'explored')).find((e) => e.type === 'explored');
    assert.ok(back, 'the first explorer always comes home');
    assert.equal(back.area, 'marsh');
    assert.ok(s.here.includes(s.frogs[f.id]));
    assert.equal(s.valley.seen.marsh, 1);
    assert.ok(s.chronicle.some((c) => c.kind === 'trip' && /came back from Reed Marsh/.test(c.text)));
    assert.ok(s.progress.milestones.explorer);
  }
});

test('nobody goes exploring in winter, when poorly, too young, or from an empty town', () => {
  const sim = hamlet();
  const f = sim.here[0];
  f.health = 0.3;
  assert.equal(atGap(sim, f, 'hill').what, 'no');
  f.health = 1;
  f.stage = 'froglet';
  assert.equal(atGap(sim, f, 'hill').what, 'no');
  f.stage = 'adult';
  sim.town.day = 16;
  assert.match(atGap(sim, f, 'hill').why, /spring/);
  const small = hamlet(3, 0);
  small.here = small.here.slice(0, 4);
  assert.match(atGap(small, small.here[0], 'hill').why, /spare/);
});

test('explorers find things, get hurt now and then, and are only rarely lost', () => {
  let home = 0, hurt = 0, lost = 0, finds = 0, friends = 0;
  for (let k = 0; k < 60; k++) {
    const sim = hamlet(100 + k, 6);
    sim.town.size = 2;
    built(sim, 'house', 3, 26); built(sim, 'house', 6, 26); built(sim, 'house', 9, 30); built(sim, 'house', 14, 30); built(sim, 'house', 14, 5);
    sim.town.reeds = 0; sim.town.flies = 0; sim.town.pebbles = 0;
    sim.valley.n = 1; sim.valley.seen.hill = 1;
    const f = sim.here[k % sim.here.length];
    f.state = 'idle';
    f.trail = 'hill';
    const trip = { f: f.id, to: 'hill', out: 1, back: 1.1, seed: 9000 + k * 77, first: false };
    f.state = 'trip'; f.trail = null;
    sim.here = sim.here.filter((o) => o !== f);
    sim.valley.trips.push(trip);
    sim.town.day = 2;
    const e = run(sim, 0.1).find((x) => x.type === 'explored' || x.type === 'lost');
    if (e.type === 'lost') { lost++; assert.equal(f.state, 'gone'); assert.equal(f.dead.cause, 'lost'); continue; }
    home++;
    if (e.hurt) { hurt++; assert.ok(f.health <= 0.4 && f.health > 0.2); }
    if (e.find) { finds++; assert.ok(sim.town[e.find.what] >= e.find.n); }
    if (e.friend !== null) friends++;
  }
  assert.ok(lost <= 9, `lost ${lost}`);
  assert.ok(hurt >= 4 && hurt <= 24, `hurt ${hurt}`);
  assert.ok(finds >= 20, `finds ${finds}`);
  assert.ok(friends >= 3, `friends ${friends}`);
  assert.ok(home > 50);
});

test('clearing the way takes goods and work, and opens the area', () => {
  const sim = hamlet(5, 10);
  assert.match(openBlock(sim, 'hill'), /explore/);
  sim.valley.seen.hill = 1; sim.valley.n = 1;
  assert.match(openBlock(sim, 'hill'), /store/);
  sim.town.size = 2;
  built(sim, 'larder', 14, 28);
  built(sim, 'reeds', 14, 32);
  sim.town.reeds = PRICES[0].reeds; sim.town.flies = PRICES[0].flies + 20;
  assert.equal(openBlock(sim, 'hill'), '');
  assert.equal(sim.openArea('hill'), true);
  assert.equal(sim.town.reeds, 0);
  assert.equal(sim.openArea('hill'), false);
  // A frog with a job can be sent to help; the rest come by themselves.
  const f = sim.here[0];
  dropAt(sim, f, 'hill');
  assert.ok(f.clearing);
  const ev = run(sim, 500, (o) => { for (const g of sim.here) { g.food = Math.max(g.food, 0.6); g.rest = Math.max(g.rest, 0.6); } return o.some((e) => e.type === 'opened'); });
  assert.ok(ev.some((e) => e.type === 'opened'), `cleared ${sim.valley.work.toFixed(0)} of ${PRICES[0].work}`);
  assert.deepEqual(sim.world.open, ['home', 'hill']);
  assert.ok(sim.progress.milestones.hill || run(sim, 1) && sim.progress.milestones.hill);
  assert.equal(priceOf(sim), PRICES[1]);
  assert.ok(sim.here.every((o) => !o.clearing));
  assert.ok(ev.length);
});

test('an opened area is just the same after saving and loading', () => {
  const sim = hamlet(9);
  openUp(sim, 'marsh'); openUp(sim, 'hill');
  built(sim, 'quarry', 26, 12); built(sim, 'cottage', 32, 12); built(sim, 'bigreeds', -15, 20);
  sim.place('stones', 30, 20); sim.place('stones', 30, 21);
  sim.valley.names.hill = 'Topside';
  sim.town.pebbles = 9;
  const save = JSON.parse(JSON.stringify(sim.save()));
  const two = new Sim(sim.seed, save);
  assert.deepEqual(two.world.open, sim.world.open);
  assert.deepEqual(two.world.bounds, sim.world.bounds);
  assert.deepEqual(two.world.ponds, sim.world.ponds);
  assert.deepEqual(two.world.mud, sim.world.mud);
  assert.deepEqual(two.town.stones, sim.town.stones);
  assert.equal(two.town.pebbles, 9);
  assert.equal(areaName(two, 'hill'), 'Topside');
  assert.ok(unlocked(two.town, 'cottage'));
  assert.deepEqual(two.town.buildings.map((b) => b.kind), sim.town.buildings.map((b) => b.kind));
});

test('a town that has explored nothing saves nothing new', () => {
  const data = new Sim(4).save();
  assert.equal(JSON.parse(JSON.stringify(data)).valley, undefined);
  assert.equal(JSON.parse(JSON.stringify(data)).town.stones, undefined);
  assert.equal(JSON.parse(JSON.stringify(data)).town.pebbles, undefined);
});

test('buildings of the valley wait for their area and keep to it', () => {
  const sim = hamlet();
  assert.ok(!unlocked(sim.town, 'quarry'));
  assert.match(canPlace(sim.town, sim.world, 'quarry', 4, 26).why, /Pebble Hill/);
  openUp(sim, 'hill');
  assert.ok(unlocked(sim.town, 'quarry') && unlocked(sim.town, 'cottage') && !unlocked(sim.town, 'bigreeds'));
  sim.town.reeds = 100; sim.town.pebbles = 0;
  assert.match(canPlace(sim.town, sim.world, 'quarry', 2, 3).why, /Only in Pebble Hill/);
  assert.ok(canPlace(sim.town, sim.world, 'quarry', 26, 26).ok);
  assert.match(canPlace(sim.town, sim.world, 'cottage', 2, 3).why, /pebbles/);
  sim.town.pebbles = 14;
  assert.ok(sim.place('cottage', 2, 3));
  assert.equal(sim.town.pebbles, 0);
});

test('quarriers dig up pebbles, winter and summer', () => {
  for (const day of [2, 17]) {
    const sim = hamlet(7);
    openUp(sim, 'hill');
    sim.town.day = day;
    const q = built(sim, 'quarry', 21, 14);
    sim.town.pebbles = 0;
    const f = sim.here[0];
    f.x = rect(q).mx; f.y = rect(q).my + 80; f.job = q.id; q.workers.push(f.id);
    const ev = run(sim, 130, () => { f.food = 1; f.wet = 1; f.rest = 1; f.fun = 1; return false; });
    assert.ok(ev.filter((e) => e.type === 'produce' && e.what === 'pebbles').length >= 2, `day ${day}: ${sim.town.pebbles}`);
  }
});

test('stepping stones cost a pebble, can be taken up, and are the way frogs choose', () => {
  const sim = hamlet();
  openUp(sim, 'hill');
  sim.town.pebbles = 8;
  assert.ok(sim.place('stones', 24, 10).paved);
  assert.equal(sim.town.pebbles, 7);
  assert.ok(sim.place('stones', 24, 10).paved);
  assert.equal(sim.town.pebbles, 8);
  assert.equal(Object.keys(sim.town.stones).length, 0);
  sim.town.pebbles = 40;
  for (let x = 22; x < 36; x++) assert.ok(sim.place('stones', x, 12));
  sim.town.buildings.filter((b) => b.cx > 20).forEach((b) => sim.remove(b.id));
  const path = findPath(sim.town, sim.world, { x: 21.5 * 50, y: 11.5 * 50 }, { x: 36.5 * 50, y: 11.5 * 50 });
  assert.ok(path.some((p) => Math.abs(p.y - 12.5 * 50) < 26));
});

test('frogs cross from one area to another and find their way about', () => {
  const sim = hamlet(11);
  openUp(sim, 'marsh'); openUp(sim, 'hill');
  const f = sim.here[0];
  f.x = 500; f.y = 500;
  const farm = built(sim, 'farm', 30, 20);
  f.job = farm.id; farm.workers.push(f.id);
  const ev = run(sim, 80, () => { f.food = 1; f.wet = 1; f.rest = 1; f.fun = 1; return f.state === 'act' && f.act.type === 'work'; });
  assert.ok(f.state === 'act' && f.act.type === 'work', `${f.state} at ${f.x.toFixed()},${f.y.toFixed()}`);
  assert.ok(f.x > 1400);
  assert.ok(Array.isArray(ev));
});

test('the marsh has mud, and nothing in it overlaps the ponds', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const sim = new Sim(seed);
    openUp(sim, 'marsh');
    assert.ok(sim.world.mud.length >= 8);
    for (const m of sim.world.mud) assert.ok(inMud(sim.world, m.x, m.y) && !pondAt(sim.world, m.x, m.y));
    sim.world.ponds.forEach((p, i) => assert.equal(p.id, i));
  }
});

test('raids can come from any open side, and each area needs a lookout of its own', () => {
  const sim = hamlet(13);
  assert.equal(raidEdges(sim.world).length, 3);
  openUp(sim, 'marsh'); openUp(sim, 'hill');
  const edges = raidEdges(sim.world);
  assert.ok(edges.some((e) => e.side === 'west' && e.area === 'marsh'));
  assert.ok(edges.some((e) => e.side === 'east' && e.area === 'hill'));
  assert.equal(edges.filter((e) => e.side === 'north').length, 3);
  const home = built(sim, 'tower', 8, 28), hill = built(sim, 'tower', 28, 20);
  const [a, b] = sim.here;
  a.job = home.id; b.job = hill.id;
  assert.ok(lookoutSees(sim, { area: 'home' }, [a]));
  assert.ok(!lookoutSees(sim, { area: 'marsh' }, [a, b]));
  assert.ok(lookoutSees(sim, { area: 'home' }, [b]), 'you can see the meadow from the hill');
  assert.ok(!lookoutSees(sim, { area: 'hill' }, [a]));
});

test('a raid on a wide town arrives, and every rabbit goes home again', () => {
  for (const seed of [21, 22, 23]) {
    const sim = hamlet(seed, 8);
    openUp(sim, 'marsh'); openUp(sim, 'hill');
    sim.town.size = 2;
    built(sim, 'larder', 26, 16); built(sim, 'house', -8, 24);
    sim.town.flies = 60;
    sim.raidNow();
    const ev = run(sim, 420, (o) => o.some((e) => e.type === 'raidOver'));
    const raid = ev.find((e) => e.type === 'raid');
    assert.ok(raid && /west|east|north/.test(raid.from), raid && raid.from);
    assert.ok(ev.some((e) => e.type === 'raidOver'), `seed ${seed}: ${sim.rabbits.filter(active).map((r) => `${r.kind} ${r.state} ${r.x.toFixed()},${r.y.toFixed()}`).join('; ')}`);
  }
});

test('frogs who live far from their work move nearer, couples together', () => {
  const sim = hamlet(15, 4);
  openUp(sim, 'hill');
  const far = built(sim, 'house', 3, 28), near = built(sim, 'cottage', 32, 14), farm = built(sim, 'farm', 32, 20);
  const [a, b] = sim.here;
  for (const f of sim.here) sim.leaveHome(f);
  for (const f of [a, b]) { f.home = far.id; far.residents.push(f.id); }
  a.partner = b.id; b.partner = a.id;
  a.job = farm.id; farm.workers.push(a.id);
  assert.equal(settleNearWork(sim), 1);
  assert.equal(a.home, near.id);
  assert.equal(b.home, near.id);
  assert.equal(far.residents.length, 0);
  assert.ok(near.residents.length <= bedsOf(near));
  assert.equal(settleNearWork(sim), 0);
});

test('each neighbourhood knows its own frogs, beds and needs', () => {
  const sim = hamlet(15, 4);
  assert.equal(neighbourhoods(sim).length, 1);
  openUp(sim, 'hill');
  const home = built(sim, 'cottage', 32, 14);
  const f = sim.here[0];
  sim.leaveHome(f);
  f.home = home.id; home.residents.push(f.id);
  const hill = neighbourhoods(sim).find((n) => n.id === 'hill');
  assert.equal(hill.frogs, 1);
  assert.equal(hill.beds, 4);
  assert.match(hill.needs, /well/);
  built(sim, 'well', 30, 18);
  assert.equal(neighbourhoods(sim).find((n) => n.id === 'hill').needs, '');
  assert.equal(areaOfBuilding(buildingById(sim.town, home.id)), 'hill');
});

test('marsh frogs have colours of their own, and pass them on', () => {
  const sim = hamlet(17);
  openUp(sim, 'marsh');
  const f = wanderer(sim, undefined, { marsh: true });
  assert.ok(f.marsh);
  assert.ok(MARSH_COATS.some((c) => c.name === coatName(f)), coatName(f));
  assert.ok(f.x < 0, 'it wades in from the marsh side');
  const again = new Sim(sim.seed, JSON.parse(JSON.stringify(sim.save())));
  assert.ok(again.frogs[f.id].marsh);
});

test('a wall takes a rabbit far longer than a hedge', () => {
  assert.ok(KINDS.wall.hp > KINDS.hedge.hp * 3);
  assert.ok(KINDS.wall.fence && !KINDS.wall.solid);
});

test('a town with a frog out exploring is not counted as fallen', () => {
  const sim = hamlet(19, 0);
  for (const f of sim.here.slice(1)) { f.state = 'gone'; f.dead = { day: 1, cause: 'old', age: 30 }; }
  const f = sim.here[0];
  f.state = 'trip';
  sim.valley.n = 1;
  sim.valley.trips.push({ f: f.id, to: 'hill', out: 1, back: 99, seed: 5, first: true });
  run(sim, 2);
  assert.ok(!sim.progress.collapsed);
});

test('a free bed in the marsh draws a marsh frog in the next morning', () => {
  const sim = hamlet(31, 2);
  openUp(sim, 'marsh');
  sim.town.clock = 238;
  run(sim, 4);
  assert.ok(!sim.frogs.some((f) => f.marsh && f.x < 0), 'nowhere to sleep, so nobody comes for a bed');
  built(sim, 'house', -8, 20);
  sim.town.clock = 238;
  const ev = run(sim, 4);
  const e = ev.find((x) => x.type === 'newcomer');
  assert.ok(e && sim.frogs[e.id].marsh);
});

test('right between the trees the gap counts for more than the building beside it', () => {
  const sim = hamlet(5, 8);
  sim.valley.seen.marsh = 1;
  sim.valley.opening = 'marsh';
  sim.town.reeds = 99;
  const farm = sim.place('farm', 2, 12);
  assert.ok(farm);
  farm.built = true;
  const [f, g] = sim.here;
  dropAt(sim, f, 'marsh');
  assert.ok(f.clearing);
  assert.equal(f.job, null);
  sim.grab(g.id, g.x, g.y, 60, 0);
  sim.moveHeld(150, 620, 60);
  sim.release(0, 0, false, false);
  assert.equal(g.job, farm.id);
});
