// Reverse Mermiggle (the Exotic Frogs DLC), first half: "The wrong way round". 40 x 40.
// Things that have been swapped or turned about, and sea creatures living as people do.
import { scene, layer } from './draw.mjs';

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

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells of that ellipse that fall outside a copy nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx) / (rx + 1.5)) ** 2 + ((y - cy) / (ry + 1.5)) ** 2 <= 1 && ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Rubs out everything outside a test.
const keep = (l, test) => l.where((x, y) => !test(x, y), '.');

// The same little bitmap, turned left to right.
const back = (lines) => lines.map((r) => [...r].reverse().join(''));

export const pictures = [
  ['cat in the fishbowl', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 2, y0: 2, y1: 28 });
    s.band(30, 39, 'N').band(30, 30, 'A').band(36, 36, 'A');
    const inBowl = (x, y) => ((x - 19.5) / 15) ** 2 + ((y - 18) / 14.5) ** 2 <= 1 && y >= 5 && y <= 31;
    const bowl = part().where(inBowl, 'C').outline();
    crescent(bowl, 'C', 'B', 19.5, 18, 14.7, 14.2, 1.8);
    bowl.swap('C', 'M', (x, y) => y < 10).swap('B', 'M', (x, y) => y < 10).swap('C', 'W', (x, y) => y === 10);
    const cat = part().ell(19.5, 28, 7, 6, 'S').ell(19.5, 17.5, 8.6, 6.4, 'S').poly([[12, 9], [11.4, 14], [17, 12]], 'S').mirror(19.5).outline();
    crescent(cat, 'S', 'V', 19.5, 17.5, 8.4, 6.2, 1.2);
    cat.edge('S', 'V', 'r', { against: 'K' });
    cat.px('M', [12, 10], [12, 11], [13, 11], [13, 10], [27, 10], [27, 11], [26, 11], [26, 10]);
    cat.rect(19, 11, 20, 13, 'V').px('V', [17, 12], [17, 13], [22, 12], [22, 13]);
    cat.ell(19.5, 20.6, 4.2, 2.4, 'W').ell(19.5, 29, 3.4, 3.4, 'W');
    cat.rows(12, 14, ['KK...', '.KKK.', '.YYKK', '.YKK.', '.YYY.']).rows(23, 14, back(['KK...', '.KKK.', '.YYKK', '.YKK.', '.YYY.']));
    cat.rect(19, 19, 20, 19, 'M').px('K', [19, 20], [20, 20], [18, 21], [19, 21], [20, 21], [21, 21], [17, 22], [22, 22]);
    keep(cat, inBowl);
    s.draw(bowl).draw(cat);
    s.px('W', [6, 15], [6, 16], [6, 17], [7, 13], [7, 14], [7, 20], [9, 25], [10, 22], [9, 24], [10, 25], [9, 26], [8, 25], [30, 27], [29, 13], [30, 12], [31, 13], [30, 14], [32, 17]);
    const rim = part().rrect(9, 3, 30, 5, 1, 'W').outline();
    rim.edge('W', 'S', 'b', { against: 'K' });
    s.draw(rim);
    const fish = part().ell(7, 32, 4.2, 3.6, 'O').poly([[4, 32], [0, 28.5], [1, 32], [0, 35.5]], 'O').poly([[4, 29], [6, 27], [8, 29]], 'O').outline();
    crescent(fish, 'O', 'R', 6, 32, 4.4, 3.6, 1.2);
    fish.rect(7, 30, 8, 31, 'K').px('W', [7, 30]).px('Y', [4, 30], [5, 30], [4, 31]).px('R', [0, 31], [0, 33], [1, 32]);
    s.draw(fish).draw(fish.clone().flipX());
    return s;
  }],

  ['mouse chasing a cat', () => {
    const s = scene(S, S, 'G').stripes('D', 8, 2, { lean: 0, y1: 27 });
    s.band(28, 29, 'W').band(30, 39, 'A').band(34, 34, 'N');
    s.px('N', [5, 31], [5, 32], [5, 33], [24, 31], [24, 32], [24, 33], [18, 35], [18, 36], [18, 37], [18, 38], [18, 39], [33, 35], [33, 36], [33, 37], [33, 38], [33, 39]);
    const far = part();
    capsule(far, 30, 22, 37, 24.5, 1.7, 'R');
    capsule(far, 19, 21, 25, 27.5, 1.7, 'R');
    far.outline();
    const cat = part();
    capsule(cat, 14, 16, 8, 12, 1.9, 'O');
    capsule(cat, 8, 12, 6, 4, 2.4, 'O');
    capsule(cat, 17.5, 17.5, 27, 18.5, 4.6, 'O');
    capsule(cat, 16, 20, 19, 30.5, 2, 'O');
    capsule(cat, 28, 22, 33.5, 28.5, 1.9, 'O');
    cat.outline();
    cat.edge('O', 'R', 'b', { against: 'K' });
    cat.px('R', [16, 13], [16, 14], [17, 13], [17, 14], [20, 13], [20, 14], [21, 13], [21, 14], [4, 5], [5, 5], [6, 5], [5, 9], [6, 9], [7, 9]);
    const head = part().ell(30, 12.5, 7.4, 6.2, 'O').poly([[23.5, 2], [23, 10], [28.5, 7.5]], 'O').poly([[36.5, 2], [37, 10], [31.5, 7.5]], 'O').outline();
    crescent(head, 'O', 'R', 30, 12.5, 7.2, 6, 1.2);
    head.px('M', [24, 5], [24, 6], [25, 6], [24, 7], [25, 7], [36, 5], [36, 6], [35, 6], [36, 7], [35, 7]);
    head.circ(26.5, 11.5, 2.4, 'W').circ(33.5, 11.5, 2.4, 'W').rect(25, 11, 25, 12, 'K').rect(32, 11, 32, 12, 'K');
    head.rows(27, 14, ['.KKKKK.', 'KUUUUUK', 'KUMMMUK', '.KKKKK.']);
    s.draw(far).draw(cat).draw(head);
    s.curve([3, 37], [-1, 35], [1, 30], 'M').curve([4, 37], [0, 36], [1, 30], 'M');
    s.rows(1, 22, [
      '..KKK...KKK....',
      '.KSSSK.KSSSK...',
      'KSMMSSKSMMSSK..',
      'KSMMSSSSMMSSK..',
      'KSSSSSSSSSSSK..',
      '.KSKKSSSSKKSSK.',
      '.KSSKKSSKKSSSMK',
      '.KSWWKSSKWWSSMK',
      '.KSWKKSSKKWSSK.',
      '..KSSSSSSSSSK..',
      '..KSKWKWKWKSK..',
      '.KKKSKKKKKSKKK.',
      'KSSSKSSSSSKSSSK',
      '.KKKSSWWWSSKKK.',
      '.KSSSSWWWSSSSK.',
      'KSSKKKKKKKKSSSK',
      '.KK........KKK.']);
    return s;
  }],

  ['upside-down house', () => {
    const s = scene(S, S, 'C').cloud(3, 17, 14, 'W').cloud(38, 17, 10, 'W');
    s.band(35, 39, 'G').px('D', [2, 38], [13, 37], [14, 38], [23, 38], [24, 37], [25, 38], [12, 38]);
    const chim = part().rect(30, 22, 33, 31, 'S').rect(29, 32, 34, 33, 'S').outline();
    chim.px('W', [30, 30], [30, 31], [29, 32], [30, 32]).rect(30, 31, 33, 31, 'K').px('K', [31, 29], [33, 30]);
    const roof = part();
    roof.poly([[2, 21], [2, 18], [6, 18], [19.5, 31.5], [33, 18], [37, 18], [37, 21], [21, 37], [18, 37]], 'R').outline();
    roof.edge('R', 'U', 'br', { against: 'K', depth: 1 });
    const wall = part().rect(7, 9, 32, 19, 'A').poly([[7, 19], [32, 19], [20, 31], [19, 31]], 'A').outline();
    wall.edge('A', 'N', 'r', { against: 'K' });
    wall.rrect(16, 7, 23, 19, 3, 'K').rrect(17, 7, 22, 18, 2, 'N').rect(16, 8, 23, 8, 'K').px('Y', [21, 12], [21, 13], [20, 12], [20, 13]);
    for (const x of [9, 26]) wall.rect(x, 11, x + 4, 17, 'K').rect(x, 12, x + 4, 16, 'B').rect(x + 2, 12, x + 2, 16, 'W').rect(x, 14, x + 4, 14, 'W').rect(x - 1, 11, x + 5, 11, 'W');
    wall.circ(19.5, 24, 2.6, 'K').rect(18, 23, 21, 25, 'B').px('W', [18, 23], [19, 23], [18, 24]);
    const bed = part().rect(5, 6, 34, 8, 'N').outline();
    bed.rect(5, 5, 34, 6, 'G').px('D', [8, 6], [9, 6], [14, 6], [20, 6], [21, 6], [27, 6], [32, 6]);
    s.draw(chim).draw(wall).draw(roof).draw(bed);
    for (const [x, y, c, m] of [[7, 2, 'R', 'Y'], [12, 1, 'W', 'Y'], [17, 2, 'M', 'Y'], [22, 1, 'R', 'Y'], [27, 2, 'W', 'Y'], [32, 1, 'M', 'Y']]) s.line(x, y + 1, x, 5, 'D').twinkle(x, y, c).px(m, [x, y]);
    const smoke = part().circ(31.5, 35.5, 1.6, 'W').circ(34, 37.5, 2.3, 'W').circ(38, 38, 3, 'W').circ(29, 38.5, 1.6, 'W').outline('S');
    s.draw(smoke);
    s.rows(2, 30, [
      '..KKK...K',
      '.KMMMK.KK',
      'KMUUMMKAK',
      'KMUMUMKAK',
      'KMMUUMKAK',
      '.KMMMKAAK',
      'KAAAAAAK.',
      '.KKKKKK..']);
    return s;
  }],

  ['fish walking a dog', () => {
    const s = scene(S, S, 'C').band(7, 31, 'D');
    for (let x = 2; x < 42; x += 7) s.circ(x, 7, 3.6, 'D');
    s.px('G', [2, 5], [3, 5], [2, 6], [16, 5], [17, 5], [16, 6], [30, 5], [31, 5], [23, 10], [24, 10], [23, 11], [35, 12], [36, 12], [35, 13], [27, 14], [28, 14], [27, 15], [22, 17], [23, 17], [38, 7], [37, 7], [2, 29], [3, 29], [1, 9], [1, 10]);
    s.band(31, 31, 'G').band(32, 39, 'A').px('N', [3, 34], [4, 34], [20, 38], [21, 38], [36, 38], [37, 38], [1, 38]);
    const fin = part().poly([[4, 9], [0, 14], [1, 24], [5, 23]], 'R').outline();
    fin.px('U', [2, 14], [2, 15], [2, 18], [3, 18], [2, 21], [3, 21]);
    const fish = part();
    capsule(fish, 9.5, 14, 10, 23, 6.3, 'M');
    fish.circ(10.5, 11.5, 6.8, 'M').ell(16, 14, 3.4, 2.8, 'M').poly([[4.5, 25], [15.5, 25], [11.5, 34], [8.5, 34]], 'M').poly([[10, 30], [2, 37], [10, 35], [18, 37]], 'M').outline();
    fish.swap('M', 'W', (x, y) => ((x - 16) / 6) ** 2 + ((y - 24) / 7) ** 2 <= 1);
    fish.edge('M', 'U', 'r', { against: 'K' }).edge('W', 'S', 'r', { against: 'K' });
    fish.px('U', [6, 18], [7, 19], [8, 18], [6, 22], [7, 23], [8, 22], [8, 26], [9, 27], [10, 26], [6, 35], [13, 35], [9, 32]);
    fish.circ(13, 10, 2.4, 'W').rect(14, 10, 14, 11, 'K').px('R', [19, 13], [19, 14], [18, 15], [19, 15], [8, 14], [9, 14]);
    const arm = part();
    capsule(arm, 11, 21, 17, 19, 1.7, 'M');
    arm.outline().edge('M', 'U', 'b', { against: 'K' });
    const hat = part().rect(4, 5, 15, 6, 'B').rrect(6, 1, 13, 5, 1, 'B').outline();
    hat.rect(6, 4, 13, 4, 'W');
    const dog = part().ell(28.5, 30, 5.6, 3.6, 'W');
    capsule(dog, 24, 30, 20.5, 27.5, 1.1, 'W');
    dog.rect(24, 31, 26, 35, 'W').rect(30, 31, 32, 35, 'W').outline();
    dog.edge('W', 'S', 'br', { against: 'K' });
    dog.swap('W', 'N', (x, y) => ((x - 26) / 2.6) ** 2 + ((y - 29) / 2.2) ** 2 <= 1);
    const dhead = part().circ(32, 21, 5.5, 'W').ell(32, 24, 4.6, 2.8, 'W').outline();
    dhead.edge('W', 'S', 'b', { against: 'K' });
    dhead.rows(29, 17, ['WWWWNNN', 'WWWWNNN', 'WKWWNKN', 'WKWWNKN', 'WWWWWNN', 'WWKKKWW', 'WWWKWWW', 'WKKKKKW', 'WWWRRWW', '.SSRRS.', '...RR..']);
    const ears = part().ell(26.5, 21, 1.3, 4, 'N').ell(37.5, 21, 1.3, 4, 'N').outline();
    s.draw(fin).draw(fish).draw(hat).draw(dog).draw(dhead).draw(ears);
    s.curve([18, 19], [21, 26], [27, 27], 'R').rect(27, 27, 31, 27, 'R').rect(34, 27, 35, 27, 'R');
    s.draw(arm);
    return s;
  }],

  ['fish on a bicycle', () => {
    const s = scene(S, S, 'Y').cloud(35, 7, 12, 'W').ell(4, 32, 17, 15, 'G').ell(33, 33, 17, 16, 'D');
    s.band(31, 39, 'S').band(30, 30, 'W').rect(3, 38, 8, 38, 'W').rect(17, 38, 22, 38, 'W').rect(31, 38, 36, 38, 'W').px('M', [1, 26], [2, 25], [2, 27], [3, 26], [37, 21], [38, 20], [38, 22], [39, 21]).px('Y', [2, 26], [38, 21]);
    const bike = part();
    for (const x of [8, 31]) {
      bike.circ(x, 30, 6.5, 'K').circ(x, 30, 4.7, 'S');
      bike.line(x - 4, 30, x + 4, 30, 'W').line(x, 26, x, 34, 'W').px('K', [x, 30], [x + 1, 30], [x - 1, 30], [x, 29], [x, 31]);
    }
    const frame = part().line(8, 30, 19, 31, 'B').line(8, 30, 15, 23, 'B').line(14, 21, 19, 31, 'B').line(15, 23, 28, 23, 'B').line(19, 31, 28, 23, 'B').line(31, 30, 27, 18, 'B').outline();
    frame.rect(26, 17, 31, 17, 'K').rect(26, 16, 31, 16, 'N').rect(25, 15, 32, 15, 'K').px('K', [32, 16], [25, 16]);
    frame.rect(10, 20, 17, 21, 'N').rect(10, 22, 16, 22, 'K').rect(10, 19, 17, 19, 'K').px('K', [9, 20], [9, 21], [18, 20], [18, 21]);
    const fish = part();
    rell(fish, 21, 11.5, 11, 7, -14, 'O').poly([[12, 12], [3, 7], [6, 14], [4, 21], [13, 16]], 'O').outline();
    fish.edge('O', 'R', 'b', { against: 'K', depth: 2 });
    fish.px('R', [6, 11], [7, 11], [8, 12], [7, 16], [8, 16], [6, 17], [21, 13], [22, 14], [23, 13], [21, 9], [22, 10], [23, 9], [19, 5], [20, 4], [21, 5]);
    fish.circ(27, 8.5, 2.7, 'W').rect(28, 8, 29, 9, 'K').px('W', [28, 8]).rect(25, 12, 27, 13, 'M').px('K', [31, 11], [30, 12], [29, 12]);
    const limb = part();
    capsule(limb, 24, 17, 28, 15.5, 1.2, 'O');
    capsule(limb, 18, 20, 21, 25, 1.4, 'O');
    capsule(limb, 21, 25, 19, 31, 1.3, 'O');
    capsule(limb, 18, 33, 22, 33, 1, 'O');
    limb.outline().edge('O', 'R', 'br', { against: 'K' });
    const scarf = part();
    scarf.curve([15, 6], [15, 12], [19, 18], 'R', 2);
    scarf.curve([15, 6], [11, 0], [8, 3], 'R', 2).curve([8, 3], [5, 6], [1, 2], 'R', 2).outline();
    scarf.edge('R', 'U', 'b', { against: 'K' });
    scarf.swap('R', 'W', (x) => x < 14 && x % 4 === 1).swap('R', 'W', (x, y) => x >= 14 && y % 4 === 1);
    s.draw(bike).draw(frame).draw(fish).draw(scarf).draw(limb);
    return s;
  }],

  ['fish gone fishing', () => {
    const s = scene(S, S, 'P').cloud(7, 24, 16, 'M').circ(32.5, 19, 9.4, 'Y');
    s.band(27, 39, 'B').rect(27, 29, 38, 29, 'Y').rect(29, 31, 36, 31, 'Y').rect(24, 30, 26, 30, 'C').rect(22, 33, 27, 33, 'C').rect(32, 34, 37, 34, 'C').rect(20, 37, 24, 37, 'C').rect(28, 38, 31, 38, 'C').rect(6, 35, 10, 35, 'C');
    const jetty = part().rect(2, 29, 4, 39, 'N').rect(14, 29, 16, 39, 'N').rect(-2, 27, 18, 29, 'A').outline();
    jetty.edge('N', 'U', 'r', { against: 'K' }).edge('A', 'N', 'b', { against: 'K' }).px('N', [4, 27], [4, 28], [10, 27], [10, 28], [15, 27], [15, 28]);
    const fish = part();
    capsule(fish, 9, 13, 9.5, 20, 6.2, 'G');
    fish.ell(15.5, 14, 2.8, 2.6, 'G');
    capsule(fish, 9.5, 23, 18, 24, 2.8, 'G');
    capsule(fish, 18, 24, 20.5, 28, 2, 'G');
    fish.poly([[19, 27], [17, 34], [21, 32], [26, 33], [23, 26]], 'G').outline();
    fish.swap('G', 'Y', (x, y) => ((x - 15) / 4.5) ** 2 + ((y - 20.5) / 4.5) ** 2 <= 1);
    fish.edge('G', 'D', 'br', { against: 'K' }).edge('Y', 'A', 'r', { against: 'K' });
    fish.px('D', [5, 17], [6, 18], [7, 17], [5, 21], [6, 22], [7, 21], [20, 30], [22, 30], [22, 31], [20, 29]);
    fish.circ(12, 12, 2.4, 'W').rect(13, 12, 14, 13, 'K').rect(10, 9, 14, 10, 'G').px('K', [10, 10], [11, 10], [12, 10], [13, 10], [14, 10]).px('R', [17, 14], [18, 14], [16, 15], [17, 15]).px('M', [8, 15], [9, 15], [8, 16], [9, 16]);
    const hat = part().ell(9.5, 7.6, 10, 1.7, 'A').rrect(4, 1, 14, 7, 3, 'A').outline();
    hat.edge('A', 'N', 'b', { against: 'K' }).rect(4, 5, 14, 6, 'R').px('W', [6, 2], [7, 2], [5, 3]);
    s.draw(jetty).draw(fish).draw(hat);
    s.line(16, 22, 34, 4, 'K', 2).line(16, 22, 34, 4, 'N').line(34, 4, 34, 15, 'K');
    const arm = part();
    capsule(arm, 11, 20, 17, 20, 1.6, 'G');
    arm.outline().edge('G', 'D', 'b', { against: 'K' });
    s.draw(arm);
    s.rows(27, 15, [
      '.KKKKKKK....',
      '.KAAAAAK....',
      '.KNNNNNK....',
      '.KNNNWWK....',
      '.KNNNNNK....',
      '.KNNNWWKKK..',
      '.KNNNNNNNNK.',
      '.KNNNNNNNNUK',
      '.KUUUUUUUUUK',
      '.KKKKKKKKKKK',
      '.KKKK.......']);
    s.px('C', [30, 27], [36, 26], [36, 27]);
    return s;
  }],

  ['snowman on the beach', () => {
    const s = scene(S, S, 'C').circ(38, 1, 6, 'Y').band(13, 18, 'B').band(19, 39, 'A');
    s.rect(32, 15, 36, 15, 'C').rect(1, 16, 4, 16, 'C').rect(37, 13, 39, 13, 'C').band(18, 18, 'W').px('N', [2, 37], [3, 37], [38, 24], [39, 24], [38, 37], [1, 24], [2, 24], [1, 31]);
    s.rect(6, 8, 7, 36, 'K').rect(6, 8, 6, 36, 'N');
    const shade = part().ell(12, 9, 13, 8.5, 'R').where((x, y) => y > 8, '.').outline();
    shade.swap('R', 'W', (x, y) => { const k = (x - 12) / Math.sqrt(Math.max(0.2, 1 - ((y - 9) / 8.5) ** 2)); return (k > -8.5 && k < -3.5) || (k > 3.5 && k < 8.5); });
    shade.edge('R', 'U', 'b', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    s.ell(23, 36.5, 15, 2.4, 'C').ell(20, 36.6, 8, 1, 'W');
    const chair = part().line(4, 18, 12, 32, 'O', 3).line(12, 32, 37, 32, 'O', 3).rect(13, 33, 14, 36, 'O').rect(34, 33, 35, 36, 'O').outline();
    chair.edge('O', 'R', 'b', { against: 'K' });
    const man = part().circ(30, 24, 7, 'W').circ(20.5, 23, 5.8, 'W').outline();
    crescent(man, 'W', 'S', 30, 24, 6.8, 6.8, 1.6);
    man.edge('W', 'S', 'b', { against: 'K' });
    man.px('S', [24, 28], [24, 29], [25, 30], [36, 21], [36, 22]).px('W', [28, 32], [29, 32], [28, 33], [33, 32], [21, 30], [21, 31]);
    man.rect(21, 20, 22, 21, 'K').rect(31, 21, 32, 22, 'K').px('S', [30, 26], [31, 27], [29, 25]);
    const head = part().circ(12.5, 17, 6, 'W').outline();
    crescent(head, 'W', 'S', 12.5, 17, 5.8, 5.8, 1.3);
    head.rows(7, 14, ['KKKKKKKKKKKK', '.KWKK..KWKK.', '.KKKK..KKKK.', '..KK....KK..']);
    head.rows(12, 17, ['OOO...', 'OOOOOO', 'RRR...']).px('K', [9, 19], [10, 20], [11, 21], [12, 21], [13, 21], [14, 21], [15, 20]);
    s.draw(chair).draw(man).draw(head).draw(shade);
    s.line(23, 24, 28, 17, 'K', 2).line(23, 24, 28, 17, 'N').px('N', [27, 16], [30, 17]);
    s.rows(26, 6, [
      '.....RR.',
      '....R...',
      'KKKKRKKK',
      'KWWWRWWK',
      'KOOOROOK',
      'KOOOOORK',
      '.KOOORK.',
      '.KOOORK.',
      '.KOOORK.',
      '..KKKK..']);
    s.rect(28, 16, 31, 16, 'N').px('N', [29, 17]);
    return s;
  }],

  ['penguin in the desert', () => {
    const s = scene(S, S, 'O').circ(33, 6, 5, 'Y').circ(33, 6, 3, 'W');
    s.px('Y', [26, 6], [25, 6], [28, 11], [27, 12], [33, 13], [33, 14], [38, 11], [39, 12], [28, 1], [27, 0]);
    s.ell(6, 34, 18, 9, 'A').ell(34, 37, 20, 12, 'A').band(32, 39, 'A').px('O', [2, 37], [3, 37], [4, 37], [35, 38], [36, 38], [37, 38], [23, 39], [24, 39]);
    const cactus = part().rrect(32, 17, 35, 35, 1, 'G').rect(28, 25, 32, 26, 'G').rect(28, 20, 29, 26, 'G').rect(35, 28, 39, 29, 'G').rect(38, 22, 39, 29, 'G').outline();
    cactus.edge('G', 'D', 'br', { against: 'K' }).px('D', [33, 19], [33, 22], [33, 25]).px('M', [32, 15], [33, 15], [34, 15], [33, 14], [34, 14], [35, 15], [28, 18], [29, 18], [38, 20], [39, 20]);
    const small = part();
    small.rrect(1, 21, 3, 33, 1, 'G').outline().edge('G', 'D', 'br', { against: 'K' }).px('M', [2, 19], [1, 19], [3, 19], [2, 18]);
    const feet = part().ell(11, 36.5, 3.4, 1.4, 'O').ell(20, 36.5, 3.4, 1.4, 'O').outline();
    feet.edge('O', 'R', 'b', { against: 'K' });
    const bird = part().ell(15, 26, 9, 10, 'V').ell(15.5, 12, 8, 8, 'V').rect(8, 12, 22, 24, 'V').outline();
    bird.ell(16.5, 27, 6.4, 8, 'W').ell(18.5, 13, 5, 5, 'W').rect(14, 17, 21, 21, 'W');
    bird.edge('W', 'C', 'br', { against: 'V' }).edge('V', 'B', 'l', { against: 'K' });
    bird.rect(17, 10, 18, 12, 'K').px('W', [18, 10]).rect(14, 14, 16, 15, 'M');
    const beak = part().poly([[21, 11], [21, 15], [24, 14], [28, 8]], 'O').outline();
    beak.edge('O', 'R', 'b', { against: 'K' });
    const left = part();
    capsule(left, 7, 20, 4, 28, 1.7, 'V');
    left.outline().edge('V', 'B', 'l', { against: 'K' });
    const right = part();
    capsule(right, 23, 20, 27, 27, 1.7, 'V');
    right.outline();
    const bag = part().rect(22, 30, 33, 36, 'R').outline();
    bag.edge('R', 'U', 'br', { against: 'K' }).rect(25, 28, 30, 28, 'K').px('K', [25, 29], [30, 29]).rect(24, 30, 24, 36, 'Y').rect(31, 30, 31, 36, 'Y');
    s.draw(cactus).draw(small).draw(feet).draw(bird).draw(beak).draw(left).draw(bag).draw(right);
    s.px('C', [5, 7], [5, 8], [4, 8], [3, 13], [3, 14], [2, 14], [25, 15], [25, 16], [24, 16]);
    return s;
  }],

  ['flowers growing down from a cloud', () => {
    const s = scene(S, S, 'B');
    for (const [x, y] of [[1, 24], [14, 29], [21, 25], [35, 27], [38, 32], [33, 34], [1, 36], [11, 37], [38, 14], [17, 29], [30, 30], [1, 14]]) s.rect(x, y, x, y + 1, 'C');
    const bloom = (x, y, kind, c, lo) => {
      const f = part().rect(x, 6, x, y, 'G').px('G', [x + 1, y - 2], [x + 2, y - 3], [x + 2, y - 2], [x - 1, y - 4], [x - 2, y - 5], [x - 2, y - 4]);
      if (kind === 'tulip') f.rows(x - 3, y, ['..ccc..', '.ccccc.', 'ccccccc', 'ccccccc', 'ccccccc', 'cc.c.cc'].map((r) => r.replaceAll('c', c)));
      else f.rows(x - 3, y, ['.WW.WW.', 'WWWWWWW', 'WWYYYWW', '.WYYYW.', 'WWYYYWW', 'WWWWWWW', '.WW.WW.']);
      f.outline();
      if (kind === 'tulip') f.edge(c, lo, 'r', { against: 'K' }).px('W', [x - 2, y + 2]); else f.px('O', [x + 1, y + 4], [x, y + 4], [x + 1, y + 3]);
      return f.px('D', [x, y - 1], [x + 2, y - 2], [x, y - 4], [x, 12]);
    };
    s.draw(bloom(5, 16, 'tulip', 'R', 'U')).draw(bloom(35, 17, 'tulip', 'M', 'R')).draw(bloom(20, 16, 'tulip', 'Y', 'O')).draw(bloom(12, 20, 'daisy')).draw(bloom(28, 21, 'daisy'));
    const cloud = part().circ(9, 6, 4.6, 'W').circ(17, 5, 5, 'W').circ(26, 5.4, 4.6, 'W').circ(32.5, 7, 3.6, 'W').rrect(2, 6, 37, 10, 2, 'W').outline();
    cloud.edge('W', 'S', 'b', { against: 'K', depth: 2 }).edge('W', 'S', 'r', { against: 'K' });
    cloud.px('K', [13, 4], [14, 5], [15, 5], [16, 4], [23, 4], [24, 5], [25, 5], [26, 4], [18, 6], [19, 7], [20, 7], [21, 6]).rect(11, 6, 12, 6, 'M').rect(27, 6, 28, 6, 'M');
    s.draw(cloud);
    const can = part().rrect(17, 31, 28, 38, 1, 'O');
    capsule(can, 17, 36, 9, 31, 1.1, 'O');
    can.rect(4, 29, 11, 30, 'Y').outline();
    can.edge('O', 'R', 'br', { against: 'K' }).rect(18, 33, 27, 33, 'Y').px('W', [18, 35], [18, 36]);
    const grip = part().curve([25, 31], [35, 27], [34, 32], 'O', 2).curve([34, 32], [33, 36], [27, 36], 'O', 2).outline();
    s.draw(grip).draw(can);
    s.px('C', [4, 26], [4, 27], [7, 25], [7, 26], [10, 26], [10, 27], [5, 23], [5, 24], [2, 24], [2, 25], [1, 28], [1, 29]);
    return s;
  }],

  ['sailing boat in the sky', () => {
    const s = scene(S, S, 'V').px('W', [3, 4], [9, 7], [36, 14], [2, 12], [28, 2], [13, 2], [5, 17], [35, 18]);
    s.circ(33, 7, 4.4, 'Y').circ(35, 5.6, 3.6, 'V');
    const sails = part().poly([[18, 2], [18, 14], [8, 14]], 'W').poly([[21, 1], [21, 14], [31, 14]], 'R').outline();
    sails.edge('W', 'S', 'b', { against: 'K' }).edge('R', 'U', 'b', { against: 'K' });
    sails.swap('R', 'W', (x, y) => y === 6 || y === 7 || y === 11 || y === 12);
    sails.rect(19, 1, 20, 16, 'N').rect(19, 0, 20, 0, 'K').px('O', [18, 1], [17, 1], [16, 2], [17, 2]);
    const hull = part().poly([[5, 16], [35, 16], [29, 25], [10, 25]], 'N').outline();
    hull.edge('N', 'U', 'br', { against: 'K' }).where((x, y) => (y === 17 || y === 18) && hull.get(x, y) === 'N', 'A');
    for (const x of [13, 19, 25]) hull.rect(x, 20, x + 1, 21, 'Y');
    s.draw(sails).draw(hull);
    const mist = part();
    for (const [x, y, r] of [[1, 22.5, 5], [8, 24.5, 3.4], [15, 25, 2.6], [21, 25.4, 3], [27, 25, 2.6], [33, 24, 3.8], [39, 22, 5]]) mist.circ(x, y, r, 'W');
    mist.edge('W', 'S', 'b', { depth: 2 });
    s.band(29, 39, 'B').band(29, 29, 'C').draw(mist);
    const swim = (x, y, c, lo) => s.rows(x, y, [
      '....KK..KKKK..',
      '...KlkKKccccK.',
      'KK.KllKccWKcK.',
      'KcKKlllccKKcKK',
      'KcccllccccccOO',
      '.KccccccccccOK',
      '..KcWWWWWccKK.',
      '...KKWWWKKK...',
      '.....KKK......'].map((r) => r.replaceAll('k', lo).replaceAll('c', c).replaceAll('l', lo)));
    swim(3, 31, 'Y', 'O');
    swim(22, 31, 'R', 'U');
    s.px('C', [18, 34], [19, 34], [18, 35], [19, 37], [37, 33], [38, 33], [37, 34], [38, 36], [1, 37], [2, 37], [1, 32], [20, 32]).px('W', [19, 35], [38, 34]);
    return s;
  }],

  ['mouse carrying an elephant', () => {
    const s = scene(S, S, 'R').stripes('U', 8, 2, { lean: 0, y1: 30 });
    s.band(32, 39, 'A').band(31, 31, 'Y');
    const tail = part().curve([34, 12], [38, 10], [37, 4], 'S', 1.6).outline();
    tail.rect(36, 2, 38, 4, 'V').px('K', [35, 3], [37, 1]);
    const el = part().ell(24, 13.5, 11.6, 9, 'S').rect(12, 16, 15, 22, 'S').rect(33, 13, 36, 22, 'S').outline();
    crescent(el, 'S', 'V', 24, 13.5, 11.4, 8.8, 1.1);
    el.edge('S', 'V', 'r', { against: 'K' }).px('W', [12, 22], [14, 22], [33, 22], [35, 22]);
    el.swap('S', 'B', (x, y) => x >= 24 && x <= 31 && y < 12).swap('S', 'Y', (x, y) => x >= 24 && x <= 31 && y === 12).swap('S', 'Y', (x, y) => x === 24 && y < 12);
    s.draw(tail).draw(el);
    const head = part().circ(12, 11, 6.6, 'S');
    head.curve([8, 14], [2, 16], [3, 8], 'S', 3).curve([3, 8], [3, 3], [6, 3], 'S', 2.6).outline();
    head.edge('S', 'V', 'b', { against: 'K' });
    head.px('V', [2, 10], [3, 10], [2, 7], [3, 7], [3, 13], [4, 12]).px('K', [8, 9], [9, 8], [10, 8], [11, 9]).rect(11, 11, 12, 11, 'M').rows(9, 13, ['KKKKK', 'KUMMK', '.KKK.']);
    const ear = part().ell(18, 10.5, 4.4, 6.6, 'S').outline();
    ear.ell(18, 10.5, 2.6, 4.6, 'M').edge('S', 'V', 'r', { against: 'K' });
    s.draw(head).draw(ear);
    s.curve([30, 37], [37, 38], [35, 32], 'M');
    s.rows(16, 23, [
      '..KKKK.....KKKK..',
      '..KWWWK...KWWWK..',
      '...KWWK...KWWK...',
      '.KKKKKK...KKKKKK.',
      'KWWWWWK...KWWWWWK',
      'KWMMMWKKKKKWMMMWK',
      'KWMMMWWWWWWWMMMWK',
      '.KWMWWWWWWWWWMWK.',
      '..KWWWKWWWKWWWK..',
      '..KWWWKWWWKWWWK..',
      '..KWMMWWKWWMMWK..',
      '...KWWWKWKWWWK...',
      '....KKWWWWWKK....',
      '...KWWWSSSWWWK...',
      '..KWWWKKKKKWWWK..',
      '..KKKKK...KKKKK..']);
    s.px('B', [13, 28], [13, 29], [12, 29], [35, 27], [35, 28], [36, 28], [14, 33], [14, 34], [13, 34]);
    return s;
  }],

  ['cart before the horse', () => {
    const s = scene(S, S, 'M').cloud(4, 6, 10, 'W').band(21, 39, 'Y');
    for (const [x, y] of [[1, 22], [22, 27], [1, 26], [21, 31], [37, 24]]) s.rect(x, y, x, y + 1, 'O').px('O', [x + 1, y]);
    s.band(33, 39, 'A').px('N', [1, 38], [2, 38], [18, 37], [19, 37], [36, 38], [37, 38], [23, 39], [24, 39]);
    // a carrot: its top at (x, y), its point at (tx, ty)
    const carrot = (x, y, tx, ty) => {
      const dx = tx - x, dy = ty - y, n = Math.hypot(dx, dy), px = -dy / n, py = dx / n, c = part();
      c.poly([[x + px * 1.7, y + py * 1.7], [x - px * 1.7, y - py * 1.7], [tx, ty]], 'O').outline();
      c.edge('O', 'R', 'r', { against: 'K' });
      const gx = x - (dx / n) * 2, gy = y - (dy / n) * 2;
      s.draw(c).px('G', [Math.round(gx), Math.round(gy)], [Math.round(gx + px * 1.4), Math.round(gy + py * 1.4)], [Math.round(gx - px * 1.4), Math.round(gy - py * 1.4)], [Math.round(gx - dx / n), Math.round(gy - dy / n)], [Math.round(x - dx / n), Math.round(y - dy / n)]);
    };
    carrot(36, 13, 37, 20);
    carrot(31, 12, 32, 19);
    carrot(26, 13, 28, 19);
    carrot(35, 4, 29, 6);
    carrot(26, 4, 23, 8);
    const cart = part().poly([[23, 17], [41, 17], [41, 25], [25, 25]], 'B').outline();
    cart.edge('B', 'V', 'b', { against: 'K' }).rect(24, 21, 39, 21, 'V').px('W', [25, 18], [26, 18], [25, 19]);
    const wheel = part().circ(32, 31, 6.4, 'N').circ(32, 31, 4.8, 'Y');
    wheel.rect(27, 31, 37, 31, 'N').rect(32, 26, 32, 36, 'N').line(29, 28, 35, 34, 'N').line(29, 34, 35, 28, 'N').rect(31, 30, 33, 32, 'R').outline();
    wheel.edge('N', 'U', 'br', { against: 'K' });
    const tail = part().curve([5, 23], [-1, 23], [1, 33], 'U', 2.4).outline();
    const far = part();
    capsule(far, 12, 28, 16, 36, 1.3, 'U');
    capsule(far, 15, 22, 22, 23, 1.3, 'U');
    far.outline();
    const mane = part().poly([[12, 2], [8, 5], [9, 8], [7, 10], [8, 13], [6, 15], [8, 19], [13, 17], [13, 4]], 'U').outline();
    const horse = part();
    capsule(horse, 8.5, 26, 13, 20, 4.6, 'N');
    capsule(horse, 7, 28, 5, 36, 1.5, 'N');
    capsule(horse, 13.5, 18, 13, 9, 2.6, 'N');
    horse.poly([[11, 6], [16, 5], [22, 11], [22, 15], [18, 15], [13, 13]], 'N').poly([[12, 6], [13, 1], [15, 5]], 'N').outline();
    horse.swap('N', 'A', (x, y) => x >= 19).edge('N', 'U', 'b', { against: 'K' });
    horse.px('K', [21, 12], [19, 14], [20, 14], [15, 8], [16, 9], [15, 10], [14, 8], [14, 10]).px('M', [13, 12], [14, 12]).rect(4, 36, 6, 37, 'K');
    s.draw(cart).draw(wheel).draw(tail).draw(mane).draw(far).draw(horse);
    const fore = part();
    capsule(fore, 14, 20, 22, 18.5, 1.4, 'N');
    fore.outline().rect(22, 17, 23, 20, 'K');
    s.draw(fore).rect(15, 36, 17, 37, 'K');
    s.px('W', [19, 3], [20, 4], [19, 4], [17, 1], [17, 2], [23, 13], [24, 11]);
    return s;
  }],

  ['sheep knitting', () => {
    const s = scene(S, S, 'U').dots('R', 6, 6, { x0: 2, y0: 2, y1: 30 });
    s.band(33, 39, 'B').band(32, 32, 'V').band(38, 38, 'V');
    const win = part().rect(31, 2, 38, 10, 'V').outline('W');
    win.rect(34, 2, 35, 10, 'W').rect(31, 6, 38, 6, 'W').rect(36, 3, 37, 4, 'Y').px('Y', [32, 8], [37, 9]);
    s.draw(win);
    const chair = part();
    chair.line(3, 7, 7, 31, 'N', 3).line(7, 30, 24, 30, 'N', 3).line(8, 31, 7, 36, 'N', 2).line(20, 31, 21, 36, 'N', 2).curve([0, 34], [16, 41], [33, 34], 'N', 2.2).outline();
    const legs = part();
    capsule(legs, 19, 28, 24, 30, 1.6, 'A');
    capsule(legs, 24, 30, 24.5, 33, 1.3, 'A');
    legs.outline().edge('A', 'N', 'b', { against: 'K' }).rect(23, 33, 26, 34, 'K');
    const body = part().ell(14, 23, 8, 6.6, 'W');
    for (let a = 0; a < 360; a += 40) body.circ(14 + Math.cos(rad(a)) * 6.4, 23 + Math.sin(rad(a)) * 5.4, 2.8, 'W');
    body.outline();
    crescent(body, 'W', 'S', 14, 23, 8.8, 7.8, 1.4);
    body.rows(8, 21, ['..SSS..', '.SMMMS.', 'SMMRMMS', 'SMMMMMS', '.MRMMM.', '..MMM..']);
    s.draw(chair).draw(legs).draw(body);
    const head = part().circ(14.5, 9, 2.6, 'W').circ(17, 6, 2.8, 'W').circ(21, 5, 2.8, 'W').circ(24.6, 7, 2.6, 'W').circ(26, 10, 2.2, 'W').rect(15, 7, 25, 12, 'W');
    head.outline();
    const ears = part();
    capsule(ears, 14, 12, 10.5, 13.5, 1.4, 'A');
    capsule(ears, 26.5, 12, 29.5, 13.5, 1.3, 'A');
    ears.outline().px('M', [11, 13], [12, 13], [29, 13], [28, 13]);
    const face = part().ell(20.4, 13, 4.7, 5.2, 'A').outline();
    face.edge('A', 'N', 'b', { against: 'K' });
    face.px('K', [16, 12], [17, 11], [18, 11], [19, 12], [22, 12], [23, 11], [24, 11], [25, 12], [20, 14], [21, 14], [19, 16], [20, 15], [21, 15], [22, 16]).px('M', [17, 14], [18, 14], [23, 14], [24, 14]);
    s.draw(head).draw(ears).draw(face);
    // the jumper hangs from one needle; the other works across it
    s.rows(26, 20, [
      '.KKKKKKKKKKKK',
      'KWWWSWWWWSWWW',
      'KWWWWWWWWWWWW',
      'KWWKWRWWRWKWW',
      'KWSKWRRRRWKSW',
      'KSSKWWRRWWKSS',
      '.KKKWWWWWWKKK',
      '...KSWSWSWK..',
      '...KSWSWSWK..',
      '...KKKKKKKK..']);
    s.rect(25, 19, 37, 19, 'Y').rect(25, 18, 37, 18, 'K').px('K', [24, 19]).rect(38, 18, 39, 20, 'O');
    s.line(25, 23, 35, 13, 'K', 2).line(25, 23, 35, 13, 'Y').rect(35, 12, 36, 13, 'O');
    const arm = part();
    capsule(arm, 18, 22, 24, 21.5, 1.6, 'W');
    arm.outline().edge('W', 'S', 'b', { against: 'K' }).rect(24, 20, 26, 23, 'K').px('S', [25, 21]);
    s.draw(arm);
    return s;
  }],

  ['worm with a bird on a hook', () => {
    const s = scene(S, S, 'C').cloud(38, 7, 9, 'W').band(31, 39, 'N').band(29, 31, 'G').dots('D', 5, 9, { x0: 2, y0: 31, y1: 31 });
    s.px('G', [1, 28], [2, 27], [3, 28], [21, 28], [22, 27], [23, 28], [33, 28], [34, 27], [35, 28], [38, 28]).rect(22, 35, 24, 36, 'A').rect(33, 37, 36, 38, 'A').rect(28, 34, 29, 34, 'A').rect(2, 36, 4, 37, 'A').rect(15, 38, 16, 38, 'A').px('D', [22, 30], [23, 30], [36, 30], [37, 30], [26, 30], [25, 31], [31, 31], [15, 30], [14, 31], [36, 31], [30, 31], [2, 31], [1, 31]);
    s.ell(7.5, 31, 6, 1.7, 'K').ell(18, 31, 3.2, 1.4, 'K');
    s.curve([18, 30], [17, 0], [31, 4], 'K', 3).curve([18, 30], [17, 0], [31, 4], 'N').line(31, 5, 31, 8, 'K');
    const worm = part();
    worm.curve([7, 32], [14, 24], [7.5, 17], 'M', 6.6).curve([7.5, 17], [4, 13], [7.5, 9], 'M', 6.6).circ(8, 8, 5.4, 'M');
    worm.where((x, y) => y > 31, '.').outline();
    worm.edge('M', 'R', 'r', { against: 'K' });
    worm.px('R', [9, 28], [10, 28], [11, 27], [9, 24], [10, 24], [11, 23], [7, 20], [8, 20], [9, 19], [5, 16], [6, 16], [7, 15]);
    worm.rows(6, 5, ['KKK.KKK', 'KWK.KWK', 'WWK.WWK']).px('K', [6, 10], [7, 11], [8, 11], [9, 11], [10, 10], [11, 9]).px('R', [4, 9], [5, 9]);
    const tip = part();
    capsule(tip, 18, 31, 18, 27, 1.8, 'M');
    capsule(tip, 18, 26, 20.5, 25, 1.2, 'M');
    tip.where((x, y) => y > 31, '.').outline().edge('M', 'R', 'r', { against: 'K' });
    s.draw(worm).draw(tip);
    const feet = part().rect(28, 27, 28, 30, 'O').rect(33, 27, 33, 30, 'O').px('O', [27, 30], [29, 30], [32, 30], [34, 30]).outline();
    const wings = part().poly([[26, 18], [23, 11], [21, 14], [20, 19], [24, 24]], 'R').poly([[35, 18], [38, 11], [40, 14], [41, 19], [37, 24]], 'R').outline();
    wings.edge('R', 'U', 'b', { against: 'K' }).px('U', [23, 15], [23, 16], [22, 18], [22, 19], [38, 15], [38, 16], [39, 18], [39, 19]);
    const bird = part().circ(30.5, 20.5, 6.4, 'R').poly([[29, 15], [28, 11], [31, 13], [33, 11], [33, 15]], 'R').outline();
    crescent(bird, 'R', 'U', 30.5, 20.5, 6.2, 6.2, 1);
    bird.circ(27.8, 18, 2.2, 'W').circ(33.2, 18, 2.2, 'W').px('K', [28, 18], [33, 18]).ell(30.5, 25, 3, 1.6, 'Y');
    bird.rows(28, 20, ['.KKKK.', 'KOOOOK', 'KOKKOK', 'KOOOOK', '.KKKK.']);
    s.draw(feet, 0, -3).draw(wings, 0, -3).draw(bird, 0, -3); // off the ground, dangling
    s.rows(30, 8, ['.S.', '.S.', '.SS', 'S.S', 'SSS']);
    s.px('R', [36, 25], [37, 25], [37, 26], [24, 26], [25, 27], [24, 27]);
    return s;
  }],

  ['hat wearing a boot', () => {
    const s = scene(S, S, 'Y').stripes('O', 8, 1, { lean: 0, y1: 33 });
    s.band(33, 39, 'G').band(33, 33, 'D').px('D', [2, 38], [3, 38], [36, 38], [37, 38]);
    const hat = part().poly([[8, 17], [31, 17], [29, 34], [10, 34]], 'V').ell(19.5, 35, 17.5, 2.8, 'V').outline();
    hat.edge('V', 'B', 'l', { against: 'K' }).edge('V', 'B', 't', { against: 'K' });
    hat.swap('V', 'R', (x, y) => y >= 30 && y <= 32 && x > 8 && x < 31).swap('B', 'R', (x, y) => y >= 30 && y <= 32 && x > 8 && x < 31);
    hat.edge('R', 'U', 'r', { against: 'K' });
    hat.circ(14, 22, 2.7, 'W').circ(25, 22, 4, 'Y').circ(25, 22, 2.7, 'W');
    for (const x of [12, 23]) hat.where((x1, y) => y < 21 && y > 18 && x1 >= x - 1 && x1 <= x + 5 && hat.get(x1, y) === 'W', 'B').rect(x, 21, x + 4, 21, 'K').rect(x + 2, 22, x + 3, 23, 'K');
    hat.px('Y', [29, 25], [29, 26], [29, 27], [29, 28], [29, 29]);
    hat.rows(11, 26, ['.....WWW.WWW.....', 'W...WWWWWWWWW...W', 'WWWWWWW...WWWWWWW', '.WWWW.......WWWW.']);
    hat.px('M', [11, 25], [12, 25], [20, 25], [21, 25]);
    const boot = part().rect(10, 2, 19, 14, 'N').ell(25, 11.5, 6.6, 4, 'N').rect(10, 8, 27, 14, 'N').outline();
    boot.rect(9, 15, 32, 16, 'U').rect(8, 15, 8, 17, 'K').rect(33, 15, 33, 16, 'K').rect(9, 17, 32, 17, 'K').rect(16, 16, 19, 16, 'K');
    boot.rect(9, 1, 20, 3, 'A').rect(9, 0, 20, 0, 'K').px('K', [8, 1], [8, 2], [8, 3], [21, 1], [21, 2], [21, 3]).rect(9, 4, 20, 4, 'K');
    boot.edge('N', 'U', 'r', { against: 'K' });
    boot.rect(16, 6, 20, 6, 'W').rect(18, 8, 21, 8, 'W').rect(21, 10, 23, 10, 'W').px('W', [15, 7], [22, 9], [24, 11], [24, 12]);
    boot.rect(11, 8, 14, 11, 'A').px('K', [10, 8], [12, 7], [15, 9], [13, 12], [10, 11], [15, 11]);
    boot.rect(27, 14, 32, 14, 'K').px('W', [28, 14], [30, 14]).px('M', [27, 10], [28, 10], [28, 11], [29, 11], [27, 11]).px('K', [26, 10], [27, 9], [28, 9], [29, 10], [30, 11], [26, 11], [27, 12], [28, 12], [29, 12]);
    s.draw(hat).draw(boot);
    return s;
  }],
];
