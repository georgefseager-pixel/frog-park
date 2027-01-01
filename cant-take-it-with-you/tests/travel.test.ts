import { describe, expect, it } from 'vitest';
import { piecesOf, WIDEST } from '../src/scene/pieces';

/** As wide in metres, and in pixels of its picture, as the strips on the travelling screen. */
const STRIPS = [
  { wide: 60.3, speed: 0.5, pixels: 905 },
  { wide: 24, speed: 7.5, pixels: 1728 },
  { wide: 24.3, speed: 6.6, pixels: 1312 },
  { wide: 19.8, speed: 13, pixels: 911 },
];
const PHONES = [[375, 667], [390, 844], [393, 852], [430, 932], [440, 956], [768, 1024]] as const;

describe('the road, hedges and trees on the way', () => {
  it.each(PHONES)('are in pieces too small for a %i by %i screen to leave any out, and cover all of it', (short, long) => {
    const metre = short / 8;
    for (const { pixels, ...strip } of STRIPS) {
      const { goes, pieces } = piecesOf(strip, pixels, long, metre);
      const onScreen = (v: number) => (v / pixels) * strip.wide * metre;
      for (const piece of pieces) expect(onScreen(piece.pixels)).toBeLessThanOrEqual(WIDEST);
      // No gaps, and something there right up to the moment it goes round again.
      pieces.slice(1).forEach((piece, i) => expect(piece.from).toBeLessThan(pieces[i]!.from + pieces[i]!.pixels));
      const last = pieces.at(-1)!;
      expect(pieces[0]!.from).toBe(0);
      expect(onScreen(last.from + last.pixels)).toBeGreaterThanOrEqual(long + goes * metre);
    }
  });
});
