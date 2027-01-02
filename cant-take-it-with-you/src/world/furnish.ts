/** What's in each place when you first see it. */
import { Quaternion, Vector3 } from 'three';
import { solidOf } from '../art/shapes';
import { BOOT, carOf, footOf, houseOf, offWall } from '../house/plan';
import { typeOf, type TypeKey } from '../items/catalogue';
import { RACKS } from '../items/racks';
import { drawerOf, type Item } from '../items/store';
import type { Rng } from '../rng';
import { bootFor } from '../street/boots';
import type { Thing } from '../street/furnish';
import { isSpread, type World } from './world';

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);

/** Nobody needs to know where it is to the nearest atom. */
const tidy = (v: number) => Math.round(v * 1e5) / 1e5 + 0;

/** Something new, on its way to a place of its own. Not in the hands: you might be carrying something already. */
function fresh(world: World, type: TypeKey, variation: number, rest: number): Item {
  const site = world.site === 'home' ? {} : { site: world.site };
  return world.store.add(type, variation, { place: 'world', at: [0, -0.9, 0], turn: [0, 0, 0, 1], rest, wall: false, ...site });
}

type Where = { readonly x: number; readonly z: number; readonly face?: number; readonly from?: number; readonly rest?: number };

/** Lowers something onto whatever's below, facing `face` degrees round from the street side. */
export function lower(world: World, type: TypeKey, variation: number, { x, z, face = 0, from = 0.6, rest = 0 }: Where): Item {
  const turn = new Quaternion().setFromAxisAngle(UP, (face * Math.PI) / 180);
  const at = new Vector3(x, from, z);
  const item = fresh(world, type, variation, rest);
  if (isSpread(type, rest)) {
    world.toss(item.id, at, turn, rest, new Vector3());
    return item;
  }
  const posed = world.posedFor(item, rest);
  at.y -= world.solids.sweep(posed, at, turn, DOWN, 4) - 0.0004;
  world.place(item.id, { at, turn, posed, wall: false, stable: true }, rest);
  return item;
}

/** Kitchen units and the rest of what's built in, wherever they aren't already. They never move. In the plan's order. */
export function fit(world: World): Item[] {
  const { fitted, name } = world.plan;
  const site = name === 'home' ? {} : { site: name };
  return fitted.map(({ type, variation, x, z, face, y = 0 }) => {
    const key = type as TypeKey;
    const turn = new Quaternion().setFromAxisAngle(UP, (face * Math.PI) / 180);
    const { low } = world.posedFor({ id: '', type: key, variation }, 0);
    // The plan says where its back is.
    const at = new Vector3(0, 0, -low.z).applyQuaternion(turn).add(new Vector3(x, y + 0.0004, z));
    const there = world.items().find((item) => item.type === key && Math.hypot(item.location.at[0] - at.x, item.location.at[1] - at.y, item.location.at[2] - at.z) < 0.05);
    if (there) return there;
    const unit = world.store.add(key, variation, { place: 'world', at: [tidy(at.x), tidy(at.y), tidy(at.z)], turn: [turn.x, turn.y, turn.z, turn.w], rest: 0, wall: false, ...site });
    world.appear(unit);
    return unit;
  });
}

/** The boot of each car that hasn't got one yet, by the car's place in the plan. They're locked, and there's nothing in them. */
export function fitBoots(world: World): Map<number, Item> {
  const { lumps, name } = world.plan;
  const site = name === 'home' ? {} : { site: name };
  const there = world.items().filter(({ type }) => type === 'carBoot');
  return new Map(lumps.flatMap((lump, index): [number, Item][] => {
    if (lump.kind !== 'car') return [];
    const variation = bootFor(lump);
    const { x, z, yaw } = carOf(lump);
    const turn = new Quaternion().setFromAxisAngle(UP, yaw);
    // So that what's drawn lines up with the car exactly, wherever the middle of it turns out to be.
    const moved = new Vector3().setFromMatrixPosition(solidOf('carBoot', variation).fit).add(world.posedFor({ id: '', type: 'carBoot', variation }, 0).offset);
    const at = new Vector3(0, 0, -BOOT.deep).sub(moved).applyQuaternion(turn).add(new Vector3(x, footOf(lump), z));
    const own = there.find(({ location }) => Math.hypot(location.at[0] - at.x, location.at[2] - at.z) < 0.05);
    if (own) return [[index, own]];
    const item = world.store.add('carBoot', variation, { place: 'world', at: [tidy(at.x), tidy(at.y), tidy(at.z)], turn: [0, tidy(turn.y), 0, tidy(turn.w)], rest: 0, wall: false, ...site });
    world.store.mark(item.id, { locked: true });
    world.appear(item);
    return [[index, item]];
  }));
}

