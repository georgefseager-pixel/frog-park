import { describe, expect, it } from 'vitest';
import { CALLS, newRun, scout, site, skip, type Done, type Run } from '../src/sim/run';
import { generate, SORTS } from '../src/sim/gen';
import type { GoalKind } from '../src/sim/level';
import { asksFor, fresh, kept, known, meanwhile, skipOf, obituary, rested, sunday, survivedBy, twists, unlock, type Cause } from '../src/sim/week';
import { newWorld } from '../src/sim/sim';
import { standing } from '../src/sim/rep';
const day = (o: Partial<Done> = {}): Done => ({ id: 'x', a: 'A', b: 'B', dead: 0, saved: 0, lost: 0, left: false, ...o }), week = (n: number, o: Partial<Done> = {}, r: Partial<Run> = {}): Run => ({ ...newRun(), done: Array.from({ length: n }, () => day(o)), ...r });
const find = (k: GoalKind) => { for (let i = 0; i < 400; i++) { const l = generate(`${SORTS[i % 8]}-w${i}-2`); if (l.goal!.k === k) return l.id; } throw new Error(k); };
describe('the crime you didn\u2019t stop', () => {
  it('has its say the next day', () => {
    const r = newRun(); r.next = [find('clear'), find('free')]; const men = (id: string) => site(r, id).guards.length; const id = 'bank-7k3f-1', before = men(id);
    expect(skip(r, [find('clear')])).toEqual([]); expect(r.due).toEqual(['man']); expect(men(id)).toBe(before + 1); expect(skip(r, [find('free')])).toEqual([]); expect(r.due).toEqual(['bait']); const l = skip(r, [find('bomb')]); expect(r.due).toEqual([]); expect(l[0][1]).toBeLessThan(0); expect(men(id)).toBe(before); skip(r, [find('clear'), find('boss')]); expect(r.due).toEqual(['man', 'gun']);
  });
  it('every price is real, shown on the brief, and the two on offer are never the same', () => {
    const r = newRun(), base = site(r, 'depot-7k3f-1'), K = (l: typeof base, k: string) => l.guards.filter((g) => g.kind === k).length, w = (t: string) => { r.due = [t as never]; return site(r, 'depot-7k3f-1'); };
    expect(K(w('eyes'), 'look')).toBe(K(base, 'look') + 1); expect(K(w('shot'), 'shot')).toBe(K(base, 'shot') + 1); expect(w('bright').rooms.every((q) => q.on)).toBe(true); expect(w('bright').brief).toContain('Every light on'); expect(w('cut').rooms.some((q) => q.on)).toBe(false); expect(newWorld(w('helmet')).guards.some((g) => g.helm)).toBe(true); expect(newWorld(base).guards.some((g) => g.helm)).toBe(false); expect(newWorld(w('boards')).city).toEqual(['boards']); expect(w('boards').brief).toContain('Windows boarded');
    let k = 77; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, seen = new Set<string>(); let same = 0, paid = 0; for (let n = 0; n < 120; n++) { const q = newRun(); q.done.length = n % 5; q.city = n % 2 ? ['boards', 'helmet'] : []; const l = scout(q, rnd).map((c) => skipOf(generate(c), q.cost)); l.forEach((o) => { seen.add(o.line); if ((q.city as string[]).includes(o.t ?? '')) paid++; }); if (l[0].line === l[1].line) same++; } expect([same, paid]).toEqual([0, 0]); expect(seen.size).toBeGreaterThan(9);
  }, 60000);
  it('from Friday they get ready for the sort of person you\u2019ve been', () => { expect(twists(week(3, {}, { rep: 60 }))).toEqual([]); expect(twists(week(4, {}, { rep: 60 }))).toEqual(['bait']); expect(twists(week(5, {}, { rep: 60 }))).toEqual(['bait']); expect(twists(week(6, {}, { rep: 60 }))).toEqual(['bait', 'bait']); expect(twists(week(6, {}, { rep: -60, due: ['man'] }))).toEqual(['man', 'hunt', 'hunt']); expect(twists(week(6))).toEqual([]); });
  it('a merciful Sunday has people to save and a brutal one has shotguns', () => { const id = 'lord-7k3f-5', good = site(week(6, {}, { rep: 60 }), id), bad = site(week(6, {}, { rep: -60 }), id), n = (l: typeof good, k: string) => l.guards.filter((g) => g.kind === k).length; expect(good.hostages.length).toBe(2); expect(bad.hostages.length).toBe(0); expect(n(bad, 'shot')).toBeGreaterThan(n(good, 'shot') + 1); });
  it('is never the same story twice in a week', () => { for (let s = 0; s < 14; s++) { const r = newRun(), used: string[] = []; let k = s * 31 + 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let n = 0; n < CALLS - 1; n++) { r.next = []; r.done.length = n; for (const [i, c] of scout(r, rnd).entries()) { const [a, b] = meanwhile(generate(c), used, n * 3 + i); expect(used).not.toContain(a); used.push(a, b); } } } }, 60000);
});
it('callers know whether you did it their way', () => { const t = { left: false, dead: 0, lost: 0, copKill: 0, copLost: 0, spotted: 0, men: 5 }; expect(kept('spare', t)).toBe(true); expect(kept('spare', { ...t, dead: 1 })).toBe(false); expect(kept('unseen', { ...t, spotted: 1 })).toBe(false); expect(kept('example', { ...t, dead: 5 })).toBe(true); expect(kept('example', t)).toBe(false); expect(kept('spare', { ...t, left: true })).toBe(false); expect(kept('', t)).toBe(false); expect(asksFor(week(1, {}, { rep: 60 }))).not.toContain('example'); expect(asksFor(week(1, {}, { rep: -60 }))).not.toContain('spare'); });
it('Unknown can only last so long', () => { expect(standing(0, false).name).toBe('Unknown'); expect(standing(0, true).name).toBe('Divisive'); });
describe('the last page', () => {
  it('has an obituary for every way to go and every way to live, and doesn\u2019t repeat itself', () => {
    const all = new Set<string>(); for (const why of ['shot', 'police', 'bomb', 'fall', 'foe', 'taker', 'tail', 'crash'] as Cause[]) for (const n of [0, 1, 4]) for (const rep of [-80, 0, 80]) for (const o of [{}, { dead: 5 }, { saved: 3 }, { lost: 2 }, { left: true }]) for (const worn of [[], ['ghost'], ['untouched'], ['home']]) { const r = week(n, o, { rep }); r.names.worn = worn as never; const had: string[] = []; for (let i = 0; i < 3; i++) { const [a, b] = obituary(r, why, had); expect(had).not.toContain(a); had.push(a); all.add(a); expect(a.length).toBeLessThan(48); expect(b).not.toMatch(/undefined|NaN/); } expect(survivedBy(r)).toMatch(/^He (is survived by|leaves behind) .+\.$/); }
    expect(all.size).toBeGreaterThan(25);
  });
  it('tells a merciful week from a brutal one', () => { const end = (rep: number, boss: string, dead: number) => sunday({ ...week(5, { dead }, { rep }), done: [...week(5, { dead }).done, day({ boss })] })[0]; const l = [end(80, 'ko', 0), end(80, 'ko', 1), end(80, 'dead', 1), end(-80, 'dead', 5), end(-80, 'ko', 5), end(0, 'ko', 1), end(0, 'dead', 1), end(-30, 'dead', 3), end(30, 'ko', 1), end(0, 'calm', 1)]; expect(new Set(l).size).toBe(l.length); });
});
it('weeks unlock things to be, not things that win', () => {
  let p = fresh(); expect(['gadget', 'alien', 'rad', 'occult'].map((o) => known(p, o))).toEqual([true, true, false, false]); let won; [p, won] = unlock(p, week(2, { dead: 1 }), false); expect(won).toEqual({ miles: [], looks: [], origins: expect.arrayContaining(['rad', 'any']), powers: [], woes: false }); [p, won] = unlock(p, week(4), false); expect(won.origins).toEqual(['none', 'occult']);
  const w = week(6, {}, { rep: 70 }); w.done[5].boss = 'ko'; [p, won] = unlock(p, w, true); expect(won.miles.sort()).toEqual(['lord', 'loved', 'stay']); expect(p.weeks).toBe(1); [p, won] = unlock(p, w, true); expect(won.looks).toEqual([]);
});
it('a night in is news too', () => { expect(rested(week(1))[0]).not.toBe(rested(week(2, { rest: true }))[0]); });
