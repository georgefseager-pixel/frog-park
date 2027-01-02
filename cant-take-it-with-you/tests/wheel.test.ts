/** You at the wheel: what hears the van, what it runs into, what beats on it, and the gate at home. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Group, Mesh, Quaternion, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { linesOf, onVan, parkedAt, vanBlock, YARD } from '../src/house/plan';
import { Journey } from '../src/journey';
import { outOf } from '../src/player/walk';
import type { Thumbs } from '../src/player/thumbs';
import { makeRng } from '../src/rng';
import type { House } from '../src/scene/house';
import { buildVan } from '../src/scene/van';
import { BATTERED, DRIVING, NOISE_METRES, RAMMING, ZOMBIES } from '../src/tuning';
import { besideVan, Driver, partOf, seatIn } from '../src/van/driver';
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
/** Whoever draws things is only ever told about them when they're somewhere. */
function watched(world: World): void {
  world.onMoved = (id) => {
    if (world.store.has(id) && world.store.get(id).location.place === 'world') expect(world.solids.has(id) || world.loose.has(id), id).toBe(true);
  };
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
    return { world, horde, zombie, met, before, after, driver };
  }
  /** And goes on. It's met once, and there's a bump for the front wheels and one for the back. */
  function goOver({ driver, horde, zombie, world }: ReturnType<typeof into>, go: number) {
    let [over, again] = [0, 0];
    for (let t = 0; t < 12; t += STEP) {
      const felt = driver.step(STEP, { go, turn: 0 });
      over += felt.over;
      again += felt.met.length;
      expect(Math.abs(driver.speed), `${t}`).toBeGreaterThan(0.5);
      horde.step(STEP, { ...seatIn(world.van), dark: false, busy: false, held: false, driving: driver.speed });
      if (over === 2) break;
    }
    expect(over).toBe(2);
    expect(again).toBe(0);
    expect(zombie.alive).toBe(false);
  }

  it('pushes one over if it runs into it slowly, knocks it down at speed, and either way goes over it, and it stays down', () => {
    const slow = into(0.25, 1.2);
    expect(slow.met).toBe(1);
    expect(slow.before).toBeLessThan(RAMMING.floors);
    expect(slow.after).toBeGreaterThan(0.5);
    expect(slow.zombie.mood).toBe('stagger');
    goOver(slow, 0.25);
    slow.world.free();

    const fast = into(1, 9);
    expect(fast.met).toBe(1);
    expect(fast.before).toBeGreaterThan(5);
    expect(fast.after).toBeGreaterThan(2);
    expect(fast.after).toBeLessThan(fast.before);
    expect(fast.zombie.mood).toBe('floored');
    goOver(fast, 1);
    fast.world.free();
  });

  // Even in a van that's as battered as it gets.
  it.each([0, 1])('gets you out of a crowd, forwards or backwards, but not for nothing (battered %i)', (battered) => {
    for (const go of [1, -1]) {
      const world = open();
      const { horde, count } = among(world);
      const driver = new Driver(world, horde);
      driver.battered = battered;
      const from = world.van;
      // Right up against it, all the way round.
      const round = [[-0.8, -4.9], [0, -5], [0.8, -4.9], [-0.4, -5.6], [0.5, -5.6], [-0.7, 0.6], [0, 0.6], [0.7, 0.6], [-0.3, 1.2], [0.4, 1.2], [1.6, -3.4], [1.6, -2.7], [-1.6, -3.4], [-1.6, -2.7]] as const;
      for (const [across, along] of round) {
        const { x, z } = onVan(from, across, along);
        Object.assign(put(horde, x, z), { alarm: 1, sure: true, mood: 'chase', goal: seatIn(from) });
      }
      const gone = () => Math.hypot(driver.drive.x - from.x, driver.drive.z - from.z);
      driver.start();
      let [time, stuck, before] = [0, 0, 0];
      for (; time < 20 && gone() < 6; time += STEP) {
        driver.step(STEP, { go, turn: 0 });
        if (driver.running) stuck = Math.abs(driver.speed) < 0.3 ? stuck + STEP : 0;
        expect(stuck, `${go} at ${gone().toFixed(1)}`).toBeLessThan(0.5);
        if (gone() < 2) before = count.beats;
        horde.step(STEP, { ...seatIn(world.van), dark: false, busy: false, held: false, driving: driver.speed });
      }
      expect(time, `${go}`).toBeLessThan(10);
      expect(before, `${go}`).toBeGreaterThan(3);
      expect(count.grabs).toBe(0);
      // Whoever was in the way went under it, and the rest are still coming.
      expect(horde.zombies.filter(({ alive }) => !alive).length, `${go}`).toBeGreaterThan(1);
      expect(horde.zombies.filter(({ alive }) => alive).length, `${go}`).toBeGreaterThan(3);
      world.free();
    }
  });

  it('gets battered by running them over, more the faster it’s going, and it takes a good few to tell', () => {
    const cost = (go: number, run: number) => {
      const met = into(go, run);
      goOver(met, go);
      met.world.free();
      return met.driver.battered;
    };
    const [slow, fast] = [cost(0.25, 1.2), cost(1, 9)];
    expect(slow).toBeGreaterThan(0);
    expect(fast).toBeGreaterThan(slow * 2);
    // Flat out, somewhere between eight and sixteen of them before it starts to steam.
    expect(BATTERED.tells / fast).toBeGreaterThan(8);
    expect(BATTERED.tells / fast).toBeLessThan(16);
  });

  it('is slower, louder and harder to start once it’s battered, but always leaves them behind', () => {
    const flatOut = (battered: number) => {
      const world = open();
      const driver = new Driver(world, null);
      driver.battered = battered;
      driver.start();
      let starts = 0;
      for (; !driver.running; starts += STEP) driver.step(STEP, { go: 0, turn: 0 });
      let fastest = 0;
      for (let t = 0; t < 5; t += STEP) {
        driver.step(STEP, { go: 1, turn: 0 });
        fastest = Math.max(fastest, driver.speed);
      }
      const { loud, battered: now } = driver;
      world.free();
      return { starts, fastest, loud, now };
    };
    const [fresh, dented, wrecked] = [flatOut(0), flatOut(0.4), flatOut(5)];
    expect(dented).toEqual({ ...fresh, now: 0.4 });
    expect(wrecked.now).toBe(1);
    expect(wrecked.fastest).toBeLessThan(fresh.fastest * 0.7);
    // Three times as fast as the quickest of them can go.
    expect(wrecked.fastest).toBeGreaterThan(3 * ZOMBIES.chase * (1 + ZOMBIES.varies));
    expect(wrecked.starts).toBeGreaterThan(fresh.starts * 2);
    const pace = (battered: number) => {
      const { world } = street(RAPIER);
      const driver = new Driver(world, null);
      driver.battered = battered;
      driver.run();
      const { loud } = driver;
      world.free();
      return loud;
    };
    expect(pace(1)).toBeGreaterThan(pace(0) * 1.3);
  });

  it('shows it: dented, and then as good as new once it’s mended', () => {
    const van = buildVan();
    const places = () => {
      const all: number[] = [];
      van.root.traverse((object) => {
        if (object instanceof Mesh) all.push(...(object.geometry.getAttribute('position').array as Float32Array));
      });
      return all;
    };
    const fresh = places();
    const furthest = (now: number[]) => now.reduce((most, v, i) => Math.max(most, Math.abs(v - fresh[i]!)), 0);
    van.batter(0.3);
    const some = places();
    van.batter(1);
    const all = places();
    expect(furthest(some)).toBeGreaterThan(0.03);
    expect(furthest(all)).toBeGreaterThan(furthest(some));
    expect(furthest(all)).toBeLessThan(0.35);
    expect(all.every(Number.isFinite)).toBe(true);
    van.batter(0);
    expect(furthest(places())).toBeLessThan(1e-6);
    // What you see from the seat is bent the same.
    van.batter(1);
    van.seated(true);
    expect(furthest(places())).toBeGreaterThan(0.03);
  });

  it('shoves furniture out of its way, whatever you’ve dropped and wherever, and leaves it beside the road', () => {
    const world = open();
    watched(world);
    // Up the road a bit, and then right at the end of it, where there's a barrier to be squashed against.
    const places = [onward(world, 7), world.van] as const;
    for (const type of ['television', 'wardrobe', 'armchair', 'suitcase', 'sofa', 'floorLamp'] as const) {
      for (const [place, go, along, turn] of [[0, -1, 0.55, 0], [0, -1, 1.5, 0.6], [0, 1, -5.2, 0.3], [0, 1, -12, 1.2], [1, -1, 0.55, 0]] as const) {
        const say = `${type} ${place} ${go} ${along}`;
        const from = places[place];
        world.parkVan(from);
        const { x, z } = onVan(from, 0.15, along);
        const { id } = world.store.add(type, 0, { place: 'hands', rest: 0 });
        world.toss(id, new Vector3(x, YARD.road + 0.02, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), from.yaw + turn), 0, new Vector3());
        world.settleNow();
        const was = world.boxOf(id).low.clone();
        const driver = new Driver(world, null);
        driver.run();
        const gone = () => Math.hypot(driver.drive.x - from.x, driver.drive.z - from.z);
        const far = go > 0 ? 14 : 5;
        let [time, slowest] = [0, Infinity];
        for (; time < 14 && gone() < far; time += STEP) {
          driver.step(STEP, { go, turn: 0 });
          world.step(STEP);
          if (time > 0.6) slowest = Math.min(slowest, Math.abs(driver.speed));
        }
        expect(gone(), say).toBeGreaterThan(far - 0.1);
        expect(slowest, say).toBeGreaterThan(0.6);
        for (let t = 0; t < 2; t += STEP) {
          driver.step(STEP, { go: 0, turn: 0 });
          world.step(STEP);
        }
        world.settleNow();
        const { low, high } = world.boxOf(id);
        expect(low.y, say).toBeGreaterThan(YARD.road - 0.08);
        expect(low.y, say).toBeLessThan(0.3);
        expect(low.distanceTo(was), say).toBeGreaterThan(0.3);
        expect(Math.hypot(low.x - was.x, low.z - was.z), say).toBeLessThan(20);
        expect(outOf(vanBlock(world.van), (low.x + high.x) / 2, (low.z + high.z) / 2).away, say).toBeGreaterThan(0);
        world.vanish(id);
      }
    }
    world.free();
  });

  it('knocks small things aside too, and never loses one', () => {
    const world = open();
    watched(world);
    const from = world.van;
    const left = (['tin', 'book', 'bear', 'bottle', 'jumper'] as const).map((type, i) => {
      const { x, z } = onVan(from, -0.8 + i * 0.4, -6 - i * 0.7);
      const { id } = world.store.add(type, 0, { place: 'hands', rest: 0 });
      world.toss(id, new Vector3(x, YARD.road + 0.05, z), new Quaternion(), 0, new Vector3());
      return id;
    });
    world.settleNow();
    const driver = new Driver(world, null);
    driver.run();
    let knocked = 0;
    for (let t = 0; t < 4; t += STEP) {
      knocked += driver.step(STEP, { go: 0.6, turn: 0 }).knocked;
      world.step(STEP);
    }
    world.settleNow();
    expect(knocked).toBeGreaterThan(2);
    for (const id of left) expect(world.boxOf(id).low.y, id).toBeGreaterThan(YARD.road - 0.1);
    world.free();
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
    for (let t = 0; t < RAMMING.grabs; t += STEP) van.step(STEP, null);
    expect(van.struck(at)).toBe('through');
    // The other side is another window, and the back's only metal.
    expect(van.struck(onVan(world.van, -1.4, -3.1))).toBe('held');
    for (let i = 0; i < 20; i++) expect(van.struck(onVan(world.van, 0, 0.4))).toBe('held');
    world.free();
  });
});

