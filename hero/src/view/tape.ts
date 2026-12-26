/** The last few seconds, exactly as they looked. When he takes them back, you watch them go. */
const WIDE = 400, EVERY = 5;
interface Still { c: HTMLCanvasElement; tick: number; x: number; y: number; z: number }
export class Tape {
  private l: Still[] = []; private spare: HTMLCanvasElement[] = []; private el = document.createElement('canvas'); private lines: CanvasPattern | null = null;
  private t = 0; private len = 0; private from = 0; private cost = 0; private n = 0; /** This phone can't spare the time. */ private off = false;
  constructor(stage: HTMLElement) { this.el.className = 'tape'; this.el.style.display = 'none'; stage.append(this.el); }
  /** It's running back. */ get on() { return this.t > 0; }
  clear() { for (const s of this.l) this.spare.push(s.c); this.l = []; this.t = 0; this.el.style.display = 'none'; }
  /** Keep what's on the screen, up to `most` ticks of it. */
  keep(src: HTMLCanvasElement, tick: number, most: number, cam: { x: number; y: number; z: number }) {
    const last = this.l[this.l.length - 1]; if (this.off || this.on || !src.width) return; if (last && tick < last.tick) this.clear(); else if (last && tick - last.tick < EVERY) return;
    while (this.l.length && tick - this.l[0].tick > most) this.spare.push(this.l.shift()!.c);
    const c = this.spare.pop() ?? document.createElement('canvas'), W = Math.min(WIDE, src.width), H = Math.round((W * src.height) / src.width); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const a = performance.now(); c.getContext('2d', { alpha: false })!.drawImage(src, 0, 0, W, H); this.cost += (performance.now() - a - this.cost) * 0.2; this.l.push({ c, tick, x: cam.x, y: cam.y, z: cam.z }); if (++this.n > 12 && this.cost > 7) { this.off = true; this.clear(); this.spare = []; }
  }
  /** Back to how it was at `tick`. Gives back where the camera was. */
  play(tick: number): { x: number; y: number; z: number } | null {
    while (this.l.length && this.l[0].tick < tick - EVERY) this.spare.push(this.l.shift()!.c); if (this.l.length < 4) { this.clear(); return null; }
    this.from = this.l.length - 1; this.t = this.len = Math.min(1.05, 0.38 + this.l.length * 0.011); const { width, height } = this.l[0].c; if (this.el.width !== width || this.el.height !== height) { this.el.width = width; this.el.height = height; this.lines = null; } this.el.style.opacity = '1'; this.el.style.display = 'block'; this.draw(this.from); const { x, y, z } = this.l[0]; return { x, y, z };
  }
  go(dt: number) {
    if (!this.on) return; this.t -= dt; if (this.t <= 0) { this.clear(); return; } const k = 1 - this.t / this.len, q = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; this.draw(Math.max(0, Math.round(this.from * (1 - Math.min(1, q * 1.06))))); this.el.style.opacity = String(Math.min(1, this.t / 0.07));
  }
  private draw(i: number) {
    const g = this.el.getContext('2d')!, c = this.l[i]?.c; if (!c) return; const W = this.el.width, H = this.el.height, k = 1 - this.t / this.len;
    g.drawImage(c, 0, 0, W, H); for (let n = 0; n < 3; n++) { const y = (((n * 0.37 + k * (1.4 + n * 0.5)) % 1) * H) | 0, h = (H * (0.035 + n * 0.012)) | 0, o = (n % 2 ? -1 : 1) * (5 + 9 * Math.random()); g.drawImage(c, 0, (y * c.height) / H, c.width, (h * c.height) / H, o, y, W, h); } // it never did track properly
    g.fillStyle = 'rgba(150,170,255,.10)'; g.fillRect(0, 0, W, H); { const y = ((1.15 - k * 1.5 + 1) % 1) * H; g.fillStyle = 'rgba(255,255,255,.75)'; for (let n = 0; n < 46; n++) g.fillRect(Math.random() * W, y + (Math.random() - 0.5) * H * 0.07, 2 + Math.random() * 16, 1); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, y - H * 0.05, W, H * 0.1); }
    if (!this.lines) { const q = document.createElement('canvas'); q.width = 1; q.height = 3; const p = q.getContext('2d')!; p.fillStyle = 'rgba(4,8,30,.34)'; p.fillRect(0, 0, 1, 1); this.lines = g.createPattern(q, 'repeat'); } if (this.lines) { g.fillStyle = this.lines; g.fillRect(0, 0, W, H); }
    g.fillStyle = '#fff'; const X = W / 2, Y = H * 0.27, r = H * 0.07; for (const s of [0, 1]) { g.beginPath(); g.moveTo(X + (s - 1) * r * 1.5, Y); g.lineTo(X + s * r * 1.5, Y - r); g.lineTo(X + s * r * 1.5, Y + r); g.fill(); }
  }
}
