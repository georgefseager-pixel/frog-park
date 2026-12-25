import { describe, expect, it } from 'vitest';
import { LEVELS, F, H, type Level } from '../src/sim/level';
import { generate } from '../src/sim/gen';
import { tally } from '../src/headline';
import { down, forecast, leapVel, newWorld, step, targets, type Cmd, type World } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 };
const run = (w: World, s: number, c: Cmd = N, each?: () => void) => { const said: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, c); each?.(); for (const e of w.ev) said.push(e.k === 'say' ? e.text : e.k === 'fx' ? e.name : e.k); } return said; };
const put = (w: World, x: number, y: number) => { Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st: 'ground', peak: y }); return w; };
const only = (id: string, ...keep: number[]) => { const w = newWorld(LEVELS[id]()); w.guards.forEach((g) => { if (!keep.includes(g.id)) { g.st = 'ko'; g.found = true; } }); return w; };

describe.each(Object.keys(LEVELS))('%s is built properly', (id) => {
  const lv: Level = LEVELS[id]();
  it('puts everyone on a floor and in reach of the exit', () => {
    const w = newWorld(lv); w.guards.forEach((g) => (g.waitT = 90)); run(w, 1);
    expect(w.hero.st).toBe('ground'); for (const g of w.guards) { expect(Math.abs(g.y - lv.guards[g.id].y), `guard ${g.id}`).toBeLessThan(0.05); expect(Math.abs(g.x - lv.guards[g.id].x)).toBeLessThan(0.1); }
    for (const q of w.hostages) { expect(Math.abs(q.y - lv.hostages[q.id].y)).toBeLessThan(0.05); expect(Math.abs(q.x - lv.hostages[q.id].x)).toBeLessThan(0.05); }
  });
  it('nobody can see where you start, and nothing happens until you act', () => { const w = newWorld(lv); const s = run(w, 40); expect(w.stats.spotted).toBe(0); expect(w.guards.every((g) => g.st === 'calm')).toBe(true); expect(s).not.toContain('noise'); });
  it('every freed hostage can walk out', () => { const w = only(id); w.over = 2; w.hostages.forEach((q) => (q.st = 'free')); run(w, 45); expect(w.hostages.map((q) => q.st)).toEqual(w.hostages.map(() => 'safe')); });
});

describe('hostages', () => {
  it('are untied by hand, run for it, and count as saved', () => {
    const w = put(only('flats'), 2.4, F[2]); expect(targets(w)[0].label).toBe('Untie'); step(w, { ...N, use: ['hostage', 0] }); run(w, 0.5); expect(w.hostages[0].st).toBe('held'); run(w, 0.5); expect(w.hostages[0].st).toBe('free'); run(w, 25); expect(w.hostages[0].st).toBe('safe');
  });
  it('are put back by a gunman who catches them', () => { const w = put(only('flats', 3), 30, -6.5); w.hostages[2].st = 'free'; w.hostages[2].y = F[3]; w.hostages[2].x = 11; Object.assign(w.guards[3], { x: 7.6, f: 1, waitT: 5 }); const s = run(w, 6); expect(s).toContain('Hey! Sit down!'); expect(w.hostages[2].st).toBe('held'); });
  it('the building is finished once nobody is standing and everyone is free', () => { const w = put(only('flats', 6), 12.9, F[4]); w.hostages.forEach((q) => (q.st = 'safe')); Object.assign(w.guards[6], { x: 13.8, f: 1, waitT: 9 }); step(w, { ...N, use: ['guard', 6] }); run(w, 3); expect(w.cleared).toBeGreaterThan(0); expect(w.over).toBe(0); // it waits for you
    expect(targets(w).some((t) => t.label === 'Finish off')).toBe(true); step(w, { ...N, use: ['finish', 6] }); for (let i = 0; i < 4; i++) { run(w, 0.3); step(w, { ...N, hit: true }); } expect(w.guards[6].st).toBe('dead'); step(w, { ...N, use: ['exit', -1] }); expect(w.over).toBe(2); });
  it('nobody left standing is enough: hostages still tied up count as saved', () => { const w = put(only('bank', 5), 16.2, F[0] + H); Object.assign(w.guards[5], { x: 17, f: 1, waitT: 9 }); step(w, { ...N, use: ['guard', 5] }); run(w, 1); expect(w.cleared).toBeGreaterThan(0); expect(w.hostages.every((q) => q.st === 'held')).toBe(true); step(w, { ...N, use: ['exit', -1] }); expect(w.over).toBe(2); const t = tally(w, 0, 0, 0); expect([t.saved, t.held, t.lost]).toEqual([3, 0, 0]); });
  it('you can leave at any time', () => { const w = put(only('bank', 0), -14.5, -5.5); expect(targets(w)[0].label).toBe('Leave'); step(w, { ...N, use: ['exit', 0] }); expect(w.over).toBe(3); });
});

