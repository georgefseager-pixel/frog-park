// Frigglies, part two: apples and Frigglies. 44 x 44. Scrumbly Island: turquoise sea, pale sand,
// jungle greens, bright red apples, and the shy little green frogs who cannot resist them.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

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

// Little wave marks of c over the cells of colour `on`, between rows y0 and y1.
const waves = (s, y0, y1, c, on, step = 5) => {
  for (let y = y0, r = 0; y <= y1; y += step, r++) for (let x = (r % 2) * 6 + 1; x < S; x += 12) {
    for (let k = 0; k < 4; k++) if (s.get(x + k, y) === on) s.set(x + k, y, c);
  }
  return s;
};

// An apple about (cx, cy), r pixels from its middle to its side: two cheeks with a dimple
// between them, a crescent of shadow, a shine, a stalk and a leaf (leaf: 1 right, -1 left,
// 0 none). carve(body) can cut into the flesh before the outline goes on.
const apple = (cx, cy, r, { c = 'R', lo = 'U', hi = 'M', leaf = 1, stalk = true, st = 'N', carve = null } = {}) => {
  const X = Math.round(cx);
  if (r < 4.5) {
    const l = part().ell(cx, cy, r, r * 0.95, c).outline(), top = Math.ceil(cy - r * 0.95);
    l.shade(c, lo).px('W', [Math.round(cx - r * 0.45), Math.round(cy - r * 0.45)]);
    if (stalk) l.px('K', [X, top - 2]);
    if (leaf) l.px('G', [X + leaf, top - 2], [X + 2 * leaf, top - 3], [X + 2 * leaf, top - 2]);
    return l;
  }
  const a = r * 0.64, o = r - a, ry = r * 0.93, dip = Math.round(cy - ry * 0.8);
  const body = part().ell(cx - o, cy, a, ry, c).ell(cx + o, cy, a, ry, c).ell(cx, cy + r * 0.1, r * 0.74, ry * 0.9, c);
  if (carve) carve(body);
  const back = part();
  if (stalk) back.line(X, dip, X - (leaf || 1), dip - Math.max(2, Math.round(r * 0.42)), st, r >= 10 ? 2 : 1);
  if (leaf) rell(back, X + leaf * (r * 0.5 + 0.5), dip - r * 0.2 - 0.5, r * 0.46, r * 0.24, -22 * leaf, 'G');
  back.outline().shade('G', 'D');
  body.outline();
  body.where((x, y) => body.get(x, y) === c && ((x - cx + r * 0.16) / (r * 0.97)) ** 2 + ((y - cy + r * 0.2) / (ry * 0.95)) ** 2 > 1, lo);
  body.arc(cx, cy, r * 0.62, ry * 0.62, 195, 250, hi, r >= 10 ? 2 : 1);
  const gx = Math.round(cx - r * 0.5), gy = Math.round(cy - r * 0.46);
  if (r >= 10) body.px(lo, [X - 3, dip], [X - 2, dip + 1], [X - 1, dip + 1], [X, dip + 1], [X + 1, dip + 1], [X + 2, dip]);
  if (r >= 10) body.rect(gx, gy, gx + 1, gy + 1, 'W').px('W', [gx - 1, gy + 2], [gx - 1, gy + 3]); else body.px('W', [gx, gy]);
  return back.draw(body);
};

