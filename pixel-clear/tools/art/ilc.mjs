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
    const s = scene(S, S, 'V').band(22, 25, 'P');
    drift(s, 26, 'B', 1.4, 0.3, 0);
    s.circ(4.5, 4.5, 2.6, 'Y').px('Y', [28, 3], [30, 7], [2, 13], [31, 13], [8, 1]);
    const pines = part().rows(1, 24, ['...D...', '..DDD..', '.DDDDD.', '..DDD..', '.DDDDD.', 'DDDDDDD', '...D...']).rows(26, 25, ['...D...', '..DDD..', '.DDDDD.', '..DDD..', '.DDDDD.', 'DDDDDDD', '...D...']);
    pines.px('C', [4, 24], [3, 25], [2, 26], [29, 25], [28, 26], [27, 27]);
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
    const body = part().ell(16.5, 31, 9.5, 5, 'G').outline();
    const head = part().ell(16.5, 16.5, 10.5, 7.5, 'G').circ(11, 10, 4, 'G').circ(22, 10, 4, 'G').outline();
    moon(head, 'G', 'D', 15, 14, 11.5, 9.5);
    head.circ(11, 10, 2.6, 'W').circ(22, 10, 2.6, 'W').rect(11, 9, 12, 11, 'K').rect(21, 9, 22, 11, 'K').px('W', [11, 9], [21, 9]);
    head.curve([11, 18], [16.5, 22], [22, 18], 'K').px('M', [7, 17], [8, 17], [25, 17], [26, 17]).px('D', [15, 15], [18, 15]);
    const sc = part().rrect(5, 23, 28, 27, 2, 'R').rect(20, 26, 25, 31, 'R');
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
];
