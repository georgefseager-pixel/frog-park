// Reverse Mermiggle, second half: things the wrong way round, and sea creatures living as people do. 40 x 40.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './exotic-kit.mjs';
import { mid as gangMid, stand as gangStand } from './gang-kit.mjs';

const S = 40;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// ----- little helpers shared by the scenes -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Bubbles, by size: 1 a plus with no middle, 2 a ring four across, 3 a ring six across.
const RINGS = {
  1: ['.a.', 'a.a', '.a.'],
  2: ['.aa.', 'aw.a', 'a..a', '.aa.'],
  3: ['..aa..', '.a..a.', 'aw...a', 'a....a', '.a..a.', '..aa..'],
};
const bubble = (l, x, y, size, ring = 'W') => l.rows(x, y, RINGS[size].map((r) => r.replace(/a/g, ring).replace(/w/g, 'W')));

export const pictures = [
  ['legs out of the sea', () => {
    const s = scene(S, S, 'C');
    s.cloud(2, 23, 12, 'W').cloud(38, 21, 12, 'W');
    s.band(27, 39, 'B').band(27, 27, 'V');
    // thigh and shin, then a webbed foot fanned out on top
    const legs = part();
    legs.poly([[20, 38], [12, 37], [5, 25], [6, 21], [10, 21], [19, 32]], 'G');
    capsule(legs, 7.6, 23, 9, 13, 1.9, 'G').circ(7.4, 20, 2.6, 'G');
    legs.rows(1, 1, [
      '.......GGG.......',
      '......GGGGG......',
      '.GG...GGGGG...GG.',
      'GGGG..YGGGY..GGGG',
      'GGGGYYYGGGYYYGGGG',
      '.GGGGYYGGGYYGGGG.',
      '...GGGYYGYYGGG...',
      '....GGGYGYGGG....',
      '.....GGGGGGG.....',
      '......GGGGG......',
      '......GGGGG......',
    ]);
    legs.mirror(19.5).outline();
    legs.edge('G', 'D', 'br', { against: 'K' });
    legs.px('W', [2, 3], [8, 2], [15, 3], [23, 3], [29, 2], [36, 3]);
    s.draw(legs);
    // the sea in front, with foam where the legs go in
    s.where((x, y) => y >= 34, 'B');
    for (const m of [0, 1]) {
      const f = part();
      f.circ(8.5, 33.5, 2, 'W').circ(12, 34.5, 2.3, 'W').circ(16, 35, 2, 'W').circ(19, 34, 1.6, 'W').rect(8, 34, 19, 34, 'W');
      f.edge('W', 'C', 'b');
      if (m) f.flipX();
      s.draw(f);
    }
    s.px('W', [5, 30], [34, 30], [3, 28], [36, 28], [19, 29], [20, 26]);
    for (const [x0, x1, y] of [[0, 2, 31], [37, 39, 31], [1, 6, 37], [12, 18, 38]]) s.rect(x0, y, x1, y, 'V');
    // a small fish who has seen it all
    const fish = part().ell(30, 35.5, 4, 2.6, 'O').poly([[34, 35.5], [37, 33], [37, 38]], 'O').outline();
    s.draw(fish.px('W', [28, 34], [27, 35]).px('K', [28, 35]).px('Y', [31, 34], [31, 35], [31, 36], [31, 37], [36, 35], [36, 36]));
    bubble(s, 17, 19, 3); bubble(s, 21, 12, 2); bubble(s, 18, 7, 1);
    return s;
  }],

  ['reverse mermiggle on his rock', () => {
    const s = scene(S, S, 'O');
    s.band(0, 6, 'P').band(7, 12, 'M').band(20, 27, 'O');
    s.circ(7, 26, 7.5, 'Y');
    s.rect(24, 9, 39, 9, 'P').rect(0, 11, 5, 11, 'P').rect(28, 14, 39, 14, 'M').rect(0, 16, 7, 16, 'M');
    s.band(27, 39, 'V');
    for (const [x0, x1, y] of [[1, 13, 28], [4, 11, 30], [1, 9, 32], [4, 9, 34], [2, 6, 36]]) s.rect(x0, y, x1, y, y < 33 ? 'Y' : 'O');
    // a ship going by
    const ship = part().rect(1, 25, 9, 25, 'U').rect(2, 26, 8, 26, 'U').poly([[5, 15], [5, 23], [1, 23]], 'W').poly([[7, 17], [7, 23], [9, 23]], 'W').outline();
    s.draw(ship.rect(6, 14, 6, 24, 'K').px('S', [4, 23], [4, 22], [3, 23], [7, 23], [8, 23], [9, 23]));
    // the rock
    const rock = part().poly([[6, 41], [8, 35], [11, 31], [13, 26], [37, 25], [41, 29], [41, 41]], 'S').outline();
    rock.edge('S', 'V', 'r', { against: 'K' }).rect(35, 33, 37, 33, 'V').rect(20, 37, 23, 37, 'V').rect(9, 38, 12, 38, 'V').rect(34, 29, 36, 29, 'V').px('W', [14, 27], [15, 27], [14, 28], [12, 32], [12, 33], [9, 36]);
    s.draw(rock);
    // crossed legs, then the fish half on top of them
    const under = part();
    capsule(under, 23, 27, 29, 30, 2.6, 'G'); capsule(under, 28, 30, 28, 35, 1.9, 'G'); under.rrect(26, 36, 35, 38, 1, 'G');
    under.outline().edge('G', 'D', 'br', { against: 'K' });
    s.draw(under.px('K', [32, 38], [34, 38]));
    const over = part();
    capsule(over, 32, 27.5, 21, 29, 2.6, 'G'); capsule(over, 20, 30, 17.5, 34, 1.9, 'G'); over.rrect(10, 34, 18, 36, 1, 'G');
    over.outline().edge('G', 'D', 'br', { against: 'K' }).px('K', [11, 36], [13, 36]);
    s.draw(over);
    s.draw(big('reverse', { part: 'head' }), 13, 0);
    return s;
  }],

  ['fish reading in an armchair', () => {
    const s = scene(S, S, 'U');
    s.dots('P', 6, 6, { x0: 1, y0: 2, y1: 32 });
    s.band(33, 39, 'N').ell(22, 39, 19, 3.6, 'P');
    const lamp = part().rect(4, 10, 4, 34, 'N').rect(2, 35, 6, 35, 'N').poly([[2, 2], [6, 2], [8, 9], [0, 9]], 'Y').outline();
    s.draw(lamp.edge('Y', 'O', 'br', { against: 'K' }).px('W', [3, 3], [3, 4], [2, 5]));
    // a wing chair from the front, buttoned along the top
    const chair = part().rrect(12, 1, 37, 32, 4, 'G').rect(12, 35, 14, 37, 'N').rect(34, 35, 36, 37, 'N').outline();
    s.draw(chair.edge('G', 'D', 'br', { against: 'K', depth: 2 }).px('D', [15, 4], [20, 3], [25, 3], [30, 3], [34, 5], [15, 9], [33, 24], [15, 5], [20, 4], [25, 4], [30, 4]));
    const seat = part().rrect(13, 27, 36, 34, 1, 'G').outline(); s.draw(seat.edge('G', 'D', 'b', { against: 'K', depth: 2 }));
    // the fish: back fin, body, tail
    const fin = part().poly([[29, 11], [33, 8], [32, 13], [34, 15], [32, 17], [33, 21], [29, 22]], 'Y').outline();
    const fish = part().ell(24, 16.5, 6.8, 8.6, 'O').poly([[18, 11], [15, 15], [18, 22]], 'O').rect(22, 24, 27, 28, 'O').poly([[24.5, 26], [16, 34], [22, 35], [24.5, 32], [27, 35], [33, 34]], 'O').rect(13, 14, 14, 15, 'M').rect(13, 17, 14, 17, 'M').outline();
    fish.edge('O', 'R', 'r', { against: 'K', depth: 2 });
    fish.swap('O', 'W', (x, y) => y >= 19 && y <= 21).swap('R', 'W', (x, y) => y >= 19 && y <= 21);
    fish.px('K', [13, 16], [14, 16], [15, 16]);
    fish.circ(20.5, 12.5, 3, 'K').circ(20.5, 12.5, 2.2, 'W').rect(19, 13, 20, 14, 'K');
    fish.px('M', [23, 17], [24, 17], [23, 18], [24, 18]);
    s.draw(fin).draw(fish);
    for (const x of [17, 32]) {
      const sl = part().ell(x, 35.5, 3.6, 2, 'B').outline();
      s.draw(sl.rect(x - 1, 34, x + 1, 34, 'W').px('W', [x, 35]));
    }
    for (const x of [9, 35]) {
      const arm = part().rrect(x, 21, x + 4, 34, 2, 'G').outline();
      s.draw(arm.edge('G', 'D', 'br', { against: 'K' }));
    }
    const book = part().rows(8, 19, [
      '.WWWW..WWWW.',
      'RWWWWWWWWWWR',
      'RWSSWSWSSWWR',
      'RWWWWSWWWWWR',
      'RWSSWSWSSSWR',
      'RWWWWSWWWWWR',
      'RRWWWSWWWRRR',
      '.RRRRRRRRRR.',
    ]).outline();
    s.draw(book);
    const hand = part(); capsule(hand, 25, 23, 20, 24, 1.3, 'O'); s.draw(hand.outline());
    return s;
  }],

  ['shark at the dentist', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => x % 8 === 3 || y % 8 === 3, 'W').band(35, 39, 'A');
    const chair = part(); capsule(chair, 38, 12, 36, 30, 3, 'P'); capsule(chair, 36, 33, 17, 35, 2, 'P'); chair.rect(25, 37, 29, 38, 'P').outline();
    s.draw(chair.edge('P', 'V', 'br', { against: 'K' }));
    const back = part().poly([[25, 8], [33, 0], [36, 0], [35, 10]], 'S').outline();
    const shark = part().poly([[7, 9], [11, 5], [19, 4], [29, 5], [36, 9], [39, 17], [38, 29], [33, 33], [24, 33], [16, 32], [12, 29], [17, 28], [24, 22]], 'S');
    shark.poly([[9, 12], [25, 20], [15, 28], [11, 20]], 'U');
    shark.outline();
    // white underneath
    shark.swap('S', 'W', (x, y) => y > 27 || (y > 24 && x > 20 && x < 36));
    shark.edge('S', 'V', 'r', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    shark.line(25, 20, 16, 28, 'K').line(9, 12, 25, 20, 'K');
    // tongue, and two rows of teeth
    shark.poly([[23, 21], [17, 21], [14, 24], [15, 27], [17, 26]], 'R');
    for (const [x, y] of [[10, 13], [13, 15], [16, 16], [19, 18]]) shark.rect(x, y, x + 1, y, 'W').set(x, y + 1, 'W').set(x + 1, y + 1, 'W').set(x, y + 2, 'W');
    for (const [x, y] of [[15, 27], [18, 25], [21, 23]]) shark.rect(x - 1, y, x, y, 'W').set(x - 1, y - 1, 'W');
    shark.circ(20, 9.5, 2.4, 'K').px('W', [19, 8], [20, 8], [19, 9]);
    shark.rect(29, 14, 29, 19, 'K').rect(32, 13, 32, 20, 'K').rect(35, 14, 35, 19, 'K');
    s.draw(back.shade('S', 'V')).draw(shark);
    const fin = part().poly([[25, 25], [32, 25], [30, 32], [27, 32]], 'S').outline(); s.draw(fin.edge('S', 'V', 'br', { against: 'K' }));
    // the lamp
    s.rect(4, 0, 4, 2, 'K').rect(5, 0, 5, 2, 'S').rect(6, 0, 6, 2, 'K');
    s.draw(part().ell(5, 5, 4, 2, 'S').rect(2, 6, 8, 6, 'Y').outline());
    // the dentist, on a stool, with a mirror on a stick
    s.draw(part().rect(1, 35, 8, 35, 'N').rect(2, 36, 2, 40, 'N').rect(7, 36, 7, 40, 'N').outline());
    s.rows(0, 19, [
      '...KKK....',
      '..KWWWK...',
      '.KKKKKKK..',
      'KOOOOOOOK.',
      'KOOWWKOOOK',
      'KOOWKKOOOK',
      'KROOOOOOOK',
      'KKROOOOKK.',
      'KWWWWWWK..',
      'KWWWSWWK..',
      'KWWWSWWK..',
      '.KKOOKK...',
      '.KOOOOK...',
      'KOOKKOOK..',
      'KKKKKKKK..',
    ]);
    s.line(8, 28, 14, 21, 'K', 2).line(8, 28, 14, 21, 'W');
    s.rows(14, 16, ['.KKK.', 'KCWWK', 'KWWCK', 'KWCCK', '.KKK.']);
    s.rows(0, 15, ['.B', 'BB', 'BB']).rows(8, 17, ['B.', 'BB', 'BB']);
    return s;
  }],

  ['octopus doing the dishes', () => {
    const s = scene(S, S, 'Y');
    s.checker(0, 28, 4, 'Y', 'A').band(29, 39, 'N').band(29, 29, 'K').band(30, 31, 'A');
    const arms = part();
    arms.curve([15, 16], [12, 13], [5, 6], 'P', 3).curve([15, 19], [11, 20], [6, 15], 'P', 3).curve([15, 21], [11, 26], [5, 23], 'P', 3);
    arms.mirror(19.5).outline().edge('P', 'V', 'b', { against: 'K' });
    s.draw(arms);
    const head = part().ell(19.5, 9.5, 7, 8, 'P').rrect(14, 13, 25, 24, 3, 'P').outline();
    head.edge('P', 'V', 'br', { against: 'K', depth: 2 });
    for (const x of [15, 21]) head.rows(x, 11, ['.KK.', 'KWWK', 'KWKK', 'KKKK', '.KK.']);
    head.rect(14, 16, 15, 17, 'M').rect(24, 16, 25, 17, 'M').px('K', [18, 17], [21, 17], [19, 18], [20, 18]).glint(16, 4).px('W', [15, 6]);
    s.draw(head);
    const plate = (cx, cy) => { const p = part().circ(cx, cy, 3.4, 'W').outline(); s.draw(p.edge('W', 'S', 'br', { against: 'K' }).circ(cx, cy, 1.5, 'C').px('W', [cx, Math.ceil(cy)])); };
    for (const [x, y] of [[4, 4], [4, 13], [4, 22], [13, 26]]) { plate(x, y); plate(39 - x, y); }
    const sink = part().rrect(5, 31, 34, 38, 2, 'S').outline();
    s.draw(sink.edge('S', 'V', 'br', { against: 'K' }));
    const foam = part(), puffs = [[7, 31, 2.4], [12, 30.5, 2.8], [17, 30.5, 2.6], [21.5, 29, 2.8], [27, 30.5, 3], [32, 31, 2.6]];
    for (const [x, y, r] of puffs) foam.circ(x, y, r, 'W');
    foam.circ(10, 34, 1.6, 'W').circ(24, 34, 2, 'W').rect(6, 31, 33, 33, 'W').outline();
    foam.edge('W', 'C', 'b', { against: 'K' });
    bubble(foam, 7, 30, 1, 'C'); bubble(foam, 16, 30, 2, 'C'); bubble(foam, 25, 30, 1, 'C'); bubble(foam, 30, 30, 1, 'C');
    s.draw(foam);
    s.draw(part().rect(36, 27, 39, 29, 'M').outline());
    return s;
  }],
  ['lobster chef', () => {
    const s = scene(S, S, 'B');
    s.where((x, y) => x % 7 === 5 || y % 7 === 4, 'V');
    // steam
    s.rows(33, 12, ['.WW..', 'W....', 'W....', '.WW..', '...W.', '...W.', '.WW..', 'W....']).rows(37, 7, ['.W', 'W.', 'W.', '.W', '.W', 'W.']);
    // feelers, legs, tail
    s.draw(part().curve([10, 13], [4, 3], [0, 8], 'R').curve([18, 13], [25, 1], [31, 6], 'R'));
    const legs = part().line(8, 26, 3, 28, 'R').line(8, 30, 3, 32, 'R').outline();
    s.draw(legs);
    const hat = part().circ(9.5, 4.5, 3.2, 'W').circ(14, 3.6, 3.6, 'W').circ(18.5, 4.5, 3.2, 'W').rect(10, 5, 18, 10, 'W').outline();
    hat.edge('W', 'S', 'br', { against: 'K' }).rect(10, 9, 17, 9, 'S').px('S', [12, 7], [12, 6], [16, 7], [16, 6]);
    const body = part().ell(14, 24, 7, 13, 'R').outline();
    body.edge('R', 'U', 'br', { against: 'K', depth: 2 });
    for (const x of [11, 17]) body.circ(x, 14.5, 2.9, 'K').circ(x, 14.5, 2.1, 'W').rect(x + 1, 14, x + 2, 15, 'K');
    body.px('K', [13, 19], [14, 20], [15, 20], [16, 19], [17, 18]).rect(9, 18, 10, 19, 'O').rect(18, 19, 19, 20, 'O');
    const apron = part().rrect(9, 24, 19, 36, 1, 'W').outline(); body.draw(apron.edge('W', 'S', 'r', { against: 'K' }).rect(13, 27, 14, 28, 'B').rect(13, 31, 14, 32, 'B'));
    s.draw(body).draw(hat);
    const CLAW = ['.RR...RR.', 'RRR...RRR', 'RRR..RRRR', 'RRRR.RRRR', 'RRRRRRRRR', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..'];
    const claw = (dx, dy, x0, y0, x1, y1) => {
      const a = part(); capsule(a, x0, y0, x1, y1, 1.1, 'R'); s.draw(a.outline().edge('R', 'U', 'b', { against: 'K' }));
      const c = part().rows(dx, dy, CLAW).outline(); s.draw(c.edge('R', 'U', 'br', { against: 'K' }).px('O', [dx + 1, dy + 4], [dx + 2, dy + 4], [dx + 1, dy + 5], [dx + 1, dy + 1]));
    };
    claw(1, 11, 8, 23, 5, 18);
    // the spoon and the pot
    const spoon = part(); spoon.rect(28, 9, 29, 20, 'A'); s.draw(spoon.outline());
    const pot = part().rect(25, 25, 37, 36, 'S').outline();
    pot.edge('S', 'V', 'r', { against: 'K', depth: 2 }).rect(27, 29, 27, 34, 'W').rect(24, 24, 38, 27, 'K').rect(25, 25, 37, 26, 'O').px('Y', [26, 25], [27, 25], [28, 25], [27, 26], [32, 26], [33, 26], [34, 26], [34, 25], [35, 25], [36, 25]);
    s.draw(pot).rect(29, 20, 29, 25, 'A').rect(30, 20, 30, 25, 'A').rect(28, 20, 28, 24, 'K').rect(31, 20, 31, 24, 'K');
    claw(24, 10, 20, 23, 27, 18);
    s.band(34, 39, 'N').band(34, 34, 'K').band(35, 36, 'A');
    s.draw(part().rect(25, 34, 37, 36, 'S').outline().edge('S', 'V', 'br', { against: 'K', depth: 2 }), 0, 1).rect(25, 33, 35, 35, 'S').rect(36, 33, 37, 36, 'V').rect(24, 33, 24, 37, 'K').rect(38, 33, 38, 37, 'K').rect(27, 33, 27, 34, 'W');
    return s;
  }],
  ['whale in the bath', () => {
    const s = scene(S, S, 'M');
    s.where((x, y) => x % 8 === 4 || y % 8 === 4, 'W').checker(33, 39, 4, 'P', 'V');
    // the spout
    const spout = part().rows(6, 1, [
      '..CCC...CCC..',
      '.CWCCC.CWCCC.',
      'CWC.CCCCC.CCC',
      'CC...CWC...CC',
      '.C...CWC...C.',
      '.....CWC.....',
      '.....CWC.....',
      '.....CWC.....',
    ]).outline();
    s.draw(spout);
    const tail = part(); capsule(tail, 24, 28, 32, 24, 3, 'B'); capsule(tail, 32, 24, 32, 12, 2, 'B');
    tail.rows(25, 5, [
      '.BBB.......BBB.',
      'BBBBBB...BBBBBB',
      'BBBBBBB.BBBBBBB',
      '.BBBBBBBBBBBBB.',
      '...BBBBBBBBB...',
      '.....BBBBB.....',
    ]).outline();
    s.draw(tail.edge('B', 'V', 'br', { against: 'K' }));
    const whale = part().ell(14.5, 21.5, 13.5, 12, 'B').outline();
    whale.edge('B', 'V', 'r', { against: 'K', depth: 2 });
    whale.swap('B', 'W', (x, y) => ((x - 9) / 13) ** 2 + ((y - 27) / 6) ** 2 < 1);
    whale.where((x, y) => whale.get(x, y) === 'B' && whale.get(x, y + 1) === 'W', 'K');
    whale.circ(8, 16.5, 2.3, 'K').px('W', [7, 15], [8, 15], [7, 16]).rect(11, 18, 13, 19, 'M').glint(7, 12, 'C');
    s.draw(whale);
    const tub = part().poly([[4, 25], [35, 25], [32, 36], [7, 36]], 'S').rrect(1, 24, 38, 26, 1, 'S').rect(8, 38, 10, 38, 'S').rect(29, 38, 31, 38, 'S').outline();
    tub.edge('S', 'V', 'br', { against: 'K' }).rect(2, 24, 37, 24, 'W').rect(6, 30, 33, 30, 'V').rect(7, 33, 32, 33, 'V').rect(8, 28, 9, 29, 'W').rect(9, 31, 9, 32, 'W');
    s.draw(tub);
    const foam = part();
    for (const [x, y, r] of [[17, 24, 2.3], [21, 23, 2.7], [26, 24, 2.7], [31, 23.5, 2.7], [35, 24, 2.3]]) foam.circ(x, y, r, 'W');
    foam.rect(17, 24, 35, 25, 'W').outline().edge('W', 'C', 'b', { against: 'K' });
    s.draw(foam);
    // the duck
    const duck = part().rows(20, 14, [
      '...YYY....',
      '..YYYYY...',
      'OOYKYYY...',
      'OOYYYYY..Y',
      '..YYYYYYYY',
      '..YYYYYYYY',
      '.YYYYYYYYY',
      '..YYYYYYY.',
    ]).outline();
    s.draw(duck.edge('Y', 'O', 'br', { against: 'K' }).px('O', [25, 19], [26, 20], [27, 20]));
    return s;
  }],
  ['sardines in bunk beds', () => {
    const s = scene(S, S, 'V');
    s.px('Y', [1, 2], [1, 9], [38, 11], [0, 20], [39, 24], [1, 32], [39, 35], [38, 17]);
    const tin = part().rrect(3, 5, 36, 38, 3, 'S').outline();
    tin.edge('S', 'V', 'br', { against: 'K' }).rrect(5, 7, 34, 36, 2, 'K');
    s.draw(tin);
    // the lid, rolled back on its key
    const lid = part().rrect(4, 1, 31, 5, 2, 'S').outline();
    s.draw(lid.rect(6, 2, 29, 2, 'W').edge('S', 'V', 'b', { against: 'K' }).px('K', [28, 3], [29, 3], [30, 4], [28, 4]));
    s.draw(part().rect(32, 3, 34, 4, 'Y').rrect(34, 1, 38, 6, 1, 'Y').rect(36, 3, 36, 4, '.').outline());
    [['R', 'W'], ['G', 'Y'], ['P', 'M']].forEach(([c, d], i) => {
      const y = 8 + i * 10, last = i === 2;
      s.rect(6, y, 33, y + 7, 'B').rect(6, y + 8, 33, y + 8, 'N').rect(6, y + 9, 33, y + 9, 'K');
      s.draw(part().rrect(6, y + 4, 14, y + 7, 1, 'W').outline().edge('W', 'S', 'b', { against: 'K' }));
      const f = part().ell(13.5, y + 3, 6.2, 2.9, 'C').rect(18, y + 3, 28, y + 6, 'C').poly([[28, y + 4], [33, y + 1], [33, y + 7]], 'C').outline();
      f.px('K', [8, y + 4], [9, y + 4]).px('M', [14, y + 4], [15, y + 4], [14, y + 5], [15, y + 5]);
      if (i === 1) f.rect(10, y + 1, 12, y + 3, 'W').rect(11, y + 2, 12, y + 3, 'K'); // one of them cannot sleep
      else f.px('K', [10, y + 2], [11, y + 3], [12, y + 3], [13, y + 2]);
      s.draw(f);
      const b = part().rrect(18, y + 1, 28, y + 7, 1, c).outline();
      s.draw(b.stripes(d, 4, 1, { only: c }).rect(18, y + 2, 19, y + 7, 'W'));
      s.rect(6, y + 8, 33, y + 8, 'N');
    });
    s.rect(6, 37, 33, 37, 'S');
    return s;
  }],
  ['fish waiting for the bus', () => {
    const s = scene(S, S, 'S');
    s.where((x, y) => (x * 2 + y) % 14 < 2 && (y + 3 * Math.floor((x * 2 + y) / 14)) % 9 < 4, 'W');
    s.band(33, 39, 'V').band(33, 33, 'K').ell(20, 38, 13, 1.6, 'B').rect(14, 38, 18, 38, 'C').rect(25, 39, 29, 39, 'C');
    // a fish standing on its tail, facing right
    const up = (cx, foot, w, h, c, lo, belly) => {
      const l = part();
      l.ell(cx, foot - h * 0.6, w / 2, h * 0.42, c).poly([[cx, foot - h * 0.38], [cx - w * 0.5, foot], [cx, foot - 1], [cx + w * 0.5, foot]], c).outline();
      l.edge(c, lo, 'b', { against: 'K' });
      return l.swap(c, belly, (x, y) => x > cx + w * 0.16 && y > foot - h * 0.55 && y < foot - h * 0.2);
    };
    const lips = (l, x, y) => l.draw(part().rect(x, y, x + 1, y, 'M').rect(x, y + 2, x + 1, y + 2, 'M').outline().rect(x - 1, y + 1, x + 1, y + 1, 'K'));
    const one = up(6, 36, 11, 29, 'P', 'V', 'M');
    lips(one, 10, 17); one.rect(6, 12, 9, 15, 'W').rect(8, 13, 9, 15, 'K').px('P', [6, 12], [9, 12], [6, 15]);
    one.draw(part().rrect(3, 3, 9, 7, 2, 'N').rect(1, 8, 11, 8, 'N').outline().rect(3, 7, 9, 7, 'Y')).px('W', [4, 4], [5, 4]);
    s.draw(one);
    // an umbrella with the rain on the inside
    for (const [x, y] of [[14, 12], [18, 13], [21, 11], [25, 12], [28, 13], [14, 17], [28, 18], [15, 22], [30, 11]]) s.rect(x, y, x, y + 2, 'C').set(x, y + 3, 'B');
    s.draw(part().rect(17, 10, 17, 30, 'N').px('N', [16, 31], [15, 31], [14, 30]).outline());
    const two = up(23, 37, 10, 20, 'O', 'R', 'Y');
    lips(two, 27, 24); two.rect(23, 20, 26, 23, 'W').rect(25, 21, 26, 23, 'K').px('O', [23, 20], [26, 20], [23, 23]);
    const hand = part(); capsule(hand, 21, 27, 18, 26, 1, 'O');
    s.draw(two).draw(hand.outline());
    const dome = part().ell(21, 10, 8.4, 7.6, 'R').where((x, y) => y > 9, '.').rect(21, 1, 21, 2, 'N');
    dome.px('.', [15, 9], [16, 9], [20, 9], [21, 9], [22, 9], [26, 9], [27, 9]).outline();
    dome.where((x, y) => dome.get(x, y) === 'R' && Math.abs(x - 21) < 1 + (y - 2) * 0.4, 'W').where((x, y) => dome.get(x, y) === 'R' && Math.abs(x - 21) > 3.2 + (y - 2) * 0.55, 'W');
    dome.edge('W', 'S', 'b', { against: 'K' });
    s.draw(dome);
    const three = up(32, 38, 7, 13, 'Y', 'O', 'W');
    three.rect(33, 28, 34, 29, 'K').px('W', [33, 28]).px('K', [35, 31], [34, 31]);
    s.draw(three);
    const stop = part().rect(37, 11, 37, 36, 'W').rrect(31, 1, 38, 10, 1, 'W').outline();
    s.draw(stop.rows(32, 3, ['.RRRRR', 'RCCRCC', 'RCCRCC', 'RRRRRR', 'RRRRRR', '.KK.KK']));
    return s;
  }],
  ['swordfish slicing bread', () => {
    const s = scene(S, S, 'G');
    s.stripes('D', 6, 1, { lean: 0 });
    // a window
    s.draw(part().rect(2, 2, 10, 12, 'W').outline().rect(3, 3, 5, 6, 'C').rect(7, 3, 9, 6, 'C').rect(3, 8, 5, 11, 'C').rect(7, 8, 9, 11, 'C').rect(1, 13, 11, 13, 'W').rect(1, 14, 11, 14, 'K').px('W', [4, 4], [3, 5], [8, 4], [7, 5]));
    // the fish, nose down: tail and back fin, body, and a white belly on the lower right
    const fins = part().poly([[30, 8], [27, 3], [28, 0], [33, 4], [39, 9], [38, 12], [33, 11]], 'V').poly([[18, 17], [17, 10], [14, 3], [20, 5], [27, 9]], 'V').outline();
    fins.px('B', [29, 2], [29, 3], [30, 4], [16, 5], [17, 6], [18, 7], [18, 8], [19, 9]);
    const body = part(); rell(body, 25.5, 15, 10.6, 6.1, -50, 'B').outline();
    body.swap('B', 'W', (x, y) => (x - 25.5) * 0.766 + (y - 15) * 0.643 > 2.4);
    body.edge('W', 'S', 'br', { against: 'K' });
    body.rect(21, 16, 23, 18, 'K').px('K', [22, 15], [22, 19], [20, 17], [24, 17]).px('W', [21, 16], [22, 16], [21, 17]).glint(26, 9, 'C', 2).px('C', [25, 10]);
    const loaf = part().rrect(18, 26, 34, 34, 4, 'N').outline();
    loaf.px('A', [22, 28], [23, 27], [26, 28], [27, 27], [30, 28], [31, 27], [22, 29], [26, 29], [30, 29]).rect(18, 29, 19, 33, 'A');
    s.draw(fins).draw(body).draw(loaf);
    s.draw(part().poly([[28, 19], [30, 18], [32, 25], [30, 25]], 'V').outline());
    for (const x of [9, 5, 1]) { const b = part().rrect(x + 1, 25, x + 7, 34, 1, 'A').ell(x + 4, 25, 4.4, 2.6, 'A').outline(); s.draw(b.edge('A', 'N', 'tbr', { against: 'K' })); }
    const bill = part(); bill.poly([[17, 20], [21, 24], [15, 34]], 'S').outline();
    s.draw(bill.edge('S', 'W', 'l', { against: 'K' }));
    s.band(35, 35, 'K').checker(36, 39, 2, 'R', 'W');
    return s;
  }],
  ['crab hairdresser', () => {
    const s = scene(S, S, 'P');
    s.checker(33, 39, 4, 'V', 'P');
    const mirror = part().rrect(2, 1, 37, 29, 3, 'Y').outline(); mirror.rrect(4, 3, 35, 27, 2, 'C').stripes('W', 40, 3, { only: 'C' });
    for (let x = 6; x < 36; x += 5) mirror.px('W', [x, 1], [x, 2]);
    s.draw(mirror);
    // the anemone under a cape
    const hair = part();
    for (const a of [180, 360, 202, 338, 225, 315, 248, 292, 270]) { const x = 28 + Math.cos(rad(a)) * 9, y = 16 + Math.sin(rad(a)) * 11; const h = part(); capsule(h, 28, 19, x, y, 1.6, 'M'); h.outline(); h.swap('M', 'W', (xx, yy) => Math.hypot(xx - x, yy - y) < 1.2); hair.draw(h); }
    s.draw(hair);
    const cust = part().ell(28, 21, 6, 5.5, 'O').outline(); cust.edge('O', 'R', 'br', { against: 'K' }).rect(24, 20, 25, 21, 'K').rect(30, 20, 31, 21, 'K').px('W', [24, 20], [30, 20]).px('K', [26, 23], [27, 24], [28, 24], [29, 23]).px('M', [23, 23], [24, 23], [31, 23], [32, 23]); s.draw(cust);
    const cape = part().poly([[25, 27], [31, 27], [37, 40], [19, 40]], 'W').outline(); s.draw(cape.edge('W', 'S', 'r', { against: 'K', depth: 2 }).px('M', [25, 31], [29, 34], [23, 36], [30, 30], [27, 38]));
    // the crab
    const legs = part().line(4, 31, 1, 36, 'R', 2).line(8, 33, 6, 38, 'R', 2).line(12, 33, 14, 38, 'R', 2).outline(); s.draw(legs);
    const arms = part(); capsule(arms, 13, 27, 17, 20, 1.2, 'R'); capsule(arms, 4, 27, 2, 20, 1.2, 'R'); s.draw(arms.outline());
    const crab = part().ell(8.5, 28.5, 7.5, 5, 'R').outline(); s.draw(crab.edge('R', 'U', 'br', { against: 'K' }).px('K', [7, 28], [8, 29], [9, 29], [10, 28]).px('O', [3, 28], [4, 28], [13, 28], [14, 28]));
    for (const x of [5, 12]) { const e = part().rect(x, 21, x, 24, 'R').circ(x, 20, 1.8, 'W').outline().rect(x, 20, x + 1, 21, 'K'); s.draw(e); }
    const claw = part().rows(13, 11, ['RR...RR', 'RRR..RR', 'RRR.RRR', 'RRRRRRR', '.RRRRR.', '..RRR..']).outline(); s.draw(claw.edge('R', 'U', 'br', { against: 'K' }));
    s.draw(part().rect(0, 8, 7, 9, 'S').px('S', [0, 10], [2, 10], [4, 10], [6, 10], [0, 11], [2, 11], [4, 11], [6, 11]).outline().px('W', [0, 8], [1, 8], [2, 8]));
    const claw2 = part().rows(0, 13, ['RR..RR', 'RR..RR', 'RRRRRR', 'RRRRRR', '.RRRR.']).outline(); s.draw(claw2.edge('R', 'U', 'br', { against: 'K' }));
    return s;
  }],
  ['aquarium with armchairs', () => {
    const s = scene(S, S, 'B');
    const tank = part().rect(1, 1, 38, 28, 'S').outline(); tank.rect(2, 3, 37, 27, 'Y').stripes('A', 4, 2, { only: 'Y', lean: 0 }).rect(2, 25, 37, 27, 'U').rect(2, 1, 37, 1, 'W');
    s.draw(tank);
    [[10, 'R', 'U'], [29, 'B', 'V']].forEach(([cx, c, lo], i) => {
      const back = part().rrect(cx - 7, 5, cx + 7, 25, 4, c).outline(); s.draw(back.edge(c, lo, 'br', { against: 'K' }));
      gangStand(s, gangMid('friggle', { flip: i === 1 }), cx, 24);
      for (const x of [cx - 8, cx + 5]) { const a = part().rrect(x, 16, x + 3, 25, 1, c).outline(); s.draw(a.edge(c, lo, 'br', { against: 'K' })); }
    });
    // the visitors, in their hats
    const father = part().rows(1, 30, ['......SSSS...', '.....SSSSSS..', 'OO..OOOOOOO..', 'OOOOOOOOOOOO.', 'OOOOOOOOOOOOM', 'OOOOOOOOOOOO.', 'OO..OOOOOOO..']).outline();
    s.draw(father.edge('O', 'R', 'b', { against: 'K' }).rect(6, 31, 11, 31, 'K').rect(9, 33, 10, 34, 'W').px('K', [10, 34], [10, 33], [12, 36], [11, 36]));
    const child = part().rows(17, 33, ['Y..YYY..', 'YYYYYYY.', 'YYYYYYYY', 'YYYYYYY.', 'Y..YYY..']).outline();
    s.draw(child.edge('Y', 'O', 'b', { against: 'K' }).px('K', [22, 34], [22, 35]).px('W', [21, 34]));
    const mother = part().rows(26, 30, ['...WWWW......', '.WWWWWWWW....', '..MMMMMMM..MM', '.MMMMMMMMMMMM', 'RMMMMMMMMMMMM', '.MMMMMMMMMMMM', '..MMMMMMM..MM']).outline();
    s.draw(mother.edge('M', 'U', 'b', { against: 'K' }).rect(29, 31, 32, 31, 'R').rect(29, 33, 30, 34, 'W').px('K', [29, 33], [29, 34], [27, 36], [28, 36]));
    return s;
  }],
  ['reverse mermiggle on stage', () => {
    const s = scene(S, S, 'R');
    s.stripes('U', 6, 2, { lean: 0 }).band(33, 39, 'N').band(33, 33, 'K');
    s.poly([[15, 0], [25, 0], [37, 34], [3, 34]], 'Y').ell(20, 35.5, 18, 3.6, 'Y');
    const rose = (x, y, flip) => {
      const r = part().rows(x, y, flip ? ['...RRR.', '..RURRR', 'G.RRURR', '.GG.RR.', 'GG.....'] : ['.RRR...', 'RRRUR..', 'RRURR.G', '.RR.GG.', '.....GG']);
      s.draw(r.outline());
    };
    stand(s, big('reverse', { mood: 'happy', legs: 'stand' }), 20, 39);
    rose(1, 34); rose(32, 34, true); rose(1, 24, true); rose(32, 25);
    bubble(s, 1, 6, 3); bubble(s, 34, 2, 3); bubble(s, 7, 1, 2); bubble(s, 29, 5, 1); bubble(s, 1, 17, 1); bubble(s, 36, 13, 1);
    return s;
  }],
  ['meeting mermiggle', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 21, x - 19.5) / Math.PI) * 180 + 367) / 15) % 2 === 0, 'O');
    s.band(30, 39, 'B').rect(0, 32, 39, 32, 'C');
    s.draw(part().ell(19.5, 38, 21, 7, 'S').outline().px('W', [6, 34], [5, 34], [7, 33], [26, 38], [27, 38], [15, 36], [16, 36]).rect(9, 38, 13, 38, 'V').rect(31, 36, 35, 36, 'V').rect(18, 34, 20, 34, 'V'));
    stand(s, mid('reverse', { mood: 'happy', arms: 'up', legs: 'stand', flip: true }), 10, 34);
    gangStand(s, gangMid('mermiggle', { arms: 'up', mood: 'happy' }), 29, 34);
    s.draw(part().px('R', [22, 35], [20, 36], [21, 36], [22, 36], [23, 36], [24, 36], [21, 37], [22, 37], [23, 37], [21, 38], [23, 38]).outline());
    // marks of surprise
    for (const [x, y] of [[10, 10], [29, 13]]) { s.rect(x, y - 3, x, y, 'K'); for (const m of [-1, 1]) s.px('K', [x + m * 4, y], [x + m * 5, y - 1], [x + m * 6, y - 2]); }
    return s;
  }],
  ['blub', () => {
    const s = scene(S, S, 'V');
    for (const [x, w] of [[-4, 7], [9, 8], [25, 6], [37, 8]]) s.poly([[x, 0], [x + w, 0], [x + w * 1.4 - 6, 39], [x - 8, 39]], 'B');
    s.ell(19.5, 40, 26, 5, 'A');
    const weed = (x, top, foot, c, lo) => {
      const l = part();
      for (let y = top; y <= foot; y++) { const cx = Math.round(x + Math.sin(y / 1.7) * 1.2); l.rect(cx, y, cx + (y - top < 2 ? 0 : 1), y, c); }
      s.draw(l.outline().edge(c, lo, 'r', { against: 'K' }));
    };
    s.px('U', [30, 37], [29, 38], [30, 38], [31, 38], [30, 39], [38, 38], [37, 38]);
    weed(6, 28, 37, 'G', 'D'); weed(2, 22, 37, 'G', 'D');
    const coral = part().rows(31, 24, ['...O....', '.O.O..O.', '.O.OO.O.', '.OO.OOO.', '..OOOO..', 'O..OO..O', 'OO.OO.OO', '.OOOOOO.', '..OOOO..', '...OO...', '...OO...', '...OO...', '...OO...']).outline();
    s.draw(coral.edge('O', 'R', 'br', { against: 'K' }));
    stand(s, big('reverse', { arms: 'up' }), 19, 39);
    bubble(s, 31, 3, 3); bubble(s, 26, 1, 1); bubble(s, 35, 12, 2); bubble(s, 2, 6, 2); bubble(s, 6, 1, 1); bubble(s, 1, 14, 1);
    return s;
  }],
];
