/** Packs of cards with something on them: what each is printed on, its backs, and who its jack, queen and king are. All our own. */
import type { Ctx } from './paint';

const INK = '#2b211a';
const RED = '#c2412b';
const GOLD = '#e8a33a';

type At = readonly [number, number];
/** Everything's drawn in a square from -1 to 1. */
export type Pen = { readonly shape: (fill: string, points: readonly At[], curved?: boolean) => void; readonly spot: (fill: string, x: number, y: number, rx: number, ry?: number, turn?: number) => void; readonly line: (colour: string, wide: number, points: readonly At[], curved?: boolean) => void };
export const penFor = (ctx: Ctx): Pen => ({
  shape: (fill, points, curved = false) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    const n = points.length;
    if (curved) {
      const mid = (i: number) => [(points[i % n]![0] + points[(i + 1) % n]![0]) / 2, (points[i % n]![1] + points[(i + 1) % n]![1]) / 2] as const;
      ctx.moveTo(...mid(0));
      for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(...points[i % n]!, ...mid(i));
    } else points.forEach((point, i) => (i ? ctx.lineTo(...point) : ctx.moveTo(...point)));
    ctx.fill();
  },
  spot: (fill, x, y, rx, ry = rx, turn = 0) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, 7);
    ctx.fill();
  },
  line: (colour, wide, points, curved = false) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = wide;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(...points[0]!);
    if (curved) {
      for (let i = 1; i < points.length - 1; i++) {
        const [a, b] = [points[i]!, points[i + 1]!];
        ctx.quadraticCurveTo(...a, ...(i === points.length - 2 ? b : ([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const)));
      }
    } else for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  },
});
export const both = (draw: (side: -1 | 1) => void): void => (draw(-1), draw(1));
const times = (n: number, draw: (i: number) => void): void => void Array.from({ length: n }, (_, i) => draw(i));

/** A ruff and a coat, in the suit's own colour. */
export function dressed({ shape, spot }: Pen, colour: string, trim = GOLD): void {
  shape(colour, [[-0.98, 1.05], [-0.8, 0.5], [-0.3, 0.3], [0.3, 0.3], [0.8, 0.5], [0.98, 1.05]]);
  shape(trim, [[-0.1, 0.34], [0.1, 0.34], [0.13, 1.05], [-0.13, 1.05]]);
  for (let i = -3; i <= 3; i++) spot(i % 2 ? '#fff' : '#f0e2c4', i * 0.17, 0.47 - Math.abs(i) * 0.025, 0.125, 0.155, i * 0.14);
}
export function crown({ shape, spot }: Pen, y: number, wide: number, tall: number, x = 0, gold = GOLD): void {
  shape(gold, [[x - wide, y], [x - wide * 1.12, y - tall * 0.9], [x - wide * 0.52, y - tall * 0.45], [x, y - tall], [x + wide * 0.52, y - tall * 0.45], [x + wide * 1.12, y - tall * 0.9], [x + wide, y]]);
  for (const [dx, up] of [[-1.12, 0.94], [0, 1.06], [1.12, 0.94]] as const) spot(RED, x + dx * wide, y - tall * up, 0.07);
  shape('#b87420', [[x - wide, y], [x - wide, y - 0.075], [x + wide, y - 0.075], [x + wide, y]]);
}
/** An eye with a light in it. */
function eye({ spot }: Pen, x: number, y: number, size: number, iris = '#fff', dark = INK, rx = 1): void {
  spot(iris, x, y, size * rx, size);
  spot(dark, x, y, size * 0.58, size * 0.72);
  spot('#fff', x + size * 0.22, y - size * 0.3, size * 0.2);
}

type Someone = (pen: Pen, colour: string) => void;
type Court = readonly [jack: Someone, queen: Someone, king: Someone];

