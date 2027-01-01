/** How one of them holds itself, from what it's doing. Angles in radians. Turning about x tips forwards. */
import { MathUtils } from 'three';
import { ZOMBIES } from '../tuning';
import type { Mood } from './mind';

export const BONES = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'jaw'] as const;
export type BoneName = (typeof BONES)[number];

type Turn = [x: number, y: number, z: number];
/** `at` is how far its hips have moved from where they are standing up. */
export type Stance = Partial<Record<BoneName, Turn>> & { at?: Turn };

export type Doing = {
  readonly mood: Mood;
  /** Seconds left, or since it began, and how long it was to last. */
  readonly time: number;
  readonly span: number;
  readonly pace: number;
  readonly hunting: boolean;
  /** How high it has climbed, in a window. */
  readonly lift: number;
  /** Beating on glass, and not on a door. */
  readonly glass: boolean;
  /** How many times it has hit what it's hitting. */
  readonly thumps: number;
};

const { clamp, lerp, smoothstep } = MathUtils;
export const THIGH = 0.4;
export const SHIN = 0.415;

/** Sinks down with its feet where they were. */
function crouch(stance: Stance, deep: number, apart = 0): void {
  stance.legL = [-deep + apart, 0, 0.06];
  stance.legR = [-deep - apart, 0, -0.06];
  stance.shinL = [deep * 2, 0, 0];
  stance.shinR = [deep * 2, 0, 0];
  stance.footL = [-deep, 0, 0];
  stance.footR = [-deep, 0, 0];
  stance.at = [0, (Math.cos(deep) - 1) * (THIGH + SHIN), 0];
}

