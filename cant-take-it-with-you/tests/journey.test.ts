import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Quaternion, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { arriveAt, HOME, houseAt, linesOf, roomAt, STOREY, storeyOf, waysOf, type Region } from '../src/house/plan';
import { footprintOf, packable, TYPE_KEYS, typeOf, type TypeKey } from '../src/items/catalogue';
import { planDrop } from '../src/items/packing';
import { drawerOf, siteOf, type Item, type Location, type Space } from '../src/items/store';
import { Journey } from '../src/journey';
import { walkTo } from '../src/player/walk';
import { makeRng } from '../src/rng';
import { forget, Keeper, readHome, type Person, type Shelf } from '../src/save';
import { UNITS } from '../src/scene/units';
import { furnish } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { BODY, GRIDS, LEFT, LIFE } from '../src/tuning';
import { World } from '../src/world/world';
import { unsound } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

/** Out of the house and into the street. */
function setOut(seed = 7, bound: Region = 'suburbs'): { journey: Journey; world: World } {
  const journey = Journey.begin(seed);
  journey.bound = bound;
  journey.leave(journey.arrive(RAPIER));
  return { journey, world: journey.arrive(RAPIER) };
}

const find = (journey: Journey, type: Item['type'], where = 'world') => {
  const item = journey.store.all().find((i) => i.type === type && i.location.place === where && (i.location.place !== 'world' || siteOf(i.location) === 'street'));
  if (!item) throw new Error(`No ${type}`);
  return item;
};

/** The first way something fits in a grid, or null. */
function room(journey: Journey, id: string, space: Space): Location | null {
  const footprint = footprintOf(journey.store.get(id).type, space === 'backpack');
  const grid = GRIDS[space];
  for (const turned of [false, true]) {
    for (let col = 0; col < grid.cols; col++) {
      for (let row = 0; row < grid.rows; row++) {
        const plan = planDrop(grid, journey.store.packedIn(space), { id, footprint, turned }, col + 0.5, row + 0.5, null);
        if (plan.kind === 'fit') return { place: 'grid', space, ...plan.spot };
      }
    }
  }
  return null;
}

const ids = (journey: Journey) => journey.store.all().map(({ id }) => id).sort();
/** What everything is and where, apart from what's in the open. */
const kept = (journey: Journey) => new Map(journey.store.all().map(({ id, type, variation, location }) => [id, JSON.stringify([type, variation, location])]));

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
const person: Person = { x: 0.7, z: 1.2, yaw: 0.4, pitch: -0.1 };
const write = (journey: Journey, world: World, shelf: Shelf, at = person) =>
  new Keeper(shelf, { main: () => journey.save(world, at), lately: () => journey.lately(at, []), shapes: journey.shapes, heaps: journey.heaps }).write();

describe('home on the first day', () => {
  it('is empty but for a mattress and the kitchen', () => {
    const journey = Journey.begin(1);
    const world = journey.arrive(RAPIER);
    expect(world.items().filter(({ type }) => !typeOf(type).fixed).map(({ type }) => type)).toEqual(['mattress']);
    expect(world.items()).toHaveLength(HOME.fitted.length + 1);
    expect(world.anyMoving).toBe(false);
  });
});

