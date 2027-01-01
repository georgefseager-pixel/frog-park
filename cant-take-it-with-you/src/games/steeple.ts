/** Steeple: one stone on top of another, for as long as they'll stay. One button. */
import { Go, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, HIGH, BASE] = [200, 150, 9, 128];
type Stone = { readonly x: number; readonly wide: number; readonly hue: number };
const HUES = ['#c9b48a', '#b9a57c', '#d3c19b', '#a8946d'];

class Build extends Go {
  #stones: Stone[] = [{ x: 64, wide: 72, hue: 0 }];
  #x = -40;
  #way = 1;
  #drops: { x: number; y: number; wide: number; up: number; hue: number }[] = [];
  #climb = 0;
  /** In a row, set down just so. */
  #true = 0;
  #shine = 0;
  #rooks = Array.from({ length: 3 }, (_, i) => ({ x: i * 70, y: 30 + i * 12 }));

  get #top(): Stone {
    return this.#stones.at(-1)!;
  }

  get speed(): number {
    return Math.min(62 + this.#stones.length * 2.6, 158);
  }

  step(dt: number, { pressed }: Pads): void {
    this.time += dt;
    this.#shine -= dt * 2.5;
    const top = this.#top;
    this.#x += this.#way * this.speed * dt;
    if (this.#x > WIDE - top.wide * 0.35) this.#way = -1;
    if (this.#x < -top.wide * 0.65) this.#way = 1;
    const goal = Math.max(this.#stones.length - 6, 0) * HIGH;
    this.#climb += (goal - this.#climb) * (1 - Math.exp(-6 * dt));
    for (const drop of this.#drops) {
      drop.up += 420 * dt;
      drop.y += drop.up * dt;
    }
    this.#drops = this.#drops.filter(({ y }) => y < TALL + 30);
    for (const rook of this.#rooks) rook.x = ((rook.x + 14 * dt + 20) % (WIDE + 40)) - 20;
    if (!pressed) return;
    const off = this.#x - top.x;
    const hue = this.#stones.length % HUES.length;
    const y = this.#yOf(this.#stones.length);
    if (Math.abs(off) >= top.wide) {
      this.#drops.push({ x: this.#x, y, wide: top.wide, up: 0, hue });
      this.end();
      return;
    }
    if (Math.abs(off) < 2.2) {
      // A little is given back to anyone who keeps it up.
      this.#true++;
      const wide = Math.min(top.wide + (this.#true % 3 === 0 ? 6 : 0), 72);
      this.#stones.push({ x: top.x - (wide - top.wide) / 2, wide, hue });
      this.score += 3;
      this.#shine = 1;
      this.bleep('better', 1 + Math.min(this.#true, 8) / 10);
    } else {
      this.#true = 0;
      const x = Math.max(this.#x, top.x);
      const wide = top.wide - Math.abs(off);
      this.#stones.push({ x, wide, hue });
      this.#drops.push({ x: off > 0 ? x + wide : this.#x, y, wide: Math.abs(off), up: 0, hue });
      this.score += 1;
      this.bleep('land');
    }
    // From alternate sides.
    this.#way = this.#stones.length % 2 ? 1 : -1;
    this.#x = this.#way > 0 ? -this.#top.wide * 0.6 : WIDE - this.#top.wide * 0.4;
  }

  #yOf(n: number): number {
    return BASE - n * HIGH + this.#climb;
  }

  /** How far what's moving is from being over what it's going on. */
  get off(): number {
    return this.#x - this.#top.x;
  }

  draw(pen: Pen): void {
    morning(pen, this.#climb);
    for (const { x, y } of this.#rooks) {
      const flap = Math.floor(this.time * 5 + x * 0.02) % 2;
      pen.box(x, y, 2, 1, '#3b3a46');
      for (const side of [-1, 1]) pen.box(x + (side > 0 ? 2 : -3), y - 1 + flap, 3, 1, '#3b3a46');
    }
    pen.box(0, BASE + this.#climb, WIDE, TALL, '#6c7d4a');
    pen.box(0, BASE + this.#climb, WIDE, 2, '#8a9a5c');
    this.#stones.forEach((stone, n) => block(pen, stone.x, this.#yOf(n) - HIGH + HIGH, stone.wide, HUES[stone.hue]!, n));
    if (this.#shine > 0) {
      const { x, wide } = this.#top;
      pen.ctx.globalAlpha = Math.min(this.#shine, 1) * 0.8;
      pen.box(x - 3, this.#yOf(this.#stones.length - 1), wide + 6, HIGH, '#fff6d8');
      pen.ctx.globalAlpha = 1;
    }
    for (const { x, y, wide, hue } of this.#drops) block(pen, x, y, wide, HUES[hue]!, 3);
    if (!this.over) {
      block(pen, this.#x, this.#yOf(this.#stones.length), this.#top.wide, HUES[this.#stones.length % HUES.length]!, this.#stones.length);
      pen.box(this.#x + this.#top.wide / 2, 0, 1, this.#yOf(this.#stones.length), '#5b5a66');
    }
    pen.shout(String(this.#stones.length - 1), WIDE / 2, 8, '#fffaf0', { size: 3 });
    pen.shout(String(this.score), 6, 6, '#fffaf0', { at: 0 });
  }
}

function block(pen: Pen, x: number, y: number, wide: number, colour: string, n: number): void {
  pen.box(x, y, wide, HIGH, colour);
  pen.box(x, y, wide, 1, '#efe3c2');
  pen.box(x, y + HIGH - 1, wide, 1, '#7c6b4b');
  for (let at = n % 2 ? 9 : 17; at < wide - 2; at += 18) pen.box(x + at, y + 1, 1, HIGH - 2, '#8f7d59');
  if (n && n % 5 === 0 && wide > 14) pen.box(x + wide / 2 - 2, y + 2, 4, HIGH - 3, '#4b4250');
}

function morning(pen: Pen, climb: number): void {
  const up = Math.min(climb / 420, 1);
  const shades = ['#6fa3bd', '#8fb9c6', '#b3cfc9', '#dfe0c2', '#f0d9a8'];
  shades.forEach((colour, i) => pen.box(0, i * 30 + climb * 0.12 - 40 * up, WIDE, 31, colour));
  pen.box(0, 0, WIDE, Math.max(climb * 0.12 - 40 * up, 0), '#6fa3bd');
  for (let i = 0; i < 7; i++) {
    const [x, y] = [(i * 83) % WIDE, (((i * 53) % 220) - 110 + climb * 0.4) % 260];
    for (const [dx, dy, r] of [[0, 0, 7], [9, 2, 6], [-9, 3, 5]] as const) pen.disc(x + dx, y + dy, r, '#f4f0df');
  }
  for (let i = 0; i < 9; i++) {
    const high = 12 + ((i * 29) % 14);
    pen.box(i * 24 - 4, BASE - high + climb * 0.75, 20, high + 40, '#a98d7c');
    pen.box(i * 24 + 2, BASE - high - 5 + climb * 0.75, 4, 6, '#a98d7c');
  }
}

export const STEEPLE: Cartridge = {
  title: 'Steeple',
  genre: 'Puzzle',
  wide: WIDE,
  tall: TALL,
  steer: false,
  fire: 'Drop',
  make: (rng, bleep) => new Build(rng, bleep),
  card: (pen, time) => {
    morning(pen, 40);
    const built = Math.floor(time * 2) % 14;
    for (let n = 0; n < Math.min(built, 11); n++) block(pen, 100 - (30 - n * 2), 141 - n * HIGH, 60 - n * 4, HUES[n % 4]!, n);
    pen.shout('STEEPLE', 100, 18, '#fffaf0', { size: 6 });
  },
};
