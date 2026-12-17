import { describe, expect, it } from 'vitest';
import { TUNING } from '../config/constants';
import { PetBrain } from './PetBrain';

/** A small repeatable random number generator, so tests give the same result every run. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('PetBrain', () => {
  it('starts idle on the spawn point', () => {
    const brain = new PetBrain(TUNING, seeded(1));
    expect(brain.state).toBe('idle');
    expect(brain.clip).toBe('idle');
    expect([brain.x, brain.z]).toEqual([0, 0]);
  });

  it('starts wandering once its rest is over, and plays the walk clip', () => {
    const brain = new PetBrain(TUNING, seeded(2));
    brain.update(TUNING.idleMax + 0.01);
    expect(brain.state).toBe('wander');
    expect(brain.clip).toBe('walk');
  });

  it('never leaves the wander radius over ten simulated minutes', () => {
    const brain = new PetBrain(TUNING, seeded(3));
    let farthest = 0;
    for (let i = 0; i < 600 * 60; i++) {
      brain.update(1 / 60);
      farthest = Math.max(farthest, Math.hypot(brain.x, brain.z));
    }
    expect(farthest).toBeLessThanOrEqual(TUNING.wanderRadius + 1e-9);
    expect(farthest).toBeGreaterThan(0.3); // it really did go somewhere
  });

  it('keeps alternating between resting and walking', () => {
    const brain = new PetBrain(TUNING, seeded(4));
    let changes = 0;
    let last = brain.state;
    for (let i = 0; i < 300 * 30; i++) {
      brain.update(1 / 30);
      if (brain.state !== last) changes++;
      last = brain.state;
    }
    expect(changes).toBeGreaterThan(10);
  });

  it('never moves faster than its walking speed', () => {
    const brain = new PetBrain(TUNING, seeded(5));
    const dt = 1 / 60;
    for (let i = 0; i < 120 * 60; i++) {
      const [x, z] = [brain.x, brain.z];
      brain.update(dt);
      expect(Math.hypot(brain.x - x, brain.z - z)).toBeLessThanOrEqual(TUNING.walkSpeed * dt + 1e-9);
    }
  });

  it('copes with one very long time step', () => {
    const brain = new PetBrain(TUNING, seeded(6));
    brain.update(3600);
    expect(Number.isFinite(brain.x) && Number.isFinite(brain.z)).toBe(true);
    expect(Math.hypot(brain.x, brain.z)).toBeLessThanOrEqual(TUNING.wanderRadius + 1e-9);
  });

  it('is repeatable with the same random seed', () => {
    const a = new PetBrain(TUNING, seeded(7));
    const b = new PetBrain(TUNING, seeded(7));
    for (let i = 0; i < 1000; i++) {
      a.update(0.05);
      b.update(0.05);
    }
    expect([a.x, a.z, a.heading, a.state]).toEqual([b.x, b.z, b.heading, b.state]);
  });

  it('reset returns it to the spawn point with the given heading', () => {
    const brain = new PetBrain(TUNING, seeded(8));
    brain.update(60);
    brain.reset(1.2);
    expect([brain.x, brain.z, brain.heading, brain.state]).toEqual([0, 0, 1.2, 'idle']);
  });
});
