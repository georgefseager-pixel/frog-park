// Glitter: over the rainbow. 38 x 38.
import { scene, layer } from './draw.mjs';

const S = 38;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

const RAINBOW = ['R', 'O', 'Y', 'G', 'B', 'P'];

// Rings of colour about (cx, cy), from radius r inwards, each `w` thick, with
// the middle left empty. sq squashes or stretches the rings up and down.
function rings(l, cx, cy, r, w, cols, sq = 1) {
  cols.forEach((c, i) => l.ell(cx, cy, r - i * w, (r - i * w) * sq, c));
  return l.ell(cx, cy, r - cols.length * w, (r - cols.length * w) * sq, '.');
}

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// Everything within r of the line from (x0, y0) to (x1, y1): a sausage.
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A pointed petal, feather or wing from (x0, y0) to (x1, y1), `wide` across at its fattest.
const petal = (l, x0, y0, x1, y1, wide, c) => {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / len2;
    if (t < 0 || t > 1) return false;
    return Math.abs((x - x0) * dy - (y - y0) * dx) / len <= (wide / 2) * (1 - (2 * t - 1) ** 2) ** 0.6 + 0.2;
  }, c);
};

// A cut crystal from the middle of its base to its tip, `w` wide, with a light
// facet on the left, `mid` down the middle and a dark facet on the right.
const crystal = (bx, by, tx, ty, w, [hi, mid, lo]) => {
  const len = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / len, uy = (ty - by) / len, sh = len * 0.72;
  const at = (u, v) => [bx + ux * u - uy * v, by + uy * u + ux * v];
  const l = part().poly([at(0, -w / 2), at(sh, -w / 2), at(len, 0), at(sh, w / 2), at(0, w / 2)], mid);
  l.poly([at(0, -w / 2), at(sh, -w / 2), at(len, 0), at(sh, -w / 3.4), at(0, -w / 3.4)], hi);
  l.poly([at(0, w / 5), at(sh, w / 5), at(len, 0), at(sh, w / 2), at(0, w / 2)], lo);
  return l.outline();
};

// A sparkle: a four-pointed twinkle with a bright middle.
const spark = (l, x, y, c = 'Y', arm = 2, mid = 'W') => l.twinkle(x, y, c, arm).set(x, y, mid);

// A puffy cloud: a row of round bumps [cx, cy, r], filled down to row `base`.
function puff(l, bumps, base, c) {
  for (const [x, y, r] of bumps) l.circ(x, y, r, c).rect(Math.ceil(x - r), Math.round(y), Math.floor(x + r), base, c);
  return l;
}