const SEA: Court = [
  // An anglerfish, all teeth.
  (pen) => {
    const { shape, spot, line } = pen;
    both((side) => shape('#35506b', [[side * 0.55, 0.1], [side * 1.02, -0.16], [side * 0.94, 0.2], [side * 1, 0.52], [side * 0.5, 0.42]], true));
    shape('#48688a', [[-0.5, -0.5], [0, -0.72], [0.5, -0.5], [0.86, 0.1], [0.66, 0.78], [0, 0.98], [-0.66, 0.78], [-0.86, 0.1]], true);
    for (const [x, y, r] of [[-0.42, -0.36, 0.05], [0.1, -0.48, 0.04], [0.5, -0.22, 0.055], [-0.16, -0.5, 0.03], [0.62, 0, 0.035]] as const) spot('#35506b', x, y, r);
    shape('#182733', [[-0.72, 0.16], [-0.3, 0.08], [0, 0.1], [0.3, 0.08], [0.72, 0.16], [0.56, 0.72], [0, 0.88], [-0.56, 0.72]], true);
    for (const [x, tall] of [[-0.48, 0.26], [-0.28, 0.36], [-0.08, 0.24], [0.12, 0.34], [0.32, 0.26], [0.49, 0.34]] as const) shape('#f4f0dc', [[x - 0.08, 0.13], [x + 0.08, 0.13], [x + 0.01, 0.13 + tall]]);
    for (const [x, tall] of [[-0.4, 0.3], [-0.19, 0.24], [0.02, 0.34], [0.22, 0.24], [0.41, 0.3]] as const) shape('#dfe6cf', [[x - 0.08, 0.84 - Math.abs(x) * 0.28], [x + 0.08, 0.84 - Math.abs(x) * 0.28], [x, 0.84 - Math.abs(x) * 0.28 - tall]]);
    both((side) => eye(pen, side * 0.36, -0.2, 0.15, '#e9f2c4'));
    line('#35506b', 0.06, [[0, -0.58], [-0.1, -1], [0.38, -1.12], [0.5, -0.8]], true);
    spot('rgba(247,232,130,0.35)', 0.5, -0.74, 0.25);
    spot('#f7e882', 0.5, -0.74, 0.13);
  },
  // An octopus, arranging herself.
  (pen) => {
    const { shape, spot, line } = pen;
    const skin = '#c9566b';
    for (const [side, out, up] of [[-1, 0.92, 0.3], [1, 0.92, 0.3], [-1, 0.7, 0.72], [1, 0.7, 0.72]] as const) line(skin, 0.2, [[side * 0.18, 0.24], [side * 0.5, 0.95], [side * out, 0.8], [side * out, up], [side * (out - 0.24), up + 0.02]], true);
    both((side) => line(skin, 0.19, [[side * 0.1, 0.3], [side * 0.14, 0.8], [side * 0.34, 1.04]], true));
    shape(skin, [[-0.34, -0.84], [0.34, -0.84], [0.66, -0.34], [0.42, 0.14], [0.4, 0.46], [-0.4, 0.46], [-0.42, 0.14], [-0.66, -0.34]], true);
    for (const [x, y, r] of [[-0.3, -0.5, 0.06], [0.24, -0.58, 0.045], [0.4, -0.36, 0.06], [-0.1, -0.62, 0.035]] as const) spot('#e48a92', x, y, r);
    both((side) => {
      eye(pen, side * 0.2, -0.06, 0.15, '#fbf3d6');
      line(INK, 0.035, [[side * 0.3, -0.18], [side * 0.42, -0.24]]);
      for (const [x, y] of [[0.74, 0.79], [0.88, 0.66], [0.93, 0.48]] as const) spot('#f3b6b5', side * x, y, 0.036);
    });
    line('#8d3347', 0.045, [[-0.1, 0.2], [0, 0.26], [0.1, 0.2]], true);
    crown(pen, -0.62, 0.3, 0.36);
  },
  // And a diver, a long way down.
  (pen) => {
    const { shape, spot, line } = pen;
    shape('#b8a67a', [[-1, 1.05], [-0.84, 0.62], [-0.4, 0.44], [0.4, 0.44], [0.84, 0.62], [1, 1.05]]);
    shape('#a8702c', [[-0.72, 0.72], [-0.56, 0.38], [0.56, 0.38], [0.72, 0.72], [0.4, 0.86], [-0.4, 0.86]], true);
    for (const x of [-0.42, -0.15, 0.15, 0.42]) spot('#f0d08a', x, 0.68, 0.045);
    both((side) => (shape('#a8702c', [[side * 0.5, -0.28], [side * 0.8, -0.22], [side * 0.8, 0.12], [side * 0.5, 0.18]]), spot('#21404d', side * 0.72, -0.05, 0.07, 0.13)));
    spot('#cf9742', 0, -0.06, 0.62, 0.6);
    shape('#e6b863', [[-0.42, -0.42], [-0.1, -0.58], [0.02, -0.52], [-0.32, -0.3]], true);
    spot('#8a5a22', 0, 0, 0.41);
    spot('#1b3340', 0, 0, 0.32);
    spot('#f3d9b6', 0, 0.06, 0.2, 0.22);
    shape('#1b3340', [[-0.22, -0.1], [0.22, -0.1], [0.2, -0.22], [-0.2, -0.22]]);
    both((side) => spot(INK, side * 0.075, 0, 0.026, 0.036));
    shape('#e9e4d6', [[-0.15, 0.1], [0, 0.05], [0.15, 0.1], [0.1, 0.26], [-0.1, 0.26]], true);
    line('rgba(255,255,255,0.5)', 0.05, [[-0.2, -0.16], [-0.25, 0.02]]);
    times(8, (i) => spot('#f0d08a', Math.cos(i * 0.785 + 0.39) * 0.365, Math.sin(i * 0.785 + 0.39) * 0.365, 0.035));
    crown(pen, -0.56, 0.3, 0.38);
  },
];

const SEASIDE: Court = [
  // A crab, in the navy.
  (pen) => {
    const { shape, spot, line } = pen;
    const shell = '#d9552f';
    both((side) => {
      for (const [y, out] of [[0.42, 0.98], [0.6, 0.9], [0.76, 0.76]] as const) line('#b5401f', 0.085, [[side * 0.5, y - 0.1], [side * (out - 0.12), y - 0.04], [side * out, y + 0.24]]);
      line(shell, 0.13, [[side * 0.56, 0.22], [side * 0.84, 0.12], [side * 0.78, -0.14]]);
      shape(shell, [[side * 0.6, -0.1], [side * 0.52, -0.48], [side * 0.72, -0.66], [side * 0.74, -0.34], [side * 0.84, -0.64], [side * 1.02, -0.44], [side * 0.98, -0.08], [side * 0.78, 0.04]], true);
      line(shell, 0.075, [[side * 0.2, 0.1], [side * 0.22, -0.2]]);
      eye(pen, side * 0.22, -0.24, 0.13);
    });
    shape(shell, [[-0.74, 0.12], [-0.3, -0.06], [0.3, -0.06], [0.74, 0.12], [0.66, 0.66], [0, 0.86], [-0.66, 0.66]], true);
    for (const [x, y, r] of [[-0.4, 0.2, 0.05], [-0.26, 0.12, 0.035], [0.36, 0.18, 0.05], [0.5, 0.28, 0.035]] as const) spot('#f09a6a', x, y, r);
    line('#7e2611', 0.05, [[-0.22, 0.44], [0, 0.56], [0.22, 0.44]], true);
    shape('#24507a', [[-0.45, -0.44], [-0.57, -0.73], [0, -0.96], [0.57, -0.73], [0.45, -0.44]], true);
    shape('#fff', [[-0.42, -0.46], [-0.52, -0.72], [0, -0.92], [0.52, -0.72], [0.42, -0.46]], true);
    shape('#24507a', [[-0.37, -0.42], [-0.37, -0.56], [0.37, -0.56], [0.37, -0.42]]);
  },
  // A gull in her best hat, with somebody's chip.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    shape('#a9b6bd', [[-0.98, 1.05], [-0.78, 0.6], [-0.3, 0.3], [0.3, 0.3], [0.78, 0.6], [0.98, 1.05]], false);
    shape('#fbfaf4', [[-0.34, -0.5], [0.3, -0.5], [0.46, -0.1], [0.4, 0.5], [0.52, 1.1], [-0.52, 1.1], [-0.42, 0.5], [-0.48, -0.1]], true);
    shape('#eeb13c', [[0.06, -0.1], [0.5, -0.14], [0.94, 0.06], [0.96, 0.24], [0.84, 0.14], [0.4, 0.14], [0.06, 0.12]], false);
    line('#a8741c', 0.03, [[0.1, 0.03], [0.8, 0.07]]);
    spot('#d8402c', 0.74, 0.09, 0.05);
    shape('#f6d876', [[0.54, 0.1], [0.66, 0.06], [0.78, 0.5], [0.66, 0.54]]);
    eye(pen, -0.06, -0.18, 0.12, '#f6e27a');
    line(INK, 0.035, [[-0.2, -0.3], [0.06, -0.33]]);
    shape(colour, [[-0.82, -0.36], [-0.5, -0.52], [0.5, -0.56], [0.74, -0.42], [0.5, -0.34], [-0.5, -0.3]], true);
    shape(colour, [[-0.4, -0.42], [-0.42, -0.84], [0, -0.96], [0.34, -0.86], [0.38, -0.46]], true);
    shape('#f8f4e6', [[-0.4, -0.5], [-0.4, -0.62], [0.36, -0.66], [0.37, -0.54]]);
    for (const [x, y] of [[0.26, -0.68], [0.4, -0.6], [0.32, -0.5]] as const) spot(GOLD, x, y, 0.085);
    line(colour, 0.05, [[-0.44, -0.3], [-0.32, 0.2], [-0.1, 0.34]], true);
  },
  // A walrus, who owns the pier.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    dressed(pen, colour);
    shape('#8c6650', [[-0.46, -0.56], [0.46, -0.56], [0.74, -0.06], [0.68, 0.38], [0, 0.56], [-0.68, 0.38], [-0.74, -0.06]], true);
    both((side) => {
      shape('#f7f0dc', [[side * 0.12, 0.26], [side * 0.29, 0.26], [side * 0.25, 0.86], [side * 0.18, 0.92]], false);
      eye(pen, side * 0.27, -0.2, 0.085, '#3a2a22', '#1b120e');
      line('#6b4a38', 0.05, [[side * 0.14, -0.34], [side * 0.4, -0.38]]);
      shape('#b58a70', [[side * 0.02, 0.02], [side * 0.34, -0.04], [side * 0.58, 0.16], [side * 0.48, 0.42], [side * 0.2, 0.44], [side * 0.02, 0.3]], true);
      for (const [x, y] of [[0.22, 0.12], [0.34, 0.14], [0.44, 0.22], [0.24, 0.24], [0.36, 0.28]] as const) line('#4c3426', 0.018, [[side * x, y], [side * (x + 0.2), y + 0.1]]);
    });
    spot('#3a261c', 0, 0.03, 0.13, 0.085);
    crown(pen, -0.42, 0.3, 0.38);
  },
];