describe('a street', () => {
  it('has everything standing safely and nothing inside anything else, whatever is in the drawers', () => {
    for (const seed of [7, 8]) {
      const { world, journey } = setOut(seed);
      expect(world.anyMoving).toBe(false);
      world.settleNow();
      expect(unsound(world), `seed ${seed}`).toEqual([]);
      expect(journey.store.all().length).toBeGreaterThan(300);
      world.free();
    }
  });

  it('has nothing lying about that belongs in a drawer, unless somebody turned the place over', () => {
    // Shoes by the door, slippers by the bed, a letter on the mat, and what somebody took off and left there.
    const left = ['shoes', 'slippers', 'runningShoes', 'letter', 'newspaper', 'umbrella', 'sock', 'shirt', 'jumper', 'towel', 'teaTowel'];
    // Things people keep on the floor.
    const kept = ['wateringCan', 'cricketBat', 'crowbar', 'cone', 'divingHelmet', 'gnome', 'birdcage', 'jerrycan', 'campingStove', 'lantern', 'canister', 'extensionLead', 'console', 'controller', 'cartridge', 'duck'];
    // And what a child does.
    const toys = ['pudge', 'folk', 'fieldToy', 'doll', 'fenling', 'hero', 'dinosaur', 'cityMonster', 'mecha', 'saucer', 'toyGun', 'toySword', 'plaything', 'comic'];
    for (const seed of [7, 8]) {
      const { world } = setOut(seed);
      const floor = world.items().filter(({ type, location }) => packable(type) && location.at[1] < 0.02 && roomAt(world.plan, location.at[0], location.at[2]) >= 0);
      const { plan, kinds } = streetFrom(seed * 31 + 7919);
      const { owners } = furnish(plan, kinds, seed * 31 + 7919, 1);
      const odd = plan.houses.map((_, house) => floor.filter(({ type, location: { at } }) => houseAt(plan, at[0], at[2]) === house && !left.includes(type) && !kept.includes(type) && !(toys.includes(type) && ['spare', 'box'].includes(kinds[roomAt(plan, at[0], at[2], at[1])]!))).map(({ type }) => type));
      owners.forEach(({ since }, house) => {
        if (since === 'looted' || since === 'rummaged') expect(odd[house]!.length).toBeLessThanOrEqual(LEFT.strewn[since][1]);
        else expect(odd[house], `${seed} ${house}`).toEqual([]);
      });
      expect(floor.length).toBeLessThan(30);
      world.free();
    }
  });

  it('has something in nearly every container, and different things on every trip', () => {
    const inside = (seed: number) => {
      const { journey } = setOut(seed);
      const units = journey.store.all().filter(({ type, location }) => typeOf(type).drawers && location.place === 'world' && siteOf(location) === 'street');
      expect(units.length).toBeGreaterThan(28);
      let bare = 0;
      for (const { id, type } of units) {
        expect(UNITS[typeOf(type).model]).toBeDefined();
        const drawers = Array.from({ length: typeOf(type).drawers! }, (_, i) => journey.store.inContainer(drawerOf(id, i)).length);
        if (!drawers.some(Boolean)) bare++;
      }
      expect(bare / units.length).toBeLessThan(0.05);
      return journey.store.all().filter(({ location }) => location.place === 'container').map(({ type, variation }) => `${type}${variation}`).join();
    };
    expect(inside(7)).not.toBe(inside(8));
    expect(inside(7)).toBe(inside(7));
  });

  it('has a way to walk to every room and up to everything that opens', () => {
    const { journey, world } = setOut();
    const { plan } = world;
    // Somebody has to get through the locked ones first.
    for (const i of world.doors.locked) world.doors.force(i, { x: plan.doors[i]!.x, z: plan.doors[i]!.z - 1 });
    // Open every door from outside or the hall, as you'd have to.
    for (const [i, { x, z, y, along, into }] of plan.doors.entries()) {
      const [dx, dz] = along === 'x' ? [0, into] : [into, 0];
      const at = { x: x - dx * 0.8, z: z - dz * 0.8, y };
      world.doors.open(i, at);
      for (let t = 0; t < 60; t++) world.doors.step(1 / 60, at, { x: dx, z: dz });
    }
    expect(plan.doors.every((_, i) => world.doors.isOpen(i))).toBe(true);
    const step = 0.1;
    const { left, right, far } = linesOf(plan);
    const back = Math.max(...plan.houses.map(({ plot }) => plot.z1));
    const { x, z } = arriveAt(plan);
    const walks = (x: number, z: number, storey: 0 | 1) => {
      const been = new Set(['0,0']);
      const queue: [number, number][] = [[0, 0]];
      const spots: { x: number; z: number }[] = [];
      for (const [i, k] of queue) {
        const [ax, az] = [x + i * step, z + k * step];
        spots.push({ x: ax, z: az });
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const name = `${i + di},${k + dk}`;
          const [bx, bz] = [ax + di * step, az + dk * step];
          if (been.has(name) || bx < left || bx > right || bz < far || bz > back) continue;
          // A little wider than you are, so that nowhere's a squeeze.
          const to = walkTo(world.grounds[storey], ax, az, bx, bz, BODY.radius + 0.03);
          if (Math.hypot(to.x - bx, to.z - bz) > 0.02) continue;
          been.add(name);
          queue.push([i + di, k + dk]);
        }
      }
      return spots;
    };
    const below = walks(x, z, 0);
    const stairs = plan.stairs ?? [];
    for (const { x0, x1, from, to } of stairs) expect(Math.min(...below.map((s) => Math.hypot(s.x - (x0 + x1) / 2, s.z - from + Math.sign(to - from) * 0.4)))).toBeLessThan(0.15);
    const above = stairs.flatMap(({ x0, x1, from, to }) => walks((x0 + x1) / 2, to + Math.sign(to - from) * 0.45, 1));
    for (const { name, x0, x1, z0, z1, y } of plan.rooms) {
      expect((y ? above : below).filter((s) => s.x > x0 && s.x < x1 && s.z > z0 && s.z < z1).length, `${name} at ${x0}`).toBeGreaterThan(name === 'bathroom' || name === 'box' ? 12 : 40);
    }
    for (const { id, type, location } of world.items()) {
      if (!typeOf(type).drawers) continue;
      const { low, high } = world.boxOf(id);
      const out = new Vector3(0, 0, 0.7).applyQuaternion(new Quaternion(...location.turn));
      const front = { x: (low.x + high.x) / 2 + out.x, z: (low.z + high.z) / 2 + out.z };
      expect(Math.min(...(storeyOf(low.y + 0.1) ? above : below).map((s) => Math.hypot(s.x - front.x, s.z - front.z))), id).toBeLessThan(0.7);
    }
    expect(journey.site).toBe('street');
  });

  it('has doors that open for you at home, and wait to be opened anywhere else', () => {
    const journey = Journey.begin(7);
    const tried = (world: World) =>
      world.plan.doors.map(({ x, z, y = 0, along }, i) => {
        const at = along === 'x' ? { x, z: z - 0.8, y } : { x: x - 0.8, z, y };
        const going = along === 'x' ? { x: 0, z: 1.4 } : { x: 1.4, z: 0 };
        world.doors.unlock(i);
        const was = world.doors.isShut(i);
        for (let t = 0; t < 60; t++) world.doors.step(1 / 60, at, going);
        const itself = world.doors.isOpen(i);
        if (!itself) expect(world.doors.open(i, at)).toBeNull();
        for (let t = 0; t < 60; t++) world.doors.step(1 / 60, at, { x: 0, z: 0 });
        expect(world.doors.isOpen(i)).toBe(true);
        return was ? [itself] : [];
      }).flat();
    const home = journey.arrive(RAPIER);
    expect(new Set(tried(home))).toEqual(new Set([true]));
    journey.leave(home);
    expect(new Set(tried(journey.arrive(RAPIER)))).toEqual(new Set([false]));
  });

  it('says what’s stopping a door, and a lock’s one of them', () => {
    const journey = Journey.begin(7);
    journey.leave(journey.arrive(RAPIER));
    const { doors, plan } = journey.arrive(RAPIER);
    const index = plan.doors.findIndex(({ kind }, i) => kind === 'front' && doors.isShut(i));
    const at = { x: plan.doors[index]!.x, z: plan.doors[index]!.z - 1 };
    doors.lock(index);
    expect(doors.open(index, at)).toBe('locked');
    doors.step(1 / 60, at, { x: 0, z: 0 });
    expect(doors.isShut(index)).toBe(true);
  });

  it('lets you walk through every door, both ways, and out to the van', () => {
    const stuck: string[] = [];
    for (const seed of [0, 7, 11]) {
      const journey = Journey.begin(seed);
      const first = journey.arrive(RAPIER);
      if (seed) journey.leave(first);
      const { plan } = seed ? journey.arrive(RAPIER) : first;
      // Stairs aren't a doorway: `tests/stairs.test.ts` goes up those.
      for (const way of waysOf(plan).filter(({ well }) => !well)) {
        for (const from of [-1, 1]) {
          // The same house again, with every door shut.
          const world = new World(RAPIER, journey.store, journey.shapes, plan);
          const [dx, dz] = way.along === 'x' ? [0, 1] : [1, 0];
          const { y } = way;
          let at = { x: way.x + dx * from * 1.05, z: way.z + dz * from * 1.05, y };
          const going = { x: -dx * from * BODY.walkSpeed, z: -dz * from * BODY.walkSpeed };
          let blocker: string | null = null;
          for (let i = 0; i < 180; i++) {
            // At home they see to themselves.
            const shut = seed ? world.doors.walkedAt(at, going) : -1;
            if (shut >= 0) blocker = world.doors.open(shut, at) ?? blocker;
            blocker = world.doors.step(1 / 60, at, going).blocker ?? blocker;
            at = { ...walkTo(world.groundAt(y), at.x, at.z, at.x + going.x / 60, at.z + going.z / 60, BODY.radius), y };
          }
          const past = -from * (dx * (at.x - way.x) + dz * (at.z - way.z));
          if (past < 0.5) stuck.push(`${seed} door ${way.door} from ${from}: ${past.toFixed(2)}, ${blocker}`);
        }
      }
      const { x, z } = arriveAt(plan);
      expect(z).toBeGreaterThan(linesOf(plan).back + BODY.radius);
      expect(Math.abs(x - plan.van)).toBeLessThan(1.5);
    }
    expect(stuck).toEqual([]);
  }, 60000);
});

