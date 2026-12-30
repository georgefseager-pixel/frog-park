// Reads buildings straight out of the map tiles, for when the game needs to know what's nearby without it being on screen.
import { get } from './net.js';
import { read } from './building.js';
import { toLL, toM } from './geo.js';

const words = new TextDecoder();
export function buildings(buf) {                                     // just enough of the vector tile format to get ids and facts
  let i = 0; const dv = new DataView(buf.buffer, buf.byteOffset), v = () => { let n = 0, m = 1, c; do { c = buf[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n; };
  const each = (end, fn) => { while (i < end) { const t = v(), f = Math.floor(t / 8), w = t & 7; if (w === 2) { const l = v(), e = i + l; fn(f, e); i = e; } else if (w === 0) fn(f, null, v()); else if (w === 1) { fn(f, null, dv.getFloat64(i, true)); i += 8; } else { fn(f, null, dv.getFloat32(i, true)); i += 4; } } };
  const str = e => { const s = words.decode(buf.subarray(i, e)); i = e; return s; }, out = [];
  each(buf.length, (f, e) => {
    if (f !== 3) return; let name = ''; const keys = [], vals = [], feats = [];
    each(e, (f2, e2) => {
      if (f2 === 1) name = str(e2); else if (f2 === 3) keys.push(str(e2));
      else if (f2 === 4) { let x; each(e2, (a, b, c) => { x = b !== null && b !== undefined ? str(b) : a === 6 ? (c % 2 ? -(c + 1) / 2 : c / 2) : c; }); vals.push(x); }
      else if (f2 === 2) { const q = { tags: [] }; each(e2, (a, b, c) => { if (a === 1) q.id = c; else if (a === 2) while (i < b) q.tags.push(v()); }); feats.push(q); }
    });
    if (name === 'bld') for (const q of feats) { const p = {}; for (let k = 0; k < q.tags.length; k += 2) p[keys[q.tags[k]]] = vals[q.tags[k + 1]]; out.push([q.id, p]); }
  });
  return out;
}
export async function around(x, y, reach) {
  const n = 2 ** 14, [a, b] = toLL(x - reach, y + reach), [c, d] = toLL(x + reach, y - reach), tx = l => Math.floor((l + 180) / 360 * n), ty = l => Math.floor((1 - Math.asinh(Math.tan(l * Math.PI / 180)) / Math.PI) / 2 * n), all = new Map(), jobs = [];
  for (let i = tx(a); i <= tx(c); i++) for (let j = ty(b); j <= ty(d); j++) jobs.push(get(`t/14/${i}/${j}.pbf.gz`).then(buf => { if (buf) for (const [id, p] of buildings(new Uint8Array(buf))) if (!all.has(id)) all.set(id, read(id, p)); }));
  await Promise.all(jobs); return [...all.values()].map(q => ({ ...q, away: Math.hypot(q.x - x, q.y - y) })).filter(q => q.away < reach).sort((p, q) => p.away - q.away);
}

// The shape of one building, in metres, from the tile it's in
export async function outline(id) {
  const [x, y] = [Math.floor(id / 65536), id % 65536], n = 2 ** 14, [lng, lat] = toLL(x, y), tx = Math.floor((lng + 180) / 360 * n), ty = Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n), raw = await get(`t/14/${tx}/${ty}.pbf.gz`); if (!raw) return null;
  const buf = new Uint8Array(raw); let i = 0; const v = () => { let k = 0, m = 1, c; do { c = buf[i++]; k += (c & 127) * m; m *= 128; } while (c > 127); return k; }, each = (end, fn) => { while (i < end) { const t = v(), f = Math.floor(t / 8), w = t & 7; if (w === 2) { const l = v(), e = i + l; fn(f, e); i = e; } else if (w === 0) fn(f, null, v()); else i += w === 1 ? 8 : 4; } };
  let best = null; each(buf.length, (f, e) => {
    if (f !== 3) return; let name = '', size = 4096; const hits = [];
    each(e, (f2, e2, c2) => { if (f2 === 1) name = words.decode(buf.subarray(i, e2)); else if (f2 === 5) size = c2; else if (f2 === 2) { let q = 0, at = 0, to = 0; each(e2, (a, b, c) => { if (a === 1) q = c; else if (a === 4) { at = i; to = b; } }); if (q === id) hits.push([at, to]); } });
    if (name !== 'bld') return; const keep = i;
    for (const [a, b] of hits) { i = a; let cx = 0, cy = 0, ring = []; while (i < b) { const c = v(), what = c & 7, many = Math.floor(c / 8); if (what === 7) { if (!best || size_(ring) > size_(best)) best = ring; ring = []; continue; } for (let k = 0; k < many; k++) { const d = q => q % 2 ? -(q + 1) / 2 : q / 2; cx += d(v()); cy += d(v()); if (what === 1) ring = []; const gx = (tx + cx / size) / n * 360 - 180, gy = Math.atan(Math.sinh(Math.PI * (1 - 2 * (ty + cy / size) / n))) * 180 / Math.PI; ring.push(toM(gx, gy)); } } }
    i = keep;
  });
  return best;
}
const size_ = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
