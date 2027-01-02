/** Two pinball tables. Left and right are the flippers, and the button pulls the spring back: let go to launch. */
import { Go, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, R] = [128, 256, 3.5];
const TOP = 17;
type Line = { readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly lively: number; /** What it does when it's hit. */ readonly sling?: number };
type Ball = { x: number; y: number; vx: number; vy: number; /** In the lane on the right, going up. */ lane: boolean; slow: number; held: number };
type Round = { readonly x: number; readonly y: number; readonly r: number };
type Sheet = { readonly back: string; readonly dark: string; readonly wall: string; readonly bright: string; readonly glow: string; readonly warm: string; readonly cold: string };

type Table = {
  readonly title: string;
  readonly bumpers: readonly Round[];
  /** Knocked flat one at a time. Each is upright, and worth hitting from the side `out` points. */
  readonly targets: readonly { readonly x: number; readonly y: number; readonly letter: string; readonly out: 1 | -1 }[];
  /** Where a ball drops in, is thought about, and comes out again. */
  readonly hole: Round;
  readonly lanes: readonly number[];
  readonly extra: readonly Line[];
  readonly says: { readonly lit: string; readonly hole: string; readonly all: string };
  readonly colours: Sheet;
  readonly back: (pen: Pen, time: number, lit: number) => void;
  readonly bumper: (pen: Pen, at: Round, hit: number, time: number) => void;
};

const line = (ax: number, ay: number, bx: number, by: number, lively = 0.42, sling?: number): Line => ({ a: [ax, ay], b: [bx, by], lively, ...(sling === undefined ? {} : { sling }) });
/** Lower down, both tables are the same: somewhere to lose a ball down each side, and a flipper either side of the middle. */
const MIDDLE = 58.5;
const over = (x: number) => MIDDLE * 2 - x;
const both = (ax: number, ay: number, bx: number, by: number, lively?: number, sling?: number): Line[] => [line(ax, ay, bx, by, lively, sling), line(over(ax), ay, over(bx), by, lively, sling === undefined ? undefined : sling + 1)];
const ARCH = Array.from({ length: 21 }, (_, i) => [64 - Math.cos((i / 20) * Math.PI) * 60, 78 - Math.sin((i / 20) * Math.PI) * 60] as const);
const WALLS: readonly Line[] = [
  line(4, 78, 4, 270),
  line(124, 78, 124, 270),
  line(113, 78, 113, 270),
  ...ARCH.slice(1).map(([x, y], i) => line(ARCH[i]![0], ARCH[i]![1], x, y, 0.25)),
  ...both(14, 182, 14, 205), ...both(14, 205, 36, 222, 0.2),
  ...both(25, 180, 25, 200), ...both(25, 200, 37, 209, 0.3), ...both(25, 180, 37, 209, 0.6, 0),
];
/** Lets a ball out of the lane, and not back in. */
const GATE = line(113, 79, 124, 66, 0.4);

const FLIP = { x: 37, y: 223.5, long: 18, rest: 0.47, up: -0.5, quick: 17, thick: 2.4 };
const PULL = 190;
const FASTEST = 430;
const STEPS = 8;
const BALLS = 3;

type Flipper = { readonly side: 1 | -1; readonly x: number; readonly y: number; turn: number; speed: number };

class Play extends Go {
  #balls: Ball[] = [];
  #left = BALLS;
  #spring = 0;
  #flippers: Flipper[] = ([1, -1] as const).map((side) => ({ side, x: side > 0 ? FLIP.x : over(FLIP.x), y: FLIP.y, turn: FLIP.rest, speed: 0 }));
  #hits: number[];
  #down: number[];
  #lanes: boolean[];
  #slings = [0, 0];
  /** How much everything's worth, and how long it's worth more for. */
  #times = 1;
  #lit = 0;
  /** Seconds in which a lost ball's given back. */
  #safe = 0;
  #word = '';
  #worded = 0;
  #shake = 0;
  #wait = 0;
  #bonus = 0;

