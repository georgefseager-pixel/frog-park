import { describe as group, expect, it } from 'vitest';
import { footprintOf, nameOf, packable, TYPE_KEYS, typeOf, type TypeKey } from '../src/items/catalogue';
import { inside, isFree, overlapping, planDrop, planTurn, refit, sides, squaresIn, type Packed } from '../src/items/packing';
import { drawerOf, ItemStore, type Location, type NewItem } from '../src/items/store';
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
    const packed = [at('v', { cols: 4, rows: 1 }, 1, 0), at('w', { cols: 6, rows: 4 }, 0, 1)];
    expect(planDrop(grid, packed, { id: 'a', footprint: bar, turned: false }, 3, 5.5, null)).toEqual({
      kind: 'fit',
      spot: { col: 1, row: 5, turned: true },
    });
  });

  it('swaps with a single thing in the way, which goes back where the held one came from', () => {
    const packed = [at('b', bear, 0, 1)];
    expect(planDrop(grid, packed, { id: 'a', footprint: bear, turned: false }, 1, 2, null)).toEqual({
      kind: 'swap',
      spot: { col: 0, row: 1, turned: false },
      other: 'b',
      otherSpot: null,
    });
    const both = [...packed, at('a', bear, 4, 3)];
    expect(planDrop(grid, both, { id: 'a', footprint: bear, turned: false }, 1, 2, { col: 4, row: 3, turned: false })).toEqual({
      kind: 'swap',
      spot: { col: 0, row: 1, turned: false },
      other: 'b',
      otherSpot: { col: 4, row: 3, turned: false },
    });
  });

  it('refuses when two things are in the way', () => {
    const packed = [at('w', { cols: 3, rows: 5 }, 0, 0), at('v', { cols: 3, rows: 5 }, 3, 0)];
    expect(planDrop(grid, packed, { id: 'a', footprint: bear, turned: false }, 3, 2, null).kind).toBe('refuse');
  });

  it('turns an item where it lies, shuffling along if it must, or not at all', () => {
    expect(planTurn(grid, [at('a', bar, 5, 1)], 'a')).toMatchObject({ turned: true, col: 2 });
    const hemmedIn = [at('a', bar, 0, 1), at('w', { cols: 4, rows: 6 }, 1, 0), at('v', bar, 5, 1)];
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
        if (planDrop(grid, [], { id, footprint, turned: true }, 3, 3, null).spot.turned !== true) break;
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

group('a backpack that isn’t square', () => {
  const places = Array.from({ length: 64 }, (_, i) => ({ col: (i % 8) - 1, row: Math.floor(i / 8) - 1, turned: false }));

  it('has a smaller row at the top and no corners at the bottom', () => {
    const has = ({ col, row }: { col: number; row: number }) => inside(grid, one, { col, row, turned: false });
    expect(places.filter(has)).toHaveLength(squaresIn(grid));
    for (const [col, row] of [[0, 0], [5, 0], [0, 5], [5, 5]] as const) expect(has({ col, row }), `${col} ${row}`).toBe(false);
    for (const [col, row] of [[1, 0], [4, 0], [0, 1], [5, 1], [0, 4], [5, 4], [1, 5], [4, 5]] as const) expect(has({ col, row }), `${col} ${row}`).toBe(true);
  });

  it('never lets part of something into a corner it hasn’t got', () => {
    for (const footprint of [one, bar, bear, { cols: 5, rows: 4 }]) {
      for (const turned of [false, true]) {
        for (const spot of places) {
          const { cols, rows } = sides(footprint, turned);
          const squares = Array.from({ length: cols * rows }, (_, i) => ({ col: spot.col + (i % cols), row: spot.row + Math.floor(i / cols), turned: false }));
          expect(inside(grid, footprint, { ...spot, turned })).toBe(squares.every((square) => inside(grid, one, square)));
        }
      }
    }
  });

  it('takes something let go of over a cut corner to the nearest place there is', () => {
    expect(planDrop(grid, [], { id: 'a', footprint: one, turned: false }, 0.8, 0.4, null)).toMatchObject({ kind: 'fit', spot: { row: 0, col: 1 } });
    expect(planDrop(grid, [], { id: 'a', footprint: bear, turned: false }, 0.2, 5.9, null).kind).toBe('fit');
  });

  it('finds somewhere for everything when it’s a different shape from before', () => {
    const was = { cols: 6, rows: 5 };
    const moved = (packed: readonly Packed[]) => {
      const spots = refit(grid, packed);
      const now = packed.flatMap((item) => (spots.get(item.id) === null ? [] : [{ ...item, ...spots.get(item.id) }]));
      for (const item of now) expect(isFree(grid, now.filter(({ id }) => id !== item.id), item.footprint, item), item.id).toBe(true);
      return { spots, now };
    };
    // Only what has to move does.
    const few = moved([at('corner', one, 0, 0), at('middle', bear, 2, 2)]);
    expect([...few.spots.keys()]).toEqual(['corner']);
    expect(few.now).toHaveLength(2);
    // As full as it ever could be, of things of every size.
    for (let seed = 1; seed <= 80; seed++) {
      const rng = makeRng(seed);
      const packed: Packed[] = [];
      for (let i = 0; i < 400; i++) {
        const footprint = { cols: 1 + Math.floor(rng() * 3), rows: 1 + Math.floor(rng() * 3) };
        const spot = { col: Math.floor(rng() * 6), row: Math.floor(rng() * 5), turned: rng() < 0.5 };
        if (isFree(was, packed, footprint, spot)) packed.push({ id: `${i}`, footprint, ...spot });
      }
      const { spots, now } = moved(packed);
      const over = packed.filter(({ id }) => spots.get(id) === null);
      expect(now.length + over.length).toBe(packed.length);
      expect(over.length).toBeLessThanOrEqual(2);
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
    const a = store.add('bear', 0, { place: 'grid', space: 'backpack', col: 0, row: 1, turned: false });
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
    expect(isFree(grid, [], typeOf('chair').footprint, { col: 0, row: 1, turned: false })).toBe(true);
    expect(() => store.move({ [chair.id]: { place: 'grid', space: 'backpack', col: 0, row: 1, turned: false } })).toThrow();
    expect(() => store.move({ [chair.id]: { place: 'container', container: drawer } })).toThrow();
    expect(() => store.add('sock', 0, { place: 'container', container: drawerOf(sofa.id, 0) })).toThrow();
    expect(() => store.add('sock', 0, { place: 'container', container: drawer.replace('/0', '/3') })).toThrow();
  });

  it('are named in a few words, with no two alike', () => {
    const seen = new Set<string>();
    for (const type of TYPE_KEYS) {
      typeOf(type).variations.forEach((_, i) => {
        // A flat box is named after what's in it.
        const of = typeOf(type).variations[i]!.look as TypeKey;
        const { name, detail } = nameOf(type, i, type === 'flatBox' ? { of, variation: 0, n: 1, count: typeOf(of).apart!.boxes } : undefined);
        const words = `${name} (${detail})`;
        expect(words.length, words).toBeLessThan(38);
        expect(words, 'a name, not a sentence').not.toMatch(/[.;:!?]/);
        // Nobody needs telling what colour the car is.
        if (type === 'carBoot' && i) return;
        expect(seen.has(words), `two things called ${words}`).toBe(false);
        seen.add(words);
      });
    }
  });

  it('take the room in a van that they really need, and never more than they used to', () => {
    for (const type of TYPE_KEYS) {
      const { kind, footprint, size, cloth } = typeOf(type);
      const van = footprintOf(type, false);
      // What's for hitting people with says so, for a belt that takes nothing else.
      expect(footprintOf(type, true), type).toEqual(typeOf(type).weapon ? { ...footprint, weapon: true } : footprint);
      if (kind === 'furniture') {
        expect(van, type).toEqual(footprint);
        continue;
      }
      // So that anything already in a van still fits where it is.
      expect(van.cols, type).toBeLessThanOrEqual(footprint.cols);
      expect(van.rows, type).toBeLessThanOrEqual(footprint.rows);
      if (cloth) continue;
      expect(size[0], type).toBeLessThanOrEqual(van.cols * 0.25 + 0.031);
      expect(size[2], type).toBeLessThanOrEqual(van.rows * 0.25 + 0.031);
      expect((van.cols - 1) * 0.25, `${type} is no smaller`).toBeLessThan(size[0]);
      expect((van.rows - 1) * 0.25, `${type} is no smaller`).toBeLessThan(size[2]);
    }
    expect(footprintOf('recordPlayer', false)).toEqual({ cols: 2, rows: 2 });
    expect(footprintOf('stagHead', false)).toEqual({ cols: 2, rows: 3 });
  });

  it('weigh what they weigh, with whatever is in them', () => {
    const { store, drawer } = storeWithDrawer();
    const chest = drawer.split('/')[0]!;
    const empty = store.weightOf(chest);
    for (let i = 0; i < 10; i++) store.add('tin', 0, { place: 'container', container: drawer });
    expect(store.weightOf(chest)).toBeCloseTo(empty + 10 * typeOf('tin').weight);
    for (const type of TYPE_KEYS) if (!packable(type) && !typeOf(type).fixed) expect(typeOf(type).weight, type).toBeGreaterThan(0);
  });

  it('become other things all at once or not at all', () => {
    const { store, drawer } = storeWithDrawer();
    const chest = drawer.split('/')[0]!;
    const bed = store.add('bed', 0, somewhere);
    const box = (n: number): NewItem => ({ type: 'flatBox', variation: 0, part: { of: 'bed', variation: 0, n, count: 3 }, location: somewhere });
    const before = JSON.stringify(store.save());
    store.add('tin', 0, { place: 'container', container: drawer });
    const held = store.add('chair', 0, { place: 'hands', rest: 0 });
    const full = JSON.stringify(store.save());
    expect(() => store.become([chest], [box(1)]), 'something is still in it').toThrow();
    expect(() => store.become([bed.id], [box(1), { ...box(2), location: { place: 'hands', rest: 0 } }]), 'hands are full').toThrow();
    expect(JSON.stringify(store.save())).toBe(full);
    store.discard(held.id);
    const boxes = store.become([bed.id], [box(1), box(2), box(3)]);
    expect(store.has(bed.id)).toBe(false);
    expect(boxes.map(({ part }) => part!.n)).toEqual([1, 2, 3]);
    expect(ItemStore.load(JSON.parse(JSON.stringify(store.save()))).get(boxes[1]!.id).part).toEqual(boxes[1]!.part);
    const [again] = store.become(boxes.map(({ id }) => id), [{ type: 'bed', variation: 0, location: { place: 'hands', rest: 0 } }]);
    expect(store.all().filter(({ type }) => type === 'flatBox' || type === 'bed')).toEqual([again]);
    expect(before).toContain('"bed"');
  });

  it('are all small enough for the squares they claim', () => {
    for (const type of PACKED) {
      const { footprint, size, cloth } = typeOf(type);
      if (cloth) continue;
      expect(size[0], type).toBeLessThanOrEqual(footprint.cols * 0.09 + 1e-9);
      expect(size[2], type).toBeLessThanOrEqual(footprint.rows * 0.09 + 1e-9);
      expect(planDrop(grid, [], { id: 'a', footprint, turned: false }, 3, 3, null).kind, type).toBe('fit');
    }
  });
});
