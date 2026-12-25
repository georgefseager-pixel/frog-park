import { describe, expect, it } from 'vitest';
import { generate, SORTS } from '../src/sim/gen';
import type { GoalKind, Level } from '../src/sim/level';
import { cloneWorld, down, newWorld, step, targets, type Cmd, type World } from '../src/sim/sim';
import { load, Recorder } from '../src/sim/replay';
import { headline, tally } from '../src/headline';
import { carried, judge, nobody, TITLES, wear, type Feat, type TitleId } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...c }); return w; };
const find = (k: GoalKind): Level => { for (let i = 0; i < 400; i++) { const l = generate(`${SORTS[i % 8]}-t${i}-2`); if (l.goal!.k === k) return l; } throw new Error(k); };
const still = (l: Level, t: TitleId[] = []) => { const w = newWorld(l, [], [], [], 0, t); w.guards.forEach((g) => { g.x = 200 + g.id * 9; g.y = 0; g.waitT = 999; g.st = 'held'; }); return w; };
const stand = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, peak: y, st: 'ground' }); step(w, N); return w; };
const out = (w: World) => { const e = w.lv.exits[0]; stand(w, e.x, e.y); step(w, { ...N, use: ['exit', 0] }); return w.over; };
describe('the job', () => {
  it('there is every kind of it', () => { for (const k of ['clear', 'free', 'steal', 'boss', 'bomb'] as GoalKind[]) expect(find(k).goal!.k).toBe(k); });
  it('steal: take it and get out, with everyone still up', () => { const w = still(find('steal')), q = w.lv.items![0]; expect(out(still(w.lv))).toBe(3); stand(w, q.x, q.y); expect(targets(w).some((t) => t.kind === 'item')).toBe(true); step(w, { ...N, use: ['item', 0] }); run(w, 0.6); expect(w.items).toEqual([true]); expect(w.done).toBeGreaterThan(0); expect(out(w)).toBe(2); expect(headline(tally(w, 0, 0, 0))[0]).toContain('stolen back'); });
  it('free: everyone out is enough', () => { const w = still(find('free')); w.hostages.forEach((h, i) => { h.st = i ? 'safe' : 'held'; }); step(w, N); expect(w.done).toBe(0); w.hostages[0].st = 'safe'; step(w, N); expect(w.done).toBeGreaterThan(0); expect(out(w)).toBe(2); });
  it('boss: only the one', () => { const w = still(find('boss')), b = w.guards.find((g) => g.boss)!; expect(b.id).toBe(w.lv.goal!.boss); b.st = 'ko'; b.found = true; step(w, N); expect(w.done).toBeGreaterThan(0); expect(w.cleared).toBe(0); });
  it('bomb: quiet has all day, loud has under a minute, and it kills', () => {
    const l = find('bomb'), a = still(l); run(a, 60); expect(a.fuse).toBe(0); a.lv.items!.forEach((q, i) => { stand(a, q.x, q.y); step(a, { ...N, use: ['item', i] }); run(a, 1.2); }); expect(a.items.every(Boolean)).toBe(true); expect(out(a)).toBe(2);
    const b = still(l); b.stats.spotted = 1; const q = l.items![0]; stand(b, q.x, q.y); run(b, 55); expect([b.over, b.boom, b.hero.st]).toEqual([1, true, 'dead']); const c = still(l); c.stats.spotted = 1; stand(c, l.building.x0 - 5, 0); run(c, 55); expect([c.over, c.boom]).toEqual([3, true]); expect(headline(tally(c, 0, 0, 0))[0]).toContain('hole');
  });
  it('taking everyone down always does it', () => { for (const k of ['free', 'steal', 'boss', 'bomb'] as GoalKind[]) { const w = still(find(k)); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; }); w.cleared = 1; step(w, N); expect(w.done).toBeGreaterThan(0); } });
});
const F: Feat = { men: 6, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: '' };
describe('names', () => {
  it('two in a row earns one, and one slip loses it', () => { let n = judge(nobody(), F); expect(n.won).toBe(''); n = judge(n, F); expect(n.won).toBe('nokill'); n = wear(n, true); expect(carried(n)).toEqual(['nokill']); expect(judge(n, F).worn).toBe('nokill'); const b = judge(n, { ...F, dead: 1 }); expect([b.worn, b.news]).toEqual(['', [['nokill', false]]]); expect(judge(n, { ...F, dead: 1, friendly: 1 }).worn).toBe('nokill'); });
  it('each can be earned', () => { const how: Partial<Record<TitleId, Partial<Feat>>> = { nomercy: { dead: 6 }, ghost: { spotted: 0, dead: 1 }, home: { hostages: 2, saved: 2, dead: 1 }, cannon: { windows: 4, dead: 1 } }; for (const [t, f] of Object.entries(how)) expect(judge(judge(nobody(), { ...F, ...f }), { ...F, ...f }).won, t).toBe(t); });
  it('one walk-out makes a quitter, two finished calls unmake one; being blown up does not count', () => { let n = judge(nobody(), { ...F, left: true }); expect(n.bad).toEqual(['quitter']); n = judge(judge(n, F), F); expect(n.bad).toEqual([]); expect(judge(nobody(), { ...F, left: true, boom: true }).bad).toEqual([]); });
  it('one hostage makes a hostage killer, four saved unmake one', () => { let n = judge(nobody(), { ...F, oops: 1, lost: 1, hostages: 3, saved: 2 }); expect(n.bad).toEqual(['butcher']); n = judge(judge(n, { ...F, hostages: 2, saved: 2 }), { ...F, hostages: 2, saved: 2 }); expect(n.bad).toEqual([]); });
  it('turning one down keeps the old one', () => { let n = judge(judge(nobody(), F), F); n = wear(n, true); const g = { ...F, spotted: 0 }; n = judge(judge(n, g), g); expect(n.won).toBe('ghost'); expect(wear(n, false).worn).toBe('nokill'); expect(wear(n, true).worn).toBe('ghost'); });
  it('replays keep them', () => { const r = new Recorder('bank', [], [], [], false, 0, ['ghost']); r.push(N); expect(load(r.save()).titles).toEqual(['ghost']); });
  it('every one says what it does', () => { for (const t of Object.values(TITLES)) { expect(t.cost.length).toBeGreaterThan(0); expect(t.good.length > 0).toBe(!t.bad); expect(t.lost[0]).toBeTruthy(); } });
});
describe('names, in play', () => {
  const l = generate('flats-7k3f-1');
  it('a kill ends No Kill Rule there and then', () => { const w = still(l, ['nokill']), g = w.guards[0]; Object.assign(g, { st: 'pinned', x: w.hero.x, y: 0 }); Object.assign(w.hero, { st: 'pin', g: 0, y: 0, t: 0 }); for (let i = 0; i < 400 && g.st !== 'dead'; i++) step(w, { ...N, hit: i % 25 === 0 }); expect(g.st).toBe('dead'); expect([w.titles, w.broke]).toEqual([[], 'nokill']); });
  it('Everyone Goes Home will not let you leave without them', () => { const l = find('free'), w = still(l, ['home']); const e = w.lv.exits[0]; stand(w, e.x, e.y); expect(targets(w).some((t) => t.kind === 'exit')).toBe(false); expect(targets(stand(still(l), e.x, e.y)).some((t) => t.kind === 'exit')).toBe(true); });
  it('a clone shares nothing', () => { const w = still(find('bomb')), a = JSON.stringify([w.items, w.titles, w.hero.ammo]), c = cloneWorld(w); c.items[0] = true; c.hero.ammo.smoke = 0; c.titles = []; expect(JSON.stringify([w.items, w.titles, w.hero.ammo])).toBe(a); expect(w.guards.some(down)).toBe(false); });
});
describe('the paper', () => {
  it('does not run the same story twice while it has another', () => {
    const w = still(find('free')); w.guards.forEach((g, i) => { g.st = i ? 'ko' : 'dead'; }); w.hostages.forEach((q) => { q.st = 'safe'; }); w.over = 2; w.stats.shots = 9;
    const t = tally(w, 0, 0, 0), first = headline(t), second = headline(t, [first]); expect(second[0]).not.toBe(first[0]); expect(second[1]).not.toBe(first[1]); expect(headline(t, [second])).toEqual(first);
  });
});
