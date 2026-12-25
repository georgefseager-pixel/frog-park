// The build menu: every building has one page, and what the town needs is marked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js';
import { BUILDABLE, KINDS } from '../js/town.js';
import { MILESTONES } from '../js/progress.js';
import { PAGES, UI } from '../js/ui.js';
import { RABBITS } from '../js/rabbits.js';
import { ILLS } from '../js/health.js';
import { LEVELS } from '../js/levels.js';
import { readFileSync } from 'node:fs';

test('every building is on exactly one page of the build menu', () => {
  const all = Object.values(PAGES).flatMap((p) => p.kinds);
  assert.deepEqual([...all].sort(), [...BUILDABLE].sort());
  for (const p of Object.values(PAGES)) assert.ok(KINDS[p.face]);
});

test('what the hint asks for is marked as needed', () => {
  const sim = new Sim(4), ask = (line) => [...UI.prototype.wanted.call({ sim, advice: () => line })];
  assert.deepEqual(ask('Tap the hammer and build a bug farm'), ['farm']);
  assert.deepEqual(ask('3 frogs have no bed: build houses'), ['house']);
  assert.deepEqual(ask('Nobody is building the larder: drop a frog on it to help'), []);
  assert.deepEqual(ask('Asta is poorly. Build a clinic'), [], 'not before it can be built');
  assert.deepEqual(ask(null), []);
  sim.town.size = 1;
  assert.deepEqual(ask('The clinic needs herbs: build a herb garden'), ['herbs']);
  assert.deepEqual(ask('Rabbits are coming! Build a guard post, hedges or snares').sort(), ['guard', 'hedge', 'snare']);
});

test('every milestone has a medal', () => {
  const src = readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8');
  const badge = src.slice(src.indexOf('const BADGE'), src.indexOf('};', src.indexOf('const BADGE')));
  for (const m of MILESTONES) assert.ok(badge.includes(`${m.id}: [`) || badge.includes(`'${m.id}': [`), m.id);
});

test('descriptions stay short enough to read at a glance', () => {
  for (const [k, K] of Object.entries(KINDS)) assert.ok(K.about.length <= 42, `${k}: ${K.about}`);
  for (const k of Object.values(RABBITS)) assert.ok(k.about.length <= 42, k.about);
  for (const l of Object.values(ILLS)) assert.ok(l.tip.length <= 48, l.tip);
  for (const l of Object.values(LEVELS)) assert.ok(l.blurb.length <= 55, l.blurb);
  // The hints at the bottom of the screen: as written, leaving out what is filled in.
  const src = readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'), at = src.indexOf('  advice() {');
  for (const [, text] of src.slice(at, src.indexOf('\n  }\n', at)).matchAll(/'([A-Z][^'\n]{12,})'/g)) assert.ok(text.length <= 52, text);
});