const SPACE: Court = [
  // Somebody from a long way off.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    shape(colour, [[-0.9, 1.05], [-0.66, 0.66], [-0.2, 0.5], [0.2, 0.5], [0.66, 0.66], [0.9, 1.05]]);
    shape('#d9dce8', [[-0.44, 0.74], [-0.3, 0.5], [0.3, 0.5], [0.44, 0.74], [0, 0.84]], true);
    both((side) => (line('#6fa64a', 0.055, [[side * 0.2, -0.62], [side * 0.3, -0.9], [side * 0.5, -0.94]], true), spot('#f2d653', side * 0.5, -0.94, 0.095)));
    shape('#8cc35f', [[-0.56, -0.74], [0.56, -0.74], [0.86, -0.28], [0.44, 0.22], [0.16, 0.62], [-0.16, 0.62], [-0.44, 0.22], [-0.86, -0.28]], true);
    shape('#a9d77c', [[-0.4, -0.58], [0, -0.68], [0.3, -0.58], [0, -0.5]], true);
    both((side) => (spot('#1f2433', side * 0.31, -0.14, 0.2, 0.27, side * 0.5), spot('#fff', side * 0.27, -0.26, 0.055), spot('#fff', side * 0.38, -0.08, 0.028), spot('#5c8d3b', side * 0.05, 0.19, 0.022, 0.032)));
    line('#4a7430', 0.045, [[-0.11, 0.36], [0, 0.4], [0.13, 0.33]], true);
  },
  // Someone who went to see.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    shape('#e7e8ee', [[-1, 1.05], [-0.84, 0.56], [-0.4, 0.36], [0.4, 0.36], [0.84, 0.56], [1, 1.05]]);
    shape(colour, [[-0.3, 0.72], [0.3, 0.72], [0.3, 1.05], [-0.3, 1.05]]);
    for (const [x, tone] of [[-0.16, '#f2d653'], [0, '#8cc35f'], [0.16, '#fff']] as const) spot(tone, x, 0.84, 0.05);
    shape('#b9bcc9', [[-0.58, 0.58], [-0.5, 0.34], [0.5, 0.34], [0.58, 0.58]]);
    both((side) => shape('#c9ccd8', [[side * 0.56, -0.24], [side * 0.76, -0.16], [side * 0.76, 0.16], [side * 0.56, 0.24]]));
    spot('#f6f6fa', 0, -0.08, 0.66, 0.6);
    shape('#3a4260', [[-0.5, -0.28], [0.5, -0.28], [0.56, 0.04], [0.34, 0.34], [-0.34, 0.34], [-0.56, 0.04]], true);
    shape('#f0c9a2', [[-0.24, -0.2], [0.24, -0.2], [0.28, 0.06], [0.12, 0.3], [-0.12, 0.3], [-0.28, 0.06]], true);
    shape('#7a3b22', [[-0.3, 0.06], [-0.28, -0.22], [0, -0.28], [0.28, -0.22], [0.3, 0.06], [0.18, -0.08], [-0.06, -0.12], [-0.2, -0.02]], true);
    both((side) => spot(INK, side * 0.1, 0.05, 0.028, 0.04));
    line('#b04a3a', 0.035, [[-0.07, 0.17], [0, 0.2], [0.07, 0.17]], true);
    line('rgba(255,255,255,0.65)', 0.06, [[-0.4, -0.16], [-0.43, 0.06]]);
    crown(pen, -0.6, 0.27, 0.34);
  },
  // And what was running the place.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    shape('#77808f', [[-0.9, 1.05], [-0.86, 0.56], [0.86, 0.56], [0.9, 1.05]]);
    shape(colour, [[-0.42, 0.68], [0.42, 0.68], [0.42, 1.05], [-0.42, 1.05]]);
    for (const [x, tone] of [[-0.24, '#f2d653'], [0, '#e7e8ee'], [0.24, '#f2d653']] as const) spot(tone, x, 0.84, 0.07);
    shape('#565e6c', [[-0.2, 0.34], [0.2, 0.34], [0.2, 0.58], [-0.2, 0.58]]);
    both((side) => (shape('#565e6c', [[side * 0.56, -0.16], [side * 0.74, -0.16], [side * 0.74, 0.14], [side * 0.56, 0.14]]), spot(GOLD, side * 0.78, -0.01, 0.08)));
    shape('#9aa4b5', [[-0.58, -0.46], [0.58, -0.46], [0.6, 0.36], [-0.6, 0.36]]);
    shape('#b9c2d0', [[-0.58, -0.46], [0.58, -0.46], [0.58, -0.38], [-0.58, -0.38]]);
    shape('#232838', [[-0.46, -0.3], [0.46, -0.3], [0.46, 0.02], [-0.46, 0.02]]);
    both((side) => (spot('#ff8a3c', side * 0.24, -0.14, 0.11), spot('#ffe1a8', side * 0.24, -0.14, 0.05)));
    shape('#232838', [[-0.34, 0.12], [0.34, 0.12], [0.34, 0.26], [-0.34, 0.26]]);
    times(6, (i) => line('#9aa4b5', 0.03, [[-0.25 + i * 0.1, 0.12], [-0.25 + i * 0.1, 0.26]]));
    for (const [x, y] of [[-0.51, 0.28], [0.51, 0.28]] as const) spot('#565e6c', x, y, 0.035);
    crown(pen, -0.46, 0.34, 0.42);
  },
];

