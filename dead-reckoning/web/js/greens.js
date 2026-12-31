// The green parts of the map: parks, commons, woods, cemeteries and fields, as they really are, and how big. Read out of the same
// tiles the map's drawn from. George: "since the map seems to be able to recognise parkland in green, it would be cool to implement
// hunting… with bigger green areas having more opportunities".
import { get, json } from './net.js';
import { toLL, toM } from './geo.js';

const C = 20, HA = C * C / 1e4, N = 2 ** 14, WET = 9, KIND = { g: 1, p: 1, w: 2, c: 3, f: 4, a: 5 }, WHAT = ['', 'park', 'wood', 'graves', 'field', 'plots'], words = new TextDecoder();
let map = null;                                                       // the last one worked out: { x0, y0, w, own: which green each square's in, list }

// Just the shapes on the land layer and the water, as places in metres
function shapes(buf, tx, ty) {
  let i = 0; const out = [], v = () => { let n = 0, m = 1, c; do { c = buf[i++]; n += (c & 127) * m; m *= 128; } while (c > 127); return n; }, d = q => q % 2 ? -(q + 1) / 2 : q / 2;
  const each = (end, fn) => { while (i < end) { const t = v(), f = Math.floor(t / 8), w = t & 7; if (w === 2) { const l = v(), e = i + l; fn(f, e); i = e; } else if (w === 0) fn(f, null, v()); else i += w === 1 ? 8 : 4; } }, str = e => { const s = words.decode(buf.subarray(i, e)); i = e; return s; };
  each(buf.length, (f, e) => {
    if (f !== 3) return; let name = '', size = 4096; const keys = [], vals = [], feats = [];
    each(e, (f2, e2, c2) => { if (f2 === 1) name = str(e2); else if (f2 === 3) keys.push(str(e2)); else if (f2 === 5) size = c2; else if (f2 === 4) { let x = ''; each(e2, (a, b) => { if (b) x = str(b); }); vals.push(x); } else if (f2 === 2) { const q = { tags: [] }; each(e2, (a, b) => { if (a === 2) while (i < b) q.tags.push(v()); else if (a === 4) { q.at = i; q.to = b; } }); feats.push(q); } });
    if (name !== 'land' && name !== 'water') return; const keep = i;
    for (const q of feats) {
      let c = name === 'water' ? WET : 0; for (let k = 0; c !== WET && k < q.tags.length; k += 2) if (keys[q.tags[k]] === 'c') c = KIND[vals[q.tags[k + 1]]] || 0; if (!c) continue;
      i = q.at; let x = 0, y = 0, ring = null; const parts = []; while (i < q.to) { const n = v(), what = n & 7, many = Math.floor(n / 8); if (what === 7) continue; for (let k = 0; k < many; k++) { x += d(v()); y += d(v()); if (what === 1) parts.push(ring = []); ring.push(toM((tx + x / size) / N * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * (ty + y / size) / N))) * 180 / Math.PI)); } }
      out.push({ c, parts });
    }
    i = keep;
  });
  return out;
}

