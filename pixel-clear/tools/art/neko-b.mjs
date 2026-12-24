// Neko (Life in the Corner), second half: Good places to hide. 36 x 36.
// The kit's Neko is used unaltered wherever she is seen; elsewhere there is
// only a paw, a tail or a pair of eyes. Each hiding place has its own room.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './corner-kit.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Floorboards from row y0 down: seams every `h` rows, with staggered joints.
const boards = (s, y0, c, seam, h = 3) => {
  s.band(y0, S - 1, c);
  for (let y = y0 + h - 1, i = 0; y < S; y += h, i++) {
    s.band(y, y, seam);
    for (let x = i % 2 ? 6 : 14; x < S; x += 16) s.rect(x, y - h + 1, x, y, seam);
  }
  return s;
};

// A pair of round eyes looking out of the dark.
const eyes = (l, x, y, gap, c = 'W') => {
  for (const ex of [x, x + gap]) l.rows(ex, y, ['.CC.', 'CKKC', 'CKKC', '.CC.'].map((r) => r.replaceAll('C', c)));
  return l;
};

export const pictures = [
  ['laundry pile with eyes', () => {
    const s = scene(S, S, 'Y').where((x) => x % 6 < 1, 'W');
    s.band(28, 28, 'K').band(29, 35, 'N').rect(0, 32, 35, 32, 'K');
    // on top: a striped jumper, one sleeve flopping down the side
    const jumper = part().ell(18, 10.5, 9.5, 7, 'R');
    capsule(jumper, 24, 9, 31, 16, 2.6, 'R');
    jumper.outline().shade('R', 'U', { depth: 2, against: 'K' }).where((x, y) => (y === 8 || y === 11) && jumper.get(x, y) === 'R' && x < 25, 'W');
    jumper.line(29, 18, 33, 14, 'W').rect(15, 3, 21, 4, 'K').rect(16, 4, 20, 4, 'U');
    const shirt = part().ell(27.5, 22, 6.3, 7, 'W').outline().shade('W', 'S', { depth: 2, against: 'K' });
    shirt.line(25, 18, 29, 21, 'S').line(25, 21, 28, 23, 'S');
    const spotty = part().ell(8.5, 19, 7, 7.5, 'C').outline().shade('C', 'B', { depth: 2, against: 'K' });
    for (const [x, y] of [[6, 14], [10, 15], [4, 18], [8, 19], [5, 23], [9, 23]]) spotty.rect(x, y, x + 1, y, 'W');
    const hole = part().ell(18, 19.5, 7, 5.5, 'K');
    for (const x of [14, 19]) hole.rows(x, 17, ['.WW.', 'WKKW', 'WKKW', 'WWWW', '.WW.']);
    // in front: a T-shirt, spread out flat
    const tee = part().poly([[7, 24], [18, 24], [24, 28], [22, 31], [19, 30], [19, 33], [6, 33], [6, 30], [3, 31], [1, 28]], 'P').outline();
    tee.shade('P', 'V', { depth: 1, against: 'K' }).rect(9, 23, 16, 24, 'K').rect(10, 25, 15, 25, 'K').rect(10, 24, 15, 24, 'V').rect(6, 30, 6, 31, 'V').rect(19, 28, 19, 30, 'V');
    tee.heart(12.5, 27, 5, 'M');
    const sock = part();
    capsule(sock, 28, 23, 28, 30, 2.6, 'M'); capsule(sock, 28, 31, 32, 31, 2.6, 'M');
    sock.outline().shade('M', 'U', { against: 'K' }).rect(26, 21, 30, 22, 'W').rect(26, 25, 30, 25, 'W').px('W', [33, 30], [33, 31], [34, 31], [33, 32]);
    return s.draw(jumper).draw(shirt).draw(spotty).draw(hole).draw(tee).draw(sock);
  }],

  ['neko in the bread bin', () => {
    const s = scene(S, S, 'M');
    s.where((x, y) => x % 8 === 3 || y % 8 === 3, 'W');
    s.band(30, 30, 'K').band(31, 35, 'S').band(31, 31, 'W');
    const bin = part().rrect(1, 4, 34, 31, 6, 'N').rect(1, 14, 34, 32, 'N').outline();
    bin.rrect(4, 8, 31, 31, 4, 'K').rrect(5, 9, 30, 31, 3, 'U');
    bin.edge('N', 'A', 'tl', { against: '.' });
    bin.rect(6, 5, 29, 5, 'A').px('A', [4, 6], [5, 6], [3, 7], [2, 8]).rect(1, 9, 1, 31, 'A');
    // the lid is rolled up out of the way: a little brass knob
    bin.rows(15, 2, ['.KKKK.', 'KYYYOK', 'KYYOOK', '.KKKK.']);
    s.draw(bin);
    const long = part(); capsule(long, 29, 13, 26, 27, 2.8, 'O');
    long.outline().shade('O', 'N', { against: 'K' }).line(27, 13, 29, 14, 'A').line(26, 17, 29, 18, 'A').line(26, 21, 28, 22, 'A');
    s.draw(long);
    stand(s, mid('neko'), 17, 29);
    const loaf = part().ell(7.5, 23, 4, 5, 'O').rect(4, 23, 11, 28, 'O').outline().shade('O', 'N', { against: 'K' });
    loaf.line(5, 20, 7, 21, 'A').line(5, 23, 8, 24, 'A').line(5, 26, 8, 27, 'A');
    s.draw(loaf);
    const lip = part().rect(1, 28, 34, 32, 'N').outline().rect(1, 28, 34, 28, 'A').rect(3, 31, 13, 31, 'K').rect(20, 31, 29, 31, 'K');
    return s.draw(lip);
  }],

  ['cat flap', () => {
    const s = scene(S, S, 'B');
    s.rect(0, 0, 1, 35, 'W').rect(2, 0, 2, 35, 'S').rect(3, 0, 3, 35, 'K').rect(33, 0, 34, 35, 'W').rect(35, 0, 35, 35, 'S').rect(32, 0, 32, 35, 'K');
    s.rect(4, 0, 4, 30, 'C').rect(31, 0, 31, 30, 'V');
    s.rect(7, 0, 22, 4, 'V').rect(8, 0, 21, 3, 'B').rect(21, 0, 21, 3, 'C').rect(8, 3, 21, 3, 'C');
    const knob = part().circ(27.5, 2.5, 2.2, 'Y').outline().shade('Y', 'O', { against: 'K' }).px('W', [27, 1]);
    const frame = part().rrect(6, 8, 29, 30, 2, 'W').outline().shade('W', 'S', { against: 'K', depth: 2 });
    frame.rect(9, 11, 26, 28, 'K');
    s.draw(knob).draw(frame);
    s.band(30, 30, 'K').band(31, 35, 'G').where((x, y) => y > 30 && x % 4 === 1, 'D').band(35, 35, 'D');
    // two eyes in the dark behind
    s.rows(10, 21, ['.YY..YY.', 'YYKYYYKY', 'YYKYYYKY', '.YY..YY.'].map((l) => `${l.slice(0, 4)}.${l.slice(4)}`));
    // a hopeful paw feels its way out on to the mat
    const paw = part(); capsule(paw, 24, 20, 21, 29, 3, 'W'); paw.ell(20, 30, 4.8, 3.2, 'W').outline().shade('W', 'S', { against: 'K' });
    paw.px('K', [18, 31], [18, 32], [21, 31], [21, 32]);
    // the flap swings up towards us
    const flap = part().poly([[9, 11], [26, 11], [29, 18], [6, 18]], 'C').outline();
    flap.rect(7, 17, 28, 18, 'S').edge('C', 'B', 'r', { against: 'K' }).line(11, 15, 13, 13, 'W').line(13, 15, 15, 13, 'W').rect(9, 11, 26, 11, 'S');
    return s.draw(paw).draw(flap);
  }],

  ['bell on a red collar', () => {
    const s = scene(S, S, 'V').stripes('B', 9, 2);
    // the collar is a loop: its far side shows above, its near side holds the bell
    const ring = (x, y, rx, ry) => ((x - 17.5) / rx) ** 2 + ((y - 7) / ry) ** 2 <= 1;
    const collar = part().where((x, y) => ring(x, y, 16.5, 7) || ring(x, y - 3, 16.5, 7), 'R').outline();
    collar.shade('R', 'U', { against: 'K' });
    collar.where((x, y) => ring(x, y, 15, 5), 'K').where((x, y) => ring(x, y, 14.2, 4.2), 'U').where((x, y) => ring(x, y - 3, 14.2, 4.2) && ring(x, y, 14.2, 4.2), 'V');
    for (const [x, y] of [[3, 11], [6, 13], [29, 13], [32, 11]]) collar.rect(x, y, x, y + 1, 'Y');
    s.draw(collar);
    const bell = part().circ(17.5, 24, 9.6, 'Y').outline();
    crescent(bell, 'Y', 'O', 17.5, 24, 9.8, 9.8, 3);
    bell.rect(8, 23, 27, 23, 'K').rect(8, 26, 27, 26, 'K').swap('Y', 'W', (x, y) => y === 24 && x < 14);
    bell.circ(17.5, 29, 1.6, 'K').rect(17, 29, 18, 33, 'K').rect(11, 18, 13, 19, 'W').px('W', [10, 20], [10, 21], [11, 20], [14, 17]);
    s.draw(bell);
    const bow = part().poly([[17, 13], [9, 8], [9, 18]], 'M').poly([[18, 13], [26, 8], [26, 18]], 'M').outline();
    bow.shade('M', 'U', { against: 'K' }).line(12, 12, 15, 13, 'U').line(20, 13, 23, 12, 'U').px('W', [10, 10], [11, 10], [10, 11], [22, 11]);
    const knot = part().rrect(16, 10, 19, 16, 1, 'M').outline().shade('M', 'U', { against: 'K' }).px('W', [16, 11], [17, 11]);
    return s.draw(bow).draw(knot).twinkle(3, 23, 'W').twinkle(32, 30, 'W').px('W', [32, 20], [4, 32]);
  }],

  ['neko in a drawer', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 0, y0: 1 });
    const chest = part().rect(1, 3, 34, 4, 'A').rect(3, 5, 32, 35, 'N').outline();
    chest.rect(3, 5, 32, 5, 'K').rect(5, 7, 30, 13, 'K').rect(6, 8, 29, 12, 'N').rect(6, 8, 29, 8, 'A').rect(3, 6, 3, 34, 'A');
    // the open drawer, seen a little from above
    chest.poly([[5, 16], [30, 16], [33, 25], [2, 25]], 'K');
    chest.rows(7, 9, ['KKK', 'YYO', 'KKK']).rows(26, 9, ['KKK', 'YYO', 'KKK']);
    s.draw(chest);
    const front = part().rect(1, 25, 34, 33, 'N').outline().rect(1, 25, 34, 25, 'A').rect(1, 25, 1, 33, 'A').rect(4, 28, 31, 28, 'K').rect(4, 28, 4, 32, 'K');
    front.rows(15, 29, ['.KKKK.', 'KYYYOK', 'KYYOOK', '.KKKK.']);
    s.draw(front);
    // jumpers, one of them trailing a sleeve over the edge
    const pile = (x0, x1, y0, c, lo) => { const l = part().rrect(x0, y0, x1, y0 + 3, 1, c).outline(); if (lo) l.shade(c, lo, { against: 'K' }); s.draw(l); };
    const right = part().rrect(24, 17, 31, 23, 2, 'R'); capsule(right, 30, 20, 30, 28, 2, 'R');
    right.outline().shade('R', 'U', { against: 'K' });
    right.draw(part().rect(28, 28, 32, 30, 'W').outline().shade('W', 'S', { against: 'K' }));
    s.draw(right);
    pile(3, 10, 20, 'M'); pile(4, 10, 16, 'O');
    s.rect(5, 22, 8, 22, 'W').rect(6, 18, 8, 18, 'Y');
    const neko = mid('neko', { mood: 'asleep' }), rim = part().draw(front);
    stand(s, neko, 18, 26);
    // the rim of the drawer goes in front of her
    for (let x = 10; x <= 27; x++) { s.set(x, 24, 'K'); s.set(x, 25, rim.get(x, 25)); s.set(x, 26, rim.get(x, 26)); }
    return s;
  }],

  ['sunny patch on the floor', () => {
    const s = boards(scene(S, S, 'U'), 0, 'U', 'K', 5);
    // window light, slanting over the boards, with the shadow of the frame in it
    const lit = (x, y) => { const u = x - (34 - y) * 0.2; return y >= 1 && y <= 34 && u >= 0.5 && u <= 28.5 && !(u > 13.5 && u < 15.6) && y !== 8 && y !== 9; };
    s.swap('U', 'Y', lit).swap('K', 'O', lit);
    const cat = part().ell(18.5, 23, 11.6, 8.5, 'W').outline();
    crescent(cat, 'W', 'S', 18.5, 23, 12, 9, 2);
    cat.where((x, y) => cat.get(x, y) !== null && cat.get(x, y) !== 'K' && ((x - 22) / 6) ** 2 + ((y - 15.5) / 4) ** 2 <= 1, 'N');
    // the tail comes round the front to meet the nose
    const tail = part().curve([28.5, 24], [26, 33.5], [13, 30], 'N', 3.8).outline();
    const head = part().poly([[4, 18], [5, 11], [10, 15]], 'W').poly([[13, 15], [18, 11], [18, 19]], 'N').ell(11, 21, 7.6, 6.4, 'W').outline();
    head.where((x, y) => head.get(x, y) === 'W' && ((x - 16) / 4) ** 2 + ((y - 16.5) / 3.6) ** 2 <= 1, 'N').shade('W', 'S', { sides: 'b', against: 'K' });
    head.px('M', [6, 14], [6, 15], [7, 15], [16, 14], [16, 15], [15, 15]);
    head.px('K', [6, 21], [7, 22], [8, 21], [13, 21], [14, 22], [15, 21], [10, 24], [11, 24]).px('M', [10, 23], [11, 23], [5, 23], [4, 23], [16, 23], [17, 23]);
    s.draw(cat).draw(tail);
    s.draw(head, 1, 1);
    return s.px('W', [27, 5], [29, 11], [12, 4], [31, 3], [21, 6], [14, 11], [9, 6]);
  }],

  ['suitcase full of cat', () => {
    const s = scene(S, S, 'G');
    s.band(32, 32, 'K').band(33, 35, 'O');
    const lid = part().rrect(1, 1, 34, 28, 3, 'B').outline().edge('B', 'C', 'tl', { against: 'K' });
    lid.rrect(3, 3, 32, 28, 2, 'K').rrect(4, 4, 31, 28, 1, 'Y').where((x, y) => lid.get(x, y) === 'Y' && x % 5 === 0, 'O');
    s.draw(lid);
    stand(s, big('neko', { mood: 'happy', arms: 'none' }), 17, 31);
    const base = part().rrect(1, 27, 34, 33, 2, 'B').outline().shade('B', 'V', { against: 'K', depth: 2 }).rect(2, 27, 33, 27, 'C');
    base.rows(7, 26, ['KKKK', 'KYOK', 'KYOK', 'KKKK']).rows(27, 26, ['KKKK', 'KYOK', 'KYOK', 'KKKK']).rows(12, 29, ['KKKKKKKKKK', 'KOOOOOOOOK', 'KOKKKKKKOK', '.K......K.']);
    base.rows(27, 30, ['.R.R.', 'RRRRR', '.RRR.', '..R..']);
    // paws hooked over the edge
    const paws = part().rrect(3, 24, 6, 28, 1, 'W').rrect(22, 24, 25, 28, 1, 'W').outline().shade('W', 'S', { against: 'K' });
    return s.draw(base).draw(paws);
  }],

  ['tin of sardines', () => {
    const s = scene(S, S, 'M');
    s.where((x, y) => (x % 8 < 4) !== (y % 8 < 4), 'W');
    const tin = part().rrect(1, 9, 34, 34, 7, 'S').outline().shade('S', 'V', { against: 'K', depth: 2 });
    tin.rect(2, 16, 2, 27, 'W').rrect(4, 10, 31, 31, 5, 'K').rrect(5, 11, 30, 30, 4, 'O').rrect(6, 13, 30, 30, 4, 'Y');
    s.draw(tin);
    // three of them, heads at the top, tucked in side by side
    for (const x of [10, 18, 26]) {
      const f = part().ell(x, 19.5, 3.4, 6.6, 'C').rows(x - 3, 25, ['..CCC..', '.CCCCC.', 'CCCCCCC', 'CC...CC']).outline();
      f.shade('C', 'B', { sides: 'r', depth: 2, against: 'K' }).rect(x - 2, 19, x + 2, 19, 'B').rect(x - 1, 15, x + 1, 17, 'W').rect(x, 16, x, 17, 'K').rect(x - 2, 21, x - 2, 23, 'W');
      s.draw(f);
    }
    // the lid, rolled up over the top end by its key
    const roll = part().rrect(2, 5, 29, 10, 2, 'S').circ(29.5, 7.5, 3.6, 'S').outline();
    roll.rect(4, 6, 25, 6, 'W').rect(3, 9, 25, 10, 'V').rect(26, 5, 26, 10, 'K').rows(27, 5, ['.WWWK.', 'WKKKSK', 'WKSKSK', 'WKSSSK', '.SKKK.']);
    const key = part().rrect(8, 1, 15, 4, 1, 'Y').rect(11, 5, 12, 7, 'Y').rect(10, 2, 13, 2, '.').outline().px('O', [15, 3], [15, 2], [14, 4], [13, 4], [12, 6], [12, 7]);
    return s.draw(roll).draw(key);
  }],

  ['neko up on the wardrobe', () => {
    const s = scene(S, S, 'P').where((x, y) => (x + (y % 12 < 6 ? 0 : 4)) % 8 === 2 && y % 6 === 2, 'M');
    const robe = part().rect(2, 20, 33, 22, 'A').rect(4, 23, 31, 35, 'N').outline();
    robe.shade('A', 'O', { sides: 'b' }).rect(4, 23, 31, 23, 'K').rect(4, 24, 4, 35, 'A').rect(17, 24, 18, 35, 'K');
    for (const x of [6, 20]) robe.rect(x, 26, x + 9, 35, 'K').rect(x + 1, 27, x + 8, 35, 'N').rect(x + 1, 27, x + 8, 27, 'A').rect(x + 1, 27, x + 1, 35, 'A');
    robe.rows(14, 29, ['KKK', 'KYK', 'KYK', 'KOK', 'KKK']).rows(19, 29, ['KKK', 'KYK', 'KYK', 'KOK', 'KKK']);
    s.draw(robe);
    const hat = part().rect(2, 11, 10, 18, 'C').rect(1, 8, 11, 10, 'C').outline().shade('C', 'S', { against: 'K' }).rect(2, 11, 10, 11, 'K').rect(6, 8, 6, 10, 'W').rect(6, 12, 6, 18, 'W');
    const box = part().rect(26, 12, 33, 18, 'O').rect(27, 6, 33, 10, 'R').outline().shade('R', 'U', { against: 'K' }).rect(29, 12, 30, 14, 'Y').rect(28, 8, 31, 8, 'W');
    s.draw(hat).draw(box);
    return stand(s, mid('neko', { mood: 'sad' }), 18, 19);
  }],

  ['knocked-over vase', () => {
    const s = boards(scene(S, S, 'G'), 18, 'A', 'N', 5);
    s.band(15, 16, 'W').band(17, 17, 'K').band(14, 14, 'D').where((x, y) => y < 14 && x % 6 === 2, 'D');
    // somebody is just leaving
    const tail = part().curve([36, 15], [24, 15], [28, 3], 'N', 4.6).outline();
    s.draw(tail);
    const pool = part().ell(12, 29, 11, 4.5, 'C').ell(21, 31, 8, 3, 'C').ell(5, 25, 3.5, 2, 'C').outline('B').rect(6, 27, 11, 27, 'W').rect(17, 31, 20, 31, 'W');
    s.draw(pool);
    const flower = (x, y, x1, y1, c, mid) => {
      const f = part().line(x1, y1, x, y, 'D', 1);
      s.draw(f);
      const h = part().circ(x, y - 2, 1.6, c).circ(x, y + 2, 1.6, c).circ(x - 2, y, 1.6, c).circ(x + 2, y, 1.6, c).rect(x - 1, y - 1, x + 1, y + 1, c).outline().rect(x, y, x + 1, y + 1, mid);
      s.draw(h);
    };
    flower(7, 20, 16, 22, 'R', 'Y'); flower(5, 29, 16, 24, 'Y', 'R'); flower(15, 31, 17, 26, 'R', 'Y');
    const vase = part().ell(26, 23.5, 7, 6, 'B').poly([[14, 21], [22, 20], [22, 27], [14, 26]], 'B').rect(13, 20, 14, 27, 'B').rect(32, 20, 33, 27, 'B').outline();
    vase.shade('B', 'V', { against: 'K', depth: 2 }).rect(21, 20, 21, 27, 'W').rect(29, 19, 29, 28, 'W').px('W', [17, 21], [18, 21], [19, 21]).rows(24, 22, ['.W.', 'WWW', '.W.']).rect(13, 21, 13, 26, 'K');
    return s.draw(vase);
  }],

  ['igloo cat bed', () => {
    const s = scene(S, S, 'V');
    // a night window, and a round rug
    const win = part().rect(24, 1, 33, 10, 'B').outline('W');
    s.draw(win).rows(28, 3, ['.YY.', 'YY..', 'YY..', 'YYYY', '.YY.']).px('Y', [32, 2], [33, 8], [31, 10]);
    s.where((x, y) => y < 28 && x < 22 && x % 7 === 3 && y % 7 === 3, 'P');
    s.band(29, 29, 'K').band(30, 35, 'N');
    const bed = part().ell(17.5, 21, 15.6, 16.5, 'M').rect(0, 30, 35, 35, '.').rrect(1, 27, 34, 33, 3, 'M').outline();
    crescent(bed, 'M', 'P', 17.5, 21, 16.5, 17.5, 3);
    // quilted seams running up to a bobble
    bed.curve([17, 5], [6, 10], [4, 26], 'P').curve([18, 5], [29, 10], [31, 26], 'P').line(1, 28, 34, 28, 'K');
    bed.rrect(1, 29, 34, 33, 2, 'A').shade('A', 'N', { sides: 'br', against: 'K' });
    const lip = part().ell(17.5, 21.5, 11, 9.8, 'W').rect(0, 30, 35, 35, '.').outline().shade('W', 'S', { against: 'K', depth: 2 });
    lip.ell(17.5, 22, 8.8, 8, 'K').rect(0, 30, 35, 35, '.');
    lip.rows(11, 20, ['.YYY.', 'YYKYY', 'YYKYY', 'YYKYY', '.YYY.']).rows(20, 20, ['.YYY.', 'YYKYY', 'YYKYY', 'YYKYY', '.YYY.']);
    const bob = part().circ(17.5, 3.5, 2.6, 'W').outline().shade('W', 'S', { against: 'K' });
    const cushion = part().rrect(6, 28, 29, 32, 2, 'A').outline().shade('A', 'N', { against: 'K' });
    bed.px('W', [9, 10], [10, 9], [8, 11], [11, 8]);
    return s.draw(bed).draw(lip).draw(cushion).draw(bob);
  }],

  ['kotatsu', () => {
    const s = scene(S, S, 'A');
    // paper window with snow falling behind, straw mats below
    const win = part().rect(5, 1, 30, 11, 'C').outline('N');
    s.draw(win).rect(13, 0, 13, 12, 'N').rect(22, 0, 22, 12, 'N').rect(4, 6, 31, 6, 'N').px('W', [7, 3], [10, 4], [16, 2], [25, 3], [28, 4], [8, 9], [26, 8], [29, 10], [6, 5], [27, 1]);
    s.band(22, 22, 'N').band(23, 35, 'G').where((x, y) => y > 22 && y % 4 === 2, 'D').rect(9, 23, 9, 35, 'D');
    const quilt = part().poly([[4, 15], [31, 15], [34, 25], [34, 29], [1, 29], [1, 25]], 'R').outline();
    const on = (x, y) => quilt.get(x, y) === 'R';
    quilt.where((x, y) => on(x, y) && ((x + y) % 8 === 1 || (x - y + 80) % 8 === 2), 'M').where((x, y) => 'RM'.includes(quilt.get(x, y) || '.') && y >= 27, 'W').edge('W', 'S', 'b', { against: 'K' });
    s.draw(quilt);
    s.draw(part().rrect(2, 14, 33, 17, 1, 'N').outline().rect(3, 14, 31, 14, 'O'));
    const orange = (x, y) => s.draw(part().circ(x, y, 2.8, 'O').outline().shade('O', 'R', { against: 'K' }).glint(x - 1, y - 1, 'Y').rect(x, y - 3, x + 1, y - 3, 'D'));
    orange(12, 9); orange(23, 9); orange(17, 6);
    s.draw(part().poly([[9, 11], [26, 11], [23, 14], [12, 14]], 'W').outline().shade('W', 'S', { against: 'K' }));
    // and somebody is under there
    const tail = part().curve([18, 28], [20, 35], [28, 32], 'N', 3.6).curve([28, 32], [31, 31], [31, 28], 'N', 3.6).outline();
    tail.where((x, y) => y < 30 && x < 25, '.');
    return s.draw(tail).rect(16, 30, 20, 30, 'K');
  }],

  ['neko in the snow boots', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => [[3, 3], [9, 7], [2, 11], [32, 4], [12, 2], [33, 12], [25, 0]].some(([a, b]) => (x === a || x === a + 1) && (y === b || y === b + 1)), 'W');
    s.where((x, y) => y > 27 + Math.sin(x / 4), 'W').band(35, 35, 'S');
    // a boot with its toe to the right; the other of the pair is turned the other way
    const boot = () => {
      const l = part().rect(19, 16, 28, 30, 'R').ell(28, 28, 5.6, 4, 'R').rect(19, 29, 33, 30, 'R').outline().shade('R', 'U', { against: 'K', depth: 2 });
      l.rect(20, 18, 20, 27, 'M').px('M', [30, 25], [31, 25]);
      for (const y of [19, 21, 23]) l.rect(25, y, 28, y, 'Y');
      l.rect(19, 27, 21, 30, 'V').rect(22, 28, 22, 30, 'V');
      return l.draw(part().rect(19, 31, 34, 32, 'V').outline().rect(19, 31, 32, 31, 'B').rect(23, 33, 24, 33, 'K'));
    };
    const cuff = (y) => part().rrect(16, y, 32, y + 3, 1, 'A').outline().shade('A', 'N', { against: 'K' }).px('W', [18, y + 1], [19, y + 1], [22, y + 1], [23, y + 1], [26, y + 1], [27, y + 1]);
    s.draw(boot().draw(cuff(13)).flipX(), 0, 0).draw(boot());
    stand(s, mid('neko'), 24, 16);
    return s.draw(cuff(13));
  }],

  ['shadow of a very big cat', () => {
    const s = scene(S, S, 'O');
    s.where((x, y) => Math.hypot(x - 16, y - 17) <= 19, 'Y');
    const shade = big('neko', { arms: 'none' });
    for (let y = 0; y < shade.h; y++) for (let x = 0; x < shade.w; x++) if (shade.get(x, y)) shade.set(x, y, 'V');
    s.draw(shade, 2, 0);
    s.band(29, 29, 'K').band(30, 35, 'R').rect(0, 31, 35, 31, 'U').where((x, y) => y === 34 && x % 4 < 2, 'M');
    // the lamp stands on the floor in front and lights her up
    const lamp = part().rect(5, 28, 6, 32, 'S').rrect(2, 32, 9, 33, 1, 'S').poly([[3, 20], [8, 20], [11, 27], [0, 27]], 'G').outline().shade('G', 'D', { against: 'K', depth: 2 }).rect(1, 27, 10, 27, 'W').rect(3, 22, 3, 24, 'W');
    s.draw(lamp);
    return stand(s, tiny('neko'), 20, 34);
  }],

  ['neko comes out of the box', () => {
    const s = scene(S, S, 'C');
    // a sunny sort of day at last
    s.where((x, y) => Math.floor(((Math.atan2(y - 20, x - 17) + Math.PI) / (2 * Math.PI)) * 14 + 0.5) % 2 === 1, 'Y');
    s.band(30, 30, 'K').band(31, 35, 'G').where((x, y) => y > 32 && x % 5 === 2, 'D');
    // the box: open, empty, and not needed just now
    s.draw(part().rect(3, 9, 32, 30, 'O').outline().shade('O', 'N', { depth: 2 }));
    s.draw(part().poly([[2, 9], [10, 9], [6, 4], [0, 4]], 'A').poly([[33, 9], [25, 9], [29, 4], [35, 4]], 'A').outline());
    s.rows(14, 1, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']).px('W', [15, 2]);
    // and out in front, in full view
    return stand(s, big('neko', { mood: 'happy', arms: 'none' }), 17, 34);
  }],
];
