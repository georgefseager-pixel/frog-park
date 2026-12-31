/**
 * Keeps the home between visits, written as things change. Only ever touches storage names
 * that start with this game's own, because other games share the same storage.
 */
import { ItemStore, type SavedStore, type Site } from './items/store';
import { SAVE_VERSION } from './version';

const PREFIX = 'cant-take-it-with-you/';
const MAIN = `${PREFIX}save`;
const SHAPE = `${PREFIX}shape/`;
const HEAP = `${PREFIX}drawer/`;
const PERSON = `${PREFIX}person`;

/** Where things lie in a drawer: id, across, along and turn, bottom of the heap first. */
export type Heap = readonly (readonly [id: string, x: number, z: number, angle: number])[];
export type Person = { readonly x: number; readonly z: number; readonly yaw: number; readonly pitch: number };

/** How far each door is open, in the order of the plan. */
export type Doors = Readonly<Partial<Record<Site, readonly number[]>>>;

/** The whole game: home, the van, and the street if you're out. */
export type Home = {
  readonly seed: number;
  /** Where you are. Homes saved before there was anywhere else to be don't say. */
  readonly site?: Site;
  /** How many times you've been out. */
  readonly trips?: number;
  readonly doors?: Doors;
  /** Where things were out at the front of this place when you came. */
  readonly found?: Readonly<Record<string, readonly number[]>>;
  readonly person: Person;
  readonly store: SavedStore;
  /** Things that were still in the air. */
  readonly falling: readonly string[];
  /** How each loose cloth lies. */
  readonly shapes: ReadonlyMap<string, Int16Array>;
  readonly heaps: ReadonlyMap<string, Heap>;
};

type Core = Pick<Home, 'seed' | 'site' | 'trips' | 'doors' | 'found' | 'person' | 'store' | 'falling'>;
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
    const main = JSON.parse(text) as Main;
    if (main.version !== SAVE_VERSION) throw new Error(`version ${main.version}`);
    // Checks that nothing is in two places, or in a place it can't be.
    ItemStore.load(main.store);
    const shapes = new Map<string, Int16Array>();
    const heaps = new Map<string, Heap>();
    for (const name of names(shelf)) {
      const value = shelf.getItem(name)!;
      if (name.startsWith(SHAPE)) shapes.set(name.slice(SHAPE.length), fromText(value));
      if (name.startsWith(HEAP)) heaps.set(name.slice(HEAP.length), JSON.parse(value) as Heap);
    }
    const { seed, site, trips, doors, found, store, falling } = main;
    return { seed, site, trips, doors, found, person: personIn(shelf, main), store, falling, shapes, heaps };
  } catch (error) {
    throw new UnreadableSave(String(error));
  }
}

/** Where you're standing is written more often than the rest, on its own. Only good if it's from the same place. */
function personIn(shelf: Shelf, { person, site = 'home' }: Main): Person {
  try {
    const saved = JSON.parse(shelf.getItem(PERSON) ?? 'null') as (Person & { site: Site }) | null;
    if (saved?.site !== site) return person;
    const { x, z, yaw, pitch } = saved;
    return [x, z, yaw, pitch].every(Number.isFinite) ? { x, z, yaw, pitch } : person;
  } catch {
    return person;
  }
}

/** Clears this game's data and nothing else. */
export function forget(shelf: Shelf): void {
  for (const name of names(shelf)) shelf.removeItem(name);
}

/** What the keeper needs to know, asked for only when it's about to write. */
export type Source = {
  readonly main: () => Core;
  readonly shapes: ReadonlyMap<string, Int16Array>;
  readonly heaps: ReadonlyMap<string, Heap>;
};

export class Keeper {
  readonly #shapes = new Map<string, Int16Array>();
  readonly #heaps = new Map<string, Heap>();
  #changed = false;
  #moved = false;
  #wait = 0;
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

  /** Something has changed, so write soon. */
  touch(): void {
    if (!this.#changed && !this.#moved) this.#wait = 0.35;
    this.#changed = true;
  }

  /** You've only walked about. */
  touchPerson(): void {
    if (!this.#changed && !this.#moved) this.#wait = 0.35;
    this.#moved = true;
  }

  step(dt: number): void {
    if (!this.#changed && !this.#moved) return;
    if ((this.#wait -= dt) > 0) return;
    if (this.#changed) this.write();
    else this.#writePerson();
  }

  #writePerson(): void {
    const { person, site = 'home' } = this.source.main();
    this.#moved = false;
    try {
      this.shelf.setItem(PERSON, JSON.stringify({ ...person, site }));
    } catch {
      // It's written with everything else too, so it isn't worth a warning.
    }
  }

  /** Writes everything that has changed since last time. */
  write(): void {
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
