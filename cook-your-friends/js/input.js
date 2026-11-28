// ============================================================
// input.js — touch, keyboard and controller in one place
// ============================================================
//
//   Action   Phone (touch)               Keyboard            Controller
//   Move     Drag anywhere on the left   W A S D / arrows    Left stick / D-pad
//            half (a stick appears
//            under your thumb)
//   Grab     GRAB button                 Space or J          A
//            (pick up / put down / take from a crate / bin it)
//   Use      USE button (hold to chop)   E or K (hold)       X (hold)
//   Dash     DASH button                 Shift or L          B or RB
//   Pause    ❚❚ button                   Esc or P            Menu (☰)
//
// Movement is in screen space: push up and you walk "up" the screen.
// Whatever you touched last decides which hints are shown (the page gets
// the class "touch", "keys" or "pad").

const Input = {
  mode: "keys",
  keys: {},
  queued: { grab: false, use: false, dash: false, pause: false },
  heldButtons: { grab: false, use: false, dash: false },

  // virtual stick
  stickId: null,
  stickOrigin: { x: 0, y: 0 },
  stickVec: { x: 0, y: 0 },
  stickRadius: 60,

  pad: null,
  padPrev: [],
  deadzone: 0.2,

  init() {
    this.stickEl = document.getElementById("stick");
    this.knobEl = document.getElementById("stick-knob");
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    this.mode = null;
    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.setMode(coarse || small || "ontouchstart" in window || navigator.maxTouchPoints > 0 ? "touch" : "keys");

    // ---- the on-screen buttons ----
    document.querySelectorAll("[data-action]").forEach((btn) => {
      const action = btn.dataset.action;
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
        this.setMode(e.pointerType === "mouse" ? this.mode : "touch");
        this.queued[action] = true;
        this.heldButtons[action] = true;
        btn.classList.add("down");
        if (navigator.vibrate && e.pointerType === "touch") navigator.vibrate(8);
      });
      const up = () => { this.heldButtons[action] = false; btn.classList.remove("down"); };
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointercancel", up);
      btn.addEventListener("lostpointercapture", up);
    });

    // ---- the floating stick: touch anywhere on the left side ----
    const zone = document.getElementById("stick-zone");
    zone.addEventListener("pointerdown", (e) => {
      if (this.stickId !== null) return;
      e.preventDefault();
      this.setMode("touch");
      this.stickId = e.pointerId;
      zone.setPointerCapture && zone.setPointerCapture(e.pointerId);
      this.stickRadius = Math.max(44, Math.min(70, Math.min(window.innerWidth, window.innerHeight) * 0.12));
      this.stickOrigin = { x: e.clientX, y: e.clientY };
      this.stickVec = { x: 0, y: 0 };
      this.stickEl.style.width = this.stickEl.style.height = this.stickRadius * 2 + "px";
      this.stickEl.style.left = e.clientX + "px";
      this.stickEl.style.top = e.clientY + "px";
      this.stickEl.classList.add("active");
      this.knobEl.style.transform = "translate(-50%, -50%)";
    });
    zone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== this.stickId) return;
      let dx = e.clientX - this.stickOrigin.x, dy = e.clientY - this.stickOrigin.y;
      const r = this.stickRadius, len = Math.hypot(dx, dy);
      // drag past the edge and the stick follows your thumb
      if (len > r * 1.6) {
        const k = (len - r * 1.6) / len;
        this.stickOrigin.x += dx * k; this.stickOrigin.y += dy * k;
        dx -= dx * k; dy -= dy * k;
        this.stickEl.style.left = this.stickOrigin.x + "px";
        this.stickEl.style.top = this.stickOrigin.y + "px";
      }
      const l2 = Math.hypot(dx, dy), cl = Math.min(l2, r);
      const nx = l2 ? dx / l2 : 0, ny = l2 ? dy / l2 : 0;
      this.knobEl.style.transform = `translate(calc(-50% + ${nx * cl}px), calc(-50% + ${ny * cl}px))`;
      // small deadzone, then full speed well before the edge
      const amt = Math.max(0, Math.min(1, (l2 - r * 0.12) / (r * 0.7)));
      this.stickVec = { x: nx * amt, y: -ny * amt };
    });
    const release = (e) => {
      if (e.pointerId !== this.stickId) return;
      this.stickId = null;
      this.stickVec = { x: 0, y: 0 };
      this.stickEl.classList.remove("active");
    };
    zone.addEventListener("pointerup", release);
    zone.addEventListener("pointercancel", release);

    // ---- keyboard ----
    const actions = { Space: "grab", KeyJ: "grab", KeyE: "use", KeyK: "use", ShiftLeft: "dash", ShiftRight: "dash", KeyL: "dash", Escape: "pause", KeyP: "pause" };
    window.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
      this.setMode("keys");
      if (!e.repeat && actions[e.code]) this.queued[actions[e.code]] = true;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    });
    window.addEventListener("keyup", (e) => { this.keys[e.code] = false; });
    window.addEventListener("blur", () => {
      this.keys = {};
      for (const k in this.heldButtons) this.heldButtons[k] = false;
      this.stickId = null;
      this.stickVec = { x: 0, y: 0 };
      if (this.stickEl) this.stickEl.classList.remove("active");
    });

    window.addEventListener("gamepadconnected", () => this.setMode("pad"));
    // no long-press menus / text selection on phones
    window.addEventListener("contextmenu", (e) => e.preventDefault());
  },

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    document.body.classList.remove("touch", "keys", "pad");
    document.body.classList.add(mode);
  },

  // once at the start of every frame
  poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    this.pad = null;
    for (const p of pads) if (p && p.connected) { this.pad = p; break; }
    if (!this.pad) return;
    const b = this.pad.buttons, prev = this.padPrev;
    const pressed = (i) => b[i] && b[i].pressed && !prev[i];
    if (pressed(0)) this.queued.grab = true;
    if (pressed(2)) this.queued.use = true;
    if (pressed(1) || pressed(5)) this.queued.dash = true;
    if (pressed(9)) this.queued.pause = true;
    if (b.some((x) => x.pressed) || this.pad.axes.some((a) => Math.abs(a) > 0.4)) this.setMode("pad");
    this.padPrev = b.map((x) => x.pressed);
  },

  // Screen-space movement: x = right, y = up the screen. Length up to 1.
  getMove() {
    let x = this.stickVec.x, y = this.stickVec.y;
    const k = this.keys;
    if (k.KeyW || k.ArrowUp) y += 1;
    if (k.KeyS || k.ArrowDown) y -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyA || k.ArrowLeft) x -= 1;
    if (this.pad) {
      const ax = this.pad.axes[0] || 0, ay = this.pad.axes[1] || 0;
      const len = Math.hypot(ax, ay);
      if (len > this.deadzone) {
        const s = Math.min(1, (len - this.deadzone) / (1 - this.deadzone)) / len;
        x += ax * s; y -= ay * s;
      }
      const b = this.pad.buttons;
      if (b[12] && b[12].pressed) y += 1;
      if (b[13] && b[13].pressed) y -= 1;
      if (b[15] && b[15].pressed) x += 1;
      if (b[14] && b[14].pressed) x -= 1;
    }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  },

  // A fresh press since last asked (consumes it)
  pressed(action) {
    const v = this.queued[action];
    this.queued[action] = false;
    return v;
  },

  held(action) {
    if (this.heldButtons[action]) return true;
    const k = this.keys;
    if (action === "use" && (k.KeyE || k.KeyK)) return true;
    if (action === "grab" && (k.Space || k.KeyJ)) return true;
    if (this.pad) {
      const b = this.pad.buttons;
      if (action === "use" && b[2] && b[2].pressed) return true;
      if (action === "grab" && b[0] && b[0].pressed) return true;
    }
    return false;
  },

  clear() {
    for (const k in this.queued) this.queued[k] = false;
  },
};
