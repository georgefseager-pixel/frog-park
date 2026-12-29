// The line somebody runs between tiles: does it start and finish where the rules say, keep out of everything on the way, and never lurch?
import test from 'node:test'; import assert from 'node:assert/strict';
import { makeLevel, dice } from '../sim/mapgen.js'; import { Field, DIRS } from '../sim/field.js'; import { PLACES } from '../data/places.js'; import { route, GAIT, SKID } from '../view/gait.js';

const wrap = d => { d %= Math.PI * 2; return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
test('runs are smooth, and go round things', () => {
  let n = 0, shorter = 0, skids = 0, worst = 0, slow = 0; const ways = Object.values(SKID).map(s => s.far);
  for (let seed = 1; seed <= 48; seed++) {
    const elsewhere = seed > 24 && Object.keys(PLACES)[seed % 8], level = makeLevel({ seed: seed * 31, kind: ['clutch', 'rescue', 'hold', 'relight', 'last'][seed % 5], district: ['docks', 'lanes', 'linden', 'cinder', 'gallows', 'bellwether'][seed % 6], night: 1 + seed % 9, threat: 2, dark: 0, ...(elsewhere && { place: elsewhere, kind: ['clutch', 'rescue', 'hold', 'relight'][seed % 4], district: Object.keys(PLACES[elsewhere].in)[0] }) }), F = new Field(level), r = dice(seed), y = (x, z) => Math.max(0, F.standAt(x, z)), free = []; for (let z = 0; z < F.h; z++) for (let x = 0; x < F.w; x++) if (F.standAt(x, z) >= 0) free.push([x, z]);
    for (let k = 0; k < 24; k++) {
      const [x, z] = free[Math.floor(r() * free.length)], R = F.reach(x, z, 12, new Set(), { climbs: k % 5 === 0 }), to = [...R.cost.keys()][Math.floor(r() * R.cost.size)], P = R.path(to); if (P.length < 2) continue;
      const hop = P.slice(1).map(([a, b], i) => { const [c, d] = P[i]; return Math.abs(y(a, b) - y(c, d)) > 0.4 || (Math.abs(a - c) + Math.abs(b - d) === 1 && F.wall(c, d, DIRS.findIndex(q => q[0] === a - c && q[1] === b - d)) === 0.7); }), skid = k % 2 ? ways[k % 8] : 0, W = route(F, P, y, hop, new Set(), k % 7 ? GAIT.squad : GAIT.bolt, skid), old = P.slice(1).reduce((s, [a, b], i) => s + Math.hypot(a - P[i][0], b - P[i][1]), 0); n++; if (W.all < old - 0.05) shorter++; if (W.far) skids++; assert.ok(W.all <= old + 0.01, `longer: ${W.all} for ${old}`);
      const end = W.spot(W.time), start = W.spot(0); assert.ok(Math.hypot(end.x - P.at(-1)[0] - 0.5, end.z - P.at(-1)[1] - 0.5) < 0.02 && Math.hypot(start.x - x - 0.5, start.z - z - 0.5) < 0.02, 'wrong place'); assert.ok(W.at.every((s, i) => !i || s >= W.at[i - 1]) && W.at.at(-1) === W.all, 'tiles out of order');
      slow = Math.max(slow, W.time - old / 4.9 - 0.75); let last = null; for (let t = 0; t <= W.time; t += 1 / 60) { const p = W.spot(t); for (const v of [p.x, p.z, p.y, p.a, p.v]) assert.ok(Number.isFinite(v)); const X = Math.floor(p.x), Z = Math.floor(p.z); assert.ok(F.standAt(X, Z) >= 0, `inside something at ${X},${Z}, seed ${seed}`); if (last) { assert.ok(Math.hypot(p.x - last.x, p.z - last.z) < 0.2, 'jumped'); worst = Math.max(worst, Math.abs(wrap(p.a - last.a))); const lx = Math.floor(last.x), lz = Math.floor(last.z), d = DIRS.findIndex(q => q[0] === X - lx && q[1] === Z - lz); if (d >= 0) assert.ok(F.wall(lx, lz, d) < 0.9, 'through a wall'); } last = p; }
    }
  }
  assert.ok(n > 400 && shorter > n * 0.4, `${shorter} of ${n} cut a corner`); assert.ok(skids > n * 0.2, `only ${skids} skids`); assert.ok(worst < 0.75, `turned ${worst} in a frame`); assert.ok(slow < 0.5, `${slow}s slower than before`);
});
