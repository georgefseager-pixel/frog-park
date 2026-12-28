// The S.A.F.E. House under your fingers: picking people up, the circles over their heads, choosing what to build and starting the clock.
// The rules are in sim/house.js and the rooms are in view/house.js. This is the only thing that moves time on.
import * as H from '../sim/house.js'; import { House } from '../view/house.js'; import { SETS } from '../view/rooms.js'; import { ROOMS, HOUSE, BONDS, EXPERIMENTS, WORK } from '../data/house.js'; import { SQUAD } from '../data/units.js'; import { KIT, WOUNDS } from '../data/kit.js'; import { T } from '../data/tuning.js'; import { rankOf } from '../sim/run.js'; import { CHAT, DEAR } from '../data/home.js'; import { portrait } from './portraits.js'; import { icon } from './icons.js'; import { el } from './hud.js';

const nm = k => SQUAD[k].name, pic = (k, hurt) => `<div class="pic">${portrait(k, SQUAD[k].color, { look: hurt ? 'pain' : 'armour' })}</div>`, ROUND = 2 * Math.PI * 15, any = l => l[Math.floor(Math.random() * l.length)], FAST = 4;
const hearts = lv => `<i class="hs-hearts" aria-label="Bond ${lv} of 4">${[0, 1, 2, 3].map(k => `<b class="${k < lv ? 'on' : ''}">${icon(k < lv ? 'heart' : 'heart0')}</b>`).join('')}</i>`;
const what = p => p.bond?.how === 'more' ? 'Together' : p.bond?.how ? BONDS[4].name : '';   // what the two of you are
const LEARN = ['Everybody is in the break room. Pick somebody up and drop them in another room.', 'Now find something for everybody else to do, then start the clock.', 'The clock stops whenever somebody finishes, so you can move them. Nobody knows when the siren will go.'];

export class Base {
  // o: stage, screens, snd, R, me ('george' or 'rosie'), save(), go('map' | 'title' | 'people'), scene(kind, level): plays it and comes back, with 'friend' or 'more' if it's the fourth. fresh(kind, level): is there anything to play, or have they seen it?
  constructor(o) { Object.assign(this, o); this.house = new House(o.stage, o.me === 'george' ? '#a9e8ae' : '#ffb7cb'); this.house.noise = n => this.noise(n); this.on = false; this.fast = false; this.pops = []; this.queue = []; this.told = +(localStorage.getItem('safe/house') || 0); for (const p of o.R.alive) if (p.bond?.lv > 1 && !p.bond.due) p.bond.due = [2, 3].filter(n => n <= p.bond.lv);   /* a run from before those talks were written */ this.fill(); this.show(); }
  get h() { return this.R.s.house; }
  fill() { const slot = {}; for (const p of this.R.alive) { const r = this.h.at[p.kind]?.room || 'rest'; slot[r] ??= 0; this.house.add(p.kind).enter(r, Array.isArray(SETS[r].spots) ? slot[r]++ : 0); } }
  noise(n) { if (!this.on && n !== 'land') return; const S = { hammer: ['tink', 0.28], punch: ['thump', 0.22], solder: ['zap', 0.05], land: ['land', 0.4] }[n]; if (S) this.snd.play(S[0], { v: S[1], vary: 0.14 }); }

