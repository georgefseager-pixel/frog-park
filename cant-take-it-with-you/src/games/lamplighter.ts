/** Lamplighter: over the rooftops at dusk, lighting every lamp you pass. One button. */
import { Go, sprite, type Cartridge, type Pads, type Pen } from './kit';

type Roof = { readonly x: number; readonly wide: number; readonly y: number; readonly hue: number; readonly stack: number | null };
type Lamp = { readonly x: number; readonly y: number; readonly hung: boolean; lit: boolean; glow: number };
const [WIDE, TALL, ME] = [160, 200, 38];
const RUN = { hat: '#1b1a26', h: '#1b1a26', f: '#e8b98a', c: '#7c3f3a', t: '#37405c', b: '#1b1a26', p: '#c9a14e', y: '#ffe9a0' };
const STRIDES = [
  sprite(`
    ...hhh....
    ..hhhhh..y
    ...fff..yy
    ...fff...p
    ..ccccc.p.
    .cccccccp.
    .c.ccc.f..
    ...ttt....
    ..tt.tt...
    .bb...tt..
    .......bb.`, RUN),
  sprite(`
    ...hhh....
    ..hhhhh..y
    ...fff..yy
    ...fff...p
    ..ccccc.p.
    ..ccccccp.
    ..cccc.f..
    ...ttt....
    ...tttt...
    ...tt.bb..
    ...bb.....`, RUN),
];
const COLOURS = ['#3b3354', '#443a50', '#33405a', '#4a3a46'];

class Night extends Go {
  #roofs: Roof[] = [{ x: -20, wide: 210, y: 150, hue: 0, stack: null }];
  #lamps: Lamp[] = [];
  #far = 0;
  #y = 150;
  #up = 0;
  #down = true;
  /** Seconds since you last had something under your feet, and since you last asked to jump. */
  #off = 0;
  #asked = 9;
  #light = 1;
  #lit = 0;
  #trip = 0;

  get speed(): number {
    return Math.min(64 + this.time * 1.15, 128) * (this.#trip > 0 ? 0.55 : 1);
  }

  #build(): void {
    let last = this.#roofs.at(-1)!;
    while (last.x + last.wide < this.#far + WIDE + 80) {
      const gap = this.speed * this.between(0.3, Math.min(0.36 + this.time * 0.004, 0.56));
      const y = Math.min(Math.max(last.y + this.between(-24, 26), 112), 166);
      const wide = this.between(70, 150);
      const x = last.x + last.wide + gap;
      const stack = wide > 104 && this.rng() < 0.55 ? x + wide * this.between(0.55, 0.7) : null;
      const roof = { x, wide, y, hue: Math.floor(this.rng() * COLOURS.length), stack };
      this.#roofs.push(roof);
      for (let at = x + 20; at < x + wide - 12; at += this.between(44, 70)) if (stack === null || Math.abs(at - stack) > 16) this.#lamps.push({ x: at, y, hung: false, lit: false, glow: 0 });
      // Strung across the gap, for anyone who jumps late.
      if (this.rng() < 0.5) this.#lamps.push({ x: x - gap / 2, y: Math.min(last.y, y) - 30, hung: true, lit: false, glow: 0 });
      last = roof;
    }
    this.#roofs = this.#roofs.filter((roof) => roof.x + roof.wide > this.#far - 30);
    this.#lamps = this.#lamps.filter((lamp) => lamp.x > this.#far - 30);
  }

