// The view onto the meadow: where it is centred and how far it is zoomed.
import { W, H } from './world.js';
import { clamp } from './rng.js';

export class Camera {
  constructor() {
    this.x = 500;
    this.y = 690;
    this.zoom = 1;
    this.vw = 1;
    this.vh = 1;
    this.vx = 0; // drift after a swipe, in world units a second
    this.vy = 0;
    this.sized = false;
  }

  get minZoom() {
    return Math.max(this.vw / W, this.vh / H);
  }

  get maxZoom() {
    return Math.max(2.4, this.minZoom * 1.5);
  }

  resize(vw, vh) {
    this.vw = vw;
    this.vh = vh;
    if (!this.sized) {
      // Start with about 430 units of meadow across the screen.
      this.zoom = vw / 430;
      this.sized = true;
    }
    this.clamp();
  }

  toWorld(sx, sy) {
    return { x: (sx - this.vw / 2) / this.zoom + this.x, y: (sy - this.vh / 2) / this.zoom + this.y };
  }

  toScreen(wx, wy) {
    return { x: (wx - this.x) * this.zoom + this.vw / 2, y: (wy - this.y) * this.zoom + this.vh / 2 };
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
    const hw = this.vw / 2 / this.zoom, hh = this.vh / 2 / this.zoom;
    this.x = hw * 2 >= W ? W / 2 : clamp(this.x, hw, W - hw);
    this.y = hh * 2 >= H ? H / 2 : clamp(this.y, hh, H - hh);
  }

  update(dt) {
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
