#!/usr/bin/env node
/* Drizzle Dell is a branching route: a careful player can stay out of notice range (4 tiles) of some
 * long-grass patches, but not all. Checks every open tile is reachable, groups the grass into patches
 * (the trail splits a patch in two; halves within 2 tiles count as one), and finds the fewest patches
 * you must pass within range of to get from the village to the flooded stream.
 *   node tests/route.js */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
global.SH = {};
for (const f of ['src/palette.js', 'src/world/tiles.js', 'src/world/maps.js']) { try { eval(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { if (f.endsWith('maps.js')) throw e; } }
const R = SH.maps.get('meadow').rows, B = new Set('#Tto-|LS~gYhXWwkBKFbpm'.split('')), RANGE = 4;
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const open = (x, y) => R[y] && R[y][x] != null && !B.has(R[y][x]);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// everything reachable from the way in
const seen = new Set(['12,0']), q = [[12, 0]];
while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const n = (x + dx) + ',' + (y + dy); if (open(x + dx, y + dy) && !seen.has(n)) { seen.add(n); q.push([x + dx, y + dy]); } } }
let total = 0; R.forEach((r, y) => [...r].forEach((c, x) => { if (!B.has(c)) total++; }));
ok(seen.size === total, `every open tile is reachable (${seen.size}/${total})`);

// grass patches
const cells = []; R.forEach((r, y) => [...r].forEach((c, x) => { if (c === '"') cells.push([x, y]); }));
const pid = cells.map((_, i) => i), find = (i) => (pid[i] === i ? i : (pid[i] = find(pid[i])));
cells.forEach(([x, y], i) => cells.forEach(([a, b], j) => { if (j > i && Math.abs(a - x) + Math.abs(b - y) <= 2) pid[find(j)] = find(i); }));
const groups = {}; cells.forEach((c, i) => (groups[find(i)] = groups[find(i)] || []).push(c));
const patches = Object.values(groups);
const exposedTo = (x, y) => patches.map((p, k) => (p.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= RANGE) ? k : -1)).filter((k) => k >= 0);
const reach = (allowed) => {
  const s = new Set(['12,0']), qq = [[12, 0]];
  while (qq.length) { const [x, y] = qq.shift(); if (y >= R.length - 3) return true;
    for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy, n = nx + ',' + ny;
      if (!open(nx, ny) || s.has(n) || exposedTo(nx, ny).some((k) => !allowed.has(k))) continue; s.add(n); qq.push([nx, ny]); } }
  return false;
};
const n = patches.length;
const masks = [...Array(1 << n).keys()].sort((a, b) => a.toString(2).replace(/0/g, '').length - b.toString(2).replace(/0/g, '').length);
let best = null;
for (const mask of masks) { const s = new Set([...Array(n).keys()].filter((k) => mask >> k & 1)); if (reach(s)) { best = s; break; } }
const where = (k) => { const p = patches[k]; return `${Math.round(p.reduce((s, c) => s + c[0], 0) / p.length)},${Math.round(p.reduce((s, c) => s + c[1], 0) / p.length)}`; };
ok(n >= 5, `${n} patches of long grass (${patches.map((_, k) => where(k)).join('  ')})`);
ok(best && best.size >= 2 && best.size <= n - 2, `a careful player must pass ${best ? best.size : '?'} of them (${best ? [...best].map(where).join('  ') : ''}) and can avoid ${best ? n - best.size : '?'}`);
console.log(fails ? `${fails} FAILED` : 'route OK');
process.exit(fails ? 1 : 0);
