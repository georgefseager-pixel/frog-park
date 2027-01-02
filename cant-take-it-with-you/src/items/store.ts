/** Every object in the game: one record each, and each in exactly one place. */
import { FIGHT, GRIDS, type GridSize } from '../tuning';
import { footprintOf, goesIn, packable, typeOf, type Part, type Stuff, type TypeKey, type WornOn } from './catalogue';
import { isFree, type Packed, type Spot } from './packing';
import { wouldSpill, type Growing } from './vessels';

export type Space = keyof typeof GRIDS;
/** What you've got on you: whichever bag it is, and your pockets. The rest are vehicles, which take furniture too. */
const ON_YOU = 'backpack' satisfies Space;

export type Location =
  | ({ readonly place: 'grid'; readonly space: Space } & Spot)
  | { readonly place: 'container'; readonly container: string }
  /** `rest` is which way up; see `restsOf`. Cloth is spread out at 0 and folded at 1. */
  | { readonly place: 'hands'; readonly rest: number }
  /** You've got it on. Where on you depends on what it is. */
  | { readonly place: 'worn' }
  | Placed;

/** Out in the open. Where its underside's middle is, or for things on a wall, its back's. */
export type Placed = {
  readonly place: 'world';
  readonly at: readonly [x: number, y: number, z: number];
  /** On top of its resting turn, as a quaternion. */
  readonly turn: readonly [x: number, y: number, z: number, w: number];
  readonly rest: number;
  readonly wall: boolean;
  /** Which place it's out in. Left out when that's home. */
  readonly site?: 'street';
};
export type Site = 'home' | 'street';
export const siteOf = ({ site }: Placed): Site => site ?? 'home';

/** Each drawer of a piece of furniture is a container of its own. */
export const drawerOf = (furniture: string, index: number) => `${furniture}/${index}`;

export type Item = {
  readonly id: string;
  readonly type: TypeKey;
  readonly variation: number;
  readonly location: Location;
  /** Flat boxes only. */
  readonly part?: Part;
  /** Was wired to a house, and has been undone. */
  readonly freed?: true;
  /** How many nights it's been kept, for food that won't last. */
  readonly nights?: number;
  /** How far out each drawer was left, in metres. More than nothing for anything behind a door means the doors are open. */
  readonly ajar?: readonly number[];
  /** How much is in it of whatever it holds. Left out when nobody has used any. */
  readonly level?: Readonly<Partial<Record<Stuff, number>>>;
  /** Switched on, whether or not there's anything to run it. */
  readonly on?: true;
  /** The generator it's plugged into. */
  readonly plug?: string;
  /** The most anyone has scored on it. */
  readonly best?: number;
  /** How many blows it's been through, if it's something to hit people with. */
  readonly worn?: number;
  /** Nobody's getting into it without a crowbar. */
  readonly locked?: true;
  /** Pots only: what's been planted in it. Without it, whatever it was has died. */
  readonly growing?: Growing;
  /** One of them got hold of it while you had it on. */
  readonly torn?: true;
};

/** Whether a weapon has had most of its life. */
export const isWorn = ({ type, worn = 0 }: Pick<Item, 'type' | 'worn'>): boolean => worn >= (typeOf(type).weapon?.lasts ?? Infinity) * FIGHT.shows;

/** What can be written on something as it's used. */
export type Mark = { readonly [K in 'level' | 'on' | 'plug' | 'best' | 'variation' | 'worn' | 'locked' | 'growing' | 'torn' | 'part']?: Item[K] | null };

/** It's only been knocked or shuffled along a bit, which doesn't pull a plug out. */
const nudged = (from: Location, to: Location): boolean =>
  from.place === 'world' && to.place === 'world' && siteOf(from) === siteOf(to) && Math.hypot(...from.at.map((v, i) => v - to.at[i]!)) < 0.6;

/** Whether something's the right way up to keep water in. Everything that's open stands on its base as it's first put down. */
function level(to: Location): boolean {
  if (to.place === 'hands') return to.rest === 0;
  if (to.place === 'grid') return to.space !== ON_YOU;
  if (to.place === 'container' || to.place === 'worn') return false;
  const [x, , z] = to.turn;
  return to.rest === 0 && 1 - 2 * (x * x + z * z) > 0.9;
}

/** Something that's about to exist. */
export type NewItem = Omit<Item, 'id'>;

export class ItemStore {
  readonly #items = new Map<string, Item>();
  #next = 1;

