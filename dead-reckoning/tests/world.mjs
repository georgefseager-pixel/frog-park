// Lets the game's own code run without a browser: map files from disk, and buildings read straight out of the tiles.
import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const web = new URL('../web/', import.meta.url), nativeFetch = globalThis.fetch;
globalThis.fetch = async u => { const s = String(u); if (!s.startsWith('file:')) return nativeFetch(u); const p = fileURLToPath(s); return fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response('', { status: 404 }); };
export const { read, site } = await import(new URL('js/building.js', web)); export const { toM, idToM } = await import(new URL('js/geo.js', web));
export const streets = await import(new URL('js/streets.js', web)); export const crowds = await import(new URL('js/crowd.js', web)); export const sim = await import(new URL('js/game/sim.js', web)); export const stock = await import(new URL('js/game/stock.js', web));
export const ground = await import(new URL('js/ground.js', web)); export const holding = await import(new URL('js/game/hold.js', web)); export const dead = await import(new URL('js/game/dead.js', web));
await crowds.ready(); sim.setup(crowds.crowd);

function buildings(buf) {                                          // just enough of the vector tile format to get ids and facts
  let i = 0; const dv = new DataView(buf.buffer, buf.byteOffset), v = () => { let n = 0, m = 1, c; do { c = buf[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n; };
  const each = (end, fn) => { while (i < end) { const t = v(), f = t >> 3, w = t & 7; if (w === 2) { const l = v(), e = i + l; fn(f, e); i = e; } else if (w === 0) fn(f, null, v()); else if (w === 1) { fn(f, null, dv.getFloat64(i, true)); i += 8; } else { fn(f, null, dv.getFloat32(i, true)); i += 4; } } };
  const str = e => { const s = buf.toString('utf8', i, e); i = e; return s; }, out = [];
  each(buf.length, (f, e) => { if (f !== 3) return; let name = ''; const keys = [], vals = [], feats = [];
    each(e, (f2, e2) => { if (f2 === 1) name = str(e2); else if (f2 === 3) keys.push(str(e2)); else if (f2 === 4) { let x; each(e2, (a, b, c) => { x = b !== null && b !== undefined ? str(b) : a === 6 ? (c % 2 ? -(c + 1) / 2 : c / 2) : c; }); vals.push(x); } else if (f2 === 2) { const q = { tags: [] }; each(e2, (a, b, c) => { if (a === 1) q.id = c; else if (a === 2) while (i < b) q.tags.push(v()); }); feats.push(q); } });
    if (name === 'bld') for (const q of feats) { const p = {}; for (let k = 0; k < q.tags.length; k += 2) p[keys[q.tags[k]]] = vals[q.tags[k + 1]]; out.push([q.id, p]); } });
  return out;
}
export function around(lng, lat, reach = 1300) {
  const n = 2 ** 14, tx = l => (l + 180) / 360 * n, ty = a => (1 - Math.asinh(Math.tan(a * Math.PI / 180)) / Math.PI) / 2 * n, dx = reach / 69299.5, dy = reach / 111250, [X, Y] = toM(lng, lat), all = new Map();
  for (let x = Math.floor(tx(lng - dx)); x <= tx(lng + dx); x++) for (let y = Math.floor(ty(lat + dy)); y <= ty(lat - dy); y++) { const f = fileURLToPath(new URL(`map/1/t/14/${x}/${y}.pbf.gz`, web)); if (fs.existsSync(f)) for (const [id, p] of buildings(zlib.gunzipSync(fs.readFileSync(f)))) if (!all.has(id)) all.set(id, read(id, p)); }
  return [...all.values()].map(b => ({ ...b, away: Math.hypot(b.x - X, b.y - Y) })).filter(b => b.away < reach).sort((a, b) => a.away - b.away);
}
