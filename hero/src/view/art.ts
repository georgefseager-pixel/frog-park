import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { steel } from '../sim/sim';
import type { Level, Room, Rect } from '../sim/level';
import { PAINT, S, SKIN } from './scale';
import { crest, OPEN, outer, tops, walled } from '../sim/level';
import { BLACK, CLEAR } from '../sim/woes';
import { lamp } from './decor';
import { Draw } from './furniture';
import type { Bulb } from './wreck';
export { S, beamTex };
export const C = { ink: 0x070b18, slab: 0x0d1426, edge: 0x24345c, mint: 0x2ff3d0, danger: 0xff3b4e, warn: 0xffc24a, paper: 0xf1ead9 };

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Texture {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); return Texture.from(c);
}
const once = (f: () => Texture) => { let t: Texture | null = null; return () => (t ??= f()); };
export const glowTex = once(() => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
/** Worked out a dot at a time, so there's no hard edge to go jagged when it's blown up. */
const softTex = (w: number, h: number, f: (x: number, y: number) => number) => once(() => canvasTex(w, h, (c) => { const q = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; q.data[o] = q.data[o + 1] = q.data[o + 2] = 255; q.data[o + 3] = 255 * Math.max(0, Math.min(1, f((x + 0.5) / w, (y + 0.5) / h))); } c.putImageData(q, 0, 0); }));
const smooth = (a: number, b: number, v: number) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const beam = (top: number, k: number) => softTex(160, 128, (x, y) => { const half = top + (0.46 - top) * y, e = 0.02 + 0.05 * y; return k * (1 - y) * smooth(0, 0.09, y) * smooth(half + e, half - e, Math.abs(x - 0.5)); }), beamTex = beam(0.1, 0.75), wideTex = beam(0.2, 0.6);
/** Nothing at the top, thick at the bottom. */
const spillTex = softTex(128, 96, (x, y) => { const t = 0.16 - 0.14 * x, b = 0.72 + 0.26 * x, e = 0.02 + 0.05 * x; return 0.55 * (1 - x) * smooth(t - e, t + e, y) * smooth(b + e, b - e, y); });

/** Black, with a hole in the middle: 84 m of it, most of it for wrapping round. */
export const holeTex = softTex(1024, 1024, (x, y) => { const d = Math.hypot(x - 0.5, y - 0.5) * 84; return d > 9 ? 1 : smooth(CLEAR, BLACK, d); });

