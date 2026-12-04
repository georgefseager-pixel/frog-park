'use strict';
// Small helpers shared by everything.
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const dist2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
const fmtTime = s => { s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };

function weightedPick(weights) { // {key: weight} -> key
  let total = 0;
  for (const k in weights) total += weights[k];
  let r = Math.random() * total;
  for (const k in weights) { r -= weights[k]; if (r <= 0) return k; }
  return Object.keys(weights)[0];
}

// Uniform grid around the player, rebuilt every frame (counting sort, no allocations).
// Used for every "which enemies are near this point" question.
class Grid {
  constructor(cell, cols) {
    this.cell = cell; this.cols = cols; this.n = cols * cols;
    this.start = new Int32Array(this.n + 1);
    this.cursor = new Int32Array(this.n);
    this.items = new Int32Array(1024);
    this.cellOf = new Int32Array(1024);
    this.ox = 0; this.oy = 0; this.list = [];
  }
  build(list, cx, cy) {
    const c = this.cell, cols = this.cols, half = cols * c / 2;
    this.ox = cx - half; this.oy = cy - half; this.list = list;
    if (this.cellOf.length < list.length) {
      this.cellOf = new Int32Array(list.length * 2);
      this.items = new Int32Array(list.length * 2);
    }
    const start = this.start; start.fill(0);
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const fx = (e.x - this.ox) / c, fy = (e.y - this.oy) / c;
      if (fx < 0 || fy < 0 || fx >= cols || fy >= cols) { this.cellOf[i] = -1; continue; }
      const k = (fy | 0) * cols + (fx | 0);
      this.cellOf[i] = k; start[k + 1]++;
    }
    for (let k = 0; k < this.n; k++) start[k + 1] += start[k];
    this.cursor.set(start.subarray(0, this.n));
    for (let i = 0; i < list.length; i++) {
      const k = this.cellOf[i];
      if (k >= 0) this.items[this.cursor[k]++] = i;
    }
  }
  // Calls fn(entity) for everything in cells overlapping the circle. Return true from fn to stop early.
  query(x, y, r, fn) {
    const c = this.cell, cols = this.cols;
    const x0 = Math.max(0, Math.floor((x - r - this.ox) / c)), x1 = Math.min(cols - 1, Math.floor((x + r - this.ox) / c));
    const y0 = Math.max(0, Math.floor((y - r - this.oy) / c)), y1 = Math.min(cols - 1, Math.floor((y + r - this.oy) / c));
    const list = this.list, items = this.items, start = this.start;
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        const k = gy * cols + gx;
        for (let j = start[k], end = start[k + 1]; j < end; j++) {
          const e = list[items[j]];
          if (!e.dead && fn(e)) return;
        }
      }
    }
  }
}
