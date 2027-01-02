/** What you're wearing, what it holds, and where there's more of it. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { footprintOf, packable, TYPE_KEYS, typeOf, type TypeKey, type WornOn } from '../src/items/catalogue';
import { nearestFree, partsOf, squaresIn } from '../src/items/packing';
import { drawerOf, ItemStore, type Item, type Location } from '../src/items/store';
import { beltOf, comesOff, putOn, saysOf, takeOff, type Change } from '../src/items/wearing';
import { Journey } from '../src/journey';
import { makeRng } from '../src/rng';
import { furnish } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { WEAR } from '../src/tuning';
import { World } from '../src/world/world';

beforeAll(async () => {
  await RAPIER.init();
});

const ground: Location = { place: 'world', at: [0, 0, 0], turn: [0, 0, 0, 1], rest: 0, wall: false };
const WEARABLE = TYPE_KEYS.filter((type) => typeOf(type).wear);
const on = (store: ItemStore) => Object.fromEntries(store.worn().map(({ type }) => [typeOf(type).wear!.on, type]));
const no = (change: Change) => ('no' in change ? change.no : null);
/** As the game does it, with anything left over put on the floor. */
function change(store: ItemStore, what: Change, from: Location = ground): void {
  if ('no' in what) throw new Error(what.no);
  store.move({ ...(what.off && !(what.off in what.moves) ? { [what.off]: from } : {}), ...what.moves });
}

/** You, in what you start in, with a chest of drawers to put things in. */
function dressed(...also: readonly TypeKey[]) {
  const { store } = Journey.begin(7);
  const chest = drawerOf(store.add('chest', 0, ground).id, 0);
  for (const type of also) change(store, putOn(store, store.add(type, 0, ground).id));
  return { store, chest };
}

describe('what you’ve got on', () => {
  it('is a jumper, trousers, shoes and a small rucksack to start with', () => {
    expect(on(dressed().store)).toEqual({ bag: 'rucksack', top: 'jumper', legs: 'trousers', feet: 'shoes' });
  });

  it('is never more than one of anything, and there’s always something on your top, legs and feet', () => {
    const { store } = dressed();
    for (const type of WEARABLE) {
      const { id } = store.add(type, 0, ground);
      change(store, putOn(store, id));
      const slots = store.worn().map((item) => typeOf(item.type).wear!.on);
      expect(new Set(slots).size, type).toBe(slots.length);
      expect(store.get(id).location.place).toBe('worn');
      for (const slot of ['bag', 'top', 'legs', 'feet'] as WornOn[]) expect(store.wearing(slot), `${type}: ${slot}`).not.toBeNull();
      if (!comesOff({ type })) expect(['bag', 'top', 'legs', 'feet']).toContain(typeOf(type).wear!.on);
    }
  });

  it('goes where the new one came from', () => {
    const { store, chest } = dressed();
    const old = () => store.wearing('top')!.id;
    const first = old();
    // Out of a drawer, so into the drawer.
    change(store, putOn(store, store.add('shirt', 0, { place: 'container', container: chest }).id));
    expect(store.get(first).location).toEqual({ place: 'container', container: chest });
    // Out of your hands, and then out of your bag.
    const second = old();
    change(store, putOn(store, store.add('tShirt', 0, { place: 'hands', rest: 1 }).id));
    expect(store.inHands()?.id).toBe(second);
    store.move({ [second]: ground });
    const third = old();
    change(store, putOn(store, store.add('jumper', 0, { place: 'grid', space: 'backpack', col: 2, row: 2, turned: false }).id));
    expect(store.get(third).location.place).toBe('grid');
  });

  it('only makes a difference if it says so', () => {
    const quiet = TYPE_KEYS.filter((type) => {
      const { wear } = typeOf(type);
      return wear && (wear.harm || wear.steps || wear.running || wear.pockets) && !wear.says;
    });
    expect(quiet).toEqual([]);
    const { store } = dressed('leatherJacket', 'divingHelmet', 'slippers');
    expect(store.wears('harm')).toBeCloseTo(WEAR.leather * WEAR.helmet);
    expect(store.wears('steps')).toBeCloseTo(WEAR.clanking * WEAR.slippers);
    expect(store.wears('running')).toBe(1);
    const torn = store.wearing('top')!;
    store.mark(torn.id, { torn: true });
    expect(saysOf(store, store.get(torn.id))).toBe('Tougher. Easier to hurt you in');
  });

  it('can be taken off where that makes sense, once it’s empty and there’s somewhere for it to go', () => {
    const { store } = dressed('bumBag');
    const bag = store.wearing('waist')!.id;
    const pocket = partsOf(store.gridOf('backpack')).at(-1)!;
    const tin = store.add('batteries', 0, { place: 'grid', space: 'backpack', col: pocket.from, row: 0, turned: false }).id;
    expect(no(takeOff(store, bag))).toBe('Empty your bum bag first');
    store.move({ [tin]: { place: 'hands', rest: 0 } });
    // It goes in your bag for as long as there's room there, and then in your hands.
    change(store, takeOff(store, bag));
    expect(store.get(bag).location).toMatchObject({ place: 'grid', space: 'backpack' });
    expect(store.wearing('waist')).toBeNull();
    change(store, putOn(store, bag));
    for (let spot; (spot = nearestFree(store.gridOf('backpack'), store.packedIn('backpack'), { footprint: footprintOf('sock', true), turned: false }, { col: 0, row: 0, turned: false })) && spot.col < pocket.from; ) store.add('sock', 0, { place: 'grid', space: 'backpack', ...spot });
    expect(no(takeOff(store, bag))).toBe('There’s nowhere to put it');
    store.move({ [tin]: ground });
    change(store, takeOff(store, bag));
    expect(store.inHands()?.id).toBe(bag);
  });
});