describe('a trip', () => {
  it('brings home what was packed, and loses only what was left', () => {
    const { journey, world } = setOut();
    const [chest, sofa, armchair, bed] = [find(journey, 'chest'), find(journey, 'sofa'), find(journey, 'armchair'), find(journey, 'bed')];
    const inside = journey.store.all().filter(({ location }) => location.place === 'container' && location.container.startsWith(`${chest.id}/`));
    expect(inside.length).toBeGreaterThan(5);
    world.remove(chest.id, room(journey, chest.id, 'van')!);
    world.remove(sofa.id, room(journey, sofa.id, 'van')!);
    world.remove(bed.id, { place: 'hands', rest: 0 });
    // Out on the pavement is still left behind.
    world.toss(armchair.id, new Vector3(0.7, 0.1, -6), new Quaternion(), 0, new Vector3());
    const jumper = find(journey, 'shirt', 'container');
    journey.store.move({ [jumper.id]: room(journey, jumper.id, 'backpack')! });

    const before = kept(journey);
    const wereHome = journey.store.inWorld('home').map(({ id }) => id);
    const can = find(journey, 'jerrycan', 'grid').id;
    const on = journey.store.worn().map(({ id }) => id);
    expect(on).toHaveLength(4);
    const gone = journey.leave(world);
    const after = kept(journey);
    expect([...gone, ...after.keys()].sort()).toEqual([...before.keys()].sort());
    expect(new Set([...gone, ...after.keys()]).size).toBe(before.size);
    for (const [id, was] of after) expect(was, id).toBe(before.get(id));
    expect([...after.keys()].sort()).toEqual([...wereHome, ...on, can, chest.id, sofa.id, bed.id, jumper.id, ...inside.map(({ id }) => id)].filter((id, i, all) => all.indexOf(id) === i).sort());
    expect(gone).toContain(armchair.id);
    expect(journey.site).toBe('home');
    expect(journey.person).toBeNull();
    const back = journey.arrive(RAPIER);
    expect(back.anyMoving).toBe(false);
    expect(back.items().map(({ id }) => id).sort()).toEqual(wereHome.sort());
  });

  it('never duplicates or loses anything, over a lot of careless trips', () => {
    const rng = makeRng(99);
    const pick = <T,>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
    const journey = Journey.begin(21);
    let world = journey.arrive(RAPIER);
    let made = 0;
    for (let leg = 0; leg < 6; leg++) {
      const { store } = journey;
      for (let i = 0; i < 160; i++) {
        const item = pick(store.all());
        const { location } = item;
        if (typeOf(item.type).fixed || (location.place === 'world' && siteOf(location) !== world.site)) continue;
        const total = store.all().length;
        const units = world.items().filter(({ type }) => typeOf(type).drawers);
        const unit = pick(units);
        const to = pick<Location | null>([
          room(journey, item.id, 'van'),
          room(journey, item.id, 'backpack'),
          { place: 'hands', rest: 0 },
          { place: 'container', container: drawerOf(unit.id, Math.floor(rng() * typeOf(unit.type).drawers!)) },
        ]);
        if (!to) continue;
        try {
          if (location.place === 'world') world.remove(item.id, to);
          else if (rng() < 0.2) world.toss(item.id, new Vector3(...world.plan.safe).setY(0.8 + rng()), new Quaternion(), 0, new Vector3());
          else store.move({ [item.id]: to });
        } catch {
          // Refused, which must leave everything as it was.
        }
        expect(store.all().length).toBe(total);
        for (const { type } of store.packedIn('backpack').map(({ id }) => store.get(id))) expect(packable(type)).toBe(true);
      }
      const before = ids(journey);
      const doomed = new Set(store.all().filter(({ id }) => {
        const { location } = store.outermost(id);
        return location.place === 'world' && siteOf(location) === 'street';
      }).map(({ id }) => id));
      const from = journey.site;
      const gone = journey.leave(world);
      world.free();
      expect(new Set(gone)).toEqual(from === 'street' ? doomed : new Set());
      const left = ids(journey);
      expect([...left, ...gone].sort()).toEqual(before);
      world = journey.arrive(RAPIER);
      const fresh = ids(journey).filter((id) => !left.includes(id));
      if (journey.site === 'home') expect(fresh).toEqual([]);
      // Names are never used twice, not even those of things long gone.
      const numbers = fresh.map((id) => Number(id.split('-')[1]));
      if (numbers.length) expect(Math.min(...numbers)).toBeGreaterThan(made);
      made = Math.max(made, ...ids(journey).map((id) => Number(id.split('-')[1])));
      // Nothing is inside something that isn't there.
      for (const { id } of journey.store.all()) expect(() => journey.store.outermost(id)).not.toThrow();
    }
    expect(journey.trips).toBe(3);
  }, 60000);

  it('takes furniture in the van and never in the backpack', () => {
    const { journey, world } = setOut();
    for (const type of TYPE_KEYS.filter((key) => !typeOf(key).fixed)) {
      const { id } = journey.store.add(type, 0, { place: 'hands', rest: 0 });
      const inVan = room(journey, id, 'van');
      expect(inVan, `${type} in an empty van`).not.toBeNull();
      journey.store.move({ [id]: inVan! });
      const spot = room(journey, id, 'backpack') ?? { place: 'grid', space: 'backpack', col: 0, row: 1, turned: false };
      const move = () => journey.store.move({ [id]: spot });
      if (packable(type)) expect(move).not.toThrow();
      else expect(move, type).toThrow();
      journey.store.discard(id);
    }
    const cupboard = world.items().find(({ type }) => typeOf(type).fixed)!;
    expect(() => journey.store.move({ [cupboard.id]: { place: 'hands', rest: 0 } })).toThrow();
    expect(() => journey.store.move({ [cupboard.id]: { place: 'grid', space: 'van', col: 0, row: 0, turned: false } })).toThrow();
  });

  it('has room for a sofa, a wardrobe and a grandfather clock, with gaps to fill', () => {
    const { journey, world } = setOut();
    world.remove(find(journey, 'sofa').id, room(journey, find(journey, 'sofa').id, 'van')!);
    for (const type of ['wardrobe', 'longcase'] as const) {
      const { id } = journey.store.add(type, 0, { place: 'hands', rest: 0 });
      journey.store.move({ [id]: room(journey, id, 'van')! });
    }
    const used = journey.store.packedIn('van').reduce((sum, { footprint: { cols, rows } }) => sum + cols * rows, 0);
    expect(GRIDS.van.cols * GRIDS.van.rows - used).toBeGreaterThan(20);
  });
});

