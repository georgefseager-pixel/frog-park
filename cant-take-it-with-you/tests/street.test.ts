/** A thousand streets nobody has seen. Every one has to be fit to play. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { arriveAt, houseBlocks, houseOf, isUpstairs, linesOf, outhouseAt, outhousesOf, waysOf, windowsOf, type Plan } from '../src/house/plan';
import { typeOf, useOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { behind, UNITS } from '../src/scene/units';
import { outOf, type Block } from '../src/player/walk';
import { outlineOf, type Rect } from '../src/street/floor';
import { furnish, OPENS, worthOf, type Furnishing, type Thing } from '../src/street/furnish';
import { TRAITS } from '../src/street/owners';
import { streetFrom } from '../src/street/street';
import { BODY, LEFT } from '../src/tuning';
import { furnishStreet } from '../src/world/furnish';
import { World } from '../src/world/world';
import { unsound } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

const SEEDS = 1000;

/** A plan drawn on squares: 1 is somewhere you can stand. */
class Chart {
  readonly cols: number;
  readonly rows: number;
  readonly cells: Uint8Array;
  readonly x0: number;
  readonly z0: number;

  constructor(plan: Plan, blocks: readonly Block[], radius: number, readonly cell: number) {
    const CELL = cell;
    const { left, right, far } = linesOf(plan);
    const back = Math.max(...plan.houses.map(({ plot }) => plot.z1));
    [this.x0, this.z0] = [left - 1, far - 1];
    this.cols = Math.ceil((right + 1 - this.x0) / CELL);
    this.rows = Math.ceil((back + 1 - this.z0) / CELL);
    this.cells = new Uint8Array(this.cols * this.rows).fill(1);
    for (const block of blocks) {
      const [xs, zs] = [block.map(([x]) => x), block.map(([, z]) => z)];
      const [a, b] = [this.#col(Math.min(...xs) - radius), this.#col(Math.max(...xs) + radius) + 1];
      const [c, d] = [this.#row(Math.min(...zs) - radius), this.#row(Math.max(...zs) + radius) + 1];
      for (let row = Math.max(0, c); row <= Math.min(this.rows - 1, d); row++) {
        for (let col = Math.max(0, a); col <= Math.min(this.cols - 1, b); col++) {
          const at = row * this.cols + col;
          if (this.cells[at] && outOf(block, this.x0 + (col + 0.5) * CELL, this.z0 + (row + 0.5) * CELL).away < radius) this.cells[at] = 0;
        }
      }
    }
  }
  #col = (x: number) => Math.floor((x - this.x0) / this.cell);
  #row = (z: number) => Math.floor((z - this.z0) / this.cell);

  /** Everywhere that can be walked to from here. */
  from(x: number, z: number): (x: number, z: number, near?: number) => boolean {
    const { cols, rows, cells } = this;
    const seen = new Uint8Array(cells.length);
    const start = this.#row(z) * cols + this.#col(x);
    const queue = [start];
    seen[start] = 1;
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i]!;
      const col = at % cols;
      for (const next of [col > 0 ? at - 1 : -1, col < cols - 1 ? at + 1 : -1, at - cols, at + cols]) {
        if (next < 0 || next >= cols * rows || seen[next] || !cells[next]) continue;
        seen[next] = 1;
        queue.push(next);
      }
    }
    return (px, pz, near = 0.25) => {
      const reach = Math.ceil(near / this.cell);
      for (let dr = -reach; dr <= reach; dr++) for (let dc = -reach; dc <= reach; dc++) if (seen[(this.#row(pz) + dr) * cols + this.#col(px) + dc]) return true;
      return false;
    };
  }
}

const shapeOf = ({ type, at }: Thing) => {
  const [wide, high, deep] = typeOf(type).size;
  return at.how === 'stand' ? { x: at.x, z: at.z, face: at.face, wide, deep, high } : null;
};
function corners(thing: Thing): Block {
  const { x, z, face, wide, deep } = shapeOf(thing)!;
  const [s, c] = [Math.sin((face * Math.PI) / 180), Math.cos((face * Math.PI) / 180)];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a! * wide * c + b! * deep * s) / 2, z + (-a! * wide * s + b! * deep * c) / 2]);
}
const inTheWay = (thing: Thing) => {
  const { kind, walkOn } = typeOf(thing.type);
  return thing.at.how === 'stand' && kind === 'furniture' && !walkOn;
};
const inHouse = (plan: Plan, { things }: Furnishing, house: number) => things.filter(({ room }) => houseOf(plan, room) === house);

