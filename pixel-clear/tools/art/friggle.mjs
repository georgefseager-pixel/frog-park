// Friggle Fraggle: tea time. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

export const pictures = [
  ['teacup', () => {
    const s = scene(S, S, 'C').band(20, 23, 'N').band(20, 20, 'A');
    const steam = part().px('W', [8, 5], [7, 4], [8, 3], [7, 2], [8, 1], [13, 5], [12, 4], [13, 3], [12, 2], [13, 1]);
    const saucer = part().ell(10, 19.5, 9.6, 1.4, 'W').outline();
    saucer.edge('W', 'M', 'b', { against: 'K' });
    const handle = part().rows(17, 10, ['WWW.', '...W', '...W', '...W', '..W.', 'WW..']).outline();
    handle.px('M', [20, 12], [20, 13], [19, 14], [18, 15]);
    const cup = part().rows(4, 8, [
      '..WWWWWWWWW..',
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      'WWWWWWWWWWWWW',
      '.WWWWWWWWWWW.',
      '.WWWWWWWWWWW.',
      '..WWWWWWWWW..',
      '...WWWWWWW...',
    ]).outline();
    cup.edge('W', 'M', 'br', { against: 'K' }).px('W', [14, 8], [16, 9]);
    cup.rect(6, 9, 14, 9, 'N').px('A', [7, 9], [8, 9]);          // the tea
    cup.rect(4, 11, 16, 11, 'B');                                // a blue band
    cup.face(10, 14, { gap: 4 });
    return s.draw(steam).draw(saucer).draw(handle).draw(cup);
  }],

  ['strawberry', () => {
    const s = scene(S, S, 'W').dots('M', 6, 6, { x0: 2, y0: 2 });
    const b = part().ell(11.5, 10.5, 8, 5.5, 'R').poly([[3.5, 11], [19.5, 11], [15.5, 17.5], [12.5, 21], [10.5, 21], [7.5, 17.5]], 'R');
    b.outline().shade('R', 'U');
    b.px('Y', [7, 11], [11, 10], [15, 11], [9, 14], [13, 14], [17, 13], [6, 14], [11, 17], [14, 17], [8, 17]);
    b.glint(6, 8, 'M', 3);
    const leaf = part().rows(4, 2, [
      '.......GG.......',
      '..GG..GGGG..GG..',
      '.GGGGGGGGGGGGGG.',
      '..GGG.GGGG.GGG..',
      '...G...GG...G...',
    ]).outline();
    return s.draw(b).draw(leaf);
  }],

  ['cupcake', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2 });
    const cup = part().poly([[5, 14], [18, 14], [16.5, 21], [6.5, 21]], 'C').outline();
    for (const x of [7, 10, 13, 16]) cup.rect(x, 15, x, 21, 'B');
    cup.swap('B', 'C', (x, y) => y > 21);
    const top = part().rows(3, 5, [
      '.......MMMM.......',
      '.....MMMMMMMM.....',
      '....MWMMMMMRRR....',
      '...MMMMRRRRMMMR...',
      '..MMRRRMMMMMMMMR..',
      '..MWMMMMMMMMRRRR..',
      '.MMMMMMMRRRRMMMMR.',
      '.MMMRRRRMMMMMMMMR.',
      '..RRRMMMMMMMMRRR..',
    ]).outline();
    top.px('W', [9, 6], [13, 9], [8, 11], [15, 12], [11, 13]);
    const cherry = part().circ(11.5, 3.2, 1.7, 'R').outline().px('W', [11, 2]).px('K', [12, 0], [13, 0]);
    return s.draw(cup).draw(top).draw(cherry);
  }],

  ['teapot', () => {
    const s = scene(S, S, 'M').band(20, 23, 'W').dots('R', 6, 2, { x0: 1, y0: 21 });
    const spout = part().rows(2, 7, ['BB....', 'BB....', 'BBB...', '.BB...', '.BBB..', '.BBBB.', '..BBBB', '..BBBB', '...BBB']).outline();
    spout.px('W', [2, 8]).px('V', [3, 10], [3, 11], [4, 13], [4, 14]);
    const handle = part().rows(18, 9, ['BBB.', 'BBBB', '..BB', '..BB', '..BB', '..BB', 'BBBB', 'BBB.']).outline();
    handle.rect(19, 11, 19, 14, '.').px('V', [21, 12], [21, 13], [21, 14], [21, 15], [20, 16], [19, 16]);
    const body = part().ell(11, 14, 6.5, 5.5, 'B').rect(7, 19, 15, 19, 'B').outline();
    body.shade('B', 'V').glint(7, 11, 'W', 3);
    body.face(11, 14, { gap: 4, blush: 'M' });
    const lid = part().ell(11, 8.6, 4.5, 1.3, 'B').circ(11, 6, 1.5, 'Y').outline();
    lid.px('W', [10, 5]);
    return s.draw(spout).draw(handle).draw(body).draw(lid);
  }],

  ['toast', () => {
    const s = scene(S, S, 'B').dots('W', 6, 6, { x0: 2, y0: 2 });
    const t = part().rrect(5, 9, 18, 21, 1, 'A').circ(8, 7.5, 3.6, 'A').circ(15, 7.5, 3.6, 'A').rect(8, 4, 15, 9, 'A');
    t.outline('N').outline('K');
    t.edge('A', 'O', 'br', { against: 'N' });
    t.rrect(8, 8, 14, 11, 1, 'Y').px('W', [9, 8], [10, 8], [8, 9]).px('O', [14, 11], [13, 11], [14, 10]);
    t.face(11.5, 16, { gap: 4, blush: 'O' });
    return s.draw(t);
  }],

  ['doughnut', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 1, y0: 1 });
    const d = part().ell(11.5, 12, 9.3, 8.3, 'A');
    d.where((x, y) => d.get(x, y) === 'A' && ((x - 11.5) / 9.4) ** 2 + ((y - 10.6) / 7.3) ** 2 <= 1, 'M');
    for (const [x, y] of [[4, 14], [7, 17.5], [11, 17], [14.5, 18], [18, 16], [19.5, 13]]) d.circ(x, y, 1.4, 'M');
    d.ell(11.5, 11.5, 2.8, 2, '.');
    d.outline();
    d.edge('A', 'N', 'br', { against: 'K' });
    d.px('W', [6, 7], [7, 6], [8, 6]).px('Y', [12, 5], [13, 5], [17, 9], [17, 10], [5, 11], [5, 12]).px('B', [9, 8], [10, 8], [15, 7], [14, 15], [15, 15], [18, 13]);
    return s.draw(d);
  }],

  ['jam jar', () => {
    const s = scene(S, S, 'Y').band(20, 23, 'O');
    const jar = part().rrect(4, 9, 19, 20, 3, 'R').rect(7, 7, 16, 9, 'R').outline();
    jar.shade('R', 'U').rect(7, 7, 16, 8, 'W').px('M', [6, 11], [6, 12], [6, 13], [6, 14], [6, 15], [7, 10]);
    jar.rrect(8, 12, 16, 18, 1, 'W').rows(10, 13, ['RR.RR', 'RRRRR', 'RRRRR', '.RRR.', '..R..']);
    const lid = part().rect(6, 3, 17, 6, 'W').outline();
    lid.where((x, y) => y >= 3 && y <= 6 && x >= 6 && x <= 17 && (x + y) % 2 === 0, 'R');
    return s.draw(jar).draw(lid);
  }],

  ['cake slice', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 2, y0: 2 });
    const plate = part().ell(11.5, 20, 10.4, 1.6, 'W').outline();
    plate.edge('W', 'S', 'b', { against: 'K' });
    const top = part().poly([[3, 10], [19, 10], [18, 5], [14, 5]], 'W').outline();
    top.px('S', [18, 6], [18, 7], [18, 8], [18, 9], [17, 5], [18, 5]);
    const front = part().rect(3, 11, 19, 19, 'A').outline();
    front.rect(3, 11, 19, 11, 'W').px('W', [5, 12], [9, 12], [10, 12], [14, 12], [18, 12], [18, 13]);
    front.rect(3, 15, 19, 15, 'W').rect(3, 16, 19, 16, 'M');
    const berry = part().ell(10.5, 6, 2.4, 2.6, 'R').outline();
    berry.px('G', [9, 3], [10, 3], [11, 3], [12, 3], [10, 2], [11, 2]).px('M', [9, 5]);
    return s.draw(plate).draw(top).draw(front).draw(berry);
  }],

  ['umbrella', () => {
    const s = scene(S, S, 'B').band(21, 23, 'V');
    for (const [x, y] of [[1, 2], [5, 1], [19, 1], [22, 4], [1, 14], [4, 17], [21, 15], [18, 18]]) s.px('C', [x, y], [x, y + 1]);
    s.rect(2, 22, 6, 22, 'C').rect(16, 22, 21, 22, 'C');
    const stick = part().rect(11, 1, 12, 19, 'N').arc(9.5, 19, 2, 2.4, 0, 180, 'N', 1.4).outline();
    const top = part().rows(2, 3, [
      '.......RWRRWR.......',
      '.....RRWWRUWWRU.....',
      '...RRUWWWRUWWWRRU...',
      '..RRUWWWRRRUWWWRRU..',
      '.RRRUWWWRRRUWWWRRRU.',
      '.RRRUWWWRRRUWWWRRRU.',
      'RRRUWWWWRRRUWWWWRRRU',
      'RRRUWWWWRRRUWWWWRRRU',
      'R..UW..WR..UW..WR..U',
    ]).outline();
    return s.draw(stick).draw(top);
  }],

  ['house', () => {
    const s = scene(S, S, 'C').band(20, 23, 'G');
    s.circ(3, 3, 2.5, 'Y').cloud(19, 7, 7, 'W');
    const bushes = part().circ(2.5, 19, 2, 'G').circ(20.5, 19, 2, 'G').outline();
    bushes.px('R', [2, 18], [21, 19]).px('Y', [3, 20], [20, 18]);
    const chimney = part().rect(15, 4, 17, 9, 'W').outline();
    chimney.rect(15, 4, 17, 4, 'R');
    const walls = part().rect(4, 13, 19, 21, 'W').outline();
    walls.rect(10, 16, 13, 21, 'R').rect(13, 17, 13, 21, 'U').px('W', [10, 16], [13, 16]).px('Y', [12, 19]);
    walls.rect(5, 15, 7, 17, 'B').rect(16, 15, 18, 17, 'B').px('C', [5, 15], [16, 15]);
    const roof = part().poly([[11.5, 2], [2, 12], [21, 12]], 'R').outline();
    roof.shade('R', 'U').circ(11.5, 8, 1.2, 'Y');
    s.px('Y', [7, 22], [16, 23]).px('R', [1, 23], [22, 23]).px('W', [12, 23], [5, 23]);
    return s.draw(bushes).draw(chimney).draw(walls).draw(roof);
  }],

  ['biscuit', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    const b = part().circ(11.5, 12, 9, 'A');
    for (const [x, y, r] of [[19.5, 4, 3.2], [15.5, 2.5, 2.2], [21.5, 8, 2.4]]) b.circ(x, y, r, '.');
    b.outline().edge('A', 'O', 'br', { against: 'K' });
    for (const [x, y] of [[6, 8], [11, 6], [9, 12], [14, 10], [6, 15], [12, 16], [16, 14], [10, 19]]) b.rect(x, y, x + 1, y + 1, 'N');
    b.px('N', [4, 12], [17, 18], [15, 7]);
    s.px('A', [20, 2], [22, 4], [18, 1]).px('N', [21, 6]);
    return s.draw(b);
  }],

  ['milk bottle', () => {
    const s = scene(S, S, 'B').band(20, 23, 'V');
    const straw = part().line(17, 14, 21, 5, 'R').outline();
    straw.px('W', [18, 12], [19, 9], [20, 7]);
    const glass = part().poly([[14, 12], [20, 12], [19.4, 21], [14.6, 21]], 'C').outline();
    glass.swap('C', 'W', (x, y) => y >= 15).shade('W', 'S').px('W', [15, 13]);
    const bottle = part().rows(3, 2, [
      '..RRRRR..',
      '..RRRRR..',
      '...CCC...',
      '...CCC...',
      '...CCC...',
      '..CCCCC..',
      '.CCCCCCC.',
      'WWWWWWWWW',
      'WWWWWWWWW',
      'WWWWWWWWW',
      'WWBBBBBWW',
      'WWBBWBBWW',
      'WWBWWWBWW',
      'WWBWWWBWW',
      'WWBBWBBWW',
      'WWBBBBBWW',
      'WWWWWWWWW',
      'WWWWWWWWW',
      'WWWWWWWWW',
      '.WWWWWWW.',
    ]).outline();
    bottle.shade('W', 'S', { against: 'K' }).px('W', [6, 4], [4, 8]).px('U', [9, 2], [9, 3]);
    return s.draw(straw).draw(glass).draw(bottle);
  }],
];
