/**
 * What the games on the machines are made with: a few pixels, two ways to push and one button.
 * None of it knows about phones or three.js, so the games can be played by tests.
 */
import type { Rng } from '../rng';

/** What you're holding down. `pressed`, `goLeft` and `goRight` are only true for the moment you first do. */
export type Pads = { readonly left: boolean; readonly right: boolean; readonly fire: boolean; readonly pressed: boolean; readonly goLeft: boolean; readonly goRight: boolean };
export const NO_PADS: Pads = { left: false, right: false, fire: false, pressed: false, goLeft: false, goRight: false };

/** The noises a machine can make. `pitch` is 1 as it usually is. */
export type Bleep = 'jump' | 'good' | 'better' | 'bad' | 'over' | 'tick' | 'thrust' | 'land';
export type Bleeps = (bleep: Bleep, pitch?: number) => void;

/** One go at something. */
export abstract class Go {
  score = 0;
  over = false;
  time = 0;

  constructor(
    readonly rng: Rng,
    readonly bleep: Bleeps,
  ) {}

  /** One sixtieth of a second. */
  abstract step(dt: number, pads: Pads): void;
  abstract draw(pen: Pen): void;

  between(low: number, high: number): number {
    return low + this.rng() * (high - low);
  }

  end(): void {
    if (this.over) return;
    this.over = true;
    this.bleep('over');
  }
}

export type Cartridge = {
  readonly title: string;
  readonly genre: string;
  readonly wide: number;
  readonly tall: number;
  /** What the buttons are for, or null if there isn't one. */
  readonly steer: boolean;
  /** One under each thumb, with the other button out of the way. */
  readonly apart?: true;
  readonly fire: string | null;
  readonly make: (rng: Rng, bleep: Bleeps) => Go;
  /** Behind the title, while nobody's playing. */
  readonly card: (pen: Pen, time: number) => void;
};

// Drawing -------------------------------------------------------------------------------

/** Rows of a picture, one letter to a pixel. Anything not in the colours is left clear. */
export type Sprite = { readonly rows: readonly string[]; readonly colours: Readonly<Record<string, string>> };
export const sprite = (rows: string, colours: Readonly<Record<string, string>>): Sprite => ({ rows: rows.trim().split('\n').map((row) => row.trim()), colours });

/** Three across and five down, each row as three bits. */
const LETTERS: Readonly<Record<string, string>> = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55522', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '71747', 3: '71317', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717',
  '.': '00002', ',': '00024', '!': '22202', '?': '71202', '-': '00700', ':': '02020', '’': '22000', '/': '11244', '+': '02720',
};

/** Draws in whole pixels, which is the point of it. */
export class Pen {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly wide: number,
    readonly tall: number,
  ) {}

  box(x: number, y: number, wide: number, tall: number, colour: string): void {
    this.ctx.fillStyle = colour;
    const [a, b] = [Math.round(x), Math.round(y)];
    this.ctx.fillRect(a, b, Math.round(x + wide) - a, Math.round(y + tall) - b);
  }

  fill(colour: string): void {
    this.box(0, 0, this.wide, this.tall, colour);
  }

  /** Dims everything drawn so far. */
  wash(colour: string, share: number): void {
    this.ctx.globalAlpha = Math.min(Math.max(share, 0), 1);
    this.fill(colour);
    this.ctx.globalAlpha = 1;
  }

  disc(x: number, y: number, r: number, colour: string): void {
    for (let j = -Math.ceil(r); j <= r; j++) {
      const half = Math.sqrt(Math.max(r * r - j * j, 0));
      if (half > 0.3) this.box(x - half, y + j, half * 2, 1, colour);
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, colour: string, thick = 1): void {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) this.box(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, thick, thick, colour);
  }

  sprite({ rows, colours }: Sprite, x: number, y: number, { flip = false, size = 1 } = {}): void {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const colour = colours[row[flip ? row.length - 1 - i : i]!];
        if (colour) this.box(Math.round(x) + i * size, Math.round(y) + j * size, size, size, colour);
      }
    });
  }

  /** `at` is where in the line `x` is: 0 for its start, 0.5 for the middle. */
  text(words: string, x: number, y: number, colour: string, { at = 0, size = 1 } = {}): void {
    const long = words.length * 4 * size - size;
    let from = Math.round(x - long * at);
    for (const letter of words.toUpperCase()) {
      const rows = LETTERS[letter];
      for (let j = 0; rows && j < 5; j++) for (let i = 0; i < 3; i++) if ((Number(rows[j]) >> (2 - i)) & 1) this.box(from + i * size, Math.round(y) + j * size, size, size, colour);
      from += 4 * size;
    }
  }

  /** With a shadow, to be read over anything. */
  shout(words: string, x: number, y: number, colour: string, { at = 0.5, size = 1 } = {}): void {
    this.text(words, x + size, y + size, '#08070c', { at, size });
    this.text(words, x, y, colour, { at, size });
  }

  /** How much is left of something. */
  bar(x: number, y: number, wide: number, share: number, colour: string): void {
    this.box(x - 1, y - 1, wide + 2, 5, '#08070c');
    this.box(x, y, wide, 3, '#3a3744');
    this.box(x, y, wide * Math.min(Math.max(share, 0), 1), 3, colour);
  }
}
