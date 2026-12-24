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
    s.band(31, 39, 'S').band(30, 30, 'W').rect(3, 38, 8, 38, 'W').rect(17, 38, 22, 38, 'W').rect(31, 38, 36, 38, 'W');
    const bike = part();
    for (const x of [8, 31]) {
      bike.circ(x, 30, 6.5, 'K').circ(x, 30, 4.7, 'S');
      bike.line(x - 4, 30, x + 4, 30, 'W').line(x, 26, x, 34, 'W').px('K', [x, 30], [x + 1, 30], [x - 1, 30], [x, 29], [x, 31]);
    }
    const frame = part().line(8, 30, 19, 31, 'B').line(8, 30, 15, 23, 'B').line(14, 21, 19, 31, 'B').line(15, 23, 28, 23, 'B').line(19, 31, 28, 23, 'B').line(31, 30, 27, 18, 'B').outline();
    frame.rect(26, 17, 31, 17, 'K').rect(26, 16, 31, 16, 'N').rect(25, 15, 32, 15, 'K').px('K', [32, 16], [25, 16]);
    frame.rect(10, 20, 17, 21, 'N').rect(10, 22, 16, 22, 'K').rect(10, 19, 17, 19, 'K').px('K', [9, 20], [9, 21], [18, 20], [18, 21]);
    const fish = part();
    rell(fish, 18.5, 12, 9.6, 7, -28, 'O').poly([[12, 13], [2, 10], [5, 16], [3, 23], [12, 18]], 'O').outline();
    crescent(fish, 'O', 'R', 18.5, 12, 8.6, 7, 1.6);
    fish.px('R', [4, 12], [5, 12], [6, 13], [5, 20], [6, 19], [7, 18], [7, 16], [8, 16]);
    fish.px('Y', [14, 12], [15, 13], [16, 12], [13, 15], [14, 16], [15, 15]);
    fish.circ(22.5, 8.5, 2.7, 'W').rect(23, 8, 24, 9, 'K').rect(20, 12, 22, 13, 'M').px('K', [27, 11], [26, 12], [25, 12], [24, 11]);
    const limb = part();
    capsule(limb, 22, 16, 27, 15.5, 1.3, 'O');
    capsule(limb, 18, 19, 21, 25, 1.4, 'O');
    capsule(limb, 21, 25, 19, 31, 1.3, 'O');
    capsule(limb, 18, 33, 22, 33, 1, 'O');
    limb.outline().edge('O', 'R', 'br', { against: 'K' });
    const scarf = part();
    scarf.curve([15, 6], [16, 12], [20, 17], 'R', 2);
    scarf.curve([15, 6], [12, 2], [8, 4], 'R', 2).curve([8, 4], [5, 7], [1, 3], 'R', 2).outline();
    scarf.edge('R', 'U', 'b', { against: 'K' });
    scarf.swap('R', 'W', (x) => x < 14 && x % 4 === 1).swap('R', 'W', (x, y) => x >= 14 && y % 4 === 1);
    s.draw(bike).draw(frame).draw(fish).draw(scarf).draw(limb);
    return s;
  }],

  ['fish gone fishing', () => {
    const s = scene(S, S, 'P').cloud(7, 24, 16, 'M').ell(27.5, 27, 6.5, 6.5, 'Y');
    s.band(27, 39, 'B').rect(23, 28, 33, 28, 'Y').rect(25, 30, 31, 30, 'Y').rect(35, 30, 38, 30, 'C').rect(22, 33, 27, 33, 'C').rect(32, 35, 37, 35, 'C').rect(20, 37, 24, 37, 'C').rect(28, 38, 31, 38, 'C').rect(6, 35, 10, 35, 'C');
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
    s.line(16, 22, 34, 4, 'K', 2).line(16, 22, 34, 4, 'N').line(34, 4, 34, 15, 'W');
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
    s.px('C', [30, 27], [30, 28], [35, 26], [35, 27], [33, 29]);
    return s;
  }],

  ['snowman on the beach', () => {
    const s = scene(S, S, 'C').circ(38, 1, 6, 'Y').band(13, 18, 'B').band(19, 39, 'A');
    s.rect(28, 15, 32, 15, 'C').rect(34, 17, 37, 17, 'C').rect(1, 16, 4, 16, 'C').band(18, 18, 'W').px('N', [2, 37], [3, 37], [36, 21], [37, 21], [38, 37], [33, 22], [1, 24]);
    s.rect(6, 8, 7, 36, 'K').rect(6, 8, 6, 36, 'N');
    const shade = part().ell(12, 10, 13, 9.5, 'R').where((x, y) => y > 9, '.').outline();
    shade.swap('R', 'W', (x, y) => { const k = (x - 12) / Math.sqrt(Math.max(0.2, 1 - ((y - 10) / 9.5) ** 2)); return (k > -8.5 && k < -3.5) || (k > 3.5 && k < 8.5); });
    shade.edge('R', 'U', 'b', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    s.ell(23, 36.5, 14, 2, 'C').ell(20, 36, 7, 1, 'W');
    const chair = part().line(4, 17, 12, 32, 'O', 3).line(12, 32, 37, 32, 'O', 3).rect(13, 33, 14, 36, 'O').rect(34, 33, 35, 36, 'O').outline();
    chair.edge('O', 'R', 'b', { against: 'K' });
    const man = part().circ(28.5, 24.5, 6.9, 'W').circ(19, 22.5, 5.6, 'W').rect(25, 28, 38, 30, 'W').outline();
    crescent(man, 'W', 'S', 28.5, 24.5, 6.7, 6.7, 1.6);
    man.edge('W', 'S', 'b', { against: 'K' });
    man.px('K', [19, 18], [22, 20], [27, 20]);
    const head = part().circ(12.5, 17, 5.4, 'W').outline();
    crescent(head, 'W', 'S', 12.5, 17, 5.2, 5.2, 1.3);
    s.draw(chair).draw(man).draw(head).draw(shade);
    return s;
  }],

  ['penguin in the desert', () => {
    const s = scene(S, S, 'O').circ(33, 6, 5, 'Y').circ(33, 6, 3, 'W');
    s.px('Y', [33, -1], [26, 6], [25, 6], [28, 11], [27, 12], [33, 13], [33, 14], [38, 11], [39, 12], [28, 1], [27, 0]);
    s.ell(6, 34, 18, 9, 'A').ell(34, 37, 20, 12, 'A').band(32, 39, 'A').px('N', [2, 37], [3, 37], [4, 37], [33, 37], [34, 37], [35, 37], [24, 38], [25, 38]);
    const cactus = part();
    capsule(cactus, 34, 18, 34, 34, 2.1, 'G');
    capsule(cactus, 34, 28, 38, 28, 1.1, 'G');
    capsule(cactus, 38, 28, 38, 23, 1.1, 'G');
    capsule(cactus, 34, 25, 30, 25, 1.1, 'G');
    capsule(cactus, 30, 25, 30, 21, 1.1, 'G');
    cactus.outline().edge('G', 'D', 'br', { against: 'K' });
    cactus.px('D', [34, 19], [34, 22], [34, 30], [33, 33]).px('M', [33, 15], [34, 15], [35, 15], [34, 14], [34, 16], [38, 21], [38, 20], [37, 21], [30, 19], [30, 18]);
    const small = part();
    capsule(small, 3, 21, 3, 32, 1.6, 'G');
    small.outline().edge('G', 'D', 'br', { against: 'K' }).px('M', [3, 18], [2, 18], [4, 18], [3, 17]);
    const bird = part().ell(16, 25, 8.2, 10, 'V').ell(16.5, 13, 7.4, 7.4, 'V').outline();
    bird.ell(17, 27, 5.6, 7.4, 'W').ell(18.5, 14, 5, 4.6, 'W');
    s.draw(cactus).draw(small).draw(bird);
    return s;
  }],
];
