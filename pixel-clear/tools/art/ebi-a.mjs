// Ebi: Tiny outings, first half. 44 x 44.
// Small adventures close to home: the front door, the bus, the shop, the park.
// Ebi herself always comes from corner-kit.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './corner-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A shadow crescent on the bottom right of a round thing.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A round brown sparrow, facing right.
const SPARROW = ['...KKKK...', '..KNNNNK..', '..KNNKNKK.', '..KNAAAOOK', '.KNNAAAKK.', 'KNKNNAAK..', 'NNNKNAAK..', 'KKNNAAK...', '..KKKK....', '...K.K....'];
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));

export const pictures = [
  ['front door ajar', () => {
    const s = scene(S, S, 'M');
    for (let x = 1; x < S; x += 6) s.rect(x, 0, x + 1, 34, 'W');
    s.band(32, 32, 'K').band(33, 34, 'W').band(35, 35, 'K').band(36, 43, 'N');
    for (const [x, y, w] of [[0, 39, 12], [30, 38, 13], [0, 42, 6]]) s.rect(x, y, x + w, y, 'K');
    // frame, with the morning outside
    const fr = part().rect(8, 2, 38, 35, 'A').outline().shade('A', 'N', { against: 'K' });
    fr.rect(11, 5, 35, 35, 'K').rect(12, 6, 34, 35, 'C');
    fr.circ(31, 10, 3.4, 'Y').rect(27, 17, 31, 18, 'W').rect(28, 16, 30, 16, 'W').rect(12, 24, 34, 35, 'G').ell(32, 24, 2.6, 3, 'G').rect(12, 31, 34, 35, 'A').px('R', [29, 27], [33, 26], [31, 29], [34, 29]).px('W', [28, 29], [32, 24], [30, 25]);
    s.draw(fr);
    // the light falling in
    s.poly([[27, 36], [34, 36], [42, 43], [20, 43]], 'Y');
    const door = part().poly([[12, 6], [25, 6], [25, 38], [12, 35]], 'B').outline();
    door.edge('B', 'V', 'br', { against: 'K' }).rect(25, 6, 25, 37, 'C');
    const panel = (x0, y0, x1, y1) => door.rect(x0, y0, x1, y1, 'V').rect(x0 + 1, y0 + 1, x1, y1, 'C').rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 'B');
    panel(14, 9, 17, 18); panel(19, 9, 22, 18); panel(14, 25, 17, 33); panel(19, 25, 22, 33);
    door.rect(14, 21, 18, 22, 'K').rect(14, 21, 18, 21, 'Y').rect(22, 21, 23, 22, 'Y').px('K', [22, 23], [23, 23], [21, 22], [21, 21], [22, 20], [23, 20]);
    s.draw(door);
    // mat and little shoes
    const mat = part().poly([[4, 39], [25, 39], [27, 42], [2, 42]], 'G').outline();
    for (let x = 3; x < 27; x += 2) mat.set(x, 42, 'W');
    s.draw(mat);
    const shoe = ['.KKK....', 'KRRKKKK.', 'KRRWRRRK', 'KRRRRRRK', 'KWWWWWWK', '.KKKKKK.'];
    return s.rows(5, 35, shoe).rows(15, 36, shoe);
  }],

  ['ebi with a tiny umbrella', () => {
    const s = scene(S, S, 'S');
    for (const [x, y] of [[3, 3], [1, 14], [38, 2], [42, 14], [30, 21], [4, 24], [34, 25], [40, 22], [2, 31], [28, 29], [9, 1], [24, 0], [32, 1], [37, 30]]) s.rect(x, y, x, y + 2, x % 4 ? 'W' : 'B');
    // wet hedge and shining path
    s.circ(2, 36, 5, 'D').circ(10, 37, 4, 'D').circ(41, 35, 5, 'D').circ(33, 37, 4, 'D').circ(22, 37, 4, 'D');
    s.band(37, 37, 'K').band(38, 43, 'B').rect(2, 41, 9, 41, 'W').rect(30, 42, 37, 42, 'W').rect(12, 43, 26, 43, 'W');
    const um = part().ell(23, 17, 18.5, 14.5, 'P').rect(0, 18, 43, 43, '.');
    for (const cx of [8, 15.5, 23, 30.5, 38]) um.ell(cx, 18.3, 3.2, 2.2, '.');
    um.where((x, y) => um.get(x, y) && Math.abs(x - 23) <= 7.4 * Math.sqrt(Math.max(0, 1 - ((y - 17) / 14.5) ** 2)), 'M').outline();
    um.edge('P', 'V', 'br', { against: 'K', depth: 2 }).edge('M', 'U', 'b', { against: 'K' });
    for (const k of [-1, 1]) um.where((x, y) => y > 2 && y < 17 && x === Math.round(23 + k * 7.4 * Math.sqrt(1 - ((y - 17) / 14.5) ** 2)), 'K');
    um.rect(23, 0, 23, 2, 'K').px('W', [11, 9], [12, 8], [10, 10], [19, 5], [18, 6], [18, 7]);
    s.rect(23, 16, 24, 35, 'K').rect(23, 18, 23, 34, 'A');
    s.draw(um);
    stand(s, mid('ebi', { mood: 'happy', arms: 'up' }), 15, 40);
    // the end of the handle, and a snail who has noticed the dry patch
    s.px('K', [23, 35], [24, 36], [25, 36], [26, 35], [24, 35]).px('A', [23, 34]);
    const sn = part().ell(35, 36, 4, 4, 'R').rect(28, 39, 39, 40, 'A').rect(27, 36, 29, 40, 'A').outline().shade('R', 'U');
    sn.px('K', [27, 33], [27, 34], [30, 33], [30, 34], [28, 37], [34, 35], [35, 35], [36, 36], [35, 37], [34, 37], [33, 36]).px('W', [33, 33]);
    return s.draw(sn);
  }],

  ['red letterbox', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 9, 13, 'W').cloud(39, 14, 14, 'W');
    for (const [x, y, r] of [[2, 25, 5], [9, 23, 5], [35, 24, 5], [42, 23, 6]]) s.circ(x, y, r, 'G');
    s.rect(0, 25, 43, 35, 'G').px('D', [3, 22], [4, 22], [9, 26], [10, 26], [6, 30], [7, 30], [2, 33], [3, 33], [36, 23], [37, 23], [40, 28], [41, 28], [35, 31], [36, 31], [42, 33], [38, 34], [1, 27], [9, 33]);
    s.band(35, 35, 'K').band(36, 43, 'S').rect(5, 40, 5, 43, 'W').rect(0, 39, 43, 39, 'W').rect(36, 36, 36, 38, 'W').rect(37, 40, 37, 43, 'W');
    const b = part().rect(12, 14, 31, 36, 'R').outline();
    b.draw(part().rect(11, 37, 32, 40, 'K').outline());
    b.draw(part().ell(21.5, 13, 11, 6, 'R').rect(0, 14, 43, 43, '.').outline()).draw(part().rrect(10, 13, 33, 15, 1, 'R').outline());
    b.edge('R', 'U', 'br', { against: 'K', depth: 2 });
    b.px('M', [14, 10], [15, 9], [16, 9], [13, 11], [12, 14], [13, 14], [14, 14]).rect(13, 19, 13, 33, 'M').rect(12, 39, 18, 39, 'S');
    // slot, half a letter, little enamel plate
    b.rect(15, 19, 28, 21, 'K').rect(15, 18, 28, 18, 'U');
    b.draw(part().rect(18, 31, 25, 35, 'W').outline().shade('W', 'S').rect(19, 32, 23, 32, 'B').rect(19, 34, 22, 34, 'B'));
    const post = part().poly([[17, 20], [27, 20], [26, 28], [16, 27]], 'W').outline().shade('W', 'S', { against: 'K' });
    post.rect(16, 20, 28, 20, 'K').line(17, 21, 21, 24, 'S').line(26, 21, 22, 24, 'S').rows(20, 22, ['R.R', 'RRR', '.R.']);
    b.draw(post);
    s.draw(b);
    s.rows(0, 32, SPARROW).rows(34, 33, flip(SPARROW));
    return s.rows(20, 0, flip(SPARROW));
  }],

  ['bus stop bench', () => {
    const s = scene(S, S, 'O');
    s.circ(6, 13, 6, 'Y').rect(29, 3, 41, 3, 'Y').rect(33, 5, 43, 5, 'Y').rect(12, 1, 21, 1, 'Y');
    for (const [x, y, w] of [[0, 21, 6], [37, 18, 7]]) s.rect(x, y, x + w, 36, 'P').rect(x + 1, y + 3, x + 2, y + 4, 'Y').rect(x + 4, y + 3, x + 5, y + 4, 'Y').rect(x + 1, y + 8, x + 2, y + 9, 'Y');
    s.band(36, 36, 'K').band(37, 40, 'S').rect(0, 37, 43, 37, 'W').band(41, 41, 'K').band(42, 43, 'V');
    // shelter
    const sh = part().rect(5, 10, 31, 33, 'C').outline().line(8, 26, 19, 15, 'W').line(8, 27, 20, 15, 'W').line(8, 21, 13, 16, 'W').line(27, 32, 32, 27, 'W');
    sh.rect(24, 12, 30, 22, 'K').rect(25, 13, 29, 21, 'W').rect(26, 14, 28, 14, 'B').rect(26, 16, 28, 18, 'M').rect(26, 20, 27, 20, 'B');
    for (const x of [4, 32]) sh.draw(part().rect(x, 9, x + 1, 38, 'B').outline());
    sh.draw(part().rect(2, 5, 33, 8, 'B').outline().shade('B', 'V', { against: 'K' }).rect(3, 5, 31, 5, 'C'));
    s.draw(sh);
    const bench = part().rect(10, 32, 11, 38, 'S').rect(26, 32, 27, 38, 'S').rect(8, 29, 29, 31, 'N').outline().rect(8, 29, 29, 29, 'A');
    s.draw(bench);
    stand(s, mid('ebi'), 14, 34);
    // a little suitcase beside her, and the stop's sign with a bus on it
    s.draw(part().rect(22, 25, 29, 29, 'A').outline().shade('A', 'N').rect(23, 25, 23, 29, 'R').rect(27, 25, 27, 29, 'R').px('K', [24, 23], [25, 22], [26, 22], [27, 23]));
    const sign = part().rect(38, 14, 38, 38, 'S').outline().draw(part().circ(38, 10, 4.4, 'W').outline());
    sign.rows(35, 8, ['RRRRRRR', 'RCCRCCR', 'RRRRRRR', '.K...K.']);
    return s.draw(sign);
  }],

  ['ebi ties a ribbon', () => {
    const s = scene(S, S, 'P');
    for (let y = 3, r = 0; y < 34; y += 6, r++) for (let x = r % 2 ? 1 : 5; x < S; x += 8) s.px('M', [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    s.band(34, 34, 'K').band(35, 43, 'N').rect(0, 35, 43, 35, 'A').rect(0, 39, 43, 39, 'K').rect(30, 40, 30, 43, 'K').rect(4, 36, 4, 38, 'K');
    // standing mirror with a smaller Ebi in it
    const m = part(), inGlass = (x, y) => ((x - 33) / 6.4) ** 2 + ((y - 20) / 14.4) ** 2 <= 1;
    capsule(m, 33, 36, 27, 41, 1, 'A'); capsule(m, 33, 36, 39, 41, 1, 'A');
    m.ell(33, 20, 9.4, 17.4, 'A').outline().edge('A', 'N', 'br', { against: 'K' }).ell(33, 20, 7.4, 15.4, 'K').where(inGlass, 'C').where((x, y) => inGlass(x, y) && y > 30, 'N');
    const glass = part(); stand(glass, mid('ebi', { mood: 'happy', arms: 'in' }), 33, 33);
    glass.rows(27, 14, ['KK...KK', 'KBKKKBK', 'KBBCBVK', 'KBKKKVK', 'KK...KK']);
    m.line(28, 14, 32, 10, 'W').line(28, 13, 31, 10, 'W').line(29, 11, 32, 8, 'W');
    m.where((x, y) => { if (inGlass(x, y) && glass.get(x, y)) m.set(x, y, glass.get(x, y)); return false; }, 'K');
    s.draw(m);
    stand(s, big('ebi', { mood: 'happy', arms: 'in' }), 12, 42);
    // the bow round the foot of her fin
    return s.rows(1, 12, ['KKK.......KKK', 'KBBKK...KKBBK', 'KBCBBKKKBCBBK', 'KBCBBCCCBBBVK', 'KBBBBCCCBBBVK', 'KBBBBCCCBBVVK', 'KBBVVKKKBVVVK', 'KVVKBK.KBKVVK', 'KKKBBK.KBBKKK', '..KBVK.KBVK..', '..KKK...KKK..']);
  }],

  ['puddle with a sky in it', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[3, 3], [9, 8], [34, 2], [40, 9], [36, 13], [2, 14], [1, 38], [6, 41], [40, 40], [36, 42], [5, 21], [30, 6]]) s.px('D', [x, y], [x + 1, y - 1], [x + 2, y], [x + 1, y]);
    for (const [x, y, c] of [[5, 6, 'M'], [38, 5, 'M'], [2, 26, 'W'], [33, 10, 'W'], [3, 33, 'M'], [41, 34, 'W'], [38, 38, 'M']]) s.twinkle(x, y, c).set(x, y, 'Y');
    const pud = part().ell(22, 28, 18, 12.5, 'C').ell(12, 32, 9, 6, 'C').ell(31, 24, 10, 7, 'C').outline('B').outline('N').outline('N').outline();
    const inC = (l) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.get(x, y) && pud.get(x, y) === 'C') pud.set(x, y, l.get(x, y)); };
    inC(part().circ(33, 25, 4.4, 'Y'));
    inC(part().circ(10, 31, 3, 'W').circ(15, 29, 4.4, 'W').circ(20, 31, 3.4, 'W').rect(8, 32, 22, 34, 'W').rect(9, 34, 23, 34, 'S'));
    inC(part().circ(30, 34, 2, 'W').circ(33, 33, 2.6, 'W').rect(27, 34, 36, 36, 'W').rect(28, 36, 36, 36, 'S'));
    // a bird going over, seen in the water
    pud.rows(20, 24, ['.KK.KK.', 'K..K..K']);
    s.draw(pud);
    // the wellies stand at the edge
    const boot = (x) => {
      const l = part().rect(x, 3, x + 6, 16, 'R').rrect(x - 4, 12, x + 6, 17, 2, 'R').rect(x - 4, 18, x + 6, 18, 'A').outline();
      l.edge('R', 'U', 'br', { against: 'K', depth: 2 }).edge('R', 'U', 'b', { against: 'A' }).rect(x, 3, x + 6, 5, 'W').rect(x, 6, x + 6, 6, 'K').rect(x + 6, 3, x + 6, 5, 'S').px('M', [x + 1, 8], [x + 1, 9], [x + 1, 10], [x - 2, 13], [x - 1, 13]);
      return l;
    };
    s.draw(boot(23)).draw(boot(13));
    // and a leaf boat
    return s.draw(part().ell(19, 38, 3.4, 1.4, 'O').outline().px('Y', [17, 38], [18, 38], [19, 38]));
  }],

  ['market flower stall', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 20, 9, 'W');
    s.rect(3, 10, 40, 38, 'V').band(38, 43, 'S').band(38, 38, 'K').rect(12, 42, 20, 42, 'W').rect(34, 42, 42, 42, 'W');
    s.draw(part().rect(2, 13, 3, 40, 'A').outline()).draw(part().rect(40, 13, 41, 40, 'A').outline());
    // awning: seven stripes, scalloped
    const aw = part().where((x, y) => y >= 2 && y <= 9 && x >= 1 + (9 - y) / 2 && x <= 42 - (9 - y) / 2, 'M');
    aw.where((x, y) => aw.get(x, y) && Math.floor((21.5 + (x - 21.5) * (1 + (9 - y) * 0.025) - 0.5) / 6) % 2 === 1, 'W');
    for (let i = 0; i < 7; i++) aw.rect(1 + i * 6, 10, 6 + i * 6, 10, i % 2 ? 'W' : 'M').rect(2 + i * 6, 11, 5 + i * 6, 11, i % 2 ? 'W' : 'M');
    aw.outline().edge('M', 'R', 'b', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    s.draw(aw);
    const bucket = (x, c, lo) => part().poly([[x, 31], [x + 9, 31], [x + 8, 40], [x + 1, 40]], c).outline().shade(c, lo, { against: 'K' }).rect(x + 1, 32, x + 7, 32, 'W').rect(x + 2, 34, x + 2, 37, 'W');
    // tulips
    const tul = part();
    for (const [x, y] of [[6, 21], [10, 18], [14, 21], [7, 26], [13, 26]]) tul.line(x, y, 10, 31, 'G');
    for (const [x, y] of [[8, 24], [12, 24], [10, 23], [5, 29], [15, 29]]) tul.line(x, y, 10, 31, 'D');
    for (const [x, y, c] of [[6, 18, 'R'], [10, 15, 'R'], [14, 18, 'R'], [10, 21, 'R'], [6, 24, 'R'], [14, 24, 'R']]) tul.rows(x - 1, y, ['R.R', 'RRR', 'RRR', '.R.']).px('M', [x - 1, y + 1]);
    // sunflowers
    const sun = part();
    for (const [x, y] of [[18, 19], [25, 21], [21, 26]]) sun.line(x, y, 21, 31, 'G', 2);
    for (const [x, y] of [[19, 18], [25, 21.5], [20, 26]]) sun.circ(x, y, 3.4, 'O').circ(x - 0.4, y - 0.4, 3, 'Y').rect(x - 1, Math.floor(y) - 1, x, Math.floor(y), 'N');
    sun.rect(18, 30, 26, 31, 'G').px('G', [25, 26], [26, 27], [25, 27], [24, 28], [25, 28], [24, 29], [25, 29]);
    // a purple bunch
    const pur = part().rect(28, 22, 38, 31, 'G').px('.', [28, 22], [38, 22]);
    for (const [x, y] of [[33, 17], [29, 20], [37, 20], [33, 22], [29, 25], [37, 25], [33, 27]]) pur.rect(x - 1, y - 1, x + 1, y + 1, 'P').px('W', [x - 1, y - 1]).px('Y', [x, y]);
    s.draw(tul).draw(sun).draw(pur);
    return s.draw(bucket(5, 'S', 'V')).draw(bucket(17, 'O', 'R')).draw(bucket(29, 'S', 'V'));
  }],

  ['ebi on a park swing', () => {
    const s = scene(S, S, 'C');
    s.cloud(18, 15, 13, 'W').ell(8, 38, 18, 9, 'G').ell(38, 39, 18, 11, 'G');
    s.draw(part().rect(35, 20, 37, 30, 'N').circ(36, 16, 6.4, 'D').outline().px('G', [33, 12], [34, 12], [33, 13], [38, 15], [39, 15]));
    s.band(36, 43, 'G').ell(22, 39.5, 14.5, 3, 'A').rect(14, 41, 30, 41, 'N').rect(18, 40, 27, 40, 'N');
    for (const [x, y, c] of [[6, 34, 'M'], [38, 39, 'W'], [12, 34, 'W'], [5, 41, 'W'], [32, 34, 'M']]) s.twinkle(x, y, c).set(x, y, 'Y');
    const fr = part().rect(3, 2, 40, 3, 'P');
    for (let y = 4; y < S; y++) { const d = Math.floor((y - 4) / 8); fr.rect(5 - d, y, 6 - d, y, 'P').rect(37 + d, y, 38 + d, y, 'P'); }
    s.draw(fr.outline().edge('P', 'V', 'br', { against: 'K' }).rect(4, 2, 34, 2, 'M'));
    // the swing, out at the far end of its go
    s.line(9, 5, 14, 30, 'K').line(10, 5, 15, 30, 'W').line(11, 5, 16, 30, 'K').line(29, 5, 34, 28, 'K').line(30, 5, 35, 28, 'W').line(31, 5, 36, 28, 'K');
    s.draw(part().poly([[12, 32], [37, 29], [37, 30], [12, 33]], 'R').outline().edge('R', 'U', 'b', { against: 'K' }));
    stand(s, mid('ebi', { mood: 'happy', arms: 'up' }), 25, 34);
    for (const [x, y] of [[7, 21], [8, 26]]) s.rect(x, y, x + 3, y, 'W').set(x - 1, y + 1, 'W');
    return s;
  }],

  ['packed lunch on a bench', () => {
    const s = scene(S, S, 'G');
    for (const [x, y, r] of [[4, 3, 6], [16, 1, 6], [30, 3, 7], [42, 2, 6]]) s.circ(x, y, r, 'D');
    s.rect(0, 0, 43, 3, 'D');
    s.band(37, 43, 'A').band(37, 37, 'D').rect(3, 41, 9, 41, 'N').rect(31, 42, 39, 42, 'N');
    // the bench
    const b = part();
    b.rect(4, 10, 6, 40, 'N').rect(37, 10, 39, 40, 'N').outline();
    for (const y of [12, 19]) b.draw(part().rect(1, y, 42, y + 3, 'N').outline().rect(1, y, 42, y, 'A'));
    b.draw(part().rect(0, 30, 43, 33, 'N').outline().rect(0, 30, 43, 30, 'A'));
    s.draw(b);
    // checked cloth hanging over the front
    const cl = part().poly([[4, 28], [29, 28], [32, 37], [1, 37]], 'W').outline();
    cl.where((x, y) => cl.get(x, y) === 'W' && (Math.floor(x / 3) + Math.floor((y - 1) / 3)) % 2 === 0, 'R');
    s.draw(cl);
    // a tall sandwich, held together with a stick and an olive
    const sa = part().rrect(3, 14, 18, 29, 1, 'A').outline();
    sa.edge('A', 'N', 'br', { against: 'K' });
    for (const y of [17, 23]) sa.rect(2, y, 19, y, 'K').rect(2, y + 1, 19, y + 1, 'G').rect(3, y + 2, 18, y + 2, y < 20 ? 'R' : 'Y').rect(2, y + 3, 19, y + 3, 'K').px('K', [1, y + 1], [20, y + 1]);
    sa.rect(3, 16, 18, 16, 'N').rect(3, 22, 18, 22, 'N').px('G', [5, 19], [6, 19], [11, 19], [12, 19], [16, 19], [8, 25], [9, 25], [14, 25], [15, 25]).px('W', [4, 14], [5, 14], [6, 14]);
    s.draw(sa).rect(11, 11, 11, 13, 'K').draw(part().rect(10, 8, 12, 10, 'G').outline().px('R', [11, 9], [12, 9]).px('W', [10, 8]));
    // flask, with its cup on top
    const fl = part().rrect(22, 14, 28, 32, 1, 'B').rect(23, 8, 27, 12, 'S').outline();
    fl.edge('B', 'V', 'br', { against: 'K', depth: 2 }).edge('S', 'V', 'r', { against: 'K' }).rect(22, 17, 28, 18, 'W').rect(23, 20, 23, 29, 'C').rect(23, 9, 23, 12, 'W');
    s.draw(fl);
    // the pigeon has seen the sandwich
    const pg = part().ell(37, 25, 5, 4.6, 'S').circ(35.5, 17, 3.4, 'S').rect(34, 18, 38, 23, 'S').poly([[40, 24], [43, 29], [40, 29]], 'S').outline();
    pg.rect(34, 20, 38, 22, 'P').rect(34, 20, 36, 20, 'G').edge('S', 'V', 'b', { against: 'K' }).line(38, 25, 41, 27, 'V').line(38, 23, 42, 27, 'V').rect(34, 16, 35, 17, 'W').px('K', [34, 17]).px('O', [31, 18], [31, 17], [30, 18]).px('K', [30, 17], [29, 18], [30, 19], [31, 19], [31, 16]);
    pg.px('O', [35, 30], [35, 31], [34, 31], [38, 30], [38, 31], [37, 31]);
    return s.draw(pg);
  }],

  ['crossing with a cat', () => {
    const s = scene(S, S, 'Y');
    // houses along the far side
    for (const [x, c, d] of [[0, 'M', 'B'], [15, 'C', 'R'], [30, 'O', 'D']]) {
      s.rect(x, 5, x + 13, 16, c).rect(x + 14, 3, x + 14, 16, 'K').rect(x, 4, x + 14, 4, 'K').rect(x, 5, x + 13, 5, 'N');
      s.rect(x + 1, 8, x + 5, 12, 'K').rect(x + 2, 9, x + 4, 11, 'W').rect(x + 8, 8, x + 12, 16, 'K').rect(x + 9, 9, x + 11, 16, d);
    }
    s.band(17, 17, 'K').band(18, 19, 'S').band(20, 20, 'K').band(21, 43, 'V');
    // the stripes, spreading towards us
    for (let i = -3; i <= 3; i++) s.poly([[20 + i * 8, 22], [23 + i * 8, 22], [23.5 + i * 11, 43], [18.5 + i * 11, 43]], 'W');
    for (const x of [0, 43]) s.rect(x, 21, x, 43, 'V');
    // the cat, in no hurry
    const far = part();
    capsule(far, 13, 28, 16, 36, 1.4, 'N'); capsule(far, 29, 28, 26, 36, 1.4, 'N');
    s.draw(far.outline());
    const tail = part().curve([9, 24], [1, 20], [5, 11], 'O', 3).outline(); tail.circ(5, 10.5, 1.4, 'W');
    s.draw(tail);
    const c = part();
    capsule(c, 13, 25, 28, 25, 4.8, 'O'); capsule(c, 11, 28, 9, 37, 1.6, 'O'); capsule(c, 28, 28, 32, 37, 1.6, 'O');
    c.outline().edge('O', 'R', 'b', { against: 'K' });
    c.rect(12, 21, 13, 23, 'N').rect(17, 21, 18, 24, 'N').rect(22, 21, 23, 23, 'N').rect(7, 36, 11, 38, 'O').rect(8, 37, 10, 38, 'W').rect(31, 37, 33, 38, 'W');
    s.draw(c);
    const h = part().rrect(25, 12, 38, 22, 4, 'O').poly([[25, 15], [26, 8], [30, 12]], 'O').poly([[38, 15], [37, 8], [33, 12]], 'O').outline();
    h.edge('O', 'R', 'br', { against: 'K' }).px('M', [27, 11], [27, 12], [28, 12], [36, 11], [36, 12], [35, 12]).rect(31, 12, 32, 14, 'N').px('N', [29, 13], [34, 13]);
    h.ell(31.5, 20, 3.4, 1.8, 'W').rect(31, 18, 32, 18, 'M').px('K', [30, 20], [31, 21], [32, 21], [33, 20], [27, 17], [28, 16], [29, 17], [34, 17], [35, 16], [36, 17]);
    return s.draw(h);
  }],

  ['launderette window', () => {
    const s = scene(S, S, 'R');
    for (let y = 1; y < S; y += 4) for (let x = (y >> 2) % 2 ? 0 : 4; x < S; x += 8) s.rect(x, y, x + 2, y, 'U');
    s.band(41, 41, 'K').band(42, 43, 'S');
    const w = part().rect(3, 6, 40, 37, 'W').outline().rect(4, 7, 39, 37, 'C');
    const washer = (x, y, a, b2, c2, turn) => {
      const l = part().rect(x, y, x + 15, y + 13, 'W').outline().edge('W', 'S', 'br', { against: 'K' });
      const cx = x + 7.5, cy = y + 7.5;
      l.circ(cx, cy, 5.6, 'S').circ(cx, cy, 5.6, 'S');
      const near = (r) => (xx, yy) => Math.hypot(xx - cx, yy - cy) <= r;
      l.where(near(6.1), 'K').where(near(5.2), 'S').where(near(4.4), 'B');
      l.where((xx, yy) => { const d = Math.hypot(xx - cx, yy - cy); if (d > 4.4) return false; const g = ((Math.atan2(yy - cy, xx - cx) / (2 * Math.PI) + d * 0.09 + turn) % 1 + 1) % 1; const k = Math.floor(g * 4); l.set(xx, yy, [a, b2, c2, 'C'][k]); return false; }, 'K');
      l.px('W', [cx - 2.5, cy - 2.5], [cx - 1.5, cy - 2.5], [cx - 2.5, cy - 1.5]);
      return l.rect(x + 1, y + 1, x + 2, y + 1, 'B').px('R', [x + 13, y + 1]).px('G', [x + 14, y + 1]);
    };
    w.draw(washer(5, 9, 'M', 'Y', 'P', 0)).draw(washer(22, 9, 'G', 'O', 'W', 0.3)).draw(washer(5, 24, 'B', 'R', 'Y', 0.6)).draw(washer(22, 24, 'P', 'M', 'G', 0.15));
    s.draw(w);
    s.draw(part().rect(2, 38, 41, 39, 'A').outline());
    s.draw(part().rect(1, 1, 42, 5, 'B').outline().shade('B', 'V', { against: 'K' }));
    // a washing line for a sign
    s.rect(1, 1, 42, 1, 'S');
    const shirt = ['aa.aa', 'aaaaa', '.aaa.', '.aaa.'], sock = ['aa.', 'aa.', 'aaa', 'aaa'];
    [[3, shirt, 'W'], [10, sock, 'Y'], [15, shirt, 'M'], [22, sock, 'W'], [27, shirt, 'Y'], [34, sock, 'M'], [38, shirt, 'W']].forEach(([x, g, c]) => s.rows(x, 1, g.map((q) => q.replace(/a/g, c))));
    return s;
  }],

  ['ebi reads the map upside down', () => {
    const s = scene(S, S, 'M');
    s.cloud(37, 9, 11, 'W').ell(4, 34, 18, 16, 'G').ell(40, 36, 18, 14, 'G').rect(0, 34, 43, 43, 'G');
    for (const [x, y] of [[36, 27], [40, 25], [1, 24]]) s.px('D', [x, y], [x + 1, y - 1], [x + 2, y], [x + 1, y]);
    // a signpost with plenty of opinions
    const post = part().rect(5, 3, 6, 34, 'N').outline();
    post.draw(part().poly([[2, 5], [9, 5], [11, 7], [9, 9], [2, 9]], 'A').outline().rect(4, 7, 8, 7, 'N')).draw(part().poly([[9, 13], [3, 13], [1, 15], [3, 17], [9, 17]], 'A').outline().rect(4, 15, 8, 15, 'N'));
    s.draw(post);
    stand(s, big('ebi', { mood: 'sad' }), 23, 33);
    // the map, the wrong way up
    const m = part();
    for (let i = 0; i < 4; i++) { const up = i % 2; m.poly([[4 + i * 9, 25 + up], [13 + i * 9, 26 - up], [13 + i * 9, 41 - up], [4 + i * 9, 40 + up]], 'W'); }
    m.outline();
    const on = (test, c) => m.where((x, y) => m.get(x, y) !== null && m.get(x, y) !== 'K' && test(x, y), c);
    on((x, y) => x >= 14 && x <= 21 && y > 0, 'W');
    on((x, y) => Math.abs(y - (33 + 3.4 * Math.sin(x / 6))) < 1.6, 'C');
    on((x, y) => Math.hypot(x - 36, y - 38) < 5, 'G');
    for (const x of [13, 22, 31]) on((xx) => xx === x, 'S');
    // a roof pointing down, trees hanging from their trunks
    m.draw(part().rows(23, 32, ['..AANAA..', '..AANAA..', '..AAAAA..', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..', '...RRR...', '....R....']).outline().px('C', [25, 33], [29, 33]).swap('A', 'O', (x, y) => x > 28 && y > 0));
    const tree = (x, y) => m.rows(x, y, ['..N..', '..N..', '.DDD.', 'DDDDD', '.DDD.', '..D..']);
    tree(6, 26); tree(16, 25); tree(33, 26); tree(7, 34); tree(15, 35);
    s.draw(m);
    for (const x of [3, 41]) s.draw(part().ell(x, 31, 2.4, 3, 'Y').outline().edge('Y', 'O', 'b', { against: 'K' }));
    return s;
  }],

  ['corner shop', () => {
    const s = scene(S, S, 'V');
    for (const [x, y] of [[4, 1], [13, 0], [22, 1], [31, 0], [40, 1], [1, 10], [42, 11]]) s.set(x, y, 'Y');
    s.band(39, 39, 'K').band(40, 43, 'S').rect(3, 42, 12, 42, 'W').rect(26, 42, 36, 42, 'W');
    const b = part().rect(4, 6, 39, 38, 'A').outline().edge('A', 'N', 'r', { against: 'K', depth: 2 });
    b.draw(part().rect(2, 4, 41, 5, 'N').outline().rect(2, 4, 41, 4, 'O'));
    for (const [x, y] of [[19, 9], [22, 12], [5, 13], [36, 10]]) b.rect(x, y, x + 2, y, 'O');
    // lit windows upstairs
    for (const x of [8, 26]) {
      b.draw(part().rect(x, 8, x + 8, 13, 'Y').outline()).rect(x, 8, x + 8, 8, 'M').rect(x, 9, x, 11, 'M').rect(x + 8, 9, x + 8, 11, 'M').px('M', [x + 1, 9], [x + 7, 9]);
    }
    // someone's cat, someone's plant
    b.rows(28, 10, ['K.K..', 'KKK.K', 'KKKKK', 'KKKK.']).rows(11, 10, ['G.G', '.G.', 'RRR', 'RRR']);
    // the shop window and the door
    b.draw(part().rect(5, 22, 24, 34, 'Y').outline()).draw(part().rect(29, 22, 37, 38, 'D').outline());
    b.rect(5, 27, 24, 27, 'N').rect(31, 23, 35, 30, 'K').rect(32, 24, 34, 29, 'Y').px('W', [32, 24], [32, 25], [33, 24], [36, 33], [36, 34]).rect(31, 33, 34, 36, 'G');
    for (const [x, c] of [[6, 'R'], [9, 'C'], [12, 'G'], [15, 'R'], [18, 'C'], [21, 'G']]) b.rect(x, 24, x + 1, 26, c).set(x, 24, 'W');
    s.draw(b);
    const aw = part();
    for (let i = 0; i < 8; i++) aw.rect(2 + i * 5, 16, 6 + i * 5, 21, i % 2 ? 'W' : 'R').rect(3 + i * 5, 22, 5 + i * 5, 22, i % 2 ? 'W' : 'R');
    aw.outline().edge('R', 'U', 'b', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    s.draw(aw);
    // crates out on the pavement
    const crate = (x, c, hi) => {
      const f = part();
      for (const [dx, dy] of [[4, 0], [8, 0], [2, 2], [6, 2], [10, 2]]) f.draw(part().circ(x + dx, 30 + dy, 1.5, c).outline().px(hi, [x + dx - 1, 30 + dy]));
      return f.draw(part().rect(x, 34, x + 12, 40, 'A').outline().rect(x, 36, x + 12, 36, 'K').rect(x, 39, x + 12, 40, 'N').rect(x, 38, x + 12, 38, 'K'));
    };
    return s.draw(crate(1, 'R', 'M')).draw(crate(15, 'O', 'Y'));
  }],

  ['bicycle with a basket of bread', () => {
    const s = scene(S, S, 'M');
    // a cottage wall and window
    for (const [x, y] of [[1, 3], [24, 5], [19, 25], [0, 13], [22, 11], [39, 26], [24, 22]]) s.rect(x, y, x + 3, y, 'W');
    s.draw(part().rect(4, 2, 18, 12, 'W').outline().rect(6, 4, 16, 11, 'C').rect(11, 3, 11, 12, 'W').rect(6, 7, 16, 7, 'W').rect(3, 12, 19, 12, 'W'));
    s.ell(25, 0, 4.4, 3, 'G').ell(29, 0, 3, 2.2, 'G').px('G', [23, 3], [23, 4], [26, 3], [26, 4], [26, 5], [29, 3]).px('W', [24, 1], [28, 1]).px('R', [26, 2], [22, 1]);
    s.band(37, 37, 'K').band(38, 43, 'S').rect(12, 42, 22, 42, 'W');
    const wheel = (cx) => {
      const l = part();
      for (const [dx, dy] of [[8, 0], [0, 8], [6, 6], [6, -6]]) l.line(cx - dx, 32 - dy, cx + dx, 32 + dy, 'W');
      const at = (x, y) => Math.hypot(x - cx, y - 32);
      return l.where((x, y) => at(x, y) <= 9.4 && at(x, y) > 7.3, 'K').where((x, y) => at(x, y) <= 7.3 && at(x, y) > 6.4, 'S').circ(cx, 32, 1.4, 'K');
    };
    s.draw(wheel(10)).draw(wheel(33));
    const f = part();
    for (const [a, b, c, d] of [[10, 32, 20, 32], [10, 32, 16, 19], [20, 32, 15, 16], [20, 32, 29, 19], [16, 20, 29, 18], [28, 13, 33, 32]]) f.line(a, b, c, d, 'B', 2);
    f.outline().edge('B', 'V', 'br', { against: 'K' });
    f.draw(part().circ(20, 32, 2.4, 'Y').outline()).draw(part().rrect(11, 13, 18, 15, 1, 'N').outline().rect(12, 13, 15, 13, 'A'));
    f.line(20, 33, 22, 36, 'K').rect(21, 37, 24, 37, 'K').draw(part().line(28, 13, 24, 11, 'S', 1).outline());
    s.draw(f);
    // bread and flowers, then the basket in front of them
    const loaf = (x0, y0, x1, y1) => { const l = capsule(part(), x0, y0, x1, y1, 1.9, 'O').outline().edge('O', 'N', 'br', { against: 'K' }); for (const u of [0.05, 0.3, 0.55]) l.px('A', [Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u)], [Math.round(x0 + (x1 - x0) * u) - 1, Math.round(y0 + (y1 - y0) * u) + 1]); return l; };
    s.draw(loaf(40, 3, 37, 16)).draw(loaf(34, 3, 34, 16));
    s.draw(part().circ(29, 12, 2.4, 'G').circ(31, 14, 2, 'G').outline().px('D', [30, 13], [31, 14]));
    for (const [x, y] of [[29, 9], [31, 13], [37, 14]]) s.draw(part().rect(x - 1, y - 1, x + 1, y + 1, 'R').outline().px('Y', [x, y]));
    const bk = part().poly([[28, 16], [41, 16], [39, 24], [30, 24]], 'A').outline();
    bk.where((x, y) => bk.get(x, y) === 'A' && y > 17 && (x + (y >> 1) * 2) % 4 < 2, 'N').rect(28, 16, 41, 16, 'A').rect(28, 17, 41, 17, 'K');
    return s.draw(bk);
  }],

  ['ebi feeds the ducks', () => {
    const s = scene(S, S, 'A');
    s.circ(33, 5, 4, 'Y');
    for (const [x, y, r] of [[3, 8, 6], [13, 9, 5], [24, 11, 4], [42, 9, 5]]) s.circ(x, y, r, 'D');
    s.band(11, 14, 'G').band(15, 15, 'N').band(16, 43, 'C');
    for (const [x, y, w] of [[17, 18, 5], [36, 17, 6], [21, 29, 6], [34, 38, 7], [20, 42, 9], [38, 21, 5]]) s.rect(x, y, x + w, y, 'W');
    for (const [x, y, w] of [[25, 17, 8], [15, 24, 4], [39, 30, 4], [17, 31, 5], [30, 42, 8]]) s.rect(x, y, x + w, y, 'B');
    // near bank
    const bank = part().ell(2, 38, 16, 14, 'G').outline('N').outline();
    bank.px('D', [2, 41], [3, 40], [4, 41], [13, 40], [14, 39], [15, 40]).twinkle(3, 28, 'M').set(3, 28, 'Y').twinkle(15, 35, 'M').set(15, 35, 'Y').twinkle(8, 41, 'M').set(8, 41, 'Y');
    s.draw(bank);
    const DUCK = ['...KKKK.......', '..KGGGGK......', '..KGKGGK...KK.', 'KKOGGGGK.KKSK.', 'KOOGGGDKKSSSK.', '.KKWWWWKSSSSK.', '..KNNNSSSSSSK.', '..KNNSSNNNSSK.', '..KNNSSSNNSNK.', '...KNSSSSSNK..', '....KKKKKKK...'];
    const as = (map) => DUCK.map((q) => [...q].map((c) => map[c] || c).join(''));
    s.rows(27, 11, as({ G: 'N', D: 'N', N: 'A', S: 'A', W: 'A' }));
    s.rows(30, 23, DUCK);
    s.rows(20, 31, as({ G: 'W', D: 'S', N: 'W', S: 'W' }));
    for (const [x, y] of [[21, 22], [24, 25], [19, 27], [25, 20]]) s.rect(x, y, x + 1, y + 1, 'A').rect(x, y + 2, x + 1, y + 2, 'B');
    return stand(s, mid('ebi', { mood: 'happy', arms: 'up' }), 9, 38);
  }],
];
