import { makeMap } from './map.js';
import { load, save } from './save.js';
import { read, NEAR } from './building.js';
import { KEY, COLOUR, svg } from './kinds.js';
import { toLL, toM, idToLL } from './geo.js';
import { warm, search, lucky } from './search.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const state = load();
let picked = null, lit = null, turn = 0;

const START = { at: [-0.0885, 51.5045], zoom: 14.6 };
const M = makeMap($('#map'), state.view || (state.base ? { at: idToLL(state.base.id), zoom: 16 } : START), {
  building: (id, p) => showBuilding(id, p),
  ground: () => close(),
  far: at => fly([at.lng, at.lat], 15.6),
  flag: () => goBase(),
  error: e => console.warn(e)
});
const { map } = M;
window.DR = { M, state, go: visit }; $('#fail').hidden = true;

/* Panels: one at a time */
const panels = ['#card', '#key', '#credits'];
function open(id) { for (const p of panels) $(p).hidden = p !== id; document.body.classList.toggle('open', !!id); $('#open-key').setAttribute('aria-expanded', id === '#key'); hint(); }
function close() { picked = null; M.pick(null); M.pin(null); light(null); open(null); }

/* Moving about */
const wide = () => innerWidth >= 760 || innerWidth > innerHeight;
const pad = on => on && !$('#card').hidden ? (wide() ? { left: 360, top: 60, bottom: 0, right: 0 } : { left: 0, right: 0, top: 60, bottom: Math.min($('#card').offsetHeight, innerHeight * .62) }) : { left: 0, right: 0, top: 0, bottom: 0 };
function fly(center, zoom, padding = pad(false)) {
  const far = Math.hypot(...toM(...center).map((v, i) => v - toM(map.getCenter().lng, map.getCenter().lat)[i]));
  const o = { center, zoom, padding };
  calm.matches || far > 9000 ? map.jumpTo(o) : map.easeTo({ ...o, duration: Math.min(1400, 500 + far / 6) });
}
async function visit(id) {
  const me = ++turn; M.pin(null); fly(idToLL(id), Math.max(map.getZoom(), 17));
  const p = await M.find(id); if (me !== turn) return;
  if (p) showBuilding(id, p); else hint('That part of the map didn’t load. Check your signal.');
}
const goBase = () => state.base && visit(state.base.id);

/* The building card */
function showBuilding(id, p) {
  turn++; const b = picked = read(id, p); M.pick(id); M.pin(null); M.flat = b;
  const mine = state.base?.id === id, sub = [b.name ? b.what : '', b.name ? b.street : '', b.borough].filter(Boolean).join(', ');
  $('#card').innerHTML = `
    <header><h2>${esc(b.title)}</h2><button class="x" data-close aria-label="Close"></button>
      <p class="sub">${esc(sub)} <span class="ref">Page ${b.ref.page}, ${b.ref.square}</span></p></header>
    <div class="body">
      <p class="verdict">${esc(b.verdict)}</p>
      ${mine ? '<p class="also">This is your base. Surviving in it comes in the next version.</p>' : ''}
      ${b.also ? `<p class="also">Also in here: ${esc(b.also)}.</p>` : ''}
      ${b.guess ? '<p class="also">The map doesn’t say what this is. Going by its size and the street, that’s our best guess.</p>' : ''}
      <dl class="marks">${b.ratings.map(r => `<div><dt>${r.label}</dt><dd><span class="boxes" role="img" aria-label="${r.score} out of 5">${'<i class="on"></i>'.repeat(r.score)}${'<i></i>'.repeat(5 - r.score)}</span><span>${esc(r.note)}</span></dd></div>`).join('')}</dl>
      <h3>Within ten minutes’ walk</h3>
      <ul class="near">${NEAR.map(([k, l]) => `<li class="${b.near[k] ? '' : 'nil'}">${svg(k, COLOUR[k])}<b>${b.near[k] > 10 ? b.near[k] + '+' : b.near[k] || 'None'}</b><span>${l}</span></li>`).join('')}</ul>
    </div>
    <footer>${mine ? '<button class="go plain" data-do="leave">Give it up</button>' : `<button class="go" data-do="claim">${state.base ? 'Move my base here' : 'Make this my base'}</button>`}</footer>`;
  open('#card'); $('#card .body').scrollTop = 0;
  // Slide the map if the card has covered the building
  const at = map.project(idToLL(id)), space = pad(true);
  if (at.y > innerHeight - space.bottom - 30 || at.y < space.top + 10 || at.x < space.left + 20 || at.x > innerWidth - 20) fly(idToLL(id), map.getZoom(), space);
}
function claim() {
  const b = picked; if (!b) return;
  const kept = save({ base: { id: b.id, title: b.title, what: b.what, kind: b.kind, since: Date.now() }, met: true });
  navigator.storage?.persist?.().catch(() => {});
  baseChanged(); again();
  if (!kept) hint('Your phone won’t let this page save, so it’ll forget this base when you close it.');
}
function leave() { save({ base: null }); baseChanged(); again(); }
async function again() { const id = picked.id, p = await M.find(id); if (p && picked?.id === id) showBuilding(id, p); }
function baseChanged() { M.base(state.base?.id ?? null); $('#go-base').hidden = !state.base; }

