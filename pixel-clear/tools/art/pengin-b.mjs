// Pengin: Quiet hobbies, second half. 32 x 32.
// Desk-top hobbies, small plans and rest. Joined to pengin-a.mjs by pengin.mjs; ends on the drawing going up on the wall.
import { scene, layer } from './draw.mjs';
import { mid, stand } from './corner-kit.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Wooden boards between two rows, with staggered joints.
const boards = (s, y0, y1, c, line, gap = 6) => {
  s.band(y0, y1, c);
  for (let y = y0 + gap - 1, n = 0; y <= y1; y += gap, n++) s.band(y, y, line);
  return s;
};

// A long thing lying at 45 degrees with its point at (x0, y0), going up and to the right:
// paint(u, v) is given the distance along it and across it, and returns a colour or null.
const slant = (l, x0, y0, paint) => {
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
    const c = paint((x - x0 - (y - y0)) / Math.SQRT2, (x - x0 + (y - y0)) / Math.SQRT2);
    if (c) l.set(x, y, c);
  }
  return l;
};

export const pictures = [
  ['fountain pen', () => {
    const s = scene(S, S, 'N');
    boards(s, 0, 31, 'O', 'N', 8);
    s.rect(6, 0, 6, 6, 'N').rect(28, 8, 28, 14, 'N');
    const page = part().rect(2, 5, 24, 31, 'W').outline();
    s.draw(page);
    // the curly line, which ends where the nib is
    s.rows(3, 25, ['..BBB...BBB...BBB', '.B...B.B...B.B...', 'B....B.B...B.B...', 'B...B...B.B...B.B', '.BBB.BBBBB.BBBBB.']).px('B', [4, 24], [5, 23], [5, 22]);
    const pen = slant(part(), 6, 21, (u, v) => {
      const a = Math.abs(v);
      if (u < 0) return null;
      if (u < 8) return a <= 0.5 + u * 0.36 ? 'Y' : null;
      if (u < 12) return a <= 3 ? 'V' : null;
      if (u < 14) return a <= 3.9 ? 'Y' : null;
      if (u < 28) return a <= 4.3 ? 'R' : null;
      return Math.hypot(u - 28, v) <= 4.3 && u < 30 ? 'R' : null;
    }).outline();
    slant(pen, 6, 21, (u, v) => (u > 14.4 && u < 29.6 && v > 1.8 && v < 4.1 ? 'U' : u > 12 && u < 14 && v > 1.4 && v < 3.9 ? 'O' : u > 16 && u < 24 && v < -1.6 && v > -2.8 ? 'M' : null));
    slant(pen, 6, 21, (u, v) => (u > 2 && u < 6.4 && Math.abs(v) < 0.4 ? 'K' : null));
    s.draw(pen);
    const ink = part().rrect(20, 22, 30, 30, 2, 'B').rect(23, 19, 27, 21, 'B').rect(22, 17, 28, 18, 'Y').outline();
    ink.rect(22, 19, 22, 19, '.').rect(21, 25, 29, 28, 'W').rect(30, 25, 30, 28, 'W').rect(20, 25, 20, 28, 'W').shade('B', 'V').rect(28, 17, 28, 18, 'O');
    ink.rows(24, 25, ['.B.', 'BBB', 'BBB', '.B.']);
    return s.draw(ink);
  }],

  ['cactus with one flower', () => {
    const s = scene(S, S, 'Y');
    s.stripes('W', 8, 2, { lean: 0 }).band(26, 26, 'K').band(27, 31, 'N');
    const pot = part().poly([[7, 23], [24, 23], [22, 30], [9, 30]], 'W').rect(6, 20, 25, 22, 'R').outline();
    pot.swap('W', 'R', (x, y) => y === 25 || y === 26 || y === 29 || y === 30).edge('R', 'U', 'r');
    pot.rect(6, 22, 25, 22, 'U').rect(7, 20, 11, 20, 'M');
    const cac = part().ell(15.5, 14, 9.3, 8.4, 'G').outline();
    crescent(cac, 'G', 'D', 15.5, 14, 9.3, 8.4, 1.5);
    cac.arc(15.5, 14, 4.5, 8, 95, 265, 'D').arc(15.5, 14, 4.5, 8, -85, 85, 'D');
    cac.px('W', [8, 12], [8, 16], [13, 11], [13, 15], [13, 19], [18, 11], [18, 15], [18, 19], [22, 12], [22, 16], [10, 9]);
    const fl = part();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; fl.circ(19 + Math.cos(a) * 3, 5.2 + Math.sin(a) * 3, 1.8, 'M'); }
    fl.outline().shade('M', 'R', { against: 'K' }).rect(18, 4, 20, 6, 'Y');
    return s.draw(pot).draw(cac).draw(fl);
  }],

  ['paper garland', () => {
    const s = scene(S, S, 'C');
    s.ell(8, 31, 12, 7, 'G').ell(25, 32, 11, 6, 'G');
    // the window frame and its sill
    s.rect(0, 0, 1, 27, 'N').rect(30, 0, 31, 27, 'N').rect(2, 0, 2, 27, 'K').rect(29, 0, 29, 27, 'K');
    s.band(27, 27, 'K').band(28, 31, 'N').band(28, 28, 'O');
    s.curve([0, 1], [15.5, 9], [31, 1], 'K').curve([0, 14], [15.5, 20], [31, 14], 'K');
    // folded paper: the right half of each shape is in shadow
    const STAR = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '.#######.', '.###.###.', '##.....##'];
    const HEART = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
    const fold = (x, y, shape, c, lo) => { const l = part().rows(x, y, shape.map((r) => r.replaceAll('#', c))).outline(); return s.draw(l.swap(c, lo, (a) => a > x + 4)); };
    fold(2, 3, STAR, 'Y', 'O'); fold(11, 6, HEART, 'R', 'U'); fold(20, 3, STAR, 'M', 'R');
    fold(6, 17, HEART, 'M', 'R'); fold(17, 17, STAR, 'Y', 'O');
    return s;
  }],

  ['pengin with a colouring book', () => {
    const s = scene(S, S, 'P');
    s.dots('V', 6, 4, { x0: 2, y0: 2 });
    stand(s, mid('pengin', { arms: 'none' }), 16, 18);
    const book = part().rect(1, 14, 30, 30, 'W').outline();
    book.rect(1, 30, 30, 30, 'V').rect(30, 14, 30, 30, 'V');
    s.draw(book);
    // a big flower: the left half is done, the rest is only lines
    for (const [x, c] of [[5, 'G'], [25, 'W']]) s.draw(part().ell(x, 22.5, 3, 1.6, c).outline());
    const half = ['..KKKK..', '.K####K.', 'K######K', 'K######K', 'K#####KK', 'K####KYY', '.KKKKYYY'], rows = [...half, ...half.slice().reverse()];
    const petals = (c) => part().rows(8, 16, rows.map((r) => r.replaceAll('#', c)));
    s.draw(petals('W').flipX().shift(-1, 0)).draw(petals('M'));
    // two flippers over the top of the page, one with a crayon
    const cray = part().line(24, 17, 27, 11, 'O', 2.4).outline().line(26, 9, 28, 9, 'K');
    const hands = part().ell(9, 14, 2.6, 1.9, 'G').ell(23, 14, 2.6, 1.9, 'G').outline().shade('G', 'D');
    return s.draw(cray).draw(hands);
  }],

  ['button collection', () => {
    const s = scene(S, S, 'V');
    s.dots('B', 4, 3, { x0: 0, y0: 0 });
    const tray = part().rrect(1, 1, 30, 30, 4, 'N').outline().rrect(3, 3, 28, 28, 3, 'K').rrect(4, 4, 28, 28, 3, 'A');
    s.draw(tray.rect(5, 1, 25, 1, 'O').rect(1, 5, 1, 25, 'O'));
    // each button: a rim, a dished middle and its holes
    const button = (l, c, lo, x, y, holes, r) => {
      l.outline();
      if (r) l.arc(x, y, r, r, 0, 360, lo);
      l.edge(c, lo, 'br', { against: 'K' });
      for (const [a, b] of holes) l.set(Math.round(x + a), Math.round(y + b), 'K');
      return s.draw(l);
    };
    const four = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    button(part().circ(10, 10, 5.4, 'R'), 'R', 'U', 10, 10, four, 3.3);
    button(part().circ(22, 9, 4.4, 'Y'), 'Y', 'O', 22, 9, [[-1, 0], [1, 0]], 0).px('W', [20, 6], [21, 6], [19, 7]);
    button(part().circ(22, 22, 5.4, 'B'), 'B', 'V', 22, 22, four, 3.3);
    const h = part().heart(9.5, 18, 10, 'M').outline().shade('M', 'R', { against: 'K' });
    s.draw(h.px('K', [8, 21], [11, 21]).px('Y', [6, 19], [7, 19], [6, 20]));
    s.px('M', [7, 7], [8, 6], [9, 6]).swap('W', 'M', (x, y) => y < 9);
    return s;
  }],

  ['origami frog', () => {
    const s = boards(scene(S, S, 'A'), 0, 31, 'A', 'N', 8);
    s.rect(9, 0, 9, 6, 'N').rect(3, 16, 3, 22, 'N').rect(28, 16, 28, 22, 'N');
    // a sheet of pink paper and one of blue, waiting their turn
    s.draw(part().poly([[1, 1], [13, 2], [12, 13], [0, 11]], 'M').outline()).draw(part().poly([[19, 2], [30, 1], [31, 12], [20, 12]], 'B').outline());
    // every part is a flat facet, dark on the side away from the light
    const facet = (c, ...pts) => s.draw(part().poly(pts, c).outline());
    facet('G', [2, 29], [2, 18], [10, 29]); facet('D', [29, 29], [29, 18], [21, 29]);
    facet('G', [7, 29], [12, 19], [14, 29]); facet('D', [24, 29], [19, 19], [17, 29]);
    const head = part().poly([[3, 14], [9, 9], [22, 9], [28, 14], [21, 23], [10, 23]], 'G').outline();
    head.swap('G', 'D', (x, y) => y > 14 + Math.abs(x - 15.5) * -0.55 + 8.2 || x - 28 > -(y - 14) * 0.8 - 1.5);
    head.line(9, 15, 15, 18, 'K').line(22, 15, 16, 18, 'K').rect(5, 15, 6, 16, 'M').rect(25, 15, 26, 16, 'M').rect(5, 15, 6, 16, 'M');
    s.draw(head);
    for (const x of [8, 23]) s.draw(part().poly([[x, 1], [x + 6, 7], [x, 13], [x - 6, 7]], 'G').outline().swap('G', 'D', (a, b) => a + b > x + 8).circ(x, 7, 2.6, 'W').rect(x - 1, 6, x + 1, 8, 'K').px('W', [x - 1, 6]));
    return s;
  }],

  ['embroidery hoop', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => x % 8 === 0 || y % 8 === 0, 'W');
    const hoop = part().circ(14.5, 17.5, 13.3, 'N').rect(12, 1, 17, 4, 'Y').outline();
    hoop.circ(14.5, 17.5, 13.3, 'N').arc(14.5, 17.5, 12.6, 12.6, 170, 290, 'A', 1.6).circ(14.5, 17.5, 11.3, 'K').circ(14.5, 17.5, 10.3, 'W');
    s.draw(hoop);
    // the flower: sewn on the left, only a pencil line on the right
    const petal = (deg) => { const a = (deg * Math.PI) / 180; return part().circ(Math.round(14 + Math.cos(a) * 5), Math.round(15 + Math.sin(a) * 5), 2.6, 'M').outline('R'); };
    for (const deg of [-18, 54]) s.draw(petal(deg).swap('M', 'W').swap('R', 'S'));
    s.rect(14, 20, 14, 27, 'G').ell(11, 25, 2.4, 1.4, 'G');
    for (const deg of [126, 198, 270]) s.draw(petal(deg));
    s.circ(14, 15, 2.3, 'Y');
    // the needle, with its thread still in the cloth
    s.curve([14, 11], [28, 6], [28, 19], 'R');
    const needle = part().line(29, 19, 20, 28, 'S', 2).outline().px('K', [28, 20]);
    s.draw(needle);
    return s;
  }],

  ['pengin waters a seedling', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 6, 4, { x0: 1, y0: 1, y1: 26 }).band(28, 28, 'K').band(29, 31, 'N');
    // a box to stand on
    s.draw(part().rect(2, 25, 17, 30, 'N').outline().rect(2, 25, 17, 25, 'O').rect(7, 28, 12, 28, 'K'));
    stand(s, mid('pengin', { mood: 'happy', arms: 'up' }), 9, 25);
    const can = part().line(24, 12, 29, 6, 'C', 2.2).arc(20, 7, 4, 4.5, 170, 370, 'C').rrect(17, 7, 24, 14, 1, 'C').outline();
    can.line(19, 9, 19, 11, 'W').px('W', [18, 9]);
    s.draw(can);
    s.px('C', [30, 9], [30, 10], [28, 11], [28, 12], [30, 13], [30, 14], [28, 15], [28, 16]);
    const pot = part().rect(20, 23, 30, 24, 'O').poly([[21, 25], [29, 25], [28, 30], [22, 30]], 'O').outline().shade('O', 'R', { against: 'K' });
    const sprout = part().rect(25, 19, 25, 23, 'G').ell(22.8, 18, 2.3, 1.5, 'G').ell(27.4, 18.5, 2.3, 1.5, 'G').outline().shade('G', 'D', { against: 'K' });
    return s.draw(sprout).draw(pot);
  }],

  ['wax-sealed letter', () => {
    const s = scene(S, S, 'D');
    s.stripes('G', 8, 1);
    // the quill lies behind: a big feather with a few nicks in it
    const quill = part();
    for (let i = 0; i <= 60; i++) { const u = i / 60; quill.dab(9 + u * 18, 11.5 - u * 7.5 - Math.sin(u * Math.PI) * 1.2, 'W', 2 + 6 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.85)); }
    quill.line(2, 14, 9, 12, 'W', 1).px('.', [14, 4], [15, 5], [20, 1], [20, 2], [21, 3], [18, 12], [17, 11], [23, 10], [22, 9]).outline();
    quill.shade('W', 'C', { against: 'K', depth: 2 }).curve([4, 13], [14, 11], [27, 3], 'B');
    s.draw(quill);
    const env = part().rect(2, 16, 29, 29, 'W').outline();
    env.line(2, 29, 11, 23, 'S').line(29, 29, 20, 23, 'S').rect(2, 29, 29, 29, 'S').rect(29, 17, 29, 29, 'S');
    env.poly([[2, 16], [29, 16], [15.5, 24]], 'A').line(2, 16, 15, 24, 'K').line(29, 16, 16, 24, 'K');
    s.draw(env);
    const wax = part().circ(15.5, 22.5, 4.6, 'R').px('R', [11, 26], [20, 26], [21, 21], [10, 21]).outline().shade('R', 'U', { against: 'K' });
    return s.draw(wax.rows(13, 21, ['UU.UU', 'UUUUU', '.UUU.', '..U..']).px('W', [12, 20], [13, 19]));
  }],

  ['record player at low volume', () => {
    const s = scene(S, S, 'P');
    s.stripes('V', 6, 1, { lean: 0 }).band(26, 26, 'K').band(27, 31, 'V');
    const box = part().rect(3, 21, 28, 28, 'N').rect(5, 29, 7, 29, 'N').rect(24, 29, 26, 29, 'N').outline();
    box.rect(3, 21, 28, 21, 'A').rect(3, 28, 28, 28, 'K').rect(8, 24, 18, 25, 'K').rect(9, 24, 17, 24, 'A').rect(22, 24, 24, 26, 'Y').px('O', [24, 26], [24, 25], [23, 26]);
    const disc = part().ell(12.5, 19, 9.5, 2.6, 'K').ell(12.5, 19, 6, 1.4, 'S').ell(12.5, 19, 5, 1.2, 'K').ell(12.5, 19, 2.6, 1, 'R');
    // the horn: a flared bell on a bent neck
    const horn = part().curve([22, 12], [31, 12], [27, 20], 'O', 3).ell(17, 9, 9.5, 7.5, 'Y').outline();
    crescent(horn, 'Y', 'O', 17, 9, 9.5, 7.5, 1.5);
    horn.ell(18.5, 10, 6, 4.6, 'O').ell(20, 11, 3.6, 2.8, 'K').arc(17, 9, 7.8, 6, 180, 260, 'W');
    s.draw(box).draw(disc).draw(horn);
    return s.rows(2, 5, ['..W', '..WW', '..W', 'WWW', 'WWW']);
  }],

  ['bonsai on a stand', () => {
    const s = scene(S, S, 'M');
    s.circ(16, 12, 11.5, 'W');
    const st = part().rect(3, 27, 28, 28, 'N').rect(5, 29, 7, 30, 'N').rect(24, 29, 26, 30, 'N').outline().rect(3, 27, 28, 27, 'A');
    const dish = part().poly([[6, 22], [25, 22], [23, 26], [8, 26]], 'B').outline().shade('B', 'V', { against: 'K' }).rect(7, 22, 12, 22, 'C');
    const tree = part().curve([15, 21], [21, 17], [14, 14], 'N', 4).curve([14, 14], [10, 10], [17, 8], 'N', 3).curve([17, 16], [22, 15], [24, 13], 'N', 2).rect(12, 21, 19, 21, 'N').outline();
    tree.edge('N', 'A', 'l', { against: 'K' });
    s.draw(st).draw(tree).draw(dish);
    const pad = (x, y, rx, ry) => { const l = part().ell(x, y, rx, ry, 'G').ell(x, y + ry - 1, rx + 1, 1.4, 'G').outline().edge('G', 'D', 'b', { depth: 2, against: 'K' }).shade('G', 'D', { sides: 'r', against: 'K' }); s.draw(l); };
    pad(7.5, 12, 4, 2.6); pad(25, 11.5, 4, 2.6); pad(16, 5.5, 6.5, 3.6);
    return s;
  }],

  ['kaleidoscope pattern', () => {
    // One eighth of the pattern, turned and mirrored all the way round: a is the longer way from the middle, b the shorter.
    const q = layer(16, 16);
    const both = (fn) => { fn(q, (x, y) => [x, y]); return q; };
    q.rect(0, 0, 15, 15, 'V');
    const pair = (l) => { const m = layer(16, 16).where((x, y) => l.get(y, x) !== null, 'K'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (l.g[x][y]) m.g[y][x] = l.g[x][y]; q.draw(l).draw(m); };
    const l = () => layer(16, 16);
    pair(l().ell(12, -0.5, 3, 4, 'R').outline().ell(12.5, -0.5, 1.4, 2, 'Y'));
    pair(l().poly([[9, 6], [12, 4], [11, 9]], 'P').outline());
    pair(l().ell(6.2, -0.5, 3, 2.6, 'M').outline().ell(6.5, -0.5, 1.2, 1.2, 'W'));
    q.draw(l().poly([[4, 4], [7, 4.4], [9, 9], [4.4, 7]], 'C').outline()).px('W', [6, 6], [5, 5]);
    q.draw(l().circ(-0.5, -0.5, 3.4, 'Y').outline()).px('O', [0, 0], [1, 0], [0, 1]);
    const s = scene(S, S, 'N');
    s.where((x, y) => { const a = Math.abs(x - 15.5) - 0.5, b = Math.abs(y - 15.5) - 0.5; return Math.hypot(a + 0.5, b + 0.5) < 16; }, 'K');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const a = Math.abs(x - 15.5) - 0.5, b = Math.abs(y - 15.5) - 0.5;
      if (Math.hypot(a + 0.5, b + 0.5) < 14.8) s.set(x, y, q.get(a, b));
    }
    return s;
  }],

  ['pengin asleep at the desk', () => {
    const s = scene(S, S, 'V');
    // night outside
    s.draw(part().rect(20, 2, 29, 13, 'B').outline('N').outline()).rect(24, 2, 25, 13, 'N').rect(27, 4, 28, 7, 'W').rect(26, 5, 29, 6, 'W').px('W', [21, 4], [22, 9], [28, 11]);
    // the light of the lamp
    s.poly([[1, 9], [11, 9], [17, 24], [-5, 24]], 'Y');
    stand(s, mid('pengin', { mood: 'asleep', arms: 'none' }), 18, 25);
    s.band(20, 20, 'K').band(21, 31, 'N').band(31, 31, 'K');
    s.where((x, y) => y > 20 && y < 31 && ((x - 9) / 11) ** 2 + ((y - 21) / 6) ** 2 <= 1, 'O');
    const lamp = part().rect(3, 21, 9, 22, 'B').poly([[4, 2], [8, 2], [12, 8], [0, 8]], 'O').outline();
    s.draw(lamp.shade('O', 'N', { against: 'K' })).rect(6, 10, 6, 20, 'K').rect(5, 10, 7, 10, 'W').px('W', [5, 3], [4, 4], [4, 5]);
    const page = part().poly([[14, 22], [27, 22], [28, 29], [13, 29]], 'W').outline();
    s.draw(page).arc(20.5, 26, 4.6, 2.8, 20, 285, 'M').px('M', [19, 25], [22, 25]);
    s.draw(part().line(24, 27, 27, 24, 'M', 2).outline());
    return s;
  }],

  ['pin board of small plans', () => {
    const s = scene(S, S, 'A');
    s.sprinkle('N', 26, 4);
    const card = (x0, y0, x1, y1, c, lo) => part().rect(x0, y0, x1, y1, c).outline().shade(c, lo, { against: 'K' });
    // a photo of a hill, a heart, a list of small plans, a drawing of a teacup
    const photo = part().rect(5, 5, 12, 11, 'C').ell(7, 12, 4, 3.4, 'G').ell(12, 13, 4, 3.4, 'G').rect(10, 6, 11, 7, 'Y').where((x, y) => x < 5 || x > 12 || y < 5 || y > 11, '.');
    s.draw(card(4, 4, 13, 14, 'W', 'W').draw(photo));
    s.draw(card(18, 5, 27, 13, 'Y', 'Y').rect(20, 8, 20, 8, 'K').rect(22, 8, 25, 8, 'N').rect(20, 10, 20, 10, 'K').rect(22, 10, 25, 10, 'N').rect(20, 12, 20, 12, 'K').rect(22, 12, 24, 12, 'N'));
    s.draw(card(4, 19, 13, 27, 'M', 'M').heart(8.5, 21, 6, 'R'));
    s.draw(card(17, 18, 27, 27, 'W', 'W').rows(18, 21, ['BBBBBBB..', 'B.....BBB', 'B.....B.B', 'B.....BB.', '.B...B...', '..BBB....']));
    // red string from pin to pin
    s.line(9, 4, 22, 5, 'R').line(22, 5, 9, 19, 'R').line(9, 19, 22, 18, 'R');
    for (const [x, y] of [[8, 3], [22, 4], [8, 18], [22, 17]]) s.draw(part().rect(x, y, x + 1, y + 1, 'B').outline());
    s.rect(0, 0, 31, 0, 'N').rect(0, 31, 31, 31, 'N').rect(0, 0, 0, 31, 'N').rect(31, 0, 31, 31, 'N').rect(1, 1, 30, 1, 'K').rect(1, 1, 1, 30, 'K').rect(30, 1, 30, 30, 'K').rect(1, 30, 30, 30, 'K');
    return s;
  }],

  ['pengin hangs up the drawing', () => {
    const s = scene(S, S, 'C');
    s.stripes('W', 6, 1, { lean: 0 }).band(28, 28, 'K').band(29, 31, 'N');
    const frame = part().rect(13, 2, 30, 18, 'O').outline().shade('O', 'N', { against: 'K' }).rect(15, 4, 28, 16, 'K').rect(16, 5, 27, 15, 'W');
    s.draw(frame);
    s.circ(21.5, 10, 5, 'K').circ(21.5, 10, 4.1, 'Y');
    s.rect(20, 8, 20, 9, 'K').rect(23, 8, 23, 9, 'K').px('K', [20, 11], [21, 12], [22, 12], [23, 11]).px('M', [18, 10], [19, 10], [24, 10], [25, 10]);
    // the seedling is doing well
    s.draw(part().rect(25, 21, 25, 25, 'G').ell(22.8, 21, 2.2, 1.4, 'G').ell(27.4, 21.5, 2.2, 1.4, 'G').outline().shade('G', 'D', { against: 'K' }));
    s.draw(part().rect(21, 25, 29, 26, 'R').rect(22, 27, 28, 30, 'R').outline());
    stand(s, mid('pengin', { mood: 'happy', arms: 'up' }), 9, 30);
    return s;
  }],
];
