// An iPhone takes a long press, or a tap and then a hold, for somebody picking out words, and brings up its magnifying glass. Turning off
// text selection doesn't stop it. So the page takes every touch for itself, which means pressing the buttons for itself as well.
let at = null, flung = null, rolled = 0;
const gone = () => { if (!at) return; clearTimeout(at.soon); at.b?.classList.remove('held'); at = null; };
// a page long enough to scroll has to be left to the phone until the finger lifts
const roller = e => { for (let s = e; s && s !== document.body; s = s.parentElement) if (s.scrollHeight > s.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(s).overflowY)) return s; return null; };
const on = (n, f) => document.addEventListener(n, f, { capture: true, passive: false }), mine = e => { if (e.cancelable) e.preventDefault(); };

// s: the page under the finger, if it's one that scrolls. caught: it was still rolling, and this finger is only stopping it
on('touchstart', e => {
  const el = e.target, s = roller(el); if (!s) mine(e); gone(); const caught = !!s && flung === s && performance.now() - rolled < 110; flung = null; if (e.touches.length > 1) return; const t = e.changedTouches[0], b = el.closest?.('button'); at = { el, b, x: t.clientX, y: t.clientY, s, top: s?.scrollTop, caught };
  if (b && s) { if (!caught) at.soon = setTimeout(() => b.classList.add('held'), 80); } else b?.classList.add('held');   // on a page that scrolls, a finger might only be passing through
});
// sliding off a button lets go of it. On a page that scrolls, so does moving at all, however big the button is
const moved = t => at.s ? Math.hypot(t.clientX - at.x, t.clientY - at.y) > 9 || Math.abs(at.s.scrollTop - at.top) > 2 : at.b ? !at.b.contains(document.elementFromPoint(t.clientX, t.clientY)) : Math.hypot(t.clientX - at.x, t.clientY - at.y) > 14;
const letGo = () => { flung = at.s; rolled = 0; gone(); };   // and if the page is still rolling after that, the listener at the bottom keeps saying so
on('touchmove', e => { if (!at) return; const t = e.changedTouches[0], dx = Math.abs(t.clientX - at.x), dy = Math.abs(t.clientY - at.y); if (dx > 5 && dx > dy * 1.5) mine(e);   // no page goes sideways: this is the finger setting off that way, before the phone has made its mind up
  if (moved(t)) letGo(); });
on('touchend', e => {
  mine(e); if (!at) return; const t = e.changedTouches[0]; if (at.caught || at.s && moved(t)) return letGo(); const { el, b } = at; gone(); if (el.id === 'c' || b?.disabled) return;   // the street listens for fingers itself, in main.js. Only that one: story scenes have a canvas behind them too, and a tap on it has to count
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: t.clientX, clientY: t.clientY }));
});
on('touchcancel', () => { if (at) letGo(); });
document.addEventListener('scroll', e => { if (flung && e.target === flung) rolled = performance.now(); }, { capture: true, passive: true });
