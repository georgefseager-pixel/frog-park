// The Life in the Corner kit: the five shy plushies and the little yellow blob, drawn the same way every time, at three sizes.
//
//   import { big, mid, tiny, stand } from './corner-kit.mjs';
//   s.draw(big('neko', { mood: 'happy' }), 3, 2);     // top left corner at (3, 2)
//   stand(s, mid('pengin', { arms: 'up' }), 18, 33);  // or: middle on x = 18, feet on row 33
//
// who: 'pengin' (green penguin, white tummy) | 'neko' (cream cat, patches) | 'tonkatsu' (round crumbed cutlet, pig snout)
//      'ebi' (pale yellow, two coral tail fins on her head) | 'littleebi' (her baby version: small, round, tiny fins)
//      | 'bigpengin' (tall, visor, striped waistcoat, hugs the blob) | 'blob'
// Sizes: call sizeOf(who, 'big' | 'mid' | 'tiny', opts), or see the sheet (corner-kit-demo).
// opts (all optional):
//   mood: 'calm' | 'happy' | 'sad' | 'asleep'    the blob's face NEVER changes, whatever happens: that is the joke
//   arms: 'in' | 'up' | 'none' (draw your own; big Pengin's always hold the blob, 'none' leaves blob and arms out)
//   flip: true     mirror left to right
// Each call returns a NEW Layer, outlined, shaded and see-through round it, with .cx (the column of its middle).
// Keep Pengin and Big Pengin off green, Neko off white and sand, Tonkatsu off orange, Ebi and the blob off yellow.
import { Layer, layer } from './draw.mjs';

const WS = 90, CX = 45, FY = 70; // the working sheet: feet stand on row FY
const wl = () => layer(WS, WS);

// Half width (w) and height (h) of each body, [big, mid]; e: eyes' distance from the middle; ey: eyes' height above the feet.
const LOOK = {
  pengin: { skin: 'G', lo: 'D', w: [13, 7], h: [28, 15], e: [6, 3], ey: [18, 10], top: 0.9 },
  neko: { skin: 'W', lo: 'S', w: [15, 8], h: [23, 12], e: [6, 3], ey: [11, 6], top: 0.92 },
  tonkatsu: { skin: 'O', lo: 'N', w: [14, 7.6], h: [25, 14], e: [7, 4], ey: [13, 7], top: 0.96 },
  ebi: { skin: 'Y', lo: 'O', w: [10, 6], h: [25, 14], e: [5, 3], ey: [14, 8], top: 0.96 },
  littleebi: { skin: 'Y', lo: 'O', w: [9.6, 6.4], h: [16, 11], e: [5, 3], ey: [10, 6], top: 1 },
  bigpengin: { skin: 'G', lo: 'D', w: [15, 9], h: [37, 22], e: [6, 3], ey: [25, 16], top: 0.84 },
  blob: { skin: 'Y', lo: 'O', w: [6, 4], h: [14, 8], e: [3, 2], ey: [8, 4], top: 1 },
};

// A soft egg on the ground: `top` is how wide the upper half is beside the lower.
function egg(l, w, h, top, c) {
  return l.where((x, y) => {
    const t = (FY - y + 0.5) / h; if (t < 0 || t > 1) return false;
    const a = t < 0.36 ? Math.sqrt(1 - 0.5 * ((0.36 - t) / 0.36) ** 2.4) : Math.sqrt(Math.max(0, 1 - ((t - 0.36) / 0.64) ** 2.9)) * (1 - (1 - top) * Math.min(1, (t - 0.36) / 0.4));
    return Math.abs(x - CX) <= w * a;
  }, c);
}

