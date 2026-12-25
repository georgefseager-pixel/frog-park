import { describe, expect, it } from 'vitest';
import { LEVELS, twist } from '../src/sim/level';
import { generate, newCode } from '../src/sim/gen';
import { down, newWorld, sees, step, type Cmd, type World } from '../src/sim/sim';
import { stranded } from '../src/sim/ways';
const N: Cmd = { mx: 0, my: 0 }, run = (w: World, s: number, how: (w: World) => Partial<Cmd> = () => ({})) => { for (let i = 0; i < s * 60 && !w.over; i++) step(w, { ...N, ...how(w) }); return w; };
/** A flat roof with a man on the left edge of it, and you out in the street. */
const post = (x = -9, o: object = {}) => { const w = newWorld(LEVELS.mercer()); w.guards.forEach((g, i) => { if (i) Object.assign(g, { st: 'away', x: 900, y: 900 }); else Object.assign(g, { kind: 'snipe', look: 'snipe', x: 0.6, px: 0.6, y: -13.6, py: -13.6, top: -13.6, homeY: -13.6, a: 0.6, b: 6, wait: 6.5, waitT: 6.5, goal: 1, f: -1, st: 'calm', ...o }); }); Object.assign(w.hero, x < 0 ? { x, px: x, y: -8.3, py: -8.3 } : { x, px: x, y: 0, py: 0 }); return w; };
describe('snipers', () => {
  it('find you with the beam, take their time, and only need the one', () => { const w = post(-6.5); let at = 0; for (let i = 0; i < 60 * 15 && !w.over; i++) { step(w, N); if (!at && w.guards[0].st === 'fight') at = w.tick; } expect(at).toBeGreaterThan(0); expect(w.over).toBe(1); expect((w.tick - at) / 60).toBeGreaterThan(1.2); expect((w.tick - at) / 60).toBeLessThan(2.5); });
  it('can\u2019t see you anywhere else', () => { const w = post(-6.5), g = w.guards[0]; let on = 0, n = 0; for (let i = 0; i < 60 * 6; i++) { step(w, { ...N }); w.hero.x = w.hero.px = -6.5; g.aware = 0; if (g.st !== 'calm') { g.st = 'calm'; } n++; if (sees(w, g)) on++; } expect(on).toBeGreaterThan(5); expect(on / n).toBeLessThan(0.75); const q = post(12); run(q, 14); expect(q.stats.spotted).toBe(0); });
  it('stay where they are', () => { const w = post(-6.5), g = w.guards[0]; run(w, 3); g.st = 'fight'; g.lx = -4; g.ly = 0; w.hero.x = w.hero.px = 14; run(w, 12); expect(g.y).toBeCloseTo(-13.6, 1); expect(g.x).toBeLessThan(6.6); expect(['calm', 'search']).toContain(g.st); });
  it('are no good up close', () => { const w = post(-6.5, { x: 4, px: 4 }), g = w.guards[0]; Object.assign(w.hero, { x: 2.5, px: 2.5, y: -13.6, py: -13.6 }); g.st = 'fight'; g.f = -1; const x = g.x; run(w, 3, (q) => ({ mx: Math.abs(q.hero.x - g.x) > 1.6 ? Math.sign(g.x - q.hero.x) : 0 })); expect(w.hero.wounds).toBe(0); expect(g.x).toBeGreaterThan(x + 1); expect(w.stats.shots).toBe(0); });
  it('turn up late in the week, on roofs, and never have you at the start', () => {
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, n: Record<string, number> = {}; for (const k of ['bank', 'flats', 'tower', 'house', 'site', 'docks', 'fair', 'train'] as const) for (let i = 0; i < 10; i++) { const l = generate(newCode(k, 1 + (i % 5), rnd)), c = l.guards.filter((g) => g.kind === 'snipe').length; n[k] = (n[k] ?? 0) + c; if (l.danger! < 2) expect(c).toBe(0); if (!c) continue; expect(l.call, l.id).toMatch(/[Ss]niper|hostage|Police|Shotgun/); const w = newWorld(l); run(w, 26); expect([l.id, w.stats.spotted]).toEqual([l.id, 0]); }
    console.log(JSON.stringify(n)); expect(n.train).toBe(0); expect(n.bank + n.flats + n.tower + n.house).toBeGreaterThan(3);
  }, 60000);
  it('come when you\u2019re promised one, somewhere you can get to', () => { for (const k of ['bank-7k3f-2', 'tower-ab12-1', 'depot-3f3f-3', 'site-ab12-3', 'docks-7k3f-2', 'fair-7k3f-2', 'train-7k3f-2', 'club-9k3f-0']) { const a = generate(k), l = twist(a, ['snipe']); expect([k, l.guards.filter((g) => g.kind === 'snipe').length]).not.toEqual([k, 0]); expect([k, stranded(l)]).toEqual([k, []]); const w = newWorld(l); run(w, 14); expect([k, w.stats.spotted]).toEqual([k, 0]); } }, 60000);
  it('give up like anyone else', () => { const w = post(-6.5); w.guards[0].hp = 0; w.guards[0].st = 'ko'; run(w, 1); expect(down(w.guards[0])).toBe(true); });
});
