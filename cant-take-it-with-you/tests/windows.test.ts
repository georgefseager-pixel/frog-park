/** Any window's a way out. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { linesOf } from '../src/house/plan';
import { BODY } from '../src/tuning';
import { street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

describe('every window in a street', () => {
  // Two of these used to have houses so close together there was nowhere to land.
  const shops = [1, 2, 3, 4, 5, 7, 8, 9].map((seed) => [seed, 'highStreet'] as const);
  const estates = [1, 2, 3, 4].map((seed) => [seed, 'estate'] as const);
  it.each([...[1, 7, 11, 21, 107, 212, 6, 214, 30, 31, 32, 33].map((seed) => [seed, 'suburbs'] as const), ...shops, ...estates])('can be got to, and out of, on street %i in the %s', (seed, region) => {
    const { world } = street(RAPIER, seed, 1, region);
    const { left, right } = linesOf(world.plan);
    expect(world.windows.plans.length).toBeGreaterThan({ suburbs: 12, highStreet: 9, estate: 5 }[region]);
    world.windows.plans.forEach((window, i) => {
      const { along, x, y, z, out, opening, climbs, room } = window;
      const which = `${world.plan.rooms[room]!.name} window ${i}`;
      expect(climbs, which).toBe(true);
      const to = world.landing(i, true);
      expect(to, which).not.toBeNull();
      expect(to!.x, which).toBeGreaterThan(left + BODY.radius);
      expect(to!.x, which).toBeLessThan(right - BODY.radius);
      const glass = new Vector3(x, y + opening.bottom + opening.height / 2, z);
      let reached = false;
      for (let off = 0.44; off < 1.9 && !reached; off += 0.1) {
        for (let aside = -0.9; aside <= 0.9 && !reached; aside += 0.15) {
          const at = along === 'x' ? { x: x + aside, z: z - out * off } : { x: x - out * off, z: z + aside };
          if (!world.standsClear(at.x, at.z, BODY.radius, y)) continue;
          const eye = new Vector3(at.x, y + BODY.eyeHeight, at.z);
          const way = glass.clone().sub(eye).normalize();
          const seen = world.windows.at(eye, way, BODY.reach);
          const hit = world.solids.ray(eye, way, BODY.reach);
          reached = seen?.index === i && !(hit && hit.away < seen.away - 0.3);
        }
      }
      expect(reached, which).toBe(true);
    });
    world.free();
  });
});

describe('a door being beaten on', () => {
  it('lurches away from whoever’s hitting it, more as it goes, and ends up sitting crooked', () => {
    const { world } = street(RAPIER);
    const { doors, plan } = world;
    const index = plan.doors.findIndex(({ kind }) => kind === 'front');
    const { x, z } = plan.doors[index]!;
    doors.unlock(index);
    const still = doors.hung(index).turn;
    const settle = () => {
      for (let t = 0; t < 1; t += 1 / 60) doors.step(1 / 60, { x: 0, z: 0, y: 0 }, { x: 0, z: 0 });
      return Math.abs(doors.hung(index).turn - still);
    };
    const outside = { x, z: z - 0.5 };
    expect(doors.strike(index, outside)).toBe('hurts');
    expect(doors.pushed(index)).toEqual({ x: 0, z: 1 });
    const first = Math.abs(doors.hung(index).turn - still);
    expect(first).toBeGreaterThan(0.025);
    expect(settle()).toBe(0);
    while (doors.hurtOf(index) < 0.9) expect(doors.strike(index, outside)).toBe('hurts');
    expect(Math.abs(doors.hung(index).turn - still)).toBeGreaterThan(first * 2.5);
    expect(settle()).toBeGreaterThan(0.02);
    world.free();
  });
});
