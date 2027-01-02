import { describe, expect, it } from 'vitest';
import { PACKS } from '../src/art/packs';
import { isRed, rankOf, Solitaire, suitOf, type Place } from '../src/games/solitaire';
import { nameOf, typeOf } from '../src/items/catalogue';
import { oneLike } from '../src/rummage/fill';
import { makeRng } from '../src/rng';

const COLUMNS = [0, 1, 2, 3, 4, 5, 6].map((n): Place => `column${n}`);
const ALL: Place[] = ['pack', 'turned', 'done0', 'done1', 'done2', 'done3', ...COLUMNS];
const everything = (game: Solitaire) => ALL.flatMap((place) => [...game.at(place)]).sort((a, b) => a - b);

/** Plays as most people would: uncover what you can, finish what you can, and go through the pack. */
function play(game: Solitaire, most = 1500): void {
  let idle = 0;
  for (let i = 0; i < most && !game.won && idle < 60; i++) {
    const move = COLUMNS.flatMap((from, n) => {
      const index = game.hidden(n);
      const to = game.best(from, index);
      return to && (index > 0 || to.startsWith('done')) ? [{ from, index, to }] : [];
    })[0] ?? game.next();
    if (move) {
      expect(game.move(move.from, move.index, move.to)).toBe(true);
      idle = 0;
      continue;
    }
    const to = game.at('turned').length ? game.best('turned', game.at('turned').length - 1) : null;
    if (to) {
      game.move('turned', game.at('turned').length - 1, to);
      idle = 0;
    } else if (!game.draw()) break;
    else idle++;
  }
}

describe('solitaire', () => {
  it('deals seven columns, with one face up on each', () => {
    const game = Solitaire.shuffled(makeRng(3));
    expect(COLUMNS.map((place) => game.at(place).length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(COLUMNS.map((_, n) => game.hidden(n))).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(game.at('pack')).toHaveLength(24);
    expect(everything(game)).toEqual(Array.from({ length: 52 }, (_, i) => i));
  });

  it('only lets cards go where they can', () => {
    for (let seed = 0; seed < 40; seed++) {
      const game = Solitaire.shuffled(makeRng(seed));
      for (let i = 0; i < 30; i++) game.draw();
      for (const from of ALL) {
        game.at(from).forEach((_, index) => {
          const cards = game.lift(from, index);
          for (const to of ALL) {
            if (!game.fits(cards, to) || from === to) continue;
            const top = game.at(to).at(-1);
            if (to.startsWith('done')) expect(top === undefined ? rankOf(cards[0]!) : rankOf(cards[0]!) - rankOf(top)).toBe(top === undefined ? 0 : 1);
            else if (top !== undefined) expect([isRed(cards[0]!) !== isRed(top), rankOf(top) - rankOf(cards[0]!)]).toEqual([true, 1]);
            if (to.startsWith('done') && top !== undefined) expect(suitOf(cards[0]!)).toBe(suitOf(top));
          }
        });
      }
      expect(game.lift('pack', 0)).toEqual([]);
      expect(game.lift('column6', 0)).toEqual([]);
    }
  });

  it('never loses a card, can be won, and can be taken all the way back', () => {
    let won = 0;
    for (let seed = 0; seed < 120; seed++) {
      const game = Solitaire.shuffled(makeRng(seed));
      const dealt = ALL.map((place) => [...game.at(place)]);
      play(game);
      expect(everything(game)).toHaveLength(52);
      expect(new Set(everything(game)).size).toBe(52);
      if (game.won) {
        won++;
        expect(game.stuck).toBe(false);
      }
      while (game.undo());
      expect(ALL.map((place) => [...game.at(place)])).toEqual(dealt);
      expect(game.begun).toBe(false);
    }
    // Played without much thought, and with no going back.
    expect(won).toBeGreaterThan(12);
    expect(won).toBeLessThan(90);
  });

  it('finishes itself off once everything’s face up', () => {
    let seen = 0;
    for (let seed = 0; seed < 200 && seen < 5; seed++) {
      const game = Solitaire.shuffled(makeRng(seed));
      for (let i = 0; i < 1500 && !game.open && !game.won; i++) {
        const was = game.at('pack').length + game.at('turned').length * 100;
        play(game, 1);
        if (was === game.at('pack').length + game.at('turned').length * 100 && i > 1400) break;
      }
      if (!game.open) continue;
      seen++;
      for (let move = game.next(); move; move = game.next()) game.move(move.from, move.index, move.to);
      expect(game.won).toBe(true);
    }
    expect(seen).toBeGreaterThan(2);
  });

  it('says it’s stuck only when nothing would help', () => {
    for (let seed = 0; seed < 60; seed++) {
      const game = Solitaire.shuffled(makeRng(seed));
      play(game);
      if (!game.stuck) continue;
      for (let i = 0; i < 30; i++) {
        game.draw();
        const last = game.at('turned').length - 1;
        if (last >= 0) expect(game.best('turned', last)).toBeNull();
      }
      expect(game.next()).toBeNull();
    }
  });
});

describe('packs of cards', () => {
  const { variations } = typeOf('cards');
  const themed = variations.filter(({ look }) => look in PACKS);

  it('come in two ordinary kinds and a lot of themes, each with a name and a look of its own', () => {
    expect(themed.length).toBe(Object.keys(PACKS).length);
    expect(themed.length).toBeGreaterThanOrEqual(8);
    expect(variations.length - themed.length).toBe(2);
    expect(new Set(variations.map((_, i) => nameOf('cards', i).detail)).size).toBe(variations.length);
  });

  it('are mostly ordinary, so a themed one’s worth finding, and turn up in every theme', () => {
    const rng = makeRng(4);
    const found = Array.from({ length: 4000 }, () => oneLike(rng, 'cards'));
    const share = found.filter((v) => variations[v]!.look in PACKS).length / found.length;
    expect(share).toBeGreaterThan(0.25);
    expect(share).toBeLessThan(0.5);
    expect(new Set(found).size).toBe(variations.length);
  });
});
