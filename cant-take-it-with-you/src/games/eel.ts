/** Eel: the one that's built into the handheld. Eat, get longer, don't bite yourself. */
import { Go, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, CELL, TOP] = [96, 80, 6, 8];
const [COLS, ROWS] = [16, 12];
/** All the colours it has. */
const [PALE, LIGHT, MID, DARK] = ['#b8c08a', '#96a06c', '#5d6a47', '#262f22'];
type At = { readonly x: number; readonly y: number };
const WAYS: readonly At[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
const same = (a: At, b: At) => a.x === b.x && a.y === b.y;

class Pond extends Go {
  /** Head first. */
  #eel: At[] = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];
  #way = 0;
  /** Turns asked for and not taken yet, so two quick ones both count. */
  #turns: number[] = [];
  #weeds: At[] = [];
  #fry: At = { x: 11, y: 6 };
  #wait = 0.4;
  #grow = 0;
  #eaten = 0;

  get #pace(): number {
    return Math.max(0.2 - this.#eaten * 0.0035, 0.095);
  }

  #free(): At {
    for (;;) {
      const at = { x: Math.floor(this.rng() * COLS), y: Math.floor(this.rng() * ROWS) };
      const head = this.#eel[0]!;
      if (Math.abs(at.x - head.x) + Math.abs(at.y - head.y) < 4) continue;
      if (![...this.#eel, ...this.#weeds, this.#fry].some((each) => same(each, at))) return at;
    }
  }

  step(dt: number, { goLeft, goRight }: Pads): void {
    this.time += dt;
    if (goLeft && this.#turns.length < 3) this.#turns.push(3);
    if (goRight && this.#turns.length < 3) this.#turns.push(1);
    if ((this.#wait -= dt) > 0) return;
    this.#wait += this.#pace;
    this.#way = (this.#way + (this.#turns.shift() ?? 0)) % 4;
    const [head] = this.#eel as [At];
    const to = { x: (head.x + WAYS[this.#way]!.x + COLS) % COLS, y: (head.y + WAYS[this.#way]!.y + ROWS) % ROWS };
    // The tip of its tail will have moved on by the time it gets there.
    const body = this.#grow ? this.#eel : this.#eel.slice(0, -1);
    if ([...body, ...this.#weeds].some((each) => same(each, to))) {
      this.end();
      return;
    }
    this.#eel.unshift(to);
    if (this.#grow) this.#grow--;
    else this.#eel.pop();
    if (!same(to, this.#fry)) return;
    this.#eaten++;
    this.#grow += 2;
    this.score += 5;
    this.bleep('good', 1 + (this.#eaten % 6) / 10);
    if (this.#eaten % 5 === 0 && this.#weeds.length < 14) this.#weeds.push(this.#free());
    this.#fry = this.#free();
  }

  /** What it can see, for anyone playing it without looking. */
  get pond() {
    return { eel: this.#eel, way: this.#way, fry: this.#fry, weeds: this.#weeds, cols: COLS, rows: ROWS };
  }

  draw(pen: Pen): void {
    water(pen);
    for (const { x, y } of this.#weeds) for (const [i, high] of [5, 3, 5, 4].entries()) pen.box(x * CELL + 1 + i, TOP + y * CELL + CELL - high, 1, high, MID);
    const flick = Math.floor(this.time * 5) % 2;
    pen.box(this.#fry.x * CELL + 1, TOP + this.#fry.y * CELL + 2, 3, 2, DARK);
    pen.box(this.#fry.x * CELL + 4, TOP + this.#fry.y * CELL + 1 + flick, 1, 2, DARK);
    this.#eel.forEach((at, i) => {
      const last = i === this.#eel.length - 1;
      const [x, y] = [at.x * CELL, TOP + at.y * CELL];
      if (last) pen.box(x + 2, y + 2, 2, 2, DARK);
      else pen.box(x + 1, y + 1, CELL - 2, CELL - 2, DARK);
      // Joined to the one in front, unless that's over on the other side.
      const ahead = this.#eel[i - 1];
      if (ahead && Math.abs(ahead.x - at.x) + Math.abs(ahead.y - at.y) === 1) {
        const [dx, dy] = [ahead.x - at.x, ahead.y - at.y];
        pen.box(x + 2 + dx * 3, y + 2 + dy * 3, 2, 2, DARK);
      }
      if (!i) pen.box(x + 2 + WAYS[this.#way]!.x, y + 2 + WAYS[this.#way]!.y, 1, 1, PALE);
    });
    pen.box(0, 0, WIDE, TOP - 1, DARK);
    pen.text(String(this.score), 2, 1, PALE);
  }
}

function water(pen: Pen): void {
  pen.fill(PALE);
  for (let i = 0; i < 40; i++) pen.box((i * 37) % WIDE, TOP + ((i * 23) % (TALL - TOP)), 3, 1, LIGHT);
}

export const EEL: Cartridge = {
  title: 'Eel',
  genre: 'Puzzle',
  wide: WIDE,
  tall: TALL,
  steer: true,
  fire: null,
  make: (rng, bleep) => new Pond(rng, bleep),
  card: (pen, time) => {
    water(pen);
    for (let i = 0; i < 46; i++) {
      const at = time * 20 - i * 1.6;
      pen.disc(((((at % 130) + 130) % 130) - 16), 58 + Math.sin(at * 0.11) * 8, i ? 2.4 - i * 0.03 : 3, DARK);
    }
    pen.text('EEL', 48, 18, DARK, { at: 0.5, size: 5 });
  },
};
