// Gentlefrogs, part two: grand places to practise good manners. 44 x 44.
// Polished, old-fashioned and a little grand: deep blues, plums, burgundy, gold and cream.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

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

// A tiled floor seen in perspective: rows get deeper towards the viewer and the
// joints fan out from a vanishing point at (21.5, vy). bands: the top row of each rank.
const tiles = (s, bands, vy, w0, c1, c2) => s.where((x, y) => y >= bands[0], c1).where((x, y) => {
  if (y < bands[0]) return false;
  let r = 0;
  while (r + 1 < bands.length && y >= bands[r + 1]) r++;
  const c = Math.floor(((x - 21.5) * (bands[0] - vy)) / ((y - vy) * w0) + 50);
  return (r + c) % 2 === 0;
}, c2);

// A candle flame, three pixels tall, with its base centred on (x, y).
const flame = (l, x, y) => l.px('O', [x, y - 2]).px('Y', [x, y - 1], [x - 1, y], [x + 1, y]).px('W', [x, y]);

// A spoked wheel: dark tyre, gold felloe and spokes, with the scene showing through.
const wheel = (l, cx, cy, r) => {
  l.where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= r - 0.8 && d > r - 1.9; }, 'Y');
  for (let a = 0; a < 180; a += 45) {
    const co = Math.cos((a * Math.PI) / 180) * (r - 1), si = Math.sin((a * Math.PI) / 180) * (r - 1);
    l.line(cx - co, cy - si, cx + co, cy + si, 'Y');
  }
  l.where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= r + 0.25 && d > r - 0.8; }, 'K');
  return l.circ(cx, cy, 1.3, 'K');
};

