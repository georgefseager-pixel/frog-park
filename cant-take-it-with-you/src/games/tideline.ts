/** Tideline: out on the sands after cockles, and back again before the water. Left, right and one button. */
import { Go, sprite, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, SAND, CART] = [200, 150, 92, 16];
const WALK = { h: '#8a5a30', f: '#e8b98a', y: '#e0b23c', b: '#3f6a7c', k: '#2b2a30', p: '#b8452f' };
const PICKER = [
  sprite(`
    ..hhhh..
    .hhhhhh.
    ..ffff..
    ..ffff..
    .yyyyyy.
    .yyyyyyp
    .yyyyy.p
    ..bbbb..
    ..b..b..
    .kk..kk.`, WALK),
  sprite(`
    ..hhhh..
    .hhhhhh.
    ..ffff..
    ..ffff..
    .yyyyyy.
    .yyyyyyp
    .yyyyy.p
    ..bbbb..
    ..bbb...
    ..kkk...`, WALK),
];
const DIGGING = sprite(`
  ........
  ........
  ...hhhh.
  ..hhhhhh
  ..yyfff.
  .yyyyff.
  .yyyy.f.
  .bbbb.f.
  .bb.bb..
  .kk.kk..`, WALK);
const SHELL = sprite(`
  .www.
  wtwtw
  twtwt
  .ttt.`, { w: '#f3e7cf', t: '#c98f6a' });

type Cockle = { readonly x: number; readonly good: number; gone: boolean };

class Shore extends Go {
  #x = CART + 10;
  #way = 1;
  #cockles: Cockle[] = [];
  #bucket: number[] = [];
  #dig = 0;
  /** How far up the sand the sea's got, and the wave on top of that. */
  #tide = 176;
  #wave = 0;
  #next = 3;
  #surge = 0;
  #boots = 3;
  #day = 0;
  #since = 0;
  #under = 0;
  #steps = 0;
  #flash = 0;

  constructor(...given: ConstructorParameters<typeof Go>) {
    super(...given);
    this.#scatter();
  }

