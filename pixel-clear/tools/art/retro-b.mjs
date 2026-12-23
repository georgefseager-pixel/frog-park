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
    const body = part().poly([[13, 10], [26, 10], [32, 27], [7, 27]], 'O').rect(6, 27, 33, 30, 'O').outline();
    body.shade('O', 'R', { depth: 2, against: 'K' });
    body.circ(19.5, 19.5, 8.4, 'K').circ(19.5, 19.5, 7.4, 'W');
    body.swap('W', 'S', (x, y) => Math.hypot(x - 18.5, y - 18.5) > 7.2);
    for (const [x, y] of [[19, 14], [23, 16], [15, 16], [14, 19], [15, 22], [19, 24], [23, 22], [24, 19]]) body.rect(x, y, x + 1, y + 1, 'K');
    body.circ(19.5, 19.5, 2.95, 'Y').px('O', [22, 19], [22, 20], [22, 21], [21, 21], [21, 22], [20, 22], [19, 22]).px('W', [18, 18]);
    const hand = part().rrect(9, 2, 30, 6, 2, 'O').rrect(6, 3, 13, 10, 3, 'O').rrect(26, 3, 33, 10, 3, 'O').rect(7, 10, 12, 11, 'O').rect(27, 10, 32, 11, 'O').outline();
    hand.shade('O', 'R', { against: 'K' }).rect(7, 9, 12, 9, 'K').rect(27, 9, 32, 9, 'K').rect(10, 3, 17, 3, 'Y').px('Y', [8, 4], [9, 4], [7, 5]);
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
    cab.rows(20, 11, ['.M.M.', 'MMYMM', '.YYY.', 'MMYMM', '.MGM.', '..G..']);
    cab.twinkle(12, 12, 'Y').twinkle(17, 14, 'Y').px('Y', [15, 11], [18, 11], [10, 13]).px('W', [12, 12], [17, 14]);
    // controls
    cab.rect(7, 19, 28, 19, 'K').poly([[8, 20], [27, 20], [28, 23], [7, 23]], 'S').rect(6, 24, 29, 24, 'K').rect(8, 20, 27, 20, 'W');
    cab.rect(10, 22, 13, 22, 'K').rect(11, 18, 12, 22, 'K').rrect(9, 14, 14, 19, 2, 'K').rrect(10, 15, 13, 18, 1, 'R').px('W', [11, 16], [10, 16], [11, 15]);
    for (const [x, c] of [[17, 'R'], [20, 'Y'], [23, 'C']]) cab.rect(x, 21, x + 1, 22, c).rect(x, 23, x + 1, 23, 'K');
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
    game.rect(11, 22, 17, 24, 'K').rect(13, 20, 15, 26, 'K').px('S', [13, 20], [14, 20], [13, 21], [11, 22], [12, 22], [11, 23]);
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
    for (const [x, y] of [[0, 25], [30, 24]]) s.rows(x, y, ['.W...W', 'W.W.W.', '...W..']);
    for (const [x, y] of [[2, 19], [31, 28], [0, 0]]) s.rows(x, y, ['C...', 'CC..', 'CCC.', 'CCCC']);
    s.rect(2, 31, 3, 32, 'C').rect(30, 20, 31, 21, 'C');
    // one disk, about its own middle, turned and shaded
    const disk = (cx, cy, deg, c, lo) => {
      const l = part(), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
      const at = (test, col) => l.where((x, y) => { const dx = x - cx, dy = y - cy; return test(dx * co + dy * si, -dx * si + dy * co); }, col);
      const box = (x0, y0, x1, y1, col) => at((u, v) => u >= x0 && u <= x1 && v >= y0 && v <= y1, col);
      at((u, v) => Math.abs(u) <= 9.6 && Math.abs(v) <= 9.6 && u - v < 17, c);
      l.outline().shade(c, lo, { depth: lo === 'O' ? 1 : 2, against: 'K' });
      if (!deg) box(-5.6, -9.6, 5.6, -3, 'K');
      box(-4.6, -9.6, 4.6, -4, 'S');
      box(1.4, -8.6, 3.6, -5, 'K');
      return { l, box };
    };
    const left = disk(11.5, 12.5, -18.43, 'B', 'V'), right = disk(23.5, 12.5, 18.43, 'R', 'U'), front = disk(17.5, 23.5, 0, 'Y', 'O');
    front.box(-7.6, 0.4, 7.6, 9.6, 'K');
    front.box(-6.6, 1.4, 6.6, 9.6, 'W');
    front.box(-6.6, 1.4, 6.6, 3, 'O');
    front.box(-4.6, 4.4, 4.6, 4.6, 'S');
    front.box(-4.6, 6.4, 2.6, 6.6, 'S');
    front.l.rect(13, 14, 13, 18, 'W').rect(9, 14, 9, 21, 'W').px('K', [9, 32], [26, 32]);
    return s.draw(left.l).draw(right.l).draw(front.l);
  }],

  ['video recorder', () => {
    // plum wall with painted rainbow hoops, and a wooden television stand
    const s = scene(S, S, 'U');
    for (const [r, c] of [[12, 'R'], [9.5, 'O'], [7, 'Y'], [4.5, 'U']]) s.circ(-1, 14, r, c).circ(36.5, 3, r, c);
    s.band(29, 29, 'K').band(30, 31, 'A').band(32, 32, 'K').band(33, 35, 'N');
    // one tape standing up (most of the film still on its first reel), one lying down in its box
    const up = part().rrect(12, 1, 31, 10, 1, 'V').outline();
    up.rect(13, 1, 30, 1, 'B').rect(14, 2, 24, 3, 'W').rect(25, 2, 29, 3, 'R').rect(14, 5, 29, 9, 'K');
    up.rrect(15, 5, 21, 9, 1, 'N').rect(17, 6, 19, 8, 'W').px('K', [18, 7]).rect(25, 6, 27, 8, 'W').px('K', [26, 7]).rect(22, 6, 22, 8, 'N');
    const flat = part().rect(4, 12, 25, 14, 'O').outline();
    flat.rect(10, 12, 21, 14, 'W').rect(10, 13, 21, 13, 'C').rect(5, 13, 7, 13, 'Y').rect(22, 14, 25, 14, 'R').rect(25, 12, 25, 14, 'R');
    const box = part().rect(3, 16, 32, 16, 'W').rect(2, 17, 33, 28, 'S').outline();
    box.rect(2, 17, 33, 17, 'W').rect(2, 18, 33, 18, 'K').rect(2, 19, 3, 28, 'N').rect(32, 19, 33, 28, 'N').rect(4, 19, 4, 28, 'K').rect(31, 19, 31, 28, 'K');
    box.rect(5, 19, 22, 22, 'K').rect(24, 19, 30, 25, 'K').rows(25, 20, ['C....', 'CCC..', 'CCCCC', 'CCC..', 'C....']);
    box.rect(25, 27, 26, 28, 'R').rect(28, 27, 29, 28, 'Y');
    // the tape on its way in
    const tape = part().poly([[7, 21], [20, 21], [22, 28], [5, 28]], 'V').rect(5, 28, 22, 32, 'V').outline();
    tape.rect(6, 20, 21, 20, 'K').line(7, 21, 5, 28, 'B').rect(5, 28, 22, 28, 'B').poly([[10, 22], [17, 22], [18, 26], [9, 26]], 'W').rect(9, 26, 18, 26, 'O').rect(9, 25, 18, 25, 'O');
    tape.rect(8, 30, 19, 31, 'W').rect(8, 30, 10, 31, 'O');
    return s.draw(box).draw(flat).draw(up).draw(tape);
  }],

  ['gumball machine', () => {
    // white shop tiles
    const s = scene(S, S, 'W');
    s.where((x, y) => y % 5 === 4 || (x + (Math.floor(y / 5) % 2 ? 4 : 0)) % 8 === 7, 'S');
    s.band(29, 29, 'K').checker(30, 35, 3, 'C', 'B');
    const base = part().rect(10, 21, 25, 22, 'R').poly([[11, 23], [24, 23], [27, 31], [8, 31]], 'R').rrect(6, 31, 29, 33, 1, 'R').outline();
    base.shade('R', 'U', { depth: 2, against: 'K' }).rect(10, 23, 25, 23, 'K');
    base.circ(17.5, 25.5, 2.8, 'K').circ(17.5, 25.5, 2, 'S').rect(16, 25, 19, 25, 'W');
    base.rrect(14, 28, 21, 33, 1, 'K').rect(15, 29, 20, 32, 'U').rows(16, 29, ['.YY.', 'YWYY', 'YYYO', '.YO.']).rect(8, 32, 11, 32, 'M').px('M', [12, 25], [12, 26], [11, 27], [11, 28]);
    const globe = part().circ(17.5, 12.5, 9.7, 'C').outline();
    const seq = ['R', 'Y', 'G', 'O', 'B', 'M'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const x = 5 + i * 4 + (j % 2) * 2, y = 7 + j * 4, c = seq[(i * 2 + j * 3 + (i > 2 ? 1 : 0)) % 6];
      for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) if (globe.get(x + u, y + v) === 'C') globe.set(x + u, y + v, (u === 0 || u === 3) && (v === 0 || v === 3) ? 'K' : u === 1 && v === 1 ? 'W' : c);
    }
    globe.px('W', [12, 6], [13, 5], [11, 6], [14, 5], [12, 5]);
    const lid = part().rrect(13, 1, 22, 3, 1, 'R').outline().px('M', [14, 2], [15, 2]).px('U', [21, 3], [20, 3], [22, 2]);
    return s.draw(base).draw(globe).draw(lid);
  }],

  ['pinball table', () => {
    // the lights of the arcade behind
    const s = scene(S, S, 'U');
    for (const [x, y, c] of [[1, 5, 'M'], [3, 14, 'Y'], [0, 20, 'M'], [31, 4, 'Y'], [32, 13, 'M'], [2, 10, 'M'], [33, 20, 'Y'], [31, 9, 'M'], [1, 26, 'Y']]) s.rect(x, y, x + 1, y + 1, c);
    const table = part().poly([[6, 8], [29, 8], [33, 32], [2, 32]], 'O').rect(2, 33, 33, 34, 'O').outline();
    table.rect(3, 33, 32, 34, 'R').shade('O', 'R', { against: 'K' });
    table.poly([[8, 8], [27, 8], [31, 32], [4, 32]], 'K').poly([[9, 9], [26, 9], [30, 31], [5, 31]], 'C');
    // the lane the ball is fired up, with its spring
    table.line(24, 14, 26, 31, 'K').shade('C', 'B', { against: 'K', sides: 'r' }).rect(27, 26, 28, 31, 'S').px('K', [27, 27], [28, 27], [27, 29], [28, 29], [27, 31], [28, 31]);
    // the drain, and lamps set in the table
    table.rect(13, 31, 18, 32, 'K').rows(17, 22, ['.M.', 'MMM', '.M.']).px('M', [9, 11], [10, 11], [9, 12], [10, 12], [23, 10], [24, 10], [23, 11], [24, 11]);
    const sling = part().poly([[7, 20], [7, 24], [10, 26]], 'Y').poly([[24, 20], [24, 24], [21, 26]], 'Y').outline().px('O', [7, 24], [8, 25], [24, 24], [23, 25], [10, 26], [21, 26]);
    const flip = part().line(8, 28, 13, 30, 'R').line(8, 27, 13, 29, 'R').line(23, 28, 18, 30, 'R').line(23, 27, 18, 29, 'R').outline().px('W', [8, 27], [23, 27]);
    const bump = (x, y, c, lo) => part().circ(x, y, 2.6, c).outline().shade(c, lo, { against: 'K' }).rect(x - 1, y - 1, x + 1, y + 1, 'W').px(c, [x, y]);
    const ball = part().circ(12.5, 22.5, 1.6, 'S').outline().px('W', [12, 22], [13, 22], [12, 23]);
    // the lit sign: a rising sun
    const sign = part().rrect(6, 1, 29, 8, 1, 'Y').outline();
    sign.where((x, y) => sign.get(x, y) === 'Y' && Math.floor((Math.atan2(8.5 - y, x - 17.5) / Math.PI) * 11) % 2 === 0, 'O').circ(17.5, 8.5, 4.6, 'R').where((x, y) => y > 8 && sign.get(x, y) === 'R', '.').rect(6, 9, 29, 9, 'K');
    sign.px('W', [15, 6], [16, 5], [15, 7]);
    return s.draw(table).draw(sling).draw(flip).draw(bump(17, 12, 'R', 'U')).draw(bump(11, 16, 'Y', 'O')).draw(bump(20, 18, 'R', 'U')).draw(ball).draw(sign);
  }],

  ['slide projector', () => {
    const s = scene(S, S, 'V');
    s.band(31, 31, 'K').band(32, 33, 'A').band(34, 34, 'K').band(35, 35, 'N');
    // the beam, and the holiday picture it throws on the wall
    s.poly([[30, 24], [30, 25], [35, 30], [35, 14], [33, 14]], 'Y');
    s.rect(12, 1, 34, 13, 'W');
    const view = part().rect(13, 2, 33, 12, 'C').circ(29, 5, 2.4, 'Y').ell(18, 13, 7, 5, 'G').ell(30, 14, 7, 5, 'D');
    s.draw(view.where((x, y) => y > 12, '.').where((x) => x > 33 || x < 13, '.')).rect(16, 5, 20, 5, 'W').rect(17, 4, 19, 4, 'W');
    const box = part().rrect(2, 20, 23, 29, 2, 'O').rect(24, 22, 26, 28, 'S').rect(27, 21, 29, 28, 'S').rect(4, 30, 7, 30, 'O').rect(18, 30, 21, 30, 'O').outline();
    box.shade('O', 'R', { against: 'K', depth: 2 }).rect(26, 21, 26, 28, 'K').rect(29, 22, 29, 27, 'W').rect(24, 24, 25, 24, 'W');
    for (const x of [4, 6, 8, 10]) box.rect(x, 25, x, 27, 'K');
    box.rect(14, 25, 15, 26, 'W').rect(18, 25, 19, 26, 'G');
    // the round tray of slides
    const tray = part().ell(12.5, 15.5, 11.3, 5.3, 'S').rect(2, 16, 23, 18, 'S').ell(12.5, 18.5, 11.3, 5.3, 'S').outline();
    tray.where((x, y) => tray.get(x, y) === 'S' && ((x - 12.5) / 11.3) ** 2 + ((y - 15.5) / 5.3) ** 2 > 1 && x % 2 === 0, 'K');
    tray.where((x, y) => { const q = ((x - 12.5) / 11.3) ** 2 + ((y - 15.5) / 5.3) ** 2; return q <= 1; }, 'W');
    for (let i = 0; i < 20; i++) {
      const a = ((i + 0.5) * Math.PI) / 10, c = Math.cos(a), d = Math.sin(a);
      tray.line(12.5 + c * 7, 15.5 + d * 3.2, 12.5 + c * 10, 15.5 + d * 4.6, 'K');
    }
    tray.ell(12.5, 15.5, 5.6, 2.6, 'K').ell(12.5, 15.5, 4.6, 1.6, 'S').rect(11, 15, 13, 15, 'W');
    return s.draw(box).draw(tray);
  }],

  ['puzzle cube', () => {
    const s = scene(S, S, 'A');
    for (const [x, y] of [[1, 2], [4, 7], [32, 2], [31, 8]]) s.rect(x, y, x + 1, y + 1, 'W');
    s.band(22, 22, 'K').band(23, 35, 'N').rect(0, 27, 35, 27, 'K').rect(0, 32, 35, 32, 'K');
    const cube = part();
    // the lower two layers, seen corner on
    const top = (x) => 21 - Math.floor(Math.abs(x - 18) / 2);
    cube.where((x, y) => x >= 2 && x <= 34 && y >= top(x) && y <= top(x) + 10, 'K');
    cube.where((x, y) => x >= 2 && x <= 34 && y < top(x) && y >= 6 + Math.floor(Math.abs(x - 18) / 2), 'K');
    const left = ['GGR', 'GYG'], right = ['BOB', 'RBO'], dark = { B: 'V', R: 'U', W: 'A' };
    for (let x = 3; x <= 33; x++) {
      const d = Math.abs(x - 18);
      if (d % 5 === 0) continue;
      for (let row = 0; row < 2; row++) for (let k = 1; k <= 4; k++) {
        const col = Math.floor(d / 5);
        cube.set(x, top(x) + row * 5 + k, x < 18 ? left[row][2 - col] : right[row][col]);
      }
    }
    // the top layer, turned to face us
    cube.rect(7, 2, 29, 20, 'K');
    const xs = [[8, 13], [15, 21], [23, 28]], ups = ['YBY', 'OYG', 'YYR'], front = ['R', 'B', 'W'];
    for (let row = 0; row < 3; row++) xs.forEach(([a, b], k) => cube.rect(a, 3 + row * 4, b, 5 + row * 4, ups[row][k]));
    xs.forEach(([a, b], k) => cube.rect(a, 15, b, 19, front[k]).rect(a, 19, b, 19, dark[front[k]]).rect(b, 15, b, 19, dark[front[k]]));
    cube.px('W', [8, 3], [9, 3], [8, 4], [15, 11], [16, 11], [15, 12]);
    return s.draw(cube);
  }],

  ['virtual pet', () => {
    const s = scene(S, S, 'P');
    for (const [x, y] of [[1, 3], [28, 12], [1, 27], [29, 29], [10, 0]]) s.rows(x, y, ['MM.MM', 'MMMMM', '.MMM.', '..M..']);
    // key ring and chain
    const chain = part();
    chain.arc(27, 6, 3.9, 3.9, 0, 360, 'S', 2).outline();
    const links = part().line(17.5, 7, 23, 7, 'S', 2).outline();
    for (const x of [18, 21]) links.rect(x, 6, x, 8, 'K');
    const egg = part().where((x, y) => ((x - 17.5) / 12.4) ** 2 + ((y - 22) / (y < 22 ? 14 : 12)) ** 2 <= 1, 'Y').outline();
    egg.swap('Y', 'O', (x, y) => ((x - 16) / 12.6) ** 2 + ((y - 20.4) / (y < 22 ? 14 : 12.2)) ** 2 > 1);
    egg.rrect(8, 13, 27, 27, 2, 'K').rrect(9, 14, 26, 26, 2, 'C').rrect(10, 15, 25, 25, 1, 'K').rect(11, 16, 24, 24, 'W');
    egg.rows(12, 17, ['..GG....GG..', '.GKKG..GKKG.', '.GKKGGGGKKG.', 'GGGGGGGGGGGG', 'GMMGKGGKGMMG', '.GGGGKKGGGG.', '..GGGGGGGG..']).rect(11, 24, 24, 24, 'D');
    for (const x of [11, 17, 23]) egg.rect(x - (x > 17 ? 1 : 0), 29, x + (x > 17 ? 0 : 1), 30, 'R');
    egg.px('W', [11, 12], [12, 11], [13, 10], [12, 12]);
    return s.draw(links).draw(chain).draw(egg);
  }],

  ['flip clock', () => {
    const s = scene(S, S, 'W');
    for (let x = 0; x < 36; x += 6) s.rect(x, 0, x + 2, 27, 'A');
    s.band(28, 28, 'K').band(29, 30, 'A').band(31, 31, 'K').band(32, 35, 'N');
    const clock = part().rrect(2, 7, 33, 28, 7, 'O').rect(13, 4, 22, 6, 'R').rect(6, 29, 10, 30, 'O').rect(25, 29, 29, 30, 'O').outline();
    clock.shade('O', 'R', { depth: 2, against: 'K' }).rect(13, 6, 22, 6, 'U').rect(8, 7, 11, 7, 'Y').px('Y', [6, 8], [7, 8], [5, 9], [4, 10]);
    clock.rrect(5, 10, 30, 24, 3, 'K').rrect(7, 12, 17, 22, 1, 'C').rrect(19, 12, 29, 22, 1, 'V');
    // a sun on one flap, a moon on the other
    clock.circ(12, 17, 3.7, 'Y').px('Y', [12, 12], [12, 22], [8, 13], [16, 13], [8, 21], [16, 21]);
    clock.circ(23.5, 17, 4.3, 'Y').circ(26, 15.4, 3.5, 'V').px('W', [26, 13], [28, 15], [28, 21], [20, 12]);
    clock.rect(7, 17, 29, 17, 'K').rect(6, 16, 6, 18, 'S').rect(18, 16, 18, 18, 'S').rect(30, 16, 30, 18, 'S');
    clock.rect(10, 26, 12, 26, 'K').rect(23, 26, 25, 26, 'K').rect(16, 26, 19, 26, 'W');
    return s.draw(clock);
  }],

  ['diner milkshake', () => {
    const s = scene(S, S, 'C');
    s.band(24, 24, 'K').band(25, 26, 'S').band(27, 27, 'K').checker(28, 35, 4, 'R', 'W');
    // a starburst clock on the wall
    s.line(0, 9, 10, 9, 'Y').line(5, 3, 5, 15, 'Y').line(1, 5, 9, 13, 'Y').line(1, 13, 9, 5, 'Y').circ(5, 9, 2.5, 'O').circ(5, 9, 1.5, 'W');
    s.px('K', [5, 9], [5, 8], [6, 9]);
    const bottle = part().rrect(29, 17, 33, 26, 1, 'R').rect(30, 14, 32, 17, 'R').rect(30, 12, 32, 13, 'W').outline().rect(30, 14, 32, 14, 'K').rect(29, 20, 33, 23, 'W').px('S', [33, 20], [33, 21], [33, 22], [33, 23], [32, 13], [32, 12]);
    const straw = part().line(21, 15, 27, 3, 'W', 3).outline();
    straw.where((x, y) => straw.get(x, y) === 'W' && Math.floor((y + x * 0.5) / 2) % 2 === 0, 'B');
    const glass = part().poly([[10, 14], [25, 14], [22, 29], [13, 29]], 'M').rect(16, 30, 19, 31, 'C').rrect(11, 32, 24, 33, 1, 'C').outline();
    glass.shade('M', 'R', { depth: 2, against: 'K' }).rect(12, 17, 12, 21, 'W').rect(13, 23, 13, 26, 'W').rect(12, 32, 15, 32, 'W');
    glass.rect(9, 14, 26, 15, 'C').rect(8, 14, 8, 15, 'K').rect(27, 14, 27, 15, 'K').rect(9, 16, 26, 16, 'K').rect(10, 14, 15, 14, 'W');
    const cream = part().ell(17.5, 12, 8, 3, 'W').ell(17, 9, 5.8, 2.8, 'W').ell(17.5, 6.5, 3.4, 2.4, 'W').outline();
    cream.shade('W', 'S', { against: 'K', depth: 1 }).line(12, 10, 16, 11, 'S').line(17, 11, 20, 10, 'S').line(15, 7, 18, 8, 'S');
    const cherry = part().circ(16.5, 3.5, 1.7, 'R').outline().px('W', [16, 3]).px('K', [18, 1], [18, 0], [19, 0]);
    return s.draw(bottle).draw(straw).draw(glass).draw(cream).draw(cherry);
  }],

  ['camper van', () => {
    // a big sunset at the seaside
    const s = scene(S, S, 'O');
    s.circ(17.5, 11.5, 11.4, 'Y').rect(0, 3, 6, 3, 'M').rect(2, 2, 8, 2, 'M').rect(28, 5, 34, 5, 'M').rect(30, 4, 35, 4, 'M').rect(0, 9, 3, 9, 'M').rect(33, 11, 35, 11, 'M');
    s.band(16, 23, 'B').rect(0, 18, 1, 18, 'W').rect(34, 20, 35, 20, 'W').rect(0, 22, 1, 22, 'W').band(24, 24, 'W').band(25, 35, 'A');
    s.rect(4, 32, 31, 32, 'N').rect(6, 33, 29, 33, 'N').px('N', [1, 30], [2, 34], [33, 34], [34, 29], [31, 35], [4, 35]);
    const van = part().rrect(3, 13, 32, 28, 4, 'W').rect(3, 21, 32, 28, 'C').rect(2, 27, 33, 28, 'S').outline();
    van.shade('C', 'B', { against: 'KS', sides: 'r' }).rect(3, 20, 32, 20, 'K').rect(3, 26, 32, 26, 'B').swap('W', 'S', (x, y) => y === 19 || x === 32);
    van.rrect(5, 14, 11, 19, 1, 'K').rrect(13, 14, 19, 19, 1, 'K').poly([[21, 14], [28, 14], [31, 19], [21, 19]], 'K');
    van.rect(6, 15, 10, 18, 'V').rect(14, 15, 18, 18, 'V').poly([[22, 15], [27, 15], [29, 18], [22, 18]], 'V');
    for (const x of [6, 14]) van.rows(x, 15, ['RR.RR', 'R...R']);
    van.px('C', [23, 17], [24, 16], [25, 15], [24, 17], [25, 16], [26, 15], [23, 18]).rect(20, 21, 20, 26, 'K').rect(27, 21, 27, 24, 'K').rect(22, 22, 23, 22, 'W').rect(12, 21, 12, 24, 'K');
    van.rrect(30, 21, 33, 24, 0, 'K').rect(31, 22, 32, 23, 'Y').rect(3, 22, 3, 24, 'R').rect(4, 21, 4, 25, 'K');
    van.rect(8, 11, 9, 12, 'K').rect(25, 11, 26, 12, 'K');
    const board = part().poly([[2, 8], [7, 6], [27, 6], [33, 7.5], [27, 10], [7, 10]], 'R').outline().rect(5, 8, 30, 8, 'W').shade('R', 'U', { against: 'K', sides: 'b' });
    board.swap('U', 'R').px('K', [5, 11], [6, 11], [5, 12]);
    const wheel = (x) => part().circ(x, 28.5, 5, 'K').circ(x, 28.5, 2.1, 'S').rect(x - 0.5, 27, x + 0.5, 28, 'W');
    return s.draw(van).draw(board).draw(wheel(9.5)).draw(wheel(25.5));
  }],
];
