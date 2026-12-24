// Tonkatsu: Left on the plate, second half: things about the kitchen. 40 x 40.
// Warm and funny: pots, pans and home-style dishes, and one hopeful cutlet.
// Tonkatsu always comes from corner-kit.mjs, so it is the same creature throughout.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './corner-kit.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the pictures -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A crescent of shadow on the bottom right of a round thing: the `base` cells
// outside the same ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Tile joints of colour c, w by h tiles, alternate rows shifted, between two rows.
const tiles = (l, c, w, h, y0, y1, shift = w / 2) => l.where((x, y) => {
  if (y < y0 || y > y1) return false;
  const row = Math.floor((y - y0) / h);
  return (y - y0) % h === h - 1 || (x + (row % 2 ? shift : 0)) % w === w - 1;
}, c);

// A wisp of steam, two pixels wide, rising from (x, y) for n rows.
const steam = (l, x, y, n, c = 'W', phase = 0) => {
  for (let i = 0; i < n; i++) { const dx = Math.round(Math.sin((i + phase) * 0.75) * 1.4); l.px(c, [x + dx, y - i], [x + dx + 1, y - i]); }
  return l;
};

// Gingham: two checks and the half-tone where they cross.
const gingham = (l, n, full, half, none, test) => l.where((x, y) => test(x, y) && (Math.floor(x / n) + Math.floor(y / n)) % 2 !== 0, half)
  .where((x, y) => test(x, y) && Math.floor(x / n) % 2 === 0 && Math.floor(y / n) % 2 === 0, full)
  .where((x, y) => test(x, y) && Math.floor(x / n) % 2 !== 0 && Math.floor(y / n) % 2 !== 0, none);

