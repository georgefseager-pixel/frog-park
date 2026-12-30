// The game on screen: the clock, the dock, planning runs, trouble, and home.
import { patch, pic } from '../patch.js';
import * as sim from './sim.js';
import { SKILL, TRAIT } from './people.js';
import { DANGER, GOODS, KIT, LABEL, amount, expect, rate } from './stock.js';
import * as H from './hold.js';
import { arrives, avoid, blocks, fill, group, known as spotted, many, outside, seen, sight, spot, upto } from './dead.js';
import { mob } from './mob.js';
import { along, load as streets, net, route, snap, streetAt, stretch } from '../streets.js';
import { MATERIALS, across, ring, within } from '../ground.js';
import { around } from '../tiles.js';
import { sound } from '../sound.js';
import { crowd, picture, ready } from '../crowd.js';
import { thing } from '../kinds.js';
import { face, picture as art } from './face.js';
import { site } from '../building.js';
import { toLL } from '../geo.js';
import { exportSave, importSave } from '../save.js';
import { makeInside } from './inside.js';
import * as errand from './errand.js';
import { called, matter, seek, later, agreed } from './matter.js';
import { ahead, choices, house, larder, strip } from './house.js';
import { line as say } from './voices.js';
import * as L from './lives.js';
import { TALES } from './tales.js';

const NORMAL = 3, STROLL = .5, FAST = 4, ASLEEP = 14, HURRY = 16;                              // game minutes a second, and how much quicker the fast button is
sim.setup(crowd); const armedCrowd = ready().catch(() => {});

