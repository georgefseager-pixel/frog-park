// Little Ebi (the Life in the Corner DLC): First little things. 28 x 28.
// She is a baby, and very small: an egg cup is a bath, a strawberry is an armful and a puddle is the sea.
// Little Ebi herself always comes from corner-kit.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './corner-kit.mjs';

const S = 28;
const part = () => layer(S, S);
const her = (o) => mid('littleebi', o), close = (o) => big('littleebi', o);

export const pictures = [
  ['peekaboo box', () => {
    const s = scene(S, S, 'C').dots('W', 8, 6, { y1: 18 }).band(21, 21, 'K').band(22, 27, 'P');
    s.draw(part().poly([[4, 14], [0, 8], [6, 7], [9, 13]], 'A').poly([[23, 14], [27, 8], [21, 7], [18, 13]], 'A').outline());
    stand(s, her({ mood: 'happy' }), 13.5, 17);
    const b = part().rect(4, 14, 23, 25, 'N').outline().edge('N', 'A', 'tl', { against: 'K' });
    b.rect(12, 15, 15, 24, 'A').heart(13.5, 17, 5, 'R');
    return s.draw(b);
  }],
  ['one knitted bootie', () => {
    const s = scene(S, S, 'Y').stripes('W', 8, 2).band(22, 22, 'K').band(23, 27, 'O');
    const b = part().rrect(6, 6, 15, 22, 2, 'C').ell(17, 18.5, 7.5, 5, 'C').rect(6, 19, 23, 23, 'C').outline();
    b.edge('C', 'B', 'br', { against: 'K', depth: 2 }).dither(7, 13, 22, 21, 'C', 'W');
    b.draw(part().rrect(4, 4, 17, 8, 2, 'W').outline().edge('W', 'S', 'b', { against: 'K' }));
    b.draw(part().rows(8, 9, ['RR...RR', 'RRR.RRR', '.RRMRR.', 'RRR.RRR', 'RR...RR']).outline());
    return s.draw(b);
  }],
  ['little ebi in an egg cup', () => {
    const s = scene(S, S, 'P').dots('M', 8, 7).band(23, 23, 'K').band(24, 27, 'W');
    stand(s, close({ mood: 'happy' }), 13.5, 22);
    const c = part().ell(13.5, 15, 11, 8, 'C').rect(0, 0, 27, 15, '.').rect(11, 22, 16, 24, 'C').ell(13.5, 25, 6, 1.4, 'C').outline().edge('C', 'B', 'br', { against: 'K', depth: 2 });
    c.rect(4, 18, 23, 18, 'W', 0).where((x, y) => y === 18 && c.get(x, y) === 'W' && (x < 4 || x > 23), 'K').px('W', [6, 20], [7, 21]);
    return s.draw(c);
  }],
  ['drop on a leaf', () => {
    const s = scene(S, S, 'A').circ(23, 4, 5, 'Y').circ(2, 9, 3, 'W').circ(5, 8, 2.5, 'W');
    const l = part().poly([[0, 23], [6, 17], [16, 16], [26, 20], [22, 25], [10, 27], [0, 27]], 'G').outline().edge('G', 'D', 'b', { depth: 2 });
    l.line(1, 24, 22, 21, 'D').line(8, 23, 11, 18, 'D').line(15, 22, 17, 18, 'D');
    s.draw(l);
    const d = part().circ(13, 14, 7.2, 'C').poly([[13, 1], [8, 9], [18, 9]], 'C').outline().edge('C', 'B', 'br', { against: 'K', depth: 2 });
    d.px('W', [9, 11], [9, 12], [10, 10], [9, 13]).rect(10, 13, 10, 14, 'K').rect(16, 13, 16, 14, 'K').px('K', [12, 16], [13, 17], [14, 16]).px('M', [8, 16], [18, 16], [9, 16], [17, 16]);
    return s.draw(d);
  }],
  ['wooden shape sorter', () => {
    const s = scene(S, S, 'M').band(21, 21, 'K').band(22, 27, 'W');
    const b = part().poly([[2, 11], [7, 6], [25, 6], [21, 11]], 'A').poly([[21, 11], [25, 6], [25, 20], [21, 25]], 'N').rect(2, 11, 21, 25, 'A').outline();
    b.line(2, 11, 21, 11, 'K').line(21, 11, 21, 25, 'K').line(21, 11, 25, 6, 'K');
    b.rect(4, 14, 8, 18, 'K').circ(15, 16, 2.6, 'K').poly([[11.5, 19], [8, 24], [15, 24]], 'K').rect(17, 20, 19, 23, 'K');
    s.draw(b);
    s.draw(part().star(14, 4.5, 5, 'Y', 0.5).outline());
    s.draw(part().rect(1, 23, 5, 26, 'B').outline()).draw(part().circ(24.5, 24.5, 2, 'R').outline());
    return s;
  }],
  ['wind-up chick', () => {
    const s = scene(S, S, 'B').dots('C', 7, 6, { y1: 20 }).band(22, 22, 'K').band(23, 27, 'G');
    s.draw(part().rect(22, 15, 24, 16, 'S').rect(24, 11, 26, 14, 'S').rect(24, 17, 26, 20, 'S').outline());
    const c = part().ell(12.5, 14, 9.5, 9, 'Y').poly([[11, 6], [10, 2], [13, 4], [15, 2], [15, 6]], 'Y').outline().edge('Y', 'O', 'br', { against: 'K', depth: 2 });
    c.rect(6, 11, 7, 13, 'K').rect(14, 11, 15, 13, 'K').px('W', [6, 11], [14, 11]).rows(8, 14, ['OOOOO', '.OOO.', '..O..']).rect(3, 15, 5, 16, 'M').rect(16, 15, 18, 16, 'M').arc(19, 16, 3, 3, 90, 200, 'K');
    s.draw(c);
    return s.draw(part().rect(6, 23, 10, 24, 'O').rect(14, 23, 18, 24, 'O').outline());
  }],
  ['aeroplane spoon', () => {
    const s = scene(S, S, 'B').cloud(5, 9, 9, 'W').cloud(24, 27, 9, 'W').cloud(3, 25, 7, 'W');
    s.draw(part().rrect(1, 13, 26, 17, 2, 'R').outline().edge('R', 'U', 'b', { against: 'K' }).circ(4, 15, 1, 'W').circ(23, 15, 1, 'W'));
    s.draw(part().rrect(8, 22, 19, 25, 1, 'R').outline().edge('R', 'U', 'b', { against: 'K' }));
    s.draw(part().rect(12, 11, 15, 26, 'S').outline().rect(12, 11, 12, 26, 'W'));
    s.draw(part().ell(13.5, 6.5, 6.5, 6, 'S').outline().ell(13.5, 6.5, 4.8, 4.4, 'Y').edge('Y', 'O', 'br').px('W', [11, 4], [12, 4], [11, 5]));
    return s;
  }],
  ['high chair', () => {
    const s = scene(S, S, 'G').stripes('Y', 6, 2, { y1: 21 }).band(22, 22, 'K').band(23, 27, 'A');
    s.draw(part().line(8, 14, 4, 26, 'N', 2).line(19, 14, 23, 26, 'N', 2).rect(6, 21, 21, 22, 'N').outline());
    s.draw(part().rrect(5, 1, 22, 16, 3, 'R').outline().edge('R', 'U', 'br', { against: 'K' }));
    stand(s, her({ mood: 'happy', arms: 'none' }), 13.5, 15);
    s.draw(part().rrect(3, 14, 24, 17, 1, 'W').outline().edge('W', 'S', 'b', { against: 'K' }));
    return s.draw(part().rect(5, 12, 9, 13, 'C').outline()).draw(part().circ(21, 12.5, 1.4, 'O').outline());
  }],
  ['dandelion seed ride', () => {
    const s = scene(S, S, 'B').band(20, 27, 'C').cloud(4, 21, 8, 'W').cloud(25, 18, 7, 'W');
    s.line(13, 9, 13, 16, 'N').line(14, 9, 14, 16, 'N');
    for (const [x, y] of [[2, 7], [6, 3], [13.5, 1.5], [21, 3], [25, 7]]) { s.line(13.5, 10, x, y, 'S'); s.draw(part().ell(x, y, 2.2, 1.6, 'W')); }
    stand(s, her({ mood: 'happy' }), 13.5, 26);
    return s;
  }],
  ['rainbow xylophone', () => {
    const s = scene(S, S, 'W').dots('A', 6, 6);
    s.draw(part().poly([[1, 9], [26, 12], [26, 14], [1, 13]], 'N').poly([[1, 20], [26, 17], [26, 19], [1, 24]], 'N').outline());
    ['R', 'O', 'Y', 'G', 'B', 'P'].forEach((c, i) => { const x = 2 + i * 4, d = i; s.draw(part().rrect(x, 5 + d, x + 2, 26 - d, 1, c).outline().px('K', [x + 1, 10 + (d >> 1)], [x + 1, 21 - (d >> 1)])); });
    s.draw(part().line(17, 1, 25, 7, 'N', 1).circ(16, 2, 2.2, 'R').outline());
    return s;
  }],
  ['first puddle', () => {
    const s = scene(S, S, 'G').band(0, 9, 'C').band(10, 10, 'K').px('D', [3, 14], [4, 13], [23, 13], [24, 14], [2, 25], [25, 25], [12, 12], [18, 12], [7, 12]);
    s.circ(23, 3, 2.6, 'Y');
    s.draw(part().ell(13.5, 21, 12, 5.5, 'B').outline('N').edge('B', 'V', 't', { against: 'N' }));
    s.arc(13.5, 21, 8.5, 3.6, 10, 170, 'C').px('W', [5, 20], [6, 19], [21, 23], [22, 22]);
    stand(s, her({ mood: 'happy' }), 13.5, 21);
    for (const [x, y] of [[4, 13], [2, 17], [23, 16], [25, 12], [6, 9], [21, 9]]) s.draw(part().rect(x, y, x, y + 1, 'C').outline('B'));
    return s;
  }],
  ['pull-along hippo', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 6, { y1: 19 }).band(22, 22, 'K').band(23, 27, 'C');
    s.curve([0, 20], [1, 14], [4, 16], 'R');
    const h = part().ell(17, 12.5, 9, 7, 'P').ell(8, 13, 6, 6, 'P').ell(6.5, 15.5, 5, 3.6, 'P').circ(7, 6, 1.6, 'P').circ(12, 6, 1.6, 'P').rect(10, 17, 13, 20, 'P').rect(20, 17, 23, 20, 'P').outline().edge('P', 'V', 'br', { against: 'K', depth: 2 });
    h.rect(8, 10, 8, 11, 'K').px('K', [4, 14], [7, 14]).arc(6.5, 14.5, 4, 3, 40, 130, 'K').px('M', [10, 13], [11, 13], [10, 14], [11, 14]).px('W', [4, 18], [5, 18]);
    s.draw(h).draw(part().rect(4, 21, 25, 22, 'N').outline());
    for (const x of [8, 21]) s.draw(part().circ(x, 24, 2.4, 'R').outline().px('W', [x, 24]));
    return s;
  }],
  ['giraffe height chart', () => {
    const s = scene(S, S, 'M').band(23, 23, 'K').band(24, 27, 'N');
    const g = part().rect(5, 6, 9, 25, 'Y').ell(9, 5, 5, 3.4, 'Y').poly([[3, 3], [1, 1], [5, 2]], 'Y').rect(6, 1, 6, 2, 'N').rect(9, 1, 9, 2, 'N').outline().edge('Y', 'O', 'r', { against: 'K' });
    g.px('K', [9, 4], [9, 5]).px('N', [12, 5], [6, 10], [7, 10], [6, 11], [8, 14], [8, 15], [7, 15], [6, 19], [6, 18], [8, 22], [7, 22], [7, 23]);
    s.draw(g);
    for (let y = 9; y < 23; y += 3) s.rect(12, y, y % 2 ? 15 : 14, y, 'K');
    stand(s, her({}), 20, 25);
    s.rect(12, 11, 25, 11, 'R');
    return s;
  }],
  ['little ebi and the strawberry', () => {
    const s = scene(S, S, 'C').band(21, 21, 'K').band(22, 27, 'W').dots('M', 6, 3, { y0: 23, only: 'W' });
    const b = part().poly([[5, 9], [22, 9], [21, 17], [14, 25], [13, 25], [6, 17]], 'R').ell(13.5, 10, 9.5, 5, 'R').outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
    for (const [x, y] of [[7, 11], [12, 13], [18, 11], [21, 13], [9, 16], [16, 17]]) b.rect(x, y, x, y + 1, 'Y');
    b.draw(part().poly([[13.5, 8], [5, 7], [8, 3], [13.5, 5], [19, 3], [22, 7]], 'G').rect(13, 1, 14, 4, 'G').outline().edge('G', 'D', 'b', { against: 'K' }));
    s.draw(b);
    return stand(s, her({ mood: 'happy' }), 20, 26);
  }],
  ['cloud night light', () => {
    const s = scene(S, S, 'V').px('Y', [3, 4], [24, 3], [9, 2], [26, 12], [1, 14]).band(23, 23, 'K').band(24, 27, 'N');
    s.ell(13.5, 13, 13, 9.5, 'P');
    const c = part().circ(8, 14, 5, 'W').circ(14, 10, 6, 'W').circ(20, 14, 5, 'W').rect(5, 14, 23, 19, 'W').outline().edge('W', 'C', 'br', { against: 'K', depth: 2 });
    c.px('K', [9, 14], [10, 15], [11, 14], [16, 14], [17, 15], [18, 14], [13, 17], [14, 17]).px('M', [8, 16], [7, 16], [19, 16], [20, 16]);
    s.draw(c).draw(part().rect(8, 21, 19, 23, 'Y').outline());
    return s.draw(part().star(24, 7, 2.6, 'Y').outline());
  }],
  ['little ebi catches a snowflake', () => {
    const s = scene(S, S, 'B').band(23, 27, 'S').px('S', [2, 5], [25, 3], [3, 16], [24, 15], [1, 11], [26, 9], [4, 1], [22, 1]);
    s.line(13, 0, 13, 10, 'W').line(8, 5, 18, 5, 'W').line(9, 1, 17, 9, 'W').line(17, 1, 9, 9, 'W').px('W', [12, 1], [14, 1], [12, 9], [14, 9], [9, 4], [9, 6], [17, 4], [17, 6]).px('C', [13, 5], [12, 5], [14, 5], [13, 4], [13, 6]);
    stand(s, her({ mood: 'happy' }), 13, 26);
    return s.rect(8, 22, 18, 23, 'R').rect(16, 24, 17, 25, 'R');
  }],
  ['asleep in a mitten', () => {
    const s = scene(S, S, 'V').px('Y', [3, 3], [23, 4], [25, 10], [2, 11], [6, 1]).band(24, 24, 'K').band(25, 27, 'P');
    stand(s, her({ mood: 'asleep', arms: 'none' }), 11, 14);
    const m = part().rrect(4, 12, 18, 26, 4, 'R').ell(20, 18, 4.5, 3, 'R').rect(4, 12, 18, 20, 'R').outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
    m.rows(7, 17, ['W.W.W.W.W', '.W.W.W.W.', '.........', 'W.W.W.W.W']);
    m.draw(part().rrect(3, 10, 19, 13, 1, 'W').outline().edge('W', 'S', 'b', { against: 'K' }));
    return s.draw(m);
  }],
  ['thimble hat', () => {
    const s = scene(S, S, 'M').stripes('W', 9, 2).band(24, 24, 'K').band(25, 27, 'B');
    stand(s, close({}), 13.5, 26);
    const h = part().poly([[9, 1], [18, 1], [20, 9], [7, 9]], 'S').rect(6, 10, 21, 11, 'S').outline().edge('S', 'V', 'r', { against: 'K' }).edge('S', 'W', 'l', { against: 'K' });
    h.dither(10, 2, 17, 8, 'S', 'W').rect(6, 9, 21, 9, 'K');
    return s.draw(h);
  }],
  ['tiny wellies', () => {
    const s = scene(S, S, 'C').band(20, 20, 'K').band(21, 27, 'G').px('B', [3, 3], [3, 4], [12, 2], [12, 3], [24, 5], [24, 6], [2, 13], [2, 14], [25, 14], [25, 15], [14, 8], [14, 9]);
    const w = (x, y) => { const b = part().rect(x, y, x + 6, y + 13, 'Y').rrect(x, y + 10, x + 10, y + 15, 2, 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }); b.rect(x, y, x + 6, y + 1, 'W').rect(x, y + 15, x + 10, y + 15, 'N').px('W', [x + 1, y + 4], [x + 1, y + 5], [x + 1, y + 6]).rows(x + 2, y + 5, ['R.R', 'RRR', '.R.']); return b; };
    return s.draw(w(3, 6)).draw(w(14, 9));
  }],
  ['sock puppet dragon', () => {
    const s = scene(S, S, 'U').rect(0, 0, 3, 27, 'R').rect(24, 0, 27, 27, 'R').rect(3, 0, 3, 27, 'K').rect(24, 0, 24, 27, 'K');
    for (const [x, y] of [[19, 5], [21, 10], [21, 15], [21, 20], [21, 25]]) s.draw(part().circ(x, y, 1.8, 'O').outline());
    const d = part().rrect(12, 6, 20, 27, 3, 'G').rrect(6, 6, 20, 10, 2, 'G').rrect(7, 12, 18, 15, 2, 'G').outline().edge('G', 'D', 'r', { against: 'K', depth: 2 });
    d.rect(7, 11, 14, 11, 'M').rect(7, 12, 14, 12, 'M').px('K', [7, 8]);
    for (const y of [18, 22, 26]) d.rect(12, y, 20, y + 1, 'Y');
    s.draw(d);
    return s.draw(part().circ(13, 5, 2.4, 'W').outline().rect(12, 5, 13, 6, 'K'));
  }],
  ['little ebi in a bubble', () => {
    const s = scene(S, S, 'M').dots('W', 9, 9, { y0: 1 });
    const b = part().circ(13.5, 13.5, 12.5, 'C').outline('B'); s.draw(b);
    s.arc(13.5, 13.5, 10.5, 10.5, 190, 250, 'W', 2).arc(13.5, 13.5, 11, 11, 20, 70, 'P', 2);
    stand(s, her({ mood: 'happy' }), 13.5, 21);
    return s.draw(part().circ(25, 25, 1.6, 'C').outline('B'));
  }],
  ['acorn cup boat', () => {
    const s = scene(S, S, 'A').circ(22, 5, 3.4, 'Y').band(19, 27, 'B');
    s.rect(13, 1, 14, 18, 'N').rect(12, 0, 12, 18, 'K').rect(15, 0, 15, 18, 'K');
    s.draw(part().poly([[16, 2], [25, 8], [16, 13]], 'G').outline().line(16, 8, 23, 8, 'D'));
    stand(s, her({ mood: 'happy' }), 8, 20);
    const c = part().ell(12, 17, 11, 7, 'N').rect(0, 0, 27, 17, '.').outline().dither(1, 18, 23, 24, 'N', 'O');
    s.draw(c);
    s.where((x, y) => y >= 23, 'B');
    for (const [x, y] of [[0, 23], [8, 23], [16, 23], [24, 23], [4, 26], [14, 26], [22, 26]]) s.rect(x, y, x + 3, y, 'C');
    return s;
  }],
  ['cake with one candle', () => {
    const s = scene(S, S, 'P').px('Y', [3, 4], [24, 3], [5, 10], [22, 10]).px('C', [8, 2], [20, 5], [2, 13], [25, 14]).px('G', [6, 7], [23, 7], [18, 1], [9, 6], [1, 8]).band(23, 27, 'B').band(22, 22, 'K');
    s.draw(part().ell(13.5, 25, 12, 1.8, 'W').outline());
    const c = part().rect(4, 14, 23, 24, 'A').outline().edge('A', 'N', 'r', { against: 'K', depth: 2 }).rect(4, 19, 23, 20, 'R');
    c.draw(part().rrect(3, 11, 24, 15, 2, 'M').rect(6, 16, 8, 17, 'M').rect(13, 16, 15, 16, 'M').rect(19, 16, 21, 18, 'M').outline().px('W', [6, 12], [7, 12], [5, 13]));
    s.draw(c);
    s.draw(part().rect(12, 5, 15, 10, 'W').outline().px('C', [12, 6], [13, 7], [14, 8], [15, 9], [12, 9], [15, 6]));
    return s.draw(part().ell(13.5, 2, 1.6, 2, 'Y').px('O', [13, 3], [14, 3]).outline());
  }],
  ['ladybird visitor', () => {
    const s = scene(S, S, 'C').circ(4, 4, 2.6, 'W').circ(7, 4, 2, 'W').band(18, 18, 'K').band(19, 27, 'G');
    s.line(16, 13, 13, 9, 'K').line(17, 12, 17, 8, 'K').draw(part().ell(17, 16, 4, 4, 'K'));
    const l = part().ell(20.5, 18, 6, 6.4, 'R').rect(0, 24, 27, 27, '.').outline().edge('R', 'U', 'br', { against: 'K' });
    l.line(21, 12, 21, 23, 'K').rect(17, 15, 18, 16, 'K').rect(17, 20, 18, 21, 'K').rect(24, 15, 25, 16, 'K').rect(24, 20, 25, 21, 'K');
    s.draw(l).px('W', [15, 15], [15, 16]);
    s.rect(17, 25, 18, 25, 'K').rect(23, 25, 24, 25, 'K');
    return stand(s, her({}), 7, 26);
  }],
  ['crayon drawing of the sun', () => {
    const s = scene(S, S, 'N').where((x, y) => y % 7 === 0, 'K');
    s.draw(part().rect(2, 2, 22, 22, 'W').outline());
    for (let a = 0; a < 360; a += 45) { const r = (a * Math.PI) / 180; s.line(12 + Math.cos(r) * 6.5, 11 + Math.sin(r) * 6.5, 12 + Math.cos(r) * 9, 11 + Math.sin(r) * 9, 'O'); }
    s.circ(12, 11, 5, 'Y').arc(12, 11, 5, 5, 0, 360, 'O').px('K', [10, 10], [14, 10], [10, 13], [11, 14], [12, 14], [13, 14], [14, 13]);
    s.rect(3, 22, 21, 22, 'G').px('G', [4, 21], [7, 21], [18, 21], [20, 21]);
    const c = part().line(17, 25, 24, 18, 'R', 3).outline().px('U', [20, 23], [21, 22], [22, 21]);
    return s.draw(c).draw(part().rect(3, 24, 11, 26, 'B').outline().rect(5, 24, 6, 26, 'C'));
  }],
  ['rocking sheep', () => {
    const s = scene(S, S, 'P').dots('M', 7, 6, { y1: 20 }).band(23, 23, 'K').band(24, 27, 'A');
    s.draw(part().arc(13.5, 11, 14, 14, 35, 145, 'R', 2).outline());
    s.draw(part().rect(8, 16, 10, 22, 'N').rect(18, 16, 20, 22, 'N').outline());
    const b = part(); for (const [x, y, r] of [[10, 13, 4], [15, 10, 4.4], [20, 12, 4.4], [21, 16, 3.4], [15, 16, 4], [10, 16, 3]]) b.circ(x, y, r, 'W');
    b.outline().edge('W', 'S', 'br', { against: 'K', depth: 2 }); s.draw(b);
    s.draw(part().rrect(2, 7, 9, 15, 3, 'N').rect(10, 8, 11, 9, 'N').outline().rect(4, 10, 4, 11, 'K').rect(7, 10, 7, 11, 'K').px('M', [3, 13], [8, 13]));
    return s.draw(part().circ(6, 6, 2.4, 'W').circ(9, 6, 1.8, 'W').outline());
  }],
  ['under a toadstool in the rain', () => {
    const s = scene(S, S, 'B').band(22, 22, 'K').band(23, 27, 'G');
    for (const [x, y] of [[2, 2], [25, 1], [1, 15], [26, 14], [3, 19], [25, 19], [22, 0], [6, 0]]) s.rect(x, y, x, y + 1, 'C');
    s.draw(part().rect(4, 11, 8, 25, 'A').outline().edge('A', 'N', 'r', { against: 'K' }));
    stand(s, her({ mood: 'happy' }), 17, 25);
    const c = part().ell(13.5, 12, 13, 11, 'R').rect(0, 11, 27, 27, '.').outline().edge('R', 'U', 'b', { against: 'K' });
    c.circ(8, 6, 1.8, 'W').circ(15, 4, 2, 'W').circ(21, 8, 1.6, 'W').px('W', [3, 9], [4, 9], [12, 9], [13, 9]);
    return s.draw(c);
  }],
  ['paper crown', () => {
    const s = scene(S, S, 'V').dots('P', 7, 6).band(24, 24, 'K').band(25, 27, 'M');
    stand(s, close({ mood: 'happy' }), 13.5, 26);
    const c = part().poly([[6, 10], [5, 2], [10, 6], [13.5, 0], [17, 6], [22, 2], [21, 10]], 'G').outline().edge('G', 'D', 'br', { against: 'K' });
    c.circ(13.5, 7, 1.4, 'R').px('W', [8, 8], [9, 8], [18, 8], [19, 8], [8, 7], [19, 7]);
    return s.draw(c);
  }],
  ['asleep on the moon', () => {
    const s = scene(S, S, 'V').px('W', [3, 3], [20, 2], [25, 9], [24, 20], [21, 14], [10, 1], [2, 20]).px('C', [16, 6], [26, 15], [4, 9], [22, 24], [1, 14]);
    const m = part().circ(12, 14, 12, 'W').circ(17, 8.5, 10, '.').outline().edge('W', 'S', 'b', { against: 'K', depth: 2 }).circ(5, 17, 1.3, 'S');
    s.draw(m);
    stand(s, her({ mood: 'asleep' }), 14.5, 20);
    return s.draw(part().star(23, 6, 3, 'C').outline('K'));
  }],
  ['little ebi waves hello', () => {
    const s = scene(S, S, 'C').circ(4, 5, 3.4, 'W').circ(8, 4, 2.6, 'W').circ(25, 9, 2.4, 'W').band(21, 21, 'K').band(22, 27, 'G');
    for (const [x, c] of [[2, 'M'], [25, 'P']]) s.px(c, [x - 1, 24], [x + 1, 24], [x, 23], [x, 25]).px('W', [x, 24]);
    s.heart(21.5, 1, 6, 'M');
    return stand(s, close({ mood: 'happy' }), 13.5, 26);
  }],
];
