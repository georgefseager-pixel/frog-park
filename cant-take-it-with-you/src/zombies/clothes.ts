/** What each of them had on that day, and their faces, painted on one sheet. Nothing here is bloody: just grey, grubby and past caring. */
import type { Texture } from 'three';
import { partOfGarment, type Garment } from '../art/garments';
import { once, paint, repaint, single, speckle, type Ctx } from '../art/paint';
import { between, makeRng, type Rng } from '../rng';

export type Person = {
  readonly hair: string;
  readonly skin: string;
  /** How far down the hair comes, from 0 for bald to 1 for the shoulders. */
  readonly length: number;
  /** How high the hairline is in front, from 0.45 for a fringe to 1 for none left, and which side it's parted. */
  readonly line: number;
  readonly parting: number;
  /** How far down the coat or jumper comes, in metres from the ground. */
  readonly hem: number;
  /** Bare legs under a coat or gown. */
  readonly gown?: true;
  readonly tall: number;
  readonly wide: number;
  readonly legs: string;
  readonly shoes: string;
  readonly sole: string;
  readonly sleeves: (ctx: Ctx, rng: Rng) => void;
  readonly torso: (ctx: Ctx, rng: Rng) => void;
  readonly brow: string;
  readonly stubble: number;
  readonly lips: string;
};

/** Where each part is on the sheet, in pixels: left, top, width, height. */
export const SHEET = 1024;
export const PARTS = {
  torso: [0, 0, 1024, 440],
  sleeve: [0, 440, 500, 240],
  leg: [512, 440, 512, 320],
  face: [0, 690, 232, 334],
  skin: [250, 700, 180, 300],
  hair: [450, 770, 360, 250],
  shoe: [830, 770, 190, 170],
  eye: [830, 950, 70, 70],
} as const;
export type PartName = keyof typeof PARTS;

/** The torso goes from here to here, in metres from the ground. */
export const TORSO = { low: 0.5, high: 1.5 } as const;
/** The face takes in this much, in metres from its middle. */
export const FACE = { across: 0.09, up: 0.1296 } as const;

/** Pixels down the torso for a height in metres. */
const down = (y: number) => ((TORSO.high - y) / (TORSO.high - TORSO.low)) * 440;
const FRONT = 512;

const fill = (ctx: Ctx, colour: string, x = 0, y = 0, w = 1024, h = 440) => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
};
const shape = (ctx: Ctx, colour: string, points: readonly (readonly [number, number])[]) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};
const line = (ctx: Ctx, colour: string, width: number, points: readonly (readonly [number, number])[]) => {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const dot = (ctx: Ctx, colour: string, x: number, y: number, r: number) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
};
/** Creases, hanging from wherever it's held up. */
const creases = (ctx: Ctx, rng: Rng, x: number, y: number, w: number, h: number, count: number, strength = 0.16) => {
  for (let i = 0; i < count; i++) {
    const at = x + rng() * w;
    const top = y + rng() * h * 0.6;
    const long = between(rng, 0.2, 0.5) * h;
    const lean = (rng() - 0.5) * 34;
    for (const [off, colour] of [[0, `rgba(12,9,7,${strength})`], [3.5, `rgba(255,246,226,${strength * 0.5})`]] as const) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = between(rng, 2, 6);
      ctx.beginPath();
      ctx.moveTo(at + off, top);
      ctx.quadraticCurveTo(at + off + lean * 0.2, top + long * 0.5, at + off + lean, top + long);
      ctx.stroke();
    }
  }
};
const knit = (ctx: Ctx, x: number, y: number, w: number, h: number, ribs: number) => {
  for (let i = 0; i <= w; i += ribs) fill(ctx, 'rgba(14,10,8,0.13)', x + i, y, ribs * 0.38, h);
  for (let i = 0; i <= h; i += 4) fill(ctx, 'rgba(255,246,226,0.035)', x, y + i, w, 2);
};
/** Collar points either side of the neck. */
const collar = (ctx: Ctx, colour: string, spread: number, drop: number) => {
  for (const side of [-1, 1]) {
    shape(ctx, 'rgba(10,8,6,0.35)', [[FRONT + side * 2, down(1.475) + 3], [FRONT + side * (spread + 5), down(1.47) + 3], [FRONT + side * (spread * 0.72 + 3), down(1.47) + drop + 5]]);
    shape(ctx, colour, [[FRONT, down(1.475)], [FRONT + side * spread, down(1.475)], [FRONT + side * spread * 0.72, down(1.47) + drop]]);
  }
};

