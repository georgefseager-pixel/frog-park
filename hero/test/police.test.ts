import { describe, expect, it } from 'vitest';
import { generate, SORTS, plain } from '../src/sim/gen';
import type { Level } from '../src/sim/level';
import { crooks, mood } from '../src/sim/police';
import { cloneWorld, down, newWorld, noise, step, targets, upright, type Cmd, type World } from '../src/sim/sim';
import { tally } from '../src/headline';
import { moved, verdict } from '../src/sim/rep';
import { judge, nobody, type Feat, type TitleId } from '../src/sim/titles';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}, until = () => false) => { for (let i = 0; i < s * 60 && !w.over && !until(); i++) step(w, { ...N, ...c }); return w; };
const find = (here: boolean, held = false): Level => { for (let i = 0; i < 400; i++) { const l = generate(`${SORTS[i % 8]}-p${i}-2`); if (l.police!.here === here && (!held || l.hostages.length)) return l; } throw new Error('none'); };
const world = (l: Level, rep = 0, t: TitleId[] = []) => newWorld(l, [], undefined, [], rep, t), cops = (w: World) => w.guards.filter((g) => g.cop), quiet = (w: World) => { for (const g of crooks(w)) { g.st = 'ko'; g.tied = true; g.found = true; g.y = g.y + 0; } return w; };
/** You, in front of an officer in the street, with everyone inside asleep. */
const meet = (rep: number, t: TitleId[] = []) => { const w = quiet(world(find(true), rep, t)), g = cops(w)[2]; Object.assign(w.hero, { x: g.x + g.f * 2, y: 0, peak: 0, st: 'ground' }); return w; };
describe('police', () => {
  it('wait outside until it gets loud, then go in', () => { const w = world(find(true)); run(w, 4); expect(cops(w).every((g) => g.st === 'calm' && Math.abs(g.y) < 0.1)).toBe(true); noise(w, w.hero.x, w.hero.y, 60, 'shot'); run(w, 2); expect(w.cops!.in).toBe(true); run(w, 4); expect(cops(w).some((g) => !upright(g) || Math.abs(g.x - w.lv.police!.x) > 3)).toBe(true); });
  it('start nothing on their own', () => { for (const c of ['bank-rmzh-3', 'club-e245-1', 'flats-5n5l-5']) { const w = run(world(plain(c)), 60); expect([w.cops!.in, w.stats.copLost, w.stats.police]).toEqual([false, 0, 0]); expect(crooks(w).every((g) => g.st === 'calm'), c).toBe(true); } });
  it('take a while if nobody rang them, and never come for a quiet job', () => { const l = find(false), q = run(world(l), 45); expect([q.cops!.here, q.cops!.eta]).toEqual([false, 0]); const w = world(l); noise(w, 0, 0, 12, 'glass'); expect(w.cops!.eta).toBe(0); noise(w, 0, 0, 60, 'shot'); run(w, 20); expect(w.cops!.here).toBe(false); expect(w.cops!.eta).toBeGreaterThan(10); run(w, 16); expect(w.cops!.here).toBe(true); });
  it('shoot the feared', () => { const w = run(meet(-2), 6); expect(w.hero.st).toBe('dead'); expect(w.cops!.shot).toBe(true); });
  it('arrest the dangerous, and let go if you get away', () => { const w = run(meet(-1), 8); expect([w.cops!.nicked, w.over, w.hero.wounds]).toEqual([true, 3, 0]); const r = meet(-1); run(r, 8, {}, () => r.cops!.cuff > 0.3); r.hero.x = r.lv.start.x; r.hero.y = r.lv.start.y; run(r, 1); expect([r.cops!.cuff, r.over]).toEqual([0, 0]); });
  it('leave everyone else alone, and salute the loved', () => { for (const rep of [0, 1, 2]) { const w = meet(rep); run(w, 1.2); const s = cops(w).some((g) => g.salute > 0); run(w, 5); expect([w.over, w.hero.wounds, s]).toEqual([0, 0, rep === 2]); } });
  it('make their minds up from what they see', () => {
    const l = find(true, true), at = (rep: number) => { const w = quiet(world(l, rep)), g = cops(w)[0], q = w.hostages[0]; Object.assign(g, { x: q.x + 2, y: q.y, st: 'calm', f: -1 }); w.cops!.in = true; Object.assign(w.hero, { x: q.x + 0.6, y: q.y, peak: q.y, st: 'ground' }); return w; };
    const w = at(0); expect(mood(w)).toBe(0); step(w, { ...N, use: ['hostage', 0] }); run(w, 1); expect(w.stats.untied).toBe(1); expect(mood(w)).toBe(1); const f = at(-2); step(f, { ...N, use: ['hostage', 0] }); expect(mood(f)).toBe(-2);
  });
  it('turn on you for hurting one of them', () => { const w = meet(2); expect(mood(w)).toBe(2); const g = cops(w)[0]; g.st = 'pinned'; step(w, N); expect(mood(w)).toBe(-1); });
  it('send a helicopter once you have dealt with them, and another after that', () => {
    let roofs = 0; for (let i = 0; i < 16; i++) {
      const l = generate(`${SORTS[i % 8]}-h${i}-3`), q = quiet(world(l, 1)); q.hero.inv = 9999; q.cops!.here = true; for (const g of cops(q)) Object.assign(g, { st: 'ko', x: l.police!.x, y: 0 }); run(q, 5); expect([q.cops!.more, cops(q).length], l.id).toEqual([0, 3]); // somebody else did that
      q.cops!.heat = 1; run(q, 15); expect(cops(q).length).toBe(3); expect(q.cops!.more).toBeGreaterThan(3); run(q, 7); expect(cops(q).length, l.id).toBe(6); const c = q.cops!; if (c.ay < -1) roofs++; run(q, 6); expect(cops(q).filter((g) => upright(g) && !g.rope).length, l.id).toBe(3); expect(q.guards.every((g, k) => g.id === k)).toBe(true);
      for (const g of cops(q)) g.st = 'ko'; run(q, 24); expect(cops(q).length, l.id).toBe(9);
    } expect(roofs).toBeGreaterThan(3);
  }, 30000);
  it('come after you from the roof', () => { for (let i = 0, n = 0; n < 3; i++) { const w = quiet(world(generate(`${SORTS[i % 8]}-k${i}-3`), -1)); w.cops!.here = true; w.cops!.heat = 1; for (const g of cops(w)) Object.assign(g, { st: 'ko' }); const s = w.lv.spans.filter((q) => q.y < -3 && q.y > w.lv.building.y0 + 2)[0]; if (!s) continue; Object.assign(w.hero, { x: (s.x0 + s.x1) / 2, y: s.y, peak: s.y, st: 'ground', inv: 9999 }); run(w, 19); if (w.cops!.ay > -1) continue; n++; run(w, 40, {}, () => w.cops!.cuff > 0); expect(w.cops!.cuff + (w.over ? 1 : 0), w.lv.id).toBeGreaterThan(0); } }, 30000);
  it('are not something you can punch by accident', () => { const w = meet(1), g = cops(w)[2]; w.hero.x = g.x + 0.8; expect(targets(w).some((t) => t.kind === 'guard' && w.guards[t.id].cop)).toBe(false); const f = meet(-2); f.hero.x = cops(f)[2].x + 0.8; expect(targets(f).some((t) => t.kind === 'guard' && f.guards[t.id].cop)).toBe(true); });
  it('do not count as the job, and their kills are not yours', () => {
    const w = quiet(world(find(true))); crooks(w)[0].st = 'calm'; crooks(w)[0].tied = false; run(w, 1); expect(w.cleared).toBe(0); w.stats.police = 1; crooks(w)[0].st = 'dead'; crooks(w)[0].tied = false; w.stats.copLost = 1; const t = tally(w, 0, 0, 0);
    expect(t.dead).toBe(1); expect(t.men).toBe(w.lv.guards.length); expect(verdict(t).some(([q]) => /^\d+ killed/.test(q))).toBe(false); expect(verdict(t)).toContainEqual(['Officer lost', -5]); expect(moved(0, [['x', -20]])).toBe(-20);
  });
  it('untie people and cuff the rest', () => { const w = world(find(true, true)); for (const g of crooks(w)) { g.st = 'ko'; g.found = true; } w.cleared = 1; run(w, 90, {}, () => w.cops!.clear); expect(w.hostages.every((q) => q.st === 'free' || q.st === 'safe')).toBe(true); expect(crooks(w).every((g) => g.tied)).toBe(true); });
  it('a clone keeps its own police', () => { const w = world(find(true)), c = cloneWorld(w); c.cops!.heat = 2; expect(w.cops!.heat).toBe(0); });
  it('raids always end, and are never clean', () => {
    let lost = 0, killed = 0, some = 0; for (let i = 0; i < 16; i++) { const w = world(plain(`${SORTS[i % 8]}-r${i}-${1 + (i % 5)}`)); noise(w, 0, 0, 60, 'shot'); let t = 0; while (t++ < 9000 && !w.cops!.clear && cops(w).some((g) => upright(g) || g.st === 'away')) step(w, N); expect(t, w.lv.id).toBeLessThan(9000); lost += w.stats.copLost; killed += w.stats.police; if (crooks(w).some(down)) some++; }
    expect(some).toBeGreaterThan(13); /* once in a while all three of them come off worse in the doorway */ expect(lost).toBeGreaterThan(8); expect(killed).toBeGreaterThan(20);
  }, 30000);
  const F = (o: Partial<Feat>): Feat => ({ wounded: true, men: 6, dead: 0, friendly: 0, spotted: 1, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: false, boom: false, broke: [], ...o });
  it('titles', () => {
    let n = judge(judge(nobody(), F({ cops: true, dead: 1 })), F({ cops: true, dead: 1 })); expect(n.won).toEqual(['badge']); n = { ...n, worn: ['badge'], won: [] }; expect(judge(n, F({ cops: true, copLost: 1 })).worn).toEqual([]);
    n = judge(judge(nobody(), F({ cops: true, copDown: 1, dead: 1 })), F({ cops: true, copDown: 2, dead: 1 })); expect(n.won).toEqual(['outlaw']); expect(judge({ ...n, worn: ['outlaw'] }, F({ nicked: true, left: true })).bad).toEqual([]);
    n = judge(nobody(), F({ cops: true, copKill: 1 })); expect(n.bad).toEqual(['copkiller']); for (let i = 0; i < 5; i++) n = judge(n, F({ cops: true, dead: 1 })); expect(n.bad).toEqual(['copkiller']); expect(n.won).not.toContain('badge'); // for good, and the station won't have him
  });
});
