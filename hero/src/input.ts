import { clamp } from './sim/geom';
export interface Aim { dx: number; dy: number; power: number }
interface Ptr { id: number; x0: number; y0: number; x: number; y: number; t: number; role: 'stick' | 'aim' | 'look' | 'mouse' | 'pan'; live: boolean; peak: number }
export interface Opts { sling: boolean; assist: boolean }

/** Turns fingers, mouse, keys and pads into the same few intentions. */
export class Input {
  mx = 0; my = 0; aim: Aim | null = null; onLeap: (a: Aim) => void = () => {}; onTap: (x: number, y: number) => void = () => {}; onKey: (k: 'use' | 'pause' | 'restart' | 'hop' | 'done' | 'gun' | 'p1' | 'p2' | 'p3' | 'cycle') => void = () => {};
  onLook: (dx: number, dy: number) => void = () => {}; heroAt: () => [number, number] = () => [0, 0]; overPrompt: (x: number, y: number) => boolean = () => false;
  /** Every touch is a tap, the moment it lands. */ taps = false; /** Looking down something: every drag moves what you're looking at, wherever it starts. In pixels, and pixels a second. */ pan: ((dx: number, dy: number, v: number) => void) | null = null; private panT = 0; /** Somewhere a drag means something, even on the walking side. */ claim: (x: number, y: number) => boolean = () => false; /** Where the last drag began and where it's got to. */ trace: { x: number; y: number; x2: number; y2: number } | null = null;
  last: 'touch' | 'mouse' | 'pad' = 'touch'; stick: { x: number; y: number; dx: number; dy: number } | null = null; drag: { x: number; y: number; x2: number; y2: number } | null = null;
  private ptrs = new Map<number, Ptr>(); private keys = new Set<string>(); private lens: number[] = [115, 115, 115]; private mouseMax = 160; private padAim = false; private padPrev: boolean[] = []; width = 100; rotated = false; enabled = false;

