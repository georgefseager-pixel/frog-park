/** What time does when something lands. It very nearly stops, then comes back up to speed. Only how fast the clock runs changes: nothing that happens does. */
export class Beat {
  private hold = 0; private t = 0; private len = 1; private low = 1;
  /** Everything's stopped, or as good as. */ get held() { return this.hold > 0; }
  /** Stop for `hold` seconds, then climb from `low` speed back to full over `len`. A bigger one takes over from a smaller one. */
  hit(hold: number, low = 0.35, len = 0.09) { this.hold = Math.max(this.hold, hold); if (len * (1 - low) >= this.t * (1 - this.low)) { this.low = low; this.len = this.t = len; } }
  clear() { this.hold = this.t = 0; }
  /** While it's held there's still the last of that tick to show: he goes on into whoever he's hit at the speed he was going, and stops there, not a step short. */
  reach(at: number, tick: number, dt: number) { return this.hold > 0 ? Math.max(0, Math.min(tick * 0.95 - at, dt * 0.2)) : 0; }
  /** How much of `dt` the game gets. */
  take(dt: number) {
    let g = 0; if (this.hold > 0) { const a = Math.min(this.hold, dt); this.hold -= a; g += a * 0.05; dt -= a; if (this.hold < 1e-6) this.hold = 0; }
    if (dt > 0 && this.t > 0) { const a = Math.min(this.t, dt), k = 1 - (this.t - a / 2) / this.len; this.t -= a; g += a * (this.low + (1 - this.low) * k * k); dt -= a; } return g + dt;
  }
}
