// ILC: winter wonderland. 34 x 34.
import { scene, layer } from './draw.mjs';

const S = 34;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Copies the top half onto the bottom, about a horizontal line (16.5 mirrors rows 0..16 onto 33..17).
const mirrorY = (l, axis) => {
  for (let y = 0; y < axis; y++) { const m = Math.round(2 * axis - y); if (m !== y && m < l.h) l.g[m] = l.g[y].slice(); }
  return l;
};

// A fluffy ball: a circle with little bumps all round its edge.
const fluff = (l, cx, cy, r, c, n = 8, bump = 1.3) => {
  l.circ(cx, cy, r, c);
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) * 2 * Math.PI) / n; l.circ(cx + Math.cos(a) * r, cy + Math.sin(a) * r, bump, c); }
  return l;
};

// Rolling snow: fills everything below a gentle wave whose mean height is row y.
const drift = (l, y, c, amp = 1.2, freq = 0.4, phase = 0) => l.where((x, yy) => yy >= y + Math.round(amp * Math.sin(x * freq + phase)), c);

// Round shading: every `base` cell outside an ellipse (give one a little smaller than the
// shape and pulled up and left) turns into `to`, which leaves a crescent on the lower right.
const moon = (l, base, to, cx, cy, rx, ry) => l.where((x, y) => l.get(x, y) === base && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1, to);

