/** Going up and down stairs, for you and for them. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { houseOf, STOREY, type Plan } from '../src/house/plan';
import { Journey } from '../src/journey';
import type { World } from '../src/world/world';
import { Someone, STEP } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

/** Streets with a house that has an upstairs, as you find them. */
function* tall(count: number): Generator<{ world: World; journey: Journey; plan: Plan; seed: number }> {
  for (let seed = 0, found = 0; found < count && seed < 40; seed++) {
    const journey = Journey.begin(seed);
    journey.leave(journey.arrive(RAPIER));
    const world = journey.arrive(RAPIER);
    const { plan } = world;
    if (plan.stairs?.length) {
      found++;
      // Nothing's locked: this is about what's inside.
      for (const i of world.doors.locked) world.doors.unlock(i);
      yield { world, journey, plan, seed };
    }
    world.free();
  }
}

const foot = ({ x0, x1, from, to }: NonNullable<Plan['stairs']>[number]) => ({ x: (x0 + x1) / 2, z: from - Math.sign(to - from) * 0.45, y: 0 });
const head = ({ x0, x1, from, to }: NonNullable<Plan['stairs']>[number]) => ({ x: (x0 + x1) / 2, z: to + Math.sign(to - from) * 0.45, y: STOREY });

it('leaves a way out of every upstairs that isn’t the stairs', () => {
  for (const { world, plan, seed } of tall(6)) {
    for (const { hall } of plan.stairs!) {
      const house = houseOf(plan, hall);
      const ways = world.windows.plans.filter(({ y, climbs, room }, i) => y > 0 && climbs && houseOf(plan, room) === house && world.landing(i, true) && world.landing(i, false));
      expect(ways.length, `${seed}`).toBeGreaterThan(0);
    }
  }
}, 60000);

describe('stairs', () => {
  it('take you up, and back down, without a jump or a fall', () => {
    for (const { world, journey, plan, seed } of tall(4)) {
      for (const stair of plan.stairs!) {
        const me = new Someone(world, journey, foot(stair));
        let was = 0;
        let most = 0;
        me.each = () => {
          most = Math.max(most, Math.abs(me.at.y - was));
          was = me.at.y;
        };
        expect(me.walk(head(stair)), `${seed} up`).toBe(true);
        expect(me.at.y).toBeCloseTo(STOREY, 1);
        expect(me.walk(foot(stair)), `${seed} down`).toBe(true);
        expect(me.at.y).toBeCloseTo(0, 1);
        expect(most, `${seed}`).toBeLessThan(0.12);
      }
    }
  }, 40000);

  it('are the way to every room upstairs, from the front door and back', () => {
    for (const { world, journey, plan, seed } of tall(3)) {
      for (const stair of plan.stairs!) {
        const house = houseOf(plan, stair.hall);
        plan.rooms.forEach((room, i) => {
          if (!room.y || houseOf(plan, i) !== house || i === stair.landing) return;
          const me = new Someone(world, journey, foot(stair));
          // Somewhere in it that isn't furniture.
          const clear = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9].flatMap((x) => [0, 0.4, -0.4, 0.8, -0.8].map((z) => ({ x: (room.x0 + room.x1) / 2 + x, z: (room.z0 + room.z1) / 2 + z, y: STOREY }))).find(({ x, z, y }) => x > room.x0 + 0.3 && x < room.x1 - 0.3 && z > room.z0 + 0.3 && z < room.z1 - 0.3 && world.standsClear(x, z, 0.3, y))!;
          expect(me.walk(clear), `${seed} to the ${room.name}`).toBe(true);
          expect(me.walk(foot(stair)), `${seed} back from the ${room.name}`).toBe(true);
        });
      }
    }
  }, 60000);

  it('don’t stop them', () => {
    for (const { world, journey, plan, seed } of tall(3)) {
      for (const stair of plan.stairs!) {
        for (const [from, to] of [[foot(stair), head(stair)], [head(stair), foot(stair)]] as const) {
          const me = new Someone(world, journey, to);
          const zombie = me.meet(from.x, from.z, true, 0, 0.5, from.y);
          for (let t = 0; t < 14 && !me.danger.grip && !me.count.grabs; t += STEP) me.step();
          expect(Math.abs(zombie.y - to.y), `${seed} ${from.y ? 'down' : 'up'}`).toBeLessThan(1);
          expect(me.count.grabs, `${seed} ${from.y ? 'down' : 'up'}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('keep what’s on one floor from being reached from the other', () => {
    for (const { world, journey, plan } of tall(2)) {
      const room = plan.rooms.find(({ y, name }) => y && name === 'bedroom')!;
      const at = { x: (room.x0 + room.x1) / 2, z: (room.z0 + room.z1) / 2 };
      // Right overhead, and with no idea you're there.
      const me = new Someone(world, journey, { ...at, y: 0 });
      const zombie = me.meet(at.x, at.z, false, 0, 0.5, STOREY);
      me.wait(6);
      expect(zombie.hunting).toBe(false);
      expect(me.count.grabs).toBe(0);
      expect(me.danger.horde.pushOut({ ...at, y: 0 }, 0.27)).toMatchObject(at);
    }
  });
});
