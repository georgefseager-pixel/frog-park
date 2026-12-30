// Reads buildings straight out of the map tiles, for when the game needs to know what's nearby without it being on screen.
import { get } from './net.js';
import { read } from './building.js';
import { toLL } from './geo.js';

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