  step(dt: number, { fire, pressed }: Pads): void {
    this.time += dt;
    this.#far += this.speed * dt;
    this.#trip -= dt;
    this.#build();
    const at = this.#far + ME;
    const under = this.#roofs.find((roof) => at > roof.x - 3 && at < roof.x + roof.wide + 3);
    this.#asked = pressed ? 0 : this.#asked + dt;
    this.#off = this.#down ? 0 : this.#off + dt;
    // A little late or a little early still counts.
    if (this.#asked < 0.12 && this.#off < 0.09 && this.#up >= 0) {
      this.#up = -188;
      this.#down = false;
      this.#off = this.#asked = 9;
      this.bleep('jump');
    }
    if (this.#down && !(under && Math.abs(under.y - this.#y) < 2)) this.#down = false;
    if (!this.#down) {
      const was = this.#y;
      this.#up += (this.#up < 0 && fire ? 400 : 760) * dt;
      this.#y += this.#up * dt;
      if (under && this.#up >= 0 && was <= under.y + 4 && this.#y >= under.y) {
        this.#y = under.y;
        this.#up = 0;
        this.#down = true;
      }
    }
    const stack = under?.stack;
    if (under && stack && Math.abs(stack - at) < 6 && this.#y > under.y - 13 && this.#trip < -0.6) {
      this.#trip = 0.7;
      this.#light -= 0.2;
      this.bleep('bad');
    }
    for (const lamp of this.#lamps) {
      if (lamp.lit) lamp.glow = Math.min(lamp.glow + dt * 4, 1);
      else if (Math.abs(lamp.x - at) < 8 && (lamp.hung ? Math.abs(this.#y - 14 - lamp.y) < 17 : this.#y > lamp.y - 40)) {
        lamp.lit = true;
        this.#light = Math.min(this.#light + (lamp.hung ? 0.16 : 0.085), 1);
        this.#lit++;
        this.score += lamp.hung ? 25 : 10;
        this.bleep(lamp.hung ? 'better' : 'good', 1 + (this.#lit % 8) / 12);
      }
    }
    this.#light -= dt * (0.05 + Math.min(this.time * 0.0005, 0.03));
    if (this.#y > TALL + 20 || this.#light <= 0) this.end();
  }

  draw(pen: Pen): void {
    sky(pen, this.#far);
    for (const { x, wide, y, hue, stack } of this.#roofs) {
      const from = x - this.#far;
      pen.box(from, y, wide, TALL - y, COLOURS[hue]!);
      pen.box(from - 2, y, wide + 4, 3, '#8c6a5c');
      pen.box(from, y + 3, wide, 2, '#241f33');
      for (let i = 10; i < wide - 12; i += 17) for (let j = 14; y + j < TALL; j += 18) pen.box(from + i, y + j, 6, 8, (Math.round(x) + i * 7 + j * 3) % 5 < 2 ? '#d99b4a' : '#1f1b2e');
      if (stack !== null) {
        pen.box(stack - this.#far - 5, y - 13, 10, 13, '#6c4740');
        pen.box(stack - this.#far - 6, y - 15, 12, 3, '#8c6a5c');
      }
    }
    for (const { x, y, hung, lit, glow } of this.#lamps) {
      const [at, top] = [x - this.#far, hung ? y : y - 24];
      if (lit) {
        pen.ctx.globalAlpha = 0.2 * glow;
        pen.disc(at, top, 17, '#ffcf6b');
        pen.ctx.globalAlpha = 0.3 * glow;
        pen.disc(at, top, 9, '#ffe09a');
        pen.ctx.globalAlpha = 1;
      }
      if (hung) pen.line(at - 15, top - 9, at + 15, top - 9, '#14121c');
      pen.box(at - (hung ? 0 : 1), hung ? top - 9 : top, hung ? 1 : 2, hung ? 6 : 24, '#14121c');
      pen.box(at - 3, top - 4, 6, 7, '#14121c');
      pen.box(at - 2, top - 3, 4, 5, lit ? '#fff1b8' : '#4b4a5e');
    }
    const stride = STRIDES[this.#down ? Math.floor(this.#far / 9) % 2 : 0]!;
    if (!(this.#trip > 0 && Math.floor(this.time * 20) % 2)) pen.sprite(stride, ME - 5, this.#y - 11);
    pen.wash('#07060f', (1 - this.#light) * 0.72);
    pen.bar(58, 6, 44, this.#light, this.#light < 0.3 ? '#e0603f' : '#ffcf6b');
    pen.shout(String(this.score), 5, 5, '#f3e6c0', { at: 0 });
  }
}

function sky(pen: Pen, far: number): void {
  ['#1d1b3a', '#2b2549', '#46315a', '#6d4260', '#9c5a5a', '#c67d54'].forEach((colour, i) => pen.box(0, i * 24, WIDE, 25, colour));
  pen.box(0, 144, WIDE, TALL - 144, '#c67d54');
  pen.disc(126, 32, 11, '#f0e3bd');
  pen.disc(122, 29, 10, '#1d1b3a');
  for (let i = 0; i < 22; i++) pen.box((i * 47) % WIDE, (i * 29) % 58, 1, 1, i % 3 ? '#b9a9c4' : '#f3e6c0');
  for (const [slow, base, colour, step] of [[0.14, 128, '#54384f', 23], [0.3, 142, '#3a2b45', 31]] as const) {
    const off = (far * slow) % (step * 8);
    for (let i = -1; i < 18; i++) {
      const high = 10 + ((((i + 8) % 8) * 37) % 26);
      pen.box(i * step - off, base - high, step - 3, TALL, colour);
      pen.box(i * step - off + 4, base - high - 5, 4, 6, colour);
    }
  }
}

export const LAMPLIGHTER: Cartridge = {
  title: 'Lamplighter',
  genre: 'Action',
  wide: WIDE,
  tall: TALL,
  steer: false,
  fire: 'Jump',
  make: (rng, bleep) => new Night(rng, bleep),
  card: (pen, time) => {
    sky(pen, time * 30);
    pen.box(0, 158, WIDE, 42, '#3b3354');
    pen.box(0, 158, WIDE, 3, '#8c6a5c');
    const lit = Math.floor(time * 0.8) % 5;
    for (let i = 0; i < 4; i++) {
      const at = 26 + i * 36;
      if (i < lit) {
        pen.ctx.globalAlpha = 0.25;
        pen.disc(at, 134, 16, '#ffcf6b');
        pen.ctx.globalAlpha = 1;
      }
      pen.box(at - 1, 134, 2, 24, '#14121c');
      pen.box(at - 3, 130, 6, 7, '#14121c');
      pen.box(at - 2, 131, 4, 5, i < lit ? '#fff1b8' : '#4b4a5e');
    }
    pen.sprite(STRIDES[Math.floor(time * 7) % 2]!, 8 + ((time * 29) % 160), 147);
    pen.shout('LAMP', 80, 52, '#ffdf8e', { size: 5 });
    pen.shout('LIGHTER', 80, 84, '#ffb95e', { size: 4 });
  },
};
