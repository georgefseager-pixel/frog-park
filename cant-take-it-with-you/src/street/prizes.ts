/**
 * What makes going out worth it: generators, machines to play and brew with, and everything that goes in them,
 * some of it missing. It all goes in after the furniture, by dice of its own, so that it never changes what
 * else is in a street. Things that belong together are usually found together, and now and then they aren't.
 */
import type { Plan } from '../house/plan';
import { typeOf, type PartKey, type TypeKey } from '../items/catalogue';
import { makeRng, type Rng } from '../rng';
import { oneOf, whole } from '../rummage/fill';
import { FINDS, FUEL, SHEDS } from '../tuning';
import type { House, Thing } from './furnish';
import type { RoomKind } from './layouts';
import type { Sheds } from './outhouses';
import type { Odds } from './owners';

/** Rooms each of them would be kept in, likeliest first. */
const KEPT: Partial<Record<TypeKey, readonly RoomKind[]>> = {
  generator: ['store', 'spare', 'kitchen', 'hall', 'box', 'dining', 'living', 'bedroom'],
  arcade: ['spare', 'living', 'dining', 'box', 'bedroom', 'hall', 'kitchen'],
  espresso: ['kitchen', 'dining', 'living'],
  handheld: ['bedroom', 'box', 'spare', 'living'],
  campingStove: ['store', 'kitchen', 'box', 'spare', 'landing', 'bedroom'],
  lantern: ['store', 'hall', 'landing', 'box', 'spare', 'kitchen', 'bedroom'],
  recordPlayer: ['living', 'dining', 'spare', 'bedroom'],
  radio: ['kitchen', 'bedroom', 'living', 'spare'],
  controller: ['living', 'spare', 'bedroom', 'box'],
  cartridge: ['living', 'spare', 'bedroom', 'box'],
  record: ['living', 'dining', 'spare', 'bedroom'],
  beans: ['kitchen', 'store', 'dining'],
  canister: ['store', 'kitchen', 'box', 'spare'],
  extensionLead: ['store', 'hall', 'spare', 'box', 'living'],
};
/** Bits and pieces that might be at the bottom of any drawer. */
const LOOSE: Odds = { fuse: 3, clockKey: 2, batteries: 1.5, canister: 1, cartridge: 1, beans: 0.8, controller: 0.7 };
/** What somebody might leave on the floor. Everything else is on top of something, or put away. */
const FLOOR: readonly TypeKey[] = ['campingStove', 'lantern', 'canister', 'extensionLead', 'console', 'controller', 'cartridge'];
/** What people keep bits and pieces in. */
const DRAWERS: readonly TypeKey[] = ['kitchenDrawers', 'sideboard', 'cabinet', 'chest', 'bedside', 'cardboardBox', 'larder', 'kitchenCupboard', 'desk', 'filingCabinet', 'toolChest', 'toolbox'];

export type Prizes = {
  /** Litres in the tank of each parked car, by its place in the plan. */
  readonly cars: Readonly<Record<number, number>>;
};

class Hiding {
  constructor(
    readonly houses: readonly House[],
    readonly sheds: Sheds,
    readonly rng: Rng,
  ) {
    for (const house of houses) house.rng = rng;
  }

  chance(share: number): boolean {
    return this.rng() < share;
  }

  between([low, high]: readonly [number, number]): number {
    return low + this.rng() * (high - low);
  }

  /** Every house, in any order. */
  shuffled(): House[] {
    const left = [...this.houses];
    return Array.from(left, () => left.splice(Math.floor(this.rng() * left.length), 1)[0]!);
  }

  all(type: TypeKey): Thing[] {
    return this.houses.flatMap(({ things }) => things.filter((thing) => thing.type === type));
  }

  homeOf(thing: Thing): House {
    return this.houses.find(({ things }) => things.includes(thing))!;
  }