const NIGHT: Court = [
  // A bat.
  (pen) => {
    const { shape, line } = pen;
    both((side) => {
      shape('#4b3a5e', [[side * 0.2, 0.1], [side * 0.6, -0.34], [side * 1.02, -0.3], [side * 0.98, 0.16], [side * 0.82, 0.1], [side * 0.78, 0.44], [side * 0.6, 0.34], [side * 0.5, 0.68], [side * 0.2, 0.6]]);
      line('#74608c', 0.035, [[side * 0.28, 0.2], [side * 1, -0.28]]);
      line('#74608c', 0.03, [[side * 0.34, 0.16], [side * 0.8, 0.42]]);
      shape('#6d4c50', [[side * 0.1, -0.44], [side * 0.34, -1.06], [side * 0.58, -0.92], [side * 0.52, -0.24]], false);
      shape('#c98a86', [[side * 0.24, -0.5], [side * 0.37, -0.9], [side * 0.48, -0.82], [side * 0.43, -0.36]], false);
    });
    shape('#5c3f42', [[-0.3, 0.3], [0.3, 0.3], [0.42, 0.7], [0.2, 1.08], [-0.2, 1.08], [-0.42, 0.7]], true);
    shape('#7d585a', [[-0.44, -0.46], [0.44, -0.46], [0.56, -0.02], [0.3, 0.42], [-0.3, 0.42], [-0.56, -0.02]], true);
    both((side) => (eye(pen, side * 0.2, -0.12, 0.13, '#f5e7a0'), shape('#fff', [[side * 0.06, 0.26], [side * 0.15, 0.25], [side * 0.11, 0.4]])));
    shape('#3b2527', [[-0.1, 0.04], [0.1, 0.04], [0.05, 0.14], [-0.05, 0.14]], true);
    line('#3b2527', 0.04, [[-0.2, 0.24], [0, 0.28], [0.2, 0.24]], true);
  },
  // Whoever used to live here.
  (pen) => {
    const { shape, spot, line } = pen;
    spot('rgba(214,226,240,0.16)', 0, 0.1, 0.98, 0.98);
    shape('#e7eef4', [[-0.36, -0.66], [0.36, -0.66], [0.6, -0.2], [0.64, 0.5], [0.72, 1.02], [0.44, 0.84], [0.24, 1.06], [0, 0.84], [-0.24, 1.06], [-0.44, 0.84], [-0.72, 1.02], [-0.64, 0.5], [-0.6, -0.2]], true);
    both((side) => shape('#e7eef4', [[side * 0.5, 0.06], [side * 0.9, -0.06], [side * 0.96, 0.14], [side * 0.56, 0.42]], true));
    shape('#c2d0de', [[0.3, -0.3], [0.5, 0.1], [0.5, 0.7], [0.36, 0.72], [0.4, 0.1]], true);
    both((side) => (spot('#2b2440', side * 0.2, -0.14, 0.1, 0.15), spot('#fff', side * 0.22, -0.2, 0.03), spot('rgba(226,124,130,0.5)', side * 0.34, 0.07, 0.085, 0.055)));
    spot('#2b2440', 0, 0.14, 0.07, 0.09);
    times(5, (i) => spot('#f6f2e2', -0.3 + i * 0.15, 0.34 + Math.sin((i / 4) * Math.PI) * 0.1, 0.055));
    crown(pen, -0.48, 0.29, 0.36);
    line('#a8bacb', 0.03, [[-0.4, 0.5], [-0.42, 0.78]]);
  },
  // And whoever lived here before that.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    shape(colour, [[-0.98, 1.05], [-0.84, 0.62], [-0.3, 0.46], [0.3, 0.46], [0.84, 0.62], [0.98, 1.05]]);
    times(7, (i) => (shape('#efe6cd', [[-0.78 + i * 0.26 - 0.15, 0.56], [-0.78 + i * 0.26 + 0.15, 0.56], [-0.78 + i * 0.26, 0.84]]), spot(INK, -0.78 + i * 0.26, 0.66, 0.026)));
    shape('#efe6cd', [[-0.4, -0.62], [0.4, -0.62], [0.62, -0.18], [0.5, 0.16], [0.34, 0.28], [-0.34, 0.28], [-0.5, 0.16], [-0.62, -0.18]], true);
    shape('#e0d4b4', [[-0.28, 0.16], [0.28, 0.16], [0.3, 0.4], [0.2, 0.6], [-0.2, 0.6], [-0.3, 0.4]], false);
    shape('#cfc09a', [[-0.47, 0.08], [-0.3, 0.14], [-0.29, 0.26], [-0.4, 0.2]], true);
    shape('#cfc09a', [[0.47, 0.08], [0.3, 0.14], [0.29, 0.26], [0.4, 0.2]], true);
    both((side) => (shape('#2b2034', [[side * 0.08, -0.08], [side * 0.24, -0.24], [side * 0.42, -0.14], [side * 0.4, 0.06], [side * 0.18, 0.1]], true), spot('#f0883c', side * 0.25, -0.06, 0.04)));
    shape('#2b2034', [[0, 0.06], [0.08, 0.22], [0, 0.18], [-0.08, 0.22]]);
    shape('#2b2034', [[-0.24, 0.33], [0.24, 0.33], [0.24, 0.43], [-0.24, 0.43]]);
    times(6, (i) => shape('#f6efdb', [[-0.23 + i * 0.08, 0.3], [-0.17 + i * 0.08, 0.3], [-0.17 + i * 0.08, 0.42], [-0.23 + i * 0.08, 0.42]]));
    line('#b9a87e', 0.025, [[0.2, -0.56], [0.12, -0.42], [0.2, -0.36], [0.16, -0.26]]);
    crown(pen, -0.47, 0.34, 0.42);
  },
];

