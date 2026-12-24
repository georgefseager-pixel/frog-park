// Pengin: Quiet hobbies, first half. 32 x 32.
// Small indoor hobbies, stationery, tea and rest. Pengin himself always comes from the corner kit.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './corner-kit.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A long straight thing (pencil, brush, needle, tube) from (x0, y0) to (x1, y1).
// zones: [length along, colour, half width at its start, half width at its end], in order.
const rod = (l, x0, y0, x1, y1, zones) => {
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  return zones.reduce(([at], [n, c, a, b = a]) => {
    l.where((x, y) => {
      const u = (x - x0) * ux + (y - y0) * uy, v = (y - y0) * ux - (x - x0) * uy;
      return u >= at - 0.01 && u < at + n - 0.01 && Math.abs(v) <= a + ((b - a) * (u - at)) / n;
    }, c);
    return [at + n];
  }, [0]) && l;
};

// A soft crescent of shadow on the bottom right of a round thing.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

export const pictures = [
  ['blank sketchbook', () => {
    const s = scene(S, S, 'A');
    for (const y of [5, 13, 21, 29]) s.band(y, y, 'N');
    s.px('N', [7, 0], [7, 1], [7, 2], [7, 3], [7, 4], [24, 22], [24, 23], [24, 24], [24, 25], [24, 26], [24, 27], [24, 28], [5, 30], [5, 31]);
    const book = part().rrect(1, 5, 30, 27, 1, 'B').outline();
    book.edge('B', 'V', 'br', { against: 'K' });
    book.rect(3, 6, 28, 25, 'W').rect(3, 25, 28, 25, 'S').rect(28, 6, 28, 25, 'S').rect(14, 6, 14, 25, 'S').rect(17, 6, 17, 25, 'S').rect(15, 5, 16, 27, 'V');
    for (let y = 7; y <= 25; y += 3) book.rect(14, y, 17, y, 'K').px('S', [15, y - 1], [16, y - 1]);
    // one small squiggle
    book.rows(4, 10, ['..KK....', '.K..K...', '.K..K..K', '..KK..K.', '.K..KK..']);
    const pencil = rod(part(), 29, 5, 9, 25, [[2.6, 'M', 1.7], [2, 'S', 1.7], [17.5, 'Y', 1.7], [3, 'A', 1.7, 0.8], [2, 'K', 0.8, 0.2]]).outline();
    pencil.swap('Y', 'O', (x, y) => x + y >= 36);
    return s.draw(book).draw(pencil);
  }],

  ['pot of paintbrushes', () => {
    const s = scene(S, S, 'C');
    s.stripes('W', 8, 1).band(27, 31, 'N').band(26, 26, 'K').band(27, 27, 'A');
    const brush = (x0, y0, x1, y1, c) => rod(part(), x0, y0, x1, y1, [[9, 'A', 0.7], [3, 'S', 1.2], [3, c, 1.8, 2.3], [3.5, c, 2.3, 0.4]]).outline();
    for (const b of [[13, 20, 3, 6, 'P'], [18, 20, 28, 6, 'G'], [14, 19, 10, 2, 'Y'], [17, 19, 21, 2, 'R']]) s.draw(brush(...b));
    const pot = part().poly([[7, 16], [24, 16], [22, 29], [9, 29]], 'W').outline();
    pot.rect(6, 15, 25, 18, 'K').rect(7, 16, 24, 17, 'W').shade('W', 'S', { depth: 2, sides: 'r' }).edge('W', 'S', 'b', { against: 'K' });
    // a paint thumbprint pattern and one honest drip
    pot.rect(11, 18, 12, 21, 'P').px('P', [11, 17], [12, 17], [11, 22]).rect(17, 22, 19, 24, 'R').rect(12, 25, 13, 26, 'Y').rect(19, 18, 19, 19, 'G').rect(18, 17, 20, 17, 'G');
    return s.draw(pot);
  }],

  ['half-knitted scarf', () => {
    const s = scene(S, S, 'B');
    s.dots('V', 6, 4, { x0: 2, y0: 1 }).band(28, 31, 'N').band(27, 27, 'K').band(28, 28, 'A');
    const scarf = part().rect(3, 7, 17, 26, 'W').outline();
    for (let y = 7; y <= 26; y++) if (Math.floor((y - 7) / 4) % 2 === 0) scarf.rect(3, y, 17, y, 'R');
    // a zigzag of stitches along each stripe
    for (let y = 8; y <= 26; y += 4) for (let x = 4; x <= 16; x++) scarf.set(x, y + (x % 2 ? 1 : 0), scarf.get(x, y) === 'R' ? 'U' : 'S');
    scarf.swap('R', 'U', (x) => x === 17).swap('W', 'S', (x) => x === 17);
    for (let x = 3; x <= 17; x += 2) scarf.rect(x, 28, x, 30, 'R');
    const needle = (x0, y0, x1, y1, w) => rod(part(), x0, y0, x1, y1, [[4, 'Y', 1.9], [w - 4, 'A', 0.7]]).outline();
    s.draw(scarf).draw(needle(1, 4.5, 30, 4.5, 29)).draw(needle(29, 9, 23, 24, 14));
    s.px('B', [30, 4], [29, 3], [30, 3]).px('K', [29, 4]);
    // the stitches still looped over the needle, and the wool running down to the ball
    for (let x = 6; x <= 17; x += 3) s.rect(x, 3, x, 6, 'R');
    s.curve([19, 7], [19, 15], [23, 18], 'R');
    const ball = part().circ(24.5, 23.5, 5.8, 'R').outline();
    crescent(ball, 'R', 'U', 24.5, 23.5, 6, 6);
    ball.curve([20, 22], [24, 17], [28, 21], 'W').curve([20, 25], [25, 19], [29, 24], 'W').px('W', [22, 27], [23, 26], [24, 25], [25, 25]);
    return s.draw(ball);
  }],

  ['pengin has a think', () => {
    const s = scene(S, S, 'M');
    s.stripes('Y', 8, 2, { lean: 0 }).band(27, 31, 'O').band(26, 26, 'K');
    const cloud = part().ell(23.5, 4.5, 7, 3.6, 'W').circ(19, 5, 2.8, 'W').circ(28, 5, 2.6, 'W').circ(23, 3.4, 3, 'W').outline();
    cloud.edge('W', 'S', 'br', { against: 'K' });
    const puffs = part().rect(26, 12, 27, 13, 'W').rect(25, 17, 25, 17, 'W').outline();
    return s.draw(big('pengin'), 0, 10).draw(cloud).draw(puffs);
  }],

  ['watercolour tin', () => {
    const s = scene(S, S, 'G');
    s.dots('W', 8, 5, { x0: 1, y0: 1 }).band(24, 31, 'A').band(23, 23, 'K');
    // the lid, open, with three wells to mix in
    const lid = part().rrect(3, 2, 28, 13, 2, 'S').outline();
    lid.rrect(5, 4, 26, 12, 1, 'W');
    for (const [x, c] of [[6, 'C'], [13, 'M'], [20, 'Y']]) lid.rrect(x, 5, x + 5, 11, 2, 'S').rrect(x + 1, 6, x + 4, 10, 1, c).px('W', [x + 1, 7], [x + 2, 6]);
    const tin = part().rrect(2, 14, 29, 26, 1, 'S').outline();
    [['R', 'O', 'Y', 'G'], ['C', 'M', 'O', 'R']].forEach((row, j) => row.forEach((c, i) => {
      const x = 4 + i * 6, y = 15 + j * 5;
      tin.rect(x, y, x + 5, y + 4, 'K').rect(x + 1, y + 1, x + 4, y + 3, c).px('W', [x + 1, y + 1]);
    }));
    const brush = rod(part(), 30, 29, 2, 29, [[15, 'O', 0.5, 1.2], [4, 'W', 1.2], [4, 'R', 1.6], [4, 'R', 1.4, 0.3]]).outline();
    return s.draw(lid).draw(tin).draw(brush);
  }],

  ['paper crane', () => {
    // it stands on a sheet of patterned paper: rows of overlapping waves
    const s = scene(S, S, 'B');
    for (let y = 3, j = 0; y < 36; y += 4, j++) for (let x = j % 2 ? 0 : 4; x < 36; x += 8) s.arc(x, y, 3.6, 3, 180, 360, 'C').px('Y', [x, y - 1]);
    const l = part();
    const sheet = (...facets) => { const p = part(); for (const [pts, c] of facets) p.poly(pts, c); l.draw(p.outline()); };
    sheet([[[13, 19], [20, 19], [22, 5]], 'M']);                                             // far wing
    sheet([[[20, 21], [21, 26], [30, 7]], 'W'], [[[21, 23], [21, 26], [30, 7]], 'M']);       // tail
    sheet([[[12, 26], [12, 20], [5, 6], [3, 8]], 'W'], [[[12, 26], [10, 21], [3, 8]], 'M']); // neck
    sheet([[[5, 5], [6, 8], [1, 10]], 'R']);                                                 // head, folded down
    sheet([[[9, 22], [24, 22], [16, 29]], 'R'], [[[16, 22], [24, 22], [16, 29]], 'M']);      // body
    sheet([[[10, 22], [23, 22], [15, 3]], 'W'], [[[17, 22], [23, 22], [15, 3]], 'M']);       // near wing
    return s.draw(l);
  }],

  ['pressed flower', () => {
    const s = scene(S, S, 'C');
    s.stripes('W', 6, 2, { lean: 0 });
    const f = part().rect(4, 2, 27, 29, 'N').outline();
    f.rect(4, 2, 27, 2, 'A').rect(4, 2, 4, 29, 'A').rect(7, 5, 24, 26, 'K').rect(8, 6, 23, 25, 'W');
    s.draw(f);
    // stem and leaves, pressed flat
    s.curve([15, 13], [16, 20], [14, 25], 'G').curve([16, 13], [17, 20], [15, 25], 'G');
    const leaf = part().ell(11.5, 21.5, 2.4, 1.4, 'G').ell(19.5, 21.5, 2.4, 1.4, 'G').px('G', [14, 22], [17, 22]);
    s.draw(leaf);
    const head = part();
    for (const [x, y] of [[15.5, 8.5], [11.5, 11.5], [19.5, 11.5], [13, 16], [18, 16]]) head.draw(part().circ(x, y, 2.3, 'P').outline());
    head.circ(15.5, 12.5, 2.3, 'K').circ(15.5, 12.5, 1.6, 'Y').px('M', [15, 7], [11, 10], [19, 10], [12, 15], [17, 15], [10, 11], [18, 11], [15, 8]);
    s.draw(head);
    // light across the glass
    return s.swap('W', 'C', (x, y) => x >= 8 && x <= 23 && y >= 6 && y <= 25 && ((x + y >= 40 && x + y <= 42) || x + y === 44 || x + y === 18 || x + y === 19));
  }],

  ['tiny telescope at the window', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 14, 4, { y1: 22 });
    // the one star
    s.twinkle(26, 6, 'Y', 3).rect(25, 5, 27, 7, 'Y').px('W', [26, 6], [25, 6], [26, 5]);
    // window frame, sill and curtain
    s.rect(0, 0, 31, 1, 'A').band(2, 2, 'K').band(25, 25, 'K').band(26, 28, 'A').band(28, 28, 'N').band(29, 29, 'K').band(30, 31, 'R');
    const cur = part().poly([[0, 0], [6, 0], [4, 12], [2, 20], [0, 24]], 'R').outline();
    cur.edge('R', 'U', 'r').line(2, 1, 1, 16, 'U');
    s.draw(cur);
    const legs = part().line(13, 18, 7, 26, 'N', 1.5).line(14, 18, 14, 27, 'N', 1.5).line(15, 18, 21, 26, 'N', 1.5).outline();
    const tube = rod(part(), 4, 23, 23, 9.5, [[2, 'O', 1.6], [6, 'Y', 2.1], [1.4, 'O', 3.1], [7, 'Y', 2.9], [1.4, 'O', 3.8], [4, 'Y', 3.6], [1.6, 'O', 4.2]]).outline();
    tube.edge('Y', 'O', 'br', { against: 'K' });
    const knob = part().circ(14, 18, 1.5, 'O').outline();
    return s.draw(legs).draw(tube).draw(knob);
  }],

  ['pengin paints a circle', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 6, 5, { x0: 2, y0: 2 }).band(26, 31, 'N').band(25, 25, 'K').band(26, 26, 'A');
    const legs = part().line(17, 18, 14, 30, 'A', 1.5).line(26, 18, 29, 30, 'A', 1.5).rect(21, 1, 22, 28, 'A').outline();
    const can = part().rect(14, 4, 29, 19, 'W').outline();
    can.shade('W', 'A').circ(21.5, 11.5, 5.4, 'R');
    const tray = part().rect(13, 21, 30, 22, 'A').outline().rect(13, 22, 30, 22, 'N');
    s.draw(legs).draw(can).draw(tray);
    stand(s, mid('pengin'), 7, 30);
    return s.draw(rod(part(), 11, 25, 17, 14, [[8, 'O', 0.6], [1.5, 'A', 1], [3.5, 'R', 1.4, 0.4]]).outline());
  }],

  ['rubber stamps', () => {
    const s = scene(S, S, 'W');
    s.band(27, 31, 'C').band(26, 26, 'K').rect(0, 25, 31, 25, 'S');
    const st = (x, y, c) => s.rows(x, y, ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'].map((r) => r.replaceAll('X', c)));
    st(1, 1, 'R'); st(12, 1, 'P'); st(24, 1, 'R'); st(12, 12, 'R');
    const stamp = (x, c, lo) => {
      const l = part().circ(x, 13.5, 3.4, 'A').rect(x - 1, 15, x + 1, 19, 'A').rrect(x - 5, 19, x + 5, 23, 1, 'A').rect(x - 5, 24, x + 5, 26, c).outline();
      return l.rect(x - 5, 23, x + 5, 23, 'K').shade('A', 'N').shade(c, lo).glint(x - 2, 12);
    };
    s.draw(stamp(6, 'R', 'U')).draw(stamp(25, 'P', 'V'));
    const pad = part().rrect(9, 26, 22, 31, 1, 'S').outline();
    return s.draw(pad.shade('S', 'V').rect(11, 27, 20, 29, 'U').px('R', [12, 27], [13, 27], [14, 27], [12, 28]));
  }],

  ['jigsaw with one piece missing', () => {
    const s = scene(S, S, 'N');
    for (const y of [3, 11, 30]) s.band(y, y, 'A');
    // the whole view, cut into three by three
    const view = part().rect(0, 0, 31, 31, 'C').circ(6, 6, 4.4, 'Y');
    view.cloud(21, 8, 10, 'W').ell(22, 29, 16, 11, 'G').ell(3, 29, 12, 10, 'D').px('W', [16, 22], [21, 24], [24, 21], [13, 26], [26, 25], [4, 22], [7, 25]);
    const lo = { C: 'B', Y: 'O', W: 'B', G: 'D', D: 'G' }, N = 9, inside = (x, y) => x >= 1 && x <= 27 && y >= 1 && y <= 27;
    const at = (x, y) => { // which piece a cell is in, tabs and all
      const p = (x - 1) % N, q = (y - 1) % N, d = Math.floor((x - 1) / N), e = Math.floor((y - 1) / N), odd = (d + e) % 2 === 1;
      const tab = (along, deep) => along >= 3 && along <= 5 && deep <= 1;
      let i = d, j = e;
      if (odd && d > 0 && tab(q, p)) i--; else if (odd && d < 2 && tab(q, 8 - p)) i++;
      else if (!odd && e > 0 && tab(p, q)) j--; else if (!odd && e < 2 && tab(p, 8 - q)) j++;
      return i + j * 3;
    };
    const puz = part().where((x, y) => inside(x, y) && at(x, y) !== 4, 'C'), loose = part().where((x, y) => inside(x, y) && at(x, y) === 4, 'C');
    const seam = (x, y) => [[1, 0], [0, 1]].some(([dx, dy]) => inside(x + dx, y + dy) && at(x + dx, y + dy) !== 4 && at(x + dx, y + dy) !== at(x, y));
    for (const l of [puz, loose]) {
      const cells = l.clone(); l.outline();
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (cells.get(x, y)) l.set(x, y, l === puz && seam(x, y) ? lo[view.get(x, y)] : view.get(x, y));
    }
    return s.draw(puz).draw(loose, 11, 11);
  }],

  ['pot of jasmine tea', () => {
    const s = scene(S, S, 'O');
    s.stripes('Y', 8, 1, { lean: 0 }).band(26, 31, 'D').band(25, 25, 'K').band(29, 29, 'G');
    s.curve([4, 11], [1, 8], [4, 5], 'W').curve([4, 5], [6, 3], [4, 0], 'W').curve([5, 11], [2, 8], [5, 5], 'W').curve([5, 5], [7, 3], [5, 0], 'W');
    const pot = part();
    pot.arc(25, 16.5, 4.4, 5, -90, 90, 'W', 2);                                   // handle
    pot.poly([[4, 13], [7, 12], [12, 19], [11, 24]], 'W');                         // spout
    pot.ell(17.5, 18.5, 8.6, 8, 'W').rect(13, 26, 22, 27, 'W').rect(13, 9, 22, 11, 'W').ell(17.5, 9, 4.6, 2.6, 'W').circ(17.5, 5, 1.6, 'B').outline();
    pot.line(12, 11, 23, 11, 'K');
    crescent(pot, 'W', 'S', 17.5, 18.5, 9.5, 9.2, 1.6);
    const bloom = (x, y) => pot.px('B', [x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]).px('Y', [x, y]);
    bloom(14, 17); bloom(21, 18); bloom(17, 22);
    pot.px('G', [17, 15], [18, 15], [17, 19], [12, 20], [13, 21], [21, 22], [22, 21]).rect(13, 26, 22, 26, 'B');
    const cup = part().poly([[2, 23], [11, 23], [10, 29], [3, 29]], 'W').outline();
    cup.rect(3, 23, 10, 23, 'Y').rect(3, 26, 10, 26, 'B').edge('W', 'S', 'r').px('S', [9, 29], [8, 29]);
    return s.draw(pot).draw(cup);
  }],

  ['model ship in a bottle', () => {
    const s = scene(S, S, 'U');
    s.stripes('R', 6, 1, { lean: 0 }).band(28, 31, 'N').band(27, 27, 'K').band(28, 28, 'A');
    const stand2 = part().rect(4, 25, 6, 29, 'N').rect(17, 25, 19, 29, 'N').rect(2, 28, 21, 30, 'N').outline().rect(2, 28, 21, 28, 'A');
    const b = part().rrect(1, 4, 21, 25, 6, 'C').poly([[21, 9], [26, 12], [26, 17], [21, 20]], 'C').rect(26, 12, 26, 17, 'C').outline();
    const cork = part().rect(27, 13, 30, 16, 'A').outline().shade('A', 'N');
    // sea, with a wave top
    b.swap('C', 'B', (x, y) => y >= 20 + (x % 4 < 2 ? 0 : 1)).px('W', [4, 22], [5, 22], [12, 23], [13, 23], [18, 22], [19, 22]);
    const ship = part().poly([[4, 17], [18, 17], [16, 21], [6, 21]], 'N').outline();
    ship.rect(4, 17, 18, 17, 'A').rect(11, 5, 11, 16, 'K');
    const sail = part().poly([[12, 7], [12, 14], [17, 14]], 'W').poly([[10, 8], [10, 14], [5, 14]], 'W').outline();
    sail.edge('W', 'S', 'b');
    ship.draw(sail).px('R', [12, 5], [13, 5], [12, 6]);
    s.draw(stand2).draw(cork).draw(b);
    s.draw(ship);
    return s.px('W', [3, 8], [3, 9], [3, 10], [4, 7], [5, 6], [6, 5], [7, 5], [24, 13], [25, 13]);
  }],

  ['pengin under a pile of books', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 8, 6, { x0: 3, y0: 2 });
    s.draw(big('pengin', { mood: 'sad' }), 2, 4);
    // a toppled book: a leaning slab with its pages showing at one end
    const book = (x0, y0, x1, y1, h, c, lo) => {
      const l = rod(part(), x0, y0, x1, y1, [[2, c, h], [Math.hypot(x1 - x0, y1 - y0) - 4, c, h], [2, 'W', h - 1]]).outline();
      return s.draw(l.edge(c, lo, 'b', { against: 'K' }));
    };
    book(5, 3, 25, 2, 2.2, 'R', 'K');
    s.rect(0, 22, 31, 31, 'K');
    book(35, 21, 15, 24, 2.4, 'C', 'K');
    book(-4, 20, 16, 24, 2.4, 'O', 'R');
    book(-3, 29, 17, 29, 2.4, 'R', 'K');
    book(35, 29, 14, 29, 2.4, 'Y', 'O');
    return s;
  }],

  ['harmonica', () => {
    const s = scene(S, S, 'G');
    s.stripes('D', 8, 2);
    const h = part().rrect(1, 15, 30, 28, 2, 'S').outline();
    h.rect(1, 19, 30, 24, 'K').rect(2, 20, 29, 23, 'R');
    for (let x = 3; x <= 27; x += 4) h.rect(x, 20, x + 1, 23, 'K');
    h.rect(3, 16, 20, 16, 'W').px('W', [2, 17], [23, 16], [24, 16]).edge('S', 'V', 'b', { against: 'K' });
    const note = (x, y) => s.draw(part().ell(x, y + 9, 2.4, 1.8, 'Y').rect(x + 1, y, x + 2, y + 8, 'Y').poly([[x + 2, y], [x + 6, y + 2], [x + 6, y + 5], [x + 3, y + 3]], 'Y').outline().edge('Y', 'O', 'b', { against: 'K' }));
    note(6, 2);
    const pair = part().ell(18, 11, 2.4, 1.8, 'Y').ell(26, 10, 2.4, 1.8, 'Y').rect(19, 3, 20, 10, 'Y').rect(27, 2, 28, 9, 'Y').poly([[19, 2], [28, 1], [28, 4], [19, 5]], 'Y').outline();
    s.draw(pair.edge('Y', 'O', 'b', { against: 'K' }));
    h.px('K', [3, 26], [28, 26]).rect(6, 26, 14, 26, 'W');
    return s.draw(h);
  }],
];
