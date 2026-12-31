import { patch, pic, warm as fetchArt } from './patch.js';
import { pinch, zoomer } from './pinch.js';
import { makeMap } from './map.js';
import { load, save } from './save.js';
import { read, NEAR, roofonly } from './building.js';
import { KEY, COLOUR, svg } from './kinds.js';
import { picture } from './game/face.js';
import { toLL, toM, idToLL } from './geo.js';
import { sound } from './sound.js';
import { makeGame } from './game/ui.js';
import { warm, search, lucky } from './search.js';

const $ = s => document.querySelector(s);
// No picture of them hurt? Then the one of them well will do
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && /people\/.*-[ht]\.webp/.test(i.src)) i.src = i.src.replace(/-[ht]\.webp/, '.webp'); }, true);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const state = load();
let picked = null, lit = null, turn = 0;

const START = { at: [-0.0885, 51.5045], zoom: 14.6 };
const M = makeMap($('#map'), state.view || START, {
  tap: at => game.tap(toM(at.lng, at.lat)), bar: id => game.bar(id),
  building: (id, p) => showBuilding(id, p),
  ground: at => game.road(toM(at.lng, at.lat)) || close(), dark: at => game.dark(toM(at.lng, at.lat)),
  far: at => fly([at.lng, at.lat], 15.6),
  flag: () => game.on ? game.goHome() : state.base && visit(state.base.id),
  error: e => console.warn(e)
});
const { map } = M; map.once('idle', () => setTimeout(() => fetchArt((game?.g?.people || []).map(p => p.name)), 500));

/* Panels: one at a time */
const panels = ['#card', '#credits', '#home', '#plan', '#ring'];
function open(id) { for (const p of panels) $(p).hidden = p !== id; document.body.classList.toggle('open', !!id); hint(); game?.dock?.(); }
function close() { picked = null; M.pick(null); M.pin(null); open(null); game?.resume(); }

/* Moving about */
const wide = () => innerWidth >= 760 || innerWidth > innerHeight;
const pad = on => on && !$('#card').hidden ? (wide() ? { left: 360, top: 60, bottom: 0, right: 0 } : { left: 0, right: 0, top: 60, bottom: Math.min($('#card').offsetHeight, innerHeight * .62) }) : { left: 0, right: 0, top: 0, bottom: 0 };
function fly(center, zoom, padding = pad(false), bearing = map.getBearing()) {
  const far = Math.hypot(...toM(...center).map((v, i) => v - toM(map.getCenter().lng, map.getCenter().lat)[i]));
  const o = { center, zoom, padding, bearing };
  calm.matches || far > 9000 ? map.jumpTo(o) : map.easeTo({ ...o, duration: Math.min(1400, 500 + far / 6) });
}
async function visit(id) {
  const me = ++turn; M.pin(null); fly(idToLL(id), Math.max(map.getZoom(), 17));
  const p = await M.find(id); if (me !== turn) return;
  if (p) showBuilding(id, p); else hint('That part of the map didn’t load. Check your signal.');
}
let game = null;

