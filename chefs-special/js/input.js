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
  const touches = new Map();   // finger id -> {x, y}
  let pinchDist = 0, pinchPixels = 0, wheelNotches = 0;
  const fingerGap = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  window.addEventListener('wheel', e => { e.preventDefault(); wheelNotches += Math.sign(e.deltaY); }, { passive: false });

  // Touch events (not pointer events), with the browser's own pinch and scroll switched off:
  // some phone browsers take over a two-finger gesture and stop reporting it otherwise.
  function onTouch(e) {
    e.preventDefault();
    document.body.classList.add('touch');
    const prevCount = touches.size;
    touches.clear();
    // fingers on buttons (Dash, Use...) don't count toward the joystick or the pinch
    for (const t of e.touches) {
      if (t.target.closest && t.target.closest('button')) continue;
      touches.set(t.identifier, { x: t.clientX, y: t.clientY });
    }

    if (touches.size >= 2) {
      if (stick.id !== null) hideStick();
      const d = fingerGap();
      if (prevCount >= 2) pinchPixels += pinchDist - d;
      pinchDist = d;
      return;
    }
    if (touches.size === 0) { hideStick(); return; }

    const [id, pos] = [...touches.entries()][0];
    if (stick.id !== id) {
      // a new thumb. (After a pinch, the finger left behind doesn't become the joystick: lift and touch again.)
      if (e.type !== 'touchstart') { hideStick(); return; }
      stick.id = id; stick.ox = pos.x; stick.oy = pos.y;
      base.style.left = pos.x + 'px'; base.style.top = pos.y + 'px';
      base.hidden = false;
    }
    let dx = (pos.x - stick.ox) / STICK_RADIUS, dy = (pos.y - stick.oy) / STICK_RADIUS;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    stick.x = dx; stick.y = -dy;
    knob.style.transform = 'translate(calc(-50% + ' + dx * STICK_RADIUS + 'px), calc(-50% + ' + dy * STICK_RADIUS + 'px))';
  }
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) window.addEventListener(type, onTouch, { passive: false });
  // iPhone Safari's own pinch gesture
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) window.addEventListener(type, e => e.preventDefault());

  // on-screen buttons stand in for keys: <button data-key="KeyE">. Holding the button holds the key.
  document.querySelectorAll('button[data-key]').forEach(b => {
    const key = b.dataset.key;
    b.addEventListener('pointerdown', e => { e.preventDefault(); pressed.add(key); down.add(key); b.classList.add('held'); });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(type, () => { down.delete(key); b.classList.remove('held'); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  });

  const pad = () => (navigator.getGamepads ? Array.from(navigator.getGamepads()) : []).find(p => p && p.connected);
  const padButton = i => { const p = pad(); return !!(p && p.buttons[i] && p.buttons[i].pressed); };
  let padUseWasDown = false;

  // Dash: hold Shift, the on-screen Dash button, or X / right trigger on a controller.
  const dashHeld = () => down.has('ShiftLeft') || down.has('ShiftRight') || padButton(2) || padButton(7);
  // Use: E or Space, the on-screen Use button, or A on a controller.
  // Throw: hold Q (or Y on a controller, or the on-screen Throw button) to aim, let go to throw.
  const throwHeld = () => down.has('KeyQ') || padButton(3);
  const interactHeld = () => down.has('KeyE') || down.has('Space') || padButton(0);
  const interactPressed = () => pressed.has('KeyE') || pressed.has('Space') || (padButton(0) && !padUseWasDown);

  // Movement as x (right) and y (up the screen), length 0 to 1.
  function move() {
    let x = 0, y = 0;
    if (down.has('KeyA') || down.has('ArrowLeft')) x -= 1;
    if (down.has('KeyD') || down.has('ArrowRight')) x += 1;
    if (down.has('KeyW') || down.has('ArrowUp')) y += 1;
    if (down.has('KeyS') || down.has('ArrowDown')) y -= 1;

    const p = pad();
    if (p) {
      const dead = 0.2;
      if (Math.hypot(p.axes[0], p.axes[1]) > dead) { x += p.axes[0]; y -= p.axes[1]; }
      if (p.buttons[14] && p.buttons[14].pressed) x -= 1;
      if (p.buttons[15] && p.buttons[15].pressed) x += 1;
      if (p.buttons[12] && p.buttons[12].pressed) y += 1;
      if (p.buttons[13] && p.buttons[13].pressed) y -= 1;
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
    move, takeZoom, dashHeld, interactPressed, interactHeld, throwHeld,
    wasPressed: code => pressed.has(code),
    endFrame: () => { pressed.clear(); padUseWasDown = padButton(0); }
  };
})();