describe('pockets', () => {
  it('hold what they say: six small things round your waist, four in a coat, one weapon on a belt', () => {
    const plain = squaresIn(dressed().store.gridOf('backpack'));
    expect(squaresIn(dressed('bumBag').store.gridOf('backpack')) - plain).toBe(6);
    expect(squaresIn(dressed('coat').store.gridOf('backpack')) - plain).toBe(4);
    const { store } = dressed('toolBelt');
    const belt = beltOf(store)!;
    const bat = store.add('cricketBat', 0, { place: 'hands', rest: 0 });
    const spot = belt.spotFor(bat)!;
    store.move({ [bat.id]: spot });
    expect(beltOf(store)!.has).toBe(bat.id);
    // And nothing but a weapon.
    const tin = store.add('tin', 0, { place: 'hands', rest: 0 });
    store.move({ [bat.id]: ground });
    expect(() => store.move({ [tin.id]: spot })).toThrow();
    expect(beltOf(dressed('bumBag').store)).toBeNull();
  });

  it('have to be emptied before you change out of them, and not before you change your hat', () => {
    const { store } = dressed('coat');
    const pocket = partsOf(store.gridOf('backpack')).find(({ from }) => from > 0)!;
    store.add('batteries', 0, { place: 'grid', space: 'backpack', col: pocket.from, row: 0, turned: false });
    expect(no(putOn(store, store.add('jumper', 0, ground).id))).toBe('Empty your coat first');
    expect(no(putOn(store, store.add('coat', 1, ground).id))).toBeNull();
    expect(no(putOn(store, store.add('flatCap', 0, ground).id))).toBeNull();
    expect(no(putOn(store, store.add('holdall', 0, ground).id))).toBeNull();
  });
});

describe('a bag', () => {
  const BAGS = WEARABLE.filter((type) => typeOf(type).wear!.holds);

  it('comes in five kinds, and the better they are the more they hold', () => {
    const holds = Object.fromEntries(BAGS.map((type) => [type, squaresIn(typeOf(type).wear!.holds!)]));
    expect(holds).toEqual({ rucksack: 32, schoolBag: 36, holdall: 40, hikingRucksack: 40, bigRucksack: 52 });
    const { store } = dressed();
    expect(saysOf(store, store.add('hikingRucksack', 0, ground))).toBe('Holds more');
    change(store, putOn(store, store.add('bigRucksack', 0, ground).id));
    expect(saysOf(store, store.add('holdall', 0, ground))).toBe('Holds less');
  });

  it('has everything of yours laid out as it was, if it’ll go like that', () => {
    const { store } = dressed();
    const spots = [['tin', 1, 1], ['bear', 2, 2], ['mug', 4, 4]] as const;
    const ids = spots.map(([type, col, row]) => store.add(type, 0, { place: 'grid', space: 'backpack', col, row, turned: false }).id);
    for (const type of ['schoolBag', 'holdall', 'bigRucksack'] as const) {
      change(store, putOn(store, store.add(type, 0, ground).id));
      for (const [i, [, col, row]] of spots.entries()) if (row < typeOf(type).wear!.holds!.rows) expect(store.get(ids[i]!).location, type).toMatchObject({ place: 'grid', col, row });
    }
  });

  it('comes with what was in it, and won’t be put on if it won’t all go in', () => {
    const { store } = dressed();
    const found = store.add('schoolBag', 0, ground).id;
    const book = store.add('book', 0, { place: 'container', container: drawerOf(found, 0) }).id;
    change(store, putOn(store, found));
    expect(store.get(book).location).toMatchObject({ place: 'grid', space: 'backpack' });
    expect(store.inContainer(drawerOf(found, 0))).toEqual([]);

    const full = dressed('bigRucksack').store;
    for (let i = 0; ; i++) {
      const spot = nearestFree(full.gridOf('backpack'), full.packedIn('backpack'), { footprint: footprintOf('tin', true), turned: false }, { col: 0, row: 0, turned: false });
      if (!spot) break;
      full.add('tin', i % 2, { place: 'grid', space: 'backpack', ...spot });
    }
    const before = JSON.stringify(full.all());
    const small = full.all().find(({ type }) => type === 'rucksack')!;
    expect(no(putOn(full, small.id))).toBe('It won’t all go in. Take something out first');
    expect(JSON.stringify(full.all())).toBe(before);
  });

  it('can’t be packed inside the one you’re wearing', () => {
    for (const type of BAGS) expect(packable(type), type).toBe(false);
  });
});

