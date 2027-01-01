/** You at the wheel: what hears the van, what it runs into, what beats on it, and the gate at home. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Group } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { linesOf, onVan, parkedAt, vanBlock, YARD } from '../src/house/plan';
import { Journey } from '../src/journey';
import { outOf } from '../src/player/walk';
import type { Thumbs } from '../src/player/thumbs';
import { makeRng } from '../src/rng';
import type { House } from '../src/scene/house';
import { buildVan } from '../src/scene/van';
import { DRIVING, NOISE_METRES, RAMMING } from '../src/tuning';
import { besideVan, Driver, partOf } from '../src/van/driver';
import { Ride } from '../src/van/ride';
import type { World } from '../src/world/world';
import { Horde, type Told } from '../src/zombies/horde';
import { Zombie } from '../src/zombies/mind';
import { silent, street } from './someone';

const STEP = 1 / 60;
beforeAll(async () => {
  await RAPIER.init();
});

/** What's happened to whoever's in the van. */
function told() {
  const count = { beats: 0, grabs: 0, bites: 0 };
  const hooks: Told = { grab: () => (count.grabs++, false), bite: () => count.bites++, cry: () => {}, thump: () => {}, beat: () => count.beats++ };
  return { count, hooks };
}
function among(world: World) {
  const { count, hooks } = told();
  return { horde: new Horde(world, makeRng(5), hooks), count };
}
const put = (horde: Horde, x: number, z: number, yaw = 0) => {
  const zombie = new Zombie({ x, z, yaw }, 0, makeRng(Math.round(x * 90) + 3), 0.5);
  horde.zombies.push(zombie);
  return zombie;
};
/** A street with nothing on the first stretch of road, to drive down. */
function open() {
  for (let seed = 1; ; seed++) {
    const { world } = street(RAPIER, seed);
    const path = [...vanBlock(onward(world, 0))];
    for (let i = 1; i < 30; i++) path.push(...vanBlock(onward(world, i)));
    if (path.every(([x, z]) => world.vanWay.every((block) => outOf(block, x, z).away > 0.3))) return world;
    world.free();
  }
}
const onward = ({ van }: World, far: number) => ({ ...onVan(van, 0, -far), yaw: van.yaw });
/** Thumbs that do as they're told. */
const thumb = { push: { x: 0, y: 0 }, looking: false, takeTurn: () => ({ x: 0, y: 0 }) };
const thumbs = thumb as unknown as Thumbs;
function ride(world: World) {
  const house = { van: buildVan(), gates: world.site === 'home' ? [new Group(), new Group()] : null } as unknown as House;
  return new Ride(world, house, silent);
}

describe('the engine', () => {
  it('takes a moment to catch, and is heard far off when it does', () => {
    const { world } = street(RAPIER);
    const { horde } = among(world);
    const driver = new Driver(world, horde);
    const { x, z } = driver.engineAt;
    const [near, far] = [put(horde, x + NOISE_METRES.startVan - 1, z), put(horde, x + NOISE_METRES.startVan + 2, z)];
    driver.start();
    expect(driver.running).toBe(false);
    expect(near.roused).toBe(true);
    expect(far.roused).toBe(false);
    for (let t = 0; t < 2; t += STEP) driver.step(STEP, { go: 0, turn: 0 });
    expect(driver.running).toBe(true);
    driver.stop();
    expect(driver.loud).toBe(0);
    world.free();
  });

  it('is quieter the slower you go, and turning it off is quieter still', () => {
    const world = open();
    const driver = new Driver(world, null);
    driver.run();
    const loud: number[] = [driver.loud];
    for (const go of [0.3, 0.6, 1]) {
      for (let t = 0; t < 1.6; t += STEP) driver.step(STEP, { go, turn: 0 });
      loud.push(driver.loud);
    }
    expect([...loud].sort((a, b) => a - b)).toEqual(loud);
    expect(loud[0]).toBe(NOISE_METRES.drive.idle);
    expect(loud[1]).toBeLessThan(18);
    expect(loud[3]).toBeGreaterThan(30);
    world.free();
  });
});

