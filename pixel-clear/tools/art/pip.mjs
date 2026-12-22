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

// A playing card (a rectangle with the corners nipped off), w x h, turned by deg about its centre.
const card = (l, cx, cy, w, h, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = Math.abs(dx * co + dy * si), v = Math.abs(-dx * si + dy * co);
    return u <= w / 2 && v <= h / 2 && !(u > w / 2 - 1 && v > h / 2 - 1);
  }, c);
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
    crown.rect(13, 16, 16, 19, 'Y').rect(14, 17, 15, 18, 'K').px('N', [16, 19], [16, 18], [15, 19], [16, 17], [14, 19]);
    crown.rect(9, 6, 9, 13, 'V').rect(8, 7, 8, 12, 'B').px('W', [8, 7], [8, 8]);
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
    const sign = part().rrect(2, 10, 27, 26, 2, 'W').outline();
    sign.shade('W', 'S');
    sign.rect(5, 6, 5, 8, 'K').rect(24, 6, 24, 8, 'K').px('S', [5, 7], [24, 7]);
    const m = part().rows(3, 13, [
      '..NN........',
      '.NN.........',
      '.N..........',
      '.NN.....NNN.',
      '.NNN..NNNNNN',
      '..NNNNNNNNNN',
      '..NNNNNNNNNN',
      '...NNNNNNNNN',
      '....NNNNNNN.',
      '......NNNN..',
    ]).mirror(14.5).outline();
    m.shade('N', 'U', { depth: 1 });
    m.px('A', [10, 17], [11, 16], [12, 16], [8, 18], [9, 18], [19, 17], [18, 16], [17, 16], [21, 18], [20, 18]);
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
    hat.arc(14.5, 14, 6.4, 7.4, 195, 250, 'V').px('W', [9, 10], [10, 9]).px('V', [10, 10], [11, 9], [11, 8]);
    hat.px('V', [3, 19], [4, 19], [5, 19], [6, 20], [7, 20], [8, 20]);
    hat.rect(8, 14, 9, 18, 'R').px('K', [10, 16], [7, 16]).px('U', [9, 18], [8, 18]);
    return s.draw(stand).draw(hat);
  }],

  ['spectacles', () => {
    const s = scene(S, S, 'N');
    for (const [x, y, w] of [[0, 1, 6], [20, 0, 8], [3, 29, 9]]) s.rect(x, y, x + w, y, 'A');
    const book = part().rrect(1, 3, 28, 27, 1, 'R').outline();
    book.rect(2, 3, 27, 25, 'W').rect(14, 3, 15, 25, 'S').rect(2, 26, 27, 26, 'S');
    for (let y = 5; y < 12; y += 2) book.rect(4, y, 11, y, 'S').rect(18, y, 25, y, 'S');
    book.rect(19, 3, 20, 8, 'R').px('R', [19, 9]);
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

  ['gramophone', () => {
    const s = scene(S, S, 'B').band(26, 29, 'N').band(26, 26, 'A');
    s.rows(1, 2, ['..WW', '..W.', '..W.', 'WWW.', 'WWW.']).rows(4, 10, ['.W', '.W', 'WW', 'WW']);
    const neck = part();
    taper(neck, [15, 12], [7, 11], [8, 19], 4.6, 2.2, 'Y');
    neck.outline();
    neck.shade('Y', 'O');
    const box = part().rect(4, 20, 21, 26, 'N').outline();
    box.shade('N', 'U').rect(4, 20, 21, 20, 'A').rect(7, 22, 18, 24, 'U').rect(7, 22, 17, 23, 'N').rect(12, 23, 13, 23, 'Y');
    const crank = part().rect(22, 23, 25, 23, 'K').rect(25, 21, 25, 23, 'K').rect(24, 19, 26, 20, 'R').outline();
    const disc = part().ell(12.5, 19, 8, 1.7, 'K').outline();
    disc.rect(11, 19, 14, 19, 'R').rect(6, 18, 9, 18, 'S');
    const bell = part();
    rell(bell, 19, 9, 9.5, 7.5, -30, 'Y');
    bell.outline();
    rell(bell, 19.6, 8.6, 7.6, 5.6, -30, 'O');
    rell(bell, 19, 9.6, 4.4, 3, -30, 'N');
    rell(bell, 18.6, 10, 2, 1.2, -30, 'K');
    bell.px('W', [12, 8], [13, 7], [13, 6]);
    return s.draw(box).draw(crank).draw(disc).draw(neck).draw(bell);
  }],

  ['chess knight', () => {
    const s = scene(S, S, 'R');
    for (let x = 3; x < S; x += 6) s.rect(x, 0, x + 1, 20, 'U');
    s.checker(21, 29, 5, 'A', 'N');
    const pawn = part().circ(24.5, 14, 2.6, 'V').poly([[23, 17], [26, 17], [27, 23], [22, 23]], 'V').rect(21, 23, 28, 25, 'V').rect(22, 16, 27, 16, 'V').outline();
    pawn.px('B', [23, 13], [24, 12], [23, 18], [23, 19], [22, 24], [23, 24]);
    const k = part();
    k.poly([[13, 2], [15, 2], [17, 5], [19, 8], [21, 13], [21, 18], [20, 21], [8, 21], [9, 18], [11, 15], [8, 15.5], [5, 16.5], [3, 15], [3, 12], [7, 8], [10, 5]], 'W');
    k.rect(7, 21, 20, 22, 'W').rect(5, 23, 22, 26, 'W');
    k.outline();
    k.shade('W', 'S', { depth: 2 });
    k.rect(6, 23, 21, 23, 'S').px('K', [9, 9], [9, 10], [4, 13], [4, 15], [5, 15], [6, 15]);
    k.px('S', [17, 7], [18, 9], [19, 11], [19, 14], [19, 17], [16, 5]).px('K', [18, 6], [20, 9], [21, 12], [22, 15]);
    return s.draw(pawn).draw(k);
  }],

  ['playing cards', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 1, y0: 1 });
    const mk = (cx, cy, deg) => {
      const c = card(part(), cx, cy, 13, 19, deg, 'W').outline();
      c.shade('W', 'S');
      return c;
    };
    const c1 = mk(9.3, 15.8, -18.43), c2 = mk(14.5, 15, 0), c3 = mk(19.7, 15.8, 18.43);
    c1.rows(2, 9, ['.K.', 'KKK', 'KKK', '.K.']);
    c2.rows(9, 7, ['.R.', 'RRR', 'RRR', '.R.']);
    c3.rows(16, 8, ['R.R', 'RRR', '.R.']);
    c3.rows(17, 13, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']);
    c3.rows(22, 22, ['.R.', 'RRR', 'R.R']);
    return s.draw(c1).draw(c2).draw(c3);
  }],

  ['armchair', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(24, 29, 'N').band(24, 24, 'A');
    const legs = part().rect(4, 25, 6, 27, 'U').rect(23, 25, 25, 27, 'U').outline();
    const back = part().rrect(8, 2, 21, 20, 4, 'G').outline();
    back.shade('G', 'D');
    back.px('D', [11, 6], [18, 6], [11, 12], [18, 12]).rect(14, 9, 15, 9, 'D');
    const wings = part().rrect(4, 5, 8, 17, 2, 'G').mirror(14.5).outline();
    wings.shade('G', 'D');
    const seat = part().rect(8, 21, 21, 24, 'G').outline();
    seat.shade('G', 'D').px('Y', [9, 23], [11, 23], [13, 23], [15, 23], [17, 23], [19, 23]);
    const cush = part().rrect(8, 17, 21, 20, 1, 'G').outline();
    cush.shade('G', 'D');
    const arms = part().circ(5.5, 17.5, 3.2, 'G').rect(3, 18, 8, 24, 'G').mirror(14.5).outline();
    arms.shade('G', 'D').px('Y', [5, 17], [6, 17], [5, 18], [6, 18], [23, 17], [24, 17], [23, 18], [24, 18]);
    const pillow = part();
    rell(pillow, 14.5, 15, 4.6, 3.4, 0, 'P');
    pillow.outline();
    pillow.shade('P', 'V').px('M', [12, 13], [13, 13]);
    return s.draw(legs).draw(back).draw(wings).draw(seat).draw(cush).draw(arms).draw(pillow);
  }],

  ['fireplace', () => {
    const s = scene(S, S, 'P');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x, 26, 'V');
    s.band(27, 29, 'N');
    const fp = part().rect(3, 12, 26, 27, 'W').rect(1, 9, 28, 11, 'W').outline();
    fp.shade('W', 'S');
    fp.rrect(7, 15, 22, 27, 3, 'R').rect(7, 18, 22, 18, 'U').rect(7, 21, 22, 21, 'U').rect(7, 24, 22, 24, 'U');
    fp.rrect(9, 17, 20, 27, 2, 'K');
    fp.poly([[10, 27], [10, 24], [12, 21], [13, 23], [14.5, 18.5], [16.5, 22], [18, 20.5], [19, 24], [19, 27]], 'O');
    fp.poly([[12, 27], [12, 25], [13.5, 24], [14.5, 21.5], [16, 24], [17, 25], [17, 27]], 'Y');
    fp.rect(10, 26, 19, 27, 'N').px('K', [13, 26], [16, 27]).px('U', [10, 27], [19, 27]);
    const top = part().rect(12, 3, 17, 8, 'Y').rect(5, 5, 6, 8, 'W').rect(23, 5, 24, 8, 'W').outline();
    top.circ(14.5, 5.5, 1.7, 'W').px('K', [14, 5], [15, 6]).px('O', [17, 4], [17, 5], [17, 6], [17, 7], [17, 8]);
    top.px('Y', [5, 3], [6, 3], [23, 3], [24, 3]).px('O', [5, 2], [24, 2], [6, 4], [23, 4]);
    return s.draw(fp).draw(top);
  }],

  ['grandfather clock', () => {
    const s = scene(S, S, 'G');
    for (let x = 1; x < S; x += 4) s.rect(x, 0, x, 25, 'D');
    s.band(26, 29, 'A').band(26, 26, 'N');
    const c = part().rect(7, 4, 22, 13, 'N').ell(14.5, 4, 7.5, 2.6, 'N').rect(9, 14, 20, 23, 'N').rect(7, 24, 22, 27, 'N').rect(14, 0, 15, 1, 'Y').outline();
    c.shade('N', 'U').edge('N', 'A', 'l', { against: 'K' });
    c.rect(7, 13, 22, 13, 'U').rect(9, 23, 20, 23, 'U');
    c.circ(14.5, 8, 4.3, 'Y').circ(14.5, 8, 3.4, 'W').px('K', [14, 5], [15, 5], [14, 11], [15, 11], [11, 8], [18, 8]);
    c.line(14, 8, 12, 6, 'K').line(15, 8, 17, 6, 'K');
    c.rect(11, 15, 18, 22, 'K').line(14, 15, 16, 19, 'Y').circ(16.5, 20, 1.5, 'Y').px('W', [16, 19]);
    c.rect(10, 25, 19, 26, 'U').rect(10, 25, 18, 25, 'N');
    const mouse = part().ell(25.5, 26.5, 2.4, 1.5, 'S').circ(24, 25, 1, 'S').outline();
    mouse.px('K', [23, 26]).px('W', [24, 25]);
    return s.draw(c).draw(mouse);
  }],
];
