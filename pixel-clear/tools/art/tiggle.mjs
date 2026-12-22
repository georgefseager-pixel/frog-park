// Tiggle Taggle: bath time and bedtime. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

// A soap bubble: a pale disc with a white shine, ringed in `ring`.
const bubble = (l, cx, cy, r, fill = 'C', ring = 'W') => {
  const b = part().circ(cx, cy, r, fill).outline(ring);
  b.px('W', [Math.round(cx - r * 0.4), Math.round(cy - r * 0.4)]);
  return l.draw(b);
};

export const pictures = [
  ['rubber duck', () => {
    const s = scene(S, S, 'M');
    bubble(s, 3.5, 4.5, 1.6); bubble(s, 21, 3, 1);
    s.px('W', [8, 2], [2, 9], [22, 14], [6, 7]);
    const duck = part().ell(10, 15.5, 7.5, 5, 'Y').circ(14, 8, 5, 'Y');
    duck.px('Y', [2, 10], [2, 11], [3, 11], [2, 12], [3, 12], [4, 12], [3, 13]);
    duck.outline().shade('Y', 'O').glint(11, 5, 'W', 3);
    duck.px('K', [16, 7], [15, 8], [16, 8]).px('W', [15, 7]);
    duck.arc(9.5, 14, 3.6, 3, 10, 170, 'O').px('O', [6, 14], [13, 14]);
    const beak = part().rows(19, 8, ['OO.', 'OOO', 'OO.']).outline();
    s.draw(duck).draw(beak);
    s.band(20, 23, 'C');
    s.px('W', [0, 20], [1, 20], [19, 20], [20, 20], [21, 21], [22, 21], [23, 21], [4, 22], [5, 22], [6, 22], [13, 22], [14, 22]);
    return s;
  }],

  ['soap', () => {
    const s = scene(S, S, 'V');
    const bar = part().rrect(2, 8, 21, 19, 2, 'M').outline();
    bar.swap('M', 'R', (x, y) => y >= 18).shade('M', 'R').px('W', [14, 9], [15, 9], [16, 9], [18, 10]);
    bar.px('K', [9, 12], [9, 13], [14, 12], [14, 13], [10, 15], [11, 16], [12, 16], [13, 15]).px('R', [7, 15], [16, 15]);
    const suds = part().circ(4.5, 7.5, 2.6, 'W').circ(8.5, 6, 2, 'W').circ(2.5, 11, 1.7, 'W').outline();
    suds.shade('W', 'C');
    s.draw(bar).draw(suds);
    bubble(s, 15, 3.5, 1.8); bubble(s, 20.5, 5.5, 1.2); bubble(s, 20.5, 1.5, 0.7); bubble(s, 3.5, 21, 1.3); bubble(s, 20.5, 21.5, 0.8);
    return s;
  }],

  ['pyjamas', () => {
    const s = scene(S, S, 'U');
    s.twinkle(3, 3, 'Y').twinkle(20, 5, 'Y').px('Y', [2, 15], [21, 14], [1, 21], [22, 21], [19, 1]);
    const stripe = (l) => l.where((x, y) => l.get(x, y) === 'W' && x % 2 === 0, 'B');
    const legs = part().rect(7, 13, 16, 21, 'W').rect(11, 16, 12, 21, '.');
    stripe(legs).rect(7, 21, 10, 21, 'B').rect(13, 21, 16, 21, 'B').outline();
    const arms = part().poly([[7, 3], [9, 6], [6, 12], [2, 10]], 'W').mirror(11.5);
    stripe(arms).outline();
    const top = part().rect(7, 3, 16, 13, 'W');
    stripe(top).rect(7, 13, 16, 13, 'B').outline();
    top.poly([[9, 3], [14, 3], [11.5, 6]], 'U').px('B', [8, 3], [9, 4], [10, 5], [15, 3], [14, 4], [13, 5]).px('Y', [11, 7], [11, 9], [11, 11]).rect(12, 7, 12, 12, 'W');
    return s.draw(legs).draw(arms).draw(top);
  }],

  ['shower head', () => {
    const s = scene(S, S, 'B');
    for (const i of [7, 16]) s.rect(i, 0, i, 23, 'V').rect(0, i, 23, i, 'V');
    const pipe = part().rect(11, 2, 12, 4, 'S').rect(12, 1, 23, 2, 'S').outline();
    pipe.px('W', [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1]);
    const head = part().ell(11.5, 10, 8.5, 6.5, 'S').rect(0, 10, 23, 23, '.').rect(2, 10, 21, 11, 'S').outline();
    head.shade('S', 'V').glint(7, 5, 'W', 3).px('K', [4, 11], [7, 11], [10, 11], [13, 11], [16, 11], [19, 11]);
    s.draw(pipe).draw(head);
    for (const [x, y, n] of [[2, 14, 3], [5, 17, 3], [8, 14, 4], [11, 18, 3], [14, 14, 3], [17, 17, 4], [20, 14, 3], [3, 21, 2], [9, 21, 2], [14, 20, 2], [21, 20, 2]]) {
      s.rect(x, y, x, y + n - 1, 'C').px('W', [x, y]);
    }
    return s;
  }],

  ['hot-water bottle', () => {
    const s = scene(S, S, 'W').dots('M', 6, 6, { x0: 2, y0: 3 });
    const b = part().rrect(5, 8, 18, 20, 2, 'R').rect(9, 5, 14, 8, 'R').rect(7, 3, 16, 4, 'R').rect(10, 21, 13, 22, 'R').outline();
    b.where((x, y) => b.get(x, y) === 'R' && y >= 10 && y <= 18 && x >= 7 && x <= 16 && ((x + y) % 4 === 0 || (((x - y) % 4) + 4) % 4 === 0), 'U');
    b.edge('R', 'U', 'br', { against: 'K' }).glint(6, 9, 'M', 3).px('M', [7, 3], [8, 3]).rect(9, 6, 14, 6, 'U').px('K', [11, 21], [12, 21]);
    const stopper = part().rect(10, 1, 13, 2, 'S').outline().px('W', [10, 1]);
    s.px('S', [3, 9], [2, 8], [3, 7], [2, 6], [20, 9], [21, 8], [20, 7], [21, 6]);
    return s.draw(b).draw(stopper);
  }],

  ['sleepy moon', () => {
    const s = scene(S, S, 'V');
    s.twinkle(20, 18, 'W').twinkle(2, 3, 'W').px('W', [16, 21], [22, 22], [1, 12], [21, 2], [14, 15], [1, 20], [15, 1]);
    const cut = part().circ(17.5, 14.5, 7.6, 'K');
    const moon = part().circ(10.5, 14.5, 8.3, 'Y').where((x, y) => cut.get(x, y) !== null, '.').outline();
    moon.shade('Y', 'O').px('K', [3, 14], [4, 14], [7, 14], [8, 14], [5, 17], [6, 17]).px('R', [3, 16], [4, 16], [7, 16], [8, 16]);
    const cap = part().rows(0, 2, [
      '..........XXXX..........',
      '........XXXXXXXX........',
      '......XXXXXXXXXXXX......',
      '.....XXXXXXXXXXXXXX.....',
      '.....XXXXXXXXXXXXXXX....',
      '......XXXXXXXX..XXXXX...',
      '.......XXXXX.....XXXX...',
      '........XXX......XXXX...',
      '.........XX.......XX....',
    ]);
    cap.where((x, y) => cap.get(x, y) === 'X', 'R').where((x, y) => cap.get(x, y) === 'R' && (x - y < 1 || (((x - y - 1) % 4) + 4) % 4 >= 2), 'W').outline();
    const pom = part().circ(18.5, 12, 1.7, 'W').outline();
    return s.draw(moon).draw(cap).draw(pom);
  }],

  ['whale', () => {
    const s = scene(S, S, 'M').dots('W', 6, 5, { x0: 2, y0: 1, y1: 17 });
    const w = part().ell(10, 13, 8.5, 6, 'B').rows(16, 4, ['.BB..BB', '.BBBBBB', '..BBBB.', '...BB..', '..BBB..', '.BBB...', 'BBBB...', 'BBB....']).outline();
    const belly = part().ell(8.5, 19.5, 7.5, 4.6, 'W');
    w.where((x, y) => w.get(x, y) === 'B' && belly.get(x, y) === 'W', 'C');
    w.edge('B', 'V', 'br', { against: 'K' });
    w.px('K', [5, 11], [5, 12], [6, 11], [6, 12], [3, 14], [4, 15], [5, 15]).px('W', [5, 11]).px('M', [7, 14], [8, 14]).px('C', [8, 9], [9, 8], [10, 8], [11, 8]).px('W', [6, 17], [6, 18], [9, 17], [9, 18], [12, 17], [12, 18]).rows(11, 12, ['VVV', '.VV']);
    s.px('W', [7, 5], [7, 4], [6, 3], [5, 2], [4, 2], [3, 3], [8, 3], [9, 2], [10, 2], [11, 3], [7, 6]).px('C', [3, 4], [11, 4], [3, 6], [11, 6], [7, 3]);
    s.draw(w);
    s.band(20, 23, 'C').px('W', [0, 20], [1, 20], [18, 20], [19, 20], [20, 20], [5, 22], [6, 22], [7, 22], [14, 22], [15, 22]).px('B', [21, 21], [22, 21], [23, 21], [10, 23], [11, 23], [12, 23], [0, 22], [1, 22], [18, 23], [19, 23]);
    return s;
  }],

  ['swim ring', () => {
    const s = scene(S, S, 'B');
    s.px('C', [1, 2], [2, 2], [3, 2], [20, 1], [21, 1], [0, 21], [1, 21], [2, 21], [20, 22], [21, 22], [22, 22], [10, 11], [11, 11], [12, 12], [13, 12], [22, 11], [0, 12]);
    const ring = part().circ(11.5, 11.5, 9.6, 'W').circ(11.5, 11.5, 3.6, '.');
    ring.where((x, y) => ring.get(x, y) === 'W' && Math.floor(((Math.atan2(y - 11.5, x - 11.5) / Math.PI) * 4 + 8.5)) % 2 === 0, 'R');
    ring.outline().edge('W', 'S', 'br', { against: 'K' }).edge('R', 'U', 'br', { against: 'K' });
    ring.px('W', [6, 5], [7, 4], [5, 6]);
    return s.draw(ring);
  }],

  ['dripping tap', () => {
    const s = scene(S, S, 'Y').band(21, 23, 'C').px('W', [1, 21], [2, 21], [3, 21], [9, 22], [10, 22], [11, 22], [21, 21], [22, 21], [14, 21], [15, 21], [20, 21]);
    const tap = part().rect(1, 7, 2, 15, 'S').rect(3, 9, 16, 12, 'S').rrect(14, 9, 20, 13, 2, 'S').rect(16, 12, 20, 14, 'S').rect(15, 14, 21, 15, 'S');
    tap.rect(8, 6, 10, 8, 'S').outline();
    tap.shade('S', 'V').rect(3, 9, 13, 9, 'W').px('W', [1, 7], [1, 8], [16, 10], [17, 11], [16, 14]);
    const handle = part().rrect(4, 3, 14, 5, 1, 'S').outline();
    handle.shade('S', 'V').rect(7, 3, 11, 4, 'R').px('W', [5, 3], [7, 3]);
    const drop = part().rows(17, 17, ['.C.', '.C.', 'CCC', 'CCC', '.C.']).outline().px('W', [17, 19]);
    return s.draw(tap).draw(handle).draw(drop);
  }],

  ['sponge', () => {
    const s = scene(S, S, 'P').px('M', [14, 2], [1, 8], [22, 14], [10, 22]);
    const sp = part().rrect(3, 7, 20, 20, 3, 'Y').outline();
    sp.shade('Y', 'O');
    for (const [x, y, w, h] of [[5, 9, 2, 2], [11, 8, 2, 1], [17, 10, 2, 2], [5, 17, 2, 2], [11, 18, 3, 1], [17, 16, 1, 2], [15, 8, 1, 1], [8, 18, 1, 1]]) sp.rect(x, y, x + w - 1, y + h - 1, 'O');
    sp.px('K', [9, 12], [9, 13], [14, 12], [14, 13], [10, 15], [11, 16], [12, 16], [13, 15]).px('M', [6, 15], [7, 15], [8, 15], [15, 15], [16, 15], [17, 15]);
    const foam = part().circ(17.5, 6, 2.6, 'W').circ(21, 8.5, 1.6, 'W').circ(14, 5.5, 1.7, 'W').outline();
    foam.shade('W', 'C');
    s.draw(sp).draw(foam);
    bubble(s, 4, 3, 1.5); bubble(s, 9.5, 2, 0.8); bubble(s, 21.5, 2, 1); bubble(s, 2, 22, 0.8);
    return s;
  }],

  ['toilet roll', () => {
    const s = scene(S, S, 'C').band(20, 23, 'B').dots('W', 6, 6, { x0: 2, y0: 2, y1: 18 });
    const sheet = part().rect(14, 6, 21, 20, 'W').px('.', [21, 20], [20, 20], [14, 20]).outline();
    sheet.rect(21, 6, 21, 19, 'S').px('S', [16, 14], [18, 14], [20, 14], [17, 20], [18, 20], [19, 20]).px('M', [18, 10], [19, 10], [18, 17], [19, 17]);
    const roll = part().rect(2, 6, 14, 17, 'W').ell(8, 17, 6.5, 2.6, 'W').ell(8, 6, 6.5, 2.6, 'W').outline();
    roll.shade('W', 'S').arc(8, 6, 6.5, 2.6, 10, 170, 'S');
    roll.ell(8, 5.6, 3.2, 1.5, 'N').px('K', [7, 6], [8, 6], [9, 6]);
    roll.px('K', [6, 12], [6, 13], [10, 12], [10, 13], [7, 15], [8, 16], [9, 15]).px('M', [3, 15], [4, 15], [12, 15], [13, 15]);
    return s.draw(sheet).draw(roll);
  }],

  ['grey tie', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[2, 11], [20, 12], [3, 19], [19, 20], [1, 15]]) s.rect(x, y, x + 1, y + 1, 'D');
    const collar = part().poly([[2, 0], [11, 0], [11, 3], [5, 8]], 'W').mirror(11.5).outline();
    collar.shade('W', 'S');
    const tie = part().poly([[10, 7], [13, 7], [16.4, 17], [11.5, 22.4], [6.6, 17]], 'S').outline();
    tie.where((x, y) => tie.get(x, y) === 'S' && (((x + y) % 5) + 5) % 5 === 0, 'V').edge('S', 'V', 'r', { against: 'K' });
    tie.px('W', [10, 9], [9, 11], [9, 12], [8, 15], [8, 16]).rect(9, 13, 14, 14, 'Y').px('W', [9, 13], [10, 13]);
    const knot = part().poly([[8, 2], [15, 2], [13, 7], [10, 7]], 'S').outline();
    knot.edge('S', 'V', 'br', { against: 'K' }).px('W', [9, 3], [10, 3]);
    return s.draw(collar).draw(tie).draw(knot);
  }],

  ['shampoo', () => {
    const s = scene(S, S, 'M').band(22, 23, 'W');
    const pump = part().rect(11, 3, 12, 6, 'W').rect(8, 1, 14, 2, 'W').px('W', [7, 2], [7, 3]).outline();
    pump.px('S', [12, 3], [12, 4], [12, 5], [13, 2], [14, 2]);
    const body = part().rrect(6, 10, 17, 21, 2, 'P').poly([[8, 8], [15, 8], [17, 10], [6, 10]], 'P').outline();
    body.shade('P', 'V').glint(7, 10, 'W', 3);
    body.rrect(8, 12, 15, 19, 1, 'W').rows(10, 13, ['.CC.', '.CC.', 'CCCC', 'CWCC', '.CC.']).px('S', [15, 13], [15, 14], [15, 15], [15, 16], [15, 17], [15, 18]);
    const collar = part().rect(9, 6, 14, 7, 'W').outline().px('S', [14, 6], [14, 7], [13, 7]);
    s.draw(pump).draw(body).draw(collar);
    bubble(s, 3, 6, 1.6); bubble(s, 20.5, 5.5, 1.8); bubble(s, 21, 14, 0.8); bubble(s, 2.5, 15.5, 0.8);
    return s;
  }],

  ['octopus', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2 }).px('O', [1, 12], [22, 12], [11, 23], [1, 23], [22, 23]);
    const legs = part().rows(0, 14, [
      '....PP.PP..P',
      '...PP..PP..P',
      '..PP...PP..P',
      '..PP..PP...P',
      '.PP...PP...P',
      '.PP....PP..P',
      '..PP...PP..P',
      '...P....P...',
    ]).mirror(11.5).outline();
    legs.px('M', [2, 18], [2, 19], [7, 18], [7, 19], [21, 18], [21, 19], [16, 18], [16, 19], [11, 19], [12, 19]);
    const head = part().ell(11.5, 8.5, 8, 7, 'P').outline();
    head.shade('P', 'V').glint(6, 4, 'W', 3).px('W', [5, 6], [16, 3]);
    head.rect(7, 8, 8, 10, 'K').rect(15, 8, 16, 10, 'K').px('W', [7, 8], [15, 8]).px('K', [10, 12], [11, 13], [12, 13], [13, 12]).px('M', [5, 12], [6, 12], [17, 12], [18, 12]);
    return s.draw(legs).draw(head);
  }],

  ['bathrobe', () => {
    const s = scene(S, S, 'B');
    for (const [x, y] of [[1, 1], [21, 1], [1, 19], [21, 19], [3, 8], [19, 8]]) s.rect(x, y, x + 1, y + 1, 'C');
    const sleeves = part().poly([[7, 4], [9, 6], [6, 15], [2, 14]], 'W').mirror(11.5).outline();
    sleeves.shade('W', 'S').swap('W', 'M', (x, y) => y >= 13).swap('S', 'R', (x, y) => y >= 13);
    const body = part().poly([[8, 3], [15, 3], [18, 21], [5, 21]], 'W').outline();
    body.shade('W', 'S');
    for (let y = 3; y <= 11; y++) {
      const x = Math.round(8 + ((y - 3) * 3) / 8);
      body.rect(x, y, 23 - x, y, 'S').rect(x, y, x + 1, y, 'M').rect(22 - x, y, 23 - x, y, 'M');
    }
    body.rect(6, 12, 17, 13, 'M').rect(10, 12, 13, 14, 'R').rect(10, 15, 11, 18, 'M').rect(13, 15, 13, 17, 'M').px('R', [11, 16], [11, 17], [11, 18]);
    body.rect(7, 16, 8, 16, 'S').rect(15, 16, 16, 16, 'S');
    const hook = part().px('K', [11, 1], [11, 0], [12, 0], [13, 1]);
    return s.draw(hook).draw(sleeves).draw(body);
  }],

  ['bunny slippers', () => {
    const s = scene(S, S, 'N');
    for (const x of [3, 9, 15, 21]) s.rect(x, 0, x, 23, 'A');
    s.px('A', [0, 3], [1, 3], [2, 3], [22, 16], [23, 16], [10, 23], [11, 23], [12, 23], [13, 23], [14, 23], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]);
    const slipper = (x, y) => {
      const l = part().rows(x, y, [
        '.........WW.WW...',
        '.........WW.WW...',
        '.........WW.WW...',
        '.WWWWWW.WWWWWWW..',
        'WWWWWWWWWWWWWWWW.',
        'WWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWWW',
        'WWWWWWWWWWWWWWWW.',
        'MMMMMMMMMMMMMMM..',
      ]).outline();
      l.shade('W', 'S').rows(x, y, [
        '.................',
        '..........M..M...',
        '..........M..M...',
        '.................',
        '.UUUUUU..........',
        '..MMMM.......K...',
        '.............K..M',
        '..........MM.....',
      ]);
      return l;
    };
    return s.draw(slipper(1, 1)).draw(slipper(5, 12));
  }],

  ['towels', () => {
    const s = scene(S, S, 'Y').band(21, 23, 'B');
    s.twinkle(2, 4, 'W').twinkle(21, 7, 'W').px('W', [20, 2], [1, 12]);
    const towel = (y, c, lo, x0, x1, stripe) => {
      const t = part().rrect(x0, y, x1, y + 4, 2, c).outline();
      t.shade(c, lo);
      if (stripe) t.rect(x1 - 5, y, x1 - 5, y + 4, stripe).rect(x1 - 3, y, x1 - 3, y + 4, stripe);
      t.rect(x0 + 3, y + 2, x1 + 1, y + 2, 'K').px('W', [x0 + 1, y], [x0 + 2, y]);
      return t;
    };
    return s.draw(towel(15, 'C', 'B', 2, 21, 'W')).draw(towel(9, 'W', 'S', 3, 20, null)).draw(towel(3, 'M', 'R', 4, 19, 'W'));
  }],

  ['bath tub', () => {
    const s = scene(S, S, 'P').band(21, 23, 'V').band(21, 21, 'B');
    const tap = part().rect(19, 4, 20, 10, 'S').rect(16, 4, 19, 5, 'S').px('S', [16, 6]).outline();
    tap.px('W', [17, 4], [18, 4], [19, 4]).px('C', [16, 8]);
    const foam = part().circ(4.5, 9, 2.2, 'W').circ(8.5, 6.5, 3.2, 'W').circ(13, 8.5, 2.4, 'W').circ(5.5, 6.5, 1.4, 'W').rect(3, 9, 14, 11, 'W').outline();
    foam.shade('W', 'S').px('S', [6, 9], [7, 10], [10, 9], [11, 10]);
    const feet = part().rect(4, 19, 6, 21, 'Y').rect(17, 19, 19, 21, 'Y').outline();
    const tub = part().rrect(2, 12, 21, 19, 5, 'C').rect(1, 11, 22, 12, 'W').outline();
    tub.shade('C', 'B').glint(4, 14, 'W', 3);
    s.draw(tap).draw(foam).draw(feet).draw(tub);
    bubble(s, 2.5, 2.5, 1.2); bubble(s, 13.5, 2, 1);
    return s;
  }],

  ['toy boat', () => {
    const s = scene(S, S, 'C').cloud(4, 5, 7, 'W').cloud(20, 9, 6, 'W');
    const mast = part().rect(11, 1, 11, 16, 'K').px('R', [8, 1], [9, 1], [10, 1], [9, 2], [10, 2]);
    const main = part().poly([[13, 3], [13, 14], [21, 14]], 'W').outline();
    main.shade('W', 'S').where((x, y) => main.get(x, y) !== null && main.get(x, y) !== 'K' && y >= 10 && y <= 11, 'R');
    const jib = part().poly([[9, 5], [9, 14], [3, 14]], 'Y').outline();
    const hull = part().poly([[2, 16], [21, 16], [18, 21], [5, 21]], 'R').outline();
    hull.rect(2, 16, 21, 16, 'W').swap('R', 'U', (x, y) => y === 19 || x + y >= 37).px('W', [7, 18], [11, 18], [15, 18]);
    s.draw(mast).draw(main).draw(jib).draw(hull);
    s.band(20, 23, 'B').px('W', [0, 20], [1, 20], [2, 20], [21, 20], [22, 20], [23, 20], [4, 22], [5, 22], [6, 22], [13, 22], [14, 22], [15, 22], [19, 21], [9, 21], [10, 21]);
    return s;
  }],

  ['bucket', () => {
    const s = scene(S, S, 'O').band(20, 23, 'Y').px('O', [2, 21], [3, 21], [20, 22], [21, 22], [12, 23], [13, 23]);
    const handle = part().arc(11.5, 9, 8.5, 7.5, 180, 360, 'S', 1.6).outline();
    const pail = part().poly([[4, 9], [19, 9], [17, 21], [6, 21]], 'B').outline();
    pail.shade('B', 'V').rect(5, 12, 18, 12, 'C').rect(6, 17, 17, 17, 'C').px('W', [6, 14], [6, 15], [7, 14]);
    const foam = part().circ(6, 8, 2.2, 'W').circ(10, 6.5, 3, 'W').circ(14.5, 7.5, 2.6, 'W').circ(18, 8.5, 1.8, 'W').rect(5, 8, 18, 9, 'W').outline();
    foam.shade('W', 'C');
    s.draw(handle).draw(pail).draw(foam);
    bubble(s, 3, 3, 1.3); bubble(s, 20.5, 14, 0.8); bubble(s, 17, 1.5, 0.8);
    return s;
  }],

  ['beach ball', () => {
    const s = scene(S, S, 'C').band(19, 23, 'A').cloud(4, 5, 7, 'W').cloud(21, 9, 6, 'W');
    s.ell(11.5, 21.5, 6, 1.2, 'N');
    const ball = part().circ(11.5, 10, 8.6, 'W');
    const pole = [-0.3, -0.52, 0.8], cols = ['R', 'Y', 'B', 'W', 'R', 'W'];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (ball.get(x, y) === null) continue;
      const X = (x - 11.5) / 8.8, Y = (y - 10) / 8.8, Z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y));
      const d = X * pole[0] + Y * pole[1] + Z * pole[2];
      const px = X - d * pole[0], py = Y - d * pole[1], pz = Z - d * pole[2];
      // two axes across the pole
      const ux = 0.87, uy = -0.5, uz = 0, vx = pole[1] * uz - pole[2] * uy, vy = pole[2] * ux - pole[0] * uz, vz = pole[0] * uy - pole[1] * ux;
      const a = Math.atan2(px * vx + py * vy + pz * vz, px * ux + py * uy + pz * uz);
      ball.set(x, y, d > 0.95 ? 'W' : cols[Math.floor(((a / (2 * Math.PI)) * 6 + 6.25)) % 6]);
    }
    ball.outline();
    return s.draw(ball);
  }],

  ['hand mirror', () => {
    const s = scene(S, S, 'U');
    s.twinkle(3, 3, 'W').twinkle(20, 19, 'W').px('W', [21, 2], [2, 14], [19, 13], [4, 20]);
    const handle = part().rrect(10, 15, 13, 22, 1, 'Y').outline();
    handle.shade('Y', 'O').px('W', [10, 17], [10, 18]);
    const frame = part().circ(11.5, 8.5, 7.6, 'Y').outline();
    frame.edge('Y', 'O', 'br', { against: 'K' }).circ(11.5, 8.5, 5.6, 'K').circ(11.5, 8.5, 4.9, 'C');
    frame.line(8, 9, 11, 6, 'W').line(9, 11, 14, 6, 'W').px('B', [15, 10], [15, 11], [14, 12], [13, 12], [12, 13], [14, 11]);
    const gem = part().rows(10, 15, ['MMMM', '.MM.']).outline().px('W', [10, 15]);
    return s.draw(handle).draw(frame).draw(gem);
  }],

  ['bubble wand', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[1, 1], [10, 21], [21, 9], [1, 15], [15, 20], [12, 4], [5, 10]]) s.rect(x, y, x + 1, y + 1, 'D');
    const handle = part().line(2, 22, 8, 16, 'Y', 2.2).outline();
    handle.px('R', [3, 21], [4, 21], [5, 19], [6, 19], [7, 17], [8, 17]);
    const ring = part().circ(12.5, 11.5, 5.4, 'M').outline().circ(12.5, 11.5, 3.9, 'K').circ(12.5, 11.5, 3, 'G');
    ring.px('R', [17, 12], [17, 13], [16, 14], [16, 15], [15, 16], [14, 16], [13, 17]).px('W', [9, 8], [10, 7]);
    s.draw(handle).draw(ring);
    bubble(s, 19, 4, 2.9); bubble(s, 6, 4.5, 2.2); bubble(s, 21, 15.5, 1.6); bubble(s, 12, 1.5, 0.8); bubble(s, 20, 21, 0.9);
    s.px('W', [20, 5], [21, 4]);
    return s;
  }],

  ['comb and brush', () => {
    const s = scene(S, S, 'A');
    const brush = part().ell(6.5, 7.5, 4.6, 6, 'P').rect(5, 13, 8, 21, 'P').outline();
    brush.shade('P', 'V').ell(6.5, 7.5, 3, 4.4, 'M');
    brush.px('W', [5, 5], [7, 5], [6, 7], [8, 7], [4, 7], [5, 9], [7, 9], [6, 11], [6, 3]).px('W', [5, 15], [5, 16]);
    const comb = part().rect(18, 2, 20, 21, 'G');
    for (let y = 3; y <= 20; y += 2) comb.rect(14, y, 17, y, 'G');
    comb.outline().rect(20, 2, 20, 21, 'D').px('W', [18, 3], [18, 4]);
    s.px('W', [12, 2], [11, 22], [1, 18], [22, 23]);
    return s.draw(brush).draw(comb);
  }],

  ['toothbrush', () => {
    const s = scene(S, S, 'G').band(21, 23, 'D');
    const brush = part().rrect(2, 1, 4, 20, 1, 'B');
    for (const y of [2, 4, 6, 8]) brush.rect(5, y, 8, y, 'W');
    brush.outline().rect(2, 3, 2, 9, 'C').px('C', [3, 13], [3, 15], [3, 17]);
    const paste = part().rows(9, 1, ['.C.', 'CCC', 'CCC', '.CC', 'CCC', 'CCC', '.CC', 'CCC', '.C.']).outline().px('W', [10, 2], [9, 3], [9, 5]);
    const tube = part().rect(15, 1, 21, 14, 'W').rect(16, 15, 20, 15, 'W').rect(17, 16, 19, 16, 'W').outline();
    tube.rect(15, 3, 21, 3, 'K').px('S', [16, 1], [16, 2], [18, 1], [18, 2], [20, 1], [20, 2]);
    tube.rect(15, 6, 21, 8, 'R').rect(15, 10, 21, 11, 'B').rect(21, 4, 21, 14, 'S').px('S', [20, 15], [19, 16]);
    const cap = part().rect(16, 17, 20, 20, 'R').outline().px('W', [16, 17]);
    return s.draw(brush).draw(paste).draw(tube).draw(cap);
  }],

  ['water pistol', () => {
    const s = scene(S, S, 'P');
    s.px('C', [20, 9], [21, 9], [22, 10], [23, 11], [21, 12], [22, 14], [23, 15], [20, 11]).px('W', [21, 10], [23, 12], [22, 15]);
    s.twinkle(19, 3, 'W').px('W', [2, 22], [14, 21], [21, 20]);
    const tank = part().rrect(5, 2, 13, 6, 2, 'C').outline();
    tank.swap('C', 'B', (x, y) => y >= 5).px('W', [6, 3], [7, 3]).px('O', [9, 1], [10, 1]);
    const grip = part().poly([[4, 12], [9, 12], [8, 21], [3, 21]], 'G').outline();
    grip.shade('G', 'D').px('D', [5, 15], [6, 15], [5, 17], [6, 17]);
    const guard = part().rect(10, 12, 13, 15, 'O').rect(10, 12, 12, 14, '.').outline().px('O', [10, 12], [10, 13]);
    const body = part().rrect(2, 7, 16, 11, 1, 'G').rect(17, 8, 18, 10, 'O').outline();
    body.shade('G', 'D').rect(4, 9, 13, 9, 'O').px('W', [3, 7], [4, 7], [5, 7]);
    return s.draw(tank).draw(guard).draw(grip).draw(body);
  }],

  ['bath bomb', () => {
    const s = scene(S, S, 'V');
    bubble(s, 2.5, 5.5, 1.3); bubble(s, 20.5, 3.5, 1.6); bubble(s, 21.5, 10.5, 0.8); bubble(s, 2, 12, 0.7); bubble(s, 6, 1.5, 0.7);
    const ball = part().circ(11.5, 10, 7, 'M').outline();
    ball.swap('M', 'P', (x, y) => y > 9.5 + 1.6 * (1 - ((x - 11.5) / 7) ** 2));
    ball.edge('P', 'V', 'br', { against: 'K' }).glint(7, 5, 'W', 3).star(11.5, 10.5, 3.4, 'Y');
    s.draw(ball);
    s.band(18, 23, 'C');
    for (const [x, y, r] of [[2.5, 18, 1.6], [5.5, 17.5, 1.8], [8.5, 18.5, 1.5], [14.5, 18.5, 1.5], [17.5, 17.5, 1.8], [20.5, 18, 1.6], [11.5, 19, 1.5]]) s.circ(x, y, r, 'W');
    s.px('W', [3, 14], [5, 13], [19, 14], [18, 12], [21, 15], [1, 16]);
    s.px('M', [3, 21], [4, 21], [5, 22], [6, 22], [15, 21], [16, 22], [17, 22], [18, 21]).px('P', [9, 22], [10, 21], [11, 21], [12, 22], [20, 22], [21, 21], [0, 22], [1, 22]);
    return s;
  }],

  ['submarine', () => {
    const s = scene(S, S, 'B').band(21, 23, 'V');
    bubble(s, 19.5, 3.5, 1.3); bubble(s, 21, 7.5, 0.8); bubble(s, 3, 3.5, 0.8);
    const prop = part().rect(1, 9, 1, 16, 'R').rect(2, 12, 2, 13, 'R').outline();
    const hull = part().ell(12, 13.5, 9.5, 5.5, 'Y').rect(9, 5, 14, 9, 'Y').rect(11, 3, 12, 5, 'Y').rect(11, 1, 14, 2, 'Y').outline();
    hull.shade('Y', 'O').glint(6, 10, 'W', 3).px('C', [14, 1], [14, 2]).px('Y', [12, 3], [12, 4], [13, 2]).px('K', [10, 6], [11, 6], [12, 6], [13, 6]);
    for (const x of [6, 11, 16]) hull.rows(x, 12, ['.KK.', 'KWCK', 'KCCK', '.KK.']);
    s.px('W', [3, 22], [4, 22], [15, 22], [16, 22], [17, 22]);
    return s.draw(prop).draw(hull);
  }],

  ['snorkel mask', () => {
    const s = scene(S, S, 'A').px('N', [2, 3], [9, 2], [14, 5], [3, 21], [12, 22], [22, 22], [1, 8], [16, 1], [8, 20], [19, 22], [6, 6]).px('W', [5, 5], [11, 4], [7, 22], [1, 17]);
    const strap = part().rect(0, 12, 2, 15, 'K').rect(18, 12, 19, 15, 'K');
    const tube = part().rect(20, 3, 21, 19, 'R').rect(17, 2, 21, 3, 'R').rect(16, 19, 21, 20, 'R').outline();
    tube.px('W', [20, 7], [21, 7], [20, 8], [21, 8]).px('K', [16, 19], [16, 20], [17, 19], [17, 20]);
    const mask = part().rrect(2, 8, 17, 18, 3, 'B').outline();
    mask.shade('B', 'V').rrect(4, 10, 15, 16, 2, 'C').rect(9, 14, 10, 16, 'B').px('B', [8, 16], [11, 16]);
    mask.line(5, 13, 7, 11, 'W').line(12, 13, 14, 11, 'W').px('W', [3, 9], [4, 9]);
    return s.draw(strap).draw(tube).draw(mask);
  }],

  ['goldfish bowl', () => {
    const s = scene(S, S, 'O').band(20, 23, 'N').dots('Y', 6, 6, { x0: 2, y0: 2, y1: 18 });
    const bowl = part().circ(11.5, 12, 9, 'C').rect(0, 0, 23, 4, '.').rect(7, 3, 16, 4, 'W').outline();
    bowl.where((x, y) => bowl.get(x, y) === 'C' && y <= 6, 'W').where((x, y) => bowl.get(x, y) === 'C' && y >= 18, 'A');
    bowl.px('N', [7, 19], [10, 18], [13, 19], [16, 18], [11, 20], [8, 20], [14, 20]).px('W', [4, 9], [4, 10], [5, 8], [3, 11]);
    bowl.rect(5, 12, 5, 17, 'G').px('G', [4, 13], [6, 14], [4, 15], [6, 16], [6, 11], [18, 15], [18, 16], [18, 17], [17, 14], [19, 16], [17, 17]);
    const fish = part().ell(12.5, 12, 3.6, 2.6, 'O').poly([[9, 12], [6, 9], [6, 15]], 'O').outline();
    fish.px('K', [14, 11]).px('W', [14, 10]).px('Y', [11, 12], [12, 13], [11, 13], [10, 12], [7, 11], [7, 13]);
    bowl.draw(fish).px('W', [17, 9], [18, 7], [16, 8]);
    return s.draw(bowl);
  }],
];
