import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/sim/level';
import { bridge, mood, rearOf, ROUND, SHIFT } from '../src/sim/road';
import { cloneWorld, DT, forecast, leapVel, newWorld, step, type World } from '../src/sim/sim';
const SHOW = false;
const N = { mx: 0, my: 0 }, R = LEVELS.road().out!.road!, go = () => { const w = newWorld(LEVELS.road()); step(w, { mx: 0.01, my: 0 }); return w; };
const run = (w: World, s: number, c = N) => { for (let i = 0; i < s / DT; i++) step(w, c); return w; };
/** The best jump forward from here, if there is one worth making now. */
function best(w: World, dir: number): [number, number] | null {
  let top: { v: [number, number]; s: number } | null = null; const from = w.place!.ride;
  for (let a = 0.2; a < 1.5; a += 0.16) for (const p of [0.6, 0.8, 1]) { const v = leapVel(w, Math.cos(a) * dir, -Math.sin(a), p), c = cloneWorld(w); step(c, { ...N, leap: v }); for (let i = 0; i < 150 && !c.place!.off && ['air', 'mantle'].includes(c.hero.st); i++) step(c, N); step(c, N); const n = c.place!.ride; const on = (c.hero.x - rearOf(R.cars[Math.max(0, n)], c.place!.t) - w.hero.x + rearOf(R.cars[Math.max(0, from)], w.place!.t)) * dir; if (c.place!.off || n < 0 || (n - from) * dir < 0 || (n === from && on < 2.5)) continue; const s = (n - from) * dir * 3 - Math.abs(c.hero.vx) * 0.1; if (!top || s > top.s) top = { v, s }; }
  return top?.v ?? null;
}
describe('the motorway', () => {
  it('nobody runs into anybody, every gap closes and opens, and none is ever hopeless for long', () => {
    for (let i = 1; i < R.cars.length; i++) { let lo = 99, hi = 0, shut = 0, long = 0; for (let t = 0; t < ROUND * 2; t += 0.05) { const a = R.cars[i - 1], g = rearOf(R.cars[i], t) - rearOf(a, t) - a.L; lo = Math.min(lo, g); hi = Math.max(hi, g); shut = g > 6 ? shut + 0.05 : 0; long = Math.max(long, shut); } expect(lo, `${i} ${lo} to ${hi}`).toBeGreaterThan(0.9); expect(hi, `${i} ${lo} to ${hi}`).toBeGreaterThan(4.5); expect(hi, `${i}`).toBeLessThan(8); expect(long, `${i}`).toBeLessThan(14); }
  });
  it('the pattern joins up, moves smoothly, and you see it coming', () => { for (const c of R.cars) { for (let t = 0; t < ROUND * 2; t += DT) expect(Math.abs(rearOf(c, t + DT) - rearOf(c, t)) / DT).toBeLessThan(3); for (const [s] of c.goes) { expect(mood(c, s - 0.4)).not.toBe(0); expect(Math.abs(rearOf(c, s + SHIFT) - rearOf(c, s))).toBeGreaterThan(0.8); } } });
  it('you go where it goes: standing on it, and hanging off it', () => {
    const w = go(), c = R.cars[1]; Object.assign(w.hero, { x: rearOf(c, w.place!.t) + 1.6, y: -1.5, st: 'ground', peak: -1.5 }); run(w, 0.1); const off = w.hero.x - rearOf(c, w.place!.t); run(w, 40); expect(w.hero.x - rearOf(c, w.place!.t)).toBeCloseTo(off, 1); expect(w.place!.off2).toBe(0);
    const v = go(), l = R.cars[3]; Object.assign(v.hero, { x: rearOf(l, v.place!.t) - 0.29, y: -1.6, st: 'cling', side: 1, h: 1.4, peak: -1.6 }); run(v, 30); expect(v.hero.st).toBe('cling'); expect(v.hero.x + 0.29).toBeCloseTo(rearOf(l, v.place!.t), 1);
  });
  it('the road spits you out at the back, unhurt', () => { const w = go(); Object.assign(w.hero, { x: 35.5, y: -3, st: 'air' }); run(w, 5); expect(w.place!.off2).toBe(1); expect(w.place!.there).toBe(false); expect(w.hero.st).toBe('ground'); expect(w.place!.ride).toBe(0); expect(w.hero.wounds).toBe(0); });
  it('the aim knows where everything will be', () => { for (const t of [4, 9.5, 14.5, 24.5, 35.8]) { const w = go(); w.place!.t = t; Object.assign(w.hero, { x: rearOf(R.cars[1], t) + 2, y: -1.5, st: 'ground', peak: -1.5 }); run(w, 0.1); const v = leapVel(w, 1, -1, 0.85), f = forecast(w, v), r = cloneWorld(w); step(r, { ...N, leap: v }); for (let i = 0; i < 150 && (r.hero.st === 'air' || (r.hero.st === 'ground' && r.hero.leapt && Math.abs(r.hero.vx) > 0.5)) && !r.place!.off; i++) step(r, N); expect(r.hero.x, `${t}`).toBeCloseTo(f.end === 'mantle' ? r.hero.x : f.x, 0); expect(r.place!.off).toBe(f.end === 'dead'); } });
  it('a low bridge clears the top of the lorry and nothing below it', () => { const hit = (n: number, y: number, dx: number) => { const w = go(); w.place!.t = R.bridges[0] - 1; Object.assign(w.hero, { x: rearOf(R.cars[n], w.place!.t) + dx, y, st: 'ground', peak: y }); expect(bridge(w.lv, w.place!.t)).not.toBeNull(); run(w, 6); return w.place!.off2; }; expect(hit(3, -4, 4)).toBe(1); expect(hit(2, -3.55, 4)).toBe(0); expect(hit(4, -2.7, 2)).toBe(0); expect(hit(3, -3, 10)).toBe(0); });
  it('it can be done, there and back, from any moment', () => { const took: number[] = [];
    for (let k = 0; k < 6; k++) { const w = go(); w.place!.t = k * 8; let legs = 0, dir = 1; const t0 = w.place!.t; for (let i = 0; i < 60 * 150 && legs < 2; i++) {
      const h = w.hero, was = w.place!.there; if (h.st === 'ground' && !w.place!.sw && i % 6 === 0) { const v = best(w, dir); if (v) step(w, { ...N, leap: v }); else { const c = R.cars[Math.max(0, w.place!.ride)], e = rearOf(c, w.place!.t), edge = dir > 0 ? e + c.L - 0.4 - h.x : h.x - e - 0.4; step(w, { mx: edge > 1.6 ? dir : edge > 0.5 ? dir * 0.4 : 0, my: 0 }); } } else step(w, h.st === 'cling' ? { mx: 0, my: -1 } : h.st === 'ground' ? { mx: w.hero.vx ? dir * 0.4 : 0, my: 0 } : N);
      if (w.place!.there && !was) { legs = 1; dir = -1; } else if (was && !w.place!.there) { legs = w.place!.sw ? 0 : 2; dir = 1; } } expect(legs, `from ${k * 8}: ${w.place!.ride} ${w.hero.st} ${w.place!.off2} at ${(w.hero.x - rearOf(R.cars[Math.max(0, w.place!.ride)], w.place!.t)).toFixed(1)}, ${w.hero.y}`).toBe(2); took.push(w.place!.t - t0); }
    if (SHOW) console.warn(took.map((q) => q.toFixed(0)).join()); expect(Math.max(...took), took.map((q) => q.toFixed(0)).join()).toBeLessThan(120); });
});