describe('the hostage-taker', () => {
  const siege = () => { const w = put(only('bank', 1), 9, 0); Object.assign(w.guards[1], { f: -1, waitT: 99, x: 14 }); return w; };
  it('gives you a long, visible warning, then does it', () => { const w = siege(); let began = 0, died = 0; for (let i = 0; i < 1200 && !died; i++) { step(w, N); if (!began && w.guards[1].st === 'threat') began = i; if (w.hostages.some((q) => q.st === 'dead')) died = i; } expect(began).toBeGreaterThan(0); expect((died - began) / 60).toBeGreaterThan(3); expect((died - began) / 60).toBeLessThan(6); expect(w.hero.wounds).toBe(0); });
  it('keeps his eyes on you while he goes to the hostage, whichever side they are on', () => { const w = siege(); w.guards[1].x = 11; w.hostages[0].st = 'safe'; let t = 0, faced = true; for (; t < 900 && w.hostages[1].st !== 'dead'; t++) { step(w, N); const g = w.guards[1]; if (g.st === 'threat' && g.f !== -1) faced = false; if (t > 90) expect(g.st).toBe('threat'); } expect(faced).toBe(true); expect(t / 60).toBeLessThan(8); });
  it('stops counting while he cannot see or hear you', () => { const w = siege(); while (w.guards[1].st !== 'threat') step(w, N); run(w, 2.5); put(w, -10, -5.5); run(w, 2); expect(w.guards[1].t).toBeGreaterThan(0.5); expect(w.guards[1].st).toBe('threat'); });
  it('calms down if you get out of sight and stay quiet', () => { const w = siege(); run(w, 2.5); expect(w.guards[1].st).toBe('threat'); put(w, -10, -5.5); run(w, 12); expect(w.guards[1].st).toBe('calm'); expect(w.hostages.every((q) => q.st === 'held')).toBe(true); });
  it('can be dropped on through the skylight', () => {
    const w = put(only('bank', 1), 4, F[2]); Object.assign(w.guards[1], { waitT: 99 }); let v: [number, number] | null = null; for (let x = 3; x < 7.6 && !v; x += 0.5) for (let a = (put(w, x, F[2]), 5); a < 175 && !v; a += 3) for (let p = 0.2; p <= 1; p += 0.1) { const q = leapVel(w, Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180), p), f = forecast(w, q); if (f.end === 'pin') { v = q; break; } }
    expect(v).not.toBeNull(); step(w, { ...N, leap: v! }); run(w, 1.5); expect(w.hero.st).toBe('pin'); step(w, { ...N, hit: true }); expect(down(w.guards[1])).toBe(true); expect(w.hostages.every((q) => q.st === 'held')).toBe(true);
  });
});

describe('the others', () => {
  it('a lookout radios everyone, unless you reach him first', () => { const w = put(newWorld(LEVELS.bank()), 18.5, F[2]); Object.assign(w.guards[4], { x: 14, f: 1, waitT: 99 }); let s: string[] = []; s = run(w, 1.2); expect(s).not.toContain('radio'); w.hero.wounds = -9; s = run(w, 2.5); expect(s).toContain('radio'); expect(w.guards.filter((g) => g.st === 'search' || g.st === 'fight' || g.st === 'threat').length).toBeGreaterThan(3); });
  it('shooting the man you are holding does not break anything', () => { const w = put(only('mercer', 2, 3), 6, F[1]); Object.assign(w.guards[3], { x: 6.5, y: F[1], st: 'held', f: 1 }); Object.assign(w.hero, { st: 'choke', g: 3 }); Object.assign(w.guards[2], { x: 10, f: -1, st: 'fight', aimT: 0.65, adx: -0.99, ady: 0.12 }); run(w, 0.3); expect(w.guards[3].st).toBe('dead'); expect(w.hero.st).not.toBe('choke'); });
  it('a thug has to reach you to hurt you', () => { const w = put(only('flats', 1), 5.8, F[1]); Object.assign(w.guards[1], { x: 1.6, f: 1, waitT: 9 }); run(w, 1); expect(w.stats.shots).toBe(0); expect(w.hero.wounds).toBe(0); run(w, 2); expect(w.hero.wounds).toBeGreaterThan(0); expect(w.stats.shots).toBe(0); });
  it('a shotgun up close kills outright, and does not reach across a hall', () => { const w = put(only('flats', 0), 16.8, 0); Object.assign(w.guards[0], { x: 14.6, f: 1, waitT: 99 }); run(w, 3); expect(w.over).toBe(1); expect(w.stats.shots).toBe(1); });
  it('they notice broken windows and close doors you left open', () => {
    const w = put(only('mercer', 3), -10, -8.3); w.panes[3].st = 2; Object.assign(w.guards[3], { x: 5, f: -1, goal: 0, waitT: 0 }); expect(run(w, 4)).toContain('Who broke that?');
    const v = put(only('mercer', 2), -10, -8.3), i = v.lv.doors.findIndex((d) => d.x > 16 && d.x < 17 && d.y === F[1]); v.doors[i].open = true; Object.assign(v.guards[2], { x: 13, f: 1, goal: 1, waitT: 0 }); expect(run(v, 8)).toContain('I shut that.'); expect(v.doors[i].open).toBe(false);
  });
  it('sliding down the lift shaft is silent; falling down it is not', () => {
    const fall = only('bank'), slide = only('bank'); for (const w of [fall, slide]) { w.over = 2; put(w, 29, F[2] + 2.2); w.hero.st = 'air'; w.hero.peak = w.hero.y; } run(fall, 2); expect(fall.stats.noise).toBeGreaterThanOrEqual(10); expect(fall.hero.y).toBeCloseTo(H);
    put(slide, 27.6 + 0.29, F[2] + 1.6); Object.assign(slide.hero, { st: 'cling', side: -1, f: -1, h: 1.4 }); run(slide, 5, { mx: 0, my: 1 }); expect(slide.hero.y).toBeCloseTo(H); expect(slide.stats.noise).toBe(0);
  });
});

