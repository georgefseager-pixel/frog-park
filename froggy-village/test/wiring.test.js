// The page's wiring: things a typo there could quietly break.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('no action is listed twice (the later one would silently replace the first)', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('const act = {'), src.indexOf('\n};', src.indexOf('const act = {')));
  const keys = [...body.matchAll(/^ {2}([A-Za-z]\w*)\s*[:(,]/gm)].map((m) => m[1]);
  assert.ok(keys.length > 20 && keys.includes('speed') && keys.includes('speedo'));
  const twice = keys.filter((k, i) => keys.indexOf(k) !== i);
  assert.deepEqual(twice, []);
});

test('every action the menus call exists', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const ui = readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8');
  const body = main.slice(main.indexOf('const act = {'), main.indexOf('\n};', main.indexOf('const act = {')));
  const keys = new Set([...body.matchAll(/^ {2}([A-Za-z]\w*)\s*[:(,]/gm)].map((m) => m[1]));
  // this.act.x(...) or a bare act.x(...), leaving out optional ones (act.x?.()) and frogs' own f.act.
  const used = new Set([...ui.matchAll(/(?:this\.act|(?<![\w.])act)\.(\w+)(?![\w?])/g)].map((m) => m[1]));
  for (const k of used) assert.ok(keys.has(k), `ui.js calls act.${k}, which main.js does not have`);
});
