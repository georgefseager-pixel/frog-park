/**
 * What makes a house fit to live in, and nobody misses until it's gone: something to wash with, something to sleep
 * under, and something to do. By dice of its own, after everything else, so that it never changes what else is in a street.
 */
import { windowsOf } from '../house/plan';
import { typeOf, type Stuff, type TypeKey } from '../items/catalogue';
import { makeRng, type Rng } from '../rng';
import { whole } from '../rummage/fill';
import { EVERYDAY } from '../tuning';
import { outlineOf } from './floor';
import type { House, Thing } from './furnish';
import type { Sheds } from './outhouses';
import type { Owner } from './owners';

/** Where each of them would be put away. */
const LINEN: readonly TypeKey[] = ['blanketBox', 'wardrobe', 'chest'];
const KITCHEN: readonly TypeKey[] = ['kitchenDrawers', 'sinkUnit', 'kitchenCupboard'];
const CUPBOARD: readonly TypeKey[] = ['kitchenCupboard', 'sideboard', 'larder'];
const LIVING: readonly TypeKey[] = ['cabinet', 'sideboard', 'bookcase', 'cardboardBox'];

/** In one of these, if the house has one that nobody's emptied. */
function into(house: House, units: readonly TypeKey[], type: TypeKey, variation?: number, room?: number): Thing | null {
  const boxes = house.boxes.filter(({ unit, drawer }) => units.includes(unit.type) && (room === undefined || unit.room === room) && house.things.includes(unit) && !unit.ajar?.[drawer]);
  if (!boxes.length) return null;
  const { unit, drawer } = house.pick(boxes);
  return house.add(type, unit.room, { how: 'in', unit, drawer }, variation);
}

/** A mat on a bare bit of floor, as near as it'll go to somewhere. */
function mat(house: House, type: TypeKey, room: number, near: { readonly x: number; readonly z: number }): void {
  const floor = house.floor(room);
  const [wide, , deep] = typeOf(type).size;
  const { x0, x1, z0, z1 } = floor.room;
  let best: { far: number; x: number; z: number; face: number } | null = null;
  for (const face of [0, 90]) for (let x = x0 + 0.2; x < x1 - 0.2; x += 0.1) for (let z = z0 + 0.2; z < z1 - 0.2; z += 0.1) {
    const far = Math.hypot(near.x - x, near.z - z);
    if ((!best || far < best.far) && floor.bare(outlineOf({ x, z, face, wide, deep, high: 0 }))) best = { far, x, z, face };
  }
  if (best) house.add(type, room, { how: 'stand', x: best.x, z: best.z, face: best.face });
}

/** Out at the back against the wall, clear of the back door, and of anywhere you might have to come out of in a hurry. */
function outBack(house: House, type: TypeKey): Thing | null {
  const { plan } = house;
  const { outer } = plan.houses[house.index]!;
  const [wide, , deep] = typeOf(type).size;
  const openings = [
    ...windowsOf(plan).filter(({ room, side }) => side === 'back' && house.rooms.includes(room)).map(({ opening }) => ({ at: opening.at, half: opening.width / 2 })),
    ...plan.doors.filter(({ x, z }) => Math.abs(z - outer.z1) < 0.5 && x > outer.x0 && x < outer.x1).map(({ x }) => ({ at: x, half: 0.55 })),
  ];
  const spots: number[] = [];
  for (let x = outer.x0 + wide / 2 + 0.05; x < outer.x1 - wide / 2; x += 0.1) if (openings.every(({ at, half }) => Math.abs(at - x) > half + wide / 2 + 0.35)) spots.push(x);
  if (!spots.length) return null;
  return house.add(type, house.of('hall'), { how: 'set', x: house.pick(spots), z: outer.z1 + 0.06 + deep / 2, from: 0.5, face: 0, rest: 0 });
}

