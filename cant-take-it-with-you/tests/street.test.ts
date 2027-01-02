/** A thousand streets nobody has seen. Every one has to be fit to play. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { arriveAt, houseBlocks, houseOf, isUpstairs, outhouseAt, outhousesOf, windowsOf, type Plan } from '../src/house/plan';
import { typeOf, useOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { behind, UNITS } from '../src/scene/units';
import { furnish, OPENS, worthOf } from '../src/street/furnish';
import { TRAITS } from '../src/street/owners';
import { streetFrom } from '../src/street/street';
import { BODY, LEFT } from '../src/tuning';
import { furnishStreet } from '../src/world/furnish';
import { World } from '../src/world/world';
import { Chart, crowding, inHouse, walkable } from './chart';
import { unsound } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

const SEEDS = 1000;

describe('a thousand streets', () => {
  const wrong: string[] = [];
  const say = (seed: number, what: string) => void (wrong.length < 12 && wrong.push(`seed ${seed}: ${what}`));
  const streets = Array.from({ length: SEEDS }, (_, i) => {
    const { plan, kinds } = streetFrom(i + 1);
    return { seed: i + 1, plan, kinds, left: furnish(plan, kinds, i + 1, 1 + (i % 2)) };
  });
  const clean = () => expect(wrong.splice(0)).toEqual([]);

  it('has every room walkable from the van, and every front door, back door and way out', () => {
    for (const street of streets) walkable(street, say);
    clean();
  }, 120000);

  it('has nothing standing inside anything else, and everything in the room it belongs to', () => {
    for (const street of streets) crowding(street, say);
    clean();
  });

  it('has something worth stopping for in every house, and somewhere to look for it', () => {
    for (const { seed, plan, left } of streets) {
      plan.houses.forEach((_, house) => {
        const things = inHouse(plan, left, house);
        const worth = things.reduce((sum, thing) => sum + worthOf(thing), 0);
        if (worth < LEFT.worthwhile) say(seed, `house ${house} is only worth ${worth.toFixed(1)}`);
        const places = new Set(things.flatMap(({ at }) => (at.how === 'in' ? [at.unit] : []))).size;
        if (places < 6) say(seed, `house ${house} has ${places} places to look`);
      });
    }
    clean();
  });

  it('is always open at the nearest house on a first trip, and never the same way round twice', () => {
    for (const { seed, plan, left } of streets) {
      for (const i of left.locked) if (plan.doors[i]!.kind === 'gate' || left.angles[i] || left.hurt[i]! >= 1) say(seed, `door ${i} is locked and can't be`);
      if (seed % 2 === 0) continue;
      const { x } = plan.doors.filter(({ kind }) => kind === 'front').sort((a, b) => Math.abs(a.x - plan.van) - Math.abs(b.x - plan.van))[0]!;
      if (left.locked.some((i) => plan.doors[i]!.kind === 'front' && plan.doors[i]!.x === x)) say(seed, 'the nearest front door is locked');
    }
    clean();
    const looks = new Set(streets.map(({ plan }) => JSON.stringify(plan.rooms.map(({ x0, z1 }) => [x0, z1]))));
    expect(looks.size).toBe(SEEDS);
    const again = furnish(streets[6]!.plan, streets[6]!.kinds, 7, 1);
    expect(JSON.stringify(again.things.map(({ type, variation, room }) => [type, variation, room]))).toBe(JSON.stringify(streets[6]!.left.things.map(({ type, variation, room }) => [type, variation, room])));
  });

  it('has some houses that somebody got to first, and never the nearest on a first trip', () => {
    // What opens together really does.
    for (const [type, groups] of Object.entries(OPENS)) {
      const { model, drawers, variations } = typeOf(type as TypeKey);
      const { bays } = UNITS[model]!(variations[0]!.look);
      expect(groups.flat().sort(), type).toEqual(Array.from({ length: drawers! }, (_, i) => i));
      for (const group of groups) if (group.length > 1) expect(group.every((i) => behind(bays[i]!)), type).toBe(true);
      for (const [i, bay] of bays.entries()) if (!behind(bay)) expect(groups.some((group) => group.length === 1 && group[0] === i), type).toBe(true);
    }
    let [houses, seen, gone, messy, smashed, down] = [0, 0, 0, 0, 0, 0];
    for (const { seed, plan, left } of streets) {
      const windows = windowsOf(plan);
      let any = false;
      plan.houses.forEach(({ outer, rooms }, house) => {
        houses++;
        const { since } = left.owners[house]!;
        const front = plan.doors.findIndex(({ kind, x }) => kind === 'front' && x > outer.x0 && x < outer.x1);
        const broken = windows.filter(({ room }, i) => room >= rooms[0] && room < rooms[1] && left.windows[i]! & 4);
        const open = inHouse(plan, left, house).filter(({ ajar }) => ajar);
        for (const unit of open) {
          const bays = left.things.flatMap(({ at }) => (at.how === 'in' && at.unit === unit ? [at.drawer] : []));
          if (bays.some((bay) => unit.ajar![bay])) say(seed, `a drawer of the ${unit.type} was left open with things in it`);
        }
        if (broken.some(({ y, climbs }) => y || !climbs)) say(seed, `nobody could have got in by that window`);
        if (broken.length || left.hurt[front]) any = true;
        smashed += broken.length;
        down += left.hurt[front]! >= 1 ? 1 : 0;
        if (since === 'looted' || since === 'rummaged') gone++;
        if (open.length) messy++;
        if (since !== 'looted' && since !== 'rummaged' && open.length) say(seed, `house ${house} is a mess for no reason`);
        const nearest = plan.houses.every(({ gate }) => Math.abs(gate - plan.van) >= Math.abs(plan.houses[house]!.gate - plan.van));
        if (seed % 2 && nearest && (since !== 'nothing' || broken.length || left.hurt[front])) say(seed, 'somebody has been in the nearest house already');
      });
      if (any) seen++;
    }
    clean();
    expect(gone / houses).toBeGreaterThan(0.2);
    expect(gone / houses).toBeLessThan(0.33);
    expect(messy / gone).toBeGreaterThan(0.95);
    // Something to see from the road on rather more than half of streets.
    expect(seen / SEEDS).toBeGreaterThan(0.4);
    expect(seen / SEEDS).toBeLessThan(0.7);
    expect(smashed / houses).toBeGreaterThan(0.07);
    expect(down / houses).toBeGreaterThan(0.03);
  });

  it('has things in most of its sheds and greenhouses, and all of them really inside', () => {
    let [sheds, full, bare, locked, things] = [0, 0, 0, 0, 0];
    for (const { seed, plan, left } of streets) {
      const all = outhousesOf(plan);
      expect(all.length).toBe(plan.lumps.filter(({ kind }) => kind === 'shed' || kind === 'greenhouse').length);
      const inside = all.map(({ x, z }) => left.things.filter(({ at }) => at.how === 'set' && Math.abs(at.x - x) < 1.1 && Math.abs(at.z - z) < 0.9));
      for (const [i, found] of inside.entries()) {
        sheds++;
        things += found.length;
        if (found.length > 3) full++;
        if (found.length < 2) bare++;
        for (const { at, type } of found) if (at.how === 'set' && outhouseAt(plan, at.x, at.z) !== all[i]!.kind) say(seed, `a ${type} is in the wall of the ${all[i]!.kind}`);
      }
      locked += left.locked.filter((i) => plan.doors[i]!.kind === 'shed').length;
      if (left.locked.some((i) => plan.doors[i]!.kind === 'greenhouse')) say(seed, 'a greenhouse is locked');
    }
    clean();
    expect(things / sheds).toBeGreaterThan(3);
    expect(things / sheds).toBeLessThan(6);
    expect(full / sheds).toBeGreaterThan(0.3);
    expect(bare / sheds).toBeGreaterThan(0.1);
    expect(locked / sheds).toBeGreaterThan(0.12);
    expect(locked / sheds).toBeLessThan(0.35);
  });

  it('has the mix of people and the amount of food it should', () => {
    const owners = streets.flatMap(({ left }) => left.owners);
    const share = (test: (owner: (typeof owners)[number]) => boolean) => owners.filter(test).length / owners.length;
    expect(share(({ traits }) => !traits.length)).toBeCloseTo(0.5, 1);
    expect(share(({ traits }) => traits.length === 2)).toBeCloseTo(0.15, 1);
    expect(new Set(owners.flatMap(({ traits }) => traits.map(({ trait }) => trait))).size).toBe(TRAITS.length);
    // Kitchens full of food, and nearly all of it rotten.
    const food = streets.flatMap(({ left }) => left.things.filter(({ type }) => typeOf(type).use?.food || typeOf(type).variations.some(({ off }) => off)));
    const off = food.filter((thing) => !useOf(thing));
    expect(off.length / food.length).toBeGreaterThan(0.6);
    // Two or three good meals to a house.
    const meals = food.reduce((sum, thing) => sum + (useOf(thing)?.food ?? 0), 0) / owners.length / 0.3;
    expect(meals).toBeGreaterThan(1.8);
    expect(meals).toBeLessThan(3.2);
    const inFridges = food.filter(({ type }) => type === 'meat' || type === 'bread' || type === 'milk');
    expect(inFridges.length).toBeGreaterThan(owners.length);
  });

  it('has flat batteries only where they were left in something', () => {
    const packs = streets.flatMap(({ left }) => left.things.filter(({ type }) => type === 'batteries'));
    const flat = packs.filter(({ level }) => level?.charge === 0);
    expect(packs.length).toBeGreaterThan(200);
    expect(flat.filter(({ at }) => at.how !== 'in' || !typeOf(at.unit.type).slots)).toEqual([]);
  });
});

describe('a street that has really been built', () => {
  it('has everything standing safely, and next to nothing left out for want of room', () => {
    const wrong: string[] = [];
    let [planned, missing] = [0, 0];
    for (const seed of [3, 11, 29, 58]) {
      const { plan, kinds } = streetFrom(seed);
      const left = furnish(plan, kinds, seed);
      const world = new World(RAPIER, new ItemStore(), new Map(), plan, left, left.windows);
      furnishStreet(world, left.things);
      world.settleNow();
      expect(world.anyMoving).toBe(false);
      planned += left.things.length;
      missing += left.things.length - world.store.all().length;
      wrong.push(...unsound(world).map((what) => `${seed} ${what}`));
    }
    expect(wrong).toEqual([]);
    expect(missing / planned).toBeLessThan(0.03);
  }, 120000);

  it('never has a door left standing across a passage, whichever side it’s opened from and however close to it you are', () => {
    const wrong: string[] = [];
    let [opened, back] = [0, 0];
    for (const seed of [3, 5, 11]) {
      const { plan, kinds } = streetFrom(seed);
      const left = furnish(plan, kinds, seed);
      const world = new World(RAPIER, new ItemStore(), new Map(), plan, { ...left, locked: [], angles: [], hurt: [] }, left.windows);
      furnishStreet(world, left.things);
      world.settleNow();
      const walls = [houseBlocks(plan, false), houseBlocks(plan, false, 1)] as const;
      const level = (room: number) => (isUpstairs(plan, room) ? 1 : 0);
      const { x, z } = arriveAt(plan);
      const middleOf = ({ x0, x1, z0, z1 }: Plan['rooms'][number]) => [(x0 + x1) / 2, (z0 + z1) / 2] as const;
      const free = new Chart(plan, walls[0], BODY.radius, 0.08).from(x, z);
      expect(plan.rooms.every((room, r) => level(r) || free(...middleOf(room), 0.7))).toBe(true);
      plan.doors.forEach((door, i) => {
        if (door.kind === 'gate') return;
        const { y = 0 } = door;
        const storey = y > 1 ? 1 : 0;
        // From the van, or from the top of its own stairs.
        const stair = storey ? plan.stairs!.find(({ hall }) => houseOf(plan, hall) === plan.houses.findIndex(({ outer }) => door.x > outer.x0 && door.x < outer.x1))! : null;
        const landing = stair?.landing ?? 0;
        const start: [number, number] = stair ? [(stair.x0 + stair.x1) / 2, stair.to + Math.sign(stair.to - stair.from) * 0.4] : [x, z];
        for (const side of [1, -1]) {
          for (const off of [0.42, 0.75]) {
            const at = door.along === 'x' ? { x: door.x, z: door.z + side * off } : { x: door.x + side * off, z: door.z };
            world.doors.open(i, at);
            for (let t = 0; t < 30; t++) world.doors.step(1 / 30, { ...at, y }, { x: 0, z: 0 });
            if (!world.doors.isOpen(i)) {
              wrong.push(`${seed}: door ${i} won't open from ${side * off}`);
              continue;
            }
            opened++;
            if (world.doors.angles[i]! < 0) back++;
            // Only the walls and this door matter: everything else has a test of its own.
            const cutOff = (cell: number) => {
              const reached = new Chart(plan, [...walls[storey], ...world.doors.openBlocks[storey]], BODY.radius, cell).from(...start);
              return plan.rooms.flatMap((room, r) => (level(r) !== storey || (storey && houseOf(plan, r) !== houseOf(plan, landing)) || reached(...middleOf(room), 0.7) ? [] : [{ room, r }]));
            };
            cutOff(0.08).length && cutOff(0.03).forEach(({ room, r }) => {
              wrong.push(`${seed}: door ${i} opened from ${side * off} cuts off the ${room.name} (${r})`);
            });
            world.doors.shut(i);
            for (let t = 0; t < 30; t++) world.doors.step(1 / 30, { x: 999, z: 999 }, { x: 0, z: 0 });
          }
        }
      });
      world.free();
    }
    expect(wrong).toEqual([]);
    expect(opened).toBeGreaterThan(50);
    // There's still room for some of them to go the other way.
    expect(back).toBeGreaterThan(0);
  }, 60000);
});
