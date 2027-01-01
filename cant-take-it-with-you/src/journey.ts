/**
 * One game: everything you own, where you are, and the going there and back. Nothing here draws.
 * Things live in one store wherever they are, so nothing is ever copied between places.
 */
import { PLANS } from './house/plan';
import { ItemStore, type Item, type Placed, type Site } from './items/store';
import { Life } from './life/body';
import { makeRng } from './rng';
import type { Heap, Home, Person } from './save';
import { LIFE, LOCKS } from './tuning';
import { fit, furnishHome, furnishStreet } from './world/furnish';
import type { Rapier } from './world/solids';
import { World } from './world/world';
import type { SavedZombie } from './zombies/mind';

/** By the mattress, on the first day. */
const FIRST: Person = { x: 0.35, z: 1.75, yaw: 0.35, pitch: -0.16 };

export class Journey {
  readonly store: ItemStore;
  readonly seed: number;
  readonly shapes: Map<string, Int16Array>;
  readonly heaps: Map<string, Heap>;
  /** You. */
  readonly life: Life;
  #site: Site;
  #trips: number;
  #doors: Partial<Record<Site, readonly number[]>>;
  #locked: Partial<Record<Site, readonly number[]>>;
  /** Null when you've only just arrived. */
  #person: Person | null;
  #zombies: readonly SavedZombie[] | null;
  #falling: readonly string[];
  /** Nothing has been put in this place yet. */
  #bare: boolean;
  /** Where things were out at the front when you came. They aren't yours to leave behind. */
  #found: Readonly<Record<string, readonly number[]>>;

  private constructor(home: Home | null, seed: number) {
    this.store = home ? ItemStore.load(home.store) : new ItemStore();
    this.seed = home?.seed ?? seed;
    this.shapes = new Map(home?.shapes);
    this.heaps = new Map(home?.heaps);
    this.#site = home?.site ?? 'home';
    this.#trips = home?.trips ?? 0;
    this.#doors = { ...home?.doors };
    this.#locked = { ...home?.locked };
    this.life = new Life(home?.body);
    // A street from before there was anyone else in it stays that way until the next one.
    this.#zombies = home ? (home.zombies ?? []) : null;
    this.#person = home?.person ?? FIRST;
    this.#falling = home?.falling ?? [];
    this.#bare = !home;
    this.#found = home?.found ?? {};
  }

  static begin(seed: number): Journey {
    return new Journey(null, seed);
  }

  static from(home: Home): Journey {
    return new Journey(home, home.seed);
  }

  get site(): Site {
    return this.#site;
  }

  get trips(): number {
    return this.#trips;
  }

  /** Where you were standing, or null if you've just got out of the van. */
  get person(): Person | null {
    return this.#person;
  }

  /** Who was about when you were last here, or null if you've only just arrived. */
  get zombies(): readonly SavedZombie[] | null {
    return this.#zombies;
  }

  /** Makes the place you're in real, with everything where it was. */
  arrive(rapier: Rapier): World {
    const { store, shapes } = this;
    const world = new World(rapier, store, shapes, PLANS[this.#site], this.#doors[this.#site], this.#locked[this.#site]);
    if (this.#bare) {
      if (this.#site === 'home') furnishHome(world);
      else furnishStreet(world, makeRng(this.seed * 31 + this.#trips * 7919));
      world.settleNow();
      if (this.#site === 'street') this.#lockUp(world);
      this.#bare = false;
      const out = world.items().filter(({ location }) => location.at[2] < world.plan.outer.z0);
      this.#found = Object.fromEntries(out.map(({ id, location }) => [id, location.at]));
    } else {
      const items = store.all().length;
      fit(world);
      // The kitchen has been moved about since this home was saved, so some things might be standing on nothing.
      if (store.all().length !== items) world.unsettle();
      world.letFall(this.#falling);
    }
    this.#falling = [];
    return world;
  }

  /** Somebody locked up when they left, or locked themselves in. Never the front door on your first time out. */
  #lockUp({ doors, plan }: World): void {
    const rng = makeRng(this.seed * 53 + this.#trips * 977);
    const inside = plan.doors.flatMap(({ front }, i) => (front ? [] : [i]));
    if (rng() < LOCKS.front && this.#trips > 1) doors.lock(plan.doors.findIndex(({ front }) => front));
    if (rng() < LOCKS.inside) doors.lock(inside[Math.floor(rng() * inside.length)]!);
  }

  /** Whether something out at the front hasn't been touched. */
  asFound({ id, location }: Item & { readonly location: Placed }): boolean {
    const was = this.#found[id];
    return !!was && was.every((v, i) => Math.abs(v - location.at[i]!) < 0.01);
  }

  /** One of each kind of thing that's inside something, for getting ready to draw them. */
  oneOfEach(): string[] {
    const found = new Map<string, string>();
    for (const { id, type, location } of this.store.all()) if (location.place === 'container' && !found.has(type)) found.set(type, id);
    return [...found.values()];
  }

  /** Drives to the other place. From the street, whatever hasn't been packed is gone for good. Returns what went. */
  leave(world: World): string[] {
    world.settleNow();
    const from = this.#site;
    const gone = from === 'street' ? this.store.abandon() : [];
    for (const id of gone) this.shapes.delete(id);
    for (const container of [...this.heaps.keys()]) if (!this.store.has(container.split('/')[0]!)) this.heaps.delete(container);
    if (from === 'street') {
      delete this.#doors.street;
      delete this.#locked.street;
      this.#site = 'home';
    } else {
      this.#doors.home = world.doors.angles;
      this.#locked.home = world.doors.locked;
      this.#site = 'street';
      this.#trips++;
      this.#bare = true;
    }
    this.#person = null;
    this.#zombies = null;
    // It takes a while to get there, but nobody starves at the wheel.
    const { health } = this.life;
    this.life.pass(LIFE.driveHours);
    this.life.health = Math.max(this.life.health, Math.min(health, LIFE.leftWith));
    return gone;
  }

  /** The part that changes all the time. */
  lately(person: Person, zombies: readonly SavedZombie[]) {
    return { site: this.#site, trips: this.#trips, person, body: this.life.save(), zombies };
  }

  /** What to write down. */
  save(world: World, person: Person, zombies: readonly SavedZombie[] = []): Omit<Home, 'shapes' | 'heaps'> {
    return {
      ...this.lately(person, zombies),
      seed: this.seed,
      doors: { ...this.#doors, [this.#site]: world.doors.angles },
      locked: { ...this.#locked, [this.#site]: world.doors.locked },
      store: this.store.save(),
      falling: world.falling(),
      found: this.#found,
    };
  }
}
