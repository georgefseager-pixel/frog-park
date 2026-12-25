import { describe, expect, it } from 'vitest';
import { Beat } from '../src/beat';
const run = (b: Beat, s: number) => { let g = 0; for (let t = 0; t < s - 1e-9; t += 1 / 60) g += b.take(1 / 60); return g; };
describe('the beat when something lands', () => {
  it('runs at full speed when nothing has', () => { expect(run(new Beat(), 1)).toBeCloseTo(1, 5); });
  it('all but stops, then climbs back, and never runs backwards or faster than life', () => { const b = new Beat(); b.hit(0.1, 0.3, 0.2); expect(b.held).toBe(true); let last = 0; for (let i = 0; i < 30; i++) { const g = b.take(1 / 60) * 60; expect(g).toBeGreaterThan(0); expect(g).toBeLessThanOrEqual(1 + 1e-9); if (i > 6) expect(g).toBeGreaterThanOrEqual(last - 1e-9); last = g; } expect(b.held).toBe(false); expect(last).toBeCloseTo(1, 5); });
  it('a big one isn\u2019t cut short by a small one straight after', () => { const one = new Beat(), two = new Beat(); one.hit(0.2, 0.2, 0.4); two.hit(0.2, 0.2, 0.4); two.take(1 / 60); one.take(1 / 60); two.hit(0.03, 0.6, 0.05); expect(run(two, 1)).toBeCloseTo(run(one, 1), 5); });
  it('gets the picture to the end of the tick while it waits, a bit at a time, and no further', () => { const b = new Beat(), DT = 1 / 60; expect(b.reach(0.1 * DT, DT, DT)).toBe(0); b.hit(0.14); let at = 0.1 * DT, n = 0; for (; b.held; n++) { const m = b.reach(at, DT, DT); expect(m).toBeGreaterThanOrEqual(0); expect(m).toBeLessThanOrEqual(DT * 0.2 + 1e-9); at += m; b.take(DT); } expect(n).toBeGreaterThan(5); expect(at).toBeCloseTo(DT * 0.95, 9); });
  it('forgets it all when told to', () => { const b = new Beat(); b.hit(1, 0.1, 1); b.clear(); expect(b.held).toBe(false); expect(b.take(0.5)).toBeCloseTo(0.5, 9); });
});
