import test from 'node:test'; import assert from 'node:assert/strict'; import { MOTTOS } from '../data/mottos.js'; import { SQUAD } from '../data/units.js';
test('everybody has something to say on the title, and all of it is short enough for the gap', () => {
  assert.deepEqual(Object.keys(MOTTOS).sort(), Object.keys(SQUAD).sort()); const seen = new Set();
  for (const [who, list] of Object.entries(MOTTOS)) { assert.ok(list.length >= 6, who); for (const m of list) { const t = m.replaceAll('*', ''); assert.ok(!seen.has(t), 'twice: ' + t); seen.add(t); assert.equal(m.split('*').length % 2, 1, 'a star is missing: ' + m); assert.ok(t.length <= 34, `${t.length} letters: ${t}`); assert.ok(t.split(' ').every(w => w.replace(/[.,?!]/g, '').length <= 11), 'a long word: ' + t); assert.match(t, /[.?!]$/, t); assert.ok(!/[—–]/.test(t), t); } }
});
