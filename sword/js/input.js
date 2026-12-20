// Two thumbs: left half of the screen moves Rae, right half points the sword.
// Keyboard: WASD to move, arrow keys or the mouse to point.
const R = 52;

export function createInput(layer) {
  const input = { move: { x: 0, y: 0 }, aim: { x: 0, y: 0, active: false }, mouse: { x: 0, y: 0, active: false }, touch: false };
  const sticks = ['L', 'R'].map(side => {
    const el = document.createElement('div'); el.className = 'stick ' + side;
    const knob = document.createElement('div'); knob.className = 'knob'; el.appendChild(knob);
    document.getElementById('hud').appendChild(el);
    return { side, el, knob, id: null, ox: 0, oy: 0, x: 0, y: 0 };
  });
  const keys = new Set();

  // Mouse (desktop) points the sword.
  const mouse = e => { if (e.pointerType !== 'mouse' || input.touch) return; input.mouse.active = true; input.mouse.x = e.clientX; input.mouse.y = e.clientY; };
  layer.addEventListener('pointerdown', mouse); layer.addEventListener('pointermove', mouse);

  // Thumbs. Every touch event carries the full list of fingers still on the screen, so a stick whose
  // finger has gone is always let go, even if the browser never told us the finger lifted.
  const release = s => { s.id = null; s.x = s.y = 0; s.el.style.display = 'none'; };
  const sync = e => { for (const s of sticks) if (s.id !== null && ![...e.touches].some(t => t.identifier === s.id)) release(s); };
  layer.addEventListener('touchstart', e => {
    e.preventDefault(); sync(e);
    input.touch = true; input.mouse.active = false;
    for (const t of e.changedTouches) {
      const s = sticks[t.clientX < innerWidth / 2 ? 0 : 1];   // a new finger on a side always takes that side's stick
      s.id = t.identifier; s.ox = t.clientX; s.oy = t.clientY; s.x = s.y = 0;
      s.el.style.display = 'block'; s.el.style.left = s.ox + 'px'; s.el.style.top = s.oy + 'px'; s.knob.style.transform = '';
    }
  }, { passive: false });
  layer.addEventListener('touchmove', e => {
    e.preventDefault(); sync(e);
    for (const t of e.changedTouches) {
      const s = sticks.find(o => o.id === t.identifier); if (!s) continue;
      let dx = t.clientX - s.ox, dy = t.clientY - s.oy; const d = Math.hypot(dx, dy);
      if (d > R) { // the stick follows a thumb that drifts away
        s.ox += dx * (1 - R / d); s.oy += dy * (1 - R / d); dx *= R / d; dy *= R / d;
        s.el.style.left = s.ox + 'px'; s.el.style.top = s.oy + 'px';
      }
      s.x = dx / R; s.y = dy / R;
      s.knob.style.transform = `translate(${dx}px, ${dy}px)`;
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
    if (d < 0.15) x = y = 0; else if (d > 1) { x /= d; y /= d; }
    input.move.x = x; input.move.y = y;
    let ax = Rt.x, ay = Rt.y;
    const k = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), l = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
    if (k || l) { ax = k; ay = l; input.mouse.active = false; }
    d = Math.hypot(ax, ay);
    input.aim.active = d > 0.25; input.aim.x = ax; input.aim.y = ay;
  };
  return input;
}
