// Frogs getting on (or not) with each other, without a screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { TRAITS, choices, invite, liking, friendsOf, bondTick } from '../js/social.js';

const DT = 1 / 60;
const run = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.update(DT); };

// Runs the game on, keeping every event.
function watch(sim, seconds) {
  const events = [];
  for (let i = 0; i < seconds * 60; i++) { sim.update(DT); events.push(...sim.drainEvents()); }
  return events;
}

// A camp in daylight with everyone fed and rested, ponds moved out of the way.
function camp(seed, traits, count = 6) {
  const sim = new Sim(seed);
  if (count !== 6) { sim.frogs.length = 0; sim.spawnFrogs(count); }
  sim.world.ponds.forEach((p) => { p.cx = -5000; });
  sim.frogs.forEach((f, i) => {
    f.state = 'idle'; f.t = 1; f.hop = null; f.target = null;
    f.x = 380 + (i % 3) * 120; f.y = 700 + Math.floor(i / 3) * 140;
    f.food = 1; f.rest = 1;
    if (traits) f.traits = traits.slice();
  });
  return sim;
}

const OPPOSITE = [['brave', 'timid'], ['hardworker', 'lazy'], ['hardy', 'sickly'], ['cheerful', 'grumpy']];

test('every frog has two different traits that do not contradict each other', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    for (const f of new Sim(seed).frogs) {
      assert.equal(f.traits.length, 2);
      assert.ok(f.traits.every((t) => t in TRAITS), f.traits.join());
      assert.notEqual(f.traits[0], f.traits[1]);
      assert.ok(!OPPOSITE.some(([a, b]) => f.traits.includes(a) && f.traits.includes(b)), f.traits.join());
    }
  }
});

test('left alone, frogs get together in many ways and grow to like each other', () => {
  const kinds = new Set();
  let together = 0, best = 0;
  for (const seed of [1, 2, 3]) {
    const sim = new Sim(seed);
    // Kept fed, as if the camp had a bug farm, so hunger does not get in the way.
    const events = [];
    for (let m = 0; m < 16 * 6; m++) {
      for (const f of sim.frogs) f.food = Math.max(f.food, 0.8);
      events.push(...watch(sim, 10));
    }
    for (const e of events) {
      if (e.type === 'social') { together++; kinds.add(e.kind); }
    }
    const bonds = Object.values(sim.bonds);
    assert.ok(bonds.length >= 6, `only ${bonds.length} pairs ever met`);
    best = Math.max(best, ...bonds);
  }
  assert.ok(together >= 50, `only ${together} get-togethers in 48 minutes`);
  assert.ok(kinds.size >= 5, `only ${[...kinds]}`);
  assert.ok(best > 0.3, 'no one likes anyone much');
});

test('what frogs do together depends on their natures and how they get on', () => {
  const sim = camp(1);
  const [a, b] = sim.frogs;
  const share = (w, k) => w[k] / Object.values(w).reduce((s, v) => s + v, 0);
  const set = (ta, tb, like = 0) => { a.traits = ta; b.traits = tb; sim.bonds = {}; if (like) sim.bonds[`${Math.min(a.id, b.id)}-${Math.max(a.id, b.id)}`] = like; return choices(sim, a, b); };
  const grumpy = set(['grumpy', 'brainy'], ['grumpy', 'hardy']);
  const cheerful = set(['cheerful', 'brainy'], ['cheerful', 'hardy']);
  assert.ok(share(grumpy, 'squabble') > 4 * share(cheerful, 'squabble'));
  assert.ok(share(cheerful, 'dance') > 2 * share(grumpy, 'dance'));
  // Strangers do not hug; good friends, and romantics most of all, do.
  assert.equal(set(['brainy', 'hardy'], ['brainy', 'hardy']).hug, 0);
  assert.ok(set(['romantic', 'hardy'], ['brainy', 'hardy'], 0.6).hug > set(['brainy', 'hardy'], ['brainy', 'hardy'], 0.6).hug);
  // Frogs who have fallen out squabble far more.
  assert.ok(share(set(['brainy', 'hardy'], ['brainy', 'hardy'], -0.5), 'squabble') > 4 * share(set(['brainy', 'hardy'], ['brainy', 'hardy']), 'squabble'));

  // And it shows over a day or two: a grumpy camp squabbles, a cheerful one barely.
  const count = (traits) => {
    let n = 0, all = 0;
    for (const seed of [1, 2, 3]) {
      const s = camp(seed, traits);
      for (const e of watch(s, 60 * 8)) if (e.type === 'social') { all++; if (e.kind === 'squabble') n++; }
    }
    return n / Math.max(1, all);
  };
  const g = count(['grumpy', 'hardy']), c = count(['cheerful', 'hardy']);
  assert.ok(g > 0.12 && g > 3 * c, `grumpy camp ${g.toFixed(2)} squabbles, cheerful ${c.toFixed(2)}`);
});

test('a frog set down beside another goes over to it', () => {
  const sim = camp(3, null, 2);
  const [a, b] = sim.frogs;
  a.x = 300; a.y = 600; b.x = 500; b.y = 800;
  // Neither would go looking for company by itself just now.
  a.socialT = b.socialT = 60;
  run(sim, 0.5);
  sim.drainEvents();
  sim.grab(a.id, a.x, a.y, 118);
  run(sim, 0.3);
  // Set it down a little way off, not on top.
  for (let i = 1; i <= 40; i++) { sim.moveHeld(300 + (i * 155) / 40, 600 + (i * 170) / 40, 118 * a.size); sim.update(DT); }
  sim.release(0, 0, false);
  const events = watch(sim, 8);
  assert.ok(!events.some((e) => e.type === 'knock'));
  const met = events.find((e) => e.type === 'social');
  assert.ok(met, 'they never got together');
  assert.equal(met.a, a.id, 'the new arrival goes over');
  assert.equal(met.b, b.id);
});

