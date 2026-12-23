// The OGs, second half: days out for two. 32 x 32.
// Warm and nostalgic, like a favourite old picture book: sunny afternoons,
// spring green, sky blue, warm reds and creams. Ends on the two old friends.
import { scene, layer } from './draw.mjs';

const S = 32;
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

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A spoked wheel you can see through: a dark tyre and a cross of spokes.
const spoked = (l, cx, cy, r, spoke = 'S') => {
  l.circ(cx, cy, r, 'K').circ(cx, cy, r - 1, '.');
  const n = Math.floor(r - 1);
  return l.rect(cx - n, cy, cx + n, cy, spoke).rect(cx, cy - n, cx, cy + n, spoke).px('K', [cx, cy]);
};

export const pictures = [
  ['tandem bicycle', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 6, 11, 'W').circ(27.5, 3.5, 2.8, 'Y');
    s.ell(15.5, 36, 28, 17, 'G').arc(15.5, 36, 28, 17, 215, 325, 'D');
    s.px('W', [2, 23], [14, 21], [29, 23]).px('Y', [3, 24], [15, 20], [30, 22]).px('D', [19, 23], [20, 22], [21, 23], [1, 25], [13, 25]);
    s.band(27, 31, 'A').px('N', [3, 29], [4, 29], [14, 30], [15, 30], [23, 29], [24, 29], [29, 30]);
    const wh = part();
    spoked(wh, 6, 21, 5.4);
    spoked(wh, 25, 21, 5.4);
    const fr = part();
    fr.line(6, 21, 11, 22, 'R').line(11, 22, 18, 22, 'R').line(11, 22, 8, 12, 'R').line(6, 21, 8, 13, 'R').line(8, 13, 21, 13, 'R');
    fr.line(18, 22, 15, 12, 'R').line(18, 22, 21, 14, 'R').line(21, 10, 21, 13, 'R').line(21, 13, 25, 21, 'R');
    fr.outline();
    const sad = part().rows(6, 9, ['NNNN.', 'NNNNN']).rows(13, 9, ['NNNN.', 'NNNNN']).outline();
    const ring = part().circ(11, 22, 1.5, 'K').circ(18, 22, 1.5, 'K').px('Y', [11, 22], [18, 22]).px('K', [12, 24], [13, 24], [19, 24], [20, 24]);
    const bask = part().rect(23, 9, 27, 12, 'A').outline();
    bask.px('N', [23, 10], [25, 10], [27, 10], [24, 11], [26, 11], [23, 12], [25, 12], [27, 12]);
    s.draw(wh).draw(fr).draw(sad).draw(ring);
    s.px('K', [11, 11], [11, 10], [11, 9], [11, 8], [11, 7], [21, 9], [21, 8], [21, 7]).px('N', [10, 7], [12, 7], [20, 7]);
    return s.draw(bask).px('W', [24, 7], [26, 6]).px('Y', [25, 7], [27, 7]).px('G', [24, 8], [25, 8], [26, 7], [26, 8], [27, 8]);
  }],

  ['swing bench', () => {
    const s = scene(S, S, 'C');
    s.band(24, 31, 'G');
    for (const [x, r] of [[9, 2.2], [14, 3], [20, 2.4], [26, 3], [31, 2.4]]) s.circ(x, 23.5, r, 'D');
    s.ell(19.5, 29, 10, 1.3, 'D');
    s.px('W', [10, 26], [29, 27], [14, 31], [25, 31]).px('R', [9, 27], [30, 26], [13, 30]);
    const tree = part().poly([[0, 0], [5, 0], [5, 20], [8, 31], [0, 31]], 'N');
    capsule(tree, 4, 10, 14, 7, 1.6, 'N');
    capsule(tree, 14, 7, 33, 6, 1.2, 'N');
    tree.outline();
    tree.rect(0, 0, 0, 31, 'A').px('A', [1, 14], [1, 15], [1, 16], [1, 24], [1, 25]).px('K', [3, 13], [3, 14], [3, 15], [4, 21], [4, 22], [3, 26], [3, 27], [2, 19]);
    const leaf = part();
    for (const [x, y, r] of [[2, 2, 4.6], [9, 1, 4.6], [16, 2, 4], [23, 0, 4.6], [29, 3, 4.6]]) leaf.circ(x, y, r, 'G');
    leaf.outline();
    leaf.shade('G', 'D').px('D', [5, 2], [6, 1], [12, 3], [20, 1], [26, 4]);
    const b = part().rect(10, 13, 29, 18, 'W').rect(10, 15, 11, 22, 'W').rect(28, 15, 29, 22, 'W').rect(10, 21, 29, 22, 'W').outline();
    b.rect(12, 15, 27, 15, 'K').rect(10, 22, 29, 22, 'S').px('S', [11, 16], [11, 17], [29, 16], [29, 17], [29, 14]);
    const cu = part().rect(12, 18, 18, 20, 'R').rect(21, 18, 27, 20, 'R').outline();
    cu.swap('R', 'U', (x, y) => y === 20).px('M', [13, 18], [22, 18]);
    s.draw(tree).draw(leaf);
    s.rect(11, 9, 11, 11, 'K').rect(28, 8, 28, 11, 'K');
    return s.draw(b).draw(cu);
  }],

  ['canoe', () => {
    const s = scene(S, S, 'B');
    s.band(0, 5, 'C').cloud(25, 4, 9, 'W');
    s.band(6, 8, 'G');
    for (const [x, r] of [[3, 2.5], [9, 3], [15, 2], [21, 3], [28, 2.5]]) s.circ(x, 6, r, 'G');
    s.band(8, 8, 'D');
    for (const [x, y, w] of [[1, 11, 4], [25, 12, 5], [12, 13, 3], [0, 30, 3], [8, 30, 5], [26, 30, 4], [18, 11, 2]]) s.rect(x, y, x + w - 1, y, 'C');
    const t = (x) => (x - 15.5) / 13.5, on = (x) => x >= 2 && x <= 29;
    const far = (x) => Math.round(17 + 0.6 * (1 - t(x) ** 2)), near = (x) => Math.round(17 + 5 * (1 - t(x) ** 2)), keel = (x) => Math.round(17.4 + 10 * (1 - t(x) ** 4));
    const back = part().where((x, y) => on(x) && y >= far(x) && y < near(x), 'N');
    back.where((x, y) => on(x) && y === far(x), 'A').outline();
    back.rect(9, 19, 10, 21, 'A').rect(21, 19, 22, 21, 'A');
    const front = part().where((x, y) => on(x) && y >= near(x) && y <= keel(x), 'R');
    front.where((x, y) => on(x) && y === near(x), 'A').outline();
    front.edge('R', 'U', 'b', { depth: 2, against: 'K' }).px('W', [6, 22], [7, 23], [8, 23]);
    const paddle = () => {
      const p = part().line(12, 22, 20, 8, 'N');
      capsule(p, 19.4, 8.5, 21.6, 4.5, 1.8, 'A');
      return p.outline().px('N', [21, 5], [20, 7], [21, 6]);
    };
    s.draw(back).draw(paddle()).draw(paddle().flipX()).draw(front);
    return s.rect(4, 29, 27, 29, 'C').rect(7, 28, 12, 28, 'W').rect(18, 28, 22, 28, 'W');
  }],

  ['ice cream van', () => {
    const s = scene(S, S, 'Y');
    s.cloud(26, 7, 9, 'W').cloud(3, 9, 7, 'W');
    s.band(27, 31, 'S').rect(1, 30, 5, 30, 'W').rect(12, 30, 17, 30, 'W').rect(24, 30, 29, 30, 'W');
    const cone = part().poly([[9, 6], [15, 6], [12, 11]], 'A').circ(12, 4, 3, 'M').outline();
    cone.px('N', [10, 7], [12, 7], [14, 7], [11, 8], [13, 8], [12, 9]).px('W', [10, 3], [11, 2]).px('R', [12, 1], [13, 1], [13, 2]);
    const van = part().poly([[2, 12], [3, 11], [21, 11], [26, 16], [29, 17], [30, 19], [30, 25], [2, 25]], 'W');
    van.swap('W', 'M', (x, y) => y >= 20).outline();
    van.poly([[19, 13], [21, 13], [24, 16], [19, 16]], 'C').px('W', [20, 14]);
    van.rect(5, 14, 16, 18, 'C').rect(4, 19, 17, 19, 'S');
    van.rect(4, 12, 17, 13, 'R');
    for (const x of [6, 7, 10, 11, 14, 15]) van.rect(x, 12, x, 13, 'W');
    van.rows(7, 15, ['WWW', 'AAA', '.N.']).rows(12, 15, ['MMM', 'AAA', '.N.']);
    van.rect(3, 21, 29, 21, 'W').px('Y', [30, 20], [30, 21]).px('S', [18, 12], [19, 12], [20, 12], [22, 17], [23, 17], [24, 17], [25, 17], [27, 18], [28, 18], [29, 19]);
    van.rect(18, 17, 18, 24, 'S').px('K', [20, 18], [21, 18]);
    const wheels = part().circ(8, 26, 3.4, 'K').circ(24, 26, 3.4, 'K');
    wheels.circ(8, 26, 1.5, 'S').circ(24, 26, 1.5, 'S').px('W', [7, 25], [23, 25]);
    return s.draw(cone).draw(van).draw(wheels);
  }],

  ['motorbike and sidecar', () => {
    const s = scene(S, S, 'O');
    s.circ(6, 5, 3.6, 'Y').rect(13, 3, 19, 3, 'W').rect(24, 2, 29, 2, 'W').rect(26, 5, 30, 5, 'W');
    s.ell(6, 25, 13, 5, 'G').ell(27, 26, 12, 6, 'G');
    s.band(24, 31, 'S').rect(0, 30, 3, 30, 'W').rect(9, 30, 14, 30, 'W').rect(20, 30, 25, 30, 'W');
    const bike = part().rect(9, 12, 19, 17, 'S').line(7, 12, 5, 20, 'S').line(26, 20, 22, 9, 'S').line(27, 20, 23, 9, 'S');
    capsule(bike, 4, 10.5, 11, 10.5, 1.2, 'N');
    bike.ell(15, 10, 3.6, 2.2, 'B');
    for (const cx of [5, 26]) bike.circ(cx, 20, 5, 'K').circ(cx, 20, 3, 'S').circ(cx, 20, 1, 'K');
    bike.arc(5, 20, 6, 6, 205, 335, 'B').arc(26, 20, 6, 6, 215, 335, 'B');
    bike.outline();
    bike.px('W', [13, 9], [14, 9]).px('K', [11, 14], [13, 14], [15, 14], [17, 14]);
    const lamp = part().circ(24, 9, 2, 'Y').outline().px('W', [23, 8]);
    const top = part().rect(11, 15, 15, 17, 'N').poly([[17, 17], [18, 13], [19, 13], [20, 17]], 'C').outline();
    const pod = part().rrect(9, 17, 21, 25, 3, 'B').ell(20, 21, 5.5, 4, 'B').outline();
    pod.shade('B', 'V', { depth: 2 }).rect(11, 21, 24, 21, 'W').px('W', [11, 19], [12, 18]);
    const sw = part().arc(15, 25.5, 4.5, 4.5, 185, 355, 'B').outline();
    sw.circ(15, 25.5, 3.4, 'K').circ(15, 25.5, 1.5, 'S');
    s.draw(bike).draw(lamp);
    s.px('K', [22, 7], [21, 6], [20, 5], [19, 4]).px('N', [18, 4], [17, 4]);
    return s.draw(top).draw(pod).draw(sw);
  }],
];