const face = (pen: Pen, y: number, apart: number, size: number, smile = 0.1) => {
  both((side) => eye(pen, side * apart, y, size));
  pen.line(INK, 0.045, [[-smile, y + size * 1.9], [0, y + size * 1.9 + smile * 0.7], [smile, y + size * 1.9]], true);
};
const VEG: Court = [
  // A carrot.
  (pen) => {
    const { shape, line } = pen;
    for (const [x, tip, tone] of [[-0.3, -0.62, '#3f7d3a'], [0.3, -0.62, '#3f7d3a'], [-0.14, -0.02, '#57994a'], [0.16, 0.02, '#57994a'], [0, 0, '#6fb05a']] as const) shape(tone, [[-0.07, -0.44], [x - 0.13, -0.84 - tip * 0.1], [x + tip * 0.02, -1.12], [x + 0.13, -0.84 - tip * 0.1], [0.07, -0.44]], true);
    shape('#e5792a', [[-0.34, -0.56], [0.34, -0.56], [0.56, -0.28], [0.42, 0.34], [0.12, 0.98], [-0.12, 0.98], [-0.42, 0.34], [-0.56, -0.28]], true);
    for (const [x, y, long] of [[-0.44, -0.2, 0.16], [0.3, -0.34, 0.16], [0.18, 0.42, 0.14], [-0.3, 0.38, 0.12], [-0.06, 0.64, 0.1], [0.3, 0.12, 0.13]] as const) line('#bf5a17', 0.032, [[x, y], [x + long, y + 0.015]]);
    both((side) => line('#e5792a', 0.1, [[side * 0.4, 0.1], [side * 0.72, 0.28], [side * 0.84, 0.06]], true));
    face(pen, -0.14, 0.17, 0.12);
  },
  // A turnip, and she knows it.
  (pen) => {
    const { shape, spot, line } = pen;
    for (const [x, lean] of [[-0.34, -0.5], [0.34, 0.5]] as const) shape('#4b8a42', [[x * 0.2, -0.5], [x + lean * 0.2 - 0.12, -0.78], [x + lean * 0.5, -1], [x + lean * 0.3 + 0.1, -0.66]], true);
    shape('#f2ead6', [[-0.62, -0.4], [0.62, -0.4], [0.92, 0.1], [0.52, 0.62], [0.08, 0.74], [0.02, 1.08], [-0.02, 1.08], [-0.08, 0.74], [-0.52, 0.62], [-0.92, 0.1]], true);
    shape('#9a4a86', [[-0.6, -0.46], [0, -0.56], [0.6, -0.46], [0.82, -0.02], [0.5, -0.1], [0.2, 0.02], [-0.12, -0.08], [-0.46, 0.02], [-0.82, -0.02]], true);
    both((side) => {
      eye(pen, side * 0.25, 0.14, 0.14);
      for (const [a, b] of [[0.34, -0.03], [0.41, 0.04]] as const) line(INK, 0.035, [[side * a, b + 0.04], [side * (a + 0.08), b - 0.03]]);
      spot('rgba(214,92,110,0.45)', side * 0.46, 0.34, 0.1, 0.07);
    });
    shape('#b8383f', [[-0.11, 0.37], [0, 0.34], [0.11, 0.37], [0, 0.48]], true);
    crown(pen, -0.4, 0.3, 0.38);
  },
  // And the biggest pumpkin in the show.
  (pen) => {
    const { shape, spot, line } = pen;
    for (const [x, rx, tone] of [[-0.62, 0.34, '#c9641a'], [0.62, 0.34, '#c9641a'], [-0.32, 0.4, '#dd7a22'], [0.32, 0.4, '#dd7a22'], [0, 0.36, '#ec9032']] as const) spot(tone, x, 0.26, rx, 0.64 - Math.abs(x) * 0.12);
    both((side) => eye(pen, side * 0.27, 0.06, 0.13));
    both((side) => line(INK, 0.06, [[side * 0.14, -0.14], [side * 0.4, -0.2]]));
    both((side) => shape('#f4ecd6', [[0, 0.3], [side * 0.26, 0.24], [side * 0.6, 0.42], [side * 0.66, 0.26], [side * 0.5, 0.56], [side * 0.18, 0.5], [0, 0.42]], true));
    line('#7a3408', 0.045, [[-0.1, 0.58], [0, 0.62], [0.1, 0.58]], true);
    crown(pen, -0.28, 0.36, 0.46);
    shape('#4b8a42', [[0.3, -0.34], [0.5, -0.62], [0.82, -0.6], [0.94, -0.36], [0.66, -0.2]], true);
    line('#356b30', 0.03, [[0.38, -0.34], [0.84, -0.46]]);
  },
];

