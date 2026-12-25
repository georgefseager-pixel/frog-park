// The map of the valley: a little painted plan of every area, with a card for each one.
// Tapping the map goes there. It reads the simulation and holds no game rules.
import { AREAS, AREA_IDS, areaAt, W, H, pondEdge } from './world.js';
import { KINDS, rect } from './town.js';
import { neighbourhoods, trails, openBlock, priceOf, isOpen, crewSize, CREW } from './valley.js';
import { active } from './rabbits.js';
import { named } from './faces.js';

const S = 0.1; // map units to a meadow unit
const TAU = Math.PI * 2;
const n1 = (v) => (v * S).toFixed(1);

// What each area has to offer, once somebody has been to look.
const OFFERS = {
  marsh: 'Giant reeds that grow twice as fast, wild herbs, two ponds, and marsh frogs in colours of their own. But mud slows everyone down, and mist hides the rabbits until the day they come.',
  hill: 'Pebbles, for stone cottages, tough walls and quick stepping stones, and a long view from a watchtower. But it is dry, with no pond, so it will need wells.',
};
const CAP = { marsh: '#3f9c97', hill: '#eda23c' };
const ROOF = { house: '#e8574a', cottage: '#d9a94a', stump: '#a8774b', larder: '#d98652', clinic: '#7fcfb2', nursery: '#6fc6dd', well: '#6fc6dd', hut: '#e0b862', farm: '#a5793f', reeds: '#7fae5a', bigreeds: '#5f9d5a', herbs: '#58a94f', graveyard: '#5f9a58', quarry: '#b8b2a4', wall: '#a9a497', hedge: '#3f8f3a', guard: '#d8c08a', tower: '#9a6a3e' };

function land(sim, id) {
  const A = AREAS[id], x0 = A.col * W, open = isOpen(sim, id), seen = !!sim.valley.seen[id] || open;
  const fill = !seen ? '#c9cfb8' : id === 'marsh' ? '#6fae7c' : id === 'hill' ? '#c5cf82' : '#86cf66';
  let s = `<rect x="${n1(x0 + 24)}" y="3" width="${(W - 48) * S}" height="${H * S - 6}" rx="9" fill="${fill}" ${open ? '' : 'opacity="0.75" stroke="#8a9a78" stroke-width="1.2" stroke-dasharray="4 3"'}/>`;
  if (!seen) return `${s}<text x="${n1(x0 + W / 2)}" y="100" class="q">?</text>`;
  if (open) return s;
  // An area that has been seen but not opened: what the explorer sketched.
  s += id === 'marsh'
    ? `<g fill="#7ccbe0" opacity="0.8"><ellipse cx="-56" cy="64" rx="21" ry="15"/><ellipse cx="-36" cy="135" rx="15" ry="10"/></g><g stroke="#7a5230" stroke-width="2.2" stroke-linecap="round"><path d="M-80 100v-9M-74 103v-11M-68 100v-8M-30 30v-9M-24 33v-11M-80 150v-9M-74 153v-10"/></g>`
    : `<g fill="#a8a392"><circle cx="122" cy="45" r="7"/><circle cx="133" cy="49" r="5"/><circle cx="165" cy="90" r="8"/><circle cx="154" cy="95" r="5"/><circle cx="128" cy="140" r="6"/></g><g fill="#4f8f62"><path d="M178 40l6 14h-12zM184 60l6 14h-12zM176 150l6 14h-12z"/></g>`;
  return s;
}

function plan(sim, cam) {
  const world = sim.world, cols = AREA_IDS.map((id) => AREAS[id].col), lo = Math.min(...cols), hi = Math.max(...cols);
  let s = AREA_IDS.map((id) => land(sim, id)).join('');
  // Open areas join into one stretch of ground.
  for (const id of world.open) if (id !== 'home') s += `<rect x="${n1(AREAS[id].col < 0 ? -40 : W - 40)}" y="3" width="8" height="${H * S - 6}" fill="${id === 'marsh' ? '#7abf71' : '#a6cf74'}"/>`;
  for (const m of world.mud) s += `<ellipse cx="${n1(m.x)}" cy="${n1(m.y)}" rx="${n1(m.rx)}" ry="${n1(m.ry)}" fill="#8a7050"/>`;
  for (const p of world.ponds) {
    const pts = Array.from({ length: 28 }, (_, i) => { const e = pondEdge(p, (i / 28) * TAU); return `${n1(e.x)},${n1(e.y)}`; });
    s += `<polygon points="${pts.join(' ')}" fill="${world.frozen ? '#dff1fa' : '#52c0dd'}" stroke="#efe0aa" stroke-width="1.6"/>`;
  }
  for (const k of Object.keys(sim.town.stones)) { const [x, y] = k.split(','); s += `<rect x="${x * 5 + 1.2}" y="${y * 5 + 1.2}" width="2.6" height="2.6" rx="1.2" fill="#e4dfd0"/>`; }
  for (const b of sim.town.buildings) {
    const r = rect(b), k = KINDS[b.kind];
    s += `<rect x="${n1(r.x0 + 6)}" y="${n1(r.y0 + 6)}" width="${n1(k.w * 50 - 12)}" height="${n1(k.h * 50 - 12)}" rx="${k.solid ? 3.5 : 1.4}" fill="${(b.kind === 'house' && CAP[areaAt(r.mx)]) || ROOF[b.kind] || '#f2b8d0'}" ${b.built ? '' : 'opacity="0.5"'} stroke="rgba(60,50,30,0.35)" stroke-width="0.6"/>`;
  }
  for (const id of trails(sim)) {
    const g = AREAS[id].gap, out = AREAS[id].side === 'west' ? -1 : 1;
    s += `<path d="M${n1(g.x - out * 40)} ${n1(g.y)}H${n1(g.x + out * 160)}" stroke="#e9d69a" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 5"/>`;
  }
  // The view may look a little past the edge of the land; its frame on the map does not.
  const w = cam.vw / cam.zoom, top = Math.max(35, cam.y - cam.top1 / cam.zoom), h = Math.min(H - 35, cam.y + cam.bottom1 / cam.zoom) - top;
  s += `<rect x="${n1(cam.x - w / 2)}" y="${n1(top)}" width="${n1(w)}" height="${n1(h)}" rx="3" fill="none" stroke="#fff" stroke-width="1.8" opacity="0.95"/>`;
  return `<svg id="valley-map" viewBox="${lo * 100} 0 ${(hi - lo + 1) * 100} 180" data-do="jump" role="img" aria-label="Map of the valley. Tap to go there">${s}<g id="map-frogs"></g></svg>`;
}

