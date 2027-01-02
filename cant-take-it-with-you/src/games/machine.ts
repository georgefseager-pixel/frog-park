/** A machine with a game in it: the title, a go at it, how you did, and another go. */
import { makeRng } from '../rng';
import { ATTIC } from './attic';
import { BRAMBLE } from './bramble';
import { EEL } from './eel';
import { NO_PADS, Pen, type Bleeps, type Cartridge, type Go, type Pads } from './kit';
import { LAMPLIGHTER } from './lamplighter';
import { LONG_WAY_HOME } from './longway';
import { MOON_POST } from './moonpost';
import { GULL_ROCK, NIGHT_SCHOOL } from './pinball';
import { STEEPLE } from './steeple';
import { TIDELINE } from './tideline';

/** By the names the catalogue uses. */
export const GAMES: Readonly<Record<string, Cartridge>> = { lamplighter: LAMPLIGHTER, moonpost: MOON_POST, eel: EEL, steeple: STEEPLE, bramble: BRAMBLE, longway: LONG_WAY_HOME, tideline: TIDELINE, attic: ATTIC, gullrock: GULL_ROCK, nightschool: NIGHT_SCHOOL };

const TICK = 1 / 60;
/** How long you have to look at how you did before a button starts another. */
const PAUSE = 0.9;

export class Machine {
  #go: Go | null = null;
  #time = 0;
  #left = 0;
  #over = 0;
  #seed: number;
  #was = { left: false, right: false, fire: false };
  #beaten = false;

  constructor(
    readonly game: Cartridge,
    readonly pen: Pen,
    readonly bleep: Bleeps,
    /** The best anyone's done on it. */
    public best = 0,
    seed = 1,
  ) {
    this.#seed = seed;
  }

  get playing(): boolean {
    return !!this.#go && !this.#go.over;
  }

  get score(): number {
    return this.#go?.score ?? 0;
  }

  /** Lets time go by with these held down. Returns whether you've just done better than anyone had. */
  step(dt: number, held: Pick<Pads, 'left' | 'right' | 'fire'> = NO_PADS): boolean {
    this.#time += dt;
    const { left, right, fire } = held;
    const was = this.#was;
    let pads: Pads = { left, right, fire, pressed: fire && !was.fire, goLeft: left && !was.left, goRight: right && !was.right };
    this.#was = { left, right, fire };
    const any = pads.pressed || (!this.game.fire && (pads.goLeft || pads.goRight));
    const go = this.#go;
    if (!go || go.over) {
      this.#over += dt;
      if (any && (!go || this.#over > PAUSE)) this.#start();
      return false;
    }
    this.#left = Math.min(this.#left + dt, 0.1);
    for (; this.#left >= TICK && !go.over; this.#left -= TICK) {
      go.step(TICK, pads);
      // Pressing something only happens once, however many steps there are to catch up on.
      pads = { ...pads, pressed: false, goLeft: false, goRight: false };
    }
    if (!go.over) return false;
    this.#over = 0;
    this.#beaten = go.score > this.best;
    if (this.#beaten) this.best = go.score;
    return this.#beaten;
  }

  #start(): void {
    this.#go = this.game.make(makeRng(this.#seed++ * 7919), this.bleep);
    this.#left = 0;
    this.#beaten = false;
    this.bleep('tick');
  }

  /** `watched` is whether you're at it, and not just walking past. */
  draw(watched: boolean): void {
    const { game, pen } = this;
    const { wide, tall } = pen;
    const go = this.#go;
    const blink = this.#time % 1.1 < 0.7;
    // A small grey screen has no colours to spare.
    const plain = wide < 120;
    const [bright, warm] = plain ? ['#26301f', '#26301f'] : ['#fffaf0', '#ffcf6b'];
    const say = (words: string, y: number, colour: string, size = 1) => (plain ? pen.text(words, wide / 2, y, colour, { at: 0.5, size }) : pen.shout(words, wide / 2, y, colour, { size }));
    const again = game.fire ? `Press ${game.fire}` : 'Press either way';
    if (!go) {
      game.card(pen, this.#time);
      if (watched && blink) say(again, tall - 16, bright);
      if (this.best) say(`Best ${this.best}`, tall - 26, warm);
      return;
    }
    go.draw(pen);
    if (!go.over) return;
    pen.wash(plain ? '#a8b47a' : '#07060f', Math.min(this.#over * 2.5, 1) * (plain ? 0.85 : 0.62));
    say(String(go.score), tall / 2 - 18, bright, plain ? 2 : 3);
    say(this.#beaten ? 'Best yet' : `Best ${this.best}`, tall / 2 + 6, warm);
    if (this.#over > PAUSE && blink) say(again, tall / 2 + 24, bright);
  }
}

/** Somewhere for a game to be drawn. */
export function makePen({ wide, tall }: Pick<Cartridge, 'wide' | 'tall'>): Pen {
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = tall;
  return new Pen(canvas.getContext('2d')!, wide, tall);
}