/** Whiskers, a nose and a mouth. */
function muzzle({ shape, line }: Pen, y: number, nose: string, whiskers: string): void {
  shape(nose, [[-0.08, y], [0.08, y], [0, y + 0.085]], false);
  both((side) => {
    line(INK, 0.03, [[0, y + 0.08], [side * 0.05, y + 0.17], [side * 0.14, y + 0.14]], true);
    for (const up of [-0.05, 0.03, 0.11]) line(whiskers, 0.016, [[side * 0.24, y + 0.06 + up * 0.4], [side * 0.74, y + up * 1.5]]);
  });
}
const CATS: Court = [
  // A ginger tom with ideas.
  (pen, colour) => {
    const { shape, line } = pen;
    dressed(pen, colour);
    both((side) => (shape('#d98436', [[side * 0.14, -0.44], [side * 0.56, -0.98], [side * 0.64, -0.22]], false), shape('#f0b9a0', [[side * 0.3, -0.48], [side * 0.52, -0.8], [side * 0.55, -0.34]], false)));
    shape('#e59744', [[-0.44, -0.58], [0.44, -0.58], [0.72, -0.1], [0.48, 0.44], [0, 0.54], [-0.48, 0.44], [-0.72, -0.1]], true);
    for (const x of [-0.14, 0, 0.14]) line('#b5611f', 0.055, [[x, -0.5], [x * 0.8, -0.28]]);
    both((side) => {
      for (const y of [-0.02, 0.12]) line('#b5611f', 0.045, [[side * 0.62, y], [side * 0.44, y + 0.04]]);
      eye(pen, side * 0.25, -0.1, 0.13, '#b9d36a');
      shape('#fbf1dd', [[0, 0.12], [side * 0.22, 0.12], [side * 0.28, 0.34], [0, 0.42]], true);
    });
    muzzle(pen, 0.14, '#cf6d68', '#fff8ea');
    shape(colour, [[-0.1, -0.5], [0.04, -0.86], [0.56, -0.88], [0.72, -0.52], [0.4, -0.42]], true);
    line('#f4ead2', 0.065, [[0.56, -0.6], [0.86, -0.84], [0.9, -1.06]], true);
  },
  // A Siamese, who has seen better.
  (pen, colour) => {
    const { shape, line } = pen;
    dressed(pen, colour);
    both((side) => (shape('#4a352c', [[side * 0.12, -0.42], [side * 0.68, -0.98], [side * 0.58, -0.14]], false), shape('#8a6658', [[side * 0.32, -0.48], [side * 0.58, -0.8], [side * 0.5, -0.3]], false)));
    shape('#f0e1c6', [[-0.36, -0.56], [0.36, -0.56], [0.6, -0.12], [0.34, 0.42], [0, 0.58], [-0.34, 0.42], [-0.6, -0.12]], true);
    shape('#5a4136', [[-0.16, -0.34], [0.16, -0.34], [0.46, -0.1], [0.28, 0.3], [0, 0.52], [-0.28, 0.3], [-0.46, -0.1]], true);
    both((side) => {
      shape('#7fc0e0', [[side * 0.09, -0.04], [side * 0.24, -0.22], [side * 0.43, -0.16], [side * 0.27, 0.01]], true);
      pen.spot(INK, side * 0.25, -0.1, 0.035, 0.075);
      line('#2a1c16', 0.04, [[side * 0.08, -0.08], [side * 0.24, -0.22], [side * 0.46, -0.2]], true);
    });
    muzzle(pen, 0.16, '#2a1c16', '#fff8ea');
    crown(pen, -0.46, 0.27, 0.38);
  },
  // And the one whose chair it is.
  (pen, colour) => {
    const { shape, line } = pen;
    dressed(pen, colour);
    both((side) => shape('#76808c', [[side * 0.2, -0.46], [side * 0.56, -0.82], [side * 0.68, -0.3]], false));
    const fur: At[] = Array.from({ length: 30 }, (_, i) => {
      const a = (i / 30) * Math.PI * 2;
      const r = i % 2 ? 0.86 : 0.7;
      return [Math.cos(a) * r * (Math.sin(a) > 0 ? 1.06 : 0.9), 0.02 + Math.sin(a) * r * 0.74] as const;
    });
    shape('#8f99a5', fur);
    shape('#a9b2bd', [[-0.42, -0.4], [0.42, -0.4], [0.62, 0], [0.4, 0.42], [0, 0.5], [-0.4, 0.42], [-0.62, 0]], true);
    both((side) => {
      eye(pen, side * 0.25, -0.06, 0.15, '#eda038');
      shape('#8f99a5', [[side * 0.04, -0.16], [side * 0.1, -0.3], [side * 0.46, -0.28], [side * 0.44, -0.12]], false);
      shape('#c6cdd5', [[0, 0.14], [side * 0.24, 0.12], [side * 0.34, 0.3], [side * 0.14, 0.42], [0, 0.34]], true);
      line(INK, 0.035, [[0, 0.22], [side * 0.1, 0.24], [side * 0.18, 0.33]], true);
      for (const up of [0, 0.08, 0.16]) line('#eef1f4', 0.016, [[side * 0.26, 0.22 + up * 0.4], [side * 0.84, 0.12 + up * 1.6]]);
    });
    shape('#5a4a50', [[-0.09, 0.1], [0.09, 0.1], [0, 0.18]], false);
    crown(pen, -0.38, 0.3, 0.42);
  },
];

/** A sleepy face, in line. */
const calm = ({ line, spot }: Pen, colour: string, x: number, y: number, size: number) => {
  both((side) => {
    line(colour, 0.04, [[x + side * size * 0.5, y], [x + side * size * 0.32, y + size * 0.12], [x + side * size * 0.14, y]], true);
    line(colour, 0.032, [[x + side * size * 0.56, y - size * 0.2], [x + side * size * 0.32, y - size * 0.3], [x + side * size * 0.1, y - size * 0.18]], true);
    spot('rgba(196,66,44,0.35)', x + side * size * 0.5, y + size * 0.3, size * 0.15);
  });
  line(colour, 0.035, [[x, y - size * 0.14], [x - size * 0.07, y + size * 0.24], [x + size * 0.05, y + size * 0.27]]);
  line(colour, 0.045, [[x - size * 0.2, y + size * 0.5], [x, y + size * 0.6], [x + size * 0.2, y + size * 0.5]], true);
};
const rays = ({ shape }: Pen, fill: string, n: number, inner: number, outer: number, wide: number, from = 0) => times(n, (i) => {
  const a = from + (i / n) * Math.PI * 2;
  const at = (angle: number, r: number): At => [Math.cos(angle) * r, -0.06 + Math.sin(angle) * r];
  shape(fill, [at(a - wide, inner), at(a, outer), at(a + wide, inner)]);
});
const NAVY = '#1f2f57';
const SKY: Court = [
  // A star.
  (pen) => {
    const { spot, line } = pen;
    for (const [x, y] of [[-0.82, -0.78], [0.84, -0.6], [-0.86, 0.66], [0.78, 0.82]] as const) line(GOLD, 0.045, [[x - 0.09, y], [x + 0.09, y]]), line(GOLD, 0.045, [[x, y - 0.09], [x, y + 0.09]]);
    rays(pen, NAVY, 8, 0.36, 0.72, 0.3, Math.PI / 8);
    rays(pen, GOLD, 4, 0.36, 1, 0.55);
    spot('#f2c35e', 0, -0.06, 0.42);
    calm(pen, NAVY, 0, -0.1, 0.36);
  },
  // The moon.
  (pen) => {
    const { shape, spot, line } = pen;
    spot(NAVY, 0, -0.04, 0.86);
    for (const [x, y, r] of [[0.52, -0.4, 0.045], [0.66, 0.02, 0.03], [0.44, 0.38, 0.045], [0.3, -0.08, 0.025], [0.5, 0.18, 0.02]] as const) spot('#f2e3b4', x, y, r);
    shape('#f2e3b4', [[0.24, -0.86], [-0.3, -0.84], [-0.78, -0.4], [-0.78, 0.34], [-0.3, 0.78], [0.24, 0.8], [0.06, 0.62], [-0.06, 0.42], [0, 0.3], [-0.08, 0.2], [0.14, 0.04], [-0.04, -0.12], [-0.06, -0.4], [0.04, -0.66]], true);
    line(NAVY, 0.04, [[-0.34, -0.12], [-0.23, -0.05], [-0.1, -0.13]], true);
    line(NAVY, 0.035, [[-0.38, -0.27], [-0.22, -0.36], [-0.08, -0.28]], true);
    line(NAVY, 0.04, [[-0.16, 0.28], [-0.09, 0.3], [-0.02, 0.29]]);
    spot('rgba(196,66,44,0.35)', -0.34, 0.14, 0.11);
    crown(pen, -0.66, 0.24, 0.32, -0.16);
  },
  // The sun.
  (pen) => {
    const { spot } = pen;
    rays(pen, '#c2412b', 12, 0.5, 0.86, 0.17, Math.PI / 12);
    rays(pen, GOLD, 12, 0.5, 1.02, 0.2);
    spot('#d98d24', 0, -0.06, 0.58);
    spot('#f2c35e', 0, -0.06, 0.53);
    calm(pen, NAVY, 0, -0.06, 0.46);
    crown(pen, -0.48, 0.3, 0.38);
  },
];

