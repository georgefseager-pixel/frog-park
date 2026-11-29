#!/usr/bin/env node
/* Render sprite frames to a PNG contact sheet (no browser needed) for fast art iteration.
 *   node tools/sheet.js wolf out.png [scale] [frame,frame,...]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
global.SH = {};
const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
['src/palette.js', 'src/sprites/rig.js', 'src/sprites/wolf.js', 'src/sprites/hero.js', 'src/sprites/wight.js', 'src/sprites/wyrm.js']
  .forEach((f) => { if (fs.existsSync(path.join(ROOT, f))) load(f); });

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function png(w, h, rgba) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const [name, out = '/tmp/sheet.png', scaleArg = '4', only] = process.argv.slice(2);
const spr = SH.sprites[name];
const frames = spr.build();
const keys = only ? only.split(',') : spr.ORDER.filter((k) => frames[k]);
const scale = +scaleArg;
const cols = Math.min(keys.length, +(process.env.COLS || 4));
const fw = frames[keys[0]].w, fh = frames[keys[0]].h, pad = 2;
const W = cols * (fw + pad) * scale, Hh = Math.ceil(keys.length / cols) * (fh + pad) * scale;
const img = new Uint8ClampedArray(W * Hh * 4);
const bg = SH.pal.RGB[SH.pal.IDX[process.env.BG || 'night2']];
for (let i = 0; i < W * Hh; i++) { img[i * 4] = bg[0]; img[i * 4 + 1] = bg[1]; img[i * 4 + 2] = bg[2]; img[i * 4 + 3] = 255; }
keys.forEach((k, n) => {
  const f = frames[k];
  const ox = (n % cols) * (fw + pad) * scale, oy = Math.floor(n / cols) * (fh + pad) * scale;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const v = f.px[y * f.w + x];
    if (!v) continue;
    const c = SH.pal.RGB[v];
    for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
      const i = ((oy + y * scale + sy) * W + ox + x * scale + sx) * 4;
      img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2];
    }
  }
});
fs.writeFileSync(out, png(W, Hh, img));
const used = SH.rig.colorsUsed(keys.map((k) => frames[k]));
console.log(`${name}: ${keys.length} frames ${fw}x${fh}, ${used.size} colours -> ${out}`);
