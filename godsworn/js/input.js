// ============================================================
// input.js — touch controls, boiled down to a few numbers
// ============================================================
// The game is played on a phone:
//   left half of the screen   a floating joystick (push gently to walk,
//                             fully to run); it appears under your thumb
//   anywhere else             drag to look around, pinch to zoom
//   a quick tap               moves text on
// Buttons (act, menu) are ordinary on-screen buttons and call pressAct /
// pressMenu themselves.
//
// The rest of the game only reads GW.input:
//   moveX, moveY   -1..1 (right, forward), length 0..1
//   takeLook()     how far the view was dragged since last asked (pixels)
//   takeZoom()     zoom factor since last asked (1 = none)
//   takeAct()      was "act" pressed since last asked
//   takeMenu()     was "menu" pressed since last asked
//   takeTap()      was the screen tapped since last asked
//
// (A keyboard and mouse also work, only so the game can be tested without
// a phone in hand: WASD, drag, wheel, E, Esc.)

GW.input = (function () {
  const api = { moveX: 0, moveY: 0, usedTouch: false };
  let lookX = 0, lookY = 0, zoom = 1, act = false, alt = false, menu = false, tap = false;
  const keys = new Set();
  const pointers = new Map();     // pointerId -> { role, x, y }
  let stick = null;               // { id, cx, cy, x, y }
  let pinchDist = 0;
  const STICK_R = 52;
  let canvas, stickEl, knobEl;

  api.takeLook = () => { const r = [lookX, lookY]; lookX = lookY = 0; return r; };
  api.takeZoom = () => { const z = zoom; zoom = 1; return z; };
  api.takeAct = () => { const a = act; act = false; return a; };
  api.takeAlt = () => { const a = alt; alt = false; return a; };
  api.takeMenu = () => { const m = menu; menu = false; return m; };
  api.takeTap = () => { const t = tap; tap = false; return t; };
  api.pressAct = () => { act = true; };
  api.pressAlt = () => { alt = true; };
  api.anyTouch = () => pointers.size > 0;
  api.pressMenu = () => { menu = true; };
  api.clear = () => {
    lookX = lookY = 0; zoom = 1; act = false; alt = false; menu = false; tap = false;
    keys.clear(); pointers.clear(); stick = null; showStick();
  };

  function showStick() {
    if (!stickEl) return;
    if (!stick) { stickEl.classList.remove("on"); return; }
    stickEl.classList.add("on");
    stickEl.style.left = stick.cx + "px"; stickEl.style.top = stick.cy + "px";
    knobEl.style.transform = "translate(" + (stick.x * STICK_R) + "px," + (stick.y * STICK_R) + "px)";
  }
  function lookPointers() { return [...pointers.values()].filter(p => p.role === "look"); }

  function down(e) {
    const touch = e.pointerType !== "mouse";
    if (touch) api.usedTouch = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers can't be captured */ }
    // the stick only while you can walk: anywhere else a touch is a tap to read on
    const walking = !GW.mode || GW.mode() === "play";
    const inStickZone = touch && walking && !stick && e.clientX < innerWidth * 0.5 && e.clientY > innerHeight * 0.22;
    if (inStickZone) {
      stick = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: 0, y: 0 };
      pointers.set(e.pointerId, { role: "stick", x: e.clientX, y: e.clientY });
      showStick();
    } else {
      pointers.set(e.pointerId, { role: "look", x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() });
      const lp = lookPointers();
      if (lp.length === 2) pinchDist = Math.hypot(lp[0].x - lp[1].x, lp[0].y - lp[1].y);
    }
  }
  function move(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (p.role === "stick" && stick) {
      let dx = (e.clientX - stick.cx) / STICK_R, dy = (e.clientY - stick.cy) / STICK_R;
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        // past the rim, the whole stick trails the thumb so it never gets lost
        stick.cx += (dx - dx / len) * STICK_R; stick.cy += (dy - dy / len) * STICK_R;
        dx /= len; dy /= len;
      }
      stick.x = dx; stick.y = dy;
      showStick();
    } else if (p.role === "look") {
      const lp = lookPointers();
      const px = p.x, py = p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (lp.length >= 2) {
        const d = Math.hypot(lp[0].x - lp[1].x, lp[0].y - lp[1].y);
        if (pinchDist > 0 && d > 0) zoom *= pinchDist / d;
        pinchDist = d;
      } else {
        lookX += e.clientX - px; lookY += e.clientY - py;
      }
    }
  }
  function up(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.delete(e.pointerId);
    if (p.role === "stick") { stick = null; showStick(); }
    else if (e.type === "pointerup" && performance.now() - p.t0 < 320 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 14) tap = true;
    pinchDist = 0;
  }

  api.init = function (canvasEl) {
    canvas = canvasEl;
    stickEl = document.getElementById("stick"); knobEl = document.getElementById("stick-knob");
    if (window.PointerEvent) {
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
    } else {
      // very old iPhones only have touch events: pass each finger through as if it were a pointer
      const each = (fn, type) => e => {
        e.preventDefault();
        for (const t of e.changedTouches) fn({ pointerId: t.identifier, pointerType: "touch", clientX: t.clientX, clientY: t.clientY, type });
      };
      canvas.addEventListener("touchstart", each(down, "pointerdown"), { passive: false });
      canvas.addEventListener("touchmove", each(move, "pointermove"), { passive: false });
      canvas.addEventListener("touchend", each(up, "pointerup"), { passive: false });
      canvas.addEventListener("touchcancel", each(up, "pointercancel"), { passive: false });
    }
    canvas.addEventListener("wheel", e => { zoom *= 1 + GW.clamp(e.deltaY, -200, 200) * 0.001; e.preventDefault(); }, { passive: false });
    addEventListener("contextmenu", e => e.preventDefault());
    // stop the browser's own gestures (page zoom, rubber-banding, double-tap zoom)
    for (const ev of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
    // nothing on the page scrolls or bounces, except the journal's pages
    document.addEventListener("touchmove", e => {
      if (e.cancelable && !(e.target.closest && e.target.closest(".scroll"))) e.preventDefault();
    }, { passive: false });
    addEventListener("keydown", e => {
      if (e.repeat || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;     // typing a name
      keys.add(e.code);
      if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") { act = true; e.preventDefault(); }
      if (e.code === "Escape" || e.code === "KeyP") menu = true;
    });
    addEventListener("keyup", e => keys.delete(e.code));
    // a finger lifted while the phone was away (app switch, a call, turning it) never says so: forget them all
    addEventListener("blur", api.clear);
    addEventListener("orientationchange", api.clear);
    document.addEventListener("visibilitychange", () => { if (document.hidden) api.clear(); });
  };

  // Work out this frame's movement from the stick or the keys
  api.update = function () {
    if (stick) {
      const len = Math.hypot(stick.x, stick.y);
      const dead = 0.14;
      if (len < dead) { api.moveX = api.moveY = 0; return; }
      const k = (len - dead) / (1 - dead) / len;
      api.moveX = stick.x * k; api.moveY = -stick.y * k;
      return;
    }
    let x = 0, y = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) y += 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) y -= 1;
    const len = Math.hypot(x, y);
    if (len > 0) {
      const mag = (keys.has("ShiftLeft") || keys.has("ShiftRight")) ? 0.5 : 1;
      x = x / len * mag; y = y / len * mag;
    }
    api.moveX = x; api.moveY = y;
  };
  return api;
})();
