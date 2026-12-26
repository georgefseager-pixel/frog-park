import { describe, expect, it } from 'vitest';
import { generate, SORTS } from '../src/sim/gen';
import type { GoalKind, Level } from '../src/sim/level';
import { cloneWorld, down, newWorld, quiet, step, targets, type Cmd, type World } from '../src/sim/sim';
import { load, Recorder } from '../src/sim/replay';
import { headline, some, tally, type Tally } from '../src/headline';
import { carried, judge, nobody, recall, TITLES, wear, type Feat, type TitleId } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...c }); return w; };
const find = (k: GoalKind): Level => { for (let i = 0; i < 400; i++) { const l = generate(`${SORTS[i % 8]}-t${i}-2`); if (l.goal!.k === k) return l; } throw new Error(k); };
const still = (l: Level, t: TitleId[] = []) => { const w = newWorld(l, [], [], [], 0, t); w.guards.forEach((g) => { g.x = 200 + g.id * 9; g.y = 0; g.waitT = 999; g.st = 'held'; }); return w; };
const stand = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, peak: y, st: 'ground' }); step(w, N); return w; };
const out = (w: World) => { const e = w.lv.exits[0]; stand(w, e.x, e.y); step(w, { ...N, use: ['exit', 0] }); return w.over; };
describe('the job', () => {
  it('there is every kind of it', () => { for (const k of ['clear', 'free', 'steal', 'boss', 'bomb'] as GoalKind[]) expect(find(k).goal!.k).toBe(k); });
  it('steal: take it and get out, with everyone still up', () => { const w = still(find('steal')), q = w.lv.items![0]; expect(out(still(w.lv))).toBe(3); stand(w, q.x, q.y); expect(targets(w).some((t) => t.kind === 'item')).toBe(true); step(w, { ...N, use: ['item', 0] }); run(w, 0.6); expect(w.items).toEqual([true]); expect(w.done).toBeGreaterThan(0); expect(out(w)).toBe(2); expect(headline(tally(w, 0, 0, 0))[0]).toContain('recovers'); });
  it('free: everyone out is enough', () => { const w = still(find('free')); w.hostages.forEach((h, i) => { h.st = i ? 'safe' : 'held'; }); step(w, N); expect(w.done).toBe(0); w.hostages[0].st = 'safe'; step(w, N); expect(w.done).toBeGreaterThan(0); expect(out(w)).toBe(2); });
  it('boss: only the one', () => { const w = still(find('boss')), b = w.guards.find((g) => g.boss)!; expect(b.id).toBe(w.lv.goal!.boss); b.st = 'ko'; b.found = true; step(w, N); expect(w.done).toBeGreaterThan(0); expect(w.cleared).toBe(0); });
  it('bomb: quiet has all day, loud has under a minute, and it kills', () => {
    const l = find('bomb'), a = still(l); run(a, 60); expect(a.fuse).toBe(0); a.lv.items!.forEach((q, i) => { stand(a, q.x, q.y); step(a, { ...N, use: ['item', i] }); run(a, 1.2); }); expect(a.items.every(Boolean)).toBe(true); expect(out(a)).toBe(2);
    const b = still(l); b.stats.spotted = 1; const q = l.items![0]; stand(b, q.x, q.y); run(b, 55); expect([b.over, b.boom, b.hero.st]).toEqual([1, true, 'dead']); const c = still(l); c.stats.spotted = 1; stand(c, l.building.x0 - 5, 0); run(c, 55); expect([c.over, c.boom]).toEqual([3, true]); expect(headline(tally(c, 0, 0, 0))[0]).toContain('destroys');
  });
  it('bomb: it doesn\u2019t care who\u2019s left standing, and you don\u2019t get to leave it running', () => {
    const l = find('bomb'), w = still(l); w.stats.spotted = 1; run(w, 1); expect(w.fuse).toBeGreaterThan(0); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; }); w.cleared = w.tick; const was = w.fuse; run(w, 2); expect([w.done, w.fuse < was - 1.5, quiet(w)]).toEqual([0, true, false]);
    const e = l.exits[0]; stand(w, e.x, e.y); expect(targets(w).some((t) => t.kind === 'exit')).toBe(false); step(w, { ...N, use: ['exit', -1] }); expect(w.over).toBe(0); const side = Math.sign(e.x - (l.building.x0 + l.building.x1) / 2); run(w, 2, { mx: side }); expect(w.over).toBe(0);
    l.items!.forEach((q, i) => { stand(w, q.x, q.y); step(w, { ...N, use: ['item', i] }); run(w, 1.2); }); expect(w.done).toBeGreaterThan(0); const left = w.fuse; run(w, 2); expect(w.fuse).toBe(left); expect(out(w)).toBe(2);
    const b = still(l); b.stats.spotted = 1; b.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = l.items![0].x; }); b.cleared = 1; stand(b, l.building.x0 - 5, 0); run(b, 55); expect([b.over, b.boom, b.guards.filter((g) => !g.cop).every((g) => g.st === 'dead')]).toEqual([3, true, true]); expect(headline(tally(b, 0, 0, 0))[0]).toContain('destroys');
    const c = still(l); c.guards.forEach((g) => { g.st = 'ko'; g.found = true; }); c.cleared = 1; expect(quiet(c)).toBe(false); expect(out(c)).toBe(3); expect(headline(tally(c, 0, 0, 0))[0]).toContain('leaves the bombs');
  });
  it('taking everyone down does for all the others', () => { for (const k of ['free', 'steal', 'boss'] as GoalKind[]) { const w = still(find(k)); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; }); w.cleared = 1; step(w, N); expect(w.done).toBeGreaterThan(0); } });
});
const F: Feat = { felled: 1, wounded: true, men: 6, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: [] };
describe('names', () => {
  it('two in a row earns one, and one slip loses it', () => { let n = judge(nobody(), F); expect(n.won).toEqual([]); n = judge(n, F); expect(n.won).toEqual(['nokill']); n = wear(n, true); expect(carried(n)).toEqual(['nokill']); expect(judge(n, F).worn).toEqual(['nokill']); const b = judge(n, { ...F, dead: 1 }); expect([b.worn, b.news]).toEqual([[], [['nokill', false]]]); expect(judge(n, { ...F, dead: 1, friendly: 1 }).worn).toEqual(['nokill']); });
  it('each can be earned', () => { const how: Partial<Record<TitleId, Partial<Feat>>> = { nomercy: { dead: 6 }, ghost: { spotted: 0, dead: 1 }, home: { hostages: 2, saved: 2, dead: 1 }, cannon: { windows: 4, dead: 1 } }; for (const [t, f] of Object.entries(how)) expect(judge(judge(nobody(), { ...F, ...f }), { ...F, ...f }).won, t).toEqual([t]); });
  it('one walk-out makes a quitter, two finished calls unmake one; being blown up does not count', () => { let n = judge(nobody(), { ...F, left: true }); expect(n.bad).toEqual(['quitter']); n = judge(judge(n, F), F); expect(n.bad).toEqual([]); expect(judge(nobody(), { ...F, left: true, boom: true }).bad).toEqual([]); });
  it('one hostage makes a hostage killer, and nothing unmakes one', () => { let n = judge(nobody(), { ...F, oops: 1, lost: 1, hostages: 3, saved: 2 }); expect(n.bad).toEqual(['butcher']); for (let i = 0; i < 6; i++) n = judge(n, { ...F, hostages: 2, saved: 2 }); expect(n.bad).toEqual(['butcher']); expect(n.news).toEqual([]); });
  it('three calls unhurt makes you Untouchable, and a wound ends it', () => { const f = { ...F, dead: 1, wounded: false }; let n = judge(judge(nobody(), f), f); expect(n.won).toEqual([]); expect(judge(judge(n, F), f).won).toEqual([]); expect(judge(n, { ...f, wounded: true }).run.untouched).toBe(0); n = wear(judge(n, f), true); expect(n.worn).toEqual(['untouched']); expect(judge(n, F).news).toEqual([['untouched', false]]); });
  it('several can be earned and lost at once', () => { const f = { ...F, spotted: 0 }; let n = judge(judge(nobody(), f), f); expect(n.won.slice().sort()).toEqual(['ghost', 'nokill']); n = wear(wear(n, true), true); expect(n.worn.length).toBe(2); expect(n.won).toEqual([]); n = judge(n, { ...F, dead: 1, spotted: 3 }); expect(n.worn).toEqual([]); expect(n.news.length).toBe(2); });
  it('one lost leaves the rest, and old saves still load', () => { const n = recall({ worn: 'ghost', won: '' }); expect([n.worn, n.won]).toEqual([['ghost'], []]); expect(judge({ ...n, worn: ['ghost', 'nokill'] }, { ...F, dead: 1 }).worn).toEqual(['ghost']); });
  it('turning one down keeps the old one', () => { let n = judge(judge(nobody(), F), F); n = wear(n, true); const g = { ...F, spotted: 0 }; n = judge(judge(n, g), g); expect(n.won).toEqual(['ghost']); expect(wear(n, false).worn).toEqual(['nokill']); expect(wear(n, true).worn).toEqual(['nokill', 'ghost']); });
  it('replays keep them', () => { const r = new Recorder('bank', [], [], [], false, 0, ['ghost']); r.push(N); expect(load(r.save()).titles).toEqual(['ghost']); });
  it('every one says what it does', () => { for (const t of Object.values(TITLES)) { expect(t.cost.length).toBeGreaterThan(0); expect(t.good.length > 0).toBe(!t.bad); expect(t.lost[0] || t.ends).toBeTruthy(); } });
});
describe('names, in play', () => {
  const l = generate('flats-7k3f-1');
  it('a miss costs a gunman his nerve; a hit costs you the name', () => {
    const go = (t: TitleId[], hide: boolean) => { const w = still(l, t), g = w.guards.find((q) => q.kind === 'gun')!; const s = w.lv.start; Object.assign(g, { x: s.x - 2.4, y: s.y, f: 1, st: 'fight', aware: 1, wary: 1 }); let cd = 0; for (let i = 0; i < 400 && !cd; i++) { const n = w.stats.shots; if (hide) w.hero.phase = 1; step(w, N); if (w.stats.shots > n) cd = g.cd; } return { cd, w }; };
    const a = go([], true).cd; expect(a).toBeGreaterThan(0); expect(go(['untouched'], true).cd).toBeGreaterThan(a + 1); const { w } = go(['untouched', 'ghost'], false); expect([w.hero.wounds, w.titles, w.broke]).toEqual([1, ['ghost'], ['untouched']]);
  });
  it('a kill ends No Kill Rule there and then', () => { const w = still(l, ['nokill']), g = w.guards[0]; Object.assign(g, { st: 'pinned', x: w.hero.x, y: 0 }); Object.assign(w.hero, { st: 'pin', g: 0, y: 0, t: 0 }); for (let i = 0; i < 400 && g.st !== 'dead'; i++) step(w, { ...N, hit: i % 25 === 0 }); expect(g.st).toBe('dead'); expect([w.titles, w.broke]).toEqual([[], ['nokill']]); });
  it('Everyone Goes Home will not let you leave without them', () => { const l = find('free'), w = still(l, ['home']); const e = w.lv.exits[0]; stand(w, e.x, e.y); expect(targets(w).some((t) => t.kind === 'exit')).toBe(false); expect(targets(stand(still(l), e.x, e.y)).some((t) => t.kind === 'exit')).toBe(true); });
  it('a clone shares nothing', () => { const w = still(find('bomb')), a = JSON.stringify([w.items, w.titles, w.hero.ammo]), c = cloneWorld(w); c.items[0] = true; c.hero.ammo.smoke = 0; c.titles = []; expect(JSON.stringify([w.items, w.titles, w.hero.ammo])).toBe(a); expect(w.guards.some(down)).toBe(false); });
});
describe('the paper', () => {
  it('counts properly, one or many', () => {
    expect(['gang members', 'gunmen', 'thieves', 'hostages', 'police officers'].map((q) => some(1, q))).toEqual(['One gang member', 'One gunman', 'One thief', 'One hostage', 'One police officer']); expect(some(3, 'thieves')).toBe('Three thieves');
    const base = tally(still(find('clear')), 0, 0, 0), r = (n: number) => Math.floor(Math.random() * n), all = new Set<string>();
    for (let i = 0; i < 20000; i++) { // any call at all, told every way the paper has
      const men = 3 + r(9), dead = r(3) ? r(men + 1) : 0, hostages = r(5), lost = r(3) ? 0 : r(hostages + 1), saved = r(hostages - lost + 1), t = { ...base, place: 'Wick House', them: ['gang members', 'thieves', 'gunmen'][i % 3], what: 'The Landlord', boss: i % 2 ? 'dead' : 'ko', goal: ['clear', 'free', 'steal', 'boss', 'bomb'][r(5)], men, dead, up: r(2) ? 0 : r(men - dead + 1), hostages, lost, saved, held: hostages - lost - saved, left: !r(6), nicked: !r(20), boom: !r(20), oops: r(20) ? 0 : Math.min(1, lost), spotted: r(3), windows: r(6), tied: r(4), walls: r(5), volts: r(3), burnt: r(4), returned: r(3), shattered: r(2), rammed: r(5), thrown: r(2), disarmed: r(3), friendly: r(2), fired: r(2), falls: r(2), flown: r(9), shots: r(9), wounded: !r(2), police: r(3), arrests: r(4), copDown: r(8) ? 0 : r(4), copKill: r(9) ? 0 : r(3), copLost: r(9) ? 0 : r(4) } as Tally;
      if (t.goal === 'free' && !t.saved) t.goal = 'clear'; if (t.goal === 'clear') t.up = 0; const ran: [string, string][] = []; for (let k = 0; k < 6; k++) { const s = headline(t, ran); ran.push(s); all.add(s[0]); expect(s.join(' | ')).not.toMatch(/\b(one|One) (gang members|thieves|gunmen|hostages|police officers|others|survivors)\b|undefined|NaN|\bOne \w+( \w+)? (at|are|have|were)\b.* have |All two|\b(no|No) (gang|gunm|thie|hostag|others|survivors in)/); expect(s[0].length, s[0]).toBeLessThan(58); }
    }
    expect(all.size).toBeGreaterThan(60);
  });
  it('does not run the same story twice while it has another', () => {
    const w = still(find('free')); w.guards.forEach((g, i) => { g.st = i ? 'ko' : 'dead'; }); w.hostages.forEach((q) => { q.st = 'safe'; }); w.over = 2; w.stats.shots = 9;
    const t = tally(w, 0, 0, 0), first = headline(t), second = headline(t, [first]); expect(second[0]).not.toBe(first[0]); expect(second[1]).not.toBe(first[1]); expect(headline(t, [second])).toEqual(first);
  });
});