export function stanceFor(doing: Doing, phase: number, seconds: number, droop: number): Stance {
  const { mood, time, span, pace, hunting } = doing;
  const go = Math.min(pace / 0.9, 1);
  const fast = clamp((pace - 0.9) / 0.9, 0, 1);
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  // One leg does most of the work, and the other gets dragged along. Not so much at a run.
  const legL = -s * lerp(0.44, 0.62, fast) * go;
  const legR = s * lerp(0.3, 0.58, fast) * go;
  const breath = Math.sin(seconds * 1.3 + droop * 9);
  const sway = Math.sin(seconds * 0.55 + droop * 4);
  const stance: Stance = {
    hips: [0.02 + fast * 0.1, s * 0.09 * go, c * lerp(0.055, 0.08, fast) * go + sway * 0.015],
    spine: [0.15 + go * 0.05 + breath * 0.008, -s * 0.08 * go, -c * 0.05 * go + droop * 0.05],
    chest: [0.2 + breath * 0.012, -s * lerp(0.07, 0.16, fast) * go, -c * 0.03 * go - sway * 0.02],
    neck: [0.24, 0, droop * 0.14],
    head: [-0.02 + sway * 0.03, sway * 0.12, droop * 0.24 + c * 0.03 * go],
    jaw: [0.05 + breath * 0.015, 0, 0],
    armL: [-0.16 + s * 0.2 * go, 0, 0.03],
    foreL: [-0.34 - Math.max(0, s) * 0.12 * go, 0, 0.02],
    handL: [-0.12, 0, 0.05],
    armR: [-0.12 - s * 0.14 * go, 0, -0.04],
    foreR: [-0.18, 0, -0.02],
    handR: [-0.2, 0, -0.05],
    legL: [legL, 0, 0.015],
    shinL: [Math.max(0, c) * lerp(0.62, 1, fast) * go + 0.04, 0, 0],
    footL: [-legL * 0.5 - Math.max(0, c) * 0.1 * go, 0, 0],
    legR: [legR, -0.16, -0.02],
    shinR: [Math.max(0, -c) * lerp(0.3, 0.85, fast) * go + 0.03, 0, 0],
    footR: [-legR * 0.35, 0, 0],
    at: [0, Math.abs(c) * 0.018 * go - fast * 0.035, 0],
  };
  const arms = (upL: number, upR: number, bend: number, out = 0.06) => {
    stance.armL = [upL, 0, -out];
    stance.armR = [upR, 0, out];
    stance.foreL = [bend, 0, 0];
    stance.foreR = [bend * 0.8, 0, 0];
    stance.handL = [0.35, 0, 0];
    stance.handR = [0.3, 0, 0];
  };
  const grope = Math.sin(seconds * 3.1 + droop * 5) * 0.11;
  const done = clamp(1 - time / Math.max(span, 0.01), 0, 1);
  if (hunting || mood === 'seek') {
    const keen = hunting ? 1 : 0.35;
    // Both arms out for you, clutching at nothing.
    arms(lerp(-0.2, -1.28, keen) + grope + s * 0.12 * go, lerp(-0.16, -1, keen) - grope - s * 0.12 * go, lerp(-0.3, -0.42, keen), 0.05);
    stance.neck = [0.3, 0, droop * 0.1];
    stance.head = [-0.5 * keen, sway * 0.08 + s * 0.06 * go, droop * 0.2];
    stance.chest = [0.24 + fast * 0.08, -s * 0.13 * go, -c * 0.05 * go];
    stance.jaw = [0.05 + keen * (0.14 + Math.max(0, Math.sin(seconds * 2.3 + droop * 7)) * 0.16), 0, 0];
  }
  switch (mood) {
    case 'startled':
    case 'looking':
      stance.head = [-0.24, Math.sin(seconds * 1.7) * 0.5, droop * 0.2];
      stance.neck = [0, Math.sin(seconds * 1.7 - 0.3) * 0.24, 0];
      break;
    case 'thump':
    case 'beat': {
      // `time` counts down to the next blow. One fist and then the other, with its weight behind it.
      const near = clamp(time / ZOMBIES.thumpEvery, 0, 1);
      const back = near < 0.16 ? near / 0.16 : near > 0.72 ? 1 - smoothstep(near, 0.72, 1) : 1;
      const left = doing.thumps % 2 === 0;
      // The windows of the van are higher than the middle of a door.
      const high = mood === 'beat' ? 0.38 : 0;
      const [up, other] = [-1.55 - high - back * (0.85 - high * 0.6), -1.3 - high + grope];
      arms(left ? up : other, left ? other : up, -0.5 - back * 0.75, 0.02);
      if (doing.glass) stance.handL = stance.handR = [-0.9, 0, 0];
      stance.spine = [0.2 - back * 0.26, (left ? 1 : -1) * back * 0.3, 0];
      stance.chest = [0.24 - back * 0.16, (left ? 1 : -1) * back * 0.22, 0];
      stance.head = [-0.35, 0, droop * 0.2];
      stance.jaw = [0.22 + (1 - back) * 0.2, 0, 0];
      stance.legL = [-0.3, 0, 0.03];
      stance.shinL = [0.2, 0, 0];
      stance.legR = [0.28, 0, -0.03];
      stance.footR = [-0.2, 0, 0];
      stance.at = [0, -0.03, 0.05 - back * 0.09];
      break;
    }
    case 'coil': {
      // It sinks and draws back, long enough to be seen.
      const t = smoothstep(done, 0, 0.55);
      crouch(stance, 0.3 + t * 0.32, 0.25);
      stance.at![2] = -0.1 * t;
      arms(-1.15 + t * 1.15, -0.95 + t * 1.25, -0.5 - t * 0.95, -0.12);
      stance.hips = [0.24 + t * 0.14, 0, 0];
      stance.spine = [0.26 + t * 0.12, 0, 0];
      stance.chest = [0.26, 0, 0];
      stance.neck = [0.05, 0, 0];
      stance.head = [-0.72, 0, droop * 0.1];
      stance.jaw = [0.16 + t * 0.3, 0, 0];
      break;
    }
    case 'lunge':
      // Everything goes forward at once.
      arms(-1.75, -1.62, -0.14, 0.1);
      stance.handL = stance.handR = [0.1, 0, 0];
      stance.hips = [0.42, 0, 0];
      stance.spine = [0.2, 0, 0];
      stance.chest = [0.16, 0, 0];
      stance.neck = [0, 0, 0];
      stance.head = [-0.66, 0, 0];
      stance.jaw = [0.55, 0, 0];
      stance.legL = [-0.95, 0, 0.03];
      stance.shinL = [0.62, 0, 0];
      stance.legR = [0.28, 0, -0.03];
      stance.shinR = [0.5, 0, 0];
      stance.footR = [0.5, 0, 0];
      stance.at = [0, -0.1, 0.06];
      break;
    case 'hold': {
      // It has you by the shoulders, and its teeth are coming in.
      const close = smoothstep(done, 0.5, 0.98);
      const shake = Math.sin(seconds * 13) * 0.05 + Math.sin(seconds * 7.3) * 0.05;
      const snap = Math.max(0, Math.sin(seconds * 9.1)) ** 2;
      arms(-1.34 - shake * 0.5, -1.28 + shake * 0.5, -0.5 - close * 0.35, 0.1);
      stance.armL![2] = 0.12;
      stance.armR![2] = -0.12;
      stance.foreL![2] = -0.1;
      stance.foreR![2] = 0.1;
      stance.handL = stance.handR = [0.7, 0, 0];
      stance.hips = [0.12 + close * 0.06, shake * 0.5, 0];
      stance.spine = [0.12 + close * 0.12 + shake * 0.3, shake, 0];
      stance.chest = [0.1 + close * 0.1, shake * 0.6, 0];
      stance.neck = [0.12 + close * 0.3, shake, 0];
      stance.head = [-0.26 - close * 0.3, shake * 1.4, droop * 0.12 + close * 0.3];
      stance.jaw = [0.2 + snap * 0.2 + close * 0.28, 0, 0];
      stance.legL = [-0.34, 0, 0.05];
      stance.shinL = [0.3, 0, 0];
      stance.legR = [0.34, 0, -0.05];
      stance.at = [0, -0.05, 0];
      break;
    }
    case 'recover': {
      // Carried on past where you were, and finding its feet.
      const t = 1 - smoothstep(done, 0.15, 0.95);
      arms(-0.9 + t * 0.55, -0.7 + t * 0.5, -0.3);
      stance.hips = [0.1 + t * 0.3, 0, 0];
      stance.spine = [0.14 + t * 0.34, t * 0.2, 0.08 * t];
      stance.chest = [0.2 + t * 0.2, 0, 0];
      stance.head = [-0.3 + t * 0.35, t * 0.4, 0];
      if (t > 0.3) crouch(stance, 0.2 + t * 0.24, -0.35 * t);
      break;
    }
    case 'stagger': {
      const t = 1 - smoothstep(done, 0.1, 1);
      arms(-0.3 - t * 0.75, -0.2 - t * 0.9, -0.3 - t * 0.3);
      stance.armL![2] = 0.55 * t;
      stance.armR![2] = -0.6 * t;
      stance.hips = [-0.12 * t, 0, 0.04];
      stance.spine = [0.1 - t * 0.38, t * 0.16, 0.08 * t];
      stance.chest = [0.1 - t * 0.25, 0, 0];
      stance.head = [0.14 - t * 0.3, t * 0.3, 0.1 * t];
      stance.jaw = [0.3, 0, 0];
      // One foot goes back to catch it.
      stance.legL = [-0.42 * t, 0, 0.05];
      stance.shinL = [0.3 * t, 0, 0];
      stance.legR = [0.52 * t, 0, -0.07];
      stance.shinR = [0.2 * t, 0, 0];
      stance.at = [0, -0.06 * t, 0];
      break;
    }
    case 'clamber': {
      // Hands on the sill, over on its belly, and down head first.
      const up = smoothstep(done, 0.03, 0.2) * (1 - smoothstep(done, 0.9, 1));
      const over = smoothstep(done, 0.12, 0.38) * (1 - smoothstep(done, 0.76, 0.98));
      const down = smoothstep(done, 0.52, 0.74) * (1 - smoothstep(done, 0.84, 1));
      const through = smoothstep(done, 0.3, 0.5) * (1 - smoothstep(done, 0.72, 0.9));
      const kick = Math.sin(seconds * 8) * 0.22;
      arms(lerp(-1.45, -1.9, over) + down * 0.5, lerp(-1.3, -2.2, over) + down * 0.7, -0.5 + over * 0.3, 0.04);
      stance.handL = stance.handR = [-0.7 * up, 0, 0];
      stance.hips = [0.15 + over * 1.2, 0, kick * 0.15 * up];
      stance.spine = [0.2 + over * 0.15, kick * 0.2, 0];
      stance.chest = [0.16, 0, 0];
      stance.neck = [0, 0, 0];
      stance.head = [-0.6 - over * 0.2, 0, droop * 0.2];
      stance.jaw = [0.3, 0, 0];
      // One knee up to start with, both legs out behind as it goes through, and then back under it.
      stance.legL = [-over * (1 - through) * 1.5 - kick * through, 0, 0.1];
      stance.shinL = [over * 1.25 + kick * through, 0, 0];
      stance.legR = [-over * (1 - through) * 1.15 + kick * through, 0, -0.12];
      stance.shinR = [over * 1.05 - kick * through, 0, 0];
      stance.at = [0, doing.lift, 0];
      break;
    }
    default:
  }
  return stance;
}