function face(l, who, L, k, mood) {
  const isBig = k === 0, e = L.e[k], y = FY - L.ey[k], x = CX;
  if (who === 'blob') { // always the same
    for (const s of [-1, 1]) l.rect(x + s * e, y, x + s * e, y + (isBig ? 1 : 0), 'K');
    return l.rect(x - 1, y + (isBig ? 3 : 2), x + 1, y + (isBig ? 3 : 2), 'K');
  }
  for (const s of [-1, 1]) {
    const c = x + s * e;
    if (isBig) {
      if (mood === 'happy') l.px('K', [c - 2, y + 1], [c - 1, y], [c, y], [c + 1, y], [c + 2, y + 1]);
      else if (mood === 'asleep') l.px('K', [c - 2, y], [c - 1, y + 1], [c, y + 1], [c + 1, y + 1], [c + 2, y]);
      else l.rect(c - (s > 0 ? 0 : 1), y - 1, c + (s > 0 ? 1 : 0), y + 1, 'K');
      if (mood === 'sad') l.px('K', [c - s, y - 4], [c, y - 3], [c + s, y - 3]);
      if (who !== 'bigpengin') l.rect(c + s * 3 - 1, y + 3, c + s * 3 + 1, y + 4, 'M');
    } else {
      if (mood === 'happy') l.px('K', [c - 1, y + 1], [c, y], [c + 1, y + 1]);
      else if (mood === 'asleep') l.px('K', [c - 1, y], [c, y + 1], [c + 1, y]);
      else l.rect(c, y, c, y + 1, 'K');
      if (who !== 'bigpengin') l.set(c + s, y + 2, 'M');
    }
  }
  const open = mood === 'happy', wob = mood === 'sad';
  if (who === 'pengin' || who === 'bigpengin') {
    if (isBig) { l.rows(x - 3, y + 1, ['.KKKKK.', 'KYYYYOK', open ? 'KOOOOOK' : '.KKKKK.', ...(open ? ['.KRRRK.', '..KKK..'] : [])]); } else { l.rect(x - 1, y + 1, x + 1, y + 2, 'Y').rect(x - 1, y + 2, x + 1, y + 2, 'O'); if (open) l.px('R', [x, y + 3]); }
  } else if (who === 'tonkatsu') {
    if (isBig) l.rows(x - 4, y - 1, ['..MMMMM..', '.MMMMMMM.', '.MUMMMUM.', '.MUMMMUM.', '..MMMMM..']); else l.rows(x - 2, y, ['MMMMM', 'MUMUM', '.MMM.']);
    const my = y + (isBig ? 6 : 4);
    if (open) l.px('K', [x - 1, my], [x, my + (isBig ? 1 : 0)], [x + 1, my]); else if (wob) l.px('K', [x - 1, my + 1], [x, my], [x + 1, my + 1]);
  } else {
    if (who === 'neko') { l.rect(x - (isBig ? 1 : 0), y + 2, x + (isBig ? 1 : 0), y + 2, 'M'); if (isBig) for (const s of [-1, 1]) l.px('K', [x + s * 11, y + 2], [x + s * 12, y + 2], [x + s * 11, y + 5], [x + s * 12, y + 5]); }
    const my = y + (who === 'neko' || (open && !isBig) ? 4 : 3);
    if (open) { if (isBig) l.rows(x - 2, my, ['KKKKK', 'KRRRK', '.KKK.']); else if (/ebi/.test(who)) l.px('K', [x, my]); else l.px('K', [x - 1, my - 1], [x + 1, my - 1], [x, my]); }
    else if (wob) l.px('K', [x - 1, my + 1], [x, my], [x + 1, my + 1]);
    else l.rect(x - (isBig ? 1 : 0), my, x + (isBig ? 1 : 0), my, 'K');
  }
  if (wob) { if (isBig) l.rect(x + e, y + 3, x + e + 1, y + 5, 'C'); else l.rect(x + e, y + 3, x + e, y + 4, 'C'); }
  return l;
}

// Two stubby arms: curved lines on the front (in), or little paws raised beside the body (up).
function arms(out, who, L, k, pose, ink) {
  const isBig = k === 0, w = L.w[k], base = FY - L.ey[k];
  for (const s of [-1, 1]) {
    const a = wl();
    if (pose === 'up' && who === 'littleebi' && isBig) a.ell(CX + s * 10, base + 3, 2, 2.6, L.skin).outline(ink);
    else if (pose === 'up' && who === 'littleebi') a.rect(CX + s * 8 - (s < 0 ? 1 : 0), base + 1, CX + s * 8 + (s > 0 ? 1 : 0), base + 2, L.skin).outline(ink);
    else if (pose === 'up') { const x = CX + s * (w + (isBig ? 1 : 0.5)), y = base + (isBig ? 5 : 3); a.ell(x, y, isBig ? 2.6 : 1.4, isBig ? 3.4 : 1.6, L.skin).outline(ink).edge(L.skin, L.lo, 'b', { against: ink }); }
    else if (isBig) a.ell(CX + s * (who === 'littleebi' ? 3.6 : 4.6), base + (who === 'littleebi' ? 7 : 9.4), who === 'littleebi' ? 2.2 : 2.7, who === 'littleebi' ? 1.6 : 2.2, L.skin).outline(ink); else a.rect(CX + s * 2 - (s < 0 ? 1 : 0), base + 5, CX + s * 2 + (s > 0 ? 1 : 0), base + 5, ink);
    out.draw(a);
  }
}

