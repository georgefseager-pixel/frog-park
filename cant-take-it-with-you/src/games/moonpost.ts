/** Moon Post: parcels, little gravity, and not much fuel. Left and right to lean, and one button to burn. */
import { Go, sprite, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL] = [160, 200];
type Pad = { readonly x: number; readonly y: number; readonly wide: number };
const SHIP = sprite(`
  ....r....
  ...rrr...
  ..wwwww..
  ..wbbbw..
  ..wbbbw..
  ..wwwww..
  .gwwwwwg.
  gg.ggg.gg
  g.......g`, { r: '#d8553f', w: '#e9e2cf', b: '#58a6c9', g: '#8b8a96' });
const PARCEL = sprite(`
  ooyoo
  ooyoo
  yyyyy
  ooyoo`, { o: '#b98046', y: '#e7cf8d' });

class Round extends Go {
  #pads: Pad[] = [];
  #ground: number[] = [];
  #x = 30;
  #y = 40;
  #vx = 0;
  #vy = 0;
  #fuel = 1;
  #ships = 3;
  #carrying = false;
  #to = 1;
  #landed: number | null = null;
  #wait = 0;
  #done = 0;
  #burning = { up: false, left: false, right: false };
  #bits: { x: number; y: number; vx: number; vy: number; left: number }[] = [];
  #rocks: { x: number; y: number; vx: number; r: number }[] = [];
  #hum = 0;

  constructor(...given: ConstructorParameters<typeof Go>) {
    super(...given);
    this.#land();
  }

