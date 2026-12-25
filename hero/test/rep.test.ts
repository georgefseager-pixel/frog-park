import { describe, expect, it } from 'vitest';
import { tally } from '../src/headline';
import { F, LEVELS } from '../src/sim/level';
import { band, moved, verdict, type Deeds } from '../src/sim/rep';
import { load, Recorder } from '../src/sim/replay';
import { newWorld, step, targets, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60; i++) step(w, { ...N, ...c }); return w; };
const D: Deeds = { dead: 0, friendly: 0, executed: 0, ko: 0, tied: 0, lost: 0, oops: 0, saved: 0, untied: 0, held: 0, left: false }, sum = (d: Partial<Deeds>) => moved(0, verdict({ ...D, ...d }));
/** One man on Mercer Street's third floor, facing you across the penthouse, and anyone else you ask for. */
const meet = (rep: number, men: [number, number][] = [[1, 14]], ups: string[] = []) => { const w = newWorld(LEVELS.mercer(), [], ups, [], rep); w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], y: F[3], top: F[3], homeY: F[3], f: -1, waitT: 99 }); else { g.st = 'ko'; g.found = true; g.x = 400; } }); Object.assign(w.hero, { x: 10, y: F[3], peak: F[3], st: 'ground' }); return w; };
const held = (rep: number) => { const w = newWorld(LEVELS.bank(), [], [], [], rep), q = w.hostages[0]; w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = 400; }); Object.assign(w.hero, { x: q.x - 0.6, y: q.y, peak: q.y, st: 'ground' }); return w; };
describe('reputation', () => {
  it('moves the way it should', () => {
    expect(sum({ dead: 5 })).toBeLessThan(0); expect(sum({ ko: 5 })).toBeGreaterThan(0); expect(sum({ dead: 1 }) + sum({ ko: 1 })).toBeLessThan(0); expect(sum({ dead: 3, friendly: 3 })).toBe(0);
    expect(sum({ lost: 1 })).toBeLessThan(sum({ dead: 3 })); expect(sum({ lost: 1, oops: 1 })).toBeLessThan(sum({ lost: 2 })); expect(sum({ saved: 2, untied: 2 })).toBe(2); expect(sum({ saved: 2, untied: 9 })).toBe(2); expect(sum({ dead: 2, executed: 2 })).toBeLessThan(sum({ dead: 2 }));
    expect(verdict({ ...D, held: 4, left: true })).toEqual([]); // leaving isn't frightening, whoever you leave
    let good = 0, bad = 0, g = 0, b = 0; while (band(good) < 2) { good = moved(good, verdict({ ...D, ko: 5 + g++ })); } while (band(bad) > -2) bad = moved(bad, verdict({ ...D, dead: 5 + b++ })); expect([g, b]).toEqual([4, 3]); expect(moved(-95, verdict({ ...D, dead: 9 }))).toBe(-100);
  });
  it('a lone man with a bat gives up to someone feared, and only then', () => {
    const st = (rep: number, men?: [number, number][]) => { const w = meet(rep, men); run(w, 0.9); return w.guards[1].st; }; expect(st(0)).not.toBe('yield'); expect(st(2)).not.toBe('yield'); expect(st(-1)).toBe('yield'); expect(st(-2)).toBe('yield'); expect(st(-2, [[1, 14], [2, 16]])).not.toBe('yield');
    const w = meet(-1); run(w, 5); expect(w.guards[1].st).toBe('yield'); expect(w.hero.wounds).toBe(0); w.hero.x = 13; step(w, N); expect(targets(w).some((q) => q.kind === 'tie' && q.id === 1)).toBe(true); for (let i = 0; i < 90 && !w.guards[1].tied; i++) step(w, i ? N : { ...N, use: ['tie', 1] }); expect(w.guards[1].tied).toBe(true);
  });
  it('nobody surrenders to a gun the loved would never use', () => { const go = (rep: number) => { const w = meet(rep, [[1, 15]], ['p.gun']); step(w, { ...N, draw: true }); Object.assign(w.guards[1], { st: 'fight', aware: 1 }); run(w, 0.2); return w.guards[1].st; }; expect(go(0)).toBe('yield'); expect(go(1)).toBe('fight'); });
  it('frightened gunmen aim slower', () => { const t = (rep: number) => { const w = meet(rep, [[2, 15]]); Object.assign(w.guards[2], { st: 'fight', aware: 1 }); let n = 0; while (!w.stats.shots && n++ < 300) step(w, N); return n; }; expect(t(-2)).toBeGreaterThan(t(0) + 10); expect(t(2)).toBe(t(0)); });
  it('hostages: quick to untie if they trust you, loud if they don\u2019t', () => { const go = (rep: number) => { const w = held(rep); let n = 0, loud = false; step(w, { ...N, use: ['hostage', 0] }); while (w.hostages[0].st === 'held' && n++ < 200) { step(w, N); if (w.ev.some((e) => e.k === 'noise' && e.what === 'shout')) loud = true; } expect(w.stats.untied).toBe(1); return [n, loud] as const; }; expect(go(1)[0]).toBeLessThan(go(0)[0] * 0.6); expect([go(1)[1], go(0)[1], go(-1)[1]]).toEqual([false, false, true]); });
  it('finishing off a helpless man is counted, a fall is not', () => { const w = meet(0, [[1, 11]], ['p.gun']); Object.assign(w.guards[1], { st: 'ko', tied: true }); step(w, { ...N, draw: true }); step(w, { ...N, shoot: [1, 0.55] }); const t = tally(w, 0, 0, 0); expect(w.guards[1].st).toBe('dead'); expect(t.executed).toBe(1); });
  it('replays keep it', () => { const r = new Recorder('bank', [], [], [], false, -2); r.push(N); expect(load(r.save()).rep).toBe(-2); expect(load('{"runs":[],"marks":[],"tune":{}}').rep).toBe(0); });
});
