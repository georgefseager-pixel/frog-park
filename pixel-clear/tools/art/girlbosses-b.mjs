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

// The three ladies. Each is eight pixels wide inside her outline, drawn from
// little bitmaps: X is skin, x its shadow.
const girls = () => {
  const s = scene(S, S, 'Y');
  s.band(27, 31, 'W');
  for (const x of [2, 12, 22]) s.rect(x, 28, x + 7, 28, 'S');
  const lady = (x0, head, body, map) => part().draw(stamp(x0, 7, head, map)).draw(stamp(x0, 17, body, map)).outline();
  // Princess: pale pink, heavy lids, a tiara and a frilly dress
  const princess = lady(2, [
    '.WX..WX.',
    'WXXXXXXX',
    'XRRXXRRX',
    'XKKXXKKX',
    'WXXXXXXX',
    'XXXXXKXX',
    'XXXKKXXX',
    'XXXXXXXx',
    '.XXXXxx.',
  ], [
    '.XMMMMX.',
    'X.MYYM.X',
    'X.MMMM.X',
    '.XMMMRX.',
    '.WWWWWW.',
    'MMMMMMMR',
    'WWWWWWWW',
    'MMMMMMRR',
    'WWWWWWWW',
    'XXX..XXX',
  ], { X: 'M', x: 'R' });
  const tiara = part().rows(3, 4, ['Y.YY.Y', 'YYRRYY']).outline();
  // Tilly: teal, with a lace collar and pearls
  const tilly = lady(12, [
    '.XX..XX.',
    'XXXXXXXX',
    'XWKXXWKX',
    'XKKXXKKX',
    'XXXXXXXX',
    'MKXXXXKM',
    'XXKKKKXx',
    'XXXXXXxx',
    '.Xxxxxx.',
  ], [
    '.AWAAWA.',
    'X.AAAA.X',
    'X.XXXX.x',
    '.XWXXWx.',
    '.XXWWXx.',
    '.XXXXXx.',
    '.XXXXxx.',
    '.Xxxxxx.',
    '.XX..Xx.',
    'XXX..XXx',
  ], { X: 'C', x: 'B' });
  // Rhubarb: bright pink, in a flat cap and a striped apron
  const cap = part().rows(22, 3, ['..NNNNN.', '.NNNNNNN', 'NNNNN...']).outline();
  cap.px('A', [25, 3], [26, 3], [24, 4]).px('K', [27, 5], [28, 5], [29, 5]);
  const rhubarb = lady(22, [
    '.XX..XX.',
    'XXXXXXXx',
    'XWKXXWKx',
    'XKKXXKKx',
    'XXXXXXXx',
    'RKXXXXKR',
    'XXKKKKxx',
    'XXXXXxxx',
    '.xxxxxx.',
  ], [
    '.XWXXWX.',
    'X.MWMW.X',
    'X.MWMW.x',
    '.XMWMWx.',
    '.WMWMWM.',
    '.WMWMWM.',
    '.WMWMWM.',
    '.WMWMWM.',
    '.XX..Xx.',
    'XXX..XXx',
  ], { X: 'M', x: 'R' });
  s.draw(princess).draw(tiara).draw(tilly).draw(rhubarb).draw(cap);
  return s.twinkle(15, 3, 'W').px('W', [20, 1], [11, 1], [1, 1], [30, 1], [11, 5], [6, 0]);
};

