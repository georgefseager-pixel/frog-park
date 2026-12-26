import { describe, expect, it } from 'vitest';
import { mercer } from '../src/sim/level';
import { forecast, newWorld, ready4, shoot, step, stun, upright, type Cmd, type Guard, type World } from '../src/sim/sim';
import { T } from '../src/sim/tuning';

const N: Cmd = { mx: 0, my: 0 }, Y = -3.4;
const run = (w: World, s: number, c: Cmd = N) => { const seen: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, c); for (const e of w.ev) seen.push(e.k === 'fx' ? e.name : e.k); } return seen; };
/** You on Mercer's first floor, and so many of them, all of them after you. */
const ring = (xs: number[], x = 8, kind: Guard['kind'] = 'gun') => { const w = newWorld(mercer()); w.guards.forEach((g, i) => { if (i >= xs.length) { Object.assign(g, { st: 'ko', found: true, x: 500, px: 500 }); return; } const f = xs[i] > x ? -1 : 1; Object.assign(g, { kind, hp: kind === 'gun' ? 1 : 2, st: 'fight', seen: true, aware: 1, x: xs[i], px: xs[i], y: Y, py: Y, top: Y, f, stair: -1, homeY: Y, aimT: 0, cd: 0 }); }); Object.assign(w.hero, { x, px: x, y: Y, py: Y, peak: Y, vx: 0, vy: 0, st: 'ground', f: 1 }); return w; };
const leapTo = (w: World, x: number, up = -2.4): Cmd => ({ ...N, leap: [Math.sign(x - w.hero.x) * 10, up] });