describe('the van and them', () => {
  /** Drives at one standing in the road in front. */
  function into(go: number, run: number) {
    const world = open();
    const { horde } = among(world);
    const driver = new Driver(world, horde);
    driver.run();
    const { yaw } = world.van;
    const at = onVan(world.van, 0.2, -4.4 - run);
    const zombie = put(horde, at.x, at.z, yaw);
    let met = 0;
    let [before, after] = [0, 0];
    for (let t = 0; t < 8 && !met; t += STEP) {
      before = driver.speed;
      met = driver.step(STEP, { go, turn: 0 }).met.length;
      after = driver.speed;
    }
    return { world, horde, zombie, met, before, after };
  }

  it('stops dead if it runs into one slowly, and knocks it down at speed, without killing it', () => {
    const slow = into(0.25, 1.2);
    expect(slow.met).toBe(1);
    expect(slow.before).toBeLessThan(RAMMING.floors);
    expect(slow.after).toBe(0);
    expect(slow.zombie.up).toBe(true);
    slow.world.free();

    const fast = into(1, 9);
    expect(fast.met).toBe(1);
    expect(fast.before).toBeGreaterThan(5);
    expect(fast.after).toBeGreaterThan(2);
    expect(fast.after).toBeLessThan(fast.before);
    expect(fast.zombie.mood).toBe('floored');
    for (let t = 0; t < 14 && !fast.zombie.up; t += STEP) fast.horde.step(STEP, { x: 0, z: 0, dark: false, busy: false, held: false });
    expect(fast.zombie.up).toBe(true);
    fast.world.free();
  });

  it('is beaten on while you sit in it, and they can’t get hold of you', () => {
    const { world } = street(RAPIER);
    const { horde, count } = among(world);
    const seat = onVan(world.van, 0.42, -2.95);
    const them = [3.5, 4.5].map((off) => {
      const { x, z } = onVan(world.van, off, -3.2);
      return Object.assign(put(horde, x, z), { alarm: 1, sure: true, mood: 'chase', goal: seat });
    });
    const you = { ...seat, dark: false, busy: false, held: false };
    for (let t = 0; t < 16; t += STEP) horde.step(STEP, { ...you, driving: 0 });
    expect(them.some(({ mood }) => mood === 'beat')).toBe(true);
    expect(count.beats).toBeGreaterThan(6);
    expect(count.grabs).toBe(0);
    for (const { x, z } of them) expect(outOf(vanBlock(world.van), x, z).away).toBeGreaterThan(0);
    // Pull away, and they leave off.
    const { beats } = count;
    for (let t = 0; t < 4; t += STEP) horde.step(STEP, { ...you, driving: 4 });
    expect(count.beats - beats).toBeLessThanOrEqual(1);
    expect(them.every(({ mood }) => mood !== 'beat')).toBe(true);
    world.free();
  });

  it('can be followed by ear at speed, but not creeping along', () => {
    for (const [go, follows] of [[0.2, false], [1, true]] as const) {
      const world = open();
      const { horde } = among(world);
      const driver = new Driver(world, horde);
      driver.run();
      const from = world.van;
      const zombie = put(horde, driver.engineAt.x, driver.engineAt.z - 6);
      const gone = () => Math.hypot(driver.drive.x - from.x, driver.drive.z - from.z);
      const goes = () => Math.hypot(zombie.goal!.x - driver.engineAt.x, zombie.goal!.z - driver.engineAt.z);
      for (let t = 0; t < 20 && gone() < 9; t += STEP) driver.step(STEP, { go, turn: 0 });
      expect(gone(), `${go}`).toBeGreaterThan(8.9);
      expect(driver.humming, `${go}`).toBe(!follows);
      expect(zombie.roused, `${go}`).toBe(true);
      expect(goes() < 5, `${go}`).toBe(follows);
      world.free();
    }
  });

  it('hides you from any that aren’t right up against it, and from all of them while it’s going', () => {
    for (const [off, driving, found] of [[7, 0, false], [3, 0, true], [3, DRIVING.crawl, false]] as const) {
      const { world } = street(RAPIER);
      const { horde } = among(world);
      const seat = onVan(world.van, 0.42, -2.95);
      const { x, z } = onVan(world.van, off, -3.1);
      const zombie = put(horde, x, z, Math.atan2(seat.x - x, seat.z - z));
      for (let t = 0; t < 5; t += STEP) horde.step(STEP, { ...seat, dark: false, busy: false, held: false, driving });
      expect(zombie.hunting, `${off} ${driving}`).toBe(found);
      world.free();
    }
  });

  it('has windows that go in the end, and then they can reach you', () => {
    const { world } = street(RAPIER);
    const van = ride(world);
    const at = onVan(world.van, 1.4, -3.1);
    const blows = Array.from({ length: RAMMING.window }, () => van.struck(at));
    expect(blows.slice(0, 2)).toEqual(['held', 'held']);
    expect(blows.at(-2)).toBe('cracked');
    expect(blows.at(-1)).toBe('smashed');
    expect(van.struck(at)).toBe('held');
    for (let t = 0; t < RAMMING.grabs; t += STEP) van.step(STEP, null, true);
    expect(van.struck(at)).toBe('through');
    // The other side is another window, and the back's only metal.
    expect(van.struck(onVan(world.van, -1.4, -3.1))).toBe('held');
    for (let i = 0; i < 20; i++) expect(van.struck(onVan(world.van, 0, 0.4))).toBe('held');
    world.free();
  });
});

