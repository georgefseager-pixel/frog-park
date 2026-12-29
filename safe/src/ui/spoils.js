// What a run was worth to Grub, added up in front of you. Part of Tale: it goes over the top of her shop (stall.js) and then slides away, and what it came to goes in your purse.
// The numbers and the names are in data/grub.js.
import { EARN } from '../data/grub.js'; import { icon } from './icons.js'; import { file } from './pics.js'; import { orb } from './orb.js';
const wait = s => new Promise(r => setTimeout(r, s * 1000));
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
};