/* The building card */
function showBuilding(id, p) {
  turn++; if (game.isBase(id)) return game.goHome();
  const b = picked = read(id, p); M.pick(id); M.pin(null);
  if (game.on) { patch($('#card'), game.card(b)); game.distance(b); return shown(id); }
  const sub = [b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', ');
  patch($('#card'), `
    <header class="pic">${pic(picture(b))}<div class="plate"><h2>${esc(b.title)}</h2><small>${esc([sub, b.borough].filter(Boolean).join(', '))}</small></div><button class="x" data-close aria-label="Close"></button></header>
    <div class="body">
      <p class="verdict">${esc(b.verdict)}</p>
      ${b.also ? `<p class="also">Also in here: ${esc(b.also.replace(/\.$/, ''))}.</p>` : ''}
      <dl class="marks">${b.ratings.map(r => `<div><dt>${r.label}</dt><dd><span class="boxes" role="img" aria-label="${r.score} out of 5">${'<i class="on"></i>'.repeat(r.score)}${'<i></i>'.repeat(5 - r.score)}</span><span>${esc(r.note)}</span></dd></div>`).join('')}</dl>
      <h3>Within ten minutes’ walk</h3>
      <ul class="near">${NEAR.map(([k, l]) => `<li class="${b.near[k] ? '' : 'nil'}">${svg(k, COLOUR[k])}<b>${b.near[k] > 10 ? b.near[k] + '+' : b.near[k] || 'None'}</b><span>${l}</span></li>`).join('')}</ul>
    </div>
    ${roofonly(b) ? '' : '<footer><button class="go" data-do="claim">Make this my base</button></footer>'}`);
  shown(id);
}
function shown(id) {
  open('#card'); $('#card .body').scrollTop = 0;
  // Slide the map if the card has covered the building
  const at = map.project(idToLL(id)), space = pad(true);
  if (at.y > innerHeight - space.bottom - 30 || at.y < space.top + 10 || at.x < space.left + 20 || at.x > innerWidth - 20) fly(idToLL(id), map.getZoom(), space);
}
/* Showing one sort of place on the map, chosen from the search screen */
const row = k => `<button data-key="${k.id}" aria-pressed="${lit === k.id}">${svg(k.kinds[0], COLOUR[k.kinds[0]])}<span>${k.label}</span></button>`, sorts = () => `<h3>Show on the map</h3><div class="sorts"><button data-danger aria-pressed="${washed}"><i class="wash"></i><span>Danger</span></button>${KEY.map(row).join('')}</div>`;
let washed = false;
function light(id) { lit = id; M.light(id ? KEY.find(k => k.id === id).kinds : null); showing(); }
function wash(on) { washed = on; game.wash(on); showing(); }
function showing() { const b = $('#lit'), t = [washed && 'Danger', lit && KEY.find(k => k.id === lit).label].filter(Boolean).join(', '); b.hidden = !t; b.innerHTML = t ? `${esc(t)}<i></i>` : ''; }
$('#lit').onclick = () => { light(null); wash(false); };

$('#credits').innerHTML = `<header><h2>Credits</h2><button class="x" data-close aria-label="Close"></button></header><div class="body prose">
  <p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, by way of <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a> and <a href="https://download.bbbike.org/osm/" target="_blank" rel="noopener">BBBike</a>. Some building outlines are from Microsoft. Some shop branches are from Overture’s places data (Meta, Microsoft, Foursquare, AllThePlaces and others).</p>
  <p>The processed map is available under the same <a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">Open Database Licence</a>. It was changed for the game.</p>
  <p>Drawn with <a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre</a>. Type is Barlow and Newsreader, under the Open Font Licence. Shapes are cut up by <a href="https://github.com/mapbox/earcut" target="_blank" rel="noopener">Earcut</a>, © Mapbox, under the ISC Licence.</p>
  <p>The people and places are pictures made for this game with FLUX.2 [klein] by Black Forest Labs, under the Apache Licence 2.0. Nobody in them is real.</p>
  <p>The places are real. What happens to them isn’t.</p></div>`;

/* Search */
let asked = 0;
function openFind() { warm(); $('#find').hidden = false; $('#q').value = ''; run(); if (matchMedia('(hover: hover)').matches) $('#q').focus(); }
function closeFind() { $('#find').hidden = true; $('#q').blur(); game.resume(); game.dock(); }
const say = t => { $('#results').innerHTML = `<p class="empty">${t}</p>`; };
async function run() {
  const me = ++asked, q = $('#q').value.trim();
  if (q.length < 2) { $('#results').innerHTML = sorts(); found = []; return; }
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
$('#results').addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!b) return; if (d.n) return arrive(found[d.n]); if ('danger' in d) wash(!washed); else light(lit === d.key ? null : d.key); closeFind(); });
function arrive(it) {
  closeFind(); met(); close();
  if (it.id) return visit(it.id);
  turn++; const at = toLL(it.x, it.y); fly(at, it.type === 'area' && it.sub === 'Area' ? 15 : 16.4); M.pin(at);
}