  // ---- the page ----
  show(mid) {   // mid: in between a talk and what it was worth
    const R = this.R, last = R.s.night >= T.nights; document.body.classList.add('home'); this.snd.tune('home');
    const s = this.el = this.screens.open('hs', `<div class="hs-top"><div class="hs-night"><b>${last ? 'The last night' : `Night ${R.s.night} of ${T.nights}`}</b><span class="hs-sky"></span></div><button class="sq" data-go="people" aria-label="The squad">${icon('people')}</button><button class="sq" data-go="title" aria-label="Leave">${icon('x')}</button></div><div class="hs-over"></div><div class="hs-dock"><p class="hs-hint" aria-live="polite"></p><div class="hs-row"><button class="hs-b" data-go="again">${icon('keep')}<span>Same as before</span></button><button class="hs-b hs-play" data-go="play"></button><button class="hs-b" data-go="fast">${icon('fast')}<span>Faster</span></button></div></div>`, (go, b) => this.press(go, b));
    this.over = s.querySelector('.hs-over'); this.hintEl = s.querySelector('.hs-hint'); this.rings = new Map(); this.plates = {}; this.pops = [];
    for (const k in ROOMS) { const p = this.plates[k] = el('button', 'hs-plate', `<i>${icon(ROOMS[k].icon)}</i><span><b>${ROOMS[k].name}</b><small></small></span>`); p.dataset.go = 'room'; p.dataset.room = k; p.style.setProperty('--tint', SETS[k].tint); this.over.append(p); }
    s.addEventListener('pointerdown', e => this.down(e)); s.addEventListener('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, e => this.up(e));
    this.size(); this.draw(); if (this.h.rung) this.alarm(true); else if (this.h.news?.length) this.news(); else { this.hint(); if (!mid && !this.queue.length && (this.queue = H.dues(R)).length) this.wait = 1.1; }
  }
  size() { if (!this.el) return; const t = this.el.querySelector('.hs-top'), d = this.el.querySelector('.hs-dock'); this.house.resize(t.offsetHeight, d.offsetHeight); this.place(); }
  // labels hang in front of people's legs: tapping one is the room, dragging from one is whoever's behind it
  plateAt(x, y) { for (const k in this.plates) { const r = this.plates[k].getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return k; } return null; }
  place() { for (const k in this.plates) { const f = this.house.frameOf(k), p = this.plates[k]; p.style.transform = `translate(${Math.round(f.x + 3)}px,${Math.round(f.y + f.h - 3)}px) translateY(-100%)`; /* along the floor: at the top they covered people's faces */ p.style.maxWidth = Math.round(f.w - 6) + 'px'; } }
  hint(text, cls = '') { const n = this.told; this.hintEl.className = 'hs-hint ' + cls; this.hintEl.innerHTML = text || (n < LEARN.length ? LEARN[n] : H.busy(this.R).length ? (this.on ? 'Tap anybody to see how they are.' : 'Move anybody you like, then start the clock.') : 'Nobody has anything to do.'); }
  learn(n) { if (this.told === n) { this.told++; localStorage.setItem('safe/house', this.told); } }
  draw() {
    const R = this.R, h = this.h, q = c => this.el.querySelector(c), play = q('.hs-play'), sh = h.build && H.builds(R).find(b => b.id === h.build), st = h.study && H.studies(R).find(e => e.id === h.study); play.innerHTML = `${icon(this.on ? 'pause' : 'play')}<span>${this.on ? 'Stop' : 'Start'}</span>`; play.classList.toggle('on', this.on); q('[data-go=fast]').classList.toggle('on', this.fast); q('[data-go=again]').disabled = !Object.entries(h.last || {}).some(([k, w]) => w.room !== 'rest' && h.at[k]?.room === 'rest');
    const say = { shop: sh ? `${sh.n}/${sh.loops} ${KIT[sh.id].name}` : H.builds(R).length ? 'Choose what to build' : '', lab: st ? `${st.n}/${st.loops} ${st.name}` : H.studies(R).some(e => e.open) ? 'Choose an experiment' : '' }; for (const k in this.plates) { const s = this.plates[k].querySelector('small'); s.textContent = say[k] || ''; this.plates[k].classList.toggle('ask', !!say[k] && !(k === 'shop' ? sh : st)); }
    this.occ = {}; for (const p of R.alive) if (h.at[p.kind]) this.occ[h.at[p.kind].room] = 1; this.piece = !!h.build;
  }

  // ---- buttons ----
  press(go, b) {
    const R = this.R, d = b.dataset; if (this.dragged) return; if (go === 'play') return this.h.rung ? 0 : this.on ? this.stop() : this.start(); if (go === 'fast') { this.fast = !this.fast; return this.draw(); }
    if (go === 'answer') return this.go('map'); if (go === 'title' || go === 'people') { this.stop(); return this.go(go); } if (go === 'shut') { this.shut(); if (this.queue.length) this.wait = 0.3; return; } if (go === 'news') { this.h.news = []; this.save(); this.shut(); return this.next(); }
    if (go === 'again') { for (const k of H.again(R)) { const w = this.h.at[k]; this.house.people.get(k).enter(w.room, this.slot(w.room, k), 'door'); } this.snd.tap(); this.learn(0); this.save(); this.draw(); return this.hint(); }
    if (go === 'room') return this.h.rung ? 0 : d.room === 'shop' || d.room === 'lab' ? this.choose(d.room) : this.about(d.room);
    if (go === 'keep') { H.keep(R, d.kind); this.save(); return this.card(d.kind); } if (go === 'set') { (d.room === 'shop' ? H.setBuild : H.setStudy)(R, d.id); this.save(); this.shut(); this.draw(); return this.hint(); }
  }
  start() { for (const k of H.wander(this.R)) this.house.people.get(k).enter('rest', 0, 'door'); this.shut(); this.on = true; this.learn(1); this.snd.tap(); this.draw(); this.hint(); }
  stop() { this.on = false; this.draw(); }

  // ---- fingers ----
  down(e) {
    this.dragged = false; if (e.target.closest('button,.hs-card') || this.h.rung || this.held) return; const p = this.house.who(e.clientX, e.clientY); this.at = { x: e.clientX, y: e.clientY, p, id: e.pointerId, k: this.plateAt(e.clientX, e.clientY) }; if (this.sheet) { this.shut(); if (this.queue.length) this.wait = 0.6; }
  }
  move(e) {
    const a = this.at; if (!a || e.pointerId !== a.id) return; if (!this.held) { if (!a.p || Math.hypot(e.clientX - a.x, e.clientY - a.y) < 7) return; this.lift(a.p); try { this.el.setPointerCapture(e.pointerId); } catch {} } this.carry(e.clientX, e.clientY);
  }
  up(e) {
    const a = this.at; if (!a || e.pointerId !== a.id) return; this.at = null; if (this.held) return this.drop(e.type === 'pointercancel'); if (e.type === 'pointercancel') return; if (a.k) return this.press('room', this.plates[a.k]); if (a.p) return this.card(a.p.kind); const q = this.house.pick(a.x, a.y), k = this.house.roomAt(q.x, q.y, 0); if (k && ROOMS[k]) this.press('room', this.plates[k]);
  }
  lift(p) { const kind = p.kind; this.held = p; this.dragged = true; p.held = true; p.way = []; p.show = 1; p.drop = undefined; p.vx = 0; this.can = {}; for (const k in ROOMS) { const o = H.offer(this.R, kind, k); this.can[k] = k === 'rest' || o.ok || o.pick; const s = this.plates[k].querySelector('small'); s.textContent = k === 'rest' && !o.ok ? 'Sit down' : o.text; this.plates[k].classList.toggle('no', !this.can[k]); } this.el.classList.add('carrying'); this.snd.play('whoosh', { v: 0.35, rate: 1.3 }); this.say(kind, 'held', 0.6); }
  carry(x, y) { const p = this.held, q = this.house.pick(x, y, 0.55), px = this.px ?? q.x; p.vx += ((q.x - px) * 9 - p.vx) * 0.5; this.px = q.x; p.x = q.x; p.y = q.y - 0.55; this.finger = q; const k = this.house.roomAt(q.x, q.y), r = k && ROOMS[k] ? k : null; if (r !== this.hot) { this.hot = r; for (const n in this.plates) this.plates[n].classList.toggle('hot', n === r); if (r) this.snd.play('click', { v: 0.25, rate: this.can[r] ? 1.2 : 0.7 }); const s = r && H.offer(this.R, p.kind, r).text; this.hint(r ? `<b>${ROOMS[r].name}</b>${s ? `: ${s.charAt(0).toLowerCase() + s.slice(1)}` : ''}` : `Drop ${nm(p.kind)} in a room.`, r && !this.can[r] ? 'no' : ''); } }
  slot(room, kind) { if (!Array.isArray(SETS[room].spots)) return 0; const used = H.inside(this.R, room).filter(p => p.kind !== kind).map(p => this.house.people.get(p.kind).slot); for (let k = 0; k < SETS[room].spots.length; k++) if (!used.includes(k)) return k; return 0; }
  drop(off) {
    const p = this.held, kind = p.kind, r = off ? null : this.hot, H3 = this.house, was = this.h.at[kind].room; this.held = null; this.hot = null; this.px = undefined; p.held = false; for (const n in this.plates) this.plates[n].classList.remove('hot', 'no'); this.el.classList.remove('carrying'); this.can = null; setTimeout(() => { this.dragged = false; }, 60);
    const o = r && H.offer(this.R, kind, r), good = r && (r === 'rest' || o.ok || o.pick); if (!good || r === was) { p.putBack(); if (r && !good) { this.snd.no(); this.draw(); return this.hint(`${nm(kind)}: ${o.text.charAt(0).toLowerCase() + o.text.slice(1)}.`, 'no'); } this.draw(); return this.hint(); }
    // full: whoever is nearest to where they were let go gives up their place
    const there = H.inside(this.R, r).map(q => H3.people.get(q.kind)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)), { moved } = H.put(this.R, kind, r, there[0]?.kind); if (moved) { const m = H3.people.get(moved); p.slot = m.slot; m.enter('rest', 0, 'door'); }
    const [ax, ay] = H3.at[r], w = H3.rooms[r].w; p.x = Math.max(ax + 0.3, Math.min(ax + w - 0.3, p.x)); p.z = -0.35; p.enter(r, moved ? p.slot : this.slot(r, kind), 'in'); p.drop = ay; p.y = Math.max(ay + 0.02, p.y); this.save(); this.learn(0); this.draw(); this.hint(); this.say(kind, r, 0.7); if (o.pick) setTimeout(() => this.el && !this.held && this.choose(r), 420);
  }

