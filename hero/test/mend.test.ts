import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/sim/level';
import { checkWin, cloneWorld, forecast, gunshot, kill, killHostage, knockOut, newWorld, quiet, step, targets, type Cmd, type World } from '../src/sim/sim';
import { hitPal } from '../src/sim/pal';
import { generate, levelOf } from '../src/sim/gen';
import { wet } from '../src/sim/place';
import { tally } from '../src/headline';
import { COMBOS, judge, nobody, together, type TitleId } from '../src/sim/titles';
import { T } from '../src/sim/tuning';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const ev: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) if (e.k === 'fx') ev.push(e.name); } return ev; };
const PARAGON: TitleId[] = ['home', 'nokill'], facts = (w: World) => tally(w, 0, 0, 0);
/** Second floor of Mercer Street, everyone else out of it, and one hostage to put where you like. */
const at = (titles: TitleId[], x = 18, men: [number, number, object?][] = []) => {
  const w = newWorld(LEVELS.mercer(), [], [], [], 0, titles), h = w.hero; h.x = h.px = x; h.y = h.py = h.peak = -6.8; h.hid = 999; w.crew.forEach((p, i) => { p.x = p.px = x - 1 - i * 0.8; p.y = p.py = -6.8; });
  w.hostages = newWorld(levelOf('flats-ab12-1')).hostages.slice(0, 1); w.hostages.forEach((q) => { q.st = 'gone' as never; q.x = q.px = 500; }); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = g.px = 500; });
  for (const [id, X, o] of men) Object.assign(w.guards[id], { st: 'calm', x: X, px: X, y: -6.8, py: -6.8, top: -6.8, homeY: -6.8, f: 1, waitT: 99, a: X, b: X, helm: false, kind: 'gun', hp: 2, ...o }); return w;
};
const bring = (w: World, x: number, st = 'held') => Object.assign(w.hostages[0], { st, x, px: x, y: -6.8, py: -6.8, vy: 0 });
const tap = (w: World) => { const t = targets(w)[0]; if (t) step(w, { ...N, use: [t.kind, t.id] }); return t?.label; }, wait = (w: World) => { w.dying!.t = Math.min(w.dying!.t, 0.5); return run(w, 0.7); };

