// Going in. The building's real floor plan in the dark, and whatever's in it.
import * as D from './raid.js';
import { inside as contents, party, member, siteDanger } from './sim.js';
import { SKILL, him, seems } from './people.js';
import { GOODS, KIT, LABEL } from './stock.js';
import { SCRAPS } from './scraps.js';
import { outline } from '../tiles.js';
import { sound } from '../sound.js';
import { cut, item, thing } from '../kinds.js';
import { corpse, face, photo, portrait } from './face.js';
import { furnish } from './rooms.js';
import { line } from './voices.js';
import { patch, pic } from '../patch.js';
import { FOUND, MARK } from './uses.js';
import { able } from './town.js';
import { spoken } from './hold.js';

const wait = ms => new Promise(r => setTimeout(r, ms)), still = matchMedia('(prefers-reduced-motion: reduce)'), num = v => Math.round(v * 10) / 10, d = p => `M${p.map(q => q.map(num).join(' ')).join('L')}z`;
const within = (p, x, y) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) o = !o; } return o; };
const mins = n => n < 55 ? `another ${n} minutes` : n < 75 ? 'another hour' : 'a couple of hours', COUNT = ['no', 'one', 'two', 'three', 'four', 'five'], what = t => t.k || t.find || (t.box ? 'box' : t.dog ? 'dog' : 'scrap'), chance = p => p < .02 ? 'Tiny' : p < .4 ? `1 in ${Math.round(1 / p)}` : p < .6 ? 'Evens' : 'Likely', risky = p => p > 0 ? `<i class="risk${p >= 1 / 4.5 ? ' high' : ''}" aria-label="Chance someone’s hurt: ${chance(p)}"><b>${chance(p)}</b>hurt</i>` : '';
const disc = (src, k) => `<image href="${src}" x="${-k}" y="${-k}" width="${k * 2}" height="${k * 2}" clip-path="url(#disc)" preserveAspectRatio="xMidYMid slice"/>`;