// The frogs and rabbits move all the time, so they are drawn on top without redrawing the page.
export function mapDots(sim) {
  let s = '';
  for (const f of sim.here) {
    if (f.dead || f.state === 'inside') continue;
    s += f.fav ? '' : `<circle cx="${n1(f.x)}" cy="${n1(f.y)}" r="1.5" fill="#fdffe8" stroke="#3d6b46" stroke-width="0.6"/>`;
  }
  for (const r of sim.rabbits) if (active(r) && r.state !== 'wait') s += `<circle cx="${n1(r.x)}" cy="${n1(r.y)}" r="2.6" fill="#d2503f" stroke="#fff" stroke-width="0.8"/>`;
  for (const f of sim.here) if (f.fav && !f.dead) s += `<path transform="translate(${n1(f.x)} ${n1(f.y)})" d="M0-4l1.2 2.5 2.8.4-2 2 .5 2.7L0 2.3l-2.5 1.3.5-2.7-2-2 2.8-.4z" fill="#ffd84a" stroke="#a8761a" stroke-width="0.7"/>`;
  return s;
}

// The whole page. `ui` lends its helpers for headings, links and icons.
export function mapPage(ui, cam, icon, esc) {
  const sim = ui.sim, town = sim.town, V = sim.valley;
  const cards = [];
  const nb = neighbourhoods(sim);
  if (nb.length > 1) {
    for (const n of nb) {
      cards.push(`<div class="area open a-${n.id}">
        <div class="ahead"><b>${esc(n.name)}</b><button class="round tiny" type="button" data-do="renameArea" data-arg="${n.id}" aria-label="Rename ${esc(n.name)}">${icon('i-pencil')}</button>
          <button class="btn small" type="button" data-do="goArea" data-arg="${n.id}">Go there</button></div>
        <span class="chips"><span>${icon('i-gens')}${n.frogs} ${n.frogs === 1 ? 'frog' : 'frogs'}</span><span>${icon('i-heart')}${n.families} ${n.families === 1 ? 'couple' : 'couples'}</span><span>${icon('b-house')}${n.beds} beds</span></span>
        ${n.needs ? `<p class="need">${n.needs}.</p>` : ''}</div>`);
    }
  }
  const shut = AREA_IDS.filter((id) => id !== 'home' && !isOpen(sim, id));
  for (const id of shut) {
    const name = AREAS[id].name, trip = V.trips.find((t) => t.to === id), who = trip && sim.frogs[trip.f];
    const see = `<button class="btn small" type="button" data-do="goTrail" data-arg="${id}">Show me</button>`;
    let body;
    if (!town.size) body = '<p>The woods are too thick for a little camp. Grow into a hamlet first.</p>';
    else if (V.opening === id) {
      const P = priceOf(sim), k = Math.min(100, Math.round((V.work / P.work) * 100)), crew = crewSize(sim);
      body = `<p>${crew ? `${crew} ${crew === 1 ? 'frog is' : 'frogs are'} clearing the way.` : 'Nobody is clearing the way just now.'} Frogs with no job help by themselves, and you can drop up to ${CREW} at the signpost.</p><i class="bar"><b style="width:${k}%"></b></i>${see}`;
    } else if (!V.seen[id]) {
      body = who ? `<p>${named(who, esc)} is out there now, and should be back in a day or two.</p>`
        : `<p>Nobody has ever been there. Drop a grown frog at the signpost on the ${AREAS[id].side} side to send it exploring.</p>${see}`;
    } else {
      const P = priceOf(sim), why = openBlock(sim, id);
      body = `<p>${OFFERS[id]}</p>${who ? `<p>${named(who, esc)} is out there now.</p>` : ''}
        <button class="btn wide ${why ? '' : 'go'}" type="button" data-do="openArea" data-arg="${id}" ${why ? 'disabled' : ''}>${ui.confirm === `open-${id}` ? `Really open ${name} first?` : `Clear the way (${P.reeds} reeds, ${P.flies} flies)`}</button>${why ? `<p class="need">${why}.</p>` : ''}`;
    }
    cards.push(`<div class="area shut a-${id}"><div class="ahead"><b>${V.seen[id] || town.size ? name : 'Beyond the trees'}</b></div>${body}</div>`);
  }
  const favs = sim.here.filter((f) => f.fav && !f.dead);
  const fav = `<h3>Your favourites</h3><p class="note">${favs.length ? ui.links(favs, 12) : 'Tap a frog, then the star on its card. You will hear its news first, and find it here.'}</p>`;
  return `${plan(sim, cam)}<p class="tip">Tap the map to go there.</p>${cards.join('')}${fav}`;
}

