import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { AROUND, POWERS, THROUGH, trained, type PowerId } from '../src/sim/powers';
import { coneMen, fated, grabs, inReach, mindAt, newWorld, sees, step, webMen, type Cmd, type World } from '../src/sim/sim';
import { T } from '../src/sim/tuning';
const N: Cmd = { mx: 0, my: 0 }, HOT = { st: 'fight', seen: true, aware: 1, f: -1 };
type Man = [number, number, Record<string, unknown>?, number?];
/** Mercer Street, floor 2, with a wall down the middle of the gallery at 17 and nobody there but the men asked for. The fourth thing about a man is his floor. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = [], wall = true) {
  const w = newWorld(LEVELS.mercer(), kit, ups), y = F[2]; w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 25.7, y0: F[2], y1: F[2] + 0.3 }, { k: 'slab', x0: 0, x1: 26, y0: F[3], y1: F[3] + 0.3 }, { k: 'slab', x0: 0, x1: 26, y0: F[1], y1: F[1] + 0.3 }, ...(wall ? [{ k: 'wall' as const, x0: 17, x1: 17.2, y0: F[2] - 3.1, y1: F[2] }] : [])] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id), Y = F[m?.[3] ?? 2]; if (m) Object.assign(g, { x: m[1], px: m[1], y: Y, py: Y, top: Y, homeY: Y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60; i++) step(w, { ...N, ...c }); return w; };
const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return w; }, cast = (w: World, k: PowerId, dx: number, dy = 0.4, to?: number) => { tap(w, k); step(w, { ...N, cast: to === undefined ? [dx, dy] : [dx, dy, to] }); return w; }, g = (w: World, i = 3) => w.guards[i];
/** Has it had him? */
const got = (w: World, k: PowerId) => { const o = g(w); return k === 'hex' ? o.frog > 0 : k === 'mind' ? o.mind > 0 : k === 'swap' ? Math.hypot(w.hero.x - o.x, w.hero.y - o.y) < 9 && o.x !== 20 && o.y === F[2] && (Math.abs(w.hero.x - 20) < 0.6 || Math.abs(w.hero.y - F[3]) < 0.6) : k === 'abduct' ? o.gone > 0 : k === 'link' ? o.bond > 0 : k === 'sink' ? o.st === 'ko' : k === 'shark' ? w.traps.length > 0 : k === 'bees' ? o.kind === 'thug' : k === 'fan' ? o.fan > 0 : k === 'duel' ? o.duel > 0 : w.chats.some((c) => c.to === 3); };

