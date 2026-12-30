// The story, acted out: the opening, choosing who you are, people talking, and going back. The words are in data/story.js.
import { ART, ROOMS } from './war.js'; import { WAR, VOICE } from '../data/story.js'; import { SQUAD } from '../data/units.js'; import { FACE, ARMED } from '../data/faces.js'; import { SPOILS } from './spoils.js'; import { STALL, figure } from './stall.js'; import { GRUB, grub, large, orb } from './orb.js'; import { el } from './hud.js'; import { file, load, ready, ahead } from './pics.js';

export const ME = { rosie: { name: 'Rosie', color: '#ffb7cb', deep: '#8c3d58' }, george: { name: 'George', color: '#b9e6a6', deep: '#3f6b3a' } };
const GENERAL = { name: 'General J. Fraygill', color: '#d9b45c' };   // Freddie's father. Only ever on a screen, so he comes with one round him
const wait = s => new Promise(r => setTimeout(r, s * 1000)), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const screen = src => `<div class="vid"><img src="${file(src + '.webp')}" alt="" decoding="sync" draggable="false"><i class="lines"></i><i class="fuzz"></i><b>Incoming call</b></div>`;

export class Tale {
  constructor(screens, snd) { this.screens = screens; this.snd = snd; addEventListener('keydown', e => { if (this.box?.isConnected && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.poke?.(); } }); }
  // the same, once every picture on it can be seen
  async openReady(cls, html, draw) { const s = el('section', '', html); await ready(s); return this.open(cls, s, draw); }
  // a fresh screen. Everything on it is still going until the screen after it opens
  open(cls, html, draw) {
    this.screens.close(); const s = this.box = this.screens.now = html instanceof Element ? Object.assign(html, { className: 'tale solid ' + cls }) : el('section', 'tale solid ' + cls, html); this.screens.root.append(s); this.quit = false; this.poke = null; this.lift?.(); if (this.out) { const b = el('button', 'out', 'Leave'); b.addEventListener('click', () => { this.snd.wake(); this.snd.click(); this.out(); }); s.append(b); }   // the first day, again: they can go whenever they like
    s.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.classList.contains('skip')) { this.snd.click(); if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Skip it?'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Skip'; }, 2200); return; } this.quit = true; } else if (b) return; this.snd.wake(); this.poke?.(); });
    const c = s.querySelector('canvas'); if (c && draw) { const g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1); let t0 = performance.now(), W = 0, H = 0; this.restart = () => { t0 = performance.now(); }; const f = now => { if (!c.isConnected) return; if (W !== innerWidth || H !== innerHeight) { W = innerWidth; H = innerHeight; c.width = W * k; c.height = H * k; } g.setTransform(k, 0, 0, k, 0, 0); draw(g, W, H, Math.max(0, now - t0) / 1000); requestAnimationFrame(f); }; f(t0); }
    return s;
  }
  tap(s) { return new Promise(r => { const done = () => { this.poke = null; clearTimeout(t); r(); }, t = s ? setTimeout(done, s * 1000) : 0; if (this.quit) return done(); this.poke = done; }); }

  // strips that slam across everything, and wait there until the next screen is ready behind them. slow: the lights going out instead
  async sheet(how = '') {
    this.lift?.(); const q = el('div', 'sheet ' + how, '<i></i><i></i><i></i>'); document.body.append(q); if (!how) this.snd.swipe(); this.lift = () => { this.lift = null; if (!how) this.snd.swipe(); requestAnimationFrame(() => q.classList.add('off')); setTimeout(() => q.remove(), 900); }; await wait(how ? 1.3 : 0.44);
  }

  // ---- how it started ----
  async war() {
    this.snd.tune('dread');     let art = null; const s = this.open('war', '<canvas></canvas><i class="wipe"></i><div class="caption"><p></p></div><button class="skip">Skip</button>', (c, w, h, t) => art && ART[art](c, w, h, t)), p = s.querySelector('p'), w = s.querySelector('.wipe');
    for (const [n, card] of WAR.entries()) {
      if (this.quit) break; this.snd.swipe(); s.classList.remove('on'); w.className = 'wipe ' + (n % 2 ? 'a' : 'b'); void w.offsetWidth; w.classList.add('run'); await wait(still ? 0 : 0.24); art = card.art; this.restart(); s.dataset.n = n % 3;
      let hot = false; const words = card.text.split(' ').map(x => { const on = hot || x.startsWith('*'); if (x.startsWith('*')) hot = true; if (/\*\W*$/.test(x)) hot = false; return `<span class="${on ? 'hot' : ''}">${x.replaceAll('*', '')}</span>`; }); p.innerHTML = words.join(' '); s.classList.add('on'); let rush = false; this.poke = () => { rush = true; };
      for (const e of p.children) { e.classList.add('in'); if (!rush && !this.quit) { this.snd.blip([e.className.includes('hot') ? 74 : 98, 'triangle']); await wait(e.className.includes('hot') ? 0.2 : 0.13); } } if (words.length) this.snd.slam(); await this.tap(1.9 + words.length * 0.17);
    }
  }

  // ---- who are you? ----
  async choose() {
    this.snd.tune('talk');     const half = k => `<button class="half ${k}" data-k="${k}" style="--c:${ME[k].color};--d:${ME[k].deep}" aria-label="${ME[k].name}"><i></i><img src="${file(k + '-neutral.webp')}" alt="" decoding="sync" draggable="false"><img class="glad" src="${file(k + '-happy.webp')}" alt="" decoding="sync" draggable="false"><b>${ME[k].name}</b></button>`;
    const s = await this.openReady('choose', `${half('rosie')}${half('george')}<i class="cut"></i><h2><span>Who are you?</span></h2><div class="sworn"><p></p><button class="big yes">Take command</button><button class="big ghost no">Go back</button></div>`); this.snd.slam();
    return new Promise(done => s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k && !s.dataset.pick) { s.dataset.pick = b.dataset.k; this.snd.swipe(); this.snd.slam(); s.querySelector('p').innerHTML = `<b>General ${ME[b.dataset.k].name}</b>Decorated. Off the front line as of this morning.`; } else if (b.classList.contains('no')) { this.snd.tap(); delete s.dataset.pick; } else if (b.classList.contains('yes')) { this.snd.win(); done(s.dataset.pick); } }));
  }

  // ---- a call answered. C: the lesson, F: how it went, S: the scene after it, fetched while they're looking ----
  async won(C, F, S, me) {
    const who = F.squad, most = Math.max(...who.map(u => u.kills || 0)), top = who.find(u => (u.kills || 0) === most), n = who.length, sums = [['Ants killed', F.s.stats.kills], [F.s.turn === 1 ? 'Turn' : 'Turns', F.s.turn], ...(F.kind === 'rescue' ? [['People saved', F.s.stats.saved]] : [])]; ahead(this.needs(S, me), true);
    const s = await this.openReady('triumph', `<div class="heroes" style="--n:${n}" data-n="${n}">${who.map((u, k) => { const d = SQUAD[u.kind], [x, y] = ARMED[u.kind]; return `<div class="hero ${k % 2 ? 'b' : 'a'}" style="--c:${d.color};--x:${x / 100};--y:${y / 100}"><i></i><img src="${file(u.kind + '-armour.webp')}" alt="" decoding="sync" draggable="false"><p><b>${d.name}</b><span>${u.kills ? `${u.kills} Ant${u.kills === 1 ? '' : 's'}` : ''}</span></p>${u === top && most ? '<em>Top score</em>' : ''}</div>`; }).join('')}</div><canvas></canvas><div class="plate"><i></i><b>${C.won}</b><span>${C.name}</span></div><dl class="sums">${sums.map(([a, b]) => `<div><dd data-to="${b}">0</dd><dt>${a}</dt></div>`).join('')}</dl><button class="big onward">Back to base</button>`, (c, w, h, t) => {   // bits of paper, in their colours
      c.clearRect(0, 0, w, h); if (still || t < 0.5) return; for (let q = 0; q < 46; q++) { const v = 0.16 + (q * 0.37 % 1) * 0.2, a = (t - 0.5) * v + (q * 0.618 % 1) - 1, y = a < 0 ? -1 : (a % 1.1) * h, x = (q * 0.754 % 1) * w + Math.sin(t * 1.4 + q) * 22, r = t * (1 + q % 3) + q, z = 5 + q % 4 * 2.5; if (y < 0) continue; c.fillStyle = q % 5 === 4 ? '#f1ede4' : SQUAD[who[q % n].kind].color; c.save(); c.translate(x, y); c.rotate(r); c.scale(1, Math.cos(r * 1.7)); c.fillRect(-z, -z * 0.5, z * 2, z); c.restore(); } });
    let rush = false; this.poke = () => { rush = true; }; const beat = t => rush ? wait(0.03) : wait(t); await beat(0.3);
    for (const [k, e] of [...s.querySelectorAll('.hero')].entries()) { e.classList.add('in'); this.snd.swipe(); this.snd.blip(VOICE[who[k].kind]); await beat(0.17); } await beat(0.16); s.classList.add('named', 'jolt'); this.snd.slam(); await beat(0.5); s.classList.add('counted'); await beat(0.2);
    for (const d of s.querySelectorAll('dd')) { const to = +d.dataset.to; for (let k = 1; k <= to; k++) { d.textContent = k; if (!rush) this.snd.blip([380 + k * 22, 'triangle']); await beat(Math.min(0.09, 0.6 / to)); } d.classList.add('hit'); await beat(0.12); }
    s.classList.add('tallied'); this.snd.slam(); this.poke = null; await new Promise(r => { const go = () => { this.poke = null; r(); }, b = s.querySelector('.onward'); b.addEventListener('click', go); b.focus?.({ preventScroll: true }); }); this.snd.click(); await this.sheet();
  }

  // ---- people talking ----
  needs(S, me) { return ['bubble.svg'].concat(S.lines.concat(S.rest || []).flatMap(l => l.all ? l.all.map(q => q[0] + '-casual.webp') : l.ant ? ['ant.webp'] : l.show ? ['tie.webp'] : l.fx === 'call' || l[0] === 'general' ? ['general-neutral.webp', 'general-upset.webp'] : Array.isArray(l) && l[0] === 'you' ? [`${me}-${l[2] || 'neutral'}.webp`] : Array.isArray(l) && l[0] === 'grub' ? [S.bare ? large(l[2] || 'neutral') : grub(l[2] || 'neutral')] : Array.isArray(l) && SQUAD[l[0]] ? [`${l[0]}-${l[2] || 'casual'}.webp`] : []), S.grub ? [grub('neutral')] : [], S.here ? [this.first(S) + '.webp', me + '-neutral.webp'] : []); }
  // here: who's in the room already, before anybody says anything
  first(S) { return `${S.here}-${S.lines.find(l => l[0] === S.here)?.[2] || 'casual'}`; }
  // S.bare: only you and Grub, and she's out of her bubble
  // S: one of SCENES. o: { me, grub: is she there already, start }.  Comes back with 'skip' if they'd had enough
  async play(S, me, o = {}) {
    this.snd.tune(S.tune || (S.room !== 'dark' ? 'talk' : S.grub ? 'grub' : 'none')); this.me = me; await load(this.needs(S, me));
    const s = this.open('talk room-' + S.room, `<canvas></canvas><i class="blade"></i><div class="pal left"></div><div class="pal right"></div><div class="ant"><img src="${file('ant.webp')}" alt="" decoding="sync" draggable="false"></div><div class="perch"></div><div class="say"><i class="edge"></i><i class="fill"></i><b class="nm"></b><p><span></span><span class="un"></span></p><i class="more"></i></div><i class="flash"></i><i class="wipe"></i><div class="over"></div><button class="skip">Skip</button>`, (c, w, h, t) => ROOMS[S.room](c, w, h, t));
    this.on = null; this.right = null; this.left = null; if (S.bare) this.hid = false; if (S.grub) await this.shoulder(s, 'neutral'); s.style.setProperty('--c', ME[me].color);
    const lines = [...S.lines]; for (let n = 0; n < lines.length; n++) { const l = lines[n]; if (l.ask) { lines.splice(n + 1, 0, ...l.then(await this.ask(s, l))); continue; } if (this.quit) continue; if (l.all) await this.shout(s, l.all, l.names); else if (l.place) { await this.card(s, l.place, 'place'); if (S.here && !this.quit) await Promise.all([this.face(s.querySelector('.pal.right'), this.first(S)), this.face(s.querySelector('.pal.left'), me + '-neutral')]); } else if (l.title) await this.card(s, l.title, 'final'); else if (l.pause) await this.leave(s, l.pause); else if (l.fx) await (this[l.fx] ? this[l.fx](s) : this.alarm(s, l.fx === 'sirens')); else if (l.show) await this.show(s, l); else if (l.ant === 'film') await this.footage(s); else if (l.ant) await this.beast(s, l.ant); else if (l.grub) { this.snd.warp(); this.snd.tune('grub'); s.classList.add('glow'); await wait(0.5); } else await this.line(s, l, S); }
    this.poke = null; return this.quit ? 'skip' : 'done';
  }
  // the two of you, and what you say next. l: ask: what you'd say for each, who, title, no: why the second one can't be picked. Skipping doesn't get you out of it
  async ask(s, l) {
    this.quit = false; this.hush(s); const o = s.querySelector('.over'), k = s.querySelector('.skip'); await Promise.all([this.face(s.querySelector('.pal.left'), this.me + '-neutral'), this.face(s.querySelector('.pal.right'), `${l.who}-casual`)]); s.dataset.side = 'both'; s.querySelector('.blade').className = 'blade none'; k.hidden = true;
    o.className = 'over vows'; o.innerHTML = `<h2>${l.title}</h2>${[['friend', 'Best friends'], ['more', 'Something more']].map(([how, name]) => `<button class="vow ${how === 'more' ? 'love' : 'pals'}" data-how="${how}" ${how === 'more' && l.no ? 'disabled' : ''}><small>${name}</small><b>${how === 'more' && l.no ? l.no : l.ask[how]}</b></button>`).join('')}`; this.snd.slam();
    const how = await new Promise(r => { for (const b of o.querySelectorAll('.vow')) b.addEventListener('click', () => r(b.dataset.how)); }); this.snd[how === 'more' ? 'bloom' : 'swipe'](); o.querySelector(`[data-how=${how}]`).classList.add('said'); o.classList.add('chosen'); await wait(0.45); o.className = 'over'; o.innerHTML = ''; k.hidden = false; this.on = null; return how;
  }
  // the picture is ready before anything moves, so nobody's words are ever up without them. first: just before they appear
  async face(box, src, cls = '', first) { const old = box.querySelector('.fig:not(.run)'); if (old?.dataset.src === src) return first?.(); const kind = src.split('-')[0], same = old && old.dataset.src.split('-')[0] === kind, f = el('div', `fig ${cls} ${same ? 'hop' : 'in'}`, cls.includes('bare') ? figure(src.split('-')[1]) : cls.includes('orbit') ? orb(src.split('-')[1]) : kind === 'general' ? screen(src) : `<img src="${file(src + '.webp')}" alt="" decoding="sync" draggable="false">`); f.dataset.src = src; await ready(f); first?.(); if (old) { if (same) old.remove(); else { old.classList.remove('in', 'hop'); old.classList.add('run'); setTimeout(() => old.remove(), 260); } } box.append(f); }
  // whoever was talking goes, and it's quiet for a bit
  async leave(s, secs) { this.hush(s); s.dataset.side = 'none'; const o = s.querySelector('.pal.right .fig:not(.run)'); if (o) { o.classList.remove('in', 'hop'); o.classList.add('run'); setTimeout(() => o.remove(), 260); } this.on = null; s.querySelector('.blade').className = 'blade none'; await this.tap(secs); }
  hush(s) { s.querySelector('.say').classList.remove('on'); s.classList.add('mute'); }
  shoulder(s, m, first) { this.hid = true; return this.face(s.querySelector('.perch'), 'grub-' + m, 'orbit', first); }
  async line(s, [who, words, mood], S) {
    const say = s.querySelector('.say'), nm = say.querySelector('.nm'), [a, b] = say.querySelectorAll('p span'), text = words.replace('{you}', ME[this.me].name), d = who === 'general' ? GENERAL : SQUAD[who], color = who === 'you' ? ME[this.me].color : d ? d.color : who === 'grub' || who === 'voice' ? '#ffe39a' : who === 'ant' ? '#ff4d5e' : '#f1ede4', side = who === 'you' ? 'left' : who === '' ? 'none' : who === 'grub' && this.hid ? 'near' : 'right';
    const turn = this.on !== who, clear = () => { if (turn) { say.classList.remove('on'); s.dataset.side = side; s.classList.remove('mute'); } };
    if (who === 'you') await this.face(s.querySelector('.pal.left'), `${this.me}-${mood || 'neutral'}`, '', clear); else if (d) await this.face(s.querySelector('.pal.right'), `${who}-${mood || (d === GENERAL ? 'neutral' : 'casual')}`, d === GENERAL ? 'tv' : '', clear); else if (who === 'grub') { if (this.hid) await this.shoulder(s, mood || 'neutral', clear); else await this.face(s.querySelector('.pal.right'), `grub-${mood || 'neutral'}`, S.bare ? 'bare' : 'orbit huge', clear); }
    if (turn && side !== 'none' && !still) await wait(0.17); if (this.quit) return;   // them, and then what they say
    if (turn) { this.snd.swipe(); s.style.setProperty('--c', color); const q = s.querySelector('.blade'); q.className = `blade ${side}`; void q.offsetWidth; q.classList.add('run'); say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); } this.on = who; s.dataset.side = side; say.className = `say on pop ${side} ${/!/.test(text) && mood !== 'happy' ? 'loud' : ''}`; nm.textContent = who === 'you' ? ME[this.me].name : d ? d.name : who === 'grub' ? 'Grub' : who === 'voice' ? '???' : ''; nm.classList.toggle('no', !nm.textContent); say.classList.toggle('mind', who === 'grub' || who === 'voice'); s.classList.remove('wait', 'mute');
    let rush = false, n = 0; a.textContent = ''; b.textContent = text; this.poke = () => { rush = true; }; const slow = /^\.\.\.$/.test(text) ? 0.22 : 0.021; while (n < text.length && !rush && !this.quit) { n++; a.textContent = text.slice(0, n); b.textContent = text.slice(n); const c = text[n - 1]; if (/[\w.]/.test(c) && (n % 3 === 1 || slow > 0.1)) this.snd.blip(VOICE[who]); await wait(/[.,?!]/.test(c) && n < text.length ? Math.max(slow, 0.15) : slow); }
    a.textContent = text; b.textContent = ''; s.classList.add('wait'); await this.tap(); if (!this.quit) this.snd.tap(); s.classList.remove('wait');
  }
  // everybody at once: strips across the screen, one after another
  async shout(s, list, names) {
    s.dataset.side = 'all'; this.hush(s); const o = s.querySelector('.over'); o.className = 'over all'; o.style.setProperty('--n', list.length); let rush = false; this.poke = () => { rush = true; };
    const strips = list.map(([k, text], n) => { const [x, y] = FACE[k], e = el('div', `cutin ${n % 2 ? 'b' : 'a'}`, `<i></i><img src="${file(`${k}-casual.webp`)}" alt="" decoding="sync" draggable="false" style="--x:${x / 100};--y:${y / 100}"><p>${names ? `<b>${SQUAD[k].name}</b>` : ''}${text}</p>`); e.style.setProperty('--c', SQUAD[k].color); return [e, ready(e)]; });
    for (const [n, [k, , mood]] of list.entries()) { await strips[n][1]; if (this.quit) break; o.append(strips[n][0]); this.snd.swipe(); this.snd.blip(VOICE[k]); if (mood === 'upset') this.snd.slam(); await (rush ? wait(0.05) : wait(list.length > 5 ? 0.62 : 0.75)); }
    s.classList.add('wait'); await this.tap(); s.classList.remove('wait'); o.classList.add('away'); this.snd.swipe(); await wait(0.3); o.className = 'over'; o.innerHTML = '';
  }
  async card(s, [a, b], cls) { s.dataset.side = 'none'; this.hush(s); const o = s.querySelector('.over'); o.className = 'over ' + cls; o.innerHTML = `<div class="plate"><i></i><b>${a}</b><span>${b}</span></div>`; this.snd.slam(); await wait(0.35); await this.tap(cls === 'final' ? 0 : 3); o.classList.add('away'); await wait(0.25); o.className = 'over'; o.innerHTML = ''; }
  // all: every siren in the city
  async alarm(s, all) { this.snd.siren(all); s.classList.add('siren'); s.classList.toggle('every', !!all); this.hush(s); s.dataset.side = 'none'; if (all) { s.classList.add('jolt'); setTimeout(() => s.classList.remove('jolt'), 500); } await this.tap(all ? 3 : 1.5); setTimeout(() => s.classList.remove('siren', 'every'), all ? 4000 : 2500); }
  // what the camera on Gallows Hill saw: something on a roof a long way off, then nearer, then all there is
  async footage(s) {
    this.hush(s); s.dataset.side = 'none'; await load(['ant.webp']); const o = s.querySelector('.over'); o.className = 'over film'; o.innerHTML = `<div class="cam"><canvas></canvas><img src="${file('ant.webp')}" alt="" decoding="sync" draggable="false"><i class="lines"></i><i class="fuzz"></i><p><b>Gallows Hill</b><span></span></p><em>No signal</em></div>`; await ready(o); if (this.quit) { o.className = 'over'; o.innerHTML = ''; return; }
    const cam = o.querySelector('.cam'), c = cam.querySelector('canvas'), g = c.getContext('2d'), clock = cam.querySelector('span'), t0 = performance.now(), k = 0.5, W = innerWidth, H = innerHeight; c.width = W * k; c.height = H * k; const draw = now => { if (!c.isConnected) return; const t = Math.max(0, now - t0) / 1000; g.setTransform(k, 0, 0, k, 0, 0); ROOMS.film(g, W, H, t); clock.textContent = `02:14:${String(7 + Math.floor(t)).padStart(2, '0')}`; requestAnimationFrame(draw); }; draw(t0);
    this.snd.tune('dread'); const fuzz = async cls => { cam.classList.add('lost'); this.snd.play('zap', { v: 0.35, vary: 0.2 }); await wait(0.16); cam.dataset.at = cls; await wait(0.12); cam.classList.remove('lost'); };
    await fuzz('far'); await this.tap(1.7); if (!this.quit) { await fuzz('near'); this.snd.growl('dread', 0.5); await this.tap(1.5); } if (!this.quit) { await fuzz('here'); this.snd.contact(); this.snd.growl('dread'); await this.tap(1.8); } if (!this.quit) { await fuzz('gone'); await this.tap(1.1); } o.classList.add('away'); await wait(0.25); o.className = 'over'; o.innerHTML = '';
  }
  // nobody's talking, and nobody's colour is up
  alone(s) { this.hush(s); this.on = null; s.dataset.side = 'none'; s.querySelector('.blade').className = 'blade none'; }
  // something's been found, and for a moment there's no sound at all
  async gasp(s) { this.snd.tune('none'); this.alone(s); this.snd.contact(); s.querySelector('.flash').className = 'flash'; void s.offsetWidth; s.querySelector('.flash').className = 'flash run'; s.classList.add('jolt'); await wait(0.5); s.classList.remove('jolt'); await this.tap(0.7); }
  // the thing itself, bigger than anybody. l: show: 'tie', or 'crest' to look closer, words: what it is, and what's wrong with it
  async show(s, l) {
    this.alone(s); await load(['tie.webp']); if (this.quit) return; const o = s.querySelector('.over'), near = l.show === 'crest'; o.className = 'over thing ' + l.show; o.innerHTML = `<i></i><i></i><img src="${file('tie.webp')}" alt="${near ? 'A crest: a green frog on a shield, with a crown over it' : 'A light grey tie with blood on it'}" decoding="sync" draggable="false">${l.words ? `<div class="plate"><i></i><b>${l.words[0]}</b><span>${l.words[1]}</span></div>` : ''}`; await ready(o);
    o.classList.add('in'); this.snd.swipe(); await wait(0.22); this.snd.slam(); if (!near) { this.snd.tune('dread'); this.snd.toll(); } await wait(near ? 0.5 : 0.9); s.classList.add('wait'); await this.tap(); s.classList.remove('wait'); o.classList.add('away'); this.snd.swipe(); await wait(0.25); o.className = 'over'; o.innerHTML = '';
  }
  // somebody rings, and the screen on the wall comes on by itself. hangup: and goes off again
  async call(s) { this.alone(s); await load(['general-neutral.webp']); this.snd.tune('none'); this.snd.ring(); await this.tap(1.5); if (this.quit) return; this.snd.play('zap', { v: 0.4 }); s.dataset.side = 'right'; s.classList.remove('mute'); s.classList.add('onair'); await this.face(s.querySelector('.pal.right'), 'general-neutral', 'tv on'); await this.tap(0.7); this.snd.tune('grub'); }
  async hangup(s) { this.alone(s); s.classList.remove('onair'); const f = s.querySelector('.pal.right .fig.tv'); this.snd.play('zap', { v: 0.3 }); if (f) { f.classList.add('bye'); setTimeout(() => f.remove(), 330); } await this.tap(1); }
  async beast(s, k) {
    const a = s.querySelector('.ant'); if (k === 'in') { this.hush(s); await ready(a); s.querySelector('.pal.left').classList.add('low'); s.querySelector('.blade').className = 'blade none'; await wait(0.7); this.snd.tune('dread'); a.className = 'ant in'; this.snd.contact(); this.snd.growl('dread'); s.classList.add('jolt'); await wait(1.1); s.classList.remove('jolt'); }
    // it comes down at you, and stops dead with the claw almost touching. It stays there, that close, while it's talked about
    else if (k === 'strike') { this.hush(s); a.className = 'ant strike'; this.snd.growl('dread'); await wait(0.8); this.snd.slash(); s.querySelector('.flash').className = 'flash run'; await wait(2.1); a.className = 'ant held'; }
    else if (k === 'sniff') { this.hush(s); a.className = 'ant held low'; this.snd.growl('dread', 0.4); await wait(1.5); }
    else { a.className = 'ant out'; this.snd.step('atlas'); await wait(0.5); this.snd.step('atlas'); this.snd.tune('none'); await wait(0.7); a.className = 'ant'; s.querySelector('.pal.left').classList.remove('low'); }
  }

  // ---- back to the first day ----
  async rewind(me, faces = Object.keys(SQUAD)) {
    this.snd.tune('none');     const T = Math.PI * 2, s = await this.openReady('rewind', `<canvas></canvas><div class="reel">${[...faces, ...faces].map((k, n) => `<img src="${file(`${k}-${n < faces.length ? 'upset' : 'casual'}.webp`)}" alt="" style="--n:${n};--c:${SQUAD[k].color}">`).join('')}</div>${orb('happy')}<b class="clock">00:00</b><i class="flash"></i>`, (c, w, h, t) => {
      c.fillStyle = '#0b0e1a'; c.fillRect(0, 0, w, h); const x = w / 2, y = h * 0.44, k = Math.min(1, t / 2.2), v = k * k * 26; for (let n = 0; n < 9; n++) { const r = (n + 1) / 9 * Math.hypot(w, h) * 0.56, a = -v * (1.5 - n * 0.11) + n; c.strokeStyle = ['#ff3b4e', '#f1ede4', '#ffb23e', '#59678f'][n % 4]; c.lineWidth = 3 + n * 2.6; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(x, y, r, a + q * T / 3, a + q * T / 3 + 1.1 - k * 0.5); c.stroke(); } } for (let n = 0; n < 26; n++) { const a = n * 2.4 - v * 0.2, q = 1 - ((t * 0.9 + n * 0.17) % 1), R = q * Math.hypot(w, h) * 0.6; c.strokeStyle = '#f1ede466'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a) * (R + 46), y + Math.sin(a) * (R + 46)); c.stroke(); } });
    this.snd.unwind(); const clock = s.querySelector('.clock'), t0 = performance.now(); while (true) { const t = (performance.now() - t0) / 1000; if (t > 2.35) break; const left = Math.max(0, 1 - t / 2.2) ** 1.6 * 1440 * 7 + 419; clock.textContent = `${String(Math.floor(left / 60) % 24).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')}`; await wait(0.04); } clock.textContent = '07:00'; s.querySelector('.flash').className = 'flash run slow'; await wait(0.75);
  }

  // everybody's gone, and she can still do something about it
  async offer(left, text) { this.snd.warp(); const s = await this.openReady('grow offer', `<div class="unwind"><i class="hs-rays"></i></div><div class="mum" style="--s:${0.84 + 0.08 * GRUB.form}">${orb('upset')}</div><div class="page"><h2>Not like that</h2><p>${text}</p></div><div class="foot"><button class="big yes">Take back the turn</button><button class="big ghost no">Let it stand</button><p>${left === 1 ? "She can do this once more this run." : `She can do this ${left === 2 ? 'twice' : left + ' times'} more this run.`}</p></div>`); return new Promise(r => s.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { this.snd.click(); r(b.classList.contains('yes')); } })); }
  // a quick one, for a single turn
  async undo() { this.snd.unwind(); const T = Math.PI * 2, s = await this.openReady('rewind quick', `<canvas></canvas>${orb('happy')}<i class="flash"></i>`, (c, w, h, t) => { c.fillStyle = '#0b0e1a'; c.fillRect(0, 0, w, h); const x = w / 2, y = h * 0.44; for (let n = 0; n < 8; n++) { const r = (n + 1) / 8 * Math.hypot(w, h) * 0.56, a = -t * t * (9 - n) + n; c.strokeStyle = ['#ff3b4e', '#f1ede4', '#ffb23e', '#59678f'][n % 4]; c.lineWidth = 4 + n * 3; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(x, y, r, a + q * T / 3, a + q * T / 3 + 0.9); c.stroke(); } } }); await wait(1.25); s.querySelector('.flash').className = 'flash run slow'; await wait(0.6); }
}
Object.assign(Tale.prototype, SPOILS, STALL);
