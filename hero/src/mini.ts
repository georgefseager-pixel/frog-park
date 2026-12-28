import { live } from './sim/siege';
import { patient } from './sim/mend';
import type { Level } from './sim/level';
import { down, type World } from './sim/sim';
/** The building, small: its rooms, its stairs, the way out, you and what you came for. Not who's in it: for that you have to look. */
const K = 2;
export class Mini {
  private lv: Level | null = null; private back = document.createElement('canvas'); private n = 0; private s = 1; private ox = 0; private oy = 0;
  constructor(private c: HTMLCanvasElement) { c.width = this.back.width = 124 * K; c.height = this.back.height = 70 * K; }
  private at(x: number, y: number): [number, number] { return [this.ox + x * this.s, this.oy + y * this.s]; }
  private build(lv: Level) {
    this.lv = lv; const f = lv.out?.blimp, b = f ? { ...lv.building, x0: Math.min(lv.building.x0, ...f.skins.map((s) => s.x0)), x1: Math.max(lv.building.x1, ...f.skins.map((s) => s.x1)) } : lv.building, y1 = f ? 1.5 : b.y1 + lv.deep, { width: W, height: H } = this.c, g = this.back.getContext('2d')!; this.s = Math.min((W - 28) / (b.x1 - b.x0), (H - 16) / (y1 - b.y0)); this.ox = W - 14 - b.x1 * this.s; this.oy = 10 - b.y0 * this.s;
    g.clearRect(0, 0, W, H); const box = (x0: number, y0: number, x1: number, y1: number, c: string) => { const [a, d] = this.at(x0, y0), [e, f] = this.at(x1, y1); g.fillStyle = c; g.fillRect(a, d, Math.max(2, e - a), Math.max(2, f - d)); };
    box(b.x0 - 0.6, b.y0 - 0.6, b.x1 + 0.6, y1 + 0.3, 'rgba(7,11,24,.8)');
    if (f) { g.fillStyle = 'rgba(120,140,200,.45)'; for (const s of f.skins) { g.beginPath(); g.ellipse(...this.at(s.cx, s.cy), s.a * this.s, s.b * this.s, 0, 0, 7); g.fill(); } }
    for (const r of lv.rooms) box(r.x0, r.y0, r.x1, r.y1, 'rgba(46,62,120,.95)');
    for (const q of lv.solids) if (q.k === 'hull' || q.k === 'engine') box(q.x0, q.y0, q.x1, q.y1, 'rgba(241,234,217,.8)'); for (const q of lv.out?.water ?? []) box(Math.max(b.x0, q.x0), q.y0, Math.min(b.x1, q.x1), Math.min(q.y1, y1), 'rgba(60,130,200,.55)');
    const m = lv.out?.mech; if (m) { g.strokeStyle = 'rgba(241,234,217,.8)'; g.lineWidth = 5; g.lineJoin = 'round'; m.legs.forEach((x, i) => { const u = (i % 2 ? 1 : -1) * m.f, bend = m.body === 'house' ? -m.f : m.body === 'titan' ? m.f : x < b.x1 / 2 ? -1 : 1; g.beginPath(); g.moveTo(...this.at(x, 0.2)); g.lineTo(...this.at(x + bend * 1.6 + u * 0.6, m.street * 0.5)); g.lineTo(...this.at(x + u * 1.6, m.street)); g.stroke(); }); }
    g.strokeStyle = 'rgba(205,214,238,.6)'; g.lineWidth = 2; for (const t of lv.stairs) { g.beginPath(); g.moveTo(...this.at(t.x0, t.y0)); g.lineTo(...this.at(t.x1, t.y1)); g.stroke(); }
    for (const q of lv.solids) if ((q.k === 'wall' || q.k === 'slab' || q.k === 'cab' || q.k === 'cargo') && q.x1 > b.x0 - 0.5 && q.x0 < b.x1 + 0.5 && q.y0 >= b.y0 - 0.5 && q.y0 < y1 - 0.2) box(Math.max(q.x0, b.x0 - 0.3), q.y0, Math.min(q.x1, b.x1 + 0.3), Math.min(q.y1, y1), 'rgba(241,234,217,.8)');
  }
  draw(w: World) {
    if (w.lv !== this.lv) this.build(w.lv); else if (this.n++ % 3) return; const g = this.c.getContext('2d')!, { width: W, height: H } = this.c; g.clearRect(0, 0, W, H); g.drawImage(this.back, 0, 0);
    const dot = (x: number, y: number, r: number, c: string) => { let [a, b] = this.at(x, y); a = Math.max(r + 1, Math.min(W - r - 1, a)); b = Math.max(r + 1, Math.min(H - r - 1, b)); g.beginPath(); g.arc(a, b, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = '#070b18'; g.stroke(); };
    if (w.lv.out?.road) for (const q of w.cars) { const [a, d] = this.at(q.x0, q.y0), [e, f] = this.at(q.x1, q.y1); g.fillStyle = 'rgba(241,234,217,.8)'; g.fillRect(a, d, e - a, Math.max(2, f - d)); }
    if (w.siege && !w.cleared && !w.siege.safe) { if (Math.floor(w.tick / 12) % 2) for (const i of live(w)) { const b = w.lv.siege!.ways[i]; dot(b.in.x, b.in.y - 1, 5, '#ff3b4e'); } const q = w.hostages[0]; if (q.st !== 'dead') dot(q.x, q.y - 0.8, 5, '#ffd34d'); }
    if (w.done || w.cleared) for (const e of w.lv.exits) dot(e.x, e.y - 1, 5, '#2ff3d0');
    else { w.loot.forEach((q, i) => { if (!w.items[i]) dot(q.x, q.y - 1, 5, '#ffd34d'); }); for (const q of w.hostages) if (q.st === 'held') dot(q.x, q.y - 0.8, 5, '#ffd34d'); for (const q of w.guards) if ((q.boss || q.fake) && !down(q) && q.st !== 'away') dot(q.x, q.y - 0.9, 5, '#ffd34d'); }
    if (w.courier && !w.done && w.courier.by >= 0 && w.courier.ph !== 'gone') { const c = w.courier, q = w.guards[c.by], run = c.ph === 'bolt' || c.ph === 'car'; if (run && c.car.st === 0) dot(w.lv.parcel!.car.x, -0.5, 4, '#fff'); if (q.st !== 'away') dot(q.x, q.y - 0.9, run && Math.floor(w.tick / 10) % 2 ? 7 : 5, run ? '#ff3b4e' : '#ffd34d'); }
    { const q = patient(w); if (q && Math.floor(w.tick / 15) % 2) dot(q.x, q.y - 0.5, 6, '#ff3b4e'); } if (w.pal?.st === 'up') dot(w.pal.x, w.pal.y - 0.7, 5, '#ffe14a'); if (w.place && w.lv.out?.crane && w.place.load < 2) dot(w.lv.out.crane.x, w.place.ly - 0.6, 5, '#ffc24a'); for (const q of w.chairs) if (w.hero.seat !== q.id) dot(q.x, q.y - 0.5, 4, '#f0803c'); if (w.hero.soul) dot(w.hero.soul.x, w.hero.soul.y, 6, '#9fdcff'); if (w.mark) dot(w.mark.x, w.mark.y - 0.5, 5, '#b79bff'); const h = w.hero; dot(h.x, h.y - 0.9, 7, h.wounds ? '#ff3b4e' : '#fff');
  }
}