export const pictures = [
  ['mustard pot', () => {
    const s = scene(S, S, 'G');
    tiles(s, 'D', 10, 6, 0, 27);
    s.band(28, 28, 'K').band(29, 39, 'N').band(29, 29, 'A').rect(0, 34, 5, 34, 'K').rect(34, 36, 39, 36, 'K');
    const spoon = part();
    capsule(spoon, 25, 14, 33, 4, 1.3, 'S').circ(33.5, 3.8, 2.6, 'S').outline().shade('S', 'V').line(26, 11, 31, 5, 'W').px('W', [33, 2], [32, 3]);
    // the mustard, heaped up to a curl
    const dollop = part().ell(18.5, 14.5, 11.5, 4, 'Y').ell(18, 10.5, 7.5, 4, 'Y').ell(17.5, 6.5, 4, 3, 'Y').rect(17, 3, 19, 5, 'Y').px('Y', [19, 2], [20, 2], [20, 3]).outline();
    dollop.shade('Y', 'O', { depth: 2 }).curve([11, 11], [19, 15], [25, 9], 'O').curve([14, 7], [18, 10], [21, 6], 'O').px('W', [15, 5], [15, 6], [16, 5], [12, 9], [13, 9], [9, 13], [10, 12]);
    const pot = part().rrect(5, 18, 32, 36, 6, 'W').rect(5, 18, 32, 26, 'W').outline();
    pot.shade('W', 'S', { depth: 3 }).rect(5, 21, 32, 21, 'B').rect(6, 31, 31, 32, 'B').rect(29, 31, 31, 32, 'V').rect(30, 21, 32, 21, 'V');
    pot.rows(18, 22, ['...YY...', '.Y.YY.Y.', '.YYOOYY.', '...OO...', '..YYYY..', 'DD.DD.DD', '.DDDDDD.', '...DD...', '...DD...']);
    const rim = part().rrect(3, 15, 34, 18, 1, 'W').outline().shade('W', 'S').rect(5, 15, 30, 15, 'W');
    s.draw(spoon).draw(pot).draw(dollop).draw(rim);
    // it has run over the edge
    return s.rows(8, 14, [
      'YYYYYYYYYYY',
      'KYYYYYYYYYK',
      'KYWYYOYYOK.',
      'KYWYYOKKK..',
      'KYYYYOK....',
      'KYYYYOK....',
      'KYYYYOK....',
      'KYYYYOK....',
      'KYYYOOK....',
      '.KOOOK.....',
      '..KKK......']);
  }],

  ['noodle stall at dusk', () => {
    const s = scene(S, S, 'P');
    s.band(0, 6, 'V').where((x, y) => y === 7 && x % 8 < 5, 'V').band(17, 23, 'M').where((x, y) => y === 16 && (x + 3) % 9 < 5, 'M').band(24, 32, 'O').where((x, y) => y === 23 && x % 8 < 4, 'O');
    s.px('W', [2, 2], [37, 3], [1, 11], [38, 12]).band(33, 33, 'K').band(34, 39, 'V').rect(4, 38, 35, 38, 'P');
    const l = part().rect(8, 9, 31, 35, 'N').outline();
    l.rect(10, 10, 29, 24, 'Y').rect(8, 10, 8, 24, 'A').rect(10, 11, 10, 24, 'K').rect(29, 11, 29, 24, 'K');
    l.rect(8, 28, 31, 35, 'A').rect(8, 28, 31, 28, 'N').rect(30, 28, 31, 35, 'N');
    const top = part().rect(5, 24, 34, 25, 'A').rect(5, 26, 34, 26, 'N').outline();
    const roof = part().poly([[8, 2], [31, 2], [37, 8], [2, 8]], 'R').outline();
    roof.where((x, y) => roof.get(x, y) === 'R' && Math.floor((x - 19.5) / (0.76 + (y - 2) * 0.055) / 4 + 100.5) % 2 === 1, 'W').shade('R', 'U', { sides: 'b' });
    // short split curtains under the roof
    const noren = part();
    for (const x of [11, 16, 21, 26]) noren.rect(x, 10, x + 2, 13, 'B').rect(x + 3, 10, x + 3, 12, 'K').rect(x, 14, x + 2, 14, 'K');
    noren.rect(29, 10, 29, 13, 'K');
    const lantern = (x, y) => {
      const p = part().ell(x, y, 3.3, 4.3, 'R').rect(x - 1, y - 5, x + 1, y + 5, 'O').ell(x, y, 3.3, 4.3, 'R').outline();
      return p.edge('R', 'U', 'br', { against: 'K' }).rect(x, y - 7, x, y - 6, 'K').px('Y', [x - 1, y - 2], [x, y - 2], [x - 1, y - 1], [x, y - 1], [x - 1, y + 1], [x, y + 1], [x + 1, y + 1]).px('W', [x - 2, y - 1]);
    };
    const bowl = part().rect(15, 19, 24, 20, 'W').rect(16, 21, 23, 22, 'W').rect(18, 23, 21, 23, 'W').outline().rect(16, 21, 23, 21, 'B').rect(16, 18, 23, 18, 'O').line(24, 18, 27, 15, 'N').line(25, 19, 28, 16, 'N');
    const stool = (x) => part().rect(x - 2, 31, x + 2, 32, 'R').px('N', [x - 2, 33], [x - 2, 34], [x - 2, 35], [x - 2, 36], [x + 2, 33], [x + 2, 34], [x + 2, 35], [x + 2, 36]).outline().px('A', [x - 1, 35], [x, 35], [x + 1, 35], [x - 1, 34], [x, 34], [x + 1, 34]).rect(x - 2, 32, x + 2, 32, 'U');
    s.draw(l).draw(noren).draw(roof).draw(bowl).draw(top);
    s.px('W', [17, 17], [18, 17], [18, 16], [19, 16], [17, 15], [18, 15], [22, 17], [23, 17], [23, 16], [24, 16], [22, 15], [23, 15]);
    return s.draw(lantern(4, 16)).draw(lantern(35, 16)).draw(stool(12)).draw(stool(20)).draw(stool(28));
  }],

  ['tonkatsu in a frying pan bath', () => {
    const s = scene(S, S, 'B');
    tiles(s, 'C', 8, 8, 0, 33, 0);
    s.band(34, 34, 'K').band(35, 39, 'A').rect(30, 37, 37, 37, 'N').rect(1, 39, 12, 39, 'N').rect(24, 39, 34, 39, 'N');
    const handle = part();
    capsule(handle, 30, 29, 37, 19, 2, 'N').outline().shade('N', 'U').line(33, 23, 36, 18, 'A').px('K', [37, 20], [38, 19]);
    const pan = part().ell(16.5, 27, 15.6, 6, 'S').poly([[1, 28], [32, 28], [28, 37], [5, 37]], 'S').outline();
    pan.swap('S', 'V', (x, y) => y > 28 && (x + (y - 28) * 0.5 > 28 || y > 35)).rect(4, 32, 4, 34, 'W').rect(3, 30, 3, 31, 'W');
    pan.ell(16.5, 27, 14, 4.6, 'K');
    s.draw(handle).draw(pan).draw(big('tonkatsu', { mood: 'happy', arms: 'none' }), 2, 3);
    // suds heaped along the front
    const suds = part();
    for (const [x, y, r] of [[4, 28, 2.4], [8, 28.5, 3], [13, 29.5, 2.7], [18, 29.8, 2.9], [22.5, 29.4, 2.8], [27, 28, 3.3], [30.5, 26.5, 2.2]]) suds.circ(x, y, r, 'W');
    suds.outline().shade('W', 'S').px('S', [16, 29], [15, 30], [25, 27], [24, 28], [29, 25], [20, 30]);
    s.draw(suds);
    const duck = part().ell(8, 27, 5, 3, 'Y').circ(6, 22, 2.7, 'Y').px('Y', [13, 24], [13, 25], [12, 25], [12, 24]).px('O', [2, 23], [2, 24], [3, 23], [3, 24], [1, 23]).outline();
    s.draw(duck.shade('Y', 'O').px('K', [5, 21]).px('W', [6, 19], [5, 19]).px('O', [8, 27], [9, 27], [10, 26]));
    const cap = part().circ(13, 4.5, 2.2, 'W').circ(17, 3.4, 2.8, 'W').circ(20.5, 4.8, 2, 'W').outline().shade('W', 'S');
    s.draw(cap);
    // bubbles drifting up
    for (const [x, y] of [[33, 9], [28, 1]]) s.rows(x, y, ['.WWW.', 'WW..W', 'W...W', 'W...W', '.WWW.']);
    return s.rows(1, 4, ['.WW.', 'W..W', 'W..W', '.WW.']);
  }],

  ['potato masher', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 8, 5, { x0: 1, y0: 2 }).band(33, 33, 'K').band(34, 39, 'D');
    s.where((x, y) => y > 33 && x % 6 < 2, 'G');
    const mash = part().ell(19.5, 29, 17, 7, 'W').ell(19, 23, 14.5, 6, 'W').circ(7.5, 25, 5, 'W').circ(32, 24, 5, 'W').circ(27, 17, 5, 'W').circ(13, 18, 5, 'W').circ(19.5, 16, 5, 'W').outline();
    mash.shade('W', 'A', { depth: 2 }).curve([4, 24], [6, 27], [9, 25], 'A').curve([10, 17], [13, 20], [16, 17], 'A').curve([20, 16], [23, 19], [26, 16], 'A').curve([32, 27], [34, 28], [36, 26], 'A');
    const bowl = part().poly([[3, 32], [36, 32], [30, 38], [9, 38]], 'B').rrect(2, 30, 37, 32, 1, 'B').outline();
    bowl.shade('B', 'V', { depth: 2 }).rect(4, 31, 14, 31, 'W').px('W', [8, 34], [9, 35]);
    // masher: red handle, a bent wire neck and a wavy wire foot sunk in the mash
    const neck = part().rect(18, 5, 20, 9, 'S').line(17, 10, 12, 15, 'S', 2).line(21, 10, 26, 15, 'S', 2).rect(11, 15, 12, 21, 'S').rect(26, 15, 27, 21, 'S').outline();
    neck.rect(18, 6, 18, 9, 'W').rect(20, 6, 20, 9, 'V');
    const foot = part();
    for (let i = 0; i < 6; i++) { const x = 6 + i * 5; foot.rect(x, 21, x + 1, 27, 'S'); if (i < 5) foot.rect(x, i % 2 ? 26 : 21, x + 6, i % 2 ? 27 : 22, 'S'); }
    foot.outline().px('W', [6, 22], [7, 21], [8, 21], [9, 21], [16, 21], [17, 21], [18, 21], [26, 21], [27, 21], [28, 21]).shade('S', 'V', { sides: 'b' });
    const grip = part().rrect(8, 1, 30, 5, 2, 'R').outline().shade('R', 'U').rect(10, 2, 19, 2, 'M');
    const butter = part().poly([[31, 13], [37, 15], [35, 19], [28, 17]], 'Y').outline().shade('Y', 'O').px('W', [32, 14], [31, 15], [33, 15]);
    s.draw(mash).draw(neck).draw(foot).draw(grip).draw(butter);
    s.rect(34, 20, 35, 24, 'Y').px('Y', [34, 25], [36, 21]).px('O', [35, 25], [36, 22], [35, 24], [36, 20]);
    return s.draw(bowl);
  }],

  ['kitchen scales', () => {
    const s = scene(S, S, 'A');
    s.stripes('W', 10, 4, { lean: 0 }).band(33, 33, 'K').band(34, 39, 'N').rect(0, 34, 39, 34, 'A').rect(1, 37, 6, 37, 'K').rect(33, 37, 38, 37, 'K');
    const body = part().poly([[10, 21], [29, 21], [33, 35], [6, 35]], 'C').rect(4, 34, 35, 35, 'C').rect(16, 18, 23, 21, 'C').rect(6, 36, 10, 37, 'R').rect(29, 36, 33, 37, 'R').outline();
    body.shade('C', 'B', { depth: 2 }).px('W', [10, 23], [10, 24], [9, 25], [9, 26], [9, 27]);
    const dial = part().circ(19.5, 27.5, 6.3, 'W').outline().shade('W', 'S');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; dial.set(Math.round(19.5 + Math.sin(a) * 4.9), Math.round(27.5 - Math.cos(a) * 4.9), 'K'); }
    dial.line(20, 28, 23, 24, 'R').line(20, 27, 23, 23, 'R').rect(19, 27, 20, 28, 'K').px('R', [18, 29]);
    const pan = part().poly([[2, 14], [37, 14], [30, 18], [9, 18]], 'Y').outline().shade('Y', 'O').rect(5, 14, 16, 14, 'W');
    // a fat green pear
    const pear = part().ell(19.5, 10.5, 7, 5.3, 'G').ell(19.5, 5, 3, 3.6, 'G').rect(16, 6, 23, 7, 'G').outline();
    pear.edge('G', 'D', 'r', { depth: 2 }).px('W', [15, 8], [14, 9], [14, 10], [18, 3], [18, 4]);
    pear.rect(19, 0, 20, 1, 'N');
    const leaf = part().ell(26, 3, 3.2, 1.6, 'G').outline().px('D', [27, 4], [28, 3], [26, 4], [25, 3], [26, 3]).px('K', [21, 1], [22, 2]);
    return s.draw(leaf).draw(pear).draw(body).draw(pan).draw(dial);
  }],

  ['tonkatsu hugs the sauce bottle', () => {
    const s = scene(S, S, 'C');
    s.px('W', [2, 3], [9, 8], [19, 1], [22, 11], [1, 14], [38, 9], [37, 2], [6, 1], [15, 9], [38, 30]).band(33, 33, 'K').band(34, 39, 'D').where((x, y) => y > 34 && Math.floor(x / 3) % 2 === 0 && y % 4 < 2, 'G');
    // a tall bottle of brown sauce, with a plain heart for a label
    const b = part().rrect(25, 14, 36, 36, 2, 'N').rect(28, 7, 33, 14, 'N').rect(27, 11, 34, 14, 'N').outline();
    b.shade('N', 'U', { depth: 2 }).rect(28, 9, 28, 12, 'A').px('A', [26, 15], [27, 14]).rect(26, 29, 26, 34, 'A');
    b.rect(25, 18, 36, 27, 'W').rect(35, 18, 36, 27, 'S').rect(24, 17, 37, 17, 'K').rect(24, 28, 37, 28, 'K').heart(30.5, 20, 6, 'R');
    const cap = part().rrect(27, 1, 34, 6, 1, 'R').outline().shade('R', 'U').rect(29, 2, 29, 5, 'U').rect(31, 2, 31, 5, 'U').rect(28, 2, 28, 4, 'W');
    s.draw(big('tonkatsu', { mood: 'happy', arms: 'none' }), 0, 11).draw(b).draw(cap);
    // both arms round it
    const arm = part();
    capsule(arm, 21, 33, 31, 31, 2.6, 'O').outline().shade('O', 'N').px('Y', [29, 29], [30, 29]).rect(19, 31, 21, 34, 'O').px('O', [18, 32], [18, 33], [19, 30], [20, 30]);
    const paw = part().ell(37.5, 25, 2.2, 2.6, 'O').outline().shade('O', 'N');
    s.draw(arm).draw(paw);
    return s.rows(20, 5, ['M.M', 'MMM', '.M.']).rows(12, 3, ['MM.MM', 'MMMMM', '.MMM.', '..M..']).rows(4, 7, ['M.M', 'MMM', '.M.']);
  }],

  ['sizzling hot plate', () => {
    const s = scene(S, S, 'D');
    s.where((x, y) => y < 27 && ((x + y) % 10 === 0 || (x - y + 100) % 10 === 0), 'G');
    s.band(28, 28, 'K').band(29, 39, 'O').rect(0, 29, 39, 29, 'Y');
    const board = part().rrect(1, 29, 38, 37, 4, 'N').outline().shade('N', 'U', { depth: 2 }).rect(6, 36, 20, 36, 'A');
    const plate = part().ell(19.5, 25.5, 18.4, 8.4, 'V').outline();
    plate.ell(19.5, 24.3, 16.8, 6.8, 'K').arc(19.5, 25.3, 17.6, 7.4, 60, 175, 'S');
    s.draw(board).draw(plate);
    const dumpling = (x, y) => {
      const p = part().ell(x, y, 6.4, 5.4, 'W').rect(0, y + 3, 39, y + 9, '.').rect(x - 6, y + 1, x + 6, y + 2, 'W').outline();
      p.rect(x - 5, y + 2, x + 5, y + 2, 'N').px('A', [x - 6, y + 2], [x + 6, y + 2]).edge('W', 'A', 'r', { depth: 2, against: 'K' });
      for (const [dx, h] of [[-4, 1], [-2, 2], [0, 2], [2, 2], [4, 1]]) p.rect(x + dx, y - 4 + (Math.abs(dx) === 4 ? 2 : 0), x + dx, y - 4 + h + (Math.abs(dx) === 4 ? 2 : 0), 'N');
      return p;
    };
    s.draw(dumpling(13, 17)).draw(dumpling(27, 17)).draw(dumpling(8, 22)).draw(dumpling(32, 22)).draw(dumpling(20, 25));
    s.px('G', [10, 27], [11, 27], [29, 27], [30, 28], [31, 27], [12, 29], [25, 30], [17, 30], [8, 26]);
    for (const [x, y] of [[1, 15], [38, 15], [20, 12]]) s.twinkle(x, y, 'Y');
    s.px('R', [4, 12], [35, 11], [3, 13], [36, 12], [23, 13], [17, 13], [5, 14], [34, 13]);
    for (const [x, n, p] of [[8, 8, 0], [19, 8, 3], [30, 8, 1]]) steam(s, x, 9, n, 'W', p);
    return s;
  }],

  ['egg-shaped timer', () => {
    const s = scene(S, S, 'Y');
    tiles(s, 'O', 8, 8, 0, 30, 0);
    s.band(31, 31, 'K').band(32, 39, 'B').rect(0, 32, 39, 32, 'C').rect(30, 36, 37, 36, 'V').rect(0, 37, 3, 37, 'V');
    // pan on the boil behind
    const pan = part().rect(22, 15, 38, 30, 'G').outline().shade('G', 'D', { depth: 3 }).rect(22, 17, 38, 17, 'D').rect(28, 20, 29, 27, 'C');
    const lid = part().rrect(20, 12, 39, 14, 1, 'S').outline().shade('S', 'V').rect(27, 12, 34, 12, 'W');
    const bub = part().circ(26, 10, 2.4, 'W').circ(31, 9, 3, 'W').circ(36, 10, 2.4, 'W').outline().shade('W', 'C');
    s.draw(pan).draw(bub).draw(lid);
    steam(s, 28, 5, 5, 'W', 0); steam(s, 35, 5, 5, 'W', 3);
    // the timer: a fat egg that turns at the waist
    const inEgg = (x, y) => ((x - 14.5) / 12.6) ** 2 + ((y - 23) / (y < 23 ? 19.5 : 14.5)) ** 2 <= 1;
    const egg = part().where(inEgg, 'W').outline();
    egg.swap('W', 'S', (x, y) => !inEgg(x + 2.4, y + 1.6));
    // the dial: a red belt with a mark for every few minutes, and a pointer
    egg.where((x, y) => inEgg(x, y) && y > 22 && y < 29, 'R').where((x, y) => egg.get(x, y) === 'R' && x > 23, 'U').where((x, y) => (inEgg(x, y)) && (y === 22 || y === 29), 'K');
    for (let x = 4, i = 0; x < 26; x += 3, i++) egg.rect(x, 25, x, i % 2 ? 26 : 28, 'W');
    egg.rows(10, 20, ['....Y....', '...YYY...', '..YYYYY..', '.KKYYYKK.', '...KYK...', '....K....']);
    egg.rect(6, 11, 7, 14, 'W').face(14, 15, { gap: 8, eyes: 'tall', blush: null }).rect(7, 16, 9, 16, 'R').rect(19, 16, 21, 16, 'R');
    s.draw(egg);
    // ding!
    return s.line(1, 14, 0, 13, 'K').line(3, 9, 1, 7, 'K').line(7, 4, 6, 2, 'K').line(22, 4, 23, 2, 'K').line(15, 1, 15, 0, 'K');
  }],

  ['fridge at midnight', () => {
    const s = scene(S, S, 'V');
    s.where((x, y) => y < 33 && x % 6 === 5, 'K').band(33, 39, 'K').where((x, y) => y > 33 && (Math.floor((x + (y - 33)) / 6) + Math.floor((y - 33) / 3)) % 2 === 0, 'V');
    const f = part().rrect(2, 1, 25, 34, 2, 'S').outline().rect(4, 3, 23, 32, 'K').rect(5, 4, 22, 31, 'Y');
    f.rect(5, 4, 5, 31, 'O').rect(22, 4, 22, 31, 'O').rect(8, 4, 19, 4, 'W').rect(3, 3, 3, 31, 'W');
    for (const y of [12, 21]) f.rect(5, y, 22, y, 'W').rect(5, y + 1, 22, y + 1, 'S');
    const door = part().poly([[27, 2], [37, 5], [37, 37], [27, 34]], 'W').outline();
    door.edge('W', 'S', 'r', { depth: 2 }).poly([[28, 5], [34, 7], [34, 33], [28, 31]], 'S');
    for (const y of [12, 21, 30]) door.line(28, y, 34, y + 2, 'K').line(28, y - 1, 34, y + 1, 'C').line(28, y - 2, 34, y, 'C');
    door.rect(29, 6, 30, 9, 'R').rect(29, 5, 30, 5, 'W').rect(32, 8, 33, 11, 'G').rect(32, 7, 33, 7, 'W').rect(29, 15, 30, 18, 'O').rect(32, 14, 33, 20, 'U').rect(32, 14, 33, 14, 'W').rect(30, 25, 32, 28, 'M').rect(30, 24, 32, 24, 'W');
    s.draw(f).draw(door);
    // food on the shelves
    const milk = part().poly([[7, 5], [9, 5], [11, 7], [11, 11], [6, 11], [6, 7]], 'W').outline().rect(6, 9, 11, 10, 'C');
    const melon = part().circ(18, 9, 3.3, 'G').outline().px('D', [17, 6], [17, 7], [16, 8], [16, 9], [16, 10], [19, 7], [20, 8], [20, 9], [20, 10], [19, 6], [19, 11]).rect(14, 12, 22, 13, '.');
    const cake = part().rect(7, 17, 13, 20, 'M').rect(9, 15, 11, 16, 'R').outline().rect(7, 19, 13, 19, 'W').rect(7, 20, 13, 20, 'U');
    const cheese = part().poly([[16, 20], [21, 20], [21, 16]], 'O').outline().px('R', [20, 19], [18, 20]);
    s.draw(milk).draw(melon).draw(cake).draw(cheese);
    // light spilling over the floor, and somebody up late
    s.poly([[4, 36], [23, 36], [27, 39], [0, 39]], 'Y');
    return stand(s, mid('tonkatsu', { mood: 'calm' }), 13, 37);
  }],

  ['rolling pin and dough', () => {
    const s = scene(S, S, 'C');
    tiles(s, 'W', 8, 8, 0, 39, 0);
    // the dough, rolled out
    const d = part().ell(19.5, 23, 18, 14.6, 'A').ell(13, 22, 11.5, 13, 'A').ell(28, 26, 10, 11, 'A').outline().shade('A', 'O', { depth: 2 });
    const star = (l, x, y, c) => l.rows(x - 7, y - 7, [
      '.......#.......', '......###......', '......###......', '.....#####.....', '.....#####.....', '###############', '.#############.', '..###########..',
      '...#########...', '...#########...', '..###########..', '..####...####..', '.###.......###.', '.#...........#.'].map((r) => r.replaceAll('#', c)));
    // a star already cut away
    const hole = part().star(9, 27, 5.8, 'C', 0.55).outline('N').light('C', 'B', { sides: 't' });
    s.draw(d).draw(hole);
    // a tin cutter standing in the dough: a star-shaped wall
    const wall = part();
    star(wall, 26, 28, 'V'); star(wall, 26, 27, 'V'); star(wall, 26, 26, 'S');
    wall.outline().light('S', 'W');
    const small = part().star(26, 26.4, 3.9, 'A', 0.6).outline();
    s.draw(wall).draw(small);
    // the pin, lying across the top
    const grip = part().rrect(1, 7, 7, 10, 1, 'R').rrect(32, 7, 38, 10, 1, 'R').outline().shade('R', 'U').px('W', [2, 7], [3, 7], [34, 7], [35, 7]);
    const pin = part().rrect(7, 3, 32, 13, 2, 'N').outline();
    pin.edge('N', 'U', 'b', { depth: 3 }).rect(9, 5, 27, 5, 'A').rect(9, 6, 14, 6, 'A').rect(29, 5, 30, 5, 'A').rect(17, 9, 25, 9, 'K').rect(11, 8, 13, 8, 'K');
    s.draw(grip).draw(pin);
    // flour
    for (const [x, y] of [[4, 21], [14, 18], [32, 18], [34, 26], [15, 33], [20, 17], [3, 33], [35, 32], [17, 25], [8, 17]]) s.px('W', [x, y], [x + 1, y]);
    return s;
  }],

  ['omelette with a flag', () => {
    const s = scene(S, S, 'P');
    s.dots('W', 8, 6, { x0: 3, y0: 2 }).band(28, 28, 'K').band(29, 39, 'N').rect(0, 29, 39, 29, 'A').rect(0, 38, 7, 38, 'K').rect(33, 38, 39, 38, 'K');
    const plate = part().ell(19.5, 30.5, 18.4, 6.4, 'C').outline();
    plate.shade('C', 'B', { depth: 2 });
    // rice peeping from under the omelette
    const rice = part();
    for (const [x, y] of [[5, 26], [7, 28], [11, 30], [16, 31], [21, 31.4], [26, 31], [30, 29.5], [33, 27], [34, 26]]) rice.circ(x, y, 2.5, 'W');
    rice.outline().shade('W', 'S').px('S', [9, 31], [14, 32], [19, 33], [24, 33], [28, 31]);
    const omelette = part().ell(19.5, 20, 15.6, 9.4, 'Y').outline();
    crescent(omelette, 'Y', 'O', 19.5, 20, 15.6, 9.4, 2.4);
    omelette.curve([7, 23], [11, 27], [17, 27], 'O').curve([23, 25], [28, 25], [31, 22], 'O').px('W', [8, 15], [9, 14], [10, 13], [11, 13], [7, 16], [8, 16]);
    // a heart in red sauce
    omelette.draw(part().heart(16.5, 15, 10, 'R').shade('R', 'U').px('W', [13, 17], [14, 17], [13, 18]));
    const flag = part().rect(26, 1, 26, 15, 'A').poly([[27, 1], [38, 5.5], [27, 10]], 'R').outline();
    flag.shade('R', 'U').circ(30, 5.5, 1.6, 'W').px('S', [26, 15], [26, 14]);
    s.draw(plate).draw(rice).draw(omelette).draw(flag);
    // a tomato and a sprig of greens on the side
    const tom = part().circ(34, 31.5, 3, 'R').outline().shade('R', 'U').px('W', [33, 30]).px('G', [34, 28], [35, 29], [33, 29], [34, 29]);
    const green = part().circ(4, 31, 2.2, 'G').circ(7.5, 32, 2.4, 'G').circ(5.5, 29, 2.2, 'G').outline().px('K', [6, 31], [4, 30], [8, 33]);
    return s.draw(tom).draw(green);
  }],

  ['tonkatsu and the napkin blanket', () => {
    const s = scene(S, S, 'V');
    // a window with the moon in it
    s.where((x, y) => y < 27 && y % 6 === 5, 'K').where((x, y) => y < 27 && y % 6 !== 5 && (x + (Math.floor(y / 6) % 2) * 5) % 10 === 9, 'K');
    const win = part().rect(24, 1, 37, 12, 'B').outline('N').rect(24, 1, 37, 1, 'N');
    win.circ(33, 6, 3.3, 'Y').circ(31.4, 5, 2.8, 'B').px('W', [26, 4], [28, 9], [35, 11], [25, 11]);
    s.draw(win);
    s.band(29, 29, 'K').band(30, 39, 'N');
    // a lettuce leaf for a pillow
    const leaf = part();
    for (const [x, y, r] of [[6, 25, 4], [4, 19, 3.4], [6, 13, 4], [12, 8.5, 4], [19, 7, 3.8], [26, 8.5, 4], [32, 13, 4], [35, 19, 3.4], [34, 25, 4]]) leaf.circ(x, y, r, 'G');
    leaf.ell(20, 19, 14, 11, 'G').outline().shade('G', 'D');
    s.draw(leaf).draw(big('tonkatsu', { mood: 'asleep' }), 5, 9);
    // the checked napkin, tucked right up to his chin
    const n = part(), top = (x) => 26 + Math.round(Math.max(0, Math.abs(x - 19.5) - 11) ** 2 * 0.1);
    const inside = (x, y) => x > 1 && x < 38 && y >= top(x) && y < 37 + (Math.floor((x + 1) / 5) % 2);
    n.where(inside, 'W');
    gingham(n, 3, 'R', 'M', 'W', inside);
    n.outline().where((x, y) => inside(x, y) && y === top(x) + 1, 'W').where((x, y) => inside(x, y) && y === top(x), 'W').where((x, y) => inside(x, y) && y === top(x) + 2, 'S');
    n.where((x, y) => inside(x, y) && !inside(x, y + 1), 'U').where((x, y) => inside(x, y) && x === 37, 'U');
    s.draw(n);
    return s;
  }],

  ['spice rack', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => (x + 2) % 8 < 2 && y % 4 < 2, 'W');
    // the rack: a wooden frame with a heart cut in the top
    const r = part().rect(1, 6, 38, 38, 'N').ell(19.5, 6, 11, 5, 'N').outline();
    r.rect(3, 9, 36, 20, 'K').rect(3, 25, 36, 36, 'K').shade('N', 'U', { sides: 'r' }).rect(1, 6, 1, 37, 'A').rect(3, 21, 36, 21, 'A').rect(3, 37, 36, 37, 'A').rect(10, 6, 28, 6, 'N').heart(19.5, 2.5, 5, 'R');
    s.draw(r);
    const jar = (x, y, c, lo, cork, look) => {
      const p = part().rrect(x, y + 3, x + 6, y + 10, 1, c).rect(x + 1, y, x + 5, y + 1, cork).rect(x + 1, y + 2, x + 5, y + 2, 'W').outline();
      p.rect(x + 1, y + 2, x + 5, y + 2, 'S').rect(x, y + 3, x + 6, y + 3, 'W').rect(x + 6, y + 4, x + 6, y + 9, lo).rect(x + 1, y + 10, x + 5, y + 10, lo).rect(x, y + 4, x, y + 7, 'W');
      p.rect(x + 1, y + 1, x + 5, y + 1, 'N').rect(x + 5, y, x + 5, y, 'N');
      if (look === 'label') p.rect(x + 1, y + 5, x + 5, y + 8, 'W').px(lo, [x + 2, y + 7], [x + 3, y + 6], [x + 4, y + 7]).px('G', [x + 3, y + 7]);
      if (look === 'bits') p.px(lo, [x + 2, y + 5], [x + 4, y + 6], [x + 2, y + 8], [x + 4, y + 9], [x + 3, y + 7]);
      if (look === 'wave') p.rect(x, y + 4, x + 6, y + 4, 'W').px('W', [x + 1, y + 5], [x + 2, y + 5], [x + 5, y + 5]);
      return p;
    };
    [['R', 'U', 'label'], ['Y', 'O', 'bits'], ['G', 'D', 'wave'], ['O', 'R', 'label']].forEach(([c, lo, k], i) => s.draw(jar(4 + i * 8 + (i > 1 ? 1 : 0), 10, c, lo, 'A', k)));
    [['G', 'D', 'bits'], ['O', 'R', 'wave'], ['R', 'U', 'bits'], ['Y', 'O', 'label']].forEach(([c, lo, k], i) => s.draw(jar(4 + i * 8 + (i > 1 ? 1 : 0), 26, c, lo, 'A', k)));
    return s;
  }],

  ['steamer baskets', () => {
    const s = scene(S, S, 'R');
    s.where((x, y) => y < 32 && Math.abs(Math.hypot((x % 10) - 4.5, (y % 8) - 8) - 4.5) < 0.6, 'U');
    s.band(32, 32, 'K').band(33, 39, 'D').rect(0, 33, 39, 33, 'G').rect(1, 37, 5, 37, 'G').rect(33, 36, 38, 36, 'G');
    const basket = (y) => {
      const b = part().rrect(4, y, 34, y + 8, 1, 'A').outline();
      for (let x = 7; x < 34; x += 4) b.rect(x, y + 3, x, y + 5, 'N').rect(x + 2, y + 3, x + 2, y + 5, 'Y');
      return b.rect(4, y + 2, 34, y + 2, 'N').rect(4, y + 6, 34, y + 6, 'N').rect(33, y, 34, y + 8, 'N').rect(5, y, 14, y, 'W').rect(4, y + 8, 34, y + 8, 'O');
    };
    // the bun, looking out from under the lid
    const bun = part().ell(18, 17, 9, 7.6, 'W').outline().shade('W', 'S', { depth: 2 });
    bun.face(17, 15, { gap: 7, eyes: 'tall', blush: 'M' }).px('M', [11, 17], [12, 17], [22, 17], [23, 17]);
    const back = part().ell(19, 18, 15, 3, 'N').outline().shade('N', 'K', { sides: 't' });
    // the lid, tipped back
    const lid = part().poly([[7, 9], [9, 4], [16, 1], [26, 1], [33, 5], [36, 11], [35, 13], [6, 11]], 'A').outline();
    lid.edge('A', 'N', 'br', { depth: 2 }).line(10, 7, 33, 9, 'N').line(12, 4, 30, 5, 'O').line(18, 1, 15, 9, 'N').line(25, 1, 28, 10, 'N');
    return s.draw(back).draw(lid).draw(bun).draw(basket(29)).draw(basket(19));
  }],

  ['tonkatsu on a golden plate', () => {
    const s = scene(S, S, 'V');
    // the beam, from a lamp overhead
    const half = (y) => 5 + y * 0.5;
    s.where((x, y) => y < 34 && Math.abs(x - 19.5) < half(y) + 2.5, 'C').where((x, y) => y < 34 && Math.abs(x - 19.5) < half(y), 'W');
    s.band(33, 33, 'K').band(34, 39, 'P').rect(0, 34, 39, 34, 'M');
    // curtains, tied back in the top corners
    const c = part().where((x, y) => y < 32 && x < Math.max(2.6, 6 - y * 0.6), 'R');
    c.where((x, y) => c.get(x, y) === 'R' && (x === 2 || (x === 5 && y < 4)), 'U').rect(0, 14, 2, 15, 'Y').outline().mirror(19.5);
    const lamp = part().rect(15, 0, 24, 1, 'S').rect(16, 2, 23, 2, 'Y').outline().rect(22, 0, 24, 1, 'V');
    s.draw(c);
    const plate = part().ell(19.5, 32.5, 18.6, 5.4, 'Y').rect(13, 37, 26, 38, 'Y').outline();
    plate.shade('Y', 'O', { depth: 2 }).ell(19.5, 31, 15.5, 3, 'O').arc(19.5, 32.5, 16.6, 4, 105, 190, 'W').px('W', [29, 35], [30, 35], [31, 35], [32, 34]);
    s.draw(plate).draw(big('tonkatsu', { mood: 'happy', arms: 'none' }), 5, 5).draw(lamp);
    for (const [x, y] of [[8, 4], [31, 4], [5, 27], [34, 27]]) s.twinkle(x, y, 'Y', y < 9 ? 2 : 1).px('W', [x, y]);
    return s;
  }],
];