  /** Called after any change, so saving never has to be remembered. */
  onChange: () => void = () => {};
  /** Called when water has gone everywhere, and said where it was. */
  onSpill: (id: string) => void = () => {};

  add(type: TypeKey, variation: number, location: Location): Item {
    const id = `${type}-${this.#next++}`;
    this.#put({ id, type, variation, location });
    try {
      this.#check([id]);
    } catch (error) {
      this.#items.delete(id);
      this.#dress(id, null);
      throw error;
    }
    this.onChange();
    return this.get(id);
  }

  /**
   * Turns some things into others, as when a bed comes apart into boxes. Either all of it happens or
   * none of it, and nothing with anything still inside can go.
   */
  become(ids: readonly string[], made: readonly NewItem[]): Item[] {
    for (const id of ids) this.get(id);
    const before = [...this.#items];
    const next = this.#next;
    for (const id of ids) this.#items.delete(id);
    const added: string[] = [];
    try {
      const full = this.all().find(({ location }) => location.place === 'container' && ids.includes(location.container.split('/')[0]!));
      if (full) throw new Error(`${full.id} is still inside`);
      for (const item of made) {
        const id = `${item.type}-${this.#next++}`;
        this.#items.set(id, { id, ...item });
        added.push(id);
      }
      this.#check(added);
    } catch (error) {
      this.#items.clear();
      for (const [id, item] of before) this.#items.set(id, item);
      this.#next = next;
      throw error;
    }
    this.onChange();
    return added.map((id) => this.get(id));
  }

  /** Undoes whatever was holding something to the house. */
  free(id: string): void {
    this.#items.set(id, { ...this.get(id), freed: true });
    this.onChange();
  }

  /** Somebody left its drawers or doors open, or has shut them again. */
  leave(id: string, ajar: readonly number[] | null): void {
    const { ajar: _, ...item } = this.get(id);
    this.#items.set(id, ajar ? { ...item, ajar } : item);
    this.onChange();
  }

  /** Everything that's switched on or wound up, so that it can be seen to every moment. */
  get going(): ReadonlySet<string> {
    return this.#going;
  }
  readonly #going = new Set<string>();

  /** How much something has in it. */
  levelOf(id: string, stuff: Stuff): number {
    const { type, level } = this.get(id);
    return level?.[stuff] ?? typeOf(type).holds?.[stuff]?.new ?? 0;
  }

  /**
   * Notes something about one of them: how full it is, or that it's on. Null rubs it out. `quiet` is for what
   * trickles away the whole time, which isn't worth saving at once.
   */
  mark(id: string, { level, ...rest }: Mark, quiet = false): void {
    const was = this.get(id);
    const now: Record<string, unknown> = { ...was, ...rest };
    if (level) now.level = { ...was.level, ...level };
    for (const [name, value] of Object.entries(rest)) if (value === null || value === undefined) delete now[name];
    this.#put(now as Item);
    if (!quiet) this.onChange();
  }

  /** Hitting people does a weapon no good. Returns whether it has just started to show, or has had as many blows as there were in it. */
  wear(id: string, by: number): 'shows' | 'broken' | null {
    const item = this.get(id);
    const lasts = typeOf(item.type).weapon?.lasts;
    if (!lasts) return null;
    const worn = (item.worn ?? 0) + by;
    this.mark(id, { worn }, true);
    return worn >= lasts ? 'broken' : isWorn({ ...item, worn }) && !isWorn(item) ? 'shows' : null;
  }

  #put(item: Item): void {
    this.#items.set(item.id, item);
    this.#dress(item.id, item);
    if (item.on || item.level?.wind) this.#going.add(item.id);
    else this.#going.delete(item.id);
  }

  // What you've got on ------------------------------------------------------------------

  readonly #wearing = new Map<WornOn, string>();
  #grid: GridSize | null = null;

  /** Keeps count of what you're wearing. Null when it isn't anywhere any more. */
  #dress(id: string, item: Item | null): void {
    for (const [on, other] of this.#wearing) if (other === id) this.#wearing.delete(on);
    const wear = item?.location.place === 'worn' && typeOf(item.type).wear;
    if (wear) this.#wearing.set(wear.on, id);
    this.#grid = null;
  }

  /** What you've got on there, if anything. */
  wearing(on: WornOn): Item | null {
    const id = this.#wearing.get(on);
    return id === undefined ? null : this.get(id);
  }

