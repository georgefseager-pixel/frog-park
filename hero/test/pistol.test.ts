import { describe, expect, it } from 'vitest';
import { LEVELS, F } from '../src/sim/level';
import { newWorld, shotLine, step, targets, type Cmd, type World } from '../src/sim/sim';
import { load, Recorder } from '../src/sim/replay';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Cmd = N) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, c); for (const e of w.ev) said.push(e.k === 'say' ? e.text : e.k === 'fx' ? e.name : e.k); } return said; };
const put = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st: 'ground', peak: y }); return w; };
const only = (id: string, ...keep: number[]) => { const w = newWorld(LEVELS[id]()); w.guards.forEach((g) => { if (!keep.includes(g.id)) { g.st = 'ko'; g.found = true; } }); return w; };
const thug = (gun = true) => { const w = put(only('flats', 1), 5.9, F[1]); w.hero.gun = gun; Object.assign(w.guards[1], { x: 1.6, f: 1, waitT: 99 }); return w; };

describe('the pistol', () => {
  it('kills with one shot, uses a round, and the whole building hears', () => {
    const w = put(newWorld(LEVELS.mercer()), 4, F[1]); Object.assign(w.guards[2], { x: 9, f: 1, waitT: 99 }); step(w, { ...N, draw: true }); step(w, { ...N, shoot: [1, 0] });
    expect(w.guards[2].st).toBe('dead'); expect(w.hero.rounds).toBe(5); expect(w.guards.filter((g) => g.st === 'search').length).toBe(5);
  });
  it('does nothing while it is put away, and clicks when empty', () => { const w = put(only('mercer', 2), 4, F[1]); step(w, { ...N, shoot: [1, 0] }); expect(w.stats.fired).toBe(0); w.hero.gun = true; w.hero.rounds = 0; step(w, { ...N, shoot: [1, 0] }); expect(w.ev.some((e) => e.k === 'fx' && e.name === 'empty')).toBe(true); expect(w.stats.fired).toBe(0); });
  it('goes through windows, not doors or walls, and stops at the first body, whoever it is', () => {
    const w = put(only('mercer', 3), -6.6, -8.3); w.hero.gun = true; Object.assign(w.guards[3], { x: 3, f: 1, waitT: 99 }); const y = w.hero.y - w.hero.h * 0.8, s = shotLine(w, 9.6, F[2] - 1 - y); expect(s.guard).toBe(3); step(w, { ...N, shoot: [9.6, F[2] - 1 - y] }); expect(w.guards[3].st).toBe('dead'); expect(w.stats.glass).toBe(1);
    const b = put(only('mercer', 0), 14, 0); Object.assign(b.guards[0], { x: 5 }); expect(shotLine(b, -1, 0).guard).toBe(-1);
    const q = put(only('bank', 1), 10, 0); q.hero.gun = true; expect(shotLine(q, 3, 0.7).hostage).toBe(0); expect(shotLine(q, 4, 0).guard).toBe(1); step(q, { ...N, shoot: [3, 0.7] }); expect(q.hostages[0].st).toBe('dead'); expect(q.stats.oops).toBe(1);
  });
  it('breaks windows and skylights, and the line says so first', () => {
    const w = put(only('mercer'), -6.6, -8.3); w.hero.gun = true; const s = shotLine(w, 1, 0.12); expect(s.glass.length).toBeGreaterThan(0); step(w, { ...N, shoot: [1, 0.12] }); expect(w.stats.glass).toBe(s.glass.length);
    const r = put(only('mercer'), 12, F[4]); r.hero.gun = true; expect(shotLine(r, 2, 1.7).glass.length).toBe(1); step(r, { ...N, shoot: [2, 1.7] }); expect(r.panes.filter((p, i) => p.st === 2 && r.lv.panes[i].flat).length).toBe(1);
  });
  it('works in mid-air', () => { const w = put(only('mercer', 3), 6, F[2]); w.hero.gun = true; Object.assign(w.guards[3], { x: 2, waitT: 99 }); step(w, { ...N, leap: [2, -6] }); run(w, 0.1); expect(w.hero.st).toBe('air'); step(w, { ...N, shoot: [w.guards[3].x - w.hero.x, w.guards[3].y - 1 - (w.hero.y - w.hero.h * 0.8)] }); expect(w.guards[3].st).toBe('dead'); });
});
describe('holding someone up', () => {
  it('a thug at range gives up, can be tied, and that finishes the job', () => {
    const w = thug(); const s = run(w, 2); expect(s).toContain('Whoa! OK! OK!'); expect(w.guards[1].st).toBe('yield'); expect(w.hero.wounds).toBe(0); run(w, 5); expect(w.guards[1].st).toBe('yield');
    for (let i = 0; i < 200 && w.hero.x > 2.7; i++) step(w, { mx: -0.5, my: 0 }); expect(targets(w)[0].label).toBe('Tie up'); w.hostages.forEach((q) => (q.st = 'safe')); step(w, { ...N, use: ['tie', 1] }); run(w, 1); expect(w.guards[1].st).toBe('ko'); expect(w.guards[1].tied).toBe(true); expect(w.cleared).toBeGreaterThan(0);
  });
  it('even if the gun is empty', () => { const w = thug(); w.hero.rounds = 0; run(w, 2); expect(w.guards[1].st).toBe('yield'); });
  it('a click in front of him gives the bluff away for good', () => {
    const w = thug(); w.hero.rounds = 0; run(w, 2); expect(w.guards[1].st).toBe('yield'); step(w, { ...N, shoot: [-1, 0] }); expect(w.ev.some((e) => e.k === 'say' && e.text.includes('empty'))).toBe(true); expect(w.guards[1].st).toBe('fight'); run(w, 2.5); expect(w.guards[1].st).not.toBe('yield'); expect(w.hero.wounds).toBeGreaterThan(0);
  });
  it('he tells the men beside him, but nobody learns it from another floor', () => {
    const w = put(only('flats', 1, 4), 5.9, F[1]); w.hero.gun = true; w.hero.rounds = 0; Object.assign(w.guards[1], { x: 1.6, f: 1, waitT: 99 }); Object.assign(w.guards[4], { x: 1, y: F[1], top: F[1], homeY: F[1], a: 1, b: 1, f: -1, st: 'search', tx: 1, ty: F[1], delay: 9 }); w.guards[0].st = 'calm'; w.guards[0].waitT = 99; run(w, 1.2); step(w, { ...N, shoot: [-1, 0] }); expect([1, 4, 0].map((i) => w.guards[i].knows)).toEqual([true, true, false]);
  });
  it('a click nobody sees gives nothing away', () => { const w = thug(); w.hero.rounds = 0; w.guards[1].f = -1; step(w, { ...N, shoot: [-1, 0] }); expect(w.guards[1].knows).toBe(false); w.guards[1].f = 1; run(w, 3); expect(w.guards[1].st).toBe('yield'); });
  it('firing ends every surrender, and nobody who saw it gives up again', () => {
    const w = put(only('flats', 1, 4), 5.9, F[1]); w.hero.gun = true; Object.assign(w.guards[1], { x: 1.6, f: 1, waitT: 99 }); Object.assign(w.guards[4], { x: 2.6, y: F[1], top: F[1], homeY: F[1], a: 2.6, b: 2.6, f: 1, waitT: 99 }); run(w, 2); expect([1, 4].map((i) => w.guards[i].st)).toEqual(['yield', 'yield']);
    step(w, { ...N, shoot: [-1, 0] }); expect(w.guards[4].st).toBe('dead'); expect(w.guards[1].st).toBe('fight'); w.hero.inv = 9; for (let i = 0; i < 200; i++) { step(w, N); expect(w.guards[1].st).not.toBe('yield'); }
  });
  it('a warning shot does it too, but a man who only heard shooting can still give up', () => {
    const w = thug(); run(w, 2); step(w, { ...N, shoot: [1, 0.1] }); expect(w.guards[1].st).toBe('fight');
    const v = put(only('flats', 1), 5.9, F[3]); v.hero.gun = true; Object.assign(v.guards[1], { x: 1.6, f: 1, waitT: 99 }); step(v, { ...N, shoot: [-1, 0] }); expect(v.guards[1].desperate).toBe(false); put(v, 5.9, F[1]); Object.assign(v.guards[1], { x: 1.6, y: F[1], f: 1, st: 'calm', waitT: 99, stair: -1 }); run(v, 2); expect(v.guards[1].st).toBe('yield');
  });
  it('stops working if you put the gun away or walk off', () => { const w = thug(); run(w, 2); step(w, { ...N, draw: true }); run(w, 1); expect(w.guards[1].st).toBe('yield'); run(w, 1.2); expect(w.guards[1].st).toBe('fight'); });
  it('drawing on a man already charging works, unless he is on top of you', () => {
    const w = thug(false); while (w.guards[1].st !== 'fight') step(w, N); step(w, { ...N, draw: true }); run(w, 0.1); expect(w.guards[1].st).toBe('yield');
    const v = thug(false); while (Math.abs(v.guards[1].x - v.hero.x) > 1.8) step(v, N); step(v, { ...N, draw: true }); run(v, 1); expect(v.guards[1].st).not.toBe('yield'); expect(v.hero.wounds).toBeGreaterThan(0);
  });
  it('men with guns shoot back instead', () => { const w = put(only('mercer', 2), 4, F[1]); w.hero.gun = true; Object.assign(w.guards[2], { x: 9, f: -1, waitT: 99 }); run(w, 2.5); expect(w.hero.wounds).toBeGreaterThan(0); });
  it('a man who has given up can still be shot, and a friend can\u2019t get the ties off him', () => {
    const w = thug(); run(w, 2); step(w, { ...N, shoot: [-1, 0] }); expect(w.guards[1].st).toBe('dead');
    const v = put(only('flats', 1, 2), 30, -6.5); Object.assign(v.guards[1], { st: 'ko', tied: true, found: false, x: 3 }); Object.assign(v.guards[2], { x: 5.8, y: F[1], top: F[1], homeY: F[1], a: 5.8, b: 5.8, f: -1, waitT: 99 }); const said: string[] = []; for (let i = 0; i < 480; i++) { step(v, N); for (const e of v.ev) if (e.k === 'say') said.push(e.text); } expect([v.guards[1].st, v.guards[1].tied]).toEqual(['ko', true]); expect(said.some((t) => /scissors|knots/.test(t))).toBe(true);
  });
  it('replays exactly', () => { const r = new Recorder('flats'), cmds: Cmd[] = [{ ...N, draw: true }, N, { ...N, shoot: [-0.9, 0.123456789] }]; cmds.forEach((c) => r.push(c)); expect(load(r.save()).cmds).toEqual(cmds); });
});
