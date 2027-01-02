/** The fronts of the later books and records. Each is drawn on its own, in its own ink, below the title. */
import { between, makeRng } from '../rng';
import type { Ctx } from './paint';

export type Cover = { readonly cover: string; readonly ink: string; readonly title: string; readonly by: string; readonly draw: (ctx: Ctx) => void };
export type Sleeve = { readonly ground: string; readonly ink: string; readonly title: string; readonly under: string; readonly draw: (ctx: Ctx) => void };

const shape = (ctx: Ctx, points: readonly (readonly [number, number])[]) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};
const round = (ctx: Ctx, x: number, y: number, r: number, squash = 1) => {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2);
  ctx.fill();
};
const line = (ctx: Ctx, wide: number, points: readonly (readonly [number, number])[]) => {
  ctx.lineWidth = wide;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};

/** 284 wide and 424 tall, with the title in the top 160 and the name from 385. */
export const COVERS: Readonly<Record<string, Cover>> = {
  vicar: {
    cover: '#5c2433', ink: '#dfc98f', title: 'THE VICAR’S ALIBI', by: 'D. STRAND',
    draw: (ctx) => {
      // A church with one window lit.
      shape(ctx, [[74, 350], [74, 262], [112, 232], [112, 210], [131, 176], [150, 210], [150, 250], [214, 250], [214, 350]]);
      ctx.fillStyle = '#5c2433';
      ctx.fillRect(126, 224, 10, 20);
      for (const x of [166, 188]) ctx.fillRect(x, 280, 11, 34);
      ctx.fillStyle = '#d2562e';
      ctx.fillRect(88, 288, 16, 34);
    },
  },
  well: {
    cover: '#1e2a26', ink: '#b8c2a0', title: 'WHAT THE WELL KEPT', by: 'I. VANE',
    draw: (ctx) => {
      for (let i = 0; i < 7; i++) {
        ctx.globalAlpha = 0.9 - i * 0.11;
        ctx.lineWidth = 9 - i;
        ctx.beginPath();
        ctx.ellipse(142, 268, 104 - i * 15, 78 - i * 11, 0, 0, 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const x of [133, 151]) round(ctx, x, 268, 4);
    },
  },
  machine: {
    cover: '#3d4c63', ink: '#e4d7b6', title: 'THE QUIET MACHINE', by: 'R. CASK',
    draw: (ctx) => {
      for (const [x, y, r, n] of [[118, 282, 52, 12], [192, 232, 32, 9]] as const) {
        for (let i = 0; i < n; i++) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((i / n) * Math.PI * 2);
          ctx.fillRect(-6, -r - 10, 12, 20);
          ctx.restore();
        }
        round(ctx, x, y, r);
        ctx.fillStyle = '#3d4c63';
        round(ctx, x, y, r * 0.42);
        ctx.fillStyle = '#e4d7b6';
      }
    },
  },
  train: {
    cover: '#26304f', ink: '#e7b9a6', title: 'TWO FOR THE NIGHT TRAIN', by: 'L. HART',
    draw: (ctx) => {
      round(ctx, 206, 200, 19);
      ctx.fillRect(30, 276, 224, 48);
      ctx.fillStyle = '#26304f';
      for (let i = 0; i < 6; i++) ctx.fillRect(44 + i * 36, 286, 22, 17);
      ctx.fillStyle = '#f2d184';
      ctx.fillRect(116, 286, 22, 17);
      ctx.strokeStyle = '#e7b9a6';
      line(ctx, 3, [[22, 336], [262, 336]]);
    },
  },
  riots: {
    cover: '#8b7346', ink: '#2b2115', title: 'THE SALT TAX RIOTS', by: 'G. TOLL',
    draw: (ctx) => {
      // Pitchforks and torches, over a crowd.
      for (let i = 0; i < 9; i++) round(ctx, 40 + i * 26, 344 - (i % 2) * 11, 15);
      ctx.fillRect(28, 346, 228, 16);
      for (const x of [66, 142, 214]) {
        line(ctx, 4, [[x, 334], [x + 4, 226]]);
        for (const dx of [-11, 0, 11]) line(ctx, 3, [[x + 4 + dx, 226], [x + 5 + dx, 194]]);
        line(ctx, 3, [[x - 7, 226], [x + 15, 226]]);
      }
      ctx.fillStyle = '#9c3a20';
      for (const x of [104, 180]) round(ctx, x, 250, 13, 1.5);
    },
  },
  map: {
    cover: '#a9b7b2', ink: '#24404a', title: 'NORTH OF THE LAST MAP', by: 'T. ARKLEY',
    draw: (ctx) => {
      shape(ctx, [[38, 346], [112, 214], [142, 262], [176, 196], [250, 346]]);
      ctx.fillStyle = '#eef0e6';
      shape(ctx, [[112, 214], [96, 243], [110, 250], [121, 240], [128, 240]]);
      shape(ctx, [[176, 196], [158, 232], [172, 244], [184, 232], [196, 236]]);
      ctx.fillStyle = '#a23f2a';
      shape(ctx, [[176, 196], [176, 174], [198, 184]]);
    },
  },
  lodger: {
    cover: '#7d6a7c', ink: '#eee0cb', title: 'THE LODGER’S DAUGHTER', by: 'M. ORRELL',
    draw: (ctx) => {
      // A door, a little open.
      ctx.lineWidth = 5;
      ctx.strokeRect(92, 190, 100, 166);
      shape(ctx, [[97, 195], [158, 208], [158, 346], [97, 356]]);
      ctx.fillStyle = '#7d6a7c';
      round(ctx, 148, 280, 5);
    },
  },
  hedgerow: {
    cover: '#d3c7a2', ink: '#45592f', title: 'THE HEDGEROW YEAR', by: 'H. J. PELL',
    draw: (ctx) => {
      const rng = makeRng(23);
      for (const way of [-1, 1]) {
        line(ctx, 4, [[142, 356], [142 + way * 34, 280], [142 + way * 66, 198]]);
        for (let i = 0; i < 9; i++) {
          const t = i / 9;
          ctx.save();
          ctx.translate(142 + way * (8 + t * 62), 340 - t * 140);
          ctx.rotate(way * (0.5 + (i % 2) * 1.5));
          round(ctx, 0, -14, 7, 2);
          ctx.restore();
        }
      }
      ctx.fillStyle = '#9b2e26';
      for (let i = 0; i < 13; i++) round(ctx, 142 + between(rng, -74, 74), between(rng, 206, 320), 6);
    },
  },
  turnips: {
    cover: '#e0d3ae', ink: '#6b2f58', title: 'FORTY WAYS WITH TURNIPS', by: 'E. MARSH',
    draw: (ctx) => {
      round(ctx, 142, 288, 58, 0.9);
      ctx.fillStyle = '#efe7d2';
      shape(ctx, [[88, 300], [196, 300], [176, 330], [148, 346], [143, 376], [138, 346], [108, 330]]);
      ctx.strokeStyle = '#5b7a3a';
      for (const [dx, dy] of [[-44, -74], [-16, -92], [16, -90], [42, -72]] as const) line(ctx, 9, [[142, 242], [142 + dx, 242 + dy]]);
    },
  },
  knots: {
    cover: '#3b4f5b', ink: '#d8c193', title: 'KNOTS AND THEIR USES', by: 'A. HALDANE',
    draw: (ctx) => {
      ctx.lineCap = 'round';
      for (const [wide, tone] of [[17, '#d8c193'], [3, '#9b8050']] as const) {
        ctx.strokeStyle = tone;
        ctx.lineWidth = wide;
        ctx.beginPath();
        ctx.moveTo(40, 322);
        ctx.bezierCurveTo(250, 330, 250, 200, 146, 204);
        ctx.bezierCurveTo(60, 208, 66, 330, 246, 236);
        ctx.stroke();
      }
    },
  },
};

