// The Carollers, part one: music and song. 44 x 44.
// A snowy Christmas evening: golden light from lanterns and windows against deep
// blue dusk and white snow, with reds and greens for cheer.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// The flare of a brass instrument: a round brush that swells from r0 to r1 as it
// follows a curve from a to c, pulled towards b.
const flare = (l, a, b, c, r0, r1, col, pow = 2) => {
  for (let i = 0; i <= 100; i++) {
    const u = i / 100, v = 1 - u, r = r0 + (r1 - r0) * u ** pow;
    const fx = v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], fy = v * v * a[1] + 2 * v * u * b[1] + u * u * c[1];
    l.where((x, y) => Math.hypot(x - fx, y - fy) <= r, col);
  }
  return l;
};

// Music notes, stamped with their top left at (x, y).
const GLYPH = {
  quaver: ['..X..', '..XX.', '..X.X', '..X..', '.XX..', 'XXX..', 'XX...'],
  crotchet: ['..X', '..X', '..X', '.XX', 'XXX', 'XX.'],
  pair: ['..XXXXX', '..XXXXX', '..X...X', '..X...X', '.XX..XX', 'XXX.XXX', 'XX..XX.'],
};
const note = (l, x, y, c, kind = 'quaver') => l.rows(x, y, GLYPH[kind].map((r) => r.replace(/X/g, c)));

// A holly leaf from (x, y), `len` long, pointing `deg` degrees (0 = right, 270 = up): spiky, with a dark rib.
const holly = (l, x, y, len, deg, c = 'G', rib = 'D') => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), w = len * 0.36;
  const at = (u, v) => [x + co * u * len - si * v * w, y + si * u * len + co * v * w];
  const side = [[0, 0], [0.14, 0.75], [0.3, 0.4], [0.5, 1], [0.7, 0.4], [0.84, 0.7], [1, 0]];
  l.poly([...side.map(([u, v]) => at(u, v)), ...side.slice(1, -1).reverse().map(([u, v]) => at(u, -v))], c);
  return l.line(...at(0.1, 0), ...at(0.8, 0), rib);
};

// A little cottage under snow: walls from x0 to x1, a snowy roof up to `peak`.
const cottage = (x0, x1, eaves, base, peak, wall = 'U') => {
  const l = part().rect(x0 + 1, eaves, x1 - 1, base, wall);
  return l.poly([[x0, eaves], [(x0 + x1) / 2, peak], [x1, eaves]], 'W');
};

