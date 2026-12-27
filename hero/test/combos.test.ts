import { describe, expect, it } from 'vitest';
import { find } from './find';
import { LEVELS } from '../src/sim/level';
import { cloneWorld, down, lose, merciless, newWorld, roomAt, step, targets, under, type Cmd, type World } from '../src/sim/sim';
import { ALL_COMBOS, clash, COMBOS, desert, judge, nobody, together, type TitleId } from '../src/sim/titles';
import { hitPal } from '../src/sim/pal';
import { levelOf } from '../src/sim/gen';
import { crooks } from '../src/sim/police';
import { play } from './bot';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, c: Partial<Cmd> = {}) => { const ev: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); for (const e of w.ev) ev.push(e.k === 'fx' ? e.name : e.k); } return ev; };
/** Second floor of Mercer Street, everyone else out of it. */
const at = (titles: TitleId[], x = 18, men: [number, number, object?][] = [], kit: never[] = []) => { const w = newWorld(LEVELS.mercer(), kit, [], [], 0, titles); const h = w.hero; h.x = h.px = x; h.y = h.py = h.peak = -6.8; w.crew.forEach((p, i) => { p.x = p.px = x - 1 - i * 0.8; p.y = p.py = -6.8; }); w.hostages = newWorld(find('flats', 1, (l) => l.hostages.length)).hostages.slice(0, 1); w.hostages.forEach((q) => { q.st = 'gone' as never; q.x = q.px = 500; }); w.guards.forEach((g) => { g.st = 'ko'; g.found = true; g.x = g.px = 500; }); for (const [id, X, o] of men) Object.assign(w.guards[id], { st: 'calm', x: X, px: X, y: -6.8, py: -6.8, top: -6.8, homeY: -6.8, f: 1, waitT: 99, a: X, b: X, helm: false, kind: 'gun', hp: 2, ...o }); return w; };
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
    const w = at(['badge', 'home']); const p = w.crew[0]; hitPal(w, p, 1); expect([p.st, w.titles]).toEqual(['dead', ['home']]); run(w, 2, { mx: 1 }); expect(w.crew[1].hold).toBe(true); // he stays with his friend
  });
  it('Supervillain: they shoot to kill, and aren\u2019t anyone\u2019s survivors', () => {
    const w = at(['copkiller', 'nomercy'], 18, [[3, 24, { f: 1 }]]); w.hero.hid = 999; expect(w.crew.map((p) => p.sort)).toEqual(['hood', 'hood']); expect(crooks(w).length).toBe(LEVELS.mercer().guards.length); run(w, 1.5); expect(w.guards[3].st).toBe('calm');
    Object.assign(w.guards[3], HOT); for (let i = 0; i < 600 && !down(w.guards[3]); i++) { w.guards[3].aimT = 0; step(w, N); } expect(w.guards[3].st).toBe('dead'); expect(w.stats.felled).toBe(1); expect(w.titles).toContain('nomercy');
  });
  it('Wrecking Ball: he goes flying, and the wall doesn\u2019t stop him', () => {
    const go = (titles: TitleId[]) => { const w = newWorld(levelOf('tower-i7pq-2'), [], [], [], 0, titles), h = w.hero, g = w.guards[0], b = w.lv.building; w.guards.forEach((o) => Object.assign(o, { st: 'ko', found: true, x: 500, px: 500 })); w.lv = { ...w.lv, panes: [], solids: [...w.lv.solids, { k: 'wall', x0: b.x1 - 0.3, x1: b.x1, y0: -6.5, y1: -3.4 }] }; w.panes = [];
      Object.assign(g, { x: b.x1 - 3, px: b.x1 - 3, y: -3.4, py: -3.4, top: -3.4, st: 'stun', t: 5, hp: 1, f: -1, kind: 'thug', helm: false }); Object.assign(h, { x: b.x1 - 4, px: b.x1 - 4, y: -3.4, py: -3.4, peak: -3.4, st: 'ground', f: 1 }); const v = [h.vx, h.mighty]; step(w, { ...N, use: ['guard', 0] }); run(w, 2); expect([h.vx, h.mighty]).toEqual(v); return [g.st, g.x > b.x1, w.stats.walls]; };
    expect(go(['super', 'cannon'])).toEqual(['ko', true, 1]); expect(go(['cannon'])).toEqual(['ko', false, 0]); expect(go(['super'])).toEqual(['ko', false, 0]);
  });
  it('a man flying at a broken window carries on out of it, sill or no sill', () => {
    const w = newWorld(levelOf('tower-i7pq-2')), g = w.guards[0]; w.guards.forEach((o) => Object.assign(o, { st: 'ko', found: true, x: 500, px: 500 })); Object.assign(g, { x: 22.42, px: 22.42, y: -3.5, py: -3.5, top: -3.4, vx: 13, vy: -3.2, flung: 2 }); run(w, 1); expect(g.x).toBeGreaterThan(w.lv.building.x1);
  });
  it('Boogeyman: take one unseen and the lights go out all along his floor, and only his', () => {
    const go = (titles: TitleId[], o: object = {}, boo = 0) => { const w = at(titles, 18, [[3, 18.9, { f: 1, hp: 1, ...o }], [4, 26, { f: 1 }]]); w.lights.fill(true); if (boo) Object.assign(w.guards[4], { f: -1, x: 21, px: 21 }); step(w, { ...N, use: ['guard', 3] }); const l: number[] = []; for (let i = 0; i < 300; i++) { step(w, N); l.push(w.lights.filter((q) => !q).length); } expect(down(w.guards[3])).toBe(true); const on = (y: number) => w.lv.rooms.filter((r, i) => w.lights[i] && Math.abs(r.y1 - y) < 0.1).length; return { w, l, here: on(-6.8), up: on(-10.2), all: w.lv.rooms.filter((r) => Math.abs(r.y1 + 6.8) < 0.1).length }; };
    const a = go(['therapy', 'ghost']); expect(a.all).toBeGreaterThan(1); expect(a.here).toBe(0); expect(a.up).toBeGreaterThan(0); expect(new Set(a.l).size).toBeGreaterThan(2); expect(a.w.titles).toEqual(['therapy', 'ghost']); // one after another
    expect(go(['therapy']).here).toBe(a.all); expect(go(['ghost']).here).toBe(a.all); expect(go(['therapy', 'ghost'], { ...HOT, f: 1 }).here).toBe(a.all);
  });
  it('they get past a hostage before they shoot', () => { const w = at(['copkiller', 'butcher'], 18, [[3, 24, HOT]]); w.hero.hid = 999; Object.assign(w.hostages[0], { st: 'held', x: 21.5, y: -6.8 }); w.crew.forEach((p) => { p.y = -6.8; }); let shots = 0; for (let i = 0; i < 180; i++) { w.guards[3].aimT = 0; Object.assign(w.guards[3], { x: 24, y: -6.8 }); w.hostages[0].x = 21.5; step(w, N); shots += w.ev.filter((e) => e.k === 'shot' && e.g === -2 && e.x < 21.2).length; } expect(w.hostages[0].st).toBe('held'); expect(shots).toBe(0); });
  it('nobody comes to a jail, and looking ahead moves nobody', () => { expect(newWorld(levelOf('cells-7k3f-1'), [], [], [], 0, ['badge', 'home']).crew).toEqual([]); const w = at(['badge', 'home']), a = JSON.stringify(w.crew), c = cloneWorld(w); run(c, 1, { mx: 1 }); expect(JSON.stringify(w.crew)).toBe(a); });
  for (const id of ['mercer', 'train-7k3f-1', 'docks-7k3f-2', 'site-7k3f-2', 'fair-7k3f-1', 'house-aa1-2']) it(`they start on solid ground, and keep up through a whole call without floating: ${id}`, () => {
    let first = true, bad = 0, far = 0, n = 0; const w0 = newWorld(levelOf(id), [], [], [], 0, ['badge', 'home']); for (const p of w0.crew) expect(under(w0, p.x, p.y), id).toBe(true);
      play(id, 2, false, true, (w) => { if (first) { w.titles = ['badge', 'home']; w.crew = w0.crew; first = false; } if (w.over) return; n++; for (const p of w.crew) { p.vest = true; p.hp = 1; if (p.as === 'ground' && p.vy === 0 && !under(w, p.x, p.y)) bad++; if (Math.hypot(p.x - w.hero.x, p.y - w.hero.y) > 25) far++; } }); expect(bad, id).toBeLessThan(n * 0.01); expect(far, id).toBeLessThan(n * 0.2);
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
