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
