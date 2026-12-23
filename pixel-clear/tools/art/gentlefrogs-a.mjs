// Gentlefrogs, part one: dressing well and good manners. 44 x 44.
// Polished, old-fashioned and a little grand: deep blues, plums, burgundy, gold and cream.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one piece on its own layer, so it can be shaded before it is put in place.
const bit = (fn) => { const l = part(); fn(l); return l; };

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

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

// Wallpaper: upright stripes of c, `wide` thick every `every` pixels, between rows y0 and y1.
const upright = (l, c, every, wide = 1, { x0 = 0, y0 = 0, y1 = S - 1, only = null } = {}) =>
  l.where((x, y) => y >= y0 && y <= y1 && (((x - x0) % every) + every) % every < wide && (only === null || l.get(x, y) === only), c);

// Wallpaper: little diamonds of c on a grid, alternate rows offset.
const diamonds = (l, c, sx = 8, sy = 8, { x0 = 3, y0 = 3, y1 = S - 1 } = {}) => {
  for (let y = y0, row = 0; y <= y1; y += sy, row++) for (let x = x0 + (row % 2 ? sx / 2 : 0); x < S + 2; x += sx) {
    for (const [dx, dy] of [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) if (y + dy <= y1) l.set(x + dx, y + dy, c);
  }
  return l;
};

export const pictures = [
  ['tailors dummy', () => {
    const s = scene(S, S, 'W');
    upright(s, 'A', 6, 2, { x0: 2, y1: 36 });
    // a shelf of cloth behind
    s.rect(0, 7, S - 1, 8, 'N').rect(0, 9, S - 1, 9, 'A');
    for (const [x, top, c, lo] of [[1, 0, 'R', 'U'], [7, 1, 'P', 'V'], [32, 1, 'G', 'D'], [38, 0, 'Y', 'O']]) {
      s.rect(x, top, x + 4, 6, c).rect(x + 4, top, x + 4, 6, lo).rect(x + 1, top, x + 2, top, 'W');
    }
    s.band(37, 43, 'U').band(37, 37, 'R');
    const cx = 21.5;
    const stand = part().rect(20, 32, 23, 38, 'N');
    capsule(stand, 20, 38.5, 12.5, 42, 1, 'N');
    capsule(stand, 23, 38.5, 30.5, 42, 1, 'N');
    stand.rect(21, 38, 22, 42, 'N').outline();
    stand.rect(20, 33, 20, 38, 'A').rect(19, 35, 24, 35, 'K').px('A', [13, 41], [14, 40], [15, 40]);
    const neck = part().rect(19, 6, 24, 11, 'A').ell(cx, 5.5, 3.6, 1.6, 'A').circ(cx, 2.6, 1.5, 'N').outline();
    neck.rect(23, 7, 24, 11, 'N').px('N', [24, 6], [23, 6]).px('W', [19, 5], [20, 5]).px('A', [21, 2]);
    const coat = part().poly([[17, 11], [26, 11], [32, 13], [30.5, 21], [31.5, 32], [11.5, 32], [12.5, 21], [11, 13]], 'B');
    coat.rect(8, 15, 11, 29, 'B').poly([[11, 12.5], [8, 15], [12, 15]], 'B').rect(32, 15, 35, 29, 'B').poly([[32, 12.5], [35, 15], [31, 15]], 'B').outline();
    coat.rect(12, 16, 12, 29, 'K').rect(31, 16, 31, 29, 'K');
    coat.edge('B', 'V', 'br', { against: 'K' }).rect(34, 15, 34, 28, 'V').rect(29, 23, 29, 31, 'V');
    coat.px('C', [9, 15], [9, 16], [9, 17], [9, 18], [10, 14], [13, 13], [14, 13], [15, 12]);
    // shirt and tie in the opening
    coat.poly([[17, 11], [26, 11], [21.5, 23]], 'W').line(16, 11, 21, 23, 'K').line(27, 11, 22, 23, 'K');
    coat.rect(21, 11, 22, 12, 'R').poly([[21, 13], [22, 13], [23.4, 19], [21.5, 21], [19.6, 19]], 'R').px('U', [22, 12], [23, 16], [23, 17], [23, 18], [23, 19], [22, 20]);
    // lapels, buttons, pockets
    coat.line(14, 12, 13, 15, 'V').line(13, 15, 15, 16, 'V').line(15, 16, 20, 24, 'V');
    coat.line(29, 12, 30, 15, 'V').line(30, 15, 28, 16, 'V').line(28, 16, 23, 24, 'V');
    coat.rect(21, 24, 21, 32, 'V').px('Y', [22, 25], [23, 25], [22, 26], [22, 29], [23, 29], [22, 30]).px('O', [23, 26], [23, 30]);
    coat.rect(14, 27, 18, 27, 'V').rect(25, 27, 28, 27, 'V').rect(26, 20, 29, 20, 'V').px('W', [26, 19], [27, 18], [27, 19], [28, 19]);
    for (const x of [13, 15, 17, 19, 24, 26, 28]) coat.px('W', [x, 30]);
    // the tape measure over one shoulder
    const tape = part().line(18, 10, 15, 12, 'Y').line(18, 11, 15, 13, 'Y').rect(14, 13, 15, 24, 'Y');
    for (let y = 13; y <= 23; y += 2) tape.px('O', [15, y]);
    tape.px('O', [14, 25], [15, 25]);
    // on the floor: a reel of thread and a pin cushion
    const reel = part().rect(3, 38, 8, 41, 'R').rect(2, 37, 9, 37, 'A').rect(2, 42, 9, 42, 'A').outline();
    reel.rect(3, 39, 8, 39, 'U').rect(3, 41, 8, 41, 'U').px('W', [3, 38], [4, 38]);
    const pins = part().ell(37.5, 40.5, 4.5, 2.6, 'R').outline();
    pins.shade('R', 'U').px('W', [34, 39], [35, 39]).line(36, 37, 35, 34, 'K').line(39, 37, 40, 34, 'K').line(41, 39, 42, 36, 'K').px('Y', [35, 33], [42, 35]).px('W', [40, 33]);
    return s.draw(stand).draw(neck).draw(coat).draw(tape).draw(reel).draw(pins);
  }],

  ['hat stand', () => {
    const s = scene(S, S, 'G');
    upright(s, 'D', 8, 2, { x0: 3 });
    s.band(33, 43, 'U').band(33, 34, 'R').band(40, 40, 'Y');
    for (let x = 1; x < S; x += 3) s.px('Y', [x, 41], [x, 42]);
    const cx = 18.5;
    const stand = part().ell(cx, 32.5, 7, 2.2, 'N').rect(17, 23, 20, 31, 'N').circ(cx, 27, 2.7, 'N').outline();
    stand.edge('N', 'U', 'br', { against: 'K' }).px('A', [17, 24], [16, 26], [16, 27], [17, 26], [17, 29], [17, 30], [13, 32], [14, 31], [15, 31], [16, 31]).px('K', [16, 29], [21, 29], [16, 24], [21, 24]);
    // the top hat
    const sag = (x) => 1.5 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 8.7) ** 2));
    const hat = part().ell(cx, 19.5, 14, 3, 'K').circ(cx - 13, 18.5, 1.5, 'K').circ(cx + 13, 18.5, 1.5, 'K');
    hat.poly([[cx - 8.5, 19], [cx - 9.5, 3], [cx + 9.5, 3], [cx + 8.5, 19]], 'K').ell(cx, 3, 9.7, 2.4, 'K');
    hat.where((x, y) => Math.abs(x - cx) <= 8.7 && y >= 14.5 + sag(x) && y <= 18.5 + sag(x), 'R');
    hat.where((x, y) => hat.get(x, y) === 'R' && (x - cx >= 6 || y > 17.5 + sag(x)), 'U');
    hat.px('M', [10, 15], [11, 15], [12, 16], [13, 16], [10, 16]);
    hat.arc(cx, 3, 8.7, 1.6, 15, 165, 'S').rect(11, 6, 12, 12, 'S').px('W', [11, 6], [11, 7], [12, 6]).rect(14, 6, 14, 12, 'V').rect(25, 6, 26, 12, 'V');
    hat.arc(cx, 19.5, 13, 2.2, 160, 215, 'S').arc(cx, 19.5, 11.5, 2, 60, 110, 'V');
    hat.outline();
    // the cane
    const cane = part().line(37, 6, 40, 43, 'A').line(38, 6, 41, 43, 'N').circ(37.5, 3.5, 2.3, 'Y').outline();
    cane.rect(36, 7, 39, 8, 'Y').px('W', [36, 2], [37, 2], [36, 3]).px('O', [39, 4], [38, 5], [39, 5], [39, 8], [39, 7]);
    // a pair of white gloves over the edge of the table
    const G1 = ['..WWWWWWWW.....', '.WWWWWWWWWW....', '.SSSSSSSSSS....', 'WWWWWWWWWWWW...', 'WWWSWWSWWSWWWW.', 'WWWSWWSWWSWWWWW', 'WWWWWWWWWWWW.WW', 'WW.WWW.WWW.WW.W', 'WW.WWW.WWW.WW..', '.W.WWW.WWW.WW..', '....WW.WWW..W..', '........W......'];
    const under = part().rows(27, 29, G1.slice(0, 7)).outline().edge('W', 'S', 'br', { against: 'K' });
    const glove = part().rows(22, 31, G1).outline().edge('W', 'S', 'br', { against: 'K' });
    return s.draw(stand).draw(hat).draw(under).draw(glove).draw(cane);
  }],

  ['shoe shine', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 3, y1: 28 });
    s.band(31, 43, 'A').band(31, 31, 'N').band(37, 37, 'O').band(43, 43, 'O');
    // the box, with a foot rest on top
    const box = part().rect(12, 21, 33, 34, 'N').rect(10, 19, 35, 20, 'N').rect(21, 15, 24, 18, 'N').rrect(13, 13, 32, 14, 1, 'N').outline();
    box.shade('N', 'U', { against: 'K' }).rect(32, 21, 32, 33, 'U').rect(10, 19, 34, 19, 'A').rect(14, 13, 30, 13, 'A').rect(12, 21, 12, 32, 'A').rect(21, 15, 21, 18, 'A');
    box.rect(15, 24, 30, 24, 'K').rect(15, 30, 30, 30, 'K').rect(15, 24, 15, 30, 'K').rect(30, 24, 30, 30, 'K').rect(22, 27, 23, 27, 'Y');
    box.px('Y', [12, 21], [13, 21], [12, 22], [32, 21], [31, 21], [32, 22], [32, 33], [31, 33], [32, 32]);
    const cloth = part().poly([[27, 18], [36, 18], [37, 26], [35, 24], [33, 27], [31, 24], [29, 26], [28, 22]], 'Y').outline();
    cloth.shade('Y', 'O').line(30, 19, 31, 22, 'O').line(34, 19, 34, 22, 'O').px('W', [28, 18], [29, 18]);
    // one shoe: toe to the left, 24 wide and 13 tall
    const shoe = (x0, y0) => {
      const l = part().poly([[1, 8], [1, 7], [3, 5.5], [7, 4.5], [11, 3], [13.5, 1], [21, 1], [22, 2], [22, 9], [1, 9]], 'K').ell(4.5, 7, 4, 2.2, 'K');
      l.rect(1, 10, 22, 10, 'N').rect(16, 11, 22, 11, 'N').outline();
      l.rect(15, 1, 20, 1, 'A').px('O', [20, 1]);
      l.px('S', [5, 5], [6, 5], [7, 5], [8, 4], [4, 6], [19, 5], [19, 6], [20, 7], [6, 9], [8, 9], [10, 9], [12, 9]).px('W', [2, 7], [3, 6], [3, 7], [19, 3], [19, 4]);
      l.px('W', [10, 4], [12, 3], [14, 2]).px('S', [11, 4], [13, 3]);
      return l.shift(x0, y0);
    };
    const tin = part().rect(37, 29, 42, 32, 'R').ell(39.5, 32.5, 3, 1.3, 'R').ell(39.5, 28.5, 3, 1.5, 'K').outline();
    tin.rect(37, 31, 42, 31, 'Y').px('U', [42, 30], [42, 32], [41, 33]).px('S', [38, 28], [39, 28]).px('Y', [37, 29], [42, 29], [38, 30], [39, 30], [40, 30], [41, 30]);
    const brush = part().rrect(27, 37, 39, 38, 1, 'N').rect(28, 39, 38, 41, 'K').outline();
    brush.px('A', [28, 37], [29, 37], [30, 37], [31, 37]).px('U', [37, 38], [38, 38], [39, 38]);
    for (let x = 29; x <= 38; x += 2) brush.px('S', [x, 40], [x, 41]);
    s.draw(box).draw(cloth).draw(shoe(11, 0)).draw(tin).draw(brush).draw(shoe(1, 30));
    return s.twinkle(7, 5, 'W', 2).twinkle(4, 25, 'W').twinkle(39, 12, 'W').px('Y', [4, 14], [40, 4], [8, 20], [38, 22]);
  }],

  ['bow tie gift', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'P').band(38, 38, 'V');
    // the lid, propped up behind
    const lid = part().poly([[9, 1], [34, 1], [36, 14], [7, 14]], 'V').outline();
    lid.edge('V', 'B', 'tl', { against: 'K' }).where((x, y) => (lid.get(x, y) === 'V' || lid.get(x, y) === 'B') && (y === 6 || y === 7 || (x >= 20 && x <= 23)), 'Y');
    lid.where((x, y) => lid.get(x, y) === 'Y' && (x === 23 || y === 7) && !(y === 6), 'O');
    const bow = part().ell(17, 6.5, 3.2, 2.2, 'Y').ell(26, 6.5, 3.2, 2.2, 'Y').rect(20, 5, 23, 8, 'Y').outline();
    bow.px('O', [17, 8], [18, 8], [26, 8], [27, 8], [23, 8], [22, 8], [23, 7]).px('W', [15, 5], [16, 5], [24, 5], [25, 5], [20, 5]).px('K', [17, 6], [18, 6], [25, 6], [26, 6]);
    // the box and its tissue paper
    const box = part().poly([[6, 16], [37, 16], [39, 32], [4, 32]], 'W').rect(4, 33, 39, 41, 'V');
    for (const x of [9.5, 14.5, 28.5, 33.5]) box.circ(x, 15.5, 2.2, 'W');
    box.circ(4.6, 20, 1.8, 'W').circ(3.8, 25, 1.8, 'W').circ(38.4, 20, 1.8, 'W').circ(39.2, 25, 1.8, 'W');
    box.outline();
    box.rect(4, 33, 39, 33, 'B').rect(4, 34, 4, 41, 'B').rect(20, 33, 23, 41, 'Y').rect(23, 33, 23, 41, 'O').rect(39, 34, 39, 41, 'K').edge('W', 'S', 'br', { against: 'K' });
    box.px('S', [9, 15], [10, 16], [14, 15], [15, 16], [29, 15], [28, 16], [34, 15], [33, 16], [7, 19], [8, 20], [36, 20], [35, 21], [6, 26], [7, 27], [37, 27], [36, 28]);
    const tie = part().poly([[20, 20], [11, 16.5], [9.5, 17.5], [9.5, 24.5], [11, 25.5], [20, 22]], 'R').poly([[23, 20], [32, 16.5], [33.5, 17.5], [33.5, 24.5], [32, 25.5], [23, 22]], 'R').outline();
    tie.shade('R', 'U', { against: 'K' }).line(18, 20, 14, 19, 'U').line(18, 22, 14, 23, 'U').line(25, 20, 29, 19, 'U').line(25, 22, 29, 23, 'U');
    tie.px('M', [11, 18], [12, 18], [11, 19], [31, 18], [32, 18]).px('W', [13, 21], [16, 18], [16, 24], [30, 21], [27, 18], [27, 24], [11, 22], [32, 20]);
    const knot = part().rrect(19, 18, 24, 24, 1, 'R').outline();
    knot.shade('R', 'U').px('M', [20, 19], [20, 20]);
    // a pair of gold cufflinks
    const link = (x) => part().circ(x, 28.5, 2.2, 'Y').line(x + 2, 30, x + 4, 31, 'Y').outline().rect(x - 0.5, 28, x + 0.5, 29, 'C').px('W', [x - 0.5, 28]).px('B', [x + 0.5, 29]).px('O', [x + 1.5, 29], [x + 0.5, 30], [x + 3.5, 31]);
    return s.draw(lid).draw(bow).draw(box).draw(tie).draw(knot).draw(link(14.5)).draw(link(26.5));
  }],

  ['barbers chair', () => {
    const s = scene(S, S, 'C');
    for (let i = 2; i < S; i += 7) s.rect(i, 0, i, 33, 'W').rect(0, i, S - 1, i, 'W');
    s.checker(34, 43, 5, 'V', 'W').band(33, 33, 'K');
    const cx = 16.5;
    // the stand and foot rest
    const base = part().rect(14, 30, 19, 39, 'S').ell(cx, 40.5, 9, 2, 'S').outline();
    base.shade('S', 'V', { against: 'K' }).rect(15, 31, 15, 38, 'W').px('W', [9, 40], [10, 40], [11, 39]);
    const rest = part().rect(10, 30, 11, 34, 'S').rect(22, 30, 23, 34, 'S').rrect(9, 33, 24, 36, 1, 'S').outline();
    rest.rect(10, 35, 23, 35, 'V').px('V', [12, 34], [15, 34], [18, 34], [21, 34]).px('W', [10, 33], [11, 33], [12, 33]);
    // the chair
    const chair = part().rrect(12, 2, 21, 6, 2, 'R').rect(14, 7, 15, 9, 'S').rect(18, 7, 19, 9, 'S');
    chair.rrect(7, 9, 26, 23, 3, 'R').rrect(5, 24, 28, 29, 2, 'R').outline();
    chair.shade('R', 'U', { against: 'K', depth: 2 }).rect(6, 24, 27, 24, 'K');
    chair.px('M', [9, 11], [10, 10], [11, 10], [9, 12], [14, 3], [15, 3], [7, 25], [8, 25], [9, 25]);
    for (const [x, y] of [[12, 13], [21, 13], [16, 16], [17, 16], [12, 19], [21, 19]]) chair.px('U', [x, y]);
    chair.line(12, 13, 16, 16, 'U').line(21, 13, 17, 16, 'U').line(12, 19, 16, 16, 'U').line(21, 19, 17, 16, 'U');
    const arms = part().rect(3, 23, 5, 28, 'S').rect(28, 23, 30, 28, 'S').rrect(2, 19, 7, 22, 1, 'K').rrect(26, 19, 31, 22, 1, 'K').outline();
    arms.px('S', [3, 20], [4, 20], [27, 20], [28, 20]).px('W', [3, 24], [3, 25], [28, 24], [28, 25]).px('V', [5, 24], [5, 25], [5, 26], [5, 27], [5, 28], [30, 24], [30, 25], [30, 26], [30, 27], [30, 28]);
    const lever = part().line(27, 31, 32, 28, 'S').circ(32.5, 27.5, 1.2, 'R').outline();
    // the pole on the wall
    const pole = part().rect(34, 9, 39, 27, 'W');
    pole.where((x, y) => pole.get(x, y) && (x + y) % 6 < 2, 'R').where((x, y) => pole.get(x, y) === 'W' && (x + y) % 6 >= 4, 'B');
    pole.rect(39, 9, 39, 27, 'S').rrect(33, 6, 40, 8, 1, 'S').rrect(33, 28, 40, 30, 1, 'S').circ(36.5, 3, 2.6, 'Y').circ(36.5, 32, 1.4, 'S').rect(41, 16, 43, 19, 'S').outline();
    pole.px('W', [35, 2], [36, 2], [35, 3], [34, 6], [35, 6], [34, 28], [35, 28]).px('O', [38, 4], [37, 5], [38, 3], [36, 5], [38, 2]).px('V', [40, 7], [39, 8], [40, 29], [39, 30]);
    return s.draw(base).draw(rest).draw(chair).draw(arms).draw(lever).draw(pole);
  }],
  ['place setting', () => {
    const s = scene(S, S, 'U').dots('R', 6, 6, { x0: 2, y0: 2 });
    const cx = 21.5, cy = 25.5, far = (x, y) => Math.hypot(x - cx, y - cy);
    const plate = part().circ(cx, cy, 10.2, 'W').outline();
    plate.where((x, y) => plate.get(x, y) === 'W' && far(x, y) > 8.3 && far(x, y) <= 9.3, 'Y');
    plate.where((x, y) => plate.get(x, y) === 'W' && far(x, y) > 9.3 && x - cx + (y - cy) > 5, 'S');
    plate.where((x, y) => plate.get(x, y) === 'Y' && x - cx + (y - cy) > 8, 'O');
    plate.arc(cx, cy, 6.4, 6.4, 300, 470, 'S');
    // a rolled napkin in a gold ring
    const nap = part().rrect(13, 23, 30, 28, 2, 'B').outline();
    nap.shade('B', 'V', { against: 'K' }).rect(15, 23, 28, 23, 'C').px('C', [14, 24], [13, 25]).rect(16, 25, 16, 27, 'V').rect(27, 24, 27, 26, 'V');
    const ring = part().rrect(20, 22, 23, 29, 1, 'Y').outline();
    ring.rect(23, 23, 23, 28, 'O').px('O', [22, 29], [21, 29]).px('W', [20, 23], [20, 24], [21, 22]);
    // silver
    const fork = ['W.S.S', 'W.S.S', 'W.S.S', 'W.S.S', 'W.S.S', 'W.S.S', 'WSSSS', 'WSSSS', '.WSS.', '..S..', '..S..', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '..S..'];
    const small = ['S.S', 'S.S', 'S.S', 'S.S', 'WSS', 'WSS', '.S.', '.S.', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', '.S.'];
    const knife = ['.W.', 'WW.', 'WWS', 'WWS', 'WWS', 'WWS', 'WWS', 'WWS', 'WWS', 'WWS', 'WWS', 'WWS', 'KKK', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', 'WSS', '.S.'];
    const spoon = ['.WSS.', 'WWSSS', 'WSSSS', 'WSSSS', 'WSSSS', 'WSSSS', '.SSS.', '..S..', '..S..', '..S..', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '.WSS.', '..S..'];
    s.rows(5, 15, fork).rows(1, 21, small).rows(34, 15, knife).rows(38, 15, spoon);
    // pudding spoon and fork across the top
    s.rows(12, 1, ['.WWW.................', 'WWSSS................', 'WSSSSWWWWWWWWWWWWWWW.', 'WSSSSSSSSSSSSSSSSSSSS', '.SSS.................']);
    s.rows(12, 7, ['................WWWWW', '................S....', '.WWWWWWWWWWWWWWWSSSSS', 'SSSSSSSSSSSSSSSSS....', '................SSSSS']);
    // bread plate and a glass of water
    const side = part().circ(5.5, 6, 4.3, 'W').outline();
    side.arc(5.5, 6, 3.3, 3.3, 0, 360, 'Y').ell(5.5, 6, 2.6, 1.9, 'A').px('O', [6, 7], [7, 7], [7, 6], [5, 7]).px('W', [4, 5]);
    const glass = part().circ(37.5, 6, 4.3, 'W').outline();
    glass.circ(37.5, 6, 3.3, 'C').arc(37.5, 6, 3.3, 3.3, 10, 100, 'B').px('W', [35, 5], [36, 4], [35, 4]);
    // a place card for a frog
    const card = part().rect(15, 39, 28, 42, 'W').outline();
    card.rect(15, 42, 28, 42, 'S').rect(19, 40, 24, 41, 'G').px('G', [19, 39], [20, 39], [23, 39], [24, 39]).px('K', [20, 40], [23, 40]).px('Y', [16, 39], [27, 39]);
    return s.draw(plate).draw(nap).draw(ring).draw(side).draw(glass).draw(card);
  }],

  ['tea tray', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2 });
    const cx = 21.5;
    // a green hand in a blue sleeve carries it
    const arm = part().rect(16, 40, 27, 43, 'B').rect(17, 38, 26, 39, 'W').ell(cx, 35.5, 4, 2.2, 'G');
    capsule(arm, cx - 2, 35, 13, 31.5, 1.3, 'G');
    capsule(arm, cx, 35, cx, 31, 1.3, 'G');
    capsule(arm, cx + 2, 35, 30, 31.5, 1.3, 'G');
    arm.circ(12.5, 31.5, 2, 'G').circ(cx, 30.5, 2, 'G').circ(30.5, 31.5, 2, 'G').outline();
    arm.shade('G', 'D', { against: 'K' }).shade('B', 'V', { against: 'K' }).rect(17, 39, 26, 39, 'S').px('Y', [24, 41], [25, 41], [24, 42]).px('Y', [12, 30], [21, 29], [30, 30]);
    // the tray
    const tray = part().ell(cx, 23.5, 19, 5, 'S').rect(0, 22, 3, 25, 'S').rect(40, 22, 43, 25, 'S').outline();
    tray.shade('S', 'V', { against: 'K' }).arc(cx, 23.5, 17, 3.6, 180, 360, 'V').arc(cx, 23.5, 17, 3.6, 20, 170, 'W').arc(cx, 23.5, 18.4, 4.5, 185, 250, 'W').px('K', [1, 23], [1, 24], [42, 23], [42, 24]);
    // teapot
    const pot = part();
    capsule(pot, 7.5, 16.5, 4, 12, 1.6, 'W');
    capsule(pot, 4, 12, 3, 8.5, 1.1, 'W');
    pot.where((x, y) => ((x - 24) / 4.6) ** 2 + ((y - 14) / 5.4) ** 2 <= 1 && ((x - 23.2) / 2.4) ** 2 + ((y - 14) / 3.4) ** 2 > 1, 'W');
    pot.ell(14.5, 14.5, 8, 7, 'W').rect(10, 21, 19, 22, 'W').ell(14.5, 7.6, 5, 1.6, 'W').circ(14.5, 4.9, 1.5, 'Y').outline();
    pot.shade('W', 'S', { against: 'K', depth: 2 }).rect(10, 9, 19, 9, 'Y').rect(10, 21, 19, 21, 'Y').px('O', [15, 6], [15, 5]).px('W', [14, 4]);
    for (const [x, y] of [[11, 15], [17, 13], [15, 18]]) pot.twinkle(x, y, 'B').px('R', [x, y]);
    pot.px('B', [8, 12], [20, 17], [13, 11], [19, 11], [8, 18]);
    // cup and saucer
    const cup = part().ell(33, 22.6, 7, 1.7, 'W').where((x, y) => y >= 15 && ((x - 33) / 5) ** 2 + ((y - 15) / 6.4) ** 2 <= 1, 'W').ell(33, 15, 5, 1.5, 'W');
    cup.arc(38.5, 17.5, 2.2, 2.4, -80, 80, 'W').outline();
    cup.shade('W', 'S', { against: 'K' }).ell(33, 15, 4, 0.8, 'N').rect(29, 14, 37, 14, 'Y').px('B', [30, 18], [33, 19], [36, 18]).px('R', [31, 17], [35, 17], [33, 17]);
    // steam
    s.arc(31, 7, 2, 3, 90, 270, 'W').arc(31, 2, 2, 2.5, -90, 90, 'W').arc(36, 8, 2, 3, 90, 270, 'W').arc(36, 3, 2, 2.5, -90, 90, 'W').arc(1, 3, 2, 3, -90, 90, 'W');
    return s.draw(arm).draw(tray).draw(pot).draw(cup).twinkle(40, 17, 'W');
  }],

  ['bouquet of roses', () => {
    const s = scene(S, S, 'V').dots('B', 8, 8, { x0: 3, y0: 3 });
    s.twinkle(3, 30, 'Y').twinkle(40, 33, 'Y').px('Y', [6, 38], [38, 26], [2, 22], [41, 41]);
    const paper = part().poly([[3, 18], [40, 18], [25, 39], [18, 39]], 'W').outline();
    paper.shade('W', 'S', { against: 'K', depth: 2 }).line(23, 24, 22, 38, 'S').line(13, 24, 19, 37, 'S');
    const stems = part().rect(19, 40, 24, 43, 'G').outline();
    stems.rect(21, 40, 21, 43, 'D').rect(24, 40, 24, 43, 'D');
    const leaves = part();
    for (const [x, y, d] of [[3.5, 15, 50], [39.5, 15, -50], [8, 3.5, 30], [35, 3.5, -30], [3, 9, 80], [40, 9, -80]]) rell(leaves, x, y, 4, 2.2, d, 'G');
    leaves.outline().shade('G', 'D', { against: 'K' });
    const rose = (x, y) => {
      const l = part().circ(x, y, 4.6, 'R').outline('U');
      l.arc(x, y, 2.6, 2.6, 0, 230, 'U').arc(x + 0.5, y, 1, 1, 160, 420, 'U').arc(x, y, 3.6, 3.6, 195, 265, 'M');
      return l;
    };
    const bunch = part();
    for (const [x, y] of [[21.5, 5.5], [12, 8], [31, 8], [6.5, 15.5], [36.5, 15.5], [16.5, 13.5], [26.5, 13.5], [12, 21], [31, 21], [21.5, 20.5]]) bunch.draw(rose(x, y));
    bunch.outline();
    s.draw(leaves).draw(paper).draw(stems).draw(bunch);
    // the ribbon
    const bow = part().poly([[20, 35], [15, 42], [18, 42], [21, 37]], 'P').poly([[23, 35], [28, 42], [25, 42], [22, 37]], 'P').ell(16.5, 33.5, 3.6, 2.4, 'P').ell(26.5, 33.5, 3.6, 2.4, 'P').rect(20, 32, 23, 35, 'P').outline();
    bow.shade('P', 'V', { against: 'K' }).px('M', [14, 32], [15, 32], [24, 32], [25, 32], [20, 32]).px('K', [16, 33], [17, 34], [27, 33], [26, 34]);
    const tag = part().rect(31, 36, 36, 41, 'W').outline();
    tag.px('R', [32, 38], [34, 38], [32, 39], [33, 39], [34, 39], [33, 40]).px('S', [36, 37], [36, 38], [36, 39], [36, 40], [36, 41]);
    return s.line(27, 34, 31, 36, 'K').draw(bow).draw(tag).px('R', [5, 41], [6, 41], [5, 42], [10, 36]).px('M', [6, 42], [11, 36]);
  }],

  ['etiquette book', () => {
    const s = scene(S, S, 'N');
    for (const [y, x0, x1] of [[1, 24, 36], [15, 26, 40], [16, 0, 1], [24, 0, 1], [30, 42, 43], [42, 0, 9], [43, 30, 43], [20, 42, 43], [12, 30, 43]]) s.rect(x0, y, x1, y, 'U');
    // the book lies open
    const book = part().rrect(3, 18, 40, 41, 1, 'U').outline();
    book.px('Y', [3, 18], [4, 18], [3, 19], [40, 18], [39, 18], [40, 19], [3, 41], [4, 41], [3, 40], [40, 41], [39, 41], [40, 40]);
    book.rect(5, 20, 38, 39, 'W').rect(5, 39, 38, 39, 'S').rect(38, 20, 38, 39, 'S').rect(21, 20, 22, 39, 'S').rect(21, 20, 21, 39, 'K');
    book.rect(7, 22, 9, 24, 'R').px('Y', [8, 23]);
    for (const [y, x0, x1] of [[22, 11, 18], [24, 11, 16], [27, 7, 18], [29, 7, 15], [31, 7, 18], [33, 7, 17], [35, 7, 13], [28, 25, 36], [30, 25, 33], [36, 25, 36]]) book.rect(x0, y, x1, y, 'S');
    book.rows(27, 22, ['.KKKKK.', '.KKKKK.', '.KRRRK.', 'KKKKKKK']).rows(27, 32, ['RR...RR', 'RRRKRRR', 'RR...RR']);
    book.rect(21, 36, 22, 43, 'R').px('U', [22, 37], [22, 38], [22, 39], [22, 40], [22, 41], [22, 42]).px('K', [20, 42], [20, 43], [23, 42], [23, 43]);
    // the feather duster
    const F = [20, 8], tips = [[8, 1], [3, 3], [1, 7.5], [2, 12], [5, 15], [10, 16.5]];
    const handle = part().line(20, 7, 41, 3, 'A').line(20, 8, 41, 4, 'O').outline();
    handle.px('Y', [21, 7], [21, 8], [22, 7], [22, 8], [40, 3], [40, 4]).px('R', [42, 2], [43, 1], [43, 3]);
    const plume = part();
    for (const [x, y] of tips) rell(plume, (F[0] + x) / 2, (F[1] + y) / 2, Math.hypot(x - F[0], y - F[1]) / 2 + 0.5, 2.5, (Math.atan2(y - F[1], x - F[0]) * 180) / Math.PI, 'P');
    plume.outline();
    for (const [x, y] of tips) plume.line(F[0] - 2, F[1], x + (F[0] - x) * 0.2, y + (F[1] - y) * 0.2, 'V');
    plume.edge('P', 'M', 't', { against: 'K' }).px('P', [19, 6], [18, 6]);
    s.draw(book).draw(handle).draw(plume);
    return s.twinkle(26, 12, 'W').px('W', [14, 2], [33, 9]).px('Y', [30, 13], [37, 8]);
  }],

  ['umbrella stand', () => {
    const s = scene(S, S, 'R');
    upright(s, 'U', 6, 2, { x0: 1, y1: 24 });
    s.band(25, 35, 'W').band(25, 25, 'S').band(35, 35, 'S');
    for (const x of [1, 34]) s.rect(x, 28, x + 8, 28, 'S').rect(x, 32, x + 8, 32, 'S').rect(x, 28, x, 32, 'S').rect(x + 8, 28, x + 8, 32, 'S');
    s.checker(36, 43, 4, 'A', 'N').band(36, 36, 'K');
    const lip = (x) => 22 + 2.2 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 10) ** 2));
    const back = part().ell(21.5, 22, 10, 2.2, 'W').outline();
    back.ell(21.5, 22, 9, 1.4, 'K');
    // three umbrellas
    const black = part().poly([[8, 10], [13, 9.5], [18.5, 24], [15.5, 24]], 'K');
    black.line(10.5, 9, 9, 4, 'N').line(11.5, 9, 10, 4, 'N').arc(6.5, 4.5, 2.5, 2.5, 180, 360, 'N').arc(6.5, 4.5, 3.5, 3.5, 180, 360, 'N').rect(3, 5, 4, 7, 'N').outline();
    black.line(9, 12, 15, 23, 'S').line(12, 12, 16, 21, 'V').rect(9, 10, 12, 10, 'Y').px('A', [4, 3], [5, 2], [6, 1], [3, 5]);
    const green = part().poly([[19.5, 7], [23.5, 7], [22.5, 24], [20.5, 24]], 'G');
    green.rect(21, 3, 22, 6, 'N').arc(24.5, 3.5, 2.5, 2.5, 180, 360, 'N').arc(24.5, 3.5, 3.5, 3.5, 180, 360, 'N').rect(27, 4, 28, 6, 'N').outline();
    green.rect(22, 8, 23, 23, 'D').rect(20, 9, 20, 16, 'Y').px('A', [22, 1], [23, 0], [24, 0]);
    const blue = part().poly([[35, 10], [30, 9.5], [24.5, 24], [27.5, 24]], 'B');
    blue.line(32, 9, 33.5, 4, 'A').line(33, 9, 34.5, 4, 'A').circ(34.5, 2.5, 2.2, 'Y').outline();
    blue.line(33, 12, 27, 23, 'V').line(34, 12, 28, 23, 'V').line(31, 11, 26, 22, 'C').rect(31, 10, 34, 10, 'Y').px('W', [33, 1], [34, 1], [33, 2]);
    // the china pot
    const pot = part().where((x, y) => x >= 12 && x <= 31 && y <= 39 && y >= lip(x), 'W').ell(21.5, 39, 10, 2, 'W').outline();
    pot.shade('W', 'S', { against: 'K', depth: 2 }).rect(12, 26, 31, 26, 'B').rect(12, 37, 31, 37, 'B');
    for (const [x, y] of [[16, 31], [22, 32], [28, 31]]) pot.twinkle(x, y, 'B', 2).px('V', [x, y]).px('B', [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1], [x + 1, y + 1]);
    pot.px('B', [19, 29], [25, 29], [19, 34], [25, 34], [13, 31], [30, 31]);
    s.draw(back).draw(green).draw(black).draw(blue).draw(pot);
    return s.ell(7, 41.5, 3, 1, 'C').px('C', [35, 40], [36, 40], [37, 41], [9, 38]).px('W', [6, 41]);
  }],

];
