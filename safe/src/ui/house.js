// The S.A.F.E. House under your fingers: picking people up, the circles over their heads, choosing what to build and starting the clock.
// The rules are in sim/house.js and the rooms are in view/house.js. This is the only thing that moves time on.
import * as H from '../sim/house.js'; import { House } from '../view/house.js'; import { SETS } from '../view/rooms.js'; import { ROOMS, HOUSE, BONDS, EXPERIMENTS } from '../data/house.js'; import { SQUAD, MOTHS } from '../data/units.js'; import { DISTRICTS } from '../data/districts.js'; import { KIT, TIERS, WOUNDS, nextRank, brings } from '../data/kit.js'; import { rankOf } from '../sim/run.js'; import { CHAT, DEAR } from '../data/home.js'; import { portrait } from './portraits.js'; import { icon } from './icons.js'; import { el } from './hud.js'; import { FACE, YOU } from '../data/faces.js'; import { wear, look as clad, eyes } from '../view/wear.js'; import { file, full, ahead, thing, tier, toned, sign } from './pics.js'; import { lineup } from './nights.js';

const nm = k => SQUAD[k].name, pic = (k, hurt) => `<div class="pic">${portrait(k, SQUAD[k].color, { look: hurt ? 'pain' : '' })}</div>`, ROUND = 2 * Math.PI * 15, any = l => l[Math.floor(Math.random() * l.length)], FAST = 4;
const hearts = lv => `<i class="hs-hearts" aria-label="Bond ${lv} of 4">${[0, 1, 2, 3].map(k => `<b class="${k < lv ? 'on' : ''}">${icon(k < lv ? 'heart' : 'heart0')}</b>`).join('')}</i>`;
const what = p => p.bond?.how === 'more' ? 'Together' : p.bond?.how ? BONDS[4].name : '';   // what the two of you are
const LEARN = ['Pick somebody up and drop them in another room.', 'Give everybody something to do, then start the clock.', 'They carry on until a job is finished. The siren could go at any time.'];
const YOURS = { rosie: '#ff6b9d', george: '#3fc07c' }, RED = '#e3263c';   // the slab along the bottom: yours, or the colour of whoever you've picked up
const BOLD = { rest: '#ff8a4f', office: '#ffb52e', med: '#38ddd0', train: '#ff5746', shop: '#ffc61a', lab: '#37e08c' };   // every room's own colour
const leaning = (src, [x, y]) => `<i class="slant"></i><div class="lead in"><img src="${src}" alt="" decoding="async" draggable="false" style="--x:${x / 100};--y:${y / 100}"></div>`;

export class Base {
  // o: stage, screens, snd, R, me ('george' or 'rosie'), save(), go('map' | 'title' | 'people'), scene(kind, level): plays it and comes back, with 'friend' or 'more' if it's the fourth. fresh(kind, level): is there anything to play, or have they seen it?
  constructor(o) { Object.assign(this, o); this.house = new House(o.stage, o.me === 'george' ? '#a9e8ae' : '#ffb7cb'); this.house.noise = n => this.noise(n); this.on = false; this.fast = false; this.pops = []; this.queue = []; this.done = []; this.told = +(localStorage.getItem('safe/house') || 0); for (const p of o.R.alive) if (p.bond?.lv > 1 && !p.bond.due) p.bond.due = [2, 3].filter(n => n <= p.bond.lv);   /* a run from before those talks were written */ this.fill(); this.show(); }
  get h() { return this.R.s.house; }
  fill() { const slot = {}; for (const p of this.R.alive) { const r = this.h.at[p.kind]?.room || 'rest'; slot[r] ??= 0; this.house.add(p.kind).enter(r, Array.isArray(SETS[r].spots) ? slot[r]++ : 0); } }
  noise(n) { if (!this.on && n !== 'land') return; const S = { hammer: ['tink', 0.28], punch: ['thump', 0.22], solder: ['zap', 0.05], land: ['land', 0.4] }[n]; if (S) this.snd.play(S[0], { v: S[1], vary: 0.14 }); }

