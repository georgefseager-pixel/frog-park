'use strict';
// Movement input: a floating touch/mouse joystick (drag anywhere), keyboard, or a gamepad.
const Input = {
  keys: {},
  joy: { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 },
  RADIUS: 46, // css px for full speed

  init(canvas) {
    window.addEventListener('keydown', e => { this.keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') Game.togglePause(); });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; this.release(); });
    canvas.addEventListener('pointerdown', e => {
      Sfx.init();
      if (this.joy.active || Game.state !== 'play') return;
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      Object.assign(this.joy, { active: true, id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY });
    });
    canvas.addEventListener('pointermove', e => {
      const j = this.joy;
      if (!j.active || e.pointerId !== j.id) return;
      j.x = e.clientX; j.y = e.clientY;
      // drag the base along if the finger goes past the edge, so changing direction stays quick
      const dx = j.x - j.ox, dy = j.y - j.oy, len = Math.hypot(dx, dy), max = this.RADIUS * 1.4;
      if (len > max) { j.ox = j.x - dx / len * max; j.oy = j.y - dy / len * max; }
    });
    const end = e => { if (e.pointerId === this.joy.id) this.release(); };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    // iPhone: a held or dragged finger otherwise starts a text selection and pops up the magnifier (and can
    // cancel the drag). Swallowing the raw touch events stops that; the pointer events above still arrive.
    const swallow = e => { if (e.cancelable) e.preventDefault(); };
    for (const t of ['touchstart', 'touchmove', 'touchend']) canvas.addEventListener(t, swallow, { passive: false });
    document.addEventListener('selectstart', e => { if (!(e.target instanceof Element && e.target.closest('input'))) e.preventDefault(); }); // nothing but the password box is meant to be selected
    document.addEventListener('gesturestart', e => e.preventDefault()); // no pinch-zooming the page
  },
  release() { this.joy.active = false; this.joy.id = -1; },

  // Returns movement vector with length 0..1
  dir() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.KeyA || k.ArrowLeft) x -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyW || k.ArrowUp) y -= 1;
    if (k.KeyS || k.ArrowDown) y += 1;
    if (x || y) { const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
    const j = this.joy;
    if (j.active) {
      const dx = j.x - j.ox, dy = j.y - j.oy, len = Math.hypot(dx, dy);
      if (len > 6) { const m = clamp((len - 6) / (this.RADIUS - 6), 0, 1); return { x: dx / len * m, y: dy / len * m }; }
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue;
      let gx = p.axes[0] || 0, gy = p.axes[1] || 0;
      if (p.buttons[14] && p.buttons[14].pressed) gx = -1;
      if (p.buttons[15] && p.buttons[15].pressed) gx = 1;
      if (p.buttons[12] && p.buttons[12].pressed) gy = -1;
      if (p.buttons[13] && p.buttons[13].pressed) gy = 1;
      const l = Math.hypot(gx, gy);
      if (l > 0.2) { const m = Math.min(1, l); return { x: gx / l * m, y: gy / l * m }; }
    }
    return { x: 0, y: 0 };
  },
};
