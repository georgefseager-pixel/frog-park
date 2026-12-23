// Surf's Out, part two: out on the waves. 44 x 44. Everything that rides the
// swell on a bright day at the surf beach, ending with the chapter's own frogs.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

// Turns a whole layer by `deg` degrees (clockwise on screen) about (cx, cy).
// For flat shapes, before they are outlined.
const spin = (l, cx, cy, deg) => {
  const out = layer(l.w, l.h), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
    const dx = x - cx, dy = y - cy, v = l.get(Math.round(cx + dx * co + dy * si), Math.round(cy - dx * si + dy * co));
    if (v !== null) out.set(x, y, v);
  }
  return out;
};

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
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Short level dashes, [x, y, length]: ripples, glints and streaky clouds.
const dashes = (l, c, list) => { for (const [x, y, n] of list) l.rect(x, y, x + n - 1, y, c); return l; };

// A run of round blobs, [x, y, r]: foam and spray.
const blobs = (l, c, list) => { for (const [x, y, r] of list) l.circ(x, y, r, c); return l; };

// A small frog's head, ten pixels wide with two eye bumps. Call before outlining.
// cx wants a half (20.5), cy a whole number.
const noggin = (l, cx, cy, c = 'G') => l.ell(cx, cy, 4.5, 3.5, c).circ(cx - 2.5, cy - 3.5, 1.6, c).circ(cx + 2.5, cy - 3.5, 1.6, c);

// ...and its face, once the head is outlined.
const mug = (l, cx, cy, { mouth = 'smile', blush = 'M', lo = 'D' } = {}) => {
  const a = cx - 2.5, b = cx + 2.5;
  if (lo) l.edge(l.get(cx, cy), lo, 'br', { against: 'K' });
  l.px('K', [a, cy - 4], [a, cy - 3], [b, cy - 4], [b, cy - 3]);
  if (mouth === 'smile') l.px('K', [cx - 1.5, cy + 1], [cx - 0.5, cy + 2], [cx + 0.5, cy + 2], [cx + 1.5, cy + 1]);
  if (mouth === 'open') l.rect(cx - 1.5, cy + 1, cx + 1.5, cy + 1, 'K').rect(cx - 0.5, cy + 2, cx + 0.5, cy + 2, 'K');
  if (blush) l.px(blush, [cx - 3.5, cy + 1], [cx + 3.5, cy + 1]);
  return l;
};

