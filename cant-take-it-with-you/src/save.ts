/**
 * Keeps the home between visits, written as things change. Only ever touches storage names
 * that start with this game's own, because other games share the same storage.
 */
import type { Plan, VanPose } from './house/plan';
import { footprintOf } from './items/catalogue';
import { type Packed, refit } from './items/packing';
import { drawerOf, gridFor, type Item, ItemStore, type Location, type SavedStore, type Site } from './items/store';
import type { Stop } from './items/workings';
import type { Body } from './life/body';
import type { SavedSelf } from './life/self';
import type { SavedUnrest } from './life/unrest';
import { GRIDS } from './tuning';
import { SAVE_VERSION } from './version';
import type { SavedZombie } from './zombies/mind';

const PREFIX = 'cant-take-it-with-you/';
const MAIN = `${PREFIX}save`;
const SHAPE = `${PREFIX}shape/`;
const HEAP = `${PREFIX}drawer/`;
const PERSON = `${PREFIX}person`;

/** Where things lie in a drawer: id, across, along and turn, bottom of the heap first. */
export type Heap = readonly (readonly [id: string, x: number, z: number, angle: number])[];
/**
 * Where you're standing, or sitting if you're at the wheel. `y` is how high up, if you aren't downstairs.
 * The van is here because it moves as often as you do. From before it could, it's where it always was.
 */
export type Person = { readonly x: number; readonly z: number; readonly y?: number; readonly yaw: number; readonly pitch: number; readonly seated?: true; readonly van?: VanPose; /** Whether you left its engine on. */ readonly running?: true };

/** When you last slept, in hours, how long each fridge has been cold for since, and what has run dry. */
export type Running = { readonly since: number; readonly cold: Readonly<Record<string, number>>; readonly stops: readonly Stop[] };

/** How far each door is open, in the order of the plan. */
export type Doors = Readonly<Partial<Record<Site, readonly number[]>>>;

/** The whole game: home, the van, and the street if you're out. */
export type Home = {
  readonly seed: number;
  /** Where you are. Homes saved before there was anywhere else to be don't say. */
  readonly site?: Site;
  /** How many times you've been out. */
  readonly trips?: number;
  /** The hour you can go out again, counted as `body.hours` is. */
  readonly next?: number;
  readonly doors?: Doors;
  /** Where things were out of doors here when you came. */
  readonly found?: Readonly<Record<string, readonly number[]>>;
  readonly person: Person;
  /** How you are, and what time it is. Homes from before you could go hungry don't say. */
  readonly body?: Body;
  /** Who you are: what you like, and how content you are. Homes from before anyone asked don't say. */
  readonly self?: SavedSelf;
  /** Who else is about, where you are. */
  readonly zombies?: readonly SavedZombie[];
  /** Which doors are locked, by their place in the plan. */
  readonly locked?: Doors;
  /** How badly knocked about each door is, and how each window was left. Older homes have neither. */
  readonly hurt?: Doors;
  readonly windows?: Doors;
  /** Litres in the van, and in each car parked in the street, by its place in the plan. Homes from before vans needed any don't say. */
  readonly fuel?: number;
  readonly cars?: Readonly<Record<number, number>>;
  /** The hour up to which it's rained into whatever's outside. */
  readonly rained?: number;
  /** Which places you've been to a lot lately. */
  readonly unrest?: SavedUnrest;
  /** Cups of water in each sink, bath and lavatory there that has any. */
  readonly basins?: Readonly<Record<number, number>>;
  /** How battered the van is, from 0 to 1. Left out while it isn't. */
  readonly battered?: number;
  /** What's happened to things that were left running since you last slept. */
  readonly running?: Running;
  /** A lamp's shade is a thing of its own. From before they came off, this isn't here. */
  readonly shades?: true;
  /** The walls of the street you're in, whole. Without it, it's the one street there used to be. */
  readonly street?: Plan;
  readonly store: SavedStore;
  /** Things that were still in the air. */
  readonly falling: readonly string[];
  /** How each loose cloth lies. */
  readonly shapes: ReadonlyMap<string, Int16Array>;
  readonly heaps: ReadonlyMap<string, Heap>;
};

type Core = Omit<Home, 'shapes' | 'heaps'>;
/** What changes all the time. It's small, so it's written often, on its own. */
type Lately = Pick<Home, 'site' | 'trips' | 'person' | 'body' | 'zombies'>;
type Main = { readonly version: number } & Core;

/** The parts of the browser's storage that are used. */
export type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

export class UnreadableSave extends Error {}

function names(shelf: Shelf): string[] {
  const all: string[] = [];
  for (let i = 0; i < shelf.length; i++) {
    const name = shelf.key(i);
    if (name?.startsWith(PREFIX)) all.push(name);
  }
  return all;
}

