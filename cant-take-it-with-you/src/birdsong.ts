/**
 * Small brown birds in a hedge, and a pigeon a few gardens off. Nothing here whistles: a real chirp is over in a tenth of a
 * second, slides a long way up and down in that time, and has a flutter and an edge to it. What a flute has, and a bird
 * hasn't, is a note that holds still.
 */
import { makeRng, type Rng } from './rng';

export const BIRD_RATE = 32000;

type Note = {
  /** Seconds from the start, and how long. */
  readonly at: number;
  readonly long: number;
  /** Where the pitch goes, evenly spaced, in hertz. */
  readonly pitch: readonly number[];
  readonly loud: number;
  /** How loud each overtone is, next to the note. */
  readonly over?: readonly number[];
  /** How many times a second it flutters, how far in hertz, and how much quieter it gets each time. */
  readonly flutter?: readonly [rate: number, far: number, dip: number];
  /** How much of it is only air. */
  readonly breath?: number;
  /** How soon it's at its loudest, as a share of it. */
  readonly peak?: number;
};

/** A smooth line through evenly spaced points. */
function along(points: readonly number[], share: number): number {
  const at = share * (points.length - 1);
  const i = Math.min(Math.floor(at), points.length - 2);
  const t = at - i;
  const [a, b, c, d] = [points[i - 1] ?? points[i]!, points[i]!, points[i + 1]!, points[i + 2] ?? points[i + 1]!];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

function sing(out: Float32Array, rng: Rng, { at, long, pitch, loud, over = [0.2, 0.06], flutter = [0, 0, 0], breath = 0.05, peak = 0.3 }: Note): void {
  const start = Math.round(at * BIRD_RATE);
  const count = Math.round(long * BIRD_RATE);
  const [rate, far, dip] = flutter;
  let phase = rng() * 6;
  let [waver, air] = [0, 0];
  for (let i = 0; i < count && start + i < out.length; i++) {
    const share = i / count;
    const beat = Math.sin((i / BIRD_RATE) * rate * Math.PI * 2);
    // Never quite steady.
    waver += (rng() - 0.5) * 0.004 - waver * 0.004;
    phase += ((along(pitch, share) * (1 + waver) + beat * far) * Math.PI * 2) / BIRD_RATE;
    let wave = Math.sin(phase);
    over.forEach((each, k) => (wave += each * Math.sin(phase * (k + 2) + k)));
    air += (rng() * 2 - 1 - air) * 0.12;
    wave = wave * (1 - breath) + air * Math.sin(phase) * breath * 4;
    const rise = share < peak ? share / peak : (1 - share) / (1 - peak);
    out[start + i]! += wave * loud * rise * rise * (3 - 2 * rise) * (1 - dip * (0.5 + 0.5 * beat));
  }
}

const between = (rng: Rng, low: number, high: number) => low + rng() * (high - low);

/** Two or three sparrows with nothing much to say. Each has its own chirp, and they don't take turns. */
function sparrows(rng: Rng): Note[] {
  const notes: Note[] = [];
  for (let bird = 0; bird < (rng() < 0.4 ? 3 : 2); bird++) {
    const own = between(rng, 0.88, 1.16);
    const buzz = between(rng, 85, 150);
    const shapes = [
      [2700, 4700, 4300, 2500],
      [4400, 3100, 4600, 3000],
      [3300, 4900, 3000, 2300],
    ];
    const shape = shapes[Math.floor(rng() * shapes.length)]!;
    const away = bird ? between(rng, 0.3, 0.7) : 1;
    let at = between(rng, 0, 0.5) + bird * 0.25;
    for (let left = 3 + Math.floor(rng() * 5); left > 0 && at < 3.3; left--) {
      const long = between(rng, 0.06, 0.1);
      const tune = (hertz: number) => hertz * own * between(rng, 0.95, 1.05);
      notes.push({ at, long, pitch: shape.map(tune), loud: away * between(rng, 0.6, 1), over: [0.34, 0.16, 0.05], flutter: [buzz, 260, 0.45], breath: 0.16, peak: between(rng, 0.2, 0.4) });
      // Now and then two run together.
      if (rng() < 0.3) notes.push({ at: at + long * 1.15, long: long * 0.8, pitch: shape.map((hertz) => tune(hertz) * 0.86), loud: away * 0.6, over: [0.34, 0.16], flutter: [buzz, 220, 0.45], breath: 0.16 });
      at += between(rng, 0.24, 0.72);
    }
  }
  return notes;
}

/** Down the scale, faster and faster, with a flourish to finish. */
function chaffinch(rng: Rng): Note[] {
  const own = between(rng, 0.95, 1.05);
  const notes: Note[] = [];
  let at = 0.05;
  for (const [many, gap, high, low, long] of [[3, 0.15, 5900, 3600, 0.06], [5, 0.115, 5000, 2900, 0.06], [7, 0.082, 4300, 2300, 0.05]] as const) {
    for (let i = 0; i < many; i++) {
      notes.push({ at, long, pitch: [high, (high + low) / 2.15, low].map((hertz) => hertz * own * between(rng, 0.98, 1.02)), loud: 0.5 + notes.length * 0.03, over: [0.16, 0.05], flutter: [210, 180, 0.3], breath: 0.1, peak: 0.25 });
      at += gap * between(rng, 0.96, 1.04);
    }
  }
  notes.push({ at: at + 0.02, long: 0.1, pitch: [2400, 4700, 3300].map((hertz) => hertz * own), loud: 0.9, over: [0.24, 0.1], flutter: [170, 320, 0.5], breath: 0.16 });
  notes.push({ at: at + 0.14, long: 0.12, pitch: [3600, 5200, 2600, 2200].map((hertz) => hertz * own), loud: 1, over: [0.24, 0.1], flutter: [140, 300, 0.5], breath: 0.16 });
  return notes;
}

/** A couple of thin high notes, and a rattle. */
function blueTit(rng: Rng): Note[] {
  const own = between(rng, 0.94, 1.06);
  const notes: Note[] = [];
  let at = 0.05;
  for (let i = 0; i < 2 + Math.floor(rng() * 2); i++) {
    notes.push({ at, long: 0.075, pitch: [7900, 7200, 7500, 6700].map((hertz) => hertz * own), loud: 0.5, over: [0.04], flutter: [120, 240, 0.35], breath: 0.16 });
    at += 0.125;
  }
  for (let i = 0, many = 9 + Math.floor(rng() * 5); i < many; i++) {
    notes.push({ at, long: 0.034, pitch: [5600, 4300, 3900].map((hertz) => hertz * own * (1 - i * 0.004)), loud: 1 - i * 0.045, over: [0.14, 0.05], flutter: [0, 0, 0], breath: 0.14, peak: 0.2 });
    at += 0.058;
  }
  return notes;
}

/** As there always is: soft, low, mostly breath, and always the same five. */
function pigeon(rng: Rng): Note[] {
  const own = between(rng, 0.96, 1.04);
  const notes: Note[] = [];
  let at = 0.05;
  for (let round = 0; round < 3; round++) {
    for (const [gap, long, high, loud] of [[0, 0.24, 455, 0.55], [0.34, 0.5, 505, 1], [0.94, 0.44, 480, 0.85], [1.5, 0.19, 470, 0.5], [1.78, 0.24, 455, 0.6]] as const) {
      notes.push({ at: at + gap, long, pitch: [high * 0.88, high, high * 0.99, high * 0.9].map((hertz) => hertz * own), loud, over: [0.16, 0.07], flutter: [26, 7, 0.28], breath: 0.42, peak: 0.35 });
    }
    at += 2.3;
  }
  // It always stops on the first one, as if it's been interrupted.
  notes.push({ at, long: 0.22, pitch: [400, 450, 440].map((hertz) => hertz * own), loud: 0.5, over: [0.16], flutter: [26, 7, 0.28], breath: 0.42 });
  return notes;
}

/** How far down each has its top taken off by the air between, in hertz, and how often you hear it. */
const SINGERS = {
  sparrows: { notes: sparrows, dull: 6800, share: 6 },
  chaffinch: { notes: chaffinch, dull: 5600, share: 1.2 },
  blueTit: { notes: blueTit, dull: 7600, share: 1.6 },
  pigeon: { notes: pigeon, dull: 1500, share: 2 },
} as const;
export type Singer = keyof typeof SINGERS;
export const SINGER_KEYS = Object.keys(SINGERS) as Singer[];

/** One song, from 1 to -1 at its loudest, with the houses and fences it comes back off. */
export function birdsong(who: Singer, seed: number): Float32Array {
  const rng = makeRng(seed * 101 + who.length);
  const { notes, dull } = SINGERS[who];
  const song = notes(rng);
  const long = Math.max(...song.map(({ at, long: each }) => at + each)) + 0.5;
  const dry = new Float32Array(Math.ceil(long * BIRD_RATE));
  for (const note of song) sing(dry, rng, note);

  const out = new Float32Array(dry.length);
  const echoes = Array.from({ length: 12 }, (_, i) => {
    const after = 0.018 + (i / 12) ** 1.4 * 0.3 + rng() * 0.012;
    return { back: Math.round(after * BIRD_RATE), loud: 0.3 * Math.exp(-after * 9) * (rng() < 0.5 ? -1 : 1) };
  });
  const keep = 1 - Math.exp((-2 * Math.PI * dull) / BIRD_RATE);
  const keepFar = keep * 0.55;
  let [near, far, loudest] = [0, 0, 0];
  for (let i = 0; i < out.length; i++) {
    let bounced = 0;
    for (const { back, loud } of echoes) if (i >= back) bounced += dry[i - back]! * loud;
    near += (dry[i]! - near) * keep;
    far += (bounced - far) * keepFar;
    out[i] = near + far;
    loudest = Math.max(loudest, Math.abs(out[i]!));
  }
  for (let i = 0; i < out.length; i++) out[i]! /= loudest;
  return out;
}

/** Whoever's next, by how often you'd hear them. */
export function nextSinger(roll: number): Singer {
  let left = roll * SINGER_KEYS.reduce((sum, who) => sum + SINGERS[who].share, 0);
  return SINGER_KEYS.find((who) => (left -= SINGERS[who].share) < 0) ?? 'sparrows';
}