it('never loses or doubles anything, however often you change', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const rng = makeRng(seed);
    const { store, chest } = dressed();
    for (const type of WEARABLE) store.add(type, 0, ground);
    for (const type of ['tin', 'mug', 'batteries', 'book', 'crowbar', 'bear', 'sock', 'glasses', 'bottle'] as const) store.add(type, 0, ground);
    const everything = () => store.all().map(({ id }) => id).sort();
    const all = everything();
    for (let i = 0; i < 160; i++) {
      const item = store.all()[Math.floor(rng() * all.length)]!;
      if (item.location.place === 'worn') {
        const what = comesOff(item) ? takeOff(store, item.id) : null;
        if (what && !('no' in what)) change(store, what);
      } else if (typeOf(item.type).wear && rng() < 0.6) {
        const what = putOn(store, item.id);
        if (!('no' in what)) change(store, what, item.location);
      } else if (packable(item.type)) {
        const grid = store.gridOf('backpack');
        const part = partsOf(grid)[Math.floor(rng() * partsOf(grid).length)]!;
        const spot = nearestFree(grid, store.packedIn('backpack').filter(({ id }) => id !== item.id), { footprint: footprintOf(item.type, true), turned: rng() < 0.5 }, { col: part.from, row: Math.floor(rng() * 5), turned: false });
        store.move({ [item.id]: spot && rng() < 0.7 ? { place: 'grid', space: 'backpack', ...spot } : rng() < 0.5 ? { place: 'container', container: chest } : ground });
      }
      expect(everything()).toEqual(all);
      // Opening it again checks that every last thing is somewhere it can be.
      if (i % 20 === 0) expect(ItemStore.load(JSON.parse(JSON.stringify(store.save()))).all()).toEqual(store.all());
    }
    expect(Object.keys(on(store))).toEqual(expect.arrayContaining(['bag', 'top', 'legs', 'feet']));
  }
});

it('hangs on a wall, and is still there just the same when you come back', () => {
  const store = new ItemStore();
  const world = new World(RAPIER, store);
  const S = Math.SQRT1_2;
  const hung = TYPE_KEYS.filter((type) => typeOf(type).wear && typeOf(type).hangs);
  expect(hung).toEqual(expect.arrayContaining(['jumper', 'shirt', 'tShirt', 'coat', 'leatherJacket', 'trousers', 'schoolBag', 'flatCap']));
  const items: Item[] = hung.map((type, i) => store.add(type, 0, { place: 'world', at: [-2.199, 1.5, -2 + i * 0.5], turn: [0, S, 0, S], rest: typeOf(type).cloth ? 1 : 0, wall: true }));
  for (const item of items) world.appear(item);
  for (let i = 0; i < 90; i++) world.step(1 / 30);
  const again = new World(RAPIER, ItemStore.load(JSON.parse(JSON.stringify(store.save()))));
  for (const { id, location } of items) {
    expect(store.get(id).location, id).toEqual(location);
    expect(again.boxOf(id)).toEqual(world.boxOf(id));
    // Flat to the wall, and not through it or stuck out into the room.
    const { low, high } = world.boxOf(id);
    expect(low.x, id).toBeGreaterThan(-2.205);
    if (typeOf(store.get(id).type).cloth) expect(high.x - low.x, id).toBeLessThan(0.12);
  }
  world.free();
  again.free();
});

it('turns up in people’s houses: clothes everywhere, better bags now and then, and the best one hardly ever', () => {
  const streets = 90;
  const seen = new Map<TypeKey, number>();
  let packed = 0;
  for (let i = 0; i < streets; i++) {
    const seed = (i + 1) * 31 + 7919;
    const { plan, kinds } = streetFrom(seed);
    const { things } = furnish(plan, kinds, seed, 1);
    for (const type of new Set(things.map((thing) => thing.type))) seen.set(type, (seen.get(type) ?? 0) + 1);
    if (things.some(({ at }) => at.how === 'in' && typeOf(at.unit.type).wear)) packed++;
  }
  const share = (...types: TypeKey[]) => types.reduce((sum, type) => sum + (seen.get(type) ?? 0), 0) / streets;
  for (const type of ['shirt', 'jumper', 'trousers', 'tShirt', 'slippers'] as const) expect(share(type), type).toBeGreaterThan(0.8);
  for (const type of ['leatherJacket', 'runningShoes', 'toolBelt', 'bumBag'] as const) {
    expect(share(type), type).toBeGreaterThan(0.1);
    expect(share(type), type).toBeLessThan(0.55);
  }
  const better = share('schoolBag', 'holdall', 'hikingRucksack', 'bigRucksack');
  expect(better).toBeGreaterThan(0.15);
  expect(better).toBeLessThan(0.4);
  expect(share('bigRucksack')).toBeLessThan(0.1);
  expect(packed).toBeGreaterThan(5);
}, 60_000);