/** What it goes through to get up: from its back, or from its front. */
export const SITTING: Stance = {
  at: [0, -0.8, -0.1], hips: [-0.18, 0, 0], spine: [0.3, 0.1, 0], chest: [0.32, 0.1, 0], neck: [0.2, 0, 0], head: [-0.1, 0.2, 0.2], jaw: [0.2, 0, 0],
  armL: [0.55, 0, 0.3], foreL: [-0.2, 0, 0], armR: [0.35, 0, -0.35], foreR: [-0.3, 0, 0],
  legL: [-1.55, 0, 0.16], shinL: [0.55, 0, 0], legR: [-1.35, 0, -0.2], shinR: [0.2, 0, 0],
};
export const CRAWLING: Stance = {
  at: [0, -0.42, 0], hips: [1.2, 0, 0], spine: [0.16, 0, 0.06], chest: [0.1, 0, 0], neck: [-0.1, 0, 0], head: [-0.75, 0.1, 0.1], jaw: [0.25, 0, 0],
  armL: [-1.72, 0, 0.1], foreL: [-0.1, 0, 0], handL: [-1, 0, 0], armR: [-1.35, 0, -0.1], foreR: [-0.35, 0, 0], handR: [-1, 0, 0],
  legL: [-1.45, 0, 0.06], shinL: [1.72, 0, 0], footL: [0.7, 0, 0], legR: [-1.1, 0, -0.06], shinR: [1.45, 0, 0], footR: [0.7, 0, 0],
};
export const KNEELING: Stance = {
  at: [0, -0.43, 0], hips: [0.42, 0, 0.05], spine: [0.34, 0.1, 0], chest: [0.3, 0, 0], neck: [0.1, 0, 0], head: [-0.62, -0.1, 0.15], jaw: [0.25, 0, 0],
  armL: [-1.05, 0, 0.1], foreL: [-0.55, 0, 0], armR: [-0.5, 0, -0.15], foreR: [-0.35, 0, 0],
  legL: [-1.85, 0, 0.1], shinL: [1.42, 0, 0], legR: [-0.42, 0, -0.06], shinR: [1.6, 0, 0], footR: [0.8, 0, 0],
};
