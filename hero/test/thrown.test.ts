import { describe, expect, it } from 'vitest';
import { levelOf } from '../src/sim/gen';
import { newWorld, ram, step } from '../src/sim/sim';
import { pose } from '../src/view/figure';
import { Limp } from '../src/view/limp';
import { body, STAND } from '../src/view/motion';
import type { Rag } from '../src/view/ragdoll';
/** Everybody in the building, sent flying every way, one at a time. The game says where each one goes; this is about whether he's seen to go there. */
const WAYS = [[15, -4], [-15, -4], [-9, -2], [6, -8], [2, -1]] as const;
describe('sending people flying round real buildings', () => {
  for (const id of ['flats-wjpa-3', 'bank-aarw-5', 'tower-hbrw-4', 'site-ibos-3', 'docks-hbrw-4', 'museum-4ci7-3']) it(`${id}: they go where they're sent, all in one piece, and lie down`, () => {
    const n = newWorld(levelOf(id)).guards.length; let thrown = 0, lost = 0, elsewhere = 0, through = 0, restless = 0, leap = 0, worst = '';
    for (let i = 0; i < n; i++) for (const [vx, vy] of WAYS) {
      const w = newWorld(levelOf(id)), g = w.guards[i]; if (g.st === 'away') continue; w.lv = { ...w.lv, training: true }; w.hero.st = 'dead'; ram(w, g, vx, vy); if (g.st !== 'ko') continue; thrown++;
      const l = new Limp(), b = body(STAND), p = pose({ ...STAND }), gone = () => (g.st !== 'ko' && g.st !== 'dead') || g.gone > 0 || (!!w.lv.out && g.y > 0.5); l.fall(w, b, p, g, g.x, g.y, g.f, 1, 1, i); let at = l.rag!.centre(), t = 0;
      for (; t < 300; t++) {
        step(w, { mx: 0, my: 0 }); if (gone()) break; l.go(w, b, p, g, g.x, g.y, 1 / 60); const c = l.rag!.centre(), d = Math.hypot(c[0] - at[0], c[1] - at[1]); at = c;
        if (d > leap) { leap = d; worst = `man ${i} thrown ${vx},${vy}, tick ${t}`; } if (Math.hypot(c[0] - g.x, c[1] - g.y + 0.2) > 1) lost++;
      }
      if (t < 300) continue; const r: Rag = l.rag!; if (Math.abs(at[0] - g.x) > 0.8 || at[1] - g.y < -0.6) elsewhere++; if (Math.max(...r.y) - g.y > 0.1) through++; if (!r.asleep) restless++;
    }
    expect(thrown).toBeGreaterThan(15); expect(leap, `${worst}: nobody jumps from place to place`).toBeLessThan(0.6); expect(lost / thrown, 'ticks each that he is over a metre from where he should be').toBeLessThan(2);
    expect(elsewhere, 'ended up somewhere else').toBeLessThanOrEqual(1); expect(through / thrown, 'some of him below the floor (hanging over an edge is fine)').toBeLessThan(0.06); expect(restless / thrown, 'still twitching after five seconds').toBeLessThan(0.04);
  });
});