  /** Better ones the further out you go. */
  #scatter(): void {
    this.#cockles = Array.from({ length: 13 }, (_, i) => {
      const x = 42 + i * 11 + this.between(-3, 3);
      return { x, good: x > 150 ? 3 : x > 96 ? 2 : 1, gone: false };
    });
  }

  /** Where the water's edge is now. */
  get edge(): number {
    return this.#tide - this.#wave;
  }

  get where() {
    return { x: this.#x, edge: this.edge, warned: this.#surge !== 0 || this.#next < 0.9, full: this.#bucket.length, boots: this.#boots, next: this.#cockles.filter(({ gone }) => !gone).map(({ x }) => x) };
  }

  step(dt: number, { left, right, fire }: Pads): void {
    this.time += dt;
    this.#since += dt;
    this.#flash -= dt;
    this.#tide = 178 - Math.min(this.#since * (2.1 + this.#day * 0.45), 122) + Math.sin(this.time * 1.3) * 1.5;
    this.#next -= dt;
    if (this.#next < 0 && this.#surge === 0) this.#surge = 0.001;
    if (this.#surge > 0) {
      this.#surge += dt / 2.6;
      this.#wave = Math.sin(Math.min(this.#surge, 1) * Math.PI) ** 0.8 * (30 + Math.min(this.#day * 5, 26));
      if (this.#surge >= 1) {
        this.#surge = this.#wave = 0;
        this.#next = this.between(1.6, 4.2 - Math.min(this.#day * 0.3, 1.8));
      }
    }
    // Slack water: the sea goes out again, and there's another day of it.
    if (this.#since > 62 - Math.min(this.#day * 3, 20)) {
      this.#since = 0;
      this.#day++;
      this.#scatter();
      this.score += 25 * this.#day;
      this.bleep('better', 0.8);
    }
    if (this.#under > 0) {
      if ((this.#under -= dt) <= 0) {
        if (this.#boots === 0) return this.end();
        this.#x = CART + 10;
      }
      return;
    }
    const deep = this.#x + 4 - this.edge;
    if (deep > 13) {
      this.#under = 1.3;
      this.#boots--;
      this.#bucket = [];
      this.bleep('bad');
      return;
    }
    const near = this.#cockles.find(({ x, gone }) => !gone && Math.abs(x - this.#x) < 5);
    if (fire && near && this.#bucket.length < 8) {
      const was = Math.floor(this.#dig * 4);
      this.#dig += dt / (0.45 + near.good * 0.12);
      if (Math.floor(this.#dig * 4) !== was) this.bleep('tick', 0.8 + this.#dig * 0.4);
      if (this.#dig >= 1) {
        near.gone = true;
        this.#dig = 0;
        this.#bucket.push(near.good);
        this.bleep('good', 0.9 + this.#bucket.length * 0.07);
      }
      return;
    }
    this.#dig = 0;
    const go = (right ? 1 : 0) - (left ? 1 : 0);
    if (go) {
      this.#way = go;
      // A full bucket and wet boots are both slow.
      this.#x += go * dt * (54 - this.#bucket.length * 2.6) * (deep > 0 ? 0.55 : 1);
      this.#x = Math.min(Math.max(this.#x, CART + 4), WIDE - 6);
      this.#steps += dt * 7;
    }
    if (this.#x < CART + 8 && this.#bucket.length) {
      const n = this.#bucket.length;
      // Worth going back for one more, until it isn't.
      this.score += this.#bucket.reduce((sum, good) => sum + good * 10, 0) + n * (n - 1) * 5;
      this.#bucket = [];
      this.#flash = 0.5;
      this.bleep('better', 1 + n / 16);
      if (this.#cockles.every(({ gone }) => gone)) this.#scatter();
    }
  }

  draw(pen: Pen): void {
    shore(pen, this.time, this.edge);
    for (const { x, good, gone } of this.#cockles) {
      if (x > this.edge - 2) continue;
      if (gone) pen.box(x - 4, SAND + 20, 8, 2, '#a98c5c');
      // Two little holes, and every so often a squirt.
      else if (Math.floor(this.time * 1.4 + x) % 5 === 0) pen.box(x, SAND + 13, 1, 6, '#dff0ec'), pen.box(x - 1, SAND + 11, 3, 1, '#dff0ec');
      if (!gone) for (let i = 0; i < good; i++) pen.box(x - good + i * 2.5, SAND + 20, 1.5, 1.5, '#6d5636');
    }
    cart(pen, this.#flash > 0);
    if (this.#under > 0) {
      pen.box(this.edge < 190 ? Math.max(this.#x, this.edge + 4) - 4 : this.#x, SAND + 15 + Math.sin(this.time * 9) * 2, 9, 3, '#8a5a30');
    } else {
      const still = this.#dig > 0;
      pen.sprite(still ? DIGGING : PICKER[Math.floor(this.#steps) % 2]!, this.#x - 8, SAND + 1, { flip: this.#way < 0, size: 2 });
      if (still) pen.bar(this.#x - 7, SAND - 5, 14, this.#dig, '#e0b23c');
    }
    for (let i = 0; i < this.#bucket.length; i++) pen.sprite(SHELL, 62 + i * 9, 5);
    pen.box(60, 11, 74, 1, '#4b6a74');
    pen.shout(String(this.score), 6, 5, '#fffaf0', { at: 0 });
    for (let i = 0; i < this.#boots; i++) pen.box(190 - i * 9, 4, 3, 7, '#3f6a7c'), pen.box(190 - i * 9, 9, 6, 2, '#2b2a30');
    if (this.#next < 0.9 && this.#surge === 0 && Math.floor(this.time * 8) % 2) pen.shout('!', Math.min(this.edge - 8, 190), SAND - 8, '#ffffff', { size: 2 });
  }
}

function cart(pen: Pen, flash: boolean): void {
  pen.box(3, SAND + 6, 15, 9, '#8a5a30');
  pen.box(3, SAND + 4, 15, 3, flash ? '#fff1b8' : '#c98f6a');
  pen.disc(10, SAND + 17, 4, '#4a3a2c');
  pen.disc(10, SAND + 17, 2, '#c9a86a');
}

function shore(pen: Pen, time: number, edge: number): void {
  ['#8fb7c4', '#a6c6c8', '#c4d3c6', '#e2dcbc', '#efd9a6'].forEach((colour, i) => pen.box(0, i * 15, WIDE, 16, colour));
  pen.disc(150, 44, 9, '#fff3cf');
  pen.box(0, 74, WIDE, SAND - 74, '#5f93a0');
  for (let i = 0; i < 16; i++) pen.box((i * 41 + time * 5) % WIDE, 76 + ((i * 7) % 15), 8, 1, '#8fbcc2');
  pen.box(60, 70, 1, 6, '#3b3a46'), pen.box(56, 74, 10, 2, '#3b3a46'), pen.box(61, 70, 4, 3, '#b8452f');
  pen.box(0, SAND, WIDE, TALL - SAND, '#d9bf86');
  for (let i = 0; i < 70; i++) pen.box((i * 53) % WIDE, SAND + 3 + ((i * 37) % 52), 3, 1, i % 3 ? '#cbb078' : '#e6cf9a');
  // And the sea, coming in over it.
  for (let y = SAND; y < TALL; y++) {
    const from = edge + Math.sin(y * 0.35 + time * 2) * 1.6 + (y - SAND - 20) * 0.12;
    pen.box(from, y, WIDE, 1, y % 7 < 2 ? '#6fa6ae' : '#5f9aa6');
    pen.box(from - 2, y, 3, 1, '#f2f6ee');
    pen.box(from - 7, y, 4, 1, '#c0a772');
  }
}

export const TIDELINE: Cartridge = {
  title: 'Tideline',
  genre: 'Action',
  wide: WIDE,
  tall: TALL,
  steer: true,
  fire: 'Dig',
  make: (rng, bleep) => new Shore(rng, bleep),
  card: (pen, time) => {
    shore(pen, time, 128 + Math.sin(time * 0.8) * 26);
    cart(pen, false);
    pen.sprite(PICKER[Math.floor(time * 5) % 2]!, 52 + Math.sin(time * 0.5) * 20, SAND + 2, { size: 2, flip: Math.cos(time * 0.5) < 0 });
    pen.shout('TIDELINE', 100, 24, '#fffaf0', { size: 5 });
  },
};
