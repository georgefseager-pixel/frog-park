// ============================================================
// input.js — keyboard, mouse and controller, all in one place
// ============================================================
// Every control goes through here, so each action works on both:
//
//   Action   Keyboard & mouse        Controller (Xbox layout)
//   Move     W A S D / arrow keys    Left stick (or D-pad)
//   Look     Mouse                   Right stick
//   Run      Hold Shift              Hold LT or LB, or click the left stick
//   Use      E or left click         A or X   (pick up litter, empty bag in a bin,
//                                             hold to scrub a dirty statue clean)
//   Pause    Esc                     Menu (☰)
//   Start    Click                   A
//
// Whatever you touched last decides which button prompts are shown: the page
// gets the class "pad" while you're on a controller.

const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };

const Input = {
  mode: "keyboard",        // "keyboard" or "gamepad"
  keys: {},                // keyboard keys held down, by e.code
  mouseDX: 0, mouseDY: 0,  // mouse movement since last frame
  mouseSensitivity: 0.0022,
  padLookSpeed: 2.6,       // radians per second at full stick
  deadzone: 0.15,

  pad: null,               // the current controller (or null)
  padPrev: [],             // buttons held last frame
  padNow: [],              // buttons held this frame
  padSprintLatched: false, // left-stick click sprint: stays on until you stop moving

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    document.body.classList.toggle("pad", mode === "gamepad");
  },

  // Called once at the start of every frame
  poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    // Remember last frame's buttons as plain values (some browsers hand back
    // the same live gamepad object every frame, so we can't keep a reference)
    this.padPrev = this.padNow || [];
    this.padNow = [];
    this.pad = null;
    for (const gp of pads) if (gp && gp.connected) { this.pad = gp; break; }
    if (this.pad) {
      this.padNow = this.pad.buttons.map((b) => b.pressed);
      const gp = this.pad;
      const anyStick = gp.axes.some((a) => Math.abs(a) > 0.3);
      if (anyStick || gp.buttons.some((b) => b.pressed)) this.setMode("gamepad");
    }
  },

  stick(v) {
    const a = Math.abs(v);
    if (a < this.deadzone) return 0;
    return Math.sign(v) * (a - this.deadzone) / (1 - this.deadzone);
  },

  padDown(i) { return !!(this.pad && this.pad.buttons[i] && this.pad.buttons[i].pressed); },
  padPressed(i) { return this.padDown(i) && !this.padPrev[i]; },

  // Movement wish: x = strafe right, y = forward. Length up to 1.
  getMove() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.KeyW || k.ArrowUp) y += 1;
    if (k.KeyS || k.ArrowDown) y -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyA || k.ArrowLeft) x -= 1;

    if (this.pad) {
      x += this.stick(this.pad.axes[0] || 0);
      y -= this.stick(this.pad.axes[1] || 0);
      if (this.padDown(BTN.UP)) y += 1;
      if (this.padDown(BTN.DOWN)) y -= 1;
      if (this.padDown(BTN.RIGHT)) x += 1;
      if (this.padDown(BTN.LEFT)) x -= 1;
    }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  },

  isRunning(moving) {
    if (this.keys.ShiftLeft || this.keys.ShiftRight) return true;
    if (!this.pad) return false;
    // Left-stick click starts a sprint that lasts until you let go of the stick
    if (this.padPressed(BTN.L3)) this.padSprintLatched = true;
    if (!moving) this.padSprintLatched = false;
    const lt = this.pad.buttons[BTN.LT];
    const triggerHeld = lt && (lt.pressed || lt.value > 0.3);
    return triggerHeld || this.padDown(BTN.LB) || this.padSprintLatched;
  },

  // How far to turn this frame, in radians: { yaw, pitch }
  consumeLook(dt) {
    let yaw = -this.mouseDX * this.mouseSensitivity;
    let pitch = -this.mouseDY * this.mouseSensitivity;
    this.mouseDX = this.mouseDY = 0;
    if (this.pad) {
      // Squared response: fine aiming near the centre, quick turns at full tilt
      const rx = this.stick(this.pad.axes[2] || 0), ry = this.stick(this.pad.axes[3] || 0);
      yaw -= Math.sign(rx) * rx * rx * this.padLookSpeed * dt;
      pitch -= Math.sign(ry) * ry * ry * this.padLookSpeed * 0.75 * dt;
    }
    if (this.invertY) pitch = -pitch; // (Settings: invert look up / down)
    return { yaw, pitch };
  },

  // Pick up litter / empty your bag into a bin: E, left click, or A / X on a controller
  interactQueued: false,
  interactPressed() {
    const k = this.interactQueued || this.padPressed(BTN.A) || this.padPressed(BTN.X);
    this.interactQueued = false;
    return k;
  },

  // Use held down (for things you hold, like scrubbing a statue clean)
  mouseHeld: false,
  interactHeld() {
    return !!this.keys.KeyE || this.mouseHeld || this.padDown(BTN.A) || this.padDown(BTN.X);
  },

  // Hold to skip a scene: Tab, or Y on a controller
  skipHeld() { return !!this.keys.Tab || this.padDown(BTN.Y); },

  // Fresh presses for menus
  pausePressed() { return this.padPressed(BTN.MENU); },
  backPressed() { return this.padPressed(BTN.B); },
  settingsPressed() { return this.padPressed(BTN.Y); },
  confirmPressed() { return this.padPressed(BTN.A); },
};

window.addEventListener("keydown", (e) => {
  Input.keys[e.code] = true;
  Input.setMode("keyboard");
  if (e.code === "KeyE" && !e.repeat) Input.interactQueued = true;
  if (e.code.startsWith("Arrow") || e.code === "Space" || e.code === "Tab") e.preventDefault();
});
window.addEventListener("keyup", (e) => { Input.keys[e.code] = false; });
window.addEventListener("blur", () => { Input.keys = {}; });
window.addEventListener("mousedown", (e) => {
  Input.setMode("keyboard");
  if (e.button === 0 && document.pointerLockElement) { Input.interactQueued = true; Input.mouseHeld = true; }
});
window.addEventListener("mouseup", (e) => { if (e.button === 0) Input.mouseHeld = false; });
window.addEventListener("blur", () => { Input.mouseHeld = false; });
window.addEventListener("mousemove", (e) => {
  if (document.pointerLockElement) {
    Input.mouseDX += e.movementX;
    Input.mouseDY += e.movementY;
  }
  if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) Input.setMode("keyboard");
});
window.addEventListener("gamepadconnected", () => Input.setMode("gamepad"));
