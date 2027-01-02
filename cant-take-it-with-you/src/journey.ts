/**
 * One game: everything you own, where you are, and the going there and back. Nothing here draws.
 * Things live in one store wherever they are, so nothing is ever copied between places.
 */
import { HOME, roomAt, STREET, type Plan, type Region } from './house/plan';
import { footprintOf, typeOf, type TypeKey } from './items/catalogue';
import { inside, overlapping } from './items/packing';
import { ItemStore, siteOf, type Item, type Placed, type Site } from './items/store';
import { nowhere, Workings, type Near, type Stop } from './items/workings';
import { Life } from './life/body';
import { lessonIn } from './life/evening';
import { Self } from './life/self';
import { Unrest, type Mood } from './life/unrest';
import { Weather } from './life/weather';
import type { Heap, Home, Person } from './save';
import { furnish, type Thing } from './street/furnish';
import { opened, streetFrom } from './street/street';
import { FUEL, GRIDS, LIFE, POWER } from './tuning';
import { Cables } from './world/cables';
import { fit, fitBoots, furnishHome, furnishStreet } from './world/furnish';
import type { Rapier } from './world/solids';
import { World } from './world/world';
import type { SavedZombie } from './zombies/mind';

/** By the mattress, on the first day. */
const FIRST: Person = { x: 0.35, z: 1.75, yaw: 0.35, pitch: -0.16 };

/** Nothing's ever less than empty, or almost empty. */
const clean = (litres: number) => (litres < 1e-3 ? 0 : litres);

/** What a night's rain came to: what it got into, and which pots it watered. */
export type Rained = { readonly caught: readonly { readonly id: string; readonly cups: number }[]; readonly watered: readonly string[] };

/** Everywhere there is to go. */
const EVERYWHERE = Object.keys(FUEL.drive) as readonly Region[];

/** What you start out in. */
const DRESSED = [['rucksack', 'olive'], ['jumper', 'green'], ['trousers', 'charcoal'], ['shoes', 'brown']] as const;

export class Journey {
  readonly store: ItemStore;
  readonly seed: number;
  readonly shapes: Map<string, Int16Array>;
  readonly heaps: Map<string, Heap>;
  /** You. */
  readonly life: Life;
  readonly self: Self;
  /** What the sky's doing. */
  weather: Weather;
  /** The hour up to which the rain has been let into whatever was out in it. */
  #rained: number;
  readonly #unrest: Unrest;
  /** What makes things work. Where things are depends on the place, so it's told that on arriving. */
  readonly works: Workings;
  /** Litres in the van. */
  #fuel: number;
  /** What running them over has done to the van, from 0 to 1. */
  battered: number;
  #cars: Record<number, number>;
  /** Cups of water standing in each sink, bath and lavatory in the street, by its place in `basinsOf`. Hardly any have some. */
  #basins: Record<number, number>;
  #since: number;
  readonly #cold: Map<string, number>;
  #stops: Stop[];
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