/* The key */
$('#key').innerHTML = `<header><h2>Key</h2><button class="x" data-close aria-label="Close"></button><p class="sub">Tap one to pick it out on the map.</p></header>
  <div class="body"><ul class="keys">${KEY.map(k => `<li><button data-key="${k.id}" aria-pressed="false">${svg(k.kinds[0], COLOUR[k.kinds[0]])}<span><b>${k.label}</b>${k.gives ? `<small>${k.gives}</small>` : ''}</span></button></li>`).join('')}</ul></div>`;
function light(id) {
  if (lit === id) return;
  lit = id; M.light(id ? KEY.find(k => k.id === id).kinds : null);
  for (const b of document.querySelectorAll('[data-key]')) b.setAttribute('aria-pressed', b.dataset.key === id);
}
$('#key').addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) light(lit === b.dataset.key ? null : b.dataset.key); });

$('#credits').innerHTML = `<header><h2>Credits</h2><button class="x" data-close aria-label="Close"></button></header><div class="body prose">
  <p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, by way of <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a> and <a href="https://download.bbbike.org/osm/" target="_blank" rel="noopener">BBBike</a>. Some building outlines are from Microsoft. Some shop branches are from Overture’s places data (Meta, Microsoft, Foursquare, AllThePlaces and others).</p>
  <p>The processed map is available under the same <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database Licence</a>. It was changed for the game: building uses, floors and ratings are often estimates.</p>
  <p>Drawn with <a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre</a>. Type is Cabin and Shantell Sans, under the Open Font Licence.</p>
  <p>The places are real. What happens to them isn’t.</p></div>`;

/* Search */
let asked = 0;
function openFind() { warm(); $('#find').hidden = false; $('#q').focus(); $('#q').select(); run(); }
function closeFind() { $('#find').hidden = true; $('#q').blur(); }
const say = t => { $('#results').innerHTML = `<p class="empty">${t}</p>`; };
async function run() {
  const me = ++asked, q = $('#q').value.trim();
  if (q.length < 2) { say('Try a street, a pub, a station, a postcode, or something like “church Hackney”.'); found = []; return; }
  const slow = setTimeout(() => { if (me === asked) { found = []; say('Looking…'); } }, 180);      // never leave the last search's answers up
  try {
    const c = map.getCenter(), r = await search(q, toM(c.lng, c.lat)); if (me !== asked) return;
    found = r; if (!r.length) return say(`Nothing called “${esc(q)}” in Greater London.`);
    $('#results').innerHTML = `<ul>${r.map((i, n) => `<li><button data-n="${n}">${svg(i.kind || i.type, COLOUR[i.kind])}<span><b>${esc(i.n)}</b><small>${esc(i.sub)}</small></span></button></li>`).join('')}</ul>`; $('#results').scrollTop = 0;
  } catch { if (me === asked) say('The search list didn’t load. Check your signal and try again.'); }
  finally { clearTimeout(slow); }
}
let found = [], timer;
$('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 90); });
$('.findbar').addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); run().then(() => found[0] && $('#q').blur()); });
$('#results').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) arrive(found[b.dataset.n]); });
function arrive(it) {
  closeFind(); met(); close();
  if (it.id) return visit(it.id);
  turn++; const at = toLL(it.x, it.y); fly(at, it.type === 'area' && it.sub === 'Area' ? 15 : 16.4); M.pin(at);
}

/* First time */
function met() { $('#intro').hidden = true; save({ met: true }); }
async function random() {
  met(); hint('Somewhere…');
  try { const it = await lucky(); hint(); close(); visit(it.id); } catch { hint('The list of places didn’t load. Check your signal and try again.'); }
}
$('#intro').addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'find') { met(); openFind(); } if (d === 'random') random(); if (d === 'look') met(); });

/* The odd line of help */
let hush;
function hint(t) {
  clearTimeout(hush); const h = $('#hint');
  if (!t && map.getZoom() < M.DETAIL && $('#intro').hidden) t = 'Zoom in to choose a building'; else if (t) hush = setTimeout(hint, 6000);
  h.textContent = t || ''; h.hidden = !t;
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-close]'); if (t) return t.closest('#find') ? closeFind() : close();
  const d = e.target.closest('#card [data-do]')?.dataset.do; if (d === 'claim') claim(); if (d === 'leave') leave();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#find').hidden ? close() : closeFind(); });
$('#open-find').onclick = openFind;
$('#open-key').onclick = () => { if (!$('#key').hidden) return close(); picked = null; M.pick(null); open('#key'); };
$('#open-credits').onclick = () => { picked = null; M.pick(null); open('#credits'); };
$('#go-base').onclick = goBase;
map.on('zoomend', () => hint());
map.on('moveend', () => { const c = map.getCenter(); save({ view: { at: [+c.lng.toFixed(5), +c.lat.toFixed(5)], zoom: +map.getZoom().toFixed(2) } }); });

$('#intro').hidden = state.met || !!state.base;
map.once('load', () => { baseChanged(); hint(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
