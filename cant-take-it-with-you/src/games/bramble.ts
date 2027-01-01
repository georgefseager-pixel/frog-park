/** Bramble: a ball, a bat, and a hedge that wants cutting back. */
import { Go, type Cartridge, type Pads, type Pen } from './kit';

const [WIDE, TALL, BAT, LINE] = [200, 150, 34, 136];
const [COLS, W, H, TOP] = [10, 20, 9, 22];
type Kind = 'leaf' | 'thorn' | 'berry';
type Tuft = { readonly col: number; readonly row: number; readonly kind: Kind; hits: number };
type Ball = { x: number; y: number; vx: number; vy: number };

/** What each hedge looks like. # is leaves, t takes two goes, o is a berry. */
const HEDGES = [
  ['..######..', '.##o##o##.', '##########', '##o####o##'],
  ['tt##tt##tt', '##o####o##', '##########', '.#..##..#.', '.#..oo..#.'],
  ['#.#.#.#.#.', '.#o#.#o#.#', 't.t.t.t.t.', '.#.#.#.#.#', '#o#.#.#.o#'],
  ['tttttttttt', 't##o##o##t', 't#t####t#t', '##########', 'oo......oo'],
  ['....tt....', '...tott...', '..t####t..', '.t##oo##t.', 't########t', '##.#..#.##'],
];

class Hedge extends Go {
  #bat = WIDE / 2;
  #balls: Ball[] = [];
  #resting = true;
  #left = 3;
  #level = 0;
  #tufts: Tuft[] = [];
  #leaves: { x: number; y: number; vx: number; vy: number; left: number; colour: string }[] = [];
  #berries: { x: number; y: number }[] = [];
  /** Seconds of having a longer bat. */
  #long = 0;
  #speed = 92;
  #run = 0;

  constructor(...given: ConstructorParameters<typeof Go>) {
    super(...given);
    this.#grow();
  }