  // ---- cards ----
  shut() { this.sheet?.remove(); this.sheet = null; }
  open(html, cls = '') { this.shut(); this.sheet = el('div', 'hs-card ' + cls, html); this.el.append(this.sheet); return this.sheet; }
  card(kind) {
    const R = this.R, p = R.who(kind), q = R.sheet(p), w = this.h.at[kind], b = H.bondOf(p), o = H.offer(R, kind, w.room), rest = w.room === 'rest'; this.snd.tap(); this.open(`<div class="hs-who" style="--c:${SQUAD[kind].color}">${pic(kind, p.wounds.length)}<div><b>${nm(kind)}</b><small>${SQUAD[kind].role}, ${rankOf(p).name.toLowerCase()}</small><small class="${p.wounds.length ? 'bad' : ''}">${q.hp} health${p.wounds.length ? `. ${p.wounds.map(x => WOUNDS[x.id].name).join(', ')}` : p.rested ? '. Well rested' : ''}</small>${hearts(b.lv)}${b.how ? `<small class="hs-us">${what(p)}</small>` : ''}</div><button class="sq" data-go="shut" aria-label="Close">${icon('x')}</button></div>${b.lv ? `<p class="hs-perk"><b>${BONDS[b.lv].perk}</b> ${H.perkText(kind, b.lv)}</p>` : ''}<div class="hs-do"><span><b>${ROOMS[w.room].name}</b><small>${o.text}</small></span>${o.ok && !rest ? `<button class="hs-keep ${w.keep ? 'on' : ''}" data-go="keep" data-kind="${kind}" aria-pressed="${!!w.keep}">${icon('keep')}${w.keep ? 'Keeping at it' : 'Keep at it'}</button>` : ''}</div>`);
  }
  about(k) { const r = ROOMS[k], n = H.inside(this.R, k).length; this.snd.tap(); this.open(`<div class="hs-head"><i class="ic">${icon(r.icon)}</i><h2>${r.name}</h2><button class="sq" data-go="shut" aria-label="Close">${icon('x')}</button></div><p>${r.text}</p><p class="dim">${k === 'rest' ? 'Room for everybody.' : `Room for ${r.spaces === 1 ? 'one' : 'two'}${n ? `. ${n === r.spaces ? 'Full' : 'One in there now'}` : ''}.`}</p>`); }
  choose(k) {
    const R = this.R, shop = k === 'shop', list = shop ? H.builds(R).map(b => ({ id: b.id, name: b.name, text: b.text, icon: b.icon, loops: WORK[b.id], n: b.n, open: true, on: this.h.build === b.id })) : H.studies(R).map(e => ({ ...e, on: this.h.study === e.id })); this.snd.tap(); if (!shop) list.sort((a, b) => b.open - a.open || a.known - b.known); if (shop) list.sort((a, b) => b.on - a.on || b.n - a.n || a.loops - b.loops);
    this.open(`<div class="hs-head"><i class="ic">${icon(ROOMS[k].icon)}</i><h2>${ROOMS[k].name}</h2><button class="sq" data-go="shut" aria-label="Close">${icon('x')}</button></div><p>${ROOMS[k].text}</p><div class="hs-list">${list.map(x => `<button class="gear ${x.on ? 'on' : ''}" data-go="set" data-room="${k}" data-id="${x.id}" ${x.open ? '' : 'disabled'}><i class="ic">${icon(x.icon)}</i><span><b>${x.name}</b><small>${x.known ? 'Done. ' + x.text : x.open ? x.text : x.locked}</small></span><i class="hs-pips" aria-label="${x.n} of ${x.loops} done">${x.known ? '' : Array.from({ length: x.loops }, (_, i) => `<b class="${i < x.n ? 'on' : ''}"></b>`).join('')}</i></button>`).join('') || '<p class="dim">Nothing left to build.</p>'}</div>`, 'tall');
  }
  // what the ones who stayed behind got done
  news() { const L = this.h.news; this.queue = H.dues(this.R); this.open(`<div class="hs-head"><h2>While you were out</h2></div><div class="hs-news">${L.map(e => `<div style="--c:${SQUAD[e.kind].color}">${pic(e.kind)}<span><b>${nm(e.kind)}</b><small>${ROOMS[e.room].name}: ${e.text}</small></span></div>`).join('')}</div><button class="big" data-go="news">Right</button>`); this.hint(' '); }

