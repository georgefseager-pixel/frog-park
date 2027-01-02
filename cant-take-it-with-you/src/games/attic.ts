/** Attic: it all has to go up there somewhere. A full layer gets a board put over it. Left, right and one button. */
import { Go, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, COLS, ROWS, S] = [200, 150, 9, 9, 12];
const [LEFT, FLOOR] = [46, 140];
const KINDS = ['#b98a55', '#a8553f', '#5b7f8c', '#8a8f5a', '#7a5a86', '#c9a14e'];
type Box = { x: number; /** The row its bottom's in, from the floor. */ y: number; readonly wide: number; readonly high: number; readonly kind: number; readonly id: number; fell: number };
/** Widths and heights, and how soon each starts turning up. */
const SIZES: readonly (readonly [number, number, number])[] = [[1, 1, 0], [2, 1, 0], [3, 1, 0], [2, 2, 0], [1, 2, 3], [4, 1, 5], [3, 2, 9], [1, 3, 14]];

class Loft extends Go {
  #boxes: Box[] = [];
  #id = 0;
  #now: Box;
  #then: Box;
  #held = { way: 0, for: 0 };
  /** Seconds before it's let go of for you. */
  #grip = 0;
  #boards = 0;
  #gone: { row: number; left: number }[] = [];
  #pause = 0;
  #streak = 0;

  constructor(...given: ConstructorParameters<typeof Go>) {
    super(...given);
    this.#now = this.#another();
    this.#then = this.#another();
    this.#grip = this.patience;
  }