describe('tools', () => {
  it('are somewhere in most streets', () => {
    for (const tool of ['screwdriver', 'spanner', 'crowbar'] as const) {
      let found = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const { plan, kinds } = streetFrom(seed);
        if (furnish(plan, kinds, seed, 1).things.some(({ type }) => type === tool)) found++;
      }
      expect(found, tool).toBeGreaterThan(24);
    }
  });

  it('take furniture apart into boxes where it stood, and put it back together', () => {
    const streets = [setOut(), setOut(7, 'highStreet'), setOut(8, 'highStreet'), setOut(9, 'estate'), setOut(10, 'estate')];
    const inStreet = ({ journey }: { journey: Journey }, type: TypeKey) => journey.store.all().some((item) => item.type === type && item.location.place === 'world' && siteOf(item.location) === 'street');
    for (const type of TYPE_KEYS.filter((key) => typeOf(key).apart)) {
      const { journey, world } = streets.find((street) => inStreet(street, type)) ?? streets[0]!;
      const { store } = journey;
      const was = find(journey, type);
      for (let i = 0; i < (typeOf(type).drawers ?? 0); i++) for (const { id } of store.inContainer(drawerOf(was.id, i))) store.discard(id);
      const { low, high } = world.boxOf(was.id);
      const total = store.all().length;
      const boxes = world.takeApart(was.id);
      world.settleNow();
      expect(boxes.length, type).toBe(typeOf(type).apart!.boxes);
      expect(store.all().length).toBe(total - 1 + boxes.length);
      for (const id of boxes) {
        const box = world.boxOf(id);
        const up = box.low.y - storeyOf(low.y + 0.1) * STOREY;
        expect(up, `${type} ${id}`).toBeGreaterThan(-0.01);
        expect(up, `${type} ${id}`).toBeLessThan(0.8);
        // Near where it was, and not in the next room.
        const middle = box.low.clone().add(box.high).multiplyScalar(0.5);
        expect(middle.distanceTo(low.clone().add(high).multiplyScalar(0.5).setY(middle.y)), `${type} ${id}`).toBeLessThan(1.4);
        expect(room(journey, id, 'van'), 'a box goes in the van').not.toBeNull();
      }
      const set = world.setOf(boxes[0]!);
      expect(set.missing).toEqual([]);
      expect([...set.ids].sort()).toEqual([...boxes].sort());
      const made = world.putTogether(set.ids);
      expect(store.get(made)).toMatchObject({ type, variation: was.variation, location: { place: 'hands' } });
      expect(store.all().length).toBe(total);
      store.discard(made);
    }
  });

  it('can’t put something together while part of it is somewhere else', () => {
    const { journey, world } = setOut();
    const [, second] = world.takeApart(find(journey, 'bed').id);
    world.settleNow();
    world.remove(second!, room(journey, second!, 'van')!);
    const other = world.items().find(({ type }) => type === 'flatBox')!;
    expect(world.setOf(other.id).missing).toEqual([2]);
  });
});