/** Home on the first day: an empty house, with a mattress on the floor. */
export function furnishHome(world: World): void {
  fit(world);
  lower(world, 'mattress', 0, { x: 1.32, z: -1.1, face: 4 });
}

/** How steep a fall a cushion gets, so that it leans however it lands. */
const LET_GO = 0.03;
/** How far into something else a thing can be before there's no room for it. */
const SQUEEZE = 0.008;

/**
 * Puts everything in a street where `street/furnish.ts` said it was. Anything that doesn't fit after all,
 * once its real shape is known, isn't there, and nor is what was on it or in it.
 */
export function furnishStreet(world: World, things: readonly Thing[]): void {
  const { store } = world;
  const units = fit(world);
  const backs = fitBoots(world);
  const made = new Map<Thing, Item>();
  /** How far along each shelf has been filled. */
  const along = new Map<string, number>();

  const facingOf = (item: Item): { at: Vector3; turn: Quaternion; face: number } | null => {
    const { location } = store.get(item.id);
    if (location.place !== 'world') return null;
    const turn = new Quaternion(...location.turn);
    return { at: new Vector3(...location.at), turn, face: (2 * Math.atan2(turn.y, turn.w) * 180) / Math.PI };
  };
  /** Takes it away again if it's in the way of something, or wouldn't stay where it is. */
  const kept = (item: Item, { slack = SQUEEZE, loose = false } = {}): Item | null => {
    if (world.loose.has(item.id)) return item;
    const { location } = store.get(item.id);
    if (location.place !== 'world') return null;
    const hit = world.solids.overlap(world.posedFor(item, location.rest, location.wall), new Vector3(...location.at).add(new Vector3(0, 0.002, 0)), new Quaternion(...location.turn), true, (tag) => tag.id === item.id);
    if (!(hit && hit.deep > slack) && (loose || world.steadyNow(item.id))) return item;
    world.vanish(item.id);
    return null;
  };
  /** Sets something down by the middle of the space it takes. */
  const set = ({ type, variation }: Thing, x: number, z: number, face: number, from: number, rest: number): Item | null => {
    const turn = (face * Math.PI) / 180;
    // Cloth has no middle but its own.
    const posed = typeOf(type).cloth ? null : world.posedFor({ id: '', type, variation }, rest);
    const [dx, dz] = posed ? [(posed.low.x + posed.high.x) / 2, (posed.low.z + posed.high.z) / 2] : [0, 0];
    const at = { x: x - (dx * Math.cos(turn) + dz * Math.sin(turn)), z: z - (-dx * Math.sin(turn) + dz * Math.cos(turn)) };
    return lower(world, type, variation, { ...at, face, from, rest });
  };

  for (const thing of things) {
    const { type, variation, at: spot } = thing;
    const floor = world.plan.rooms[thing.room]?.y ?? 0;
    let item: Item | null = null;
    if (spot.how === 'fitted') item = units[spot.index] ?? null;
    else if (spot.how === 'boot') {
      item = backs.get(spot.index) ?? null;
      if (item && !thing.locked) store.mark(item.id, { locked: null }, true);
    }
    else if (spot.how === 'stand') {
      const cloth = !!typeOf(type).cloth;
      item = set(thing, spot.x, spot.z, spot.face, floor + (cloth ? 0.12 : 0.05), spot.rest ?? 0);
      if (!typeOf(type).under) item = kept(item!);
    } else if (spot.how === 'set') {
      item = kept(set(thing, spot.x, spot.z, spot.face, floor + spot.from, spot.rest)!);
    } else if (spot.how === 'on') {
      const under = made.get(spot.under);
      const place = under && facingOf(under);
      if (!place) continue;
      const { low, high } = world.posedFor(under, 0);
      const middle = new Vector3((low.x + high.x) / 2 + spot.across, 0, (low.z + high.z) / 2 + spot.out).applyQuaternion(place.turn).add(place.at);
      item = kept(set(thing, middle.x, middle.z, place.face + spot.turn, world.boxOf(under.id).high.y + 0.3, spot.rest)!, { loose: spot.leans ?? false });
      if (item && spot.leans) {
        const { at, turn } = facingOf(item)!;
        world.solids.remove(item.id);
        world.toss(item.id, at.setY(at.y + LET_GO), turn, spot.rest, new Vector3());
      }
    } else if (spot.how === 'hang') {
      item = kept(hangUp(world, thing, spot), { loose: true });
    } else if (spot.how === 'shelf') {
      const unit = made.get(spot.unit);
      const place = unit && facingOf(unit);
      if (!place) continue;
      const key = `${unit.id}/${spot.level}`;
      const { from, to, levels, out } = RACKS[unit.type]!;
      const across = along.get(key) ?? from;
      const { low, high } = world.posedFor({ id: '', type, variation }, spot.rest);
      const wide = high.x - low.x;
      if (across + wide > to) continue;
      const on = new Vector3(across + wide / 2, 0, out).applyQuaternion(place.turn).add(place.at);
      item = kept(set(thing, on.x, on.z, place.face, floor + levels[spot.level]! + 0.012, spot.rest)!);
      along.set(key, across + wide + spot.gap);
    } else {
      const unit = made.get(spot.unit);
      if (unit) item = store.add(type, variation, { place: 'container', container: drawerOf(unit.id, spot.drawer) });
    }
    if (item) made.set(thing, item);
    if (item && thing.ajar) store.leave(item.id, thing.ajar);
    if (item && thing.level) store.mark(item.id, { level: thing.level }, true);
    if (item && thing.part) store.mark(item.id, { part: thing.part }, true);
  }
}

