import { describe, expect, it } from 'vitest';
import { find } from './find';
import { F, LEVELS } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import type { PowerId } from '../src/sim/powers';
import { BUNDLE, away, ceiling, hang } from '../src/sim/stow';
import { cloneWorld, knockOut, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import type { TitleId } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const f: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) f.push(e.k === 'fx' ? e.name : e.k === 'say' ? `"${e.text}` : e.k); } return f; };
type Man = [number, number, Record<string, unknown>?];
/** Mercer Street's lit gallery with a whole floor, and only the men asked for. */
function at(kit: PowerId[], ups: string[], x: number, men: Man[] = [], titles: TitleId[] = []) {
  const y = F[2], w = newWorld(LEVELS.mercer(), kit, ups, [], 0, titles); w.lv = { ...w.lv, solids: [...w.lv.solids, { k: 'slab', x0: 10, x1: 25.7, y0: F[2], y1: F[2] + 0.3 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', ...m[2] }); else { g.st = 'ko'; g.found = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); step(w, N); return w;
}
const DOWN = { st: 'ko', t: 3, tied: true }, LOOKS = { f: -1, st: 'calm' };
describe('if nobody finds him, you can see why', () => {
  it('a net takes him up to the ceiling, and he stays there', () => {
    const w = at([], [], 11, [[3, 18], [4, 23, LOOKS]]), g = w.guards[3], top = ceiling(w, 18, F[2])!; expect(F[2] - top).toBeGreaterThan(2.5); w.hero.hid = 99; knockOut(w, g, true); hang(w, g, 'net'); const f = run(w, 2);
    expect(f).toContain('hung'); expect(g.y - BUNDLE).toBeCloseTo(top, 1); expect([g.st, g.x, w.guards[4].job]).toEqual(['ko', 18, 'none']); const c = cloneWorld(w); run(c, 1); expect(c.guards[3].y).toBeCloseTo(g.y, 5);
  });
  it('and down he comes if there\u2019s no ceiling any more', () => { const w = at([], [], 11, [[3, 18]]), g = w.guards[3]; knockOut(w, g, true); hang(w, g, 'net'); run(w, 1.5); const y = g.y; w.lv = { ...w.lv, solids: w.lv.solids.filter((q) => q.y1 < y - 6 || q.y0 > y) }; w.holes = []; run(w, 1.5); expect([g.hung, g.found]).toEqual(['', false]); expect(g.y).toBeCloseTo(F[2], 1); });
  it('out of doors he just keeps going', () => { const w = at([], [], 11, [[3, 18]]), g = w.guards[3]; w.lv = { ...w.lv, solids: w.lv.solids.filter((q) => q.y0 >= F[2] - 0.01) }; knockOut(w, g, true); hang(w, g, 'net'); expect(g.hung).toBe('sky'); expect(run(w, 2)).toContain('twinkle'); expect(g.x).toBeLessThan(-100); expect(g.st).toBe('ko'); });
  it('a cocoon goes on the wall if there isn\u2019t a ceiling', () => { const w = at([], [], 11, [[3, 14]]), g = w.guards[3]; w.lv = { ...w.lv, solids: w.lv.solids.filter((q) => q.y0 >= F[2] - 0.01) }; w.hero.y = w.hero.py = F[2] - 4; w.hero.st = 'cling'; knockOut(w, g, true); hang(w, g, 'silk'); expect([g.hx, g.hy]).toEqual([11, F[2] - 3.5]); });
  it('every coach on a train and every room in a flat has the head for it', () => {
    for (const code of ['train-e9u9-0', 'flats-001t-0', 'docks-x13d-0', 'site-c1-1', 'fair-k1-2', 'road-1-1']) { const w = newWorld(generate(code)), r = w.guards.filter((g) => g.st !== 'away'); for (const g of r) { const y = g.y; knockOut(w, g, true); if ((g.st as string) !== 'ko') continue; hang(w, g, 'net'); if (g.hung === 'net') { expect(g.hy, code).toBeLessThan(y - 0.25); expect(g.hy, code).toBeGreaterThan(y - 9); } } run(w, 1.5); for (const g of r) if (g.hung === 'net') expect(Math.abs(g.y - g.hy), code + g.id).toBeLessThan(0.02); }
  });
  it('once he\u2019s gone, he\u2019s out of the way of everything', () => { const w = at([], [], 14, [[3, 18], [4, 21, LOOKS]]), g = w.guards[3]; knockOut(w, g, true); away(g); const f = run(w, 3); expect(f).not.toContain('"Man down!'); expect([g.st, g.tied]).toEqual(['ko', true]); });
});
describe('tied up', () => {
  it('means tied up', () => { const w = at([], [], 11, [[3, 16, DOWN], [4, 20, LOOKS]]); w.hero.hid = 99; const f = run(w, 9); expect(f.some((t) => /scissors|knots/.test(t))).toBe(true); expect([w.guards[3].st, w.guards[3].tied]).toEqual(['ko', true]); });
  it('knocked out on the floor doesn\u2019t', () => { const w = at([], [], 11, [[3, 16, { ...DOWN, tied: false }], [4, 20, LOOKS]]); w.hero.hid = 99; run(w, 9); expect(w.guards[3].st).not.toBe('ko'); });
  it('and web sticks to whoever tries', () => { const w = at([], [], 11, [[3, 16, { ...DOWN, web: 1 }], [4, 20, LOOKS]]); w.hero.hid = 99; const f = run(w, 7); expect(f).toContain('"I\u2019m stuck to him!'); expect(w.guards[4].st).toBe('stun'); });
});
describe('the rest', () => {
  it('a man on your line gets your fist', () => { const w = at(['hook'], ['hook.yank', 'hook.hang'], 14, [[3, 19]]); step(w, { ...N, pick: 'hook' }); step(w, { ...N, cast: [5, 0.3] }); const f = run(w, 1.5); expect(f).toContain('swing'); expect(w.guards[3].st).toBe('ko'); expect(Math.abs(w.guards[3].x - 14)).toBeLessThan(3.5); });
  it('the man you swap with comes in head first', () => { const w = at(['swap'], ['swap.daze'], 14, [[3, 19]]); step(w, { ...N, pick: 'swap' }); step(w, { ...N, cast: [5, 0.2] }); expect(w.guards[3].y).toBeLessThan(F[2] - 0.8); run(w, 1); expect([w.guards[3].st, Math.round(w.hero.x)]).toEqual(['ko', 19]); expect(w.guards[3].y).toBeCloseTo(F[2], 1); });
  it('a long roll leaves dust to hide in, and it settles', () => { const w = at(['roll'], ['roll.far'], 14, [[3, 17, { st: 'fight', seen: true, aware: 1, f: -1 }]]); step(w, { ...N, pick: 'roll' }); run(w, 0.3); expect(w.smoke.filter((q) => q.dust).length).toBeGreaterThan(1); run(w, 0.35); expect(w.guards[3].seen).toBe(false); run(w, 2); expect(w.smoke.length).toBe(0); });
  it('good evening', () => { const go = (ups: string[]) => { const w = at(['guise'], ups, 14, [[3, 16.5, { f: -1 }]]); w.hero.guise = 20; return run(w, 1.6, { mx: 0.5 }); }; expect(go(['guise.close']).filter((t) => t === 'evening').length).toBe(1); expect(go([])).not.toContain('evening'); });
  it('hostages untie each other, one after the next', () => {
    const go = (titles: TitleId[]) => { const w = at([], [], 14.4, [], titles); w.hostages = newWorld(find('flats', 1, (l) => l.hostages.length > 2)).hostages.slice(0, 3); w.hostages.forEach((q, i) => Object.assign(q, { id: i, x: 15 + i * 2.5, px: 15 + i * 2.5, y: F[2], py: F[2], st: 'held' })); let t = 0; while (w.hostages[0].st === 'held' && t++ < 200) step(w, { ...N, use: ['hostage', 0] }); expect(w.hostages.map((q) => q.st)).toEqual(['free', 'held', 'held']); const left: number[] = []; for (let i = 0; i < 8; i++) { run(w, 0.5); left.push(w.hostages.filter((q) => q.st === 'held').length); } return left; };
    const l = go(['home']); expect(l[7]).toBe(0); expect(l).toContain(1); expect(go([])[7]).toBe(2);
  });
});