const PAL: Record<string, [number, number, number]> = { // wall, wainscot, detail
  lobby: [0xb9793f, 0x8a5230, 0xd79a55], store: [0x8b8069, 0x6c6250, 0xa39678], bay: [0x7f8a7a, 0x5f6a5e, 0xa3ad98], office: [0xc79a5b, 0x9a7040, 0xe0b878],
  gallery: [0xd3b48a, 0xab8a63, 0xefd6ae], bed: [0xa5647a, 0x7c4860, 0xc58496], pent: [0xc9824c, 0x8f5331, 0xe6a869],
  great: [0x4c7480, 0x2f505c, 0x6d98a2], marble: [0xcdbfa6, 0xa08a6c, 0xf0e6d2], steel: [0x77859a, 0x56637a, 0x9fadc2], kitchen: [0xd8c79c, 0x6f9a94, 0xf3ead0], tile: [0x9cc4c4, 0x6b9da0, 0xd2eaea], cold: [0x7fa3bf, 0x5a7d9c, 0xb6d3e6], server: [0x2f4268, 0x22304f, 0x4c679c],
  panel: [0x8a5536, 0x663a25, 0xb4794f], dining: [0x8f3340, 0x5d2230, 0xc05c62], library: [0x3f6650, 0x5b3423, 0x5f8a70], cave: [0x7a6458, 0x5a473f, 0x9a8272], nursery: [0xc9a7c4, 0x9f7f9f, 0xe6cbe2], sand: [0xd9b778, 0xb08a4c, 0xf0d9a4], club: [0x43265f, 0x2c1842, 0x6d3f96], ward: [0xbfdcd3, 0x7fb3a6, 0xe4f3ee],
  brick: [0x9c5a48, 0x74402f, 0xc27a62], gym: [0x6f7f9c, 0x3f4f78, 0x9db0d0], diner: [0xe0a088, 0x4f8f94, 0xf4cdb4], jungle: [0x4f7f62, 0x2f5a48, 0x84b088], deep: [0x2f5f8a, 0x1f4068, 0x5a94bc], jazz: [0x6a3a4a, 0x40222e, 0xa0606a], casino: [0x8a2f3a, 0x5a1c28, 0xd9a24a],
  rave: [0x2f3a3f, 0x1f272c, 0x55686c], retro: [0x7a3f8a, 0x4a2660, 0xe0924a], white: [0xdfe3ea, 0xb4bcca, 0xffffff], chapel: [0x8f8aa8, 0x645f80, 0xbab4d4],
  raw: [0x59617a, 0x454c63, 0x79829c], deck: [0x31466e, 0x25365a, 0x5a70ac], yard: [0x31466e, 0x25365a, 0x5a70ac], midway: [0x4a3a6e, 0x382b58, 0x7a62a8], wagon: [0x31466e, 0x25365a, 0x5a70ac], coach: [0x7c4a3a, 0x54302a, 0xb0745a], container: [0x3f7060, 0x2f564a, 0x5c9482], tent: [0xb8434f, 0x8f2f3c, 0xe0cba0],
  arch: [0x8f5f4c, 0x6e4437, 0xb98468], loft: [0xa67c52, 0x7c5a3a, 0xcaa070],
  park: [0x24404a, 0x1d3440, 0x4a5c96],
  wing: [0xb8ab86, 0x4f7466, 0xd9cda6], stalls: [0x7a2430, 0x551722, 0xc99a4a], boards: [0x2b2a44, 0x1f1e34, 0x43416a], flies: [0x4a4358, 0x352f42, 0x6a6280],
};
const mix = (a: number, b: number, k: number) => { const f = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s; return f(16) | f(8) | f(0); };
const SKY: [number, number][] = [[0, 0x060a1a], [0.5, 0x101c3d], [0.82, 0x25356a], [1, 0x46508a]];
/** Night, from the top down. `fog`: what the town does to it, 0 to 1 of the way. */
const night = (fog: (col: number, at: number) => number) => canvasTex(8, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); for (let i = 0; i <= 36; i++) { const t = i / 36, k = Math.max(1, SKY.findIndex(([a]) => a >= t)), [a, p] = SKY[k - 1], [b, q] = SKY[k]; g.addColorStop(t, '#' + fog(mix(p, q, (t - a) / (b - a)), t).toString(16).padStart(6, '0')); } c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
export const skyTex = once(() => night((c) => c));
/** Haze, thickest at the bottom: where it starts, how far down it goes, how much of it there is, and its colour. */
const HAZE: [number, number, number, number][] = [[-11, 13, 0.75, 0x3b4c8c], [-7, 9, 0.55, 0x26356e]];
/** What a colour looks like through it, that high up. `n`: how much of the town is in between. */
export const hazy = (col: number, y: number, n: number) => HAZE.slice(2 - n).reduce((c, [top, h, a, q]) => { const k = Math.min(1, Math.max(0, (y - top) / h)); return mix(c, q, a * k * k * (3 - 2 * k)); }, col);
export const townTex = once(() => night((c, t) => hazy(c, -34 + t * 36, 2)));
/** Night coming down over a stretch of open ground: thick at the bottom, nothing at the top, soft at both ends. */
const duskTex = once(() => canvasTex(128, 64, (c) => { const i = c.createImageData(128, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) { const a = Math.min(1, y / 26), b = Math.min(1, x / 12, (127 - x) / 12), s = (v: number) => v * v * (3 - 2 * v), q = (y * 128 + x) * 4; i.data[q] = 10; i.data[q + 1] = 16; i.data[q + 2] = 36; i.data[q + 3] = 255 * s(a) * s(b); } c.putImageData(i, 0, 0); }));
export interface RoomArt { room: Room; lit: Container; dark: Container; level: number; spill: Sprite[]; bulb: Container; lamps: Bulb[]; /** No walls: it never gets that dark. */ open: boolean }
/** That kind of wall, in the shade: the same colour, only deeper. */
export const inShade = (style: Room['style']) => [16, 8, 0].reduce((c, n) => { const v = (PAL[style][0] >> n) & 255; return c | (Math.round((v * v * 0.5) / 255) << n); }, 0);
/** What's behind a room, and in the gaps between it and the next: doorways, and the thickness of the floor. */
export const behind = (lv: Level): Rect[] => { const l = lv.rooms.filter((r) => !OPEN.has(r.style)); return l.map((r) => { const by = (d: number) => l.some((q) => q !== r && q.y0 < r.y1 - 0.2 && q.y1 > r.y0 + 0.2 && Math.abs(d < 0 ? r.x0 - q.x1 : q.x0 - r.x1) < 0.6); return { x0: r.x0 - (by(-1) ? 0.16 : 0), x1: r.x1 + (by(1) ? 0.16 : 0), y0: r.y0, y1: r.y1 < lv.building.y1 - 0.1 ? r.y1 + 0.32 : r.y1 }; }); };
/** The dark in a room stops at the floor, wherever that is. */
function shadeOf(lv: Level, r: Room): Graphics {
  const g = new Graphics(), a = r.x0 - 0.01, b = r.x1 + 0.01, l = r.style === 'stalls' ? lv.solids.filter((s) => s.k === 'ground' && s.x1 > a && s.x0 < b && s.y0 < r.y1 - 0.1 && s.y0 > r.y0) : [], X = [a, b, ...l.flatMap((s) => [s.x0, s.x1])].filter((x) => x >= a && x <= b).sort((p, q) => p - q);
  for (let i = 1; i < X.length; i++) if (X[i] - X[i - 1] > 0.001) { const m = (X[i] + X[i - 1]) / 2, y = Math.min(r.y1, ...l.filter((s) => s.x0 < m && s.x1 > m).map((s) => s.y0)); g.rect(X[i - 1] * S, r.y0 * S, (X[i] - X[i - 1]) * S, (y - r.y0) * S); } return g.fill(0x0a1024);
}
export function rooms(lv: Level): { back: Container; dark: Container; glow: Container; list: RoomArt[] } {
  const back = new Container(), dark = new Container(), glow = new Container(), list: RoomArt[] = [], gt = glowTex(), sp = spillTex(), gaps = new Graphics(); behind(lv).forEach((q) => { gaps.rect((q.x1 - 0.32) * S, q.y0 * S, 0.32 * S, (q.y1 - q.y0) * S).rect(q.x0 * S, q.y0 * S, 0.32 * S, (q.y1 - q.y0) * S).rect(q.x0 * S, (q.y1 - 0.34) * S, (q.x1 - q.x0) * S, 0.34 * S).fill(0x1d2a55); }); back.addChild(gaps);
  for (const r of lv.rooms) {
    const [wall, low, det] = PAL[r.style], w = r.x1 - r.x0, h = r.y1 - r.y0, g = new Graphics();
    const open = OPEN.has(r.style); if (!open) g.rect(r.x0 * S, r.y0 * S, w * S, h * S).fill(wall);
    if (open) { if (r.style === 'raw') { g.rect(r.x0 * S, r.y0 * S, w * S, h * S).fill({ color: low, alpha: 0.5 }); for (let x = 0.9; x < w - 0.5; x += 3.1) g.rect((r.x0 + x) * S, r.y0 * S, 0.4 * S, h * S).fill(wall).rect((r.x0 + x) * S, r.y0 * S, 0.06 * S, h * S).fill(det); g.rect(r.x0 * S, (r.y1 - 1) * S, w * S, 0.05 * S).rect(r.x0 * S, (r.y1 - 0.55) * S, w * S, 0.05 * S).fill({ color: 0xd79b2a, alpha: 0.7 }); } else if (r.style !== 'midway' && r.style !== 'yard' && r.style !== 'park') { for (let x = 0.1; x < w; x += 0.9) g.rect((r.x0 + x) * S, (r.y1 - 0.9) * S, 3, 0.9 * S).fill(det); g.rect(r.x0 * S, (r.y1 - 0.92) * S, w * S, 0.06 * S).fill(det); } }
    else if (r.style === 'coach') { g.rect(r.x0 * S, (r.y1 - 1.1) * S, w * S, 1.1 * S).fill(low).rect(r.x0 * S, (r.y1 - 1.14) * S, w * S, 0.06 * S).rect(r.x0 * S, (r.y0 + 0.36) * S, w * S, 0.05 * S).fill(0xc99a4e); }
    else if (r.style === 'container') for (let x = 0.1; x < w; x += 0.42) g.rect((r.x0 + x) * S, r.y0 * S, 0.2 * S, h * S).fill(low).rect((r.x0 + x) * S, r.y0 * S, 0.04 * S, h * S).fill(det);
    else if (r.style === 'tent') { const n = Math.round(w / 1.1); for (let i = 0; i < n; i += 2) g.rect((r.x0 + (i * w) / n) * S, r.y0 * S, (w / n) * S, h * S).fill(det); g.rect(r.x0 * S, (r.y1 - 0.5) * S, w * S, 0.5 * S).fill(0x3f5fa0); }
    else if (r.style === 'tile' || r.style === 'kitchen' || r.style === 'cold') { const q = r.style === 'kitchen' ? 1.5 : h; if (q < h) g.rect(r.x0 * S, (r.y1 - q) * S, w * S, q * S).fill(low); for (let y = h - q; y < h; y += 0.3) g.rect(r.x0 * S, (r.y0 + y) * S, w * S, 1.5).fill({ color: det, alpha: 0.5 }); for (let x = 0; x < w; x += 0.3) g.rect((r.x0 + x) * S, (r.y1 - q) * S, 1.5, q * S).fill({ color: det, alpha: 0.5 }); }
    else if (r.style === 'marble' || r.style === 'great') { for (let x = 1.1; x < w - 0.3; x += 2.2) { g.rect((r.x0 + x) * S, r.y0 * S, 0.42 * S, h * S).fill(det); g.rect((r.x0 + x + 0.1) * S, r.y0 * S, 0.05 * S, h * S).fill(low, 0.4); g.rect((r.x0 + x + 0.27) * S, r.y0 * S, 0.05 * S, h * S).fill(low, 0.4); g.rect((r.x0 + x - 0.1) * S, (r.y0 + 0.25) * S, 0.62 * S, 0.16 * S).fill(low); g.rect((r.x0 + x - 0.1) * S, (r.y1 - 0.2) * S, 0.62 * S, 0.2 * S).fill(low); } g.rect(r.x0 * S, (r.y1 - 0.08) * S, w * S, 0.08 * S).fill(low); }
    else if (r.style === 'steel' || r.style === 'server') { for (let x = 0, k = 0; x < w; x += 1.4, k++) for (let y = 0; y < h; y += 1.05) { g.rect((r.x0 + x) * S, (r.y0 + y) * S, Math.min(1.36, w - x) * S, 1.01 * S).fill({ color: k % 2 ? det : low, alpha: 0.28 }); if (x + 1.3 < w) g.circle((r.x0 + x + 0.1) * S, (r.y0 + y + 0.1) * S, 2).circle((r.x0 + x + 1.26) * S, (r.y0 + y + 0.1) * S, 2).fill({ color: det, alpha: 0.8 }); } if (r.style === 'server') g.rect(r.x0 * S, (r.y1 - 0.1) * S, w * S, 0.05 * S).fill(0x52e0ff); }
    else if (r.style === 'panel' || r.style === 'library') { for (let x = 0.12; x < w - 0.5; x += 1.05) for (const [a, b] of [[0.45, h - 1.75], [h - 1.1, 0.85]]) g.rect((r.x0 + x) * S, (r.y0 + a) * S, Math.min(0.9, w - x - 0.1) * S, b * S).fill({ color: low, alpha: 0.55 }).rect((r.x0 + x + 0.05) * S, (r.y0 + a + 0.05) * S, Math.min(0.8, w - x - 0.2) * S, 2).fill({ color: det, alpha: 0.6 }); g.rect(r.x0 * S, (r.y1 - 1.22) * S, w * S, 0.07 * S).fill(det); }
    else if (r.style === 'dining') { for (let y = 0.3, k = 0; y < h - 1; y += 0.5, k++) for (let x = 0.3 + (k % 2) * 0.35; x < w; x += 0.7) g.poly([(r.x0 + x) * S, (r.y0 + y - 0.17) * S, (r.x0 + x + 0.11) * S, (r.y0 + y) * S, (r.x0 + x) * S, (r.y0 + y + 0.17) * S, (r.x0 + x - 0.11) * S, (r.y0 + y) * S]).fill({ color: det, alpha: 0.4 }); g.rect(r.x0 * S, (r.y1 - 0.95) * S, w * S, 0.95 * S).fill(low); g.rect(r.x0 * S, (r.y1 - 1) * S, w * S, 0.07 * S).fill(0xe9c476); }
    else if (r.style === 'cave' || r.style === 'sand') { for (let y = 0, k = 0; y < h; y += 0.5, k++) for (let x = (k % 2) * -0.45; x < w; x += 0.9) { const a = Math.max(0, x), b = Math.min(w, x + 0.86); if (b > a) g.roundRect((r.x0 + a) * S, (r.y0 + y) * S, (b - a) * S, Math.min(0.46, h - y) * S, r.style === 'cave' ? 8 : 1).fill({ color: (k * 3 + Math.round(x * 2)) % 3 ? low : det, alpha: 0.3 }); } if (r.style === 'sand') for (let x = 0.5; x < w - 0.4; x += 0.55) { const k = Math.round(x * 20) % 4, X = (r.x0 + x) * S, Y = (r.y0 + 0.95) * S; if (k === 0) g.circle(X, Y, 6).stroke({ width: 2, color: 0x8f4a2c }); else if (k === 1) g.poly([X - 6, Y + 6, X, Y - 7, X + 6, Y + 6]).fill(0x2f6fa0); else if (k === 2) g.ellipse(X, Y, 8, 4).stroke({ width: 2, color: 0x2f6fa0 }).circle(X, Y, 2).fill(0x8f4a2c); else g.rect(X - 2, Y - 7, 4, 14).rect(X - 6, Y - 4, 12, 3).fill(0x8f4a2c); } }
    else if (r.style === 'nursery') { for (let y = 0.35, k = 0; y < h - 0.6; y += 0.55, k++) for (let x = 0.35 + (k % 2) * 0.45; x < w - 0.1; x += 0.9) g.circle((r.x0 + x) * S, (r.y0 + y) * S, 0.09 * S).fill({ color: det, alpha: 0.8 }); g.rect(r.x0 * S, (r.y1 - 0.55) * S, w * S, 0.55 * S).fill(low); }
    else if (r.style === 'club') { for (let x = 0.3, k = 0; x < w; x += 0.6, k++) g.rect((r.x0 + x) * S, r.y0 * S, 0.3 * S, h * S).fill({ color: det, alpha: 0.18 + (k % 3) * 0.08 }); for (let x = 0, k = 0; x < w; x += 0.8, k++) g.rect((r.x0 + x) * S, (r.y1 - 0.14) * S, Math.min(0.76, w - x) * S, 0.14 * S).fill([0xff5fc4, 0x52e0ff, 0xb06bff][k % 3]); g.rect(r.x0 * S, (r.y0 + 0.42) * S, w * S, 0.05 * S).fill(0xff5fc4); }
    else if (r.style === 'wing') for (let y = r.y1; y > r.y0 + 0.5; y -= 3.4) { const up = Math.max(r.y0, y - 3.1); for (let v = y - 1.3, k = 0; v > up; v -= 0.3, k++) { g.rect(r.x0 * S, v * S, w * S, 1).fill({ color: low, alpha: 0.35 }); for (let x = (k % 2) * 0.4; x < w; x += 0.8) g.rect((r.x0 + x) * S, (v - 0.3) * S, 1, Math.min(0.3, v - up) * S).fill({ color: low, alpha: 0.3 }); } g.rect(r.x0 * S, (y - 1.3) * S, w * S, 1.3 * S).fill(low).rect(r.x0 * S, (y - 1.36) * S, w * S, 0.09 * S).fill(0x2a2620); }
    else if (r.style === 'ward') { g.rect(r.x0 * S, (r.y1 - 1.15) * S, w * S, 1.15 * S).fill(low); g.rect(r.x0 * S, (r.y1 - 1.3) * S, w * S, 0.09 * S).fill(0xffffff); for (let x = 1.2; x < w - 0.6; x += 2.4) g.rect((r.x0 + x) * S, r.y0 * S, 0.03 * S, (h - 1.3) * S).fill({ color: low, alpha: 0.5 }); }
    else if (r.style === 'arch') { // the inside of a viaduct, whitewashed as far as somebody could reach
      for (let y = 0.25, k = 0; y < h; y += 0.26, k++) { g.rect(r.x0 * S, (r.y0 + y) * S, w * S, 1.5).fill({ color: low, alpha: 0.55 }); for (let x = (k % 2) * 0.35; x < w; x += 0.7) g.rect((r.x0 + x) * S, (r.y0 + y - 0.25) * S, 1.5, 0.26 * S).fill({ color: low, alpha: 0.45 }); }
      g.rect(r.x0 * S, (r.y1 - 2.7) * S, w * S, 2.7 * S).fill({ color: 0xd9cbb4, alpha: 0.55 }); for (let x = 0; x < w; x += 0.9) g.rect((r.x0 + x) * S, (r.y1 - 2.7 - (Math.sin(x * 5.3) + 1) * 0.07) * S, Math.min(0.9, w - x) * S, 0.16 * S).fill({ color: 0xd9cbb4, alpha: 0.4 });
      for (const q of [0.5]) { const X = (r.x0 + w * q) * S, R = w * 0.5; for (const [t, c, a] of [[0.34, low, 0.9], [0.06, det, 0.9]] as const) g.moveTo((r.x0 + 0.1) * S, (r.y0 + 2.5) * S).quadraticCurveTo(X, (r.y0 - 1.6) * S, (r.x1 - 0.1) * S, (r.y0 + 2.5) * S).stroke({ width: t * S, color: c, alpha: a }); void R; }
      g.rect(r.x0 * S, (r.y1 - 0.14) * S, w * S, 0.14 * S).fill({ color: 0x3a2a28, alpha: 0.5 });
    }
    else if (r.style === 'loft') { for (let y = 0.42, k = 0; y < h; y += 0.42, k++) { g.rect(r.x0 * S, (r.y0 + y) * S, w * S, 2).fill({ color: low, alpha: 0.8 }); for (let x = 1.1 + (k % 3) * 1.4; x < w; x += 4.2) g.rect((r.x0 + x) * S, (r.y0 + y - 0.42) * S, 2, 0.42 * S).fill({ color: low, alpha: 0.8 }).circle((r.x0 + x + 0.08) * S, (r.y0 + y - 0.2) * S, 1.6).circle((r.x0 + x - 0.08) * S, (r.y0 + y - 0.2) * S, 1.6).fill({ color: low, alpha: 0.9 }); } }
    else if (r.style === 'store' || r.style === 'bay') { for (let y = 0.25, k = 0; y < h; y += 0.28, k++) { g.rect(r.x0 * S, (r.y0 + y) * S, w * S, 1).fill({ color: low, alpha: 0.7 }); for (let x = (k % 2) * 0.35; x < w; x += 0.7) g.rect((r.x0 + x) * S, (r.y0 + y) * S, 1, 0.28 * S).fill({ color: low, alpha: 0.7 }); } }
    else { for (let x = 0.4; x < w; x += 0.8) g.rect((r.x0 + x) * S, r.y0 * S, 0.34 * S, h * S).fill({ color: det, alpha: 0.13 }); g.rect(r.x0 * S, (r.y1 - 0.95) * S, w * S, 0.95 * S).fill(low); g.rect(r.x0 * S, (r.y1 - 1) * S, w * S, 0.07 * S).fill(det); g.rect(r.x0 * S, (r.y1 - 0.12) * S, w * S, 0.12 * S).fill({ color: 0x2a1a18, alpha: 0.5 }); }
    if (!open) g.rect(r.x0 * S, r.y0 * S, w * S, 0.3 * S).fill({ color: 0x1a0f18, alpha: 0.22 }); if (r.style === 'midway') for (let x = 0.3, k = 0; x < w; x += 0.45, k++) g.circle((r.x0 + x) * S, (r.y0 + 0.5 + Math.abs(Math.sin(x * 0.9)) * 0.3) * S, 0.07 * S).fill([0xffd34d, 0xff5c5c, 0x4fd6ff, 0x7dff9a][k % 4]);
    back.addChild(g);
    // lamps
    const lit = new Container(), n = Math.max(1, Math.round(w / 4.4)), bulb = new Container(), lamps: Bulb[] = [];
    for (let i = 0; i < n; i++) {
      const x = r.x0 + (w * (i + 0.5)) / n; if (open && r.style !== 'raw') back.addChild(new Graphics().rect((x - 0.05) * S, (r.y0 + 0.35) * S, 0.1 * S, (h - 0.35) * S).fill(0x24345c)); const wire = new Graphics(), L = lamp(r.style), out = open && r.style !== 'raw'; if (out) wire.rect((x - 0.015) * S, (r.y0 + 0.3) * S, 0.03 * S, 0.05 * S).fill(0x1a1420).poly([(x - 0.3) * S, (r.y0 + 0.5) * S, (x - 0.1) * S, (r.y0 + 0.33) * S, (x + 0.1) * S, (r.y0 + 0.33) * S, (x + 0.3) * S, (r.y0 + 0.5) * S]).fill(0x241a2a); else L.off(new Draw(wire), x, r.y0); back.addChild(wire);
      const hue = r.style === 'club' ? [0xff5fc4, 0x52e0ff, 0xb06bff][i % 3] : r.style === 'server' || r.style === 'cold' || r.style === 'ward' || r.style === 'tile' || r.style === 'steel' ? 0xd8f0ff : 0; const on = new Graphics(); bulb.addChild(on); if (out) on.ellipse(x * S, (r.y0 + 0.51) * S, 0.2 * S, 0.05 * S).fill(hue || 0xfff3cf); else L.on(new Draw(on), x, r.y0, hue || 0xfff3cf);
      const b = new Sprite(!out && L.wide ? wideTex() : beamTex()); b.anchor.set(0.5, 0); b.position.set(x * S, (r.y0 + 0.5) * S); b.width = 4.4 * S; b.height = (h - 0.5) * S; b.tint = hue || 0xffd993; b.alpha = r.style === 'club' ? 0.8 : r.style === 'ward' || r.style === 'tile' ? 0.18 : hue ? 0.32 : L.soft ? 0.26 : 0.5; b.blendMode = 'add';
      const q = new Sprite(gt); q.anchor.set(0.5); q.position.set(x * S, (r.y0 + 0.6) * S); q.width = q.height = 3.6 * S; q.tint = hue || 0xffc56e; q.alpha = r.style === 'ward' || r.style === 'tile' ? 0.15 : hue && r.style !== 'club' ? 0.3 : 0.5; q.blendMode = 'add'; lit.addChild(b, q); lamps.push({ x, y: r.y0, style: r.style, wire, on, beams: [b, q], air: out });
    }
    const air = open && r.style !== 'raw'; if (!air) { const mask = new Graphics().rect(r.x0 * S, r.y0 * S, w * S, h * S).fill(0xffffff); lit.addChild(mask); lit.mask = mask; } glow.addChild(lit, bulb);
    if (open) { // somewhere for the switch to be: a fuse box on a pole, and a cable from it to every lamp
      const f = new Graphics(), X = r.sw * S, top = (r.y0 + (air ? 0.12 : 0)) * S, Y = (r.y1 - 1.32) * S, col = air ? 0x3b4d7c : 0x59617a; f.rect(X - 0.055 * S, top, 0.11 * S, (air ? h - 0.12 : h - 1.4) * S).fill(col).rect(X - 0.055 * S, top, 0.03 * S, (air ? h - 0.12 : h - 1.4) * S).fill(0x6b80b4); if (air) f.rect(X - 0.17 * S, r.y1 * S - 0.1 * S, 0.34 * S, 0.1 * S).fill(col);
      f.roundRect(X - 0.2 * S, Y - 0.29 * S, 0.4 * S, 0.54 * S, 4).fill(0x2a3658).roundRect(X - 0.165 * S, Y - 0.255 * S, 0.33 * S, 0.47 * S, 3).fill(0x4f629a).rect(X - 0.12 * S, Y + 0.13 * S, 0.24 * S, 0.04 * S).fill(0xffc24a);
      const l = [r.sw, ...Array.from({ length: n }, (_, i) => r.x0 + (w * (i + 0.5)) / n)].sort((a, b) => a - b); if (air) for (let i = 1; i < l.length; i++) { const a = l[i - 1] * S, b = l[i] * S, y = (r.y0 + 0.3) * S; f.moveTo(a, l[i - 1] === r.sw ? top + 4 : y).quadraticCurveTo((a + b) / 2, y + Math.min(0.5, (l[i] - l[i - 1]) * 0.1) * S, b, l[i] === r.sw ? top + 4 : y).stroke({ width: 2.5, color: 0x141c33 }); }
      back.addChild(f);
    }
    let d: Container; if (air) { const q = new Sprite(duskTex()); q.position.set((r.x0 - 0.5) * S, (r.y0 - 0.6) * S); q.width = (w + 1) * S; q.height = (h + 0.6) * S; d = q; } else d = shadeOf(lv, r); dark.addChild(d);
    const spill: Sprite[] = [];
    for (const p of lv.panes) if (!p.flat && p.y1 > r.y0 && p.y1 < r.y1 && (Math.abs(p.x1 - r.x0) < 0.4 || Math.abs(p.x0 - r.x1) < 0.4)) {
      const left = Math.abs(p.x1 - r.x0) < 0.4, s = new Sprite(sp); if (lv.out ? (left ? p.x0 - lv.building.x0 : lv.building.x1 - p.x1) > 0.5 : p.y0 > 0 || !outer(lv.rooms, p)) { s.destroy(); continue; } s.anchor.set(0, 0.35); s.position.set((left ? p.x0 - 0.12 : p.x1 + 0.12) * S, ((p.y0 + p.y1) / 2) * S); s.width = 4.6 * S; s.height = 4 * S; if (left) s.scale.x *= -1; s.tint = 0xffbe68; s.blendMode = 'add'; glow.addChild(s); spill.push(s);
    }
    list.push({ room: r, lit, dark: d, level: r.on ? 1 : 0, spill, bulb, lamps, open });
  }
  return { back, dark, glow, list };
}

