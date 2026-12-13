// Turns fingers (or a mouse) into picking up, tossing, panning and zooming,
// and into dragging a building plan about while one is being placed.
import { HEAD, HANDL, HANDR, FOOTL, FOOTR, UNIT } from './ragdoll.js';
import { RABBITS } from './rabbits.js';

const TOSS_SPEED = 330; // screen pixels a second; slower than this is a gentle drop
const TAP_TIME = 0.22;
const TAP_MOVE = 9;
const LIFT = 118; // how high above the grass a carried frog is held
const GRIPS = [HEAD, HANDL, HANDR, FOOTL, FOOTR];

export class Input {
  constructor(canvas, sim, cam, hooks = {}) {
    this.canvas = canvas;
    this.sim = sim;
    this.cam = cam;
    this.hooks = hooks;
    this.pointers = new Map();
    this.mode = 'none'; // none | frog | rabbit | ghost | pan | pinch | wait
    this.holder = null; // the pointer carrying a frog
    this.samples = [];
    this.pinch = null;
    this.offsetX = 0;
    this.offsetY = 0;
    this.liftZ = LIFT;

    canvas.addEventListener('pointerdown', (e) => this.down(e));
    canvas.addEventListener('pointermove', (e) => this.move(e));
    canvas.addEventListener('pointerup', (e) => this.up(e));
    canvas.addEventListener('pointercancel', (e) => this.up(e, true));
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const p = this.pos(e);
      cam.zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0015));
    }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    // Stop the browser's own pinch-zoom and rubber-band scrolling.
    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
      document.addEventListener(type, (e) => e.preventDefault());
    }
    // If the page does end up zoomed in somehow, it snaps back once the fingers lift.
    const unzoom = () => {
      const vv = window.visualViewport;
      if (!vv || vv.scale <= 1.01) return;
      const meta = document.getElementById('viewport');
      if (!meta) return;
      const was = meta.getAttribute('content');
      meta.setAttribute('content', was.replace('maximum-scale=1', 'maximum-scale=1.01'));
      requestAnimationFrame(() => meta.setAttribute('content', was));
      window.scrollTo(0, 0);
    };
    document.addEventListener('touchend', (e) => { if (!e.touches.length) setTimeout(unzoom, 50); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(unzoom, 300));
    // Cards that are taller than the screen still scroll with a finger.
    document.addEventListener('touchmove', (e) => {
      const sheet = e.target.closest && e.target.closest('#sheet');
      if (sheet && sheet.scrollHeight > sheet.clientHeight && e.touches.length === 1) return;
      e.preventDefault();
    }, { passive: false });
  }

  pos(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // Which frog, if any, is under this screen point?
  frogAt(sx, sy) {
    const cam = this.cam;
    let best = null, bestD = Infinity;
    for (const f of this.sim.frogs) {
      if (f.state === 'inside' || f.state === 'gone') continue;
      const p = f.rag.pos;
      const reach = Math.max(30, 24 * f.size * UNIT * cam.zoom);
      const head = cam.toScreen(p[0], p[1], p[2]);
      const body = cam.toScreen((p[3] + p[6] + p[9] + p[12]) / 4, (p[4] + p[7] + p[10] + p[13]) / 4, (p[5] + p[8] + p[11] + p[14]) / 4);
      const d = Math.min(Math.hypot(head.x - sx, head.y - sy), Math.hypot(body.x - sx, body.y - sy));
      if (d < reach && d < bestD) { best = f; bestD = d; }
    }
    return best;
  }

  // Which rabbit, if any, is under this screen point? Returns it with how near the finger is.
  rabbitAt(sx, sy) {
    const cam = this.cam;
    let best = null, bestD = Infinity;
    for (const r of this.sim.rabbits) {
      if (r.state === 'gone' || r.state === 'wait' || r.state === 'watch' || r.state === 'air') continue;
      const size = RABBITS[r.kind].size;
      const body = cam.toScreen(r.x, r.y, r.z + 14 * size);
      const reach = Math.max(34, 20 * size * cam.zoom);
      const d = Math.hypot(body.x - sx, body.y - sy);
      if (d < reach && d < bestD) { best = r; bestD = d / reach; }
    }
    return best ? { r: best, d: bestD } : null;
  }

  // Which part of the frog is nearest the finger: its head, a hand or a foot.
  gripAt(f, sx, sy) {
    if (f.state === 'swim') return HEAD;
    const p = f.rag.pos;
    let best = HEAD, bestD = Infinity;
    for (const i of GRIPS) {
      const s = this.cam.toScreen(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      // The head is the easy thing to grab; a limb needs a more deliberate touch.
      const d = Math.hypot(s.x - sx, s.y - sy) * (i === HEAD ? 0.55 : 1);
      if (d < bestD) { best = i; bestD = d; }
    }
    return best;
  }

  // Where the carried frog's gripped point should be for this finger position.
  holdPoint(p) {
    return this.cam.toWorld(p.x + this.offsetX, p.y + this.offsetY, this.liftZ);
  }

  down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.hooks.onFirstTouch?.();
    const p = this.pos(e);
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* not every pointer can be captured */ }
    const rec = { id: e.pointerId, x: p.x, y: p.y, sx: p.x, sy: p.y, t0: e.timeStamp, moved: 0, type: e.pointerType };
    this.pointers.set(e.pointerId, rec);

    if (this.mode === 'frog' || this.mode === 'rabbit' || this.mode === 'body') return; // one finger, one frog
    if (this.pointers.size === 2) {
      this.startPinch();
      return;
    }
    if (this.pointers.size > 2) return;

    // While a building is being placed, a finger on the plan drags it; anywhere else moves the view.
    const ghost = this.hooks.ghost?.();
    if (ghost) {
      const g = this.cam.toScreen(ghost.x, ghost.y, 0);
      if (Math.hypot(g.x - p.x, g.y - p.y) < 96) {
        this.mode = 'ghost';
        this.holder = rec;
        this.offsetX = g.x - p.x;
        this.offsetY = g.y - p.y;
        this.cam.vx = this.cam.vy = 0;
        return;
      }
    }
    let frog = ghost ? null : this.frogAt(p.x, p.y);
    // A rabbit under the finger: swipe across it to flick it away, tap it to stun it.
    // (A frog right under the finger still comes first, so it can be plucked to safety.)
    const bunny = ghost || (this.hooks.canGrab && !this.hooks.canGrab()) ? null : this.rabbitAt(p.x, p.y);
    if (bunny && (!frog || bunny.d < 0.45)) {
      frog = null;
      // A dead rabbit is picked up and carried, like a frog.
      if (bunny.r.state === 'dead') {
        const r = bunny.r;
        this.liftZ = (34 * RABBITS[r.kind].size + 24);
        const above = this.cam.toScreen(r.x, r.y, this.liftZ);
        this.offsetX = above.x - p.x;
        this.offsetY = above.y - p.y;
        if (this.sim.holdRabbit(r.id)) {
          const w = this.holdPoint(p);
          this.sim.carryRabbit(r.id, w.x, w.y, this.liftZ);
          this.mode = 'body';
          this.holder = rec;
          rec.rabbit = r;
          this.samples = [{ t: e.timeStamp, x: w.x, y: w.y, sx: p.x, sy: p.y }];
          this.cam.vx = this.cam.vy = 0;
          return;
        }
      }
      this.mode = 'rabbit';
      this.holder = rec;
      rec.rabbit = bunny.r;
      const w = this.cam.toWorld(p.x, p.y, 0);
      this.samples = [{ t: e.timeStamp, x: w.x, y: w.y, sx: p.x, sy: p.y }];
      this.cam.vx = this.cam.vy = 0;
      return;
    }
    // When frogs cannot be moved (the game is paused), a tap on one still opens its card.
    if (frog && this.hooks.canGrab && !this.hooks.canGrab()) rec.frog = frog;
    else if (frog) {
      const grip = this.gripAt(frog, p.x, p.y);
      this.liftZ = LIFT * frog.size;
      // The frog is lifted straight up from where it stands, which also brings it
      // out from under the fingertip. It keeps that place relative to the finger.
      const above = this.cam.toScreen(frog.x, frog.y, this.liftZ);
      this.offsetX = above.x - p.x;
      this.offsetY = above.y - p.y;
      const w = this.holdPoint(p);
      if (this.sim.grab(frog.id, w.x, w.y, this.liftZ, grip)) {
        this.mode = 'frog';
        this.holder = rec;
        this.samples = [{ t: e.timeStamp, x: w.x, y: w.y, sx: p.x, sy: p.y }];
        this.cam.vx = this.cam.vy = 0;
        this.hooks.onGrab?.(frog);
        return;
      }
    }
    this.mode = 'pan';
    this.cam.vx = this.cam.vy = 0;
    this.panSamples = [{ t: e.timeStamp, x: this.cam.x, y: this.cam.y }];
  }

  startPinch() {
    const [a, b] = [...this.pointers.values()];
    this.mode = 'pinch';
    this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    this.cam.vx = this.cam.vy = 0;
  }

  // Slides the view so the ground under the finger moves with it.
  drag(fromX, fromY, toX, toY) {
    const cam = this.cam;
    const a = cam.toWorld(fromX, fromY), b = cam.toWorld(toX, toY);
    cam.x -= b.x - a.x;
    cam.y -= b.y - a.y;
  }

  move(e) {
    const rec = this.pointers.get(e.pointerId);
    if (!rec) return;
    const p = this.pos(e);
    const px = rec.x, py = rec.y;
    rec.x = p.x; rec.y = p.y;
    rec.moved = Math.max(rec.moved, Math.hypot(p.x - rec.sx, p.y - rec.sy));
    const cam = this.cam;

    if (this.mode === 'frog') {
      if (rec !== this.holder) return;
      const w = this.holdPoint(p);
      this.sim.moveHeld(w.x, w.y, this.liftZ);
      this.addSample(w, p, e.timeStamp);
    } else if (this.mode === 'rabbit') {
      if (rec !== this.holder) return;
      this.addSample(cam.toWorld(p.x, p.y, 0), p, e.timeStamp);
    } else if (this.mode === 'body') {
      if (rec !== this.holder) return;
      const w = this.holdPoint(p);
      this.sim.carryRabbit(rec.rabbit.id, w.x, w.y, this.liftZ);
      this.addSample(w, p, e.timeStamp);
    } else if (this.mode === 'ghost') {
      if (rec !== this.holder) return;
      this.hooks.onGhost?.(cam.toWorld(p.x + this.offsetX, p.y + this.offsetY, 0));
    } else if (this.mode === 'pan') {
      this.drag(px, py, p.x, p.y);
      cam.clamp();
      const now = e.timeStamp;
      this.panSamples.push({ t: now, x: cam.x, y: cam.y });
      while (this.panSamples.length > 2 && now - this.panSamples[0].t > 110) this.panSamples.shift();
    } else if (this.mode === 'pinch' && this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      this.drag(this.pinch.mx, this.pinch.my, mx, my);
      if (this.pinch.d > 10) cam.zoomAt(mx, my, d / this.pinch.d);
      else cam.clamp();
      this.pinch = { d, mx, my };
    }
  }

  // Times come from the touch events themselves, so a stutter in drawing does not spoil a flick.
  addSample(w, p, now) {
    this.samples.push({ t: now, x: w.x, y: w.y, sx: p.x, sy: p.y });
    while (this.samples.length > 2 && now - this.samples[0].t > 110) this.samples.shift();
  }

  up(e, cancelled = false) {
    const rec = this.pointers.get(e.pointerId);
    if (!rec) return;
    this.pointers.delete(e.pointerId);
    const now = e.timeStamp;

    if (this.mode === 'frog') {
      if (rec !== this.holder) return;
      const frog = this.sim.held;
      const held = (now - rec.t0) / 1000;
      const s = this.samples;
      let vx = 0, vy = 0, screenSpeed = 0;
      const lastS = s[s.length - 1];
      // A finger that stopped before letting go is a drop, however fast it moved earlier.
      if (s.length >= 2 && now - lastS.t < 90) {
        const first = s[0];
        const span = Math.max(0.016, (lastS.t - first.t) / 1000);
        vx = (lastS.x - first.x) / span;
        vy = (lastS.y - first.y) / span;
        screenSpeed = Math.hypot(lastS.sx - first.sx, lastS.sy - first.sy) / span;
      }
      const toss = !cancelled && screenSpeed > TOSS_SPEED;
      const tap = !!frog && !cancelled && !toss && held < TAP_TIME && rec.moved < TAP_MOVE;
      this.sim.release(vx, vy, toss, tap);
      if (tap) { this.sim.poke(frog.id); this.hooks.onTapFrog?.(frog); }
      this.hooks.onRelease?.(frog, toss, tap);
      this.holder = null;
      this.mode = this.pointers.size ? 'wait' : 'none';
      return;
    }

    if (this.mode === 'body') {
      if (rec !== this.holder) return;
      const s = this.samples;
      const last = s[s.length - 1];
      let vx = 0, vy = 0, speed = 0;
      if (s.length >= 2 && now - last.t < 90) {
        const span = Math.max(0.016, (last.t - s[0].t) / 1000);
        vx = (last.x - s[0].x) / span;
        vy = (last.y - s[0].y) / span;
        speed = Math.hypot(last.sx - s[0].sx, last.sy - s[0].sy) / span;
      }
      this.sim.letGoRabbit(rec.rabbit.id, vx, vy, !cancelled && speed > TOSS_SPEED);
      this.holder = null;
      this.mode = this.pointers.size ? 'wait' : 'none';
      return;
    }

    if (this.mode === 'rabbit') {
      if (rec !== this.holder) return;
      const s = this.samples;
      const last = s[s.length - 1];
      let vx = 0, vy = 0, speed = 0;
      if (s.length >= 2 && now - last.t < 120) {
        const span = Math.max(0.016, (last.t - s[0].t) / 1000);
        vx = (last.x - s[0].x) / span;
        vy = (last.y - s[0].y) / span;
        speed = Math.hypot(last.sx - s[0].sx, last.sy - s[0].sy) / span;
      }
      if (!cancelled && speed > TOSS_SPEED * 0.8) this.sim.flickRabbit(rec.rabbit.id, vx, vy);
      else if (!cancelled && (now - rec.t0) / 1000 < 0.35 && rec.moved < TAP_MOVE * 2) {
        this.sim.pokeRabbit(rec.rabbit.id);
        this.hooks.onTapRabbit?.(rec.rabbit);
      }
      this.holder = null;
      this.mode = this.pointers.size ? 'wait' : 'none';
      return;
    }

    if (this.mode === 'ghost') {
      if (rec !== this.holder) return;
      this.holder = null;
      this.mode = this.pointers.size ? 'wait' : 'none';
      return;
    }

    if (this.mode === 'pan') {
      // A quick touch that did not move is a tap: on a frog, a building, or the bare ground.
      if (!cancelled && (now - rec.t0) / 1000 < 0.3 && rec.moved < TAP_MOVE) {
        const p = this.pos(e);
        if (rec.frog) this.hooks.onTapFrog?.(rec.frog);
        else this.hooks.onTapGround?.(this.cam.toWorld(p.x, p.y, 0), p);
      }
      const s = this.panSamples;
      const lastS = s[s.length - 1];
      if (!cancelled && s.length >= 2 && now - lastS.t < 80) {
        const span = Math.max(0.016, (lastS.t - s[0].t) / 1000);
        this.cam.vx = (lastS.x - s[0].x) / span;
        this.cam.vy = (lastS.y - s[0].y) / span;
      }
    }
    // After a pinch, wait for every finger to lift before starting anything new.
    this.mode = this.pointers.size ? 'wait' : 'none';
  }

  // Called every frame: carrying a frog or a building plan to the edge of the screen scrolls the view.
  update(dt) {
    if ((this.mode !== 'frog' && this.mode !== 'ghost') || !this.holder) return;
    const cam = this.cam, p = this.holder;
    const edge = 58, max = 520;
    let mx = 0, my = 0;
    if (p.x < edge) mx = -(edge - p.x) / edge;
    else if (p.x > cam.vw - edge) mx = (p.x - (cam.vw - edge)) / edge;
    if (p.y < edge * 1.6) my = -(edge * 1.6 - p.y) / (edge * 1.6);
    else if (p.y > cam.vh - edge) my = (p.y - (cam.vh - edge)) / edge;
    if (mx || my) {
      cam.x += (Math.max(-1, Math.min(1, mx)) * max * dt) / cam.zoom;
      cam.y += (Math.max(-1, Math.min(1, my)) * max * dt) / cam.zoom;
      cam.clamp();
      if (this.mode === 'ghost') {
        this.hooks.onGhost?.(cam.toWorld(p.x + this.offsetX, p.y + this.offsetY, 0));
        return;
      }
      const w = this.holdPoint(p);
      this.sim.moveHeld(w.x, w.y, this.liftZ);
    }
  }
}