test('picking a frog up mid get-together leaves its partner free and well', () => {
  for (const kind of ['chat', 'hug', 'dance', 'leapfrog', 'chase', 'squabble']) {
    const sim = camp(4, null, 2);
    const [a, b] = sim.frogs;
    a.x = 400; a.y = 700; b.x = 470; b.y = 700;
    run(sim, 0.2);
    assert.ok(invite(sim, a, b, kind));
    let i = 0;
    while (!(a.state === 'act' && a.act.type === 'social') && i++ < 60 * 10) sim.update(DT);
    assert.equal(a.act?.kind, kind, `${kind} never started`);
    run(sim, 1.2);
    sim.grab(b.id, b.x, b.y, 118);
    run(sim, 1.5);
    assert.ok(!(a.state === 'act' && a.act.type === 'social'), `${kind}: still ${a.state} with nobody`);
    assert.ok(a.z >= -0.01 && a.z < 30, `${kind}: left at height ${a.z}`);
    sim.release(0, 0, false);
    run(sim, 6);
    for (const f of [a, b]) assert.ok(Number.isFinite(f.x) && Number.isFinite(f.y) && f.state !== 'air', `${kind}: ${f.name} ${f.state}`);
  }
});

test('a squabble can end with one frog shoving the other over', () => {
  let shoves = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const sim = camp(seed, null, 2);
    const [a, b] = sim.frogs;
    a.traits = ['grumpy', 'brave']; b.traits = ['timid', 'brainy'];
    a.x = 400; a.y = 700; b.x = 470; b.y = 700;
    run(sim, 0.2);
    invite(sim, a, b, 'squabble');
    const events = watch(sim, 14);
    const shove = events.find((e) => e.type === 'shove');
    if (shove) {
      shoves++;
      assert.equal(shove.a, a.id, 'the grumpy one does the shoving');
      assert.ok(events.some((e) => e.type === 'knock' || e.type === 'bounce' || e.type === 'thud'), 'the other lands somewhere');
    }
    assert.ok(liking(sim, a, b) < 0, 'a squabble does not make friends');
  }
  assert.ok(shoves >= 2 && shoves <= 5, `${shoves} of 6 squabbles ended in a shove`);
});

test('friendships and traits are saved with the town', () => {
  const sim = new Sim(2);
  run(sim, 60 * 6);
  assert.ok(Object.keys(sim.bonds).length > 0);
  const saved = JSON.parse(JSON.stringify(sim.save()));
  const copy = new Sim(saved.seed, saved);
  assert.deepEqual(copy.bonds, sim.bonds);
  assert.deepEqual(copy.frogs.map((f) => f.traits), sim.frogs.map((f) => f.traits));
  for (const f of sim.frogs) {
    assert.deepEqual(friendsOf(copy, copy.frogs[f.id]).friends.map((o) => o.id), friendsOf(sim, f).friends.map((o) => o.id));
  }
  // A town saved before frogs had natures gets some on loading.
  const old = JSON.parse(JSON.stringify(sim.save()));
  delete old.bonds;
  for (const f of old.frogs) delete f.traits;
  const again = new Sim(old.seed, old);
  assert.ok(again.frogs.every((f) => f.traits.length === 2));
  assert.deepEqual(again.bonds, {});
});

test('frogs make friends and fall in love by themselves, with no matchmaking', async () => {
  const { playerStep } = await import('./player.js');
  let couples = 0, friends = 0, natters = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const sim = new Sim(seed);
    let paired = false;
    while (sim.town.day <= 4) {
      for (let i = 0; i < 300; i++) sim.update(DT);
      playerStep(sim);
      for (const e of sim.drainEvents()) {
        if (e.type === 'couple') paired = true;
        if (e.type === 'friends') friends++;
        if (e.type === 'natter') natters++;
      }
    }
    if (paired) couples++;
  }
  assert.ok(couples >= 4, `only ${couples} of 6 towns had a couple by day 4`);
  assert.ok(friends >= 12, `only ${friends} friendships in 6 towns by day 4`);
  assert.ok(natters >= 10, 'workmates never nattered');
});

test('workmates warm to each other, unless their natures clash', () => {
  const sim = new Sim(4);
  const [a, b, c, d] = sim.frogs;
  a.traits = ['cheerful', 'brave']; b.traits = ['cheerful', 'brainy'];
  c.traits = ['cheerful', 'hardworker']; d.traits = ['grumpy', 'lazy'];
  for (let i = 0; i < 120 * 60; i++) {
    for (const f of [a, b, c, d]) { f.state = 'act'; f.act = { type: 'work', b: f === a || f === b ? 98 : 99 }; }
    c.x = d.x + 500; a.x = b.x + 500;
    bondTick(sim, DT);
  }
  assert.ok(liking(sim, a, b) > 0.1, `matching workmates: ${liking(sim, a, b)}`);
  assert.ok(liking(sim, c, d) < -0.05, `clashing workmates: ${liking(sim, c, d)}`);
  assert.equal(liking(sim, a, c), 0, 'frogs at different places far apart are strangers');
  // Side by side alone never makes best friends: that takes doing things together.
  for (let i = 0; i < 2000 * 60; i++) { for (const f of [a, b]) { f.state = 'act'; f.act = { type: 'work', b: 98 }; } bondTick(sim, DT); }
  assert.ok(liking(sim, a, b) <= 0.551);
});
