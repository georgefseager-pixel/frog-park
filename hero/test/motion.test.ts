import { describe, expect, it } from 'vitest';
import { body, cadence, climbPose, drive, foot, getUp, grip, leapPose, mantlePose, pace, poundPose, skidPose, strikePose, tumble, walkPose } from '../src/view/motion';
import { KEYS, pose, type Pose } from '../src/view/figure';
const DT = 1 / 60, gap = (a: Pose, b: Pose) => Math.max(...KEYS.map((k) => Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1])));
describe('how he moves', () => {
  it('a foot on the ground stays where it was put, at any speed', () => {
    for (const v of [0.8, 1.3, 2, 3, 4.4, 6]) { let ph = 0, x = 0, held: number | null = null, slid = 0, down = 0; for (let i = 0; i < 400; i++) { const f = foot(ph / (Math.PI * 2), pace(v)); if (f.down) { down++; const at = x + f.x; if (held !== null) slid = Math.max(slid, Math.abs(at - held)); held = at; } else held = null; x += v * DT; ph += v * DT * cadence(v); } expect(slid, `${v}`).toBeLessThan(0.002); expect(down).toBeGreaterThan(100); }
  });
  it('and one of them is always down when he walks, but not when he runs', () => { const air = (v: number) => { let n = 0; for (let u = 0; u < 1; u += 0.01) if (!foot(u, pace(v)).down && !foot(u + 0.5, pace(v)).down) n++; return n; }; expect(air(1.3)).toBe(0); expect(air(6)).toBeGreaterThan(20); });
  it('nothing in a stride jumps', () => { for (const v of [1.3, 3, 6]) { let was = walkPose(0, pace(v)); for (let ph = 0.02; ph < 13; ph += 0.02) { const p = walkPose(ph, pace(v)); expect(gap(p, was)).toBeLessThan(0.03); was = p; } } });
  it('one move flows into the next: no snapping, no lagging', () => {
    const p = pose(), b = body(p); let ph = 0, was = structuredClone(p), worst = 0; const go = (to: () => Pose, n: number, key: string) => { for (let i = 0; i < n; i++) { ph += 6 * DT * cadence(6); drive(b, p, to(), DT, key); worst = Math.max(worst, gap(p, was)); was = structuredClone(p); expect(KEYS.every((k) => p[k].every(Number.isFinite))).toBe(true); } };
    go(() => pose(), 20, 'stand'); go(() => walkPose(ph, 1), 60, 'walk'); expect(gap(p, walkPose(ph, 1))).toBeLessThan(0.01); go(() => leapPose(9, -8), 20, 'air'); go(() => skidPose(5), 10, 'skid'); go(() => pose(), 40, 'stand'); expect(gap(p, pose())).toBeLessThan(0.02); expect(worst).toBeLessThan(0.4);
  });
  it('he turns the short way, and lands on his feet', () => { const p = pose({ rot: 3 }), b = body(p); for (let i = 0; i < 60; i++) { drive(b, p, pose({ rot: -3 }), DT, 'a'); expect(Math.abs(p.rot)).toBeGreaterThan(2.8); } expect(Math.cos(tumble(1, 2, 1.4).rot)).toBeCloseTo(1, 5); expect(gap(tumble(1, 2), getUp(0))).toBeLessThan(0.001); });
  it('nor within a move', () => {
    const runs: [string, (t: number) => Pose, number][] = [['up', getUp, 1], ['over', (t) => mantlePose(t / 0.24), 0.24], ['pipe', (t) => climbPose(-t * 3), 2], ['pound', (t) => poundPose(t, 1, 0), 0.5], ...[0, 1, 2].map((n): [string, (t: number) => Pose, number] => ['hit' + n, (t) => strikePose(t, n, false), 0.4]), ['leap', (t) => leapPose(7, -10 + t * 22), 1]];
    for (const [n, f, L] of runs) { let was = f(0); for (let t = DT / 4; t < L; t += DT / 4) { const p = f(t); expect(gap(p, was), n).toBeLessThan(0.09); was = p; } }
  });
  it('a hand that has hold of the pipe keeps hold', () => { let was = grip(0)[0], y = 0; for (let u = 0.01; u < 0.6; u += 0.01) { const a = grip(u)[0]; expect((a - was) / 0.01).toBeCloseTo(-2 / 0.62, 3); was = a; } for (let i = 0; i < 20; i++) { const a = climbPose(y), b = climbPose(y - 0.02); y -= 0.02; const held = ([['hr', a, b], ['hl', a, b]] as const).some(([k]) => Math.abs((b[k][1] + 0.02) - a[k][1]) < 0.006); expect(held).toBe(true); } });
});