describe('a day', () => {
  it('has one trip in it: you’re back in the late afternoon, and can’t go again until morning', () => {
    for (const [out, back] of [[8, LIFE.homeBy], [13, LIFE.homeBy], [18.5, 18.5 + LIFE.driveHours * 2]] as const) {
      const journey = Journey.begin(7);
      const { life } = journey;
      life.hours = out;
      expect(journey.rested).toBe(true);
      let world = journey.arrive(RAPIER);
      journey.leave(world);
      world.free();
      world = journey.arrive(RAPIER);
      life.wounds = 1;
      const was = life.health;
      journey.leave(world);
      world.free();
      expect(life.hour).toBeCloseTo(back);
      // The rest of the day makes you hungry, and that's all it does.
      expect(was - life.health).toBeLessThan(LIFE.bleedPerHour * LIFE.driveHours + 1e-6);
      expect(journey.rested).toBe(false);
      life.sleep();
      expect(life.hour).toBeCloseTo(LIFE.wakeHour);
      expect(journey.rested).toBe(true);
    }
  });

  it('is still over if the game’s been closed since', () => {
    const journey = Journey.begin(7);
    for (let i = 0; i < 2; i++) {
      const world = journey.arrive(RAPIER);
      journey.leave(world);
      world.free();
    }
    const world = journey.arrive(RAPIER);
    const shelf = new Box();
    write(journey, world, shelf);
    world.free();
    expect(Journey.from(readHome(shelf)!).rested).toBe(false);
  });
});

