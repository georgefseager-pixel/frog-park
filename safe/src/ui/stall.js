// Grub's shop. She's out of her bubble, behind the counter, and she talks while you look. Part of Tale. What's for sale and what it costs is in data/grub.js, and every word she says is in data/stall.js.
// main.js opens it (shop()), saves what's bought, and plays the scene when she's had enough to grow.
import { STORE, FORMS, had, price, purse, cheapest } from '../data/grub.js'; import { TALK } from '../data/stall.js'; import { VOICE } from '../data/story.js'; import { countUp } from './spoils.js'; import { GRUB, MOODS, large } from './orb.js'; import { icon } from './icons.js'; import { file, load, ready, ahead } from './pics.js'; import { SQUAD } from '../data/units.js'; import { FACE } from '../data/faces.js';
const wait = s => new Promise(r => setTimeout(r, s * 1000)), still = matchMedia('(prefers-reduced-motion:reduce)').matches, num = n => Math.round(n).toLocaleString('en-GB'), again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const last = {}, any = (list, key) => { let n; do { n = Math.floor(Math.random() * list.length); } while (list.length > 1 && n === last[key]); last[key] = n; return list[n]; };
export const figure = (mood, f) => `<img src="${file(large(mood, f))}" alt="" decoding="sync" draggable="false">`;

