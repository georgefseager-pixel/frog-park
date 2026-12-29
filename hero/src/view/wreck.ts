import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import type { Ev, World } from '../sim/sim';
import { crest, tops, type Level, type Room } from '../sim/level';
import { joined } from '../sim/titles';
import { flownTo } from '../sim/feats';
import { hovering, pounds, things, type Stuff, type Thing } from '../sim/wreck';
import { possessed } from './famous';
import { dress, lamp, Lit, painting, pick, USUAL, vanSays } from './decor';
import { crown, Draw, FURNITURE } from './furniture';
import { KIT } from './lab';
import { GRAND } from './grand';
import { BACKSTAGE } from './backstage';
import { Motor, wheel } from './vehicles';
import { S } from './scale';
/** Everything in the room, and what it looks like in bits. Whatever a thing's drawn from is what it comes apart into: a bookcase throws its books, and a wine rack its bottles. */
type Call = [string, ...unknown[]];
/** One shape, and how to draw it again. */
interface Shape { calls: Call[]; x0: number; y0: number; x1: number; y1: number; a: number; /** Just a rectangle, and what colour. */ slab: number }
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), rnd = (a: number, b: number) => a + Math.random() * (b - a), any = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
/** A pencil that remembers. It answers to everything the furniture's drawn with. */
export class Trace {
  shapes: Shape[] = []; private pend: Call[] = []; private b = [1e9, 1e9, -1e9, -1e9]; private slab = true;
  private at(c: Call, x0: number, y0: number, x1: number, y1: number) { this.pend.push(c); const b = this.b; b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1); return this; }
  rect(x: number, y: number, w: number, h: number) { return this.at(['rect', x, y, w, h], x, y, x + w, y + h); }
  roundRect(x: number, y: number, w: number, h: number, r: number) { this.slab = false; return this.at(['roundRect', x, y, w, h, r], x, y, x + w, y + h); }
  circle(x: number, y: number, r: number) { this.slab = false; return this.at(['circle', x, y, r], x - r, y - r, x + r, y + r); }
  ellipse(x: number, y: number, a: number, b: number) { this.slab = false; return this.at(['ellipse', x, y, a, b], x - a, y - b, x + a, y + b); }
  poly(l: number[], shut?: boolean) { this.slab = false; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < l.length; i += 2) { a = Math.min(a, l[i]); c = Math.max(c, l[i]); b = Math.min(b, l[i + 1]); d = Math.max(d, l[i + 1]); } return this.at(shut === undefined ? ['poly', l] : ['poly', l, shut], a, b, c, d); }
  moveTo(x: number, y: number) { this.slab = false; return this.at(['moveTo', x, y], x, y, x, y); }
  lineTo(x: number, y: number) { return this.at(['lineTo', x, y], x, y, x, y); }
  quadraticCurveTo(a: number, b: number, x: number, y: number) { return this.at(['quadraticCurveTo', a, b, x, y], Math.min(a, x), Math.min(b, y), Math.max(a, x), Math.max(b, y)); }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number) { return this.at(['bezierCurveTo', a, b, c, d, x, y], Math.min(a, c, x), Math.min(b, d, y), Math.max(a, c, x), Math.max(b, d, y)); }
  closePath() { this.pend.push(['closePath']); return this; }
  private end(c: Call, q: unknown, alpha?: number, grow = 0) {
    if (!this.pend.length) { this.shapes[this.shapes.length - 1]?.calls.push(c); return this; } // an outline round what's just been filled in
    const o = q as { color?: number; alpha?: number }, a = typeof q === 'number' ? alpha ?? 1 : o?.alpha ?? 1, col = typeof q === 'number' ? q : typeof o?.color === 'number' ? o.color : -1, b = this.b; this.shapes.push({ calls: [...this.pend, c], x0: b[0] - grow, y0: b[1] - grow, x1: b[2] + grow, y1: b[3] + grow, a, slab: this.slab && this.pend.length === 1 && c[0] === 'fill' ? col : -1 }); this.pend = []; this.b = [1e9, 1e9, -1e9, -1e9]; this.slab = true; return this;
  }
  fill(q: unknown, a?: number) { return this.end(a === undefined ? ['fill', q] : ['fill', q, a], q, a); }
  stroke(q: unknown) { return this.end(['stroke', q], q, undefined, ((q as { width?: number })?.width ?? 1) / 2); }
}
const trace = () => { const t = new Trace(); return { t, g: t as unknown as Graphics }; };
const again = (l: Shape[], g: Graphics) => { const q = g as unknown as Record<string, (...a: unknown[]) => void>; for (const s of l) for (const [k, ...a] of s.calls) q[k](...a); return g; };
/** Something that'll come away in one. */
interface Part { s: Shape[]; x0: number; y0: number; x1: number; y1: number }
const wide = (p: { x0: number; x1: number }) => (p.x1 - p.x0) / S, tall = (p: { y0: number; y1: number }) => (p.y1 - p.y0) / S, size = (p: Part | Shape) => wide(p) * tall(p);
const MOST = 15;
/** Break a big flat piece across, not very neatly. */
function crack(p: Part, metal: boolean): Part[] {
  const [q, ...rest] = p.s, w = wide(q), h = tall(q), A = w * h; if (q.slab < 0 || A < 0.5 || Math.min(w, h) < 0.3) return [p]; const n = A > 2.4 ? 4 : A > 1.1 ? 3 : 2, flat = w > h, L = flat ? w : h, B = (flat ? h : w) * S, out: Part[] = [], cut: number[][] = [];
  for (let i = 0; i <= n; i++) { const at = (i * L) / n + (i && i < n ? rnd(-0.12, 0.12) * (L / n) : 0), e = i && i < n ? (metal ? 0.03 : 0.14) * (L / n) : 0, m = 5; cut.push(Array.from({ length: m }, (_, k) => (at + (k % 2 ? 1 : -1) * e * rnd(0.4, 1)) * S)); }
  for (let i = 0; i < n; i++) {
    const pt = (a: number, k: number): [number, number] => (flat ? [q.x0 + a, q.y0 + (k / 4) * B] : [q.x0 + (k / 4) * B, q.y0 + a]), l = [...cut[i].map((a, k) => pt(a, k)), ...cut[i + 1].map((a, k) => pt(a, k)).reverse()].flat(), t = new Trace(); t.poly(l).fill(q.slab); const s = t.shapes[0]; out.push({ s: [s], x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1 });
  }
  for (const o of rest) { const to = out.find((k) => o.x0 >= k.x0 - 2 && o.x1 <= k.x1 + 2 && o.y0 >= k.y0 - 2 && o.y1 <= k.y1 + 2); to?.s.push(o); } return out;
}
/** What it falls into. */
function parts(l: Shape[], of: Stuff): Part[] {
  let out: Part[] = []; const join = (p: Part, s: Shape) => { p.s.push(s); p.x0 = Math.min(p.x0, s.x0); p.y0 = Math.min(p.y0, s.y0); p.x1 = Math.max(p.x1, s.x1); p.y1 = Math.max(p.y1, s.y1); }, holds = (p: Part, s: Shape) => { const x = (s.x0 + s.x1) / 2, y = (s.y0 + s.y1) / 2; return x > p.x0 - 1 && x < p.x1 + 1 && y > p.y0 - 1 && y < p.y1 + 1 && s.x0 > p.x0 - 4 && s.x1 < p.x1 + 4; };
  for (const s of l) {
    const w = wide(s), h = tall(s), solid = (s.a >= 0.95 || (s.a > 0.3 && w * h > 0.35)) && Math.min(w, h) > 0.055 && w * h > 0.011, stick = !solid && s.a > 0.6 && Math.max(w, h) > 0.9; let host: Part | undefined; for (let i = out.length - 1; i >= 0 && !host; i--) if (holds(out[i], s)) host = out[i];
    if (host && (!solid || Math.max(wide(host), tall(host)) < 0.55 || size(host) < w * h * 1.6)) { join(host, s); continue; }
    if (!solid && !stick && out.length) { const x = (s.x0 + s.x1) / 2, y = (s.y0 + s.y1) / 2, d = (p: Part) => Math.hypot(clamp(x, p.x0, p.x1) - x, clamp(y, p.y0, p.y1) - y); const near = out.reduce((a, b) => (d(b) <= d(a) ? b : a)); join(near, s); continue; }
    out.push({ s: [s], x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1 });
  }
  out = out.flatMap((p) => (of === 'soft' || of === 'cloth' ? [p] : crack(p, of === 'metal' || of === 'spark')));
  while (out.length > MOST) { let k = 0, best = 1e9; for (let i = 1; i < out.length; i++) { const a = out[i - 1], b = out[i], v = (Math.max(a.x1, b.x1) - Math.min(a.x0, b.x0)) * (Math.max(a.y1, b.y1) - Math.min(a.y0, b.y0)); if (v < best) { best = v; k = i; } } const [a, b] = [out[k - 1], out[k]]; out.splice(k - 1, 2, { s: [...a.s, ...b.s], x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) }); }
  return out;
}
/** A bit of something, on its way somewhere. */
interface Piece { g: Container; i: number; x: number; y: number; vx: number; vy: number; r: number; vr: number; w: number; h: number; t: number; age: number; floor: number; fx: number; still: boolean; hits: number; of: Stuff; /** Still alive, and not pleased. */ fish?: boolean; /** Loud when it lands. */ heavy?: boolean; /** It rolls. */ round?: boolean }
/** Something light. */
interface Leaf { s: Sprite; x: number; y: number; vx: number; vy: number; p: number; v: number; w: number; h: number; t: number; floor: number; still: boolean }
interface Prop { q: Thing; root: Container; g: Graphics; l: Shape[]; shade: Shape[]; parts: Part[] | null; left: Part[]; seen: number; motor?: Container; wheels?: Graphics[]; /** How far over it's leaning, how fast that's changing, and where it'll stop. */ a: number; v: number; to: number; dy: number; up: number; spin: number; /** Somewhere else altogether: how far, and whether it's still on its way. */ ox: number; fly: boolean }
/** One of the lights: what hangs there, what glows, and what it lights. */
export interface Bulb { x: number; y: number; style: Room['style']; wire: Graphics; on: Graphics; beams: Sprite[]; air: boolean }
/** What the pieces need to know about the room they're in. */
export interface Yard {
  floor: (x: number, y: number) => number; solid: (x: number, y: number) => boolean; water: (x: number, y: number) => boolean; sweep: () => number; sound: (n: string, v?: number) => void; shake: (x: number, y: number) => void; puff: (n: number, x: number, y: number, r: number, size: number) => void;
  burst: (k: 'wet' | 'glass' | 'dust' | 'spark' | 'wood', n: number, x: number, y: number, vx: number, vy: number, spread: number, size: number, life: number) => void; bits: (n: number, x: number, y: number, vx: number, vy: number, cols: number[]) => void;
}
const canvas = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { let t: Texture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); return (t = Texture.from(c)); }; };
const feather = canvas(40, 16, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(18, 8, 17, 6, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,130,150,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(3, 8); c.lineTo(39, 8); c.stroke(); }), leafy = canvas(32, 16, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(16, -6, 32, 8); c.quadraticCurveTo(16, 22, 0, 8); c.fill(); }), note = canvas(40, 20, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 40, 20); c.fillStyle = 'rgba(20,60,30,.45)'; c.fillRect(3, 3, 34, 2); c.fillRect(3, 15, 34, 2); c.beginPath(); c.arc(20, 10, 4.4, 0, 7); c.fill(); }), page = canvas(24, 32, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 24, 32); c.fillStyle = 'rgba(40,50,80,.4)'; for (let i = 0; i < 6; i++) c.fillRect(4, 5 + i * 4, i % 3 === 2 ? 9 : 16, 1.4); });
const RAG = [0xd1495b, 0x3f88c5, 0xf2d36b, 0xe9eef8, 0x7a5a86], BIT: Partial<Record<Stuff, number[]>> = { china: [0xffffff, 0xe9edf1, 0xbcd3e6], stone: [0xd9ceb8, 0xb8ab92, 0x8d8371], drink: [0x2f7a4a, 0x8a4a2a, 0xe0a52e, 0x9fd0b0], pills: [0xff5c5c, 0xffffff, 0x4fd6ff, 0xffd34d, 0x7dff9a], green: [0x5a3a24, 0x7a5230, 0xa85a3c] };
const FISH = [0xff8a2a, 0xffd34d, 0xff5c8a];
export class Wreck {
  /** Still standing. */ root = new Container(); /** On the floor, behind everybody. */ rubble = new Container({ isRenderGroup: true }); /** In the air, in front of them. */ live = new Container(); /** What it's all come to. */ top = new Container(); /** Paper, feathers and money. */ private drift = new Container();
  private props: Prop[] = []; private decos: { x0: number; y0: number; x1: number; y1: number; l: Shape[]; g: Graphics }[] = []; private pieces: Piece[] = []; private leaves: Leaf[] = []; private stubs: { g: Container; x: number; y: number; t: number; a: number; long: number; next: number }[] = []; private lost: Piece[] = []; private lamps: (Bulb & { l: Shape[]; seen: number })[] = []; private queue = 0;
  private sum = 0; private sumT = 0; private sumK = 0; private sumX = 0; private sumY = 0; private label: Text | null = null; private noises = 0; private time = 0; private lv: Level;
  constructor(lv: Level, bulbs: Bulb[], wallOf: (s: Room['style']) => number, private yard: Yard) {
    this.lv = lv; this.live.addChild(this.drift); const taken: [number, number, number, number][] = [], all: Prop[] = [], shade = new Graphics();
    if (lv.sort) { const g = new Graphics(); const d = new Draw(g), c = crest(lv); for (const q of lv.sort === 'depot' || lv.sort === 'house' ? tops(lv).filter((o) => o.free && o.x1 - o.x0 > 4) : [c]) crown(d, lv.sort, q.x0, q.x1, q.y); this.root.addChild(g); }
    for (const q of things(lv)) {
      if (q.k === 'lamp') continue; const { x, y } = q, g = new Graphics(), root = new Container(), p: Prop = { q, root, g, l: [], shade: [], parts: null, left: [], seen: 0, a: 0, v: 0, to: 0, dy: 0, up: 0, spin: 0, ox: 0, fly: false };
      if (q.k === 'van') { const m = new Motor('van', ...([[0x55708c, 0x3b5068], [0xcfd6e6, 0x98a3bd], [0xa84a3c, 0x7a332a], [0x4f8a78, 0x376456]] as [number, number][])[Math.floor(pick(x, y, 12) * 4)], 0).car(0, vanSays(x, y)); p.motor = m.parked(); p.wheels = m.wheels; p.motor.scale.set(0.76); p.motor.position.set((x - 2) * S, y * S); shade.ellipse(x * S, (y - 0.01) * S, 2.1 * S, 0.1 * S).fill({ color: 0x141a2c, alpha: 0.35 }); root.addChild(p.motor); taken.push([x - 2.1, y - 2, x + 2.1, y]); }
      else {
        const a = trace(), b = trace(), d = new Lit(a.g, new Draw(b.g)); if (q.k === 'art') painting(d, x, y, lv.sort === 'museum'); else if (USUAL[q.k]) USUAL[q.k](d, x, y, lv.rooms?.find((r) => x > r.x0 && x < r.x1 && Math.abs(r.y1 - y) < 0.3)?.style); else (FURNITURE[q.k] ?? GRAND[q.k] ?? BACKSTAGE[q.k] ?? KIT[q.k])?.(d, x, y); if (d.box[0] < d.box[2]) taken.push([...d.box]);
        p.l = a.t.shapes; p.shade = b.t.shapes; again(p.l, again(p.shade, g)); root.addChild(g);
      }
      const hung = q.y1 < q.y - 0.3; root.pivot.set((hung ? q.x0 + 0.1 : q.x) * S, (hung ? q.y0 : q.y1) * S); root.position.copyFrom(root.pivot); all.push(p);
    }
    this.props = all; if (lv.rooms) dress(lv, wallOf, taken, (b) => { const t = trace(); this.decos.push({ x0: b[0], y0: b[1], x1: b[2], y1: b[3], l: t.t.shapes, g: new Graphics() }); return t.g; }); for (const d of this.decos) this.root.addChild(again(d.l, d.g)); this.root.addChild(shade, ...all.map((p) => p.root));
    for (const b of bulbs) { const t = trace(), d = new Draw(t.g); if (!b.air) { const L = lamp(b.style); L.off(d, b.x, b.y); } this.lamps.push({ ...b, l: t.t.shapes, seen: 0 }); }
  }
  /** Which one that is. */
  private of(i: number) { return this.props.find((p) => p.q.i === i); }
  /** Somebody's bumped it, or it's got somebody in it: that hard, and that far off the floor. */
  nudge(i: number, v: number, up = 0) { const p = this.of(i); if (!p || p.seen >= p.q.hp) return; p.v += v; if (up) p.up = Math.max(p.up, up); this.place(p); }
  private lampOf(i: number) { const l = things(this.lv), n = l.findIndex((q) => q.k === 'lamp'); const k = l.findIndex((q) => q.i === i) - n; return n >= 0 && k >= 0 ? this.lamps[k] : undefined; }
  private noise(n: string, v: number) { if (this.noises >= 4) return; this.noises++; this.yard.sound(n, v); }
  /** Back to how it is in `w`: anything broken is already on the floor. */
  reset(w: World) {
    for (const p of [...this.pieces, ...this.lost]) p.g.destroy({ children: true }); for (const l of this.leaves) l.s.destroy(); for (const q of this.stubs) q.g.destroy({ children: true }); this.pieces = []; this.lost = []; this.leaves = []; this.stubs = []; this.sumT = 0; if (this.label) this.label.visible = false; this.lv = w.lv;
    for (const p of this.props) if (p.seen || p.to || p.up) this.mend(p); for (const b of this.lamps) if (b.seen) { b.seen = 0; b.wire.visible = b.on.visible = true; for (const q of b.beams) q.visible = true; } for (const d of this.decos) d.g.visible = true; this.sync(w);
  }
  private mend(p: Prop) { for (const g of p.wheels ?? []) g.visible = true; p.seen = 0; p.parts = null; p.left = []; p.a = p.v = p.to = p.dy = p.up = p.spin = p.ox = 0; if (p.fly) { p.fly = false; this.root.addChild(p.root); } p.root.rotation = 0; p.root.position.copyFrom(p.root.pivot); p.root.visible = true; p.root.tint = 0xffffff; if (!p.motor) again(p.l, again(p.shade, p.g.clear())); }
  /** Catch up with anything that happened while nobody was looking. */
  private sync(w: World) {
    for (const p of this.props) { const n = w.harm[p.q.i] ?? 0; if (n < p.seen) this.mend(p); if (n > p.seen) this.hit(p, n, (Math.random() - 0.5) * 6, -2, true); }
    this.lamps.forEach((b, k) => { const q = things(this.lv).filter((o) => o.k === 'lamp')[k]; if (q && (w.harm[q.i] ?? 0) > b.seen) this.pop(b, 0, 0, true); });
  }
  // ---------------------------------------------------------------- breaking
  private fling(p: Part, i: number, of: Stuff, vx: number, vy: number, quiet: boolean, extra: Partial<Piece> = {}, from?: [number, number]) {
    const w = Math.max(0.05, wide(p)), h = Math.max(0.05, tall(p)), cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2, k = clamp(0.42 / Math.max(w, h), 0.45, 1.5), g = again(p.s, new Graphics()); g.pivot.set(cx, cy); g.position.set(cx, cy);
    const o: Piece = { g, i, x: cx / S, y: cy / S, vx: vx * rnd(0.45, 1.05) * (0.6 + k * 0.4) + rnd(-1.6, 1.6) * k, vy: vy * rnd(0.4, 1.1) + rnd(-2.6, 0.4) * k, r: 0, vr: rnd(2, 8) * k * (Math.sign(vx) || (Math.random() < 0.5 ? -1 : 1)), w, h, t: 0, age: 0, floor: 0, fx: 1e9, still: false, hits: 0, of, ...extra }; if (from) { o.x += from[0]; o.y += from[1]; }
    if (quiet) { o.x += rnd(-0.7, 0.7) + Math.sign(vx) * 0.4; if (this.yard.solid(o.x, o.y)) o.x = cx / S; o.r = o.h > o.w * 1.3 ? 1.571 : 0; o.floor = this.yard.floor(o.x, o.y); o.y = o.floor - this.deep(o); this.settle(o); } else this.live.addChild(g); this.pieces.push(o); return o;
  }
  /** Walls, shut doors and glass: anything between here and there. */
  private stop(w: World, x: number, X: number, y: number) { if (this.yard.solid(X, y) || this.yard.solid((x + X) / 2, y)) return true; const a = Math.min(x, X), b = Math.max(x, X); return w.lv.doors.some((d, i) => !w.doors[i].open && d.x > a - 0.06 && d.x < b + 0.06 && y < d.y && y > d.y - 2.4) || w.lv.panes.some((p, i) => !p.flat && w.panes[i].st === 0 && p.x1 > a && p.x0 < b && y > p.y0 && y < p.y1); }
  /** What it'll land on. A glass roof counts until it's broken. */
  private land(w: World, x: number, y: number) { let f = this.yard.floor(x, y); w.lv.panes.forEach((p, i) => { if (p.flat && w.panes[i].st !== 2 && x > p.x0 && x < p.x1 && p.y0 >= y - 0.05 && p.y0 < f) f = p.y0; }); return f; }
  private deep(o: Piece) { return o.round ? o.w / 2 : (Math.abs(Math.sin(o.r)) * o.w + Math.abs(Math.cos(o.r)) * o.h) / 2 - 0.02; }
  private settle(o: Piece) { o.still = true; o.vx = o.vy = o.vr = 0; o.g.position.set(o.x * S, o.y * S); o.g.rotation = o.r; this.rubble.addChild(o.g); }
  private hit(p: Prop, n: number, vx: number, vy: number, quiet: boolean, ox = 0, oy = 0) {
    const far = Math.abs(ox) > 0.4; if (p.fly) { p.fly = false; this.root.addChild(p.root); p.spin = 0; p.ox = p.motor ? ox : 0; this.place(p); }
    const q = far ? { ...p.q, x: p.q.x + ox, x0: p.q.x0 + ox, x1: p.q.x1 + ox, y0: p.q.y0 + oy, y1: p.q.y1 + oy } : p.q, was = p.seen, done = n >= q.hp; if (n <= was) return; p.seen = n; const big = q.hp >= 5;
    if (p.motor) { p.v += clamp(vx, -9, 9) * 0.02; if (done) { p.to = (vx < 0 ? -1 : 1) * 0.045; p.dy = 0.21; p.root.tint = 0x7c8092; for (const g of p.wheels!) g.visible = false; } if (!quiet) { this.spew(q, vx, vy, done); if (done) for (const u of [-1.2, 1.2]) this.wheel(q, q.x + u, vx, vy); } if (quiet) { p.a = p.to; this.place(p); } return; }
    if (!p.parts) { p.parts = parts(p.l, q.of); p.left = p.parts.slice().sort((a, b) => size(b) - size(a)); if (big) { const A = p.left[0] ? size(p.left[0]) : 1; p.left.sort((a, b) => (size(b) > A * 0.5 ? 1 : 0) - (size(a) > A * 0.5 ? 1 : 0)); } }
    const keep = done ? (big && !far ? p.left.filter((o) => size(o) > 0.3 && o.y1 / S > q.y1 - 0.5).slice(0, 3) : []) : p.left.slice(0, Math.max(1, Math.ceil(p.parts.length * (1 - (n / q.hp) * 0.62)))), out = p.left.filter((o) => !keep.includes(o)); p.left = keep;
    p.g.clear(); if (keep.length) again(p.parts.filter((o) => keep.includes(o)).flatMap((o) => o.s), p.g); else p.root.visible = false; if (done && big) p.root.tint = 0x868a9c;
    const hung = q.y1 < q.y - 0.3; if (keep.length) { p.to = clamp((hung ? 0.2 : 0.045) * (Math.sign(vx) || 1) * (hung ? Math.random() + 0.5 : 1), -0.3, 0.3); if (hung) p.to = Math.abs(p.to); p.v += clamp(vx, -9, 9) * (hung ? 0.3 : 0.12); if (quiet) p.a = p.to; this.place(p); }
    const H = Math.max(0.3, q.y1 - q.y0); for (const o of out) { const up = 1 - ((o.y0 + o.y1) / 2 / S - p.q.y0) / H; this.fling(o, q.i, q.of, vx * (0.55 + up * 0.65), vy * (0.6 + up * 0.5), quiet, { heavy: size(o) > 0.35 && q.of !== 'soft' && q.of !== 'cloth' && q.of !== 'paper' }, far ? [ox, oy] : undefined); }
    if (!quiet) this.spew(q, vx, vy, done); this.trim();
  }
  private place(p: Prop) { p.root.rotation = p.a + p.spin; p.root.position.set(p.root.pivot.x + p.ox * S, p.root.pivot.y + (p.dy - p.up) * S); }
  /** End over end, in front of everybody. */
  private soar(w: World) {
    for (const o of w.k.flown) { const p = this.of(o.i); if (!p || p.seen >= p.q.hp) continue; if (!p.fly) { p.fly = true; this.live.addChild(p.root); } const [x, y] = flownTo(o), f = Math.sign(o.x2 - o.x) || 1, r = o.t < 0 ? -f * 0.12 * Math.sin((o.t + 0.12) * 60) : f * o.t * (9 - Math.min(5, (p.q.y1 - p.q.y0) * 1.6)), c = [p.root.pivot.x / S - p.q.x, p.root.pivot.y / S - (p.q.y0 + p.q.y1) / 2]; p.root.rotation = r; p.root.position.set((x + c[0] * Math.cos(r) - c[1] * Math.sin(r)) * S, (y + c[0] * Math.sin(r) + c[1] * Math.cos(r)) * S); }
    for (const p of this.props) if (p.fly && !w.k.flown.some((o) => o.i === p.q.i)) { p.fly = false; this.root.addChild(p.root); this.place(p); }
  }
  private wheel(q: Thing, x: number, vx: number, vy: number) { const g = wheel(0.29, false), k = Math.sign(vx) || 1, o: Piece = { g, i: q.i, x, y: q.y1 - 0.3, vx: vx * rnd(0.5, 0.9) + k * 2, vy: vy * 0.5 - rnd(2, 4), r: 0, vr: k * 14, w: 0.58, h: 0.58, t: 0, age: 0, floor: 0, fx: 1e9, still: false, hits: 0, of: 'metal', heavy: true, round: true }; this.live.addChild(g); this.pieces.push(o); }
  /** What comes out of it. */
  private spew(q: Thing, vx: number, vy: number, done: boolean) {
    const x = q.x, y = (q.y0 + q.y1) / 2, w = q.x1 - q.x0, h = q.y1 - q.y0, k = (done ? 1 : 0.45) * clamp(w * h * 0.6, 0.5, 1.7), Y = this.yard, U = vx * 0.6, V = vy * 0.6, n = (v: number) => Math.max(1, Math.round(v * k)), at = (f: () => void) => f(), of = q.of;
    if (done) { Y.puff(n(5), x, q.y1 - 0.15, w * 0.5, 0.16); Y.shake(clamp(vx, -8, 8) * 0.008 * q.hp, 0.02 * q.hp); }
    if (of === 'wood') Y.burst('wood', n(16), x, y, U, V, 5, 0.1, 1.3); if (of === 'metal') { Y.burst('spark', n(16), x, y, U, V, 6, 0.05, 0.5); Y.bits(n(6), x, y, U, V, [0x8f98a8, 0x5a6478]); }
    if (of === 'glass') Y.burst('glass', n(26), x, y, U, V, 5, 0.1, 1.5); if (of === 'china') { Y.bits(n(20), x, y, U, V, BIT.china!); Y.burst('dust', n(4), x, y, 0, 0, 3, 0.12, 0.4); } if (of === 'stone') { Y.bits(n(18), x, y, U, V, BIT.stone!); Y.burst('dust', n(18), x, y, U * 0.4, V * 0.3, 5, 0.26, 0.8); }
    if (of === 'spark') { Y.burst('spark', n(28), x, y, U, V - 1, 7, 0.06, 0.8); Y.burst('glass', n(8), x, y, U, V, 4, 0.07, 1); Y.burst('dust', n(8), x, y - 0.2, 0, -1.4, 2, 0.2, 0.9); }
    if (of === 'water') { Y.burst('wet', n(40), x, y, U, V, 5, 0.09, 1); Y.burst('glass', n(12), x, y, U, V, 4, 0.09, 1.2); } if (of === 'drink') { Y.bits(n(26), x, y, U, V, BIT.drink!); Y.burst('wet', n(22), x, y, U, V, 5, 0.07, 0.9); } if (of === 'pills') { Y.bits(n(40), x, y, U, V, BIT.pills!); Y.burst('glass', n(10), x, y, U, V, 4, 0.08, 1); }
    if (of === 'green') Y.bits(n(16), x, q.y1 - 0.4, U, V, BIT.green!);
    const l = of === 'paper' ? n(18) : of === 'cash' ? n(30) : of === 'soft' ? n(16) : of === 'cloth' ? n(9) : of === 'green' ? n(10) : 0; for (let i = 0; i < l; i++) this.leaf(of, x + rnd(-w, w) * 0.4, rnd(q.y0 + 0.1, q.y1 - 0.1), U * rnd(0.6, 1.5) + rnd(-3, 3), V * rnd(0.6, 1.3) - rnd(0.5, 4)); if (of === 'cash') Y.burst('spark', n(10), x, y, U, V, 5, 0.05, 0.5);
    if (q.k === 'tank' && done) at(() => { for (let i = 0; i < 4; i++) { const t = new Trace(), X = (x + rnd(-0.5, 0.5)) * S, Y = (y - 0.2 + rnd(-0.2, 0.2)) * S, c = FISH[i % 3], f = i % 2 ? 1 : -1; t.ellipse(X, Y, 0.13 * S, 0.075 * S).fill(c); t.poly([X - f * 0.1 * S, Y, X - f * 0.21 * S, Y - 0.08 * S, X - f * 0.21 * S, Y + 0.08 * S]).fill(c); t.circle(X + f * 0.07 * S, Y - 0.015 * S, 0.018 * S).fill(0x10131f); const s = t.shapes; this.fling({ s, x0: X - 0.21 * S, x1: X + 0.21 * S, y0: Y - 0.08 * S, y1: Y + 0.08 * S }, q.i, 'water', vx * 0.8, vy - 2, false, { fish: true }); } });
    const s = q.k === 'piano' ? 'piano' : q.k === 'drum' ? 'drum' : { wood: 'splinter', glass: 'glass', china: 'crockery', metal: 'clang', paper: 'pages', soft: 'flump', cloth: 'flump', spark: 'fizz', water: 'slosh', drink: 'bottles', green: 'crockery', stone: 'rubble', cash: 'jingle', pills: 'rattle' }[of]; this.noise(s, done ? 1 : 0.5); if (q.does === 'music' && done) this.noise('scratch', 1);
  }
  private leaf(of: Stuff, x: number, y: number, vx: number, vy: number) {
    let o: Leaf | undefined; if (this.leaves.length >= 170) { const i = this.leaves.findIndex((q) => q.still); o = this.leaves.splice(i < 0 ? 0 : i, 1)[0]; } const s = o?.s ?? new Sprite(); s.anchor.set(0.5); if (!o) this.drift.addChild(s); s.alpha = 1;
    const [tx, w, h, col] = of === 'cash' ? [note(), 0.21, 0.1, any([0x8fc79a, 0xa9d8a0, 0xd9a0b8, 0x9fc4e0])] : of === 'soft' ? [feather(), 0.17, 0.065, any([0xffffff, 0xf4ede4, 0xe6eaf4])] : of === 'green' ? [leafy(), 0.2, 0.09, any([0x3f7a58, 0x55935f, 0x7fae5a])] : of === 'cloth' ? [Texture.WHITE, rnd(0.2, 0.34), rnd(0.16, 0.26), any(RAG)] : [page(), 0.15, 0.2, any([0xffffff, 0xf4f1e8, 0xf2e3a8, 0xcfe0f4])];
    s.texture = tx; s.tint = col; this.leaves.push({ s, x, y, vx, vy, p: Math.random() * 6.3, v: rnd(3, 7), w, h, t: 0, floor: this.yard.floor(x, y), still: false });
  }
  /** A light goes. */
  private pop(b: Bulb & { l: Shape[]; seen: number }, vx: number, vy: number, quiet: boolean) {
    b.seen = 1; b.on.visible = false; for (const q of b.beams) q.visible = false; if (b.air) { if (!quiet) { this.yard.burst('glass', 14, b.x, b.y + 0.5, vx * 0.3, 0, 3, 0.07, 1); this.noise('bulb', 1); } return; } b.wire.visible = false;
    const L = lamp(b.style), low = b.l.filter((s) => (s.y0 + s.y1) / 2 / S > b.y + 0.12 || wide(s) > 0.2), wiry = L.wide && b.style !== 'marble' && b.style !== 'great' && b.style !== 'dining';
    if (wiry && low.length) { // still hanging on by one end
      const root = new Container(), g = again(b.l, new Graphics()), x = b.x - 0.55; g.pivot.set(x * S, (b.y + 0.22) * S); root.addChild(new Graphics().rect(-1, 0, 2, 0.24 * S).fill(0x1a1420), g); g.position.set(0, 0.22 * S); root.position.set(x * S, b.y * S); this.root.addChild(root); this.stubs.push({ g: root, x: b.x + 0.1, y: b.y + 1.1, t: quiet ? 9 : 0, a: rnd(0.8, 1.15), long: 1, next: 0.2 });
    } else {
      const root = new Container(), c = new Graphics().moveTo(0, 0).quadraticCurveTo(3, 0.18 * S, -1, 0.34 * S).stroke({ width: 2, color: 0x1a1420 }).moveTo(-1, 0.34 * S).lineTo(-5, 0.41 * S).moveTo(-1, 0.34 * S).lineTo(3, 0.42 * S).stroke({ width: 1.5, color: 0xc98a4a }); root.addChild(c); root.position.set(b.x * S, b.y * S); this.root.addChild(root); this.stubs.push({ g: root, x: b.x, y: b.y + 0.4, t: quiet ? 9 : 0, a: 0, long: 0, next: 0.25 });
      if (low.length) { const p: Part = { s: low, x0: Math.min(...low.map((s) => s.x0)), y0: Math.min(...low.map((s) => s.y0)), x1: Math.max(...low.map((s) => s.x1)), y1: Math.max(...low.map((s) => s.y1)) }; this.fling(p, -1, 'glass', vx * 0.25, 0, quiet, { heavy: b.style === 'marble' || b.style === 'great' || b.style === 'dining' }); }
    }
    if (!quiet) { this.yard.burst('glass', 18, b.x, b.y + 0.5, vx * 0.3, 0, 3.4, 0.07, 1.1); this.yard.burst('spark', 16, b.x, b.y + 0.4, vx * 0.2, 0, 4, 0.05, 0.6); this.noise('bulb', 1); }
  }
  /** Off the wall. */
  private drop(d: Wreck['decos'][0], vx: number, vy: number) { if (!d.g.visible) return; d.g.visible = false; const l = d.l; if (!l.length) return; this.fling({ s: l, x0: Math.min(...l.map((s) => s.x0)), y0: Math.min(...l.map((s) => s.y0)), x1: Math.max(...l.map((s) => s.x1)), y1: Math.max(...l.map((s) => s.y1)) }, -2, 'wood', vx, vy, false); }
  /** Never more than a phone can carry. The oldest small ones go first. */
  private trim() { while (this.pieces.length > 230) { let k = -1, a = 1e9; for (let i = 0; i < 90; i++) { const v = this.pieces[i].w * this.pieces[i].h; if (v < a) { a = v; k = i; } } this.pieces[k].g.destroy({ children: true }); this.pieces.splice(k, 1); } }
  // ---------------------------------------------------------------- things happening
  event(w: World, e: Ev) {
    this.tab = joined(w.titles, 'ball'); if (e.k === 'wreck') {
      const p = this.of(e.i); if (p) { this.hit(p, w.harm[e.i] ?? 0, e.vx, e.vy, false, e.x - p.q.x, e.y - (p.q.y0 + p.q.y1) / 2); if (e.done) { this.bill(p.q.cost, e.x, p.q.y0); if (p.q.hp > 1) for (const d of this.decos) if (d.x0 < p.q.x1 + 0.3 && d.x1 > p.q.x0 - 0.3 && d.y0 < p.q.y1 && d.y1 > p.q.y0 - 0.5 && Math.random() < 0.35) this.drop(d, e.vx * 0.3, -1); } return; }
      const b = this.lampOf(e.i); if (b && !b.seen) { this.pop(b, e.vx, e.vy, false); if (this.sumT > 0) this.bill(85, e.x, b.y + 0.6); } return;
    }
    if (e.k === 'glass') { if (this.sumT > 0) this.bill(380, e.x, e.y - 0.8); return; }
    if (e.k === 'shot' || (e.k === 'beam' && e.what === 'laser')) { const dx = e.x2 - e.x, dy = e.y2 - e.y; for (const d of this.decos) if (d.g.visible) { const X = (d.x0 + d.x1) / 2, k = Math.abs(dx) > 0.01 ? (X - e.x) / dx : -1; if (k > 0 && k < 1 && Math.abs(e.y + dy * k - (d.y0 + d.y1) / 2) < (d.y1 - d.y0) / 2 + 0.05 && Math.random() < 0.6) { this.drop(d, Math.sign(dx) * 1.5, -1); this.yard.burst('dust', 3, X, (d.y0 + d.y1) / 2, 0, 0, 2, 0.08, 0.3); break; } } return; }
    if (e.k !== 'fx') return; const { name: n, x, y } = e, v = e.v ?? 0;
    if (n === 'smash') this.bill(4200, x, y - 0.6); if (n === 'burst' && this.sumT > 0) this.bill(220, x, y - 0.8);
    const R = n === 'boom' || n === 'melt' ? (v || 3.8) * 1.15 : n === 'slam' || n === 'holed' ? 3.6 : n === 'blast' ? 5 : n === 'roar' ? v * 0.8 : n === 'smash' || n === 'grow' || n === 'crash' ? 2.6 : n === 'stomp' ? 1.7 : n === 'huff' ? 7 : 0; if (R) this.jolt(x, y, R, n === 'stomp' ? 2.4 : n === 'roar' ? 2.5 : n === 'boom' || n === 'melt' ? 8 : 5, n === 'huff' ? v : 0, n === 'blast' ? v : NaN);
    if (n === 'holed') { const [a, b] = w.hole?.out ?? [0, -1], m = Math.hypot(a, b) || 1; for (const o of this.lost) { o.x = x + rnd(-0.2, 0.2); o.y = y + rnd(-0.2, 0.2); const s = rnd(8, 16); o.vx = (a / m) * s + rnd(-3, 3); o.vy = (b / m) * s + rnd(-3, 3); o.still = false; o.t = o.age = 0; o.hits = 0; o.fx = 1e9; o.vr = rnd(-12, 12); o.g.scale.set(1); this.live.addChild(o.g); this.pieces.push(o); } this.lost = []; }
  }
  /** Everything loose jumps, and some of what's on the walls comes down. `side`: only that way; `aim`: only roughly in that direction. */
  private jolt(x: number, y: number, R: number, v: number, side = 0, aim = NaN) {
    const ok = (X: number, Y: number) => { const d = Math.hypot(X - x, Y - y); if (d > R || (side && (X - x) * side < 0)) return 0; if (!Number.isNaN(aim)) { const a = Math.atan2(Y - y, X - x) - aim; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.7 && d > 0.8) return 0; } return 1 - d / R + 0.25; };
    for (const o of this.pieces) { const k = ok(o.x, o.y); if (!k) continue; const s = clamp(0.4 / Math.max(o.w, o.h), 0.35, 1.3) * k; if (o.still) { o.still = false; this.live.addChild(o.g); } o.hits = 0; o.t = 0; o.vx += (side || Math.sign(o.x - x) || 1) * v * s * rnd(0.5, 1.1); o.vy -= v * s * rnd(0.5, 1); o.vr += rnd(-6, 6) * s; }
    for (const l of this.leaves) { const k = ok(l.x, l.y); if (!k) continue; l.still = false; l.t = 0; l.vx += (side || Math.sign(l.x - x) || 1) * v * k * rnd(0.6, 1.5); l.vy -= v * k * rnd(0.4, 1.2); }
    if (v > 2.4) for (const d of this.decos) if (d.g.visible) { const X = (d.x0 + d.x1) / 2, Y = (d.y0 + d.y1) / 2, k = ok(X, Y); if (k && Math.random() < k) this.drop(d, (side || Math.sign(X - x) || 1) * v * 0.35, -1); }
  }
  /** What that's come to. Only a Wrecking Ball wants to know. */ private tab = false;
  private bill(n: number, x: number, y: number) { if (!this.tab) return; if (this.sumT <= 0) { this.sum = 0; this.sumX = x; this.sumY = y - 0.5; } this.sum += n; this.sumT = 1.7; this.sumK = 1; this.sumX += (x - this.sumX) * 0.5; this.sumY += (y - 0.5 - this.sumY) * 0.5; this.queue = 1; }
  private counter(dt: number) {
    if (this.sumT <= 0) return; this.sumT -= dt; this.sumK *= Math.exp(-dt * 9); if (!this.label) { this.label = new Text({ text: '', style: { fontFamily: 'Anton', fontSize: 40, fill: 0xffffff, stroke: { color: 0x0b1022, width: 7, join: 'round' }, letterSpacing: 1 }, resolution: 1.5 }); this.label.anchor.set(0.5, 1); this.top.addChild(this.label); }
    const t = this.label; t.visible = this.sumT > 0; if (this.queue) { this.queue = 0; t.text = pounds(this.sum); t.tint = this.sum >= 100000 ? 0xff8a5c : this.sum >= 10000 ? 0xffd34d : 0xfff3cf; } const k = clamp(0.3 + Math.log10(Math.max(10, this.sum)) * 0.1, 0.45, 1); t.scale.set(k * (1 + this.sumK * 0.35)); t.rotation = this.sumK * 0.05 * (Math.floor(this.sum) % 2 ? 1 : -1); t.position.set(this.sumX * S, (this.sumY - (1.7 - this.sumT) * 0.12) * S); t.alpha = clamp(this.sumT / 0.35, 0, 1);
  }
  // ---------------------------------------------------------------- every frame
  /** `own`: his clock; `pace`: how fast everybody else's goes. */
  draw(w: World, own: number, pace: number) {
    this.noises = 0; if (w.lv !== this.lv) { this.lv = w.lv; for (const o of this.pieces) if (o.still && this.land(w, o.x, o.y - 0.05) > o.floor + 0.1) { o.still = false; o.fx = 1e9; o.hits = 0; this.live.addChild(o.g); } for (const l of this.leaves) if (l.still) { l.floor = this.yard.floor(l.x, l.y - 0.05); l.still = l.y > l.floor - 0.1; } }
    this.soar(w); this.sync(w); const dt = own * pace; this.time += dt; const hole = w.hole && !w.hole.out ? w.hole : null, a = w.adrift, sweep = this.yard.sweep();
    // off the floor, for a bit
    const up = a ? hovering(w) : [], mad = possessed(w); for (const p of this.props) { const wild = mad.includes(p.q.i), on = wild || up.includes(p.q); if (on || p.up > 0) { const H = p.q.y1 - p.q.y0, to = !on ? 0 : p.q.y1 < p.q.y - 0.3 ? 0.2 : wild ? clamp(p.q.hp > 4 ? 0.16 : 0.45 + pick(p.q.x, p.q.y, 5) * 0.75, 0.08, Math.max(0.1, 2.9 - H)) : 0.85 + pick(p.q.x, p.q.y, 5) * 0.5, was = p.up; p.up = on ? p.up + (to - p.up) * (1 - Math.exp(-dt * (wild ? 4.5 : 1.7))) : Math.max(0, p.up - dt * 9); if (!on && p.up <= 0 && was > 0) { this.noise('thunk', 0.5); this.yard.burst('dust', 4, p.q.x, p.q.y1 - 0.05, 0, -0.5, 2.6, 0.12, 0.4); } p.spin = wild ? (Math.sin(this.time * 4.3 + p.q.i * 2) * 0.13 + Math.sin(this.time * 29 + p.q.i) * 0.018) * Math.min(1, p.up * 2.5) / Math.max(1, (p.q.x1 - p.q.x0) * 0.8) : p.up <= 0 ? 0 : Math.sin(this.time * 0.9 + p.q.i) * 0.16 * Math.min(1, p.up); this.place(p); } else if (p.v || p.a !== p.to) { p.v += (-150 * (p.a - p.to) - 11 * p.v) * dt; p.a += p.v * dt; if (Math.abs(p.v) < 0.004 && Math.abs(p.a - p.to) < 0.002) { p.v = 0; p.a = p.to; } this.place(p); } }
    for (const p of this.props) if (p.motor && p.seen && p.seen < p.q.hp) p.motor.alpha = w.wail.some((q) => Math.abs(q.x - p.q.x) < 0.1) ? 0.86 + (Math.floor(w.tick / 18) % 2) * 0.14 : 1;
    for (const o of this.pieces) {
      if (o.still) { if (!(a && Math.hypot(o.x - a.x, o.y - a.y) < a.R) && !(hole && Math.hypot(o.x - hole.x, o.y - hole.y) < 5)) continue; o.still = false; o.hits = 0; this.live.addChild(o.g); }
      o.age += own; const d = Math.min(0.04, o.age < 0.09 ? own : dt); if (d <= 0) continue; o.t += d;
      if (hole) { const X = hole.x - o.x, Y = hole.y - o.y, m = Math.hypot(X, Y); if (m < 0.4) { o.g.removeFromParent(); this.lost.push(o); o.w = -Math.abs(o.w); continue; } if (m < 6) { const f = 60 / (m + 0.5); o.vx += (X / m) * f * d + (-Y / m) * f * 0.4 * d; o.vy += (Y / m) * f * d + (X / m) * f * 0.4 * d; o.vx *= Math.exp(-d * 2); o.vy *= Math.exp(-d * 2); o.g.scale.set(clamp(m / 1.2, 0.25, 1)); } else o.vy += 20 * d; }
      else if (a && Math.hypot(o.x - a.x, o.y - a.y) < a.R + 1) { o.vy += (-0.9 - o.vy) * (1 - Math.exp(-d * 2.4)); o.vx *= Math.exp(-d * 1.4); o.vr *= Math.exp(-d * 0.8); if (this.yard.solid(o.x, o.y - 0.3)) o.vy = Math.max(o.vy, 0); } else o.vy += 20 * d;
      const X = o.x + o.vx * d; if (Math.abs(o.vx) > 0.05 && this.stop(w, o.x, X + Math.sign(o.vx) * Math.min(o.w, o.h) * 0.4, o.y)) { if (Math.abs(o.vx) > 5) this.noise('thunk', 0.4); o.vx *= -0.3; o.vr *= -0.5; } else o.x = X;
      if (o.vy < 0 && this.yard.solid(o.x, o.y - Math.min(o.w, o.h) * 0.4 + o.vy * d)) o.vy *= -0.2; else o.y += o.vy * d; o.r += o.vr * d;
      if (Math.abs(o.x - o.fx) > 0.12 || o.fx > 1e8) { o.floor = this.land(w, o.x, o.y - 0.05); o.fx = o.x; }
      const deep = this.deep(o); if (this.yard.water(o.x, o.floor) && o.y > o.floor - 0.05) { if (o.vy > 2) { this.yard.burst('wet', 8, o.x, o.floor, 0, -2.6, 1.8, 0.06, 0.5); } o.vy = Math.min(o.vy, 0.9); o.vx *= Math.exp(-d * 4); o.g.alpha = clamp(1 - (o.y - o.floor) / 1.4, 0, 1); if (o.g.alpha <= 0) o.w = -Math.abs(o.w); }
      else if (o.y > o.floor - deep) {
        o.y = o.floor - deep; if (sweep && o.floor > 1) { o.x -= sweep * d; o.vr = -Math.sign(sweep) * 9; if (Math.abs(o.x - w.hero.x) > 30) o.w = -Math.abs(o.w); }
        const hard = o.vy; if (hard > 3.2 && o.hits < 2) { if (o.heavy) { this.yard.burst('dust', 3, o.x, o.floor - 0.05, 0, -0.5, 2.4, 0.14, 0.4); this.noise(o.of === 'metal' || o.of === 'spark' ? 'clank' : o.of === 'glass' ? 'glass' : 'thunk', clamp(hard / 14, 0.2, 1)); } o.hits++; }
        o.vy = hard > 1.6 ? -hard * (o.of === 'metal' ? 0.34 : 0.24) : 0; o.vx *= o.round ? Math.exp(-d * 0.9) : hard > 1.6 ? 0.62 : Math.exp(-d * 9); if (o.round) o.vr = o.vx / (o.w / 2); if (hard > 1.6) o.vr = o.vr * 0.4 + o.vx * 0.5;
        if (o.fish && o.t < 9) { if (Math.random() < d * 3.4 * (1 - o.t / 10)) { o.vy = -rnd(1.6, 3.2); o.vx = rnd(-0.9, 0.9); o.vr = rnd(-9, 9); } }
        else { const q = o.w > o.h * 1.5 ? Math.round(o.r / Math.PI) * Math.PI : o.h > o.w * 1.5 ? (Math.round(o.r / Math.PI - 0.5) + 0.5) * Math.PI : Math.round(o.r / 1.5708) * 1.5708, f = q - o.r; if (hard <= 1.6) { o.vr = 0; o.r += f * (1 - Math.exp(-d * 15)); } if (Math.abs(o.vx) < 0.3 && Math.abs(f) < 0.03 && !o.vy && !sweep) { o.r = q; o.y = o.floor - this.deep(o); this.settle(o); continue; } }
      }
      if (o.y > 60) o.w = -Math.abs(o.w); o.g.position.set(o.x * S, o.y * S); o.g.rotation = o.r;
    }
    if (this.pieces.some((o) => o.w < 0)) { const gone = new Set(this.lost); this.pieces = this.pieces.filter((o) => { if (o.w > 0) return true; o.w = -o.w; if (!gone.has(o)) o.g.destroy({ children: true }); return false; }); }
    for (const l of this.leaves) {
      if (l.still) continue; l.t += dt; const drag = l.t < 0.5 ? 2.2 + l.t * 14 : 9; if (a && Math.hypot(l.x - a.x, l.y - a.y) < a.R) l.vy += (-0.7 - l.vy) * (1 - Math.exp(-dt * 2)); else l.vy += 14 * dt; l.vx *= Math.exp(-dt * drag * 0.7); l.vy *= Math.exp(-dt * drag); const X = l.x + (l.vx + Math.cos(l.p + l.t * l.v) * 0.7) * dt; if (this.stop(w, l.x, X, l.y)) l.vx *= -0.3; else { if (Math.abs(X - l.x) > 0.02 || l.t < 0.1) l.floor = this.land(w, X, l.y - 0.05); l.x = X; } l.y += l.vy * dt;
      if (l.y > l.floor - 0.03) { l.y = l.floor - 0.03; if (sweep && l.floor > 1) l.x -= sweep * dt; else l.still = true; } const c = l.still ? 0.22 : Math.cos(l.p + l.t * l.v * 1.3), s = l.s; s.width = l.w * S; s.height = Math.max(0.12, Math.abs(c)) * l.h * S; s.rotation = l.still ? 0 : Math.sin(l.p + l.t * l.v) * 0.7; s.position.set(l.x * S, l.y * S);
    }
    for (const q of this.stubs) { q.t += dt; const k = Math.exp(-q.t * 1.1); if (q.long) q.g.rotation = 0; const g = q.g.children[q.long ? 1 : 0]; if (g) g.rotation = q.long ? q.a * (1 - Math.exp(-q.t * 7) * Math.cos(q.t * 9)) : Math.sin(q.t * 7) * 0.5 * k; if (q.t < 9 && (q.next -= dt) < 0) { q.next = rnd(0.5, 2.2) * (1 + q.t * 0.3); this.yard.burst('spark', 7, q.x, q.y, 0, 0.5, 2.6, 0.04, 0.5); this.noise('zapped', 0.4); } }
    this.counter(own);
  }
  destroy() { for (const o of this.lost) o.g.destroy({ children: true }); this.lost = []; }
}
