// Friggle Fraggle (Retro), second half: old-fashioned things. 36 x 36.
// Charming bits and pieces from the 1970s, 80s and 90s, each in its own place,
// in warm colours: golden yellow, teal, orange, brown and cream.
import { scene, layer } from './draw.mjs';

const S = 36;
const part = () => layer(S, S);

export const pictures = [
  ['dial telephone', () => {
    // dark teal wallpaper with big round flowers
    const s = scene(S, S, 'D');
    for (const [x, y] of [[-3, -2], [12, -4], [27, -4], [32, 12], [31, 21]]) s.rows(x, y, ['.GG.GG.', 'GGGGGGG', 'GGGYGGG', '.GYYYG.', 'GGGYGGG', 'GGGGGGG', '.GG.GG.']);
    // the sideboard
    s.band(28, 28, 'K').band(29, 30, 'A').band(31, 31, 'K').band(32, 35, 'N').px('K', [17, 32], [17, 33], [17, 34], [17, 35]).rect(13, 34, 14, 34, 'Y').rect(20, 34, 21, 34, 'Y');
    const body = part().poly([[12, 10], [26, 10], [32, 27], [6, 27]], 'O').rect(6, 27, 32, 30, 'O').outline();
    body.shade('O', 'R', { depth: 2, against: 'K' });
    body.circ(19, 19, 8.3, 'K').circ(19, 19, 7.3, 'W');
    body.swap('W', 'S', (x, y) => Math.hypot(x - 18, y - 18) > 7.2);
    for (const [x, y] of [[18, 13], [21, 14], [15, 15], [13, 18], [14, 21], [16, 24], [19, 24], [22, 23], [24, 20]]) body.rect(x, y, x + (y === 13 || y === 24 ? 1 : 0), y + (y === 13 || y === 24 ? 0 : 1), 'K');
    body.circ(19, 19, 2.6, 'Y').px('O', [21, 20], [20, 21], [21, 19], [19, 21], [21, 18]).px('W', [18, 17]);
    const hand = part().rrect(9, 2, 29, 6, 2, 'O').rrect(5, 3, 12, 10, 3, 'O').rrect(26, 3, 33, 10, 3, 'O').rect(6, 10, 11, 11, 'O').rect(27, 10, 32, 11, 'O').outline();
    hand.shade('O', 'R', { against: 'K' }).rect(6, 9, 11, 9, 'K').rect(27, 9, 32, 9, 'K').rect(9, 3, 16, 3, 'Y').px('Y', [7, 4], [8, 4], [6, 5]);
    // the curly cord
    const cord = part();
    for (const [x, y] of [[3, 13], [1, 15], [0, 17], [0, 19], [0, 21], [0, 23], [1, 25], [2, 27]]) cord.rows(x, y, ['.OOO.', 'O...R', '.OOR.']);
    return s.draw(cord).draw(body).draw(hand);
  }],

  ['instant camera', () => {
    // a retro sunburst
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 13, x - 17.5) + Math.PI) / (2 * Math.PI)) * 24 + 0.5) % 2 === 0, 'O');
    const cam = part().rrect(3, 4, 32, 21, 3, 'C').rect(7, 2, 14, 4, 'C').rect(26, 3, 29, 3, 'R').outline();
    cam.shade('C', 'B', { depth: 1, against: 'K' });
    cam.where((x, y) => y >= 5 && y <= 9 && cam.get(x, y) === 'C', 'W').rect(3, 10, 32, 10, 'K');
    // flash, finder, lens
    cam.rrect(5, 4, 11, 8, 0, 'K').rect(6, 5, 10, 7, 'Y').px('W', [6, 5], [7, 5], [6, 6]).px('O', [10, 7], [9, 7], [10, 6]);
    cam.rect(25, 5, 30, 8, 'K').rect(26, 6, 29, 7, 'B').px('W', [26, 6], [27, 6]);
    cam.circ(17.5, 11.5, 7.4, 'K').circ(17.5, 11.5, 6.5, 'W').swap('W', 'S', (x, y) => Math.hypot(x - 17.5, y - 11.5) < 6.7 && Math.hypot(x - 16.5, y - 10.5) > 6);
    cam.circ(17.5, 11.5, 4.6, 'K').circ(17.5, 11.5, 3.4, 'B').rect(16, 9, 17, 10, 'W').px('W', [15, 10]).px('C', [19, 13], [18, 14], [19, 12], [18, 13], [20, 12]);
    cam.rect(5, 13, 8, 13, 'O').rect(5, 14, 8, 14, 'R').rect(27, 13, 30, 13, 'O').rect(27, 14, 30, 14, 'R');
    cam.rect(6, 19, 29, 20, 'K');
    // the photograph
    const photo = part().rect(9, 20, 26, 34, 'W').outline();
    photo.shade('W', 'S', { against: 'K' }).rect(11, 21, 24, 30, 'M');
    photo.rows(12, 22, ['.GGG....GGG.', 'GGKKG..GGKKG', 'GGKKGGGGGKKG', 'GGGGGGGGGGGG', 'GMGKGGGGKGMG', 'GGGGKKKKGGGG', '.GGGGGGGGGG.', '..YYWCCWYY..', '..YYYWWYYY..']);
    photo.rect(9, 20, 26, 20, 'K').px('W', [14, 23], [21, 23]);
    return s.draw(cam).draw(photo);
  }],

  ['arcade cabinet', () => {
    const s = scene(S, S, 'V');
    // other machines glowing in the dark on both sides
    for (const [x, c, d] of [[-5, 'C', 'B'], [31, 'M', 'U']]) {
      s.rect(x, 5, x + 9, 32, 'K').rect(x + 1, 6, x + 8, 9, d).rect(x + 1, 12, x + 8, 19, d).rect(x + 2, 13, x + 7, 18, c).rect(x + 1, 21, x + 8, 22, d).rect(x + 1, 24, x + 8, 31, 'V');
    }
    // the carpet
    s.band(31, 31, 'K').band(32, 35, 'U');
    for (const [x, y, c] of [[1, 33, 'M'], [2, 34, 'M'], [3, 33, 'M'], [31, 34, 'M'], [32, 33, 'M'], [33, 34, 'M'], [5, 35, 'C'], [6, 35, 'C'], [29, 32, 'C'], [30, 32, 'C']]) s.px(c, [x, y]);
    const cab = part().rrect(7, 1, 28, 8, 1, 'O').rect(8, 8, 27, 19, 'O').poly([[7, 20], [28, 20], [29, 24], [6, 24]], 'O').rect(8, 25, 27, 34, 'O').outline();
    cab.shade('O', 'R', { against: 'K' });
    // the lit sign
    cab.rect(8, 2, 27, 8, 'K').rect(9, 3, 26, 7, 'Y').rows(14, 3, ['...RR...', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '.RR..RR.']).px('W', [10, 3], [11, 3], [12, 3], [10, 4]).px('O', [26, 7], [25, 7], [24, 7], [26, 6]);
    cab.px('M', [11, 6], [12, 5], [24, 4], [23, 6]);
    // the screen: a flower waits for falling stars
    cab.rect(9, 10, 26, 18, 'K').rect(10, 11, 25, 17, 'B').rect(10, 17, 25, 17, 'G');
    cab.rows(17, 11, ['.M.M.', 'MMYMM', '.YYY.', 'MMYMM', '.MGM.', '..G..']);
    cab.twinkle(14, 12, 'Y').twinkle(24, 14, 'Y').px('Y', [11, 11], [22, 11]).px('W', [14, 12], [24, 14]);
    // controls
    cab.rect(7, 19, 28, 19, 'K').poly([[8, 20], [27, 20], [28, 23], [7, 23]], 'S').rect(6, 24, 29, 24, 'K').rect(8, 20, 27, 20, 'W');
    cab.rect(10, 22, 13, 22, 'K').rect(11, 18, 12, 22, 'K').rrect(9, 14, 14, 19, 2, 'K').rrect(10, 15, 13, 18, 1, 'R').px('W', [11, 16], [10, 16], [11, 15]);
    for (const [x, c] of [[17, 'R'], [20, 'Y'], [23, 'C']]) cab.rect(x, 21, x + 1, 22, c).rect(x + 2, 22, x + 2, 23, 'K').rect(x + 1, 23, x + 1, 23, 'K');
    // the coin door
    cab.rect(12, 27, 23, 33, 'K').rect(13, 28, 22, 32, 'S').rect(14, 29, 16, 31, 'Y').rect(19, 29, 21, 31, 'Y').rect(15, 29, 15, 30, 'K').rect(20, 29, 20, 30, 'K').px('W', [13, 28], [14, 28]);
    return s.draw(cab);
  }],

  ['pocket game', () => {
    const s = scene(S, S, 'O');
    s.stripes('R', 12, 4).stripes('Y', 12, 2, {}).stripes('O', 12, 0);
    const game = part().rrect(7, 2, 28, 32, 2, 'C').rrect(20, 24, 28, 32, 5, 'C').outline();
    game.shade('C', 'B', { depth: 1, against: 'K' }).rect(8, 2, 8, 30, 'W').rect(9, 2, 25, 2, 'W');
    game.rrect(10, 4, 25, 17, 1, 'K').rect(12, 6, 23, 15, 'G');
    // the little game: a frog hops along lily pads after a star
    game.rows(12, 6, ['.........D..', '........DDD.', '.KK..KK..D..', 'KGKKKKGK....', 'KKKKKKKK....', 'KGKKKKGK....', '.KGGGGK.....', '.KK..KK.....', '............', 'DDDDDDD..DDD']);
    game.rect(11, 22, 17, 24, 'K').rect(13, 20, 15, 26, 'K').px('S', [14, 21], [12, 23], [13, 21], [12, 22], [13, 22], [14, 20]);
    for (const [x, y] of [[23, 20], [19, 24]]) game.rrect(x - 1, y - 1, x + 2, y + 2, 1, 'K').rows(x - 1, y - 1, ['.RR.', 'RRRR', 'RRRU', '.RU.']).px('W', [x, y]).px('U', [x + 2, y]);
    game.rect(11, 29, 13, 29, 'K').rect(15, 29, 17, 29, 'K');
    game.line(22, 30, 25, 27, 'B').line(24, 31, 27, 28, 'B').line(20, 29, 23, 26, 'B');
    // frog hands, in white cuffs and golden sleeves
    const arms = part().rect(0, 33, 5, 35, 'Y').rect(0, 30, 6, 32, 'W').rrect(1, 18, 7, 29, 3, 'G').outline();
    arms.shade('G', 'D', { against: 'K' }).shade('W', 'S', { against: 'K' }).mirror(17.5);
    const tips = part().rrect(2, 21, 8, 24, 1, 'G').rect(1, 23, 4, 27, 'G').outline().rect(1, 23, 1, 27, 'G').px('G', [2, 28], [3, 28], [4, 28]).rect(4, 24, 7, 24, 'D').px('Y', [4, 22], [5, 22]).mirror(17.5);
    return s.draw(arms).draw(game).draw(tips);
  }],

  ['boxy computer', () => {
    const s = scene(S, S, 'C');
    for (let x = 1; x < 36; x += 6) s.rect(x, 0, x + 1, 24, 'W');
    s.band(25, 25, 'K').band(26, 35, 'N');
    const box = part();
    // the back of the fat monitor, then its front
    box.poly([[27, 2], [33, 5], [33, 16], [27, 19]], 'N').rrect(3, 1, 27, 19, 1, 'A').outline().rect(28, 2, 28, 18, 'K');
    box.rect(30, 6, 30, 14, 'K').rect(32, 7, 32, 13, 'K');
    box.shade('A', 'N', { against: 'K' }).rect(4, 1, 25, 1, 'W').rect(3, 2, 3, 17, 'W');
    box.rrect(5, 3, 25, 16, 2, 'K').rrect(7, 4, 23, 15, 2, 'D');
    box.rect(11, 6, 12, 8, 'G').rect(18, 6, 19, 8, 'G').rows(10, 10, ['GG.......GG', '.GG.....GG.', '..GGGGGGG..']);
    box.rect(8, 5, 9, 5, 'W').px('W', [8, 6]).rect(20, 18, 21, 18, 'R').rect(23, 18, 24, 18, 'G');
    const base = part().rect(2, 21, 32, 26, 'A').outline().shade('A', 'N', { against: 'K' }).rect(2, 21, 31, 21, 'W');
    base.rect(18, 23, 28, 24, 'K').rect(5, 23, 5, 25, 'N').rect(7, 23, 7, 25, 'N').rect(9, 23, 9, 25, 'N').rect(11, 23, 11, 25, 'N').rect(14, 24, 15, 24, 'R');
    const keys = part().poly([[4, 29], [31, 29], [34, 34], [1, 34]], 'A').outline().shade('A', 'N', { against: 'K' });
    for (let x = 5; x <= 29; x += 3) keys.rect(x, 30, x + 1, 30, 'W');
    for (let x = 4; x <= 31; x += 3) keys.rect(x, 32, x + 1, 32, x === 31 || x === 4 ? 'R' : 'W');
    keys.rect(9, 34, 25, 34, 'W');
    return s.draw(base).draw(box).draw(keys);
  }],

  ['floppy disks', () => {
    // a jazzy 1980s pattern
    const s = scene(S, S, 'M');
    for (const [x, y] of [[1, 18], [30, 24], [15, 0]]) s.rows(x, y, ['.W...W', 'W.W.W.', '...W..']);
    for (const [x, y] of [[1, 24], [32, 17], [0, 1], [31, 0]]) s.rows(x, y, ['C...', 'CC..', 'CCC.', 'CCCC']);
    s.rect(2, 31, 3, 32, 'W').rect(31, 31, 32, 32, 'C').rect(4, 28, 5, 28, 'W');
    // one disk, about its own middle, turned and shaded
    const disk = (cx, cy, deg, c, lo) => {
      const l = part(), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
      const at = (test, col) => l.where((x, y) => { const dx = x - cx, dy = y - cy; return test(dx * co + dy * si, -dx * si + dy * co); }, col);
      const box = (x0, y0, x1, y1, col) => at((u, v) => u >= x0 && u <= x1 && v >= y0 && v <= y1, col);
      at((u, v) => Math.abs(u) <= 9.6 && Math.abs(v) <= 9.6 && u - v < 17, c);
      l.outline().shade(c, lo, { against: 'K' });
      box(-5.6, -9.6, 5.6, -3, 'K');
      box(-4.6, -9.6, 4.6, -4, 'S');
      box(1.4, -8.6, 3.6, -5, 'K');
      box(-7.6, 0.4, 7.6, 9.6, 'K');
      box(-6.6, 1.4, 6.6, 9.6, 'W');
      return { l, box };
    };
    const left = disk(11, 13, -20, 'B', 'V'), right = disk(24, 13, 20, 'R', 'U'), front = disk(17.5, 23.5, 0, 'Y', 'O');
    front.box(-6.6, 1.4, 6.6, 3, 'O');
    front.box(-4.6, 4.4, 4.6, 4.6, 'S');
    front.box(-4.6, 6.4, 2.6, 6.6, 'S');
    front.l.rect(13, 14, 13, 18, 'W').rect(9, 14, 9, 21, 'W').px('K', [9, 32], [26, 32]);
    return s.draw(left.l).draw(right.l).draw(front.l);
  }],

  ['video recorder', () => {
    // plum wallpaper with red diamonds, and a wooden television stand
    const s = scene(S, S, 'U');
    s.where((x, y) => (Math.abs(((x + 60) % 12) - 6) + Math.abs(((y + 8) % 12) - 6)) <= 3, 'R').where((x, y) => (Math.abs(((x + 60) % 12) - 6) + Math.abs(((y + 8) % 12) - 6)) <= 1, 'O');
    s.band(27, 27, 'K').band(28, 29, 'A').band(30, 30, 'K').band(31, 35, 'N');
    // two tapes in their boxes on top
    const pile = part().rect(6, 6, 26, 10, 'V').outline();
    pile.rect(9, 7, 20, 9, 'W').rect(9, 7, 11, 9, 'O').rect(23, 7, 24, 9, 'B').rect(20, 7, 20, 9, 'S');
    const top = part().rect(9, 1, 28, 4, 'V').outline();
    top.rect(12, 2, 23, 3, 'W').rect(12, 2, 14, 3, 'C').rect(26, 2, 26, 3, 'B').rect(23, 2, 23, 3, 'S');
    const box = part().poly([[4, 11], [31, 11], [33, 14], [2, 14]], 'W').rect(2, 15, 33, 26, 'S').outline();
    box.rect(2, 15, 33, 15, 'K').rect(2, 16, 3, 26, 'N').rect(32, 16, 33, 26, 'N').rect(4, 16, 4, 26, 'K').rect(31, 16, 31, 26, 'K').swap('W', 'S', (x, y) => y === 14 || x > 31);
    box.rect(5, 17, 22, 21, 'K').rect(24, 17, 30, 21, 'K').rows(25, 18, ['C....', 'CC..C', 'C..CC']);
    box.rect(25, 24, 26, 25, 'R').rect(28, 24, 29, 25, 'Y').rect(6, 24, 7, 25, 'K');
    // the tape on its way in
    const tape = part().poly([[7, 19], [20, 19], [22, 29], [5, 29]], 'V').rect(5, 29, 22, 32, 'V').outline();
    tape.rect(6, 19, 21, 19, 'K').rect(5, 29, 22, 29, 'K').rect(8, 30, 19, 31, 'W').rect(8, 30, 10, 31, 'Y').line(7, 20, 5, 28, 'B');
    tape.rect(8, 22, 19, 26, 'W').rect(8, 26, 19, 26, 'S');
    for (const x of [8, 15]) tape.rows(x, 22, ['.KKK.', 'KKWKK', 'KWSWK', 'KKWKK', '.KKK.']);
    return s.draw(box).draw(pile).draw(top).draw(tape);
  }],

  ['gumball machine', () => {
    // white shop tiles
    const s = scene(S, S, 'W');
    s.where((x, y) => y % 5 === 4 || (x + (Math.floor(y / 5) % 2 ? 4 : 0)) % 8 === 7, 'S');
    s.band(29, 29, 'K').checker(30, 35, 3, 'C', 'B');
    const base = part().rect(10, 20, 25, 21, 'R').poly([[11, 22], [24, 22], [27, 31], [8, 31]], 'R').rrect(6, 31, 29, 34, 1, 'R').outline();
    base.shade('R', 'U', { depth: 2, against: 'K' }).rect(10, 22, 25, 22, 'K');
    base.circ(17.5, 25.5, 3, 'K').circ(17.5, 25.5, 2.2, 'S').rect(15, 25, 20, 26, 'W').px('S', [20, 26], [19, 26]);
    base.rrect(14, 29, 21, 34, 1, 'K').rect(15, 30, 20, 33, 'U').rows(16, 30, ['.YY.', 'YWYY', 'YYYO', '.YO.']).rect(8, 32, 11, 32, 'M').px('M', [12, 24], [12, 25], [11, 26], [11, 27]);
    const globe = part().circ(17.5, 11.5, 9.7, 'C').outline();
    const seq = ['R', 'Y', 'G', 'O', 'B', 'M'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const x = 5 + i * 4 + (j % 2) * 2, y = 6 + j * 4, c = seq[(i * 2 + j * 3 + (i > 2 ? 1 : 0)) % 6];
      for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) if (globe.get(x + u, y + v) === 'C') globe.set(x + u, y + v, (u === 0 || u === 3) && (v === 0 || v === 3) ? 'K' : u === 1 && v === 1 ? 'W' : c);
    }
    globe.px('W', [12, 5], [13, 4], [11, 6], [10, 7], [14, 4]);
    const lid = part().rrect(13, 0, 22, 2, 1, 'R').outline().px('M', [14, 1], [15, 1]).px('U', [21, 2], [20, 2], [22, 1]);
    return s.draw(base).draw(globe).draw(lid);
  }],

  ['pinball table', () => {
    const s = scene(S, S, 'U');
    for (const [x, y, c] of [[1, 5, 'M'], [3, 14, 'Y'], [0, 20, 'M'], [31, 4, 'Y'], [32, 13, 'M'], [2, 10, 'M'], [33, 20, 'Y'], [31, 9, 'M'], [1, 26, 'Y']]) s.rect(x, y, x + 1, y + 1, c);
    const table = part().poly([[8, 8], [27, 8], [33, 32], [2, 32]], 'O').rect(2, 33, 33, 34, 'O').outline();
    table.rect(3, 33, 32, 34, 'R').shade('O', 'R', { against: 'K' });
    table.poly([[10, 8], [25, 8], [30, 31], [5, 31]], 'K').poly([[11, 9], [24, 9], [29, 30], [6, 30]], 'C');
    // the lane for the ball, on the right
    table.line(23, 13, 26, 30, 'K').shade('C', 'B', { against: 'K', sides: 'r' });
    // slingshots, flippers, drain
    table.poly([[8, 22], [11, 26], [8, 26]], 'Y').poly([[23, 22], [23, 26], [20, 26]], 'Y');
    table.line(7, 27, 11, 29, 'K').line(25, 27, 21, 29, 'K');
    const flip = part().line(10, 28, 14, 30, 'R', 2).line(22, 28, 18, 30, 'R', 2).outline().px('W', [10, 28], [22, 28]);
    const bump = (x, y) => part().circ(x, y, 2.6, 'W').outline().circ(x, y, 1.5, 'R').px('Y', [x, y]).px('S', [x + 2, y + 1], [x + 1, y + 2]);
    const ball = part().circ(17.5, 23.5, 1.6, 'S').outline().px('W', [17, 23], [18, 23], [17, 24]);
    const sign = part().rrect(6, 1, 29, 8, 1, 'Y').outline().shade('Y', 'O', { against: 'K' });
    sign.rows(12, 2, ['....RRRR....', '.R.RRRRRR.R.', '..RRWRRWRR..', '.RRRWRRWRRR.', '..RRRRRRRR..', '.R.RRRRRR.R.']);
    s.draw(table).draw(flip).draw(bump(13, 13)).draw(bump(20, 14)).draw(bump(16, 18)).draw(ball).draw(sign);
    return s;
  }],

  ['slide projector', () => {
    const s = scene(S, S, 'V');
    s.band(30, 30, 'K').band(31, 32, 'A').band(33, 33, 'K').band(34, 35, 'N');
    // the picture on the wall, and the beam that throws it there
    s.poly([[17, 13], [34, 13], [30, 23], [29, 25], [27, 21]], 'B');
    s.rect(13, 1, 34, 13, 'W').rect(14, 2, 33, 12, 'C').circ(29, 5, 2.4, 'Y').ell(19, 13, 7, 5, 'G').ell(30, 14, 7, 5, 'D').rect(13, 13, 34, 13, 'W');
    s.where((x, y) => y > 13 && y < 16 && s.get(x, y) === 'G', 'V').where((x, y) => y > 13 && s.get(x, y) === 'D', 'B').rect(17, 4, 21, 4, 'W').rect(18, 3, 20, 3, 'W');
    const box = part().rrect(2, 19, 23, 29, 2, 'O').rect(24, 21, 28, 26, 'S').rect(4, 30, 6, 30, 'O').rect(19, 30, 21, 30, 'O').outline();
    box.shade('O', 'R', { against: 'K' });
    const tray = part().ell(12.5, 17, 11.3, 5.2, 'S').rect(2, 17, 23, 19, 'S').outline();
    return s.draw(box).draw(tray);
  }],
];