  // ---- the page ----
  show(mid) {   // mid: in between a talk and what it was worth
    const R = this.R, next = R.soon; document.body.classList.add('home'); wear(Object.keys(SQUAD)); this.snd.tune('home'); ahead([...['neutral', 'upset'].map(l => `${this.me}-${l}.webp`), ...R.alive.flatMap(p => [`${p.kind}-casual.webp`, `${p.kind}-casual-head.webp`, `${p.kind}-upset-head.webp`])], true); ahead(Object.keys(EXPERIMENTS).map(k => `ant-${k.slice(5)}.webp`));
    const s = this.el = this.screens.open('hs', `<div class="hs-top"><div class="hs-night"><b>Night ${R.s.night}</b><small class="${R.left ? '' : 'now'}">${next.name} ${next.when}</small></div><button class="sq" data-go="people" aria-label="The squad">${icon('people')}</button><button class="sq" data-go="title" aria-label="Leave">${icon('x')}</button></div><div class="hs-over"></div><div class="hs-dock"><i class="slant"></i><div class="lead"><img alt="" decoding="async" draggable="false"></div><div class="hs-hint" aria-live="polite"></div><div class="hs-row"><button class="hs-play" data-go="play"></button><button class="hs-b" data-go="fast">${icon('fast')}<span>Faster</span></button><button class="hs-b" data-go="again">${icon('keep')}<span>Same again</span></button></div></div>`, (go, b) => this.press(go, b));
    this.leading = null; this.front(); this.over = s.querySelector('.hs-over'); this.hintEl = s.querySelector('.hs-hint'); this.rings = new Map(); this.plates = {}; this.pops = [];
    for (const k in ROOMS) { const p = this.plates[k] = el('button', 'hs-plate', `<i>${sign(ROOMS[k].art)}</i><span><b>${ROOMS[k].name}</b><small></small></span>`); p.dataset.go = 'room'; p.dataset.room = k; p.style.setProperty('--tint', SETS[k].tint); this.over.append(p); }
    s.addEventListener('pointerdown', e => this.down(e)); s.addEventListener('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, e => this.up(e));
    this.size(); this.draw(); if (this.h.rung) this.alarm(true); else if (this.h.news?.length) this.news(); else { if (!this.greeted) this.hello = 4; this.greeted = true; this.gloom(); if (!mid && !this.queue.length && (this.queue = H.dues(R)).length) this.wait = 1.1; }
  }
  size() { if (!this.el) return; const t = this.el.querySelector('.hs-top'), d = this.el.querySelector('.hs-dock'); this.house.resize(t.offsetHeight, d.offsetHeight); this.place(); }
  // labels hang in front of people's legs: tapping one is the room, dragging from one is whoever's behind it
  plateAt(x, y) { for (const k in this.plates) { const r = this.plates[k].getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return k; } return null; }
  place() { this.right = Math.max(...Object.keys(this.plates).map(k => { const f = this.house.frameOf(k); return f.x + f.w; })); for (const k in this.plates) { const f = this.house.frameOf(k), p = this.plates[k]; p.style.transform = `translate(${Math.round(f.x + 3)}px,${Math.round(f.y + f.h - 3)}px) translateY(-100%)`; /* along the floor: at the top they covered people's faces */ p.style.maxWidth = Math.round(f.x + f.w > this.right - 9 ? Math.min(innerWidth - f.x - 12, Math.max(f.w - 6, 158)) : f.w - 6) + 'px'; } }   // on the right they can stick out past the end of the building
  // head: a name or a room, in big letters
  hint(text, cls = '', head = '') { const n = this.told, t = text ?? (n < LEARN.length ? LEARN[n] : H.busy(this.R).length ? '' : 'Nobody has anything to do.'); this.hintEl.className = 'hs-hint ' + cls; this.hintEl.innerHTML = `${head ? `<strong>${head}</strong>` : ''}${t ? `<span>${t}</span>` : ''}`; }
  // the day starts with whatever's going to get in the way of it, if anywhere the House needs has gone dark
  gloom() { if (this.R.dark && !this.h.t) setTimeout(() => this.el && !this.on && !this.h.rung && !this.held && this.say(any(this.R.alive).kind, 'dark', 0.75), 2100); const l = this.R.out.filter(d => DISTRICTS[d].lost.siren || DISTRICTS[d].lost.slow); if (!l.length || this.told < LEARN.length || this.h.t) return this.hint(); const n = l.map(d => DISTRICTS[d]); this.hint(n.map(d => d.lost.text).join(' '), 'no', n.length > 1 ? n.map(d => d.name.replace(/^(Old|The) /, '')).join(' and ') + ': dark' : `${n[0].name} is dark`); }
  // which district is holding a room up, if one is
  late(k) { const d = this.R.out.find(d => DISTRICTS[d].lost.slow?.[k]); return d ? ` <em class="late">${DISTRICTS[d].name} is dark, so everything takes twice as long.</em>` : ''; }
  // who's leaning in over the bottom: you, unless you've got hold of somebody or they've just finished
  front(who = this.me, look = who === this.me ? 'neutral' : clad(who)) {
    const e = this.el.querySelector('.hs-dock .lead'), i = e.firstChild, key = who + look, src = file(`${who}-${look}.webp`), [x, y] = who === this.me ? YOU[who][look] : eyes(who, look === 'upset'); this.el.style.setProperty('--c', this.h.rung ? RED : who === this.me ? YOURS[who] : SQUAD[who].color); if (this.leading === key) return; this.leading = key;
    e.className = 'lead'; if (i.getAttribute('src') !== src) i.src = src; i.style.setProperty('--x', x / 100); i.style.setProperty('--y', y / 100); i.decode().catch(() => {}).then(() => { if (this.leading !== key) return; void i.offsetWidth; e.className = 'lead in'; });
  }
  // a slash across the middle, the same one as a new turn in a fight
  slash(text, cls = '', color = '', stay, more) { const words = text.replace(/<[^>]*>/g, ''), b = el('div', `banner shown ${cls}`, `<i></i><span>${text}</span>`); this.slashed?.remove(); const box = this.slashed = el('div', 'hs-slash'); box.append(b); if (more) box.insertAdjacentHTML('beforeend', `<p>${more}</p>`); b.style.setProperty('--n', Math.max(words.length, 7)); if (color) b.style.setProperty('--c', color); this.el.append(box); this.snd.swipe(); if (!stay) setTimeout(() => box.remove(), cls === 'good' ? 2600 : 1250); }
  learn(n) { if (this.told === n) { this.told++; localStorage.setItem('safe/house', this.told); } }
  draw() {
    const R = this.R, h = this.h, q = c => this.el.querySelector(c), play = q('.hs-play'), sh = h.build && H.builds(R).find(b => b.id === h.build), st = h.study && H.studies(R).find(e => e.id === h.study); play.innerHTML = `${icon(this.on ? 'pause' : 'play')}<span>${this.on ? 'Stop' : 'Start'}</span>`; play.classList.toggle('on', this.on); this.el.classList.toggle('going', this.on); this.el.classList.toggle('quick', this.on && this.fast); q('[data-go=fast]').classList.toggle('on', this.fast); q('[data-go=again]').disabled = !Object.entries(h.last || {}).some(([k, w]) => w.room !== 'rest' && h.at[k]?.room === 'rest');
    const say = { shop: sh ? `${sh.n}/${sh.loops} ${KIT[sh.id].name}` : H.builds(R).length ? 'What to build?' : '', lab: st ? `${st.n}/${st.loops} ${st.name}` : H.studies(R).some(e => e.open) ? 'What to study?' : '' }; for (const k in this.plates) { const s = this.plates[k].querySelector('small'); s.textContent = say[k] || ''; this.plates[k].classList.toggle('wants', !!say[k] && !(k === 'shop' ? sh : st)); this.plates[k].classList.toggle('late', !!this.late(k)); }
    this.occ = {}; for (const p of R.alive) if (h.at[p.kind]) this.occ[h.at[p.kind].room] = 1; this.piece = !!h.build;
  }

  // ---- buttons ----
  press(go, b) {
    const R = this.R, d = b.dataset; if (this.dragged || this.sudden(b)) return; if (go === 'play') return this.h.rung ? 0 : this.on ? this.stop() : this.start(); if (go === 'fast') { if (!this.on && !this.h.rung) { this.fast = true; return this.start(); } this.fast = !this.fast; return this.draw(); }   // with the clock stopped, it's a way of starting it
   
    if (go === 'answer') return this.go('map'); if (go === 'title' || go === 'people') { this.stop(); return this.go(go); } if (go === 'shut') { this.shut(); return this.onward(); } if (go === 'news') { this.h.news = []; this.save(); this.shut(); return this.next(); }
    if (go === 'again') { for (const k of H.again(R)) { const w = this.h.at[k]; this.house.people.get(k).enter(w.room, this.slot(w.room, k), 'door'); } this.snd.tap(); this.learn(0); this.save(); this.draw(); return this.hint(); }
    if (go === 'room') return this.h.rung ? 0 : d.room === 'shop' || d.room === 'lab' ? this.choose(d.room) : this.about(d.room);
    if (go === 'set') { (d.room === 'shop' ? H.setBuild : H.setStudy)(R, d.id); this.save(); this.shut(); this.draw(); this.hint(); return this.onward(); }
  }
  start() { for (const k of H.wander(this.R)) this.house.people.get(k).enter('rest', 0, 'door'); this.shut(); this.on = true; this.front(); this.learn(1); this.snd.tap(); this.draw(); this.hint(); }
  stop() { this.on = false; this.draw(); }

  // ---- fingers ----
  down(e) {
    this.dragged = false; if (e.target.closest('button,.hs-card') || this.h.rung || this.held || this.sudden()) return; const p = this.house.who(e.clientX, e.clientY); this.at = { x: e.clientX, y: e.clientY, p, id: e.pointerId, k: this.plateAt(e.clientX, e.clientY) }; if (this.sheet) { this.shut(); this.onward(0.6); }
  }
  move(e) {
    const a = this.at; if (!a || e.pointerId !== a.id) return; if (!this.held) { if (!a.p || Math.hypot(e.clientX - a.x, e.clientY - a.y) < 7) return; this.lift(a.p); try { this.el.setPointerCapture(e.pointerId); } catch {} } this.carry(e.clientX, e.clientY);
  }
  up(e) {
    const a = this.at; if (!a || e.pointerId !== a.id) return; this.at = null; if (this.held) return this.drop(e.type === 'pointercancel'); if (e.type === 'pointercancel') return; if (a.k) return this.press('room', this.plates[a.k]); if (a.p) return this.card(a.p.kind); const q = this.house.pick(a.x, a.y), k = this.house.roomAt(q.x, q.y, 0); if (k && ROOMS[k]) this.press('room', this.plates[k]);
  }
  lift(p) { const kind = p.kind; this.held = p; this.dragged = true; p.held = true; p.way = []; p.show = 1; p.drop = undefined; p.vx = 0; this.can = {}; for (const k in ROOMS) { const o = H.offer(this.R, kind, k); this.can[k] = k === 'rest' || o.ok || o.pick; const s = this.plates[k].querySelector('small'); s.textContent = k === 'rest' && !o.ok ? 'Sit down' : o.text; this.plates[k].classList.toggle('no', !this.can[k]); } this.el.classList.add('carrying'); this.front(kind); this.hint('Which room?', '', nm(kind)); this.snd.play('whoosh', { v: 0.35, rate: 1.3 }); this.say(kind, 'held', 0.6); }
  carry(x, y) { const p = this.held, q = this.house.pick(x, y, 0.55), px = this.px ?? q.x; p.vx += ((q.x - px) * 9 - p.vx) * 0.5; this.px = q.x; p.x = q.x; p.y = q.y - 0.55; this.finger = q; const k = this.house.roomAt(q.x, q.y), r = k && ROOMS[k] ? k : null; if (r !== this.hot) { this.hot = r; for (const n in this.plates) this.plates[n].classList.toggle('hot', n === r); if (r) this.snd.play('click', { v: 0.25, rate: this.can[r] ? 1.2 : 0.7 }); const s = r && H.offer(this.R, p.kind, r).text; this.hint(r ? s : 'Which room?', r && !this.can[r] ? 'no' : '', r ? ROOMS[r].name : nm(p.kind)); } }
  slot(room, kind) { if (!Array.isArray(SETS[room].spots)) return 0; const used = H.inside(this.R, room).filter(p => p.kind !== kind).map(p => this.house.people.get(p.kind).slot); for (let k = 0; k < SETS[room].spots.length; k++) if (!used.includes(k)) return k; return 0; }
  drop(off) {
    const p = this.held, kind = p.kind, r = off ? null : this.hot, H3 = this.house, was = this.h.at[kind].room; this.held = null; this.hot = null; this.px = undefined; p.held = false; for (const n in this.plates) this.plates[n].classList.remove('hot', 'no'); this.el.classList.remove('carrying'); this.can = null; this.front(); setTimeout(() => { this.dragged = false; }, 60);
    const o = r && H.offer(this.R, kind, r), good = r && (r === 'rest' || o.ok || o.pick); if (!good || r === was) { p.putBack(); if (r && !good) { this.snd.no(); this.draw(); return this.hint(`${o.text}.`, 'no', nm(kind)); } this.draw(); return this.hint(); }
    // full: whoever is nearest to where they were let go gives up their place
    const there = H.inside(this.R, r).map(q => H3.people.get(q.kind)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)), { moved } = H.put(this.R, kind, r, there[0]?.kind); if (moved) { const m = H3.people.get(moved); p.slot = m.slot; m.enter('rest', 0, 'door'); }
    const [ax, ay] = H3.at[r], w = H3.rooms[r].w; p.x = Math.max(ax + 0.3, Math.min(ax + w - 0.3, p.x)); p.z = -0.35; p.enter(r, moved ? p.slot : this.slot(r, kind), 'in'); p.drop = ay; p.y = Math.max(ay + 0.02, p.y); this.save(); this.learn(0); this.draw(); this.hint(); this.say(kind, r, 0.7); if (o.pick) setTimeout(() => this.el && !this.held && this.choose(r), 420);
  }