  constructor(
    rng: ConstructorParameters<typeof Go>[0],
    bleep: ConstructorParameters<typeof Go>[1],
    readonly table: Table,
  ) {
    super(rng, bleep);
    this.#hits = table.bumpers.map(() => 0);
    this.#down = table.targets.map(() => 0);
    this.#lanes = table.lanes.map(() => false);
    this.#serve();
  }

  #serve(): void {
    this.#balls.push({ x: 118.5, y: 236, vx: 0, vy: 0, lane: true, slow: 0, held: 0 });
  }

  #say(words: string): void {
    this.#word = words;
    this.#worded = 1.6;
  }

  #worth(points: number): void {
    this.score += points * this.#times * (this.#lit > 0 ? 2 : 1);
  }

  /** For anyone who wants to play it without looking. */
  get balls(): readonly Readonly<Ball>[] {
    return this.#balls;
  }

  step(dt: number, { left, right, fire, goLeft, goRight }: Pads): void {
    this.time += dt;
    this.#lit -= dt;
    this.#safe -= dt;
    this.#worded -= dt;
    this.#shake = Math.max(this.#shake - dt * 3, 0);
    this.#hits = this.#hits.map((hit) => Math.max(hit - dt * 5, 0));
    this.#slings = this.#slings.map((hit) => Math.max(hit - dt * 6, 0));
    if (goLeft || goRight) this.bleep('tick', 0.7);
    if (this.#wait > 0 && (this.#wait -= dt) <= 0) this.#serve();
    const ready = this.#balls.find((ball) => ball.lane && ball.y > 232 && Math.abs(ball.vy) < 12);
    if (ready && fire) this.#spring = Math.min(this.#spring + dt * 1.15, 1);
    else if (this.#spring > 0) {
      if (ready) {
        ready.vy = -(150 + this.#spring * 235 + this.rng() * 12);
        this.#safe = Math.max(this.#safe, 9);
        this.bleep('jump', 0.7 + this.#spring * 0.5);
      }
      this.#spring = 0;
    }
    for (let i = 0; i < STEPS; i++) {
      for (const flipper of this.#flippers) {
        const want = (flipper.side > 0 ? left : right) ? FLIP.up : FLIP.rest;
        const was = flipper.turn;
        flipper.turn += Math.min(Math.max(want - was, (-FLIP.quick * dt) / STEPS), (FLIP.quick * 0.6 * dt) / STEPS);
        flipper.speed = ((flipper.turn - was) * STEPS) / dt;
      }
      for (const ball of this.#balls) this.#move(ball, dt / STEPS);
      for (let a = 0; a < this.#balls.length; a++) for (let b = a + 1; b < this.#balls.length; b++) this.#knock(this.#balls[a]!, this.#balls[b]!);
    }
    for (const ball of this.#balls) {
      // Nothing stays put for ever.
      ball.slow = !ball.lane && !ball.held && Math.hypot(ball.vx, ball.vy) < 7 && ball.y < 205 ? ball.slow + dt : 0;
      if (ball.slow < 1.5) continue;
      ball.slow = 0;
      ball.vx += this.between(-60, 60);
      ball.vy -= 70;
      this.#shake = 1;
      this.bleep('bad', 1.5);
    }
    const were = this.#balls.length;
    this.#balls = this.#balls.filter(({ y }) => y < TALL + 8);
    if (this.#balls.length || !were) return;
    if (this.#safe > 0) {
      this.#say('Have it back');
      this.#safe = 0;
      this.#wait = 0.7;
      return;
    }
    this.#left--;
    this.score += this.#bonus * 50 * this.#times;
    if (this.#bonus) this.#say(`Bonus ${this.#bonus * 50 * this.#times}`);
    this.#bonus = 0;
    this.#times = 1;
    this.#lit = 0;
    this.#lanes.fill(false);
    if (this.#left === 0) return this.end();
    this.bleep('bad');
    this.#wait = 1.3;
  }

  #move(ball: Ball, dt: number): void {
    const { bumpers, targets, hole, lanes, extra } = this.table;
    if (ball.held > 0) {
      if ((ball.held -= dt) > 0) return;
      ball.held = 0;
      // Out towards the flippers, and never quite the same way twice.
      ball.vx = (MIDDLE - hole.x) * 1.1 + this.between(-26, 26);
      ball.vy = 120;
      ball.y = hole.y + hole.r + R + 1;
      this.bleep('thrust', 1.4);
    }
    ball.vy += PULL * dt;
    const fast = Math.hypot(ball.vx, ball.vy);
    if (fast > FASTEST) [ball.vx, ball.vy] = [(ball.vx * FASTEST) / fast, (ball.vy * FASTEST) / fast];
    const was = ball.y;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.lane) {
      if (ball.y > 236) [ball.y, ball.vy] = [236, Math.abs(ball.vy) < 30 ? 0 : -ball.vy * 0.2];
      if (ball.x < 108) ball.lane = false;
    }
    for (const wall of WALLS) this.#bounce(ball, wall);
    for (const wall of extra) this.#bounce(ball, wall);
    if (!ball.lane) this.#bounce(ball, GATE);
    for (const { side, x, y, turn, speed } of this.#flippers) {
      const end: readonly [number, number] = [x + Math.cos(turn) * FLIP.long * side, y + Math.sin(turn) * FLIP.long];
      const hit = nearest([x, y], end, ball.x, ball.y);
      const deep = R + FLIP.thick - hit.away;
      if (deep <= 0) continue;
      ball.x += hit.nx * deep;
      ball.y += hit.ny * deep;
      // How fast the flipper's going, just there.
      const [fx, fy] = [-(hit.y - y) * speed * side, (hit.x - x) * speed * side];
      const into = (ball.vx - fx) * hit.nx + (ball.vy - fy) * hit.ny;
      if (into < 0) {
        ball.vx -= hit.nx * into * 1.32;
        ball.vy -= hit.ny * into * 1.32;
      }
    }
    bumpers.forEach(({ x, y, r }, i) => {
      const [dx, dy] = [ball.x - x, ball.y - y];
      const away = Math.hypot(dx, dy) || 0.01;
      if (away > r + R) return;
      const [nx, ny] = [dx / away, dy / away];
      [ball.x, ball.y] = [x + nx * (r + R), y + ny * (r + R)];
      const into = ball.vx * nx + ball.vy * ny;
      if (into > 0) return;
      const out = Math.max(-into * 0.8, 155) - into;
      ball.vx += nx * out + this.between(-8, 8);
      ball.vy += ny * out;
      this.#hits[i] = 1;
      this.#bonus = Math.min(this.#bonus + 1, 60);
      this.#worth(100);
      this.bleep('good', 0.9 + i * 0.12);
    });
    targets.forEach(({ x, y, out }, i) => {
      if (this.#down[i] || Math.abs(ball.y - y) > 6.5 || Math.abs(ball.x - x) > R + 2 || (ball.x - x) * out < -2) return;
      ball.x = x + out * (R + 2);
      ball.vx = out * Math.max(Math.abs(ball.vx) * 0.5, 34);
      this.#down[i] = 1;
      this.#worth(500);
      this.bleep('good', 1.3);
      if (!this.#down.every(Boolean)) return;
      this.#down.fill(0);
      this.#lit = 22;
      this.#worth(2000);
      this.#say(this.table.says.lit);
      this.bleep('better');
      // And another to look after at the same time.
      if (this.#balls.length < 3) {
        this.#balls.push({ x: 118.5, y: 120, vx: 0, vy: -this.between(215, 250), lane: true, slow: 0, held: 0 });
        this.#safe = Math.max(this.#safe, 8);
      }
    });
    if (!ball.lane && Math.hypot(ball.x - hole.x, ball.y - hole.y) < hole.r && Math.hypot(ball.vx, ball.vy) < 330) {
      Object.assign(ball, { x: hole.x, y: hole.y, vx: 0, vy: 0, held: 0.9 });
      this.#worth(this.#lit > 0 ? 5000 : 1000);
      this.#say(this.#lit > 0 ? this.table.says.hole : 'Oh, hello');
      this.bleep(this.#lit > 0 ? 'better' : 'good', this.#lit > 0 ? 1.2 : 0.8);
      this.#shake = this.#lit > 0 ? 1 : 0;
    }
    const at = lanes.findIndex((x) => Math.abs(ball.x - x) < 7);
    if (at >= 0 && was <= 52 && ball.y > 52 && !ball.lane) {
      this.#worth(200);
      if (!this.#lanes[at]) {
        this.#lanes[at] = true;
        this.bleep('good', 1.5);
      }
      if (this.#lanes.every(Boolean)) {
        this.#lanes.fill(false);
        this.#times = Math.min(this.#times + 1, 6);
        this.#say(this.table.says.all.replace('#', String(this.#times)));
        this.bleep('better', 1.4);
      }
    }
  }

  #bounce(ball: Ball, { a, b, lively, sling }: Line): void {
    const hit = nearest(a, b, ball.x, ball.y);
    const deep = R - hit.away;
    if (deep <= 0) return;
    ball.x += hit.nx * deep;
    ball.y += hit.ny * deep;
    const into = ball.vx * hit.nx + ball.vy * hit.ny;
    if (into >= 0) return;
    const kicks = sling !== undefined && into < -18 && hit.along > 0.08 && hit.along < 0.92;
    const out = kicks ? Math.max(150, -into * lively) - into : -into * (1 + (into < -14 ? lively : 0));
    ball.vx += hit.nx * out;
    ball.vy += hit.ny * out;
    if (!kicks) return;
    this.#slings[sling] = 1;
    this.#worth(50);
    this.bleep('jump', 1.5);
  }

  #knock(a: Ball, b: Ball): void {
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const away = Math.hypot(dx, dy) || 0.01;
    if (away > R * 2 || a.held || b.held) return;
    const [nx, ny] = [dx / away, dy / away];
    const deep = (R * 2 - away) / 2;
    a.x -= nx * deep, a.y -= ny * deep, b.x += nx * deep, b.y += ny * deep;
    const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (into > 0) return;
    a.vx += nx * into * 0.9, a.vy += ny * into * 0.9, b.vx -= nx * into * 0.9, b.vy -= ny * into * 0.9;
  }

  draw(pen: Pen): void {
    const { table } = this;
    const { colours } = table;
    const lit = this.#lit > 0;
    const quick = Math.floor(this.time * 8) % 2;
    pen.ctx.save();
    if (this.#shake > 0) pen.ctx.translate(Math.round(Math.sin(this.time * 70) * 2 * this.#shake), 0);
    bed(pen, table, this.time, lit ? 1 : 0);
    // Lights to drop through at the top, and something to drop into.
    table.lanes.forEach((x, i) => pen.disc(x, 52, 2.6, this.#lanes[i] ? colours.glow : colours.dark));
    const { hole } = table;
    pen.disc(hole.x, hole.y, hole.r + 2, lit && quick ? colours.glow : colours.wall);
    pen.disc(hole.x, hole.y, hole.r, '#07060b');
    table.targets.forEach(({ x, y, letter, out }, i) => {
      if (!this.#down[i]) pen.box(x - 1, y - 5, 3, 10, colours.warm), pen.box(x + (out > 0 ? 1 : -1), y - 5, 1, 10, '#fff6dc');
      pen.text(letter, x + out * 7 + (out > 0 ? 0 : -2), y - 2, this.#down[i] || (lit && quick) ? colours.glow : colours.wall);
    });
    this.#slings.forEach((hit, i) => {
      const at = (x: number) => (i ? over(x) : x);
      for (let t = 0; t <= 1; t += 0.04) pen.box(at(25 + 12 * t) - (i ? 2 : 0) + (hit > 0 ? (i ? -2 : 2) : 0), 180 + 29 * t, 2, 2, hit > 0 ? '#fff6dc' : colours.warm);
    });
    table.bumpers.forEach((bumper, i) => table.bumper(pen, bumper, this.#hits[i]!, this.time));
    for (const { side, x, y, turn } of this.#flippers) {
      for (let t = 0; t <= 1; t += 0.06) pen.disc(x + Math.cos(turn) * FLIP.long * t * side, y + Math.sin(turn) * FLIP.long * t, FLIP.thick + 0.9 - t, colours.warm);
      pen.disc(x, y, 1.4, '#fff6dc');
    }
    // The spring, pulled back.
    const back = 241 + this.#spring * 10;
    pen.box(116, back, 6, 3, '#d8d4c6');
    for (let y = back + 4; y < TALL; y += 3) pen.box(117, y, 4, 1, '#8f8b80');
    for (const { x, y, held } of this.#balls) {
      if (held) continue;
      pen.disc(x + 1, y + 1.5, R, 'rgba(0,0,0,.45)');
      pen.disc(x, y, R, '#a9b0b6');
      pen.disc(x - 0.6, y - 0.8, R - 1.1, '#dfe4e6');
      pen.box(x - 2, y - 2, 1, 1, '#ffffff');
    }
    if (this.#safe > 0 && this.#safe < 9 && quick) pen.text('Again', MIDDLE, 246, colours.glow, { at: 0.5 });
    pen.ctx.restore();
    pen.box(0, 0, WIDE, TOP - 2, '#0b0a0e');
    pen.text(String(this.score), 4, 3, colours.glow, { size: 2 });
    for (let i = 0; i < this.#left; i++) pen.disc(122 - i * 7, 5, 2, '#dfe4e6');
    if (this.#times > 1) pen.text(`${this.#times} times`, 124, 9, colours.warm, { at: 1 });
    if (this.#worded > 0) pen.shout(this.#word, MIDDLE, 150, '#fff6dc');
  }
}

/** The nearest place on a line, how far off it is, and which way is straight away from it. */
function nearest([ax, ay]: readonly [number, number], [bx, by]: readonly [number, number], x: number, y: number) {
  const [dx, dy] = [bx - ax, by - ay];
  const along = Math.min(Math.max(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0), 1);
  const [px, py] = [ax + dx * along, ay + dy * along];
  const away = Math.hypot(x - px, y - py) || 0.001;
  return { x: px, y: py, away, along, nx: (x - px) / away, ny: (y - py) / away };
}

/** Everything that doesn't move. */
function bed(pen: Pen, { colours, back, extra, hole: _ }: Table, time: number, lit: number): void {
  pen.fill(colours.dark);
  back(pen, time, lit);
  // Outside the arch is only wood.
  for (let y = TOP - 2; y < 78; y++) {
    const half = Math.sqrt(Math.max(3600 - (78 - y) ** 2, 0));
    pen.box(0, y, 64 - half, 1, colours.dark);
    pen.box(64 + half, y, 64, 1, colours.dark);
    pen.box(62.5 - half, y, 2.5, 1, colours.wall);
    pen.box(63 + half, y, 2.5, 1, colours.wall);
  }
  pen.box(0, 78, 3, 180, colours.dark), pen.box(125, 78, 3, 180, colours.dark), pen.box(114, 82, 10, 180, colours.dark);
  pen.box(2, 78, 2, 180, colours.wall), pen.box(124, 78, 2, 180, colours.wall), pen.box(112, 78, 2, 180, colours.wall);
  for (const x of [13, over(13) - 1]) pen.box(x, 181, 2, 25, colours.wall);
  for (let t = 0; t <= 1; t += 0.05) for (const way of [0, 1]) pen.box((way ? over(14 + 22 * t) : 14 + 22 * t) - 1, 205 + 17 * t, 2, 2, colours.wall);
  for (let j = 0; j < 29; j++) {
    // Each of the two kickers, filled in.
    const from = j < 20 ? 25 : 25 + ((j - 20) / 9) * 12;
    const to = 25 + (j / 29) * 12;
    pen.box(from, 180 + j, to - from, 1, colours.wall);
    pen.box(over(to), 180 + j, to - from, 1, colours.wall);
  }
  for (const { a, b } of extra) pen.line(a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, colours.bright, 2);
  pen.line(113, 78, 123, 66, colours.bright);
}

const posts = (...xs: number[]) => xs.map((x) => line(x, 42, x, 58, 0.3));

const GULL: Table = {
  title: 'Gull Rock',
  bumpers: [{ x: 38, y: 92, r: 9 }, { x: 78, y: 92, r: 9 }, { x: 58, y: 120, r: 9 }],
  targets: [...'LAMP'].map((letter, i) => ({ x: 6, y: 124 + i * 13, letter, out: 1 as const })),
  hole: { x: 100, y: 128, r: 6 },
  lanes: [42, 64, 86],
  extra: [...posts(31, 53, 75, 97), line(113, 152, 104, 160), line(104, 160, 104, 168)],
  says: { lit: 'Lamp lit!', hole: 'Ship saved!', all: '# times all' },
  colours: { back: '#1f5068', dark: '#12303f', wall: '#7fa3a8', bright: '#c9dcd6', glow: '#ffe08a', warm: '#e07a3c', cold: '#4f9ab0' },
  back: (pen, time, lit) => {
    const sea = ['#d98a4a', '#e0a860', '#2c6a80', '#255c72', '#1f5068', '#1a4659', '#163b4c'];
    sea.forEach((colour, i) => pen.box(0, TOP + (i < 2 ? i * 34 : 68 + (i - 2) * 36), WIDE, 37, colour));
    for (let i = 0; i < 26; i++) pen.box(((i * 37 + Math.sin(time * 0.7 + i) * 3) % 104) + 5, 92 + ((i * 29) % 150), 7 + (i % 4) * 2, 1, '#3f8298');
    // The rock, with the light on it.
    for (let j = 0; j < 46; j++) pen.box(58 - 10 - j * 0.5, 140 + j, 20 + j, 1, j % 9 < 2 ? '#3f3438' : '#55464a');
    pen.box(54, 104, 9, 38, '#efe6d2'), pen.box(54, 112, 9, 7, '#b0352b'), pen.box(54, 126, 9, 7, '#b0352b'), pen.box(53, 96, 11, 8, lit ? '#fff1b8' : '#39444c'), pen.box(55, 92, 7, 4, '#b0352b');
    if (!lit) return;
    const turn = time * 2.2;
    pen.ctx.globalAlpha = 0.3;
    for (const way of [turn, turn + Math.PI]) for (let t = 6; t < 90; t += 3) pen.disc(58 + Math.cos(way) * t, 100 + Math.sin(way) * t * 0.5, 2 + t * 0.09, '#ffe08a');
    pen.ctx.globalAlpha = 1;
  },
  bumper: (pen, { x, y, r }, hit, time) => {
    pen.disc(x, y, r + hit * 2, hit > 0 ? '#fff6dc' : '#e07a3c');
    pen.disc(x, y, r - 2, '#f6f1e2');
    // A gull, from above, none too pleased.
    const flap = Math.round(Math.sin(time * 3 + x) + hit * 2);
    pen.box(x - 6, y - 1 - flap, 4, 2, '#9fabb0'), pen.box(x + 2, y - 1 - flap, 4, 2, '#9fabb0');
    pen.box(x - 2, y - 3, 4, 6, '#ffffff'), pen.box(x - 1, y + 2, 2, 3, '#f0962c'), pen.box(x - 2, y, 1, 1, '#1c2024'), pen.box(x + 1, y, 1, 1, '#1c2024');
  },
};

const SCHOOL: Table = {
  title: 'Night School',
  bumpers: [{ x: 58, y: 80, r: 8.5 }, { x: 34, y: 104, r: 8.5 }, { x: 82, y: 104, r: 8.5 }, { x: 58, y: 128, r: 7 }],
  targets: [...'BELL'].map((letter, i) => ({ x: 111, y: 120 + i * 13, letter, out: -1 as const })),
  hole: { x: 17, y: 134, r: 6 },
  lanes: [53, 75],
  extra: [...posts(42, 64, 86), line(4, 156, 13, 163), line(13, 163, 13, 170), line(4, 110, 12, 118)],
  says: { lit: 'Home time!', hole: 'Let off!', all: '# times table' },
  colours: { back: '#33224a', dark: '#1a1228', wall: '#8a78a8', bright: '#c8b8e0', glow: '#b8f078', warm: '#9a5ac0', cold: '#5a88c0' },
  back: (pen, time, lit) => {
    ['#241838', '#2b1d43', '#33224e', '#3b2859', '#432e63', '#3b2859', '#2b1d43'].forEach((colour, i) => pen.box(0, TOP + i * 36, WIDE, 37, colour));
    pen.disc(92, 62, 11, '#e8e0b0'), pen.disc(88, 59, 10, '#33224e');
    for (let i = 0; i < 20; i++) pen.box(8 + ((i * 47) % 100), 24 + ((i * 31) % 70), 1, 1, (i + Math.floor(time * 2)) % 7 ? '#8a78a8' : '#ffffff');
    // The school, with somebody in.
    pen.box(24, 138, 68, 46, '#150e22'), pen.box(50, 116, 16, 24, '#150e22');
    for (let j = 0; j < 16; j++) pen.box(58 - j / 2, 101 + j, j, 1, '#150e22');
    pen.disc(58, 124, 4, lit ? '#b8f078' : '#d8d0b8'), pen.line(58, 124, 58 + Math.sin(time) * 3, 124 - Math.cos(time) * 3, '#150e22');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) pen.box(29 + i * 10, 145 + j * 15, 5, 8, lit || (i * 5 + j * 3 + Math.floor(time * 0.4)) % 4 === 0 ? '#b8f078' : '#2b1d43');
  },
  bumper: (pen, { x, y, r }, hit, time) => {
    pen.disc(x, y, r + hit * 2, hit > 0 ? '#fff6dc' : '#9a5ac0');
    pen.disc(x, y, r - 2, '#241838');
    const bob = Math.round(Math.sin(time * 2.4 + x));
    pen.disc(x, y - 1 + bob, 4, '#e6ece4'), pen.box(x - 4, y - 1 + bob, 8, 4, '#e6ece4');
    for (const at of [-4, -1, 2]) pen.box(x + at, y + 3 + bob, 2, 1, '#e6ece4');
    pen.box(x - 2, y - 2 + bob, 1, hit > 0 ? 3 : 2, '#241838'), pen.box(x + 1, y - 2 + bob, 1, hit > 0 ? 3 : 2, '#241838');
    pen.box(x - 4, y - 5 + bob, 8, 1, '#0d0916'), pen.box(x - 2, y - 7 + bob, 4, 2, '#0d0916');
  },
};

const cartridge = (table: Table): Cartridge => ({
  title: table.title,
  genre: 'Pinball',
  wide: WIDE,
  tall: TALL,
  steer: true,
  apart: true,
  fire: 'Launch',
  make: (rng, bleep) => new Play(rng, bleep, table),
  card: (pen, time) => {
    bed(pen, table, time, Math.floor(time / 3) % 2);
    table.bumpers.forEach((bumper, i) => table.bumper(pen, bumper, Math.floor(time * 2) % table.bumpers.length === i ? 1 : 0, time));
    const [first, second = ''] = table.title.toUpperCase().split(' ');
    pen.wash('#07060f', 0.25);
    pen.shout(first!, MIDDLE, 78, '#fff6dc', { size: 5 });
    pen.shout(second, MIDDLE, 110, table.colours.glow, { size: second.length > 5 ? 4 : 5 });
  },
});
export const GULL_ROCK = cartridge(GULL);
export const NIGHT_SCHOOL = cartridge(SCHOOL);
