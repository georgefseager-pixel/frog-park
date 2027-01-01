/**
 * What can be done with a machine, a part or a can of fuel, as what the buttons would say and do. Nothing
 * here touches the screen, and both the words and the presses come from it, so they can't disagree.
 */
import { typeOf, useOf } from './items/catalogue';
import type { Item } from './items/store';
import type { Journey } from './journey';

/** Somewhere fuel is, other than in something you own: the van, or a car somebody left. */
export type Tank = 'van' | number;

export type Deed =
  | { readonly does: 'on' | 'off' | 'play' | 'brew' | 'wind'; readonly id: string }
  | { readonly does: 'out'; readonly id: string; readonly index: number }
  /** With what's in your hands. `heat` eats it. */
  | { readonly does: 'fit' | 'fill' | 'heat'; readonly id: string; readonly with: string }
  /** Fuel, from one to the other. */
  | { readonly does: 'pour'; readonly from: string | Tank; readonly to: string | Tank };
export type Offer = { readonly says: string; readonly deed: Deed };

/** Litres, as you'd say them. */
export const litres = (v: number): string => (v <= 0 ? 'Empty' : v < 0.75 ? 'Under a litre' : Math.round(v) === 1 ? '1 litre' : `${Math.round(v)} litres`);

/** Can be swapped for another without putting anything down first: nobody changes a fuse for a fuse. */
const swaps = (part: Item, other: Item) => part.variation !== other.variation || !!typeOf(part.type).holds;

export class Handling {
  constructor(readonly journey: Journey) {}

  get #store() {
    return this.journey.store;
  }
  get #works() {
    return this.journey.works;
  }

  /** What you could do with something standing in front of you, likeliest first. */
  uses(id: string): readonly Offer[] {
    const { type, on } = this.#store.get(id);
    const { works, slots = [] } = typeOf(type);
    const offers: Offer[] = [];
    if (works) {
      const { verbs, does } = works;
      const game = does === 'screen' && on ? this.playedOn(id) : null;
      if (game) offers.push({ says: 'Play', deed: { does: 'play', id: game } });
      if (does === 'play' && slots.length && (on || !verbs)) offers.push({ says: 'Play', deed: { does: 'play', id } });
      if (verbs) offers.push({ says: on ? verbs[1] : verbs[0], deed: { does: on ? 'off' : 'on', id } });
      if (does === 'brew') offers.push({ says: 'Make coffee', deed: { does: 'brew', id } });
      if (does === 'tell') offers.push({ says: 'Wind', deed: { does: 'wind', id } });
    }
    const index = this.#store.partsOf(id).map(Boolean).lastIndexOf(true);
    if (index >= 0) offers.push({ says: slots[index]!.out, deed: { does: 'out', id, index } });
    return offers;
  }

  /** Whether the first of those would do anything just now, or stop something. Out on a trip, nothing else is worth a button. */
  worthIt(id: string): boolean {
    const { on, type } = this.#store.get(id);
    const does = typeOf(type).works?.does;
    return !!on || (does !== 'tell' && does !== 'cook' && this.#works.missing(id) === null);
  }

  /** The console that's being played on a television. */
  playedOn(television: string): string | null {
    for (const id of this.#store.going) {
      const { works } = typeOf(this.#store.get(id).type);
      if (works?.beside?.type === 'television' && this.#works.working(id) && this.screenFor(id) === television) return id;
    }
    return null;
  }

  /** The television something would be played on. One that's already on is better than a nearer one that isn't. */
  screenFor(id: string): string | null {
    const { beside } = typeOf(this.#store.get(id).type).works ?? {};
    if (beside?.type !== 'television') return null;
    const near = this.#works.where.near(id, 'television', beside.near);
    return near.find((each) => this.#works.working(each)) ?? near[0] ?? null;
  }

  /** What you could do to something with what's in your hands. */
  with(id: string, held: Item): { readonly main: Offer | null; readonly tip: Offer | null } | null {
    const works = this.#works;
    const { works: does, holds } = typeOf(this.#store.get(id).type);
    const at = works.slotFor(id, held.type);
    if (at && (!at.instead || swaps(at.instead, held))) return { main: { says: at.slot.fit, deed: { does: 'fit', id, with: held.id } }, tip: null };
    const fills = works.fills(id, held.type);
    if (fills) return { main: { says: fills.fit, deed: { does: 'fill', id, with: held.id } }, tip: null };
    if (holds?.fuel && typeOf(held.type).holds?.fuel) return this.#pouring(id, works.space(id, 'fuel'), this.#store.levelOf(id, 'fuel'), held);
    if (does?.does === 'cook' && this.hot(held) && this.journey.life.wants(useOf(held)!)) return { main: { says: 'Eat it hot', deed: { does: 'heat', id, with: held.id } }, tip: null };
    return null;
  }

  /** Whether cooking it would do it any good. */
  hot(item: Item): boolean {
    return !!useOf(item) && !!typeOf(item.type).variations[item.variation]?.cooks;
  }

  /** What you could do at the side of the van, or beside a parked car. */
  tank(tank: Tank, held: Item | null): { readonly main: Offer | null; readonly tip: Offer | null } {
    const { journey } = this;
    if (held && !typeOf(held.type).holds?.fuel) return { main: null, tip: null };
    if (tank === 'van') return held ? this.#pouring(tank, journey.room, journey.fuel, held) : { main: null, tip: null };
    return { main: { says: 'Siphon', deed: { does: 'pour', from: tank, to: held?.id ?? '' } }, tip: null };
  }

  #pouring(tank: string | Tank, space: number, has: number, can: Item) {
    const some = this.#store.levelOf(can.id, 'fuel') > 0.01;
    return {
      main: some && space > 0.05 ? { says: 'Pour in fuel', deed: { does: 'pour', from: can.id, to: tank } as const } : null,
      tip: has > 0.01 && this.#works.space(can.id, 'fuel') > 0.05 ? { says: 'Siphon out', deed: { does: 'pour', from: tank, to: can.id } as const } : null,
    };
  }

  /** A word or two about how it is, to go in brackets after its name. */
  about(id: string): string | null {
    const { type } = this.#store.get(id);
    const { works } = typeOf(type);
    if (works?.gives) {
      const used = this.#works.load(id);
      const fuel = this.#store.levelOf(id, 'fuel');
      return [fuel > 0 ? litres(fuel) : 'No fuel', used > 0 && `${used} of ${works.gives.power} used`].filter(Boolean).join(', ');
    }
    if (works?.does !== 'cook') return null;
    const gas = this.#works.holder(id, 'gas');
    const meals = gas ? Math.ceil(this.#store.levelOf(gas, 'gas')) : 0;
    return !gas ? 'No gas' : meals ? `Gas for ${meals}` : 'Out of gas';
  }
}