  // ---- things happening ----
  say(kind, what, odds = 1) { const how = this.R.who(kind)?.bond?.how, L = (what === 'held' || what === 'office') && how && Math.random() < 0.6 ? DEAR[kind][how] : CHAT[kind]?.[what]; if (!L || Math.random() > odds) return; const now = this.house.t; if (this.saidAt && now - this.saidAt < 2.5) return; this.saidAt = now; this.pop(kind, any(L), 'speak', 2.6); }
  pop(kind, text, cls, life = 1.7) { const p = this.house.people.get(kind); if (!p || !this.over) return; for (const o of [...this.pops]) if (o.p === p && o.cls === cls) { o.e.remove(); this.pops.splice(this.pops.indexOf(o), 1); } const e = el('div', 'hs-pop ' + cls, text); this.over.append(e); this.pops.push({ e, p, t: 0, life, cls }); }
  happen(ev) {
    let halt = false; for (const e of ev) {
      if (e.siren) { this.alarm(); return; } const p = this.house.people.get(e.kind); if (!e.keep) { halt = true; p.done = 1.3; } this.pop(e.kind, e.text, e.big ? 'grand' : 'good', e.big ? 2.6 : 1.7); this.snd.play(e.big ? 'saved' : 'heal', { v: e.big ? 0.8 : 0.5 }); if (e.level) this.queue = H.dues(this.R); this.last = e;
      if (e.made || e.study) for (const w of H.inside(this.R, e.room)) if (w.kind !== e.kind) this.house.people.get(w.kind).done = 1.3;
    }
    if (halt || this.queue.length) { this.on = false; const e = ev.find(q => !q.keep) || ev[0], o = H.offer(this.R, e.kind, this.h.at[e.kind].room), n = nm(e.kind); this.learn(2); this.hint(e.made ? `<b>${KIT[e.made].name}</b> is finished, and in the stores.` : e.study ? `<b>${EXPERIMENTS[e.study].name}</b> is finished. ${EXPERIMENTS[e.study].text}` : `${n} is done. ${o.ok ? 'Move them, or start the clock for another go.' : 'Find them something else to do.'}`, 'good'); this.wait = this.queue.length ? 1.2 : 0; }
    this.save(); this.draw(); if (this.sheet && !halt) this.shut();
  }
  // a bond's got to the next level: talk about it, then say what it does
  async next() {
    if (this.h.rung) return; const e = this.queue.shift(); if (!e) { if (!this.sheet && this.el) this.hint(); return; } const R = this.R, p = R.who(e.kind), play = this.fresh(e.kind, e.level); this.stop();
    if (play) { this.leave(); const how = await this.scene(e.kind, e.level); if (this.gone) return; if (e.level > 3) p.bond.how = how || 'friend'; } H.talked(p, e.level); this.save(); if (play) this.show(true);
    this.snd.play('bloom', { v: 0.8 }); this.open(`<div class="hs-bond" style="--c:${SQUAD[e.kind].color}">${pic(e.kind)}<div>${hearts(e.level)}<small>${nm(e.kind)}${e.level > 3 ? `. ${what(p)}` : ''}</small><h2>${BONDS[e.level].perk}</h2><p>${H.perkText(e.kind, e.level)}</p></div></div><button class="big" data-go="shut">Good to know</button>`);
  }
  alarm(quiet) { this.on = false; this.shut(); this.draw(); this.save(); this.el.classList.add('rung'); if (this.held) this.drop(true); this.snd.tune('none'); this.snd.siren(); this.hint(' '); const d = this.el.querySelector('.hs-row'); d.innerHTML = '<button class="big" data-go="answer">Answer the call</button>'; if (!quiet) { const k = any(this.R.alive).kind; setTimeout(() => this.el && this.say(k, 'siren'), 700); } }

