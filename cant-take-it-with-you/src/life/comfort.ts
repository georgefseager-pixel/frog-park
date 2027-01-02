/** What makes a home comfortable: dozens of small things that add up, and a few that matter when they aren't there. */
import { typeOf, type TypeKey } from '../items/catalogue';
import { type Item, type ItemStore, siteOf } from '../items/store';
import { sownIn, stageOf } from '../items/vessels';
import type { Workings } from '../items/workings';
import { COMFORTS, MOODS } from '../tuning';

/** What's at home, and how much of it is where you could use it. */
export class Household {
  /** Standing about at home, indoors or out. */
  readonly out: readonly Item[];
  /** And in cupboards and drawers. */
  readonly handy: readonly Item[];
  /** And still in the van or in your bag: things you'd go and fetch. */
  readonly all: readonly Item[];

  constructor(
    readonly store: ItemStore,
    readonly works: Workings | null = null,
    /** What supper was lit with, which has one less in it than it did. */
    readonly struck: string | null = null,
  ) {
    const all = store.all().map((item) => ({ item, last: store.outermost(item.id).location }));
    const home = all.filter(({ last }) => last.place !== 'world' || siteOf(last) === 'home');
    this.all = home.map(({ item }) => item);
    this.handy = home.flatMap(({ item, last }) => (last.place === 'world' || last.place === 'hands' || (last.place === 'grid' && last.space === 'backpack') ? [item] : []));
    this.out = home.flatMap(({ item }) => (item.location.place === 'world' ? [item] : []));
  }

  count(where: 'out' | 'handy' | 'all', ...types: TypeKey[]): number {
    return this[where].filter(({ type }) => types.includes(type)).length;
  }

  has(...types: TypeKey[]): boolean {
    return this.count('handy', ...types) > 0;
  }

  /** How much is left in something that gets used up. */
  level(id: string): number {
    return Math.max(this.store.levelOf(id, 'goes') - (id === this.struck ? 1 : 0), 0);
  }

  /** The one of these you'd use next, out of those with any left: whichever's been started, and is nearest. */
  supply(...types: TypeKey[]): Item | null {
    const left = ({ id }: Item) => this.level(id);
    const far = (item: Item) => (this.out.includes(item) ? 0 : this.handy.includes(item) ? 1 : 2);
    return this.all.filter((item) => types.includes(item.type) && left(item) > 0.01).sort((a, b) => left(a) - left(b) || far(a) - far(b) || a.id.localeCompare(b.id))[0] ?? null;
  }

  /** How many there are left of something, over all of them. */
  left(...types: TypeKey[]): number {
    return this.all.reduce((sum, { id, type }) => sum + (types.includes(type) ? this.level(id) : 0), 0);
  }

  /** Whether any of these would work tonight, or already is. */
  working(...types: TypeKey[]): boolean {
    return !!this.works && this.out.some(({ id, type }) => types.includes(type) && (this.works!.working(id) || this.works!.missing(id) === null));
  }
}

/** What went on tonight that isn't a thing in the house. */
export type Comforts = {
  /** What was slept on, or null for the floor. */
  readonly bed: TypeKey | null;
  readonly hot: boolean;
  readonly coffee: boolean;
  readonly washed: { readonly paper: boolean; readonly teeth: boolean; readonly soap: boolean };
  /** Null for somebody who doesn't. */
  readonly smoked: boolean | null;
};

/** Everything that counts, and how much. Comfort's what's left once they're added up. */
export function comfortsOf(home: Household, { bed, hot, coffee, washed, smoked }: Comforts): ReadonlyMap<string, number> {
  const found = new Map<string, number>();
  const add = (what: string, points: number) => points && found.set(what, points);
  add('bed', COMFORTS.beds[bed ?? 'floor'] ?? 0);
  for (const { what, gives, again = 0 } of COMFORTS.things) {
    // The best of them counts for most, and each one after it for less.
    const points = (Object.entries(gives) as [TypeKey, number][])
      .flatMap(([type, each]) => home[COMFORTS.stored.includes(type) ? 'handy' : 'out'].filter((item) => item.type === type && counts(home, item)).map(() => each))
      .sort((a, b) => b - a)
      .reduce((sum, each, i) => sum + each * again ** i, 0);
    add(what, points);
  }
  const { extras } = COMFORTS;
  if (home.working('tableLamp', 'floorLamp', 'lantern')) add('light', extras.light);
  if (home.working('fridge')) add('fridge', extras.fridge);
  if (hot) add('hot food', extras.hot);
  if (coffee) add('coffee', extras.coffee);
  add('paper', washed.paper ? extras.paper[0] : extras.paper[1]);
  add('teeth', washed.teeth ? extras.teeth[0] : extras.teeth[1]);
  if (washed.soap) add('soap', extras.soap + (home.has('towel') ? extras.towel : 0));
  if (smoked !== null) add('smokes', smoked ? extras.smokes[0] + (home.count('out', 'ashtray') ? extras.ashtray : 0) : extras.smokes[1]);
  if (home.has('mug', 'glass')) add('a cup', extras.cup);
  const [plate, fork, table] = [home.has('plate'), home.has('cutlery'), home.count('out', 'diningTable') > 0 && home.count('out', 'chair') > 0];
  if (plate) add('a plate', extras.plate);
  if (fork) add('a fork', extras.fork);
  if (plate && fork && table) add('a proper table', hot ? extras.table * 2 : extras.table);
  // Anything else that's only there to be looked at.
  const ornaments = new Set(home.out.flatMap(({ type }) => (typeOf(type).kind === 'fun' && !COMFORTS.things.some(({ gives }) => type in gives) ? [type] : [])));
  add('ornaments', Math.min(ornaments.size, extras.ornaments[1]) * extras.ornaments[0]);
  return found;
}

/** A dead plant's no comfort, and nor is a clock that's stopped. */
function counts({ works }: Household, { id, type, growing }: Item): boolean {
  if (sownIn(type)) return !!growing && stageOf(growing) > 1;
  return typeOf(type).works?.does !== 'tell' || !works || works.working(id);
}

/** What it all comes to, from 0 to 1. */
export function comfortOf(points: ReadonlyMap<string, number>): number {
  const sum = [...points.values()].reduce((all, each) => all + each, 0);
  return 1 - Math.exp(-Math.max(sum + MOODS.bare, 0) / MOODS.plenty);
}
