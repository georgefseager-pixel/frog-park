/** Being in somebody's house when something wants to get in. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { arriveAt, doorOf, outhousesOf, plotAt, roomAt, type Outhouse } from '../src/house/plan';
import { BODY, NOISE_METRES, SIEGE, WINDOWS, ZOMBIES } from '../src/tuning';
import type { World } from '../src/world/world';
import { awayFrom } from '../src/zombies/mind';
import { houseIn, Someone, STEP, street } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

/** In the hall of a house with its doors shut, and as many as you like having seen you go in. */
function indoors(seed: number, index: number, many: number, saw = true) {
  const { world, journey } = street(RAPIER, seed);
  const it = houseIn(world, index);
  const me = new Someone(world, journey, it.hall, seed);
  const them = Array.from({ length: many }, (_, i) => me.meet(it.doorstep.x + i * 0.6 - 0.3, it.doorstep.z - 1.5 - i * 0.4, saw));
  for (const one of them) one.goal = { ...it.hall };
  return { ...it, world, journey, me, them };
}
const inside = (world: World, { x, z }: { x: number; z: number }) => roomAt(world.plan, x, z) >= 0;
/** Draws every curtain in the house. */
function cover(world: World, windows: readonly number[], across: boolean) {
  for (const i of windows) world.windows.draw(i, across);
  for (let t = 0; t < WINDOWS.drawSeconds + 0.1; t += STEP) world.windows.step(STEP);
}

describe('something at the front door', () => {
  it('beats on it, and comes through if you stay where you are', () => {
    for (const [many, least, most] of [[1, 50, 95], [3, 24, 55]] as const) {
      const { world, me, front } = indoors(7, 0, many);
      while (!world.doors.isBroken(front) && me.seconds < 110) {
        // Anybody would be making some noise by now.
        if (Math.round(me.seconds / STEP) % 60 === 0) me.danger.noise(me.at, NOISE_METRES.walk + 2);
        me.step();
      }
      expect(me.count.broken).toContain(front);
      expect(me.seconds, `${many}`).toBeGreaterThan(least);
      expect(me.seconds, `${many}`).toBeLessThan(most);
      const until = me.seconds + 12;
      while (!me.count.grabs && me.seconds < until) me.step();
      expect(me.count.grabs).toBeGreaterThan(0);
      world.free();
    }
  }, 30000);

  it('can be left behind by going out of the back, and round to the van', () => {
    let got = 0;
    let caught = 0;
    let ran = 0;
    for (const [seed, index] of [[7, 0], [7, 1], [7, 2], [3, 0], [3, 1], [11, 1], [12, 2], [15, 0]] as const) {
      const { world, me, them, house } = indoors(seed, index, 2);
      // They've started on the door before you move.
      me.wait(4);
      const garden = { x: me.at.x, z: house.outer.z1 + 1.2 };
      expect(me.walk(garden), `out, ${seed} ${index}`).toBe(true);
      expect(inside(world, me.at)).toBe(false);
      // Left by the kerb one house along, as most people would: near enough to run for, and not right outside.
      const next = world.plan.houses[index ? index - 1 : 1]!;
      const van = { x: (next.outer.x0 + next.outer.x1) / 2, z: arriveAt(world.plan).z };
      let held = false;
      me.each = () => (held ||= them.some(({ mood }) => mood === 'hold'));
      if (me.walk(van, BODY.runSpeed, 90)) got++;
      if (held) caught++;
      ran++;
      world.free();
    }
    expect(caught, 'caught by the ones at the door').toBeLessThanOrEqual(2);
    // All that banging brings others along the road, so it isn't certain.
    expect(got, 'got to the van').toBeGreaterThanOrEqual(ran - 2);
  }, 60000);

  it('can be left behind by climbing out of a window', () => {
    const { world, me, windows, house, back } = indoors(7, 1, 1);
    const { plans } = world.windows;
    const index = windows.find((i) => plans[i]!.climbs && plans[i]!.along === 'x' && plans[i]!.out > 0 && world.landing(i, true) && world.landing(i, false))!;
    world.doors.lock(back);
    expect(me.walk(world.landing(index, false)!)).toBe(true);
    world.windows.set(index, true);
    me.danger.noise(me.at, NOISE_METRES.window);
    expect(me.walk(world.landing(index, true)!, BODY.walkSpeed, 12)).toBe(true);
    expect(inside(world, me.at)).toBe(false);
    expect(plotAt(world.plan, me.at.x)).toBe(1);
    expect(me.at.z).toBeGreaterThan(house.outer.z1);
    expect(me.count.grabs).toBe(0);
    world.free();
  });
});

