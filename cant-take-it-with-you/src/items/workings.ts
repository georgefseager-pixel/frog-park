/**
 * What makes things work: power, fuel, batteries, and the parts that go missing. It knows nothing
 * about any one machine. What each one needs is in the catalogue.
 */
import { POWER } from '../tuning';
import { goesIn, typeOf, type Slot, type Stuff, type TypeKey } from './catalogue';
import { drawerOf, siteOf, type Item, type ItemStore } from './store';
import { contentsOf, drinksOf } from './vessels';

/** How far apart things are, which depends on the walls. */
export type Where = {
  /** How much cable it would take to get from one to the other, in metres, or null if there's no way. */
  readonly cable: (from: string, to: string) => number | null;
  /** Everything of a kind near enough to something, nearest first. For a mug, that includes the one in your backpack. */
  readonly near: (id: string, type: TypeKey, metres: number) => readonly string[];
};

/** Something has stopped because whatever it ran on has gone. */
export type Stop = { readonly id: string; readonly stuff: Stuff };
/** What happened while time went by: what stopped, and how long each thing that kept going went on for. */
export type Passed = { readonly stops: readonly Stop[]; readonly ran: ReadonlyMap<string, number> };

/** Whether you're near enough to something, and awake, for it to be worth leaving on. */
export type Near = (item: Item) => boolean;
const everywhere: Near = () => true;
export const nowhere: Near = () => false;

const NOTHING_LEFT: Record<Stuff, string> = {
  fuel: 'Needs fuel',
  charge: 'The batteries are flat',
  wind: 'Needs winding',
  gas: 'The gas has run out',
  water: 'Needs water',
  beans: 'Needs coffee beans',
  soil: 'Needs compost',
  goes: 'There’s none left',
};
const NONE = 1e-6;

export class Workings {
  constructor(
    readonly store: ItemStore,
    public where: Where,
  ) {}

  // Parts -------------------------------------------------------------------------------

  /** The first slot this would go in: an empty one, or else the one whose part it would take the place of. */
  slotFor(id: string, type: TypeKey): { readonly index: number; readonly slot: Slot; readonly instead: Item | null } | null {
    const { slots = [] } = typeOf(this.store.get(id).type);
    const parts = this.store.partsOf(id);
    const fitting = slots.flatMap((slot, index) => (goesIn(slot, type) ? [{ index, slot, instead: parts[index] ?? null }] : []));
    return fitting.find(({ instead }) => !instead) ?? fitting.at(-1) ?? null;
  }

  /** How it looks just now, for its model: whether it's going, and which of each part that can be seen, or else what's in it. Nothing, if it's as it was made. */
  state(id: string): readonly number[] {
    const item = this.store.get(id);
    const { slots = [], works, drawers = 0 } = typeOf(item.type);
    if (!works) return contentsOf(item);
    const parts = this.store.partsOf(id);
    const all = [this.working(id) ? 1 : 0, ...slots.flatMap(({ at }, i) => (at ? [parts[i] ? parts[i]!.variation + 1 : 0] : []))];
    // Its drawers come first, and they're shut.
    return all.some(Boolean) ? [...new Array<number>(drawers).fill(0), ...all] : [];
  }

  /** Puts a part in. Whatever was there before goes where the new one came from. */
  fit(id: string, part: string): boolean {
    const { store } = this;
    const at = this.slotFor(id, store.get(part).type);
    if (!at) return false;
    const { drawers = 0 } = typeOf(store.get(id).type);
    const from = store.get(part).location;
    if (at.instead && from.place === 'world') return false;
    store.move({ [part]: { place: 'container', container: drawerOf(id, drawers + at.index) }, ...(at.instead && { [at.instead.id]: from }) });
    return true;
  }

  // Power -------------------------------------------------------------------------------

  generators(): Item[] {
    return this.store.all().filter(({ type, location }) => !!typeOf(type).works?.gives && location.place === 'world');
  }