  /** Finds a place for something in a house, in the sort of room it'd be in. */
  #in(house: House, type: TypeKey): Thing | null {
    const kinds = KEPT[type] ?? ['spare', 'living', 'bedroom'];
    for (const kind of kinds) {
      const room = house.of(kind);
      if (room < 0) continue;
      const thing = typeOf(type).kind === 'furniture' ? house.against(type, room) : house.about(room, type) ?? (FLOOR.includes(type) ? house.loose(type, room) : null);
      if (thing) return thing;
    }
    return null;
  }

  /** Somewhere in the street. */
  put(type: TypeKey): Thing | null {
    for (const house of this.shuffled()) {
      const thing = this.#in(house, type);
      if (thing) return thing;
    }
    return null;
  }

  /** Out in somebody's shed, if there's one with room. */
  outdoors(type: TypeKey): Thing | null {
    for (const shed of this.sheds) {
      if (shed.kind !== 'shed') continue;
      const thing = typeOf(type).kind === 'furniture' || type === 'jerrycan' ? shed.stow(type) : shed.lay(type);
      if (thing) return thing;
    }
    return null;
  }

  /** Into a drawer, under everything else. */
  tuck(house: House, type: TypeKey): Thing | null {
    const boxes = house.boxes.filter(({ unit, drawer }) => DRAWERS.includes(unit.type) && house.things.includes(unit) && !unit.ajar?.[drawer]);
    if (!boxes.length) return null;
    const { unit, drawer } = boxes[Math.floor(this.rng() * boxes.length)]!;
    return house.add(type, unit.room, { how: 'in', unit, drawer });
  }

  /** Fits a part. */
  fit(into: Thing, type: PartKey): Thing {
    const { drawers = 0, slots = [] } = typeOf(into.type);
    return this.homeOf(into).add(type, into.room, { how: 'in', unit: into, drawer: drawers + slots.findIndex(({ takes }) => takes === type) });
  }

  /** A part is fitted, or near by, or nowhere. `has` and `near` are the chances of the first two. */
  part(into: Thing, type: PartKey, has: number, near: number): void {
    const roll = this.rng();
    if (roll < has) this.wear(this.fit(into, type), true);
    else if (roll < has + near) {
      const house = this.homeOf(into);
      const found = house.about(into.room, type) ?? (FLOOR.includes(type) ? house.loose(type, into.room) : null) ?? this.tuck(house, type);
      if (found) this.wear(found);
    }
  }

  /** Somebody's had some use out of it. Batteries are only ever flat where they were left in something: nobody puts those back in a drawer. */
  wear(thing: Thing, left = false): void {
    if (thing.type === 'batteries') thing.level = { charge: this.chance(FINDS.flat) ? (left ? 0 : FINDS.loose) : Math.round(this.between([4, 12])) };
    if (thing.type === 'canister') thing.level = { gas: Math.ceil(this.between([1, 8])) };
  }
}

