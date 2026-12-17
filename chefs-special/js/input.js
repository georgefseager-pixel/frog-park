// Input: keyboard and controller in one place. Everything else asks Input, never the keys.
const Input = (() => {
  const down = new Set();
  const pressed = new Set();   // keys that went down since the last endFrame()

  window.addEventListener('keydown', e => {
    if (['F1', 'F2', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    down.add(e.code);
  });
  window.addEventListener('keyup', e => down.delete(e.code));
  window.addEventListener('blur', () => down.clear());

  // Touch: put a thumb down anywhere and drag. A joystick appears under it.
  const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const STICK_RADIUS = 60;   // pixels of drag for full speed
  const base = document.getElementById('stick'), knob = document.getElementById('stick-knob');
  const hideStick = () => { stick.id = null; stick.x = stick.y = 0; base.hidden = true; };

  // Two fingers: pinch to zoom. Mouse wheel does the same.
  const touches = new Map();   // pointerId -> {x, y}
  let pinchDist = 0, pinchPixels = 0, wheelNotches = 0;
  const fingerGap = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  window.addEventListener('wheel', e => { e.preventDefault(); wheelNotches += Math.sign(e.deltaY); }, { passive: false });

  window.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || e.target.closest('button')) return;
    document.body.classList.add('touch');
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) { hideStick(); pinchDist = fingerGap(); return; }
    if (touches.size > 2) return;
    stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
    base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px';
    knob.style.transform = 'translate(-50%, -50%)';
    base.hidden = false;
  });
  window.addEventListener('pointermove', e => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) { const d = fingerGap(); pinchPixels += pinchDist - d; pinchDist = d; return; }
    if (e.pointerId !== stick.id) return;
    let dx = (e.clientX - stick.ox) / STICK_RADIUS, dy = (e.clientY - stick.oy) / STICK_RADIUS;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    stick.x = dx; stick.y = -dy;
    knob.style.transform = 'translate(calc(-50% + ' + dx * STICK_RADIUS + 'px), calc(-50% + ' + dy * STICK_RADIUS + 'px))';
  });
  const endTouch = e => { touches.delete(e.pointerId); if (e.pointerId === stick.id) hideStick(); };
  window.addEventListener('pointerup', endTouch);
  window.addEventListener('pointercancel', endTouch);
  // on-screen buttons stand in for keys: <button data-key="KeyR">
  document.querySelectorAll('button[data-key]').forEach(b => b.addEventListener('click', () => { pressed.add(b.dataset.key); b.blur(); }));

  // Movement as x (right) and y (up the screen), length 0 to 1.
  function move() {
    let x = 0, y = 0;
    if (down.has('KeyA') || down.has('ArrowLeft')) x -= 1;
    if (down.has('KeyD') || down.has('ArrowRight')) x += 1;
    if (down.has('KeyW') || down.has('ArrowUp')) y += 1;
    if (down.has('KeyS') || down.has('ArrowDown')) y -= 1;

    const pad = (navigator.getGamepads ? Array.from(navigator.getGamepads()) : []).find(p => p && p.connected);
    if (pad) {
      const dead = 0.2;
      if (Math.hypot(pad.axes[0], pad.axes[1]) > dead) { x += pad.axes[0]; y -= pad.axes[1]; }
      if (pad.buttons[14] && pad.buttons[14].pressed) x -= 1;
      if (pad.buttons[15] && pad.buttons[15].pressed) x += 1;
      if (pad.buttons[12] && pad.buttons[12].pressed) y += 1;
      if (pad.buttons[13] && pad.buttons[13].pressed) y -= 1;
    }
    x += stick.x; y += stick.y;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  }

  // How much to change the zoom by since last asked (positive = zoom out). Fingers apart or wheel up zooms in.
  function takeZoom(c) {
    const amount = pinchPixels / c.pinchPixelsForFullZoom + wheelNotches / c.wheelNotchesForFullZoom;
    pinchPixels = wheelNotches = 0;
    return amount;
  }

  return {
    move, takeZoom,
    wasPressed: code => pressed.has(code),
    endFrame: () => pressed.clear()
  };
})();
