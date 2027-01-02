import './canvas';
import { Group, PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { footprintOf, packable, TYPE_KEYS, type TypeKey } from '../src/items/catalogue';
import { fitIn, overlapping, partAt, sides, squaresIn, type Packed } from '../src/items/packing';
import { beltOf } from '../src/items/wearing';
import { ItemStore, type Location, type Space } from '../src/items/store';
import { makeRng } from '../src/rng';
import type { Van } from '../src/scene/van';
import { GRIDS, STOW } from '../src/tuning';
import { Stow, type Side } from '../src/van/stow';

const SMALL = TYPE_KEYS.filter(packable);
const BIGGER = SMALL.filter((type) => Math.min(footprintOf(type, true).cols, footprintOf(type, true).rows) > 1);

/** Looking into the van, with your bag beside it. */
function packing(store: ItemStore) {
  const ended: { to: Side; moved: number; noRoom: number; spills: number }[] = [];
  let across = 0;
  const nothing = () => {};
  const stow = new Stow(store, new PerspectiveCamera(), { bay: new Group() } as unknown as Van, {
    touched: nothing, dragging: nothing, inZone: () => false, takenOut: nothing, moved: nothing, refused: nothing,
    across: () => across++,
    acrossed: (to, moved, noRoom, spills) => ended.push({ to, moved, noRoom, spills }),
  });
  const screen = [844, 390, { top: 52, bottom: 8, left: 78, right: 6 }] as const;
  stow.frame(...screen);
  stow.open();
  /** Runs until it's done, and says how long that took. */
  const finish = (most = 200): number => {
    let seconds = 0;
    while (stow.going && seconds < most) {
      stow.step(1 / 30, 1);
      seconds += 1 / 30;
    }
    return seconds;
  };
  return { stow, ended, finish, count: () => across };
}

/** Puts things wherever there's room, until there's no more. */
function scatter(store: ItemStore, space: Space, from: readonly TypeKey[], most: number, rng: () => number): void {
  for (let i = 0; i < most; i++) {
    const type = from[Math.floor(rng() * from.length)]!;
    const { cols, rows } = store.gridOf(space);
    for (let tries = 0; tries < 30; tries++) {
      try {
        store.add(type, 0, { place: 'grid', space, col: Math.floor(rng() * cols), row: Math.floor(rng() * rows), turned: rng() < 0.5 });
        break;
      } catch {
        // Something's there already.
      }
    }
  }
}
const inside = (store: ItemStore, space: Space) => store.packedIn(space).length;
function sound(store: ItemStore): void {
  for (const space of ['van', 'backpack'] as const) for (const each of store.packedIn(space)) expect(overlapping(store.packedIn(space), each.footprint, each).map(({ id }) => id)).toEqual([each.id]);
}

describe('everything across at once', () => {
  it('goes one at a time out on a trip, a bit slower than you could, and is quick at home', () => {
    for (const hurried of [true, false]) {
      const store = new ItemStore();
      scatter(store, 'backpack', ['tin', 'mug', 'sock', 'bear'], 12, makeRng(3));
      const things = inside(store, 'backpack');
      const { stow, finish, ended, count } = packing(store);
      expect(stow.offers).toEqual({ van: true, backpack: false });
      stow.send('van', hurried);
      const seconds = finish();
      expect(ended).toEqual([{ to: 'van', moved: things, noRoom: 0, spills: 0 }]);
      expect(count()).toBe(things);
      expect(inside(store, 'backpack')).toBe(0);
      expect(stow.offers).toEqual({ van: false, backpack: true });
      if (hurried) expect(seconds / things).toBeGreaterThan(1.2);
      else expect(seconds).toBeLessThan(2);
      expect(STOW.across.away).toBeGreaterThan(STOW.across.home * 8);
      sound(store);
    }
  });

  it('gets less in when you’re in a hurry than it does at home', () => {
    const into = { home: 0, away: 0 };
    for (let seed = 1; seed <= 12; seed++) {
      for (const how of ['home', 'away'] as const) {
        const store = new ItemStore();
        scatter(store, 'van', BIGGER, 30, makeRng(seed));
        scatter(store, 'van', SMALL, 30, makeRng(seed + 50));
        const { stow, finish, ended } = packing(store);
        stow.send('backpack', how === 'away');
        finish();
        sound(store);
        into[how] += store.packedIn('backpack').reduce((sum, { footprint: { cols, rows } }) => sum + cols * rows, 0);
        expect(ended.length).toBe(1);
      }
    }
    const all = squaresIn(GRIDS.backpack) * 12;
    expect(into.home / all).toBeGreaterThan(0.94);
    expect(into.home - into.away).toBeGreaterThan(all * 0.04);
    expect(into.away / all).toBeGreaterThan(0.75);
  });

  it('stops when you say, or take hold of something, or shut the doors', () => {
    const store = new ItemStore();
    scatter(store, 'backpack', ['tin'], 9, makeRng(1));
    const { stow, ended } = packing(store);
    stow.send('van', true);
    for (let i = 0; i < 100; i++) stow.step(1 / 30, 1);
    const gone = inside(store, 'van');
    expect(gone).toBeGreaterThan(0);
    stow.close();
    expect(stow.going).toBeNull();
    for (let i = 0; i < 100; i++) stow.step(1 / 30, 0);
    expect(inside(store, 'van')).toBe(gone);
    expect(ended).toEqual([]);
    sound(store);
  });

  it('leaves what’s on your belt, what only goes in your arms, and what would spill', () => {
    const store = new ItemStore();
    store.add('toolBelt', 0, { place: 'worn' });
    const bar = store.add('crowbar', 0, { place: 'hands', rest: 0 });
    store.move({ [bar.id]: beltOf(store)!.spotFor(bar)! });
    store.add('tin', 0, { place: 'grid', space: 'backpack', col: 1, row: 1, turned: false });
    const first = packing(store);
    first.stow.send('van', true);
    first.finish();
    expect(beltOf(store)!.has).toBe(bar.id);
    expect(store.packedIn('backpack').map(({ id }) => id)).toEqual([bar.id]);

    const van = (col: number): Location => ({ place: 'grid', space: 'van', col, row: 4, turned: false });
    const chair = store.add('chair', 0, van(0));
    const can = store.add('jerrycan', 0, { place: 'grid', space: 'van', col: 8, row: 0, turned: false });
    const pan = store.add('saucepan', 0, van(7));
    store.mark(pan.id, { level: { water: 2 } });
    for (const hurried of [true, false]) {
      const { stow, finish, ended } = packing(store);
      stow.send('backpack', hurried);
      finish();
      expect(store.packedIn('van').map(({ id }) => id).sort()).toEqual([chair.id, pan.id, can.id].sort());
      expect(ended).toEqual([{ to: 'backpack', moved: hurried ? 1 : 0, noRoom: 0, spills: 1 }]);
      // And nothing's put on the belt for you.
      expect(beltOf(store)!.has).toBe(bar.id);
    }
  });

  it('shifts what’s in there already if that makes room, and never loses any of it', () => {
    const grid = { cols: 4, rows: 4 };
    const one = { cols: 1, rows: 1 };
    const at = (id: string, col: number, row: number): Packed => ({ id, footprint: one, col, row, turned: false });
    const packed = [at('a', 1, 1), at('b', 2, 2)];
    const spots = fitIn(grid, packed, [{ id: 'big', footprint: { cols: 4, rows: 3 }, turned: false }]);
    expect([...spots.keys()].sort()).toEqual(['a', 'b', 'big']);
    // Nothing moves that needn't.
    expect([...fitIn(grid, packed, [{ id: 'c', footprint: one, turned: false }]).keys()]).toEqual(['c']);
    // With no room for it however they're arranged, they stay put.
    expect(fitIn(grid, packed, [{ id: 'huge', footprint: { cols: 4, rows: 4 }, turned: false }]).size).toBe(0);
    for (const [id, spot] of spots) {
      const mine = id === 'big' ? { cols: 4, rows: 3 } : one;
      expect(partAt(grid, spot.col)).toBeDefined();
      const { cols, rows } = sides(mine, spot.turned);
      expect(spot.col + cols <= 4 && spot.row + rows <= 4).toBe(true);
    }
  });

  it('is worked out quickly enough not to be noticed', () => {
    const rng = makeRng(9);
    const coming = Array.from({ length: 70 }, (_, i) => ({ id: `${i}`, footprint: footprintOf(SMALL[Math.floor(rng() * SMALL.length)]!, true), turned: false }));
    const from = performance.now();
    fitIn(GRIDS.backpack, [], coming);
    expect(performance.now() - from).toBeLessThan(120);
  });
});
