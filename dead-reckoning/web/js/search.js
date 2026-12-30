// Search: areas, stations, streets, named buildings and postcodes, all on the phone.
import { json } from './net.js';
import { KINDS } from './kinds.js';
import { idToM } from './geo.js';

const flat = s => (/[^\x00-\x7f]/.test(s) ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s).toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const TYPE = { area: 0, station: .15, street: .35, place: .45 };
let index = null;
export const warm = () => { json('postcodes').catch(() => {}); ready().catch(() => {}); };

export const ready = () => index ||= json('search-2').then(d => {
  const list = [], where = d.where.map(flat);
  const add = (type, n, sub, w, x, y, id, kind) => list.push({ type, n, sub, key: flat(n), w, x, y, id, kind });
  for (const [n, , x, y] of d.areas) add('area', n, 'Area', '', x, y);
  for (const [n, x, y] of d.stations) add('station', n, 'Station', '', x, y);
  for (const [n, x, y, w] of d.streets) add('street', n, d.where[w], where[w], x, y);
  for (const [n, id, t, w] of d.places) add('place', n, `${d.what[t]}, ${d.where[w]}`, where[w] + ' ' + flat(d.what[t]), ...idToM(id), id, KINDS[d.kind[t]]);
  return list;
}).catch(e => { index = null; throw e; });

export async function search(q, [cx, cy], max = 40) {
  const post = await postcode(q), list = await ready(), k = flat(q);
  if (!k) return post;
  const words = k.split(' '), found = [];
  next: for (const it of list) {
    let s;
    if (it.key === k) s = 0;
    else if (it.key.startsWith(k)) s = 1;
    else {
      s = 2; let any = false;
      for (const w of words) {
        const a = it.key.indexOf(w);
        if (a >= 0) { any = true; if (a && it.key[a - 1] !== ' ') { if (w.length < 3) continue next; s += .5; } }
        else if (it.w && (' ' + it.w).includes(' ' + w)) s += .1;
        else continue next;
      }
      if (!any) { if (it.type !== 'place') continue; s += 1; }        // "pub brixton": nothing in the name, all in the description
    }
    found.push([s + TYPE[it.type] + Math.min(Math.hypot(it.x - cx, it.y - cy) / 40000, 1) * .5, it]);
  }
  return post.concat(found.sort((a, b) => a[0] - b[0]).slice(0, max).map(f => f[1]));
}

async function postcode(q) {
  const m = q.trim().toUpperCase().match(/^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{0,2})?$/) || q.trim().toUpperCase().match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
  if (!m) return [];
  const all = await json('postcodes');
  let [, out, inn] = m;
  const full = q.toUpperCase().replace(/\s/g, '').match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/); if (full) [, out, inn] = full;
  if (!all[out]) return [];
  const [codes, places] = all[out].split('|'), at = places.split(','), u = [];
  for (let i = 0; i < codes.length / 3; i++) u.push([codes.slice(i * 3, i * 3 + 3), at[i * 2] * 10, at[i * 2 + 1] * 10]);
  const mid = v => [1, 2].map(i => v.reduce((s, r) => s + r[i], 0) / v.length);
  const row = (n, sub, [x, y]) => ({ type: 'area', n, sub, x, y });
  if (!inn) return [row(out, 'Postcode district', mid(u))];
  const hit = u.find(r => r[0] === inn); if (hit) return [row(`${out} ${inn}`, 'Postcode', hit.slice(1))];
  const near = u.filter(r => r[0].startsWith(inn)); if (inn.length < 3 && near.length) return near.slice(0, 6).map(r => row(`${out} ${r[0]}`, 'Postcode', r.slice(1)));
  const sector = u.filter(r => r[0][0] === inn[0]);
  return [sector.length ? row(`${out} ${inn}`, 'Not listed, but this is close', mid(sector)) : row(out, `${out} ${inn} isn’t listed. This is the middle of ${out}`, mid(u))];
}

const FUN = new Set(['Pub', 'Church', 'School', 'Supermarket', 'Warehouse', 'Fire station', 'Library', 'Hotel', 'Museum', 'Police station', 'Theatre', 'Garage', 'DIY store', 'Brewery', 'Station', 'Castle', 'Stadium', 'Town hall', 'Hospital', 'Farm shop', 'Garden centre', 'Department store', 'Cinema']);
export async function lucky() {
  const list = (await ready()).filter(i => i.type === 'place' && FUN.has(i.sub.split(',')[0]));
  const kinds = [...new Set(list.map(i => i.sub.split(',')[0]))], k = kinds[Math.random() * kinds.length | 0], of = list.filter(i => i.sub.startsWith(k + ','));
  return of[Math.random() * of.length | 0];
}