const PUB: Court = [
  // A hare, just back from the fields.
  (pen, colour) => {
    const { shape, spot } = pen;
    dressed(pen, colour);
    both((side) => (shape('#a87a4a', [[side * 0.08, -0.4], [side * 0.14, -1.1], [side * 0.32, -1.16], [side * 0.36, -0.4]], true), shape('#e5bfa0', [[side * 0.16, -0.5], [side * 0.19, -0.96], [side * 0.27, -1], [side * 0.28, -0.5]], true)));
    shape('#b98a57', [[-0.3, -0.54], [0.3, -0.54], [0.52, -0.16], [0.36, 0.32], [0, 0.52], [-0.36, 0.32], [-0.52, -0.16]], true);
    both((side) => (eye(pen, side * 0.29, -0.14, 0.105, '#d99a3a'), shape('#f2e4c8', [[0, 0.16], [side * 0.18, 0.12], [side * 0.26, 0.3], [side * 0.1, 0.42], [0, 0.38]], true)));
    muzzle(pen, 0.14, '#7a4a3c', '#fff8ea');
    shape('#fff', [[-0.06, 0.34], [0.06, 0.34], [0.05, 0.45], [-0.05, 0.45]]);
    for (const [x, y] of [[0.44, -0.52], [0.56, -0.62], [0.6, -0.46]] as const) spot('#7fa04a', x, y, 0.085, 0.11, 0.4);
  },
  // A goose. Mind your ankles.
  (pen, colour) => {
    const { shape, spot, line } = pen;
    shape(colour, [[-0.98, 1.05], [-0.72, 0.7], [0.72, 0.7], [0.98, 1.05]]);
    shape('#f8f5ea', [[-0.3, -0.56], [0.28, -0.56], [0.36, -0.1], [0.24, 0.3], [0.46, 0.84], [-0.46, 0.84], [-0.26, 0.3], [-0.38, -0.1]], true);
    shape('#dcd8c8', [[-0.3, -0.1], [-0.2, 0.3], [-0.38, 0.78], [-0.26, 0.8], [-0.1, 0.3], [-0.2, -0.06]], true);
    shape('#e88a2c', [[0.04, -0.3], [0.44, -0.24], [0.86, -0.02], [0.8, 0.12], [0.36, 0.08], [0.06, 0.06]], true);
    line('#a85714', 0.03, [[0.16, -0.04], [0.74, 0.06]]);
    spot('#e88a2c', -0.06, -0.24, 0.125);
    eye(pen, -0.06, -0.24, 0.085);
    times(5, (i) => spot('#f0e2c4', -0.36 + i * 0.18, 0.74 + Math.sin((i / 4) * Math.PI) * 0.06, 0.12, 0.1));
    crown(pen, -0.48, 0.26, 0.38);
  },
  // And the badger whose pub it is.
  (pen, colour) => {
    const { shape, spot } = pen;
    dressed(pen, colour);
    both((side) => (spot('#2a2826', side * 0.48, -0.46, 0.15, 0.14), spot('#f3efe4', side * 0.5, -0.5, 0.08, 0.06)));
    shape('#8b8882', [[-0.46, -0.52], [0.46, -0.52], [0.7, -0.04], [0.44, 0.34], [-0.44, 0.34], [-0.7, -0.04]], true);
    shape('#f6f2e6', [[-0.4, -0.58], [0.4, -0.58], [0.52, -0.1], [0.26, 0.4], [0.12, 0.6], [-0.12, 0.6], [-0.26, 0.4], [-0.52, -0.1]], true);
    both((side) => {
      shape('#2a2826', [[side * 0.14, -0.58], [side * 0.38, -0.5], [side * 0.42, -0.08], [side * 0.2, 0.42], [side * 0.11, 0.4], [side * 0.1, 0]], true);
      spot('#f6f2e6', side * 0.25, -0.08, 0.05);
      spot('#14100d', side * 0.25, -0.08, 0.034);
    });
    spot('#1d1a18', 0, 0.44, 0.125, 0.09);
    spot('#6f6a66', -0.03, 0.41, 0.035, 0.02);
    crown(pen, -0.46, 0.3, 0.42);
  },
];

