// Froglien, second half: a very polite invasion. The bright green visitor (always from exotic-kit.mjs),
// his silver saucer with the purple band, his friends from home, and the Earth things that puzzle him. 32 x 32.
import { scene, layer } from './draw.mjs';
import { big, mid } from './exotic-kit.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// The saucer: a silver hull, a purple band, yellow lamps and a glass dome. Tilt is in degrees, clockwise.
// (cx, cy) is the middle of the hull; dr and dh are the dome's half width and its height above the hull.
const saucer = (cx, cy, rx, ry, dr, dh, { tilt = 0, lamps = [-0.72, -0.36, 0, 0.36, 0.72], glass = 'C', lit = 'Y', lo = 'B' } = {}) => {
  const l = part(), a = (tilt * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  const uv = (x, y) => [(x - cx) * co + (y - cy) * si, -(x - cx) * si + (y - cy) * co];
  const at = (u, v) => [Math.round(cx + u * co - v * si), Math.round(cy + u * si + v * co)];
  const dome = part().where((x, y) => { const [u, v] = uv(x, y); return v <= 0 && (u / dr) ** 2 + (v / dh) ** 2 <= 1; }, glass).outline();
  if (lo) dome.edge(glass, lo, 'r', { against: 'K' });
  l.where((x, y) => { const [u, v] = uv(x, y); return (u / rx) ** 2 + (v / ry) ** 2 <= 1; }, 'S');
  l.where((x, y) => { const [u, v] = uv(x, y); return l.get(x, y) === 'S' && v > ry * 0.22; }, 'P');
  l.outline();
  for (const f of lamps) { const [x, y] = at(f * rx, ry * 0.22 - 0.2); l.px(lit, [x, y]); }
  const out = part().draw(dome).draw(l);
  out.at = at; out.uv = uv;
  return out;
};

export const pictures = [
  ['cow in the beam', () => {
    const s = scene(S, S, 'V');
    s.px('W', [2, 3], [1, 11], [30, 13], [5, 15], [2, 18], [29, 9]).twinkle(3, 7, 'W');
    // a dark field, and the beam with its pool of light
    s.where((x, y) => y >= 26, 'D');
    s.where((x, y) => y >= 8 && y <= 28 && Math.abs(x - 18.5) <= 7.6 + (y - 8) * 0.2, 'Y').ell(18.5, 28, 11.6, 2.4, 'Y');
    // the barn at the edge of the field
    const barn = part().rows(0, 19, [
      '...WWWWW...',
      '..WRRRRRW..',
      '.WRRRRRRRW.',
      'WRRRRRRRRRW',
      'WRRRRRRRRRW',
      'RRWWWWWWWRR',
      'RRWRRRRRWRR',
      'RRWWRRRWWRR',
      'RRWRWRWRWRR',
      'RRWRRWRRWRR',
      'RRWRWRWRWRR',
      'RRWWRRRWWRR',
    ]).outline();
    // the cow, legs dangling
    const cow = part().rows(16, 14, [
      '..WWWWWWW..',
      '.WWKKWWWWW.',
      'WWKKKKWWWWW',
      'WWKKKWWWKKW',
      'WWWWWWWKKKW',
      'WWWWWWWWKWW',
      '.WWWWWWWWW.',
      '.WW.WW..WW.',
      '.WW.WW..WW.',
      '.WW.....WW.',
    ]).outline().edge('W', 'S', 'b', { against: 'K' });
    cow.px('K', [17, 23], [18, 23], [20, 22], [21, 22], [24, 23], [25, 23]);
    cow.stroke([[27, 16], [28, 17], [28, 18], [29, 19]], 'K').px('K', [28, 20], [29, 20], [30, 20]);
    const face = part().rows(9, 11, [
      '.S....S..',
      'WWWWWWWWW',
      '.WWWWKKW.',
      '.WKWWWKW.',
      '.WKWWWKW.',
      '.MMMMMMM.',
      'MMKMMMKMM',
      'MMMMMMMMM',
      '.MMKKMMM.',
    ]).outline();
    s.draw(cow).draw(face).draw(barn);
    const ship = saucer(18.5, 6, 11.5, 2.7, 6, 6, { lo: null });
    ship.px('W', [15, 2], [16, 1], [15, 3]);
    return s.draw(ship);
  }],

  ['crop circle', () => {
    const s = scene(S, S, 'Y');
    const wheat = (l) => l.where((x, y) => l.get(x, y) === 'Y' && x % 4 === 1 && (y + x) % 6 < 3, 'O');
    wheat(s);
    // green fields at two corners, each behind its hedge
    for (const near of [(x, y) => x + y, (x, y) => 62 - x - y]) {
      s.where((x, y) => near(x, y) < 9, 'G').where((x, y) => near(x, y) < 9 && (x - y + 30) % 3 === 0, 'D').where((x, y) => near(x, y) === 9 || near(x, y) === 10, 'D');
    }
    // a frog face trodden into the crop: broad brown paths, lit along their lower edge
    const shape = part().ell(15.5, 20, 14.4, 8.8, 'N').circ(7.5, 8.5, 5.9, 'N').circ(23.5, 8.5, 5.9, 'N');
    const face = part().draw(shape).draw(part().ell(15.5, 20, 12.4, 6.8, 'Y').circ(7.5, 8.5, 4, 'Y').circ(23.5, 8.5, 4, 'Y'));
    const mouth = part().arc(15.5, 19, 9, 4.4, 6, 174, 'N', 2);
    wheat(face).draw(part().draw(mouth, 0, 1).swap('N', 'A')).draw(mouth);
    for (const x of [7.5, 23.5]) face.circ(x, 8.5, 2.9, 'K').rect(x - 1.5, 7, x - 0.5, 8, 'W').px('W', [x + 1.5, 10]);
    face.rect(13, 16, 13, 17, 'N').rect(18, 16, 18, 17, 'N');
    return s.draw(shape.swap('N', 'A'), 0, 1).draw(shape, 1, 1).draw(face);
  }],

  ['crash landing in the pond', () => {
    const s = scene(S, S, 'C');
    s.circ(3, 9, 4, 'D').circ(9, 10, 3.5, 'D').circ(27, 9, 4, 'D').circ(32, 8, 4, 'D').rect(0, 9, 31, 11, 'D');
    s.band(12, 31, 'B');
    s.rect(1, 14, 4, 14, 'C').rect(28, 14, 31, 14, 'C').rect(14, 30, 18, 30, 'C').rect(1, 18, 3, 18, 'C');
    // smoke
    for (const [x, y, r] of [[10.5, 5.5, 1.6], [6, 3.5, 2.3], [1, 2, 2.8]]) s.draw(crescent(part().circ(x, y, r, 'W'), 'W', 'S', x, y, r, r, 1));
    const ship = saucer(17, 15, 13.4, 4, 7.4, 10, { tilt: 30, lo: null });
    ship.line(20, 7, 21, 6, 'W', 1).px('W', [19, 8], [19, 9]);
    ship.where((x, y) => ship.get(x, y) !== null && y > 21 && x > 16, '.');
    s.draw(ship);
    // the splash where it went in
    s.rows(17, 20, [
      '.........W...W.',
      '...W..W.WW..WW.',
      '..WWWWWWWWWWWWW',
      'WWWCCWWCCWWCCWW',
      '.CCC..CCC..CCC.',
    ]);
    const pad = part().ell(27, 28, 4.6, 2.2, 'G').outline().edge('G', 'D', 'b');
    pad.px('B', [27, 26], [27, 27], [28, 26]);
    const pad2 = part().ell(3, 21.5, 3.6, 1.6, 'G').outline().edge('G', 'D', 'b');
    s.draw(pad).draw(pad2);
    const duck = part().rows(4, 20, [
      '....YYYY...',
      '...YYWWWOOO',
      '...YYWKWOO.',
      '...YYWWWO..',
      'YY..YYYYOOO',
      'YYYYYYYY...',
      'YOOOYYYY...',
      '.YOOOYYY...',
      '..YYYYY....',
    ]).outline().edge('Y', 'O', 'b', { against: 'K' });
    return s.draw(duck);
  }],

  ['froglien and the toaster', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y < 25 && (x % 8 === 3 || y % 8 === 3), 'W');
    s.band(25, 31, 'A').rect(0, 25, 31, 25, 'K').rect(0, 29, 31, 31, 'N').rect(0, 29, 31, 29, 'K');
    // toast, on its way up
    const slice = ['.NNNNNNNN.', 'NAAAAAAAAN', 'NAAAAAAAAN', 'NNAYYYAANN', '.NAYYYYAN.', '.NAAYYYAN.', '.NAAAAAAN.', '.NNNNNNNN.'];
    s.draw(part().rows(20, 11, slice.map((r) => r.replace(/Y/g, 'A'))).outline()).draw(part().rows(16, 1, slice).outline());
    s.px('K', [14, 3], [14, 4], [13, 7], [13, 8], [28, 3], [28, 4], [29, 7], [29, 8]);
    // the toaster, with a kind face
    const t = part().rrect(16, 15, 29, 27, 3, 'M').outline();
    t.edge('M', 'R', 'br', { against: 'K', depth: 1 }).glint(18, 16, 'W', 2);
    t.rect(18, 19, 20, 21, 'W').rect(24, 19, 26, 21, 'W').rect(18, 20, 19, 21, 'K').rect(24, 20, 25, 21, 'K');
    t.rect(20, 24, 24, 24, 'K').px('K', [19, 23], [25, 23]);
    t.rect(30, 19, 31, 20, 'K').rect(17, 28, 19, 28, 'K').rect(26, 28, 28, 28, 'K');
    s.draw(t);
    s.draw(mid('froglien', { mood: 'happy' }), 1, 12);
    return s;
  }],

  ['froglien meets a cat', () => {
    const s = scene(S, S, 'M');
    s.circ(15.5, 16, 13, 'Y').rect(0, 5, 4, 5, 'W').rect(0, 6, 6, 6, 'W').rect(27, 2, 31, 2, 'W').rect(25, 3, 31, 3, 'W');
    // the garden wall
    s.band(26, 31, 'N').rect(0, 25, 31, 25, 'K').rect(0, 28, 31, 28, 'K').rect(0, 31, 31, 31, 'K');
    for (const x of [4, 12, 20, 28]) s.px('K', [x, 26], [x, 27], [x - 4, 29], [x - 4, 30]);
    const tail = part().curve([26, 23], [32, 23], [30, 15], 'O', 3).rect(26, 22, 31, 24, 'O').outline();
    const body = part().rows(18, 18, [
      '.OOOOOOOO.',
      '.OWWWOOOO.',
      '.OWWWOOOOO',
      '.OOWOOOOOO',
      '.OOOOOOOOO',
      '.WWOWWOOOO',
    ]).outline();
    const face = part().rows(17, 7, [
      '.OO.......OO.',
      '.OMO.....OMO.',
      '.OOOOROROOOO.',
      'OOOOOROROOOOO',
      'OWWWOOOOOWWWO',
      'OKKWOOOOOKKWO',
      'OKKWOOMOOKKWO',
      'OOOOWWMWWOOOO',
      'OOOOWWKWWOOOO',
      '.OOOWWKWWOOO.',
      '...OOOOOOO...',
    ]).outline();
    body.edge('O', 'R', 'r', { against: 'K' }); face.edge('O', 'R', 'br', { against: 'K' }); tail.edge('O', 'R', 'r', { against: 'K' });
    s.draw(tail).draw(body).draw(face);
    s.draw(mid('froglien', { mood: 'happy' }), 1, 9);
    return s;
  }],

  ['umbrella the wrong way up', () => {
    const s = scene(S, S, 'S');
    for (const [x, y] of [[2, 1], [23, 2], [29, 5], [26, 10], [0, 9], [30, 14], [21, 12], [12, 0]]) s.line(x, y + 2, x + 1, y, 'W').px('W', [x, y + 3]);
    s.band(25, 31, 'B').rect(0, 25, 31, 25, 'C');
    // the far side of the rim, the handle, and the sailor
    const back = part().ell(16, 19, 14.4, 2.6, 'R').outline();
    const pole = part().rect(19, 5, 20, 20, 'Y').curve([19.5, 5], [20, 1], [24, 3], 'Y', 2).rect(23, 4, 24, 5, 'Y').outline();
    s.draw(back).draw(pole).draw(mid('froglien', { mood: 'happy', arms: 'up' }), 2, 5);
    // the near side: red and white panels
    const bowl = part().where((x, y) => y >= 19 && ((x - 16) / 14.4) ** 2 + ((y - 19) / 9.6) ** 2 <= 1, 'R');
    bowl.where((x, y) => { const v = (y - 19) / 9.6, u = (x - 16) / (14.4 * Math.sqrt(Math.max(0.001, 1 - v * v))); return bowl.get(x, y) && ((u > -0.68 && u < -0.24) || (u > 0.24 && u < 0.68)); }, 'W');
    bowl.outline();
    bowl.rect(3, 20, 3, 21, 'M').px('M', [4, 22], [4, 23], [5, 24], [14, 20], [14, 21], [14, 22], [25, 20], [25, 21], [25, 22]);
    s.draw(bowl);
    s.rect(0, 28, 6, 28, 'C').rect(25, 28, 31, 28, 'C').rect(2, 30, 10, 30, 'C').rect(20, 30, 28, 30, 'C');
    return s;
  }],

  ['hatching pod', () => {
    const s = scene(S, S, 'U');
    const inEgg = (x, y, k = 0) => ((x - 15.5) / (10.4 + k)) ** 2 + ((y - 17.5) / ((y < 17.5 ? 14.5 : 11) + k)) ** 2 <= 1;
    s.where((x, y) => inEgg(x, y, 3.6), 'P');
    s.px('C', [28, 3], [30, 12], [1, 15], [26, 6]).twinkle(3, 5, 'C').twinkle(29, 20, 'C');
    s.where((x, y) => y >= 27 + ((x + 1) % 7 < 3 ? 0 : 1), 'V');
    const egg = part().where((x, y) => inEgg(x, y), 'G').outline();
    egg.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    for (const [x, y, r] of [[12, 7, 1.9], [8.5, 24, 1.4], [16, 26.5, 1.4], [21.5, 24.5, 1.7]]) egg.circ(x, y, r, 'M').edge('M', 'P', 'b', { against: 'GD' });
    // the hole in the shell, and who is in there
    const hole = part().poly([[8, 17], [9, 13], [11, 14], [13, 10], [15, 13], [18, 10], [20, 13], [22, 12], [23, 16], [23, 20], [21, 20], [19, 23], [16, 21], [13, 23], [11, 20], [8, 21]], 'C').outline();
    egg.draw(hole);
    egg.stroke([[13, 24], [12, 25], [13, 26], [12, 27]], 'K').stroke([[18, 9], [17, 8], [18, 7], [17, 6]], 'K');
    const eye = ['.KKK.', 'KWWKK', 'KWWKK', 'KKKKK', 'KKKWK', '.KKK.'];
    egg.rows(10, 14, eye).rows(17, 14, eye);
    s.draw(egg);
    return s;
  }],

  ['three-eyed friend', () => {
    const s = scene(S, S, 'B');
    s.px('W', [2, 5], [12, 1], [20, 2], [1, 14], [30, 18], [30, 3]).twinkle(4, 9, 'W');
    s.band(27, 31, 'P').rect(0, 27, 31, 27, 'M').ell(3, 30, 2.6, 1.2, 'U').ell(27, 30, 2.6, 1.2, 'U');
    const arm = part().line(23, 19, 27, 13, 'O', 3).rows(26, 7, ['OO.OO', 'OO.OO', 'OOOOO', 'OOOOO', '.OOO.']).outline();
    arm.where((x, y) => arm.get(x, y) === 'O' && x === 30, 'R');
    const arm2 = part().line(6, 19, 3, 23, 'O', 3).outline();
    const feet = part().ell(10.5, 28.5, 3, 1.6, 'O').ell(19.5, 28.5, 3, 1.6, 'O').outline().edge('O', 'R', 'b', { against: 'K' });
    const horns = part().rows(6, 4, ['Y....', 'YY...', 'YYYY.', 'YYYYY', '.YYYY']).rows(20, 4, ['....Y', '...YY', '.YYYY', 'YYYYY', 'YYYY.']).outline();
    const body = part().circ(15, 17, 10.4, 'O').outline();
    crescent(body, 'O', 'R', 15, 17, 10.4, 10.4, 1.6);
    s.draw(arm).draw(arm2).draw(feet).draw(horns).draw(body);
    for (const [x, y] of [[9, 15], [21, 15], [15, 12]]) s.draw(part().circ(x, y, 2.3, 'W').outline().rect(x - 1, y - 1, x + 1, y + 1, 'K').px('W', [x - 1, y - 1]));
    s.rect(11, 19, 19, 19, 'K').rect(12, 20, 18, 21, 'U').rect(13, 22, 17, 22, 'K').rect(14, 21, 17, 21, 'M').px('K', [10, 18], [20, 18], [11, 20], [19, 20], [12, 21], [18, 21]);
    s.rect(12, 19, 18, 19, 'K').px('W', [13, 20], [14, 20]);
    return s;
  }],

  ['slime friend', () => {
    const s = scene(S, S, 'O');
    s.circ(26, 6, 4.4, 'Y').rect(0, 5, 5, 5, 'Y').rect(0, 6, 3, 6, 'Y').rect(1, 14, 4, 14, 'Y').rect(28, 14, 31, 14, 'Y').rect(29, 15, 31, 15, 'Y');
    s.where((x, y) => y >= 22 + Math.round(Math.sin(x / 3)), 'U');
    const rock = part().poly([[2, 32], [1, 26], [4, 20], [9, 17], [24, 17], [28, 21], [30, 27], [29, 32]], 'S').outline();
    rock.edge('S', 'V', 'br', { against: 'K', depth: 2 }).line(3, 24, 5, 21, 'W').px('W', [2, 25], [2, 26]).px('K', [6, 28], [7, 28], [7, 29], [8, 30], [24, 26], [25, 27], [25, 28]);
    const slime = part().ell(15.5, 13, 11, 10, 'P').rect(5, 13, 26, 17, 'P');
    for (const [x0, x1, y] of [[2, 6, 20], [8, 10, 25], [12, 15, 22], [17, 20, 28], [22, 24, 23], [25, 28, 20]]) slime.rrect(x0, 15, x1, y, 1, 'P');
    slime.outline();
    slime.edge('P', 'V', 'br', { against: 'K' });
    slime.px('M', [8, 9], [9, 7], [9, 8], [10, 6], [10, 7], [11, 5], [12, 5], [18, 26], [9, 23], [13, 20]);
    for (const x of [10, 21]) slime.draw(part().circ(x, 12, 2.4, 'W').outline().rect(x - 1, 11, x + 1, 13, 'K').px('W', [x - 1, 11]));
    slime.rect(12, 16, 19, 16, 'K').rect(13, 17, 18, 18, 'K').rect(14, 19, 17, 19, 'K').rect(14, 18, 17, 18, 'M').rect(16, 17, 17, 18, 'W');
    return s.draw(rock).draw(slime);
  }],

  ['froglien in disguise', () => {
    const s = scene(S, S, 'R');
    for (let y = 3; y < 32; y += 4) { s.rect(0, y, 31, y, 'U'); for (let x = (y % 8 === 3 ? 2 : 6); x < 32; x += 8) s.rect(x, y - 3, x, y, 'U'); }
    s.draw(big('froglien', { part: 'head' }), 4, 6);
    // the raincoat, collar up
    const lapel = part().poly([[3, 21], [6, 22], [16, 28], [16, 32], [0, 32], [1, 27]], 'A').outline();
    s.draw(lapel.clone().flipX(), 1, 0).draw(lapel);
    s.edge('A', 'N', 'r', { against: 'K' }).px('K', [16, 28], [16, 29], [16, 30], [16, 31]).rect(12, 29, 13, 30, 'N').rect(19, 29, 20, 30, 'N').line(2, 27, 6, 28, 'N').line(30, 27, 26, 28, 'N');
    const tash = part().rows(10, 18, ['..NNN.NNN..', '.NNNNNNNNN.', 'NNNNNNNNNNN', 'NN..N.N..NN']).outline();
    s.draw(tash);
    const hat = part().rrect(8, 1, 24, 7, 2, 'N').rect(3, 6, 29, 7, 'N').outline();
    hat.rect(8, 4, 24, 5, 'Y').px('A', [10, 2], [11, 2], [10, 3], [12, 2]);
    return s.draw(hat);
  }],

  ['postcard from Earth', () => {
    const s = scene(S, S, 'R');
    s.dots('M', 6, 3, { x0: 0, y0: 0 });
    // the card, with its scalloped edge
    const card = part().rect(2, 3, 29, 28, 'W');
    for (let x = 3; x <= 28; x += 3) card.rect(x, 2, x + 1, 29, 'W');
    for (let y = 4; y <= 27; y += 3) card.rect(1, y, 30, y + 1, 'W');
    card.outline('K', { diag: true }).edge('W', 'S', 'br', { against: 'K' });
    // the view: sun, hills and the pond
    const v = part().rect(4, 5, 27, 26, 'C'), on = (x, y) => v.get(x, y) !== null;
    v.circ(9, 11, 3.4, 'Y').px('Y', [9, 6], [4, 11], [5, 7], [13, 7]);
    v.rect(14, 8, 17, 8, 'W').rect(13, 9, 18, 9, 'W');
    v.where((x, y) => on(x, y) && ((x - 21) / 10) ** 2 + ((y - 21) / 8) ** 2 <= 1, 'D');
    v.where((x, y) => on(x, y) && ((x - 7) / 13) ** 2 + ((y - 22) / 7.5) ** 2 <= 1, 'G').rect(4, 20, 27, 26, 'G').rect(17, 18, 27, 20, 'D');
    v.where((x, y) => on(x, y) && ((x - 16) / 11.5) ** 2 + ((y - 23.5) / 3.6) ** 2 <= 1, 'B');
    v.rect(8, 22, 10, 22, 'C').rect(21, 25, 23, 25, 'C').rect(19, 21, 21, 21, 'C');
    v.ell(14.5, 24, 3.6, 1.2, 'G').rect(12, 25, 17, 25, 'D').px('M', [13, 22], [15, 22], [13, 23], [14, 23], [15, 23], [14, 21]).px('Y', [14, 22]);
    v.outline();
    s.draw(card).draw(v);
    // the stamp
    const stamp = part().rect(21, 4, 28, 12, 'W');
    stamp.outline().rect(22, 5, 27, 11, 'M').rows(22, 6, ['.G..G.', 'GKGGKG', 'GGGGGG', 'GKKKKG', '.GGGG.']);
    for (const [x, y] of [[21, 5], [21, 7], [21, 9], [21, 11], [28, 5], [28, 7], [28, 9], [28, 11], [23, 4], [25, 4], [27, 4], [22, 12], [24, 12], [26, 12]]) stamp.px('S', [x, y]);
    return s.draw(stamp);
  }],

  ['sock collection', () => {
    const s = scene(S, S, 'S');
    // the ship's wall and floor
    s.px('V', [1, 1], [30, 1], [1, 7], [30, 7]);
    s.band(29, 31, 'P').rect(0, 28, 31, 28, 'K').rect(0, 30, 31, 30, 'V');
    // the window, with home a long way off
    const win = part().rrect(5, 1, 26, 7, 3, 'V').outline();
    win.px('W', [8, 3], [11, 5], [15, 2], [17, 5], [24, 6], [13, 7]).circ(21, 4, 2.4, 'B').px('G', [20, 3], [21, 3], [20, 4], [22, 5], [21, 6]);
    s.draw(win);
    s.curve([0, 9], [15.5, 14], [31, 9], 'K');
    s.twinkle(18, 25, 'W').twinkle(9, 13, 'W').px('W', [20, 14], [30, 26], [12, 26]);
    // one odd sock: its top left corner, the length of its leg, and how it is knitted
    const sock = (x, y, leg, paint, flip) => {
      const l = part().where((a, b) => {
        const u = flip ? x + 8 - a : a - x, v = b - y;
        return u >= 0 && v >= 0 && ((u <= 4 && v < leg + 4) || (u <= 8 && v >= leg && v <= leg + 4 && !(u === 8 && (v === leg || v === leg + 4)) && !(u === 0 && v === leg + 4)));
      }, 'W');
      paint(l);
      return l.outline();
    };
    const a = sock(1, 13, 9, (l) => l.where((x, y) => l.get(x, y) && (y - 13) % 4 > 1, 'R').edge('W', 'S', 'r'));
    const b = sock(11, 14, 4, (l) => l.swap('W', 'G').px('Y', [12, 17], [14, 18], [12, 20], [15, 21]).rect(11, 14, 15, 15, 'Y').where((x, y) => l.get(x, y) && x >= 18, 'Y'));
    const c = sock(21, 13, 7, (l) => l.swap('W', 'M').where((x, y) => l.get(x, y) && (x + y > 48 || x < 23), 'B').rect(25, 16, 29, 16, 'W').rect(25, 18, 29, 18, 'W').rect(25, 13, 29, 14, 'B'), true);
    s.draw(a).draw(b).draw(c);
    // pegs
    for (const [x, y] of [[3, 10], [13, 11], [27, 10]]) s.draw(part().rect(x, y, x, y + 3, 'Y').outline());
    return s;
  }],

  ['tractor-beam picnic', () => {
    const s = scene(S, S, 'P');
    s.px('W', [1, 6], [30, 6], [0, 17], [31, 20], [3, 3], [28, 4]);
    s.band(28, 31, 'D');
    s.where((x, y) => y >= 3 && y <= 29 && Math.abs(x - 15.5) <= 10 + (y - 3) * 0.2, 'G').ell(15.5, 29, 15.4, 2, 'G');
    for (const y of [15, 24]) s.where((x, yy) => s.get(x, yy) === 'G' && yy === y + Math.round(2 - ((x - 15.5) / 8) ** 2), 'Y');
    const ship = part().ell(15.5, -0.5, 14, 3.4, 'S').outline();
    ship.where((x, y) => ship.get(x, y) === 'S' && y >= 1, 'Y').where((x, y) => ship.get(x, y) === 'Y' && x % 4 < 2, 'S');
    s.draw(ship);
    // the basket
    const handle = part().arc(15.5, 19, 6, 6.5, 180, 360, 'N', 2).outline();
    const body = part().poly([[7, 19], [24, 19], [22, 27], [9, 27]], 'A').outline();
    body.where((x, y) => body.get(x, y) === 'A' && (y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 2) % 4 === 1), 'N').rect(7, 19, 24, 19, 'N');
    s.draw(handle).draw(body);
    const cloth = part().rect(10, 18, 21, 20, 'W').poly([[10, 20], [15, 20], [12, 23]], 'W').poly([[16, 20], [21, 20], [19, 23]], 'W').outline();
    cloth.where((x, y) => cloth.get(x, y) === 'W' && (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0, 'R');
    s.draw(cloth);
    // the lunch
    const sand = part().rows(1, 6, ['....NN....', '..NNAANN..', 'NNAAAAAANN', 'AAAAAAAAAA', 'DDDDDDDDDD', 'DRRDRRDRRD', 'WWWWWWWWWW', 'AAAAAAAAAA']).outline();
    const apple = part().circ(14.5, 8, 2.4, 'R').circ(16.5, 8, 2.4, 'R').outline().px('W', [13, 7], [14, 6]).px('D', [17, 5], [18, 4], [17, 4]).px('K', [15, 5], [16, 5], [16, 4]);
    s.draw(sand).draw(sand.clone().flipX(), 0, 2).draw(apple);
    return s;
  }],

  ['lily pad landing', () => {
    const s = scene(S, S, 'C');
    s.rect(0, 6, 4, 6, 'W').rect(0, 7, 6, 7, 'W').rect(26, 3, 31, 3, 'W').rect(24, 4, 31, 4, 'W');
    s.band(17, 31, 'B').rect(0, 17, 31, 17, 'W').rect(0, 20, 2, 20, 'C').rect(29, 20, 31, 20, 'C').rect(0, 30, 4, 30, 'C').rect(27, 30, 31, 30, 'C');
    const pad = part().ell(15.5, 24.5, 14.4, 5.4, 'G').poly([[8, 26], [0, 27], [1, 30]], '.').outline().edge('G', 'D', 'b', { against: 'K' });
    pad.line(20, 26, 25, 28, 'D').line(17, 27, 19, 29, 'D').line(8, 21, 5, 20, 'D');
    s.draw(pad);
    // legs, ramp and saucer
    for (const [x, d] of [[7, -1], [22, 1]]) s.line(x, 13, x + d * 2, 20, 'K', 2).rect(x + d * 2 - 2, 21, x + d * 2 + 2, 21, 'K');
    const ramp = part().poly([[12, 13], [17, 13], [19, 25], [10, 25]], 'S').outline();
    ramp.rect(12, 16, 17, 16, 'W').rect(11, 19, 18, 19, 'W').rect(11, 22, 18, 22, 'W');
    const ship = saucer(14.5, 11, 12.6, 3.4, 7, 9.4, { lo: null, glass: 'W' });
    ship.swap('W', 'C', (x, y) => ((x - 12.5) / 6) ** 2 + ((y - 9) / 7) ** 2 > 1);
    s.draw(ramp).draw(ship);
    // the flower
    const f = part().rows(22, 20, ['....M....', '.M.MMM.M.', '.MMMMMMM.', 'MMMYYYMMM', '.MYYYYYM.', '..MMMMM..']).outline().edge('M', 'P', 'b', { against: 'K' });
    return s.draw(f);
  }],

  ['froglien says zibbit', () => {
    const s = scene(S, S, 'V'), f = big('froglien', { mood: 'happy', arms: 'up' });
    // a glow all round him, then the stars
    const glow = part().draw(f, 2, 6);
    for (let i = 0; i < 3; i++) glow.outline('P', { diag: i % 2 === 0 });
    s.draw(glow.where((x, y) => glow.get(x, y) !== null, 'P'));
    s.px('W', [10, 1], [22, 2], [0, 12], [31, 11], [31, 26]).twinkle(16, 3, 'W').twinkle(2, 28, 'R');
    for (const [x, y] of [[4, 4], [28, 4]]) s.draw(part().star(x, y, 3.6, 'Y').outline());
    return s.draw(f, 2, 6);
  }],
];
