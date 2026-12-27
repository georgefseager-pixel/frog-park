import { describe, expect, it } from 'vitest';
import { generate, SORTS } from '../src/sim/gen';
import { LEVELS } from '../src/sim/level';
import { leapVel, newWorld, step, canLeap, boarded, type Cmd } from '../src/sim/sim';
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Whatever you do, you don't end up on the other side of a window that's still in one piece. */
function fling(city: 'boards'[], n: number) {
  let tries = 0, broke = 0; const bad: string[] = [];
  for (let k = 0; k < n; k++) {
    const lv = k % 3 ? generate(`${SORTS[k % SORTS.length]}-w${k}-${k % 6}`) : LEVELS[(['mercer', 'bank', 'flats'] as const)[(k / 3) % 3]](), w = newWorld(lv, [], [], city); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = 900; }); w.hostages.length = 0;
    for (let j = 0; j < 14; j++) {
      const l = lv.panes.map((p, i) => i).filter((i) => !lv.panes[i].flat && w.panes[i].st === 0 && (!city.length || boarded(w, i))); if (!l.length) break; const p = lv.panes[l[Math.floor(rnd() * l.length)]], d = rnd() < 0.5 ? -1 : 1, h = w.hero, x = (p.x0 + p.x1) / 2 - d * (0.6 + rnd() * 2.5), y = p.y1 - 0.8 + rnd() * 2.4; if (x < lv.bounds.x0 + 1 || x > lv.bounds.x1 - 1 || lv.solids.some((q) => x + 0.35 > q.x0 && x - 0.35 < q.x1 && y > q.y0 && y - 1.8 < q.y1)) continue;
      Object.assign(h, { x, px: x, y, py: y, peak: y, st: 'air', vx: d * (2 + rnd() * 11), vy: rnd() * 8 - 6, h: 1.1, leapt: true, t: 0, stair: -1, pipe: -1, g: -1 }); w.over = 0; w.gone = 0; tries++;
      for (let i = 0; i < 100; i++) { const X = h.x, c: Cmd = { mx: d, my: rnd() < 0.5 ? -1 : 0 }; if (i % 20 === 19 && canLeap(h)) c.leap = leapVel(w, d, -rnd(), rnd()); const st = h.st, b4 = w.panes.map((q) => q.st); step(w, c); const Y = h.y - 0.6; lv.panes.forEach((q, a) => { const m = (q.x0 + q.x1) / 2; if (!q.flat && w.panes[a].st === 0 && (X - m) * (h.x - m) < 0 && Y > q.y0 && Y < q.y1) bad.push(`${lv.id} pane ${a} ${st}>${h.st}`); if (b4[a] === 0 && w.panes[a].st === 2) broke++; }); }
    }
  }
  return { tries, broke, bad: [...new Set(bad)].slice(0, 5) };
}
describe('windows are solid until they aren\u2019t', () => {
  it('boarded', () => { const r = fling(['boards'], 40); expect(r.bad).toEqual([]); expect(r.tries).toBeGreaterThan(150); expect(r.broke).toBeGreaterThan(20); }, 40000);
  it('glass', () => { const r = fling([], 40); expect(r.bad).toEqual([]); expect(r.broke).toBeGreaterThan(50); }, 40000);
});