describe('hiding', () => {
  /** How often anything finds you, sitting in a front room for a minute and a half after making a noise. */
  function found(drawn: boolean, noisy: boolean) {
    let times = 0;
    // None that somebody has broken into already: there's no hiding in those.
    for (const [seed, index] of [[7, 0], [8, 0], [3, 1], [11, 0], [12, 0], [15, 2]] as const) {
      const { world, me, windows, doorstep, front: door } = indoors(seed, index, 0);
      expect(world.doors.hurtOf(door), `${seed} ${index}`).toBe(0);
      const front = windows.find((i) => world.windows.plans[i]!.out < 0 && world.windows.plans[i]!.along === 'x' && world.windows.plans[i]!.cover === 'curtains')!;
      cover(world, windows, drawn);
      const plan = world.windows.plans[front]!;
      Object.assign(me.at, { x: plan.x, z: plan.z + 2.1 });
      for (let i = 0; i < 2; i++) me.meet(doorstep.x + (i ? 2.2 : -1.8), doorstep.z - 2.5, false, 0);
      me.danger.noise(me.at, 9);
      // Somebody banging about in there gives them time to get through a door.
      me.wait(noisy ? 150 : 90, false, () => {
        if (noisy && Math.round(me.seconds / STEP) % 90 === 0) me.danger.noise(me.at, 9);
      });
      times += Number(me.count.grabs > 0 || me.horde.zombies.some(({ hunting }) => hunting));
      world.free();
    }
    return times;
  }

  it('works if you draw the curtains and keep quiet, and not otherwise', () => {
    const [hidden, seen, heard] = [found(true, false), found(false, false), found(true, true)];
    expect(hidden).toBeLessThanOrEqual(1);
    expect(seen).toBeGreaterThan(hidden + 1);
    expect(heard).toBeGreaterThanOrEqual(4);
  }, 60000);
});

describe('windows', () => {
  it('don’t last as long as doors, and take some climbing through', () => {
    expect(SIEGE.glass).toBeLessThan(SIEGE.doors.inside);
    const { world, me, windows, house } = indoors(7, 0, 0);
    const { plans } = world.windows;
    const index = windows.find((i) => plans[i]!.climbs && plans[i]!.out < 0 && plans[i]!.along === 'x' && world.landing(i, true) && world.landing(i, false))!;
    world.windows.smash(index);
    const out = world.landing(index, true)!;
    const zombie = me.meet(out.x, out.z - 1, true, 0);
    // Well away from the window, at the back of the same room.
    const sill = world.landing(index, false)!;
    Object.assign(me.at, { x: sill.x, z: sill.z + 1.2 });
    let climbing = 0;
    while (!inside(world, zombie) && me.seconds < 20) {
      me.step();
      if (zombie.mood === 'clamber') climbing += STEP;
    }
    expect(inside(world, zombie)).toBe(true);
    expect(climbing).toBeGreaterThan(1);
    expect(awayFrom(zombie, me.at)).toBeGreaterThan(ZOMBIES.catches);
    expect(house.rooms[0]).toBe(0);
    world.free();
  });
});

describe('sheds and greenhouses', () => {
  /** Shut in one at the bottom of a garden, with something on the grass outside. */
  function shutIn(kind: Outhouse, saw: boolean) {
    for (const seed of [7, 8, 9, 11, 3, 5, 12, 15]) {
      const { world, journey } = street(RAPIER, seed);
      const lump = outhousesOf(world.plan).find((each) => each.kind === kind);
      if (!lump) {
        world.free();
        continue;
      }
      const door = doorOf(world.plan, lump);
      world.doors.unlock(door);
      world.doors.shut(door);
      for (let t = 0; t < 2; t += STEP) world.doors.step(STEP, { x: 999, z: 999 }, { x: 0, z: 0 });
      expect(world.doors.isShut(door)).toBe(true);
      const me = new Someone(world, journey, { x: lump.x, z: lump.z - 0.15 }, seed);
      const one = me.meet(world.plan.doors[door]!.x + 0.1, lump.z - 3, saw);
      return { world, me, one, door };
    }
    throw new Error(`no ${kind} anywhere`);
  }

  it('a shut shed hides you, and a greenhouse doesn’t', () => {
    const [shed, glass] = [shutIn('shed', false), shutIn('greenhouse', false)];
    shed.me.wait(40);
    expect(shed.one.hunting).toBe(false);
    expect(shed.me.count.grabs).toBe(0);
    let seen = false;
    glass.me.wait(8, false, () => void (seen ||= glass.one.hunting));
    expect(seen).toBe(true);
    for (const { world } of [shed, glass]) world.free();
  }, 30000);

  it('one that saw you go in has to get through the door, and then there’s no other way out', () => {
    for (const kind of ['shed', 'greenhouse'] as const) {
      const { world, me, door } = shutIn(kind, true);
      while (!world.doors.isBroken(door) && me.seconds < 70) {
        if (Math.round(me.seconds / STEP) % 60 === 0) me.danger.noise(me.at, NOISE_METRES.walk + 2);
        me.step();
        expect(me.count.grabs, `got hold of you through the wall of the ${kind}`).toBe(0);
      }
      expect(world.doors.isBroken(door), kind).toBe(true);
      expect(me.seconds, kind).toBeGreaterThan(12);
      const until = me.seconds + 12;
      while (!me.count.grabs && me.seconds < until) me.step();
      expect(me.count.grabs, kind).toBeGreaterThan(0);
      world.free();
    }
  }, 30000);
});
