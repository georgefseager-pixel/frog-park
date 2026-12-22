// Froggle: the pond. 26 x 26.
import { scene, layer } from './draw.mjs';

const S = 26;
const part = () => layer(S, S);

// An ellipse turned by `deg` degrees (clockwise on screen).
const tilt = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A pointed blade (leaf, petal, feather) from (x0, y0) to (x1, y1), `wide` across its middle.
const blade = (l, x0, y0, x1, y1, wide, c) => {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / len2;
    if (t < 0 || t > 1) return false;
    const d = Math.abs((x - x0) * dy - (y - y0) * dx) / len;
    return d <= (wide / 2) * (1 - (2 * t - 1) ** 2) ** 0.7 + 0.2;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const sausage = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Mirror a little bitmap left to right, or turn it so that what faced right faces down.
const flipRows = (rows) => rows.map((r) => [...r].reverse().join(''));
const turnRows = (rows) => [...rows[0]].map((_, x) => rows.map((r) => r[x]).join(''));

export const pictures = [
  ['lily pad', () => {
    const s = scene(S, S, 'B');
    for (const [x, y, w] of [[1, 3, 4], [20, 5, 4], [0, 8, 2], [23, 10, 3], [1, 24, 3], [20, 24, 5]]) s.rect(x, y, x + w - 1, y, 'C');
    const pad = part().ell(12.5, 18, 11, 6, 'G');
    pad.poly([[13, 19], [16, 26], [22, 26]], '.');
    pad.outline().shade('G', 'D');
    pad.line(10, 19, 5, 18, 'D').line(11, 21, 8, 23, 'D').line(16, 18, 21, 17, 'D').px('Y', [3, 16], [4, 15], [5, 14], [6, 14], [3, 17]);
    const petal = (x0, y0, x1, y1, w) => blade(part(), x0, y0, x1, y1, w, 'M');
    const outer = petal(12.5, 14, 1.5, 10, 5).mirror(12.5).outline();
    outer.shade('M', 'R');
    const inner = petal(12.5, 14.5, 5.5, 2.5, 6).mirror(12.5).outline();
    inner.shade('M', 'R');
    const mid = petal(12.5, 15.4, 12.5, 0.4, 7.4).outline();
    mid.shade('M', 'R').px('W', [11, 5], [11, 6], [12, 4]);
    inner.px('W', [6, 5], [7, 5], [6, 6]);
    outer.px('W', [4, 10], [5, 10]);
    return s.draw(pad).draw(outer).draw(inner).draw(mid);
  }],

  ['dragonfly', () => {
    const s = scene(S, S, 'Y');
    const wings = part();
    tilt(wings, 6, 6.6, 5.2, 2, 14, 'W'); tilt(wings, 6.6, 12, 4.6, 1.8, -16, 'W');
    wings.mirror(12.5).outline().shade('W', 'C');
    wings.px('B', [2, 5], [3, 5], [3, 13], [4, 13]).mirror(12.5);
    const body = part().rect(12, 11, 13, 23, 'B').ell(12.5, 8.5, 2, 2.8, 'B').outline();
    for (let y = 13; y <= 23; y += 3) body.rect(12, y, 13, y, 'C');
    body.shade('B', 'V').px('C', [11, 7], [12, 6]);
    const head = part().circ(10.8, 3.6, 1.9, 'G').circ(14.2, 3.6, 1.9, 'G').rect(12, 3, 13, 5, 'B').outline();
    head.px('W', [10, 2], [14, 2]);
    return s.draw(wings).draw(body).draw(head).sprinkle('W', 9, 4, { only: 'Y', avoid: wings, clear: 2 });
  }],

  ['tadpoles', () => {
    const s = scene(S, S, 'C');
    s.circ(0, 26, 7, 'G').circ(0, 26, 5, 'D').circ(0, 26, 4, 'G');
    for (const [x, y, w] of [[19, 13, 5], [1, 1, 5], [20, 18, 3], [2, 11, 3], [9, 22, 2]]) s.rect(x, y, x + w - 1, y, 'B');
    const big = ['..............KKKKK....', '............KKVVVKKKK..', '...KK......KKVVKKWWKKK.', '..KKKKK...KKVKKKKWKKKKK', '.KK..KKKKKKKKKKKKKKKKKK',
      'KK.....KKKKKKKKKKWKKKKK', 'K..........KKKKKKWWKKK.', '............KKKKKKKKK..', '..............KKKKK....'];
    const mid = ['..........KKKK...', '..KK.....KKVWKK..', '.KKKK...KKVKWKKK.', 'KK..KKKKKKKKKKKKK', 'K.....KKKKKKWKKK.', '.........KKKWKK..', '..........KKKK...'];
    const small = ['.......KKK..', '.KK...KVWKK.', 'K.KKKKKKKKK.', '......KKWKK.', '.......KKK..'];
    s.rows(2, 2, big).rows(2, 13, flipRows(mid)).rows(12, 20, small);
    return s.px('W', [22, 13], [3, 20], [23, 1]);
  }],

  ['bulrushes', () => {
    const s = scene(S, S, 'C').circ(13, 11, 8, 'Y').band(22, 25, 'B');
    s.rect(0, 24, 3, 24, 'C').rect(14, 25, 17, 25, 'C').rect(21, 23, 25, 23, 'C').rect(7, 23, 10, 23, 'C');
    const stalks = part().rect(12, 12, 12, 25, 'G').rect(13, 12, 13, 25, 'D').rect(5, 15, 5, 25, 'G').rect(6, 15, 6, 25, 'D').rect(19, 13, 19, 25, 'G').rect(20, 13, 20, 25, 'D');
    const leaves = part();
    const leaf = (a, b, c) => leaves.curve([a[0] + 1, a[1]], [b[0] + 1, b[1]], [c[0] + 1, c[1]], 'D').curve(a, b, c, 'G');
    leaf([9, 25], [10, 17], [8, 13]); leaf([16, 25], [15, 18], [17, 15]); leaf([2, 25], [3, 19], [0, 16]); leaf([23, 25], [22, 18], [24, 14]);
    const heads = part().rrect(11, 3, 14, 12, 1, 'N').rrect(4, 8, 7, 15, 1, 'N').rrect(18, 5, 21, 13, 1, 'N').rect(12, 1, 13, 2, 'N').rect(5, 6, 6, 7, 'N').rect(19, 3, 20, 4, 'N').outline();
    heads.px('A', [11, 4], [11, 5], [11, 6], [12, 3], [4, 9], [4, 10], [5, 8], [18, 6], [18, 7], [19, 5]);
    return s.draw(stalks).draw(leaves).draw(heads);
  }],

  ['froggle', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 3, y0: 2 });
    const head = part().ell(12.5, 15.5, 9.4, 6.8, 'G').circ(7, 7.5, 3.6, 'G').circ(18, 7.5, 3.6, 'G');
    for (let a = -10; a <= 190; a += 20) head.circ(12.5 + 9.6 * Math.cos((a * Math.PI) / 180), 15.5 + 7 * Math.sin((a * Math.PI) / 180), 1.7, 'G');
    head.rows(10, 4, ['...G..', '.G.GG.', '.GGGG.', 'GGGGGG']);
    head.outline().shade('G', 'D');
    head.circ(7, 7.5, 2.5, 'W').circ(18, 7.5, 2.5, 'W').rect(7, 7, 8, 9, 'K').rect(17, 7, 18, 9, 'K').px('W', [7, 7], [17, 7]);
    head.arc(12.5, 13.5, 6.5, 4.2, 25, 155, 'K').px('K', [11, 12], [14, 12]);
    head.rect(3, 14, 4, 15, 'M').rect(21, 14, 22, 15, 'M');
    head.px('D', [6, 19], [7, 20], [8, 19], [17, 19], [18, 20], [19, 19], [12, 10], [13, 10]);
    return s.draw(head);
  }],

  ['fly', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 3, y0: 2 });
    const legs = part().line(9, 10, 5, 9, 'K').line(5, 9, 4, 5, 'K').line(9, 12, 4, 11, 'K').line(4, 11, 1, 13, 'K').line(10, 21, 9, 24, 'K').px('K', [8, 25]).mirror(12.5);
    const abdomen = part().ell(12.5, 18, 4, 5, 'V').outline();
    abdomen.rect(9, 17, 16, 17, 'S').rect(9, 20, 16, 20, 'S');
    const wings = part().poly([[9, 12], [5, 13], [1, 18], [1, 21], [4, 23], [8, 20], [10, 15]], 'W').mirror(12.5).outline();
    wings.shade('W', 'C');
    const thorax = part().ell(12.5, 11.5, 4.2, 3.6, 'S').outline();
    thorax.shade('S', 'V').rect(11, 9, 11, 13, 'V').rect(14, 9, 14, 13, 'V');
    const head = part().ell(9.5, 5.8, 2.2, 2.6, 'R').ell(15.5, 5.8, 2.2, 2.6, 'R').rect(11, 5, 14, 7, 'S').outline();
    head.glint(8, 4, 'M').glint(14, 4, 'M');
    return s.draw(legs).draw(abdomen).draw(wings).draw(thorax).draw(head);
  }],

  ['snail', () => {
    const s = scene(S, S, 'G').band(23, 25, 'D');
    s.px('D', [2, 3], [3, 4], [4, 3], [20, 2], [21, 3], [22, 2], [10, 1], [11, 2], [12, 1], [1, 12], [2, 13], [3, 12]);
    const body = part();
    sausage(body, 4, 20.5, 21, 20.5, 1.8, 'A'); sausage(body, 4.5, 19, 4.5, 13.5, 2, 'A');
    body.poly([[20, 19], [24, 22], [20, 22]], 'A').line(3, 12, 2, 8, 'A').line(6, 12, 7, 8, 'A').outline();
    body.shade('A', 'N').rect(1, 6, 2, 7, 'K').rect(7, 6, 8, 7, 'K').px('W', [1, 6], [7, 6]);
    body.px('K', [3, 15], [6, 15], [4, 17], [5, 17]).px('M', [2, 16], [7, 16]);
    const shell = part().circ(15, 12.5, 7.2, 'O').outline();
    shell.shade('O', 'R');
    const pts = [];
    for (let t = 0; t <= 1; t += 0.01) { const a = 2.4 - t * 4.2 * Math.PI, r = 5.4 * (1 - t); pts.push([15 + r * Math.cos(a), 12.5 + r * Math.sin(a)]); }
    shell.stroke(pts, 'N').glint(10, 8, 'Y', 3);
    return s.draw(body).draw(shell);
  }],

  ['ladybird', () => {
    const s = scene(S, S, 'Y');
    const leaf = blade(part(), 0, 25, 25, 0, 17, 'G').outline('D');
    leaf.line(3, 22, 22, 3, 'D');
    const legs = part().line(6, 9, 2, 7, 'K').line(5, 14, 1, 14, 'K').line(6, 19, 3, 22, 'K').mirror(12.5).line(10, 4, 8, 1, 'K').line(15, 4, 17, 1, 'K');
    const head = part().ell(12.5, 5.5, 4, 2.8, 'K').px('W', [9, 5], [10, 5], [15, 5], [16, 5], [10, 4], [15, 4]);
    const body = part().circ(12.5, 14, 8, 'R').outline();
    body.shade('R', 'U').rect(12, 7, 13, 22, 'K');
    for (const [x, y, r] of [[8, 10.5, 1.5], [7.5, 16, 1.6], [10, 20, 1.2]]) body.circ(x, y, r, 'K').circ(25 - x, y, r, 'K');
    body.glint(7, 8, 'M', 3);
    return s.draw(leaf).draw(legs).draw(head).draw(body);
  }],

  ['goldfish', () => {
    const s = scene(S, S, 'B').band(23, 25, 'A');
    s.px('C', [2, 5], [3, 4], [4, 5], [3, 6], [1, 10], [5, 1], [6, 1]).px('W', [3, 5]);
    const weed = part().curve([22, 25], [20, 21], [23, 17], 'G', 2).curve([3, 25], [5, 22], [2, 19], 'G', 2);
    const tail = part().poly([[17, 13], [23, 5], [24, 9], [22, 13], [24, 17], [23, 21]], 'Y').outline();
    tail.shade('Y', 'O').line(19, 12, 22, 8, 'O').line(19, 14, 22, 18, 'O');
    const fins = part().poly([[9, 8], [13, 3], [16, 5], [16, 9]], 'Y').poly([[10, 17], [12, 21], [15, 20], [14, 17]], 'Y').outline();
    fins.shade('Y', 'O');
    const body = part().ell(11, 12.5, 7.5, 5.4, 'O').outline();
    body.shade('O', 'R').ell(9, 15, 4, 1.6, 'Y').circ(6.5, 11, 1.8, 'W').rect(6, 11, 7, 12, 'K').px('W', [6, 11]);
    body.px('K', [3, 14], [4, 14]).px('R', [11, 10], [12, 11], [11, 12], [14, 9], [15, 10], [14, 11], [14, 13], [15, 14], [14, 15]).glint(8, 8, 'Y', 2);
    return s.draw(weed).draw(tail).draw(fins).draw(body);
  }],

  ['duckling', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 3, y0: 2 });
    s.ell(13, 23.5, 9, 1.6, 'C');
    const feet = part().rect(11, 21, 12, 22, 'O').rect(9, 23, 12, 23, 'O').rect(16, 21, 17, 22, 'O').rect(14, 23, 17, 23, 'O').outline();
    const body = part().ell(14.5, 16.5, 7, 5, 'Y').poly([[19, 13], [23, 10], [22, 15]], 'Y').outline();
    body.shade('Y', 'O');
    body.arc(15.5, 16, 3.6, 2.6, 20, 200, 'O');
    const beak = part().ell(3.5, 10.5, 2.4, 1.5, 'O').outline();
    beak.px('R', [3, 11], [4, 11], [5, 11]);
    const head = part().circ(9.5, 8.5, 5.4, 'Y').px('Y', [9, 2], [10, 1], [11, 2]).outline();
    head.shade('Y', 'O').rect(7, 7, 7, 8, 'K').px('W', [7, 7]).px('O', [10, 10], [11, 10]).glint(11, 5, 'W', 2);
    return s.draw(feet).draw(body).draw(head).draw(beak);
  }],

  ['swan', () => {
    const s = scene(S, S, 'V').band(19, 25, 'B');
    s.circ(21, 4.5, 2.6, 'Y').px('W', [2, 2], [12, 1], [16, 7], [1, 10], [24, 11]);
    for (const [x, y, w] of [[1, 21, 4], [20, 22, 5], [8, 24, 6], [0, 25, 3], [17, 20, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    const body = part().ell(14.5, 16, 8, 4, 'W').poly([[19, 14], [24, 10], [23, 16]], 'W').rect(0, 20, 25, 25, '.');
    body.curve([9, 16], [4, 13], [7, 9], 'W', 3).curve([7, 9], [10, 6], [7, 4], 'W', 3).circ(7, 4, 1.8, 'W').outline();
    body.shade('W', 'S');
    const wing = part().ell(16, 14.5, 5, 3, 'W').poly([[18, 12], [22, 9], [21, 14]], 'W').outline('S');
    wing.px('S', [14, 14], [15, 15], [17, 14], [18, 15]);
    const beak = part().poly([[5, 4], [2, 5], [2, 6], [5, 6]], 'O').outline().px('K', [5, 4], [6, 4]);
    body.px('K', [7, 4]);
    return s.draw(body).draw(wing).draw(beak).rect(6, 20, 21, 20, 'C');
  }],

  ['turtle', () => {
    const s = scene(S, S, 'Y').band(21, 25, 'B');
    s.rect(0, 23, 3, 23, 'W').rect(20, 24, 24, 24, 'W');
    const rock = part().ell(12.5, 21.5, 10.5, 3, 'S').outline();
    rock.shade('S', 'V').px('W', [5, 20], [6, 19], [7, 19]);
    const limbs = part().rect(5, 15, 7, 18, 'G').rect(16, 15, 18, 18, 'G').poly([[4, 14], [1, 16], [4, 16]], 'G');
    limbs.ell(21.5, 10.5, 2.8, 2.6, 'G').rect(19, 11, 21, 15, 'G').outline();
    limbs.shade('G', 'D').px('K', [22, 10], [22, 9]).px('W', [22, 9]).px('K', [22, 12], [23, 12]);
    const shell = part().ell(11.5, 15, 8.5, 8.5, 'N').rect(0, 16, 25, 25, '.').outline();
    shell.rect(3, 14, 20, 15, 'O').rrect(9, 8, 14, 12, 1, 'O').rrect(4, 10, 7, 12, 1, 'O').rrect(16, 10, 19, 12, 1, 'O');
    return s.draw(rock).draw(limbs).draw(shell);
  }],
];