describe('getting in and out', () => {
  it('leaves you standing beside the van, wherever it is along the street', () => {
    for (const seed of [3, 7, 11]) {
      const { world } = street(RAPIER, seed);
      const van = ride(world);
      van.arrive();
      expect(van.seated).toBe(true);
      const { left, right } = linesOf(world.plan);
      for (let t = 0; t < 12; t += STEP) {
        thumb.push = { x: Math.sin(t * 1.7) * 0.5, y: 0.45 };
        van.step(STEP, thumbs, true);
        if (Math.round(t / STEP) % 60) continue;
        const spot = besideVan(world);
        if (!spot) continue;
        expect(spot.x).toBeGreaterThan(left);
        expect(spot.x).toBeLessThan(right);
        expect(outOf(vanBlock(world.van), spot.x, spot.z).away, `${seed} ${t}`).toBeGreaterThan(0.25);
      }
      thumb.push = { x: 0, y: 0 };
      for (let t = 0; t < 4; t += STEP) van.step(STEP, thumbs, true);
      expect(van.still).toBe(true);
      expect(van.rise()).not.toBeNull();
      expect(van.seated).toBe(false);
      expect(world.vanParked).toBe(true);
      world.free();
    }
  });

  it('knows its back from its front, whichever way it’s pointing', () => {
    for (const yaw of [0, 0.7, 2, -2.4]) {
      const van = { x: 4, z: -3, yaw };
      const at = (across: number, along: number) => Object.values(onVan(van, across, along)) as [number, number];
      expect(partOf(van, ...at(0.5, 0.02))).toBe('back');
      expect(partOf(van, ...at(1.1, -3))).toBe('cab');
      expect(partOf(van, ...at(-1.1, -1.2))).toBe('side');
    }
  });
});

describe('home', () => {
  it('never has anything in it, or anything that hears you', () => {
    const journey = Journey.begin(7);
    const world = journey.arrive(RAPIER);
    expect(world.site).toBe('home');
    const { hooks } = told();
    const horde = new Horde(world, makeRng(3), hooks, [{ x: 2, z: -12, yaw: 0, mood: 'chase', hurt: 0 } as never]);
    expect(horde.zombies).toHaveLength(0);
    expect(horde.stray({ x: 0, z: 0 }, 5)).toBe(0);
    const driver = new Driver(world, horde);
    driver.start();
    for (let t = 0; t < 120; t += STEP * 4) {
      driver.step(STEP * 4, { go: 0, turn: 0 });
      horde.noise(driver.engineAt, 60);
      horde.step(STEP * 4, { x: 0, z: 0, dark: true, busy: false, held: false });
    }
    expect(horde.zombies).toHaveLength(0);
    world.free();
  });

  it('stands whatever’s in the van’s place beside it, and nothing ends up on the roof', () => {
    const journey = Journey.begin(7);
    journey.arrive(RAPIER).free();
    const spots = [[6.6, -11], [6, -12.6], [7.4, -10], [6.6, -9.6]] as const;
    const left = (['armchair', 'suitcase', 'rabbit', 'chair'] as const).map((type, i) => journey.store.add(type, 0, { place: 'world', at: [spots[i]![0], YARD.ground + 0.001, spots[i]![1]], turn: [0, 0, 0, 1], rest: 0, wall: false }).id);
    const world = journey.arrive(RAPIER);
    world.settleNow();
    for (const id of left) {
      const { low, high } = world.boxOf(id);
      expect(low.y, id).toBeLessThan(0.5);
      expect(outOf(vanBlock(world.van), (low.x + high.x) / 2, (low.z + high.z) / 2).away, id).toBeGreaterThan(0.1);
    }
    world.free();
  });

  it('opens its gate for you when you may go, and shuts it behind you when you’re back', () => {
    const journey = Journey.begin(7);
    const world = journey.arrive(RAPIER);
    const fence = world.plan.fence!;
    const van = ride(world);
    const nose = () => Math.min(...vanBlock(van.pose).map(([, z]) => z));
    van.driver.run();
    van.sit();
    thumb.push = { x: 0, y: 0 };
    van.step(STEP, thumbs, false);
    thumb.push = { x: 0, y: 0.5 };
    // Too late to go out again: the gate stays shut, and so do you.
    for (let t = 0; t < 12; t += STEP) expect(van.step(STEP, thumbs, false).out).toBe(false);
    expect(nose()).toBeGreaterThan(fence.z0 - 0.1);
    for (let t = 0; t < 3; t += STEP) {
      thumb.push = { x: 0, y: -0.5 };
      van.step(STEP, thumbs, true);
    }
    let out = false;
    thumb.push = { x: 0, y: 0 };
    for (let t = 0; t < 1; t += STEP) van.step(STEP, thumbs, true);
    thumb.push = { x: 0, y: 0.5 };
    for (let t = 0; t < 20 && !out; t += STEP) out = van.step(STEP, thumbs, true).out;
    expect(out).toBe(true);
    world.free();

    // And back.
    const again = Journey.begin(7).arrive(RAPIER);
    const home = ride(again);
    home.arrive();
    expect(home.within).toBe(false);
    thumb.push = { x: 0, y: 0 };
    home.step(STEP, thumbs, false);
    thumb.push = { x: 0, y: 0.5 };
    for (let t = 0; t < 25 && !home.within; t += STEP) expect(home.step(STEP, thumbs, false).out).toBe(false);
    expect(home.within).toBe(true);
    home.putAway();
    expect(home.inPlace).toBe(true);
    expect(home.pose).toMatchObject(parkedAt(again.plan));
    expect(home.rise()).not.toBeNull();
    expect(again.vanParked).toBe(true);
    again.free();
  });
});
