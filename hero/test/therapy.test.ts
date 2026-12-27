import { describe, expect, it } from 'vitest';
import { find } from './find';
import { LEVELS } from '../src/sim/level';
import { generate, plain } from '../src/sim/gen';
import { clout, down, kill, knockOut, newWorld, step, targets, type Cmd, type World } from '../src/sim/sim';
import { crooks } from '../src/sim/police';
import { tally } from '../src/headline';
import { carried, judge, nobody, streak, wear, type Feat, type TitleId } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...c }); return w; }, y = -6.8;
/** Second floor of Mercer Street, with these men up and everyone else gone from the count. */
const at = (titles: TitleId[], men: [number, number, object?][] = [], x = 14) => { const w = newWorld(LEVELS.mercer(), [], [], [], 0, titles); Object.assign(w.hero, { x, px: x, y, py: y, peak: y }); w.guards = w.guards.filter((g) => !g.cop).slice(0, Math.max(...men.map(([i]) => i), 3) + 1); w.guards.forEach((g) => { const m = men.find(([i]) => i === g.id); Object.assign(g, m ? { x: m[1], px: m[1], y, py: y, top: y, homeY: y, a: m[1], b: m[1], waitT: 999, wait: 999, ...m[2] } : { st: 'ko', put: 2, found: true, x: 500, px: 500 }); }); w.lights.fill(true); return w; };
const HOT = { st: 'fight', f: -1, aware: 1, wary: 1, kind: 'gun', look: 'gun' };
const F: Feat = { felled: 6, wounded: true, men: 6, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: [], laid: 6, roped: 0, up: 0 };
describe('Concussive Therapy', () => {
  it('three calls with everyone knocked out and nobody killed', () => {
    const go = (f: Partial<Feat>) => { let n = judge(nobody(), { ...F, ...f }); n = judge(n, { ...F, ...f }); expect(n.won).not.toContain('therapy'); return judge(n, { ...F, ...f }).won.includes('therapy'); };
    expect(streak('therapy')).toBe(3); expect(go({})).toBe(true); expect(go({ laid: 5, up: 1 })).toBe(false); expect(go({ dead: 1, laid: 5 })).toBe(false); expect(go({ oops: 1, hostages: 2, lost: 1 })).toBe(false); expect(go({ copKill: 1 })).toBe(false);
    expect(go({ roped: 2 })).toBe(true); expect(go({ roped: 3 })).toBe(false); expect(go({ laid: 5, police: 0 })).toBe(false); // the police got to one of them first
  });
  it('gone once you kill someone or leave someone standing, and it doesn\u2019t go with the others', () => {
    const n = { ...nobody(), worn: ['therapy'] as TitleId[] }; expect(judge(n, F).worn).toEqual(['therapy']); for (const f of [{ dead: 1 }, { up: 1, laid: 5 }, { oops: 1, hostages: 1, lost: 1 }]) expect(judge(n, { ...F, ...f }).worn).toEqual([]); expect(judge(n, { ...F, laid: 4, dead: 2, friendly: 1, police: 1 }).worn).toEqual(['therapy']);
    let m = { ...nobody(), worn: ['pacifist'] as TitleId[] }; for (let i = 0; i < 4; i++) m = judge(m, { ...F, broke: [] }); expect(m.worn).toEqual([]); expect(carried(wear({ ...nobody(), won: ['therapy'] }, true))).toEqual(['therapy']);
  });
  it('being woken up doesn\u2019t undo it', () => {
    const w = at([], [[0, 15, {}], [1, 20, { f: -1 }]]); knockOut(w, w.guards[0], true); expect(w.guards[0].put).toBe(2); let t = 0; while (w.guards[0].st === 'ko' && t++ < 900) { w.hero.hid = 9; step(w, N); } expect(w.guards[0].st).toBe('search'); expect(tally(w, 0, 0, 0).laid).toBe(crooks(w).length - 1); expect(tally(w, 0, 0, 0).up).toBe(2);
  });
  it('with it, they stay out', () => {
    const go = (titles: TitleId[]) => { const w = at(titles, [[0, 15, {}], [1, 20, { f: -1 }]]); knockOut(w, w.guards[0], true); for (let i = 0; i < 700; i++) { w.hero.hid = 9; step(w, N); } return w.guards[0].st; };
    expect(go(['therapy'])).toBe('ko'); expect(go(['nokill'])).not.toBe('ko'); expect(go([])).not.toBe('ko');
  });
  it('half of them wear helmets, and all of them if the city\u2019s caught on', () => {
    const l = plain('depot-ab12-2'), hats = (city: never[], t: TitleId[]) => newWorld(l, [], [], city, 0, t).guards.filter((g) => !g.cop && !g.boss).map((g) => g.helm), a = hats([], ['therapy']), b = hats(['helmet'] as never[], ['therapy']);
    expect(Math.abs(a.filter(Boolean).length - a.length / 2)).toBeLessThanOrEqual(0.5); expect(b.every(Boolean)).toBe(true); expect(hats([], []).some(Boolean)).toBe(false); expect(newWorld(l, [], [], [], 0, ['therapy']).guards.some((g) => g.cop && g.helm)).toBe(false);
  });
  it('a kill ends it on the spot, whoever of yours does it', () => {
    const a = at(['therapy'], [[0, 15, {}]]); kill(a, a.guards[0], 'kill'); expect([a.titles, a.broke]).toEqual([[], ['therapy']]); const b = at(['therapy'], [[0, 15, {}]]); clout(b, b.guards[0], true, true); expect(b.titles).toEqual([]); const c = at(['therapy'], [[0, 15, {}]]); clout(c, c.guards[0], true, false); expect([c.titles, c.guards[0].put]).toEqual([['therapy'], 2]); const d = at(['therapy'], [[0, 15, {}]]); kill(d, d.guards[0], 'shotdead', false); expect(d.titles).toEqual(['therapy']);
  });
});
describe('No Kill Rule', () => {
  it('the last man standing gives up when he sees you, gun or no gun, and stays given up', () => {
    const w = at(['nokill'], [[0, 20, { ...HOT }]]); step(w, N); const g = w.guards[0]; expect([g.st, g.kind, w.stats.shots]).toEqual(['yield', 'thug', 0]); run(w, 20); expect(g.st).toBe('yield'); expect(w.titles).toEqual(['nokill']); Object.assign(w.hero, { x: g.x - 0.8, px: g.x - 0.8 }); step(w, N); const t = targets(w).find((q) => q.kind === 'tie'); expect(t).toBeTruthy(); step(w, { ...N, use: ['tie', 0] }); run(w, 2); expect([g.st, g.tied, g.put, w.cleared > 0]).toEqual(['ko', true, 1, true]);
  });
  it('but only the last, only for you, and not before he has seen you', () => {
    const two = at(['nokill'], [[0, 20, { ...HOT }], [1, 23, { ...HOT }]]); step(two, N); expect(two.guards.slice(0, 2).map((g) => g.st)).toEqual(['fight', 'fight']); const none = at([], [[0, 20, { ...HOT }]]); step(none, N); expect(none.guards[0].st).toBe('fight');
    const away = at(['nokill'], [[0, 20, { f: 1 }]]); run(away, 2); expect(away.guards[0].st).toBe('calm'); const fresh = at(['nokill'], [[0, 20, { ...HOT }]]); fresh.guards.forEach((g) => { g.put = 0; }); step(fresh, N); expect(fresh.guards[0].st).toBe('fight'); // he was on his own when you got here
    const seen = at(['nokill'], [[0, 20, { ...HOT, desperate: true }]]); step(seen, N); expect(seen.guards[0].st).toBe('fight');
  });
  it('lets go of a hostage, too', () => {
    const w = at(['nokill'], [[0, 18, { ...HOT, kind: 'taker', look: 'taker', st: 'threat', t: 9, hold: 0 }]]); w.hostages = newWorld(find('flats', 1, (l) => l.hostages.length)).hostages.slice(0, 1); Object.assign(w.hostages[0], { st: 'held', x: 18.5, px: 18.5, y, py: y }); step(w, N); expect(w.guards[0].st).toBe('yield'); run(w, 12); expect(w.hostages[0].st).toBe('held');
  });
  it('not on a Sunday', () => { const l = generate('lord-7k31-5'), w = newWorld(l, [], [], [], 0, ['nokill']); w.guards.forEach((g) => { if (!g.boss) Object.assign(g, { st: 'ko', put: 2, found: true, x: 500 }); }); const b = w.guards.find((g) => g.boss)!; Object.assign(w.hero, { x: b.x - 2, y: b.y, peak: b.y, inv: 99 }); Object.assign(b, { st: 'fight', aware: 1, f: -1 }); w.lights.fill(true); run(w, 1.5); expect(b.st).not.toBe('yield'); expect(down(b)).toBe(false); });
});
