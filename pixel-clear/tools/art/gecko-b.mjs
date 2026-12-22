// Gecko, second half: cosy, quiet hiding places. 40 x 40. Shy, snug and gentle.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Part of an ellipse's edge, with the whole ellipse turned by `deg` degrees.
const rarc = (l, cx, cy, rx, ry, a0, a1, deg, c) => {
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const a = ((a0 + ((a1 - a0) * i) / 80) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return l.stroke(turn(pts, cx, cy, deg), c);
};

// Draws with fn on a spare layer, then keeps only what lands on the `allowed` colours of `base`.
const inlay = (base, allowed, fn) => {
  const t = part();
  fn(t);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (t.g[y][x] !== null && base.g[y][x] !== null && allowed.includes(base.g[y][x])) base.g[y][x] = t.g[y][x];
  return base;
};

// Leans a layer over: each column slides up one pixel for every `run` columns to the right of cx.
const slant = (l, cx, run) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, y - Math.round((x - cx) / run), l.g[y][x]);
  return out;
};

// A book lying flat: cover colour c with its shadow lo, pages showing at one end.
function book(x0, y0, x1, y1, c, lo, spine = 'l', trim = 'Y') {
  const b = part().rrect(x0, y0, x1, y1, 1, c);
  if (spine === 'l') b.rect(x0 + 4, y0 + 1, x1, y1 - 1, 'W').rect(x0 + 4, y0 + 2, x1 - 1, y0 + 2, 'S').rect(x0 + 5, y1 - 2, x1, y1 - 2, 'S');
  else b.rect(x0, y0 + 1, x1 - 4, y1 - 1, 'W').rect(x0 + 1, y0 + 2, x1 - 4, y0 + 2, 'S').rect(x0, y1 - 2, x1 - 5, y1 - 2, 'S');
  b.outline();
  b.rect(x0 + 1, y1, x1 - 1, y1, lo);
  const sx = spine === 'l' ? x0 : x1 - 3;
  b.rect(sx + (spine === 'l' ? 3 : 0), y0 + 1, sx + (spine === 'l' ? 3 : 0), y1 - 1, lo);
  b.rect(sx + 1, y0 + 1, sx + 1, y1 - 1, trim);
  return b;
}