/** Puts something up on a wall, or on the chimney breast. */
export function hangUp(world: World, { type, variation }: Thing, { room, side, along, y }: Extract<Thing['at'], { how: 'hang' }>): Item {
  const { plan } = world;
  const item = fresh(world, type, variation, 0);
  const out = offWall(plan.rooms[room]!, side, along, along, y, y, 0, 0).at;
  const turn = new Quaternion().setFromAxisAngle(UP, ({ front: 0, back: 180, left: 90, right: 270 }[side] * Math.PI) / 180);
  const posed = world.posedFor(item, 0, true);
  const at = new Vector3(...out).add(new Vector3(0, 0, 0.0004).applyQuaternion(turn));
  const chimney = plan.houses[houseOf(plan, room)]!.chimney;
  if (chimney && room === chimney.room && side === chimney.side && Math.abs(along - chimney.z) < chimney.width / 2) at.x += side === 'left' ? chimney.depth : -chimney.depth;
  world.place(item.id, { at, turn, posed, wall: true, stable: true }, 0);
  return item;
}

/** Which way up a book is with its spine out. */
const UPRIGHT = 2;

/** Fills the shelves of a bookcase from the bottom up, left to right. A number is how many books, stood on end. */
export function shelve(world: World, unit: Item, rng: Rng, shelves: readonly (readonly (TypeKey | number)[])[]): void {
  const { location } = world.store.get(unit.id);
  if (location.place !== 'world') return;
  const turn = new Quaternion(...location.turn);
  const facing = (2 * Math.atan2(turn.y, turn.w) * 180) / Math.PI;
  const { from, to, levels, out } = RACKS[unit.type]!;
  shelves.forEach((row, i) => {
    let across = from;
    const add = (type: TypeKey, rest: number, gap: number) => {
      const variation = Math.floor(rng() * typeOf(type).variations.length);
      const { low, high } = world.posedFor({ id: '', type, variation }, rest);
      const wide = high.x - low.x;
      if (across + wide > to) return;
      const at = new Vector3(across + wide / 2 - (low.x + high.x) / 2, 0, out).applyQuaternion(turn).add(new Vector3(...location.at));
      lower(world, type, variation, { x: at.x, z: at.z, face: facing, from: levels[i]! + 0.012, rest });
      across += wide + gap;
    };
    row.forEach((what) => {
      if (typeof what === 'number') {
        for (let n = 0; n < what; n++) add('book', UPRIGHT, 0.0015);
        across += 0.05 + rng() * 0.05;
      } else add(what, 0, 0.04 + rng() * 0.06);
    });
  });
}
