/**
 * What people wore, and what they carried it in. By dice of its own, after everything else, so that it never changes what
 * else is in a street. Most of it's where the shirts and jumpers are, and the better things are worth looking for.
 */
import { typeOf, type TypeKey } from '../items/catalogue';
import { makeRng } from '../rng';
import { heap, oneLike, oneOf, whole } from '../rummage/fill';
import { CLOTHING } from '../tuning';
import { outlineOf } from './floor';
import type { House, Thing } from './furnish';
import type { RoomKind } from './layouts';
import type { Sheds } from './outhouses';
import type { Owner } from './owners';

const TOYS: readonly TypeKey[] = ['bear', 'rabbit', 'figure', 'toyCar', 'toyRobot'];
type Found = { readonly chance?: number; readonly rooms: readonly RoomKind[]; readonly hung?: number; readonly shed?: number };

/** Whichever room a child slept in, or -1 if nobody did. */
function childs(house: House): number {
  const room = house.of('spare');
  return room >= 0 && house.things.filter((thing) => thing.room === room && TOYS.includes(thing.type)).length > 5 ? room : -1;
}

/** In a drawer with others like it. */
function among(house: House, units: readonly TypeKey[], types: readonly TypeKey[], type: TypeKey): Thing | null {
  const with_ = house.things.flatMap(({ type: what, at }) => (at.how === 'in' && types.includes(what) && units.includes(at.unit.type) ? [at] : []));
  if (!with_.length) return null;
  const at = house.pick(with_);
  return house.add(type, at.unit.room, { how: 'in', unit: at.unit, drawer: at.drawer });
}

/** On the floor by something, as somebody would leave it getting into bed. */
function beside(house: House, type: TypeKey, by: Thing): Thing | null {
  if (by.at.how !== 'stand') return null;
  const floor = house.floor(by.room);
  const { x, z } = by.at;
  const [wide, , deep] = typeOf(type).size;
  const { x0, x1, z0, z1 } = floor.room;
  let best: { far: number; x: number; z: number; face: number } | null = null;
  const face = by.at.face + 90 + Math.round(house.between(-16, 16));
  for (let px = x0 + 0.25; px < x1 - 0.2; px += 0.08) for (let pz = z0 + 0.25; pz < z1 - 0.2; pz += 0.08) {
    const far = Math.hypot(px - x, pz - z) + house.rng() * 0.15;
    const rect = outlineOf({ x: px, z: pz, face, wide: wide + 0.04, deep: deep + 0.04, high: 0 });
    if ((!best || far < best.far) && floor.bare(rect) && floor.open(rect)) best = { far, x: px, z: pz, face };
  }
  if (!best) return null;
  floor.litter(outlineOf({ ...best, wide, deep, high: 0 }));
  return house.add(type, by.room, { how: 'stand', x: best.x, z: best.z, face: best.face, rest: 0 });
}

/** One of the better things, wherever it would be in somebody's house. */
function find(house: House, type: TypeKey, sheds: Sheds, { rooms, hung = 0, shed = 0 }: Found): Thing | null {
  if (shed && house.chance(shed)) {
    for (const each of sheds) if (each.kind === 'shed') {
      const thing = typeOf(type).drawers ? each.stow(type) : each.lay(type);
      if (thing) return thing;
    }
  }
  for (const kind of rooms) {
    const room = house.of(kind);
    if (room < 0) continue;
    const thing = (hung && house.chance(hung) ? house.hang(type, room) : null)
      ?? (typeOf(type).drawers ? house.against(type, room, () => 0, { turn: Math.round(house.between(-8, 8)), out: 0.06 }) : null)
      ?? (type === 'leatherJacket' ? among(house, ['wardrobe', 'chest'], ['shirt', 'jumper', 'trousers'], type) : type === 'toolBelt' || type === 'bumBag' ? house.about(room, type) : null)
      ?? (typeOf(type).drawers ? null : house.loose(type, room));
    if (thing) return thing;
  }
  return null;
}

/** Whoever it belonged to had packed it, and then never went. */
function pack(house: House, bag: Thing, of: (typeof CLOTHING.packed)[keyof typeof CLOTHING.packed]): void {
  for (const { type, variation } of heap(house.rng, whole(house.rng, of.count), of.of, house.fresh)) house.add(type, bag.room, { how: 'in', unit: bag, drawer: 0 }, variation);
}

export function clothes(houses: readonly House[], owners: readonly Owner[], sheds: Sheds, seed: number): void {
  const rng = makeRng(seed ^ 0x510e527f);
  const { chance } = CLOTHING;
  for (const [i, house] of houses.entries()) {
    house.rng = rng;
    // There's more in a wardrobe than shirts and jumpers.
    for (const [at, thing] of house.things.entries()) {
      if (thing.at.how !== 'in') continue;
      const other = ['shirt', 'jumper'].includes(thing.type) ? house.chance(CLOTHING.other) && oneOf(rng, CLOTHING.others) : thing.type === 'shoes' && house.chance(CLOTHING.footwear) && oneOf(rng, CLOTHING.shoes);
      if (other) house.things[at] = { ...thing, type: other, variation: oneLike(rng, other) };
    }

    const share = ['looted', 'hideout'].includes(owners[i]!.since) ? CLOTHING.looted : 1;
    const likely = (what: number) => house.chance(what * share);
    const [hall, bed] = [house.of('hall'), house.of('bedroom')];
    for (const coat of chance.coats) if (likely(coat)) house.hang('coat', hall);
    if (likely(chance.hat)) {
      const hat = oneOf(rng, CLOTHING.hats);
      (typeOf(hat).hangs && house.chance(0.6) ? house.hang(hat, hall) : null) ?? house.about(hall, hat) ?? house.about(bed, hat);
    }
    const slept = house.things.find(({ type, room, at }) => (type === 'bed' || type === 'mattress') && room === bed && at.how === 'stand');
    if (slept && likely(chance.slippers)) beside(house, 'slippers', slept);
    if (bed >= 0 && likely(chance.hungUp)) house.hang(oneOf(rng, CLOTHING.hung), bed);
  }

  const anyone = () => houses[Math.floor(rng() * houses.length)]!;
  for (const [type, found] of Object.entries(CLOTHING.finds) as [keyof typeof CLOTHING.finds, Found][]) if (rng() < found.chance!) find(anyone(), type, sheds, found);

  // One of them had a better bag than yours, if you're lucky.
  const roll = rng();
  const key = roll < CLOTHING.bags.big ? 'bigRucksack' : roll < CLOTHING.bags.any ? (oneOf(rng, CLOTHING.bags.of) as keyof typeof CLOTHING.bags.of) : null;
  if (!key) return;
  const house = key === 'schoolBag' ? (houses.find((each) => childs(each) >= 0) ?? anyone()) : anyone();
  house.rng = rng;
  const child = key === 'schoolBag' ? childs(house) : -1;
  const bag = (child >= 0 && house.chance(0.6) ? (house.chance(0.5) ? house.hang(key, child) : null) ?? house.against(key, child) : null) ?? find(house, key, sheds, CLOTHING.bags.where[key]);
  // Nobody can get into one that's hanging up without taking it down first, and it's only ever empty.
  if (bag && bag.at.how !== 'hang' && house.chance(CLOTHING.bags.packed)) pack(house, bag, CLOTHING.packed[key]);
}
