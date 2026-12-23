// Myth & Magic, first half: creatures of legend. 40 x 40.
// Storybook legends: twilight blues and purples, sea greens and gold. Every
// creature is the cute, friendly version of itself.
import { scene, layer } from './draw.mjs';

const S = 40;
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
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A bendy tube through [x, y, radius] points, the radius easing from one to the next.
const tube = (l, pts, c) => {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, r0] = pts[i - 1], [x1, y1, r1] = pts[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t, r = r0 + (r1 - r0) * t;
      l.where((x, y) => Math.hypot(x - cx, y - cy) <= r, c);
    }
  }
  return l;
};

// A tapering curve from a to c, pulled towards b: radius r0 at a, r1 at c.
const snake = (l, a, b, c, r0, r1, col) => {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, v = 1 - u;
    pts.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], r0 + (r1 - r0) * u]);
  }
  return tube(l, pts, col);
};

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A big dark eye, two wide and h tall, with a shine in its top left corner.
const eye = (l, x, y, h = 3) => l.rect(x, y, x + 1, y + h - 1, 'K').px('W', [x, y]);

export const pictures = [
  ['griffin', () => {
    const s = scene(S, S, 'B');
    s.cloud(4, 27, 11, 'W').cloud(27, 5, 8, 'W').cloud(36, 31, 9, 'W');
    const rock = part().poly([[1, 40], [4, 36], [9, 34], [31, 34], [36, 37], [39, 40]], 'S').outline();
    rock.poly([[29, 35], [35, 38], [38, 40], [30, 40]], 'V').px('W', [9, 34], [10, 34], [11, 34], [12, 34], [6, 36], [7, 35]).px('V', [14, 37], [15, 38], [15, 39], [22, 37], [23, 37], [23, 38]);
    // the far wing, raised: four long feathers under a paler shoulder
    const wing = part();
    for (const [tx, ty] of [[37, 18], [38.5, 12.5], [38, 7], [35, 2.5]]) {
      const f = part();
      capsule(f, 22, 17, tx, ty, 2.3, 'N');
      wing.draw(f.outline());
    }
    const cov = part();
    capsule(cov, 21, 16, 30, 8, 3, 'A');
    cov.outline();
    cov.shade('A', 'N');
    wing.draw(cov);
    const tail = part();
    snake(tail, [31, 31], [40, 32], [37, 27], 1.3, 1.1, 'Y');
    tail.circ(37, 25.5, 2, 'N').outline();
    const body = part().ell(25.5, 27.5, 7.5, 6.5, 'Y');
    capsule(body, 15.5, 20, 20, 27, 5.2, 'Y');
    capsule(body, 13, 24, 12.5, 32, 1.9, 'Y');
    capsule(body, 18, 26, 18, 32, 1.9, 'Y');
    body.ell(24, 33.3, 4.5, 1.6, 'Y').outline();
    body.shade('Y', 'O').arc(25.5, 27.5, 7, 6, 150, 285, 'O').px('K', [21, 34], [23, 34], [25, 34]);
    const feet = part().ell(12, 33, 2.8, 1.4, 'O').ell(18, 33.3, 2.8, 1.4, 'O').outline().px('K', [11, 34], [13, 34], [17, 34], [19, 34]);
    const beak = part().poly([[8, 8], [4, 9], [1, 12], [1, 15], [3, 15], [4, 13], [8, 14]], 'O').outline();
    beak.px('Y', [4, 10], [5, 9], [6, 9], [3, 11]).px('K', [5, 12]);
    const head = part().circ(12.5, 10.5, 6.5, 'W');
    head.poly([[8, 6], [8, 0], [12, 4]], 'W').poly([[14, 4], [17, 0], [18, 7]], 'W');
    head.circ(10.5, 18, 2.6, 'W').circ(14.5, 19, 2.8, 'W').circ(18, 17.5, 2.4, 'W').outline();
    crescent(head, 'W', 'S', 12.5, 10.5, 6, 6, 1.5);
    eye(head, 9, 9);
    head.px('M', [12, 13], [13, 13], [12, 14], [13, 14], [9, 3], [16, 3]).px('S', [10, 19], [14, 20], [15, 20], [18, 19]);
    return s.draw(rock).draw(wing).draw(tail).draw(body).draw(feet).draw(beak).draw(head);
  }],

  ['kraken', () => {
    const s = scene(S, S, 'Y');
    s.rect(0, 6, 7, 6, 'O').rect(2, 8, 10, 8, 'O').rect(30, 4, 39, 4, 'O').rect(27, 6, 36, 6, 'O').rect(0, 22, 39, 22, 'O').rect(0, 24, 39, 25, 'O');
    s.band(26, 39, 'D');
    for (const [x, y] of [[8, 28], [29, 29], [10, 32], [28, 33], [0, 31], [37, 31]]) s.rect(x, y, x + 2, y, 'G');
    const ship = part().rect(19, 2, 20, 14, 'N');
    ship.poly([[12, 5], [27, 5], [28, 12], [11, 12]], 'W').poly([[8, 14], [31, 14], [28, 20], [11, 20]], 'N').poly([[21, 1], [25, 2], [21, 3]], 'R').outline();
    ship.rect(12, 7, 27, 8, 'R').rect(12, 10, 28, 11, 'R').rect(9, 14, 30, 14, 'A').px('Y', [14, 17], [19, 17], [20, 17], [25, 17]).rect(12, 19, 27, 19, 'K');
    const head = part().ell(19.5, 31.5, 10, 8.5, 'P').outline();
    crescent(head, 'P', 'V', 19.5, 31.5, 9.5, 8, 2);
    head.circ(15, 29.5, 2.6, 'W').circ(24, 29.5, 2.6, 'W');
    eye(head, 15, 28);
    eye(head, 23, 28);
    head.px('K', [18, 33], [19, 34], [20, 34], [21, 33]).px('M', [12, 33], [13, 33], [26, 33], [27, 33], [17, 25], [22, 25], [19, 24]);
    const arms = part();
    tube(arms, [[4, 37, 2.3], [3, 28, 2.3], [4.5, 21, 2.1], [8, 16.5, 1.9], [12, 15.5, 1.7], [14.5, 17.5, 1.5], [15, 20, 1.2]], 'P');
    tube(arms, [[35, 37, 2.3], [36.5, 28, 2.3], [35, 20, 2.1], [31.5, 15.5, 1.9], [27.5, 15, 1.7], [25, 17, 1.5], [24.5, 20, 1.2]], 'P');
    arms.outline();
    arms.edge('P', 'V', 'r', { against: 'K' });
    arms.px('M', [5, 33], [5, 30], [5, 27], [6, 23], [7, 20], [9, 18], [12, 17], [34, 33], [34, 30], [34, 27], [33, 23], [32, 20], [30, 17], [27, 17]);
    s.draw(ship).draw(head).draw(arms);
    s.band(36, 39, 'D').px('W', [0, 36], [1, 36], [7, 36], [8, 36], [9, 36], [10, 36], [29, 36], [30, 36], [31, 36], [32, 36], [38, 36], [39, 36]);
    for (const [x, y] of [[12, 38], [24, 37], [3, 38], [33, 38], [18, 37]]) s.rect(x, y, x + 2, y, 'G');
    return s;
  }],

  ['sea serpent', () => {
    const s = scene(S, S, 'S');
    s.ell(5, 27, 16, 11, 'P').ell(31, 27, 14, 8, 'P');
    capsule(s, 17, 17, 33, 17, 1.2, 'W');
    capsule(s, 25, 13, 42, 13, 1, 'W');
    capsule(s, -2, 12, 4, 12, 1, 'W');
    capsule(s, 20, 24.5, 42, 24.5, 1.3, 'W');
    s.band(26, 39, 'V');
    const sp = part();
    tube(sp, [[14, 31, 3.3], [15, 23, 3.2], [13.5, 16, 3], [11, 11, 3]], 'G');
    tube(sp, [[12.3, 31, 1.5], [13.3, 23, 1.5], [11.8, 16, 1.4], [9.5, 12, 1.3]], 'Y');
    sp.ell(8.5, 8.5, 6.2, 4.6, 'G').rect(9, 2, 10, 4, 'Y').rect(12, 3, 13, 5, 'Y');
    sp.ell(24.5, 28, 4.6, 7, 'G').ell(32, 28, 3.4, 5, 'G');
    tube(sp, [[37, 29, 1.6], [37.5, 24, 1.3], [36.5, 21, 0.8]], 'G');
    sp.where((x, y) => y >= 27 && sp.get(x, y) !== null, '.').outline();
    sp.edge('G', 'D', 'r', { against: 'K' }).where((x, y) => sp.get(x, y) === 'Y' && y > 12 && y % 3 === 0, 'D');
    sp.px('D', [23, 23], [26, 24], [24, 25], [32, 25], [33, 24], [16, 19], [16, 22], [15, 15]).px('W', [22, 23], [22, 24], [30, 25], [6, 5], [7, 5]);
    eye(sp, 6, 6);
    sp.px('K', [3, 7], [4, 10], [5, 11], [6, 11], [7, 11], [8, 10]).px('M', [10, 9], [11, 9], [10, 10], [11, 10], [9, 10]);
    s.draw(sp);
    s.rect(8, 28, 19, 28, 'B').rect(20, 28, 29, 28, 'B').rect(29, 28, 39, 28, 'B').rect(10, 30, 17, 30, 'B').rect(22, 30, 34, 30, 'B').rect(24, 32, 30, 32, 'B').rect(2, 33, 8, 33, 'B');
    s.px('W', [9, 27], [18, 27], [19, 27], [20, 27], [29, 27], [28, 27], [35, 27], [39, 27]);
    capsule(s, 20, 35.5, 42, 35.5, 1.3, 'W');
    capsule(s, -2, 37.5, 13, 37.5, 1.1, 'W');
    return s;
  }],

  ['three-headed dog', () => {
    const s = scene(S, S, 'U');
    s.band(34, 39, 'S').band(34, 34, 'V').px('V', [3, 37], [4, 37], [5, 38], [34, 37], [35, 38], [36, 38], [30, 36]);
    const torch = part().rect(2, 6, 3, 9, 'N').rows(1, 0, ['.O..', '.OO.', 'OYO.', 'OYYO', 'OYYO', '.OO.']).mirror(19.5).outline();
    const tail = part();
    snake(tail, [28, 31], [36, 32], [36, 24], 1.7, 1, 'N');
    tail.outline();
    const body = part().ell(19.5, 29.5, 9.5, 7, 'N');
    capsule(body, 13, 27, 8.5, 20, 3.2, 'N');
    capsule(body, 26, 27, 30.5, 20, 3.2, 'N');
    capsule(body, 19.5, 24, 19.5, 18, 3.5, 'N');
    body.ell(11, 35.5, 3.6, 2, 'N').ell(28, 35.5, 3.6, 2, 'N').outline();
    body.ell(19.5, 30.5, 4.6, 5, 'A').edge('N', 'U', 'br', { against: 'K' });
    const legs = part();
    capsule(legs, 16.5, 28, 16.5, 35, 1.7, 'N');
    capsule(legs, 22.5, 28, 22.5, 35, 1.7, 'N');
    legs.ell(16.5, 36.2, 2.4, 1.3, 'A').ell(22.5, 36.2, 2.4, 1.3, 'A').outline();
    legs.px('K', [16, 37], [22, 37]).px('A', [9, 36], [11, 36], [28, 36], [30, 36]);
    const collars = part().rect(16, 21, 23, 22, 'R').rect(7, 23, 13, 24, 'G').rect(26, 23, 32, 24, 'C').outline();
    const tags = part().rect(19, 23, 20, 24, 'Y').rect(10, 25, 11, 26, 'Y').rect(28, 25, 29, 26, 'Y').outline();
    const head = (cx, cy, r, mood) => {
      const ix = Math.floor(cx), iy = Math.floor(cy);
      const h = part().circ(cx, cy, r, 'N').outline();
      h.ell(cx, cy + 3, 3.4, 2.5, 'A').px('K', [ix, iy + 2], [ix + 1, iy + 2], [ix - 1, iy + 4], [ix, iy + 5], [ix + 1, iy + 5], [ix + 2, iy + 4]);
      h.px('A', [ix - 3, iy - 4], [ix - 2, iy - 4], [ix + 3, iy - 4], [ix + 4, iy - 4]);
      if (mood === 'sleepy') h.px('K', [ix - 4, iy - 1], [ix - 3, iy], [ix - 2, iy], [ix - 1, iy - 1], [ix + 2, iy - 1], [ix + 3, iy], [ix + 4, iy], [ix + 5, iy - 1]);
      else { eye(h, ix - 3, iy - 2); eye(h, ix + 3, iy - 2); }
      if (mood === 'happy') h.rect(ix, iy + 6, ix + 1, iy + 7, 'M');
      const ears = part();
      rell(ears, cx - r + 0.8, cy - 1.5, 2, 3.8, 20, 'U');
      rell(ears, cx + r - 0.8, cy - 1.5, 2, 3.8, -20, 'U');
      return h.draw(ears.outline());
    };
    s.draw(torch).draw(tail).draw(body).draw(legs).draw(collars).draw(tags);
    return s.draw(head(7.5, 15.5, 5.5, 'happy')).draw(head(31.5, 15.5, 5.5, 'sleepy')).draw(head(19.5, 12.5, 6.5, 'alert'));
  }],

  ['minotaur', () => {
    const s = scene(S, S, 'G');
    // a hedge maze all round him
    for (const k of [1, 7, 13]) s.rect(k, k, 39 - k, k + 1, 'D').rect(k, 38 - k, 39 - k, 39 - k, 'D').rect(k, k, k + 1, 39 - k, 'D').rect(38 - k, k, 39 - k, 39 - k, 'D');
    s.rect(17, 1, 22, 2, 'G').rect(1, 26, 2, 30, 'G').rect(37, 9, 38, 13, 'G').rect(7, 12, 8, 16, 'G').rect(31, 24, 32, 28, 'G').rect(26, 7, 30, 8, 'G').rect(9, 31, 13, 32, 'G').rect(24, 37, 29, 38, 'G');
    s.rect(3, 19, 6, 20, 'D').rect(33, 17, 36, 18, 'D').rect(12, 3, 13, 6, 'D').rect(27, 33, 28, 36, 'D');
    const horns = part();
    tube(horns, [[11, 9, 2.2], [6, 8.5, 2.1], [3.5, 5.5, 1.6], [4, 2, 0.9]], 'W');
    horns.mirror(19.5).outline();
    horns.shade('W', 'S');
    const ears = part();
    rell(ears, 7.5, 14, 3.2, 1.8, -15, 'N');
    ears.mirror(19.5).outline().px('M', [6, 14], [7, 14], [8, 14], [33, 14], [32, 14], [31, 14]);
    const legs = part().rect(14, 32, 17, 35, 'N').rect(22, 32, 25, 35, 'N').rect(13, 36, 18, 37, 'U').rect(21, 36, 26, 37, 'U').outline();
    const torso = part().rrect(12, 21, 27, 31, 3, 'N');
    capsule(torso, 11, 24, 7.5, 29.5, 2.2, 'N');
    capsule(torso, 28, 24, 31.5, 29.5, 2.2, 'N');
    torso.outline();
    torso.ell(19.5, 25.5, 4.5, 3, 'A');
    const kilt = part().poly([[12, 28], [27, 28], [29, 33], [10, 33]], 'R').outline();
    kilt.shade('R', 'U').rect(12, 28, 27, 29, 'Y').rect(19, 28, 20, 29, 'W').px('U', [15, 31], [15, 32], [15, 33], [24, 31], [24, 32], [24, 33]);
    const head = part().ell(19.5, 13, 9, 7.5, 'N').outline();
    crescent(head, 'N', 'U', 19.5, 13, 8.5, 7, 1.5);
    head.ell(19.5, 17, 6, 3.6, 'A').rect(17, 16, 17, 17, 'K').rect(22, 16, 22, 17, 'K').px('K', [15, 18], [16, 19], [24, 18], [23, 19]);
    eye(head, 14, 10);
    eye(head, 24, 10);
    head.px('M', [12, 15], [13, 15], [26, 15], [27, 15]).rows(17, 4, ['K.K.K.', 'KKKKKK', '.KKKK.']);
    const ring = part().px('Y', [17, 19], [17, 20], [17, 21], [18, 22], [19, 23], [20, 23], [21, 22], [22, 21], [22, 20], [22, 19]).outline();
    return s.draw(horns).draw(ears).draw(legs).draw(torso).draw(kilt).draw(head).draw(ring);
  }],
];
