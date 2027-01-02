/** Solitaire, as anyone with a pack of cards and an evening plays it: seven columns, one card at a time, and as often through the pack as you like. */
import type { Rng } from '../rng';

/** 0 to 51. Thirteen to a suit, ace first, and the red suits are the odd ones. */
export type Card = number;
export const suitOf = (card: Card): number => Math.floor(card / 13);
export const rankOf = (card: Card): number => card % 13;
export const isRed = (card: Card): boolean => suitOf(card) % 2 === 1;
const KING = 12;

/** Somewhere a card can be: the pack, what's been turned over, one of four finished piles, or one of seven columns. */
export type Place = 'pack' | 'turned' | `done${number}` | `column${number}`;
const numbered = (place: Place): number => Number(place.slice(-1));
const isColumn = (place: Place) => place.startsWith('column');

type Laid = { pack: Card[]; turned: Card[]; done: Card[][]; columns: Card[][]; /** How many at the top of each column are face down. */ hidden: number[] };
const copied = ({ pack, turned, done, columns, hidden }: Laid): Laid => ({ pack: [...pack], turned: [...turned], done: done.map((each) => [...each]), columns: columns.map((each) => [...each]), hidden: [...hidden] });

export class Solitaire {
  #now: Laid;
  #before: Laid[] = [];

  /** `order` is the pack as it was shuffled, the first to be dealt last. */
  constructor(order: readonly Card[]) {
    const pack = [...order];
    const columns = Array.from({ length: 7 }, () => [] as Card[]);
    for (let row = 0; row < 7; row++) for (let i = row; i < 7; i++) columns[i]!.push(pack.pop()!);
    this.#now = { pack, turned: [], done: [[], [], [], []], columns, hidden: [0, 1, 2, 3, 4, 5, 6] };
  }

  static shuffled(rng: Rng): Solitaire {
    const order = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return new Solitaire(order);
  }

  /** What's in a place, the one on top last. */
  at(place: Place): readonly Card[] {
    const { pack, turned, done, columns } = this.#now;
    return place === 'pack' ? pack : place === 'turned' ? turned : (isColumn(place) ? columns : done)[numbered(place)]!;
  }

  hidden(column: number): number {
    return this.#now.hidden[column]!;
  }

  get won(): boolean {
    return this.#now.done.every((each) => each.length === 13);
  }

  /** Nothing's left face down, so there's nothing left to work out. */
  get open(): boolean {
    return !this.won && this.#now.hidden.every((n) => !n) && !this.#now.pack.length && this.#now.turned.length < 2;
  }

  get begun(): boolean {
    return this.#before.length > 0;
  }

  #keep(): void {
    this.#before.push(copied(this.#now));
  }

  undo(): boolean {
    const was = this.#before.pop();
    if (was) this.#now = was;
    return !!was;
  }

  /** Turns one over, or the whole lot back again. */
  draw(): boolean {
    const { pack, turned } = this.#now;
    if (!pack.length && !turned.length) return false;
    this.#keep();
    if (pack.length) turned.push(pack.pop()!);
    else this.#now.pack = this.#now.turned.splice(0).reverse();
    return true;
  }

  /** The cards that'd come with this one, or none if it can't be picked up. */
  lift(from: Place, index: number): readonly Card[] {
    const cards = this.at(from);
    if (from === 'pack' || index < 0 || index >= cards.length) return [];
    if (!isColumn(from)) return index === cards.length - 1 ? [cards[index]!] : [];
    return index < this.hidden(numbered(from)) ? [] : cards.slice(index);
  }

  fits(cards: readonly Card[], to: Place): boolean {
    const [first] = cards;
    if (first === undefined || to === 'pack' || to === 'turned') return false;
    const top = this.at(to).at(-1);
    if (!isColumn(to)) return cards.length === 1 && (top === undefined ? rankOf(first) === 0 : first === top + 1 && suitOf(first) === suitOf(top));
    return top === undefined ? rankOf(first) === KING : isRed(first) !== isRed(top) && rankOf(first) === rankOf(top) - 1;
  }

  move(from: Place, index: number, to: Place): boolean {
    const cards = this.lift(from, index);
    if (from === to || !this.fits(cards, to)) return false;
    this.#keep();
    const source = this.at(from) as Card[];
    source.splice(index);
    (this.at(to) as Card[]).push(...cards);
    // What was under it gets turned over.
    if (isColumn(from) && source.length) this.#now.hidden[numbered(from)] = Math.min(this.hidden(numbered(from)), source.length - 1);
    return true;
  }

  /** Where a card goes if you only tap it: finished with, or the most useful column, or nowhere. */
  best(from: Place, index: number): Place | null {
    const cards = this.lift(from, index);
    if (!cards.length) return null;
    const places = [0, 1, 2, 3, 4, 5, 6].map((n): Place => `column${n}`).filter((place) => place !== from && this.fits(cards, place));
    const done = [0, 1, 2, 3].map((n): Place => `done${n}`).find((place) => place !== from && this.fits(cards, place));
    if (done && !from.startsWith('done')) return done;
    // Nothing's gained by taking a king from one bare table to another.
    const bare = (place: Place) => !this.at(place).length;
    return places.find((place) => !bare(place)) ?? (isColumn(from) && index === 0 ? null : (places[0] ?? null));
  }

  /** The next card that can be finished with, once it's only a matter of time. */
  next(): { readonly from: Place; readonly index: number; readonly to: Place } | null {
    for (const from of ['turned', ...[0, 1, 2, 3, 4, 5, 6].map((n) => `column${n}` as const)] as Place[]) {
      const index = this.at(from).length - 1;
      const to = [0, 1, 2, 3].map((n): Place => `done${n}`).find((place) => this.fits(this.lift(from, index), place));
      if (to) return { from, index, to };
    }
    return null;
  }

  /** Whether there's nothing left that could be moved anywhere, going right through the pack. */
  get stuck(): boolean {
    if (this.won) return false;
    const { pack, turned, columns } = this.#now;
    const all = [...[0, 1, 2, 3].map((n): Place => `done${n}`), ...[0, 1, 2, 3, 4, 5, 6].map((n): Place => `column${n}`)];
    if ([...pack, ...turned].some((card) => all.some((to) => this.fits([card], to)))) return false;
    return !columns.some((cards, n) => cards.some((_, i) => i >= this.hidden(n) && all.some((to) => to !== `column${n}` && this.fits(cards.slice(i), to) && !(i === 0 && to.startsWith('column') && !this.at(to).length))));
  }
}