  // ---- cards ----
  shut() { this.sheet?.remove(); this.sheet = null; }
  open(html, cls = '', color) { const head = q => q?.querySelector('h2')?.textContent, was = head(this.sheet); this.shut(); this.sheet = el('div', 'hs-card ' + cls, html); if (was && was === head(this.sheet)) this.sheet.classList.add('still'); if (color) this.sheet.style.setProperty('--c', color); this.el.append(this.sheet); return this.sheet; }
  head(title, color, ic, shut = true) { return `<div class="hs-head" style="--c:${color}">${ic ? `<i class="ic">${icon(ic)}</i>` : ''}<h2>${title}</h2>${shut ? `<button class="sq" data-go="shut" aria-label="Close">${icon('x')}</button>` : ''}</div>`; }
  // everything about somebody, with them leaning in beside it
  card(kind) {
    const R = this.R, p = R.who(kind), q = R.sheet(p), w = this.h.at[kind], b = H.bondOf(p), o = H.offer(R, kind, w.room), hurt = p.wounds.length > 0; this.snd.tap();
    this.open(`${leaning(full(kind, hurt), eyes(kind, hurt))}<button class="sq" data-go="shut" aria-label="Close">${icon('x')}</button><div class="hs-who"><h2>${nm(kind)}</h2><span class="hs-tag">${SQUAD[kind].role}, ${rankOf(p).name.toLowerCase()}</span><span class="hs-tag"><b>${q.hp}</b> health</span>${p.wounds.map(x => `<span class="hs-tag bad">${WOUNDS[x.id].name}</span>`).join('')}${p.rested ? '<span class="hs-tag good">Well rested</span>' : ''}<div class="hs-love">${hearts(b.lv)}${b.how ? `<em class="hs-us">${what(p)}</em>` : ''}</div>${b.lv ? `<p class="hs-perk"><b>${BONDS[b.lv].perk}</b>${H.perkText(kind, b.lv)}</p>` : ''}<p class="hs-perk hs-do" data-kind="${kind}"><b>${ROOMS[w.room].name}</b>${o.text}</p></div>`, 'one', SQUAD[kind].color);
  }
  // the top of a room's page: its name on its colour, with whoever's in there leaning over the edge of it
  hero(k, line, p) { const [x, y] = p ? eyes(p.kind, p.wounds.length) : []; return `<div class="hs-hero" style="--c:${BOLD[k]}"><i class="bk"></i>${p ? `<div class="who" style="--x:${x / 100};--y:${y / 100}"><img src="${full(p.kind, p.wounds.length)}" alt="" decoding="async" draggable="false"></div>` : `<i class="mark">${sign(ROOMS[k].art)}</i>`}<h2>${ROOMS[k].name}</h2><p>${line}</p><button class="sq" data-go="shut" aria-label="Close">${icon('x')}</button></div>`; }
  about(k) {
    const r = ROOMS[k], L = H.inside(this.R, k), free = k === 'rest' ? 0 : Math.max(0, r.spaces - L.length), l = L.map(p => ({ kind: p.kind, hurt: p.wounds.length, ...(k === 'train' ? { text: H.offer(this.R, p.kind, k).text, small: nextRank(p) ? brings(nextRank(p)) : '' } : { small: k === 'rest' ? '' : H.offer(this.R, p.kind, k).text }) })); this.snd.tap();
    this.open(`${this.hero(k, r.text + this.late(k))}${l.length + free ? (l.length ? lineup(l) : '<div class="lineup" style="--n:0"></div>').replace(/--n:(\d+)/, (_, n) => `--n:${+n + free}`).replace(/<\/div>$/, `${'<div class="lu free"><i></i><p><b>Free</b></p></div>'.repeat(free)}</div>`) : ''}`, 'room', BOLD[k]);
  }
  // what to build, as a wall of plans, and what to study, as a wall of specimens. Whatever's being worked on is the big one at the top
  choose(k) {
    const R = this.R, shop = k === 'shop', list = shop ? H.builds(R).map(b => ({ id: b.id, name: b.name, text: b.text, loops: b.loops, n: b.n, open: true, on: this.h.build === b.id })) : H.studies(R).map(e => { const ant = /^open_(.+)/.exec(e.id)?.[1]; return { ...e, ant, name: ant ? MOTHS[ant].name : e.name, text: ant ? '' : e.text, on: this.h.study === e.id }; }); this.snd.tap(); list.sort(shop ? (a, b) => b.on - a.on || b.n - a.n || KIT[b.id].tier - KIT[a.id].tier : (a, b) => (b.on && !b.known) - (a.on && !a.known) || (b.open && !b.known) - (a.open && !a.known) || b.known - a.known);
    this.open(`${this.hero(k, ROOMS[k].line + this.late(k), H.inside(R, k)[0])}<div class="hs-list hs-wall ${k}">${list.map(x => { const now = x.on && !x.known; return `<button class="hs-tile ${now ? 'on' : ''} ${x.known ? 'done' : x.open ? '' : 'far'}" ${shop ? `style="${toned(x.id)}" ` : ''}data-go="set" data-room="${k}" data-id="${x.id}" aria-label="${x.name}. ${x.known ? 'Done' : x.open ? `${x.n} of ${x.loops} done` : x.locked}" ${x.open && !x.known ? '' : 'disabled'}><i class="bk"></i>${x.ant ? `<img src="${file(`ant-${x.ant}.webp`)}" alt="" decoding="async" draggable="false">` : thing(x.id)}${now ? `<em>${shop ? 'On the bench' : 'On the table'}</em>` : x.known ? '<em>Done</em>' : ''}<span>${shop ? tier(x.id) : ''}<b>${x.name}</b>${x.open ? (x.text ? `<small>${x.text}</small>` : '') : `<small>${x.locked}</small>`}</span>${x.open && !x.known ? `<i class="hs-pips">${Array.from({ length: x.loops }, (_, i) => `<b class="${i < x.n ? 'on' : ''}"></b>`).join('')}</i>` : ''}</button>`; }).join('') || '<p class="dim">Nothing left to build.</p>'}</div>`, 'tall wall', BOLD[k]);
  }
  // what the ones who stayed behind got done
  news() { const L = this.h.news; this.greeted = true; this.queue = H.dues(this.R); this.open(`${this.head('While you were out', YOURS[this.me], '', false)}<div class="hs-news">${L.map(e => `<div style="--c:${SQUAD[e.kind].color}">${pic(e.kind)}<span><b>${nm(e.kind)}</b><small>${ROOMS[e.room].name}</small></span><em>${e.text}</em></div>`).join('')}</div><button class="big" data-go="news">Right</button>`); this.hint(''); }

