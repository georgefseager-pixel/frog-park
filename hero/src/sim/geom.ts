import type { Rect } from './level';
/** Fraction along the segment (0..1) where it enters the box, or Infinity. */
export function segBox(x: number, y: number, dx: number, dy: number, b: Rect): number {
  let t0 = 0, t1 = 1;
  if (dx === 0) { if (x < b.x0 || x > b.x1) return Infinity; }
  else {
    let a = (b.x0 - x) / dx, c = (b.x1 - x) / dx; if (a > c) { const s = a; a = c; c = s; }
    if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return Infinity;
  }
  if (dy === 0) { if (y < b.y0 || y > b.y1) return Infinity; }
  else {
    let a = (b.y0 - y) / dy, c = (b.y1 - y) / dy; if (a > c) { const s = a; a = c; c = s; }
    if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return Infinity;
  }
  return t0;
}
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const toward = (v: number, to: number, by: number) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
