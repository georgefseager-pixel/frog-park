/** High streets: shops, pubs and cafes, with somebody's flat over each. */
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Trade } from '../src/house/plan';
import { TYPE_KEYS, typeOf, useOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore } from '../src/items/store';
import { furnish, worthOf } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { LEFT, STOCK } from '../src/tuning';
import { furnishStreet } from '../src/world/furnish';
import { World } from '../src/world/world';
import { crowding, inHouse, walkable, type Street } from './chart';
import { unsound } from './someone';

beforeAll(async () => {
  await RAPIER.init();
});

const SEEDS = 400;

describe('hundreds of high streets', () => {
  const wrong: string[] = [];
  const say = (seed: number, what: string) => void (wrong.length < 12 && wrong.push(`seed ${seed}: ${what}`));
  const clean = () => expect(wrong.splice(0)).toEqual([]);
  const streets: Street[] = Array.from({ length: SEEDS }, (_, i) => {
    const { plan, kinds } = streetFrom(i + 1, 'highStreet');
    return { seed: i + 1, plan, left: furnish(plan, kinds, i + 1, 1 + (i % 2)) };
  });
  /** Every shop there is, and what's in the front of it. */
  const shops = streets.flatMap(({ seed, plan, left }) =>
    plan.houses.flatMap(({ shop }, h) => {
      if (!shop) return [];
      const things = inHouse(plan, left, h);
      return [{ seed, trade: shop.trade, since: left.owners[h]!.since, things, front: things.filter(({ room }) => plan.rooms[room]!.name === 'shop') }];
    }),
  );
  const count = (things: readonly { readonly type: TypeKey }[], ...types: TypeKey[]) => things.filter(({ type }) => types.includes(type)).length;
  const middling = (numbers: readonly number[]) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)]!;

  it('can be walked all over from the van', () => {
    for (const street of streets) walkable(street, say);
    clean();
  }, 120000);

  it('has nothing standing inside anything else', () => {
    for (const street of streets) crowding(street, say);
    clean();
  });

  it('has something worth stopping for in every building, and somewhere open to start with', () => {
    for (const { seed, plan, left } of streets) {
      plan.houses.forEach((_, h) => {
        if (inHouse(plan, left, h).reduce((sum, thing) => sum + worthOf(thing), 0) < LEFT.worthwhile) say(seed, `nothing much in ${h}`);
      });
      for (const i of left.locked) if (plan.doors[i]!.kind === 'gate' || left.angles[i] || left.hurt[i]! >= 1) say(seed, `door ${i} is locked and can't be`);
    }
    clean();
  });

  it('has every sort of shop, each with what it sells and somewhere to pay', () => {
    const sells: Readonly<Record<Trade, [many: number, ...types: TypeKey[]]>> = {
      toys: [25, 'pudge', 'folk', 'fieldToy', 'bear', 'rabbit', 'doll', 'figure', 'fenling', 'hero', 'dinosaur', 'cityMonster', 'mecha', 'toyCar', 'locomotive', 'plaything', 'duck', 'toyRobot', 'toyGun'],
      books: [60, 'book'],
      music: [20, 'record', 'film', 'gameCase'],
      charity: [30, ...TYPE_KEYS.filter((type) => typeOf(type).kind === 'fun')],
      corner: [6, 'tin', 'jar', 'packet', 'bottle', 'longLife', 'bread', 'toiletRoll', 'soap', 'toothpaste', 'matches', 'lighter', 'batteries'],
      pub: [3, 'tankard', 'glass', 'beerPump'],
      cafe: [3, 'mug', 'plate', 'teapot', 'glass'],
    };
    for (const [trade, [many, ...types]] of Object.entries(sells) as [Trade, [number, ...TypeKey[]]][]) {
      const all = shops.filter((shop) => shop.trade === trade);
      expect(all.length, trade).toBeGreaterThan(SEEDS / 20);
      const whole = all.filter(({ since }) => since === 'nothing');
      expect(middling(whole.map(({ front }) => count(front, ...types))), trade).toBeGreaterThan(many);
      expect(all.filter(({ front }) => count(front, 'counter')).length / all.length, trade).toBeGreaterThan(0.97);
      expect(all.filter(({ front }) => count(front, 'till')).length / all.length, trade).toBeGreaterThan(0.9);
    }
    // Somewhere to sit.
    for (const trade of ['pub', 'cafe'] as const) expect(middling(shops.filter((shop) => shop.trade === trade).map(({ front }) => count(front, 'chair', 'barStool'))), trade).toBeGreaterThan(4);
  });

  it('never has more than a phone can take, or anybody could want', () => {
    for (const { seed, left } of streets) if (left.things.length > 1500) say(seed, `${left.things.length} things`);
    clean();
    for (const { front, trade } of shops) for (const [type, most] of Object.entries(STOCK.most)) if (count(front, type as TypeKey) > most * 2.5 + 6) expect.fail(`${count(front, type as TypeKey)} of ${type} in a ${trade}`);
    // Less to eat than it looks, even in a shop that sold it.
    const food = shops.filter(({ trade }) => trade === 'corner').map(({ front }) => front.reduce((sum, thing) => sum + (useOf(thing)?.food ?? 0), 0) / 0.3);
    expect(middling(food)).toBeLessThan(7);
    expect(middling(food)).toBeGreaterThan(2);
  });

  it('has things you’d hardly ever find in a house', () => {
    const suburbs = Array.from({ length: 120 }, (_, i) => {
      const { plan, kinds } = streetFrom(i + 1);
      return furnish(plan, kinds, i + 1, 2).things;
    });
    const often = (list: readonly (readonly { readonly type: TypeKey }[])[], type: TypeKey) => list.filter((things) => count(things, type)).length / list.length;
    const here = streets.map(({ left }) => left.things);
    const only = TYPE_KEYS.filter((type) => often(here, type) > 0.1 && often(suburbs, type) < often(here, type) / 5);
    expect(only.length, only.join()).toBeGreaterThanOrEqual(5);
    for (const type of ['setGuide', 'jukebox', 'pinball', 'giantToy', 'poster', 'beerPump'] as const) expect(often(here, type), type).toBeGreaterThan(often(suburbs, type) * 1.5);
    // Few enough to be pleased with.
    const each = (list: readonly (readonly { readonly type: TypeKey }[])[], type: TypeKey) => list.reduce((sum, things) => sum + count(things, type), 0) / list.length;
    for (const type of ['figure', 'fenling', 'hero', 'record', 'comic'] as const) expect(each(here, type), type).toBeGreaterThan(each(suburbs, type) * 1.4);
    for (const type of ['figure', 'fenling'] as const) expect(each(suburbs, type), type).toBeLessThan(4);
  });
});

describe('a high street that has really been built', () => {
  it('has everything standing safely, and next to nothing left out for want of room', () => {
    const wrong: string[] = [];
    let [planned, missing] = [0, 0];
    // Between them, one of each.
    for (const seed of [1, 5, 7]) {
      const { plan, kinds } = streetFrom(seed, 'highStreet');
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
});