describe('a man you let up', () => {
  it('goes down the first time, and catches you the next', () => {
    const w = ring([11.4]), g = w.guards[0]; step(w, leapTo(w, g.x)); run(w, 0.5); expect(w.hero.st).toBe('pin'); expect(g.st).toBe('pinned');
    run(w, 0.3); run(w, 0.05, { mx: -1, my: 0 }); expect(w.hero.st).not.toBe('pin'); expect(g.braced).toBeGreaterThan(T.braced - 1);
    run(w, 1.3); w.hero.wounds = 0; g.aimT = 0; g.cd = 9; Object.assign(w.hero, { x: g.x - 2.6, px: g.x - 2.6, vx: 0, st: 'ground' }); g.f = -1; step(w, N); expect(g.st).toBe('fight'); expect(g.braced).toBeGreaterThan(0);
    const x0 = w.hero.x; step(w, leapTo(w, g.x)); const s = run(w, 0.8); expect(s).toContain('heave'); expect(w.hero.st).toBe('ground'); expect(g.st).toBe('fight'); expect(w.hero.x).toBeLessThan(g.x - 1.2); expect(Math.abs(w.hero.x - x0)).toBeLessThan(2);
  });
  it('still goes down from behind, or from above', () => {
    const back = ring([10.6]), g = back.guards[0]; Object.assign(g, { braced: 9, f: 1, cd: 9 }); g.st = 'fight'; const c = leapTo(back, g.x); step(back, c); for (let i = 0; i < 40 && back.hero.st === 'air'; i++) { g.f = 1; step(back, N); } expect(back.hero.st).toBe('pin');
    const top = ring([9.6]), e = top.guards[0]; Object.assign(e, { braced: 9, cd: 9 }); step(top, { ...N, leap: [2.4, -7.2] }); for (let i = 0; i < 90 && top.hero.st === 'air'; i++) step(top, N); expect(top.hero.st).toBe('pin'); expect(e.st).toBe('pinned');
  });
  it('forgets about it after a while', () => { const w = ring([11]), g = w.guards[0]; Object.assign(g, { braced: 0.5, cd: 99 }); run(w, 1); expect(g.braced).toBeLessThanOrEqual(0); w.hero.vx = 9; expect(ready4(w, g)).toBe(false); });
  it('the line you aim with says he’ll catch you, and where you’ll end up', () => {
    const w = ring([11]), g = w.guards[0]; Object.assign(g, { braced: 9, cd: 99 }); const f = forecast(w, [10, -2.4]); expect(f.caught).toBe(g.id); expect(f.turn!).toBeGreaterThan(3); expect(f.turn!).toBeLessThan(f.pts.length); expect(f.end).toBe('land'); expect(f.x).toBeLessThan(g.x - 1);
    g.braced = 0; const q = forecast(w, [10, -2.4]); expect(q.caught).toBeUndefined(); expect(q.end).toBe('pin');
  });
  it('leaping off him really is leaping off him', () => {
    const w = ring([11.4]), g = w.guards[0]; step(w, leapTo(w, g.x)); run(w, 0.5); expect(w.hero.st).toBe('pin'); expect(w.hero.g).toBe(g.id);
    const x = g.x, f = forecast(w, [-9, -4]); expect(f.end).toBe('land'); expect(f.pts.length).toBeGreaterThan(8); expect(f.x).toBeLessThan(x - 2.5);
    step(w, { ...N, leap: [-9, -4] }); expect(w.hero.st).toBe('air'); let i = 0; for (; i < 90 && w.hero.st === 'air'; i++) { step(w, N); expect(g.st).toBe('stun'); } expect(w.hero.st).toBe('ground'); run(w, 1); expect(Math.abs(w.hero.x - f.x)).toBeLessThan(0.05); expect(Math.abs(g.x - x)).toBeLessThan(0.05); expect(g.braced).toBeGreaterThan(T.braced - 2);
  });
  it('straight up and back down on him is still a landing', () => { const w = ring([11.4]), g = w.guards[0]; step(w, leapTo(w, g.x)); run(w, 0.5); step(w, { ...N, leap: [0, -7] }); expect(w.hero.st).toBe('air'); run(w, 0.3); expect(w.hero.st).toBe('air'); run(w, 0.9); expect(w.hero.st).toBe('pin'); expect(w.hero.g).toBe(g.id); });
  it('and the third time he doesn’t wait to be up', () => {
    const w = ring([11.4]), g = w.guards[0], back = () => { step(w, { ...N, leap: [-6, -3] }); for (let i = 0; i < 60 && w.hero.st === 'air'; i++) step(w, N); g.st === 'stun' || (g.st = 'stun', g.t = 0.2); }; g.cd = 99;
    step(w, leapTo(w, g.x)); run(w, 0.5); back(); expect(g.was.keen).toBe(false); expect(ready4(w, g)).toBe(false);
    step(w, leapTo(w, g.x)); run(w, 0.5); expect(w.hero.st).toBe('pin'); step(w, { ...N, leap: [-6, -3] }); expect(g.st).toBe('stun'); expect(g.was.keen).toBe(true); expect(g.t).toBeLessThanOrEqual(T.upAgain);
    Object.assign(w.hero, { x: g.x - 1.3, px: g.x - 1.3, y: Y, st: 'ground', vx: 0, vy: 0 }); w.k.off = -1; const f = forecast(w, [10, -1.4]); expect(f.caught).toBe(g.id); step(w, leapTo(w, g.x, -1.4)); expect(run(w, 0.3)).toContain('heave'); expect(w.hero.st).not.toBe('pin'); expect(g.st).not.toBe('stun'); expect(g.f).toBe(-1);
  });
  it('but a flashbang puts a stop to that', () => { const w = ring([11.4]), g = w.guards[0]; Object.assign(g, { st: 'stun', t: 0.3, braced: 9 }); g.was.keen = true; w.hero.vx = 6; expect(ready4(w, g)).toBe(true); stun(g, 2); expect(ready4(w, g)).toBe(false); });
  it('he can’t do it stuck in a web, or solid ice', () => { for (const k of ['web', 'ice', 'bees'] as const) { const w = ring([11.4]), g = w.guards[0]; Object.assign(g, { st: 'stun', t: 3, braced: 9, [k]: 3 }); g.was.keen = true; w.hero.vx = 6; expect(ready4(w, g)).toBe(false); } });
  it('and he only does it once, however close you were', () => { const w = ring([11]), g = w.guards[0]; Object.assign(g, { braced: 9, cd: 99 }); Object.assign(w.hero, { x: 10.95, px: 10.95 }); step(w, { ...N, leap: [-9, -2] }); const s = run(w, 0.6).filter((k) => k === 'heave' || k === 'pounce'); expect(s.length).toBeLessThanOrEqual(1); expect(w.hero.x).toBeLessThan(9.5); });
  it('and he hasn’t forgotten where he was pointing it', () => { const w = ring([11]), g = w.guards[0]; Object.assign(g, { braced: 9, aimT: 0.4 }); step(w, leapTo(w, g.x)); let had = 0; for (let i = 0; i < 60; i++) { step(w, N); if (w.ev.some((e) => e.k === 'fx' && e.name === 'heave')) { had = g.aimT; break; } } expect(had).toBeGreaterThan(0.35); });
  it('and so does a man with a bat', () => { const w = ring([11], 8, 'thug'), g = w.guards[0]; Object.assign(g, { braced: 9, cd: 99 }); step(w, leapTo(w, g.x)); expect(run(w, 0.8)).toContain('heave'); });
});

