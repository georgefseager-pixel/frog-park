// The game on screen: the clock, the dock, planning runs, trouble, and home.
import * as sim from './sim.js';
import { SKILL, TRAIT } from './people.js';
import { DANGER, GOODS, KIT, LABEL, amount, expect, rate } from './stock.js';
import { along, route } from '../streets.js';
import { crowd, picture, ready } from '../crowd.js';
import { thing } from '../kinds.js';
import { face, picture as art } from './face.js';
import { site } from '../building.js';
import { toLL } from '../geo.js';
import { exportSave, importSave } from '../save.js';

const NORMAL = 3, FAST = 4, ASLEEP = 14;                              // game minutes a second, and how much quicker the fast button is
sim.setup(crowd); const armedCrowd = ready().catch(() => {});

export function makeGame({ M, $, esc, open, close, fly, hint, state, save, visit }) {
  const { map } = M; let g = state.game || null, speed = 0, acc = 0, last = 0, looping = false, shown = '', saved = 0, plan = null, walkers = new Map(), told = 0;
  const boxes = (n, of = 5, label = '') => `<span class="boxes" role="img" aria-label="${label || `${n} out of ${of}`}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(of - n)}</span>`;
  const good = (k, n) => `<li>${thing(k)}<b>${n}</b><span>${LABEL[k]}</span></li>`, ll = p => toLL(p[0], p[1]);
  const names = ids => sim.sentence(ids.map(id => sim.member(g, id).name)), busy = () => ['#card', '#key', '#credits', '#home', '#plan', '#find', '#note', '#picking'].some(s => !$(s).hidden);
  const chance = p => p < .02 ? 'Tiny' : p < .4 ? `1 in ${Math.round(1 / p)}` : p < .6 ? 'Evens' : 'Likely', plaster = '<svg viewBox="0 0 32 20" aria-hidden="true"><rect x="1.500" y="3" width="29" height="14" rx="6"/><path d="M11 3v14M21 3v14"/><path class="r" d="M16 6.500v7M12.500 10h7"/></svg>';
  const risky = p => `<i class="risk${p >= .25 ? ' high' : ''}" role="img" aria-label="Chance someone’s hurt: ${chance(p)}">${plaster}${chance(p)}</i>`, banner = (img, plate, small = '', x = 'data-close aria-label="Close"') => `<header class="pic" style="background-image:url(art/${img}.webp)"><div class="plate"><h2>${plate}</h2>${small ? `<small>${small}</small>` : ''}</div><button class="x" ${x}></button></header>`;
  const keep = () => { saved = g ? g.t : 0; return save({ game: g }); };

  /* The clock */
  const running = () => g && speed && !g.ask && !busy() && !sim.over(g);
  function loop(now) {
    if (!running()) { looping = false; return go(); }
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    acc += dt * NORMAL * (speed === 1 ? 1 : sim.dark(g.t) && !g.runs.length ? ASLEEP : FAST);
    while (acc >= 1) { acc--; const d = sim.day(g.t), h = Math.floor(sim.hour(g.t)); if (!sim.tick(g)) { acc = 0; break; } if (h === 5 && Math.floor(sim.hour(g.t)) === 6) { acc = 0; speed = 0; keep(); dock(); draw(); return morning(d); } if (g.ask || sim.over(g)) { acc = 0; break; } }
    notices(); draw(); dock(); if (g.t - saved >= 30) keep();
    if (g.ask) { keep(); looping = false; return trouble(); } if (sim.over(g)) { keep(); looping = false; return ended(); }
    requestAnimationFrame(loop);
  }
  function go() { if (g && !looping && !busy()) { if (g.ask) return trouble(); if (sim.over(g)) return ended(); } if (!looping && running()) { looping = true; last = performance.now(); requestAnimationFrame(loop); } else dock(); }
  function notices() {
    if (g.toast) { hint(g.toast); g.toast = null; }
    for (; told < g.log.length; told++) { const e = g.log[told]; if (e.kind === 'scrap') hint(`${e.at}: ${e.text}`); else if (e.kind === 'find') hint(e.text); else if (e.kind === 'dead') { hint(e.text); } }
    if (g.log.length >= 160) told = Math.min(told, g.log.length);
  }

  /* The dock: a watch, and what you've got */
  const SEG = { a: 'M4 1H16L12 6H8z', b: 'M18 2V15L13 12V7z', c: 'M18 17V30L13 25V20z', d: 'M4 31H16L12 26H8z', e: 'M2 17V30L7 25V20z', f: 'M2 2V15L7 12V7z', g: 'M4 16L7 13.500H13L16 16L13 18.500H7z' }, ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  const lcd = t => `<svg class="lcd" viewBox="0 0 92 32" role="img" aria-label="${t}">${[0, 1, 3, 4].map((i, n) => `<g transform="translate(${n * 21 + (n > 1 ? 8 : 0)} 0)">${Object.entries(SEG).map(([s, d]) => `<path d="${d}"${ON[t[i]].includes(s) ? '' : ' class="off"'}/>`).join('')}</g>`).join('')}<path d="M43.500 9h3v3.500h-3zM43.500 20h3v3.500h-3z"/></svg>`;
  $('#dock').innerHTML = `<div class="clock"><div class="watch" id="when"></div><button class="tab" data-speed="0" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><button class="tab" data-speed="1" aria-label="Play"><svg viewBox="0 0 24 24"><path class="f" d="M8 5l11 7-11 7z"/></svg></button><button class="tab" data-speed="2" aria-label="Fast"><svg viewBox="0 0 24 24"><path class="f" d="M3 6l9 6-9 6zM12 6l9 6-9 6z"/></svg></button><button class="tab dark" id="go-home">Home</button></div><ul class="stock" id="stock"></ul>`;
  $('#dock').addEventListener('click', e => { const b = e.target.closest('[data-speed]'); if (b) { speed = +b.dataset.speed; if (speed) close(); go(); dock(); } if (e.target.closest('#go-home')) goHome(); });
  function dock() {
    $('#dock').hidden = !g; document.body.classList.toggle('playing', !!g); if (!g) return;
    const t = sim.clock(g.t), low = k => (k === 'food' || k === 'water') && sim.days(g, k) < 1, key = [t, speed, sim.day(g.t), g.rain, ...GOODS.map(k => Math.floor(g.stock[k])), sim.living(g).length].join();
    if (key === shown) return; shown = key;
    $('#when').innerHTML = `${lcd(t)}<span>DAY ${sim.day(g.t)}${g.rain ? ' <svg viewBox="0 0 24 18" aria-label="Raining"><path d="M6 10a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.500 3.500 0 0 1 1 7zM7 13l-1 4M12 13l-1 4M17 13l-1 4"/></svg>' : ''}</span>`;
    for (const b of $('#dock').querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', +b.dataset.speed === speed);
    $('#stock').innerHTML = GOODS.map(k => `<li class="${low(k) ? 'low' : ''}" aria-label="${LABEL[k]} ${Math.floor(g.stock[k])}">${thing(k)}<b>${Math.floor(g.stock[k])}</b></li>`).join('');
    const h = sim.hour(g.t), n = h < 4.5 || h >= 21.5 ? 1 : h < 6 ? (6 - h) / 1.5 : h >= 19.5 ? (h - 19.5) / 2 : 0; $('#night').style.opacity = n * .42;
  }

  /* What's drawn on the map */
  const line = pts => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(ll) } });
  let drawn = '';
  function draw(force) {
    if (!g) { for (const m of walkers.values()) m.remove(); walkers.clear(); M.runs([]); M.marks([], []); drawn = ''; return; }
    for (const r of g.runs) {
      let m = walkers.get(r.id);
      if (!m) { m = M.walker(() => runCard(r.id)); walkers.set(r.id, m); }
      const extra = running() && r.phase === 'walk' && !r.wait && !r.camp ? acc * sim.pace(g, sim.party(g, r), r.mode) : 0, at = along(r.path, Math.min(r.d + extra, r.path.len)); m.move(ll(at), sim.party(g, r), names(r.who));
    }
    for (const [id, m] of walkers) if (!g.runs.some(r => r.id === id)) { m.remove(); walkers.delete(id); }
    const key = g.runs.map(r => [r.id, r.leg, r.home, Math.round(r.path.len)]).join() + '|' + Object.values(g.places).map(p => (p.all ? 1 : 0) + (p.nest ? 2 : 0)).join('') + !!plan;
    if (key === drawn && !force) return; drawn = key;
    if (!plan) M.runs(g.runs.flatMap(r => [line(r.path.pts), ...(r.home ? [] : [...r.legs.slice(r.leg + 1), r.homes.at(-1)].map(l => line(l.pts)))]));
    const p = Object.entries(g.places).filter(([id]) => +id !== g.base.id); M.marks(p.filter(([, q]) => !q.all).map(([id]) => +id), p.filter(([, q]) => q.nest && q.all).map(([id]) => +id));
  }
  function wash(on) { armedCrowd.then(() => M.danger(on ? picture((x, y) => g ? sim.danger(g, x, y) : .06 + crowd(x, y) * .66) : null)); }

  /* Choosing a base */
  function begin(b) {
    g = sim.begin(site(b), (Math.random() * 4294967295) >>> 0); told = 0; speed = 0; const kept = save({ game: g, base: null, met: true }); navigator.storage?.persist?.().catch(() => {});
    M.base(g.base.id); close(); dock(); draw();
    note('Four of you', `<ul class="crew">${g.people.map(p => `<li>${face(p)}<b>${esc(p.name)}</b><span>${p.job}. ${SKILL[p.skill]}.</span><small>${traits(p)}</small></li>`).join('')}</ul>`, [['Shut the door', () => { speed = 1; go(); if (!kept) hint('Your phone won’t let this page save. This game will be gone when you close it.'); }]]);
  }
  const traits = p => p.traits.map(t => `${TRAIT[t][0]} (${TRAIT[t][1]})`).join(', ');

  /* A note that needs an answer */
  function note(title, body, buttons, sub = '', img = '', who = []) {
    $('#note').innerHTML = `<div class="note${img ? ' scene' : ''}">${img ? `<div class="shot" style="background-image:url(art/${img}.webp)">${who.length ? `<span class="faces">${who.map(face).join('')}</span>` : ''}</div>` : ''}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${body}<div class="acts">${buttons.map(([l, , more, plain, risk], i) => `<button class="${more || plain ? 'opt' : 'go'}" data-i="${i}"><b>${l}</b>${more ? `<small>${more}</small>` : ''}${risk !== undefined ? risky(risk) : ''}</button>`).join('')}</div></div>`;
    $('#note').hidden = false; $('#note').scrollTop = 0; $('#note').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; $('#note').hidden = true; $('#note').onclick = null; buttons[b.dataset.i][1](); };
    dock();
  }
  function trouble() {
    const a = g.ask, r = g.runs.find(q => q.id === a.run), o = sim.options(g), at = r ? sim.near(r) : [g.base.x, g.base.y]; open(null); M.pick(null); draw();
    fly(ll(at), Math.max(map.getZoom(), 16), { top: 60, bottom: Math.min(innerHeight * .55, 380), left: 0, right: 0 }); document.body.classList.add('asking');
    note(r ? esc(names(r.who)) : a.kind === 'swap' ? 'At the door' : 'Something’s outside', `<p>${esc(a.c.text)}</p>`, o.map((x, i) => [esc(x.label), () => answer(i), x.cost || '', true, x.risk]), sim.clock(g.t), scene(a, r), r ? sim.party(g, r) : []);
  }
  const scene = (a, r) => a.kind !== 'inside' ? a.kind : ['food', 'tools', 'medicine', 'gear', 'tech', 'shop', 'fuel'].includes(r.stops[r.leg].kind) ? 'aisle' : r.stops[r.leg].floors > 2 ? 'stairs' : 'ajar';
  function answer(i) {
    const who = g.ask.run, res = sim.choose(g, i), r = g.runs.find(q => q.id === who); keep(); draw(); dock(); document.body.classList.remove('asking'); told = g.log.length;
    if (res.over) return note('That’s everyone', `<p>${esc(res.text)}</p>`, [['Go on', ended]], '', 'lost');
    if (res.hit) return note(res.died ? 'One fewer' : r ? esc(names(r.who)) : 'Morning’s a way off', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', res.died ? 'lost' : 'hurt', res.died ? g.people.filter(p => p.dead && p.dead.t === Math.floor(g.t)) : r ? sim.party(g, r) : []);
    if (res.text) hint(res.text); go();
  }
  function morning() { M.base(g.base.id); goHome(true); }

  /* The end */
  function ended() {
    const n = sim.day(g.t), best = Math.max(state.best || 0, n), was = state.best || 0; save({ best }); open(null);
    note('Nobody left', `<p>${esc(g.base.title)} was yours for ${n} day${n > 1 ? 's' : ''}.</p><ul class="crew">${g.people.map(p => `<li>${face(p)}<b>${esc(p.name)}</b><span>Day ${sim.day(p.dead.t)}. ${esc(p.dead.how[0].toUpperCase() + p.dead.how.slice(1))}.</span></li>`).join('')}</ul>${was ? `<p>${n > was ? `Your longest yet. It was ${was}.` : `Your longest is ${best} days.`}</p>` : ''}`, [['Start again', reset]], '', 'end');
  }
  function reset() { g = null; speed = 0; plan = null; save({ game: null }); M.base(null); shown = ''; draw(); dock(); close(); }

  /* A building, once there's a game on */
  const minutes = (len, mode = 'quiet') => sim.mins(len / ({ quiet: 55, fast: 85 })[mode]);
  function card(b) {
    const p = g.places[b.id], d = sim.siteDanger(g, b), known = p && GOODS.filter(k => p.left[k] >= 1), guess = expect(b), sub = [b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', '), adding = plan && plan.stops.length && !plan.stops.some(s => s.id === b.id);
    const what = p ? (known.length ? `<ul class="goods">${known.map(k => good(k, p.left[k])).join('')}</ul>` : '<p class="verdict">Stripped bare.</p>') : `<ul class="goods">${Object.entries(guess).filter(([, n]) => n >= .7).sort((a, c) => c[1] - a[1]).map(([k, n]) => good(k, amount(n))).join('') || '<li><span>Not much, by the look of it</span></li>'}</ul>`;
    return `${banner(art(b), esc(b.title), esc(b.borough))}
      <div class="body"><p class="sub">${esc(sub)} <span class="ref">Page ${b.ref.page}, ${b.ref.square}</span></p>${b.also ? `<p class="also">Also in here: ${esc(b.also)}.</p>` : ''}${p?.nest && p.all ? '<p class="verdict">Something’s still in there.</p>' : p?.locked && p.all ? '<p class="verdict">Still locked.</p>' : ''}
      <dl class="marks"><div class="danger"><dt>Danger</dt><dd>${boxes(rate(d))}<span>${DANGER[rate(d) - 1]}</span></dd></div><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl>
      <h3>${p ? 'Left inside' : 'Probably inside'}</h3>${what}</div>
      <footer>${plan && plan.stops.some(s => s.id === b.id) ? '<button class="go" data-do="plan">Back to the run</button>' : `<button class="go" data-do="run"${p && !p.all ? ' disabled' : ''}>${adding ? 'Add this stop' : 'Send a run'}</button>`}</footer>`;
  }
  async function distance(b) { try { const r = await path(g.base, b, 'quiet'), el = $('#far'); if (el) el.textContent = r ? `${r.len < 950 ? Math.round(r.len / 10) * 10 + ' m' : (r.len / 1000).toFixed(1) + ' km'}, ${minutes(r.len)}` : 'No way there on foot'; } catch { const el = $('#far'); if (el) el.textContent = 'The streets didn’t load'; } }

  /* Planning a run */
  const known = new Map();
  async function path(a, b, mode) { await armedCrowd; const k = `${a.id}>${b.id}${mode}`; if (!known.has(k)) known.set(k, await route(a, b, mode, crowd)); return known.get(k); }
    async function addStop(b) {
    if (!plan) { const w = sim.home(g).filter(p => sim.fit(p) && !p.wound && p.hp >= 45).sort((a, c) => a.tired - c.tired); plan = { stops: [], who: w.slice(0, Math.min(2, Math.max(1, w.length - 1))).map(p => p.id), mode: 'quiet', want: 'need', armed: true }; }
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
    const chip = (on, attr, label, more = '', off) => `<button class="chip" aria-pressed="${!!on}" ${attr}${off ? ' disabled' : ''}><b>${label}</b>${more ? `<small>${more}</small>` : ''}</button>`, top = $('#plan .body')?.scrollTop || 0;
    $('#plan').innerHTML = `<header class="slim"><h2>${p.stops.length > 1 ? `${p.stops.length} stops` : esc(p.stops[0].title)}</h2><button class="x" data-do="cancel" aria-label="Cancel"></button></header>
      <div class="body">${p.stops.length > 1 ? `<ol class="stops">${p.stops.map((s, i) => `<li><span>${esc(s.title)}</span><button data-drop="${i}" class="x small" aria-label="Remove ${esc(s.title)}"></button></li>`).join('')}</ol>` : ''}
      <div class="chips two first">${sim.living(g).map(q => { const away = sim.out(g, q); return chip(p.who.includes(q.id), `data-who="${q.id}"`, `${face(q)}${esc(q.name)}`, away ? 'Out' : `${SKILL[q.skill]}. ${condition(q)}`, away || !sim.fit(q)); }).join('')}</div>
      <div class="chips two">${chip(p.mode === 'quiet', 'data-mode="quiet"', 'Quiet', 'Slow, back streets')}${chip(p.mode === 'fast', 'data-mode="fast"', 'Fast', 'Loud, carry more')}</div>
      <div class="wants">${chip(p.want === 'need', 'data-want="need"', 'Anything')}${GOODS.map(k => `<button class="chip" aria-pressed="${p.want === k}" data-want="${k}" aria-label="${LABEL[k]}">${thing(k)}</button>`).join('')}</div>
      ${g.stock.ammo >= 2 ? `<div class="chips two">${chip(p.armed, 'data-armed="1"', `Take ${Math.min(6, Math.floor(g.stock.ammo))} ammunition`)}${chip(!p.armed, 'data-armed=""', 'Go unarmed')}</div>` : ''}</div>
      <footer><dl class="sum"><div><dt>Back about</dt><dd class="${late ? 'bad' : ''}">${f ? sim.clock(Math.round(f.back / 10) * 10) + (sim.day(f.back) > sim.day(g.t) ? ' tomorrow' : '') : '–'}</dd></div><div><dt>Danger</dt><dd>${f ? boxes(risk, 5, DANGER[risk - 1]) : '–'}</dd></div><div><dt>Can carry</dt><dd>${f ? f.cap : '–'}</dd></div></dl>
      ${f && Object.keys(f.kit).length ? `<p class="kit">Taking: ${kitList(f.kit)}</p>` : ''}${p.none ? '<p class="kit">There’s no way there on foot.</p>' : p.failed ? '<p class="kit">The streets didn’t load. Check your signal.</p>' : ''}
      <div class="pair"><button class="go plain" data-do="more"${p.stops.length >= 4 ? ' disabled' : ''}>Add a stop</button><button class="go" data-do="send"${f ? '' : ' disabled'}>Send them</button></div></footer>`;
    open('#plan'); $('#plan .body').scrollTop = top; M.pick(null);
    if (ok) { const l = [...p.legs, p.homes.at(-1)]; M.runs(l.map(x => line(x.pts))); if (fresh) frame(l.flatMap(x => x.pts)); }
  }
  function frame(pts) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), wide = innerWidth >= 760 || innerWidth > innerHeight, h = $('#plan').offsetHeight, now = map.getPadding(), pad = wide ? { left: 390, right: 30, top: 70, bottom: 30 } : { left: 34, right: 34, top: 76, bottom: Math.min(h + 20, innerHeight - 190) };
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
      <footer>${r.home ? '' : `<button class="go plain" data-recall="${r.id}">Call them home</button>`}</footer>`; M.pick(null); open('#card'); fly(ll(sim.near(r)), Math.max(map.getZoom(), 15.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
  }
  $('#card').addEventListener('click', e => { const id = e.target.dataset.recall; if (id) { const r = g.runs.find(q => q.id === +id); if (r) sim.back(g, r); keep(); close(); draw(true); go(); } });

  /* Home */
  const condition = p => p.wound ? 'Bleeding' : p.dry > .5 ? 'Parched' : p.hungry > .5 ? 'Starving' : p.hp < 35 ? 'In a bad way' : p.hp < 65 ? 'Hurt' : p.tired >= 90 ? 'Dead on their feet' : p.tired > 70 ? 'Worn out' : p.tired > 45 ? 'Tired' : 'Fine';
  const person = p => `<li>${face(p)}<b>${esc(p.name)}</b><span class="${p.hp < 40 || p.wound ? 'bad' : ''}">${condition(p)}</span><i class="hp" role="img" aria-label="Health ${Math.round(p.hp)} of 100"><i style="width:${Math.round(p.hp)}%"${p.hp < 40 ? ' class="bad"' : ''}></i></i></li>`;
  const span = n => n < .35 ? 'Hours' : n < .8 ? 'Half a day' : n < 1.5 ? 'One day' : `${Math.round(n)} days`;
  function goHome(wake) { if (!g) return; speed = wake ? 0 : speed; showHome(); fly(ll([g.base.x, g.base.y]), Math.max(map.getZoom(), 16), innerWidth >= 760 || innerWidth > innerHeight ? { left: 360, top: 0, right: 0, bottom: 0 } : { left: 0, right: 0, top: 60, bottom: $('#home').offsetHeight }); }
  function showHome() {
    const top = $('#home .body')?.scrollTop || 0, dead = g.people.filter(p => p.dead), days = g.log.slice(-60).reverse(), k = Object.fromEntries(Object.entries(g.kit).filter(([i, n]) => n > 0 && i !== 'dog'));
    $('#home').innerHTML = `${banner(art(g.base), esc(g.base.title), `Day ${sim.day(g.t)}, ${sim.clock(g.t)}${g.rain ? ', raining' : ''}`)}<div class="body">
      <ul class="folk big">${sim.living(g).map(p => { const r = g.runs.find(q => q.who.includes(p.id)); return `${person(p).replace('</li>', '')}<small>${p.job}. ${traits(p)}</small>${r ? '<p>Out on a run</p>' : `<div class="chips">${Object.entries(sim.TASK).map(([t, l]) => `<button class="chip" aria-pressed="${p.task === t}" data-task="${t}" data-p="${p.id}"${t === 'boil' && g.stock.fuel < 1 && !(p.pot > 0) || t === 'board' && (g.stock.materials < 1 || g.boards >= sim.MAXBOARDS) ? ' disabled' : ''}><b>${l}</b></button>`).join('')}</div>`}</li>`; }).join('')}${dead.map(p => `<li class="gone">${face(p)}<b>${esc(p.name)}</b><small>Day ${sim.day(p.dead.t)}, ${esc(p.dead.how)}</small></li>`).join('')}</ul>
      <dl class="marks"><div><dt>Food</dt><dd class="one ${sim.days(g, 'food') < 1 ? 'bad' : ''}">${span(sim.days(g, 'food'))}</dd></div><div><dt>Water</dt><dd class="one ${sim.days(g, 'water') < 1 ? 'bad' : ''}">${span(sim.days(g, 'water'))}</dd></div><div><dt>Boards</dt><dd>${boxes(Math.round(g.boards / 4))}<span>${['Just the door', 'A few planks', 'Windows covered', 'Solid', 'Very solid', 'Nothing’s getting in quietly'][Math.round(g.boards / 4)]}</span></dd></div>
      ${Object.keys(k).length || g.kit.dog ? `<div><dt>Kit</dt><dd class="one">${[kitList(k), g.kit.dog ? 'a dog' : ''].filter(Boolean).join(', ')}</dd></div>` : ''}</dl>
      <h3>Diary</h3><ul class="diary">${days.map(e => e.kind === 'day' ? `<li class="day">${esc(e.text)}</li>` : `<li class="${e.kind || ''}"><time>${sim.clock(e.t)}</time><span>${e.at ? `${esc(e.at)}: ` : ''}${esc(e.text)}</span></li>`).join('')}</ul>
      <div class="saves"><button class="go plain" data-save="out">Save a copy</button><button class="go plain" data-save="in">Load a copy</button><button class="go plain" data-save="new">Start again</button></div></div>`;
    open('#home'); $('#home .body').scrollTop = top;
  }
  $('#home').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.task) { sim.member(g, +b.dataset.p).task = b.dataset.task; keep(); showHome(); }
    if (b.dataset.save === 'out') { keep(); exportSave(`dead-reckoning-day-${sim.day(g.t)}.json`).then(t => t && hint(t)); } if (b.dataset.save === 'in') load();
    if (b.dataset.save === 'new') note('Leave them to it?', `<p>${esc(names(sim.living(g).map(p => p.id)))} won’t be here when you come back.</p>`, [['Start again', reset], ['Stay', () => showHome(), '', true]]);
  });
  const load = () => importSave().then(ok => { if (ok) { g = null; location.reload(); } else if (ok === false) note('That isn’t a saved game', '', [['Close', () => {}]]); });

  document.addEventListener('visibilitychange', () => { if (document.hidden && g) { speed = 0; keep(); dock(); } });
  addEventListener('pagehide', () => g && keep());
  if (g) { told = g.log.length; dock(); map.once('load', () => { M.base(g.base.id); draw(true); if (sim.over(g)) ended(); else if (g.ask) trouble(); }); }
  return { get on() { return !!g; }, get g() { return g; }, isBase: id => g?.base.id === id, begin, card, distance, addStop, goHome, wash, load, resume: go, draw, get plan() { return plan; }, showPlan: () => { $('#picking').hidden = true; showPlan(true); }, setSpeed: s => { speed = s; go(); } };
}