describe('a thousand streets', () => {
  const wrong: string[] = [];
  const say = (seed: number, what: string) => void (wrong.length < 12 && wrong.push(`seed ${seed}: ${what}`));
  const streets = Array.from({ length: SEEDS }, (_, i) => {
    const { plan, kinds } = streetFrom(i + 1);
    return { seed: i + 1, plan, kinds, left: furnish(plan, kinds, i + 1, 1 + (i % 2)) };
  });
  const clean = () => expect(wrong.splice(0)).toEqual([]);

  it('has every room walkable from the van, and every front door, back door and way out', () => {
    // Coarsely to begin with, and again more carefully wherever that finds something.
    const check = ({ seed, plan, left }: (typeof streets)[number], cell: number, say: (seed: number, what: string) => void) => {
      const standing = left.things.filter(inTheWay);
      const chart = (storey: 0 | 1) => new Chart(plan, [...houseBlocks(plan, true, storey), ...standing.filter(({ room }) => isUpstairs(plan, room) === (storey === 1)).map(corners)], BODY.radius, cell);
      const { x, z } = arriveAt(plan);
      const reached = chart(0).from(x, z);
      const above = plan.stairs?.length ? chart(1) : null;
      // Up the stairs, and everywhere there is to go from the top of them.
      const up = new Map((plan.stairs ?? []).map(({ landing, x0, x1, from, to }) => {
        const way = Math.sign(to - from);
        if (!reached((x0 + x1) / 2, from - way * 0.4)) say(seed, `no way to the stairs up to room ${landing}`);
        return [houseOf(plan, landing), above!.from((x0 + x1) / 2, to + way * 0.4)] as const;
      }));
      plan.rooms.forEach((room, i) => {
        // Somewhere near the middle, wherever that happens to be clear.
        if (!(isUpstairs(plan, i) ? up.get(houseOf(plan, i))! : reached)((room.x0 + room.x1) / 2, (room.z0 + room.z1) / 2, 0.9)) say(seed, `no way to the ${room.name} (${i})`);
      });
      plan.houses.forEach(({ rooms }, house) => {
        // Standing on both sides of each way out.
        const outs = waysOf(plan).filter(({ a, b }) => [a, b].some((r) => r < 0) && [a, b].some((r) => r >= rooms[0] && r < rooms[1]));
        const doors = outs.filter(({ x: dx, z: dz, along }) => [-0.6, 0.6].every((off) => (along === 'x' ? reached(dx, dz + off) : reached(dx + off, dz))));
        const windows = windowsOf(plan).filter(({ room, climbs, y, along, x: wx, z: wz, out }) => {
          if (!climbs || y || room < rooms[0] || room >= rooms[1]) return false;
          return [0.65, -0.65].every((off) => (along === 'x' ? reached(wx, wz + off * out, 0.55) : reached(wx + off * out, wz, 0.55)));
        });
        if (!doors.length) say(seed, `house ${house} can't be entered`);
        if (doors.length + windows.length < 2) say(seed, `house ${house} has ${doors.length} doors and ${windows.length} windows to leave by`);
        if (doors.length !== outs.length) say(seed, `house ${house} has a door that's blocked`);
      });
      // And into the sheds and greenhouses, up to the bench.
      for (const { kind, x: sx, z: sz } of outhousesOf(plan)) if (!reached(sx, sz - 0.1, 0.1)) say(seed, `the ${kind} can't be got into`);
    };
    for (const street of streets) {
      let doubts = 0;
      check(street, 0.16, () => doubts++);
      if (doubts) check(street, 0.07, say);
    }
    clean();
  }, 120000);

  it('has nothing standing inside anything else, and everything in the room it belongs to', () => {
    for (const { seed, plan, left } of streets) {
      for (const { room, side, from, to } of plan.counters) {
        const { x0, x1, z0, z1 } = plan.rooms[room]!;
        const [low, high] = side === 'left' || side === 'right' ? [z0, z1] : [x0, x1];
        if (from < low - 0.001 || to > high + 0.001) say(seed, `the worktop in room ${room} goes through the wall`);
      }
      const standing = left.things.filter((thing) => thing.at.how === 'stand' && typeOf(thing.type).kind === 'furniture' && !typeOf(thing.type).under);
      const boxes = standing.map((thing) => ({ thing, rect: outlineOf(shapeOf(thing)!) }));
      const meet = (a: Rect, b: Rect) => a.x0 < b.x1 - 0.003 && a.x1 > b.x0 + 0.003 && a.z0 < b.z1 - 0.003 && a.z1 > b.z0 + 0.003;
      for (let i = 0; i < boxes.length; i++) {
        const { thing, rect } = boxes[i]!;
        const { x0, x1, z0, z1 } = plan.rooms[thing.room]!;
        if (rect.x0 < x0 || rect.x1 > x1 || rect.z0 < z0 || rect.z1 > z1) say(seed, `${thing.type} goes through a wall`);
        for (let j = i + 1; j < boxes.length; j++) {
          const other = boxes[j]!;
          if (other.thing.room !== thing.room || !meet(rect, other.rect)) continue;
          // Chairs go a little way under tables.
          if ([thing.type, other.thing.type].sort().join() === 'chair,diningTable') continue;
          say(seed, `${thing.type} and ${other.thing.type} share a place in room ${thing.room}`);
        }
      }
    }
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
        const storey = y ? 1 : 0;
        // From the van, or from the top of its own stairs.
        const stair = storey ? plan.stairs!.find(({ hall }) => houseOf(plan, hall) === plan.houses.findIndex(({ outer }) => door.x > outer.x0 && door.x < outer.x1))! : null;
        const landing = stair?.landing ?? 0;
        const start: [number, number] = stair ? [(stair.x0 + stair.x1) / 2, stair.to + Math.sign(stair.to - stair.from) * 0.4] : [x, z];
        for (const side of [1, -1]) {
          for (const off of [0.42, 0.75]) {
            const at = door.along === 'x' ? { x: door.x, z: door.z + side * off } : { x: door.x + side * off, z: door.z };
            const going = door.along === 'x' ? { x: 0, z: -side * 1.45 } : { x: -side * 1.45, z: 0 };
            for (let t = 0; t < 30; t++) world.doors.step(1 / 30, { ...at, y }, t < 3 ? going : { x: 0, z: 0 });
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
