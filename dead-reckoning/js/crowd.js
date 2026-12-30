// How many people were about before it happened. The busier a place was, the worse it is now.
import { json } from './net.js';
import { toLL } from './geo.js';

let grid = null;
export const ready = () => json('crowd-1').then(d => { const s = atob(d.data), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); grid = { ...d, a }; });

export function crowd(x, y) {                                      // 0 to 1, smoothed between squares
  if (!grid) return .3;
  const { w, h, size, a } = grid, u = x / size - .5, v = y / size - .5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
  const g = (c, r) => c < 0 || r < 0 || c >= w || r >= h ? 0 : a[r * w + c];
  return ((g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t) / 255;
}

// A picture of the danger for the map: `at(x, y)` gives 0 to 1
export function picture(at) {
  const { w, h, size } = grid, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
  for (let r = 0; r < h; r++) for (let i = 0; i < w; i++) { const o = ((h - 1 - r) * w + i) * 4, d = at((i + .5) * size, (r + .5) * size); im.data[o] = 176; im.data[o + 1] = 28; im.data[o + 2] = 18; im.data[o + 3] = Math.max(0, Math.min(1, (d - .2) / .55)) ** 1.25 * 225; }
  g.putImageData(im, 0, 0);
  return { url: c.toDataURL(), coordinates: [toLL(0, h * size), toLL(w * size, h * size), toLL(w * size, 0), toLL(0, 0)] };
}