export function makeGame({ M, $, esc, open, close, fly, hint, state, save, visit }) {
  const { map } = M; let g = state.game || null, speed = 0, acc = 0, last = 0, looping = false, shown = '', saved = 0, plan = null, walkers = new Map(), mobs = new Map(), crew = null, told = 0, ground = false, rm = null, party = false, moan = 0, knock = 0, now_ = null, chat = null, tab = 'rooms', chosen = 0, looking = 0;
  const boxes = (n, of = 5, label = '') => `<span class="boxes" role="img" aria-label="${label || `${n} out of ${of}`}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(of - n)}</span>`;
  const good = (k, n) => `<li>${thing(k)}<b>${n}</b><span>${LABEL[k]}</span></li>`, ll = p => toLL(p[0], p[1]);
  const names = ids => sim.sentence(ids.map(id => sim.member(g, id).name)), busy = but => party || ['#card', '#key', '#credits', '#home', '#plan', '#ring', '#find', '#note', '#picking', '#inside'].some(s => s !== but && !$(s).hidden), athome = () => !$('#home').hidden;
  const chance = p => p < .02 ? 'Tiny' : p < .4 ? `1 in ${Math.round(1 / p)}` : p < .6 ? 'Evens' : 'Likely', plaster = '<svg viewBox="0 0 32 20" aria-hidden="true"><rect x="1.500" y="3" width="29" height="14" rx="6"/><path d="M11 3v14M21 3v14"/><path class="r" d="M16 6.500v7M12.500 10h7"/></svg>';
  const risky = p => `<i class="risk${p >= .25 ? ' high' : ''}" role="img" aria-label="Chance someone’s hurt: ${chance(p)}">${plaster}${chance(p)}</i>`, banner = (img, plate, small = '', x = 'data-close aria-label="Close"') => `<header class="pic">${pic(img)}<div class="plate"><h2>${plate}</h2>${small ? `<small>${small}</small>` : ''}</div><button class="x" ${x}></button></header>`;
  const chip = (on, attr, label, more = '', off) => `<button class="chip" aria-pressed="${!!on}" ${attr}${off ? ' disabled' : ''}><b>${label}</b>${more ? `<small>${more}</small>` : ''}</button>`, big = t => t[0].toUpperCase() + t.slice(1);
  const keep = () => { saved = g ? g.t : 0; return save({ game: g }); };

  const inside = makeInside({ $, esc, errand, keep: () => keep(), done: res => left(res) });

  /* The clock */
  const running = () => g && speed && !g.ask && !g.event && !busy('#home') && !(looking && tab === 'people' && athome()) && !sim.over(g);          // the clock keeps going while you're looking round the house, but not while you're reading about somebody
  function loop(now) {
    if (!running()) { looping = false; return go(); }
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    const idle = () => g.hands && g.runs.some(r => r.wait > 1 && !r.camp), rush = idle(); acc += dt * NORMAL * (rush ? HURRY : speed === 1 ? g.runs.some(r => r.phase === 'walk' && !r.camp) ? STROLL : 1 : sim.dark(g.t) && !g.runs.length ? ASLEEP : FAST);
    while (acc >= 1) { if (rush && !idle()) { acc = 0; break; } acc--; const d = sim.day(g.t), h = Math.floor(sim.hour(g.t)); if (!sim.tick(g)) { acc = 0; break; } if (h === 5 && Math.floor(sim.hour(g.t)) === 6) { acc = 0; speed = 0; keep(); dock(); draw(); return morning(d); } if (g.ask || g.event || sim.over(g)) { acc = 0; break; } }
    for (const r of g.runs) if (r.home && r.phase === 'walk') r.due = g.t + (r.path.len - r.d) / sim.pace(g, sim.party(g, r), r.mode) + r.wait; listen(now); notices(); draw(); dock(); road(now); if (athome() && now > fresh) { fresh = now + 300; lively(now); drawHome(); } if (g.t - saved >= 30) keep();
    if (g.ask) { keep(); looping = false; return trouble(); } if (g.event) { looping = false; return happened(); } if (sim.over(g)) { keep(); looping = false; return ended(); }
    requestAnimationFrame(loop);
  }
  function go() { if (rm && $('#ring').hidden) { rm = null; draw(true); } setTimeout(voice, 0); if (g && goback && !busy() && !g.ask && !g.event) { goback = false; showHome(); } if (g && !looping && !busy('#home')) { if (g.ask) return trouble(); if (g.event) return happened(); if (sim.over(g)) return ended(); } if (!looping && running()) { looping = true; last = performance.now(); requestAnimationFrame(loop); } else dock(); }
  /* The strip above the clock: whoever's got something to say, and one thing to do about it */
  let times = {};
  function voice() {
    const el = $('#voice'), quiet = !g || busy() || g.ask || sim.over(g); if (quiet) { el.hidden = true; M.target(null); now_ = null; return; }
    const r = g.runs.find(q => q.phase !== 'inside'), m = r ? null : matter(g, H.world.near, ground); if (r && !chat) { el.hidden = true; M.target(null); now_ = null; return; }
    const at = m && (m.b ? [m.b.x, m.b.y] : m.at), key = r ? 'r' + chat.text : m ? m.key + m.text + m.p.id : ''; if (now_ && now_.id === key) { if (m && !m.now && g.t - now_.t > 150) { later(g, m); now_ = null; voice(); } return; }
    if (m && !m.now && (times[m.key] = (times[m.key] || 0) + 1) > 2) { times[m.key] = 0; later(g, m); now_ = null; return voice(); }              // said twice and not taken up: they let it go
    now_ = m || r ? { id: key, m, t: g.t } : null; el.hidden = !now_; if (!now_) return M.target(null);
    const p = r ? sim.member(g, chat.who) : m.p; el.innerHTML = `${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(r ? chat.text : m.text)}</p>${m ? `<div class="pair"><button class="go" data-v="yes">${esc(m.act)}</button><button class="go plain" data-v="no">Not now</button></div>` : ''}</div>`;
    M.target(at ? ll(at) : null, m && at ? m.b ? thing({ first: 'water', water: 'water', food: 'food', medicine: 'medicine' }[m.key] || 'materials') : face(p) : '', () => m && did(m));
    const see = at || m?.see; if (see) { const c = map.project(ll(see)), room = innerHeight - 300; if (c.x < 30 || c.x > innerWidth - 30 || c.y < 130 || c.y > room) frame([see, [g.base.x, g.base.y]], '#voice'); }
  }
  function did(m) { agreed(g, m); times[m.key] = 0;
    if (m.kind === 'go') return addStop(m.b); if (m.kind === 'see') return visit(m.b.id); if (m.kind === 'build') return openRing(); if (m.kind === 'make') { goHome(); return makeOf(g.base.id); }
    if (m.kind === 'outside') return eye(group(g, m.id));
    if (m.kind === 'sit') return sitWith(m.id, m.p); if (m.kind === 'sleeve') { L.reveal(g, m.id); keep(); now_ = null; return go(); }
    if (m.kind === 'light') { lightUp(true); now_ = null; return voice(); } if (m.kind === 'rota') { g.rota = true; L.rota(g); keep(); hint(`${m.p.name}’s pinned a list up by the kettle.`); now_ = null; return voice(); }
    if (m.kind === 'errand') { g.errand.state = 'go'; keep(); const b = H.world.near.find(b => b.id === g.errand.id); return b && addStop(b); }
    if (m.kind === 'task') { m.p.task = m.task; m.p.set = g.t; sound.play(m.task === 'board' || m.task === 'wall' ? 'hammer' : 'grab', { near: .5 }); keep(); now_ = null; if (!speed) speed = 1; go(); dock(); voice(); }
  }
  $('#voice').addEventListener('click', e => { const v = e.target.closest('[data-v]')?.dataset.v, m = now_?.m; if (!v || !m) return; if (v === 'yes') return did(m); later(g, m); times[m.key] = 0; now_ = null; keep(); voice(); });
  // A crowd you could do something about, or just want to know about
  function eye(q) {
    if (!q || g.ask || g.event || plan || rm) return; const st = net.edges[snap(q.x, q.y)?.id]?.name;
    if (Math.hypot(q.x - g.base.x, q.y - g.base.y) < 260 && sim.home(g).length && (q.told || seen(g, q)) && q.mode !== 'chase') { goback ||= athome(); sim.demand(g, 'outside', null, { gid: q.id, st }); close(); return go(); }
    hint(q.told || seen(g, q) ? `${big(many(q.n))}${st ? ` on ${st}` : ''}. ${upto(q)}` : `${big(many(q.saw?.[3] || q.n))}, last seen at ${sim.clock(q.saw?.[2] || g.t)}.`);
  }
  // Out on the road: go with them, and hear what they're muttering
  let trail = 0, spoke = 0;
  function road(now) {
    const r = g.runs.find(q => q.phase === 'walk' && !q.camp); if (!r) { if (chat) { chat = null; now_ = null; } return voice(); }
    if (r.id !== spoke) { spoke = r.id; chat = null; } if (r.round && r.heard !== r.round.t) { r.heard = r.round.t; const w = sim.party(g, r); chat = { who: w[Math.floor(Math.random() * w.length)].id, text: say('round', { st: r.round.st, n: r.round.n }) }; now_ = null; sound.play('groan', { near: .3 }); return voice(); } const half = r.d > r.path.len * (r.lure ? r.told ? .55 : 0 : .25), leg = r.lure ? r.told ? 2 : 1 : r.home ? 2 : 1; if (half && r.told !== leg && !(r.lure && r.told === 2)) { r.told = leg; const w = sim.party(g, r), p = w[Math.floor(Math.random() * w.length)], got = GOODS.reduce((n, k) => n + (r.bag[k] || 0), 0); chat = { who: p.id, text: say(r.lure ? leg === 1 ? 'decoy' : 'decoyed' : r.home ? got > r.cap * .6 ? 'heavy' : r.took ? 'took' : got < 3 && !r.claim ? 'light' : 'walk' : 'walk', { st: streetAt(r.path, r.d) || 'this road' }) }; now_ = null; }
    if (now > trail && !map.isMoving() && follow) { trail = now + 1100; const at = map.project(ll(sim.near(r))); if (at.x < 70 || at.x > innerWidth - 70 || at.y < 120 || at.y > innerHeight - 330) map.easeTo({ center: ll(sim.near(r)), duration: 900, padding: { top: 60, bottom: 200, left: 0, right: 0 } }); } voice();
  }
  let follow = true; map.on('dragstart', () => { follow = false; }); map.on('zoomstart', e => { if (e.originalEvent) follow = false; });

  function notices() {
    if (g.toast) { hint(g.toast); g.toast = null; }
    for (; told < g.log.length; told++) { const e = g.log[told]; if (e.kind === 'scrap') hint(`${e.at}: ${e.text}`); else if (e.kind === 'find') hint(e.text); else if (e.kind === 'dead') { hint(e.text); } }
    if (g.log.length >= 160) told = Math.min(told, g.log.length);
  }

  // What can be heard from home, and from the street if anyone's out on it
  const compass = (x, y) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(Math.atan2(x - g.base.x, y - g.base.y) / Math.PI * 4 + 8) % 8], side = (x, y, from) => { const a = map.project(ll([x, y])), b = map.project(ll(from)); return (a.x - b.x) / 260; };
  function listen(now) {
    if (g.alert) { const a = g.alert, q = group(g, a.id), s = q && net.edges[snap(q.x, q.y)?.id]?.name; g.alert = null; if (a.clear) hint('They’ve moved on. The street’s clear.'); else if (q) { if (speed > 1) speed = 1; hint(a.out ? `${big(many(q.n))}, right outside.` : `${big(many(q.n))}, coming ${s ? `along ${s}` : 'this way'}. Here in ${sim.mins(arrives(q))}.`); sound.play(a.out ? 'groan' : 'warn', { near: .7 }); } }
    for (const n of g.noise || []) { M.ripple(ll([n.x, n.y]), 60 + n.v * 420); } g.noise = [];
    const ears = [[g.base.x, g.base.y], ...g.runs.filter(r => r.phase === 'walk').map(sim.near)]; let near = [];
    for (const q of g.dead || []) for (const e of ears) { const d = Math.hypot(q.x - e[0], q.y - e[1]), far = q.mode === 'hunt' || q.mode === 'chase' ? 380 : 260; if (d > far) continue; near.push([q, (1 - d / far) * (.45 + Math.min(q.n, 30) / 45) * (far > 300 ? 1.15 : .7), side(q.x, q.y, e)]); if (q.mode === 'hunt' && !q.told && !q.heard && e === ears[0] && sim.home(g).length) { q.heard = true; if (speed > 1) speed = 1; hint(`Something’s out there. To the ${compass(q.x, q.y)}, and getting louder.`); } }
    if (now > moan && near.length) { const [q, v, pan] = near[Math.floor(Math.random() * near.length)]; sound.play('groan', { near: Math.min(.95, v), pan }); moan = now + (q.mode === 'hunt' ? 700 : 2200) + Math.random() * 2600; }
    if (now > knock && athome() && sim.home(g).some(p => (p.task === 'board' || p.task === 'fit') && !sim.asleep(g, p))) { knock = now + 2600 + Math.random() * 3200; sound.play('hammer', { near: .3 }); }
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
  $('#dock').innerHTML = `<div class="clock"><div class="watch" id="when"></div><button class="tab" data-speed="0" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><button class="tab" data-speed="1" aria-label="Play"><svg viewBox="0 0 24 24"><path class="f" d="M8 5l11 7-11 7z"/></svg></button><button class="tab" data-speed="2" aria-label="Fast"><svg viewBox="0 0 24 24"><path class="f" d="M3 6l9 6-9 6zM12 6l9 6-9 6z"/></svg></button><button class="tab dark" id="go-home">Home</button></div><div id="day"></div><ul class="stock" id="stock"></ul>`;
  $('#dock').addEventListener('click', e => { const b = e.target.closest('[data-speed]'); if (b) { speed = +b.dataset.speed; if (speed && !athome()) close(); go(); dock(); if (athome()) drawHome(); } if (e.target.closest('#go-home')) goHome(); });
  function dock() {
    $('#dock').hidden = !g; $('#open-ring').hidden = !g || !ground || !g.walls.length && sim.day(g.t) < 2 || !$('#picking').hidden || sim.over(g); document.body.classList.toggle('playing', !!g); if (!g) return;
    const t = sim.clock(g.t), low = k => (k === 'food' || k === 'water') && sim.days(g, k) < 1, key = [t, speed, sim.day(g.t), g.rain, ...GOODS.map(k => Math.floor(g.stock[k])), sim.living(g).length].join();
    if (key === shown) return; shown = key;
    patch($('#when'), `${lcd(t)}<span>DAY ${sim.day(g.t)}${g.rain ? ' <svg viewBox="0 0 24 18" aria-label="Raining"><path d="M6 10a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.500 3.500 0 0 1 1 7zM7 13l-1 4M12 13l-1 4M17 13l-1 4"/></svg>' : ''}</span>`);
    patch($('#day'), strip(g)); for (const b of $('#dock').querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', +b.dataset.speed === speed);
    patch($('#stock'), GOODS.map(k => `<li class="${low(k) ? 'low' : ''}" aria-label="${LABEL[k]} ${Math.floor(g.stock[k])}">${thing(k)}<b>${Math.floor(g.stock[k])}</b></li>`).join(''));
    document.body.style.setProperty('--dock', $('#dock').offsetHeight + 'px'); const h = sim.hour(g.t), n = h < 4.5 || h >= 21.5 ? 1 : h < 6 ? (6 - h) / 1.5 : h >= 19.5 ? (h - 19.5) / 2 : 0; $('#night').style.opacity = n * .42;
  }

  /* What's drawn on the map */
  const line = pts => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(ll) } });
  let drawn = '', held = '';
  function crowds() {
    const eyes = sight(g), wide = eyes.map(([x, y, r]) => [x, y, r + 45]), here = new Set();
    for (const q of g.dead || []) {                                  // the ones in sight, and faintly, where the others were when you last saw them
      const now = q.told || seen(g, q, mobs.has(q.id) ? wide : eyes); if (!now && !q.saw) continue; here.add(q.id); let m = mobs.get(q.id); if (!m) mobs.set(q.id, m = M.mob(() => g && eye(group(g, q.id))));
      if (now) m.move(ll(spot(q, running() ? Math.min(1, acc) : 1)), q.n, (q.mode === 'hunt' || q.mode === 'chase' ? 'hunt' : '') + (q.pts && !(q.rest > 0) ? ' on' : ''), many(q.n)); else m.move(ll(q.saw), q.saw[3], 'old', `${many(q.saw[3])}, last seen at ${sim.clock(q.saw[2])}`);
    }
    for (const [id, m] of mobs) if (!here.has(id)) { m.remove(); mobs.delete(id); }
    const w = H.next(g), who = w ? sim.home(g).filter(p => H.posted(g, p)) : []; if (!who.length) { crew?.remove(); crew = null; } else { crew ||= M.walker(() => { const n = g && H.next(g); if (n) bar(n.id); }); crew.move(ll(inward(w.at, 17)), who, `${names(who.map(p => p.id))}, building`); }
  }
  const inward = ([x, y], d) => { const l = Math.hypot(g.base.x - x, g.base.y - y) || 1; return [x + (g.base.x - x) / l * d, y + (g.base.y - y) / l * d]; };
  const plank = (w, up) => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy) || 1, k = 2.5 / l; return { a: ll([w.a[0] - dx * k, w.a[1] - dy * k]), b: ll([w.b[0] + dx * k, w.b[1] + dy * k]), p: { id: w.id || 0, up, lvl: w.lvl || 1, hp: up ? w.hp / H.TOUGH[w.lvl] : 1 } }; };
  function ground_(force) {                                          // the ring, the barricades and what's yours
    if (rm || party) return; const key = [g.zone?.len, g.zone?.ids.length, g.walls.map(w => [w.id, w.made >= 1, w.lvl, Math.round(w.hp / H.TOUGH[w.lvl] * 20), Math.round(w.made * 50), H.next(g) === w && sim.home(g).some(p => H.posted(g, p))]), g.held.map(b => b.id + (b.job || ''))].join('|'); if (key === held && !force) return; held = key;
    M.zone(g.zone ? g.zone.ways.map(w => w.map(ll)) : [], g.zone ? g.zone.ids : []); M.bars(g.walls.map(w => plank(w, w.made >= 1 ? 1 : 0))); M.held(g.held); tags();
  }
  function draw(force) {
    if (!g) { for (const s of [walkers, mobs]) { for (const m of s.values()) m.remove(); s.clear(); } crew?.remove(); crew = null; M.runs([]); M.marks([], []); M.zone([], []); M.bars([]); M.held([]); M.badges([]); M.target(null); drawn = held = ''; return; }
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
    const p = Object.entries(g.places).filter(([id]) => !H.held(g, +id)); M.marks(p.filter(([, q]) => !q.all).map(([id]) => +id), p.filter(([id, q]) => q.nest && (q.all || g.lost?.some(o => o.id === +id))).map(([id]) => +id));
  }
  function wash(on) { armedCrowd.then(() => M.danger(on ? picture((x, y) => g ? sim.danger(g, x, y) : .06 + crowd(x, y) * .66) : null)); }

  /* Choosing a base */
  function begin(b) {
    g = sim.begin(site(b), (Math.random() * 4294967295) >>> 0, true); told = 0; speed = 0; const kept = save({ game: g, base: null, met: true }); navigator.storage?.persist?.().catch(() => {});
    M.base(g.base.id); close(); land(); dock(); draw();
    const by = k => g.people.find(p => p.skill === k), d = Math.round(sim.days(g, 'water')); scene_([
      [by('build'), 'door', `Right. That’s the door shut. That, and a chest of drawers, is all there is between us and out there.`],
      [by('fight'), 'crowd', `They didn’t follow us in. I counted ${b.kind === 'arms' ? 'nine' : 'five'} on the corner. They just… stopped looking.`],
      [by('heal'), 'home', `So it’s us, then. Me, ${sim.sentence(g.people.filter(p => p.skill !== 'heal').map(p => p.name))}. ${d < 2 ? 'We’ve got water till tomorrow. I counted it twice.' : `We’ve got ${d} days of water. I counted it twice.`}`]
    ], () => { speed = 0; sound.play('thud', { near: .7 }); M.ripple(ll([g.base.x, g.base.y]), 230); go(); if (!kept) hint('Your phone won’t let this page save. This game will be gone when you close it.'); });
  }
  // People talking, one after another
  function scene_(beats, then) {
    const n = $('#note'); let i = 0; const next_ = () => { if (i >= beats.length) { n.hidden = true; n.onclick = null; document.body.classList.remove('telling'); return then(); } const [p, img, text] = beats[i++]; patch(n, `<div class="note scene tell"><div class="shot">${pic(img)}</div><div class="saying" data-key="${i}">${face(p)}<div class="bub"><b>${esc(p.name)}, ${esc(p.job.toLowerCase())}</b><p>${esc(text)}</p></div></div><button class="go">${i < beats.length ? 'Go on' : 'All right'}</button></div>`); sound.play('step', { near: .3 }); };
    open(null); document.body.classList.add('telling'); n.hidden = false; n.onclick = next_; next_();
  }
  const traits = p => p.traits.map(t => `${TRAIT[t][0]} (${TRAIT[t][1]})`).join(', ');

  /* A note that needs an answer */
  function note(title, body, buttons, sub = '', img = '', who = []) {
    patch($('#note'), `<div class="note${img ? ' scene' : ''}">${img ? `<div class="shot">${pic(img)}${who.length ? `<span class="faces${who.length > 2 ? ' lots' : ''}">${who.map(face).join('')}</span>` : ''}</div>` : ''}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${body}<div class="acts">${buttons.map(([l, , more, plain, risk], i) => `<button class="${more || plain ? 'opt' : 'go'}" data-i="${i}"><b>${l}</b>${more ? `<small>${more}</small>` : ''}${risk !== undefined ? risky(risk) : ''}</button>`).join('')}</div></div>`);
    const since = performance.now(); $('#note').hidden = false; $('#note').scrollTop = 0; $('#note').onclick = e => { const f = e.target.closest('[data-def]'); if (f) { sim.defend(g, +f.dataset.def); return trouble(true); } let b = e.target.closest('[data-i]'); if (!b && buttons.length === 1 && buttons[0][0] !== 'Start again' && performance.now() - since > 350) b = $('#note [data-i]'); if (!b) return; $('#note').hidden = true; $('#note').onclick = null; buttons[b.dataset.i][1](); };
    dock();
  }
  function trouble(again) { const in_ = g.ask.c.home; if (!again && !in_) goback ||= athome();
    const a = g.ask, c = a.c, r = g.runs.find(q => q.id === a.run), o = sim.options(g), q = c.gid && group(g, c.gid), w = c.wid && H.wall(g, c.wid), at = r ? sim.near(r) : w ? w.at : q ? [q.x, q.y] : [g.base.x, g.base.y]; if (!in_ || !athome()) open(null); M.pick(null); draw();
    if (!again) sound.play({ siege: w ? 'thud' : 'door', door: 'door', fall: 'crash', inside: 'glass', crowd: 'groan', chased: 'groan', caught: 'groan', shutin: 'groan', outside: 'groan', turned: 'groan', turning: 'door', knock: 'thud', birthday: 'good', music: 'good', couple: 'good', leaving: 'door', sick: 'door', thief: 'grab', dose: 'grab', bitten: 'thud' }[a.kind] || 'thud', { near: a.kind === 'siege' || a.kind === 'door' ? .9 : .5 });
    const post = a.kind === 'siege' ? `<div class="chips two posts">${H.able(g).map(p => chip(c.who.includes(p.id), `data-def="${p.id}"`, face(p) + esc(p.name), `${SKILL[p.skill]}. ${condition(p)}`)).join('')}</div>` : '', title = c.title ? esc(c.title) : r ? esc(names(r.who)) : a.kind === 'swap' ? 'At the door' : a.kind === 'siege' ? w ? esc(big(H.street(w))) : 'The door' : a.kind === 'caught' ? 'On the barricade' : a.kind === 'shutin' ? 'Behind the barricades' : a.kind === 'outside' ? c.near ? 'Right outside' : 'Down the road' : 'Something’s outside';
    if (!again && !in_) fly(ll(at), Math.max(map.getZoom(), 16), { top: 60, bottom: Math.min(innerHeight * .55, 380), left: 0, right: 0 }); document.body.classList.add('asking');
    note(title, `<p>${esc(c.text)}</p>${post}`, o.map((x, i) => [esc(x.label), () => answer(i, x.label), x.cost || '', true, x.risk]), sim.clock(g.t), in_ ? shot(c.art) : scene(a, r), in_ ? c.folk || faces(c.who) : r ? sim.party(g, r) : a.kind === 'caught' || a.kind === 'shutin' ? c.who.slice(0, 3).map(id => sim.member(g, id)) : a.kind === 'outside' && c.who ? [sim.member(g, c.who)] : []);
  }
  // Anybody we've ever had, dead or gone
  const known_ = id => sim.member(g, id) || (g.left || []).find(p => p.id === id), faces = ids => ids.map(known_).filter(Boolean), shot = n => n === 'talk' && !sim.dark(g.t) ? 'talkday' : n;
  const scene = (a, r) => a.kind === 'siege' ? !a.c.wid ? 'door' : sim.dark(g.t) ? 'siege' : 'siegeday' : a.kind === 'outside' ? a.c.near ? 'crowd' : 'dusk' : a.kind !== 'inside' ? a.kind : ['food', 'tools', 'medicine', 'gear', 'tech', 'shop', 'fuel'].includes(r.stops[r.leg].kind) ? 'aisle' : r.stops[r.leg].floors > 2 ? 'stairs' : 'ajar';
  function answer(i, label = '') {
    const who = g.ask.run, shut = !!g.zone, folk = g.ask.c.folk, res = sim.choose(g, i), r = g.runs.find(q => q.id === who); keep(); draw(); dock(); document.body.classList.remove('asking'); told = g.log.length;
    const through = shut && !g.zone; if (/^Shoot/.test(label)) sound.play('shot', { near: .85 }); if (through) sound.play('crash', { near: .9, late: .35 });
    if (res.over) return note('That’s everyone', `<p>${esc(res.text)}</p>`, [['Go on', ended]], '', 'lost');
    if (g.ask && !res.died) return trouble(); if (athome()) drawHome();
    if (res.told) return note(esc(res.told.title), `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', shot(res.told.art), folk || faces(res.told.who));
    if (through) return note('They’re through', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', 'breach');
    if (res.hit) return note(res.died ? 'One fewer' : r ? esc(names(r.who)) : sim.dark(g.t) ? 'Morning’s a way off' : 'It cost something', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', res.died ? 'lost' : 'hurt', res.died ? g.people.filter(p => p.dead && p.dead.t === Math.floor(g.t)) : r ? sim.party(g, r) : []);
    const l = g.runs.find(q => q.lure && !q.framed); if (l) { l.framed = 1; follow = false; frame([...l.path.pts, ...(g.dead || []).filter(q => l.past[q.id]).map(q => [q.x, q.y])], '#voice'); }
    if (res.text) hint(res.text); go();
  }
  function morning() {
    M.base(g.base.id); sound.play('dawn', { near: .5 }); const d = sim.day(g.t);
    if (ground && !g.first && !g.walls.length) { const r = first(); if (r) g.first = `They walk up and down ${H.names(r.zone)[0] || 'the street'} like it’s theirs. ${COUNT[r.add.length] || r.add.length} barricades and it’s ours.`; }
    const who = errand.ready(g, H.world.near); keep(); if (d > 1) speed = 0;
    tab = 'rooms'; goHome(true);
  }

  /* Good news */
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  function left(res) {
    draw(true); dock(); keep(); const gone = res?.lost ? g.people.filter(p => p.dead && p.dead.t === Math.floor(g.t)) : []; if (!gone.length || sim.over(g)) return go(); told = g.log.length; sound.play('door', { near: .3 });
    note('Nobody’s coming back', `<p>${esc(sim.sentence(gone.map(p => p.name)))} went into ${esc(res.title)}, and nobody came out. By dark, somebody will have to say it out loud.</p>${gone.map(p => L.parting(g, p)).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}`, [['Carry on', go]], sim.clock(g.t), 'lost', gone);
  }
  function happened() { const e = g.event; g.event = null; keep(); if (e.kind === 'inside') { const r = g.runs.find(q => q.id === e.run); open(null); hint(); return r ? inside.open(g, r) : go(); } return e.kind === 'back' ? back(e) : e.kind === 'closed' ? closed(e) : e.kind === 'fitted' ? fitted(e) : e.kind === 'gotin' ? gotin(e) : e.kind === 'died' ? faded(e) : e.kind === 'talk' ? talked(e) : e.kind === 'wake' ? wake(e) : e.kind === 'news' ? news(e) : taken(e); }
  /* People at home */
  function lightUp(on) { g.light = on; sound.play('grab', { near: .4 }); keep(); hint(on ? 'There’s a light in the window. You can see it from the end of the road.' : 'The light’s out.'); }
  function sitWith(id, by) { const e = L.sit(g, sim.member(g, id), by); keep(); return e ? talked(e) : go(); }
  function talked(e) {                                               // two people and a hot drink, and a bit more of who they are
    const p = known_(e.id), q = known_(e.to); if (!p || !q) return go(); sound.play('step', { near: .3 }); if (athome()) drawHome();
    note(`${esc(p.name)} and ${esc(q.name)}`, `${e.text ? `<div class="saying">${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(e.text)}</p></div></div>` : ''}<p>${esc(e.nod)}</p>${e.now ? `<p class="now">${e.now === 'Inseparable' ? 'You don’t see one without the other, these days.' : 'They look out for each other now.'}</p>` : ''}`, [['Leave them to it', go]], sim.clock(g.t), shot('talk'), e.text ? [q] : [p, q]);
  }
  function wake(e) {
    const p = sim.member(g, e.id); if (!p) return go(); if (athome()) drawHome(); const u = L.eulogy(g, p), to = L.closest(g, p, sim.home(g)), done = how => () => { const t = L.farewell(g, p.id, how); keep(); if (athome()) drawHome(); sound.play('door', { near: .2 }); note(esc(p.name), `<p>${esc(t)}</p>`, [['Carry on', go]], '', 'wake', how === 'give' && to ? [to] : []); };
    sound.play('bells', { near: .3 }); note(`Saying goodbye to ${esc(p.name)}`, `<p>${esc(u.days)} ${esc(u.did)}</p>${u.line ? `<p>${esc(u.line)}</p>` : ''}`, u.keep && to ? [[`Give ${esc(to.name)} ${esc(u.keep.replace(/^an? /, 'the '))}`, done('give'), 'They were closest', true], ['Put it on the shelf in the hall', done('shelf'), 'Where everybody can see it', true]] : [['Blow the candle out', done('none')]], sim.clock(g.t), 'wake', [p]);
  }
  function news(e) { sound.play(e.sound || 'door', { near: .5 }); if (athome()) drawHome(); note(esc(e.title), `<p>${esc(e.text)}</p>${e.bag ? `<ul class="goods land">${Object.entries(e.bag).map(([k, v]) => good(k, '+' + v)).join('')}</ul>` : ''}`, [['Good', go]], sim.clock(g.t), e.art, faces(e.who)); }
  function fitted(e) { const b = H.held(g, e.id); if (!b) return go(); sound.play('good', { near: .6 }); draw(true); if (athome()) drawHome(); note(H.JOB[e.job][0], `<p>${H.does(b, e.job)}.</p>`, [['Good', go]], b === g.base ? 'The spare room' : esc(b.title), H.JOB[e.job][3], e.who.map(id => sim.member(g, id)).filter(Boolean)); }
  function back(e) {                                                 // they're in, and here's what they've got
    const who = e.who.map(id => sim.member(g, id)).filter(Boolean), n = Object.values(e.bag).reduce((a, b) => a + b, 0), ours = who.filter(q => q.id !== e.new), p = e.hurt && !e.lost ? [...ours].sort((a, b) => a.hp - b.hp)[0] || who[0] : ours[Math.floor(Math.random() * ours.length)] || who[0], x = g.errand?.after; if (x) g.errand.after = null; if (!who.length) return go(); draw(true); shown = ''; dock();
    const up = [['food', 'Food'], ['water', 'Water']].filter(([k]) => e.bag[k]).map(([k, l]) => `<div><dt>${l}</dt><dd>${Math.max(0, sim.days({ ...g, stock: { ...g.stock, [k]: g.stock[k] - e.bag[k] } }, k)).toFixed(1)} → ${sim.days(g, k).toFixed(1)} <small>days</small></dd></div>`).join(''); sound.play(e.lost ? 'thud' : n ? 'good' : 'door', { near: .6 });
    const miss = !e.lost && e.miss; note(e.lost ? 'They’re back. Not all of them' : miss ? miss.ran ? `They lost ${esc(miss.title)}` : 'Not ours yet' : e.new ? `And ${esc(sim.member(g, e.new).name)} makes ${sim.living(g).length < 13 ? COUNT[sim.living(g).length].toLowerCase() : 'a crowd'}` : n || e.find ? 'They’re back' : 'Back, with nothing', `<div class="saying">${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(say(e.lost ? 'lost' : miss ? miss.ran ? 'ran' : 'notyet' : e.hurt ? 'bloody' : n < 4 ? 'thin' : e.bag.food >= 5 && Math.random() < .5 ? 'dinner' : 'back'))}</p></div></div>${miss ? `<p>${miss.ran ? `Every sound carries. ${big(many(miss.ran))} came up the road, and they’re in there now.` : miss.left ? `${miss.left === 1 ? 'One room' : `${COUNT[miss.left] || miss.left} rooms`} still to clear in ${esc(miss.title)}. The clear ones stay clear.` : `${esc(miss.title)} is clear. Nobody’s barred the door.`}</p>` : ''}${n || e.find ? `<ul class="goods land">${Object.entries(e.bag).map(([k, v]) => good(k, '+' + v)).join('')}${e.find ? `<li><span class="got">${KIT[e.find]}</span></li>` : ''}</ul>` : ''}${up ? `<dl class="sum">${up}</dl>` : ''}${e.new ? `<p>${esc(sim.member(g, e.new).name)} is standing in the hall, not touching anything.</p>` : ''}${x ? `<p>${esc(x)}</p>` : ''}`, [['Shut the door', () => { go(); }]], sim.clock(g.t));
  }
  function closed(e) {
    if (!g.zone) return go(); open(null); M.pick(null); hint(); party = true; held = ''; const ways = g.zone.ways.map(w => [Math.hypot(w[0][0] - g.base.x, w[0][1] - g.base.y), w.map(ll)]).sort((a, b) => a[0] - b[0]).map(w => w[1]), still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(), last = -1;
    M.zone([], []); M.bars(g.walls.map(w => plank(w, w.made >= 1 ? 1 : 0))); frame(g.zone.ways.flat(), null); sound.play('hammer', { near: .5 }); sound.play('bells', { near: .75, late: .7 }); let n = -1;
    const sweep = now => { if (!g?.zone) { party = false; return; } const k = still ? 1 : Math.max(0, Math.min(1, (now - t0 - 650) / 1500)), m = Math.ceil(ways.length * k); if (m !== n) { n = m; M.zone(ways.slice(0, m), k === 1 ? g.zone.ids : null); } if (k < 1) return requestAnimationFrame(sweep); setTimeout(done, still ? 300 : 1100); };
    const done = () => { party = false; if (!g) return; draw(true); const st = e.names.map(esc);
      note(e.first ? `${st[0] || 'The street'} is yours` : e.again ? 'Shut again' : 'A bit more of London', `<p>${e.first ? `Nobody’s coming down ${st[0] || 'here'} without knocking.` : e.again ? 'Nobody mention who left it open.' : `${e.n - e.before} more buildings than you had yesterday.`}</p><dl class="sum"><div><dt>Buildings inside</dt><dd>${e.n}</dd></div><div><dt>Barricades</dt><dd>${e.walls}</dd></div></dl>`, [['Carry on', go]], sim.clock(g.t), 'closed', sim.living(g).slice(0, 4)); };
    requestAnimationFrame(sweep);
  }
  // Another building. You see it change colour, with a thump, before anybody talks about it
  function taken(e) {
    const b = H.held(g, e.id); if (!b) return go(); open(null); M.pick(null); hint(); party = true; held = ''; M.held(g.held.filter(o => o !== b)); fly(ll([b.x, b.y]), Math.max(map.getZoom(), 17), { top: 90, left: 0, right: 0, bottom: Math.min(innerHeight * .4, 260) }); const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { if (!g) return; party = false; draw(true); sound.play('thud', { near: .8 }); sound.play('bells', { near: .5, late: .15 }); M.ripple(ll([b.x, b.y]), 230); setTimeout(() => g && settled(e, b), still ? 300 : 1100); }, still ? 0 : 750);
  }
  function settled(e, b) {
    const rich = g.stock.materials >= H.FITOUT * H.thrift(g), s = H.suits(b), can = !b.job && rich ? [...s, ...['kitchen', 'infirmary', 'beds', 'workshop'].filter(j => !s.includes(j))].filter(j => !H.doing(g, j)).slice(0, 3) : [], who = e.who.map(id => sim.member(g, id)).filter(Boolean), n = H.all(g).length;
    note(`${esc(b.title)} is ${e.again ? 'ours again' : 'ours'}`, `<dl class="sum">${e.rooms ? `<div><dt>Rooms</dt><dd>${e.rooms}, all clear</dd></div>` : ''}${e.killed ? `<div><dt>Put down</dt><dd>${e.killed}</dd></div>` : ''}<div><dt>We’ve got</dt><dd>${n} building${n > 1 ? 's' : ''}</dd></div></dl>${e.got.length ? `<p>In the cupboards: ${esc(sim.sentence(sim.list(Object.fromEntries(e.got))))}.</p>` : ''}${b.job ? `<p>The ${H.JOB[b.job][0].toLowerCase()}’s as we left it.</p>` : can.length ? `<h3>What’s it for? <small>${Math.ceil(H.FITOUT * H.thrift(g))} materials, and a few hours</small></h3>` : ''}`, [...can.map(j => [H.JOB[j][0], () => { const p = H.fitOut(g, b, j); if (p) hint(`${p.name}’s started on it.`); keep(); draw(true); go(); }, H.does(b, j)]), [can.length ? 'Decide later' : 'Good', go]], sim.clock(g.t), 'ours', who);
  }
  // Nobody just stops being there
  function faded(e) {
    const p = sim.member(g, e.id); if (!p) return go(); draw(true); told = g.log.length; const n = Math.max(1, sim.day(g.t) - sim.day(p.from || 0) + 1), many_ = sim.living(g).length, by = many_ > 1 && !e.out ? ' Somebody was holding their hand.' : '';
    const text = e.how === 'thirst' ? `There wasn’t enough water. ${p.name} kept saying somebody else should have it.` : e.how === 'hunger' ? `There wasn’t enough to eat. ${p.name} kept saying they weren’t hungry.` : e.how === 'a fever' ? `The fever went up, and it kept going up.${by}` : e.how === 'a bite' ? `${p.name} was bitten, and hadn’t told anyone. It took them on the road home. The others did what you’d want them to.` : `The wound never closed.${by}`; sound.play('door', { near: .3 });
    note(`${esc(p.name)} died${sim.dark(g.t) ? ' in the night' : ''}`, `<p>${esc(text)}</p><p>${n < 2 ? 'They’d only been with you a day.' : `${n} days with you${p.from ? '' : ', from the first morning'}.`} ${esc(L.parting(g, p))}</p>`, [['Say goodbye', go]], sim.clock(g.t), 'lost', [p]);
  }
  // Something's got into a place of yours. It can be got back
  function gotin(e) {
    const b = H.world.near.find(b => b.id === e.id), p = sim.home(g).find(p => p.skill === 'fight') || sim.home(g)[0] || sim.living(g)[0]; draw(true); sound.play('groan', { near: .5 }); fly(ll([e.x, e.y]), Math.max(map.getZoom(), 16.5), { top: 60, bottom: Math.min(innerHeight * .55, 380), left: 0, right: 0 });
    note(`They’ve got into ${esc(e.title)}`, `<div class="saying">${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>The door’s open, and it wasn’t us. Clear it out and it’s ours again${e.job ? `, ${H.JOB[e.job][0].toLowerCase()} and all` : ''}.</p></div></div>`, [...(b ? [['Go and get it back', () => { open(null); addStop(b, true); }]] : []), ['Leave it for now', go, '', true]], sim.clock(g.t), 'ajar');
  }

  /* Barricades: one street at a time. Ghosts are where they'd go; tap one, or tap any street */
  const some = (g_, want, size) => { const r = ring(g_.base, { size, walls: g_.walls, want: [...g_.held.map(b => [b.x, b.y]), ...want] }); return r && !r.zone.open ? { ...r, ids: H.shutIn(r.zone).map(b => b.id) } : null; };
  function first() { let best = null, cost = 1e9; for (const size of [12, 30, 60, 100]) { const r = some(g, [], size); if (r && r.ids.length >= 4 && H.price(g, r.add) < cost - 3) { best = r; cost = H.price(g, r.add); } } return best || some(g, [], 150); }
  function plot() {
    if (!rm.push) return g.zone ? { add: [], ids: g.zone.ids, zone: null } : first(); const w = H.wall(g, rm.push); if (!w) return null; const had = g.zone?.ids.length || 0;
    let best = null, least = 1e9; for (let i = 0; i < 7; i++) { const p = H.beyond(g, w, i); if (!p || Math.hypot(p[0] - g.base.x, p[1] - g.base.y) > 540) break; const r = some(g, [p], 12), n = r ? r.ids.length - had : 0, score = r && r.add.length + n / 25; if (r?.add.length && n >= 3 && score < least) { best = r; least = score; } } return best;
  }
  function openRing(push) { if (!g || !ground) return; plan = null; rm = { push: +push || 0, r: null }; M.pick(null); M.runs([]); replot(true); }
  function replot(fit) { const r = plot(); if (!r && rm.push) { rm.push = 0; hint('There’s nowhere to push that one to.'); return replot(fit); } if (!r && !g.walls.length) { rm = null; return hint('There’s no shutting this place off.'); } rm.r = r; showRing(fit); }
  function showRing(fit) {
    const { r, push } = rm, add = r?.add || [], todo = H.unfinished(g), cost = H.price(g, todo) + H.price(g, add), have = Math.floor(g.stock.materials), p = sim.home(g).find(p => p.skill === 'build') || sim.living(g)[0], st = r?.zone ? H.names(r.zone)[0] : g.zone?.name, n = (r?.ids.length || 0) - (g.zone?.ids.length || 0), num = (k, w) => `${COUNT[k] || k} ${w}${k > 1 ? 's' : ''}`;
    const text = push ? `${num(add.length, 'more barricade')} and we’ve got ${n} more buildings.` : g.zone ? todo.length ? `${num(todo.length, 'gap')} to fill.` : 'All shut. Which one do we push out?' : add.length ? g.walls.length ? `${COUNT[add.length] || add.length} more, and that’s ${st || 'the street'} shut.` : `${num(add.length, 'barricade')}, and nobody’s walking down ${st || 'here'} but us.` : `That’s all of it. ${r?.ids.length || ''} buildings inside, once they’re up.`;
    patch($('#ring'), `<div class="saying">${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(text)}</p></div></div>${cost ? `<div class="cost">${thing('materials')}<b>${cost}</b><i class="fillbar${have < cost ? ' bad' : ''}"><i style="width:${Math.min(100, have / cost * 100)}%"></i></i><span>${have >= cost ? `you have ${have}` : `${have} so far`}</span></div>` : ''}
      <footer><div class="pair"><button class="go plain" data-done>${push ? 'Leave it' : 'Done'}</button>${add.length ? `<button class="go" data-build>${add.length > 1 ? `Build all ${COUNT[add.length]?.toLowerCase() || add.length}` : 'Build it'}</button>` : todo.length ? '<button class="go" data-start>Get building</button>' : ''}</div></footer>`);
    open('#ring'); const z = r?.zone && !r.zone.open ? r.zone.parts.map(([id, a, b]) => stretch(id, a, b).map(ll)) : g.zone ? g.zone.ways.map(w => w.map(ll)) : []; M.zone(z, r?.ids || []); M.bars([...g.walls.map(w => plank(w, w.made >= 1 ? 1 : 0)), ...add.map(w => plank(w, 0))]); tags();
    if (fit) frame([...(push ? [H.wall(g, push)] : r?.use?.length ? r.use : g.walls), ...add].filter(Boolean).flatMap(w => [w.a, w.b]), '#ring');
  }
  // Each barricade wears its progress: a gap, a pie filling up, then a solid tick
  const out_ = w => { const a = map.project(ll([g.base.x, g.base.y])), b = map.project(ll(w.at)); return Math.round(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI); };
  function tags() {
    const list = []; if (g && !party) { const now = H.next(g), crew_ = sim.home(g).some(p => H.posted(g, p));
      for (const w of g.walls) { const up = w.made >= 1, hp = w.hp / H.TOUGH[w.lvl], pc = Math.round(w.made * 100), name = H.street(w); list.push({ id: w.id, at: ll(w.at), name: up ? `${name}, ${hp < .6 ? 'damaged' : 'finished'}` : `${name}, ${pc} per cent built`, cls: up ? `up${hp < .6 ? ' bad' : ''}${rm && g.zone ? ' push' : ''}` : `make${now === w && crew_ ? ' busy' : ''}`, html: up ? rm && g.zone && !rm.push ? `<svg viewBox="0 0 24 24" style="rotate:${out_(w)}deg"><path d="M4 12h15M13 6l6 6-6 6"/></svg>` : hp < .97 ? `<b>${Math.round(hp * 100)}%</b>` : `<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg>${w.lvl > 1 ? `<i>${'•'.repeat(w.lvl)}</i>` : ''}` : `<u style="--p:${pc}%"></u><b>${pc}%</b>` }); }
      if (rm) rm.r?.add.forEach((w, i) => list.push({ id: -1 - i - Math.round(w.at[0]) * 1e3, at: ll(w.at), name: `Block ${H.street(w)}`, cls: 'ghost', html: `<b>+</b>`, w })); }
    M.badges(list, id => { const q = list.find(b => b.id === id); if (!q) return; if (q.w) { H.put(g, q.w); sound.play('hammer', { near: .4 }); rm.push && rm.r.add.length === 1 && (rm.push = 0); keep(); return replot(); } if (!rm) return bar(id); const w = H.wall(g, id); if (w.made >= 1 && g.zone) { rm.push = rm.push === id ? 0 : id; return replot(true); } if (w.made > 0) return hint(`${big(H.street(w))}, ${Math.round(w.made * 100)}% built.`); g.walls = g.walls.filter(o => o !== w); keep(); replot(); });
  }
  $('#ring').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !rm) return; if ('done' in b.dataset) { if (rm.push) { rm.push = 0; return replot(true); } rm = null; close(); draw(true); return; }
    if ('build' in b.dataset) for (const w of rm.r.add) H.put(g, w); rm = null; const p = put(); sound.play('hammer', { near: .6 }); keep(); close(); draw(true); hint(p ? `${p.name} is on the barricades.` : 'There’s nobody in to build it.'); if (!speed) speed = 1; go();
  });
  map.on('rotateend', () => rm && tags()); $('#open-ring').onclick = () => openRing();
  function put() { const at = sim.home(g); let p = at.find(p => p.task === 'wall'); if (!p) { p = at.filter(p => p.hp >= 35 && p.tired < 88).sort((a, b) => (b.skill === 'build') - (a.skill === 'build') || a.tired - b.tired)[0]; if (p) p.task = 'wall'; } return p; }
  function tap([x, y]) {                                             // a barricade wherever you like
    if (!rm) return false; if (Math.hypot(x - g.base.x, y - g.base.y) > 540) { hint('Nobody’s hauling timber that far.'); return true; }
    if (g.walls.some(w => Math.hypot(w.at[0] - x, w.at[1] - y) < 16)) return true; const near_ = rm.r?.add.find(w => Math.hypot(w.at[0] - x, w.at[1] - y) < 22), s = snap(x, y), w = near_ || s && across(s.id, s.along); if (!w || Math.hypot(w.at[0] - x, w.at[1] - y) > 40) return true; H.put(g, w); sound.play('hammer', { near: .4 }); rm.push = 0; keep(); replot(); return true;
  }
  function bar(id) {                                                 // one you've built, or mean to
    const w = g && H.wall(g, id); if (!w || plan) return false; const up = w.made >= 1, s = Math.max(1, Math.ceil(w.hp / H.TOUGH[w.lvl] * 5)), more = Math.ceil(H.price(g, [{ cls: w.cls, made: 0 }]) * 1.2), back = Math.floor(H.price(g, [{ cls: w.cls, made: 0 }]) * w.made * .6);
    patch($('#card'), `<header><h2>${esc(big(H.street(w)))}</h2><button class="x" data-close aria-label="Close"></button><p class="sub">${up ? H.LEVEL[w.lvl] : w.made > 0 ? 'Half built' : 'Not started'}</p></header><div class="body"><dl class="marks">${up ? `<div><dt>Strength</dt><dd>${boxes(s)}<span>${['One good shove', 'Going', 'Knocked about', 'Holding', 'Sound'][s - 1]}</span></dd></div>` : `<div><dt>Materials</dt><dd class="one">${H.price(g, [w])} to finish</dd></div>`}${up && w.want > w.lvl ? `<div><dt>Next</dt><dd class="one">${H.LEVEL[w.want]}</dd></div>` : ''}</dl></div>
      <footer>${up && g.zone ? '<button class="go push" data-bar="push">Push it out</button>' : ''}<div class="${up && w.lvl < 3 ? 'pair' : ''}"><button class="go plain" data-bar="off">${w.made > 0 ? `Take it down` : 'Leave it out'}</button>${up && w.lvl < 3 ? `<button class="go" data-bar="up"${w.want > w.lvl ? ' disabled' : ''}>Make it stronger<small>${more} materials</small></button>` : ''}</div></footer>`);
    M.pick(null); open('#card'); fly(ll(w.at), Math.max(map.getZoom(), 16.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
    $('#card').querySelector('footer').onclick = e => { const d = e.target.closest('[data-bar]')?.dataset.bar; if (!d) return; if (d === 'push') return openRing(w.id); if (d === 'off') { const n = H.remove(g, w); hint(n ? `${n} materials back.` : ''); } else { w.want = w.lvl + 1; const p = put(); hint(p ? `${p.name} is on it.` : 'There’s nobody in to do it.'); } keep(); close(); draw(true); };
    return true;
  }
  // What it's for, on the card for somewhere that's yours
  const uses = b => { const k = b.work, j = k ? k.job : b.job; return `<p class="verdict">${k ? `Turning into a ${H.JOB[j][0].toLowerCase()}.` : j ? `${H.JOB[j][0]}. ${H.does(b, j)}.` : 'Empty. It could be useful.'}</p>${k ? `<i class="fillbar wide"><i style="width:${k.made * 100}%"></i></i>` : ''}<button class="go plain" data-make="${b.id}">${j ? 'Make it something else' : 'Make something of it'}</button>`; };
  function makeOf(id, who = 0) { making = id; doer = who; tab = 'make'; chosen = 0; want = ''; showHome(); }
  const use = d => { const b = H.held(g, +d.b), p = H.fitOut(g, b, d.job), q = sim.home(g).find(q => q.id === doer); if (q && b.work) { if (p && p !== q) p.task = 'rest'; q.task = 'fit'; } doer = 0; tab = 'rooms'; sound.play('hammer', { near: .4 }); keep(); draw(true); dock(); };

  /* The end */
  function ended() {
    const n = sim.day(g.t), best = Math.max(state.best || 0, n), was = state.best || 0; save({ best }); open(null);
    note('Nobody left', `<p>${esc(g.base.title)} was yours for ${n} day${n > 1 ? 's' : ''}.</p><ul class="crew">${g.people.map(p => `<li>${face(p)}<b>${esc(p.name)}</b><span>Day ${sim.day(p.dead.t)}. ${esc(big(sim.died(p.dead.how)))}.</span></li>`).join('')}</ul>${was ? `<p>${n > was ? `Your longest yet. It was ${was}.` : `Your longest is ${best} days.`}</p>` : ''}`, [['Start again', reset]], '', 'end');
  }
  function reset() { g = null; speed = 0; plan = null; rm = null; ground = false; save({ game: null }); M.base(null); shown = ''; draw(); dock(); close(); }

  /* A building, once there's a game on */
  const minutes = (len, mode = 'quiet') => sim.mins(len / ({ quiet: 55, fast: 85 })[mode]);
  function card(b) {
    const mine = g && H.held(g, b.id); if (mine) { const safe = H.enclosed(g, b.id); return `${banner(art(b), esc(b.title), 'Yours')}<div class="body"><p class="sub">${esc([b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', '))} <span class="ref">Page ${b.ref.page}, ${b.ref.square}</span></p><dl class="marks"><div><dt>At night</dt><dd class="one ${safe || mine.shut ? '' : 'bad'}">${safe ? 'Behind the barricades' : mine.shut ? 'Boarded up' : 'Only a barred door'}</dd></div></dl>${uses(mine)}</div>${safe || mine.shut ? '' : `<footer><button class="go" data-shut="${b.id}"${g.stock.materials < H.BOARD * H.thrift(g) ? ' disabled' : ''}>Board it up<small>${Math.ceil(H.BOARD * H.thrift(g))} materials</small></button></footer>`}`; }
    const p = g.places[b.id], d = sim.siteDanger(g, b), known = p && GOODS.filter(k => p.left[k] >= 1), guess = expect(b, sim.rich(g)), sub = [b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', '), adding = plan && plan.stops.length && !plan.stops.some(s => s.id === b.id);
    const what = p ? (known.length ? `<ul class="goods">${known.map(k => good(k, p.left[k])).join('')}</ul>` : '<p class="verdict">Stripped bare.</p>') : `<ul class="goods">${Object.entries(guess).filter(([, n]) => n >= .7).sort((a, c) => c[1] - a[1]).map(([k, n]) => good(k, amount(n))).join('') || '<li><span>Not much, by the look of it</span></li>'}</ul>`;
    return `${banner(art(b), esc(b.title), esc(b.borough))}
      <div class="body"><p class="sub">${esc(sub)} <span class="ref">Page ${b.ref.page}, ${b.ref.square}</span></p>${b.also ? `<p class="also">Also in here: ${esc(b.also)}.</p>` : ''}${g.lost?.some(o => o.id === b.id) ? '<p class="verdict">It was ours. Something got in.</p>' : partly(b, p) ? `<p class="verdict">${partly(b, p)}</p>` : p?.nest && p.all ? '<p class="verdict">Something’s still in there.</p>' : p?.locked && p.all ? '<p class="verdict">Still locked.</p>' : ''}
      <dl class="marks"><div class="danger"><dt>Danger</dt><dd>${boxes(rate(d))}<span>${DANGER[rate(d) - 1]}</span></dd></div><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl>
      <h3>${p ? 'Left inside' : 'Probably inside'}</h3>${what}</div>
      <footer>${plan && plan.stops.some(s => s.id === b.id) ? '<button class="go" data-do="plan">Back to the run</button>' : !plan && H.canClaim(g, b) ? `<div class="pair"><button class="go plain" data-do="run"${p && !p.all ? ' disabled' : ''}>Go there</button><button class="go" data-do="take">Take it over</button></div>` : `<button class="go" data-do="run"${p && !p.all ? ' disabled' : ''}>${adding ? 'Add this stop' : 'Go there'}</button>`}</footer>`;
  }
  const partly = (b, p) => { const k = p?.kept; if (!k || !H.canClaim(g, b)) return ''; const n = k.rooms.filter((q, i) => q[1] && !k.dead.some(d => d.room === i)).length; return n ? n === k.rooms.length ? 'Clear, with nobody in it. Bar the door and it’s ours.' : `${n} of ${k.rooms.length} rooms clear.` : ''; };
  async function distance(b) { try { const r = await path(g.base, b, 'quiet'), el = $('#far'); if (el) el.textContent = r ? `${r.len < 950 ? Math.round(r.len / 10) * 10 + ' m' : (r.len / 1000).toFixed(1) + ' km'}, ${minutes(r.len)}${r.met ? ', past a crowd' : r.extra ? ', round a crowd' : ''}` : 'No way there on foot'; } catch { const el = $('#far'); if (el) el.textContent = 'The streets didn’t load'; } }

  /* Planning a run */
  let known = new Map(), then = -1;
  async function path(a, b, mode) {                                  // round the crowds you can see, if they're being careful
    await armedCrowd; if (then !== g.t) { then = g.t; known = new Map(); } const k = `${a.id}>${b.id}${mode}`; if (known.has(k)) return known.get(k);
    const lot = ground ? spotted(g) : [], p = await route(a, b, mode, crowd, ...(lot.length ? avoid(lot, mode === 'quiet' ? 14 : 3) : [])); known.set(k, p); if (!p || !lot.length) return p;
    const st = q => net.edges[snap(q.x, q.y)?.id]?.name || 'the road', met = lot.find(q => blocks(p, q)); if (met) { p.met = { n: met.n, st: st(met), id: met.id }; return p; }
    const usual = await route(a, b, mode, crowd), q = usual && lot.find(q => blocks(usual, q)); if (q && p.len > usual.len + 25) p.extra = { st: st(q), len: p.len - usual.len }; return p;
  }
  async function addStop(b, claim) {
    if (!plan) { const w = sim.home(g).filter(p => sim.fit(p) && !p.wound && p.hp >= 45).sort((a, c) => a.tired - c.tired); plan = { stops: [], who: w.slice(0, Math.min(2, Math.max(1, w.length - 1))).map(p => p.id), mode: 'quiet', want: 'need', armed: g.stock.ammo >= 2, claim: !!claim }; }
    if (plan.stops.length < 4) plan.stops.push(site(b)); $('#picking').hidden = true; await replan();
  }
  async function replan() {
    const p = plan; p.legs = null; showPlan(); try {
      const legs = [], homes = []; for (const [i, s] of p.stops.entries()) { legs.push(await path(i ? p.stops[i - 1] : g.base, s, p.mode)); homes.push(await path(s, g.base, p.mode)); }
      if (plan !== p) return; p.legs = legs; p.homes = homes; p.none = legs.concat(homes).some(l => !l); p.failed = false;
    } catch { if (plan !== p) return; p.failed = true; }
    showPlan(true);
  }
  // What the dead have done to the route: they're on the doorstep, there's no way past, or it's the long way round
  function inway(p) {
    const legs = [...p.legs, p.homes.at(-1)], out = sim.home(g).length ? outside(g).sort((a, b) => b.n - a.n)[0] : null, met = legs.find(l => l.met)?.met, x = legs.filter(l => l.extra), row = (n, t) => `<p class="inway"><i>${mob(Math.min(n, 9))}</i><span>${t}</span></p>`;
    return out ? row(out.n, `${big(many(out.n))} right outside. They’d have to get past them first.`) : met ? row(met.n, `${big(many(met.n))} on ${esc(met.st)}, and no way round.`) : x.length ? row(5, `Going round a crowd on ${esc(x[0].extra.st)}. ${big(minutes(x.reduce((s, l) => s + l.extra.len, 0), p.mode))} longer.`) : '';
  }
  // What it means, sending these ones together
  const pals = ids => { const w = ids.map(id => sim.member(g, id)).filter(Boolean), t = []; for (const a of w) for (const b of w) if (a.id < b.id) t.push([L.tie(g, a, b), a, b]); t.sort((a, b) => a[0] - b[0]); const lo = t[0], hi = t.at(-1); return !t.length ? '' : lo[0] < 8 ? `${lo[1].name} and ${lo[2].name} aren’t speaking.` : hi[0] >= 40 ? `${hi[1].name} and ${hi[2].name} look out for each other.` : ''; };
  function showPlan(fresh) {
    const p = plan, ok = p.legs && !p.none, f = ok && p.who.length ? sim.forecast(g, { ...p, legs: [...p.legs, p.homes.at(-1)] }) : null, risk = f && rate(f.risk), late = f && (sim.dark(f.back) || sim.day(f.back) > sim.day(g.t));
    const top = $('#plan .body')?.scrollTop || 0;
    patch($('#plan'), `${banner(art(p.stops.at(-1)), p.stops.length > 1 ? `${p.stops.length} stops` : esc(p.stops[0].title), p.claim ? 'Clear every room, bar the door, and it’s ours' : '', 'data-do="cancel" aria-label="Cancel"')}
      <div class="body">${p.stops.length > 1 ? `<ol class="stops">${p.stops.map((s, i) => `<li><span>${esc(s.title)}</span><button data-drop="${i}" class="x small" aria-label="Remove ${esc(s.title)}"></button></li>`).join('')}</ol>` : ''}
      <h3>Who’s going?</h3><div class="team">${[...sim.living(g)].sort((a, b) => (sim.out(g, a) || !sim.fit(a)) - (sim.out(g, b) || !sim.fit(b))).map(q => { const away = sim.out(g, q), c = condition(q); return `<button class="mate" aria-pressed="${p.who.includes(q.id)}" data-who="${q.id}"${away || !sim.fit(q) ? ' disabled' : ''}>${face(q)}<b>${esc(q.name)}</b><small>${away ? 'Out' : { scavenge: 'Finds things', fight: 'Fights', build: 'Opens locks', heal: 'Patches up' }[q.skill]}</small>${!away && c !== 'Fine' ? `<em>${c}</em>` : ''}</button>`; }).join('')}</div><p class="pals">${esc(pals(p.who))}</p></div>
      <footer><dl class="sum"><div><dt>Back about</dt><dd class="${late ? 'bad' : ''}">${f ? sim.clock(Math.round(f.back / 10) * 10) + (sim.day(f.back) > sim.day(g.t) ? ' tomorrow' : '') : '–'}</dd></div><div><dt>Danger</dt><dd>${f ? boxes(risk, 5, DANGER[risk - 1]) : '–'}</dd></div><div><dt>Can carry</dt><dd>${f ? f.cap : '–'}</dd></div></dl>${ok ? inway(p) : ''}
      ${f && Object.keys(f.kit).length ? `<p class="kit">Taking: ${kitList(f.kit)}</p>` : ''}${p.none ? '<p class="kit">There’s no way there on foot.</p>' : p.failed ? '<p class="kit">The streets didn’t load. Check your signal.</p>' : ''}
      <div class="${p.claim ? '' : 'pair'}">${p.claim ? '' : `<button class="go plain" data-do="more"${p.stops.length >= 4 ? ' disabled' : ''}>Add a stop</button>`}<button class="go" data-do="send"${f ? '' : ' disabled'}>${p.who.length > 1 ? 'Off they go' : 'Off you go'}</button></div></footer>`);
    open('#plan'); $('#plan .body').scrollTop = top; M.pick(null);
    if (ok) { const l = [...p.legs, p.homes.at(-1)]; M.runs(l.map(x => line(x.pts))); if (fresh) frame(l.flatMap(x => x.pts)); }
  }
  function frame(pts, over = '#plan') { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), wide = innerWidth >= 760 || innerWidth > innerHeight, h = over === '#voice' ? $(over).offsetHeight + $('#dock').offsetHeight : over ? $(over).offsetHeight : 110, now = map.getPadding(), pad = wide ? { left: over ? 390 : 40, right: 30, top: 70, bottom: 30 } : { left: 34, right: 34, top: over === '#voice' || over === '#plan' ? 140 : 76, bottom: Math.min(h + 20, innerHeight - 190) };
    for (const k in pad) pad[k] -= now[k] || 0;      // the map adds this to whatever it was last given
    map.fitBounds([toLL(Math.min(...xs), Math.min(...ys)), toLL(Math.max(...xs), Math.max(...ys))], { bearing: map.getBearing(), maxZoom: 17, duration: 500, padding: pad }); }
  $('#plan').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !plan) return; const d = b.dataset;
    if (d.who) { const id = +d.who; if (!plan.who.includes(id) && plan.who.length >= 5) return hint('Five’s plenty. Any more and it’s a parade.'); plan.who = plan.who.includes(id) ? plan.who.filter(x => x !== id) : [...plan.who, id]; showPlan(); }
    else if (d.mode) { if (plan.mode !== d.mode) { plan.mode = d.mode; replan(); } } else if (d.want) { plan.want = d.want; showPlan(); } else if (d.armed !== undefined) { plan.armed = !!d.armed; showPlan(); }
    else if (d.drop) { plan.stops.splice(+d.drop, 1); replan(); } else if (d.do === 'cancel') cancel();
    else if (d.do === 'more') { open(null); $('#picking').hidden = false; }
    else if (d.do === 'send') { const p = plan; plan = null; follow = true; chat = null; { const f = sim.forecast(g, { ...p, legs: [...p.legs, p.homes.at(-1)] }); sim.send(g, { ...p, due: f.back }); } told = g.log.length; keep(); close(); draw(true); fly(ll([g.base.x, g.base.y]), Math.max(15.2, Math.min(map.getZoom(), 16.5))); if (!speed) speed = 1; go(); }
  });
  function cancel() { plan = null; $('#picking').hidden = true; close(); draw(true); go(); }
  $('#picking').addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'cancel') cancel(); if (d === 'plan') { $('#picking').hidden = true; showPlan(true); } });

  /* People out */
  const kitList = k => Object.entries(k).filter(([, n]) => n > 0).map(([i, n]) => n > 1 ? `${n} ${KIT[i].toLowerCase()}s` : KIT[i].toLowerCase()).join(', ');
  function runCard(id) {
    const r = g.runs.find(q => q.id === id); if (!r) return; const s = r.stops[r.leg], v = sim.pace(g, sim.party(g, r), r.mode), to = (r.path.len - r.d) / v + r.wait, w = sim.party(g, r);
    const doing = r.camp ? 'Holed up until morning' : r.phase === 'search' ? `Inside ${s.title}` : r.lure ? `Leading them off. Home in ${sim.mins(to)}` : r.home ? `On the way home, ${sim.mins(to)}` : `On the way to ${s.title}, ${sim.mins(to)}`;
    patch($('#card'), `<header><h2>${esc(names(r.who))}</h2><button class="x" data-close aria-label="Close"></button><p class="sub">${esc(doing)}</p></header><div class="body">
      <ul class="folk">${w.map(person).join('')}</ul><h3>Carrying</h3>${sim.list(r.bag).length ? `<ul class="goods">${GOODS.filter(k => r.bag[k] >= 1).map(k => good(k, Math.floor(r.bag[k]))).join('')}</ul>` : `<p class="also">${r.lure ? 'A saucepan and a wooden spoon.' : 'Nothing yet.'}</p>`}${Object.keys(r.kit).length || r.ammo ? `<p class="also">${[kitList(r.kit), r.ammo ? `${r.ammo} ammunition` : ''].filter(Boolean).join(', ')}</p>` : ''}</div>
      ${r.lure || r.home && r.phase !== 'walk' ? '' : `<footer><div class="${r.home || r.phase !== 'walk' || r.camp ? '' : 'pair'}">${r.phase === 'walk' && !r.camp ? `<button class="go plain" data-wait="${r.id}"${r.wait > 0 ? ' disabled' : ''}>${r.wait > 0 ? 'Waiting' : 'Wait half an hour'}</button>` : ''}${r.home ? '' : `<button class="go plain" data-recall="${r.id}">Call them home</button>`}</div></footer>`}`); M.pick(null); open('#card'); fly(ll(sim.near(r)), Math.max(map.getZoom(), 15.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
  }
  $('#card').addEventListener('click', e => {
    const w = e.target.dataset.wait, j = e.target.closest('[data-make]'), s = e.target.closest('[data-shut]'); if (w) { const r = g.runs.find(q => q.id === +w); if (r) r.wait += 30; keep(); close(); }
    if (j) return makeOf(+j.dataset.make); if (s) { H.boardUp(g, H.held(g, +s.dataset.shut)); sound.play('hammer', { near: .5 }); keep(); close(); }
    const id = e.target.dataset.recall; if (id) { const r = g.runs.find(q => q.id === +id); if (r) sim.back(g, r); keep(); close(); draw(true); go(); } });

  /* Home */
  const condition = p => p.bite?.known ? 'Bitten' : p.sick ? 'Ill' : p.wound ? 'Bleeding' : p.dry > .5 ? 'Parched' : p.hungry > .5 ? 'Starving' : p.hp < 35 ? 'In a bad way' : p.hp < 65 ? 'Hurt' : p.tired >= 90 ? 'Dead on their feet' : p.tired > 70 ? 'Worn out' : p.tired > 45 ? 'Tired' : 'Fine';
  const person = p => `<li>${face(p)}<b>${esc(p.name)}</b><span class="${p.hp < 40 || p.wound ? 'bad' : ''}">${condition(p)}</span><i class="hp" role="img" aria-label="Health ${Math.round(p.hp)} of 100"><i style="width:${Math.round(p.hp)}%"${p.hp < 40 ? ' class="bad"' : ''}></i></i></li>`;
  function goHome(wake) { if (!g) return; speed = wake ? 0 : speed; if (tab === 'make') tab = 'rooms'; chosen = 0; want = ''; showHome(); go(); fly(ll([g.base.x, g.base.y]), Math.max(map.getZoom(), 16), innerWidth >= 760 || innerWidth > innerHeight ? { left: 360, top: 0, right: 0, bottom: 0 } : { left: 0, right: 0, top: 60, bottom: $('#home').offsetHeight }); }
  const TABS = [['rooms', 'House'], ['people', 'People'], ['diary', 'Diary'], ['game', 'Game']], GOODAT = { scavenge: 'Finds what other people miss', fight: 'Good in a fight', build: 'Builds fast, and opens locks quietly', heal: 'Patches people up' };
  const WHO = { watch: 'Who’s keeping watch?', rest: 'Who needs a lie-down?', boil: 'Who’s on the stove?', board: 'Who’s boarding up the door?', wall: 'Who’s on the barricades?', fit: 'Who’s fitting it out?', apart: 'Who are we shutting away?' };
  let making = 0, doer = 0, want = '', said = null, fresh = 0, chatty = 0, before = null, goback = false, dragging = false;
  function showHome() { const was = $('#home').dataset.tab, top = $('#home .body')?.scrollTop || 0; before = null; drawHome(); open('#home'); $('#home .body').scrollTop = was === tab ? top : 0; $('#home').dataset.tab = tab; }
  // The pavement outside, if there's anybody on it
  const street = () => { const q = sim.home(g).length ? outside(g).sort((a, b) => b.n - a.n)[0] : null; return q ? `<button class="street" data-key="street" data-eye="${q.id}"><span class="lot" data-still="1">${mob(q.n)}</span><b>${big(many(q.n))} outside</b><small>${g.still ? 'Everyone’s keeping quiet' : 'What can we do?'}</small></button>` : ''; };
  function drawHome() {
    if (dragging) return; const at = sim.home(g), away = sim.living(g).filter(p => sim.out(g, p)), k = Object.fromEntries(Object.entries(g.kit).filter(([i, n]) => n > 0 && i !== 'dog')), one = at.find(p => p.id === chosen), some_ = tab === 'people' && looking && known_(looking), b = tab === 'make' && H.held(g, making); if (tab === 'make' && !b) tab = 'rooms';
    const facts = [g.zone ? ['Ground', `${g.zone.ids.length} buildings, shut in`] : g.walls.length ? ['Ground', `${H.unfinished(g).length} barricades to go`, true] : 0, Object.keys(k).length || g.kit.dog ? ['Kit', [kitList(k), g.kit.dog ? 'a dog' : ''].filter(Boolean).join(', ')] : 0].filter(Boolean);
    const body = { rooms: () => `${house(g, at, esc, { picked: chosen, want, said: said && performance.now() < said.until ? said : null, still: !speed, low: at.length && outside(g).length })}${street()}${away.length ? `<ul class="folk">${away.map(p => person(p).replace('</li>', '<small>Out</small></li>')).join('')}</ul>` : ''}${facts.length ? `<dl class="marks">${facts.map(([l, t, bad]) => `<div><dt>${l}</dt><dd class="one${bad ? ' bad' : ''}">${t}</dd></div>`).join('')}</dl>` : ''}`,
      make: () => choices(g, b, esc, H.price1(g, b), thing('materials')),
      diary: () => `<ul class="diary">${g.log.slice(-70).reverse().map(e => e.kind === 'day' ? `<li class="day">${esc(e.text)}</li>` : `<li class="${e.kind || ''}"><time>${sim.clock(e.t)}</time><span>${e.at ? `${esc(e.at)}: ` : ''}${esc(e.text)}</span></li>`).join('')}</ul>`,
      people: () => some_ ? life(some_) : everyone(),
      game: () => `<div class="saves"><button class="go plain" data-sound aria-pressed="${sound.on}">Sound ${sound.on ? 'on' : 'off'}</button><button class="go plain" data-save="out">Save a copy</button><button class="go plain" data-save="in">Load a copy</button><button class="go plain" data-save="new">Start again</button></div>` };
    const pace = (n, l, d) => `<button class="tab${n === 1 && !speed ? ' beckon' : ''}" data-pace="${n}" aria-pressed="${speed === n}" aria-label="${l}"><svg viewBox="0 0 24 24">${d}</svg></button>`, n = sim.living(g).length;
    patch($('#home'), `<header class="slim at" data-key="head"><div class="plate"><h2>${b ? b === g.base ? 'The spare room' : esc(b.title) : some_ ? esc(some_.name) : esc(g.base.title)}</h2><small>${b ? 'What shall we make of it?' : some_ ? esc(some_.job) : `Day ${sim.day(g.t)}, ${n} ${n > 1 ? 'people' : 'person'}${g.rain ? ', raining' : ''}`}</small></div><button class="x" ${b || some_ ? 'data-key="back" data-back aria-label="Back"' : 'data-key="shut" data-close aria-label="Close"'}></button></header>${b || some_ ? '' : `<div class="today" data-key="today">${lcd(sim.clock(g.t))}<div>${strip(g)}<small${sim.home(g).length && outside(g).length ? ' class="bad">Right outside' : `>${speed ? ahead(g) : 'Paused'}`}</small></div>${pace(0, 'Pause', '<path d="M8 5v14M16 5v14"/>')}${pace(1, 'Play', '<path class="f" d="M8 5l11 7-11 7z"/>')}${pace(2, 'Fast', '<path class="f" d="M3 6l9 6-9 6zM12 6l9 6-9 6z"/>')}</div>${tab === 'rooms' && one ? `<div class="who" data-key="who${one.id}">${face(one)}<div><b>${esc(one.name)}</b> <span class="${one.hp < 40 || one.wound ? 'bad' : ''}">${condition(one)}</span><button class="about" data-see="${one.id}">${mood(one)}<em>About ${esc(one.name)}</em></button></div><button class="x" data-none aria-label="Never mind"></button></div>` : tab === 'rooms' && want ? `<div class="who asked" data-key="want"><b>${WHO[want]}</b><button class="x" data-none aria-label="Never mind"></button></div>` : `${tab === 'rooms' ? larder(g) : ''}<nav class="tabs" data-key="tabs">${TABS.map(([t, l]) => `<button data-tab="${t}" aria-pressed="${tab === t}">${l}</button>`).join('')}</nav>`}`}<div class="body" data-key="${tab}">${body[tab]()}</div>`);
    arrive();
  }
  /* The people tab: everybody, how they are, and a page for each of them */
  const mood = p => `<i class="mood m${p.mood >= 70 ? 3 : p.mood >= 45 ? 2 : p.mood >= 25 ? 1 : 0}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 9.500v1M16 9.500v1M7.500 ${p.mood >= 70 ? '14q4.500 5 9 0' : p.mood >= 45 ? '15q4.500 2 9 0' : p.mood >= 25 ? '16h9' : '17q4.500 -4 9 0'}"/></svg>${L.spirits(p)}</i>`;
  const busyat = p => sim.out(g, p) ? 'Out' : p.shut ? 'Shut away' : sim.asleep(g, p) ? 'Asleep' : { rest: 'Resting', watch: 'On watch', board: 'On the front door', fit: 'Fitting out', wall: 'On the barricades', boil: 'At the stove' }[p.task] || '';
  function everyone() {
    const w = [...sim.living(g)].sort((a, b) => a.mood - b.mood), dead = g.people.filter(p => p.dead).reverse(), left_ = [...(g.left || [])].reverse(), n = L.beds(g), over = w.length - n;
    return `<p class="room4${over > 0 ? ' bad' : ''}">${over > 0 ? `${w.length} of us, and room for ${n}. Take another building over.` : `${w.length} of us. There’s room for ${n - w.length || 'no'} more.`}</p><ul class="folk all">${w.map(p => { const c = condition(p); return `<li data-key="p${p.id}"><button data-see="${p.id}">${face(p)}<b>${esc(p.name)}</b>${mood(p)}<small>${[busyat(p), c !== 'Fine' && c].filter(Boolean).join('. ')}</small></button></li>`; }).join('')}</ul>
      <div class="ways"><button class="switch" data-light aria-pressed="${!!g.light}"><b>A light in the window</b><small>${g.light ? 'It’s lit. ' : ''}People will find us. So will the dead.</small></button>${w.length >= 6 ? `<button class="switch" data-rota aria-pressed="${!!g.rota}"><b>A list on the wall</b><small>${g.rota ? 'It’s up. ' : ''}Everybody knows whose turn it is.</small></button>` : ''}</div>
      ${dead.length ? `<h3>Gone</h3><ul class="folk all">${dead.map(p => `<li class="gone" data-key="g${p.id}"><button data-see="${p.id}">${face(p)}<b>${esc(p.name)}</b><small>Day ${sim.day(p.dead.t)}. ${esc(big(sim.died(p.dead.how)))}</small></button></li>`).join('')}</ul>` : ''}${left_.length ? `<h3>Left</h3><ul class="folk all">${left_.map(p => `<li data-key="l${p.id}"><button data-see="${p.id}">${face(p)}<b>${esc(p.name)}</b><small>Day ${sim.day(p.left.t)}. ${p.left.why === 'bitten' ? 'Bitten, and asked to go' : 'Couldn’t stay'}</small></button></li>`).join('')}</ul>` : ''}`;
  }
  function life(p) {
    const on = !p.dead && !p.left, in_ = on && !sim.out(g, p), n = L.stayed(g, p, (p.dead || p.left)?.t), d = p.did || {}, w = on ? L.feeling(g, p).slice(0, 4) : [], T = TALES[p.tale], got = L.heard(p), ties = sim.living(g).filter(q => q !== p).map(q => [L.between(L.tie(g, p, q)), q]).filter(x => x[0]).sort((a, b) => L.tie(g, p, b[1]) - L.tie(g, p, a[1])), can = in_ && L.free(g, p), u = p.dead && L.eulogy(g, p);
    const did = [d.runs > 0 && `${d.runs} run${d.runs > 1 ? 's' : ''}`, d.got >= 1 && `${Math.round(d.got)} things carried home`, d.nights > 0 && `${d.nights} night${d.nights > 1 ? 's' : ''} on watch`].filter(Boolean).join(', '), why = !on ? '' : sim.out(g, p) ? `${p.name}’s out` : p.shut ? `${p.name}’s shut away` : sim.asleep(g, p) ? `${p.name}’s asleep` : sim.living(g).length < 2 ? 'There’s nobody else' : g.talked === sim.day(g.t) ? 'Somebody’s been sat with today already' : !can ? 'There’s nobody else up' : '';
    return `<div class="life"><div class="bio" data-key="bio">${face(p)}<div>${on ? `${mood(p)}<span class="${p.hp < 40 || p.wound || p.bite?.known ? 'bad' : ''}">${[busyat(p), condition(p) !== 'Fine' && condition(p)].filter(Boolean).join('. ')}</span>` : `<span>${p.dead ? `Day ${sim.day(p.dead.t)}. ${esc(big(sim.died(p.dead.how)))}` : `Left on day ${sim.day(p.left.t)}`}</span>`}<small>${GOODAT[p.skill]}. ${traits(p)}.</small></div></div>
      ${w.length ? `<ul class="why" data-key="why">${w.map(([k, t]) => `<li class="${k > 0 ? 'up' : 'down'}">${esc(t)}</li>`).join('')}</ul>` : ''}
      ${on ? `<div class="sit" data-key="sit"><button class="go" data-sit="${p.id}"${can ? '' : ' disabled'}>Sit down with ${esc(p.name)}${why ? `<small>${esc(why)}</small>` : ''}</button>${in_ && p.shut ? `<button class="go plain" data-out="${p.id}">Let ${esc(p.name)} out</button>` : in_ && (p.sick || p.bite?.known) ? `<button class="go plain" data-away="${p.id}">Shut ${esc(p.name)} in the box room</button>` : ''}</div>` : ''}
      <h3>${p.dead || p.left ? 'What they told us' : 'What they’ve told us'}</h3>${got.length ? `<div class="told" data-key="told">${got.map(t => `<p>${esc(t)}</p>`).join('')}${got.length < 3 ? `<small>${on ? 'There’s more to it than that.' : 'That’s as far as it got.'}</small>` : u ? `<small>${esc(u.line)}</small>` : ''}</div>` : `<p class="none">${on ? 'Nothing yet. Nobody’s asked.' : 'Nothing. Nobody asked.'}</p>`}
      ${on && ties.length ? `<h3>Who they’re close to</h3><ul class="ties" data-key="ties">${ties.slice(0, 8).map(([t, q]) => `<li class="${t === 'Not speaking' ? 'down' : ''}">${face(q)}<b>${esc(q.name)}</b><small>${t}</small></li>`).join('')}</ul>` : ''}
      ${p.keeps?.length ? `<h3>What they carry</h3><ul class="keeps">${p.keeps.map(k => `<li>${esc(big(k.what))}<small>${esc(k.of)}’s</small></li>`).join('')}</ul>` : ''}
      <p class="did">${n === 1 ? 'One day' : `${n} days`} with us${p.from ? '' : ', from the first morning'}.${did ? ` ${esc(did)}.` : ''}</p></div>`;
  }
  // Whoever's crossing the house gets there, even if the clock's stopped
  let arriving = 0; const arrive = () => { if (!arriving && $('#home .at-walk')) arriving = setTimeout(() => { arriving = 0; if (athome()) drawHome(); }, 950); };
  // What's changed since we last looked, shown where it happened, and whoever feels like talking
  function pop(room, html) { const r = $(`#home [data-room="${room}"]`), n = document.createElement('span'); if (!r || !$('#home .pops')) return; n.innerHTML = html; n.style.left = r.offsetLeft + r.offsetWidth / 2 + 'px'; n.style.top = r.offsetTop + r.offsetHeight * .5 + 'px'; $('#home .pops').append(n); setTimeout(() => n.remove(), 2200); }
  function lively(now) {
    const h = Math.floor(sim.hour(g.t)), s = { food: g.stock.food, water: g.stock.water, boards: Math.floor(g.boards), h }, o = before; before = s; if (o && tab === 'rooms') {
      if (s.h !== o.h && { 8: 1, 13: 1, 19: 1 }[h]) { const n = Math.round(o.food - s.food), w = Math.round(o.water - s.water); pop('boil', `<b>${{ 8: 'Breakfast', 13: 'Lunch', 19: 'Dinner' }[h]}</b>${n > 0 ? `${thing('food')}−${n}` : ''}${w > 0 ? `${thing('water')}−${w}` : ''}`); sound.play('grab', { near: .2 }); } else if (s.water - o.water >= 4) { pop('boil', `${thing('water')}+${Math.round(s.water - o.water)}`); sound.play('good', { near: .3 }); }
      if (s.boards > o.boards) pop('board', `${thing('materials')}Up it goes`);
    }
    if (now > chatty) { const w = sim.home(g).filter(p => !sim.asleep(g, p) && p.hp > 20), p = w[Math.floor(Math.random() * w.length)]; chatty = now + 9000 + Math.random() * 7000; if (p && tab === 'rooms') said = { who: p.id, text: say(p.sick ? 'atill' : p.shut ? 'atapart' : p.wound || p.hp < 40 ? 'athurt' : p.hungry > .5 ? 'athungry' : p.tired > 78 ? 'attired' : p.grief && Math.random() < .5 ? 'atgrief' : p.mood < 25 ? 'atlow' : Math.random() < .15 && w.some(q => q !== p && L.tie(g, p, q) >= 40) ? 'atclose' : sim.dark(g.t) && p.task !== 'watch' ? 'atnight' : 'at' + p.task, { name: p.grief?.name }) || say('atrest'), until: now + 4600 }; }
  }
  const put_ = (id, task) => { const p = sim.member(g, id); want = ''; if (!p || sim.out(g, p)) return drawHome(); const r = $(`#home [data-room="${task}"]`); if (r?.classList.contains('off')) { hint(''); sound.play('thud', { near: .3 }); return drawHome(); } if (p.sick && task !== 'rest' && task !== 'apart') { chosen = 0; hint(`${p.name} can’t stand up for long enough.`); sound.play('thud', { near: .3 }); return drawHome(); } if (task === 'apart') { if (!p.shut) L.shutAway(g, p); } else if (p.shut) L.release(p); p.task = task; p.set = g.t; chosen = 0; sound.play(task === 'board' || task === 'wall' || task === 'fit' ? 'hammer' : 'grab', { near: .45 }); keep(); drawHome(); };
  $('#home').addEventListener('click', e => {
    const b = e.target.closest('button'), r = e.target.closest('[data-key].room'); if (b?.dataset.person) return;
    if (r && !b) { const { room, make } = r.dataset; if (chosen) return room ? put_(chosen, room) : makeOf(+make, chosen); if (make && !(room && !sim.home(g).some(p => p.task === 'fit'))) return makeOf(+make); if (r.classList.contains('off')) { sound.play('thud', { near: .3 }); return; } want = want === room ? '' : room; return drawHome(); }
    if (!b) return; if (b.dataset.eye) return eye(group(g, +b.dataset.eye)); if ('back' in b.dataset) { if (tab === 'people' && looking) { looking = 0; $('#home').dataset.tab = 'person'; showHome(); return go(); } tab = 'rooms'; return showHome(); } if (b.dataset.see) { looking = +b.dataset.see; tab = 'people'; chosen = 0; $('#home').dataset.tab = 'list'; return showHome(); } if (b.dataset.sit) return sitWith(+b.dataset.sit); if (b.dataset.out) { L.release(sim.member(g, +b.dataset.out)); sound.play('door', { near: .4 }); keep(); return drawHome(); } if (b.dataset.away) { L.shutAway(g, sim.member(g, +b.dataset.away)); sound.play('door', { near: .4 }); keep(); return drawHome(); } if ('light' in b.dataset) { lightUp(!g.light); return drawHome(); } if ('rota' in b.dataset) { g.rota = !g.rota; if (g.rota) L.rota(g); sound.play('grab', { near: .4 }); keep(); return drawHome(); } if ('none' in b.dataset) { chosen = 0; want = ''; return drawHome(); } if (b.dataset.pace) { speed = +b.dataset.pace; go(); dock(); return drawHome(); } if (b.dataset.tab) { tab = b.dataset.tab; looking = 0; chosen = 0; want = ''; return showHome(); } if (b.dataset.job) { use(b.dataset); return showHome(); } if ('sound' in b.dataset) { sound.on = !sound.on; save({ mute: !sound.on }); sound.play('good', { near: .5 }); return drawHome(); }
    if (b.dataset.save === 'out') { keep(); exportSave(`dead-reckoning-day-${sim.day(g.t)}.json`).then(t => t && hint(t)); } if (b.dataset.save === 'in') load();
    if (b.dataset.save === 'new') note('Leave them to it?', `<p>${esc(names(sim.living(g).map(p => p.id)))} won’t be here when you come back.</p>`, [['Start again', reset], ['Stay', () => showHome(), '', true]]);
  });
  // Pick somebody up and put them in a room
  $('#home').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-person]'); if (!b) return; e.preventDefault(); const id = +b.dataset.person, x0 = e.clientX, y0 = e.clientY; let ghost = null, over = null; const drop = () => { dragging = false; over?.classList.remove('over'); ghost?.remove(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); };
    const move = v => { if (!ghost && Math.hypot(v.clientX - x0, v.clientY - y0) > 7) { dragging = true; ghost = b.cloneNode(true); ghost.className = 'person held'; document.body.append(ghost); b.style.opacity = .25; } if (!ghost) return; ghost.style.left = v.clientX + 'px'; ghost.style.top = v.clientY + 'px'; const r = document.elementsFromPoint(v.clientX, v.clientY).find(n => n.classList.contains('room')) || null; if (r !== over) { over?.classList.remove('over'); over = r; r?.classList.add('over'); } }, stop = () => { drop(); drawHome(); };
    const up = () => { const r = over, moved = !!ghost; drop(); if (moved) return r ? r.dataset.room ? put_(id, r.dataset.room) : makeOf(+r.dataset.make, id) : drawHome(); if (want) return put_(id, want); chosen = chosen === id ? 0 : id; drawHome(); }; addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop);
  });
  const load = () => importSave().then(ok => { if (ok) { g = null; location.reload(); } else if (ok === false) note('That isn’t a saved game', '', [['Close', () => {}]]); });

  document.addEventListener('visibilitychange', () => { if (document.hidden && g) { speed = 0; keep(); dock(); } });
  addEventListener('pagehide', () => g && keep());
  if (g) { g.hands = true; told = g.log.length; dock(); map.once('load', () => { M.base(g.base.id); draw(true); if (sim.over(g)) ended(); else if (g.ask) trouble(); else if (g.raid) { const r = g.runs.find(q => q.id === g.raid.run); r ? inside.open(g, r) : g.raid = null; } else if (g.event) happened(); }); land(); }
  return { inside, get on() { return !!g; }, get g() { return g; }, isBase: id => g?.base.id === id, begin, card, distance, addStop, take: b => { plan = null; addStop(b, true); }, tap, bar: id => !!g && bar(id), openRing, get ring() { return rm; }, get ground() { return ground; }, H, goHome, wash, load, resume: go, draw, get plan() { return plan; }, showPlan: () => { $('#picking').hidden = true; showPlan(true); }, setSpeed: s => { speed = s; go(); } };
}
