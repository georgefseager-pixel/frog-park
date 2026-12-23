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
    for (const [x, y] of [[0, 1], [12, -3], [24, -3], [31, 11], [-3, 11], [0, 21], [31, 21]]) s.rows(x, y, ['.GG.GG.', 'GGGGGGG', 'GGGYGGG', '.GYYYG.', 'GGGYGGG', 'GGGGGGG', '.GG.GG.']);
    // the sideboard
    s.band(28, 28, 'K').band(29, 30, 'A').band(31, 31, 'K').band(32, 35, 'N').px('K', [17, 32], [17, 33], [17, 34], [17, 35]).rect(13, 34, 14, 34, 'Y').rect(20, 34, 21, 34, 'Y');
    const body = part().poly([[14, 10], [24, 10], [31, 27], [7, 27]], 'O').rect(6, 27, 32, 30, 'O').outline();
    body.shade('O', 'R', { depth: 2, against: 'K' });
    body.circ(19, 19, 7.2, 'K').circ(19, 19, 6.3, 'W');
    body.swap('W', 'S', (x, y) => Math.hypot(x - 18, y - 18) > 6.2);
    for (const [x, y] of [[19, 14], [22, 15], [16, 15], [14, 18], [24, 18], [14, 21], [24, 21], [16, 23], [19, 24], [22, 23]]) body.px('K', [x, y]);
    body.circ(19, 19, 2.3, 'Y').px('O', [21, 20], [20, 21], [21, 19], [19, 21]);
    const hand = part().rrect(9, 2, 29, 6, 2, 'O').rrect(5, 3, 12, 10, 3, 'O').rrect(26, 3, 33, 10, 3, 'O').rect(6, 10, 11, 11, 'O').rect(27, 10, 32, 11, 'O').outline();
    hand.shade('O', 'R', { against: 'K' }).rect(6, 9, 11, 9, 'K').rect(27, 9, 32, 9, 'K').rect(9, 3, 16, 3, 'Y').px('Y', [7, 4], [8, 4], [6, 5]);
    // the curly cord
    const cord = part();
    for (const [x, y] of [[3, 12], [1, 14], [0, 17], [0, 20], [0, 23], [1, 26]]) cord.rows(x, y, ['.OO.', 'O..O', 'O..O', '.OO.']);
    cord.rect(4, 29, 6, 29, 'O').px('R', [4, 15], [3, 17], [3, 20], [3, 23], [3, 26], [4, 28]);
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
    photo.rows(12, 22, ['.GGG....GGG.', 'GGKKG..GGKKG', 'GGKKGGGGGKKG', 'GGGGGGGGGGGG', 'GMGKGGGGKGMG', 'GGGGKKKKGGGD', '.GGGGGGGGDD.', '..YYWCCWYY..', '..YYYWWYYY..']);
    photo.rect(9, 20, 26, 20, 'K').px('W', [14, 23], [21, 23]);
    return s.draw(cam).draw(photo);
  }],

  ['arcade cabinet', () => {
    const s = scene(S, S, 'V');
    // other machines glowing in the dark on both sides
    for (const [x, c, d] of [[-5, 'C', 'B'], [31, 'M', 'P']]) {
      s.rect(x, 5, x + 9, 32, 'K').rect(x + 1, 6, x + 8, 9, d).rect(x + 1, 12, x + 8, 19, d).rect(x + 2, 13, x + 7, 18, c).rect(x + 1, 21, x + 8, 22, d).rect(x + 1, 24, x + 8, 31, 'V');
    }
    // the carpet
    s.band(31, 31, 'K').band(32, 35, 'U');
    for (const [x, y, c] of [[1, 33, 'M'], [2, 34, 'M'], [3, 33, 'M'], [31, 34, 'M'], [32, 33, 'M'], [33, 34, 'M'], [5, 35, 'C'], [6, 35, 'C'], [29, 32, 'C'], [30, 32, 'C']]) s.px(c, [x, y]);
    const cab = part().rrect(7, 1, 28, 8, 1, 'O').rect(8, 8, 27, 19, 'O').poly([[7, 20], [28, 20], [29, 24], [6, 24]], 'O').rect(8, 25, 27, 34, 'O').outline();
    cab.shade('O', 'R', { against: 'K' });
    // the lit sign
    cab.rect(8, 2, 27, 7, 'K').rect(9, 3, 26, 6, 'Y').rows(15, 3, ['..RR..', 'RRRRRR', '.RRRR.', '.R..R.']).px('W', [10, 3], [11, 3], [12, 3], [10, 4]).px('O', [26, 6], [25, 6], [24, 6], [26, 5]);
    cab.px('M', [11, 5], [13, 4], [22, 5], [24, 4]);
    // the screen: a flower waits for falling stars
    cab.rect(9, 9, 26, 19, 'K').rect(11, 10, 24, 18, 'B').rect(11, 18, 24, 18, 'G').rect(10, 11, 10, 17, 'B').rect(25, 11, 25, 17, 'B');
    cab.rows(15, 12, ['.M.M.', 'MMYMM', '.YYY.', 'MMYMM', '.MGM.', '..G..']);
    cab.twinkle(12, 12, 'Y').twinkle(23, 14, 'Y').px('Y', [21, 11], [13, 16]).px('W', [12, 12], [23, 14], [12, 10], [22, 12]);
    // controls
    cab.rect(7, 20, 28, 20, 'K').poly([[8, 21], [27, 21], [28, 23], [7, 23]], 'S').rect(6, 24, 29, 24, 'K');
    cab.rect(11, 19, 12, 22, 'K').rrect(10, 16, 13, 19, 1, 'K').rect(11, 17, 12, 18, 'R').px('W', [11, 17]);
    cab.rect(17, 21, 18, 22, 'R').rect(20, 21, 21, 22, 'Y').rect(23, 21, 24, 22, 'C');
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
    game.rows(12, 6, ['..........D.', '.DD......DDD', 'DDDD......D.', '....D.D.....', '....DDDDD...', '....DDDDD...', '....D...D...', '............', 'DDDD...DDDDD', '.DD.....DDD.']);
    game.px('Y', [22, 7], [21, 7], [23, 7], [22, 6], [22, 8]);
    game.rect(10, 22, 16, 24, 'K').rect(12, 20, 14, 26, 'K').px('S', [13, 21], [11, 23], [12, 22], [13, 22]);
    for (const [x, y] of [[23, 20], [19, 23]]) game.rrect(x - 1, y - 1, x + 2, y + 2, 1, 'K').rows(x - 1, y - 1, ['.RR.', 'RRRR', 'RRRR', '.RR.']).px('W', [x, y]).px('U', [x + 2, y + 1], [x + 1, y + 2]);
    game.rect(12, 29, 14, 29, 'K').rect(16, 29, 18, 29, 'K');
    game.line(22, 30, 25, 27, 'B').line(24, 31, 27, 28, 'B').line(20, 29, 23, 26, 'B');
    // frog hands, in white cuffs and golden sleeves
    const arms = part().rect(0, 32, 6, 35, 'Y').rect(0, 29, 7, 31, 'W').rrect(1, 18, 7, 28, 3, 'G').outline();
    arms.shade('G', 'D', { against: 'K' }).shade('W', 'S', { against: 'K' }).mirror(17.5);
    const tips = part();
    for (const y of [19, 23, 27]) tips.rect(5, y, 8, y + 1, 'G').set(9, y, 'G');
    tips.outline().mirror(17.5);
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
    box.rect(11, 6, 12, 8, 'G').rect(18, 6, 19, 8, 'G').rows(10, 11, ['G........G', '.G......G.', '..GGGGGG..']);
    box.rect(8, 5, 9, 5, 'W').px('W', [8, 6]).rect(20, 18, 21, 18, 'R').rect(23, 18, 24, 18, 'Y');
    const base = part().rect(2, 21, 32, 26, 'A').outline().shade('A', 'N', { against: 'K' }).rect(2, 21, 31, 21, 'W');
    base.rect(18, 23, 28, 24, 'K').rect(5, 23, 5, 25, 'N').rect(7, 23, 7, 25, 'N').rect(9, 23, 9, 25, 'N').rect(11, 23, 11, 25, 'N').rect(14, 24, 15, 24, 'R');
    const keys = part().poly([[4, 29], [31, 29], [34, 34], [1, 34]], 'A').outline().shade('A', 'N', { against: 'K' });
    for (let x = 5; x <= 29; x += 3) keys.rect(x, 30, x + 1, 30, 'W');
    for (let x = 4; x <= 31; x += 3) keys.rect(x, 32, x + 1, 32, x === 31 ? 'O' : 'W');
    keys.rect(9, 34, 25, 34, 'W');
    return s.draw(base).draw(box).draw(keys);
  }],
];
