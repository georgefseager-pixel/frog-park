/** What's in each place when you first see it. */
import { Quaternion, Vector3 } from 'three';
import { LAVATORY, offWall, type Plan, type Side } from '../house/plan';
import { typeOf, type TypeKey } from '../items/catalogue';
import { drawerOf, type Item } from '../items/store';
import { fillContainer, type ContentKind } from '../rummage/fill';
import type { Rng } from '../rng';
import { FOLDED, isSpread, SPREAD, type World } from './world';

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);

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

/** Kitchen units and the rest of what's built in, wherever they aren't already. They never move. */
export function fit(world: World): void {
  const { fitted, name } = world.plan;
  const site = name === 'home' ? {} : { site: name };
  for (const { type, variation, x, z, face } of fitted) {
    const key = type as TypeKey;
    const turn = new Quaternion().setFromAxisAngle(UP, (face * Math.PI) / 180);
    const { low } = world.posedFor({ id: '', type: key, variation }, 0);
    // The plan says where its back is.
    const at = new Vector3(0, 0, -low.z).applyQuaternion(turn).add(new Vector3(x, 0.0004, z));
    const there = world.items().some((item) => item.type === key && Math.hypot(item.location.at[0] - at.x, item.location.at[2] - at.z) < 0.05);
    if (there) continue;
    const round = (v: number) => Math.round(v * 1e5) / 1e5;
    world.appear(world.store.add(key, variation, { place: 'world', at: [round(at.x), round(at.y), round(at.z)], turn: [turn.x, turn.y, turn.z, turn.w], rest: 0, wall: false, ...site }));
  }
}

/** Home on the first day: an empty house, with a mattress on the floor. */
export function furnishHome(world: World): void {
  fit(world);
  lower(world, 'mattress', 0, { x: 1.32, z: -1.1, face: 4 });
}

/**
 * The house down the road, as it was left a few weeks ago. The same furniture stands in the same
 * places every time until Phase 5, but what's in the drawers is different on every trip.
 */
