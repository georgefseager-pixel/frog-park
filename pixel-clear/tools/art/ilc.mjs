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

export const pictures = [
  ['snowman', () => {
    const s = scene(S, S, 'C').dots('W', 8, 7, { x0: 3, y0: 3, y1: 24 });
    drift(s, 28, 'W', 1.2, 0.35, 1);
    s.ell(17.5, 32.4, 11, 1.3, 'S');
    const arms = part().line(9, 23, 3, 16, 'N', 1.6).line(5, 18, 2, 19, 'N').line(24, 23, 30, 16, 'N', 1.6).line(28, 18, 31, 19, 'N');
    const body = part().circ(16.5, 24.5, 8, 'W').outline();
    body.shade('W', 'S', { depth: 2 }).rect(16, 24, 17, 25, 'K').rect(16, 28, 17, 29, 'K');
    const head = part().circ(16.5, 13, 6.5, 'W').outline();
    head.shade('W', 'S').rect(13, 11, 14, 12, 'K').rect(19, 11, 20, 12, 'K');
    head.rows(16, 14, ['OOOOO', 'OOOR.']).px('K', [13, 16], [15, 17], [17, 17], [19, 16]).px('M', [11, 15], [12, 15], [21, 15], [22, 15]);
    const scarf = part().rrect(10, 19, 23, 21, 1, 'R').rect(19, 22, 22, 27, 'R').px('R', [19, 28], [21, 28]).outline();
    scarf.shade('R', 'U').rect(19, 24, 22, 24, 'W').px('W', [12, 19], [12, 20], [16, 19], [16, 20]);
    const hat = part().rect(10, 6, 23, 7, 'V').rect(12, 1, 21, 5, 'V').outline();
    hat.rect(12, 4, 21, 5, 'R').px('B', [13, 2], [13, 3]);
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
    f.mirror(16.5);
    mirrorY(f, 16.5);
    f.circ(16.5, 16.5, 3, 'W').outline();
    f.shade('W', 'C').px('C', [16, 16], [17, 17]).px('B', [17, 16], [16, 17]);
    return s.draw(pines).draw(f);
  }],

  ['mittens', () => {
    const s = scene(S, S, 'C').dots('W', 7, 7, { x0: 3, y0: 2 });
    const mitten = (flip) => {
      const thumb = capsule(part(), 6, 19, 3.4, 14.5, 2.1, 'R');
      const hand = capsule(part(), 10.2, 8.5, 11.2, 20, 5, 'R');
      hand.rows(7, 10, ['...W...', '.W.W.W.', '..WWW..', 'WWWWWWW', '..WWW..', '.W.W.W.', '...W...']);
      const cuff = part().poly([[5.5, 23], [16.5, 22], [17, 29], [6, 30]], 'W');
      cuff.where((x, y) => cuff.get(x, y) === 'W' && x % 3 === 1, 'S');
      if (flip) { thumb.flipX(); hand.flipX(); cuff.flipX(); }
      thumb.outline().shade('R', 'U');
      hand.outline().edge('R', 'U', 'br', { against: 'K', depth: 2 });
      hand.swap('R', 'G', (x, y) => y >= 19 && y <= 20).swap('U', 'D', (x, y) => y >= 19 && y <= 20);
      hand.px('M', flip ? [20, 6] : [8, 6], flip ? [19, 6] : [7, 7], flip ? [19, 5] : [9, 5]);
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
    for (const [c, lo] of [['P', 'V'], ['M', 'R'], ['W', 'S']]) hat.edge(c, lo, 'r', { against: 'K', depth: 2 });
    hat.px('M', [9, 12], [10, 11], [11, 10]);
    const brim = part().rrect(3, 24, 30, 31, 2, 'M');
    brim.where((x, y) => brim.get(x, y) === 'M' && x % 3 === 1, 'R').outline();
    brim.edge('M', 'R', 'b', { against: 'K' });
    const pom = fluff(part(), 16.5, 6, 4, 'W', 9, 1.2).outline();
    pom.shade('W', 'S').px('S', [15, 5], [18, 7], [16, 8]);
    return s.draw(hat).draw(brim).draw(pom);
  }],

  ['scarf', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 2, y0: 3 });
    const back = part().poly([[16, 14], [23, 13], [28, 27], [21, 29]], 'G');
    back.where((x, y) => back.get(x, y) === 'G' && (((x - 19.5) * 5 + (y - 13.5) * 14.5) / 15.3 + 1) % 6 < 2, 'W');
    back.px('R', [22, 30], [22, 31], [24, 29], [24, 30], [26, 29], [26, 30], [28, 28], [28, 29]).outline();
    back.shade('G', 'D');
    const front = part().rect(9, 14, 16, 29, 'G');
    front.where((x, y) => front.get(x, y) === 'G' && (y - 14) % 6 >= 4, 'W');
    front.px('R', [9, 30], [9, 31], [11, 30], [11, 31], [13, 30], [13, 31], [15, 30], [15, 31]).outline();
    front.shade('G', 'D').shade('W', 'S', { sides: 'r' });
    const loop = part().ell(16.5, 10, 11.5, 6.5, 'G').ell(16.5, 8.5, 6.5, 2.5, 'D');
    loop.where((x, y) => loop.get(x, y) === 'G' && ((Math.atan2((y - 9.5) / 6.5, (x - 16.5) / 11.5) * 180) / Math.PI + 360) % 36 < 12, 'W');
    loop.outline().edge('G', 'D', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    return s.draw(back).draw(front).draw(loop);
  }],

  ['ice skates', () => {
    const s = scene(S, S, 'P').dots('M', 8, 7, { x0: 3, y0: 3, y1: 24 }).band(27, 33, 'C');
    s.rect(1, 31, 9, 31, 'W').rect(20, 32, 30, 32, 'W').rect(12, 30, 16, 30, 'W').rect(0, 27, 33, 27, 'W');
    const sk = part().poly([[9, 4], [18, 4], [18.5, 12], [23, 14.5], [27, 16.5], [28.5, 19], [28.5, 22], [8, 22], [8.5, 12]], 'W');
    sk.rect(8, 23, 28, 23, 'N').rect(8, 24, 13, 25, 'N').rect(10, 26, 12, 27, 'S').rect(22, 24, 24, 27, 'S');
    sk.rect(6, 28, 30, 28, 'S').rect(7, 29, 29, 29, 'S').px('S', [31, 27], [30, 27]).outline();
    sk.shade('W', 'S', { depth: 2 }).rect(9, 4, 18, 5, 'M');
    sk.rect(15, 7, 17, 7, 'R').rect(15, 9, 17, 9, 'R').rect(15, 11, 17, 11, 'R').rect(18, 13, 20, 13, 'R').rect(21, 15, 23, 15, 'R');
    sk.rect(6, 28, 30, 28, 'W').px('W', [31, 27]);
    return s.draw(sk).twinkle(30, 5, 'Y').twinkle(4, 12, 'Y');
  }],
];
