import { describe, expect, it } from 'vitest';
import { F, LEVELS } from '../src/sim/level';
import { newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { desert, judge, nobody, QUICK, type Feat } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60; i++) step(w, { ...N, ...c }); return w; };
const at = (kit: string[], ups: string[], x: number, men: [number, number, object?][], titles: string[] = []) => { const w = newWorld(LEVELS.mercer(), kit as never, ups, [], 0, titles as never); w.guards.forEach((g) => { const m = men.find(([i]) => i === g.id); if (m) Object.assign(g, { kind: 'gun', x: m[1], px: m[1], y: F[2], py: F[2], top: F[2], homeY: F[2], waitT: 99, st: 'calm', f: -1, ...m[2] }); else Object.assign(g, { st: 'away', x: 900, y: 900 }); }); w.lights = w.lights.map(() => true); Object.assign(w.hero, { x, px: x, y: F[2], py: F[2], peak: F[2], st: 'ground' }); return w; };
const f = (time: number, o: Partial<Feat> = {}): Feat => ({ men: 5, dead: 1, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 1, walls: 0, burst: 0, left: false, boom: false, broke: [], wounded: true, felled: 4, time, ...o });
describe('the Express', () => {
  it('two calls in a row under 45 seconds, and two minutes ends it', () => {
    expect(QUICK).toBe(45); expect(judge(judge(nobody(), f(40)), f(44)).won).toEqual(['swift']); expect(judge(judge(nobody(), f(40)), f(46)).won).toEqual([]); expect(judge(judge(nobody(), f(40)), f(9, { left: true })).won).toEqual([]);
    const on = { ...nobody(), worn: ['swift' as const] }; expect(judge(on, f(119)).worn).toEqual(['swift']); expect(judge(on, f(121)).news).toEqual([['swift', false]]);
  });
  it('is quicker on his feet, and louder', () => { const go = (t: string[]) => { const w = at([], [], 14, [], t); let r = 0; for (let i = 0; i < 80; i++) { step(w, { mx: 1, my: 0 }); for (const e of w.ev) if (e.k === 'noise') r = Math.max(r, e.r); } return [w.hero.x, r]; }; const a = go([]), b = go(['swift']); expect(b[0]).toBeGreaterThan(a[0] + 0.5); expect(b[1]).toBeGreaterThan(a[1]); });
});
describe('dead stop', () => {
  it('stops everyone but you, then lets them go', () => { const w = at(['stop'], [], 20, [[3, 15, { f: 1, st: 'fight', aimT: 0.3, lx: 20, ly: F[2] }]]); step(w, { ...N, pick: 'stop' }); expect(w.hero.ammo.stop).toBe(0); const s = JSON.stringify(w.guards[3]); run(w, 3.8, { mx: 0.5 }); expect(w.hero.x).toBeGreaterThan(22); expect(w.hero.wounds).toBe(0); expect(JSON.stringify(w.guards[3])).toBe(s); run(w, 1); expect(w.hero.stop).toBe(0); expect(JSON.stringify(w.guards[3])).not.toBe(s); });
  it('nobody hears a thing, and you can take a man from the front', () => { const w = at(['stop'], [], 16, [[3, 15, { f: 1 }], [4, 24]]); step(w, { ...N, pick: 'stop' }); step(w, { ...N, use: ['guard', 3] }); expect(w.hero.st).toBe('choke'); run(w, 3); expect(w.guards[3].st).toBe('ko'); expect(w.stats.spotted).toBe(0); expect(w.guards[4].st).toBe('calm'); });
  it('stop.long stop.daze', () => { const go = (u: string[], s: number) => { const w = at(['stop'], u, 20, [[3, 15]]); step(w, { ...N, pick: 'stop' }); return run(w, s); }; expect(go([], 5).hero.stop).toBe(0); expect(go(['stop.long'], 5).hero.stop).toBeGreaterThan(2); expect(go(['stop.daze'], 4.2).guards[3].st).not.toBe('stun'); { const w = at(['stop'], ['stop.daze'], 20, [[3, 15]]); step(w, { ...N, pick: 'stop' }); for (let i = 0; i < 90; i++) step(w, { ...N, mx: -1 }); expect(w.guards[3].dizzy).toBe(true); expect(run(w, 2.8).guards[3].st).toBe('stun'); } expect(go([], 4.2).guards[3].st).not.toBe('stun'); });
});
describe('Pounce', () => {
  it('reaches further than a leap, takes him with you, and bowls over whoever\u2019s in the way', () => { const w = at(['lunge'], [], 13, [[3, 24], [4, 25.2], [2, 28]]); step(w, { ...N, pick: 'lunge' }); step(w, { ...N, cast: [5, 0] }); run(w, 1.2); expect([w.guards[3].st, w.guards[4].st]).toEqual(['pinned', 'stun']); expect(w.guards[2].st).not.toBe('ko'); });
});
describe('hostages in the way', () => {
  const go = (kind: string, dark: boolean) => { const w = at([], [], 21, [[3, 15, { kind, f: 1, st: 'fight', aware: 1, blind: 2, lx: 21, ly: F[2] }]]); w.hostages = newWorld(LEVELS.bank()).hostages.slice(0, 1); Object.assign(w.hostages[0], { x: 20, px: 20, y: F[2], py: F[2], st: 'held' }); if (dark) { w.hero.hid = 99; w.lights = w.lights.map(() => false); } run(w, 3); return w; };
  it('get shot, whether he can see you or not', () => { for (const kind of ['gun', 'shot']) for (const dark of [false, true]) { const w = go(kind, dark); expect([kind, dark, w.hostages[0].st, w.stats.oops]).toEqual([kind, dark, 'dead', 0]); } });
});
describe('No Kill Rule', () => {
  const clean = { dead: 0 };
  it('is off the table for the week once you\u2019ve killed anybody', () => {
    expect(judge(judge(nobody(), f(200, clean)), f(200, clean)).won).toContain('nokill');
    for (const bad of [{ dead: 1 }, { dead: 0, copKill: 1 }]) { let n = judge(nobody(), f(200, bad)); for (let i = 0; i < 4; i++) { n = judge(n, f(200, clean)); expect(n.won).not.toContain('nokill'); } }
    const n = judge(judge(nobody(), f(200, { dead: 1, friendly: 1 })), f(200, clean)); expect(n.won).toContain('nokill'); // they shot their own man
    const on = judge({ ...nobody(), worn: ['nokill'] }, f(200, { dead: 1 })); expect([on.worn, on.blood]).toEqual([[], true]); expect(judge(desert(on), f(200, clean)).blood).toBe(true);
  });
});