/** Out on the slabs at the back, lengthways along the fence, and clear of the way round the side of the house. */
function alongside(house: House, type: TypeKey): Thing {
  const { plot, outer } = house.plan.houses[house.index]!;
  const left = house.chance(0.5);
  const [wide, , deep] = typeOf(type).size;
  return house.add(type, house.of('hall'), { how: 'set', x: left ? plot.x0 + 0.2 + deep / 2 : plot.x1 - 0.2 - deep / 2, z: outer.z1 + 1.84 - wide / 2 - house.rng() * 0.1, from: 0.5, face: left ? 90 : 270, rest: 0 });
}

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const lesson = (instrument: TypeKey, level: number) => typeOf('lessonBook').variations.findIndex(({ look }) => look === `${instrument}-${LEVELS[level]}`);
const INSTRUMENTS = ['guitar', 'keyboard', 'violin'] as const;

/** How much is left in whatever somebody had started. */
function started(rng: Rng, things: readonly Thing[]): void {
  for (const thing of things) {
    const left = EVERYDAY.left[thing.type as keyof typeof EVERYDAY.left];
    if (!left || thing.level) continue;
    const level: Partial<Record<Stuff, number>> = { goes: Math.max(Math.round((left[0] + rng() * (left[1] - left[0])) * typeOf(thing.type).holds!.goes!.most), 1) };
    thing.level = level;
  }
}

/** Most bottles of water had been started too. By dice of its own, as it's the last thing to be thought of. */
export function sipped(houses: readonly House[], seed: number): void {
  const rng = makeRng(seed ^ 0x510e5a77);
  const { chance, left } = EVERYDAY.started;
  for (const thing of houses.flatMap(({ things }) => things)) {
    if (thing.type !== 'bottle' || thing.level) continue;
    const [some, much] = [rng(), rng()];
    if (some < chance) thing.level = { water: Math.max(Math.round((left[0] + much * (left[1] - left[0])) * typeOf('bottle').holds!.water!.most), 1) };
  }
}