export function readHome(shelf: Shelf): Home | null {
  const text = shelf.getItem(MAIN);
  if (text === null) return null;
  try {
    const saved = JSON.parse(text) as Main;
    if (saved.version !== SAVE_VERSION) throw new Error(`version ${saved.version}`);
    const main = shaded(repacked(saved));
    // Checks that nothing is in two places, or in a place it can't be.
    ItemStore.load(main.store);
    const shapes = new Map<string, Int16Array>();
    const heaps = new Map<string, Heap>();
    for (const name of names(shelf)) {
      const value = shelf.getItem(name)!;
      if (name.startsWith(SHAPE)) shapes.set(name.slice(SHAPE.length), fromText(value));
      if (name.startsWith(HEAP)) heaps.set(name.slice(HEAP.length), JSON.parse(value) as Heap);
    }
    const { version: _, ...core } = main;
    return { ...core, ...latelyIn(shelf, main), shapes, heaps };
  } catch (error) {
    throw new UnreadableSave(String(error));
  }
}

/** The backpack used to be a plain oblong. Whatever was in a corner it hasn't got now goes elsewhere in it, or in the van, or if it must at your feet. */
function repacked(main: Main): Main {
  const packedIn = (space: 'backpack' | 'van', items: readonly Item[]): Packed[] =>
    items.flatMap(({ id, type, location }) => (location.place === 'grid' && location.space === space ? [{ ...location, id, footprint: footprintOf(type, space === 'backpack') }] : []));
  const moves = new Map<string, Location>();
  const over: Item[] = [];
  const grid = gridFor(main.store.items.flatMap(({ type, location }) => (location.place === 'worn' ? [type] : [])));
  for (const [id, spot] of refit(grid, packedIn('backpack', main.store.items))) {
    if (spot) moves.set(id, { place: 'grid', space: 'backpack', ...spot });
    else over.push(main.store.items.find((item) => item.id === id)!);
  }
  if (!moves.size && !over.length) return main;
  const van = packedIn('van', main.store.items);
  const falling: string[] = [];
  for (const { id, type } of over) {
    const item = { id, footprint: footprintOf(type, false), col: GRIDS.van.cols, row: 0, turned: false };
    const spot = refit(GRIDS.van, [...van, item]).get(id);
    if (spot) {
      van.push({ ...item, ...spot });
      moves.set(id, { place: 'grid', space: 'van', ...spot });
      continue;
    }
    const { x, z, y = 0 } = main.person;
    moves.set(id, { place: 'world', at: [x, y + 0.4 + falling.length * 0.2, z], turn: [0, 0, 0, 1], rest: 0, wall: false, ...(main.site === 'street' ? { site: 'street' } : {}) });
    falling.push(id);
  }
  const items = main.store.items.map((item) => (moves.has(item.id) ? { ...item, location: moves.get(item.id)! } : item));
  return { ...main, store: { ...main.store, items }, falling: [...main.falling, ...falling] };
}

/** Lamps used to come with their shades on for good. Each gets the same one back, to take off or not. */
function shaded(main: Main): Main {
  if (main.shades) return main;
  const { items } = main.store;
  let { next } = main.store;
  const full = new Set(items.flatMap(({ location }) => (location.place === 'container' ? [location.container] : [])));
  const shades = items.flatMap(({ id, type, variation }): Item[] => {
    const container = drawerOf(id, 0);
    if ((type !== 'tableLamp' && type !== 'floorLamp') || full.has(container)) return [];
    const shade = type === 'floorLamp' ? 'bigLampshade' : 'lampshade';
    return [{ id: `${shade}-${next++}`, type: shade, variation: type === 'tableLamp' && variation === 1 ? 1 : 0, location: { place: 'container', container } }];
  });
  return { ...main, shades: true, store: { next, items: [...items, ...shades] } };
}

/** How you are is written more often than the rest, on its own. Only good if it's from the same place and the same trip. */
function latelyIn(shelf: Shelf, { site = 'home', trips = 0 }: Main): Partial<Lately> {
  try {
    const saved = JSON.parse(shelf.getItem(PERSON) ?? 'null') as (Person & Omit<Lately, 'person'>) | null;
    if (!saved || saved.site !== site || (saved.trips ?? trips) !== trips) return {};
    const { x, z, y = 0, yaw, pitch, body, zombies, seated, van, running } = saved;
    if (![x, y, z, yaw, pitch, ...(van ? [van.x, van.z, van.yaw] : [])].every(Number.isFinite)) return {};
    return { person: { x, z, ...(y ? { y } : {}), yaw, pitch, ...(seated ? { seated } : {}), ...(van ? { van } : {}), ...(running ? { running } : {}) }, ...(body ? { body } : {}), ...(zombies ? { zombies } : {}) };
  } catch {
    return {};
  }
}

/** Clears this game's data and nothing else. */
export function forget(shelf: Shelf): void {
  for (const name of names(shelf)) shelf.removeItem(name);
}

