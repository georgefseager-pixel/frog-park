/** Shapes and words on a canvas. */
import type { Ctx } from './paint';

export const SERIF = 'Georgia, serif';
export const SANS = 'Helvetica, Arial, sans-serif';
export const LOUD = 'Impact, "Arial Narrow Bold", "Helvetica Neue", sans-serif';

export const fill = (ctx: Ctx, colour: string, points: readonly (readonly [number, number])[]) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
};
export const disc = (ctx: Ctx, colour: string, x: number, y: number, rx: number, ry = rx, turn = 0) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, 7);
  ctx.fill();
};
export const stroke = (ctx: Ctx, colour: string, wide: number, points: readonly (readonly [number, number])[]) => {
  ctx.strokeStyle = colour;
  ctx.lineWidth = wide;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
/** Words, squeezed to fit, with an edge round them if they're given one. */
export const say = (ctx: Ctx, words: string, x: number, y: number, size: number, colour: string, { font = LOUD, wide = 999, edge, lean = 0, slant = false }: { font?: string; wide?: number; edge?: string; lean?: number; slant?: boolean } = {}) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${slant ? 'italic' : 'bold'} ${size}px ${font}`;
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = size * 0.2;
    ctx.lineJoin = 'round';
    ctx.strokeText(words, 0, 0, wide);
  }
  ctx.fillStyle = colour;
  ctx.fillText(words, 0, 0, wide);
  ctx.restore();
};
/** Lines going out from a point, as when something's just gone off. */
export const burst = (ctx: Ctx, x: number, y: number, r: number, n: number, a: string, b: string) => {
  for (let i = 0; i < n * 2; i++) {
    ctx.fillStyle = i % 2 ? a : b;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, (i / n) * Math.PI, ((i + 1) / n) * Math.PI);
    ctx.fill();
  }
};
export const star = (ctx: Ctx, colour: string, x: number, y: number, r: number, n = 9, deep = 0.62) =>
  fill(ctx, colour, Array.from({ length: n * 2 }, (_, i) => [x + Math.sin((i / n) * Math.PI) * r * (i % 2 ? deep : 1), y - Math.cos((i / n) * Math.PI) * r * (i % 2 ? deep : 1)] as const));
