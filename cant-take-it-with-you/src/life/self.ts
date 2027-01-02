/**
 * Who you are: what you like, what you've read, what you can play, and how content you are. It goes when you do.
 * Only rules here, so tests can live through months of it.
 */
import { TYPE_KEYS, typeOf, type TypeKey } from '../items/catalogue';
import { MOODS } from '../tuning';

/** The four things anybody has a taste in. */
export const ARTS = ['books', 'music', 'films', 'games'] as const;
export type Art = (typeof ARTS)[number];
const MADE_OF: Readonly<Partial<Record<TypeKey, Art>>> = { book: 'books', record: 'music', film: 'films', cartridge: 'games', arcade: 'games', pinball: 'games', handheld: 'games', comic: 'books', boxSet: 'films' };
/** And the same for what comes in a box of six. */
const BOX_KINDS: Readonly<Record<string, string>> = { whelk: 'Thriller', patrol: 'Science fiction', allotment: 'Comedy' };
/** What a comic would be if it were a book, for anyone who likes that sort of thing. */
const COMIC_KINDS: Readonly<Record<string, string>> = { heron: 'Crime', thunder: 'Adventure', xul: 'Science fiction', marsh: 'Horror', squad: 'Adventure', gran: 'Funny', space: 'Science fiction', dogs: 'Crime', romance: 'Romance', quiz: 'Reference' };
/** What kind of game each is. A book says so on the cover. */
export const GAME_KINDS: Readonly<Record<string, string>> = { steeple: 'Puzzle', eel: 'Puzzle', bramble: 'Action', lamplighter: 'Action', longway: 'Driving', moonpost: 'Space', tideline: 'Action', attic: 'Puzzle', gullrock: 'Pinball', nightschool: 'Pinball' };

export const artOf = (type: TypeKey): Art | null => MADE_OF[type] ?? null;
/** Which way to have something facing in a picture of it: covers straight on, and anything else from a bit above. */
export const facingOf = (type: TypeKey): readonly [x: number, y: number] => (artOf(type) && typeOf(type).weight < 20 ? [Math.PI / 2, 0] : [0.2, -0.42]);
/** What sort of book, record, film or game one is. */
export function genreOf(type: TypeKey, variation: number): string {
  const { works, variations } = typeOf(type);
  if (type === 'comic') return COMIC_KINDS[variations[variation]!.look]!;
  if (type === 'boxSet') return BOX_KINDS[variations[variation]!.look]!;
  return works?.games ? GAME_KINDS[works.games[variation]!]! : (variations[variation]!.detail ?? '');
}
/** Every sort there is to be found, and nothing that isn't. */
export const genresOf = (art: Art): readonly string[] => [...new Set(TYPE_KEYS.filter((type) => MADE_OF[type] === art && type !== 'comic' && type !== 'boxSet').flatMap((type) => typeOf(type).variations.map((_, i) => genreOf(type, i))))].sort();

export type Taste = { readonly loves?: string; readonly hates?: string };
export type Tastes = Readonly<Partial<Record<Art, Taste>>>;
/** How often something's been had, and the day it last was. */
export type Had = { readonly n: number; readonly day: number };
/** How far you've got with an instrument, and how many evenings into the next book. */
export type Skill = { readonly level: number; readonly evenings: number };

/** What's written down. */
export type SavedSelf = {
  /** Left out until you've been asked. */
  readonly tastes?: Tastes;
  readonly smoker?: true;
  readonly comfort: number;
  readonly boredom: number;
  readonly had?: Readonly<Record<string, Had>>;
  readonly skills?: Readonly<Partial<Record<TypeKey, Skill>>>;
  /** How many of each thing you collect you had when you last counted them. */
  readonly kept?: Readonly<Partial<Record<TypeKey, number>>>;
  /** What you've done by hand since you last slept. */
  readonly today?: readonly string[];
};

const within = (v: number) => (Number.isFinite(v) ? Math.min(Math.max(v, 0), 1) : 0.5);
/** Something you've had, by what it is rather than which copy. */
export const keyOf = ({ type, variation }: { readonly type: TypeKey; readonly variation: number }): string => `${type}-${variation}`;

export class Self {
  /** Null until you've been asked. */
  tastes: Tastes | null;
  smoker: boolean;
  /** From 0 to 1. */
  comfort: number;
  boredom: number;
  readonly had: Map<string, Had>;
  readonly skills: Map<TypeKey, Skill>;
  readonly kept: Map<TypeKey, number>;
  readonly today: Set<string>;

  constructor(from: Partial<SavedSelf> = {}) {
    this.tastes = from.tastes ?? null;
    this.smoker = !!from.smoker;
    this.comfort = within(from.comfort ?? MOODS.starts.comfort);
    this.boredom = within(from.boredom ?? MOODS.starts.boredom);
    this.had = new Map(Object.entries(from.had ?? {}));
    this.skills = new Map(Object.entries(from.skills ?? {}) as [TypeKey, Skill][]);
    this.kept = new Map(Object.entries(from.kept ?? {}) as [TypeKey, number][]);
    this.today = new Set(from.today);
  }

  save(): SavedSelf {
    const round = (v: number) => Math.round(v * 1e3) / 1e3;
    return {
      ...(this.tastes && { tastes: this.tastes }),
      ...(this.smoker && { smoker: true }),
      comfort: round(this.comfort),
      boredom: round(this.boredom),
      ...(this.had.size && { had: Object.fromEntries(this.had) }),
      ...(this.skills.size && { skills: Object.fromEntries(this.skills) }),
      ...(this.kept.size && { kept: Object.fromEntries(this.kept) }),
      ...(this.today.size && { today: [...this.today] }),
    };
  }

  /** Whether you love one of these, hate it, or neither. */
  feels(type: TypeKey, variation: number): 'loves' | 'hates' | null {
    const art = artOf(type);
    const taste = art && this.tastes?.[art];
    if (!taste) return null;
    const genre = genreOf(type, variation);
    return taste.loves === genre ? 'loves' : taste.hates === genre ? 'hates' : null;
  }

  /** How well you can play something: 0 is not at all, and 3 is properly. */
  plays(instrument: TypeKey): number {
    return this.skills.get(instrument)?.level ?? 0;
  }

  enjoy(key: string, day: number): void {
    this.had.set(key, { n: (this.had.get(key)?.n ?? 0) + 1, day });
  }

  /** How much good a night's sleep does you, and how quickly you mend the rest of the time. */
  get rest(): number {
    return MOODS.rest[0] + (MOODS.rest[1] - MOODS.rest[0]) * this.comfort;
  }
  get spirits(): number {
    return 1 - MOODS.dulls * Math.max(this.boredom - 0.5, 0) * 2;
  }
}

const pick = (words: readonly string[], share: number) => words[Math.min(Math.floor(share * words.length), words.length - 1)]!;
/** How you are, in a couple of words each. */
export const comfortWords = (comfort: number): string => pick(['Miserable', 'Uncomfortable', 'Getting by', 'Comfortable', 'Very comfortable'], comfort);
export const boredomWords = (boredom: number): string => pick(['content', 'occupied', 'a bit bored', 'bored', 'bored stiff'], boredom);
