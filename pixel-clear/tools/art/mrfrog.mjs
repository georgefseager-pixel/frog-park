// Mr Frog: A very long journey. 32 x 32.
// He says he has been round the world. He has been round the house, but he is small and it is large: his kit, and then the
// great sights (the staircase, the laundry mountain, the bathtub sea). Mr Frog himself always comes from duo-kit.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './duo-kit.mjs';

const S = 32;
const part = () => layer(S, S);
const him = (o) => mid('mrfrog', o);
const cloud = (s, x, y, w = 9) => s.cloud(x, y, w, 'W');

export const pictures = [
  ['trusty satchel', () => {
    const s = scene(S, S, 'C').stripes('W', 9, 2).band(26, 26, 'K').band(27, 31, 'G');
    s.draw(part().arc(15.5, 13, 9, 11, 180, 360, 'N', 2).outline());
    const b = part().rrect(4, 11, 27, 28, 3, 'O').outline().edge('O', 'N', 'br', { against: 'K', depth: 2 });
    b.draw(part().poly([[4, 11], [27, 11], [26, 19], [16, 22], [5, 19]], 'O').outline().edge('O', 'N', 'b', { against: 'K' }));
    for (let x = 7; x < 25; x += 3) b.px('Y', [x, 13], [x, 26]);
    b.draw(part().circ(15.5, 19.5, 2.6, 'W').outline().px('K', [15, 19], [16, 20]));
    return s.draw(b);
  }],
  ['striped travelling jumper', () => {
    const s = scene(S, S, 'B').dots('C', 8, 6);
    s.rect(0, 3, 31, 3, 'K').rect(0, 4, 31, 4, 'A');
    const j = part().poly([[10, 6], [21, 6], [29, 12], [26, 19], [23, 17], [23, 28], [8, 28], [8, 17], [5, 19], [2, 12]], 'A').ell(15.5, 6, 4, 3, '.').outline();
    j.where((x, y) => j.get(x, y) === 'A' && y % 5 < 2, 'N').edge('A', 'O', 'r', { against: 'K' });
    j.rect(8, 27, 23, 28, 'W').arc(15.5, 6, 4.6, 3.6, 20, 160, 'W');
    s.draw(j);
    for (const x of [9, 21]) s.draw(part().rect(x, 1, x + 1, 7, 'R').outline());
    return s;
  }],
  ['stick and bundle', () => {
    const s = scene(S, S, 'Y').circ(25, 27, 9, 'O').band(27, 27, 'K').band(28, 31, 'G');
    s.draw(part().line(3, 28, 22, 5, 'N', 3).outline().line(3, 27, 21, 5, 'A'));
    const b = part().circ(20, 15, 8, 'R').poly([[16, 8], [12, 2], [19, 5], [24, 1], [25, 8]], 'R').outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
    for (const [x, y] of [[16, 12], [21, 11], [25, 14], [14, 17], [19, 17], [23, 19], [18, 21]]) b.rect(x, y, x + 1, y + 1, 'W');
    b.rect(16, 7, 24, 7, 'K');
    return s.draw(b);
  }],
  ['map of the back garden', () => {
    const s = scene(S, S, 'N').where((x, y) => y % 8 === 0, 'K');
    const m = part().poly([[2, 6], [11, 3], [20, 6], [29, 3], [29, 25], [20, 28], [11, 25], [2, 28]], 'A').outline();
    m.poly([[4, 8], [10, 6], [10, 12], [4, 14]], 'G').ell(23, 11, 4, 3, 'B').rect(13, 18, 17, 22, 'R').poly([[12, 18], [15, 14], [18, 18]], 'U').rect(14, 20, 15, 22, 'W');
    m.line(11, 4, 11, 24, 'O').line(20, 7, 20, 27, 'O');
    for (const [x, y] of [[6, 17], [7, 19], [9, 21], [12, 24], [16, 25], [19, 23], [22, 21], [24, 18]]) m.rect(x, y, x + 1, y, 'K');
    m.line(23, 13 + 2, 27, 19, 'R', 2).line(27, 15, 23, 19, 'R', 2);
    return s.draw(m);
  }],
  ['sturdy boots', () => {
    const s = scene(S, S, 'G').band(0, 13, 'C').band(25, 25, 'K').band(26, 31, 'N').circ(6, 14, 7, 'D').circ(26, 14, 8, 'D');
    const boot = (x, y) => { const b = part().rrect(x, y, x + 8, y + 15, 1, 'O').rrect(x, y + 9, x + 13, y + 16, 3, 'O').outline().edge('O', 'N', 'br', { against: 'K', depth: 2 }); b.rect(x, y, x + 8, y + 2, 'W').rect(x, y + 15, x + 13, y + 16, 'K'); for (const d of [5, 7, 9]) b.rect(x + 4, y + d, x + 8, y + d, 'Y'); return b; };
    return s.draw(boot(2, 5)).draw(boot(15, 10));
  }],
  ['tin mug of cocoa', () => {
    const s = scene(S, S, 'V').px('W', [3, 4], [27, 3], [29, 13], [2, 15]).px('W', [7, 9], [24, 8]).band(26, 26, 'K').band(27, 31, 'N');
    s.arc(11, 6, 2, 3, 90, 270, 'S').arc(11, 3, 2, 3, 270, 360, 'S').arc(18, 6, 2, 3, 90, 270, 'S').arc(18, 2, 2, 2, 270, 360, 'S');
    s.draw(part().arc(23, 18, 5, 5, 270, 450, 'C', 3).outline());
    const m = part().rrect(5, 11, 23, 28, 2, 'C').outline().edge('C', 'B', 'br', { against: 'K', depth: 2 });
    m.draw(part().ell(14, 11, 9.4, 2.8, 'W').outline().ell(14, 11, 7.4, 1.8, 'N').rect(11, 10, 13, 11, 'W').rect(16, 11, 17, 11, 'W'));
    m.px('W', [8, 16], [8, 17], [8, 18], [12, 21], [18, 17], [16, 24], [9, 25], [12, 22], [19, 18]);
    return s.draw(m);
  }],
  ['explorer hat with a feather', () => {
    const s = scene(S, S, 'M').dots('W', 8, 7).band(25, 25, 'K').band(26, 31, 'U');
    const f = part().poly([[22, 16], [23, 6], [29, 1], [28, 10], [25, 17]], 'C').outline().edge('C', 'B', 'r', { against: 'K' }).line(24, 16, 28, 3, 'W'); s.draw(f);
    const h = part().ell(15.5, 21, 14, 4.4, 'A').outline().edge('A', 'N', 'b', { against: 'K', depth: 2 });
    h.draw(part().rrect(7, 7, 24, 20, 5, 'A').poly([[12, 7], [15.5, 10], [19, 7]], '.').outline().edge('A', 'N', 'r', { against: 'K', depth: 2 }).rect(7, 16, 24, 18, 'R').px('W', [10, 10], [10, 11], [11, 9]));
    return s.draw(h);
  }],
  ['signpost with three arms', () => {
    const s = scene(S, S, 'C').band(24, 24, 'K').band(25, 31, 'G'); cloud(s, 6, 6); cloud(s, 27, 14, 8);
    s.draw(part().rect(14, 2, 17, 29, 'N').outline().rect(14, 2, 14, 29, 'A'));
    const arm = (y, right, c) => part().poly(right ? [[10, y], [25, y], [29, y + 2], [25, y + 5], [10, y + 5]] : [[21, y], [6, y], [2, y + 2], [6, y + 5], [21, y + 5]], c).outline();
    s.draw(arm(4, true, 'Y').rect(13, 6, 22, 7, 'O')).draw(arm(11, false, 'W').rect(9, 13, 18, 14, 'S')).draw(arm(18, true, 'R').rect(13, 20, 22, 21, 'M'));
    return s;
  }],
  ['prize pebble', () => {
    const s = scene(S, S, 'V').dots('P', 8, 6).poly([[8, 0], [23, 0], [30, 31], [1, 31]], 'P');
    const p = part().ell(15.5, 12, 9.5, 6.8, 'S').outline().edge('S', 'V', 'br', { against: 'K', depth: 2 }).px('W', [9, 9], [10, 8], [11, 8], [9, 10], [18, 13], [21, 10], [13, 15]);
    s.draw(part().rrect(3, 18, 28, 25, 3, 'R').outline().edge('R', 'U', 'b', { against: 'K', depth: 2 }).px('Y', [4, 19], [27, 19], [4, 24], [27, 24], [3, 21], [28, 21])).draw(p);
    return s.draw(part().rect(8, 27, 23, 31, 'W').outline().rect(12, 29, 19, 29, 'S')).draw(part().star(27, 5, 3, 'Y').outline());
  }],
  ['cork raft', () => {
    const s = scene(S, S, 'Y').circ(25, 6, 4, 'O').band(20, 31, 'B');
    s.draw(part().rect(20, 3, 21, 20, 'N').outline()).draw(part().poly([[22, 4], [30, 14], [22, 14]], 'W').outline().edge('W', 'S', 'b', { against: 'K' }));
    stand(s, him(), 10, 21);
    for (const x of [3, 11, 19]) s.draw(part().rrect(x, 20, x + 7, 26, 2, 'A').outline().px('N', [x + 2, 22], [x + 5, 24], [x + 4, 21], [x + 2, 25]));
    for (const [x, y] of [[0, 27], [9, 28], [18, 27], [26, 28], [4, 30], [22, 30]]) s.rect(x, y, x + 5, y, 'C');
    return s;
  }],
  ['paper plane passenger', () => {
    const s = scene(S, S, 'B'); cloud(s, 7, 7, 10); cloud(s, 25, 29, 11); cloud(s, 5, 29, 8); s.circ(28, 4, 3, 'Y');
    s.draw(part().poly([[1, 17], [30, 14], [12, 25]], 'S').outline());
    stand(s, him({ mood: 'happy' }), 14, 19);
    s.draw(part().poly([[1, 18], [30, 14], [15, 23]], 'W').poly([[15, 23], [30, 14], [19, 28]], 'C').outline().line(3, 18, 28, 15, 'R').line(16, 22, 26, 16, 'N'));
    return s.px('C', [2, 24], [3, 24], [4, 24], [1, 27], [2, 27]);
  }],
  ['riding a wind-up robot', () => {
    const s = scene(S, S, 'O').stripes('Y', 8, 3, { y1: 25 }).band(27, 27, 'K').band(28, 31, 'N');
    s.draw(part().rect(26, 20, 28, 21, 'Y').rect(28, 17, 30, 24, 'Y').outline());
    stand(s, him({ mood: 'happy' }), 15, 17);
    const r = part().rrect(6, 17, 25, 26, 1, 'S').outline().edge('S', 'V', 'br', { against: 'K', depth: 2 }).rect(9, 19, 12, 22, 'C').rect(19, 19, 22, 22, 'C').rect(10, 20, 11, 21, 'K').rect(20, 20, 21, 21, 'K').rect(13, 24, 18, 24, 'R');
    s.draw(r); for (const x of [6, 17]) s.draw(part().rect(x, 27, x + 8, 29, 'R').outline());
    return s;
  }],
  ['desk lamp lighthouse', () => {
    const s = scene(S, S, 'V').px('W', [3, 3], [9, 5], [28, 24], [25, 27], [2, 13]).poly([[17, 12], [1, 20], [1, 31], [23, 31]], 'Y').band(27, 27, 'K').band(28, 31, 'N').rect(2, 28, 20, 28, 'A');
    s.draw(part().line(25, 26, 27, 16, 'S', 2).line(27, 16, 21, 7, 'S', 2).outline()).draw(part().rrect(20, 25, 30, 28, 1, 'R').outline());
    const h = part().poly([[19, 3], [24, 9], [18, 16], [9, 9]], 'R').outline().edge('R', 'U', 'br', { against: 'K', depth: 2 }); s.draw(h);
    return s.draw(part().poly([[4, 25], [15, 25], [13, 29], [6, 29]], 'W').outline()).draw(part().rect(9, 17, 9, 24, 'N').outline()).draw(part().poly([[10, 18], [14, 23], [10, 23]], 'C').outline());
  }],
  ['the view from the window', () => {
    const s = scene(S, S, 'A').dots('O', 6, 6);
    const w = part().rect(3, 2, 28, 23, 'W').outline().rect(5, 4, 26, 21, 'C').circ(21, 8, 3, 'Y').ell(10, 22, 9, 6, 'G').ell(23, 22, 7, 4, 'G').rect(0, 22, 31, 31, '.').rect(3, 22, 28, 23, 'W').rect(15, 4, 16, 21, 'W');
    w.outline(); s.draw(w).draw(part().rect(0, 25, 31, 28, 'N').outline());
    s.draw(part().poly([[1, 1], [8, 1], [6, 12], [1, 22]], 'R').poly([[30, 1], [23, 1], [25, 12], [30, 22]], 'R').outline().edge('R', 'U', 'r', { against: 'K' }));
    return stand(s, him(), 15.5, 25);
  }],
  ['pocketful of crumbs', () => {
    const s = scene(S, S, 'P').stripes('M', 10, 3);
    const p = part().poly([[3, 7], [28, 7], [27, 25], [15.5, 30], [4, 25]], 'B').outline().edge('B', 'V', 'br', { against: 'K', depth: 2 });
    for (let x = 5; x < 27; x += 3) p.rect(x, 12, x + 1, 12, 'C');
    for (const [x, y] of [[5, 16], [5, 20], [5, 24], [25, 16], [25, 20], [25, 24], [10, 26], [21, 26]]) p.rect(x, y, x + 1, y, 'C');
    for (const [x, y, r, c] of [[9, 5, 4, 'A'], [16, 4, 4.4, 'O'], [23, 6, 3.6, 'A']]) s.draw(part().circ(x, y, r, c).outline().edge(c, 'N', 'br', { against: 'K' }).px('N', [x - 1, y - 1], [x + 1, y + 1]));
    p.rect(3, 7, 28, 9, 'C').rect(3, 10, 28, 10, 'K');
    s.draw(p);
    for (const [x, y] of [[2, 29], [28, 28], [24, 30]]) s.draw(part().rect(x, y, x + 1, y, 'A').outline());
    return s;
  }],
  ['the great staircase', () => {
    const s = scene(S, S, 'Y').stripes('W', 8, 2);
    for (let k = 0; k < 5; k++) { const y = 29 - k * 6, x = k * 7; s.draw(part().rect(x, y, 32, 32, k % 2 ? 'R' : 'R').outline().rect(x, y, 32, y + 1, 'N').rect(x, y + 2, 32, y + 2, 'K')); }
    s.where((x, y) => s.get(x, y) === 'R' && (x + y) % 6 === 0, 'O');
    stand(s, him(), 8, 22);
    return s;
  }],
  ['laundry mountain', () => {
    const s = scene(S, S, 'C').band(27, 27, 'K').band(28, 31, 'N'); cloud(s, 5, 8, 8); cloud(s, 27, 12, 8);
    const heap = (pts, c, lo) => s.draw(part().poly(pts, c).outline().edge(c, lo, 'br', { against: 'K', depth: 2 }));
    heap([[9, 14], [16, 5], [23, 14], [22, 20], [9, 20]], 'W', 'S'); heap([[5, 21], [10, 13], [18, 17], [18, 25], [4, 25]], 'P', 'V'); heap([[16, 23], [19, 14], [26, 18], [28, 25], [16, 26]], 'Y', 'O'); heap([[2, 29], [4, 22], [14, 21], [17, 29]], 'R', 'U'); heap([[14, 29], [17, 22], [27, 22], [30, 29]], 'B', 'V');
    s.dots('W', 4, 3, { y0: 23, only: 'R' }).stripes('C', 4, 1, { only: 'B' });
    return s.draw(part().rect(16, 0, 16, 7, 'N').outline()).draw(part().poly([[17, 1], [24, 3], [17, 5]], 'R').outline());
  }],
  ['the bathtub sea', () => {
    const s = scene(S, S, 'M').checker(0, 31, 4, 'M', 'W').band(28, 28, 'K').band(29, 31, 'V');
    s.draw(part().rect(26, 3, 28, 14, 'S').rect(20, 3, 28, 5, 'S').rect(20, 5, 22, 7, 'S').outline());
    s.rect(3, 13, 28, 17, 'B').rect(3, 13, 28, 13, 'C');
    stand(s, him({ mood: 'happy' }), 12, 20);
    const t = part().rrect(2, 16, 29, 27, 5, 'W').rect(1, 15, 30, 17, 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 2 }); s.draw(t);
    for (const x of [6, 23]) s.draw(part().rect(x, 28, x + 2, 29, 'Y').outline());
    for (const [x, y] of [[4, 13], [22, 12], [26, 13], [19, 14]]) s.draw(part().circ(x, y, 1.5, 'C').outline());
    return s;
  }],
  ['the houseplant jungle', () => {
    const s = scene(S, S, 'Y').circ(16, 9, 8, 'W').band(27, 27, 'K').band(28, 31, 'N');
    const leaf = (x0, y0, cx, cy, x1, y1) => s.draw(part().curve([x0, y0], [cx, cy], [x1, y1], 'G', 5).outline().curve([x0, y0], [cx, cy], [x1, y1], 'D'));
    leaf(15, 24, 13, 6, 3, 8); leaf(16, 24, 18, 6, 28, 8); leaf(16, 24, 15, 8, 16, 3); leaf(14, 25, 8, 14, 2, 19); leaf(17, 25, 24, 14, 29, 19);
    stand(s, him(), 15.5, 27);
    return s.draw(part().poly([[1, 24], [30, 24], [27, 31], [4, 31]], 'O').outline().edge('O', 'N', 'br', { against: 'K', depth: 2 }).rect(1, 24, 30, 25, 'R'));
  }],
  ['the garden hose serpent', () => {
    const s = scene(S, S, 'G').px('D', [3, 4], [4, 3], [27, 5], [28, 4], [3, 28], [28, 27], [15, 30], [5, 15]);
    for (const [x, y] of [[27, 12], [4, 22], [26, 29]]) s.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    const h = part().ell(15, 23, 10, 5, 'O').outline().ell(15, 22.6, 6, 2.2, 'G').outline(); s.draw(h).arc(15, 23, 8.4, 3.7, 0, 360, 'R');
    const n = part().curve([23, 21], [30, 9], [17, 10], 'O', 5).curve([17, 10], [6, 11], [7, 5], 'O', 5).outline(); s.draw(n);
    s.draw(part().rect(4, 1, 10, 5, 'Y').outline());
    return s.rect(6, 6, 6, 8, 'K').rect(9, 6, 9, 8, 'K').px('C', [2, 0], [1, 2], [0, 4], [2, 5], [12, 0], [13, 2], [1, 7]);
  }],
  ['the sphinx is asleep', () => {
    const s = scene(S, S, 'P').dots('V', 7, 6, { y1: 20 }).band(25, 25, 'K').band(26, 31, 'R').rect(0, 29, 31, 29, 'Y');
    const c = part().ell(20, 18, 10, 8, 'O').rrect(4, 22, 20, 26, 2, 'O').ell(9, 15, 7, 6.4, 'O').poly([[3, 12], [3, 5], [8, 9]], 'O').poly([[15, 12], [15, 5], [10, 9]], 'O').outline().edge('O', 'N', 'br', { against: 'K', depth: 2 });
    c.line(20, 11, 20, 14, 'N').line(24, 12, 23, 15, 'N').line(27, 14, 25, 17, 'N').rect(8, 9, 8, 11, 'N').rect(10, 9, 10, 11, 'N');
    c.px('K', [4, 14], [5, 15], [6, 15], [7, 14], [11, 14], [12, 15], [13, 15], [14, 14], [8, 19], [10, 19]).rect(7, 17, 11, 17, 'M').rect(8, 18, 10, 18, 'M').rect(4, 23, 6, 25, 'W').rect(12, 23, 14, 25, 'W');
    return s.draw(c).draw(part().rrect(20, 24, 30, 27, 1, 'O').outline());
  }],
  ['the vacuum beast', () => {
    const s = scene(S, S, 'A').stripes('W', 9, 2, { y1: 24 }).band(26, 26, 'K').band(27, 31, 'B');
    s.draw(part().curve([20, 12], [16, -4], [7, 8], 'S', 4).line(7, 8, 6, 24, 'S', 3).outline());
    const b = part().ell(21, 19, 9.4, 8, 'R').outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
    b.circ(18, 16, 2.6, 'W').circ(25, 16, 2.6, 'W').rect(17, 16, 18, 17, 'K').rect(24, 16, 25, 17, 'K').rows(16, 21, ['KKKKKKKKKK', 'KWKWKWKWKK', '.KKKKKKKK.']);
    s.draw(b); for (const x of [16, 26]) s.draw(part().circ(x, 27, 2.6, 'S').outline());
    return s.draw(part().poly([[4, 23], [8, 23], [12, 28], [1, 28]], 'Y').outline());
  }],
  ['the doorbell summit', () => {
    const s = scene(S, S, 'R').rect(0, 0, 31, 31, 'O').where((x, y) => y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0, 'N');
    s.draw(part().rrect(9, 1, 22, 15, 3, 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }).circ(15.5, 8, 4.4, 'K').circ(15.5, 8, 3.4, 'W').px('S', [17, 10], [16, 10], [18, 9]));
    s.draw(part().rect(3, 27, 28, 31, 'G').outline());
    return stand(s, him({ mood: 'happy' }), 15.5, 30);
  }],
  ['the sprinkler rainbow', () => {
    const s = scene(S, S, 'C').band(22, 22, 'K').band(23, 31, 'G');
    ['R', 'O', 'Y', 'P'].forEach((c, k) => s.arc(16, 22, 14 - k * 2, 18 - k * 2.4, 180, 360, c, 2.4));
    s.band(22, 22, 'K').band(23, 31, 'G').px('D', [4, 26], [5, 25], [26, 26], [27, 27], [8, 30], [24, 30]);
    s.draw(part().rect(11, 26, 20, 28, 'S').rect(14, 22, 17, 26, 'S').outline());
    for (const [x, y] of [[12, 20], [9, 18], [6, 19], [19, 20], [22, 18], [25, 19], [14, 16], [17, 16], [15, 12]]) s.rect(x, y, x, y + 1, 'B');
    return s;
  }],
  ['the rug desert', () => {
    const s = scene(S, S, 'B').circ(25, 6, 4, 'Y').poly([[0, 17], [9, 12], [20, 17], [31, 13], [31, 31], [0, 31]], 'O');
    for (let y = 18; y < 31; y += 4) s.where((x, yy) => yy === y + Math.round(Math.sin(x / 3)), 'R');
    s.draw(part().rect(3, 3, 6, 15, 'D').rect(0, 7, 2, 9, 'D').rect(7, 5, 9, 10, 'D').outline().rect(3, 3, 3, 14, 'G'));
    stand(s, him(), 17, 28);
    for (let x = 0; x < 32; x += 3) s.rect(x, 30, x, 31, 'W');
    return s;
  }],
  ['the friendly dust ball', () => {
    const s = scene(S, S, 'N').where((x, y) => y > 21 && y % 5 === 2, 'K').band(0, 6, 'R').rect(0, 7, 31, 7, 'K').where((x, y) => y < 7 && x % 5 === 0, 'U');
    const d = part().circ(16, 18, 9.4, 'S'); for (let a = 0; a < 360; a += 30) { const r = (a * Math.PI) / 180; d.circ(16 + Math.cos(r) * 9.4, 18 + Math.sin(r) * 9.4, 1.8, 'S'); }
    d.outline().edge('S', 'V', 'br', { against: 'K', depth: 2 });
    d.circ(12, 16, 2.6, 'W').circ(20, 16, 2.6, 'W').rect(12, 16, 13, 17, 'K').rect(20, 16, 21, 17, 'K').rows(13, 21, ['K.....K', '.KKKKK.']).px('M', [9, 20], [10, 20], [23, 20], [22, 20], [8, 20], [24, 20]).px('W', [10, 11], [11, 10], [12, 10]);
    return s.draw(d).draw(part().rect(2, 27, 4, 28, 'Y').outline()).draw(part().circ(28, 28, 1.5, 'B').outline());
  }],
  ['the tea towel campsite', () => {
    const s = scene(S, S, 'V').px('W', [4, 4], [26, 3], [28, 11], [2, 12], [9, 2]).circ(24, 7, 3, 'Y').band(26, 26, 'K').band(27, 31, 'D');
    const t = part().poly([[15.5, 4], [30, 28], [1, 28]], 'W').outline().edge('W', 'S', 'r', { against: 'K', depth: 2 });
    t.where((x, y) => t.get(x, y) === 'W' && (y % 6 === 0 || Math.abs(x - 15.5) % 6 < 1), 'R');
    t.draw(part().poly([[15.5, 11], [23, 28], [8, 28]], 'O').outline()); s.draw(t);
    return stand(s, him({ part: 'head' }), 15.5, 27);
  }],
  ['letter home', () => {
    const s = scene(S, S, 'G').dots('Y', 7, 6);
    const e = part().rect(2, 7, 29, 26, 'W').outline().edge('W', 'S', 'br', { against: 'K', depth: 1 });
    for (let x = 2; x < 30; x += 4) e.rect(x, 7, x + 1, 8, 'R').rect(x, 25, x + 1, 26, 'B');
    e.line(2, 9, 15, 18, 'K').line(29, 9, 16, 18, 'K').draw(part().heart(15.5, 14, 8, 'R').outline().px('W', [13, 13], [14, 13]));
    return s.draw(e);
  }],
  ['sunset over the garden wall', () => {
    const s = scene(S, S, 'P').band(6, 11, 'M').band(12, 20, 'O').circ(16, 15, 7, 'Y');
    s.band(20, 31, 'N').where((x, y) => y >= 20 && ((y - 20) % 4 === 0 || (y > 20 && (x + (Math.floor((y - 20) / 4) % 2) * 4) % 8 === 0)), 'K');
    return stand(s, him(), 16, 20);
  }],
  ['mr frog is home', () => {
    const s = scene(S, S, 'O').stripes('Y', 8, 3, { y1: 24 }).band(26, 26, 'K').band(27, 31, 'R');
    s.px('W', [1, 29], [5, 29], [26, 29], [30, 29]);
    return stand(s, big('mrfrog', { mood: 'happy' }), 15.5, 30);
  }],
];