export function furnishStreet(world: World, rng: Rng): void {
  const { plan } = world;
  const [hall, living, kitchen, bedroom, spare, bathroom] = [0, 1, 2, 3, 4, 5];
  fit(world);

  const put = (type: TypeKey, variation: number, x: number, z: number, face = 0, more: Partial<Where> = {}) => lower(world, type, variation, { x, z, face, ...more });
  /** Stands something with its back to a wall, `out` metres clear of it. */
  const stand = (type: TypeKey, variation: number, room: number, side: Side, along: number, more: { turn?: number; out?: number; from?: number } = {}) => {
    const { low, high } = world.posedFor({ id: '', type, variation }, 0);
    const [out, half] = [more.out ?? 0.03, (high.z - low.z) / 2];
    const { at } = offWall(plan.rooms[room]!, side, along, along, 0, 0, out + half * 2, out);
    const face = { front: 0, back: 180, left: 90, right: 270 }[side] + (more.turn ?? 0);
    const turn = (face * Math.PI) / 180;
    // Where a model's middle isn't halfway between its front and back.
    const off = (high.z + low.z) / 2;
    return put(type, variation, at[0] - Math.sin(turn) * off, at[2] - Math.cos(turn) * off, face, { from: more.from ?? 0.3 });
  };
  /** Sets something down on top of something else, across and out from its middle. */
  const on = (under: Item, type: TypeKey, variation: number, across = 0, out = 0, face = 0, rest = 0) => {
    const { location } = world.store.get(under.id);
    if (location.place !== 'world') throw new Error(`${under.id} isn't in the house`);
    const turn = new Quaternion(...location.turn);
    const at = new Vector3(across, 0, out).applyQuaternion(turn);
    const facing = (2 * Math.atan2(turn.y, turn.w) * 180) / Math.PI;
    return put(type, variation, location.at[0] + at.x, location.at[2] + at.z, facing + face, { from: world.boxOf(under.id).high.y + 0.3, rest });
  };
  const hang = (type: TypeKey, variation: number, room: number, side: Side, along: number, y: number) => {
    const item = fresh(world, type, variation, 0);
    const out = offWall(plan.rooms[room]!, side, along, along, y, y, 0, 0).at;
    const turn = new Quaternion().setFromAxisAngle(UP, ({ front: 0, back: 180, left: 90, right: 270 }[side] * Math.PI) / 180);
    const posed = world.posedFor(item, 0, true);
    const at = new Vector3(...out).add(new Vector3(0, 0, 0.0004).applyQuaternion(turn));
    // A chimney breast stands out from the wall.
    const { chimney } = plan;
    if (room === chimney.room && side === 'left' && Math.abs(along - chimney.z) < chimney.width / 2) at.x += chimney.depth;
    world.place(item.id, { at, turn, posed, wall: true, stable: true }, 0);
  };
  const fill = (item: Item, kinds: readonly (ContentKind | null)[]) =>
    kinds.forEach((kind, i) => {
      if (!kind) return;
      for (const { type, variation } of fillContainer(rng, kind)) world.store.add(type, variation, { place: 'container', container: drawerOf(item.id, i) });
    });
  /** Somebody always has one of these somewhere, unless there's one in there already. */
  const keep = (item: Item, index: number, type: TypeKey) => {
    const container = drawerOf(item.id, index);
    if (world.store.inContainer(container).some((other) => other.type === type)) return;
    world.store.add(type, Math.floor(rng() * typeOf(type).variations.length), { place: 'container', container });
  };
  /** Lets something fall the last few centimetres, so that it leans however it lands. */
  const drop = (under: Item, type: TypeKey, variation: number, across: number, out: number, face: number, rest: number) => {
    const item = on(under, type, variation, across, out, face, rest);
    const { location } = world.store.get(item.id);
    if (location.place !== 'world') return;
    world.remove(item.id, { ...location, at: [0, -0.9, 0] });
    const [x, y, z] = location.at;
    world.toss(item.id, new Vector3(x, y + 0.03, z), new Quaternion(...location.turn), rest, new Vector3());
    world.settleNow();
  };
  const folded = (under: Item, type: TypeKey, variation: number, across = 0, out = 0, face = 0) => on(under, type, variation, across, out, face, FOLDED);

  // Hall: somebody got as far as packing.
  const phone = stand('cabinet', 0, hall, 'right', 2.36);
  fill(phone, ['papers']);
  on(phone, 'tableLamp', 0, -0.2, -0.02);
  on(phone, 'letter', 1, 0.12, 0.05, 12);
  hang('mirror', 0, hall, 'right', 2.36, 1.5);
  hang('picture', 1, hall, 'left', 1.95, 1.55);
  hang('wallClock', 0, hall, 'left', 4.15, 1.75);
  const hallCase = stand('suitcase', 0, hall, 'left', 1.12, { turn: 4, out: 0.05 });
  fill(hallCase, ['packed']);
  stand('shoes', 0, hall, 'left', 0.24, { out: 0.05 });
  stand('shoes', 1, hall, 'left', 0.52, { out: 0.06, turn: 8 });
  put('umbrella', 0, 0.085, 2.0, 2);
  put('letter', 0, 0.98, 0.72, 30, { from: 0.05, rest: SPREAD });

  // Front room: chairs turned to the fire, television in the corner.
  put('rug', 0, -2.45, 2.2, 90);
  const sofa = stand('sofa', 0, living, 'back', -2.75, { out: 0.12 });
  drop(sofa, 'cushion', 0, -0.44, 0.02, 0, 1);
  drop(sofa, 'cushion', 0, 0.44, 0.02, 0, 1);
  put('armchair', 0, -1.78, 0.82, 322);
  const coffee = put('coffeeTable', 0, -2.5, 2.55, 2);
  on(coffee, 'mug', 0, -0.28, 0.06, 70);
  on(coffee, 'newspaper', 0, 0.12, -0.02, 12, FOLDED);
  on(coffee, 'glasses', 0, 0.3, 0.12, 160);
  const stool = put('cabinet', 0, -4.08, 0.52, 40);
  fill(stool, ['odds']);
  on(stool, 'television', 0, 0, 0);
  const side = stand('sideboard', 0, living, 'right', 1.9);
  fill(side, ['table', 'papers', 'crockery', 'crockery']);
  on(side, 'recordPlayer', 0, -0.36, 0);
  on(side, 'record', 1, 0.12, 0.02, 7);
  on(side, 'photo', 0, 0.46, -0.06, -14);
  hang('picture', 0, living, 'right', 1.9, 1.62);
  hang('stagHead', 0, living, 'left', 2.15, 1.78);
  const mantel = plan.chimney;
  const shelfX = living_x(plan) + mantel.depth + 0.09;
  put('wallClock', 1, shelfX, mantel.z + 0.02, 90, { from: 1.4 });
  put('vase', 0, shelfX, mantel.z - 0.55, 40, { from: 1.4 });
  put('bear', 0, shelfX, mantel.z + 0.52, 80, { from: 1.4 });
  const lamp = stand('floorLamp', 0, living, 'left', 3.62, { out: 0.12 });
  void lamp;
  const books = stand('bookcase', 0, living, 'right', 0.62);
  shelve(world, books, rng, [[6], [5, 'bear'], ['vase', 4], [7], ['radio', 'figure']]);

  // Kitchen: washing-up done, cupboards full.
  const units = (type: TypeKey, near: number) => world.items().find((item) => item.type === type && item.location.site === 'street' && Math.abs(item.location.at[0] - near) < 0.1)!;
  const drawers = units('kitchenDrawers', -3.476);
  fill(drawers, ['cutlery', 'linen', 'odds']);
  keep(drawers, 2, 'screwdriver');
  fill(units('sinkUnit', -2.789), ['sink']);
  fill(units('kitchenCupboard', -2.101), ['pans', 'crockery']);
  fill(units('kitchenCupboard', -1.414), ['crockery', 'pans']);
  fill(units('larder', -4.28), ['tins', 'tins', 'dry', 'dry', 'bottles']);
  const fridge = stand('fridge', 0, kitchen, 'back', -4.22);
  fill(fridge, ['bottles', 'fridge', 'fridge', null]);
  stand('cooker', 0, kitchen, 'back', -0.72);
  const worktop = 1.2;
  put('kettle', 0, -1.35, 7.7, 200, { from: worktop });
  put('mug', 1, -1.68, 7.66, 60, { from: worktop });
  put('mug', 2, -1.84, 7.72, 150, { from: worktop });
  put('plate', 0, -2.2, 7.68, 0, { from: worktop });
  put('radio', 1, -3.6, 7.74, 172, { from: worktop });
  put('teaTowel', 1, -3.3, 7.62, 90, { from: worktop, rest: FOLDED });
  const table = put('diningTable', 0, -2.12, 5.8, 0);
  put('chair', 0, -2.42, 5.12, 0);
  put('chair', 0, -1.8, 6.5, 184);
  put('chair', 1, -3.0, 5.84, 90);
  on(table, 'mug', 0, 0.32, -0.12, 30);
  on(table, 'letter', 2, 0.1, 0.1, 20);
  on(table, 'packet', 0, -0.3, 0.1, 170);
  on(table, 'plate', 1, -0.05, -0.18);

  // Bedroom: the bed's made, and there's a case open on the floor.
  const bed = stand('bed', 0, bedroom, 'back', 3.86, { from: 0.1 });
  void bed;
  for (const x of [2.9, 4.82]) {
    const table2 = stand('bedside', 0, bedroom, 'back', x);
    on(table2, 'tableLamp', 1, -0.1, -0.05);
    if (x > 4) on(table2, 'glasses', 1, 0.11, 0.08, 80);
    else on(table2, 'book', 2, 0.1, 0.05, 8);
  }
  const robe = stand('wardrobe', 0, bedroom, 'left', 1.2);
  fill(robe, ['clothes', 'clothes', 'linen', 'shoes', 'odds']);
  const chest = stand('chest', 0, bedroom, 'right', 1.35);
  fill(chest, ['smalls', 'clothes', 'clothes']);
  folded(chest, 'towel', 0, -0.17, 0, 0);
  on(chest, 'photo', 0, 0.2, -0.1, 10);
  hang('mirror', 0, bedroom, 'right', 1.35, 1.45);
  hang('picture', 2, bedroom, 'back', 3.86, 1.72);
  put('rug', 1, 3.55, 1.0, 90);
  const packing = put('suitcase', 1, 3.95, 0.95, 172, { from: 0.1 });
  fill(packing, ['packed']);
  put('shoes', 0, 2.4, 2.45, 24);

  // Box room: everything there wasn't a place for.
  const crate = stand('blanketBox', 0, spare, 'right', 5.1);
  fill(crate, ['linen']);
  on(crate, 'bear', 1, 0.16, 0, -12);
  const old = stand('chest', 1, spare, 'right', 6.35);
  fill(old, ['odds', 'toys', 'papers']);
  on(old, 'globe', 0, -0.12, 0, 30);
  on(old, 'gnome', 1, 0.2, 0.04, 14);
  const store = stand('bookcase', 1, spare, 'front', 4.55);
  shelve(world, store, rng, [[3], ['tin', 4], ['figure', 2], [], ['bottle', 'mug']]);
  const box1 = stand('cardboardBox', 0, spare, 'back', 2.15);
  fill(box1, ['toys']);
  const box2 = on(box1, 'cardboardBox', 0, 0.02, 0, 6);
  fill(box2, ['odds']);
  keep(box2, 0, 'spanner');
  const box3 = stand('cardboardBox', 0, spare, 'left', 6.55, { turn: -7, out: 0.08 });
  fill(box3, ['linen']);
  on(box3, 'cricketBat', 0, 0, 0, 78);
  put('mattress', 0, 3.75, 6.35, 91);
  put('cone', 0, 5.2, 7.55, 10);
  hang('roadSign', 0, spare, 'front', 3.35, 1.5);
  stand('longcase', 0, spare, 'front', 5.3);

  // Bathroom.
  const basin = units('sinkUnit', 0.32);
  fill(basin, ['bathroom']);
  put('toiletRoll', 0, 1.42, LAVATORY.z(plan.rooms[bathroom]!.z1), 0, { from: 1 });
  put('towel', 1, 0.42, 7.32, 0, { from: 0.75, rest: SPREAD });
  put('vase', 1, 0.09, 6.29, 0, { from: worktop });

  // Outside, keeping watch.
  put('gnome', 0, 2.1, -1.5, 200);
  put('plant', 0, 1.62, -0.62, 0);
}