/** A pack with something on it. `dark` and `red` are its two colours, which always have to be easy to tell apart. */
export type Pack = {
  readonly paper: string;
  readonly dark: string;
  readonly red: string;
  /** What its king and the rest have on, for each colour. */
  readonly coats: readonly [dark: string, red: string];
  readonly tone: string;
  readonly pale: string;
  /** All over the back, in a tile of so many. */
  readonly tile: number;
  readonly pattern: (pen: Pen, pale: string) => void;
  readonly court: Court;
  /** Who's on the back, in the middle. */
  readonly motif: 0 | 1 | 2;
};

export const PACKS: Readonly<Record<string, Pack>> = {
  deep: {
    paper: '#f0f6f2', dark: '#173f52', red: '#d24f34', coats: ['#173f52', '#d24f34'], tone: '#174a5c', pale: '#8fc7c2', tile: 30, motif: 0, court: SEA,
    pattern: ({ line }, pale) => times(3, (i) => line(pale, 0.13, [[-1, i * 0.66 - 0.66], [-0.5, i * 0.66 - 1.12], [0.5, i * 0.66 - 0.2], [1, i * 0.66 - 0.66]], true)),
  },
  seaside: {
    paper: '#fff8e4', dark: '#1f5d84', red: '#d8432f', coats: ['#1f5d84', '#d8432f'], tone: '#f3e3b8', pale: '#d8553f', tile: 32, motif: 1, court: SEASIDE,
    pattern: ({ shape }, pale) => (shape(pale, [[-1, -1], [-0.42, -1], [-0.42, 1], [-1, 1]]), shape('#3f86a8', [[0.18, -1], [0.34, -1], [0.34, 1], [0.18, 1]])),
  },
  orbit: {
    paper: '#f3f1fb', dark: '#33307a', red: '#d8345f', coats: ['#33307a', '#d8345f'], tone: '#241f52', pale: '#f0dc7a', tile: 44, motif: 0, court: SPACE,
    pattern: ({ spot, shape, line }, pale) => {
      spot(pale, -0.6, -0.5, 0.09);
      spot('#9a92d8', 0.7, 0.7, 0.07);
      spot('#9a92d8', -0.2, 0.85, 0.05);
      shape(pale, [[0.3, -0.9], [0.37, -0.62], [0.65, -0.55], [0.37, -0.48], [0.3, -0.2], [0.23, -0.48], [-0.05, -0.55], [0.23, -0.62]]);
      spot('#e0708c', -0.45, 0.35, 0.22);
      line('#f6b8c4', 0.055, [[-0.82, 0.48], [-0.45, 0.42], [-0.08, 0.2]], true);
    },
  },
  midnight: {
    paper: '#271e38', dark: '#eee4cc', red: '#f0633c', coats: ['#5d4b86', '#b83b26'], tone: '#3a2a55', pale: '#f0883c', tile: 40, motif: 2, court: NIGHT,
    pattern: ({ shape, spot }, pale) => {
      shape(pale, [[-0.7, -0.5], [-0.5, -0.66], [-0.3, -0.52], [-0.24, -0.66], [-0.16, -0.66], [-0.1, -0.52], [0.1, -0.66], [0.3, -0.5], [0.06, -0.42], [-0.2, -0.18], [-0.46, -0.42]]);
      spot('#8a74b4', 0.55, 0.5, 0.28);
      spot('#3a2a55', 0.66, 0.43, 0.25);
      spot('#8a74b4', -0.5, 0.6, 0.05);
      spot('#8a74b4', 0.7, -0.75, 0.05);
    },
  },
  veg: {
    paper: '#fbf8e6', dark: '#2c5a33', red: '#c9422a', coats: ['#2c5a33', '#c9422a'], tone: '#3d6e3a', pale: '#a9cc82', tile: 36, motif: 0, court: VEG,
    pattern: ({ shape, line }, pale) => both((side) => (shape(pale, [[side * 0.06, side * 0.86], [side * 0.72, side * 0.66], [side * 0.86, side * 0.06], [side * 0.3, side * 0.2]], true), line('#3d6e3a', 0.06, [[side * 0.2, side * 0.72], [side * 0.66, side * 0.3]]))),
  },
  cats: {
    paper: '#fff6ee', dark: '#3a3a48', red: '#cf5340', coats: ['#4a5a7c', '#cf5340'], tone: '#e2a79a', pale: '#fff1e6', tile: 38, motif: 2, court: CATS,
    pattern: ({ spot }, pale) => both((side) => {
      spot(pale, side * 0.5, side * 0.5 + 0.12, 0.2, 0.16);
      for (const [x, y] of [[-0.23, -0.05], [-0.09, -0.2], [0.09, -0.2], [0.23, -0.05]] as const) spot(pale, side * 0.5 + x, side * 0.5 + y, 0.075, 0.095);
    }),
  },
  heavens: {
    paper: '#f8efd6', dark: '#1f2f57', red: '#b8332e', coats: [NAVY, '#b8332e'], tone: '#1f2f57', pale: '#e0b455', tile: 40, motif: 2, court: SKY,
    pattern: ({ shape, spot }, pale) => {
      shape(pale, Array.from({ length: 16 }, (_, i) => [Math.cos((i / 8) * Math.PI) * (i % 2 ? 0.2 : i % 4 ? 0.36 : 0.62), Math.sin((i / 8) * Math.PI) * (i % 2 ? 0.2 : i % 4 ? 0.36 : 0.62)] as const));
      both((a) => both((b) => spot(pale, a, b, 0.1)));
    },
  },
  brewery: {
    paper: '#faf2dc', dark: '#36291c', red: '#a8322a', coats: ['#3f5a3a', '#a8322a'], tone: '#7c2a22', pale: '#e5c87e', tile: 34, motif: 2, court: PUB,
    pattern: ({ shape, line }, pale) => {
      line(pale, 0.09, [[-1, -1], [1, 1]]);
      line(pale, 0.09, [[1, -1], [-1, 1]]);
      shape('#7c2a22', [[-0.44, -0.62], [0.44, -0.62], [0.44, 0.1], [0, 0.72], [-0.44, 0.1]]);
      for (const [y, wide] of [[-0.44, 0.34], [-0.16, 0.36], [0.12, 0.28]] as const) for (const x of [-1, 0, 1]) shape(pale, [[x * wide * 0.6 - 0.16, y - 0.06], [x * wide * 0.6, y - 0.16], [x * wide * 0.6 + 0.16, y - 0.06], [x * wide * 0.6, y + 0.24]]);
      shape(pale, [[-0.1, 0.34], [0.1, 0.34], [0, 0.6]]);
    },
  },
};