describe('getting in and out', () => {
  it('leaves you standing beside the van, wherever it is along the street', () => {
    for (const [seed, region] of [[3, 'suburbs'], [7, 'suburbs'], [11, 'suburbs'], [7, 'highStreet'], [9, 'highStreet'], [1, 'estate'], [2, 'estate'], [3, 'estate'], [4, 'estate']] as const) {
      const { world } = street(RAPIER, seed, 1, region);
      const van = ride(world);
      van.arrive();
      expect(van.seated).toBe(true);
      const { left, right } = linesOf(world.plan);
      for (let t = 0; t < 12; t += STEP) {
        thumb.push = { x: Math.sin(t * 1.7) * 0.5, y: 0.45 };
        van.step(STEP, thumbs);
        if (Math.round(t / STEP) % 60) continue;
        const spot = besideVan(world);
        if (!spot) continue;
        expect(spot.x).toBeGreaterThan(left);
        expect(spot.x).toBeLessThan(right);
        expect(outOf(vanBlock(world.van), spot.x, spot.z).away, `${seed} ${t}`).toBeGreaterThan(0.25);
      }
      thumb.push = { x: 0, y: 0 };
      for (let t = 0; t < 4; t += STEP) van.step(STEP, thumbs);
      expect(van.still).toBe(true);
      expect(van.rise()).not.toBeNull();
      expect(van.seated).toBe(false);
      expect(world.vanParked).toBe(true);
      world.free();
    }
  }, 60000);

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

describe('something in your arms at the back of the van', () => {
  const UP = new Vector3(0, 1, 0);

  it('lands at your feet when it’s knocked out of them, and never on the van', () => {
    const { world } = street(RAPIER);
    const { van, store } = world;
    const feet = onVan(van, 0, 1.15);
    for (const type of ['suitcase', 'cardboardBox', 'armchair', 'floorLamp', 'tin', 'jumper'] as const) {
      for (let yaw = 0; yaw < 6.2; yaw += 0.9) {
        const { id } = store.add(type, 0, { place: 'hands', rest: 0 });
        world.spill(id, 0, new Vector3(feet.x, YARD.road, feet.z), yaw, new Quaternion().setFromAxisAngle(UP, yaw));
        world.settleNow();
        const { low, high } = world.boxOf(id);
        const [x, z] = [(low.x + high.x) / 2, (low.z + high.z) / 2];
        const say = `${type} ${yaw.toFixed(1)}`;
        expect(low.y, say).toBeLessThan(YARD.ground + 0.1);
        expect(Math.hypot(x - feet.x, z - feet.z), say).toBeLessThan(1.9);
        expect(outOf(vanBlock(van), x, z).away, say).toBeGreaterThan(-0.05);
        world.vanish(id);
      }
    }
    world.free();
  });

  it('can’t be put down on the roof, even looking from above, and comes down if it’s up there', () => {
    const { world } = street(RAPIER);
    const { van, store } = world;
    const { x, z } = onVan(van, 0, -1);
    const item = store.add('suitcase', 0, { place: 'hands', rest: 0 });
    for (const tilt of [0, 0.3, -0.3]) {
      const spot = world.spotFor(item, 0, 0, { eye: new Vector3(x, 4.4, z), way: new Vector3(tilt, -1, 0).normalize(), yaw: van.yaw, reach: 3 });
      if (spot) expect(spot.at.y).toBeLessThan(1);
    }
    world.toss(item.id, new Vector3(x, 2.6, z), new Quaternion(), 0, new Vector3());
    world.settleNow();
    expect(world.boxOf(item.id).low.y).toBeGreaterThan(1.5);
    world.squareUp();
    world.settleNow();
    const { low, high } = world.boxOf(item.id);
    expect(low.y).toBeLessThan(YARD.ground + 0.1);
    expect(outOf(vanBlock(van), (low.x + high.x) / 2, (low.z + high.z) / 2).away).toBeGreaterThan(0);
    world.free();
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

  it('takes the van out through the gate by itself, whatever your thumbs are doing', () => {
    const world = Journey.begin(7).arrive(RAPIER);
    const fence = world.plan.fence!;
    const van = ride(world);
    van.sit();
    // Sitting there does nothing, and neither does pushing.
    thumb.push = { x: 1, y: 1 };
    for (let t = 0; t < 3; t += STEP) expect(van.step(STEP, thumbs).out).toBe(false);
    expect(van.inPlace).toBe(true);
    expect(van.leave()).toBeNull();
    const shut = world.vanWay.length;
    let [out, time, sideways] = [false, 0, 0];
    for (; time < 20 && !out; time += STEP) {
      out = van.step(STEP, thumbs).out;
      sideways = Math.max(sideways, Math.abs(van.pose.x - parkedAt(world.plan).x));
      // Never through a gate that's still opening.
      if (vanBlock(van.pose).some(([, z]) => z < fence.z0 + 1)) expect(van.gateMoving).toBe(false);
    }
    expect(out).toBe(true);
    expect(world.vanWay.length).toBeLessThan(shut);
    expect(sideways).toBe(0);
    expect(time).toBeLessThan(8);
    world.free();
  });

  it('can be told to go back, and won’t drive into furniture', () => {
    const journey = Journey.begin(7);
    const world = journey.arrive(RAPIER);
    const van = ride(world);
    van.sit();
    van.leave();
    for (let t = 0; t < 4 && van.inPlace; t += STEP) van.step(STEP, thumbs);
    for (let t = 0; t < 0.6; t += STEP) van.step(STEP, thumbs);
    expect(van.inPlace).toBe(false);
    van.goBack();
    for (let t = 0; t < 10 && van.going; t += STEP) expect(van.step(STEP, thumbs).out).toBe(false);
    expect(van.inPlace).toBe(true);
    expect(van.driver.running).toBe(false);
    world.free();

    const { x, z } = parkedAt(journey.arrive(RAPIER).plan);
    const chair = journey.store.add('armchair', 0, { place: 'world', at: [x, YARD.ground + 0.001, z - 6.5], turn: [0, 0, 0, 1], rest: 0, wall: false }).id;
    const again = journey.arrive(RAPIER);
    const blocked = ride(again);
    blocked.sit();
    expect(blocked.leave()).toBe(chair);
    expect(blocked.going).toBeNull();
    again.free();
  });

  it('backs itself in coming home, shuts the gate, and stops just where it lives', () => {
    const world = Journey.begin(7).arrive(RAPIER);
    const van = ride(world);
    van.arrive();
    expect(van.within).toBe(false);
    thumb.push = { x: -1, y: 1 };
    let time = 0;
    for (; time < 25 && van.going; time += STEP) expect(van.step(STEP, thumbs).out).toBe(false);
    expect(time).toBeLessThan(9);
    for (let t = 0; t < 2; t += STEP) van.step(STEP, thumbs);
    expect(van.pose).toEqual(parkedAt(world.plan));
    expect(van.driver.running).toBe(false);
    expect(world.vanParked).toBe(true);
    expect(van.gateMoving).toBe(false);
    expect(van.rise()).not.toBeNull();
    world.free();
  });

  it('is back in its own place if you closed the game on the way in or out', () => {
    const journey = Journey.begin(7);
    const world = journey.arrive(RAPIER);
    const van = ride(world);
    van.arrive();
    for (let t = 0; t < 1; t += STEP) van.step(STEP, thumbs);
    expect(van.inPlace).toBe(false);
    van.putAway();
    expect(van.inPlace).toBe(true);
    expect(van.going).toBeNull();
    world.free();
  });
});
