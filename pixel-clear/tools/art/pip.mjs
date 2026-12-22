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
    hat.arc(14.5, 14, 6.4, 7.4, 196, 250, 'V').px('V', [10, 10], [11, 9], [10, 11], [12, 8]).px('W', [9, 10], [10, 9], [9, 11]);
    hat.px('V', [3, 19], [4, 19], [5, 19], [6, 20], [7, 20], [8, 20], [9, 20]);
    hat.rect(8, 14, 9, 18, 'R').px('K', [10, 16], [7, 16]).px('U', [9, 18], [8, 18]);
    return s.draw(stand).draw(hat);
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

  ['magnifying glass', () => {
    const s = scene(S, S, 'A');
    const print = (x, y) => s.rows(x, y, ['.N.N.', 'N...N', '.NNN.', '.NNN.']);
    print(1, 1); print(21, 1); print(24, 9); print(1, 22); print(9, 25); print(17, 24);
    const handle = capsule(part(), 19, 19, 26.5, 26.5, 1.8, 'N').outline();
    handle.shade('N', 'U').px('Y', [19, 19], [20, 19], [19, 20], [20, 20], [21, 20], [20, 21]).px('A', [23, 22], [24, 23]);
    const g = part();
    ring(g, 11.5, 11.5, 10.2, 8.2, 'Y');
    g.outline();
    g.swap('Y', 'O', (x, y) => (x - 11.5) + (y - 11.5) > 6);
    g.circ(11.5, 11.5, 7.6, 'C');
    g.where((x, y) => g.get(x, y) === 'C' && (x - 10.3) ** 2 + (y - 10.3) ** 2 > 7.4 ** 2, 'B');
    g.rows(6, 7, ['...NN..NN...', '...NN..NN...', 'NN........NN', 'NN..NNNN..NN', '...NNNNNN...', '..NNNNNNNN..', '..NNNNNNNN..', '...NN..NN...']);
    g.px('W', [6, 6], [7, 5], [8, 5], [5, 8], [5, 7]).px('W', [15, 17], [16, 16]);
    return s.draw(handle).draw(g);
  }],

  ['wax-sealed letter', () => {
    const s = scene(S, S, 'M');
    for (const [x, y] of [[3, 1], [24, 2], [13, 0], [5, 26], [25, 25], [15, 27]]) s.rows(x, y, ['W.W', 'WWW', '.W.']);
    s.px('Y', [9, 3], [19, 2], [1, 5], [28, 4], [10, 27], [21, 28], [1, 26], [28, 22]);
    const e = part().rect(2, 6, 27, 23, 'W').outline();
    e.shade('W', 'S');
    for (let i = 0; i < 26; i++) e.px(['R', 'R', 'W', 'B', 'B', 'W'][i % 6], [2 + i, 22]);
    for (let i = 0; i < 15; i++) e.px(['R', 'R', 'W', 'B', 'B', 'W'][(i + 3) % 6], [2, 8 + i], [27, 8 + i]);
    e.line(3, 22, 10, 15, 'S').line(26, 22, 19, 15, 'S');
    e.poly([[3, 6], [26, 6], [14.5, 15]], 'W').line(3, 7, 13, 15, 'K').line(26, 7, 16, 15, 'K').rect(13, 15, 16, 15, 'K').line(4, 7, 13, 14, 'S').line(25, 7, 16, 14, 'S');
    const seal = part().circ(14.5, 15, 4.4, 'R').px('R', [10, 18], [19, 18], [18, 19]).outline();
    seal.shade('R', 'U').rows(12, 13, ['.U.U.', 'UUUUU', '.UUU.', '..U..']).px('M', [11, 12], [12, 11], [11, 13]);
    return s.draw(e).draw(seal);
  }],

  ['chess knight', () => {
    const s = scene(S, S, 'R');
    for (let x = 3; x < S; x += 6) s.rect(x, 0, x + 1, 20, 'U');
    s.checker(21, 29, 5, 'A', 'N');
    const pawn = part().circ(24.5, 13, 2.8, 'V').poly([[23, 16], [26, 16], [27, 22], [22, 22]], 'V').rect(21, 22, 28, 24, 'V').rect(22, 16, 27, 16, 'V').outline();
    pawn.px('B', [23, 12], [24, 11], [23, 11], [24, 17], [24, 18], [23, 19], [23, 20], [22, 23], [23, 23], [24, 23]);
    const k = part();
    k.poly([[13, 1], [15, 1], [17, 4], [19, 7], [21, 12], [21, 17], [20, 20], [8, 20], [9, 17], [11, 14], [8, 14.5], [5, 15.5], [3, 14], [3, 11], [7, 7], [10, 4]], 'W');
    k.px('W', [20, 7], [21, 8], [22, 11], [22, 12], [22, 15], [22, 16]);
    k.rect(7, 20, 20, 21, 'W').rect(5, 22, 22, 25, 'W');
    k.outline();
    k.shade('W', 'S', { depth: 2 });
    k.rect(6, 22, 21, 22, 'S').px('K', [9, 8], [10, 8], [9, 9], [4, 12], [4, 14], [5, 14], [6, 14]);
    k.line(15, 4, 18, 10, 'S').line(18, 10, 18, 17, 'S').px('K', [14, 3], [13, 4]).px('S', [7, 11], [8, 12]);
    return s.draw(pawn).draw(k);
  }],

  ['compass', () => {
    const s = scene(S, S, 'C');
    s.ell(2, 26, 7, 5, 'A').ell(27, 3, 6, 4, 'A').px('G', [1, 25], [2, 24], [3, 26], [1, 27], [27, 5], [28, 4], [29, 5]);
    for (const [x, y] of [[8, 4], [24, 24], [20, 27], [12, 28], [1, 9]]) s.rect(x, y, x + 1, y, 'W');
    s.px('R', [26, 1], [25, 2], [26, 2], [27, 2], [26, 3]).px('K', [21, 2], [19, 1], [23, 3]);
    const bow = part();
    ring(bow, 14.5, 3.5, 3.2, 1.7, 'Y').outline();
    bow.px('O', [16, 5], [17, 4], [17, 3]);
    const c = part().circ(14.5, 17, 10.4, 'Y').rect(13, 5, 16, 7, 'Y').outline();
    c.shade('Y', 'O').px('W', [7, 11], [8, 10], [9, 9]).px('O', [16, 5], [16, 6]);
    c.circ(14.5, 17, 8.4, 'K').circ(14.5, 17, 7.6, 'W');
    c.edge('W', 'S', 'br', { against: 'K' });
    c.rect(14, 10, 15, 11, 'K').rect(14, 23, 15, 24, 'K').rect(7, 16, 8, 17, 'K').rect(21, 16, 22, 17, 'K').px('S', [10, 12], [19, 12], [10, 21], [19, 21], [14, 13], [15, 20], [11, 17], [18, 16]);
    c.poly([[10, 11], [16, 16], [13, 18]], 'R').poly([[19, 23], [13, 18], [16, 16]], 'B').rect(14, 16, 15, 17, 'Y').px('K', [14, 17], [15, 16]);
    return s.draw(bow).draw(c);
  }],

  ['globe', () => {
    const s = scene(S, S, 'W').dots('A', 6, 6, { x0: 2, y0: 2, y1: 23 });
    s.band(26, 29, 'N').band(26, 26, 'A');
    const stand = part().ell(14.5, 26.5, 7, 1.6, 'Y').rect(13, 23, 16, 26, 'Y').outline();
    stand.px('N', [16, 23], [16, 24], [16, 25], [19, 27], [20, 27], [18, 27], [17, 27]).px('W', [10, 26]);
    const arm = part();
    ring(arm, 14.5, 12.5, 12.4, 11, 'Y');
    arm.where((x, y) => arm.get(x, y) === 'Y' && x - 14.5 < (y - 12.5) * -0.35 - 1, '.').outline();
    arm.swap('Y', 'N', (x, y) => y > 17);
    const g = part().circ(14.5, 12.5, 9.6, 'B').outline();
    g.rows(7, 5, ['..GGGG.', '.GGGGGG', 'GGGGGG.', 'GGGGG..', '.GGGG..', '..GGG..', '...GG..', '...GGG.', '...GGGG', '....GGG', '....GG.', '....GG.', '....G..']);
    g.rows(17, 6, ['..GGG.', '.GGGGG', 'GGGGGG', '.GGGGG', '..GGGG', '..GGG.', '...GGG', '...GG.']);
    g.where((x, y) => (g.get(x, y) === 'B' || g.get(x, y) === 'G') && (x - 14.5) ** 2 + (y - 12.5) ** 2 > 9.6 ** 2, '.');
    g.where((x, y) => g.get(x, y) === 'B' && (x - 12.5) ** 2 + (y - 10.5) ** 2 > 9.2 ** 2, 'V');
    g.where((x, y) => g.get(x, y) === 'G' && (x - 12.5) ** 2 + (y - 10.5) ** 2 > 8.6 ** 2, 'D');
    g.px('C', [7, 9], [7, 10], [8, 7], [9, 6], [8, 8], [10, 5]);
    return s.draw(stand).draw(arm).draw(g);
  }],

  ['oil lamp', () => {
    const s = scene(S, S, 'V');
    s.circ(14.5, 11, 11.5, 'B').band(27, 29, 'N').band(27, 27, 'A');
    s.px('W', [2, 2], [27, 3], [1, 14], [28, 16], [3, 22], [26, 23]);
    const glass = part().where((x, y) => y >= 2 && y <= 16 && Math.abs(x - 14.5) <= 2 + 3.2 * Math.sin((Math.PI * Math.min(15, y - 2)) / 16) ** 1.5 + (y > 10 ? (y - 10) * 0.12 : 0), 'C').outline();
    glass.px('W', [12, 7], [11, 9], [11, 10], [11, 11], [12, 6], [12, 13]);
    glass.rows(13, 8, ['.Y..', '.YY.', 'YYYY', 'YWWY', 'YWWY', '.OO.']).px('O', [13, 9], [12, 11], [17, 11], [13, 14], [16, 14]);
    const base = part().ell(14.5, 21.5, 7, 3.6, 'Y').rect(11, 16, 18, 18, 'Y').ell(14.5, 26, 6, 1.5, 'Y').rect(13, 24, 16, 25, 'Y').rect(19, 17, 21, 17, 'Y').rect(21, 16, 22, 18, 'Y').outline();
    base.shade('Y', 'O', { depth: 2 }).px('W', [9, 20], [10, 19], [11, 19]).rect(11, 18, 18, 18, 'O').px('O', [22, 18], [22, 17]);
    return s.draw(base).draw(glass);
  }],

  ['playing cards', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const mk = (cx, cy, deg) => {
      const c = card(part(), cx, cy, 11, 17, deg, 'W').outline();
      c.shade('W', 'S');
      return c;
    };
    const put = (c) => {
      for (let y = 0; y < S; y++) for (let x = 1; x < S; x++) if (c.get(x, y) === 'K' && c.get(x - 1, y) === null && s.get(x - 1, y) === 'W') s.set(x - 1, y, 'S');
      s.draw(c);
    };
    const c1 = mk(8.7, 14.4, -26.57), c2 = mk(14.5, 13, 0), c3 = mk(20.3, 14.4, 26.57);
    c1.rows(2, 9, ['..R..', '.RRR.', 'RRRRR', '.RRR.', '..R..']);
    c2.rows(10, 6, ['..K..', '.KKK.', 'KKKKK', 'KKKKK', '..K..', '.KKK.']);
    c3.rows(18, 6, ['R.R', 'RRR', '.R.']);
    c3.rows(17, 11, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']).px('U', [23, 13], [22, 14], [21, 15], [20, 16], [23, 12]);
    c3.rows(20, 19, ['.R.', 'RRR', 'R.R']);
    put(c1); put(c2); put(c3);
    const chip = (cx, cy, c, d) => {
      const p = part().ell(cx, cy + 2, 4.2, 2.2, d).ell(cx, cy, 4.2, 2.2, c).outline();
      p.px('W', [cx - 4, cy], [cx + 4, cy], [cx, cy - 2], [cx, cy + 2], [cx - 3, cy + 3], [cx + 3, cy + 3], [cx, cy + 4]).rect(cx - 1, cy, cx + 1, cy, 'W');
      return p;
    };
    s.draw(chip(5, 24, 'B', 'V')).draw(chip(24, 24, 'R', 'U')).draw(chip(14, 25, 'B', 'V'));
    return s;
  }],

  ['trophy', () => {
    const s = scene(S, S, 'B');
    s.where((x, y) => Math.floor((Math.atan2(y - 11.5, x - 14.5) + Math.PI + 0.2) / (Math.PI / 6)) % 2 === 0, 'C').band(27, 29, 'V');
    const plinth = part().rect(9, 22, 20, 27, 'N').rect(11, 21, 18, 21, 'N').outline();
    plinth.rect(11, 23, 18, 25, 'A').px('N', [13, 24], [14, 24], [15, 24], [16, 24]).rect(20, 22, 20, 27, 'K');
    const cup = part().where((x, y) => y >= 5 && y <= 16 && Math.abs(x - 14.5) <= 7.6 * Math.sqrt(1 - ((y - 5) / 12.5) ** 2), 'Y');
    cup.rect(6, 4, 23, 5, 'Y').rect(13, 17, 16, 19, 'Y').rect(11, 20, 18, 20, 'Y').rect(12, 18, 17, 18, 'Y');
    cup.arc(6, 9.5, 3.4, 3.4, 80, 280, 'Y', 1.8).arc(23, 9.5, 3.4, 3.4, -100, 100, 'Y', 1.8);
    cup.outline();
    cup.shade('Y', 'O', { depth: 2 }).rect(6, 4, 23, 4, 'Y').rect(9, 7, 9, 12, 'W').px('W', [10, 7], [7, 4], [8, 4]);
    cup.star(14.5, 10.5, 3.2, 'O');
    const tw = part().twinkle(3, 3, 'W').twinkle(26, 17, 'W').twinkle(4, 19, 'W').px('W', [25, 2], [1, 12], [28, 24]);
    return s.draw(plinth).draw(cup).draw(tw);
  }],

  ['quill and ink', () => {
    const s = scene(S, S, 'U').dots('R', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(25, 29, 'N').band(25, 25, 'A');
    const paper = part().poly([[13, 23], [28, 22], [29, 28], [15, 29]], 'W').outline();
    paper.curve([17, 25], [20, 23.5], [23, 25], 'K').curve([23, 25], [25, 26], [27, 24], 'K').line(18, 27, 24, 27, 'K');
    const quill = part();
    quill.where((x, y) => {
      const t = ((x - 12) * 14 + (y - 14) * -12.5) / (14 * 14 + 12.5 * 12.5), d = Math.abs((x - 12) * -12.5 - (y - 14) * 14) / Math.hypot(14, 12.5);
      return t >= 0.12 && t <= 1 && d <= 4.3 * Math.sin(Math.PI * (0.1 + 0.9 * t)) ** 0.6 + 0.2;
    }, 'W');
    quill.px('.', [15, 15], [16, 15], [20, 12], [21, 12], [21, 11], [13, 9], [13, 8], [14, 8], [18, 4], [18, 3], [19, 3], [25, 7], [26, 7], [26, 6]);
    quill.line(9, 17, 13, 13, 'A').outline();
    quill.shade('W', 'S', { depth: 2 });
    quill.line(13, 13, 25, 2, 'A');
    const pot = part().rrect(4, 17, 16, 26, 2, 'V').rect(7, 14, 13, 16, 'C').outline();
    pot.shade('V', 'K').rect(6, 14, 14, 14, 'C').px('W', [7, 15], [8, 15]).px('B', [13, 15], [13, 16], [12, 16]);
    pot.rect(5, 18, 5, 23, 'B').px('C', [5, 18], [5, 19], [6, 18]);
    pot.rect(7, 19, 13, 25, 'W').rows(8, 19, ['..V..', '..V..', '.VVV.', 'VVVVV', 'VVVVV', '.VVV.']).px('S', [13, 25], [12, 25], [13, 24]).px('B', [9, 22]);
    return s.draw(paper).draw(pot).draw(quill);
  }],

  ['postage stamp', () => {
    const s = scene(S, S, 'Y').stripes('O', 6, 2, { lean: 1 });
    const st = part().rect(4, 2, 25, 27, 'W');
    for (let i = 0; i < 26; i += 2) st.px('.', [4, 3 + i], [25, 3 + i]);
    for (let i = 0; i < 22; i += 2) st.px('.', [5 + i, 2], [5 + i, 27]);
    st.outline();
    st.rect(6, 4, 23, 25, 'R').rect(7, 5, 22, 24, 'C');
    st.px('W', [6, 4], [23, 4], [6, 25], [23, 25]);
    st.rect(7, 22, 22, 24, 'N').poly([[11, 21], [18, 21], [14.5, 24]], 'W');
    st.ell(14.5, 17.5, 6.6, 4.4, 'P').circ(10.5, 13.5, 2.2, 'P').circ(18.5, 13.5, 2.2, 'P');
    st.px('K', [10, 14], [19, 14], [10, 13], [19, 13]).px('K', [12, 19], [13, 20], [14, 20], [15, 20], [16, 20], [17, 19]).rect(8, 17, 9, 18, 'M').rect(20, 17, 21, 18, 'M');
    st.rect(11, 6, 18, 11, 'K').rect(9, 12, 20, 12, 'K').rect(11, 10, 18, 11, 'R').px('V', [12, 7], [12, 8]);
    st.px('V', [19, 20], [20, 19], [18, 21], [9, 21], [10, 21], [11, 21]);
    return s.draw(st);
  }],

  ['stack of books', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 2, y0: 2, y1: 24 });
    s.band(27, 29, 'U').band(27, 27, 'R');
    const book = (x0, y0, x1, y1, c, lo, sp = 6) => {
      const b = part().rrect(x0, y0, x1, y1, 1, c).outline();
      b.rect(x0 + sp, y0 + 1, x1, y1 - 1, 'W').rect(x0 + sp, y1 - 1, x1, y1 - 1, 'S').rect(x0 + sp + 1, y0 + 2, x1 - 1, y0 + 2, 'S');
      b.rect(x0, y1, x1, y1, lo).rect(x0 + 1, y0, x0 + 1, y1, 'Y').rect(x0 + sp - 2, y0, x0 + sp - 2, y1, 'Y').px(lo, [x0 + sp - 1, y0 + 1], [x0 + sp - 1, y1 - 1], [x0 + sp - 1, y0 + 2]);
      return b;
    };
    const b1 = book(2, 22, 26, 26, 'R', 'U'), b2 = book(5, 17, 27, 21, 'B', 'V', 7), b3 = book(3, 12, 23, 16, 'P', 'V', 8);
    b3.rect(16, 16, 17, 19, 'R').px('R', [16, 20]);
    const candle = part().rect(12, 6, 15, 10, 'W').ell(13.5, 11, 4.6, 1.2, 'Y').outline();
    candle.rect(15, 6, 15, 10, 'S').px('S', [12, 7]).px('K', [13, 5]);
    candle.px('K', [18, 11], [19, 11]).px('Y', [20, 10], [20, 11], [20, 12]);
    const flame = part().rows(12, 0, ['.Y..', '.YY.', 'YYYY', 'YWWY', '.YY.']);
    return s.draw(b1).draw(b2).draw(b3).draw(candle).draw(flame);
  }],

  ['candlestick telephone', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(26, 29, 'A').band(26, 26, 'N');
    const cord = part();
    for (let i = 0; i < 6; i++) cord.px('K', [23 - (i % 2) - (i > 3 ? 1 : 0), 21 + i]);
    cord.px('K', [21, 27], [20, 27]);
    const ear = part().poly([[21, 9], [24, 9], [24, 15], [26, 19], [19, 19], [21, 15]], 'V').rect(21, 7, 24, 8, 'Y').rect(19, 20, 26, 20, 'Y').outline();
    ear.px('K', [24, 10], [24, 11], [24, 12], [24, 13], [24, 14], [25, 16], [25, 17], [26, 18], [25, 18], [24, 15], [25, 19], [26, 19], [24, 16]);
    ear.px('B', [21, 10], [21, 11], [21, 12], [20, 17]).px('N', [24, 8], [25, 20], [26, 20]).px('W', [21, 10]);
    const hook = part().rect(16, 11, 20, 12, 'Y').px('Y', [20, 10], [19, 10]).outline();
    hook.px('N', [16, 12], [17, 12], [18, 12], [19, 12]);
    const body = part().rect(12, 10, 15, 23, 'V').ell(13.5, 25, 8, 2.6, 'V').ell(13.5, 23.5, 5.2, 1.8, 'V').outline();
    body.shade('V', 'K', { depth: 1 }).rect(15, 10, 15, 22, 'K');
    body.rect(12, 13, 15, 14, 'Y').rect(12, 20, 15, 21, 'Y').px('N', [15, 13], [15, 14], [15, 20], [15, 21], [14, 14], [14, 21]);
    body.rect(12, 15, 12, 19, 'B').px('W', [12, 15], [12, 16]).px('B', [7, 24], [8, 24], [9, 23], [6, 25]).px('W', [7, 24]).arc(13.5, 25.4, 8, 2.2, 30, 150, 'Y');
    const mouth = part().poly([[13, 5], [13, 10], [7, 12], [7, 2]], 'V').rect(5, 1, 6, 13, 'Y').rect(13, 6, 15, 9, 'V').outline();
    mouth.px('K', [13, 9], [12, 10], [11, 10], [10, 11], [9, 11], [8, 11], [14, 9], [15, 9], [13, 10], [8, 12], [7, 12]).px('B', [8, 3], [9, 4], [10, 4], [8, 4]).rect(6, 1, 6, 13, 'N').px('W', [5, 2], [5, 3], [8, 3]);
    return s.draw(cord).draw(ear).draw(hook).draw(body).draw(mouth);
  }],

  ['gramophone', () => {
    const s = scene(S, S, 'B').band(26, 29, 'N').band(26, 26, 'A');
    s.rows(1, 2, ['..WW', '..W.', '..W.', 'WWW.', 'WWW.']).rows(4, 10, ['.W', '.W', 'WW', 'WW']).rows(25, 14, ['.W', '.W', 'WW', 'WW']);
    const neck = part();
    taper(neck, [15, 12], [7, 11], [8, 18], 4.6, 2.4, 'Y');
    neck.outline();
    neck.shade('Y', 'O');
    const box = part().rect(3, 21, 22, 26, 'N').outline();
    box.shade('N', 'U').rect(3, 21, 22, 21, 'A').rect(6, 23, 19, 25, 'U').rect(6, 23, 18, 24, 'N').rect(12, 24, 13, 24, 'Y');
    const crank = part().rect(23, 23, 26, 23, 'K').rect(26, 21, 26, 23, 'K').rect(25, 19, 27, 20, 'R').outline();
    const disc = part().ell(12.5, 19.5, 8.5, 1.6, 'K').outline();
    disc.rect(11, 19, 14, 20, 'R').rect(16, 19, 19, 19, 'S').px('S', [5, 19], [6, 20]);
    const bell = part();
    rell(bell, 19, 9, 9.5, 7.5, -30, 'Y');
    bell.outline();
    rell(bell, 19.6, 8.6, 7.6, 5.6, -30, 'O');
    rell(bell, 19, 9.6, 4.4, 3, -30, 'N');
    rell(bell, 18.6, 10, 2, 1.2, -30, 'K');
    bell.px('W', [12, 8], [13, 7], [13, 6]);
    return s.draw(box).draw(crank).draw(disc).draw(neck).draw(bell);
  }],

  ['armchair', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(24, 29, 'N').ell(14.5, 27, 14, 2.4, 'R').rect(3, 27, 26, 27, 'O');
    const legs = part().rect(4, 25, 6, 27, 'N').rect(23, 25, 25, 27, 'N').outline();
    const back = part().rrect(8, 1, 21, 20, 4, 'G').outline();
    back.shade('G', 'D').rect(12, 3, 12, 16, 'D').rect(17, 3, 17, 16, 'D').px('Y', [10, 4], [14, 3], [19, 4]);
    const wings = part().rrect(3, 4, 8, 16, 2, 'G').mirror(14.5).outline();
    wings.shade('G', 'D').rect(7, 6, 8, 15, 'D').rect(21, 6, 21, 15, 'D').px('Y', [4, 6], [4, 7]);
    const seat = part().rect(8, 21, 21, 24, 'G').outline();
    seat.shade('G', 'D').px('Y', [9, 23], [11, 23], [13, 23], [15, 23], [17, 23], [19, 23]);
    const cush = part().rrect(8, 17, 21, 20, 1, 'G').outline();
    cush.shade('G', 'D');
    const arms = part().circ(5.5, 17.5, 3.2, 'G').rect(3, 18, 8, 24, 'G').mirror(14.5).outline();
    arms.shade('G', 'D').px('Y', [5, 17], [6, 17], [5, 18], [23, 17], [24, 17], [23, 18]).px('D', [6, 18], [24, 18]);
    const pillow = part().rrect(11, 11, 18, 17, 1, 'P').px('P', [10, 10], [19, 10], [10, 18], [19, 18]).outline();
    pillow.shade('P', 'V').px('M', [12, 12], [13, 12], [12, 13], [14, 14], [15, 14]).px('V', [14, 15], [15, 15]);
    return s.draw(legs).draw(back).draw(wings).draw(seat).draw(cush).draw(arms).draw(pillow);
  }],

  ['folded newspaper', () => {
    const s = scene(S, S, 'B');
    for (let i = 2; i < S; i += 6) s.rect(i, 0, i, 29, 'C').rect(0, i, 29, i, 'C');
    const under = part().rect(5, 6, 27, 27, 'S').outline();
    const p = part().rect(3, 3, 25, 25, 'W').outline();
    p.rect(3, 24, 25, 25, 'S').rect(5, 5, 23, 7, 'K').px('W', [8, 5], [8, 6], [8, 7], [13, 5], [13, 6], [13, 7], [14, 5], [14, 6], [14, 7], [19, 6], [19, 7], [11, 7], [17, 5]);
    p.rect(5, 9, 23, 9, 'S');
    p.rect(5, 11, 14, 19, 'K').rect(6, 12, 13, 18, 'Y').ell(9.5, 16, 3, 2.4, 'P').rect(7, 13, 8, 14, 'P').rect(11, 13, 12, 14, 'P').px('K', [7, 13], [12, 13], [9, 16], [10, 16]).rect(6, 18, 13, 18, 'P');
    for (let y = 11; y < 20; y += 2) p.rect(16, y, y === 15 ? 20 : 23, y, 'S');
    p.rect(16, 11, 23, 11, 'K');
    for (let y = 21; y < 24; y += 2) p.rect(5, y, 13, y, 'S');
    p.rect(16, 21, 23, 23, 'K').px('W', [17, 21], [19, 21], [21, 21], [16, 22], [18, 22], [20, 22], [22, 22], [17, 23], [19, 23], [21, 23], [23, 21], [23, 23]);
    return s.draw(under).draw(p);
  }],

  ['violin', () => {
    const s = scene(S, S, 'D').stripes('G', 10, 2, { lean: -1 });
    const P = (t, o) => [5 + 0.707 * t + 0.707 * o, 25 - 0.707 * t + 0.707 * o];
    const R = (t, o) => P(t, o).map(Math.round);
    s.rows(21, 20, ['..WW', '..W.', '..W.', 'WWW.', 'WWW.']).rows(25, 14, ['.W', '.W', 'WW', 'WW']);
    const bow = part().line(1, 16, 16, 1, 'A').line(2, 17, 17, 2, 'W').rect(1, 16, 3, 18, 'K').px('K', [17, 1], [16, 1]);
    const v = part().circ(...P(5.5, 0), 6.6, 'O').circ(...P(15.5, 0), 5.2, 'O');
    capsule(v, ...P(8, 0), ...P(14, 0), 3.3, 'O');
    v.circ(...P(10.8, 5.6), 2, '.').circ(...P(10.8, -5.6), 2, '.');
    capsule(v, ...P(26.5, 0), ...P(28.5, 0), 1.7, 'N');
    v.outline();
    v.edge('O', 'N', 'br', { against: 'K', depth: 1 }).edge('O', 'Y', 'tl', { against: 'K', depth: 1 });
    capsule(v, ...P(12.5, 0), ...P(26, 0), 1.1, 'K');
    capsule(v, ...P(1.2, 0), ...P(4.2, 0), 1.3, 'K');
    v.line(...P(4.5, 0), ...P(12.5, 0), 'W').line(...P(7.6, -2), ...P(7.6, 2), 'A');
    v.line(...P(6.5, 3.8), ...P(10, 3.4), 'K').line(...P(6.5, -3.8), ...P(10, -3.4), 'K');
    v.px('K', R(25.5, 2.6), R(25.5, -2.6), R(27.5, 2.8), R(27.5, -2.8));
    return s.draw(bow).draw(v);
  }],

  ['typewriter', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 1, y0: 1, y1: 24 });
    s.band(26, 29, 'N').band(26, 26, 'U');
    const paper = part().rect(9, 1, 20, 10, 'W').outline();
    for (let y = 3; y < 9; y += 2) paper.rect(11, y, y === 7 ? 15 : 18, y, 'S');
    const roll = part().rect(4, 9, 25, 11, 'K').rect(2, 8, 3, 12, 'S').rect(26, 8, 27, 12, 'S').outline();
    roll.rect(5, 9, 24, 9, 'V').px('W', [2, 8], [26, 8]);
    const lever = part().line(5, 8, 2, 3, 'S').outline();
    const body = part().poly([[5, 12], [24, 12], [27, 20], [27, 26], [2, 26], [2, 20]], 'R').outline();
    body.shade('R', 'U', { depth: 1 }).px('W', [6, 13], [7, 13], [5, 14]);
    body.ell(14.5, 14, 6, 2, 'K').px('S', [10, 14], [12, 13], [14, 13], [16, 13], [18, 14], [11, 15], [13, 15], [15, 15], [17, 15]);
    for (const [y, x0, n] of [[18, 5, 7], [21, 4, 8], [24, 5, 2]]) for (let i = 0; i < n; i++) {
      const x = y === 24 ? [4, 24][i] : x0 + i * 3;
      body.rect(x, y, x + 1, y + 1, 'W').px('S', [x + 1, y + 1]).px('K', [x, y + 2], [x + 1, y + 2]);
    }
    body.rect(8, 24, 21, 25, 'W').rect(8, 25, 21, 25, 'S');
    return s.draw(paper).draw(lever).draw(roll).draw(body);
  }],

  ['grandfather clock', () => {
    const s = scene(S, S, 'G');
    for (let x = 1; x < S; x += 4) s.rect(x, 0, x, 25, 'D');
    s.band(26, 29, 'A').band(26, 26, 'N');
    const c = part().rect(5, 4, 20, 13, 'N').ell(12.5, 4, 7.5, 2.6, 'N').rect(7, 14, 18, 23, 'N').rect(5, 24, 20, 27, 'N').rect(12, 0, 13, 1, 'Y').outline();
    c.shade('N', 'U').edge('N', 'A', 'l', { against: 'K' });
    c.rect(5, 13, 20, 13, 'U').rect(7, 23, 18, 23, 'U');
    c.circ(12.5, 8, 4.3, 'Y').circ(12.5, 8, 3.4, 'W').px('K', [12, 5], [13, 5], [12, 11], [13, 11], [9, 8], [16, 8]);
    c.line(12, 8, 10, 6, 'K').line(13, 8, 15, 6, 'K');
    c.rect(9, 15, 16, 22, 'K').line(12, 15, 14, 19, 'Y').circ(14.5, 20, 1.5, 'Y').px('W', [14, 19]);
    c.rect(8, 25, 17, 26, 'U').rect(8, 25, 16, 25, 'N');
    const mouse = part().ell(25, 25.5, 2.6, 1.8, 'S').circ(22.5, 25.5, 1.3, 'S').circ(23.5, 23.5, 1, 'S').outline();
    mouse.px('K', [22, 25]).px('M', [23, 23], [24, 23], [21, 26]).px('W', [24, 25], [25, 24]);
    const tail = part().px('M', [28, 26], [29, 25], [29, 24], [28, 23]);
    return s.draw(c).draw(mouse).draw(tail);
  }],

  ['steam train', () => {
    const s = scene(S, S, 'C');
    s.ell(6, 26, 12, 6, 'G').ell(25, 26, 10, 4, 'G').band(26, 29, 'A').rect(0, 26, 29, 26, 'K');
    for (let x = 1; x < S; x += 4) s.rect(x, 27, x + 1, 28, 'N');
    const smoke = part().circ(20.5, 2, 2, 'W').circ(15, 2.5, 2.8, 'W').circ(9, 2, 2.4, 'W').circ(4, 1.5, 1.6, 'W');
    smoke.px('S', [16, 4], [17, 4], [17, 3], [10, 4], [11, 3], [21, 3], [5, 2]);
    const eng = part().rect(2, 8, 8, 19, 'R').rrect(8, 11, 25, 18, 2, 'R').rect(1, 6, 9, 7, 'K').rect(20, 6, 23, 10, 'K').rect(19, 5, 24, 6, 'K').ell(13.5, 10.5, 2, 1.6, 'Y').rect(1, 19, 26, 20, 'K').poly([[26, 19], [29, 25], [24, 25], [24, 19]], 'S').outline();
    eng.shade('R', 'U').rect(22, 11, 25, 18, 'K').px('S', [22, 12], [22, 13]).rect(11, 11, 11, 18, 'Y').rect(17, 11, 17, 18, 'Y').px('W', [9, 12], [10, 12], [13, 12]);
    eng.rect(3, 10, 6, 13, 'C').px('W', [3, 10], [4, 10], [3, 11]).rect(3, 16, 7, 16, 'Y').px('S', [20, 7], [20, 8]).px('K', [26, 21], [27, 23], [25, 23], [26, 24]);
    const wheels = part().circ(8, 23, 3.2, 'S').circ(16, 23, 3.2, 'S').circ(23, 24.5, 1.7, 'S').outline();
    wheels.circ(8, 23, 1.2, 'K').circ(16, 23, 1.2, 'K').px('K', [23, 24], [5, 23], [11, 23], [8, 20], [8, 26], [13, 23], [19, 23], [16, 20], [16, 26]);
    wheels.rect(8, 24, 16, 24, 'Y').px('Y', [8, 23], [16, 23]);
    return s.draw(smoke).draw(eng).draw(wheels);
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

  ['penny-farthing', () => {
    const s = scene(S, S, 'A').band(25, 29, 'G').band(25, 25, 'D');
    s.cloud(24, 7, 9, 'W').circ(3, 3, 2.4, 'Y').px('D', [3, 27], [4, 26], [20, 28], [21, 27], [27, 27], [12, 28]);
    const big = part();
    for (let a = 0; a < 180; a += 30) {
      const dx = Math.cos((a * Math.PI) / 180) * 8, dy = Math.sin((a * Math.PI) / 180) * 8;
      big.line(11.5 - dx, 15 - dy, 11.5 + dx, 15 + dy, 'S');
    }
    ring(big, 11.5, 15, 9.6, 8.2, 'K');
    const small = part();
    ring(small, 24, 20.5, 4.2, 2.8, 'K');
    small.px('S', [22, 20], [26, 20], [24, 18], [24, 22], [23, 20], [25, 20], [24, 19], [24, 21]).px('K', [24, 20]);
    const frame = part().curve([12, 5], [21, 6], [24, 20], 'R').rect(12, 5, 12, 15, 'R').outline();
    const top = part().rect(7, 3, 16, 3, 'K').px('K', [7, 4], [16, 4], [12, 4]).rect(15, 5, 19, 5, 'N').outline().rect(7, 3, 16, 3, 'K').px('K', [7, 4], [16, 4]);
    top.px('N', [6, 4], [6, 5], [17, 4]);
    const hub = part().rect(11, 14, 13, 16, 'Y').outline();
    hub.px('K', [12, 15]).line(14, 17, 15, 20, 'K').rect(14, 20, 17, 20, 'K');
    return s.draw(big).draw(small).draw(frame).draw(top).draw(hub);
  }],

  ['hot-air balloon', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 27, 11, 'W').cloud(26, 24, 9, 'W').cloud(26, 6, 7, 'W').px('K', [1, 3], [2, 4], [3, 3], [1, 17], [2, 18], [3, 17]);
    const f = (y) => (y <= 12 ? 10.2 * Math.sqrt(Math.max(0, 1 - ((y - 11.5) / 10.6) ** 2)) : 2.6 + 7.5 * Math.cos(((y - 12) / 8.6) * Math.PI / 2));
    const b = part().where((x, y) => y >= 1 && y <= 20 && Math.abs(x - 14.5) <= f(y), 'R').rect(12, 21, 17, 21, 'N').outline();
    b.where((x, y) => b.get(x, y) === 'R' && Math.floor((Math.asin(Math.max(-1, Math.min(1, (x - 14.5) / (f(y) + 0.5)))) / Math.PI + 0.5) * 5.999) % 2 === 1, 'Y');
    b.swap('R', 'U', (x, y) => (x - 11.5) ** 2 + (y - 8) ** 2 > 10 ** 2).swap('Y', 'O', (x, y) => (x - 11.5) ** 2 + (y - 8) ** 2 > 10 ** 2);
    b.px('W', [8, 5], [7, 6], [7, 7]);
    const ropes = part().rect(11, 22, 11, 25, 'K').rect(18, 22, 18, 25, 'K');
    const frog = part().rows(12, 21, ['.P..P.', 'PPPPPP', 'PPPPPP', 'PPPPPP']).outline();
    frog.px('K', [13, 22], [16, 22]).px('K', [14, 24], [15, 24]);
    const basket = part().rect(10, 25, 19, 28, 'N').outline();
    basket.rect(10, 25, 19, 25, 'A').px('K', [12, 27], [14, 27], [16, 27], [18, 27], [11, 26], [13, 26], [15, 26], [17, 26], [19, 26]).px('K', [11, 28], [13, 28], [15, 28], [17, 28]);
    return s.draw(b).draw(ropes).draw(frog).draw(basket);
  }],

  ['ship in a bottle', () => {
    const s = scene(S, S, 'U').dots('R', 6, 6, { x0: 2, y0: 2, y1: 23 });
    s.band(26, 29, 'N').band(26, 26, 'A');
    const stand = part().rect(4, 24, 20, 25, 'N').rect(6, 22, 8, 23, 'N').rect(16, 22, 18, 23, 'N').outline();
    stand.rect(4, 24, 20, 24, 'A');
    const cork = part().rect(25, 12, 28, 17, 'A').outline();
    cork.rect(28, 12, 28, 17, 'N').px('N', [26, 14], [27, 16]);
    const b = part().rrect(1, 6, 21, 22, 6, 'C').rect(21, 11, 25, 18, 'C').outline();
    b.where((x, y) => b.get(x, y) === 'C' && y >= 19, 'B').px('W', [3, 19], [4, 19], [16, 19], [17, 19], [20, 20], [21, 20], [7, 21], [8, 21]);
    b.px('W', [4, 9], [5, 8], [6, 8], [7, 7], [8, 7], [9, 7], [3, 11], [3, 12]).px('W', [23, 12], [24, 12]);
    const ship = part().rect(11, 7, 11, 16, 'K').rect(8, 9, 14, 11, 'W').rect(7, 13, 15, 15, 'W').poly([[17, 16], [17, 11], [20, 16]], 'W').rows(5, 17, ['NNNNNNNNNNNNNNN', '.NRRRRRRRRRRRN.', '..NNNNNNNNNNN..']).outline();
    ship.px('R', [12, 6], [13, 6], [12, 7]).rect(8, 11, 14, 11, 'S').rect(7, 15, 15, 15, 'S').px('S', [14, 9], [14, 10], [15, 13], [15, 14]).px('K', [11, 12], [16, 16]);
    return s.draw(stand).draw(b).draw(ship).draw(cork);
  }],

  ['vintage car', () => {
    const s = scene(S, S, 'C').band(16, 24, 'G').band(25, 29, 'S');
    s.circ(25.5, 3.5, 2.6, 'Y').cloud(23, 11, 8, 'W').rect(1, 27, 5, 27, 'W').rect(12, 27, 17, 27, 'W').rect(24, 27, 28, 27, 'W');
    s.ell(3, 16, 6, 2, 'G').ell(24, 16, 8, 2.2, 'G');
    const frog = part().rows(8, 5, ['PP..PP', 'PPPPPP', 'PPPPPP', 'PPPPPP', '.PPPP.']).outline();
    frog.px('K', [8, 6], [13, 6], [10, 8], [11, 8]);
    const car = part().rect(4, 11, 16, 18, 'R').rect(16, 13, 24, 18, 'R').rect(25, 12, 26, 18, 'Y').outline();
    car.shade('R', 'U').rect(10, 12, 10, 17, 'U').px('Y', [11, 14], [12, 14]).rect(18, 14, 22, 14, 'U').rect(18, 16, 22, 16, 'U').px('W', [5, 12], [6, 12], [17, 14]);
    car.px('S', [25, 13], [25, 15], [25, 17], [26, 14], [26, 16]);
    const roof = part().rect(2, 2, 18, 3, 'K').rect(3, 4, 3, 10, 'K').rect(17, 4, 17, 12, 'K').rect(16, 5, 16, 10, 'W').px('K', [14, 9], [15, 10], [15, 11], [14, 8]);
    roof.px('S', [4, 2], [5, 2], [6, 2], [7, 2]);
    const lamp = part().circ(27.5, 10.5, 1.5, 'Y').outline();
    lamp.px('W', [27, 10]);
    const fend = part().arc(7.5, 20.5, 6, 5.6, 195, 345, 'K').arc(22.5, 20.5, 6, 5.6, 195, 345, 'K').rect(13, 20, 17, 20, 'K').rect(13, 19, 17, 19, 'K');
    const wh = part();
    for (const cx of [7.5, 22.5]) {
      ring(wh, cx, 20.5, 4.5, 3.2, 'K');
      wh.circ(cx, 20.5, 3.2, 'W');
      for (const [dx, dy] of [[-2.5, 0.5], [2.5, 0.5], [-2.5, -0.5], [2.5, -0.5], [0.5, -2.5], [-0.5, -2.5], [0.5, 2.5], [-0.5, 2.5], [-1.5, -1.5], [1.5, 1.5], [1.5, -1.5], [-1.5, 1.5]]) wh.px('S', [cx + dx, 20.5 + dy]);
      wh.rect(cx - 0.5, 20, cx + 0.5, 21, 'Y');
    }
    return s.draw(frog).draw(car).draw(roof).draw(lamp).draw(fend).draw(wh);
  }],
];