  // ---- things happening ----
  say(kind, what, odds = 1) { const how = this.R.who(kind)?.bond?.how, L = (what === 'held' || what === 'office') && how && Math.random() < 0.6 ? DEAR[kind][how] : CHAT[kind]?.[what]; if (!L || Math.random() > odds) return; const now = this.house.t; if (this.saidAt && now - this.saidAt < 2.5) return; this.saidAt = now; this.pop(kind, any(L), 'speak', 2.6); }
  pop(kind, text, cls, life = 1.7) { const p = this.house.people.get(kind); if (!p || !this.over) return; for (const o of [...this.pops]) if (o.p === p && o.cls === cls) { o.e.remove(); this.pops.splice(this.pops.indexOf(o), 1); } const e = el('div', 'hs-pop ' + cls, text); e.style.setProperty('--c', SQUAD[kind].color); this.over.append(e); this.pops.push({ e, p, t: 0, life, cls }); }
  happen(ev) {
    let halt = false; for (const e of ev) {
      if (e.siren) { this.alarm(); return; } const p = this.house.people.get(e.kind); if (e.end) halt = true; if (e.end || e.big) p.done = 1.3; if (e.made || e.study) this.done.push(e); else if (e.big) this.slash(e.text, 'good', SQUAD[e.kind].color, false, e.more); else this.pop(e.kind, e.text, 'good'); this.snd.play(e.big ? 'saved' : 'heal', { v: e.big ? 0.8 : 0.5 }); if (e.level) this.queue = H.dues(this.R); this.last = e;
      if (e.made || e.study) for (const w of H.inside(this.R, e.room)) if (w.kind !== e.kind) this.house.people.get(w.kind).done = 1.3;
    }
    if (halt || this.queue.length || this.done.length) { this.on = false; const e = ev.find(q => q.end && q.big) || ev.find(q => q.end) || ev[0], all = ev.filter(q => q.end && q.text === e.text).map(q => nm(q.kind)), n = all.length > 3 ? `${['Four', 'Five', 'Six', 'Seven', 'Eight'][all.length - 4]} of them` : all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : nm(e.kind); this.learn(2); this.front(e.kind); if (e.made || e.study) this.hint(''); else this.hint(e.text, 'good', n); this.wait = this.queue.length && !this.done.length ? 1.2 : 0; }
    this.save(); this.draw(); if (halt || this.done.length) this.shut(); else this.fresher(); if (this.done.length) this.finished();
  }
  // whatever's waiting to be looked at: things that got finished first, and then bonds
  onward(secs = 0.3) { if (this.done.length) this.finished(); else if (this.queue.length) this.wait = secs; }
  // it turns up out of nowhere, so a finger that was already on its way down doesn't count
  sudden(b) { return !!this.sheet?.classList.contains('made') && (!b || this.sheet.contains(b)) && performance.now() - this.popped < 400; }
  // something's come off the bench, or they've got to the bottom of something in the Lab
  finished() {
    this.popped = performance.now();
    const R = this.R, e = this.done.shift(), shop = !!e.made, k = shop ? 'shop' : 'lab', ant = e.study?.replace('open_', ''), by = H.inside(R, k).map(p => nm(p.kind)), more = shop ? H.builds(R).length > 0 : H.studies(R).some(x => x.open && !x.known); if (!by.includes(nm(e.kind))) by.unshift(nm(e.kind));
    this.open(`<div class="md-art"><i class="bk"></i>${shop ? thing(e.made) : `<img class="thing" src="${file(`ant-${ant}.webp`)}" alt="" draggable="false">`}<em>${shop ? 'Built' : 'Worked out'}</em></div><div class="md-in">${shop ? tier(e.made) : ''}<h2>${shop ? KIT[e.made].name : MOTHS[ant].name}</h2><p>${shop ? KIT[e.made].text : EXPERIMENTS[e.study].text}</p><small>${shop ? `In the stores, thanks to ${by.join(' and ')}.` : `${by.join(' and ')} got to the bottom of it.`}</small><div class="md-go">${more ? `<button class="big" data-go="room" data-room="${k}">${shop ? 'Build another' : 'Study another'}</button>` : ''}<button class="big${more ? ' ghost' : ''}" data-go="shut">${more ? 'Not now' : 'Right'}</button></div></div>`, 'made', BOLD[k]); if (shop) this.sheet.style.setProperty('--t', TIERS[KIT[e.made].tier].color);
  }
  // the clock's still going behind whatever's open, so what it says about how far they've got moves along with it
  fresher() {
    const s = this.sheet, R = this.R, d = s?.querySelector('.hs-do'), w = d && this.h.at[d.dataset.kind]; if (w) d.innerHTML = `<b>${ROOMS[w.room].name}</b>${H.offer(R, d.dataset.kind, w.room).text}`;
    for (const t of s?.querySelectorAll('.hs-tile[data-id]') || []) { const n = (t.dataset.room === 'shop' ? this.h.made : this.h.found)[t.dataset.id] || 0; t.querySelectorAll('.hs-pips b').forEach((b, i) => b.classList.toggle('on', i < n)); }
  }
  // a bond's got to the next level: talk about it, then say what it does
  async next() {
    if (this.h.rung) return; const e = this.queue.shift(); if (!e) { if (!this.sheet && this.el) this.hint(); return; } const R = this.R, p = R.who(e.kind), play = this.fresh(e.kind, e.level); this.stop();
    if (play) { this.leave(); const how = await this.scene(e.kind, e.level); if (this.gone) return; if (e.level > 3) p.bond.how = how || 'friend'; } H.talked(p, e.level); this.save(); if (play) this.show(true);
    this.front(); this.snd.play('bloom', { v: 0.8 }); const [x, y] = FACE[e.kind]; this.open(`<div class="hs-bond"><i class="hs-rays"></i><img src="${file(`${e.kind}-happy.webp`)}" alt="" decoding="async" draggable="false" style="--x:${x / 100};--y:${y / 100}"><div class="hs-band">${hearts(e.level)}<em>${nm(e.kind)}${e.level > 3 ? `. ${what(p)}` : ''}</em><h2>${BONDS[e.level].perk}</h2><p>${H.perkText(e.kind, e.level)}</p></div></div><button class="big" data-go="shut">Good to know</button>`, 'bond', SQUAD[e.kind].color);
  }
  alarm(quiet) { this.on = false; this.done = []; this.shut(); this.draw(); this.save(); this.el.classList.add('rung'); if (this.held) this.drop(true); this.front(this.me, 'upset'); this.el.style.setProperty('--c', RED); this.hello = 0; this.snd.tune('none'); this.snd.siren(); this.hint(''); this.slash('Siren', 'bad turn hs-cry', '', true); const d = this.el.querySelector('.hs-row'); d.innerHTML = '<button class="big" data-go="answer">Answer the call</button>'; if (!quiet) { const k = any(this.R.alive).kind; setTimeout(() => this.el && this.say(k, 'siren'), 700); } }

