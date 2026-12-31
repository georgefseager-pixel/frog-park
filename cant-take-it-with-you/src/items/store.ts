/** Every object in the game: one record each, and each in exactly one place. */
import { GRIDS, type GridSize } from '../tuning';
import { packable, typeOf, type TypeKey } from './catalogue';
import { isFree, type Packed, type Spot } from './packing';

export type Space = keyof typeof GRIDS;

export type Location =
  | ({ readonly place: 'grid'; readonly space: Space } & Spot)
  | { readonly place: 'container'; readonly container: string }
  /** `rest` is which way up; see `restsOf`. Cloth is spread out at 0 and folded at 1. */
  | { readonly place: 'hands'; readonly rest: number }
  | Placed;

/** Out in the open. Where its underside's middle is, or for things on a wall, its back's. */
export type Placed = {
  readonly place: 'world';
  readonly at: readonly [x: number, y: number, z: number];
  /** On top of its resting turn, as a quaternion. */
  readonly turn: readonly [x: number, y: number, z: number, w: number];
  readonly rest: number;
  readonly wall: boolean;
};

/** Each drawer of a piece of furniture is a container of its own. */
export const drawerOf = (furniture: string, index: number) => `${furniture}/${index}`;

export type Item = {
  readonly id: string;
  readonly type: TypeKey;
  readonly variation: number;
  readonly location: Location;
};

export class ItemStore {
  readonly #items = new Map<string, Item>();
  #next = 1;

  /** Called after any change, so saving never has to be remembered. */
  onChange: () => void = () => {};

  add(type: TypeKey, variation: number, location: Location): Item {
    const id = `${type}-${this.#next++}`;
    this.#items.set(id, { id, type, variation, location });
    try {
      this.#check([id]);
    } catch (error) {
      this.#items.delete(id);
      throw error;
    }
    this.onChange();
    return this.get(id);
  }

  /** For the test scene only: nothing in the game is ever destroyed yet. */
  discard(id: string): void {
    this.#items.delete(id);
    this.onChange();
  }

  has(id: string): boolean {
    return this.#items.has(id);
  }

  get(id: string): Item {
    const item = this.#items.get(id);
    if (!item) throw new Error(`No item ${id}`);
    return item;
  }

  all(): Item[] {
    return [...this.#items.values()];
  }

  /** Moves several things at once, as a swap must. If any can't go, none do. */
  move(moves: Readonly<Record<string, Location>>): void {
    const before = Object.keys(moves).map((id) => this.get(id));
    for (const item of before) this.#items.set(item.id, { ...item, location: moves[item.id]! });
    try {
      this.#check(Object.keys(moves));
    } catch (error) {
      for (const item of before) this.#items.set(item.id, item);
      throw error;
    }
    this.onChange();
  }

  inHands(): Item | null {
    for (const item of this.#items.values()) if (item.location.place === 'hands') return item;
    return null;
  }

  inWorld(): (Item & { readonly location: Placed })[] {
    return this.all().filter((item): item is Item & { readonly location: Placed } => item.location.place === 'world');
  }

  inContainer(container: string): Item[] {
    return this.all().filter(({ location }) => location.place === 'container' && location.container === container);
  }

  packedIn(space: Space): Packed[] {
    return this.all().flatMap(({ id, type, location }) =>
      location.place === 'grid' && location.space === space
        ? [{ id, footprint: typeOf(type).footprint, col: location.col, row: location.row, turned: location.turned }]
        : [],
    );
  }

  #check(ids: string[]) {
    for (const id of ids) {
      const { type, location } = this.get(id);
      if (location.place === 'hands') {
        const held = this.all().filter((item) => item.location.place === 'hands');
        if (held.length > 1) throw new Error(`Hands are full: ${held.map((item) => item.id).join(', ')}`);
        continue;
      }
      if (location.place === 'world') continue;
      if (!packable(type)) throw new Error(`${id} is too big, and only ever goes in a room or your hands`);
      if (location.place === 'container') {
        const [furniture, index] = location.container.split('/');
        const drawers = this.#items.has(furniture!) ? (typeOf(this.get(furniture!).type).drawers ?? 0) : 0;
        if (!(Number(index) < drawers)) throw new Error(`There's no ${location.container} to put ${id} in`);
        continue;
      }
      const grid: GridSize = GRIDS[location.space];
      const others = this.packedIn(location.space).filter((p) => p.id !== id);
      if (!isFree(grid, others, typeOf(type).footprint, location)) throw new Error(`${id} doesn't fit there`);
    }
  }

  /** Everything needed to build this again exactly. */
  save(): SavedStore {
    return { next: this.#next, items: this.all() };
  }

  static load({ next, items }: SavedStore): ItemStore {
    const store = new ItemStore();
    for (const item of items) store.#items.set(item.id, item);
    store.#next = next;
    store.#check(items.map(({ id }) => id));
    return store;
  }
}

export type SavedStore = { readonly next: number; readonly items: readonly Item[] };
