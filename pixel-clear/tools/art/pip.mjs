// Pip Periwinkle: the gentlefrogs' club. 30 x 30.
import { scene, layer } from './draw.mjs';

const S = 30;
const part = () => layer(S, S);

// ----- little helpers shared by the pictures -----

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

// A ring: the cells between two circles.
const ring = (l, cx, cy, r1, r0, c) => l.where((x, y) => {
  const d = (x - cx) ** 2 + (y - cy) ** 2;
  return d <= r1 * r1 && d > r0 * r0;
}, c);

// A curve from a to c (pulled towards b) whose thickness runs from t0 to t1.
const taper = (l, a, b, c, t0, t1, col) => {
  for (let i = 0; i <= 80; i++) {
    const u = i / 80, v = 1 - u;
    l.dab(v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], col, t0 + (t1 - t0) * u);
  }
  return l;
};

export const pictures = [
  ['top hat', () => {
    const s = scene(S, S, 'M');
    for (let x = 1; x < S; x += 6) s.rect(x, 0, x + 1, 22, 'W');
    s.band(23, 29, 'N').band(23, 23, 'A').rect(1, 27, 7, 27, 'A').rect(22, 28, 27, 28, 'A');
    s.ell(18, 25.5, 11.5, 1.7, 'U');
    const brim = part().ell(14.5, 22, 12.6, 2.6, 'V').outline();
    brim.edge('V', 'K', 'b').px('B', [5, 21], [6, 21], [7, 20], [4, 22]);
    const crown = part();
    crown.where((x, y) => y >= 3 && y <= 21 && Math.abs(x - 14.5) <= 7.3 + 1.7 * ((21 - y) / 18) ** 2, 'K');
    crown.ell(14.5, 21, 7.3, 1.7, 'K').ell(14.5, 3.5, 9, 2.2, 'K').ell(14.5, 3.5, 7.8, 1.2, 'V');
    crown.where((x, y) => crown.get(x, y) === 'K' && y >= 15 + (Math.abs(x - 14.5) < 5 ? 1 : 0) && y <= 18 + (Math.abs(x - 14.5) < 5 ? 1 : 0) && Math.abs(x - 14.5) < 7, 'R');
    crown.swap('R', 'U', (x, y) => x >= 19 || crown.get(x, y + 1) === 'K').px('M', [8, 15], [9, 15]);
    crown.rect(13, 16, 16, 19, 'Y').rect(14, 17, 15, 18, 'K').px('O', [16, 19], [16, 18], [15, 19], [16, 17], [14, 19]);
    crown.rect(8, 7, 9, 12, 'V').rect(8, 7, 8, 10, 'B').px('W', [8, 7]).px('V', [9, 13], [9, 6]);
    return s.draw(brim).draw(crown);
  }],

  ['monocle', () => {
    const s = scene(S, S, 'G').dots('D', 5, 5, { x0: 2, y0: 1 });
    const suit = part().rect(2, 25, 27, 29, 'N').outline();
    suit.rows(8, 24, ['WWWWWYYYYWWWWW', 'WWWWYYYYYYWWWW', 'KWWWYYYYYOWWWK', 'NKWWKYYYOKWWKN', 'NNKWKYYYOKWKNN', 'NNNKKYYOOKKNNN']);
    const head = part().ell(14.5, 14.5, 12.4, 8.6, 'P').circ(7, 6.5, 4.4, 'P').circ(22, 6.5, 4.4, 'P').outline();
    head.shade('P', 'V', { depth: 2 });
    head.ell(4.5, 16, 2, 1.4, 'M').ell(24.5, 16, 2, 1.4, 'M');
    head.circ(7, 7, 2.5, 'K').px('W', [6, 6], [7, 6], [6, 7]);
    head.curve([8, 16], [14.5, 21.5], [21, 16], 'K').px('K', [7, 15], [22, 15]).px('K', [13, 13], [16, 13]);
    head.px('M', [3, 11], [4, 10], [5, 9]);
    const mono = part();
    ring(mono, 22, 7, 5.6, 0, 'Y').outline();
    mono.circ(22, 7, 3.7, 'K').circ(22, 7, 3, 'W').circ(22, 7.5, 1.8, 'K').px('W', [21, 6]);
    mono.edge('Y', 'O', 'br', { against: 'K' });
    const chain = part();
    [[26, 12], [27, 13], [27, 14], [28, 15], [28, 16], [28, 17], [28, 18], [27, 19], [27, 20], [27, 21], [26, 22], [26, 23], [26, 24]].forEach(([x, y], i) => chain.px(i % 3 === 2 ? 'O' : 'Y', [x, y]));
    return s.draw(suit).draw(head).draw(mono).draw(chain);
  }],

  ['pocket watch', () => {
    const s = scene(S, S, 'P').stripes('V', 8, 2, { lean: -1 });
    const chain = part();
    [[18, 3], [20, 4], [22, 5], [24, 5], [26, 4], [28, 2]].forEach(([x, y], i) => chain.rect(x, y, x + 1, y + 1, i % 2 ? 'O' : 'Y'));
    chain.outline();
    const bow = part();
    ring(bow, 14.5, 3.5, 3.2, 1.7, 'Y').outline();
    bow.px('O', [16, 5], [17, 4], [17, 3]);
    const w = part().circ(14.5, 18, 10.2, 'Y').rect(13, 6, 16, 8, 'Y').outline();
    w.shade('Y', 'O', { depth: 1 }).px('W', [7, 12], [8, 11], [9, 10]).px('O', [16, 6], [16, 7]);
    w.circ(14.5, 18, 8.2, 'K').circ(14.5, 18, 7.4, 'W');
    w.edge('W', 'S', 'br', { against: 'K' });
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      w.px('K', [Math.round(14.5 + Math.sin(a) * 6.1), Math.round(18 - Math.cos(a) * 6.1)]);
    }
    w.px('K', [14, 13], [15, 13], [14, 23], [15, 23], [9, 18], [20, 18], [9, 17], [20, 17]);
    w.line(14, 18, 11, 15, 'K').line(15, 18, 15, 13, 'K').line(15, 18, 18, 21, 'R').rect(14, 17, 15, 18, 'K');
    w.px('R', [14, 18], [15, 18]);
    return s.draw(chain).draw(bow).draw(w);
  }],

  ['moustache', () => {
    const s = scene(S, S, 'C');
    const awn = part();
    for (let x = 0; x < S; x++) {
      const c = Math.floor(x / 3) % 2 ? 'W' : 'R';
      awn.rect(x, 0, x, 3, c);
      if (x % 3 === 1) awn.px(c, [x, 4]);
    }
    awn.outline();
    const sign = part().rrect(2, 10, 27, 25, 2, 'W').outline();
    sign.shade('W', 'S');
    sign.rect(5, 6, 5, 8, 'K').rect(24, 6, 24, 8, 'K').px('S', [5, 7], [24, 7]);
    const m = part();
    taper(m, [13, 17.5], [7, 22], [5, 16], 6.5, 2.6, 'N');
    taper(m, [5, 16], [4.5, 12.5], [8, 13], 2.4, 1, 'N');
    m.mirror(14.5).px('.', [14, 14], [15, 14]);
    m.outline();
    m.shade('N', 'U', { depth: 1 });
    m.curve([12, 16], [9, 19], [7, 17], 'A').curve([17, 16], [20, 19], [22, 17], 'A');
    return s.draw(awn).draw(sign).draw(m);
  }],

  ['bowler hat', () => {
    const s = scene(S, S, 'A');
    for (let x = 2; x < S; x += 5) s.rect(x, 0, x, 24, 'W');
    s.band(25, 29, 'N').band(25, 25, 'U');
    const stand = part().rect(13, 20, 16, 26, 'N').ell(14.5, 27, 6, 1.6, 'N').outline();
    stand.rect(16, 20, 16, 26, 'U').px('U', [18, 28], [19, 27], [17, 28], [16, 28]).px('A', [13, 22], [13, 23], [10, 26], [11, 26]);
    const hat = part().ell(14.5, 14, 8.6, 9.6, 'K').rect(0, 19, 29, 29, '.');
    hat.ell(14.5, 19, 12.6, 2.2, 'K').px('K', [1, 17], [2, 17], [27, 17], [28, 17], [1, 18], [28, 18], [2, 18], [27, 18]);
    hat.outline();
    hat.rect(6, 15, 23, 17, 'R').rect(20, 15, 23, 17, 'U').rect(6, 17, 23, 17, 'U');
    hat.arc(14.5, 14, 6.2, 7.2, 190, 255, 'V', 2).px('W', [9, 9], [9, 10], [10, 8]);
    hat.px('V', [3, 19], [4, 19], [5, 19], [6, 20], [7, 20], [8, 20]);
    hat.rows(5, 11, ['.Y.', 'YYO', 'YO.', 'YO.', 'YO.']);
    return s.draw(stand).draw(hat);
  }],

  ['spectacles', () => {
    const s = scene(S, S, 'N');
    for (const [x, y, w] of [[0, 1, 6], [20, 2, 8], [3, 27, 9], [18, 28, 7]]) s.rect(x, y, x + w, y, 'A');
    const book = part().rrect(1, 4, 28, 25, 1, 'R').outline();
    book.rect(2, 4, 27, 23, 'W').rect(14, 4, 15, 23, 'S').rect(2, 24, 27, 24, 'S');
    for (let y = 6; y < 13; y += 2) book.rect(4, y, 11, y, 'S').rect(18, y, 25, y, 'S');
    book.rect(19, 4, 20, 9, 'R').px('R', [19, 10]);
    const g = part();
    ring(g, 7.5, 18, 6.2, 4.6, 'Y');
    ring(g, 21.5, 18, 6.2, 4.6, 'Y');
    g.arc(14.5, 18, 2.6, 2.2, 180, 360, 'Y', 1.6);
    g.outline();
    g.swap('Y', 'O', (x, y) => (x < 14.5 ? x - 7.5 : x - 21.5) + (y - 18) > 3.5);
    g.circ(7.5, 18, 3.8, 'C').circ(21.5, 18, 3.8, 'C');
    g.edge('C', 'B', 'br', { against: 'K' });
    g.px('W', [5, 16], [6, 15], [5, 17], [19, 16], [20, 15], [19, 17]);
    return s.draw(book).draw(g);
  }],
];