// Every green within reach of somewhere, biggest first. `x, y` is where you'd go in: well inside it, on the side you're coming from
export async function greens(x, y, reach = 2600) {
  const [a, b] = toLL(x - reach, y + reach), [c, d] = toLL(x + reach, y - reach), tx = l => Math.floor((l + 180) / 360 * N), ty = l => Math.floor((1 - Math.asinh(Math.tan(l * Math.PI / 180)) / Math.PI) / 2 * N), jobs = [];
  for (let i = tx(a); i <= tx(c); i++) for (let j = ty(b); j <= ty(d); j++) jobs.push(get(`t/14/${i}/${j}.pbf.gz`).then(buf => buf ? shapes(new Uint8Array(buf), i, j) : []));
  const [names, ...lots] = await Promise.all([json('labels').then(w => w.parks).catch(() => []), ...jobs]), w = Math.ceil(reach / C) * 2, x0 = Math.round(x / C) - w / 2, y0 = Math.round(y / C) - w / 2, cell = new Uint8Array(w * w);
  for (const { c, parts } of lots.flat()) {                          // a row of squares at a time
    if (c === WET) continue;
    let lo = Infinity, hi = -Infinity; for (const r of parts) for (const p of r) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let j = Math.max(0, Math.ceil(lo / C - .5) - y0); j <= Math.min(w - 1, Math.floor(hi / C - .5) - y0); j++) {
      const Y = (j + y0 + .5) * C, at = []; for (const r of parts) for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const [p, q] = r[i], [s, t] = r[k]; if (q > Y !== t > Y) at.push((s - p) * (Y - q) / (t - q) + p); }
      at.sort((m, n) => m - n); for (let k = 0; k + 1 < at.length; k += 2) for (let i = Math.max(0, Math.ceil(at[k] / C - .5) - x0); i <= Math.min(w - 1, Math.floor(at[k + 1] / C - .5) - x0); i++) if (c !== 1 || !cell[j * w + i]) cell[j * w + i] = c;
    }
  }
  // Squares that touch are one place. Only the ones with green all round them count as being in it, so verges and front lawns don't
  const own = new Int16Array(w * w), deep = k => { const i = k % w, j = k / w | 0; if (!cell[k] || i < 1 || j < 1 || i > w - 2 || j > w - 2) return false; for (const m of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) if (!cell[k + m]) return false; return true; }, list = [], P = k => [(k % w + x0 + .5) * C, ((k / w | 0) + y0 + .5) * C];
  for (let s = 0; s < w * w; s++) {
    if (!cell[s] || own[s]) continue; const id = list.length + 1, all = [s], n = [0, 0, 0, 0, 0, 0]; own[s] = id;
    for (let q = 0; q < all.length; q++) { const k = all[q], i = k % w; n[cell[k]]++; for (const m of [i ? k - 1 : -1, i < w - 1 ? k + 1 : -1, k - w, k + w]) if (m >= 0 && m < w * w && cell[m] && !own[m]) { own[m] = id; all.push(m); } }
    const in_ = all.filter(deep), away = k => { const [p, q] = P(k); return Math.hypot(p - x, q - y); }, o = { n: id, ha: all.length * HA, what: WHAT[n.indexOf(Math.max(...n))], in: in_.length, name: '', size: 0 }; list.push(o); if (in_.length < 4) continue;
    const at = in_.reduce((m, k) => away(k) < away(m) ? k : m), [X, Y] = P(at), near = in_.filter(k => { const [p, q] = P(k); return Math.hypot(p - X, q - Y) < 230; }), spots = [[X, Y]];
    while (spots.length < 9) { let best = null, far = 28; for (const k of near) { const p = P(k), d = Math.min(...spots.map(s => Math.hypot(s[0] - p[0], s[1] - p[1]))); if (d > far) { far = d; best = p; } } if (!best) break; spots.push(best); }
    Object.assign(o, { x: X, y: Y, id: Math.round(X) * 65536 + Math.round(Y), spots, away: Math.hypot(X - x, Y - y) });
  }
  for (const [name, px, py, r] of names) { const i = Math.round(px / C - .5) - x0, j = Math.round(py / C - .5) - y0; let o = null; for (const [m, n] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + m >= 0 && j + n >= 0 && i + m < w && j + n < w) o ||= list[own[(j + n) * w + i + m] - 1]; if (o && r > o.size) { o.name = name; o.size = r; o.ha = Math.max(o.ha, r); } }
  // Where there's water beside the parts they walk about in, so nobody's told there's a pond when there isn't
  for (const { c, parts } of lots.flat()) if (c === WET) for (const r of parts) for (const [px, py] of r) { const i = Math.floor(px / C) - x0, j = Math.floor(py / C) - y0; let o = null; for (const [m, n] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + m >= 0 && j + n >= 0 && i + m < w && j + n < w) o ||= list[own[(j + n) * w + i + m] - 1]; if (o?.spots?.some(s => Math.hypot(s[0] - px, s[1] - py) < 130) && !((o.water ||= []).length > 5 || o.water.some(s => Math.hypot(s[0] - px, s[1] - py) < 60))) o.water.push([Math.round(px), Math.round(py)]); }
  const good = list.filter(o => o.in >= 4 && o.ha >= .8); map = { x0, y0, w, own, by: new Map(good.map(o => [o.n, o])) }; return good.map(({ n, in: _, size, ...o }) => ({ ...o, ha: Math.round(o.ha * 10) / 10 })).sort((p, q) => q.ha - p.ha);
}
// Which one this spot's in: 0 if it isn't grass, or -1 if it is and there's too little of it for anything to live on
export const lies = (x, y) => { if (!map) return null; const i = Math.floor(x / C) - map.x0, j = Math.floor(y / C) - map.y0; return i >= 0 && j >= 0 && i < map.w && j < map.w && map.by.get(map.own[j * map.w + i]) || null; };      // the whole of it: what sort, what it's called, and where there's water
export function green(x, y) { if (!map) return 0; const i = Math.floor(x / C) - map.x0, j = Math.floor(y / C) - map.y0; return i >= 0 && j >= 0 && i < map.w && j < map.w && map.own[j * map.w + i] ? map.by.get(map.own[j * map.w + i])?.id || -1 : 0; }
