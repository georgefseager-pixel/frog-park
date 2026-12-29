// An iPhone takes a long press, or a tap and then a hold, for somebody picking out words, and brings up its magnifying glass. Turning off
// text selection doesn't stop it. So the page takes every touch for itself, which means pressing the buttons for itself as well.
let at = null;
const gone = () => { at?.b?.classList.remove('held'); at = null; }, rolls = e => { const s = e.closest?.('.hs-list,.screen,.grow'); return !!s && s.scrollHeight > s.clientHeight + 2 && getComputedStyle(s).overflowY === 'auto'; };   // a page long enough to scroll has to be left to the phone until the finger lifts
const on = (n, f) => document.addEventListener(n, f, { capture: true, passive: false }), mine = e => { if (e.cancelable) e.preventDefault(); };

on('touchstart', e => {
  if (!rolls(e.target)) mine(e); gone(); if (e.touches.length > 1) return; const t = e.changedTouches[0], el = e.target, b = el.closest?.('button'); at = { el, b, x: t.clientX, y: t.clientY }; b?.classList.add('held');
});
// sliding off a button lets go of it
on('touchmove', e => { if (!at) return; const t = e.changedTouches[0], dx = Math.abs(t.clientX - at.x), dy = Math.abs(t.clientY - at.y); if (dx > 5 && dx > dy * 1.5) mine(e);   // no page goes sideways: this is the finger setting off that way, before the phone has made its mind up
  if (at.b ? !at.b.contains(document.elementFromPoint(t.clientX, t.clientY)) : Math.hypot(t.clientX - at.x, t.clientY - at.y) > 14) gone(); });
on('touchend', e => {
  mine(e); if (!at) return; const { el, b } = at, t = e.changedTouches[0]; gone(); if (el.id === 'c' || b?.disabled) return;   // the street listens for fingers itself, in main.js. Only that one: story scenes have a canvas behind them too, and a tap on it has to count
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: t.clientX, clientY: t.clientY }));
});
on('touchcancel', gone);