export const pictures = [
  ['apple with a bite out', () => {
    const s = scene(S, S, 'B').band(0, 7, 'C');
    s.cloud(37, 6, 11, 'W');
    waves(s, 11, 29, 'C', 'B');
    s.band(31, 43, 'A').band(31, 31, 'W').px('W', [2, 32], [3, 32], [4, 32], [39, 32], [40, 32], [41, 32], [9, 30], [10, 30], [36, 30], [37, 30]);
    s.ell(23.5, 36.5, 15, 2.3, 'O').px('O', [3, 36], [6, 41], [13, 42], [36, 42], [41, 37], [29, 41], [1, 40], [40, 41]);
    const bites = [[35.5, 12, 4.8], [37.5, 19.5, 5]];
    const near = (x, y, g) => bites.some(([bx, by, br]) => Math.hypot(x - bx, y - by) <= br + g);
    const ap = apple(21.5, 20.5, 15, {
      leaf: -1,
      carve: (b) => b.where((x, y) => b.get(x, y) && near(x, y, 2.8), 'W').where((x, y) => b.get(x, y) && near(x, y, 0), '.').edge('W', 'A', 'tlbr', { against: 'R' }),
    });
    return s.draw(ap).px('W', [38, 35], [39, 36], [41, 34], [36, 38]);
  }],

  ['basket of red apples', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(36, 43, 'G').band(36, 36, 'D').px('D', [2, 39], [3, 38], [40, 40], [41, 39], [6, 42], [37, 42], [20, 42], [21, 41]);
    const handle = part().arc(21.5, 23, 15.5, 20, 180, 360, 'N', 2.6).outline();
    for (let a = 188; a < 356; a += 9) handle.px('A', [Math.round(21.5 + Math.cos((a * Math.PI) / 180) * 15.9), Math.round(23 + Math.sin((a * Math.PI) / 180) * 20.4)]);
    const pile = part();
    for (const [x, y, lf] of [[11, 18, -1], [21.5, 15.5, 1], [32, 18, 1], [16, 22, 0], [27, 22, 0]]) pile.draw(apple(x, y, 5.6, { leaf: lf }));
    const bk = part().poly([[6, 27], [37, 27], [34, 37], [9, 37]], 'A').rrect(9, 33, 34, 40, 3, 'A');
    bk.where((x, y) => bk.get(x, y) === 'A' && Math.floor((x + Math.floor((y - 27) / 3) * 3) / 3) % 2 === 0, 'O');
    bk.where((x, y) => bk.get(x, y) === 'O' && x + (40 - y) * 0.3 >= 35, 'N').where((x, y) => bk.get(x, y) === 'A' && x + (40 - y) * 0.3 >= 35, 'O');
    bk.rrect(4, 24, 39, 27, 1, 'A');
    for (let x = 6; x < 39; x += 4) bk.px('N', [x, 25], [x + 1, 26]).px('O', [x + 1, 25], [x + 2, 26]);
    bk.outline().px('W', [5, 24], [6, 24], [7, 24]);
    const stray = apple(4.5, 38.5, 3.6, { leaf: 1 });
    return s.draw(handle).draw(pile).draw(bk).draw(stray);
  }],

  ['golden apple on a pedestal', () => {
    const s = scene(S, S, 'D').circ(21.5, 11, 15.5, 'G');
    for (let k = 0; k < 12; k++) {
      if (k >= 2 && k <= 4) continue;
      const a = (k * 30 * Math.PI) / 180;
      s.line(21.5 + Math.cos(a) * 11.6, 10.5 + Math.sin(a) * 11.6, 21.5 + Math.cos(a) * 14.2, 10.5 + Math.sin(a) * 14.2, 'Y');
    }
    for (const [x, y, a, b, deg] of [[3, 31, 7, 2.6, -40], [40, 31, 7, 2.6, 40], [2, 37, 6, 2.2, 15], [41, 37, 6, 2.2, -15]]) rell(s, x, y, a, b, deg, 'G');
    s.line(0, 35, 6, 27, 'D').line(43, 35, 37, 27, 'D').rect(2, 0, 2, 7, 'G').rect(41, 0, 41, 5, 'G').px('G', [1, 3], [3, 5], [1, 7], [3, 8], [2, 8], [40, 2], [42, 4], [41, 6], [40, 6]);
    s.twinkle(3, 15, 'W').twinkle(40, 13, 'W').px('W', [7, 24], [36, 23], [39, 21], [5, 21]);
    s.band(40, 43, 'N').px('G', [1, 39], [2, 38], [2, 39], [4, 39], [39, 39], [41, 38], [41, 39], [42, 39]).px('K', [3, 42], [12, 43], [39, 42], [31, 43], [20, 43]);
    const ped = part().rect(13, 24, 30, 35, 'S').rrect(9, 20, 34, 23, 1, 'S').rect(11, 35, 32, 37, 'S').rrect(6, 38, 37, 41, 1, 'S').outline();
    ped.edge('S', 'V', 'r', { depth: 2, against: 'K' }).edge('S', 'V', 'b', { against: 'K' });
    ped.rect(13, 24, 28, 24, 'V').rect(11, 37, 30, 37, 'V').rect(15, 26, 15, 34, 'W').rect(19, 26, 19, 34, 'V').rect(23, 26, 23, 34, 'V').rect(27, 26, 27, 34, 'V');
    ped.px('W', [10, 20], [11, 20], [12, 20], [13, 20], [10, 21], [7, 38], [8, 38], [9, 38], [12, 35], [13, 35]).px('K', [31, 39], [32, 40], [33, 40], [9, 40], [10, 41], [21, 29], [22, 30], [21, 31]);
    // moss, a creeper and two orchids
    ped.px('G', [9, 23], [10, 23], [10, 24], [11, 24], [11, 25], [12, 25], [12, 26], [12, 27], [13, 28], [13, 29], [14, 30], [6, 37], [7, 37], [8, 37], [7, 36], [35, 37], [36, 37], [34, 37], [31, 30], [31, 31], [32, 32], [32, 33], [33, 34], [33, 35]);
    ped.px('P', [13, 31], [14, 32], [12, 32], [13, 33], [30, 28], [31, 27], [32, 28], [31, 29]).px('Y', [13, 32], [31, 28]);
    const gold = apple(21.5, 10.5, 9, { c: 'Y', lo: 'O', hi: 'W' });
    gold.px('W', [16, 6], [17, 6], [16, 7]);
    return s.draw(ped).draw(gold);
  }],

  ['apple on a string', () => {
    const s = scene(S, S, 'C');
    s.circ(5, 5, 4.2, 'Y').px('Y', [11, 5], [12, 5], [5, 11], [5, 12], [9, 9], [10, 10]).cloud(38, 12, 11, 'W').cloud(4, 26, 9, 'W');
    s.band(28, 32, 'B').band(33, 43, 'A').band(33, 33, 'W');
    waves(s, 30, 30, 'C', 'B');
    s.px('O', [14, 36], [20, 40], [24, 37], [41, 35], [12, 42], [18, 43], [43, 37]).ell(5, 42.5, 6, 2, 'O');
    const stick = part().line(3, 41, 29, 4, 'N', 2.4).line(15, 24, 11, 19, 'N', 1.6).outline();
    stick.edge('N', 'A', 'l', { against: 'K' }).px('K', [10, 31], [21, 15]);
    const twig = part();
    rell(twig, 9, 16.5, 2.6, 1.5, 40, 'G');
    twig.outline().px('D', [9, 17], [10, 17]);
    s.rect(30, 5, 30, 14, 'K');
    const ap = apple(30, 22.5, 8.5, { leaf: 1 });
    const peek = part().ell(31, 42.5, 8.5, 5.5, 'G').circ(27, 37.5, 2.6, 'G').circ(35, 37.5, 2.6, 'G').outline();
    peek.shade('G', 'D', { against: 'K' });
    for (const x of [27, 35]) peek.rect(x - 1, 36, x + 1, 38, 'W').rect(x, 36, x + 1, 37, 'K');
    peek.px('D', [30, 41], [32, 41]).px('M', [24, 42], [25, 42], [37, 42], [38, 42]).rect(28, 43, 34, 43, 'K');
    stick.px('K', [28, 5], [29, 5], [30, 5], [28, 6], [29, 6]);
    return s.draw(stick).draw(twig).draw(ap).draw(peek);
  }],

  ['apple slices on a leaf', () => {
    const s = scene(S, S, 'A');
    s.where((x, y) => x - y + Math.round(Math.sin(x * 0.7) * 1.4) > 28, 'W').where((x, y) => x - y + Math.round(Math.sin(x * 0.7) * 1.4) > 30, 'C');
    s.px('O', [2, 3], [9, 2], [16, 5], [3, 9], [5, 41], [12, 42], [30, 42], [38, 40], [41, 33], [24, 3], [1, 36], [42, 42], [20, 41], [26, 6]);
    // the leaf: a broad blade lying across the sand, stalk to the left
    const ax = (-8 * Math.PI) / 180, co = Math.cos(ax), si = Math.sin(ax);
    const uv = (x, y) => [(x - 22.5) * co + (y - 23.5) * si, -(x - 22.5) * si + (y - 23.5) * co];
    const at = (u, v) => [22.5 + u * co - v * si, 23.5 + u * si + v * co];
    const half = (u) => (u < 0 ? 14 * Math.sqrt(Math.max(0, 1 - (u / 19) ** 2)) : 14 * Math.max(0, 1 - (u / 20.5) ** 2) ** 0.6);
    const leaf = part().where((x, y) => { const [u, v] = uv(x, y); return u >= -19 && u <= 20.5 && Math.abs(v) <= half(u); }, 'G');
    capsule(leaf, ...at(-19, 0), ...at(-23, 0.5), 1.1, 'G');
    leaf.outline().edge('G', 'D', 'br', { against: 'K', depth: 2 });
    for (let u = -14; u <= 10; u += 6) for (const sgn of [-1, 1]) leaf.line(...at(u, 0), ...at(u + 5, sgn * (half(u + 5) - 1)), 'D');
    leaf.line(...at(-22, 0.4), ...at(19, 0), 'Y');
    // half an apple, cut side up
    const cut = apple(10, 23.5, 7, { c: 'W', lo: 'W', hi: 'W', leaf: 0, carve: (b) => b.edge('W', 'R', 'tlbr', { against: '.' }) });
    cut.edge('R', 'U', 'br', { against: 'K' }).ell(10, 24, 2.2, 3.1, 'A').px('N', [9, 23], [9, 24], [11, 23], [11, 24]).px('A', [10, 20], [10, 28]);
    // and the other half in slices, fanned out
    const slice = (cx, cy) => {
      const a = (105 * Math.PI) / 180, c2 = Math.cos(a), s2 = Math.sin(a), l = part();
      const loc = (x, y) => [(x - cx) * c2 + (y - cy) * s2, -(x - cx) * s2 + (y - cy) * c2];
      l.where((x, y) => { const [u, v] = loc(x, y); return v >= -0.6 && (u / 6.6) ** 2 + (v / 5) ** 2 <= 1; }, 'R');
      l.where((x, y) => { const [u, v] = loc(x, y); return l.get(x, y) && (u / 5.4) ** 2 + (v / 3.8) ** 2 <= 1; }, 'W');
      l.where((x, y) => { const [u, v] = loc(x, y); return l.get(x, y) === 'R' && u > 2.5; }, 'U');
      l.where((x, y) => { const [u, v] = loc(x, y); return l.get(x, y) === 'W' && (u / 2.1) ** 2 + (v / 1.6) ** 2 <= 1; }, 'A');
      return l.outline().px('N', [Math.round(cx - 1.2 * c2 - 0.9 * s2 * -1 - 1), Math.round(cy - 1.2 * s2)]);
    };
    const fan = part().draw(slice(25, 23.2)).draw(slice(31, 22.4)).draw(slice(37, 21.6));
    return s.draw(leaf).draw(cut).draw(fan);
  }],

];
