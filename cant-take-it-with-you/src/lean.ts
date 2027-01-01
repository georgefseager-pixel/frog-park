/**
 * How much the phone can take. When a page uses too much memory, phones shut it down without a word, and then open it again.
 * So while the game's on the screen there's a mark saying so. If it's still there the next time the game opens, it was shut
 * down, and from then on it's drawn with less. A new version starts again from everything.
 */
import type { Shelf } from './save';

export const MARK = 'cant-take-it-with-you/open';
const LEAN = 'cant-take-it-with-you/lean';
/** 0 is everything, and each step is about half as much as the one before. */
export const LEANEST = 2;

export class Strain {
  readonly #shelf: Pick<Shelf, 'getItem' | 'setItem' | 'removeItem'> | null;
  /** How much to leave out. */
  readonly lean: number = 0;
  /** Whether it was shut down last time. */
  readonly fell: boolean = false;

  constructor(shelf: Pick<Shelf, 'getItem' | 'setItem' | 'removeItem'> | null, build: string) {
    this.#shelf = shelf;
    if (!shelf) return;
    try {
      const [was, lean] = (shelf.getItem(LEAN) ?? '').split(' ');
      const before = was === build ? Number(lean) || 0 : 0;
      this.fell = shelf.getItem(MARK) === build;
      this.lean = Math.min(before + (this.fell ? 1 : 0), LEANEST);
      if (this.lean) shelf.setItem(LEAN, `${build} ${this.lean}`);
      else shelf.removeItem(LEAN);
    } catch {
      // No room to write anything, so there's no telling.
    }
  }

  /** On the screen, or not. Being closed from there isn't being shut down. */
  mark(build: string | null): void {
    try {
      if (build) this.#shelf?.setItem(MARK, build);
      else this.#shelf?.removeItem(MARK);
    } catch {
      // As above.
    }
  }
}
