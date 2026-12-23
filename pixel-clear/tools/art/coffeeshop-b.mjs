// Coffeeshop, second half: around the cafe. 36 x 36.
// A cosy coffee shop in warm lamp light: browns, cream, caramel and soft teal,
// with pops of peppermint red and white. Ends on the two frogs who run it.
import { scene, layer } from './draw.mjs';

const S = 36;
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

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Lamp light: recolours the `from` cells within r of (cx, cy).
const glow = (l, cx, cy, r, from, to) => l.swap(from, to, (x, y) => Math.hypot(x - cx, y - cy) <= r);

export const pictures = [
  ['shop front', () => {
    const s = scene(S, S, 'A');
    for (const [x, y] of [[2, 1], [10, 1], [18, 1], [6, 3], [14, 3], [0, 3]]) s.rect(x, y, x + 2, y, 'N');
    s.band(32, 35, 'S').px('W', [3, 34], [4, 34], [5, 34], [14, 34], [15, 34], [16, 34], [27, 34], [28, 34], [29, 34]);
    // the name board, with a wavy line of icing instead of a name
    const fascia = part().rect(1, 6, 34, 9, 'N').outline();
    for (let x = 3; x <= 20; x++) fascia.px('W', [x, x % 4 < 2 ? 7 : 8]);
    // teal woodwork with a big lit window and a red door
    const wood = part().rect(1, 11, 34, 31, 'C').outline();
    wood.rect(3, 16, 20, 28, 'K').rect(4, 17, 19, 27, 'Y').rect(4, 17, 19, 17, 'O').rect(4, 26, 19, 27, 'N').rect(4, 26, 19, 26, 'A');
    wood.px('W', [5, 20], [6, 19], [7, 18], [5, 23], [6, 22]);
    wood.rect(24, 13, 32, 31, 'K').rect(25, 14, 31, 31, 'R').rect(26, 15, 30, 23, 'K').rect(27, 16, 29, 22, 'Y').px('W', [27, 18], [28, 17], [27, 21], [28, 20]);
    wood.rect(27, 26, 29, 29, 'U').rect(31, 14, 31, 31, 'U').px('Y', [26, 24], [26, 25]);
    wood.rect(4, 30, 19, 30, 'B').rect(2, 31, 22, 31, 'B').rect(22, 12, 22, 31, 'B').rect(34, 12, 34, 31, 'B').rect(33, 31, 34, 31, 'B');
    // in the window: a cake on a stand and two cups
    const cake = part().rect(10, 21, 14, 21, 'W').rect(10, 22, 14, 23, 'N').rect(9, 24, 15, 24, 'W').px('R', [12, 20]).px('W', [12, 25]).outline();
    cake.px('W', [11, 22], [13, 22]).px('S', [15, 24]);
    const cups = part().rect(17, 23, 18, 25, 'W').outline().rect(17, 24, 18, 24, 'R');
    // striped awning over the window
    const awning = part();
    for (let x = 0; x <= 23; x++) {
      const c = Math.floor(x / 3) % 2 ? 'W' : 'R';
      awning.rect(x, 11, x, 15, c);
      if (x % 3 === 1) awning.px(c, [x, 16]);
    }
    awning.outline().swap('R', 'U', (x, y) => y >= 15).swap('W', 'S', (x, y) => y >= 15);
    // the hanging sign: a cup cut out of board, on an iron bracket
    const sign = part().rect(24, 4, 31, 8, 'R').rect(25, 9, 30, 9, 'R').rect(26, 10, 29, 10, 'R').px('R', [32, 5], [33, 6], [33, 7], [32, 8]).outline().px('.', [32, 6], [32, 7]);
    sign.rect(24, 4, 31, 4, 'W').rows(26, 6, ['W.W', 'WWW', '.W.']).rect(31, 5, 31, 8, 'U').px('U', [30, 9], [29, 10], [28, 10]);
    s.draw(fascia).draw(wood).draw(cake).draw(cups).draw(awning);
    s.rect(22, 0, 35, 0, 'K').px('K', [25, 1], [25, 2], [30, 1], [30, 2], [35, 1], [34, 1], [35, 2], [22, 1]);
    return s.draw(sign);
  }],

  ['pavement table', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 19, 9, 'W').cloud(31, 18, 8, 'W');
    for (let x = 1; x < 36; x += 5) s.circ(x, 25, 2.6, 'G');
    s.band(25, 29, 'G').band(29, 29, 'D').band(30, 35, 'S');
    s.px('D', [3, 26], [4, 27], [12, 27], [22, 26], [23, 27], [31, 27], [32, 26], [8, 25], [27, 25]).px('R', [6, 26], [29, 25], [13, 24], [24, 27]).px('Y', [10, 26], [26, 24], [33, 27], [4, 24], [21, 28]);
    s.px('W', [2, 32], [3, 32], [4, 32], [5, 32], [20, 34], [21, 34], [22, 34], [30, 32], [31, 32], [32, 32]);
    // the parasol: seven gores, narrower towards the sides
    const half = (y) => 16 * Math.sqrt(Math.max(0.0001, 1 - ((y - 11.5) / 9.5) ** 2));
    const top = part().where((x, y) => y <= 11 && Math.abs(x - 17.5) <= half(y), 'R');
    top.swap('R', 'W', (x, y) => Math.floor((Math.asin(Math.max(-1, Math.min(1, (x - 17.5) / half(y)))) / Math.PI + 0.5) * 7 - 1e-6) % 2 === 0);
    top.rect(5, 12, 6, 12, 'R').rect(9, 12, 12, 12, 'W').rect(15, 12, 20, 12, 'R').rect(23, 12, 26, 12, 'W').rect(29, 12, 30, 12, 'R').rect(17, 1, 18, 1, 'Y');
    top.outline();
    top.swap('R', 'U', (x, y) => y >= 11 || (x >= 27 && y >= 8)).swap('W', 'S', (x, y) => y >= 11 || x >= 31);
    const pole = part().rect(17, 13, 18, 31, 'N').outline().rect(17, 13, 17, 31, 'A');
    const foot = part().ell(17.5, 31.5, 4.5, 1, 'K').px('S', [15, 31], [16, 31]);
    // two iron chairs with red seat pads
    const chair = part();
    chair.rect(1, 14, 1, 32, 'K').rect(5, 14, 5, 23, 'K').rect(2, 13, 4, 13, 'K').rect(1, 23, 7, 24, 'K').rect(7, 25, 7, 32, 'K').rect(1, 28, 7, 28, 'K').rect(1, 18, 5, 18, 'K');
    chair.px('K', [0, 32], [8, 32]).rect(2, 22, 7, 22, 'R').px('S', [2, 14], [2, 24], [3, 24]);
    chair.mirror(17.5);
    const table = part().rrect(10, 20, 25, 22, 1, 'W').outline().rect(10, 22, 25, 22, 'S');
    const cups = part().rect(12, 17, 14, 19, 'W').px('W', [15, 18]).rect(21, 17, 23, 19, 'W').px('W', [20, 18]).outline().rect(12, 18, 14, 18, 'R').rect(21, 18, 23, 18, 'R');
    s.draw(chair).draw(pole).draw(foot).draw(top).draw(cups).draw(table);
    return s.px('W', [13, 14], [12, 15], [22, 14], [23, 15]);
  }],

  ['bar stools', () => {
    const s = scene(S, S, 'C');
    // counter: a pale top on a dark wooden front
    s.band(9, 9, 'K').band(10, 11, 'A').band(12, 12, 'K').band(13, 28, 'N').band(29, 29, 'K').band(30, 35, 'A');
    s.rect(0, 10, 35, 10, 'W').rect(11, 13, 11, 28, 'K').rect(24, 13, 24, 28, 'K').rect(12, 13, 12, 28, 'A').rect(25, 13, 25, 28, 'A').rect(0, 13, 0, 28, 'A');
    s.rect(0, 33, 35, 33, 'N').px('N', [8, 30], [8, 31], [8, 32], [27, 30], [27, 31], [27, 32], [18, 34], [18, 35]);
    const lamp = (x) => s.rect(x + 4, 0, x + 4, 0, 'K').rows(x, 1, ['..KKKKK..', '.KOOOOOK.', 'KOOOOOOOK', 'KKKKKKKKK', '...YYY...']).px('Y', [x + 2, 3], [x + 2, 2], [x + 3, 2]).px('R', [x + 7, 3], [x + 6, 3]);
    lamp(1); lamp(26);
    const cup = part().rect(15, 5, 19, 8, 'W').px('W', [20, 6], [20, 7]).outline().rect(15, 7, 19, 7, 'R').px('S', [19, 5], [19, 6], [19, 8]);
    s.draw(cup).px('W', [16, 0], [17, 1], [17, 2], [16, 3], [19, 1], [19, 2], [18, 3]);
    const stool = (cx) => {
      const l = part().rect(cx - 0.5, 19, cx + 0.5, 31, 'S').ell(cx, 32.5, 4, 1.2, 'S').rect(cx - 2.5, 26, cx + 2.5, 26, 'S');
      l.rrect(cx - 3.5, 14, cx + 3.5, 17, 2, 'R').rect(cx - 3.5, 18, cx + 3.5, 18, 'S').outline();
      l.shade('R', 'U').px('M', [cx - 2.5, 15], [cx - 1.5, 14], [cx - 0.5, 14]).rect(cx - 0.5, 19, cx - 0.5, 31, 'W').px('W', [cx - 3.5, 18], [cx - 2.5, 18], [cx - 2.5, 32], [cx - 1.5, 32]);
      return l;
    };
    return s.draw(stool(5.5)).draw(stool(17.5)).draw(stool(29.5));
  }],

  ['chalkboard sign', () => {
    const s = scene(S, S, 'R');
    for (const [x, y] of [[0, 2], [31, 3], [1, 9], [32, 10], [0, 16], [31, 17], [1, 23], [32, 24], [5, 5], [28, 0], [3, 13], [4, 20]]) s.rect(x, y, x + 3, y, 'U');
    s.band(29, 35, 'S').band(29, 29, 'K').px('W', [1, 32], [2, 32], [3, 32], [30, 33], [31, 33], [32, 33], [14, 34], [15, 34]);
    const back = part().poly([[25, 5], [29, 7], [32, 30], [28, 31]], 'N').outline();
    const front = part().poly([[9, 3], [24, 3], [27, 30], [6, 30]], 'A').rect(6, 31, 8, 32, 'A').rect(25, 31, 27, 32, 'A').outline();
    front.poly([[11, 6], [22, 6], [24, 27], [9, 27]], 'K');
    front.edge('A', 'N', 'br', { against: 'K' });
    // the chalk drawing: a steaming cup with a heart on it
    front.rect(12, 13, 21, 13, 'W').rect(12, 14, 12, 18, 'W').rect(21, 14, 21, 18, 'W').rect(14, 20, 19, 20, 'W').px('W', [13, 19], [20, 19], [22, 14], [23, 15], [23, 16], [22, 17]);
    front.rows(14, 15, ['MM.MM', 'MMMMM', '.MMM.', '..M..']);
    front.rect(11, 22, 22, 22, 'W').px('W', [10, 21], [23, 21], [16, 7], [15, 8], [15, 9], [16, 10], [16, 11], [19, 7], [18, 8], [18, 9], [19, 10], [19, 11]);
    front.twinkle(12, 9, 'Y').twinkle(22, 9, 'Y');
    for (let x = 11; x <= 22; x++) front.px('C', [x, x % 4 < 2 ? 24 : 25]);
    front.px('S', [10, 12], [23, 19], [13, 23], [20, 12]);
    return s.draw(back).draw(front);
  }],

  ['mug shelf', () => {
    const s = scene(S, S, 'A');
    s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 31 });
    s.band(33, 35, 'N').band(32, 32, 'K');
    const shelf = part().rect(1, 16, 34, 17, 'N').outline();
    shelf.rect(1, 17, 34, 17, 'U');
    // on the shelf: a spotty red mug, a teal cup on a saucer and a pot plant
    const red = part().rrect(2, 6, 8, 14, 1, 'R').px('R', [9, 8], [10, 8], [11, 9], [11, 10], [11, 11], [10, 12], [9, 12]).outline().px('.', [9, 9], [10, 9], [9, 10], [10, 10], [9, 11], [10, 11]);
    red.shade('R', 'U', { against: 'K' }).px('W', [3, 8], [6, 7], [5, 10], [3, 12], [7, 12], [7, 9]);
    const teal = part().where((x, y) => y >= 9 && y <= 13 && ((x - 18) / 4.6) ** 2 + ((y - 8.5) / 5.4) ** 2 <= 1, 'C').rect(14, 14, 22, 14, 'W').px('C', [23, 9], [24, 10], [24, 11], [23, 12]).outline().px('.', [23, 10], [23, 11]);
    teal.shade('C', 'B', { against: 'K' }).rect(14, 10, 22, 10, 'W').px('K', [13, 10], [23, 10]).px('W', [15, 9]);
    const plant = part().rect(28, 11, 32, 14, 'O').rect(27, 10, 33, 10, 'O').circ(30, 6.5, 3, 'G').circ(27.5, 8, 1.5, 'G').circ(33, 7.5, 1.5, 'G').outline();
    plant.px('D', [30, 8], [31, 7], [32, 8], [29, 9], [31, 9], [28, 7], [33, 8], [30, 5], [32, 6]).px('Y', [28, 5], [29, 4]).rect(32, 11, 32, 14, 'R').px('R', [33, 10]);
    // three more hanging underneath by their handles, mouths towards us
    const hung = (x0, body, rim, draw) => {
      const l = part().rrect(x0, 24, x0 + 8, 30, 1, body);
      l.px(body, [x0 + 3, 23], [x0 + 3, 22], [x0 + 3, 21], [x0 + 4, 20], [x0 + 5, 20], [x0 + 6, 20], [x0 + 7, 21], [x0 + 7, 22], [x0 + 7, 23]).outline();
      l.px('.', [x0 + 4, 21], [x0 + 6, 21], [x0 + 4, 22], [x0 + 5, 22], [x0 + 6, 22]);
      draw(l);
      l.rect(x0, 25, x0, 29, rim).rect(x0 + 2, 25, x0 + 2, 29, rim).px(rim, [x0 + 1, 24], [x0 + 1, 30]).rect(x0 + 1, 25, x0 + 1, 29, 'K');
      return l;
    };
    const m1 = hung(1, 'W', 'W', (l) => l.rect(4, 25, 9, 25, 'B').rect(4, 27, 9, 27, 'B').rect(4, 29, 9, 29, 'B'));
    const m2 = hung(13, 'Y', 'W', (l) => l.rect(16, 26, 21, 28, 'O').shade('Y', 'O', { against: 'K' }));
    const m3 = hung(25, 'B', 'C', (l) => l.px('W', [29, 25], [32, 26], [30, 28], [32, 29], [29, 30], [33, 24]));
    return s.draw(shelf).draw(red).draw(teal).draw(plant).draw(m1).draw(m2).draw(m3);
  }],

  ['pastry case', () => {
    const s = scene(S, S, 'U');
    s.dots('R', 6, 5, { x0: 1, y0: 6, y1: 30 });
    s.checker(33, 35, 3, 'S', 'W');
    // bunting along the top
    s.band(0, 0, 'K');
    for (let i = 0; i < 7; i++) s.rect(1 + i * 5, 1, 3 + i * 5, 2, i % 2 ? 'W' : 'R').px(i % 2 ? 'W' : 'R', [2 + i * 5, 3]);
    const box = part().rrect(3, 5, 32, 29, 3, 'W').rect(2, 28, 33, 32, 'N').outline();
    box.edge('W', 'S', 'tlr', { against: 'K' }).rect(4, 15, 31, 15, 'K').rect(4, 16, 31, 16, 'S').rect(3, 27, 32, 27, 'K');
    box.rect(2, 28, 33, 28, 'A').rect(2, 32, 33, 32, 'K').rect(5, 30, 13, 30, 'A').rect(15, 30, 20, 30, 'A').rect(22, 30, 30, 30, 'A').px('K', [4, 33], [5, 33], [30, 33], [31, 33]);
    box.px('C', [5, 7], [6, 6], [5, 9], [6, 8], [7, 7], [28, 19], [29, 18], [30, 17], [29, 21], [30, 20]);
    // top shelf: cupcake, croissant, doughnut
    box.rows(5, 7, ['...KK...', '..KRRK..', '.KKMMKK.', 'KMMMMMMK', 'KMWMMMMK', 'KKKKKKKK', '.KRWRWK.', '.KRWRWK.']);
    box.rows(13, 9, ['...KKK...', '.KKAOOKK.', 'KAONOONOK', 'KOONOONOK', 'KONKKKNOK', '.KK...KK.']);
    box.rows(23, 7, ['..KKKK..', '.KMMMMK.', 'KMWMMYMK', 'KMMKKMMK', 'KMYKKMWK', 'KAMMMMAK', '.KAAAAK.', '..KKKK..']);
    // bottom shelf: a cake on a stand, a slice and a lemon tart
    box.rows(4, 17, ['...K...K...', '..KRK.KRK..', '.KKKKKKKKK.', '.KWWWWWWWK.', '.KWNWWNWNK.', '.KNNNNNNNK.', 'KKKKKKKKKKK', 'KWWWWWWWWSK', '.KKKKSKKKK.', '..KSSSSSK..']);
    box.rows(16, 18, ['...KK..', '..KRRK.', 'KKKKKKK', 'KWWWWWK', 'KAAAAAK', 'KMMMMMK', 'KAAAAAK', 'KMMMMMK', 'KAAAAAK']);
    box.rows(24, 21, ['.KK..KK.', 'KWWKKWWK', 'KYYYYYYK', 'KOAOAOAK', 'KOOOOOOK', '.KOOOOK.']);
    return s.draw(box);
  }],

  ['sofa corner', () => {
    const s = scene(S, S, 'N');
    glow(s, 29, 9, 11, 'N', 'O');
    s.band(26, 35, 'A').band(25, 25, 'K');
    s.px('N', [1, 28], [2, 28], [3, 28], [31, 34], [32, 34], [33, 34], [24, 28], [25, 28]);
    s.ell(12, 32.5, 11.5, 2.6, 'R').rect(5, 33, 19, 33, 'W').px('W', [3, 32], [21, 32]);
    // a little picture of a wave
    const pic = part().rect(7, 2, 14, 6, 'C').outline('A').outline();
    pic.rect(7, 5, 14, 6, 'B').px('B', [9, 4], [10, 4], [11, 4], [10, 3]).px('W', [9, 3], [11, 3], [12, 4], [8, 5]).px('Y', [13, 2], [14, 2], [13, 3], [14, 3]);
    const sofa = part().rrect(4, 10, 22, 20, 3, 'C').rrect(1, 14, 6, 23, 2, 'C').rrect(20, 14, 25, 23, 2, 'C').rect(5, 18, 21, 23, 'C').outline();
    sofa.rect(7, 16, 7, 23, 'K').rect(19, 16, 19, 23, 'K').rect(8, 18, 18, 18, 'K').rect(13, 11, 13, 17, 'B').rect(13, 19, 13, 21, 'B').rect(8, 22, 18, 23, 'B');
    sofa.rect(1, 23, 6, 23, 'B').rect(20, 23, 25, 23, 'B').rect(25, 16, 25, 22, 'B').rect(6, 17, 6, 22, 'B').rect(22, 11, 22, 13, 'B');
    sofa.px('W', [6, 11], [7, 11], [5, 12], [2, 15], [3, 15], [21, 15], [22, 15], [15, 11], [16, 11], [9, 19], [10, 19], [15, 19], [16, 19]);
    sofa.rect(3, 24, 4, 25, 'K').rect(22, 24, 23, 25, 'K');
    const pillows = part().circ(10, 15, 2.4, 'Y').rrect(15, 13, 18, 17, 1, 'R').outline();
    pillows.rect(16, 13, 16, 17, 'W').rect(18, 13, 18, 17, 'W').px('O', [11, 16], [10, 17], [11, 15], [9, 17]).px('W', [9, 14]);
    const lamp = part().poly([[26, 4], [32, 4], [34, 11], [24, 11]], 'Y').outline();
    lamp.rect(25, 10, 33, 11, 'W').rect(26, 9, 32, 9, 'W').edge('Y', 'O', 'r', { against: 'K' }).rect(29, 13, 29, 30, 'K').ell(29, 31, 3.2, 1.1, 'K').px('W', [27, 31], [28, 31]);
    const table = part().ell(12, 30, 7, 1.6, 'N').outline();
    table.px('A', [8, 29], [9, 29], [10, 29], [11, 29]).rect(7, 32, 7, 34, 'K').rect(17, 32, 17, 34, 'K');
    const cup = part().rect(11, 25, 14, 27, 'W').px('W', [15, 25], [15, 26]).outline().rect(11, 26, 14, 26, 'R');
    return s.draw(pic).draw(lamp).draw(sofa).draw(pillows).draw(table).draw(cup);
  }],

  ['bookshelf', () => {
    const s = scene(S, S, 'N');
    s.rect(2, 2, 33, 16, 'K').rect(3, 3, 32, 15, 'U').rect(2, 19, 33, 32, 'K').rect(3, 20, 32, 31, 'U');
    s.rect(0, 0, 35, 0, 'A').rect(0, 0, 0, 35, 'A').rect(2, 17, 33, 17, 'A').rect(1, 33, 35, 33, 'A').rect(35, 1, 35, 32, 'K').rect(1, 35, 35, 35, 'K');
    // top shelf: books, one leaning, and a pot plant
    const book = (x, w, h, c, band, lo) => {
      s.rect(x - 1, 15 - h, x + w, 15, 'K').rect(x, 16 - h, x + w - 1, 15, c);
      if (lo) s.rect(x + w - 1, 16 - h, x + w - 1, 15, lo);
      s.rect(x, 18 - h, x + w - 1, 18 - h, band).rect(x, 13, x + w - 1, 13, band);
    };
    book(4, 3, 11, 'R', 'W', 'U');
    book(8, 2, 9, 'C', 'W');
    book(11, 3, 12, 'Y', 'R', 'O');
    book(15, 2, 10, 'W', 'R');
    book(18, 3, 11, 'G', 'Y');
    const lean = part().poly([[22, 5], [23, 5], [25, 15], [24, 15]], 'O').outline();
    lean.px('W', [22, 7], [23, 7], [24, 13], [25, 13]);
    const plant = part().rect(27, 13, 32, 15, 'C').rect(28, 10, 32, 11, 'R').rect(29, 6, 31, 8, 'W').px('W', [32, 7]).outline();
    plant.rect(27, 12, 32, 12, 'K').rect(32, 13, 32, 15, 'W').rect(32, 10, 32, 11, 'W').rect(29, 7, 31, 7, 'R').px('Y', [28, 14], [29, 14]);
    s.draw(lean).draw(plant);
    // bottom shelf: three game boxes, a die and a pawn
    const box = (x0, x1, y, c, lo) => s.rect(x0 - 1, y - 1, x1 + 1, y + 3, 'K').rect(x0, y, x1, y + 2, c).rect(x0, y + 2, x1, y + 2, lo).rect(x1, y, x1, y + 2, lo);
    box(4, 19, 29, 'R', 'U');
    box(5, 18, 25, 'W', 'A');
    box(4, 16, 21, 'G', 'G');
    s.px('W', [6, 29], [6, 30], [9, 29], [9, 30], [12, 29], [12, 30], [15, 29], [15, 30]).px('Y', [7, 29], [7, 30], [13, 29], [13, 30]);
    for (let x = 6; x <= 16; x++) s.px('K', [x, x % 4 < 2 ? 25 : 26]);
    s.px('Y', [6, 21], [7, 22], [8, 21], [9, 22], [10, 21], [11, 22], [12, 21], [13, 22], [14, 21]);
    const die = part().rect(22, 27, 26, 31, 'W').outline();
    die.rect(26, 27, 26, 31, 'A').rect(22, 31, 26, 31, 'A').px('K', [23, 28], [24, 29], [25, 30]);
    const pawn = part().rows(28, 22, ['.RRR.', '.RRR.', '.RRR.', '..R..', '.RRR.', '.RRR.', '.RRR.', 'RRRRR', 'RRRRR', 'RRRRR']).outline();
    pawn.px('U', [31, 23], [31, 24], [31, 27], [31, 28], [32, 29], [32, 30], [32, 31], [31, 31], [30, 31], [29, 31], [28, 31]).px('W', [29, 22]);
    return s.draw(die).draw(pawn);
  }],

  ['noticeboard', () => {
    const s = scene(S, S, 'D');
    s.band(33, 35, 'N').band(32, 32, 'K').px('A', [3, 34], [4, 34], [5, 34], [22, 34], [23, 34], [24, 34]);
    const board = part().rect(2, 2, 33, 29, 'N').outline();
    board.rect(4, 4, 31, 27, 'A').rect(2, 2, 33, 2, 'A').px('N', [14, 15], [20, 5], [30, 13], [4, 16], [13, 27], [22, 15], [31, 27], [15, 4]);
    // a holiday snap, a sticky note, a card with a heart
    const snap = part().rect(5, 6, 12, 15, 'W').outline();
    snap.rect(6, 7, 11, 12, 'C').rect(6, 11, 11, 12, 'G').px('G', [7, 10], [8, 10], [8, 9], [9, 10]).px('Y', [10, 8], [11, 8], [10, 7], [11, 7]).px('R', [8, 5], [9, 5], [8, 6], [9, 6]);
    const note = part().rect(15, 6, 20, 12, 'Y').outline();
    note.rect(16, 8, 19, 8, 'N').rect(16, 10, 18, 10, 'N').rect(15, 12, 20, 12, 'O').px('O', [20, 11], [20, 10]).px('B', [17, 5], [18, 5], [17, 6], [18, 6]);
    const card = part().rect(23, 5, 30, 12, 'W').outline();
    card.rows(24, 7, ['RR..RR', 'RRRRRR', 'RRRRRR', '.RRRR.', '..RR..']).px('B', [26, 4], [27, 4], [26, 5], [27, 5]);
    // a drawing of a frog, a striped ticket and a flyer with tear-off strips
    const frog = part().rect(5, 18, 13, 27, 'W').outline();
    frog.rows(6, 19, ['.G...G.', 'GKG.GKG', 'GGGGGGG', 'GKGGGKG', '.GKKKG.', '..GGG..']).px('M', [6, 26], [7, 25], [8, 26], [9, 25], [10, 26], [11, 25], [12, 26]).px('Y', [9, 17], [10, 17], [9, 18], [10, 18]);
    const ticket = part().rect(15, 17, 21, 21, 'W').outline();
    ticket.rect(15, 17, 15, 21, 'R').rect(17, 17, 17, 21, 'R').rect(19, 17, 19, 21, 'R').rect(21, 17, 21, 21, 'R').px('B', [18, 15], [19, 15], [18, 16], [19, 16]);
    const flyer = part().rect(23, 15, 30, 26, 'W').outline();
    flyer.star(26.5, 19, 3.2, 'Y').rect(23, 23, 30, 23, 'K').rect(24, 24, 24, 26, 'K').rect(26, 24, 26, 26, 'K').rect(28, 24, 28, 26, 'K').rect(29, 24, 30, 27, 'A').px('K', [29, 23], [28, 27]).px('R', [26, 14], [27, 14], [26, 15], [27, 15]);
    const pinned = part().rect(15, 24, 20, 26, 'M').outline().px('W', [16, 25], [17, 25], [18, 25], [19, 25]).px('R', [17, 23], [18, 23]);
    return s.draw(board).draw(snap).draw(note).draw(card).draw(frog).draw(ticket).draw(pinned).draw(flyer);
  }],

  ['coffee bike', () => {
    const s = scene(S, S, 'Y');
    s.cloud(29, 8, 10, 'W');
    s.band(31, 35, 'G').band(31, 31, 'D').px('D', [2, 33], [3, 34], [14, 34], [15, 33], [21, 34], [33, 34], [34, 33]).px('W', [18, 33], [5, 34], [30, 34]);
    const wheel = (cx, cy, r) => {
      const l = part().circ(cx, cy, r, 'K').circ(cx, cy, r - 1.2, 'S').circ(cx, cy, r - 2.2, '.');
      l.line(cx - r + 2, cy - 0.5, cx + r - 2, cy - 0.5, 'S').line(cx - 0.5, cy - r + 2, cx - 0.5, cy + r - 2, 'S').rect(Math.floor(cx), Math.floor(cy), Math.ceil(cx), Math.ceil(cy), 'K');
      return l;
    };
    // the bike behind: red frame, saddle and handlebars
    const frame = part().line(19, 22, 28, 26, 'R').line(25, 17, 24, 24, 'R').outline();
    const bars = part().line(21, 13, 22, 10, 'K').rect(20, 9, 25, 9, 'K').px('K', [25, 10], [20, 10]);
    const saddle = part().rect(23, 14, 28, 15, 'N').outline().px('A', [24, 14], [25, 14]);
    // the cart: a teal box under a striped canopy
    const box = part().rect(2, 16, 18, 25, 'C').rect(1, 14, 19, 15, 'A').outline();
    box.rect(2, 25, 18, 25, 'B').rect(18, 16, 18, 25, 'B').rect(1, 15, 19, 15, 'N').circ(10, 20.5, 3.2, 'W');
    box.rows(8, 19, ['RR.RR', 'RRRRR', '.RRR.', '..R..']);
    const posts = part().rect(3, 7, 3, 13, 'K').rect(17, 7, 17, 13, 'K');
    const canopy = part();
    for (let x = 0; x <= 20; x++) {
      const c = Math.floor(x / 3) % 2 ? 'W' : 'R';
      canopy.rect(x, 2, x, 5, c);
      if (x % 3 === 1) canopy.px(c, [x, 6]);
    }
    canopy.outline().swap('R', 'U', (x, y) => y >= 5).swap('W', 'S', (x, y) => y >= 5);
    // on the counter: a little machine and a stack of cups
    const kit = part().rect(5, 9, 10, 13, 'S').rect(13, 8, 15, 13, 'W').outline();
    kit.rows(5, 9, ['WWWWWW', 'SSSSRS', 'SKKKSS', 'SSKSSS', 'SWWWSS']).rect(13, 10, 15, 10, 'R').rect(13, 12, 15, 12, 'S');
    s.draw(wheel(8.5, 28.5, 4)).draw(frame).draw(bars).draw(wheel(28.5, 26.5, 5.5)).draw(saddle).draw(posts).draw(box).draw(kit).draw(canopy);
    return s.px('W', [7, 7], [8, 8]);
  }],

  ['guitar on a stool', () => {
    const s = scene(S, S, 'V');
    for (const [x, y] of [[1, 12], [30, 24], [2, 20], [31, 10], [0, 27], [25, 28]]) s.rect(x, y, x + 3, y, 'B');
    s.band(31, 35, 'N').band(30, 30, 'K').band(31, 31, 'A').px('K', [9, 33], [9, 34], [9, 35], [26, 32], [26, 33], [26, 34], [26, 35]);
    // a string of lights, each with a soft glow
    const bulbs = [[2, 3], [8, 4], [14, 3], [20, 3], [33, 2]];
    for (const [x, y] of bulbs) glow(s, x + 0.5, y + 2, 2.6, 'V', 'B');
    s.curve([0, 1], [9, 7], [18, 2], 'K').curve([18, 2], [27, 7], [35, 1], 'K');
    for (const [x, y] of bulbs) s.rect(x, y + 1, x + 1, y + 2, 'Y').px('O', [x, y + 3], [x + 1, y + 3]).px('W', [x, y + 1]);
    // music drifting off
    s.rows(26, 12, ['..YY', '..Y.', '..Y.', 'YYY.', 'YYY.']).rows(30, 17, ['.WWW', '.W.W', '.W.W', 'WW.WW', 'WW.WW']).twinkle(23, 20, 'Y').px('W', [23, 20]);
    const stool = part().rect(7, 22, 18, 23, 'R').rect(6, 24, 19, 24, 'A');
    capsule(stool, 8, 25, 6, 33, 0.8, 'A');
    capsule(stool, 17, 25, 19, 33, 0.8, 'A');
    stool.rect(8, 29, 17, 29, 'A').outline();
    stool.px('N', [7, 33], [6, 33], [19, 33], [20, 33], [17, 29], [16, 29]).rect(8, 24, 19, 24, 'N').px('W', [8, 22], [9, 22]);
    const ux = 0.743, uy = -0.669, at = (d) => [12.5 + ux * d, 16 + uy * d];
    const body = part().circ(12.5, 16, 5.8, 'A').circ(...at(6.2), 4.3, 'A').outline();
    crescent(body, 'A', 'O', 13.5, 15, 7.6, 7.6, 1.6);
    body.circ(...at(3.4), 2.4, 'N').circ(...at(3.4), 1.5, 'K');
    rell(body, ...at(-2.4), 0.9, 2.6, -42, 'N');
    const neck = part();
    capsule(neck, ...at(6.5), ...at(17.5), 1.0, 'N');
    capsule(neck, ...at(17.8), ...at(20.3), 1.6, 'N');
    neck.outline().line(...at(7), ...at(17), 'W').px('W', [26, 1], [29, 4], [28, 0]).px('S', [29, 3]);
    return s.draw(stool).draw(body).draw(neck);
  }],

  ['coffee roaster', () => {
    const s = scene(S, S, 'C');
    s.px('W', [2, 3], [3, 3], [2, 4], [30, 6], [31, 6], [30, 7], [27, 13], [28, 13], [1, 18], [1, 19], [33, 2]);
    s.band(31, 35, 'N').band(30, 30, 'K').px('A', [2, 33], [3, 33], [4, 33], [13, 34], [14, 34], [31, 33], [32, 33]);
    const pipe = part().rect(19, 0, 21, 10, 'S').outline().rect(19, 0, 19, 10, 'W').rect(19, 5, 21, 5, 'K');
    const hopper = part().poly([[7, 3], [17, 3], [14, 8], [10, 8]], 'S').rect(6, 1, 18, 2, 'S').outline();
    hopper.rect(6, 1, 18, 1, 'W').px('W', [8, 4], [9, 5], [10, 6]).px('N', [8, 0], [10, 0], [11, 0], [13, 0], [15, 0], [16, 0]);
    // the red drum with its brass-ringed window
    const body = part().rrect(3, 9, 22, 24, 4, 'R').outline();
    crescent(body, 'R', 'U', 12.5, 16.5, 10.5, 8.5, 1.5);
    body.circ(12.5, 16.5, 5.4, 'Y').circ(12.5, 16.5, 4.3, 'K').circ(12.5, 16.5, 3.3, 'O').swap('O', 'N', (x, y) => y >= 17).px('K', [11, 18], [13, 19], [14, 17], [10, 17]).px('A', [12, 18], [11, 19]).px('W', [11, 14], [10, 15]);
    body.px('O', [16, 20], [17, 19], [15, 21], [14, 21]).px('W', [5, 11], [6, 10], [5, 12]).rect(19, 15, 20, 18, 'K').px('Y', [19, 14], [20, 14]).circ(19.5, 11.5, 1.5, 'W').px('K', [19, 11], [20, 12]);
    const base = part().rect(5, 25, 20, 27, 'K').rect(5, 28, 7, 30, 'K').rect(18, 28, 20, 30, 'K').rect(6, 26, 19, 26, 'S');
    // the cooling tray, heaped with beans
    const tray = part().ell(27, 21.5, 6.6, 2.8, 'N').rect(20, 22, 34, 25, 'S').outline();
    tray.rect(20, 22, 34, 22, 'W').rect(20, 25, 34, 25, 'K').px('K', [23, 20], [26, 19], [29, 20], [31, 21], [25, 21], [28, 21]).px('A', [24, 20], [27, 19], [30, 20], [22, 21], [27, 21]);
    tray.rect(26, 26, 28, 29, 'K').rect(23, 30, 31, 30, 'K').px('S', [27, 26], [27, 27], [27, 28]);
    return s.draw(pipe).draw(hopper).draw(base).draw(body).draw(tray);
  }],

  ['cafe door', () => {
    const s = scene(S, S, 'W');
    for (const [x, y] of [[0, 3], [3, 8], [0, 13], [31, 3], [29, 9], [32, 14], [2, 17], [30, 19], [24, 3], [27, 6]]) s.rect(x, y, x + 2, y, 'S');
    s.band(34, 35, 'S').rect(10, 34, 24, 34, 'N').px('A', [12, 34], [14, 34], [16, 34], [18, 34], [20, 34], [22, 34]);
    const door = part().rect(8, 10, 26, 33, 'N').outline();
    door.rect(9, 11, 25, 33, 'K').rect(10, 12, 24, 33, 'R').rect(24, 12, 24, 33, 'U').rect(12, 14, 22, 22, 'K').rect(13, 15, 21, 21, 'Y').rect(17, 15, 17, 21, 'K').rect(13, 18, 21, 18, 'K');
    door.px('W', [13, 16], [14, 15], [18, 16], [19, 15], [13, 20], [14, 19]).px('O', [16, 21], [15, 21], [16, 20], [21, 21], [20, 21], [21, 20], [16, 17], [21, 17]);
    door.rect(12, 26, 22, 31, 'U').rect(13, 27, 21, 30, 'R').rect(13, 24, 19, 24, 'Y').px('O', [19, 24]).rect(22, 24, 23, 25, 'Y').px('O', [23, 25]).px('W', [22, 24]);
    // the brass bell on its bracket
    const bell = part().px('Y', [17, 2]).rect(16, 3, 18, 4, 'Y').rect(15, 5, 19, 6, 'Y').px('O', [17, 7]).outline();
    bell.px('O', [19, 5], [19, 6], [18, 6], [18, 4]).px('W', [16, 3], [16, 4]);
    s.rect(9, 0, 17, 0, 'K').rect(9, 0, 9, 8, 'K').px('K', [10, 1], [11, 2], [12, 3], [8, 4], [10, 4]);
    s.px('S', [13, 3], [12, 5], [13, 7], [21, 3], [22, 5], [21, 7], [23, 2], [24, 5], [23, 8]);
    // two little bay trees
    const tree = part().rect(2, 29, 6, 33, 'O').rect(1, 28, 7, 28, 'O').rect(4, 25, 4, 27, 'N').circ(4, 21.5, 3.3, 'G').outline();
    tree.px('D', [5, 23], [6, 22], [4, 24], [3, 24], [6, 21], [5, 24]).px('W', [2, 20], [3, 19]).rect(6, 29, 6, 33, 'R').px('R', [7, 28]).rect(2, 31, 5, 31, 'W');
    tree.mirror(17);
    return s.draw(door).draw(bell).draw(tree);
  }],

  ['neon sign', () => {
    const s = scene(S, S, 'V');
    s.line(4, 9, 9, 4, 'B').line(4, 12, 6, 10, 'B').line(31, 24, 27, 28, 'B').line(31, 27, 29, 29, 'B');
    for (let y = 3; y <= 11; y += 2) s.px('S', [6, y], [25, y]);
    const neon = part();
    neon.rect(8, 13, 23, 14, 'M').rect(8, 15, 9, 23, 'M').rect(22, 15, 23, 23, 'M').rect(11, 25, 20, 26, 'M').px('M', [9, 24], [10, 24], [10, 25], [21, 24], [22, 24], [21, 25]);
    neon.rect(25, 16, 27, 17, 'M').rect(27, 18, 28, 21, 'M').rect(25, 22, 27, 23, 'M');
    neon.rect(6, 29, 25, 30, 'C').px('C', [4, 28], [5, 28], [5, 29], [26, 28], [27, 28], [26, 29]);
    for (const x of [11, 15, 19]) neon.rect(x, 9, x + 1, 10, 'Y').rect(x + 1, 7, x + 2, 8, 'Y').rect(x, 5, x + 1, 6, 'Y').rect(x + 1, 3, x + 2, 4, 'Y');
    neon.rows(12, 16, ['.CC.CC.', 'C..C..C', 'C.....C', '.C...C.', '..C.C..', '...C...']);
    // each tube lights the glass around it
    const halo = part();
    for (const [c, g] of [['M', 'U'], ['C', 'B'], ['Y', 'O']]) halo.where((x, y) => neon.get(x, y) === null && halo.get(x, y) === null && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([dx, dy]) => neon.get(x + dx, y + dy) === c), g);
    neon.rect(10, 13, 15, 13, 'W').rect(8, 16, 8, 19, 'W').rect(22, 16, 22, 18, 'W').rect(12, 25, 15, 25, 'W').rect(8, 29, 13, 29, 'W').px('W', [25, 16], [26, 16], [27, 18], [11, 9], [12, 7], [15, 9], [16, 7], [19, 9], [20, 7], [11, 5], [15, 5], [19, 5]);
    s.draw(halo).draw(neon);
    // the window frame
    s.rect(0, 0, 35, 1, 'N').rect(0, 0, 1, 35, 'N').rect(34, 0, 35, 35, 'N').rect(0, 33, 35, 35, 'N');
    s.rect(2, 2, 33, 2, 'K').rect(2, 2, 2, 32, 'K').rect(33, 2, 33, 32, 'K').rect(2, 32, 33, 32, 'K').rect(0, 0, 35, 0, 'A').rect(0, 0, 0, 35, 'A').rect(2, 33, 33, 33, 'A');
    return s;
  }],

  ['two frogs behind the counter', () => {
    const s = scene(S, S, 'C');
    s.band(7, 7, 'B');
    // the shelf of cups behind them
    const shelf = part().rect(0, 5, 35, 5, 'N');
    for (const x of [2, 9, 16, 23, 30]) shelf.rect(x, 1, x + 2, 3, 'W').px('W', [x + 3, 2]);
    shelf.outline();
    for (const x of [2, 9, 16, 23, 30]) shelf.rect(x, 2, x + 2, 2, x % 2 ? 'N' : 'R');
    // Cino: latte and cream, sleepy-eyed, in his cream jumper
    const cbody = part().rrect(2, 21, 15, 31, 2, 'W').outline();
    cbody.px('A', [5, 23], [7, 23], [9, 23], [11, 23], [15, 24], [15, 25], [15, 26], [15, 27], [15, 28]).px('K', [4, 26], [4, 27], [4, 28]);
    const chead = part().ell(8.5, 16, 7.5, 5.5, 'A').circ(5, 11.2, 2.7, 'A').circ(12, 11.2, 2.7, 'A').outline();
    chead.swap('A', 'W', (x, y) => y >= 19 || (y === 18 && x % 6 < 3));
    chead.px('W', [6, 15], [7, 14], [8, 14], [9, 15], [10, 15], [11, 14], [3, 9], [10, 9]);
    chead.edge('A', 'N', 'br', { against: 'K' });
    for (const cx of [5, 12]) chead.rect(cx - 1, 10, cx + 1, 10, 'N').rect(cx - 2, 11, cx + 2, 11, 'K').px('W', [cx - 1, 12], [cx + 1, 12]).px('K', [cx, 12]);
    chead.rect(5, 19, 12, 19, 'K').px('K', [4, 18], [13, 18]).px('M', [2, 16], [3, 16], [14, 16], [15, 16]);
    // Peppermint: gingerbread with icing squiggles and a peppermint bow tie
    const pbody = part().rrect(20, 21, 33, 31, 2, 'N').outline();
    pbody.rect(33, 23, 33, 28, 'U').px('W', [20, 24], [21, 25], [20, 26], [33, 24], [32, 25], [33, 26]);
    const phead = part().ell(26.5, 16, 7.5, 5.5, 'N').circ(23, 11.2, 2.7, 'N').circ(30, 11.2, 2.7, 'N').outline();
    crescent(phead, 'N', 'U', 26.5, 15.5, 7.6, 6.6, 1.2);
    for (const cx of [23, 30]) phead.rect(cx - 1, 10, cx + 1, 12, 'W').rect(cx - 1, 11, cx, 12, 'K');
    phead.px('W', [22, 15], [23, 14], [24, 15], [25, 14], [26, 15], [27, 14], [28, 15], [29, 14], [30, 15], [31, 14]);
    phead.rows(24, 17, ['KKKKKK', 'KRMMRK', '.KKKK.']).px('M', [21, 17], [22, 17], [31, 17], [32, 17]);
    const tie = part().rows(22, 22, ['RWR.RR.RWR', 'RWRWRRWRWR', 'RWR.RR.RWR']).outline();
    s.draw(shelf).draw(cbody).draw(pbody).draw(chead).draw(phead).draw(tie);
    // the counter
    s.band(29, 29, 'K').band(30, 31, 'A').band(32, 35, 'N').band(32, 32, 'U').rect(0, 30, 35, 30, 'W');
    for (const x of [8, 17, 26]) s.rect(x, 33, x, 35, 'K');
    // his takeaway cup, and a paw to hold it
    const cup = part().rows(12, 20, ['.KKKKK.', 'KWWWWWK', 'KKKKKKK', 'KRRRRRK', 'KWWWWWK', 'KRRRRRK', '.KRRRK.', '.KKKKK.']);
    const paws = part().rect(11, 25, 13, 26, 'A').rect(2, 27, 4, 28, 'A').outline();
    // and the tray of cookies
    const tray = part().ell(27, 28, 7.5, 2.4, 'S').px('O', [22, 26], [26, 25], [27, 25], [31, 26]).rect(21, 27, 23, 28, 'O').rect(25, 26, 28, 28, 'O').rect(30, 27, 32, 28, 'O').outline();
    tray.px('N', [22, 27], [26, 26], [27, 27], [25, 28], [31, 27], [28, 28], [21, 28]).px('W', [23, 30], [24, 30], [25, 30]);
    s.draw(cup).draw(paws).draw(tray);
    return s.px('W', [17, 18], [18, 17], [17, 16], [18, 15]);
  }],
];
