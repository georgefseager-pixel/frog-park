// Friggle Fraggle: tea time. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

export const pictures = [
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

  ['lemon slice', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const l = part().circ(11, 12, 9.3, 'Y');
    l.where((x, y) => Math.hypot(x - 11, y - 12) <= 7.7, 'W');
    l.where((x, y) => {
      const dx = Math.abs(x - 11), dy = Math.abs(y - 12), r = Math.hypot(dx, dy);
      return r <= 6.7 && r > 1.5 && dx !== 0 && dy !== 0 && dx !== dy;
    }, 'Y');
    l.outline().edge('Y', 'O', 'br', { against: 'K' });
    l.px('W', [5, 6], [4, 7], [4, 8]);
    return s.draw(l);
  }],

  ['toast', () => {
    const s = scene(S, S, 'B').dots('W', 6, 6, { x0: 2, y0: 2 });
    const t = part().rrect(5, 9, 18, 21, 1, 'A').circ(8, 7.5, 3.6, 'A').circ(15, 7.5, 3.6, 'A').rect(8, 4, 15, 9, 'A');
    t.outline('N').outline('K');
    t.edge('A', 'O', 'br', { against: 'N' });
    t.rrect(8, 8, 14, 11, 1, 'Y').px('W', [9, 8], [10, 8], [8, 9]).px('O', [14, 11], [13, 11], [14, 10]);
    t.px('K', [9, 15], [9, 16], [14, 15], [14, 16], [10, 17], [11, 18], [12, 18], [13, 17]).px('O', [7, 17], [8, 17], [15, 17], [16, 17]);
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

  ['apple', () => {
    const s = scene(S, S, 'Y').dots('W', 6, 6, { x0: 2, y0: 2 });
    const stem = part().rect(11, 3, 12, 7, 'N').px('N', [12, 2], [13, 2]).outline();
    const leaf = part().poly([[13, 5], [15, 2], [19, 2], [17, 5], [14, 6]], 'G').outline();
    leaf.px('D', [14, 5], [15, 4], [16, 3], [17, 4], [16, 5], [18, 2]);
    const a = part().rows(3, 6, [
      '...RRRRR..RRRRR...',
      '.RRRRRRRRRRRRRRRR.',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      '.RRRRRRRRRRRRRRRR.',
      '.RRRRRRRRRRRRRRRR.',
      '..RRRRRRRRRRRRRR..',
      '...RRRRRRRRRRRR...',
      '....RRRRRRRRRR....',
      '.....RRRRRRRR.....',
    ]).outline();
    a.shade('R', 'U').edge('R', 'U', 'br', { against: 'U' }).glint(5, 9, 'W', 3).px('W', [5, 11]).px('U', [10, 8], [11, 8], [12, 8], [13, 8]);
    return s.draw(a).draw(stem).draw(leaf);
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

  ['bow tie', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2 });
    const wings = part().poly([[10, 10], [7, 6], [4, 5], [2, 6], [2, 18], [4, 19], [7, 18], [10, 14]], 'B').mirror(11.5).outline();
    wings.shade('B', 'V');
    wings.px('V', [8, 10], [7, 9], [8, 13], [7, 14]).mirror(11.5);
    wings.px('W', [4, 8], [4, 12], [4, 16], [6, 11], [6, 15], [19, 8], [19, 12], [19, 16], [17, 11], [17, 15]).px('C', [3, 6], [4, 6], [16, 7], [17, 6]);
    const knot = part().rrect(10, 9, 13, 14, 1, 'B').outline();
    knot.shade('B', 'V').px('C', [10, 10], [11, 9]);
    return s.draw(wings).draw(knot);
  }],

  ['pear', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2, y1: 18 }).band(21, 23, 'W');
    const stem = part().rect(11, 2, 12, 4, 'N').px('N', [13, 2]).outline();
    const leaf = part().poly([[13, 4], [15, 2], [18, 2], [17, 4], [15, 5]], 'G').outline();
    leaf.px('D', [14, 4], [15, 3], [16, 3], [17, 2], [16, 4]);
    const p = part().ell(11.5, 8, 3.8, 4, 'G').ell(11.5, 15, 6.8, 6, 'G').poly([[8, 8], [15, 8], [17, 12], [6, 12]], 'G').outline();
    p.shade('G', 'D').edge('G', 'D', 'br', { against: 'D' });
    p.px('Y', [9, 6], [9, 7], [8, 8], [8, 9], [7, 11], [6, 12], [6, 13], [6, 14], [7, 12], [7, 13], [10, 5]).px('W', [9, 6], [7, 12]);
    p.px('K', [9, 14], [9, 15], [14, 14], [14, 15], [10, 16], [11, 17], [12, 17], [13, 16]).px('Y', [7, 16], [8, 16], [15, 16], [16, 16]);
    return s.draw(p).draw(stem).draw(leaf);
  }],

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

  ['jam jar', () => {
    const s = scene(S, S, 'Y').band(20, 23, 'O');
    const jar = part().rrect(4, 9, 19, 20, 3, 'R').rect(7, 7, 16, 9, 'R').outline();
    jar.shade('R', 'U').rect(7, 7, 16, 8, 'W').px('M', [6, 11], [6, 12], [6, 13], [6, 14], [6, 15], [7, 10]);
    jar.rrect(8, 12, 16, 18, 1, 'W').rows(10, 13, ['RR.RR', 'RRRRR', 'RRRRR', '.RRR.', '..R..']);
    const lid = part().rect(6, 3, 17, 6, 'W').outline();
    lid.where((x, y) => y >= 3 && y <= 6 && x >= 6 && x <= 17 && (x + y) % 2 === 0, 'R');
    return s.draw(jar).draw(lid);
  }],

  ['croissant', () => {
    const s = scene(S, S, 'V');
    s.twinkle(3, 3, 'W').twinkle(20, 4, 'W').px('W', [11, 2], [1, 9], [22, 11], [7, 22], [17, 22]).px('Y', [7, 4], [16, 2], [12, 22], [2, 21], [21, 20]);
    const plate = part().ell(11.5, 17.5, 10.6, 2.2, 'W').outline();
    plate.edge('W', 'N', 'b', { against: 'K' });
    const seg = (l) => l.outline().shade('O', 'N');
    const tips = seg(part().poly([[2, 16], [1, 13], [3, 10], [6, 10], [6, 14]], 'O').mirror(11.5));
    tips.px('Y', [3, 11], [2, 13]).px('Y', [19, 11], [18, 11]);
    const mids = seg(part().ell(6.5, 11, 3.2, 4.6, 'O').mirror(11.5));
    mids.px('Y', [5, 8], [4, 9], [4, 10], [15, 8], [14, 9], [14, 10]);
    const mid = seg(part().ell(11.5, 10, 4.2, 5.6, 'O'));
    mid.px('Y', [9, 6], [10, 5], [9, 7], [8, 8]);
    return s.draw(plate).draw(tips).draw(mids).draw(mid);
  }],

  ['fried egg', () => {
    const s = scene(S, S, 'R').dots('M', 6, 6, { x0: 2, y0: 2 });
    const handle = part().poly([[15, 16], [17, 14], [23, 20], [23, 23], [22, 23]], 'S').outline();
    handle.px('V', [18, 17], [19, 18], [20, 19], [21, 20], [22, 21]);
    const pan = part().circ(10, 11, 8.6, 'S').outline();
    pan.circ(10, 11, 7.4, 'V').px('W', [4, 6], [5, 5], [6, 4]);
    const egg = part().circ(10, 11, 4.8, 'W').circ(13, 8.5, 2.8, 'W').circ(6.5, 13.5, 2.8, 'W').circ(12.5, 14.5, 2.6, 'W').circ(7, 8, 2, 'W');
    egg.edge('W', 'S', 'br', { against: '.' }).circ(10, 11, 2.6, 'Y').px('O', [12, 11], [12, 12], [11, 13], [10, 13], [11, 12]).px('W', [9, 10], [10, 10]);
    return s.draw(handle).draw(pan).draw(egg);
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
    const cherry = part().circ(11.5, 3.2, 1.7, 'R').outline().px('W', [11, 2]);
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

  ['macarons', () => {
    const s = scene(S, S, 'W').dots('G', 6, 6, { x0: 2, y0: 2 });
    const mac = (x, y, c, lo) => {
      const m = part().rows(x, y, ['....cccccccccc....', '..cccccccccccccc..', '.cccccccccccccccc.', 'llllllllllllllllll', '..WWWWWWWWWWWWWW..', '.cccccccccccccccc.']
        .map((r) => r.replaceAll('c', c).replaceAll('l', lo))).outline();
      return m.px('W', [x + 5, y], [x + 6, y], [x + 3, y + 1]).px(lo, [x + 16, y + 5], [x + 15, y + 5], [x + 14, y + 5], [x + 16, y + 2], [x + 15, y + 1]);
    };
    return s.draw(mac(2, 16, 'Y', 'O')).draw(mac(4, 9, 'G', 'D')).draw(mac(3, 2, 'M', 'R'));
  }],

  ['umbrella', () => {
    const s = scene(S, S, 'B').band(21, 23, 'V');
    for (const [x, y] of [[1, 2], [5, 1], [19, 1], [22, 4], [1, 14], [4, 17], [21, 15], [18, 18]]) s.px('C', [x, y], [x, y + 1]);
    s.rect(2, 22, 6, 22, 'C').rect(16, 22, 21, 22, 'C');
    const stick = part().rect(11, 2, 12, 19, 'N').arc(9.5, 19, 2, 2.4, 0, 180, 'N', 1.4).outline();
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

  ['jelly', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    s.px('W', [2, 6], [1, 7], [1, 8], [2, 9], [21, 6], [22, 7], [22, 8], [21, 9]);
    const plate = part().ell(11.5, 19.6, 11, 1.8, 'W').outline();
    plate.edge('W', 'S', 'b', { against: 'K' });
    const j = part().rows(3, 4, [
      '.......RRRR.......',
      '......RRRRRR......',
      '......RRRRRR......',
      '....RRRRRRRRRR....',
      '...RRRRRRRRRRRR...',
      '...RRRRRRRRRRRR...',
      '...RRRRRRRRRRRR...',
      '.RRRRRRRRRRRRRRRR.',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRR',
      'RR.RRRR.RR.RRRR.RR',
    ]).outline();
    j.shade('R', 'U').px('M', [10, 5], [10, 6], [7, 8], [7, 9], [4, 13], [4, 14], [4, 15], [5, 12]).px('W', [11, 4], [8, 7], [5, 13]);
    j.px('K', [9, 13], [9, 14], [14, 13], [14, 14], [10, 15], [11, 16], [12, 16], [13, 15]).px('M', [7, 15], [8, 15], [15, 15], [16, 15]);
    return s.draw(plate).draw(j);
  }],

  ['honey pot', () => {
    const s = scene(S, S, 'P').dots('W', 6, 6, { x0: 2, y0: 2 });
    const stick = part().line(12, 5, 21, 2, 'N', 1.8).outline();
    const bulb = part().rect(6, 3, 11, 7, 'Y').px('.', [6, 3], [6, 7], [11, 3], [11, 7]).outline();
    bulb.rect(7, 3, 7, 7, 'O').rect(9, 3, 9, 7, 'O').px('O', [11, 4], [11, 5], [11, 6]);
    const pot = part().ell(11, 16, 8, 5.6, 'O').rrect(5, 10, 17, 12, 1, 'O').outline();
    pot.shade('O', 'N').px('A', [5, 14], [4, 15], [4, 16], [4, 17], [6, 13], [5, 18]);
    pot.rect(5, 10, 17, 11, 'Y').rect(6, 12, 8, 13, 'Y').px('Y', [7, 14], [7, 15]).rect(11, 12, 12, 16, 'Y').px('Y', [15, 12], [16, 12], [15, 13]);
    pot.px('W', [6, 10], [7, 10], [11, 13]).px('Y', [8, 8], [8, 9], [9, 9]);
    return s.draw(stick).draw(pot).draw(bulb);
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
      'WWBWBWBWW',
      'WWBWWWBWW',
      'WWBBWBBWW',
      'WWBBBBBWW',
      'WWWWWWWWW',
      'WWWWWWWWW',
      'WWWWWWWWW',
      'WWWWWWWWW',
      '.WWWWWWW.',
    ]).outline();
    bottle.shade('W', 'S', { against: 'K' }).px('W', [6, 4], [4, 8], [5, 2], [6, 2]);
    return s.draw(straw).draw(glass).draw(bottle);
  }],

  ['sandwich', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 2, y0: 1 });
    const top = part().poly([[11.5, 3], [3, 12], [20, 12]], 'W').outline();
    top.edge('W', 'A', 'tlr', { against: 'K' });
    top.px('K', [9, 9], [9, 10], [14, 9], [14, 10], [10, 11], [11, 12], [12, 12], [13, 11]);
    const front = part().rect(3, 14, 20, 19, 'W').rect(2, 15, 21, 15, 'G').outline();
    front.rect(2, 15, 21, 15, 'G').rect(3, 16, 20, 16, 'R').rect(3, 17, 20, 17, 'Y');
    for (const x of [4, 5, 9, 10, 14, 15, 19]) front.px('G', [x, 16]);
    front.px('Y', [6, 18], [7, 18], [16, 18]).px('A', [3, 14], [20, 14], [3, 18], [3, 19], [20, 18], [20, 19]);
    return s.draw(top).draw(front);
  }],

  ['cake slice', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 2, y0: 2 });
    const plate = part().ell(11.5, 20, 10.4, 1.6, 'W').outline();
    plate.edge('W', 'S', 'b', { against: 'K' });
    const icing = part().rrect(3, 8, 19, 9, 1, 'W').circ(5.5, 7, 1.6, 'W').circ(17.5, 7, 1.6, 'W').outline();
    icing.px('S', [6, 7], [18, 7], [19, 9], [18, 9]);
    const front = part().rect(3, 11, 19, 19, 'A').outline();
    front.rect(3, 11, 19, 11, 'W').px('W', [5, 12], [9, 12], [10, 12], [14, 12], [18, 12], [18, 13]);
    front.rect(3, 15, 19, 15, 'W').rect(3, 16, 19, 16, 'M').px('S', [19, 11], [19, 15]);
    const berry = part().ell(11.5, 5.5, 2.4, 2.6, 'R').outline();
    berry.px('G', [10, 3], [11, 3], [12, 3], [13, 3], [11, 2], [12, 2]).px('M', [10, 5]);
    return s.draw(plate).draw(icing).draw(front).draw(berry);
  }],

  ['sugar bowl', () => {
    const s = scene(S, S, 'O').band(20, 23, 'A');
    s.twinkle(21, 5, 'W').twinkle(2, 4, 'W').px('W', [20, 1], [1, 9]);
    const cube = (x, y) => part().rect(x, y, x + 2, y + 2, 'W').outline().shade('W', 'S');
    for (const [x, y] of [[6, 3], [10, 3], [14, 3], [4, 7], [8, 7], [12, 7], [16, 7]]) s.draw(cube(x, y));
    const bowl = part().ell(11.5, 11, 9, 8.6, 'B').rect(0, 0, 23, 10, '.').rect(8, 20, 15, 20, 'B').rect(2, 13, 2, 14, 'B').rect(21, 13, 21, 14, 'B').outline();
    bowl.shade('B', 'V').rect(3, 11, 20, 11, 'W').px('S', [19, 11], [20, 11]);
    bowl.px('W', [6, 14], [10, 14], [14, 14], [18, 14], [8, 16], [12, 16], [16, 16], [10, 18], [14, 18]);
    return s.draw(bowl);
  }],

  ['scone', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 1 });
    const plate = part().ell(11.5, 20.4, 10.4, 1.5, 'W').outline();
    plate.edge('W', 'S', 'b', { against: 'K' });
    const sc = part().rows(2, 3, [
      '......AOOOOOOA......',
      '....AAOOOOOOOOAA....',
      '...AAAAAAAAAAAAAA...',
      '...AAAAAAAAAAAAAA...',
      '...AAAAAAAAAAAAAA...',
      '..WWWWWWWWWWWWWWWW..',
      '.WWWWWWWWWWWWWWWWWW.',
      '.WWWWWWWWWWWWWWWWWW.',
      '..WWRRWWWWRRRWWWRW..',
      '...RRRRRRRRRRRRRR...',
      '...RAARRRAAAARRAA...',
      '...AAARAAAAAARAAA...',
      '...AAAAAAAAAAAAAA...',
      '...AAAAAAAAAAAAAA...',
      '...AAAAAAAAAAAAAA...',
      '....AAAAAAAAAAAA....',
    ]).outline();
    sc.edge('A', 'O', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    sc.px('S', [7, 10], [12, 10], [17, 10], [5, 12]).px('W', [8, 4], [9, 4]);
    return s.draw(plate).draw(sc);
  }],

  ['bumblebee', () => {
    const s = scene(S, S, 'C').cloud(3, 22, 7, 'W').cloud(20, 4, 6, 'W');
    const wings = part().ell(4.5, 9.5, 3.4, 4.4, 'W').mirror(11.5).outline();
    wings.edge('W', 'S', 'br', { against: 'K' });
    const feelers = part().px('K', [9, 5], [8, 4], [8, 3], [7, 2], [6, 2], [6, 1], [7, 1]).mirror(11.5);
    const body = part().ell(11.5, 13.5, 6.6, 7.4, 'Y').outline();
    body.where((x, y) => body.get(x, y) === 'Y' && [14, 15, 18, 19].includes(Math.round(y - 1.2 * (1 - ((x - 11.5) / 6.6) ** 2))), 'K');
    body.edge('Y', 'O', 'r', { against: 'K' });
    body.px('K', [9, 9], [9, 10], [14, 9], [14, 10], [10, 11], [11, 12], [12, 12], [13, 11]).px('M', [6, 11], [7, 11], [7, 12], [17, 11], [16, 11], [16, 12]);
    body.px('W', [8, 7], [9, 7]).px('K', [11, 22], [12, 22]);
    return s.draw(wings).draw(feelers).draw(body);
  }],

  ['kettle', () => {
    const s = scene(S, S, 'S').band(21, 23, 'N');
    s.where((x, y) => y < 21 && (x % 6 === 5 || y % 6 === 2), 'W');           // wall tiles
    const steam = part().circ(3, 6.6, 1.1, 'W').circ(2.5, 3.5, 1.6, 'W').outline('C');
    const handle = part().arc(12.5, 10, 6, 7.5, 180, 360, 'N').outline();
    const spout = part().rows(2, 10, ['RR..', 'RRR.', '.RR.', '.RRR', '..RR', '..RR']).outline();
    const body = part().rows(5, 10, [
      '....RRRRRRRR....',
      '..RRRRRRRRRRRR..',
      '.RRRRRRRRRRRRRR.',
      'RRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRR',
      '.RRRRRRRRRRRRRR.',
    ]).outline();
    body.shade('R', 'U').rect(6, 19, 19, 19, 'U').glint(7, 12, 'W', 3).px('W', [6, 14], [6, 15]);
    const lid = part().rect(10, 8, 15, 9, 'R').rect(12, 6, 13, 7, 'N').outline();
    lid.px('U', [15, 9], [14, 9]);
    return s.draw(steam).draw(handle).draw(spout).draw(body).draw(lid);
  }],

  ['boiled egg', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2 });
    const soldier = part().line(19.5, 20, 20.5, 8, 'A', 2).outline();
    soldier.px('Y', [20, 8], [21, 8], [20, 9], [21, 9], [20, 10]).px('N', [21, 11], [21, 12], [21, 13], [20, 14], [20, 15], [20, 16], [20, 17], [20, 18], [20, 19]);
    const egg = part().rows(5, 3, ['..WWWWWW..', '.WWWWWWWW.', 'WWWWWWWWWW', 'WWWWWWWWWW', 'WWWWWWWWWW', 'WWWWWWWWWW', 'WWWWWWWWWW', 'WWWWWWWWWW', 'WWWWWWWWWW']).outline();
    egg.edge('W', 'A', 'r', { against: 'K' }).rect(8, 3, 11, 4, 'Y').px('W', [8, 3]).px('O', [11, 4]);
    egg.px('K', [7, 7], [7, 8], [12, 7], [12, 8], [8, 9], [9, 10], [10, 10], [11, 9]);
    const cup = part().ell(9.5, 12, 6.5, 5, 'B').rect(0, 0, 23, 11, '.').rect(8, 17, 11, 18, 'B').ell(9.5, 20, 4.6, 1.4, 'B').outline();
    cup.shade('B', 'V').swap('B', 'W', (x, y) => y === 14).swap('V', 'W', (x, y) => y === 14).px('W', [5, 12], [6, 12]);
    return s.draw(soldier).draw(egg).draw(cup);
  }],

  ['house', () => {
    const s = scene(S, S, 'C').band(20, 23, 'G');
    s.circ(3, 3, 2.5, 'Y').px('W', [19, 3], [20, 3], [20, 2], [21, 1], [22, 1], [21, 0]);
    s.circ(2, 19.5, 2.2, 'G').circ(21, 19.5, 2.2, 'G');
    const chimney = part().rect(15, 5, 17, 9, 'R').outline();
    chimney.px('U', [17, 5], [17, 6], [17, 7], [17, 8], [15, 7], [16, 7]);
    const walls = part().rect(4, 13, 19, 21, 'W').outline();
    walls.rect(10, 16, 13, 21, 'R').rect(13, 17, 13, 21, 'U').px('W', [10, 16], [13, 16]).px('Y', [12, 19]);
    walls.rect(5, 15, 7, 17, 'B').rect(16, 15, 18, 17, 'B').px('C', [5, 15], [16, 15]);
    const roof = part().poly([[11.5, 2], [2, 12], [21, 12]], 'R').outline();
    roof.shade('R', 'U').rect(11, 7, 12, 8, 'Y').px('K', [11, 6], [12, 6], [10, 7], [10, 8], [13, 7], [13, 8], [11, 9], [12, 9]);
    s.px('Y', [7, 22], [16, 23], [1, 18]).px('R', [2, 20], [22, 19], [1, 23]).px('W', [12, 23], [21, 21]);
    return s.draw(chimney).draw(walls).draw(roof);
  }],

  ['tulips', () => {
    const s = scene(S, S, 'A').dots('W', 6, 6, { x0: 2, y0: 2, y1: 18 }).band(21, 23, 'W');
    const stems = part().rect(11, 7, 12, 15, 'G').line(4, 11, 10, 15, 'G').line(19, 11, 13, 15, 'G').outline();
    const leaves = part().rows(7, 9, ['.G......G.', '.GG....GG.', '..GG..GG..', '..GG..GG..', '...G..G...']).outline();
    const head = (x, y, c, rows) => part().rows(x, y, rows.map((r) => r.replaceAll('c', c))).outline().px('W', [x + 1, y + 1]);
    const small = ['c.c.c', 'ccccc', 'ccccc', 'ccccc', '.ccc.'];
    const vase = part().rect(9, 15, 14, 16, 'W').ell(11.5, 19, 5.5, 2.8, 'W').outline();
    vase.swap('W', 'B', (x, y) => y === 18 || y === 20).px('B', [10, 15], [12, 15], [14, 15]);
    return s.draw(stems).draw(leaves).draw(head(2, 6, 'M', small)).draw(head(17, 6, 'Y', small))
      .draw(head(9, 2, 'R', ['c.cc.c', 'cccccc', 'cccccc', 'cccccc', '.cccc.'])).draw(vase);
  }],

  ['picnic basket', () => {
    const s = scene(S, S, 'C').band(19, 23, 'G').cloud(4, 5, 7, 'W').cloud(20, 9, 6, 'W');
    s.px('Y', [1, 21], [22, 20], [12, 23], [2, 23], [21, 23]).px('W', [0, 20], [23, 22]);
    const handle = part().arc(11.5, 12, 7, 9, 180, 360, 'N', 2).outline();
    handle.px('A', [6, 7], [7, 5], [9, 4], [11, 3]);
    const body = part().poly([[3, 12], [20, 12], [19, 21], [4, 21]], 'A').outline();
    body.where((x, y) => body.get(x, y) === 'A' && y >= 14 && ((y % 2 === 0 && x % 4 < 2) || (y % 2 === 1 && (x + 2) % 4 < 2)), 'N');
    body.rect(3, 12, 20, 13, 'N').px('A', [4, 12], [5, 12], [6, 12], [10, 12], [11, 12], [15, 12], [16, 12]);
    const cloth = part().poly([[7, 11], [16, 11], [16, 13], [11.5, 17], [7, 13]], 'W').outline();
    cloth.where((x, y) => cloth.get(x, y) === 'W' && (x + y) % 2 === 0, 'R');
    return s.draw(handle).draw(body).draw(cloth);
  }],

  ['cake stand', () => {
    const s = scene(S, S, 'P').band(22, 23, 'M');
    s.twinkle(3, 4, 'W').twinkle(20, 3, 'W').px('W', [2, 11], [21, 10], [5, 8], [18, 7]);
    const treat = (x, y, top, c, w = 3) => {
      const t = part().rect(x, y + 1, x + w - 1, y + 2, c).rect(x + 1, y, x + w - 2, y, top).outline();
      return t.rect(0, y + 3, 23, y + 3, '.');
    };
    const plate = (x0, x1, y) => part().rect(x0, y, x1, y, 'W').rect(x0 + 1, y + 1, x1 - 1, y + 1, 'S').outline();
    const pole = part().rect(11, 4, 12, 20, 'S').outline();
    pole.rect(11, 4, 11, 20, 'W').rows(10, 1, ['.KK.', 'KPPK', 'KSSK']);
    s.draw(pole);
    s.draw(plate(2, 21, 20)).draw(plate(5, 18, 14)).draw(plate(8, 15, 8));
    s.draw(treat(3, 17, 'W', 'N')).draw(treat(7, 17, 'R', 'M')).draw(treat(14, 17, 'W', 'Y')).draw(treat(18, 17, 'R', 'M'));
    s.draw(treat(6, 11, 'R', 'Y', 4)).draw(treat(14, 11, 'R', 'N', 4));
    s.draw(treat(8, 5, 'R', 'M', 2)).draw(treat(14, 5, 'W', 'Y', 2));
    return s;
  }],
];