describe('a crowd', () => {
  it('two men shoulder to shoulder can both aim', () => { const w = ring([12, 12.1]), [a, b] = w.guards; let most = [0, 0]; for (let i = 0; i < 40; i++) { step(w, N); most = [Math.max(most[0], a.aimT), Math.max(most[1], b.aimT)]; } expect(most[0]).toBeGreaterThan(0.45); expect(most[1]).toBeGreaterThan(0.45); });
  it('and whichever way he’s pointing, he doesn’t shoot the man at his elbow', () => { for (let a = 0; a < 6.28; a += 0.2) for (const d of [-0.3, -0.1, 0, 0.15, 0.3]) { const w = ring([12, 12 + d], 40), [g, o] = w.guards; g.adx = Math.cos(a); g.ady = Math.sin(a); shoot(w, g); expect(o.st, `${a} ${d}`).toBe('fight'); } const w = ring([12, 13], 40), [g, o] = w.guards; g.adx = 1; g.ady = 0; shoot(w, g); expect(o.st).toBe('dead'); });
  it('but a man won’t shoot through the one in front', () => { const w = ring([10.6, 13]), [, b] = w.guards; w.guards[0].cd = 99; let most = 0; for (let i = 0; i < 60; i++) { step(w, N); w.hero.wounds = 0; w.over = 0; most = Math.max(most, b.aimT); } expect(most).toBeLessThanOrEqual(T.aimRaise + 0.02); });
  it('and he shoots over one who’s on the floor, not through him', () => { const w = ring([10.6, 13]), [a, b] = w.guards; Object.assign(a, { st: 'stun', t: 9, low: 9, cd: 99 }); w.hero.wounds = 0; let hit = false; for (let i = 0; i < 90 && !hit; i++) { a.low = 9; step(w, N); hit = w.ev.some((e) => e.k === 'shot' && e.g === b.id); } expect(hit).toBe(true); expect(a.st).toBe('stun'); expect(w.hero.wounds + (w.hero.st === 'dead' ? 1 : 0)).toBeGreaterThan(0); });
  it('leaping from one to the next, and never hitting anybody, doesn’t last', () => {
    for (const n of [3, 4, 5]) { const w = ring([5.4, 11, 12.4, 4.2, 13.6].slice(0, n)); let t = 0; const h = w.hero; for (; t < 600 && !w.over; t++) { const near = w.guards.filter((g) => upright(g) && g.st !== 'stun').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; step(w, h.st === 'pin' ? (h.t > 0.15 ? { mx: near ? Math.sign(near.x - h.x) || 1 : 1, my: 0 } : N) : h.st === 'ground' && near ? leapTo(w, near.x) : N); } expect(t).toBeLessThan(420); expect(w.over).toBeTruthy(); }
  });
});
