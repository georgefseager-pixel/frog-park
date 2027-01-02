import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { Quaternion, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { footprintOf, nameOf, type TypeKey, typeOf } from '../src/items/catalogue';
import { type Item, ItemStore } from '../src/items/store';
import { makeRng } from '../src/rng';
import { forget, homeFromText, homeToText, Keeper, readHome, UnreadableSave, type Shelf } from '../src/save';
import { buildTestHome, TEST_COUNT } from '../src/world/test-home';
import { crowd } from './crowded';
import { World } from '../src/world/world';

beforeAll(async () => {
  await RAPIER.init();
});

class Box implements Shelf {
  readonly things = new Map<string, string>();
  room = Infinity;
  get length() {
    return this.things.size;
  }
  key = (i: number) => [...this.things.keys()][i] ?? null;
  getItem = (name: string) => this.things.get(name) ?? null;
  setItem = (name: string, value: string) => {
    if (value.length > this.room) throw new Error('QuotaExceededError');
    this.things.set(name, value);
  };
  removeItem = (name: string) => void this.things.delete(name);
}

const person = { x: 0.31, z: 1.7, yaw: 0.6123, pitch: -0.2 };

function keep(world: World, shelf: Shelf) {
  return new Keeper(shelf, {
    main: () => ({ seed: 7, shades: true, person, store: world.store.save(), falling: world.falling() }),
    lately: () => ({ person }),
    shapes: world.shapes,
    heaps: new Map(),
  });
}

function open(shelf: Shelf): World {
  const home = readHome(shelf)!;
  const world = new World(RAPIER, ItemStore.load(home.store), new Map(home.shapes));
  world.letFall(home.falling);
  return world;
}

/** Everything about what can be seen of a home. */
function picture(world: World) {
  const at = new Vector3();
  const turn = new Quaternion();
  return world.store.all().map((item) => {
    const loose = world.loose.get(item.id);
    if (loose) return { ...item, points: Array.from(loose.points) };
    if (!world.solids.has(item.id)) return item;
    world.solids.where(item.id, at, turn);
    return { ...item, solid: [...at.toArray(), ...turn.toArray()] };
  });
}

function decorated(): World {
  const world = new World(RAPIER, new ItemStore());
  crowd(world, makeRng(7));
  const rng = makeRng(12);
  // Throw some washing and ornaments about, so nothing is conveniently level.
  for (const type of ['jumper', 'teaTowel', 'sock', 'newspaper', 'gnome', 'mug', 'cone', 'book'] as const) {
    const item = world.store.add(type, 0, { place: 'hands', rest: 0 });
    const at = new Vector3(4.6 + rng(), 1.3, -0.4 + rng());
    world.toss(item.id, at, new Quaternion(), 0, new Vector3(rng() * 2 - 1, 0, rng() * 2 - 1), new Vector3(rng() * 6, rng() * 6, 0));
  }
  world.settleNow();
  return world;
}

describe('the first day', () => {
  it('has everything standing safely, with nothing inside anything else', () => {
    const world = new World(RAPIER, new ItemStore());
    crowd(world, makeRng(3));
    expect(world.anyMoving).toBe(false);
    const wrong: string[] = [];
    for (const { id, type, location } of world.store.inWorld()) {
      if (typeOf(type).cloth) continue;
      const posed = world.solids.posedOf(id);
      const deep = world.solids.overlap(posed, new Vector3(...location.at), new Quaternion(...location.turn), false, (tag) => tag.id === id);
      if ((deep?.deep ?? 0) > 0.004) wrong.push(`${id} sinks into something by ${deep!.deep.toFixed(3)}`);
      if (!world.steadyNow(id)) wrong.push(`${id} is unsteady at ${location.at.map((v) => v.toFixed(2)).join()}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('saving', () => {
  it('gives back an identical home, however often it’s reopened', () => {
    const shelf = new Box();
    const world = decorated();
    keep(world, shelf).write();
    const before = picture(world);
    const once = open(shelf);
    expect(picture(once)).toEqual(before);
    // Time passing changes nothing, and nor does saving it again.
    for (let i = 0; i < 120; i++) once.step(1 / 60);
    keep(once, shelf).write();
    expect(picture(open(shelf))).toEqual(before);
  });

  it('carries on with whatever was falling', () => {
    const shelf = new Box();
    const world = decorated();
    const mug = world.store.add('mug', 0, { place: 'hands', rest: 0 });
    world.toss(mug.id, new Vector3(0, 1.8, 1), new Quaternion(), 0, new Vector3());
    const sock = world.store.add('sock', 0, { place: 'hands', rest: 0 });
    world.toss(sock.id, new Vector3(0.6, 1.8, 1.4), new Quaternion(), 0, new Vector3());
    for (let i = 0; i < 6; i++) world.step(1 / 60);
    keep(world, shelf).write();
    const again = open(shelf);
    expect(again.falling().sort()).toEqual([mug.id, sock.id].sort());
    again.settleNow();
    expect(again.boxOf(mug.id).low.y).toBeLessThan(0.03);
    expect(again.boxOf(sock.id).high.y).toBeLessThan(0.08);
  });

  it('keeps what you were carrying, and drops shapes that are no longer needed', () => {
    const shelf = new Box();
    const world = decorated();
    const keeper = keep(world, shelf);
    keeper.write();
    const jumper = world.store.inWorld().find(({ type }) => type === 'jumper')!;
    expect(shelf.getItem(`cant-take-it-with-you/shape/${jumper.id}`)).not.toBeNull();
    world.remove(jumper.id, { place: 'hands', rest: 0 });
    keeper.write();
    expect(shelf.getItem(`cant-take-it-with-you/shape/${jumper.id}`)).toBeNull();
    expect(open(shelf).store.inHands()?.id).toBe(jumper.id);
  });

  it('never touches another game’s storage', () => {
    const shelf = new Box();
    shelf.setItem('frog-park/save', 'frogs');
    shelf.setItem('cant', 'other');
    keep(decorated(), shelf).write();
    expect([...shelf.things.keys()].filter((name) => !name.startsWith('cant-take-it-with-you/'))).toEqual(['frog-park/save', 'cant']);
    forget(shelf);
    expect([...shelf.things]).toEqual([['frog-park/save', 'frogs'], ['cant', 'other']]);
  });

  it('says so when storage is full, and leaves the last good save alone', () => {
    const shelf = new Box();
    const world = decorated();
    const keeper = keep(world, shelf);
    keeper.write();
    const good = shelf.getItem('cant-take-it-with-you/save');
    const told: boolean[] = [];
    keeper.onTrouble = (trouble) => told.push(trouble);
    shelf.room = 10;
    world.store.add('mug', 0, { place: 'hands', rest: 0 });
    keeper.write();
    expect(shelf.getItem('cant-take-it-with-you/save')).toBe(good);
    shelf.room = Infinity;
    keeper.write();
    expect(told).toEqual([true, false]);
  });

  it('moves what was in the corners of the old backpack, and loses nothing, however full it was', () => {
    // As it was written when the backpack was a plain 6 by 5.
    const old = (packed: readonly (readonly [type: TypeKey, col: number, row: number])[], more: readonly Item[] = []) => {
      const items: Item[] = packed.map(([type, col, row], i) => ({ id: `${type}-${i}`, type, variation: 0, location: { place: 'grid', space: 'backpack', col, row, turned: false } }));
      const shelf = new Box();
      shelf.setItem('cant-take-it-with-you/save', JSON.stringify({ version: 1, seed: 7, person, store: { next: 900, items: [...items, ...more] }, falling: [] }));
      const home = readHome(shelf)!;
      expect(home.store.items.map(({ id, type }) => [id, type])).toEqual([...items, ...more].map(({ id, type }) => [id, type]));
      return { home, store: ItemStore.load(home.store) };
    };
    const few = old([['tin', 0, 0], ['bear', 2, 2]]);
    expect(few.store.get('bear-1').location).toMatchObject({ place: 'grid', space: 'backpack', col: 2, row: 2 });
    expect(few.store.get('tin-0').location).toMatchObject({ place: 'grid', space: 'backpack' });
    // Every square of it, which is two fewer than there are now.
    const full = old(Array.from({ length: 30 }, (_, i) => ['tin', i % 6, Math.floor(i / 6)] as const));
    expect(full.store.packedIn('backpack')).toHaveLength(30);
    // Things too big for it now, one in the backpack and one in a drawer.
    const chest: Item = { id: 'chest-9', type: 'chest', variation: 0, location: { place: 'world', at: [0, 0, 0], turn: [0, 0, 0, 1], rest: 0, wall: false } };
    const big = old([['mirror', 0, 0]], [chest, { id: 'mirror-8', type: 'mirror', variation: 0, location: { place: 'container', container: 'chest-9/0' } }]);
    expect(big.store.get('mirror-0').location).toMatchObject({ place: 'grid', space: 'van' });
    expect(big.store.get('mirror-8').location).toMatchObject({ place: 'container' });
    // And if there's no room in the van, it's at your feet.
    const { cols, rows } = footprintOf('mirror', false);
    const crates: Item[] = [];
    for (let row = 0; row + rows <= 8; row += rows) for (let col = 0; col + cols <= 11; col += cols) crates.push({ id: `mirror-van-${col}-${row}`, type: 'mirror', variation: 0, location: { place: 'grid', space: 'van', col, row, turned: false } });
    const packedOut = old([['mirror', 0, 0]], crates);
    const { location } = packedOut.store.get('mirror-0');
    expect(['world', 'grid']).toContain(location.place);
    if (location.place === 'world') expect(packedOut.home.falling).toEqual(['mirror-0']);
  });

  it('gives lamps from before shades came off the ones they had, just the once', () => {
    const shelf = new Box();
    const lamp = (id: string, type: 'tableLamp' | 'floorLamp', variation: number, location: Item['location']): Item => ({ id, type, variation, location });
    const at = { place: 'world', at: [0, 0, 0], turn: [0, 0, 0, 1], rest: 0, wall: false } as const;
    const items = [lamp('tableLamp-1', 'tableLamp', 0, at), lamp('tableLamp-2', 'tableLamp', 1, { place: 'grid', space: 'van', col: 0, row: 0, turned: false }), lamp('floorLamp-3', 'floorLamp', 1, at)];
    const write = (extra: object) => shelf.setItem('cant-take-it-with-you/save', JSON.stringify({ version: 1, seed: 7, person, falling: [], store: { next: 9, items }, ...extra }));
    write({});
    const { store } = readHome(shelf)!;
    const loaded = ItemStore.load(store);
    expect(['tableLamp-1', 'tableLamp-2', 'floorLamp-3'].map((id) => loaded.partsOf(id).map((part) => part && `${part.type} ${part.variation}`))).toEqual([['lampshade 0'], ['lampshade 1'], ['bigLampshade 0']]);
    expect(store.next).toBe(12);
    // Once they've come off, they don't grow back.
    write({ shades: true });
    expect(readHome(shelf)!.store.items).toHaveLength(3);
  });

  it('refuses a save it can’t read instead of guessing', () => {
    const shelf = new Box();
    expect(readHome(shelf)).toBeNull();
    shelf.setItem('cant-take-it-with-you/save', '{"version":99}');
    expect(() => readHome(shelf)).toThrow(UnreadableSave);
    shelf.setItem('cant-take-it-with-you/save', '{"vers');
    expect(() => readHome(shelf)).toThrow(UnreadableSave);
  });
});

describe('the 500-item test home', () => {
  it('has 500 things out, saves, and reopens the same', () => {
    const home = buildTestHome(RAPIER);
    const text = homeToText(home);
    const back = homeFromText(text);
    expect(back.store.items.filter(({ location }) => location.place === 'world')).toHaveLength(TEST_COUNT);
    expect(back).toEqual({ ...home, store: JSON.parse(JSON.stringify(home.store)) });
    const world = new World(RAPIER, ItemStore.load(back.store), new Map(back.shapes));
    expect(world.anyMoving).toBe(false);
    const names = new Set(home.store.items.map(({ type, variation }) => Object.values(nameOf(type, variation)).join()));
    expect(names.size).toBeGreaterThan(45);
  }, 60000);
});
