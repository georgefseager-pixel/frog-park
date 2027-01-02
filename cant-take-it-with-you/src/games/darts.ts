/** Darts: what a throw's worth, and a leg of 301. There are only two to throw, as there are only two to be found. */
import { DARTS } from '../tuning';

/** Round the board from the top. */
export const ROUND = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] as const;
/** How far out each wire is, in metres. */
const PAINTED = 0.448 / 512;
export const WIRES = { bull: 8 * PAINTED, outer: 19 * PAINTED, treble: [108 * PAINTED, 118 * PAINTED], double: [180 * PAINTED, 190 * PAINTED], edge: 0.2255 } as const;

export type Hit = { readonly worth: number; readonly says: string };
const MISSED: Hit = { worth: 0, says: 'Missed' };

/** What a dart that far from the middle is worth, in metres across and up. */
export function scoreAt(x: number, y: number): Hit {
  const r = Math.hypot(x, y);
  if (r <= WIRES.bull) return { worth: 50, says: 'Bullseye' };
  if (r <= WIRES.outer) return { worth: 25, says: '25' };
  if (r > WIRES.double[1]) return MISSED;
  const round = (Math.atan2(x, y) / (Math.PI * 2) + 1) % 1;
  const number = ROUND[Math.round(round * 20) % 20]!;
  if (r >= WIRES.treble[0] && r <= WIRES.treble[1]) return { worth: number * 3, says: `Treble ${number}` };
  if (r >= WIRES.double[0]) return { worth: number * 2, says: `Double ${number}` };
  return { worth: number, says: String(number) };
}

/** Down to nothing, exactly, in as few as you can. Go past it and that turn didn't count. */
export class Leg {
  left: number = DARTS.from;
  thrown = 0;
  turn: Hit[] = [];
  bust = false;
  #before: number = DARTS.from;

  get out(): boolean {
    return this.left === 0;
  }
  /** Nothing left in your hand. */
  get spent(): boolean {
    return this.out || this.bust || this.turn.length >= DARTS.darts;
  }

  throw(hit: Hit): void {
    if (this.spent) this.next();
    this.thrown++;
    this.turn.push(hit);
    this.left -= hit.worth;
    if (this.left >= 0) return;
    this.left = this.#before;
    this.bust = true;
  }

  /** You've been up and pulled them out. */
  next(): void {
    this.turn = [];
    this.bust = false;
    this.#before = this.left;
  }
}

/** Where a finger let go and how fast it was going, in pixels, with y down the screen as it always is. */
export type Flick = { readonly x: number; readonly y: number; readonly vx: number; readonly vy: number };
/** Where the middle of the board is on the screen, and how many pixels make a metre there. */
export type Sighted = { readonly x: number; readonly y: number; readonly scale: number };

/**
 * Where a throw lands, in metres from the middle, or null if it never left your hand. It goes along the line your finger was
 * taking, and the harder you throw the higher it gets. `usual` is how fast this hand throws when it's about right.
 */
export function landing({ x, y, vx, vy }: Flick, board: Sighted, usual: number = DARTS.usual): { readonly x: number; readonly y: number } | null {
  if (-vy < DARTS.least || Math.abs(vx) > -vy * 1.6) return null;
  const up = Math.max(Math.min(DARTS.rises * Math.log(-vy / usual), DARTS.highest), DARTS.lowest);
  const across = x + (vx / -vy) * (y - (board.y - up * board.scale));
  return { x: Math.max(Math.min((across - board.x) / board.scale, 0.9), -0.9), y: up };
}

/** A hand that keeps going over or under gets used to it. Anything on the board is down to you. */
export const settled = (usual: number, speed: number, up: number): number => (Math.abs(up) > WIRES.edge ? usual * (speed / usual) ** DARTS.settles : usual);
