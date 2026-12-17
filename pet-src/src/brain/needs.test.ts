import { describe, expect, it } from 'vitest';
import { TUNING } from '../config/constants';
import { decayWhileAway, decayWhileOpen, moodOf, type Needs } from './needs';

const full = (): Needs => ({ hunger: 100, energy: 100, fun: 100, affection: 100 });

describe('needs', () => {
  it('fall at the configured rate while the game is open', () => {
    const n = full();
    decayWhileOpen(n, 3600, false, TUNING);
    expect(n.hunger).toBeCloseTo(100 - TUNING.decayPerHour.hunger);
    expect(n.energy).toBeCloseTo(100 - TUNING.decayPerHour.energy);
  });

  it('fall more slowly while away than while open', () => {
    const open = full();
    const away = full();
    decayWhileOpen(open, 3600, false, TUNING);
    decayWhileAway(away, 3600, TUNING);
    expect(away.hunger).toBeGreaterThan(open.hunger);
    expect(away.fun).toBeGreaterThan(open.fun);
  });

  it('never fall below the floor, even after a month away', () => {
    const n = full();
    decayWhileAway(n, 30 * 24 * 3600, TUNING);
    expect(n.hunger).toBe(TUNING.needFloor);
    expect(n.fun).toBe(TUNING.needFloor);
    expect(n.affection).toBe(TUNING.needFloor);
    expect(n.energy).toBe(100); // it slept
  });

  it('leave the pet sulky after a long absence, and it recovers once cared for', () => {
    const n = full();
    decayWhileAway(n, 30 * 24 * 3600, TUNING);
    expect(moodOf(n, TUNING)).toBe('sulky');
    n.hunger = n.fun = n.affection = 80;
    expect(moodOf(n, TUNING)).toBe('happy');
  });

  it('energy comes back during sleep while other needs fall slowly', () => {
    const n: Needs = { hunger: 80, energy: 10, fun: 80, affection: 80 };
    decayWhileOpen(n, 600, true, TUNING);
    expect(n.energy).toBeGreaterThan(10);
    expect(n.hunger).toBeLessThan(80);
  });

  it('mood is content in the middle', () => {
    expect(moodOf({ hunger: 50, energy: 50, fun: 50, affection: 50 }, TUNING)).toBe('content');
  });
});
