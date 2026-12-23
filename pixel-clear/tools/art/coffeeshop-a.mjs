// Coffeeshop, first half: on the menu. 36 x 36.
// A cosy coffee shop in warm lamp light: browns, cream, caramel and soft teal,
// with pops of peppermint red and white.
import { scene, layer } from './draw.mjs';

const S = 36;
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

// Corners given relative to a centre, turned by `deg` degrees (clockwise on screen) and filled.
const rpoly = (l, cx, cy, deg, pts, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.poly(pts.map(([x, y]) => [cx + x * co - y * si, cy + x * si + y * co]), c);
};

// A star with n points, r from centre to tip.
const burst = (l, cx, cy, r, n, inner, c, turn = 0) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = turn + (i * Math.PI) / n, rr = i % 2 ? r * inner : r;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return l.poly(pts, c);
};

// A biscotto: a long half-oval, flat along one side, turned by `deg` degrees.
const biscotto = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1 && v <= ry * 0.3;
  }, c);
};

// A path through the given points, t pixels thick.
const rope = (l, pts, c, t = 1) => {
  for (let i = 1; i < pts.length; i++) l.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, t);
  return l;
};

export const pictures = [
  ['chocolate chip cookies', () => {
    const s = scene(S, S, 'C');
    s.dots('W', 6, 6, { x0: 1, y0: 1 });
    const nap = part().poly([[22, 36], [36, 22], [36, 36]], 'W').outline();
    nap.stripes('R', 6, 3, { only: 'W', lean: -1 });
    const plate = part().circ(16.5, 17.5, 15, 'W').outline();
    crescent(plate, 'W', 'S', 16.5, 17.5, 14.6, 14.6, 1.5);
    plate.arc(16.5, 17.5, 11.5, 11.5, 0, 360, 'S');
    const cookie = (cx, cy, chips, face) => {
      const c = part().circ(cx, cy, 6.6, 'A').outline();
      crescent(c, 'A', 'O', cx, cy, 6.4, 6.4, 1.7);
      for (const [dx, dy, big] of chips) { c.set(Math.round(cx + dx), Math.round(cy + dy), 'N'); if (big) c.rect(Math.round(cx + dx), Math.round(cy + dy), Math.round(cx + dx) + 1, Math.round(cy + dy) + 1, 'N'); }
      if (face) c.face(Math.round(cx), Math.round(cy + 0.5), { gap: 4, eyes: 'tall', mouth: 'smile', blush: 'R' });
      return c;
    };
    s.draw(nap).draw(plate);
    s.draw(cookie(10.5, 11.5, [[-3, -3, 1], [1, -4, 0], [3, -1, 1], [-4, 1, 0], [-1, 1, 1], [2, 3, 0], [-3, 4, 0]]));
    s.draw(cookie(23, 13.5, [[-3, -3, 0], [0, -4, 1], [3, -2, 0], [-4, 0, 1], [1, 0, 1], [4, 2, 0], [-1, 4, 1]]));
    s.draw(cookie(16, 23.5, [[-4, -3, 1], [0, -5, 0], [3, -4, 1], [-5, 1, 0], [4, 0, 0], [-3, 4, 1], [3, 3, 1]], true));
    return s.px('A', [27, 23], [6, 22], [26, 26]).px('N', [28, 24], [5, 21]);
  }],

  ['matcha latte', () => {
    const s = scene(S, S, 'M');
    for (const [x, y] of [[4, 4], [15, 7], [23, 3], [3, 15], [20, 12]]) s.twinkle(x, y, 'W');
    s.px('W', [10, 2], [30, 1], [9, 10], [1, 23], [24, 9]);
    s.band(27, 35, 'N').band(27, 27, 'A');
    const whisk = part();
    whisk.rect(28, 3, 32, 9, 'A').poly([[28, 10], [32, 10], [35, 18], [35, 25], [25, 25], [25, 18]], 'A');
    whisk.px('.', [27, 25], [29, 25], [31, 25], [33, 25]).outline();
    whisk.rect(28, 10, 32, 11, 'K');
    for (const [x0, x1] of [[29, 27], [30, 29], [31, 31], [32, 33]]) whisk.line(x0, 12, x1, 19, 'N').line(x1, 19, x1, 24, 'N');
    whisk.rect(32, 4, 32, 8, 'N').px('W', [29, 4], [29, 5], [29, 6], [26, 19], [26, 20], [26, 21]);
    const bowl = part();
    bowl.where((x, y) => y >= 15 && ((x - 12) / 11) ** 2 + ((y - 15) / 12.5) ** 2 <= 1, 'W');
    bowl.ell(12, 15, 11, 3.5, 'W').rect(8, 27, 16, 28, 'W').outline();
    crescent(bowl, 'W', 'S', 12, 17, 11, 10.5, 2);
    bowl.where((x, y) => (bowl.get(x, y) === 'W' || bowl.get(x, y) === 'S') && y >= 18 && y === 21 + Math.round(Math.sin(x * 0.8) * 1.2), 'C');
    bowl.ell(12, 15, 10, 2.5, 'G').rect(5, 13, 19, 13, 'D');
    bowl.rows(8, 14, ['..WW.WW..', '.WWWWWWW.', '...WWW...']);
    s.draw(whisk).draw(bowl);
    return s.px('G', [22, 30], [26, 31], [20, 32], [29, 30], [24, 33]);
  }],

  ['stack of brownies', () => {
    const s = scene(S, S, 'A');
    s.dots('W', 7, 6, { x0: 2, y0: 2, y1: 26 });
    s.band(29, 35, 'C').band(29, 29, 'W');
    const plate = part().ell(17.5, 31.5, 16, 2.6, 'W').outline();
    plate.shade('W', 'S');
    const slab = (x0, y0, w) => {
      const b = part(), d = 4, h = 6;
      b.poly([[x0 + d, y0], [x0 + w + d, y0], [x0 + w, y0 + d], [x0, y0 + d]], 'N');
      b.rect(x0, y0 + d, x0 + w, y0 + d + h, 'N');
      b.poly([[x0 + w + 1, y0 + d], [x0 + w + d, y0 + 1], [x0 + w + d, y0 + h], [x0 + w + 1, y0 + d + h - 1]], 'U');
      b.outline();
      b.rect(x0, y0 + d, x0 + w, y0 + d, 'A').rect(x0, y0 + d + h, x0 + w, y0 + d + h, 'U');
      return b;
    };
    const b1 = slab(4, 21, 22), b2 = slab(7, 14, 21), b3 = slab(3, 7, 21);
    b1.px('K', [8, 28], [9, 28], [15, 29], [20, 27], [21, 27]).px('A', [12, 27], [23, 29], [6, 30]);
    b2.px('K', [11, 21], [12, 21], [19, 22], [24, 20], [25, 20]).px('A', [15, 20], [22, 22], [9, 23]);
    b3.px('K', [6, 14], [7, 14], [13, 15], [19, 13], [20, 13]).px('A', [10, 13], [17, 15], [22, 15]);
    b3.px('W', [9, 8], [13, 9], [17, 8], [21, 9], [11, 10], [19, 10], [24, 8], [7, 10], [15, 10]);
    const top = part().circ(15.5, 6.5, 2.6, 'R').outline();
    top.px('U', [15, 7], [17, 6], [16, 8]).px('W', [14, 5]).px('G', [19, 7], [20, 6], [21, 6], [20, 7], [21, 5], [12, 7], [11, 6], [11, 7], [10, 6]).px('K', [19, 8], [20, 8], [21, 7], [22, 6], [22, 5], [21, 4], [20, 5], [19, 6]);
    return s.draw(plate).draw(b1).draw(b2).draw(b3).draw(top);
  }],

  ['cake under a dome', () => {
    const s = scene(S, S, 'N');
    s.dots('A', 8, 7, { x0: 1, y0: 3, y1: 29 });
    s.band(31, 35, 'C').band(31, 31, 'W');
    const stand = part().rrect(2, 25, 33, 26, 1, 'W').rect(15, 27, 20, 28, 'W').ell(17.5, 30.5, 7, 1.8, 'W').outline();
    stand.shade('W', 'S');
    const dome = part().rect(5, 13, 30, 24, 'A').ell(17.5, 13, 12.5, 9, 'A').circ(17.5, 2.5, 1.6, 'W').outline();
    dome.arc(17.5, 13, 10.5, 7, 195, 250, 'W').rect(7, 14, 7, 19, 'W').px('S', [18, 3], [18, 2]);
    const cake = part().rrect(9, 14, 26, 24, 2, 'R').rect(9, 18, 26, 24, 'R').outline();
    const drip = { 10: 17, 11: 18, 12: 17, 15: 16, 16: 17, 19: 18, 20: 19, 21: 18, 24: 16, 25: 17 };
    cake.swap('R', 'W', (x, y) => y <= (drip[x] || 15)).rect(9, 21, 26, 21, 'W');
    cake.shade('R', 'U', { depth: 2, sides: 'r' }).shade('W', 'S', { sides: 'r' });
    const top = part().circ(12.5, 11.5, 1.7, 'R').circ(17.5, 10.5, 1.7, 'R').circ(22.5, 11.5, 1.7, 'R').outline();
    top.px('W', [12, 11], [17, 10], [22, 11]).px('U', [13, 12], [18, 11], [23, 12]);
    return s.draw(stand).draw(dome).draw(cake).draw(top);
  }],

  ['lemon drizzle loaf', () => {
    const s = scene(S, S, 'B');
    s.dots('C', 8, 6, { x0: 3, y0: 2, y1: 24 });
    s.band(26, 35, 'N').band(26, 26, 'A');
    const loaf = part().rrect(11, 8, 33, 25, 4, 'O').rect(11, 20, 33, 25, 'O').outline();
    const drip = { 19: 15, 20: 16, 21: 15, 24: 13, 25: 14, 28: 17, 29: 18, 30: 17, 32: 14, 33: 14 };
    loaf.where((x, y) => loaf.get(x, y) === 'O' && y <= (drip[x] || 12), 'W');
    loaf.shade('O', 'N', { depth: 1 }).px('Y', [22, 10], [26, 9], [30, 11], [21, 12], [27, 12]);
    const end = part().rect(5, 13, 17, 25, 'Y').ell(11, 13, 6.5, 5, 'Y').outline();
    end.edge('Y', 'O', 'lrb').edge('Y', 'W', 't', { depth: 2 }).px('W', [6, 14], [6, 15], [16, 14], [16, 15], [16, 16]);
    end.px('A', [9, 16], [13, 18], [10, 21], [14, 22], [8, 19], [12, 14]);
    const slice = part().rect(1, 18, 12, 29, 'Y').ell(6.5, 18, 6, 4.6, 'Y').outline();
    slice.edge('Y', 'O', 'lrb').edge('Y', 'W', 't', { depth: 2 }).px('W', [2, 19], [2, 20], [11, 19], [11, 20], [11, 21]);
    slice.px('A', [4, 21], [8, 23], [5, 26], [9, 27], [3, 24], [7, 19], [9, 20]);
    const whole = part().ell(18.5, 30.5, 4, 3, 'Y').px('Y', [14, 30], [23, 31]).outline();
    crescent(whole, 'Y', 'O', 18.5, 30.5, 3.8, 2.8, 1.2);
    whole.px('W', [16, 29], [17, 29]);
    const leaf = part();
    rell(leaf, 20.5, 26.5, 2.6, 1.4, -25, 'G');
    leaf.outline();
    const lemon = part().circ(28.5, 30, 4.6, 'Y').outline();
    lemon.circ(28.5, 30, 3.6, 'W').circ(28.5, 30, 2.8, 'Y').line(28, 27, 28, 33, 'W').line(29, 27, 29, 33, 'W').line(26, 30, 31, 30, 'W');
    return s.draw(loaf).draw(end).draw(slice).draw(leaf).draw(whole).draw(lemon);
  }],

  ['cheese toastie', () => {
    const s = scene(S, S, 'G');
    s.dots('D', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.where((x, y) => y >= 25, 'W').where((x, y) => y >= 25 && Math.floor(x / 3) % 2 === 0 && Math.floor((y - 25) / 3) % 2 === 0, 'R');
    s.where((x, y) => y >= 25 && (Math.floor(x / 3) + Math.floor((y - 25) / 3)) % 2 === 1, 'M');
    const plate = part().ell(17.5, 29, 16.5, 4.2, 'W').outline();
    plate.shade('W', 'S').arc(17.5, 28.5, 12, 2.5, 20, 160, 'S');
    const half = (dx, dy) => {
      const h = part();
      h.poly([[4 + dx, 20 + dy], [30 + dx, 20 + dy], [19 + dx, 7 + dy]], 'O').rect(4 + dx, 21 + dy, 30 + dx, 27 + dy, 'A').outline();
      h.where((x, y) => h.get(x, y) === 'O' && (x - dx + (y - dy)) % 5 === 0, 'N');
      h.rect(4 + dx, 23 + dy, 30 + dx, 24 + dy, 'Y').rect(4 + dx, 27 + dy, 30 + dx, 27 + dy, 'N').rect(4 + dx, 21 + dy, 4 + dx, 22 + dy, 'N').rect(30 + dx, 21 + dy, 30 + dx, 22 + dy, 'N').rect(4 + dx, 25 + dy, 4 + dx, 26 + dy, 'N').rect(30 + dx, 25 + dy, 30 + dx, 26 + dy, 'N');
      for (const [x, n] of [[8, 2], [9, 3], [15, 1], [21, 3], [22, 2], [26, 1]]) h.rect(x + dx, 25 + dy, x + dx, 24 + n + dy, 'Y');
      return h;
    };
    return s.draw(plate).draw(half(3, -5)).draw(half(0, 0));
  }],

  ['syrup bottles', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y % 7 === 3 || (x % 12 === (Math.floor((y + 4) / 7) % 2 ? 5 : 11)), 'W');
    s.band(31, 35, 'N').band(31, 31, 'A');
    const bottle = (x0, col, lo, level, icon) => {
      const b = part();
      b.rrect(x0, 14, x0 + 8, 30, 2, col).poly([[x0 + 1, 14], [x0 + 3, 11], [x0 + 5, 11], [x0 + 7, 14]], col).rect(x0 + 3, 9, x0 + 5, 11, col);
      b.rect(x0 + 2, 7, x0 + 6, 8, 'S').rect(x0 + 4, 4, x0 + 4, 6, 'S').rect(x0, 2, x0 + 6, 3, 'S').px('S', [x0, 4]);
      b.outline();
      b.swap(col, 'C', (x, y) => y < level).shade(col, lo, { depth: 2, sides: 'r' }).edge(col, lo, 'b');
      b.rect(x0 + 1, 15, x0 + 1, 17, 'W').rect(x0 + 1, 19, x0 + 7, 26, 'W').rect(x0 + 7, 19, x0 + 7, 26, 'S').rows(x0 + 2, 20, icon).rect(x0, 2, x0 + 5, 2, 'W');
      return b;
    };
    s.draw(bottle(2, 'O', 'N', 11, ['..O..', '.OOO.', 'OOOOO', 'OOOOO', '.OOO.']));
    s.draw(bottle(14, 'M', 'R', 14, ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..']));
    s.draw(bottle(26, 'G', 'D', 17, ['...GG', '.GGG.', 'GGGG.', 'GGG..', 'D....']));
    return s.px('M', [14, 6], [14, 7]);
  }],

  ['biscotti and espresso', () => {
    const s = scene(S, S, 'R');
    s.dots('M', 8, 7, { x0: 3, y0: 3, y1: 27 });
    s.band(29, 35, 'C').band(29, 29, 'W');
    const lean = part();
    biscotto(lean, 27.5, 17, 11, 4.4, -72, 'A');
    lean.outline();
    lean.shade('A', 'O', { depth: 1 }).swap('A', 'N', (x, y) => y <= 11 + (x % 3 === 0 ? 1 : 0)).swap('O', 'N', (x, y) => y <= 11);
    lean.px('N', [25, 23], [26, 20], [27, 17], [27, 14], [24, 26], [28, 19]).px('G', [26, 22], [27, 19], [28, 16], [25, 25], [26, 17]).px('A', [29, 8], [30, 8], [29, 9]);
    const saucer = part().ell(11.5, 30, 10.5, 2.5, 'W').outline();
    saucer.shade('W', 'S');
    const cup = part();
    cup.ell(18.5, 23, 3, 3.2, 'W').ell(18, 23, 1.2, 1.5, '.');
    cup.rect(5, 19, 17, 23, 'W').ell(11, 23, 6.5, 5, 'W').ell(11, 19, 6.5, 2.2, 'W').outline();
    cup.swap('W', 'S', (x, y) => ((x - 9.5) / 7.5) ** 2 + ((y - 21.5) / 7) ** 2 > 1);
    cup.ell(11, 19, 5.4, 1.3, 'N').px('A', [8, 19], [9, 19], [13, 19]);
    cup.face(11, 24, { gap: 4, eyes: 'tall', mouth: 'smile', blush: 'M' });
    const flat = part();
    biscotto(flat, 25.5, 32.4, 9, 3.6, -3, 'A');
    flat.outline();
    flat.shade('A', 'O', { depth: 1 }).swap('A', 'N', (x) => x >= 30).swap('O', 'N', (x) => x >= 30);
    flat.px('N', [19, 32], [23, 30], [26, 32], [21, 31]).px('G', [21, 33], [25, 31], [28, 32], [18, 31]).px('A', [31, 30], [32, 30]);
    s.draw(lean).draw(saucer).draw(cup).draw(flat);
    return s.curve([9, 15], [6, 12], [9, 9], 'W').curve([13, 14], [15, 11], [12, 8], 'W');
  }],

  ['affogato', () => {
    const s = scene(S, S, 'D');
    s.twinkle(4, 5, 'Y').twinkle(31, 21, 'Y').px('W', [12, 2], [2, 15], [33, 16], [3, 25], [15, 5]);
    s.band(30, 35, 'N').band(30, 30, 'A');
    const glass = part().poly([[6, 20], [27, 20], [25, 32], [8, 32]], 'C').ell(16.5, 20, 10.5, 2, 'C').outline();
    glass.swap('C', 'N', (x, y) => y >= 27 && y <= 30 && x >= 8 && x <= 25).swap('C', 'A', (x, y) => y >= 25 && y <= 26 && x >= 8 && x <= 25).swap('C', 'W', (x, y) => y >= 31);
    const scoop = part().circ(16.5, 16, 7, 'W');
    for (const x of [10.5, 13.5, 16.5, 19.5, 22.5]) scoop.circ(x, 22.5, 2, 'W');
    scoop.outline();
    crescent(scoop, 'W', 'A', 16.5, 16, 6.8, 6.8, 1.8);
    const dr = { 10: 0, 11: 1, 12: 2, 13: 5, 14: 2, 15: 1, 16: 1, 17: 2, 18: 1, 19: 2, 20: 5, 21: 7, 22: 4, 23: 2 };
    scoop.where((x, y) => (scoop.get(x, y) === 'W' || scoop.get(x, y) === 'A') && y <= 11 + (dr[x] || 0), 'N');
    scoop.px('A', [13, 11], [14, 10], [15, 10]).px('W', [12, 17], [12, 18], [13, 16]);
    // a little cup of espresso, tipped up
    const cup = part();
    cup.ell(31, 3.5, 2.6, 2.6, 'W').ell(31, 3.5, 1, 1, '.');
    rpoly(cup, 27, 6, -50, [[-4.5, -3], [4.5, -3], [4, 1], [2, 4], [-2, 4], [-4, 1]], 'W');
    cup.outline();
    cup.shade('W', 'S').line(22, 7, 27, 1, 'N').line(23, 7, 27, 2, 'R');
    s.draw(glass).draw(scoop);
    s.arc(16.5, 20, 10.5, 2, 0, 180, 'K').rect(9, 23, 9, 25, 'W').rect(9, 27, 9, 28, 'A').px('N', [13, 24], [21, 24], [22, 24]);
    s.draw(cup).rect(20, 8, 21, 10, 'N').px('N', [21, 7]);
    return s;
  }],

  ['fruit smoothie', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor((Math.atan2(y - 20, x - 17.5) / (2 * Math.PI) + 1) * 36) % 3 === 0, 'W');
    s.band(31, 35, 'C').band(31, 31, 'W');
    const straw = part().line(16, 13, 21, 0, 'R', 3).outline();
    straw.swap('R', 'W', (x, y) => (y + 1) % 4 < 2);
    const jar = part();
    jar.ell(27, 20.5, 4.6, 6, 'W').ell(26.5, 20.5, 2.2, 3.4, '.');
    jar.rrect(7, 12, 25, 30, 4, 'M').rect(9, 8, 23, 12, 'W').outline();
    jar.rect(9, 9, 23, 9, 'S').rect(9, 11, 23, 11, 'S').rect(8, 13, 24, 13, 'W');
    jar.shade('M', 'R', { depth: 2 }).shade('W', 'S');
    jar.rect(9, 16, 9, 22, 'W').px('W', [10, 15], [9, 25], [13, 14], [14, 14], [19, 14], [20, 14], [21, 14], [16, 15]);
    jar.face(15.5, 22, { gap: 5, eyes: 'tall', mouth: 'smile', blush: 'R' });
    const berry = part().heart(7.5, 4, 7, 'R').outline();
    berry.px('W', [6, 6], [9, 6], [7, 8], [5, 5]).px('G', [6, 3], [7, 3], [8, 3], [9, 3], [7, 2], [8, 2]);
    const bits = part().circ(4.5, 30.5, 1.8, 'B').circ(8.5, 32, 1.8, 'B').outline();
    bits.px('W', [4, 30], [8, 31]).px('V', [5, 32], [6, 31], [5, 31], [9, 33], [10, 32], [9, 32]);
    const orange = part().where((x, y) => y <= 33 && ((x - 29) / 5) ** 2 + ((y - 33) / 5) ** 2 <= 1, 'O').outline();
    orange.where((x, y) => y <= 33 && ((x - 29) / 3.6) ** 2 + ((y - 33) / 3.6) ** 2 <= 1, 'Y').line(29, 30, 29, 33, 'O').line(26, 31, 29, 33, 'O').line(32, 31, 29, 33, 'O');
    return s.draw(straw).draw(jar).draw(berry).draw(bits).draw(orange);
  }],

  ['chai latte', () => {
    const s = scene(S, S, 'V');
    // soft lights in the evening window
    s.circ(31.5, 14.5, 2.5, 'B').circ(2, 4, 1.5, 'B').circ(33.5, 4.5, 1.5, 'B').circ(1.5, 17.5, 2, 'B').circ(15, 1, 1.5, 'B');
    s.px('Y', [30, 9], [1, 11], [33, 21], [27, 1], [2, 23], [18, 5], [4, 9], [34, 10], [24, 14]);
    s.band(27, 35, 'A').band(27, 27, 'W').band(34, 35, 'N');
    const saucer = part().ell(13.5, 28.5, 13, 2.5, 'W').outline();
    saucer.shade('W', 'S').rect(4, 27, 23, 27, 'R');
    const mug = part();
    mug.ell(24.5, 18, 4.6, 5.2, 'W').ell(24, 18, 2.2, 2.8, '.');
    mug.rect(5, 11, 22, 21, 'W').ell(13.5, 21, 9, 6, 'W').ell(13.5, 11, 9, 3.5, 'W').outline();
    mug.where((x, y) => mug.get(x, y) === 'W' && x <= 22 && (y === 16 || y === 17 || y === 19), 'R');
    mug.swap('W', 'S', (x, y) => x <= 22 && ((x - 11.5) / 10.5) ** 2 + ((y - 16) / 10.5) ** 2 > 1);
    mug.swap('R', 'U', (x) => x >= 19);
    mug.swap('W', 'S', (x, y) => x >= 28 || (x >= 24 && y >= 22));
    mug.ell(13.5, 11, 8, 2.6, 'W').ell(13.5, 11.5, 7, 1.9, 'A');
    mug.px('N', [9, 11], [11, 12], [13, 11], [15, 12], [17, 11]).px('W', [10, 12], [12, 11], [14, 12], [16, 12]);
    const sticks = part();
    capsule(sticks, 17.5, 10.5, 22, 2, 1.3, 'N');
    capsule(sticks, 20, 11.5, 28.5, 4.5, 1.3, 'N');
    sticks.outline();
    sticks.line(17, 10, 21, 2, 'A').line(19, 11, 27, 4, 'A').px('K', [22, 2], [28, 5]).px('W', [16, 12], [17, 12], [19, 12], [20, 12], [21, 12]);
    const anise = part();
    burst(anise, 28.5, 28.5, 6, 8, 0.45, 'N', Math.PI / 8);
    anise.outline();
    for (let k = 0; k < 8; k++) {
      const a = ((k * 45 + 22.5) * Math.PI) / 180;
      anise.set(Math.round(28.5 + Math.cos(a) * 3.2), Math.round(28.5 + Math.sin(a) * 3.2), 'O');
    }
    anise.rect(28, 28, 29, 29, 'K');
    s.draw(saucer).draw(mug).draw(sticks).draw(anise);
    return s.curve([8, 7], [5, 5], [8, 2], 'W').curve([12, 6], [14, 4], [11, 1], 'W');
  }],

  ['loyalty card', () => {
    const s = scene(S, S, 'S');
    s.line(0, 6, 8, 0, 'W').line(27, 35, 35, 28, 'W').line(28, 0, 35, 5, 'W').line(0, 30, 3, 35, 'W').px('W', [5, 3], [31, 31], [33, 1]);
    const card = part().rrect(2, 7, 25, 33, 1, 'W').outline();
    card.rect(2, 8, 25, 11, 'C').px('W', [4, 9], [8, 10], [12, 9], [16, 10], [20, 9], [24, 10]);
    const CUP = ['RRRR..', 'RRRRRR', 'RRRR.R', 'RRRRR.', '.RR...'], RING = ['.AAAA.', 'A....A', 'A....A', 'A....A', '.AAAA.'];
    const at = (r, c) => [3 + c * 8, 14 + r * 7];
    for (const [r, c] of [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]) card.rows(...at(r, c), CUP);
    for (const [r, c] of [[2, 0], [2, 1]]) card.rows(...at(r, c), RING);
    card.rows(...at(2, 2), ['..YY..', 'YYYYYY', '.YYYY.', '.YYYY.', '.Y..Y.']).px('O', [21, 31], [22, 31], [20, 32], [23, 32], [22, 30], [23, 29], [24, 29]);
    const st = part().circ(31.7, 7.9, 3.6, 'N');
    rpoly(st, 25, 19, 31, [[-1.5, -11], [1.5, -11], [1.5, -4.5], [-1.5, -4.5]], 'N');
    rpoly(st, 25, 19, 31, [[-4.5, -4.5], [4.5, -4.5], [4.5, -1.5], [-4.5, -1.5]], 'N');
    rpoly(st, 25, 19, 31, [[-4.5, -1.5], [4.5, -1.5], [4.5, 0.5], [-4.5, 0.5]], 'R');
    st.outline();
    st.px('A', [29, 6], [30, 5], [29, 7], [27, 13], [26, 14]).px('W', [30, 6]);
    const beans = part();
    rell(beans, 30, 28.5, 2.7, 1.9, -30, 'N');
    rell(beans, 31, 33, 2.5, 1.8, 25, 'N');
    beans.outline().line(28, 29, 32, 28, 'K').line(29, 33, 33, 33, 'K').px('A', [29, 27], [30, 32]);
    return s.draw(card).draw(st).draw(beans);
  }],

  ['granola pot', () => {
    const s = scene(S, S, 'P');
    s.dots('W', 7, 6, { x0: 2, y0: 2, y1: 27 });
    s.band(30, 35, 'A').band(30, 30, 'W');
    const spoon = part();
    capsule(spoon, 24, 11, 32, 2, 0.9, 'S');
    spoon.outline().px('W', [30, 4], [31, 3]);
    const heap = part().ell(16.5, 11.5, 8.5, 4.5, 'A').outline();
    heap.px('N', [10, 11], [14, 9], [19, 10], [23, 11], [12, 9], [21, 9]).px('W', [13, 11], [17, 10], [22, 10]);
    const pot = part().poly([[7, 12], [26, 12], [24, 31], [9, 31]], 'W').outline();
    pot.swap('W', 'A', (x, y) => y <= 16 + (x % 5 === 2 ? 1 : 0)).swap('W', 'R', (x, y) => y >= 27 - (x % 4 === 1 ? 1 : 0));
    pot.shade('W', 'S', { depth: 2, sides: 'r' }).edge('A', 'N', 'r', { against: 'K' }).edge('R', 'U', 'rb', { against: 'K' });
    pot.px('N', [9, 14], [12, 15], [15, 13], [18, 15], [21, 14], [24, 15], [11, 13], [23, 13], [14, 16], [20, 16]).px('W', [13, 14], [19, 13], [16, 15]);
    pot.px('U', [11, 29], [15, 28], [19, 29], [13, 30], [21, 30]).rect(9, 13, 9, 15, 'W').px('W', [10, 28], [10, 29]);
    const fruit = part().circ(11, 7, 2.2, 'B').circ(21, 7, 2.2, 'B').circ(16, 5.5, 2.8, 'R').heart(12.5, 19, 5, 'R').circ(19.5, 23.5, 1.8, 'B').circ(4.5, 32, 2, 'B').circ(30, 32, 2.4, 'R').outline();
    fruit.px('V', [12, 8], [12, 9], [22, 8], [22, 9], [20, 24], [21, 24], [5, 33], [6, 33]).px('W', [10, 6], [20, 6], [12, 21], [13, 21], [19, 23], [4, 31], [15, 4], [29, 31]);
    fruit.px('U', [16, 6], [18, 5], [17, 7], [15, 7], [30, 33], [32, 32], [31, 34]);
    fruit.px('G', [18, 2], [19, 2], [19, 1], [20, 1], [20, 2], [21, 1]);
    return s.draw(spoon).draw(heap).draw(pot).draw(fruit);
  }],

  ['pour-over', () => {
    const s = scene(S, S, 'O');
    s.band(31, 35, 'N').band(31, 31, 'A');
    const jug = part().rect(5, 21, 13, 23, 'W').rrect(2, 23, 16, 30, 3, 'W').outline();
    jug.swap('W', 'N', (x, y) => y >= 27 && x <= 16).swap('W', 'A', (x, y) => y === 26 && x <= 16).rect(9, 21, 9, 25, 'N').shade('W', 'S').px('W', [4, 27], [4, 28]);
    const drip = part().poly([[2, 11], [16, 11], [17, 13], [11, 19], [7, 19], [1, 13]], 'W').rect(3, 20, 15, 20, 'W').outline();
    drip.rect(2, 11, 16, 12, 'A').ell(9, 12.5, 6, 1, 'N').px('A', [7, 12], [11, 13]);
    drip.line(4, 15, 7, 19, 'S').line(14, 15, 11, 19, 'S').line(9, 15, 9, 19, 'S').shade('W', 'S');
    const kettle = part().poly([[23, 6], [30, 6], [32, 17], [21, 17]], 'C').rect(23, 4, 30, 5, 'C').outline();
    kettle.shade('C', 'B', { depth: 2 }).rect(22, 5, 31, 5, 'K').px('W', [24, 8], [24, 9], [25, 8], [24, 3]);
    const spout = part();
    rope(spout, [[21, 15.5], [19.5, 15.5], [19.5, 9], [18.5, 7], [16.5, 6], [14.5, 7], [14, 8.5]], 'C', 2);
    spout.outline();
    const handle = part().arc(31.5, 11, 3, 4.5, -90, 90, 'N', 2).outline();
    const knob = part().circ(26.5, 2, 1.2, 'N').outline();
    const cup = part().ell(32.5, 25.5, 2.4, 2.4, 'W').ell(32.5, 25.5, 0.9, 0.9, '.').rect(24, 22, 31, 25, 'W').ell(27.5, 25, 3.5, 4.5, 'W').outline();
    cup.rect(24, 24, 31, 24, 'R').shade('W', 'S').rect(25, 22, 30, 22, 'N');
    s.draw(jug).draw(drip).draw(handle).draw(kettle).draw(knob).draw(spout).draw(cup);
    s.rect(14, 10, 14, 11, 'W');
    return s.curve([5, 8], [3, 6], [6, 3], 'W').curve([9, 8], [11, 6], [9, 2], 'W');
  }],

  ['tip jar', () => {
    const s = scene(S, S, 'U');
    s.twinkle(4, 5, 'W').twinkle(31, 9, 'W').px('W', [2, 14], [33, 20], [29, 3], [3, 24], [12, 1]);
    s.band(31, 35, 'N').band(31, 31, 'A');
    const note = part();
    rpoly(note, 12, 7, 18, [[-2.6, -5.5], [2.6, -5.5], [2.6, 5.5], [-2.6, 5.5]], 'G');
    note.outline().px('W', [12, 5], [12, 6], [11, 6], [11, 5]).px('Y', [13, 3], [10, 8]);
    const jar = part().rrect(6, 13, 27, 31, 5, 'C').rect(9, 10, 24, 13, 'C').rect(8, 9, 25, 10, 'S').outline();
    jar.swap('C', 'Y', (x, y) => y >= 19);
    const coins = [[9.5, 18.5], [14, 17.5], [19, 18], [24, 18.5], [11, 23], [17, 22.5], [23, 23], [8.5, 27.5], [14, 27], [20, 27.5], [25, 27], [11.5, 31], [17.5, 31.5], [23, 31]];
    const marks = part();
    for (const [cx, cy] of coins) {
      jar.where((x, y) => jar.get(x, y) === 'C' && (x - cx) ** 2 + (y - cy) ** 2 <= 6.8, 'Y');
      marks.arc(cx, cy, 2.6, 2.6, -30, 150, 'O');
    }
    jar.where((x, y) => jar.get(x, y) === 'Y' && marks.get(x, y) === 'O', 'O');
    for (const [cx, cy] of coins) if (jar.get(Math.round(cx - 1), Math.round(cy - 1)) === 'Y') jar.set(Math.round(cx - 1), Math.round(cy - 1), 'W');
    jar.rect(8, 14, 8, 16, 'W').rect(9, 12, 24, 12, 'N');
    const tag = part().rrect(18, 14, 26, 23, 1, 'W').outline();
    tag.rows(20, 17, ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..']).px('K', [22, 15]).rect(26, 15, 26, 22, 'S');
    const coin = part().circ(20.5, 4, 2.7, 'Y').outline();
    coin.arc(20.5, 4, 2.7, 2.7, -30, 150, 'O').px('W', [19, 3], [20, 2]);
    s.draw(note).draw(jar).draw(tag).draw(coin);
    return s.line(22, 12, 22, 14, 'N').px('W', [24, 1], [17, 0], [25, 6]);
  }],
];