  /** How much of what a generator can do is spoken for. */
  load(generator: string): number {
    let sum = 0;
    for (const id of this.store.going) {
      const { plug, type } = this.store.get(id);
      if (plug === generator) sum += typeOf(type).works?.draws ?? 0;
    }
    return sum;
  }

  /** Everything plugged into it. */
  plugged(generator: string): string[] {
    return [...this.store.going].filter((id) => this.store.get(id).plug === generator);
  }

  /** Pulls out whatever's too far off now, as when a lead has been taken away or something's been moved. Returns what that was. */
  pullTight(generator: string): string[] {
    const lost = this.plugged(generator).filter((id) => (this.where.cable(generator, id) ?? Infinity) > this.reach(generator));
    for (const id of lost) this.turnOff(id);
    return lost;
  }

  /** How far its cable goes. */
  reach(generator: string): number {
    const { works } = typeOf(this.store.get(generator).type);
    return (works?.gives?.reach ?? 0) + this.store.partsOf(generator).filter(Boolean).length * POWER.lead;
  }

  runs(generator: string): boolean {
    return this.store.has(generator) && !!this.store.get(generator).on && this.store.levelOf(generator, 'fuel') > NONE;
  }

  /** The generator something could be plugged into, or why it can't be. One that's going is better than one that isn't. */
  outlet(id: string): { readonly generator: string } | { readonly why: string } {
    const { draws = 0 } = typeOf(this.store.get(id).type).works ?? {};
    let why = 'Needs power from a generator';
    let best: { generator: string; score: number } | null = null;
    for (const { id: generator, type } of this.generators()) {
      const far = this.where.cable(generator, id);
      if (far === null || far > this.reach(generator)) {
        if (why.startsWith('Needs')) why = 'Too far from the generator';
        continue;
      }
      const power = typeOf(type).works!.gives!.power;
      const used = this.load(generator) - (this.store.get(id).plug === generator ? draws : 0);
      if (used + draws > power) {
        why = `Too much for the generator: ${used} of ${power} used, and this needs ${draws}`;
        continue;
      }
      const score = far + (this.runs(generator) ? 0 : 100);
      if (!best || score < best.score) best = { generator, score };
    }
    return best ?? { why };
  }

