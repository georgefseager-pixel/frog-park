// Frorge, part two: a trip for two. 44 x 44. Frorge and Toadsie on holiday in
// Italy: the sights, the food and the funny moments, up to the question under
// the stars. Both of them always come from the exotic kit.
import { scene, layer } from './draw.mjs';
import { big, mid } from './exotic-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// The top half of an ellipse, sitting on row `by`.
const dome = (l, cx, by, rx, ry, c) => l.where((x, y) => y <= by && ((x - cx) / rx) ** 2 + ((y - by) / ry) ** 2 <= 1, c);

// An arm or a leg through the given points, outlined and shaded like the kit's own.
const limb = (pts, r, c, lo) => {
  const l = part();
  for (let i = 1; i < pts.length; i++) capsule(l, ...pts[i - 1], ...pts[i], r, c);
  return l.outline().edge(c, lo, 'br', { against: 'K' });
};

// A see-through layer with one of the couple on it, top left corner at (x, y).
const put = (l, x, y) => part().draw(l, x, y);

// Rubs out everything on a layer below row y (for sitting down, or standing behind something).
const cutBelow = (l, y) => l.where((xx, yy) => yy > y, '.');

// A small heart with a dark outline and a shine.
const heart = (x, y, c = 'R', lo = 'U') => part().rows(x, y, ['.cc.cc.', 'cwccccc', 'ccccccl', '.ccccl.', '..ccl..', '...l...'].map((r) => r.replace(/c/g, c).replace(/w/g, 'W').replace(/l/g, lo))).outline();

// Head and shoulders, big, with the body carried on down past the bottom of the picture.
const bust = (who, x, y, mood = 'happy') => {
  const f = big(who, { mood, arms: 'none' }), l = put(f, x, y);
  for (let yy = y + 27; yy < S; yy++) for (let xx = 0; xx < f.w; xx++) if (f.get(xx, 26) !== null) l.set(x + xx, yy, f.get(xx, 26));
  return l;
};

// A paw, seen from the front, holding on to something. (x, y) is its middle.
const paw = (x, y, c, lo, rx = 2, ry = 2) => part().rrect(x - rx, y - ry, x + rx, y + ry, 1, c).outline().edge(c, lo, 'br', { against: 'K' });

// Shuts the big eyes of a head whose top left corner is at (x, y): skin over the lenses and a sleepy lid.
const shutEyes = (l, who, x, y) => {
  const [skin, mids, cy] = who === 'toadsie' ? ['M', [9, 23], 10] : ['G', [6, 18], 9];
  for (const m of mids) {
    if (who === 'toadsie') l.rect(x + m - 1, y + 7, x + m + 1, y + 13, skin).rect(x + m - 2, y + 8, x + m + 2, y + 12, skin).rect(x + m - 3, y + 9, x + m + 3, y + 11, skin);
    else l.rect(x + m - 3, y + 8, x + m + 3, y + 10, skin).rect(x + m - 2, y + 7, x + m + 2, y + 11, skin);
    l.rows(x + m - 2, y + cy, ['K...K', '.KKK.']);
  }
  return l;
};