export const pictures = [
  ['ballroom', () => {
    const s = scene(S, S, 'U');
    s.band(28, 28, 'Y').band(29, 29, 'O');
    tiles(s, [30, 32, 35, 39], 10, 5, 'W', 'S');
    // tall windows on to the night
    const win = part().ell(5, 11.5, 3.4, 4, 'V').rect(2, 11, 8, 25, 'V');
    win.px('Y', [3, 10], [7, 16], [3, 22], [6, 23]).px('W', [6, 11], [4, 17]);
    win.rect(5, 8, 5, 25, 'S').rect(2, 13, 8, 13, 'S').rect(2, 19, 8, 19, 'S');
    win.outline('W').outline().mirror(21.5);
    // the chandelier
    const ch = part();
    ch.rect(6, 7, 8, 10, 'W').rect(12, 5, 14, 8, 'W');
    ch.rect(5, 11, 9, 11, 'Y').rect(11, 9, 15, 9, 'Y');
    ch.curve([7, 12], [10, 19], [20, 14], 'Y').curve([7, 13], [10, 20], [20, 15], 'O');
    ch.curve([13, 10], [14, 15], [20, 12], 'Y').curve([13, 11], [14, 16], [20, 13], 'O');
    ch.rect(21, 0, 21, 16, 'Y').rect(20, 3, 21, 4, 'Y').rect(20, 7, 21, 8, 'Y').rect(19, 11, 21, 14, 'Y');
    ch.where((x, y) => y >= 16 && x <= 21 && ((x - 21.5) / 6.5) ** 2 + ((y - 16) / 5.5) ** 2 <= 1, 'C');
    ch.px('Y', [21, 22]);
    ch.mirror(21.5).outline();
    ch.shade('W', 'S').px('O', [22, 5], [22, 6], [22, 9], [22, 10], [23, 12], [23, 13], [24, 14], [23, 4], [23, 8]);
    ch.px('W', [17, 17], [18, 18], [19, 19], [21, 17], [22, 18], [25, 17]).px('B', [26, 18], [25, 19], [24, 20], [23, 21], [27, 17]);
    for (const x of [7, 36]) flame(s, x, 5);
    for (const x of [13, 30]) flame(s, x, 3);
    s.px('C', [5, 13], [38, 13], [11, 19], [32, 19]).px('W', [5, 14], [38, 14], [11, 20], [32, 20]);
    // a waltzing couple
    const he = part().rows(13, 20, ['.GG.GG.', 'GGGGGGG', 'GKGGGKG', 'GGGGGGG', '.GKKKG.', '..BWB..', '.BBRBBGG', '.BBRBB.', '.BBBBB.', '.BBBBB.', '.BB.BB.', '.BB.BB.', '.KK.KK.']).outline();
    he.shade('B', 'V');
    const she = part().rows(21, 20, ['...GG.GG.', '..GGGGGGG', '..GKGGGKG', '..GGGGGGG', '...GKKKG.', '....MMM..', 'GG.MMMMM.', '...MMMMM.', '...MMMMM.', '..MMMMMMM', '..MMMMMMM', '.MMMMMMMM', '.MMMMMMMM']).outline();
    she.shade('M', 'R').px('Y', [25, 20]);
    return s.draw(win).draw(ch).draw(he).draw(she);
  }],

  ['grand piano', () => {
    const s = scene(S, S, 'A');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 2, 30, 'W');
    s.band(31, 32, 'W').band(32, 32, 'S').band(33, 43, 'N');
    s.rect(0, 38, 20, 38, 'K').rect(26, 38, 43, 38, 'K').rect(8, 42, 34, 42, 'K').rect(0, 33, 43, 33, 'K');
    const p = part();
    p.poly([[14, 20], [17, 4], [27, 2], [35, 5], [40, 11], [42, 20]], 'K');
    p.rrect(12, 21, 42, 28, 2, 'K').rect(8, 25, 14, 28, 'K').rect(8, 23, 13, 24, 'W');
    p.rect(11, 29, 13, 37, 'K').rect(37, 29, 39, 37, 'K').rect(25, 29, 26, 35, 'K');
    p.rect(11, 38, 13, 38, 'Y').rect(37, 38, 39, 38, 'Y').rect(25, 36, 26, 36, 'Y');
    p.rect(18, 29, 18, 36, 'K').rect(21, 29, 21, 36, 'K').rect(17, 36, 22, 37, 'K').px('Y', [17, 38], [19, 38], [21, 38]);
    p.outline();
    p.poly([[16, 19], [18.5, 6], [27, 4], [34, 7], [38.5, 12], [40, 19]], 'V');
    p.line(21, 7, 19, 17, 'B').line(23, 6, 21, 17, 'B').line(29, 6, 28, 12, 'B').px('S', [19, 7], [20, 6]);
    p.rect(15, 20, 41, 20, 'Y').line(33, 19, 36, 9, 'Y');
    p.rect(14, 23, 30, 23, 'V').px('S', [14, 22], [15, 22], [16, 22]).rect(11, 30, 11, 36, 'V').rect(37, 30, 37, 36, 'V');
    p.px('K', [9, 23], [11, 23], [12, 23]).px('S', [8, 24], [10, 24], [13, 24]);
    const sheet = part().poly([[4, 13], [11, 11], [12, 20], [5, 22]], 'W').outline();
    sheet.px('S', [5, 14], [6, 14], [7, 13], [8, 13], [9, 13], [10, 12], [6, 17], [7, 17], [8, 16], [9, 16], [10, 16], [11, 15], [6, 20], [7, 20], [8, 19], [9, 19], [10, 19], [11, 18]);
    sheet.px('K', [6, 15], [8, 14], [10, 13], [7, 18], [9, 17], [8, 20], [10, 20]);
    const stool = part().rect(1, 29, 5, 30, 'R').rect(3, 31, 3, 36, 'K').rect(1, 37, 5, 37, 'K').outline();
    stool.px('M', [1, 29], [2, 29]).px('U', [5, 30], [4, 30]);
    // a few notes drifting off
    s.rows(3, 3, ['.UU', '.U.', '.U.', 'UU.', 'UU.']).rows(9, 1, ['.UUUU', '.U..U', '.U..U', 'UU.UU', 'UU.UU']);
    return s.draw(p).draw(sheet).draw(stool);
  }],

  ['croquet lawn', () => {
    const s = scene(S, S, 'G');
    s.band(0, 8, 'C').cloud(9, 6, 11, 'W');
    // a tea tent beyond the hedge
    s.poly([[26, 9], [33, 2], [40, 9]], 'W').px('R', [33, 1], [34, 1], [33, 0]).rect(31, 4, 32, 9, 'R').rect(35, 5, 36, 9, 'R').rect(28, 8, 28, 9, 'R').rect(39, 8, 39, 9, 'R');
    for (let x = 1; x < S; x += 5) s.circ(x + 0.5, 12, 3.1, 'D');
    s.band(12, 15, 'D');
    for (let x = 2; x < S; x += 5) s.px('G', [x, 10], [x + 1, 10], [x - 1, 11]);
    s.px('D', [2, 20], [3, 19], [22, 27], [23, 26], [40, 28], [41, 27], [3, 41], [4, 40], [20, 40], [21, 39], [41, 41]);
    // the peg and a far hoop
    const peg = part().rect(21, 8, 22, 20, 'W').outline();
    peg.rect(21, 10, 22, 11, 'B').rect(21, 13, 22, 14, 'R').rect(21, 16, 22, 17, 'Y').px('S', [22, 8], [22, 9], [22, 12], [22, 15], [22, 18], [22, 19], [22, 20]);
    const far = part().rect(30, 13, 30, 22, 'W').rect(36, 13, 36, 22, 'W').rect(31, 12, 35, 12, 'W').outline();
    s.ell(32, 23, 3, 1, 'D');
    const black = part().circ(15.5, 20.5, 2.2, 'K').px('S', [15, 19]);
    const blue = part().circ(31.5, 23.5, 2.8, 'B').outline();
    blue.shade('B', 'V').px('C', [30, 22], [31, 22], [30, 23]);
    // the near hoop, with red on its way through
    const hoop = part().rrect(5, 14, 18, 46, 3, 'W').rrect(7, 16, 16, 46, 2, '.');
    hoop.where((x, y) => y > 39, '.').outline();
    hoop.shade('W', 'S');
    s.ell(12, 39.5, 5, 1.3, 'D');
    const red = part().circ(11.5, 35.5, 3.6, 'R').outline();
    red.shade('R', 'U').px('M', [10, 33], [11, 33], [10, 34]);
    s.ell(26, 33.5, 4, 1.2, 'D');
    const yel = part().circ(24.5, 30.5, 3.1, 'Y').outline();
    yel.shade('Y', 'O').px('W', [23, 29], [24, 29], [23, 30]);
    // the mallet
    s.ell(33, 40.5, 8, 1.4, 'D');
    const mal = part();
    capsule(mal, 33, 34, 39.5, 9, 0.9, 'A');
    mal.outline();
    mal.where((x, y) => mal.get(x, y) === 'A' && y <= 16, 'R');
    const head = part().rrect(26, 34, 39, 39, 2, 'N').outline();
    head.shade('N', 'U').rect(28, 34, 29, 39, 'Y').rect(36, 34, 37, 39, 'Y').px('O', [28, 39], [29, 39], [36, 39], [37, 39]).px('A', [30, 35], [31, 35], [32, 35], [33, 35]);
    return s.draw(peg).draw(far).draw(black).draw(blue).draw(hoop).draw(red).draw(yel).draw(mal).draw(head);
  }],

  ['afternoon tea', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 6, 6, { x0: 3, y0: 2, y1: 34 });
    s.band(36, 43, 'N').band(36, 36, 'K');
    const chair = part().rrect(0, 8, 5, 30, 2, 'N').mirror(21.5).outline();
    chair.rrect(1, 10, 4, 22, 1, 'R').mirror(21.5).shade('R', 'U');
    // the table and its cloth
    const cx = 21.5;
    const cloth = part().where((x, y) => y >= 25 && y <= 38 && Math.abs(x - cx) <= 18, 'W').ell(cx, 25, 18, 5, 'W');
    for (let x = 5; x <= 38; x += 4) cloth.circ(x + 0.5, 38.5, 2, 'W');
    cloth.outline();
    cloth.where((x, y) => cloth.get(x, y) === 'W' && y >= 34 && y <= 35, 'M');
    for (const x of [8, 14, 21, 28, 34]) cloth.rect(x, 31, x, 37, 'S');
    cloth.arc(cx, 25, 18, 5, 0, 180, 'S').shade('W', 'S', { against: 'K' });
    // three tiers of good things
    const stand = part().ell(cx, 21, 9.5, 2, 'W').ell(cx, 14, 7.5, 1.6, 'W').ell(cx, 7.5, 5, 1.3, 'W').rect(21, 3, 22, 21, 'Y').circ(cx, 2, 1.6, 'Y').outline();
    stand.shade('W', 'S').px('O', [22, 4], [22, 5], [22, 10], [22, 11], [22, 17], [22, 18]).px('K', [21, 2], [22, 2]);
    const food = part();
    food.poly([[13, 19], [16, 15], [19, 19]], 'A').poly([[24, 19], [27, 15], [30, 19]], 'A').poly([[17, 19], [20, 16], [20, 19]], 'W');
    food.circ(16.5, 11.5, 1.6, 'O').circ(26.5, 11.5, 1.6, 'O').circ(19, 12, 1.2, 'O').circ(24.5, 12, 1.2, 'O');
    food.rect(18, 5, 19, 6, 'M').rect(24, 5, 25, 6, 'M').px('R', [18, 4], [25, 4]);
    food.outline();
    food.px('G', [14, 19], [15, 18], [16, 17], [25, 19], [26, 18], [27, 17]).px('R', [16, 10], [26, 10]).px('W', [17, 10], [27, 10]);
    const pot = part().ell(8, 19.5, 4.6, 4.2, 'W').rect(6, 14, 10, 15, 'W').px('W', [8, 13]).outline();
    pot.curve([3, 20], [1, 18], [1, 15], 'W').px('K', [0, 15], [0, 16], [0, 17], [1, 14], [2, 15], [2, 16], [2, 17], [1, 19], [2, 21], [3, 21]);
    pot.shade('W', 'S').rect(4, 19, 12, 19, 'B').px('B', [6, 21], [8, 22], [10, 21], [8, 17]).px('K', [14, 18], [14, 19], [14, 20], [13, 17], [13, 21]);
    // roses
    const vase = part().rrect(33, 17, 37, 23, 1, 'W').outline();
    vase.shade('W', 'S').rect(33, 20, 36, 20, 'B');
    const roses = part().circ(32.5, 12.5, 2.2, 'R').circ(37.5, 13, 2.2, 'R').circ(35, 9.5, 2.2, 'R').px('D', [34, 15], [35, 15], [36, 16], [35, 14], [31, 15], [39, 15]).outline();
    roses.shade('R', 'U').px('M', [32, 12], [37, 12], [34, 9]);
    // three cups
    const cup = (x, y) => bit((l) => {
      l.ell(x, y + 3.6, 4, 1.2, 'W').rect(x - 2, y, x + 2, y + 2, 'W').rect(x - 1, y + 3, x + 1, y + 3, 'W').outline();
      l.rect(x - 2, y, x + 2, y, 'O').px('S', [x + 2, y + 1], [x + 2, y + 2], [x + 1, y + 3]).px('B', [x - 1, y + 2], [x + 1, y + 2]);
    });
    return s.draw(chair).draw(cloth).draw(stand).draw(food).draw(pot).draw(vase).draw(roses).draw(cup(9, 25)).draw(cup(34, 25)).draw(cup(21.5, 27));
  }],

  ['carriage and horse', () => {
    const s = scene(S, S, 'M');
    s.circ(10, 9, 5.5, 'Y').circ(10, 9, 3.6, 'W');
    s.rect(24, 5, 34, 5, 'W').rect(27, 4, 32, 4, 'W').rect(0, 17, 4, 17, 'W').rect(36, 9, 43, 9, 'W').rect(38, 8, 42, 8, 'W');
    for (const [x0, x1, y] of [[0, 5, 27], [6, 10, 23], [11, 17, 29], [18, 22, 25], [23, 30, 28], [31, 35, 22], [36, 43, 26]]) s.rect(x0, y, x1, 36, 'P');
    s.px('P', [7, 22], [7, 21], [19, 24], [19, 23], [33, 21], [33, 20], [41, 25], [41, 24], [2, 26]).px('Y', [8, 26], [8, 27], [20, 28], [20, 29], [2, 30], [2, 31]);
    s.band(37, 43, 'S').band(37, 37, 'W');
    for (let y = 39; y < S; y += 2) for (let x = (y % 4) * 2; x < S; x += 7) s.rect(x, y, x + 2, y, 'V');
    // the horse
    const h = part();
    h.rect(8, 28, 9, 33, 'S').rect(13, 28, 14, 37, 'S');
    h.ell(11.5, 25, 6.5, 4, 'W').poly([[5, 23], [6, 13], [9, 14], [11, 22]], 'W');
    rell(h, 4.5, 13.5, 3.6, 2.1, -45, 'W');
    h.px('W', [7, 9], [7, 10], [8, 10]);
    h.rect(5, 28, 6, 37, 'W').rect(16, 28, 17, 37, 'W').rect(6, 33, 8, 34, 'S');
    h.curve([18, 23], [21, 25], [20, 31], 'S', 2);
    h.outline();
    h.shade('W', 'S', { against: 'K' }).line(9, 11, 11, 19, 'S').line(10, 12, 12, 20, 'S');
    h.px('K', [4, 12], [5, 37], [6, 37], [16, 37], [17, 37], [13, 37], [14, 37], [6, 34]).px('M', [2, 16]);
    h.line(6, 21, 10, 19, 'N').line(6, 22, 10, 20, 'N').px('R', [6, 7], [6, 6], [7, 6], [7, 5]).rect(10, 21, 13, 22, 'R').px('Y', [10, 23], [11, 23], [12, 23], [13, 23]);
    // the carriage
    const c = part();
    c.rrect(25, 15, 39, 27, 3, 'V').rect(25, 15, 39, 19, 'V').rect(24, 13, 40, 14, 'K').rect(21, 20, 25, 25, 'V').rect(19, 25, 22, 25, 'K');
    c.outline();
    c.rect(28, 16, 36, 23, 'Y').rect(29, 17, 35, 22, 'C').px('W', [30, 18], [31, 17], [30, 17]).px('R', [29, 17], [29, 18], [35, 17], [35, 18], [34, 17]);
    c.rect(26, 25, 38, 25, 'Y').px('Y', [37, 21]).rect(21, 20, 24, 20, 'R').shade('V', 'K', { against: 'K' }).rect(25, 13, 39, 13, 'S');
    c.rows(22, 15, ['KKK', 'KYK', 'KYK', '.K.']);
    const driver = part().rows(20, 9, ['.KKK.', '.KKK.', 'KKKKK', '.GGG.', 'GKGKG', 'GGGGG', '.BBB.', 'BBBBB', 'BBBBB', '.BBB.']).outline();
    driver.px('R', [21, 10], [22, 10], [23, 10]).px('V', [24, 16], [24, 17], [23, 18]);
    c.rect(21, 28, 40, 28, 'K');
    wheel(c, 34.5, 32.5, 5.6);
    wheel(c, 24.5, 34, 4.2);
    s.line(4, 16, 20, 17, 'K').line(9, 26, 21, 26, 'N');
    return s.draw(h).draw(driver).draw(c);
  }],
];
