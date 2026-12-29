// What a run was worth to Grub, added up in front of you, and what she grew into. Part of Tale: grow() in tale.js opens the screen, count() goes over the top of it first, and then what it came to is poured into her.
// The numbers and the names are in data/grub.js.
import { GROWTH, FORMS, EARN, levelOf, formOf } from '../data/grub.js'; import { icon } from './icons.js'; import { file, load, ready } from './pics.js'; import { GRUB, MOODS, grub, orb } from './orb.js';
const wait = s => new Promise(r => setTimeout(r, s * 1000)), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LOOK = { night: ['moon', '#7fd4ff'], kill: ['fire', '#ff5d6c'], saved: ['people', '#8dffb0'], nest: ['clutch', '#c99bff'], moth: ['eye', '#ffb23e'] };
// rows: [what, how many, worth, which, a bit more about it], from worth()
export const countUp = (rows, o = {}) => `<div class="sp" style="--n:${rows.length}"><i class="sp-bg"></i><header><h2>Grub<br>remembers</h2>${o.how ? `<p>${o.how}</p>` : ''}</header><div class="sp-grub">${orb('neutral')}</div>
  <div class="sp-rows">${rows.map(([name, n, xp, id, note], k) => { const [ic, c] = LOOK[id] || ['plus', '#ffd76a'], big = n === ''; return `<div class="sp-row ${k % 2 ? 'b' : 'a'} ${big ? 'sp-big' : ''} ${xp ? '' : 'none'}" style="--c:${c}" data-n="${n}" data-xp="${xp}">${id === 'moth' ? `<img src="${file('ant.webp')}" alt="" decoding="sync" draggable="false">` : ''}<i>${icon(ic)}</i><p><b>${name}</b>${big ? '' : `<small><span>0</span> × ${EARN[id] || ''}</small>`}${note ? `<q>${note}</q>` : ''}${big ? '' : '<u></u>'}</p><strong>+${big ? xp : 0}</strong></div>`; }).join('')}</div>
  <div class="sp-sum"><p><b>0</b><span>EXP</span></p>${o.best ? '<em>Best yet</em>' : ''}<i>▼</i></div></div>`;

export const SPOILS = {
  // one line at a time, each with a bang, into one number at the bottom. A tap hurries it
  async count(s) {
    const sp = s.querySelector('.sp'), sum = sp.querySelector('.sp-sum b'), grub = sp.querySelector('.sp-grub'), snd = this.snd, again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }; let rush = false, all = 0; this.poke = () => { rush = true; }; const beat = t => rush ? wait(0.02) : wait(t);
    await beat(0.15); sp.classList.add('on'); snd.slam(); await beat(0.55);
    for (const [k, e] of [...sp.querySelectorAll('.sp-row')].entries()) {
      const n = +e.dataset.n || 0, xp = +e.dataset.xp, big = e.classList.contains('sp-big'), left = e.querySelector('small span'), right = e.querySelector('strong'), bars = e.querySelector('u'); e.classList.add('in'); snd.swipe(); await beat(big ? 0.3 : 0.2);
      if (big) { again(sp, 'jolt'); snd.boom(); } else if (n) { const steps = Math.min(n, 26); for (let q = 1; q <= steps; q++) { left.textContent = Math.round(n * q / steps); right.textContent = `+${Math.round(xp * q / steps)}`; bars.style.width = `${n * q / steps * 6}px`; if (!rush) snd.blip([360 + k * 50 + q * 16, 'triangle']); await beat(Math.min(0.07, 0.75 / steps)); } }
      e.classList.add('hit'); if (xp) { if (!big) snd.thud(0.8); again(grub, 'hop'); all += xp; sum.textContent = all; again(sum, 'hit'); } await beat(big ? 0.6 : 0.24);
    }
    await beat(0.2); sp.classList.add('done'); if (sp.querySelector('em')) { snd.slam(); again(sp, 'jolt'); } else snd.toll(); await wait(0.35); await this.tap(); snd.swipe(); sp.classList.add('out'); await wait(0.55); sp.remove();
  },
  // it goes into her. draw(t, flow) in grow() has the sparks
  async pour(s, from, to, show, list) {
    const snd = this.snd, mum = s.querySelector('.mum'), pot = s.querySelector('.pot'), ol = s.querySelector('ol'), over = s.querySelector('.over'), steps = Math.min(80, Math.max(26, to - from)); let lv = levelOf(from), rush = false; const poke = () => { rush = true; }; await this.shape(s, formOf(from)); this.poke = poke; s.classList.add('pouring'); await wait(0.45);
    for (let k = 1; k <= steps; k++) {
      const xp = from + (to - from) * k / steps, g = levelOf(xp) > lv ? GROWTH[lv] : null; if (g) { lv++; show(g.at - 0.001, lv - 1); pot.firstChild.textContent = `+${Math.round(to - g.at)}`; s.classList.remove('pouring'); await wait(0.12); await this.shape(s, formOf(g.at)); await this.grown(over, g, lv); show(g.at); ol.innerHTML = list(g.at); ol.querySelector(`[data-n="${lv - 1}"]`)?.classList.add('fresh'); rush = false; this.poke = poke; s.classList.add('pouring'); k--; continue; }
      show(xp); pot.firstChild.textContent = `+${Math.round(to - xp)}`; mum.style.setProperty('--j', k % 2 ? 1.05 : 1); if (k % 3 === 0 && !rush) snd.blip([400 + k * 6, 'sine']); if (!rush) await wait(0.03);
    }
    s.classList.remove('pouring'); s.classList.add('poured'); mum.style.setProperty('--j', 1); show(to); this.poke = null;
  },
  // she's big enough to change shape. The old one shakes, the two of them flicker white, and then there she is. Nothing happens if she's been seen like that already, and she never misses one out
  async shape(s, f) { while (GRUB.form < f) await this.turn(s, GRUB.form + 1); },
  async turn(s, f) {
    const o = s.querySelector('.over'), mum = s.querySelector('.mum'), F = FORMS[f], was = GRUB.form, snd = this.snd; await load(MOODS.map(m => grub(m, f)));
    o.innerHTML = `<i></i><div class="sp-grub" style="--z:${FORMS[was].size / F.size}">${orb('neutral', was)}${orb('happy', f)}</div><b class="sp-white"></b><div class="sp-slab"><b>${F.name}</b><p>${F.text}</p></div>`; await ready(o); o.className = 'over sp-new sp-form'; snd.warp(); await wait(0.75);
    if (!still) { o.classList.add('white'); for (let k = 0; k < 11; k++) { o.classList.toggle('other'); snd.blip([260 + k * 60, 'triangle']); await wait(0.26 - k * 0.019); } }
    o.classList.remove('white'); o.classList.add('other', 'done'); snd.bloom(); snd.slam(); GRUB.show(f); this.grew?.(f); mum.innerHTML = orb('happy'); await wait(0.9); await this.tap(); snd.swipe(); o.classList.add('bye'); await wait(0.28); o.className = 'over'; o.innerHTML = '';
  },
  // she can do something new
  async grown(o, g, lv) {
    this.snd.bloom(); this.snd.slam(); o.className = 'over sp-new'; o.innerHTML = `<i></i><div class="sp-grub">${orb('happy')}</div><div class="sp-slab"><em>New</em><i>${icon(g.icon)}</i><b>${g.name}</b><p>${g.text}</p></div>`; await wait(0.6); await this.tap(); this.snd.swipe(); o.classList.add('bye'); await wait(0.28); o.className = 'over'; o.innerHTML = '';
  },
};
