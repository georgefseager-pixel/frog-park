import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/sim/level';
import { cloneWorld, down, lose, merciless, newWorld, roomAt, step, targets, under, type Cmd, type World } from '../src/sim/sim';
import { ALL_COMBOS, clash, COMBOS, desert, judge, nobody, together, type TitleId } from '../src/sim/titles';
import { hitPal } from '../src/sim/pal';
import { levelOf } from '../src/sim/gen';
import { crooks } from '../src/sim/police';
import { play } from './bot';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const ev: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) ev.push(e.k === 'fx' ? e.name : e.k); } return ev; };
/** Second floor of Mercer Street, everyone else out of it. */
const at = (titles: TitleId[], x = 18, men: [number, number, object?][] = [], kit: never[] = []) => { const w = newWorld(LEVELS.mercer(), kit, [], [], 0, titles); const h = w.hero; h.x = h.px = x; h.y = h.py = h.peak = -6.8; w.crew.forEach((p, i) => { p.x = p.px = x - 1 - i * 0.8; p.y = p.py = -6.8; }); w.hostages = newWorld(levelOf('flats-ab12-1')).hostages.slice(0, 1); w.hostages.forEach((q) => { q.st = 'gone' as never; q.x = q.px = 500; }); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = g.px = 500; }); for (const [id, X, o] of men) Object.assign(w.guards[id], { st: 'calm', x: X, px: X, y: -6.8, py: -6.8, top: -6.8, homeY: -6.8, f: 1, waitT: 99, a: X, b: X, helm: false, kind: 'gun', hp: 2, ...o }); return w; };
const HOT = { st: 'fight', f: -1, aware: 1, wary: 1 };