  constructor(el: HTMLElement, private opts: Opts) {
    el.addEventListener('pointerdown', (e) => this.down(e)); window.addEventListener('pointermove', (e) => this.move(e)); window.addEventListener('pointerup', (e) => this.up(e, false)); window.addEventListener('pointercancel', (e) => this.up(e, true));
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); if (this.aim) this.cancel(); });
    window.addEventListener('keydown', (e) => { if (e.target instanceof HTMLTextAreaElement) return; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.repeat) return; this.keys.add(e.code); if (e.code === 'Escape' || e.code === 'KeyP') this.onKey('pause'); if (e.code === 'KeyR') this.onKey('restart'); if (/^Digit[123]$/.test(e.code)) this.onKey(('p' + e.code[5]) as 'p1'); if (e.code === 'KeyQ') this.onKey('gun'); if (e.code === 'Enter') this.onKey('done'); if (e.code === 'KeyE' || e.code === 'KeyF') this.onKey('use'); if (e.code === 'Space') this.onKey('hop'); });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code)); window.addEventListener('blur', () => this.clear());
  }
  clear() { this.keys.clear(); this.ptrs.clear(); this.aim = null; this.stick = null; this.drag = null; this.mx = this.my = 0; this.padAim = false; }
  cancel() { this.aim = null; this.drag = null; for (const p of this.ptrs.values()) if (p.role === 'aim' || p.role === 'mouse') { p.live = false; p.t = -1e9; } }
  private at(e: PointerEvent): [number, number] { return this.rotated ? [e.clientY, window.innerWidth - e.clientX] : [e.clientX, e.clientY]; }
  private down(e: PointerEvent) {
    if (!this.enabled) return; const [x, y] = this.at(e), now = performance.now(), p: Ptr = { id: e.pointerId, x0: x, y0: y, x, y, t: now, role: 'aim', live: false, peak: 0 };
    if (this.taps) { this.last = e.pointerType === 'mouse' ? 'mouse' : 'touch'; e.preventDefault(); if (!e.button) this.onTap(x, y); return; }
    if (this.pan) { this.last = e.pointerType === 'mouse' ? 'mouse' : 'touch'; e.preventDefault(); if (e.button) return; p.role = 'pan'; this.panT = now; this.ptrs.set(p.id, p); return; }
    if (e.pointerType === 'mouse') { this.last = 'mouse'; if (e.button !== 0) return; p.role = 'mouse'; const [hx, hy] = this.heroAt(); this.mouseMax = clamp(Math.hypot(x - hx, y - hy), 90, 420); this.ptrs.set(p.id, p); return; }
    this.last = 'touch'; e.preventDefault(); const all = [...this.ptrs.values()];
    if (all.some((q) => q.role === 'look' || q.role === 'pan')) return;
    const mate = all.find((q) => (q.role === 'aim' && x > this.width * 0.4 && !q.live));
    if (mate) { mate.role = p.role = 'look'; this.aim = null; this.drag = null; this.stick = null; }
    else if (x < this.width * 0.4 && !all.some((q) => q.role === 'stick') && !this.claim(x, y)) p.role = 'stick'; else if (all.some((q) => q.role === 'aim')) return;
    this.ptrs.set(p.id, p);
  }
  private move(e: PointerEvent) {
    const p = this.ptrs.get(e.pointerId); if (!p) return; const [x, y] = this.at(e), ox = p.x, oy = p.y; p.x = x; p.y = y;
    const dx = x - p.x0, dy = y - p.y0, d = Math.hypot(dx, dy);
    if (p.role === 'pan') { if (d > 8) p.live = true; const now = performance.now(); if (p.live) this.pan?.(x - ox, y - oy, Math.hypot(x - ox, y - oy) / Math.max(0.004, (now - this.panT) / 1000)); this.panT = now; }
    else if (p.role === 'stick') { if (d > 8) p.live = true; if (d > 74) { p.x0 = x - (dx / d) * 74; p.y0 = y - (dy / d) * 74; } }
    else if (p.role === 'aim') { if (d > 14) p.live = true; p.peak = Math.max(p.peak, d); }
    else if (p.role === 'mouse') { if (d > 8) p.live = true; }
    else this.onLook((x - ox) / 2, (y - oy) / 2);
  }
  private up(e: PointerEvent, cancelled: boolean) {
    const p = this.ptrs.get(e.pointerId); if (!p) return; this.ptrs.delete(e.pointerId); const quick = performance.now() - p.t < 320;
    if (p.role === 'pan') { if (!p.live && quick && !cancelled) this.onTap(p.x, p.y); return; }
    if (p.role === 'aim' || p.role === 'mouse') {
      const a = this.aim; this.aim = null; this.drag = null; this.trace = { x: p.x0, y: p.y0, x2: p.x, y2: p.y };
      if (p.live && a && !cancelled) { if (p.role === 'aim') { this.lens.push(p.peak); if (this.lens.length > 6) this.lens.shift(); } this.onLeap(a); } else if (!p.live && quick && !cancelled) this.onTap(p.x, p.y);
    } else if (p.role === 'stick') { this.stick = null; if (!p.live && quick && !cancelled) this.onTap(p.x, p.y); }
    else for (const q of this.ptrs.values()) if (q.role === 'look') { q.live = false; q.t = -1e9; q.role = 'aim'; q.x0 = q.x; q.y0 = q.y; }
  }
  /** Full power sits at the length this thumb naturally drags. */
  private full() { return clamp(Math.max(...this.lens) * 0.92, 72, 165); }
  poll() {
    let mx = 0, my = 0; const k = this.keys, run = k.has('ShiftLeft') || k.has('ShiftRight');
    if (k.has('KeyA') || k.has('ArrowLeft')) mx -= run ? 1 : 0.6; if (k.has('KeyD') || k.has('ArrowRight')) mx += run ? 1 : 0.6; if (k.has('KeyW') || k.has('ArrowUp')) my -= 1; if (k.has('KeyS') || k.has('ArrowDown')) my += 1;
    this.stick = null; let aiming = false;
    for (const p of this.ptrs.values()) {
      if (p.role === 'stick' && p.live) { const dx = p.x - p.x0, dy = p.y - p.y0, a = clamp(Math.abs(dx) / 66, 0, 1); mx = Math.sign(dx) * a; my = Math.abs(dy) > 24 ? clamp(dy / 52, -1, 1) : 0; this.stick = { x: p.x0, y: p.y0, dx, dy }; }
      if ((p.role === 'aim' || p.role === 'mouse') && p.live) this.trace = { x: p.x0, y: p.y0, x2: p.x, y2: p.y };
      if (p.role === 'aim' && p.live) { const s = this.opts.sling ? -1 : 1, dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy); aiming = true; this.drag = { x: p.x0, y: p.y0, x2: p.x, y2: p.y }; this.aim = d < 20 ? null : { dx: dx * s, dy: dy * s, power: clamp((d - 14) / (this.full() - 14), 0, 1) }; }
      if (p.role === 'mouse') { if (!p.live && performance.now() - p.t > 130 && p.t > 0 && !this.overPrompt(p.x, p.y)) p.live = true; if (p.live) { const [hx, hy] = this.heroAt(), dx = p.x - hx, dy = p.y - hy, d = Math.hypot(dx, dy); aiming = true; this.aim = d < 26 ? null : { dx, dy, power: clamp(d / this.mouseMax, 0, 1) }; } }
    }
    const g = navigator.getGamepads ? [...navigator.getGamepads()].find((q) => q && q.connected && q.buttons.length > 9) : null;
    if (g) {
      const b = g.buttons.map((q) => q.pressed), hit = (...i: number[]) => i.some((n) => b[n] && !this.padPrev[n]); const lx = g.axes[0], ly = g.axes[1], rx = g.axes[2], ry = g.axes[3], rm = Math.hypot(rx, ry);
      if (Math.abs(lx) > 0.2) { mx = lx; this.last = 'pad'; } if (Math.abs(ly) > 0.4) my = ly; if (b[14]) mx = -1; if (b[15]) mx = 1; if (b[12]) my = -1; if (b[13]) my = 1;
      if (this.enabled) {
        if (rm > 0.35) { aiming = true; this.padAim = true; this.last = 'pad'; this.aim = { dx: rx, dy: ry, power: clamp((rm - 0.3) / 0.65, 0, 1) }; if (hit(0, 5, 7)) this.onLeap(this.aim); } else { if (this.padAim) { this.padAim = false; this.aim = null; } if (hit(0)) this.onKey('hop'); }
        if (hit(1, 2)) this.onKey('use'); if (hit(4)) this.onKey('gun'); if (hit(6)) this.onKey('cycle');
      }
      if (hit(9)) this.onKey('pause'); if (hit(8)) this.onKey('restart'); if (hit(12)) this.onKey('done'); this.padPrev = b;
    }
    if (!aiming) { this.aim = null; this.drag = null; } this.mx = clamp(mx, -1, 1); this.my = clamp(my, -1, 1);
  }
}
