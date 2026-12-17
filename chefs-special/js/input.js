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

  // Looking around: mouse (click the game to capture it, Esc lets go; or just drag), a thumb on the
  // right side of the screen, or the right stick. Two fingers on the right side pinch to zoom.
  let lookMouseX = 0, lookMouseY = 0, lookTouchX = 0, lookTouchY = 0;
  let pinchDist = 0, pinching = false, pinchPixels = 0, wheelNotches = 0;
  window.addEventListener('wheel', e => { e.preventDefault(); wheelNotches += Math.sign(e.deltaY); }, { passive: false });
  let skipMouse = 0;
  document.addEventListener('pointerlockchange', () => { skipMouse = 2; });
  window.addEventListener('mousemove', e => {
    if (skipMouse > 0) { skipMouse--; return; }                     // the first move after capturing the mouse can be a wild jump
    if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return;
    if (document.pointerLockElement || (e.buttons & 1 && e.target.tagName === 'CANVAS')) { lookMouseX += e.movementX; lookMouseY += e.movementY; }
  });
  window.addEventListener('click', e => {
    if (!paused && !noLook && e.target.tagName === 'CANVAS' && !document.body.classList.contains('touch') && e.target.requestPointerLock) { try { const r = e.target.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) {} }
  });

  // Touch events (not pointer events), with the browser's own pinch and scroll switched off:
  // some phone browsers take over a two-finger gesture and stop reporting it otherwise.
  // A finger that lands on the left side is the joystick; one on the right side turns the camera.
  const STICK_SIDE = 0.45;     // how much of the screen width, from the left, belongs to the joystick
  const fingers = new Map();   // finger id -> { role: 'stick' | 'look', x, y }
  let noLook = false;   // day mode: the camera can't be turned, so the mouse is never captured
  let paused = false;   // day mode: touches belong to the page (buttons, minigames), not the joystick
  function onTouch(e) {
    if (paused) { document.body.classList.add('touch'); return; }
    e.preventDefault();
    document.body.classList.add('touch');
    const lookers = () => [...fingers.values()].filter(f => f.role === 'look');
    for (const t of e.changedTouches) {
      const id = t.identifier;
      if (e.type === 'touchstart') {
        if (t.target.closest && t.target.closest('button')) continue;   // buttons look after themselves
        const role = stick.id === null && t.clientX < window.innerWidth * STICK_SIDE ? 'stick' : 'look';
        fingers.set(id, { role, x: t.clientX, y: t.clientY });
        if (role === 'stick') {
          stick.id = id; stick.ox = t.clientX; stick.oy = t.clientY;
          base.style.left = t.clientX + 'px'; base.style.top = t.clientY + 'px';
          base.hidden = false;
          knob.style.transform = 'translate(-50%, -50%)';
        }
      } else if (e.type === 'touchmove') {
        const f = fingers.get(id);
        if (!f) continue;
        if (f.role === 'stick') {
          let dx = (t.clientX - stick.ox) / STICK_RADIUS, dy = (t.clientY - stick.oy) / STICK_RADIUS;
          const len = Math.hypot(dx, dy);
          if (len > 1) { dx /= len; dy /= len; }
          stick.x = dx; stick.y = -dy;
          knob.style.transform = 'translate(calc(-50% + ' + dx * STICK_RADIUS + 'px), calc(-50% + ' + dy * STICK_RADIUS + 'px))';
        } else if (lookers().length === 1) { lookTouchX += t.clientX - f.x; lookTouchY += t.clientY - f.y; }
        f.x = t.clientX; f.y = t.clientY;
      } else {
        const f = fingers.get(id);
        if (f && f.role === 'stick') hideStick();
        fingers.delete(id);
      }
    }
    const two = lookers();
    if (two.length >= 2) {
      const d = Math.hypot(two[0].x - two[1].x, two[0].y - two[1].y);
      if (pinching) pinchPixels += pinchDist - d;
      pinchDist = d; pinching = true;
    } else pinching = false;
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
  // Call out: Q, Y on a controller, or the on-screen Call button.
  let padCallWasDown = false;
  const callPressed = () => pressed.has('KeyQ') || (padButton(3) && !padCallWasDown);
  const interactHeld = () => down.has('KeyE') || down.has('Space') || padButton(0);
  const interactPressed = () => pressed.has('KeyE') || pressed.has('Space') || (padButton(0) && !padUseWasDown);

  // Movement as x (right) and y (away from the camera), length 0 to 1.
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

  // How far to turn the camera since last asked, in radians (x: right, y: down), plus the right stick (-1 to 1).
  function takeLook(c) {
    const out = { x: lookMouseX * c.mouseSensitivity + lookTouchX * c.touchSensitivity, y: lookMouseY * c.mouseSensitivity + lookTouchY * c.touchSensitivity, padX: 0, padY: 0 };
    lookMouseX = lookMouseY = lookTouchX = lookTouchY = 0;
    const p = pad();
    if (p && p.axes.length >= 4) { if (Math.abs(p.axes[2]) > 0.2) out.padX = p.axes[2]; if (Math.abs(p.axes[3]) > 0.2) out.padY = p.axes[3]; }
    return out;
  }

  // How much to change the zoom by since last asked (positive = zoom out). Fingers apart or wheel up zooms in.
  function takeZoom(c) {
    const amount = pinchPixels / c.pinchPixelsForFullZoom + wheelNotches / c.wheelNotchesForFullZoom;
    pinchPixels = wheelNotches = 0;
    return amount;
  }

  return {
    move, takeZoom, takeLook, dashHeld, interactPressed, interactHeld, callPressed,
    wasPressed: code => pressed.has(code),
    set paused(v) { paused = v; if (v) { hideStick(); fingers.clear(); if (document.pointerLockElement) document.exitPointerLock(); } },
    set noLook(v) { noLook = v; if (v && document.pointerLockElement) document.exitPointerLock(); },
    endFrame: () => { pressed.clear(); padUseWasDown = padButton(0); padCallWasDown = padButton(3); }
  };
})();