/** 640 square, with the title in the top 170. */
export const SLEEVES_TOO: Readonly<Record<string, Sleeve>> = {
  brass2: {
    ground: '#2e3b30', ink: '#d4b45f', title: 'THE PIT HEAD MARCHES', under: 'Arkley Main Silver Band',
    draw: (ctx) => {
      // The winding wheel over a mine.
      ctx.strokeStyle = ctx.fillStyle;
      line(ctx, 16, [[200, 570], [300, 300], [440, 570]]);
      line(ctx, 10, [[228, 490], [404, 490]]);
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(300, 300, 84, 0, 7);
      ctx.stroke();
      for (let i = 0; i < 6; i++) line(ctx, 5, [[300, 300], [300 + Math.cos(i * 1.05) * 82, 300 + Math.sin(i * 1.05) * 82]]);
    },
  },
  piano2: {
    ground: '#aeb9ba', ink: '#2c4250', title: 'ÉTUDES FOR A WET SUNDAY', under: 'Ivor Vane, piano',
    draw: (ctx) => {
      const rng = makeRng(5);
      ctx.strokeStyle = ctx.fillStyle;
      for (let i = 0; i < 90; i++) {
        const [x, y] = [between(rng, 50, 600), between(rng, 200, 560)];
        ctx.globalAlpha = between(rng, 0.25, 0.8);
        line(ctx, 3, [[x, y], [x - 9, y + between(rng, 18, 44)]]);
      }
      ctx.globalAlpha = 1;
    },
  },
  choir2: {
    ground: '#3c2448', ink: '#e7cf8a', title: 'CAROLS IN THE CRYPT', under: 'by candlelight',
    draw: (ctx) => {
      for (let i = 0; i < 7; i++) {
        const [x, tall] = [92 + i * 76, 90 + ((i * 47) % 110)];
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x - 13, 570 - tall, 26, tall);
        ctx.globalAlpha = 0.16;
        round(ctx, x, 540 - tall, 46);
        ctx.globalAlpha = 1;
        round(ctx, x, 542 - tall, 9, 2);
      }
    },
  },
  folk2: {
    ground: '#c8b184', ink: '#50331f', title: 'THE DROVER’S REEL', under: 'fiddle, drum and pipe',
    draw: (ctx) => {
      // Cows, going somewhere.
      for (const [x, y, s] of [[150, 400, 1], [330, 360, 0.8], [470, 430, 1.15]] as const) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.ellipse(0, 0, 62, 34, 0, 0, 7);
        ctx.ellipse(70, -22, 22, 16, 0.4, 0, 7);
        ctx.fill();
        for (const dx of [-44, -26, 28, 44]) ctx.fillRect(dx - 5, 20, 10, 52);
        ctx.restore();
      }
      ctx.fillRect(50, 540, 540, 7);
    },
  },
  jazz2: {
    ground: '#b2472b', ink: '#f0ddb2', title: 'NOBODY’S SOBER BUT THE BASS', under: 'The Cask Quartet',
    draw: (ctx) => {
      ctx.beginPath();
      ctx.ellipse(320, 486, 88, 74, 0, 0, 7);
      ctx.ellipse(320, 372, 62, 58, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(309, 186, 22, 190);
      ctx.fillStyle = '#b2472b';
      for (const x of [286, 346]) ctx.fillRect(x, 440, 7, 58);
      for (let i = 0; i < 4; i++) ctx.fillRect(312 + i * 5, 200, 1.5, 330);
    },
  },
  rock2: {
    ground: '#d6a51f', ink: '#1d1b17', title: 'KETTLE OF WASPS', under: 'Strand',
    draw: (ctx) => {
      const rng = makeRng(31);
      for (let i = 0; i < 15; i++) {
        ctx.save();
        ctx.translate(between(rng, 80, 560), between(rng, 220, 560));
        ctx.rotate(rng() * 6.3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 12, 0, 0, 7);
        ctx.ellipse(-30, 0, 11, 11, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.ellipse(-4, -16, 9, 21, 0.5, 0, 7);
        ctx.ellipse(-4, 16, 9, 21, -0.5, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#d6a51f';
        for (const x of [-9, 2, 13]) ctx.fillRect(x, -11, 4, 22);
        ctx.fillStyle = '#1d1b17';
        ctx.restore();
      }
    },
  },
  blues: {
    ground: '#1f3447', ink: '#8fb4c8', title: 'BAD LUCK AND OTHER FRIENDS', under: 'Blind Ned Toll',
    draw: (ctx) => {
      // A street lamp, and a man waiting under it.
      ctx.globalAlpha = 0.2;
      shape(ctx, [[430, 250], [300, 570], [560, 570]]);
      ctx.globalAlpha = 1;
      ctx.fillRect(424, 240, 10, 332);
      round(ctx, 430, 240, 20);
      round(ctx, 350, 440, 15);
      ctx.fillRect(330, 428, 40, 6);
      shape(ctx, [[334, 458], [366, 458], [372, 572], [330, 572]]);
    },
  },
  soul: {
    ground: '#8c3a5e', ink: '#f4d49a', title: 'TWO SUGARS, HONEY', under: 'Marlene Pike',
    draw: (ctx) => {
      ctx.strokeStyle = ctx.fillStyle;
      for (let i = 0; i < 6; i++) {
        ctx.globalAlpha = 1 - i * 0.14;
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.arc(320, 390, 36 + i * 29, 0, 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  },
  country: {
    ground: '#d9a569', ink: '#5a2d1b', title: 'SIXTY MILES TO BREAKFAST', under: 'Hal Marsh & the Haywires',
    draw: (ctx) => {
      shape(ctx, [[306, 330], [334, 330], [470, 570], [170, 570]]);
      ctx.fillRect(50, 326, 540, 7);
      ctx.fillStyle = '#d9a569';
      for (const [y, h, w] of [[350, 14, 4], [390, 26, 7], [450, 44, 12], [524, 46, 17]] as const) ctx.fillRect(320 - w / 2, y, w, h);
      ctx.fillStyle = '#b6451f';
      ctx.beginPath();
      ctx.arc(320, 326, 74, Math.PI, 0);
      ctx.fill();
    },
  },
};
