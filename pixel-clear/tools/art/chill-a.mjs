// Learn to Chill, first half: calm things. 40 x 40.
// Everything Cino lays out to help Gecko unwind: soft colours, slow shapes
// and plenty of quiet space round each one.
import { scene, layer } from './draw.mjs';

const S = 40;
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

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Rubs out every cell where test(x, y) is true.
const rub = (l, test) => l.where(test, '.');

// One smooth pebble with a crescent of shadow, outlined.
const pebble = (cx, cy, rx, ry, c, lo, off = 1.3) => {
  const p = part().ell(cx, cy, rx, ry, c).outline();
  crescent(p, c, lo, cx, cy, rx, ry, off);
  return p;
};

const drawn = [
  ['yoga mat', () => {
    const s = scene(S, S, 'P');
    s.band(24, 25, 'W').band(26, 39, 'A');
    s.px('N', [2, 26], [2, 27], [2, 28], [2, 29], [38, 30], [38, 31], [38, 32], [38, 33]);
    s.twinkle(24, 4, 'W').px('W', [3, 2], [28, 8], [18, 6], [8, 3]);
    // a snake plant in the corner
    const plant = part();
    capsule(plant, 32.5, 18, 31, 7, 1.5, 'G');
    capsule(plant, 35, 18, 35.5, 3.5, 1.6, 'G');
    capsule(plant, 37, 18, 38, 9, 1.4, 'G');
    plant.outline();
    plant.line(32, 17, 31, 8, 'D').line(35, 17, 35, 5, 'D').line(37, 17, 38, 10, 'D');
    const pot = part().poly([[30, 18], [38, 18], [37, 24], [31, 24]], 'N').outline();
    pot.rect(30, 18, 38, 18, 'A');
    // two foam blocks
    const b1 = part().rrect(2, 13, 16, 21, 1, 'M').outline();
    b1.shade('M', 'U', { depth: 2 }).rect(3, 13, 15, 13, 'W');
    const b2 = part().rrect(4, 5, 14, 11, 1, 'M').outline();
    b2.shade('M', 'U', { depth: 2 }).rect(5, 5, 13, 5, 'W');
    // the carrying strap, looping up between its two bands
    const loop = part().where((x, y) => y <= 21 && ((x - 25.5) / 5.6) ** 2 + ((y - 21) / 12.5) ** 2 <= 1 && ((x - 25.5) / 3.6) ** 2 + ((y - 21) / 10.5) ** 2 > 1, 'Y').outline();
    loop.edge('Y', 'O', 'r');
    const mat = part().rrect(10, 21, 35, 34, 3, 'C').ell(10, 27.5, 5.4, 7, 'C').outline();
    mat.shade('C', 'B', { depth: 2 }).rect(18, 23, 33, 23, 'W');
    mat.arc(10, 27.5, 5.7, 7.4, -78, 78, 'K');
    mat.rows(5, 21, ['..........', '..........', '...BBBB...', '..B....B..', '.B......B.', '.B..BB..B.', '.B.B..B.B.', '.B.B..B.B.', '.B.B.BB.B.', '.B.B....B.', '.B..BBBB..', '..B.......', '...BBBBB..', '..........']);
    for (const x of [19, 28]) mat.rect(x, 21, x + 4, 34, 'K').rect(x + 1, 21, x + 3, 34, 'Y').rect(x + 1, 32, x + 3, 34, 'O').px('W', [x + 1, 22], [x + 1, 23]);
    mat.rect(20, 26, 22, 28, 'W').px('K', [21, 27]);
    s.draw(plant).draw(pot).draw(b1).draw(b2).draw(loop);
    s.ell(21.5, 36, 16, 1.3, 'N');
    return s.draw(mat);
  }],

  ['meditation cushion', () => {
    const s = scene(S, S, 'U');
    s.dots('M', 8, 7, { x0: 3, y0: 4, y1: 26 });
    s.band(30, 39, 'N').rect(0, 30, 39, 30, 'A').px('A', [2, 38], [3, 38], [4, 38], [30, 37], [31, 37], [32, 37], [18, 38], [19, 38]);
    // a hanging scroll with one brushed circle
    const scroll = part().rect(28, 3, 36, 12, 'W').rect(27, 2, 37, 2, 'N').rect(27, 13, 37, 13, 'N').outline();
    scroll.edge('W', 'S', 'r').circ(32, 6, 2, 'R').px('K', [29, 11], [30, 10], [31, 11], [32, 10], [33, 9], [34, 10], [35, 11]);
    s.px('K', [32, 0]);
    // flat square mat, round cushion on top
    const mat = part().rrect(7, 29, 38, 34, 2, 'P').outline();
    mat.shade('P', 'V', { depth: 2 }).px('Y', [8, 31], [8, 32], [37, 31], [37, 32]);
    const zafu = part().ell(22.5, 21.5, 12.5, 7.5, 'O').outline();
    zafu.edge('O', 'R', 'b', { against: 'K' });
    // the lighter top, and the gathers running down the side
    zafu.swap('O', 'Y', (x, y) => ((x - 22.5) / 10.6) ** 2 + ((y - 18.6) / 3.9) ** 2 <= 1);
    for (const x of [12, 15, 18, 21, 24, 27, 30, 33]) for (let y = 20; y <= 28; y++) if (zafu.get(x, y) === 'O' && zafu.get(x, y - 1) !== 'Y') zafu.set(x, y, 'R');
    zafu.arc(22.5, 18.6, 8, 2.2, 190, 255, 'W').px('O', [22, 18], [23, 18], [22, 19], [23, 19]);
    // incense in a little dish, smoke curling up
    s.draw(scroll).draw(mat).draw(zafu);
    s.rect(4, 17, 4, 33, 'A').px('R', [4, 16]);
    const dish = part().ell(4, 35.5, 3.6, 1.9, 'W').outline();
    dish.shade('W', 'S');
    for (let y = 14; y >= 2; y--) s.px('W', [4 + Math.round(2.2 * Math.sin((14 - y) * 0.42)), y]);
    s.px('W', [5, 1], [7, 4], [8, 2]);
    return s.draw(dish);
  }],

  ['zen garden', () => {
    const s = scene(S, S, 'D');
    const tray = part().rrect(2, 3, 37, 36, 2, 'N').outline();
    tray.rect(3, 4, 36, 4, 'A').rect(3, 5, 3, 35, 'A');
    tray.rect(5, 6, 34, 33, 'W').rect(5, 6, 34, 6, 'S').rect(5, 7, 5, 33, 'S');
    // raked rings round the stones, straight furrows across the rest
    const marks = part().arc(13, 13.5, 6.5, 5.5, 0, 360, 'A').arc(13, 13.5, 9.5, 8.5, 0, 360, 'A').arc(13.5, 28, 5, 3.5, 0, 360, 'A');
    for (const y of [24, 27, 30]) for (let x = 6; x <= 33; x++) {
      if (((x - 13.5) / 6.6) ** 2 + ((y - 28) / 5) ** 2 > 1 && !(x >= 24 && y <= 27)) marks.set(x, y, 'A');
    }
    for (const y of [9, 12, 15, 18, 21]) for (let x = 24; x <= 33; x++) if (x < 27 || x > 31) marks.set(x, y, 'A');
    tray.where((x, y) => tray.get(x, y) === 'W' && marks.get(x, y) === 'A', 'A');
    const rock = (cx, cy, rx, ry) => { const r = part().ell(cx, cy, rx, ry, 'S').outline(); r.shade('S', 'V'); return r; };
    const rake = part().rect(29, 8, 29, 21, 'A').rect(26, 22, 32, 23, 'A').px('A', [26, 24], [26, 25], [28, 24], [28, 25], [30, 24], [30, 25], [32, 24], [32, 25]).outline();
    rake.px('N', [29, 8], [29, 9], [29, 10]).rect(26, 23, 32, 23, 'N');
    const moss = part().ell(13.5, 16.5, 2.4, 1.3, 'G').ell(10.3, 29.6, 1.8, 1.1, 'G').outline();
    moss.px('D', [14, 17], [15, 17], [11, 30]);
    s.draw(tray).draw(rock(11, 13, 3.6, 3).px('W', [9, 11], [10, 11], [9, 12])).draw(rock(16.2, 14.8, 1.9, 1.5)).draw(moss).draw(rock(14, 27.6, 2.6, 2).px('W', [13, 26])).draw(rake);
    return s.px('M', [22, 30], [23, 30], [22, 31], [31, 29], [32, 29], [32, 30], [8, 21], [9, 21], [8, 22], [21, 8], [22, 8]);
  }],

  ['balancing stones', () => {
    const s = scene(S, S, 'P');
    s.band(7, 14, 'M').band(15, 23, 'O').band(24, 39, 'B');
    for (let x = 0; x < S; x += 6) s.rect(x, 6, x + 2, 6, 'M').rect(x + 3, 14, x + 5, 14, 'O');
    s.rect(26, 3, 34, 3, 'M').rect(30, 4, 37, 4, 'M').rect(1, 10, 8, 10, 'W').rect(0, 11, 5, 11, 'W').rect(28, 18, 37, 18, 'Y').rect(31, 19, 39, 19, 'Y');
    // the sun going down, and its path across the water
    s.where((x, y) => y <= 23 && (x - 7) ** 2 + (y - 24) ** 2 <= 36, 'Y').where((x, y) => y <= 23 && (x - 7) ** 2 + (y - 24) ** 2 <= 9, 'W');
    for (let i = 0; i < 4; i++) s.rect(2 + i, 25 + i * 2, 12 - i, 25 + i * 2, 'Y');
    s.where((x, y) => y <= 23 && ((x - 33) / 9) ** 2 + ((y - 24) / 3.5) ** 2 <= 1, 'V');
    s.rect(27, 26, 33, 26, 'C').rect(31, 29, 38, 29, 'C').rect(0, 34, 2, 34, 'C').rect(35, 33, 39, 33, 'C').rect(30, 37, 34, 37, 'C');
    s.px('V', [30, 9], [31, 10], [32, 9], [34, 11], [35, 12], [36, 11]);
    const rock = part().ell(20, 40.5, 19, 6, 'S').outline();
    crescent(rock, 'S', 'V', 20, 40.5, 19, 6, 2);
    rock.px('W', [8, 37], [9, 36], [10, 36], [15, 36], [16, 36]);
    s.draw(rock);
    for (const [cx, cy, rx, ry, c, lo] of [[20, 29.5, 8.5, 3.9, 'A', 'N'], [21, 21.5, 6.5, 3.4, 'P', 'V'], [19.5, 15, 5.5, 2.9, 'W', 'S'], [20.5, 9.5, 4, 2.4, 'S', 'V'], [20, 5, 2.6, 1.9, 'A', 'N']]) {
      s.draw(pebble(cx, cy, rx, ry, c, lo));
    }
    return s.px('W', [14, 28], [15, 27], [16, 27], [17, 20], [18, 19], [18, 8], [19, 8]).px('N', [22, 30], [25, 29], [18, 31]);
  }],

  ['singing bowl', () => {
    const s = scene(S, S, 'V');
    s.arc(19.5, 14, 16, 12.5, 188, 352, 'P').arc(19.5, 14, 19, 15.5, 196, 344, 'P');
    s.twinkle(13, 5, 'W').twinkle(27, 6, 'W').px('W', [20, 3], [7, 10], [33, 11]);
    s.band(30, 39, 'N').rect(0, 30, 39, 30, 'A');
    const cush = part().ell(19.5, 27, 12, 4, 'R').outline();
    cush.shade('R', 'U', { depth: 2 });
    for (let x = 9; x <= 30; x += 3) cush.px('Y', [x, 28 - (Math.abs(x - 19.5) > 8 ? 1 : 0)]);
    const bowl = part().where((x, y) => y >= 14 && ((x - 19.5) / 13) ** 2 + ((y - 14) / 11.5) ** 2 <= 1, 'Y').ell(19.5, 14, 13, 4, 'Y').outline();
    bowl.swap('Y', 'O', (x, y) => y > 15 && ((x - 17) / 13) ** 2 + ((y - 11.5) / 11.5) ** 2 > 1);
    bowl.arc(19.5, 14, 12.4, 6.5, 14, 166, 'O');
    bowl.ell(19.5, 14, 11.2, 2.7, 'O').arc(19.5, 14, 11.2, 2.7, 185, 355, 'R');
    bowl.px('W', [10, 12], [11, 11], [12, 11], [10, 17], [10, 18], [11, 19]);
    const mallet = part();
    capsule(mallet, 6, 35.5, 20, 35.5, 1.1, 'A');
    capsule(mallet, 22, 35.5, 32, 35.5, 2.1, 'M');
    mallet.outline();
    mallet.edge('M', 'U', 'b', { against: 'K' }).edge('A', 'N', 'b', { against: 'K' }).px('W', [22, 34], [23, 34]).px('U', [26, 34], [26, 35], [26, 36], [30, 34], [30, 35], [30, 36]);
    return s.draw(cush).draw(bowl).draw(mallet);
  }],

  ['wind chimes', () => {
    const s = scene(S, S, 'C');
    s.cloud(33, 27, 11, 'W').cloud(3, 33, 10, 'W');
    s.curve([25, 37], [31, 34], [37, 36], 'W').px('W', [38, 37], [37, 38]).curve([0, 22], [3, 20], [5, 23], 'W');
    const branch = part();
    capsule(branch, -2, 3, 41, 1.5, 1.3, 'N');
    branch.outline().px('A', [3, 2], [4, 2], [5, 2], [14, 2], [15, 2], [16, 2], [30, 1], [31, 1], [32, 1]);
    const leaves = part();
    rell(leaves, 3, 7, 3, 1.5, 55, 'G');
    rell(leaves, 37, 6.5, 3, 1.5, -55, 'G');
    rell(leaves, 9, 6.5, 2.6, 1.4, -50, 'G');
    leaves.outline().px('D', [2, 6], [3, 7], [4, 8], [38, 6], [37, 7], [36, 8], [10, 6], [9, 7], [8, 8]);
    // cords
    for (const x of [7, 13, 27, 33]) s.rect(x, 14, x, 17, 'K').px('Y', [x, 16]);
    s.rect(20, 4, 20, 30, 'K');
    const bead = part().rect(19, 6, 21, 7, 'Y').outline();
    const top = part().ell(20, 12, 15.5, 2.6, 'N').outline();
    top.rect(9, 10, 22, 10, 'A').px('A', [7, 11], [8, 11]);
    const tube = (x, y1) => {
      const t = part().rect(x, 18, x + 2, y1, 'S').outline();
      t.rect(x, 18, x, y1, 'W').rect(x, y1, x + 2, y1, 'V').px('V', [x + 2, y1 - 1], [x + 2, y1 - 2]).px('K', [x + 1, 19]);
      return t;
    };
    const clapper = part().circ(20, 22, 2.4, 'A').outline();
    clapper.shade('A', 'N').px('W', [19, 21]);
    const sail = part().poly([[20, 30], [23, 34], [20, 38], [17, 34]], 'M').outline();
    sail.shade('M', 'U').px('W', [19, 32], [19, 33]);
    s.draw(branch).draw(leaves).draw(bead).draw(top).draw(tube(6, 35)).draw(tube(12, 29)).draw(tube(26, 26)).draw(tube(32, 31)).draw(clapper).draw(sail);
    return s.px('M', [36, 16], [37, 16], [37, 17], [1, 14], [2, 14], [2, 15], [29, 34], [30, 34]);
  }],

  ['bonsai', () => {
    const s = scene(S, S, 'W');
    s.circ(19.5, 16.5, 15.5, 'M');
    s.band(33, 39, 'A').rect(0, 33, 39, 33, 'N');
    const stand = part().rect(6, 30, 33, 31, 'N').rect(8, 32, 10, 35, 'N').rect(29, 32, 31, 35, 'N').outline();
    stand.rect(7, 30, 32, 30, 'A');
    const pot = part().ell(19.5, 22.5, 9, 1.6, 'G').rect(9, 23, 30, 24, 'B').poly([[11, 25], [28, 25], [26, 28], [13, 28]], 'B').outline();
    pot.shade('B', 'V').rect(10, 23, 21, 23, 'C').px('D', [13, 22], [17, 22], [24, 22], [27, 22]).px('C', [13, 26], [14, 26]);
    const trunk = part();
    capsule(trunk, 20, 21, 16.5, 16, 2.3, 'N');
    capsule(trunk, 16.5, 16, 21, 11, 1.7, 'N');
    capsule(trunk, 21, 11, 20.5, 8, 1.2, 'N');
    capsule(trunk, 16, 16.5, 10, 16.5, 1.1, 'N');
    capsule(trunk, 20.5, 12.5, 28, 14, 1.1, 'N');
    trunk.ell(19.5, 21.5, 4, 1.3, 'N').outline();
    trunk.px('A', [18, 20], [17, 19], [16, 18], [15, 17], [15, 16], [16, 15], [17, 14], [18, 13], [19, 12]);
    const pads = part().cloud(20.5, 9, 14, 'G').cloud(8.5, 17, 11, 'G').cloud(30, 15, 11, 'G').outline();
    pads.shade('G', 'D').px('Y', [18, 4], [19, 3], [20, 3], [7, 13], [8, 12], [9, 12], [29, 11], [30, 10], [31, 10]);
    pads.px('D', [22, 6], [23, 7], [17, 7], [10, 15], [6, 15], [32, 13], [28, 13]);
    return s.draw(stand).draw(pot).draw(trunk).draw(pads);
  }],

  ['sand timer', () => {
    const s = scene(S, S, 'D');
    s.dots('G', 6, 6, { x0: 1, y0: 2, y1: 27 });
    s.band(29, 39, 'N').rect(0, 29, 39, 29, 'A');
    s.ell(19.5, 35, 17, 1.4, 'K');
    const wide = [12, 14, 16, 16, 16, 16, 14, 12, 10, 8, 4, 2];
    const glass = part();
    wide.forEach((w, i) => glass.rect(20 - w / 2, 6 + i, 19 + w / 2, 6 + i, 'C').rect(20 - w / 2, 29 - i, 19 + w / 2, 29 - i, 'C'));
    // sand still to fall, and the heap below
    glass.swap('C', 'Y', (x, y) => (y >= 13 && y <= 17) || (y === 12 && Math.abs(x - 19.5) > 3));
    glass.swap('C', 'Y', (x, y) => y >= 24 && y <= 29 && Math.abs(x - 19.5) <= [1, 2, 4, 6, 99, 99][y - 24]);
    glass.outline();
    glass.shade('Y', 'O').edge('C', 'B', 'r', { against: 'K' });
    glass.rect(19, 18, 19, 23, 'Y').px('W', [14, 7], [13, 8], [13, 9], [13, 10], [15, 6], [16, 6], [14, 22], [13, 23], [13, 24], [13, 25]);
    const frame = part().rrect(3, 2, 36, 4, 1, 'A').rrect(3, 31, 36, 33, 1, 'A').rect(6, 5, 7, 30, 'A').rect(32, 5, 33, 30, 'A').outline();
    frame.shade('A', 'N').rect(6, 11, 7, 11, 'N').rect(6, 24, 7, 24, 'N').rect(32, 11, 33, 11, 'N').rect(32, 24, 33, 24, 'N');
    return s.draw(glass).draw(frame);
  }],

  ['spa day frog', () => {
    const s = scene(S, S, 'M');
    s.arc(3.5, 3.5, 2.5, 2.5, 0, 360, 'W').arc(36, 4, 2.5, 2.5, 0, 360, 'W').px('W', [1, 8], [38, 9], [6, 7]);
    s.twinkle(2, 13, 'Y').twinkle(37, 13, 'Y');
    const robe = part().ell(19.5, 41, 19.5, 8, 'W').outline();
    robe.arc(19.5, 41, 18.5, 7, 200, 340, 'C').line(13, 37, 19, 39, 'S').line(26, 37, 20, 39, 'S');
    const turban = part().ell(19.5, 8.5, 12, 8, 'W').outline();
    turban.edge('W', 'S', 'r', { against: 'K', depth: 2 });
    turban.curve([10, 14], [14, 5], [26, 3], 'S').curve([15, 15], [19, 8], [30, 6.5], 'S').curve([12, 15], [16, 6.5], [28, 4.5], 'C');
    const head = part().ell(19.5, 25, 15.5, 10.5, 'G');
    crescent(head, 'G', 'D', 19.5, 25, 15.5, 10.5, 1.8);
    head.circ(11, 15, 5.6, 'G').circ(28, 15, 5.6, 'G').outline();
    const skin = head.clone();
    // the clay mask, a touch thicker along its lower right edge
    const inMask = (x, y) => ((x - 19.5) / 13.2) ** 2 + ((y - 25.5) / 8.4) ** 2 <= 1 && Math.hypot(x - 11, y - 15) > 6.9 && Math.hypot(x - 28, y - 15) > 6.9;
    head.where((x, y) => inMask(x, y) && 'GD'.includes(head.get(x, y) || '-'), 'A');
    head.edge('A', 'N', 'br', { against: 'GD' });
    const mouth = part().curve([10, 27], [19.5, 32.5], [29, 27], 'K').px('K', [9, 26], [30, 26]);
    // no clay round the mouth or on the chin
    for (let y = 24; y < S; y++) for (let x = 0; x < S; x++) {
      if (!'AN'.includes(head.get(x, y) || '-')) continue;
      const near = [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => mouth.get(x + dx, y + dy)));
      let below = false;
      for (let yy = y - 1; yy >= 24; yy--) if (mouth.get(x, yy)) below = true;
      if (near || below) head.set(x, y, skin.get(x, y));
    }
    head.draw(mouth).px('K', [18, 22], [21, 22]).px('W', [10, 24], [11, 23], [12, 23]);
    for (const cx of [11, 28]) head.circ(cx, 15, 4.4, 'D').circ(cx, 15, 3.3, 'W').px('G', [cx, 13], [cx, 17], [cx - 2, 15], [cx + 2, 15]);
    return s.draw(robe).draw(turban).draw(head);
  }],

  ['hot stones', () => {
    const s = scene(S, S, 'A');
    s.band(0, 9, 'C').rect(0, 4, 39, 4, 'W');
    for (const x of [8, 22, 36]) s.rect(x, 0, x, 3, 'W');
    for (const x of [1, 15, 29]) s.rect(x, 5, x, 9, 'W');
    s.rect(0, 10, 39, 10, 'N');
    for (let y = 16; y < S; y += 6) s.rect(0, y, 39, y, 'N');
    for (const x of [3, 36]) for (let y = 12; y < S; y += 3) s.px('W', [x, y]);
    // two folded towels
    const towel = (x0, y0, x1, y1) => {
      const t = part().rrect(x0, y0, x1, y1, 2, 'W').outline();
      return t.edge('W', 'S', 'b', { against: 'K' }).rect(x0 + 2, y0 + 3, x1, y0 + 3, 'S').rect(x1 - 4, y0, x1 - 4, y1, 'C').rect(x1 - 2, y0, x1 - 2, y1, 'C');
    };
    s.draw(towel(20, 19, 38, 24)).draw(towel(22, 12, 36, 17));
    const orchid = part().ell(31, 27.2, 1.7, 2.6, 'M').circ(27.6, 30.5, 2.7, 'M').circ(34.4, 30.5, 2.7, 'M').ell(28.8, 34.5, 1.6, 2.2, 'M').ell(33.2, 34.5, 1.6, 2.2, 'M').circ(31, 31, 2, 'M').outline();
    orchid.edge('M', 'U', 'b', { against: 'K' }).px('U', [31, 31], [30, 32], [32, 32], [31, 33]).px('W', [31, 30], [31, 32]);
    for (let y = 11; y >= 2; y--) s.px('W', [10 + Math.round(1.3 * Math.sin((11 - y) * 0.7)), y], [15 + Math.round(1.3 * Math.sin((11 - y) * 0.7 + 2)), y]);
    const stone = (cx, cy, rx, ry) => {
      const t = pebble(cx, cy, rx, ry, 'V', 'K', 1.4);
      return t.arc(cx, cy, rx - 1.6, ry - 1.2, 200, 255, 'S');
    };
    s.draw(stone(13, 30, 9, 3.6)).draw(stone(13.5, 22.5, 7, 3.2)).draw(stone(12.5, 16, 5, 2.7));
    s.draw(stone(22.5, 37, 3.2, 1.6));
    const leaf = part();
    rell(leaf, 4, 37, 3.4, 1.6, 25, 'G');
    rell(leaf, 11.5, 37.5, 3.2, 1.4, -15, 'G');
    leaf.outline().line(2, 36, 6, 38, 'D').line(9, 38, 14, 37, 'D');
    return s.draw(leaf).draw(orchid);
  }],

  ['oil diffuser', () => {
    const s = scene(S, S, 'B');
    s.circ(5.5, 6.5, 3.6, 'Y').circ(7.2, 5.3, 3.1, 'B');
    s.px('W', [12, 3], [2, 15], [33, 16], [37, 21], [28, 14], [1, 25], [36, 1]).twinkle(31, 22, 'W');
    s.band(29, 39, 'A').rect(0, 29, 39, 29, 'N');
    const hw = (y) => (y <= 25 ? 2.5 + 7 * Math.sin(((y - 11) / 14) * (Math.PI / 2)) ** 0.65 : y <= 31 ? 9.5 : y === 32 ? 9 : 8);
    const pot = part().where((x, y) => y >= 11 && y <= 33 && Math.abs(x - 16.5) <= hw(y), 'W');
    pot.swap('W', 'N', (x, y) => y >= 26).rect(16, 9, 17, 10, 'S').outline();
    pot.edge('W', 'S', 'r', { depth: 2, against: 'K' }).rect(7, 26, 26, 26, 'C');
    pot.px('A', [9, 28], [10, 28], [11, 28], [21, 31], [22, 31], [23, 31]).px('Y', [16, 29], [17, 29]).px('W', [12, 17], [12, 18], [13, 16]);
    const mist = part().circ(16.5, 7, 1.8, 'W').circ(17.5, 4.5, 2.4, 'W').circ(21, 3, 2.8, 'W').circ(25.5, 3.5, 2.6, 'W').circ(29.5, 5.5, 2, 'W').circ(33, 8, 1.5, 'W').px('W', [36, 10], [36, 11], [38, 13]);
    mist.shade('W', 'C');
    const bottle = part().rrect(29, 25, 35, 33, 1, 'O').rect(31, 22, 33, 24, 'O').rect(30, 19, 34, 21, 'N').outline();
    bottle.edge('O', 'N', 'r', { against: 'K' }).rect(30, 27, 34, 31, 'W').px('P', [32, 28], [31, 29], [32, 29], [33, 29]).px('D', [32, 30]).px('Y', [30, 25], [30, 26]).px('A', [30, 19], [31, 19]);
    s.draw(mist).draw(pot).draw(bottle);
    // a sprig of lavender
    s.rect(3, 36, 16, 36, 'D').px('D', [6, 35], [5, 34], [10, 37], [11, 38]);
    return s.rows(17, 35, ['.PP.PP.PP.P..', 'DPPDPPDPPDPP.', '.PP.PP.PP.P..']);
  }],

  ['journal', () => {
    const s = scene(S, S, 'N');
    s.rect(3, 1, 12, 1, 'K').rect(26, 36, 34, 36, 'K').rect(0, 37, 6, 37, 'K').rect(29, 1, 38, 1, 'K').rect(0, 20, 0, 28, 'K');
    const book = part().rrect(2, 4, 37, 33, 1, 'B').outline();
    book.shade('B', 'V');
    book.rect(4, 5, 35, 31, 'W').rect(4, 32, 35, 32, 'S').rect(19, 5, 20, 32, 'S');
    // a pressed flower taped to the left page
    book.curve([12, 29], [10, 23], [11, 15], 'D');
    rell(book, 8, 23, 2.6, 1.3, 30, 'G');
    rell(book, 14, 20, 2.6, 1.3, -30, 'G');
    book.px('D', [7, 22], [8, 23], [9, 24], [15, 19], [14, 20], [13, 21]);
    for (const [px, py] of [[11, 7.5], [7.7, 10], [14.3, 10], [9, 13.8], [13, 13.8]]) book.circ(px, py, 2, 'M');
    book.px('R', [9, 8], [13, 8], [7, 12], [15, 12], [11, 15], [9, 9], [13, 9], [8, 12], [14, 12], [11, 14]).circ(11, 11, 1.5, 'Y');
    book.rect(8, 25, 14, 26, 'A');
    // ruled lines and a few lines of handwriting on the right
    for (let y = 9; y <= 27; y += 3) book.rect(23, y, 33, y, 'S');
    book.rect(23, 8, 26, 8, 'V').rect(28, 8, 29, 8, 'V').rect(31, 8, 33, 8, 'V').rect(23, 11, 24, 11, 'V').rect(26, 11, 30, 11, 'V').rect(23, 14, 27, 14, 'V').rect(29, 14, 31, 14, 'V').rect(23, 17, 25, 17, 'V');
    const ribbon = part().rows(19, 33, ['RR', 'RR', 'RR', 'RR', 'RR', 'R.']).outline();
    const pen = part();
    capsule(pen, 28, 26, 37, 35, 1.5, 'R');
    capsule(pen, 25.5, 23.5, 27, 25, 0.9, 'Y');
    pen.outline().px('K', [24, 22]).px('Y', [31, 31], [32, 30], [33, 29], [30, 32]).px('W', [28, 26], [29, 27]);
    s.draw(book).draw(ribbon).draw(pen);
    return s.px('M', [5, 36], [6, 36], [6, 37], [11, 37], [12, 37], [34, 2], [35, 2], [35, 1]);
  }],

  ['mandala colouring', () => {
    const s = scene(S, S, 'C');
    const page = part().rect(1, 1, 27, 27, 'W').outline();
    // the pattern, from the paper (0) in to the middle (5): a ring of eight petals on a disc
    const reg = (x, y) => {
      const a = Math.max(Math.abs(x - 14), Math.abs(y - 14)), b = Math.min(Math.abs(x - 14), Math.abs(y - 14)), r = Math.hypot(a, b);
      if (r <= 2.3) return 5;
      if (((a - 6.8) / 3.7) ** 2 + (b / 2.4) ** 2 <= 1) return 4;
      const d = (a + b) / Math.SQRT2, e = (a - b) / Math.SQRT2;
      if (((d - 6.8) / 3.7) ** 2 + (e / 2.4) ** 2 <= 1) return 3;
      return r <= 11.6 ? 1 : 0;
    };
    // coloured in so far: the middle, five of the petals and the top of the disc
    const done = (x, y, r) => {
      const dx = x - 14, dy = y - 14, ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (r === 5) return true;
      if (r === 4) return Math.abs(dx) > Math.abs(dy) ? dx > 0 : dy < 0;
      if (r === 3) return !(dx < 0 && dy > 0);
      return ang < 20 && ang > -170;
    };
    const ink = { 1: 'G', 3: 'P', 4: 'M', 5: 'Y' };
    for (let y = 2; y <= 26; y++) for (let x = 2; x <= 26; x++) {
      const r = reg(x, y);
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reg(x + dx, y + dy) > r)) page.set(x, y, 'K');
      else if (r > 0 && done(x, y, r)) page.set(x, y, ink[r]);
    }
    const pencilV = (x, y0, y1, c) => {
      const p = part().rect(x, y0 + 3, x + 2, y1, c).rect(x, y0 + 2, x + 2, y0 + 2, 'A').px('A', [x + 1, y0 + 1]).px(c, [x + 1, y0]).outline();
      return p.rect(x, y1 - 2, x + 2, y1 - 2, 'S').px('W', [x, y0 + 4], [x, y0 + 5]);
    };
    const pencilH = (y, x0, x1, c, flip) => {
      const p = part().rect(x0 + 3, y, x1, y + 2, c).rect(x0 + 2, y, x0 + 2, y + 2, 'A').px('A', [x0 + 1, y + 1]).px(c, [x0, y + 1]).outline();
      p.rect(x1 - 2, y, x1 - 2, y + 2, 'S').px('W', [x0 + 4, y], [x0 + 5, y]);
      return flip ? p.flipX().shift(x0 + x1 - 39, 0) : p;
    };
    s.draw(page);
    s.draw(pencilV(31, 3, 36, 'M')).draw(pencilV(36, 6, 38, 'G'));
    return s.draw(pencilH(31, 2, 26, 'Y')).draw(pencilH(36, 2, 26, 'P', true));
  }],

  ['terrarium', () => {
    const s = scene(S, S, 'A');
    s.dots('W', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(33, 39, 'W').rect(0, 33, 39, 33, 'S').band(38, 39, 'S');
    s.ell(19.5, 36.5, 12, 1.1, 'S');
    const cx = 19.5, cy = 18.5, R = 13.5;
    const inside = part().rect(0, 25, 39, 39, 'N').rect(0, 29, 39, 39, 'S');
    inside.px('W', [12, 30], [17, 31], [22, 30], [26, 31], [15, 29], [20, 29]).px('K', [14, 31], [19, 30], [24, 29], [10, 29], [28, 29]);
    inside.ell(11, 25, 6, 2.4, 'G').ell(26, 25.5, 7, 2.4, 'G').ell(18.5, 26, 5, 1.6, 'G');
    inside.edge('G', 'D', 'b');
    // a leafy sprig, a spiky little aloe and a toadstool
    inside.rect(22, 10, 22, 24, 'D');
    for (const [x, y, d] of [[19.5, 20, -25], [24.6, 18, 25], [19.5, 15, -25], [24.6, 13, 25]]) rell(inside, x, y, 2.5, 1.4, d, 'G');
    inside.ell(22, 9, 1.4, 2.2, 'G').px('D', [20, 21], [19, 21], [25, 19], [26, 19], [20, 16], [19, 16], [25, 14], [26, 14]);
    inside.poly([[8, 24], [6, 17], [10, 24]], 'D').poly([[10, 24], [11, 14], [13, 24]], 'D').poly([[12, 24], [16, 18], [15, 24]], 'D');
    inside.px('G', [7, 19], [7, 20], [8, 22], [11, 16], [11, 17], [11, 18], [11, 20], [15, 20], [14, 22]);
    inside.px('Y', [15, 25], [17, 26], [9, 26], [24, 26], [30, 25], [27, 26], [13, 26], [21, 26], [23, 25], [11, 25]);
    const toad = part().where((x, y) => y <= 22 && ((x - 28.5) / 3.2) ** 2 + ((y - 22) / 2.8) ** 2 <= 1, 'R').rect(28, 23, 29, 24, 'W').outline();
    toad.px('W', [27, 21], [30, 20], [28, 20]);
    inside.draw(toad);
    rub(inside, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 > (R - 0.2) ** 2);
    const globe = part().circ(cx, cy, R, 'C').draw(inside).outline();
    globe.edge('C', 'B', 'r', { against: 'K' }).arc(cx, cy, 11, 11, 205, 250, 'W').arc(cx, cy, 9.6, 9.6, 215, 232, 'W');
    const cork = part().rect(16, 1, 23, 3, 'A').outline();
    cork.shade('A', 'N').px('N', [18, 2], [21, 1]);
    const base = part().rrect(11, 31, 28, 35, 1, 'N').outline();
    base.rect(12, 31, 27, 31, 'A');
    return s.draw(globe).draw(cork).draw(base);
  }],

  ['chamomile tea', () => {
    const s = scene(S, S, 'G');
    for (const [x, y, d] of [[4, 5, 35], [36, 10, -40], [32, 2, 20], [2, 19, -30]]) rell(s, x, y, 5, 2, d, 'D');
    s.band(28, 39, 'A').rect(0, 28, 39, 28, 'N').rect(0, 36, 39, 36, 'N');
    for (let y = 8; y >= 1; y--) s.px('W', [13 + Math.round(1.3 * Math.sin((8 - y) * 0.7)), y], [20 + Math.round(1.3 * Math.sin((8 - y) * 0.7 + 2.2)), y]);
    const saucer = part().ell(16.5, 32.5, 14, 2.6, 'W').outline();
    saucer.shade('W', 'S');
    const cup = part().rrect(8, 4, 25, 31, 3, 'C');
    rub(cup, (x, y) => y < 10);
    cup.where((x, y) => x >= 25 && ((x - 25) / 8) ** 2 + ((y - 19) / 6.5) ** 2 <= 1 && ((x - 25) / 5) ** 2 + ((y - 19) / 3.6) ** 2 > 1, 'C');
    cup.outline();
    const tea = part().rrect(9, 8, 24, 29, 2, 'Y');
    rub(tea, (x, y) => y < 14);
    tea.swap('Y', 'O', (x, y) => x >= 22 || y >= 28);
    cup.draw(tea).rect(8, 10, 25, 10, 'W').rect(10, 16, 10, 24, 'W').px('W', [10, 26], [11, 30], [12, 30], [31, 15], [32, 16]);
    // chamomile heads floating in the tea
    const head = ['.W.W.', 'WWWWW', '.WOW.', 'WWWWW', '.W.W.'];
    cup.rows(12, 13, head).rows(18, 14, head).rows(15, 21, head);
    // and a fresh flower beside the cup
    const daisy = part();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.39;
      daisy.circ(33.5 + Math.cos(a) * 3.3, 33.5 + Math.sin(a) * 3.3, 1.35, 'W');
    }
    daisy.circ(33.5, 33.5, 2.4, 'W').outline();
    for (let i = 0; i < 8; i++) daisy.set(Math.round(33.5 + Math.cos((i * Math.PI) / 4) * 3.2), Math.round(33.5 + Math.sin((i * Math.PI) / 4) * 3.2), 'S');
    daisy.circ(33.5, 33.5, 1.9, 'Y').px('O', [34, 35], [35, 34], [34, 34]);
    s.draw(saucer).draw(cup);
    s.curve([29, 37], [26, 39], [23, 38], 'D').px('W', [3, 37], [4, 37], [6, 38], [20, 38], [21, 38]);
    return s.draw(daisy);
  }],
];

// Simplest first, most detailed last.
const order = ['sand timer', 'balancing stones', 'singing bowl', 'zen garden', 'wind chimes', 'bonsai', 'meditation cushion', 'yoga mat',
  'oil diffuser', 'chamomile tea', 'hot stones', 'journal', 'spa day frog', 'terrarium', 'mandala colouring'];
export const pictures = order.map((name) => drawn.find(([n]) => n === name));
