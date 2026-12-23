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
    coat.poly([[17, 11], [26, 11], [21.5, 23]], 'W').line(16, 11, 21, 23, 'K').line(27, 11, 22, 23, 'K').px('S', [25, 12], [24, 13], [24, 14], [24, 15]);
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
    tape.px('S', [14, 25], [15, 25]);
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
    const cx = 25.5;
    const stand = part().ell(cx, 32.5, 7, 2.2, 'N').rect(24, 23, 27, 31, 'N').circ(cx, 27, 2.7, 'N').outline();
    stand.edge('N', 'U', 'br', { against: 'K' }).px('A', [24, 24], [23, 26], [23, 27], [24, 26], [24, 29], [24, 30], [20, 32], [21, 31], [22, 31], [23, 31]).px('K', [23, 29], [28, 29], [23, 24], [28, 24]);
    // the top hat
    const sag = (x) => 1.5 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 8.7) ** 2));
    const hat = part().ell(cx, 19.5, 14.5, 3, 'K').circ(cx - 13.5, 18.5, 1.6, 'K').circ(cx + 13.5, 18.5, 1.6, 'K');
    hat.poly([[cx - 8.5, 19], [cx - 9.5, 3], [cx + 9.5, 3], [cx + 8.5, 19]], 'K').ell(cx, 3, 9.7, 2.4, 'K');
    hat.where((x, y) => Math.abs(x - cx) <= 8.7 && y >= 14.5 + sag(x) && y <= 18.5 + sag(x), 'R');
    hat.where((x, y) => hat.get(x, y) === 'R' && (x - cx >= 6 || y > 17.5 + sag(x)), 'U');
    hat.px('M', [17, 15], [18, 15], [19, 16], [20, 16], [17, 16]);
    hat.arc(cx, 3, 8.7, 1.6, 15, 165, 'S').rect(18, 6, 19, 12, 'S').px('W', [18, 6], [18, 7], [19, 6]).rect(21, 6, 21, 12, 'V').rect(32, 6, 33, 12, 'V');
    hat.arc(cx, 19.5, 13.5, 2.2, 160, 215, 'S').arc(cx, 19.5, 12, 2, 60, 110, 'V');
    hat.outline();
    // the cane
    const cane = part().line(7, 6, 2, 43, 'A').line(8, 6, 3, 43, 'N').circ(7.5, 3.5, 2.3, 'Y').outline();
    cane.rect(6, 7, 9, 8, 'Y').px('W', [6, 2], [7, 2], [6, 3]).px('O', [9, 4], [8, 5], [9, 5], [9, 8], [9, 7]);
    // a pair of white gloves over the edge of the table
    const G1 = ['.WWWWWWWWWW....', '.WWWWWWWWWW....', '.SSSSSSSSSS....', 'WWWWWWWWWWWW...', 'WWWSWWSWWSWWWW.', 'WWWSWWSWWSWWWWW', 'WWWWWWWWWWWW.WW', 'WW.WWW.WWW.WW.W', 'WW.WWW.WWW.WW..', 'WW.WWW.WWW.WW..', 'WW.WWW.WWW.W...', '.W..WW..WW.....'];
    const glove = (x, y, flip) => part().rows(x, y, flip ? G1.map((r) => [...r].reverse().join('')) : G1).outline().edge('W', 'S', 'br', { against: 'K' });
    return s.draw(stand).draw(hat).draw(cane).draw(glove(11, 30, true)).draw(glove(6, 31, false));
  }],

  ['shoe shine', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 3, y1: 28 });
    s.band(31, 43, 'A').band(31, 31, 'N').band(37, 37, 'O').band(43, 43, 'O');
    // the box, with a foot rest on top
    const box = part().rect(14, 21, 35, 34, 'N').rect(12, 19, 37, 20, 'N').rect(23, 15, 26, 18, 'N').rrect(15, 13, 34, 14, 1, 'N').outline();
    box.shade('N', 'U', { against: 'K' }).rect(34, 21, 34, 33, 'U').rect(12, 19, 36, 19, 'A').rect(16, 13, 32, 13, 'A').rect(14, 21, 14, 32, 'A').rect(23, 15, 23, 18, 'A');
    box.rect(17, 24, 32, 24, 'K').rect(17, 30, 32, 30, 'K').rect(17, 24, 17, 30, 'K').rect(32, 24, 32, 30, 'K').rect(24, 27, 25, 27, 'Y');
    box.px('Y', [14, 21], [15, 21], [14, 22], [34, 21], [33, 21], [34, 22], [34, 33], [33, 33], [34, 32]);
    const cloth = part().poly([[30, 18], [38, 18], [39, 27], [37, 25], [35, 28], [33, 25], [31, 27]], 'Y').outline();
    cloth.shade('Y', 'O').px('R', [32, 20], [34, 20], [36, 20]);
    // one shoe: toe to the left, 24 wide and 13 tall
    const shoe = (x0, y0) => {
      const l = part().poly([[1, 8], [1, 7], [3, 5.5], [7, 4.5], [11, 3], [13.5, 1], [21, 1], [22, 2], [22, 9], [1, 9]], 'K').ell(4.5, 7, 4, 2.2, 'K');
      l.rect(1, 10, 22, 10, 'N').rect(16, 11, 22, 11, 'N').outline();
      l.rect(15, 1, 20, 1, 'A').px('O', [20, 1]);
      l.px('S', [5, 5], [6, 5], [7, 5], [8, 4], [4, 6], [19, 5], [19, 6], [20, 7], [6, 9], [8, 9], [10, 9], [12, 9]).px('W', [2, 7], [3, 6], [3, 7], [19, 3], [19, 4]);
      l.px('W', [10, 4], [12, 3], [14, 2]).px('S', [11, 4], [13, 3]);
      return l.shift(x0, y0);
    };
    const tin = part().rect(36, 32, 42, 35, 'R').ell(39, 35.5, 3.5, 1.4, 'R').ell(39, 31.5, 3.5, 1.6, 'K').outline();
    tin.rect(36, 34, 42, 34, 'Y').px('U', [42, 33], [42, 35], [41, 36]).px('S', [37, 31], [38, 31]).arc(39, 31.5, 3.5, 1.6, 180, 360, 'Y');
    const brush = part().rrect(27, 38, 38, 39, 1, 'N').rect(28, 40, 37, 42, 'K').outline();
    brush.px('A', [28, 38], [29, 38], [30, 38]).px('S', [29, 41], [31, 41], [33, 41], [35, 41], [37, 41], [29, 42], [31, 42], [33, 42], [35, 42], [37, 42]);
    s.draw(box).draw(cloth).draw(shoe(13, 0)).draw(tin).draw(brush).draw(shoe(1, 30));
    return s.twinkle(10, 5, 'W', 2).twinkle(4, 26, 'W').px('Y', [6, 12], [40, 8], [9, 28]);
  }],

  ['bow tie gift', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'P').band(38, 38, 'V');
    // the lid, propped up behind
    const lid = part().poly([[9, 1], [34, 1], [36, 14], [7, 14]], 'V').outline();
    lid.edge('V', 'B', 'tl', { against: 'K' }).where((x, y) => (lid.get(x, y) === 'V' || lid.get(x, y) === 'B') && (y === 6 || y === 7 || (x >= 20 && x <= 23)), 'Y');
    lid.where((x, y) => lid.get(x, y) === 'Y' && (x === 23 || y === 7) && !(y === 6), 'O');
    const bow = part().ell(17, 6.5, 3.2, 2.2, 'Y').ell(26, 6.5, 3.2, 2.2, 'Y').rect(20, 5, 23, 8, 'Y').outline();
    bow.px('O', [16, 7], [17, 8], [18, 8], [25, 7], [26, 8], [27, 8], [23, 8], [22, 8], [23, 7]).px('W', [15, 5], [16, 5], [24, 5], [20, 5]).px('K', [17, 6], [26, 6]);
    // the box and its tissue paper
    const box = part().poly([[6, 16], [37, 16], [39, 32], [4, 32]], 'W').rect(4, 33, 39, 41, 'V');
    for (const x of [9.5, 14.5, 28.5, 33.5]) box.circ(x, 15.5, 2.2, 'W');
    box.circ(4.6, 20, 1.8, 'W').circ(3.8, 25, 1.8, 'W').circ(38.4, 20, 1.8, 'W').circ(39.2, 25, 1.8, 'W');
    box.outline();
    box.rect(4, 33, 39, 33, 'B').rect(4, 34, 4, 41, 'B').rect(20, 33, 23, 41, 'Y').rect(23, 33, 23, 41, 'O').rect(39, 34, 39, 41, 'K').edge('W', 'S', 'br', { against: 'K' });
    box.px('S', [9, 15], [10, 16], [14, 15], [15, 16], [29, 15], [28, 16], [34, 15], [33, 16], [7, 19], [8, 20], [36, 20], [35, 21], [6, 26], [7, 27], [37, 27], [36, 28]);
    const tie = part().poly([[20, 21], [11, 17.5], [9.5, 18.5], [9.5, 25.5], [11, 26.5], [20, 23]], 'R').poly([[23, 21], [32, 17.5], [33.5, 18.5], [33.5, 25.5], [32, 26.5], [23, 23]], 'R').outline();
    tie.shade('R', 'U', { against: 'K' }).line(18, 21, 14, 20, 'U').line(18, 23, 14, 24, 'U').line(25, 21, 29, 20, 'U').line(25, 23, 29, 24, 'U');
    tie.px('M', [11, 19], [12, 19], [11, 20], [31, 19], [32, 19]).px('W', [13, 22], [16, 19], [16, 25], [30, 22], [27, 19], [27, 25], [11, 23], [32, 21]);
    const knot = part().rrect(19, 19, 24, 25, 1, 'R').outline();
    knot.shade('R', 'U').px('M', [20, 20], [20, 21]);
    // a pair of gold cufflinks
    const links = part().circ(16.5, 29, 1.7, 'Y').circ(26.5, 29, 1.7, 'Y').outline();
    links.px('C', [16, 29], [17, 29], [26, 29], [27, 29], [16, 28], [26, 28]).px('B', [17, 30], [27, 30]).px('O', [18, 29], [28, 29]);
    return s.draw(lid).draw(bow).draw(box).draw(tie).draw(knot).draw(links);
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
    pole.px('W', [35, 2], [36, 2], [35, 3], [34, 6], [35, 6], [34, 28], [35, 28]).px('O', [38, 4], [37, 5], [38, 3]).px('V', [40, 7], [39, 8], [40, 29], [39, 30]);
    return s.draw(base).draw(rest).draw(chair).draw(arms).draw(lever).draw(pole);
  }],
];