export const pictures = [
  ['frorge packs the suitcase', () => {
    const s = scene(S, S, 'Y').stripes('A', 8, 3, { lean: 0 });
    s.band(40, 43, 'N').band(40, 40, 'K');
    // a snorkel and a diving mask stick up out of the right end
    const snorkel = part();
    capsule(snorkel, 40, 6, 40, 27, 1, 'O');
    snorkel.outline().edge('O', 'R', 'r', { against: 'K' }).rect(39, 6, 41, 8, 'W').rect(39, 12, 41, 12, 'W');
    const mask = part().rrect(30, 16, 40, 24, 3, 'R').outline().rrect(31, 17, 39, 23, 2, 'C').rect(34, 22, 36, 24, 'R').px('W', [32, 19], [33, 18], [32, 20], [33, 19]).edge('C', 'B', 'br', { against: 'R' });
    s.draw(snorkel).draw(mask);
    // the bottom half, the clothes squeezed out of the gap, and the bulging lid
    const base = part().rrect(2, 34, 41, 41, 2, 'B').outline().shade('B', 'V', { depth: 2 });
    base.rect(9, 35, 11, 41, 'A').rect(33, 35, 35, 41, 'A').rect(9, 41, 11, 41, 'N').rect(33, 41, 35, 41, 'N').rect(33, 37, 35, 38, 'S').rect(33, 38, 35, 38, 'K');
    s.draw(base);
    const stuff = part().rrect(3, 30, 40, 34, 2, 'W').outline();
    stuff.rect(27, 30, 33, 34, 'M').rect(3, 30, 10, 34, 'M').rect(29, 30, 29, 34, 'R').rect(32, 30, 32, 34, 'R').edge('W', 'S', 'b', { against: 'K' });
    stuff.rect(26, 32, 26, 34, 'K').rect(34, 32, 34, 34, 'K');
    s.draw(stuff);
    const lid = part();
    dome(lid, 21.5, 31, 21, 6.5, 'B');
    lid.outline().shade('B', 'V').rect(9, 28, 11, 31, 'A').rect(33, 28, 35, 31, 'A').px('C', [6, 28], [7, 28], [5, 29], [4, 30]);
    s.draw(lid);
    const sock = part();
    capsule(sock, 4, 33, 4, 38, 1.7, 'W');
    capsule(sock, 4, 39, 8, 40, 1.7, 'W');
    const cloth = (x, y) => sock.get(x, y) === 'W';
    sock.outline().where((x, y) => cloth(x, y) && (y === 33 || y === 35 || y === 37 || x >= 8), 'R');
    s.draw(sock);
    s.draw(cutBelow(put(big('frorge', { mood: 'happy' }), 2, 1), 30));
    for (const x of [11, 20]) s.draw(part().rrect(x - 3, 30, x + 3, 35, 2, 'G').outline().edge('G', 'D', 'br', { against: 'K' }));
    return s;
  }],

  ['the map is upside down', () => {
    const s = scene(S, S, 'O');
    s.where((x, y) => y < 38 && y % 4 === 3 && (x + (y % 8 > 4 ? 0 : 5)) % 10 < 4, 'Y');
    s.band(38, 43, 'A').band(38, 38, 'N');
    s.draw(bust('toadsie', -5, 3, 'calm')).draw(bust('frorge', 20, 1, 'calm'));
    s.draw(part().rows(40, 1, ['.C.', 'CWC', 'CCC']).outline());
    s.rows(0, 25, ['.KKKKKK..', 'KMMMMMMK.', 'KMKMKMMRK', 'KMKMKMMRK', 'KMMMMMMRK', 'KMMMMMRK.', '.KMMMRRK.', ...new Array(12).fill('.KMMMRK..')]);
    // the map: Italy with its toe in the air
    const map = part().poly([[10, 27], [18, 25], [26, 27], [34, 25], [41, 27], [41, 43], [10, 43]], 'W').outline();
    map.poly([[12, 29], [18, 27], [26, 29], [34, 27], [39, 29], [39, 43], [12, 43]], 'C').rect(18, 27, 18, 43, 'W').rect(34, 26, 34, 43, 'W');
    const italy = part().rows(14, 30, [
      '.....................YY..',
      '.YYY............YYYYYYY..',
      '.YYYY......YYYYYYYYYYY...',
      '.YYYYYYYYYYYYYYYYYYY.....',
      '..YYYYYYYYYYYYYYYY.......',
      '...YYY.YYYYYYYYY.........',
      '.......YYYYYYYYY.........',
      '........YYYYYYYYY........',
      '.........YYYYYYYYYY......',
      '..........YYYYYYYYYYY....',
      '..........YYYYYYYYYYYYY..',
      '.........YYYYYYYYYYYYYYY.',
      '.........YYYYYYYYYYYYYYY.']).edge('Y', 'O', 'br');
    map.draw(italy).rows(25, 35, ['.RR.', 'RWRR', 'RRRR', '.RR.', '.KK.']);
    s.draw(map).draw(paw(10, 34, 'G', 'D', 1.5, 2)).draw(paw(41, 34, 'G', 'D', 1.5, 2));
    return s;
  }],

  ['two on a scooter', () => {
    const s = scene(S, S, 'C');
    s.circ(5, 6, 3.6, 'Y').cloud(35, 7, 11, 'W');
    const hills = part();
    dome(hills, 7, 40, 17, 20, 'Y');
    dome(hills, 42, 40, 18, 17, 'Y');
    s.draw(hills.edge('Y', 'O', 'r'));
    for (const [x, y, h] of [[2, 34, 14], [41, 32, 17]]) s.draw(part().ell(x, y - h / 2, 1.8, h / 2, 'D').rect(x, y - 1, x, y + 1, 'N'));
    s.band(38, 43, 'A').band(38, 38, 'N').where((x, y) => y === 42 && x % 8 < 4, 'W');
    // her scarf streams out behind
    const scarf = part();
    scarf.curve([10, 21], [5, 16], [0, 20], 'Y', 3);
    s.draw(scarf.outline().edge('Y', 'O', 'b', { against: 'K' }));
    for (const x of [10, 36]) s.draw(part().circ(x, 38, 4.5, 'K').circ(x, 38, 2.4, 'S').circ(x, 38, 1, 'W'));
    // the scooter: tail, floor, front shield, handlebar and lamp
    const sc = part();
    sc.rrect(4, 28, 21, 35, 3, 'R').rect(12, 28, 23, 35, 'R').rect(20, 34, 34, 35, 'R').poly([[33, 22], [36, 22], [38, 35], [34, 35]], 'R').outline();
    sc.shade('R', 'U').rect(7, 31, 19, 31, 'W').px('W', [6, 30]).rect(4, 31, 5, 32, 'O');
    const guard = part();
    dome(guard, 36, 36, 5.4, 4.5, 'R');
    s.draw(sc).draw(guard.outline().edge('R', 'U', 'br', { against: 'K' }).glint(33, 34));
    s.draw(part().rrect(6, 26, 31, 27, 1, 'N').rect(28, 26, 31, 27, '.').outline());
    s.draw(cutBelow(put(mid('toadsie', { mood: 'happy' }), 4, 9), 26));
    s.draw(cutBelow(put(mid('frorge', { mood: 'calm', arms: 'none' }), 20, 9), 26));
    s.rect(9, 21, 17, 22, 'Y').rect(9, 22, 17, 22, 'O').rect(8, 20, 18, 20, 'K');
    s.draw(limb([[24, 27], [29, 28], [29, 33]], 1.2, 'G', 'D')).draw(limb([[28, 23], [35, 21]], 1, 'G', 'D'));
    s.draw(part().rect(35, 19, 39, 20, 'S').rect(39, 21, 40, 23, 'Y').outline());
    s.draw(limb([[17, 24], [24, 25]], 1, 'M', 'R'));
    return s;
  }],

  ['photo at the colosseum', () => {
    const s = scene(S, S, 'B');
    s.cloud(37, 8, 11, 'W').swap('W', 'S', (x, y) => y === 8);
    // each storey bows upwards in the middle, so that the ruin looks round
    const bow = (x) => Math.round(((x - 16) / 13) ** 2 * 1.2);
    const arches = (l, y0, h, x0, x1) => {
      for (let x = x0; x + 2 <= x1; x += 6) {
        const b = bow(x + 1);
        l.rect(x, y0 + b + 1, x + 2, y0 + b + h, 'N').set(x + 1, y0 + b, 'N').rect(x, y0 + b + 1, x, y0 + b + h, 'K').set(x + 1, y0 + b, 'K');
      }
    };
    const inner = part().where((x, y) => x >= 22 && y >= 12 + bow(x) - (x % 7 < 3 ? 1 : 0), 'A').outline();
    arches(inner, 17, 6, 32, 42);
    inner.where((x, y) => y === 14 + bow(x) && inner.get(x, y) === 'A', 'N').where((x, y) => y === 25 + bow(x) && inner.get(x, y) === 'A', 'N');
    const outer = part().where((x, y) => y >= 2 + bow(x) && x <= 23 + Math.max(0, Math.floor((y - 3) / 3)) * 1.4, 'A').outline().edge('A', 'N', 'r', { against: 'K', depth: 2 });
    for (const y0 of [6, 15, 24]) outer.where((x, y) => y === y0 + bow(x) && outer.get(x, y) === 'A', 'N');
    for (let x = 2; x < 24; x += 6) outer.rect(x, 3 + bow(x), x + 1, 4 + bow(x), 'K');
    arches(outer, 8, 6, 2, 25);
    arches(outer, 17, 6, 2, 28);
    s.draw(inner).draw(outer);
    s.band(35, 43, 'Y').band(35, 35, 'K').where((x, y) => y > 36 && (x * 5 + y * 3) % 17 === 0, 'O');
    s.draw(mid('toadsie', { arms: 'up', mood: 'happy' }), 2, 24).draw(mid('frorge', { arms: 'up', mood: 'happy' }), 23, 24);
    return s;
  }],

  ['gelato on the nose', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 8 });
    s.where((x, y) => y <= 5, 'W').where((x, y) => y <= 5 && Math.floor(x / 6) % 2 === 0, 'R').where((x, y) => (y === 5 && (x % 6 === 5 || x % 6 === 0)) || y === 6, 'B');
    s.draw(bust('toadsie', 17, 2)).draw(bust('frorge', -2, 5));
    const blob = part().rows(8, 16, ['..M..', '.MMM.', 'MMMMM', 'MMMRR']).outline();
    s.draw(blob.px('W', [9, 18], [10, 17]));
    const cone = (x, y, c, lo) => {
      const l = part().poly([[x - 3.4, y + 4], [x + 3.4, y + 4], [x, y + 15]], 'O').outline();
      l.where((xx, yy) => l.get(xx, yy) === 'O' && ((xx + yy) % 3 === 0), 'N');
      const top = part().circ(x, y, 3.6, c).rect(x - 4, y + 2, x + 4, y + 3, c).px(c, [x - 3, y + 4], [x + 1, y + 4], [x + 2, y + 4]).outline().edge(c, lo, 'br', { against: 'K' }).glint(x - 2, y - 2);
      return l.draw(top);
    };
    s.draw(cone(14, 32, 'M', 'R')).draw(cone(33, 32, 'W', 'S'));
    s.draw(paw(14, 43, 'G', 'D', 3, 1.5)).draw(paw(33, 43, 'M', 'R', 3, 1.5));
    return s;
  }],

  ['propping up the leaning tower', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 10, 'W').cloud(39, 14, 9, 'W').swap('W', 'M', (x, y) => y === 9 || y === 14);
    s.band(32, 35, 'D').band(36, 43, 'A').band(36, 36, 'N');
    const church = part();
    dome(church, 40, 26, 5, 6, 'O');
    church.rect(35, 27, 43, 35, 'W').rect(39, 18, 40, 20, 'O').outline().edge('O', 'R', 'br', { against: 'K' });
    church.rect(38, 30, 41, 35, 'K').rect(35, 28, 43, 28, 'S');
    s.draw(church);
    // the tower: storeys of five rows, each pushed two pixels further over than the one below
    const tower = part();
    tower.rect(1, 36, 16, 39, 'W');
    for (let k = 0; k < 6; k++) {
      const x0 = 2 + k * 2, y0 = 31 - k * 5;
      tower.rect(x0, y0, x0 + 14, y0 + 4, 'W');
    }
    tower.rect(15, 2, 26, 5, 'W').outline();
    tower.edge('W', 'S', 'r', { against: 'K', depth: 2 });
    for (let k = 0; k < 6; k++) {
      // a ledge that bows upwards, so that the tower looks round, over a row of little arches
      const x0 = 2 + k * 2, y0 = 31 - k * 5;
      tower.rect(x0, y0 + 1, x0 + 14, y0 + 1, 'S').rect(x0 + 4, y0 + 1, x0 + 10, y0 + 1, 'W').rect(x0 + 4, y0, x0 + 10, y0, 'S');
      tower.set(x0 - 1, y0, 'W').set(x0 - 2, y0, 'K').set(x0 + 15, y0, 'S').set(x0 + 16, y0, 'K');
      for (const i of [0, 1, 2, 3]) tower.rect(x0 + 1 + i * 3, y0 + (i % 3 ? 1 : 2) + 1, x0 + 2 + i * 3, y0 + 4, i > 2 ? 'V' : 'B').rect(x0 + 1 + i * 3, y0 + (i % 3 ? 2 : 3), x0 + 1 + i * 3, y0 + 4, 'V');
    }
    for (const x of [16, 19, 22]) tower.rect(x, 3, x + 1, 5, x > 20 ? 'V' : 'B').rect(x, 3, x, 5, 'V');
    s.draw(tower);
    s.draw(mid('frorge', { arms: 'up', mood: 'happy' }), 19, 24);
    return s;
  }],

  ['a coin in the fountain', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('Y', 14, 4, { y1: 22 });
    const cx = 18, f = part();
    f.rows(cx - 5, 1, ['.......WW..', '.WWWWW.WWW.', 'WWWWWWWWW..', 'WWWWWWWW...', '.WWWWWWWW..', '..WWWW.WW..']);
    f.rect(cx - 1, 7, cx + 1, 30, 'W').rrect(cx - 7, 11, cx + 7, 13, 1, 'W').rect(cx - 4, 14, cx + 4, 14, 'W');
    f.rrect(cx - 13, 19, cx + 13, 21, 1, 'W').rect(cx - 9, 22, cx + 9, 22, 'W').rect(cx - 3, 23, cx + 3, 24, 'W');
    f.outline().shade('W', 'S', { against: 'K' }).px('K', [cx - 3, 3]);
    f.rect(cx - 6, 11, cx + 6, 11, 'C').rect(cx - 12, 19, cx + 12, 19, 'C');
    for (const [x, y0, y1] of [[cx - 8, 12, 18], [cx + 8, 12, 18], [cx - 14, 20, 30], [cx + 14, 20, 30], [cx - 7, 23, 30], [cx + 7, 23, 30]]) f.rect(x, y0, x, y1, 'C').px('W', [x, y0 + 2], [x, y0 + 5]);
    s.draw(f);
    s.draw(part().rect(0, 29, 43, 38, 'W').rect(0, 32, 43, 32, 'S').rect(0, 29, 43, 29, 'K').rect(0, 38, 43, 38, 'S'));
    s.band(39, 43, 'N').band(39, 39, 'K').where((x, y) => y === 42 && x % 6 < 3, 'A');
    s.draw(mid('toadsie', { mood: 'happy' }), 2, 24).draw(mid('frorge', { arms: 'up', mood: 'happy' }), 25, 24);
    const coin = part().circ(36.5, 10.5, 4.3, 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }).rows(35, 9, ['.OO.', 'O..O', 'O..O', '.OO.']).px('W', [33, 9], [34, 8], [35, 7], [33, 10]);
    s.draw(coin).px('Y', [40, 17], [41, 20], [41, 23]);
    return s;
  }],

  ['gondola for two', () => {
    const s = scene(S, S, 'M');
    // the houses: a yellow one and a pink one, with green shutters
    s.rect(0, 0, 20, 25, 'Y').rect(21, 0, 21, 25, 'K').rect(0, 0, 43, 1, 'R').rect(0, 2, 43, 2, 'K');
    const win = (x, y) => part().rect(x, y, x + 3, y + 5, 'B').set(x, y, '.').set(x + 3, y, '.').outline('W').rect(x - 2, y, x - 1, y + 5, 'D').rect(x + 4, y, x + 5, y + 5, 'D').rect(x - 2, y + 6, x + 5, y + 6, 'W');
    for (const x of [11, 25, 36]) s.draw(win(x, 5));
    s.band(23, 24, 'S').band(25, 25, 'K').band(26, 43, 'B');
    s.where((x, y) => y > 27 && y % 3 === 0 && (x + y * 5) % 11 < 4, 'C');
    const post = part().rect(2, 6, 4, 42, 'W').where((x, y) => x >= 2 && x <= 4 && y >= 6 && (x + y) % 6 < 3, 'R').outline();
    s.draw(post).draw(part().rrect(1, 2, 5, 5, 1, 'O').outline().px('Y', [2, 3], [3, 3], [2, 4]));
    s.draw(cutBelow(put(mid('toadsie', { mood: 'happy' }), 5, 12), 31)).draw(cutBelow(put(mid('frorge', { mood: 'happy' }), 23, 12), 31));
    const hull = part(), u = (x) => (x - 21) / 19, top = (x) => Math.round(30 - 5 * u(x) ** 2);
    hull.where((x, y) => x >= 1 && x <= 41 && y >= top(x) && y <= Math.round(38 - 10 * u(x) ** 2), 'K');
    hull.where((x, y) => x >= 3 && x <= 39 && y === top(x) + 1, 'O').where((x, y) => x >= 9 && x <= 33 && y === top(x) + 4, 'S');
    s.draw(hull);
    s.draw(part().rows(37, 12, ['.SSS.', 'SSSSS', 'SS.SS', 'SS...', 'SSSS.', 'SS...', 'SSSS.', 'SS...', 'SSSS.', 'SS...', 'SS...', 'SS...', 'SS...']).outline().px('W', [38, 12], [37, 13], [37, 14], [37, 15]));
    return s;
  }],

  ['frorge carries all the bags', () => {
    const s = scene(S, S, 'P').stripes('M', 8, 1, { lean: 0 });
    s.band(38, 43, 'A').band(38, 38, 'K').where((x, y) => y > 38 && (x + 2 * y) % 12 === 0, 'N');
    s.draw(mid('frorge', { arms: 'up', mood: 'happy' }), 14, 24);
    // a shopping bag hangs in the crook of each arm, its handles looped right over
    const bag = (x, y, c, lo) => part().rect(x, y, x + 8, y + 7, c).outline().shade(c, lo).rows(x + 2, y + 2, ['WW.WW', 'WWWWW', '.WWW.', '..W..']);
    s.draw(bag(6, 34, 'B', 'V')).draw(bag(30, 34, 'Y', 'O'));
    for (const [x, d] of [[8, 1], [36, -1]]) for (let i = 0; i < 9; i++) s.set(x + d * i, i > 1 ? 30 : 32 - i, 'K').set(x, 33 - (i % 2), 'K');
    // the strap shows where it crosses the arm
    for (const x of [15, 16, 28, 29]) s.set(x, 30, 'K').set(x, 31, x < 22 ? 'G' : 'D');
    // the heap: a suitcase, a striped hat box and a present on top, none of them straight
    const small = part().rect(21, 4, 31, 8, 'R').outline().rect(25, 4, 27, 8, 'Y').px('O', [27, 4], [27, 5], [27, 6], [27, 7], [27, 8], [31, 8], [30, 8]);
    const bow = part().rows(22, 1, ['.YY.YY.', 'YYYYYYY', '.YYYYY.']).outline();
    const hat = part().rect(13, 11, 27, 17, 'W').rect(12, 10, 28, 11, 'M').outline();
    for (const x of [13, 14, 18, 19, 23, 24]) hat.rect(x, 13, x, 17, 'B');
    hat.edge('W', 'S', 'r', { against: 'K' }).rect(13, 12, 27, 12, 'K').rect(24, 11, 28, 11, 'R');
    const caseBox = part().rrect(10, 19, 34, 26, 1, 'O').outline().edge('O', 'R', 'br', { against: 'K' });
    caseBox.rect(14, 19, 15, 26, 'N').rect(29, 19, 30, 26, 'N').rect(20, 21, 24, 21, 'K').px('K', [20, 22], [24, 22]).rect(11, 20, 12, 20, 'Y');
    s.draw(small).draw(bow).draw(hat).draw(caseBox);
    return s;
  }],

  ['asleep on the train', () => {
    const s = scene(S, S, 'R');
    const win = part().rrect(2, 1, 41, 26, 3, 'S').outline().rrect(4, 3, 39, 26, 2, 'C'), glass = part();
    glass.cloud(12, 7, 10, 'W').circ(33, 7, 2.6, 'O');
    glass.where((x, y) => y > 12 + 3 * Math.sin((x + 2) / 5), 'P').where((x, y) => y > 15 + 3 * Math.sin((x - 9) / 4.5), 'Y');
    for (const [x, y, h] of [[6, 16, 8], [18, 14, 6], [22, 13, 8]]) glass.ell(x, y - h / 2, 1.4, h / 2, 'D');
    glass.where((x, y) => win.get(x, y) !== 'C', '.');
    s.draw(win.draw(glass));
    for (const x of [1, 42]) s.rect(x, 0, x, 43, 'U');
    const t = bust('toadsie', -4, 17, 'calm'), f = bust('frorge', 20, 14, 'calm');
    s.draw(shutEyes(t, 'toadsie', -4, 17)).draw(shutEyes(f, 'frorge', 20, 14));
    // a sleepy bubble on the end of his nose
    s.draw(part().circ(35, 29, 2.6, 'C').outline().px('W', [34, 28], [35, 28], [34, 29]));
    return s;
  }],

  ['emperor frorge', () => {
    const s = scene(S, S, 'R').stripes('U', 7, 2, { lean: 0 });
    s.band(40, 43, 'V').band(40, 40, 'K');
    // the marble throne
    const back = part().rrect(6, 3, 37, 42, 5, 'S').outline();
    back.rrect(8, 5, 35, 42, 4, 'W').rrect(10, 7, 33, 42, 3, 'S');
    s.draw(back);
    for (const x of [6, 37]) s.draw(part().circ(x, 4, 2.3, 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }).px('W', [x - 1, 3]));
    for (const x of [2, 33]) s.draw(part().rrect(x, 30, x + 8, 34, 2, 'W').rect(x + 1, 34, x + 7, 42, 'W').outline().edge('W', 'S', 'br', { against: 'K' }).rect(x + 1, 35, x + 7, 35, 'S').rect(x + 4, 36, x + 4, 41, 'S'));
    const f = bust('frorge', 9, 6), toga = part();
    f.where((x, y) => y > 30 && 'GD'.includes(f.get(x, y)), 'W');
    s.draw(f);
    for (let i = 0; i < 14; i++) for (let w = 0; w < 5; w++) if (f.get(27 - i + w, 30 + i) === 'W') toga.set(27 - i + w, 30 + i, w === 4 ? 'V' : 'P');
    s.draw(toga);
    // the wreath, over the brow
    const wreath = part().rows(10, 4, ['......YY', '....YYYO', '..YYYOYY', '.YYOYYO.', 'YYOYO...', 'YOYY....']);
    const other = wreath.clone().mirror(21);
    s.draw(other.where((x, y) => x < 21, '.').draw(wreath).outline());
    const grapes = part().rows(1, 19, [
      '...GG.GG.',
      '..GGGGG..',
      '.PP.PP.PP',
      'PWPVPWPVP',
      'PPVVPPVVV',
      '.PP.PP.PV',
      '.WPVPWPV.',
      '.PPVPPVV.',
      '..PP.PP..',
      '..WPVPV..',
      '..PPVVV..',
      '...PP....',
      '...PV....']).outline();
    s.draw(limb([[14, 33], [9, 30], [6, 20]], 1.6, 'G', 'D')).draw(grapes);
    return s;
  }],

  ['spaghetti for two', () => {
    const s = scene(S, S, 'A');
    s.where((x, y) => y < 34 && y % 5 === 4 && (x + (y % 10 > 5 ? 0 : 6)) % 12 < 5, 'O');
    s.checker(34, 43, 4, 'R', 'W').band(33, 33, 'K');
    s.draw(put(mid('toadsie', { mood: 'happy', arms: 'none' }), 2, 6)).draw(put(mid('frorge', { mood: 'happy', arms: 'none' }), 26, 6));
    s.px('R', [5, 16], [6, 16], [28, 16], [29, 16], [35, 15], [36, 15], [28, 15]);
    const fork = (x, y) => part().rows(x - 1, y, ['.S.S.', '.S.S.', 'YYYYY', 'OYYYO', 'YOOOY', '.YYY.', '..S..', '..S..', '..S..', '..S..', '..S..']).outline().px('W', [x, y], [x, y + 1], [x, y + 2]);
    s.draw(fork(22, 1)).draw(fork(40, 1));
    s.draw(limb([[18, 21], [23, 13]], 1.1, 'M', 'R')).draw(limb([[35, 21], [41, 13]], 1.1, 'G', 'D'));
    const pasta = part();
    dome(pasta, 21.5, 26, 18, 9, 'Y');
    pasta.outline();
    pasta.where((x, y) => pasta.get(x, y) === 'Y' && (((y + Math.round(1.6 * Math.sin(x / 2.1))) % 3) + 3) % 3 === 0, 'O');
    const sauce = part();
    dome(sauce, 21.5, 21, 9, 4, 'R');
    sauce.rows(13, 21, ['RRRR.RRRRR.RRRRRR', '.RR...RRR...RRR..']).outline('U');
    for (const x of [18, 24]) sauce.circ(x, 18.5, 2.3, 'N').px('A', [x - 1, 18]);
    s.draw(pasta).draw(sauce);
    const bowl = part().where((x, y) => y >= 27 && y <= 40 && Math.abs(x - 21.5) <= 20 - (y - 27) ** 2 / 17, 'B').rect(13, 41, 30, 41, 'B').outline();
    bowl.shade('B', 'V', { depth: 2 }).rect(2, 27, 41, 27, 'W').where((x, y) => bowl.get(x, y) === 'B' && y >= 30 && y <= 32 && (x + (y === 31 ? 0 : 2)) % 4 < 2, 'W');
    // a few strands have slid over the rim
    for (const [x, n] of [[8, 5], [11, 3], [33, 4]]) bowl.rect(x, 26, x + 1, 27 + n, 'Y').rect(x + 1, 27, x + 1, 27 + n, 'O').rect(x - 1, 28, x - 1, 27 + n, 'K').rect(x + 2, 28, x + 2, 27 + n, 'K').rect(x, 28 + n, x + 1, 28 + n, 'K');
    s.draw(bowl);
    return s;
  }],

  ['sunset on the steps', () => {
    const s = scene(S, S, 'O');
    s.circ(21.5, 14, 13, 'Y').rect(0, 6, 8, 7, 'M').rect(3, 8, 11, 8, 'M').rect(33, 11, 43, 12, 'M').rect(30, 13, 38, 13, 'M').rect(34, 3, 40, 3, 'M');
    // the town against the sun: a great dome between a bell tower and the rooftops
    const town = part();
    dome(town, 21.5, 20, 6.4, 7, 'P');
    town.rect(21, 9, 22, 13, 'P').rect(15, 21, 28, 24, 'P').rect(13, 25, 30, 40, 'P').rect(0, 24, 12, 40, 'P').rect(31, 22, 43, 40, 'P');
    town.rect(3, 14, 7, 24, 'P').poly([[2, 14], [8, 14], [5, 9]], 'P');
    dome(town, 40, 21, 3.6, 5, 'P');
    town.rect(40, 14, 40, 17, 'P').shade('P', 'V');
    s.draw(town).px('Y', [5, 16], [5, 17], [18, 23], [21, 23], [22, 23], [25, 23], [1, 28], [1, 29], [42, 25], [42, 26], [21, 29], [21, 30]);
    s.band(39, 43, 'S').band(39, 39, 'K').band(40, 40, 'W').band(43, 43, 'K');
    // both of them from behind: his head and quiff, her bob, and his arm round her
    const him = part().rrect(25, 30, 37, 41, 4, 'G').outline().edge('G', 'D', 'br', { against: 'K' });
    const head = part().ell(31, 27, 8.6, 6, 'G').circ(25.5, 22.5, 2.6, 'G').circ(36.5, 22.5, 2.6, 'G').outline().edge('G', 'D', 'br', { against: 'K' });
    head.rows(23, 24, ['KK.', '.KK']).rows(37, 24, ['.KK', 'KK.']);
    const quiff = part().ell(31, 23, 4.6, 4.4, 'N').ell(32, 19, 3.4, 2.2, 'N').outline().px('O', [30, 20], [31, 19], [29, 22], [30, 21], [33, 21], [34, 20], [32, 24], [33, 23], [29, 25], [30, 24]);
    const her = part().rrect(6, 30, 18, 41, 4, 'M').outline().edge('M', 'R', 'br', { against: 'K' });
    const bob = part().ell(12, 24, 7.4, 6.6, 'U').poly([[4.6, 24], [19.4, 24], [21, 31], [3, 31]], 'U').circ(4, 30.4, 2.4, 'U').circ(9.4, 31.4, 2.6, 'U').circ(14.6, 31.4, 2.6, 'U').circ(20, 30.4, 2.4, 'U').outline();
    // the shine across the crown, and the wavy locks at the ends
    bob.px('R', [6, 23], [7, 22], [8, 21], [9, 21], [11, 20], [12, 20], [13, 20], [15, 21], [16, 21], [17, 22], [5, 27], [5, 28], [10, 27], [10, 28], [15, 27], [15, 28], [19, 26], [19, 27]);
    bob.px('K', [7, 33], [7, 32], [7, 31], [6, 30], [6, 29], [12, 33], [12, 32], [12, 31], [11, 30], [11, 29], [17, 33], [17, 32], [17, 31], [16, 30], [16, 29]);
    s.draw(him).draw(her).draw(limb([[27, 36], [18, 37], [9, 36]], 1.4, 'G', 'D')).draw(head).draw(quiff).draw(bob);
    return s;
  }],

  ['frorge has a question', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('Y', 14, 9, { y1: 24 }).circ(22.5, 12, 10, 'Y').circ(22.5, 12, 8.6, 'W');
    // a string of lamps, and the terrace wall
    for (const [x0, x1] of [[0, 12], [33, 43]]) s.curve([x0, 2], [(x0 + x1) / 2, 7], [x1, 3], 'K', 1);
    for (const [x, y] of [[2, 4], [7, 5], [36, 4], [41, 4]]) s.rect(x, y, x + 1, y + 2, 'O').set(x, y, 'Y');
    s.band(27, 27, 'K').band(28, 29, 'W').band(30, 36, 'S');
    for (let x = 2; x < S; x += 5) s.rect(x, 31, x + 2, 36, 'V');
    s.band(37, 37, 'K').band(38, 43, 'A').where((x, y) => y > 38 && (x + 2 * y) % 12 === 0, 'N');
    const love = part().heart(22.5, 5, 11, 'R').outline().edge('R', 'U', 'br', { against: 'K' }).px('W', [19, 7], [20, 6], [19, 8]);
    s.draw(love).draw(mid('toadsie', { arms: 'up', mood: 'happy' }), 0, 23);
    s.draw(mid('frorge', { arms: 'none', mood: 'happy' }), 31, 23);
    const box = part().rows(19, 21, [
      '..RRRRRRR..',
      '.RRUUUUURR.',
      '.RUUCCCUUR.',
      '.RUCCWCCUR.',
      '.RUUCCCUUR.',
      '.RUUUCUUUR.',
      '.RUUYYYUUR.',
      '.RUYOUOYUR.',
      '.RUYUUUYUR.',
      'KKKYKKKYKKK',
      'RWWYWWWYWWR',
      'RRRRRRRRRRR',
      'RRRRRYRRRRR',
      'RRRRRRRRRRR']).outline().px('U', [29, 31], [29, 32], [29, 33], [29, 34], [28, 34], [27, 34], [26, 34], [25, 34], [24, 34], [23, 34], [22, 34], [21, 34], [20, 34]);
    s.draw(limb([[34, 38], [30, 38], [25, 36]], 1.3, 'G', 'D')).draw(box);
    return s.twinkle(32, 21, 'W', 1).twinkle(16, 20, 'W', 1);
  }],

  ['frorge loves toadsie', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 24, x - 21.5) / Math.PI + 1) * 180) / 15) % 2 === 0, 'O');
    s.draw(part().circ(11.5, 12, 10.6, 'M').circ(31.5, 12, 10.6, 'M').poly([[2, 17], [41, 17], [21.5, 38]], 'M').outline());
    s.draw(heart(4, 4)).draw(heart(33, 4)).draw(heart(0, 25)).draw(heart(37, 25)).draw(heart(4, 36)).draw(heart(33, 36));
    return s.draw(big('frorge', { arms: 'up', mood: 'happy' }), 6, 8);
  }],
];
