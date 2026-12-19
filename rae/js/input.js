// Touch + keyboard + mouse input.
// Left side of the screen: floating movement stick.
// Right side (or mouse): swipe to look around. Press and hold still to charge, then drag to aim and let go to fling.
// A quick tap is a little hop. Space charges straight away.

const STICK_RADIUS = 55;
const HOLD_TIME = 0.28, LOOK_SLOP = 6;      // a finger that stays within LOOK_SLOP pixels for HOLD_TIME seconds is a charge; one that moves first is a look

export function createInput(canvas) {
  const stickEl = document.getElementById('stick');
  const knobEl = document.getElementById('knob');
  const powerEl = document.getElementById('power');

  const state = {
    move: { x: 0, y: 0 },      // y = forward
    holding: false,            // charge button held
    released: false,           // edge: set for one frame when let go
    heldTime: 0,
    dragX: 0, dragY: 0,        // aim drag since last frame (pixels)
    dragged: false,            // moved noticeably during this hold
    isTouch: false,
  };

  let stickId = null, stickOrigin = null;
  let aimId = null, aimLast = null, aimTravel = 0;
  let aimMode = null, aimAge = 0, aimStart = null, tapQueue = 0, aimTouch = false;      // aimMode: 'pending' | 'look' | 'charge'
  const keys = new Set();
  let keyHold = false;

  function beginHold() { state.holding = true; state.heldTime = 0; state.dragged = false; aimTravel = 0; }
  function endHold() { if (state.holding) { state.holding = false; state.released = true; } powerEl.style.display = 'none'; }

  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    const touch = e.pointerType !== 'mouse';
    if (touch) state.isTouch = true;
    if (touch && e.clientX < innerWidth * 0.45 && stickId === null) {
      stickId = e.pointerId; stickOrigin = { x: e.clientX, y: e.clientY };
      stickEl.style.display = 'block';
      stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px';
      knobEl.style.transform = '';
    } else if (aimId === null) {
      aimId = e.pointerId; aimLast = { x: e.clientX, y: e.clientY }; aimStart = { x: e.clientX, y: e.clientY };
      aimMode = state.holding ? 'charge' : 'pending'; aimAge = 0; aimTravel = 0; aimTouch = touch;
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === stickId) {
      let dx = e.clientX - stickOrigin.x, dy = e.clientY - stickOrigin.y;
      const len = Math.hypot(dx, dy);
      if (len > STICK_RADIUS) { dx *= STICK_RADIUS / len; dy *= STICK_RADIUS / len; }
      knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
      state.move.x = dx / STICK_RADIUS; state.move.y = -dy / STICK_RADIUS;
    } else if (e.pointerId === aimId) {
      const dx = e.clientX - aimLast.x, dy = e.clientY - aimLast.y;
      state.dragX += dx; state.dragY += dy;
      aimTravel += Math.abs(dx) + Math.abs(dy);
      if (aimMode === 'pending' && aimTravel > LOOK_SLOP) aimMode = 'look';
      if (aimTravel > 12) state.dragged = true;
      aimLast = { x: e.clientX, y: e.clientY };
    }
  });

  function up(e) {
    if (e.pointerId === stickId) {
      stickId = null; state.move.x = 0; state.move.y = 0; stickEl.style.display = 'none';
    } else if (e.pointerId === aimId) {
      aimId = null;
      if (aimMode === 'pending') tapQueue = 1;          // a quick tap: a little hop (or the bell)
      else if (aimMode === 'charge' && !keyHold) endHold();
      aimMode = null;
    }
  }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  // iOS: stop the page from scrolling, zooming or selecting.
  document.addEventListener('touchstart', e => { if (e.target === canvas) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());

  addEventListener('keydown', e => {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); keyHold = true; if (!state.holding) beginHold(); }
  });
  addEventListener('keyup', e => {
    keys.delete(e.code);
    if (e.code === 'Space') { keyHold = false; if (aimMode !== 'charge') endHold(); }
  });
  addEventListener('blur', () => { keys.clear(); keyHold = false; });

  state.update = dt => {
    if (stickId === null) {
      let x = 0, y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y -= 1;
      const l = Math.hypot(x, y) || 1;
      state.move.x = x / l; state.move.y = y / l;
    }
    if (tapQueue === 1) { if (!state.holding) beginHold(); tapQueue = 2; }
    else if (tapQueue === 2) { if (!keyHold) endHold(); tapQueue = 0; }
    if (aimMode === 'pending') {
      aimAge += dt;
      if (aimAge >= HOLD_TIME) {                        // held still: start charging, as if from the moment the finger landed
        aimMode = 'charge'; if (!state.holding) { beginHold(); state.heldTime = aimAge; }
        if (aimTouch) { powerEl.style.display = 'block'; powerEl.style.left = aimStart.x + 'px'; powerEl.style.top = aimStart.y + 'px'; }
      }
    }
    if (state.holding) state.heldTime += dt;
  };
  // Call at the end of each frame.
  state.endFrame = () => { state.released = false; state.dragX = 0; state.dragY = 0; };
  state.setPower = p => powerEl.style.setProperty('--p', p.toFixed(3));
  return state;
}
