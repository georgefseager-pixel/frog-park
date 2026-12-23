// Frog Hat, first half: the hat on heads that are alive. 36 x 36.
// The hat is always the one in froghat-kit.mjs; the joke is the face underneath it.
import { scene, layer } from './draw.mjs';
import { hat, wear } from './froghat-kit.mjs';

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

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A lock of hair: a wedge from (x, y) down to a point at (tx, ty), w pixels wide at the root.
const lock = (l, x, y, tx, ty, w, c) => l.poly([[x - w / 2, y], [x + w / 2, y], [tx, ty]], c);

export const pictures = [
  ['tabby cat', () => {
    const s = scene(S, S, 'P');
    for (let y = 1, r = 0; y < 22; y += 4, r++) for (let x = r % 2 ? 4 : 0; x < 36; x += 8) s.px('M', [x, y], [x + 1, y]);
    s.draw(part().rrect(-3, 23, 38, 40, 4, 'B').outline().rect(0, 24, 35, 24, 'C').rect(2, 28, 3, 29, 'V').rect(33, 28, 34, 29, 'V').rect(0, 34, 35, 35, 'V'));
    const body = part().ell(18, 36, 10, 7, 'O').outline();
    s.draw(body);
    const c = part().poly([[2, 8], [4, 21], [13, 13]], 'O').ell(18, 23, 13, 9, 'O').mirror(18).outline();
    c.poly([[4, 11], [5, 17], [9, 14]], 'M').mirror(18);
    crescent(c, 'O', 'N', 18, 23, 14, 10, 1.4);
    // stripes
    c.rect(18, 15, 18, 18, 'N').rect(15, 15, 15, 17, 'N').rect(21, 15, 21, 17, 'N');
    c.rect(5, 23, 8, 23, 'N').rect(6, 26, 9, 26, 'N').rect(28, 23, 31, 23, 'N').rect(27, 26, 30, 26, 'N');
    // muzzle
    c.ell(15.5, 27, 3.6, 2.8, 'W').ell(20.5, 27, 3.6, 2.8, 'W').ell(18, 29, 3, 2, 'W');
    c.rows(16, 24, ['MMMMM', '.MMM.', '..K..', '..K..', '.KKK.', 'K...K']);
    // half-shut eyes, looking at nobody
    c.rows(9, 19, ['KKKKKK', 'KYKKYK', '.KYYK.']).rows(22, 19, ['KKKKKK', 'KYKKYK', '.KYYK.']);
    s.draw(c);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['shaggy sheepdog', () => {
    const s = scene(S, S, 'B');
    s.cloud(4, 9, 10, 'W').cloud(33, 6, 9, 'W').band(28, 35, 'Y').band(28, 28, 'O');
    for (const [x, y] of [[0, 31], [2, 34], [34, 31], [33, 34]]) s.px('O', [x, y], [x + 1, y - 1]);
    // grey shoulders, then long grey ears
    s.draw(part().ell(18, 37, 14, 8, 'S').outline());
    const e = part();
    rell(e, 6.5, 20, 3.8, 9, 14, 'S');
    e.poly([[2, 24], [7, 27], [3, 31]], 'S').poly([[5, 26], [9, 26], [7, 32]], 'S').mirror(18).outline();
    s.draw(e);
    // the face is one big white mop
    const f = part().ell(18, 21, 10.6, 10, 'W');
    for (const [x, tx, ty] of [[9.5, 8, 30], [12.5, 11, 33], [15.5, 14, 34]]) lock(f, x, 25, tx, ty, 5, 'W');
    f.rect(15, 25, 18, 33, 'W').mirror(18).outline();
    f.edge('W', 'S', 'r', { against: 'K' });
    // the fringe: long locks, with the shadow under them where the eyes must be
    const L = [22, 23, 24, 25, 23, 24, 25, 26, 24, 23, 22, 22];
    for (let d = 0; d <= 9; d++) { const y = L[11 - d] + (d > 6 ? 1 : 0); f.rect(18 - d, y, 18 - d, y + 1, 'S').rect(18 + d, y, 18 + d, y + 1, 'S'); }
    for (const [d, y0, y1] of [[1, 15, 18], [4, 16, 20], [7, 15, 21], [9, 19, 23]]) f.rect(18 - d, y0, 18 - d, y1, 'S').rect(18 + d, y0, 18 + d, y1, 'S');
    s.draw(f);
    // nose, mouth and tongue
    s.draw(part().rect(16, 29, 20, 32, 'M').rect(17, 33, 19, 33, 'M').outline().rect(18, 29, 18, 31, 'R').px('R', [20, 32], [20, 31], [19, 33], [18, 33], [20, 30]));
    s.rows(12, 23, ['...KKKKKKK...', '...KWWKKKK...', '...KKKKKKK...', '....KKKKK....', '......K......', 'K.....K.....K', '.KKKKKKKKKKK.']);
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],

  ['fluffy sheep', () => {
    const s = scene(S, S, 'Y');
    s.circ(30, 8, 5, 'O').ell(2, 34, 12, 14, 'D').ell(35, 35, 12, 15, 'D');
    const b = part();
    for (const [x, y, r] of [[18, 26, 11], [9, 18, 4.6], [5.5, 23, 4.2], [4.5, 29, 4.5], [8, 34, 5], [18, 34, 5]]) b.circ(x, y, r, 'W');
    b.mirror(18).outline();
    crescent(b, 'W', 'S', 18, 26, 17, 12, 1);
    for (const [x, y] of [[6, 25], [4, 30], [10, 32], [23, 33], [28, 30], [28, 25]]) b.px('S', [x, y], [x + 1, y + 1], [x + 2, y]);
    s.draw(b);
    const e = part();
    rell(e, 7.5, 20, 5, 2.3, -10, 'A');
    e.mirror(18).outline().rect(5, 20, 8, 20, 'M').rect(28, 20, 31, 20, 'M').edge('A', 'N', 'b', { against: 'K' });
    s.draw(e);
    const f = part().ell(18, 22.5, 6.4, 8.6, 'A').outline();
    crescent(f, 'A', 'N', 18, 22.5, 7.4, 9.4, 1);
    s.draw(f);
    // a tuft of wool spilling out from under the brim
    s.draw(part().circ(12.5, 15.5, 2.3, 'W').circ(18, 16.2, 2.6, 'W').circ(23.5, 15.5, 2.3, 'W').outline());
    for (const x of [14, 22]) s.rect(x, 21, x, 23, 'K').rect(x + (x < 18 ? -1 : 1), 21, x + (x < 18 ? -1 : 1), 23, 'K').px('W', [x, 21]);
    s.rows(15, 25, ['.M...M.', '.MMMMM.', '..MMM..', 'K..K..K', '.KK.KK.']);
    return wear(s, hat('mid'), 18, 15);
  }],

  ['giraffe', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 6, 10, 'W').cloud(33, 26, 8, 'W').band(32, 35, 'A').band(32, 32, 'Y');
    // the treetop it is eating
    const t = part().rect(3, 28, 5, 40, 'N').line(5, 31, 9, 27, 'N', 2);
    for (const [x, y, r] of [[2, 22, 4.5], [8, 25, 3.8], [1, 27, 3.6], [6, 21, 3]]) t.circ(x, y, r, 'D');
    t.outline();
    for (const [x, y] of [[1, 19], [5, 20], [7, 23], [2, 24], [0, 26], [10, 25]]) t.px('G', [x, y], [x + 1, y], [x, y + 1]);
    s.draw(t);
    const n = part().poly([[18, 15], [27, 15], [29, 25], [33, 36], [19, 36], [20, 26]], 'Y').outline();
    n.rows(18, 18, [
      '..NNN.NNN.......', '..NNN.NNNN......', '...NN..NNN......', '................', '...NNN...NN.....', '...NNNN.NNN.....', '...NNN..NNN.....', '................',
      '..NN..NNNN......', '..NNN.NNNN..N...', '..NNN..NN..NN...', '...N.......NNN..', '.....NNNN..NNN..', '..NN.NNNNN..N...', '..NNN.NNNN......', '..NNN...........', '...N..NNN.NNN...', '......NNN.NNN...']);
    n.edge('Y', 'O', 'r', { against: 'K' });
    s.draw(n);
    const e = part();
    rell(e, 29.5, 15, 4, 2, 16, 'Y');
    s.draw(e.outline().line(28, 15, 31, 16, 'M'));
    // a long face in profile, chewing
    const h = part().poly([[14, 11], [27, 11], [28, 18], [23, 22], [13, 22]], 'Y').ell(11, 19.5, 5, 3.6, 'Y').outline();
    h.where((x, y) => h.get(x, y) === 'Y' && Math.hypot((x - 9.5) / 5, (y - 20) / 4) <= 1, 'A');
    h.px('N', [8, 18], [9, 18]).curve([6, 21], [10, 22], [15, 20], 'K').rect(16, 20, 17, 20, 'M').rect(16, 21, 17, 21, 'M').edge('Y', 'O', 'b', { against: 'K' });
    h.rect(18, 15, 20, 18, 'K').px('W', [18, 15], [19, 15], [18, 16]).px('K', [21, 15], [21, 14]);
    s.draw(h);
    s.draw(part().px('G', [3, 19], [4, 19], [3, 20], [4, 20], [5, 20], [5, 21], [2, 20]).outline());
    return wear(s, hat('mid'), 21, 13);
  }],

  ['elephant', () => {
    const s = scene(S, S, 'O');
    s.circ(31, 6, 4.5, 'Y').band(29, 35, 'A').ell(1, 29, 5, 3, 'D').ell(36, 29, 4, 3, 'D').rect(0, 32, 4, 32, 'N').rect(32, 34, 35, 34, 'N').rect(1, 34, 5, 34, 'N');
    s.draw(part().ell(18, 37, 12, 13, 'V').outline());
    const e = part().ell(6.5, 16.5, 5.4, 6.8, 'S').poly([[3, 12], [12, 12], [12, 22]], 'S').mirror(18).outline();
    e.ell(7, 17, 3.4, 4.4, 'M').mirror(18);
    e.where((x, y) => e.get(x, y) === 'S' && e.get(x + 1, y) === 'K' && x > 30, 'V');
    s.draw(e);
    // head and trunk in one piece, the trunk curling up at the end
    const h = part().ell(18, 16.5, 7.6, 7.6, 'S').curve([18, 20], [15.5, 24], [15.5, 28], 'S', 6).curve([15.5, 28], [15, 32.5], [22, 32], 'S', 5).curve([22, 32], [31, 32.5], [30.5, 25], 'S', 4).outline();
    h.where((x, y) => h.get(x, y) === 'S' && h.get(x, y + 1) === 'K' && y > 28, 'V');
    h.rect(15, 23, 18, 23, 'V').rect(14, 26, 17, 26, 'V').rect(14, 29, 16, 29, 'V').rect(19, 31, 19, 32, 'V').rect(23, 31, 23, 32, 'V').rect(29, 27, 31, 27, 'V').px('K', [30, 24], [31, 24]);
    s.draw(h);
    s.draw(part().poly([[10, 22], [12, 22], [9, 27]], 'W').outline()).draw(part().poly([[23, 22], [25, 22], [26, 26]], 'W').outline());
    s.swap('O', 'K', (x, y) => x >= 25 && x <= 29 && y >= 21 && y <= 28);
    s.rect(13, 17, 14, 19, 'K').rect(22, 17, 23, 19, 'K').px('W', [13, 17], [22, 17]).px('M', [11, 20], [12, 20], [24, 20], [25, 20]);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['barn owl', () => {
    const s = scene(S, S, 'V');
    s.circ(5, 6, 3.8, 'Y').circ(6.5, 5, 3, 'V').twinkle(32, 5, 'W').px('W', [2, 14], [33, 13], [3, 22], [34, 20], [29, 1], [11, 0]).ell(4, 36, 12, 7, 'B').ell(33, 36, 12, 6, 'B');
    s.draw(part().rect(14, 28, 22, 40, 'A').outline().rect(17, 28, 17, 36, 'N').rect(20, 28, 20, 36, 'N'));
    const b = part().ell(18, 25, 10.5, 8.6, 'A').outline();
    b.ell(18, 27, 6.6, 6, 'W');
    for (const [x, y] of [[14, 28], [18, 28], [22, 28], [16, 30], [20, 30]]) b.px('N', [x, y], [x, y + 1]);
    b.edge('A', 'O', 'br', { against: 'K' });
    s.draw(b);
    const h = part().ell(18, 19, 11.5, 8.6, 'A').outline();
    crescent(h, 'A', 'O', 18, 19, 12.4, 9.6, 1.2);
    s.draw(h);
    const f = part().circ(13.5, 18.5, 4.7, 'W').circ(22.5, 18.5, 4.7, 'W').poly([[9.5, 21], [26.5, 21], [18, 27]], 'W').outline('N');
    f.rect(18, 14, 18, 17, 'N').rows(17, 18, ['.N.', 'NON', 'OOO', 'OOO', '.O.', '.K.']);
    f.rows(11, 17, ['.KKK', 'KWKK', 'KKKK', '.KK.']).rows(22, 17, ['KKK.', 'KWKK', 'KKKK', '.KK.']);
    f.rect(11, 22, 13, 22, 'M').rect(23, 22, 25, 22, 'M');
    s.draw(f);
    const br = part().rect(0, 32, 35, 33, 'N').poly([[29, 32], [35, 28], [35, 30]], 'N').outline().rect(0, 32, 28, 32, 'A');
    s.draw(br);
    for (const x of [13, 21]) s.draw(part().rect(x, 31, x, 33, 'O').rect(x + 2, 31, x + 2, 33, 'O').rect(x, 31, x + 2, 31, 'O').outline());
    return wear(s, hat('mid'), 18, 13);
  }],

  ['brown bear', () => {
    const s = scene(S, S, 'M');
    for (const [x, y] of [[4, 1], [32, 3]]) s.poly([[x, y], [x - 3, y + 8], [x + 3, y + 8]], 'D').poly([[x, y + 5], [x - 5, y + 16], [x + 5, y + 16]], 'D').poly([[x, y + 12], [x - 7, y + 26], [x + 7, y + 26]], 'D');
    s.band(30, 35, 'D').band(30, 30, 'G');
    s.draw(part().ell(18, 37, 15, 10, 'N').outline().edge('N', 'U', 'r', { against: 'K' }));
    const e = part().circ(5.5, 13, 4, 'N').mirror(18).outline().circ(5.5, 13, 1.9, 'A').mirror(18);
    e.where((x, y) => e.get(x, y) === 'N' && x > 30 && (e.get(x + 1, y) === 'K' || e.get(x, y + 1) === 'K'), 'U');
    const h = part().ell(18, 20, 12.6, 9, 'N').outline();
    crescent(h, 'N', 'U', 18, 20, 13.4, 10, 1.3);
    h.ell(18, 23, 7, 5.2, 'A');
    s.draw(e).draw(h);
    s.rows(15, 18, ['.KKKKK.', '.KWKKK.', '..KKK..', '...K...', '...K...', 'KKKKKKK', '.KRRRK.', '..KKK..']);
    s.rect(10, 17, 11, 19, 'K').rect(25, 17, 26, 19, 'K').px('W', [10, 17], [25, 17]);
    // honey all round the mouth, and running down
    s.rows(11, 21, ['.YY........YY.', 'YYY........YYY', 'YYYY......YYYO', 'YYYYY....YYYYO', '.YYYYYYYYYYYO.', '..YYOYYYYYOO..', '..YO.YYOYY....', '..YO..O.YO....', '...........O..']);
    s.rows(15, 23, ['KKKKKKK', '.KRRRK.', '..KKK..']);
    // the pot it came out of
    const p = part().rect(11, 30, 25, 31, 'O').rrect(12, 32, 24, 40, 1, 'O').outline().rect(12, 30, 24, 30, 'Y').rect(14, 31, 15, 33, 'Y').rect(19, 31, 21, 31, 'Y').rect(20, 32, 20, 32, 'Y').rect(24, 32, 24, 35, 'R');
    s.draw(p);
    s.draw(part().ell(8.8, 33.5, 3, 2.4, 'N').mirror(18).outline());
    return wear(s, hat('mid', { mood: 'happy' }), 18, 13);
  }],

  ['crocodile', () => {
    const s = scene(S, S, 'O');
    s.circ(6, 7, 4.8, 'Y').rect(0, 14, 5, 14, 'R').rect(9, 4, 12, 4, 'R').rect(0, 4, 2, 4, 'R').rect(31, 1, 35, 1, 'R').rect(4, 9, 8, 9, 'R').rect(9, 16, 13, 16, 'R');
    s.band(24, 35, 'C').band(24, 24, 'B');
    s.rect(1, 14, 1, 31, 'D').draw(part().rect(1, 9, 2, 14, 'N').outline()).rect(11, 12, 11, 22, 'D').draw(part().rect(10, 7, 11, 12, 'N').outline());
    const c = part().poly([[3, 21], [5, 18], [8, 18], [10, 20], [14, 19], [18, 14], [36, 14], [36, 25], [3, 25]], 'D').poly([[4, 25], [36, 25], [36, 34], [9, 34], [5, 29]], 'D').outline();
    c.curve([3, 24], [16, 28], [29, 24], 'K').curve([29, 24], [32, 22], [31, 19], 'K');
    for (const x of [6, 11, 16, 21]) c.rows(x, 23, ['.W.', 'WWW']).rows(x + 2, 26, ['WWW', '.W.']);
    c.px('K', [5, 20], [6, 20]);
    for (const [x, y] of [[13, 21], [34, 17], [32, 27], [34, 23], [27, 28], [21, 29], [14, 29], [6, 18]]) c.rect(x, y, x + 1, y, 'G');
    c.rows(19, 16, ['.KKKK.', 'KK..KK', 'K....K']).rect(25, 20, 27, 21, 'M');
    s.draw(c);
    s.band(31, 35, 'C');
    for (const [x, y, w] of [[2, 31, 3], [8, 31, 9], [21, 31, 7], [32, 31, 3]]) s.rect(x, y, x + w, y, 'W');
    for (const [x, y, w] of [[2, 33, 6], [14, 34, 7], [26, 33, 6], [31, 35, 4], [4, 35, 5]]) s.rect(x, y, x + w, y, 'B');
    return wear(s, hat('mid', { mood: 'happy' }), 25, 15);
  }],

  ['hamster', () => {
    const s = scene(S, S, 'B');
    for (let x = 2; x < 36; x += 6) s.rect(x, 0, x, 30, 'S');
    s.band(8, 8, 'S').band(28, 35, 'Y');
    for (const [x, y] of [[1, 30], [32, 30], [0, 35], [33, 35], [6, 33], [28, 33]]) s.rect(x, y, x + 2, y, 'A');
    const h = part().circ(3.8, 18, 3, 'O').ell(18, 23, 12, 9.4, 'O').circ(7.5, 25, 6.2, 'O').ell(18, 33, 8.4, 6, 'O').mirror(18).outline();
    h.circ(3.8, 18, 1.4, 'M').mirror(18).edge('O', 'N', 'br', { against: 'K' });
    h.circ(8, 25.5, 5, 'W').circ(28, 25.5, 5, 'W').ell(18, 25.5, 5, 3.4, 'W');
    s.draw(h);
    s.rect(11, 20, 13, 22, 'K').rect(23, 20, 25, 22, 'K').px('W', [11, 20], [23, 20]);
    s.rows(14, 22, ['...MMM...', '....M....', '....K....', '.K..K..K.', '..KK.KK..']);
    s.rect(5, 25, 7, 26, 'M').rect(29, 25, 31, 26, 'M');
    // sunflower seeds: one in its paws, more waiting
    const seed = ['..K..', '.KWK.', 'KWKWK', 'KWKWK', 'KWKWK', '.KKK.'];
    s.rows(16, 30, seed).rows(3, 30, seed).rows(28, 30, seed);
    for (const [x, y, w] of [[13, 32, 2], [14, 33, 1], [21, 32, 2], [21, 33, 1], [13, 31, 1], [22, 31, 1]]) s.rect(x, y, x + w, y, 'M');
    s.rect(12, 34, 15, 34, 'N').rect(21, 34, 24, 34, 'N');
    return wear(s, hat('big'), 18, 18);
  }],

  ['octopus', () => {
    const s = scene(S, S, 'C');
    s.band(30, 35, 'A').band(30, 30, 'Y');
    for (const [x, y, r] of [[32, 8, 2.6]]) s.circ(x, y, r, 'W').circ(x + 0.4, y + 0.4, r - 1, 'C');
    s.rows(2, 1, ['.WW.', 'W..W', 'W..W', '.WW.']).rows(30, 1, ['.W.', 'W.W', '.W.']).rows(33, 14, ['.W', 'W.', '.W']);
    s.rows(0, 6, ['..KKK..K.', '.KRRRKKOK', 'KRKRRROOK', 'KRRRRROOK', '.KRRRKKOK', '..KKK..K.']);
    const arm = (pts, t, suck) => {
      const l = part();
      for (const [a, b, c, tt] of pts) l.curve(a, b, c, 'P', tt || t);
      return l.mirror(18).outline().edge('P', 'V', 'b', { against: 'K' }).px('M', ...suck.flatMap(([x, y]) => [[x, y], [36 - x, y]]));
    };
    s.draw(arm([[[11, 22], [3, 25], [3, 20]], [[3, 20], [3, 17], [6, 18], 3]], 4, [[3, 18], [3, 20], [5, 22]]));
    s.draw(arm([[[12, 25], [4, 29], [3, 26], 4]], 4, [[3, 25], [4, 27], [7, 26]]));
    s.draw(arm([[[14, 26], [9, 34], [5, 32], 4]], 4, [[5, 31], [7, 32], [9, 31]]));
    s.draw(arm([[[16, 26], [15, 34], [11, 34], 4]], 4, [[11, 33], [13, 33], [14, 31]]));
    const h = part().ell(18, 17, 11, 10.5, 'P').outline();
    crescent(h, 'P', 'V', 18, 17, 12, 11.4, 1.3);
    s.draw(h);
    s.circ(13, 19, 2.6, 'W').circ(23, 19, 2.6, 'W').rect(13, 18, 14, 20, 'K').rect(22, 18, 23, 20, 'K').px('W', [13, 18], [22, 18]);
    s.rows(16, 22, ['K...K', '.KKK.']).rect(9, 22, 10, 23, 'M').rect(26, 22, 27, 23, 'M');
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],

  ['snail', () => {
    const s = scene(S, S, 'B');
    for (const [x, y] of [[8, 1], [26, 1], [32, 4], [28, 7], [14, 3], [2, 14], [2, 21], [19, 0], [34, 10], [1, 1]]) s.line(x, y, x - 1, y + 2, 'C');
    s.draw(part().poly([[-2, 32], [38, 32], [38, 40], [-2, 40]], 'D').outline().rect(0, 33, 35, 33, 'G').line(3, 35, 5, 33, 'G').line(14, 35, 16, 33, 'G').line(26, 35, 28, 33, 'G'));
    // the foot, all along the leaf
    s.draw(part().poly([[5, 27], [10, 24], [30, 26], [35, 31], [4, 31]], 'A').outline().edge('A', 'N', 'b', { against: 'K' }));
    const sh = part().circ(26, 19, 8.8, 'O').outline();
    crescent(sh, 'O', 'R', 26, 19, 9.6, 9.6, 1.5);
    const pts = [];
    for (let i = 0; i <= 200; i++) { const a = 0.9 + (i / 200) * Math.PI * 3.9, r = 1 + (i / 200) * 7.2; pts.push([26 + Math.cos(a) * r, 19 + Math.sin(a) * r]); }
    sh.stroke(pts, 'N').glint(24, 11, 'W').glint(21, 14, 'W', 1);
    s.draw(sh);
    // eyes on stalks, one either side of the hat
    for (const d of [-1, 1]) s.draw(part().curve([12 + d * 5, 22], [12 + d * 9, 19], [12 + d * 8.5, 9], 'A', 2).outline()).draw(part().circ(12 + d * 8.5, 6.5, 2.95, 'W').outline().rect(d < 0 ? 4 : 20, 6, d < 0 ? 5 : 21, 8, 'K').px('W', [d < 0 ? 4 : 20, 6]));
    s.draw(part().ell(12, 22, 6.6, 6, 'A').outline().edge('A', 'N', 'b', { against: 'K' }));
    s.rows(9, 23, ['K.....K', 'KK...KK', '.KKKKK.', '..RRR..']).rect(7, 22, 8, 23, 'M').rect(16, 22, 17, 23, 'M');
    return wear(s, hat('small'), 12, 20);
  }],

  ['duckling', () => {
    const s = scene(S, S, 'R');
    for (let x = 5; x < 36; x += 6) s.rect(x, 0, x, 28, 'U');
    s.band(4, 6, 'W').band(6, 6, 'S').band(27, 35, 'A').band(27, 27, 'K');
    s.ell(18, 33.5, 15, 2.6, 'C').rect(6, 33, 10, 33, 'W').rect(27, 34, 30, 34, 'W').rect(5, 32, 8, 32, 'W');
    for (const x of [15, 21]) s.draw(part().rect(x, 32, x, 33, 'O').rect(x - 1, 34, x + 1, 34, 'O').outline());
    const b = part().ell(18, 28.6, 8.2, 5, 'Y');
    rell(b, 9.5, 27, 4, 1.9, -34, 'Y');
    b.mirror(18).outline();
    crescent(b, 'Y', 'O', 18, 27, 12, 7, 1.2);
    b.curve([11, 27], [11, 30], [14, 30], 'O').curve([25, 27], [25, 30], [22, 30], 'O');
    s.draw(b);
    const h = part().ell(18, 19.5, 8.8, 7.6, 'Y').outline();
    crescent(h, 'Y', 'O', 18, 19.5, 9.6, 8.4, 1);
    s.draw(h);
    s.rect(12, 20, 13, 22, 'K').rect(23, 20, 24, 22, 'K').px('W', [12, 20], [23, 20]).rect(10, 23, 12, 24, 'M').rect(24, 23, 26, 24, 'M');
    s.rows(14, 21, ['...KKK...', '.KKOOOKK.', 'KOOOOOOOK', '.KKKKKKK.', '..KOOOK..', '...KKK...']);
    return wear(s, hat('big'), 18, 18);
  }],

  ['highland cow', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 4, 9, 'W').cloud(33, 5, 8, 'W').ell(2, 28, 13, 11, 'P').ell(35, 29, 12, 13, 'P').band(30, 35, 'P');
    for (const [x, y] of [[0, 20], [2, 28], [33, 21], [32, 28], [1, 32], [33, 33]]) s.px('V', [x, y], [x + 1, y + 1], [x + 2, y]);
    s.draw(part().ell(18, 38, 13, 10, 'O').outline());
    const horn = part().curve([12, 14], [2, 17], [2, 6], 'A', 3).mirror(18).outline();
    horn.where((x, y) => horn.get(x, y) === 'A' && y <= 7, 'N').edge('A', 'N', 'b', { against: 'K' });
    s.draw(horn);
    const e = part();
    rell(e, 6, 19.5, 4.6, 2.2, -16, 'O');
    e.poly([[2, 21], [6, 21], [3, 25]], 'O').poly([[5, 20], [9, 20], [7, 25]], 'O').mirror(18).outline();
    s.draw(e);
    const h = part().ell(18, 20, 9.6, 9, 'O').outline();
    h.swap('O', 'N', (x, y) => y > 21);
    s.draw(h);
    // a broad pink nose
    const m = part().ell(18, 29, 8, 5, 'M').outline();
    crescent(m, 'M', 'R', 18, 29, 8.8, 5.8, 1);
    m.rows(13, 27, ['.RRR...RRR.', '.KKR...RKK.']).rows(14, 31, ['K.......K', '.KKKKKKK.']);
    s.draw(m);
    // the fringe, parting just enough to see out of
    const f = part();
    for (const [x, tx, ty, w] of [[8.5, 7, 26, 5], [12, 11, 25, 5], [15.5, 15, 24, 4], [18, 18, 23, 4]]) lock(f, x, 14, tx, ty, w, 'O');
    f.mirror(18).rect(8, 13, 28, 17, 'O').outline();
    for (const [x, y0, y1] of [[9, 16, 21], [12, 18, 23], [15, 15, 20], [18, 16, 21], [21, 15, 17], [27, 16, 22]]) f.rect(x, y0, x, y1, 'N');
    s.draw(f);
    // both eyes have found a gap
    for (const x of [10, 22]) s.rows(x, 19, ['.KKK.', 'KWWWK', 'KWKKK', 'KWKKK', '.KKK.']);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['flamingo', () => {
    const s = scene(S, S, 'A');
    s.circ(27, 12, 8.6, 'Y').band(28, 35, 'C').band(28, 28, 'W');
    for (const [x, y, w] of [[1, 30, 5], [28, 31, 6], [9, 34, 6], [31, 34, 4], [1, 33, 3], [12, 31, 5]]) s.rect(x, y, x + w, y, 'B');
    for (const [x, y] of [[2, 24], [6, 26]]) s.rect(x, y, x, 30, 'D').draw(part().rect(x, y - 4, x, y, 'N').outline());
    // legs: one down, one tucked up
    s.draw(part().line(24, 24, 24, 34, 'M').outline()).draw(part().line(27, 25, 30, 28, 'M').line(30, 28, 25, 29, 'M').outline());
    s.rect(20, 34, 28, 34, 'W').rect(21, 35, 27, 35, 'B');
    const b = part().ell(24, 20.5, 7.6, 5.2, 'M').poly([[27, 17], [34, 18], [29, 23]], 'M').outline();
    crescent(b, 'M', 'R', 23.5, 20.5, 8.6, 6, 1.4);
    s.draw(b);
    const n = part().curve([14, 14], [23, 12], [18, 18], 'M', 3.4).curve([18, 18], [12, 23], [19, 22], 'M', 3.4).ell(12.5, 14.5, 4.2, 3.6, 'M').outline();
    n.edge('M', 'R', 'br', { against: 'K' });
    s.draw(n);
    s.rows(3, 13, ['...KKK', '..KWWW', '.KWWWW', '.KWWWW', '.KKWKK', '.KKK..', '.KKK..', '..K...']);
    s.rect(11, 14, 12, 16, 'K').px('W', [11, 14]).rect(22, 20, 26, 20, 'R').rect(24, 22, 28, 22, 'R');
    return wear(s, hat('small'), 13, 12);
  }],

  ['tortoise', () => {
    const s = scene(S, S, 'C');
    for (let x = 20; x < 36; x += 7) { const p = part().rect(x, 8, x + 4, 32, 'W').rect(x + 1, 7, x + 3, 7, 'W').px('W', [x + 2, 6]).outline(); p.rect(x + 4, 8, x + 4, 32, 'S'); s.draw(p); }
    s.band(30, 35, 'D').band(30, 30, 'G').draw(part().circ(1, 15, 3.6, 'D').circ(1, 21, 4, 'D').circ(1, 27, 4, 'D').outline()).px('G', [0, 13], [1, 13], [3, 19], [3, 25]);
    for (const [x, y] of [[0, 16], [0, 24], [1, 20]]) s.rect(x, y, x + 1, y + 1, 'R').px('M', [x, y]);
    const foot = (x) => s.draw(part().rrect(x, 28, x + 5, 33, 1, 'A').outline().rect(x + 5, 29, x + 5, 32, 'N').px('W', [x + 1, 33], [x + 3, 33]));
    foot(15); foot(28);
    // the shell: plates with a dark line between them, and a pale rim
    const sh = part().ell(26, 28, 10.4, 16, 'O').where((x, y) => y > 29, '.').outline();
    crescent(sh, 'O', 'N', 25, 28, 11.4, 17, 1);
    sh.line(22, 14, 24, 18, 'N').line(24, 18, 30, 18, 'N').line(30, 18, 32, 14, 'N').line(24, 18, 21, 22, 'N').line(21, 22, 24, 26, 'N').line(30, 18, 33, 22, 'N').line(33, 22, 30, 26, 'N').line(33, 22, 36, 22, 'N').line(14, 22, 21, 22, 'N');
    sh.where((x, y) => sh.get(x, y) !== null && sh.get(x, y) !== 'K' && y >= 27, 'A').rect(16, 26, 36, 26, 'K').px('N', [20, 27], [20, 28], [20, 29], [25, 27], [25, 28], [25, 29], [30, 27], [30, 28], [30, 29], [34, 27], [34, 28], [34, 29]);
    s.draw(sh);
    const h = part().poly([[13, 20], [19, 23], [18, 30], [9, 28]], 'A').ell(11, 20, 8.4, 7.4, 'A').outline().edge('A', 'N', 'b', { against: 'K' });
    h.line(16, 26, 18, 25, 'N').line(15, 28, 17, 27, 'N').line(5, 17, 8, 17, 'N').line(14, 17, 17, 17, 'N').px('N', [11, 18], [10, 19], [12, 19], [11, 21]);
    s.draw(h);
    s.rows(5, 18, ['KKKK', 'KWKK', '.KK.']).rows(14, 18, ['KKKK', 'KWKK', '.KK.']).rect(4, 22, 5, 22, 'M').rect(17, 22, 18, 22, 'M').rows(7, 22, ['K.......K', '.KKKKKKK.']);
    // lettuce, going in slowly
    const l = part().poly([[9, 24], [13, 24], [12, 29], [8, 33], [3, 33], [2, 29], [5, 26]], 'G').circ(2.5, 29, 1.6, 'G').circ(4, 32.5, 1.6, 'G').circ(8.5, 32.5, 1.6, 'G').outline();
    l.edge('G', 'D', 'br', { against: 'K' }).line(11, 25, 5, 31, 'W').px('D', [6, 28], [5, 28], [9, 29], [9, 30], [4, 30]);
    s.draw(l);
    return wear(s, hat('mid'), 11, 16);
  }],
];