  // ---- the clock ----
  tick(dt) {
    const R = this.R, h = this.h; if (!this.el || this.hide) return; if (this.hello && !--this.hello) this.slash(`Night <b>${R.s.night}</b>`, 'turn', YOURS[this.me]);   // once the House has been drawn, or half of it goes by unseen
    if (this.on && !this.held) { const ev = H.tick(R, dt * (this.fast ? FAST : 1)); if (ev.length) this.happen(ev); } if (this.wait > 0 && (this.wait -= dt) <= 0) this.next();
    this.house.tick(dt, { on: this.on && !this.held, fast: this.fast, occ: this.occ, can: this.can, hot: this.hot, red: h.rung, piece: this.piece, day: Math.min(1, h.t / HOUSE.siren[1] * 1.15) }); if (!this.el) return;
    for (const p of R.alive) {
      const q = this.house.people.get(p.kind); let g = this.rings.get(p.kind); if (!q) continue; if (!g) { const e = el('div', 'hs-ring', `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" stroke-dasharray="${ROUND}"/></svg><i></i>`); e.style.setProperty('--c', SQUAD[p.kind].color); this.over.append(e); this.rings.set(p.kind, g = { e, v: e.querySelector('.v'), i: e.querySelector('i') }); }
      const w = h.at[p.kind], ok = w && H.offer(R, p.kind, w.room).ok, d = H.doneIn(R, p.kind, w.room), see = ok && !q.held && !q.way.length && q.drop === undefined && !h.rung && (w.room !== 'rest' || d > 0 || this.on); if (g.see !== see) { g.see = see; g.e.classList.toggle('on', !!see); } if (!see) continue; const [x, y, z] = q.ring, s = this.house.screen(x, y, z); g.e.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; g.v.style.strokeDashoffset = (ROUND * (1 - d)).toFixed(2); if (g.room !== w.room) { g.room = w.room; g.i.innerHTML = sign(ROOMS[w.room].art); }
    }
    for (const o of [...this.pops]) { o.t += dt; const [x, y, z] = o.p.head, s = this.house.screen(x, y, z), k = Math.min(1, o.t * 6), m = o.e.offsetWidth / 2 + (o.cls === 'speak' ? 6 : 16); o.e.style.transform = `translate(${Math.max(m, Math.min(innerWidth - m, s.x)).toFixed(1)}px,${(s.y - (o.cls === 'speak' ? 12 : 16 + o.t * 12)).toFixed(1)}px) translate(-50%,-100%) scale(${(0.6 + 0.4 * k).toFixed(2)})`; o.e.style.opacity = o.t > o.life - 0.3 ? Math.max(0, (o.life - o.t) / 0.3) : 1; if (o.t >= o.life) { o.e.remove(); this.pops.splice(this.pops.indexOf(o), 1); } }
  }
  leave() { this.shut(); this.el = null; this.over = null; this.pops = []; document.body.classList.remove('home'); }
  dispose() { this.gone = true; this.leave(); this.house.dispose(); }
}
