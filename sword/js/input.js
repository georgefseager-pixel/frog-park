// Two thumbs: left half of the screen moves Rae, right half points the sword.
// Keyboard: WASD to move, arrow keys or the mouse to point.
// How they feel is in Settings (js/settings.js): the stick's size and curve, and whether the sticks
// appear where a thumb lands or sit fixed in the bottom corners.
import { onPrefs, SENS } from './settings.js';
import { view, toView, onView } from './screen.js';
let R = 52, curve = 1, fixed = false;

export function createInput(layer) {
  const input = { move: { x: 0, y: 0 }, aim: { x: 0, y: 0, active: false }, mouse: { x: 0, y: 0, active: false }, touch: false };
  const sticks = ['L', 'R'].map(side => {
    const el = document.createElement('div'); el.className = 'stick ' + side;
    const knob = document.createElement('div'); knob.className = 'knob'; el.appendChild(knob);
    document.getElementById('hud').appendChild(el);
    return { side, el, knob, id: null, ox: 0, oy: 0, x: 0, y: 0 };
  });
  const keys = new Set();
  // fixed sticks: where they sit (low in the corners, clear of the screen edges)
  const home = s => ({ x: s.side === 'L' ? Math.max(R + 26, view.w * 0.2) : view.w - Math.max(R + 26, view.w * 0.2), y: view.h - Math.max(R + 50, view.h * 0.13) });
  const place = s => { s.el.style.left = s.ox + 'px'; s.el.style.top = s.oy + 'px'; };
  const rest = s => { const h = home(s); s.ox = h.x; s.oy = h.y; place(s); s.knob.style.transform = ''; };
  let shown = false;
  const layout = () => {
    for (const s of sticks) {
      s.el.style.width = s.el.style.height = 2 * R + 'px'; s.el.style.margin = -R + 'px 0 0 ' + -R + 'px';
      s.el.classList.toggle('fixed', fixed);
      if (fixed && s.id === null) rest(s);
      s.el.style.display = s.id !== null || (fixed && shown) ? 'block' : 'none';
    }
  };
  onPrefs(p => { ({ R, curve } = SENS[p.sens]); fixed = p.sticks === 'fixed'; layout(); });
  onView(layout);
  // (fixed sticks show while Rae can move: main.js says when)
  input.show = v => { if (v === shown) return; shown = v; layout(); };

  // Mouse (desktop) points the sword.
  const mouse = e => { if (e.pointerType !== 'mouse' || input.touch) return; input.mouse.active = true; [input.mouse.x, input.mouse.y] = toView(e.clientX, e.clientY); };
  layer.addEventListener('pointerdown', mouse); layer.addEventListener('pointermove', mouse);

  // Thumbs. Every touch event carries the full list of fingers still on the screen, so a stick whose
  // finger has gone is always let go, even if the browser never told us the finger lifted.
  const release = s => { s.id = null; s.x = s.y = 0; s.el.classList.remove('held'); if (fixed) { rest(s); s.el.style.display = shown ? 'block' : 'none'; } else s.el.style.display = 'none'; };
  // a thumb on a stick: how far it is from the middle (fixed sticks don't follow a thumb that drifts away)
  const feel = (s, cx, cy) => {
    let dx = cx - s.ox, dy = cy - s.oy; const d = Math.hypot(dx, dy);
    if (d > R) {
      if (!fixed) { s.ox += dx * (1 - R / d); s.oy += dy * (1 - R / d); place(s); }
      dx *= R / d; dy *= R / d;
    }
    s.x = dx / R; s.y = dy / R;
    s.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const sync = e => { for (const s of sticks) if (s.id !== null && ![...e.touches].some(t => t.identifier === s.id)) release(s); };
  layer.addEventListener('touchstart', e => {
    e.preventDefault(); sync(e);
    input.touch = true; input.mouse.active = false;
    for (const t of e.changedTouches) {
      const [tx, ty] = toView(t.clientX, t.clientY);   // (where the finger is in the game's view: js/screen.js)
      const s = sticks[tx < view.w / 2 ? 0 : 1];   // a new finger on a side always takes that side's stick
      s.id = t.identifier; s.x = s.y = 0; s.el.classList.add('held');
      if (fixed) { rest(s); feel(s, tx, ty); }
      else { s.ox = tx; s.oy = ty; place(s); s.knob.style.transform = ''; }
      s.el.style.display = 'block';
    }
  }, { passive: false });
  layer.addEventListener('touchmove', e => {
    e.preventDefault(); sync(e);
    for (const t of e.changedTouches) {
      const s = sticks.find(o => o.id === t.identifier); if (!s) continue;
      feel(s, ...toView(t.clientX, t.clientY));
    }
  }, { passive: false });
  layer.addEventListener('touchend', sync); layer.addEventListener('touchcancel', sync);
  const dropAll = () => sticks.forEach(release);
  input.release = () => { dropAll(); keys.clear(); };   // a menu opened: let go of everything
  addEventListener('blur', dropAll); addEventListener('pagehide', dropAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropAll(); });
  layer.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  input.poll = () => {
    const [L, Rt] = sticks;
    let x = L.x, y = L.y;
    if (keys.has('KeyA')) x -= 1; if (keys.has('KeyD')) x += 1; if (keys.has('KeyW')) y -= 1; if (keys.has('KeyS')) y += 1;
    let d = Math.hypot(x, y);
    if (d < 0.15) x = y = 0;
    else {   // past the dead middle, through the stick's curve (gentle: small pushes walk slowly; normal: as it always was)
      const m = curve === 1 ? Math.min(1, d) : Math.max(0.06, Math.pow(Math.min(1, (d - 0.15) / 0.85), curve));
      x *= m / d; y *= m / d;
    }
    input.move.x = x; input.move.y = y;
    let ax = Rt.x, ay = Rt.y;
    const k = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), l = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
    if (k || l) { ax = k; ay = l; input.mouse.active = false; }
    d = Math.hypot(ax, ay);
    input.aim.active = d > 0.25; input.aim.x = ax; input.aim.y = ay;
  };
  return input;
}