describe('Paragon', () => {
  it('is what it says on the card', () => { expect(together(PARAGON)).toEqual(['paragon']); expect([COMBOS.paragon.name, COMBOS.paragon.does]).toEqual(['Paragon', 'The first one to die each call is only dying. Get there in time.']); });
  it('the first man you kill has half a minute, and two seconds of your time saves him', () => {
    const w = at(PARAGON, 18, [[3, 20], [4, 24]]), g = w.guards[3]; kill(w, g, 'kill'); expect([g.st, w.dying?.k, w.titles, w.dying!.t]).toEqual(['ko', 'guard', PARAGON, 30]);
    run(w, 0.3, { mx: 1 }); expect(tap(w)).toBe('Stabilise'); expect(w.hero.st).toBe('mend'); const x = w.hero.x, t = w.dying!.t; run(w, 1.5, { mx: -1 }); expect([w.hero.st, w.hero.x, w.dying!.t]).toEqual(['mend', x, t]); // you're not going anywhere, and nor is he
    expect(run(w, 0.7)).toContain('mended'); expect([w.dying, g.st, w.hero.st, w.titles]).toEqual([null, 'ko', 'ground', PARAGON]); run(w, 5); expect(g.st).toBe('ko');
    expect(facts(w).dead).toBe(0); expect(judge({ ...nobody(), worn: PARAGON.slice() }, { ...facts(w), hostages: 0, saved: 0 }).worn).toEqual(PARAGON);
    kill(w, w.guards[4], 'kill'); expect([w.guards[4].st, w.dying, w.titles]).toEqual(['dead', null, ['home']]); // one a call
  });
  it('leave him and he dies, and it was you', () => {
    const w = at(PARAGON, 18, [[3, 26]]); kill(w, w.guards[3], 'kill'); run(w, T.dying - 1); expect(w.guards[3].st).toBe('ko'); expect(run(w, 1.2)).toContain('bled'); expect([w.guards[3].st, w.titles, w.stats.executed, facts(w).dead]).toEqual(['dead', ['home'], 0, 1]);
  });
  it('nobody without both names gets it', () => { for (const t of [[], ['home'], ['nokill']] as TitleId[][]) { const w = at(t, 18, [[3, 26]]); kill(w, w.guards[3], 'kill'); expect([w.guards[3].st, w.dying]).toEqual(['dead', null]); } });
  it('a crook shot by his friend doesn\u2019t count if he lives, and isn\u2019t yours if he doesn\u2019t', () => {
    for (const save of [true, false]) {
      const w = at(PARAGON, 18, [[3, 19]]), g = w.guards[3]; w.stats.friendly++; kill(w, g, 'shotdead', false); expect(w.dying!.mine).toBe(false); if (save) { tap(w); run(w, 2.2); } else wait(w);
      const f = facts(w); expect([g.st, f.dead, f.friendly, w.titles]).toEqual(save ? ['ko', 0, 0, PARAGON] : ['dead', 1, 1, PARAGON]);
    }
  });
  it('a hostage gets up again and goes home, and the job isn\u2019t done until they do', () => {
    const w = at(PARAGON), q = bring(w, 19); w.stats.oops++; killHostage(w, q); expect([q.st, w.dying?.k, w.titles]).toEqual(['dead', 'hostage', PARAGON]); expect(tap(w)).toBe('Stabilise'); run(w, 2.1); expect([q.st, w.stats.oops, w.titles]).toEqual(['free', 0, PARAGON]);
    for (let i = 0; i < 60 && (q.st as string) !== 'safe'; i++) run(w, 1); expect(q.st).toBe('safe');
    const l = at(PARAGON); killHostage(l, bring(l, 30)); wait(l); expect([l.hostages[0].st, l.titles, facts(l).lost]).toEqual(['dead', ['nokill'], 1]);
  });
  it('an officer shot by a crook costs you nothing if you get there', () => {
    for (const save of [true, false]) {
      const w = at(['home', 'nokill', 'badge'], 18, [[3, 19, { cop: true, mind: 0 }]]), g = w.guards[3]; kill(w, g, 'shotdead', false); expect([g.st, w.stats.copLost, w.titles.includes('badge')]).toEqual(['ko', 1, true]); if (save) { expect(tap(w)).toBe('Stabilise'); run(w, 2.2); } else wait(w);
      expect([g.st, w.stats.copLost, w.stats.copKill, w.titles.includes('badge')]).toEqual(save ? ['ko', 0, 0, true] : ['dead', 1, 0, false]);
    }
  });
  it('one of your own, too', () => {
    const w = at(['home', 'nokill', 'badge']), p = w.crew[0]; expect(p.sort).toBe('cop'); p.vest = false; hitPal(w, p, 1, 9); expect([p.st, w.dying?.k, w.titles.length]).toEqual(['dead', 'crew', 3]); p.x = p.px = 18.6; expect(tap(w)).toBe('Stabilise'); run(w, 2.2); expect([p.st, w.titles.length]).toEqual(['up', 3]); const x = p.x; run(w, 4, { mx: 1 }); expect(p.x - x).toBeGreaterThan(2);
    const l = at(['home', 'nokill', 'badge']); l.crew[0].vest = false; hitPal(l, l.crew[0], 1, 9); wait(l); expect([l.crew[0].st, l.titles]).toEqual(['dead', PARAGON]);
  });
  it('hit him again and that\u2019s that', () => { const w = at(PARAGON, 18, [[3, 19]]); kill(w, w.guards[3], 'kill'); run(w, 1); kill(w, w.guards[3], 'kill'); expect([w.guards[3].st, w.dying, w.titles]).toEqual(['dead', null, ['home']]); });
  it('out of a window: dying on the pavement, not dead on it', () => { const w = at(PARAGON, 18, [[3, -4, { y: -12, py: -12, top: -12 }]]), g = w.guards[3]; knockOut(w, g, false); run(w, 3); expect([g.st, w.dying?.id, w.titles]).toEqual(['ko', 3, PARAGON]); expect(g.y).toBeCloseTo(0, 1); });
  it('walk out and you\u2019ve left him to it', () => { const w = at(PARAGON, 18, [[3, 26]]); kill(w, w.guards[3], 'kill'); w.over = 3; run(w, 0.1); expect([w.guards[3].st, w.titles]).toEqual(['dead', ['home']]); });
  it('nobody shows you the way out while somebody\u2019s dying', () => { const w = at(PARAGON, 18, [[3, 19]]); w.hostages = []; run(w, 0.1); kill(w, w.guards[3], 'kill'); checkWin(w); expect([!!w.cleared, quiet(w)]).toEqual([true, false]); tap(w); run(w, 2.2); expect(quiet(w)).toBe(true); });
  it('a preview still shows what would kill a man, and doesn\u2019t use it up', () => { const w = at(PARAGON, 18, [[3, 20]]), c = cloneWorld(w); kill(c, c.guards[3], 'kill'); expect(c.guards[3].st).toBe('dead'); forecast(w, [6, -2]); expect([w.spared, w.dying]).toEqual([false, null]); });
  it('someone swinging at you comes first', () => { const w = at(PARAGON, 18, [[3, 18.8], [4, 19.2, { st: 'fight', f: -1, aware: 1 }]]); kill(w, w.guards[3], 'kill'); expect(targets(w).map((t) => t.kind).slice(0, 2)).toEqual(['guard', 'mend']); });
  it('your friend shooting somebody counts as you', () => { const w = at(PARAGON, 18, [[3, 21]]); gunshot(w, 18, -8, 1, 0, w.guards[3], true); expect([w.guards[3].st, w.dying?.mine, w.titles]).toEqual(['ko', true, PARAGON]); wait(w); expect(w.titles).toEqual(['home']); });
  it('in the sea: he floats, and you can keep him up', () => {
    const w = newWorld(generate('docks-t0-0'), [], [], [], 0, PARAGON); w.place!.go = true; w.hostages = []; w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = g.px = 900; }); const q = w.lv.out!.water!.find((r) => r.y0 === w.lv.out!.sea && r.x1 - r.x0 < 5)!, g = w.guards[1], X = (q.x0 + q.x1) / 2;
    Object.assign(g, { st: 'calm', x: X, px: X, y: 0.4, py: 0.4, top: 0 }); w.guards[0].st = 'calm'; Object.assign(w.hero, { x: X + 0.6, px: X + 0.6, y: -1, py: -1, peak: -1, st: 'air' }); w.cleared = 0; run(w, 2); expect([g.st, w.dying?.id, w.hero.st]).toEqual(['ko', 1, 'swim']); const y = g.y;
    expect(tap(w)).toBe('Stabilise'); run(w, 1); expect(w.hero.st).toBe('mend'); expect(wet(w, w.hero.x, w.hero.y - 0.5)).toBe(true); run(w, 1.2); expect([w.hero.st, w.dying]).toEqual(['swim', null]); run(w, 3); expect([g.st, w.titles, w.stats.soaked]).toEqual(['ko', PARAGON, 0]); expect(Math.abs(g.y - y)).toBeLessThan(0.3);
  });
  it('the crane load knocks him to one side, where you can reach him', () => {
    for (let i = 0; i < 6; i++) {
      const w = newWorld(generate(`site-c${i}-${i % 6}`), [], [], [], 0, PARAGON), c = w.lv.out!.crane!, g = w.guards[0], top = w.lv.building.y0; w.place!.go = true; w.hostages = []; w.guards.forEach((o) => { o.st = 'ko'; o.found = true; o.x = o.px = 900; }); Object.assign(g, { st: 'calm', x: c.x, px: c.x, y: top, py: top, top, a: c.x - 0.5, b: c.x + 0.5 }); w.hero.hid = 999; w.place!.load = 1; run(w, 3);
      expect([g.st, w.stats.crushed, w.dying?.id]).toEqual(['ko', 1, 0]); expect(Math.abs(g.x - c.x)).toBeGreaterThan(c.w / 2);
    }
  });
});
