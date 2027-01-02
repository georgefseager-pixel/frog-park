import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { linesOf, lowWalls, plotAt, type Region } from '../src/house/plan';
import type { Mood as Crowding } from '../src/life/unrest';
import { makeRng } from '../src/rng';
import { BODY, SIEGE, VAULT } from '../src/tuning';
import { besideVan } from '../src/van/driver';
import { Zombie, type Mood } from '../src/zombies/mind';
import { Horde } from '../src/zombies/horde';
import { Someone, STEP, street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

describe('getting there', () => {
  it.each([[2, 31], [4, 32], [6, 33], [9, 34], [9, 35], [1, 41, 'highStreet'], [3, 42, 'highStreet'], [6, 43, 'highStreet'], [9, 44, 'highStreet'], [1, 51, 'estate'], [3, 52, 'estate'], [6, 53, 'estate'], [9, 54, 'estate'], [5, 36, 'suburbs', 2], [9, 37, 'suburbs', 2], [5, 45, 'highStreet', 2], [9, 55, 'estate', 2]] as [number, number, Region?, Crowding?][])('there’s somewhere you can walk to without anyone after you, on trip %i', (trip, seed, bound, crowding = 0) => {
    const { world, journey } = street(RAPIER, seed, trip, bound);
    const { plan } = world;
    const from = besideVan(world)!;
    const me = new Someone(world, journey, from, seed, {}, false);
    if (crowding) Object.assign(me.horde, { mood: crowding }).zombies.length = 0;
    if (!me.horde.zombies.length) me.horde.settle(trip, from);
    expect(me.horde.zombies.length).toBeGreaterThan(crowding ? 12 : 5);
    const { plot } = plan.houses[plotAt(plan, from.x)]!;
    const door = plan.doors.find(({ kind, x }) => kind === 'front' && x > plot.x0 && x < plot.x1)!;
    let after = 0;
    me.each = () => (after += Number(me.horde.zombies.some(({ hunting }) => hunting)));
    expect(me.walk(door.along === 'x' ? { x: door.x, z: door.z - 0.75 } : { x: door.x - 0.75 * door.into, z: door.z }, BODY.walkSpeed, 70)).toBe(true);
    expect(after).toBe(0);
    world.free();
  }, 30000);
});

describe('garden walls', () => {
  it('can be got over from either side, wherever there’s room to come down', () => {
    let over = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const { world } = street(RAPIER, seed);
      const { wall, pavement } = linesOf(world.plan);
      for (const [a, b] of lowWalls(world.plan)) {
        for (let x = a; x <= b; x += 0.5) {
          for (const [z, way] of [[wall + 0.6, -1], [pavement - 0.6, 1]] as const) {
            const to = world.overWall({ x, z }, { x: 0, z: way }, VAULT.reach);
            // Not with your back to it, or from too far off.
            expect(world.overWall({ x, z }, { x: 0, z: -way }, VAULT.reach)).toBeNull();
            expect(world.overWall({ x, z: z - way * 1.2 }, { x: 0, z: way }, VAULT.reach)).toBeNull();
            if (!to) continue;
            over++;
            expect(world.standsClear(to.x, to.z, BODY.radius)).toBe(true);
            expect(way < 0 ? to.z < pavement : to.z > wall).toBe(true);
          }
        }
      }
      world.free();
    }
    expect(over).toBeGreaterThan(150);
  }, 30000);

  it('trip them up, so that they have to get up again on the other side', () => {
    let fell = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const { world } = street(RAPIER, seed);
      const { wall, pavement } = linesOf(world.plan);
      const clear = lowWalls(world.plan).flatMap(([a, b]) => [a + 0.4, b - 0.4]).find((x) => world.overWall({ x, z: pavement - 0.6 }, { x: 0, z: 1 }, VAULT.reach) && world.standsClear(x, wall + 2.6, 0.4));
      if (clear === undefined) continue;
      const horde = new Horde(world, makeRng(seed), { grab: () => true, bite: () => {}, cry: () => {}, thump: () => {} });
      const zombie = new Zombie({ x: clear, z: pavement - 0.9, yaw: 0 }, 0, makeRng(seed));
      const you = { x: clear, z: wall + 2.6, dark: false, busy: false, held: false };
      Object.assign(zombie, { alarm: 1, sure: true, mood: 'chase', goal: { ...you } });
      horde.zombies.push(zombie);
      const moods: Mood[] = [];
      let down = 0;
      for (let t = 0; t < 14 && zombie.mood !== 'hold'; t += STEP) {
        horde.step(STEP, you);
        if (moods.at(-1) !== zombie.mood) moods.push(zombie.mood);
        down += zombie.prone ? STEP : 0;
      }
      expect(zombie.z).toBeGreaterThan(wall);
      if (!moods.includes('clamber')) continue;
      fell++;
      expect(moods.slice(moods.indexOf('clamber'), moods.indexOf('clamber') + 3)).toEqual(['clamber', 'floored', 'rising']);
      expect(down).toBeGreaterThan(SIEGE.sprawled[0]);
    }
    // The rest had a gate or a drive right beside them.
    expect(fell).toBeGreaterThanOrEqual(2);
  }, 30000);
});
