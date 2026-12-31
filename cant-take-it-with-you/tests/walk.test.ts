import { expect, it } from 'vitest';
import { floorAt, walkTo, type Ground } from '../src/player/walk';
import { makeRng } from '../src/rng';

const ground: Ground = {
  inside: { x0: -2, x1: 2, z0: -2, z1: 2 },
  blocks: [{ x0: -2, x1: -1.5, z0: -1, z1: 0 }],
  steps: [{ x: 1, z: 1, halfX: 0.5, halfZ: 0.5, angle: 0, height: 0.2 }],
};

it('never lets you through a wall or into furniture, however fast you go', () => {
  const rng = makeRng(3);
  let at = { x: 0, z: 0 };
  for (let i = 0; i < 5000; i++) {
    at = walkTo(ground, at.x + (rng() - 0.5) * 0.6, at.z + (rng() - 0.5) * 0.6, 0.27);
    expect(Math.abs(at.x)).toBeLessThanOrEqual(1.7301);
    expect(Math.abs(at.z)).toBeLessThanOrEqual(1.7301);
    const dx = at.x - Math.min(Math.max(at.x, -2), -1.5);
    const dz = at.z - Math.min(Math.max(at.z, -1), 0);
    expect(Math.hypot(dx, dz)).toBeGreaterThan(0.26);
  }
});

it('slides along a wall instead of sticking to it', () => {
  const at = walkTo(ground, 1.9, 0.3, 0.27);
  expect(at.x).toBeCloseTo(1.73);
  expect(at.z).toBeCloseTo(0.3);
});

it('steps up onto low things', () => {
  expect(floorAt(ground, 1, 1)).toBe(0.2);
  expect(floorAt(ground, 0, 0)).toBe(0);
});
