import { describe, expect, it } from 'vitest';
import { LEVELS, twist } from '../src/sim/level';
import { generate, newCode, plain } from '../src/sim/gen';
import { arc, brink, clear, down, newWorld, sees, step, type Cmd, type World } from '../src/sim/sim';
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
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, n: Record<string, number> = {}; for (const k of ['bank', 'flats', 'tower', 'house', 'site', 'docks', 'fair', 'zoo', 'train', 'blimp', 'prison'] as const) for (let i = 0; i < 10; i++) { const l = plain(newCode(k, 1 + (i % 5), rnd)), c = l.guards.filter((g) => g.kind === 'snipe').length; n[k] = (n[k] ?? 0) + c; if (l.danger! < 2) expect(c).toBe(0); if (!c) continue; expect(l.call, l.id).toMatch(/[Ss]niper|hostage|Police|Shotgun/); const w = newWorld(l); run(w, 26); expect([l.id, w.stats.spotted]).toEqual([l.id, 0]); }
    console.log(JSON.stringify(n)); expect(n.train).toBe(0); expect(n.bank + n.flats + n.tower + n.house).toBeGreaterThan(3);
  }, 60000);
  it('come when you\u2019re promised one, somewhere you can get to', () => { for (const k of ['bank-7k3f-2', 'tower-ab12-1', 'depot-3f3f-3', 'site-ab12-3', 'docks-7k3f-2', 'fair-7k3f-2', 'zoo-7k3f-2', 'train-7k3f-2', 'club-9k3f-0']) { const a = plain(k), l = twist(a, ['snipe']); expect([k, l.guards.filter((g) => g.kind === 'snipe').length]).not.toEqual([k, 0]); expect([k, stranded(l)]).toEqual([k, []]); const w = newWorld(l); run(w, 14); expect([k, w.stats.spotted]).toEqual([k, 0]); } }, 60000);
  it('give up like anyone else', () => { const w = post(-6.5); w.guards[0].hp = 0; w.guards[0].st = 'ko'; run(w, 1); expect(down(w.guards[0])).toBe(true); });
  it('never point it at their own feet: looking about, hearing things or having lost you', () => {
    const codes = ['bank-7k3f-2', 'tower-ab12-1', 'depot-3f3f-3', 'site-ab12-3', 'docks-7k3f-2', 'fair-7k3f-2', 'train-7k3f-2', 'flats-9k3f-4', 'house-5k3f-4', 'museum-5k3f-3', 'hospital-5k3f-3', 'club-9k3f-0'], bad: string[] = []; let seen = 0;
    // how far off the first thing he's pointing at is, if it's what he's standing on
    const floor = (w: World) => w.guards.filter((g) => g.kind === 'snipe' && ['calm', 'curious', 'search', 'fight'].includes(g.st) && !g.moving && g.scan > 0.35).filter((g) => { const x = g.x + (g.f * 1.45) / Math.tan(g.scan); return !clear(w, g.x, g.y - 1.45, x, g.y + 0.05) && Math.abs(x - g.x) < 3 && clear(w, g.x, g.y - 1.45, g.x + (x - g.x) * 0.93, g.y - 0.1); });
    for (const k of codes) for (const how of ['calm', 'noise', 'lost', 'under']) {
      const w = newWorld({ ...twist(generate(k), ['snipe']), rota: undefined, meets: undefined }), l = w.guards.filter((g) => g.kind === 'snipe'); w.guards = w.guards.filter((g) => g.kind === 'snipe'); w.guards.forEach((g, i) => (g.id = i)); w.hero.hid = 99; seen += l.length; run(w, 0.2);
      for (const g of l) { if (how === 'noise') Object.assign(g, { st: 'curious', t: 0, tx: g.x, ty: g.y }); if (how === 'lost') Object.assign(g, { st: 'search', t: 0, tx: g.x + 0.2, ty: g.y }); if (how === 'under') Object.assign(g, { st: 'search', t: 0, tx: g.x - 0.4, ty: g.y + 6 }); }
      let on = 0, n = 0; for (let i = 0; i < 60 * (how === 'calm' ? 14 : 5); i++) { step(w, N); w.hero.hid = 99; n++; on += floor(w).length ? 1 : 0; } if (on / n > 0.04) bad.push(`${k} ${how} ${(on / n).toFixed(2)}`);
    }
    expect(seen).toBeGreaterThan(40); expect(bad).toEqual([]);
  }, 60000);
  it('still cover the street from the edge, and not where you start', () => { const w = post(-9), g = w.guards[0]; expect(brink(w, g, -1)).toBeGreaterThan(0.9); g.x = 6; expect(brink(w, g, -1)).toBeLessThan(0.4); g.x = 0.6; const [lo, hi] = arc(w, g); expect(hi).toBeGreaterThan(lo + 0.1); });
});