export const pictures = [
  ['star lantern', () => {
    const s = scene(S, S, 'V');
    s.circ(21.5, 14.5, 18, 'B');
    // the village, far below, under snow
    s.ell(9, 39, 14, 2.6, 'W').ell(35, 39.5, 14, 3, 'W').band(40, 43, 'W');
    const h1 = cottage(1, 11, 32, 39, 27).rect(8, 27, 9, 30, 'U').rect(8, 26, 9, 26, 'W').outline();
    h1.rect(3, 34, 4, 35, 'Y').rect(7, 35, 8, 39, 'N').rect(2, 32, 10, 32, 'S').px('O', [4, 35], [3, 35]);
    const h2 = cottage(32, 42, 31, 39, 26).outline();
    h2.rect(34, 33, 35, 34, 'Y').rect(38, 33, 39, 34, 'Y').rect(36, 36, 37, 39, 'N').rect(33, 31, 41, 31, 'S').px('O', [34, 34], [35, 34], [38, 34], [39, 34]);
    s.draw(h1).draw(h2);
    s.px('S', [13, 41], [14, 41], [15, 41], [28, 42], [29, 42], [30, 42], [3, 42], [4, 42], [39, 42], [40, 42], [24, 41], [25, 41]);
    // the star: folded paper with a candle inside
    const cx = 21.5, cy = 14.5, r = 13.5, pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    const star = part();
    for (let i = 0; i < 10; i++) star.poly([[cx, cy], pts[i], pts[(i + 1) % 10]], i % 2 ? 'Y' : 'O');
    star.circ(cx, cy, 3.3, 'W').outline();
    star.px('W', [21, 3], [21, 4], [20, 6], [11, 11], [12, 11]);
    const pole = part().rect(21, 20, 21, 41, 'A').rect(22, 20, 22, 41, 'N').outline();
    const bow = part().poly([[21, 29], [17, 27], [17, 31]], 'R').poly([[22, 29], [26, 27], [26, 31]], 'R');
    bow.line(20, 31, 18, 35, 'R').line(23, 31, 25, 35, 'R').outline();
    bow.px('U', [21, 29], [22, 29], [17, 31], [26, 31], [26, 30], [25, 35], [24, 33]);
    s.twinkle(28, 6, 'Y').twinkle(15, 6, 'Y').twinkle(32, 18, 'Y').twinkle(11, 18, 'Y');
    s.sprinkle('W', 16, 5, { only: 'V', avoid: star, y1: 36 }).sprinkle('W', 6, 9, { only: 'B', avoid: star, clear: 3 });
    return s.draw(pole).draw(star).draw(bow);
  }],

  ['french horn', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 3 });
    s.twinkle(38, 7, 'W').twinkle(5, 41, 'W').px('W', [30, 3], [41, 14], [2, 28], [24, 6], [39, 40]);
    const cx = 14.5, cy = 26.5, R = 12;
    const strap = part().rect(14, 0, 15, 10, 'R').outline();
    strap.rect(15, 0, 15, 10, 'U');
    // the coil
    const ring = part().circ(cx, cy, R, 'Y');
    ring.where((x, y) => Math.hypot(x - cx, y - cy) <= R - 4.6, '.');
    capsule(ring, 8, 17.5, 3, 10.5, 1.1, 'Y');
    capsule(ring, 2.8, 9.8, 2, 7.6, 1.5, 'S');
    ring.outline();
    ring.shade('Y', 'O').arc(cx, cy, R - 1, R - 1, 190, 258, 'W').arc(cx, cy, R - 2.3, R - 2.3, 100, 172, 'O').px('W', [2, 7], [2, 8]);
    // the valves
    const valves = part();
    for (const x of [10, 13, 16]) valves.rect(x, 24, x + 1, 28, 'Y').rect(x, 23, x + 1, 23, 'S');
    valves.outline();
    for (const x of [10, 13, 16]) valves.px('O', [x + 1, 25], [x + 1, 26], [x + 1, 27], [x + 1, 28]).px('W', [x, 23]);
    // the bell
    const E = [33.5, 23], tx = 0.309, ty = -0.951;
    const bell = flare(part(), [cx - 1, cy + R - 2.3], [27, 43], E, 2.3, 9.5, 'Y', 3);
    bell.where((x, y) => bell.get(x, y) && (x - E[0]) * tx + (y - E[1]) * ty > 0, '.');
    rell(bell, E[0], E[1], 9.8, 5, 18, 'Y');
    bell.outline();
    bell.shade('Y', 'O', { depth: 2 });
    rell(bell, E[0], E[1], 9.8, 5, 18, 'Y');
    rell(bell, E[0], E[1], 8.6, 3.9, 18, 'O');
    rell(bell, E[0] - 1.2, E[1] - 1, 6.2, 2.3, 18, 'N');
    bell.px('W', [25, 21], [26, 20], [25, 22]);
    const bow = part();
    rell(bow, 10.5, 12, 3.3, 2.3, 15, 'R');
    rell(bow, 18.5, 12, 3.3, 2.3, -15, 'R');
    bow.poly([[13, 14], [11, 18], [13, 19], [14, 15]], 'R').poly([[16, 14], [18, 18], [16, 19], [15, 15]], 'R').rect(13, 11, 16, 14, 'R').outline();
    bow.shade('R', 'U').px('U', [11, 12], [18, 12], [13, 12], [16, 12]).px('M', [8, 11], [9, 10], [14, 11], [9, 11], [8, 12], [17, 10], [18, 10], [10, 10]);
    return s.draw(strap).draw(ring).draw(valves).draw(bell).draw(bow);
  }],

  ['tuba', () => {
    const s = scene(S, S, 'P');
    s.band(27, 36, 'M').band(37, 43, 'W').ell(21.5, 37.5, 26, 2, 'W');
    for (const [x, y0] of [[3, 17], [40, 20]]) {
      for (let k = 0; k < 3; k++) s.poly([[x, y0 + k * 5], [x - 3 - k, y0 + 7 + k * 5], [x + 3 + k, y0 + 7 + k * 5]], 'D');
      for (let k = 0; k < 3; k++) s.px('W', [x, y0 + k * 5], [x - 1, y0 + 1 + k * 5], [x, y0 + 1 + k * 5], [x - 1, y0 + 2 + k * 5], [x - 2, y0 + 3 + k * 5]);
    }
    s.rect(9, 41, 35, 41, 'S').rect(13, 42, 31, 42, 'S');
    const t = part().ell(17, 29.5, 11.5, 11, 'Y');
    t.where((x, y) => ((x - 17) / 6) ** 2 + ((y - 29.5) / 6) ** 2 <= 1, '.');
    capsule(t, 7, 23, 3.5, 18.5, 1.1, 'Y');
    capsule(t, 3, 17.6, 2, 16, 1.6, 'S');
    const hw = (y) => (y <= 24 ? 4.3 + 9.2 * ((24 - y) / 12) ** 1.8 : 4.3);
    t.where((x, y) => y >= 12 && y <= 39 && Math.abs(x - 25) <= hw(y), 'Y');
    t.ell(25, 12, 13.5, 4.2, 'Y');
    // valve buttons
    for (const x of [8, 12, 16]) t.rect(x, 15, x, 22, 'S').rect(x - 1, 13, x + 1, 14, 'S');
    t.outline();
    t.shade('Y', 'O', { depth: 2 });
    t.ell(25, 12, 13.5, 4.2, 'Y').ell(25, 12.2, 12, 3.1, 'O').ell(24, 11.8, 9, 2, 'N');
    for (let y = 18; y <= 23; y++) t.px('K', [Math.round(25 - hw(y)) - 1, y]);
    for (const x of [8, 12, 16]) t.px('W', [x - 1, 13], [x, 13]);
    t.px('W', [16, 16], [17, 17], [17, 18], [18, 19], [7, 26], [7, 27], [7, 28], [8, 25], [12, 9], [13, 9], [14, 8]);
    const sprig = part();
    holly(sprig, 24, 10, 8, 215);
    holly(sprig, 26, 10, 8, 325);
    holly(sprig, 25, 10, 9, 272);
    sprig.outline();
    sprig.circ(23, 10.5, 1.4, 'R').circ(27, 10.5, 1.4, 'R').circ(25, 9, 1.4, 'R').px('W', [22, 10], [26, 10], [24, 8]);
    s.sprinkle('W', 14, 3, { only: 'P', avoid: t });
    return s.draw(t).draw(sprig);
  }],

  ['sleigh bells', () => {
    const s = scene(S, S, 'B');
    for (let y = 2, r = 0; y < S; y += 7, r++) for (let x = 3 + (r % 2) * 5; x < S; x += 10) s.twinkle(x, y, r % 2 ? 'C' : 'W', 1);
    s.ell(21.5, 45, 30, 5, 'W').px('S', [8, 42], [9, 42], [10, 42], [30, 42], [31, 42], [32, 42], [33, 42]);
    const cx = 21.5, cy = 21.5, R = 14;
    const strap = part().where((x, y) => y >= cy - 4 && Math.abs(Math.hypot(x - cx, y - cy) - R) <= 2.4, 'N');
    for (const sx of [-1, 1]) strap.poly([[cx + sx * 16.2, cy - 3], [cx + sx * 11.4, cy - 3], [cx + sx * 0.2, 4], [cx + sx * 4.6, 4]], 'N');
    strap.outline();
    // stitching down the middle, and a buckle
    for (let a = 150; a <= 390; a += 9) strap.px('A', [Math.round(cx + Math.cos((a * Math.PI) / 180) * R), Math.round(cy + Math.sin((a * Math.PI) / 180) * R)]);
    for (let k = 0; k < 5; k++) strap.px('A', [Math.round(10 + k * 2.2), Math.round(15 - k * 2.4)], [Math.round(33 - k * 2.2), Math.round(15 - k * 2.4)]);
    const buckle = part().rect(27, 9, 32, 13, 'S').outline();
    buckle.rect(28, 10, 31, 12, 'N').px('W', [27, 9], [28, 9], [27, 10]).px('S', [29, 11], [30, 11]).px('K', [32, 12], [32, 13], [31, 13]);
    const jingle = (x, y, r = 4.4) => bit((l) => {
      l.circ(x, y, r, 'Y').outline();
      l.shade('Y', 'O', { depth: 2 });
      const mx = Math.round(x), my = Math.round(y + 1);
      l.rect(mx - 3, my, mx + 3, my, 'K').px('K', [mx - 3, my - 1], [mx + 3, my - 1], [mx, my + 1], [mx, my + 2]);
      l.px('W', [mx - 2, my - 4], [mx - 1, my - 4], [mx - 2, my - 3]);
    });
    const at = (deg) => [cx + Math.cos((deg * Math.PI) / 180) * (R + 0.5), cy + Math.sin((deg * Math.PI) / 180) * (R + 0.5)];
    s.draw(strap).draw(buckle);
    for (const p of [at(163), at(17), at(126.5), at(53.5), at(90)]) s.draw(jingle(p[0], p[1]));
    // tied up with a bow
    const bow = part().rows(14, 0, ['.RRRR.....RRRR.', 'RRRRRR...RRRRRR', 'RRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRR', 'RRRRRR.R.RRRRRR', '.RRRR.RRR.RRRR.', '....RRR.RRR....', '...RRR...RRR...', '...RR.....RR...']).outline();
    bow.shade('R', 'U', { against: 'K' }).px('U', [21, 2], [20, 3], [21, 3], [22, 3], [21, 4], [18, 3], [24, 3], [17, 3], [25, 3]).px('M', [15, 1], [16, 1], [15, 2], [24, 1], [25, 1], [17, 1], [26, 1], [15, 3]);
    return s.draw(bow);
  }],

  ['harp', () => {
    const s = scene(S, S, 'U');
    for (let x = 3; x < S; x += 6) s.rect(x, 0, x, 35, 'R');
    s.band(36, 43, 'N').band(36, 36, 'A');
    for (const [x, y] of [[9, 39], [31, 39], [20, 42], [42, 42]]) s.rect(x - 9, y, x, y, 'K');
    // the frosty window
    const win = part().rect(1, 3, 17, 28, 'W').rect(0, 28, 18, 29, 'W').outline();
    for (const [x0, y0] of [[3, 5], [10, 5], [3, 17], [10, 17]]) {
      win.rect(x0, y0, x0 + 5, y0 + 9, 'B');
      win.px('C', [x0, y0], [x0 + 1, y0], [x0, y0 + 1], [x0 + 5, y0], [x0 + 5, y0 + 1], [x0 + 4, y0], [x0, y0 + 2], [x0 + 2, y0]);
      win.px('W', [x0, y0 + 9], [x0 + 1, y0 + 9], [x0 + 2, y0 + 9], [x0 + 3, y0 + 9], [x0 + 4, y0 + 9], [x0 + 5, y0 + 9], [x0, y0 + 8], [x0 + 1, y0 + 8], [x0 + 5, y0 + 8]);
      win.px('C', [x0 + 2, y0 + 8], [x0 + 4, y0 + 8], [x0, y0 + 7], [x0 + 5, y0 + 7]);
    }
    win.px('W', [12, 11], [7, 20], [13, 19], [12, 7], [4, 21]).twinkle(6, 9, 'Y').rect(2, 28, 17, 28, 'S').rect(16, 4, 16, 27, 'S');
    s.draw(win);
    // the harp
    const harp = part().poly([[19, 39], [24, 39], [41, 8], [37, 6]], 'N');
    harp.rect(16, 6, 18, 38, 'Y').circ(17, 4, 2.4, 'Y').curve([17, 6], [27, 15], [39, 5], 'Y', 3.2);
    harp.poly([[13, 41], [27, 41], [25, 38], [15, 38]], 'Y').outline();
    harp.shade('Y', 'O', { against: 'K' });
    for (let k = 0; k < 28; k++) harp.px('A', [Math.round(20 + k * 0.6), 38 - k]);
    harp.px('W', [16, 8], [16, 9], [16, 10], [16, 13], [16, 14], [16, 3], [17, 2], [14, 39], [15, 39]).rect(18, 8, 18, 37, 'O');
    harp.px('O', [17, 20], [17, 21], [17, 30], [17, 31]).px('W', [23, 9], [24, 10], [25, 10]);
    for (let x = 21, i = 0; x <= 35; x += 2, i++) {
      let y = 4;
      while (y < S && harp.get(x, y) === null) y++;
      while (y < S && harp.get(x, y) !== null) y++;
      let y1 = y;
      while (y1 < S && harp.get(x, y1) === null) y1++;
      if (y1 < 40) for (; y < y1; y++) harp.px(i % 3 === 1 ? 'R' : 'W', [x, y]);
    }
    return s.draw(harp);
  }],

  ['hand bells', () => {
    const s = scene(S, S, 'C');
    for (let y = 12, r = 0; y < 23; y += 5, r++) for (let x = 2 + (r % 2) * 4; x < S; x += 8) s.px('W', [x, y]);
    s.band(24, 43, 'R').band(24, 24, 'M');
    // a garland along the top
    const sag = (x) => 1.5 + 4.5 * (1 - ((x - 21.5) / 21.5) ** 2);
    const gar = part();
    for (let x = -1; x <= S; x += 2) gar.circ(x, sag(x), 2.1, 'D');
    for (let x = 1; x < S; x += 4) gar.px('G', [x, Math.round(sag(x)) - 1], [x + 1, Math.round(sag(x))]);
    for (const x of [5, 13, 21, 30, 38]) gar.rect(x, Math.round(sag(x)), x + 1, Math.round(sag(x)) + 1, 'R');
    s.draw(gar);
    const bell = (x0, base, w, h, hh, c, lo) => bit((l) => {
      const cx = x0 + (w - 1) / 2, half = (w - 1) / 2, top = base - h + 1, hw = w % 2 ? 1 : 2;
      l.where((x, y) => {
        if (y > base || y < top) return false;
        const t = (base - y) / (h - 1);
        const f = t <= 0.1 ? 1 : t <= 0.3 ? 0.92 - 0.14 * ((t - 0.1) / 0.2) : t <= 0.65 ? 0.78 - 0.06 * ((t - 0.3) / 0.35) : 0.72 * Math.sqrt(Math.max(0, 1 - ((t - 0.65) / 0.35) ** 2 * 0.5));
        return Math.abs(x - cx) <= half * f + 0.25;
      }, 'Y');
      const xa = Math.round(cx - (hw - 1) / 2), xb = xa + hw - 1;
      l.rect(xa, top - hh, xb, top - 1, 'N').rect(xa - 1, top - hh, xb + 1, top - hh + 1, 'N');
      // a ribbon tied round the handle
      l.px(c, [xa - 1, top - 2], [xa - 2, top - 3], [xa - 2, top - 2], [xa - 2, top - 1], [xa - 3, top - 3], [xa - 3, top - 1], [xb + 1, top - 2], [xb + 2, top - 3], [xb + 2, top - 2], [xb + 2, top - 1], [xb + 3, top - 3], [xb + 3, top - 1]);
      l.rect(xa, top - 2, xb, top - 2, lo);
      l.outline();
      l.shade('Y', 'O', { depth: w > 10 ? 2 : 1 }).px(lo, [xb + 2, top - 1], [xb + 3, top - 1], [xa - 2, top - 1]);
      l.rect(x0 + 2, base - 3, x0 + w - 3, base - 3, 'O').px('A', [xa - 1, top - hh], [xa, top - hh]);
      const gx = Math.round(cx - half * 0.45);
      l.px('W', [gx, top + 2], [gx, top + 3], [gx - 1, top + 4], [gx - 1, top + 5], [gx - 2, base], [gx - 1, base]);
    });
    const set = [[1, 41, 15, 14, 10, 'G', 'D'], [12, 37, 13, 12, 9, 'G', 'D'], [21, 34, 12, 11, 8, 'G', 'D'], [29, 31, 10, 9, 7, 'G', 'D'], [35, 28, 8, 8, 6, 'G', 'D']];
    for (const [x0, base, w] of set) s.ell(x0 + w / 2 + 1, base + 0.5, w / 2 + 1, 1.6, 'U');
    for (let i = 4; i >= 0; i--) s.draw(bell(...set[i]));
    note(s, 1, 9, 'V', 'quaver');
    note(s, 37, 6, 'V', 'crotchet');
    return s;
  }],

  ['cello', () => {
    const s = scene(S, S, 'G');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 1, 33, 'D');
    s.band(34, 43, 'A').band(34, 34, 'N');
    for (const [x, y] of [[10, 38], [34, 38], [22, 41], [43, 41]]) s.rect(x - 10, y, x, y, 'N');
    // candle on the wall
    s.circ(7, 8, 5.5, 'Y');
    const sconce = part().rect(6, 8, 7, 12, 'W').rect(4, 13, 9, 13, 'N').outline();
    sconce.px('O', [6, 6], [7, 6], [6, 5], [6, 7], [7, 7]).px('S', [7, 9], [7, 10], [7, 11], [7, 12]);
    s.draw(sconce);
    // the chair
    const chair = part().rect(23, 12, 25, 41, 'N').rect(38, 12, 40, 41, 'N').rect(23, 13, 40, 15, 'N').rect(23, 19, 40, 21, 'N');
    chair.rect(21, 27, 42, 30, 'N').rect(24, 35, 39, 36, 'N').circ(24, 10.5, 1.6, 'N').circ(39, 10.5, 1.6, 'N').outline();
    chair.edge('N', 'A', 'tl', { against: 'K' }).rrect(22, 25, 41, 28, 1, 'R').rect(22, 29, 41, 29, 'K').rect(22, 28, 41, 28, 'U').rect(24, 25, 31, 25, 'M');
    // the cello: drawn upright, then leant over against the chair
    const th = (24 * Math.PI) / 180, co = Math.cos(th), si = Math.sin(th), ox = 7.5, oy = 42.6;
    const uv = (x, y) => [(x - ox) * si - (y - oy) * co, (x - ox) * co + (y - oy) * si];
    const hwid = (u) => Math.max(8.6 * Math.sqrt(Math.max(0, 1 - ((u - 9.5) / 7.7) ** 2)), 6.6 * Math.sqrt(Math.max(0, 1 - ((u - 23.2) / 5.9) ** 2)), u > 9.5 && u < 23 ? 4.9 : 0);
    const is = (fn) => (x, y) => fn(...uv(x, y), x, y);
    const cello = part();
    cello.where(is((u, v) => u >= 1.8 && u <= 29.1 && Math.abs(v) <= hwid(u)), 'O');
    cello.where(is((u, v) => u > 29 && u <= 38.5 && Math.abs(v) <= 1.3), 'N');
    cello.where(is((u, v) => (u > 38.5 && u <= 42 && Math.abs(v) <= 1.8) || Math.hypot(u - 43, v - 0.7) <= 2.1), 'N');
    cello.where(is((u, v) => u >= 0 && u < 2 && Math.abs(v) <= 0.6), 'S');
    cello.where(is((u, v) => (Math.abs(u - 39.6) <= 0.6 || Math.abs(u - 41.4) <= 0.6) && Math.abs(v) <= 3.4), 'K');
    cello.outline();
    cello.shade('O', 'N', { against: 'K' }).edge('O', 'Y', 'l', { against: 'K' });
    cello.where(is((u, v, x, y) => cello.get(x, y) === 'O' && v > 0 && u > 3 && u < 16 && Math.hypot((u - 9.5) / 7.7, v / 8.6) > 0.8), 'N');
    cello.where(is((u, v) => u >= 19.5 && u <= 38.5 && Math.abs(v) <= 1.5), 'K');
    cello.where(is((u, v) => u >= 3.8 && u <= 9.6 && Math.abs(v) <= 0.7 + (u - 3.8) * 0.14), 'K');
    cello.where(is((u, v) => u >= 12 && u <= 13.2 && Math.abs(v) <= 2.6), 'A');
    cello.where(is((u, v) => u > 13.2 && u < 19.5 && Math.abs(v) < 0.55), 'W');
    cello.where(is((u, v, x, y) => u >= 10.6 && u <= 15 && Math.abs(Math.abs(v) - 3.3) < 0.5 && cello.get(x, y) === 'O'), 'N');
    cello.where(is((u, v, x, y) => cello.get(x, y) === 'N' && u > 42 && Math.hypot(u - 43, v - 0.7) < 0.9), 'A');
    return s.draw(chair).draw(cello);
  }],

  ['songbook', () => {
    const s = scene(S, S, 'R').dots('U', 6, 6, { x0: 2, y0: 2, y1: 34 });
    s.band(36, 43, 'N').band(36, 36, 'A');
    for (const [x, y] of [[8, 39], [30, 39], [18, 42], [39, 42]]) s.rect(x - 8, y, x, y, 'K');
    const top = (x) => 9 + Math.round(1.6 * ((x - 12) / 8.5) ** 2), bot = (x) => 26 + Math.round(1.6 * ((x - 12) / 8.5) ** 2);
    const book = part();
    book.where((x, y) => x >= 3 && x <= 21 && y >= top(Math.max(x, 4)) + 1 && y <= bot(Math.max(x, 4)) + 1, 'G');
    book.where((x, y) => x >= 4 && x <= 21 && y >= top(x) && y <= bot(x), 'W');
    book.where((x, y) => book.get(x, y) === 'W' && (x === 21 || y === bot(x)), 'S');
    book.mirror(21.5).outline();
    book.where((x, y) => book.get(x, y) === 'W' && x === 39, 'S');
    // two staves a page, and the tune
    for (const x0 of [6, 24]) for (const y of [13, 20]) for (let k = 0; k < 3; k++) book.rect(x0, y + k * 2, x0 + 13, y + k * 2, 'S');
    const n = (x, y, up = 3) => book.rect(x, y, x + 1, y + 1, 'K').rect(x + 1, y - up, x + 1, y - 1, 'K');
    n(7, 16); n(11, 14); n(15, 15); n(18, 13, 2);
    book.rect(12, 11, 16, 11, 'K').px('K', [16, 12], [16, 13], [16, 14]);
    n(7, 21); n(10, 23); n(14, 22); n(17, 20);
    book.rect(11, 19, 15, 19, 'K').px('K', [11, 20], [11, 21], [11, 22]);
    n(25, 14); n(28, 16); n(32, 15); n(36, 13, 2);
    book.rect(29, 12, 33, 12, 'K').px('K', [29, 13], [29, 14], [29, 15]);
    n(25, 22); n(29, 20); n(32, 21); n(35, 23);
    book.rect(30, 17, 33, 17, 'K').px('K', [30, 18], [30, 19]);
    // the stand
    const stand = part().rect(21, 30, 22, 37, 'S').line(21, 37, 11, 42, 'S').line(22, 37, 32, 42, 'S').rect(21, 38, 22, 42, 'S').rect(20, 33, 23, 34, 'Y').outline();
    stand.px('W', [21, 31], [21, 32], [21, 35], [21, 36]).px('O', [23, 33], [23, 34]).px('V', [22, 31], [22, 32], [22, 35], [22, 36], [22, 38], [22, 39], [22, 40], [22, 41], [22, 42]);
    const ledge = part().rect(5, 29, 38, 30, 'S').outline();
    ledge.rect(5, 30, 38, 30, 'V').px('W', [6, 29], [7, 29], [8, 29], [9, 29]);
    const mark = part().rect(26, 28, 27, 34, 'Y').outline();
    mark.px('O', [27, 29], [27, 30], [27, 31], [27, 32], [27, 33], [27, 34]).px('K', [26, 34]);
    // a robin joins in
    const robin = part().rows(28, 2, ['..NNNN..', '.NNNNNN.', 'YNKNNNNN', '.RRRNNNNN', '.RRRRNNN.', '.RRRWNN..', '..WWW...']).outline();
    robin.px('K', [31, 9], [33, 9]).px('A', [31, 2], [32, 2]);
    note(s, 21, 1, 'W', 'quaver');
    return s.draw(stand).draw(book).draw(ledge).draw(mark).draw(robin);
  }],

  ['glockenspiel', () => {
    const s = scene(S, S, 'W');
    for (let y = 2, r = 0; y < S; y += 6, r++) for (let x = 2 + (r % 2) * 5; x < S; x += 10) s.twinkle(x, y, 'C', r % 2 ? 0 : 1);
    const top = (x) => 9 + ((x - 2) * 4.5) / 39, low = (x) => 29 - ((x - 2) * 4.5) / 39;
    const frame = part();
    frame.where((x, y) => x >= 2 && x <= 41 && (Math.abs(y - top(x)) <= 1.3 || Math.abs(y - low(x)) <= 1.3), 'N').outline();
    s.draw(frame);
    const cols = ['R', 'O', 'Y', 'G', 'C', 'B', 'P', 'M'], lows = ['U', 'R', 'O', 'D', 'B', 'V', 'V', 'R'];
    cols.forEach((c, i) => {
      const x0 = 5 + i * 4, y0 = 3 + i, y1 = 35 - i;
      const bar = part().rect(x0, y0, x0 + 2, y1, c).outline();
      bar.rect(x0 + 2, y0, x0 + 2, y1, lows[i]).rect(x0, y1, x0 + 2, y1, lows[i]).px('W', [x0, y0 + 1], [x0, y0 + 2], [x0, y0 + 3]);
      bar.px('K', [x0 + 1, Math.round(top(x0 + 1))], [x0 + 1, Math.round(low(x0 + 1))]);
      s.draw(bar);
    });
    const m1 = part().line(3, 42, 27, 38, 'N').circ(29.5, 37.5, 2.3, 'R').outline();
    const m2 = part().line(40, 42, 17, 38, 'N').circ(14.5, 37.5, 2.3, 'R').outline();
    m1.px('M', [28, 36], [29, 36]).px('U', [31, 39], [30, 39], [31, 38]);
    m2.px('M', [13, 36], [14, 36]).px('U', [16, 39], [15, 39], [16, 38]);
    note(s, 35, 1, 'V', 'pair');
    note(s, 39, 27, 'V', 'crotchet');
    return s.draw(m2).draw(m1);
  }],

  ['chestnut cart', () => {
    const s = scene(S, S, 'V');
    s.circ(15, 19, 17, 'B');
    s.band(39, 43, 'W').ell(21.5, 39.5, 26, 2, 'W').ell(15, 40.5, 11, 1.8, 'Y');
    s.px('S', [30, 42], [31, 42], [32, 42], [37, 41], [38, 41], [2, 41], [3, 41]);
    // heat rising
    for (const x of [9, 15, 21]) s.curve([x, 4], [x - 2, 2], [x, 0], 'S');
    // handles and legs
    const legs = part().line(5, 28, 0, 24, 'N', 2).rect(7, 31, 8, 40, 'N').rect(12, 31, 13, 40, 'N').outline();
    legs.px('A', [0, 23], [1, 24], [7, 32], [7, 33], [12, 32], [12, 33]);
    // the brazier
    const drum = part().rect(6, 16, 21, 27, 'S').outline();
    drum.shade('S', 'V', { against: 'K', depth: 2 }).rect(6, 17, 21, 17, 'V').rect(6, 26, 21, 26, 'V').rect(6, 16, 6, 27, 'W');
    drum.rrect(8, 18, 18, 25, 2, 'K').rrect(9, 19, 17, 25, 1, 'R').rect(10, 21, 16, 25, 'O').rect(12, 23, 14, 25, 'Y');
    for (const x of [10, 12, 14, 16]) drum.rect(x, 19, x, 25, 'K');
    // chestnuts roasting on top
    const nuts = [[8, 11.5], [12.5, 11.5], [17, 11.5], [21.5, 11.5], [10.5, 8.5], [15, 8.5], [19.5, 8.5]];
    const pan = part().rect(4, 14, 24, 15, 'K').rect(25, 14, 27, 14, 'K');
    for (const [x, y] of nuts) pan.circ(x, y, 2.2, 'N');
    pan.outline();
    for (const [x, y] of nuts) pan.px('A', [Math.round(x) - 1, Math.round(y - 1)], [Math.round(x), Math.round(y - 1)]).px('K', [Math.round(x) + 1, Math.round(y + 1)]);
    // paper cones, ready to go
    const cones = part();
    for (const x of [28, 35]) {
      cones.poly([[x - 3, 16], [x + 3, 16], [x, 26]], 'W').circ(x - 1.5, 14.5, 1.6, 'N').circ(x + 1.5, 14.5, 1.6, 'N').circ(x, 12.5, 1.6, 'N');
    }
    cones.outline();
    for (const x of [28, 35]) cones.where((px, y) => cones.get(px, y) === 'W' && (px + y) % 3 === 0, 'R').px('A', [x - 2, 14], [x + 1, 14], [x, 12]);
    const cart = part().rect(5, 26, 39, 30, 'N').outline();
    cart.rect(5, 26, 39, 26, 'A').rect(5, 30, 39, 30, 'K').px('K', [14, 28], [15, 28], [24, 28], [25, 28], [35, 28]);
    const wheel = part().circ(32, 35, 6, 'N').outline();
    wheel.circ(32, 35, 4.3, 'K');
    for (let k = 0; k < 8; k++) wheel.line(32, 35, 32 + Math.cos((k * Math.PI) / 4) * 5, 35 + Math.sin((k * Math.PI) / 4) * 5, 'N');
    wheel.circ(32, 35, 1.4, 'Y').arc(32, 35, 5.6, 5.6, 180, 270, 'A');
    s.sprinkle('W', 12, 7, { only: 'V', y1: 36 }).sprinkle('W', 5, 2, { only: 'B', avoid: drum, clear: 3 });
    s.draw(legs).draw(cones).draw(drum).draw(pan).draw(cart).draw(wheel);
    return s.px('Y', [25, 5], [3, 12], [24, 9]).px('O', [26, 7], [2, 14], [4, 10], [23, 6], [5, 21]);
  }],

  ['music box', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3 });
    s.band(40, 43, 'P').band(40, 40, 'V');
    // the lid, with its mirror
    const lid = part().rrect(3, 4, 31, 25, 2, 'B').outline();
    lid.shade('B', 'V', { against: 'K' }).rect(6, 7, 28, 23, 'C').rect(5, 6, 29, 6, 'Y').rect(5, 6, 5, 24, 'Y').rect(29, 6, 29, 24, 'Y');
    for (let k = 0; k < 7; k++) lid.px('W', [7 + k, 15 - k], [8 + k, 15 - k], [21 + k, 22 - k]);
    // the box
    const box = part().rrect(1, 27, 33, 39, 2, 'B').rect(1, 25, 33, 28, 'B').outline();
    box.shade('B', 'V', { against: 'K', depth: 2 }).rect(2, 25, 32, 27, 'C').rect(2, 28, 32, 28, 'Y').rect(2, 37, 32, 37, 'Y');
    box.ell(17, 26, 12, 1.6, 'W');
    for (const x of [7, 17, 27]) box.twinkle(x, 32, 'W', 2).px('C', [x - 1, 31], [x + 1, 31], [x - 1, 33], [x + 1, 33]);
    box.px('W', [12, 30], [22, 30], [12, 35], [22, 35]).rect(3, 40, 5, 40, 'Y').rect(29, 40, 31, 40, 'Y');
    // the key that winds it
    const key = part().rect(35, 32, 36, 33, 'Y').rows(37, 30, ['.YYY.', 'YYYYY', 'YYYYY', 'YYYYY', 'YYYYY', '.YYY.']).outline();
    key.rect(38, 32, 40, 33, '.').px('O', [41, 33], [41, 34], [40, 35], [39, 35], [36, 33], [38, 35]).px('W', [37, 31], [38, 30]);
    // the skater
    const sk = part();
    sk.rect(18, 20, 19, 24, 'W').rect(17, 25, 21, 25, 'S');
    sk.line(21, 20, 26, 22, 'W', 2).rect(26, 24, 29, 24, 'S').rect(27, 22, 28, 23, 'W');
    sk.poly([[19, 12], [13, 19], [25, 19]], 'R').rect(17, 11, 21, 14, 'R');
    sk.line(16, 12, 12, 9, 'R', 2).line(22, 12, 26, 9, 'R', 2);
    sk.circ(19, 7.5, 2.7, 'A').rect(16, 4, 22, 5, 'N').px('N', [16, 6], [22, 6], [16, 7], [22, 7]).circ(22.5, 3.5, 1.4, 'N');
    sk.outline();
    sk.rect(13, 19, 25, 19, 'W').px('W', [11, 8], [12, 8], [26, 8], [27, 8]).px('K', [18, 8], [21, 8]).px('M', [17, 9], [22, 9]).shade('R', 'U', { against: 'K' });
    sk.px('W', [19, 12], [19, 14], [19, 16]);
    sk.shift(-2, 0);
    s.draw(lid).draw(box);
    s.arc(17, 26, 10, 1.3, 200, 340, 'C').px('C', [8, 26], [26, 26]);
    note(s, 35, 3, 'V', 'quaver');
    note(s, 39, 14, 'V', 'crotchet');
    note(s, 35, 20, 'V', 'crotchet');
    return s.draw(key).draw(sk);
  }],

  ["conductor's podium", () => {
    const s = scene(S, S, 'V');
    s.poly([[18, 0], [28, 0], [41, 33], [3, 33]], 'B');
    s.band(40, 43, 'A').band(40, 40, 'N');
    // curtains
    for (const x0 of [0, 39]) s.rect(x0, 0, x0 + 4, 39, 'R').rect(x0 + 1, 0, x0 + 1, 39, 'U').rect(x0 + 3, 0, x0 + 3, 39, 'U').rect(x0, 26, x0 + 4, 27, 'Y');
    // a ribbon of music swirling across the stage, led by the baton
    const wave = (x) => 8 + 3 * Math.sin((2 * Math.PI * (x - 5)) / 34);
    for (const off of [-2, 0, 2]) { const pts = []; for (let x = 5; x <= 38; x += 0.5) pts.push([x, wave(x) + off]); s.stroke(pts, 'W'); }
    note(s, 7, 4, 'Y', 'crotchet');
    note(s, 13, 5, 'Y', 'pair');
    note(s, 23, 1, 'Y', 'quaver');
    note(s, 30, 0, 'Y', 'pair');
    s.px('C', [8, 16], [16, 17], [33, 18], [21, 15], [36, 13], [31, 12], [7, 21], [12, 20], [24, 20], [36, 21]);
    // the brass rail
    const rail = part().rect(9, 26, 10, 31, 'Y').rect(33, 26, 34, 31, 'Y').rect(9, 24, 34, 25, 'Y').circ(9.5, 22.5, 1.5, 'Y').circ(33.5, 22.5, 1.5, 'Y').outline();
    rail.rect(9, 25, 34, 25, 'O').rect(10, 26, 10, 31, 'O').rect(34, 26, 34, 31, 'O').px('W', [9, 22], [33, 22], [12, 24], [13, 24], [14, 24]);
    for (const x of [16, 22, 28]) rail.rect(x, 27, x, 31, 'O');
    // the podium, in two steps
    const pod = part().rect(8, 32, 35, 35, 'N').rect(4, 36, 39, 40, 'N').outline();
    pod.rect(8, 32, 35, 33, 'R').rect(4, 36, 39, 37, 'R').rect(34, 32, 35, 33, 'U').rect(38, 36, 39, 37, 'U');
    pod.rect(8, 34, 35, 34, 'A').rect(4, 38, 39, 38, 'A').rect(35, 34, 35, 35, 'K').rect(39, 38, 39, 40, 'K');
    for (const x of [13, 21, 30]) pod.px('K', [x, 39], [x, 40]);
    for (let x = 6; x <= 37; x += 4) pod.px('Y', [x, 37]);
    for (let x = 10; x <= 33; x += 4) pod.px('Y', [x, 33]);
    // the baton
    const baton = part().line(13, 27, 26, 14, 'W').line(14, 27, 27, 14, 'W').circ(12, 28.5, 1.9, 'A').outline();
    baton.px('N', [13, 29], [12, 30], [13, 30]).px('W', [11, 28]).px('S', [15, 26], [16, 25], [17, 24], [18, 23], [19, 22], [20, 21], [21, 20], [22, 19], [23, 18], [24, 17], [25, 16]);
    s.draw(rail).draw(pod).draw(baton);
    return s.twinkle(28, 12, 'Y', 1).px('W', [28, 12]);
  }],

  ['barrel organ', () => {
    const s = scene(S, S, 'B');
    s.band(38, 43, 'W').ell(21.5, 38.5, 26, 2.2, 'W');
    // the village behind
    for (const [x0, x1, y] of [[0, 7, 24], [37, 43, 30]]) s.rect(x0, y, x1, 37, 'V').poly([[x0 - 1, y], [(x0 + x1) / 2, y - 5], [x1 + 1, y]], 'W');
    s.rect(2, 28, 3, 29, 'Y').rect(5, 32, 6, 33, 'Y').rect(39, 32, 40, 33, 'Y');
    s.px('S', [8, 41], [9, 41], [10, 41], [33, 42], [34, 42], [35, 42], [20, 42], [21, 42]);
    // push handles
    const handle = part().line(6, 29, 1, 25, 'N', 2).outline();
    // the organ box
    const box = part().rect(7, 10, 34, 29, 'R');
    box.where((x, y) => y < 10 && y >= 10 - 5 * Math.sqrt(Math.max(0, 1 - ((x - 20.5) / 12) ** 2)) && Math.abs(x - 20.5) <= 12, 'R');
    box.rect(5, 30, 36, 31, 'N').outline();
    box.shade('R', 'U', { against: 'K', depth: 2 }).rect(8, 11, 33, 11, 'Y').rect(8, 28, 33, 28, 'Y').rect(8, 11, 8, 28, 'Y').rect(33, 11, 33, 28, 'Y');
    box.rect(5, 30, 36, 30, 'A');
    // the pipes in their arch
    box.rect(13, 16, 28, 26, 'V').where((x, y) => y < 16 && y >= 16 - 3 * Math.sqrt(Math.max(0, 1 - ((x - 20.5) / 8) ** 2)) && Math.abs(x - 20.5) <= 8, 'V');
    [19, 17, 15, 14, 15, 17, 19].forEach((y, i) => box.rect(14 + i * 2, y, 14 + i * 2, 26, i % 2 ? 'S' : 'W'));
    box.rect(13, 24, 28, 24, 'K').rect(12, 27, 29, 27, 'Y');
    box.twinkle(10, 20, 'Y').twinkle(31, 20, 'Y').px('W', [10, 20], [31, 20]).star(20.5, 9.5, 2.6, 'Y');
    box.where((x, y) => box.get(x, y) === 'R' && y < 10 && box.get(x, y - 1) === 'K', 'W').where((x, y) => box.get(x, y) === 'R' && y < 9 && x < 28 && box.get(x, y - 1) === 'W', 'W');
    // wheels
    const wheel = (cx, cy) => bit((l) => {
      l.circ(cx, cy, 6, 'N').outline();
      l.circ(cx, cy, 4.3, 'K');
      for (let k = 0; k < 8; k++) l.line(cx, cy, cx + Math.cos((k * Math.PI) / 4) * 5, cy + Math.sin((k * Math.PI) / 4) * 5, 'N');
      l.circ(cx, cy, 1.4, 'Y').arc(cx, cy, 5.6, 5.6, 180, 270, 'A');
    });
    // the crank
    const crank = part().rect(35, 15, 38, 16, 'S').rect(38, 16, 39, 21, 'S').rect(39, 20, 42, 22, 'N').outline();
    crank.px('W', [35, 15], [36, 15]).px('A', [40, 20], [41, 20]);
    note(s, 37, 5, 'W', 'quaver');
    note(s, 33, 0, 'Y', 'crotchet');
    s.sprinkle('W', 12, 4, { only: 'B', y1: 20 });
    return s.draw(handle).draw(box).draw(wheel(12, 36)).draw(wheel(30, 36)).draw(crank);
  }],

  ['punch bowl', () => {
    const s = scene(S, S, 'N');
    for (let x = 5; x < S; x += 9) s.rect(x, 0, x, 35, 'K').rect(x + 1, 0, x + 1, 35, 'A');
    s.band(36, 43, 'W').band(36, 36, 'S').band(41, 41, 'G').band(42, 42, 'R');
    // steam
    for (const [x, y] of [[13, 11], [22, 9], [30, 12]]) s.curve([x, y], [x - 4, y - 3], [x, y - 6], 'W').curve([x, y - 6], [x + 3, y - 8], [x + 1, y - 10], 'W');
    const cx = 21.5, cy = 17;
    const bowl = part().where((x, y) => y >= cy && ((x - cx) / 17.5) ** 2 + ((y - cy) / 16) ** 2 <= 1, 'R');
    bowl.ell(cx, cy, 17.5, 5.5, 'C').rect(17, 33, 26, 35, 'C').ell(cx, 36.5, 8, 1.6, 'C').outline();
    bowl.shade('R', 'U', { against: 'K', depth: 2 }).ell(cx, cy, 16, 4.3, 'R');
    // cut glass
    bowl.where((x, y) => bowl.get(x, y) === 'R' && y >= 24 && y <= 30 && ((x + y) % 6 === 0 || (((x - y) % 6) + 6) % 6 === 0), 'M');
    bowl.arc(cx, cy, 15.5, 13.5, 105, 172, 'W').px('W', [5, 16], [6, 15], [7, 14], [8, 14], [18, 33], [18, 34], [15, 36], [16, 36], [9, 13]);
    bowl.px('B', [25, 34], [25, 35], [27, 37], [28, 37], [36, 19], [37, 18], [38, 17], [33, 20], [34, 20]);
    // fruit afloat
    bowl.circ(13, 17, 2.8, 'O').px('Y', [13, 17], [12, 16], [14, 18], [12, 18], [14, 16], [13, 15], [13, 19], [11, 17], [15, 17]).px('W', [13, 17]);
    bowl.circ(24.5, 18.5, 2.2, 'Y').px('W', [24, 18], [25, 19], [24, 19], [25, 18]).px('O', [23, 17], [26, 20], [26, 17], [23, 20]);
    bowl.px('G', [18, 15], [19, 15], [19, 14], [20, 14], [18, 19], [19, 20]).px('U', [8, 17], [17, 17], [20, 19], [30, 16], [21, 15]).px('M', [7, 18], [29, 19]);
    // the ladle
    const ladle = part().line(30, 17, 38, 4, 'S', 2).line(38, 4, 41, 5, 'S', 2).outline();
    ladle.px('W', [31, 15], [32, 14], [32, 13], [33, 12], [34, 10], [35, 9]);
    // cups
    const cup = (x) => bit((l) => {
      l.rrect(x, 33, x + 7, 40, 2, 'C').rect(x + 8, 35, x + 9, 35, 'C').rect(x + 8, 38, x + 9, 38, 'C').rect(x + 10, 36, x + 10, 37, 'C').outline();
      l.rect(x + 1, 35, x + 6, 39, 'R').rect(x + 5, 36, x + 6, 39, 'U').px('W', [x + 1, 34], [x + 2, 34], [x + 1, 36], [x + 1, 37]).px('B', [x + 7, 39], [x + 6, 40]);
    });
    return s.draw(bowl).draw(ladle).draw(cup(1)).draw(cup(31));
  }],

  ['church organ', () => {
    const s = scene(S, S, 'V');
    s.where((x, y) => { const d = Math.abs(x - 21.5); return d <= 15 && y >= 22 * (d / 15) ** 2.2 - 3; }, 'B');
    s.twinkle(11, 5, 'Y').twinkle(32, 5, 'Y').px('Y', [14, 11], [29, 11], [12, 1], [31, 1], [1, 3], [42, 3]);
    // the pipes
    const rank = [[2, 3, 8], [6, 3, 5], [10, 2, 14], [13, 2, 16], [16, 3, 5], [20, 4, 2], [25, 3, 5], [29, 2, 16], [32, 2, 14], [35, 3, 5], [39, 3, 8]];
    const pipes = part();
    for (const [x, w, y] of rank) pipes.rect(x, y, x + w - 1, 27, 'S');
    pipes.outline();
    for (const [x, w, y] of rank) {
      pipes.rect(x, y, x + (w > 3 ? 1 : 0), 27, 'W').rect(x, 22, x + w - 1, 22, 'K').rect(x + 1, 21, x + w - 1, 21, 'V');
      if (w > 2) pipes.rect(x + w - 1, y + 1, x + w - 1, 20, 'V').rect(x + w - 1, 23, x + w - 1, 27, 'V');
      pipes.rect(x, y + 2, x + w - 1, y + 2, 'Y');
    }
    // the case and console
    const cs = part().rect(1, 28, 42, 41, 'N').rect(0, 27, 43, 28, 'N').outline();
    cs.rect(0, 27, 43, 27, 'A').rect(9, 30, 34, 36, 'K');
    for (const y of [31, 34]) for (let x = 12; x <= 31; x++) cs.px(x % 3 === 1 ? 'K' : 'W', [x, y]).px('W', [x, y + 1]);
    cs.rect(11, 33, 32, 33, 'S').rect(11, 36, 32, 36, 'S');
    for (const x of [3, 6, 37, 40]) for (const y of [31, 33, 35]) cs.px('W', [x, y]);
    cs.rect(2, 38, 7, 40, 'U').rect(36, 38, 41, 40, 'U').rect(42, 29, 42, 41, 'U');
    const desk = part().rect(15, 25, 28, 29, 'W').outline();
    desk.rect(21, 25, 22, 29, 'S').rect(16, 26, 19, 26, 'S').rect(16, 28, 19, 28, 'S').rect(24, 26, 27, 26, 'S').rect(24, 28, 27, 28, 'S').px('K', [17, 27], [19, 26], [25, 28], [26, 26]);
    const bench = part().rect(13, 38, 30, 39, 'R').rect(14, 40, 15, 42, 'N').rect(28, 40, 29, 42, 'N').outline();
    bench.rect(13, 39, 30, 39, 'U').rect(14, 38, 21, 38, 'M');
    s.band(42, 43, 'R');
    // holly along the cornice, and a candle at each end
    const gar = part();
    for (let x = 1; x <= 42; x += 2) if (x < 13 || x > 30) gar.circ(x, 26, 1.3, 'D');
    for (const x of [5, 10, 33, 38]) gar.px('R', [x, 26], [x + 1, 26]);
    for (const x of [3, 8, 12, 31, 36, 41]) gar.px('G', [x, 25], [x, 26]);
    const candles = part().rect(1, 21, 2, 25, 'W').rect(41, 21, 42, 25, 'W').outline();
    candles.px('S', [2, 22], [2, 23], [2, 24], [42, 22], [42, 23], [42, 24]);
    s.draw(pipes).draw(cs).draw(candles).draw(gar).draw(desk).draw(bench);
    return s.px('Y', [1, 18], [1, 19], [2, 19], [41, 18], [41, 19], [42, 19]).px('O', [2, 18], [42, 18], [1, 20], [41, 20], [2, 20], [42, 20]);
  }],
];
