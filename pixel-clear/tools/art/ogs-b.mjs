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
  ['candy floss', () => {
    const s = scene(S, S, 'V');
    s.curve([0, 0], [8, 4], [16, 0], 'K').curve([16, 0], [24, 4], [31, 0], 'K');
    for (const [x, y, c] of [[2, 2, 'Y'], [6, 3, 'W'], [10, 3, 'Y'], [14, 2, 'W'], [18, 2, 'Y'], [22, 3, 'W'], [26, 3, 'Y'], [30, 2, 'W']]) s.rect(x, y, x, y + 1, c);
    s.px('W', [1, 12], [30, 17], [16, 24], [2, 23], [29, 24]).twinkle(16, 6, 'Y');
    s.band(28, 31, 'N').band(28, 28, 'K').rect(0, 30, 31, 30, 'K');
    const floss = (cx, base, lo) => {
      const f = part();
      f.circ(cx, 13.5, 4.6, base);
      for (let a = 22; a < 360; a += 45) f.circ(cx + 4.8 * Math.cos((a * Math.PI) / 180), 13.5 + 4.6 * Math.sin((a * Math.PI) / 180), 2.4, base);
      f.outline();
      crescent(f, base, lo, cx, 13.5, 6.4, 6.4, 1.1);
      f.arc(cx - 0.5, 13, 4.2, 4.2, 190, 265, 'W').arc(cx + 1, 12.5, 2.4, 2.4, 200, 300, 'W').px('W', [cx - 4.5, 15]);
      return f;
    };
    const cone = (x0, lean) => {
      const c = part().poly([[x0 - 2.5, 18], [x0 + 2.5, 18], [x0 + lean + 0.5, 29], [x0 + lean - 0.5, 29]], 'W').outline();
      c.swap('W', 'R', (x, y) => (x + y) % 4 === 0);
      return c;
    };
    const pink = floss(8.5, 'M', 'U'), blue = floss(22.5, 'C', 'B');
    pink.px('K', [6, 14], [6, 15], [10, 14], [10, 15], [7, 17], [8, 18], [9, 17]).px('R', [4, 16], [5, 16], [11, 16], [12, 16]);
    blue.px('K', [20, 14], [20, 15], [24, 14], [24, 15], [21, 17], [22, 18], [23, 17]).px('M', [18, 16], [19, 16], [25, 16], [26, 16]);
    return s.draw(cone(8.5, 1.5)).draw(cone(22.5, -1.5)).draw(pink).draw(blue);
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
    van.rect(18, 17, 18, 19, 'S').px('K', [20, 18], [21, 18]);
    const wheels = part().circ(8, 26, 3.4, 'K').circ(24, 26, 3.4, 'K');
    wheels.circ(8, 26, 1.5, 'S').circ(24, 26, 1.5, 'S').px('W', [7, 25], [23, 25]);
    return s.draw(cone).draw(van).draw(wheels);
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

  ['oak tree', () => {
    const s = scene(S, S, 'A');
    s.cloud(4, 21, 8, 'W');
    s.band(27, 31, 'G').band(27, 27, 'D').px('D', [1, 29], [2, 30], [28, 30], [29, 29], [20, 30]).px('W', [3, 29], [22, 29], [30, 30]).px('Y', [4, 30], [21, 30], [18, 29]);
    const trunk = part().poly([[8, 10], [15, 10], [15, 22], [18, 28], [5, 28], [8, 22]], 'N');
    capsule(trunk, 14, 15, 28, 12.5, 1.4, 'N');
    trunk.outline();
    trunk.shade('N', 'K', { sides: 'r', against: 'K' }).rect(8, 12, 8, 24, 'A').px('A', [7, 25], [6, 27], [9, 14], [9, 15]).px('K', [13, 14], [13, 15], [12, 24], [12, 25], [10, 26]);
    trunk.rows(9, 17, ['RR.RR', 'RRRRR', '.RRR.', '..R..']).px('W', [9, 17]);
    const top = part();
    for (const [x, y, r] of [[5, 8, 5.6], [13, 5, 6.4], [22, 6, 6], [28, 9, 4.2], [1, 11, 3.4], [17, 10, 4]]) top.circ(x, y, r, 'G');
    top.outline();
    top.shade('G', 'D', { depth: 2 });
    top.px('Y', [9, 2], [10, 1], [11, 1], [3, 6], [4, 5], [19, 3], [20, 2]).px('D', [9, 8], [10, 9], [11, 9], [18, 7], [19, 8], [20, 8], [25, 9], [26, 10], [4, 10], [5, 11]);
    const tyre = part().circ(25, 22, 4.3, 'K').circ(25, 22, 1.8, '.');
    tyre.px('S', [23, 19], [24, 19], [22, 20], [22, 21], [25, 19], [27, 24], [28, 23], [26, 25]);
    s.draw(trunk).rect(25, 15, 25, 18, 'K').draw(top).draw(tyre);
    return s;
  }],

  ['swing bench', () => {
    const s = scene(S, S, 'C');
    s.cloud(20, 12, 9, 'W').rect(17, 12, 23, 12, 'S');
    s.band(27, 31, 'G');
    for (const [x, r] of [[8, 2.2], [13, 3], [19, 2.4], [25, 3], [31, 2.6]]) s.circ(x, 26.5, r, 'D');
    s.ell(19, 30, 11, 1.1, 'D');
    s.px('W', [3, 30], [10, 29], [29, 29]).px('R', [9, 30], [30, 30], [4, 29]);
    const tree = part().poly([[0, 0], [3, 0], [3, 22], [6, 31], [0, 31]], 'N');
    capsule(tree, 2, 8, 13, 5.5, 1.5, 'N');
    capsule(tree, 13, 5.5, 33, 5, 1.1, 'N');
    tree.outline();
    tree.rect(0, 0, 0, 31, 'A').px('A', [1, 14], [1, 15], [1, 16], [1, 24], [1, 25]).px('K', [2, 12], [2, 13], [2, 19], [2, 20], [3, 26], [3, 27]);
    const leaf = part();
    for (const [x, y, r] of [[2, 1, 4], [9, 0, 4.2], [16, 0, 3.6], [23, -1, 4.2], [29, 1, 4.2]]) leaf.circ(x, y, r, 'G');
    leaf.outline();
    leaf.shade('G', 'D').px('D', [5, 1], [12, 2], [20, 0], [26, 2]);
    const b = part().rect(10, 15, 28, 22, 'A').rect(8, 17, 9, 26, 'A').rect(29, 17, 30, 26, 'A').rect(8, 23, 30, 26, 'A').outline();
    b.rect(10, 17, 28, 17, 'N').rect(10, 20, 28, 20, 'N').rect(10, 22, 28, 22, 'K').rect(8, 25, 30, 25, 'N').px('N', [9, 18], [9, 19], [9, 20], [9, 21], [30, 18], [30, 19], [30, 20], [30, 21]);
    const rug = part().rect(11, 16, 17, 22, 'R').outline();
    rug.rect(13, 16, 13, 22, 'W').rect(15, 16, 15, 22, 'W').rect(17, 16, 17, 22, 'U').rect(11, 22, 16, 22, 'U');
    const pil = part().rrect(21, 17, 26, 22, 1, 'W').outline();
    pil.rows(22, 18, ['R.R', 'RRR', '.R.']).px('S', [26, 19], [26, 20], [26, 21], [22, 22], [23, 22], [24, 22], [25, 22]);
    s.draw(tree).draw(leaf);
    s.rect(9, 8, 9, 15, 'K').rect(29, 7, 29, 15, 'K');
    return s.draw(b).draw(rug).draw(pil);
  }],

  ['dodgem car', () => {
    const s = scene(S, S, 'P');
    s.band(0, 1, 'V');
    for (let x = 1; x < 32; x += 3) s.px('S', [x, 1]);
    s.curve([8, 3], [19, 9], [31, 3], 'K');
    for (const [x, y, c] of [[10, 5, 'Y'], [14, 6, 'M'], [18, 7, 'W'], [22, 6, 'Y'], [26, 5, 'M'], [29, 4, 'W']]) s.rect(x, y, x + 1, y + 1, c);
    s.band(27, 31, 'S').rect(2, 30, 8, 30, 'W').rect(20, 30, 28, 30, 'W').ell(15.5, 28, 14, 1.2, 'V');
    const pole = part().rect(5, 2, 6, 13, 'S').outline();
    const back = part().rrect(4, 10, 11, 20, 3, 'R').outline();
    back.rect(9, 12, 11, 19, 'U').px('M', [9, 12], [9, 13], [9, 14], [9, 15]).px('W', [5, 12], [5, 13], [6, 11]);
    const wheel = part().ell(16.5, 11, 2.4, 1.4, 'K').px('.', [16, 11], [17, 11]).line(16, 12, 15, 15, 'K');
    const car = part().ell(15.5, 20, 12, 6, 'R').outline();
    crescent(car, 'R', 'U', 15.5, 19, 11, 5, 2.2);
    car.ell(14.5, 15.6, 3.8, 1.3, 'U').star(21, 20, 3.2, 'Y').px('W', [7, 18], [8, 17], [9, 17]).rect(25, 18, 26, 19, 'Y').px('W', [25, 18]);
    const bump = part();
    capsule(bump, 3, 24.5, 28, 24.5, 2.2, 'V');
    bump.outline();
    bump.rect(4, 23, 27, 23, 'S').px('S', [2, 24], [29, 24]);
    s.draw(pole).twinkle(5, 2, 'Y', 2).px('W', [5, 2]).px('Y', [3, 4], [8, 0], [8, 4]);
    return s.draw(back).draw(wheel).draw(car).draw(bump);
  }],

  ['mini golf', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 7, 9, 'W').cloud(27, 5, 8, 'W');
    s.band(15, 31, 'D');
    for (const [x, r] of [[2, 3], [8, 2.4], [24, 2.6], [30, 3]]) s.circ(x, 15, r, 'D');
    s.poly([[9, 19], [22, 19], [30, 31], [1, 31]], 'A').poly([[10, 20], [21, 20], [28, 31], [3, 31]], 'G');
    const mill = part().poly([[12, 11], [19, 11], [21, 25], [10, 25]], 'W').poly([[15, 5], [16, 5], [20, 10], [11, 10]], 'R').outline();
    mill.shade('W', 'S', { against: 'K' }).rect(14, 21, 17, 25, 'K').px('K', [15, 20], [16, 20]).rect(15, 15, 16, 16, 'C').rect(11, 10, 20, 10, 'K');
    const sails = part();
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 2; i <= 8; i++) sails.px('A', [15.5 + dx * (i + 0.5), 10.5 + dy * (i + 0.5)], [15.5 + dx * (i + 1.5), 10.5 + dy * (i + 0.5)], [15.5 + dx * (i + 0.5), 10.5 + dy * (i + 1.5)]);
    sails.outline();
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i <= 8; i++) sails.px('N', [15.5 + dx * (i + 0.5), 10.5 + dy * (i + 0.5)]);
    sails.rect(15, 10, 16, 11, 'Y');
    const flag = part().rect(25, 16, 25, 27, 'W').poly([[26, 16], [29, 18], [26, 20]], 'R').outline();
    const ball = part().circ(8.5, 27.5, 1.5, 'W').outline();
    s.draw(mill).draw(sails);
    s.ell(25, 28, 2.4, 1, 'K').draw(flag).draw(ball);
    s.px('S', [9, 28]).px('W', [11, 26], [13, 25]).px('G', [5, 24], [6, 23], [1, 20], [2, 19], [29, 22], [30, 21]);
    return s.px('Y', [3, 22], [6, 18], [27, 18], [30, 25], [1, 27], [28, 24]);
  }],

  ['cinema seats', () => {
    const s = scene(S, S, 'V');
    s.poly([[31, 0], [31, 2], [0, 13], [0, 0]], 'B').px('W', [5, 2], [14, 3], [22, 1], [27, 5], [9, 0], [1, 8], [29, 11]);
    s.band(29, 31, 'K').px('Y', [1, 30], [8, 30], [15, 30], [16, 30], [23, 30], [30, 30]);
    const seat = (x0) => {
      const p = part().rrect(x0, 5, x0 + 10, 22, 4, 'R').rrect(x0 - 1, 20, x0 + 11, 26, 2, 'R').rect(x0 + 1, 27, x0 + 9, 28, 'N').outline();
      p.shade('R', 'U', { against: 'K' }).rect(x0, 20, x0 + 10, 20, 'U').px('W', [x0 + 2, 7], [x0 + 3, 6]);
      return p;
    };
    const arm = (x0, x1) => part().rect(x0, 17, x1, 28, 'N').outline().rect(x0, 17, x1, 17, 'A');
    s.draw(seat(3)).draw(seat(18)).draw(arm(0, 1)).draw(arm(14, 17)).draw(arm(30, 31));
    const corn = part().poly([[5, 14], [11, 14], [10, 23], [6, 23]], 'W');
    corn.rect(6, 14, 6, 23, 'R').rect(8, 14, 8, 23, 'R').rect(10, 14, 10, 23, 'R');
    for (const [x, y] of [[5.5, 12.5], [8, 11.5], [10.5, 12.5], [7, 10], [9.5, 10]]) corn.circ(x, y, 1.5, 'Y');
    corn.outline();
    corn.px('W', [5, 12], [7, 11], [9, 9], [10, 12], [7, 13]).px('A', [6, 13], [9, 12], [11, 13], [8, 13]);
    const cup = part().poly([[20, 14], [26, 14], [25, 23], [21, 23]], 'B').rect(19, 12, 27, 13, 'W').line(24, 11, 26, 5, 'W').outline();
    cup.px('R', [25, 9], [25, 8], [26, 6]).rect(21, 17, 25, 18, 'W').px('V', [25, 15], [25, 16], [25, 19], [25, 20], [24, 21], [24, 22], [24, 23]);
    return s.draw(corn).draw(cup);
  }],

  ['photo booth', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 6, 6, { x0: 1, y0: 1, y1: 26 });
    s.band(28, 31, 'U');
    const booth = part().rect(2, 2, 20, 28, 'B').outline();
    booth.rect(2, 2, 20, 6, 'Y').rows(9, 3, ['.KK..', 'KKKKK', 'KKWKK']).px('W', [4, 4], [17, 4]);
    booth.rect(20, 7, 20, 28, 'V').rect(2, 28, 20, 28, 'V').rect(2, 7, 20, 7, 'K');
    booth.rect(4, 9, 14, 26, 'K').rect(4, 9, 11, 20, 'R').px('K', [5, 20], [8, 20], [11, 20]);
    booth.rect(6, 9, 6, 19, 'U').rect(9, 9, 9, 19, 'U').rect(11, 9, 11, 20, 'U');
    booth.twinkle(13, 13, 'W').px('Y', [12, 12], [14, 12], [12, 14], [14, 14]);
    booth.rows(5, 21, ['G..G..G.G', 'G..G..G.G', 'G..G..G.G', 'GG.GG....']).rect(4, 26, 14, 26, 'V');
    booth.rect(16, 10, 18, 13, 'C').px('W', [16, 10]).rect(16, 16, 18, 16, 'K').rect(17, 18, 18, 19, 'R').rect(16, 22, 18, 23, 'K').rect(17, 23, 17, 25, 'W');
    const strip = part().rect(23, 5, 29, 27, 'W').outline();
    [6, 11, 16, 21].forEach((y, i) => {
      strip.rect(24, y, 28, y + 3, i % 2 ? 'Y' : 'C');
      strip.rect(24, y + 1 + (i % 2), 25, y + 3, 'G').px('V', [24, y + 3], [25, y + 3]).px('G', [27, y + 1 + ((i + 1) % 2)]).rect(27, y + 2 + ((i + 1) % 2), 28, y + 3, 'W');
    });
    return s.draw(booth).draw(strip);
  }],

  ['old suitcase', () => {
    const s = scene(S, S, 'D');
    s.dots('G', 6, 5, { x0: 2, y0: 2, y1: 26 });
    s.band(28, 31, 'A').band(28, 28, 'K').rect(0, 30, 31, 30, 'N');
    const hd = part().rrect(11, 4, 20, 9, 2, 'N').outline();
    hd.rect(13, 6, 18, 9, 'D').rect(13, 6, 18, 6, 'K').px('K', [12, 6], [19, 6]).px('A', [12, 5], [13, 4]);
    const box = part().rrect(2, 9, 29, 27, 2, 'N').outline();
    box.rect(2, 14, 29, 14, 'K').rect(4, 10, 27, 10, 'A');
    for (const [x, y] of [[2, 9], [29, 9], [2, 27], [29, 27]]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) box.px('A', [x + (x < 16 ? i : -i), y + (y < 16 ? j : -j)]);
    box.rect(7, 13, 8, 15, 'Y').rect(23, 13, 24, 15, 'Y').px('K', [7, 14], [24, 14]);
    const st = part();
    st.circ(7, 21, 3.4, 'W').circ(7, 21, 2.4, 'C').rect(6, 20, 8, 22, 'Y');
    st.rect(12, 16, 19, 21, 'W').rows(13, 17, ['BBBWBB', 'BBWWWB', 'BWWBWW', 'GGGGGG']);
    st.rect(22, 16, 27, 21, 'W').rows(23, 17, ['YYGY', 'YGGG', 'YYNY', 'AAAA']);
    st.circ(15, 24.5, 2.4, 'B').twinkle(15, 24, 'Y');
    st.rect(19, 23, 25, 26, 'W').rows(20, 24, ['RWRWR']).rows(20, 25, ['WRWRW']);
    st.rows(4, 15, ['R.R', 'RRR', '.R.']);
    return s.draw(hd).draw(box).draw(st);
  }],

  ['seaside pier', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 15, 8, 'W').cloud(28, 13, 7, 'W');
    s.band(27, 31, 'B').rect(0, 29, 3, 29, 'C').rect(13, 30, 17, 30, 'C').rect(22, 29, 25, 29, 'C').rect(6, 31, 9, 31, 'W').rect(28, 31, 31, 31, 'W');
    s.rect(0, 27, 31, 27, 'V');
    const pier = part().rect(0, 25, 31, 26, 'N');
    for (const x of [3, 11, 19, 27]) pier.rect(x, 27, x + 1, 31, 'N');
    pier.outline();
    pier.rect(0, 26, 31, 26, 'K');
    for (const x of [1, 5, 26, 30]) s.rect(x, 21, x, 23, 'K');
    s.rect(0, 21, 6, 21, 'K').rect(25, 21, 31, 21, 'K');
    s.curve([10, 7], [5, 8], [0, 3], 'K').curve([21, 7], [26, 8], [31, 3], 'K').px('R', [2, 6], [2, 7], [29, 6], [29, 7], [8, 9], [23, 9]).px('Y', [5, 8], [5, 9], [26, 8], [26, 9]);
    const xl = (y) => 12 - (y - 8) / 4, xr = (y) => 19 + (y - 8) / 4;
    const tower = part().where((x, y) => y >= 8 && y <= 24 && x >= Math.round(xl(y)) && x <= Math.round(xr(y)), 'R');
    tower.swap('R', 'U', (x, y) => x >= Math.round(xr(y)) - 1);
    const under = [];
    for (const y0 of [11, 17]) for (let x = 5; x <= 27; x++) {
      const y = Math.round(y0 + (x - 15.5) * 0.4);
      if (x < Math.round(xl(y)) - 1 || x > Math.round(xr(y)) + 2) continue;
      tower.px('Y', [x, y], [x, y + 1]);
      if (x >= Math.round(xl(y + 2)) && x <= Math.round(xr(y + 2))) under.push([x, y + 2]);
    }
    tower.poly([[15, 2], [16, 2], [21, 7], [10, 7]], 'B').outline();
    tower.px('K', ...under).rect(14, 21, 16, 24, 'K').px('K', [15, 20]).rect(15, 9, 16, 9, 'K');
    tower.px('W', [15, 3], [15, 4], [14, 5], [14, 6], [13, 7], [17, 5], [17, 6], [18, 7], [12, 7]).px('V', [19, 6], [20, 7], [19, 7], [18, 5], [18, 6], [17, 4]).px('W', [12, 10], [11, 14], [11, 15], [10, 20], [10, 21]);
    const chute = part().poly([[24, 20], [26, 20], [29, 24], [27, 24]], 'Y').outline();
    const flag = part().rect(15, 0, 15, 0, 'K').rect(16, 0, 18, 0, 'R');
    return s.draw(pier).draw(tower).draw(chute).draw(flag).px('K', [15, 1]);
  }],

  ['photo album', () => {
    const s = scene(S, S, 'N');
    for (const [x, y, w] of [[0, 1, 9], [14, 2, 12], [3, 29, 8], [20, 30, 10], [28, 1, 4]]) s.rect(x, y, x + w - 1, y, 'A');
    const book = part().rrect(1, 4, 30, 27, 1, 'U').outline();
    book.rect(3, 5, 14, 26, 'A').rect(17, 5, 28, 26, 'A').px('Y', [1, 4], [2, 4], [1, 5], [30, 4], [29, 4], [30, 5], [1, 27], [2, 27], [1, 26], [30, 27], [29, 27], [30, 26]);
    book.px('K', [15, 8], [16, 8], [15, 15], [16, 15], [15, 22], [16, 22]);
    const snap = (x, y, rows) => part().rect(x, y, x + 8, y + 7, 'W').outline().rows(x + 1, y + 1, rows);
    const sea = snap(4, 6, ['CCCCCYC', 'CCCCCCC', 'BBBBBBB', 'BWBBBWB', 'YYYYYYY']);
    const frog = snap(5, 17, ['CGGCGGC', 'GKGGGKG', 'GGGGGGG', 'GGKKKGG', 'CGGGGGC']);
    const tree = snap(19, 6, ['CCCGGCC', 'CCGGGGC', 'CCGGGGC', 'CCCUCCC', 'GGGGGGG']);
    const love = snap(18, 17, ['CCCCCCC', 'CRRCRRC', 'CRRRRRC', 'CCRRRCC', 'CCCRCCC']);
    const tag = part().rect(15, 27, 16, 30, 'R').outline();
    return s.draw(book).draw(sea).draw(frog).draw(tree).draw(love).draw(tag);
  }],

  ['memory tin', () => {
    const s = scene(S, S, 'R');
    s.dots('U', 6, 6, { x0: 2, y0: 2 }).ell(16, 27.5, 12, 1.6, 'U');
    const lid = part().circ(6.5, 9.5, 5.5, 'Y').outline();
    lid.circ(6.5, 9.5, 4.5, 'B').rows(5, 8, ['W.W', '.Y.', 'W.W']).px('V', [9, 12], [10, 11], [8, 13], [10, 10]);
    const ticket = part().poly([[11, 3], [16, 2], [18, 13], [13, 14]], 'A').outline();
    ticket.line(12, 4, 16, 3, 'R').line(14, 12, 17, 11, 'R').rect(14, 6, 15, 7, 'Y').px('K', [13, 9], [15, 9], [17, 9]);
    const feather = part();
    rell(feather, 24, 8, 2.4, 6, 25, 'W');
    feather.line(20, 16, 22, 12, 'K').outline();
    feather.line(22, 12, 26, 3, 'A').px('B', [26, 2], [27, 2], [26, 3], [27, 3], [25, 4], [27, 4]).px('K', [22, 8], [26, 9]);
    const tin = part().rect(6, 15, 25, 24, 'B').ell(15.5, 24, 10, 3.4, 'B').ell(15.5, 15, 10, 3.4, 'Y').outline();
    tin.ell(15.5, 15, 9, 2.4, 'V').shade('B', 'V', { against: 'K', depth: 2 });
    tin.where((x, y) => tin.get(x, y) !== null && tin.get(x, y) !== 'K' && Math.abs(y - (24.5 + 3.4 * Math.sqrt(Math.max(0, 1 - ((x - 15.5) / 10) ** 2)) - 1.5)) < 0.6, 'Y');
    tin.rows(14, 20, ['W.W', 'WWW', '.W.']).px('Y', [9, 21], [11, 22], [20, 22], [22, 21]).px('W', [7, 18], [7, 19], [8, 18]);
    const shell = part().rows(3, 23, ['.MWMWM.', 'MWMWMWM', 'MWMWMWM', '.MWMWM.', '..MMM..']).outline();
    const marble = part().circ(26.5, 26.5, 2.6, 'G').outline();
    marble.px('W', [25, 25], [26, 25]).px('Y', [26, 27], [27, 27], [28, 26]);
    return s.draw(lid).draw(ticket).draw(feather).draw(tin).draw(shell).draw(marble);
  }],

  ['two old friends', () => {
    const s = scene(S, S, 'C');
    s.circ(31, 0, 4, 'Y').px('Y', [25, 1], [26, 4], [29, 6]).cloud(17, 3, 6, 'W');
    s.ell(15.5, 36, 26, 12, 'G').px('D', [1, 27], [2, 26], [3, 27], [16, 29], [17, 30]).px('W', [0, 29], [15, 27], [31, 30]).px('Y', [1, 30], [16, 26]).px('R', [15, 30], [31, 28], [0, 27]);
    s.ell(8, 30, 6, 1.2, 'D').ell(23.5, 29.5, 7, 1.4, 'D');
    // Friggle Fraggle
    const shoes = part().ell(5.5, 29.5, 2, 1, 'K').ell(10.5, 29.5, 2, 1, 'K');
    const suit = part().rrect(3, 17, 13, 26, 2, 'V').rect(5, 27, 6, 28, 'V').rect(10, 27, 11, 28, 'V').rect(1, 18, 2, 23, 'V').rect(14, 18, 15, 23, 'V').rect(1, 24, 2, 25, 'G').rect(14, 24, 15, 25, 'G').outline();
    suit.rows(6, 17, ['WWRWW', '.WRW.', '..R..', '.RRR.', '.RRR.', '..R..']).px('W', [11, 20], [12, 20]).px('S', [5, 18], [6, 19], [6, 20], [11, 18], [10, 19]).px('K', [3, 19], [3, 20], [3, 21], [13, 19], [13, 20], [13, 21], [8, 26], [8, 25]);
    const fh = part().ell(8, 11.5, 6.2, 5, 'G').circ(4.5, 6.5, 2.6, 'G').circ(11.5, 6.5, 2.6, 'G').outline();
    fh.edge('G', 'D', 'br', { against: 'K' });
    fh.rect(3, 5, 5, 7, 'K').rect(11, 5, 13, 7, 'K').px('W', [3, 5], [11, 5]);
    fh.px('K', [4, 13], [12, 13]).rect(5, 14, 11, 14, 'K').rect(2, 11, 3, 12, 'M').rect(13, 11, 14, 12, 'M').px('D', [7, 10], [9, 10]);
    // Bobo the dumpling, with Froggle on top
    const bobo = part().ell(23.5, 23, 7, 5.8, 'W').outline();
    crescent(bobo, 'W', 'S', 23.5, 23, 6.6, 5.4, 1.6);
    bobo.px('K', [21, 23], [26, 23], [22, 25], [23, 26], [24, 26], [25, 25]).rect(19, 25, 20, 25, 'M').rect(27, 25, 28, 25, 'M').px('S', [23, 28], [24, 28]);
    const frog = part().ell(23.5, 15.5, 4.6, 3, 'G').circ(18.5, 16.5, 1.8, 'G').circ(28.5, 16.5, 1.8, 'G').ell(20.5, 18.5, 1.6, 1, 'G').ell(26.5, 18.5, 1.6, 1, 'G');
    frog.ell(23.5, 11, 5.2, 3.8, 'G').circ(20.5, 7.5, 2.1, 'G').circ(26.5, 7.5, 2.1, 'G').px('G', [18, 10], [29, 10], [18, 12], [29, 12], [23, 6], [24, 6], [23, 5], [17, 15], [30, 15]).outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).ell(23.5, 16, 2.4, 1.6, 'Y');
    frog.rect(20, 7, 21, 8, 'K').rect(26, 7, 27, 8, 'K').px('W', [20, 7], [26, 7]).px('K', [22, 12], [23, 13], [24, 13], [25, 12]).px('M', [19, 12], [28, 12]).px('D', [19, 15], [28, 14], [22, 9], [25, 9]);
    return s.draw(shoes).draw(suit).draw(fh).draw(bobo).draw(frog);
  }],
];
