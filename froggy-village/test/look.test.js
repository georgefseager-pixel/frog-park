// What frogs look like: their many colours, kept with the town.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { COATS, colours } from '../js/coats.js';

const coatOf = (f) => COATS.find((c) => Math.abs(c.h - f.hue) <= 5 && c.s === f.sat && c.l === f.light);

test('frogs come in many colours, and each camp is a mix', () => {
  const seen = new Set(), families = new Set(), marks = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const sim = new Sim(seed);
    const fams = {};
    for (const f of sim.frogs) {
      const coat = coatOf(f);
      assert.ok(coat, `seed ${seed}: ${f.name} has a colour not on the list`);
      seen.add(coat.name);
      families.add(coat.fam);
      fams[coat.fam] = (fams[coat.fam] || 0) + 1;
      const c = colours(f);
      for (const part of [c.skin, c.mark, c.belly]) {
        assert.equal(part.length, 3);
        assert.ok(part.every(Number.isFinite));
        assert.ok(part[1] >= 0 && part[1] <= 100 && part[2] >= 0 && part[2] <= 100);
      }
      if (f.pattern !== 'plain') marks.add(c.mark.map(Math.round).join());
    }
    assert.equal(new Set(sim.frogs.map(coatOf)).size, 6, `seed ${seed}: two settlers share a colour`);
    assert.ok(Object.values(fams).every((n) => n <= 2), `seed ${seed}: ${JSON.stringify(fams)}`);
  }
  assert.ok(COATS.length >= 35);
  assert.ok(seen.size >= 32, `only ${seen.size} colours in 40 camps`);
  assert.equal(families.size, 6);
  assert.ok(marks.size >= 60, `only ${marks.size} different markings`);
});

test('a frog keeps its colours when the town is saved and loaded', () => {
  const sim = new Sim(4);
  const saved = JSON.parse(JSON.stringify(sim.save()));
  const again = new Sim(saved.seed, saved);
  assert.deepEqual(again.frogs.map(colours), sim.frogs.map(colours));
  assert.deepEqual(again.frogs.map((f) => f.pattern), sim.frogs.map((f) => f.pattern));
  // Frogs saved before markings and bellies had colours of their own still look as they did.
  for (const f of saved.frogs) { delete f.mark; delete f.belly; }
  const old = new Sim(saved.seed, saved);
  for (const f of old.frogs) {
    const c = colours(f);
    assert.deepEqual(c.mark, [f.hue, f.sat, f.light * 0.74]);
    assert.deepEqual(c.belly, [f.hue + 7, f.sat * 0.75, 90]);
  }
});
