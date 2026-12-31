// The game on screen: the clock, the dock, planning runs, trouble, and home.
import { painted, patch, pic } from '../patch.js';
import * as sim from './sim.js';
import { pictured } from './trouble.js';
import { He, SKILL, TRAIT, has, he, him, his } from './people.js';
import * as N from './nerve.js';
import * as Mo from './morale.js';
import { DANGER, GOODS, KIT, LABEL, amount, expect, rate } from './stock.js';
import * as H from './hold.js';
import { arrives, avoid, blocks, bound, called, fill, group, known as spotted, many, outside, pass, rough, seen, sight, soon, spot, upto, tally } from './dead.js';
import * as S from './strays.js';
import { along, load as streets, net, route, snap, stretch } from '../streets.js';
import { MATERIALS, across, ring, within } from '../ground.js';
import { around } from '../tiles.js';
import * as Pl from '../place.js';
import { sound } from '../sound.js';
import { crowd, picture, ready } from '../crowd.js';
import { thing } from '../kinds.js';
import { age, cast, corpse, crowdOf, face, how, picture as art, portrait } from './face.js';
import { site } from '../building.js';
import { toLL, toM } from '../geo.js';
import { exportSave, importSave } from '../save.js';
import { makeInside } from './inside.js';
import { makeStage } from './stage.js';
import * as errand from './errand.js';
import { matter, seek, later, agreed } from './matter.js';
import { asks, board, choices, places, sheet, short, sort, sorted, span, spots, stores, safe } from './house.js';
import * as J from './jobs.js';
import { line as say, mind, saying } from './voices.js';
import * as L from './lives.js';
import * as D from './drama.js';
import * as Town from './town.js';
import * as Hu from './hunt.js';
import * as O from './others.js';
import * as Wa from './ways.js';
import { FOUND } from './uses.js';
import { green, greens } from '../greens.js';
import { TALES } from './tales.js';

const NORMAL = 3, STROLL = .5, BRISK = 2, FAST = 4, ASLEEP = 14, HURRY = 16;                              // game minutes a second, and how much quicker the fast button is
sim.setup(crowd); const armedCrowd = ready().catch(() => {});