function make(who, k, o = {}) {
  const L = LOOK[who]; if (!L) throw new Error(`corner-kit: nobody called "${who}"`);
  const isBig = k === 0, w = L.w[k], h = L.h[k], out = wl(), mood = o.mood || 'calm', pose = o.arms || (mood === 'happy' ? 'up' : 'in'), top = FY - h + 1;
  const crumbs = who === 'tonkatsu' || who === 'ebi' || who === 'littleebi';
  if (who === 'ebi') { // her tail fins, like two ears
    for (const s of [-1, 1]) {
      const f = wl(), sad = mood === 'sad';
      if (isBig) { if (sad) f.ell(CX + s * 6, top - 1, 5, 2.4, 'R'); else f.ell(CX + s * 3.6, top - 4, 2.7, 6, 'R'); } else if (sad) f.rect(CX + Math.min(s, s * 5), top - 1, CX + Math.max(s, s * 5), top, 'R'); else f.rect(CX + Math.min(s, s * 3), top - 4, CX + Math.max(s, s * 3), top + 1, 'R');
      f.outline().edge('R', 'U', 'r', { against: 'K' }); if (isBig) f.px('O', sad ? [CX + s * 5, top - 1] : [CX + s * 3, top - 5], sad ? [CX + s * 4, top - 1] : [CX + s * 3, top - 4]);
      out.draw(f);
    }
  }
  if (who === 'littleebi') for (const s of [-1, 1]) { // the same, but only just grown
    const f = wl(), sad = mood === 'sad';
    if (isBig) { if (sad) f.ell(CX + s * 4.5, top, 3.4, 1.8, 'R'); else f.ell(CX + s * 2.6, top - 1.5, 2, 3.6, 'R'); } else if (sad) f.rect(CX + Math.min(s, s * 4), top, CX + Math.max(s, s * 4), top, 'R'); else f.rect(CX + Math.min(s, s * 2), top - 2, CX + Math.max(s, s * 2), top + 1, 'R');
    f.outline(); if (isBig) f.edge('R', 'U', 'r', { against: 'K' }).px('O', sad ? [CX + s * 4, top - 1] : [CX + s * 2, top - 3]);
    out.draw(f);
  }
  if (who === 'neko') for (const s of [-1, 1]) {
    const c = s < 0 ? 'W' : 'N', e = wl();
    if (isBig) e.poly([[CX + s * 5, top + 4], [CX + s * 10, top - 5], [CX + s * 13, top + 7]], c).outline().poly([[CX + s * 8, top + 1], [CX + s * 10, top - 2], [CX + s * 11, top + 2]], 'M');
    else e.poly([[CX + s * 3, top + 1], [CX + s * 5, top - 2], [CX + s * 7, top + 3]], c).outline().px('M', [CX + s * 5, top], [CX + s * 5, top + 1]);
    out.draw(e);
  }
  const b = egg(wl(), w, h, L.top, L.skin);
  if (crumbs && (isBig || !/ebi/.test(who))) { const was = b.clone(); b.where((x, y) => was.g[y][x] !== null && (was.get(x - 1, y) === null || was.get(x + 1, y) === null) && y % 4 === 1 && y > top + 2, '.'); }
  b.outline().edge(L.skin, L.lo, 'br', { against: 'K' });
  const on = (test, c) => b.where((x, y) => b.g[y][x] !== null && b.g[y][x] !== 'K' && test(x, y), c);
  if (who === 'pengin') on((x, y) => ((x - CX) / (w * 0.6)) ** 2 + ((y - FY) / (h * 0.44)) ** 2 <= 1, 'W');
  if (who === 'tonkatsu') { for (const [x, y] of [[-0.55, 0.8], [0.1, 0.88], [0.6, 0.75], [-0.75, 0.42], [0.78, 0.35], [-0.35, 0.12], [0.3, 0.1]]) { const px = Math.round(CX + x * w), py = Math.round(FY - y * h); on((xx, yy) => yy === py && xx >= px && xx <= px + (isBig ? 1 : 0), 'Y'); if (isBig) on((xx, yy) => yy === py + 1 && xx >= px + 1 && xx <= px + 2, 'N'); } }
  if (who === 'neko') {
    on((x, y) => ((x - (CX + w * 0.45)) / (w * 0.42)) ** 2 + ((y - top - 1) / (h * 0.3)) ** 2 <= 1, 'N');
    on((x, y) => ((x - (CX + w)) / (w * 0.24)) ** 2 + ((y - (FY - h * 0.55)) / (h * 0.16)) ** 2 <= 1, 'N');
  }
  if (who === 'bigpengin') { // the waistcoat
    const y0 = FY - (isBig ? 20 : 12), y1 = FY - (isBig ? 5 : 3), st = isBig ? 3 : 2;
    on((x, y) => y >= y0 && y <= y1, 'W'); on((x, y) => y >= y0 && y <= y1 && Math.floor(Math.abs(x - CX) / st) % 2 === 1, 'R'); on((x, y) => y === y0 - 1 || y === y1 + 1, 'K');
  }
  out.draw(b);
  // feet stick out a little at the bottom
  if (who !== 'neko' && who !== 'tonkatsu') for (const s of [-1, 1]) {
    const c = /pengin/.test(who) ? 'Y' : L.skin, f = Math.round(w * 0.5);
    out.draw(isBig && who !== 'blob' ? wl().rrect(CX + s * f - 3, FY, CX + s * f + 3, FY + 1, 1, c).outline() : wl().rect(CX + s * f - 1, FY + 1, CX + s * f + 1, FY + 1, c).outline());
  }
  if (who === 'neko') { const t = wl(); if (isBig) t.curve([CX + 14, FY - 6], [CX + 9, FY + 1], [CX, FY - 2], 'N', 5); else t.rect(CX + 1, FY - 1, CX + 6, FY, 'N').rect(CX + 5, FY - 3, CX + 7, FY - 1, 'N'); out.draw(t.outline()); }
  face(out, who, L, k, mood);
  if (who === 'bigpengin') { // the visor: a white band, and a red peak out over the left eye
    const vy = top + (isBig ? 3 : 1), v = wl();
    if (isBig) v.rect(CX - 11, vy, CX + 11, vy + 1, 'W').rrect(CX - 14, vy + 2, CX + 1, vy + 3, 1, 'R'); else v.rect(CX - 6, vy, CX + 6, vy, 'W').rect(CX - 8, vy + 1, CX, vy + 1, 'R');
    out.draw(v.outline());
    if (pose !== 'none') {
      const m = make('blob', k, {}), dx = CX - m.cx, dy = FY - (isBig ? 4 : 2) - m.h + 1, vb = wl().draw(m, dx, dy);
      if (isBig) vb.draw(wl().rect(CX - 4, dy, CX + 4, dy, 'W').rect(CX - 7, dy + 1, CX + 1, dy + 1, 'R').outline()); else vb.rect(CX - 2, dy, CX + 2, dy, 'W').rect(CX - 4, dy + 1, CX, dy + 1, 'R');
      out.draw(vb);
      for (const s of [-1, 1]) out.draw((isBig ? wl().ell(CX + s * 8, FY - 11, 3.4, 2.4, 'G') : wl().rect(CX + s * 5 - 1, FY - 6, CX + s * 5 + 1, FY - 5, 'G')).outline());
    }
  } else if (pose !== 'none' && who !== 'blob') arms(out, who, L, k, pose, isBig || pose === 'up' ? (who === 'neko' && pose !== 'up' ? 'S' : 'K') : L.lo);
  return crop(out, o.flip);
}

