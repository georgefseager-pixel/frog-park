// Everything the actors can do is one big object put together out of several files. Two with the same name and one of them quietly stops working:
// being hurt had a room() and so did the Moth, and the Moth's first landing fell over
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL(`../view/${f}`, import.meta.url), 'utf8');
test('nothing the actors can do is written twice under one name', async () => {
  const play = src('play.js'), parts = /Object\.assign\(Play\.prototype, ([^)]+)\)/.exec(play)[1].split(', '), from = Object.fromEntries(parts.map(p => [p, new RegExp(`import \\{[^}]*\\b${p}\\b[^}]*\\} from '\\./([a-z]+\\.js)'`).exec(play)[1]])), seen = Object.create(null); assert.ok(parts.length > 5);
  for (const p of parts) { const o = (await import(`../view/${from[p]}`))[p]; for (const k of Object.keys(o)) { assert.ok(!seen[k], `${k} is in ${p} and ${seen[k]}`); seen[k] = p; } }
  const own = [...play.slice(play.indexOf('class Play')).matchAll(/^ {2}(?:async |get )?([a-zA-Z_]+)\(/gm)].map(m => m[1]); for (const k of own) assert.ok(!seen[k], `${k} is in play.js and ${seen[k]}`);
});
