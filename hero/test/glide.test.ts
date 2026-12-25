import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/sim/level';
import { forecast, leapVel, newWorld, step, type Cmd } from '../src/sim/sim';
const N: Cmd = { mx: 0, my: 0 };
const lv = LEVELS.mercer(), up = (kit: ('glide')[] = ['glide']) => { const w = newWorld(LEVELS.mercer(), kit); w.guards.forEach((g) => Object.assign(g, { st: 'away', x: 900, y: 900 })); for (let i = 0; i < 20; i++) step(w, N); if (kit.length) step(w, { ...N, power: 0 } as Cmd); w.hero.tool = kit[0] ?? null; return w; };
describe('gliding', () => {
  const low = lv.panes.filter((p) => !p.flat && p.x0 < 1 && p.y0 > lv.start.y).sort((a, b) => b.y1 - a.y1);
  it('goes straight down off a ledge to a lower window, as the line shows', () => {
    expect(low.length).toBeGreaterThan(0); const p = low[0], w = up(), h = w.hero, x = p.x0, y = (p.y0 + p.y1) / 2 + 0.5; expect(y).toBeGreaterThan(h.y + 1);
    const edge = Math.max(...lv.solids.filter((s) => Math.abs(s.y0 - h.y) < 0.1 && s.x0 < h.x && s.x1 > h.x).map((s) => s.x1)); h.x = h.px = edge - 0.3;
    const v = leapVel(w, x - edge - 0.25, y - h.y, 1), f = forecast(w, v); step(w, { ...N, leap: v }); const path: [number, number][] = []; let glass = 0;
    for (let i = 0; i < 90; i++) { step(w, N); if (h.st === 'air' && h.x > edge + 0.4 && h.x < -0.5) path.push([h.x, h.y]); if (w.ev.some((e) => e.k === 'glass')) { glass++; break; } } expect(glass).toBe(1); expect(path.length).toBeGreaterThan(10);
    const s = (path[path.length - 1][1] - path[0][1]) / (path[path.length - 1][0] - path[0][0]); expect(s).toBeGreaterThan(0.2); for (const [a, b] of path) expect(Math.abs(path[0][1] + s * (a - path[0][0]) - b)).toBeLessThan(0.02); expect(f.x).toBeGreaterThan(x);
  });
  it('level is level, up is an arc, and without it you still hop', () => {
    const run = (dy: number) => { const w = up(), y = w.hero.y; step(w, { ...N, leap: leapVel(w, -1, dy, 1) }); const l: number[] = []; for (let i = 0; i < 30; i++) { step(w, N); l.push(y - w.hero.y); } return l; };
    expect(Math.max(...run(0).slice(0, 20).map(Math.abs))).toBeLessThan(0.05); const a = run(-0.7); expect(a[10]).toBeGreaterThan(0.3); expect(a[29] - a[28]).toBeLessThan(a[1] - a[0]); expect(leapVel(up([]), 1, 0.5, 1)[1]).toBe(-1.5);
  });
});
