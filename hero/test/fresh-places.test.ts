import { describe, expect, it } from 'vitest';
import { alike, generate, newCode, newPlace, sight } from '../src/sim/gen';
import { newRun, scout } from '../src/sim/run';
const dice = (k: number) => () => (k = (k * 16807) % 2147483647) / 2147483647;
describe('somewhere you haven\u2019t been', () => {
  it('nothing in common with the last few, or next to nothing', () => {
    for (const s of ['club', 'museum', 'train', 'docks', 'fair', 'site', 'road', 'theatre', 'zoo', 'blimp', 'prison'] as const) { const rnd = dice(s.length * 971 + 13), go = (pick: (seen: string[]) => string) => { const seen: string[] = []; let sum = 0; for (let i = 0; i < 10; i++) { const c = pick(seen), p = generate(c).plan!; if (seen.length) sum += Math.max(...seen.slice(-4).map((q) => alike(p, q.slice(s.length + 1)))); seen.push(sight(c)); } return sum / 9; }, a = go((seen) => newPlace(s, 2, rnd, seen)), b = go(() => newCode(s, 2, rnd)); expect(a, s).toBeLessThan(0.45); expect(a, s).toBeLessThanOrEqual(Math.max(b + 0.02, 0.25)); }
  }, 40000);
  it('the calls you\u2019re offered take it into account', () => { const r = newRun(), seen: string[] = []; const c = scout(r, dice(5), seen); expect(c.length).toBe(2); expect(c.map((q) => generate(q).plan).every(Boolean)).toBe(true); });
});
