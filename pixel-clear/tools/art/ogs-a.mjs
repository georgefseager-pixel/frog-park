// The OGs, first half: perfect pairs. 32 x 32.
// Warm and nostalgic, like a favourite old picture book: two of everything.
import { scene, layer } from './draw.mjs';

const S = 32;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// ----- little helpers shared by the pictures -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy;
    return ((dx * co + dy * si) / rx) ** 2 + ((dy * co - dx * si) / ry) ** 2 <= 1;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Rubs out the cells of a layer where the test passes.
const cut = (l, test) => l.where((x, y) => l.get(x, y) !== null && test(x, y), '.');

export const pictures = [
  ['knife and fork', () => {
    const s = scene(S, S, 'W');
    const on = (v) => (v + 2) % 8 < 4;
    s.where((x, y) => on(x) || on(y), 'M').where((x, y) => on(x) && on(y), 'R');
    const plate = part().circ(15.5, 15.5, 8.5, 'W').outline();
    crescent(plate, 'W', 'S', 15.5, 15.5, 8.2, 8.2, 1.2);
    for (let a = 15; a < 360; a += 30) plate.px('B', [Math.round(15.5 + 6.3 * Math.cos(rad(a))), Math.round(15.5 + 6.3 * Math.sin(rad(a)))]);
    plate.px('B', [15, 13], [16, 13], [13, 15], [13, 16], [18, 15], [18, 16], [15, 18], [16, 18]).rect(15, 15, 16, 16, 'B');
    const fork = part();
    for (const x of [2, 4, 6]) fork.rect(x, 4, x, 11, 'S');
    fork.rect(2, 11, 6, 14, 'S').rect(3, 15, 5, 16, 'S').px('S', [4, 17]).rrect(3, 18, 5, 28, 1, 'B').outline();
    fork.px('W', [2, 4], [2, 5], [2, 12], [3, 12]).edge('B', 'V', 'r', { against: 'K' }).px('W', [4, 20], [4, 26]);
    const knife = part().rect(25, 6, 28, 16, 'S').rect(26, 5, 28, 5, 'S').rect(27, 4, 28, 4, 'S').px('S', [28, 3]);
    knife.rect(26, 17, 28, 17, 'S').rrect(25, 18, 28, 28, 1, 'B').outline();
    knife.rect(25, 7, 25, 16, 'W').px('W', [26, 5], [26, 6]).edge('B', 'V', 'r', { against: 'K' }).px('W', [26, 20], [26, 26]);
    return s.draw(plate).draw(fork).draw(knife);
  }],

  ['milkshake for two', () => {
    const s = scene(S, S, 'C');
    s.where((x) => (x + 2) % 8 < 4, 'W');
    s.band(27, 31, 'R').band(27, 27, 'M').band(31, 31, 'U');
    const straw = (x0, y0, x1, y1, c, sign) => {
      const l = part();
      capsule(l, x0, y0, x1, y1, 1.5, 'W');
      return l.swap('W', c, (x, y) => (((x + sign * y) % 4) + 4) % 4 < 2).outline();
    };
    const glass = part().poly([[9, 13], [22, 13], [19, 25], [12, 25]], 'M').rect(14, 26, 17, 26, 'S').rrect(11, 27, 20, 28, 1, 'S').outline();
    glass.edge('M', 'R', 'r', { depth: 2, against: 'K' }).line(11, 15, 13, 23, 'W').px('W', [12, 27], [13, 27], [14, 26]);
    const cream = part().circ(11.5, 11.5, 2.6, 'W').circ(19.5, 11.5, 2.6, 'W').circ(15.5, 9.5, 3.6, 'W').rect(10, 12, 21, 13, 'W').outline();
    cream.shade('W', 'S').px('R', [13, 10], [19, 10]).px('B', [17, 12], [11, 12]).px('M', [15, 12], [18, 8]);
    const cherry = part().circ(15.5, 5.5, 2.3, 'R').outline();
    cherry.px('W', [14, 5]).px('U', [17, 6], [16, 7], [17, 7]).px('K', [16, 2], [17, 1]);
    return s.draw(straw(11, 13, 3, 2, 'R', 1)).draw(straw(20, 13, 28, 2, 'B', -1)).draw(glass).draw(cream).draw(cherry);
  }],

  ['jigsaw pieces', () => {
    const s = scene(S, S, 'O');
    s.dots('Y', 8, 8, { x0: 4, y0: 4 });
    // a knob: a round head on a short neck, pointing the way (dx, dy) says
    const knob = (cx, cy, dx, dy, c) => {
      const k = part().circ(cx, cy, 2.9, c);
      return dx ? k.rect(cx - 3.5 * dx, cy - 0.5, cx - 3.5 * dx, cy + 0.5, c) : k.rect(cx - 0.5, cy - 3.5 * dy, cx + 0.5, cy - 3.5 * dy, c);
    };
    const pz = part().rect(16, 9, 29, 22, 'B').draw(knob(22.5, 26.5, 0, 1, 'B'));
    pz.rect(2, 9, 15, 22, 'G').draw(knob(8.5, 4.5, 0, -1, 'G')).draw(knob(19.5, 15.5, 1, 0, 'G'));
    const hole = knob(8.5, 18.5, 0, -1, 'G').outline('G');
    cut(pz, (x, y) => hole.get(x, y) !== null).outline();
    pz.where((x, y) => pz.get(x, y) === 'B' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => pz.get(x + a, y + b) === 'G'), 'K');
    pz.shade('G', 'D').shade('B', 'V').light('G', 'Y', { against: 'K' }).light('B', 'C', { against: 'K' });
    return s.draw(pz).twinkle(24, 4, 'W').px('W', [28, 2], [20, 2]);
  }],

  ['salt and pepper', () => {
    const s = scene(S, S, 'G');
    s.dots('D', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(24, 31, 'A').band(24, 24, 'N');
    s.ell(10, 27.6, 7, 1.2, 'N').ell(25, 27.6, 7, 1.2, 'N');
    // one shaker, drawn for the salt; the pepper is the same pot moved across
    const pot = (body) => {
      const l = part().rrect(3, 12, 13, 22, 4, body).rrect(3, 17, 13, 26, 2, body);
      return l.rect(5, 9, 11, 11, 'S').rect(6, 8, 10, 8, 'S').rect(7, 7, 9, 7, 'S').outline();
    };
    const cap = (l, dx) => l.rect(5 + dx, 11, 11 + dx, 11, 'V').rect(11 + dx, 9, 11 + dx, 10, 'V').px('K', [6 + dx, 9], [8 + dx, 9], [10 + dx, 9]).px('W', [6 + dx, 8], [7 + dx, 7]);
    const salt = cap(pot('W'), 0);
    salt.edge('W', 'S', 'r', { depth: 2, against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    salt.rect(6, 16, 6, 17, 'K').rect(10, 16, 10, 17, 'K').px('K', [7, 19], [8, 20], [9, 19]).px('M', [4, 19], [5, 19], [11, 19], [12, 19]);
    const pepper = cap(pot('K').shift(15, 0), 15);
    pepper.rect(19, 15, 19, 23, 'V').px('V', [20, 14], [20, 24]).px('S', [21, 13], [22, 13]);
    pepper.rect(21, 16, 21, 17, 'W').rect(25, 16, 25, 17, 'W').px('W', [22, 19], [23, 20], [24, 19]).px('M', [19, 19], [20, 19], [26, 19], [27, 19]);
    return s.draw(salt).draw(pepper);
  }],

  ['chess king and queen', () => {
    const s = scene(S, S, 'P');
    s.dots('V', 8, 8, { x0: 3, y0: 2, y1: 21 }).twinkle(16, 5, 'W').px('W', [1, 14], [30, 9]);
    s.checker(24, 31, 4, 'A', 'N');
    const king = part().rrect(3, 26, 13, 28, 1, 'W').rect(4, 24, 12, 25, 'W').poly([[5, 23], [11, 23], [9.5, 13], [6.5, 13]], 'W');
    king.rect(5, 11, 11, 12, 'Y').poly([[6, 10], [10, 10], [11, 6], [5, 6]], 'W').rect(6, 5, 10, 5, 'W').rect(8, 1, 8, 4, 'Y').rect(7, 2, 9, 2, 'Y').outline();
    const queen = part().rrect(18, 26, 28, 28, 1, 'W').rect(19, 24, 27, 25, 'W').poly([[20, 23], [26, 23], [24.5, 14], [21.5, 14]], 'W');
    queen.rect(20, 12, 26, 13, 'Y').poly([[21, 11], [25, 11], [27, 7], [19, 7]], 'W').px('Y', [19, 6], [21, 6], [23, 6], [25, 6], [27, 6], [23, 3], [22, 4], [23, 4], [24, 4], [23, 5]).outline();
    for (const p of [king, queen]) p.edge('W', 'S', 'r', { depth: 2, against: 'K' }).edge('W', 'S', 'b', { against: 'K' }).edge('Y', 'O', 'r', { against: 'K' });
    return s.draw(king).draw(queen);
  }],

  ['striped socks', () => {
    const s = scene(S, S, 'C');
    s.circ(31, 0, 6, 'Y').cloud(6, 3, 9, 'W');
    s.band(27, 31, 'G').px('G', [2, 26], [7, 26], [15, 26], [16, 26], [24, 26], [29, 26]);
    s.px('D', [9, 28], [10, 29], [12, 30], [13, 29], [19, 28], [20, 29], [16, 30], [29, 29], [1, 30], [22, 28]);
    s.twinkle(4, 29, 'W').twinkle(26, 29, 'W').px('Y', [4, 29], [26, 29]);
    s.curve([-1, 3], [15.5, 8], [32, 3], 'K');
    const sock = part().rect(7, 9, 12, 21, 'W').rrect(2, 20, 12, 25, 3, 'W').px('W', [6, 19], [5, 19], [6, 18]).rect(6, 8, 13, 10, 'R');
    sock.swap('W', 'R', (x, y) => y === 12 || y === 13 || y === 16 || y === 17);
    sock.swap('W', 'R', (x, y) => y >= 20 && (x <= 3 || x === 6 || x === 7));
    sock.swap('W', 'R', (x, y) => (x - 11.5) ** 2 + (y - 23.5) ** 2 <= 6);
    sock.mirror(15.5).outline();
    sock.edge('W', 'S', 'b', { against: 'K' }).edge('R', 'U', 'b', { against: 'K' });
    const pegs = part().rect(9, 4, 10, 8, 'Y').mirror(15.5).outline();
    return s.draw(sock).draw(pegs);
  }],

  ['pestle and mortar', () => {
    const s = scene(S, S, 'M');
    for (const x of [3, 11, 19, 27]) s.rect(x, 0, x, 23, 'W');
    for (const y of [1, 9, 17]) s.band(y, y, 'W');
    s.band(24, 31, 'N').band(24, 24, 'A');
    const cx = 14.5, inMouth = (x, y) => ((x - cx) / 9.5) ** 2 + ((y - 13) / 2.3) ** 2 <= 1;
    const bowl = part().where((x, y) => y >= 13 && ((x - cx) / 10.5) ** 2 + ((y - 13) / 11) ** 2 <= 1, 'S');
    bowl.rrect(9, 23, 20, 26, 1, 'S').ell(cx, 13, 11.5, 3.5, 'S').outline();
    bowl.swap('S', 'V', (x, y) => y > 16 && ((x - cx + 1.6) / 10) ** 2 + ((y - 11.6) / 11) ** 2 > 1).rect(10, 26, 20, 26, 'V').rect(19, 23, 20, 25, 'V');
    bowl.where(inMouth, 'G').where((x, y) => inMouth(x, y) && !inMouth(x, y - 1), 'K');
    bowl.px('D', [9, 14], [12, 15], [18, 14], [20, 13], [15, 15]).arc(cx, 13, 10.5, 2.9, 100, 200, 'W').px('W', [7, 18], [7, 19], [8, 21]);
    const pestle = part();
    capsule(pestle, 14, 13, 24, 5, 1.8, 'A');
    pestle.circ(24.5, 4.5, 2.7, 'A').outline();
    pestle.edge('A', 'N', 'br', { against: 'K' });
    cut(pestle, (x, y) => y > 13 && !inMouth(x, y));
    const garlic = part().circ(26.5, 23, 3, 'W').rect(26, 18, 27, 20, 'W').outline();
    garlic.shade('W', 'S').px('S', [25, 22], [25, 23], [25, 24], [28, 22], [28, 23]);
    const herb = part(), sprig = part();
    rell(herb, 4, 27.5, 3.8, 2.1, 25, 'G');
    herb.outline().line(1, 26, 7, 29, 'D');
    rell(sprig, 8, 30.5, 2.6, 1.4, -15, 'G');
    sprig.outline().px('D', [7, 31], [8, 30], [9, 30]);
    return s.draw(bowl).draw(pestle).draw(garlic).draw(sprig).draw(herb);
  }],

  ['friendship bracelets', () => {
    const s = scene(S, S, 'B');
    for (let x = 1; x < S; x += 4) s.rect(x, 30, x + 1, 30, 'O');
    // a woven band: little blocks of colour all the way round
    const ring = (cx, cy, cols) => {
      const l = part();
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 8.6 && d >= 5.4) l.set(x, y, cols[Math.floor(((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 370) / 20) % cols.length]);
      }
      return l.outline();
    };
    const a = ring(12, 12.5, ['R', 'Y', 'W']), b = ring(19.5, 18.5, ['G', 'W', 'C']);
    const shadow = (l) => { const c = l.clone(); return c.where((x, y) => c.get(x, y) !== null, 'V').shift(1, 1); };
    s.draw(shadow(a)).draw(shadow(b));
    // each is tied off with a knot and three loose threads
    a.draw(part().rect(6, 6, 8, 8, 'R').outline());
    b.draw(part().rect(23, 22, 25, 24, 'G').outline());
    s.line(4, 5, 0, 3, 'Y').line(5, 4, 1, 0, 'W').line(6, 4, 4, 0, 'R').line(27, 25, 31, 27, 'C').line(26, 26, 30, 29, 'W').line(25, 27, 27, 29, 'G');
    s.draw(a).draw(b);
    return s.draw(cut(a.clone(), (x, y) => x - y >= 0));
  }],

  ['twin cherries', () => {
    const s = scene(S, S, 'Y');
    s.dots('W', 8, 8, { x0: 2, y0: 2 });
    s.ell(16, 30, 12, 1.5, 'O');
    const stem = part().curve([10, 15], [10, 6], [18, 3], 'K').curve([24, 15], [23, 8], [18, 4], 'K');
    stem.curve([9, 15], [9, 6], [17, 3], 'G').curve([23, 15], [22, 8], [17, 3], 'G');
    const nub = part().rect(16, 2, 18, 3, 'N').outline();
    const leaf = part();
    rell(leaf, 23.5, 5, 5, 2.6, -20, 'G');
    rell(leaf, 10.5, 4, 3.6, 1.9, 15, 'G');
    leaf.outline().line(19, 6, 27, 4, 'D').line(8, 3, 13, 5, 'D');
    const cherry = (cx, cy) => {
      const c = part().circ(cx, cy, 6.5, 'R').outline();
      crescent(c, 'R', 'U', cx, cy, 6.3, 6.3, 1.6);
      c.arc(cx, cy, 4.6, 4.6, 195, 250, 'M').glint(cx - 3, cy - 4);
      c.rect(cx - 2, cy - 1, cx - 2, cy, 'K').rect(cx + 2, cy - 1, cx + 2, cy, 'K').px('K', [cx - 1, cy + 2], [cx, cy + 3], [cx + 1, cy + 2]);
      return c.px('M', [cx - 4, cy + 2], [cx + 4, cy + 2]);
    };
    return s.draw(stem).draw(leaf).draw(nub).draw(cherry(9, 22)).draw(cherry(23, 22));
  }],

  ['pencil and eraser', () => {
    const s = scene(S, S, 'B');
    const page = part().rect(3, 2, 33, 33, 'W').outline();
    for (let y = 3; y < S; y += 6) page.rect(3, y, 31, y, 'C');
    page.rect(6, 2, 6, 31, 'R');
    page.rows(10, 10, ['.SS.SS.', 'S..S..S', '.S...S.', '..S.S..', '...S...']).px('M', [18, 7], [19, 10], [16, 13]);
    // the pencil lies along a diagonal: t runs along it, p across it
    const pen = part();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = x + y - 32, t = x - y, wide = t < -12 ? (t + 21) / 3 : t > 19 ? 2 : 3;
      if (t < -21 || t > 20 || Math.abs(p) > wide) continue;
      pen.set(x, y, t <= -18 ? 'K' : t <= -12 ? 'A' : t <= 11 ? (p >= 2 ? 'O' : p === -2 && t > -9 && t < 8 ? 'W' : 'Y') : t <= 15 ? (p <= -2 ? 'W' : 'S') : p >= 2 ? 'R' : 'M');
    }
    pen.outline();
    const rub = part().rrect(16, 22, 23, 27, 2, 'M').rect(21, 21, 29, 28, 'W').rect(21, 23, 29, 25, 'B').outline();
    rub.edge('M', 'R', 'b', { against: 'K' }).rect(21, 28, 29, 28, 'S').px('W', [17, 23]);
    return s.draw(page).draw(pen).draw(rub);
  }],

  ['bookends', () => {
    const s = scene(S, S, 'A');
    s.where((x) => x % 8 < 2, 'W');
    const shelf = part().rect(-1, 27, 32, 33, 'N').outline();
    shelf.band(31, 31, 'K');
    const books = part().rect(9, 9, 11, 25, 'G').rect(13, 6, 16, 25, 'Y').rect(18, 10, 19, 25, 'U').rect(21, 8, 22, 25, 'D').outline();
    books.rect(11, 9, 11, 25, 'D').rect(16, 6, 16, 25, 'O');
    books.rect(9, 11, 10, 11, 'Y').rect(9, 13, 10, 13, 'Y').rect(9, 22, 10, 22, 'Y').rect(14, 9, 15, 12, 'W').rect(13, 21, 15, 21, 'O').rect(13, 23, 15, 23, 'O');
    books.rect(18, 12, 19, 13, 'Y').rect(18, 22, 19, 22, 'Y').rect(21, 10, 22, 10, 'Y').rect(21, 21, 22, 22, 'Y');
    // the bookends are the two halves of one heart
    const ends = cut(part().heart(7.5, 14, 12, 'R'), (x) => x > 7).mirror(15.5).outline();
    ends.shade('R', 'U').px('W', [3, 16], [4, 16], [3, 17], [25, 16], [26, 16], [25, 17]);
    return s.draw(shelf).draw(books).draw(ends);
  }],

  ['dustpan and brush', () => {
    const s = scene(S, S, 'A');
    for (const y of [4, 12, 20, 28]) s.band(y, y, 'N');
    s.rect(26, 0, 26, 3, 'N').rect(4, 5, 4, 11, 'N').rect(28, 13, 28, 19, 'N').rect(3, 13, 3, 19, 'N').rect(12, 29, 12, 31, 'N');
    const pan = part().rrect(14, 1, 17, 7, 1, 'R').poly([[9, 6], [22, 6], [25, 17], [6, 17]], 'R').outline();
    pan.edge('R', 'U', 'r', { against: 'K' }).poly([[11, 8], [20, 8], [22, 15], [9, 15]], 'U');
    pan.rect(15, 3, 16, 4, 'K').px('W', [8, 16], [9, 16], [10, 16], [11, 16]);
    pan.px('A', [12, 13], [15, 12], [18, 14], [14, 14], [19, 12]).px('N', [13, 14], [16, 13], [17, 14], [11, 14], [20, 14]);
    const brush = part().rrect(3, 21, 19, 23, 1, 'B').rrect(19, 21, 29, 22, 1, 'B').poly([[4, 24], [18, 24], [19, 29], [3, 29]], 'Y');
    cut(brush, (x, y) => y === 29 && x % 4 === 1).outline();
    brush.rect(4, 23, 18, 23, 'V').edge('B', 'V', 'b', { against: 'K' }).px('W', [5, 21], [6, 21], [21, 21], [22, 21]).px('K', [27, 21]);
    for (const x of [6, 9, 12, 15]) brush.rect(x, 25, x, 28, 'O');
    brush.edge('Y', 'O', 'r', { against: 'K' });
    return s.draw(pan).draw(brush).px('N', [27, 9], [29, 16], [2, 9]).px('W', [28, 10], [3, 16], [24, 27], [26, 26]);
  }],

  ['lovebirds', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 9, 9, 'W').cloud(28, 7, 8, 'W');
    const tails = part().rect(8, 28, 11, 30, 'D').rect(20, 28, 23, 30, 'D').outline();
    const branch = part();
    capsule(branch, -3, 26.5, 34, 26.5, 1, 'N');
    branch.outline().px('K', [5, 26], [18, 27], [27, 26]);
    const bird = part().ell(9.5, 18.5, 5.5, 6.5, 'G').circ(10.5, 10.5, 5, 'G').outline();
    bird.swap('G', 'D', (x, y) => y >= 15 && Math.abs(x - 9.5) >= 4).ell(9.5, 21, 2.6, 3.2, 'Y');
    bird.arc(10.5, 10.5, 5, 5, 35, 145, 'D').ell(10.5, 12, 3.6, 3.6, 'O');
    bird.rect(8, 10, 8, 11, 'K').rect(13, 10, 13, 11, 'K').rect(10, 11, 11, 12, 'R').px('R', [11, 13]).px('O', [7, 25], [8, 25], [11, 25], [12, 25]);
    const other = bird.clone().flipX();
    const heart = part().heart(15.5, 1, 5, 'R').outline().px('W', [14, 2]);
    s.draw(tails).draw(branch).draw(bird).draw(other).draw(heart);
    return s.twinkle(3, 29, 'M').twinkle(28, 29, 'M').px('Y', [3, 29], [28, 29]);
  }],

  ['dumpling steamer', () => {
    const s = scene(S, S, 'R');
    s.band(19, 31, 'U');
    s.px('W', [3, 5], [4, 4], [3, 3], [2, 2], [3, 1], [28, 5], [27, 4], [28, 3], [29, 2], [28, 1]);
    const cx = 15.5, inner = (x, y, k = 0) => ((x - cx) / (11.2 - k)) ** 2 + ((y - 11) / (2.9 - k)) ** 2 <= 1;
    const basket = part().rect(3, 11, 28, 18, 'A').ell(cx, 18, 13, 3.5, 'A').ell(cx, 11, 13, 4, 'A').outline();
    basket.edge('A', 'N', 'b', { against: 'K' }).arc(cx, 13.5, 13, 3.7, 0, 180, 'N').arc(cx, 16.3, 13, 3.6, 0, 180, 'N');
    basket.rect(8, 17, 8, 19, 'N').rect(23, 17, 23, 19, 'N');
    basket.where((x, y) => inner(x, y), 'N').where((x, y) => inner(x, y) && y >= 12, 'G').arc(cx, 11, 11.2, 2.9, 0, 180, 'K');
    const bun = (bx, by, r) => {
      const b = part().circ(bx, by, r, 'W').outline();
      return crescent(b, 'W', 'S', bx, by, r, r, 0.9);
    };
    const left = bun(8, 9.5, 3.8).px('S', [7, 8], [8, 7], [9, 8]);
    const right = bun(23, 9.5, 3.8).px('S', [22, 8], [23, 7], [24, 8]);
    const mid = bun(15.5, 7.5, 4.8).px('S', [13, 5], [14, 4], [15, 5], [16, 5], [17, 4], [18, 5]);
    mid.rect(13, 7, 13, 8, 'K').rect(18, 7, 18, 8, 'K').px('K', [14, 10], [15, 11], [16, 11], [17, 10]).px('M', [11, 10], [12, 10], [12, 11], [19, 10], [20, 10], [19, 11]);
    const front = cut(basket.clone(), (x, y) => y <= 11 || inner(x, y, 0.6));
    const sticks = part().rect(2, 25, 29, 26, 'A').rect(2, 28, 29, 29, 'A');
    cut(sticks, (x, y) => x > 20 && (y === 25 || y === 29)).outline();
    sticks.rect(2, 25, 5, 29, 'R').rect(6, 25, 7, 29, 'Y').rect(2, 27, 7, 27, 'K').edge('A', 'N', 'b', { against: 'K' });
    return s.draw(basket).draw(left).draw(right).draw(mid).draw(front).draw(sticks);
  }],

  ['frog handshake', () => {
    const s = scene(S, S, 'Y');
    for (const [x0, y0, x1, y1] of [[6, 4, 7, 6], [3, 9, 5, 10], [27, 3, 26, 5], [29, 8, 28, 9], [17, 1, 17, 2]]) s.line(x0, y0, x1, y1, 'O');
    // the fluffy darker green arm comes up from the right
    const far = part();
    capsule(far, 35, 25.7, 19, 14.5, 4.3, 'D');
    far.circ(20.5, 13, 6.4, 'D').circ(28, 15, 1.3, 'D').circ(31, 17.5, 1.3, 'D').circ(23.5, 22.5, 1.3, 'D').circ(27.5, 25.5, 1.3, 'D').outline();
    far.edge('D', 'V', 'b', { against: 'K' }).px('G', [26, 18], [27, 17], [28, 18], [29, 21], [30, 20], [31, 21], [25, 10], [26, 11], [30, 17]);
    // the spring green arm, in a navy sleeve and white cuff, comes up from the left
    const near = part(), ax = -3, ay = 25, bx = 12, by = 14.5, len = (bx - ax) ** 2 + (by - ay) ** 2;
    const along = (x, y) => ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len;
    capsule(near, ax, ay, bx, by, 4.3, 'G');
    near.where((x, y) => near.get(x, y) === 'G' && along(x, y) < 0.68, 'W').where((x, y) => near.get(x, y) === 'W' && along(x, y) < 0.48, 'V');
    near.circ(13, 13, 5.2, 'G');
    // three fingers with round pads reach over the other hand
    for (const [x0, y0, x1, y1] of [[14, 10.5, 19, 9], [15, 13, 21.5, 13], [14, 16, 19, 17]]) capsule(near, x0, y0, x1, y1, 1.2, 'G').circ(x1, y1, 2.2, 'G');
    near.outline();
    near.edge('G', 'D', 'b', { against: 'K' }).swap('V', 'B', (x, y) => (x - ax) * 10.5 + (y - ay) * 15 < -30).px('K', [3, 23], [1, 26]).px('Y', [18, 8], [20, 12], [18, 16], [9, 11], [10, 10]);
    near.swap('W', 'S', (x, y) => (x - ax) * 10.5 + (y - ay) * 15 > 33);
    // and the other hand's thumb folds over the top
    const thumb = part();
    capsule(thumb, 17, 6.5, 12, 6.5, 1.3, 'D');
    thumb.circ(11, 6.5, 2.2, 'D').outline().px('G', [10, 5], [11, 5]);
    const heart = part().heart(15.5, 23, 7, 'R').outline().px('W', [13, 24], [14, 24], [13, 25]);
    return s.draw(far).draw(near).draw(thumb).draw(heart);
  }],
];
