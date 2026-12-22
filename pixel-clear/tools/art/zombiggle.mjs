// Zombiggle Zombaggle: the graveyard. 40 x 40. Spooky but cute, never gory.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A band of ground from row y down, with tufts of the same colour poking up
// along its top edge and a few blades of `blade` inside it.
function ground(l, y, c, blade, seed = 1) {
  l.band(y, S - 1, c);
  let a = seed * 97 + 5;
  const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
  for (let x = 0; x < S; x++) {
    const r = rnd();
    if (r < 0.34) l.set(x, y - 1, c);
    if (r < 0.1) l.set(x, y - 2, c);
  }
  if (blade) for (let x = 1; x < S - 1; x += 3 + Math.floor(rnd() * 3)) {
    const yy = y + 1 + Math.floor(rnd() * (S - y - 2));
    l.set(x, yy, blade); l.set(x + 1, yy - 1, blade);
  }
  return l;
}

// A tiny flying bat, 9 wide and 4 tall, top left at (x, y).
const miniBat = (l, x, y, c = 'K') => l.rows(x, y, ['.c.....c.', 'ccc.c.ccc', 'ccccccccc', 'c..ccc..c'].map((r) => r.replaceAll('c', c)));
// An even tinier one, 5 wide.
const speckBat = (l, x, y, c = 'K') => l.rows(x, y, ['c.c.c', 'ccccc', 'c.c.c'].map((r) => r.replaceAll('c', c)).slice(0, 2));

// A pointed flame standing on row `base`: red outside, orange, then a yellow heart.
function flame(l, cx, base, w, h, lean = 0, cols = ['R', 'O', 'Y']) {
  cols.forEach((c, i) => {
    const k = 1 - i * 0.34, ww = (w * k) / 2, hh = h * k;
    l.poly([[cx - ww, base], [cx - ww, base - hh * 0.3], [cx + lean * k, base - hh], [cx + ww, base - hh * 0.3], [cx + ww, base]], c);
  });
  return l;
}

