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

// The shadow a brim throws on the face just under it.
const brimShade = (l, base, to, x0, x1, y) => l.swap(base, to, (x, yy) => yy === y && x >= x0 && x <= x1);

// A lock of hair: a wedge from (x, y) down to a point at (tx, ty), w pixels wide at the root.
const lock = (l, x, y, tx, ty, w, c) => l.poly([[x - w / 2, y], [x + w / 2, y], [tx, ty]], c);

export const pictures = [
  ['tabby cat', () => {
    const s = scene(S, S, 'P');
    for (let y = 1, r = 0; y < 22; y += 4, r++) for (let x = r % 2 ? 4 : 0; x < 36; x += 8) s.px('M', [x, y], [x + 1, y]);
    s.draw(part().rrect(-3, 23, 38, 40, 4, 'B').outline().rect(0, 24, 35, 24, 'C'));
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
    s.line(0, 26, 3, 27, 'W').line(1, 30, 4, 29, 'W').line(35, 26, 33, 27, 'W').line(35, 30, 32, 29, 'W');
    return wear(s, hat('mid'), 18, 14);
  }],

  ['shaggy sheepdog', () => {
    const s = scene(S, S, 'B');
    s.cloud(4, 9, 10, 'W').cloud(33, 6, 9, 'W').band(28, 35, 'Y').band(28, 28, 'O');
    for (const [x, y] of [[1, 31], [3, 34], [33, 31], [34, 34]]) s.px('O', [x, y], [x + 1, y - 1]);
    // long grey ears and shoulders behind
    const d = part();
    for (const [x, tx, ty, w] of [[8, 2, 28, 7], [9, 4, 31, 7], [10, 7, 33, 7]]) lock(d, x, 14, tx, ty, w, 'S');
    d.mirror(18).ell(18, 37, 14, 7, 'S').outline().edge('S', 'V', 'r', { against: 'K' });
    // the face, and the muzzle standing out from it
    const f = part().ell(18, 24, 10, 8.5, 'S').ell(18, 28, 7.6, 5.2, 'W').outline();
    const m = part().rect(16, 29, 20, 32, 'M').rect(17, 33, 19, 33, 'M').outline().rect(18, 29, 18, 31, 'R').px('R', [20, 32], [20, 31], [19, 33], [18, 33]);
    f.rect(13, 29, 23, 29, 'K').px('K', [12, 28], [24, 28], [18, 28]);
    s.draw(d).draw(f).draw(m);
    // the fringe, straight down over both eyes
    const h = part();
    for (const [x, tx, ty, w] of [[8, 7, 28, 4], [11, 10, 27, 4], [14, 13, 26, 4], [17, 16, 24, 4]]) lock(h, x, 17, tx, ty, w, 'W');
    h.mirror(18).rect(7, 17, 29, 20, 'W').outline();
    for (const x of [9, 12, 15, 18, 21, 24, 27]) h.rect(x, 20, x, 22, 'S');
    h.edge('W', 'S', 'r', { against: 'K' });
    s.draw(h);
    s.draw(part().rrect(15, 25, 21, 27, 1, 'K').px('W', [16, 25], [17, 25]));
    return wear(s, hat('big', { mood: 'happy' }), 18, 18);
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
    s.cloud(5, 32, 11, 'W').cloud(32, 27, 9, 'W');
    // acacia branches either side
    s.line(0, 12, 5, 9, 'N').line(35, 12, 31, 9, 'N');
    for (const [x, y, r] of [[1, 2, 3.6], [4, 8, 2.8], [0, 14, 3.2], [35, 2, 3.6], [32, 8, 2.4], [36, 14, 3.4]]) s.circ(x, y, r, 'D');
    s.px('G', [0, 1], [1, 0], [3, 7], [4, 6], [0, 12], [34, 1], [35, 0], [31, 7], [32, 6], [35, 12]);
    const n = part().poly([[14, 18], [22, 18], [23, 27], [25, 36], [11, 36], [13, 27]], 'Y').outline();
    n.rows(11, 22, [
      '..NNN...NN...', '..NNN..NNN...', '...N...NNNN..', '.....N..NN...', '..NNNNN....N.', '..NNNNN..NNN.', '..NNNN..NNNN.',
      '..N......NN..', '....NNN......', '.NN.NNNN..NNN', '.NNN.NNN.NNNN', '.NNN......NNN', '.....NNN...N.', '..N.NNNNN....']);
    n.edge('Y', 'O', 'r', { against: 'K' });
    s.draw(n);
    const h = part();
    rell(h, 9, 14.5, 4.6, 2, 14, 'Y');
    h.mirror(18).outline().px('N', [7, 14], [8, 14], [9, 15], [10, 15], [29, 14], [28, 14], [27, 15], [26, 15]);
    s.draw(h);
    s.draw(part().ell(18, 15, 6, 5.5, 'Y').rect(13, 14, 23, 18, 'Y').outline().rect(23, 15, 23, 18, 'O'));
    const m = part().rrect(13, 18, 23, 22, 2, 'A').outline();
    m.px('N', [16, 19], [20, 19]).rows(15, 20, ['K.....K', '.KKKKK.']).px('M', [14, 20], [13, 20], [22, 20], [23, 20], [14, 19], [22, 19]);
    s.draw(m);
    s.rect(13, 14, 14, 16, 'K').rect(22, 14, 23, 16, 'K').px('W', [13, 14], [22, 14]);
    return wear(s, hat('mid'), 18, 13);
  }],

  ['elephant', () => {
    const s = scene(S, S, 'O');
    s.circ(31, 6, 4.5, 'Y').band(28, 35, 'A').ell(2, 28, 5, 3, 'D').ell(36, 28, 4, 3, 'D').rect(0, 32, 4, 32, 'N').rect(32, 34, 35, 34, 'N');
    const b = part().ell(17, 37, 11, 8, 'S').outline();
    s.draw(b);
    const e = part().ell(7, 19, 6, 9, 'S').poly([[3, 13], [12, 12], [12, 25]], 'S').mirror(18).outline();
    e.ell(7, 19.5, 3.6, 6.4, 'M').mirror(18).edge('S', 'V', 'r', { against: 'K' });
    s.draw(e);
    // head and trunk in one piece, the trunk curling up at the end
    const h = part().ell(18, 18, 8, 8.5, 'S').curve([18, 21], [18, 27], [18, 30], 'S', 6).curve([18, 30], [20, 34], [25, 32], 'S', 5).curve([25, 32], [30, 30], [29, 25], 'S', 4).outline();
    h.rect(15, 25, 15, 28, 'K').edge('S', 'V', 'br', { against: 'K' });
    h.rect(16, 24, 18, 24, 'V').rect(16, 27, 18, 27, 'V').rect(17, 30, 19, 30, 'V').rect(28, 23, 30, 23, 'M');
    s.draw(h);
    s.draw(part().poly([[12, 24], [13, 24], [11, 28]], 'W').outline());
    s.rect(12, 18, 13, 20, 'K').rect(23, 18, 24, 20, 'K').px('W', [12, 18], [23, 18]).px('M', [11, 22], [12, 22], [24, 22], [25, 22]);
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
    s.draw(f);
    const br = part().rect(0, 32, 35, 33, 'N').poly([[29, 32], [35, 28], [35, 30]], 'N').outline().rect(0, 32, 28, 32, 'A');
    s.draw(br);
    for (const x of [13, 21]) s.draw(part().rect(x, 31, x, 33, 'O').rect(x + 2, 31, x + 2, 33, 'O').rect(x, 31, x + 2, 31, 'O').outline());
    return wear(s, hat('mid'), 18, 13);
  }],

  ['brown bear', () => {
    const s = scene(S, S, 'M');
    for (const [x, y] of [[3, 2], [33, 1], [9, 8], [28, 7]]) s.poly([[x, y], [x - 5, y + 13], [x + 5, y + 13]], 'D').poly([[x, y + 9], [x - 7, y + 26], [x + 7, y + 26]], 'D');
    s.band(33, 35, 'D');
    s.draw(part().ell(18, 37, 15, 9, 'N').outline().edge('N', 'U', 'r', { against: 'K' }));
    const h = part().circ(5.5, 14, 4, 'N').ell(18, 21.5, 12.5, 9.4, 'N').mirror(18).outline();
    h.circ(5.5, 14, 1.8, 'A').mirror(18);
    crescent(h, 'N', 'U', 18, 21.5, 13.4, 10.4, 1.3);
    h.ell(18, 25, 6.6, 5.2, 'A');
    s.draw(h);
    // honey all round the mouth
    s.ell(18, 27.5, 5, 3, 'Y').rect(13, 28, 14, 30, 'Y').rect(21, 29, 22, 31, 'Y').px('O', [14, 30], [22, 31], [22, 30], [13, 30], [21, 31], [22, 28], [23, 27]);
    s.rows(15, 21, ['.KKKKK.', '.KKKKK.', '..KKK..', '...K...', 'K..K..K', '.KKKKK.', '..RRR..', '..KKK..']).px('W', [17, 21]);
    s.rect(11, 18, 12, 20, 'K').rect(24, 18, 25, 20, 'K').px('W', [11, 18], [24, 18]);
    // the pot it came out of
    const p = part().rrect(11, 32, 25, 38, 2, 'O').outline().rect(11, 32, 25, 32, 'Y').rect(13, 33, 14, 34, 'Y').rect(19, 33, 21, 33, 'Y').rect(20, 34, 20, 34, 'Y').rect(12, 31, 24, 31, 'Y');
    s.draw(p);
    s.draw(part().ell(8.5, 34, 3, 2.4, 'N').mirror(18).outline());
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],

  ['crocodile', () => {
    const s = scene(S, S, 'O');
    s.circ(6, 7, 4.6, 'Y').band(23, 27, 'R').band(28, 35, 'C').band(28, 28, 'K');
    s.rect(3, 13, 3, 30, 'D').rect(9, 15, 9, 30, 'D').draw(part().rect(2, 9, 4, 13, 'N').rect(8, 11, 10, 15, 'N').outline());
    const c = part().poly([[2, 21], [4, 18], [7, 18], [9, 20], [13, 19], [17, 14], [35, 14], [35, 24], [2, 24]], 'D').poly([[3, 25], [35, 25], [35, 31], [9, 30], [4, 28]], 'D').outline();
    c.poly([[5, 28], [35, 28], [35, 31], [9, 30]], 'A');
    c.curve([2, 24], [14, 27], [27, 24], 'K').line(27, 24, 30, 20, 'K');
    for (const x of [4, 9, 14, 19]) c.rows(x, 25, ['WWW', '.W.']);
    for (const x of [7, 12, 17, 22]) c.rows(x, 23, ['.W.', 'WWW']);
    c.px('K', [4, 19], [5, 19]);
    for (const [x, y] of [[12, 21], [32, 18], [31, 26], [33, 23], [25, 26]]) c.rect(x, y, x + 1, y, 'G');
    c.rows(18, 17, ['.KKK.', 'K...K']).rect(23, 21, 25, 22, 'M');
    s.draw(c);
    s.band(31, 31, 'W').band(32, 35, 'C');
    for (const [x, y, w] of [[2, 33, 6], [14, 34, 7], [26, 33, 6], [9, 32, 4], [21, 32, 5], [31, 35, 4], [4, 35, 5]]) s.rect(x, y, x + w, y, 'B');
    return wear(s, hat('mid', { mood: 'happy' }), 24, 15);
  }],

  ['hamster', () => {
    const s = scene(S, S, 'B');
    for (let x = 2; x < 36; x += 6) s.rect(x, 0, x, 30, 'S');
    s.band(8, 8, 'S').band(29, 35, 'Y');
    for (const [x, y] of [[1, 31], [4, 34], [31, 32], [33, 35], [0, 35], [28, 35]]) s.rect(x, y, x + 2, y, 'A');
    const h = part().circ(3.8, 19, 3, 'O').ell(18, 23, 12, 10, 'O').circ(7.5, 26, 6.2, 'O').ell(18, 33, 9, 5, 'O').mirror(18).outline();
    h.circ(3.8, 19, 1.4, 'M').mirror(18);
    h.circ(8, 26.5, 5, 'W').circ(28, 26.5, 5, 'W').ell(18, 27, 5, 4, 'W');
    s.draw(h);
    s.rect(10, 20, 12, 22, 'K').rect(24, 20, 26, 22, 'K').px('W', [10, 20], [24, 20]);
    s.rows(15, 24, ['..MMM..', '...M...', 'KKKKKKK', '..WKW..', '..WKW..', '...K...']);
    s.rect(6, 27, 8, 28, 'M').rect(28, 27, 30, 28, 'M');
    return wear(s, hat('big'), 18, 18);
  }],

  ['octopus', () => {
    const s = scene(S, S, 'C');
    s.band(31, 35, 'A').rect(0, 31, 35, 31, 'Y');
    for (const [x, y, r] of [[4, 6, 2.2], [32, 9, 2.6], [2, 14, 1.4], [30, 3, 1.4]]) s.circ(x, y, r, 'W').circ(x + 0.4, y + 0.4, r - 1, 'C');
    const arm = (pts, t = 4) => { const l = part(); for (const [a, b, c, tt] of pts) l.curve(a, b, c, 'P', tt || t); return l.mirror(18).outline().edge('P', 'V', 'b', { against: 'K' }); };
    s.draw(arm([[[11, 22], [3, 25], [3, 20]], [[3, 20], [3, 17], [6, 18], 3]]));
    s.draw(arm([[[12, 25], [4, 29], [3, 26], 4]]));
    s.draw(arm([[[14, 26], [9, 34], [5, 32], 4]]));
    s.draw(arm([[[16, 26], [15, 34], [11, 34], 4]]));
    const h = part().ell(18, 17, 11, 10.5, 'P').outline();
    crescent(h, 'P', 'V', 18, 17, 12, 11.4, 1.3);
    s.draw(h);
    s.circ(13, 19, 2.6, 'W').circ(23, 19, 2.6, 'W').rect(13, 18, 14, 20, 'K').rect(22, 18, 23, 20, 'K').px('W', [13, 18], [22, 18]);
    s.rows(16, 22, ['K...K', '.KKK.']).rect(9, 22, 10, 23, 'M').rect(26, 22, 27, 23, 'M');
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],
];
