import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/sim/level';
import { knockOut, newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { ALL_POWERS, AMMO, FOCUS, onHouse, POWERS, real, type PowerId } from '../src/sim/powers';
import { carry } from '../src/sim/ups';
import { tally } from '../src/headline';
import { judge, nobody, streak, TITLES, type Feat, type TitleId } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...c }); return w; }, y = -6.8;
/** Second floor of Mercer Street, with these men up and everyone else gone from the count. */
const at = (kit: PowerId[], titles: TitleId[] = [], men: [number, number, object?][] = [], x = 14) => { const w = newWorld(LEVELS.mercer(), kit, [], [], 0, titles); Object.assign(w.hero, { x, px: x, y, py: y, peak: y, f: 1 }); w.guards = w.guards.filter((g) => !g.cop).slice(0, Math.max(...men.map(([i]) => i), 3) + 1); w.guards.forEach((g) => { const m = men.find(([i]) => i === g.id); Object.assign(g, m ? { x: m[1], px: m[1], y, py: y, top: y, homeY: y, a: m[1], b: m[1], waitT: 999, wait: 999, ...m[2] } : { st: 'ko', put: 2, found: true, x: 500, px: 500 }); }); w.lights.fill(true); return w; };
const HOT = { st: 'fight', f: -1, aware: 1, wary: 1, kind: 'gun', look: 'gun' }, F: Feat = { felled: 6, wounded: true, men: 6, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: [], used: 3, zapped: 4, thumped: 2 };
const words = (w: World, c: Cmd) => { step(w, c); return w.ev.filter((e) => e.k === 'fx' && e.name === 'kapow'); };
describe('Super', () => {
  it('two calls with more men down to your powers than to your hands', () => {
    const go = (f: Partial<Feat>) => { const n = judge(nobody(), { ...F, ...f }); expect(n.won).not.toContain('super'); return judge(n, { ...F, ...f }).won.includes('super'); };
    expect(streak('super')).toBe(2); expect(go({})).toBe(true); expect(go({ zapped: 3, thumped: 3 })).toBe(false); expect(go({ zapped: 2, thumped: 0 })).toBe(false); expect(go({ men: 2, zapped: 2, thumped: 0 })).toBe(true); expect(go({ men: 0, zapped: 0, thumped: 0 })).toBe(false);
  });
  it('gone once you finish one without using any', () => {
    const n = { ...nobody(), worn: ['super'] as TitleId[] }; expect(judge(n, F).worn).toEqual(['super']); expect(judge(n, { ...F, used: 1, zapped: 0, thumped: 6 }).worn).toEqual(['super']); expect(judge(n, { ...F, used: 0, zapped: 0, thumped: 6 }).worn).toEqual([]); expect(judge(n, { ...F, used: 0, left: true, boom: true, zapped: 0 }).worn).toEqual(['super']);
  });
  it('knows a power from a pair of hands', () => {
    const w = at(['ice', 'hide'], [], [[0, 15], [1, 20, { ice: 3, st: 'stun', t: 3 }], [2, 24, {}], [3, 26, {}]]); knockOut(w, w.guards[0], true); expect(w.guards[0].by).toBe(1); knockOut(w, w.guards[1], true); expect(w.guards[1].by).toBe(2); w.hero.hid = 2; knockOut(w, w.guards[2], true); expect(w.guards[2].by).toBe(2); w.hero.hid = 0; knockOut(w, w.guards[3], true); const t = tally(w, 0, 0, 0); expect([w.guards[3].by, t.zapped, t.thumped]).toEqual([1, 2, 2]);
    const b = at(['blast'], [], [[0, 17, HOT]]); step(b, { ...N, pick: 'blast' }); step(b, { ...N, cast: [4, 0.2] }); run(b, 1); expect([b.guards[0].by, b.lastK, b.stats.used]).toEqual([2, 'blast', 1]);
  });
  it('the first one each call is on the house, whichever it is, and you carry no more than anybody else', () => {
    for (const k of ALL_POWERS) if (AMMO[k]) expect([k, at([k], ['super']).hero.ammo[k]]).toEqual([k, carry(k, [])]); expect(at(['nerve'], ['super']).hero.focus).toBe(FOCUS.start);
    const go = (t: TitleId[]) => { const w = at(['blast', 'laser'], t, [[0, 40, {}]]), l: number[] = []; w.hero.ammo.blast = 2; for (let i = 0; i < 2; i++) { if (w.hero.tool !== 'blast') step(w, { ...N, pick: 'blast' }); step(w, { ...N, cast: [4, -0.2] }); l.push(w.hero.ammo.blast!); run(w, 6); } return l; }; expect([go(['super']), go([])]).toEqual([[2, 1], [1, 0]]);
    const talk = at(['talk'], ['super'], [[0, 18], [1, 21]]); step(talk, { ...N, pick: 'talk' }); step(talk, { ...N, cast: [4, 0] }); expect([talk.chats.length, talk.hero.focus]).toEqual([1, FOCUS.start]); expect([onHouse('laser', ['super'], []), onHouse('hook', ['super'], []), onHouse('laser', ['cannon'], [])]).toEqual([true, false, false]);
  });
  it('the ones that recharge come back sooner', () => { const k: PowerId = 'hook', time = (t: TitleId[]) => { const w = at([k], t); w.hero.wait[k] = 3; let n = 0; while (w.hero.wait[k]! > 0 && n < 999) { step(w, N); n++; } return n; }; expect(time([])).toBeGreaterThan(178); expect(time(['super'])).toBeLessThan(115); });
  it('everybody nearby hears, and it says so in big letters', () => {
    const hot = at(['blast'], ['super'], [[0, 21, { f: 1 }]]), e = (step(hot, { ...N, pick: 'blast' }), words(hot, { ...N, cast: [-4, 0.2] })); expect(e.map((q) => q.k === 'fx' && q.v)).toEqual([ALL_POWERS.indexOf('blast')]); run(hot, 0.6); expect(hot.guards[0].st).not.toBe('calm');
    const quiet = (t: TitleId[]) => { const w = at(['hide'], t, [[0, 21, { f: 1 }]]); const n = words(w, { ...N, pick: 'hide' }).length; run(w, 0.6); return [n, w.hero.hid > 0, w.guards[0].st === 'calm']; }; expect(quiet(['super'])).toEqual([1, true, false]); expect(quiet([])).toEqual([0, true, true]); expect(quiet(['ghost'])).toEqual([0, true, true]);
  });
  it('except when you\u2019ve just hushed them', () => { const w = at(['hush'], ['super'], [[0, 21, { f: 1 }]]); expect(words(w, { ...N, pick: 'hush' }).length).toBe(1); run(w, 0.6); expect(w.guards[0].st).toBe('calm'); });
  it('doesn\u2019t count what anybody could do', () => {
    expect(ALL_POWERS.filter((k) => !real(k)).map((k) => POWERS[k].from).filter((o, i, l) => l.indexOf(o) === i)).toEqual(['none']);
    const put = (kit: PowerId[], pick: PowerId, cast: [number, number] | null, t: TitleId[] = []) => { const w = at(kit, t, [[0, 17, HOT]]); step(w, { ...N, pick }); if (cast) step(w, { ...N, cast }); const f0 = w.hero.free; run(w, 0.2); if (!['ko', 'dead'].includes(w.guards[0].st)) knockOut(w, w.guards[0], true); return [w.guards[0].by, w.stats.zaps, w.stats.used, f0]; };
    expect(put(['coin'], 'coin', [3, 0], ['super'])).toEqual([1, 0, 1, true]); expect(put(['hide', 'coin'], 'coin', [3, 0], ['super'])).toEqual([1, 0, 1, true]); expect(put(['clip'], 'clip', null).slice(0, 2)).toEqual([1, 0]); expect(put(['hide', 'clip'], 'clip', null).slice(0, 2)).toEqual([1, 0]);
    expect(put(['blade'], 'blade', [3, 0], ['super'])).toEqual([2, 1, 1, false]); { const w = at(['guise'], [], [[0, 17, HOT]]); w.hero.guise = 5; knockOut(w, w.guards[0], true); expect(w.guards[0].by).toBe(2); } expect(put(['blast'], 'blast', [4, 0.2], ['super'])).toEqual([2, 1, 1, false]);
    const n = { ...nobody(), worn: ['super'] as TitleId[] }; expect(judge(n, { ...F, used: 4, zaps: 0, zapped: 0, thumped: 6 }).worn).toEqual([]); expect((['smoke', 'counter', 'chair', 'pan'] as PowerId[]).map((k) => onHouse(k, ['super'], []))).toEqual([true, true, false, false]);
  });
  it('says what it is', () => { expect([TITLES.super.good, TITLES.super.cost]).toEqual([['The first power you use each call is free', 'The ones that recharge do it faster'], ['Everyone nearby hears you use one']]); });
});