/** A garment you've got on. */
export type Worn = { readonly key: Garment; readonly look: string; readonly torn: boolean };
export type Shoes = { readonly upper: string; readonly sole: string; readonly laces?: string; readonly stripe?: string };
export type Yours = { readonly top: Worn | null; readonly legs: Worn | null; readonly feet: string };
let yours: Yours = { top: null, legs: null, feet: 'shoes/brown' };
const SKIN = '#c99f83';
/** What you can see of your own feet. */
export const SHOES: Readonly<Record<string, Shoes>> = {
  'shoes/brown': { upper: '#4f3322', sole: '#1d1917', laces: '#2b1c13' },
  'shoes/black': { upper: '#242326', sole: '#141316', laces: '#0f0e10' },
  'slippers/tartan': { upper: '#6e2c2a', sole: '#3a2c22', stripe: '#2f4436' },
  'slippers/pink': { upper: '#c98a93', sole: '#8d6a66' },
  'slippers/bear': { upper: '#7d5a3a', sole: '#4a3524' },
  'runningShoes/red': { upper: '#b23a2e', sole: '#e4dcc8', laces: '#ece5d4', stripe: '#ece5d4' },
  'runningShoes/blue': { upper: '#2f5f9a', sole: '#e4dcc8', laces: '#ece5d4', stripe: '#ece5d4' },
  'runningShoes/yellow': { upper: '#d9b13a', sole: '#e4dcc8', laces: '#35302a', stripe: '#35302a' },
  'flippers/black': { upper: '#222326', sole: '#17181a' },
  'flippers/blue': { upper: '#2a5c86', sole: '#1d3f5d' },
};

