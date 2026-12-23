// Girlbosses, second half: open for business. Shops, treats and deliveries,
// ending on the three frog ladies themselves. 32 x 32.
// Bright and confident: hot pink, teal, gold and crisp white on clean pastels.
import { scene, layer } from './draw.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Upright stripes of `to` over the `base` cells in a box: `wide` thick every `every`, starting at x0.
const pinstripe = (l, x0, y0, x1, y1, base, to, every = 4, wide = 2) =>
  l.where((x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && l.get(x, y) === base && (x - x0) % every < wide, to);

// A little hand-drawn bitmap as its own layer, with a colour swap (e.g. { X: 'R', x: 'U' }) and an optional flip.
const stamp = (x, y, lines, map = {}, flip = false) => {
  const w = Math.max(...lines.map((l) => l.length)), l = part();
  lines.forEach((line, dy) => [...line.padEnd(w, '.')].forEach((ch, dx) => {
    if (ch !== '.' && ch !== ' ') l.set(x + (flip ? w - 1 - dx : dx), y + dy, map[ch] || ch);
  }));
  return l;
};

export const pictures = [
  ['shopping bags', () => {
    const s = scene(S, S, 'A');
    s.band(27, 31, 'W').band(27, 27, 'S');
    // the tall teal bag at the back, with white ribbon handles
    const tealH = part().arc(7.5, 10, 3.5, 6, 180, 360, 'W').arc(7.5, 10, 2.5, 5, 180, 360, 'W').outline();
    tealH.px('S', [10, 6], [11, 7], [11, 8], [11, 9]);
    const teal = part().rect(2, 10, 13, 26, 'C').outline();
    pinstripe(teal, 4, 10, 13, 26, 'C', 'W', 4, 2);
    teal.rect(2, 10, 13, 11, 'B').px('W', [2, 13], [2, 14]);
    // the big pink one in front
    const pinkH = part().arc(20, 14, 5, 8, 180, 360, 'R').arc(20, 14, 4, 7, 180, 360, 'R').outline();
    pinkH.px('M', [16, 9], [17, 8], [17, 7]);
    const pink = part().rect(12, 14, 28, 27, 'M').outline();
    pink.rect(26, 14, 28, 27, 'R').rect(12, 27, 28, 27, 'R').heart(19.5, 19, 7, 'W').px('S', [21, 23], [20, 24], [22, 22]).px('W', [13, 16], [13, 17], [13, 18]);
    const bow = part().rows(16, 13, ['RR.....RR', 'RRR.R.RRR', 'RRRRRRRRR', 'RR.R.R.RR', '...R.R...']).outline();
    bow.px('M', [16, 13], [23, 13]).px('K', [20, 15]);
    // the little gold one
    const goldH = part().arc(6.5, 20, 2.5, 3.5, 180, 360, 'O').outline();
    const gold = part().rect(3, 20, 10, 27, 'Y').outline();
    gold.rect(9, 20, 10, 27, 'O').rect(3, 27, 10, 27, 'O').rect(3, 23, 10, 24, 'W').px('S', [9, 23], [10, 23], [9, 24], [10, 24]).px('W', [4, 21]);
    s.draw(tealH).draw(teal).draw(pinkH).draw(pink).draw(bow).draw(goldH).draw(gold);
    return s.twinkle(27, 4, 'W', 2).twinkle(15, 3, 'W').px('W', [23, 2], [30, 10], [1, 4]);
  }],

  ['cash register', () => {
    const s = scene(S, S, 'C');
    s.dots('W', 6, 6, { x0: 2, y0: 3, y1: 26 });
    s.band(28, 31, 'A').band(28, 28, 'W');
    const receipt = part().rect(17, 0, 21, 3, 'W').outline();
    receipt.px('S', [18, 1], [19, 1], [20, 1], [21, 0], [21, 1], [21, 2]);
    const crank = part().rect(26, 13, 29, 14, 'S').rect(28, 9, 29, 13, 'S').circ(28.5, 7.5, 1.6, 'R').outline();
    crank.px('W', [28, 7]);
    const head = part().rrect(8, 2, 23, 7, 2, 'M').outline();
    head.shade('M', 'R').rect(10, 3, 21, 6, 'K').rect(11, 4, 20, 5, 'G').px('W', [11, 4], [12, 4], [11, 5]);
    const body = part().poly([[8, 9], [23, 9], [26, 16], [5, 16]], 'M').rect(4, 17, 27, 19, 'M').outline();
    body.shade('M', 'R', { against: 'K' }).rect(4, 17, 27, 17, 'Y').rect(26, 17, 27, 17, 'O');
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
      const x = 7 + k * 3, y = 10 + r * 3;
      body.rect(x, y, x + 1, y + 1, k === 5 ? 'Y' : 'W').px(k === 5 ? 'O' : 'S', [x + 1, y + 1]);
    }
    // the drawer, pulled right out: notes on the left, coins on the right
    const drawer = part().rect(3, 20, 28, 27, 'M').outline();
    drawer.rect(3, 20, 28, 24, 'K').rect(3, 25, 28, 25, 'W').swap('M', 'R', (x, y) => y === 27 || x >= 27).rect(13, 26, 18, 26, 'Y');
    drawer.rect(4, 21, 8, 24, 'G').rect(10, 21, 14, 24, 'G').px('W', [4, 22], [5, 22], [6, 22], [7, 22], [8, 22], [10, 22], [11, 22], [12, 22], [13, 22], [14, 22]);
    for (const x of [16, 20, 24]) drawer.rows(x, 21, ['.Y.', 'YYY', 'YYO', 'YOO']).px('W', [x, 22]);
    return s.draw(receipt).draw(crank).draw(head).draw(body).draw(drawer);
  }],

  ['gold coins', () => {
    const s = scene(S, S, 'M');
    s.band(25, 31, 'U').band(25, 25, 'R').px('R', [1, 29], [2, 30], [29, 30], [30, 29], [12, 30], [20, 30]);
    const stack = (cx, top, n, rx, th = 3) => {
      const bot = top + n * th, l = part();
      l.ell(cx, top, rx, 1.7, 'Y').rect(Math.ceil(cx - rx), top, Math.floor(cx + rx), bot, 'Y').ell(cx, bot, rx, 1.7, 'Y').outline();
      for (let i = 0; i <= n; i++) l.arc(cx, top + i * th, rx, 1.7, 0, 180, 'O');
      l.swap('Y', 'O', (x, y) => x > cx + rx - 2.2 && y > top);
      l.swap('Y', 'W', (x, y) => x === Math.ceil(cx - rx) + 1 && y > top + 1 && (y - top) % th === 0);
      l.px('W', [Math.round(cx - 2), top - 1], [Math.round(cx - 1), top - 1], [Math.round(cx - 2), top]);
      return l;
    };
    s.draw(stack(9, 12, 4, 4)).draw(stack(20, 6, 6, 4)).draw(stack(14.5, 20, 2, 4.5));
    s.draw(stack(4.5, 27, 1, 3.5, 2));
    const coin = part().circ(26, 23.5, 4.5, 'Y').outline();
    coin.arc(26, 23.5, 4.5, 4.5, -10, 120, 'O').arc(26, 23.5, 2.6, 2.6, 0, 360, 'O').px('W', [23, 21], [24, 20], [25, 20], [22, 22]);
    s.draw(coin);
    return s.twinkle(4, 6, 'W', 2).twinkle(28, 6, 'W').twinkle(13, 3, 'W').px('W', [27, 13], [2, 15], [29, 16]);
  }],

  ['hat boxes', () => {
    const s = scene(S, S, 'Y');
    s.dots('W', 6, 6, { x0: 2, y0: 3, y1: 25 });
    s.band(28, 31, 'W').band(28, 28, 'S');
    const box = (x0, x1, yl, yb, col, lo) => {
      const l = part().rect(x0 - 1, yl, x1 + 1, yl + 1, col).rect(x0, yl + 2, x1, yb, col).outline();
      l.rect(x0, yl + 2, x1, yl + 2, 'K');
      pinstripe(l, x0 + 1, yl + 3, x1, yb, col, 'W');
      const w = Math.round((x1 - x0) / 5);
      l.swap(col, lo, (x, y) => x > x1 - w || y === yl + 1).swap('W', 'S', (x) => x > x1 - w);
      l.px('W', [x0, yl], [x0 + 1, yl]);
      return l;
    };
    const bottom = box(5, 26, 23, 29, 'M', 'R');
    const mid = box(8, 23, 15, 21, 'C', 'B');
    const top = box(11, 20, 7, 13, 'P', 'B');
    // a straw boater perched on top
    const hat = part().rrect(12, 1, 19, 4, 1, 'W').rect(9, 5, 22, 5, 'W').outline();
    hat.rect(12, 3, 19, 4, 'R').px('S', [19, 1], [19, 2], [20, 5], [21, 5], [22, 5]).px('M', [13, 3], [13, 4], [14, 3]);
    return s.draw(bottom).draw(mid).draw(top).draw(hat);
  }],

  ['nail polish', () => {
    const s = scene(S, S, 'P');
    s.band(27, 28, 'W').band(29, 29, 'B');
    const bottle = (cx, round, col, lo, capTop) => {
      const l = part();
      if (round) l.ell(cx, 20, 3.5, 5.5, col); else l.rrect(cx - 2, 14, cx + 2, 25, 1, col);
      l.rect(cx - 1, capTop, cx + 1, 13, 'K').outline();
      l.shade(col, lo).rect(cx - 1, 13, cx + 1, 13, 'W').px('W', [cx - 1, capTop + 1], [cx - 1, capTop + 2], [cx - 1, capTop + 3]);
      l.px('W', [cx - (round ? 2 : 1), 16], [cx - (round ? 2 : 1), 17], [cx - (round ? 2 : 1), 18], [cx - (round ? 2 : 1), 20]);
      return l;
    };
    s.draw(bottle(4, false, 'R', 'U', 5)).draw(bottle(11, true, 'M', 'R', 7)).draw(bottle(18, false, 'C', 'B', 4)).draw(bottle(25, true, 'Y', 'O', 6));
    return s.twinkle(8, 3, 'W').twinkle(22, 2, 'W').twinkle(29, 4, 'W').px('W', [14, 4], [1, 9]);
  }],

  ['sewing machine', () => {
    const s = scene(S, S, 'W');
    s.dots('Y', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(27, 31, 'A').band(27, 27, 'N');
    const wheel = part().circ(27.5, 11.5, 3, 'W').outline();
    wheel.shade('W', 'S').px('K', [28, 11], [28, 12]);
    const spool = part().rect(14, 1, 18, 1, 'A').rect(15, 2, 17, 4, 'R').rect(14, 5, 18, 5, 'A').outline();
    spool.px('M', [15, 2], [15, 3]);
    const m = part().rrect(4, 7, 25, 12, 2, 'C').rect(4, 9, 9, 17, 'C').rect(19, 9, 25, 23, 'C').rrect(2, 23, 27, 25, 1, 'C').outline();
    m.shade('C', 'B').rect(2, 25, 27, 25, 'B').rect(6, 8, 15, 8, 'W').circ(22, 15, 1.6, 'W').px('K', [22, 15]).px('K', [21, 19], [22, 19], [23, 19]).px('Y', [12, 10], [13, 10], [14, 10], [15, 10], [16, 10]);
    // pink cloth running under the needle and off the table
    const cloth = part().rect(0, 21, 16, 22, 'M').poly([[0, 21], [7, 21], [8, 29], [5, 30], [3, 29], [0, 30]], 'M').outline();
    cloth.shade('M', 'R').px('W', [1, 21], [3, 21], [5, 21], [7, 21], [9, 21], [11, 21]).px('R', [3, 25], [3, 26], [3, 27], [6, 24], [6, 25]);
    const needle = part().rect(6, 18, 7, 19, 'S').outline().px('S', [7, 20], [7, 21]).rect(5, 21, 9, 21, 'K');
    s.draw(wheel).draw(spool).draw(m).draw(cloth).draw(needle);
    return s.px('R', [13, 5], [12, 6], [11, 6], [10, 6]);
  }],

  ['pincushion', () => {
    const s = scene(S, S, 'Y');
    s.dots('W', 6, 6, { x0: 2, y0: 2, y1: 20 });
    s.band(23, 31, 'A').band(23, 23, 'W');
    // two reels of thread
    const reel = (x0, x1, y0, y1, col, lo) => {
      const l = part().rect(x0, y0, x1, y0 + 1, 'A').rect(x0 + 1, y0 + 2, x1 - 1, y1 - 2, col).rect(x0, y1 - 1, x1, y1, 'A').outline();
      l.where((x, y) => l.get(x, y) === col && (x + y) % 3 === 0, lo).px('W', [x0, y0], [x0 + 1, y0]);
      return l;
    };
    const reels = part().draw(reel(21, 28, 5, 20, 'M', 'R')).draw(reel(25, 30, 12, 22, 'G', 'Y'));
    // pins
    const pins = part().line(8, 11, 4, 4, 'S').line(13, 10, 14, 3, 'S').line(17, 11, 20, 6, 'S');
    const heads = part().circ(3.5, 3.5, 1.4, 'W').circ(14, 2.5, 1.4, 'M').circ(20.5, 5.5, 1.4, 'G').outline();
    const tom = part().ell(11.5, 15.5, 9.5, 7, 'R').outline();
    crescent(tom, 'R', 'U', 11.5, 15.5, 9, 6.5, 2);
    tom.curve([11, 9], [5, 12], [6, 21], 'U').curve([12, 9], [18, 12], [17, 21], 'U').px('W', [5, 12], [6, 11], [7, 11], [5, 13]);
    const calyx = part().star(11.5, 9.5, 3, 'G').outline();
    // the tape measure, snaking across the front
    const tape = part();
    tape.curve([0, 25], [9, 32], [17, 26], 'Y', 3).curve([17, 26], [24, 21], [32, 28], 'Y', 3).outline();
    tape.where((x, y) => tape.get(x, y) === 'Y' && x % 2 === 0 && tape.get(x, y - 1) === 'K', 'K');
    s.draw(reels).draw(pins).draw(heads).draw(tom).draw(calyx).draw(tape);
    return s;
  }],

  ['shoe shop', () => {
    const s = scene(S, S, 'C');
    for (const y of [9, 20, 30]) s.band(y, y, 'W').band(y + 1, y + 1, 'S');
    const heel = ['..........KK.', '.........KXXK', '........KXXXK', '.KKK...KXXXXK', 'KXXXKKKXXXXxK', 'KWXXXXXXXxKxK', '.KxxxxxxK.KxK', '..KKKKKK...K.'];
    const trainer = ['...KKKK......', '..KXXXXK.....', '..KXXXXXKK...', '.KXXWXWXXXKK.', '.KXXXXXXXXXXK', 'KWWWWWWWWWWWK', '.KKKKKKKKKKK.'];
    const boot = ['......KKKKK.', '......KXXXXK', '......KXXXxK', '.....KXXXXxK', '.KKKKXXXXXxK', 'KXXXXXXXXXxK', 'KxxxxxxxKKxK', '.KKKKKKK.KK.'];
    s.draw(stamp(1, 1, heel, { X: 'R', x: 'U' })).draw(stamp(17, 1, heel, { X: 'M', x: 'R' }, true));
    s.draw(stamp(2, 13, trainer, { X: 'Y' })).draw(stamp(17, 13, trainer, { X: 'M' }, true));
    s.draw(stamp(2, 22, boot, { X: 'N', x: 'U' })).draw(stamp(17, 22, boot, { X: 'R', x: 'U' }, true));
    return s;
  }],

  ['rhubarb lemonade', () => {
    const s = scene(S, S, 'G');
    s.dots('Y', 6, 6, { x0: 2, y0: 2, y1: 24 });
    s.checker(27, 31, 2, 'W', 'M');
    const bottles = part();
    for (const x of [6, 11, 17, 22]) {
      const b = part().rect(x, 2, x + 3, 3, 'Y').rect(x + 1, 4, x + 2, 7, 'W').rect(x, 8, x + 3, 20, 'M').outline();
      b.px('M', [x + 1, 6], [x + 2, 6], [x + 1, 7], [x + 2, 7]).rect(x, 12, x + 3, 15, 'W').px('R', [x + 1, 13], [x + 2, 14]).px('W', [x, 9], [x, 10]).px('R', [x + 3, 9], [x + 3, 10], [x + 3, 11]);
      bottles.draw(b);
    }
    const crate = part().rect(3, 17, 28, 28, 'A').outline();
    crate.rect(6, 21, 25, 22, 'K').rect(3, 17, 5, 28, 'N').rect(26, 17, 28, 28, 'N').rect(6, 20, 25, 20, 'N').rect(6, 28, 25, 28, 'N').px('K', [4, 18], [27, 18], [4, 27], [27, 27], [4, 24], [27, 24]);
    for (const x of [6, 11, 17, 22]) crate.rect(x, 21, x + 3, 22, 'M');
    crate.px('W', [7, 18], [8, 18], [9, 18], [10, 18], [7, 24], [8, 24], [9, 24]);
    return s.draw(bottles).draw(crate);
  }],

  ['flower shop', () => {
    const s = scene(S, S, 'A');
    s.band(28, 31, 'S').band(28, 28, 'W');
    // sign board with three painted flowers
    const sign = part().rect(6, 1, 25, 4, 'W').outline();
    for (const x of [10, 15, 20]) sign.px('M', [x, 2], [x + 1, 2], [x, 3], [x + 1, 3]).px('G', [x - 1, 3], [x + 2, 2]);
    const awning = part().rect(1, 7, 30, 10, 'M');
    for (let x = 1; x <= 30; x += 4) awning.rect(x, 11, x + 2, 11, 'M');
    pinstripe(awning, 1, 7, 30, 11, 'M', 'W', 4, 2);
    awning.outline();
    const win = part().rect(3, 14, 16, 23, 'C').outline();
    win.px('W', [5, 15], [4, 16], [7, 15], [6, 16], [5, 17]).rect(3, 20, 16, 23, 'G').px('R', [4, 20], [8, 21], [12, 20], [15, 21]).px('Y', [6, 21], [10, 20], [14, 20]);
    const door = part().rect(20, 14, 27, 27, 'G').outline();
    door.rect(22, 16, 25, 20, 'C').px('W', [22, 16], [23, 16], [22, 17]).px('Y', [21, 22], [21, 23]).rect(22, 23, 25, 25, 'K').rect(22, 23, 25, 25, 'G').px('K', [22, 22], [23, 22], [24, 22], [25, 22], [22, 26], [23, 26], [24, 26], [25, 26]);
    // buckets of flowers on the pavement
    const buckets = part();
    const bucket = (x, col, n) => {
      const b = part().poly([[x, 24], [x + 4, 24], [x + 3, 29], [x + 1, 29]], 'S');
      b.px('G', [x + 1, 23], [x + 3, 23], [x + 2, 22], [x + 2, 23]);
      b.circ(x + 0.5, 21.5, 1.2, col).circ(x + 3.5, 21.5, 1.2, col).circ(x + 2, 19.5, 1.2, n).outline();
      b.px('W', [x + 1, 25], [x + 1, 26]);
      buckets.draw(b);
    };
    bucket(2, 'R', 'R'); bucket(8, 'Y', 'Y'); bucket(14, 'M', 'M');
    return s.draw(sign).draw(awning).draw(win).draw(door).draw(buckets);
  }],
];
