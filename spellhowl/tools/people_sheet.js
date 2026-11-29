#!/usr/bin/env node
/* Contact sheet of overworld people at a given scale: node tools/people_sheet.js out.png [scale] */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..');
global.SH = {};
for (const f of ['src/palette.js', 'src/world/people.js']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const out = process.argv[2] || 'people.png', S = +(process.argv[3] || 6);
const looks = Object.keys(SH.people.LOOKS);
const cells = [];
for (const lk of looks) { const fr = SH.people.build(lk); for (const d of ['down', 'up', 'left', 'right']) for (const i of [0, 1, 3]) cells.push(fr[d][i]); }
const cols = 12, cw = 18, ch = 23;
const W = cols * cw * S, H = Math.ceil(cells.length / cols) * ch * S;
const img = Buffer.alloc(W * H * 4); const bg = SH.pal.RGB[SH.pal.IDX.snow2];
for (let i = 0; i < W * H; i++) { img[i * 4] = bg[0]; img[i * 4 + 1] = bg[1]; img[i * 4 + 2] = bg[2]; img[i * 4 + 3] = 255; }
cells.forEach((f, n) => { const ox = (n % cols) * cw + 1, oy = Math.floor(n / cols) * ch + 1;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const v = f.px[y * f.w + x]; if (!v) continue; const c = SH.pal.RGB[v];
    for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) { const i = (((oy + y) * S + a) * W + (ox + x) * S + b) * 4; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2]; } } });
function crc32(b) { let c, r = 0xffffffff; for (let n = 0; n < b.length; n++) { c = (r ^ b[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; r = (r >>> 8) ^ c; } return (r ^ 0xffffffff) >>> 0; }
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) img.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('people sheet ->', out, looks.join(', '));
