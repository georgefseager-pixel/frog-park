/**
 * How many of them are in each place, next to how many there usually are. Going back to the same one day after
 * day brings more, and leaving one alone lets them wander off. It's there to make going somewhere else worth it.
 */
import type { Region } from '../house/plan';
import { UNREST } from '../tuning';

/** Quieter than usual, as usual, busier, or crawling with them. */
export type Mood = -1 | 0 | 1 | 2;
/** How stirred up each was, on the day it was last worked out. Nought is the usual. */
export type SavedUnrest = { readonly day: number; readonly stirred: Readonly<Partial<Record<Region, number>>> };

/** What it comes to after being left alone for some days: back to the usual first, and then slowly quieter than that. */
function left(stirred: number, days: number): number {
  const settled = Math.max(stirred, 0) / UNREST.settles;
  if (days <= settled) return stirred - days * UNREST.settles;
  return Math.max(Math.min(stirred, 0) - (days - settled) * UNREST.drifts, UNREST.least);
}

export class Unrest {
  #day: number;
  #stirred: Partial<Record<Region, number>>;

  constructor(saved: SavedUnrest | undefined, today: number) {
    this.#day = saved?.day ?? today;
    this.#stirred = { ...saved?.stirred };
  }

  stirred(region: Region, today: number): number {
    return left(this.#stirred[region] ?? 0, Math.max(today - this.#day, 0));
  }

  mood(region: Region, today: number): Mood {
    const now = this.stirred(region, today) + 1e-6;
    return now >= UNREST.crawling ? 2 : now >= UNREST.busier ? 1 : now <= UNREST.quieter + 2e-6 ? -1 : 0;
  }

  /** You've been there, and they know it. */
  visited(region: Region, today: number, regions: readonly Region[]): void {
    this.#stirred = Object.fromEntries(regions.map((each) => [each, this.stirred(each, today)]));
    this.#stirred[region] = Math.min(Math.max(this.#stirred[region] ?? 0, 0) + UNREST.visit, UNREST.most);
    this.#day = Math.max(today, this.#day);
  }

  save(): SavedUnrest {
    return { day: this.#day, stirred: { ...this.#stirred } };
  }
}
