// Draws a chapter's pictures on one sheet, so they can be looked at.
//   node pixel-clear/tools/art/sheet.mjs <chapter> <out.png> [--zoom=8] [--cols=6] [--only=1-6,9,name] [--grid]
// Prints each picture's number, name and how many pixels of each colour it has.

import { writeFileSync } from 'node:fs';
import zlib from 'node:zlib';
import { chapterArt, counts } from './index.mjs';

const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };

function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]), crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const args = process.argv.slice(2), flag = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const [chapter, out] = args.filter((a) => !a.startsWith('--'));
if (!chapter || !out) { console.error('usage: node sheet.mjs <chapter> <out.png> [--zoom=8] [--cols=6] [--only=a,b] [--grid]'); process.exit(1); }
let art = (await chapterArt(chapter)).map((a, i) => ({ ...a, i: i + 1 }));
const only = flag('only', '');
if (only) {
  const want = new Set();
  for (const part of only.split(',')) {
    const m = part.match(/^(\d+)-(\d+)$/);
    if (m) for (let i = +m[1]; i <= +m[2]; i++) want.add(String(i)); else want.add(part);
  }
  art = art.filter((a) => want.has(a.name) || want.has(String(a.i)));
}
const zoom = +flag('zoom', 8), cols = Math.min(+flag('cols', 6), art.length), grid = args.includes('--grid');
const size = Math.max(...art.map((a) => a.picture.length)), tile = size * zoom, pad = 12, top = 14;
const W = cols * (tile + pad) + pad, H = Math.ceil(art.length / cols) * (tile + pad + top) + pad;
const rgb = Buffer.alloc(W * H * 3, 0x34);
const put = (x, y, r, g, b) => { if (x >= 0 && y >= 0 && x < W && y < H) { const o = (y * W + x) * 3; rgb[o] = r; rgb[o + 1] = g; rgb[o + 2] = b; } };
art.forEach((a, n) => {
  const ox = pad + (n % cols) * (tile + pad), oy = pad + top + Math.floor(n / cols) * (tile + pad + top);
  [...String(a.i)].forEach((d, k) => [...FONT[d]].forEach((on, j) => { if (on === '1') for (let s = 0; s < 4; s++) put(ox + k * 8 + (j % 3) * 2 + (s % 2), oy - 12 + Math.floor(j / 3) * 2 + (s >> 1), 255, 255, 255); }));
  a.picture.forEach((row, y) => [...row].forEach((c, x) => {
    const hex = a.palette[c], r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    for (let yy = 0; yy < zoom; yy++) for (let xx = 0; xx < zoom; xx++) {
      const line = grid && (xx === zoom - 1 || yy === zoom - 1);
      put(ox + x * zoom + xx, oy + y * zoom + yy, line ? r * 0.8 : r, line ? g * 0.8 : g, line ? b * 0.8 : b);
    }
  }));
  const n2 = counts(a.picture), list = Object.keys(n2).sort((p, q) => n2[q] - n2[p]);
  const small = list.filter((c) => n2[c] < 5);
  const share = Math.round((n2[list[0]] / (a.picture.length * a.picture[0].length)) * 100);
  console.log(`${String(a.i).padStart(2)} ${a.name.padEnd(18)} ${a.picture[0].length}x${a.picture.length}  ${String(list.length).padStart(2)} colours  ${list.map((c) => c + n2[c]).join(' ')}` +
    `${small.length ? `   <- under 5 pixels of ${small.join(', ')}` : ''}${share > 55 ? `   <- ${list[0]} is ${share}% of the picture` : ''}`);
});
writeFileSync(out, png(W, H, rgb));
console.log(`${art.length} pictures -> ${out} (${W}x${H})`);
