/** Every object in the game: one record each, and each in exactly one place. */
import { GRIDS, type GridSize } from '../tuning';
import { typeOf, type TypeKey } from './catalogue';
import { isFree, type Packed, type Spot } from './packing';

export type Space = keyof typeof GRIDS;

export type Location =
  | ({ readonly place: 'grid'; readonly space: Space } & Spot)
  | { readonly place: 'container'; readonly container: string };

export type Item = {
  readonly id: string;
  readonly type: TypeKey;
  readonly variation: number;
  readonly location: Location;
};

export class ItemStore {
  readonly #items = new Map<string, Item>();
  #next = 1;

  add(type: TypeKey, variation: number, location: Location): Item {
    const id = `${type}-${this.#next++}`;
    this.#items.set(id, { id, type, variation, location });
    this.#check([id]);
    return this.get(id);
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
      if (location.place !== 'grid') continue;
      const grid: GridSize = GRIDS[location.space];
      const others = this.packedIn(location.space).filter((p) => p.id !== id);
      if (!isFree(grid, others, typeOf(type).footprint, location)) throw new Error(`${id} doesn't fit there`);
    }
  }
}