  #grow(): void {
    this.#tufts = HEDGES[this.#level % HEDGES.length]!.flatMap((line, row) =>
      [...line].flatMap((mark, col) => (mark === '.' ? [] : [{ col, row, kind: mark === 't' ? ('thorn' as const) : mark === 'o' ? ('berry' as const) : ('leaf' as const), hits: mark === 't' ? 2 : 1 }])),
    );
    this.#speed = 92 + this.#level * 9;
    this.#again();
  }

  #again(): void {
    this.#balls = [{ x: this.#bat, y: LINE - 3, vx: 0, vy: 0 }];
    this.#resting = true;
    this.#run = 0;
  }

  get #wide(): number {
    return this.#long > 0 ? BAT * 1.6 : BAT;
  }

  step(dt: number, { left, right, pressed }: Pads): void {
    this.time += dt;
    this.#long -= dt;
    const half = this.#wide / 2;
    this.#bat = Math.min(Math.max(this.#bat + (Number(right) - Number(left)) * 168 * dt, half + 3), WIDE - half - 3);
    for (const leaf of this.#leaves) Object.assign(leaf, { x: leaf.x + leaf.vx * dt, y: leaf.y + leaf.vy * dt, vy: leaf.vy + 90 * dt, left: leaf.left - dt });
    this.#leaves = this.#leaves.filter((leaf) => leaf.left > 0);
    for (const berry of this.#berries) berry.y += 46 * dt;
    this.#berries = this.#berries.filter(({ x, y }) => {
      if (y > LINE - 4 && y < LINE + 6 && Math.abs(x - this.#bat) < half + 4) {
        this.score += 20;
        this.#long = 9;
        this.bleep('better');
        // And another ball, if there's only the one.
        if (this.#balls.length < 2 && !this.#resting) this.#balls.push({ x: this.#bat, y: LINE - 4, ...this.#off(this.between(-0.7, 0.7)) });
        return false;
      }
      return y < TALL + 5;
    });
    if (this.#resting) {
      const [ball] = this.#balls as [Ball];
      ball.x = this.#bat;
      if (!pressed) return;
      Object.assign(ball, this.#off(this.between(-0.35, 0.35)));
      this.#resting = false;
      this.bleep('jump');
      return;
    }
    for (const ball of this.#balls) for (let i = 0; i < 2; i++) this.#fly(ball, dt / 2);
    this.#balls = this.#balls.filter(({ y }) => y < TALL + 6);
    if (!this.#tufts.length) {
      this.#level++;
      this.score += 100;
      this.bleep('better', 1.5);
      this.#grow();
    } else if (!this.#balls.length) {
      this.bleep('bad');
      if (--this.#left === 0) this.end();
      else this.#again();
    }
  }

  /** Away from the bat, leaning this far over. */
  #off(lean: number): { vx: number; vy: number } {
    return { vx: Math.sin(lean) * this.#speed, vy: -Math.cos(lean) * this.#speed };
  }

  #fly(ball: Ball, dt: number): void {
    const was = { x: ball.x, y: ball.y };
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < 5 || ball.x > WIDE - 5) {
      ball.vx = Math.abs(ball.vx) * (ball.x < 5 ? 1 : -1);
      ball.x = Math.min(Math.max(ball.x, 5), WIDE - 5);
      this.bleep('tick');
    }
    if (ball.y < 17) {
      [ball.y, ball.vy] = [17, Math.abs(ball.vy)];
      this.bleep('tick');
    }
    if (ball.vy > 0 && ball.y > LINE - 3 && was.y <= LINE + 2 && Math.abs(ball.x - this.#bat) < this.#wide / 2 + 3) {
      Object.assign(ball, this.#off(((ball.x - this.#bat) / (this.#wide / 2 + 3)) * 1.05));
      ball.y = LINE - 3;
      this.#run = 0;
      this.#speed = Math.min(this.#speed + 1.2, 165);
      this.bleep('tick', 0.8);
    }
    const hit = this.#tufts.find(({ col, row }) => ball.x > col * W - 2 && ball.x < (col + 1) * W + 2 && ball.y > TOP + row * H - 2 && ball.y < TOP + (row + 1) * H + 2);
    if (!hit) return;
    // Off whichever side it came in by.
    const beside = was.x <= hit.col * W - 2 || was.x >= (hit.col + 1) * W + 2;
    if (beside) ball.vx *= -1;
    else ball.vy *= -1;
    Object.assign(ball, was);
    const [x, y] = [(hit.col + 0.5) * W, TOP + (hit.row + 0.5) * H];
    for (let i = 0; i < 6; i++) this.#leaves.push({ x: x + this.between(-8, 8), y, vx: this.between(-34, 34), vy: this.between(-36, 10), left: this.between(0.3, 0.9), colour: hit.kind === 'thorn' ? '#7c5a3c' : i % 2 ? '#4f8a45' : '#79ab52' });
    if (--hit.hits > 0) {
      this.bleep('tick', 0.6);
      return;
    }
    this.#tufts = this.#tufts.filter((tuft) => tuft !== hit);
    if (hit.kind === 'berry') this.#berries.push({ x, y });
    this.score += 5 + this.#run++;
    this.bleep('good', 1 + Math.min(this.#run, 12) / 14);
  }

  /** For anyone playing without looking: where the lowest ball coming down will be, and where the bat is. */
  get garden() {
    const [low] = [...this.#balls].filter(({ vy }) => vy > 0).sort((a, b) => b.y - a.y);
    return { bat: this.#bat, ball: low ?? null, resting: this.#resting, level: this.#level };
  }

  draw(pen: Pen): void {
    lawn(pen);
    for (const { col, row, kind, hits } of this.#tufts) tuft(pen, col * W, TOP + row * H, kind, hits);
    for (const { x, y } of this.#berries) berry(pen, x, y);
    for (const { x, y, colour } of this.#leaves) pen.box(x, y, 2, 2, colour);
    const wide = this.#wide;
    pen.box(this.#bat - wide / 2, LINE, wide, 5, this.#long > 0 && this.#long < 2 && Math.floor(this.time * 8) % 2 ? '#e7c98a' : '#b9793f');
    pen.box(this.#bat - wide / 2, LINE, wide, 1, '#e7c98a');
    for (const { x, y } of this.#balls) {
      pen.disc(x + 1, y + 1, 3, '#2d4a2b');
      pen.disc(x, y, 3, '#f5ecd2');
    }
    pen.box(0, 0, WIDE, 14, '#22331f');
    pen.text(String(this.score), 6, 5, '#f5ecd2');
    for (let i = 0; i < this.#left; i++) pen.disc(WIDE - 8 - i * 9, 7, 3, '#f5ecd2');
  }
}

const berry = (pen: Pen, x: number, y: number) => {
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, 2], [0, -1]] as const) pen.disc(x + dx, y + dy, 2, '#5b2348');
  pen.box(x - 1, y - 2, 1, 1, '#d48ab4');
  pen.box(x, y - 5, 1, 2, '#4f8a45');
};

function tuft(pen: Pen, x: number, y: number, kind: Kind, hits: number): void {
  const [dark, mid, pale] = kind === 'thorn' ? (hits > 1 ? ['#3f3022', '#6b4c33', '#94704c'] : ['#3f3022', '#57412e', '#6b4c33']) : ['#22431f', '#3c7236', '#5f9a48'];
  pen.box(x, y, W - 1, H - 1, dark!);
  for (let i = 0; i < 9; i++) pen.box(x + ((i * 7 + x) % (W - 4)), y + ((i * 5 + y) % (H - 3)), 3, 2, i % 3 ? mid! : pale!);
  if (kind === 'thorn') for (let i = 0; i < 3; i++) pen.box(x + 4 + i * 5, y + (i % 2 ? 1 : 5), 1, 2, '#d8cba8');
  if (kind === 'berry') berry(pen, x + W / 2, y + H / 2 + 1);
}

function lawn(pen: Pen): void {
  for (let i = 0; i < 10; i++) pen.box(i * 20, 14, 20, TALL, i % 2 ? '#6f9a55' : '#7aa55d');
}

export const BRAMBLE: Cartridge = {
  title: 'Bramble',
  genre: 'Action',
  wide: WIDE,
  tall: TALL,
  steer: true,
  fire: 'Serve',
  make: (rng, bleep) => new Hedge(rng, bleep),
  card: (pen, time) => {
    lawn(pen);
    pen.box(0, 0, WIDE, 14, '#7aa55d');
    for (let col = 0; col < COLS; col++) for (const row of [0, 1, 9, 10]) tuft(pen, col * W, 6 + row * 13, (col * 3 + row) % 7 === 0 ? 'berry' : 'leaf', 1);
    pen.shout('BRAMBLE', 100, 62, '#f5ecd2', { size: 6 });
    pen.disc(100 + Math.sin(time * 1.3) * 84, 108 - Math.abs(Math.sin(time * 2.6)) * 62, 4, '#f5ecd2');
  },
};