describe('ledges', () => {
  const edge = (y: number, x: number, st: 'ko' | 'pinned' | 'stun') => { const w = put(only('mercer', 3), -10, -8.3); Object.assign(w.guards[3], { x, y, top: y, st, t: 1 }); if (st === 'pinned') { put(w, x, y); Object.assign(w.hero, { st: 'pin', g: 3, h: 0.8 }); } return w; };
  it('a man with his middle over the edge goes over, and it takes two storeys to kill', () => {
    for (const st of ['ko', 'pinned', 'stun'] as const) { const w = edge(F[2], 29.15, st); run(w, 1.6); expect(w.guards[3].st, st).toBe('dead'); expect(w.guards[3].y, st).toBeCloseTo(0); }
    const w = edge(F[2], 13.1, 'ko'); run(w, 1.5); expect(w.guards[3].st).toBe('ko'); expect(w.guards[3].y).toBeCloseTo(F[1]); // the hole in the gallery floor
  });
  it('a man with his middle on the ledge stays there, alive', () => { for (const st of ['ko', 'pinned'] as const) { const w = edge(F[2], 28.85, st); run(w, 1); expect(w.guards[3].st).toBe(st); expect(w.guards[3].y).toBeCloseTo(F[2]); } });
  it('a short drop, or being knocked down on the stairs, does not kill', () => {
    const w = edge(-1.3, 34.1, 'ko'); run(w, 1); expect(w.guards[3].y).toBeCloseTo(0); expect(w.guards[3].st).toBe('ko');
    const v = put(only('mercer', 2), 6.4, F[1]); Object.assign(v.guards[2], { x: 6.8, y: -3.2, stair: 0, sdir: 1, t: 0.94 }); v.hero.vx = 6; v.hero.vy = -1; v.hero.st = 'air'; run(v, 1.2); expect(v.guards[2].st).not.toBe('dead');
  });
});

describe('leaving', () => {
  const off = (lv: Level, x: number, y: number, dir: number, o: Partial<World> = {}) => { const w = put(newWorld(lv), x, y); w.guards.forEach((g) => (g.waitT = 999)); Object.assign(w, o); let n = 0; while (!w.over && n++ < 60 * 8) step(w, { mx: dir, my: 0 }); return w; };
  it('keep walking and you\u2019re gone, from every way out', () => { for (const lv of [...Object.keys(LEVELS).map((k) => LEVELS[k]()), ...['bank-7k3f-1', 'house-aa1-1', 'tower-7k3f-3', 'depot-1q-3', 'flats-ab12-3', 'club-417m-4'].map((c) => generate(c))]) for (const e of lv.exits) { const d = e.x < (lv.building.x0 + lv.building.x1) / 2 ? -1 : 1, w = off(lv, e.x, e.y, d); expect([lv.id, e.x, w.over, w.hero.st]).toEqual([lv.id, e.x, 3, 'ground']); expect(off(lv, e.x, e.y, d, { done: 1 }).over).toBe(2); const x = w.hero.x; for (let i = 0; i < 100; i++) step(w, { mx: 0, my: 0 }); expect((w.hero.x - x) * d, `${lv.id} ${e.x} out of the picture`).toBeGreaterThan(11.5); } });
  it('at the edge you\u2019re gone, at the way out you\u2019re not, and not while you\u2019ve promised', () => { const lv = LEVELS.bank(), w = off(lv, lv.exits[0].x, lv.exits[0].y, lv.exits[0].x < 10 ? -1 : 1, { titles: ['home'] }); expect(w.over).toBe(0); const v = put(newWorld(lv), lv.bounds.x0 + 0.5, lv.exits[0].y); step(v, N); expect(v.over).toBe(3); const u = put(newWorld(lv), lv.exits[0].x, lv.exits[0].y); u.guards.forEach((g) => (g.waitT = 999)); run(u, 2); expect(u.over).toBe(0); });
});