/* First time */
// Down out of the sky and into the streets
function swoop() { const o = { center: map.getCenter(), zoom: Math.max(16.7, map.getZoom()), bearing: map.getBearing() || -24 }; calm.matches ? map.jumpTo(o) : map.easeTo({ ...o, duration: 2600, easing: t => 1 - (1 - t) ** 3 }); }
function met() { $('#intro').hidden = true; save({ met: true }); }
async function random() {
  met(); hint('Somewhere…');
  try { const it = await lucky(); hint(); close(); visit(it.id); } catch { hint('The list of places didn’t load. Check your signal and try again.'); }
}
function here() {                                                   // only ever used on the phone itself
  met(); hint('Finding you…'); if (!navigator.geolocation) return hint('This phone won’t say where it is.');
  navigator.geolocation.getCurrentPosition(p => { const { longitude: x, latitude: y } = p.coords; hint(); if (x < -.51 || x > .33 || y < 51.28 || y > 51.69) return hint('You’re not in London. Lucky you.'); fly([x, y], 17); M.pin([x, y]); }, () => hint('This phone won’t say where it is.'), { enableHighAccuracy: true, timeout: 12000 });
}
$('#intro').addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'find') { met(); openFind(); } if (d === 'random') random(); if (d === 'here') here(); if (d === 'look') { met(); game.dock(); swoop(); } });

/* The odd line of help */
let hush;
function hint(t) {
  clearTimeout(hush); const h = $('#hint');
  if (t) hush = setTimeout(hint, 6000);
  h.textContent = t || ''; h.hidden = !t;
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-close]'); if (t) return t.closest('#find') ? closeFind() : close();
  const d = e.target.closest('#card [data-do]')?.dataset.do; if (d === 'claim' && picked) { const b = picked; game.begin(b); } if (d === 'run' && picked) game.addStop(picked); if (d === 'take' && picked) game.take(picked); if (d === 'plan') game.showPlan();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#find').hidden ? close() : closeFind(); });
$('#open-find').onclick = openFind;
$('#open-credits').onclick = () => { picked = null; M.pick(null); open('#credits'); };
$('#north').onclick = () => map.easeTo({ bearing: 0, duration: calm.matches ? 0 : 350 });
const compass = () => { const b = map.getBearing(); $('#north').hidden = Math.abs(b) < .5; $('#north svg').style.rotate = -b + 'deg'; };
map.on('rotate', compass); compass();
map.on('moveend', () => { const c = map.getCenter(); save({ view: { at: [+c.lng.toFixed(5), +c.lat.toFixed(5)], zoom: +map.getZoom().toFixed(2), turn: +map.getBearing().toFixed(1) } }); });

sound.on = !state.mute; addEventListener('pointerdown', () => sound.start(), true); addEventListener('keydown', () => sound.start(), true); document.addEventListener('visibilitychange', () => document.hidden ? sound.rest() : sound.start());
game = makeGame({ M, $, esc, open, close, fly, hint, state, save, visit });
pinch((under, m) => {
  if (game.inside.on) return game.inside.zoom(m); if (!$('#note').hidden || !$('#intro').hidden || !$('#find').hidden) return null;
  const map = $('#map .maplibregl-canvas-container'); return under.every(n => map.contains(n)) || under.every(n => n.closest('.sheet')) ? null : zoomer(M.map, m);       // the map feels its own fingers
});
$('#intro').hidden = state.met || !!state.base || game.on; showing(); game.dock();
map.once('load', () => { if (!game.on && state.base) { M.base(state.base.id); visit(state.base.id); } hint(); });
window.DR = { M, state, game, go: visit, toLL, toM }; $('#fail').hidden = true;
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
