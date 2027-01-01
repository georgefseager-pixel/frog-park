/**
 * One game: everything you own, where you are, and the going there and back. Nothing here draws.
 * Things live in one store wherever they are, so nothing is ever copied between places.
 */
import { HOME, roomAt, STREET, type Plan } from './house/plan';
import { ItemStore, type Item, type Placed, type Site } from './items/store';
import { Life } from './life/body';
import type { Heap, Home, Person } from './save';
import { furnish, type Thing } from './street/furnish';
import { opened, streetFrom } from './street/street';
import { LIFE } from './tuning';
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
  /** The hour you can go out again, which is the morning after you last did. */
  #next: number;
  #doors: Partial<Record<Site, readonly number[]>>;
  #locked: Partial<Record<Site, readonly number[]>>;
  #hurt: Partial<Record<Site, readonly number[]>>;
  #windows: Partial<Record<Site, readonly number[]>>;
  /** The street you're in, or were last in. */
  #street: Plan | null;
  /** Null when you've only just arrived. */
  #person: Person | null;
  #zombies: readonly SavedZombie[] | null;
  #falling: readonly string[];
  /** Nothing has been put in this place yet. */
  #bare: boolean;
  /** Where things were out of doors when you came. They aren't yours to leave behind. */
  #found: Readonly<Record<string, readonly number[]>>;

  private constructor(home: Home | null, seed: number) {
    this.store = home ? ItemStore.load(home.store) : new ItemStore();
    this.seed = home?.seed ?? seed;
    this.shapes = new Map(home?.shapes);
    this.heaps = new Map(home?.heaps);
    this.#site = home?.site ?? 'home';
    this.#trips = home?.trips ?? 0;
    this.#next = home?.next ?? 0;
    this.#doors = { ...home?.doors };
    this.#locked = { ...home?.locked };
    this.#hurt = { ...home?.hurt };
    this.#windows = { ...home?.windows };
    // There used to be just the one, and it never changed.
    const street = home?.street ?? (home?.site === 'street' ? STREET : null);
    this.#street = street && opened(street);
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

  /** Whether there's enough of the day left to go out. Once you've been, there isn't. */
  get rested(): boolean {
    return this.life.hours >= this.#next;
  }

  /** Where you were standing, or null if you've only just driven in. */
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
    const street = this.#site === 'street';
    const fresh = this.#bare && street ? this.#explore() : null;
    const [doors, locked, hurt, windows] = [this.#doors, this.#locked, this.#hurt, this.#windows].map((each) => each[this.#site]);
    const world = new World(rapier, store, shapes, street ? this.#street! : HOME, { ...(doors && { angles: doors }), ...(locked && { locked }), ...(hurt && { hurt }) }, windows);
    // At home it's always in its own place, unless you were on your way in or out.
    const van = street || this.#person?.seated ? this.#person?.van : null;
    if (van) world.parkVan(van);
    if (this.#bare) {
      if (fresh) furnishStreet(world, fresh);
      else furnishHome(world);
      world.settleNow();
      this.#bare = false;
      const out = world.items().filter(({ location: { at } }) => roomAt(world.plan, at[0], at[2]) < 0);
      this.#found = Object.fromEntries(out.map(({ id, location }) => [id, location.at]));
    } else {
      const items = store.all().length;
      fit(world);
      // The kitchen has been moved about since this home was saved, so some things might be standing on nothing.
      if (store.all().length !== items) world.unsettle();
      world.squareUp();
      world.letFall(this.#falling);
    }
    this.#falling = [];
    return world;
  }

  /** A street you've never seen. Sets how its doors and windows were left, and returns what's in it. */
  #explore(): readonly Thing[] {
    const seed = this.seed * 31 + this.#trips * 7919;
    const { plan, kinds } = streetFrom(seed);
    const { things, angles, locked, hurt, windows } = furnish(plan, kinds, seed, this.#trips);
    this.#street = plan;
    this.#doors.street = angles;
    this.#locked.street = locked;
    this.#hurt.street = hurt;
    this.#windows.street = windows;
    return things;
  }

  /** Whether something out of doors hasn't been touched. */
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
      for (const each of [this.#doors, this.#locked, this.#hurt, this.#windows]) delete each.street;
      this.#street = null;
      this.#site = 'home';
    } else {
      this.#doors.home = world.doors.angles;
      this.#locked.home = world.doors.locked;
      this.#hurt.home = world.doors.hurts;
      this.#windows.home = world.windows.save();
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
    if (from === 'street') this.#getHome();
    return gone;
  }

  /** It's late afternoon by the time you're back, and that's it for the day. You're hungrier for it, and no worse. */
  #getHome(): void {
    const { life } = this;
    const { health, hour } = life;
    if (hour >= LIFE.wakeHour && hour < LIFE.homeBy) life.pass(LIFE.homeBy - hour);
    life.health = health;
    this.#next = life.hours + life.untilMorning;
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
      next: this.#next,
      doors: { ...this.#doors, [this.#site]: world.doors.angles },
      locked: { ...this.#locked, [this.#site]: world.doors.locked },
      hurt: { ...this.#hurt, [this.#site]: world.doors.hurts },
      windows: { ...this.#windows, [this.#site]: world.windows.save() },
      ...(this.#street && { street: this.#street }),
      store: this.store.save(),
      falling: world.falling(),
      found: this.#found,
    };
  }
}
