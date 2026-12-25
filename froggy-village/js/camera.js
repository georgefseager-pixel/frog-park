// The view onto the meadow: a camera tilted down at the ground. It keeps track of
// the spot it is looking at and how far it is zoomed, and converts between screen
// pixels and meadow positions. Meadow coordinates: x across, y towards the camera, z up.
import { W, H } from './world.js';
import { clamp } from './rng.js';

export const FOV = 30; // degrees, top of screen to bottom
const PITCH = (46 * Math.PI) / 180; // how steeply the camera looks down
const SIN = Math.sin(PITCH), COS = Math.cos(PITCH);
const TAN = Math.tan((FOV * Math.PI) / 360);
// How far past the meadow's edge the view may go.
const PAD_X = 30, PAD_TOP = 170, PAD_BOTTOM = 30;

export class Camera {
  constructor() {
    this.x = 500; // the spot on the ground in the middle of the screen
    this.y = 610;
    this.span = { x0: 0, x1: W }; // the land it may look at: wider once more areas are open
    this.zoom = 1; // screen pixels per meadow unit, at that spot
    this.vw = 1;
    this.vh = 1;
    this.vx = 0; // drift after a swipe, in meadow units a second
    this.vy = 0;
    this.lift = 0; // extra ground that may show below the meadow, in pixels, while a card covers the bottom
    this.liftGoal = 0;
    this.sized = false;
    this.top1 = 1;
    this.bottom1 = 1;
  }

  get focal() {
    return this.vh / 2 / TAN;
  }

  // Distance from the camera to the spot it is looking at.
  get dist() {
    return this.focal / this.zoom;
  }

  get eye() {
    const d = this.dist;
    return { x: this.x, y: this.y + d * COS, z: d * SIN };
  }

  get minZoom() {
    return Math.max(this.vw / (W + PAD_X * 2), (this.top1 + this.bottom1) / (H + PAD_TOP + PAD_BOTTOM));
  }

  get maxZoom() {
    return Math.max(2.2, this.minZoom * 1.5);
  }

  resize(vw, vh) {
    this.vw = vw;
    this.vh = vh;
    // How much ground shows above and below the middle of the screen at zoom 1.
    const z = this.zoom;
    this.zoom = 1;
    this.top1 = this.y - this.toWorld(vw / 2, 0).y;
    this.bottom1 = this.toWorld(vw / 2, vh).y - this.y;
    this.zoom = z;
    if (!this.sized) {
      // Start with about 350 units of meadow across the screen.
      this.zoom = vw / 350;
      this.sized = true;
    }
    this.clamp();
  }

  // Where a point in the meadow appears on screen.
  toScreen(wx, wy, wz = 0) {
    const e = this.eye, F = this.focal;
    const rx = wx - e.x, ry = wy - e.y, rz = wz - e.z;
    const depth = -ry * COS - rz * SIN;
    const up = -ry * SIN + rz * COS;
    return { x: this.vw / 2 + (rx / depth) * F, y: this.vh / 2 - (up / depth) * F, depth };
  }

  // The point under a screen position, on the ground or on a level plane above it.
  toWorld(sx, sy, planeZ = 0) {
    const e = this.eye, F = this.focal;
    const a = sx - this.vw / 2, b = -(sy - this.vh / 2);
    const dy = -COS * F - SIN * b, dz = -SIN * F + COS * b;
    const t = (planeZ - e.z) / dz;
    return { x: e.x + a * t, y: e.y + dy * t };
  }

  // Zoom in or out while keeping the given screen point over the same bit of meadow.
  zoomAt(sx, sy, factor) {
    const before = this.toWorld(sx, sy);
    this.zoom = clamp(this.zoom * factor, this.minZoom, this.maxZoom);
    const after = this.toWorld(sx, sy);
    this.x += before.x - after.x;
    this.y += before.y - after.y;
    this.clamp();
  }

  clamp() {
    this.zoom = clamp(this.zoom, this.minZoom, this.maxZoom);
    const hw = this.vw / 2 / this.zoom;
    const { x0, x1 } = this.span;
    const loX = x0 + hw - PAD_X, hiX = x1 - hw + PAD_X;
    this.x = loX >= hiX ? (x0 + x1) / 2 : clamp(this.x, loX, hiX);
    const loY = this.top1 / this.zoom - PAD_TOP, hiY = H + PAD_BOTTOM + (this.lift - this.bottom1) / this.zoom;
    this.y = loY >= hiY ? (loY + hiY) / 2 : clamp(this.y, loY, hiY);
  }

  update(dt) {
    if (this.lift !== this.liftGoal) {
      this.lift = this.liftGoal > this.lift ? this.liftGoal : this.lift < 1 ? 0 : this.lift * Math.exp(-dt * 9);
      this.clamp();
    }
    if (Math.abs(this.vx) + Math.abs(this.vy) > 2) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const k = Math.exp(-dt * 4.5);
      this.vx *= k;
      this.vy *= k;
      this.clamp();
    }
  }
}