export const pictures = [
  ['ball of wool', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 4, y0: 3, y1: 30 });
    s.band(33, 39, 'B').band(33, 33, 'V').ell(15, 36, 12, 1.6, 'V');
    // the knitting, hanging from its needle
    const kn = part().rect(21, 12, 35, 28, 'Y');
    kn.where((x, y) => kn.get(x, y) === 'Y' && (x - 21) % 3 === 1, 'O');
    kn.rect(21, 17, 35, 18, 'W').rect(21, 23, 35, 24, 'W');
    for (let x = 21; x <= 35; x += 2) kn.px('Y', [x, 11], [x, 10], [x, 9]);
    capsule(kn, 16, 9.5, 38, 9.5, 0.8, 'A');
    const knit = slant(kn, 28, 4).outline();
    knit.shade('A', 'N');
    const knob = part().circ(15, 12.5, 1.9, 'R').outline().px('M', [14, 12]);
    // the second needle, crossed over
    const n2 = part();
    capsule(n2, 19, 20, 35, 4, 0.8, 'A');
    n2.outline().shade('A', 'N');
    const knob2 = part().circ(36, 3, 1.9, 'R').outline().px('M', [35, 2]);
    // the ball
    const ball = part().circ(13.5, 24.5, 10.5, 'M').outline();
    ball.shade('M', 'R', { depth: 2 });
    inlay(ball, ['M', 'R'], (t) => {
      for (const ry of [2.5, 6, 9]) rarc(t, 13.5, 24.5, 10.5, ry, 180, 360, -35, 'U');
      for (const ry of [3, 7]) rarc(t, 13.5, 24.5, 10.5, ry, 0, 180, 40, 'U');
    });
    ball.px('W', [7, 19], [8, 18], [7, 20]);
    // the loose end, running up to the knitting
    const yarn = part().curve([22, 30], [29, 37], [33, 31], 'M').curve([33, 31], [35, 28], [34, 26], 'M');
    return s.draw(knit).draw(knob).draw(n2).draw(knob2).draw(yarn).draw(ball);
  }],

  ['knitted jumper', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3; y < S; y += 8) for (let x = 3 + (((y - 3) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('W', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    const j = part().poly([[11, 11], [15, 9], [24, 9], [28, 11], [28, 35], [11, 35]], 'R');
    j.poly([[12, 9], [6, 12], [0, 27], [6, 30], [11, 19]], 'R').mirror(19.5);
    j.outline();
    j.shade('R', 'U', { depth: 2 });
    const wool = (x, y) => j.get(x, y) === 'R' || j.get(x, y) === 'U';
    // a snowy band across the chest and arms
    j.where((x, y) => wool(x, y) && (y === 13 || y === 19), 'W');
    j.where((x, y) => wool(x, y) && y >= 15 && y <= 17 && ((x + 40) % 4 === 0 ? y === 15 : (x + 40) % 4 === 2 ? y === 17 : y === 16), 'W');
    j.heart(19.5, 22, 8, 'W');
    // ribbed hem, cuffs and roll neck
    j.where((x, y) => wool(x, y) && x >= 11 && x <= 28 && y >= 32, 'W').where((x, y) => j.get(x, y) === 'W' && y >= 32 && x % 2 === 0, 'S');
    j.where((x, y) => wool(x, y) && x >= 11 && x <= 28 && y === 31, 'U');
    const cuff = (x, y) => { const xx = x < 20 ? x : 39 - x; return xx < 10 && (xx - 8.5) * -0.32 + (y - 11) * 0.95 > 13.6; };
    j.where((x, y) => wool(x, y) && cuff(x, y), 'W').where((x, y) => j.get(x, y) === 'W' && cuff(x, y) && (x + y) % 2 === 0, 'S');
    const neck = part().rrect(15, 5, 24, 10, 2, 'W').outline();
    neck.where((x, y) => neck.get(x, y) === 'W' && x % 2 === 0 && y >= 7, 'S').ell(19.5, 6, 3.6, 1.3, 'U');
    const hook = part().rows(18, 0, ['.KK.', 'K..K', '...K', '..K.', '..K.']);
    return s.draw(hook).draw(j).draw(neck);
  }],

  ['books and a mug', () => {
    const s = scene(S, S, 'P');
    s.twinkle(5, 6, 'M').twinkle(34, 9, 'M').twinkle(30, 2, 'M', 0).px('M', [8, 12], [3, 17], [36, 16], [27, 6], [11, 2]);
    s.band(36, 39, 'N').band(36, 36, 'A');
    const b1 = book(4, 29, 35, 34, 'R', 'U', 'l', 'Y');
    const b2 = book(7, 22, 33, 27, 'B', 'V', 'r', 'W');
    const b3 = book(6, 15, 31, 20, 'Y', 'O', 'l', 'R');
    const mug = part().rrect(11, 5, 22, 13, 2, 'W').circ(24, 9, 3.6, 'W').circ(24, 9, 1.8, '.').rrect(11, 5, 22, 13, 2, 'W').outline();
    mug.shade('W', 'S').ell(16.5, 5.6, 4.6, 0.9, 'N');
    mug.face(16.5, 9, { gap: 4, eyes: 'shut', mouth: 'smile', blush: 'M' });
    const steam = part().curve([14, 3], [12, 1], [15, 0], 'W').curve([19, 3], [17, 1], [20, 0], 'W');
    return s.draw(b1).draw(b2).draw(b3).draw(mug).draw(steam);
  }],

  ['music box', () => {
    const s = scene(S, S, 'W').stripes('M', 8, 2, { lean: 1 });
    s.band(36, 39, 'A').band(36, 36, 'N');
    const lid = part().rrect(3, 3, 30, 21, 2, 'P').outline();
    lid.shade('P', 'V', { depth: 1 }).rrect(5, 5, 28, 20, 1, 'M').ell(16.5, 12.5, 9, 6.6, 'Y').ell(16.5, 12.5, 8, 5.6, 'C');
    lid.px('W', [10, 10], [11, 9], [12, 8], [10, 11], [22, 16], [23, 15]);
    const dancer = part().rows(11, 6, [
      '.....N.....',
      '....NNN....',
      '.A..NNN..A.',
      '.A..AAA..A.',
      '.A..AAA..A.',
      '..A..A..A..',
      '...ARRRA...',
      '....RRR....',
      '....RRR....',
      '.WWWWWWWWW.',
      'WWWWWWWWWWW',
      '..WWWWWWW..',
      '....A.A....',
      '....A.A....',
      '....A.A....',
    ]).outline();
    dancer.px('K', [15, 10], [17, 10]).px('S', [20, 16], [21, 16], [19, 17], [18, 17]);
    const box = part().rrect(2, 22, 31, 33, 1, 'P').outline();
    box.shade('P', 'V', { depth: 2 }).rect(2, 22, 31, 23, 'Y').rect(2, 31, 29, 31, 'Y');
    box.heart(16.5, 25, 4, 'M').px('Y', [8, 27], [25, 27], [7, 26], [9, 26], [7, 28], [9, 28], [24, 26], [26, 26], [24, 28], [26, 28]);
    const feet = part().circ(6, 34.5, 1.5, 'Y').circ(27, 34.5, 1.5, 'Y').outline();
    const crank = part().rect(32, 27, 37, 28, 'S').rect(36, 23, 37, 28, 'S').outline();
    const knob = part().circ(36.5, 21.5, 1.9, 'R').outline().px('M', [36, 21]);
    const notes = part().rows(33, 3, ['..KKK', '..K..', '..K..', 'KKK..', 'KKK..']).rows(32, 11, ['..KKKKK', '..K...K', '..K...K', 'KKK.KKK', 'KKK.KKK']);
    return s.draw(lid).draw(dancer).draw(feet).draw(box).draw(crank).draw(knob).draw(notes);
  }],

  ['mushroom night light', () => {
    const s = scene(S, S, 'U').circ(19.5, 17, 18.5, 'P');
    s.px('W', [2, 3], [36, 2], [1, 27], [38, 28], [4, 9]).px('Y', [5, 22], [34, 23], [33, 5], [6, 5], [19, 1]);
    s.band(34, 39, 'N').band(34, 34, 'A');
    const base = part().rrect(11, 31, 28, 33, 1, 'N').outline().rect(12, 31, 27, 31, 'A').px('R', [25, 32], [26, 32]);
    const cable = part().curve([29, 33], [34, 33], [39, 37], 'K');
    const stem = part().ell(19.5, 26, 7.5, 5.5, 'W').rect(14, 17, 25, 26, 'W').outline();
    stem.shade('W', 'Y', { depth: 2 }).face(19.5, 24, { gap: 5, eyes: 'shut', mouth: 'smile', blush: 'M' });
    const cap = part().where((x, y) => y <= 18 && ((x - 19.5) / 15) ** 2 + ((y - 18) / 13) ** 2 <= 1, 'R').ell(19.5, 18, 15, 2.4, 'R').outline();
    cap.shade('R', 'U', { depth: 2 });
    inlay(cap, ['R', 'U'], (t) => t.circ(12, 11, 2.6, 'W').circ(22.5, 8.5, 2.2, 'W').circ(29, 14, 2, 'W').circ(18, 15.5, 1.3, 'W').circ(6.5, 16.5, 1.3, 'W').circ(25, 17.5, 1.2, 'W'));
    cap.arc(19.5, 17, 12, 10, 200, 245, 'M', 1);
    return s.draw(cable).draw(base).draw(stem).draw(cap);
  }],
];