const living_x = (plan: Plan) => plan.rooms[plan.chimney.room]!.x0;

/** Which way up a book is with its spine out. */
const UPRIGHT = 2;
/** Heights of a bookcase's shelves. */
const SHELVES = [0.085, 0.45, 0.78, 1.1, 1.41];

/** Fills the shelves of a bookcase from the bottom up, left to right. A number is how many books, stood on end. */
function shelve(world: World, unit: Item, rng: Rng, shelves: readonly (readonly (TypeKey | number)[])[]): void {
  const { location } = world.store.get(unit.id);
  if (location.place !== 'world') return;
  const turn = new Quaternion(...location.turn);
  const facing = (2 * Math.atan2(turn.y, turn.w) * 180) / Math.PI;
  shelves.forEach((row, i) => {
    let across = -0.37;
    const add = (type: TypeKey, rest: number, gap: number) => {
      const variation = Math.floor(rng() * typeOf(type).variations.length);
      const { low, high } = world.posedFor({ id: '', type, variation }, rest);
      const wide = high.x - low.x;
      if (across + wide > 0.38) return;
      const at = new Vector3(across + wide / 2 - (low.x + high.x) / 2, 0, 0.02).applyQuaternion(turn).add(new Vector3(...location.at));
      lower(world, type, variation, { x: at.x, z: at.z, face: facing, from: SHELVES[i]! + 0.012, rest });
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