export const PEOPLE: readonly Person[] = [
  // A green jumper over a checked shirt.
  {
    hair: '#4b4138', skin: '#b7b4a4', length: 0.26, line: 0.74, parting: 0.4, hem: 0.84, tall: 1.02, wide: 1.04, legs: '#45423f', shoes: '#39302a', sole: '#1d1917', brow: '#3c342c', stubble: 0.5, lips: '#7d6a62',
    sleeves: (ctx) => {
      fill(ctx, '#55604f', 0, 0, 500, 240);
      knit(ctx, 0, 0, 500, 240, 9);
      fill(ctx, '#46503f', 0, 214, 500, 26);
      knit(ctx, 0, 214, 500, 26, 6);
      // Worn through at the elbow.
      for (const x of [20, 250]) shape(ctx, '#6a5b45', [[x, 100], [x + 90, 96], [x + 96, 156], [x - 4, 160]]);
    },
    torso: (ctx) => {
      fill(ctx, '#55604f');
      knit(ctx, 0, 0, 1024, 440, 9);
      fill(ctx, '#46503f', 0, down(0.9), 1024, 60);
      knit(ctx, 0, down(0.9), 1024, 60, 6);
      shape(ctx, '#b9b39c', [[FRONT - 62, 0], [FRONT + 62, 0], [FRONT, down(1.33)]]);
      for (let i = -60; i < 60; i += 12) line(ctx, 'rgba(96,58,44,0.45)', 2, [[FRONT + i, 0], [FRONT + i, 70]]);
      line(ctx, '#3f4838', 7, [[FRONT - 66, 0], [FRONT, down(1.325)], [FRONT + 66, 0]]);
      collar(ctx, '#c1baa2', 58, 30);
    },
  },
  // A pink cardigan, buttoned wrong, and a blouse.
  {
    hair: '#6b5a45', skin: '#bfb6a8', length: 1, line: 0.68, parting: -0.25, hem: 0.8, tall: 0.94, wide: 0.93, legs: '#4b4a55', shoes: '#4c3d33', sole: '#28201b', brow: '#58493a', stubble: 0, lips: '#8d6a66',
    sleeves: (ctx) => {
      fill(ctx, '#8d6864', 0, 0, 500, 240);
      knit(ctx, 0, 0, 500, 240, 7);
      fill(ctx, '#7a5855', 0, 218, 500, 22);
    },
    torso: (ctx, rng) => {
      fill(ctx, '#8d6864');
      knit(ctx, 0, 0, 1024, 440, 7);
      shape(ctx, '#cfc7b3', [[FRONT - 74, 0], [FRONT + 74, 0], [FRONT + 40, 440], [FRONT - 58, 440]]);
      for (let i = 0; i < 70; i++) dot(ctx, `rgba(${rng() < 0.5 ? '108,120,140' : '150,104,92'},0.5)`, FRONT - 60 + rng() * 120, rng() * 440, 2.6);
      line(ctx, 'rgba(60,50,40,0.25)', 2, [[FRONT - 4, 0], [FRONT - 8, 440]]);
      for (const side of [-1, 1]) line(ctx, '#7a5855', 13, [[FRONT + side * 78, 0], [FRONT + (side < 0 ? -62 : 44), 440]]);
      for (let i = 0; i < 6; i++) dot(ctx, '#d9cfb8', FRONT - 73 + i * 2.2, 60 + i * 62, 5);
      fill(ctx, 'rgba(20,12,10,0.18)', 250, down(0.98), 96, 4);
      fill(ctx, 'rgba(20,12,10,0.18)', 680, down(0.98), 96, 4);
      collar(ctx, '#d6cfbd', 50, 26);
    },
  },
  // Dressed for work.
  {
    hair: '#77736c', skin: '#b2ad9f', length: 0.14, line: 0.92, parting: 0, hem: 0.74, tall: 1, wide: 1.1, legs: '#34383f', shoes: '#26211e', sole: '#141110', brow: '#6a665f', stubble: 0.35, lips: '#7a6a62',
    sleeves: (ctx) => {
      fill(ctx, '#3a414d', 0, 0, 500, 240);
      for (let i = 0; i < 500; i += 11) fill(ctx, 'rgba(210,214,220,0.05)', i, 0, 1.5, 240);
      fill(ctx, '#c7c2b2', 0, 230, 500, 10);
      for (let i = 0; i < 3; i++) dot(ctx, '#1f232a', 120 + i * 13, 214, 4);
    },
    torso: (ctx) => {
      fill(ctx, '#3a414d');
      for (let i = 0; i < 1024; i += 11) fill(ctx, 'rgba(210,214,220,0.05)', i, 0, 1.5, 440);
      shape(ctx, '#c7c2b2', [[FRONT - 70, 0], [FRONT + 70, 0], [FRONT + 9, down(1.05)], [FRONT - 9, down(1.05)]]);
      // Tie, pulled loose.
      shape(ctx, '#733632', [[FRONT - 11, down(1.44)], [FRONT + 13, down(1.44)], [FRONT + 9, down(1.405)], [FRONT - 6, down(1.405)]]);
      shape(ctx, '#733632', [[FRONT - 5, down(1.405)], [FRONT + 9, down(1.405)], [FRONT + 24, down(1.08)], [FRONT + 6, down(1.04)], [FRONT - 14, down(1.08)]]);
      for (let i = 0; i < 9; i++) line(ctx, 'rgba(214,190,140,0.5)', 3, [[FRONT - 12, down(1.38) + i * 16], [FRONT + 20, down(1.38) + i * 16 - 12]]);
      for (const side of [-1, 1]) {
        shape(ctx, '#2f353f', [[FRONT + side * 62, 0], [FRONT + side * 104, 0], [FRONT + side * 116, down(1.3)], [FRONT + side * 88, down(1.31)], [FRONT + side * 92, down(1.27)], [FRONT + side * 7, down(1.04)]]);
        line(ctx, 'rgba(8,8,10,0.5)', 2.5, [[FRONT + side * 104, 0], [FRONT + side * 116, down(1.3)], [FRONT + side * 88, down(1.31)], [FRONT + side * 92, down(1.27)], [FRONT + side * 7, down(1.04)]]);
        fill(ctx, '#2c323b', FRONT + side * 150 - 46, down(0.94), 92, 15);
      }
      line(ctx, 'rgba(8,8,10,0.55)', 3, [[FRONT + 3, down(1.05)], [FRONT + 16, down(0.78)], [FRONT + 34, 440]]);
      for (const y of [1.02, 0.91]) dot(ctx, '#1d2128', FRONT - 6, down(y), 6);
      fill(ctx, '#2c323b', FRONT + 96, down(1.25), 62, 7);
      collar(ctx, '#d2cdbe', 54, 34);
    },
  },
  // Overalls and a hi-vis waistcoat. Somebody was out fixing something.
  {
    hair: '#2e2824', skin: '#a9a293', length: 0.18, line: 0.78, parting: -0.5, hem: 0.82, tall: 1.05, wide: 1.08, legs: '#4d5560', shoes: '#5b4630', sole: '#2a2119', brow: '#2b2520', stubble: 0.9, lips: '#74615a',
    sleeves: (ctx) => {
      fill(ctx, '#59626c', 0, 0, 500, 240);
      fill(ctx, '#4b545e', 0, 212, 500, 28);
      for (let i = 0; i < 2; i++) dot(ctx, '#9a9788', 130 + i * 26, 226, 5);
    },
    torso: (ctx) => {
      fill(ctx, '#a8703a');
      for (let i = 0; i < 1024; i += 5) fill(ctx, 'rgba(40,20,6,0.07)', i, 0, 2, 440);
      for (let i = 0; i < 440; i += 5) fill(ctx, 'rgba(40,20,6,0.07)', 0, i, 1024, 2);
      const tape = (x: number, y: number, w: number, h: number) => {
        fill(ctx, '#7d8f54', x - 4, y - 4, w + 8, h + 8);
        fill(ctx, '#b9b8b0', x, y, w, h);
      };
      for (const x of [300, 690]) tape(x, 0, 30, down(1.14));
      tape(0, down(1.16), 1024, 24);
      tape(0, down(1.0), 1024, 24);
      shape(ctx, '#59626c', [[FRONT - 86, 0], [FRONT + 86, 0], [FRONT + 5, down(1.24)], [FRONT - 5, down(1.24)]]);
      line(ctx, '#3c434b', 2.5, [[FRONT, 0], [FRONT, down(1.24)]]);
      line(ctx, '#6f5330', 6, [[FRONT - 88, 0], [FRONT, down(1.23)], [FRONT, 440]]);
      line(ctx, '#6f5330', 6, [[FRONT + 88, 0], [FRONT, down(1.23)]]);
      fill(ctx, '#3f4750', 0, down(0.87), 1024, 60);
      collar(ctx, '#4b545e', 60, 30);
    },
  },
  // A housecoat, and slippers.
  {
    hair: '#8b8579', skin: '#c0baab', length: 0.66, line: 0.6, parting: 0.1, hem: 0.56, gown: true, tall: 0.92, wide: 0.98, legs: '#8e8070', shoes: '#7a5a5c', sole: '#4a3a34', brow: '#8a8377', stubble: 0, lips: '#8a706a',
    sleeves: (ctx, rng) => {
      fill(ctx, '#77868c', 0, 0, 500, 240);
      posies(ctx, rng, 0, 0, 500, 240, 34);
      fill(ctx, '#8f9a9c', 0, 218, 500, 22);
    },
    torso: (ctx, rng) => {
      fill(ctx, '#77868c');
      posies(ctx, rng, 0, 0, 1024, 440, 130);
      fill(ctx, '#8f9a9c', FRONT - 13, 0, 26, 440);
      for (let i = 0; i < 8; i++) dot(ctx, '#d2c9b4', FRONT, 34 + i * 55, 6);
      for (const x of [330, 628]) {
        fill(ctx, '#8f9a9c', x, down(0.92), 72, 9);
        line(ctx, 'rgba(20,24,28,0.35)', 2.5, [[x, down(0.92)], [x, down(0.76)], [x + 72, down(0.76)], [x + 72, down(0.92)]]);
      }
      fill(ctx, '#5f6d73', 0, down(1.07), 1024, 15);
      collar(ctx, '#8f9a9c', 66, 30);
    },
  },
  // A rugby shirt and trainers.
  {
    hair: '#3a2c22', skin: '#aaa294', length: 0.42, line: 0.56, parting: 0.55, hem: 0.86, tall: 0.98, wide: 0.96, legs: '#736a58', shoes: '#aaa394', sole: '#8a8474', brow: '#33281f', stubble: 0.55, lips: '#75625b',
    sleeves: (ctx) => {
      for (let i = 0; i < 4; i++) fill(ctx, i % 2 ? '#a99c7a' : '#6f3535', 0, i * 60, 500, 60);
      fill(ctx, '#d0c8b2', 0, 222, 500, 18);
    },
    torso: (ctx) => {
      for (let i = 0; i < 8; i++) fill(ctx, i % 2 ? '#a99c7a' : '#6f3535', 0, i * 55, 1024, 55);
      fill(ctx, '#cfc7b2', FRONT - 15, 0, 30, 92);
      for (let i = 0; i < 3; i++) dot(ctx, '#8b8472', FRONT, 24 + i * 27, 4.5);
      fill(ctx, 'rgba(232,226,208,0.85)', FRONT + 76, 78, 34, 38);
      shape(ctx, '#6f3535', [[FRONT + 82, 84], [FRONT + 104, 84], [FRONT + 93, 110]]);
      collar(ctx, '#d6cfbb', 60, 34);
    },
  },
  // You. Only your arms are ever seen, and a leg now and then, in whatever you've got on.
  {
    hair: '#3a2c22', skin: SKIN, length: 0.3, line: 0.7, parting: 0, hem: 0.84, tall: 1, wide: 1, legs: '#45423f', shoes: '#39302a', sole: '#1d1917', brow: '#33281f', stubble: 0, lips: '#a06a5c',
    sleeves: (ctx) => {
      fill(ctx, SKIN, 0, 0, 500, 240);
      const { top } = yours;
      if (!top) return;
      // A short sleeve stops well above your elbow.
      const long = top.key === 'tShirt' ? 92 : 240;
      wrap(ctx, top, 500, long);
      if (long < 240) fill(ctx, 'rgba(30,16,10,0.35)', 0, long, 500, 7);
    },
    torso: (ctx) => fill(ctx, '#4f5b50'),
  },
];
/** Draws one side of a sleeve or a leg, and then the same the other way round for the back of it. */
function wrap(ctx: Ctx, { key, look, torn }: Worn, wide: number, tall: number): void {
  const { canvas, from: [x, y, w, h] } = partOfGarment(key, look, torn, SKIN);
  ctx.drawImage(canvas, x, y, w, h, 0, 0, wide / 2, tall);
  ctx.save();
  ctx.translate(wide, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(canvas, x, y, w, h, 0, 0, wide / 2, tall);
  ctx.restore();
  canvas.width = canvas.height = 0;
}

/** Which of them is you. Everyone before this is one of the neighbours. */
export const YOU = PEOPLE.length - 1;

function posies(ctx: Ctx, rng: Rng, x: number, y: number, w: number, h: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const [cx, cy] = [x + rng() * w, y + rng() * h];
    const petal = rng() < 0.5 ? 'rgba(214,202,176,0.75)' : 'rgba(158,112,110,0.75)';
    for (let p = 0; p < 5; p++) dot(ctx, petal, cx + Math.cos(p * 1.257) * 5, cy + Math.sin(p * 1.257) * 5, 3.6);
    dot(ctx, 'rgba(120,98,60,0.9)', cx, cy, 2.6);
    line(ctx, 'rgba(82,98,78,0.7)', 2, [[cx + 5, cy + 6], [cx + 12, cy + 15]]);
  }
}

