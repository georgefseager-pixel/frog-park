import { expect, it } from 'vitest';
import { floorAt, outlineOf, outOf, walkTo, type Block, type Ground } from '../src/player/walk';
import { makeRng } from '../src/rng';

const box = (x0: number, x1: number, z0: number, z1: number): Block => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

const ground: Ground = {
  // Four walls, a cupboard against one of them, and a table standing at an angle.
  blocks: [box(-3, -2, -3, 3), box(2, 3, -3, 3), box(-3, 3, -3, -2), box(-3, 3, 2, 3), box(-2, -1.5, -1, 0), [[0, -1.4], [0.7, -0.7], [0, 0], [-0.7, -0.7]]],
  steps: [{ outline: box(0.5, 1.5, 0.5, 1.5), height: 0.2 }],
};

it('never lets you through a wall or into furniture, however fast you go', () => {
  const rng = makeRng(3);
  let at = { x: 1, z: 0 };
  for (let i = 0; i < 5000; i++) {
    at = walkTo(ground, at.x, at.z, at.x + (rng() - 0.5) * 1.6, at.z + (rng() - 0.5) * 1.6, 0.27);
    for (const block of ground.blocks) expect(outOf(block, at.x, at.z).away).toBeGreaterThan(0.2);
  }
});

it('slides along a wall instead of sticking to it', () => {
  const at = walkTo(ground, 1.6, 0.1, 1.9, 0.3, 0.27);
  expect(at.x).toBeCloseTo(1.73);
  expect(at.z).toBeCloseTo(0.3);
});

it('steps up onto low things', () => {
  expect(floorAt(ground, 1, 1)).toBe(0.2);
  expect(floorAt(ground, -1, 1)).toBe(0);
});

it('finds the outline of anything from above', () => {
  const rng = makeRng(4);
  const points = Array.from({ length: 200 }, () => [rng(), rng() * 2] as const);
  const outline = outlineOf(points);
  expect(outline.length).toBeGreaterThan(5);
  for (const [x, z] of points) expect(outOf(outline, x, z).away).toBeLessThan(1e-6);
});
