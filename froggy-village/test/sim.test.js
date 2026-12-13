// Plays the toy without any graphics to check the rules hold up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { BOUNDS, POND_DEPTH, pondAt, pondDepth } from '../js/world.js';
import { HEAD, HIPL, HIPR, FOOTL } from '../js/ragdoll.js';

const DT = 1 / 60;
const run = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.update(DT); };

function assertSane(sim) {
  for (const f of sim.frogs) {
    for (const k of ['x', 'y', 'z', 'sq', 'dir', 'limp']) assert.ok(Number.isFinite(f[k]), `${f.name}.${k} is ${f[k]}`);
    assert.ok(f.x >= BOUNDS.minX - 1 && f.x <= BOUNDS.maxX + 1, `${f.name} x out of bounds: ${f.x}`);
    assert.ok(f.y >= BOUNDS.minY - 1 && f.y <= BOUNDS.maxY + 1, `${f.name} y out of bounds: ${f.y}`);
    assert.ok(f.z >= -0.001, `${f.name} is underground: ${f.z}`);
    // Every point of the body is a real number and has not fallen through the world.
    const { pos, vel } = f.rag;
    for (let i = 0; i < pos.length; i++) {
      assert.ok(Number.isFinite(pos[i]) && Number.isFinite(vel[i]), `${f.name} body point ${i} is ${pos[i]} moving ${vel[i]}`);
      if (i % 3 === 2) assert.ok(pos[i] > -POND_DEPTH - 80 && pos[i] < 2500, `${f.name} body height is ${pos[i]}`);
    }
  }
}

const height = (f, i) => f.rag.pos[i * 3 + 2];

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

test('a carried frog dangles from wherever it is gripped', () => {
  const sim = new Sim(10);
  const f = sim.frogs[0];
  // As in the game, it is lifted straight up from where it stands.
  assert.ok(sim.grab(f.id, f.x, f.y, 90, HEAD));
  run(sim, 1);
  assert.equal(f.state, 'held');
  assert.ok(Math.abs(height(f, HEAD) - 90) < 3, `head held at ${height(f, HEAD)}`);
  assert.ok(height(f, HIPL) < height(f, HEAD) - 15 && height(f, HIPR) < height(f, HEAD) - 15, 'the body hangs below the head');
  assert.ok(height(f, HIPL) > 5, 'the frog is lifted clear of the grass');
  sim.release(0, 0, false);
  run(sim, 1.5);
  assert.ok(sim.grab(f.id, f.x, f.y, 90, FOOTL));
  run(sim, 1);
  assert.ok(height(f, HEAD) < height(f, FOOTL) - 15, 'held by a foot, it hangs upside down');
  assertSane(sim);
});

test('a gentle drop on grass lands on its feet where it was let go', () => {
  const sim = new Sim(11);
  const f = sim.frogs[0];
  assert.ok(sim.grab(f.id, 200, 300, 90));
  run(sim, 0.6);
  sim.release(0, 0, false);
  run(sim, 1.5);
  assert.equal(f.state, 'idle');
  assert.ok(Math.hypot(f.x - 200, f.y - 300) < 2, `landed at ${f.x}, ${f.y}`);
  assert.equal(f.z, 0);
  assert.ok(height(f, HEAD) > height(f, HIPL) + 15, 'it is standing up');
});

test('a tossed frog tumbles, flops on the grass and then gets back up', () => {
  const sim = new Sim(21);
  const f = sim.frogs[0];
  sim.grab(f.id, 200, 300, 90);
  run(sim, 0.4);
  sim.drainEvents();
  sim.release(500, 120, true);
  // Follow it until it stops being a ragdoll, then give it a second to stand up.
  let lowest = Infinity, flew = 0;
  while (f.state === 'air' && flew < 600) {
    sim.update(DT);
    flew++;
    lowest = Math.min(lowest, height(f, HEAD));
  }
  assert.ok(flew > 20 && flew < 480, `it was in the air for ${flew} steps`);
  assert.ok(lowest < 25, `the head never came near the ground: ${lowest}`);
  assert.equal(f.state, 'idle');
  assert.ok(f.limp > 0.9, 'it starts out flopped on the grass');
  run(sim, 1);
  assert.ok(f.x > 280, `it only got to x = ${f.x}`);
  assert.ok(f.limp < 0.05, 'it has finished picking itself up');
  assert.ok(height(f, HEAD) > height(f, HIPL) + 15, 'it is standing up again');
  assert.ok(sim.drainEvents().some((e) => e.type === 'bounce'));
});

