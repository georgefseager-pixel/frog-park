// Frobbit, second half: "Hop to it!". Carrots, bunnies, burrows and hopping. 36 x 36.
// Frobbit himself always comes from exotic-kit.mjs, so that he is the same creature in all thirty.
import { scene, layer } from './draw.mjs';
import { big, mid } from './exotic-kit.mjs';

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

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Paints the cells of layer `d` on to `l`, but only where `l` is already filled with something other than the outline.
const decal = (l, d) => {
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d.get(x, y) !== null && l.get(x, y) !== null && l.get(x, y) !== 'K') l.set(x, y, d.get(x, y));
  return l;
};

export const pictures = [
  ['pulling up the enormous carrot', () => {
    const s = scene(S, S, 'C');
    s.band(25, 35, 'N').band(24, 25, 'G').px('D', [1, 25], [4, 25], [7, 25], [12, 25], [15, 25], [34, 25]);
    s.px('A', [3, 29], [4, 29], [9, 31], [2, 33], [3, 33], [14, 28], [12, 34], [13, 34], [18, 33], [34, 29], [6, 27], [35, 33]);
    // the leaves, pulled tight towards him
    const leaves = part();
    leaves.rows(14, 1, [
      '......GG....GG......',
      '...G..GGG..GGG...GG.',
      '..GGG.GGGG.GGGG.GGG.',
      '..GGGGGGGG.GGGG.GGGG',
      '...GGGGGGG.GGG.GGGG.',
      'GG..GGGGGG.GGG.GGGG.',
      'GGG..GGGGGGGGG.GGG..',
      'GGGG.GGGGGGGGGGGGG..',
      '.GGGGGGGGGGGGGGGG...',
      '..GGGGGGGGGGGGGG....',
      '...GGGGGGGGGGGGG....',
      '.....GGGGGGGGGG.....',
    ]).outline().shade('G', 'D');
    leaves.curve([18, 4], [22, 7], [23, 12], 'D').curve([26, 4], [25, 8], [25, 12], 'D').curve([32, 4], [28, 7], [27, 12], 'D').curve([16, 8], [20, 9], [22, 12], 'D');
    const carrot = part();
    carrot.ell(25.5, 18, 8, 6.3, 'O').poly([[17.6, 18], [33.2, 18], [32, 27], [30, 36], [26, 36], [20, 27]], 'O').outline();
    carrot.shade('O', 'R', { depth: 2 }).rect(20, 16, 21, 19, 'Y').px('Y', [21, 15], [22, 14]);
    carrot.rect(18, 22, 21, 22, 'R').rect(26, 20, 29, 20, 'R').rect(22, 26, 25, 26, 'R').rect(26, 31, 28, 31, 'R');
    s.draw(leaves).draw(carrot);
    // earth flying off
    s.px('N', [15, 20], [35, 22], [35, 13], [34, 14], [35, 18], [14, 18]);
    const body = part();
    capsule(body, 6, 18, 9.5, 21.5, 2.6, 'A'); capsule(body, 10, 22, 14, 23, 1.2, 'A'); body.rect(15, 21, 16, 24, 'A').outline().shade('A', 'N');
    body.rect(7, 18, 8, 20, 'W').px('W', [9, 20], [9, 19]);
    const tail = part().circ(4.5, 23.5, 1.5, 'W').outline().px('S', [5, 24]);
    const arm = part(); capsule(arm, 9, 17, 16, 10, 0.9, 'A'); arm.outline().shade('A', 'N');
    return s.draw(tail).draw(body).draw(mid('frobbit', { part: 'head', mood: 'happy' }), 0, 1).draw(arm).swap('S', 'W');
  }],

  ['rabbit in a top hat', () => {
    const s = scene(S, S, 'R');
    for (const x of [1, 8, 26, 33]) s.rect(x, 0, x + 1, 35, 'U');
    s.band(33, 35, 'P').band(32, 32, 'K').rect(0, 33, 35, 33, 'M');
    const back = part().ell(17.5, 22.5, 14.2, 3.4, 'K').ell(17.5, 22.5, 12, 2.3, 'U');
    const bun = part();
    rell(bun, 12.5, 6.6, 2.6, 6.4, -8, 'W'); rell(bun, 22.5, 6.6, 2.6, 6.4, 8, 'W');
    bun.ell(17.5, 15.5, 8, 6.6, 'W').rect(11, 19, 24, 24, 'W').outline().shade('W', 'S', { depth: 1 });
    rell(bun, 12.5, 6.6, 0.9, 4.4, -8, 'M'); rell(bun, 22.5, 6.6, 0.9, 4.4, 8, 'M');
    bun.rect(13, 13, 14, 16, 'K').rect(21, 13, 22, 16, 'K').px('W', [13, 13], [21, 13]);
    bun.rect(17, 16, 18, 16, 'M').px('K', [17, 17], [18, 17], [16, 18], [19, 18], [15, 17], [20, 17]).rect(11, 17, 12, 18, 'M').rect(23, 17, 24, 18, 'M');
    const hat = part();
    hat.where((x, y) => ((x - 17.5) / 14.2) ** 2 + ((y - 23) / 4) ** 2 <= 1 && ((x - 17.5) / 12) ** 2 + ((y - 21.2) / 3) ** 2 > 1 && y > 21, 'K');
    hat.poly([[8, 25], [27, 25], [26, 34], [9, 34]], 'K').rect(8, 28, 27, 30, 'Y').rect(24, 28, 27, 30, 'O').rect(11, 32, 12, 32, 'S').rect(11, 28, 12, 29, 'W');
    hat.arc(17.5, 22.6, 12.4, 3.2, 100, 165, 'S');
    const paws = part().rect(10, 22, 12, 24, 'W').rect(23, 22, 25, 24, 'W').outline().px('S', [12, 24], [25, 24], [11, 24], [24, 24]);
    const wand = part(); wand.line(29, 14, 33, 5, 'K', 1.8).rect(33, 3, 34, 5, 'W').rect(28, 14, 29, 15, 'W');
    s.draw(back).draw(bun).draw(hat).draw(paws).draw(wand);
    s.twinkle(4, 5, 'Y').twinkle(30, 2, 'Y').twinkle(4, 15, 'Y').px('W', [4, 5], [4, 15], [30, 2]).px('Y', [6, 10], [2, 10], [29, 8], [33, 11]);
    return s;
  }],

  ['painted eggs', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[0, 5], [32, 5], [28, 1], [5, 1], [0, 13], [33, 13], [0, 30], [33, 30]]) s.px('D', [x, y], [x + 1, y + 1], [x + 2, y]);
    const handle = part().arc(17.5, 20, 14.2, 17.4, 180, 360, 'N', 2.4).outline();
    handle.where((x, y) => handle.get(x, y) === 'N' && (x + y) % 4 < 1, 'A');
    const egg = (cx, cy, c, lo, deco) => {
      const l = part().where((x, y) => ((x - cx) / (y < cy ? 4.9 - (cy - y) * 0.06 : 4.9)) ** 2 + ((y - cy) / (y < cy ? 7.4 : 5.4)) ** 2 <= 1, c).outline();
      const d = part(); deco(d, cx, cy); decal(l, d);
      return l.edge(c, lo, 'br', { against: 'K' });
    };
    const zig = (d, y, c) => d.where((x, yy) => { const up = [0, 1, 2, 1][x % 4]; return yy === y - up || yy === y - up + 1; }, c);
    s.draw(handle);
    s.draw(egg(12.5, 11, 'P', 'B', (d) => d.rect(0, 9, 35, 10, 'Y').rect(0, 6, 35, 6, 'Y')));
    s.draw(egg(22.5, 11, 'R', 'P', (d) => d.rect(20, 6, 21, 7, 'W').rect(24, 7, 25, 8, 'W').rect(21, 10, 22, 11, 'W').rect(18, 9, 18, 10, 'W').rect(26, 11, 27, 12, 'W')));
    s.draw(egg(7.5, 19, 'Y', 'A', (d) => { d.rect(5, 14, 6, 15, 'B').rect(9, 15, 10, 16, 'B').rect(4, 19, 5, 20, 'B').rect(8, 20, 9, 21, 'B').rect(3, 23, 12, 23, 'B'); }));
    s.draw(egg(27.5, 19, 'M', 'P', (d) => d.rect(0, 14, 35, 14, 'W').rect(0, 17, 35, 18, 'R').rect(0, 21, 35, 21, 'W')));
    s.draw(egg(17.5, 19, 'C', 'B', (d) => { zig(d, 18, 'W'); d.rect(0, 21, 35, 22, 'M').px('W', [17, 13], [18, 13]); }));
    const basket = part().poly([[3, 27], [32, 27], [29, 34], [6, 34]], 'N').rect(2, 26, 33, 27, 'N').outline();
    basket.where((x, y) => basket.get(x, y) === 'N' && y > 28 && Math.floor((y - 29) / 2) % 2 === Math.floor(x / 3) % 2, 'A');
    basket.where((x, y) => y >= 26 && y <= 27 && basket.get(x, y) === 'N' && (x + y) % 4 < 2, 'A').rect(3, 28, 32, 28, 'K');
    s.draw(basket);
    for (const [x0, y0, x1, y1] of [[2, 25, 0, 22], [5, 25, 3, 23], [8, 25, 6, 23], [10, 25, 12, 22], [14, 25, 13, 23], [18, 25, 16, 23], [20, 25, 22, 22], [24, 25, 23, 23], [28, 25, 26, 23], [30, 25, 32, 23], [33, 25, 35, 22], [6, 26, 4, 29], [22, 26, 24, 29], [15, 26, 14, 28]]) s.line(x0, y0, x1, y1, 'Y');
    return s;
  }],

  ['chocolate bunny', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 8, 5, { x0: 1, y0: 2 });
    s.band(32, 35, 'P').band(31, 31, 'K').px('W', [2, 34], [5, 33], [31, 34], [33, 33]);
    const choc = part();
    rell(choc, 12.5, 7, 2.8, 6.2, -6, 'N'); rell(choc, 22.5, 7, 2.8, 6.2, 6, 'N');
    choc.ell(17.5, 14.7, 7.9, 6, 'N');
    // the bite out of the right ear, paler inside
    const top = { 19: 8, 20: 8, 21: 8, 22: 7, 23: 4, 24: 6, 25: 6, 26: 4 }, bite = (x, y) => x > 18 && y < (top[x] ?? 0);
    choc.where((x, y) => bite(x, y), '.').where((x, y) => choc.get(x, y) === 'N' && x > 18 && y < 9 && (bite(x, y - 1) || bite(x - 1, y)), 'A').outline();
    choc.px('A', [11, 3], [11, 4], [11, 5], [11, 6], [11, 12], [12, 11], [10, 13]);
    choc.rect(13, 12, 14, 15, 'K').rect(21, 12, 22, 15, 'K').px('W', [13, 12], [13, 13], [14, 12], [21, 12], [21, 13], [22, 12]);
    choc.rect(17, 15, 18, 15, 'M').px('K', [17, 16], [18, 16], [16, 17], [19, 17], [15, 16], [20, 16]).px('M', [11, 16], [12, 16], [23, 16], [24, 16]);
    const foil = part().ell(17.5, 27, 8.8, 6.6, 'C').rows(7, 19, ['C.C..............C.C', 'CCCC.C...CC...C.CCCC', '.CCCCCC.CCCC.CCCCCC.', '..CCCCCCCCCCCCCCCC..']).outline();
    foil.shade('C', 'B', { against: 'K' }).where((x, y) => foil.get(x, y) === 'B' && y < 23 && x < 24, 'C').px('B', [23, 27], [24, 27], [24, 26], [24, 25], [24, 28]);
    foil.px('W', [10, 23], [11, 23], [10, 24], [9, 26], [9, 27], [10, 29], [11, 30], [12, 31], [21, 30], [22, 29], [20, 31]).px('B', [11, 29], [12, 30], [13, 31], [22, 30], [21, 31]);
    const feet = part().ell(10.5, 32, 4, 2.1, 'C').ell(24.5, 32, 4, 2.1, 'C').outline().shade('C', 'B').px('W', [8, 31], [9, 31], [22, 31], [23, 31]);
    const bow = part().rows(12, 21, ['RR.......RR', 'RRRR.R.RRRR', 'RRRRRRRRRRR', 'RRRR.R.RRRR', 'RR.......RR']).outline();
    bow.shade('R', 'U').rect(17, 22, 17, 24, 'R');
    const bell = part().rows(15, 25, ['.YYY.', 'YYYYY', 'YYYYY', 'YYYYY']).outline().px('W', [16, 26], [16, 27]).px('N', [19, 26], [19, 27], [19, 28], [18, 28]).px('K', [17, 28]);
    s.draw(choc).draw(foil).draw(feet).draw(bow).draw(bell);
    s.rect(28, 4, 29, 5, 'N').rect(31, 8, 32, 8, 'N').px('N', [28, 10], [30, 13], [27, 1], [31, 2]);
    return s;
  }],

  ['pogo stick', () => {
    const s = scene(S, S, 'C');
    // pale sky, a low hedge and a garden path
    s.cloud(5, 19, 9, 'W').cloud(30, 4, 10, 'W');
    for (const [x, r] of [[1, 3.4], [7, 3], [13, 3.4], [19, 3], [25, 3.4], [31, 3], [36, 3.4]]) s.circ(x, 26, r, 'G');
    s.band(25, 28, 'G').band(28, 28, 'D').band(29, 35, 'A');
    for (const [x, y] of [[1, 25], [5, 26], [23, 25], [30, 26]]) s.px('D', [x, y], [x + 1, y + 1], [x + 2, y]);
    // curved bounce marks under it, and a puff of dust to each side
    s.rect(11, 33, 15, 33, 'N').px('N', [10, 32], [16, 32]).rect(10, 35, 16, 35, 'N').px('N', [8, 33], [9, 34], [17, 34], [18, 33]);
    s.draw(part().rows(0, 28, ['..WW...', '.WWWWW.', 'WWWWWWW', 'WWWWSSS']).outline('N')).draw(part().rows(20, 28, ['..WWW...', '.WWWWWW.', 'WWWWWWWW', 'WWWWWSSS']).outline('N'));
    s.px('N', [32, 31], [33, 31], [27, 34], [28, 34], [3, 34], [4, 34], [34, 34]);
    // ribbons fluttering from the grips
    s.rows(0, 2, ['..OOO...', '.OOOOO.O', 'OO..OOOO', 'O....ROO']).rows(1, 6, ['.......O', '.OOO..OO', 'OOOOOOOR', 'OO..OOR.', 'O.......']);
    s.rows(30, 9, ['OO..', 'ROO.', '.ROO', '..OO', '..OO', '.OOO', 'OOO.', 'OO..', 'OO..', 'ROO.', '.ROO', '...O']);
    // a bar that steps down one pixel in every five, for the lean of the whole stick
    const bar = (x0, x1, y, h, c, from = x0) => { const l = part(); for (let x = x0; x <= x1; x++) for (let i = 0; i < h; i++) l.set(x, y + Math.floor((x - from) / 5) + i, c); return l; };
    // the round rubber foot, then the spring, one fat coil at a time
    s.draw(part().ell(13, 28, 3.2, 2.6, 'U').outline().px('R', [11, 28], [11, 27], [12, 27]));
    for (let i = 2; i >= 0; i--) {
      const l = part(), x = 9 + i, y = 24 - i * 3;
      l.rect(x + 1, y, x + 4, y + 1, 'S').rect(x + 5, y + 1, x + 8, y + 2, 'S');
      s.draw(l.outline().px('W', [x + 1, y], [x + 2, y], [x + 3, y]));
    }
    const tube = part();
    for (let y = 5; y <= 15; y++) { const x = 17 - Math.floor((y - 3) / 4); tube.rect(x, y, x + 4, y, 'Y').rect(x + 4, y, x + 4, y, 'O').px(y > 7 && y < 12 ? 'W' : 'Y', [x + 1, y]); }
    s.draw(tube.outline());
    s.draw(bar(8, 22, 14, 2, 'R').outline().shade('R', 'U', { against: 'K', sides: 'b' }));
    s.draw(bar(9, 28, 3, 2, 'R').outline());
    s.draw(bar(9, 12, 2, 4, 'U', 8).outline().px('R', [10, 3], [11, 3])).draw(bar(26, 29, 2, 4, 'U', 11).outline().px('R', [27, 6], [28, 6]));
    return s;
  }],

  ['kangaroo', () => {
    const s = scene(S, S, 'Y');
    s.circ(29.5, 6.5, 3.6, 'W');
    // the red desert: far mesas, then the ground
    s.poly([[0, 16], [6, 16], [9, 24], [0, 24]], 'O').rect(28, 19, 35, 24, 'O').band(24, 35, 'R').band(24, 24, 'U');
    s.px('U', [1, 27], [2, 27], [3, 27], [1, 33], [2, 33], [34, 33], [35, 33], [33, 26], [34, 26]);
    s.rows(1, 28, ['..G...', 'G.G.G.', 'GGG.GG', '.GGGG.']).rows(30, 31, ['...G..', '.G.GG.', '.GGG.G', '..GGGG']);
    const tail = part(); tail.curve([24, 29], [31, 33], [33, 23], 'N', 3).outline().shade('N', 'U', { against: 'K' });
    const roo = part();
    rell(roo, 12.5, 4.8, 2.2, 5, -16, 'N'); rell(roo, 22.5, 4.8, 2.2, 5, 16, 'N');
    roo.ell(17.5, 10.7, 5.7, 4.8, 'N').poly([[15, 14], [20, 14], [24.5, 20], [26, 27], [24, 32], [11, 32], [9, 27], [10.5, 20]], 'N').outline();
    roo.shade('N', 'U', { against: 'K' });
    rell(roo, 12.5, 5, 0.9, 3.2, -16, 'M'); rell(roo, 22.5, 5, 0.9, 3.2, 16, 'M');
    roo.ell(17.5, 13, 3.1, 2.3, 'A').rect(16, 11, 19, 12, 'K').px('W', [16, 11]).px('K', [16, 14], [17, 15], [18, 15], [19, 14]);
    roo.rect(13, 9, 14, 10, 'K').rect(21, 9, 22, 10, 'K').px('W', [13, 9], [21, 9]);
    roo.ell(17.5, 26, 6.2, 7, 'A');
    // the joey and the lip of the pouch
    const joey = part().rect(14, 17, 15, 20, 'O').rect(20, 17, 21, 20, 'O');
    joey.ell(17.5, 23.6, 4.6, 4, 'O').outline().px('M', [15, 18], [15, 19], [20, 18], [20, 19]).rect(16, 24, 19, 27, 'A').rect(17, 24, 18, 24, 'K').rect(15, 22, 15, 23, 'K').rect(20, 22, 20, 23, 'K').px('M', [14, 24], [21, 24]).px('W', [15, 22], [20, 22]);
    const pouch = part().where((x, y) => ((x - 17.5) / 6.2) ** 2 + ((y - 26) / 7) ** 2 <= 1 && y > 26 - 0.12 * (x - 17.5) ** 2 + 1, 'A').outline();
    const arms = part(); capsule(arms, 10.5, 19, 11.5, 23, 1.1, 'N'); arms.outline().mirror(17.5); arms.shade('N', 'U');
    const feet = part().rrect(7, 31, 14, 33, 1, 'N').rrect(21, 31, 28, 33, 1, 'N').outline().shade('N', 'U').px('K', [9, 33], [11, 33], [24, 33], [26, 33]);
    return s.draw(tail).draw(roo).draw(joey).draw(pouch).draw(arms).draw(feet);
  }],

  ['grasshopper', () => {
    const s = scene(S, S, 'O');
    s.circ(16.5, 14, 11.6, 'Y');
    for (const [a, b, c] of [[[2, 35], [4, 24], [1, 18]], [[33, 35], [31, 24], [35, 16]], [[29, 35], [29, 28], [27, 23]], [[12, 35], [12, 30], [14, 25]]]) s.curve(a, b, c, 'R', 2);
    // the blade of grass he sits on
    const blade = part().curve([-2, 32], [18, 24], [38, 34], 'D', 4.4).outline(); blade.curve([-2, 32], [18, 24], [38, 34], 'G');
    blade.circ(29, 29, 1.2, 'C').px('W', [28, 28]).circ(14, 28, 1.2, 'C').px('W', [13, 27]);
    const hop = part();
    rell(hop, 15, 20, 11, 3.2, -14, 'G'); rell(hop, 22, 17.5, 4.6, 4.4, -14, 'G'); rell(hop, 27.5, 14.5, 4.3, 5, -10, 'G');
    hop.outline().shade('G', 'D', { against: 'K' });
    hop.px('D', [9, 20], [9, 21], [9, 22], [12, 21], [12, 22], [23, 12], [23, 13], [22, 14], [22, 15], [22, 16], [22, 17], [23, 18]).px('Y', [19, 14], [20, 14], [18, 15], [20, 15], [19, 15]);
    const legs = part(); capsule(legs, 24, 21, 26, 26, 0.8, 'G'); capsule(legs, 19, 22, 18, 26, 0.8, 'G'); legs.px('G', [27, 26], [28, 26], [19, 26]).outline();
    const hind = part(); hind.poly([[20, 18], [17, 22], [14, 20], [7, 8], [9, 6], [11, 7]], 'G'); hind.outline().shade('G', 'D');
    const shin = part(); capsule(shin, 7, 8, 4, 26, 0.9, 'D'); shin.rect(4, 26, 7, 27, 'D').outline();
    s.draw(blade).draw(legs).draw(hop).draw(shin).draw(hind);
    s.curve([28, 10], [29, 3], [34, 2], 'K').curve([25, 10], [24, 3], [19, 1], 'K');
    s.rrect(26, 11, 30, 15, 1, 'K').rect(27, 12, 28, 13, 'W').px('W', [29, 14]).px('K', [30, 18], [29, 19], [28, 19], [27, 18]).px('M', [25, 17], [26, 17], [25, 16], [31, 16], [31, 17]);
    for (const [x, y] of [[4, 5], [31, 7], [2, 13]]) s.px('W', [x, y], [x + 1, y - 1], [x - 1, y - 1]);
    return s;
  }],

  ['hare at the finish line', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 5, 10, 'W').cloud(22, 2, 8, 'W');
    s.poly([[0, 16], [8, 13], [18, 16], [35, 12], [35, 22], [0, 22]], 'G').band(20, 35, 'R').band(20, 20, 'W').band(27, 27, 'W').rect(0, 35, 35, 35, 'W');
    // the finishing post
    const post = part().rect(29, 0, 32, 33, 'W').outline();
    post.where((x, y) => x >= 29 && x <= 32 && y >= 0 && y <= 33 && (Math.floor((x - 29) / 2) + Math.floor(y / 2)) % 2 === 0, 'K');
    const ears = part(); ears.curve([24, 8], [33, 3], [33, 13], 'N', 3.4).outline().shade('N', 'U', { against: 'K' }).curve([27, 6], [32, 5], [33, 12], 'M');
    const ear = part(); capsule(ear, 22, 7, 25.5, 1, 1.8, 'N'); ear.outline().shade('N', 'U', { against: 'K' }).line(23, 6, 25, 2, 'M');
    const hare = part().poly([[19, 16], [27, 16], [28, 28], [18, 28]], 'B').outline();
    hare.line(20, 16, 23, 28, 'W');
    const leg = part().ell(20.5, 28.5, 5.5, 4, 'N').ell(14, 31, 5, 1.9, 'N').outline().shade('N', 'U', { against: 'K' });
    const arm = part(); capsule(arm, 24, 18, 21, 25, 1.4, 'N'); arm.outline().shade('N', 'U', { against: 'K' });
    const head = part().ell(20.5, 11, 6.3, 5.4, 'N').ell(15.5, 13, 3.2, 2.6, 'A').outline().shade('N', 'U', { against: 'K' }).shade('A', 'N', { against: 'K', sides: 'b' });
    head.rect(12, 11, 13, 12, 'M').px('K', [17, 9], [18, 10], [19, 10], [20, 9], [15, 14], [16, 15], [17, 15]).px('M', [20, 12], [21, 12], [20, 13], [21, 13]);
    s.draw(post).draw(hare).draw(leg).draw(arm).draw(ears).draw(ear).draw(head);
    // his snore, and the tortoise plodding by
    s.draw(part().circ(8.5, 10.5, 2.6, 'C').outline().px('W', [7, 9], [8, 9], [7, 10]));
    const tort = part().ell(17, 27.5, 3, 2.7, 'Y').rect(12, 28, 15, 30, 'Y').rect(3, 31, 5, 33, 'Y').rect(11, 31, 13, 33, 'Y').px('Y', [0, 31], [1, 30]).outline();
    const shell = part().where((x, y) => ((x - 7.5) / 7) ** 2 + ((y - 31) / 8.6) ** 2 <= 1 && y <= 31, 'D').outline();
    shell.rows(3, 24, ['...GGG', '..GGGGG', '...GGG']).rows(1, 28, ['.GG..GGG..GG', 'GGG.GGGG..GGG']);
    tort.px('K', [18, 26], [18, 27], [16, 29], [17, 30], [18, 30]).px('M', [16, 27], [16, 28]);
    return s.draw(tort).draw(shell);
  }],

  ['bunny pile', () => {
    const s = scene(S, S, 'V');
    // a sleepy night: moon, stars and a rug
    s.circ(31, 5, 3.6, 'Y').circ(33, 4, 3, 'V').px('Y', [2, 12], [6, 1], [33, 13], [23, 2], [24, 6]).twinkle(4, 6, 'Y');
    s.band(31, 35, 'P').band(31, 31, 'K').px('M', [1, 34], [34, 34], [18, 35], [17, 35]);
    // one bunny curled up asleep; d = -1 has its head on the left, 1 on the right; ears: where the two tips are, from the middle of the head
    const bun = (cx, cy, rx, ry, hx, hy, d, c, lo, tips) => {
      const l = part(), h = part();
      l.circ(cx - (rx - 0.5) * d, cy + 1.5, 1.9, 'W').outline();
      l.draw(part().ell(cx, cy, rx, ry, c).outline().shade(c, lo, { against: 'K' }));
      for (const [bx, tx, ty] of tips) l.draw(capsule(part(), hx + bx, hy - 3, hx + tx, hy + ty, 1.4, c).outline().shade(c, lo, { against: 'K', sides: 'r' }).line(hx + bx + (tx - bx) * 0.4, hy - 3 + (ty + 3) * 0.4, hx + tx, hy + ty, 'M'));
      h.ell(hx, hy, 5.2, 4.3, c).outline().shade(c, lo, { against: 'K' });
      const x = Math.floor(hx), y = Math.round(hy);
      h.px('K', [x - 3, y - 1], [x - 2, y], [x - 1, y - 1], [x + 2, y - 1], [x + 3, y], [x + 4, y - 1]).px('M', [x, y + 1], [x + 1, y + 1], [x - 3, y + 2], [x + 4, y + 2]).px('K', [x, y + 2], [x + 1, y + 2]);
      return l.draw(h);
    };
    s.draw(bun(25, 29, 8, 5, 28.5, 28.5, 1, 'N', 'U', [[-1, -1.5, -11], [2.4, 4, -10.5]]));
    s.draw(bun(10, 29, 8, 5, 6.5, 28.5, -1, 'W', 'S', [[-2.4, -4, -10.5], [1, 1.5, -11]]));
    s.draw(bun(16.5, 20.5, 7.5, 4.6, 20, 19.5, 1, 'S', 'B', [[1, 5.6, -9.4], [3.4, 9.6, -6.6]]));
    s.draw(bun(16, 12, 6.5, 4.2, 12.5, 11, -1, 'A', 'N', [[-2.4, -4.5, -8.5], [1, 1, -9.5]]));
    return s;
  }],

  ['dust bunny', () => {
    const s = scene(S, S, 'V');
    // the bed above, with its frilly valance and one leg; the floorboards below
    s.band(26, 35, 'N').band(26, 26, 'K').rect(0, 31, 35, 31, 'K').px('K', [5, 27], [5, 28], [5, 29], [5, 30], [30, 27], [30, 28], [30, 29], [30, 30], [17, 32], [17, 33], [17, 34], [17, 35]);
    s.draw(part().rect(32, 4, 34, 28, 'A').outline().shade('A', 'N'));
    const val = part().rect(-1, -1, 36, 4, 'M');
    for (let x = 2; x < 36; x += 6) val.ell(x + 0.5, 4.5, 2.6, 2.2, 'M');
    val.outline().rect(0, 1, 35, 1, 'W');
    for (let x = 2; x < 36; x += 6) val.px('W', [x, 4], [x + 1, 4], [x, 5], [x + 1, 5]);
    s.draw(val);
    // a lost marble, and a sock
    s.draw(part().circ(3.5, 30, 2.4, 'C').outline().px('W', [2, 29], [3, 29], [2, 30]).px('B', [5, 31], [4, 32], [5, 30]));
    s.draw(part().rows(28, 28, ['..WWW', '..RRR', '..WWW', 'RRRRR', 'RRRR.']).outline());
    const fluff = part();
    capsule(fluff, 13, 16, 11.5, 7.5, 1.9, 'S'); capsule(fluff, 21.5, 16, 23.5, 9, 1.9, 'S'); capsule(fluff, 23.5, 9, 28, 11.5, 1.8, 'S');
    fluff.circ(17.5, 23, 8.6, 'S');
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI, r = i % 2 ? 10.6 : 9.2; fluff.poly([[17.5 + Math.cos(a - 0.2) * 7.5, 23 + Math.sin(a - 0.2) * 7.2], [17.5 + Math.cos(a) * r, 23 + Math.sin(a) * r * 0.95], [17.5 + Math.cos(a + 0.2) * 7.5, 23 + Math.sin(a + 0.2) * 7.2]], 'S'); }
    fluff.outline().shade('S', 'B', { against: 'K' }).line(12.6, 14, 11.6, 8, 'M').line(22, 13, 23, 10, 'M').line(24, 10, 27, 11, 'M');
    for (const x of [10, 19]) fluff.rows(x, 17, ['..WWW..', '.WKKKW.', 'WKWWKKW', 'WKWKKKW', 'WKKKKKW', '.WKKKW.', '..WWW..']);
    fluff.rect(17, 24, 18, 24, 'M').px('K', [16, 26], [17, 25], [18, 25], [19, 26]).rect(17, 26, 18, 27, 'W');
    s.draw(fluff);
    return s;
  }],

  ['spring lamb in mid leap', () => {
    const s = scene(S, S, 'B');
    s.circ(4, 4, 5, 'Y');
    s.cloud(16, 4, 10, 'C').cloud(4, 21, 8, 'C');
    s.where((x, y) => y > 28 + 0.012 * (x - 17.5) ** 2, 'G').ell(16, 32, 9, 1.2, 'D');
    const daisy = (x, y) => s.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    daisy(3, 34); daisy(32, 33); daisy(7, 31); daisy(27, 30); daisy(20, 34);
    // legs flung out, then the woolly body, then the face
    const leg = (x0, y0, x1, y1, x2, y2) => { const l = part(); capsule(l, x0, y0, x1, y1, 1.2, 'A'); l.outline().shade('A', 'N', { against: 'K' }); return s.draw(l).draw(capsule(part(), x1, y1, x2, y2, 1.2, 'K')); };
    leg(8, 18, 3, 24, 2, 25); leg(12, 20, 9, 26, 8.5, 27); leg(21, 20, 25, 26, 25.6, 27); leg(23, 18, 29, 23, 30, 24);
    s.draw(part().circ(3, 12, 1.8, 'W').circ(4.6, 13, 1.5, 'W').outline().px('S', [3, 13], [4, 14]));
    const wool = part();
    for (const [x, y, r] of [[7.5, 13.5, 3.2], [11, 9.8, 3.2], [16, 8.8, 3.2], [20.5, 10, 3.2], [7.6, 17.4, 3.1], [12, 19.6, 3.2], [17, 20, 3.2], [21.6, 17.6, 3.2], [15, 14.5, 6.6]]) wool.circ(x, y, r, 'W');
    wool.outline().shade('W', 'S', { against: 'K' });
    for (const [x, y] of [[9, 12], [14, 16], [10, 17], [14, 11]]) wool.px('S', [x, y], [x + 1, y + 1], [x + 2, y + 1], [x + 3, y]);
    s.draw(wool);
    const ears = part(); capsule(ears, 21, 8.5, 18.5, 11, 1.4, 'A'); capsule(ears, 31, 8.5, 33.5, 11, 1.4, 'A'); ears.outline().line(20, 9, 18, 11, 'M').line(32, 9, 34, 11, 'M');
    const head = part().ell(26, 11.5, 5, 6, 'A').outline().shade('A', 'N', { against: 'K' });
    head.rect(23, 10, 23, 12, 'K').rect(28, 10, 28, 12, 'K').px('W', [23, 10], [28, 10]).rect(25, 14, 26, 14, 'M').px('K', [24, 15], [25, 16], [26, 16], [27, 15]).px('M', [22, 13], [29, 13], [22, 14], [29, 14]);
    const top = part(); for (const [x, y, r] of [[22.6, 6.5, 1.8], [26, 5.2, 2.3], [29.4, 6.5, 1.8]]) top.circ(x, y, r, 'W'); top.outline().shade('W', 'S', { against: 'K', sides: 'r' });
    return s.draw(ears).draw(head).draw(top);
  }],

  ['hopping over puddles', () => {
    const s = scene(S, S, 'S');
    // rain clouds and rain
    s.where((x, y) => y > 25 + 0.01 * (x - 17.5) ** 2, 'G');
    const cloud = (x, y) => s.draw(part().rows(x, y, ['...BBB.....', '..BVVVV.BV.', '.BVVVVVBVVV', 'BVVVVVVVVVV', 'VVVVVVVVVVV', '.VVV.VVVVV.']).outline());
    cloud(0, 2); cloud(24, 3);
    for (const [x, y] of [[2, 11], [6, 13], [3, 18], [31, 11], [34, 15], [29, 17], [33, 21], [7, 19], [27, 12], [9, 11]]) s.px('B', [x, y], [x, y + 1], [x - 1, y + 2]);
    // the puddle and its splashes
    s.draw(part().ell(17.5, 31.5, 14.5, 2.9, 'C').outline('B')).draw(part().ell(17.5, 31.5, 7, 1.1, 'B'));
    s.rect(6, 31, 8, 31, 'W').rect(26, 32, 29, 32, 'W');
    const splash = part().rows(4, 23, ['C......', '.......', '.C.....', '.CC....', 'CCCC..C', '.CC..CC', '..CCCCC', '...CCCC']); splash.mirror(17.5);
    s.draw(splash.outline('B'));
    s.draw(mid('frobbit', { mood: 'happy', arms: 'up' }), 9, 0);
    // red wellies, toes out
    const boots = part().rect(12, 18, 15, 20, 'R').rect(10, 21, 15, 22, 'R').rect(11, 20, 15, 20, 'R').outline().mirror(17);
    boots.shade('R', 'U', { against: 'K' }).px('W', [11, 21], [12, 18], [19, 18], [19, 21]);
    s.draw(boots).rect(13, 25, 13, 27, 'W').rect(17, 24, 17, 27, 'W').rect(21, 25, 21, 27, 'W');
    return s;
  }],

  ['burrow bedroom', () => {
    const s = scene(S, S, 'N');
    // grass and earth; the room is a rounded hollow with a rug-coloured floor
    s.band(0, 1, 'G').px('G', [2, 2], [7, 2], [8, 2], [14, 2], [21, 2], [22, 2], [29, 2], [34, 2]);
    const room = part().rrect(2, 5, 33, 33, 5, 'A');
    room.where((x, y) => room.get(x, y) !== null && y >= 30, 'O').swap('A', 'Y', (x, y) => Math.hypot(x - 18.5, y - 11.5) < 7.6);
    s.draw(room.outline());
    // roots poking through the ceiling and the wall
    s.curve([5, 3], [6, 6], [5, 9], 'N', 1.7).curve([5, 8], [3, 10], [4, 14], 'N').curve([7, 6], [9, 7], [10, 9], 'N').curve([25, 3], [27, 6], [26, 8], 'N', 1.4).curve([31, 3], [30, 7], [32, 11], 'N', 1.4).curve([13, 4], [13, 6], [12, 7], 'N');
    // the lantern on its hook
    s.rect(18, 5, 18, 6, 'K').rows(15, 7, ['..KKK..', '.KRRRK.', 'KRRRRRK', 'KWYOYYK', 'KWOWOYK', 'KYYOYYK', 'KKKKKKK', '.KRRRK.', '..KKK..']);
    // a shelf of carrots
    s.rect(23, 18, 33, 19, 'N').rect(23, 20, 33, 20, 'K').rect(22, 17, 33, 17, 'K').px('K', [22, 18], [22, 19]);
    s.rows(23, 9, ['.G.G.G.G.G', '.GG..GG.GG', 'KKKKKKKKKK', 'KOOKOOKOOK', 'KORKORKORK', 'KOOKOOKOOK', 'KOOKOOKOOK', '.KK.KK.KK.']).px('Y', [24, 12], [27, 12], [30, 12]);
    // the bed: headboard, pillow, a sleeper, patchwork
    s.draw(part().rrect(4, 18, 6, 32, 1, 'N').rrect(29, 23, 31, 32, 1, 'N').rect(6, 29, 29, 30, 'N').outline().rect(4, 19, 4, 31, 'A').rect(29, 24, 29, 31, 'A'));
    s.draw(part().rrect(7, 19, 17, 28, 2, 'M').outline());
    const bun = part(); capsule(bun, 10, 18, 9, 13, 1, 'W'); capsule(bun, 14, 18, 15, 13.6, 1, 'W'); bun.ell(12, 21.5, 4.6, 3.8, 'W').outline().line(10, 17, 9, 14, 'M').line(14, 17, 15, 14, 'M');
    bun.px('K', [9, 21], [10, 21], [14, 21], [15, 21], [12, 23]).px('M', [12, 22], [9, 23], [15, 23]);
    s.draw(bun);
    const quilt = part().rect(8, 26, 27, 31, '#').rect(18, 24, 27, 26, '#').outline();
    for (let y = 24; y <= 31; y++) for (let x = 8; x <= 27; x++) if (quilt.get(x, y) === '#') { const i = Math.floor((x - 8) / 4), j = Math.floor((y - 24) / 4); quilt.set(x, y, ['R', 'W', 'B', 'Y', 'G'][(i + j * 2) % 5]); }
    return s.draw(quilt);
  }],

  ['leapfrog', () => {
    const s = scene(S, S, 'P');
    s.circ(4, 5, 4.4, 'Y').cloud(30, 8, 11, 'M').cloud(4, 15, 8, 'M');
    s.poly([[0, 22], [8, 19], [20, 23], [35, 17], [35, 28], [0, 28]], 'V').band(28, 35, 'D').px('G', [1, 30], [2, 31], [3, 30], [32, 30], [33, 31], [34, 30], [1, 34], [2, 34], [33, 34], [34, 34]);
    // Frobbit's legs, flung out either side of the frog
    const legs = part(); capsule(legs, 13, 19.5, 6, 21, 1.5, 'A'); capsule(legs, 6, 21, 3.5, 24, 1.3, 'A'); legs.rect(1, 24, 4, 25, 'A').outline().mirror(17); legs.shade('A', 'N', { against: 'K' });
    s.draw(legs).draw(mid('frobbit', { mood: 'happy', arms: 'up' }), 9, 0);
    // the green frog, crouching and laughing
    const back = part().ell(8.5, 32, 4.3, 2.6, 'G').ell(26.5, 32, 4.3, 2.6, 'G').outline().shade('G', 'D', { against: 'K' });
    const frog = part().ell(17.5, 28, 8.6, 5, 'G').circ(11.5, 22.5, 3.3, 'G').circ(23.5, 22.5, 3.3, 'G').rect(12, 30, 23, 33, 'G').rect(13, 22, 22, 26, 'G').outline();
    frog.shade('G', 'D', { against: 'K' }).rows(10, 21, ['.KK.', 'KWKK', 'KKKK', '.KK.']).rows(22, 21, ['.KK.', 'KWKK', 'KKKK', '.KK.']);
    frog.rect(13, 26, 22, 26, 'K').rect(13, 27, 22, 28, 'R').px('K', [12, 26], [23, 26], [12, 27], [23, 27], [13, 28], [22, 28]).rect(14, 29, 21, 29, 'K').rect(16, 28, 19, 28, 'M').px('M', [10, 27], [10, 28], [25, 27], [25, 28]);
    frog.rect(17, 32, 18, 33, 'K');
    return s.draw(back).draw(frog);
  }],

  ['frobbit and the perfect carrot', () => {
    const s = scene(S, S, 'B');
    s.where((x, y) => { const a = Math.atan2(y - 18, x - 17.5); return ((Math.floor((a / Math.PI) * 9 + 18.25)) % 2) === 0; }, 'C');
    // shoulders, then his happy face
    const body = part().rrect(4, 29, 20, 40, 4, 'A').outline().shade('A', 'N', { against: 'K' }); body.ell(12, 37, 5, 5, 'W');
    s.draw(body).draw(big('frobbit', { part: 'head', mood: 'happy' }), 0, 0);
    // the perfect carrot, held up close
    const leaves = part().rows(25, 1, ['....GG....', '.G..GG..G.', 'GGG.GG.GGG', 'GGG.GG.GGG', '.GGGGGGGG.', '..GGGGGG..', '...GGGG...', '...GGGG...']).outline().shade('G', 'D');
    const carrot = part().ell(29.5, 13, 5, 4.5, 'O').poly([[24.6, 13], [34.4, 13], [31, 34], [28, 34]], 'O').outline().shade('O', 'R', { against: 'K', depth: 2 });
    carrot.rect(26, 12, 26, 17, 'Y').px('Y', [27, 11]).rect(25, 19, 27, 19, 'R').rect(29, 16, 31, 16, 'R').rect(28, 23, 30, 23, 'R');
    s.draw(leaves).draw(carrot);
    const paw = part(); capsule(paw, 20, 33, 28, 29, 1.6, 'A'); paw.outline().shade('A', 'N', { against: 'K' }).px('N', [28, 28], [28, 30]);
    return s.draw(paw);
  }],
];
