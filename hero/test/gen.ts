import { expect, it } from 'vitest';
import { danger, faults, generate, newCode, type Sort, plain } from '../src/sim/gen';
import { flaws, isOutside, type Outside } from '../src/sim/out';
import { stranded, waysIn } from '../src/sim/ways';
import { newWorld, step, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, each?: () => void) => { for (let i = 0; i < s * 60; i++) { step(w, N); each?.(); } };
export function check(code: string): string[] {
  const lv = plain(code), bad = isOutside(lv.sort ?? '') ? flaws(lv) : faults(lv), w = newWorld(lv), ways: Set<number>[] = lv.guards.map(() => new Set()), move = lv.guards.map(() => [1e9, -1e9]); lv.guards.forEach((d, i) => { if (d.off) Object.assign(w.guards[i], { st: 'calm', found: false, x: d.x, px: d.x, y: d.y, py: d.y, top: d.y, homeY: d.y }); }); w.v.beds = []; // up and about, to see where they'd go
  run(w, 40, () => { w.guards.filter((g) => !g.cop && !g.tail).forEach((g, i) => { ways[i].add(g.f); move[i][0] = Math.min(move[i][0], g.x); move[i][1] = Math.max(move[i][1], g.x); if (w.tick === 30 && Math.abs(g.y - lv.guards[i].y) > 0.1) bad.push('not standing on the floor'); }); });
  if (w.stats.spotted) bad.push('you are seen at the start'); if (w.guards.some((g) => !g.cop && !g.tail && g.st !== 'calm')) bad.push('someone is upset before you arrive'); if (w.stats.glass) bad.push('glass broke by itself');
  ways.forEach((s) => { if (s.size < 2) bad.push('a man who never turns round'); }); move.forEach(([a, b], i) => { if (b - a < 0.8 || a < lv.guards[i].a - 0.6 || b > lv.guards[i].b + 0.6) bad.push(`a beat that goes wrong ${lv.guards[i].kind} ${a.toFixed(1)}-${b.toFixed(1)} of ${lv.guards[i].a.toFixed(1)}-${lv.guards[i].b.toFixed(1)}`); });
  if (lv.hostages.length) { const q = newWorld(lv); q.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = 500; }); q.over = 2; q.hostages.forEach((h) => (h.st = 'free')); let t = 0; while (t++ < 70 && q.hostages.some((h) => h.st !== 'safe')) run(q, 1); if (t > 70) bad.push('a hostage who never gets out'); }
  if (waysIn(lv).size < (['train', 'road', 'mech', 'blimp'].includes(lv.sort ?? '') ? 1 : ['zoo', 'prison'].includes(lv.sort ?? '') ? 2 : 3)) bad.push('fewer than three rooms you can leap into'); if (stranded(lv).length) bad.push('a man you could never get to'); return bad;
}
/** Somebody's coming for a witness: every man finds his way in, and nobody's there before he should be. */
export function held(code: string): string[] {
  const lv = generate(code), S = lv.siege; if (!S) return []; const bad: string[] = [], w = newWorld(lv), out = (g: { id: number }) => ['due', 'on', 'roof', 'wait', 'round'].includes(w.siege!.men[g.id].ph);
  run(w, 5); if (w.guards.some((g) => g.st !== 'away')) bad.push('one of them is early'); if (w.hostages[0].st !== 'free' || w.stats.spotted) bad.push('trouble before they come'); if (S.ways.length < 3) bad.push('fewer than three ways in for them');
  w.siege!.t = 0.1; let t = 0; while (t++ < 60 * 200 && !w.siege!.lost && w.guards.some((g) => !g.cop && out(g))) { w.hero.hid = 1e9; w.hero.inv = 9; w.hostages[0].st = 'free'; w.siege!.hits = 0; w.siege!.sore = 9; step(w, N); } if (t >= 60 * 200) bad.push('one of them never gets in');
  return bad;
}
export function many(sort: Sort | Outside, from: number, n: number) {
  it(`${n} buildings in a row, ${sort}, seeds from ${from}`, () => {
    let s = from * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, count: Record<string, string[]> = {}; let men = 0, ways = 0, d = 0;
    for (let i = 0; i < n; i++) { const c = newCode(sort, i % 6, rnd), b = [...check(c), ...held(c)], l = plain(c); men += l.guards.length; d += danger(l); if (i % 5 === 0) ways += waysIn(l).size; for (const q of new Set(b)) (count[q] ??= []).push(c); }
    console.log(`checked ${sort}: ${n}, men ${(men / n).toFixed(1)}, danger ${(d / n).toFixed(1)}, rooms you can leap into ${(ways / Math.ceil(n / 5)).toFixed(1)}`, Object.fromEntries(Object.entries(count).map(([k, v]) => [k, v.length + ' ' + v.slice(0, 3).join(' ')]))); expect(count).toEqual({});
  }, 120000);
}