/** What the keeper needs to know, asked for only when it's about to write. */
export type Source = {
  readonly main: () => Core;
  readonly lately: () => Lately;
  readonly shapes: ReadonlyMap<string, Int16Array>;
  readonly heaps: ReadonlyMap<string, Heap>;
};

export class Keeper {
  readonly #shapes = new Map<string, Int16Array>();
  readonly #heaps = new Map<string, Heap>();
  #changed = false;
  #moved = false;
  #wait = 0;
  /** Seconds since everything was last written. */
  #since = Infinity;
  /** Told when saving stops working, and when it starts again. */
  onTrouble: (trouble: boolean) => void = () => {};
  #trouble = false;

  constructor(
    readonly shelf: Shelf,
    readonly source: Source,
    /** What's already written down. */
    saved?: Pick<Home, 'shapes' | 'heaps'> | null,
  ) {
    for (const [id, shape] of saved?.shapes ?? []) this.#shapes.set(id, shape);
    for (const [container, heap] of saved?.heaps ?? []) this.#heaps.set(container, heap);
  }

  /** Something has changed, so write soon. But not over and over, for as long as somebody's beating a door down. */
  touch(): void {
    if (!this.#changed) this.#wait = Math.max(0.35, 2.5 - this.#since);
    this.#changed = true;
  }

  /** You've only walked about, or got a little hungrier. */
  touchPerson(): void {
    if (!this.#changed && !this.#moved) this.#wait = 0.8;
    this.#moved = true;
  }

  step(dt: number): void {
    this.#since += dt;
    if (!this.#changed && !this.#moved) return;
    if ((this.#wait -= dt) > 0) return;
    if (this.#changed) this.write();
    else this.#writePerson();
  }

  /** Writes now, without waiting, as when you've just been hurt. */
  now(): void {
    if (this.#changed) this.write();
    else this.#writePerson();
  }

  /** Never writes again. There's nobody left to write about. */
  stop(): void {
    this.#stopped = true;
  }
  #stopped = false;

  #writePerson(): void {
    if (this.#stopped) return;
    const { person, site = 'home', ...rest } = this.source.lately();
    this.#moved = false;
    try {
      this.shelf.setItem(PERSON, JSON.stringify({ ...person, site, ...rest }));
    } catch {
      // It's written with everything else too, so it isn't worth a warning.
    }
  }

  /** Writes everything that has changed since last time. */
  write(): void {
    if (this.#stopped) return;
    const { shelf, source } = this;
    try {
      for (const [container, heap] of source.heaps) {
        if (this.#heaps.get(container) === heap) continue;
        shelf.setItem(HEAP + container, JSON.stringify(heap));
        this.#heaps.set(container, heap);
      }
      for (const [id, shape] of source.shapes) {
        if (this.#shapes.get(id) === shape) continue;
        shelf.setItem(SHAPE + id, toText(shape));
        this.#shapes.set(id, shape);
      }
      const main: Main = { version: SAVE_VERSION, ...source.main() };
      shelf.setItem(MAIN, JSON.stringify(main));
      // Only once the rest is safely down.
      for (const id of [...this.#shapes.keys()]) {
        if (source.shapes.has(id)) continue;
        shelf.removeItem(SHAPE + id);
        this.#shapes.delete(id);
      }
      for (const container of [...this.#heaps.keys()]) {
        if (source.heaps.has(container)) continue;
        shelf.removeItem(HEAP + container);
        this.#heaps.delete(container);
      }
      this.#changed = false;
      this.#since = 0;
      this.#writePerson();
      this.#tell(false);
    } catch (error) {
      console.error(error);
      // Most likely full. Keep trying, but not every frame.
      this.#wait = 5;
      this.#tell(true);
    }
  }

  #tell(trouble: boolean): void {
    if (trouble === this.#trouble) return;
    this.#trouble = trouble;
    this.onTrouble(trouble);
  }
}

function toText(shape: Int16Array): string {
  const bytes = new Uint8Array(shape.buffer, shape.byteOffset, shape.byteLength);
  let text = '';
  for (let i = 0; i < bytes.length; i += 4096) text += String.fromCharCode(...bytes.subarray(i, i + 4096));
  return btoa(text);
}

function fromText(text: string): Int16Array {
  const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  return new Int16Array(bytes.buffer);
}

/** A home as one piece of text, for the test scene. */
export const homeToText = (home: Home): string =>
  JSON.stringify({ ...home, shapes: [...home.shapes].map(([id, s]) => [id, toText(s)]), heaps: [...home.heaps] });

export function homeFromText(text: string): Home {
  const home = JSON.parse(text) as Omit<Home, 'shapes' | 'heaps'> & { shapes: [string, string][]; heaps: [string, Heap][] };
  return { ...home, shapes: new Map(home.shapes.map(([id, s]) => [id, fromText(s)])), heaps: new Map(home.heaps) };
}
