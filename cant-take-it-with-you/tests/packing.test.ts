import { describe as group, expect, it } from 'vitest';
import { nameOf, packable, TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { inside, isFree, overlapping, planDrop, planTurn, type Packed } from '../src/items/packing';
import { drawerOf, ItemStore, type Location } from '../src/items/store';
import { makeRng } from '../src/rng';
import { GRIDS } from '../src/tuning';

const grid = GRIDS.backpack;
const PACKED = TYPE_KEYS.filter(packable);
const somewhere: Location = { place: 'world', at: [0, 0, 0], turn: [0, 0, 0, 1], rest: 0, wall: false };

/** Everything else, with a chest whose top drawer things can start in. */
function storeWithDrawer() {
  const store = new ItemStore();
  return { store, drawer: drawerOf(store.add('chest', 0, somewhere).id, 0) };
}

const one = { cols: 1, rows: 1 };
const bar = { cols: 1, rows: 4 };
const bear = { cols: 2, rows: 2 };
const at = (id: string, footprint: typeof one, col: number, row: number, turned = false): Packed => ({ id, footprint, col, row, turned });

group('packing', () => {
  it('fits an item where it is dropped', () => {
    expect(planDrop(grid, [], { id: 'a', footprint: bear, turned: false }, 3, 2, null)).toEqual({
      kind: 'fit',
      spot: { col: 2, row: 1, turned: false },
    });
  });

  it('brings a drop near the edge back inside', () => {
    for (const [x, y] of [[-3, -3], [40, 2], [3, 40]] as const) {
      const plan = planDrop(grid, [], { id: 'a', footprint: bar, turned: false }, x, y, null);
      expect(plan.kind).toBe('fit');
      expect(inside(grid, bar, plan.spot)).toBe(true);
    }
  });

  it('tries it on its side before refusing', () => {
    // Only the bottom row is free, so an upright bar has nowhere to go.
    const packed = [at('w', { cols: 6, rows: 4 }, 0, 0)];
    expect(planDrop(grid, packed, { id: 'a', footprint: bar, turned: false }, 3, 4.5, null)).toEqual({
      kind: 'fit',
      spot: { col: 1, row: 4, turned: true },
    });
  });

  it('swaps with a single thing in the way, which goes back where the held one came from', () => {
    const packed = [at('b', bear, 0, 0)];
    expect(planDrop(grid, packed, { id: 'a', footprint: bear, turned: false }, 1, 1, null)).toEqual({
      kind: 'swap',
      spot: { col: 0, row: 0, turned: false },
      other: 'b',
      otherSpot: null,
    });
    const both = [...packed, at('a', bear, 4, 3)];
    expect(planDrop(grid, both, { id: 'a', footprint: bear, turned: false }, 1, 1, { col: 4, row: 3, turned: false })).toEqual({
      kind: 'swap',
      spot: { col: 0, row: 0, turned: false },
      other: 'b',
      otherSpot: { col: 4, row: 3, turned: false },
    });
  });

  it('refuses when two things are in the way', () => {
    const packed = [at('w', { cols: 3, rows: 5 }, 0, 0), at('v', { cols: 3, rows: 5 }, 3, 0)];
    expect(planDrop(grid, packed, { id: 'a', footprint: bear, turned: false }, 3, 2, null).kind).toBe('refuse');
  });

  it('turns an item where it lies, shuffling along if it must, or not at all', () => {
    expect(planTurn(grid, [at('a', bar, 5, 0)], 'a')).toMatchObject({ turned: true, col: 2 });
    const hemmedIn = [at('a', bar, 0, 0), at('w', { cols: 5, rows: 5 }, 1, 0)];
    expect(planTurn(grid, hemmedIn, 'a')).toBeNull();
  });

  it('lets every kind of item in, turn both ways, and out again', () => {
    for (const type of PACKED) {
      const { store, drawer } = storeWithDrawer();
      const { id } = store.add(type, 0, { place: 'container', container: drawer });
      const { footprint } = typeOf(type);
      const plan = planDrop(grid, [], { id, footprint, turned: false }, 3, 2.5, null);
      expect(plan.kind).toBe('fit');
      store.move({ [id]: { place: 'grid', space: 'backpack', ...plan.spot } });
      for (const turned of [true, false]) {
        // The very biggest only go in one way round.
        if (!inside(grid, footprint, { col: 0, row: 0, turned: true })) break;
        const spot = planTurn(grid, store.packedIn('backpack'), id);
        expect(spot?.turned).toBe(turned);
        store.move({ [id]: { place: 'grid', space: 'backpack', ...spot! } });
      }
      store.move({ [id]: { place: 'container', container: drawer } });
      expect(store.packedIn('backpack')).toHaveLength(0);
      expect(store.inContainer(drawer).map((item) => item.id)).toEqual([id]);
    }
  });
});

group('items', () => {
  it('never duplicates, loses or overlaps anything, whatever you do', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const rng = makeRng(seed);
      const { store, drawer } = storeWithDrawer();
      const ids = Array.from({ length: 24 }, () => {
        const type = PACKED[Math.floor(rng() * PACKED.length)]!;
        return store.add(type, 0, { place: 'container', container: drawer }).id;
      });
      for (let turn = 0; turn < 150; turn++) {
        const id = ids[Math.floor(rng() * ids.length)]!;
        const { type, location } = store.get(id);
        const what = rng();
        if (what < 0.12) store.move({ [id]: { place: 'container', container: drawer } });
        else if (what < 0.2) store.move({ [id]: somewhere });
        else if (what < 0.26 && !store.inHands()) store.move({ [id]: { place: 'hands', rest: 0 } });
        else if (what < 0.35 && location.place === 'grid') {
          const spot = planTurn(grid, store.packedIn('backpack'), id);
          if (spot) store.move({ [id]: { place: 'grid', space: 'backpack', ...spot } });
        } else {
          const from = location.place === 'grid' ? location : null;
          const held = { id, footprint: typeOf(type).footprint, turned: from?.turned ?? rng() < 0.5 };
          const plan = planDrop(grid, store.packedIn('backpack'), held, rng() * 7 - 0.5, rng() * 6 - 0.5, from);
          if (plan.kind === 'refuse') continue;
          const moves = { [id]: { place: 'grid', space: 'backpack', ...plan.spot } as const };
          if (plan.kind === 'swap') {
            const to = plan.otherSpot ? ({ place: 'grid', space: 'backpack', ...plan.otherSpot } as const) : location;
            store.move({ ...moves, [plan.other]: to });
          } else store.move(moves);
        }
        const packed = store.packedIn('backpack');
        const out = store.inWorld().length - 1 + (store.inHands() ? 1 : 0);
        expect(packed.length + store.inContainer(drawer).length + out).toBe(ids.length);
        for (const p of packed) {
          expect(inside(grid, p.footprint, p)).toBe(true);
          expect(overlapping(packed, p.footprint, p).map((o) => o.id)).toEqual([p.id]);
        }
      }
    }
  });

  it('leaves everything alone if any part of a move is impossible', () => {
    const { store, drawer } = storeWithDrawer();
    const a = store.add('bear', 0, { place: 'grid', space: 'backpack', col: 0, row: 0, turned: false });
    const b = store.add('tin', 0, { place: 'container', container: drawer });
    expect(() =>
      store.move({
        [a.id]: { place: 'container', container: drawer },
        [b.id]: { place: 'grid', space: 'backpack', col: 9, row: 0, turned: false },
      }),
    ).toThrow();
    expect(store.get(a.id)).toEqual(a);
    expect(store.get(b.id)).toEqual(b);
  });

  it('are only ever in one pair of hands, and furniture is never packed', () => {
    const { store, drawer } = storeWithDrawer();
    const sofa = store.add('sofa', 0, somewhere);
    const chair = store.add('chair', 0, { place: 'hands', rest: 0 });
    expect(() => store.move({ [sofa.id]: { place: 'hands', rest: 0 } })).toThrow();
    // It would fit. It still isn't allowed.
    expect(isFree(grid, [], typeOf('chair').footprint, { col: 0, row: 0, turned: false })).toBe(true);
    expect(() => store.move({ [chair.id]: { place: 'grid', space: 'backpack', col: 0, row: 0, turned: false } })).toThrow();
    expect(() => store.move({ [chair.id]: { place: 'container', container: drawer } })).toThrow();
    expect(() => store.add('sock', 0, { place: 'container', container: drawerOf(sofa.id, 0) })).toThrow();
    expect(() => store.add('sock', 0, { place: 'container', container: drawer.replace('/0', '/3') })).toThrow();
  });

  it('are named in a few words, with no two alike', () => {
    const seen = new Set<string>();
    for (const type of TYPE_KEYS) {
      typeOf(type).variations.forEach((_, i) => {
        const { name, detail } = nameOf(type, i);
        const words = `${name} (${detail})`;
        expect(words.length, words).toBeLessThan(38);
        expect(words, 'a name, not a sentence').not.toMatch(/[.;:!?]/);
        expect(seen.has(words), `two things called ${words}`).toBe(false);
        seen.add(words);
      });
    }
  });

  it('are all small enough for the squares they claim', () => {
    for (const type of PACKED) {
      const { footprint, size, cloth } = typeOf(type);
      if (cloth) continue;
      expect(size[0], type).toBeLessThanOrEqual(footprint.cols * 0.09 + 1e-9);
      expect(size[2], type).toBeLessThanOrEqual(footprint.rows * 0.09 + 1e-9);
      expect(isFree(grid, [], footprint, { col: 0, row: 0, turned: false })).toBe(true);
    }
  });
});
