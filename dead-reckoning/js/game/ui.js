// The game on screen: the clock, the dock, planning runs, trouble, and home.
import * as sim from './sim.js';
import { SKILL, TRAIT } from './people.js';
import { DANGER, GOODS, KIT, LABEL, amount, expect, rate } from './stock.js';
import * as H from './hold.js';
import { fill, group, many, seen, sight, spot } from './dead.js';
import { along, load as streets, net, route, snap, stretch } from '../streets.js';
import { nearby, ring, within } from '../ground.js';
import { around } from '../tiles.js';
import { sound } from '../sound.js';
import { crowd, picture, ready } from '../crowd.js';
import { thing } from '../kinds.js';
import { face, picture as art } from './face.js';
import { site } from '../building.js';
import { toLL } from '../geo.js';
import { exportSave, importSave } from '../save.js';

const NORMAL = 3, FAST = 4, ASLEEP = 14;                              // game minutes a second, and how much quicker the fast button is
sim.setup(crowd); const armedCrowd = ready().catch(() => {});

export function makeGame({ M, $, esc, open, close, fly, hint, state, save, visit }) {
  const { map } = M; let g = state.game || null, speed = 0, acc = 0, last = 0, looping = false, shown = '', saved = 0, plan = null, walkers = new Map(), mobs = new Map(), crew = null, told = 0, ground = false, rm = null, party = false, moan = 0, knock = 0;
  const boxes = (n, of = 5, label = '') => `<span class="boxes" role="img" aria-label="${label || `${n} out of ${of}`}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(of - n)}</span>`;
  const good = (k, n) => `<li>${thing(k)}<b>${n}</b><span>${LABEL[k]}</span></li>`, ll = p => toLL(p[0], p[1]);
  const names = ids => sim.sentence(ids.map(id => sim.member(g, id).name)), busy = () => party || ['#card', '#key', '#credits', '#home', '#plan', '#ring', '#find', '#note', '#picking'].some(s => !$(s).hidden);
  const chance = p => p < .02 ? 'Tiny' : p < .4 ? `1 in ${Math.round(1 / p)}` : p < .6 ? 'Evens' : 'Likely', plaster = '<svg viewBox="0 0 32 20" aria-hidden="true"><rect x="1.500" y="3" width="29" height="14" rx="6"/><path d="M11 3v14M21 3v14"/><path class="r" d="M16 6.500v7M12.500 10h7"/></svg>';
  const risky = p => `<i class="risk${p >= .25 ? ' high' : ''}" role="img" aria-label="Chance someone’s hurt: ${chance(p)}">${plaster}${chance(p)}</i>`, banner = (img, plate, small = '', x = 'data-close aria-label="Close"') => `<header class="pic" style="background-image:url(art/${img}.webp)"><div class="plate"><h2>${plate}</h2>${small ? `<small>${small}</small>` : ''}</div><button class="x" ${x}></button></header>`;
  const chip = (on, attr, label, more = '', off) => `<button class="chip" aria-pressed="${!!on}" ${attr}${off ? ' disabled' : ''}><b>${label}</b>${more ? `<small>${more}</small>` : ''}</button>`, big = t => t[0].toUpperCase() + t.slice(1);
  const keep = () => { saved = g ? g.t : 0; return save({ game: g }); };

  /* The clock */
  const running = () => g && speed && !g.ask && !g.event && !busy() && !sim.over(g);
  function loop(now) {
    if (!running()) { looping = false; return go(); }
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    acc += dt * NORMAL * (speed === 1 ? 1 : sim.dark(g.t) && !g.runs.length ? ASLEEP : FAST);
    while (acc >= 1) { acc--; const d = sim.day(g.t), h = Math.floor(sim.hour(g.t)); if (!sim.tick(g)) { acc = 0; break; } if (h === 5 && Math.floor(sim.hour(g.t)) === 6) { acc = 0; speed = 0; keep(); dock(); draw(); return morning(d); } if (g.ask || g.event || sim.over(g)) { acc = 0; break; } }
    listen(now); notices(); draw(); dock(); if (g.t - saved >= 30) keep();
    if (g.ask) { keep(); looping = false; return trouble(); } if (g.event) { looping = false; return happened(); } if (sim.over(g)) { keep(); looping = false; return ended(); }
    requestAnimationFrame(loop);
  }
  function go() { if (rm && $('#ring').hidden) { rm = null; draw(true); } if (g && !looping && !busy()) { if (g.ask) return trouble(); if (g.event) return happened(); if (sim.over(g)) return ended(); } if (!looping && running()) { looping = true; last = performance.now(); requestAnimationFrame(loop); } else dock(); }
  function notices() {
    if (g.toast) { hint(g.toast); g.toast = null; }
    for (; told < g.log.length; told++) { const e = g.log[told]; if (e.kind === 'scrap') hint(`${e.at}: ${e.text}`); else if (e.kind === 'find') hint(e.text); else if (e.kind === 'dead') { hint(e.text); } }
    if (g.log.length >= 160) told = Math.min(told, g.log.length);
  }

  // What can be heard from home, and from the street if anyone's out on it
  const compass = (x, y) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(Math.atan2(x - g.base.x, y - g.base.y) / Math.PI * 4 + 8) % 8], side = (x, y, from) => { const a = map.project(ll([x, y])), b = map.project(ll(from)); return (a.x - b.x) / 260; };
  function listen(now) {
    if (g.alert) { const q = group(g, g.alert.id), s = q && net.edges[snap(q.x, q.y)?.id]?.name; g.alert = null; if (q) { if (speed > 1) speed = 1; hint(`${big(many(q.n))}, coming ${s ? `along ${s}` : 'this way'}.`); sound.play('warn'); } }
    for (const n of g.noise || []) { M.ripple(ll([n.x, n.y]), 60 + n.v * 420); } g.noise = [];
    const ears = [[g.base.x, g.base.y], ...g.runs.filter(r => r.phase === 'walk').map(sim.near)]; let near = [];
    for (const q of g.dead || []) for (const e of ears) { const d = Math.hypot(q.x - e[0], q.y - e[1]), far = q.mode === 'hunt' || q.mode === 'chase' ? 380 : 260; if (d > far) continue; near.push([q, (1 - d / far) * (.45 + Math.min(q.n, 30) / 45) * (far > 300 ? 1.15 : .7), side(q.x, q.y, e)]); if (q.mode === 'hunt' && !q.told && !q.heard && e === ears[0] && sim.home(g).length) { q.heard = true; if (speed > 1) speed = 1; hint(`Something’s out there. To the ${compass(q.x, q.y)}, and getting louder.`); } }
    if (now > moan && near.length) { const [q, v, pan] = near[Math.floor(Math.random() * near.length)]; sound.play('groan', { near: Math.min(.95, v), pan }); moan = now + (q.mode === 'hunt' ? 700 : 2200) + Math.random() * 2600; }
    if (now > knock && crew) { knock = now + 4500 + Math.random() * 5000; const w = H.next(g); if (w) sound.play('hammer', { near: .42, pan: side(...w.at, ears[0]) }); }
  }
  // The streets and buildings round the base. Nothing walks and nothing's closed off until these have come
  async function land() {
    const at = g.base; ground = false; H.world.near = [];
    for (let i = 0; i < 8; i++) try {
      const [, , b] = await Promise.all([armedCrowd, streets(at.x - 1100, at.y - 1100, at.x + 1100, at.y + 1100), around(at.x, at.y, 760)]); if (g?.base.id !== at.id) return;
      H.world.near = b; ground = true; fill(g); draw(true); return dock();
    } catch { await new Promise(r => setTimeout(r, 4000 * (i + 1))); if (g?.base.id !== at.id) return; }
  }

  /* The dock: a watch, and what you've got */
  const SEG = { a: 'M4 1H16L12 6H8z', b: 'M18 2V15L13 12V7z', c: 'M18 17V30L13 25V20z', d: 'M4 31H16L12 26H8z', e: 'M2 17V30L7 25V20z', f: 'M2 2V15L7 12V7z', g: 'M4 16L7 13.500H13L16 16L13 18.500H7z' }, ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  const lcd = t => `<svg class="lcd" viewBox="0 0 92 32" role="img" aria-label="${t}">${[0, 1, 3, 4].map((i, n) => `<g transform="translate(${n * 21 + (n > 1 ? 8 : 0)} 0)">${Object.entries(SEG).map(([s, d]) => `<path d="${d}"${ON[t[i]].includes(s) ? '' : ' class="off"'}/>`).join('')}</g>`).join('')}<path d="M43.500 9h3v3.500h-3zM43.500 20h3v3.500h-3z"/></svg>`;
  $('#dock').innerHTML = `<div class="clock"><div class="watch" id="when"></div><button class="tab" data-speed="0" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><button class="tab" data-speed="1" aria-label="Play"><svg viewBox="0 0 24 24"><path class="f" d="M8 5l11 7-11 7z"/></svg></button><button class="tab" data-speed="2" aria-label="Fast"><svg viewBox="0 0 24 24"><path class="f" d="M3 6l9 6-9 6zM12 6l9 6-9 6z"/></svg></button><button class="tab dark" id="go-home">Home</button></div><ul class="stock" id="stock"></ul>`;
  $('#dock').addEventListener('click', e => { const b = e.target.closest('[data-speed]'); if (b) { speed = +b.dataset.speed; if (speed) close(); go(); dock(); } if (e.target.closest('#go-home')) goHome(); });
  function dock() {
    $('#dock').hidden = !g; $('#open-ring').hidden = !g || !ground || !$('#picking').hidden || sim.over(g); document.body.classList.toggle('playing', !!g); if (!g) return;
    const t = sim.clock(g.t), low = k => (k === 'food' || k === 'water') && sim.days(g, k) < 1, key = [t, speed, sim.day(g.t), g.rain, ...GOODS.map(k => Math.floor(g.stock[k])), sim.living(g).length].join();
    if (key === shown) return; shown = key;
    $('#when').innerHTML = `${lcd(t)}<span>DAY ${sim.day(g.t)}${g.rain ? ' <svg viewBox="0 0 24 18" aria-label="Raining"><path d="M6 10a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.500 3.500 0 0 1 1 7zM7 13l-1 4M12 13l-1 4M17 13l-1 4"/></svg>' : ''}</span>`;
    for (const b of $('#dock').querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', +b.dataset.speed === speed);
    $('#stock').innerHTML = GOODS.map(k => `<li class="${low(k) ? 'low' : ''}" aria-label="${LABEL[k]} ${Math.floor(g.stock[k])}">${thing(k)}<b>${Math.floor(g.stock[k])}</b></li>`).join('');
    const h = sim.hour(g.t), n = h < 4.5 || h >= 21.5 ? 1 : h < 6 ? (6 - h) / 1.5 : h >= 19.5 ? (h - 19.5) / 2 : 0; $('#night').style.opacity = n * .42;
  }

  /* What's drawn on the map */
  const line = pts => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(ll) } });
  let drawn = '', held = '';
  function crowds() {
    const eyes = sight(g), wide = eyes.map(([x, y, r]) => [x, y, r + 45]), here = new Set();
    for (const q of g.dead || []) if (q.told || seen(g, q, mobs.has(q.id) ? wide : eyes)) { here.add(q.id); let m = mobs.get(q.id); if (!m) mobs.set(q.id, m = M.mob(() => { const s = g && group(g, q.id); if (s) hint(`${big(many(s.n))}${s.mode === 'hunt' ? ', and they know where you live' : ''}.`); })); m.move(ll(spot(q, running() ? Math.min(1, acc) : 1)), q.n, q.mode === 'hunt' || q.mode === 'chase' ? 'hunt' : '', many(q.n)); }
    for (const [id, m] of mobs) if (!here.has(id)) { m.remove(); mobs.delete(id); }
    const w = H.next(g), who = w ? sim.home(g).filter(p => H.posted(g, p)) : []; if (!who.length) { crew?.remove(); crew = null; } else { crew ||= M.walker(() => { const n = g && H.next(g); if (n) bar(n.id); }); crew.move(ll(w.at), who, `${names(who.map(p => p.id))}, building`); }
  }
  const plank = (w, up) => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy) || 1, k = 2.5 / l; return { a: ll([w.a[0] - dx * k, w.a[1] - dy * k]), b: ll([w.b[0] + dx * k, w.b[1] + dy * k]), p: { id: w.id || 0, up, lvl: w.lvl || 1, hp: up ? w.hp / H.TOUGH[w.lvl] : 1 } }; };
  function ground_(force) {                                          // the ring, the barricades and what's yours
    if (rm || party) return; const key = [g.zone?.len, g.zone?.ids.length, g.walls.map(w => [w.id, w.made >= 1, w.lvl, Math.round(w.hp / H.TOUGH[w.lvl] * 4)]), g.held.map(b => b.id + (b.job || ''))].join('|'); if (key === held && !force) return; held = key;
    M.zone(g.zone ? g.zone.ways.map(w => w.map(ll)) : [], g.zone ? g.zone.ids : []); M.bars(g.walls.map(w => plank(w, w.made >= 1 ? 1 : 0))); M.held(g.held);
  }
  function draw(force) {
    if (!g) { for (const s of [walkers, mobs]) { for (const m of s.values()) m.remove(); s.clear(); } crew?.remove(); crew = null; M.runs([]); M.marks([], []); M.zone([], []); M.bars([]); M.held([]); drawn = held = ''; return; }
    crowds(); ground_(force);
    for (const r of g.runs) {
      let m = walkers.get(r.id);
      if (!m) { m = M.walker(() => runCard(r.id)); walkers.set(r.id, m); }
      const extra = running() && r.phase === 'walk' && !r.wait && !r.camp ? acc * sim.pace(g, sim.party(g, r), r.mode) : 0, at = along(r.path, Math.min(r.d + extra, r.path.len)); m.move(ll(at), sim.party(g, r), names(r.who));
    }
    for (const [id, m] of walkers) if (!g.runs.some(r => r.id === id)) { m.remove(); walkers.delete(id); }
    const key = g.runs.map(r => [r.id, r.leg, r.home, Math.round(r.path.len)]).join() + '|' + Object.values(g.places).map(p => (p.all ? 1 : 0) + (p.nest ? 2 : 0)).join('') + !!plan + g.held.length;
    if (key === drawn && !force) return; drawn = key;
    if (!plan) M.runs(g.runs.flatMap(r => [line(r.path.pts), ...(r.home ? [] : [...r.legs.slice(r.leg + 1), r.homes.at(-1)].map(l => line(l.pts)))]));
    const p = Object.entries(g.places).filter(([id]) => !H.held(g, +id)); M.marks(p.filter(([, q]) => !q.all).map(([id]) => +id), p.filter(([, q]) => q.nest && q.all).map(([id]) => +id));
  }
  function wash(on) { armedCrowd.then(() => M.danger(on ? picture((x, y) => g ? sim.danger(g, x, y) : .06 + crowd(x, y) * .66) : null)); }

  /* Choosing a base */
  function begin(b) {
    g = sim.begin(site(b), (Math.random() * 4294967295) >>> 0); told = 0; speed = 0; const kept = save({ game: g, base: null, met: true }); navigator.storage?.persist?.().catch(() => {});
    M.base(g.base.id); close(); land(); dock(); draw();
    note('Four of you', `<ul class="crew">${g.people.map(p => `<li>${face(p)}<b>${esc(p.name)}</b><span>${p.job}. ${SKILL[p.skill]}.</span><small>${traits(p)}</small></li>`).join('')}</ul>`, [['Shut the door', () => { speed = 1; go(); if (!kept) hint('Your phone won’t let this page save. This game will be gone when you close it.'); }]]);
  }
  const traits = p => p.traits.map(t => `${TRAIT[t][0]} (${TRAIT[t][1]})`).join(', ');

  /* A note that needs an answer */
  function note(title, body, buttons, sub = '', img = '', who = []) {
    $('#note').innerHTML = `<div class="note${img ? ' scene' : ''}">${img ? `<div class="shot" style="background-image:url(art/${img}.webp)">${who.length ? `<span class="faces${who.length > 2 ? ' lots' : ''}">${who.map(face).join('')}</span>` : ''}</div>` : ''}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${body}<div class="acts">${buttons.map(([l, , more, plain, risk], i) => `<button class="${more || plain ? 'opt' : 'go'}" data-i="${i}"><b>${l}</b>${more ? `<small>${more}</small>` : ''}${risk !== undefined ? risky(risk) : ''}</button>`).join('')}</div></div>`;
    $('#note').hidden = false; $('#note').scrollTop = 0; $('#note').onclick = e => { const f = e.target.closest('[data-def]'); if (f) { sim.defend(g, +f.dataset.def); return trouble(true); } const b = e.target.closest('[data-i]'); if (!b) return; $('#note').hidden = true; $('#note').onclick = null; buttons[b.dataset.i][1](); };
    dock();
  }
  function trouble(again) {
    const a = g.ask, c = a.c, r = g.runs.find(q => q.id === a.run), o = sim.options(g), q = c.gid && group(g, c.gid), w = c.wid && H.wall(g, c.wid), at = r ? sim.near(r) : w ? w.at : q ? [q.x, q.y] : [g.base.x, g.base.y]; open(null); M.pick(null); draw();
    if (!again) sound.play({ siege: w ? 'thud' : 'door', door: 'door', fall: 'crash', inside: 'glass', crowd: 'groan', chased: 'groan', caught: 'groan', shutin: 'groan' }[a.kind] || 'thud', { near: a.kind === 'siege' || a.kind === 'door' ? .9 : .5 });
    const post = a.kind === 'siege' ? `<div class="chips two posts">${H.able(g).map(p => chip(c.who.includes(p.id), `data-def="${p.id}"`, face(p) + esc(p.name), `${SKILL[p.skill]}. ${condition(p)}`)).join('')}</div>` : '', title = r ? esc(names(r.who)) : a.kind === 'swap' ? 'At the door' : a.kind === 'siege' ? w ? esc(big(H.street(w))) : 'The door' : a.kind === 'caught' ? 'On the barricade' : a.kind === 'shutin' ? 'Inside the ring' : 'Something’s outside';
    if (!again) fly(ll(at), Math.max(map.getZoom(), 16), { top: 60, bottom: Math.min(innerHeight * .55, 380), left: 0, right: 0 }); document.body.classList.add('asking');
    note(title, `<p>${esc(c.text)}</p>${post}`, o.map((x, i) => [esc(x.label), () => answer(i, x.label), x.cost || '', true, x.risk]), sim.clock(g.t), scene(a, r), r ? sim.party(g, r) : a.kind === 'caught' || a.kind === 'shutin' ? c.who.slice(0, 3).map(id => sim.member(g, id)) : []);
  }
  const scene = (a, r) => a.kind === 'siege' ? !a.c.wid ? 'door' : sim.dark(g.t) ? 'siege' : 'siegeday' : a.kind !== 'inside' ? a.kind : ['food', 'tools', 'medicine', 'gear', 'tech', 'shop', 'fuel'].includes(r.stops[r.leg].kind) ? 'aisle' : r.stops[r.leg].floors > 2 ? 'stairs' : 'ajar';
  function answer(i, label = '') {
    const who = g.ask.run, shut = !!g.zone, res = sim.choose(g, i), r = g.runs.find(q => q.id === who); keep(); draw(); dock(); document.body.classList.remove('asking'); told = g.log.length;
    const through = shut && !g.zone; if (/^Shoot/.test(label)) sound.play('shot', { near: .85 }); if (through) sound.play('crash', { near: .9, late: .35 });
    if (res.over) return note('That’s everyone', `<p>${esc(res.text)}</p>`, [['Go on', ended]], '', 'lost');
    if (g.ask && !res.died) return trouble();
    if (through) return note('They’re through', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', 'breach');
    if (res.hit) return note(res.died ? 'One fewer' : r ? esc(names(r.who)) : 'Morning’s a way off', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', res.died ? 'lost' : 'hurt', res.died ? g.people.filter(p => p.dead && p.dead.t === Math.floor(g.t)) : r ? sim.party(g, r) : []);
    if (res.text) hint(res.text); go();
  }
  function morning() {
    M.base(g.base.id); sound.play('dawn', { near: .5 }); const d = sim.day(g.t);
    if (ground && d > 1 && !g.walls.length && !g.nudge) { const r = first(), p = sim.living(g).find(p => p.skill === 'build') || sim.living(g)[0]; if (r) { g.nudge = `${p.name} has paced it out. ${COUNT[r.add.length] || r.add.length} barricades would shut off ${H.names(r.zone)[0] || 'the street'}.`; sim.note(g, g.nudge, 'wall'); keep(); } }
    goHome(true);
  }

  /* Good news */
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  function happened() { const e = g.event; g.event = null; keep(); return e.kind === 'closed' ? closed(e) : taken(e); }
  function closed(e) {
    if (!g.zone) return go(); open(null); M.pick(null); hint(); party = true; held = ''; const ways = g.zone.ways.map(w => [Math.hypot(w[0][0] - g.base.x, w[0][1] - g.base.y), w.map(ll)]).sort((a, b) => a[0] - b[0]).map(w => w[1]), still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(), last = -1;
    M.zone([], []); M.bars(g.walls.map(w => plank(w, w.made >= 1 ? 1 : 0))); frame(g.zone.ways.flat(), null); sound.play('hammer', { near: .5 }); sound.play('bells', { near: .75, late: .7 }); let n = -1;
    const sweep = now => { if (!g?.zone) { party = false; return; } const k = still ? 1 : Math.max(0, Math.min(1, (now - t0 - 650) / 1500)), m = Math.ceil(ways.length * k); if (m !== n) { n = m; M.zone(ways.slice(0, m), k === 1 ? g.zone.ids : null); } if (k < 1) return requestAnimationFrame(sweep); setTimeout(done, still ? 300 : 1100); };
    const done = () => { party = false; if (!g) return; draw(true); const st = e.names.map(esc);
      note(e.first ? 'The ring’s closed' : e.again ? 'Closed again' : 'A bigger ring', `<p>${e.first ? `Nobody’s coming down ${st[0] || 'here'} without knocking.` : e.again ? 'Nobody mention who left it open.' : `${e.n - e.before} more buildings than you had yesterday.`}</p><dl class="sum"><div><dt>Buildings inside</dt><dd>${e.n}</dd></div><div><dt>Barricades</dt><dd>${e.walls}</dd></div><div><dt>Day</dt><dd>${sim.day(g.t)}</dd></div></dl>`, [['Carry on', go]], sim.sentence(st), 'closed', sim.living(g).slice(0, 4)); };
    requestAnimationFrame(sweep);
  }
  function taken(e) {
    const b = H.held(g, e.id); if (!b) return go(); draw(true); sound.play('good', { near: .6 }); const rich = g.stock.materials >= H.FITOUT * H.thrift(g), s = H.suits(b), can = rich ? [...s, ...['kitchen', 'infirmary', 'beds', 'workshop'].filter(j => !s.includes(j))].filter(j => !H.doing(g, j)).slice(0, 3) : [];
    note(esc(b.title), `<p>Yours now.</p>${e.got.length ? `<ul class="goods">${e.got.map(([k, n]) => good(k, n)).join('')}</ul>` : ''}`, [...can.map(j => [H.JOB[j][0], () => { H.fitOut(g, b, j); keep(); draw(true); go(); }, `${H.JOB[j][1]}${s.includes(j) ? '' : ', just about'}. ${Math.ceil(H.FITOUT * H.thrift(g))} materials`]), [can.length ? 'Decide later' : 'Good', go]], sim.clock(g.t), art(b));
  }

  /* Barricades: say what you want inside, and see what it would take */
  const SIZES = [30, 60, 100, 150, 210, 280];
  function plot(i, want, not) { const r = ring(g.base, { size: SIZES[i], walls: g.walls.filter(w => w.made > 0), want: [...g.held.map(b => [b.x, b.y]), ...want], not }); return r && !r.zone.open ? { ...r, i, ids: H.shutIn(r.zone).map(b => b.id) } : null; }
  function first() { const least = Math.max(8, (g.zone?.ids.length || 0) * 1.3); let best = null; for (let i = 0; i < SIZES.length; i++) { const r = plot(i, [], []); if (r?.add.length) { best = r; if (r.ids.length >= least) break; } } return best; }
  function openRing() {
    if (!g || !ground) return; plan = null; const p = H.unfinished(g).length && g.plan; rm = { want: p?.want || [], not: p?.not || [], r: null, ends: {} }; rm.r = p ? plot(p.i, rm.want, rm.not) : first(); if (!rm.r && p) { rm.want = []; rm.not = []; rm.r = first(); }
    if (!rm.r) { rm = null; return hint(g.zone ? 'That’s as much as you’ll ever hold.' : 'There’s no shutting this place off.'); } M.pick(null); M.runs([]); showRing(true);
  }
  const bill = r => H.price(g, [...r.add, ...H.unfinished(g).filter(w => w.made > 0 && r.use.includes(w))]);
  function showRing(fit) {
    const { r, ends } = rm, cost = bill(r), have = Math.floor(g.stock.materials), todo = r.use.filter(w => !(w.made >= 1)).length, st = H.names(r.zone).slice(0, 2);
    $('#ring').innerHTML = `<header class="slim"><h2>${esc(sim.sentence(st) || g.base.title)}</h2><button class="x" data-close aria-label="Close"></button></header>
      <div class="body"><dl class="sum"><div><dt>Barricades</dt><dd>${todo}${r.use.length > todo ? ` <small>and ${r.use.length - todo} up</small>` : ''}</dd></div><div><dt>Materials</dt><dd class="${cost > have ? 'bad' : ''}">${cost} <small>you have ${have}</small></dd></div><div><dt>Inside</dt><dd>${r.ids.length} <small>buildings</small></dd></div></dl></div>
      <footer><div class="three"><button class="go plain" data-step="-1"${ends[-1] === r.i ? ' disabled' : ''}>Smaller</button><button class="go plain" data-step="1"${ends[1] === r.i || r.i === SIZES.length - 1 ? ' disabled' : ''}>Bigger</button><button class="go" data-build${todo ? '' : ' disabled'}>Build it</button></div></footer>`;
    open('#ring'); M.zone(r.zone.parts.map(([id, a, b]) => stretch(id, a, b).map(ll)), r.ids); M.bars([...g.walls.filter(w => w.made > 0).map(w => plank(w, w.made >= 1 ? 1 : 0)), ...r.add.map(w => plank(w, 0))]);
    if (fit) frame(r.use.flatMap(w => [w.a, w.b]), '#ring');
  }
  $('#ring').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !rm) return;
    if (b.dataset.step) { const d = +b.dataset.step, n = rm.r.ids.length; let r = null; for (let i = rm.r.i + d; i >= 0 && i < SIZES.length; i += d) { const q = plot(i, rm.want, d < 0 ? rm.not : []); if (q && (q.ids.length - n) * d > 0) { r = q; break; } } if (r) { if (d > 0) rm.not = []; rm.r = r; rm.ends = {}; } else if (d < 0 && rm.want.length) { rm.want = []; rm.r = plot(rm.r.i, [], rm.not) || rm.r; } else rm.ends[d] = rm.r.i; showRing(!!r); }
    if ('build' in b.dataset) { const { r, want, not } = rm; H.plan(g, r.add); g.plan = { i: r.i, want, not }; rm = null; const p = put(); keep(); close(); draw(true); hint(p ? `${p.name} is on the barricades.` : 'There’s nobody in to build it.'); if (!speed) speed = 1; go(); }
  });
  $('#open-ring').onclick = openRing;
  function put() { const at = sim.home(g); let p = at.find(p => p.task === 'wall'); if (!p) { p = at.filter(p => p.hp >= 35 && p.tired < 88).sort((a, b) => (b.skill === 'build') - (a.skill === 'build') || a.tired - b.tired)[0]; if (p) p.task = 'wall'; } return p; }
  function tap([x, y]) {                                             // in or out
    if (!rm) return false; const off = p => Math.hypot(p[0] - x, p[1] - y) > 45, in_ = within(rm.r.zone, x, y), d = Math.hypot(x - g.base.x, y - g.base.y); if (d > 540) { hint('Nobody’s hauling timber that far.'); return true; } if (in_ && d < 20) return true;
    const want = in_ ? rm.want.filter(off) : [...rm.want, [x, y]], not = in_ ? [...rm.not, [x, y]] : rm.not.filter(off), r = plot(rm.r.i, want, not);
    if (!r || within(r.zone, x, y) === in_) hint(in_ ? 'That one has to stay in.' : 'There’s no shutting that off.'); else { Object.assign(rm, { r, want, not, ends: {} }); showRing(); } return true;
  }
  function bar(id) {                                                 // one you've built, or mean to
    const w = g && H.wall(g, id); if (!w || plan) return false; const up = w.made >= 1, s = Math.max(1, Math.ceil(w.hp / H.TOUGH[w.lvl] * 5)), more = Math.ceil(H.price(g, [{ cls: w.cls, made: 0 }]) * 1.2), back = Math.floor(H.price(g, [{ cls: w.cls, made: 0 }]) * w.made * .6);
    $('#card').innerHTML = `<header><h2>${esc(big(H.street(w)))}</h2><button class="x" data-close aria-label="Close"></button><p class="sub">${up ? H.LEVEL[w.lvl] : w.made > 0 ? 'Half built' : 'Not started'}</p></header><div class="body"><dl class="marks">${up ? `<div><dt>Strength</dt><dd>${boxes(s)}<span>${['One good shove', 'Going', 'Knocked about', 'Holding', 'Sound'][s - 1]}</span></dd></div>` : `<div><dt>Materials</dt><dd class="one">${H.price(g, [w])} to finish</dd></div>`}${up && w.want > w.lvl ? `<div><dt>Next</dt><dd class="one">${H.LEVEL[w.want]}</dd></div>` : ''}</dl></div>
      <footer><div class="pair"><button class="go plain" data-bar="off">${w.made > 0 ? `Take it down` : 'Leave it out'}</button>${up && w.lvl < 3 ? `<button class="go" data-bar="up"${w.want > w.lvl ? ' disabled' : ''}>Make it stronger<small>${more} materials</small></button>` : '<button class="go" data-bar="plan">Change the ring</button>'}</div></footer>`;
    M.pick(null); open('#card'); fly(ll(w.at), Math.max(map.getZoom(), 16.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
    $('#card').querySelector('footer').onclick = e => { const d = e.target.closest('[data-bar]')?.dataset.bar; if (!d) return; if (d === 'plan') return openRing(); if (d === 'off') { const n = H.remove(g, w); hint(n ? `${n} materials back.` : ''); } else { w.want = w.lvl + 1; const p = put(); hint(p ? `${p.name} is on it.` : 'There’s nobody in to do it.'); } keep(); close(); draw(true); };
    return true;
  }
  const uses = b => { const s = H.suits(b), cost = b.fitted ? 1 : Math.ceil(H.FITOUT * H.thrift(g)); return `<h3>Used for</h3><div class="chips two">${Object.entries(H.JOB).sort((a, c) => s.includes(c[0]) - s.includes(a[0])).map(([j, [l, t]]) => chip(b.job === j, `data-job="${j}" data-b="${b.id}"`, l, s.includes(j) ? t : `${t}, just about`, b.job !== j && g.stock.materials < cost)).join('')}</div>`; };
  const use = d => { const b = H.held(g, +d.b); H.fitOut(g, b, d.job); sound.play('hammer', { near: .4 }); keep(); draw(true); dock(); return b; };

  /* The end */
  function ended() {
    const n = sim.day(g.t), best = Math.max(state.best || 0, n), was = state.best || 0; save({ best }); open(null);
    note('Nobody left', `<p>${esc(g.base.title)} was yours for ${n} day${n > 1 ? 's' : ''}.</p><ul class="crew">${g.people.map(p => `<li>${face(p)}<b>${esc(p.name)}</b><span>Day ${sim.day(p.dead.t)}. ${esc(p.dead.how[0].toUpperCase() + p.dead.how.slice(1))}.</span></li>`).join('')}</ul>${was ? `<p>${n > was ? `Your longest yet. It was ${was}.` : `Your longest is ${best} days.`}</p>` : ''}`, [['Start again', reset]], '', 'end');
  }
  function reset() { g = null; speed = 0; plan = null; rm = null; ground = false; save({ game: null }); M.base(null); shown = ''; draw(); dock(); close(); }

  /* A building, once there's a game on */
  const minutes = (len, mode = 'quiet') => sim.mins(len / ({ quiet: 55, fast: 85 })[mode]);
  function card(b) {
    const mine = g && H.held(g, b.id); if (mine) { const safe = H.enclosed(g, b.id); return `${banner(art(b), esc(b.title), 'Yours')}<div class="body"><p class="sub">${esc([b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', '))} <span class="ref">Page ${b.ref.page}, ${b.ref.square}</span></p><dl class="marks"><div><dt>At night</dt><dd class="one ${safe || mine.shut ? '' : 'bad'}">${safe ? 'Inside the ring' : mine.shut ? 'Boarded up' : 'Wide open'}</dd></div></dl>${uses(mine)}</div>${safe || mine.shut ? '' : `<footer><button class="go" data-shut="${b.id}"${g.stock.materials < H.BOARD * H.thrift(g) ? ' disabled' : ''}>Board it up<small>${Math.ceil(H.BOARD * H.thrift(g))} materials</small></button></footer>`}`; }
    const p = g.places[b.id], d = sim.siteDanger(g, b), known = p && GOODS.filter(k => p.left[k] >= 1), guess = expect(b), sub = [b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', '), adding = plan && plan.stops.length && !plan.stops.some(s => s.id === b.id);
    const what = p ? (known.length ? `<ul class="goods">${known.map(k => good(k, p.left[k])).join('')}</ul>` : '<p class="verdict">Stripped bare.</p>') : `<ul class="goods">${Object.entries(guess).filter(([, n]) => n >= .7).sort((a, c) => c[1] - a[1]).map(([k, n]) => good(k, amount(n))).join('') || '<li><span>Not much, by the look of it</span></li>'}</ul>`;
    return `${banner(art(b), esc(b.title), esc(b.borough))}
      <div class="body"><p class="sub">${esc(sub)} <span class="ref">Page ${b.ref.page}, ${b.ref.square}</span></p>${b.also ? `<p class="also">Also in here: ${esc(b.also)}.</p>` : ''}${p?.nest && p.all ? '<p class="verdict">Something’s still in there.</p>' : p?.locked && p.all ? '<p class="verdict">Still locked.</p>' : ''}
      <dl class="marks"><div class="danger"><dt>Danger</dt><dd>${boxes(rate(d))}<span>${DANGER[rate(d) - 1]}</span></dd></div><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl>
      <h3>${p ? 'Left inside' : 'Probably inside'}</h3>${what}</div>
      <footer>${plan && plan.stops.some(s => s.id === b.id) ? '<button class="go" data-do="plan">Back to the run</button>' : !plan && H.canClaim(g, b) ? `<div class="pair"><button class="go plain" data-do="run"${p && !p.all ? ' disabled' : ''}>Send a run</button><button class="go" data-do="take">Take it over</button></div>` : `<button class="go" data-do="run"${p && !p.all ? ' disabled' : ''}>${adding ? 'Add this stop' : 'Send a run'}</button>`}</footer>`;
  }
  async function distance(b) { try { const r = await path(g.base, b, 'quiet'), el = $('#far'); if (el) el.textContent = r ? `${r.len < 950 ? Math.round(r.len / 10) * 10 + ' m' : (r.len / 1000).toFixed(1) + ' km'}, ${minutes(r.len)}` : 'No way there on foot'; } catch { const el = $('#far'); if (el) el.textContent = 'The streets didn’t load'; } }

  /* Planning a run */
  let known = new Map(), then = -1;
  async function path(a, b, mode) {                                  // round the crowds you can see, if they're being careful
    await armedCrowd; if (then !== g.t) { then = g.t; known = new Map(); } const k = `${a.id}>${b.id}${mode}`; if (known.has(k)) return known.get(k);
    let bad = null; const eyes = sight(g), more = id => { if (!bad) { bad = new Set(); for (const q of g.dead || []) if (q.told || seen(g, q, eyes)) for (const e of nearby(q.x, q.y)) { const p = net.edges[e].p; for (let i = 0; i < p.length; i += 2) if (Math.hypot(p[i] - q.x, p[i + 1] - q.y) < 55) { bad.add(e); break; } } } return bad.has(id) ? mode === 'quiet' ? 6 : 1.8 : 1; };
    const p = await route(a, b, mode, crowd, more); known.set(k, p); return p;
  }
  async function addStop(b, claim) {
    if (!plan) { const w = sim.home(g).filter(p => sim.fit(p) && !p.wound && p.hp >= 45).sort((a, c) => a.tired - c.tired); plan = { stops: [], who: w.slice(0, Math.min(2, Math.max(1, w.length - 1))).map(p => p.id), mode: 'quiet', want: 'need', armed: true, claim: !!claim }; }
    if (plan.stops.length < 4) plan.stops.push(site(b)); $('#picking').hidden = true; await replan();
  }
  async function replan() {
    const p = plan; p.legs = null; showPlan(); try {
      const legs = [], homes = []; for (const [i, s] of p.stops.entries()) { legs.push(await path(i ? p.stops[i - 1] : g.base, s, p.mode)); homes.push(await path(s, g.base, p.mode)); }
      if (plan !== p) return; p.legs = legs; p.homes = homes; p.none = legs.concat(homes).some(l => !l); p.failed = false;
    } catch { if (plan !== p) return; p.failed = true; }
    showPlan(true);
  }
  function showPlan(fresh) {
    const p = plan, ok = p.legs && !p.none, f = ok && p.who.length ? sim.forecast(g, { ...p, legs: [...p.legs, p.homes.at(-1)] }) : null, risk = f && rate(f.risk), late = f && (sim.dark(f.back) || sim.day(f.back) > sim.day(g.t));
    const top = $('#plan .body')?.scrollTop || 0;
    $('#plan').innerHTML = `<header class="slim"><h2>${p.stops.length > 1 ? `${p.stops.length} stops` : p.claim ? `Take over ${esc(p.stops[0].title)}` : esc(p.stops[0].title)}</h2><button class="x" data-do="cancel" aria-label="Cancel"></button></header>
      <div class="body">${p.stops.length > 1 ? `<ol class="stops">${p.stops.map((s, i) => `<li><span>${esc(s.title)}</span><button data-drop="${i}" class="x small" aria-label="Remove ${esc(s.title)}"></button></li>`).join('')}</ol>` : ''}
      <div class="chips two first">${sim.living(g).map(q => { const away = sim.out(g, q); return chip(p.who.includes(q.id), `data-who="${q.id}"`, `${face(q)}${esc(q.name)}`, away ? 'Out' : `${SKILL[q.skill]}. ${condition(q)}`, away || !sim.fit(q)); }).join('')}</div>
      <div class="chips two">${chip(p.mode === 'quiet', 'data-mode="quiet"', 'Quiet', 'Slow, back streets')}${chip(p.mode === 'fast', 'data-mode="fast"', 'Fast', 'Loud, carry more')}</div>
      ${p.claim ? '' : `<div class="wants">${chip(p.want === 'need', 'data-want="need"', 'Anything')}${GOODS.map(k => `<button class="chip" aria-pressed="${p.want === k}" data-want="${k}" aria-label="${LABEL[k]}">${thing(k)}</button>`).join('')}</div>`}
      ${g.stock.ammo >= 2 ? `<div class="chips two">${chip(p.armed, 'data-armed="1"', `Take ${Math.min(6, Math.floor(g.stock.ammo))} ammunition`)}${chip(!p.armed, 'data-armed=""', 'Go unarmed')}</div>` : ''}</div>
      <footer><dl class="sum"><div><dt>Back about</dt><dd class="${late ? 'bad' : ''}">${f ? sim.clock(Math.round(f.back / 10) * 10) + (sim.day(f.back) > sim.day(g.t) ? ' tomorrow' : '') : '–'}</dd></div><div><dt>Danger</dt><dd>${f ? boxes(risk, 5, DANGER[risk - 1]) : '–'}</dd></div><div><dt>Can carry</dt><dd>${f ? f.cap : '–'}</dd></div></dl>
      ${f && Object.keys(f.kit).length ? `<p class="kit">Taking: ${kitList(f.kit)}</p>` : ''}${p.none ? '<p class="kit">There’s no way there on foot.</p>' : p.failed ? '<p class="kit">The streets didn’t load. Check your signal.</p>' : ''}
      <div class="${p.claim ? '' : 'pair'}">${p.claim ? '' : `<button class="go plain" data-do="more"${p.stops.length >= 4 ? ' disabled' : ''}>Add a stop</button>`}<button class="go" data-do="send"${f ? '' : ' disabled'}>Send them</button></div></footer>`;
    open('#plan'); $('#plan .body').scrollTop = top; M.pick(null);
    if (ok) { const l = [...p.legs, p.homes.at(-1)]; M.runs(l.map(x => line(x.pts))); if (fresh) frame(l.flatMap(x => x.pts)); }
  }
  function frame(pts, over = '#plan') { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), wide = innerWidth >= 760 || innerWidth > innerHeight, h = over ? $(over).offsetHeight : 110, now = map.getPadding(), pad = wide ? { left: over ? 390 : 40, right: 30, top: 70, bottom: 30 } : { left: 34, right: 34, top: 76, bottom: Math.min(h + 20, innerHeight - 190) };
    for (const k in pad) pad[k] -= now[k] || 0;      // the map adds this to whatever it was last given
    map.fitBounds([toLL(Math.min(...xs), Math.min(...ys)), toLL(Math.max(...xs), Math.max(...ys))], { bearing: map.getBearing(), maxZoom: 17, duration: 500, padding: pad }); }
  $('#plan').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !plan) return; const d = b.dataset;
    if (d.who) { const id = +d.who; plan.who = plan.who.includes(id) ? plan.who.filter(x => x !== id) : [...plan.who, id]; showPlan(); }
    else if (d.mode) { if (plan.mode !== d.mode) { plan.mode = d.mode; replan(); } } else if (d.want) { plan.want = d.want; showPlan(); } else if (d.armed !== undefined) { plan.armed = !!d.armed; showPlan(); }
    else if (d.drop) { plan.stops.splice(+d.drop, 1); replan(); } else if (d.do === 'cancel') cancel();
    else if (d.do === 'more') { open(null); $('#picking').hidden = false; }
    else if (d.do === 'send') { const p = plan; plan = null; sim.send(g, p); told = g.log.length; keep(); close(); draw(true); fly(ll([g.base.x, g.base.y]), Math.max(15.2, Math.min(map.getZoom(), 16.5))); if (!speed) speed = 1; go(); }
  });
  function cancel() { plan = null; $('#picking').hidden = true; close(); draw(true); go(); }
  $('#picking').addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'cancel') cancel(); if (d === 'plan') { $('#picking').hidden = true; showPlan(true); } });

  /* People out */
  const kitList = k => Object.entries(k).filter(([, n]) => n > 0).map(([i, n]) => n > 1 ? `${n} ${KIT[i].toLowerCase()}s` : KIT[i].toLowerCase()).join(', ');
  function runCard(id) {
    const r = g.runs.find(q => q.id === id); if (!r) return; const s = r.stops[r.leg], v = sim.pace(g, sim.party(g, r), r.mode), to = (r.path.len - r.d) / v + r.wait, w = sim.party(g, r);
    const doing = r.camp ? 'Holed up until morning' : r.phase === 'search' ? `Inside ${s.title}` : r.home ? `On the way home, ${sim.mins(to)}` : `On the way to ${s.title}, ${sim.mins(to)}`;
    $('#card').innerHTML = `<header><h2>${esc(names(r.who))}</h2><button class="x" data-close aria-label="Close"></button><p class="sub">${esc(doing)}</p></header><div class="body">
      <ul class="folk">${w.map(person).join('')}</ul><h3>Carrying</h3>${sim.list(r.bag).length ? `<ul class="goods">${GOODS.filter(k => r.bag[k] >= 1).map(k => good(k, Math.floor(r.bag[k]))).join('')}</ul>` : '<p class="also">Nothing yet.</p>'}${Object.keys(r.kit).length || r.ammo ? `<p class="also">${[kitList(r.kit), r.ammo ? `${r.ammo} ammunition` : ''].filter(Boolean).join(', ')}</p>` : ''}</div>
      ${r.home && r.phase !== 'walk' ? '' : `<footer><div class="${r.home || r.phase !== 'walk' || r.camp ? '' : 'pair'}">${r.phase === 'walk' && !r.camp ? `<button class="go plain" data-wait="${r.id}"${r.wait > 0 ? ' disabled' : ''}>${r.wait > 0 ? 'Waiting' : 'Wait half an hour'}</button>` : ''}${r.home ? '' : `<button class="go plain" data-recall="${r.id}">Call them home</button>`}</div></footer>`}`; M.pick(null); open('#card'); fly(ll(sim.near(r)), Math.max(map.getZoom(), 15.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
  }
  $('#card').addEventListener('click', e => {
    const w = e.target.dataset.wait, j = e.target.closest('[data-job]'), s = e.target.closest('[data-shut]'); if (w) { const r = g.runs.find(q => q.id === +w); if (r) r.wait += 30; keep(); close(); }
    if (j) { const b = use(j.dataset), top = $('#card .body').scrollTop; $('#card').innerHTML = card(b); $('#card .body').scrollTop = top; } if (s) { H.boardUp(g, H.held(g, +s.dataset.shut)); sound.play('hammer', { near: .5 }); keep(); close(); }
    const id = e.target.dataset.recall; if (id) { const r = g.runs.find(q => q.id === +id); if (r) sim.back(g, r); keep(); close(); draw(true); go(); } });

  /* Home */
  const condition = p => p.wound ? 'Bleeding' : p.dry > .5 ? 'Parched' : p.hungry > .5 ? 'Starving' : p.hp < 35 ? 'In a bad way' : p.hp < 65 ? 'Hurt' : p.tired >= 90 ? 'Dead on their feet' : p.tired > 70 ? 'Worn out' : p.tired > 45 ? 'Tired' : 'Fine';
  const person = p => `<li>${face(p)}<b>${esc(p.name)}</b><span class="${p.hp < 40 || p.wound ? 'bad' : ''}">${condition(p)}</span><i class="hp" role="img" aria-label="Health ${Math.round(p.hp)} of 100"><i style="width:${Math.round(p.hp)}%"${p.hp < 40 ? ' class="bad"' : ''}></i></i></li>`;
  const span = n => n < .35 ? 'Hours' : n < .8 ? 'Half a day' : n < 1.5 ? 'One day' : `${Math.round(n)} days`;
  function goHome(wake) { if (!g) return; speed = wake ? 0 : speed; showHome(); fly(ll([g.base.x, g.base.y]), Math.max(map.getZoom(), 16), innerWidth >= 760 || innerWidth > innerHeight ? { left: 360, top: 0, right: 0, bottom: 0 } : { left: 0, right: 0, top: 60, bottom: $('#home').offsetHeight }); }
  function showHome() {
    const top = $('#home .body')?.scrollTop || 0, dead = g.people.filter(p => p.dead), days = g.log.slice(-60).reverse(), k = Object.fromEntries(Object.entries(g.kit).filter(([i, n]) => n > 0 && i !== 'dog'));
    $('#home').innerHTML = `${banner(art(g.base), esc(g.base.title), `Day ${sim.day(g.t)}, ${sim.clock(g.t)}${g.rain ? ', raining' : ''}`)}<div class="body">${g.nudge && ground && !g.walls.length ? `<div class="nudge"><p>${esc(g.nudge)}</p><button class="go" data-do="ring">Show me</button></div>` : ''}
      <ul class="folk big">${sim.living(g).map(p => { const r = g.runs.find(q => q.who.includes(p.id)); return `${person(p).replace('</li>', '')}<small>${p.job}. ${traits(p)}</small>${r ? '<p>Out on a run</p>' : `<div class="chips">${Object.entries(sim.TASK).map(([t, l]) => `<button class="chip" aria-pressed="${p.task === t}" data-task="${t}" data-p="${p.id}"${t === 'boil' && g.stock.fuel < 1 && !(p.pot > 0) || t === 'wall' && !H.next(g) || t === 'board' && (g.stock.materials < 1 || g.boards >= sim.MAXBOARDS) ? ' disabled' : ''}><b>${l}</b></button>`).join('')}</div>`}</li>`; }).join('')}${dead.map(p => `<li class="gone">${face(p)}<b>${esc(p.name)}</b><small>Day ${sim.day(p.dead.t)}, ${esc(p.dead.how)}</small></li>`).join('')}</ul>
      <dl class="marks"><div><dt>Food</dt><dd class="one ${sim.days(g, 'food') < 1 ? 'bad' : ''}">${span(sim.days(g, 'food'))}</dd></div><div><dt>Water</dt><dd class="one ${sim.days(g, 'water') < 1 ? 'bad' : ''}">${span(sim.days(g, 'water'))}</dd></div><div><dt>Boards</dt><dd>${boxes(Math.round(g.boards / 4))}<span>${['Just the door', 'A few planks', 'Windows covered', 'Solid', 'Very solid', 'Nothing’s getting in quietly'][Math.round(g.boards / 4)]}</span></dd></div>
      ${g.zone ? `<div><dt>Ring</dt><dd class="one">Closed, ${g.zone.ids.length} buildings</dd></div>` : g.walls.length ? `<div><dt>Ring</dt><dd class="one bad">Open, ${H.unfinished(g).length} to go</dd></div>` : ''}${Object.keys(k).length || g.kit.dog ? `<div><dt>Kit</dt><dd class="one">${[kitList(k), g.kit.dog ? 'a dog' : ''].filter(Boolean).join(', ')}</dd></div>` : ''}</dl>
      ${uses(g.base)}${g.held.length ? `<h3>Also yours</h3><ul class="keys">${g.held.map(b => `<li><button data-see="${b.id}"><span><b>${esc(b.title)}</b><small>${b.job ? H.JOB[b.job][0] : 'Empty'}${H.enclosed(g, b.id) ? '' : b.shut ? ', boarded up' : ', wide open at night'}</small></span></button></li>`).join('')}</ul>` : ''}
      <h3>Diary</h3><ul class="diary">${days.map(e => e.kind === 'day' ? `<li class="day">${esc(e.text)}</li>` : `<li class="${e.kind || ''}"><time>${sim.clock(e.t)}</time><span>${e.at ? `${esc(e.at)}: ` : ''}${esc(e.text)}</span></li>`).join('')}</ul>
      <div class="saves"><button class="go plain" data-sound aria-pressed="${sound.on}">Sound ${sound.on ? 'on' : 'off'}</button><button class="go plain" data-save="out">Save a copy</button><button class="go plain" data-save="in">Load a copy</button><button class="go plain" data-save="new">Start again</button></div></div>`;
    open('#home'); $('#home .body').scrollTop = top;
  }
  $('#home').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.do === 'ring') return openRing(); if (b.dataset.see) return visit(+b.dataset.see); if (b.dataset.job) { use(b.dataset); return showHome(); } if ('sound' in b.dataset) { sound.on = !sound.on; save({ mute: !sound.on }); sound.play('good', { near: .5 }); return showHome(); }
    if (b.dataset.task) { sim.member(g, +b.dataset.p).task = b.dataset.task; keep(); showHome(); }
    if (b.dataset.save === 'out') { keep(); exportSave(`dead-reckoning-day-${sim.day(g.t)}.json`).then(t => t && hint(t)); } if (b.dataset.save === 'in') load();
    if (b.dataset.save === 'new') note('Leave them to it?', `<p>${esc(names(sim.living(g).map(p => p.id)))} won’t be here when you come back.</p>`, [['Start again', reset], ['Stay', () => showHome(), '', true]]);
  });
  const load = () => importSave().then(ok => { if (ok) { g = null; location.reload(); } else if (ok === false) note('That isn’t a saved game', '', [['Close', () => {}]]); });

  document.addEventListener('visibilitychange', () => { if (document.hidden && g) { speed = 0; keep(); dock(); } });
  addEventListener('pagehide', () => g && keep());
  if (g) { told = g.log.length; dock(); map.once('load', () => { M.base(g.base.id); draw(true); if (sim.over(g)) ended(); else if (g.ask) trouble(); else if (g.event) happened(); }); land(); }
  return { get on() { return !!g; }, get g() { return g; }, isBase: id => g?.base.id === id, begin, card, distance, addStop, take: b => { plan = null; addStop(b, true); }, tap, bar: id => !!g && bar(id), openRing, get ring() { return rm; }, get ground() { return ground; }, H, goHome, wash, load, resume: go, draw, get plan() { return plan; }, showPlan: () => { $('#picking').hidden = true; showPlan(true); }, setSpeed: s => { speed = s; go(); } };
}
