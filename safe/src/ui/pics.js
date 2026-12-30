// Pictures that have to be there the moment somebody opens their mouth.
// ahead() fetches them long before they're wanted, a few at a time. ready() waits until the very ones about to be shown can be painted.
import { look } from '../view/wear.js'; import { KIT, TIERS } from '../data/kit.js'; import { MISSIONS, DISTRICTS } from '../data/districts.js'; import { ROOMS } from '../data/house.js'; import { STORE } from '../data/grub.js';
export const file = n => `pictures/${n}?b=${window.BUILD || 0}`;
// somebody in whatever they're wearing at the moment
export const full = (kind, hurt) => file(`${kind}-${look(kind, hurt)}.webp`);
// a piece of equipment
// one that's come out of the workshop, a street, or the nest, and how good it is: a flash of its tier's colour with the name of it. The colour is --t on whatever it's in
export const tier = id => { const t = TIERS[KIT[id].tier]; return `<strong class="tier">${t.name}</strong>`; }, toned = id => `--t:${TIERS[KIT[id].tier].color}`;
export const thing = id => `<img class="thing" src="${file(`kit-${id}.webp`)}" alt="" draggable="false">`;
// a job, what it costs when a district goes dark, a room in the House, or something on Grub's counter: `art` in districts.js, house.js and grub.js in data/. Painted, and cut out like a sticker
export const sign = n => `<img class="sign" src="${file(`icon-${n}.webp`)}" alt="" draggable="false">`;
export const SIGNS = [...Object.values(MISSIONS), ...Object.values(DISTRICTS).map(d => d.lost), ...Object.values(ROOMS), ...STORE].map(q => q.art).concat('ants').filter((n, i, L) => L.indexOf(n) === i).map(n => `icon-${n}.webp`);
const wait = s => new Promise(r => setTimeout(r, s * 1000)), held = new Map(), queue = []; let busy = 0;   // held: kept, so the phone doesn't let go of them
const get = n => { if (!held.has(n)) { const i = new Image(), h = { i, done: new Promise(r => { i.onload = r; i.onerror = () => { held.delete(n); r(); }; }) }; i.src = file(n); held.set(n, h); } return held.get(n).done; };
const pump = () => { while (busy < 3 && queue.length) { busy++; get(queue.shift()).then(() => { busy--; pump(); }); } };
// first: before anything else that's waiting
export function ahead(list, first) { const l = [...new Set(list)].filter(n => !held.has(n)); for (const n of l) { const k = queue.indexOf(n); if (k >= 0) { if (!first) continue; queue.splice(k, 1); } if (!first) queue.push(n); } if (first) queue.unshift(...l); pump(); }
export const load = (list, secs = 3) => Promise.race([wait(secs), Promise.all([...new Set(list)].map(get))]);
// every picture in e, decoded. One that fails is asked for again, and nobody waits for ever
export const ready = (e, secs = 6) => { const l = e.matches?.('img') ? [e] : [...e.querySelectorAll('img')]; return l.length ? Promise.race([wait(secs), Promise.all(l.map(i => i.decode().catch(async () => { if (i.complete && i.naturalWidth) return; await wait(0.5); i.src = i.src; return i.decode().catch(() => {}); })))]) : Promise.resolve(); };