export const pictures = [
  ['magic wand', () => {
    const s = scene(S, S, 'U');
    s.circ(12.5, 12.5, 15.5, 'P');
    const stick = capsule(part(), 16, 16, 33, 33, 2, 'W').outline();
    stick.where((x, y) => stick.get(x, y) === 'W' && (x + y) % 6 < 3, 'C');
    const bow = part().rows(19, 22, ['MM.....MM', 'MMM...MMM', 'MMMMMMMMM', 'MMM...MMM', 'MM.....MM']).outline();
    bow.shade('M', 'R').rect(23, 23, 23, 25, 'R').px('W', [19, 22], [25, 22]);
    const star = part().star(12.5, 12.5, 11, 'Y', 0.5).outline();
    star.shade('Y', 'O', { depth: 2 }).glint(9, 8);
    s.draw(stick).draw(star).draw(bow);
    spark(s, 31, 7, 'Y', 2); spark(s, 6, 31, 'Y', 1); spark(s, 33, 19, 'C', 1);
    return s.px('W', [26, 3], [35, 13], [3, 27], [11, 35], [17, 31]);
  }],

  ['four-leaf clover', () => {
    const s = scene(S, S, 'W').dots('M', 8, 8, { x0: 3, y0: 3 });
    const cx = 18.5, cy = 16.5;
    const stem = part().curve([18.5, 17], [23, 28], [28, 35], 'G', 2).outline();
    s.draw(stem);
    for (const k of [2, 3, 1, 0]) {
      const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k];
      const T = (u, v) => [cx + dx * u - dy * v, cy + dy * u + dx * v];
      const l = part().circ(...T(9, -3.7), 4.3, 'G').circ(...T(9, 3.7), 4.3, 'G').poly([T(9.5, -7.8), T(9.5, 7.8), T(0.5, 0)], 'G').outline();
      l.shade('G', 'D', { depth: 2 }).line(...T(3, 0), ...T(9, 0), 'D');
      const [gx, gy] = T(10, dx ? -4 : -4).map(Math.round);
      l.px('Y', [gx - 1, gy - 1], [gx, gy - 2]);
      s.draw(l);
    }
    const bug = part().ell(27, 13.5, 2.6, 2.1, 'R').outline().px('K', [26, 13], [28, 14], [28, 12], [24, 13], [24, 14]).px('W', [26, 12]);
    s.draw(bug).rect(8, 18, 9, 19, 'C').px('W', [8, 18]).rect(20, 27, 21, 28, 'C').px('W', [20, 27]).px('C', [13, 8]);
    spark(s, 4, 4, 'O', 2, 'Y'); spark(s, 33, 27, 'O', 1, 'Y'); spark(s, 6, 31, 'O', 1, 'Y');
    return s;
  }],

  ['crescent moon and stars', () => {
    const s = scene(S, S, 'V');
    s.circ(16, 17, 17.5, 'P');
    const cl = puff(part(), [[3, 35.5, 3.5], [9, 34, 4], [15, 36, 3], [24, 36, 3], [30, 34, 4.5], [36, 36, 3]], 37, 'M');
    cl.edge('M', 'W', 't').px('U', [5, 36], [6, 36], [7, 36], [11, 37], [12, 37], [27, 36], [28, 36], [29, 36], [33, 37], [34, 37]);
    const moon = part().circ(15.5, 17, 14.5, 'Y').circ(22.5, 13.5, 12, '.').circ(11.5, 16.5, 1.7, 'Y').outline();
    moon.shade('Y', 'O', { depth: 2 });
    moon.px('K', [5, 15], [6, 16], [7, 16], [8, 15], [9, 21], [10, 22], [11, 22]).rect(5, 19, 6, 20, 'M').px('W', [8, 6], [7, 7], [6, 8]);
    const stars = part().star(26, 13, 5.5, 'Y', 0.5).star(33, 22, 3.2, 'Y', 0.5).outline();
    stars.shade('Y', 'O').px('W', [25, 11]);
    s.draw(cl).draw(moon).draw(stars);
    spark(s, 33, 5, 'C', 1); spark(s, 21, 24, 'C', 1);
    return s.px('W', [3, 2], [28, 2], [36, 14], [1, 28], [24, 30], [35, 29]);
  }],

  ['rainbow with clouds', () => {
    const s = scene(S, S, 'C');
    s.circ(31.5, 5.5, 4.6, 'Y').px('W', [29, 3], [30, 2]);
    s.px('Y', [24, 5], [25, 5], [26, 10], [27, 9], [26, 1], [27, 2], [36, 10], [37, 11], [31, 12], [31, 13]);
    s.rows(2, 3, ['...WWW....', '.WWWWWWW..', 'WWWWWWWWWW']);
    s.ell(10, 40, 17, 8, 'G').ell(31, 40, 14, 7, 'D').ell(32, 41, 14, 7, 'G');
    s.px('D', [15, 34], [16, 33], [20, 36], [21, 35]).px('W', [17, 35], [22, 34], [19, 37]).px('Y', [18, 33], [15, 36], [23, 36]);
    const bow = rings(part(), 18.5, 24, 16.5, 2, RAINBOW).rect(0, 25, 37, 37, '.').outline();
    bow.px('W', [6, 13], [7, 12], [8, 11], [10, 9]);
    const cl = puff(part(), [[4.5, 30, 3], [9, 27.5, 4.5], [13.5, 30, 3.2]], 33, 'W').mirror(18.5).outline();
    cl.shade('W', 'S').face(9, 29, { gap: 4, blush: null }).face(28, 29, { gap: 4, blush: null });
    cl.px('M', [5, 30], [6, 30], [12, 30], [13, 30], [24, 30], [25, 30], [31, 30], [32, 30]);
    return s.draw(bow).draw(cl);
  }],

  ['winged heart', () => {
    const s = scene(S, S, 'P');
    puff(s, [[2, 35, 3], [8, 33.5, 4], [14, 35.5, 3]], 37, 'M'); puff(s, [[25, 35.5, 3], [31, 33.5, 4.2], [37, 35, 3]], 37, 'M');
    s.px('W', [3, 2], [34, 3], [2, 25], [35, 26], [18, 33], [10, 29], [27, 30]);
    const wing = part();
    const arm = (t) => [12.5 - 8 * t, 17 - 10 * t];
    for (const [t, deg, len] of [[1, 200, 2], [0.78, 165, 4], [0.55, 148, 6], [0.32, 132, 7], [0.1, 118, 6.5]]) { const a = (deg * Math.PI) / 180, [x, y] = arm(t); capsule(wing, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 2, 'W'); }
    capsule(wing, 12.5, 17, ...arm(1), 2.2, 'W');
    wing.mirror(18.5).outline();
    wing.shade('W', 'S').px('S', [7, 12], [6, 13], [5, 14], [9, 15], [8, 16], [7, 17], [6, 18], [11, 18], [10, 19], [9, 20]).px('S', [30, 12], [31, 13], [32, 14], [28, 15], [29, 16], [30, 17], [31, 18], [26, 18], [27, 19], [28, 20]);
    const halo = part().ell(18.5, 5.5, 6.5, 2.4, 'Y').ell(18.5, 5.5, 4.3, 0.9, '.').outline();
    halo.shade('Y', 'O');
    const heart = part().heart(18.5, 10, 19, 'R').outline();
    heart.shade('R', 'U', { depth: 2 }).arc(13.8, 14.5, 3, 3, 180, 260, 'M').px('W', [11, 14], [12, 13]).px('M', [22, 12], [23, 12]);
    s.draw(halo).draw(wing).draw(heart);
    spark(s, 5, 30, 'Y', 1); spark(s, 32, 29, 'Y', 1); spark(s, 18, 31, 'Y', 1);
    return s;
  }],

  ['shooting star', () => {
    const s = scene(S, S, 'B');
    s.sprinkle('W', 8, 4, { y1: 28 });
    s.ell(30, 40, 18, 8, 'V').ell(8, 41, 12, 6, 'V');
    for (const [x, y, h] of [[21, 27, 6], [27, 25, 7], [33, 27, 6]]) s.poly([[x, y], [x - 2.5, y + h], [x + 2.5, y + h]], 'K').rect(x, y + h, x, y + h + 1, 'K');
    const tail = rings(part(), 36, 46, 42, 2, ['R', 'O', 'Y', 'G', 'C', 'P']).where((x) => x > 24, '.').outline();
    tail.px('W', [9, 22], [10, 21], [5, 33], [15, 17]);
    const star = part().star(25.5, 12.5, 11, 'Y', 0.5).outline();
    star.shade('Y', 'O', { depth: 2 }).glint(22, 8).face(25.5, 13, { gap: 5, blush: null }).px('M', [19, 14], [20, 14], [21, 14], [30, 14], [31, 14], [32, 14]);
    s.draw(tail).draw(star);
    return spark(s, 5, 6, 'Y', 1).px('Y', [12, 10], [35, 23]);
  }],

  ['sun and moon', () => {
    const s = scene(S, S, 'V');
    s.rect(0, 0, 18, 37, 'C');
    s.rows(1, 3, ['..WWW..', 'WWWWWWW']).rows(2, 31, ['.WWW...', 'WWWWWWW']).rows(10, 34, ['.WW.', 'WWWW']);
    s.px('W', [24, 2], [33, 5], [35, 15], [30, 33], [22, 35], [36, 27]).rows(28, 30, ['.PPP...', 'PPPPPPP']).rows(29, 1, ['..PP.', 'PPPPP']);
    spark(s, 33, 10, 'Y', 1); spark(s, 34, 22, 'Y', 1); spark(s, 25, 32, 'Y', 1);
    const disc = part();
    for (let i = 0; i < 9; i++) { const a = ((95 + i * 21.25) * Math.PI) / 180, r = i % 2 ? 15 : 17.5, w = 0.2; disc.poly([[18.5 + Math.cos(a - w) * 10, 18.5 + Math.sin(a - w) * 10], [18.5 + Math.cos(a) * r, 18.5 + Math.sin(a) * r], [18.5 + Math.cos(a + w) * 10, 18.5 + Math.sin(a + w) * 10]], 'O'); }
    disc.circ(18.5, 18.5, 10.5, 'Y').where((x, y) => disc.get(x, y) === 'Y' && (x - 13.5) ** 2 + (y - 18.5) ** 2 > 100, 'W');
    disc.edge('Y', 'K', 'rtb', { against: 'W' }).outline();
    disc.shade('W', 'S').edge('Y', 'O', 'b', { against: 'K' });
    disc.px('K', [12, 16], [12, 17], [18, 16], [18, 17], [14, 20], [15, 21], [16, 20]).px('M', [10, 19], [11, 19], [19, 19], [20, 19]).px('W', [11, 12], [12, 11]);
    disc.px('K', [25, 16], [26, 17], [27, 16], [25, 21], [26, 22]).px('M', [26, 19], [27, 19]);
    return s.draw(disc);
  }],

  ['unicorn', () => {
    const s = scene(S, S, 'M');
    puff(s, [[3, 35, 3.5], [10, 34, 4], [17, 35.5, 3.5], [24, 35, 4], [31, 35, 3.5], [36, 36, 3]], 37, 'P');
    const tail = part();
    [[33.5, 24, 'R'], [35.3, 26.5, 'O'], [35.3, 29.5, 'Y'], [34.5, 32, 'G'], [35.3, 34.5, 'C']].forEach(([x, y, c]) => tail.circ(x, y, 2.2, c));
    tail.outline();
    const horn = part().rows(4, 0, ['Y.......', 'YY......', '.OY.....', '.YYO....', '..OYY...', '..YYOY..', '...OYYY.', '...YYYOY', '....YYYY']).outline();
    const u = part().ell(23.5, 27, 8.5, 6, 'W').poly([[13, 19], [19, 12], [25, 21], [17, 26]], 'W');
    u.rect(16, 30, 19, 36, 'W').rect(21, 32, 23, 36, 'W').rect(26, 32, 28, 36, 'W').rect(29, 30, 32, 36, 'W');
    u.ell(12.5, 13.5, 7.5, 6.5, 'W').rrect(2, 13, 11, 20, 3, 'W').poly([[6, 9], [2, 14], [8, 15]], 'W').poly([[13, 8], [15.5, 2], [18, 8]], 'W');
    u.outline().shade('W', 'S', { depth: 2 });
    for (const [x0, x1] of [[16, 19], [21, 23], [26, 28], [29, 32]]) u.rect(x0, 35, x1, 36, 'Y');
    u.rect(10, 12, 11, 14, 'K').px('W', [10, 12]).px('K', [4, 16], [4, 18], [5, 19], [6, 19]).px('M', [12, 16], [13, 16], [12, 17], [13, 17], [15, 5], [15, 6]);
    const mane = part();
    [[19, 7.5, 'R'], [21.5, 10, 'O'], [22.5, 13.5, 'Y'], [23, 17, 'G'], [24.5, 20, 'C'], [27, 22.5, 'P']].forEach(([x, y, c]) => mane.circ(x, y, 2.5, c));
    mane.outline();
    s.draw(tail).draw(horn).draw(u).draw(mane);
    return spark(s, 31, 8, 'Y', 2).px('W', [1, 5], [26, 3], [35, 16], [2, 27], [29, 17]).px('Y', [27, 13], [1, 22]);
  }],

  ['crystal ball', () => {
    const s = scene(S, S, 'R');
    for (const x of [1, 7, 29, 35]) s.rect(x, 0, x + 1, 29, 'U');
    s.band(30, 37, 'V').band(30, 30, 'B');
    for (const [x, y] of [[4, 34], [13, 36], [24, 36], [33, 34]]) s.twinkle(x, y, 'Y');
    const ball = part().circ(18.5, 14.5, 12.5, 'C').outline();
    ball.shade('C', 'B', { depth: 2 });
    for (let i = 0; i <= 70; i++) { const t = i / 70, a = t * 3 * Math.PI + 0.4, r = 1 + 7.5 * t; ball.dab(18.5 + Math.cos(a) * r, 15.5 + Math.sin(a) * r * 0.85, t < 0.4 ? 'M' : 'P', 2.2); }
    ball.arc(18.5, 14.5, 10, 10, 200, 250, 'W', 2).px('W', [9, 17], [9, 18]);
    spark(ball, 18, 15, 'W', 1, 'Y'); ball.px('Y', [24, 9], [13, 22], [26, 19]).px('W', [14, 8], [23, 22]);
    const stand = part().poly([[12, 26], [25, 26], [28, 30], [9, 30]], 'Y').rect(8, 30, 29, 32, 'Y').outline();
    stand.shade('Y', 'O', { depth: 2 }).rect(9, 30, 28, 30, 'O').px('W', [12, 27], [13, 27], [9, 31], [10, 31]).px('R', [18, 28], [19, 28]);
    s.draw(ball).draw(stand);
    return spark(s, 33, 5, 'Y', 1).px('Y', [4, 10], [5, 22], [32, 20]);
  }],

  ['ringed planet', () => {
    const s = scene(S, S, 'V');
    s.circ(4, 31, 7.5, 'B').circ(35, 2, 6, 'B').sprinkle('W', 12, 9, { only: 'V' }).px('C', [4, 9], [33, 30], [12, 34], [27, 3], [2, 20], [35, 17]);
    spark(s, 6, 4, 'Y', 1); spark(s, 31, 34, 'Y', 1);
    const moon = part().circ(31.5, 7.5, 2.6, 'S').outline().px('W', [30, 6], [31, 6]).px('V', [33, 8], [32, 9]);
    const ring = rell(part(), 18.5, 20, 18.6, 6.4, -18, 'Y');
    rell(ring, 18.5, 20, 14.6, 3.2, -18, '.').outline();
    ring.shade('Y', 'O').edge('Y', 'W', 't', { against: 'K' });
    const front = ring.clone().where((x, y) => (y - 20) * Math.cos(-0.314) - (x - 18.5) * Math.sin(-0.314) < 0.3, '.');
    const planet = part().circ(18.5, 18.5, 12.5, 'M').outline();
    const lat = (x, y) => y - 18.5 + (x - 18.5) * 0.33;
    planet.where((x, y) => planet.get(x, y) === 'M' && (lat(x, y) < -8 || (lat(x, y) > 6.5 && lat(x, y) < 9.5)), 'P');
    planet.shade('M', 'U', { depth: 2 }).shade('P', 'V', { depth: 2 }).arc(18.5, 18.5, 10, 10, 200, 245, 'W');
    planet.face(17.5, 14, { gap: 6, eyes: 'tall', blush: null }).px('R', [11, 15], [12, 15], [13, 15], [22, 14], [23, 14], [24, 14]);
    return s.draw(moon).draw(ring).draw(planet).draw(front);
  }],

  ['potion bottle', () => {
    const s = scene(S, S, 'A').dots('W', 8, 8, { x0: 3, y0: 3 });
    s.band(34, 37, 'N').band(34, 34, 'K');
    const b = part().poly([[15, 12], [22, 12], [31, 29], [6, 29]], 'C').rrect(6, 27, 31, 33, 3, 'C').rect(15, 6, 22, 13, 'C').rect(14, 5, 23, 6, 'C').outline();
    b.edge('C', 'B', 'r', { against: 'K' });
    b.where((x, y) => 'CB'.includes(b.get(x, y) || '-') && y >= 16, 'x');
    for (let y = 16; y <= 33; y++) for (let x = 0; x < S; x++) if (b.get(x, y) === 'x') b.set(x, y, RAINBOW[Math.min(5, Math.floor((y - 16) / 3))]);
    for (let y = 17; y <= 31; y++) { let x = 0; while (b.get(x, y) === null || b.get(x, y) === 'K') x++; if (y < 26 || y > 28) b.set(x + 1, y, 'W'); }
    b.px('W', [16, 8], [16, 9], [16, 10], [16, 15], [17, 15], [20, 15], [21, 15]).rows(21, 20, ['.W.', 'W.W', '.W.']).px('W', [25, 26], [18, 29], [24, 31]);
    b.rect(15, 11, 22, 12, 'M').px('R', [22, 11], [22, 12], [21, 12]);
    const cork = part().rect(16, 1, 21, 4, 'N').outline().px('A', [16, 1], [17, 1], [16, 2]).px('K', [20, 3]);
    const tag = part().star(29.5, 12.5, 3.6, 'Y', 0.5).outline().px('W', [29, 11]);
    s.draw(b).draw(cork).px('K', [24, 12], [25, 11], [26, 11]).draw(tag);
    spark(s, 5, 9, 'M', 1); spark(s, 31, 3, 'M', 1); spark(s, 6, 22, 'Y', 1, 'W');
    return s.px('M', [10, 4], [33, 21]);
  }],

  ['wizard hat', () => {
    const s = scene(S, S, 'O');
    s.dots('Y', 9, 9, { x0: 4, y0: 4 });
    const beard = part().ell(18.5, 28.5, 9.5, 5.5, 'W').poly([[9.5, 29], [27.5, 29], [18.5, 37.5]], 'W').outline();
    beard.shade('W', 'S', { depth: 2 }).px('S', [13, 31], [14, 32], [23, 31], [22, 32], [18, 34], [18, 35], [19, 35]);
    beard.circ(18.5, 28.5, 2.4, 'A').px('M', [19, 29], [20, 29], [19, 30], [18, 30]).px('W', [17, 27]).px('K', [15, 31], [16, 32], [17, 32], [20, 32], [21, 32], [22, 31]);
    const hat = part().poly([[10, 22], [14, 10], [12, 4], [8, 2.5], [15, 0.5], [20, 4], [23, 11], [27, 22]], 'B').ell(18.5, 22.5, 15.5, 3.4, 'B').outline();
    hat.shade('B', 'V', { depth: 2 });
    hat.where((x, y) => 'BV'.includes(hat.get(x, y) || '-') && y >= 17 && y <= 20 && Math.abs(x - 18.5) < 5.6 + (y - 8) * 0.33, 'P').px('M', [12, 17], [13, 17], [14, 17], [12, 18]);
    hat.star(17.5, 11, 3.2, 'Y', 0.5).px('Y', [14, 5], [21, 15], [13, 14], [22, 8], [12, 23], [25, 23], [6, 23], [31, 23], [18, 24]).twinkle(18, 5, 'Y');
    hat.px('C', [4, 22], [5, 21], [6, 21], [7, 20], [8, 20], [9, 20]);
    const drop = part().star(6.5, 6.5, 3, 'Y', 0.5).outline().px('W', [6, 5]);
    s.draw(beard).draw(hat).px('K', [8, 4]).draw(drop);
    spark(s, 31, 8, 'W', 2, 'Y'); spark(s, 3, 15, 'W', 1, 'Y'); spark(s, 33, 31, 'W', 1, 'Y'); spark(s, 4, 33, 'W', 1, 'Y');
    return s;
  }],

  ['pot of gold', () => {
    const s = scene(S, S, 'C');
    s.rows(26, 5, ['...WWW....', '.WWWWWWW..', 'WWWWWWWWWW']).px('W', [33, 14], [29, 18]);
    s.band(31, 37, 'G').px('G', [2, 30], [3, 30], [9, 30], [30, 30], [35, 30], [36, 30]);
    s.px('D', [1, 33], [2, 32], [8, 36], [9, 35], [29, 33], [30, 32], [35, 33], [36, 32], [14, 37], [15, 36], [22, 37], [23, 36], [28, 37], [6, 31]);
    const bow = rings(part(), -2, 22, 26, 2, RAINBOW).where((x, y) => y > 22, '.').outline();
    const pot = part().ell(18.5, 27.5, 12, 7.5, 'V').rect(0, 0, 37, 21, '.').rect(10, 34, 12, 36, 'V').rect(25, 34, 27, 36, 'V').outline();
    pot.edge('V', 'K', 'br', { against: 'K', depth: 2 }).arc(18.5, 27.5, 9.5, 5.5, 150, 215, 'B', 2).px('W', [9, 26], [10, 25]);
    const gold = part().ell(18.5, 19.5, 9.5, 3.5, 'Y').circ(14, 16.5, 2.6, 'Y').circ(19, 15, 3.2, 'Y').circ(23.5, 17, 2.6, 'Y').outline();
    gold.shade('Y', 'O').px('O', [12, 18], [13, 19], [14, 19], [17, 17], [18, 18], [19, 18], [22, 19], [23, 20], [24, 20]).px('W', [13, 15], [18, 13], [19, 13], [23, 16], [10, 19]);
    const rim = part().ell(18.5, 22.5, 11.5, 1.8, 'V').outline().rect(9, 22, 20, 22, 'B').px('W', [10, 22], [11, 22]);
    const coins = part().ell(4.5, 34, 2.5, 1.6, 'Y').ell(32.5, 35, 2.5, 1.6, 'Y').outline().px('O', [5, 35], [6, 34], [33, 36], [34, 35]).px('W', [3, 33], [31, 34]);
    s.draw(bow).draw(pot).draw(gold).draw(rim).draw(coins);
    return spark(s, 28, 12, 'Y', 1).px('W', [31, 24], [6, 27]);
  }],

  ['swirling galaxy', () => {
    const s = scene(S, S, 'K');
    const cx = 18.5, cy = 18.5, tilt = -0.42;
    const put = (r, th, c, t) => { const x = r * Math.cos(th), y = r * Math.sin(th) * 0.62; s.dab(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), c, t); };
    rell(s, cx, cy, 18, 11.5, -24, 'V');
    for (const [k, band] of [[1, ['B', 'B', 'B', 'B']], [0.6, ['M', 'P', 'P', 'B']], [0.3, ['W', 'M', 'P', 'B']]]) {
      for (const arm of [0, Math.PI]) for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        put(2.5 + 15.5 * u, arm + u * 2.1 * Math.PI, band[Math.min(3, Math.floor(u * 4))], (4.6 - 2.4 * u) * k);
      }
    }
    s.circ(cx, cy, 3.4, 'Y').circ(cx, cy, 2, 'W').px('O', [16, 21], [17, 21], [21, 16], [20, 16], [21, 17]);
    s.sprinkle('W', 14, 6, { only: 'K' }).px('C', [3, 5], [34, 32], [30, 4], [6, 33], [12, 28], [25, 9]);
    spark(s, 5, 28, 'C', 1); spark(s, 32, 9, 'C', 1);
    return s.px('Y', [10, 4], [27, 34], [2, 17], [35, 20], [20, 31]);
  }],

  ['genie lamp', () => {
    const s = scene(S, S, 'P');
    s.px('Y', [3, 4], [9, 13], [2, 20], [35, 25], [31, 30]).twinkle(5, 9, 'Y');
    const smoke = part();
    for (let i = 0; i <= 40; i++) { const u = i / 40, v = 1 - u; smoke.dab(v * v * 34.5 + 2 * v * u * 34 + u * u * 21, v * v * 13 + 2 * v * u * 2 + u * u * 6, 'C', 2 + 6.4 * u); }
    smoke.circ(15.5, 7.5, 3.6, 'C').circ(11, 10, 2.6, 'C').circ(8.5, 6.5, 1.6, 'C');
    smoke.shade('C', 'B').edge('C', 'W', 't', { against: '.' });
    smoke.px('Y', [21, 6], [14, 8]).px('W', [20, 6], [22, 6], [21, 5], [21, 7], [27, 6], [10, 10]);
    const cushion = part().ell(18.5, 33.5, 15, 3.5, 'R').outline();
    cushion.shade('R', 'U').px('M', [5, 34], [6, 33], [7, 33], [8, 33], [5, 33], [28, 32], [29, 33], [30, 33]).rect(1, 33, 2, 36, 'Y').rect(35, 33, 36, 36, 'Y').px('O', [2, 35], [2, 36], [36, 35], [36, 36]);
    const lamp = part().ell(16.5, 24, 9, 5, 'Y').poly([[23, 21], [33, 15], [35, 17], [25, 28]], 'Y').poly([[12, 28], [21, 28], [23, 31], [10, 31]], 'Y');
    lamp.ell(16.5, 19, 4.4, 1.8, 'Y').circ(16.5, 16.2, 1.5, 'Y');
    lamp.arc(6.5, 23, 3, 3.6, 60, 300, 'Y', 2);
    lamp.outline().shade('Y', 'O', { depth: 2 });
    lamp.arc(16.5, 24, 6.5, 3, 190, 250, 'W').px('W', [16, 15], [30, 17], [29, 18]).rect(11, 25, 22, 25, 'O').rect(15, 22, 17, 23, 'R').px('M', [15, 22]).px('K', [34, 16]);
    s.draw(smoke).draw(cushion).draw(lamp);
    return s.px('W', [31, 4], [6, 16], [36, 21]);
  }],

  ['toadstool house', () => {
    const s = scene(S, S, 'C');
    s.rows(1, 3, ['..WWW...', 'WWWWWWW.', '.WWWWWWW']).px('W', [34, 20], [2, 22]);
    s.band(32, 37, 'G').px('G', [1, 31], [2, 31], [6, 31], [30, 31], [34, 31], [35, 31]);
    s.px('D', [2, 34], [3, 33], [9, 36], [10, 35], [30, 36], [31, 35], [35, 33], [36, 34], [5, 37]);
    s.poly([[15, 33], [22, 33], [25, 37], [12, 37]], 'A').px('N', [15, 35], [21, 36], [18, 34]);
    const smoke = part().circ(30, 3.5, 1.6, 'W').circ(33, 1.5, 2, 'W');
    const chim = part().rect(27, 5, 29, 10, 'N').rect(26, 4, 30, 5, 'N').outline().px('A', [27, 6], [27, 7], [27, 8]);
    const stem = part().poly([[11, 17], [26, 17], [29, 33], [8, 33]], 'A').outline();
    stem.edge('A', 'N', 'r', { against: 'K' }).rect(11, 17, 26, 18, 'N');
    stem.rrect(15, 23, 22, 33, 3, 'K').rrect(16, 24, 21, 33, 2, 'N').px('Y', [20, 29]).px('A', [17, 26], [17, 27]).rect(18, 25, 19, 26, 'Y');
    for (const x of [11, 24]) stem.rect(x, 21, x + 3, 25, 'K').rect(x + 1, 22, x + 2, 24, 'Y').px('W', [x + 1, 22]);
    const cap = part().ell(18.5, 14, 16.5, 11, 'R').rect(0, 18, 37, 37, '.').outline();
    cap.shade('R', 'U', { depth: 2 });
    for (const [x, y, r] of [[10, 9.5, 2.4], [19.5, 6.5, 2.2], [27.5, 11, 2.2], [5.5, 14.5, 1.5], [15, 14, 1.6], [22, 14.5, 1.3], [32, 15, 1.3]]) cap.circ(x, y, r, 'W');
    cap.px('M', [6, 9], [7, 8], [8, 7], [10, 5]);
    s.draw(smoke).draw(chim).draw(stem).draw(cap);
    for (const [x, y, c] of [[4, 33, 'M'], [33, 34, 'Y'], [28, 35, 'M'], [7, 35, 'Y']]) s.rows(x - 1, y - 1, ['.c.', 'cWc', '.c.'].map((r) => r.replaceAll('c', c)));
    return s;
  }],

  ['crystals', () => {
    const s = scene(S, S, 'V');
    s.poly([[0, 0], [9, 0], [6, 4], [4, 9], [2, 5], [0, 7]], 'K').poly([[27, 0], [37, 0], [37, 9], [35, 4], [32, 7], [30, 2]], 'K').poly([[14, 0], [21, 0], [18, 3]], 'K');
    s.band(34, 37, 'K');
    s.draw(crystal(12, 32, 6, 7, 7, ['W', 'C', 'B'])).draw(crystal(25, 32, 32, 9, 7, ['W', 'M', 'U']));
    s.draw(crystal(18.5, 33, 18.5, 2, 10, ['M', 'P', 'V']).px('W', [15, 9], [15, 10], [15, 11], [15, 14]));
    s.draw(crystal(8, 34, 2, 21, 5, ['W', 'M', 'U'])).draw(crystal(29, 34, 35, 22, 5, ['W', 'C', 'B'])).draw(crystal(15, 35, 12, 24, 5, ['C', 'B', 'V']));
    s.draw(crystal(23, 35, 25, 26, 4, ['M', 'P', 'V']));
    const rock = part().ell(18.5, 36, 17, 3.2, 'S').circ(6, 34.5, 2.2, 'S').circ(20, 34.5, 1.8, 'S').circ(31, 34.6, 2, 'S').outline();
    rock.shade('S', 'V').px('W', [5, 33], [6, 33], [19, 33], [30, 33]);
    s.draw(rock);
    spark(s, 26, 5, 'Y', 2); spark(s, 3, 14, 'Y', 1); spark(s, 34, 16, 'Y', 1);
    return s.px('W', [11, 3], [23, 12], [1, 27], [36, 29], [10, 14], [28, 20]);
  }],

  ['spell book', () => {
    const s = scene(S, S, 'G');
    for (let y = 2, r = 0; y < 33; y += 6, r++) for (let x = r % 2 ? 4 : 1; x < S; x += 6) s.rows(x - 1, y - 1, ['.D.', 'DDD', '.D.']);
    s.band(34, 37, 'N').band(34, 34, 'K');
    const pages = part().rect(10, 6, 31, 33, 'W').outline();
    pages.rect(29, 8, 29, 32, 'S').rect(31, 8, 31, 32, 'S').rect(11, 32, 30, 32, 'S');
    const mark = part().rect(13, 33, 15, 36, 'R').outline().px('.', [14, 37]);
    const cover = part().rect(6, 3, 27, 30, 'P').outline();
    cover.shade('P', 'V').rect(6, 3, 8, 30, 'V').px('Y', [6, 7], [7, 7], [8, 7], [6, 26], [7, 26], [8, 26]);
    for (const [x, y, dx, dy] of [[10, 4, 1, 1], [27, 3, -1, 1], [10, 30, 1, -1], [27, 30, -1, -1]]) for (let i = 0; i < 4; i++) cover.rect(Math.min(x, x + dx * (3 - i)), y + dy * i, Math.max(x, x + dx * (3 - i)), y + dy * i, 'Y');
    cover.circ(18.5, 14.5, 6.6, 'Y').circ(18.5, 14.5, 5.2, 'V').star(18.5, 14.8, 4.6, 'Y', 0.5).px('W', [18, 12], [13, 10], [14, 9]);
    cover.rect(14, 24, 23, 24, 'M').rect(16, 26, 21, 26, 'M');
    const clasp = part().rect(25, 16, 32, 19, 'Y').outline().px('O', [25, 19], [26, 19], [27, 19], [28, 19], [29, 19], [30, 19], [31, 19], [32, 19], [32, 18]).px('K', [30, 17]).px('W', [25, 16], [26, 16]);
    s.draw(pages).draw(mark).draw(cover).draw(clasp);
    spark(s, 33, 4, 'Y', 2); spark(s, 2, 14, 'M', 1); spark(s, 34, 26, 'M', 1);
    return s.px('W', [3, 31], [35, 12], [31, 1]);
  }],

  ['paper lanterns', () => {
    const s = scene(S, S, 'B');
    s.px('W', [3, 12], [34, 9], [13, 30], [25, 33], [2, 25], [35, 27], [12, 10]);
    s.band(34, 37, 'V');
    for (const [x, w, h] of [[0, 6, 4], [8, 5, 2], [15, 7, 5], [24, 5, 3], [31, 7, 5]]) s.rect(x, 34 - h, x + w - 1, 37, 'V').px('Y', [x + 1, 35 - h], [x + w - 2, 37 - h]);
    s.curve([0, 2], [18.5, 9], [37, 2], 'K');
    const lantern = (cx, top, r, c, lo, glow) => {
      const cy = top + 2 + r * 0.9, l = part().ell(cx, cy, r, r * 0.9, c).rect(Math.round(cx - r * 0.4), top, Math.round(cx + r * 0.4), top + 2, 'K');
      l.rect(Math.round(cx - r * 0.4), Math.round(cy + r * 0.9), Math.round(cx + r * 0.4), Math.round(cy + r * 0.9) + 1, 'K').outline();
      l.shade(c, lo, { depth: r > 6 ? 2 : 1 });
      l.ell(cx, cy, r * 0.45, r * 0.55, glow).arc(cx, cy, r * 0.7, r * 0.86, 100, 260, lo).arc(cx, cy, r * 0.7, r * 0.86, -80, 80, lo);
      l.px('W', [Math.round(cx - r * 0.55), Math.round(cy - r * 0.5)], [Math.round(cx - r * 0.55) + 1, Math.round(cy - r * 0.5) - 1]);
      const by = Math.round(cy + r * 0.9) + 2;
      l.rect(Math.floor(cx), by, Math.floor(cx), by + Math.round(r * 0.6), 'Y').rect(Math.floor(cx) - 1, by + Math.round(r * 0.6), Math.floor(cx) + 1, by + Math.round(r * 0.6) + 1, 'O');
      return l;
    };
    s.rect(7, 4, 7, 6, 'K').rect(18, 6, 18, 8, 'K').rect(30, 4, 30, 7, 'K');
    s.draw(lantern(7.5, 7, 5, 'Y', 'O', 'W')).draw(lantern(18.5, 9, 8.5, 'R', 'U', 'O')).draw(lantern(30.5, 8, 5.5, 'M', 'U', 'W'));
    return s;
  }],

  ['castle on a cloud', () => {
    const s = scene(S, S, 'C');
    s.rows(0, 11, ['..WWW...', 'WWWWWWW.', '.WWWWWWW']).rows(30, 21, ['..WWW...', 'WWWWWWWW']).px('W', [3, 3], [30, 4], [35, 13], [1, 22]);
    const wall = part().rect(11, 20, 26, 31, 'M').px('M', [12, 19], [14, 19], [23, 19], [25, 19]).outline();
    wall.rrect(16, 22, 21, 31, 2, 'N').rect(18, 23, 18, 31, 'K').px('Y', [17, 26], [20, 26]).rect(13, 23, 13, 25, 'R').rect(24, 23, 24, 25, 'R');
    const side = part().rect(5, 15, 11, 31, 'M').rect(4, 14, 12, 15, 'M').rect(26, 15, 32, 31, 'M').rect(25, 14, 33, 15, 'M').outline();
    side.shade('M', 'R').rect(8, 19, 9, 22, 'Y').rect(28, 19, 29, 22, 'Y').px('K', [8, 18], [9, 18], [28, 18], [29, 18]).px('W', [5, 16], [5, 17], [5, 18], [26, 16], [26, 17], [26, 18]);
    const mid = part().rect(15, 10, 22, 20, 'M').rect(14, 9, 23, 10, 'M').outline();
    mid.shade('M', 'R').rect(18, 13, 19, 16, 'Y').px('K', [18, 12], [19, 12]).px('W', [15, 11], [15, 12], [15, 13]);
    const roofs = part().poly([[18.5, 2], [13, 8], [24, 8]], 'P').poly([[8.5, 7], [3, 13], [14, 13]], 'P').poly([[28.5, 7], [23, 13], [34, 13]], 'P').outline();
    roofs.shade('P', 'V').px('W', [17, 5], [16, 6], [7, 10], [6, 11], [27, 10], [26, 11]);
    const flags = part().rect(18, 0, 18, 1, 'K').rect(19, 0, 21, 1, 'R').rect(8, 4, 8, 5, 'K').rect(9, 4, 11, 5, 'R').rect(28, 4, 28, 5, 'K').rect(29, 4, 31, 5, 'R');
    const cloud = puff(part(), [[4, 34, 3], [9, 32.5, 4], [15, 33, 3.5], [21, 32.5, 4], [27, 33, 3.5], [32, 34, 3.5]], 36, 'W').outline();
    cloud.shade('W', 'S');
    s.draw(wall).draw(side).draw(mid).draw(roofs).draw(flags).draw(cloud);
    return spark(s, 34, 3, 'Y', 1).px('Y', [2, 28], [36, 27], [13, 3]);
  }],

  ['phoenix', () => {
    const s = scene(S, S, 'V');
    const sh = [15, 18];
    const shape = [[15, 16.5], [10.5, 14], [7.5, 8], [5, 3], [2, 1.5], [1, 7], [1.5, 12], [3, 16], [6, 19.5], [10, 22], [15, 22]];
    const wing = part();
    for (const [k, c] of [[1, 'R'], [0.7, 'O'], [0.4, 'Y']]) wing.poly(shape.map(([x, y]) => [sh[0] + (x - sh[0]) * k, sh[1] + (y - sh[1]) * k]), c);
    wing.circ(0, 4.4, 1.7, '.').circ(0.2, 9.8, 1.5, '.').circ(1.4, 14.6, 1.4, '.').circ(4, 18.6, 1.4, '.').circ(7.8, 21.8, 1.4, '.');
    wing.mirror(18.5).outline();
    wing.edge('R', 'U', 'b', { against: 'K' }).px('M', [4, 3], [5, 4], [6, 5], [7, 7], [31, 3], [30, 4]);
    const tail = part().curve([16, 26], [9, 27], [6, 32], 'R', 2.6).circ(6, 33, 2.6, 'Y').mirror(18.5);
    capsule(tail, 18.5, 26, 18.5, 32, 1.5, 'O').circ(18.5, 33.5, 2.6, 'Y').outline();
    tail.px('C', [6, 33], [6, 34], [5, 33], [31, 33], [31, 34], [32, 33], [18, 34], [19, 34], [18, 33], [19, 33]);
    const body = part().ell(18.5, 21, 4.6, 6, 'R').circ(18.5, 8, 5, 'R').rect(16, 11, 21, 16, 'R');
    capsule(body, 19.5, 3.5, 20, 0.8, 0.8, 'Y'); capsule(body, 21.5, 4, 24, 1.5, 0.8, 'O'); capsule(body, 23, 6, 26.5, 4.5, 0.8, 'Y');
    body.outline().shade('R', 'U');
    body.ell(18.5, 21.5, 2.8, 4.6, 'O').ell(18.5, 22.5, 1.5, 2.8, 'Y');
    body.rect(16, 6, 17, 8, 'K').px('W', [16, 6], [19, 4], [20, 4], [18, 5]).px('M', [18, 10], [19, 10]);
    const beak = part().poly([[13.5, 7], [10, 9.5], [13.5, 10.5]], 'Y').outline().px('O', [12, 10], [13, 10]);
    s.draw(tail).draw(wing).draw(body).draw(beak);
    spark(s, 3, 27, 'O', 1, 'Y'); spark(s, 34, 25, 'O', 1, 'Y'); spark(s, 12, 3, 'O', 1, 'Y');
    return s.px('Y', [11, 31], [26, 31], [1, 33], [36, 33], [29, 12]).px('O', [25, 36], [12, 36]).px('W', [2, 22], [35, 20], [29, 36], [9, 36], [25, 13]);
  }],

  ['fairy', () => {
    const s = scene(S, S, 'D');
    s.circ(2, 37, 7, 'G').circ(35, 38, 8, 'G').circ(18, 42, 9, 'G').px('Y', [4, 33], [33, 33], [16, 36]);
    s.rows(0, 0, ['GGGGG', 'GGGG.', 'GG...', 'G....']).rows(31, 30, ['...G', '..GG']).px('G', [37, 0], [36, 0], [37, 1]);
    const wing = part();
    petal(wing, 19, 18, 1.5, 9, 10, 'C'); petal(wing, 19, 21, 4.5, 30, 7, 'C');
    wing.mirror(18.5).outline();
    wing.shade('C', 'B');
    petal(wing, 13, 14, 5, 10.5, 2.5, 'W'); petal(wing, 24, 14, 32, 10.5, 2.5, 'W'); wing.px('W', [10, 25], [9, 26], [27, 25], [28, 26]);
    const back = part().circ(18.5, 11.5, 7.6, 'O').rrect(11, 11, 26, 19, 2, 'O').outline();
    back.shade('O', 'R');
    const f = part().poly([[16, 18], [21, 18], [25, 28], [12, 28]], 'M').rect(16, 29, 17, 32, 'A').rect(20, 29, 21, 32, 'A');
    capsule(f, 15, 20, 11, 23, 1, 'A'); capsule(f, 22, 20, 27, 15, 1, 'A');
    f.circ(18.5, 12, 5.6, 'A').outline();
    f.shade('M', 'R').rect(16, 32, 17, 33, 'P').rect(20, 32, 21, 33, 'P').px('Y', [18, 22], [15, 25], [21, 25], [18, 26]).rect(16, 19, 21, 19, 'W');
    f.face(18.5, 13, { gap: 4, eyes: 'tall', blush: 'M' });
    f.where((x, y) => f.get(x, y) === 'A' && y <= 9 && y >= 6, 'O').px('O', [13, 10], [14, 10], [23, 10], [24, 10], [13, 11], [24, 11]).px('Y', [15, 6], [16, 5], [17, 5]);
    f.rows(21, 5, ['.M.', 'MYM', '.M.']);
    const wand = part().star(31.5, 4.5, 3.4, 'Y', 0.5).outline();
    s.draw(wing).draw(back).line(27, 15, 31, 8, 'K').draw(f).draw(wand);
    return s.px('Y', [26, 5], [35, 11], [6, 4], [28, 9]).px('W', [36, 6], [25, 2], [2, 19], [34, 26], [10, 2]);
  }],

  ['dream catcher', () => {
    const s = scene(S, S, 'V');
    s.circ(18.5, 14.5, 16.5, 'B');
    s.px('W', [2, 2], [35, 2], [1, 28], [36, 30], [13, 33], [24, 34]).twinkle(34, 24, 'W').twinkle(3, 33, 'W');
    const cx = 18.5, cy = 13.5;
    const web = part();
    const at = (i, r) => { const a = (i * Math.PI) / 4 + Math.PI / 8; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    for (let i = 0; i < 8; i++) web.line(cx, cy, ...at(i, 9.5), 'W');
    for (const r of [4, 7.2]) for (let i = 0; i < 8; i++) web.line(...at(i, r), ...at(i + 1, r), 'W');
    web.rect(18, 13, 19, 14, 'Y').px('C', [14, 9], [23, 9], [14, 18], [23, 18], [18, 6], [19, 21]).px('R', [12, 13], [25, 14]);
    const hoop = part().circ(cx, cy, 11.5, 'N').circ(cx, cy, 9.2, '.').outline();
    hoop.where((x, y) => hoop.get(x, y) === 'N' && (x + y) % 5 < 2, 'A');
    const feathers = part();
    petal(feathers, 18.5, 28, 18.5, 37.5, 5.4, 'W'); petal(feathers, 9, 26, 7, 35.5, 4.6, 'W'); petal(feathers, 28, 26, 30, 35.5, 4.6, 'W');
    feathers.outline();
    feathers.where((x, y) => feathers.get(x, y) === 'W' && y >= 33 && x >= 13 && x <= 24, 'M').where((x, y) => feathers.get(x, y) === 'W' && (x < 13 || x > 24) && y >= 31, 'C');
    feathers.line(18.5, 29, 18.5, 36, 'S').line(8.6, 27, 7.4, 34, 'S').line(28.4, 27, 29.6, 34, 'S');
    s.rect(18, 0, 19, 1, 'K').draw(web).draw(hoop);
    s.rect(18, 25, 18, 27, 'K').line(10, 22, 9, 25, 'K').line(27, 22, 28, 25, 'K').px('R', [18, 26], [19, 26], [9, 24], [28, 24], [8, 24], [29, 24]).px('Y', [18, 27], [19, 27], [9, 25], [28, 25]);
    return s.draw(feathers);
  }],

  ['floating island', () => {
    const s = scene(S, S, 'M');
    s.circ(31, 7, 4.5, 'Y').px('W', [29, 5], [30, 4]);
    puff(s, [[2, 34, 3], [7, 32.5, 4], [13, 34.5, 3]], 37, 'W'); puff(s, [[27, 35, 3], [32, 33.5, 4], [37, 35, 3]], 37, 'W');
    s.rows(1, 12, ['..WWW..', 'WWWWWWW']).rows(29, 16, ['.WWW...', 'WWWWWWW']);
    s.px('K', [22, 4], [23, 5], [24, 4], [16, 2], [17, 3], [18, 2]);
    const rock = part().poly([[4, 21], [33, 21], [29, 26], [25, 29], [22, 34], [19, 36], [16, 32], [12, 29], [7, 25]], 'N').outline();
    rock.shade('N', 'U', { depth: 2 }).px('A', [8, 24], [9, 25], [10, 26], [13, 28], [14, 29], [17, 31], [18, 33]).px('S', [20, 26], [21, 26], [20, 27], [15, 25], [26, 25], [27, 25]).px('U', [21, 27], [16, 25], [16, 26], [27, 26]);
    const top = part().ell(18.5, 20, 15.5, 3.6, 'G').outline();
    top.shade('G', 'D').px('G', [7, 23], [8, 23], [8, 24], [14, 23], [22, 23], [23, 23], [23, 24], [29, 22], [29, 23]).px('Y', [16, 19], [27, 21], [6, 20]).px('W', [24, 20], [10, 21]);
    const tree = part().rect(10, 12, 11, 18, 'N').circ(10.5, 8.5, 5.4, 'G').outline();
    tree.shade('G', 'D', { depth: 2 }).px('M', [8, 6], [12, 8], [9, 10], [13, 5]).px('W', [8, 5]).px('K', [11, 14], [11, 15], [11, 16], [11, 17]);
    const house = part().rect(20, 12, 28, 18, 'W').outline();
    house.rect(27, 12, 28, 18, 'S').rect(23, 14, 25, 18, 'N').px('Y', [25, 16]).rect(21, 14, 21, 15, 'Y');
    const roof = part().poly([[18.5, 12], [24, 6], [29.5, 12]], 'R').outline();
    roof.shade('R', 'U');
    return s.draw(rock).draw(top).draw(tree).draw(house).draw(roof);
  }],

  ['jar of fireflies', () => {
    const s = scene(S, S, 'V');
    s.circ(31, 6, 3.6, 'Y').circ(29.6, 5, 3.2, 'V').px('W', [3, 3], [12, 2], [22, 5], [35, 14], [2, 14], [34, 24], [4, 24]);
    s.band(31, 37, 'D');
    for (let x = 0; x < S; x += 3) s.px('D', [x, 30], [x + 1, 29 + (x % 2)]);
    s.px('G', [2, 33], [3, 32], [8, 35], [9, 34], [30, 35], [31, 34], [35, 33], [36, 32], [14, 36], [23, 36]);
    const jar = part().rrect(9, 11, 28, 33, 4, 'B').rect(12, 8, 25, 12, 'B').outline();
    jar.edge('B', 'C', 'l', { against: 'K' }).rect(11, 15, 11, 24, 'W').px('W', [11, 27], [11, 28], [13, 9], [13, 10]).edge('B', 'V', 'r', { against: 'K' });
    jar.rows(15, 28, ['....G....', '.GG.G.GG.', '..GGGGG..', '....D....', '....D....']);
    const fly = (l, x, y) => l.twinkle(x, y, 'Y').set(x, y, 'W').px('O', [x + 1, y + 1]).px('K', [x - 1, y + 1]);
    fly(jar, 15, 15); fly(jar, 22, 13); fly(jar, 24, 20); fly(jar, 17, 22); fly(jar, 20, 17); fly(jar, 14, 26);
    const lid = part().rect(11, 4, 26, 7, 'S').outline();
    lid.rect(11, 7, 26, 7, 'V').rect(25, 4, 26, 6, 'V').px('W', [12, 4], [13, 4], [14, 4], [12, 5]).px('K', [16, 5], [19, 5], [22, 5]);
    const twine = part().rect(12, 9, 25, 10, 'A').rows(26, 9, ['A.A', 'AAA', 'A.A']).outline().px('N', [14, 10], [17, 10], [20, 10], [23, 10], [25, 10], [27, 10], [26, 11]);
    s.draw(jar).draw(twine).draw(lid);
    fly(s, 4, 19); fly(s, 33, 20); fly(s, 5, 9); fly(s, 32, 28);
    return s;
  }],

  ['hummingbird', () => {
    const s = scene(S, S, 'Y');
    for (let y = 5, r = 0; y < S; y += 9, r++) for (let x = r % 2 ? 8 : 3; x < S; x += 10) s.rect(x, y, x + 1, y + 1, 'O');
    s.px('W', [3, 2], [34, 3], [17, 1], [36, 20], [18, 34], [28, 35], [13, 28]);
    const stem = part().curve([6, 37], [8, 30], [6, 25], 'D', 2).rows(8, 31, ['..GG.', '.GGGG', 'GGGG.', 'GG...']).rows(0, 33, ['.GG..', 'GGGG.', '.GGGG', '...GG']).outline();
    stem.px('D', [10, 33], [9, 34], [2, 35], [3, 36]);
    const bloom = part().circ(6, 22.5, 2.5, 'M');
    for (let i = 0; i < 5; i++) bloom.circ(6 + Math.cos((i * 72 - 90) * Math.PI / 180) * 3.6, 22.5 + Math.sin((i * 72 - 90) * Math.PI / 180) * 3.6, 2.3, 'M');
    bloom.outline().shade('M', 'R').rect(5, 22, 7, 23, 'Y').px('O', [7, 23], [6, 24]).px('W', [5, 18], [2, 21]);
    const back = petal(part(), 20, 17, 25, 2, 7, 'C').outline();
    back.shade('C', 'B').px('W', [22, 8], [23, 6], [22, 9]);
    const tail = part();
    petal(tail, 25, 23, 34, 28, 4, 'D'); petal(tail, 25, 24, 32, 32, 4, 'D'); tail.outline().px('G', [28, 25], [29, 25], [28, 28], [29, 29]);
    const body = rell(part(), 19.5, 19.5, 8, 4.6, 32, 'G').circ(13, 13, 4.2, 'G').outline();
    body.shade('G', 'D', { depth: 2 });
    body.where((x, y) => 'GD'.includes(body.get(x, y) || '-') && y >= 15 && x <= 18 && y - x >= 2 && y <= 19, 'R').px('M', [12, 17], [13, 18]);
    body.where((x, y) => 'GD'.includes(body.get(x, y) || '-') && y - 0.62 * x >= 9.4 && x >= 15, 'W');
    body.rect(11, 12, 12, 13, 'K').px('W', [11, 12]).px('Y', [14, 10], [15, 10], [16, 11]);
    const beak = part().line(9, 14, 2, 17, 'K');
    const front = petal(part(), 20, 18, 34, 10, 7, 'C').outline();
    front.shade('C', 'B').px('W', [25, 14], [27, 13], [29, 12], [26, 14]);
    s.draw(stem).draw(bloom).draw(back).draw(tail).draw(body).draw(beak).draw(front);
    return s.px('W', [10, 8], [31, 21]);
  }],

  ['flying carpet', () => {
    const s = scene(S, S, 'O');
    s.circ(26, 31, 9.5, 'Y').px('W', [22, 25], [23, 24]);
    s.rect(0, 3, 6, 3, 'M').rect(2, 4, 10, 4, 'M').rect(28, 1, 37, 1, 'M').rect(31, 2, 36, 2, 'M');
    s.band(34, 37, 'U');
    for (const [x, r] of [[6, 4], [18, 3], [31, 4.5]]) s.circ(x, 34, r, 'U').rect(Math.floor(x), 34 - Math.ceil(r) - 3, Math.floor(x), 34, 'U');
    s.rect(11, 29, 12, 34, 'U').px('U', [11, 28]).rect(24, 30, 25, 34, 'U').px('U', [24, 29]).px('Y', [5, 35], [7, 35], [18, 36], [30, 35], [32, 35], [12, 36], [25, 37]);
    // the rug: a slanted, rippling sheet, mapped from (u, v) across and down it
    const A = [9, 8], e1 = [25, -2], e2 = [-6, 14], det = e1[0] * e2[1] - e1[1] * e2[0];
    const uv = (x, y) => {
      let u = ((x - A[0]) * e2[1] - (y - A[1]) * e2[0]) / det;
      const yy = y - 1.2 * Math.sin(u * 6.6 + 0.4);
      u = ((x - A[0]) * e2[1] - (yy - A[1]) * e2[0]) / det;
      return [u, (e1[0] * (yy - A[1]) - e1[1] * (x - A[0])) / det];
    };
    const on = (x, y) => { const [u, v] = uv(x, y); return u >= 0 && u <= 1 && v >= 0 && v <= 1; };
    const rug = part().where((x, y) => on(x, y) || on(x, y - 1), 'U').outline();
    rug.where((x, y) => on(x, y), 'P');
    rug.where((x, y) => { if (!on(x, y)) return false; const [u, v] = uv(x, y); return u < 0.08 || u > 0.92 || v < 0.14 || v > 0.86; }, 'V');
    rug.where((x, y) => { if (rug.get(x, y) !== 'P') return false; const [u, v] = uv(x, y); return u < 0.13 || u > 0.87 || v < 0.24 || v > 0.76; }, 'Y');
    rug.where((x, y) => { if (rug.get(x, y) !== 'P') return false; const [u, v] = uv(x, y); return Math.abs(u - 0.5) / 0.13 + Math.abs(v - 0.5) / 0.26 <= 1 || Math.abs(u - 0.26) / 0.06 + Math.abs(v - 0.5) / 0.14 <= 1 || Math.abs(u - 0.74) / 0.06 + Math.abs(v - 0.5) / 0.14 <= 1; }, 'M');
    rug.where((x, y) => { if (rug.get(x, y) !== 'M') return false; const [u, v] = uv(x, y); return Math.abs(u - 0.5) / 0.075 + Math.abs(v - 0.5) / 0.15 <= 1; }, 'C');
    const fringe = part();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const [u, v] = uv(x, y);
      if (v < 0.02 || v > 0.98 || Math.round(v * 14) % 2) continue;
      if ((u < 0 && u > -0.11) || (u > 1 && u < 1.11)) fringe.set(x, y, 'W');
    }
    s.draw(fringe).draw(rug);
    s.rect(1, 27, 7, 27, 'W').rect(4, 29, 9, 29, 'W').rect(31, 26, 36, 26, 'W').rect(29, 28, 33, 28, 'W');
    spark(s, 33, 20, 'W', 1, 'Y'); spark(s, 3, 9, 'W', 1, 'Y');
    return s.px('W', [15, 3], [22, 26], [14, 28]);
  }],

  ['tie-dye swirl', () => {
    const s = scene(S, S, 'C');
    s.rows(1, 2, ['..WWW..', 'WWWWWWW']).rows(30, 1, ['.WWW..', 'WWWWWW']);
    s.band(33, 37, 'G').px('G', [1, 32], [2, 32], [8, 32], [20, 32], [29, 32], [35, 32], [36, 32]).px('D', [3, 35], [4, 34], [14, 36], [15, 35], [24, 35], [25, 34], [33, 36], [34, 35]);
    const cols = ['R', 'O', 'Y', 'G', 'B', 'P', 'M'];
    const cloth = part().rect(5, 6, 32, 30, 'W');
    for (let x = 5; x <= 32; x++) if (x % 7 < 3) cloth.set(x, 31, 'W');
    cloth.where((x, y) => {
      if (cloth.get(x, y) !== 'W') return false;
      return true;
    }, 'W');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (cloth.get(x, y) === 'W') {
      const dx = x - 18.5, dy = y - 18, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const v = r / 2.6 + (th / (2 * Math.PI)) * 7 + Math.sin(th * 6) * 0.25;
      cloth.set(x, y, cols[((Math.floor(v) % 7) + 7) % 7]);
    }
    cloth.outline();
    const pegs = part().rect(8, 3, 9, 7, 'A').rect(28, 3, 29, 7, 'A').outline().px('N', [9, 5], [9, 6], [9, 7], [29, 5], [29, 6], [29, 7]);
    s.rect(0, 4, 37, 4, 'K').draw(cloth).draw(pegs);
    return s.px('W', [18, 18], [19, 18], [18, 17]);
  }],

  ['peacock', () => {
    const s = scene(S, S, 'A').dots('W', 8, 8, { x0: 3, y0: 3 });
    s.band(35, 37, 'G').px('D', [2, 36], [9, 36], [28, 36], [35, 36], [14, 37], [23, 37]);
    const base = [18.5, 27], fan = part(), tips = [];
    for (let i = 0; i < 9; i++) { const a = ((168 + i * 25.5) * Math.PI) / 180, dx = Math.cos(a) * 14.8, dy = Math.sin(a) * 18.5, n = Math.hypot(dx, dy); tips.push([base[0] + dx, base[1] + dy, dx / n, dy / n]); }
    for (const [x, y] of tips) capsule(fan, base[0], base[1], x, y, 3.3, 'G');
    fan.outline().shade('G', 'D');
    for (const [x, y, ux, uy] of tips) {
      fan.line(base[0], base[1], x - ux * 5, y - uy * 5, 'D');
      const ex = x - ux * 2, ey = y - uy * 2;
      fan.circ(ex, ey, 2.3, 'Y').circ(ex, ey, 1.3, 'C').set(Math.round(ex), Math.round(ey), 'B');
    }
    const body = part().ell(18.5, 28.5, 5, 6.5, 'B').rect(17, 17, 20, 25, 'B').circ(18.5, 15.5, 3.4, 'B').outline();
    body.shade('B', 'V', { depth: 2 }).px('C', [16, 26], [15, 27], [15, 28], [16, 25], [17, 14], [17, 13]);
    body.px('K', [17, 15], [20, 15]).px('W', [17, 16], [20, 16]).rows(18, 17, ['YY', 'OO']);
    const crest = part().px('K', [18, 10], [18, 11], [16, 10], [17, 11], [21, 10], [20, 11]).px('C', [18, 9], [15, 9], [22, 9], [18, 8], [16, 9], [21, 9]);
    const feet = part().rect(16, 35, 17, 36, 'O').rect(20, 35, 21, 36, 'O').px('O', [15, 36], [22, 36]);
    return s.draw(fan).draw(body).draw(crest).draw(feet);
  }],

  ['rainbow waterfall', () => {
    const s = scene(S, S, 'C');
    s.rows(1, 1, ['..WWW..', 'WWWWWWW']).rows(28, 2, ['.WWW..', 'WWWWWW']).ell(18.5, 7, 12, 3.5, 'D');
    s.band(31, 37, 'B');
    const fall = part();
    for (let y = 4; y <= 31; y++) { const x0 = y >= 8 ? 10 : 14 - (y - 4), x1 = 37 - x0; for (let x = x0; x <= x1; x++) fall.set(x, y, RAINBOW[Math.min(5, Math.floor(((x - x0) * 6) / (x1 - x0 + 1)))]); }
    fall.outline().px('W', [11, 8], [12, 9], [14, 8], [15, 8], [17, 9], [18, 8], [20, 8], [21, 9], [23, 8], [24, 8], [26, 9], [10, 9], [27, 8]);
    for (let x = 11; x <= 26; x += 3) for (let y = 10 + ((x * 5) % 7); y < 29; y += 8) fall.rect(x, y, x, y + 2, 'W');
    const cliffs = part().poly([[0, 9], [8, 9], [10, 11], [9, 21], [11, 31], [0, 31]], 'S').poly([[37, 10], [29, 10], [27, 12], [28, 22], [26, 31], [37, 31]], 'S').outline();
    cliffs.shade('S', 'V').px('V', [3, 14], [4, 15], [5, 15], [2, 22], [3, 23], [6, 26], [7, 27], [32, 16], [33, 17], [34, 17], [31, 24], [32, 25], [35, 27]).px('W', [1, 12], [2, 12], [1, 18], [5, 20], [30, 13], [31, 13], [33, 21], [30, 28]);
    const moss = part().ell(4, 8.5, 6, 2.2, 'G').circ(2.5, 6, 2.6, 'G').ell(33, 9.5, 6, 2.2, 'G').circ(34.5, 7, 2.6, 'G').outline();
    moss.shade('G', 'D').rows(4, 7, ['.M.', 'MYM', '.M.']).rows(31, 8, ['.M.', 'MYM', '.M.']).px('Y', [8, 9], [35, 6], [2, 5]);
    s.draw(fall).draw(cliffs).draw(moss);
    puff(s, [[9, 31, 2.4], [13.5, 30, 3], [18.5, 31, 2.6], [23.5, 30, 3], [28, 31, 2.4]], 32, 'W');
    s.px('C', [12, 32], [13, 32], [17, 32], [22, 32], [23, 32], [27, 32]);
    for (const [x, y, c] of [[11, 34, 'R'], [14, 36, 'O'], [17, 34, 'Y'], [20, 36, 'G'], [23, 34, 'C'], [26, 36, 'P'], [4, 34, 'C'], [32, 35, 'C'], [7, 36, 'C'], [34, 33, 'C']]) s.rect(x, y, x + 2, y, c);
    const rocks = part().ell(2.5, 36, 3.5, 2.2, 'S').ell(35.5, 36.5, 3, 2, 'S').outline();
    rocks.px('W', [1, 35], [2, 35], [35, 35]).px('G', [3, 34], [4, 34], [34, 35]);
    return s.draw(rocks);
  }],
];