export const pictures = [
  ['gold coins', () => {
    const s = scene(S, S, 'M');
    s.band(25, 31, 'U').band(25, 25, 'R').band(30, 31, 'R');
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
    s.draw(stack(5, 25, 1, 3.5, 2));
    const coin = part().circ(26, 23.5, 4.5, 'Y').outline();
    coin.arc(26, 23.5, 4.5, 4.5, -10, 120, 'O').arc(26, 23.5, 2.6, 2.6, 0, 360, 'O').px('W', [23, 21], [24, 20], [25, 20], [22, 22]);
    s.draw(coin);
    return s.twinkle(4, 6, 'W', 2).twinkle(28, 6, 'W').twinkle(13, 3, 'W').px('W', [27, 13], [2, 15], [29, 16]);
  }],

  ['shopping bags', () => {
    const s = scene(S, S, 'A');
    s.band(27, 31, 'W').band(27, 27, 'S');
    // a ribbon handle: the top half of a ring, two pixels thick
    const ring = (cx, base, rx, ry, c) => part().where((x, y) => y <= base && ((x - cx) / rx) ** 2 + ((y - base) / ry) ** 2 <= 1 && ((x - cx) / (rx - 1.8)) ** 2 + ((y - base) / (ry - 1.8)) ** 2 > 1, c);
    // the tall teal bag at the back
    const tealH = ring(8, 11, 4.5, 8.5, 'M').outline();
    tealH.px('W', [5, 5], [6, 4]).px('R', [11, 6], [12, 8], [12, 9], [12, 10]);
    const teal = part().rect(2, 11, 14, 27, 'C').outline();
    pinstripe(teal, 4, 11, 14, 27, 'C', 'W', 4, 2);
    teal.swap('W', 'S', (x, y) => y >= 25).rect(2, 11, 14, 12, 'B').px('W', [2, 14], [2, 15]).rect(2, 27, 14, 27, 'B');
    // the big pink one in front, its ribbon tied in a bow
    const pinkH = ring(21, 14, 5.5, 8.5, 'R').outline();
    pinkH.px('M', [17, 9], [18, 8], [18, 7]);
    const pink = part().rect(13, 14, 29, 27, 'M').outline();
    pink.rect(28, 14, 29, 27, 'R').rect(13, 27, 29, 27, 'R').heart(21, 19, 7, 'W').px('S', [22, 24], [23, 23], [21, 25]).px('W', [14, 16], [14, 17], [14, 18]);
    const bow = part().rows(16, 12, ['RR.......RR', 'RRRR.R.RRRR', 'RRRRRRRRRRR', 'RRR.RRR.RRR', '...RR.RR...']).outline();
    bow.px('M', [16, 12], [17, 12], [25, 12]).px('K', [21, 14]);
    s.draw(tealH).draw(teal).draw(pinkH).draw(pink).draw(bow);
    return s.twinkle(28, 4, 'W', 2).twinkle(15, 3, 'W').px('W', [1, 3], [30, 10], [23, 2]);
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
    // a sun hat perched on top
    const hat = part().ell(15.5, 5, 4, 4, 'W').rect(8, 5, 23, 5, 'W');
    hat.where((x, y) => y > 5, '.').outline();
    hat.rect(12, 4, 19, 4, 'R').px('S', [19, 2], [19, 3], [18, 2], [21, 5], [22, 5], [23, 5]).px('M', [13, 4], [14, 4]);
    return s.draw(bottom).draw(mid).draw(top).draw(hat);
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
    // a rhubarb stalk branded on the front
    crate.px('R', [13, 27], [14, 26], [15, 25], [16, 24]).px('G', [17, 23], [18, 23], [17, 24], [18, 24], [19, 24]);
    return s.draw(bottles).draw(crate);
  }],

  ['ribbon cutting', () => {
    const s = scene(S, S, 'Y');
    const bits = [[2, 2, 'W'], [7, 3, 'C'], [22, 2, 'M'], [28, 4, 'W'], [3, 16, 'M'], [27, 16, 'C'], [1, 22, 'W'], [30, 22, 'M'], [5, 27, 'C'], [26, 21, 'W'], [15, 28, 'M'], [12, 23, 'W'], [19, 24, 'C'], [29, 29, 'W'], [2, 30, 'M'], [16, 2, 'W']];
    for (const [x, y, c] of bits) s.rect(x, y, x + ((x + y) % 2), y + ((x + y + 1) % 2), c);
    const ribbon = part().poly([[0, 5], [14, 7], [14, 12], [0, 10]], 'R').outline();
    ribbon.edge('R', 'U', 'b', { depth: 2 }).edge('R', 'M', 't');
    const ribbon2 = ribbon.clone().flipX();
    const half = part().poly([[9, 1], [11, 2], [17, 16], [14, 19]], 'S');
    capsule(half, 16.5, 18.5, 20.5, 22.5, 1.2, 'S');
    half.circ(22.5, 25.5, 3.6, 'C').circ(22.5, 25.5, 1.6, '.').outline();
    crescent(half, 'C', 'B', 22.5, 25.5, 3.6, 3.6, 1.4);
    half.edge('S', 'W', 'l');
    const other = half.clone().flipX();
    s.draw(ribbon).draw(ribbon2).draw(other).draw(half);
    return s.rect(15, 17, 16, 18, 'K').px('W', [15, 17]);
  }],

  ['pink sports car', () => {
    const s = scene(S, S, 'C');
    s.circ(5, 5, 3.6, 'Y').cloud(22, 8, 10, 'W');
    s.band(22, 25, 'A').band(26, 31, 'S').rect(2, 29, 6, 29, 'W').rect(12, 29, 16, 29, 'W').rect(22, 29, 26, 29, 'W');
    const seat = part().rrect(11, 10, 14, 16, 1, 'A').outline();
    seat.px('W', [11, 11], [12, 10]).px('K', [16, 12], [16, 13], [15, 13]);
    const screen = part().poly([[17, 14], [20, 14], [17, 8], [16, 8]], 'C').outline();
    screen.px('W', [16, 9], [17, 10], [17, 11], [18, 12]);
    const body = part().rrect(1, 15, 30, 22, 3, 'M').rrect(1, 13, 9, 17, 2, 'M').poly([[19, 14], [26, 14], [30, 17], [19, 17]], 'M').outline();
    body.swap('M', 'R', (x, y) => y >= 20).px('W', [3, 14], [4, 14], [5, 14], [6, 14], [20, 15], [21, 15], [22, 15], [23, 15], [24, 15], [25, 15]);
    body.px('K', [11, 16], [11, 17], [11, 18], [11, 19], [11, 20], [12, 21], [13, 21], [14, 21], [15, 21], [16, 21], [17, 21], [18, 20], [18, 19], [18, 18], [18, 17], [18, 16]).px('W', [13, 17], [14, 17]);
    body.px('Y', [29, 17], [29, 18], [30, 18]).px('R', [1, 16], [1, 17]).px('S', [30, 21], [29, 21], [1, 21], [2, 21]);
    const wheels = part().circ(7.5, 23, 3.6, 'K').circ(24.5, 23, 3.6, 'K');
    wheels.circ(7.5, 23, 1.9, 'S').circ(24.5, 23, 1.9, 'S').px('W', [7, 22], [24, 22]).px('K', [8, 23], [25, 23]);
    return s.draw(seat).draw(screen).draw(body).draw(wheels);
  }],

  ['sewing machine', () => {
    const s = scene(S, S, 'W');
    s.dots('Y', 6, 6, { x0: 2, y0: 3, y1: 22 });
    s.band(28, 31, 'A').band(28, 28, 'N');
    const wheel = part().circ(27, 13.5, 2.7, 'S').outline();
    wheel.px('W', [26, 12], [27, 11], [26, 13]).px('K', [28, 14], [28, 13]);
    const spool = part().rect(14, 2, 18, 2, 'A').rect(15, 3, 17, 5, 'R').rect(14, 6, 18, 6, 'A').outline();
    spool.px('M', [15, 3], [15, 4]);
    const m = part().rrect(4, 8, 25, 13, 2, 'C').rect(4, 10, 9, 17, 'C').rect(19, 10, 25, 24, 'C').rrect(2, 24, 27, 26, 1, 'C').outline();
    m.shade('C', 'B').rect(2, 26, 27, 26, 'B').rect(6, 9, 15, 9, 'W').circ(22, 16, 1.6, 'W').px('K', [22, 16]).px('K', [21, 20], [22, 20], [23, 20]).px('Y', [12, 11], [13, 11], [14, 11], [15, 11], [16, 11]);
    // pink cloth running under the needle and off the corner of the table
    const cloth = part().rect(0, 22, 16, 23, 'M').poly([[0, 22], [9, 22], [12, 31], [0, 31]], 'M').outline();
    cloth.px('R', [15, 23], [16, 23], [14, 23], [13, 23], [12, 23]).line(6, 25, 8, 31, 'R').line(2, 25, 3, 31, 'R').line(10, 26, 11, 30, 'R').px('W', [1, 22], [3, 22], [5, 22]);
    s.draw(wheel).draw(spool).draw(m).draw(cloth);
    s.px('S', [7, 19], [7, 20]).px('K', [5, 20], [6, 20], [8, 20], [9, 20], [6, 19], [8, 19]);
    return s.px('R', [13, 4], [12, 3], [11, 3], [10, 3], [9, 4], [8, 5], [8, 6]);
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

  ['delivery van', () => {
    const s = scene(S, S, 'Y');
    s.cloud(9, 5, 9, 'W').cloud(27, 6, 8, 'W');
    s.band(24, 25, 'G').band(26, 31, 'S').rect(1, 29, 5, 29, 'W').rect(11, 29, 15, 29, 'W').rect(21, 29, 25, 29, 'W');
    const body = part().rrect(2, 6, 21, 23, 2, 'W').poly([[21, 10], [26, 10], [29, 16], [30, 17], [30, 23], [21, 23]], 'W').outline();
    body.shade('W', 'S');
    body.swap('W', 'C', (x, y) => y === 19 || y === 20).swap('W', 'B', (x, y) => y === 21).swap('S', 'B', (x, y) => y >= 19 && y <= 21);
    body.poly([[22, 11], [26, 11], [29, 16], [29, 17], [22, 17]], 'K').poly([[23, 12], [26, 12], [28, 16], [23, 16]], 'C').px('W', [23, 12], [24, 12], [23, 13]);
    body.rect(22, 18, 22, 23, 'K').px('K', [24, 18], [25, 18]).px('Y', [30, 18], [30, 19]).px('R', [2, 14], [2, 15], [2, 16], [2, 17]);
    // the flower painted on the side
    const flower = part();
    for (let i = 0; i < 5; i++) { const a = ((-90 + i * 72) * Math.PI) / 180; flower.circ(11.5 + Math.cos(a) * 3, 12 + Math.sin(a) * 3, 1.8, 'M'); }
    flower.outline().circ(11.5, 12, 1.6, 'Y').px('R', [11, 10], [12, 10], [9, 12], [14, 12], [10, 14], [13, 14]);
    body.px('G', [5, 16], [6, 16], [6, 15], [5, 15], [17, 16], [18, 16], [17, 15], [18, 15]);
    const wheels = part().circ(8, 24.5, 3.3, 'K').circ(24, 24.5, 3.3, 'K');
    wheels.circ(8, 24.5, 1.5, 'S').circ(24, 24.5, 1.5, 'S').px('W', [8, 24], [24, 24]);
    const bumper = part().rect(30, 22, 31, 23, 'S').outline();
    return s.draw(body).draw(flower).draw(bumper).draw(wheels);
  }],

  ['pincushion', () => {
    const s = scene(S, S, 'C');
    s.band(22, 31, 'A').band(22, 22, 'W');
    s.twinkle(27, 2, 'W').px('W', [23, 4], [1, 10], [30, 9], [12, 1]);
    // two reels of thread
    const reel = (x0, x1, y0, y1, col, lo) => {
      const l = part().rect(x0, y0, x1, y0 + 1, 'A').rect(x0 + 1, y0 + 2, x1 - 1, y1 - 2, col).rect(x0, y1 - 1, x1, y1, 'A').outline();
      l.where((x, y) => l.get(x, y) === col && (y - y0) % 2 === 1, lo).px('W', [x0, y0], [x0 + 1, y0]);
      return l;
    };
    // four pins with round heads
    const pins = part().line(5, 12, 3, 5, 'K').line(9, 10, 9, 4, 'K').line(13, 10, 15, 5, 'K').line(17, 12, 20, 8, 'K');
    const heads = part().circ(3, 4, 1.5, 'Y').circ(9, 2, 1.5, 'W').circ(15, 3, 1.5, 'M').circ(20, 7, 1.5, 'G').outline();
    const tom = part().ell(10.5, 16, 8.5, 6.5, 'R').outline();
    crescent(tom, 'R', 'U', 10.5, 16, 8, 6, 2);
    tom.curve([10, 10], [5, 13], [6, 21], 'U').curve([11, 10], [16, 13], [15, 21], 'U').px('W', [4, 13], [5, 12], [6, 12], [4, 14]);
    const calyx = part().star(10.5, 10.5, 2.6, 'G').outline();
    // the tape measure, unrolling across the front
    const tape = part().rect(6, 27, 29, 29, 'Y').circ(5.5, 25.5, 3.5, 'Y').outline();
    for (let x = 10; x <= 27; x++) { if (x % 2 === 0) tape.set(x, 27, 'K'); if (x % 6 === 0) tape.set(x, 28, 'K'); }
    tape.arc(5.5, 25.5, 2, 2, 0, 360, 'K').rect(28, 27, 29, 29, 'S').px('W', [3, 24], [4, 23]);
    s.draw(reel(21, 28, 6, 21, 'M', 'R')).draw(reel(25, 30, 13, 23, 'W', 'S')).draw(pins).draw(heads).draw(tom).draw(calyx).draw(tape);
    return s;
  }],

  ['delivery moped', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 6, 6, { x0: 3, y0: 2, y1: 20 });
    s.band(28, 31, 'S').band(28, 28, 'W');
    s.circ(1, 22, 1.7, 'W').circ(0, 18.5, 1.2, 'W');
    const wheels = part().circ(8, 24.5, 3.4, 'K').circ(25, 24.5, 3.4, 'K');
    wheels.circ(8, 24.5, 1.5, 'S').circ(25, 24.5, 1.5, 'S').px('W', [8, 24], [25, 24]);
    const exhaust = part().rect(2, 23, 6, 23, 'S').outline();
    const mirror = part().line(21, 6, 19, 3, 'K').circ(18.5, 2.5, 1.3, 'S').outline();
    const body = part().ell(9, 19.5, 6.5, 4, 'C').rect(12, 21, 22, 22, 'C').poly([[20, 22], [24, 22], [23, 9], [20, 9]], 'C').rect(19, 7, 23, 9, 'C');
    body.where((x, y) => ((x - 25) / 4.3) ** 2 + ((y - 24) / 4.3) ** 2 <= 1 && y <= 21, 'C').outline();
    body.shade('C', 'B').px('Y', [5, 18], [6, 18], [7, 18], [8, 18], [9, 18], [10, 18]).px('R', [3, 20], [3, 21]).px('K', [18, 7], [17, 7]).px('W', [21, 11], [21, 12], [21, 13]);
    const lamp = part().circ(24.5, 8.5, 1.6, 'Y').outline();
    lamp.px('W', [24, 8]);
    const seat = part().rrect(10, 13, 16, 15, 1, 'N').outline();
    seat.px('K', [11, 15], [12, 15], [13, 15], [14, 15], [15, 15]);
    // the box on the back, tied with a ribbon
    const box = part().rect(1, 6, 9, 14, 'W').outline();
    box.shade('W', 'S').rect(5, 6, 5, 14, 'R').rect(1, 10, 9, 10, 'R');
    const bow = part().rows(3, 4, ['RR.RR', '.RRR.']).outline();
    return s.draw(exhaust).draw(wheels).draw(mirror).draw(body).draw(lamp).draw(box).draw(bow).draw(seat);
  }],

  ['shoe shop', () => {
    const s = scene(S, S, 'C');
    for (const y of [9, 20, 30]) s.band(y, y, 'W').band(y + 1, y + 1, 'S');
    const heel = ['..........KK.', '.........KXXK', '........KXXXK', '.KKK...KXXXXK', 'KXXXKKKXXXXxK', 'KWXXXXXXXxKxK', '.KxxxxxxK.KxK', '..KKKKKK...K.'];
    const trainer = ['.......KKKK..', '......KXXXXK.', '.....KXXXXXK.', '..KKKXWXWXXK.', '.KXXXXXXXXxxK', 'KXXXXXxxxxxxK', 'KWWWWWWWWWWWK', '.KKKKKKKKKKK.'];
    const boot = ['......KKKKK.', '......KXXXXK', '......KXXXxK', '.....KXXXXxK', '.KKKKXXXXXxK', 'KXXXXXXXXXxK', 'KxxxxxxxKKxK', '.KKKKKKK.KK.'];
    s.draw(stamp(1, 1, heel, { X: 'R', x: 'U' })).draw(stamp(18, 1, heel, { X: 'M', x: 'R' }, true));
    s.draw(stamp(1, 12, trainer, { X: 'Y', x: 'O' })).draw(stamp(18, 12, trainer, { X: 'M', x: 'R' }, true));
    s.draw(stamp(1, 22, boot, { X: 'N', x: 'U' })).draw(stamp(19, 22, boot, { X: 'R', x: 'U' }, true));
    return s;
  }],

  ['flower shop', () => {
    const s = scene(S, S, 'A');
    s.band(28, 31, 'S').band(28, 28, 'W');
    // sign board with a painted flower
    const sign = part().rect(7, 1, 24, 4, 'W').outline();
    sign.rows(13, 1, ['.MMMM.', 'MMYYMM', 'MMYYMM', '.MMMM.']).px('G', [10, 3], [11, 3], [11, 2], [20, 3], [21, 3], [20, 2]).px('R', [8, 2], [23, 2]);
    const awning = part().rect(1, 7, 30, 10, 'M');
    for (let x = 1; x <= 30; x += 4) awning.rect(x, 11, x + 2, 11, 'M');
    pinstripe(awning, 1, 7, 30, 11, 'M', 'W', 4, 2);
    awning.outline();
    const win = part().rect(3, 14, 16, 23, 'C').outline();
    win.px('W', [5, 15], [4, 16], [7, 15], [6, 16], [5, 17], [13, 15], [12, 16]);
    const door = part().rect(20, 14, 27, 27, 'G').outline();
    door.rect(22, 16, 25, 20, 'C').px('W', [22, 16], [23, 16], [22, 17]).px('Y', [21, 22], [21, 23]).px('K', [22, 22], [23, 22], [24, 22], [25, 22], [22, 26], [23, 26], [24, 26], [25, 26]);
    // buckets of flowers on the pavement
    const buckets = part();
    const bucket = (x, col) => {
      const b = part().poly([[x, 24], [x + 4, 24], [x + 3, 29], [x + 1, 29]], 'S');
      b.px('G', [x + 1, 23], [x + 3, 23], [x + 2, 22], [x + 2, 23]);
      b.circ(x + 0.5, 21.5, 1.2, col).circ(x + 3.5, 21.5, 1.2, col).circ(x + 2, 19.5, 1.2, col).outline();
      b.px('W', [x + 1, 25], [x + 1, 26]);
      buckets.draw(b);
    };
    bucket(2, 'R'); bucket(8, 'Y'); bucket(14, 'M');
    return s.draw(sign).draw(awning).draw(win).draw(door).draw(buckets);
  }],

  ['three girlbosses', () => girls()],
];