/** `learning` is which lesson books would do you some good, by their place in the catalogue. */
export function everyday(houses: readonly House[], owners: readonly Owner[], sheds: Sheds, seed: number, owned: ReadonlySet<TypeKey>, learning: readonly number[]): void {
  const rng = makeRng(seed ^ 0x6a09e667);
  const { chance } = EVERYDAY;
  for (const [i, house] of houses.entries()) {
    house.rng = rng;
    // Whoever's been through it since took what they needed.
    const share = ['looted', 'hideout'].includes(owners[i]!.since) ? EVERYDAY.looted : 1;
    const likely = (what: number) => house.chance(what * share);
    const [bath, kitchen, living, bed] = [house.of('bathroom'), house.of('kitchen'), house.of('living'), house.of('bedroom')];

    // Everybody took the toilet roll.
    house.drop(({ type, at }) => type === 'toiletRoll' && !likely(at.how === 'in' ? EVERYDAY.rolls.stored : EVERYDAY.rolls.out));
    const washing = (type: TypeKey) => into(house, ['cabinet', 'sinkUnit', 'chest', 'kitchenDrawers', 'kitchenCupboard'], type, undefined, bath) ?? into(house, KITCHEN, type);
    if (likely(chance.toothbrush)) for (let n = whole(rng, [1, 2]); n > 0; n--) washing('toothbrush');
    if (likely(chance.toothpaste)) washing('toothpaste');
    if (likely(chance.soap)) (house.chance(0.4) ? house.about(kitchen, 'soap') : null) ?? washing('soap');
    if (bath >= 0 && likely(chance.bathMat)) mat(house, 'bathMat', bath, { x: (house.floor(bath).room.x0 + house.floor(bath).room.x1) / 2, z: house.floor(bath).room.z1 - 1 });
    const { gate, outer } = house.plan.houses[house.index]!;
    if (likely(chance.doormat)) house.add('doormat', house.of('hall'), { how: 'set', x: gate, z: outer.z0 - 0.215, from: 0.5, face: 180 + Math.round(house.between(-2, 2)), rest: 0 });

    if (likely(chance.pillow)) into(house, LINEN, 'pillow');
    if (likely(chance.blanket)) into(house, LINEN, 'blanket');

    if (likely(chance.glass)) for (let n = whole(rng, [1, 3]); n > 0; n--) (house.chance(0.4) ? house.about(house.chance(0.5) ? kitchen : living, 'glass') : null) ?? into(house, CUPBOARD, 'glass');
    if (likely(chance.washingUpBowl)) house.about(kitchen, 'washingUpBowl');
    if (likely(chance.bucket)) into(house, ['sinkUnit'], 'bucket') ?? house.loose('bucket', kitchen);
    if (likely(chance.matches)) into(house, KITCHEN, 'matches');
    // Where there's a stove, there's usually something to light it with.
    const stove = house.things.find(({ type, at }) => type === 'campingStove' && at.how !== 'set');
    if (stove && house.chance(chance.byStove)) house.about(stove.room, 'matches') ?? into(house, KITCHEN, 'matches');

    if (house.chance(chance.smoker)) {
      const rooms = [living, living, kitchen, bed].filter((room) => room >= 0);
      if (house.chance(0.75)) house.about(house.pick(rooms), 'ashtray');
      for (let n = whole(rng, [1, 2]); n > 0; n--) if (likely(0.85)) (house.chance(0.5) ? house.about(house.pick(rooms), 'cigarettes') : null) ?? into(house, [...LIVING, 'bedside', 'chest', 'kitchenDrawers'], 'cigarettes');
      if (likely(0.8)) house.about(house.pick(rooms), house.chance(0.6) ? 'lighter' : 'matches') ?? into(house, KITCHEN, 'matches');
    }

    const [set] = house.things.filter(({ type, at }) => type === 'television' && at.how === 'on');
    const player = set && house.chance(owned.has('filmPlayer') ? chance.filmPlayer[1] : chance.filmPlayer[0]);
    if (player) house.about(set.room, 'filmPlayer') ?? (house.things.some(({ at }) => at.how === 'on' && at.under === set) ? null : house.add('filmPlayer', set.room, { how: 'on', under: set, across: 0, out: -0.02, turn: Math.round(house.between(-4, 4)), rest: 0 }));
    if (player || house.chance(chance.films)) for (let n = whole(rng, player ? [2, 4] : [1, 2]); n > 0; n--) (house.chance(0.5) ? house.about(living, 'film') : null) ?? into(house, LIVING, 'film');
    if (house.chance(player ? chance.boxSet[1] : chance.boxSet[0])) house.about(living, 'boxSet') ?? into(house, LIVING, 'boxSet');
  }

  const anyone = () => houses[Math.floor(rng() * houses.length)]!;
  /** Something to play, for somebody who hasn't got one. */
  const about = (house: House, type: TypeKey, variation?: number) => {
    const rooms = ['living', 'spare', 'bedroom', 'box', 'dining'].map((kind) => house.of(kind as 'living')).filter((room) => room >= 0);
    const room = rooms[Math.floor(rng() * rooms.length)]!;
    return (house.chance(0.65) ? house.about(room, type, variation) : null) ?? house.loose(type, room, variation);
  };
  for (const type of INSTRUMENTS) if (rng() < EVERYDAY.instruments[owned.has(type) ? 1 : 0]) about(anyone(), type);
  // A book of lessons, usually near something to play. And there's likelier to be one somewhere if you'd get some good out of it.
  const book = (house: House, variation: number) => (house.chance(0.5) ? about(house, 'lessonBook', variation) : null) ?? into(house, [...LIVING, 'chest'], 'lessonBook', variation);
  for (const house of houses) for (const type of INSTRUMENTS) if (house.things.some((thing) => thing.type === type) && rng() < EVERYDAY.lessons.beside) book(house, lesson(type, [0, 0, 0, 0, 1, 1, 2][Math.floor(rng() * 7)]!));
  if (learning.length && rng() < EVERYDAY.lessons.next) book(anyone(), learning[Math.floor(rng() * learning.length)]!);
  else if (rng() < EVERYDAY.lessons.any) book(anyone(), Math.floor(rng() * typeOf('lessonBook').variations.length));

  // And what there was no room for indoors.
  for (const house of houses) {
    const butt = rng() < EVERYDAY.outdoors.waterButt ? outBack(house, 'waterButt') : null;
    if (butt && rng() < EVERYDAY.outdoors.standing) butt.level = { water: Math.round(house.between(2, 14)) };
    else if (rng() < EVERYDAY.outdoors.tinBath) alongside(house, 'tinBath');
  }
  for (const shed of sheds) if (rng() < EVERYDAY.outdoors.bucket) shed.stow('bucket');
  for (const house of houses) started(rng, house.things);
}