  get level(): number {
    return Math.floor(this.#done / 3);
  }

  #land(): void {
    const wide = Math.max(24 - this.level * 2, 16);
    const at = [6, 66, 124].map((x) => x + this.between(0, 12));
    this.#pads = at.map((x, i) => ({ x, y: Math.round(i === 0 ? 168 : this.between(118, 180)), wide: i === 0 ? 26 : wide }));
    this.#ground = Array.from({ length: WIDE }, (_, x) => {
      const pad = this.#pads.find((each) => x >= each.x - 2 && x <= each.x + each.wide + 2);
      if (pad) return pad.y;
      // Somewhere between the ones either side, and rough.
      const left = [...this.#pads].reverse().find((each) => each.x + each.wide < x);
      const right = this.#pads.find((each) => each.x > x);
      const [a, b] = [left?.y ?? 186, right?.y ?? 184];
      const t = left && right ? (x - left.x - left.wide) / (right.x - left.x - left.wide) : 0.5;
      return Math.round(a + (b - a) * t + Math.sin(x * 0.55 + this.level) * 4 + Math.sin(x * 0.17) * 9 * Math.sin(Math.PI * t) + 3);
    });
    this.#rocks = Array.from({ length: Math.min(this.level, 4) }, (_, i) => ({ x: this.between(0, WIDE), y: 52 + i * 19, vx: (i % 2 ? 1 : -1) * this.between(8, 14 + this.level * 2), r: this.between(3, 5) }));
    this.#again();
  }

  #again(): void {
    const { x, y, wide } = this.#pads[0]!;
    this.#x = x + wide / 2;
    this.#y = y - 9;
    this.#vx = this.#vy = 0;
    this.#fuel = 1;
    this.#landed = 0;
    this.#carrying = true;
    this.#to = this.rng() < 0.5 ? 1 : 2;
  }

  #crash(): void {
    for (let i = 0; i < 26; i++) this.#bits.push({ x: this.#x, y: this.#y + 4, vx: this.between(-50, 50), vy: this.between(-60, 20), left: this.between(0.4, 1.3) });
    this.bleep('bad');
    this.#wait = 1.4;
    if (--this.#ships === 0) this.end();
  }

  step(dt: number, { left, right, fire }: Pads): void {
    this.time += dt;
    for (const bit of this.#bits) Object.assign(bit, { x: bit.x + bit.vx * dt, y: bit.y + bit.vy * dt, vy: bit.vy + 30 * dt, left: bit.left - dt });
    this.#bits = this.#bits.filter((bit) => bit.left > 0);
    for (const rock of this.#rocks) rock.x = (rock.x + rock.vx * dt + WIDE) % WIDE;
    if (this.#wait > 0) {
      this.#burning = { up: false, left: false, right: false };
      if ((this.#wait -= dt) <= 0 && !this.over) this.#again();
      return;
    }
    const burns = this.#fuel > 0;
    this.#burning = { up: fire && burns, left: left && burns, right: right && burns };
    if (this.#burning.up || left || right) {
      this.#fuel = Math.max(0, this.#fuel - dt * ((this.#burning.up ? 0.085 : 0) + (left || right ? 0.025 : 0)));
      if (burns && (this.#hum -= dt) < 0) {
        this.#hum = 0.08;
        this.bleep('thrust', this.#burning.up ? 1 : 1.6);
      }
    }
    if (this.#landed !== null) {
      if (!this.#burning.up) return;
      this.#landed = null;
      this.#vy = -6;
    }
    const pull = 15 + this.level * 1.5;
    this.#vy += (pull - (this.#burning.up ? 44 : 0)) * dt;
    this.#vx += ((this.#burning.right ? 30 : 0) - (this.#burning.left ? 30 : 0)) * dt;
    this.#x += this.#vx * dt;
    this.#y += this.#vy * dt;
    if (this.#x < 5 || this.#x > WIDE - 5) this.#vx *= -0.4;
    this.#x = Math.min(Math.max(this.#x, 5), WIDE - 5);
    if (this.#y < 12) [this.#y, this.#vy] = [12, Math.max(this.#vy, 0)];
    if (this.#rocks.some(({ x, y, r }) => Math.hypot(x - this.#x, y - this.#y - 4) < r + 4)) return this.#crash();
    const feet = [-4, 0, 4].map((off) => this.#ground[Math.min(Math.max(Math.round(this.#x + off), 0), WIDE - 1)]!);
    if (this.#y + 9 < Math.min(...feet)) return;
    const pad = this.#pads.findIndex(({ x, wide }) => this.#x - 4 >= x - 2 && this.#x + 4 <= x + wide + 2);
    if (pad < 0 || this.#vy > 27 || Math.abs(this.#vx) > 17) return this.#crash();
    this.#landed = pad;
    this.#y = this.#pads[pad]!.y - 9;
    this.#vx = this.#vy = 0;
    this.bleep('land');
    if (pad === 0 && !this.#carrying) {
      this.#carrying = true;
      this.#fuel = Math.min(1, this.#fuel + 0.5);
      this.#to = this.rng() < 0.5 ? 1 : 2;
      this.bleep('good');
    } else if (pad === this.#to && this.#carrying) {
      this.#carrying = false;
      this.#done++;
      this.score += 50 + Math.round(this.#fuel * 50);
      this.#fuel = Math.min(1, this.#fuel + 0.35);
      this.bleep('better');
      if (this.#done % 3 === 0) this.#land();
    }
  }

  /** For anyone who wants to fly it without looking: where it is, and where it's meant to be. */
  get flight() {
    const pad = this.#pads[this.#carrying ? this.#to : 0]!;
    return { x: this.#x, y: this.#y, vx: this.#vx, vy: this.#vy, to: { x: pad.x + pad.wide / 2, y: pad.y - 9 }, landed: this.#landed, ships: this.#ships };
  }

  draw(pen: Pen): void {
    space(pen, this.time);
    for (let x = 0; x < WIDE; x++) {
      const y = this.#ground[x]!;
      pen.box(x, y, 1, TALL - y, '#8d8a80');
      pen.box(x, y, 1, 2, '#d5d0be');
      if ((x * 7919) % 11 < 3) pen.box(x, y + 6 + ((x * 31) % 17), 2, 1, '#6f6c66');
    }
    this.#pads.forEach(({ x, y, wide }, i) => {
      const wanted = i === (this.#carrying ? this.#to : 0);
      const flash = wanted && Math.floor(this.time * 3) % 2 === 0;
      pen.box(x, y, wide, 3, i === 0 ? '#58a6c9' : '#d8553f');
      pen.box(x + 1, y - 10, 1, 10, '#e9e2cf');
      pen.box(x + 2, y - 10, 6, 4, flash ? '#fff1b8' : i === 0 ? '#58a6c9' : '#d8553f');
    });
    for (const { x, y, r } of this.#rocks) {
      pen.disc(x, y, r, '#6f6c66');
      pen.disc(x - 1, y - 1, r * 0.6, '#9c998e');
    }
    if (this.#wait <= 0) {
      const [x, y] = [this.#x - 4, this.#y];
      const lick = Math.floor(this.time * 24) % 2;
      if (this.#burning.up) {
        pen.box(x + 3, y + 9, 3, 4 + lick * 3, '#ffcf6b');
        pen.box(x + 4, y + 9, 1, 6 + lick * 3, '#fff1b8');
      }
      if (this.#burning.left) pen.box(x + 9, y + 3, 3 + lick, 1, '#ffcf6b');
      if (this.#burning.right) pen.box(x - 3 - lick, y + 3, 3 + lick, 1, '#ffcf6b');
      pen.sprite(SHIP, x, y);
      if (this.#carrying) pen.sprite(PARCEL, x + 2, y - 5);
    }
    for (const { x, y, left } of this.#bits) pen.box(x, y, 2, 2, left > 0.6 ? '#ffcf6b' : '#d8553f');
    pen.shout(String(this.score), 5, 5, '#f3e6c0', { at: 0 });
    pen.bar(62, 6, 44, this.#fuel, this.#fuel < 0.25 ? '#e0603f' : '#58a6c9');
    for (let i = 0; i < this.#ships; i++) pen.box(150 - i * 7, 5, 4, 5, '#e9e2cf');
  }
}

function space(pen: Pen, time: number): void {
  pen.fill('#0c0d1c');
  for (let i = 0; i < 46; i++) pen.box((i * 61) % WIDE, (i * 37) % 150, 1, 1, (i + Math.floor(time * 2)) % 9 ? '#8d8aa8' : '#ffffff');
  pen.disc(128, 44, 15, '#3f7f8f');
  pen.disc(125, 41, 9, '#6fae9a');
  pen.disc(133, 47, 5, '#c9b178');
}

export const MOON_POST: Cartridge = {
  title: 'Moon Post',
  genre: 'Flying',
  wide: WIDE,
  tall: TALL,
  steer: true,
  fire: 'Burn',
  make: (rng, bleep) => new Round(rng, bleep),
  card: (pen, time) => {
    space(pen, time);
    for (let x = 0; x < WIDE; x++) {
      const y = 168 + Math.sin(x * 0.07) * 6 + Math.sin(x * 0.31) * 2;
      pen.box(x, y, 1, 40, '#8d8a80');
      pen.box(x, y, 1, 2, '#d5d0be');
    }
    const [x, y] = [66 + Math.sin(time * 0.9) * 32, 112 + Math.sin(time * 1.7) * 9];
    pen.box(x + 12, y + 27, 5, 9 + (Math.floor(time * 20) % 2) * 5, '#ffcf6b');
    pen.sprite(SHIP, x, y, { size: 3 });
    pen.sprite(PARCEL, x + 7, y - 13, { size: 3 });
    pen.shout('MOON', 80, 34, '#e9e2cf', { size: 6 });
    pen.shout('POST', 80, 70, '#d8553f', { size: 6 });
  },
};
