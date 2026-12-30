// Bellwether Street: the ground, the buildings round it and everything standing in it. All of it is built
// from shapes in code. Tiles are 1 unit; the middle of tile (x, z) is (x + 0.5, z + 0.5).
import * as THREE from 'three';
import { Build, box, cyl, ball, rock, pill, ring, slab, spin, board, rng, free } from './kit.js';
import { MAT, U, toon } from './shade.js'; import { scenery, MORE } from './scenery.js'; import { THINGS } from './things.js'; import { place } from './places.js';

const X0 = -8, Z0 = -8, AW = 36, AD = 44;
const INK = '#0b0d16', GLASS = '#1b2a44', LIT = '#ffcf87', COLD = '#a8e6ff';

// ---------- light ----------
// k: strength. The light map is a picture of the street seen from above with every lamp's pool painted on it.
const LAMPS = [
  { x: 5.75, z: 25.4, r: 6.2, c: '#ffb265', k: 1 }, { x: 14.25, z: 21.5, r: 6.2, c: '#ffb265', k: 1 }, { x: 5.75, z: 16.6, r: 6, c: '#ffb265', k: 1 },
  { x: 14.25, z: 9.4, r: 6, c: '#ffb265', k: 0.95 }, { x: 5.2, z: 9.2, r: 0, c: '#000', k: 0, off: true }, { x: 14.6, z: 3.4, r: 4.6, c: '#ffb265', k: 0.62 }, { x: 4.4, z: 3.4, r: 0, c: '#000', k: 0, off: true },
];
const POOLS = [
  ...LAMPS.filter(l => !l.off),
  { x: 2.4, z: 12.9, r: 4.4, c: '#bff0ff', k: 0.62 }, { x: 5.8, z: 12.4, r: 3.6, c: '#aee8ff', k: 0.6 },              // the shop
  { x: 9.6, z: 2.6, r: 5.6, c: '#c77dff', k: 0.7 }, { x: 9.6, z: 0.8, r: 4, c: '#ff7ab8', k: 0.35 },                  // the clutch
  { x: 4.5, z: 6.5, r: 2.4, c: '#ff8a70', k: 0.5 }, { x: 17.9, z: 15.6, r: 4, c: '#ffd9a0', k: 0.62 }, { x: 18.6, z: 9.8, r: 3.4, c: '#8fd0ff', k: 0.42 },
  { x: 4.6, z: 18, r: 3, c: '#ff9d5c', k: 0.55 }, { x: 4.6, z: 22, r: 2.6, c: '#ff5f8f', k: 0.55 }, { x: 15.6, z: 25.8, r: 2.8, c: '#7dffb0', k: 0.42 },
  { x: 12, z: 23.4, r: 3.8, c: '#dfeaff', k: 0.75 }, { x: 12.5, z: 21.6, r: 2.6, c: '#dfeaff', k: 0.5 }, { x: 12.5, z: 17.2, r: 2.4, c: '#fff0d0', k: 0.45 },
  { x: 1.6, z: 8.4, r: 2.6, c: '#ffca7a', k: 0.4 }, { x: 15.6, z: 11.5, r: 2.2, c: '#e8f4ff', k: 0.5 }, { x: 10, z: 13, r: 2.6, c: '#ff7a3c', k: 0.45 }, { x: 18, z: 7.6, r: 3, c: '#ffd9a0', k: 0.3 }, { x: 0, z: 7.6, r: 3, c: '#ffb265', k: 0.4 },
];
const SPOTS = [
  ...LAMPS.filter(l => !l.off).map(l => ({ x: l.x, z: l.z, r: 0.55, c: l.c, k: 1 })),
  { x: 5.1, z: 12.4, r: 0.8, c: '#aee8ff', k: 0.9, sy: 3 }, { x: 9.6, z: 1.6, r: 1.4, c: '#c77dff', k: 0.9 }, { x: 4.1, z: 18, r: 0.8, c: '#ff9d5c', k: 0.8, sy: 1.5 }, { x: 4.1, z: 22, r: 0.8, c: '#ff5f8f', k: 0.9, sy: 1.5 },
  { x: 15.9, z: 25.8, r: 0.7, c: '#7dffb0', k: 0.8, sy: 1.5 }, { x: 12, z: 24.6, r: 0.6, c: '#dfeaff', k: 0.8 }, { x: 4.5, z: 6.5, r: 0.5, c: '#ff8a70', k: 0.8 }, { x: 10, z: 13, r: 0.6, c: '#ff7a3c', k: 0.7 }, { x: 15.6, z: 11.5, r: 0.5, c: '#e8f4ff', k: 0.7 },
];
function glowMap(list, px, into) {
  const c = into?.image || document.createElement('canvas'); if (!into) { c.width = AW * px; c.height = AD * px; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
  for (const l of list) { if (!l.k) continue; g.save(); g.translate((l.x - X0) * px, (l.z - Z0) * px); g.scale(1, l.sy || 1); const R = l.r * px, q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, l.c); q.addColorStop(0.35, mix(l.c, 0.55)); q.addColorStop(0.7, mix(l.c, 0.16)); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = l.k; g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
  if (into) { into.needsUpdate = true; return into; } const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; return t;
}
const mix = (hex, k) => { const c = new THREE.Color(hex); return '#' + c.multiplyScalar(k).getHexString(); };

// ---------- the ground ----------
// what the ground is, on the map and carrying on past the edge of it
const groundAt = (level, D) => D?.at ? D.at : (x, z) => { const cx = Math.max(0, Math.min(level.w - 1, x)), cz = Math.max(0, Math.min(level.h - 1, z)); let k = level.ground[cz][cx]; if (level.handmade) { if (k === '#') k = z < 7 ? 'p' : 'r'; if (z >= level.h && (x === 4 || x === 5 || x === 14 || x === 15)) k = 'p'; if (x < 0 && z !== 7 && z !== 8) k = 'p'; } else if (k === '#' || (k === 'i' && cx !== x)) k = 'p'; return k; };
function paintGround(level, scene) {
  const S = 52, c = document.createElement('canvas'), W = level.w + 12, D = level.h + 14; c.width = W * S; c.height = D * S; const g = c.getContext('2d'), R = rng(7), OX = 6, OZ = 6, at = groundAt(level, scene);
  const col = { p: ['#6d7083', '#646779', '#757889'], r: ['#4b4e60', '#484b5e', '#4e5163'], y: ['#5a5560', '#46424f', '#4f4a55'], i: ['#c9c2ae', '#8f3f45'], g: ['#33483f', '#2d4038', '#3a5246'], w: ['#141c30', '#141c30', '#141c30'] };
  for (let z = -OZ; z < D - OZ; z++) for (let x = -OX; x < W - OX; x++) {
    const k = at(x, z), px = (x + OX) * S, pz = (z + OZ) * S; if (k === 'v') { g.fillStyle = scene.void || '#0b0e1c'; g.fillRect(px, pz, S + 1, S + 1); continue; } if (scene.floor?.[k] && !(z >= 24 && scene.inside)) { scene.floor[k](g, px, pz, S, R, x, z); continue; }
    if (k === 'i') { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { g.fillStyle = col.i[(a + b) % 2]; g.fillRect(px + a * S / 2, pz + b * S / 2, S / 2, S / 2); } continue; }
    g.fillStyle = k === 'p' ? '#50536a' : col[k][0]; g.fillRect(px, pz, S + 1, S + 1);
    if (k === 'w') continue; if (k === 'g') { for (let n = 0; n < 60; n++) { g.strokeStyle = R() < 0.5 ? 'rgba(120,160,120,.20)' : 'rgba(10,20,20,.28)'; g.lineWidth = 1 + R() * 1.5; const a = px + R() * S, b = pz + R() * S; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (R() - 0.5) * 5, b - 3 - R() * 6); g.stroke(); } continue; }
    if (k === 'p') { const n = 2; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const off = b % 2 ? S / 4 : 0; g.fillStyle = col.p[Math.floor(R() * 3)]; g.fillRect(px + a * S / n + 1 + off * 0, pz + b * S / n + 1, S / n - 2, S / n - 2); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(px + a * S / n + 1, pz + b * S / n + 1, S / n - 2, 1.5); } }
    else for (let n = 0; n < 46; n++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.13)'; const s = 1 + R() * 2.5; g.fillRect(px + R() * S, pz + R() * S, s, s); }
    if (k === 'y' && R() < 0.5) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.beginPath(); let qx = px + R() * S, qz = pz + R() * S; g.moveTo(qx, qz); for (let n = 0; n < 4; n++) g.lineTo(qx += (R() - 0.5) * 30, qz += (R() - 0.5) * 30); g.stroke(); }
  }
  g.save(); g.translate(OX * S, OZ * S); g.scale(S, S);
  scene.marks(g, R, inkblot(g), level, { drains, cracks, silkOn });
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.flipY = false; return { t, W, D, OX, OZ };
}
function wetMap(level, D) {
  const at = groundAt(level, D);
  const px = 10, c = document.createElement('canvas'); c.width = AW * px; c.height = AD * px; const g = c.getContext('2d'), R = rng(21); g.fillStyle = '#404040'; g.fillRect(0, 0, c.width, c.height);
  const blob = (x, z, r, a) => { g.save(); g.translate((x - X0) * px, (z - Z0) * px); g.scale(1, 0.6 + R() * 0.8); const q = g.createRadialGradient(0, 0, 0, 0, 0, r * px); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.7, `rgba(255,255,255,${a * 0.5})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * px, 0, 7); g.fill(); g.restore(); };
  if (D.wet) for (let z = -6; z < 36; z++) for (let x = -6; x < 26; x++) { const v = Math.round((D.wet[at(x, z)] ?? (z >= 24 ? 0.25 : 0)) * 255); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((x - X0) * px, (z - Z0) * px, px, px); }
  for (let n = D.inside ? 70 : 0; n < (D.dry ? 0 : 90); n++) { const x = R() * 32 - 6, z = D.inside ? 24.6 + R() * 6 : R() * 38 - 4, road = level.ground[Math.floor(z)]?.[Math.floor(x)] === 'r'; blob(x, z, 0.5 + R() * (road ? 1.7 : 0.8), road ? 0.85 : 0.45); }
  if (!D.wet) for (let z = 9; z < 30; z += 0.8) { blob(6.3, z, 0.5, 0.6); blob(13.7, z, 0.5, 0.6); }
  if (!D.wet) for (let z = -6; z < 34; z++) for (let x = -6; x < 26; x++) { const k = at(x, z); if (k === 'i' || k === 'w' || k === 'g') { g.fillStyle = k === 'w' ? '#fff' : k === 'i' ? '#000' : 'rgba(0,0,0,.7)'; g.fillRect((x - X0) * px, (z - Z0) * px, px, px); } }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}

// ---------- buildings ----------
// Drawn in their own frame: the front is the plane z = 0 facing +z, x along the street, going back to z = -depth.
const BRICK = ['#7d4a4a', '#6a4456', '#8a5a4c', '#5b4a63', '#74505c'], TRIM = '#b9b2ba';
function sash(b, x, y, w, h, R, lit) {
  const on = lit ?? R() < 0.22, cold = R() < 0.3; b.add(box(w + 0.16, h + 0.14, 0.12, 0.02), TRIM, { p: [x, y, 0.03], shade: 0.3 }); b.add(box(w, h, 0.06, 0.01), on ? (cold ? COLD : LIT) : GLASS, { p: [x, y, 0.08], glow: on ? 0.75 : 0.03, shade: on ? 0.3 : 0.5, noInk: true });
  b.add(box(w, 0.05, 0.05, 0.01), TRIM, { p: [x, y + 0.02, 0.12] }); b.add(box(0.04, h, 0.04, 0.01), TRIM, { p: [x, y, 0.115] }); b.add(box(w + 0.28, 0.08, 0.2, 0.02), '#cfc8cc', { p: [x, y - h / 2 - 0.08, 0.1] });
  if (on && R() < 0.5) b.add(box(w * 0.3, h * 0.96, 0.02, 0.005), '#8d5b4a', { p: [x - w * 0.34, y, 0.115], noInk: true });
}
function house(o) {   // w width, d depth, floors, wall, ground: door | shop | plain
  const b = new Build(), R = rng(o.seed), { w, d } = o, gh = 2.3, fh = 1.75, H = gh + fh * (o.floors - 1), wall = o.wall || BRICK[o.seed % 5];
  b.add(box(w, H, d, 0.03), wall, { p: [0, H / 2, -d / 2], shade: 0.35 });
  for (let n = 0; n < w * H * 1.1; n++) { const x = (R() - 0.5) * (w - 0.4), y = gh + R() * (H - gh - 0.2); b.add(box(0.24, 0.09, 0.03, 0.01), new THREE.Color(wall).offsetHSL(0, 0, R() < 0.5 ? 0.05 : -0.05), { p: [x, y, 0.012], noInk: true, shade: 0 }); }   // a few bricks picked out
  const cols = Math.max(1, Math.round(w / 1.5)); for (let f = 1; f < o.floors; f++) for (let k = 0; k < cols; k++) sash(b, (k + 0.5) * w / cols - w / 2, gh + (f - 0.48) * fh, 0.72, 1.05, R, o.dark ? false : undefined);
  b.add(box(w + 0.1, 0.16, 0.22, 0.03), TRIM, { p: [0, gh, 0.06], shade: 0.4 }); b.add(box(w + 0.16, 0.24, 0.34, 0.05), TRIM, { p: [0, H, 0.08], shade: 0.4 });
  // roof: a slope or a parapet, and chimneys
  if (o.flat) { b.add(box(w, 0.4, 0.24, 0.03), wall, { p: [0, H + 0.24, -0.06] }); b.add(box(w * 0.4, 0.7, d * 0.4, 0.05), '#54566b', { p: [w * 0.15, H + 0.3, -d * 0.5] }); }
  else { b.add(slab([[-d / 2 - 0.1, 0], [d / 2 + 0.1, 0], [0.1, 1.15], [-0.1, 1.15]], w), '#3a3d55', { p: [0, H + 0.1, -d / 2], r: [0, Math.PI / 2, 0], shade: 0.2 }); for (const s of [-1, 1]) { b.add(box(0.5, 1.5, 0.7, 0.04), wall, { p: [s * (w / 2 - 0.32), H + 0.85, -d * 0.55] }); for (const q of [-0.16, 0.16]) b.add(cyl(0.09, 0.11, 0.32, 7), '#a5583f', { p: [s * (w / 2 - 0.32), H + 1.75, -d * 0.55 + q] }); } }
  if (o.ground === 'shop') {
    const c = o.color, sw = w - 1.3; b.add(box(w - 0.1, 1.75, 0.16, 0.03), mix(c, 0.55), { p: [0, 0.88, 0.05] }); b.add(box(sw - 0.1, 1.05, 0.08, 0.02), o.lit ? LIT : '#22304c', { p: [-0.5, 1.05, 0.13], glow: o.lit ? 0.6 : 0.05, shade: 0.35 }); for (let k = 0; k <= 2; k++) b.add(box(0.07, 1.1, 0.08, 0.01), c, { p: [-0.5 - sw / 2 + 0.05 + k * (sw - 0.1) / 2, 1.05, 0.18] });
    b.add(box(0.72, 1.6, 0.1, 0.02), c, { p: [w / 2 - 0.62, 0.8, 0.14] }); b.add(box(0.46, 0.85, 0.05, 0.01), o.lit ? LIT : GLASS, { p: [w / 2 - 0.62, 1.05, 0.19], glow: o.lit ? 0.5 : 0.03 });
    b.add(box(w - 0.05, 0.5, 0.2, 0.03), c, { p: [0, 1.98, 0.12] }); if (o.awning) { const n = Math.round(w / 0.4); for (let k = 0; k < n; k++) b.add(box(w / n, 0.05, 0.8, 0.01), k % 2 ? '#d8d2d4' : c, { p: [(k + 0.5) * w / n - w / 2, 2.25, 0.5], r: [0.2, 0, 0] }); }   // over the sign, and over anybody standing under it
    if (!o.lit) { for (let k = 0; k < 9; k++) b.add(box(sw - 0.12, 0.09, 0.05, 0.01), '#6e7286', { p: [-0.5, 0.6 + k * 0.115, 0.2], noInk: true }); }    // shutter down
  } else if (o.ground === 'door') {
    b.add(box(1, 1.9, 0.14, 0.03), TRIM, { p: [w / 2 - 0.9, 0.95, 0.05] }); b.add(box(0.72, 1.6, 0.1, 0.02), o.color, { p: [w / 2 - 0.9, 0.82, 0.11] }); b.add(box(0.5, 0.16, 0.05, 0.01), o.dark ? GLASS : LIT, { p: [w / 2 - 0.9, 1.72, 0.13], glow: o.dark ? 0.03 : 0.7 }); b.add(ball(0.04), '#e0b84f', { p: [w / 2 - 0.66, 0.8, 0.18] }); b.add(box(1.2, 0.14, 0.5, 0.02), '#9a96a4', { p: [w / 2 - 0.9, 0.07, 0.25] });
    sash(b, -w / 2 + 0.95, 1.15, 0.95, 1.1, R, o.lit); if (w > 3.4) sash(b, 0.15, 1.15, 0.8, 1.1, R, o.dark ? false : undefined);
  } else for (let k = 0; k < cols; k++) if (R() < 0.6) sash(b, (k + 0.5) * w / cols - w / 2, 1.2, 0.7, 1, R, false);
  // a drainpipe, and a wire's worth of clutter
  b.add(cyl(0.05, 0.05, H, 6), '#2c2f44', { p: [-w / 2 + 0.12, H / 2, 0.1] }); if (R() < 0.6) b.add(ball(0.2, 10, 6), '#c9c9d2', { p: [w * 0.3, gh + 1.9, 0.22], s: [1, 1, 0.4] });
  return b;
}
function station(b) {   // ox-blood tiles and big arches, taken over by silk
  const w = 11.8, tile = '#7c2733', cream = '#d9c9ad'; b.add(box(w, 4.1, 3, 0.05), tile, { p: [0, 2.05, -1.5], shade: 0.4 }); b.add(box(w + 0.3, 0.32, 0.5, 0.05), cream, { p: [0, 4.15, 0.05] }); b.add(box(w + 0.1, 0.55, 0.3, 0.04), '#1f2f63', { p: [0, 2.32, 0.1] }); b.add(box(w + 0.2, 0.1, 0.36, 0.02), cream, { p: [0, 2.66, 0.1] }); b.add(box(w + 0.2, 0.1, 0.36, 0.02), cream, { p: [0, 1.98, 0.1] });
  for (let k = 0; k < 5; k++) {
    const x = (k - 2) * 2.3; b.add(ring(0.82, 0.13, 14, Math.PI), cream, { p: [x, 2.95, 0.06] }); b.add(cyl(0.78, 0.78, 0.1, 18), k % 2 ? '#2b2140' : '#8a5a86', { p: [x, 2.95, 0], r: [Math.PI / 2, 0, 0], glow: k % 2 ? 0.05 : 0.45 });
    for (let a = 1; a < 4; a++) b.add(box(0.05, 0.8, 0.05, 0.01), cream, { p: [x + Math.cos(a * Math.PI / 4) * 0.4, 2.95 + Math.sin(a * Math.PI / 4) * 0.4, 0.08], r: [0, 0, a * Math.PI / 4 - Math.PI / 2] });
    b.add(box(0.3, 1.95, 0.24, 0.03), tile, { p: [x - 1.15, 0.98, 0.08] }); b.add(box(0.4, 0.16, 0.32, 0.03), cream, { p: [x - 1.15, 0.08, 0.08] });
    b.add(box(1.9, 1.85, 0.1, 0.02), k === 2 ? '#0a0612' : '#33203a', { p: [x, 0.95, 0.02], shade: 0.5 }); if (k !== 2) for (let q = 0; q < 6; q++) b.add(box(0.04, 1.7, 0.04, 0.01), '#6b6f86', { p: [x - 0.75 + q * 0.3, 0.9, 0.1] });
  }
  b.add(box(0.3, 1.95, 0.24, 0.03), tile, { p: [5.75, 0.98, 0.08] });
  const R = rng(5); for (let n = 0; n < 34; n++) { const x = (R() - 0.5) * 5, y = R() * 3.6; b.add(box(0.05 + R() * 0.05, 1 + R() * 1.8, 0.03, 0.005), '#d9d2e6', { p: [x, y * 0.6 + 0.5, 0.2 + R() * 0.5], r: [(R() - 0.5) * 0.9, 0, (R() - 0.5) * 1.7], glow: 0.08, noInk: true }); }
  for (const [x, y, s] of [[-1.9, 1.7, 1], [1.7, 2.3, 0.8], [2.6, 1.1, 1.1], [-2.8, 2.5, 0.7], [0.2, 3.2, 0.9]]) { b.add(ball(0.3 * s, 10, 8), '#cfc4dc', { p: [x, y, 0.35], s: [1, 1.7, 0.9], shade: 0.5 }); b.add(ball(0.2 * s, 8, 6), '#c77dff', { p: [x, y - 0.12 * s, 0.5], s: [0.8, 1.3, 0.6], glow: 0.4, noInk: true }); }
  return b;
}

const word = (g, s, x, y, size, max, font = '"Barlow Condensed", sans-serif', weight = 700) => { g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y, max); };
const sign = (text, w, h, bg, fg, glow = 0.35, font) => board(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.globalAlpha = 0.5; g.lineWidth = H * 0.04; g.strokeRect(H * 0.1, H * 0.1, W - H * 0.2, H * 0.8); g.globalAlpha = 1; g.fillStyle = fg; word(g, text, W / 2, H * 0.54, H * 0.62, W * 0.9, font); }, { glow, mat: map => toon({ map, rim: 0 }) });

// ---------- things in the street ----------
const wheel = (b, x, y, z, r = 0.24, t = 0.18, turn = [Math.PI / 2, 0, 0]) => { b.add(cyl(r, r, t, 14), '#14151f', { p: [x, y, z], r: turn, shade: 0 }); b.add(cyl(r * 0.55, r * 0.55, t + 0.03, 10), '#8d92a6', { p: [x, y, z], r: turn, shade: 0 }); };
function saloon(b, paint, o = {}) {   // along x, nose to +x
  const L = 2.65, W = 1.12; b.add(box(L, 0.4, W, 0.1), paint, { p: [0, 0.42, 0], shade: 0.4 }); b.add(box(L * 0.97, 0.16, W * 0.98, 0.05), '#1a1c28', { p: [0, 0.24, 0] }); b.add(box(1.55, 0.42, W * 0.92, 0.07, [0.72, 0.86]), o.roof || paint, { p: [-0.12, 0.8, 0], shade: 0.05 });
  b.add(box(1.18, 0.29, W * 0.94, 0.03, [0.76, 0.93]), GLASS, { p: [-0.12, 0.78, 0], shade: 0.4, glow: 0.04, noInk: true }); b.add(box(1.57, 0.28, W * 0.74, 0.03, [0.74, 0.92]), GLASS, { p: [-0.12, 0.775, 0], shade: 0.4, glow: 0.04, noInk: true });
  for (const x of [-0.84, 0.84]) for (const z of [-W / 2 + 0.05, W / 2 - 0.05]) { wheel(b, x, 0.24, z); }
  for (const z of [-0.36, 0.36]) { b.add(box(0.06, 0.13, 0.24, 0.02), '#fff3d0', { p: [L / 2 - 0.02, 0.46, z], glow: o.lights ? 1 : 0.12 }); b.add(box(0.06, 0.12, 0.22, 0.02), '#ff3b30', { p: [-L / 2 + 0.02, 0.48, z], glow: o.lights ? 0.8 : 0.15 }); }
  b.add(box(0.05, 0.12, 0.42, 0.01), '#e8e3c8', { p: [L / 2 + 0.01, 0.3, 0] }); b.add(box(0.05, 0.12, 0.42, 0.01), '#e0b23c', { p: [-L / 2 - 0.01, 0.34, 0] }); b.add(box(0.05, 0.05, 0.6, 0.01), '#0f1018', { p: [L / 2 + 0.01, 0.46, 0] });
  for (const z of [-1, 1]) { b.add(box(0.12, 0.1, 0.1, 0.02), paint, { p: [0.5, 0.72, z * (W / 2 + 0.03)] }); b.add(box(0.1, 0.03, 0.03, 0.005), '#9aa', { p: [-0.1, 0.52, z * (W / 2 + 0.005)] }); b.add(box(0.015, 0.34, 0.01, 0.002), INK, { p: [0.16, 0.42, z * (W / 2 + 0.003)], noInk: true }); }
}
const CARS = ['#3f7f8c', '#a8483f', '#c9a24a', '#5a5f78'];
export const PROPS = {
  car(b, p) { b.at(0, 0, 0, p.d > p.w ? -Math.PI / 2 : 0.05); saloon(b, CARS[p.color || 0], { lights: p.color === 2 }); if (p.color === 1) { b.add(box(0.8, 0.03, 0.7, 0.01), '#12131d', { p: [0.85, 0.63, 0.1], r: [0.05, 0.3, 0.04] }); } },
  cab(b, p) { b.at(0, 0, 0, p.d > p.w ? Math.PI / 2 - 0.06 : 0.03); const k = '#1d1f2d'; b.add(box(2.7, 0.46, 1.16, 0.13), k, { p: [0, 0.45, 0] }); b.add(box(1.5, 0.52, 1.06, 0.12, [0.82, 0.88]), k, { p: [-0.2, 0.9, 0] }); b.add(box(1.16, 0.32, 1.1, 0.03, [0.84, 0.92]), '#2c4266', { p: [-0.2, 0.87, 0], noInk: true, glow: 0.05 }); b.add(box(1.52, 0.3, 0.86, 0.03, [0.84, 0.92]), '#2c4266', { p: [-0.2, 0.87, 0], noInk: true, glow: 0.05 }); for (const x of [-0.85, 0.85]) for (const z of [-0.54, 0.54]) wheel(b, x, 0.25, z); b.add(box(0.14, 0.13, 0.5, 0.03), '#ffb02e', { p: [0.2, 1.2, 0], glow: 1 }); for (const z of [-0.38, 0.38]) { b.add(cyl(0.1, 0.1, 0.06, 10), '#fff3d0', { p: [1.34, 0.5, z], r: [0, 0, Math.PI / 2], glow: 0.9 }); } b.add(box(0.05, 0.26, 0.34, 0.03), '#a8adbd', { p: [1.36, 0.48, 0] }); },
  police(b, p) { b.at(0, 0, 0, p.d > p.w ? Math.PI / 2 - 0.12 : 0); saloon(b, '#dfe4ee', { lights: true }); for (const z of [-1, 1]) for (let k = 0; k < 8; k++) for (let q = 0; q < 2; q++) b.add(box(0.29, 0.12, 0.012, 0.002), (k + q) % 2 ? '#1d4fd0' : '#e9e23a', { p: [-1.05 + k * 0.29, 0.36 + q * 0.12, z * 0.567], noInk: true, shade: 0, glow: 0.12 }); b.add(box(0.2, 0.1, 0.8, 0.03), '#2f6bff', { p: [-0.12, 1.06, 0], glow: 1 }); },
  van(b, p) {   // ours
    b.at(0, 0, 0, Math.PI / 2 + 0.06); const k = '#2a3147', k2 = '#3b4562'; b.add(box(2.85, 1.02, 1.55, 0.12), k, { p: [0, 0.92, 0], shade: 0.35 }); b.add(box(0.9, 0.62, 1.5, 0.12), k2, { p: [1.02, 0.74, 0] }); b.add(box(0.1, 0.36, 1.2, 0.03), '#7fc4e8', { p: [1.4, 1.14, 0], glow: 0.2 }); b.add(box(2.6, 0.14, 1.58, 0.03), '#ffb02e', { p: [-0.1, 0.62, 0], shade: 0, glow: 0.12 }); b.add(box(2.3, 0.1, 1.2, 0.03), k2, { p: [-0.2, 1.48, 0] });
    for (const x of [-0.85, 0.95]) for (const z of [-0.72, 0.72]) wheel(b, x, 0.32, z, 0.32, 0.24); b.add(box(0.12, 0.26, 1.5, 0.04), '#12141f', { p: [1.46, 0.42, 0] }); for (const z of [-0.55, 0.55]) b.add(box(0.08, 0.16, 0.26, 0.02), '#fff', { p: [1.46, 0.72, z], glow: 1 }); for (const z of [-0.5, 0.5]) b.add(box(0.16, 0.1, 0.3, 0.02), '#ffb02e', { p: [0.7, 1.56, z], glow: 1 }); for (let q = 0; q < 3; q++) b.add(box(0.5, 0.04, 0.8, 0.01), '#1a1f30', { p: [-0.9 + q * 0.62, 1.54, 0] });
  },
  bus(b) {   // a double-decker on its side: wheels to the south, windows to the sky
    b.at(0, 0, 0, 0.035); const red = '#c22b32', red2 = '#8f1f2b', L = 5.8; b.add(box(L, 1.62, 2.75, 0.12), red, { p: [0, 0.83, 0], shade: 0.45 }); b.add(box(L * 0.98, 1.3, 0.12, 0.03), '#23263a', { p: [0, 0.78, 1.36] });
    for (const [z, h] of [[-0.78, 0.62], [0.42, 0.62]]) { b.add(box(L * 0.94, 0.03, h + 0.16, 0.01), '#e6dfd2', { p: [0, 1.645, z], shade: 0 }); for (let k = 0; k < 6; k++) if (!(z > 0 && k === 5)) { b.add(box(0.78, 0.035, h, 0.01), (k * 3 + (z > 0 ? 1 : 0)) % 7 === 2 ? '#090b14' : '#2a4468', { p: [-2.25 + k * 0.9, 1.66, z], shade: 0, glow: 0.08, noInk: true }); if ((k * 5 + (z > 0 ? 2 : 0)) % 4 === 1) for (const a of [0.4, 1.3, 2.3]) b.add(box(0.5, 0.012, 0.02, 0.002), '#a8c4e0', { p: [-2.25 + k * 0.9, 1.682, z], r: [0, a, 0], noInk: true }); } }
    b.add(box(3, 0.03, 0.4, 0.01), '#f0c64a', { p: [-0.6, 1.645, -0.16], shade: 0, glow: 0.08 }); b.add(box(0.8, 0.04, 0.85, 0.01), red2, { p: [2.25, 1.65, 0.5], shade: 0 });
    for (const x of [-1.8, 1.7]) for (const y of [0.42, 1.24]) wheel(b, x, y, 1.5, 0.36, 0.26, [0, 0, Math.PI / 2 * 0]); for (const x of [-1.8, 1.7]) b.add(box(0.14, 1.1, 0.14, 0.03), '#4a4e64', { p: [x, 0.83, 1.46] }); b.add(box(3, 0.16, 0.14, 0.03), '#5b6078', { p: [0, 1, 1.47] }); b.add(cyl(0.12, 0.12, 1.2, 8), '#7a5a4a', { p: [0.2, 0.5, 1.48], r: [0, 0, Math.PI / 2] }); b.add(box(0.9, 0.4, 0.2, 0.04), '#3a3e55', { p: [0.3, 0.75, 1.48] });
    b.add(box(0.06, 1.3, 2.3, 0.02), '#1b2036', { p: [2.9, 0.82, -0.1] }); b.add(box(0.07, 0.4, 0.3, 0.01), '#ffdf8a', { p: [2.92, 0.4, 1], glow: 0.8 }); b.add(box(0.07, 0.4, 0.3, 0.01), '#ffdf8a', { p: [2.92, 1.25, 1], glow: 0.1 });
    for (const [x, z, a] of [[-2.2, -1.5, 0.4], [0.7, -1.52, 1.2], [2.3, -1.5, 2]]) b.add(rock(0.16), '#2a2d40', { p: [x, 0.1, z], r: [a, a, 0] });
  },
  statue(b) {   // somebody who mattered once
    const s = '#7c8494', s2 = '#8f98a8'; b.add(box(1.9, 0.24, 1, 0.05), '#6c7080', { p: [0, 0.12, 0] }); b.add(box(1.25, 0.9, 0.86, 0.06, [0.9, 0.9]), s, { p: [0, 0.66, 0], shade: 0.4 }); b.add(box(1.3, 0.12, 0.9, 0.03), s2, { p: [0, 1.14, 0] }); b.add(box(0.6, 0.3, 0.02, 0.01), '#b08a4a', { p: [0, 0.68, 0.42] });
    b.add(box(0.5, 0.95, 0.42, 0.1, [0.72, 0.8]), s, { p: [0, 1.65, 0], shade: 0.45 }); b.add(box(0.56, 0.4, 0.36, 0.1), s2, { p: [0, 2.12, 0] }); b.add(ball(0.17, 10, 8), s2, { p: [0.02, 2.5, 0.03] }); b.add(box(0.4, 0.07, 0.3, 0.02), s, { p: [0.02, 2.6, 0.06] }); b.add(pill(0.085, 0.5), s, { p: [0.36, 2.42, 0.05], r: [0, 0, -0.5] }); b.add(box(0.2, 0.26, 0.2, 0.03), '#c9a25a', { p: [0.55, 2.86, 0.05], glow: 0.05 }); b.add(pill(0.08, 0.3), s, { p: [-0.33, 1.95, 0.05], r: [0, 0, 0.3] }); b.add(box(0.66, 1.05, 0.12, 0.05, [0.75, 1]), '#6b7383', { p: [0, 1.68, -0.24] });
    for (const x of [-0.85, 0.85]) b.add(cyl(0.03, 0.03, 0.02, 6), '#c9c', { p: [x, 0.26, 0.4] });
  },
  planter(b, p) { const w = p.w - 0.12, d = p.d - 0.14; b.add(box(w, 0.5, d, 0.05, [1, 1]), '#8b8795', { p: [0, 0.25, 0], shade: 0.35 }); b.add(box(w - 0.1, 0.05, d - 0.1, 0.01), '#2a2430', { p: [0, 0.5, 0] }); const R = rng(p.x * 7 + p.z); for (let k = 0; k < p.w * 6; k++) b.add(rock(0.17 + R() * 0.1), ['#33573f', '#3d6647', '#2b4a3c'][k % 3], { p: [(R() - 0.5) * (w - 0.3), 0.6 + R() * 0.12, (R() - 0.5) * (d - 0.3)], r: [R() * 3, R() * 3, 0] }); for (let k = 0; k < p.w * 3; k++) b.add(ball(0.045, 6, 5), '#e9a3b8', { p: [(R() - 0.5) * (w - 0.3), 0.82, (R() - 0.5) * (d - 0.3)] }); },
  bench(b, p) { b.at(0, 0, 0, p.rot ? Math.PI : 0); for (const x of [-0.36, 0.36]) b.add(box(0.07, 0.62, 0.4, 0.02), '#2a2d40', { p: [x, 0.31, 0] }); for (let k = 0; k < 3; k++) b.add(box(0.94, 0.045, 0.11, 0.01), '#8a5a3c', { p: [0, 0.38, -0.08 + k * 0.14] }); for (let k = 0; k < 2; k++) b.add(box(0.94, 0.11, 0.045, 0.01), '#8a5a3c', { p: [0, 0.5 + k * 0.14, -0.18] }); },
  phonebox(b) { const r = '#c62a33'; b.add(box(0.84, 0.14, 0.84, 0.02), '#5a1720', { p: [0, 0.07, 0] }); b.add(box(0.78, 1.72, 0.78, 0.03), '#ffd9a8', { p: [0, 0.98, 0], glow: 0.5, shade: 0.5 }); for (const x of [-0.37, 0.37]) for (const z of [-0.37, 0.37]) b.add(box(0.12, 1.8, 0.12, 0.02), r, { p: [x, 1, z] }); for (let k = 0; k < 6; k++) b.add(box(0.8, 0.045, 0.8, 0.005), r, { p: [0, 0.42 + k * 0.24, 0] }); for (const a of [0, 1]) b.add(box(a ? 0.8 : 0.045, 1.5, a ? 0.045 : 0.8, 0.005), r, { p: [0, 1, 0] }); b.add(box(0.8, 0.3, 0.8, 0.02), r, { p: [0, 0.26, 0] }); b.add(box(0.88, 0.26, 0.88, 0.03), r, { p: [0, 1.92, 0] }); b.add(box(0.6, 0.13, 0.9, 0.01), '#fff0cf', { p: [0, 1.92, 0], glow: 0.9 }); b.add(box(0.9, 0.13, 0.6, 0.01), '#fff0cf', { p: [0, 1.92, 0], glow: 0.9 }); b.add(box(0.8, 0.16, 0.8, 0.06, [0.6, 0.6]), r, { p: [0, 2.12, 0] }); },
  pillarbox(b) { const r = '#c62a33'; b.add(cyl(0.3, 0.32, 0.14, 14), '#14151f', { p: [0, 0.07, 0] }); b.add(cyl(0.27, 0.27, 0.78, 14), r, { p: [0, 0.52, 0] }); b.add(cyl(0.31, 0.31, 0.08, 14), r, { p: [0, 0.92, 0] }); b.add(ball(0.28, 14, 8), r, { p: [0, 0.94, 0], s: [1, 0.5, 1] }); b.add(box(0.26, 0.05, 0.06, 0.01), '#12131c', { p: [0, 0.78, 0.25] }); b.add(box(0.16, 0.12, 0.04, 0.01), '#f2ead6', { p: [0, 0.62, 0.265] }); },
  bins(b, p) { for (const [x, c] of [[-0.24, '#2f5f4a'], [0.24, '#3b3f55']]) { b.add(box(0.42, 0.66, 0.5, 0.04, [1.1, 1.1]), c, { p: [x, 0.38, 0], shade: 0.4 }); b.add(box(0.48, 0.09, 0.58, 0.03), mix(c, 1.4), { p: [x, 0.76, 0], r: [-0.05, 0, x > 0 ? 0.12 : 0] }); } b.add(rock(0.17, 1), '#14151f', { p: [0.02, 0.14, 0.38] }); b.add(rock(0.13, 1), '#1c1d2b', { p: [-0.28, 0.1, 0.4] }); },
  barrier(b, p) { const w = p.w - 0.1; b.add(slab([[-0.3, 0], [0.3, 0], [0.24, 0.16], [0.1, 0.34], [0.08, 0.72], [-0.08, 0.72], [-0.1, 0.34], [-0.24, 0.16]], w), '#a9a6b0', { r: [0, Math.PI / 2, 0], shade: 0.35 }); for (let k = 0; k < Math.round(w / 0.36); k++) b.add(box(0.17, 0.2, 0.19, 0.01), k % 2 ? '#e8e2dc' : '#e0522f', { p: [-w / 2 + 0.2 + k * 0.36, 0.55, 0], shade: 0, noInk: true }); for (const s of [-1, 1]) b.add(ball(0.07, 8, 6), '#ffb02e', { p: [s * (w / 2 - 0.15), 0.79, 0], glow: 1 }); },
  crates(b, p) { const tall = p.h > 1, w = '#a5774a'; const crate = (x, y, z, s, a) => { b.add(box(s, s, s, 0.02), w, { p: [x, y, z], r: [0, a, 0], shade: 0.4 }); for (const q of [-1, 1]) { b.add(box(s + 0.04, 0.08, s + 0.04, 0.01), '#7c5636', { p: [x, y + q * (s / 2 - 0.05), z], r: [0, a, 0] }); } }; crate(-0.12, 0.34, 0.05, 0.66, 0.1); b.add(box(0.3, 0.5, 0.5, 0.02), '#8d6a46', { p: [0.36, 0.25, -0.05] }); if (tall) { crate(0, 0.97, 0, 0.58, -0.25); b.add(box(0.8, 0.06, 0.8, 0.01), '#4e7f8f', { p: [0, 1.3, 0], r: [0, 0.1, 0] }); } else crate(0.1, 0.76, -0.1, 0.24, 0.5); },
  skip(b) { b.at(0, 0, 0, 0); b.add(box(0.9, 0.75, 1.75, 0.03, [1.04, 1.1]), '#c98b2c', { p: [0, 0.42, 0], shade: 0.45 }); b.add(box(0.98, 0.09, 1.95, 0.02), '#e0a33c', { p: [0, 0.82, 0] }); b.add(box(0.82, 0.06, 1.75, 0.01), '#2b2430', { p: [0, 0.85, 0] }); const R = rng(4); for (let k = 0; k < 12; k++) b.add(k % 3 ? rock(0.13 + R() * 0.12) : box(0.1, 0.08, 0.7, 0.01), ['#6e6a78', '#8a5a4c', '#a5774a'][k % 3], { p: [(R() - 0.5) * 0.6, 0.92 + R() * 0.08, (R() - 0.5) * 1.4], r: [R() * 0.4, R() * 3, R() * 0.4] }); for (const z of [-0.5, 0, 0.5]) b.add(box(0.98, 0.6, 0.06, 0.01), '#b0761f', { p: [0, 0.44, z] }); },
  shelter(b, p) { b.at(0, 0, 0, p.side === 'e' ? Math.PI : 0); for (const z of [-0.45, 0.45]) b.add(box(0.07, 1.8, 0.07, 0.01), '#4a4f68', { p: [0.4, 0.9, z] }); b.add(box(0.9, 0.09, 1.1, 0.03), '#5a607c', { p: [0.04, 1.84, 0] }); b.add(box(0.5, 0.04, 0.7, 0.01), '#e8f4ff', { p: [0.04, 1.78, 0], glow: 1 }); b.add(box(0.05, 1.35, 0.84, 0.01), '#9fdcff', { p: [0.4, 1.02, 0], glow: 0.4, shade: 0.5 }); b.add(box(0.3, 0.06, 0.84, 0.01), '#c9442f', { p: [0.2, 0.46, 0] }); b.add(box(0.1, 1.9, 0.1, 0.01), '#3a3e55', { p: [-0.42, 0.95, -0.48] }); b.add(cyl(0.2, 0.2, 0.05, 14), '#d8323c', { p: [-0.42, 1.98, -0.48], r: [Math.PI / 2, 0, 0], glow: 0.5 }); },
  shelf(b) { b.add(box(0.7, 1.36, 1.8, 0.03), '#d8d4cc', { p: [0, 0.68, 0], shade: 0.4 }); const R = rng(9), C = ['#d8443c', '#e8b23c', '#4a8fd0', '#58a864', '#e8e2dc', '#a85cb0', '#e87f3c']; for (const s of [-1, 1]) for (let y = 0; y < 3; y++) for (let k = 0; k < 9; k++) if (R() < 0.86) b.add(box(0.1, 0.18 + R() * 0.12, 0.15, 0.01), C[Math.floor(R() * 7)], { p: [s * 0.36, 0.28 + y * 0.42, -0.78 + k * 0.195], shade: 0.1, noInk: true, glow: 0.05 }); for (let k = 0; k < 7; k++) b.add(box(0.22, 0.14, 0.2, 0.01), C[k], { p: [(R() - 0.5) * 0.3, 1.43, -0.75 + k * 0.25], r: [0, R(), 0], noInk: true }); },
  counter(b) { b.add(box(0.72, 0.72, 1.85, 0.03), '#7c5a48', { p: [-0.05, 0.36, 0], shade: 0.4 }); b.add(box(0.8, 0.07, 1.92, 0.02), '#d6d0c6', { p: [-0.05, 0.75, 0] }); b.add(box(0.36, 0.26, 0.4, 0.03), '#2b2f42', { p: [-0.05, 0.92, 0.35] }); b.add(box(0.03, 0.16, 0.26, 0.01), '#7dffb0', { p: [0.15, 0.98, 0.35], glow: 1 }); for (let k = 0; k < 4; k++) b.add(cyl(0.06, 0.06, 0.18, 8), ['#e8b23c', '#d8443c', '#58a864', '#4a8fd0'][k], { p: [0.05, 0.88, -0.2 - k * 0.17] }); },
  freezer(b) { b.add(box(0.88, 0.62, 0.82, 0.05), '#e4e8f0', { p: [0, 0.33, 0], shade: 0.35 }); b.add(box(0.74, 0.05, 0.68, 0.01), '#a8e6ff', { p: [0, 0.65, 0], glow: 0.9 }); b.add(box(0.8, 0.14, 0.02, 0.01), '#d8443c', { p: [0, 0.42, 0.415] }); },
  silk(b, p) { const R = rng(p.x * 3 + p.z), tall = p.h > 1; for (let k = 0; k < 5 * p.w * p.d; k++) b.add(ball(0.26 + R() * 0.2, 9, 7), ['#cfc4dc', '#bfb2d0', '#ddd4e6'][k % 3], { p: [(R() - 0.5) * (p.w - 0.35), (tall ? 0.7 : 0.25) * R() + 0.2, (R() - 0.5) * (p.d - 0.35)], s: [1, 1.2 + R() * 0.7, 1], shade: 0.5 }); for (let k = 0; k < 4 * p.w * p.d; k++) b.add(ball(0.12, 7, 6), '#c77dff', { p: [(R() - 0.5) * (p.w - 0.3), 0.35 + R() * (tall ? 0.9 : 0.35), (R() - 0.5) * (p.d - 0.2)], glow: 0.55, noInk: true }); },
};

Object.assign(PROPS, MORE, THINGS);

const inkblot = g => (x, z, r, a) => { const q = g.createRadialGradient(x, z, 0, x, z, r); q.addColorStop(0, `rgba(6,5,12,${a})`); q.addColorStop(1, 'rgba(6,5,12,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
function drains(g, covers, gullies) {
  for (const [x, z] of covers) { g.fillStyle = '#23263a'; g.beginPath(); g.arc(x, z, 0.34, 0, 7); g.fill(); g.strokeStyle = '#4a4e66'; g.lineWidth = 0.05; g.beginPath(); g.arc(x, z, 0.27, 0, 7); g.stroke(); for (let k = -2; k <= 2; k++) { g.fillStyle = '#4a4e66'; g.fillRect(x - 0.2, z + k * 0.09 - 0.015, 0.4, 0.03); } }
  for (const [x, z] of gullies) { g.fillStyle = '#14162a'; g.fillRect(x, z, 0.4, 0.55); g.fillStyle = '#3c405a'; for (let k = 0; k < 4; k++) g.fillRect(x + 0.04, z + 0.07 + k * 0.12, 0.32, 0.05); }
}
function cracks(g, R) {
  g.lineWidth = 0.035; for (let n = 0; n < 26; n++) { let x = R() * 20, z = R() * 28; g.strokeStyle = 'rgba(8,8,16,.4)'; g.beginPath(); g.moveTo(x, z); for (let k = 0; k < 5; k++) g.lineTo(x += (R() - 0.5) * 0.9, z += (R() - 0.5) * 0.9); g.stroke(); }
}
function silkOn(g, R, x, z) {   // creeping out from a clutch
  g.strokeStyle = 'rgba(222,214,236,.30)'; for (let n = 0; n < 60; n++) { const a = R() * 7, r = 1.2 + R() * 3.4; g.lineWidth = 0.02 + R() * 0.06; g.beginPath(); g.moveTo(x, z - 0.1); g.quadraticCurveTo(x + Math.cos(a) * r * 0.5 + R() - 0.5, z + Math.abs(Math.sin(a)) * r * 0.5, x + Math.cos(a) * r, z + Math.abs(Math.sin(a)) * r); g.stroke(); }
}
// ---------- Bellwether Street, by hand ----------
const BELLWETHER = {
  lamps: LAMPS, pools: POOLS, spots: SPOTS, beacons: [[5.8, 22.8], [14.2, 25.1]], cones: [[6.5, 23.4], [13.6, 22.6], [10.5, 22.2], [16.4, 9.3]],
  glows: [{ p: [4.5, 1.3, 6.5], c: '#ff8a5a', s: 2.4, k: 0.25 }, { p: [9.6, 1.3, 1.6], c: '#c77dff', s: 5.5, k: 0.38, breathe: 1 }, { p: [15.5, 1.7, 11.5], c: '#cfeaff', s: 1.8, k: 0.3 }],
  shopSign: 'BELLWETHER NEWS',
  marks(g, R, blot) {
  const paint = 'rgba(214,214,220,.82)', yel = 'rgba(214,170,60,.8)';
  g.fillStyle = paint; for (let z = 10.2; z < 34; z += 2) if (!(z > 21.5 && z < 25)) g.fillRect(9.94, z, 0.12, 1.1);            // centre line
  for (let x = -6; x < 26; x += 2) if (x < 5 || x > 13) g.fillRect(x, 7.94, 1.1, 0.12);
  g.fillStyle = 'rgba(214,214,220,.88)'; for (let x = 6.15; x < 13.9; x += 1) g.fillRect(x, 23.05, 0.52, 1.9);                    // zebra
  g.fillStyle = paint; for (let x = 6.1; x < 13.8; x += 0.4) { g.fillRect(x, 22.72, 0.22, 0.08); g.fillRect(x, 25.2, 0.22, 0.08); } // give way dots
  g.fillStyle = yel; for (const x of [6.12, 6.27, 13.68, 13.83]) { g.fillRect(x, 9.6, 0.06, 13); g.fillRect(x, 25.4, 0.06, 8); }     // double yellows
  for (const z of [7.12, 7.27, 8.68, 8.83]) { g.fillRect(-6, z, 12, 0.06); g.fillRect(14, z, 12, 0.06); }
  g.save(); g.translate(8, 21.3); g.scale(1, 2.1); g.fillStyle = 'rgba(214,214,220,.55)'; g.font = '700 0.62px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('SLOW', 0, 0); g.restore();
  g.save(); g.translate(12.1, 12.4); g.scale(1, 1.6); g.fillStyle = 'rgba(214,170,60,.6)'; g.font = '700 0.55px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText('BUS STOP', 0, 0); g.restore();
  // skid marks up to the bus, oil, scorch, drains, cracks
  g.lineCap = 'round'; for (const o of [0, 0.5]) { g.strokeStyle = 'rgba(8,8,14,.45)'; g.lineWidth = 0.16; g.beginPath(); g.moveTo(11.8 + o, 27); g.bezierCurveTo(12 + o, 22, 9 + o, 19.5, 10.6 + o, 16.2); g.stroke(); }
  blot(10, 14.5, 4, 0.75); blot(9.7, 2.4, 3.6, 0.6); blot(12.5, 19.5, 1.2, 0.5); blot(7, 10.5, 1.3, 0.5); blot(17.6, 11, 1.6, 0.5); blot(2.6, 8.5, 1.8, 0.45); blot(8.5, 18.5, 1.8, 0.45);
  drains(g, [[8.4, 20.3], [11.2, 12.2], [3.2, 7.5]], [12.6, 17.8, 26.4].flatMap(z => [[6.1, z], [13.5, z]])); cracks(g, R); silkOn(g, R, 9.7, 2);
  },
  houses(put) {
  put({ kind: 'station', w: 11.8, d: 3, wall: '#5c1f2a', sign: 'BELLWETHER STATION', signBg: '#1f2f63', signFg: '#f4f0e8', signY: 2.32, glow: 0.7 }, 10, 1, 0);
  put({ w: 4, d: 4, floors: 3, seed: 11, ground: 'shop', color: '#2d6b56', lit: true, sign: 'THE LANTERN', font: 'Georgia, serif' }, 4, 18, 1);
  put({ w: 4, d: 4, floors: 3, seed: 12, ground: 'shop', color: '#7a2f55', lit: true, awning: true, sign: 'NIGHT CAFE', neon: 'OPEN LATE', neonC: '#ff5f9f' }, 4, 22, 1);
  put({ w: 4, d: 4, floors: 2, seed: 13, ground: 'door', color: '#3f5f8f', lit: true }, 4, 26, 1); put({ w: 4, d: 4, floors: 3, seed: 14, ground: 'shop', color: '#4a4f77', sign: 'HARDWARE' }, 4, 30, 1);
  put({ w: 2.9, d: 3, floors: 3, seed: 21, ground: 'door', color: '#6b2f3a' }, 3, 3.5, 1, [1]); put({ w: 1.9, d: 4, floors: 2, seed: 22, ground: 'plain', color: '#444' }, 2, 6, 1, [1]);
  put({ w: 2.9, d: 3, floors: 3, seed: 23, ground: 'door', color: '#2f5f4a', lit: true }, 17, 3.5, 3); put({ w: 1.9, d: 4, floors: 2, seed: 24, ground: 'plain', color: '#444' }, 18, 6, 3);
  put({ w: 7, d: 2, floors: 3, seed: 31, ground: 'shop', color: '#8a5a2c', sign: 'PAWNBROKER', awning: true }, 16, 18.5, 3, [3, 1]);
  put({ w: 4, d: 4, floors: 3, seed: 33, ground: 'shop', color: '#2f6b4a', lit: true, sign: 'LAUNDERETTE', neon: '24 HOURS', neonC: '#7dffb0' }, 16, 26, 3); put({ w: 4, d: 4, floors: 2, seed: 34, ground: 'door', color: '#6b3f2f' }, 16, 30, 3);
  put({ w: 6, d: 4, floors: 3, seed: 41, ground: 'plain', color: '#444', flat: true, wall: '#4c4a60' }, 20.1, 12, 3); put({ w: 7, d: 4, floors: 2, seed: 42, ground: 'plain', color: '#444', flat: true, wall: '#564a58' }, 20.1, 18.6, 3); put({ w: 5, d: 4, floors: 3, seed: 43, ground: 'plain', color: '#444' }, 20.1, 25, 3);
  put({ w: 6, d: 5, floors: 3, seed: 51, ground: 'shop', color: '#55456b', sign: 'BOOKS' }, -3, 5.6, 0); put({ w: 6, d: 5, floors: 3, seed: 52, ground: 'plain', color: '#444' }, 23.2, 5.6, 0);
  },
  extra() {
  const wall = new Build(); wall.add(box(4, 1.5, 0.2, 0.02), '#7d4a4a', { p: [18, 0.75, 24], shade: 0.4 }); wall.add(box(4.05, 0.09, 0.28, 0.02), '#a8a2aa', { p: [18, 1.53, 24] }); wall.add(box(0.2, 1.5, 0.2, 0.02), '#7d4a4a', { p: [16, 0.75, 24] }); return wall;
  },
};
// ---------- putting it together ----------
export function buildCity(level) {
  const D = level.handmade ? BELLWETHER : level.place ? place(level) : scenery(level), g = new THREE.Group(), out = { group: g, props: [], houses: [], glows: [], tops: [] }; U.uGrid.value.set(level.w, level.h);
  const LM = glowMap(D.pools, 12), SM = glowMap(D.spots, 12), more = out.lights = new Map(); out.lampsIn = D.lampsIn; U.uLight.value = LM; U.uSpots.value = SM;
  // light that comes and goes: flares, and lamps being switched back on. lit: [{ x, z, r, c, k, spot }]
  const out1 = new Map(), dim = l => { const k = out1.get(l); return k === undefined ? l : { ...l, k: (l.k ?? 1) * k }; }, redo = () => { const all = [...more.values()].flat(); glowMap([...D.pools.map(dim), ...all], 12, LM); glowMap([...D.spots.map(dim), ...all.filter(l => l.spot).map(l => ({ ...l, r: l.spot, k: 1 }))], 12, SM); };
  out.light = (id, lit) => { if (lit) more.set(id, lit); else if (!more.delete(id)) return; redo(); };
  // the light a clutch at x, z gives off, going out. k: how much is left
  out.snuff = (x, z, k) => { const mine = l => ['#c77dff', '#ff7ab8'].includes(l.c) && Math.hypot(l.x - x, l.z - z) < 2.2, step = Math.round(k * 5) / 5; for (const l of out.glows) if (l.c === '#c77dff' && Math.hypot(l.p[0] - x, l.p[2] - z) < 1.6) l.fade = k; const all = [...D.pools, ...D.spots].filter(mine); if (!all.length || all.every(l => out1.get(l) === step)) return; for (const l of all) out1.set(l, step); redo(); }; const wet = U.uWet.value = wetMap(level, D); out.air = D.air;
  const P = paintGround(level, D); MAT.ground = toon({ map: P.t, ground: true, gloss: D.gloss });
  const pg = D.at ? D.lie(P, g) : new THREE.PlaneGeometry(P.W, P.D); if (!D.at) { pg.rotateX(-Math.PI / 2); pg.translate(P.W / 2 - P.OX, 0, P.D / 2 - P.OZ); pg.setAttribute('glow', new THREE.Float32BufferAttribute([0, 0, 0, 0], 1)); const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); }
  const ground = new THREE.Mesh(pg, MAT.ground); ground.receiveShadow = true; g.add(ground);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: D.void || 0x0b0e1c })); far.position.set(10, D.drop || -0.03, 14); g.add(far);

  // kerbs, street furniture that nobody can hide behind
  const s = new Build(), kerb = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; s.add(box(x0 === x1 ? 0.16 : L / n - 0.02, 0.1, x0 === x1 ? L / n - 0.02 : 0.16, 0.02), k % 2 ? '#8f92a4' : '#9a9daf', { p: [x0 + (x1 - x0) * t, 0.03, z0 + (z1 - z0) * t], noInk: true }); } };
  if (D.edge) D.edge(s); else if (level.handmade) { kerb(6, 9, 6, 34); kerb(14, 9, 14, 34); kerb(-6, 7, 26, 7); kerb(-6, 9, 6, 9); kerb(14, 9, 26, 9); } else { const at = groundAt(level), hard = k => k === 'p' || k === 'i'; for (let z = -6; z < 34; z++) for (let x = -6; x < 26; x++) { if (hard(at(x, z)) !== hard(at(x + 1, z))) kerb(x + 1, z, x + 1, z + 1); if (hard(at(x, z)) !== hard(at(x, z + 1))) kerb(x, z + 1, x + 1, z + 1); } }
  for (const l of D.lamps) {
    if (D.lamp && !(D.inside && l.z >= 24)) { const h = D.lamp(s, l); if (h && (!l.off || l.later !== undefined)) out.glows.push({ later: l.later, ...h }); continue; }
    const x = l.x, z = l.z, side = x < 10 ? 1 : -1, iron = '#262a3e'; s.add(cyl(0.13, 0.17, 0.4, 8), iron, { p: [x, 0.2, z] }); s.add(cyl(0.05, 0.075, 3.1, 8), iron, { p: [x, 1.75, z] }); s.add(ring(0.3, 0.035, 10, Math.PI / 2), iron, { p: [x + side * 0.3, 3.2, z], r: [0, side > 0 ? 0 : Math.PI, Math.PI / 2] }); s.add(cyl(0.07, 0.2, 0.18, 8), iron, { p: [x + side * 0.33, 3.45, z] }); s.add(ball(0.13, 10, 8), l.off ? '#3a3e55' : '#ffe2b0', { p: [x + side * 0.33, 3.32, z], glow: l.off ? 0 : 2, noInk: true });
    if (!l.off || l.later !== undefined) out.glows.push({ p: [x + side * 0.33, 3.3, z], c: l.c, s: 3.2, k: 0.75, later: l.later });
  }
  for (const [x, z] of D.beacons) { for (let k = 0; k < 6; k++) s.add(cyl(0.05, 0.05, 0.32, 8), k % 2 ? '#14151f' : '#e8e6ea', { p: [x, 0.16 + k * 0.32, z], shade: 0 }); s.add(ball(0.17, 12, 9), '#ffab2e', { p: [x, 2.08, z], glow: 1.3 }); out.glows.push({ p: [x, 2.08, z], c: '#ff9a2e', s: 1.3, k: 0.55, blink: 1 }); }
  // walls you can see over from above: the shop, and the yard
  const wallH = 1.5; for (const w of level.walls) {
    const e = w.side === 'e', cx = e ? w.x + 1 : w.x + 0.5, cz = e ? w.z + 0.5 : w.z + 1; s.at(cx, 0, cz, e ? Math.PI / 2 : 0); if (D.wall?.(s, w, wallH)) continue;
    if (w.kind === 'brick') { s.add(box(1.02, 1.5, 0.2, 0.02), '#7d4a4a', { p: [0, 0.75, 0], shade: 0.4 }); s.add(box(1.06, 0.09, 0.28, 0.02), '#a8a2aa', { p: [0, 1.53, 0] }); const R = rng(w.z * 9); for (let k = 0; k < 9; k++) for (const q of [-1, 1]) s.add(box(0.2, 0.08, 0.02, 0.005), R() < 0.5 ? '#935a58' : '#66393d', { p: [(R() - 0.5) * 0.8, 0.15 + R() * 1.2, q * 0.1], noInk: true, shade: 0 }); }
    else if (w.kind === 'rail') { for (let k = 0; k < 6; k++) { s.add(cyl(0.022, 0.022, 0.86, 6), '#1c2032', { p: [-0.42 + k * 0.17, 0.43, 0], noInk: true }); s.add(ball(0.035, 6, 5), '#2c3148', { p: [-0.42 + k * 0.17, 0.88, 0], noInk: true }); } for (const y of [0.16, 0.74]) s.add(box(1.02, 0.05, 0.05, 0.01), '#262b40', { p: [0, y, 0] }); }
    else if (w.kind === 'parapet') { s.add(box(1.02, 0.6, 0.24, 0.02), '#6f6a7c', { p: [0, 0.3, 0], shade: 0.4 }); s.add(box(1.06, 0.12, 0.36, 0.03), '#a09bab', { p: [0, 0.66, 0] }); }
    else if (w.kind === 'wall') { s.add(box(1.02, wallH, 0.18, 0.02), '#2f6470', { p: [0, wallH / 2, 0], shade: 0.35 }); s.add(box(1.02, 0.04, 0.18, 0.005), '#0c1220', { p: [0, wallH + 0.01, 0], shade: 0, noInk: true }); }
    else { s.add(box(1.02, 0.6, 0.18, 0.02), '#2f6470', { p: [0, 0.3, 0], shade: 0.35 }); s.add(box(1.02, 0.07, 0.26, 0.02), '#d6d0c6', { p: [0, 0.62, 0] }); for (const q of [-0.48, 0.48]) s.add(box(0.07, 0.9, 0.12, 0.01), '#d6d0c6', { p: [q, 1.05, 0] }); s.add(box(1.02, 0.08, 0.16, 0.01), '#0c1220', { p: [0, wallH, 0], shade: 0 }); if ((w.x + w.z) % 3) for (const a of [0.5, -0.7]) s.add(slab([[-0.4, -0.38], [-0.1, -0.38], [-0.38, 0.1 + a * 0.2]], 0.015), '#bfe8ff', { p: [a > 0 ? 0 : 0.0, 1.02, 0], r: [0, a > 0 ? 0 : Math.PI, 0], glow: 0.25, noInk: true }); }
  }
  s.at(0, 0, 0);
  if (level.shop) {   // the back wall of the shop, its door frame, and papers by the counter
    const q = level.shop, back = q.flip ? q.x + q.w : 0, front = q.flip ? q.x : q.x + q.w, gap = [...Array(q.d).keys()].filter(k => !level.walls.some(w => w.side === 'e' && w.x === front - 1 && w.z === q.z + k)); for (const k of gap.flatMap(k => [k, k + 1]).filter((k, n, a) => a.indexOf(k) === a.lastIndexOf(k))) s.add(box(0.2, wallH, 0.1, 0.01), '#d6d0c6', { p: [front, wallH / 2, q.z + k] }); if (level.handmade) for (const x of [2, 3]) s.add(box(0.1, wallH, 0.2, 0.01), '#d6d0c6', { p: [x, wallH / 2, 10] });
    s.add(box(0.12, wallH, q.d, 0.02), '#2f6470', { p: [back + (q.flip ? 0.02 : -0.02), wallH / 2, q.z + q.d / 2] }); s.add(box(0.13, 0.04, q.d, 0.005), '#0c1220', { p: [back + (q.flip ? 0.02 : -0.02), wallH + 0.01, q.z + q.d / 2], noInk: true });
    const news = sign(D.shopSign, 4.4, 0.42, '#173a44', '#bff0ff', 1); news.position.set(front + (q.flip ? -0.14 : 0.14), 1.42, q.z + q.d / 2 - 0.1); news.rotation.y = q.flip ? -Math.PI / 2 : Math.PI / 2; g.add(news); out.glows.push({ p: [front + (q.flip ? -0.4 : 0.4), 1.4, q.z + q.d / 2 - 0.1], c: '#8fe0ff', s: 4.5, k: 0.2 });
  }
  if (level.handmade) { s.add(box(0.7, 0.05, 1.6, 0.01), '#8a3f3f', { p: [0.5, 0.03, 14.6] }); for (let k = 0; k < 5; k++) s.add(box(0.24, 0.2, 0.2, 0.01), ['#e8b23c', '#4a8fd0', '#d8443c', '#58a864', '#e8e2dc'][k], { p: [0.3 + (k % 2) * 0.3, 0.12 + (k > 2 ? 0.2 : 0), 15 - k * 0.22] }); }
  // litter: papers, cones, broken glass
  const R = rng(99); if (D.litter) D.litter(s, R); else for (let k = 0; k < 70; k++) { const x = R() * 20, z = R() * 28, q = level.ground[Math.floor(z)][Math.floor(x)]; if (q === '#' || q === 'i' || q === 'w') continue; s.add(box(0.14 + R() * 0.1, 0.012, 0.1 + R() * 0.08, 0.002), R() < 0.7 ? '#c9c5cf' : '#d8a05c', { p: [x, 0.02, z], r: [0, R() * 7, 0], noInk: true, shade: 0 }); }
  // what's left of a clutch once it's been dealt with: only the scene after the nest is beaten asks for it
  if (level.burnt) for (const [x, z, far] of level.burnt) for (let k = 0; k < far * 18; k++) { const a = R() * 7, r = Math.sqrt(R()) * far, hot = k % 6 === 0, q = hot ? 0.09 + R() * 0.07 : 0.12 + R() * 0.2 * (1.5 - r * 0.6); s.add(ball(q, 7, 5), !hot ? ['#17121d', '#211a28', '#2c222f'][k % 3] : '#ff7a3c', { p: [x + Math.cos(a) * r, hot ? q * 1.8 : q * 0.35, z + Math.sin(a) * r], r: [0, R() * 7, 0], ...(hot ? { noInk: true, shade: 0 } : {}) }); }
  if (!level.burnt) for (const [x, z] of D.cones) { s.add(cyl(0.03, 0.15, 0.42, 9), '#f0642c', { p: [x, 0.23, z] }); s.add(cyl(0.085, 0.11, 0.1, 9), '#f4eee8', { p: [x, 0.27, z], noInk: true }); s.add(box(0.36, 0.04, 0.36, 0.01), '#d2501f', { p: [x, 0.02, z] }); }
  g.add(s.mesh());

  // things that give cover
  level.props.forEach((p, n) => { const b = new Build(); PROPS[p.kind](b, p); const m = b.mesh(); m.position.set(p.x + p.w / 2, 0, p.z + p.d / 2); g.add(m); out.props[n] = m; });
  out.glows.push(...D.glows);
  const vanSign = sign('S.A.F.E.', 1.3, 0.42, '#2a3147', '#f4f0e8', 0.4, '"Saira Stencil One", sans-serif'); vanSign.position.set(11.98 - 0.76, 1.05, 26.55); vanSign.rotation.y = -Math.PI / 2 + 0.06; g.add(vanSign); const vs2 = vanSign.clone(); vs2.position.set(12.02 + 0.76, 1.05, 26.5); vs2.rotation.y = Math.PI / 2 + 0.06; g.add(vs2); out.signs = [vanSign, vs2];

  // the buildings. face: which way the front looks (0 south, 1 east, 2 north, 3 west)
  const put = (o, x, z, face, faces = [face]) => {
    const h = new THREE.Group(), b = o.kind === 'station' ? station(new Build()) : house(o), m = b.mesh(); h.add(m); h.position.set(x, 0, z); h.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][face]; g.add(h);
    if (o.sign) { const q = sign(o.sign, Math.min(o.w - 0.5, o.sign.length * 0.3 + 0.5), 0.36, o.signBg || mix(o.color, 0.8), o.signFg || '#f6ead2', o.glow ?? 0.3, o.font); q.position.set(0, o.signY || 1.98, 0.235 + (o.kind ? 0.03 : 0)); m.add(q); }
    if (o.neon) { const q = sign(o.neon, 1.5, 0.42, '#1b0f24', o.neonC, 1.5); q.position.set(0, 2.75, 0.3); m.add(q); const w = new THREE.Vector3(0, 2.75, 0.6).applyEuler(h.rotation).add(h.position); out.glows.push({ p: [w.x, w.y, w.z], c: o.neonC, s: 3, k: 0.4, house: out.houses.length }); }
    const stub = new Build(); stub.add(box(o.w, 0.5, o.d, 0.02), o.wall || '#4a3f55', { p: [0, 0.25, -o.d / 2], shade: 0.3 }); stub.add(box(o.w - 0.06, 0.03, o.d - 0.06, 0.005), '#171b31', { p: [0, 0.51, -o.d / 2], shade: 0, noInk: true }); const sm = stub.mesh(); sm.visible = false; h.add(sm);
    out.houses.push({ full: m, stub: sm, faces: faces.map(f => [[0, 1], [1, 0], [0, -1], [-1, 0]][f]), x, z });
  };
  D.houses(put, level); const x = D.extra?.(); if (x) g.add(x.mesh());
  // the inside of a building: outer walls that drop away when they're between you and the room, and a roof that's only there from the ground
  D.shell?.((full, low, x, z, faces, o = {}) => { const h = new THREE.Group(), m = full.mesh({ cast: false }), q = low ? low.mesh({ cast: false }) : new THREE.Group(); h.add(m, q); q.visible = false; for (const b of o.boards || []) m.add(b); g.add(h); out.houses.push({ full: m, stub: q, faces, x, z }); for (const l of o.glows || []) out.glows.push({ ...l, house: out.houses.length - 1 }); }, sign);
  out.dispose = () => { free(g); LM.dispose(); SM.dispose(); wet.dispose(); };
  return out;
}
