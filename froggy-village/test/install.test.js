// The home-screen install: the offline copy must hold every file the game loads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');

test('the service worker keeps a copy of every file the game needs', () => {
  const sw = read('sw.js');
  const listed = new Set([...sw.matchAll(/^\s+'([^']+)',$/gm)].map((m) => m[1]));
  const need = ['index.html', 'style.css', 'manifest.webmanifest',
    ...readdirSync(new URL('js/', root)).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ...readdirSync(new URL('lib/', root)).filter((f) => f.endsWith('.js')).map((f) => `lib/${f}`),
    ...readdirSync(new URL('icons/', root)).map((f) => `icons/${f}`)];
  for (const f of need) assert.ok(listed.has(f), `${f} is missing from sw.js`);
  for (const f of listed) if (f !== './') assert.doesNotThrow(() => read(f), `${f} is listed but does not exist`);
});

test('the manifest points at icons that exist', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'standalone');
  for (const i of m.icons) assert.doesNotThrow(() => readFileSync(new URL(i.src, root)));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  assert.match(read('index.html'), /rel="manifest"/);
});

test('a new version waits to be asked for, and the game asks', () => {
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  const main = readFileSync(new URL('js/main.js', root), 'utf8');
  // Only the very first install takes over at once; an update waits for the player.
  assert.match(sw, /self\.registration\.active \? null : self\.skipWaiting\(\)/);
  assert.match(sw, /e\.data === 'update'\) self\.skipWaiting\(\)/);
  assert.match(main, /waiting\.postMessage\('update'\)/);
  assert.match(main, /visibilitychange/);
  const html = readFileSync(new URL('index.html', root), 'utf8');
  for (const id of ['update', 'update-go', 'update-later']) assert.ok(html.includes(`id="${id}"`), id);
});

test('nothing in a class is written twice under one name, as the second would silently replace the first', () => {
  for (const f of readdirSync(new URL('js/', root)).filter((n) => n.endsWith('.js'))) {
    const seen = new Set();
    let cls = '';
    for (const line of read(`js/${f}`).split('\n')) {
      cls = line.match(/^(?:export )?class (\w+)/)?.[1] || cls;
      const name = line.match(/^ {2}(?:async )?([a-zA-Z]\w*)\(.*\) \{$/)?.[1];
      if (!name || ['if', 'for', 'while', 'switch'].includes(name)) continue;
      assert.ok(!seen.has(`${cls}.${name}`), `${cls}.${name} is written twice in ${f}`);
      seen.add(`${cls}.${name}`);
    }
  }
});