test('a tossed frog bounces back up off the grass', () => {
  // Just after it first lands, the body as a whole is on its way back up.
  const torso = (f) => (height(f, HIPL) + height(f, HIPR) + height(f, 1) + height(f, 2)) / 4;
  for (const seed of [21, 22, 23, 24, 25, 26]) {
    const sim = new Sim(seed);
    const f = sim.frogs[0];
    sim.world.ponds.forEach((p) => { p.cx = -5000; });
    sim.grab(f.id, 200, 300, 118);
    run(sim, 0.5);
    sim.drainEvents();
    sim.release(700, 500, true);
    let sinceLanding = -1, before = 0, up = 0, peak = 0, steps = 0;
    while (f.state === 'air' && steps++ < 600) {
      before = torso(f);
      sim.update(DT);
      if (sinceLanding < 0 && sim.drainEvents().some((e) => e.type === 'bounce')) sinceLanding = 0;
      if (sinceLanding >= 0) {
        if (sinceLanding++ === 4) up = (torso(f) - before) / DT;
        peak = Math.max(peak, torso(f));
      }
    }
    assert.ok(sinceLanding > 4, `seed ${seed}: it never landed`);
    assert.ok(up > 90, `seed ${seed}: it left the ground at only ${up.toFixed(0)}`);
    assert.ok(peak < 70, `seed ${seed}: it bounced far too high, ${peak.toFixed(0)}`);
    assert.ok(steps < 360, `seed ${seed}: it took ${steps} steps to come to rest`);
    assertSane(sim);
  }
});

test('a toss into the pond makes a splash and a happy swimmer', () => {
  const sim = new Sim(12);
  const f = sim.frogs[1];
  const pond = sim.world.ponds[0];
  sim.grab(f.id, pond.cx - 340, pond.cy, 90);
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
  sim.grab(f.id, 140, pond.cy, 40);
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
  sim.grab(f.id, 200, 300, 90);
  run(sim, 0.4);
  sim.drainEvents();
  sim.release(-1400, -300, true);
  let sawDizzy = false;
  for (let i = 0; i < 420; i++) { sim.update(DT); if (f.state === 'dizzy') sawDizzy = true; assertSane(sim); }
  const types = sim.drainEvents().map((e) => e.type);
  assert.ok(types.includes('bonk'), `events were ${types}`);
  assert.ok(types.includes('bounce'));
  assert.ok(sawDizzy);
  assert.notEqual(f.state, 'air');
});

test('only one frog can be held, and a held frog can be caught again mid-air', () => {
  const sim = new Sim(15);
  assert.ok(sim.grab(0, 300, 300, 90));
  assert.equal(sim.grab(1, 300, 300, 90), false);
  sim.release(300, 0, true);
  run(sim, 0.1);
  assert.equal(sim.frogs[0].state, 'air');
  assert.ok(sim.grab(0, 320, 300, 90));
  assert.equal(sim.frogs[0].state, 'held');
});

test('landing on a lily pad frees it again when the frog is picked up', () => {
  const sim = new Sim(16);
  const pad = sim.world.pads[0];
  const f = sim.frogs[4];
  sim.grab(f.id, pad.x, pad.y, 90);
  run(sim, 0.6);
  sim.release(0, 0, false);
  run(sim, 1);
  assert.equal(f.state, 'pad');
  assert.equal(pad.occupant, f.id);
  sim.grab(f.id, pad.x, pad.y, 90);
  assert.equal(pad.occupant, null);
});