  // ---- the clock ----
  tick(dt) {
    const R = this.R, h = this.h; if (!this.el || this.hide) return; if (this.on && !this.held) { const ev = H.tick(R, dt * (this.fast ? FAST : 1)); if (ev.length) this.happen(ev); } if (this.wait > 0 && (this.wait -= dt) <= 0) this.next();
    this.house.tick(dt, { on: this.on && !this.held, fast: this.fast, occ: this.occ, can: this.can, hot: this.hot, red: h.rung, piece: this.piece, day: Math.min(1, h.t / HOUSE.siren[1] * 1.15) }); if (!this.el) return;
    for (const p of R.alive) {
      const q = this.house.people.get(p.kind); let g = this.rings.get(p.kind); if (!q) continue; if (!g) { const e = el('div', 'hs-ring', `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" stroke-dasharray="${ROUND}"/></svg><i></i>`); e.style.setProperty('--c', SQUAD[p.kind].color); this.over.append(e); this.rings.set(p.kind, g = { e, v: e.querySelector('.v'), i: e.querySelector('i') }); }
      const w = h.at[p.kind], ok = w && H.offer(R, p.kind, w.room).ok, d = H.doneIn(R, p.kind, w.room), see = ok && !q.held && !q.way.length && q.drop === undefined && !h.rung && (w.room !== 'rest' || d > 0 || this.on); if (g.see !== see) { g.see = see; g.e.classList.toggle('on', !!see); } if (!see) continue; const [x, y, z] = q.ring, s = this.house.screen(x, y, z); g.e.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; g.v.style.strokeDashoffset = (ROUND * (1 - d)).toFixed(2); if (g.room !== w.room) { g.room = w.room; g.i.innerHTML = icon(ROOMS[w.room].icon); } if (g.keep !== w.keep) { g.keep = w.keep; g.e.classList.toggle('keep', !!w.keep); }
    }
    for (const o of [...this.pops]) { o.t += dt; const [x, y, z] = o.p.head, s = this.house.screen(x, y, z), k = Math.min(1, o.t * 6), m = o.e.offsetWidth / 2 + 6; o.e.style.transform = `translate(${Math.max(m, Math.min(innerWidth - m, s.x)).toFixed(1)}px,${(s.y - (o.cls === 'speak' ? 12 : 16 + o.t * 12)).toFixed(1)}px) translate(-50%,-100%) scale(${(0.6 + 0.4 * k).toFixed(2)})`; o.e.style.opacity = o.t > o.life - 0.3 ? Math.max(0, (o.life - o.t) / 0.3) : 1; if (o.t >= o.life) { o.e.remove(); this.pops.splice(this.pops.indexOf(o), 1); } }
  }
  leave() { this.shut(); this.el = null; this.over = null; this.pops = []; document.body.classList.remove('home'); }
  dispose() { this.gone = true; this.leave(); this.house.dispose(); }
}
