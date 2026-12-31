/**
 * Keeps the home between visits, written as things change. Only ever touches storage names
 * that start with this game's own, because other games share the same storage.
 */
import { ItemStore, type SavedStore } from './items/store';
import { SAVE_VERSION } from './version';

const PREFIX = 'cant-take-it-with-you/';
const MAIN = `${PREFIX}save`;
const SHAPE = `${PREFIX}shape/`;
const HEAP = `${PREFIX}drawer/`;

/** Where things lie in a drawer: id, across, along and turn, bottom of the heap first. */
export type Heap = readonly (readonly [id: string, x: number, z: number, angle: number])[];
export type Person = { readonly x: number; readonly z: number; readonly yaw: number; readonly pitch: number };

export type Home = {
  readonly seed: number;
  readonly person: Person;
  readonly store: SavedStore;
  /** Things that were still in the air. */
  readonly falling: readonly string[];
  /** How each loose cloth lies. */
  readonly shapes: ReadonlyMap<string, Int16Array>;
  readonly heaps: ReadonlyMap<string, Heap>;
};

type Main = { readonly version: number } & Pick<Home, 'seed' | 'person' | 'store' | 'falling'>;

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
    return { seed: main.seed, person: main.person, store: main.store, falling: main.falling, shapes, heaps };
  } catch (error) {
    throw new UnreadableSave(String(error));
  }
}

/** Clears this game's data and nothing else. */
export function forget(shelf: Shelf): void {
  for (const name of names(shelf)) shelf.removeItem(name);
}

/** What the keeper needs to know, asked for only when it's about to write. */
export type Source = {
  readonly main: () => Pick<Home, 'seed' | 'person' | 'store' | 'falling'>;
  readonly shapes: ReadonlyMap<string, Int16Array>;
  readonly heap: (container: string) => Heap | null;
};

export class Keeper {
  readonly #shapes = new Map<string, Int16Array>();
  readonly #heaps = new Set<string>();
  #changed = false;
  #wait = 0;
  /** Told when saving stops working, and when it starts again. */
  onTrouble: (trouble: boolean) => void = () => {};
  #trouble = false;

  constructor(
    readonly shelf: Shelf,
    readonly source: Source,
    saved: ReadonlyMap<string, Int16Array> = new Map(),
  ) {
    for (const [id, shape] of saved) this.#shapes.set(id, shape);
  }

  /** Something has changed, so write soon. */
  touch(): void {
    if (!this.#changed) this.#wait = 0.35;
    this.#changed = true;
  }

  touchHeap(container: string): void {
    this.#heaps.add(container);
    this.touch();
  }

  step(dt: number): void {
    if (this.#changed && (this.#wait -= dt) <= 0) this.write();
  }

  /** Writes everything that has changed since last time. */
  write(): void {
    const { shelf, source } = this;
    try {
      for (const container of this.#heaps) {
        const heap = source.heap(container);
        if (heap) shelf.setItem(HEAP + container, JSON.stringify(heap));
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
      this.#heaps.clear();
      this.#changed = false;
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
