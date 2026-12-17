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

/** Runs the brain in small steps until a condition holds; fails if it never does. */
function runUntil(brain: PetBrain, done: () => boolean, maxSeconds = 60): number {
  let t = 0;
  while (!done()) {
    brain.update(1 / 30);
    t += 1 / 30;
    if (t > maxSeconds) throw new Error('condition never became true');
  }
  return t;
}

describe('PetBrain care actions', () => {
  it('feeding: food lands nearby, the pet walks to it, eats, and is less hungry', () => {
    const brain = new PetBrain(TUNING, seeded(11));
    const before = brain.needs.hunger;
    expect(brain.feed()).toBe(true);
    expect(brain.state).toBe('seek');
    const food = brain.item!;
    expect(food.kind).toBe('food');
    expect(Math.hypot(food.x, food.z)).toBeLessThanOrEqual(TUNING.foodDropMax + 1e-9);

    runUntil(brain, () => brain.state === 'react');
    expect(brain.clip).toBe('eat');
    expect(Math.hypot(brain.x - food.x, brain.z - food.z)).toBeLessThanOrEqual(TUNING.itemReach + 1e-9);

    runUntil(brain, () => brain.state !== 'react');
    expect(brain.item).toBeNull();
    expect(brain.needs.hunger).toBeGreaterThan(before + TUNING.feedGain - 1);
    expect(brain.carePoints).toBeCloseTo(TUNING.carePoints.feed, 1);
  });

  it('playing: the pet chases a toy faster than it walks, and has more fun', () => {
    const brain = new PetBrain(TUNING, seeded(12));
    brain.behaviours = new Set(['chase']);
    const before = brain.needs.fun;
    brain.play(0, 1);
    const seconds = runUntil(brain, () => brain.state === 'react');
    expect(brain.clip).toBe('play');
    expect(seconds).toBeLessThan(1 / TUNING.walkSpeed); // quicker than walking a metre
    runUntil(brain, () => brain.state !== 'react');
    expect(brain.needs.fun).toBeGreaterThan(before + TUNING.playGain - 1);
  });

  it('a toy dropped far away is pulled back inside the wander circle', () => {
    const brain = new PetBrain(TUNING, seeded(13));
    brain.play(50, 0);
    expect(Math.hypot(brain.item!.x, brain.item!.z)).toBeLessThanOrEqual(TUNING.wanderRadius);
    runUntil(brain, () => brain.state === 'react', 120);
  });

  it('petting raises affection straight away, and is ignored mid-reaction', () => {
    const brain = new PetBrain(TUNING, seeded(14));
    const before = brain.needs.affection;
    expect(brain.pet()).toBe(true);
    expect(brain.clip).toBe('happy');
    expect(brain.needs.affection).toBe(before + TUNING.petGain);
    expect(brain.pet()).toBe(false);
    expect(brain.feed()).toBe(false);
    expect(brain.needs.affection).toBe(before + TUNING.petGain);
  });

  it('a tired pet falls asleep, wakes when rested, and wakes early for food', () => {
    const brain = new PetBrain(TUNING, seeded(15));
    brain.needs.energy = TUNING.sleepBelow - 1;
    runUntil(brain, () => brain.state === 'sleep');
    expect(brain.clip).toBe('sleep');
    runUntil(brain, () => brain.state !== 'sleep', 3600);
    expect(brain.needs.energy).toBeGreaterThanOrEqual(TUNING.wakeAbove);

    brain.needs.energy = TUNING.sleepBelow - 1;
    runUntil(brain, () => brain.state === 'sleep');
    brain.feed();
    expect(brain.state).toBe('seek');
  });

  it('a sulky pet shows the sad clip while resting and walks more slowly', () => {
    const brain = new PetBrain(TUNING, seeded(16));
    brain.needs.fun = TUNING.needFloor;
    brain.reset(0);
    expect(brain.mood).toBe('sulky');
    expect(brain.clip).toBe('sad');
    runUntil(brain, () => brain.state === 'wander');
    let fastest = 0;
    for (let i = 0; i < 300; i++) {
      const [px, pz] = [brain.x, brain.z];
      brain.update(1 / 60);
      fastest = Math.max(fastest, Math.hypot(brain.x - px, brain.z - pz) * 60);
    }
    expect(fastest).toBeLessThanOrEqual(TUNING.walkSpeed * TUNING.sulkySpeedFactor + 1e-6);
  });

  it('without the chase behaviour it only walks to a toy', () => {
    const brain = new PetBrain(TUNING, seeded(18));
    brain.play(0, 1);
    const seconds = runUntil(brain, () => brain.state === 'react');
    expect(seconds).toBeGreaterThan((1 - TUNING.itemReach) / TUNING.walkSpeed - 0.1);
  });

  it('care points trickle in while every need is satisfied, and not otherwise', () => {
    const brain = new PetBrain(TUNING, seeded(19));
    brain.needs = { hunger: 90, energy: 90, fun: 90, affection: 90 };
    brain.update(3600);
    expect(brain.carePoints).toBeCloseTo(TUNING.carePassivePerHour, 0);
    const neglected = new PetBrain(TUNING, seeded(19));
    neglected.needs = { hunger: 20, energy: 90, fun: 90, affection: 90 };
    neglected.update(3600);
    expect(neglected.carePoints).toBe(0);
  });

  it('resetAll gives a newborn again', () => {
    const brain = new PetBrain(TUNING, seeded(20));
    brain.pet();
    brain.resetAll();
    expect(brain.needs).toEqual(TUNING.startingNeeds);
    expect(brain.carePoints).toBe(0);
  });

  it('time away lowers needs but keeps them at or above the floor', () => {
    const brain = new PetBrain(TUNING, seeded(17));
    brain.applyAway(365 * 24 * 3600);
    expect(brain.needs.hunger).toBe(TUNING.needFloor);
    expect(brain.mood).toBe('sulky');
  });
});