  /** Where you'll go next time you set off. */
  bound: Region = 'suburbs';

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
    this.self = new Self(home?.self);
    this.life.spirits = this.self.spirits;
    this.weather = new Weather(this.seed);
    this.#rained = home?.rained ?? this.life.hours;
    this.#unrest = new Unrest(home?.unrest, this.life.day);
    this.works = new Workings(this.store, { cable: () => null, near: () => [] });
    this.#fuel = Math.min(Math.max(home ? (home.fuel ?? FUEL.before) : FUEL.start, 0), FUEL.tank);
    this.battered = Math.min(Math.max(home?.battered ?? 0, 0), 1);
    this.#cars = { ...home?.cars };
    this.#basins = { ...home?.basins };
    this.#since = home?.running?.since ?? this.life.hours;
    this.#cold = new Map(Object.entries(home?.running?.cold ?? {}));
    this.#stops = [...(home?.running?.stops ?? [])];
    // A street from before there was anyone else in it stays that way until the next one.
    this.#zombies = home ? (home.zombies ?? []) : null;
    this.#person = home?.person ?? FIRST;
    this.#falling = home?.falling ?? [];
    this.#bare = !home;
    this.#found = home?.found ?? {};
    // There's always been a can rolling about in the back.
    if (home?.fuel === undefined) this.#stowCan();
    this.#dress();
  }

  /** What you had on when all this started. Homes from before you could change don't say, but it was this. */
  #dress(): void {
    for (const [type, look] of DRESSED) {
      if (!this.store.wearing(typeOf(type).wear!.on)) this.store.add(type, typeOf(type).variations.findIndex((each) => each.look === look), { place: 'worn' });
    }
  }

  #stowCan(): void {
    const { store } = this;
    const footprint = footprintOf('jerrycan', false);
    const packed = store.packedIn('van');
    // In the corner, out of the way.
    for (let row = GRIDS.van.rows - 1; row >= 0; row--) {
      for (let col = GRIDS.van.cols - 1; col >= 0; col--) {
        const spot = { col, row, turned: false };
        if (!inside(GRIDS.van, footprint, spot) || overlapping(packed, footprint, spot).length) continue;
        store.mark(store.add('jerrycan', 0, { place: 'grid', space: 'van', ...spot }).id, { level: { fuel: FUEL.spare } });
        return;
      }
    }
  }

  static begin(seed: number): Journey {
    return new Journey(null, seed);
  }

  static from(home: Home): Journey {
    return new Journey(home, home.seed);
  }

  /** Where you are, or were last. */
  get plan(): Plan {
    return this.#site === 'street' && this.#street ? this.#street : HOME;
  }

  get site(): Site {
    return this.#site;
  }

  get trips(): number {
    return this.#trips;
  }

  /** How stirred up it is where you are. */
  get mood(): Mood {
    return this.#site === 'street' ? this.#unrest.mood(this.#street?.region ?? 'suburbs', this.life.day) : 0;
  }

  /** And everywhere you could go. */
  get moods(): Readonly<Record<Region, Mood>> {
    return Object.fromEntries(EVERYWHERE.map((region) => [region, this.#unrest.mood(region, this.life.day)])) as Record<Region, Mood>;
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
    this.works.where = new Cables(world);
    world.looks = (id) => store.get(id).ajar ?? this.works.state(id);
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
      fitBoots(world);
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
    const { plan, kinds } = streetFrom(seed, this.bound);
    const { things, angles, locked, hurt, windows, cars, basins } = furnish(plan, kinds, seed, this.#trips, this.owned(), this.#learning());
    this.#street = plan;
    this.#doors.street = angles;
    this.#locked.street = locked;
    this.#hurt.street = hurt;
    this.#windows.street = windows;
    this.#cars = { ...cars };
    this.#basins = { ...basins };
    return things;
  }

  /** Every kind of thing you already have. */
  owned(): Set<TypeKey> {
    return new Set(this.store.all().map(({ type }) => type));
  }

  /** Whichever lesson books would get you further on something you've got, and haven't got already. */
  #learning(): number[] {
    const has = this.owned();
    const books = new Set(this.store.all().flatMap(({ type, variation }) => (type === 'lessonBook' ? [variation] : [])));
    return typeOf('lessonBook').variations.flatMap((_, i) => {
      const { instrument, level } = lessonIn(i);
      return has.has(instrument) && this.self.plays(instrument) === level && !books.has(i) ? [i] : [];
    });
  }

  // Fuel --------------------------------------------------------------------------------

  /** Litres in the van. */
  get fuel(): number {
    return this.#fuel;
  }

  /** How much more the van would take. */
  get room(): number {
    return FUEL.tank - this.#fuel;
  }

  /** What's in the tank of a parked car. */
  tankOf(car: number): number {
    return this.#cars[car] ?? 0;
  }

  /** Pours a can into the van, or the other way about if it's less than nothing. Returns how much went. */
  fill(can: string, litres: number): number {
    const { works, store } = this;
    const amount = litres > 0 ? Math.min(litres, store.levelOf(can, 'fuel'), FUEL.tank - this.#fuel) : -Math.min(-litres, works.space(can, 'fuel'), this.#fuel);
    this.#fuel = clean(this.#fuel + amount);
    store.mark(can, { level: { fuel: clean(store.levelOf(can, 'fuel') - amount) } }, true);
    return amount;
  }

  /** Takes some out of a parked car. */
  siphon(car: number, can: string, litres: number): number {
    const { works, store } = this;
    const amount = Math.min(litres, this.tankOf(car), works.space(can, 'fuel'));
    this.#cars[car] = clean(this.tankOf(car) - amount);
    store.mark(can, { level: { fuel: clean(store.levelOf(can, 'fuel') + amount) } }, true);
    return amount;
  }

  /** What it takes to get to where you're bound for, or home from where you are. */
  get #litres(): number {
    return FUEL.drive[this.#site === 'home' ? this.bound : this.region];
  }

  /** What kind of place the street is. */
  get region(): Region {
    return this.#street?.region ?? 'suburbs';
  }

  /** How many litres short of a way home you are, if there's any about that would make it up. With none, it gets there on fumes. */
  get short(): number {
    const needs = this.#litres - this.#fuel;
    if (this.#site === 'home' || needs <= 0.01) return 0;
    const cans = this.store.all().filter(({ type, location }) => typeOf(type).holds?.fuel && (location.place !== 'world' || siteOf(location) === 'street'));
    // Nothing comes out of a car without something to put it in.
    const about = cans.reduce((sum, { id }) => sum + this.store.levelOf(id, 'fuel'), 0) + (cans.some(({ type }) => type === 'jerrycan') ? Object.values(this.#cars).reduce((sum, each) => sum + each, 0) : 0);
    return about >= needs ? needs : 0;
  }

  // Water -------------------------------------------------------------------------------

  /** Cups of water in one of the sinks, baths and lavatories here. */
  inBasin(basin: number): number {
    return this.#site === 'street' ? (this.#basins[basin] ?? 0) : 0;
  }

  /** Takes some of it, into something or straight down. Returns how much. */
  dip(basin: number, cups: number, into: string | null = null): number {
    const amount = Math.min(cups, this.inBasin(basin), into === null ? Infinity : this.works.space(into, 'water'));
    if (amount <= 0) return 0;
    this.#basins[basin] = clean(this.inBasin(basin) - amount);
    if (into !== null) this.works.give(into, 'water', amount, true);
    return amount;
  }

  /** Brings some weather on, for trying it out. */
  brings(extra: Weather['extra']): void {
    this.weather = new Weather(this.seed, extra);
  }

  /** What the rain will have put in everything that's out in it at home by some hour, since it was last looked at. */
  caught(until: number): { readonly id: string; readonly cups: number }[] {
    const fallen = this.weather.fallen(this.#rained, until);
    if (fallen <= 0) return [];
    return this.#outdoors().flatMap(({ id, type }) => {
      const cups = Math.min(fallen * (typeOf(type).open ?? 0), this.works.space(id, 'water'));
      return cups > 0 ? [{ id, cups }] : [];
    });
  }

  /** Everything standing out in the yard at home, the right way up. */
  #outdoors(): Item[] {
    return this.store.inWorld('home').filter(({ location: { at, turn, rest } }) => rest === 0 && Math.abs(turn[0]) + Math.abs(turn[2]) < 0.2 && roomAt(HOME, at[0], at[2]) < 0);
  }

  /** Pots that are out in the rain get watered by it. */
  rainedOn(until: number): string[] {
    return this.weather.fallen(this.#rained, until) > 2 ? this.#outdoors().flatMap(({ id, growing }) => (growing && !growing.watered ? [id] : [])) : [];
  }

  /** Lets it rain on everything, up to now. Returns what's any different. */
  soak(): string[] {
    const { hours } = this.life;
    const caught = this.caught(hours);
    const watered = this.rainedOn(hours);
    for (const { id, cups } of caught) this.works.give(id, 'water', cups, true);
    for (const id of watered) this.store.mark(id, { growing: { ...this.store.get(id).growing!, watered: true } }, true);
    this.#rained = Math.max(hours, this.#rained);
    return [...caught.map(({ id }) => id), ...watered];
  }

  // What's running ----------------------------------------------------------------------

  /** Whether you're there for something. */
  readonly here: Near = ({ location }) => location.place !== 'world' || siteOf(location) === this.#site;

  /** Lets what's on use up what it runs on. Returns what stopped where you could notice. */
  run(hours: number, near: Near = this.here, quiet = false): readonly Stop[] {
    const { stops, ran } = this.works.pass(hours, near, quiet);
    for (const [id, each] of ran) this.#cold.set(id, (this.#cold.get(id) ?? 0) + each);
    const seen = stops.filter(({ id }) => near(this.store.get(id)));
    this.#stops.push(...stops.filter((stop) => !seen.includes(stop)));
    return seen;
  }

  /** The night goes by, as far as anything plugged in is concerned. Returns which fridges kept cold, and what has stopped since yesterday while you weren't there. */
  overnight(): { readonly cold: ReadonlySet<string>; readonly stops: readonly Stop[]; readonly rain: Rained | null } {
    const until = this.life.untilMorning;
    this.run(until, nowhere, true);
    const now = this.life.hours + until;
    const rain = this.weather.fallen(this.life.hours, now) > 1 ? { caught: this.caught(now), watered: this.rainedOn(now) } : null;
    const cold = new Set([...this.#cold].filter(([, hours]) => hours >= (now - this.#since) * POWER.coldNight).map(([id]) => id));
    const stops = this.#stops.filter(({ id }) => this.store.has(id));
    this.#since = now;
    this.#cold.clear();
    this.#stops = [];
    return { cold, stops, rain };
  }

  /** Whether something out of doors hasn't been touched. */
  asFound({ id, location }: Item & { readonly location: Placed }): boolean {
    const was = this.#found[id];
    return !!was && was.every((v, i) => Math.abs(v - location.at[i]!) < 0.01);
  }

  /** Everything that isn't at home: what you've got on you, and what's in the van. */
  along(): Item[] {
    return this.store.all().filter(({ id }) => {
      const { location } = this.store.outermost(id);
      return location.place !== 'world' || siteOf(location) !== 'home';
    });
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
    const litres = this.#litres;
    const gone = from === 'street' ? this.store.abandon() : [];
    for (const id of gone) this.shapes.delete(id);
    for (const container of [...this.heaps.keys()]) if (!this.store.has(container.split('/')[0]!)) this.heaps.delete(container);
    if (from === 'street') {
      this.#unrest.visited(this.#street?.region ?? 'suburbs', this.life.day, EVERYWHERE);
      for (const each of [this.#doors, this.#locked, this.#hurt, this.#windows]) delete each.street;
      this.#street = null;
      this.#cars = {};
      this.#basins = {};
      this.#site = 'home';
    } else {
      this.#doors.home = world.doors.angles;
      this.#locked.home = world.doors.locked;
      this.#hurt.home = world.doors.hurts;
      this.#windows.home = world.windows.save();
      this.#site = 'street';
      // A day out isn't a dull one, whatever else it is.
      this.self.today.add('out');
      this.#trips++;
      this.#bare = true;
    }
    this.#person = null;
    this.#zombies = null;
    // It takes a while to get there, but nobody starves at the wheel.
    const { health } = this.life;
    this.life.pass(LIFE.driveHours);
    this.run(LIFE.driveHours, nowhere, true);
    this.#fuel = clean(this.#fuel - litres);
    this.life.health = Math.max(this.life.health, Math.min(health, LIFE.leftWith));
    if (from === 'street') this.#getHome();
    this.soak();
    return gone;
  }

  /** It's late afternoon by the time you're back, and that's it for the day. You're hungrier for it, and no worse. */
  #getHome(): void {
    const { life } = this;
    const { health, hour } = life;
    if (hour >= LIFE.wakeHour && hour < LIFE.homeBy) {
      life.pass(LIFE.homeBy - hour);
      this.run(LIFE.homeBy - hour, nowhere, true);
    }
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
      fuel: this.#fuel,
      ...(this.battered && { battered: Math.round(this.battered * 1000) / 1000 }),
      cars: this.#cars,
      ...(Object.keys(this.#basins).length && { basins: this.#basins }),
      rained: this.#rained,
      unrest: this.#unrest.save(),
      self: this.self.save(),
      running: { since: this.#since, cold: Object.fromEntries(this.#cold), stops: this.#stops },
      doors: { ...this.#doors, [this.#site]: world.doors.angles },
      locked: { ...this.#locked, [this.#site]: world.doors.locked },
      hurt: { ...this.#hurt, [this.#site]: world.doors.hurts },
      windows: { ...this.#windows, [this.#site]: world.windows.save() },
      shades: true,
      ...(this.#street && { street: this.#street }),
      store: this.store.save(),
      falling: world.falling(),
      found: this.#found,
    };
  }
}
