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

// A small frog's head, nine pixels wide and seven tall, with its top left at
// (x, y): two eye bumps and a wide smile.
const head = (l, x, y, c) => l.rows(x, y, ['.cc...cc.', 'cccc.cccc', 'cKcccccKc', 'ccccccccc', 'cKcccccKc', '.cKKKKKc.', '..ccccc..'].map((r) => r.replaceAll('c', c)));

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
    const win = part().ell(4, 11.5, 3.4, 4, 'V').rect(1, 11, 7, 25, 'V');
    win.px('Y', [2, 10], [6, 16], [2, 22], [5, 23]).px('W', [5, 11], [3, 17]);
    win.rect(4, 8, 4, 25, 'S').rect(1, 13, 7, 13, 'S').rect(1, 19, 7, 19, 'S');
    win.outline('W').outline().mirror(21.5);
    // the chandelier
    const ch = part();
    ch.rect(10, 6, 12, 9, 'W').rect(15, 4, 17, 7, 'W');
    ch.rect(9, 10, 13, 10, 'Y').rect(14, 8, 18, 8, 'Y');
    ch.curve([11, 11], [13, 17], [20, 13], 'Y').curve([11, 12], [13, 18], [20, 14], 'O');
    ch.curve([16, 9], [16, 13], [20, 11], 'Y').curve([16, 10], [16, 14], [20, 12], 'O');
    ch.rect(21, 0, 21, 14, 'Y').rect(20, 2, 21, 3, 'Y').rect(20, 6, 21, 7, 'Y').rect(19, 10, 21, 13, 'Y');
    ch.where((x, y) => y >= 14 && x <= 21 && ((x - 21.5) / 5.5) ** 2 + ((y - 14) / 4.6) ** 2 <= 1, 'C');
    ch.px('Y', [21, 19]);
    ch.mirror(21.5).outline();
    ch.shade('W', 'S').px('O', [22, 4], [22, 5], [22, 8], [22, 9], [23, 11], [23, 12], [24, 13], [23, 3], [23, 7], [22, 19]);
    ch.px('W', [18, 15], [19, 16], [20, 17], [21, 15], [22, 16], [24, 15]).px('B', [25, 16], [24, 17], [23, 18], [26, 15], [22, 18]);
    for (const x of [11, 32]) flame(s, x, 4);
    for (const x of [16, 27]) flame(s, x, 2);
    s.px('C', [9, 12], [34, 12], [14, 18], [29, 18]).px('W', [9, 13], [34, 13], [14, 19], [29, 19]);
    // a waltzing couple
    const he = head(part(), 11, 23, 'G').rows(11, 30, ['..BBWBB..', '.BBBRBBB.', '.BBBRBBBGG', '.BBBBBBB.', '.BBBBBBB.', '..BB.BB..', '..BB.BB..', '..BB.BB..', '.KKK.KKK.']).outline();
    he.shade('B', 'V').px('M', [11, 26], [19, 26]);
    const she = head(part(), 22, 23, 'G').rows(21, 30, ['....MMMMM.', '...MMMMMM.', '.GGMMMMMM.', '....MMMMM.', '...MMMMMM.', '..MMMMMMMM', '..MMMMMMMM', '.MMMMMMMMM', '.MMMMMMMMM']).outline();
    she.shade('M', 'R').px('Y', [25, 22], [26, 21], [27, 22]).px('M', [22, 26], [30, 26]);
    return s.draw(win).draw(ch).draw(he).draw(she);
  }],

  ['grand piano', () => {
    const s = scene(S, S, 'A');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 2, 31, 'W');
    s.band(32, 33, 'W').band(33, 33, 'S').band(34, 43, 'N');
    s.rect(0, 34, 43, 34, 'K').rect(3, 37, 42, 43, 'R').rect(3, 37, 42, 37, 'U').rect(4, 39, 41, 39, 'Y').rect(4, 42, 41, 42, 'Y');
    for (let x = 6; x < 41; x += 4) s.px('U', [x, 40], [x + 1, 41]);
    const p = part();
    p.poly([[16, 20], [19, 4], [28, 2], [36, 5], [41, 11], [42, 20]], 'K');
    p.rrect(14, 21, 42, 27, 2, 'K').rect(8, 25, 15, 28, 'K').rect(8, 22, 14, 24, 'W');
    p.poly([[9, 29], [12, 29], [11, 37], [10, 37]], 'K').poly([[37, 28], [40, 28], [39, 37], [38, 37]], 'K');
    p.rect(9, 38, 12, 38, 'Y').rect(37, 38, 40, 38, 'Y');
    p.rect(23, 28, 23, 35, 'K').rect(26, 28, 26, 35, 'K').rect(22, 36, 27, 37, 'K').px('Y', [22, 38], [24, 38], [25, 38], [27, 38]);
    p.outline();
    p.poly([[18, 19], [20.5, 6], [28, 4], [35, 7], [39.5, 12], [40, 19]], 'V');
    p.line(23, 7, 21, 17, 'B').line(25, 6, 23, 17, 'B').line(31, 6, 30, 12, 'B').px('S', [21, 7], [22, 6]);
    p.rect(17, 20, 41, 20, 'Y').line(34, 19, 37, 10, 'Y').px('O', [20, 20], [24, 20], [28, 20], [32, 20], [36, 20], [40, 20]);
    p.rect(16, 22, 40, 22, 'V').px('S', [16, 22], [17, 22], [18, 22], [19, 22]).px('V', [9, 30], [9, 31], [10, 33], [10, 35], [37, 29], [37, 31], [38, 33], [38, 35], [9, 26], [10, 26], [11, 26]);
    p.px('K', [9, 22], [11, 22], [13, 22], [9, 23], [11, 23], [13, 23]).rect(8, 24, 14, 24, 'S');
    const sheet = part().rect(13, 13, 14, 20, 'K').rect(5, 10, 12, 20, 'W').outline();
    sheet.rect(6, 12, 11, 12, 'S').rect(6, 15, 11, 15, 'S').rect(6, 18, 11, 18, 'S');
    sheet.px('K', [6, 13], [8, 11], [8, 12], [10, 13], [11, 14], [7, 16], [7, 15], [9, 17], [10, 16], [10, 15], [6, 19], [8, 18], [8, 17], [11, 19]);
    const stool = part().rect(1, 28, 5, 30, 'R').outline();
    stool.px('U', [5, 30], [4, 30], [3, 30], [5, 29]).rect(1, 32, 1, 39, 'K').rect(5, 32, 5, 39, 'K').rect(1, 35, 5, 35, 'K');
    // a few notes drifting off
    s.rows(1, 15, ['.UU', '.U.', '.U.', 'UU.', 'UU.']).rows(2, 3, ['.UUUU', '.U..U', '.U..U', 'UU.UU', 'UU.UU']).rows(10, 1, ['.UU', '.U.', '.U.', 'UU.', 'UU.']);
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
    s.px('D', [2, 30], [3, 29], [20, 26], [21, 25], [40, 30], [41, 29], [3, 41], [4, 40], [21, 41], [22, 40], [41, 42]);
    s.px('W', [22, 37], [1, 35], [35, 27]).px('Y', [23, 37], [2, 35], [36, 27]);
    // the peg and a far hoop
    const peg = part().rect(21, 8, 22, 20, 'W').outline();
    peg.rect(21, 10, 22, 11, 'B').rect(21, 13, 22, 14, 'R').rect(21, 16, 22, 17, 'Y').px('S', [22, 8], [22, 9], [22, 12], [22, 15], [22, 18], [22, 19], [22, 20]);
    const far = part().rect(27, 13, 27, 22, 'W').rect(33, 13, 33, 22, 'W').rect(28, 12, 32, 12, 'W').outline();
    s.ell(29, 25.5, 3, 1, 'D').ell(41, 30, 2.4, 1, 'D');
    const black = part().circ(40.5, 28.5, 2.1, 'K').px('S', [40, 27]);
    const blue = part().circ(28.5, 23.5, 2.7, 'B').outline();
    blue.shade('B', 'V').px('C', [27, 22], [28, 22], [27, 23]);
    // the near hoop, with red on its way through
    const hoop = part().rrect(5, 15, 18, 46, 3, 'W').rrect(7, 17, 16, 46, 2, '.');
    hoop.where((x, y) => y > 39, '.').outline();
    hoop.shade('W', 'S');
    s.ell(12, 39.5, 5, 1.3, 'D');
    const red = part().circ(11.5, 35.5, 3.6, 'R').outline();
    red.shade('R', 'U').px('W', [10, 33], [11, 33], [10, 34]);
    s.ell(24.5, 34, 4, 1.2, 'D');
    const yel = part().circ(23.5, 31.5, 3.1, 'Y').outline();
    yel.shade('Y', 'O').px('W', [22, 30], [23, 30], [22, 31]);
    // the mallet
    s.ell(33, 40.5, 8, 1.4, 'D');
    const mal = part();
    capsule(mal, 33, 34, 40.5, 10, 0.9, 'A');
    mal.outline();
    mal.where((x, y) => mal.get(x, y) === 'A' && y <= 17, 'R');
    const mhead = part().rrect(26, 34, 39, 39, 2, 'N').outline();
    mhead.shade('N', 'U').rect(28, 34, 29, 39, 'Y').rect(36, 34, 37, 39, 'Y').px('O', [28, 39], [29, 39], [36, 39], [37, 39]).px('A', [30, 35], [31, 35], [32, 35], [33, 35]);
    return s.draw(peg).draw(far).draw(black).draw(blue).draw(hoop).draw(red).draw(yel).draw(mal).draw(mhead);
  }],

  ['afternoon tea', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 6, 6, { x0: 3, y0: 2, y1: 20 });
    s.band(38, 43, 'N').band(38, 38, 'K');
    // the table and its cloth
    const cx = 21.5;
    const cloth = part().where((x, y) => y >= 27 && y <= 39 && Math.abs(x - cx) <= 21, 'W').ell(cx, 27, 21, 7, 'W');
    for (let x = 2; x <= 41; x += 4) cloth.circ(x + 0.5, 39.5, 2, 'W');
    cloth.outline();
    cloth.where((x, y) => cloth.get(x, y) === 'W' && y >= 37 && y <= 38, 'M');
    for (const x of [5, 13, 21, 30, 38]) cloth.rect(x, 36, x, 40, 'S');
    cloth.arc(cx, 27, 21, 7, 5, 175, 'S');
    // three tiers of good things
    const stand = part().ell(cx, 23.5, 8, 1.8, 'W').ell(cx, 16, 6.5, 1.5, 'W').ell(cx, 9.5, 4.5, 1.2, 'W').rect(21, 4, 22, 23, 'Y').outline();
    stand.shade('W', 'S').px('O', [22, 5], [22, 6], [22, 7], [22, 12], [22, 13], [22, 19], [22, 20]).rows(20, 1, ['.YY.', 'Y..Y', '.YY.']);
    const food = part();
    food.rows(14, 19, ['AAAAA', 'GRGRG', 'AAAAA']).rows(25, 19, ['AAAAA', 'GRGRG', 'AAAAA']);
    food.rows(15, 12, ['.OOO.', 'WWRWW', 'OOOOO']).rows(24, 12, ['.OOO.', 'WWRWW', 'OOOOO']);
    food.rows(17, 5, ['.R.', 'MMM', 'WWW', 'MMM']).rows(24, 5, ['.R.', 'MMM', 'WWW', 'MMM']);
    food.outline();
    // the pot
    const pot = part().ell(8.5, 19.5, 5, 4.8, 'W').ell(8.5, 14.5, 3, 1.2, 'W').circ(8.5, 12.5, 1, 'W');
    pot.poly([[4, 19], [1, 15], [2, 14], [5, 17]], 'W');
    pot.outline();
    pot.shade('W', 'S').rect(4, 20, 13, 20, 'B').px('B', [6, 22], [8, 23], [10, 22], [7, 17], [9, 17], [8, 16], [8, 18]);
    pot.px('K', [15, 17], [16, 18], [16, 19], [16, 20], [15, 21], [14, 22]).px('W', [15, 18], [15, 19], [15, 20], [14, 21]).px('K', [14, 18], [14, 19], [14, 20]);
    // roses
    const vase = part().rrect(33, 18, 38, 24, 2, 'W').outline();
    vase.shade('W', 'S').rect(33, 21, 37, 21, 'B');
    const roses = part().circ(32.5, 13, 2.4, 'R').circ(38.5, 13.5, 2.4, 'R').circ(35.5, 9.5, 2.4, 'R').px('G', [35, 16], [36, 16], [35, 15], [36, 17], [31, 16], [40, 16], [32, 17], [39, 17], [30, 15], [41, 15], [35, 13], [36, 14]).outline();
    roses.shade('R', 'U').px('M', [32, 12], [38, 12], [35, 8], [33, 13], [39, 13], [36, 9]).px('D', [36, 17], [32, 17], [39, 17], [36, 14], [35, 15]);
    s.px('W', [1, 11], [2, 10], [2, 8], [1, 7], [1, 5]);
    // three cups
    const cup = (x, y) => bit((l) => {
      l.rows(x, y, ['WOOOOW..', 'WWWWWWWW', '.WWWW..W', '.WWWWWW.', '..WW....', 'WWWWWWW.']).outline();
      l.rect(x, y + 1, x + 5, y + 1, 'B').px('S', [x + 4, y + 3], [x + 4, y + 2], [x + 5, y + 5], [x + 6, y + 5]);
    });
    return s.draw(cloth).draw(stand).draw(food).draw(pot).draw(vase).draw(roses).draw(cup(4, 26)).draw(cup(32, 26)).draw(cup(18, 27));
  }],

  ['carriage and horse', () => {
    const s = scene(S, S, 'M');
    s.circ(37, 6, 4.6, 'Y').circ(37, 6, 2.8, 'W');
    s.rect(1, 5, 9, 5, 'W').rect(3, 4, 7, 4, 'W').rect(24, 3, 30, 3, 'W').rect(0, 18, 3, 18, 'W');
    for (const [x0, x1, y] of [[0, 5, 27], [6, 10, 23], [11, 17, 29], [18, 22, 25], [23, 30, 28], [31, 35, 22], [36, 43, 26]]) s.rect(x0, y, x1, 36, 'P');
    s.px('P', [7, 22], [7, 21], [19, 24], [19, 23], [33, 21], [33, 20], [41, 25], [41, 24], [2, 26]).px('Y', [8, 26], [8, 27], [20, 28], [20, 29], [2, 30], [2, 31], [32, 25], [32, 26], [39, 29], [39, 30], [42, 33], [27, 31]);
    s.band(37, 43, 'S').band(37, 37, 'W');
    for (let y = 39; y < S; y += 2) for (let x = (y % 4) * 2; x < S; x += 7) s.rect(x, y, x + 2, y, 'V');
    // the horse
    const h = part();
    h.rect(8, 28, 9, 32, 'S').rect(13, 28, 14, 37, 'S');
    h.ell(11.5, 25, 6.5, 4, 'W').poly([[5, 23], [6, 13], [9, 14], [11, 22]], 'W');
    rell(h, 4.5, 13.5, 3.6, 2.1, -45, 'W');
    h.px('W', [7, 9], [7, 10], [8, 10]);
    h.rect(5, 28, 6, 37, 'W').rect(16, 28, 17, 37, 'W').rect(7, 32, 8, 33, 'S');
    h.curve([18, 23], [21, 25], [20, 31], 'S', 2);
    h.outline();
    h.shade('W', 'S', { against: 'K' }).line(9, 11, 11, 19, 'S').line(10, 12, 12, 20, 'S');
    h.px('K', [4, 12], [5, 37], [6, 37], [16, 37], [17, 37], [13, 37], [14, 37], [7, 33], [1, 16]).px('M', [3, 16]);
    h.line(6, 21, 10, 19, 'N').line(6, 22, 10, 20, 'N').px('R', [6, 7], [6, 6], [7, 6], [7, 5]).rect(10, 21, 13, 22, 'R').px('Y', [10, 23], [11, 23], [12, 23], [13, 23]);
    // the carriage
    const c = part();
    c.rrect(26, 15, 40, 27, 3, 'V').rect(26, 15, 40, 19, 'V').rect(25, 13, 41, 14, 'K').rect(20, 18, 26, 25, 'V').rect(18, 25, 22, 25, 'K');
    c.outline();
    c.rect(29, 16, 37, 23, 'Y').rect(30, 17, 36, 22, 'C').rows(31, 18, ['P.P.P', 'PPPPP', 'KPPPK', 'PPPPP', '.PPP.']).px('R', [30, 17], [30, 18], [36, 17], [36, 18]);
    c.rect(27, 25, 39, 25, 'Y').px('Y', [38, 21]).rect(20, 17, 25, 17, 'R').shade('V', 'K', { against: 'K' }).rect(26, 13, 40, 13, 'S');
    c.rows(41, 16, ['K', 'Y', 'Y', 'K']);
    const driver = head(part(), 17, 6, 'G').rows(18, 2, ['.KKKKK.', '.KKKKK.', '.RRRRR.', 'KKKKKKK']).rows(18, 13, ['.BBBBB.', 'BBBBBBB', 'GBBBBBB', 'BBBBBBB']).outline();
    driver.shade('B', 'V').px('S', [19, 2]);
    c.rect(22, 28, 41, 28, 'K');
    wheel(c, 35.5, 32.5, 5.6);
    wheel(c, 24.5, 34, 4.2);
    s.line(3, 16, 17, 15, 'K').line(9, 26, 20, 26, 'N');
    return s.draw(h).draw(c).draw(driver);
  }],

  ['manor house', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 6, 11, 'W').cloud(39, 5, 9, 'W');
    s.rows(19, 2, ['K.K', '.K.']).rows(24, 4, ['K.K', '.K.']);
    for (const [x, y, r] of [[1, 22, 5], [6, 26, 4], [42, 22, 5], [37, 26, 4]]) s.circ(x, y, r, 'D');
    s.px('G', [0, 19], [1, 18], [2, 19], [5, 24], [6, 23], [41, 19], [42, 18], [36, 24], [37, 23]);
    s.band(30, 43, 'G').band(30, 30, 'D');
    // the drive: a turning circle before the door and a sweep away to the gate
    s.ell(21.5, 35.5, 15, 4.6, 'A').poly([[27, 38], [36, 36], [43, 39], [43, 43], [31, 43]], 'A');
    s.edge('A', 'N', 'b').ell(21.5, 35.2, 8.5, 2, 'G').edge('G', 'D', 'b', { against: 'A' });
    s.px('D', [3, 36], [4, 35], [5, 41], [6, 40], [14, 42], [15, 41], [40, 33], [41, 32]);
    const bush = part().circ(21.5, 33.5, 2.2, 'D').outline();
    bush.px('G', [20, 32], [21, 32], [20, 33]).px('M', [22, 34], [23, 33], [21, 35]);
    // the house
    const h = part();
    h.rect(11, 3, 13, 8, 'R').rect(30, 3, 32, 8, 'R');
    h.poly([[5, 13], [9, 7], [34, 7], [38, 13]], 'V');
    h.rect(6, 14, 37, 29, 'R').rect(5, 13, 38, 13, 'W').poly([[15, 13], [21.5, 6], [28, 13]], 'W');
    h.outline();
    h.rect(11, 3, 13, 3, 'W').px('U', [13, 4], [13, 5], [13, 6], [32, 4], [32, 5], [32, 6]);
    h.rect(10, 7, 33, 7, 'S').px('B', [8, 10], [9, 10], [12, 11], [13, 11], [31, 10], [32, 10], [34, 11], [35, 11], [11, 9], [30, 9]);
    h.poly([[17, 13], [21.5, 8], [26, 13]], 'W').rect(30, 3, 32, 3, 'W').rect(16, 13, 27, 13, 'S').rect(21, 10, 22, 11, 'V');
    for (const x of [8, 12, 29, 33]) for (const y of [16, 23]) h.rect(x, y, x + 2, y + 3, 'V').px('C', [x, y], [x + 1, y], [x, y + 1]).rect(x, y - 1, x + 2, y - 1, 'W').rect(x, y + 4, x + 2, y + 4, 'W');
    h.rect(20, 15, 23, 17, 'V').px('C', [20, 15], [21, 15]).rect(20, 18, 23, 18, 'W');
    h.rect(16, 19, 27, 20, 'W').rect(16, 20, 27, 20, 'S').rect(17, 21, 18, 29, 'W').rect(25, 21, 26, 29, 'W').rect(18, 21, 18, 29, 'S').rect(26, 21, 26, 29, 'S');
    h.rect(20, 23, 23, 29, 'U').rect(20, 21, 23, 22, 'Y').px('Y', [21, 26]).px('K', [22, 23], [22, 24], [22, 25], [22, 27], [22, 28], [22, 29]);
    for (let y = 15; y < 29; y += 2) h.px('W', [6, y], [37, y]);
    h.px('U', [10, 21], [11, 21], [15, 16], [14, 28], [15, 28], [28, 21], [35, 21], [36, 28], [31, 14]);
    h.px('D', [6, 28], [7, 28], [7, 27], [6, 26], [8, 29], [7, 29], [6, 29]).px('G', [6, 27], [7, 26]);
    s.draw(h).draw(bush);
    s.px('M', [8, 31], [11, 31], [14, 31], [29, 31], [32, 31], [35, 31]).px('R', [9, 31], [33, 31], [13, 31], [30, 31]).px('D', [10, 31], [12, 31], [31, 31], [34, 31], [7, 31], [36, 31]);
    s.rect(18, 30, 25, 30, 'W').rect(17, 31, 26, 31, 'S');
    return s;
  }],

  ['library wall', () => {
    const s = scene(S, S, 'K');
    s.band(40, 43, 'R');
    for (let x = 1; x < S; x += 6) s.px('Y', [x, 41], [x + 1, 42], [x + 2, 41]);
    s.band(0, 2, 'N').band(0, 0, 'A').band(3, 3, 'Y');
    const LO = { R: 'U', B: 'V', G: 'D', U: 'K', O: 'N', V: 'K', D: 'K', A: 'N', P: 'V' }, COLS = Object.keys(LO);
    let seed = 5;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const books = (x0, x1, yb) => {
      let x = x0, last = null;
      while (x <= x1) {
        const w = Math.min(rnd() < 0.5 ? 2 : 3, x1 - x + 1), hgt = 5 + Math.floor(rnd() * 3);
        let c = last;
        while (c === last) c = COLS[Math.floor(rnd() * COLS.length)];
        last = c;
        s.rect(x, yb - hgt + 1, x + w - 1, yb, c);
        if (w >= 2) s.rect(x + w - 1, yb - hgt + 1, x + w - 1, yb, LO[c]);
        if (rnd() < 0.5 && w >= 2) s.rect(x, yb - hgt + 2, x + w - 2, yb - hgt + 2, c === 'O' || c === 'A' ? 'R' : 'Y');
        x += w;
      }
    };
    for (const yb of [10, 19, 28, 37]) {
      for (const x0 of [2, 16, 30]) books(x0, x0 + 11, yb);
      s.rect(0, yb + 1, 43, yb + 1, 'A').rect(0, yb + 2, 43, yb + 2, 'N');
    }
    // a leaning book, a fern, a pile and a marble bust, to break up the rows
    s.rect(36, 4, 41, 10, 'K').rows(36, 5, ['GD.RU.', 'GD.RU.', 'GD..RU', 'YD..RU', 'GD...RU', 'GD...RU'].map((r) => r.slice(0, 6)));
    s.rect(8, 13, 13, 19, 'K').circ(10.5, 15, 2.4, 'G').px('D', [10, 15], [12, 16], [9, 16], [11, 14]).px('G', [8, 13], [13, 14], [10, 12]).rect(9, 18, 12, 19, 'O').rect(12, 18, 12, 19, 'N');
    s.rect(30, 22, 36, 28, 'K').rect(30, 26, 36, 28, 'B').rect(30, 28, 36, 28, 'V').px('Y', [31, 27], [35, 27]).rect(31, 23, 36, 25, 'R').rect(31, 25, 36, 25, 'U').px('Y', [32, 24], [35, 24]);
    s.rect(2, 31, 7, 37, 'K').rows(3, 31, ['.WW.', 'WWWW', '.WS.', 'WWWS', 'WWSS', '.SS.', 'SSSS']);
    for (const x of [0, 14, 28, 42]) s.rect(x, 4, x + 1, 39, 'N').rect(x, 4, x, 39, 'A');
    // the ladder, and somebody small who wants the top shelf
    const lad = part().rect(19, 4, 20, 42, 'A').rect(30, 4, 31, 42, 'A').outline();
    lad.shade('A', 'N', { sides: 'r' });
    for (const y of [6, 12, 18, 24, 30, 36]) lad.rect(21, y, 29, y, 'A').rect(21, y + 1, 29, y + 1, 'N');
    lad.px('S', [19, 3], [20, 3], [30, 3], [31, 3]);
    const tig = part().rows(21, 13, ['..GG.GG..', '.GGGGGGG.', '.GKGGGKG.', '.GGGGGGG.', '..GKKKG..', '...GSG...', 'GGGGSGGGG', '...GSG...', '...GGG...', '..GG.GG..', '.GGG.GGG.']).outline();
    return s.draw(lad).draw(tig);
  }],

  ['opera box', () => {
    const s = scene(S, S, 'A');
    s.band(0, 0, 'O').band(42, 43, 'O').px('O', [1, 8], [1, 16], [42, 8], [42, 16], [1, 24], [42, 24]);
    const box = part().rect(5, 3, 38, 30, 'V').outline();
    // the audience
    const frig = head(part(), 10, 13, 'G').rect(10, 20, 18, 28, 'B').outline();
    frig.px('W', [13, 20], [14, 20], [15, 20]).px('R', [14, 21], [14, 22], [14, 23], [14, 24]).px('M', [10, 16], [18, 16]).shade('B', 'V');
    frig.px('V', [12, 21], [13, 22], [16, 21], [15, 22]).px('G', [11, 27], [12, 27], [16, 27], [17, 27]);
    const pip = head(part(), 25, 13, 'P').rect(25, 20, 33, 28, 'N').outline();
    pip.px('W', [28, 20], [29, 20], [30, 20]).px('R', [28, 21], [30, 21], [27, 21], [31, 21]).px('K', [29, 21]).px('M', [25, 16]);
    pip.px('Y', [32, 14], [31, 15], [33, 15], [32, 16], [33, 17], [33, 18], [33, 19], [29, 23], [29, 25]).px('P', [26, 27], [27, 27], [31, 27], [32, 27]);
    const tig = part().rows(19, 22, ['GG..GG', 'GGGGGG', 'GKGGKG', 'GGGGGG', 'GGGGGG', 'GGGGGG']).outline();
    // curtains
    const cur = part().rect(5, 3, 38, 5, 'R');
    for (let x = 7; x <= 37; x += 6) cur.circ(x + 0.5, 5.5, 2.8, 'R');
    cur.where((x, y) => x < 5 || x > 38, '.');
    cur.poly([[5, 7], [10, 7], [9, 13], [7, 19], [8, 27], [5, 27]], 'R').poly([[38, 7], [33, 7], [34, 13], [36, 19], [35, 27], [38, 27]], 'R');
    cur.outline();
    cur.shade('R', 'U').line(7, 10, 6, 17, 'U').line(36, 10, 37, 17, 'U').line(6, 22, 6, 26, 'U').line(37, 22, 37, 26, 'U');
    for (let x = 7; x <= 37; x += 6) cur.px('Y', [x, 8], [x + 1, 8]).px('U', [x + 3, 3], [x + 3, 4], [x + 3, 5]);
    cur.rect(5, 19, 7, 20, 'Y').rect(36, 19, 38, 20, 'Y').px('O', [5, 21], [5, 22], [38, 21], [38, 22], [7, 20], [38, 20]);
    cur.rect(5, 2, 38, 2, 'Y');
    // the front of the box
    const front = part().rrect(3, 30, 40, 38, 3, 'Y').rect(3, 28, 40, 30, 'R').outline();
    front.shade('Y', 'O', { depth: 2 }).shade('R', 'U').rect(4, 28, 30, 28, 'M');
    for (const x of [10.5, 21.5, 32.5]) front.arc(x, 31, 4.5, 4, 15, 165, 'W').arc(x, 32, 4.5, 4, 25, 155, 'O');
    for (const x of [5, 16, 27, 38]) front.rect(x - 1, 31, x, 32, 'R').px('M', [x - 1, 31]);
    // a rose left on the rail
    const rose = part().rows(28, 26, ['.RR', 'RRR', '.G.']);
    rose.px('M', [29, 26]);
    return s.draw(box).draw(frig).draw(pip).draw(tig).draw(cur).draw(front).draw(rose);
  }],

  ['garden maze', () => {
    const s = scene(S, S, 'A');
    const hedge = part();
    const ring = (a) => hedge.rect(a, a, 43 - a, a + 1, 'G').rect(a, 42 - a, 43 - a, 43 - a, 'G').rect(a, a, a + 1, 43 - a, 'G').rect(42 - a, a, 43 - a, 43 - a, 'G');
    ring(0); ring(6); ring(12);
    // ways through, and dead ends
    hedge.rect(20, 42, 23, 43, '.').rect(9, 6, 12, 7, '.').rect(36, 26, 37, 29, '.').rect(12, 19, 13, 22, '.').rect(25, 30, 28, 31, '.');
    hedge.rect(2, 14, 5, 15, 'G').rect(29, 2, 30, 5, 'G').rect(38, 14, 41, 15, 'G').rect(10, 38, 11, 41, 'G').rect(33, 38, 34, 41, 'G');
    hedge.rect(8, 30, 11, 31, 'G').rect(20, 8, 21, 11, 'G').rect(32, 16, 35, 17, 'G').rect(18, 32, 19, 35, 'G');
    hedge.shade('G', 'D');
    // roses in the hedges
    [[5, 0], [17, 0], [34, 0], [0, 9], [0, 24], [0, 36], [15, 6], [29, 6], [6, 19], [6, 34], [42, 6], [42, 22], [42, 37], [14, 12], [26, 12], [12, 27], [30, 16], [36, 10], [36, 34], [8, 42], [30, 42], [16, 36], [28, 36], [30, 27]]
      .forEach(([x, y], i) => { if (hedge.get(x, y) === 'G') hedge.set(x, y, i % 2 ? 'R' : 'M'); });
    s.where((x, y) => hedge.get(x, y) === null && (hedge.get(x - 1, y) !== null || hedge.get(x, y - 1) !== null), 'K');
    s.px('W', [3, 9], [9, 3], [22, 3], [40, 20], [3, 30], [16, 40], [28, 9], [9, 22], [34, 34], [16, 16], [27, 27], [28, 17]);
    s.draw(hedge);
    // stone posts at the way in
    const posts = part().rect(18, 41, 19, 43, 'S').rect(24, 41, 25, 43, 'S').outline();
    posts.px('W', [18, 41], [24, 41]).px('Y', [18, 40], [19, 40], [24, 40], [25, 40]);
    // the fountain in the middle
    const f = part().circ(21.5, 21.5, 5, 'S').outline();
    f.shade('S', 'V').circ(21.5, 21.5, 3.6, 'C').px('W', [18, 20], [18, 21], [19, 19], [20, 18], [21, 18]);
    f.px('B', [23, 25], [24, 24], [25, 23], [25, 22], [22, 25], [24, 23], [23, 24]);
    f.px('W', [21, 20], [22, 20], [20, 21], [20, 22], [23, 21], [23, 22], [21, 23], [22, 23]).rect(21, 21, 22, 22, 'S').px('V', [22, 22]);
    // flowers in the corners of the court, and two visitors who are quite lost
    for (const [x, y] of [[15, 15], [27, 15], [15, 27], [27, 27]]) s.px('M', [x, y], [x + 1, y + 1]).px('R', [x + 1, y]).px('D', [x, y + 1]);
    const pip = part().rows(39, 8, ['.KK', '.KK', 'KKK', 'PPP', 'PPP']);
    const sun = part().circ(8.5, 39.5, 2.2, 'W').outline();
    sun.px('M', [8, 38], [9, 38], [7, 40], [10, 40], [8, 41], [9, 41]).px('K', [8, 39]);
    return s.draw(posts).draw(f).draw(pip).draw(sun);
  }],

  ['rowing boat', () => {
    const s = scene(S, S, 'A');
    s.circ(8, 8, 4.6, 'Y').circ(8, 8, 2.8, 'W');
    s.rect(15, 4, 22, 4, 'W').rect(17, 3, 20, 3, 'W').rect(0, 13, 4, 13, 'W');
    for (let x = 0; x < S; x += 4) s.circ(x + 1, 16.5 - (x % 3), 2.8, 'D');
    s.band(17, 19, 'D');
    for (let x = 1; x < S; x += 8) s.px('G', [x, 15], [x + 1, 14], [x + 4, 16]);
    s.band(20, 43, 'B').band(20, 20, 'C');
    for (const [x, y, w] of [[2, 24, 5], [28, 23, 4], [0, 30, 3], [1, 38, 6], [24, 41, 7], [36, 36, 6], [12, 42, 5], [39, 42, 4], [38, 30, 5]]) s.rect(x, y, x + w - 1, y, 'C');
    s.ell(21.5, 35, 17, 1.6, 'V').rect(6, 37, 12, 37, 'V').rect(26, 37, 34, 37, 'V');
    // a swan, far off
    const swan = part().rows(37, 21, ['.WW....', '.W.....', '.WW....', '..WWWW.', '.WWWWWW']).outline();
    swan.px('Y', [37, 21]).px('K', [38, 21]).px('S', [41, 25], [42, 25], [40, 25]);
    // the boat
    const boat = part().where((x, y) => y >= 27 && y <= 34 && ((x - 21.5) / 17.5) ** 2 + ((y - 27) / 7.5) ** 2 <= 1, 'N').px('N', [4, 26], [39, 26], [5, 26], [38, 26]);
    boat.outline();
    boat.rect(4, 27, 39, 27, 'A').where((x, y) => boat.get(x, y) === 'N' && y === 30, 'K').px('A', [6, 26], [37, 26]);
    boat.where((x, y) => boat.get(x, y) !== null && y >= 34, '.');
    // the rower, in a straw boater
    const row = head(part(), 10, 14, 'G').rows(10, 11, ['..AAAAA..', '..RRRRR..', 'AAAAAAAAA']).rows(11, 21, ['.BBWBB.', 'BBBRBBB', 'BBBRBBBBB', 'BBBBBBB.BG', 'BBBBBBB', 'BBBBBBB']).outline();
    row.shade('B', 'V').px('M', [10, 17], [18, 17]);
    // the passenger, under a very large parasol
    const tig = part().rows(25, 19, ['.GG.GG.', 'GGGGGGG', 'GKGGGKG', 'GGGGGGG', '.GKKKG.', '..GSG..', '.GGSGGG', '.GGSGG.']).outline();
    const hw = (y) => Math.sqrt(Math.max(0.03, 1 - ((13.5 - Math.min(y, 13)) / 7.5) ** 2));
    const par = part().where((x, y) => y <= 13 && ((x - 33) / 9.5) ** 2 + ((y - 13.5) / 7.5) ** 2 <= 1, 'W');
    for (const k of [-2, -1, 0, 1, 2]) par.circ(33 + k * 3.8, 13.8, 1.9, 'W');
    par.where((x, y) => par.get(x, y) === 'W' && Math.abs(Math.floor((x - 33) / (3.8 * hw(y)) + 0.5)) % 2 === 1, 'M');
    par.rect(33, 4, 33, 5, 'N').outline();
    par.shade('W', 'S', { against: 'K', sides: 'b' }).shade('M', 'R', { against: 'K', sides: 'b' });
    const stick = part().rect(33, 15, 33, 26, 'N').outline();
    const oar = part().line(20, 24, 7, 37, 'A');
    rell(oar, 5.5, 38.5, 3.2, 1.5, -45, 'A');
    oar.outline();
    oar.px('N', [5, 39], [6, 38], [4, 40]);
    // lily pads
    const pads = part().ell(36.5, 40, 4, 1.5, 'G').ell(17, 40.5, 3, 1.2, 'G').outline();
    pads.shade('G', 'D').px('M', [36, 39], [37, 39], [36, 38]).px('W', [37, 38]);
    s.draw(swan).draw(stick).draw(tig).draw(row).draw(boat).draw(par).draw(oar).draw(pads);
    return s.rect(7, 34, 12, 34, 'C').rect(15, 35, 30, 35, 'C').rect(31, 34, 36, 34, 'C').px('W', [16, 35], [17, 35], [25, 35], [9, 34], [33, 34]);
  }],
];