test('thousands of random grabs and tosses never break the toy', () => {
  const sim = new Sim(99);
  const rng = sim.rng;
  for (let i = 0; i < 3000; i++) {
    const f = sim.frogs[Math.floor(rng() * 6)];
    if (sim.grab(f.id, rng.range(0, 1000), rng.range(0, 1800), rng.range(40, 110), rng.int(0, 8))) {
      run(sim, rng.range(0.02, 0.4));
      sim.moveHeld(rng.range(-200, 1200), rng.range(-200, 2000), rng.range(40, 110));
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

// ---- frogs bumping into each other ----

// A meadow with no ponds in the way and the frogs stood where the test wants them.
function arrange(seed, spots, count = 6) {
  const sim = new Sim(seed);
  sim.world.ponds.forEach((p) => { p.cx = -5000; });
  if (count !== 6) { sim.frogs.length = 0; sim.spawnFrogs(count); }
  sim.frogs.forEach((f, i) => {
    const [x, y] = spots[i] || [900, 1700 - i * 60];
    f.state = 'idle'; f.t = 999; f.x = x; f.y = y; f.hop = null; f.target = null;
  });
  run(sim, 0.6);
  sim.drainEvents();
  return sim;
}

// Carries the held frog smoothly to a spot, as a finger would.
function carry(sim, x, y, z, seconds = 0.7) {
  const f = sim.held, x0 = f.hx, y0 = f.hy, steps = seconds * 60;
  for (let i = 1; i <= steps; i++) {
    sim.moveHeld(x0 + ((x - x0) * i) / steps, y0 + ((y - y0) * i) / steps, z);
    sim.update(DT);
  }
  run(sim, 0.5);
}

// Runs the game on, noting which frogs tumbled and which events happened.
function watch(sim, seconds) {
  const tumbled = new Set(), events = [];
  for (let i = 0; i < seconds * 60; i++) {
    sim.update(DT);
    events.push(...sim.drainEvents());
    for (const f of sim.frogs) if (f.state === 'air') tumbled.add(f.id);
  }
  return { tumbled, events };
}

test('a thrown frog bowls over the frogs it lands among', () => {
  for (const seed of [1, 2, 3]) {
    const sim = arrange(seed, [[300, 500], [300, 620], [300, 680], [300, 740]]);
    const [a, b] = sim.frogs;
    sim.grab(a.id, 300, 500, 118);
    run(sim, 0.5);
    sim.release(0, 500, true);
    const { tumbled, events } = watch(sim, 6);
    const knocks = events.filter((e) => e.type === 'knock');
    assert.ok(knocks.length >= 1, `seed ${seed}: nobody was knocked over`);
    assert.ok(knocks.every((e) => tumbled.has(e.id)), 'a knocked frog tumbles');
    assert.ok(tumbled.size >= 2, `seed ${seed}: only ${tumbled.size} frog tumbled`);
    assert.ok(Math.hypot(b.x - 300, b.y - 620) > 5 || tumbled.has(2) || tumbled.has(3), 'something in the row was moved');
    assert.ok(sim.frogs.every((f) => f.state !== 'air'), `seed ${seed}: someone is still tumbling after six seconds`);
    assertSane(sim);
  }
});

test('a frog dropped on top of another sends them both tumbling', () => {
  for (const seed of [1, 2, 3, 4, 28]) {
    const sim = arrange(seed, [[300, 500], [500, 800]]);
    const [a, b] = sim.frogs;
    sim.grab(a.id, 300, 500, 118);
    run(sim, 0.3);
    carry(sim, 500, 800, 118 * a.size);
    assert.equal(b.state, 'idle', 'carrying a frog overhead leaves the one below alone');
    sim.release(0, 0, false);
    const { tumbled, events } = watch(sim, 5);
    assert.ok(tumbled.has(a.id) && tumbled.has(b.id), `seed ${seed}: tumbled ${[...tumbled]}`);
    assert.ok(events.some((e) => e.type === 'knock' && e.id === b.id), 'the frog underneath was knocked over');
    assert.ok(a.state !== 'air' && b.state !== 'air', 'they both get up again');
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 25, 'they do not end up standing inside each other');
    assertSane(sim);
  }
});

test('a frog set down beside another leaves it standing', () => {
  const sim = arrange(1, [[300, 500], [500, 800]]);
  const [a, b] = sim.frogs;
  // Already a couple, so this is not a blind date (which can end in a slap).
  a.partner = b.id; b.partner = a.id;
  sim.grab(a.id, 300, 500, 118);
  run(sim, 0.3);
  carry(sim, 440, 800, 118 * a.size);
  sim.release(0, 0, false);
  const first = watch(sim, 0.6);
  assert.ok(Math.abs(a.x - 440) < 3 && Math.abs(a.y - 800) < 3, 'it lands where it was let go');
  const { tumbled, events } = watch(sim, 2.4);
  assert.equal(tumbled.size + first.tumbled.size, 0);
  assert.ok(![...first.events, ...events].some((e) => e.type === 'knock'));
  assert.ok(['idle', 'hop', 'act'].includes(b.state), `the other frog is ${b.state}`);
});

test('a frog swung hard on the finger knocks over one it hits, but a slow carry does not', () => {
  const swing = (speed) => {
    const sim = arrange(5, [[300, 500], [500, 500]]);
    const b = sim.frogs[1];
    sim.grab(0, 300, 500, 118, FOOTL); // held by a foot, so its head hangs low
    run(sim, 0.7);
    let knocked = false;
    for (let x = 300; x < 700; x += speed / 60) {
      sim.moveHeld(x, 500, 118);
      sim.update(DT);
      if (b.state === 'air') knocked = true;
    }
    assertSane(sim);
    return knocked;
  };
  assert.equal(swing(480), true);
  assert.equal(swing(150), false);
});

test('a frog knocked off a lily pad leaves the pad free', () => {
  const sim = new Sim(16);
  const pad = sim.world.pads[0];
  const [a, b] = [sim.frogs[4], sim.frogs[2]];
  sim.grab(b.id, pad.x, pad.y, 90);
  run(sim, 0.6);
  sim.release(0, 0, false);
  run(sim, 1);
  assert.equal(b.state, 'pad');
  sim.grab(a.id, a.x, a.y, 118);
  run(sim, 0.3);
  carry(sim, pad.x, pad.y, 118 * a.size);
  assert.equal(b.state, 'pad');
  sim.release(0, 0, false);
  const { tumbled } = watch(sim, 4);
  assert.ok(tumbled.has(b.id), 'the frog on the pad was knocked off');
  for (const f of [a, b]) assert.ok(f.state === 'swim' || f.state === 'pad', `${f.name} ended ${f.state}`);
  // Whoever is on a pad now, the pad knows about it, and nobody else is recorded.
  sim.world.pads.forEach((p, i) => {
    const sitter = sim.frogs.find((f) => f.state === 'pad' && f.pad === i);
    assert.equal(p.occupant, sitter ? sitter.id : null);
  });
  assertSane(sim);
});

test('a frog thrown into a crowd makes a mess that settles down again', () => {
  for (const seed of [1, 2]) {
    const spots = [[500, 300]];
    for (let k = 0; k < 25; k++) spots.push([500 + ((k % 5) - 2) * 45, 520 + Math.floor(k / 5) * 45]);
    const sim = arrange(seed, spots, 26);
    sim.grab(0, 500, 300, 118);
    run(sim, 0.5);
    sim.release(0, 1000, true);
    const down = new Set();
    for (let i = 0; i < 8 * 60; i++) {
      sim.update(DT);
      for (const f of sim.frogs) if (f.state === 'idle') f.t = 999; // nobody wanders off
      for (const e of sim.drainEvents()) if (e.type === 'knock') down.add(e.id);
      if (i % 20 === 0) assertSane(sim);
    }
    assert.ok(down.size >= 2, `seed ${seed}: only ${down.size} knocked over`);
    assert.ok(down.size <= 20, `seed ${seed}: ${down.size} of 25 went over from one throw`);
    assert.ok(sim.frogs.every((f) => f.state !== 'air'), `seed ${seed}: still tumbling after eight seconds`);
  }
});

// Puts a frog swimming at a spot in the big pond and keeps it there for a while.
function swimAt(sim, f, x, y) {
  const pond = sim.world.ponds[0];
  sim.leavePad(f);
  sim.enterSwim(f, pond, 0);
  f.x = x; f.y = y;
  f.t = 999; f.swimTarget = null; f.swimPause = 999;
}

test('a frog dropped on a swimmer sends them both tumbling into the water', () => {
  for (const seed of [1, 2, 3]) {
    const sim = new Sim(seed);
    const [a, b] = sim.frogs;
    const pond = sim.world.ponds[0];
    // Somewhere in open water, clear of the lily pads.
    let x = pond.cx, y = pond.cy + 120;
    for (let k = 0; sim.world.pads.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + 50) && k < 50; k++) x += 15;
    swimAt(sim, b, x, y);
    run(sim, 0.5);
    sim.grab(a.id, a.x, a.y, 118);
    carry(sim, x, y, 118);
    sim.drainEvents();
    sim.release(0, 0, false);
    const { tumbled, events } = watch(sim, 3);
    assert.ok(tumbled.has(b.id), `seed ${seed}: the swimmer was knocked`);
    assert.ok(events.some((e) => e.type === 'knock' && e.id === b.id));
    run(sim, 6);
    assert.ok(['swim', 'pad', 'idle', 'hop'].includes(b.state), `seed ${seed}: it carries on (${b.state})`);
  }
});

test('frogs do not walk or swim through each other', () => {
  for (const seed of [1, 2, 3, 4]) {
    const sim = new Sim(seed);
    let close = 0, frames = 0;
    for (let i = 0; i < 60 * 240; i++) {
      sim.update(DT);
      sim.drainEvents();
      const fs = sim.frogs.filter((f) => ['idle', 'hop', 'act', 'dizzy', 'swim', 'pad'].includes(f.state));
      for (let p = 0; p < fs.length; p++) {
        for (let q = p + 1; q < fs.length; q++) {
          frames++;
          // Two frogs hugging or playing leapfrog are meant to be close.
          if (fs[p].act?.type === 'social' && fs[p].act.with === fs[q].id) continue;
          if (Math.hypot(fs[p].x - fs[q].x, fs[p].y - fs[q].y) < 14.5 * (fs[p].size + fs[q].size) * 0.6) close++;
        }
      }
    }
    assert.equal(close, 0, `seed ${seed}: two frogs were inside each other`);
  }
  // Two frogs sent straight at each other's spot get past without merging.
  const sim = arrange(5, [[300, 600], [460, 600]]);
  const [a, b] = sim.frogs;
  a.target = { x: 460, y: 600 }; b.target = { x: 300, y: 600 };
  sim.nextHop(a, 0); sim.nextHop(b, 0);
  let nearest = Infinity;
  for (let i = 0; i < 60 * 4; i++) { sim.update(DT); nearest = Math.min(nearest, Math.hypot(a.x - b.x, a.y - b.y)); }
  assert.ok(nearest > 14.5 * (a.size + b.size) * 0.7, `they came within ${nearest.toFixed(1)}`);
});

test('a swimmer caught in a pocket between lily pads finds its way out', () => {
  // In this pond three pads stand close enough to make a pocket with no way through.
  const sim = new Sim(32);
  sim.frogs.slice(1).forEach((o, k) => { o.x = 900; o.y = 1700 - k * 60; o.t = 999; o.socialT = 999; });
  const f = sim.frogs[0];
  swimAt(sim, f, 306, 722);
  f.swimTarget = { x: 466, y: 910 };
  run(sim, 7.5);
  // Now in the pocket, it is called away to the shore beyond the pads.
  f.leaving = true;
  f.swimTarget = { x: 155, y: 836 };
  let i = 0;
  while (f.state === 'swim' && i++ < 60 * 20) sim.update(DT);
  assert.notEqual(f.state, 'swim', 'still stuck after 20 seconds');
  assert.ok(f.x < 300, 'it came out on the far side');
});

test('swimmers go round lily pads rather than under them', () => {
  const sim = new Sim(3);
  const pond = sim.world.ponds[0];
  const f = sim.frogs[0];
  // The others wait well out of the way, so only the pads are in the swimmer's path.
  sim.frogs.slice(1).forEach((o, i) => { o.x = 900; o.y = 1700 - i * 60; o.t = 999; o.socialT = 999; });
  let under = 0, swimming = 0;
  for (const pad of sim.world.pads) {
    // Start on one side of the pad and send the frog to the far side.
    const ang = Math.atan2(pad.y - pond.cy, pad.x - pond.cx);
    const ox = Math.cos(ang + Math.PI / 2), oy = Math.sin(ang + Math.PI / 2);
    swimAt(sim, f, pad.x - ox * (pad.r + 30), pad.y - oy * (pad.r + 30));
    f.swimTarget = { x: pad.x + ox * (pad.r + 30), y: pad.y + oy * (pad.r + 30) };
    f.padGoal = -1;
    for (let i = 0; i < 60 * 5 && f.swimTarget; i++) {
      sim.update(DT);
      if (f.state !== 'swim') break;
      swimming++;
      if (Math.hypot(f.x - pad.x, f.y - pad.y) < pad.r) under++;
    }
    assert.ok(Math.hypot(f.x - (pad.x + ox * (pad.r + 30)), f.y - (pad.y + oy * (pad.r + 30))) < 20 || !f.swimTarget, 'it got to the far side');
  }
  assert.ok(swimming > 100);
  assert.equal(under, 0, 'it never swam under a pad');
});
