// Which way up the game is: Settings > Screen.
//   auto:     turn the phone and the game turns with it (if the phone lets the page turn)
//   upright:  always tall
//   sideways: always wide
// First the phone is asked to turn (Android allows this in the Home Screen app, or full screen). If it
// won't (a browser tab, an iPhone, auto-rotate switched off), the game turns itself on the screen instead:
// the page is drawn a quarter-turn round, so you just hold the phone the other way. Everything that
// measures the screen uses `view` (the game's own width and height, after any turn) and toView() for
// where a finger is, rather than the window's own.
import { prefs, onPrefs } from './settings.js';

export const view = { w: innerWidth, h: innerHeight, rot: 0 };
// a point on the glass (clientX, clientY) -> the same point in the game's view
export const toView = (x, y) => view.rot === 90 ? [y, innerWidth - x] : view.rot === -90 ? [innerHeight - y, x] : [x, y];
const listeners = [];
export const onView = f => listeners.push(f);

function apply() {
  const W = innerWidth, H = innerHeight, tall = H > W, want = prefs.screen;
  let rot = 0;
  if (want === 'sideways' && tall) rot = 90;   // hold the phone with its top to the left
  if (want === 'upright' && !tall) rot = screen.orientation && /secondary/.test(screen.orientation.type) ? 90 : -90;   // (whichever way the phone was turned)
  view.rot = rot; view.w = rot ? H : W; view.h = rot ? W : H;
  const r = document.documentElement, b = document.body.style;
  r.classList.toggle('rot90', rot === 90); r.classList.toggle('rot-90', rot === -90);
  r.classList.toggle('land', view.w > view.h); r.classList.toggle('port', view.w <= view.h);
  r.style.setProperty('--vw', view.w / 100 + 'px'); r.style.setProperty('--vh', view.h / 100 + 'px');
  if (rot) Object.assign(b, { position: 'fixed', left: '0', top: '0', width: view.w + 'px', height: view.h + 'px', transformOrigin: '0 0',
    transform: rot === 90 ? 'rotate(90deg) translateY(-100%)' : 'rotate(-90deg) translateX(-100%)' });
  else Object.assign(b, { position: '', left: '', top: '', width: '', height: '', transformOrigin: '', transform: '' });
  listeners.forEach(f => f(view));
}

// ask the phone to turn (and hold) that way; from a tap in Settings it may go full screen to be allowed to
async function lock(tapped) {
  const o = screen.orientation; if (!o || !o.lock) return;
  const type = { auto: 'any', upright: 'portrait', sideways: 'landscape' }[prefs.screen];
  try { await o.lock(type); return; } catch { /* not allowed here */ }
  const fs = document.documentElement.requestFullscreen;
  if (!tapped || prefs.screen === 'auto' || !fs || document.fullscreenElement) return;
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await o.lock(type); } catch { /* the game turns itself instead */ }
}

let last = null;
onPrefs(p => { if (p.screen === last) return; const tapped = last !== null; last = p.screen; apply(); lock(tapped); });
addEventListener('resize', apply);
addEventListener('orientationchange', () => setTimeout(apply, 300));

// Scrolling while the game is turned itself: the browser would scroll a turned list along the wrong side
// (so a swipe did nothing), so then it's done here instead. A finger dragged in a list that scrolls
// (a shop, the Notice Board, the pause card...) moves it the way it looks to move, and a flick carries on
// a little and slows. A drag never counts as a tap on what's under the finger.
const scroller = el => {
  for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if ((/auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) || (/auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1)) return el;
  }
  return null;
};
let drag = null, fling = 0;
addEventListener('touchstart', e => {
  cancelAnimationFrame(fling); drag = null;
  if (!view.rot || e.touches.length !== 1) return;
  const el = scroller(e.target); if (!el) return;
  const t = e.touches[0], [x, y] = toView(t.clientX, t.clientY);
  drag = { el, id: t.identifier, x, y, x0: x, y0: y, moved: false, vx: 0, vy: 0, at: performance.now() };
}, { capture: true, passive: true });
addEventListener('touchmove', e => {
  if (!drag) return;
  const t = [...e.touches].find(o => o.identifier === drag.id); if (!t) return;
  const [x, y] = toView(t.clientX, t.clientY);
  if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) < 8) return;
  drag.moved = true; if (e.cancelable) e.preventDefault();
  const dx = x - drag.x, dy = y - drag.y, now = performance.now(), dt = Math.max(8, now - drag.at);
  drag.el.scrollTop -= dy; drag.el.scrollLeft -= dx;
  drag.vx = 0.7 * (-dx / dt) + 0.3 * drag.vx; drag.vy = 0.7 * (-dy / dt) + 0.3 * drag.vy;   // (px a millisecond)
  drag.x = x; drag.y = y; drag.at = now;
}, { capture: true, passive: false });
const lift = () => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.moved) return;
  const eat = e => { e.stopPropagation(); e.preventDefault(); removeEventListener('click', eat, true); };   // (not a tap)
  addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 400);
  if (performance.now() - d.at > 90) return;   // (held still before letting go: no flick)
  let vx = d.vx, vy = d.vy, last = performance.now();
  const step = now => {
    const dt = Math.min(40, now - last); last = now;
    d.el.scrollTop += vy * dt; d.el.scrollLeft += vx * dt;
    const k = Math.exp(-dt / 300); vx *= k; vy *= k;
    if (Math.hypot(vx, vy) > 0.02) fling = requestAnimationFrame(step);
  };
  fling = requestAnimationFrame(step);
};
addEventListener('touchend', lift, true); addEventListener('touchcancel', () => { drag = null; }, true);
