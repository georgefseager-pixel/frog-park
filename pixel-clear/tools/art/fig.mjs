// Fig: the dance floor. 36 x 36.
import { scene, layer } from './draw.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Recolours the `base` cells of a layer in horizontal bands. tops[i] is the
// first row of colour cols[i]; the last band runs on to the bottom.
function bands(l, base, cols, tops) {
  const hits = [];
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.get(x, y) === base) hits.push([x, y]);
  for (const [x, y] of hits) {
    let i = 0;
    while (i < cols.length - 1 && y >= tops[i + 1]) i++;
    l.set(x, y, cols[i]);
  }
  return l;
}

// A sunburst: wedges of c fanning out from (cx, cy), n of them, over cells of `only`.
function rays(l, cx, cy, n, c, only = null, turn = 0) {
  return l.where((x, y) => {
    const a = Math.atan2(y - cy, x - cx) / (2 * Math.PI) + 1 + turn;
    return Math.floor(a * n * 2) % 2 === 0 && (only === null || l.get(x, y) === only);
  }, c);
}

// A little daisy, 5 x 5 before its outline, centred on (x, y).
const daisy = (x, y, petal = 'W', mid = 'Y') => part().rows(x - 2, y - 2, ['.p.p.', 'ppppp', '.pmp.', 'ppppp', '.p.p.'].map((r) => r.replaceAll('p', petal).replaceAll('m', mid))).outline();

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

// Little music notes to float about a scene. 'c' is swapped for the colour.
const stamp = (l, x, y, lines, c) => l.rows(x, y, lines.map((r) => r.replaceAll('c', c)));
const quaver = (l, x, y, c) => stamp(l, x, y, ['..cc.', '..c.c', '..c.c', '..c..', '.cc..', 'ccc..', '.c...'], c);
const pair = (l, x, y, c) => stamp(l, x, y, ['...cccc', '..ccccc', '..c...c', '..c...c', '.cc..cc', 'ccc.ccc', '.c...c.'], c);

