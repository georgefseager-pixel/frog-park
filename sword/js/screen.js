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
