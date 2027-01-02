/** How cloth is made, painted close to. */
import { between, type Rng } from '../rng';
import type { Ctx } from './paint';

/** Rows of little V stitches. `colour` is asked for each stitch by column and row. */
export function knit(ctx: Ctx, rng: Rng, cols: number, rows: number, colour: (col: number, row: number) => string) {
  const { width, height } = ctx.canvas;
  const w = width / cols;
  const h = height / rows;
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * w;
      const y = row * h;
      ctx.fillStyle = colour(col, row);
      ctx.fillRect(x, y - h, w + 1, h + 1);
      ctx.strokeStyle = `rgba(20,16,12,${between(rng, 0.2, 0.34)})`;
      ctx.lineWidth = Math.max(1, w * 0.13);
      ctx.beginPath();
      ctx.moveTo(x, y - h * 1.1);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + w, y - h * 1.1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,232,0.13)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, y - h * 1.0);
      ctx.lineTo(x + w * 0.5, y - h * 0.34);
      ctx.lineTo(x + w * 0.75, y - h * 1.0);
      ctx.stroke();
    }
  }
}

export function weave(ctx: Ctx, rng: Rng, alpha: number) {
  const { width, height } = ctx.canvas;
  for (let x = 0; x < width; x += 3) {
    ctx.fillStyle = `rgba(30,24,18,${alpha * rng()})`;
    ctx.fillRect(x, 0, 1.4, height);
  }
  for (let y = 0; y < height; y += 3) {
    ctx.fillStyle = `rgba(255,250,238,${alpha * rng()})`;
    ctx.fillRect(0, y, width, 1.4);
  }
}
