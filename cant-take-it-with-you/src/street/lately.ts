/**
 * Toys, sets to collect, comics, ornaments and the shades on lamps, in every kind of street. By dice of its own, and last of
 * all, so that it never changes what else is there.
 */
import { typeOf, type TypeKey } from '../items/catalogue';
import { makeRng, type Rng } from '../rng';
import { oneOf, whole } from '../rummage/fill';
import { LATELY, STOCK } from '../tuning';
import type { House, Thing } from './furnish';
import type { RoomKind } from './layouts';
import type { Odds, Owner } from './owners';

const CHILDS: readonly TypeKey[] = ['bear', 'rabbit', 'figure', 'toyCar', 'toyRobot'];
const TOYS: Odds = { pudge: 2.4, folk: 2, fieldToy: 2.2, doll: 1.4, fenling: 4, hero: 2.4, dinosaur: 2.2, cityMonster: 0.8, mecha: 1, saucer: 1, toyGun: 1, toySword: 0.5, plaything: 2.2, duck: 1, comic: 3 };
/** Where you'd find a figure nobody's seen for years. */
const ODD: readonly TypeKey[] = ['kitchenDrawers', 'sideboard', 'cabinet', 'chest', 'bedside', 'cardboardBox', 'larder', 'kitchenCupboard', 'sinkUnit', 'blanketBox', 'wardrobe', 'suitcase'];
/** What people have out, and which rooms. */
const OUT: readonly { readonly type: TypeKey; readonly often: number; readonly rooms: readonly RoomKind[] }[] = [
  { type: 'knickKnack', often: 0.85, rooms: ['living', 'dining', 'bedroom', 'landing', 'hall'] },
  { type: 'teapot', often: 0.4, rooms: ['kitchen', 'dining'] },
  { type: 'shipInBottle', often: 0.1, rooms: ['living', 'dining', 'landing'] },
  { type: 'tankard', often: 0.14, rooms: ['living', 'dining', 'kitchen'] },
  { type: 'duck', often: 0.35, rooms: ['bathroom'] },
  { type: 'comic', often: 0.3, rooms: ['spare', 'box', 'living', 'bedroom'] },
  { type: 'gameCase', often: 0.16, rooms: ['living', 'spare', 'box', 'bedroom'] },
];

/** Somewhere to put it away, out of the kinds of furniture given. */
function away(house: House, units: readonly TypeKey[], type: TypeKey): Thing | null {
  const into = house.boxes.filter(({ unit, drawer }) => units.includes(unit.type) && house.things.includes(unit) && !unit.ajar?.[drawer]);
  if (!into.length) return null;
  const { unit, drawer, room } = house.pick(into);
  return house.add(type, room, { how: 'in', unit, drawer });
}

export function lately(houses: readonly House[], owners: readonly Owner[], seed: number): void {
  const rng = makeRng(seed ^ 0x2c1b3c6d);
  for (const [i, house] of houses.entries()) {
    house.rng = rng;
    const keen = owners[i]!.traits.some(({ trait }) => trait === 'toys');
    const lived = (kind: RoomKind) => house.of(kind);
    for (const { type, often, rooms } of OUT) {
      for (let n = house.chance(often) ? whole(rng, type === 'knickKnack' || type === 'comic' ? [1, 3] : [1, 1]) : 0; n > 0; n--) {
        const room = lived(house.pick(rooms));
        if (room >= 0) house.about(room, type) ?? (type === 'duck' ? house.loose(type, room) : null);
      }
    }
    const childs = (['spare', 'box'] as const).map(lived).find((room) => room >= 0 && (keen || house.things.filter((thing) => thing.room === room && CHILDS.includes(thing.type)).length > 2)) ?? -1;
    if (childs >= 0) {
      for (let n = whole(rng, keen ? LATELY.toys.keen : LATELY.toys.child); n > 0; n--) {
        const type = oneOf(rng, TOYS);
        (house.chance(0.6) ? house.about(childs, type) : null) ?? (house.chance(0.6) ? house.loose(type, childs) : away(house, ['cardboardBox', 'chest', 'blanketBox', 'bedside'], type));
      }
      if (house.chance(0.45)) house.hang('poster', childs);
      if (house.chance(LATELY.dollsHouse)) house.against('dollsHouse', childs);
      if (house.chance(LATELY.giantToy)) house.against('giantToy', childs) ?? house.against('giantToy', lived('living'));
    } else if (house.chance(0.14)) house.hang('poster', lived('bedroom'));
    // There used to be one of the Fathom Patrol in every other drawer, and nobody has to look for what's everywhere.
    const shop = lived('shop');
    for (let n = house.things.length - 1; n >= 0; n--) if (house.things[n]!.type === 'figure' && house.things[n]!.room !== shop && !house.chance(keen ? LATELY.figures.keen : LATELY.figures.left)) house.things.splice(n, 1);
    // Out of two sets that somebody was collecting. They get everywhere.
    for (const type of ['figure', 'fenling'] as const) if (house.chance(LATELY.stray)) away(house, ODD, type);
    if (house.chance(LATELY.guide)) away(house, ODD, 'setGuide');
    if (house.chance(0.06)) house.hang('dartboard', lived('spare')) ?? house.hang('dartboard', lived('store'));
    if (house.chance(0.08)) house.about(lived('living'), 'mug');
  }
  // Once in a while, somebody had one at home.
  const big = rng();
  if (big < LATELY.pinball + LATELY.jukebox) {
    const house = houses[Math.floor(rng() * houses.length)]!;
    const type = big < LATELY.pinball ? 'pinball' : 'jukebox';
    for (const kind of ['spare', 'dining', 'living'] as const) {
      const room = house.of(kind);
      const thing = room >= 0 ? house.against(type, room) : null;
      if (!thing) continue;
      if (house.chance(0.5)) house.add('fuse', room, { how: 'in', unit: thing, drawer: 0 });
      break;
    }
  }
  games(houses, rng);
  shade(houses, rng);
}

/** Most games are in their boxes, and some of the boxes are empty. */
function games(houses: readonly House[], rng: Rng): void {
  for (const house of houses) for (const thing of [...house.things]) {
    if (thing.type !== 'gameCase' || rng() > (thing.at.how === 'shelf' && thing.room === house.of('shop') ? STOCK.inCase : LATELY.inCase)) continue;
    // Somebody always puts the wrong one back.
    const variation = rng() < 0.88 ? thing.variation : Math.floor(rng() * typeOf('cartridge').variations.length);
    house.add('cartridge', thing.room, { how: 'in', unit: thing, drawer: 0 }, variation);
  }
}

/** Lamps are made without one. Nearly all of them have been given one, and some have been given somebody else's. */
function shade(houses: readonly House[], rng: Rng): void {
  const plain = { green: 0, brass: 1 } as Readonly<Record<string, number>>;
  for (const house of houses) for (const thing of [...house.things]) {
    const big = thing.type === 'floorLamp';
    if ((!big && thing.type !== 'tableLamp') || rng() > LATELY.shaded) continue;
    const type = big ? 'bigLampshade' : 'lampshade';
    const { look } = typeOf(thing.type).variations[thing.variation]!;
    const variation = rng() < 0.4 ? (plain[look] ?? 0) : Math.floor(rng() * typeOf(type).variations.length);
    house.add(type, thing.room, { how: 'in', unit: thing, drawer: 0 }, variation);
  }
}