describe('powers get at men you can\u2019t jump on', () => {
  for (const k of THROUGH) it(`${POWERS[k].name}: through a wall, and through a floor`, () => {
    const mate: Man = [4, 21.5]; expect([k, got(cast(at([k], [], 14, [[3, 20], mate]), k, 6), k)]).toEqual([k, true]);
    expect([k, got(cast(at([k], [], 14, [[3, 16.5, {}, 3], [4, 18, {}, 3]]), k, 2.5, F[3] - F[2]), k)]).toEqual([k, true]);
    const far = at([k], [], 11, [[3, 11 + T.through + 0.4], [4, 25.6]]); expect([k, got(cast(far, k, 13), k)]).toEqual([k, false]); expect(far.hero.tool).toBe(k); // nothing spent on nobody
  });
  it('goes off next door, too', () => {
    const go = (k: PowerId, x = 19) => tap(at([k], [], 14, [[3, x]]), k); expect(AROUND.filter((k) => k !== 'row')).toEqual(['volt', 'roar', 'lift', 'magnet', 'look', 'forget']);
    expect([g(go('volt')).st, g(go('volt', 23)).st === 'stun', g(go('roar')).bare, g(go('roar', 23.6)).bare, g(go('lift')).float > 0, g(go('lift', 23.6)).float > 0, g(go('magnet')).bare, g(go('magnet', 24.6)).bare, g(go('look')).turned > 0]).toEqual(['stun', false, true, false, true, false, true, false, true]);
    const w = tap(at(['volt'], ['volt.chain'], 14, [[3, 18], [4, 21], [5, 21.5, {}, 1]]), 'volt'); expect([g(w).st, g(w, 4).st, g(w, 5).st]).toEqual(['stun', 'stun', 'calm']); // through the wall to the first, and then it needs a gap to jump
    const m = at(['magnet'], ['magnet.far'], 14, [[3, 19], [4, 11]]); step(m, { ...N, pick: 'magnet' }); const b = m.ev.filter((e) => e.k === 'beam' && e.what === 'gun') as { x: number; x2: number }[]; expect([m.hero.scrap, b.length]).toEqual([1, 2]); expect(b.find((e) => e.x > 17)!.x2).toBeGreaterThan(17.1); // his gun gets as far as the wall
  });
  it('further than they can see you', () => {
    const w = at(['tele', 'ice', 'web'], [], 11, [[3, 24.6, { f: -1 }]], false); w.lights.forEach((_, i) => (w.lights[i] = true)); step(w, N); expect(sees(w, g(w))).toBe(0); expect(grabs(w).some((q) => q.kind === 'gun')).toBe(true);
    expect(coneMen(tap(w, 'ice'), 'ice', 5, 0)).toEqual([3]); expect(webMen(tap(w, 'web'), 5, 0)).toEqual([3]); run(w, 0.5); expect(g(w).st).toBe('calm');
    const c = (u: string[], x: number) => coneMen(at(['ice'], u, 11, [[3, 11 + x], [4, 11 + x + 0.6]], false), 'ice', 5, 0).length; expect([c([], 13), c(['ice.wide'], 7), c(['ice.wide'], 13), c(['ice.wide', 'ice.deep'], 13), c([], 14.2)]).toEqual([1, 2, 0, 2, 0]);
  });
  it('picks the man you mean', () => {
    const line: Man[] = [[3, 16], [4, 20], [5, 24]], w = tap(at(['web'], [], 11, line, false), 'web'); expect([mindAt(w, 5, 0), mindAt(w, 5, -0.1), mindAt(w, 5, 0.4), mindAt(w, 5, 0.9), mindAt(w, 5, -4)]).toEqual([3, 3, 3, 3, -1]); // the first one in the way
    const h = tap(at(['hex'], [], 11, [...line.slice(0, 2), [5, 20, {}, 3]]), 'hex'); expect([mindAt(h, 5, 0.3), mindAt(h, 9, 0.3), mindAt(h, 13, 0), mindAt(h, 9, -3.2), mindAt(h, -5, 0)]).toEqual([3, 4, 4, 5, -1]); // however many there are that way
    for (const k of ['talk', 'fan', 'shark'] as const) expect(inReach(at([k], [], 14, [[3, 19, k === 'talk' ? HOT : k === 'fan' ? { boss: true } : { stair: 0 }]]), k, g(at([k], [], 14, [[3, 19, k === 'talk' ? HOT : k === 'fan' ? { boss: true } : { stair: 0 }]])))).toBe(false);
  });
  it('you choose both ends of a fate', () => {
    const men: Man[] = [[3, 16], [4, 18.5], [5, 19, {}, 3], [2, 24.5]], go = (to?: number) => { const w = cast(at(['link'], [], 13, men), 'link', 3, 0.4, to); return [2, 3, 4, 5].filter((i) => g(w, i).bond > 0); };
    expect([go(), go(5), go(2), go(3), go(99)]).toEqual([[3, 4], [3, 5], [2, 3], [3, 4], [3, 4]]); const w = tap(at(['link'], [], 13, men), 'link'); expect([fated(w, 3, 0.3)?.id, fated(w, 11.5, 0.3)?.id, fated(w, 11.5, 0.3, 3)?.id, fated(w, 3, 0.3, 3)?.id]).toEqual([3, 2, 2, undefined]);
    const k = cast(at(['link'], [], 13, men), 'link', 3, 0.4, 5); Object.assign(g(k), { st: 'ko' }); run(k, 0.2); expect(g(k, 5).st).toBe('ko');
  });
  it('anyone, anywhere; and heel', () => {
    const w = at(['swap'], ['swap.far'], 11, [[3, 2, {}, 1]]); expect(inReach(w, 'swap', g(w))).toBe(true); cast(w, 'swap', -9, 6.8); expect(Math.abs(w.hero.x - 2)).toBeLessThan(0.6);
    const r = tap(at(['roar'], ['roar.yield'], 14, [[3, 19], [4, 15.5], [5, 20.5]]), 'roar'); expect([g(r).st, g(r, 4).st, g(r, 5).st]).toEqual(['stun', 'yield', 'stun']);
  });
  it('a man you call out, or who\u2019s your biggest fan, finds his way to you', () => {
    for (const k of ['duel', 'fan'] as const) for (const [x, fl] of [[20, 2], [16, 3], [16, 1]] as [number, number][]) { const w = newWorld(LEVELS.mercer(), [k], []), h = w.hero, s = w.lv.stairs; void s; Object.assign(h, { x: 14, px: 14, y: F[2], py: F[2], peak: F[2], st: 'ground', inv: 99 }); w.guards.forEach((q) => { if (q.id === 3) Object.assign(q, { x, px: x, y: F[fl], py: F[fl], top: F[fl], homeY: F[fl], kind: 'thug', a: x, b: x, waitT: 99 }); else { q.st = 'ko'; q.found = true; q.x = q.px = 500; } }); step(w, N); cast(w, k, x - 14, F[fl] - F[2]); let near = 99; for (let i = 0; i < 60 * 14; i++) { step(w, N); near = Math.min(near, Math.hypot(g(w).x - h.x, g(w).y - h.y)); } expect([k, x, fl, near < 1.6]).toEqual([k, x, fl, true]); }
  });
  it('says so', () => { for (const k of THROUGH) expect([k, trained(k) || POWERS[k].use === 'aim']).toEqual([k, true]); });
});
