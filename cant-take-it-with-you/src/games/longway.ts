/** Long Way Home: forty miles of B-road, other people's tail lights, and not enough evening. */
import { Go, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, HORIZON] = [200, 150, 62];
/** Metres of road to a bend, and how far you can see. */
const [STRETCH, SEES] = [90, 170];
type Car = { z: number; x: number; speed: number; hue: string };
type Post = { readonly z: number; readonly side: -1 | 1; readonly kind: 'tree' | 'post' | 'house' | 'sign' };

/** How sharp each bend is, from a number, so that the road's always the same road. */
const bend = (n: number) => (n < 2 ? 0 : Math.sin(n * 12.9898) * Math.sin(n * 4.1) * 1.25);
const rise = (n: number) => (n < 2 ? 0 : Math.sin(n * 3.7) * Math.cos(n * 7.3));
const along = (of: (n: number) => number, z: number) => {
  const n = z / STRETCH;
  const t = n - Math.floor(n);
  const s = t * t * (3 - 2 * t);
  return of(Math.floor(n)) * (1 - s) + of(Math.floor(n) + 1) * s;
};

class Drive extends Go {
  #z = 0;
  #x = 0.5;
  #speed = 12;
  #cars: Car[] = [];
  #next = 90;
  #clock = 32;
  #village = 1;
  #spin = 0;
  #told = 0;
  #passed = 0;

  /** Metres to the next village. */
  static readonly EVERY = 720;