describe('fresh food', () => {
  it('is rarer the longer you’ve been at it, and never quite gone', () => {
    const good = [1, 4, 8, 14].map((trip) => {
      let found = 0;
      for (let seed = 1; seed <= 150; seed++) {
        const { plan, kinds } = streetFrom(seed);
        found += furnish(plan, kinds, seed, trip).things.filter(({ type, variation }) => typeOf(type).variations[variation]!.goes).length;
      }
      return found;
    });
    for (let i = 1; i < good.length; i++) expect(good[i]!, good.join()).toBeLessThan(good[i - 1]! * 0.8);
    expect(good.at(-1)).toBeGreaterThan(0);
  });
});

describe('saving a trip', () => {
  it('comes back to the street exactly as it was left', () => {
    const { journey, world } = setOut();
    const chair = find(journey, 'chair');
    world.remove(chair.id, { place: 'grid', space: 'van', col: 0, row: 0, turned: true });
    const cushion = find(journey, 'cushion');
    world.toss(cushion.id, new Vector3(0.7, 1, 1.5), new Quaternion(), 0, new Vector3());
    world.settleNow();
    const front = world.plan.doors.findIndex(({ kind }, i) => kind === 'front' && !world.doors.isLocked(i) && !world.doors.isBroken(i));
    const { x, z } = world.plan.doors[front]!;
    world.doors.open(front, { x, z: z - 1 });
    for (let i = 0; i < 90; i++) world.doors.step(1 / 60, { x, z: z - 1 }, { x: 0, z: 1.4 });
    expect(world.doors.isOpen(front)).toBe(true);
    world.windows.draw(0, !world.windows.isDrawn(0));
    journey.heaps.set('cabinet-1/0', [['letter-9', 0.1, 0.02, 1]]);
    const shelf = new Box();
    write(journey, world, shelf);

    const again = Journey.from(readHome(shelf)!);
    const back = again.arrive(RAPIER);
    expect(again.site).toBe('street');
    expect(again.trips).toBe(1);
    expect(again.person).toEqual(person);
    expect(back.anyMoving).toBe(false);
    expect(kept(again)).toEqual(kept(journey));
    expect(back.doors.angles).toEqual(world.doors.angles);
    expect(back.windows.save()).toEqual(world.windows.save());
    expect(again.heaps).toEqual(journey.heaps);
    // A third of a megabyte is plenty. Phones allow five for everything at this address.
    expect([...shelf.things.values()].reduce((sum, { length }) => sum + length, 0)).toBeLessThan(330000);

    // And then home, which leaves nothing of the street in storage.
    again.leave(back);
    const home = again.arrive(RAPIER);
    const keeper = new Keeper(shelf, { main: () => again.save(home, person), lately: () => again.lately(person, []), shapes: again.shapes, heaps: again.heaps }, readHome(shelf));
    keeper.write();
    const names = [...shelf.things.keys()];
    expect(names.filter((name) => name.includes('/shape/')).every((name) => again.store.has(name.split('/').pop()!))).toBe(true);
    expect(names).not.toContain('cant-take-it-with-you/drawer/cabinet-1/0');
    expect(kept(Journey.from(readHome(shelf)!))).toEqual(kept(again));
    forget(shelf);
    expect(shelf.length).toBe(0);
  });

  it('only remembers where you were standing if you’re still in the same place', () => {
    const journey = Journey.begin(5);
    const world = journey.arrive(RAPIER);
    const shelf = new Box();
    const at = { x: 1, z: 1, yaw: 0, pitch: 0 };
    const keeper = new Keeper(shelf, { main: () => journey.save(world, at), lately: () => journey.lately(at, []), shapes: journey.shapes, heaps: journey.heaps });
    keeper.write();
    const main = shelf.getItem('cant-take-it-with-you/save');
    at.x = 1.8;
    keeper.touchPerson();
    keeper.step(1);
    // Walking about doesn't write everything out again.
    expect(shelf.getItem('cant-take-it-with-you/save')).toBe(main);
    expect(readHome(shelf)!.person.x).toBe(1.8);
    shelf.setItem('cant-take-it-with-you/person', JSON.stringify({ x: 9, z: 9, yaw: 0, pitch: 0, site: 'street' }));
    expect(readHome(shelf)!.person.x).toBe(1);
  });

  it('opens a home saved before there was a street, and fits its kitchen', () => {
    const old = Journey.begin(5);
    const world = old.arrive(RAPIER);
    for (const { id, type } of world.items()) if (typeOf(type).fixed) world.discard(id);
    const mug = old.store.add('mug', 0, { place: 'hands', rest: 0 });
    // Where the worktop used to be one flat piece, there's a sink now.
    old.store.move({ [mug.id]: { place: 'world', at: [7.04, 0.9, 2.38], turn: [0, 0, 0, 1], rest: 0, wall: false } });
    const shelf = new Box();
    write(old, world, shelf);
    const saved = JSON.parse(shelf.getItem('cant-take-it-with-you/save')!) as Record<string, unknown>;
    for (const name of ['site', 'trips', 'doors', 'found']) delete saved[name];
    shelf.setItem('cant-take-it-with-you/save', JSON.stringify(saved));

    const journey = Journey.from(readHome(shelf)!);
    const home = journey.arrive(RAPIER);
    home.settleNow();
    expect(journey.site).toBe('home');
    expect(home.items().filter(({ type }) => typeOf(type).fixed)).toHaveLength(HOME.fitted.length);
    const rests = home.boxOf(mug.id).low.y;
    expect(rests).toBeGreaterThan(0.6);
    expect(rests).toBeLessThan(0.85);
    // Only once.
    write(journey, home, shelf);
    expect(Journey.from(readHome(shelf)!).arrive(RAPIER).items()).toHaveLength(home.items().length);
  });
});
