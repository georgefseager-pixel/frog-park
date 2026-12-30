// The voices in a fight: every word said out loud is the word on the screen, and it's heard when it should be.
import test from 'node:test'; import assert from 'node:assert/strict'; import { statSync } from 'node:fs';
import { CRIT, DIE, BLED } from '../data/voices.js'; import { BOOK } from '../sim/talk.js'; import { SQUAD } from '../data/units.js'; import { hear } from '../tools/hear.mjs'; import { dice } from '../sim/mapgen.js';
const ALL = Object.keys(SQUAD), four = seed => dice(seed).mix(ALL).slice(0, 4);

test('what is on the screen after a critical hit is what was recorded, for everybody', () => {
  for (const k of ALL) { const on = BOOK.crit[k].map(e => { assert.equal(e.lines.length, 1); assert.equal(e.lines[0].who, undefined); assert.ok(e.need.every(t => t === 'kill'), e.need.join()); return e.lines[0].text; }); assert.deepEqual([...on].sort(), Object.keys(CRIT[k]).sort(), k); assert.ok(BOOK.crit[k].filter(e => !e.need.length).length >= 4, k + ' has enough for something still standing'); }
});
test('everybody has a way to go, and it is cut off before the recording ends', () => { for (const k of ALL) { assert.equal(DIE[k].length, 2); assert.equal(BLED[k].length, 1); for (const [, secs, cut] of [...DIE[k], ...BLED[k]]) assert.ok(cut > 0.3 && cut < 1.2 && secs - cut > 0.7, `${k}: ${cut} of ${secs}`); } });
test('none of them run into each other', () => { const all = [...Object.values(CRIT).flatMap(Object.values), ...Object.values(DIE).flat(), ...Object.values(BLED).flat()].sort((a, b) => a[0] - b[0]); assert.equal(all.length, Object.values(CRIT).flatMap(Object.values).length + 24); all.forEach(([at, secs], n) => { assert.ok(secs > 0.4 && secs < 2.4, secs + 's'); if (n) assert.ok(at >= all[n - 1][0] + all[n - 1][1] + 0.05); }); assert.ok(statSync(new URL('../sounds/voices.mp3', import.meta.url)).size < 1e6); });
test('a critical hit gets a line from whoever made it, nearly always, and only the right ones', () => {
  let crits = 0, said = 0; const last = {}; for (let s = 1; s <= 60; s++) { const r = hear(s, four(s)); crits += r.crits; for (const g of r.out.filter(g => g.key === 'crit')) { said++; const l = g.lines[0]; assert.ok(CRIT[l.who][l.text], l.text); assert.equal(l.id, g.by.id); if (BOOK.crit[l.who].find(e => e.lines[0].text === l.text).need.includes('kill')) assert.ok(g.killed, l.text + ' and it is still standing'); assert.notEqual(last[s + l.who], l.text, 'twice running'); last[s + l.who] = l.text; } }
  assert.ok(crits > 60, crits + ' criticals'); assert.ok(said / crits > 0.7 && said / crits < 1, `${said} of ${crits}`);
});
