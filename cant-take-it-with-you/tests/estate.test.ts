/** Industrial estates: warehouses, furniture showrooms, workshops, and storage units with somebody's padlock on each. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { LUMPS, numberOf, roomOf, type Works } from '../src/house/plan';
import { TYPE_KEYS, typeOf, useOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { furnish, worthOf } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { LEFT, STOCK } from '../src/tuning';
import { furnishStreet } from '../src/world/furnish';
import { World } from '../src/world/world';
import { crowding, inHouse, walkable, type Street } from './chart';
import { unsound } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

const SEEDS = 300;

describe('hundreds of industrial estates', () => {
  const wrong: string[] = [];
  const say = (seed: number, what: string) => void (wrong.length < 12 && wrong.push(`seed ${seed}: ${what}`));
  const clean = () => expect(wrong.splice(0)).toEqual([]);
  const made = Array.from({ length: SEEDS }, (_, i) => {
    const { plan, kinds } = streetFrom(i + 1, 'estate');
    return { seed: i + 1, plan, kinds, left: furnish(plan, kinds, i + 1, 1 + (i % 2)) };
  });
  const streets: readonly Street[] = made;
  const buildings = made.flatMap(({ seed, plan, kinds, left }) =>
    plan.houses.map(({ unit, rooms }, h) => {
      const things = inHouse(plan, left, h);
      const main = things.filter(({ room }) => ['depot', 'showroom'].includes(kinds[room]!));
      return { seed, works: unit!.works, since: left.owners[h]!.since, things, main, rooms: kinds.slice(...rooms) };
    }),
  );
  const count = (things: readonly { readonly type: TypeKey }[], ...types: TypeKey[]) => things.filter(({ type }) => types.includes(type)).length;
  const middling = (numbers: readonly number[]) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)]!;

  it('can be walked all over from the van', () => {
    // Each takes about a third of a second, so not all of them.
    for (const street of streets.slice(0, 120)) walkable(street, say);
    clean();
  }, 120000);

  it('has nothing standing inside anything else, or in front of a shutter', () => {
    for (const street of streets) {
      crowding(street, say);
      const { seed, plan, left } = street;
      for (const lump of plan.lumps) {
        const room = roomOf(plan, lump);
        if (room < 0) continue;
        const [long, high, deep] = LUMPS[lump.kind];
        const [wx, wz] = lump.turn ? [deep / 2, long / 2] : [long / 2, deep / 2];
        const { x0, x1, z0, z1, high: roof = 2.5 } = plan.rooms[room]!;
        if (lump.x - wx < x0 || lump.x + wx > x1 || lump.z - wz < z0 || lump.z + wz > z1 || high > roof) say(seed, `the ${lump.kind} goes through the wall`);
        for (const { type, at } of left.things) if (at.how === 'stand' && Math.abs(at.x - lump.x) < wx && Math.abs(at.z - lump.z) < wz) say(seed, `a ${type} in the ${lump.kind}`);
      }
      for (const door of plan.doors) {
        if (door.kind !== 'shutter' || numberOf(plan, door)) continue;
        for (const { type, at, room } of left.things) if (room >= 0 && at.how === 'stand' && typeOf(type).kind === 'furniture' && Math.abs(at.x - door.x) < door.width / 2 && at.z > door.z && at.z < door.z + 1) say(seed, `a ${type} behind the shutter`);
      }
    }
    clean();
  });

  it('has something worth stopping for in every building, and somewhere open to start with', () => {
    for (const { seed, plan, left } of streets) {
      plan.houses.forEach((_, h) => {
        if (inHouse(plan, left, h).reduce((sum, thing) => sum + worthOf(thing), 0) < LEFT.worthwhile) say(seed, `nothing much in ${h}`);
      });
      for (const i of left.locked) if (plan.doors[i]!.kind === 'gate' || left.angles[i] || left.hurt[i]! >= 1) say(seed, `door ${i} is locked and can't be`);
    }
    clean();
  });

  it('has every sort of building, each with what it’s for', () => {
    const holds: Readonly<Record<Works, [many: number, ...types: TypeKey[]]>> = {
      warehouse: [7, 'palletRack'],
      showroom: [12, 'sofa', 'armchair', 'recliner', 'bed', 'bedside', 'diningTable', 'chair', 'coffeeTable', 'beanBag', 'desk', 'bookcase', 'wardrobe', 'chest', 'blanketBox', 'floorLamp', 'rug'],
      workshop: [3, 'workbench', 'toolChest', 'toolbox', 'palletRack'],
      storage: [0],
    };
    for (const [works, [many, ...types]] of Object.entries(holds) as [Works, [number, ...TypeKey[]]][]) {
      const all = buildings.filter((each) => each.works === works);
      expect(all.length, works).toBeGreaterThan(SEEDS / 3);
      if (many) expect(middling(all.map(({ main }) => count(main, ...types))), works).toBeGreaterThanOrEqual(many);
    }
    const tools = buildings.filter(({ works }) => works === 'workshop').map(({ things }) => count(things, 'hammer', 'spanner', 'screwdriver', 'crowbar', 'sledgehammer', 'boltCutters'));
    expect(middling(tools)).toBeGreaterThan(4);
  });

  it('padlocks most of the storage units, leaves one or two, and has somebody’s whole life in nearly all of them', () => {
    let [units, locked, empty] = [0, 0, 0];
    for (const { seed, plan, kinds, left } of made) {
      plan.doors.forEach((door, i) => {
        const number = numberOf(plan, door);
        if (!number) return;
        units++;
        const room = kinds.findIndex((kind, r) => kind === `unit${number}` && plan.rooms[r]!.x0 < door.x + 0.2 && plan.rooms[r]!.x1 > door.x - 0.2 && plan.rooms[r]!.z0 < door.z + 0.2 && plan.rooms[r]!.z1 > door.z - 0.2);
        const many = left.things.filter((thing) => thing.room === room).length;
        if (many < 2) empty++;
        const shut = left.locked.includes(i);
        if (shut) locked++;
        if (shut && !many) say(seed, `unit ${number} is padlocked with nothing in it`);
        if (left.hurt[i]) say(seed, `unit ${number} has been broken`);
      });
    }
    clean();
    expect(units).toBeGreaterThan(SEEDS);
    expect(locked / units).toBeGreaterThan(0.55);
    expect(locked / units).toBeLessThan(0.85);
    expect(empty / units).toBeLessThan(0.3);
  });

  it('only packs furniture flat as a whole set of boxes', () => {
    let sets = 0;
    for (const { seed, left } of streets) {
      const flat = left.things.filter(({ type }) => type === 'flatBox');
      for (const { part } of flat) {
        if (!part) say(seed, 'a flat box with nothing said about it');
        else if (part.n === 1) sets++;
      }
      for (const thing of left.things) if (thing.part && thing.type !== 'flatBox') say(seed, `a ${thing.type} that's part of something`);
    }
    clean();
    expect(sets).toBeGreaterThan(SEEDS / 2);
  });

  it('never has more than a phone can take, or anybody could want', () => {
    for (const { seed, left } of streets) if (left.things.length > 1500) say(seed, `${left.things.length} things`);
    clean();
    // Days of food and water to be had, between all of it. It's scarce, and most of it is behind somebody's padlock.
    const sum = (stuff: 'food' | 'water') => middling(streets.map(({ left }) => left.things.reduce((all, thing) => all + (useOf(thing)?.[stuff] ?? 0), 0)));
    expect(sum('food') / 0.3).toBeLessThan(17);
    expect(sum('food') / 0.3).toBeGreaterThan(1.5);
    for (const type of ['generator', 'espresso', 'console', 'handheld', 'jukebox', 'pinball'] as const) expect(streets.filter(({ left }) => count(left.things, type) > 1).length / SEEDS, type).toBeLessThan(0.12);
    expect(middling(streets.map(({ left }) => count(left.things, 'jerrycan')))).toBeLessThanOrEqual(STOCK.most.jerrycan ?? 3);
  });

  it('has things you’d hardly ever find in a house or a shop', () => {
    const others = (['suburbs', 'highStreet'] as const).flatMap((region) => Array.from({ length: 80 }, (_, i) => {
      const { plan, kinds } = streetFrom(i + 1, region);
      return furnish(plan, kinds, i + 1, 2).things;
    }));
    const often = (list: readonly (readonly { readonly type: TypeKey }[])[], type: TypeKey) => list.filter((things) => count(things, type)).length / list.length;
    const here = streets.map(({ left }) => left.things);
    const only = TYPE_KEYS.filter((type) => often(here, type) > 0.1 && often(others, type) < often(here, type) / 5);
    expect(only.length, only.join()).toBeGreaterThanOrEqual(15);
    for (const type of ['palletRack', 'neonSign', 'bicycle', 'punchbag', 'planter', 'recliner', 'boltCutters', 'surfboard', 'trafficLight', 'tableFootball'] as const) expect(often(here, type), type).toBeGreaterThan(0.1);
  });
});

describe('an industrial estate that has really been built', () => {
  it('has everything standing safely, and next to nothing left out for want of room', () => {
    const wrong: string[] = [];
    let [planned, missing] = [0, 0];
    const lost: string[] = [];
    for (const seed of [1, 2, 3, 6]) {
      const { plan, kinds } = streetFrom(seed, 'estate');
      const left = furnish(plan, kinds, seed);
      const store = new ItemStore();
      const world = new World(RAPIER, store, new Map(), plan, left, left.windows);
      furnishStreet(world, left.things);
      world.settleNow();
      expect(world.anyMoving).toBe(false);
      planned += left.things.length;
      missing += left.things.length - store.all().length;
      wrong.push(...unsound(world).map((what) => `${seed} ${what}`));
      for (const { id, part } of store.all()) if (part && !store.get(id).part) lost.push(id);
    }
    expect(wrong).toEqual([]);
    expect(lost).toEqual([]);
    expect(missing / planned).toBeLessThan(0.05);
  }, 120000);
});
