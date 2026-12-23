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
  ['sea serpent', () => {
    const s = scene(S, S, 'S');
    s.ell(3, 28, 19, 12, 'P').ell(31, 28, 15, 9, 'P');
    capsule(s, 21, 15, 42, 15, 1.2, 'W');
    capsule(s, 27, 11, 37, 11, 0.9, 'W');
    capsule(s, -2, 21, 7, 21, 1.2, 'W');
    capsule(s, 19, 25.5, 42, 25.5, 1.3, 'W');
    s.band(27, 39, 'V');
    const sp = part();
    tube(sp, [[13, 33, 4], [14, 25, 3.9], [13.5, 18, 3.6], [12.5, 13, 3.4]], 'G');
    tube(sp, [[10.6, 33, 1.8], [11.6, 25, 1.8], [11.2, 18, 1.6], [10.4, 14, 1.5]], 'Y');
    sp.ell(9, 9, 7.5, 5.5, 'G').rect(10, 2, 11, 3, 'Y').rect(14, 3, 15, 4, 'Y');
    sp.ell(25, 28, 4.5, 8.5, 'G').ell(33.5, 28, 3.4, 6, 'G');
    sp.where((x, y) => y >= 28 && sp.get(x, y) !== null, '.').outline();
    sp.edge('G', 'D', 'br', { against: 'K' }).where((x, y) => sp.get(x, y) === 'Y' && y > 14 && y % 3 === 0, 'D');
    sp.px('D', [24, 23], [27, 24], [25, 26], [33, 25], [35, 26], [16, 20], [16, 23], [15, 17], [13, 6], [14, 8]).px('W', [22, 22], [23, 21], [22, 23], [31, 24], [32, 23], [4, 6], [5, 5], [6, 5]);
    eye(sp, 6, 7);
    sp.px('K', [3, 9], [3, 11], [4, 12], [5, 12], [6, 12], [7, 12], [8, 11]).px('M', [10, 10], [11, 10], [12, 10], [10, 11], [11, 11], [12, 11]);
    s.draw(sp);
    s.rect(6, 29, 20, 29, 'B').rect(19, 29, 39, 29, 'B').rect(8, 31, 18, 31, 'B').rect(22, 31, 36, 31, 'B').rect(24, 33, 31, 33, 'B').rect(2, 34, 9, 34, 'B');
    s.px('W', [7, 28], [8, 28], [18, 28], [19, 28], [20, 28], [30, 28], [29, 28], [38, 28], [39, 28]);
    capsule(s, 20, 36, 42, 36, 1.3, 'W');
    capsule(s, -2, 38, 13, 38, 1.1, 'W');
    return s;
  }],

  ['moon rabbit', () => {
    const s = scene(S, S, 'B');
    s.px('W', [1, 2], [37, 1], [2, 36], [38, 35], [0, 8], [39, 30]).twinkle(2, 31, 'W').twinkle(37, 6, 'W');
    s.circ(19.5, 19.5, 18.5, 'Y').circ(8, 9, 2.4, 'O').circ(31, 6, 1.8, 'O').circ(34, 18, 1.5, 'O').circ(5, 21, 1.4, 'O');
    s.ell(19.5, 35, 13, 2, 'O');
    const ears = part();
    capsule(ears, 11.5, 11, 8, 3, 1.7, 'W');
    capsule(ears, 14.5, 10.5, 13.5, 2, 1.7, 'W');
    ears.outline();
    ears.line(11, 10, 8.5, 4.5, 'M').line(14.3, 9.5, 13.6, 3.5, 'M');
    const tail = part().circ(6.5, 28.5, 2.2, 'W').outline();
    const body = part().ell(12.5, 26.5, 5.5, 7, 'W').ell(14, 33.5, 4.2, 1.6, 'W').outline();
    body.shade('W', 'S').arc(11, 29, 4, 4.5, 250, 360, 'S');
    const head = part().circ(14, 15, 5.2, 'W').outline();
    crescent(head, 'W', 'S', 14, 15, 4.8, 4.8, 1.2);
    eye(head, 15, 13);
    head.px('M', [19, 16], [13, 17], [14, 17], [13, 18]).px('K', [17, 18], [18, 18]);
    const mallet = part();
    capsule(mallet, 17, 22, 27, 10, 0.8, 'N');
    capsule(mallet, 24, 7.5, 30, 12.5, 2.3, 'A');
    mallet.outline();
    mallet.shade('A', 'N');
    const arm = part();
    capsule(arm, 15, 22, 19, 20.5, 1.5, 'W');
    arm.outline();
    const mochi = part().ell(29.5, 24.5, 4.2, 2.6, 'W').outline();
    const mortar = part().poly([[23, 26], [36, 26], [34, 35], [25, 35]], 'N').outline();
    mortar.rect(23, 26, 36, 27, 'A').rect(24, 31, 35, 31, 'K').px('A', [25, 29], [25, 30], [26, 33]);
    s.draw(ears).draw(tail).draw(body).draw(head).draw(mallet).draw(arm).draw(mochi).draw(mortar);
    return s.px('O', [31, 14], [33, 13], [22, 6], [21, 8]);
  }],

  ['yeti', () => {
    const s = scene(S, S, 'V');
    s.curve([-1, 8], [9, -3], [21, 5], 'G', 2.4).curve([-1, 11], [9, 0], [21, 8], 'C', 1.6);
    s.curve([23, 3], [32, 11], [41, 4], 'G', 2.4).curve([23, 6], [32, 14], [41, 7], 'C', 1.6);
    s.px('W', [2, 15], [8, 20], [35, 16], [30, 2], [37, 21], [12, 1], [1, 27]);
    s.poly([[-5, 36], [4, 21], [13, 36]], 'B').poly([[2, 24], [4, 21], [6, 24], [5, 25], [4, 24], [3, 25]], 'W');
    s.poly([[26, 36], [35, 23], [44, 36]], 'B').poly([[33, 26], [35, 23], [37, 26], [36, 27], [35, 26], [34, 27]], 'W');
    s.poly([[0, 40], [0, 37], [7, 34], [13, 32], [26, 32], [32, 34], [39, 37], [39, 40]], 'W').poly([[27, 33], [32, 35], [39, 38], [39, 40], [30, 40]], 'S');
    s.px('C', [4, 37], [5, 37], [6, 38], [14, 36], [15, 36], [22, 38], [23, 38]);
    const arms = part();
    capsule(arms, 12, 18, 5.5, 10.5, 2.5, 'W');
    capsule(arms, 27.5, 19, 32, 26, 2.5, 'W');
    arms.circ(4.5, 8.5, 2.6, 'C').circ(32.5, 27.5, 2.5, 'C').outline();
    arms.shade('W', 'S').px('K', [4, 7], [6, 7]);
    const feet = part().ell(14.5, 32.5, 4, 2, 'C').ell(24.5, 32.5, 4, 2, 'C').outline();
    feet.edge('C', 'B', 'b', { against: 'K' }).px('K', [12, 31], [14, 31], [26, 31], [24, 31]);
    const body = part().ell(19.5, 22.5, 9.5, 9.5, 'W').circ(19.5, 11.5, 7.5, 'W');
    body.poly([[15, 6], [16, 2], [18, 5]], 'W').poly([[18, 5], [20, 1], [22, 5]], 'W').poly([[22, 5], [24, 2], [25, 6]], 'W');
    body.poly([[12, 11], [9, 13], [12, 15]], 'W').poly([[27, 11], [30, 13], [27, 15]], 'W').outline();
    body.shade('W', 'S', { depth: 2 });
    body.ell(19.5, 12.5, 5.5, 4.2, 'C');
    eye(body, 16, 10);
    eye(body, 22, 10);
    body.px('K', [19, 13], [20, 13], [18, 14], [19, 15], [20, 15], [21, 14]).px('M', [15, 13], [16, 13], [15, 14], [23, 13], [24, 13], [24, 14]);
    body.px('S', [15, 24], [16, 25], [17, 24], [21, 26], [22, 27], [23, 26], [17, 28], [18, 29], [19, 28], [13, 21], [14, 22]);
    const scarf = part();
    scarf.arc(19.5, 15.5, 7.5, 5, 28, 152, 'R', 2.6);
    capsule(scarf, 26.5, 20.5, 29.5, 25.5, 1.3, 'R');
    scarf.circ(26, 19.5, 1.8, 'R').outline();
    scarf.shade('R', 'U').px('W', [29, 27], [31, 26]);
    return s.draw(arms).draw(body).draw(feet).draw(scarf);
  }],

  ['sphinx', () => {
    const s = scene(S, S, 'P');
    s.px('W', [2, 3], [24, 2], [30, 5], [38, 14], [1, 12], [22, 8], [3, 24]).circ(35, 5, 3, 'W').circ(36.5, 4, 2.6, 'P');
    s.poly([[16, 33], [28, 9], [41, 33]], 'U').poly([[16, 33], [28, 9], [27, 33]], 'M');
    s.ell(20, 46, 34, 15, 'A').curve([0, 36], [10, 34], [18, 37], 'N').curve([22, 38], [30, 35], [39, 37], 'N').px('N', [5, 39], [6, 39], [14, 39], [30, 39], [31, 39]);
    const far = part();
    capsule(far, 14, 28, 6, 28.3, 1.9, 'O');
    far.outline();
    const tail = part();
    snake(tail, [35, 28], [41, 25], [37, 19.5], 1.3, 1.1, 'Y');
    tail.circ(36.5, 18, 1.9, 'O').outline();
    const body = part().ell(24.5, 27.5, 11.5, 5, 'Y').circ(31, 25.5, 6.3, 'Y').ell(30, 32.2, 4.2, 1.6, 'Y');
    capsule(body, 14.5, 28, 14, 21, 4.5, 'Y');
    capsule(body, 14, 30.8, 4.5, 31, 2.2, 'Y');
    body.outline();
    body.edge('Y', 'O', 'br', { against: 'K' }).arc(31, 25.5, 5.8, 5.8, 170, 290, 'O').px('K', [3, 32], [5, 32], [27, 33], [29, 33]);
    const nemes = part().poly([[6, 8], [9, 2], [16, 2], [19, 8], [20, 14], [5, 14]], 'B').poly([[5, 14], [9, 14], [9, 21], [3, 21]], 'B').poly([[16, 14], [20, 14], [22, 21], [16, 21]], 'B');
    nemes.where((x, y) => nemes.get(x, y) === 'B' && y % 3 === 2, 'Y').outline().px('O', [12, 3], [13, 3], [12, 4], [13, 4]);
    const beard = part().rect(12, 17, 13, 19, 'B').outline();
    const face = part().circ(12.5, 11.5, 4.6, 'A').outline();
    eye(face, 10, 10);
    eye(face, 14, 10);
    face.px('K', [9, 10], [16, 10], [11, 14], [12, 15], [13, 15], [14, 14]).px('M', [9, 13], [10, 13], [15, 13], [16, 13]);
    return s.draw(far).draw(tail).draw(body).draw(beard).draw(nemes).draw(face);
  }],

  ['gargoyle', () => {
    const s = scene(S, S, 'V');
    s.circ(19.5, 14, 17, 'Y').circ(9, 5, 2, 'O').circ(30, 4, 1.6, 'O').circ(31, 26, 2.2, 'O').circ(7, 27, 1.5, 'O');
    s.px('W', [1, 1], [38, 2], [0, 22], [39, 24], [2, 29], [37, 30]);
    s.band(32, 33, 'B').band(34, 39, 'V').band(31, 31, 'K').band(34, 34, 'K').px('W', [2, 32], [3, 32], [4, 32], [30, 32], [31, 32]);
    for (let x = 4; x < S; x += 10) s.rect(x, 35, x, 39, 'B');
    const wings = part().poly([[14, 17], [5, 6], [1, 14], [4, 14], [3, 20], [7, 18], [8, 23], [14, 22]], 'P').outline();
    wings.shade('P', 'V').line(5, 6, 1, 14, 'S').line(5, 6, 3, 20, 'S').line(5, 6, 8, 23, 'S').line(14, 17, 5, 6, 'S').mirror(19.5);
    const tail = part();
    snake(tail, [25, 29], [34, 31], [33.5, 25], 1.2, 1, 'S');
    tail.poly([[33.5, 24], [31.5, 21.5], [35.5, 21.5]], 'S').outline();
    const body = part().ell(19.5, 24.5, 7, 6.5, 'S').circ(13, 27.5, 3.6, 'S').circ(26, 27.5, 3.6, 'S').outline();
    body.shade('S', 'V');
    const legs = part().rect(16, 24, 18, 30, 'S').rect(21, 24, 23, 30, 'S').ell(16.5, 31, 2.6, 1.4, 'S').ell(22.5, 31, 2.6, 1.4, 'S').outline();
    legs.px('W', [15, 32], [17, 32], [21, 32], [23, 32]).px('V', [18, 25], [18, 26], [18, 27], [23, 25], [23, 26], [23, 27]);
    const horns = part().poly([[15, 8], [14, 3], [18, 7]], 'W').mirror(19.5).outline();
    const head = part().circ(19.5, 13.5, 6.5, 'S').poly([[14, 12], [9, 9], [13, 16]], 'S').mirror(19.5).outline();
    crescent(head, 'S', 'V', 19.5, 13.5, 6, 6, 1.5);
    head.rect(15, 12, 17, 14, 'Y').rect(22, 12, 24, 14, 'Y').px('K', [16, 12], [16, 13], [16, 14], [23, 12], [23, 13], [23, 14], [14, 11], [15, 10], [16, 10], [25, 11], [24, 10], [23, 10]);
    head.px('K', [17, 17], [18, 18], [19, 18], [20, 18], [21, 18], [22, 17]).px('W', [18, 19], [21, 19]).px('M', [14, 16], [15, 16], [24, 16], [25, 16], [19, 16], [20, 16]);
    return s.draw(wings).draw(tail).draw(body).draw(legs).draw(horns).draw(head);
  }],

  ['cyclops', () => {
    const s = scene(S, S, 'U');
    for (const [x0, x1, y] of [[0, 6, 7], [9, 14, 4], [25, 30, 3], [32, 39, 9]]) s.poly([[x0, 0], [x1, 0], [(x0 + x1) / 2, y]], 'V');
    s.band(34, 39, 'S').band(34, 34, 'K').px('V', [3, 37], [4, 37], [12, 38], [22, 38], [23, 38], [37, 38]).px('W', [1, 35], [2, 35], [26, 35], [27, 35]);
    const club = part();
    tube(club, [[5.5, 9, 3], [6.5, 20, 2.3], [7.5, 32, 1.4]], 'N');
    club.outline();
    club.px('K', [5, 9], [7, 13], [4, 14], [6, 18]).px('A', [4, 8], [4, 9], [4, 10], [5, 16], [5, 17], [6, 24], [6, 25]);
    const sheep = part().circ(34, 31, 3.2, 'W').circ(31.5, 30, 2, 'W').circ(36.5, 30, 2, 'W').circ(34, 28.5, 2, 'W').outline();
    sheep.shade('W', 'S').ell(29.5, 31, 1.6, 2.1, 'K').px('W', [29, 30]).px('K', [32, 35], [32, 36], [36, 35], [36, 36]);
    const body = part().ell(19.5, 26.5, 9.5, 7.5, 'A').ell(14.5, 35, 3.6, 1.9, 'A').ell(24.5, 35, 3.6, 1.9, 'A').outline();
    body.edge('A', 'O', 'br', { against: 'K' });
    const strap = (x, y) => { const t = Math.max(0, Math.min(1, ((x - 11) * 10 + (y - 19) * 6) / 136)); return Math.hypot(x - 11 - t * 10, y - 19 - t * 6) <= 1.4; };
    body.swap('A', 'N', (x, y) => (y >= 25 && y <= 32) || (y < 25 && strap(x, y))).swap('O', 'N', (x, y) => y >= 25 && y <= 32);
    body.swap('N', 'A', (x, y) => y === 32 && x % 3 === 0).px('K', [14, 28], [18, 30], [22, 27], [25, 30], [16, 26], [21, 31]).px('K', [13, 36], [15, 36], [23, 36], [25, 36]);
    const arms = part();
    capsule(arms, 11.5, 22, 8, 26, 2.2, 'A');
    capsule(arms, 27.5, 22, 33, 15.5, 2.2, 'A');
    arms.circ(33.5, 14, 2.6, 'A').outline();
    arms.edge('A', 'O', 'b', { against: 'K' });
    const head = part().circ(19.5, 11.5, 8.5, 'A').circ(10.5, 12.5, 2.2, 'A').circ(28.5, 12.5, 2.2, 'A').rows(17, 1, ['.N.N.N', 'NNNNNN', '.NNNN.']).outline();
    crescent(head, 'A', 'O', 19.5, 11.5, 8.4, 8.4, 1);
    head.circ(19.5, 10.5, 4.2, 'K').circ(19.5, 10.5, 3.4, 'W').circ(19.5, 11, 2.2, 'B').rect(19, 10, 20, 12, 'K').px('W', [18, 9]);
    head.arc(19.5, 9, 6.5, 5, 222, 318, 'K').arc(19.5, 14.5, 4.5, 3, 25, 155, 'K').px('M', [12, 15], [13, 15], [14, 15], [25, 15], [26, 15], [27, 15]).px('W', [17, 17], [17, 18]);
    return s.draw(club).draw(sheep).draw(body).draw(arms).draw(head);
  }],

  ['jackalope', () => {
    const s = scene(S, S, 'O');
    s.circ(23, 13, 11, 'Y');
    s.rect(31, 23, 39, 30, 'U').rect(34, 20, 39, 23, 'U').rect(0, 26, 12, 30, 'U');
    s.band(30, 39, 'R').px('U', [2, 33], [3, 33], [4, 33], [10, 37], [11, 37], [12, 37], [30, 34], [31, 34], [32, 34], [35, 38], [36, 38], [3, 38]);
    const cactus = part().rrect(4, 13, 7, 31, 1.5, 'G').rect(1, 18, 2, 22, 'G').rect(1, 22, 4, 23, 'G').rect(9, 16, 10, 21, 'G').rect(7, 21, 10, 22, 'G').outline();
    cactus.shade('G', 'D').px('W', [5, 16], [5, 20], [5, 24], [5, 28]).rect(5, 11, 6, 12, 'M');
    const ears = part();
    capsule(ears, 23, 12, 30.5, 5.5, 1.9, 'A');
    capsule(ears, 24.5, 15, 33, 11, 1.9, 'A');
    ears.outline();
    ears.line(24, 11, 30, 6, 'M').line(26, 14.5, 32, 11.5, 'M');
    const tail = part().circ(31, 31, 2.4, 'W').outline();
    tail.shade('W', 'S');
    const body = part().ell(23, 27, 7.5, 8, 'A').ell(19, 35, 5.5, 1.9, 'A').outline();
    crescent(body, 'A', 'N', 23, 27, 7, 7.5, 1.5);
    body.ell(18.5, 27, 3, 5, 'W').arc(25, 29.5, 5, 5.5, 180, 300, 'N').px('K', [15, 36], [17, 36]);
    const paw = part().ell(16.5, 25, 2.2, 1.5, 'A').outline();
    const head = part().circ(19, 14.5, 6.3, 'A').ell(14.5, 17, 3, 2.3, 'A').outline();
    crescent(head, 'A', 'N', 19, 14.5, 5.9, 5.9, 1.2);
    head.ell(14.5, 17.5, 2.6, 1.8, 'W');
    eye(head, 16, 12);
    head.px('M', [12, 16], [12, 17], [19, 16], [20, 16], [20, 17]).px('K', [13, 19], [14, 19], [15, 18]);
    const antlers = part();
    tube(antlers, [[17, 9.5, 1.2], [14.5, 5.5, 1.1], [14, 1.5, 0.8]], 'N');
    tube(antlers, [[15, 6.5, 0.9], [11, 5, 0.7]], 'N');
    tube(antlers, [[14.3, 4, 0.9], [17, 2, 0.7]], 'N');
    tube(antlers, [[21, 8.5, 1.2], [22, 4.5, 1.1], [24, 1.5, 0.8]], 'N');
    tube(antlers, [[21.8, 5.5, 0.9], [25.5, 5, 0.7]], 'N');
    tube(antlers, [[22.5, 3.5, 0.9], [20.5, 1.5, 0.7]], 'N');
    antlers.outline();
    return s.draw(cactus).draw(ears).draw(tail).draw(body).draw(paw).draw(head).draw(antlers);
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
    const torso = part().rrect(12, 21, 27, 31, 3, 'N').outline();
    torso.ell(19.5, 25.5, 4.5, 3, 'A');
    const kilt = part().poly([[12, 28], [27, 28], [29, 33], [10, 33]], 'R').outline();
    kilt.shade('R', 'U').rect(12, 28, 27, 29, 'Y').rect(19, 28, 20, 29, 'W').px('U', [15, 31], [15, 32], [15, 33], [24, 31], [24, 32], [24, 33]);
    const arms = part();
    capsule(arms, 11, 23.5, 8, 28.5, 2.1, 'N');
    capsule(arms, 28, 23.5, 31, 28.5, 2.1, 'N');
    arms.outline();
    arms.edge('N', 'U', 'b', { against: 'K' });
    const head = part().ell(19.5, 13, 9, 7.5, 'N').outline();
    crescent(head, 'N', 'U', 19.5, 13, 8.5, 7, 1.5);
    head.ell(19.5, 16.8, 6.5, 3.8, 'A').rect(17, 15, 17, 16, 'K').rect(22, 15, 22, 16, 'K').px('K', [15, 17], [16, 18], [17, 19], [18, 19], [19, 19], [20, 19], [21, 19], [22, 19], [23, 18], [24, 17]);
    eye(head, 14, 10);
    eye(head, 24, 10);
    head.px('M', [11, 15], [12, 15], [27, 15], [28, 15]).rows(17, 4, ['K.K.K.', 'KKKKKK', '.KKKK.']);
    const ring = part().px('Y', [18, 21], [18, 22], [19, 23], [20, 23], [21, 22], [21, 21]).outline();
    return s.draw(horns).draw(ears).draw(legs).draw(torso).draw(kilt).draw(arms).draw(head).draw(ring);
  }],

  ['tree spirit', () => {
    const s = scene(S, S, 'A');
    s.rect(2, 10, 4, 34, 'Y').circ(3, 8, 5, 'Y').rect(35, 8, 37, 34, 'Y').circ(36.5, 6, 5.5, 'Y');
    s.band(35, 39, 'G').band(35, 35, 'D').px('D', [3, 37], [4, 38], [20, 38], [21, 37], [34, 37], [35, 38], [5, 39], [28, 39]);
    s.px('O', [7, 28], [8, 29], [31, 30], [32, 31], [9, 32], [10, 33], [30, 16], [31, 15], [7, 13], [8, 14]);
    const arms = part();
    capsule(arms, 13, 24, 7.5, 23, 1.5, 'N');
    capsule(arms, 7.5, 23, 4.5, 19.5, 1.2, 'N');
    capsule(arms, 26, 23.5, 31.5, 23.5, 1.5, 'N');
    capsule(arms, 31.5, 23.5, 36, 22.5, 1.2, 'N');
    capsule(arms, 31.5, 23.5, 34.5, 27, 1, 'N');
    arms.outline();
    const sprig = part().circ(4, 17.5, 2.3, 'G').circ(35.5, 28, 1.7, 'G').outline().px('D', [5, 18], [4, 19], [36, 28]);
    const bird = part().circ(33.5, 19.6, 2.1, 'B').px('B', [31, 20], [30, 21]).outline().px('K', [34, 19]).px('Y', [36, 20]).px('W', [33, 21], [34, 21]);
    const legs = part();
    capsule(legs, 16, 30, 13, 35, 2, 'N');
    capsule(legs, 13, 35.5, 9, 36.6, 1.6, 'N');
    capsule(legs, 23, 30, 25.5, 34.5, 2, 'N');
    capsule(legs, 25.5, 35.2, 30, 36.6, 1.6, 'N');
    legs.outline();
    legs.edge('N', 'U', 'b', { against: 'K' });
    const trunk = part().rrect(13, 15, 26, 31, 3, 'N').outline();
    trunk.shade('N', 'U', { depth: 2 }).ell(19.5, 22.5, 5, 4.6, 'A');
    eye(trunk, 16, 20);
    eye(trunk, 22, 20);
    trunk.px('K', [18, 24], [19, 25], [20, 25], [21, 24]).px('M', [15, 23], [16, 23], [23, 23], [24, 23]).px('K', [15, 28], [15, 29], [20, 29], [20, 30], [23, 28]).px('A', [17, 29], [22, 30]);
    const crown = part().circ(19.5, 8.5, 8.5, 'G').circ(11, 11, 6, 'G').circ(28, 11, 6, 'G').outline();
    crown.shade('G', 'D', { depth: 2 }).px('Y', [14, 4], [15, 3], [16, 3], [13, 5], [8, 8], [9, 7], [24, 6], [25, 7], [19, 10], [20, 10]);
    for (const [x, y] of [[9, 11], [22, 3], [28, 10], [17, 13]]) crown.rect(x, y, x + 1, y + 1, 'M').px('W', [x, y]);
    return s.draw(arms).draw(sprig).draw(bird).draw(legs).draw(trunk).draw(crown);
  }],

  ['centaur archer', () => {
    const s = scene(S, S, 'M');
    s.circ(7, 7, 4.5, 'W').circ(9, 5.5, 4, 'M');
    s.px('W', [15, 3], [3, 16], [36, 3], [38, 24], [13, 12], [2, 26]).twinkle(34, 26, 'W').twinkle(17, 9, 'W');
    s.ell(20, 46, 34, 11, 'D').px('G', [3, 37], [4, 36], [5, 37], [33, 37], [34, 36], [35, 37], [16, 38], [17, 37], [18, 38], [26, 38], [27, 37]);
    const far = part();
    capsule(far, 13.5, 28, 14.5, 34, 1.5, 'U');
    capsule(far, 24.5, 27, 28.5, 29, 1.5, 'U');
    capsule(far, 28.5, 29, 28, 32.5, 1.3, 'U');
    far.where((x, y) => far.get(x, y) === 'U' && ((x < 20 && y >= 34) || (x > 20 && y >= 32)), 'K').outline();
    const tail = part();
    snake(tail, [8, 22], [0, 21], [3, 33], 2.2, 1, 'U');
    tail.outline();
    const horse = part().ell(16, 24.5, 9, 5.5, 'N');
    capsule(horse, 22, 24, 24.5, 18.5, 4, 'N');
    capsule(horse, 22.5, 28, 22.5, 34, 1.6, 'N');
    capsule(horse, 10.5, 28, 9.5, 34, 1.7, 'N');
    horse.where((x, y) => horse.get(x, y) === 'N' && y >= 34, 'K').outline();
    horse.edge('N', 'U', 'b', { against: 'K' }).px('A', [10, 22], [12, 21], [13, 23], [10, 24]);
    const quiver = part();
    capsule(quiver, 21.5, 16, 19.5, 10.5, 1.4, 'B');
    quiver.px('R', [18, 8], [19, 8], [18, 7], [17, 7], [17, 6], [19, 9], [16, 6], [18, 9]).outline();
    const torso = part();
    capsule(torso, 24.5, 16.5, 25, 12.5, 3, 'A');
    torso.swap('A', 'G', (x, y) => y >= 18).outline();
    const bow = part().arc(29, 13, 6.5, 8.5, -62, 62, 'Y', 2).outline();
    const arm = part();
    capsule(arm, 27, 13.5, 34.5, 13.5, 1.3, 'A');
    arm.outline();
    const head = part().circ(25.5, 6.5, 4.6, 'A');
    head.swap('A', 'O', (x, y) => y <= 3 || x <= 22 || (y <= 4 && x <= 26)).circ(21, 9, 1.4, 'O').outline();
    head.px('K', [25, 6], [25, 7], [28, 6], [28, 7], [26, 9], [27, 9]).px('M', [24, 8], [29, 8]);
    s.draw(far).draw(tail).draw(horse).draw(quiver).draw(torso).draw(bow);
    s.rect(32, 6, 32, 20, 'W');
    return s.draw(arm).draw(head);
  }],

  ['troll bridge', () => {
    const s = scene(S, S, 'A');
    s.cloud(9, 3, 9, 'W').cloud(31, 3, 7, 'W');
    const inArch = (x, y) => (y <= 27 ? ((x - 19.5) / 14.5) ** 2 + ((y - 27) / 18) ** 2 <= 1 : Math.abs(x - 19.5) <= 14.5);
    s.where((x, y) => y >= 5 && inArch(x, y), 'V');
    // a teal troll with a shock of pink hair, big ears, a round nose and two little tusks
    const troll = part().ell(19.5, 37.5, 9, 6.5, 'C');
    troll.poly([[13, 23], [6, 21], [12, 28]], 'C').mirror(19.5).circ(19.5, 24.5, 7, 'C');
    troll.poly([[14, 19], [15, 12], [17, 15], [19.5, 9.5], [22, 15], [24, 12], [25, 19]], 'M').outline();
    troll.edge('C', 'B', 'br', { against: 'K' });
    troll.swap('C', 'N', (x, y) => y >= 33 && (x < 17 || x > 22)).swap('B', 'N', (x, y) => y >= 33 && (x < 17 || x > 22)).rect(16, 33, 16, 39, 'K').rect(23, 33, 23, 39, 'K').px('A', [12, 34], [13, 34], [12, 35], [13, 35], [26, 34], [27, 34]);
    troll.px('M', [9, 22], [10, 23], [11, 24], [30, 22], [29, 23], [28, 24]).px('W', [16, 15], [16, 16], [19, 12], [19, 13], [23, 15], [23, 16]);
    eye(troll, 15, 21);
    eye(troll, 23, 21);
    troll.circ(19.5, 24.6, 2.1, 'M').px('W', [18, 23]).arc(19.5, 27.2, 4.6, 2.6, 15, 165, 'K').px('W', [15, 27], [15, 26], [24, 27], [24, 26]).px('B', [13, 25], [26, 25], [14, 29], [25, 29]);
    s.draw(troll);
    s.where((x, y) => y >= 36 && inArch(x, y), 'B').px('C', [7, 37], [8, 37], [9, 37], [14, 38], [15, 38], [24, 37], [25, 37], [30, 38], [31, 38]).px('W', [10, 36], [11, 36], [28, 36], [29, 36], [19, 36], [20, 36]);
    const bridge = part().rect(0, 5, 39, 39, 'S').where((x, y) => inArch(x, y), '.').outline();
    bridge.rect(0, 5, 39, 5, 'W').where((x, y) => bridge.get(x, y) === 'S' && y > 6 && y % 6 === 1, 'V');
    bridge.where((x, y) => bridge.get(x, y) === 'S' && y > 6 && ((Math.floor((y - 2) / 6) % 2 ? x % 8 === 2 : x % 8 === 6)), 'V');
    bridge.px('D', [1, 9], [2, 9], [1, 10], [37, 16], [38, 16], [38, 17], [2, 27], [3, 27], [36, 30], [37, 30]);
    s.draw(bridge);
    return s.px('G', [3, 3], [4, 2], [5, 3], [20, 3], [21, 2], [22, 3], [27, 3], [28, 2], [15, 3], [36, 3]).px('M', [12, 3], [13, 3], [24, 3]);
  }],

  ['nine-tailed fox', () => {
    const s = scene(S, S, 'R');
    s.circ(19.5, 17.5, 17.5, 'O').circ(19.5, 17.5, 16, 'Y');
    s.band(37, 39, 'U').band(37, 37, 'K');
    const fan = part();
    for (const a of [190, 350, 210, 330, 230, 310, 250, 290, 270]) {
      const r = (a * Math.PI) / 180, tx = 19.5 + 17 * Math.cos(r), ty = 32 + 28 * Math.sin(r), t = part();
      tube(t, [[19.5, 32, 1.3], [19.5 + (tx - 19.5) * 0.7, 32 + (ty - 32) * 0.7, 2.5], [tx, ty, 1.4]], 'W');
      t.swap('W', 'R', (x, y) => Math.hypot(x - tx, y - ty) <= 3.4).outline();
      fan.draw(t);
    }
    const body = part().ell(19.5, 33, 5.5, 4.5, 'W').ell(16.5, 36.6, 2.3, 1.2, 'W').ell(22.5, 36.6, 2.3, 1.2, 'W').outline();
    body.shade('W', 'S').px('K', [19, 36], [20, 36]).px('S', [18, 31], [19, 32], [20, 32], [21, 31]);
    const head = part().ell(19.5, 23, 8, 6, 'W').poly([[12, 20], [11, 11], [17, 17]], 'W').poly([[12, 24], [8, 26], [12, 27]], 'W');
    head.outline();
    head.px('M', [12, 14], [12, 15], [13, 15], [12, 16], [13, 16], [14, 16], [13, 17], [12, 25], [13, 25]).mirror(19.5);
    head.edge('W', 'S', 'br', { against: 'K' });
    eye(head, 15, 21);
    eye(head, 23, 21);
    head.px('K', [19, 25], [20, 25], [18, 26], [19, 27], [20, 27], [21, 26]).px('R', [19, 19], [20, 19], [19, 20], [20, 20]);
    s.draw(fan).draw(body).draw(head);
    for (const x of [3, 34]) s.rows(x, 30, ['.C.', '.CC', 'CCC', 'CWC', 'CWC', '.C.']);
    return s;
  }],

  ['griffin', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 24, 11, 'W').cloud(25, 7, 9, 'W').cloud(37, 33, 9, 'W');
    const rock = part().poly([[0, 40], [2, 37], [7, 35], [33, 35], [37, 37], [39, 40]], 'S').outline();
    rock.poly([[30, 36], [36, 38], [39, 40], [31, 40]], 'V').px('W', [8, 35], [9, 35], [10, 35], [11, 35], [4, 37], [5, 36]).px('V', [13, 37], [14, 38], [14, 39], [21, 38], [22, 38], [22, 39]);
    const far = part();
    capsule(far, 13, 27, 11.5, 32, 1.5, 'O');
    far.ell(11, 33.2, 2.3, 1.2, 'O').outline();
    const tail = part();
    snake(tail, [32, 25], [40, 28], [37.5, 23], 1.3, 1.1, 'Y');
    tail.circ(37.5, 21.3, 2, 'N').outline();
    const body = part().ell(23.5, 25, 9, 5.5, 'Y').circ(28.5, 26, 5, 'Y');
    capsule(body, 30, 29, 30, 33, 1.9, 'Y');
    capsule(body, 16.5, 27, 16, 32, 1.8, 'Y');
    body.ell(29, 33.7, 3.2, 1.3, 'Y').outline();
    body.shade('Y', 'O').arc(28.5, 26, 4.6, 4.6, 160, 290, 'O').px('K', [27, 34], [29, 34]);
    const claw = part().ell(15.5, 33.3, 2.8, 1.3, 'O').outline().px('K', [14, 34], [16, 34]);
    // the wing: a dark leading edge, a row of short pale feathers, then the long ones
    const wing = part();
    for (const [t, len] of [[1, 9.5], [0.8, 10.5], [0.6, 9.5], [0.4, 8], [0.2, 6]]) {
      const x = 21 + 14 * t, y = 17 - 14 * t, f = part();
      capsule(f, x, y, x + 1.5, y + len, 2.1, 'N');
      f.where((fx, fy) => f.get(fx, fy) === 'N' && fy > y + len - 1, 'A').outline();
      wing.draw(f);
    }
    for (const t of [0.95, 0.75, 0.55, 0.35, 0.15]) {
      const x = 21 + 14 * t, y = 17 - 14 * t, f = part();
      capsule(f, x, y, x + 0.8, y + 3.4, 1.9, 'A');
      wing.draw(f.outline());
    }
    const lead = part();
    capsule(lead, 20.5, 17, 35, 2.5, 1.5, 'N');
    wing.draw(lead.outline());
    const neck = part();
    capsule(neck, 14.5, 23, 12.5, 15, 3.9, 'W');
    neck.circ(11, 25, 2, 'W').circ(14, 26.5, 2.1, 'W').circ(17.2, 25, 2, 'W').outline();
    neck.shade('W', 'S').px('S', [12, 21], [13, 22], [14, 21], [14, 24], [15, 25], [16, 24], [11, 24]);
    const head = part().circ(10.5, 9.5, 6.5, 'W').poly([[11, 4], [15, 1], [16, 7]], 'W').poly([[6, 5], [8, 1], [10, 4]], 'W').outline();
    head.swap('W', 'S', (x, y) => (x - 10.5) ** 2 + (y - 9.5) ** 2 <= 42.5 && ((x - 9) / 6) ** 2 + ((y - 8) / 6) ** 2 > 1);
    eye(head, 9, 7);
    head.px('M', [11, 11], [12, 11], [11, 12], [12, 12], [14, 4], [14, 5], [8, 3]);
    const beak = part().rows(0, 8, ['..YYYY.', '.YYYYYY', 'YYYYYYY', 'YYYKKKK', 'YYY.OOO', '.YY..O.', '..Y....']).outline();
    beak.px('W', [2, 9], [3, 9]).px('O', [1, 12], [2, 13], [2, 14]);
    return s.draw(rock).draw(far).draw(tail).draw(body).draw(claw).draw(wing).draw(neck).draw(head).draw(beak);
  }],

  ['three-headed dog', () => {
    const s = scene(S, S, 'B');
    for (let y = 8, r = 0; y < 35; y += 9, r++) { s.rect(0, y, 39, y, 'V'); for (let x = 5 + (r % 2 ? 9 : 0); x < S; x += 18) s.rect(x, y - 8, x, y - 1, 'V'); }
    s.band(35, 39, 'S').band(35, 35, 'V').px('V', [3, 38], [4, 38], [35, 37], [36, 38]).px('W', [1, 37], [2, 37], [3, 36], [36, 36], [37, 36], [38, 37]);
    const torch = part().rect(2, 6, 3, 9, 'N').rows(1, 0, ['.O..', '.OO.', 'OYO.', 'OYYO', 'OYYO', '.OO.']).mirror(19.5).outline();
    const tail = part();
    snake(tail, [28, 31], [37, 33], [37, 25], 1.8, 1, 'N');
    tail.outline();
    const body = part().ell(19.5, 30, 10, 6.5, 'N').rect(14, 28, 25, 36, 'N');
    capsule(body, 13, 28, 9, 23, 3.4, 'N');
    capsule(body, 26, 28, 30, 23, 3.4, 'N');
    capsule(body, 19.5, 25, 19.5, 19, 4, 'N');
    body.ell(9.5, 35.5, 3.4, 1.8, 'N').ell(29.5, 35.5, 3.4, 1.8, 'N').outline();
    body.ell(19.5, 29, 4, 3, 'A').rect(19, 32, 20, 36, 'K').rect(14, 35, 18, 36, 'A').rect(21, 35, 25, 36, 'A');
    body.px('K', [16, 36], [23, 36]).px('A', [7, 36], [9, 36], [11, 36], [28, 36], [30, 36], [32, 36]);
    const collars = part().rect(16, 21, 23, 22, 'R').rect(7, 26, 13, 27, 'G').rect(26, 26, 32, 27, 'C').outline();
    const tags = part().rect(19, 23, 20, 24, 'Y').rect(10, 28, 11, 29, 'Y').rect(28, 28, 29, 29, 'Y').outline();
    const head = (cx, cy, r, mood) => {
      const ix = Math.floor(cx), iy = Math.floor(cy);
      const h = part().circ(cx, cy, r, 'N').outline();
      h.ell(cx, cy + 3, r * 0.57, r * 0.43, 'A').rect(ix, iy + 1, ix + 1, iy + 2, 'K').px('K', [ix - 1, iy + 4], [ix, iy + 5], [ix + 1, iy + 5], [ix + 2, iy + 4]);
      h.px('A', [ix - 3, iy - 4], [ix - 2, iy - 4], [ix + 3, iy - 4], [ix + 4, iy - 4]).px('M', [ix - 4, iy + 2], [ix - 4, iy + 3], [ix + 5, iy + 2], [ix + 5, iy + 3]);
      if (mood === 'sleepy') h.px('K', [ix - 4, iy - 1], [ix - 3, iy], [ix - 2, iy], [ix - 1, iy - 1], [ix + 2, iy - 1], [ix + 3, iy], [ix + 4, iy], [ix + 5, iy - 1]);
      else { eye(h, ix - 3, iy - 2); eye(h, ix + 3, iy - 2); }
      if (mood === 'happy') h.rect(ix, iy + 6, ix + 1, iy + 6, 'M');
      const ears = part();
      rell(ears, cx - r - 0.2, cy - 2, 1.9, 3.6, 22, 'N');
      rell(ears, cx + r + 0.2, cy - 2, 1.9, 3.6, -22, 'N');
      return h.draw(ears.outline());
    };
    s.draw(torch).draw(tail).draw(body).draw(collars).draw(tags);
    return s.draw(head(8.5, 18.5, 6, 'happy')).draw(head(30.5, 18.5, 6, 'sleepy')).draw(head(19.5, 12.5, 7, 'alert'));
  }],

  ['kraken', () => {
    const s = scene(S, S, 'Y');
    s.rect(0, 4, 6, 4, 'O').rect(2, 6, 9, 6, 'O').rect(31, 8, 39, 8, 'O').rect(28, 10, 35, 10, 'O').rect(0, 26, 39, 26, 'O').rect(0, 28, 39, 29, 'O');
    s.band(30, 39, 'D');
    const ship = part().rect(19, 0, 20, 13, 'N');
    ship.poly([[15, 3], [24, 3], [25, 6], [14, 6]], 'W').poly([[12, 8], [27, 8], [28, 11], [11, 11]], 'W');
    ship.poly([[5, 13], [34, 13], [32, 17], [29, 20], [10, 20], [7, 17]], 'N').rect(4, 11, 7, 13, 'N').rect(32, 11, 35, 13, 'N').rect(21, 0, 24, 1, 'R').outline();
    ship.shade('W', 'S').rect(6, 13, 33, 13, 'A').rect(9, 16, 30, 16, 'R').px('K', [14, 18], [19, 18], [20, 18], [25, 18]);
    const head = part().ell(19.5, 30.5, 9.5, 8.5, 'P').outline();
    crescent(head, 'P', 'V', 19.5, 30.5, 9, 8, 2);
    head.circ(15, 28.5, 2.6, 'W').circ(24, 28.5, 2.6, 'W');
    eye(head, 15, 27);
    eye(head, 23, 27);
    head.px('K', [18, 32], [19, 33], [20, 33], [21, 32]).px('M', [12, 32], [13, 32], [26, 32], [27, 32], [17, 24], [22, 24], [19, 23]);
    const arms = part();
    tube(arms, [[3.5, 38, 2.4], [2.5, 30, 2.4], [2.5, 22, 2.2], [4, 15, 2], [7, 12.5, 1.8], [9.5, 14, 1.5], [10, 16.5, 1.2]], 'P');
    tube(arms, [[36, 38, 2.4], [37, 30, 2.4], [37, 22, 2.2], [35.5, 15, 2], [32.5, 12.5, 1.8], [30, 14, 1.5], [29.5, 16.5, 1.2]], 'P');
    arms.outline();
    arms.edge('P', 'V', 'r', { against: 'K' });
    arms.px('M', [4, 34], [4, 31], [4, 28], [4, 25], [4, 22], [5, 19], [6, 16], [35, 34], [35, 31], [35, 28], [35, 25], [35, 22], [34, 19], [33, 16]);
    s.draw(ship).draw(head).draw(arms);
    s.band(36, 39, 'D').px('W', [7, 36], [8, 36], [9, 36], [10, 36], [29, 36], [30, 36], [31, 36], [32, 36], [0, 36], [39, 36]);
    for (const [x, y] of [[12, 38], [24, 37], [18, 38], [7, 33], [30, 33]]) s.rect(x, y, x + 2, y, 'G');
    return s;
  }],
];
