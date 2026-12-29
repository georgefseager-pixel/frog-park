// Fraggle Friggle (Original): Definitely Friggle. 32 x 32.
// Before he was dyed black he was the same green as Friggle Fraggle, so he passes himself off as him, badly: his disguise,
// what he does to a respectable tea, and a few hints of what is to come. He always comes from duo-kit.mjs, Friggle from gang-kit.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './duo-kit.mjs';
import { mid as gang, stand as put } from './gang-kit.mjs';

const S = 32;
const part = () => layer(S, S);
const him = (o) => mid('original', o);
const shade2 = { against: 'K', depth: 2 };

export const pictures = [
  ['shop tag', () => {
    const s = scene(S, S, 'P').dots('M', 8, 7);
    s.draw(part().curve([10, 9], [2, -4], [20, 1], 'W', 2).outline());
    const t = part().poly([[4, 11], [10, 4], [28, 14], [28, 24], [22, 28], [5, 19]], 'W').outline().edge('W', 'A', 'br', shade2);
    t.draw(part().circ(9, 9, 1.6, 'O').outline());
    t.stroke([[12, 15], [13, 13], [14, 15], [15, 17], [16, 15], [17, 17], [18, 19], [19, 17], [20, 19], [21, 21], [22, 19], [23, 20]], 'K').line(13, 21, 20, 24, 'R');
    return s.draw(t);
  }],
  ['tie made of paper', () => {
    const s = scene(S, S, 'C').stripes('W', 8, 3);
    const t = part().poly([[11, 3], [20, 3], [18, 9], [22, 24], [15.5, 29], [9, 24], [13, 9]], 'R').outline().edge('R', 'U', 'br', shade2).rect(13, 9, 18, 9, 'K');
    for (const [x, y] of [[13, 14], [16, 18], [12, 21], [17, 24]]) t.line(x, y, x + 2, y - 2, 'M');
    s.draw(t);
    for (const [x, y, f] of [[5, 2, 1], [19, 2, -1]]) s.draw(part().poly([[x, y + 3], [x + 7, y], [x + 8, y + 3], [x + 1, y + 6]].map(([a, b]) => (f > 0 ? [a, b] : [2 * x + 8 - a, b])), 'Y').outline());
    return s;
  }],
  ['one gap on the toy shelf', () => {
    const s = scene(S, S, 'M').stripes('W', 8, 2);
    for (const y of [14, 28]) s.draw(part().rect(0, y, 31, y + 2, 'N').outline());
    const toy = (x, y, c, lo) => s.draw(part().ell(x, y - 4, 4, 4, c).circ(x - 2.5, y - 8, 1.7, c).circ(x + 2.5, y - 8, 1.7, c).outline().edge(c, lo, 'br', { against: 'K' }).px('K', [x - 2, y - 7], [x + 2, y - 7], [x - 1, y - 4], [x, y - 3], [x + 1, y - 4]));
    toy(5, 13, 'G', 'D'); toy(16, 13, 'G', 'D'); toy(27, 13, 'G', 'D'); toy(5, 27, 'G', 'D'); toy(27, 27, 'G', 'D');
    s.rect(12, 26, 20, 26, 'W').draw(part().rect(13, 21, 19, 25, 'Y').outline().rect(15, 23, 17, 23, 'K'));
    return s;
  }],
  ['cardboard suit', () => {
    const s = scene(S, S, 'Y').stripes('O', 9, 2).band(27, 27, 'K').band(28, 31, 'N');
    const j = part().poly([[8, 4], [23, 4], [29, 9], [28, 24], [24, 24], [23, 29], [8, 29], [7, 24], [3, 24], [2, 9]], 'B').outline().edge('B', 'V', 'br', shade2);
    j.poly([[11, 4], [20, 4], [15.5, 14]], 'W').line(10, 4, 15, 15, 'K').line(21, 4, 16, 15, 'K').poly([[14, 4], [17, 4], [17, 11], [15.5, 13], [14, 11]], 'R');
    for (const y of [18, 22, 26]) j.rect(15, y, 16, y + 1, 'A');
    j.line(7, 12, 7, 23, 'V').line(24, 12, 24, 23, 'V').rect(18, 16, 22, 17, 'W');
    for (const [x, y] of [[4, 11], [25, 20], [10, 24]]) j.rect(x, y, x + 2, y + 1, 'A');
    return s.draw(j);
  }],
  ['improved portrait', () => {
    const s = scene(S, S, 'U').dots('R', 6, 6);
    const f = part().rect(3, 2, 28, 29, 'Y').outline().edge('Y', 'O', 'br', shade2); f.draw(part().rect(7, 6, 24, 25, 'C').outline()); s.draw(f);
    const p = part(); put(p, gang('friggle'), 15.5, 26); p.where((x, y) => y > 25, '.').swap('M', 'G').swap('R', 'U'); s.draw(p);
    s.rect(6, 26, 25, 26, 'K');
    const fx = 15; // a moustache and horns, in black pen
    s.rows(fx - 4, 16, ['KK.KKK.KK', '.KKK.KKK.']).rows(10, 7, ['K...', 'KK..']).rows(19, 7, ['..K', '.KK']);
    return s;
  }],
  ['salt in the sugar bowl', () => {
    const s = scene(S, S, 'G').stripes('Y', 8, 2, { y1: 23 }).band(25, 25, 'K').band(26, 31, 'R').dots('W', 6, 3, { y0: 27, only: 'R' });
    const b = part().poly([[2, 16], [20, 16], [17, 28], [5, 28]], 'C').outline().edge('C', 'B', 'br', shade2).ell(11, 21, 3, 2, 'W');
    s.draw(part().ell(11, 15, 7, 5, 'W').outline().edge('W', 'S', 'r', { against: 'K' })).draw(b);
    const p = part().poly([[17, 6], [24, 2], [30, 12], [23, 16]], 'W').outline().edge('W', 'S', 'br', { against: 'K' }).draw(part().poly([[15, 8], [18, 13], [24, 16], [19, 17], [14, 13]], 'S').outline()); s.draw(p);
    return s.px('W', [14, 9], [12, 8], [13, 6], [10, 7], [15, 5]);
  }],
  ['spider in the teacup', () => {
    const s = scene(S, S, 'M').dots('W', 8, 6, { y1: 20 }).band(25, 25, 'K').band(26, 31, 'B');
    s.draw(part().ell(14, 27, 13, 2.6, 'W').outline().edge('W', 'S', 'b', { against: 'K' })).draw(part().arc(24, 18, 4, 4, 270, 450, 'W', 2).outline());
    const c = part().ell(14, 14, 10, 13, 'W').rect(0, 0, 31, 13, '.').outline().edge('W', 'S', 'br', shade2);
    c.rows(6, 19, ['.R...R...R...R.', 'RRR.RRR.RRR.RRR', '.R...R...R...R.']); s.draw(c);
    for (const k of [-1, 1]) for (const [a, b] of [[8, 5], [10, 8], [9, 12]]) s.curve([14, 11], [14 + k * 8, b - 5], [14 + k * a, b + 1], 'K');
    const sp = part().circ(14, 9, 5, 'P').outline().edge('P', 'V', 'br', { against: 'K' }).circ(12, 8, 1.6, 'W').circ(16, 8, 1.6, 'W').rect(12, 8, 12, 9, 'K').rect(16, 8, 16, 9, 'K').rows(12, 11, ['K...K', '.KKK.']);
    s.draw(sp); s.where((x, y) => y === 14 && x >= 4 && x <= 24, 'K');
    return s;
  }],
  ['pie on a spring', () => {
    const s = scene(S, S, 'B').stripes('C', 10, 3).band(27, 27, 'K').band(28, 31, 'Y');
    for (let y = 16; y < 24; y += 3) s.draw(part().ell(15.5, y, 5, 1.4, 'S').outline());
    s.draw(part().rect(5, 22, 26, 29, 'R').outline().edge('R', 'U', 'br', shade2).rect(8, 25, 9, 26, 'Y').rect(15, 25, 16, 26, 'Y').rect(22, 25, 23, 26, 'Y')).draw(part().poly([[5, 21], [1, 14], [4, 13], [8, 21]], 'R').outline());
    const p = part().poly([[4, 11], [27, 11], [23, 16], [8, 16]], 'A').outline().edge('A', 'N', 'b', { against: 'K' });
    p.draw(part().circ(8, 9, 3, 'W').circ(13, 7, 3.6, 'W').circ(19, 7, 3.6, 'W').circ(24, 9, 3, 'W').rect(6, 9, 25, 11, 'W').outline().edge('W', 'S', 'br', { against: 'K' })).draw(part().circ(16, 3, 1.9, 'R').outline());
    return s.draw(p);
  }],
  ['three cups and a ball', () => {
    const s = scene(S, S, 'D').dots('G', 7, 6, { y1: 21 }).band(24, 24, 'K').band(25, 31, 'N').rect(0, 28, 31, 28, 'K');
    const cup = (x, y) => part().poly([[x + 2, y], [x + 6, y], [x + 8, y + 12], [x, y + 12]], 'Y').outline().edge('Y', 'O', 'r', shade2).rect(x, y + 9, x + 8, y + 10, 'R');
    s.draw(cup(1, 15)).draw(cup(22, 15)).draw(part().circ(16, 24, 3, 'R').outline().edge('R', 'U', 'br', { against: 'K' }).px('W', [15, 23])).draw(cup(11, 4));
    return s.px('W', [9, 6], [8, 8], [23, 6], [24, 8], [9, 12], [23, 12]);
  }],
  ['bottle of black dye', () => {
    const s = scene(S, S, 'Y').stripes('W', 9, 3).band(26, 26, 'K').band(27, 31, 'P');
    const b = part().rrect(7, 12, 24, 28, 3, 'V').rect(12, 6, 19, 12, 'V').outline('K').edge('V', 'B', 'l', { against: 'K', depth: 2 });
    b.draw(part().rect(11, 2, 20, 6, 'R').outline().edge('R', 'U', 'r', shade2)).draw(part().rect(9, 16, 22, 24, 'W').outline());
    b.draw(part().poly([[15.5, 16], [12, 21], [19, 21]], 'K').circ(15.5, 21, 2.6, 'K').px('W', [14, 21], [14, 20]));
    s.draw(b);
    return s.draw(part().ell(27, 29, 3.5, 1.4, 'K')).draw(part().ell(4, 30, 2.4, 1, 'K'));
  }],
  ['bath time experiment', () => {
    const s = scene(S, S, 'C').checker(0, 26, 4, 'C', 'W').band(27, 27, 'K').band(28, 31, 'O');
    stand(s, him({ mood: 'happy' }), 15, 20);
    const t = part().poly([[2, 16], [29, 16], [25, 29], [6, 29]], 'S').outline().edge('S', 'V', 'br', shade2).rect(3, 16, 28, 18, 'K').rect(3, 21, 28, 21, 'W');
    s.draw(t).draw(part().ell(8, 20, 2, 3, 'K')).draw(part().ell(23, 21, 2, 4, 'K'));
    return s.rect(5, 16, 8, 16, 'P').rect(20, 17, 24, 17, 'P').rect(12, 16, 14, 16, 'P');
  }],
  ['inky footprints', () => {
    const s = scene(S, S, 'A').where((x, y) => (x + y) % 8 === 0 || (x - y + 64) % 8 === 0, 'W');
    const foot = (x, y) => s.draw(part().rows(x - 3, y - 3, ['K..K..K', 'KK.K.KK', '.KKKKK.', '.KKKKK.', '..KKK..', '..KKK..', '...K...']));
    foot(6, 26); foot(14, 20); foot(9, 12); foot(18, 6);
    s.draw(part().poly([[22, 14], [31, 14], [31, 31], [20, 31]], 'R').outline().edge('R', 'U', 'l', shade2)).draw(part().rect(24, 18, 31, 27, 'Y').outline().rect(26, 20, 31, 25, 'O'));
    return s;
  }],
  ['one black foot', () => {
    const s = scene(S, S, 'P').dots('M', 8, 6, { y1: 23 }).band(26, 26, 'K').band(27, 31, 'W');
    const leg = (x, c, lo) => part().rrect(x, 0, x + 7, 24, 1, c).rrect(x - 2, 19, x + 9, 26, 3, c).outline(c === 'K' ? 'S' : 'K').edge(c, lo, 'br', { against: 'KS', depth: 1 });
    const l = leg(4, 'G', 'D'), r = leg(19, 'G', 'D'); r.where((x, y) => r.get(x, y) !== null && y > 12 + ((x * 5) % 3), 'K');
    s.draw(l).draw(r).draw(part().ell(23, 28, 7, 1.6, 'K')); s.px('K', [22, 9], [25, 6], [20, 10]).rect(18, 24, 20, 24, 'S').rect(20, 17, 20, 21, 'S');
    s.px('D', [6, 23], [9, 23]);
    return s;
  }],
  ['borrowed from the washing line', () => {
    const s = scene(S, S, 'C').cloud(6, 7, 9, 'W').cloud(27, 27, 10, 'W').band(28, 28, 'K').band(29, 31, 'G');
    s.rect(0, 10, 31, 10, 'K');
    s.draw(part().poly([[2, 11], [10, 11], [10, 22], [2, 22]], 'W').outline().edge('W', 'S', 'br', { against: 'K' })).draw(part().poly([[23, 11], [29, 11], [29, 23], [27, 23], [26, 15], [25, 23], [23, 23]], 'B').outline());
    s.draw(part().poly([[14, 11], [18, 11], [17, 14], [20, 23], [16, 27], [12, 23], [15, 14]], 'R').outline().edge('R', 'U', 'r', { against: 'K' }));
    s.draw(part().rect(16, 24, 20, 31, 'G').rect(13, 23, 20, 25, 'G').outline().edge('G', 'D', 'r', { against: 'K' }));
    for (const x of [4, 8, 16, 24, 28]) s.rect(x, 8, x, 12, 'O');
    return s;
  }],
  ['eye at the letterbox', () => {
    const s = scene(S, S, 'R').where((x, y) => x === 2 || x === 29 || y === 3 || y === 28, 'U').where((x, y) => (x === 3 || y === 4) && x > 2 && x < 29 && y > 3 && y < 28, 'M');
    const p = part().rrect(4, 9, 27, 22, 2, 'Y').outline().edge('Y', 'O', 'br', shade2).rect(7, 12, 24, 19, 'K').rect(8, 13, 23, 18, 'G');
    p.circ(12, 15.5, 2.6, 'K').circ(20, 15.5, 2.6, 'K').px('W', [11, 14], [12, 14], [11, 15], [19, 14], [20, 14], [19, 15]).line(9, 12, 14, 14, 'K').line(23, 12, 18, 14, 'K').rect(8, 13, 9, 13, 'D').rect(22, 13, 23, 13, 'D').rect(8, 18, 23, 18, 'D');
    return s.draw(p).draw(part().circ(15.5, 26, 2, 'Y').outline());
  }],
  ['fingers crossed', () => {
    const s = scene(S, S, 'O').stripes('Y', 8, 3);
    const h = part().rect(11, 24, 21, 31, 'G').ell(16, 20, 8, 7, 'G').line(13, 16, 19, 3, 'G', 5).outline().edge('G', 'D', 'br', shade2);
    h.draw(part().line(19, 16, 12, 4, 'G', 5).outline().edge('G', 'D', 'r', { against: 'K' })).draw(part().ell(9, 19, 3, 4, 'G').outline().edge('G', 'D', 'b', { against: 'K' })).draw(part().ell(18, 21, 4.6, 2.6, 'G').outline().edge('G', 'D', 'b', { against: 'K' }));
    s.draw(h);
    for (const [x, y] of [[4, 6], [27, 9], [4, 26]]) s.twinkle(x, y, 'W');
    return s;
  }],
  ['comic inside a serious book', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6);
    s.draw(part().poly([[1, 6], [15, 9], [16, 9], [30, 6], [30, 27], [16, 30], [15, 30], [1, 27]], 'N').outline());
    const p = part().poly([[3, 4], [15, 7], [15, 27], [3, 24]], 'W').poly([[28, 4], [16, 7], [16, 27], [28, 24]], 'W').outline().line(15, 7, 15, 27, 'S').line(16, 7, 16, 27, 'K');
    p.poly([[5, 7], [13, 9], [13, 15], [5, 13]], 'R').poly([[5, 15], [8, 16], [8, 22], [5, 21]], 'C').poly([[10, 16], [13, 17], [13, 24], [10, 23]], 'Y').star(9, 11, 2.6, 'Y');
    p.poly([[18, 9], [21, 8], [21, 15], [18, 16]], 'P').poly([[23, 8], [26, 7], [26, 14], [23, 15]], 'Y').poly([[18, 18], [26, 16], [26, 22], [18, 24]], 'B').circ(22, 20, 2, 'W');
    return s.draw(p);
  }],
  ['biscuit raid', () => {
    const s = scene(S, S, 'V').dots('B', 7, 6, { y1: 20 }).band(27, 27, 'K').band(28, 31, 'N');
    for (const [x, y] of [[23, 13], [16, 11], [9, 12]]) s.draw(part().circ(x, y, 4, 'A').outline().px('N', [x - 1, y - 2], [x + 1, y], [x - 2, y + 1]));
    s.draw(part().line(30, 0, 20, 6, 'G', 4).ell(17, 7, 3.6, 2.6, 'G').outline().edge('G', 'D', 'r', { against: 'K' }));
    const j = part().rrect(5, 14, 27, 29, 2, 'R').outline().edge('R', 'U', 'br', shade2).rect(5, 17, 27, 17, 'Y').rect(5, 26, 27, 26, 'Y').heart(16, 19, 6, 'W'); s.draw(j);
    return s.draw(part().poly([[1, 22], [4, 17], [6, 28], [2, 29]], 'Y').outline()).draw(part().rect(27, 29, 28, 30, 'A').outline());
  }],
  ['teapot in a disguise', () => {
    const s = scene(S, S, 'C').stripes('W', 8, 3).band(26, 26, 'K').band(27, 31, 'O');
    s.draw(part().arc(25, 16, 4.6, 5, 270, 450, 'M', 2).outline()).draw(part().poly([[8, 21], [1, 12], [4, 11], [9, 15]], 'M').outline());
    const t = part().ell(16, 18, 10, 9, 'M').outline().edge('M', 'U', 'br', shade2); s.draw(t);
    s.draw(part().ell(16, 8, 9, 1.6, 'K').rect(11, 1, 21, 8, 'K').outline('S').rect(11, 5, 21, 6, 'R'));
    s.draw(part().circ(12, 15, 3, 'W').circ(20, 15, 3, 'W').outline().rect(12, 15, 12, 16, 'K').rect(20, 15, 20, 16, 'K'));
    return s.rows(10, 20, ['.NNNN.NNNN..', 'NNNNNNNNNNN.', 'NN..NNN..NN.']);
  }],
  ['tiptoe by torchlight', () => {
    const s = scene(S, S, 'V').poly([[13, 21], [31, 11], [31, 29], [13, 23]], 'Y').band(28, 28, 'K').band(29, 31, 'N').px('W', [3, 3], [27, 4], [22, 2]).circ(27, 5, 0, 'W');
    stand(s, him({ arms: 'none' }), 9, 29);
    s.draw(part().rect(14, 20, 19, 23, 'R').rect(20, 19, 21, 24, 'S').outline()).draw(part().rect(12, 21, 14, 23, 'G').outline());
    return s.draw(part().ell(28, 24, 3, 3, 'A').outline().px('N', [27, 23], [29, 25], [28, 22]));
  }],
  ['bent spoons', () => {
    const s = scene(S, S, 'U').stripes('R', 8, 2).band(29, 31, 'K');
    const sp = (pts, bx, by) => { const p = part().curve(...pts, 'S', 3).ell(bx, by, 4, 5, 'S').outline(); p.edge('S', 'W', 'l', { against: 'K' }).ell(bx + .5, by, 2, 3, 'V').px('W', [bx - 1, by - 2]); s.draw(p); };
    sp([[6, 27], [6, 16], [8, 11]], 8, 7); sp([[15, 27], [22, 20], [17, 11]], 17, 7); sp([[24, 27], [31, 18], [26, 11]], 26, 7);
    return s.draw(part().rect(2, 25, 29, 29, 'Y').outline().edge('Y', 'O', 'b', shade2));
  }],
  ['cheese on a string', () => {
    const s = scene(S, S, 'A').stripes('W', 8, 2, { y1: 24 }).band(26, 26, 'K').band(27, 31, 'P');
    s.line(24, 0, 24, 8, 'K');
    const c = part().poly([[17, 8], [30, 6], [30, 15], [17, 15]], 'Y').outline().edge('Y', 'O', 'b', shade2).circ(22, 11, 1.5, 'O').circ(27, 9, 1, 'O'); s.draw(c);
    const m = part().ell(10, 21, 7, 6, 'S').ell(14, 15, 4.6, 4, 'S').circ(10, 11, 3, 'S').circ(17, 10, 2.6, 'S').outline().edge('S', 'V', 'br', { against: 'K' }).circ(10, 11, 1.4, 'M').rect(14, 13, 14, 14, 'K').rect(17, 13, 17, 14, 'K').rect(18, 16, 19, 17, 'M').ell(11, 22, 3.4, 3.4, 'W');
    s.draw(m).draw(part().curve([4, 25], [-3, 18], [3, 14], 'M', 1)).draw(part().rect(6, 26, 9, 27, 'M').rect(13, 26, 16, 27, 'M').outline());
    return s;
  }],
  ['which one is friggle', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { y1: 22 }).band(25, 25, 'K').band(26, 31, 'P');
    put(s, gang('friggle'), 7.5, 29); stand(s, him({}), 21.5, 29);
    return s.draw(part().rows(20, 23, ['RRR', '.R.', '.R.', 'RRR'])).rect(14, 2, 17, 2, 'R').rect(18, 3, 18, 5, 'R').rect(16, 6, 17, 6, 'R').rect(15, 7, 15, 8, 'R').rect(15, 10, 15, 11, 'R');
  }],
  ['rubber chicken', () => {
    const s = scene(S, S, 'B').stripes('C', 8, 3);
    const c = part().curve([20, 21], [19, 11], [11, 8], 'Y', 5).ell(21, 22, 7, 6, 'Y').circ(10, 8, 4.4, 'Y').outline().edge('Y', 'O', 'br', shade2);
    s.draw(part().line(24, 26, 28, 31, 'O', 2).line(18, 27, 16, 31, 'O', 2).outline()).draw(part().circ(9, 3, 1.8, 'R').circ(13, 4, 1.8, 'R').outline()).draw(part().poly([[6, 7], [1, 9], [6, 11]], 'O').outline().px('K', [3, 9], [4, 9], [5, 9])).draw(c);
    return s.rect(9, 7, 10, 8, 'K').draw(part().ell(7, 14, 1.4, 2, 'R').outline()).draw(part().ell(23, 21, 3.4, 2.4, 'Y').outline().edge('Y', 'O', 'b', { against: 'K' }));
  }],
  ['scone with a fuse', () => {
    const s = scene(S, S, 'P').stripes('V', 8, 2, { y1: 25 }).band(27, 27, 'K').band(28, 31, 'C');
    s.draw(part().ell(15.5, 28, 14, 2, 'W').outline());
    const c = part().rrect(5, 19, 26, 27, 3, 'A').outline().edge('A', 'N', 'br', shade2); s.draw(c).draw(part().rrect(4, 16, 27, 20, 1, 'W').rect(6, 17, 25, 18, 'R').outline());
    s.draw(part().ell(15.5, 13, 10.6, 5, 'A').outline().edge('A', 'N', 'br', { against: 'K' }).px('N', [10, 12], [14, 10], [20, 12], [17, 14]));
    s.curve([15, 8], [15, 3], [21, 4], 'K', 2);
    return s.draw(part().star(24, 4, 4, 'Y').outline('O'));
  }],
  ['a very convincing letter', () => {
    const s = scene(S, S, 'N').where((x, y) => y % 8 === 3, 'K');
    const p = part().rect(4, 2, 24, 28, 'W').outline().edge('W', 'S', 'br', { against: 'K' });
    for (const [y, w] of [[6, 13], [9, 15], [12, 11], [15, 14]]) for (let x = 7; x < 7 + w; x += 4) p.rect(x, y, x + 2, y, 'B');
    p.circ(12, 21, 3.4, 'K').px('K', [7, 19], [17, 23], [16, 18], [9, 25]).draw(part().circ(20, 24, 2.6, 'R').outline());
    s.draw(p);
    return s.draw(part().poly([[31, 1], [31, 8], [23, 18], [21, 18], [22, 14]], 'G').outline().edge('G', 'D', 'r', { against: 'K' }).line(22, 17, 30, 4, 'Y'));
  }],
  ['plotting by moonlight', () => {
    const s = scene(S, S, 'K').rect(3, 2, 28, 26, 'V').circ(16, 12, 10, 'Y').circ(13, 9, 1.5, 'O').circ(20, 15, 2, 'O').px('W', [5, 5], [26, 6], [5, 20], [26, 22]);
    s.band(26, 26, 'K').band(27, 31, 'P');
    return stand(s, him({ mood: 'happy' }), 15, 27);
  }],
  ['the great escape from the box', () => {
    const s = scene(S, S, 'G').dots('Y', 7, 6, { y1: 22 }).band(25, 25, 'K').band(26, 31, 'B');
    s.draw(part().poly([[4, 15], [0, 9], [7, 8], [10, 14]], 'A').poly([[27, 15], [31, 9], [24, 8], [21, 14]], 'A').outline());
    stand(s, him({ mood: 'happy' }), 15, 19);
    const b = part().rect(4, 16, 27, 29, 'O').outline().edge('O', 'N', 'br', shade2).rect(14, 17, 17, 29, 'A').rect(7, 21, 11, 25, 'W').heart(7, 21, 5, 'R');
    return s.draw(b);
  }],
  ['future plans', () => {
    const s = scene(S, S, 'N').dots('A', 3, 3);
    s.draw(part().rect(3, 3, 28, 28, 'B').outline()).draw(part().circ(4, 4, 1.6, 'R').outline()).draw(part().circ(27, 4, 1.6, 'R').outline());
    for (let k = 8; k < 28; k += 5) s.where((x, y) => (x === k || y === k) && s.get(x, y) === 'B', 'C');
    const f = part().ell(15.5, 15, 7.5, 5, 'K').circ(11, 10, 3, 'K').circ(20, 10, 3, 'K').rect(10, 19, 21, 25, 'P').outline('W');
    f.rect(10, 9, 12, 11, 'R').rect(19, 9, 21, 11, 'R').rows(12, 16, ['W.....W', '.WWWWW.']).line(13, 20, 11, 25, 'V').line(18, 20, 20, 25, 'V');
    return s.draw(f);
  }],
  ['it is i, friggle', () => {
    const s = scene(S, S, 'C').stripes('W', 9, 2, { y1: 25 }).band(27, 27, 'K').band(28, 31, 'O');
    stand(s, big('original'), 13.5, 30);
    return s.draw(part().poly([[12, 20], [15, 20], [14, 21.5], [15.5, 25], [13.5, 27], [11.5, 25], [13, 21.5]], 'R').outline());
  }],
];