export function makeInside({ $, esc, keep, done, errand }) {
  const el = $('#inside'); let g = null, z = null, busy = false, cam = null, spots = [], talk = null, ask = null, going = 0, quick = '', want = [], chain = 0;
  const near = i => D.beside(z, z.at).some(q => q.to === i), who = () => D.crew(g), cap = t => t[0].toUpperCase() + t.slice(1);

  /* Where things stand in a room */
  function place(r) {
    const pts = [], [x0, y0, x1, y1] = r.box; for (let x = x0 + 5; x <= x1 - 5; x += 3) for (let y = y0 + 6; y <= y1 - 5; y += 3) if ([[0, 0], [-4, -4], [4, -4], [-4, 4], [4, 4]].every(([a, b]) => within(r.p, x + a, y + b))) pts.push([x, y]); if (!pts.length) pts.push(r.at);
    const low = [...pts].sort((a, b) => (b[1] - Math.abs(b[0] - r.at[0]) * .4) - (a[1] - Math.abs(a[0] - r.at[0]) * .4))[0], out = [low]; while (out.length < 7) { let best = null, far = -1; for (const p of pts) { const m = Math.min(...out.map((q, i) => Math.hypot((q[0] - p[0]) * (i ? 1 : .8), q[1] - p[1]))); if (m > far) { far = m; best = p; } } out.push(best || low); } return { crew: low, dead: out[1], items: out.slice(2).concat([out[1]]) };
  }
  const stood = (i, n) => [(i - (n - 1) / 2) * 9.2, i % 2 ? 1.2 : 0], token = (p, i, n) => `<g class="tok" data-p="${p.id}" style="translate:${(brawl?.crew[p.id] || stood(i, n)).map(v => num(v) + 'px').join(' ')}"><circle r="5.900" fill="#0c1114" stroke="#eba53f" stroke-width="1"/>${disc(photo(p), 5.4)}</g>`;
  function build() {
    spots = z.rooms.map(place); const doors = z.links.map((l, i) => `<g class="dr" data-l="${i}" transform="translate(${l.at.join(' ')})${l.side === 'h' ? ' rotate(90)' : ''}"><path d="M0-4.500V4.500" stroke="#0f1519" stroke-width="3"/><path class="leaf" d="M0-4.500V4.500" stroke="#c98f3c" stroke-width="1.300"/><path class="wedge" d="M-3-4L3 4M3-4L-3 4" stroke="#c9975b" stroke-width="1.900" stroke-linecap="round"/></g>`).join('');
    const ways = z.exits.map((e, i) => { const a = Math.atan2(e.out[1], e.out[0]) * 180 / Math.PI; return `<g class="way" data-way="${i}" transform="translate(${num(e.at[0])} ${num(e.at[1])})"><circle r="9" cx="${num(e.out[0] * 5)}" cy="${num(e.out[1] * 5)}" fill="transparent"/><g transform="rotate(${num(a)})"><path d="M0-5.500V5.500" stroke="#eba53f" stroke-width="2.200"/><path class="arr" d="M4 0h7M8-3l3.400 3-3.400 3" stroke="#eba53f" stroke-width="1.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><g class="mobout" transform="translate(${num(e.out[0] * 12)} ${num(e.out[1] * 12)})"></g></g>`; }).join('');
    $('#floor').innerHTML = `<svg class="fl"><defs><clipPath id="disc" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath>${z.rooms.map((r, i) => `<clipPath id="rc${i}"><path d="${d(r.p)}"/></clipPath>`).join('')}<radialGradient id="lamp"><stop offset="0" stop-color="#fff2c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient></defs>
      <path d="${d(z.poly)}" fill="#0d1317" stroke="#0d1317" stroke-width="7" stroke-linejoin="round"/>${z.rooms.map((r, i) => `<g class="rm" data-go="${i}" role="button" aria-label="${esc(r.name)}"><g clip-path="url(#rc${i})"><g class="stuff">${furnish(r.name, r.box, z.id % 9973 + i * 31, z.floors)}</g><path class="shade" d="${d(r.p)}"/></g></g>`).join('')}
      <g class="walls">${z.rooms.map(r => `<path d="${d(r.p)}"/>`).join('')}<path class="outer" d="${d(z.poly)}"/></g>${doors}<circle id="glow" r="34" fill="url(#lamp)"/>${ways}<g id="names"></g><g id="things"></g><g id="deads"></g><g id="crew"></g><g id="fx"></g></svg>`;
    cam = null; look(true);
  }
  // The view follows them in
  function look(now, whole) {
    let b = [-4, -4, 104, z.H + 4]; if (z.at >= 0 && z.rooms.length > 3 && !whole) { const r = [z.at, ...D.beside(z, z.at).map(q => q.to)].map(i => z.rooms[i].box); b = [Math.min(...r.map(q => q[0])) - 7, Math.min(...r.map(q => q[1])) - 7, Math.max(...r.map(q => q[2])) + 7, Math.max(...r.map(q => q[3])) + 7]; for (const e of z.exits) if (e.room === z.at) { b[0] = Math.min(b[0], e.at[0] + e.out[0] * 14 - 3); b[1] = Math.min(b[1], e.at[1] + e.out[1] * 14 - 3); b[2] = Math.max(b[2], e.at[0] + e.out[0] * 14 + 3); b[3] = Math.max(b[3], e.at[1] + e.out[1] * 14 + 3); } } else b = [-9, -12, 109, z.H + 18];
    const to = [b[0], b[1], b[2] - b[0], b[3] - b[1]], svg = $('#floor svg'), from = cam || to, t0 = performance.now(), me = ++going; cam = to; if (now || still.matches) return svg.setAttribute('viewBox', to.map(num).join(' '));
    const f = t => { if (me !== going) return; const k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3); svg.setAttribute('viewBox', from.map((v, i) => num(v + (to[i] - v) * e)).join(' ')); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  const front = () => { const e = z.exits[0]; return [e.at[0] + e.out[0] * 9, e.at[1] + e.out[1] * 9]; };

  // A room's name, on two lines or smaller if it wouldn't fit
  function named(r, y) { const w = r.box[2] - r.box[0] - 1, words = r.name.split(' '), wide = t => t.length * 3.05, lines = wide(r.name) > w && words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)] : [r.name], k = Math.max(.62, Math.min(1, w / Math.max(...lines.map(wide)))); return lines.map((t, i) => `<text y="${num(y + (y < 3 ? i - (lines.length - 1) / 2 : i) * 5.2 * k)}" style="font-size:${num(5.4 * k)}px">${esc(t)}</text>`).join(''); }

  // Everything keeps its place for as long as it's there, on the floor and in the row underneath. Taking one thing never moves another
  const shape = html => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.innerHTML = html; return s.firstElementChild; };
  function settle(all_, seen, n) { const used = new Set(all_.map(t => t.spot).filter(k => k >= 0)); for (const t of seen) if (!(t.spot >= 0 && t.spot < n)) { let k = 0; while (used.has(k) && k < n - 1) k++; t.spot = k; used.add(k); } }
  let row = { at: '', cells: [], cols: 4 };
  function shelf(things) {
    const at = z.run + ':' + z.at; if (row.at !== at) { const n = things.reduce((s, t) => s + (t.box ? Math.max(1, t.load.length) : 1), 0); row = { at, cells: [], cols: Math.max(4, Math.min(5, n)) }; }
    const ids = things.map(t => t.id); row.cells = row.cells.map(id => ids.includes(id) ? id : 0); for (const id of ids) if (!row.cells.includes(id)) { const k = row.cells.indexOf(0); k < 0 ? row.cells.push(id) : row.cells[k] = id; } return row.cells.map(id => things.find(t => t.id === id));
  }

  /* Drawing what's changed */
  function show() {
    const svg = $('#floor svg'); if (!svg || !z) return; const names = [];
    svg.querySelectorAll('.rm').forEach((n, i) => { const r = z.rooms[i], adj = z.at >= 0 && near(i); n.setAttribute('class', `rm${r.seen ? ' seen' : ''}${z.at === i ? ' now' : ''}${adj ? ' near' : ''}${D.heard(z, i) && (adj || z.at < 0) ? ' heard' : ''}`); if (adj || z.at < 0 && r.seen || r.seen && z.at !== i) names.push(`<g class="nm${adj ? ' near' : ''}" transform="translate(${r.seen ? num(spots[i].crew[0]) + ' ' + num((r.box[1] + r.box[3]) / 2) : r.at.join(' ')})">${adj && !r.seen ? `<text class="q" y="-3">${D.heard(z, i) ? '!' : '?'}</text>` : ''}${named(r, adj && !r.seen ? 6 : 1.500)}</g>`); });
    $('#names').innerHTML = names.join(''); svg.querySelectorAll('.dr').forEach((n, i) => n.classList.toggle('shut', z.links[i].hold > 0)); svg.querySelectorAll('.way').forEach((n, i) => { const e = z.exits[i]; n.classList.toggle('can', z.at < 0 || z.at === e.room); n.querySelector('.arr').setAttribute('d', z.at < 0 ? 'M11 0H4M7-3L3.6 0L7 3' : 'M4 0h7M8-3l3.400 3-3.400 3'); const c = !i && z.coming.reduce((s, q) => s + q.n, 0); n.querySelector('.mobout').innerHTML = c ? figure(c, 'hunt') : ''; });
    const items = z.at >= 0 ? D.seenItems(g, z.at) : [], sp = spots[z.at]; if (items.length) settle(z.rooms[z.at].items, items, sp.items.length); const T = $('#things'), were = new Map([...T.children].map(n => [n.dataset.it, n])); for (const t of items) { const id = String(t.id), k = [z.at, t.spot, t.n].join(), old = were.get(id); were.delete(id); if (old?.dataset.k === k) continue; const n = shape(`<g data-k="${k}" class="it${t.find || t.box ? ' rare' : ''}${t.who ? ' who' : ''}" data-it="${t.id}" role="button" aria-label="${esc(label(t))}" transform="translate(${(t.big ? mid(sp.items[t.spot], sp.crew, .34) : sp.items[t.spot]).map(num).join(' ')})"><circle class="hit" r="10"/><g class="bob" style="animation-delay:${-t.spot * .4}s">${t.who ? token(t.who, 0, 1) : t.big ? `<g class="hulk"><rect x="-9" y="-8" width="18" height="16" rx="3.500"/><path d="${MARK[t.big]}" transform="translate(-6.600 -6.600) scale(.55)"/></g>` : `<image href="pics/things/cut/${what(t)}.webp" x="-7.500" y="-7.500" width="15" height="15"/>${t.k ? `<g transform="translate(5.400 5.200)"><circle class="n" r="2.900"/><text y="1.400">${t.n}</text></g>` : ''}`}</g></g>`); old ? old.replaceWith(n) : T.append(n); } for (const n of were.values()) n.remove();
    const G = $('#deads'), all = new Map([...G.children].map(n => [+n.dataset.id, n])); for (const q of z.dead) if (z.rooms[q.room].seen) { let n = all.get(q.id); if (!n) { n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.dataset.id = q.id; G.append(n); } all.delete(q.id); n.setAttribute('class', `dd${q.up ? ' up' : ''}${q.kin ? ' kin' : ''}${q.room === z.at ? '' : ' off'}`); const [x, y] = brawl?.dead[q.id] || q.up && q.room === z.at ? mid(spots[q.room].dead, spots[q.room].crew, .34) : spots[q.room].dead; n.style.transition = ''; n.style.translate = `${num(x)}px ${num(y + 5)}px`; const k = q.n + '' + q.up; if (n.dataset.k !== k) { n.dataset.k = k; n.innerHTML = figure(q.n, q.up ? 'hunt' : 'calm'); } } for (const n of all.values()) n.remove();
    const w = who(), at = z.at >= 0 ? spots[z.at].crew : front(), C = $('#crew'), lamp_ = $('#glow'); C.innerHTML === '' && (C.style.transition = lamp_.style.transition = 'none'); const key = w.map(p => p.id + ':' + p.hp + p.wound).join(); if (C.dataset.k !== key) { C.dataset.k = key; C.innerHTML = w.map((p, i) => token(p, i, w.length)).join(''); } C.style.translate = `${num(at[0])}px ${num(at[1])}px`; lamp_.style.translate = C.style.translate; C.getBoundingClientRect(); C.style.transition = lamp_.style.transition = '';
    bar(); panel();
  }
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], figure = (n, how) => { const k = Math.min(3, n), at = k < 2 ? [[0, 0]] : k < 3 ? [[-4, 0], [4, .6]] : [[-6.500, .8], [6.500, .8], [0, -.6]]; return `<g class="${how}"><g class="sway" transform="translate(0 -5)">${at.map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="6.100" fill="#160b0a"/>${disc(photo(corpse(z.id % 97 + z.at + i * 7 + n)), 5.8)}<circle class="rim" r="6"/></g>`).join('')}${n > k ? `<g transform="translate(${k < 3 ? 8 : 11} 6)"><circle r="3.800" fill="#b93a26"/><text class="many" y="1.700">${n}</text></g>` : ''}</g></g>`; };
  const label = t => t.big ? FOUND[t.big].the : t.k ? `${t.n} ${LABEL[t.k]}` : t.find ? KIT[t.find] : t.box || (t.who ? t.said || z.errand ? t.who.name : cap(seems(t.who)) : t.dog ? 'A dog' : 'A piece of paper');
  function bar() { const n = Math.min(D.LOUD, z.noise); const o = D.outside(g); $('#noise').innerHTML = `${o ? `<span>Outside</span><b class="out${o.horde ? ' bad' : o.n > 3 ? ' warm' : ''}">${o.horde ? 'Horde' : o.n ? ['One or two', 'A few', 'A lot'][o.n < 3 ? 0 : o.n < 8 ? 1 : 2] : 'Clear'}</b>` : ''}<span>Noise</span><i class="ns${n >= D.LOUD - 1.5 ? ' hot' : n >= D.LOUD / 2 ? ' warm' : ''}">${Array.from({ length: 6 }, (_, i) => `<b class="${n >= (i + 1) * D.LOUD / 6 - .5 ? 'on' : ''}" style="height:${30 + i * 14}%"></b>`).join('')}</i>`; const can = D.wanted(g), k = z.rooms.length - D.todo(z), T = $('#todo'); T.hidden = !can; if (can) { T.setAttribute('aria-label', `${k} of ${z.rooms.length} rooms clear`); patch(T, `<span>Rooms clear</span><i>${z.rooms.map((q, i) => `<b class="${!q.seen ? '' : z.dead.some(a => a.room === i) ? 'no' : 'yes'}"></b>`).join('')}</i>`); } $('#in-room').textContent = z.at >= 0 ? z.rooms[z.at].name : quick || 'Outside'; }

  /* What they're saying, what they're carrying and what they can do */
  let drawn = {};
  function panel() { const html = {};
    const r = D.run(g); if (!r) return; const p = talk && member(g, talk.who), units = GOODS.flatMap(k => Array(Math.floor(r.bag[k] || 0)).fill(k));
    html['#say'] = p && talk.text ? `${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(talk.text)}</p></div>` : '';
    html['#bag'] = `${Array.from({ length: Math.max(r.cap, units.length) }, (_, i) => units[i] ? `<i class="got">${thing(units[i])}</i>` : '<i></i>').join('')}`; const things = z.at >= 0 ? D.seenItems(g, z.at).filter(t => !t.who && !t.dog && !t.letter) : [];
    html['#here'] = z.at < 0 ? '' : shelf(things).map((t, i) => !t ? `<i class="gap" data-key="gap${i}"></i>` : `<button data-key="it${t.id}" data-it="${t.id}" class="${t.box || t.find || t.big ? 'rare' : ''}${want.includes(t.id) ? ' picked' : ''}" aria-label="${esc(label(t))}">${t.big ? `<svg class="hulk" viewBox="0 0 24 24"><path d="${MARK[t.big]}"/></svg>` : cut(what(t))}<span>${t.big ? `${esc(cap(FOUND[t.big].the))}<small>Takes ${COUNT[FOUND[t.big].need]}</small>` : t.k ? `${cap(LABEL[t.k])} <b>${t.n}</b>` : t.box ? 'Force it<small>Loud</small>' : t.find ? esc(cap(KIT[t.find])) : 'Read it'}</span></button>`).join('') || '<p>Nothing here.</p>'; $('#here').style.setProperty('--n', row.cols); $('#bag').classList.toggle('crammed', units.length >= r.cap);
    $('#ask').hidden = !ask; if (!ask) $('#ask').innerHTML = ''; if (ask && !ask.shown) { ask.shown = performance.now(); $('#ask').innerHTML = `<div class="slip${ask.p ? '' : ' found'}">${ask.p ? `<div class="shot">${portrait(ask.p, ask.as)}</div>` : ask.pic ? `<div class="shot">${pic(ask.pic)}</div>` : ask.img ? `<div class="shot">${item(ask.img)}</div>` : ''}<b>${esc(ask.name)}</b><p>${esc(ask.text)}</p><div class="acts2">${ask.acts.map(([l, , x, plain], i) => `<button class="go${i || plain ? ' plain' : ''}" data-ask="${i}">${l}${x || ''}</button>`).join('')}</div></div>`; }
    html['#do'] = (ask ? [] : actions().map(([l, k, x, plain]) => `<button class="go${plain ? ' plain' : ''}" ${k ? `data-act="${k}"` : 'disabled'}>${l}${x || ''}</button>`)).join('');
    for (const id in html) if (drawn[id] !== html[id] || !$(id).innerHTML) { drawn[id] = html[id]; patch($(id), html[id]); }              // left alone unless it's changed, so a finger already on it still counts
  }
  // The nearest room they haven't been in, or haven't finished with
  function onward() { const been = new Set([z.at]), todo = [z.at]; while (todo.length) { const i = todo.shift(); if (i !== z.at && (!z.rooms[i].seen || z.dead.some(a => a.room === i) || D.room(g) > 0 && D.seenItems(g, i).some(t => t.k || t.find))) return i; if (i === z.at || z.rooms[i].seen) for (const { to } of D.beside(z, i)) if (!been.has(to)) { been.add(to); todo.push(to); } } return -1; }
  let had = -1, lull = 0;                                           // a breath after the last thing's taken, so a second tap doesn't march them through a door
  function actions() {
    const r = D.run(g), out = []; if (z.at < 0) { z.exits.forEach((e, i) => out.push([e.locked ? i ? 'Force the back door' : 'Force the front door' : i ? 'Round the back' : 'Front door', 'in' + i, `<small>${e.locked ? 'Locked. Loud' : i ? 'Slower, quieter' : 'Quick'}</small>`, i > 0])); out.push(['Go home', 'away', '', true]); return out; }
    const q = D.here(z), n = q.reduce((s, a) => s + a.n, 0), e = z.exits.findIndex(x => x.room === z.at), chased = z.dead.some(a => a.up) || z.coming.length; if (n) { out.push([n > 1 ? 'Fight them' : 'Put it down', 'hit', risky(D.odds(g, 'strike'))]); if (r.ammo >= 2) out.push([`Shoot`, 'gun', risky(D.odds(g, 'shoot')) + '<small>Very loud</small>', true]); }
    const ours = !n && !chased && D.wanted(g) && D.safe(z); if (ours) { const up = D.above(z); out.push(['Make it ours', 'mine', `<small>${up ? `The ground floor’s clear. The ${z.floors > 21 ? 'floors above' : `other ${up} floors`} will take ${mins(up * 2 * D.TURN)}` : 'Every room’s clear. We keep all that’s in it'}</small>`]); }
    const s_ = !r.haul && spoils().length > 0, next = !r.haul && (D.room(g) > 0 || D.wanted(g)) ? onward() : -1; if (had === z.at && !s_) { lull = performance.now() + 700; setTimeout(() => g && !busy && panel(), 720); } had = s_ ? z.at : -1;
    if (n === 0 && z.coming.length && z.exits[0].room === z.at) out.push(['Meet them at the door', 'brace', '<small>Better odds than being found</small>']);
    if (r.haul && !n) { out.push(e >= 0 ? [`Get ${FOUND[r.haul].many ? 'them' : 'it'} out of the door`, 'out' + e, risky(D.odds(g, 'go'))] : [`Carry ${FOUND[r.haul].many ? 'them' : 'it'} to the door`, 'back', risky(D.odds(g, 'go'))]); return out; }
    if (!chased && spoils().length) out.push(['Take it all', 'all', '', n > 0 || ours]); else if (!chased && !n && !ours && (next < 0 || performance.now() < lull)) { if (next >= 0 || row.at === z.run + ':' + z.at && row.cells.length) out.push([D.room(g) > 0 ? 'All taken' : 'Bags full', '', '', true]); } else if (!chased && !n && !ours) out.push(['Next room', 'next', `<small>${esc(z.rooms[next].name)}${near(next) && D.heard(z, next) ? '. Occupied' : ''}</small>`]);              // left where it was, so the way out doesn't slide in under a finger
    for (const b of D.beside(z, z.at)) if (!n && b.l.hold <= 0 && z.dead.some(a => a.up && a.room === b.to)) { out.push([`Block the door`, 'wedge' + b.k, '', false]); break; }
    const other = out.some(o => o[1] && !o[3]) || !chased && (next >= 0 || s_);                    // one amber button, always, and only one
    if (e >= 0) out.push([z.claim && !D.cleared(z) ? 'Leave it for now' : 'Get out', 'out' + e, risky(D.odds(g, 'go')), other]); else out.push(['Head for the way out', 'back', risky(D.odds(g, 'go')), other]);
    if (!D.windowless(z.rooms[z.at].name) && (z.coming.length || chased && (n || e < 0) && z.dead.some(a => a.up && a.n > 2))) out.push(['Out of the window', 'window', risky(D.odds(g, 'window')), true]); return out.slice(0, 4);
  }
  const speak = (key, v, id) => { const w = who(); if (!w.length) return; const p = id ? w.find(q => q.id === id) || w[0] : w[Math.floor(Math.random() * w.length)], text = line(key, { of: w.length, ...v, f: [...D.facts(g, v?.text), ...(p.from ? [] : ['local'])] }); if (text) talk = { who: p.id, text }; };
  const spoils = () => z.at < 0 ? [] : D.seenItems(g, z.at).filter(t => t.find || t.k && D.room(g) > 0);
  const question = (p, name, text, acts, more) => { ask = { p, name, text, acts, ...more }; panel(); };

  /* Acting out what happened */
  const spot = (x, y, html, cls) => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.setAttribute('transform', `translate(${num(x)} ${num(y)})`); n.setAttribute('class', 'fx ' + cls); n.innerHTML = html; $('#fx').append(n); setTimeout(() => n.remove(), 1100); };
  function fly(id, k) { const a = $(`#here [data-it="${id}"]`) || $(`#things [data-it="${id}"]`), b = $('#bag'); if (!a || still.matches) return; const s = a.getBoundingClientRect(), t = b.getBoundingClientRect(), n = document.createElement('div'); n.className = 'flying'; n.innerHTML = k; n.style.left = s.left + s.width / 2 - 20 + 'px'; n.style.top = s.top + s.height / 2 - 20 + 'px'; el.append(n); n.animate([{ transform: 'none' }, { transform: `translate(${(t.left + t.width / 2 - s.left) * .3}px, -46px) scale(1.25)`, offset: .35 }, { transform: `translate(${t.left + 40 - s.left}px, ${t.top - s.top}px) scale(.5)`, opacity: .6 }], { duration: 430, easing: 'ease-in' }).onfinish = () => n.remove(); }
  const shake = () => still.matches || $('#floor').animate([{ translate: '0 0' }, { translate: '-7px 3px' }, { translate: '6px -4px' }, { translate: '-3px 2px' }, { translate: '0 0' }], 260);
  /* A fight. They go at each other, meet in the middle, and for a moment it could go either way. How long that lasts goes by the odds and never by how it turns out */
  let brawl = null, edge = 0, hasty = false; const beat = ms => wait(hasty ? ms * .2 : ms), slide = (n, [x, y], ms, how = 'ease-out') => { n.style.transition = `translate ${ms}ms ${how}`; n.style.translate = `${num(x)}px ${num(y)}px`; };
  const swing = gun => act(() => { edge = D.odds(g, gun ? 'shoot' : 'strike'); return D.strike(g, gun); });
  async function clash(ev, gun) {
    const toks = [...$('#crew').querySelectorAll('.tok')], ids = [...new Set(ev.filter(e => e.e === 'fell').map(e => e.id))], foes = ids.map(id => $(`#deads [data-id="${id}"]`)).filter(Boolean); if (!foes.length || !toks.length || still.matches) return; hasty = false;
    const at = spots[z.at].crew, was = foes.map(n => { const [x, y] = n.style.translate.split(' ').map(parseFloat); return [x, (y || 0) - 5]; }), them = [0, 1].map(k => was.reduce((s, p) => s + p[k], 0) / was.length), dx = them[0] - at[0], dy = them[1] - at[1], l = Math.hypot(dx, dy), u = l > 1 ? [dx / l, dy / l] : [0, -1], half = gun ? 0 : Math.max(l / 2, 5.6), n = toks.length, m = foes.length;
    const put = (push, ms, how) => { toks.forEach((t, i) => { const s = i - (n - 1) / 2, d = gun ? -2 : half - 5.4 + push; slide(t, brawl.crew[t.dataset.p] = gun ? [stood(i, n)[0] - u[0] * 2, stood(i, n)[1] - u[1] * 2] : [u[0] * d - u[1] * s * 10.4, u[1] * d + u[0] * s * 10.4], ms, how); }); foes.forEach((f, j) => { const s = j - (m - 1) / 2, d = gun ? Math.min(l, 13) + push : half + 5.4 + push, p = brawl.dead[ids[j]] = [at[0] + u[0] * d - u[1] * s * 14, at[1] + u[1] * d + u[0] * s * 14]; slide(f, [p[0], p[1] + 5], ms, how); }); };
    brawl = { crew: {}, dead: {}, u }; el.classList.add('brawl'); sound.play('groan', { near: .75 }); put(0, 400, 'cubic-bezier(.5, 0, .85, .55)'); await beat(410); if (!g) return; if (gun) return void await beat(260);
    sound.play('thud', { near: .5 }); const goes = 2 + (edge > .12) + (edge > .28) + (foes.reduce((s, f) => s + f.querySelectorAll('.sway > g').length, 0) > 2); for (let i = 0; i < goes; i++) { put(i % 2 ? -2.4 : 2.4, 130); if (i) sound.play('step', { near: .5 }); await beat(185); if (!g) return; } put(0, 150); await beat(210);
  }
  function part() { brawl = null; el.classList.remove('brawl'); const T = [...$('#crew').querySelectorAll('.tok')]; T.forEach((t, i) => slide(t, stood(i, T.length), 320, 'ease-in-out')); }
  async function act(fn) {
    if (busy || !g) return []; busy = true; ask = null; $('#ask').hidden = true; $('#ask').innerHTML = ''; el.classList.add('busy'); let ev = []; try { ev = fn() || []; } catch (e) { setTimeout(() => { throw e; }); } let said = false; const tell = (key, v, id) => { said = true; speak(key, v, id); };
    try { for (const e of ev) {
      const at = z.at >= 0 ? spots[z.at].crew : front(); if (brawl && !['shoot', 'fell', 'hurt', 'died'].includes(e.e)) part();
      if (e.e === 'go') { sound.play('step', { near: .5 }); if (talk && !e.by) talk.text = ''; look(); show(); await wait(240); }
      else if (e.e === 'lit') { show(); await wait(80); }
      else if (e.e === 'say') { tell(e.key, { n: e.n }); if (e.key === 'dead') sound.play('groan', { near: .8 }); panel(); }
      else if (e.e === 'take') { sound.play('grab', { near: .6 }); fly(e.id, cut(e.k)); $(`#things [data-it="${e.id}"]`)?.remove(); await wait(130); show(); }
      else if (e.e === 'find') { sound.play('good', { near: .5 }); fly(e.id, cut(e.k)); await wait(260); show(); talk = { who: who()[0].id, text: { pack: 'It’s a good rucksack. We can carry more now.', crowbar: 'A crowbar. That’ll open most doors.', vest: 'A stab vest. Somebody should wear this.', radio: 'A wind-up radio. We might hear where they are.' }[e.k] }; said = true; }
      else if (e.e === 'force') { sound.play('crash', { near: .55 }); shake(); await wait(200); if (!said) tell('force'); }
      else if (e.e === 'spill') { show(); await wait(120); }
      else if (e.e === 'noise') { spot(...at, `<circle r="${5 + e.v * 7}"/>`, 'ring'); bar(); }
      else if (e.e === 'wake') { sound.play('groan', { near: .6 }); if (z.rooms[e.room].seen) show(); if (!said) tell('wake'); await wait(180); }
      else if (e.e === 'walk') { show(); await wait(150); } else if (e.e === 'arrive') { sound.play('groan', { near: .95 }); shake(); show(); tell('dead', { n: D.here(z).reduce((s, a) => s + a.n, 0) }); await wait(220); }
      else if (e.e === 'hit') { await clash(ev); sound.play('thud', { near: .85 }); shake(); await wait(120); } else if (e.e === 'shoot') { await clash(ev, true); sound.play('shot', { near: .9 }); spot(...at, '<circle r="26"/>', 'flash'); shake(); await wait(160); }
      else if (e.e === 'fell') { const n = $(`#deads [data-id="${e.id}"]`); const lot = n ? [...n.querySelectorAll('.sway > g')] : [], down = e.left ? Math.max(0, Math.min(e.n, lot.length - 1)) : lot.length; for (let i = 0; i < down; i++) { lot[i].classList.add('down'); if (i) sound.play('thud', { near: .6 }); await wait(i < down - 1 ? 130 : 240); } show(); }
      else if (e.e === 'grab') { if (!still.matches) { const c = spots[z.at].crew; for (const q of z.dead) if (q.up && q.room === z.at) { const n = $(`#deads [data-id="${q.id}"]`); if (n) { const [x, y] = mid(c, spots[z.at].dead, .16); slide(n, [x, y + 5], 170, 'ease-in'); } } await wait(180); sound.play('thud', { near: .5 }); }  shake(); tell('grab', { n: e.n }); panel(); await wait(160); }
      else if (e.e === 'hurt' || e.e === 'died') { sound.play('thud', { near: .9 }); const t = $(`#crew [data-p="${e.who}"]`); if (t && !still.matches) { t.classList.add(e.e === 'died' ? 'down' : 'struck'); if (brawl?.crew[e.who]) { const c = brawl.crew[e.who]; c[0] -= brawl.u[0] * 7; c[1] -= brawl.u[1] * 7; slide(t, c, 160); } } el.classList.add('ouch'); shake(); if (e.e === 'hurt') tell(/ bit /.test(e.text) ? 'bitten' : 'hurt', { text: e.text }, e.who); show(); await wait(420); el.classList.remove('ouch'); if (e.e === 'died') { const p = member(g, e.who); keep(); if (!z.over) { busy = false; el.classList.remove('busy'); await new Promise(ok => question(p, z.title, `${p.name} didn’t make it.`, [['Keep moving', ok]], { as: '-h' })); if (!g) return; busy = true; el.classList.add('busy'); } ask = null; speak('died', { p }); show(); } }
      else if (e.e === 'bang') { sound.play('door', { near: .7 }); shake(); await wait(120); } else if (e.e === 'burst') { sound.play('crash', { near: .8 }); shake(); show(); tell('burst'); await wait(160); } else if (e.e === 'wedge') { sound.play('thud', { near: .5 }); show(); tell('wedge'); await wait(120); }
      else if (e.e === 'charge') { tell('charge', { n: e.n }, e.who); await wait(420); } else if (e.e === 'ran') { const p = member(g, e.who); keep(); sound.play('door', { near: .7 }); show(); busy = false; el.classList.remove('busy'); await new Promise(ok => question(p, z.title, e.text, [['Carry on', ok]])); if (!g) return; busy = true; el.classList.add('busy'); ask = null; show(); }
      else if (e.e === 'nobody') { bar(); tell('nobody'); await wait(160); } else if (e.e === 'street') { sound.play('warn', { near: .4 }); show(); tell(e.horde ? 'hordein' : 'street', { n: e.n }); await wait(260); } else if (e.e === 'in') { sound.play('glass', { near: .7 }); shake(); show(); await wait(200); }
      else if (e.e === 'full') { sound.play('thud', { near: .3 }); $('#bag').animate?.([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 200); tell('full'); }
      else if (e.e === 'joined') { sound.play('good', { near: .5 }); const p = member(g, e.who); talk = { who: p.id, text: line('thanks', { p, f: e.said ? ['said'] : [] }) }; said = true; show(); } else if (e.e === 'window') { sound.play('glass', { near: .7 }); await wait(160); }
      else if (e.e === 'mine') { await claimed(e.who.map(id => member(g, id)), e.within); said = true; }
      else if (e.e === 'scrap') { g.scraps ||= []; const left = SCRAPS.map((_, i) => i).filter(i => !g.scraps.includes(i)), i = left[Math.floor(Math.random() * left.length)] ?? 0; g.scraps.push(i); g.log.push({ t: Math.floor(g.t), text: SCRAPS[i], kind: 'scrap', at: z.title }); show(); question(null, 'You find', SCRAPS[i], [['Leave it there', () => { ask = null; panel(); }]], { img: 'scrap' }); }
      else if (e.e === 'meet') { const t = z.rooms[z.at].items.find(a => a.id === e.item), p = t.who; show(); sound.play('good', { near: .35 }); const kin = z.errand && g.errand; await wait(200); const says = kin ? errand.alive(g) : line('found', { p, job: `${/^[AEIOU]/.test(p.job) ? 'an' : 'a'} ${/^[A-Z]{2}/.test(p.job) ? p.job : p.job.toLowerCase()}`, f: D.facts(g) }), said = t.said = !!kin || says.includes(p.name);
        question(p, said ? p.name : cap(seems(p)), says, [[`Bring ${said ? esc(p.name) : him(p)} home`, () => { if (kin) errand.done(g, 'alive'); act(() => D.join(g, e.item, true)); }, `<small>${said ? `${SKILL[p.skill]}. ` : ''}One more to feed</small>`], ...(kin ? [] : [[`Leave ${him(p)} here`, () => act(() => D.join(g, e.item, false))]])]); }
      else if (e.e === 'big') { show(); sound.play('good', { near: .35 }); await wait(260); bulky(e.item); } else if (e.e === 'lifted') { sound.play('thud', { near: .6 }); shake(); show(); tell('lifted'); await wait(200); }
      else if (e.e === 'dog') { show(); question(null, 'A dog', line('dog'), [['Bring it', () => act(() => D.join(g, e.item, true)), '<small>Eats a little. Hears a lot</small>'], ['Leave it', () => act(() => D.join(g, e.item, false))]], { img: 'dog' }); }
      else if (e.e === 'letter') { show(); const x = errand.gone(g); question(x.p, x.name, x.text, [[x.act, () => { D.letter(g, e.item); errand.done(g, 'gone'); ask = null; show(); keep(); }]]); }
      else if (e.e === 'kin') { show(); sound.play('groan', { near: .5 }); const x = errand.turned(g); question(x.p, x.name, x.text, [...x.acts.map(([l, how]) => [l, () => { errand.done(g, how); act(() => D.mercy(g, how)); }])], { as: '-t' }); }
      else if (e.e === 'lost') { await wait(500); }
    } } catch (e) { setTimeout(() => { throw e; }); } if (brawl) part();                  // whatever goes wrong in the telling, they can always carry on
    if (g && g.raid?.gone && !z.over) D.finish(g, D.run(g)); keep(); if (!g) return; if (z.over || !g.raid) return shut(); busy = false; el.classList.remove('busy');
    if (z.at >= 0 && !z.told && !ask && D.wanted(g) && D.safe(z)) { z.told = said = true; speak('all'); sound.play('good', { near: .4 }); }
    if (!said && !ask && Math.random() < .25 && D.beside(z, z.at).some(b => D.heard(z, b.to))) speak('hear'); show();
    if (ask || trouble(ev)) want = []; else if (want.length) { const id = want.shift(); setTimeout(() => pick(id), 0); } return ev;
  }
  // Yours. Down to the front, bars across the doors (not behind the barricades: there's nothing out there to keep out), the lights on room by room, and your name on it
  async function claimed(crew, within) {
    const from = z.at, front_ = z.exits[0].room, prev = { [from]: -1 }, todo = [from]; while (todo.length) { const i = todo.shift(); for (const { to } of D.beside(z, i)) if (prev[to] === undefined) { prev[to] = i; todo.push(to); } } const way = []; for (let i = front_; i !== from && prev[i] !== undefined; i = prev[i]) way.unshift(i);
    const C = $('#crew'), stand = i => { z.at = i; const c = spots[i].crew; C.style.translate = `${num(c[0])}px ${num(c[1])}px`; $('#glow').style.translate = C.style.translate; }, on = () => g && !el.hidden, say_ = key => { const p = crew[Math.floor(Math.random() * crew.length)]; patch($('#say'), `${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(line(key, { f: D.facts(g, '', z, crew) }))}</p></div>`); };
    el.classList.add('taking'); $('#do').innerHTML = $('#here').innerHTML = $('#names').innerHTML = $('#things').innerHTML = $('#todo').innerHTML = ''; look(false, true); for (const i of way) { sound.play('step', { near: .5 }); stand(i); await wait(230); } if (!on()) return;
    if (within) { sound.play('door', { near: .7 }); await wait(260); } else for (const n of $('#floor').querySelectorAll('.way')) { for (let i = 0; i < 2; i++) { const b = document.createElementNS('http://www.w3.org/2000/svg', 'path'); b.setAttribute('class', 'plank'); b.setAttribute('d', i ? 'M-2.500 5.500L2.500-5.500' : 'M-2.500-5.500L2.500 5.500'); n.querySelector('g').append(b); sound.play('hammer', { near: .8 }); shake(); await wait(260); if (!on()) return; } }
    const far = { [front_]: 0 }, q = [front_]; while (q.length) { const i = q.shift(); for (const { to } of D.beside(z, i)) if (far[to] === undefined) { far[to] = far[i] + 1; q.push(to); } } const rms = [...$('#floor').querySelectorAll('.rm')], order = z.rooms.map((_, i) => i).sort((a, b) => (far[a] ?? 9) - (far[b] ?? 9)); say_(within ? 'minein' : 'mine');
    for (const i of order) { rms[i].classList.add('seen', 'own'); sound.play('step', { near: .35 }); await wait(150); if (!on()) return; }
    const s = document.createElement('div'); s.className = 'stamp'; s.textContent = 'Ours'; $('#floor').append(s); sound.play('thud', { near: .9 }); sound.play('good', { near: .7, late: .12 }); shake(); await wait(still.matches ? 900 : 1500); el.classList.remove('taking');
  }
  const trouble = ev => ev.some(e => ['wake', 'arrive', 'grab', 'hurt', 'died', 'street', 'in', 'burst', 'lost'].includes(e.e));
  // Something enormous. George: "Someone suggests taking them home. It’s long and difficult and risky"
  function bulky(id) {
    const t = z.rooms[z.at].items.find(a => a.id === id), F = t && FOUND[t.big], w = who(); if (!F || !w.length) return; const can = able(w, t.big), p = w.find(q => q.skill === (t.big === 'lab' ? 'heal' : 'build')) || w[0], them = F.many ? 'them' : 'it', wanted = D.wanted(g), end = /[?!]$/.test(F.says) ? F.says : F.says.replace(/\.$/, ',');
    question(null, cap(F.the), `${F.there} “${end}” says ${p.name}.${can ? '' : ` It’d take ${COUNT[F.need]} people to move ${them}, though.`}`, [...(can ? [[`Take ${them} home`, () => act(() => D.haul(g, id) ? [{ e: 'lifted' }] : []), '<small>Slow and noisy, all the way back</small>']] : []), [wanted ? `Leave ${them} where ${F.many ? 'they are' : 'it is'}` : can ? `Leave ${them} for now` : 'Come back with more people', () => { ask = null; show(); }, wanted ? `<small>If this place is ours, so ${F.many ? 'are they' : 'is it'}</small>` : '', can]], { pic: F.pic });
  }
  // Picking something up. With no room for it, they ask what to leave
  function pick(id) {
    if (!g || z.at < 0) return []; const t = z.rooms[z.at].items.find(a => a.id === id); if (!t || t.who || t.dog) return []; if (t.big) { if (D.here(z).length) return []; bulky(id); return []; } const r = D.run(g), kinds = GOODS.filter(k => k !== t.k && r.bag[k] >= 1);
    if (!t.k || D.room(g) > 0 || !kinds.length) return act(() => D.take(g, id)); const swap = k => () => { ask = null; D.drop(g, k); act(() => D.take(g, id)); };
    question(who()[0], who()[0].name, `Bags are full. What do we leave behind for the ${LABEL[t.k].toLowerCase()}?`, [...kinds.map(k => [`Leave ${Math.min(3, Math.floor(r.bag[k]))} ${LABEL[k].toLowerCase()}`, swap(k), '', true]), ['Leave it here', () => { ask = null; show(); }, '', true]]); return [];
  }
  // One thing after another, until it's done, something happens, or you tap to stop
  async function keepOn(next_) { const me = ++chain; while (g && me === chain && !ask) { const fn = next_(); if (!fn) break; const ev = await fn(); if (!ev?.length || trouble(ev)) break; } }
  const all = () => keepOn(() => { const t = spoils()[0]; return t && (() => act(() => D.take(g, t.id))); }), out_ = () => keepOn(() => z.exits.some(e => e.room === z.at) ? null : () => act(() => D.go(g, toward())));
  function walk(to) {                                                // through rooms they've seen, by the shortest way
    const from = {}, todo = [z.at]; from[z.at] = -1; while (todo.length && from[to] === undefined) { const i = todo.shift(); for (const { to: k } of D.beside(z, i)) if (from[k] === undefined && (z.rooms[k].seen || k === to)) { from[k] = i; todo.push(k); } } if (from[to] === undefined) return;
    const way = []; for (let i = to; i !== z.at; i = from[i]) way.unshift(i); keepOn(() => way.length ? () => act(() => D.go(g, way.shift())) : null);
  }
  const over = () => { const o = z.over; el.hidden = true; const got = { ...z.got }, title = spoken(z), run = z.run, ran = z.coming.length > 0 || z.dead.some(a => a.up), no = quit; quit = false; if (o) g.raid = null; g = z = null; busy = false; el.classList.remove('busy'); going++; done({ lost: !!o, got, title, run, stay: !no && !ran }); }, shut = () => { el.classList.add('leaving'); setTimeout(() => { el.classList.remove('leaving'); over(); }, still.matches ? 0 : 260); };

  function toward() { const d = {}, q = z.exits.map(e => e.room); q.forEach(i => { d[i] = 0; }); while (q.length) { const i = q.shift(); for (const { to } of D.beside(z, i)) if (d[to] === undefined) { d[to] = d[i] + 1; q.push(to); } } const bad = i => z.dead.some(a => a.up && a.room === i) ? 5 : z.dead.some(a => a.room === i && z.rooms[i].seen) ? .5 : 0; return D.beside(z, z.at).sort((a, b) => d[a.to] + bad(a.to) - d[b.to] - bad(b.to))[0]?.to; }
  el.addEventListener('click', e => {
    if (!g) return; const c = s => e.target.closest(s); let n; chain++;
    if (busy) { if (brawl) hasty = true; if ((n = c('[data-it]')) && !want.includes(+n.dataset.it) && want.length < 6) { want.push(+n.dataset.it); n.classList.add('picked'); } return; }
    if (ask) { if (performance.now() - ask.shown < 320) return; if (n = c('[data-ask]')) return ask.acts[+n.dataset.ask][1](); if (ask.acts.length === 1) return ask.acts[0][1](); return still.matches || $('#ask .acts2').animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], 220); }
    if (n = c('[data-act]')) { const k = n.dataset.act; if (k === 'away') return away(); if (k.startsWith('in')) return act(() => D.enter(g, +k.slice(2))); if (k === 'hit') return swing(); if (k === 'gun') return swing(true); if (k.startsWith('wedge')) return act(() => D.wedge(g, +k.slice(5))); if (k === 'all') return all(); if (k === 'mine') return act(() => D.secure(g)); if (k === 'brace') return act(() => D.brace(g)); if (k === 'back') return out_(); if (k === 'next') { const i = onward(); return i >= 0 && walk(i); } return act(() => D.slip(g, k === 'window' ? k : +k.slice(3))); }
    if (n = c('.dd')) return z.dead.some(q => q.id === +n.dataset.id && q.room === z.at) && swing(); if (n = c('[data-it]')) return pick(+n.dataset.it);
    if (n = c('.way.can')) { const i = +n.dataset.way; return act(() => z.at < 0 ? D.enter(g, i) : D.slip(g, i)); } if (n = c('[data-go]')) { const i = +n.dataset.go; if (z.at >= 0 && i !== z.at && (near(i) || z.rooms[i].seen)) return walk(i); if (z.at < 0 && z.exits[0].room === i) return act(() => D.enter(g, 0)); }
  });
  let quit = false;                                                 // they never went in, or they've had enough
  function away() { busy = quit = true; const r = D.run(g); D.finish(g, r); if (!r.home) r.home = true; keep(); shut(); }

  // One finger drags the building about, wherever it lands. A tap's still a tap
  { const f = $('#floor'); let at = null, dragged = 0; const end = () => { if (at?.on) dragged = performance.now(); at = null; };
    f.addEventListener('pointerdown', e => { if (!e.isPrimary) { end(); return; } at = g && !ask && e.button === 0 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
    addEventListener('pointermove', e => { if (!at || e.pointerId !== at.id) return; const dx = e.clientX - at.x, dy = e.clientY - at.y, svg = f.querySelector('svg'); if (!svg || !g) return end(); if (!at.on) { if (Math.hypot(dx, dy) < 9) return; at.on = true; at.x = e.clientX; at.y = e.clientY; going++; return; }
      const v = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), k = Math.min(r.width / v.width, r.height / v.height), lim = (x, a, b) => Math.max(a, Math.min(b, x)); at.x = e.clientX; at.y = e.clientY; cam = [lim(v.x + v.width / 2 - dx / k, 0, 100) - v.width / 2, lim(v.y + v.height / 2 - dy / k, 0, z.H) - v.height / 2, v.width, v.height]; svg.setAttribute('viewBox', cam.map(num).join(' ')); });
    addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('touchstart', e => { if (e.touches.length > 1) end(); }, { passive: true });
    f.addEventListener('click', e => { if (performance.now() - dragged < 60) { e.stopPropagation(); e.preventDefault(); } }, true); }

  // Two fingers zoom it. It settles again when they next move
  function zoom(m0) {
    const svg = $('#floor svg'); if (!svg || ask) return null; going++; const v = svg.viewBox.baseVal, w0 = v.width, h0 = v.height, r = svg.getBoundingClientRect(), mx = r.x + r.width / 2, my = r.y + r.height / 2, k0 = Math.min(r.width / w0, r.height / h0), p = [v.x + w0 / 2 + (m0[0] - mx) / k0, v.y + h0 / 2 + (m0[1] - my) / k0];
    return { move(f, m) { const s = Math.max(32 / w0, Math.min(170 / w0, 1 / f)), k = k0 / s, lim = (x, a, b) => Math.max(a, Math.min(b, x)), cx = lim(p[0] - (m[0] - mx) / k, 0, 100), cy = lim(p[1] - (m[1] - my) / k, 0, z.H); cam = [cx - w0 * s / 2, cy - h0 * s / 2, w0 * s, h0 * s]; svg.setAttribute('viewBox', cam.map(num).join(' ')); } };
  }

  return {
    zoom, async open(game, r) {
      g = game; el.hidden = false; el.classList.add('in'); setTimeout(() => el.classList.remove('in'), 600); const s = r.stops[r.leg]; quick = ''; talk = ask = null; want = []; chain++; $('#ask').hidden = true; $('#here').innerHTML = ''; $('#in-title').textContent = s.title; $('#floor').innerHTML = $('#say').innerHTML = $('#bag').innerHTML = $('#do').innerHTML = $('#noise').innerHTML = ''; $('#in-room').textContent = '';
      if (!g.raid || g.raid.run !== r.id) { let ring = null; try { ring = await outline(s.id); } catch { /* a plain box, then */ } if (g !== game) return; D.start(g, r, D.plan(g, r, ring)); keep(); }
      z = g.raid; build(); sound.play('door', { near: .25 }); if (z.at < 0) speak(z.back || (z.exits.length > 1 ? 'door' : 'one'), {}, z.back && D.knew(g)?.id); show(); if (z.gone) act(() => []); else if (z.at >= 0) { const t = z.rooms[z.at].items.find(a => a.who || a.dog); if (t) act(() => [{ e: t.who ? 'meet' : 'dog', item: t.id }]); else if (D.here(z).some(q => q.kin)) act(() => [{ e: 'kin' }]); }
    },
    get on() { return !!g; }, get z() { return z; }, show: () => show(), get busy() { return busy || !g; }, crew: who
  };
}
