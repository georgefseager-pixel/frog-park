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

  layer.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'mouse') { input.mouse.active = true; input.mouse.x = e.clientX; input.mouse.y = e.clientY; return; }
    input.touch = true; input.mouse.active = false;
    let s = sticks[e.clientX < innerWidth / 2 ? 0 : 1];
    if (s.id !== null) s = sticks.find(o => o.id === null);
    if (!s) return;
    s.id = e.pointerId; s.ox = e.clientX; s.oy = e.clientY; s.x = s.y = 0;
    s.el.style.display = 'block'; s.el.style.left = s.ox + 'px'; s.el.style.top = s.oy + 'px'; s.knob.style.transform = '';
    try { layer.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  });
  layer.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { if (!input.touch) { input.mouse.active = true; input.mouse.x = e.clientX; input.mouse.y = e.clientY; } return; }
    const s = sticks.find(o => o.id === e.pointerId); if (!s) return;
    let dx = e.clientX - s.ox, dy = e.clientY - s.oy; const d = Math.hypot(dx, dy);
    if (d > R) { // the stick follows a thumb that drifts away
      s.ox += dx * (1 - R / d); s.oy += dy * (1 - R / d); dx *= R / d; dy *= R / d;
      s.el.style.left = s.ox + 'px'; s.el.style.top = s.oy + 'px';
    }
    s.x = dx / R; s.y = dy / R;
    s.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  const up = e => { const s = sticks.find(o => o.id === e.pointerId); if (!s) return; s.id = null; s.x = s.y = 0; s.el.style.display = 'none'; };
  layer.addEventListener('pointerup', up); layer.addEventListener('pointercancel', up);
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
