import { describe, expect, it } from 'vitest';
import { TUNING } from '../config/constants';
import { PetBrain } from './PetBrain';
import { type Surface, SurfaceTerrain } from './terrain';

const square = (cx: number, cz: number, half: number, y: number): Surface => ({
  y,
  polygon: [
    { x: cx - half, z: cz - half },
    { x: cx + half, z: cz - half },
    { x: cx + half, z: cz + half },
    { x: cx - half, z: cz + half },
  ],
});

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function world(...surfaces: Surface[]): SurfaceTerrain {
  const t = new SurfaceTerrain();
  t.surfaces = surfaces;
  return t;
}

/** Sends the pet after a toy and runs until it stops trying. Returns the lowest and highest it got. */
function chase(brain: PetBrain, x: number, z: number, y: number) {
  brain.play(x, z, y);
  let low = brain.y;
  let high = brain.y + brain.lift;
  for (let i = 0; i < 60 * 40 && (brain.state === 'seek' || brain.state === 'react'); i++) {
    brain.update(1 / 60);
    low = Math.min(low, brain.y);
    high = Math.max(high, brain.y + brain.lift);
  }
  return { low, high };
}

describe('SurfaceTerrain', () => {
  const t = world(square(0, 0, 2, 0), square(0, 0, 0.5, 0.7));

  it('finds the highest surface under a point, up to a height limit', () => {
    expect(t.heightAt(0, 0, 1)).toBe(0.7);
    expect(t.heightAt(0, 0, 0.3)).toBe(0); // under the table
    expect(t.heightAt(1, 1, 1)).toBe(0);
    expect(t.heightAt(5, 5, 1)).toBeNull();
  });

  it('a ray lands on the nearest surface it meets', () => {
    expect(t.raycast({ x: 0, y: 2, z: 0 }, { x: 0, y: -1, z: 0 })).toEqual({ x: 0, y: 0.7, z: 0 });
    expect(t.raycast({ x: 1.5, y: 2, z: 0 }, { x: 0, y: -1, z: 0 })).toEqual({ x: 1.5, y: 0, z: 0 });
    expect(t.raycast({ x: 0, y: 2, z: 0 }, { x: 0, y: 1, z: 0 })).toBeNull();
    expect(t.raycast({ x: 9, y: 2, z: 0 }, { x: 0, y: -1, z: 0 })).toBeNull();
  });
});

describe('PetBrain on real surfaces', () => {
  it('hops down from a table to the floor to reach a toy', () => {
    const brain = new PetBrain(TUNING, seeded(1));
    // The pet was placed on a table top (height 0 for it); the floor is 0.7 m below.
    brain.terrain = world(square(0, 0, 0.4, 0), square(0, 0, 3, -0.7));
    const { low } = chase(brain, 1, 0, -0.7);
    expect(low).toBeCloseTo(-0.7);
    expect(brain.y).toBeCloseTo(-0.7);
    expect(brain.needs.fun).toBeGreaterThan(TUNING.startingNeeds.fun); // it got there and played
  });

  it('stops at the edge when nothing is known beyond it', () => {
    const brain = new PetBrain(TUNING, seeded(2));
    brain.terrain = world(square(0, 0, 0.4, 0));
    chase(brain, 1, 0, 0);
    expect(brain.x).toBeLessThanOrEqual(0.4 + 1e-6);
    expect(brain.y).toBe(0);
    expect(brain.item).toBeNull(); // it gave up on the toy
  });

  it('will not jump off something too high', () => {
    const brain = new PetBrain(TUNING, seeded(3));
    brain.terrain = world(square(0, 0, 0.4, 0), square(0, 0, 3, -(TUNING.maxDrop + 0.3)));
    chase(brain, 1, 0, -(TUNING.maxDrop + 0.3));
    expect(brain.y).toBe(0);
  });

  it('hops up onto a low step but not onto a table', () => {
    const low = new PetBrain(TUNING, seeded(4));
    low.terrain = world(square(0, 0, 3, 0), square(1, 0, 0.3, 0.2));
    const result = chase(low, 1, 0, 0.2);
    expect(low.y).toBeCloseTo(0.2);
    expect(result.high).toBeGreaterThan(0.2); // it arced over the lip

    const high = new PetBrain(TUNING, seeded(4));
    high.terrain = world(square(0, 0, 3, 0), square(1, 0, 0.3, 0.7));
    chase(high, 1, 0, 0.7);
    expect(high.y).toBe(0); // it walked underneath instead
  });

  it('wandering for ten minutes on a small table never leaves it', () => {
    const brain = new PetBrain(TUNING, seeded(5));
    brain.terrain = world(square(0, 0, 0.35, 0));
    for (let i = 0; i < 600 * 30; i++) {
      brain.update(1 / 30);
      expect(Math.abs(brain.x)).toBeLessThanOrEqual(0.35 + 1e-6);
      expect(Math.abs(brain.z)).toBeLessThanOrEqual(0.35 + 1e-6);
    }
  });

  it('food lands on the surface the pet is standing on', () => {
    const brain = new PetBrain(TUNING, seeded(6));
    brain.terrain = world(square(0, 0, 0.25, 0), square(0, 0, 3, -0.7));
    for (let i = 0; i < 20; i++) {
      brain.reset(0);
      brain.feed();
      expect(Math.abs(brain.item!.x)).toBeLessThanOrEqual(0.25);
      expect(Math.abs(brain.item!.z)).toBeLessThanOrEqual(0.25);
    }
  });

  it('roams freely when it is not standing on any known surface', () => {
    const brain = new PetBrain(TUNING, seeded(7));
    brain.terrain = world(square(5, 5, 0.5, 0)); // a surface, but nowhere near the pet
    chase(brain, 1, 0, 0);
    expect(brain.needs.fun).toBeGreaterThan(TUNING.startingNeeds.fun);
  });
});