function drawLegs(ctx: Ctx, rng: Rng, person: Person): void {
  fill(ctx, person.legs, 0, 0, 512, 320);
  if (person.gown) {
    // Thick stockings, coming down.
    for (let i = 0; i < 26; i++) fill(ctx, `rgba(50,36,26,${between(rng, 0.05, 0.16)})`, 0, 190 + rng() * 130, 512, between(rng, 2, 5));
    return;
  }
  for (let i = 0; i < 320; i += 3) fill(ctx, 'rgba(255,246,226,0.025)', 0, i, 512, 1.2);
  line(ctx, 'rgba(10,8,6,0.4)', 3, [[128, 0], [128, 320]]);
  line(ctx, 'rgba(10,8,6,0.4)', 3, [[384, 0], [384, 320]]);
  creases(ctx, rng, 0, 0, 512, 300, 34, 0.2);
  // Behind and in front of the knee.
  for (let i = 0; i < 12; i++) line(ctx, `rgba(10,8,6,${between(rng, 0.08, 0.22)})`, between(rng, 2, 4), [[160 + rng() * 60, 128 + rng() * 60], [290 + rng() * 60, 128 + rng() * 60]]);
  const dirt = ctx.createRadialGradient(256, 150, 4, 256, 150, 64);
  dirt.addColorStop(0, 'rgba(96,80,58,0.55)');
  dirt.addColorStop(1, 'rgba(96,80,58,0)');
  fill(ctx, dirt as unknown as string, 180, 80, 152, 140);
}