const TINY = {
  pengin: ['.GGGG.', 'GGGGGG', 'GKYYKG', 'GGWWGG', 'GWWWWG', '.Y..Y.'], neko: ['W...N.', 'WW.NN.', 'WWWWNN', 'WKWKWW', 'WWMWWN', '.WWNNN'],
  tonkatsu: ['.OOOO.', 'OOOOOO', 'OKMMKO', 'OOMMOO', 'NOOOON', '.NNNN.'], ebi: ['R.R.', 'RRR.', 'YYYY', 'YKYK', 'YYYY', 'YYYY', 'O..O'],
  littleebi: ['R..R.', 'RRRR.', '.YYY.', 'YYYYY', 'YKYKY', 'YYYYY'],
  bigpengin: ['..GGGG..', 'WWWWWWW.', 'RRRRGGG.', 'GKGYGKG.', 'RWGGGWR.', 'RWYYYWR.', 'RWYYYWR.', '.GGGGG..', '.Y...Y..'], blob: ['.YY.', 'YYYY', 'KYYK', 'YYYY'],
};
function crop(l, flip) {
  let x0 = l.w, y0 = l.h, x1 = -1, y1 = -1;
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Layer(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.g[y - y0][x - x0] = l.g[y][x];
  out.cx = CX - x0;
  if (flip) { out.flipX(); out.cx = out.w - 1 - out.cx; }
  return out;
}
export const big = (who, opts) => make(who, 0, opts);
export const mid = (who, opts) => make(who, 1, opts);
export const tiny = (who, opts = {}) => { const T = TINY[who], l = wl(); T.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') l.set(CX - (T[0].length >> 1) + x, 40 + y, c); })); return crop(l.outline(), opts.flip); };
export function sizeOf(who, size, opts) { const l = { big, mid, tiny }[size](who, opts); return { w: l.w, h: l.h, cx: l.cx }; }
// Draws one onto a scene with its middle on column x and its lowest row on row footY.
export const stand = (scene, l, x, footY) => scene.draw(l, Math.round(x) - l.cx, footY - l.h + 1);