export const STALL = {
  // B: the story. o: { leave: what the way out says, buy(id): does it and saves it, going: there's a run on, hello: which greeting, and after a run, rows, gain, how, best and won: what it was worth, and counted(): it's been added up, so it can be spent }
  // Comes back with 'grow' if what they've just bought was enough for her to change shape, or 'done'
  async stall(B, o = {}) {
    this.snd.tune('grub'); let sel = (STORE.find(t => price(B, t.id) !== null && price(B, t.id) <= purse(B)) || STORE.find(t => price(B, t.id) === cheapest(B)) || STORE[0]).id, busy = !!o.rows, word = 0, shown = purse(B); const looks = {}, sparks = [], next = FORMS[GRUB.form + 1]; if (next) ahead(MOODS.map(m => large(m, GRUB.form + 1)));
    const tile = t => { const n = had(B, t.id), c = price(B, t.id); return `<button class="st-item ${t.levels.length > 4 ? 'wide' : ''} ${c === null ? 'gone' : c > purse(B) ? 'dear' : ''} ${sel === t.id ? 'on' : ''}" data-id="${t.id}" aria-pressed="${sel === t.id}" aria-label="${t.name}, ${c === null ? 'sold out' : num(c) + ' EXP'}"><i>${icon(t.icon)}</i>${c === null ? '<em>Sold out</em>' : `<strong>${num(c)}</strong>`}</button>`; },
      about = (t, n = had(B, t.id)) => `<b>${t.name}</b><span class="st-pips ${t.levels.length > 4 ? 'lots' : ''}" aria-label="${n} of ${t.levels.length}">${t.levels.map((_, k) => `<u class="${k < n ? 'got' : ''}"></u>`).join('')}</span><p>${(t.levels[n] || t.levels.at(-1)).text}</p>`;
    const s = await this.openReady('stall', `<div class="st-back"><i class="hs-rays"></i></div>
      <div class="st-top"><b class="st-sign">Grub's<br>Shop</b><div class="st-purse" aria-live="polite"><b>${num(shown)}</b><span>EXP</span></div><p class="st-say"><span></span><span class="un"></span></p><button class="st-her" data-mood="neutral" aria-label="Grub"><span>${MOODS.map(m => figure(m).replace('<img', `<img class="${m}"`)).join('')}</span></button></div>
      <div class="st-desk"><div class="st-grid">${STORE.map(tile).join('')}</div><div class="st-what"></div><div class="st-foot"><button class="big ghost st-leave">${o.leave || 'Back'}</button><button class="big st-buy"></button></div></div><canvas></canvas>${o.rows ? countUp(o.rows, o) : ''}`, (g, w, h) => {
      g.clearRect(0, 0, w, h); const now = performance.now(); while (sparks.length && now - sparks[0].t > 1400) sparks.shift();   // EXP, on its way from your number to her
      for (const p of sparks) { const q = (now - p.t) / p.d; if (q <= 0 || q >= 1) continue; const e = q * q * (3 - 2 * q), x = p.a[0] + (p.b[0] - p.a[0]) * e + p.side * Math.sin(q * Math.PI), y = p.a[1] + (p.b[1] - p.a[1]) * e - Math.sin(q * Math.PI) * 40, z = p.z * (1 - q * 0.6); g.save(); g.translate(x, y); g.rotate(p.r + q * 6); g.fillStyle = p.c; g.beginPath(); g.moveTo(-z, 0); g.lineTo(0, -z * 1.7); g.lineTo(z, 0); g.lineTo(0, z * 1.7); g.fill(); g.restore(); }
    });
    const $ = q => s.querySelector(q), her = $('.st-her'), say = $('.st-say'), [done, left] = say.children, coins = $('.st-purse b'), grid = $('.st-grid'), what = $('.st-what'), buy = $('.st-buy'), snd = this.snd;
    // what she says, and the face that goes with it. Anything new she says stops the last thing
    const move = how => { her.classList.remove('hop', 'squash'); void her.offsetWidth; her.classList.add(how); };
    const speak = async ([text, mood = 'neutral'], n, how = 'hop') => {
      const me = ++word, t = text.replaceAll('{n}', num(n || 0)); her.dataset.mood = mood; move(how); done.textContent = ''; left.textContent = t; say.classList.add('on'); again(say, 'pop'); let rush = false; this.poke = () => { rush = true; };
      if (!still) for (let k = 1; k <= t.length && !rush; k++) { done.textContent = t.slice(0, k); left.textContent = t.slice(k); if (/\w/.test(t[k - 1]) && k % 3 === 1) snd.blip(VOICE.grub); await wait(/[.,?!]/.test(t[k - 1]) && k < t.length ? 0.13 : 0.021); if (me !== word || !s.isConnected) return; }
      done.textContent = t; left.textContent = ''; this.poke = null;
    };
    const draw = () => {
      STORE.forEach((t, k) => { grid.children[k].outerHTML = tile(t); }); const t = STORE.find(t => t.id === sel), c = price(B, sel); what.innerHTML = about(t); buy.innerHTML = c === null ? 'Sold out' : `Buy <small>${num(c)}</small>`; buy.classList.toggle('no', c === null || c > purse(B));
    };
    const roll = async (from, to, secs) => { const steps = still ? 1 : Math.max(8, Math.min(34, Math.abs(to - from))); for (let k = 1; k <= steps; k++) { coins.textContent = num(shown = from + (to - from) * k / steps); if (k % 2) snd.blip([(to > from ? 420 : 900) + (to > from ? 14 : -12) * k, 'triangle']); await wait(secs / steps); } };
    const spill = n => { if (still) return; const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, a = mid($('.st-purse')), b = mid(her); b[1] -= 20; for (let k = 0; k < n; k++) sparks.push({ t: performance.now() + k * 22, d: 520 + k * 37 % 260, a, b, side: (k * 0.618 % 1 - 0.5) * 220, z: 4 + k % 4, r: k, c: k % 3 ? '#ffd76a' : '#7ff0d8' }); };
    // whose clothes they were. A tap puts it away
    const unveil = async k => {
      const [x, y] = FACE[k], e = document.createElement('div'); e.className = 'st-who'; e.style.cssText = `--c:${SQUAD[k].color};--x:${x / 100};--y:${y / 100}`; e.innerHTML = `<i class="bk"></i><img src="${file(`${k}-casual.webp`)}" alt="" decoding="sync" draggable="false"><div class="st-is"><b>${SQUAD[k].name}</b><p>Can wear this in a fight.<br>Change it on the line-up.</p></div><i class="more"></i>`; await ready(e); s.append(e); snd.swipe(); await wait(0.2); snd.slam(); await wait(0.7); e.classList.add('wait'); await this.tap(); snd.swipe(); e.classList.add('away'); await wait(0.22); e.remove();
    };
    const greet = async () => { const can = cheapest(B) <= purse(B); if (o.rows) { await speak(any(TALK[o.won ? 'won' : o.gain >= 120 ? 'good' : 'bad'], 'back'), o.gain); const me = word; if (o.hello !== 'first') return; await wait(1.8); if (me !== word || !s.isConnected) return; } if (o.hello) return speak(any(TALK[o.hello], o.hello)); return speak(any(TALK[cheapest(B) === Infinity ? 'all' : o.going ? 'going' : can ? 'rich' : 'poor'], 'hello')); };
    draw(); let leave; const out = new Promise(r => { leave = r; });
    s.addEventListener('click', async e => {
      const b = e.target.closest('button'); snd.wake(); if (!b || busy || s.querySelector('.sp')) return;
      if (b === her) { snd.tap(); return void speak(any(TALK.poke, 'poke'), 0, 'squash'); }
      if (b.dataset.id) { const id = b.dataset.id; if (id === sel) return; sel = id; snd.swipe(); draw(); again(what, 'in'); const l = price(B, id) === null ? TALK.gone : TALK.look[id][had(B, id)], k = price(B, id) === null ? 'gone' : id + had(B, id); looks[k] = (looks[k] ?? -1) + 1; return void speak(l[looks[k] % l.length]); }
      if (b.classList.contains('st-leave')) { snd.click(); word++; return leave('done'); }
      if (b !== buy) return; const c = price(B, sel); if (c === null) { snd.no(); return void speak(any(TALK.gone, 'gone')); } if (c > purse(B)) { snd.no(); again($('.st-purse'), 'nope'); return void speak(any(TALK.short, 'short'), c - purse(B)); }
      // sold
      busy = true; word++; const from = purse(B), spent = B.spent || 0; if (!o.buy(sel)) { busy = false; return; } const grows = next && B.spent >= next.at, near = next && !grows && B.spent >= next.at * 0.6; snd.thud(); spill(18); roll(from, purse(B), 0.45); await wait(0.24); draw(); const el = grid.querySelector(`[data-id=${sel}]`); el.classList.add('sold'); what.querySelectorAll('u')[had(B, sel) - 1].classList.add('new'); snd.slam(); again($('.st-desk'), 'knock');
      if (sel === 'dress') { await wait(0.35); await unveil(B.clothes.at(-1)); if (!grows) { busy = false; return void speak(any(TALK.dressed, 'dressed')); } }
      if (!grows) { busy = false; return void speak(near && spent < next.at * 0.6 ? any(TALK.soon[GRUB.form], 'soon') : near && Math.random() < 0.3 ? any(TALK.soon[GRUB.form], 'soon') : any(TALK.sold, 'sold')); }
      her.dataset.mood = 'happy'; move('hop'); await wait(0.75); snd.tune('none'); snd.warp(); s.classList.add('quake'); await speak(next.before); await wait(1.1); leave('grow');
    });
    if (o.rows) { const n = shown; await this.count(s); o.counted(); draw(); again($('.st-purse'), 'hit'); spill(22); await roll(n, purse(B), 0.7); busy = false; }
    greet(); return out;
  },
  // she changes shape. The old one shakes, the two of them flicker white, and then there she is. she(): it's happened, so write it down
  async moult(f, she) {
    const F = FORMS[f], was = GRUB.form, snd = this.snd; await load(MOODS.map(m => large(m, f))); const s = await this.openReady('moult', `<i class="hs-rays"></i><div class="mo-her">${figure('upset', was)}${figure('happy', f)}</div><b class="mo-white"></b><div class="sp-slab"><b>${F.name}</b><p>${F.text}</p></div><i class="more"></i>`);
    snd.warp(); await wait(0.9); if (!still) { s.classList.add('white'); for (let k = 0; k < 12; k++) { s.classList.toggle('other'); snd.blip([240 + k * 55, 'triangle']); await wait(0.27 - k * 0.019); } }
    s.classList.remove('white'); s.classList.add('other', 'done', 'jolt'); snd.bloom(); snd.slam(); snd.tune('grub'); GRUB.show(f); she?.(); await wait(1); s.classList.add('wait'); await this.tap(); snd.swipe();
  },
};