export const pictures = [
  ['jet ski', () => {
    const s = scene(S, S, 'C');
    s.cloud(9, 7, 11, 'W').cloud(35, 6, 9, 'W');
    s.band(10, 43, 'B');
    dashes(s, 'V', [[24, 12, 6], [33, 14, 7], [2, 13, 5], [27, 17, 5], [38, 19, 5], [0, 41, 6], [30, 41, 8], [38, 38, 5], [14, 42, 7]]);
    dashes(s, 'C', [[36, 12, 4], [22, 15, 3], [40, 16, 3], [36, 40, 4], [24, 43, 5], [5, 43, 4]]);
    const T = (pts) => turn(pts.map(([x, y]) => [x + 2, y]), 26, 31, -10);
    const P = (x, y) => T([[x, y]])[0];
    const ski = part().poly(T([[9, 30], [40, 30], [37, 35], [12, 35]]), 'W')
      .poly(T([[8, 30], [8, 27], [11, 25], [22, 25], [26, 20], [31, 20], [41, 28], [40, 30]]), 'Y')
      .poly(T([[8, 28.7], [40.6, 28.7], [40, 30], [8, 30]]), 'R')
      .poly(T([[11, 22.6], [21, 22.6], [23, 25], [10, 25]]), 'V');
    ski.outline();
    ski.shade('W', 'S').edge('Y', 'O', 'b', { against: 'R' }).edge('Y', 'O', 'r', { against: 'K' });
    ski.px('W', P(27, 21.5).map(Math.round), P(28, 21.5).map(Math.round), P(12, 26.5).map(Math.round), P(13, 26.5).map(Math.round));
    const bar = part().line(...P(29, 20), ...P(28, 15.5), 'K', 2);
    // the rider, leaning into it
    const rider = part();
    capsule(rider, ...P(17, 22.5), ...P(23, 23.5), 1.4, 'G');
    capsule(rider, ...P(23, 23.5), ...P(24, 27), 1.3, 'G');
    capsule(rider, ...P(16.5, 22), ...P(18.5, 16), 3.2, 'O');
    rider.outline();
    rider.shade('O', 'R').shade('G', 'D');
    const arms = part();
    capsule(arms, ...P(19.5, 16.5), ...P(27.5, 16.5), 1, 'G');
    arms.outline();
    const [hx, hy] = P(19.5, 10);
    const cx = Math.floor(hx) + 0.5, cy = Math.round(hy);
    const head = noggin(part(), cx, cy).outline();
    mug(head, cx, cy, { mouth: 'open' });
    s.draw(ski).draw(bar).draw(rider).draw(arms).draw(head);
    // the rooster tail and the wash
    const spray = part();
    blobs(spray, 'W', [[9, 35, 3.2], [5, 31, 2.8], [3, 27, 2.4], [3, 23, 2], [4.5, 19.5, 1.5], [14, 37.5, 2.6], [20, 38, 2.2], [26, 37.5, 2], [31, 36, 1.8], [3, 37, 3]]);
    spray.shade('W', 'S');
    spray.px('W', [6, 16], [8, 14], [1, 19], [8, 26], [10, 23], [9, 29], [36, 34], [39, 36], [35, 38], [41, 33]);
    return s.draw(spray);
  }],

  ['windsurfer', () => {
    const s = scene(S, S, 'A');
    s.circ(5, 5, 3.4, 'Y');
    dashes(s, 'W', [[26, 2, 9], [30, 4, 10], [36, 8, 8], [0, 25, 5], [0, 28, 3]]);
    s.band(35, 43, 'B');
    dashes(s, 'V', [[0, 40, 6], [10, 42, 8], [24, 41, 7], [36, 43, 6], [30, 39, 4]]);
    dashes(s, 'C', [[18, 40, 4], [2, 43, 4], [34, 41, 4]]);
    const sail = part().poly([[14, 2], [25, 6], [34, 13], [40, 23], [38, 26], [24, 29], [22, 32]], 'W');
    const band = (x, y) => y + (x - 14) * 0.3;
    sail.swap('W', 'M', (x, y) => band(x, y) < 11).swap('W', 'O', (x, y) => band(x, y) >= 11 && band(x, y) < 17).swap('W', 'P', (x, y) => band(x, y) >= 29);
    sail.poly([[22, 21], [28, 20], [33, 23], [27, 26], [23, 26]], 'C');
    sail.outline();
    sail.shade('M', 'R').shade('O', 'R').shade('P', 'V').px('W', [24, 22], [25, 21], [25, 22]);
    sail.line(18.6, 20, 39, 24.5, 'K').line(22, 32, 23, 35, 'K', 2);
    const board = part().poly([[2, 34], [6, 35], [39, 35], [41, 36], [39, 38], [6, 38], [3, 36.5]], 'W').outline();
    board.rect(9, 36, 30, 36, 'R').shade('W', 'S');
    const frog = part();
    capsule(frog, 12, 29, 15.5, 33.5, 1.3, 'G');
    capsule(frog, 13, 29, 19.5, 33.5, 1.3, 'G');
    capsule(frog, 9.5, 22, 12, 28, 2.8, 'R');
    frog.outline();
    frog.shade('R', 'U').shade('G', 'D');
    const arms = part();
    capsule(arms, 10, 21, 18.5, 20.5, 1, 'G');
    capsule(arms, 11, 24, 21.5, 22.5, 1, 'G');
    arms.outline();
    const head = noggin(part(), 7.5, 15).outline();
    mug(head, 7.5, 15);
    s.draw(sail).draw(board).draw(frog).draw(arms).draw(head);
    blobs(s, 'W', [[41, 36, 1.8], [43, 34, 1.4], [2, 38, 1.6], [0, 37, 1.3]]);
    dashes(s, 'W', [[6, 39, 8], [20, 39, 9], [34, 39, 6]]);
    return s.px('W', [40, 32], [42, 31], [1, 34]);
  }],

  ['kite surfer', () => {
    const s = scene(S, S, 'B');
    s.cloud(37, 9, 12, 'W').cloud(8, 33, 11, 'W');
    dashes(s, 'C', [[31, 10, 9], [3, 34, 8]]);
    const ang = (x, y) => ((Math.atan2(y - 16, x - 17) * 180) / Math.PI + 360) % 360;
    const kite = part().where((x, y) => {
      const o = ((x - 17) / 15) ** 2 + ((y - 16) / 14) ** 2, i = ((x - 17) / 10.5) ** 2 + ((y - 16) / 9.5) ** 2, a = ang(x, y);
      return o <= 1 && i > 1 && a >= 148 && a <= 302;
    }, 'R');
    kite.swap('R', 'Y', (x, y) => Math.floor((ang(x, y) - 148) / 22) % 2 === 1);
    kite.outline();
    kite.where((x, y) => (kite.get(x, y) === 'R' || kite.get(x, y) === 'Y') && ((x - 17) / 12) ** 2 + ((y - 16) / 11) ** 2 <= 1, 'x');
    kite.swap('x', 'U', (x, y) => Math.floor((ang(x, y) - 148) / 22) % 2 === 0).swap('x', 'O');
    kite.px('W', [6, 9], [7, 8], [8, 7], [15, 3], [16, 3]);
    const lines = part().line(5, 24, 26, 24, 'K').line(25, 5, 30, 19, 'K').line(26, 24, 30, 19, 'K', 2);
    const board = part().poly([[23, 37], [41, 31], [42, 33], [24, 39.5]], 'M').outline();
    board.shade('M', 'R').px('W', [29, 36], [30, 35], [31, 35], [35, 34], [36, 33]);
    const frog = part();
    capsule(frog, 34, 31, 30.5, 34.5, 1.3, 'G');
    capsule(frog, 36.5, 31, 38.5, 32.5, 1.3, 'G');
    capsule(frog, 35.5, 27, 35, 30, 2.7, 'O');
    frog.outline();
    frog.shade('O', 'R').shade('G', 'D');
    const arms = part();
    capsule(arms, 33, 27.5, 28.5, 22, 1, 'G');
    arms.outline();
    const head = noggin(part(), 35.5, 22).outline();
    mug(head, 35.5, 22, { mouth: 'open' });
    s.draw(kite).draw(lines).draw(board).draw(frog).draw(arms).draw(head);
    s.where((x, y) => y >= 40 + Math.round(Math.sin(x / 3.2) * 0.8), 'C');
    blobs(s, 'W', [[15, 40, 2], [19, 39.5, 1.6], [11, 41, 1.6]]);
    dashes(s, 'W', [[0, 42, 6], [26, 42, 7], [38, 41, 5]]);
    dashes(s, 'B', [[8, 43, 6], [20, 43, 5], [34, 43, 6]]);
    return s.px('W', [21, 36], [19, 37], [22, 34], [17, 36], [20, 33]);
  }],

  ['catamaran', () => {
    const s = scene(S, S, 'C');
    s.circ(6, 5, 3.4, 'Y').cloud(36, 8, 11, 'W');
    s.band(35, 43, 'B');
    dashes(s, 'V', [[0, 40, 6], [12, 42, 8], [26, 41, 7], [38, 43, 6], [2, 37, 3]]);
    const far = part().poly([[10, 30], [15, 28], [41, 28], [43, 30], [41, 32], [15, 32]], 'W').outline();
    far.shade('W', 'S');
    const tramp = part().poly([[11, 33], [17, 30], [40, 30], [35, 33]], 'K');
    tramp.px('S', [15, 32], [19, 31], [23, 32], [27, 31], [31, 32], [35, 31]);
    const mast = part().rect(18, 1, 18, 31, 'K');
    const main = part().poly([[20, 3], [20, 26], [41, 26], [36, 17], [28, 8]], 'W');
    main.swap('W', 'R', (x, y) => y < 9).swap('W', 'O', (x, y) => y >= 9 && y < 14).swap('W', 'Y', (x, y) => y >= 14 && y < 19);
    main.outline();
    main.shade('W', 'S').edge('R', 'U', 'r').edge('O', 'R', 'r').edge('Y', 'O', 'r');
    const jib = part().poly([[16, 7], [16, 28], [5, 30]], 'W').outline();
    jib.shade('W', 'S').line(13, 16, 9, 26, 'M').line(14, 16, 10, 26, 'M');
    const flag = part().rows(19, 0, ['MMM', 'MM.']);
    const near = part().poly([[2, 35], [7, 33], [36, 33], [38, 35], [36, 38], [7, 38]], 'W').outline();
    near.shade('W', 'S').rect(8, 35, 34, 35, 'R');
    const frog = part();
    capsule(frog, 29.5, 31, 29.5, 32, 2.6, 'O');
    frog.outline();
    const head = noggin(part(), 29.5, 26).outline();
    mug(head, 29.5, 26);
    s.draw(far).draw(tramp).draw(mast).draw(main).draw(jib).draw(flag).draw(frog).draw(head).draw(near);
    s.band(38, 38, 'B');
    blobs(s, 'W', [[3, 37.5, 1.6], [0.5, 38, 1.4], [11, 31.5, 1.3]]);
    dashes(s, 'W', [[5, 38, 30], [37, 37, 5], [40, 39, 4], [8, 40, 5]]);
    dashes(s, 'C', [[18, 40, 5], [32, 42, 4]]);
    return s.rect(36, 38, 36, 40, 'K');
  }],

  ['paddleboard', () => {
    const s = scene(S, S, 'W');
    dashes(s, 'C', [[1, 3, 9], [4, 5, 12], [31, 16, 10], [34, 18, 9], [0, 17, 6]]);
    s.circ(37, 8, 4, 'Y');
    s.ell(5, 27, 11, 5, 'G').ell(40, 27, 9, 4, 'G').ell(13, 27, 6, 2.5, 'D').ell(34, 27, 5, 2, 'D');
    s.band(27, 43, 'C').band(27, 27, 'A');
    dashes(s, 'W', [[1, 30, 5], [36, 36, 6], [3, 40, 7], [22, 41, 8], [30, 29, 4]]);
    dashes(s, 'B', [[6, 35, 30], [10, 37, 22], [15, 39, 12], [38, 33, 4], [0, 34, 3]]);
    const board = part().poly([[3, 31], [35, 31], [41, 29], [42, 30], [38, 33], [5, 33]], 'Y').outline();
    board.shade('Y', 'O').rect(22, 31, 24, 32, 'R').rect(26, 31, 27, 32, 'R');
    const paddle = part().rect(26, 9, 26, 29, 'A').rrect(24, 1, 28, 9, 2, 'R').outline();
    paddle.shade('R', 'U').rect(25, 3, 25, 6, 'M');
    const frog = part().rect(13, 24, 14, 29, 'G').rect(17, 24, 18, 29, 'G').rect(12, 29, 14, 29, 'G').rect(17, 29, 19, 29, 'G')
      .rrect(12, 14, 19, 21, 2, 'R').rect(12, 21, 19, 24, 'B');
    capsule(frog, 11.5, 15.5, 10, 20, 1, 'G');
    frog.outline();
    frog.rect(12, 16, 19, 16, 'W').rect(12, 19, 19, 19, 'W').shade('B', 'V').px('K', [15, 24], [16, 24], [15, 23], [16, 23]);
    const arm = part();
    capsule(arm, 19.5, 16, 25.5, 15, 1, 'G');
    arm.outline();
    const head = noggin(part(), 15.5, 10).outline();
    mug(head, 15.5, 10);
    const dog = part().rows(31, 20, [
      '....NNN...',
      '...NNNNN..',
      '..KNNKNAA.',
      '..KNNNNAAK',
      '...NNNAAA.',
      '...NNNA...',
      '..NNNNAA..',
      'N.NNNNNA..',
      'NNNNNNNN..',
      '.NNNN.NN..',
    ]).outline();
    dog.px('M', [38, 25]);
    return s.draw(board).draw(paddle).draw(frog).draw(arm).draw(head).draw(dog);
  }],
];
