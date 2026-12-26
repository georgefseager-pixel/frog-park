import { describe, expect, it } from 'vitest';
import { F } from '../src/sim/level';
import { POWERS, type PowerId } from '../src/sim/powers';
import { coneMen, fated, grabs, inReach, mindAt, sees, step, webMen, type World } from '../src/sim/sim';
import { at, cast, HOT, N, run, st, STREET, tap, Y, type Man } from './ground';
/** The room with a wall down the middle of it at 17. */
const split = (kit: PowerId[], ups: string[], x: number, men: Man[]) => { const w = at(kit, ups, x, men); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'wall', x0: 17, x1: 17.2, y0: Y - 3.1, y1: Y }] }; return w; };
const SIGHT: PowerId[] = ['hex', 'mind', 'swap', 'link', 'web', 'lunge', 'talk'];
/** Has it had him? */
const got = (w: World, k: PowerId) => { const o = w.guards[3]; return k === 'hex' ? o.frog > 0 : k === 'mind' ? o.mind > 0 : k === 'swap' ? Math.abs(o.x - 14) < 0.7 : k === 'link' ? o.bond > 0 : k === 'web' ? o.web > 0 : k === 'lunge' ? w.hero.ammo.lunge === 1 : w.chats.some((c) => c.to === 3); };

describe('who you can get at', () => {
  for (const k of SIGHT) it(`${POWERS[k].name}: him, if you can see him`, () => {
    const men: Man[] = [[3, 20], [4, 22]], a = cast(at([k], [], 14, men), k, 6); void a; const w = at([k], [], 14, men); cast(w, k, 6); run(w, 0.05); expect([k, got(w, k)]).toEqual([k, true]);
    const v = split([k], [], 14, men); cast(v, k, 6); run(v, 0.05); expect([k, got(v, k)]).toEqual([k, false]); if (k !== 'web') expect(v.hero.tool).toBe(k); // nothing spent on nobody (a web goes up in the gap instead)
  });
  it('a man on the other side of a floor: only if you weigh him down', () => { const go = (k: PowerId, x: number) => { const w = at([k], [], 14, [[3, x, { y: F[3], py: F[3], top: F[3], homeY: F[3] }]], false); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 0, x1: 26, y0: F[3], y1: F[3] + 0.3 }] }; return inReach(w, k, w.guards[3]); }; expect([go('sink', 15.5), go('sink', 20), go('hex', 15.5), go('mind', 15.5)]).toEqual([true, false, false, false]); });
  it('the ones with legs, or wings, or a ship', () => { const w = split(['wolf', 'bees', 'abduct'], [], 14, [[3, 20], [4, 31, STREET]]); expect([inReach(w, 'bees', w.guards[3]), inReach(w, 'abduct', w.guards[3]), inReach(w, 'abduct', w.guards[4])]).toEqual([false, false, true]); const o = at(['wolf', 'bees'], [], 14, [[3, 20]]); expect([inReach(o, 'wolf', o.guards[3]), inReach(o, 'bees', o.guards[3])]).toEqual([true, true]); });
  it('anyone, anywhere', () => { const go = (u: string[]) => { const w = at(['swap'], u, 11, [[3, 2, { y: F[1], py: F[1], top: F[1], homeY: F[1] }]]); return inReach(w, 'swap', w.guards[3]); }; expect([go([]), go(['swap.far'])]).toEqual([false, true]); });
  it('picks the man you mean', () => {
    const line: Man[] = [[3, 16], [4, 20], [5, 24]], w = at(['web'], [], 11, line); tap(w, 'web'); expect([mindAt(w, 5, 0), mindAt(w, 5, -0.1), mindAt(w, 5, 0.4), mindAt(w, 5, 0.9), mindAt(w, 5, -4)]).toEqual([3, 3, 3, 3, -1]);
    const h = at(['hex'], [], 11, line.slice(0, 2)); tap(h, 'hex'); expect([mindAt(h, 5, 0.3), mindAt(h, -5, 0)]).toEqual([3, -1]);
  });
  it('a fight, a boss, a man with his hands up: talking is for the ones who will listen', () => { const go = (o: Record<string, unknown>) => { const w = at(['talk'], [], 14, [[3, 19, o]]); return inReach(w, 'talk', w.guards[3]); }; expect([go({}), go(HOT), go({ boss: true }), go({ st: 'yield' })]).toEqual([true, false, false, false]); });
  it('further than they can see you', () => {
    const w = at(['tele', 'ice', 'web'], [], 11, [[3, 24.6, { f: -1 }]]); w.lights.forEach((_, i) => (w.lights[i] = true)); step(w, N); expect(sees(w, w.guards[3])).toBe(0); expect(grabs(w).some((q) => q.kind === 'gun')).toBe(true); tap(w, 'ice'); expect(coneMen(w, 'ice', 5, 0)).toEqual([3]); tap(w, 'web'); expect(webMen(w, 13.6, 0)).toEqual([3]); run(w, 0.5); expect(st(w)).toBe('calm');
    const c = (u: string[], x: number) => coneMen(at(['ice'], u, 11, [[3, 11 + x], [4, 11 + x + 0.6]]), 'ice', 5, 0).length; expect([c([], 13), c(['ice.wide'], 7), c(['ice.wide'], 13), c(['ice.wide', 'ice.deep'], 13), c([], 14.2)]).toEqual([1, 2, 0, 2, 0]);
  });
  it('you choose both ends of a fate', () => {
    const men: Man[] = [[3, 16], [4, 18.5], [2, 24.5]], go = (to?: number) => { const w = at(['link'], [], 13, men); tap(w, 'link'); step(w, { ...N, cast: to === undefined ? [3, 0.4] : [3, 0.4, to] }); return [2, 3, 4].filter((i) => w.guards[i].bond > 0); };
    expect([go(), go(2), go(3), go(99)]).toEqual([[3, 4], [2, 3], [3, 4], [3, 4]]); const w = at(['link'], [], 13, men); tap(w, 'link'); expect([fated(w, 3, 0.3)?.id, fated(w, 11.5, 0.3)?.id, fated(w, 11.5, 0.3, 3)?.id]).toEqual([3, 2, 2]);
    const k = at(['link'], [], 13, men); tap(k, 'link'); step(k, { ...N, cast: [3, 0.4, 4] }); Object.assign(k.guards[3], { st: 'ko' }); run(k, 0.2); expect(st(k, 4)).toBe('ko');
  });
});