function drawFace(ctx: Ctx, rng: Rng, person: Person, w: number, h: number): void {
  fill(ctx, person.skin, 0, 0, w, h);
  const at = (x: number, y: number) => [w / 2 + (x / FACE.across) * (w / 2), h / 2 - (y / FACE.up) * (h / 2)] as const;
  const smudge = (x: number, y: number, rx: number, ry: number, colour: string, strength: number) => {
    const [cx, cy] = at(x, y);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale((rx / FACE.across) * (w / 2), (ry / FACE.up) * (h / 2));
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, `rgba(${colour},${strength})`);
    glow.addColorStop(0.5, `rgba(${colour},${strength * 0.55})`);
    glow.addColorStop(1, `rgba(${colour},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  // Blotches first, then shadow where the bones are, all of it bloodless.
  for (let i = 0; i < 16; i++) smudge((rng() - 0.5) * 0.16, (rng() - 0.5) * 0.24, between(rng, 0.012, 0.03), between(rng, 0.012, 0.03), rng() < 0.5 ? '104,98,84' : '126,104,92', 0.28);
  for (const side of [-1, 1]) {
    smudge(side * 0.028, 0.012, 0.026, 0.022, '52,42,44', 0.85);
    smudge(side * 0.028, 0.0, 0.022, 0.014, '74,54,58', 0.6);
    smudge(side * 0.05, -0.042, 0.022, 0.034, '66,58,48', 0.55);
    smudge(side * 0.016, -0.028, 0.01, 0.024, '66,54,46', 0.35);
    smudge(side * 0.006, -0.025, 0.0055, 0.004, '30,22,18', 0.9);
  }
  if (person.stubble) {
    smudge(0, -0.075, 0.06, 0.05, '58,52,46', 0.42 * person.stubble);
    for (let i = 0; i < 2600 * person.stubble; i++) {
      const [x, y] = [(rng() - 0.5) * 0.12, -0.045 - rng() * 0.07];
      if (Math.abs(x) < 0.02 && y > -0.066 && y < -0.05) continue;
      const [px, py] = at(x, y);
      fill(ctx, `rgba(40,34,30,${between(rng, 0.06, 0.26)})`, px, py, 1, 1.7);
    }
  }
  // Mouth a little open, and dark inside.
  const [mx, my] = at(0, -0.058);
  ctx.fillStyle = person.lips;
  ctx.beginPath();
  ctx.ellipse(mx, my, 31, 13, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#1e1513';
  ctx.beginPath();
  ctx.ellipse(mx, my + 1, 26, 6.5, 0, 0, 7);
  ctx.fill();
  for (let i = -3; i <= 3; i++) fill(ctx, 'rgba(150,140,112,0.75)', mx + i * 6 - 2.5, my - 5, 4.6, 4.4);
  // Eyebrows.
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const [px, py] = at(side * (0.012 + t * 0.03), 0.0305 + Math.sin(t * 2.4) * 0.0045);
      line(ctx, person.brow, 2.6, [[px, py + 3], [px + side * 4.5, py - 3]]);
    }
  }
  ctx.lineCap = 'butt';
  for (let i = 0; i < 3; i++) {
    const [ax, ay] = at(-0.03, 0.062 + i * 0.011);
    line(ctx, 'rgba(70,58,48,0.28)', 2, [[ax, ay], [ax + 20, ay - 3], [ax + 78, ay + 1]]);
  }
}

/** One sheet of clothes, skin and hair for each of them. */
export const clothesFor = (which: number): Texture =>
  once(`zombie-${which}`, () => {
    const person = PEOPLE[which]!;
    const rng = makeRng(1300 + which * 31);
    return single(
      paint(SHEET, SHEET, (ctx) => {
        fill(ctx, person.skin, 0, 0, SHEET, SHEET);
        const inside = (part: PartName, draw: (w: number, h: number) => void) => {
          const [x, y, w, h] = PARTS[part];
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          ctx.translate(x, y);
          draw(w, h);
          ctx.restore();
        };
        const grime = (w: number, h: number, more: number) => {
          for (let i = 0; i < 26 * more; i++) {
            const colour = rng() < 0.6 ? '62,52,38' : '40,36,32', strength = between(rng, 0.04, 0.15);
            const [x, y, rx, ry, turn] = [rng() * w, rng() * h, between(rng, 8, 52), between(rng, 6, 34), rng() * 3];
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(turn);
            ctx.scale(rx, ry);
            // You're cleaner than they are, and your hands are seen from closer, where a mark with an edge to it shows.
            if (which === YOU) {
              const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
              soft.addColorStop(0, `rgba(${colour},${strength * 0.8})`);
              soft.addColorStop(1, `rgba(${colour},0)`);
              ctx.fillStyle = soft;
            } else ctx.fillStyle = `rgba(${colour},${strength})`;
            ctx.beginPath();
            ctx.arc(0, 0, 1, 0, 7);
            ctx.fill();
            ctx.restore();
          }
          speckle(ctx, rng, Math.round(w * h * 0.006), 0.16);
        };
        inside('torso', (w, h) => {
          person.torso(ctx, rng);
          creases(ctx, rng, 0, 30, w, h, 46);
          // Under the arms, and round the middle.
          for (const x of [256, 768]) {
            const shade = ctx.createRadialGradient(x, 60, 4, x, 60, 150);
            shade.addColorStop(0, 'rgba(10,8,6,0.42)');
            shade.addColorStop(1, 'rgba(10,8,6,0)');
            fill(ctx, shade as unknown as string, x - 150, 0, 300, 210);
          }
          grime(w, h, 1.5);
        });
        inside('sleeve', (w, h) => {
          person.sleeves(ctx, rng);
          creases(ctx, rng, 0, 30, w, h, 20, 0.2);
          grime(w, h, 0.7);
        });
        inside('leg', (w, h) => {
          if (which === YOU && yours.legs) {
            wrap(ctx, yours.legs, w, h);
            creases(ctx, rng, 0, 0, w, h, 20, 0.16);
            return;
          }
          drawLegs(ctx, rng, person);
          grime(w, h, 1);
          const mud = ctx.createLinearGradient(0, 130, 0, h);
          mud.addColorStop(0, 'rgba(84,70,50,0)');
          mud.addColorStop(1, 'rgba(84,70,50,0.62)');
          fill(ctx, mud as unknown as string, 0, 130, w, h);
        });
        inside('face', (w, h) => drawFace(ctx, rng, person, w, h));
        inside('skin', (w, h) => {
          fill(ctx, person.skin, 0, 0, w, h);
          grime(w, h, 0.9);
        });
        inside('hair', (w, h) => {
          fill(ctx, person.hair, 0, 0, w, h);
          for (let i = 0; i < 520; i++) {
            const x = rng() * w;
            line(ctx, rng() < 0.55 ? `rgba(8,6,4,${between(rng, 0.08, 0.34)})` : `rgba(226,212,186,${between(rng, 0.03, 0.14)})`, between(rng, 1, 3), [[x, 0], [x + (rng() - 0.5) * 16, h * 0.5], [x + (rng() - 0.5) * 34, h]]);
          }
        });
        inside('shoe', (w, h) => {
          const { upper, sole, laces, stripe }: Shoes = (which === YOU && SHOES[yours.feet]) || { upper: person.shoes, sole: person.sole, ...(person.gown ? {} : { laces: 'rgba(222,214,194,0.6)' }) };
          fill(ctx, upper, 0, 0, w, h);
          if (stripe) for (const x of [w * 0.2, w * 0.3, w * 0.7, w * 0.8]) line(ctx, stripe, 7, [[x, 40], [x + (x < w / 2 ? 18 : -18), h - 30]]);
          fill(ctx, sole, 0, h - 26, w, 26);
          if (laces) for (let i = 0; i < 4; i++) line(ctx, laces, 4, [[w / 2 - 15, 20 + i * 19], [w / 2 + 15, 26 + i * 19]]);
          grime(w, h, 1);
        });
        inside('eye', (w, h) => {
          fill(ctx, '#94907f', 0, 0, w, h);
          const clouded = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, 21);
          clouded.addColorStop(0, '#62635b');
          clouded.addColorStop(0.3, '#6a6b62');
          clouded.addColorStop(0.5, '#85877a');
          clouded.addColorStop(0.86, '#6f7166');
          clouded.addColorStop(1, 'rgba(148,144,127,0)');
          fill(ctx, clouded as unknown as string, 0, 0, w, h);
        });
      }),
    );
  });

/** You've changed. What can be seen of you is drawn again. */
export function dressYou(next: Yours): void {
  if (JSON.stringify(next) === JSON.stringify(yours)) return;
  yours = next;
  repaint(clothesFor(YOU));
}