  step(dt: number, { left, right, fire }: Pads): void {
    this.time += dt;
    const grass = Math.abs(this.#x) > 1.05;
    const top = grass ? 14 : 43;
    const pull = this.#spin > 0 ? -16 : fire ? -30 : this.#speed > top ? -26 : 9 * (1 - this.#speed / (top + 8)) + 1.5;
    this.#speed = Math.max(this.#speed + pull * dt, 3);
    this.#spin -= dt;
    const steer = Number(right) - Number(left);
    const grip = Math.min(this.#speed / 20, 1);
    this.#x += (steer * 1.55 * grip - along(bend, this.#z + 14) * (this.#speed / 43) ** 2 * 1.35) * dt;
    this.#x = Math.min(Math.max(this.#x, -1.8), 1.8);
    this.#z += this.#speed * dt;
    this.#clock -= dt;
    this.#passed = Math.max(this.#passed, this.#z);
    this.score = Math.floor(this.#passed / 10);
    while (this.#next < this.#z + SEES + 40) {
      const coming = this.rng() < 0.34;
      this.#cars.push({ z: this.#next, x: coming ? -0.5 : this.rng() < 0.8 ? 0.5 : -0.5, speed: coming ? -11 : this.between(13, 22), hue: ['#b9473c', '#4a6b8c', '#d3c08b', '#5b7a55', '#8a8794'][Math.floor(this.rng() * 5)]! });
      this.#next += this.between(38, 95) * Math.max(1 - this.#z / 16000, 0.62);
    }
    for (const car of this.#cars) {
      const was = car.z - this.#z;
      car.z += car.speed * dt;
      const away = car.z - this.#z;
      if (away < 4.5 && away > -1.5 && Math.abs(car.x - this.#x) < 0.42 && this.#spin <= 0) {
        this.#spin = 0.9;
        this.#speed *= 0.3;
        this.#clock -= 2;
        car.z += 12;
        this.bleep('bad');
      } else if (was > 0 && away <= 0) this.bleep('tick', 1.3);
    }
    this.#cars = this.#cars.filter((car) => car.z > this.#z - 10);
    if (this.#z > this.#village * Drive.EVERY) {
      this.#village++;
      // Less of the evening to go round, every time.
      this.#clock += Math.max(23 - this.#village * 0.45, 17.5);
      this.#told = 2;
      this.bleep('better');
    }
    this.#told -= dt;
    if (this.#clock <= 5 && Math.floor(this.#clock) !== Math.floor(this.#clock + dt)) this.bleep('tick', 0.7);
    if (this.#clock <= 0) this.end();
  }

  /** For anyone driving without looking. */
  get road() {
    const ahead = this.#cars.filter(({ z }) => z > this.#z).sort((a, b) => a.z - b.z)[0] ?? null;
    return { x: this.#x, speed: this.#speed, bend: along(bend, this.#z + 14), ahead: ahead && { x: ahead.x, away: ahead.z - this.#z, closing: this.#speed - ahead.speed } };
  }

  draw(pen: Pen): void {
    const dusk = Math.min(Math.max(this.#z / 9000, 0), 1);
    evening(pen, dusk, along(bend, this.#z + 60) * 20 + this.#z * 0.004);
    country(pen, this.#z, this.#x, dusk, [
      ...this.#cars.map((car) => ({ z: car.z, draw: (x: number, y: number, size: number) => car_(pen, x + car.x * size * 2.6, y, size, car.hue, car.speed < 0) })),
    ]);
    const shake = this.#spin > 0 ? Math.sin(this.time * 60) * 2 : Math.abs(this.#x) > 1.05 ? Math.sin(this.time * 47) : 0;
    bonnet(pen, shake, Math.floor(this.#speed * 1.7));
    pen.shout(String(Math.max(Math.ceil(this.#clock), 0)), 100, 6, this.#clock < 6 ? '#ff8a5c' : '#fff3cf', { size: 3 });
    pen.shout(String(this.score), 6, 6, '#fff3cf', { at: 0 });
    if (this.#told > 0) pen.shout('MORE TIME', 100, 32, '#fff3cf', { size: 2 });
  }
}

function evening(pen: Pen, dusk: number, pan: number): void {
  const day = ['#5f87a6', '#8aa8ac', '#d9c08c', '#eeb06a'];
  const night = ['#151a33', '#232a4a', '#4a3a55', '#8a5150'];
  day.forEach((colour, i) => {
    pen.box(0, i * 16, WIDE, 17, colour);
    pen.ctx.globalAlpha = dusk;
    pen.box(0, i * 16, WIDE, 17, night[i]!);
    pen.ctx.globalAlpha = 1;
  });
  pen.disc(150 - pan, 50 + dusk * 24, 9, '#fbe3a6');
  for (let x = 0; x < WIDE; x += 2) pen.box(x, HORIZON - 7 - Math.sin((x + pan) * 0.045) * 4 - Math.sin((x + pan) * 0.11) * 2, 2, 16, dusk > 0.5 ? '#2c3340' : '#6d7f78');
}

/** The road, from far off to right under your wheels, and everything on it and beside it. */
function country(pen: Pen, z: number, x: number, dusk: number, things: readonly { readonly z: number; readonly draw: (x: number, y: number, size: number) => void }[]): void {
  const dark = (colour: string) => colour;
  const rows: { y: number; middle: number; size: number; z: number }[] = [];
  // Out along the road, adding up how it turns and rises.
  let [off, turning, high, lowest] = [0, 0, 0, TALL];
  const level = along(rise, z);
  for (let away = 2; away < SEES; away += away < 30 ? 1 : 3) {
    const size = 84 / away;
    const step = away < 30 ? 1 : 3;
    turning += along(bend, z + away) * 0.0042 * step;
    off += turning * step;
    high = (along(rise, z + away) - level) * 2.4;
    const y = HORIZON + ((1.5 - high) * 84) / away;
    rows.push({ y, middle: WIDE / 2 + off * size - x * size * 2.6, size, z: z + away });
  }
  const grass = dusk > 0.5 ? ['#2f4232', '#364a37'] : ['#5f7f48', '#69894f'];
  for (let i = 0; i < rows.length - 1; i++) {
    const [near, far] = [rows[i]!, rows[i + 1]!];
    const [top, bottom] = [Math.round(far.y), Math.min(Math.round(near.y), lowest)];
    if (top >= bottom) continue;
    const band = Math.floor(near.z / 7) % 2;
    for (let y = top; y < bottom; y++) {
      const t = near.y === far.y ? 0 : (y - far.y) / (near.y - far.y);
      const [middle, size] = [far.middle + (near.middle - far.middle) * t, far.size + (near.size - far.size) * t];
      pen.box(0, y, WIDE, 1, grass[band]!);
      const half = size * 2.9;
      pen.box(middle - half * 1.1, y, half * 2.2, 1, dark(band ? '#a9a18a' : '#8f8871'));
      pen.box(middle - half, y, half * 2, 1, dark(dusk > 0.5 ? '#33343d' : '#5a5a5f'));
      if (band) pen.box(middle - size * 0.07, y, Math.max(size * 0.14, 1), 1, '#e3dcc0');
    }
    lowest = Math.min(lowest, top);
  }
  const posts: Post[] = [];
  for (let n = Math.ceil(z / 11); n * 11 < z + SEES; n++) {
    const pick = Math.abs(Math.sin(n * 78.233) * 43758.5453) % 1;
    posts.push({ z: n * 11, side: n % 2 ? 1 : -1, kind: Math.round(n * 11) % Drive.EVERY < 11 ? 'sign' : pick < 0.5 ? 'tree' : pick < 0.58 ? 'house' : 'post' });
  }
  const at = (far: number) => rows.find((row) => row.z >= far) ?? null;
  const all = [
    ...posts.map(({ z: far, side, kind }) => ({ z: far, draw: (mx: number, y: number, size: number) => roadside(pen, mx + side * size * (kind === 'post' ? 3.6 : 4.9), y, size, kind, side) })),
    ...things,
  ].sort((a, b) => b.z - a.z);
  for (const thing of all) {
    const away = thing.z - z;
    const row = at(thing.z);
    if (away < 2.2 || away > SEES - 6 || !row) continue;
    thing.draw(row.middle, row.y, row.size);
  }
}

function roadside(pen: Pen, x: number, y: number, size: number, kind: Post['kind'], side: number): void {
  if (kind === 'post') {
    pen.box(x, y - size * 0.9, Math.max(size * 0.12, 1), size * 0.9, '#efe8d2');
    pen.box(x, y - size * 0.9, Math.max(size * 0.12, 1), Math.max(size * 0.2, 1), '#b9473c');
  } else if (kind === 'tree') {
    pen.box(x - size * 0.1, y - size * 1.4, Math.max(size * 0.2, 1), size * 1.4, '#3f3022');
    pen.disc(x, y - size * 2.1, size * 1.05, '#33502f');
    pen.disc(x - size * 0.3, y - size * 2.4, size * 0.6, '#46683a');
  } else if (kind === 'sign') {
    for (const off of [-0.6, 0.6]) pen.box(x + off * size, y - size * 1.5, Math.max(size * 0.1, 1), size * 1.5, '#8a8794');
    pen.box(x - size * 0.9, y - size * 2.3, size * 1.8, size * 0.9, '#efe8d2');
    pen.box(x - size * 0.7, y - size * 2, size * 1.2, Math.max(size * 0.14, 1), '#2d2a2a');
  } else {
    const far = x + side * size * 1.4;
    pen.box(far - size * 1.5, y - size * 2, size * 3, size * 2, '#a5644a');
    pen.box(far - size * 1.7, y - size * 2.7, size * 3.4, size * 0.8, '#4b3a3a');
    for (const off of [-0.9, 0.4]) pen.box(far + off * size, y - size * 1.5, size * 0.5, size * 0.6, '#ffdc8a');
  }
}

function car_(pen: Pen, x: number, y: number, size: number, hue: string, coming: boolean): void {
  const wide = size * 1.75;
  pen.box(x - wide / 2, y - size * 0.25, wide, size * 0.25, '#17161c');
  pen.box(x - wide / 2, y - size * 0.85, wide, size * 0.6, hue);
  pen.box(x - wide * 0.38, y - size * 1.35, wide * 0.76, size * 0.55, hue);
  pen.box(x - wide * 0.32, y - size * 1.27, wide * 0.64, size * 0.4, '#27303c');
  const lamp = Math.max(size * 0.24, 1);
  for (const side of [-1, 1]) pen.box(x + side * wide * 0.38 - lamp / 2, y - size * 0.72, lamp, Math.max(size * 0.2, 1), coming ? '#fff3cf' : '#ff5a3c');
}

/** Your own, from behind the wheel. */
function bonnet(pen: Pen, shake: number, mph: number): void {
  const y = TALL - 13 + shake;
  pen.box(18, y, WIDE - 36, 20, '#6b2f2a');
  pen.box(26, y - 3, WIDE - 52, 4, '#8a4038');
  pen.box(26, y - 3, WIDE - 52, 1, '#c27a68');
  pen.shout(`${mph}`, 192, TALL - 9, '#fff3cf', { at: 1 });
}

export const LONG_WAY_HOME: Cartridge = {
  title: 'Long Way Home',
  genre: 'Driving',
  wide: WIDE,
  tall: TALL,
  steer: true,
  fire: 'Brake',
  make: (rng, bleep) => new Drive(rng, bleep),
  card: (pen, time) => {
    evening(pen, 0.35, time * 2);
    country(pen, 300 + time * 24, 0.5, 0.35, [{ z: 300 + time * 24 + 16 + Math.sin(time * 0.5) * 6, draw: (x, y, size) => car_(pen, x + size * 1.3, y, size, '#4a6b8c', false) }]);
    pen.shout('LONG WAY', 100, 16, '#fff3cf', { size: 4 });
    pen.shout('HOME', 100, 40, '#ffcf8a', { size: 5 });
  },
};