  worn(): Item[] {
    return [...this.#wearing.values()].map((id) => this.get(id));
  }

  /** All of something about your clothes, multiplied together. */
  wears(what: 'harm' | 'steps' | 'running'): number {
    let all = 1;
    for (const id of this.#wearing.values()) all *= typeOf(this.get(id).type).wear?.[what] ?? 1;
    return all;
  }

  /** The squares there are to put things in. What you're wearing decides how many there are on you. */
  gridOf(space: Space): GridSize {
    return space === ON_YOU ? (this.#grid ??= gridFor(this.worn().map(({ type }) => type))) : GRIDS[space];
  }

  /** What's fitted to something, in the order of its slots. */
  partsOf(id: string): (Item | null)[] {
    const { slots = [], drawers = 0 } = typeOf(this.get(id).type);
    return slots.length ? slots.map((_, i) => this.inContainer(drawerOf(id, drawers + i))[0] ?? null) : [];
  }

  /** What a part is fitted to, or null if it isn't. */
  fittedTo(id: string): string | null {
    const { location } = this.get(id);
    if (location.place !== 'container') return null;
    const [into, index] = location.container.split('/') as [string, string];
    return Number(index) >= (typeOf(this.get(into).type).drawers ?? 0) ? into : null;
  }

  /** Food gets older. */
  keep(id: string, nights: number): void {
    this.#items.set(id, { ...this.get(id), nights });
    this.onChange();
  }

  /** And goes off: the same thing, in the same place, but not as it was. */
  turn(id: string, variation: number): void {
    const { nights: _, ...item } = this.get(id);
    this.#items.set(id, { ...item, variation });
    this.onChange();
  }

  /** It's been drunk, and here's the empty. */
  empty(id: string): void {
    const { nights: _, level: __, ...item } = this.get(id);
    this.#items.set(id, { ...item, type: typeOf(item.type).leaves!, variation: 0 });
    this.onChange();
  }

  /** In kilograms, with everything that's in it. */
  weightOf(id: string): number {
    const { type, part } = this.get(id);
    const { weight, drawers = 0, slots, holds = {} } = typeOf(type);
    let own = part ? typeOf(part.of).weight / part.count + weight : weight;
    for (const [stuff, { weighs = 0 }] of Object.entries(holds)) own += weighs * this.levelOf(id, stuff as Stuff);
    if (!drawers && !slots) return own;
    return this.all().reduce((sum, { id: other, location }) => (location.place === 'container' && location.container.startsWith(`${id}/`) ? sum + this.weightOf(other) : sum), own);
  }

  /** It doesn't exist any more. */
  discard(id: string): void {
    this.#items.delete(id);
    this.#dress(id, null);
    this.#going.delete(id);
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
    // Nothing's carried about with its drawers hanging out, or still plugged in.
    for (const { ajar: _, ...item } of before) {
      const { on: _, plug, ...off } = item;
      const to = moves[item.id]!;
      const stops = plug || typeOf(item.type).works?.gives ? !nudged(item.location, to) : to.place !== 'hands' && to.place !== 'world';
      this.#put({ ...(stops ? off : item), location: to });
    }
    try {
      // Change your clothes, and everything in your pockets has to have somewhere to go too.
      const changed = before.some(({ id, location }) => location.place === 'worn' || moves[id]!.place === 'worn');
      this.#check([...Object.keys(moves), ...(changed ? this.packedIn(ON_YOU).map(({ id }) => id) : [])]);
    } catch (error) {
      for (const item of before) this.#put(item);
      throw error;
    }
    for (const { id, type, location } of before) if (typeOf(type).works?.gives && !nudged(location, moves[id]!)) this.#unplugFrom(id);
    for (const item of before) {
      if (!wouldSpill(item) || level(moves[item.id]!)) continue;
      this.mark(item.id, { level: { water: 0 } }, true);
      this.onSpill(item.id);
    }
    this.onChange();
  }

  /** Everything plugged into a generator that isn't there any more. */
  #unplugFrom(id: string): void {
    for (const item of this.all()) {
      if (item.plug !== id) continue;
      const { on: _, plug: __, ...off } = item;
      this.#put(off);
    }
  }

  inHands(): Item | null {
    for (const item of this.#items.values()) if (item.location.place === 'hands') return item;
    return null;
  }

  /** Everything out in the open, everywhere or in one place. */
  inWorld(site?: Site): (Item & { readonly location: Placed })[] {
    return this.all().filter(
      (item): item is Item & { readonly location: Placed } => item.location.place === 'world' && (!site || siteOf(item.location) === site),
    );
  }

  /** Everything something's inside, from the nearest outwards. */
  within(id: string): string[] {
    const { location } = this.get(id);
    if (location.place !== 'container') return [];
    const holder = location.container.split('/')[0]!;
    return [holder, ...this.within(holder)];
  }

  /** What something is in, all the way out to the room, the van, the backpack or your hands. */
  outermost(id: string): Item {
    const item = this.get(id);
    return item.location.place === 'container' ? this.outermost(item.location.container.split('/')[0]!) : item;
  }

  /**
   * Drives away from the street. Everything still there is gone for good, along with whatever's
   * inside it. Returns the names of what went.
   */
  abandon(): string[] {
    const left = this.all().filter(({ id }) => {
      const { location } = this.outermost(id);
      return location.place === 'world' && siteOf(location) === 'street';
    });
    for (const { id } of left) {
      this.#items.delete(id);
      this.#going.delete(id);
    }
    if (left.length) this.onChange();
    return left.map(({ id }) => id);
  }

  inContainer(container: string): Item[] {
    return this.all().filter(({ location }) => location.place === 'container' && location.container === container);
  }

  packedIn(space: Space): Packed[] {
    return this.all().flatMap(({ id, type, location }) =>
      location.place === 'grid' && location.space === space
        ? [{ id, footprint: footprintOf(type, space === ON_YOU), col: location.col, row: location.row, turned: location.turned }]
        : [],
    );
  }

  /** `before`: they were put where they are by an older version, which let bigger things into drawers. */
  #check(ids: string[], before = false) {
    for (const id of ids) {
      const { type, location } = this.get(id);
      if (location.place === 'hands') {
        if (typeOf(type).fixed) throw new Error(`${id} is part of the house`);
        const held = this.all().filter((item) => item.location.place === 'hands');
        if (held.length > 1) throw new Error(`Hands are full: ${held.map((item) => item.id).join(', ')}`);
        continue;
      }
      if (location.place === 'world') continue;
      if (location.place === 'worn') {
        const { wear } = typeOf(type);
        if (!wear) throw new Error(`Nobody could wear ${id}`);
        if (this.all().some((item) => item.id !== id && item.location.place === 'worn' && typeOf(item.type).wear?.on === wear.on)) throw new Error(`There's already something where ${id} goes`);
        continue;
      }
      const vehicle = location.place === 'grid' && location.space !== ON_YOU;
      const old = before && location.place === 'container' && typeOf(type).kind !== 'furniture';
      if (typeOf(type).fixed || !(vehicle || old || packable(type))) throw new Error(`${id} is too big to go in there`);
      if (location.place === 'container') {
        const [furniture, index] = location.container.split('/');
        const { drawers = 0, slots = [] } = this.#items.has(furniture!) ? typeOf(this.get(furniture!).type) : {};
        if (Number(index) < drawers) continue;
        // Parts go where they fit, and only one to each.
        const slot = slots[Number(index) - drawers];
        if (!goesIn(slot, type) || this.inContainer(location.container).length > 1) throw new Error(`There's no ${location.container} to put ${id} in`);
        continue;
      }
      const grid = this.gridOf(location.space);
      const others = this.packedIn(location.space).filter((p) => p.id !== id);
      if (!isFree(grid, others, footprintOf(type, !vehicle), location)) throw new Error(`${id} doesn't fit there`);
    }
  }

  /** Everything needed to build this again exactly. */
  save(): SavedStore {
    return { next: this.#next, items: this.all() };
  }

  static load({ next, items }: SavedStore): ItemStore {
    const store = new ItemStore();
    for (const item of items) store.#put(item);
    store.#next = next;
    store.#check(items.map(({ id }) => id), true);
    return store;
  }
}

/** What there is to put things in, with all this on. */
export function gridFor(worn: readonly TypeKey[]): GridSize {
  const all = worn.flatMap((type) => typeOf(type).wear ?? []);
  const bag: GridSize = all.find(({ holds }) => holds)?.holds ?? GRIDS.backpack;
  const pockets = all.flatMap(({ pockets = [] }) => pockets);
  return pockets.length ? { ...bag, more: [...(bag.more ?? []), ...pockets] } : bag;
}

export type SavedStore = { readonly next: number; readonly items: readonly Item[] };
