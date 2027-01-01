import RAPIER from '@dimforge/rapier3d-compat';
import { Color } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import './canvas';
import { TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { inGarden } from '../src/house/plan';
import { Journey } from '../src/journey';
import { NEW_BODY } from '../src/life/body';
import { forget, Keeper, readHome, type Shelf } from '../src/save';
import { Sky } from '../src/scene/sky';
import { LIFE, NOISE_METRES, SKY_HOURS } from '../src/tuning';
import { carryNoise, dropNoise, Impacts, stepNoise } from '../src/world/noise';
import { Horde, type Told } from '../src/zombies/horde';
import type { SavedZombie } from '../src/zombies/mind';
import { furnish } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { makeRng } from '../src/rng';

beforeAll(() => RAPIER.init());

class Box implements Shelf {
  readonly things = new Map<string, string>();
  get length() {
    return this.things.size;
  }
  key = (i: number) => [...this.things.keys()][i] ?? null;
  getItem = (name: string) => this.things.get(name) ?? null;
  setItem = (name: string, value: string) => void this.things.set(name, value);
  removeItem = (name: string) => void this.things.delete(name);
}

const person = { x: 18, z: -5.7, yaw: 0.4, pitch: -0.1 };
function out(seed = 7, trips = 1) {
  const journey = Journey.begin(seed);
  let world = journey.arrive(RAPIER);
  for (let i = 0; i < trips * 2 - 1; i++) {
    journey.leave(world);
    world.free();
    world = journey.arrive(RAPIER);
  }
  return { journey, world };
}

describe('noise', () => {
  it('goes further the heavier a thing is, as the design doc says', () => {
    const [chair, sofa, bed] = [typeOf('chair').weight, typeOf('sofa').weight, typeOf('bed').weight];
    expect(carryNoise(chair)).toBeCloseTo(4, 0);
    expect(carryNoise(bed)).toBe(12);
    expect(dropNoise(chair, 2.5)).toBeGreaterThan(3);
    expect(dropNoise(chair, 2.5)).toBeLessThan(5);
    expect(dropNoise(sofa, 2.5)).toBeGreaterThanOrEqual(14);
    for (const make of [carryNoise, (kg: number) => dropNoise(kg, 2.5)]) {
      for (let kg = 1; kg < 90; kg++) expect(make(kg)).toBeGreaterThanOrEqual(make(kg - 1));
    }
    // Nothing at all is silent.
    for (const type of TYPE_KEYS) expect(dropNoise(typeOf(type).weight, 2.5), type).toBeGreaterThanOrEqual(NOISE_METRES.drop.least);
  });

  it('is less when you take care', () => {
    expect(stepNoise(0.5, false, null)).toBeLessThan(stepNoise(1.45, false, null));
    expect(stepNoise(3.1, true, null)).toBe(NOISE_METRES.run);
    expect(dropNoise(40, 0.3)).toBeLessThan(dropNoise(40, 2.5) / 2);
  });

  it('comes once from each thing that lands', () => {
    const impacts = new Impacts();
    const hits: number[] = [];
    let [y, speed] = [1, 0];
    for (let i = 0; i < 120; i++) {
      speed += 9.81 / 60;
      y = Math.max(0, y - speed / 60);
      if (y === 0) speed = 0;
      const hit = impacts.moved('tin', y, 1 / 60);
      if (hit !== null) hits.push(hit);
    }
    expect(hits).toHaveLength(1);
    expect(hits[0]).toBeGreaterThan(3.5);
  });
});

describe('the light', () => {
  it('goes from day to night and back without a jump, and is never too dark to see by', () => {
    const level = (hour: number) => {
      const sky = new Sky(hour);
      const { r, g, b } = new Color().copy(sky.above).multiplyScalar(sky.glow);
      return { glow: r * 0.3 + g * 0.6 + b * 0.1, sun: sky.sunShare, tint: sky.tint.g };
    };
    let was = level(0);
    for (let hour = 0; hour <= 24; hour += 0.05) {
      const now = level(hour % 24);
      for (const name of ['glow', 'sun', 'tint'] as const) expect(Math.abs(now[name] - was[name]), `${name} at ${hour}`).toBeLessThan(0.06);
      expect(now.glow).toBeGreaterThan(0.1);
      was = now;
    }
    expect(level(SKY_HOURS.night).sun).toBeLessThan(level(12).sun / 5);
  });
});

describe('locked doors', () => {
  it('never leave you without a way in on a first trip, and turn up all over after that', () => {
    for (const first of [true, false]) {
      let [fronts, shutOut, houses] = [0, 0, 0];
      for (let seed = 1; seed <= 60; seed++) {
        const { plan, kinds } = streetFrom(seed);
        const { locked } = furnish(plan, kinds, seed, first ? 1 : 2);
        const each = plan.doors.flatMap(({ kind, x }, i) => (kind === 'front' ? [{ i, far: Math.abs(x - plan.van) }] : []));
        const nearest = each.reduce((best, one) => (one.far < best.far ? one : best));
        if (first) expect(locked, `seed ${seed}`).not.toContain(nearest.i);
        houses += each.length;
        fronts += each.filter(({ i }) => locked.includes(i)).length;
        shutOut += plan.houses.filter(({ outer }) => plan.doors.every(({ kind, x }, i) => kind === 'inside' || inGarden(kind) || x < outer.x0 || x > outer.x1 || locked.includes(i))).length;
      }
      // Enough that you look for another way in, and not so many that you can't get going.
      expect(fronts / houses).toBeGreaterThan(0.2);
      expect(shutOut / houses).toBeGreaterThan(0.1);
      expect(shutOut / houses).toBeLessThan(0.5);
    }
  });
});

describe('closing the game', () => {
  const zombies: SavedZombie[] = [{ at: [19.4, -5.7, -1.57], look: 2, nature: 0.5, goal: [18, -5.7], after: true }, { at: [10, -6, 0], look: 4, nature: 0.2, down: true, hurt: 1.1 }];

  it('keeps how you are, who is about, and how the doors and windows are', () => {
    const { journey, world } = out(3);
    Object.assign(journey.life, { food: 0.31, water: 0.2, health: 0.44, wounds: 2, hours: 43.7 });
    world.doors.shut(2);
    for (let i = 0; i < 90; i++) world.doors.step(1 / 60, { x: 99, z: 99 }, { x: 0, z: 0 });
    world.doors.lock(2);
    const inside = world.plan.doors.findIndex(({ kind }, i) => kind === 'inside' && i > 2);
    world.doors.shut(inside);
    for (let i = 0; i < 90; i++) world.doors.step(1 / 60, { x: 99, z: 99 }, { x: 0, z: 0 });
    for (let i = 0; i < 40; i++) world.doors.strike(inside, { x: 0, z: -9 });
    world.windows.draw(1, !world.windows.isDrawn(1));
    world.windows.smash(3);
    const shelf = new Box();
    new Keeper(shelf, { main: () => journey.save(world, person, zombies), lately: () => journey.lately(person, zombies), shapes: journey.shapes, heaps: journey.heaps }).write();
    const again = Journey.from(readHome(shelf)!);
    expect(again.life.save()).toEqual(journey.life.save());
    expect(again.zombies).toEqual(zombies);
    const back = again.arrive(RAPIER);
    expect(back.doors.locked).toEqual(world.doors.locked);
    expect(back.doors.locked).toContain(2);
    expect(back.doors.hurts).toEqual(world.doors.hurts);
    expect(back.doors.isBroken(inside)).toBe(true);
    expect(back.windows.save()).toEqual(world.windows.save());
    expect(back.windows.isBroken(3)).toBe(true);
    world.free();
    back.free();
  });

  it('never costs you anything, even with one that has hold of you', () => {
    const { journey, world } = out(3);
    let [grabs, bites] = [0, 0];
    const told: Told = { grab: () => ++grabs > 0, bite: () => bites++, cry: () => {}, thump: () => {} };
    const horde = new Horde(world, makeRng(1), told, zombies.slice(0, 1));
    const you = { ...person, dark: false, busy: false, held: false };
    for (let i = 0; i < 600 && horde.zombies[0]!.mood !== 'hold'; i++) horde.step(1 / 60, you);
    for (let i = 0; i < 40; i++) horde.step(1 / 60, you);
    expect(grabs).toBe(1);
    const shelf = new Box();
    new Keeper(shelf, { main: () => journey.save(world, person, horde.save()), lately: () => journey.lately(person, horde.save()), shapes: journey.shapes, heaps: journey.heaps }).write();
    const again = Journey.from(readHome(shelf)!);
    const later = new Horde(world, makeRng(1), told, again.zombies!);
    expect(again.life.health).toBe(1);
    // It has to get hold of you again, and nothing bites straight away.
    for (let i = 0; i < 60; i++) later.step(1 / 60, you);
    expect(bites).toBe(0);
    world.free();
  });

  it('writes what has just happened to you at once', () => {
    const { journey, world } = out(3);
    const shelf = new Box();
    const keeper = new Keeper(shelf, { main: () => journey.save(world, person), lately: () => journey.lately(person, []), shapes: journey.shapes, heaps: journey.heaps });
    keeper.write();
    journey.life.hurt('bite', 0);
    keeper.now();
    const { body } = readHome(shelf)!;
    expect(body!.health).toBeCloseTo(1 - LIFE.bite, 2);
    expect(body!.wounds).toBe(1);
    world.free();
  });

  it('opens homes from before any of this, fed and well', () => {
    const { journey, world } = out(3);
    const shelf = new Box();
    new Keeper(shelf, { main: () => journey.save(world, person), lately: () => journey.lately(person, []), shapes: journey.shapes, heaps: journey.heaps }).write();
    for (const name of ['save', 'person']) {
      const { body: _b, zombies: _z, locked: _l, trips, ...old } = JSON.parse(shelf.getItem(`cant-take-it-with-you/${name}`)!) as Record<string, unknown>;
      shelf.setItem(`cant-take-it-with-you/${name}`, JSON.stringify(name === 'save' ? { ...old, trips } : old));
    }
    const again = Journey.from(readHome(shelf)!);
    expect(again.life.save()).toEqual(NEW_BODY);
    expect(again.zombies).toEqual([]);
    expect(again.person).toEqual(person);
    expect(again.store.save()).toEqual(journey.store.save());
    world.free();
  });
});

describe('dying', () => {
  it('wipes this game and nothing else, and nothing writes it back', () => {
    const { journey, world } = out(3);
    const shelf = new Box();
    shelf.setItem('another-game/save', 'keep me');
    shelf.setItem('cant-take-it', 'not ours either');
    const keeper = new Keeper(shelf, { main: () => journey.save(world, person), lately: () => journey.lately(person, []), shapes: journey.shapes, heaps: journey.heaps });
    keeper.write();
    expect(shelf.length).toBeGreaterThan(3);
    keeper.stop();
    forget(shelf);
    keeper.touch();
    keeper.step(5);
    keeper.now();
    keeper.write();
    expect([...shelf.things.keys()].sort()).toEqual(['another-game/save', 'cant-take-it']);
    world.free();
  });

  it('never happens at the wheel', () => {
    const { journey, world } = out(3);
    Object.assign(journey.life, { food: 0, water: 0, health: 0.03 });
    journey.leave(world);
    expect(journey.life.dead).toBe(false);
    world.free();
  });
});