export const pictures = [
  ['rainbow heart', () => {
    const s = scene(S, S, 'W');
    rays(s, 17.5, 17.5, 8, 'M');
    const h = part().heart(17.5, 4, 30, 'W');
    bands(h, 'W', ['R', 'O', 'Y', 'G', 'B', 'P'], [0, 9, 13, 17, 21, 25]);
    h.outline();
    h.edge('R', 'U', 'r', { against: 'K', depth: 2 }).edge('O', 'R', 'r', { against: 'K', depth: 2 }).edge('Y', 'O', 'r', { against: 'K', depth: 2 });
    h.edge('G', 'D', 'r', { against: 'K', depth: 2 }).edge('B', 'V', 'r', { against: 'K', depth: 2 }).edge('P', 'V', 'r', { against: 'K', depth: 2 });
    h.px('W', [5, 8], [5, 9], [6, 7], [7, 6], [8, 6], [5, 11]);
    h.rect(11, 14, 12, 15, 'K').rect(23, 14, 24, 15, 'K').px('W', [11, 14], [23, 14]);
    h.px('K', [16, 17], [17, 18], [18, 18], [19, 17]).px('M', [8, 17], [9, 17], [10, 17], [25, 17], [26, 17], [27, 17]);
    return s.draw(h);
  }],

  ['peace sign', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 0, y0: 3 });
    const p = part().circ(17, 17, 14.3, 'W');
    p.where((x, y) => (x - 17) ** 2 + (y - 17) ** 2 <= 11.3 ** 2, 'S');
    p.rect(16, 4, 18, 30, 'W');
    capsule(p, 17, 17, 8.5, 25.5, 1.45, 'W'); capsule(p, 17, 17, 25.5, 25.5, 1.45, 'W');
    p.fill(11, 14, 'R').fill(23, 14, 'Y').fill(13, 26, 'B').fill(21, 26, 'G');
    p.outline();
    p.edge('W', 'S', 'br', { against: 'K' });
    p.px('W', [8, 13], [9, 12], [10, 11], [8, 15], [9, 14], [21, 11], [22, 10], [23, 9]);
    return s.draw(p).draw(daisy(3, 3)).draw(daisy(32, 3)).draw(daisy(3, 32)).draw(daisy(32, 32));
  }],

  ['disco ball', () => {
    const s = scene(S, S, 'V');
    const cx = 17.5, cy = 20, R = 13;
    rays(s, cx, cy, 7, 'P', null, 0.02);
    s.circ(cx, cy, 16, 'V');
    const b = part().circ(cx, cy, R, 'S');
    // mirror tiles: lit from the top left
    b.where((x, y) => b.get(x, y) === 'S' && (x - cx) + (y - cy) < -10, 'W');
    b.where((x, y) => b.get(x, y) === 'S' && (x - cx) + (y - cy) < -3, 'C');
    b.where((x, y) => b.get(x, y) === 'S' && (x - cx) + (y - cy) > 8, 'B');
    // the grid: straight rows, curved columns
    for (let y = 7; y <= 33; y++) if ((y - 7) % 4 === 3) b.where((x, yy) => yy === y && b.get(x, yy) !== null, 'V');
    for (const k of [-0.86, -0.6, -0.31, 0, 0.31, 0.6, 0.86]) {
      const pts = [];
      for (let y = cy - R; y <= cy + R; y += 0.5) pts.push([cx + Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) * k, y]);
      b.stroke(pts, 'V');
    }
    // a few tiles catch the coloured lights
    for (const [x, y, c] of [[20, 20, 'M'], [11, 28, 'M'], [15, 24, 'Y'], [24, 16, 'Y'], [12, 13, 'M'], [26, 24, 'M']]) if (b.get(x, y) !== 'V') b.fill(x, y, c);
    b.outline();
    const top = part().rect(16, 4, 19, 5, 'S').rect(17, 0, 18, 3, 'S').outline().px('W', [16, 4], [17, 1], [17, 3]);
    s.twinkle(3, 17, 'Y', 2).twinkle(32, 9, 'Y', 2).twinkle(32, 31, 'W').px('Y', [3, 29], [6, 7]).px('W', [2, 24], [33, 19], [5, 33], [29, 3]);
    return s.draw(top).draw(b);
  }],

  ['music notes', () => {
    const s = scene(S, S, 'M');
    for (let x = 0; x < S; x++) for (const k of [-8, -4, 0, 4, 8]) s.set(x, Math.round(18 + k + 3 * Math.sin(((x - 4) / 36) * 2 * Math.PI)), 'W');
    const n = part();
    rell(n, 9.5, 27, 4.8, 3.6, -20, 'B'); rell(n, 23.5, 24, 4.8, 3.6, -20, 'B');
    n.rect(12, 9, 14, 27, 'B').rect(26, 6, 28, 24, 'B');
    n.poly([[12, 7], [28, 4], [28, 10], [12, 13]], 'B');
    n.outline();
    n.shade('B', 'V').edge('B', 'C', 'tl', { against: 'K' });
    const small = part();
    quaver(small, 30, 26, 'P'); quaver(small, 2, 2, 'Y');
    small.outline();
    return s.draw(n).draw(small).twinkle(32, 4, 'W').px('W', [4, 17], [33, 16]);
  }],

  ['vinyl record', () => {
    const s = scene(S, S, 'A').dots('O', 6, 6, { x0: 2, y0: 2 });
    const sl = part().rect(2, 2, 23, 23, 'B').outline();
    sl.shade('B', 'V');
    for (let i = 0; i < 4; i++) sl.where((x, y) => sl.get(x, y) === 'B' && x + y >= 14 + i * 3 && x + y < 17 + i * 3, 'ROYG'[i]);
    sl.px('W', [4, 4], [5, 4], [4, 5]).twinkle(19, 5, 'W');
    const cx = 21.5, cy = 21.5;
    const d = part().circ(cx, cy, 12.5, 'K');
    // the shine: two wedges across the grooves
    d.where((x, y) => {
      const r = Math.hypot(x - cx, y - cy), a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
      return r > 5.6 && r < 11.6 && (Math.abs(a + 132) < 9 || Math.abs(a - 48) < 9);
    }, 'S');
    d.arc(cx, cy, 7.6, 7.6, 0, 360, 'K').arc(cx, cy, 9.8, 9.8, 0, 360, 'K');
    d.px('W', [14, 13], [15, 14], [13, 14]);
    d.circ(cx, cy, 4.6, 'R').outline();
    d.shade('R', 'U').circ(cx, cy, 1.6, 'Y').rect(21, 21, 22, 22, 'K').px('W', [19, 18], [20, 18], [19, 19]);
    return s.draw(sl).draw(d);
  }],

  ['cassette tape', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 3, y0: 2 });
    const c = part().rrect(3, 7, 32, 28, 2, 'P').outline();
    c.shade('P', 'V', { depth: 2 }).px('W', [4, 8], [5, 8], [4, 9]);
    c.rect(6, 9, 29, 21, 'W');
    c.rect(6, 9, 29, 10, 'R').rect(6, 11, 29, 11, 'O').rect(6, 12, 29, 12, 'C');
    c.rrect(9, 14, 26, 20, 2, 'K');
    c.circ(12.5, 17, 2.5, 'W').circ(22.5, 17, 2.5, 'W').rect(12, 16, 13, 17, 'K').rect(22, 16, 23, 17, 'K');
    c.rect(16, 16, 19, 18, 'N');
    c.poly([[9, 28], [11, 23], [24, 23], [26, 28]], 'S').px('K', [13, 26], [17, 26], [18, 26], [22, 26]).px('W', [11, 23], [12, 23], [13, 23]);
    c.px('K', [5, 8], [30, 8], [5, 26], [30, 26]);
    return s.draw(c).twinkle(5, 3, 'W').twinkle(30, 32, 'W').px('W', [31, 2], [4, 32]);
  }],

  ['headphones', () => {
    const s = scene(S, S, 'V');
    s.arc(17.5, 17, 20, 20, 150, 210, 'B').arc(17.5, 17, 20, 20, -30, 30, 'B');
    const band = part().arc(17.5, 18, 14.5, 14.5, 180, 360, 'W', 3).outline();
    band.shade('W', 'S');
    const f = part().ell(17.5, 23, 12.5, 9.5, 'G').circ(10.5, 13, 5.2, 'G').circ(24.5, 13, 5.2, 'G');
    bands(f, 'G', ['R', 'O', 'Y', 'G', 'B'], [0, 14, 18, 23, 28]);
    f.outline();
    f.circ(10.5, 13, 3, 'K').circ(24.5, 13, 3, 'K').px('W', [9, 11], [10, 11], [9, 12], [23, 11], [24, 11], [23, 12]);
    f.px('K', [14, 23], [15, 24], [16, 25], [17, 25], [18, 25], [19, 25], [20, 24], [21, 23]);
    f.rect(8, 23, 10, 24, 'M').rect(25, 23, 27, 24, 'M');
    const cups = part().rrect(1, 15, 6, 28, 2, 'W').rrect(29, 15, 34, 28, 2, 'W').outline();
    cups.shade('W', 'S', { depth: 2 }).rect(6, 17, 7, 26, 'M').rect(28, 17, 29, 26, 'M');
    const notes = part();
    quaver(notes, 1, 2, 'C'); quaver(notes, 30, 1, 'M');
    return s.draw(band).draw(f).draw(cups).draw(notes);
  }],

  ['boombox', () => {
    const s = scene(S, S, 'P').band(30, 35, 'S').band(30, 30, 'W');
    for (let y = 3; y < 30; y += 5) s.band(y, y, 'V');
    for (let y = 0; y < 30; y += 5) for (let x = (y / 5) % 2 ? 4 : 9; x < S; x += 10) s.rect(x, y - 1, x, y + 2, 'V');
    const handle = part().rrect(8, 3, 27, 12, 2, 'S').rect(10, 5, 25, 12, '.').outline();
    const aerial = part().line(27, 9, 33, 1, 'S').outline().px('W', [33, 1]);
    const b = part().rrect(1, 10, 34, 31, 2, 'R').outline();
    b.shade('R', 'U', { depth: 2 });
    b.rect(3, 11, 32, 15, 'S').rect(12, 11, 23, 15, 'K').rect(13, 12, 22, 14, 'W').px('K', [15, 13], [20, 13]).px('R', [17, 13], [18, 13]);
    b.px('Y', [4, 12], [5, 12], [4, 13], [5, 13]).px('C', [7, 12], [8, 12], [7, 13], [8, 13]).px('K', [10, 12], [10, 13]);
    b.px('Y', [30, 12], [31, 12], [30, 13], [31, 13]).px('C', [27, 12], [28, 12], [27, 13], [28, 13]).px('K', [25, 12], [25, 13]);
    for (const cx of [9, 26]) {
      b.circ(cx, 23, 6.3, 'K').circ(cx, 23, 5.2, 'S').circ(cx, 23, 3.6, 'K').circ(cx, 23, 1.6, 'S');
      b.px('W', [cx - 4, 21], [cx - 3, 20], [cx - 4, 22], [cx - 1, 22]);
    }
    b.rect(16, 18, 19, 19, 'Y').rect(16, 21, 19, 22, 'C').rect(16, 24, 19, 25, 'W').rect(16, 27, 19, 28, 'W');
    const notes = part();
    quaver(notes, 1, 1, 'W'); pair(notes, 0, 0, '.');
    return s.draw(handle).draw(aerial).draw(b).draw(notes);
  }],

  ['stack of speakers', () => {
    const s = scene(S, S, 'O');
    rays(s, 17.5, 17, 9, 'Y');
    s.band(32, 35, 'N').band(32, 32, 'A');
    const low = part().rect(7, 18, 28, 32, 'V').outline();
    low.edge('V', 'B', 'tl', { against: 'K' });
    low.circ(17.5, 25, 6.4, 'K').circ(17.5, 25, 5.4, 'S').circ(17.5, 25, 3.6, 'K').circ(17.5, 25, 1.5, 'S').px('W', [13, 23], [14, 22], [13, 24], [16, 24]);
    low.px('S', [8, 19], [27, 19], [8, 31], [27, 31]);
    const top = part().rect(9, 3, 26, 16, 'V').outline();
    top.edge('V', 'B', 'tl', { against: 'K' });
    top.circ(17.5, 11, 4.4, 'K').circ(17.5, 11, 3.4, 'S').circ(17.5, 11, 1.8, 'K').px('W', [15, 9], [15, 10], [16, 9]);
    top.circ(12, 6, 1.6, 'K').px('S', [12, 6]).circ(23, 6, 1.6, 'K').px('S', [23, 6]);
    const waves = part();
    for (const [r, a] of [[3, 30], [6, 38], [9, 44]]) waves.arc(28, 13, r + 2, r + 3, -a, a, 'W').arc(7, 13, r + 2, r + 3, 180 - a, 180 + a, 'W');
    return s.draw(waves).draw(low).draw(top);
  }],

  ['maracas', () => {
    const s = scene(S, S, 'C');
    s.sprinkle('W', 9, 4, { y0: 8 }).sprinkle('M', 6, 9, { y0: 8 }).sprinkle('Y', 6, 2, { y0: 8 });
    const one = (hx, hy, tx, ty, c, lo) => {
      const m = part();
      capsule(m, hx, hy, tx, ty, 1.3, 'N');
      m.outline();
      const head = part();
      rell(head, hx, hy, 6.2, 7.4, hx < 17 ? -28 : 28, c);
      head.outline().shade(c, lo, { depth: 2 });
      return m.draw(head);
    };
    const a = one(26, 12, 11, 33, 'G', 'D'), b = one(9, 12, 24, 33, 'R', 'U');
    return s.draw(a).draw(b);
  }],

  ['tambourine', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 1, y0: 1 });
    const t = part().circ(17.5, 16.5, 13.5, 'N').outline();
    t.shade('N', 'K').circ(17.5, 16.5, 10, 'W');
    t.edge('W', 'A', 'br', { depth: 2 });
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 + 30) * Math.PI / 180, x = 17.5 + Math.cos(a) * 11.8, y = 16.5 + Math.sin(a) * 11.8;
      t.circ(x, y, 1.9, 'K').circ(x, y, 1.1, 'Y');
    }
    return s.draw(t);
  }],

  ['lava lamp', () => {
    const s = scene(S, S, 'V').band(31, 35, 'N').band(31, 31, 'A');
    s.circ(17.5, 16, 14, 'B');
    const glass = part().poly([[14, 4], [21, 4], [25, 24], [10, 24]], 'P').outline();
    glass.shade('P', 'V', { depth: 1 });
    glass.ell(17, 19, 3.6, 3, 'M').ell(18.5, 12, 2.2, 2.6, 'M').circ(15.5, 8, 1.4, 'M').ell(20, 22, 2.4, 1.6, 'M');
    glass.px('W', [13, 8], [13, 9], [12, 12], [12, 13], [12, 14]);
    const base = part().poly([[10, 25], [25, 25], [22, 28], [26, 33], [9, 33], [13, 28]], 'S').rect(14, 1, 21, 3, 'S').outline();
    base.shade('S', 'V').px('W', [11, 26], [12, 26], [14, 2], [15, 2], [12, 31], [12, 32]);
    return s.draw(glass).draw(base).twinkle(4, 6, 'Y').twinkle(31, 10, 'Y').px('W', [3, 20], [32, 22], [29, 3], [6, 27]);
  }],
];