/** Hides the best of it about a street. `owned` is every kind of thing you've already got. */
export function hide(houses: readonly House[], sheds: Sheds, plan: Plan, seed: number, trip: number, owned: ReadonlySet<TypeKey>): Prizes {
  const rng = makeRng(seed ^ 0x3c6ef372);
  const hiding = new Hiding(houses, sheds, rng);
  const { chance } = FINDS;
  const wants = (type: TypeKey, of: { readonly first: number; readonly again: number }) => hiding.chance(owned.has(type) ? of.again : of.first);

  if (hiding.chance(owned.has('generator') ? chance.generator.again : trip === 1 ? chance.generator.first : 1)) {
    const generator = (hiding.chance(SHEDS.generator) ? hiding.outdoors('generator') : null) ?? hiding.put('generator');
    if (generator) generator.level = { fuel: Math.round(hiding.between(FUEL.generator) * 10) / 10 };
  }

  // One big thing, and usually one you haven't got.
  const big = (['arcade', 'console', 'espresso'] as const).filter((type) => !owned.has(type));
  const pick: 'arcade' | 'console' | 'espresso' = big.length && hiding.chance(0.8) ? big[Math.floor(rng() * big.length)]! : (['arcade', 'console', 'espresso'] as const)[Math.floor(rng() * 3)]!;
  for (const type of new Set([pick, 'console', 'espresso'] as const)) if (type === 'arcade' ? arcade(hiding) : type === 'console' ? console_(hiding) : espresso(hiding)) break;

  for (const type of ['handheld', 'campingStove', 'lantern', 'recordPlayer'] as const) if (wants(type, chance[type]) && !((type === 'campingStove' || type === 'lantern') && hiding.chance(SHEDS.camping) && hiding.outdoors(type))) hiding.put(type);

  // What everything's missing.
  for (const thing of [...hiding.all('handheld'), ...hiding.all('lantern'), ...hiding.all('radio')]) hiding.part(thing, 'batteries', 0.5, 0.12);
  for (const thing of hiding.all('campingStove')) hiding.part(thing, 'canister', 0.45, 0.25);
  for (const thing of hiding.all('recordPlayer')) hiding.part(thing, 'record', 0.5, 0.3);
  for (const thing of [...hiding.all('mantelClock'), ...hiding.all('longcase')]) if (thing.at.how !== 'in') hiding.part(thing, 'clockKey', 0.55, 0.2);

  // And where it's got to.
  for (const house of houses) for (let i = whole(rng, FINDS.bits); i > 0; i--) {
    const bit = hiding.tuck(house, oneOf(rng, LOOSE));
    if (bit) hiding.wear(bit);
  }
  if (hiding.chance(0.35)) hiding.put('extensionLead');
  if (owned.has('espresso') && hiding.chance(0.6)) hiding.put('beans');

  // There's always a can somewhere, and it's usually been left outside.
  if (!hiding.all('jerrycan').length || hiding.chance(FINDS.secondCan)) {
    if (!(hiding.chance(SHEDS.can) && hiding.outdoors('jerrycan'))) outside(hiding.shuffled()[0]!, 'jerrycan');
  }
  for (const can of hiding.all('jerrycan')) can.level = { fuel: Math.round(hiding.between(FUEL.can) * 10) / 10 };
  const cars = plan.lumps.flatMap(({ kind }, i) => (kind === 'car' ? [[i, hiding.chance(FINDS.dryCar) ? 0 : Math.round(hiding.between(FUEL.car) * 10) / 10] as const] : []));
  // The van can be mended wherever you are, if you look.
  if (!hiding.all('spanner').length) for (const house of hiding.shuffled()) if (hiding.tuck(house, 'spanner')) break;
  return { cars: Object.fromEntries(cars) };
}

/** Against a wall, where there's room for one. Nearly half of them have blown their fuse. */
function arcade(hiding: Hiding): boolean {
  const machine = hiding.put('arcade');
  if (!machine) return false;
  hiding.part(machine, 'fuse', 0.55, 0);
  // If it's gone, there's another about the street, but you'd have to look.
  if (!hiding.all('fuse').length) hiding.tuck(hiding.shuffled()[0]!, 'fuse');
  return true;
}

/** On top of somebody's television, or on the carpet in front of it. */
function console_(hiding: Hiding): boolean {
  const sets = hiding.all('television').filter(({ at }) => at.how === 'on');
  const set = sets[Math.floor(hiding.rng() * sets.length)];
  if (!set) return false;
  const house = hiding.homeOf(set);
  const { room } = set;
  const machine = (hiding.chance(0.5) ? house.loose('console', room) : null) ?? house.add('console', room, { how: 'on', under: set, across: 0, out: -0.02, turn: Math.round(house.between(-4, 4)), rest: 0 });
  hiding.part(machine, 'controller', 0.55, 0.25);
  if (hiding.chance(0.65)) hiding.fit(machine, 'cartridge');
  else house.about(room, 'cartridge');
  if (hiding.chance(0.6)) house.about(room, 'cartridge') ?? house.loose('cartridge', room);
  return true;
}

function espresso(hiding: Hiding): boolean {
  const machine = hiding.put('espresso');
  if (!machine) return false;
  const house = hiding.homeOf(machine);
  machine.level = { beans: hiding.chance(0.5) ? Math.ceil(hiding.between([1, 8])) : 0, water: 0 };
  if (hiding.chance(0.7)) house.about(machine.room, 'beans') ?? hiding.tuck(house, 'beans');
  return true;
}

/** Left by the front of a house: by the car, if it has a drive, or by the door. */
function outside(house: House, type: TypeKey): void {
  const { gate, outer, drive } = house.plan.houses[house.index]!;
  const room = house.of('hall');
  const x = drive ? house.between(drive[0] + 0.4, drive[1] - 0.4) : gate + (house.chance(0.5) ? 1 : -1) * house.between(1.5, 1.9);
  house.add(type, room, { how: 'set', x, z: outer.z0 - 0.3, from: 0.5, face: Math.round(house.between(-30, 30)), rest: 0 });
}
