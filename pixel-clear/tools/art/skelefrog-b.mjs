// Skelefrog, second half: the museum after dark, its treasures, and the bone puns. 28 x 28.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './exotic-kit.mjs';

const S = 28;
const part = () => layer(S, S);

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A cartoon bone from (x0, y0) to (x1, y1): a shaft of radius r with two knobs of radius k at each end.
const bone = (l, x0, y0, x1, y1, r, k, c = 'W') => {
  const len = Math.hypot(x1 - x0, y1 - y0), px = (-(y1 - y0) / len) * k, py = ((x1 - x0) / len) * k;
  capsule(l, x0, y0, x1, y1, r, c);
  for (const [x, y] of [[x0, y0], [x1, y1]]) l.circ(x + px, y + py, k, c).circ(x - px, y - py, k, c);
  return l;
};

export const pictures = [
  ['museum at night', () => {
    const s = scene(S, S, 'V').circ(22, 5, 4.4, 'Y');
    s.rows(20, 3, ['OO..', 'OO..', '...O']).px('O', [22, 1], [24, 3], [25, 3]);
    s.px('W', [2, 3], [6, 6], [9, 1], [1, 9], [14, 1], [26, 12], [5, 1]);
    s.circ(0, 22, 3.4, 'D').circ(27, 22, 3.4, 'D').band(24, 27, 'D');
    const b = part();
    for (let k = 0; k < 7; k++) b.rect(13 - 2 * k, 4 + k, 14 + 2 * k, 4 + k, 'W');
    b.rect(2, 11, 25, 13, 'W').rect(3, 14, 24, 21, 'B').rect(3, 22, 24, 23, 'W').rect(2, 24, 25, 25, 'W').rect(1, 26, 26, 27, 'W').outline();
    for (let k = 0; k < 4; k++) b.rect(12 - 2 * k, 6 + k, 15 + 2 * k, 6 + k, 'B');
    b.rect(2, 11, 25, 11, 'K').rect(2, 13, 25, 13, 'S').rect(3, 14, 24, 14, 'K');
    for (const x of [3, 9, 17, 23]) b.rect(x, 15, x + 1, 21, 'W').rect(x + 1, 16, x + 1, 21, 'S');
    for (const [x0, x1] of [[5, 8], [19, 22]]) b.rect(x0, 15, x1, 21, 'K').rect(x0 + 1, 16, x1 - 1, 20, 'Y').rect(x0 + 1, 20, x1 - 1, 20, 'O');
    b.rect(11, 15, 16, 21, 'K').rect(12, 16, 15, 21, 'Y').rect(15, 16, 15, 21, 'O');
    b.rect(3, 23, 24, 23, 'S').rect(2, 25, 25, 25, 'S').rect(1, 27, 26, 27, 'S').rect(12, 22, 15, 27, 'R');
    b.rows(12, 7, ['.YY.', 'YYYY', '.YY.']);
    return s.draw(b);
  }],

  ['moonlit gallery', () => {
    const s = scene(S, S, 'V').band(21, 27, 'N');
    s.poly([[3, 3], [9, 3], [27, 18], [27, 21], [3, 21]], 'B').band(21, 27, 'N');
    s.poly([[4, 21], [21, 21], [27, 26], [27, 27], [8, 27]], 'C');
    s.line(12, 21, 17, 27, 'N').line(6, 24, 27, 24, 'N');
    const w = part().rect(1, 5, 9, 16, 'C').ell(5, 5, 4.4, 4.6, 'C').outline();
    w.rows(1, 3, ['.YY.', 'YYYY', 'YYYY', '.YY.']).rect(5, 0, 5, 16, 'K').rect(1, 8, 9, 8, 'K').rect(1, 12, 9, 12, 'K').rect(0, 17, 10, 17, 'S').rect(0, 18, 10, 18, 'K');
    const foot = part().poly([[18, 19], [21, 19], [22, 22], [26, 24], [26, 25], [23, 25], [20, 23], [20, 26], [18, 26], [18, 23], [14, 25], [11, 25], [11, 24], [16, 22]], 'W').outline().shade('W', 'S');
    foot.px('K', [17, 23], [17, 24], [21, 23], [21, 24]).px('S', [11, 24], [12, 24], [25, 24], [26, 24], [18, 25], [19, 25]);
    const shin = capsule(part(), 18, 11, 19.5, 18, 1.3, 'W').ell(18, 11.5, 3, 1.8, 'W').ell(19.5, 17.5, 2.6, 1.6, 'W').outline().shade('W', 'S');
    const thigh = capsule(part(), 23, 0, 18.5, 8, 1.8, 'W').circ(16.6, 7.4, 2, 'W').circ(20, 8.4, 2, 'W').circ(24, 1, 3, 'W').outline().shade('W', 'S');
    return s.draw(w).draw(foot).draw(shin).draw(thigh);
  }],

  ['clay urn', () => {
    const s = scene(S, S, 'B').poly([[10, 0], [17, 0], [27, 27], [0, 27]], 'C');
    const plinth = part().rect(4, 26, 23, 27, 'W').outline();
    plinth.rect(4, 27, 23, 27, 'S');
    const h = part().rows(4, 3, ['..OOOO', '.OO...', '.O....', '.OO...', '..OO..', '...OO.']).outline().mirror(13.5);
    const u = part().rect(8, 1, 19, 2, 'O').rect(10, 3, 17, 7, 'O').ell(13.5, 14.5, 11, 7.9, 'O').rect(10, 22, 17, 23, 'O').rect(9, 24, 18, 24, 'O').outline();
    u.shade('O', 'R').where((x, y) => (y === 3 || y === 7 || (y >= 9 && y <= 19) || y === 21 || y === 23) && u.get(x, y) !== null, 'K');
    const frog = ['......OO..', '.....OKOO.', '...OOOOOOO', '..OOOOOOOO', '.OOOOOOO..', 'OOOOO..OO.', 'OO......O.', '.OO.......', 'OOO.......'];
    u.rows(4, 10, frog).rows(14, 10, frog);
    u.px('Y', [9, 1], [10, 1], [11, 4], [11, 5], [8, 8], [9, 8], [10, 8], [8, 20], [9, 20], [11, 22]);
    return s.draw(plinth).draw(h).draw(u);
  }],

  ['golden mask', () => {
    const s = scene(S, S, 'U').twinkle(2, 4, 'M').twinkle(25, 4, 'M').px('M', [0, 9], [27, 9], [5, 0], [22, 0], [0, 23], [27, 23]);
    const h = part().poly([[13.5, 1], [8, 1.5], [4, 5], [2, 11], [1, 18], [3, 20], [3, 26], [9, 26], [9, 18], [13.5, 18]], 'B');
    h.swap('B', 'Y', (x, y) => (y > 18 ? y % 4 < 2 : Math.floor((Math.atan2(17 - y, 13.5 - x) * 180) / Math.PI / 13 + 0.45) % 2 === 1)).mirror(13.5).outline();
    const beard = part().rect(12, 20, 15, 26, 'R').outline();
    beard.rect(12, 23, 15, 23, 'Y').rect(12, 26, 15, 26, 'Y');
    const f = part().ell(13.5, 15.5, 8, 5.3, 'Y').circ(8.5, 9.5, 3.5, 'Y').mirror(13.5).outline();
    f.shade('Y', 'O');
    f.rows(5, 8, ['..KKK..', '.KWKKK.', '.KKKKK.', '..KKK..', 'BB...BB', '.BBBBB.']).mirror(13.5);
    f.px('W', [18, 9], [19, 9]).px('K', [17, 9], [20, 9]).px('W', [18, 9]).px('K', [19, 9]);
    f.px('K', [12, 15], [6, 16], [7, 17], [8, 18]).rect(9, 18, 13, 18, 'K').mirror(13.5);
    f.px('W', [18, 9], [8, 6], [9, 6], [7, 15], [7, 14], [8, 14], [18, 6], [19, 6]).px('K', [20, 9]);
    const gem = part().rect(13, 4, 14, 7, 'R').outline();
    gem.px('M', [13, 4]);
    return s.draw(h).draw(beard).draw(f).draw(gem);
  }],

  ['digging up a bone', () => {
    const s = scene(S, S, 'C').cloud(17, 6, 9, 'W');
    const soil = part().band(13, 27, 'N').band(12, 13, 'G').ell(11, 13.4, 8, 3, 'N');
    soil.where((x, y) => y >= 19 + Math.round(Math.sin(x / 3.5)), 'A').where((x, y) => y >= 23 + Math.round(Math.sin(x / 4 + 2)), 'U');
    soil.rows(21, 22, ['.SSS.', 'SKKSS', 'SKSKS', 'SSKKS', '.SSS.']).rows(1, 15, ['SS.', 'SSS']).rows(2, 24, ['.SS', 'SSS']).px('N', [5, 20], [2, 21], [8, 21]).px('S', [17, 17]);
    const b = bone(part(), 7, 5, 13, 22, 2.2, 2.7).outline().shade('W', 'S');
    const spade = part().rect(23, 4, 23, 11, 'R').rect(21, 2, 25, 2, 'R').rect(21, 10, 25, 16, 'S').rect(22, 17, 24, 17, 'S').outline();
    spade.px('W', [21, 10], [21, 11], [21, 12], [21, 13]).rect(23, 12, 23, 15, 'K');
    return s.draw(soil).draw(spade).draw(b);
  }],

  ['rib-cage xylophone', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 1, y0: 3 });
    ['R', 'O', 'Y', 'G', 'B', 'P'].forEach((c, k) => {
      const l = part(), half = 12.5 - k * 1.4;
      for (let x = 0; x < S; x++) if (Math.abs(x - 13.5) < half) { const d = Math.round(((x - 13.5) / 12) ** 2 * 2.2); l.rect(x, 1 + 4 * k + d, x, 3 + 4 * k + d, c); }
      const e = Math.floor(13.5 + half), d = Math.round((half / 12) ** 2 * 2);
      l.outline().px('W', [27 - e + 1, 2 + 4 * k + d], [e - 1, 2 + 4 * k + d]);
      s.draw(l).draw(part().rect(13, 1 + 4 * k, 14, 3 + 4 * k, 'W').rect(12, 2 + 4 * k, 15, 2 + 4 * k, 'W').outline());
    });
    const beat = bone(part(), 2.8, 24.6, 5.4, 17, 0.6, 1.2).outline();
    return s.draw(beat).draw(beat.clone().flipX());
  }],

  ['skeleton cat', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[0, 2], [24, 1], [1, 12], [22, 9], [0, 21]]) s.rows(x, y, ['D.D', '...', 'DDD', '.D.']);
    const cushion = part().rrect(2, 23, 25, 26, 1, 'R').outline();
    cushion.rect(3, 23, 24, 23, 'M').rows(0, 23, ['YY', 'YY', 'YY']).rows(26, 23, ['YY', 'YY', 'YY']);
    const tail = part().curve([18, 24], [27, 24], [25, 16], 'W', 2).curve([25, 16], [24, 12], [22, 14], 'W', 2).outline().shade('W', 'S');
    const body = part().ell(13.5, 19.5, 5.6, 5, 'V').outline();
    for (const y of [18, 20, 22]) body.rect(9, y, 18, y, 'W');
    body.rect(13, 16, 14, 22, 'W');
    const legs = part().circ(7.5, 22, 2.3, 'W').rect(9, 23, 11, 24, 'W').mirror(13.5).outline().shade('W', 'S');
    const collar = part().rect(9, 15, 18, 16, 'R').rect(13, 17, 14, 18, 'Y').outline();
    const h = part().ell(13.5, 9, 9, 5.8, 'W').poly([[5, 8], [5, 1], [6, 1], [10, 5]], 'W').mirror(13.5).outline().shade('W', 'S');
    const eye = ['.KKK.', 'KWWKK', 'KWKKK', 'KKKKK', '.KKK.'];
    h.px('M', [6, 4], [6, 5], [7, 5]).mirror(13.5).swap('W', 'S', (x) => x === 22).swap('S', 'W', (x, y) => x === 5 && y < 12);
    h.rows(7, 6, eye).rows(16, 6, eye).px('K', [13, 11], [14, 11], [11, 13], [16, 13], [12, 12], [12, 14], [13, 13], [14, 13], [15, 14], [15, 12]);
    return s.draw(cushion).draw(tail).draw(body).draw(legs).draw(collar).draw(h);
  }],

  ['glass of milk', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 2, y0: 1 }).band(22, 27, 'B');
    const puddle = part().ell(13.5, 25.2, 11.8, 1.9, 'W').outline();
    const straw = part().rect(16, 7, 17, 10, 'W').rect(17, 4, 18, 6, 'W').rect(18, 1, 19, 3, 'W').rect(20, 1, 24, 2, 'W').outline();
    straw.where((x, y) => straw.get(x, y) === 'W' && (x > 19 ? x > 21 && x < 24 : y % 4 > 1), 'R');
    const g = part().poly([[7, 8], [20, 8], [18, 25], [9, 25]], 'C').outline();
    g.poly([[8, 11], [19, 11], [17, 23], [10, 23]], 'W').shade('W', 'S', { depth: 2, sides: 'r' }).rect(8, 9, 8, 14, 'W').rect(9, 25, 18, 25, 'B');
    g.rows(9, 15, ['BB....BB', 'BBBBBBBB', '.BBBBBB.', 'BBBBBBBB', 'BB....BB']);
    const splash = part().rows(5, 3, ['.....W.....', 'W....WW....', 'WW...WW....', '.WW.WWWW...', '..WWWWWWW..', '...WWWWWWWW', '...WWWWWWWW', '...WWWWWWWW']).rect(3, 10, 4, 11, 'W').rect(6, 1, 7, 1, 'W').rect(23, 6, 24, 7, 'W').outline();
    return s.draw(puddle).draw(straw).draw(g).draw(splash).rect(9, 11, 16, 11, 'W');
  }],

  ['crystal geode', () => {
    const s = scene(S, S, 'D').where((x) => x % 7 < 2, 'G').band(23, 27, 'N');
    const back = part().poly([[2, 16], [4, 12], [8, 14], [19, 14], [23, 11], [25, 16], [22, 21], [5, 21]], 'V').outline();
    s.draw(back);
    // a crystal: a pointed bar from the middle of its foot (x, y), leaning by dx over its height h, w pixels either side
    const spike = (x, y, dx, h, w) => {
      const c = part().poly([[x - w * 0.8, y], [x + dx - w, y - h + w * 1.3], [x + dx, y - h], [x + dx + w, y - h + w * 1.3], [x + w * 0.8, y]], 'P').outline();
      c.where((px, py) => c.get(px, py) === 'P' && px < x + (dx * (y - py)) / h + 0.2, 'M').edge('M', 'W', 'l', { against: 'K' });
      s.draw(c);
    };
    spike(9, 19, -4, 14, 2.3); spike(18, 19, 4, 14, 2.3); spike(13.5, 19, 0, 17, 3); spike(10.5, 21, -1.5, 8, 1.9); spike(17, 21, 1.5, 8, 1.9);
    const front = part().poly([[1, 15], [4, 18], [7, 17], [11, 20], [15, 18], [19, 20], [23, 17], [26, 14], [26, 20], [22, 25], [6, 25], [1, 20]], 'S').outline();
    front.shade('S', 'V', { against: 'K' }).edge('S', 'V', 'b', { against: 'V' }).edge('S', 'W', 't', { against: 'K' }).px('V', [6, 20], [7, 21], [7, 22], [15, 21], [14, 22], [20, 22]);
    return s.draw(front);
  }],

  ['cave painting', () => {
    const s = scene(S, S, 'A');
    s.where((x, y) => y > 24.5 + Math.sin(x / 2.5) * 0.8 || Math.hypot(x / 6, y / 5) < 1 || Math.hypot((27 - x) / 5, y / 4) < 1 || Math.hypot(x / 2.5, (y - 17) / 5) < 1 || Math.hypot((27 - x) / 2, (y - 15) / 4) < 1, 'N');
    const dark = part().where((x, y) => y > 25.8 + Math.sin(x / 2) * 0.6 || Math.hypot(x / 4, y / 3) < 1 || Math.hypot((27 - x) / 3, y / 2) < 1, 'U');
    s.draw(dark).edge('A', 'O', 'tl', { against: 'N' });
    s.rows(4, 1, [
      '.........KKKK.......',
      '.......KRRRRKK......',
      'K....KKRRRRRRRK.....',
      '.K.KKRRRRRRRRRRK.K..',
      '.KKRRRRRRRRRRRRRKK..',
      '..KRRRRRRRRRRNNRRRK.',
      '..KRRRRRRRRRNNNRKRRK',
      '..KRRRRRRRRNNNNRRRRK',
      '..KRRRRRRRRRNNNNRRK.',
      '..KRRRKKKRRRRNNNKK..',
      '.KRRK....KKRRKNN....',
      'KRRK.......KRRK.....',
      'KK..........KRRK....',
      '.............KK.....']);
    const leap = ['........KK..', '.......KKKK.', '.....KKKAKKK', '...KKKKKKKKK', '..KKKKKKKK..', '.KKKKKK..KK.', 'KKK.......KK', 'KK..........', '.KK.........', 'KKK.........'];
    s.rows(2, 15, leap).rows(15, 14, leap.map((r) => r.replace(/K/g, 'R')));
    return s;
  }],


  ['butterfly case', () => {
    const s = scene(S, S, 'N').rect(0, 0, 27, 0, 'A').rect(0, 0, 0, 27, 'A').rect(2, 2, 25, 25, 'K').rect(3, 3, 24, 24, 'W');
    s.rows(3, 4, ['.KK.....KK.', 'KOOK.K.KOOK', 'KOYOKKKOYOK', 'KOOOOKOOOOK', 'KOYOOKOOYOK', '.KOOOKOOOK.', '..KKOKOKK..', '.KOOOKOOOK.', '.KOYK.KYOK.', '..KK...KK..']);
    s.rows(14, 4, ['.KKK...KKK.', '.KBBK.KBBK.', '.KBBBKBBBK.', '.KBMBKBMBK.', '.KBBBKBBBK.', '..KBBKBBK..', '.KBMBKBMBK.', '.KBBKKKBBK.', '..KBK.KBK..', '..KK...KK..']);
    s.rows(3, 15, ['.KKK...KKK.', 'KMMMK.KMMMK', 'KMOMMKMMOMK', 'KMMMMKMMMMK', 'KMMMMKMMMMK', '.KKMMKMMKK.', '.KMMMKMMMK.', '.KMOK.KOMK.', '..KK...KK..']);
    s.rows(14, 14, ['.KK.....KK.', '.KGKK.KKGK.', '.KGGGKGGGK.', '.KGYGKGYGK.', '..KGGKGGK..', '...KGKGK...', '..KGGKGGK..', '.KGYGKGYGK.', '.KGGK.KGGK.', '..KK...KK..']);
    return s;
  }],

  ['bone china teacup', () => {
    const s = scene(S, S, 'R').dots('M', 6, 6, { x0: 1, y0: 1 }).band(22, 27, 'U');
    s.rows(8, 0, ['..MM', '.MM.', 'MM..', '.MM.', '..MM', '.MM.']).rows(14, 0, ['.MM.', 'MM..', '.MM.', '..MM', '.MM.', 'MM..']);
    const saucer = part().ell(13.5, 24, 12, 2.4, 'W').outline();
    saucer.shade('W', 'S').rect(7, 23, 19, 24, 'S');
    const handle = part().arc(20.5, 13, 4, 3.8, 260, 470, 'W', 2).outline().shade('W', 'S');
    const cup = part().ell(11.5, 8.5, 9, 2.2, 'W').ell(11.5, 11, 9, 11, 'W').where((x, y) => y < 7, '.').rect(8, 22, 15, 23, 'W').outline();
    cup.shade('W', 'S', { depth: 2, sides: 'r' }).ell(11.5, 8.5, 9, 2, 'Y').ell(11.5, 8.6, 7.8, 1.4, 'N');
    const tiny = ['BB..BB', '.BBBB.', 'BB..BB'];
    cup.rows(4, 12, tiny).rows(12, 12, tiny).rows(8, 17, tiny);
    return s.draw(saucer).draw(handle).draw(cup);
  }],

  ['funny bone', () => {
    const s = scene(S, S, 'Y').where((x, y) => Math.floor(((Math.atan2(y - 13.5, x - 13.5) / (2 * Math.PI)) + 1) * 16) % 2 === 0, 'O');
    const b = part().circ(8, 4.8, 4, 'W').circ(8, 22.2, 4, 'W').rect(8, 5, 13, 22, 'W').mirror(13.5).outline().shade('W', 'S', { depth: 2, sides: 'r' }).shade('W', 'S', { sides: 'b' });
    const g = part().rect(5, 8, 11, 12, 'K').rect(6, 7, 10, 13, 'K').rect(6, 8, 10, 12, 'C').mirror(13.5).rect(12, 9, 15, 10, 'K');
    g.rect(8, 10, 9, 11, 'K').rect(18, 10, 19, 11, 'K').px('W', [6, 8], [7, 8], [6, 9], [17, 8], [18, 8], [17, 9]);
    const tash = part().rows(6, 15, ['N.......', 'NN..NNNN', 'NNNNNNNN', '.NNNNNN.']).mirror(13.5).outline();
    const nose = part().ell(13.5, 13.5, 2.7, 2.5, 'R').outline();
    nose.px('W', [12, 12], [13, 12]);
    return s.draw(b).draw(tash).draw(g).draw(nose);
  }],

  ['skelefrog dances', () => {
    const s = scene(S, S, 'V').poly([[12, 0], [15, 0], [24, 24], [3, 24]], 'P').band(23, 27, 'U').ell(13.5, 24.5, 10.5, 2.6, 'M');
    const curtain = part().rect(0, 0, 3, 22, 'R').rect(4, 0, 5, 6, 'R').rect(4, 7, 4, 12, 'R').outline();
    curtain.rect(1, 0, 1, 22, 'U').rect(4, 0, 4, 8, 'U').mirror(13.5);
    s.draw(curtain).rows(6, 2, ['..YY.', '..Y.Y', '..Y..', 'YYY..', 'YYY..']).rows(17, 4, ['..YY.', '..Y.Y', '..Y..', 'YYY..', 'YYY..']);
    return stand(s, mid('skelefrog', { mood: 'happy', arms: 'up' }), 14, 25);
  }],

  ['skelefrog says bone-jour', () => {
    const s = scene(S, S, 'Y').rect(1, 27, 27, 27, 'O').rect(27, 1, 27, 27, 'O').rect(2, 2, 25, 24, 'K').rect(3, 3, 24, 23, 'C').rect(3, 3, 4, 23, 'B').rect(3, 3, 24, 4, 'B');
    for (let k = 1; k < 27; k += 4) s.px('O', [k, 1], [1, k], [k, 25], [26, k]);
    const bow = part().rows(6, 21, ['KKK.........KKK', 'KRRKK.KKK.KKRRK', 'KRRRRKRRRKRRRRK', 'KRRRRKRRRKRRRRK', 'KRRKK.KKK.KKRRK', 'KKK.........KKK']);
    return s.draw(bow).draw(big('skelefrog', { part: 'head', mood: 'happy' }), 1, 1);
  }],
];
