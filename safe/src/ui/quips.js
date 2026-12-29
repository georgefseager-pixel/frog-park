// Whoever's on the title, saying something every now and then. It types itself out in the gap under the name of the game, a black strip for every line so it can be read over anything, waits, and is off again. The words are in data/mottos.js.
import { MOTTOS } from '../data/mottos.js'; import { ARMED } from '../data/faces.js'; import { el } from './hud.js';
const wait = s => new Promise(r => setTimeout(r, s * 1000)), still = matchMedia('(prefers-reduced-motion:reduce)').matches, TILT = 5 * Math.PI / 180;
// s: the title. pic: their picture on it
export function quips(s, who, pic) {
  const e = el('p', 'ps-quip'), all = MOTTOS[who], bag = [], [fx] = ARMED[who]; e.setAttribute('aria-hidden', 'true'); s.append(e); let turn = 0;
  // the gap: under the title, above the first thing to press, and short of their face
  const gap = () => { const R = q => s.querySelector(q)?.getBoundingClientRect(), a = R('.ps-head p'), b = R('nav .ps'); if (!a || !b || !s.classList.contains('here')) return null; if (innerWidth > innerHeight && innerHeight <= 560) { const x = Math.max(a.right, b.right) + 10; return { x, y: a.top + 12, w: innerWidth * 0.5 - x, h: innerHeight * 0.92 - a.top - 12 }; }   /* on its side there's no gap there, so it's beside the buttons */ const x = a.left + 6, y = a.bottom + 5; return { x, y, w: (Math.min(innerWidth - 12, pic.offsetLeft + (fx / 100 - 0.155) * pic.offsetWidth) - x) / Math.cos(TILT), h: b.top - 5 - y }; };
  // the whole thing laid out with none of it showing yet, as big as there's room for. Every letter has its place from the start, so no word can hop to another line
  const set = text => {
    const G = gap(); if (!G || G.w < 80 || G.h < 28) return false; let hot = false; const words = text.split(' ').map(w => `<b>${[...w].map(c => c === '*' ? ((hot = !hot), '') : `<i class="${hot ? 'hot' : ''}">${c}</i>`).join('')}</b>`); e.className = 'ps-quip'; e.style.width = `${G.w}px`;
    for (let z = Math.min(60, Math.max(29, innerWidth * 0.08)); z >= 17; z -= 1) {
      e.style.fontSize = `${z}px`; e.innerHTML = `<u>${words.join(' ')}</u>`; const B = [...e.querySelectorAll('b')], rows = []; if (B.some(b => b.offsetWidth > G.w - z * 0.9)) continue; for (const [k, b] of B.entries()) { if (!k || b.offsetTop > B[k - 1].offsetTop + 2) rows.push([]); rows.at(-1).push(words[k]); }
      e.innerHTML = rows.map((r, k) => `<u style="--n:${k}">${r.join(' ')}</u>`).join(''); if (e.offsetHeight > G.h) continue; e.style.left = `${G.x}px`; e.style.top = `${G.y + (G.h - e.offsetHeight) * 0.45}px`; return true;
    }
    e.innerHTML = ''; return false;
  };
  const next = () => { if (!bag.length) bag.push(...all.map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(q => q[1])); return bag.pop(); };
  const run = async (my, first) => {
    const on = () => my === turn && s.isConnected; await wait(first); while (on() && !s.classList.contains('here')) await wait(0.3); await wait(0.5); while (on()) {
      let there = false; for (let k = 0; k < all.length && !there; k++) there = set(next()); if (there) {
        const L = [...e.querySelectorAll('i')]; for (const [k, i] of L.entries()) { if (!on()) return; const u = i.closest('u'); if (!u.classList.contains('in')) { u.classList.add('in'); if (!still) await wait(0.1); } L[k - 1]?.classList.remove('now'); i.className += ' in now'; if (!still) await wait(/[.,?!]/.test(i.textContent) && k < L.length - 1 ? 0.42 : 0.05); }
        L.at(-1).classList.add('blink'); await wait(4 + L.length * 0.05); if (!on()) return; L.at(-1).classList.remove('blink', 'now'); e.classList.add('off'); await wait(0.5); if (!on()) return; e.innerHTML = '';
      } await wait(5 + Math.random() * 5);
    }
  };
  const again = () => { e.innerHTML = ''; run(++turn, 1.8); }, sized = () => s.isConnected ? again() : removeEventListener('resize', sized); s.addEventListener('click', ev => { if (ev.target.closest('[data-go]') && s.isConnected) again(); }); addEventListener('resize', sized);
  // for tools/quips.mjs: one of them, all at once
  s.quip = text => { turn++; const ok = set(text); for (const i of e.querySelectorAll('i,u')) { i.classList.add('in'); i.style.animation = 'none'; } return ok; };
  run(++turn, 1.6);
}
