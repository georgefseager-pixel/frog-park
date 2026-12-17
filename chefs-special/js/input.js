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
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  }

  return {
    move,
    wasPressed: code => pressed.has(code),
    endFrame: () => pressed.clear()
  };
})();
