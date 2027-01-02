import RAPIER from '@dimforge/rapier3d-compat';
import { Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import './canvas';
import { Handling } from '../src/handling';
import { basinsOf } from '../src/house/plan';
import { TYPE_KEYS, typeOf, useOf, type TypeKey } from '../src/items/catalogue';
import { ItemStore, type Location } from '../src/items/store';
import { contentsOf, cupsIn, isVessel } from '../src/items/vessels';
import { Journey } from '../src/journey';
import { Life } from '../src/life/body';
import { spendNight } from '../src/life/night';
import { furnish } from '../src/street/furnish';
import { standing } from '../src/street/basins';
import { streetFrom } from '../src/street/street';
import { BODY, LIFE, STANDING_WATER } from '../src/tuning';
import { wordsFor } from '../src/ui';
import { World } from '../src/world/world';

beforeAll(async () => {
  await RAPIER.init();
});

const inWorld = (rest = 0, turn: readonly [number, number, number, number] = [0, 0, 0, 1]): Location => ({ place: 'world', at: [0, 0, 0], turn, rest, wall: false });
const vessels = TYPE_KEYS.filter(isVessel);

describe('water in things', () => {
  it('is in everything you’d expect it to go in', () => {
    for (const type of ['bottle', 'milkBottle', 'carton', 'mug', 'glass', 'vase', 'saucepan', 'kettle', 'bucket', 'washingUpBowl', 'wateringCan', 'waterButt', 'tinBath'] as const) expect(vessels, type).toContain(type);
    for (const type of vessels) if (type !== 'bottle') expect(typeOf(type).holds!.water!.new, type).toBe(0);
  });

  it('is said by how much there is', () => {
    const store = new ItemStore();
    const pan = store.add('saucepan', 0, inWorld()).id;
    expect(wordsFor(store.get(pan))).toBe('Saucepan (Steel)');
    expect(useOf(store.get(pan))).toBeNull();
    store.mark(pan, { level: { water: 4.5 } });
    expect(wordsFor(store.get(pan))).toBe('Saucepan (Half full)');
    expect(useOf(store.get(pan))!.water).toBeCloseTo(4.5 * LIFE.cup);
    const bottle = store.add('bottle', 0, inWorld()).id;
    expect(wordsFor(store.get(bottle))).toBe('Water (1 litre)');
    store.mark(bottle, { level: { water: 3 } });
    expect(wordsFor(store.get(bottle))).toBe('Water (Half full)');
    store.mark(bottle, { level: { water: 0 } });
    expect(wordsFor(store.get(bottle))).toBe('Bottle (Empty)');
    expect(wordsFor(store.add('carton', 0, inWorld()))).toMatch(/Empty/);
  });

  it('weighs something, and makes everything that holds it look different', () => {
    const store = new ItemStore();
    for (const type of vessels) {
      const { id } = store.add(type, 0, inWorld());
      const { most, new: made } = typeOf(type).holds!.water!;
      store.mark(id, { level: { water: made ? 0 : most } });
      expect(contentsOf(store.get(id)).length, type).toBe(1);
      const other = store.add(type, 0, inWorld()).id;
      expect(Math.abs(store.weightOf(id) - store.weightOf(other)), type).toBeCloseTo(most / 6, 1);
    }
  });

  it('spills out of anything open in a bag or a drawer, or on its side, and never in the van', () => {
    const open: readonly TypeKey[] = vessels.filter((type) => typeOf(type).open && typeOf(type).kind !== 'furniture');
    for (const type of open) {
      const store = new ItemStore();
      const box = store.add('cardboardBox', 0, inWorld()).id;
      const spilt: string[] = [];
      store.onSpill = (id) => spilt.push(id);
      const { id } = store.add(type, 0, { place: 'hands', rest: 0 });
      const fill = () => store.mark(id, { level: { water: 1 } });
      fill();
      for (const to of [inWorld(), { place: 'grid', space: 'van', col: 0, row: 0, turned: false }, { place: 'hands', rest: 0 }] as const) {
        store.move({ [id]: to });
        expect(cupsIn(store.get(id)), `${type} ${to.place}`).toBe(1);
      }
      for (const to of [{ place: 'grid', space: 'backpack', col: 1, row: 2, turned: false }, { place: 'container', container: `${box}/0` }, inWorld(0, [0, 0, Math.SQRT1_2, Math.SQRT1_2])] as const) {
        fill();
        spilt.length = 0;
        store.move({ [id]: to });
        expect(cupsIn(store.get(id)), `${type} ${to.place}`).toBe(0);
        expect(spilt).toEqual([id]);
        store.move({ [id]: { place: 'hands', rest: 0 } });
      }
    }
  });

  it('stays in a bottle whatever you do with it', () => {
    const store = new ItemStore();
    const { id } = store.add('bottle', 0, { place: 'hands', rest: 0 });
    for (const to of [{ place: 'grid', space: 'backpack', col: 1, row: 2, turned: false }, inWorld(1), inWorld(0, [0, 0, Math.SQRT1_2, Math.SQRT1_2])] as const) {
      store.move({ [id]: to });
      expect(cupsIn(store.get(id))).toBe(6);
    }
  });

  it('leaves an empty the same size, to be filled again', () => {
    for (const type of TYPE_KEYS) {
      const { leaves, footprint } = typeOf(type);
      if (!leaves) continue;
      expect(typeOf(leaves).footprint, type).toEqual(footprint);
      const store = new ItemStore();
      const { id } = store.add(type, 0, { place: 'grid', space: 'backpack', col: 1, row: 2, turned: false });
      store.empty(id);
      expect(store.get(id).type).toBe(leaves);
      expect(isVessel(leaves)).toBe(true);
      expect(cupsIn(store.get(id))).toBe(0);
    }
  });

  it('survives being saved', () => {
    const store = new ItemStore();
    const { id } = store.add('bucket', 1, inWorld());
    store.mark(id, { level: { water: 7.5 } });
    expect(cupsIn(ItemStore.load(JSON.parse(JSON.stringify(store.save()))).get(id))).toBe(7.5);
  });
});

describe('supper', () => {
  it('has as many cups as it takes, from what’s open first, and leaves the rest', () => {
    const store = new ItemStore();
    const bottle = store.add('bottle', 0, inWorld()).id;
    const bucket = store.add('bucket', 0, inWorld()).id;
    store.mark(bucket, { level: { water: 20 } });
    const night = spendNight(store, new Life({ food: 1, water: 0.5, hours: 21 }), 'bed');
    expect(night.used).toEqual([]);
    expect(night.sips.map(({ id }) => id)).toEqual([bucket]);
    expect(night.sips[0]!.cups).toBeGreaterThanOrEqual(3);
    expect(night.sips[0]!.cups).toBeLessThanOrEqual(LIFE.cups);
    expect(night.lines.some(({ text }) => /^Drank \w+ cups of water\.$/.test(text))).toBe(true);
    expect(night.lines.some(({ text }) => text.includes('last of'))).toBe(false);
    expect(night.sips.some(({ id }) => id === bottle)).toBe(false);
  });

  it('says so when that was the last of it', () => {
    const store = new ItemStore();
    store.add('tin', 0, inWorld());
    const { id } = store.add('bottle', 0, inWorld());
    store.mark(id, { level: { water: 2 } });
    const night = spendNight(store, new Life({ food: 1, water: 0.3, hours: 21 }), 'bed');
    expect(night.sips).toEqual([{ id, cups: 2 }]);
    expect(night.lines.map(({ text }) => text)).toContain('That was the last of the water.');
  });
});

describe('full sinks, baths and toilets', () => {
  it('are rare, and about one street in four has any', () => {
    let some = 0;
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      const { plan } = streetFrom(seed);
      const found = Object.entries(standing(plan, seed));
      if (found.length) some++;
      for (const [i, cups] of found) {
        const { kind } = basinsOf(plan)[Number(i)]!;
        kinds.add(kind);
        expect(cups).toBeLessThanOrEqual(STANDING_WATER[kind].cups[1]);
      }
    }
    expect(some / 400).toBeGreaterThan(0.12);
    expect(some / 400).toBeLessThan(0.38);
    expect(kinds).toEqual(new Set(['sink', 'basin', 'bath', 'toilet']));
  });

  it('can be looked down into and reached, each of them', () => {
    for (const seed of [1, 2, 3, 4]) {
      const { plan } = streetFrom(seed);
      const world = new World(RAPIER, new ItemStore(), new Map(), plan);
      for (const { kind, room, at, low, high } of basinsOf(plan)) {
        const { x, y, z } = at(0.5);
        for (const axis of [0, 1, 2] as const) expect([x, y, z][axis]! > low[axis] && [x, y, z][axis]! < high[axis], `${kind} ${axis}`).toBe(true);
        const { x0, x1, z0, z1, y: floor = 0 } = plan.rooms[room]!;
        // From the middle of the room, or as near to it as an arm will reach.
        const eye = new Vector3((x0 + x1) / 2, floor + BODY.eyeHeight, (z0 + z1) / 2);
        const off = Math.hypot(x - eye.x, z - eye.z);
        if (off > 0.85) eye.set(x + ((eye.x - x) / off) * 0.85, eye.y, z + ((eye.z - z) / off) * 0.85);
        const way = new Vector3(x, y, z).sub(eye).normalize();
        const hit = world.solids.ray(eye, way, BODY.reach);
        expect(hit?.kind, `${kind} on ${seed}`).toBe('fixture');
        expect(hit!.at.y, `${kind} on ${seed}`).toBeGreaterThan(low[1] - 0.08);
      }
      world.free();
    }
  });

  it('can be drunk from and used to fill things, until there’s none left', () => {
    const journey = Journey.begin(3);
    journey.leave(journey.arrive(RAPIER));
    // As if somebody had run it.
    const home = journey.save(journey.arrive(RAPIER), { x: 0, z: 0, yaw: 0, pitch: 0 });
    const again = Journey.from({ ...home, basins: { 0: 10 }, shapes: [], heaps: [] } as unknown as Parameters<typeof Journey.from>[0]);
    expect(again.inBasin(0)).toBe(10);
    const bucket = again.store.add('bucket', 0, { place: 'hands', rest: 0 }).id;
    const offer = new Handling(again).basin(0, again.store.get(bucket))!;
    expect(offer.main).toEqual({ says: 'Fill', deed: { does: 'water', from: 0, to: bucket } });
    expect(again.dip(0, 4, bucket)).toBe(4);
    expect(cupsIn(again.store.get(bucket))).toBe(4);
    expect(again.dip(0, 100)).toBe(6);
    expect(again.inBasin(0)).toBe(0);
    expect(new Handling(again).basin(0, null)).toBeNull();
  });
});

describe('a spanner', () => {
  it('is somewhere on every street', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const { plan, kinds } = streetFrom(seed);
      const { things } = furnish(plan, kinds, seed, 1 + (seed % 9), new Set());
      expect(things.some(({ type }) => type === 'spanner'), `${seed}`).toBe(true);
    }
  });
});
