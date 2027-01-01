/** Cutting the strips of the travelling screen into pieces. `travel.ts` says why. */

/** How wide a piece can be on screen, in the units of a web page. iPhones start making tiles at 1,024 when they're short of room, and 1,280 when they aren't. */
export const WIDEST = 900;
/** Seconds of road there are before it starts again, if the picture doesn't go round sooner. */
const LASTS = 45;
/** Pixels of each piece that go under the next, so that no gap can show between them. */
const LAPS = 3;

type Piece = { readonly from: number; readonly pixels: number };
/** How far a strip goes before it starts again, in metres, and the pieces it takes, in pixels of its picture. `metre` is how big one is on screen. */
export function piecesOf({ wide, speed }: { readonly wide: number; readonly speed: number }, pixels: number, view: number, metre: number): { readonly goes: number; readonly pieces: readonly Piece[] } {
  const fine = pixels / wide;
  const goes = Math.min(wide, speed * LASTS);
  const most = Math.floor((WIDEST / metre) * fine) - LAPS;
  const count = Math.ceil(((view / metre + goes) * fine) / most);
  return { goes, pieces: Array.from({ length: count }, (_, i) => ({ from: i * most, pixels: most + LAPS })) };
}