describe('names that go together', () => {
  it('each takes two you can hold at once, and losing either ends it', () => {
    for (const c of ALL_COMBOS) { const l = COMBOS[c].of.slice(0, 2); expect(clash(l[0], l[1])).toBe(false); expect(together(l)).toEqual([c]); expect(together(l.slice(1))).toEqual([]); }
    expect(together(['nomercy', 'butcher'])).toEqual(['villain']); expect(together(['copkiller', 'nomercy'])).toEqual(['villain']); expect(together(['home', 'nomercy', 'badge'])).toEqual(['protector', 'people']);
    const w = at(['badge', 'home']); lose(w, 'home'); expect(together(w.titles)).toEqual([]);
  });
  it('Lethal Protector: every hit kills, but only with a hostage in the room', () => {
    const go = (titles: TitleId[], near: boolean) => { const w = at(titles, 18, [[3, 18.9, { f: -1 }]]), g = w.guards[3], q = w.hostages[0]; Object.assign(q, { st: 'held', x: near ? 21 : 500, y: -6.8 }); expect(near).toBe(roomAt(w.lv, q.x, q.y - 0.8) === roomAt(w.lv, g.x, g.y - 0.8)); const label = targets(w).find((t) => t.kind === 'guard')?.label; step(w, { ...N, use: ['guard', 3] }); run(w, 0.5); return [label, g.st]; };
    expect(go(['home', 'nomercy'], true)).toEqual(['Kill', 'dead']); expect(go(['home', 'nomercy'], false)[1]).not.toBe('dead'); expect(go(['home'], true)[1]).not.toBe('dead');
  });
  it('Urban Legend: the first man to see you freezes, tells nobody, and it doesn\u2019t count', () => {
    const w = at(['pacifist', 'ghost'], 18, [[3, 23, { f: -1 }], [4, 26, { f: 1 }]]); let t = 0; while (w.guards[3].st !== 'stun' && t++ < 600) step(w, N); expect(w.guards[3].st).toBe('stun'); expect([w.stats.spotted, w.awed, w.guards[4].st]).toEqual([0, true, 'calm']);
    w.hero.x = w.hero.px = 500; for (let i = 0; i < 300; i++) { w.hero.y = -300; step(w, N); } expect(w.guards[3].st).not.toBe('fight'); expect(w.stats.spotted).toBe(0);
    const n = at(['pacifist', 'ghost'], 18, [[3, 23, { f: -1 }]]); n.awed = true; t = 0; while (!n.stats.spotted && t++ < 600) step(n, N); expect(n.guards[3].st).toBe('fight');
  });
  it('The People\u2019s Hero: they wait for trouble, only knock out, and cost you nothing', () => {
    const w = at(['badge', 'home', 'pacifist', 'nokill'], 18, [[3, 22, { f: 1 }]]); w.hero.hid = 999; expect(w.crew.map((p) => p.sort)).toEqual(['cop', 'cop']); run(w, 2); expect(w.guards[3].st).toBe('calm');
    Object.assign(w.guards[3], HOT); for (let i = 0; i < 600 && !down(w.guards[3]); i++) { w.guards[3].aimT = 0; step(w, N); } expect([w.guards[3].st, w.guards[3].tied]).toEqual(['ko', true]); expect(w.titles).toEqual(['badge', 'home', 'pacifist', 'nokill']); expect(w.stats.felled).toBe(0);
  });
  it('a vest stops the first one; the second costs you the police and the name', () => {
    const w = at(['badge', 'home']); const p = w.crew[0]; hitPal(w, p, 1); expect([p.st, p.vest, w.titles.length]).toEqual(['up', false, 2]); run(w, 0.6); hitPal(w, p, 1); expect([p.st, w.titles]).toEqual(['dead', ['home']]); run(w, 2, { mx: 1 }); expect(w.crew[1].hold).toBe(true); // he stays with his friend
  });
  it('Supervillain: they shoot to kill, and aren\u2019t anyone\u2019s survivors', () => {
    const w = at(['copkiller', 'nomercy'], 18, [[3, 24, { f: 1 }]]); w.hero.hid = 999; expect(w.crew.map((p) => p.sort)).toEqual(['hood', 'hood']); expect(crooks(w).length).toBe(LEVELS.mercer().guards.length); run(w, 1.5); expect(w.guards[3].st).toBe('calm');
    Object.assign(w.guards[3], HOT); for (let i = 0; i < 600 && !down(w.guards[3]); i++) { w.guards[3].aimT = 0; step(w, N); } expect(w.guards[3].st).toBe('dead'); expect(w.stats.felled).toBe(1); expect(w.titles).toContain('nomercy');
  });
  it('they get past a hostage before they shoot', () => { const w = at(['copkiller', 'butcher'], 18, [[3, 24, HOT]]); w.hero.hid = 999; Object.assign(w.hostages[0], { st: 'held', x: 21.5, y: -6.8 }); w.crew.forEach((p) => { p.y = -6.8; }); let shots = 0; for (let i = 0; i < 180; i++) { w.guards[3].aimT = 0; Object.assign(w.guards[3], { x: 24, y: -6.8 }); w.hostages[0].x = 21.5; step(w, N); shots += w.ev.filter((e) => e.k === 'shot' && e.g === -2 && e.x < 21.2).length; } expect(w.hostages[0].st).toBe('held'); expect(shots).toBe(0); });
  it('nobody comes to a jail, and looking ahead moves nobody', () => { expect(newWorld(levelOf('cells-7k3f-1'), [], [], [], 0, ['badge', 'home']).crew).toEqual([]); const w = at(['badge', 'home']), a = JSON.stringify(w.crew), c = cloneWorld(w); run(c, 1, { mx: 1 }); expect(JSON.stringify(w.crew)).toBe(a); });
  it('they start on solid ground, and keep up through whole calls without floating', () => {
    for (const id of ['mercer', 'train-7k3f-1', 'docks-7k3f-2', 'site-7k3f-2', 'fair-7k3f-1', 'house-aa1-2']) { let first = true, bad = 0, far = 0, n = 0; const w0 = newWorld(levelOf(id), [], [], [], 0, ['badge', 'home']); for (const p of w0.crew) expect(under(w0, p.x, p.y), id).toBe(true);
      play(id, 2, false, true, (w) => { if (first) { w.titles = ['badge', 'home']; w.crew = w0.crew; first = false; } if (w.over) return; n++; for (const p of w.crew) { p.vest = true; p.hp = 1; if (p.as === 'ground' && p.vy === 0 && !under(w, p.x, p.y)) bad++; if (Math.hypot(p.x - w.hero.x, p.y - w.hero.y) > 25) far++; } }); expect(bad, id).toBeLessThan(n * 0.01); expect(far, id).toBeLessThan(n * 0.2); }
  }, 60000);
  it('merciless needs both names', () => { const w = at(['home']); expect(merciless(w, { x: 18, y: -6.8 })).toBe(false); });
});
describe('resting is walking out', () => {
  it('once a Quitter, twice your Last Chance, and never past that', () => {
    const a = desert({ ...nobody(), worn: ['ghost'], run: { swift: 1 } }); expect([a.worn, a.bad, a.quits, a.run.swift]).toEqual([[], ['quitter'], 1, 0]); expect(a.news).toEqual([['ghost', false], ['quitter', true]]);
    const b = desert({ ...a, news: [] }); expect([b.bad, b.quits]).toEqual([['last'], 2]); expect(desert(b)).toBe(b);
    const F = { men: 3, dead: 0, friendly: 0, spotted: 0, hostages: 0, saved: 0, lost: 0, oops: 0, windows: 0, walls: 0, burst: 0, left: true, boom: false, broke: [] }; expect(judge(a, F).bad).toEqual(['last']); // one of each is still two
  });
});
it('two officers down the same drop don\u2019t stand in each other', () => {
  const w = newWorld(levelOf('mercer'), ['side'], [], [], 0, ['badge', 'home'], 0), N: Cmd = { mx: 0, my: 0 }; expect(w.crew.length).toBe(2);
  for (let i = 0; i < 1200 && w.hero.x < -0.9; i++) step(w, { ...N, mx: 1 }); for (let i = 0; i < 180; i++) step(w, N);
  const x = [w.pal!, ...w.crew].map((p) => p.x).sort((a, b) => a - b); expect(w.hero.y).toBeCloseTo(0, 1); for (let i = 1; i < x.length; i++) expect(x[i] - x[i - 1]).toBeGreaterThan(0.4);
});