export const pictures = [
  ['crossed bones', () => {
    const s = scene(S, S, 'R');
    for (let y = 1, r = 0; y < S; y += 7, r++) for (let x = r % 2 ? 5 : 0; x < S; x += 10) s.rrect(x, y, x + 2, y + 2, 1, 'U');
    s.where((x, y) => Math.min(x, 39 - x) + Math.min(y, 39 - y) <= 7, 'U');
    const bone = (l, x0, y0, x1, y1) => {
      const n = Math.hypot(x1 - x0, y1 - y0), qx = (-(y1 - y0) / n) * 2.4, qy = ((x1 - x0) / n) * 2.4;
      l.line(x0, y0, x1, y1, 'W', 4.4);
      for (const [x, y] of [[x0, y0], [x1, y1]]) l.circ(x + qx, y + qy, 3, 'W').circ(x - qx, y - qy, 3, 'W');
      return l;
    };
    const b1 = bone(part(), 31.5, 8, 7.5, 32).outline().shade('W', 'S', { depth: 2 });
    const b2 = bone(part(), 7.5, 8, 31.5, 32).outline().shade('W', 'S', { depth: 2 });
    const bow = part().rows(13, 16, ['PP.........PP', 'PPPP.....PPPP', 'PPPPPP.PPPPPP', 'PPPPPPPPPPPPP', 'PPPPPP.PPPPPP', 'PPPP.....PPPP', 'PP.........PP']).outline();
    bow.shade('P', 'V').rect(18, 18, 20, 20, 'M').px('M', [14, 17], [15, 18], [24, 17]);
    s.draw(b1).draw(b2).draw(bow);
    return s.twinkle(19, 4, 'Y', 2).twinkle(4, 20, 'Y').twinkle(35, 20, 'Y').twinkle(19, 35, 'Y', 2).px('W', [19, 4], [19, 35]);
  }],

  ['ghost', () => {
    const s = scene(S, S, 'V');
    s.circ(32.5, 6.5, 5, 'Y').circ(30.5, 5, 4.2, 'V');
    s.px('W', [3, 3], [9, 6], [24, 1], [36, 15], [2, 12], [37, 21]).twinkle(4, 20, 'W');
    s.ell(19.5, 33.5, 15, 1.7, 'B');
    ground(s, 36, 'D', 'G', 7);
    const tomb = part().rrect(1, 26, 6, 36, 2, 'S').rrect(33, 27, 38, 36, 2, 'S').outline();
    tomb.shade('S', 'V').px('V', [3, 29], [4, 29], [3, 31], [35, 30], [36, 30], [35, 32]);
    const g = part().circ(19.5, 13, 10.5, 'W').rect(9, 13, 30, 27, 'W');
    g.rect(9, 28, 12, 28, 'W').rect(15, 28, 18, 28, 'W').rect(21, 28, 24, 28, 'W').rect(27, 28, 30, 28, 'W');
    g.rect(10, 29, 11, 29, 'W').rect(16, 29, 17, 29, 'W').rect(22, 29, 23, 29, 'W').rect(28, 29, 29, 29, 'W');
    g.line(10, 19, 5, 14, 'W', 4.5).line(29, 19, 34, 14, 'W', 4.5);
    g.outline().edge('W', 'C', 'r', { against: 'K', depth: 2 }).edge('W', 'C', 'b', { against: 'K' });
    g.rows(13, 10, ['.KK.', 'KKKK', 'KKKK', 'KKKK', '.KK.']).rows(22, 10, ['.KK.', 'KKKK', 'KKKK', 'KKKK', '.KK.']).px('W', [14, 11], [23, 11]);
    g.rows(17, 17, ['.KKKK.', 'KKKKKK', 'KKMMKK', 'KMMMMK', '.MMMM.']);
    g.px('M', [10, 16], [11, 16], [12, 16], [27, 16], [28, 16], [29, 16]);
    return s.draw(tomb).draw(g);
  }],

  ['skull', () => {
    const s = scene(S, S, 'U').dots('P', 8, 8, { x0: 3, y0: 3 });
    s.rrect(0, 22, 5, 36, 3, 'P').rrect(33, 20, 39, 36, 3, 'P');
    ground(s, 34, 'D', 'G', 2);
    const sk = part().ell(19.5, 15.5, 13.5, 11.5, 'W').rrect(12, 22, 27, 32, 3, 'W').outline();
    sk.shade('W', 'S', { depth: 2 });
    sk.ell(13.5, 17.5, 3.8, 4.2, 'K').ell(25.5, 17.5, 3.8, 4.2, 'K');
    sk.rect(13, 17, 14, 18, 'Y').rect(25, 17, 26, 18, 'Y').px('W', [13, 17], [25, 17]);
    sk.rows(18, 22, ['.KK.', 'KKKK', 'K..K']);
    sk.rect(13, 27, 26, 27, 'K');
    for (const x of [15, 18, 21, 24]) sk.rect(x, 27, x, 31, 'K');
    sk.px('K', [24, 4], [23, 5], [24, 6], [23, 7], [22, 8], [23, 9]);
    const flower = part().rows(6, 4, ['.MM.MM.', 'MMMMMMM', 'MMYYMMM', '.MYYMM.', 'MMMMMMM', '.MM.MM.']).outline();
    flower.px('R', [8, 8], [9, 9], [11, 8], [12, 7]).rows(3, 9, ['.GG', 'GGG', 'GG.']).px('D', [4, 10]);
    const shroom = part().rect(5, 32, 6, 35, 'A').ell(5.5, 30.5, 3.5, 2.2, 'R').rect(33, 33, 33, 35, 'A').ell(33, 31.6, 2.4, 1.6, 'R').outline();
    shroom.px('W', [4, 30], [7, 29], [6, 31], [32, 31], [34, 32]).px('U', [8, 31], [35, 32]).px('A', [11, 37], [12, 37], [27, 36], [28, 36], [28, 37]);
    return s.draw(sk).draw(flower).draw(shroom);
  }],

  ['bat', () => {
    const s = scene(S, S, 'O');
    s.circ(19.5, 21, 14.5, 'Y');
    s.rect(0, 9, 5, 9, 'R').rect(31, 6, 39, 6, 'R').rect(0, 26, 4, 26, 'R').rect(34, 28, 39, 28, 'R').rect(2, 3, 9, 3, 'R');
    s.ell(8, 40, 14, 6, 'U').ell(31, 41, 15, 8, 'U');
    s.rect(14, 35, 25, 39, 'U').rect(4, 31, 6, 34, 'U').px('U', [5, 30]).rect(30, 30, 32, 33, 'U').px('U', [31, 29]).rect(35, 31, 36, 33, 'U');
    const wing = part().poly([[15, 14], [10, 6], [7, 5], [1, 11], [1, 21], [6, 26], [12, 28], [15, 27]], 'V');
    wing.circ(2.6, 26.2, 3.7, '.').circ(8.8, 30, 3.6, '.').circ(14.5, 30.5, 2.4, '.');
    wing.line(9, 7, 1, 20, 'P').line(9, 7, 6, 24, 'P').line(9, 7, 12, 26, 'P');
    wing.mirror(19.5).outline();
    const body = part().ell(19.5, 23, 6, 7, 'P').circ(19.5, 15.5, 6.5, 'P');
    body.poly([[13, 13], [13, 5], [18, 10]], 'P').poly([[26, 13], [26, 5], [21, 10]], 'P').outline();
    body.shade('P', 'V', { depth: 2 }).px('M', [14, 8], [14, 9], [15, 9], [14, 10], [25, 8], [25, 9], [24, 9], [25, 10]);
    body.rect(15, 14, 17, 16, 'W').rect(22, 14, 24, 16, 'W').rect(16, 15, 17, 16, 'K').rect(22, 15, 23, 16, 'K');
    body.px('K', [18, 19], [19, 20], [20, 20], [21, 19]).px('W', [18, 20], [21, 20]).px('M', [14, 18], [15, 18], [24, 18], [25, 18]);
    body.px('V', [18, 24], [19, 25], [20, 24], [21, 25]);
    body.px('K', [17, 31], [18, 31], [21, 31], [22, 31]);
    return s.draw(wing).draw(body);
  }],

  ['jack-o-lantern', () => {
    const s = scene(S, S, 'V');
    s.circ(6.5, 6.5, 4, 'W').circ(8.2, 5.4, 3.5, 'V');
    s.px('W', [14, 3], [22, 2], [35, 8], [30, 3], [2, 15], [37, 16], [26, 7]).twinkle(34, 13, 'W');
    s.ell(33, 33, 14, 8, 'U').ell(3, 34, 10, 6, 'U');
    s.rect(30, 22, 32, 25, 'U').px('U', [31, 21]).rect(35, 23, 36, 25, 'U');
    ground(s, 32, 'D', 'G', 9);
    const p = part().ell(19.5, 22.5, 15.5, 11, 'O').outline();
    p.shade('O', 'R', { depth: 2 });
    p.arc(19.5, 22.5, 11, 11, 110, 250, 'R').arc(19.5, 22.5, 11, 11, -70, 70, 'R');
    p.px('R', [19, 12], [19, 13], [20, 14], [19, 32], [20, 33]).px('Y', [6, 18], [7, 17], [7, 16], [8, 15], [12, 13], [13, 13]);
    const f = part().rows(9, 16, [
      '....YY..........YY....',
      '...YYYY........YYYY...',
      '...YYYY........YYYY...',
      '..YYYYYY......YYYYYY..',
      '..YYYYYY......YYYYYY..',
      '......................',
      '..........YY..........',
      '.........YYYY.........',
      '......................',
      '......................',
      '.YY................YY.',
      '.YYYY..YYYYYYYY..YYYY.',
      '..YYY..YYYYYYYY..YYY..',
      '...YYYYYYY..YYYYYYY...',
      '.....YYYYY..YYYYY.....',
    ]).outline();
    f.px('W', [13, 19], [14, 19], [13, 20], [14, 20], [25, 19], [26, 19], [25, 20], [26, 20], [17, 28], [22, 28], [17, 29], [22, 29], [16, 29], [23, 29]);
    const stem = part().poly([[18, 12], [18, 9], [20, 6], [23, 5], [23, 8], [21, 9], [21, 12]], 'G').outline();
    stem.shade('G', 'D').curve([17, 10], [12, 5], [9, 9], 'G').px('G', [9, 10], [10, 11], [11, 10]);
    const leaves = part().rows(3, 34, ['.OO.', 'OORO', '.OO.']).rows(33, 35, ['.RR.', 'RROR', '.RR.']);
    return s.draw(p).draw(f).draw(stem).draw(leaves);
  }],

  ['witch hat', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 3 });
    s.band(33, 39, 'N').band(33, 33, 'A');
    const hat = part().ell(19.5, 30, 17, 4.5, 'P');
    hat.poly([[10, 29], [14, 18], [18, 10], [23, 4], [29, 2], [31, 5], [27, 8], [26, 16], [29, 29]], 'P');
    hat.outline().shade('P', 'V', { depth: 2 });
    hat.where((x, y) => 'PV'.includes(hat.get(x, y) || '-') && y >= 23 && ((x - 19.5) / 10) ** 2 + ((y - 25) / 4.2) ** 2 <= 1, 'O');
    hat.arc(19.5, 25, 10, 4.6, 5, 175, 'K').shade('O', 'R');
    hat.rect(17, 24, 22, 28, 'Y').rect(19, 25, 20, 27, 'O').px('W', [17, 24], [18, 24]);
    hat.rows(18, 13, ['MMM', 'MMM', 'MMM']).px('K', [17, 12], [19, 12], [21, 12], [17, 14], [21, 14], [17, 16], [19, 16], [21, 16]);
    hat.px('M', [20, 7], [21, 6]).px('W', [14, 27], [13, 28]);
    const spider = part().rect(33, 6, 33, 12, 'W').rows(31, 13, ['K.K.K', '.KKK.', 'KKKKK', '.KKK.', 'K...K']).px('W', [32, 15], [34, 15]);
    return s.draw(hat).draw(spider).twinkle(5, 12, 'Y').twinkle(35, 24, 'Y').twinkle(9, 24, 'W').px('Y', [8, 19], [30, 14], [3, 28], [13, 21], [34, 30]);
  }],

  ['eyeball', () => {
    const s = scene(S, S, 'C');
    s.ell(7, 33, 8, 2.4, 'B').ell(4, 31.5, 3.5, 2, 'B').ell(33, 6, 7, 2.2, 'B').ell(35, 4.5, 3, 2, 'B');
    const wing = part().poly([[10, 15], [7.5, 6], [4.5, 5], [2, 10], [2, 19], [10, 22]], 'P').circ(3.8, 21.8, 2.8, '.').circ(8.4, 24, 2.6, '.');
    wing.line(7, 7, 2, 18, 'V').line(7, 7, 6, 20, 'V').mirror(19.5).outline();
    const eye = part().circ(19.5, 21, 12.5, 'W').outline();
    eye.shade('W', 'S', { depth: 2 });
    eye.px('R', [8, 19], [9, 19], [10, 20], [11, 20], [10, 18], [9, 25], [10, 25], [11, 24], [30, 18], [29, 18], [28, 19], [29, 26], [28, 25], [27, 25], [18, 10], [18, 11], [19, 12], [22, 10], [22, 11]);
    eye.circ(19.5, 21.5, 6.6, 'D').circ(19.5, 21.5, 5.4, 'G').circ(19.5, 21.5, 2.8, 'K').rect(16, 18, 17, 19, 'W').px('W', [22, 24]).px('Y', [15, 22], [16, 24], [23, 19], [24, 21], [20, 26], [18, 17], [23, 24], [16, 20], [21, 17], [14, 21]);
    return s.draw(wing).draw(eye);
  }],

  ['candle', () => {
    const s = scene(S, S, 'K');
    s.circ(19.5, 9, 13.5, 'V').circ(19.5, 8, 8.5, 'U');
    s.line(0, 9, 9, 0, 'S').line(0, 5, 5, 0, 'S').line(0, 0, 6, 6, 'S').line(3, 0, 4, 5, 'S').line(0, 3, 5, 4, 'S');
    s.band(35, 39, 'N').band(35, 35, 'A');
    const dish = part().ell(19.5, 32.5, 13, 2.6, 'Y').arc(33, 29.5, 2.8, 2.8, -130, 130, 'Y', 1.6).outline();
    dish.shade('Y', 'O').px('W', [9, 32], [10, 31], [11, 31]);
    const body = part().rect(14, 15, 25, 31, 'A').outline().edge('A', 'N', 'r', { against: 'K' });
    const wax = part().ell(19.5, 14.5, 6.6, 2, 'W').ell(19.5, 31.6, 8.5, 1.5, 'W');
    wax.rect(13, 15, 15, 21, 'W').circ(14, 22, 1.5, 'W').rect(24, 15, 26, 17, 'W').circ(25, 18.4, 1.5, 'W').rect(18, 15, 19, 23, 'W').px('W', [18, 24]).rect(21, 15, 22, 18, 'W').px('W', [16, 16], [17, 16], [20, 16], [23, 16]);
    wax.outline('O').where((x, y) => wax.get(x, y) === 'O' && body.get(x, y) !== 'A', 'K').where((x, y) => wax.get(x, y) === 'O' && wax.get(x, y - 1) !== 'W', '.');
    const flame1 = part().rows(16, 1, ['...OO...', '...OO...', '..OOOO..', '..OYYO..', '.OOYYOO.', '.OYYYYO.', 'OOYWWYOO', 'OYYWWYYO', 'OOYWWYOO', '.OOYYOO.', '..OOOO..']).outline('R');
    flame1.rect(19, 11, 20, 12, 'K');
    const moth = part().rows(29, 12, ['WW...WW', 'WWW.WWW', '.WWKWW.', '..SKS..', '...K...']);
    return s.draw(dish).draw(body).draw(wax).draw(flame1).draw(moth);
  }],

  ['tombstone', () => {
    const s = scene(S, S, 'M');
    s.circ(30.5, 9.5, 7, 'Y').px('W', [27, 5], [28, 4], [29, 4], [26, 6], [26, 7]).rect(32, 11, 33, 12, 'O').px('O', [34, 7], [35, 7], [30, 14]);
    s.ell(6, 10, 6, 2.2, 'P').ell(4.5, 8.5, 3, 2.2, 'P').ell(8.5, 8, 2.6, 2, 'P');
    s.ell(36, 20, 5, 1.8, 'P').ell(37, 18.6, 2.6, 1.8, 'P');
    s.ell(4, 33, 14, 7, 'U').ell(36, 34, 13, 8, 'U');
    s.rect(2, 23, 4, 26, 'U').px('U', [3, 22]).rect(35, 23, 37, 26, 'U').px('U', [36, 22]);
    ground(s, 31, 'D', 'G', 3);
    const stone = part().rrect(11, 6, 28, 33, 8, 'S').outline();
    stone.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'tl', { against: 'K' }).swap('W', 'S', (x) => x > 21);
    stone.rows(16, 10, ['.VVVVVV.', 'VVVVVVVV', 'VSSVVSSV', 'VSSVVSSV', 'VVVSSVVV', '.VVVVVV.', '.VSVVSV.']);
    stone.rect(15, 20, 24, 20, 'V').rect(16, 23, 23, 23, 'V').rect(15, 26, 24, 26, 'V');
    stone.px('K', [25, 6], [24, 7], [24, 8], [23, 9], [24, 10], [25, 11]);
    stone.where((x, y) => 'SWV'.includes(stone.get(x, y) || '-') && (x - 11) ** 2 / 9 + (y - 28) ** 2 / 14 <= 1, 'G').px('D', [12, 30], [13, 29], [13, 31], [12, 26]);
    stone.px('G', [15, 7], [16, 6], [17, 6], [14, 8]).px('D', [16, 7]);
    const mound = part().ell(19.5, 35.5, 12, 3, 'N').outline();
    mound.shade('N', 'K').px('A', [11, 34], [12, 33], [15, 33], [16, 33], [21, 33], [22, 34], [26, 34], [9, 35], [10, 35], [18, 34], [27, 33]);
    const flowers = part();
    for (const [x, y] of [[4, 28], [8, 30], [33, 29], [36, 31]]) flowers.rect(x, y + 1, x, 33, 'G').rows(x - 1, y - 1, ['.W.', 'WOW', '.W.']);
    return s.draw(stone).draw(mound).draw(flowers);
  }],

  ['black cat', () => {
    const s = scene(S, S, 'P');
    s.circ(19.5, 16, 15.5, 'Y').rect(28, 7, 29, 8, 'O').rect(7, 20, 8, 21, 'O').px('O', [30, 9], [6, 12], [31, 23], [32, 23], [9, 23], [27, 4], [5, 13], [31, 24]).px('W', [9, 6], [10, 5], [11, 4], [8, 8]);
    s.px('W', [2, 2], [37, 3], [1, 14], [38, 18], [36, 28], [3, 27]);
    s.band(32, 39, 'S').band(32, 32, 'K').band(33, 33, 'W');
    for (let y = 36, r = 0; y < S; y += 3, r++) { s.rect(0, y, 39, y, 'V'); for (let x = r % 2 ? 2 : 7; x < S; x += 10) s.rect(x, y - 2, x, y - 1, 'V'); }
    s.px('G', [2, 32], [3, 32], [3, 33], [4, 33], [2, 34], [36, 32], [37, 33], [36, 34], [37, 32]).px('G', [3, 34], [37, 34], [1, 33]);
    const cat = part().ell(19.5, 25.5, 7, 7, 'V').ell(19.5, 14.5, 8.5, 6.5, 'V');
    cat.poly([[11.5, 12], [12, 4], [17, 9]], 'V').poly([[27.5, 12], [27, 4], [22, 9]], 'V');
    cat.curve([25, 30], [34, 31], [32, 23], 'V', 2.2).curve([32, 23], [31, 19], [34, 18], 'V', 2.2);
    cat.outline().edge('V', 'B', 'tl', { against: 'K' }).swap('V', 'K').swap('B', 'V');
    cat.rows(13, 13, ['.YYY.', 'YYKYY', 'YYKYY', '.YYY.']).rows(22, 13, ['.YYY.', 'YYKYY', 'YYKYY', '.YYY.']).px('W', [14, 14], [23, 14]);
    cat.px('M', [19, 17], [20, 17], [13, 7], [13, 8], [14, 8], [13, 9], [26, 7], [26, 8], [25, 8], [26, 9]).px('V', [18, 19], [19, 18], [20, 18], [21, 19]);
    cat.px('S', [11, 17], [12, 17], [11, 19], [12, 18], [27, 17], [28, 17], [28, 19], [27, 18]);
    cat.rect(15, 20, 24, 21, 'R').rect(19, 21, 20, 22, 'Y').rect(17, 26, 17, 31, 'V').rect(22, 26, 22, 31, 'V').px('V', [19, 31], [20, 31]);
    return s.draw(cat);
  }],

  ['wormy apple', () => {
    const s = scene(S, S, 'W');
    for (let y = 7; y < 33; y += 8) s.rect(0, y, 39, y, 'S');
    for (let x = 3; x < S; x += 8) s.rect(x, 0, x, 32, 'S');
    s.band(33, 39, 'N').band(33, 33, 'A').ell(20, 35.5, 12, 1.6, 'K');
    s.rows(4, 34, ['.OO.', 'OOAO', 'OAOO', '.OO.']).rows(32, 35, ['.OO.', 'OAOO', '.OO.']);
    const apple = part().circ(14.5, 19, 9.5, 'R').circ(24.5, 19, 9.5, 'R').ell(19.5, 24, 12, 10.5, 'R').outline();
    apple.shade('R', 'U', { depth: 2 }).arc(19.5, 21, 11, 11, 195, 250, 'M', 2).px('W', [10, 14], [11, 13]);
    apple.px('K', [18, 11], [19, 12], [20, 12], [21, 11]);
    const stem = part().line(19.5, 12, 18, 5, 'N', 1.8).outline();
    const leaf = part().poly([[20, 9], [24, 4], [30, 4], [26, 9]], 'G').outline().line(21, 8, 28, 5, 'D');
    const hole = part().ell(26, 22.5, 3.6, 3, 'K');
    const worm = part().curve([26, 23], [33, 22], [32, 14], 'G', 4.4).circ(32, 12.5, 3.2, 'G').outline();
    worm.shade('G', 'D').px('D', [31, 18], [32, 18], [33, 18], [29, 21], [29, 22], [29, 23]).px('K', [31, 12], [33, 12], [32, 14]).px('M', [30, 13], [34, 13]);
    return s.draw(stem).draw(apple).draw(leaf).draw(hole).draw(worm);
  }],

  ['full moon', () => {
    const s = scene(S, S, 'V');
    s.px('W', [2, 3], [37, 2], [1, 20], [38, 14], [4, 11], [36, 24]).twinkle(3, 30, 'W').twinkle(36, 7, 'W');
    const moon = part().circ(19.5, 17, 15.5, 'Y').outline();
    moon.shade('Y', 'O', { depth: 2 }).arc(19.5, 17, 13, 13, 190, 250, 'W');
    moon.circ(26, 10, 2.4, 'O').px('Y', [25, 9], [26, 9]).circ(11, 22, 1.8, 'O').circ(23, 26, 2.2, 'O').px('Y', [22, 25]).px('O', [14, 8], [15, 8], [29, 20], [30, 20], [30, 21]);
    s.draw(moon);
    s.ell(7, 30, 9, 2.2, 'P').ell(4, 28.5, 4, 2, 'P').ell(32, 32, 10, 2.2, 'P').ell(35, 30.5, 4, 2, 'P');
    s.rect(1, 31, 14, 31, 'U').rect(24, 33, 39, 33, 'U').px('U', [15, 30], [23, 32]);
    for (const [x, h] of [[2, 6], [7, 9], [12, 5], [28, 6], [33, 10], [38, 7]]) s.poly([[x, 39 - h], [x - 3, 39], [x + 3, 39]], 'D').poly([[x + 1, 40 - h], [x + 1, 39], [x + 3, 39]], 'K');
    s.band(38, 39, 'K').rrect(17, 34, 20, 38, 1, 'S').px('V', [20, 35], [20, 36], [20, 37]).rrect(23, 35, 25, 38, 1, 'S').px('V', [25, 36], [25, 37]);
    s.rows(11, 12, [
      '....K.......K....',
      '...KK..K.K..KK...',
      '..KKKK.KKK.KKKK..',
      '.KKKKKKKKKKKKKKK.',
      'KKKKKKKKKKKKKKKKK',
      'KKK.KKKKKKKKK.KKK',
      'KK...KK.K.KK...KK',
      'K.....K...K.....K',
    ]).px('R', [18, 15], [20, 15]);
    miniBat(s, 24, 4); miniBat(s, 5, 20);
    s.px('R', [28, 6], [30, 6], [9, 22], [11, 22], [15, 13], [23, 13]);
    return s;
  }],

  ['brain jar', () => {
    const s = scene(S, S, 'Y');
    for (let y = 3, r = 0; y < 34; y += 8, r++) for (let x = r % 2 ? 7 : 3; x < S; x += 8) s.rect(x, y, x + 1, y + 1, 'O');
    s.band(35, 39, 'N').band(35, 35, 'A');
    const jar = part().rrect(8, 9, 31, 35, 4, 'C').outline();
    jar.edge('C', 'B', 'br', { against: 'K', depth: 2 }).rect(9, 10, 30, 11, 'W').swap('C', 'W', (x, y) => y < 12).rect(10, 14, 11, 27, 'W').px('W', [10, 29], [10, 30]);
    const lid = part().rect(10, 4, 29, 8, 'S').outline().rect(10, 7, 29, 8, 'V').rect(27, 4, 29, 6, 'V').px('W', [11, 4], [12, 4], [13, 4], [11, 5]).px('K', [15, 6], [19, 6], [23, 6]);
    const brain = part().ell(19.5, 21, 8.5, 6.5, 'M').rect(18, 27, 21, 29, 'M').outline();
    brain.shade('M', 'R').rect(19, 15, 19, 27, 'U').px('U', [20, 15], [20, 27]);
    brain.curve([12, 21], [14, 17], [17, 19], 'U').curve([13, 25], [16, 22], [18, 25], 'U').curve([22, 19], [25, 16], [27, 21], 'U').curve([21, 24], [24, 27], [26, 23], 'U');
    brain.px('W', [13, 17], [14, 16], [15, 16]);
    const bub = part().rows(24, 12, ['.W.', 'W.W', '.W.']).px('W', [27, 30], [13, 13], [27, 26], [12, 31]).rect(15, 30, 24, 33, 'W').rect(17, 31, 22, 31, 'K').rect(17, 32, 20, 32, 'K');
    return s.draw(jar).draw(brain).draw(bub).draw(lid);
  }],

  ['poison bottle', () => {
    const s = scene(S, S, 'M').dots('P', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3, r = 0; y < 34; y += 8, r++) for (let x = r % 2 ? 7 : 3; x < S; x += 8) s.px('P', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    s.band(35, 39, 'N').band(35, 35, 'A');
    const b = part().circ(19.5, 23.5, 11.5, 'C').rect(16, 7, 23, 14, 'C').rect(14, 6, 25, 8, 'C').outline();
    b.where((x, y) => b.get(x, y) === 'C' && y >= 17, 'G').shade('G', 'D', { depth: 2 }).edge('C', 'B', 'r', { against: 'K' }).px('B', [22, 9], [22, 10], [22, 11], [22, 12], [21, 13], [22, 13]).rect(9, 17, 30, 17, 'Y');
    b.px('W', [17, 9], [17, 10], [17, 11], [11, 19], [10, 21], [10, 22], [11, 20]).px('Y', [12, 28], [26, 20], [27, 27], [14, 32], [13, 29], [27, 28]);
    b.rect(14, 21, 25, 30, 'W').rows(16, 22, ['.KKKKKK.', 'KKKKKKKK', 'KWWKKWWK', 'KWWKKWWK', 'KKKWWKKK', '.KKKKKK.', '.KWKKWK.']).px('S', [25, 22], [25, 24], [25, 26], [25, 28], [25, 30], [14, 30], [16, 30], [18, 30], [20, 30], [22, 30], [24, 30]);
    const cork = part().rect(17, 2, 22, 6, 'N').outline().px('A', [17, 2], [18, 2], [17, 3]).px('K', [21, 4], [20, 5]);
    const drip = part().rect(24, 8, 25, 12, 'G').px('G', [24, 13]).rect(30, 34, 36, 34, 'G').rect(31, 33, 34, 33, 'G').outline().px('Y', [24, 9], [32, 33]).px('D', [25, 11], [25, 12], [35, 34], [36, 34]);
    const bub = part().rows(30, 9, ['.GG.', 'GWGG', 'GGGD', '.DD.']).rows(6, 5, ['GG', 'GD']).rows(33, 3, ['GG', 'GD']);
    return s.draw(b).draw(cork).draw(drip).draw(bub);
  }],

  ['dead tree', () => {
    const s = scene(S, S, 'S');
    s.circ(28, 10, 8.5, 'W');
    s.band(34, 39, 'V');
    for (const x of [3, 33]) s.rrect(x, 29, x + 3, 34, 1, 'V');
    const t = part().poly([[12, 37], [15, 30], [16, 20], [23, 20], [24, 30], [27, 37]], 'N');
    t.curve([17, 21], [12, 14], [4, 12], 'N', 3).curve([8, 13], [5, 8], [6, 3], 'N', 2).curve([5, 12], [2, 13], [1, 17], 'N', 1.6);
    t.curve([22, 21], [28, 15], [35, 14], 'N', 3).curve([31, 14], [34, 9], [33, 4], 'N', 2).curve([34, 14], [37, 15], [38, 19], 'N', 1.6);
    t.curve([19.5, 21], [19, 12], [21, 5], 'N', 3).curve([20, 10], [16, 7], [15, 2], 'N', 1.8).curve([21, 8], [24, 6], [25, 2], 'N', 1.6);
    t.outline().edge('N', 'A', 'l', { against: 'K' });
    t.rows(15, 23, ['.KKK', 'KKKK', 'KYYK', 'KYYK', '.KK.']).rows(21, 23, ['KKK.', 'KKKK', 'KYYK', 'KYYK', '.KK.']).rows(16, 30, ['K.K.K.KK', 'KKKKKKKK', '.KKKKKK.']);
    const leaves = part();
    for (const [x, y] of [[3, 19], [30, 23], [9, 28], [36, 21], [26, 30]]) leaves.rows(x, y, ['OY.', 'ORO', '.RO']);
    leaves.px('O', [7, 4], [8, 4], [34, 5], [24, 3], [1, 18]).px('R', [8, 5], [34, 6]);
    return s.draw(t).draw(leaves);
  }],

  ['zombie hand', () => {
    const s = scene(S, S, 'V');
    s.circ(19.5, 15, 16.5, 'Y').rect(31, 9, 32, 10, 'O').rect(33, 19, 34, 20, 'O').px('O', [30, 11], [32, 22], [6, 9], [7, 8], [5, 22], [6, 23], [33, 12], [14, 1], [15, 1]);
    s.px('W', [2, 2], [37, 2], [1, 9], [38, 27], [36, 31], [1, 20], [38, 6]).twinkle(3, 28, 'W');
    ground(s, 33, 'D', 'G', 5);
    const tomb = part().rrect(30, 24, 37, 34, 3, 'S').outline();
    tomb.shade('S', 'V').rect(32, 27, 35, 27, 'V').rect(32, 29, 34, 29, 'V');
    const hand = part().rect(15, 22, 24, 35, 'G').ell(19.5, 18.5, 8.5, 6.5, 'G');
    for (const [bx, by, mx, my, tx, ty] of [[14, 14, 9.5, 10, 9.5, 6.5], [19.5, 13, 19.5, 7, 19.5, 4], [25, 14, 29.5, 10, 29.5, 6.5]]) hand.line(bx, by, mx, my, 'G', 5).line(mx, my, tx, ty, 'G', 4.6).circ(tx, ty, 2.6, 'G');
    hand.line(12, 20, 5.5, 19, 'G', 4.6).line(5.5, 19, 4.5, 15.5, 'G', 4.2).circ(4.5, 15, 2.4, 'G');
    hand.outline().edge('G', 'D', 'br', { against: 'K' }).rect(23, 21, 24, 27, 'D').px('D', [22, 24], [25, 20], [26, 19], [26, 18], [24, 22]);
    hand.px('K', [14, 15], [15, 16], [24, 16], [25, 15]).px('D', [17, 19], [21, 21], [13, 21]);
    hand.rect(18, 9, 21, 10, 'A').px('N', [21, 9], [21, 10]).px('A', [9, 5], [10, 5], [19, 2], [20, 2], [29, 5], [30, 5], [4, 13], [5, 13]);
    hand.px('K', [16, 25], [17, 26], [18, 25], [19, 26], [20, 25], [21, 26], [22, 25], [23, 26]);
    hand.rect(15, 29, 24, 35, 'P').px('G', [16, 29], [19, 29], [20, 29], [23, 29]).px('P', [17, 28], [21, 28], [22, 28]).rect(23, 30, 24, 35, 'V').px('V', [24, 29]);
    const mound = part().ell(19.5, 35.5, 11, 3.2, 'N').outline();
    mound.shade('N', 'K').px('A', [11, 35], [12, 34], [14, 33], [15, 33], [26, 33], [27, 34]);
    const clods = part().rect(8, 29, 9, 30, 'N').rect(28, 27, 29, 28, 'N').px('N', [31, 31], [11, 26]).outline().px('A', [8, 29], [28, 27]);
    return s.draw(tomb).draw(hand).draw(mound).draw(clods);
  }],

  ['crow', () => {
    const s = scene(S, S, 'A');
    s.circ(25, 14, 12.5, 'O').circ(25, 14, 9.5, 'Y');
    s.rows(2, 5, ['N...N', '.N.N.', '..N..']).rows(4, 21, ['N.N', '.N.']).rect(1, 25, 7, 25, 'W').rect(3, 24, 5, 24, 'W').rect(36, 2, 39, 2, 'W').rect(37, 1, 38, 1, 'W');
    const branch = part().rect(0, 32, 39, 34, 'N').rect(26, 31, 39, 31, 'N').line(32, 31, 37, 25, 'N', 1.8).line(7, 35, 4, 38, 'N', 1.8).outline();
    branch.edge('N', 'A', 't', { against: 'K' }).px('K', [10, 33], [11, 33], [12, 33], [25, 34], [26, 34], [34, 33], [35, 33]);
    branch.rows(34, 20, ['.OO.', 'OORO', 'OROO', '.RO.']).rows(1, 36, ['.OO.', 'OORO', 'OROO', '.RO.']).rows(29, 37, ['OO.', 'ORO', '.RO']);
    const crow = part().poly([[26, 20], [37, 26], [36, 30], [30, 28], [24, 27]], 'V').ell(20, 20.5, 9.5, 7.5, 'V').circ(12.5, 12, 6, 'V').poly([[9, 16], [16, 10], [20, 14], [12, 20]], 'V');
    crow.outline().edge('V', 'K', 'br', { against: 'K' });
    crow.rect(17, 28, 17, 31, 'S').rect(22, 28, 22, 31, 'S').px('S', [16, 31], [18, 31], [21, 31], [23, 31]);
    crow.curve([15, 19], [20, 15], [29, 22], 'K').curve([17, 23], [22, 25], [29, 22], 'K').px('K', [20, 20], [21, 21], [23, 20], [24, 21], [26, 21]);
    crow.px('B', [10, 8], [11, 7], [12, 7], [18, 15], [19, 15], [20, 15], [17, 16], [21, 18], [22, 18], [23, 19]);
    crow.rect(10, 10, 11, 11, 'W').px('K', [11, 11]);
    const beak = part().poly([[7, 10], [1, 13.5], [7, 15]], 'S').outline().px('K', [3, 13], [4, 13], [5, 13], [6, 13]).px('W', [5, 11], [6, 11], [4, 12]);
    return s.draw(branch).draw(crow).draw(beak);
  }],

  ['cauldron', () => {
    const s = scene(S, S, 'S');
    for (let y = 5, r = 0; y < 31; y += 6, r++) { s.rect(0, y, 39, y, 'W'); for (let x = r % 2 ? 3 : 9; x < S; x += 12) s.rect(x, y - 5, x, y - 1, 'W'); }
    s.band(33, 39, 'V').band(33, 33, 'K');
    const spoon = part().line(27, 11, 36, 2, 'N', 2.2).outline().px('A', [35, 2], [34, 3], [33, 4]);
    const pot = part().circ(19.5, 21.5, 11.5, 'V').rect(0, 0, 39, 12, '.').rect(11, 31, 13, 35, 'V').rect(26, 31, 28, 35, 'V').outline();
    pot.edge('V', 'K', 'br', { against: 'K' }).arc(19.5, 22, 8.5, 8, 150, 215, 'B').arc(19.5, 22, 7.5, 7, 160, 200, 'B').px('W', [11, 19], [11, 20], [12, 18]);
    const rim = part().ell(19.5, 12.5, 13.5, 3, 'V').outline().rect(8, 11, 16, 11, 'B').px('B', [7, 12], [6, 13]).px('W', [9, 11], [10, 11]);
    const brew = part().ell(19.5, 12, 11.5, 1.8, 'G').circ(13.5, 10.3, 2.1, 'G').circ(19.5, 9, 3, 'G').circ(25.5, 10.4, 1.9, 'G');
    brew.rect(25, 13, 27, 20, 'G').px('G', [26, 21]).outline();
    brew.shade('G', 'D').px('Y', [12, 9], [13, 9], [12, 10], [18, 7], [19, 7], [18, 8], [25, 9], [25, 14], [25, 15]);
    const bub = part().rows(5, 2, ['.GG.', 'GWGG', 'GGGD', '.GD.']).rows(29, 5, ['.G.', 'GWG', '.G.']).rows(14, 1, ['GG', 'GD']);
    const fire = part();
    flame(fire, 7.5, 36, 6, 12, -1); flame(fire, 31.5, 36, 6, 12, 1); flame(fire, 14, 36, 6, 7, 0.5); flame(fire, 25, 36, 6, 7, -0.5); flame(fire, 19.5, 36, 7, 5);
    const logs = part().rect(5, 36, 34, 37, 'N').outline().rect(5, 36, 6, 37, 'A').rect(33, 36, 34, 37, 'A').px('K', [13, 36], [14, 36], [23, 37], [24, 37], [25, 37]);
    return s.draw(spoon).draw(pot).draw(rim).draw(brew).draw(bub).draw(fire).draw(logs);
  }],

  ['broomstick', () => {
    const s = scene(S, S, 'V');
    s.circ(25, 13, 11.5, 'W').rect(29, 7, 30, 8, 'S').rect(19, 9, 20, 9, 'S').px('S', [31, 9], [32, 18], [33, 18], [32, 19], [22, 20], [18, 14], [17, 15], [24, 4]);
    s.ell(31, 31, 9, 2.4, 'P').ell(34, 29.4, 4, 2, 'P').ell(6, 12, 6, 2, 'P').ell(4, 10.6, 3, 1.8, 'P').rect(23, 33, 39, 33, 'U').rect(1, 14, 11, 14, 'U');
    s.px('W', [3, 3], [12, 5], [37, 26], [2, 21], [37, 37], [24, 37], [9, 1]);
    const handle = part().line(36, 4, 16, 24, 'N', 2.6).outline();
    handle.edge('N', 'A', 't', { against: 'K' });
    const brush = part().poly([[14, 20], [20, 26], [17, 33], [11, 38], [3, 38], [1, 31], [7, 23]], 'Y').outline();
    brush.shade('Y', 'O', { depth: 2 });
    for (const [x, y] of [[2, 33], [4, 37], [8, 38], [12, 36], [15, 33]]) brush.line(15, 24, x, y, 'O');
    brush.px('K', [3, 38], [6, 38], [9, 38], [1, 34], [13, 37]).px('W', [8, 25], [7, 26], [6, 27]);
    const band = part().poly([[13, 21], [15, 19], [21, 25], [19, 27]], 'R').outline().px('Y', [15, 21], [17, 23], [19, 25]);
    const lamp = part().rect(27, 14, 27, 16, 'K').rows(25, 17, ['.KKK.', 'KYYYK', 'KYWYK', 'KYYYK', 'KOOOK', '.KKK.']);
    s.draw(handle).draw(brush).draw(band).draw(lamp);
    return s.twinkle(24, 29, 'Y').twinkle(4, 25, 'M').twinkle(33, 24, 'Y').px('M', [21, 34], [28, 26], [34, 36], [12, 17], [36, 22], [18, 37]).px('Y', [29, 36], [9, 19]);
  }],

  ['vampire', () => {
    const s = scene(S, S, 'P');
    s.circ(30, 9, 8, 'Y').rect(33, 6, 34, 7, 'O').px('O', [35, 11], [36, 11], [31, 3], [26, 5], [36, 12], [32, 14], [33, 14], [27, 5], [34, 3], [35, 3]);
    s.px('W', [3, 3], [14, 2], [8, 6], [37, 22], [2, 17]);
    speckBat(s, 2, 22, 'K'); speckBat(s, 33, 19, 'K');
    const collar = part().poly([[12, 26], [3, 9], [9, 13], [15, 21]], 'R').mirror(19.5).outline();
    collar.shade('R', 'U');
    const cape = part().poly([[9, 27], [30, 27], [37, 39], [2, 39]], 'V').outline();
    cape.poly([[14, 28], [25, 28], [22, 39], [17, 39]], 'W').poly([[14, 28], [17, 39], [12, 39], [11, 28]], 'K').poly([[25, 28], [22, 39], [27, 39], [28, 28]], 'K');
    cape.rows(16, 28, ['RR....RR', 'RRR..RRR', 'RRRYYRRR', 'RRR..RRR', 'RR....RR']).px('S', [19, 34], [20, 34], [19, 37], [20, 37]);
    const head = part().ell(19.5, 17, 8.5, 8, 'W').poly([[11, 15], [8, 12], [11, 19]], 'W').poly([[28, 15], [31, 12], [28, 19]], 'W').outline();
    head.shade('W', 'S', { depth: 2 });
    head.where((x, y) => head.get(x, y) && head.get(x, y) !== 'K' && x >= 11 && x <= 28 && (y < 12 || (y < 16 && Math.abs(x - 19.5) < 14 - y) || (y < 17 && (x < 13 || x > 26))), 'K');
    head.px('V', [14, 10], [15, 9], [16, 9], [17, 9]);
    head.rect(14, 16, 16, 18, 'R').rect(23, 16, 25, 18, 'R').px('W', [14, 16], [23, 16]).px('K', [15, 17], [16, 17], [15, 18], [16, 18], [24, 17], [25, 17], [24, 18], [25, 18]).px('K', [13, 15], [14, 15], [15, 15], [16, 14], [17, 14], [26, 15], [25, 15], [24, 15], [23, 14], [22, 14]);
    head.rows(16, 21, ['KKKKKKKK', '.WKKKKW.', '..KMMK..']).px('M', [12, 20], [13, 20], [14, 20], [25, 20], [26, 20], [27, 20], [9, 14], [30, 14]);
    return s.draw(collar).draw(cape).draw(head);
  }],

  ['mummy', () => {
    const s = scene(S, S, 'N');
    for (let y = 7, r = 0; y < 33; y += 8, r++) { s.rect(0, y, 39, y, 'K'); for (let x = r % 2 ? 5 : 15; x < S; x += 20) s.rect(x, y - 7, x, y - 1, 'K'); }
    s.band(34, 39, 'A').band(34, 34, 'K').px('O', [3, 36], [9, 38], [30, 37], [36, 36], [22, 38]);
    const torch = part().rect(35, 9, 36, 16, 'K').rect(34, 8, 37, 9, 'S');
    flame(torch, 35.5, 8, 5, 7, 0);
    torch.rrect(2, 27, 7, 33, 1, 'C').rect(3, 25, 6, 26, 'C').outline().rect(2, 29, 7, 29, 'Y').rect(2, 31, 7, 31, 'Y').px('B', [7, 27], [7, 28], [7, 30], [7, 32], [7, 33], [6, 33], [6, 26], [6, 25], [5, 33], [6, 32]).px('W', [3, 27], [3, 28]);
    const m = part().rrect(10, 3, 29, 19, 7, 'W').rrect(13, 19, 26, 32, 3, 'W').rect(14, 32, 18, 35, 'W').rect(21, 32, 25, 35, 'W');
    m.line(13, 22, 5, 19, 'W', 4).line(26, 22, 34, 25, 'W', 4);
    m.outline().shade('W', 'S', { depth: 2 });
    m.rect(11, 9, 28, 12, 'K').rect(14, 10, 16, 11, 'Y').rect(23, 10, 25, 11, 'Y').px('K', [15, 10], [15, 11], [24, 10], [24, 11]);
    for (const [x0, y0, x1, y1] of [[11, 6, 28, 5], [10, 15, 29, 14], [12, 17, 27, 18], [13, 22, 26, 21], [13, 25, 26, 26], [13, 29, 26, 28], [14, 33, 18, 33], [21, 34, 25, 33], [16, 3, 20, 8], [5, 21, 8, 18], [30, 22, 32, 26]]) m.line(x0, y0, x1, y1, 'S');
    m.px('M', [12, 13], [13, 13], [14, 13], [15, 13], [24, 13], [25, 13], [26, 13], [27, 13]);
    const tail = part().curve([11, 7], [6, 5], [7, 11], 'W', 1.6).curve([34, 26], [37, 29], [34, 32], 'W', 1.6).outline();
    return s.draw(torch).draw(tail).draw(m);
  }],

  ['monster', () => {
    const s = scene(S, S, 'U');
    s.poly([[5, 0], [9, 0], [5, 7], [8, 7], [2, 16], [4, 9], [1, 9]], 'Y').poly([[33, 0], [37, 0], [34, 8], [38, 8], [32, 18], [34, 11], [31, 11]], 'Y').px('W', [5, 3], [5, 4], [4, 10], [34, 3], [34, 4], [34, 12]);
    const coat = part().poly([[3, 39], [6, 31], [33, 31], [36, 39]], 'N').outline();
    coat.poly([[14, 31], [25, 31], [19.5, 38]], 'K').edge('N', 'A', 't', { against: 'K' }).px('K', [9, 35], [9, 36], [9, 37], [30, 35], [30, 36], [30, 37]);
    const bolts = part().rect(5, 21, 8, 24, 'S').rect(31, 21, 34, 24, 'S').outline().px('W', [5, 21], [6, 21], [31, 21], [32, 21]).px('V', [5, 24], [6, 24], [7, 24], [8, 24], [31, 24], [32, 24], [33, 24], [34, 24]);
    const head = part().rrect(9, 5, 30, 27, 4, 'G').rect(15, 27, 24, 31, 'G').outline();
    head.shade('G', 'D', { depth: 2 });
    head.where((x, y) => 'GD'.includes(head.get(x, y) || '-') && (y <= 8 || (y <= 10 && x % 4 < 2)), 'K');
    head.where((x, y) => 'GD'.includes(head.get(x, y) || '-') && x >= 22 && y >= 19 && y <= 26, 'C').px('B', [29, 20], [29, 21], [29, 22], [29, 23], [28, 24], [28, 25], [27, 26], [26, 26], [25, 26], [24, 26]).px('V', [12, 6], [13, 6], [14, 6], [15, 7], [12, 7]);
    head.px('K', [21, 19], [22, 18], [23, 19], [24, 18], [25, 19], [26, 18], [27, 19], [28, 18], [29, 19], [21, 21], [22, 22], [21, 23], [22, 24], [21, 25], [22, 26]);
    head.rect(11, 13, 17, 13, 'D').rect(21, 13, 28, 13, 'D').rect(12, 14, 16, 17, 'W').rect(14, 15, 15, 16, 'K').rect(23, 15, 26, 17, 'W').rect(24, 16, 25, 17, 'K');
    head.px('K', [15, 22], [16, 23], [17, 23], [18, 23], [19, 23], [20, 22]).px('W', [17, 24], [18, 24]).px('K', [12, 10], [13, 11], [14, 10], [15, 11], [16, 10], [17, 11], [16, 28], [17, 29], [18, 28], [19, 29], [20, 28], [21, 29], [22, 28]);
    return s.draw(coat).draw(bolts).draw(head);
  }],

  ['spider web', () => {
    const s = scene(S, S, 'B');
    const web = part(), cx = 19.5, cy = 17;
    const at = (i, r) => { const a = ((i + 0.5) * Math.PI) / 4; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    for (let i = 0; i < 8; i++) web.line(cx, cy, ...at(i, 34), 'C');
    for (const r of [9, 16, 23, 30]) for (let i = 0; i < 8; i++) web.curve(at(i, r), at(i + 0.5, r * 0.72), at(i + 1, r), 'C');
    const leaf = part().rows(30, 3, ['..OO..', '.OOOO.', 'OOOROO', 'OOROOO', '.ROOO.', 'R.OO..']).rows(3, 30, ['.OO.', 'OORO', 'OROO', 'ROO.']).outline();
    const sp = part().circ(19.5, 26, 7.3, 'V').circ(19.5, 15.5, 5.6, 'V').outline();
    sp.shade('V', 'K', { depth: 2 }).arc(19.5, 26, 5, 5, 190, 250, 'B').px('B', [16, 12], [17, 11]);
    sp.circ(17, 15.5, 2.3, 'W').circ(22, 15.5, 2.3, 'W').rect(17, 15, 18, 16, 'K').rect(21, 15, 22, 16, 'K');
    sp.px('K', [19, 19], [20, 19]).px('M', [14, 18], [15, 18], [16, 18], [15, 19], [23, 18], [24, 18], [25, 18], [24, 19]);
    sp.rows(17, 23, ['RR..RR', 'RRRRRR', '.RRRR.', '..RR..', '.RRRR.', 'RRRRRR', 'RR..RR']);
    const legs = part();
    for (const [a, b, c] of [[[15, 13], [9, 1], [5, 9]], [[14, 16], [4, 7], [2, 17]], [[14, 21], [4, 16], [2, 27]], [[15, 26], [8, 27], [6, 36]]]) {
      legs.curve(a, b, c, 'K').curve([a[0], a[1] + 1], [b[0], b[1] + 1], [c[0], c[1] + 1], 'K');
    }
    legs.mirror(19.5);
    s.draw(web).px('W', [7, 22], [31, 9], [12, 33], [28, 30], [26, 4], [34, 20], [5, 13], [13, 4]);
    s.rect(33, 31, 34, 33, 'Y').px('W', [32, 30], [35, 30], [31, 31], [36, 31]).px('K', [33, 30], [34, 30]).px('Y', [33, 34], [34, 34]).rect(4, 5, 5, 6, 'Y').px('K', [4, 4], [5, 4]).px('W', [3, 5], [6, 5]);
    return s.draw(leaf).draw(legs).draw(sp);
  }],

  ['coffin', () => {
    const s = scene(S, S, 'P');
    for (let y = 6, r = 0; y < 34; y += 7, r++) { s.rect(0, y, 39, y, 'V'); for (let x = r % 2 ? 4 : 12; x < S; x += 16) s.rect(x, y - 6, x, y - 1, 'V'); }
    s.band(36, 39, 'V').band(36, 36, 'K');
    s.line(39, 9, 30, 0, 'W').line(39, 4, 35, 0, 'W').line(39, 0, 33, 6, 'W').line(36, 0, 35, 5, 'W').line(39, 3, 34, 4, 'W');
    const lid = part().poly([[32, 4], [28, 3], [26, 10], [28, 36], [33, 35], [36, 10]], 'N').outline();
    lid.edge('N', 'A', 'tl', { against: 'K' }).edge('N', 'U', 'br', { against: 'K' });
    lid.rows(29, 15, ['.YY.', 'YYYY', 'YYYY', '.YY.']).px('O', [31, 18], [32, 17], [32, 16], [30, 18], [29, 18], [32, 15], [29, 17]).px('S', [30, 6], [30, 32], [33, 11], [29, 11], [31, 6], [31, 32], [30, 24], [31, 24], [30, 25], [31, 25], [29, 28], [32, 28]).rect(31, 22, 31, 31, 'U');
    const hex = [[10, 2], [20, 2], [25, 10], [21, 36], [9, 36], [5, 10]];
    const box = part().poly(hex, 'N').outline();
    box.poly([[11, 4], [19, 4], [23, 10.4], [19.4, 34], [10.6, 34], [7, 10.4]], 'R').poly([[12, 6], [18, 6], [21, 10.6], [18, 32], [12, 32], [9, 10.6]], 'U');
    box.edge('N', 'A', 'tl', { against: 'K' }).edge('U', 'K', 'tl', { against: 'R' });
    box.rows(11, 12, ['YYY.YYY', 'YKY.YKY', 'YYY.YYY']).px('W', [11, 12], [15, 12]);
    box.px('W', [13, 17], [16, 17]).px('K', [12, 16], [13, 16], [14, 16], [15, 16], [16, 16], [17, 16]);
    const hand = part().rect(4, 20, 8, 21, 'G').rect(4, 23, 8, 24, 'G').rect(5, 26, 8, 27, 'G').outline().px('D', [8, 21], [8, 24], [8, 27], [7, 21], [7, 24], [7, 27], [6, 21], [6, 24], [6, 27], [5, 21]);
    const candle = part().rect(2, 31, 3, 35, 'W').outline().rows(2, 27, ['.O', 'OY', 'OY']).px('K', [2, 30]);
    return s.draw(lid).draw(box).draw(hand).draw(candle);
  }],

  ['crypt', () => {
    const s = scene(S, S, 'B');
    s.circ(6, 6, 3.6, 'W').circ(7.8, 5, 3.1, 'B');
    s.px('W', [14, 2], [30, 4], [36, 9], [24, 1], [2, 14]);
    speckBat(s, 33, 1, 'K');
    for (const [x, h] of [[1, 17], [7, 11], [33, 12], [38, 19]]) s.poly([[x, 33 - h], [x - 4, 33], [x + 4, 33]], 'V');
    ground(s, 33, 'D', 'G', 4);
    const steps = part().rect(4, 34, 35, 36, 'S').rect(6, 31, 33, 33, 'S').outline();
    steps.rect(4, 36, 35, 36, 'V').rect(6, 33, 33, 33, 'V').rect(4, 34, 35, 34, 'W').rect(6, 31, 33, 31, 'W');
    const body = part().rect(8, 15, 31, 30, 'S').outline();
    body.rect(13, 16, 26, 30, 'V').rect(9, 15, 9, 30, 'W').rect(27, 15, 27, 30, 'W').rect(12, 15, 12, 30, 'V').rect(30, 15, 30, 30, 'V');
    body.rect(8, 15, 13, 16, 'S').rect(26, 15, 31, 16, 'S').rect(8, 29, 13, 30, 'S').rect(26, 29, 31, 30, 'S');
    body.rrect(15, 18, 24, 30, 4, 'K').rrect(16, 19, 23, 30, 3, 'G').rect(18, 22, 19, 30, 'Y').px('Y', [17, 26], [17, 27], [17, 28], [17, 29], [17, 30]).px('W', [18, 28], [18, 29], [18, 30]);
    body.rect(21, 20, 23, 30, 'N').px('N', [20, 19], [21, 19]).rect(20, 19, 20, 30, 'K').px('Y', [21, 25]).px('K', [22, 22], [23, 22], [22, 28], [23, 28]).px('A', [21, 20], [21, 21], [21, 23], [21, 24], [21, 26], [21, 27], [21, 29], [21, 30], [22, 20], [23, 20]);
    const roof = part().poly([[19.5, 2], [5, 11], [34, 11]], 'S').rect(6, 11, 33, 14, 'S').outline();
    roof.rect(6, 14, 33, 14, 'V').rect(6, 11, 33, 11, 'K').edge('S', 'W', 'tl', { against: 'K' }).swap('W', 'S', (x, y) => x > 19 || y > 10);
    roof.circ(19.5, 7.5, 1.7, 'V').px('K', [19, 7], [20, 7]).px('V', [10, 13], [14, 13], [18, 13], [22, 13], [26, 13], [30, 13]);
    const ivy = part().px('G', [7, 14], [8, 16], [9, 18], [8, 20], [9, 22], [8, 24], [10, 26], [9, 28], [6, 12], [7, 17], [10, 20], [8, 27], [32, 29], [31, 27], [32, 25]).px('D', [8, 15], [8, 18], [9, 20], [9, 24], [9, 26], [31, 28], [32, 27]);
    s.draw(steps).draw(body).draw(roof).draw(ivy);
    return s.px('G', [17, 31], [18, 32], [22, 31], [19, 34], [21, 35], [16, 35], [23, 34]).rect(19, 31, 20, 32, 'Y');
  }],

  ['skeleton', () => {
    const s = scene(S, S, 'V');
    s.poly([[15, 0], [24, 0], [37, 35], [2, 35]], 'B');
    s.checker(36, 39, 4, 'P', 'U').band(36, 36, 'K');
    const thick = (l, x0, y0, x1, y1) => (Math.abs(x1 - x0) > Math.abs(y1 - y0) ? l.line(x0, y0, x1, y1, 'W').line(x0, y0 + 1, x1, y1 + 1, 'W') : l.line(x0, y0, x1, y1, 'W').line(x0 + 1, y0, x1 + 1, y1, 'W'));
    const b = part();
    thick(b, 15, 20, 10, 22); thick(b, 10, 22, 7, 15); b.circ(7.5, 13.5, 1.6, 'W');
    thick(b, 24, 20, 30, 22); thick(b, 30, 22, 33, 15); b.circ(33.5, 13.5, 1.6, 'W');
    thick(b, 17, 28, 12, 30); thick(b, 12, 30, 11, 33); b.rect(7, 33, 11, 34, 'W');
    thick(b, 22, 28, 27, 30); thick(b, 27, 30, 30, 33); b.rect(30, 33, 35, 34, 'W');
    b.rect(19, 17, 20, 27, 'W').ell(19.5, 22, 5, 3.6, 'W').ell(19.5, 27.5, 3.6, 1.6, 'W');
    b.outline().rect(15, 21, 24, 21, 'K').rect(15, 23, 24, 23, 'K').px('W', [19, 21], [20, 21], [19, 23], [20, 23]).px('S', [23, 20], [24, 22], [23, 24], [22, 25], [22, 28], [11, 34], [10, 34], [35, 34], [34, 34]);
    const head = part().circ(19.5, 10.5, 6.3, 'W').rrect(16, 13, 23, 17, 2, 'W').outline();
    head.shade('W', 'S', { depth: 1 }).rect(16, 9, 17, 11, 'K').rect(22, 9, 23, 11, 'K').px('K', [19, 13], [20, 13], [17, 15], [18, 15], [19, 15], [20, 15], [21, 15], [22, 15], [18, 16], [20, 16], [22, 16]);
    const hat = part().rect(15, 1, 24, 3, 'K').rect(12, 4, 27, 4, 'K').rect(15, 3, 24, 3, 'R').outline();
    const notes = part().rows(3, 5, ['..MM', '..M.', '..M.', 'MMM.', 'MMM.']).rows(33, 24, ['.YYYYY', '.Y...Y', '.Y...Y', 'YY..YY', 'YY..YY']).rows(2, 25, ['..YY', '..Y.', '..Y.', 'YYY.', 'YYY.']).rows(34, 5, ['..M', '..M', 'MMM', 'MMM']);
    return s.draw(notes).draw(b).draw(head).draw(hat);
  }],

  ['graveyard gate', () => {
    const s = scene(S, S, 'D');
    s.circ(27, 9, 6.5, 'Y').px('W', [23, 6], [24, 5], [25, 4]).px('O', [29, 6], [30, 6], [30, 11], [26, 12], [27, 12]);
    s.band(20, 35, 'G').ell(8, 20, 10, 3, 'G').ell(30, 20, 12, 4, 'G');
    for (const [x, y] of [[13, 27], [19, 25], [25, 28]]) s.rrect(x, y, x + 3, y + 6, 1, 'D');
    s.band(34, 39, 'V').poly([[16, 34], [23, 34], [29, 39], [10, 39]], 'A').px('S', [17, 36], [22, 37], [14, 38], [25, 39]);
    const gate = part();
    for (let x = 11; x <= 28; x += 3) { const top = 13 + Math.round(Math.abs(x - 19.5) / 3); gate.rect(x, top, x, 34, 'K').px('K', [x - 1, top + 1], [x + 1, top + 1], [x, top - 1]); }
    gate.rect(10, 20, 29, 20, 'K').rect(10, 31, 29, 31, 'K').rect(19, 15, 20, 34, 'K').arc(19.5, 13, 10.5, 9, 180, 360, 'K').arc(19.5, 14, 10.5, 9, 180, 360, 'K');
    gate.px('Y', [19, 25], [20, 25]);
    const pill = part().rect(3, 11, 9, 35, 'S').rect(2, 9, 10, 11, 'S').rect(30, 11, 36, 35, 'S').rect(29, 9, 37, 11, 'S').outline();
    pill.shade('S', 'V').edge('S', 'W', 'l', { against: 'K' }).px('V', [5, 16], [6, 16], [7, 22], [8, 22], [4, 27], [5, 27], [32, 18], [33, 18], [34, 24], [35, 24], [32, 29], [33, 29]).px('G', [3, 33], [4, 34], [3, 34], [36, 33], [35, 34]);
    const lamp = part().rows(4, 2, ['.KKK.', 'KYYYK', 'KYWYK', 'KYYYK', 'KOOOK', '.KKK.']).rows(31, 2, ['.KKK.', 'KYYYK', 'KYWYK', 'KYYYK', 'KOOOK', '.KKK.']).px('K', [6, 8], [33, 8]);
    return s.draw(gate).draw(pill).draw(lamp);
  }],

  ['werewolf', () => {
    const s = scene(S, S, 'B');
    s.circ(12, 11, 11, 'W').rect(4, 7, 5, 8, 'S').rect(5, 16, 6, 17, 'S').px('S', [3, 12], [4, 12], [15, 19], [9, 20], [7, 3]);
    s.px('W', [30, 2], [36, 10], [26, 3], [38, 17], [2, 27]);
    for (const [x, h] of [[2, 8], [6, 5], [36, 7]]) s.poly([[x, 35 - h], [x - 3, 35], [x + 3, 35]], 'V');
    s.ell(22, 43, 26, 8, 'V').band(38, 39, 'K');
    const tail = part().poly([[29, 30], [36, 28], [39, 31], [37, 35], [30, 35]], 'N').outline().px('A', [36, 29], [37, 30], [38, 31], [37, 31]);
    const back = part().line(29, 23, 34, 26, 'N', 3.4).line(34, 26, 35, 21, 'N', 3.2).circ(35, 19.5, 2, 'N').outline().px('W', [34, 17], [36, 17], [37, 19]);
    const jaw = (x) => Math.round(9 + (x - 9) * 0.45);
    const w = part().ell(24.5, 27, 7, 6.5, 'N').poly([[19, 18], [29, 16], [31, 24], [18, 24]], 'N');
    w.rect(19, 31, 23, 36, 'N').rect(25, 31, 29, 36, 'N').rect(17, 35, 23, 36, 'N').rect(24, 35, 29, 36, 'N');
    w.circ(23, 13, 6.5, 'N').poly([[26, 8], [33, 5], [29, 13]], 'N');
    w.where((x, y) => y >= 2 && y <= 11 && x >= y + 8 && x <= y + 12, 'N');
    w.where((x, y) => x >= 9 && x <= 19 && y >= jaw(x) && y <= jaw(x) + 2, 'N');
    w.where((x, y) => x >= 11 && x <= 19 && w.get(x, y) === null && y > x - 8 && y < jaw(x), 'R');
    w.line(19, 23, 14, 27, 'N', 3.4).line(14, 27, 11, 22, 'N', 3.2).circ(11, 20.5, 2, 'N');
    w.px('N', [30, 15], [31, 17], [32, 19], [31, 21], [17, 19], [16, 21], [19, 16], [18, 17]);
    w.outline().edge('N', 'A', 'l', { against: 'K' });
    w.px('K', [10, 2], [11, 2], [11, 3]).px('W', [11, 4], [11, 5], [12, 5], [11, 8], [11, 9], [12, 9]).px('U', [17, 11], [17, 12], [18, 12], [16, 11]);
    w.px('K', [21, 12], [22, 11], [23, 12]).px('A', [28, 8], [29, 8], [30, 7], [28, 9], [19, 19], [20, 20], [21, 19], [22, 20], [23, 19], [24, 20], [25, 19], [26, 20], [27, 19]);
    w.where((x, y) => w.get(x, y) === 'N' && x >= 18 && x <= 31 && y >= 21 && y <= 29, 'R').where((x, y) => w.get(x, y) === 'R' && y >= 21 && (x % 4 === 1 || y % 4 === 0), 'U');
    w.where((x, y) => 'NA'.includes(w.get(x, y) || '-') && y >= 30 && y <= 33 && x >= 18, 'P').px('P', [19, 34], [21, 34], [22, 34], [26, 34], [28, 34]).px('V', [23, 31], [23, 32], [29, 31], [29, 32], [29, 33], [23, 33]);
    w.px('N', [19, 29], [22, 29], [25, 29], [28, 29], [31, 28]).px('W', [10, 18], [12, 18], [9, 20], [17, 36], [19, 36], [24, 36], [26, 36]);
    return s.draw(tail).draw(back).draw(w);
  }],

  ['haunted house', () => {
    const s = scene(S, S, 'V');
    s.circ(24, 13, 13, 'Y').px('W', [15, 5], [16, 4], [17, 3], [14, 7], [18, 2]).rect(33, 7, 34, 8, 'O').px('O', [35, 14], [36, 14], [34, 19], [29, 3], [30, 3]);
    s.px('W', [2, 3], [1, 16], [38, 2], [38, 27], [3, 25], [37, 30]);
    speckBat(s, 31, 11, 'K'); speckBat(s, 16, 8, 'K');
    s.ell(19.5, 46, 34, 13, 'D').px('G', [3, 36], [4, 35], [9, 37], [33, 36], [34, 35], [30, 38], [6, 38], [36, 38], [11, 35], [29, 36], [2, 38], [34, 38], [12, 37], [27, 37], [37, 36]);
    const tree = part().rect(36, 24, 37, 34, 'K').line(36, 28, 34, 25, 'K').line(34, 25, 34, 22, 'K').line(37, 26, 39, 22, 'K').line(36, 24, 36, 20, 'K').px('K', [33, 24], [35, 19]);
    const h = part().rect(14, 20, 31, 33, 'P').rect(6, 13, 14, 33, 'P').poly([[27, 8], [30, 9], [30, 17], [27, 17]], 'P').outline();
    h.shade('P', 'V', { depth: 2 }).rect(14, 21, 14, 33, 'V');
    h.px('U', [16, 30], [17, 30], [27, 30], [28, 30], [8, 22], [9, 22], [11, 30], [12, 30], [26, 21], [27, 21]).px('K', [12, 14], [11, 15], [11, 16], [29, 29], [28, 28]);
    h.rect(21, 27, 24, 33, 'N').px('K', [21, 27], [24, 27]).px('Y', [23, 30]).rect(20, 27, 20, 33, 'K').rect(25, 27, 25, 33, 'K').rect(21, 26, 24, 26, 'K').rect(24, 28, 24, 33, 'U');
    for (const [x, y] of [[16, 23], [27, 23]]) h.rect(x, y, x + 2, y + 4, 'Y').rect(x, y + 4, x + 2, y + 4, 'O').rect(x + 1, y, x + 1, y + 4, 'K').rect(x, y + 2, x + 2, y + 2, 'K').rect(x - 1, y + 5, x + 3, y + 5, 'K');
    for (const y of [16, 24]) h.rect(9, y, 11, y + 4, 'Y').rect(9, y + 4, 11, y + 4, 'O').rect(10, y + 1, 10, y + 4, 'K').px('K', [9, y], [11, y]);
    const roof = part().poly([[22.5, 9], [12, 20], [33, 20]], 'U').poly([[10, 1], [3.5, 13], [16.5, 13]], 'U').outline();
    roof.shade('U', 'K').circ(22.5, 16, 1.6, 'Y').px('K', [22, 17], [23, 17], [17, 18], [18, 18], [27, 18], [28, 18], [8, 8], [9, 8], [11, 11], [12, 11], [7, 11]);
    const path = part().poly([[21, 34], [24, 34], [29, 39], [14, 39]], 'A').px('S', [19, 36], [24, 37], [17, 38], [26, 39], [22, 35]);
    const stones = part().rrect(30, 33, 33, 37, 1, 'S').outline().px('V', [33, 35], [33, 36]).px('W', [30, 34]);
    for (let x = 0; x < 11; x += 2) stones.rect(x, 32 + (x > 6 ? 1 : 0), x, 36, 'K');
    stones.rect(0, 34, 10, 34, 'K');
    return s.draw(tree).draw(h).draw(roof).draw(path).draw(stones);
  }],

  ['zombie frog', () => {
    const s = scene(S, S, 'P');
    s.circ(29, 9, 9, 'Y').px('W', [22, 4], [23, 3], [24, 2]);
    s.px('W', [3, 3], [9, 1], [2, 13], [16, 1], [37, 21], [1, 20], [5, 8]);
    ground(s, 34, 'V', 'D', 6);
    s.rrect(1, 29, 4, 33, 1, 'S').px('V', [4, 30], [4, 31], [4, 32], [4, 33]).rrect(36, 30, 38, 33, 1, 'S').px('V', [38, 31], [38, 32], [38, 33]);
    const arms = part().line(10, 26, 4, 23, 'G', 3.4).line(29, 26, 35, 23, 'G', 3.4).rect(2, 23, 5, 26, 'G').rect(34, 23, 37, 26, 'G');
    arms.px('G', [2, 27], [2, 28], [4, 27], [4, 28], [5, 27], [35, 27], [35, 28], [37, 27], [37, 28], [34, 27]).outline();
    arms.shade('G', 'D');
    const body = part().ell(19.5, 29, 8.5, 6.5, 'G').rect(11, 34, 16, 36, 'G').rect(23, 34, 28, 36, 'G').rect(9, 36, 16, 37, 'G').rect(23, 36, 30, 37, 'G').outline();
    body.shade('G', 'D').ell(19.5, 30, 5, 4.5, 'A').rect(11, 24, 28, 26, 'U').px('U', [12, 27], [14, 27], [15, 28], [24, 27], [26, 27], [27, 28]).px('K', [12, 37], [14, 37], [25, 37], [27, 37]).px('K', [21, 30], [22, 31], [23, 32], [23, 30], [21, 32]);
    const head = part().ell(19.5, 16, 13, 8.5, 'G').circ(12, 8.5, 5, 'G').circ(27, 8.5, 5, 'G').outline();
    head.shade('G', 'D', { depth: 2 });
    head.circ(12, 8.5, 3.6, 'W').circ(27, 8.5, 3.6, 'Y').rect(11, 8, 13, 10, 'K').px('W', [11, 8]).px('K', [28, 9], [27, 9]).rect(24, 5, 30, 7, 'D').rect(24, 8, 30, 8, 'K');
    head.rect(9, 19, 30, 19, 'K').px('K', [8, 18], [31, 18]).rect(22, 20, 25, 24, 'M').px('R', [25, 21], [25, 22], [25, 23], [24, 24], [23, 24], [22, 20], [23, 20], [24, 20], [25, 20]).px('W', [13, 20], [14, 20], [17, 20]);
    head.px('K', [17, 10], [18, 11], [19, 12], [20, 13], [21, 14], [19, 10], [17, 12], [21, 12], [19, 14]).px('D', [29, 14], [30, 15], [28, 16]);
    head.rect(9, 14, 12, 15, 'A').px('U', [10, 14], [11, 15]);
    return s.draw(arms).draw(body).draw(head);
  }],
];