/** The colour of the wall behind it. */
export const wallOf = (s: Room['style']) => PAL[s][0];
/** The name over the door, lit. */
export function sign(lv: Level): Container {
  const c = new Container(); if (!lv.sort || lv.out) return c; const B = crest(lv), wide = B.x1 - B.x0, neon = lv.sort === 'club', col = { club: 0xff5fc4, hospital: 0xffffff, bank: 0xe9c476, museum: 0xf2c14b, house: 0xcdd6ee, depot: 0xffb43a, tower: 0x7fd4ff, flats: 0xcdd6ee }[lv.sort] ?? 0xffffff, dx = lv.sort === 'house' || lv.sort === 'flats' ? 0 : lv.sort === 'club' ? 0 : wide * 0.27;
  const t = new Text({ text: lv.name.toUpperCase(), style: { fontFamily: 'Anton', fontSize: neon ? 64 : lv.sort === 'house' || lv.sort === 'flats' ? 24 : 38, fill: col, letterSpacing: 3 }, resolution: 1.5 }); if (lv.sort === 'house') return c; t.anchor.set(0.5, 1); const x = (B.x0 + B.x1) / 2 + dx, k = Math.min(1, (wide * (dx ? 0.42 : 0.86) * S) / t.width); t.scale.set(k); const w = t.width / S, hut = lv.solids.find((s) => s.k === 'hut' && Math.abs(s.y1 - B.y) < 0.1 && s.x0 < x + w / 2 + 0.2 && s.x1 > x - w / 2 - 0.2), y = hut ? hut.y0 - 0.15 : B.y - 0.75, leg = B.y - y; t.position.set(x * S, y * S);
  const legs = new Graphics(); for (const q of [-0.42, 0, 0.42]) legs.rect((x + q * w - 0.03) * S, y * S, 0.06 * S, leg * S).fill(0x35467a); legs.rect((x - w / 2) * S, (y - 0.02) * S, w * S, 0.05 * S).fill(0x35467a); const glow = new Sprite(glowTex()); glow.anchor.set(0.5); glow.position.set(x * S, (y - 0.5) * S); glow.width = w * 1.5 * S; glow.height = (neon ? 6 : 3.4) * S; glow.tint = col; glow.alpha = neon ? 0.45 : 0.2; glow.blendMode = 'add'; c.addChild(legs, glow, t); return c;
}
/** Stair flights sit behind the action, seen through an opening in the floor above. */
export function stairs(lv: Level): Graphics {
  const g = new Graphics();
  for (const s of lv.stairs) {
    if (s.ladder) { // two rails and the rungs, with something to hold at the top; through a floor, there's a hatch, and it's open
      const x = s.x0, top = s.y1 - 0.85, d = Math.sign(s.x1 - s.x0), cut = lv.solids.some((q) => q.k === 'slab' && Math.abs(q.y0 - s.y1) < 0.05 && q.x0 < x - 0.2 && q.x1 > x + 0.2);
      if (cut) g.rect((x - 0.5) * S, s.y1 * S, 1 * S, 0.32 * S).fill(0x140d18).poly([(x - d * 0.5) * S, s.y1 * S, (x - d * 0.86) * S, (s.y1 - 0.86) * S, (x - d * 0.95) * S, (s.y1 - 0.83) * S, (x - d * 0.6) * S, s.y1 * S]).fill(0x4d3540);
      for (const q of [-0.23, 0.23]) g.rect((x + q - 0.035) * S, top * S, 0.07 * S, (s.y0 - top) * S).fill(0x55688f).rect((x + q - 0.035) * S, top * S, 0.02 * S, (s.y0 - top) * S).fill(0x8fa2cc);
      for (let y = s.y0 - 0.28; y > top + 0.1; y -= 0.3) g.rect((x - 0.23) * S, y * S, 0.46 * S, 0.05 * S).fill(0x7387b3); continue;
    }
    const n = 11, a = Math.min(s.x0, s.x1) - 0.45, b = Math.max(s.x0, s.x1) + 0.45, d = Math.sign(s.x1 - s.x0);
    if (s.y0 - s.y1 < 1.6) { const n = Math.max(3, Math.round((s.y0 - s.y1) / 0.25)), w = Math.abs(s.x1 - s.x0) / n; for (let i = 0; i < n; i++) { const y = s.y0 - ((s.y0 - s.y1) * (i + 1)) / n, x = d > 0 ? s.x0 + i * w : s.x0 - (i + 1) * w; g.rect(x * S, y * S, w * S, (s.y0 - y) * S).fill(0x4a2c30).rect(x * S, y * S, w * S, 0.05 * S).fill(0xb8864a); } continue; } // a step or two
    g.rect(a * S, (s.y1 - 0.0) * S, (b - a) * S, 3.4 * S).fill({ color: 0x140d18, alpha: 0.34 });
    g.moveTo((s.x0 - d * 0.1) * S, (s.y0 - 0.05) * S).lineTo((s.x1 + d * 0.1) * S, (s.y1 + 0.12) * S).stroke({ width: 0.14 * S, color: 0x2a1c26 });
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = s.x0 + (s.x1 - s.x0) * t, y = s.y0 + (s.y1 - s.y0) * ((i + 1) / n); g.rect((x - 0.15) * S, y * S, 0.3 * S, 0.07 * S).fill(0x4d3540); }
    g.moveTo((s.x0) * S, (s.y0 - 0.95) * S).lineTo((s.x1) * S, (s.y1 - 0.95) * S).stroke({ width: 0.05 * S, color: 0x38262f }); for (let i = 0; i <= 5; i++) { const t = i / 5; g.rect((s.x0 + (s.x1 - s.x0) * t) * S - 1, (s.y0 + (s.y1 - s.y0) * t - 0.95) * S, 2, 0.95 * S).fill(0x38262f); }
  }
  return g;
}
/** Walls, floors, street and neighbours: near-black, with a moonlit edge. */
export function shell(lv: Level, holes: Rect[] = [], g = new Graphics()): Graphics {
  const B = lv.building, R = (x0: number, y0: number, x1: number, y1: number, c: number) => g.rect(x0 * S, y0 * S, (x1 - x0) * S, (y1 - y0) * S).fill(c); g.clear();
  for (const h of holes) { R(h.x0, h.y0, h.x1, h.y1, 0x1a1420); }
  const base = lv.out?.mech ? mix(C.slab, PAINT[lv.out.mech.hue], 0.3) : lv.out?.blimp ? mix(C.slab, SKIN[lv.out.blimp.hue % SKIN.length][0], lv.out.blimp.body === 'long' ? 0.34 : 0.2) : C.slab; for (const s of lv.solids) if (s.k === 'slab' || s.k === 'wall') R(s.x0, s.y0, s.x1, s.y1, base);
  for (const s of lv.solids) {
    if (s.k === 'slab') R(s.x0, s.y0, s.x1, s.y0 + 0.05, lv.out ? (s.y0 <= B.y0 + 0.01 ? 0x6f8cd0 : 0x33426b) : 0x33426b);
    if (s.k === 'hut') { const m = (s.x0 + s.x1) / 2; R(s.x0, s.y0, s.x1, s.y1, C.slab); R(s.x0, s.y0, s.x1, s.y0 + 0.06, 0x6f8cd0); R(m - 0.45, Math.max(s.y0 + 0.3, s.y1 - 1.95), m + 0.45, s.y1, 0x182240); }
    if (s.k === 'skip') { R(s.x0, s.y0, s.x1, s.y1, 0x16352f); R(s.x0, s.y0, s.x1, s.y0 + 0.08, 0x4d8a78); }
  }
  if (!lv.out) { // moonlight on the top, and down whichever side is out in the open
    const l = lv.rooms.filter(walled); for (const r of l) if (r.y0 < -0.1) for (const d of [-1, 1]) { const X = d < 0 ? r.x0 - 0.3 : r.x1 + 0.25; let y = r.y0; for (; y < Math.min(0, r.y1) - 0.1; y += 1.7) if (!l.some((q) => q !== r && q.y0 < y + 0.85 && q.y1 > y + 0.85 && q.x0 < X + 0.6 && q.x1 > X - 0.6)) R(X, y, X + 0.05, Math.min(0, y + 1.7), d < 0 ? 0x4a62a0 : 0x2c3c68); }
    for (const q of tops(lv)) for (const s of lv.solids) if (s.k === 'slab' && Math.abs(s.y0 - q.y) < 0.05 && s.x1 > q.x0 && s.x0 < q.x1) R(Math.max(s.x0, q.x0), q.y, Math.min(s.x1, q.x1), q.y + 0.05, 0x6f8cd0);
  }
  for (const q of steel(lv)) { R(q.x0, q.y0, q.x1, q.y1, 0x3d4d78); R(q.x0, q.y0, q.x1, q.y0 + 0.05, 0x8fa6da); R(q.x0, q.y1 - 0.04, q.x1, q.y1, 0x222e52); for (let x = q.x0 + 0.15; x < q.x1; x += 0.4) g.circle(x * S, ((q.y0 + q.y1) / 2) * S, 2.2).fill(0x9db2e0); } // riveted steel: strength won't break it
  for (const b of lv.balconies) { for (let x = b.x0 + 0.1; x < b.x1; x += 0.28) g.rect(x * S, (b.y - 0.95) * S, 2, 0.95 * S).fill(0x3a4b7c); R(b.x0, b.y - 1, b.x1, b.y - 0.94, 0x5a70ac); }
  for (const p of lv.pipes) { const x = p.x + p.side * 0.12; if (lv.show && p.x > B.x0 && p.x < B.x1) { R(x - 0.035, p.y0, x + 0.035, p.y1, 0xb79f74); R(x - 0.035, p.y0, x - 0.012, p.y1, 0xdcc698); for (let y = p.y0 + 0.5; y < p.y1; y += 0.62) R(x - 0.07, y, x + 0.07, y + 0.12, 0xc9b28a); continue; } /* a theatre has ropes */ R(x - 0.06, p.y0, x + 0.06, p.y1, 0x35467a); for (let y = p.y0 + 0.6; y < p.y1; y += 1.5) R(x - 0.11, y, x + 0.11, y + 0.09, 0x5a70ac); }
  for (const h of holes) { // broken edges
    const wide = h.x1 - h.x0 > h.y1 - h.y0, n = 7; let k = 5; const j = () => ((k = (k * 37 + 11) % 101) / 101) * 0.2;
    for (const e of [0, 1]) { const p: number[] = []; for (let i = 0; i <= n; i++) { const t = i / n, d = i % 2 ? 0.05 : 0.08 + j(); if (wide) p.push((e ? h.x1 - d : h.x0 + d) * S, (h.y0 + (h.y1 - h.y0) * t) * S); else p.push((h.x0 + (h.x1 - h.x0) * t) * S, (e ? h.y1 - d * 0.6 : h.y0 + d) * S); } if (wide) p.push((e ? h.x1 : h.x0) * S, h.y1 * S, (e ? h.x1 : h.x0) * S, h.y0 * S); else p.push(h.x1 * S, (e ? h.y1 : h.y0) * S, h.x0 * S, (e ? h.y1 : h.y0) * S); g.poly(p).fill(C.slab); }
  }
  if (lv.out) { for (const s of lv.solids) if (s.k === 'slab' && s.y0 === B.y0) R(s.x0 - (s.x0 === B.x0 ? 0.12 : 0), s.y0 - 0.12, s.x1 + (s.x1 === B.x1 ? 0.12 : 0), s.y0 + 0.02, 0x1b2850); }
  else for (const q of tops(lv)) for (const s of lv.solids) if (s.k === 'slab' && Math.abs(s.y0 - q.y) < 0.05 && s.x1 > q.x0 && s.x0 < q.x1) { const a = Math.max(s.x0, q.x0), b = Math.min(s.x1, q.x1); R(a - (Math.abs(a - q.x0) < 0.05 && !lv.rooms.some((r) => walled(r) && r.y1 > q.y - 0.2 && r.y0 < q.y - 0.2 && Math.abs(r.x1 - a) < 0.6) ? 0.12 : 0), q.y - 0.12, b + (Math.abs(b - q.x1) < 0.05 && !lv.rooms.some((r) => walled(r) && r.y1 > q.y - 0.2 && r.y0 < q.y - 0.2 && Math.abs(r.x0 - b) < 0.6) ? 0.12 : 0), q.y + 0.02, 0x1b2850); }
  return g;
}