  /** Why a generator isn't giving any power. */
  #dead(generator: string): string | null {
    if (this.runs(generator)) return null;
    return this.store.levelOf(generator, 'fuel') > NONE ? 'The generator’s off' : 'The generator’s out of fuel';
  }

  // Working -----------------------------------------------------------------------------

  /** What it's short of itself, whatever it's plugged into. `besides` is a part that'll be put in before it's wanted. */
  lacks(id: string, besides?: TypeKey): string | null {
    const { store } = this;
    const { slots = [], works, holds = {} } = typeOf(store.get(id).type);
    const parts = store.partsOf(id);
    for (const [i, { needs }] of slots.entries()) {
      const part = parts[i];
      if (!part) {
        if (needs && !goesIn(slots[i], besides)) return needs;
        continue;
      }
      const empty = (Object.keys(typeOf(part.type).holds ?? {}) as Stuff[]).find((stuff) => store.levelOf(part.id, stuff) <= NONE);
      if (empty) return NOTHING_LEFT[empty];
    }
    for (const stuff of Object.keys(holds) as Stuff[]) if (stuff !== 'wind' && store.levelOf(id, stuff) <= NONE) return NOTHING_LEFT[stuff];
    const { beside, strikes } = works ?? {};
    if (strikes && !this.light(id)) return strikes;
    return beside && !this.where.near(id, beside.type, beside.near).length ? beside.needs : null;
  }

  /** What you'd light something with: whichever's nearest to running out, of any that's at home with it or that you've got on you. */
  light(id: string): Item | null {
    const { store } = this;
    const at = (item: string) => {
      const { location } = store.outermost(item);
      return location.place === 'world' ? siteOf(location) : null;
    };
    const home = at(id) === 'home';
    const left = (item: Item) => store.levelOf(item.id, 'goes');
    return store.all().filter((item) => (item.type === 'matches' || item.type === 'lighter') && left(item) > 0.01 && (at(item.id) ?? 'home') === 'home' && (home || at(item.id) === null)).sort((a, b) => left(a) - left(b) || a.id.localeCompare(b.id))[0] ?? null;
  }

  /** Why it wouldn't do anything just now, in a few words, or null if it would. Whether it's switched on doesn't come into it. */
  missing(id: string, besides?: TypeKey): string | null {
    const lacks = this.lacks(id, besides);
    if (lacks) return lacks;
    if (!typeOf(this.store.get(id).type).works?.draws) return null;
    const { plug } = this.store.get(id);
    if (plug) return this.#dead(plug);
    const outlet = this.outlet(id);
    return 'why' in outlet ? outlet.why : this.#dead(outlet.generator);
  }

  /** Whether it's on, and really working. */
  working(id: string): boolean {
    if (!this.store.has(id)) return false;
    const { on, type, plug } = this.store.get(id);
    const { works } = typeOf(type);
    if (!works) return false;
    if (works.does === 'tell') return this.store.levelOf(id, 'wind') > NONE;
    if (!on || (works.draws && !(plug && this.runs(plug)))) return false;
    const { slots = [], holds } = typeOf(type);
    const parts = this.store.partsOf(id);
    if (slots.some(({ needs }, i) => needs && !parts[i])) return false;
    if (holds?.fuel && this.store.levelOf(id, 'fuel') <= NONE) return false;
    return !works.uses || parts.every((part) => !part || !typeOf(part.type).holds?.[works.uses!.stuff] || this.store.levelOf(part.id, works.uses!.stuff) > NONE);
  }

  /**
   * Switches it on, and plugs it in if it has a plug. Returns what to say: why it can't be, or that there's
   * nothing to run it yet. Null if it's now going.
   */
  turnOn(id: string): { readonly on: boolean; readonly say: string | null } {
    const lacks = this.lacks(id);
    if (lacks) return { on: false, say: lacks };
    if (!typeOf(this.store.get(id).type).works?.draws) {
      this.store.mark(id, { on: true });
      return { on: true, say: null };
    }
    const outlet = this.outlet(id);
    if ('why' in outlet) return { on: false, say: outlet.why };
    this.store.mark(id, { on: true, plug: outlet.generator });
    return { on: true, say: this.#dead(outlet.generator) };
  }

  turnOff(id: string): void {
    this.store.mark(id, { on: null, plug: null });
  }

  /** Uses some of what's in something, or in whichever of its parts has it. Returns whether there was enough. */
  use(id: string, stuff: Stuff, amount: number, quiet = false): boolean {
    const holder = this.holder(id, stuff);
    if (!holder) return false;
    const left = this.store.levelOf(holder, stuff) - amount;
    this.store.mark(holder, { level: { [stuff]: Math.max(left, 0) } }, quiet);
    return left > -NONE;
  }

  /** Itself, or the part of it that has some of this. */
  holder(id: string, stuff: Stuff): string | null {
    if (typeOf(this.store.get(id).type).holds?.[stuff]) return id;
    return this.store.partsOf(id).find((part) => part && typeOf(part.type).holds?.[stuff])?.id ?? null;
  }

  // Filling -----------------------------------------------------------------------------

  /** How much more it would take. */
  space(id: string, stuff: Stuff): number {
    return Math.max((typeOf(this.store.get(id).type).holds?.[stuff]?.most ?? 0) - this.store.levelOf(id, stuff), 0);
  }

  /** Moves some from one thing to another: as much as was asked for, there is, and there's room for. Returns how much that was. */
  pour(from: string, to: string, stuff: Stuff, most = Infinity, quiet = false): number {
    const amount = Math.min(most, this.store.levelOf(from, stuff), this.space(to, stuff));
    if (amount <= NONE) return 0;
    const round = (v: number) => (v < NONE ? 0 : v);
    this.store.mark(from, { level: { [stuff]: round(this.store.levelOf(from, stuff) - amount) } }, true);
    this.store.mark(to, { level: { [stuff]: this.store.levelOf(to, stuff) + amount } }, quiet);
    return amount;
  }

  /** Puts some in from nowhere, up to as much as it takes. */
  give(id: string, stuff: Stuff, amount: number, quiet = false): void {
    this.store.mark(id, { level: { [stuff]: this.store.levelOf(id, stuff) + Math.min(amount, this.space(id, stuff)) } }, quiet);
  }

  /** Waters a plant out of something. */
  douse(plant: string, from: string, quiet = false): void {
    const { growing, type } = this.store.get(plant);
    if (!growing || growing.watered) return;
    this.store.mark(from, { level: { water: Math.max(this.store.levelOf(from, 'water') - drinksOf(type), 0) } }, true);
    this.store.mark(plant, { growing: { ...growing, watered: true } }, quiet);
  }

  /** What emptying something into it would do, or null if it doesn't go there or there isn't room. */
  fills(id: string, type: TypeKey): { readonly stuff: Stuff; readonly amount: number; readonly fit: string } | null {
    const { fills } = typeOf(type);
    return fills && this.space(id, fills.stuff) >= fills.amount * 0.5 ? fills : null;
  }

  // Time --------------------------------------------------------------------------------

  /** Every supply being run down, and how fast. */
  #uses(here: Near): { holder: string; id: string; stuff: Stuff; rate: number }[] {
    const { store } = this;
    const all: { holder: string; id: string; stuff: Stuff; rate: number }[] = [];
    for (const id of store.going) {
      const { works } = typeOf(store.get(id).type);
      if (!works) continue;
      const { uses, always, gives } = works;
      const about = here(store.get(id));
      if (gives) {
        if (!this.runs(id)) continue;
        // With nobody about, and nothing plugged in that has to stay on, it's turned off at night and back on again.
        const needs = this.plugged(id).map((each) => typeOf(store.get(each).type).works!).filter((each) => about || each.always);
        if (about || needs.length) all.push({ holder: id, id, stuff: 'fuel', rate: POWER.idle + needs.reduce((sum, { burns = 0 }) => sum + burns, 0) });
      } else if (uses && (about || always) && this.working(id)) {
        const holder = this.holder(id, uses.stuff);
        if (holder) all.push({ holder, id, stuff: uses.stuff, rate: uses.each });
      }
    }
    return all;
  }

  /** Lets time go by. `about` says which things you're there and awake for. Each stops at the moment it runs out. */
  pass(hours: number, about: Near = everywhere, quiet = false): Passed {
    const { store } = this;
    const stops: Stop[] = [];
    const ran = new Map<string, number>();
    for (let left = hours, rounds = 0; left > 1e-9 && rounds < 60; rounds++) {
      const uses = this.#uses(about);
      const step = uses.reduce((least, { holder, stuff, rate }) => Math.min(least, store.levelOf(holder, stuff) / rate), left);
      for (const id of store.going) {
        const { works } = typeOf(store.get(id).type);
        if (works?.does === 'cool' && this.working(id)) ran.set(id, (ran.get(id) ?? 0) + step);
      }
      for (const { holder, id, stuff, rate } of uses) {
        const rest = store.levelOf(holder, stuff) - rate * step;
        store.mark(holder, { level: { [stuff]: rest > NONE ? rest : 0 } }, true);
        if (rest > NONE) continue;
        stops.push({ id, stuff });
        // What was plugged in stays plugged in, for when there's more fuel.
        store.mark(id, { on: null }, true);
      }
      left -= step;
    }
    if (!quiet || stops.length) store.onChange();
    return { stops, ran };
  }
}