export const pictures = [
  ['snowman', () => {
    const s = scene(S, S, 'C').dots('W', 8, 7, { x0: 3, y0: 3, y1: 22 });
    drift(s, 29, 'W', 1.5, 0.22, 2);
    s.ell(21, 32.6, 9, 1.2, 'S');
    const arms = part().line(9, 23, 3, 16, 'N', 1.6).line(5, 18, 2, 19, 'N').line(24, 23, 30, 16, 'N', 1.6).line(28, 18, 31, 19, 'N');
    const body = part().circ(16.5, 24.5, 8.5, 'W').outline();
    moon(body, 'W', 'S', 15, 23, 8, 8).rect(16, 23, 17, 24, 'K').rect(16, 27, 17, 28, 'K');
    const head = part().circ(16.5, 12.5, 6.5, 'W').outline();
    moon(head, 'W', 'S', 15.5, 11.5, 6.2, 6.2).rect(13, 10, 14, 11, 'K').rect(19, 10, 20, 11, 'K');
    head.rows(16, 13, ['OOOOO', 'OOOR.']).px('K', [13, 15], [15, 16], [17, 16], [19, 15]).px('M', [10, 14], [11, 14], [12, 14], [21, 14], [22, 14]);
    const scarf = part().rrect(10, 18, 23, 19, 1, 'R').rect(20, 20, 22, 25, 'R').px('R', [20, 26], [22, 26]).outline();
    scarf.shade('R', 'U').rect(20, 22, 22, 22, 'W').rect(20, 24, 22, 24, 'W');
    const hat = part().rect(10, 5, 23, 6, 'V').rect(12, 1, 21, 4, 'V').outline();
    hat.rect(12, 3, 21, 4, 'R').px('S', [13, 1], [14, 1], [13, 2], [11, 5], [12, 5]);
    return s.draw(arms).draw(body).draw(head).draw(scarf).draw(hat);
  }],

  ['snowflake', () => {
    const s = scene(S, S, 'V').band(25, 27, 'P');
    drift(s, 28, 'B', 1.2, 0.3, 0);
    s.circ(4.5, 4.5, 3, 'Y').circ(6, 3.4, 2.5, 'V').px('Y', [28, 3], [30, 8], [1, 13], [32, 14], [9, 1], [24, 1]);
    const pines = part().rows(1, 23, ['...D...', '..DDD..', '.DDDDD.', '..DDD..', '.DDDDD.', 'DDDDDDD', '...D...']).rows(26, 24, ['...D...', '..DDD..', '.DDDDD.', '..DDD..', '.DDDDD.', 'DDDDDDD', '...D...']);
    pines.px('C', [4, 23], [3, 24], [2, 25], [29, 24], [28, 25], [27, 26]);
    const f = part().rect(16, 2, 17, 16, 'W');
    for (let k = 0; k <= 13; k++) f.rect(17 + k, 15 - (k >> 1), 17 + k, 16 - (k >> 1), 'W');
    f.line(18, 6, 22, 4, 'W').rect(26, 7, 26, 10, 'W').px('W', [27, 13], [28, 13], [29, 14], [30, 14]);
    f.flipX().mirror(16.5);
    mirrorY(f, 16.5);
    f.circ(16.5, 16.5, 3, 'W').outline();
    f.shade('W', 'C').px('C', [16, 16], [17, 17]).px('B', [17, 16], [16, 17]);
    return s.draw(pines).draw(f);
  }],

  ['mittens', () => {
    const s = scene(S, S, 'C').dots('W', 7, 7, { x0: 3, y0: 2 });
    const mitten = (flip) => {
      const thumb = capsule(part(), 6, 20, 3.4, 15.5, 2.1, 'R');
      const hand = capsule(part(), 10.2, 8.5, 11.2, 21.5, 5, 'R');
      hand.rows(7, 10, ['...W...', '.W.W.W.', '..WWW..', 'WWWWWWW', '..WWW..', '.W.W.W.', '...W...']);
      const cuff = part().poly([[5.5, 25], [16.5, 24], [17, 29], [6, 30]], 'W');
      cuff.where((x, y) => cuff.get(x, y) === 'W' && x % 3 === 1, 'S');
      if (flip) { thumb.flipX(); hand.flipX(); cuff.flipX(); }
      thumb.outline().shade('R', 'U');
      hand.outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
      hand.swap('R', 'G', (x, y) => y >= 20 && y <= 21).swap('U', 'D', (x, y) => y >= 20 && y <= 21);
      hand.px('M', flip ? [20, 6] : [8, 6], flip ? [20, 7] : [8, 7], flip ? [21, 5] : [9, 5]);
      cuff.outline().edge('W', 'S', 'b', { against: 'K' });
      return part().draw(thumb).draw(hand).draw(cuff);
    };
    return s.draw(mitten(false)).draw(mitten(true));
  }],

  ['bobble hat', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3 });
    const hat = part().ell(16.5, 22, 11.5, 13, 'P').rect(0, 25, 33, 33, '.');
    hat.swap('P', 'M', (x, y) => y === 13 || y === 14 || y === 21 || y === 22);
    hat.where((x, y) => hat.get(x, y) === 'P' && y >= 16 && y <= 19 && (y - 16 === [2, 1, 0, 1][x % 4] || y - 17 === [2, 1, 0, 1][x % 4]), 'W');
    hat.outline();
    for (const [c, lo] of [['P', 'V'], ['M', 'R'], ['W', 'S']]) moon(hat, c, lo, 14.5, 21, 11, 13);
    hat.px('M', [9, 12], [10, 11], [11, 10]);
    const brim = part().rrect(3, 24, 30, 31, 2, 'M');
    brim.where((x, y) => brim.get(x, y) === 'M' && x % 3 === 1, 'R').outline();
    brim.edge('M', 'R', 'b', { against: 'K' });
    const pom = fluff(part(), 16.5, 6, 4, 'W', 9, 1.2).outline();
    moon(pom, 'W', 'S', 15.5, 5, 4.2, 4.2);
    return s.draw(hat).draw(brim).draw(pom);
  }],

  ['scarf', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 2, y0: 3 });
    const antler = part().rows(1, 1, ['.N...N..', '.N...N..', '.NN.NN..', '..NNN...', '...NN...', '...NNN..', '....NNN.', '.....NNN']).mirror(16.5).outline();
    const body = part().ell(16.5, 32, 12, 6, 'G').outline();
    moon(body, 'G', 'D', 14.5, 30, 12, 7);
    const head = part().ell(16.5, 16.5, 10.5, 7.5, 'G').circ(11, 10, 4, 'G').circ(22, 10, 4, 'G').outline();
    moon(head, 'G', 'D', 15, 14, 11.5, 9.5);
    head.circ(11, 10, 2.6, 'W').circ(22, 10, 2.6, 'W').rect(11, 9, 12, 11, 'K').rect(21, 9, 22, 11, 'K').px('W', [11, 9], [21, 9]);
    head.curve([11, 18], [16.5, 22], [22, 18], 'K').px('M', [7, 17], [8, 17], [25, 17], [26, 17]).px('D', [15, 15], [18, 15]);
    const sc = part().rrect(4, 22, 29, 27, 2, 'R').rect(20, 26, 25, 31, 'R');
    sc.where((x, y) => sc.get(x, y) === 'R' && (x + y) % 6 < 2, 'W');
    sc.px('Y', [20, 32], [22, 32], [24, 32], [20, 33], [22, 33], [24, 33]).outline();
    sc.shade('R', 'U');
    return s.draw(antler).draw(body).draw(head).draw(sc);
  }],

  ['ice skates', () => {
    const s = scene(S, S, 'P').dots('M', 8, 7, { x0: 3, y0: 3, y1: 24 }).band(27, 33, 'C');
    s.rect(1, 31, 9, 31, 'W').rect(20, 32, 30, 32, 'W').rect(12, 30, 16, 30, 'W').rect(0, 27, 33, 27, 'W');
    const sk = part().rect(9, 4, 18, 22, 'W').poly([[18, 10], [25, 15], [18, 19]], 'W').circ(24.5, 18.5, 4, 'W').rect(9, 18, 25, 22, 'W');
    sk.rect(8, 23, 28, 23, 'N').rect(8, 24, 13, 25, 'N').rect(10, 26, 12, 27, 'S').rect(22, 24, 24, 27, 'S');
    sk.rect(6, 28, 30, 28, 'S').rect(7, 29, 29, 29, 'S').px('S', [31, 27], [30, 27]).outline();
    sk.shade('W', 'S', { depth: 2 }).rect(9, 4, 18, 5, 'M');
    sk.rect(15, 7, 17, 7, 'R').rect(15, 9, 17, 9, 'R').rect(15, 11, 17, 11, 'R').rect(18, 13, 20, 13, 'R').rect(21, 15, 23, 15, 'R');
    sk.rect(6, 28, 30, 28, 'W').px('W', [31, 27]);
    return s.draw(sk).twinkle(30, 5, 'Y').twinkle(4, 12, 'Y');
  }],

  ['sledge', () => {
    const s = scene(S, S, 'Y');
    s.circ(6.5, 5.5, 3.4, 'W').rect(14, 3, 22, 3, 'W').rect(18, 5, 27, 5, 'W');
    drift(s, 15, 'W', 1.6, 0.25, 0.5);
    s.rows(0, 8, ['...D...', '..WDD..', '.WWDDD.', '..DDD..', '.WDDDD.', 'WWDDDDD', '..DDDD.', 'WWDDDDD', '...N...']).rows(26, 6, ['...D...', '..WDD..', '.WWDDD.', '..DDD..', '.WDDDD.', 'WWDDDDD', '..DDDD.', 'WWDDDDD', '...N...']);
    s.ell(16, 30, 14, 1.4, 'S').rect(0, 26, 1, 26, 'S').rect(0, 29, 0, 29, 'S');
    const far = part().curve([27, 21], [33.5, 21.5], [31, 14], 'R', 2).outline();
    far.shade('R', 'U');
    const sl = part().rect(3, 27, 23, 28, 'R').px('R', [2, 26], [3, 26]).curve([23, 27.5], [30.5, 28], [27, 21], 'R', 2);
    sl.rect(7, 22, 8, 26, 'R').rect(19, 22, 20, 26, 'R').poly([[8, 12], [29, 12], [25, 19], [4, 19]], 'A').rect(4, 20, 25, 21, 'N').outline();
    sl.shade('R', 'U');
    sl.where((x, y) => sl.get(x, y) === 'A' && (y === 14 || y === 17), 'N').px('W', [9, 12], [10, 12], [11, 12], [8, 13]);
    sl.where((x, y) => sl.get(x, y) === 'A' && sl.get(x + 1, y) === 'K', 'N').px('K', [10, 20], [10, 21], [18, 20], [18, 21]);
    const rope = part().curve([26, 23], [31, 31], [22, 31.5], 'N').curve([22, 31.5], [17, 32], [16, 30], 'N');
    return s.draw(far).draw(sl).draw(rope);
  }],

  ['igloo', () => {
    const s = scene(S, S, 'O');
    s.circ(5.5, 9.5, 4.2, 'Y').rect(17, 3, 28, 3, 'M').rect(21, 5, 33, 5, 'M').rect(0, 2, 6, 2, 'M').rect(24, 9, 33, 9, 'M');
    drift(s, 27, 'W', 1, 0.3, 1);
    s.ell(27, 31, 7, 1.2, 'C').rect(1, 30, 4, 30, 'C').rect(6, 32, 10, 32, 'C');
    const dome = part().ell(16.5, 27, 14, 15, 'W').rect(0, 28, 33, 33, '.').outline();
    for (const y of [16, 20, 24]) dome.where((x, yy) => yy === y && dome.get(x, yy) === 'W', 'S');
    dome.rect(16, 13, 16, 15, 'S').rect(10, 17, 10, 19, 'S').rect(23, 17, 23, 19, 'S').rect(6, 21, 6, 23, 'S').rect(27, 21, 27, 23, 'S').rect(5, 25, 5, 27, 'S').rect(28, 25, 28, 27, 'S');
    moon(dome, 'W', 'C', 14.5, 25, 13.5, 14.5);
    const arch = part().rrect(9, 17, 24, 27, 7, 'W').outline();
    arch.rrect(12, 20, 21, 27, 5, 'K').ell(16.5, 27.5, 3.6, 3, 'O').ell(16.5, 28, 2.2, 2, 'Y');
    arch.px('S', [16, 17], [16, 18], [16, 19], [10, 22], [11, 22], [22, 22], [23, 22]);
    const flag = part().rect(16, 5, 16, 11, 'K').poly([[17, 5], [21, 6.5], [17, 8]], 'R').outline();
    return s.draw(flag).draw(dome).draw(arch);
  }],

  ['penguin', () => {
    const s = scene(S, S, 'M').band(22, 33, 'B');
    s.circ(28, 5.5, 3.2, 'Y').cloud(6, 7, 9, 'W').rows(0, 18, ['..W...', '.WWC..', 'WWWCC.', 'WWWCCC']).rows(27, 19, ['..W...', '.WWC..', 'WWWCCC']);
    s.rect(1, 25, 4, 25, 'C').rect(28, 24, 32, 24, 'C').rect(0, 28, 2, 28, 'C').rect(30, 27, 33, 27, 'C');
    const floe = part().ell(16.5, 31, 15, 3, 'W').outline();
    floe.shade('W', 'C');
    const feet = part().ell(12, 30.5, 3, 1.6, 'O').ell(21, 30.5, 3, 1.6, 'O').outline();
    const wings = part();
    rell(wings, 6.5, 20, 2.6, 6.5, 18, 'V');
    rell(wings, 26.5, 20, 2.6, 6.5, -18, 'V');
    wings.outline();
    const b = part().ell(16.5, 17.5, 10, 12.5, 'V').outline();
    b.arc(16.5, 17.5, 8.4, 10.8, 195, 250, 'B').ell(16.5, 21, 7, 8.5, 'W').circ(13, 13, 3.8, 'W').circ(20, 13, 3.8, 'W');
    moon(b, 'W', 'S', 15, 19, 7.2, 10);
    b.rect(12, 11, 13, 13, 'K').rect(20, 11, 21, 13, 'K').px('W', [12, 11], [20, 11]).rows(15, 14, ['OOOO', 'OOOO', '.OO.']).px('Y', [15, 14], [16, 14]);
    b.px('M', [10, 15], [11, 15], [22, 15], [23, 15]);
    return s.draw(floe).draw(feet).draw(wings).draw(b);
  }],

  ['polar bear', () => {
    const s = scene(S, S, 'B').dots('C', 8, 7, { x0: 2, y0: 2, y1: 24 });
    s.twinkle(29, 4, 'Y').twinkle(4, 15, 'Y').px('W', [29, 4], [4, 15]);
    drift(s, 29, 'C', 1, 0.3, 0);
    s.rect(1, 31, 5, 31, 'W').rect(27, 32, 32, 32, 'W');
    const ears = part().circ(8.5, 5.5, 3.2, 'W').circ(24.5, 5.5, 3.2, 'W').outline();
    ears.circ(8.5, 5.5, 1.5, 'M').circ(24.5, 5.5, 1.5, 'M');
    const body = part().ell(16.5, 26.5, 11.5, 9, 'W').outline();
    moon(body, 'W', 'S', 14.5, 24.5, 11.5, 9);
    const arms = part().ell(8.5, 26, 2.8, 4.5, 'W').ell(24.5, 26, 2.8, 4.5, 'W').outline();
    arms.shade('W', 'S');
    const paws = part().ell(11.5, 31.5, 3.6, 2.2, 'W').ell(21.5, 31.5, 3.6, 2.2, 'W').outline();
    paws.px('S', [10, 32], [12, 32], [21, 32], [23, 32]);
    const head = part().ell(16.5, 11.5, 10, 8, 'W').outline();
    moon(head, 'W', 'S', 15.5, 10.5, 9.8, 7.8);
    head.rect(11, 9, 12, 10, 'K').rect(21, 9, 22, 10, 'K').px('W', [11, 9], [21, 9]);
    head.rows(15, 12, ['KKKK', '.KK.']).px('M', [8, 13], [9, 13], [10, 13], [23, 13], [24, 13], [25, 13]);
    const fish = part().ell(15, 17.5, 6.5, 2.6, 'O').poly([[20, 17.5], [25, 14.5], [25, 20.5]], 'O').outline();
    fish.px('K', [11, 17]).px('W', [11, 16]).rect(11, 19, 19, 19, 'Y').px('Y', [12, 18], [13, 18], [14, 18], [24, 16], [24, 19]);
    return s.draw(ears).draw(body).draw(arms).draw(paws).draw(head).draw(fish);
  }],

  ['arctic fox', () => {
    const s = scene(S, S, 'P').dots('W', 8, 7, { x0: 5, y0: 3, y1: 26 });
    s.circ(28.5, 5.5, 3, 'Y').circ(27.2, 4.6, 2.4, 'P');
    drift(s, 29, 'C', 1.2, 0.3, 0);
    s.rect(0, 32, 5, 32, 'B').rect(27, 31, 33, 31, 'B');
    const tail = capsule(part(), 25, 29, 28, 16, 4.4, 'W').outline();
    tail.shade('W', 'S', { depth: 2 }).px('S', [25, 19], [26, 20], [27, 19], [28, 20], [29, 19]);
    const body = capsule(part(), 15, 17, 17, 27, 5.5, 'W').circ(21.5, 27, 5.5, 'W').ell(12, 31.5, 3, 1.6, 'W').ell(18, 31.5, 3, 1.6, 'W').outline();
    body.shade('W', 'S').px('S', [14, 30], [14, 31]).arc(22, 28.5, 5, 5, 195, 265, 'S');
    const ears = part().poly([[7, 8], [7.5, 1], [12, 5.5]], 'W').poly([[13.5, 5.5], [17, 1], [19, 9]], 'W').outline();
    ears.px('M', [8, 4], [8, 5], [9, 5], [8, 6], [9, 6], [16, 4], [16, 5], [17, 5], [17, 6], [16, 6]);
    const head = part().circ(12.5, 12, 6.5, 'W').poly([[8, 10], [1.5, 15.5], [2, 17], [10, 19]], 'W').poly([[14, 17], [12, 21], [17.5, 18]], 'W').outline();
    head.where((x, y) => head.get(x, y) === 'W' && x > 9 && ((x - 11.5) / 7.2) ** 2 + ((y - 11) / 7.2) ** 2 > 1, 'S');
    head.px('K', [8, 11], [8, 12], [13, 11], [13, 12], [2, 15], [3, 15], [2, 16], [3, 16], [5, 18], [6, 18], [7, 19]).px('M', [10, 15], [11, 15], [15, 14], [16, 14]);
    return s.draw(tail).draw(body).draw(ears).draw(head);
  }],

  ['pine tree', () => {
    const s = scene(S, S, 'C').dots('W', 8, 6, { x0: 1, y0: 13, y1: 25 });
    s.circ(5.5, 5.5, 3.2, 'Y').cloud(27, 8, 9, 'W');
    drift(s, 28, 'W', 1.2, 0.3, 2);
    s.ell(21, 31.6, 10, 1.3, 'S');
    const trunk = part().rect(15, 27, 18, 31, 'N').outline();
    trunk.rect(18, 27, 18, 31, 'K');
    const tier = (ay, by, hw) => {
      const t = part().poly([[16.5, ay], [16.5 - hw, by], [16.5 + hw, by]], 'G');
      t.where((x, y) => y === by && (x + 1) % 4 === 0, '.').outline();
      t.where((x, y) => t.get(x, y) === 'G' && x - 16.5 > (y - ay) * 0.15 + 0.5, 'D');
      t.edge('G', 'W', 't', { against: 'K', depth: 3 }).edge('D', 'W', 't', { against: 'K', depth: 2 }).edge('D', 'S', 't', { against: 'W' });
      return t;
    };
    return s.draw(trunk).draw(tier(14, 27, 13.5)).draw(tier(7, 19, 10)).draw(tier(1, 11, 6.5));
  }],

  ['log cabin', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 2], [10, 5], [15, 1], [30, 3], [20, 4], [7, 10]).twinkle(12, 3, 'Y').px('Y', [31, 9], [1, 6]);
    s.poly([[2.5, 9], [-3, 26], [8, 26]], 'D').poly([[30.5, 8], [25, 26], [36, 26]], 'D');
    s.px('W', [2, 9], [3, 9], [1, 12], [2, 13], [4, 13], [0, 16], [1, 17], [3, 17], [30, 8], [31, 8], [29, 11], [30, 12], [32, 12], [31, 16], [33, 16], [29, 15]);
    drift(s, 30, 'W', 1, 0.3, 0);
    s.poly([[14, 31], [19, 31], [23, 33], [10, 33]], 'S');
    const smoke = part().circ(24, 4.5, 1.7, 'S').circ(26.5, 2.5, 2, 'S').circ(29.5, 1, 1.6, 'S').px('W', [26, 1], [27, 1], [26, 2], [23, 4], [24, 3]);
    const chim = part().rect(22, 8, 25, 17, 'S').rect(21, 6, 26, 7, 'W').outline();
    chim.px('V', [23, 9], [25, 11], [22, 12], [24, 13]);
    const wall = part().rect(4, 20, 29, 30, 'N').poly([[16.5, 10], [5, 20], [28, 20]], 'N');
    wall.where((x, y) => wall.get(x, y) === 'N' && y % 3 === 1, 'U').where((x, y) => wall.get(x, y) === 'N' && (x === 4 || x === 29), 'A').outline();
    for (const x of [5, 22]) wall.rect(x, 21, x + 6, 27, 'K').rect(x + 1, 22, x + 5, 26, 'Y').rect(x + 3, 22, x + 3, 26, 'N').rect(x + 1, 24, x + 5, 24, 'N').px('W', [x + 1, 22]);
    wall.rect(13, 22, 20, 30, 'K').rect(14, 23, 19, 30, 'R').rect(19, 23, 19, 30, 'U').rect(14, 26, 18, 26, 'U').px('Y', [17, 27]);
    wall.rect(15, 14, 18, 17, 'K').rect(16, 15, 17, 16, 'Y');
    const roof = part().line(16.5, 9, 1, 21.5, 'W', 3.6).line(16.5, 9, 32, 21.5, 'W', 3.6).outline();
    roof.shade('W', 'S');
    return s.draw(smoke).draw(chim).draw(wall).draw(roof);
  }],

  ['hot chocolate', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 2, y0: 2, y1: 26 }).band(28, 33, 'A').band(28, 28, 'N');
    const steam = part().rows(8, 1, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.']).rows(20, 0, ['.W..', '..W.', '...W', '...W', '..W.', '.W..']);
    const handle = part().arc(25, 21, 4.2, 5, -90, 90, 'R', 2.4).outline();
    handle.shade('R', 'U');
    const mug = part().rrect(6, 14, 25, 30, 3, 'R').ell(15.5, 14, 10, 2.8, 'R').outline();
    mug.edge('R', 'U', 'br', { against: 'K', depth: 2 }).ell(15.5, 14, 10, 2.8, 'W').ell(15.5, 14.2, 8.6, 1.8, 'N');
    mug.rect(7, 27, 24, 27, 'W').px('M', [8, 18], [8, 19], [8, 20], [9, 17]);
    mug.face(15.5, 22, { gap: 6, blush: 'M' });
    const marsh = part().rrect(9, 10, 13, 13, 1, 'W').rrect(18, 10, 22, 13, 1, 'W').outline();
    marsh.shade('W', 'S');
    const top = part().rrect(13, 8, 18, 12, 1, 'M').outline();
    top.shade('M', 'R').px('W', [14, 9]);
    const loose = part().rrect(28, 28, 31, 31, 1, 'W').rrect(1, 29, 4, 31, 1, 'M').outline();
    loose.shade('W', 'S').shade('M', 'R');
    return s.draw(steam).draw(handle).draw(mug).draw(marsh).draw(top).draw(loose);
  }],

  ['icicles', () => {
    const s = scene(S, S, 'M');
    s.circ(25.5, 24, 4.2, 'Y').rect(0, 14, 5, 14, 'W').rect(22, 17, 30, 17, 'W');
    drift(s, 27, 'P', 1.6, 0.35, 2);
    drift(s, 30, 'W', 1, 0.3, 0);
    s.rows(1, 24, ['..D..', '.DDD.', '.DDD.', 'DDDDD', '.DDD.', 'DDDDD', '..D..']).rows(7, 26, ['..D..', '.DDD.', 'DDDDD', '.DDD.', 'DDDDD']);
    const ice = part();
    for (const [x0, x1, len] of [[1, 5, 13], [7, 9, 6], [11, 17, 20], [19, 22, 10], [24, 26, 6], [28, 32, 15]]) ice.poly([[x0, 8], [x1, 8], [(x0 + x1) / 2, 8 + len]], 'C');
    ice.outline();
    ice.edge('C', 'B', 'r', { against: 'K' }).edge('C', 'W', 'l', { against: 'K' });
    const drops = part().px('C', [14, 31], [3, 24], [30, 26]).px('W', [14, 30]);
    const eave = part().rect(0, 4, 33, 7, 'N').outline();
    eave.rect(0, 4, 33, 4, 'A').px('K', [8, 5], [8, 6], [20, 6], [20, 7], [29, 5], [29, 6]);
    const snow = part().rect(0, 0, 33, 2, 'W').ell(5, 2.5, 4.5, 1.8, 'W').ell(16, 2.5, 5, 2, 'W').ell(28, 2.5, 5, 1.8, 'W').outline();
    snow.shade('W', 'S');
    return s.draw(ice).draw(drops).draw(eave).draw(snow);
  }],

  ['skis', () => {
    const s = scene(S, S, 'B');
    s.poly([[8, 13], [-3, 28], [19, 28]], 'C').poly([[26, 10], [13, 28], [39, 28]], 'C').px('W', [8, 13], [7, 14], [8, 14], [9, 14], [26, 10], [25, 11], [26, 11], [27, 11], [24, 12], [26, 12], [28, 12]);
    s.dots('W', 9, 8, { x0: 4, y0: 3, y1: 9 });
    const poles = part().line(3, 9, 5, 30, 'K').line(30, 9, 28, 30, 'K').rect(2, 5, 4, 9, 'O').rect(29, 5, 31, 9, 'O').rect(3, 25, 7, 25, 'S').rect(26, 25, 30, 25, 'S');
    poles.px('Y', [2, 5], [29, 5], [2, 6], [29, 6]);
    const ski = (flip) => {
      const k = capsule(part(), 9, 32, 25, 4, 2.3, 'R'), t = (x, y) => ((x - 9) * 16 + (y - 32) * -28) / (16 * 16 + 28 * 28);
      k.where((x, y) => k.get(x, y) === 'R' && t(x, y) > 0.7 && t(x, y) < 0.76, 'Y').where((x, y) => k.get(x, y) === 'R' && t(x, y) > 0.8 && t(x, y) < 0.84, 'W');
      k.where((x, y) => k.get(x, y) === 'R' && t(x, y) > 0.36 && t(x, y) < 0.47, 'S');
      if (flip) k.flipX();
      k.outline().edge('R', 'U', 'r', { against: 'K' });
      return k;
    };
    const snow = drift(part(), 29, 'W', 1.3, 0.35, 1);
    snow.edge('W', 'S', 't', { against: '.' });
    return s.draw(poles).draw(ski(false)).draw(ski(true)).draw(snow);
  }],

  ['snowy mountain', () => {
    const s = scene(S, S, 'M');
    s.circ(27.5, 6.5, 4, 'Y').rect(0, 6, 7, 6, 'W').rect(2, 8, 11, 8, 'W').rect(22, 13, 33, 13, 'W');
    const zig = (x) => [0, 1, 2, 3, 2, 1][((x % 6) + 6) % 6];
    const back = part().poly([[27, 13], [14, 30], [40, 30]], 'B').outline();
    back.where((x, y) => back.get(x, y) === 'B' && x > 27 + (y - 13) * 0.2, 'V').where((x, y) => 'BV'.includes(back.get(x, y) || '.') && y <= 16 + zig(x + 2), 'W');
    const m = part().poly([[14.5, 3], [-1, 30], [30, 30]], 'B').outline();
    m.where((x, y) => m.get(x, y) === 'B' && x > 14.5 + (y - 3) * 0.25, 'V');
    m.where((x, y) => m.get(x, y) === 'B' && y <= 10 + zig(x), 'W').where((x, y) => m.get(x, y) === 'V' && y <= 10 + zig(x), 'C');
    m.px('W', [8, 17], [9, 18], [7, 19], [11, 21], [5, 23]).px('C', [20, 17], [21, 19], [23, 22]);
    const woods = part();
    for (let x = 1; x < S; x += 5) woods.poly([[x + 1, 24 + (x % 2)], [x - 2, 30], [x + 4, 30]], 'D');
    woods.outline();
    const snow = drift(part(), 31, 'W', 0.8, 0.4, 0);
    return s.draw(back).draw(m).draw(woods).draw(snow);
  }],

  ['northern lights', () => {
    const s = scene(S, S, 'V');
    s.px('W', [2, 2], [8, 1], [15, 3], [22, 1], [29, 2], [32, 6], [5, 22], [18, 23], [26, 21], [31, 15]);
    for (let x = 0; x < S; x++) {
      const yb = Math.round(9 + 3 * Math.sin(x * 0.24 + 2.6)), len = 4 + Math.round(1.5 * Math.sin(x * 1.7) + 1.5);
      for (let y = yb - len; y <= yb; y++) s.set(x, y, y === yb ? 'M' : 'P');
    }
    for (let x = 0; x < S; x++) {
      const yb = Math.round(17 + 4 * Math.sin(x * 0.21 + 0.6)), len = 6 + Math.round(2 * Math.sin(x * 1.3) + 2);
      for (let y = yb - len; y <= yb; y++) s.set(x, y, y >= yb ? 'W' : y >= yb - 1 ? 'C' : y >= yb - len + 2 ? 'G' : 'D');
    }
    drift(s, 28, 'W', 1.2, 0.3, 1);
    s.rect(3, 31, 10, 31, 'C').rect(20, 32, 30, 32, 'C').rect(12, 30, 16, 30, 'C');
    const tree = ['...K...', '..KKK..', '..KKK..', '.KKKKK.', '..KKK..', '.KKKKK.', 'KKKKKKK', '.KKKKK.', 'KKKKKKK', '...K...'];
    const woods = part().rows(-1, 19, tree).rows(4, 21, tree.slice(2)).rows(27, 18, tree).rows(22, 21, tree.slice(2));
    const hut = part().rect(12, 24, 19, 28, 'K').poly([[15.5, 20], [10, 24], [21, 24]], 'K').rect(14, 25, 16, 27, 'Y').poly([[15.5, 20], [11, 23], [20, 23]], 'W').px('K', [15, 26]);
    return s.draw(woods).draw(hut);
  }],
];
