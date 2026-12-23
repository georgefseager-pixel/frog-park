// Gentlefrogs, part one: dressing well and good manners. 44 x 44.
// Polished, old-fashioned and a little grand: deep blues, plums, burgundy, gold and cream.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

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

export const pictures = [
  ["barber's chair", () => {
    const s = scene(S, S, 'C');
    for (let i = 2; i < S; i += 7) s.rect(i, 0, i, 33, 'W').rect(0, i, S - 1, i, 'W');
    s.checker(34, 43, 5, 'V', 'W').band(33, 33, 'K');
    const cx = 16.5;
    // a shelf of tonics on the wall
    const shelf = part().rect(0, 13, 6, 14, 'S').rect(0, 6, 2, 12, 'G').rect(1, 4, 1, 5, 'Y').rect(4, 9, 5, 12, 'O').rect(4, 8, 5, 8, 'Y').outline();
    shelf.px('D', [2, 7], [2, 8], [2, 9], [2, 10], [2, 11], [2, 12]).px('W', [0, 8], [1, 8], [0, 9], [1, 9]).px('Y', [4, 10], [4, 11]).rect(0, 13, 6, 13, 'W');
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
    return s.draw(shelf).draw(base).draw(rest).draw(chair).draw(arms).draw(lever).draw(pole);
  }],

  ['bow tie gift', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'P').band(38, 38, 'V');
    // the lid, propped up behind
    const lid = part().poly([[9, 1], [34, 1], [36, 14], [7, 14]], 'V').outline();
    lid.edge('V', 'B', 'tl', { against: 'K' }).where((x, y) => (lid.get(x, y) === 'V' || lid.get(x, y) === 'B') && (y === 6 || y === 7 || (x >= 20 && x <= 23)), 'Y');
    lid.where((x, y) => lid.get(x, y) === 'Y' && (x === 23 || y === 7) && !(y === 6), 'O');
    const bow = part().ell(17, 6.5, 3.2, 2.2, 'Y').ell(26, 6.5, 3.2, 2.2, 'Y').rect(20, 5, 23, 8, 'Y').outline();
    bow.px('O', [17, 7], [18, 7], [25, 7], [26, 7], [23, 8], [22, 8], [23, 7], [19, 8], [28, 8]).px('W', [15, 5], [16, 5], [24, 5], [25, 5], [20, 5]);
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
    const link = (x) => part().circ(x, 28.5, 2.2, 'Y').line(x + 2, 30, x + 4, 31, 'Y').outline().rect(x - 0.5, 28, x + 0.5, 29, 'C').px('W', [x - 1.5, 27]).px('B', [x + 0.5, 29]).px('O', [x + 1.5, 29], [x + 0.5, 30], [x + 3.5, 31]);
    return s.draw(lid).draw(bow).draw(box).draw(tie).draw(knot).draw(link(14.5)).draw(link(26.5));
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
    hat.px('M', [10, 15], [11, 15], [12, 15], [12, 16], [13, 16], [14, 16], [10, 16], [11, 16]);
    hat.arc(cx, 3, 8.7, 1.6, 15, 165, 'S').rect(11, 6, 12, 12, 'S').px('W', [11, 6], [11, 7], [12, 6]).rect(14, 6, 14, 12, 'V').rect(25, 6, 26, 12, 'V');
    hat.arc(cx, 19.5, 13, 2.2, 160, 215, 'S').arc(cx, 19.5, 11.5, 2, 60, 110, 'V');
    hat.outline();
    // the cane
    const cane = part().line(37, 6, 40, 43, 'A').line(38, 6, 41, 43, 'N').circ(37.5, 3.5, 2.3, 'Y').outline();
    cane.rect(36, 7, 39, 8, 'Y').px('W', [36, 2], [37, 2], [36, 3]).px('O', [39, 4], [38, 5], [39, 5], [39, 8], [39, 7], [37, 5], [39, 3], [38, 8], [37, 8]);
    // a pair of white gloves over the edge of the table
    const G1 = ['..WWWWWWWW.....', '.WWWWWWWWWW....', '.SSSSSSSSSS....', 'WWWWWWWWWWWW...', 'WWWSWWSWWSWWWW.', 'WWWSWWSWWSWWWWW', 'WWWWWWWWWWWW.WW', 'WW.WWW.WWW.WW.W', 'WW.WWW.WWW.WW..', '.W.WWW.WWW.WW..', '....WW.WWW..W..', '........W......'];
    const under = part().rows(26, 29, G1.slice(0, 7).map((r) => r.slice(0, 12))).outline().edge('W', 'S', 'br', { against: 'K' });
    const glove = part().rows(22, 31, G1).outline().px('S', [23, 40], [27, 41], [27, 40], [30, 42], [31, 41], [31, 40], [34, 41], [34, 40], [36, 37], [36, 38]);
    return s.draw(stand).draw(hat).draw(under).draw(glove).draw(cane);
  }],

  ['bouquet of roses', () => {
    const s = scene(S, S, 'V').dots('B', 8, 8, { x0: 3, y0: 3 });
    s.twinkle(3, 30, 'Y').twinkle(40, 33, 'Y').px('Y', [6, 38], [38, 26], [2, 22], [41, 41]);
    const wrap = part().poly([[2, 17], [40, 17], [24, 39], [18, 39]], 'W').outline();
    wrap.edge('W', 'S', 'tl', { against: 'K' });
    const stems = part().rect(18, 40, 23, 43, 'G').outline();
    stems.rect(20, 40, 20, 43, 'D').rect(23, 40, 23, 43, 'D');
    const leaves = part().ell(21, 14, 13, 9, 'D');
    for (const [x, y, d] of [[3, 20, 60], [39, 20, -60], [8, 3, 30], [34, 3, -30], [2.5, 8, 80], [39.5, 8, -80], [21, 1.5, 0]]) rell(leaves, x, y, 4, 2.2, d, 'G');
    leaves.outline().edge('G', 'D', 'br', { against: 'K' });
    // one rose, seen from above: 11 wide
    const R1 = ['...RRRRR...', '.RRMMMRRRR.', '.RMRRUUURR.', 'RRMRURRRURR', 'RMRURRMMRUR', 'RMRURMURRUR', 'RRRURUURRUR', 'RRURRRRRURR', '.RRUUUUURR.', '.RRRRRRRRR.', '...RRRRR...'];
    const rose = (x, y) => part().rows(x - 5, y - 5, R1).outline().edge('R', 'U', 'br', { against: 'K' });
    s.draw(wrap).draw(leaves).draw(stems);
    for (const [x, y] of [[15, 6], [27, 6], [9, 14], [33, 14], [21, 13], [15, 21], [27, 21]]) s.draw(rose(x, y));
    // the front of the paper, and the ribbon
    const front = part().poly([[2, 18], [21, 30], [23, 39], [18, 39]], 'W').poly([[40, 18], [21, 30], [19, 39], [24, 39]], 'W').outline();
    front.edge('W', 'S', 'br', { against: 'K', depth: 2 }).line(21, 31, 21, 38, 'S').px('Y', [8, 24], [12, 28], [15, 27], [34, 24], [30, 28], [27, 27], [10, 25], [32, 25]);
    const bow = part().poly([[19, 35], [14, 42], [17, 42], [20, 37]], 'P').poly([[22, 35], [27, 42], [24, 42], [21, 37]], 'P').ell(15.5, 33.5, 3.6, 2.4, 'P').ell(25.5, 33.5, 3.6, 2.4, 'P').rect(19, 32, 22, 35, 'P').outline();
    bow.shade('P', 'V', { against: 'K' }).px('M', [13, 32], [14, 32], [23, 32], [24, 32], [19, 32]).px('K', [15, 33], [16, 34], [26, 33], [25, 34]);
    const tag = part().rect(31, 36, 36, 41, 'W').outline();
    tag.px('R', [32, 38], [34, 38], [32, 39], [33, 39], [34, 39], [33, 40]).px('S', [36, 37], [36, 38], [36, 39], [36, 40], [36, 41]);
    return s.draw(front).line(26, 34, 31, 36, 'K').draw(bow).draw(tag).px('R', [5, 41], [6, 41], [5, 42], [10, 36]).px('M', [6, 42], [11, 36]);
  }],

  ["tailor's dummy", () => {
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

  ['shoe shine', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 3, y1: 28 });
    s.band(31, 43, 'A').band(31, 31, 'N').band(37, 37, 'O').band(43, 43, 'O');
    // the box, with a foot rest on top
    const box = part().rect(12, 21, 33, 34, 'N').rect(10, 19, 35, 20, 'N').rect(21, 15, 24, 18, 'N').rrect(13, 13, 32, 14, 1, 'N').outline();
    box.shade('N', 'U', { against: 'K' }).rect(32, 21, 32, 33, 'U').rect(10, 19, 34, 19, 'A').rect(14, 13, 30, 13, 'A').rect(12, 21, 12, 32, 'A').rect(21, 15, 21, 18, 'A');
    box.rect(15, 24, 30, 24, 'K').rect(15, 30, 30, 30, 'K').rect(15, 24, 15, 30, 'K').rect(30, 24, 30, 30, 'K').rect(22, 27, 23, 27, 'Y');
    box.px('Y', [12, 21], [13, 21], [12, 22], [32, 21], [31, 21], [32, 22], [32, 33], [31, 33], [32, 32]);
    const cloth = part().poly([[27, 18], [36, 18], [37, 21], [33, 28], [28, 21]], 'Y').outline();
    cloth.shade('Y', 'O').line(31, 20, 32, 25, 'O').line(34, 20, 33, 23, 'O').px('W', [28, 18], [29, 18], [28, 19]);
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

  ['pocket square', () => {
    const s = scene(S, S, 'B');
    upright(s, 'V', 6, 1, { x0: 3 });
    // the square, folded to three points
    const point = (pts, mid) => { const l = part().poly(pts, 'W'); return l.where((x, y) => l.get(x, y) === 'W' && x > mid, 'S').outline(); };
    const p1 = point([[23, 29], [26, 15], [31, 28]], 26), p3 = point([[34, 27], [39, 12], [42, 26]], 39), p2 = point([[27, 29], [32, 8], [38, 27]], 32);
    for (const [l, x, y] of [[p1, 26, 15], [p3, 39, 12], [p2, 32, 8]]) {
      l.edge('W', 'R', 'l', { against: 'K' }).px('R', [x, y]);
      for (const [dx, dy] of [[-1, 5], [1, 8], [-2, 10], [0, 12], [2, 14], [-3, 15]]) if ('WS'.includes(l.get(x + dx, y + dy) || '.')) l.px('P', [x + dx, y + dy]);
    }
    const welt = part().poly([[21, 28], [43, 26], [43, 28], [21, 30]], 'V').outline();
    welt.px('B', [22, 28], [23, 28], [24, 28], [25, 28], [26, 28], [27, 28]);
    // shirt and tie
    const shirt = part().poly([[0, 0], [9, 0], [2, 43], [0, 43]], 'W');
    shirt.poly([[0, 3], [2, 5], [3, 16], [1, 43], [0, 43]], 'R').outline();
    shirt.where((x, y) => shirt.get(x, y) === 'R' && (x + y) % 6 < 2, 'U').where((x, y) => shirt.get(x, y) === 'R' && (x + y) % 6 === 3, 'Y').line(2, 4, 5, 8, 'S').line(5, 8, 7, 2, 'S').px('S', [4, 14], [4, 18], [3, 22], [3, 26], [2, 30]);
    // the lapel, with a rose in the buttonhole
    const lapel = part().poly([[8, 0], [20, 0], [24, 7], [19, 9], [23, 13], [8, 43], [2, 43]], 'V').outline();
    lapel.line(18, 9, 10, 3, 'K').line(17, 12, 6, 36, 'B').line(18, 12, 7, 36, 'B').line(12, 1, 16, 5, 'B').px('C', [17, 13], [16, 15], [15, 17], [17, 12], [16, 14], [13, 2], [14, 3]);
    const bloom = part().rows(9, 16, ['..RRR..', '.RMRRR.', 'RMRUURR', 'RMURMUR', 'RRUURUR', '.RRRRR.', '..RRR..']).rows(14, 22, ['.GGG.', 'GGGGG', '.GGGG', '..GG.']).outline();
    bloom.px('D', [17, 24], [18, 24], [17, 23], [18, 23], [17, 25]).px('M', [11, 16], [12, 16]);
    return s.draw(p1).draw(p3).draw(p2).draw(welt).draw(shirt).draw(lapel).draw(bloom).rect(12, 38, 14, 40, 'K').px('Y', [12, 38], [13, 38], [12, 39], [14, 38]).px('O', [13, 39], [14, 39], [13, 40], [12, 40], [14, 40]);
  }],

  ['coat stand', () => {
    const s = scene(S, S, 'A');
    upright(s, 'W', 6, 1, { x0: 2, y1: 35 });
    s.rect(0, 36, 25, 38, 'W').rect(0, 36, 25, 36, 'S');
    // the front door
    s.rect(26, 0, 28, 38, 'W').rect(28, 0, 28, 38, 'S').rect(29, 0, 43, 38, 'G');
    for (const [y0, y1] of [[2, 16], [24, 35]]) s.rect(32, y0, 41, y0, 'D').rect(32, y1, 41, y1, 'D').rect(32, y0, 32, y1, 'D').rect(41, y0, 41, y1, 'D').rect(40, y0 + 1, 40, y1 - 1, 'D').rect(33, y1 - 1, 40, y1 - 1, 'D');
    s.rect(35, 19, 41, 21, 'Y').rect(36, 20, 40, 20, 'K').circ(31.5, 20, 1.5, 'Y').px('W', [31, 19]).px('O', [32, 21], [41, 21], [40, 21], [39, 21], [41, 20], [31, 21], [38, 21], [37, 21]).px('K', [31, 24], [31, 25]);
    s.band(39, 43, 'N').band(39, 39, 'K').rect(28, 41, 43, 43, 'U').rect(28, 41, 43, 41, 'R');
    // the stand
    const stand = part().rect(13, 3, 14, 38, 'N').circ(13.5, 2, 1.7, 'N');
    capsule(stand, 13, 37.5, 6.5, 41, 0.9, 'N');
    capsule(stand, 14, 37.5, 20.5, 41, 0.9, 'N');
    stand.curve([13, 9], [8, 9], [7, 4], 'N').curve([14, 9], [19, 9], [20, 5], 'N').curve([13, 10], [8, 10], [6, 4], 'N').curve([14, 10], [19, 10], [21, 5], 'N');
    stand.curve([14, 17], [19, 17], [20, 13], 'N').curve([14, 18], [19, 18], [21, 13], 'N').outline();
    stand.rect(13, 3, 13, 38, 'A').px('A', [13, 1], [12, 2]);
    // the coat
    const coat = part().poly([[7, 7], [10, 7], [15, 11], [16, 13], [16, 28], [13, 28], [13, 33], [4, 33], [4, 28], [1, 28], [1, 13], [2, 11]], 'P').outline();
    coat.rect(4, 14, 4, 28, 'K').rect(13, 14, 13, 28, 'K').edge('P', 'V', 'br', { against: 'K' });
    coat.rect(1, 26, 3, 28, 'V').rect(14, 26, 16, 28, 'V').px('Y', [2, 27], [15, 27]);
    coat.poly([[6, 9], [7, 8], [8, 13], [8, 15], [6, 11]], 'V').poly([[11, 9], [10, 8], [9, 13], [9, 15], [11, 11]], 'V').rect(8, 8, 9, 12, 'R').px('U', [9, 9], [9, 10], [9, 11], [9, 12], [8, 12]);
    coat.rect(9, 16, 9, 33, 'K').px('Y', [7, 18], [7, 22], [7, 26], [11, 18], [11, 22], [11, 26]).rect(5, 29, 7, 29, 'V').rect(10, 29, 12, 29, 'V');
    coat.px('M', [1, 14], [1, 15], [1, 16], [2, 12], [3, 11], [5, 13], [5, 14], [5, 15]);
    // a hat and a scarf on the other hooks
    const hat = part().ell(19.5, 3, 3.6, 3.2, 'K').rect(15, 5, 24, 5, 'K').outline();
    hat.rect(16, 4, 23, 4, 'U').px('S', [18, 1], [17, 2], [18, 2]).px('R', [16, 4], [17, 4], [18, 4]);
    const scarf = part().rect(19, 13, 21, 31, 'R').outline();
    for (let y = 15; y <= 30; y += 4) scarf.rect(19, y, 21, y + 1, 'W');
    scarf.rect(21, 13, 21, 31, 'U').where((x, y) => scarf.get(x, y) === 'U' && (y - 15) % 4 < 2 && y >= 15, 'S').px('K', [20, 32]).px('R', [19, 32], [21, 32]);
    return s.draw(stand).draw(coat).draw(hat).draw(scarf);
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

  ['dressing table', () => {
    const s = scene(S, S, 'P');
    upright(s, 'V', 7, 1, { x0: 3, y1: 22 });
    s.band(23, 23, 'K').band(24, 29, 'A').band(30, 30, 'K').band(31, 43, 'N').band(29, 29, 'O');
    for (const x of [2, 23]) s.rect(x, 33, x + 18, 33, 'K').rect(x, 33, x, 43, 'K').rect(x + 18, 33, x + 18, 43, 'K').rect(x + 1, 34, x + 17, 34, 'A').rect(x + 8, 38, x + 10, 39, 'Y').px('O', [x + 10, 39], [x + 9, 40]).px('K', [x + 8, 40], [x + 10, 40]);
    // the looking glass
    const glass = part().rect(13, 7, 30, 23, 'Y').ell(21.5, 7, 9, 6, 'Y').outline();
    glass.edge('Y', 'O', 'br', { against: 'K' }).where((x, y) => (x >= 15 && x <= 28 && y >= 7 && y <= 21) || ((x - 21.5) / 7) ** 2 + ((y - 7) / 4.2) ** 2 <= 1, 'C');
    glass.edge('C', 'K', 'tlbr', { against: 'YO' }).edge('C', 'B', 'br', { against: 'K' });
    glass.line(16, 9, 19, 5, 'W').line(17, 9, 20, 5, 'W').px('W', [21.5, 1], [21, 1], [27, 17], [26, 18], [27, 16]);
    // somebody is checking his bow tie
    const face = part().ell(21.5, 15.5, 4.2, 3.2, 'G').circ(19, 12.3, 1.6, 'G').circ(24, 12.3, 1.6, 'G').rect(18, 20, 25, 21, 'B').outline();
    face.px('K', [19, 12], [19, 13], [24, 12], [24, 13], [20, 16], [21, 17], [22, 17], [23, 16]).px('R', [18, 16], [25, 16], [20, 20], [23, 20], [20, 21], [23, 21]).px('U', [21, 20], [22, 20]).px('W', [21, 21], [22, 21]);
    // cologne, with a puffer
    const scent = part().rrect(4, 16, 10, 26, 1, 'B').rect(6, 13, 8, 15, 'Y').rect(5, 11, 9, 12, 'Y').circ(1.5, 13.5, 1.8, 'R').outline();
    scent.rect(9, 17, 10, 26, 'V').rect(5, 26, 10, 26, 'V').rect(5, 17, 5, 23, 'C').px('W', [5, 17], [5, 18], [6, 17]).rect(6, 20, 8, 23, 'W').px('Y', [7, 21], [7, 22], [6, 21], [8, 22]).px('U', [2, 14], [2, 15], [1, 15], [3, 14], [0, 15]).px('O', [9, 12], [8, 15]);
    // a shaving brush on its stand
    const brush = part().poly([[35, 19], [38, 19], [41, 12], [32, 12]], 'W').ell(36.5, 12, 4.5, 2, 'W').rect(35, 20, 38, 22, 'U').rrect(34, 23, 39, 26, 1, 'U').outline();
    brush.rect(35, 20, 38, 20, 'Y').edge('W', 'S', 'br', { against: 'K' }).px('S', [34, 12], [35, 14], [36, 11], [36, 16], [38, 12], [37, 15], [39, 14]).px('R', [34, 24], [35, 23], [35, 21]).px('O', [38, 20]);
    // the comb
    const comb = part().rect(12, 26, 31, 27, 'W');
    for (let x = 12; x <= 31; x += x < 22 ? 2 : 3) comb.rect(x, 28, x, 29, 'W');
    comb.rect(31, 28, 31, 29, 'W').outline().rect(13, 27, 31, 27, 'S');
    return s.draw(glass).draw(face).draw(scent).draw(brush).draw(comb);
  }],

  ['invitation', () => {
    const s = scene(S, S, 'D');
    for (let i = 1; i < S - 1; i += 2) s.px('Y', [i, 1], [i, 42], [1, i], [42, i]);
    const flap = part().poly([[4, 19], [39, 19], [21.5, 4]], 'U').outline();
    flap.px('R', [10, 16], [14, 13], [18, 10], [25, 10], [29, 13], [33, 16], [8, 18], [35, 18]);
    // the card
    const card = part().rect(9, 3, 34, 24, 'W').outline();
    card.rect(10, 4, 33, 4, 'Y').rect(10, 4, 10, 20, 'Y').rect(33, 4, 33, 20, 'Y').rows(19, 6, ['Y.Y.Y', 'YYYYY', '.YYY.']).px('O', [33, 5], [33, 7], [33, 9], [33, 11], [33, 13], [33, 15], [33, 17]);
    for (const [y, x0, x1] of [[11, 13, 30], [13, 15, 28], [15, 13, 30], [17, 17, 26]]) for (let x = x0; x <= x1; x++) if ((x * 7 + y) % 5 !== 0) card.px('V', [x, y + (x % 3 === 0 ? -1 : 0)]);
    // the envelope
    const env = part().rect(4, 20, 39, 39, 'W').outline();
    env.shade('W', 'S', { against: 'K' }).line(4, 20, 21, 31, 'S').line(39, 20, 22, 31, 'S').line(4, 39, 15, 29, 'S').line(39, 39, 28, 29, 'S');
    const seal = part().circ(21.5, 30.5, 3.3, 'R').outline();
    seal.shade('R', 'U', { against: 'K' }).arc(21.5, 30.5, 1.9, 1.9, 0, 360, 'U').px('M', [20, 28], [21, 28], [19, 29]).px('R', [21, 30], [22, 30], [21, 31], [22, 31]);
    // a red rose, tied with a ribbon
    const R1 = ['...RRRRR...', '.RRMMMRRRR.', '.RMRRUUURR.', 'RRMRURRRURR', 'RMRURRMMRUR', 'RMRURMURRUR', 'RRRURUURRUR', 'RRURRRRRURR', '.RRUUUUURR.', '.RRRRRRRRR.', '...RRRRR...'];
    const stem = part().line(10, 39, 38, 41, 'G').line(10, 40, 38, 42, 'G');
    rell(stem, 20, 37.5, 3.2, 1.6, -20, 'G');
    rell(stem, 34, 39, 3, 1.5, -20, 'G');
    stem.outline().px('D', [19, 38], [20, 37], [21, 37], [33, 39], [34, 39], [35, 38]);
    const tie = part().ell(25, 38.5, 2, 1.5, 'P').ell(29, 38.5, 2, 1.5, 'P').rect(26, 39, 28, 42, 'P').outline();
    tie.px('V', [27, 41], [28, 41], [28, 40], [25, 39], [30, 39]).px('M', [24, 38], [28, 38]);
    const rose = part().rows(1, 32, R1).outline().edge('R', 'U', 'br', { against: 'K' });
    return s.draw(flap).draw(card).draw(env).draw(seal).draw(stem).draw(tie).draw(rose);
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
    const handle = part().line(19, 8, 41, 3, 'A').line(19, 9, 41, 4, 'O').outline();
    handle.px('Y', [21, 7], [21, 8], [22, 7], [22, 8], [40, 3], [40, 4]).px('R', [42, 2], [43, 1], [43, 3]);
    const plume = part().ell(9, 8.5, 6.5, 6, 'P').poly([[20, 7], [20, 10], [9, 14.5], [9, 2.5]], 'P');
    for (const [x, y] of [[3, 5], [2, 9], [3.5, 12.5], [7, 14.5], [6.5, 2.5], [11, 2.5], [11.5, 14.5]]) plume.circ(x, y, 2.3, 'P');
    plume.outline();
    for (const [x, y] of [[5, 6], [5, 11], [9, 4.5], [9, 8.5], [9, 12.5], [13, 6.5], [13, 10.5], [16, 8.5]]) plume.arc(x, y, 2, 2.2, 100, 260, 'V');
    plume.px('M', [3, 4], [4, 3], [6, 2], [7, 1], [11, 1], [12, 2], [2, 8], [1, 9], [8, 6], [12, 4], [4, 9]);
    s.draw(book).draw(handle).draw(plume);
    return s.twinkle(26, 12, 'W').px('W', [16, 1], [33, 9]).px('Y', [30, 13], [37, 8]);
  }],

  ["gentleman's bicycle", () => {
    const s = scene(S, S, 'C');
    s.cloud(22, 8, 12, 'W').cloud(4, 6, 8, 'W').rows(15, 12, ['K.K', '.K.']).rows(27, 3, ['K.K', '.K.']);
    s.band(36, 38, 'G').band(36, 36, 'D').band(39, 43, 'A').px('D', [3, 37], [4, 37], [15, 38], [24, 37], [25, 37], [40, 38], [35, 37]);
    s.rect(4, 41, 17, 41, 'O').rect(26, 41, 39, 41, 'O').px('O', [2, 43], [41, 43], [21, 42], [22, 42]);
    const wheel = (cx, cy) => {
      const l = part().circ(cx, cy, 8.7, 'K').circ(cx, cy, 7.5, 'S');
      l.where((x, y) => Math.hypot(x - cx, y - cy) <= 6.6, '.');
      for (let k = 0; k < 8; k++) l.line(cx, cy, cx + Math.cos(k * 0.785 + 0.2) * 7, cy + Math.sin(k * 0.785 + 0.2) * 7, 'S');
      return l.circ(cx, cy, 1.2, 'K');
    };
    const tube = (l, x0, y0, x1, y1) => (Math.abs(x1 - x0) > Math.abs(y1 - y0) ? l.line(x0, y0, x1, y1, 'R').line(x0, y0 + 1, x1, y1 + 1, 'U') : l.line(x0, y0, x1, y1, 'R').line(x0 + 1, y0, x1 + 1, y1, 'U'));
    const guards = part().arc(10.5, 31.5, 10, 10, 195, 335, 'U').arc(32.5, 31.5, 10, 10, 215, 305, 'U');
    const frame = part().line(3, 20, 17, 20, 'K').line(5, 21, 10, 31, 'K');
    tube(frame, 17, 19, 10, 31);
    tube(frame, 20, 32, 10, 31);
    tube(frame, 17, 19, 20, 32);
    tube(frame, 30, 20, 20, 32);
    tube(frame, 17, 19, 29, 18);
    tube(frame, 29, 15, 30, 21);
    tube(frame, 30, 21, 32, 31);
    frame.line(17, 18, 17, 17, 'K').line(29, 15, 29, 13, 'K').line(25, 12, 31, 11, 'K').line(31, 11, 33, 13, 'K').px('Y', [28, 10], [28, 11]);
    frame.circ(20, 32.5, 2.3, 'Y').px('K', [20, 32], [20, 33]).line(21, 34, 23, 36, 'K').rect(22, 37, 25, 37, 'K').px('O', [21, 34], [22, 33]);
    const saddle = part().poly([[13, 15], [19, 15], [20, 16], [13, 16]], 'K').rect(23, 11, 24, 12, 'N').outline();
    saddle.px('S', [14, 15], [15, 15], [16, 15]);
    // a satchel on the carrier
    const bag = part().rrect(3, 14, 10, 19, 1, 'N').outline();
    bag.rect(3, 14, 10, 15, 'A').rect(6, 16, 7, 17, 'Y').px('O', [7, 17]).px('K', [5, 12], [6, 12], [7, 12], [8, 12], [4, 13], [9, 13]).edge('N', 'U', 'br', { against: 'K' });
    // the basket, with flowers and a loaf
    const loaf = part();
    capsule(loaf, 38.5, 10, 41, 3, 1.4, 'O');
    loaf.outline().px('A', [39, 8], [40, 6], [41, 4]).px('N', [40, 9], [41, 7]);
    const posy = part().circ(34.5, 6.5, 1.7, 'M').circ(37, 4, 1.7, 'R').circ(36.5, 8, 1.5, 'Y').outline();
    posy.px('Y', [34, 6]).px('U', [37, 4]).px('O', [36, 8]).px('G', [33, 9], [34, 9], [35, 10], [38, 7]);
    const basket = part().poly([[32, 10], [42, 10], [40, 19], [34, 19]], 'A').outline();
    basket.rect(32, 10, 42, 10, 'N');
    for (let y = 12; y <= 18; y += 2) for (let x = 33; x <= 41; x++) if (basket.get(x, y) === 'A' && (x + y / 2) % 2 === 0) basket.px('N', [x, y]);
    basket.edge('A', 'O', 'r', { against: 'K' });
    return s.draw(wheel(10.5, 31.5)).draw(wheel(32.5, 31.5)).draw(guards).draw(frame).draw(saddle).draw(bag).draw(loaf).draw(posy).draw(basket);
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
    const nap = part();
    capsule(nap, 15.5, 30, 27.5, 21, 2.6, 'B');
    nap.outline().edge('B', 'V', 'br', { against: 'K' }).edge('B', 'C', 't', { against: 'K' });
    const ring = part();
    capsule(ring, 19.6, 22.8, 23.4, 28.2, 1.3, 'Y');
    ring.outline().edge('Y', 'O', 'br', { against: 'K' }).px('W', [19, 22], [20, 23]);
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
];
