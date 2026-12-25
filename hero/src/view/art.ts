import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { steel } from '../sim/sim';
import type { Level, Room, Rect } from '../sim/level';
import { S } from './scale';
import { OPEN } from '../sim/out';
import { crown, Draw, FURNITURE } from './furniture';
export { S };
export const C = { ink: 0x070b18, slab: 0x0d1426, edge: 0x24345c, mint: 0x2ff3d0, danger: 0xff3b4e, warn: 0xffc24a, paper: 0xf1ead9 };

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Texture {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); return Texture.from(c);
}
const once = (f: () => Texture) => { let t: Texture | null = null; return () => (t ??= f()); };
export const glowTex = once(() => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
const beamTex = once(() => canvasTex(64, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(24, 0); c.lineTo(40, 0); c.lineTo(64, 128); c.lineTo(0, 128); c.fill(); }));
const spillTex = once(() => canvasTex(128, 64, (c) => { const g = c.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 10); c.lineTo(128, 0); c.lineTo(128, 64); c.lineTo(0, 46); c.fill(); }));

const PAL: Record<string, [number, number, number]> = { // wall, wainscot, detail
  lobby: [0xb9793f, 0x8a5230, 0xd79a55], store: [0x8b8069, 0x6c6250, 0xa39678], bay: [0x7f8a7a, 0x5f6a5e, 0xa3ad98], office: [0xc79a5b, 0x9a7040, 0xe0b878],
  gallery: [0xd3b48a, 0xab8a63, 0xefd6ae], bed: [0xa5647a, 0x7c4860, 0xc58496], pent: [0xc9824c, 0x8f5331, 0xe6a869],
  great: [0x4c7480, 0x2f505c, 0x6d98a2], marble: [0xcdbfa6, 0xa08a6c, 0xf0e6d2], steel: [0x77859a, 0x56637a, 0x9fadc2], kitchen: [0xd8c79c, 0x6f9a94, 0xf3ead0], tile: [0x9cc4c4, 0x6b9da0, 0xd2eaea], cold: [0x7fa3bf, 0x5a7d9c, 0xb6d3e6], server: [0x2f4268, 0x22304f, 0x4c679c],
  panel: [0x8a5536, 0x663a25, 0xb4794f], dining: [0x8f3340, 0x5d2230, 0xc05c62], library: [0x3f6650, 0x5b3423, 0x5f8a70], cave: [0x7a6458, 0x5a473f, 0x9a8272], nursery: [0xc9a7c4, 0x9f7f9f, 0xe6cbe2], sand: [0xd9b778, 0xb08a4c, 0xf0d9a4], club: [0x43265f, 0x2c1842, 0x6d3f96], ward: [0xbfdcd3, 0x7fb3a6, 0xe4f3ee],
  raw: [0x59617a, 0x454c63, 0x79829c], deck: [0x31466e, 0x25365a, 0x5a70ac], yard: [0x31466e, 0x25365a, 0x5a70ac], midway: [0x4a3a6e, 0x382b58, 0x7a62a8], wagon: [0x31466e, 0x25365a, 0x5a70ac], coach: [0x7c4a3a, 0x54302a, 0xb0745a], container: [0x3f7060, 0x2f564a, 0x5c9482], tent: [0xb8434f, 0x8f2f3c, 0xe0cba0],
};
const skyTex = once(() => canvasTex(8, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#060a1a'); g.addColorStop(0.5, '#101c3d'); g.addColorStop(0.82, '#25356a'); g.addColorStop(1, '#46508a'); c.fillStyle = g; c.fillRect(0, 0, 8, 512); }));
export function sky(lv: Level): { root: Container; far: Container; mid: Container } {
  const root = new Container(), far = new Container(), mid = new Container();
  const bg = new Sprite(skyTex());
  const wide = Math.max(180, lv.building.x1 + 150); bg.position.set(-70 * S, -34 * S); bg.width = wide * S; bg.height = 36 * S; root.addChild(bg);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const st = new Graphics(); for (let i = 0; i < wide / 2; i++) st.circle((-50 + r() * (wide - 50)) * S, (-32 + r() * 18) * S, 0.6 + r() * 1.2).fill({ color: 0xcfe0ff, alpha: 0.2 + r() * 0.5 }); far.addChild(st);
  const moon = new Sprite(glowTex()); moon.anchor.set(0.5); moon.position.set(5 * S, -20.6 * S); moon.scale.set(7); moon.alpha = 0.35; moon.tint = 0xbcd0ff; far.addChild(moon);
  far.addChild(new Graphics().circle(5 * S, -20.6 * S, 1.6 * S).fill(0xe9eefc).circle(4.4 * S, -21 * S, 0.3 * S).fill(0xd3dbf2).circle(5.6 * S, -20.1 * S, 0.45 * S).fill(0xd3dbf2));
  const city = (c: Container, col: number, base: number, hMin: number, hMax: number, win: number) => {
    const g = new Graphics();
    for (let x = -60; x < 90;) { const w = 3 + r() * 5, h = hMin + r() * (hMax - hMin); g.rect(x * S, (base - h) * S, w * S, (h + 6) * S).fill(col);
      if (r() < 0.35) g.rect((x + w / 2) * S, (base - h - 1.6) * S, 0.08 * S, 1.6 * S).fill(col); if (r() < 0.3) g.rect((x + w * 0.2) * S, (base - h - 0.7) * S, w * 0.35 * S, 0.7 * S).fill(col);
      for (let yy = 0.8; yy < h - 1; yy += 1.1) for (let xx = 0.5; xx < w - 0.6; xx += 0.85) if (r() < 0.13) g.rect((x + xx) * S, (base - h + yy) * S, 0.3 * S, 0.45 * S).fill({ color: 0xffcf7a, alpha: win * (0.4 + r() * 0.6) });
      x += w + (r() < 0.3 ? 1.5 : 0.1); }
    c.addChild(g);
  };
  if (!lv.out?.rail && !lv.out?.road) { city(far, 0x1b2a55, 0, 9, 21, 0.35); city(mid, 0x121c3d, 0, 5, 15, 0.55); } root.addChild(far, mid); return { root, far, mid };
}

/** Night coming down over a stretch of open ground: thick at the bottom, nothing at the top, soft at both ends. */
const duskTex = once(() => canvasTex(128, 64, (c) => { const i = c.createImageData(128, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) { const a = Math.min(1, y / 26), b = Math.min(1, x / 12, (127 - x) / 12), s = (v: number) => v * v * (3 - 2 * v), q = (y * 128 + x) * 4; i.data[q] = 10; i.data[q + 1] = 16; i.data[q + 2] = 36; i.data[q + 3] = 255 * s(a) * s(b); } c.putImageData(i, 0, 0); }));
export interface RoomArt { room: Room; lit: Container; dark: Container; level: number; spill: Sprite[]; bulb: Graphics; /** No walls: it never gets that dark. */ open: boolean }
export function rooms(lv: Level): { back: Container; dark: Container; glow: Container; list: RoomArt[] } {
  const back = new Container(), dark = new Container(), glow = new Container(), list: RoomArt[] = [], gt = glowTex(), bt = beamTex(), sp = spillTex();
  for (const r of lv.rooms) {
    const [wall, low, det] = PAL[r.style], w = r.x1 - r.x0, h = r.y1 - r.y0, g = new Graphics();
    const open = OPEN.has(r.style); if (!open) g.rect(r.x0 * S, r.y0 * S, w * S, h * S).fill(wall);
    if (open) { if (r.style === 'raw') { g.rect(r.x0 * S, r.y0 * S, w * S, h * S).fill({ color: low, alpha: 0.5 }); for (let x = 0.9; x < w - 0.5; x += 3.1) g.rect((r.x0 + x) * S, r.y0 * S, 0.4 * S, h * S).fill(wall).rect((r.x0 + x) * S, r.y0 * S, 0.06 * S, h * S).fill(det); g.rect(r.x0 * S, (r.y1 - 1) * S, w * S, 0.05 * S).rect(r.x0 * S, (r.y1 - 0.55) * S, w * S, 0.05 * S).fill({ color: 0xd79b2a, alpha: 0.7 }); } else if (r.style !== 'midway' && r.style !== 'yard') { for (let x = 0.1; x < w; x += 0.9) g.rect((r.x0 + x) * S, (r.y1 - 0.9) * S, 3, 0.9 * S).fill(det); g.rect(r.x0 * S, (r.y1 - 0.92) * S, w * S, 0.06 * S).fill(det); } }
    else if (r.style === 'coach') { g.rect(r.x0 * S, (r.y1 - 1.1) * S, w * S, 1.1 * S).fill(low).rect(r.x0 * S, (r.y1 - 1.14) * S, w * S, 0.06 * S).rect(r.x0 * S, (r.y0 + 0.36) * S, w * S, 0.05 * S).fill(0xc99a4e); }
    else if (r.style === 'container') for (let x = 0.1; x < w; x += 0.42) g.rect((r.x0 + x) * S, r.y0 * S, 0.2 * S, h * S).fill(low).rect((r.x0 + x) * S, r.y0 * S, 0.04 * S, h * S).fill(det);
    else if (r.style === 'tent') { const n = Math.round(w / 1.1); for (let i = 0; i < n; i += 2) g.rect((r.x0 + (i * w) / n) * S, r.y0 * S, (w / n) * S, h * S).fill(det); g.rect(r.x0 * S, (r.y1 - 0.5) * S, w * S, 0.5 * S).fill(0x3f5fa0); }
    else if (r.style === 'tile' || r.style === 'kitchen' || r.style === 'cold') { const q = r.style === 'kitchen' ? 1.5 : h; if (q < h) g.rect(r.x0 * S, (r.y1 - q) * S, w * S, q * S).fill(low); for (let y = h - q; y < h; y += 0.3) g.rect(r.x0 * S, (r.y0 + y) * S, w * S, 1.5).fill({ color: det, alpha: 0.5 }); for (let x = 0; x < w; x += 0.3) g.rect((r.x0 + x) * S, (r.y1 - q) * S, 1.5, q * S).fill({ color: det, alpha: 0.5 }); }
    else if (r.style === 'marble' || r.style === 'great') { for (let x = 1.1; x < w - 0.3; x += 2.2) { g.rect((r.x0 + x) * S, r.y0 * S, 0.42 * S, h * S).fill(det); g.rect((r.x0 + x + 0.1) * S, r.y0 * S, 0.05 * S, h * S).fill(low, 0.4); g.rect((r.x0 + x + 0.27) * S, r.y0 * S, 0.05 * S, h * S).fill(low, 0.4); g.rect((r.x0 + x - 0.1) * S, (r.y0 + 0.25) * S, 0.62 * S, 0.16 * S).fill(low); g.rect((r.x0 + x - 0.1) * S, (r.y1 - 0.2) * S, 0.62 * S, 0.2 * S).fill(low); } g.rect(r.x0 * S, (r.y1 - 0.08) * S, w * S, 0.08 * S).fill(low); }
    else if (r.style === 'steel' || r.style === 'server') { for (let x = 0, k = 0; x < w; x += 1.4, k++) for (let y = 0; y < h; y += 1.05) { g.rect((r.x0 + x) * S, (r.y0 + y) * S, Math.min(1.36, w - x) * S, 1.01 * S).fill({ color: k % 2 ? det : low, alpha: 0.28 }); if (x + 1.3 < w) g.circle((r.x0 + x + 0.1) * S, (r.y0 + y + 0.1) * S, 2).circle((r.x0 + x + 1.26) * S, (r.y0 + y + 0.1) * S, 2).fill({ color: det, alpha: 0.8 }); } if (r.style === 'server') g.rect(r.x0 * S, (r.y1 - 0.1) * S, w * S, 0.05 * S).fill(0x52e0ff); }
    else if (r.style === 'panel' || r.style === 'library') { for (let x = 0.12; x < w - 0.5; x += 1.05) for (const [a, b] of [[0.45, h - 1.75], [h - 1.1, 0.85]]) g.rect((r.x0 + x) * S, (r.y0 + a) * S, Math.min(0.9, w - x - 0.1) * S, b * S).fill({ color: low, alpha: 0.55 }).rect((r.x0 + x + 0.05) * S, (r.y0 + a + 0.05) * S, Math.min(0.8, w - x - 0.2) * S, 2).fill({ color: det, alpha: 0.6 }); g.rect(r.x0 * S, (r.y1 - 1.22) * S, w * S, 0.07 * S).fill(det); }
    else if (r.style === 'dining') { for (let y = 0.3, k = 0; y < h - 1; y += 0.5, k++) for (let x = 0.3 + (k % 2) * 0.35; x < w; x += 0.7) g.poly([(r.x0 + x) * S, (r.y0 + y - 0.17) * S, (r.x0 + x + 0.11) * S, (r.y0 + y) * S, (r.x0 + x) * S, (r.y0 + y + 0.17) * S, (r.x0 + x - 0.11) * S, (r.y0 + y) * S]).fill({ color: det, alpha: 0.4 }); g.rect(r.x0 * S, (r.y1 - 0.95) * S, w * S, 0.95 * S).fill(low); g.rect(r.x0 * S, (r.y1 - 1) * S, w * S, 0.07 * S).fill(0xe9c476); }
    else if (r.style === 'cave' || r.style === 'sand') { for (let y = 0, k = 0; y < h; y += 0.5, k++) for (let x = (k % 2) * -0.45; x < w; x += 0.9) { const a = Math.max(0, x), b = Math.min(w, x + 0.86); if (b > a) g.roundRect((r.x0 + a) * S, (r.y0 + y) * S, (b - a) * S, 0.46 * S, r.style === 'cave' ? 8 : 1).fill({ color: (k * 3 + Math.round(x * 2)) % 3 ? low : det, alpha: 0.3 }); } if (r.style === 'sand') for (let x = 0.5; x < w - 0.4; x += 0.55) { const k = Math.round(x * 20) % 4, X = (r.x0 + x) * S, Y = (r.y0 + 0.95) * S; if (k === 0) g.circle(X, Y, 6).stroke({ width: 2, color: 0x8f4a2c }); else if (k === 1) g.poly([X - 6, Y + 6, X, Y - 7, X + 6, Y + 6]).fill(0x2f6fa0); else if (k === 2) g.ellipse(X, Y, 8, 4).stroke({ width: 2, color: 0x2f6fa0 }).circle(X, Y, 2).fill(0x8f4a2c); else g.rect(X - 2, Y - 7, 4, 14).rect(X - 6, Y - 4, 12, 3).fill(0x8f4a2c); } }
    else if (r.style === 'nursery') { for (let y = 0.35, k = 0; y < h - 0.6; y += 0.55, k++) for (let x = 0.35 + (k % 2) * 0.45; x < w - 0.1; x += 0.9) g.circle((r.x0 + x) * S, (r.y0 + y) * S, 0.09 * S).fill({ color: det, alpha: 0.8 }); g.rect(r.x0 * S, (r.y1 - 0.55) * S, w * S, 0.55 * S).fill(low); }
    else if (r.style === 'club') { for (let x = 0.3, k = 0; x < w; x += 0.6, k++) g.rect((r.x0 + x) * S, r.y0 * S, 0.3 * S, h * S).fill({ color: det, alpha: 0.18 + (k % 3) * 0.08 }); for (let x = 0, k = 0; x < w; x += 0.8, k++) g.rect((r.x0 + x) * S, (r.y1 - 0.14) * S, Math.min(0.76, w - x) * S, 0.14 * S).fill([0xff5fc4, 0x52e0ff, 0xb06bff][k % 3]); g.rect(r.x0 * S, (r.y0 + 0.42) * S, w * S, 0.05 * S).fill(0xff5fc4); }
    else if (r.style === 'ward') { g.rect(r.x0 * S, (r.y1 - 1.15) * S, w * S, 1.15 * S).fill(low); g.rect(r.x0 * S, (r.y1 - 1.3) * S, w * S, 0.09 * S).fill(0xffffff); for (let x = 1.2; x < w - 0.6; x += 2.4) g.rect((r.x0 + x) * S, r.y0 * S, 0.03 * S, (h - 1.3) * S).fill({ color: low, alpha: 0.5 }); }
    else if (r.style === 'store' || r.style === 'bay') { for (let y = 0.25, k = 0; y < h; y += 0.28, k++) { g.rect(r.x0 * S, (r.y0 + y) * S, w * S, 1).fill({ color: low, alpha: 0.7 }); for (let x = (k % 2) * 0.35; x < w; x += 0.7) g.rect((r.x0 + x) * S, (r.y0 + y) * S, 1, 0.28 * S).fill({ color: low, alpha: 0.7 }); } }
    else { for (let x = 0.4; x < w; x += 0.8) g.rect((r.x0 + x) * S, r.y0 * S, 0.34 * S, h * S).fill({ color: det, alpha: 0.13 }); g.rect(r.x0 * S, (r.y1 - 0.95) * S, w * S, 0.95 * S).fill(low); g.rect(r.x0 * S, (r.y1 - 1) * S, w * S, 0.07 * S).fill(det); g.rect(r.x0 * S, (r.y1 - 0.12) * S, w * S, 0.12 * S).fill({ color: 0x2a1a18, alpha: 0.5 }); }
    if (!open) g.rect(r.x0 * S, r.y0 * S, w * S, 0.3 * S).fill({ color: 0x1a0f18, alpha: 0.22 }); if (r.style === 'midway') for (let x = 0.3, k = 0; x < w; x += 0.45, k++) g.circle((r.x0 + x) * S, (r.y0 + 0.5 + Math.abs(Math.sin(x * 0.9)) * 0.3) * S, 0.07 * S).fill([0xffd34d, 0xff5c5c, 0x4fd6ff, 0x7dff9a][k % 4]);
    back.addChild(g);
    // lamps
    const lit = new Container(), n = Math.max(1, Math.round(w / 4.4)), bulb = new Graphics();
    for (let i = 0; i < n; i++) {
      const x = r.x0 + (w * (i + 0.5)) / n; if (open && r.style !== 'raw') back.addChild(new Graphics().rect((x - 0.05) * S, (r.y0 + 0.35) * S, 0.1 * S, (h - 0.35) * S).fill(0x24345c)); const wire = new Graphics().rect((x - 0.015) * S, (r.y0 + (open && r.style !== 'raw' ? 0.3 : 0)) * S, 0.03 * S, (open && r.style !== 'raw' ? 0.05 : 0.35) * S).fill(0x1a1420).poly([(x - 0.3) * S, (r.y0 + 0.5) * S, (x - 0.1) * S, (r.y0 + 0.33) * S, (x + 0.1) * S, (r.y0 + 0.33) * S, (x + 0.3) * S, (r.y0 + 0.5) * S]).fill(0x241a2a); back.addChild(wire);
      const hue = r.style === 'club' ? [0xff5fc4, 0x52e0ff, 0xb06bff][i % 3] : r.style === 'server' || r.style === 'cold' || r.style === 'ward' || r.style === 'tile' || r.style === 'steel' ? 0xd8f0ff : 0; bulb.ellipse(x * S, (r.y0 + 0.51) * S, 0.2 * S, 0.05 * S).fill(hue || 0xfff3cf);
      const b = new Sprite(bt); b.anchor.set(0.5, 0); b.position.set(x * S, (r.y0 + 0.5) * S); b.width = 4.4 * S; b.height = (h - 0.5) * S; b.tint = hue || 0xffd993; b.alpha = r.style === 'club' ? 0.8 : r.style === 'ward' || r.style === 'tile' ? 0.18 : hue ? 0.32 : 0.5; b.blendMode = 'add';
      const q = new Sprite(gt); q.anchor.set(0.5); q.position.set(x * S, (r.y0 + 0.6) * S); q.width = q.height = 3.6 * S; q.tint = hue || 0xffc56e; q.alpha = r.style === 'ward' || r.style === 'tile' ? 0.15 : hue && r.style !== 'club' ? 0.3 : 0.5; q.blendMode = 'add'; lit.addChild(b, q);
    }
    const air = open && r.style !== 'raw'; if (!air) { const mask = new Graphics().rect(r.x0 * S, r.y0 * S, w * S, h * S).fill(0xffffff); lit.addChild(mask); lit.mask = mask; } glow.addChild(lit, bulb);
    if (open) { // somewhere for the switch to be: a fuse box on a pole, and a cable from it to every lamp
      const f = new Graphics(), X = r.sw * S, top = (r.y0 + (air ? 0.12 : 0)) * S, Y = (r.y1 - 1.32) * S, col = air ? 0x3b4d7c : 0x59617a; f.rect(X - 0.055 * S, top, 0.11 * S, (air ? h - 0.12 : h - 1.4) * S).fill(col).rect(X - 0.055 * S, top, 0.03 * S, (air ? h - 0.12 : h - 1.4) * S).fill(0x6b80b4); if (air) f.rect(X - 0.17 * S, r.y1 * S - 0.1 * S, 0.34 * S, 0.1 * S).fill(col);
      f.roundRect(X - 0.2 * S, Y - 0.29 * S, 0.4 * S, 0.54 * S, 4).fill(0x2a3658).roundRect(X - 0.165 * S, Y - 0.255 * S, 0.33 * S, 0.47 * S, 3).fill(0x4f629a).rect(X - 0.12 * S, Y + 0.13 * S, 0.24 * S, 0.04 * S).fill(0xffc24a);
      const l = [r.sw, ...Array.from({ length: n }, (_, i) => r.x0 + (w * (i + 0.5)) / n)].sort((a, b) => a - b); if (air) for (let i = 1; i < l.length; i++) { const a = l[i - 1] * S, b = l[i] * S, y = (r.y0 + 0.3) * S; f.moveTo(a, l[i - 1] === r.sw ? top + 4 : y).quadraticCurveTo((a + b) / 2, y + Math.min(0.5, (l[i] - l[i - 1]) * 0.1) * S, b, l[i] === r.sw ? top + 4 : y).stroke({ width: 2.5, color: 0x141c33 }); }
      back.addChild(f);
    }
    let d: Container; if (air) { const q = new Sprite(duskTex()); q.position.set((r.x0 - 0.5) * S, (r.y0 - 0.6) * S); q.width = (w + 1) * S; q.height = (h + 0.6) * S; d = q; } else d = new Graphics().rect((r.x0 - 0.01) * S, r.y0 * S, (w + 0.02) * S, h * S).fill(0x0a1024); dark.addChild(d);
    const spill: Sprite[] = [];
    for (const p of lv.panes) if (!p.flat && p.y1 > r.y0 && p.y1 < r.y1 && (Math.abs(p.x1 - r.x0) < 0.4 || Math.abs(p.x0 - r.x1) < 0.4)) {
      const left = Math.abs(p.x1 - r.x0) < 0.4, s = new Sprite(sp); if ((left ? p.x0 - lv.building.x0 : lv.building.x1 - p.x1) > 0.5) { s.destroy(); continue; } s.anchor.set(0, 0.35); s.position.set((left ? lv.building.x0 : lv.building.x1) * S, ((p.y0 + p.y1) / 2) * S); s.width = 4.6 * S; s.height = 4 * S; if (left) s.scale.x *= -1; s.tint = 0xffbe68; s.blendMode = 'add'; glow.addChild(s); spill.push(s);
    }
    list.push({ room: r, lit, dark: d, level: r.on ? 1 : 0, spill, bulb, open });
  }
  return { back, dark, glow, list };
}

export function props(lv: Level): Graphics {
  const g = new Graphics(), R = (x: number, y: number, w: number, h: number, c: number, a = 1) => g.rect(x * S, y * S, w * S, h * S).fill({ color: c, alpha: a });
  const dr = new Draw(g); if (lv.sort) crown(dr, lv.sort, lv.building.x0, lv.building.x1, lv.building.y0);
  for (const p of lv.props) {
    const x = p.x, y = p.y; if (FURNITURE[p.k]) { FURNITURE[p.k](dr, x, y); continue; }
    if (p.k === 'desk') { R(x - 0.8, y - 0.78, 1.6, 0.08, 0x4a2c25); R(x - 0.7, y - 0.7, 0.45, 0.7, 0x3a2220); R(x + 0.62, y - 0.7, 0.08, 0.7, 0x3a2220); R(x - 0.15, y - 1.2, 0.55, 0.36, 0x1c2030); R(x - 0.11, y - 1.16, 0.47, 0.28, 0x7fb4c4, 0.8); R(x + 0.08, y - 0.86, 0.08, 0.08, 0x1c2030); }
    if (p.k === 'counter') { R(x - 1.5, y - 1.05, 3, 0.1, 0xe0b878); R(x - 1.4, y - 0.95, 2.8, 0.95, 0x5b3423); for (let i = 0; i < 4; i++) g.rect((x - 1.3 + i * 0.68) * S, (y - 0.82) * S, 0.54 * S, 0.68 * S).stroke({ width: 2, color: 0x7c4a30 }); R(x - 1.3, y - 1.75, 0.05, 0.7, 0xe9c476); R(x + 1.25, y - 1.75, 0.05, 0.7, 0xe9c476); R(x - 1.3, y - 1.78, 2.6, 0.06, 0xe9c476); }
    if (p.k === 'cash') { for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) { R(x - 0.8 + k * 0.42 + i * 0.2, y - 0.3 - i * 0.3, 0.38, 0.27, 0x5f8a63); R(x - 0.66 + k * 0.42 + i * 0.2, y - 0.3 - i * 0.3, 0.1, 0.27, 0xe3dcc2); } }
    if (p.k === 'tv') { R(x - 0.5, y - 0.5, 1, 0.5, 0x33252c); R(x - 0.55, y - 1.25, 1.1, 0.7, 0x12141c); R(x - 0.48, y - 1.18, 0.96, 0.56, 0x9ed0dc, 0.85); }
    if (p.k === 'plant') { R(x - 0.2, y - 0.42, 0.4, 0.42, 0x6b3a2a); for (let i = -3; i <= 3; i++) g.moveTo(x * S, (y - 0.4) * S).quadraticCurveTo((x + i * 0.1) * S, (y - 1.1) * S, (x + i * 0.2) * S, (y - 1.25 + Math.abs(i) * 0.12) * S).stroke({ width: 0.09 * S, color: i % 2 ? 0x2f5d4c : 0x3d7560, cap: 'round' }); }
    if (p.k === 'crates') { const b = (a: number, c: number, s: number) => { R(a, c - s, s, s, 0x7a5636); g.rect((a + 0.06) * S, (c - s + 0.06) * S, (s - 0.12) * S, (s - 0.12) * S).stroke({ width: 3, color: 0x553a24 }).moveTo((a + 0.08) * S, (c - 0.08) * S).lineTo((a + s - 0.08) * S, (c - s + 0.08) * S).stroke({ width: 3, color: 0x553a24 }); }; b(x - 0.8, y, 0.85); b(x + 0.1, y, 0.7); b(x - 0.5, y - 0.85, 0.65); }
    if (p.k === 'van') { g.roundRect((x - 1.9) * S, (y - 1.95) * S, 3 * S, 1.6 * S, 8).fill(0x3b4a5e); g.poly([(x + 1.05) * S, (y - 1.75) * S, (x + 1.55) * S, (y - 1.7) * S, (x + 1.95) * S, (y - 1.05) * S, (x + 1.95) * S, (y - 0.35) * S, (x + 1.05) * S, (y - 0.35) * S]).fill(0x46586f); R(x + 1.15, y - 1.55, 0.45, 0.5, 0x9ec4cf, 0.8); R(x - 1.9, y - 0.85, 3.8, 0.1, 0x2a3646); for (const q of [-1.15, 1.25]) g.circle((x + q) * S, (y - 0.33) * S, 0.33 * S).fill(0x12141c).circle((x + q) * S, (y - 0.33) * S, 0.14 * S).fill(0x6b7585); }
    if (p.k === 'shelf') { R(x - 0.7, y - 2.1, 1.4, 2.1, 0x33291f); for (let i = 0; i < 4; i++) { R(x - 0.62, y - 2.02 + i * 0.5, 1.24, 0.42, 0x1d1713); for (let k = 0; k < 6; k++) R(x - 0.58 + k * 0.2, y - 1.92 + i * 0.5 + (k % 3) * 0.03, 0.15, 0.32 - (k % 3) * 0.03, [0x7a5a3c, 0x59664d, 0x7c4638, 0x4b5a6d][(i + k) % 4]); } }
    if (p.k === 'art') { R(x - 0.65, y - 2.35, 1.3, 1, 0xc99a4e); R(x - 0.57, y - 2.27, 1.14, 0.84, [0x31496b, 0x6d3346, 0x3d5a4a][Math.round(x) % 3]); g.circle((x - 0.15) * S, (y - 1.9) * S, 0.2 * S).fill({ color: 0xf1ead9, alpha: 0.75 }); g.poly([(x - 0.57) * S, (y - 1.43) * S, (x + 0.1) * S, (y - 1.95) * S, (x + 0.57) * S, (y - 1.43) * S]).fill({ color: 0x141a2c, alpha: 0.7 }); }
    if (p.k === 'statue') { R(x - 0.35, y - 0.8, 0.7, 0.8, 0xb8a58a); R(x - 0.42, y - 0.86, 0.84, 0.1, 0xd0bfa3); g.ellipse(x * S, (y - 1.25) * S, 0.22 * S, 0.4 * S).fill(0xe6d9c3).circle((x + 0.03) * S, (y - 1.75) * S, 0.17 * S).fill(0xe6d9c3); }
    if (p.k === 'bed') { R(x - 1.3, y - 0.5, 2.6, 0.32, 0xe0cdc4); R(x - 1.3, y - 0.22, 2.6, 0.14, 0x4a2a33); R(x - 1.36, y - 1, 0.12, 1, 0x4a2a33); g.roundRect((x - 1.15) * S, (y - 0.72) * S, 0.6 * S, 0.26 * S, 6).fill(0xf3e6de); R(x - 0.4, y - 0.56, 1.7, 0.36, 0x6d3b55); }
    if (p.k === 'sofa') { g.roundRect((x - 1.1) * S, (y - 0.95) * S, 2.2 * S, 0.7 * S, 10).fill(0x51303c); g.roundRect((x - 1.25) * S, (y - 0.62) * S, 2.5 * S, 0.45 * S, 8).fill(0x643c49); R(x - 1.05, y - 0.18, 0.1, 0.18, 0x22161c); R(x + 0.95, y - 0.18, 0.1, 0.18, 0x22161c); }
    if (p.k === 'safe') { R(x - 0.55, y - 1.2, 1.1, 1.2, 0x39424f); g.rect((x - 0.46) * S, (y - 1.11) * S, 0.92 * S, 1.02 * S).stroke({ width: 3, color: 0x5a6675 }).circle(x * S, (y - 0.6) * S, 0.18 * S).stroke({ width: 4, color: 0xb8c0cc }).circle(x * S, (y - 0.6) * S, 0.05 * S).fill(0xb8c0cc); }
  }
  return g;
}
/** The name over the door, lit. */
export function sign(lv: Level): Container {
  const c = new Container(); if (!lv.sort || lv.out) return c; const B = lv.building, neon = lv.sort === 'club', col = { club: 0xff5fc4, hospital: 0xffffff, bank: 0xe9c476, museum: 0xf2c14b, house: 0xcdd6ee, depot: 0xffb43a, tower: 0x7fd4ff, flats: 0xcdd6ee }[lv.sort] ?? 0xffffff, dx = lv.sort === 'house' || lv.sort === 'flats' ? 0 : lv.sort === 'club' ? 0 : (B.x1 - B.x0) * 0.27;
  const t = new Text({ text: lv.name.toUpperCase(), style: { fontFamily: 'Anton', fontSize: neon ? 64 : lv.sort === 'house' || lv.sort === 'flats' ? 24 : 38, fill: col, letterSpacing: 3 }, resolution: 1.5 }); if (lv.sort === 'house') return c; t.anchor.set(0.5, 1); const x = (B.x0 + B.x1) / 2 + dx, k = Math.min(1, ((B.x1 - B.x0) * (dx ? 0.42 : 0.6) * S) / t.width); t.scale.set(k); const w = t.width / S, hut = lv.solids.find((s) => s.k === 'hut' && s.x0 < x + w / 2 + 0.2 && s.x1 > x - w / 2 - 0.2), y = hut ? hut.y0 - 0.15 : B.y0 - 0.75, leg = B.y0 - y; t.position.set(x * S, y * S);
  const legs = new Graphics(); for (const q of [-0.42, 0, 0.42]) legs.rect((x + q * w - 0.03) * S, y * S, 0.06 * S, leg * S).fill(0x35467a); legs.rect((x - w / 2) * S, (y - 0.02) * S, w * S, 0.05 * S).fill(0x35467a); const glow = new Sprite(glowTex()); glow.anchor.set(0.5); glow.position.set(x * S, (y - 0.5) * S); glow.width = w * 1.5 * S; glow.height = (neon ? 6 : 3.4) * S; glow.tint = col; glow.alpha = neon ? 0.45 : 0.2; glow.blendMode = 'add'; c.addChild(legs, glow, t); return c;
}
/** Stair flights sit behind the action, seen through an opening in the floor above. */
export function stairs(lv: Level): Graphics {
  const g = new Graphics();
  for (const s of lv.stairs) {
    const n = 11, a = Math.min(s.x0, s.x1) - 0.45, b = Math.max(s.x0, s.x1) + 0.45, d = Math.sign(s.x1 - s.x0);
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
  for (const s of lv.solids) if (s.k === 'ground') { R(s.x0, s.y0, s.x1, s.y1 + 8, 0x080c1a); R(s.x0, s.y0, s.x1, s.y0 + 0.08, 0x33457a); }
  for (const s of lv.solids) if (s.k === 'out') {
    R(s.x0, s.y0, s.x1, s.y1, 0x0b1122);
    let k = 3; for (let y = s.y0 + 0.9; y < s.y1 - 1.2; y += 1.7) for (let x = s.x0 + 1; x < s.x1 - 1; x += 1.9) { k = (k * 31 + 7) % 97; g.rect(x * S, y * S, 0.8 * S, 1 * S).fill(k % 7 === 0 ? { color: 0xffbe68, alpha: 0.55 } : 0x141d38); }
    R(s.x0, s.y0, s.x1, s.y0 + 0.09, 0x41578f); if (s.x1 <= B.x0) R(s.x1 - 0.06, s.y0, s.x1, s.y1, 0x24345c); else R(s.x0, s.y0, s.x0 + 0.06, s.y1, 0x24345c);
  }
  for (const h of holes) { R(h.x0, h.y0, h.x1, h.y1, 0x1a1420); }
  for (const s of lv.solids) if (s.k === 'slab' || s.k === 'wall') R(s.x0, s.y0, s.x1, s.y1, C.slab);
  for (const s of lv.solids) {
    if (s.k === 'slab') R(s.x0, s.y0, s.x1, s.y0 + 0.05, s.y0 <= B.y0 + 0.01 ? 0x6f8cd0 : 0x33426b);
    if (s.k === 'hut') { const m = (s.x0 + s.x1) / 2; R(s.x0, s.y0, s.x1, s.y1, C.slab); R(s.x0, s.y0, s.x1, s.y0 + 0.06, 0x6f8cd0); R(m - 0.45, Math.max(s.y0 + 0.3, s.y1 - 1.95), m + 0.45, s.y1, 0x182240); }
    if (s.k === 'skip') { R(s.x0, s.y0, s.x1, s.y1, 0x16352f); R(s.x0, s.y0, s.x1, s.y0 + 0.08, 0x4d8a78); }
  }
  if (!lv.out) R(B.x0, B.y0, B.x0 + 0.05, B.y1, 0x4a62a0); if (!lv.out) R(B.x1 - 0.05, B.y0, B.x1, B.y1, 0x2c3c68);
  for (const q of steel(lv)) { R(q.x0, q.y0, q.x1, q.y1, 0x3d4d78); R(q.x0, q.y0, q.x1, q.y0 + 0.05, 0x8fa6da); R(q.x0, q.y1 - 0.04, q.x1, q.y1, 0x222e52); for (let x = q.x0 + 0.15; x < q.x1; x += 0.4) g.circle(x * S, ((q.y0 + q.y1) / 2) * S, 2.2).fill(0x9db2e0); } // riveted steel: strength won't break it
  for (const b of lv.balconies) { for (let x = b.x0 + 0.1; x < b.x1; x += 0.28) g.rect(x * S, (b.y - 0.95) * S, 2, 0.95 * S).fill(0x3a4b7c); R(b.x0, b.y - 1, b.x1, b.y - 0.94, 0x5a70ac); }
  for (const p of lv.pipes) { const x = p.x + p.side * 0.12; R(x - 0.06, p.y0, x + 0.06, p.y1, 0x35467a); for (let y = p.y0 + 0.6; y < p.y1; y += 1.5) R(x - 0.11, y, x + 0.11, y + 0.09, 0x5a70ac); }
  for (const h of holes) { // broken edges
    const wide = h.x1 - h.x0 > h.y1 - h.y0, n = 7; let k = 5; const j = () => ((k = (k * 37 + 11) % 101) / 101) * 0.2;
    for (const e of [0, 1]) { const p: number[] = []; for (let i = 0; i <= n; i++) { const t = i / n, d = i % 2 ? 0.05 : 0.08 + j(); if (wide) p.push((e ? h.x1 - d : h.x0 + d) * S, (h.y0 + (h.y1 - h.y0) * t) * S); else p.push((h.x0 + (h.x1 - h.x0) * t) * S, (e ? h.y1 - d * 0.6 : h.y0 + d) * S); } if (wide) p.push((e ? h.x1 : h.x0) * S, h.y1 * S, (e ? h.x1 : h.x0) * S, h.y0 * S); else p.push(h.x1 * S, (e ? h.y1 : h.y0) * S, h.x0 * S, (e ? h.y1 : h.y0) * S); g.poly(p).fill(C.slab); }
  }
  for (const s of lv.solids) if (s.k === 'slab' && s.y0 === B.y0) R(s.x0 - (s.x0 === B.x0 ? 0.12 : 0), s.y0 - 0.12, s.x1 + (s.x1 === B.x1 ? 0.12 : 0), s.y0 + 0.02, 0x1b2850);
  return g;
}