export function makeGame({ M, $, esc, open, close, fly, hint, state, save, visit }) {
  const { map } = M; let g = state.game || null, speed = 0, tempo = 0, acc = 0, last = 0, looping = false, shown = '', saved = 0, plan = null, mobs = new Map(), told = 0, ground = false, rm = null, party = false, moan = 0, knock = 0, now_ = null, chat = null, tab = 'jobs', looking = 0;
  const boxes = (n, of = 5, label = '') => `<span class="boxes" role="img" aria-label="${label || `${n} out of ${of}`}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(of - n)}</span>`;
  if (g && L.alone(g).length) save({ game: g });
  const good = (k, n) => `<li>${thing(k)}<b>${n}</b><span>${LABEL[k]}</span></li>`, ll = p => toLL(p[0], p[1]);
  const names = ids => sim.sentence(ids.map(id => sim.member(g, id).name)), busy = but => party || ['#card', '#credits', '#home', '#plan', '#ring', '#find', '#note', '#picking', '#inside'].some(s => s !== but && !$(s).hidden), athome = () => !$('#home').hidden;
  // What's true of whoever's talking, in the same words as place.js, for choosing what they say (voices.js). `others` is somebody at home to say it to
  const true_of = (w, ...more) => [sim.dark(g.t) ? 'dark' : 'day', g.rain && 'rain', w.length > 1 ? 'two' : 'alone', sim.home(g).some(p => !p.shut && !w.some(q => q.id === p.id)) && 'others', ...more].filter(Boolean);
  // They, or he or she if there's only one of them: 'They’ve' or 'She’s'
  const They = w => w.length === 1 ? He(w[0]) : 'They', they = w => They(w).toLowerCase(), Theyve = w => w.length === 1 ? `${He(w[0])}’s` : 'They’ve';
  // Why nobody at home can be sent anywhere, or nothing if somebody can
  const unfit = () => { const l = sim.home(g), p = l[0]; return l.some(p => sim.fit(p)) ? '' : !l.length ? 'There’s nobody at home' : l.length < 2 ? `There’s only ${p.name} at home, and ${he(p)} ${p.shut ? 'can’t be let out' : p.strike ? 'won’t go out' : 'isn’t well enough'}` : l.every(p => p.shut || p.strike) ? 'Nobody at home will go outside' : 'Nobody at home is well enough to go'; };
  const chance = p => p < .02 ? 'Tiny' : p < .4 ? `1 in ${Math.round(1 / p)}` : p < .6 ? 'Evens' : 'Likely';
  const risky = (p, miss) => `<i class="risk${p >= 1 / 4.5 && !miss ? ' high' : ''}" role="img" aria-label="Chance ${miss || 'someone’s hurt'}: ${chance(p)}"><b>${chance(p)}</b>${miss || 'hurt'}</i>`, banner = (img, plate, small = '', x = 'data-close aria-label="Close"') => `<header class="pic">${pic(img)}<div class="plate"><h2>${plate}</h2>${small ? `<small>${small}</small>` : ''}</div><button class="x" ${x}></button></header>`;
  const chip = (on, attr, label, more = '', off) => `<button class="chip" aria-pressed="${!!on}" ${attr}${off ? ' disabled' : ''}><b>${label}</b>${more ? `<small>${more}</small>` : ''}</button>`, big = t => t[0].toUpperCase() + t.slice(1);
  const keep = () => { if (g) J.share(g); saved = g ? g.t : 0; return save({ game: g }); };

  const stage = makeStage(M), inside = makeInside({ $, esc, errand, keep: () => keep(), done: res => left(res) });

  /* The clock */
  const running = () => g && speed && !g.ask && (!g.event || g.deed) && !busy('#home') && !sim.over(g);          // the clock keeps going on every page. If it stops while Play's lit, it looks frozen
  // If one step goes wrong the clock carries on to the next. Nothing's allowed to leave it stopped with the play button lit
  let lap = 0, turn = 0; const slips = new Set(), slip_ = (e, where) => { const k = where + e.message; if (!slips.has(k)) { slips.add(k); console.error(`Went wrong in ${where}:`, e); } };
  function loop(now, id) { if (id !== turn) return; lap = performance.now(); try { step(now); } catch (e) { slip_(e, 'the clock'); if (g.ask) g.ask = null; g.event = null; looping = false; } if (looping) requestAnimationFrame(t => loop(t, id)); }
  setInterval(() => { if (g && looping && !document.hidden && performance.now() - lap > 1500) { looping = false; go(); } }, 1000);
  const afoot = () => g.runs.some(r => r.phase === 'walk' && !r.camp && !r.wait);
  function step(now) {
    if (!running()) { looping = false; return go(); }
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    const idle = () => !g.deed && g.hands && g.runs.some(r => r.wait > 1 && !r.camp), rush = idle(), walks = afoot(), want = g.deed ? 1 / READ(g.deed.lines[on_(g.deed)]) : rush ? HURRY : speed === 1 ? walks ? STROLL : 1 : walks ? BRISK : sim.dark(g.t) && !g.runs.length ? ASLEEP : FAST; tempo = walks && want < HURRY ? tempo + (Math.min(want, 9) - Math.min(tempo, 9)) * (1 - Math.exp(-dt * 7)) : want; acc += dt * NORMAL * tempo;
    while (acc >= 1) { if (rush && !idle()) { acc %= 1; break; } acc--; const d = sim.day(g.t), h = Math.floor(sim.hour(g.t)); let on = true; try { on = sim.tick(g); } catch (e) { slip_(e, 'a minute'); } if (!on) { acc %= 1; break; } if (h === 5 && Math.floor(sim.hour(g.t)) === 6) { acc %= 1; speed = 0; looping = false; keep(); dock(); draw(); return morning(d); } if (g.ask || g.event || sim.over(g)) { acc %= 1; break; } }
    for (const r of g.runs) if (r.home && r.phase === 'walk') r.due = g.t + (r.path.len - r.d) / sim.pace(g, sim.party(g, r), r.mode) + r.wait; listen(now); notices(); draw(); dock(); road(now); if (athome() && now > fresh) { fresh = now + 300; drawHome(); } if (g.t - saved >= 30) keep();
    const n = now_what(); if (n) { keep(); looping = false; return n(); }
  }
  // What's waiting to be shown. How something went comes before whatever's next
  const now_what = () => g.event?.kind === 'done' ? happened : g.ask ? trouble : g.deed && (g.deed.home || !g.deed.seen) ? doing : g.event && !g.deed ? happened : sim.over(g) ? ended : null;
  function go() { if (rm && $('#ring').hidden) { rm = null; draw(true); } setTimeout(voice, 0); if (turned !== null && !busy()) unturn(); if (g && goback && !busy() && !g.ask && !g.event && !g.deed) { goback = false; showHome(); } if (g && !looping && !busy('#home')) { const n = now_what(); if (n) return n(); } if (looping && performance.now() - lap > 600) looping = false; if (!looping && running()) { looping = true; last = lap = performance.now(); const id = ++turn; requestAnimationFrame(t => loop(t, id)); } else dock(); }
  /* The strip above the clock: whoever's got something to say, and one thing to do about it */
  let times = {};
  function voice() {
    const el = $('#voice'), quiet = !g || busy() || g.ask || sim.over(g); document.body.classList.toggle('acting', !!g?.deed); if (quiet) { el.hidden = true; M.target(null); now_ = null; heard_ = ''; return; } if (g.deed) return hear(el);
    const r = g.runs.find(q => q.phase !== 'inside'), m = r ? null : matter(g, H.world.near, ground); if (r && !chat) { el.hidden = true; M.target(null); now_ = null; return; }
    const at = m && (m.b ? [m.b.x, m.b.y] : m.at), key = r ? 'r' + chat.text : m ? m.key + m.text + m.p.id : ''; if (now_ && now_.id === key) { if (m && !m.now && g.t - now_.t > 150) { later(g, m); now_ = null; voice(); } return; }
    if (m && !m.now && (times[m.key] = (times[m.key] || 0) + 1) > 2) { times[m.key] = 0; later(g, m); now_ = null; return voice(); }              // said twice and not taken up: they let it go
    now_ = m || r ? { id: key, m, t: g.t } : null; if (m?.kind === 'errand') errand.said(g); el.hidden = !now_; if (!now_) return M.target(null);
    const p = r ? sim.member(g, chat.who) : m.p; el.innerHTML = `${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(r ? chat.text : m.text)}</p>${m ? `<div class="acts"><button class="go" data-v="yes">${esc(m.act)}</button><button class="link" data-v="no">Not now</button></div>` : ''}</div>`;
    M.target(at ? ll(at) : null, m && at ? m.b ? thing(m.k || { first: 'water', water: 'water', food: 'food', medicine: 'medicine' }[m.key] || 'materials') : face(p) : '', () => m && did(m));
    const see = at || m?.see; if (see) { const c = map.project(ll(see)), room = innerHeight - 300; if (c.x < 30 || c.x > innerWidth - 30 || c.y < 130 || c.y > room) frame([see, [g.base.x, g.base.y]], '#voice'); }
  }
  // While they're doing it: what you can see and hear, a line at a time. Tap for the next one sooner
  // One line at a time, level with the face, and up for as long as it takes to read. George, about the one before: "This kind of narrative box looks a bit awkward"
  let heard_ = '', lag = 0; const on_ = d => Math.min(d.lines.length - 1, Math.max(0, Math.floor((g.t + acc - lag - d.t) / 3))), READ = t => Math.max(2.1, Math.min(4.4, 1.1 + (t || '').length * .038));
  function hear(el) {
    const d = g.deed, n = 1 + on_(d), key = d.t + d.label + n; if (key === heard_) return; const fresh_ = !heard_.startsWith(d.t + d.label); heard_ = key; now_ = null; M.target(null);
    const w = [d.a, d.b].map(id => id && sim.member(g, id)).filter(Boolean); el.hidden = false; patch(el, `<div class="deed${w.length > 1 ? ' two' : ''}" data-key="deed"><span class="faces" data-key="faces${w.map(p => p.id)}">${w.map(p => face(p)).join('')}</span><p data-key="l${n}">${esc(d.lines[n - 1])}</p></div>`);
    if (!fresh_ || n === 1) sound.play(d.wid ? n % 2 ? 'thud' : 'groan' : d.gid ? 'groan' : 'step', { near: d.wid ? .7 : .35 });
  }
  function doing() {
    const d = g.deed; if (!d) return go(); document.body.classList.remove('asking'); if (d.home) { goback ||= athome(); return scene_(d.lines.map(t => [null, shot(d.ask.c.art), t]), () => { D.settle(g); keep(); go(); }); }
    d.seen = 1; const r = g.runs.find(q => q.id === d.run), w = d.wid && H.wall(g, d.wid), q = d.gid && group(g, d.gid), at = r ? sim.near(r) : w ? w.at : [g.base.x, g.base.y]; goback ||= athome(); open(null); hint(); follow = false; speed ||= 1; lag = acc; draw(true); dock();
    if (r && q && Math.hypot(at[0] - q.x, at[1] - q.y) > 30) { hear($('#voice')); frame([at, [q.x, q.y]], '#voice', 18.6); return go(); }      // both of them in the picture
    fly(ll(r && q ? [(at[0] * 2 + q.x) / 3, (at[1] * 2 + q.y) / 3] : at), Math.max(d.wid ? 18.7 : 18.2, Math.min(18.9, map.getZoom())), { top: 70, bottom: 260, left: 0, right: 0 }, w ? down(w) : undefined); go();
  }
  // Look along the street at a barricade, whichever way's the shorter turn, or the houses hide it. It turns back when it's over
  let turned = null;
  function down(w) { const now = map.getBearing(), [x0, y0] = ll(w.a), [x1, y1] = ll(w.b), across = Math.atan2((x1 - x0) * Math.cos(y0 * Math.PI / 180), y1 - y0) * 180 / Math.PI, off = ((across + 90 - now) % 180 + 270) % 180 - 90; turned ??= now; return now + off; }
  function unturn() { if (turned === null || g?.deed || g?.ask || g?.event) return; map.easeTo({ bearing: turned, duration: 700 }); turned = null; }
  // Get on with the ones in the road, inside the barricades or just outside the door
  function roads() { if (!g.zone) g.tidying = true; J.first(g, 'road'); sound.play('grab', { near: .5 }); keep(); close(); draw(true); hint(told_('road')); if (!speed) speed = 1; go(); }
  function did(m) { agreed(g, m); times[m.key] = 0;
    if (m.kind === 'go') return addStop(m.b); if (m.kind === 'see') return visit(m.b.id); if (m.kind === 'build') return openRing(); if (m.kind === 'make') { goHome(); return makeOf(g.base.id); }
    if (m.kind === 'hunt') return addStop(wild(m.q), false, 'look'); if (m.kind === 'place') return putIn(m.k); if (m.kind === 'fetch') return fetch_(m.k); if (m.kind === 'road') return roads(); if (m.kind === 'loose') return mend('loose'); if (m.kind === 'outside') return eye(group(g, m.id)); if (m.kind === 'bar') return bar(m.id);
    if (m.kind === 'sit') return sitWith(m.id, m.p); if (m.kind === 'sleeve') { L.reveal(g, m.id); keep(); now_ = null; return go(); }
    if (m.kind === 'morale') { keep(); now_ = null; return goHome('people'); }
    if (m.kind === 'light') { lightUp(true); now_ = null; return voice(); }
    if (m.kind === 'errand') { g.errand.state = 'go'; keep(); const b = H.world.near.find(b => b.id === g.errand.id); return b && addStop(b); }
  }
  $('#voice').addEventListener('click', e => { if (g?.deed) { acc += 3.001 - (g.t + acc - lag - g.deed.t) % 3; return go(); } const v = e.target.closest('[data-v]')?.dataset.v, m = now_?.m; if (!v || !m) return; if (v === 'yes') return did(m); later(g, m); times[m.key] = 0; now_ = null; keep(); voice(); });
  // A crowd you could do something about, or just want to know about
  function eye(q) {
    if (!q || g.ask || g.event || plan || rm) return; const st = net.edges[snap(q.x, q.y)?.id]?.name;
    if (Math.hypot(q.x - g.base.x, q.y - g.base.y) < 260 && sim.home(g).length && (q.told || seen(g, q)) && q.mode !== 'chase') { goback ||= athome(); sim.demand(g, 'outside', null, { gid: q.id, st }); close(); return go(); }
    goback ||= athome(); hordecard(q);
  }
  // What's known about one of them, and a street, and somebody to go and look at either
  function hordecard(q) {
    const now = q.told || seen(g, q); if (!now && !q.saw) return; const [x, y] = now ? [q.x, q.y] : q.saw || [q.x, q.y], n = now ? q.n : q.saw?.[3] || q.n, st = net.edges[snap(x, y)?.id]?.name || 'a back street', d = Math.hypot(x - g.base.x, y - g.base.y), near = now ? pass(g, q) : null;
    murk = { ...spot_(x, y, st), look: true }; patch($('#card'), `${banner(n < S.HORDE ? 'few' : 'crowd', esc(q.name && n >= S.HORDE ? `The ${q.name} horde` : big(many(n))), esc(big(many(n))))}<div class="body"><p class="verdict">${now ? esc(upto(q, g)) + (near !== null ? ` They’ll be here ${soon(near)}.` : '') : `That’s where they were ${ago(q.saw[2])}. ${q.saw[4] > 0 ? 'They were coming this way.' : q.saw[4] < 0 ? 'They were moving away from us.' : 'They could have moved since.'}`}</p><dl class="marks"><div><dt>Street</dt><dd class="one">${esc(big(st))}</dd></div><div><dt>From home</dt><dd class="one">${d <= 60 ? now ? 'Right outside' : 'Just outside' : `${Math.round(d / 10) * 10} m`}</dd></div></dl></div>${now || plan || !sim.home(g).length ? '' : '<footer><button class="go" data-look>Send somebody to look</button></footer>'}`); M.pick(null); open('#card'); fly(ll([x, y]), Math.max(map.getZoom(), 15.8), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
  }
  const spot_ = (x, y, title) => ({ id: Math.round(x) * 65536 + Math.round(y), x, y, kind: 'home', title, what: '', street: '', area: 60, floors: 1, cover: 3 });
  // A park: what lives in it, and whether there's any left
  const parkname = q => Hu.called(q), GREEN = { wood: 'woods', graves: 'graves' }, wild = q => ({ id: q.id, x: q.x, y: q.y, kind: 'park', title: parkname(q), what: '', street: '', area: 60, floors: 1, cover: 1, look: true, hunt: { id: q.id, ha: q.ha, what: q.what, name: parkname(q), spots: q.spots, ...(q.water && { water: q.water }) } });
  function park(q) {
    if (!q || !g || rm || g.ask || g.event || g.deed || sim.over(g) || (plan && busy())) return false; const [n, left_] = Hu.plenty(g, q), on = g.runs.find(r => !r.home && r.stops.some(s => s.hunt?.id === q.id)), h = sim.hour(g.t);
    const no = on ? `${names(on.who)} ${on.who.length > 1 ? 'are' : 'is'} ${on.phase === 'hunt' ? 'in there now' : 'on the way there'}` : h < 5.5 ? 'It isn’t light yet' : sim.dark(g.t) || h >= 17.5 ? 'It’s too late to start now. Go first thing in the morning' : unfit(); murk = wild(q);
    patch($('#card'), `${banner(GREEN[q.what] || 'park', esc(big(parkname(q))), Hu.pitches(q))}<div class="body"><dl class="marks"><div><dt>Lives here</dt><dd class="one">${Hu.beasts(q)}</dd></div><div><dt>To hunt</dt><dd>${boxes(n, 3, left_)}<span>${left_}</span></dd></div><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl><p class="walk" id="walk" hidden></p>${n < 1 ? '<p class="also">It takes about a week to fill up again.</p>' : ''}</div>${plan ? '' : `<footer><button class="go" data-hunt${no ? ' disabled' : ''}>Go hunting${no ? `<small>${esc(no)}</small>` : ''}</button></footer>`}`);
    M.pick(null); M.pin(ll([q.x, q.y])); open('#card'); fly(ll([q.x, q.y]), Math.min(Math.max(map.getZoom(), 15.2), 16.6), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight }); distance(murk); return true;
  }
  const inpark = ([x, y]) => { const id = green(x, y); return id && (H.world.greens || []).find(q => q.id === id); };
  // Something too big to have carried at the time
  function fetch_(k) {
    const f = Town.find(g, k, 'there', 'street'); if (!f || unfit()) return hint(f ? `${unfit()}.` : 'It isn’t there any more.'); plan = null;
    addStop({ ...spot_(f.x, f.y, f.title), ...(f.state === 'there' && { id: f.id }), fetch: k }, false, 'look');
  }
  // How many of them are known to be standing about near a spot, the ones and twos and the small groups both, and when they were last seen there
  const lot_ = (x, y, r) => { const a = S.known(g).filter(q => Math.hypot(q.s[0] - x, q.s[1] - y) < r), b = spotted(g).filter(o => o.n < S.HORDE && !H.behind(g, o.x, o.y) && Math.hypot(o.x - x, o.y - y) < r); return { n: a.length + b.reduce((n, o) => n + o.n, 0), t: Math.max(...a.map(q => q.s[2]), ...b.map(o => o.at ?? g.t)) }; };
  const road_ = () => { const h = sim.hour(g.t); return h < 7 || h >= 18.5 ? 'dusk' : 'street'; };      // an empty road, by the time of day
  // A street: who's standing about in it, and how long ago anybody looked
  function street_([x, y]) {
    if (!g || rm || g.ask || g.event || g.deed || !ground || sim.over(g) || (plan && busy())) return false; const s = snap(x, y); const lawn = inpark([x, y]); const by = s ? Math.hypot(s.x - x, s.y - y) : 99, out = s && Math.hypot(s.x - g.base.x, s.y - g.base.y) > 880; if (lawn && (by > 9 || out || !net.edges[s.id].cls)) return park(lawn); if (by > 13 || out) return green(x, y) < 0 ? (close(), hint('There isn’t enough grass here for anything to live on.'), true) : false;
    const st = net.edges[s.id].name || 'Back street', ours = H.behind(g, s.x, s.y), lot = ours ? { n: H.inner(g).length + (g.dead || []).filter(q => H.behind(g, q.x, q.y)).reduce((n, q) => n + q.n, 0), t: g.t } : lot_(s.x, s.y, 95), n = lot.n, m = n ? g.t - lot.t : S.looked(g, s.x, s.y), q = ours ? null : spotted(g).filter(o => o.n >= S.HORDE && Math.hypot(o.x - s.x, o.y - s.y) < 120)[0], able = !unfit();
    murk = spot_(s.x, s.y, net.edges[s.id].name || 'the back street'); const said = q ? `The ${esc(q.q.name)} horde ${q.at ? `was here ${ago(q.at)}` : 'is here'}. ${big(many(q.n))} of them.` : ours ? n ? 'It’s behind the barricades, but some of them got shut in as well.' : 'It’s behind the barricades, and it’s clear.' : n ? m < 20 ? `There${n === 1 ? '’s' : ' are'} ${many(n)} of them along here now.` : `There ${n === 1 ? 'was' : 'were'} ${many(n)} of them along here ${ago(g.t - m)}.` : m === Infinity ? 'Nobody’s been down here yet.' : m < 20 ? 'There aren’t any along here now.' : m > 1440 ? `Nobody’s been down here for ${m < 2880 ? 'a day or so' : 'days'}.` : `It was clear ${ago(g.t - m)}.`;
    patch($('#card'), `${banner(q ? 'crowd' : n ? 'few' : ours ? 'closed' : road_(), esc(st), ours ? 'Behind the barricades' : '')}<div class="body"><p class="verdict">${said}</p>${ours ? '' : '<dl class="marks"><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl><p class="walk" id="walk" hidden></p>'}</div>${ours ? n ? '<footer><button class="go" data-sweep>Clear the road</button></footer>' : '' : plan || !able ? '' : `<footer>${n && !q ? `<div class="${m < 20 ? '' : 'pair'}">${m < 20 ? '' : '<button class="go plain" data-look>Go and look</button>'}<button class="go" data-mop>Clear them out</button></div>` : m < 20 && !q ? '' : '<button class="go" data-look>Send somebody to look</button>'}</footer>`}`);
    M.pick(null); M.pin(ll([s.x, s.y])); open('#card'); fly(ll([s.x, s.y]), Math.max(map.getZoom(), 16.2), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight }); if (!ours) distance(murk); return true;
  }
  // Out on the road: go with them, and hear what they're muttering
  let spoke = 0; const out_f = (r, ...more) => [...sim.here(g, r), ...true_of(sim.party(g, r), ...more)];
  function road(now) {
    const r = g.runs.find(q => q.phase === 'walk' && !q.camp); if (!r) { if (chat) { chat = null; now_ = null; } return voice(); }
    if (r.id !== spoke) { spoke = r.id; chat = null; } const any = () => { const w = sim.party(g, r); return w[Math.floor(Math.random() * w.length)].id; };
    if (r.fell && r.fell.t !== r.told_) { r.told_ = r.fell.t; chat = { who: any(), text: say(r.fell.n > 1 ? 'felltwo' : 'fell', { st: r.fell.st, f: out_f(r) }) }; now_ = null; sound.play('thud', { near: .45 }); return voice(); } if (r.fled > (r.fledsaid || 0) && r.phase === 'walk') { r.fledsaid = r.fled; if (g.t - r.fled < 30) { chat = { who: any(), text: say('out', { f: out_f(r) }) }; now_ = null; return voice(); } } if (r.round && r.heard !== r.round.t) { r.heard = r.round.t; const w = sim.party(g, r); chat = { who: w[Math.floor(Math.random() * w.length)].id, text: say('round', { st: r.round.st, n: r.round.n, f: out_f(r, r.round.n < 2 && 'one') }) }; now_ = null; sound.play('groan', { near: .3 }); return voice(); } const got = GOODS.reduce((n, k) => n + (r.bag[k] || 0), 0), full = r.home && got > r.cap * .6, half = r.d > r.path.len * (r.lure ? r.home ? .3 : .04 : full && r.id % 2 ? .72 : .25), leg = r.home ? 2 : 1; if (half && r.told !== leg && !(r.lure && r.home && !(r.led && group(g, r.lead)?.mode === 'noise'))) { r.told = leg; const w = sim.party(g, r), p = w[Math.floor(Math.random() * w.length)], st = sim.roadAt(r), [x, y] = sim.near(r), b = r.took && g.held.find(b => H.spoken(b) === r.took || b.title === r.took), search = !(r.haul || r.claim || r.easy || r.hunted || r.looked || r.cleared || r.talked || r.snares || r.short);
      chat = { who: p.id, text: say(r.lure ? leg === 1 ? 'decoy' : 'decoyed' : full && !r.haul ? 'heavy' : r.home && b ? 'took' : r.home && search && got < 3 ? 'light' : 'walk', { st, f: out_f(r, !/^the /.test(st) && 'named', !lot_(x, y, 160).n && !spotted(g).some(o => Math.hypot(o.x - x, o.y - y) < 260) && 'clear', r.d > r.path.len * .65 && 'nearly', b && !b.shut && b.seal === undefined && !H.enclosed(g, b.id) && 'bare') }) }; now_ = null; }
    voice();
  }
  // Keep them in view: the map slides along under them as they near the edge, on the same frame they move on. Never while a finger's down
  function pan(dt) {
    const r = follow && !busy('#card') && !map.isMoving() && !M.city.touched && g.runs.find(q => q.phase === 'walk' && !q.camp && !q.wait); if (!r) return; const w = stage.people.filter(f => r.who.includes(f.id)), xy = w.length ? [w.reduce((s, f) => s + f.x, 0) / w.length, w.reduce((s, f) => s + f.y, 0) / w.length] : sim.near(r), at = map.project(ll(xy)), over = (v, lo, hi) => v < lo ? v - lo : v > hi ? v - hi : 0;
    const dx = over(at.x, 120, innerWidth - 120), dy = over(at.y, 190, innerHeight - 330), k = 1 - Math.exp(-Math.min(.1, dt) * 7); if (Math.abs(dx) + Math.abs(dy) < .5) return; const c = map.project(map.getCenter()); map.jumpTo({ center: map.unproject([c.x + dx * k, c.y + dy * k]) });
  }
  let follow = true; map.on('dragstart', () => { follow = false; }); map.on('zoomstart', e => { if (e.originalEvent) follow = false; });

  function notices() {
    if (g.toast) { hint(g.toast); g.toast = null; }
    for (const e of (g.sighted || []).splice(0)) { const q = group(g, e.id); if (!q || g.ask) continue; const r = g.runs.filter(r => r.phase === 'walk').sort((a, b) => Math.hypot(sim.near(a)[0] - q.x, sim.near(a)[1] - q.y) - Math.hypot(sim.near(b)[0] - q.x, sim.near(b)[1] - q.y))[0], st = net.edges[snap(q.x, q.y)?.id]?.name || 'the next road'; sound.play('groan', { near: .35 }); if (r && Math.hypot(sim.near(r)[0] - q.x, sim.near(r)[1] - q.y) < 260) { const w = sim.party(g, r), p = w[Math.floor(Math.random() * w.length)]; if (p) { chat = { who: p.id, text: !e.new && q.name === st ? `That’s the ${q.name} horde. They haven’t gone far.` : say(e.new ? 'spot' : 'spotted', { st, n: many(q.n), at: `the ${q.name} horde`, At: `The ${q.name} horde`, f: true_of(w, q.mode === 'chase' && q.run === r.id ? 'after' : !/hunt|chase|noise/.test(q.mode) && 'unseen', q.old && 'moved') }) }; now_ = null; } } else if (sim.awake(g).length) hint(`${e.new ? `There’s a horde on ${st}. ${big(many(q.n))} of them` : q.name === st ? `The ${q.name} horde hasn’t gone far` : `The ${q.name} horde’s on ${st} now`}. ${upto(q, g)}`); }
    for (; told < g.log.length; told++) { const e = g.log[told]; if (e.kind === 'scrap') hint(`${e.at}: ${e.text}`); else if (e.kind === 'find') hint(e.text); else if (e.kind === 'dead') { hint(e.text); } }
    if (g.log.length >= 160) told = Math.min(told, g.log.length);
  }

  // What can be heard from home, and from the street if anyone's out on it
  const compass = (x, y) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(Math.atan2(x - g.base.x, y - g.base.y) / Math.PI * 4 + 8) % 8], side = (x, y, from) => { const a = map.project(ll([x, y])), b = map.project(ll(from)); return (a.x - b.x) / 260; };
  function listen(now) {
    if (g.alert) { const a = g.alert, q = group(g, a.id), s = q && net.edges[snap(q.x, q.y)?.id]?.name; g.alert = null; if (a.clear) hint(a.n ? `They’ve moved on, but there${a.n > 1 ? ` are still ${many(a.n)} of them` : '’s still one of them'} about.` : 'They’ve moved on. The street’s clear.'); else if (q) { if (speed > 1) speed = 1; hint(a.out ? `${big(many(q.n))}, right outside.` : `${big(many(q.n))}, coming ${s ? `along ${s}` : 'this way'}. They’ll be here ${soon(arrives(q))}.`); sound.play(a.out ? 'groan' : 'warn', { near: .7 }); } }
    for (const n of g.noise || []) { M.ripple(ll([n.x, n.y]), 60 + n.v * 420); } g.noise = [];
    const ears = [[g.base.x, g.base.y], ...g.runs.filter(r => r.phase === 'walk').map(sim.near)]; let near = [];
    for (const q of g.dead || []) for (const e of ears) { const d = Math.hypot(q.x - e[0], q.y - e[1]), far = q.mode === 'hunt' || q.mode === 'chase' ? 380 : 260; if (d > far) continue; near.push([q, (1 - d / far) * (.45 + Math.min(q.n, 30) / 45) * (far > 300 ? 1.15 : .7), side(q.x, q.y, e)]); if (q.mode === 'hunt' && !q.told && !q.heard && e === ears[0] && sim.home(g).length && sim.heeds(g)) { q.heard = true; if (speed > 1) speed = 1; hint(`Something’s out there. To the ${compass(q.x, q.y)}, and getting louder.`); } }
    if (now > moan && near.length) { const [q, v, pan] = near[Math.floor(Math.random() * near.length)]; sound.play('groan', { near: Math.min(.95, v), pan }); moan = now + (q.mode === 'hunt' ? 700 : 2200) + Math.random() * 2600; }
    if (now > knock && athome() && sim.home(g).some(p => (p.task === 'board' || p.task === 'fit') && !sim.asleep(g, p))) { knock = now + 2600 + Math.random() * 3200; sound.play('hammer', { near: .3 }); }
    if (now > knock && sim.home(g).some(p => H.posted(g, p))) { knock = now + 4500 + Math.random() * 5000; const w = H.next(g); if (w) sound.play('hammer', { near: .42, pan: side(...w.at, ears[0]) }); }
  }
  // The first look at home is down its own street, with the front of it in view, so you can see who's outside. After that it's wherever you've turned it
  function front() { const a = stage.facing(g.base); if (a === null || Math.abs(map.getBearing()) > 1 || map.isMoving() && map.isZooming()) return; const o = { bearing: a, ...(map.getZoom() < 17.4 && Math.hypot(...['x', 'y'].map((k, i) => toM(map.getCenter().lng, map.getCenter().lat)[i] - g.base[k])) < 300 ? { zoom: 17.6, center: ll([g.base.x, g.base.y]) } : {}) }; matchMedia('(prefers-reduced-motion: reduce)').matches ? map.jumpTo(o) : map.easeTo({ ...o, duration: 1900 }); }
  // The parks. George: "since the map seems to be able to recognise parkland in green, it would be cool to implement hunting"
  async function grass(at) { H.world.greens = []; for (let i = 0; i < 5; i++) try { const l = await greens(at.x, at.y); if (g?.base.id === at.id) H.world.greens = l; return; } catch { await new Promise(r => setTimeout(r, 5000 * (i + 1))); if (g?.base.id !== at.id) return; } }
  // The streets and buildings round the base. Nothing walks and nothing's closed off until these have come
  async function land() {
    const at = g.base; ground = false; H.world.near = []; sim.resee(g);
    for (let i = 0; i < 8; i++) try {
      const [, , b] = await Promise.all([armedCrowd, streets(at.x - 1100, at.y - 1100, at.x + 1100, at.y + 1100), around(at.x, at.y, 760)]); if (g?.base.id !== at.id) return;
      const out_ = g.runs.flatMap(r => [r.path, ...r.legs, ...r.homes]).flatMap(p => p.pts); if (out_.length) await streets(Math.min(...out_.map(p => p[0])) - 100, Math.min(...out_.map(p => p[1])) - 100, Math.max(...out_.map(p => p[0])) + 100, Math.max(...out_.map(p => p[1])) + 100); Pl.follow({ pts: out_ }); Pl.load(at.x - 900, at.y - 900, at.x + 900, at.y + 900);      // what's beside the road, anywhere they might be
      H.world.near = b; ground = true; grass(at); fill(g); draw(true); front(); return dock();
    } catch { await new Promise(r => setTimeout(r, 4000 * (i + 1))); if (g?.base.id !== at.id) return; }
  }

  /* The clock at the top, and the four pages along the bottom */
  $('#dock').innerHTML = `<div class="clock"><button id="when" class="when" data-tab="diary"></button><button data-speed="0" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8.500 6v12M15.500 6v12"/></svg></button><button data-speed="1" aria-label="Play"><svg viewBox="0 0 24 24"><path class="f" d="M8 5.500l10.500 6.500L8 18.500z"/></svg></button><button data-speed="2" aria-label="Fast"><svg viewBox="0 0 24 24"><path class="f" d="M3.500 6.500l8 5.500-8 5.500zM12 6.500l8 5.500-8 5.500z"/></svg></button></div><button id="low" class="lack" data-tab="stores" hidden></button><button id="prowl" class="lack prowl" hidden></button>`;
  const TABS = [['people', 'People', 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c.4-3.700 3-5.700 6.500-5.700s6.100 2 6.500 5.700M16 5a3.200 3.200 0 0 1 0 6.200M18 14.300c2 .8 3.200 2.600 3.500 5.200'], ['jobs', 'Jobs', 'M14.500 4.500l5 5-2.700 2.700-5-5zM12.800 8.300 4 17l3 3 8.700-8.800M9.500 3.500l5 1'], ['stores', 'Stores', 'M4 8.500 12 4.500l8 4v8L12 20.500l-8-4zM4 8.500l8 4 8-4M12 12.500v8'], ['places', 'Places', 'M4 20V10.500L9.500 6 15 10.500V20zM15 12h5v8h-5M7.500 20v-5h4v5']];
  const page = t => { if (!g) return; if (athome() && tab === t && !looking) { close(); return go(); } tab = t; looking = 0; if (athome()) { $('#home').dataset.tab = ''; showHome(); go(); } else goHome(); };
  $('#bar').addEventListener('click', e => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t) page(t); });
  $('#dock').addEventListener('click', e => { const h = e.target.closest('[data-horde]'); if (h) return eye(group(g, +h.dataset.horde)); const b = e.target.closest('[data-speed]'), t = e.target.closest('[data-tab]')?.dataset.tab; if (b) { speed = +b.dataset.speed; if (speed && !athome()) close(); go(); dock(); if (athome()) drawHome(); } else if (t) page(t); });
  // The nearest horde anybody knows about
  const near__ = P => P.d <= 60 ? 'Right outside' : P.d < 170 ? 'Very close' : 'Not far off';
  let prowls = null, prowled = ''; function prowl(t) { if (prowled === t) return prowls && [prowls.q.id, prowls.d, prowls.v, !!prowls.at].join(':'); prowled = t; const l = ground && g.dead ? spotted(g).filter(o => o.n >= S.HORDE && o.q.name && !H.behind(g, o.x, o.y)).map(o => ({ q: o.q, at: o.at, d: Math.round(Math.hypot(o.x - g.base.x, o.y - g.base.y) / 20) * 20, v: o.at ? 0 : bound(g, o.q) })).filter(o => o.d < 480).sort((a, b) => a.d - b.d) : []; prowls = l[0] || null; return prowls && [prowls.q.id, prowls.d, prowls.v, !!prowls.at].join(':'); }
  const stuck = () => J.jobs(g).filter(j => { const s = J.stopped(g, j); return s && !s.calm && s.why !== 'hold'; }).length;
  function dock() {
    const on = !!g && !sim.over(g), away = !!plan && !busy('#picking'); $('#picking').hidden = !away; $('#lead').hidden = !!g || !$('#intro').hidden || busy(); $('#dock').hidden = !g || away; $('#dock').classList.toggle('planning', !!plan); $('#bar').hidden = !on || away || !!rm; document.body.classList.toggle('playing', !!g); document.body.classList.toggle('halted', !!g && !running()); document.body.classList.toggle('night', !!g && sim.dark(g.t)); if (!g) return;
    const t = sim.clock(g.t), low = short(g)[0], halted = stuck(), key = [t, speed, sim.day(g.t), g.rain, low?.[0], low && span(low[2]), halted, athome() ? tab : '', on, away, prowl(t)].join(); if (key === shown) return; shown = key; cast(g);
    patch($('#when'), `<b>${t}</b><small>Day ${sim.day(g.t)}${g.rain ? ', rain' : ''}</small>`); $('#dock').classList.toggle('stopped', !speed); for (const b of $('#dock').querySelectorAll('[data-speed]')) b.setAttribute('aria-pressed', +b.dataset.speed === speed);
    $('#low').hidden = !low || athome(); if (low) $('#low').textContent = low[2] < .02 ? `No ${low[1].toLowerCase()}` : `${low[1]}: ${span(low[2])}`;
    const P = prowls; const near_ = P && (P.v > 0 || P.d < 160); $('#prowl').hidden = !near_ || athome() || away; if (near_) { patch($('#prowl'), `${face(corpse(P.q.id * 3))}<span data-key="d"><b>${near__(P)}</b>${P.at ? ' when we last looked' : P.v > 0 && P.d > 60 ? ', coming this way' : ''}</span>`); $('#prowl').setAttribute('aria-label', `The ${P.q.name} horde. ${near__(P)}`); $('#prowl').dataset.horde = P.q.id; }
    patch($('#bar'), TABS.map(([id, l, d]) => `<button data-tab="${id}" data-key="${id}" aria-pressed="${athome() && (tab === id || (tab === 'job' || tab === 'make') && id === from)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${l}</span>${id === 'jobs' && halted ? `<em aria-label="${halted} stopped">${halted}</em>` : ''}</button>`).join(''));
  }

  /* What's drawn on the map */
  const line = pts => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(ll) } });
  let drawn = '', held = '';
  function crowds() {
    const eyes = sight(g), wide = eyes.map(([x, y, r]) => [x, y, r + 45]), here = new Set();
    for (const q of g.dead || []) {                                  // the ones in sight, and faintly, where the others were when you last saw them
      const now = q.told || seen(g, q, mobs.has(q.id) ? wide : eyes); if (!now && !q.saw) continue; here.add(q.id); let m = mobs.get(q.id); if (!m) mobs.set(q.id, m = M.mob(() => g && eye(group(g, q.id))));
      const big_ = q.n >= S.HORDE && q.name, n = now ? q.n : q.saw[3], hunts = now && (q.mode === 'hunt' || q.mode === 'chase'), old = g.t - (q.saw?.[2] ?? g.t), shown_ = tally(n);
      const herd = `${Array.from({ length: n >= S.HORDE ? 3 : n > 3 ? 2 : 1 }, (_, i) => face(corpse(q.id * 3 + i))).join('')}${n > 1 ? `<b>${shown_}</b>` : ''}`;      // their faces, as many as there are, and which way they're heading. Fainter the longer ago it was
      if (now) m.move(ll(spot(q, Math.min(1, acc))), q.n, `${hunts ? 'hunt' : ''}${big_ ? ' named' : ''}${g.ask?.c?.gid === q.id && ['crowd', 'outside'].includes(g.ask.kind) ? ' asked' : ''}`, big_ ? `The ${q.name} horde, ${many(q.n)}` : `${many(q.n)}${q.mode === 'hunt' && q.told ? ', coming for us' : ''}`, herd, 1, heading(q)); else m.move(ll(q.saw), q.saw[3], `old${big_ ? ' named' : ''}`, `${big_ ? `The ${q.name} horde` : many(q.saw[3])}, last seen at ${sim.clock(q.saw[2])}`, herd, Math.max(.42, .85 - old / 900 * .4), null);
    }
    for (const [id, m] of mobs) if (!here.has(id)) { m.remove(); mobs.delete(id); }
    const at = performance.now(), k = Math.floor(g.t / 2) + ':' + (g.loose?.length || 0) + ':' + net.edges.length; if (k === dotted || at - spun < 350) return; dotted = k; spun = at;
    M.dots(S.known(g).map(q => { const m = g.t - q.s[2]; return [ll(q.s), m < 6 ? 1 : 0, m < 6 ? .95 : Math.max(.22, .7 - m / 1440 * .5)]; }));
  }
  let dotted = '', spun = 0; const heading = q => { if (!q.pts || q.rest > 0) return null; const rt = { pts: q.pts, len: q.len }, [x, y] = along(rt, q.d), [a, b] = along(rt, Math.min(q.len, q.d + 40)); return Math.hypot(a - x, b - y) < 4 ? null : Math.atan2(a - x, b - y) * 180 / Math.PI; }, ago = t => { const m = g.t - t; return m < 20 ? 'just now' : m < 50 ? 'half an hour ago' : m < 90 ? 'an hour ago' : m < 1200 ? `${Math.round(m / 60)} hours ago` : m < 2400 ? 'yesterday' : 'days ago'; };
  const plank = (w, up) => { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy) || 1, k = 2.5 / l; return { a: ll([w.a[0] - dx * k, w.a[1] - dy * k]), b: ll([w.b[0] + dx * k, w.b[1] + dy * k]), p: { id: w.id || 0, up, lvl: w.lvl || 1, hp: up ? w.hp / H.TOUGH[w.lvl] : 1 } }; };
  // Part built, it's solid as far as they've got and an outline after that
  const planks = w => { if (w.made >= 1) return [plank(w, 1)]; const all = plank(w, 0); if (!(w.made > 0)) return [all]; const k = Math.max(.12, w.made), mid = [all.a[0] + (all.b[0] - all.a[0]) * k, all.a[1] + (all.b[1] - all.a[1]) * k]; return [all, { a: all.a, b: mid, p: { ...all.p, up: 1, hp: 1 } }]; };
  const owned = (but = null) => H.all(g).filter(b => b !== but).map(b => ({ id: b.id, home: b === g.base, job: b === g.base ? 'home' : b.work?.job || b.job || 'none', made: b.work ? Math.round(b.work.made * 20) / 20 : 1, name: [b === g.base ? 'Home' : '', b.work ? `${H.JOB[b.work.job][0]}, ${b.work.made >= .01 ? `${Math.round(b.work.made * 100)}% done` : 'not started'}` : b.job ? H.JOB[b.job][0] : b === g.base ? '' : 'Empty'].filter(Boolean).join('\n') }));
  function ground_(force) {                                          // the ring, the barricades and what's yours
    if (rm || party) return; const key = [g.zone?.len, g.zone?.ids.length, g.walls.map(w => [w.id, w.made >= 1, w.lvl, Math.round(w.hp / H.TOUGH[w.lvl] * 20), Math.round(w.made * 50), w.first]), g.old?.map(w => Math.round(w.made * 20)), g.stops?.wall, J.hands(g, 'wall').length, H.all(g).map(b => [b.id, b.job, b.work?.job, b.work && Math.round(b.work.made * 20)])].join('|'); if (key === held && !force) return; held = key;
    M.zone(g.zone ? g.zone.ways.map(w => w.map(ll)) : [], g.zone ? g.zone.ids : []); M.bars([...g.walls, ...(g.old || []).map(w => ({ ...w, id: 0 }))].flatMap(planks)); tags();
  }
  // Everybody else: whose ground is whose, as far as anybody knows
  const COLOURS = { foe: '#ff7a62', friend: '#7fc8a9', unsure: '#d9cfb8' }, sort_ = s => s.foe ? 'foe' : s.friend ? 'friend' : 'unsure', UNKNOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.500 20c.5-4 3.300-6 7.500-6s7 2 7.500 6"/></svg>';
  let campd = ''; function others_() {
    const l = rm ? [] : O.camps(g).filter(m => m.known), key = l.map(m => [m.id, m.known, m.n, sort_(O.summary(g, m))]).join('|'); if (key === campd) return; campd = key;
    M.others(l.map(m => { const s = O.summary(g, m), how_ = sort_(s), r = O.reach(m), at = ll([m.base.x, m.base.y]); return { id: m.id, at, colour: COLOURS[how_], cls: how_, name: s.name, html: s.face ? face(m.boss) : `<span class="face who">${UNKNOWN}</span>`, edge: Array.from({ length: 41 }, (_, i) => ll([m.base.x + Math.cos(i * Math.PI / 20) * r, m.base.y + Math.sin(i * Math.PI / 20) * r])) }; }), theirs);
  }
  function theirs(id) {
    const m = O.camp(g, id); if (!m || rm || g.ask || g.event || g.deed || sim.over(g) || (plan && busy())) return; goback ||= athome(); const s = O.summary(g, m), met = m.known > 1, on = g.runs.find(r => !r.home && r.stops.some(q => q.camp === m.id)), h = sim.hour(g.t);
    const no = on ? `${names(on.who)} ${on.who.length > 1 ? 'are' : 'is'} on the way there` : h < 5.5 ? 'It isn’t light yet' : h >= 19 ? 'It’s too late to go now' : unfit(); murk = { ...m.base, title: s.where, what: '', street: '', area: 60, floors: 1, cover: 1, camp: m.id };
    patch($('#card'), `${banner([s.foe ? 'campgate' : sim.dark(g.t) ? 'campnight' : 'campday', art(m.base)].find(painted), met ? esc(s.name) : 'Somebody lives here', esc(big(s.where)))}<div class="body"><div class="saying" data-key="who">${met ? face(m.boss) : `<span class="face who">${UNKNOWN}</span>`}<div class="bub"><b>${esc(s.stands)}</b>${s.n ? `<p>${esc(s.n)}</p>` : ''}</div></div>${s.held ? `<p class="verdict">They’ve got ${esc(s.held.name)}.</p>` : ''}${s.facts.length || s.deal || s.ally || s.came ? `<ul class="known">${[s.deal, ...s.facts, s.ally && 'They’ve said they’ll come if we need them.', s.came && 'They came out to help us not long ago. They need a few days before they can do it again.'].filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<dl class="marks"><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl><p class="walk" id="walk" hidden></p></div>${plan ? '' : `<footer><button class="go" data-visit${no ? ' disabled' : ''}>Go and talk to them${no ? `<small>${esc(no)}</small>` : ''}</button></footer>`}`);
    M.pick(null); M.pin(null); open('#card'); fly(ll([m.base.x, m.base.y]), Math.min(Math.max(map.getZoom(), 15.4), 16.8), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight }); distance(murk);
  }
  // Where everybody is: a face over the ones who are out, and beside the flag of whichever building the rest are in
  let flown = '';
  function people_(only) {                                          // `only` moves the ones who are out, and leaves the flags for later
    const at = new Map(stage.people.map(f => [f.id, f])), list = [], ins = {}, pin = (p, xy, f, run) => list.push({ id: p.id, at: ll(xy), z: f?.z || 0, out: !!f, run, name: `${p.name}${run ? ', out' : ''}`, cls: `${run ? 'walker' : 'idle'}${p.hp < 35 || p.wound ? ' bad' : ''}`, html: face(p) });
    for (const r of g.runs) { const w = sim.party(g, r), xy = along(r.path, Math.min(r.d + Math.min(1, acc) * sim.strides(g, r), r.path.len)); for (const p of w) { const f = at.get(p.id); pin(p, f ? [f.x, f.y] : xy, f, r.id); } }
    for (const p of sim.home(g)) { const f = at.get(p.id); if (f) pin(p, [f.x, f.y], f, 0); else (ins[!sim.asleep(g, p) && +/^(?:fit|shut)(\d+)$/.exec(p.doing || '')?.[1] || g.base.id] ||= []).push(p); }
    M.people(rm ? [] : list, q => { if (q.run) return runCard(q.run); tab = from = 'people'; looking = q.id; showHome(); go(); });
    if (party || only) return; others_(); const all = owned(), key = all.map(b => [b.id, b.job, b.made, b.name, (ins[b.id] || []).map(p => p.id + how(p))]).join('|'); if (key === flown) return; flown = key;
    M.held(all.map(b => { const w = ins[b.id] || [], most = w.length > 4 ? 3 : 4; return { ...b, faces: w.slice(0, most).map(p => face(p)).join('') + (w.length > most ? `<b>+${w.length - most}</b>` : '') }; }));
  }
  // What they're saying to each other out there
  let last_ = 0, slow_ = 0, seen_ = '';
  let lone_ = 0;
  function chatter() {                                               // two who've stopped to talk, and now and then somebody working outside
    const c = stage.chat; if (athome() || map.getZoom() < 16.4 || g.runs.some(r => r.phase === 'walk')) return; if (c) { const [p, q] = Math.random() < .5 ? [c.a, c.b] : [c.b, c.a]; lone_ = performance.now(); return M.say(ll([c.x, c.y]), say(...mind(g, p, q))); }
    if (performance.now() - lone_ < 26000 || g.ask || g.deed) return; const w = stage.people.map(f => [f, sim.member(g, f.id)]).filter(([, p]) => p && !p.dead && ['watch', 'board', 'wall'].includes(p.task) && !sim.asleep(g, p)); if (!w.length) return; lone_ = performance.now(); const [f, p] = w[Math.floor(Math.random() * w.length)]; M.say(ll([f.x, f.y]), say(...mind(g, p)));
  }
  function seen_of() { const c = [[g.base.x, g.base.y, sim.KNOWN], ...(g.known || [])], k = g.base.id + ':' + c.length + c.at(-1); if (k === seen_) return; seen_ = k; M.city.know([g.base.x, g.base.y], c); }
  function draw(force) {
    if (!g) { for (const m of mobs.values()) m.remove(); mobs.clear(); M.people([]); flown = ''; stage.draw(null, performance.now()); M.city.know(null); M.runs([]); M.marks([], []); M.zone([], []); M.bars([]); M.held([]); M.others([]); campd = ''; M.badges([]); M.target(null); M.dots([]); dotted = ''; drawn = held = ''; return; }
    const now = performance.now(), walks = running() && !athome() && afoot(); if (!force && running() && now - last_ < (athome() ? 220 : walks ? 0 : 30)) return; if (walks) pan((now - last_) / 1000); last_ = now; stage.draw(g, now, Math.min(1, acc), running(), Math.max(1, Math.min(6, tempo / (afoot() ? STROLL : 1))));
    if (!force && walks && now - slow_ < 90) return people_(true); slow_ = now; chatter(); seen_of(); crowds(); ground_(force);
    people_();
    const key = g.runs.map(r => [r.id, r.leg, r.home, Math.round(r.path.len)]).join() + '|' + Object.values(g.places).map(p => (p.all ? 1 : 0) + (p.nest ? 2 : 0)).join('') + !!plan + g.held.length;
    if (key === drawn && !force) return; drawn = key;
    if (!plan) M.runs(g.runs.flatMap(r => [line(r.path.pts), ...(r.home ? [] : [...r.legs.slice(r.leg + 1), r.homes.at(-1)].map(l => line(l.pts)))]));
    const p = Object.entries(g.places).filter(([id]) => !H.held(g, +id)); M.marks(p.filter(([, q]) => !q.all).map(([id]) => +id), p.filter(([id, q]) => q.nest && (q.all || g.lost?.some(o => o.id === +id))).map(([id]) => +id));
  }
  function wash(on) { armedCrowd.then(() => M.danger(on ? picture((x, y) => g ? sim.guess(g, x, y) : .06 + crowd(x, y) * .76) : null)); }

  /* Choosing a base */
  const HEAVY = { eats: 'two of the tables', food: 'some shelves', shop: 'some shelves', gear: 'some shelves', medicine: 'some shelves', tech: 'some shelves', tools: 'some racking', fuel: 'the crisp stand and a freezer', worship: 'a pew', learning: 'a stack of desks', office: 'two desks', arms: 'two desks', station: 'a ticket machine', hotel: 'a bed', industry: 'a workbench', farm: 'a workbench', outbuilding: 'a workbench', landmark: 'some benches' };
  function begin(b) {
    g = sim.begin(site(b), (Math.random() * 4294967295) >>> 0, true); told = 0; speed = 0; const kept = save({ game: g, base: null, met: true }); navigator.storage?.persist?.().catch(() => {});
    M.base(g.base.id); close(); land(); dock(); draw();
    const by = k => g.people.find(p => p.skill === k), d = Math.round(sim.days(g, 'water')); scene_([
      [by('build'), 'door', `The door’s shut, and we’ve pushed ${HEAVY[b.kind] || 'a chest of drawers'} up against it. That’s all we could find.`],
      [by('fight'), 'crowd', `I don’t think they saw us come in. I’ve been watching from the window, and there aren’t any out the front.`],
      [by('heal'), 'home', `Everybody’s all right. ${d < 2 ? 'But we’ve only got enough water till tomorrow.' : `We’ve got about ${d} days of water between us, if we’re careful.`}`]
    ], () => { speed = 0; sound.play('thud', { near: .7 }); M.ripple(ll([g.base.x, g.base.y]), 230); go(); if (!kept) hint('Your phone won’t let this page save. This game will be gone when you close it.'); });
  }
  // People talking, one after another, each of them filling the screen
  function scene_(beats, then) {
    const n = $('#note'); let i = 0, since = 0; const next_ = () => { if (performance.now() - since < 250) return; since = performance.now(); if (i >= beats.length) { n.hidden = true; n.onclick = null; document.body.classList.remove('telling'); return then(); } const [p, img, text] = beats[i++], shot_ = p || painted(img); patch(n, `<div class="note${shot_ ? ' scene' : ''} tell">${shot_ ? `<div class="shot" data-key="b${i}">${p ? portrait(p) : pic(img)}</div>` : ''}<div class="words" data-key="w${i}">${p ? `<p class="by">${esc(p.name)}, ${esc(p.job.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()))}</p>` : ''}<p class="line">${esc(text)}</p><div class="acts"><button class="go">${i < beats.length ? 'Go on' : 'All right'}</button></div></div></div>`); sound.play('step', { near: .3 }); };
    open(null); document.body.classList.add('telling'); n.hidden = false; n.onclick = next_; next_();
  }
  const traits = p => p.traits.map(t => `${TRAIT[t][0]} (${TRAIT[t][1]})`).join(', ');

  /* Something that's happened, or needs an answer. `img` is a picture, or somebody whose face fills the top of it */
  function note(title, body, buttons, sub = '', img = '', who = []) {
    $('#note').classList.toggle('low', img === LIVE); if (img === LIVE || typeof img === 'string' && !painted(img)) img = '';
    const lead = typeof img === 'object' ? img : null, rest = lead ? who.filter(p => p !== lead) : who;
    patch($('#note'), `<div class="note${img ? ' scene' : ''}">${img ? `<div class="shot" data-key="${lead ? 'p' + lead.id + lead.name : img}">${lead ? portrait(lead) : pic(img)}</div>` : ''}<div class="words">${rest.length ? `<span class="faces">${rest.slice(0, 5).map(p => face(p)).join('')}</span>` : ''}${sub ? `<p class="sub">${sub}</p>` : ''}${title ? `<h1>${title}</h1>` : ''}${body}<div class="acts">${buttons.map(([l, , more, plain, risk, miss], i) => `<button class="${more || plain ? 'opt' : 'go'}" data-i="${i}"><b>${l}</b>${more ? `<small>${more}</small>` : ''}${risk !== undefined ? risky(risk, miss) : ''}</button>`).join('')}</div></div></div>`);
    const since = performance.now(); $('#note').hidden = false; $('#note').scrollTop = 0; $('#note').onclick = e => { const f = e.target.closest('[data-def]'); if (f) { sim.defend(g, +f.dataset.def); return trouble(true); } let b = e.target.closest('[data-i]'); if (performance.now() - since < 250) return; if (!b && buttons.length === 1 && buttons[0][0] !== 'Start again' && performance.now() - since > 350) b = $('#note [data-i]'); if (!b) return; $('#note').hidden = true; $('#note').onclick = null; buttons[b.dataset.i][1](); };
    dock();
  }
  const LIVE = Symbol('live');                                       // no picture: it's happening in the street above the card
  const NOISE = { return: 'thud', face: 'groan', gate: 'door', tins: 'step', lead: 'grab', cry: 'groan', latch: 'door', toll: 'thud', grabbed: 'crash', corner: 'groan', arm: 'crash', hall: 'glass', under: 'crash', close: 'groan' };
  function trouble(again) { const in_ = g.ask.c.home; if (!again && !in_) goback ||= athome();
    if (g.ask.c.beats && !g.ask.c.heard) { const c = g.ask.c; c.heard = true; goback ||= athome(); sound.play(NOISE[g.ask.kind] || 'thud', { near: .6 }); return scene_(c.beats.map(([who, t]) => [typeof who === 'number' ? known_(who) : null, shot(who), t]), () => { keep(); trouble(true); }); }
    const a = g.ask, c = a.c, r = g.runs.find(q => q.id === a.run), o = sim.options(g), q = c.gid && group(g, c.gid), w = c.wid && H.wall(g, c.wid), at = r ? sim.near(r) : w ? w.at : q ? [q.x, q.y] : [g.base.x, g.base.y]; if (!in_ || !athome()) open(null); M.pick(null); draw();
    if (!again) sound.play({ ...NOISE, siege: w ? 'thud' : 'door', through: 'crash', heap: 'step', door: 'door', fall: 'crash', inside: 'glass', crowd: 'groan', chased: 'groan', caught: 'groan', shutin: 'groan', charge: 'groan', bolted: 'groan', wander: 'door', outside: 'groan', turned: 'groan', turning: 'door', knock: 'thud', birthday: 'good', music: 'good', couple: 'good', leaving: 'door', sick: 'door', thief: 'grab', dose: 'grab', bitten: 'thud' }[a.kind] || 'thud', { near: a.kind === 'siege' || a.kind === 'door' ? .9 : .5 });
    const post = a.kind === 'siege' ? `<div class="chips two posts">${H.able(g).map(p => chip(c.who.includes(p.id), `data-def="${p.id}"`, face(p) + esc(p.name), `${SKILL[p.skill]}. ${condition(p)}`)).join('')}</div>` : '', title = c.title ? esc(c.title) : a.kind === 'siege' && ground ? '' : r ? esc(names(r.who)) : a.kind === 'siege' ? w ? esc(big(H.street(w))) : 'The door' : a.kind === 'caught' ? 'On the barricade' : a.kind === 'shutin' ? 'Behind the barricades' : a.kind === 'close' ? c.by === 'on the barricade' ? 'On the barricade' : 'Out in the road' : a.kind === 'outside' ? c.coming ? 'They’re coming this way' : c.near ? 'Right outside' : 'Down the road' : 'Something’s outside', live = q && ['crowd', 'outside', 'charge', 'bolted', 'siege'].includes(a.kind) && ground && map.getZoom() > 13, there = r && !in_ && !live && !c.snag && ground && a.kind !== 'close' && (n => !n || !painted(n))(pictured(g, a, r));      // no painting of it, so it's the real street over the top of the card, and them in it
    if (!again && !in_ && !live && !there) fly(ll(at), Math.max(map.getZoom(), 16), { top: 60, bottom: Math.min(innerHeight * .55, 380), left: 0, right: 0 }); document.body.classList.add('asking'); chat = null;                    // whatever they were chatting about, they’ve stopped
    note(live && r ? '' : title, `<p>${esc(c.text)}</p>${c.learn ? `<p class="learn">${esc(N.says(known_(c.learn)))}.</p>` : ''}${post}`, c.only && o.length < 2 ? [['Go on', () => answer(0, o[0].label)]] : o.map((x, i) => [esc(x.label), () => answer(i, x.label), x.cost || '', true, x.risk ?? x.odds, x.miss]), a.kind === 'siege' ? `${sim.clock(g.t)}, ${w ? esc(H.street(w)) : 'the front door'}` : sim.clock(g.t), live || there ? LIVE : c.snag ? known_(c.a) : in_ ? shot(c.art) : a.kind === 'close' ? known_(c.who[0]) : pictured(g, a, r), c.snag ? faces([c.b]) : in_ ? c.folk || faces(c.who) : r ? sim.party(g, r) : a.kind === 'caught' || a.kind === 'shutin' ? c.who.slice(0, 3).map(id => sim.member(g, id)) : a.kind === 'close' ? faces(c.who) : a.kind === 'outside' && c.who ? [sim.member(g, c.who)] : []);
    if (there) { follow = false; crowds(); if (!again) { if (c.at?.length > 1 && +c.at[0]) frame([at, [c.at[0], c.at[1]]], '#note .note', 18.6); else fly(ll(at), Math.max(18.5, Math.min(19, map.getZoom())), { top: 60, bottom: $('#note .note').offsetHeight, left: 0, right: 0 }); } }
    if (live && a.kind === 'siege') { follow = false; crowds(); if (!again) fly(ll(at), Math.max(w ? 18.7 : 18.3, Math.min(18.9, map.getZoom())), { top: 60, bottom: $('#note .note').offsetHeight, left: 0, right: 0 }, w ? down(w) : undefined); }      // you can see them at it, over the top of the card
    else if (live) { follow = false; crowds(); const here = r ? at : [g.base.x, g.base.y]; if (r) { const p = [], from = Math.min(r.d, r.path.len); let run = 0; r.path.pts.forEach((v, i) => { if (i) run += Math.hypot(v[0] - r.path.pts[i - 1][0], v[1] - r.path.pts[i - 1][1]); if (run > from) p.push(v); }); M.runs([line([at, ...p]), ...(c.path ? [{ ...line(c.path.pts), properties: { alt: 1 } }] : [])]); drawn = ''; } frame([here, [q.x, q.y], ...(q.pts && a.kind === 'outside' ? [] : [])], '#note .note', 17.7); }
  }
  // Anybody we've ever had, dead or gone
  const known_ = id => sim.member(g, id) || (g.left || []).find(p => p.id === id) || (g.missing || []).map(m => m.p).find(p => p.id === id), faces = ids => ids.map(known_).filter(Boolean), shot = n => n === 'talk' && !sim.dark(g.t) ? 'talkday' : n;
  function answer(i, label = '') {
    const o = sim.options(g)[i]; if (o && D.weighs(o)) { const shut = !!g.zone; D.commit(g, i).shut = shut; keep(); return doing(); }
    const who = g.ask.run, shut = !!g.zone, folk = g.ask.c.folk, res = sim.choose(g, i), r = g.runs.find(q => q.id === who); keep(); draw(); dock(); document.body.classList.remove('asking'); told = g.log.length;
    const through = shut && !g.zone; if (/^Shoot/.test(label)) sound.play('shot', { near: .85 }); if (through) sound.play('crash', { near: .9, late: .35 });
    if (res.over) return note('That’s everyone', `<p>${esc(res.text)}</p>`, [['Go on', ended]], '', 'lost');
    if (g.ask && !res.died) return trouble(); if (athome()) drawHome();
    if (res.told) return note(esc(res.told.title), `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', shot(res.told.art), folk || faces(res.told.who));
    if (through) return note('They’re through', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', 'breach');
    if (res.hit) return note(res.died ? 'Somebody’s dead' : r ? esc(names(r.who)) : sim.dark(g.t) ? sim.hour(g.t) > 20 || sim.hour(g.t) < 3 ? 'Morning’s a way off' : 'It’ll be light soon' : 'It cost something', `<p>${esc(res.text)}</p>`, [['Carry on', go]], '', res.died ? 'lost' : 'hurt', res.died ? g.people.filter(p => p.dead && p.dead.t === Math.floor(g.t)) : r ? sim.party(g, r) : []);
    const l = g.runs.find(q => q.lure && !q.framed); if (l) { l.framed = 1; follow = false; frame([...l.path.pts, ...(g.dead || []).filter(q => l.past[q.id]).map(q => [q.x, q.y])], '#voice'); }
    if (g.placing) { const k = g.placing; delete g.placing; keep(); return putIn(k); } if (res.text) hint(res.text); go();
  }
  // They've done it. First the moment before you know, then what happened
  function done(e) {
    if (/^Shoot/.test(e.label)) sound.play('shot', { near: .85 }); if (!e.cut) return came(e); const [t, b] = e.cut; sound.play('thud', { near: .4 }); note('', `<p class="line">${esc(t)}</p>`, [[esc(b), () => came(e)]]); $('#note .note').classList.add('cut');
  }
  function came(e) {
    const r = g.runs.find(q => q.id === e.run), dead = e.died ? g.people.filter(p => p.dead && g.t - p.dead.t < 20) : [], p = e.hurt && sim.member(g, e.hurt), text = `<p class="line">${esc(e.text)}</p>`; draw(true); dock(); told = g.log.length; keep();
    if (sim.over(g)) return note('That’s everyone', text, [['Go on', ended]], '', 'lost'); if (athome()) drawHome(); if (e.lost) sound.play('crash', { near: .9 });
    if (dead.length) { sound.play('bells', { near: .3 }); return note(esc(sim.sentence(dead.map(p => p.name))), text, [['Carry on', go]], sim.clock(g.t), dead[0], dead.slice(1)); }
    if (e.told) return note(esc(e.told.title), text, [['Carry on', go]], '', p || shot(e.told.art), faces(e.told.who).filter(q => q !== p));
    if (e.lost) return note('They’re through', text, [['Carry on', go]], '', 'breach');
    if (e.hit || e.hurt) return note(p ? esc(p.name) : '', text, [['Carry on', go]], sim.clock(g.t), p || 'hurt', r ? sim.party(g, r).filter(q => q !== p) : []);
    const l = g.runs.find(q => q.lure && !q.framed); if (l) { l.framed = 1; follow = false; frame([...l.path.pts, ...(g.dead || []).filter(q => l.past[q.id]).map(q => [q.x, q.y])], '#voice'); }
    if (e.card && e.text) { const a = sim.member(g, e.a); return note('', text, [['Carry on', go]], sim.clock(g.t), a && !a.dead ? a : road_()); } if (e.text) hint(e.text); go();
  }
  function morning() {
    M.base(g.base.id); sound.play('dawn', { near: .5 }); const d = sim.day(g.t);
    if (ground && !g.first && !g.walls.length) { const r = first(); if (r) g.first = `We could block off ${H.names(r.zone)[0] || 'the street'}, so they can’t get near the house. ${r.add.length === 1 ? 'One barricade' : `${COUNT[r.add.length] || r.add.length} barricades`} and it’s ours.`; }
    const who = errand.ready(g, H.world.near); keep(); if (d > 1) speed = 0;
    tab = 'jobs'; goHome(true);
  }

  /* Good news */
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  function left(res) {
    draw(true); dock(); keep(); const gone = res?.lost ? g.people.filter(p => p.dead && p.dead.t === Math.floor(g.t)) : []; if (gone.length) Town.unspot(g); if (!gone.length || sim.over(g)) return res?.stay ? onto(g.runs.find(r => r.id === res.run)) : go(); told = g.log.length; sound.play('door', { near: .3 });
    note(`${They(gone)}${gone.length > 1 ? '’re' : '’s'} not coming back`, `<p>${esc(sim.sentence(gone.map(p => p.name)))} went into ${esc(res.title)}, and ${gone.length > 2 ? 'none of them' : gone.length > 1 ? 'neither of them' : 'didn’t'} ${gone.length > 1 ? 'came' : 'come'} out. ${sim.home(g).length ? `Nobody at home knows yet. They’ll start to worry when ${they(gone)} ${gone.length > 1 ? 'aren’t' : 'isn’t'} back by ${sim.dark(g.t) ? 'morning' : 'dark'}` : 'Nobody else knows yet'}.</p>${gone.map(p => L.parting(g, p)).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}`, [['Carry on', go]], sim.clock(g.t), 'lost', gone);
  }
  // They're outside, there's room in the bags, and there's another door right there
  async function onto(r) {
    if (!sim.could(g, r)) return go(); const s = r.stops[r.leg], at = g.base.id; let list = [];
    try { list = await Promise.race([around(s.x, s.y, 130).then(async all => { const l = []; for (const b of sim.doors(g, r, all)) { const to = await path(s, b, r.mode), from = await path(b, g.base, r.mode); if (to && from && !to.met && to.len < 230) l.push({ b, to, from }); if (l.length > 1) break; } return l; }), new Promise(ok => setTimeout(ok, 2500, []))]); } catch { }
    if (g?.base.id !== at || !list.length || !sim.could(g, r) || !$('#note').hidden) return go();
    const w = sim.party(g, r), n = sim.space(r), t = g.t + r.wait, worn = w.filter(p => p.tired + r.wait * .32 > 70), hurt = w.filter(p => p.hp < 50 && !worn.includes(p)), left_ = 20.5 - sim.hour(t), p = worn[0] || w[Math.floor(Math.random() * w.length)], near = list[0].b, it = near.name ? near.title : `the ${(near.what || 'building').toLowerCase()} ${near.kind === 'home' ? Math.hypot(near.x - s.x, near.y - s.y) < 25 ? 'next door' : 'down the road' : 'over there'}`;
    const has_ = b => { const q = g.places[b.id]?.left, e = q || expect(b, sim.rich(g)), k = GOODS.filter(k => e[k] >= (q ? 1 : .7)).sort((a, c) => e[c] - e[a]).slice(0, 2); return k.length ? `${big(sim.sentence(k.map(k => LABEL[k].toLowerCase())))}${q ? ' left' : ''}` : 'Not much'; }, by = b => { const n = ground ? lot_(b.x, b.y, 45).n : 0; return n ? `. ${n > 1 ? `${COUNT[n] || n} of them` : 'One of them'} outside` : ''; };
    const facts = [worn.length && `${sim.sentence(worn.map(q => q.name))} ${worn.length > 1 ? 'are' : 'is'} worn out.`, hurt.length && `${sim.sentence(hurt.map(q => q.name))} ${hurt.length > 1 ? 'are' : 'is'} hurt.`, left_ < 3 && `It’ll be dark in ${left_ < 1.3 ? 'about an hour' : left_ < 2.3 ? 'about two hours' : 'about three hours'}.`].filter(Boolean).join(' '); sound.play('door', { near: .4 }); draw(true);
    note(`There’s room for ${n} more`, `<p class="line">${esc(say(worn.length ? 'moretired' : 'more', { it, It: big(it), f: true_of(w, list[0].to.len < 70 && 'close') }))}</p>${facts ? `<p>${esc(facts)}</p>` : ''}`,
      [...list.map(({ b, to, from }) => [esc(b.title), () => { sim.another(g, r, site(b), to, from); sound.play('step', { near: .5 }); keep(); draw(true); go(); }, `${Math.max(10, Math.round(to.len / 10) * 10)} m. ${has_(b)}. ${DANGER[rate(sim.risky(g, b)) - 1]}${by(b)}`, true]), ['Go home', go, `${big(sim.mins(r.path.len / sim.pace(g, w, r.mode)))}, with ${sim.list(r.bag).length ? sim.sentence(sim.list(r.bag)) : 'nothing'}`, true]], `${esc(p.name)}, ${sim.clock(t)}`, art(near), [p, ...w.filter(q => q !== p)]);
  }
  function happened() { const e = g.event; g.event = null; keep(); if (e.kind === 'inside') { const r = g.runs.find(q => q.id === e.run); open(null); hint(); return r ? inside.open(g, r) : go(); } return e.kind === 'done' ? done(e) : e.kind === 'back' ? back(e) : e.kind === 'closed' ? closed(e) : e.kind === 'fitted' ? fitted(e) : e.kind === 'gotin' ? gotin(e) : e.kind === 'died' ? faded(e) : e.kind === 'talk' ? talked(e) : e.kind === 'wake' ? wake(e) : e.kind === 'news' ? news(e) : e.kind === 'hauled' ? hauled(e) : e.kind === 'swept' ? swept(e) : taken(e); }
  /* People at home */
  function lightUp(on) { g.light = on; sound.play('grab', { near: .4 }); keep(); hint(on ? 'There’s a light in the window. You can see it from the end of the road.' : 'The light’s been put out.'); }
  function dinner() { const t = Mo.cook(g); if (!t) return drawHome(); keep(); sound.play('good', { near: .4 }); drawHome(); draw(true); if (!speed) speed = 1; go(); { const w = faces(t.who); hint(`${w.length > 1 ? 'They’re' : `${He(w[0])}’s`} getting a proper dinner on. It’ll take about an hour and a half.`); } }
  function sitWith(id, by) { const e = L.sit(g, sim.member(g, id), by); keep(); return e ? talked(e) : go(); }
  function talked(e) {                                               // two people and a hot drink, and a bit more of who they are
    const p = known_(e.id), q = known_(e.to); if (!p || !q) return go(); sound.play('step', { near: .3 }); if (athome()) drawHome();
    note(`${esc(p.name)} and ${esc(q.name)}`, `${e.text ? `<p class="line">${esc(e.text)}</p>` : ''}<p>${esc(e.nod)}</p>${e.now ? `<p class="now">${e.now === 'Inseparable' ? 'They’re hardly ever apart now.' : 'They look out for each other now.'}</p>` : ''}`, [['Leave them to it', go]], sim.clock(g.t), e.text ? p : shot('talk'), e.text ? [q] : [p, q]);
  }
  function wake(e) {
    const p = sim.member(g, e.id); if (!p) return go(); if (athome()) drawHome(); const u = L.eulogy(g, p), to = L.heir(g, p), done = how => () => { const t = L.farewell(g, p.id, how); keep(); if (athome()) drawHome(); sound.play('door', { near: .2 }); if (!t) return go(); note(esc(p.name), `<p>${esc(t)}</p>`, [['Carry on', go]], '', 'wake', how === 'give' && to ? [to] : []); };
    sound.play('bells', { near: .3 }); note(`Saying goodbye to ${esc(p.name)}`, `<p>${esc(u.days)} ${esc(u.did)}</p>${u.line ? `<p>${esc(u.line)}</p>` : ''}`, u.keep && to ? [[`Give ${esc(to.name)} ${esc(u.keep.replace(/^an? /, 'the '))}`, done('give'), L.friend(g, p, [to]) ? 'They were close' : '', true], ['Put it on the shelf by the front door', done('shelf'), 'Where everybody can see it', true]] : [['Blow the candle out', done('none')]], sim.clock(g.t), 'wake', [p]);
  }
  function news(e) { sound.play(e.sound || 'door', { near: .5 }); if (athome()) drawHome(); note(esc(e.title), `<p>${esc(e.text)}</p>${e.bag ? `<ul class="goods land">${Object.entries(e.bag).map(([k, v]) => good(k, '+' + v)).join('')}</ul>` : ''}`, [[esc(e.ok || 'Good'), go]], sim.clock(g.t), e.art, faces(e.who)); }
  // Something enormous, through the front door
  function hauled(e) {
    const F = FOUND[e.k], who = faces(e.who), p = who[Math.floor(Math.random() * who.length)], any = Town.empties(g, e.k).length; if (!p) return go(); draw(true); if (athome()) drawHome(); sound.play('thud', { near: .6 }); sound.play('good', { near: .6, late: .2 });
    note(`${esc(big(F.the))} ${F.many ? 'are' : 'is'} home`, `<p class="line">${esc(say('hauled', { f: true_of(who) }))}</p>${Object.keys(e.bag || {}).length ? `<ul class="goods land">${Object.entries(e.bag).map(([k, v]) => good(k, '+' + v)).join('')}</ul>` : ''}<p class="also">${any ? `${F.many ? 'They need' : 'It needs'} a building to ${F.many ? 'themselves' : 'itself'}.` : nowhere(e.k)}</p>`, any ? [['Pick somewhere', () => putIn(e.k)], ['Later', go, '', true]] : [['Good', go]], `${esc(p.name)}, ${sim.clock(g.t)}`, F.pic === 'f-kennels' ? 'kennels' : e.k, who.filter(q => q !== p));
  }
  const nowhere = k => { const F = FOUND[k]; return `${H.all(g).some(b => b !== g.base && !b.job && !b.work) ? 'None of the empty places we’ve got are right' : 'We haven’t got an empty building'}${F ? ` for ${F.many ? 'them' : 'it'}, so ${F.many ? 'they’ll' : 'it’ll'} have to stay by the front door till we have` : ' for it. Take another one over first'}.`; };
  // Back from the park
  function hunted(e, who, p, up, n) {
    const q = e.hunted, got = Object.entries(q.got || {}).sort((a, b) => Hu.GAME[b[0]].food - Hu.GAME[a[0]].food), top = got[0]?.[0], off = Hu.keeps(g) / 1440, home_ = q.pups && Town.empties(g, 'kennels').length;
    note(got.length ? esc(big(Hu.gotten(q.got))) : q.pups ? `${Theyve(who)} brought some dogs home` : `${They(who)} didn’t get anything`, `<p class="line">${esc(say(e.hurt ? 'bloody' : got.length ? 'hunted' : q.none === 'none' ? 'huntedout' : 'huntnone', { park: q.name, f: true_of(who, q.weeks && 'weeks', q.saw ? 'seen' : q.none !== 'dark' && 'unseen', !q.saw && q.none === 'dark' && q.mins < 90 && 'short', q.mins > 120 && 'hours') }))}</p>${n ? `<ul class="goods land">${Object.entries(e.bag).map(([k, v]) => good(k, '+' + v)).join('')}${q.more ? `<li>${thing('food')}<b>+${q.more}</b><span>From the butcher’s</span></li>` : ''}</ul>` : ''}${up ? `<dl class="sum">${up}</dl>` : ''}${got.length ? `<p class="also">${off > 1e6 ? 'It’ll keep. That’s what the smokehouse is for.' : `Fresh meat goes off in ${off > 5 ? 'about a week' : 'about two days'}.`}</p>` : ''}${q.pups && got.length ? `<p>${Theyve(who)} brought the dogs home as well.</p>` : ''}${e.short ? `<p>${esc(e.short)}</p>` : ''}`,
      home_ ? [['Find the dogs somewhere to live', () => putIn('kennels')], ['Later', go, '', true]] : [['Good', go]], `${esc(p.name)}, ${sim.clock(g.t)}`, got.length ? Hu.GAME[top].food > 10 && who.length > 1 ? 'hunthome' : Hu.GAME[top].art : q.pups ? 'kennels' : p, got.length || q.pups ? who : who.filter(o => o !== p));
  }
  // The houses inside the walls, all done, or as many as they had the light for
  function swept(e) {
    sound.play(e.left ? 'door' : 'good', { near: .5 }); draw(true); if (athome()) drawHome(); const all_ = e.n > 1 ? 'every one of them' : 'the last one', w = faces(e.who), num = n => COUNT[n]?.toLowerCase() || n;
    note(e.left ? e.dusk ? 'It’s getting dark' : e.n ? e.left < e.n ? 'Nearly all of them' : 'Some of them are checked' : `${They(w)} couldn’t get in` : 'Every building is checked', `<p>${e.left ? `${e.n ? `${Theyve(w)} checked ${num(e.n)}.` : `${They(w)} didn’t get into any of them.`} There ${e.left === 1 ? 'is one' : `are ${num(e.left)}`} left${e.dusk ? `, and ${Theyve(w).toLowerCase()} stopped for the night` : e.left === 1 ? ', with a cross on the door because there’s something inside' : ', with crosses on the doors because there’s something inside'}.` : `${Theyve(w)} been through ${all_}, and there’s nothing left behind the barricades that could get out at night.`}</p>${e.got.length ? `<p class="also">${They(w)} picked up a few things on the way round</p><ul class="goods land">${e.got.map(([k, v]) => good(k, '+' + v)).join('')}</ul>` : ''}${e.n || !e.left ? `<p class="also">You can take over any building ${Theyve(w).toLowerCase()} checked without having to search it.</p>` : ''}`, [['Good', go]], sim.clock(g.t), 'closed', faces(e.who));
  }
  function fitted(e) { const b = H.held(g, e.id); if (!b) return go(); sound.play('good', { near: .6 }); draw(true); if (athome()) drawHome(); note(H.JOB[e.job][0], `<p>${H.together(g, e.job) || H.does(b, e.job)}.</p>`, [['Good', go]], b === g.base ? 'The spare room' : esc(b.title), H.JOB[e.job][3], e.who.map(id => sim.member(g, id)).filter(Boolean)); }
  function back(e) {                                                 // they're in, and here's what they've got
    const who = e.who.map(id => sim.member(g, id)).filter(Boolean), n = Object.values(e.bag).reduce((a, b) => a + b, 0), free_ = who.filter(q => e.freed?.includes(q.name)), ours = who.filter(q => q.id !== e.new && !free_.includes(q)), p = e.hurt && !e.lost ? [...ours].sort((a, b) => a.hp - b.hp)[0] || who[0] : ours[Math.floor(Math.random() * ours.length)] || who[0], x = e.news || g.errand?.after; if (g.errand?.after) g.errand.after = null; if (!who.length) return go(); draw(true); shown = ''; dock();
    const up = [['food', 'Food'], ['water', 'Water']].filter(([k]) => e.bag[k]).map(([k, l]) => { const was = Math.max(0, sim.days({ ...g, stock: { ...g.stock, [k]: g.stock[k] - e.bag[k] } }, k)).toFixed(1), is = sim.days(g, k).toFixed(1); return was === is ? '' : `<div><dt>${l}</dt><dd>${was} → ${is} <small>days</small></dd></div>`; }).join(''); sound.play(e.lost ? 'thud' : n ? 'good' : 'door', { near: .6 });
    if (e.ran) return note(`${esc(who[0].name)}’s back, alone`, `<p class="line">${esc(say('ranhome'))}</p>`, [['Carry on', go]], `${esc(who[0].name)}, ${sim.clock(g.t)}`, who[0]);
    const plain = !e.lost && !e.left && !e.new, f = (...more) => true_of(ours.length ? ours : who, ...more), sub = `${esc(p.name)}, ${sim.clock(g.t)}`, They_re = who.length > 1 ? 'They’re back' : `${esc(who[0].name)}’s back`, short_ = e.short ? `<p>${esc(e.short)}</p>` : '', still = q => `There ${q.left === 1 ? 'is still one' : `are still ${many(q.left)}`} of them there.`;
    if (e.cleared && plain && !x) { const q = e.cleared; return note(q.left ? `${esc(big(q.st))} isn’t clear yet` : q.part ? `Part of ${esc(q.st)} is clear` : `${esc(big(q.st))} is clear`, `<p class="line">${esc(say(e.hurt ? 'bloody' : q.left ? q.n ? 'mopsome' : 'mopnot' : q.n ? 'mopped' : 'mopnone', { st: q.st, f: f(q.part && 'part', q.why === 'dark' ? 'late' : q.why) }))}</p>${q.left ? `<p>${still(q)}</p>` : ''}${short_}${q.n ? `<dl class="sum"><div><dt>Killed</dt><dd>${q.n}</dd></div></dl>` : ''}`, [['Good', go]], sub, p, who); }
    if (e.looked && !n && plain && !e.hurt && !e.find) {
      const q = e.looked, been = Object.keys(g.places).some(id => Math.hypot(Math.floor(id / 65536) - q.x, id % 65536 - q.y) < 90), far = net.edges.some(o => o.name && o.name === q.st && o.p.some((v, i) => i % 2 === 0 && Math.hypot(v - q.x, o.p[i + 1] - q.y) > 350)), any = lot_(q.x, q.y, 120).n || spotted(g).some(o => Math.hypot(o.x - q.x, o.y - q.y) < 200);
      fly(ll([q.x, q.y]), 15.4, { top: 60, left: 0, right: 0, bottom: innerHeight * .4 }); return note(q.st ? `We’ve seen ${esc(q.st)}` : 'We’ve seen it', `<p class="line">${esc(say('looked', { f: f(far && 'far', q.f?.includes('shops') && !been && 'untouched', any ? 'some' : 'clear') }))}</p>${short_}`, [['Good', go]], sub, p, who);
    }
    if (e.hunted && plain && !e.find) return hunted(e, who, p, up, n);
    if (plain && !n && !e.find && !e.hurt && !e.miss && !x && !free_.length && (e.none || e.visit)) return note(e.none === 'called' || e.none === 'turned' ? `${They_re} early` : They_re, `<p class="line">${esc(say(e.after ? 'followed' : e.none ? { called: 'called', turned: 'turned_' }[e.none] || 'dropped' : 'talked', { f: f() }))}</p>${e.visit ? `<p>${Theyve(who)} been to see ${esc(e.visit.n || 'whoever’s living there')}.</p>` : ''}${short_}`, [['Good', go]], sub, p, who);
    const miss = !e.lost && e.miss, dead_ = (e.died || []).map(d => sim.member(g, d.id)).filter(Boolean), new_ = e.new && sim.member(g, e.new), all_ = sim.living(g).length, days_ = (e.bag.food || 0) / (sim.need(g).food || 1), quiet = !e.after && !e.fought && !outside(g).length;
    const what = e.lost ? 'lost' : e.left ? 'left' : free_.length ? 'freed' : new_ ? 'brought' : miss ? miss.ran ? 'ran' : miss.left ? 'notyet' : 'emptied' : e.hurt ? 'bloody' : e.after ? 'followed' : outside(g).length ? 'atdoor_' : e.visit ? 'talked' : n < 4 && !e.find ? 'thin' : e.bag.food >= 5 && days_ > .7 && Math.random() < .5 ? 'dinner' : e.near ? 'backnear' : g.zone ? 'backwall' : 'back';
    const facts = f(e.died?.some(d => L.teeth(d.how)) && 'theirs', (e.lost ? dead_.length !== 1 : e.left?.length > 1) && 'many', miss && miss.left === 1 && 'nearly', miss && miss.ran > 3 && 'lot', miss && !miss.left && 'done', n > 0 && 'some', e.bare && 'bare', days_ >= 2.5 && 'days', quiet && 'quiet', e.fought && 'fought', e.left && (g.missing || []).some(m => m.end === 'held' && e.left.includes(m.p.name)) && 'seized', all_ > 1 && 'us', S.worse(g) && 'more', n > 7 && 'bags');
    note(e.lost ? dead_.length ? `${They_re}, without ${esc(sim.sentence(dead_.map(p => p.name)))}` : 'They’re back. Not all of them' : e.left ? `${They_re}. ${esc(sim.sentence(e.left))} ${e.left.length > 1 ? 'aren’t' : 'isn’t'}` : free_.length ? `${esc(sim.sentence(free_.map(q => q.name)))} ${free_.length > 1 ? 'are' : 'is'} home` : miss ? miss.ran ? `${They(who)} lost ${esc(miss.title)}` : 'Not ours yet' : new_ ? `And ${esc(new_.name)} makes ${COUNT[all_]?.toLowerCase() || all_}` : n || e.find || e.visit ? They_re : 'Back, with nothing', `<p class="line">${esc(say(what, { p: dead_[0] || e.left?.[0] || free_[0] || new_ || '', f: facts }))}</p>${miss ? `<p>${miss.ran ? `Something heard ${who.length > 1 ? 'them' : him(who[0])}. ${big(many(miss.ran))} of them came up the road, and they’re in there now.` : miss.left ? `${miss.left === 1 ? 'One room' : `${COUNT[miss.left] || miss.left} rooms`} still to clear in ${esc(miss.title)}. The clear ones stay clear.` : `${esc(big(miss.title))} ${H.isare(miss.title)} clear. Nobody stayed to shut the door.`}</p>` : ''}${e.cleared ? `<p>${esc(big(e.cleared.st))} ${e.cleared.left ? `isn’t clear yet. ${still(e.cleared)}` : 'is clear.'}</p>` : ''}${short_}${n || e.find ? `<ul class="goods land">${Object.entries(e.bag).map(([k, v]) => good(k, '+' + v)).join('')}${e.find ? `<li><span class="got">${KIT[e.find]}</span></li>` : ''}</ul>` : ''}${up ? `<dl class="sum">${up}</dl>` : ''}${new_ ? `<p>${esc(new_.name)} is in the kitchen, ${g.stock.food >= 1 ? 'having something to eat' : 'sitting down'}.</p>` : ''}${x ? `<p>${esc(x)}</p>` : ''}`, [[e.after ? 'Shut the door' : e.near || g.zone ? n ? 'Put it away' : 'Good' : 'Shut the door', () => { go(); }]], sub, p, who);
  }
  function closed(e) {
    if (!g.zone) return go(); open(null); M.pick(null); hint(); party = true; held = ''; const ways = g.zone.ways.map(w => [Math.hypot(w[0][0] - g.base.x, w[0][1] - g.base.y), w.map(ll)]).sort((a, b) => a[0] - b[0]).map(w => w[1]), still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(), last = -1;
    M.zone([], []); M.bars(g.walls.flatMap(planks)); frame(g.zone.ways.flat(), null); sound.play('hammer', { near: .5 }); sound.play('bells', { near: .75, late: .7 }); let n = -1;
    const sweep = now => { if (!g?.zone) { party = false; return; } const k = still ? 1 : Math.max(0, Math.min(1, (now - t0 - 650) / 1500)), m = Math.ceil(ways.length * k); if (m !== n) { n = m; M.zone(ways.slice(0, m), k === 1 ? g.zone.ids : null); } if (k < 1) return requestAnimationFrame(sweep); setTimeout(done, still ? 300 : 1100); };
    const done = () => { party = false; if (!g) return; draw(true); const st = e.names.map(esc);
      note(e.first ? `${st[0] || 'The street'} is yours` : e.again ? 'Shut again' : 'The barricades have moved out', `<p>${e.first ? `Every way into ${st[0] || 'the street'} is blocked off.${e.dead ? '' : ' The dead can’t get to the house without coming through a barricade.'}` : e.again ? 'It’s all blocked off again.' : e.n > e.before ? `There ${e.n - e.before === 1 ? 'is one more building' : `are ${e.n - e.before} more buildings`} behind them now.` : 'There aren’t any more buildings behind them, but there’s more of the road.'}</p>${e.dead ? '<p>Some of them have been shut in here with us, though. It isn’t safe to walk about until the road’s clear.</p>' : ''}<dl class="sum"><div><dt>Buildings inside</dt><dd>${e.n}</dd></div>${H.unchecked(g).length ? `<div><dt>Not looked in yet</dt><dd>${H.unchecked(g).length}</dd></div>` : ''}${e.dead ? '' : `<div><dt>Barricades</dt><dd>${e.walls}</dd></div>`}</dl>`, e.dead ? [['Clear the road', roads], ['Not yet', go, '', true]] : [['Carry on', go]], sim.clock(g.t), 'closed', sim.living(g).slice(0, 4)); };
    requestAnimationFrame(sweep);
  }
  // Another building. You see it change colour, with a thump, before anybody talks about it
  function taken(e) {
    const b = H.held(g, e.id); if (!b) return go(); open(null); M.pick(null); hint(); party = true; held = flown = ''; M.held(owned(b)); fly(ll([b.x, b.y]), Math.max(map.getZoom(), 17), { top: 90, left: 0, right: 0, bottom: Math.min(innerHeight * .4, 260) }); const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { if (!g) return; party = false; draw(true); sound.play('thud', { near: .8 }); sound.play('bells', { near: .5, late: .15 }); M.ripple(ll([b.x, b.y]), 230); setTimeout(() => g && settled(e, b), still ? 300 : 1100); }, still ? 0 : 750);
  }
  function settled(e, b) {
    const cost = H.price1(g, b), have = Math.floor(g.stock.materials), s = [...new Set([H.own(b), ...H.suits(b)])].filter(Boolean), can = !b.job ? [...s.filter(j => !H.doing(g, j)), ...Town.waiting(g), ...['kitchen', 'infirmary', 'beds', 'workshop'].filter(j => !s.includes(j) && !H.doing(g, j)), ...s.filter(j => H.doing(g, j))].filter((j, i, a) => a.indexOf(j) === i && H.fits(b, j)).slice(0, 3) : [], who = e.who.map(id => sim.member(g, id)).filter(Boolean), n = H.all(g).length;
    note(`${esc(big(H.spoken(b)))} ${H.isare(H.spoken(b))} ${e.again ? 'ours again' : 'ours'}`, `<p>${e.easy ? 'It had already been checked, so there was nothing to clear out. That' : e.rooms > 1 ? `All ${COUNT[e.rooms]?.toLowerCase() || e.rooms} rooms are clear, and that` : 'It’s clear, and that'} makes ${COUNT[n]?.toLowerCase() || n} building${n > 1 ? 's' : ''}. ${H.enclosed(g, b.id) ? 'It’s behind the barricades, so nothing should get in at night.' : `${g.zone ? 'It’s outside the barricades, though' : 'There’s only a barred door on it, though'}. Something could get in at night. That’s a lot less likely once it’s boarded up.`}</p>${e.got.length || e.find ? `<p class="also">What was left in it</p><ul class="goods land">${e.got.map(([k, v]) => good(k, '+' + v)).join('')}${e.find ? `<li><span class="got">${KIT[e.find]}</span></li>` : ''}</ul>` : ''}${e.big ? `<p>${esc(big(FOUND[e.big].the))} can stay where ${FOUND[e.big].many ? 'they are' : 'it is'}. ${esc(H.does(b, e.big))}.</p>` : b.job ? `<p>The ${H.JOB[b.job][0].toLowerCase()}’s as we left it.</p>` : can.length ? `<h3>What’s it for?</h3><p class="price${have < cost ? ' bad' : ''}">${thing('materials')}<span>${cost} materials and a few hours. ${have < cost ? `We’ve got ${have}, so they’ll ${have ? 'finish' : 'start'} when there’s more.` : `We’ve got ${have}.`}</span></p>` : ''}`, [...can.map(j => [H.JOB[j][0], () => { H.fitOut(g, b, j); keep(); hint(told_('fit' + b.id)); draw(true); go(); }, H.adds(g, b, j)]), [can.length ? 'Decide later' : 'Good', go]], sim.clock(g.t), 'ours', who);
  }
  // Nobody just stops being there
  function faded(e) {
    const p = sim.member(g, e.id); if (!p) return go(); draw(true); told = g.log.length; const n = Math.max(1, sim.day(g.t) - sim.day(p.from || 0) + 1), rest = sim.living(g).length > 0, H_ = He(p), by_ = e.by && known_(e.by), there = by_ ? ` ${by_.name} was with ${him(p)}.` : e.out ? e.at ? e.alone ? ` There was nobody with ${him(p)}.` : ` It was ${e.at}.` : '' : e.shut ? ` ${H_} was in the box room, with nobody there.` : e.by === 0 && rest && sim.home(g).some(q => !q.shut) ? ' Everybody else was asleep.' : '';
    const text = e.how === 'thirst' ? `There wasn’t enough water.${rest ? ` ${H_} kept saying somebody else should have it.` : ''}${there}` : e.how === 'hunger' ? `There wasn’t enough to eat.${rest ? ` ${H_} kept saying ${he(p)} wasn’t hungry.` : ''}${there}` : e.how === 'a fever' ? `The fever went up, and it kept going up.${there}` : e.how === 'a bite' ? `${H_}’d been bitten, ${e.told ? 'and everybody knew it was coming' : 'and hadn’t told anyone'}. It killed ${him(p)}${e.at ? ` ${e.at}` : ''}.${e.alone ? ` There was nobody with ${him(p)}.` : e.out ? ` The others made sure ${he(p)} wouldn’t get up again.` : by_ ? ` ${by_.name} was with ${him(p)}.` : ''}` : `The wound never closed.${there}`; sound.play('door', { near: .3 });
    note(`${esc(p.name)} died${sim.dark(g.t) ? ' in the night' : ''}`, `<p>${esc(text)}</p><p>${n < 2 ? `${H_}’d only been with us a day.` : `${COUNT[n] || n} days with us${p.from ? '' : ', from the first morning'}.`} ${esc(L.parting(g, p))}</p>`, [['Say goodbye', go]], sim.clock(g.t), p);
  }
  // Something's got into a place of yours. It can be got back
  function gotin(e) {
    const b = H.world.near.find(b => b.id === e.id), p = sim.home(g).find(p => p.skill === 'fight') || sim.home(g)[0] || sim.living(g)[0]; draw(true); sound.play('groan', { near: .5 }); fly(ll([e.x, e.y]), Math.max(map.getZoom(), 16.5), { top: 60, bottom: Math.min(innerHeight * .55, 380), left: 0, right: 0 });
    note(`They’ve got into ${esc(b ? H.spoken(b) : e.title)}`, `<p>The door’s open, and they’re inside. Clear it out and it’s ours again${e.job ? `, ${H.JOB[e.job][0].toLowerCase()} and all` : ''}.</p>`, [...(b ? [['Go and get it back', () => { open(null); addStop(b, true); }]] : []), ['Leave it for now', go, '', true]], `${esc(p.name)}, ${sim.clock(g.t)}`, 'ajar', [p]);
  }

  /* Barricades: one street at a time. Ghosts are where they'd go; tap one, or tap any street */
  const some = (g_, want, size) => { const r = ring(g_.base, { size, walls: g_.walls, want: [...g_.held.map(b => [b.x, b.y]), ...want] }); return r && !r.zone.open ? { ...r, ids: H.shutIn(r.zone).map(b => b.id) } : null; };
  function first() { let best = null, cost = 1e9; for (const size of [12, 30, 60, 100]) { const r = some(g, [], size); if (r && r.ids.length >= 4 && H.price(g, r.add) < cost - 3) { best = r; cost = H.price(g, r.add); } } return best || some(g, [], 150); }
  function plot() {
    if (!rm.push) return g.zone ? { add: [], ids: g.zone.ids, zone: null } : first(); const w = H.wall(g, rm.push); if (!w) return null; const had = g.zone?.ids.length || 0;
    let best = null, least = 1e9; for (let i = 0; i < 7; i++) { const p = H.beyond(g, w, i); if (!p || Math.hypot(p[0] - g.base.x, p[1] - g.base.y) > 540) break; const r = some(g, [p], 12), n = r ? r.ids.length - had : 0, score = r && r.add.length + n / 25; if (r?.add.length && n >= 3 && score < least) { best = r; least = score; } } return best;
  }
  function openRing(push) { if (!g || !ground) return; plan = null; rm = { push: +push || 0, r: null }; M.pick(null); M.runs([]); replot(true); }
  function replot(fit) { const r = plot(); if (!r && rm.push) { rm.push = 0; replot(fit); return hint('That one can’t go any further out.'); } if (!r && !g.walls.length) { rm = null; return hint('The roads round here can’t be blocked off.'); } rm.r = r; showRing(fit); }
  function showRing(fit) {
    const { r, push } = rm, add = r?.add || [], todo = H.unfinished(g), cost = H.price(g, todo) + H.price(g, add), have = Math.floor(g.stock.materials), p = sim.home(g).find(p => p.skill === 'build') || sim.living(g)[0], st = r?.zone ? H.names(r.zone)[0] : g.zone?.name, n = (r?.ids.length || 0) - (g.zone?.ids.length || 0), reach = (() => { let m = have, k = 0; for (const w of [...H.line(g), ...add]) { m -= H.price(g, [w]); if (m < 0) break; k++; } return k; })(), num = (k, w) => `${COUNT[k] || k} ${w}${k > 1 ? 's' : ''}`;
    const text = push ? `${num(add.length, 'more barricade')} and we’ve got ${n === 1 ? 'one more building' : `${n} more buildings`}.` : g.zone ? todo.length ? `${num(todo.length, 'gap')} to fill.` : 'The road’s all blocked off. Which barricade do we move out?' : add.length ? g.walls.length ? `${COUNT[add.length] || add.length} more, and that’s ${st || 'the street'} shut.` : `${num(add.length, 'barricade')}, and none of them can get into ${st || 'the street'}.` : `That’s all of it.${r?.ids.length ? ` ${r.ids.length === 1 ? 'There’ll be one building' : `There’ll be ${r.ids.length} buildings`} inside, once they’re up.` : ''}`;
    patch($('#ring'), `<div class="saying">${face(p)}<div class="bub"><b>${esc(p.name)}</b><p>${esc(text)}</p></div></div>${cost ? `<p class="price${have < cost ? ' bad' : ''}">${thing('materials')}<span>${have >= cost ? `Takes <b>${cost}</b> materials. We’ve got <b>${have}</b>.` : `Takes <b>${cost}</b> materials. We’ve got <b>${have}</b>: ${reach < 1 ? 'not enough for one yet, but they’ll make a start' : `enough for ${reach === 1 ? 'the first' : `the first ${(COUNT[reach] || reach + '').toLowerCase()}`}`}.`}</span></p>` : ''}
      <footer><div class="pair"><button class="go plain" data-done>${push ? 'Leave it' : 'Done'}</button>${add.length ? `<button class="go" data-build>${add.length > 1 ? `Build all ${COUNT[add.length]?.toLowerCase() || add.length}` : 'Build it'}</button>` : todo.length ? '<button class="go" data-start>Get building</button>' : ''}</div></footer>`);
    open('#ring'); const z = r?.zone && !r.zone.open ? r.zone.parts.map(([id, a, b]) => stretch(id, a, b).map(ll)) : g.zone ? g.zone.ways.map(w => w.map(ll)) : []; M.zone(z, r?.ids || []); M.bars([...g.walls.flatMap(planks), ...add.map(w => plank(w, 0))]); tags();
    if (fit) frame([...(push ? [H.wall(g, push)] : r?.use?.length ? r.use : g.walls), ...add].filter(Boolean).flatMap(w => [w.a, w.b]), '#ring');
  }
  // Each barricade wears its progress: a gap, a pie filling up, then a solid tick
  const out_ = w => { const a = map.project(ll([g.base.x, g.base.y])), b = map.project(ll(w.at)); return Math.round(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI); };
  let ups = null;                                                    // when each barricade was finished, so there's a tick for a moment and then only the barricade
  function tags() {
    const was = ups, clock_ = performance.now(); ups = new Map(); if (g) { for (const w of g.walls) if (w.made >= 1) { const k = `${g.seed} ${w.id} ${w.lvl}`; ups.set(k, was ? was.get(k) ?? clock_ : 0); if (was && !was.has(k)) setTimeout(() => ground_(true), 3400); } } const fresh_ = w => { const t = ups.get(`${g.seed} ${w.id} ${w.lvl}`); return t && clock_ - t < 3300; };
    const list = []; if (g && !party) { const now = H.next(g), job = J.find(g, 'wall'), stop = job && J.stopped(g, job), line = H.line(g), SAY = { materials: 'No materials', night: 'From 06:30', out: 'Nobody’s in', quiet: 'Keeping quiet', hold: 'On hold', tired: 'All worn out', hurt: 'Nobody’s fit', spook: 'Chased off', busy: 'All busy', after: 'Waiting', told: 'All resting', off: 'Day off', strike: 'Won’t go out', road: 'Clearing the road', table: 'Having dinner' };
      for (const w of g.walls) {
        const up = w.made >= 1, hp = w.hp / H.TOUGH[w.lvl], pc = Math.round(w.made * 100), name = H.street(w), n = line.indexOf(w); if (rm && !up && !(w.made > 0)) { list.push({ id: w.id, at: ll(w.at), name: `Leave out ${name}`, cls: 'put', html: '<b></b>' }); continue; }
        if (up) { const push = rm && g.zone && !rm.push, bad = hp < .6; if (push || bad && !rm || fresh_(w) && !rm) list.push({ id: w.id, at: ll(w.at), name: `${name}, ${bad ? 'damaged' : 'finished'}`, cls: push ? 'up push' : bad ? 'up bad' : 'up fresh', html: push ? `<svg viewBox="0 0 24 24" style="rotate:${out_(w)}deg"><path d="M4 12h15M13 6l6 6-6 6"/></svg>` : bad ? `<b>Damaged</b>` : '<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg>' }); }
        else { const mine = now === w, words = !mine ? `${pc ? `${pc}%, ` : ''}${['next', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'][n - 1] || 'later'}` : stop ? SAY[stop.why] : pc ? `${pc}% up` : 'Started'; list.push({ id: w.id, at: ll(w.at), post: true, name: `${name}, ${pc} per cent built. ${words}`, cls: `sign${mine ? stop ? stop.calm ? '' : ' bad' : ' busy' : ' later'}`, html: `<span><b>${words}</b>${mine && pc ? `<u><u style="width:${pc}%"></u></u>` : ''}</span><i></i>` }); }
      }
      if (rm) rm.r?.add.forEach((w, i) => list.push({ id: -1 - i - Math.round(w.at[0]) * 1e3, at: ll(w.at), name: `Block ${H.street(w)}`, cls: 'ghost', html: `<b>+</b>`, w })); }
    M.badges(list, id => { const q = list.find(b => b.id === id); if (!q) return; if (q.w) { H.put(g, q.w); if (!g.order?.includes('wall')) J.first(g, 'wall'); sound.play('hammer', { near: .4 }); rm.push && rm.r.add.length === 1 && (rm.push = 0); keep(); return replot(); } if (!rm) return bar(id); const w = H.wall(g, id); if (w.made >= 1 && g.zone) { rm.push = rm.push === id ? 0 : id; return replot(true); } if (w.made > 0) return hint(`${big(H.street(w))}, ${Math.round(w.made * 100)}% built.`); g.walls = g.walls.filter(o => o !== w); keep(); replot(); });
  }
  $('#ring').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !rm) return; if ('done' in b.dataset) { if (rm.push) { rm.push = 0; return replot(true); } const left = g.walls.length && !!H.next(g); rm = null; keep(); close(); draw(true); if (left) hint(told_('wall')); return; }
    if ('build' in b.dataset) for (const w of rm.r.add) H.put(g, w); rm = null; J.first(g, 'wall'); sound.play('hammer', { near: .6 }); keep(); close(); draw(true); hint(told_('wall')); if (!speed) speed = 1; go();
  });
  map.on('rotateend', () => rm && tags());
  // What's come of asking: who's on it, or why nobody is
  const told_ = id => { const j = g && J.find(g, id), q = j && J.going(g, j); return !q ? '' : q.stop ? `${j.name}: ${low_(q.stop.text)}` : q.say; }, low_ = t => g.people.some(p => t.startsWith(p.name)) ? t : t[0].toLowerCase() + t.slice(1);
  function tap([x, y]) {                                             // a barricade wherever you like
    if (!rm) { const id = g && !plan && map.getZoom() > 15.8 && stage.at(x, y); if (!id) return false; tab = 'people'; from = 'people'; looking = id; showHome(); go(); return true; } if (Math.hypot(x - g.base.x, y - g.base.y) > 540) { hint('That’s too far to carry timber.'); return true; }
    if (g.walls.some(w => Math.hypot(w.at[0] - x, w.at[1] - y) < 16)) return true; const near_ = rm.r?.add.find(w => Math.hypot(w.at[0] - x, w.at[1] - y) < 22), s = snap(x, y), w = near_ || s && across(s.id, s.along); if (!w || Math.hypot(w.at[0] - x, w.at[1] - y) > 40) return true; H.put(g, w); if (!g.order?.includes('wall')) J.first(g, 'wall'); sound.play('hammer', { near: .4 }); rm.push = 0; keep(); replot(); return true;
  }
  function bar(id) {                                                 // one you've built, or mean to
    const w = g && H.wall(g, id); if (!w || plan) return false; const raising = w.made >= 1 && w.want > w.lvl; const up = w.made >= 1, s = Math.max(1, Math.ceil(w.hp / H.TOUGH[w.lvl] * 5)), more = Math.ceil(H.price(g, [{ cls: w.cls, made: 0 }]) * 1.2), back = H.refund(w), j = J.find(g, 'wall'), q = j && J.going(g, j), n = J.queue(g, w), now = H.next(g) === w, hurt = up && w.hp < H.TOUGH[w.lvl] * .97, on = H.next(g), frail = w.low && w.low.left < .45 && w.lvl < 3;
    const say = up && !hurt && !(w.want > w.lvl) ? '' : now ? q.stop ? q.stop.why === 'materials' ? `No materials left. This one needs ${Math.max(1, Math.ceil(H.price(g, [w]) - g.stock.materials))} more.` : q.stop.text : `${q.say} ${q.more.replace(/^[^.]*up\. (This one: )?/, '').replace(/^./, c => c.toUpperCase())}` : n > 0 ? `${big(['', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] || 'a long way down')} in line, after ${H.street(on) === H.street(w) ? 'another one here' : H.street(on)}.` : 'They’ll get to it after the others.';
    patch($('#card'), `<header><h2>${esc(big(H.street(w)))}</h2><button class="x" data-close aria-label="Close"></button><p class="sub">${up ? H.made(w) : w.made > 0 ? `${Math.round(w.made * 100)}% built` : 'Not started'}</p></header><div class="body">${w.made > 0 && !up || raising && w.up > .01 ? `<i class="fillbar wide"><i style="width:${(raising ? w.up || 0 : w.made) * 100}%"></i></i>` : ''}${say ? `<p class="verdict${now && q.stop && !q.stop.calm ? ' bad' : ''}">${esc(say)}</p>` : ''}<dl class="marks">${up ? `<div><dt>Strength</dt><dd>${boxes(s)}<span>${['One good shove', 'Going', 'Knocked about', 'Holding', 'Sound'][s - 1]}</span></dd></div>` : `<div><dt>Materials</dt><dd class="one${g.stock.materials < 1 ? ' bad' : ''}">Takes ${H.price(g, [w])}. We’ve got ${Math.floor(g.stock.materials)}</dd></div>`}${up && w.want > w.lvl ? `<div><dt>Next</dt><dd class="one">${H.LEVEL[w.want]}</dd></div>` : ''}</dl></div>
      <footer>${now && q?.stop?.fix ? fix_(q.stop, 'wall') : ''}${up && g.zone ? `<button class="go push${frail || raising ? ' plain' : ''}" data-bar="push">Push it out</button>` : ''}<div class="pair">${!up && !now ? '<button class="go" data-bar="first">Build this one first</button>' : !up || hurt || raising ? '<button class="go plain" data-bar="who">Who’s on it?</button>' : w.lvl < 3 ? `<button class="go${frail || !g.zone ? '' : ' plain'}" data-bar="up">Make it stronger<small>${sim.wood(more)}</small></button>` : ''}<button class="go plain" data-bar="off">${w.made > 0 ? `Take it down${back ? `<small>${sim.wood(back)} back</small>` : ''}` : 'Leave it out'}</button></div></footer>`);
    M.pick(null); open('#card'); fly(ll(w.at), Math.max(map.getZoom(), 16.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
    $('#card').querySelector('footer').onclick = e => { const d = e.target.closest('[data-bar]')?.dataset.bar; if (!d) return; if (d === 'push') return openRing(w.id); if (d === 'who') return openJob('wall'); if (d === 'first') { for (const o of g.walls) delete o.first; w.first = true; J.first(g, 'wall'); keep(); draw(true); return bar(id); } if (d === 'up') { w.want = w.lvl + 1; delete w.low; J.first(g, 'wall'); sound.play('hammer', { near: .5 }); speed ||= 1; keep(); draw(true); bar(id); return go(); } const n = H.remove(g, w); keep(); close(); draw(true); hint(n ? `${sim.wood(n)} back.` : ''); };
    return true;
  }
  // What it's for, on the card for somewhere that's yours
  const uses = b => { const j = b.work && J.find(g, 'fit' + b.id), q = j && J.going(g, j), c = H.price1(g, b); return `<p class="verdict${q?.stop && !q.stop.calm ? ' bad' : ''}">${j ? esc(q.say || `${H.JOB[b.work.job][0]}: ${low_(q.stop.text)}`) : b.job ? `${H.JOB[b.job][0]}. ${H.together(g, b.job) || H.does(b, b.job)}.` : 'Empty. It could be useful.'}</p>${j ? `<i class="fillbar wide"><i style="width:${b.work.made * 100}%"></i></i>${q.more ? `<p class="also">${esc(q.more)}</p>` : ''}${q.stop?.fix ? fix_(q.stop, j.id) : ''}` : ''}<button class="go plain" data-make="${b.id}">${j || b.job ? 'Make it something else' : 'Make something of it'}${j ? '' : `<small>${c} material${c > 1 ? 's' : ''}. We’ve got ${Math.floor(g.stock.materials)}</small>`}</button>`; };
  const fix_ = (s, id) => `<button class="go fix" data-fix="${s.fix}" data-id="${id}">${s.act}${s.small ? `<small>${s.small}</small>` : ''}</button>`;
  function makeOf(id) { making = id; tab = 'make'; showHome(); }
  function putIn(k) { putting = k; tab = 'place'; showHome(); go(); }
  function openJob(id) { job = id; tab = 'job'; showHome(); go(); }
  // Say what changed, where they're looking: who's moved, what they've left, and take them to it
  function moved(id, go_) {
    const was = new Map(sim.home(g).map(p => [p.id, J.busyat(g, p)])); go_(); keep(); const j = J.find(g, id), who = J.hands(g, id), new_ = who.filter(p => was.get(p.id) !== J.busyat(g, p)), p = new_[0] || who[0], old = p && was.get(p.id), s = j && J.stopped(g, j);
    moved_ = { until: performance.now() + 7000, text: s ? `${j.name}: ${s.why === 'after' || s.why === 'busy' ? 'still waiting' : 'not yet'}. ${s.text}` : !p ? `${j?.name || 'That'} is next.` : new_.length ? `${p.name}’s on it now${/^Resting|^Asleep/.test(old) ? ', yawning' : old === 'Boiling water' ? ', and off the stove' : old === 'On watch' ? ', and off watch' : ''}.${speed ? '' : ` Press play and ${they(new_)}’ll start.`}` : `Top of the list. ${sim.member(g, p.id).name}’s already on it.` };
    sound.play(s ? 'grab' : 'hammer', { near: .5 }); if (tab !== 'job') tab = 'jobs'; drawHome(); draw(true); $('#home .body')?.scrollTo({ top: 0 });
  }
  let moved_ = null;
  // Whatever would get it moving again
  function mend(f, id) {
    if (f === 'first' || f === 'rouse' || f === 'go' || f === 'late') return moved(id, () => f === 'late' ? J.late(g, id) : f === 'go' ? J.pause(g, id, false) : f === 'rouse' ? J.rouse(g, id) : J.first(g, id));
 if (f === 'hold') { J.pause(g, id, true); if (id === 'boil') g.boil = false; keep(); return drawHome(); }
    if (f === 'work') { Mo.work(g); J.share(g); keep(); return drawHome(); }
    if (f === 'materials' || f === 'fuel') return find_(f); if (f === 'who') return openJob(id); if (f === 'thick') return moved('board', () => { g.thick = true; J.first(g, 'board'); });
    if (f === 'loose' && H.canRush(g)) { goback ||= athome(); close(); sim.demand(g, 'clearout', null); return go(); }
    if (f === 'loose') { if (H.house(g)) return moved('sweep', () => J.first(g, 'sweep')); if (H.unfinished(g).length) return hint('Not till the barricades are up. It’d only let more in.'); return hint('What’s left is marked with a cross. They’ll go back to it in a day or two.'); }
    if (f === 'hunt') { const q = Hu.best(g, H.world.greens) || Hu.best(g, H.world.greens, 2600); close(); return q ? park(q) : hint('There’s nothing left to hunt anywhere near here. Give it a few days.'); }
    if (f === 'boil') { g.boil = true; J.pause(g, 'boil', false); keep(); return drawHome(); } if (f === 'ring') { close(); return openRing(); } if (f === 'outside') { const q = outside(g)[0]; close(); return q ? eye(q) : go(); }
    if (f === 'out') { const k = ['water', 'food'].sort((a, b) => sim.days(g, a) - sim.days(g, b))[0]; return find_(sim.days(g, k) < 5 ? k : 'materials'); }
  }
  // Somewhere that would have some, opened up on the map
  function find_(k) { const b = seek(g, k, H.world.near, .6); if (!b) return hint(`Nowhere near looks likely for ${LABEL[k].toLowerCase()}. Try further out on the map.`); close(); visit(b.id); setTimeout(() => hint(`${big(H.spoken(b))} should have some ${LABEL[k].toLowerCase()}.`), 400); }
  const use = d => { const b = H.held(g, +d.b); H.fitOut(g, b, d.job); sound.play('hammer', { near: .4 }); keep(); draw(true); dock(); if (b.work) { job = 'fit' + b.id; tab = 'job'; if (!speed) speed = 1; } else tab = 'jobs'; };

  /* The end */
  function ended() {
    const n = sim.day(g.t), best = Math.max(state.best || 0, n), was = state.best || 0; save({ best }); open(null);
    note('Nobody left', `<p>${esc(g.base.title)} was yours for ${n} day${n > 1 ? 's' : ''}.</p><ul class="crew">${g.people.map(p => `<li>${face(p)}<b>${esc(p.name)}</b><span>Day ${sim.day(p.dead.t)}. ${esc(big(sim.died(p.dead.how)))}.</span></li>`).join('')}</ul>${was ? `<p>${n > was ? `Your longest yet. It was ${was}.` : `Your longest is ${best} day${best === 1 ? '' : 's'}.`}</p>` : ''}`, [['Start again', reset]], '', 'end');
  }
  function reset() { g = null; speed = 0; plan = null; rm = null; ground = false; save({ game: null }); M.base(null); shown = ''; draw(); dock(); close(); }

  /* A building, once there's a game on */
  const minutes = (len, mode = 'quiet') => sim.mins(len / ({ quiet: 55, fast: 85 })[mode]);
  let murk = null; const dark_ = ([x, y]) => { if (!g || rm || g.ask) return; if (ground && inpark([x, y])) return park(inpark([x, y])); const b = { id: Math.round(x) * 65536 + Math.round(y), x, y, kind: 'home', title: 'Have a look round', what: '', street: '', area: 60, floors: 1, cover: 3, look: true }; M.pin(ll([x, y])); patch($('#card'), card(b)); open('#card'); distance(b); };
  function card(b) {
    const mine = g && H.held(g, b.id); if (mine) return `${banner(art(b), esc(b.title), 'Yours')}<div class="body"><dl class="marks"><div><dt>At night</dt><dd class="one ${safe(g, mine)[1] ? 'bad' : ''}">${safe(g, mine)[0]}</dd></div></dl>${uses(mine)}</div>${mine === g.base || H.enclosed(g, b.id) || mine.shut || mine.seal !== undefined ? '' : `<footer><button class="go" data-shut="${b.id}">Board it up<small>${sim.wood(H.boardable(g))}. We’ve got ${Math.floor(g.stock.materials)}</small></button></footer>`}`;
    if (b.look || !g.places[b.id] && !sim.clear(g, b.x, b.y)) { murk = b; return `${banner(road_(), b.look ? 'Past what we know' : esc(b.title), b.look ? '' : 'Past what we know')}<div class="body"><p class="verdict">Nobody’s been out that far. Somebody would have to go and look.</p><dl class="marks"><div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl><p class="walk" id="walk" hidden></p></div><footer>${plan ? '' : '<button class="go" data-look>Send somebody to look</button>'}</footer>`; }
    if (H.roofonly(b)) return `${banner(art(b), esc(b.title), '')}<div class="body"><p class="verdict">It’s only a roof. There aren’t any walls, and there’s nothing in there to look for.</p></div>`;
    const p = g.places[b.id], d = sim.risky(g, b), known = p && GOODS.filter(k => p.left[k] >= 1), guess = expect(b, sim.rich(g)), sub = [b.name ? b.what : '', b.name ? b.street : ''].filter(Boolean).join(', '), bulky = (g.finds || []).find(f => f.id === b.id && f.state === 'there'), adding = plan && plan.stops.length && !plan.stops.some(s => s.id === b.id);
    const what = p ? (known.length ? `<ul class="goods">${known.map(k => good(k, p.left[k])).join('')}</ul>` : '<p class="verdict">Stripped bare.</p>') : `<ul class="goods">${Object.entries(guess).filter(([, n]) => n >= .7).sort((a, c) => c[1] - a[1]).map(([k, n]) => good(k, amount(n))).join('') || '<li><span>Not much, by the look of it</span></li>'}</ul>`;
    return `${banner(art(b), esc(b.title), esc(sub || b.borough))}
      <div class="body">${bulky ? `<p class="verdict">${esc(FOUND[bulky.k].there)}</p>` : ''}${b.also ? `<p class="also">Also in here: ${esc(b.also.replace(/\.$/, ''))}.</p>` : ''}${g.lost?.some(o => o.id === b.id) ? '<p class="verdict">It was ours. Something got in.</p>' : partly(b, p) ? `<p class="verdict">${partly(b, p)}</p>` : p?.nest && p.all ? '<p class="verdict">Something’s still in there.</p>' : p?.locked && p.all ? '<p class="verdict">Still locked.</p>' : ''}${turf(b)}
      <dl class="marks"><div class="danger"><dt>Danger</dt><dd>${boxes(rate(d))}<span>${DANGER[rate(d) - 1]}</span></dd></div>${kerb(b)}<div><dt>Distance</dt><dd class="one" id="far">…</dd></div></dl><p class="walk" id="walk" hidden></p>
      <h3>${p ? 'Left inside' : 'Probably inside'}</h3>${what}</div>
      <footer>${bulky && !plan ? `<button class="go plain" data-fetch="${bulky.k}">Go and fetch ${esc(FOUND[bulky.k].the)}<small>It takes ${COUNT[FOUND[bulky.k].need].toLowerCase()} people</small></button>` : ''}${plan && plan.stops.some(s => s.id === b.id) ? '<button class="go" data-do="plan">Back to the run</button>' : !plan && H.canClaim(g, b) ? `<div class="pair"><button class="go plain" data-do="run"${p && !p.all ? ' disabled' : ''}>Go there</button><button class="go" data-do="take">Take it over${sim.emptied(g, b.id) ? '<small>It’s been checked. No need to search it</small>' : ''}</button></div>` : `<button class="go" data-do="run"${p && !p.all ? ' disabled' : ''}>${adding ? 'Add this stop' : 'Go there'}</button>`}</footer>`;
  }
  // Somebody else's street. It can be searched, but it can't be taken over
  const turf = b => { const m = O.camps(g).find(m => m.known && Math.hypot(m.base.x - b.x, m.base.y - b.y) < O.reach(m)); if (!m || g.held.some(h => h.id === b.id)) return ''; return `<p class="verdict">${m.base.id === b.id ? m.known > 1 ? `${esc(big(O.lot(m)))} live here.` : 'Somebody lives here.' : `${m.known > 1 ? `This street belongs to ${esc(O.lot(m))}` : 'Somebody else has got this street'}, so we can’t take anything over here.`}</p>`; };
  // Who was standing about outside it, last time anybody looked
  const kerb = b => { if (!ground || Math.hypot(b.x - g.base.x, b.y - g.base.y) > 900) return ''; const q = spotted(g).filter(o => o.n >= S.HORDE && Math.hypot(o.x - b.x, o.y - b.y) < 110)[0], { n, t } = lot_(b.x, b.y, 70), s = snap(b.x, b.y), m = n ? g.t - t : S.looked(g, s.x, s.y); return `<div><dt>Outside</dt><dd class="one${q || n > 3 ? ' bad' : ''}">${q ? `The ${esc(q.q.name)} horde${q.at ? `, ${ago(q.at)}` : ''}` : n ? `${big(many(n))}${m < 20 ? '' : `, ${ago(g.t - m)}`}` : m === Infinity ? 'Nobody’s looked yet' : m > 1440 ? 'Nobody’s looked for days' : `Nothing${m < 20 ? '' : `, ${ago(g.t - m)}`}`}</dd></div>`; };
  const partly = (b, p) => { const k = p?.kept; if (!k || !H.canClaim(g, b)) return ''; const n = k.rooms.filter((q, i) => q[1] && !k.dead.some(d => d.room === i)).length; return n ? n === k.rooms.length ? 'Clear, with nobody in it. Bar the door and it’s ours.' : `${n} of ${k.rooms.length} rooms clear.` : ''; };
  async function distance(b) { try { const r = await path(g.base, b, 'quiet'), el = $('#far'); if (r && el) trek(b, r); if (el) el.textContent = r ? `${sim.far(r.len)}, ${minutes(r.len)} each way${r.met ? ', past a crowd' : r.extra ? ', round a crowd' : ''}` : 'No way there on foot'; } catch { const el = $('#far'); if (el) el.textContent = 'The streets didn’t load'; } }

  // Further than the streets they know, the walk's the dangerous part, so say so before anybody's picked
  const often = n => n < 1.5 ? 'at least once' : n < 2.5 ? 'a couple of times' : `about ${COUNT[Math.round(n)]?.toLowerCase() || Math.round(n)} times`;
  function trek(b, r) {
    const el = $('#walk'); if (!el) return; const all = sim.home(g).filter(p => sim.fit(p)), t = all.length && sim.journey(g, [[...all].sort((x, y) => x.tired - y.tired)[0].id], [r, r]), go = document.querySelector('#card [data-do="run"], #card [data-look], #card [data-hunt]');
    el.hidden = !t || !t.beat && t.n < .7; if (el.hidden) return; el.className = `walk${t.beat || t.n > 2.5 ? ' bad' : ''}`;
    el.textContent = t.beat ? `${sim.far(r.len)} each way, creeping past the dead. ${t.never ? 'They wouldn’t make it home.' : 'Everybody’s too tired to walk that today.'}` : `A long walk through streets we don’t know. They’d run into trouble ${often(t.n)}.`;
    if (t.beat && go && !plan) { go.disabled = true; go.textContent = t.never ? 'Too far to walk' : 'Too far for today'; }
  }

  // Somebody's already been through it, and it's inside the barricades. There's nothing to plan
  let moving = false;
  async function movein(b) {
    if (moving) return; const w = sim.home(g).filter(p => sim.fit(p) && !p.wound && p.hp >= 35).sort((a, c) => (c.task === 'rest') - (a.task === 'rest') || a.tired - c.tired)[0]; if (!w) return hint(`${unfit() || 'Nobody at home is well enough to go over there'}.`);
    moving = true; let to, from; try { to = await path(g.base, b, 'quiet'); from = await path(b, g.base, 'quiet'); } catch { } moving = false; if (!g || g.ask || g.event) return; if (!to || !from) return hint('There’s no way to get there on foot at the moment.');
    sim.send(g, { who: [w.id], mode: 'quiet', stops: [site(b)], legs: [to], homes: [from], claim: true, easy: true, due: g.t + (to.len + from.len) / 55 + 10 }); told = g.log.length; follow = true; chat = null; keep(); close(); draw(true); if (!speed) speed = 1; go(); hint(`${w.name}’s gone over there now.`);
  }

  /* Planning a run */
  let known = new Map(), then = -1;
  async function path(a, b, mode, short) {                                  // round the crowds you can see, if they're being careful
    await armedCrowd; if (then !== g.t) { then = g.t; known = new Map(); } const k = `${a.id}>${b.id}${mode}${short ? 's' : ''}`; if (known.has(k)) return known.get(k);
    const lot = ground ? spotted(g) : [], [by, end] = avoid(lot, mode === 'quiet' ? 14 : 3), shy = ground ? S.shy(g) : () => 1, p = await route(a, b, mode, crowd, ...(short || !ground ? [] : [id => by(id) * shy(id), end])); known.set(k, p); if (p) Pl.follow(p); if (!p || !lot.length) return p;
    const st = q => net.edges[snap(q.x, q.y)?.id]?.name || 'the road', met = lot.find(q => blocks(p, q)); if (met) { p.met = { n: met.n, st: st(met), id: met.id, name: met.q?.n >= S.HORDE && met.q.name, short }; return p; } if (short) return p;
    const usual = await route(a, b, mode, crowd), q = usual && lot.find(q => blocks(usual, q)); if (q && p.len > usual.len + 25) p.extra = { st: st(q), len: p.len - usual.len, name: q.q?.n >= S.HORDE && q.q.name }; return p;
  }
  async function addStop(b, claim, look) {
    if (!plan) { let need = 2; const w = sim.home(g).filter(p => sim.fit(p) && !p.wound && p.hp >= 45).sort((a, c) => (b.fetch ? has(c, 'strong') - has(a, 'strong') : 0) || a.tired - c.tired); if (b.fetch) for (need = 1; need < w.length && !Town.able(w.slice(0, need), b.fetch);) need++; plan = { stops: [], who: w.slice(0, b.fetch ? Math.min(need, 5) : Math.min(need, Math.max(1, w.length - 1))).map(p => p.id), mode: 'quiet', want: 'need', armed: g.stock.ammo >= 2, claim: !!claim }; }
    if (plan.stops.length < 4) plan.stops.push(look ? { ...site(b), look: true, ...(look === 'clear' && { clear: true }), ...(b.hunt && { hunt: b.hunt }), ...(b.fetch && { fetch: b.fetch }) } : b.camp ? { ...site(b), title: b.title, camp: b.camp } : site(b)); await replan();
  }
  async function replan() {
    const p = plan; p.legs = null; showPlan(); try {
      const legs = [], homes = []; for (const [i, s] of p.stops.entries()) { legs.push(await path(i ? p.stops[i - 1] : g.base, s, p.mode, p.short)); homes.push(await path(s, g.base, p.mode, p.short)); }
      const other = []; for (const [i, s] of p.stops.entries()) other.push(await path(i ? p.stops[i - 1] : g.base, s, p.mode, !p.short)); other.push(await path(p.stops.at(-1), g.base, p.mode, !p.short));
      if (plan !== p) return; p.legs = legs; p.homes = homes; p.other = other.some(l => !l) ? null : other; p.none = legs.concat(homes).some(l => !l); p.failed = false;
    } catch { if (plan !== p) return; p.failed = true; }
    showPlan(true);
  }
  // What the dead have done to the route: they're on the doorstep, there's no way past, or it's the long way round
  function crossing(p) { const m = O.crosses(g, [...p.legs, p.homes.at(-1)], p.stops.at(-1).camp)[0]; if (!m) return ''; const s = O.summary(g, m); return `<p class="inway turf ${sort_(s)}" data-key="turf">${m.known > 1 ? face(m.boss) : `<span class="face who">${UNKNOWN}</span>`}<span>${m.known > 1 ? `That’s past ${esc(O.lot(m))}. ${esc(s.stands)}.` : 'Somebody lives round there. We don’t know who.'}</span></p>`; }
  const on_st = st => /^the /.test(st) ? 'in the way' : `on ${esc(st)}`;      // it hasn't got a name
  function inway(p) {
    const legs = [...p.legs, p.homes.at(-1)], out = sim.home(g).length ? outside(g).sort((a, b) => b.n - a.n)[0] : null, met = legs.find(l => l.met)?.met, x = legs.filter(l => l.extra), row = (n, t) => `<p class="inway">${crowdOf(n, n)}<span>${t}</span></p>`;
    return out ? row(out.n, `${big(many(out.n))} right outside. ${They(p.who.map(id => sim.member(g, id)))}’d have to get past them first.`) : met ? row(met.n, met.short ? `${met.name ? `The ${esc(met.name)} horde’s` : `${big(many(met.n))} of them are`} ${on_st(met.st)}. ${They(p.who.map(id => sim.member(g, id)))}’d have to get past.` : `${met.name ? `The ${esc(met.name)} horde’s` : big(many(met.n))} ${on_st(met.st)}, and there’s no way round.`) : x.length ? row(5, `Going round ${x[0].extra.name ? `the ${esc(x[0].extra.name)} horde` : `a crowd on ${esc(x[0].extra.st)}`}. ${big(minutes(x.reduce((s, l) => s + l.extra.len, 0), p.mode))} longer.`) : '';
  }
  // What's been seen along the way, and which streets nobody's looked down since yesterday
  function word(p) {
    if (!ground) return ''; const legs = [...p.legs, p.homes.at(-1)], n = S.onway(g, legs).length, b = S.blind(g, legs, 14), st = b.st.filter(s => s !== p.stops.at(-1).title), way_ = l => { const m = l.reduce((s, q) => s + q.len, 0), k = S.onway(g, l).length, h = l.some(q => q.met); return `${minutes(m, p.mode)}${h ? ', past a horde' : k ? `, past ${rough(k)}` : ''}`; };
    const two = p.other && Math.abs(p.other.reduce((s, q) => s + q.len, 0) - legs.reduce((s, q) => s + q.len, 0)) > 40; if (!two && !n && !st.length) return '';
    return `${two ? `<div class="chips two ways" data-key="ways">${chip(!p.short, 'data-way="0"', 'Safest way', way_(p.short ? p.other : legs))}${chip(p.short, 'data-way="1"', 'Shortest way', way_(p.short ? legs : p.other))}</div>` : ''}${n || st.length ? `<p class="walk" data-key="word">${[n && !two ? `${big(rough(n))} of them on the way.` : '', st.length ? `Nobody’s been down ${esc(st.length > 2 ? `${st[0]}, ${st[1]} or ${COUNT[st.length - 2]?.toLowerCase() || st.length - 2} other${st.length > 3 ? 's' : ''}` : st.join(' or '))} ${b.never ? 'yet' : 'lately'}.` : ''].filter(Boolean).join(' ')}</p>` : ''}`;
  }
  // The walk itself: whoever'd never manage it says so, and so does whoever'd be on their own out there
  function walk_(p, f) {
    const t = f.trip, says = (q, s) => `<div class="saying" data-key="walk">${face(q)}<div class="bub"><b>${esc(q.name)}</b><p>${s}</p></div></div>`, rest = sim.home(g).some(q => sim.fit(q) && !p.who.includes(q.id));
    if (t.beat) return says(t.beat, t.never ? `That’s ${sim.mins(t.hrs * 60)} of walking. I might get there, but I wouldn’t get back. Pick somewhere nearer.` : `${t.len > 1800 ? `That’s ${sim.kms(t.len)}, and I’m` : 'I’m'} ${t.beat.tired > 55 ? 'exhausted' : 'tired already'}. ${p.who.length > 1 ? 'Go without me, or let' : sim.home(g).some(q => sim.fit(q) && !p.who.includes(q.id) && q.tired < t.beat.tired - 10) ? 'Send somebody fresher, or let' : 'Let'} me sleep first.`);
    if (t.n < .7) return ''; const w = sim.member(g, p.who[0]);
    return t.alone && t.n > 1.5 ? says(w, `${sim.kms(t.len)[0].toUpperCase() + sim.kms(t.len).slice(1)}, on my own? If something gets hold of me, there’s nobody to help.${rest ? ' Send somebody with me.' : ''}`) : `<p class="walk${t.n > 2.5 ? ' bad' : ''}">${sim.far(t.len)} there and back, through streets we don’t know. ${They(p.who.map(id => sim.member(g, id)))}’ll run into trouble ${often(t.n)}.</p>`;
  }
  // What it means, sending these ones together
  const pals = ids => { const w = ids.map(id => sim.member(g, id)).filter(Boolean), t = []; for (const a of w) for (const b of w) if (a.id < b.id) t.push([L.tie(g, a, b), a, b]); t.sort((a, b) => a[0] - b[0]); const lo = t[0], hi = t.at(-1); return !t.length ? '' : lo[0] < 8 ? `${lo[1].name} and ${lo[2].name} aren’t speaking.` : hi[0] >= 40 ? `${hi[1].name} and ${hi[2].name} look out for each other.` : ''; };
  const nerve = ids => { const p = ids.map(id => sim.member(g, id)).find(p => p?.shown && (N.is(p, 'bolt') || N.is(p, 'rash') || N.is(p, 'loyal') && ids.length > 1)); return p ? `${N.says(p)}.` : ''; };      // only what's been seen
  function showPlan(fresh) {
    const p = plan, ok = p.legs && !p.none, f = ok && p.who.length ? sim.forecast(g, { ...p, legs: [...p.legs, p.homes.at(-1)] }) : null, risk = f && rate(f.risk), late = f && (sim.dark(f.back) || sim.day(f.back) > sim.day(g.t));
    const top = $('#plan .body')?.scrollTop || 0, s0 = p.stops[0], hunt = s0.hunt, k = s0.fetch, F = FOUND[k], them = F?.many ? 'them' : 'it', weak = k && !Town.able(p.who.map(id => sim.member(g, id)), k);
    patch($('#plan'), `${banner(hunt ? GREEN[hunt.what] || 'park' : k ? F.pic : p.stops.at(-1).clear ? 'few' : p.stops.at(-1).look ? road_() : p.stops.at(-1).camp && painted('campgate') ? 'campgate' : art(p.stops.at(-1)), p.stops.length > 1 ? `${p.stops.length} stops` : hunt ? `Hunting in ${esc(s0.title)}` : k ? `Fetch ${esc(F.the)}` : s0.clear ? `Clear ${esc(s0.title)}` : esc(big(s0.title)), hunt ? Hu.beasts(hunt) : k ? esc(s0.title) : s0.camp ? `To talk to ${esc(O.called(O.camp(g, s0.camp)))}` : p.claim ? H.enclosed(g, p.stops[0].id) ? 'Inside the barricades. Look in every room and it’s ours' : 'Clear every room, bar the door, and it’s ours' : '', 'data-do="cancel" aria-label="Cancel"')}
      <div class="body">${p.stops.length > 1 ? `<ol class="stops">${p.stops.map((s, i) => `<li><span>${esc(s.title)}</span><button data-drop="${i}" class="x small" aria-label="Remove ${esc(s.title)}"></button></li>`).join('')}</ol>` : ''}
      <h3>Who’s going?</h3><div class="team">${[...sim.living(g)].sort((a, b) => (sim.out(g, a) || !sim.fit(a)) - (sim.out(g, b) || !sim.fit(b))).map(q => { const away = sim.out(g, q), c = condition(q); return `<button class="mate" aria-pressed="${p.who.includes(q.id)}" data-who="${q.id}"${away || !sim.fit(q) ? ' disabled' : ''}>${face(q)}<b>${esc(q.name)}</b><small>${away ? 'Out' : q.shut ? q.shut.why === 'cells' ? 'Locked up' : 'In the box room' : q.cool ? 'On the step' : q.strike ? 'Won’t go' : k ? has(q, 'strong') ? 'Strong. Counts as two' : '' : hunt ? { scavenge: 'Moves quietly', fight: 'Good shot', heal: 'Patches up' }[q.skill] || '' : { scavenge: 'Finds things', fight: 'Fights', build: 'Opens locks', heal: 'Patches up' }[q.skill]}</small>${!away && c !== 'Fine' ? `<em>${c}</em>` : ''}</button>`; }).join('')}</div><p class="pals">${esc([pals(p.who), nerve(p.who)].filter(Boolean).join(' '))}</p></div>
      <footer><dl class="sum"><div><dt>Back about</dt><dd class="${late ? 'bad' : ''}">${f ? sim.clock(Math.round(f.back / 10) * 10) + (sim.day(f.back) > sim.day(g.t) ? ' tomorrow' : '') : '–'}</dd></div><div><dt>Danger</dt><dd>${f ? boxes(risk, 5, DANGER[risk - 1]) : '–'}</dd></div>${p.stops.every(s => s.camp || s.look && !s.hunt && !s.fetch) ? '' : `<div><dt>Can carry</dt><dd>${f ? f.cap : '–'}</dd></div>`}</dl>${ok ? inway(p) + crossing(p) + word(p) : ''}${f ? walk_(p, f) : ''}
      ${k ? `<p class="walk${weak ? ' bad' : ''}">${weak || !p.who.length ? `It takes ${COUNT[F.need].toLowerCase()} people to carry ${them}. Anybody strong counts as two` : `${p.who.length > 1 ? `They can carry ${them} between them` : `${sim.member(g, p.who[0]).name} can carry ${them}`}. It’ll be slow and noisy all the way home`}.</p>` : ''}${f && (Object.keys(f.kit).length || gifts(p, f)) ? `<p class="kit">Taking: ${[kitList(f.kit), gifts(p, f)].filter(Boolean).join(', ')}</p>` : ''}${p.none ? '<p class="kit">There’s no way there on foot.</p>' : p.failed ? '<p class="kit">The streets didn’t load. Check your signal.</p>' : ''}
      <div class="${p.claim || hunt || k ? '' : 'pair'}">${p.claim || hunt || k ? '' : `<button class="go plain" data-do="more"${p.stops.length >= 4 ? ' disabled' : ''}>Add a stop</button>`}<button class="go" data-do="send"${f && !f.trip.beat && !weak ? '' : ' disabled'}>${p.who.length > 1 ? 'Off they go' : 'Off you go'}${p.who.length ? '' : '<small>Pick somebody first</small>'}</button></div></footer>`);
    open('#plan'); $('#plan .body').scrollTop = top; M.pick(null);
    if (ok) { const l = [...p.legs, p.homes.at(-1)]; M.runs(l.map(x => line(x.pts))); if (fresh) frame(l.flatMap(x => x.pts)); }
  }
  function frame(pts, over = '#plan', most = 17) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), wide = innerWidth >= 760 || innerWidth > innerHeight, h = over === '#voice' ? $(over).offsetHeight + $('#bar').offsetHeight : over ? $(over).offsetHeight : 110, now = map.getPadding(), pad = wide ? { left: over ? 390 : 40, right: 30, top: 70, bottom: 30 } : { left: 34, right: 34, top: over === '#voice' ? 140 : over === '#plan' ? 66 : over === '#note .note' ? 120 : 76, bottom: Math.min(h + 20, innerHeight - 190) };
    for (const k in pad) pad[k] -= now[k] || 0;      // the map adds this to whatever it was last given
    map.fitBounds([toLL(Math.min(...xs), Math.min(...ys)), toLL(Math.max(...xs), Math.max(...ys))], { bearing: map.getBearing(), maxZoom: most, duration: 500, padding: pad }); }
  $('#plan').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !plan) return; const d = b.dataset;
    if (d.who) { const id = +d.who; if (!plan.who.includes(id) && plan.who.length >= 5) return hint('Five’s the most that can go. Any more would be too noisy.'); plan.who = plan.who.includes(id) ? plan.who.filter(x => x !== id) : [...plan.who, id]; showPlan(); }
    else if (d.way) { if (!!plan.short !== (d.way === '1')) { plan.short = d.way === '1'; sound.play('grab', { near: .3 }); replan(); } } else if (d.mode) { if (plan.mode !== d.mode) { plan.mode = d.mode; replan(); } } else if (d.want) { plan.want = d.want; showPlan(); } else if (d.armed !== undefined) { plan.armed = !!d.armed; showPlan(); }
    else if (d.drop) { plan.stops.splice(+d.drop, 1); replan(); } else if (d.do === 'cancel') cancel();
    else if (d.do === 'more') { open(null); const s = plan.stops.at(-1); if (s) fly(ll([s.x, s.y]), Math.max(16.6, Math.min(17.4, map.getZoom())), { top: 70, bottom: 150, left: 0, right: 0 }); }
    else if (d.do === 'send') { const p = plan; plan = null; follow = true; chat = null; { const f = sim.forecast(g, { ...p, legs: [...p.legs, p.homes.at(-1)] }); sim.send(g, { ...p, due: f.back }); } told = g.log.length; keep(); close(); draw(true); fly(ll([g.base.x, g.base.y]), Math.max(15.2, Math.min(map.getZoom(), 16.5))); if (!speed) speed = 1; go(); }
  });
  function cancel() { plan = null; close(); draw(true); go(); }
  $('#picking').addEventListener('click', e => { const d = e.target.dataset.do; if (d === 'cancel') cancel(); if (d === 'plan') showPlan(true); });

  /* People out */
  const gifts = (p, f) => { const s = p.stops.at(-1), m = s?.camp && O.camp(g, s.camp); return m ? sim.list(O.takes(g, m, f.cap)).join(', ') : ''; };      // something to swap, or what's wanted for one of ours
  const kitList = k => Object.entries(k).filter(([, n]) => n > 0).map(([i, n]) => n > 1 ? `${n} ${KIT[i].toLowerCase()}s` : KIT[i].toLowerCase()).join(', ');
  function runCard(id) {
    const r = g.runs.find(q => q.id === id); if (!r) return; const s = r.stops[r.leg], v = sim.pace(g, sim.party(g, r), r.mode), to = (r.path.len - r.d) / v + r.wait, w = sim.party(g, r);
    const is = big(J.outat(g, r)), doing = r.camp || r.sit || r.hide || r.bed || r.hold !== undefined && r.d >= r.hold ? is : r.phase === 'hunt' ? `${is}. ${Object.keys(r.got || {}).length ? `${Theyve(w)} got ${Hu.gotten(r.got)}` : 'Nothing yet'}` : r.phase === 'mop' ? `${is}. ${r.mop ? `${r.mop} killed so far` : 'None killed yet'}` : r.phase === 'search' ? is : r.lead && !r.home ? `Going to draw them off. There in ${sim.mins(to)}` : `${is}, ${sim.mins(to)}`;
    patch($('#card'), `<header><h2>${esc(names(r.who))}</h2><button class="x" data-close aria-label="Close"></button><p class="sub">${esc(doing)}</p></header><div class="body">
      <ul class="folk">${w.map(person).join('')}</ul><h3>Carrying</h3>${sim.list(r.bag).length ? `<ul class="goods">${GOODS.filter(k => r.bag[k] >= 1).map(k => good(k, Math.floor(r.bag[k]))).join('')}</ul>` : `<p class="also">${r.lure ? 'A saucepan and a wooden spoon.' : 'Nothing yet.'}</p>`}${Object.keys(r.kit).length || r.ammo ? `<p class="also">${[kitList(r.kit), r.ammo ? `${r.ammo} ammunition` : ''].filter(Boolean).join(', ')}</p>` : ''}</div>
      ${r.lure || r.home && r.phase !== 'walk' ? '' : `<footer><div class="${r.home || r.phase !== 'walk' || r.camp ? '' : 'pair'}">${r.phase === 'walk' && !r.camp ? `<button class="go plain" data-wait="${r.id}"${r.wait > 0 ? ' disabled' : ''}>${r.wait > 0 ? 'Waiting' : 'Wait half an hour'}</button>` : ''}${r.home ? '' : `<button class="go plain" data-recall="${r.id}">Call ${w.length > 1 ? 'them' : him(w[0])} home</button>`}</div></footer>`}`); M.pick(null); open('#card'); fly(ll(sim.near(r)), Math.max(map.getZoom(), 15.5), { top: 60, left: 0, right: 0, bottom: $('#card').offsetHeight });
  }
  $('#card').addEventListener('click', e => {
    if (e.target.closest('[data-hunt]') && murk?.hunt) return addStop(murk, false, 'look'); if (e.target.closest('[data-visit]') && murk?.camp) return addStop(murk); { const f = e.target.closest('[data-fetch]'); if (f) return fetch_(f.dataset.fetch); } if (e.target.closest('[data-look]') && murk) return addStop(murk, false, 'look'); if (e.target.closest('[data-mop]') && murk) return addStop(murk, false, 'clear'); if ('sweep' in e.target.dataset) return roads(); const w = e.target.dataset.wait, j = e.target.closest('[data-make]'), s = e.target.closest('[data-shut]'); if (w) { const r = g.runs.find(q => q.id === +w); if (r) { r.wait += 30; r.due += 30; } keep(); close(); draw(true); go(); if (r) hint(`${names(r.who)} will wait there for half an hour.`); return; }
    if (j) return makeOf(+j.dataset.make); if (s) { H.boardUp(g, H.held(g, +s.dataset.shut)); sound.play('hammer', { near: .5 }); keep(); close(); hint(told_('shut' + s.dataset.shut)); return; } const x = e.target.closest('[data-fix]'); if (x) return mend(x.dataset.fix, x.dataset.id);
    const id = e.target.dataset.recall; if (id) { const r = g.runs.find(q => q.id === +id); if (r) sim.back(g, r, true); keep(); close(); draw(true); go(); if (r) hint(r.camp ? `${names(r.who)} will come home in the morning, when it’s light.` : `${names(r.who)} ${r.who.length > 1 ? 'are' : 'is'} coming home. ${big(sim.mins(r.due - g.t))}.`); } });

  /* Home */
  const condition = p => p.bite?.known ? 'Bitten' : p.sick ? 'Ill' : p.wound ? 'Bleeding' : p.dry > .5 ? p.dry > 2.5 ? 'Parched' : 'Thirsty' : p.hungry > .5 ? p.hungry > 3.5 ? 'Starving' : 'Hungry' : p.hp < 35 ? 'In a bad way' : p.hp < 65 ? 'Hurt' : p.tired >= 90 ? `Dead on ${his(p)} feet` : p.tired > 70 ? 'Worn out' : p.tired > 45 ? 'Tired' : 'Fine';
  const person = p => `<li>${face(p)}<b>${esc(p.name)}</b><span class="${p.hp < 40 || p.wound ? 'bad' : ''}">${condition(p)}</span><i class="hp" role="img" aria-label="Health ${Math.round(p.hp)} of 100"><i style="width:${Math.round(p.hp)}%"${p.hp < 40 ? ' class="bad"' : ''}></i></i></li>`;
  function goHome(wake) { if (!g) return; speed = wake ? 0 : speed; if (['make', 'job', 'place'].includes(tab)) tab = 'jobs'; showHome(); go(); fly(ll([g.base.x, g.base.y]), Math.max(map.getZoom(), 16), innerWidth >= 760 || innerWidth > innerHeight ? { left: 360, top: 0, right: 0, bottom: 0 } : { left: 0, right: 0, top: 60, bottom: $('#home').offsetHeight }); }
  const GOODAT = { scavenge: 'Finds what other people miss', fight: 'Good in a fight', build: 'Builds fast, and opens locks quietly', heal: 'Patches people up' };
  let making = 0, putting = '', job = '', kind = '', from = 'jobs', fresh = 0, goback = false;
  function showHome() { const was = $('#home').dataset.tab, top = $('#home .body')?.scrollTop || 0; if (!['job', 'make', 'game', 'place'].includes(tab)) from = tab; drawHome(); open('#home'); $('#home .body').scrollTop = was === tab ? top : 0; $('#home').dataset.tab = tab; dock(); }
  // Whoever's on the pavement outside
  const street = () => { const q = sim.home(g).length ? outside(g).sort((a, b) => b.n - a.n)[0] : null; return q ? `<button class="street" data-key="street" data-eye="${q.id}">${crowdOf(q.n, q.id)}<span><b>${big(many(q.n))} outside</b><small>${g.still ? sim.home(g).length > 1 ? 'Everyone’s keeping quiet' : 'Keeping quiet' : 'What can we do?'}</small></span></button>` : ''; };
  const jobname = () => { const j = J.find(g, job); return j ? j.name : { boil: 'Boiling water', watch: 'Night watch', board: 'Front door' }[job]; };
  function drawHome() {
    const some_ = tab === 'people' && looking && known_(looking), b = tab === 'make' && H.held(g, making); if (tab === 'make' && !b || tab === 'job' && !jobname() || tab === 'place' && !H.JOB[putting]) tab = 'jobs'; if (tab === 'sort' && !sorted(g).some(s => s.key === kind)) tab = 'places';
    const k = Object.fromEntries(Object.entries(g.kit).filter(([i, n]) => n > 0 && i !== 'dog')), kit = [kitList(k), g.kit.dog ? 'a dog' : ''].filter(Boolean).join(', '), deep = b || some_ || tab === 'job' || tab === 'place' || tab === 'game' || tab === 'sort', n = sim.living(g).length;
    const body = { jobs: () => board(g, esc, { speed, ground, street: street() }), job: () => sheet(g, job, esc), places: () => places(g, esc, { watch: H.spread(g) }), sort: () => sort(g, esc, kind), stores: () => stores(g, esc, { GOODS, LABEL, need: sim.need, kit: kit && big(kit) + '.' }),
      make: () => choices(g, b, esc), place: () => spots(g, esc, putting, nowhere(putting)),
      diary: () => `<ul class="diary">${g.log.slice(-70).reverse().map(e => e.kind === 'day' ? `<li class="day">${esc(e.text)}</li>` : `<li class="${e.kind || ''}"><time>${sim.clock(e.t)}</time><span>${e.at ? `${esc(e.at)}: ` : ''}${esc(e.text)}</span></li>`).join('')}</ul>`,
      people: () => some_ ? life(some_) : everyone(),
      game: () => `<div class="saves"><button class="go plain" data-sound aria-pressed="${sound.on}">Sound ${sound.on ? 'on' : 'off'}</button><button class="go plain" data-save="out">Save a copy</button><button class="go plain" data-save="in">Load a copy</button><button class="go plain" data-save="new">Start again</button></div>` };
    const at = sim.living(g), title = b ? [b === g.base ? 'The spare room' : esc(b.title), ''] : some_ ? [esc(some_.name), `${esc(some_.job)}, ${age(some_)}`] : tab === 'job' ? [esc(jobname()), ''] : tab === 'place' ? [H.JOB[putting][0], ''] : tab === 'game' ? ['Settings', ''] : tab === 'people' ? ['People', L.beds(g) < n ? `${n} of us, and room for ${L.beds(g)}` : `${n} of us. Room for ${L.beds(g) - n || 'no'} more`] : tab === 'stores' ? ['Stores', ''] : tab === 'places' ? ['Places', H.all(g).length > 1 ? `${H.all(g).length} buildings` : ''] : tab === 'sort' ? (s => [s.name, s.n > 1 ? `${s.n} of them` : ''])(sorted(g).find(s => s.key === kind)) : tab === 'diary' ? ['Diary', esc(g.base.title)] : ['Jobs', at.length ? `${at.filter(p => !p.shut && p.task !== 'rest' && !sim.asleep(g, p) || sim.out(g, p)).length} of ${n} busy` : ''];
    const news = moved_ && performance.now() < moved_.until && (tab === 'jobs' || tab === 'job') ? `<p class="did" data-key="did" role="status">${esc(moved_.text)}</p>` : '', x = `<button class="x" ${deep ? 'data-key="back" data-back aria-label="Back"' : 'data-key="shut" data-close aria-label="Close"'}></button>`;
    patch($('#home'), `${some_ ? x : `<header class="at${deep ? ' deep' : ''}" data-key="head"><h2>${title[0]}</h2>${title[1] ? `<small>${title[1]}</small>` : ''}${tab === 'diary' ? '<button class="cog" data-key="cog" data-tab="game" aria-label="Sound, saves and settings"><svg viewBox="0 0 24 24"><path d="M4 7.500h9M19 7.500h1M4 16.500h1M11 16.500h9"/><circle cx="16" cy="7.500" r="2.500"/><circle cx="8" cy="16.500" r="2.500"/></svg></button>' : ''}${x}</header>`}<div class="body${some_ ? ' whole' : ''}" data-key="${tab}${some_ ? some_.id : ''}">${some_ ? `<header class="pic tall_" data-key="who${some_.id}">${portrait(some_)}<div class="plate"><h2>${title[0]}</h2><small>${title[1]}</small></div></header>` : ''}${news}${body[tab]()}</div>`);
  }
  /* The people tab: everybody, how they are, and a page for each of them */
  const mood = p => `<i class="mood m${p.mood >= 70 ? 3 : p.mood >= 45 ? 2 : p.mood >= 25 ? 1 : 0}">${L.spirits(p)}</i>`;
  const busyat = p => J.busyat(g, p);
  // Why somebody isn't one of us any more, and somebody else's who's locked in with us
  const wentoff = p => p.left.why === 'bitten' ? 'Bitten, and asked to go' : p.left.why === 'given' ? `We gave ${him(p)} to ${esc(p.left.to)}` : p.left.why === 'stayed' ? `Living with ${esc(p.left.to)}` : 'Couldn’t stay';
  const prisoner = () => { const x = g.ways?.captive, m = x && O.camp(g, x.camp); return x ? `<section class="ways" data-key="held"><h3>Locked up</h3><ul class="people"><li><div class="tile">${face(x)}<b>${esc(x.name)}</b><small>In the ${x.at || 'box room'}${x.t ? ` since day ${sim.day(x.t)}` : ''}</small></div></li></ul><p class="so">${m ? `${esc(big(O.folks(m)))} will want ${him(x)} back. ` : ''}${He(x)} eats 2 food a day.</p><button class="chip talk" data-free><b>Let ${him(x)} go</b></button></section>` : ''; };
  const tile = (p, small, cls = '') => `<li class="${cls}" data-key="p${p.id}"><button data-see="${p.id}">${face(p)}${!p.dead && !p.left && p.hp < 92 ? `<i class="hp" role="img" aria-label="Health ${Math.round(p.hp)} of 100"><i style="width:${Math.round(p.hp)}%"${p.hp < 40 ? ' class="bad"' : ''}></i></i>` : ''}<b>${esc(p.name)}</b><small>${small}</small></button></li>`;
  // How they all are, what's behind it, what it means, and the two things you can do about it straight away
  function spirit() {
    const k = Mo.level(g), y = Mo.why(g), few = [...y.filter(q => q[0] < 0).slice(0, k < 2 ? 4 : 2), ...y.filter(q => q[0] > 0).slice(0, k < 2 ? 1 : 3)], d = Mo.dinner(g), off = Mo.resting(g), n_ = sim.living(g).length, pr = g.promise && g.promise.ids.map(id => sim.member(g, id)).filter(p => p && !p.dead);
    return `<section class="spirit s${k}" data-key="spirit"><h3>Morale</h3><p class="lvl"><b>${Mo.LEVEL[k]}</b><span class="pips" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i${i <= k ? ' class="on"' : ''}></i>`).join('')}</span></p><p class="so">${Mo.WHAT[k]}</p>${pr?.length ? `<p class="so bad">${esc(sim.sentence(pr.map(p => p.name)))} will leave ${sim.day(g.promise.t) > sim.day(g.t) + 1 ? `on day ${sim.day(g.promise.t)}` : sim.day(g.promise.t) > sim.day(g.t) || sim.hour(g.t) >= 12 ? 'tomorrow morning' : 'this morning'} if it doesn’t get better.</p>` : ''}
      <ul class="why">${few.map(([n, t]) => `<li class="${n < 0 ? 'bad' : 'good'}">${esc(t)}</li>`).join('')}</ul>
      <div class="chips two">${chip(false, 'data-dinner', 'A proper dinner', d.off || `Costs ${d.cost} food`, !!d.off)}${off ? chip(true, 'data-off="0"', 'Back to work', `${n_ < 2 ? 'It’s' : 'They’ve got'} the day off`) : chip(false, 'data-off="1"', 'A day off', `No jobs ${Mo.till(g)}`)}</div></section>`;
  }
  // What sort of people we are, and what other people have heard
  function manners() {
    const w = Wa.ways(g), no = Wa.talk(g); return `<section class="ways" data-key="ways"><h3>How we do things</h3><p class="rule">${Wa.RULE[w.rule][0]}.</p><p class="so">${Wa.said(g)}</p>${w.list.length ? `<ul class="known">${w.list.slice(0, 3).map(q => `<li>${esc(q.text)}<small>${sim.day(q.t) === sim.day(g.t) ? 'Today' : sim.day(q.t) === sim.day(g.t) - 1 ? 'Yesterday' : `Day ${sim.day(q.t)}`}</small></li>`).join('')}</ul>` : ''}<button class="chip talk" data-meet${no ? ' disabled' : ''}><b>Talk about it</b><small>${no || 'Everybody gets a say'}</small></button></section>`;
  }
  function everyone() {
    const rank = p => (sim.out(g, p) ? 2 : 0) + (p.wound || p.sick || p.hp < 40 || p.bite?.known ? -2 : 0), w = [...sim.living(g)].sort((a, b) => rank(a) - rank(b) || a.id - b.id), dead = g.people.filter(p => p.dead).reverse(), left_ = [...(g.left || [])].reverse(), over = w.length > L.beds(g), lost_ = (g.missing || []).filter(m => m.end !== 'held'), held_ = (g.missing || []).filter(m => m.end === 'held'), them = O.camps(g).filter(m => m.known);
    return `${w.length > 1 ? spirit() : ''}${over ? '<p class="room4 bad">Not everybody’s got a bed. Take another building over.</p>' : ''}<ul class="people">${w.map(p => { const c = condition(p); return tile(p, `${c !== 'Fine' ? `<em>${c}</em>` : p.mood < 25 ? `<em>${L.spirits(p)}</em>` : ''}${esc(busyat(p).split('. ')[0])}`); }).join('')}</ul>
      <button class="switch" data-light aria-pressed="${!!g.light}"><b>A light in the window</b><small>${g.light ? 'It’s lit. ' : ''}People will find us. So will the dead.</small></button>
      ${sim.day(g.t) > 1 || g.ways ? manners() : ''}${prisoner()}
      ${held_.length ? `<h3>Taken</h3><ul class="people">${held_.map(m => { const c = O.camp(g, m.camp); return tile(m.p, c ? `${esc(big(O.folks(c)))} have got ${him(m.p)}` : `Somebody’s got ${him(m.p)}`, 'gone'); }).join('')}</ul>` : ''}
      ${them.length ? `<h3>Other people</h3><ul class="people">${them.map(m => { const s = O.summary(g, m); return `<li class="camp_ ${sort_(s)}" data-key="c${m.id}"><button data-camp="${m.id}">${s.face ? face(m.boss) : `<span class="face who">${UNKNOWN}</span>`}<b>${esc(s.name)}</b><small>${esc(s.stands)}</small></button></li>`; }).join('')}</ul>` : ''}
      ${lost_.length ? `<h3>Missing</h3><ul class="people">${lost_.map(m => tile(m.p, `Not seen since ${sim.day(m.t) === sim.day(g.t) ? sim.clock(m.t) : sim.day(m.t) === sim.day(g.t) - 1 ? 'yesterday' : `day ${sim.day(m.t)}`}`, 'gone')).join('')}</ul>` : ''}
      ${dead.length ? `<h3>Gone</h3><ul class="people">${dead.map(p => tile(p, `Day ${sim.day(p.dead.t)}. ${esc(big(sim.died(p.dead.how)))}`, 'gone')).join('')}</ul>` : ''}${left_.length ? `<h3>Left</h3><ul class="people">${left_.map(p => tile(p, `Day ${sim.day(p.left.t)}. ${wentoff(p)}`)).join('')}</ul>` : ''}`;
  }
  function life(p) {
    const gone_ = (g.missing || []).find(m => m.p.id === p.id), held_ = gone_?.end === 'held' && O.camp(g, gone_.camp), on = !p.dead && !p.left && !gone_, in_ = on && !sim.out(g, p), n = L.stayed(g, p, (p.dead || p.left || gone_)?.t), d = p.did || {}, w = on ? L.feeling(g, p).filter(x => x[1] !== condition(p)).slice(0, 4) : [], T = TALES[p.tale], got = L.heard(p), ties = sim.living(g).filter(q => q !== p).map(q => [L.between(L.tie(g, p, q)), q]).filter(x => x[0]).sort((a, b) => L.tie(g, p, b[1]) - L.tie(g, p, a[1])), can = in_ && L.free(g, p), u = p.dead && L.eulogy(g, p);
    const did = [d.runs > 0 && `${d.runs} run${d.runs > 1 ? 's' : ''}`, d.got >= 1 && `${Math.round(d.got)} thing${Math.round(d.got) === 1 ? '' : 's'} carried home`, d.nights > 0 && `${d.nights} night${d.nights > 1 ? 's' : ''} on watch`].filter(Boolean).join(', '), why = !on ? '' : sim.out(g, p) ? `${p.name}’s out` : p.shut ? `${p.name}’s shut away` : sim.asleep(g, p) ? `${p.name}’s asleep` : sim.living(g).length < 2 ? 'There’s nobody else' : sim.home(g).length < 2 ? 'Everybody else is out' : g.talked === sim.day(g.t) ? 'You’ve already sat down with somebody today' : !can ? p.hp <= 20 ? `${He(p)}’s too ill to talk` : 'There’s nobody else up' : '';
    return `<div class="life"><div class="bio" data-key="bio">${on ? `${mood(p)}<span class="${p.hp < 40 || p.wound || p.bite?.known ? 'bad' : ''}">${[condition(p) !== 'Fine' ? busyat(p).split('. ')[0] : busyat(p), condition(p) !== 'Fine' && condition(p)].filter(Boolean).join('. ')}</span>` : `<span>${p.dead ? `Day ${sim.day(p.dead.t)}. ${esc(big(sim.died(p.dead.how)))}` : gone_ ? held_ ? `${esc(big(O.folks(held_)))} have had ${him(p)} since day ${sim.day(gone_.t)}` : `Missing since day ${sim.day(gone_.t)}. Nobody knows where ${he(p)} is.` : p.left.to ? `Day ${sim.day(p.left.t)}. ${wentoff(p)}` : `Left on day ${sim.day(p.left.t)}`}</span>`}<small>${GOODAT[p.skill]}. ${traits(p)}.${p.shown ? ` ${big(N.NATURE[N.nature(p)])}.` : ''}</small></div>
      ${in_ && !sim.asleep(g, p) ? `<div class="told" data-key="says"><p>“${esc(saying(g, p))}”</p></div>` : ''}
      ${w.length ? `<ul class="why" data-key="why">${w.map(([k, t]) => `<li class="${k > 0 ? 'up' : 'down'}">${esc(t)}</li>`).join('')}</ul>` : ''}
      ${on ? `<div class="sit" data-key="sit"><button class="go" data-sit="${p.id}"${can ? '' : ' disabled'}>Sit down with ${esc(p.name)}${why ? `<small>${esc(why)}</small>` : ''}</button>${in_ && p.shut ? `<button class="go plain" data-out="${p.id}">Let ${esc(p.name)} out</button>` : in_ && (p.sick || p.bite?.known) ? `<button class="go plain" data-away="${p.id}">Shut ${esc(p.name)} in the box room</button>` : ''}</div>` : ''}
      ${in_ && !p.shut ? `<h3>What should ${he(p)} do?</h3>${asks(g, p)}` : ''}
      <h3>${!on ? `What ${he(p)} told us` : `What ${he(p)}’s told us`}</h3>${got.length ? `<div class="told" data-key="told">${got.map(t => `<p>${esc(t)}</p>`).join('')}${got.length < 3 ? `<small>${on ? 'There’s more to it than that.' : 'That’s as far as it got.'}</small>` : u ? `<small>${esc(u.line)}</small>` : ''}</div>` : `<p class="none">${on ? 'Nothing yet. Nobody’s asked.' : 'Nothing. Nobody asked.'}</p>`}
      ${on && ties.length ? `<h3>Who ${he(p)}’s close to</h3><ul class="ties" data-key="ties">${ties.slice(0, 8).map(([t, q]) => `<li class="${t === 'Not speaking' ? 'down' : ''}">${face(q)}<b>${esc(q.name)}</b><small>${t}</small></li>`).join('')}</ul>` : ''}
      ${p.keeps?.length ? `<h3>What ${he(p)} carries</h3><ul class="keeps">${p.keeps.map(k => `<li>${esc(big(k.what))}<small>${esc(k.of)}’s</small></li>`).join('')}</ul>` : ''}
      <p class="did">${n === 1 ? 'One day' : `${n} days`} with us${p.from ? '' : ', from the first morning'}.${did ? ` ${esc(did)}.` : ''}</p></div>`;
  }
  $('#home').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.eye) return eye(group(g, +d.eye)); if ('back' in d) { if (tab === 'people' && looking) { looking = 0; $('#home').dataset.tab = 'person'; showHome(); return go(); } tab = tab === 'sort' ? 'places' : from; return showHome(); } if (d.sort) { kind = d.sort; tab = 'sort'; return showHome(); } if (d.see) { looking = +d.see; tab = 'people'; $('#home').dataset.tab = 'list'; return showHome(); } if (d.sit) return sitWith(+d.sit); if (d.out) { L.release(sim.member(g, +d.out)); sound.play('door', { near: .4 }); keep(); return drawHome(); } if (d.away) { L.shutAway(g, sim.member(g, +d.away)); sound.play('door', { near: .4 }); keep(); return drawHome(); } if ('light' in d) { lightUp(!g.light); return drawHome(); } if ('dinner' in d) return dinner(); if (d.off) { d.off === '1' ? Mo.rest(g) : Mo.work(g); J.share(g); sound.play('grab', { near: .4 }); keep(); drawHome(); const b = J.hands(g, 'boil')[0]; return hint(d.off === '1' ? `Everybody’s stopped work ${Mo.till(g)}.${b ? ` ${b.name}’s just keeping an eye on the water.` : ''}` : 'Back to work.'); }
    if (d.put) return putIn(d.put); if (d.fetch) return fetch_(d.fetch); if (d.quiet) { const b = H.held(g, +d.quiet); Town.quiet(g, b); sound.play('grab', { near: .5 }); keep(); drawHome(); draw(true); return hint(b.job === 'snares' ? b.quiet ? 'Nobody will go out to the snares for now.' : 'Somebody will go round the snares every morning.' : b.off ? b.quiet ? `The ${H.JOB[b.job][0].toLowerCase()}’s turned off. It isn’t using any fuel.` : 'There’s no fuel to run it on.' : `The ${H.JOB[b.job][0].toLowerCase()}’s running again.`); }
    if (d.pace) { speed = +d.pace; go(); dock(); return drawHome(); } if (d.tab) { tab = d.tab; looking = 0; return showHome(); } if (d.job) { use(d); showHome(); return go(); } if ('sound' in d) { sound.on = !sound.on; save({ mute: !sound.on }); sound.play('good', { near: .5 }); return drawHome(); }
    if (d.open) return openJob(d.open); if (d.make) return makeOf(+d.make); if (d.run) return runCard(+d.run); if (d.fix) return mend(d.fix, d.id); if (d.seek) return find_(d.seek); if (d.visit) { close(); return visit(+d.visit); } if (d.camp) { close(); return theirs(+d.camp); } if ('free' in d) { const t = Wa.letgo(g); sound.play('door', { near: .3 }); keep(); drawHome(); return t && hint(t); } if ('meet' in d) { if (!Wa.meet(g)) return drawHome(); keep(); close(); return go(); } if (d.shut) { H.boardUp(g, H.held(g, +d.shut)); sound.play('hammer', { near: .4 }); keep(); return openJob('shut' + d.shut); }
    if ('own' in d) { const t = d.task; if (d.own) { const p = sim.member(g, +d.own); J.put(g, p, p.own === t ? '' : t); } else for (const p of g.people) if (p.own === t) J.put(g, p, ''); sound.play('grab', { near: .4 }); keep(); return drawHome(); } if ('ask' in d) { J.put(g, sim.member(g, +d.id), d.ask); sound.play('grab', { near: .4 }); keep(); return drawHome(); }
    if (b.dataset.save === 'out') { keep(); exportSave(`dead-reckoning-day-${sim.day(g.t)}.json`).then(t => t && hint(t)); } if (b.dataset.save === 'in') load();
    if (b.dataset.save === 'new') note('Leave them to it?', `<p>${esc(names(sim.living(g).map(p => p.id)))} won’t be here when you come back.</p>`, [['Start again', reset], ['Stay', () => showHome(), '', true]]);
  });
  const load = () => importSave().then(ok => { if (ok) { g = null; location.reload(); } else if (ok === false) note('That isn’t a saved game', '', [['Close', () => {}]]); });

  document.addEventListener('visibilitychange', () => { if (document.hidden && g) { speed = 0; looping = false; turn++; keep(); dock(); } });
  addEventListener('pagehide', () => g && keep());
  if (g) { g.hands = true; told = g.log.length; dock(); map.once('load', () => { M.base(g.base.id); draw(true); if (sim.over(g)) ended(); else if (g.event?.kind === 'done') happened(); else if (g.ask) trouble(); else if (g.deed) doing(); else if (g.raid) { const r = g.runs.find(q => q.id === g.raid.run); r ? inside.open(g, r) : g.raid = null; } else if (g.event) happened(); }); land(); }
  return { inside, stage, dark: dark_, get on() { return !!g; }, get g() { return g; }, isBase: id => g?.base.id === id, begin, card, distance, addStop, take: b => { plan = null; if (sim.emptied(g, b.id) && !g.places[b.id]?.kept) return movein(b); addStop(b, true); }, tap: at => !$('#note').hidden || tap(at), road: street_, bar: id => !!g && bar(id), openRing, get ring() { return rm; }, get ground() { return ground; }, H, goHome, wash, load, resume: go, draw, get plan() { return plan; }, dock, showPlan: () => showPlan(true), setSpeed: s => { speed = s; go(); } };
}