  get patience(): number {
    return Math.max(5.5 - this.#boards * 0.16, 1.7);
  }

  #another(): Box {
    const sizes = SIZES.filter(([, , after]) => this.#boards >= after);
    const [wide, high] = sizes[Math.floor(this.rng() * sizes.length)]!;
    return { x: Math.floor((COLS - wide) / 2), y: ROWS, wide, high, kind: Math.floor(this.rng() * KINDS.length), id: this.#id++, fell: 0 };
  }

  #under(box: Box, x = box.x): number {
    return this.#boxes.reduce((top, other) => (other.id !== box.id && other.x < x + box.wide && other.x + other.wide > x && other.y < box.y + 0.001 ? Math.max(top, other.y + other.high) : top), 0);
  }

  /** How high the boxes come in each column, and what's in your hands. */
  get room() {
    return { tops: Array.from({ length: COLS }, (_, x) => this.#boxes.reduce((top, box) => (box.x <= x && box.x + box.wide > x ? Math.max(top, box.y + box.high) : top), 0)), x: this.#now.x, wide: this.#now.wide, high: this.#now.high, ready: this.#pause <= 0 };
  }

  #shift(way: number): void {
    const box = this.#now;
    const x = Math.min(Math.max(box.x + way, 0), COLS - box.wide);
    if (x !== box.x) this.bleep('tick', 1.3);
    box.x = x;
  }

  #drop(): void {
    const box = this.#now;
    const y = this.#under(box);
    box.fell = (ROWS + 1 - y) * S;
    box.y = y;
    this.#boxes.push(box);
    this.score += box.wide * box.high;
    this.bleep('land', 1.3 - box.wide * box.high * 0.08);
    if (y + box.high > ROWS) return this.end();
    this.#clear();
    this.#now = this.#then;
    this.#then = this.#another();
    this.#grip = this.patience;
    this.#pause = 0.22;
    this.#held.for = 0;
  }

  /** Any layer with no gaps in it gets boarded over, and everything above comes down one. */
  #clear(): void {
    let n = 0;
    for (let row = 0; row < ROWS; row++) {
      const across = this.#boxes.filter(({ y, high }) => y <= row && y + high > row).reduce((sum, { wide }) => sum + wide, 0);
      if (across < COLS) continue;
      n++;
      this.#gone.push({ row: row + n - 1, left: 0.5 });
      this.#boxes = this.#boxes.flatMap((box): Box[] => {
        if (box.y > row) return [{ ...box, y: box.y - 1, fell: box.fell + S }];
        if (box.y + box.high <= row) return [box];
        // What's left of a tall one.
        return box.high > 1 ? [{ ...box, high: box.high - 1 }] : [];
      });
      row--;
    }
    if (!n) {
      this.#streak = 0;
      return;
    }
    this.#boards += n;
    this.#streak++;
    this.score += n * n * 20 * this.#streak;
    this.bleep(n > 1 || this.#streak > 1 ? 'better' : 'good', 1 + this.#streak * 0.1);
    // And then whatever isn't on anything.
    for (const box of [...this.#boxes].sort((a, b) => a.y - b.y)) {
      const y = this.#under(box);
      box.fell += (box.y - y) * S;
      box.y = y;
    }
  }

  step(dt: number, { left, right, pressed, goLeft, goRight }: Pads): void {
    this.time += dt;
    for (const box of this.#boxes) box.fell = Math.max(box.fell - dt * 420, 0);
    for (const gone of this.#gone) gone.left -= dt;
    this.#gone = this.#gone.filter((gone) => gone.left > 0);
    if (goLeft) this.#shift(-1);
    if (goRight) this.#shift(1);
    const way = (right ? 1 : 0) - (left ? 1 : 0);
    this.#held = { way, for: way && way === this.#held.way ? this.#held.for + dt : 0 };
    if (this.#held.for > 0.28) {
      this.#held.for -= 0.07;
      this.#shift(way);
    }
    if ((this.#pause -= dt) > 0) return;
    this.#grip -= dt;
    if (pressed || this.#grip <= 0) this.#drop();
  }

  draw(pen: Pen): void {
    loft(pen, this.time);
    for (const box of this.#boxes) crate(pen, LEFT + box.x * S, FLOOR - (box.y + box.high) * S - box.fell, box);
    for (const { row, left } of this.#gone) pen.box(LEFT, FLOOR - (row + 1) * S, COLS * S, S, left > 0.25 ? '#fff6dc' : '#c9a86a');
    if (!this.over) {
      const box = this.#now;
      const [x, y] = [LEFT + box.x * S, FLOOR - ROWS * S - box.high * S - 3];
      // Where it'll land.
      const to = FLOOR - (this.#under(box) + box.high) * S;
      pen.ctx.globalAlpha = 0.22;
      pen.box(x, to, box.wide * S, box.high * S, '#fff6dc');
      pen.ctx.globalAlpha = 1;
      crate(pen, x, y, box);
      pen.bar(LEFT, FLOOR + 4, COLS * S, this.#grip / this.patience, this.#grip < 1 ? '#e0603f' : '#c9a86a');
    }
    pen.shout('Next', 177, 40, '#fff6dc');
    crate(pen, 177 - (this.#then.wide * 8) / 2, 50, this.#then, 8);
    pen.shout(String(this.score), 6, 6, '#fff6dc', { at: 0 });
    pen.shout(`${this.#boards} boards`, 6, 15, '#c9a86a', { at: 0 });
  }
}

function crate(pen: Pen, x: number, y: number, { wide, high, kind }: Pick<Box, 'wide' | 'high' | 'kind'>, s = S): void {
  const [w, h] = [wide * s, high * s];
  pen.box(x, y, w, h, '#1f1712');
  pen.box(x + 1, y + 1, w - 2, h - 2, KINDS[kind]!);
  pen.ctx.globalAlpha = 0.3;
  pen.box(x + 1, y + 1, w - 2, 1, '#ffffff');
  pen.box(x + 1, y + h - 2, w - 2, 1, '#000000');
  pen.ctx.globalAlpha = 1;
  // Taped up, tied up, or with a name on.
  if (kind % 3 === 0) pen.box(x + w / 2 - 1, y + 1, 2, h - 2, '#e6d3a3');
  else if (kind % 3 === 1) pen.box(x + 1, y + h / 2 - 1, w - 2, 1, '#e6d3a3'), pen.box(x + w / 2 - 1, y + 1, 1, h - 2, '#e6d3a3');
  else pen.box(x + w / 2 - 3, y + h / 2 - 2, 6, 4, '#f0e6cc'), pen.box(x + w / 2 - 2, y + h / 2 - 1, 4, 1, '#4b4250');
}

function loft(pen: Pen, time: number): void {
  pen.fill('#2c211b');
  for (let i = 0; i < 13; i++) pen.box(0, i * 12, WIDE, 11, i % 2 ? '#3a2b22' : '#362820');
  // The roof comes down either side.
  for (let y = 0; y < 76; y++) {
    pen.box(0, y, 44 - y * 0.55, 1, '#241a15'), pen.box(156 + y * 0.55, y, 60, 1, '#241a15');
    pen.box(44 - y * 0.55, y, 3, 1, '#6c4f38'), pen.box(153 + y * 0.55, y, 3, 1, '#6c4f38');
  }
  pen.box(LEFT - 2, FLOOR - ROWS * S, 2, ROWS * S, '#8a6a4a'), pen.box(LEFT + COLS * S, FLOOR - ROWS * S, 2, ROWS * S, '#8a6a4a');
  pen.box(0, FLOOR, WIDE, 2, '#a8825a'), pen.box(0, FLOOR + 2, WIDE, 10, '#4a3628');
  // One bulb, not quite still.
  const x = 24 + Math.sin(time * 1.4) * 2;
  pen.line(24, 32, x, 58, '#140e0a');
  pen.ctx.globalAlpha = 0.13;
  for (const r of [26, 18, 10]) pen.disc(x, 61, r, '#ffe0a0');
  pen.ctx.globalAlpha = 1;
  pen.disc(x, 61, 2.5, '#fff1b8');
}

export const ATTIC: Cartridge = {
  title: 'Attic',
  genre: 'Puzzle',
  wide: WIDE,
  tall: TALL,
  steer: true,
  fire: 'Drop',
  make: (rng, bleep) => new Loft(rng, bleep),
  card: (pen, time) => {
    loft(pen, time);
    const stack = [[0, 0, 3, 1, 0], [3, 0, 2, 2, 1], [5, 0, 4, 1, 2], [0, 1, 2, 2, 3], [2, 1, 1, 1, 5], [5, 1, 1, 2, 4], [6, 1, 3, 1, 0], [2, 2, 3, 1, 2], [7, 2, 2, 2, 1]] as const;
    stack.slice(0, Math.floor(time * 2) % 15).forEach(([x, y, wide, high, kind]) => crate(pen, LEFT + x * S, FLOOR - (y + high) * S, { wide, high, kind }));
    pen.shout('ATTIC', 100, 34, '#fff1b8', { size: 8 });
  },
};
