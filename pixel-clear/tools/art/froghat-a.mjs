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
    for (let y = 2, r = 0; y < 22; y += 5, r++) for (let x = r % 2 ? 0 : 4; x < 36; x += 8) s.px('M', [x, y]).px('V', [x - 1, y + 1], [x + 1, y + 1]);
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
    s.px('W', [2, 28], [3, 28], [4, 27], [34, 28], [33, 28], [32, 27]);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['shaggy sheepdog', () => {
    const s = scene(S, S, 'B');
    s.cloud(5, 8, 11, 'W').cloud(32, 5, 9, 'W').band(27, 35, 'Y');
    for (const [x, y] of [[1, 29], [3, 33], [33, 30], [31, 34], [0, 34]]) s.px('O', [x, y], [x + 1, y - 1]);
    const d = part();
    // grey ears and shoulders behind, white face in front
    for (const [x, tx, ty, w] of [[7, 3, 30, 6], [8, 5, 32, 6], [10, 7, 33, 7]]) lock(d, x, 15, tx, ty, w, 'S');
    d.mirror(18).ell(18, 36, 13, 7, 'S').outline();
    const f = part().ell(18, 23, 10.5, 9, 'W');
    for (const [x, tx, ty] of [[10, 8, 29], [12, 11, 32], [15, 14, 34]]) lock(f, x, 24, tx, ty, 5, 'W');
    f.mirror(18).outline();
    s.draw(d).draw(f);
    return wear(s, hat('big', { mood: 'happy' }), 18, 19);
  }],

  ['fluffy sheep', () => {
    const s = scene(S, S, 'Y');
    s.circ(29, 9, 5, 'O').ell(4, 34, 16, 9, 'D').ell(32, 35, 14, 9, 'D');
    const b = part();
    for (const [x, y, r] of [[18, 28, 11], [7, 25, 4.3], [5, 31, 4.5], [11, 33, 5], [18, 34, 5], [9, 20, 4]]) b.circ(x, y, r, 'W');
    b.mirror(18).outline();
    crescent(b, 'W', 'S', 18, 27, 16, 11, 1);
    for (const [x, y] of [[7, 29], [4, 24], [10, 32], [27, 32], [30, 28], [26, 24]]) b.px('S', [x, y], [x + 1, y + 1], [x + 2, y]);
    s.draw(b);
    const f = part();
    rell(f, 8, 19, 5, 2.4, -14, 'A');
    f.ell(18, 23, 6.4, 8.4, 'A').mirror(18).outline();
    f.rect(5, 19, 8, 19, 'M').px('M', [6, 20], [28, 20]).rect(28, 19, 31, 19, 'M');
    crescent(f, 'A', 'N', 18, 23, 7.2, 9, 1);
    s.draw(f);
    // a tuft of wool spilling out from under the brim
    const t = part().circ(13.5, 15.5, 2.3, 'W').circ(18, 16, 2.6, 'W').circ(22.5, 15.5, 2.3, 'W').outline();
    s.draw(t);
    s.rect(14, 21, 14, 22, 'K').rect(22, 21, 22, 22, 'K').px('W', [14, 21], [22, 21]).px('K', [13, 21], [13, 22], [23, 21], [23, 22]);
    s.rows(15, 26, ['.MM.MM.', '..MMM..', '...K...', '.K.K.K.', '..K.K..']);
    s.px('M', [12, 25], [13, 25], [23, 25], [24, 25]);
    return wear(s, hat('mid'), 18, 15);
  }],

  ['giraffe', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 30, 11, 'W').cloud(31, 22, 9, 'W');
    // acacia leaves either side of the hat
    const leaves = part();
    for (const [x, y, r] of [[1, 3, 4.5], [4, 10, 3.6], [0, 14, 3.4], [35, 3, 4.5], [33, 10, 3.6], [36, 14, 3.6]]) leaves.circ(x, y, r, 'D');
    s.draw(leaves);
    const n = part().poly([[14, 22], [22, 22], [24, 36], [11, 36]], 'Y').outline();
    n.rows(12, 25, ['.NNN..NNN..', '.NNN..NNNN.', '.NN....NNN.', '.....N.....', 'NN..NNN..NN', 'NNN.NNN.NNN', 'NNN..NN..NN', '...........', '..NNN..NNN.', 'N.NNNN.NNN.', 'N.NNN...NN.']);
    s.draw(n);
    const h = part();
    rell(h, 8, 16, 4.4, 2, 12, 'Y');
    h.ell(18, 16, 7, 6, 'Y').rrect(13, 14, 23, 24, 4, 'Y').mirror(18).outline();
    s.draw(h);
    const m = part().ell(18, 23.5, 5.6, 3.6, 'A').outline();
    s.draw(m);
    s.rect(13, 17, 14, 19, 'K').rect(22, 17, 23, 19, 'K').px('W', [13, 17], [22, 17]).px('N', [16, 22], [20, 22]);
    s.rows(15, 24, ['K.....K', '.KKKKK.']);
    return wear(s, hat('mid'), 18, 14);
  }],

  ['elephant', () => {
    const s = scene(S, S, 'O');
    s.circ(30, 6, 4.5, 'Y').band(29, 35, 'A').ell(3, 29, 6, 3, 'D').ell(35, 29, 5, 3, 'D');
    const b = part().ell(18, 36, 11, 8, 'S').outline();
    s.draw(b);
    const e = part().ell(7.5, 20, 6, 8.5, 'S').poly([[3, 14], [12, 13], [12, 26]], 'S').mirror(18).outline();
    e.ell(7.5, 20.5, 3.8, 6, 'M').mirror(18);
    s.draw(e);
    const h = part().ell(18, 19, 8.5, 9, 'S').outline();
    s.draw(h);
    const t = part().curve([18, 22], [17, 34], [24, 32], 'S', 5).curve([24, 32], [30, 31], [28, 25], 'S', 4).outline();
    s.draw(t);
    s.rect(13, 18, 14, 19, 'K').rect(22, 18, 23, 19, 'K').px('W', [13, 18], [22, 18]);
    return wear(s, hat('mid', { mood: 'happy' }), 18, 14);
  }],
];
