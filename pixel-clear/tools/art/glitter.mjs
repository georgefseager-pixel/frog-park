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

// A sparkle: a four-pointed twinkle with a bright middle.
const spark = (l, x, y, c = 'Y', arm = 2, mid = 'W') => l.twinkle(x, y, c, arm).set(x, y, mid);

// A puffy cloud: a row of round bumps [cx, cy, r], filled down to row `base`.
function puff(l, bumps, base, c) {
  for (const [x, y, r] of bumps) l.circ(x, y, r, c).rect(Math.ceil(x - r), Math.round(y), Math.floor(x + r), base, c);
  return l;
}

export const pictures = [
  ['rainbow with clouds', () => {
    const s = scene(S, S, 'C');
    s.circ(31.5, 5.5, 4.6, 'Y').px('W', [29, 3], [30, 2]);
    for (const [x, y] of [[24, 5], [25, 5], [31, 13], [31, 12], [25, 10], [26, 11], [37, 11], [36, 10], [26, 0], [25, 0]]) s.px('Y', [x, y]);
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

  ['unicorn', () => {
    const s = scene(S, S, 'M');
    puff(s, [[3, 35, 3.5], [10, 34, 4], [17, 35, 3.5], [24, 34.5, 4], [31, 35, 3.5], [36, 36, 3]], 37, 'P');
    const tail = part();
    [[33, 24, 'R'], [35, 26.5, 'O'], [35.2, 29.5, 'Y'], [34.2, 32, 'G'], [35.2, 34.2, 'C']].forEach(([x, y, c]) => tail.circ(x, y, 2.2, c));
    tail.outline();
    const horn = part().rows(6, 0, ['Y.......', 'YY......', '.OY.....', '.YYO....', '..OYY...', '..YYOY..', '...OYYY.', '...YYYOY', '....YYYY']).outline();
    const u = part().ell(24.5, 27.5, 8, 6, 'W');
    u.rect(17, 31, 20, 35, 'W').rect(22, 32, 24, 35, 'W').rect(26, 32, 28, 35, 'W').rect(30, 31, 32, 35, 'W');
    u.ell(14.5, 14.5, 8, 7.5, 'W').rrect(3, 15, 13, 23, 3, 'W').poly([[7, 10], [3, 16], [9, 17]], 'W').poly([[14, 8], [16, 2], [19, 8]], 'W');
    u.outline().shade('W', 'S', { depth: 2 });
    for (const [x0, x1] of [[17, 20], [22, 24], [26, 28], [30, 32]]) u.rect(x0, 34, x1, 35, 'Y');
    u.rect(11, 13, 12, 16, 'K').px('W', [11, 13]).px('K', [5, 19], [5, 21], [6, 22], [7, 22]).px('M', [13, 18], [14, 18], [13, 19], [14, 19], [16, 5], [16, 6]);
    const mane = part();
    [[20.5, 8, 'R'], [22.5, 11, 'O'], [23.5, 14.5, 'Y'], [23.5, 18, 'G'], [25, 21, 'C'], [27.5, 23.5, 'P']].forEach(([x, y, c]) => mane.circ(x, y, 2.6, c));
    mane.outline();
    s.draw(tail).draw(horn).draw(u).draw(mane);
    return spark(s, 31, 8, 'Y', 2).px('W', [3, 5], [26, 3], [35, 16], [2, 27]).px('Y', [29, 15], [2, 11]);
  }],

  ['castle on a cloud', () => {
    const s = scene(S, S, 'C');
    s.rows(0, 10, ['..WWW...', 'WWWWWWW.', '.WWWWWWW']).rows(30, 21, ['..WWW...', 'WWWWWWWW']).px('W', [3, 3], [30, 4], [35, 13], [1, 22]);
    const wall = part().rect(11, 21, 26, 31, 'M').px('M', [12, 20], [14, 20], [23, 20], [25, 20]).outline();
    wall.rrect(16, 24, 21, 31, 2, 'N').px('Y', [20, 27]).px('K', [18, 24], [19, 24], [16, 26], [21, 26]).rect(13, 24, 13, 26, 'R').rect(24, 24, 24, 26, 'R');
    const side = part().rect(5, 16, 11, 31, 'M').rect(4, 15, 12, 16, 'M').rect(26, 16, 32, 31, 'M').rect(25, 15, 33, 16, 'M').outline();
    side.shade('M', 'R').rect(8, 20, 9, 23, 'Y').rect(28, 20, 29, 23, 'Y').px('O', [9, 23], [29, 23]).px('W', [5, 17], [5, 18], [26, 17], [26, 18]);
    const mid = part().rect(15, 10, 22, 22, 'M').rect(14, 9, 23, 10, 'M').outline();
    mid.shade('M', 'R').rect(18, 13, 19, 17, 'Y').px('O', [19, 17]).px('W', [15, 11], [15, 12]);
    const roofs = part().poly([[18.5, 2], [13, 8], [24, 8]], 'P').poly([[8.5, 8], [3, 14], [14, 14]], 'P').poly([[28.5, 8], [23, 14], [34, 14]], 'P').outline();
    roofs.shade('P', 'V').px('W', [17, 5], [16, 6], [7, 11], [6, 12], [27, 11], [26, 12]);
    const flags = part().rect(18, 0, 18, 1, 'K').rect(19, 0, 21, 1, 'R').rect(8, 5, 8, 6, 'K').rect(9, 5, 11, 6, 'R').rect(28, 5, 28, 6, 'K').rect(29, 5, 31, 6, 'R');
    const cloud = puff(part(), [[4, 33, 3], [9, 31.5, 4], [15, 32, 3.5], [21, 31.5, 4], [27, 32, 3.5], [32, 33, 3.5]], 35, 'W').outline();
    cloud.shade('W', 'S');
    s.draw(wall).draw(side).draw(mid).draw(roofs).draw(flags).draw(cloud);
    return spark(s, 34, 3, 'Y', 1).px('Y', [2, 28], [36, 27]);
  }],

  ['shooting star', () => {
    const s = scene(S, S, 'B');
    s.sprinkle('W', 8, 4, { y1: 28 });
    s.ell(30, 40, 18, 8, 'V').ell(8, 41, 12, 6, 'V');
    for (const [x, y] of [[20, 31], [27, 30], [33, 31]]) s.rows(x, y, ['..K..', '.KKK.', '..K..', '.KKK.', 'KKKKK', '..K..']);
    const tail = rings(part(), 36, 46, 42, 2, ['R', 'O', 'Y', 'G', 'C', 'P']).where((x) => x > 24, '.').outline();
    tail.px('W', [9, 22], [10, 21], [5, 33], [15, 17]);
    const star = part().star(25.5, 12.5, 11, 'Y', 0.5).outline();
    star.shade('Y', 'O', { depth: 2 }).glint(22, 8).face(25.5, 13, { gap: 5, blush: null }).px('M', [19, 14], [20, 14], [21, 14], [30, 14], [31, 14], [32, 14]);
    s.draw(tail).draw(star);
    return spark(s, 5, 6, 'Y', 1).px('Y', [12, 10], [35, 25]);
  }],

  ['crescent moon', () => {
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

  ['magic wand', () => {
    const s = scene(S, S, 'U');
    s.circ(12.5, 12.5, 15.5, 'P');
    const stick = capsule(part(), 16, 16, 33, 33, 1.6, 'W').outline();
    stick.where((x, y) => stick.get(x, y) === 'W' && (x + y) % 6 < 3, 'C');
    const bow = part().rows(20, 22, ['.MM.....MM.', 'MMMM...MMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMM...MMMM', '.MM.....MM.']).outline();
    bow.shade('M', 'R').rect(24, 24, 26, 26, 'R').px('W', [21, 23], [27, 23]);
    const star = part().star(12.5, 12.5, 11, 'Y', 0.5).outline();
    star.shade('Y', 'O', { depth: 2 }).glint(9, 8);
    s.draw(stick).draw(bow).draw(star);
    spark(s, 30, 7, 'Y', 2); spark(s, 6, 30, 'Y', 1); spark(s, 33, 19, 'C', 1);
    return s.px('W', [25, 3], [34, 13], [3, 26], [10, 35], [16, 31]);
  }],
];
