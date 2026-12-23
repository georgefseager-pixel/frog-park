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
      return l.outline().px('N', [Math.round(cx - 1), Math.round(cy - 1)], [Math.round(cx - 1.4), Math.round(cy + 1)]);
    };
    const fan = part().draw(slice(25, 23.2)).draw(slice(31, 22.4)).draw(slice(37, 21.6));
    return s.draw(leaf).draw(cut).draw(fan);
  }],

  ['eyes in the long grass', () => {
    const s = scene(S, S, 'O').band(0, 4, 'P').band(5, 9, 'M').band(17, 43, 'Y');
    s.rect(3, 7, 10, 7, 'P').rect(28, 2, 37, 2, 'M').rect(2, 13, 9, 13, 'M').rect(18, 11, 23, 11, 'Y').rect(36, 7, 42, 7, 'O');
    s.circ(34.5, 15.5, 5.6, 'Y').circ(34.5, 15.5, 3.2, 'W');
    const blade = (l, x, top, w, lean, c) => l.poly([[x - w / 2, 44], [x + w / 2, 44], [x + w / 2 + lean * 0.4, top + 6], [x + lean, top], [x - w / 2 + lean * 0.4, top + 6]], c);
    // the grass behind: a dark ragged wall
    const back = part().rect(0, 29, 43, 43, 'D');
    for (const [x, top, lean] of [[1, 17, 2], [5, 13, -2], [9, 19, 3], [13, 15, 1], [17, 21, -2], [22, 18, 2], [26, 21, -1], [30, 16, -3], [34, 20, 2], [38, 13, 2], [42, 18, -2]]) blade(back, x, top, 6, lean, 'D');
    // somebody is in there
    const frog = part().ell(21.5, 32, 12, 8, 'G').circ(15, 24.5, 5.2, 'G').circ(28, 24.5, 5.2, 'G').outline();
    frog.shade('G', 'D', { against: 'K', depth: 2 });
    for (const x of [15, 28]) frog.circ(x, 24.5, 3.6, 'W').circ(x - 0.5, 25, 2.5, 'K').px('W', [x - 2, 24], [x - 1, 23]);
    frog.px('D', [20, 31], [23, 31]).px('Y', [10, 29], [11, 28]);
    // the grass in front, blade by blade
    const front = part();
    for (const [x, top, lean, w] of [[2, 21, 2, 5], [10, 27, -2, 5], [18, 31, 1, 5], [26, 32, -1, 5], [34, 26, 2, 5], [42, 20, -2, 5], [6, 29, -2, 5], [14, 32, 2, 5], [22, 34, -1, 5], [30, 33, 2, 5], [38, 28, -2, 5], [-1, 31, 1, 5], [45, 30, -2, 5]]) {
      front.draw(bit((l) => blade(l, x, top, w, lean, 'G').outline().edge('G', 'D', 'r', { against: 'K' })));
    }
    const ap = apple(10.5, 37.5, 5.4, { leaf: 1, st: 'D' });
    return s.draw(back).draw(frog).draw(front).draw(ap);
  }],

  ['eggs in a nest of ferns', () => {
    const s = scene(S, S, 'U');
    // a fern frond from (x0, y0) to (x1, y1): a rib with a comb of leaflets either side
    const frond = (l, x0, y0, x1, y1, w, bend = 0) => {
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, rib = [];
      for (let t = 0; t <= L; t += 0.5) {
        const f = t / L, k = bend * Math.sin(f * Math.PI), px = x0 + ux * t + nx * k, py = y0 + uy * t + ny * k;
        const full = (w * Math.min(1, f * 4) * (1 - f) ** 0.6 + 0.5) * (Math.floor(t) % 3 === 2 ? 0.3 : 1);
        l.line(px - nx * full, py - ny * full, px + nx * full, py + ny * full, 'G');
        rib.push([px, py]);
      }
      return rib;
    };
    const ferns = part(), ribs = [];
    for (const [x, y, w, bend] of [[0, 20, 5, 3], [2, 6, 5, -2], [13, 0, 5, 2], [21.5, -3, 5, 0], [30, 0, 5, -2], [41, 6, 5, 2], [43, 20, 5, -3], [1, 34, 4.5, 3], [42, 34, 4.5, -3]]) ribs.push(frond(ferns, 21.5, 28, x, y, w, bend));
    for (const r of ribs) ferns.stroke(r, 'D');
    // the nest: a mound of earth and twigs
    const nest = part().ell(21.5, 33.5, 17, 7.5, 'N').outline();
    nest.shade('N', 'K').px('A', [8, 32], [9, 33], [10, 33], [14, 37], [15, 38], [16, 38], [27, 38], [28, 38], [29, 37], [33, 33], [34, 33], [35, 32], [21, 39], [22, 39]).px('K', [11, 35], [12, 36], [31, 36], [32, 35], [19, 37], [24, 37]);
    // one egg: white with green freckles
    const egg = (cx, cy, spots) => {
      const l = part().ell(cx, cy + 0.8, 5.2, 5.8, 'W').ell(cx, cy - 1.2, 4.3, 5.4, 'W').outline();
      l.where((x, y) => l.get(x, y) === 'W' && ((x - cx + 1.2) / 5) ** 2 + ((y - cy + 1) / 6) ** 2 > 1, 'S');
      for (const [dx, dy] of spots) if (l.get(Math.round(cx) + dx, Math.round(cy) + dy) !== 'K') l.px('G', [Math.round(cx) + dx, Math.round(cy) + dy]);
      return l;
    };
    const A = [[-2, -4], [-1, -4], [1, -2], [2, -2], [2, -1], [-3, 0], [-3, 1], [0, 2], [1, 2], [-1, -1], [3, 3]];
    const B = [[0, -5], [1, -4], [-3, -2], [-2, -2], [2, 0], [2, 1], [3, 1], [-1, 2], [-1, 3], [0, -1], [-3, 3]];
    const eggs = part().draw(egg(15, 19, A)).draw(egg(28, 19, B)).draw(egg(9.5, 27, B)).draw(egg(33.5, 27, A));
    // the middle one is hatching
    const baby = part().rows(17, 20, ['.GG...GG.', 'GKGGGGGKG', 'GKGGGGGKG', 'GGGGGGGGG', 'GGGKKKGGG', '.GGGGGGG.']).outline();
    baby.px('M', [17, 23], [25, 23]);
    for (const [x, y] of [[4, 14], [39, 15], [21, 5]]) s.px('M', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    const cap = part().rows(19, 17, ['.WWW.', 'WWGWW', 'W.W.W']).outline();
    const shell = part().where((x, y) => ((x - 21.5) / 5.4) ** 2 + ((y - 27.5) / 6) ** 2 <= 1 && y >= 26 + (((x + 1) % 4 < 2) ? 0 : 1), 'W').outline();
    shell.where((x, y) => shell.get(x, y) === 'W' && ((x - 20.3) / 5) ** 2 + ((y - 26.5) / 6) ** 2 > 1, 'S').px('G', [19, 29], [20, 29], [23, 30], [24, 30], [24, 31], [18, 31], [21, 32]);
    // two fronds curl over the front
    const over = part(), r1 = frond(over, 15, 43, 0, 37, 3.6, -2), r2 = frond(over, 28, 43, 43, 37, 3.6, 2);
    over.outline().stroke(r1, 'D').stroke(r2, 'D');
    s.px('Y', [5, 2], [38, 3], [3, 27], [40, 28], [10, 9], [33, 10]).px('N', [1, 12], [42, 12], [6, 42], [37, 42], [1, 42], [42, 43]);
    return s.draw(ferns).draw(nest).draw(eggs).draw(baby).draw(cap).draw(shell).draw(over);
  }],

  ['field notebook', () => {
    const s = scene(S, S, 'N');
    for (const y of [10, 21, 32, 43]) s.rect(0, y, S - 1, y, 'K');
    for (const [x, y, n] of [[2, 3, 6], [30, 6, 8], [14, 1, 5], [1, 15, 4], [38, 17, 5], [0, 26, 3], [40, 27, 3], [4, 38, 7], [28, 41, 5], [38, 36, 5]]) s.rect(x, y, x + n, y, 'A');
    s.px('K', [1, 5], [42, 5], [1, 38], [42, 38]).px('S', [1, 4], [42, 4], [1, 37], [42, 37]);
    // the notebook, open flat
    const nb = part().rrect(3, 4, 40, 34, 1, 'B').outline();
    nb.edge('B', 'V', 'br', { against: 'K' });
    nb.rect(5, 5, 20, 32, 'W').rect(23, 5, 38, 32, 'W').rect(21, 5, 22, 32, 'S').rect(5, 32, 20, 32, 'S').rect(23, 32, 38, 32, 'S').rect(20, 6, 20, 31, 'S');
    for (let y = 7; y <= 31; y += 4) nb.px('K', [21, y], [22, y]).px('W', [21, y + 1], [22, y + 1]);
    // left page: a Friggly, drawn from life, and what it likes
    const sketch = part().rows(7, 8, ['.GG....GG.', 'GWKG..GWKG', 'GGGGGGGGGG', 'GGGGGGGGGG', 'GGKGGGGKGG', '.GGKKKKGG.', '..GGGGGG..']).outline();
    sketch.px('D', [15, 13], [16, 12], [16, 11], [14, 14]);
    const want = part().rows(7, 23, ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']).rows(15, 23, ['.RRR.', 'RRRRR', 'RRRRR', 'RRRRR', '.RRR.']).swap('R', 'M', (x) => x < 14).outline();
    want.px('W', [8, 24], [16, 24]).px('K', [17, 21]).px('G', [18, 21], [19, 20]);
    nb.rect(7, 19, 18, 19, 'S').px('S', [6, 20], [19, 20]);
    // right page: the whole frog, a pressed leaf and some pencil shading
    const whole = part().rows(26, 8, ['.GG.GG.', 'GKGGGKG', 'GGGGGGG', '.GGGGG.', 'GGGGGGG', 'GGGGGGG', 'GG.G.GG']).outline();
    const pressed = part();
    rell(pressed, 31.5, 25.5, 4.6, 2.6, -35, 'G');
    pressed.outline().line(28, 28, 35, 23, 'D').rect(26, 27, 28, 29, 'A').rect(34, 21, 36, 23, 'A');
    for (const y of [19, 21]) nb.rect(25, y, 31 - (y - 19), y, 'S');
    nb.px('S', [34, 9], [35, 9], [36, 10], [34, 11], [35, 12], [36, 12], [34, 14], [35, 14], [36, 15], [34, 16], [35, 17]);
    // the pencil
    const pen = part();
    capsule(pen, 22, 40.6, 37, 35.4, 1.5, 'Y');
    capsule(pen, 37.5, 35.2, 39, 34.7, 1.5, 'S');
    capsule(pen, 40, 34.3, 41.5, 33.8, 1.5, 'M');
    pen.poly([[22, 39], [22, 42], [18, 42.2]], 'A').outline();
    pen.px('K', [18, 42], [19, 42]).edge('Y', 'O', 'b', { against: 'K' }).px('R', [41, 35], [42, 35], [40, 36]);
    return s.draw(nb).draw(sketch).draw(want).draw(whole).draw(pressed).draw(pen);
  }],

  ['satchel of apples', () => {
    const s = scene(S, S, 'P');
    s.rect(2, 4, 12, 5, 'M').rect(5, 6, 9, 6, 'M').rect(29, 8, 41, 9, 'M').rect(33, 7, 38, 7, 'M').circ(37, 24, 5.5, 'Y');
    s.band(26, 31, 'B').band(32, 43, 'A').band(32, 32, 'W').rect(33, 28, 41, 28, 'Y').rect(35, 30, 39, 30, 'Y');
    s.px('O', [2, 36], [9, 42], [16, 41], [30, 42], [41, 40], [38, 35], [4, 40], [24, 42]);
    // the strap, flopped on the sand either side
    const strap = part().curve([7, 24], [-2, 27], [4, 41], 'N', 2.2).curve([36, 24], [45, 28], [39, 41], 'N', 2.2).outline();
    strap.px('A', [2, 30], [2, 33], [3, 36], [41, 31], [41, 34], [40, 37]);
    const pile = part();
    for (const [x, y, lf] of [[12, 16, -1], [21.5, 13.5, 1], [31, 16, 1], [16.5, 19.5, 0], [26.5, 19.5, 0]]) pile.draw(apple(x, y, 5.5, { leaf: lf }));
    const bag = part().rrect(6, 22, 37, 40, 4, 'N').outline();
    bag.edge('N', 'U', 'br', { against: 'K', depth: 2 }).rect(7, 22, 36, 23, 'U');
    for (let x = 8; x <= 35; x += 3) bag.px('A', [x, 25]);
    for (let y = 27; y <= 36; y += 3) bag.px('A', [8, y]);
    // the notebook and a pencil in the front pocket
    const book = part().rect(12, 22, 20, 32, 'B').rect(21, 23, 21, 32, 'W').rect(24, 21, 24, 31, 'Y').outline();
    book.edge('B', 'V', 'b', { against: 'K' }).rect(14, 24, 18, 26, 'W').px('M', [24, 21], [24, 22]).px('S', [21, 31], [21, 32]);
    const pocket = part().rrect(10, 29, 27, 38, 2, 'O').outline();
    pocket.shade('O', 'N').rect(10, 29, 27, 30, 'N').rect(17, 31, 20, 33, 'Y').px('K', [18, 32], [19, 32]).rect(18, 29, 19, 30, 'A');
    const tag = part().rrect(30, 28, 34, 34, 1, 'A').outline();
    tag.px('K', [32, 29]).px('G', [31, 31], [32, 31], [33, 31], [31, 32], [32, 32], [33, 32], [32, 33]).rect(32, 24, 32, 27, 'K');
    const stray = apple(39, 39, 3.6, { leaf: -1 });
    return s.draw(strap).draw(pile).draw(bag).draw(book).draw(pocket).draw(tag).draw(stray);
  }],

  ['backpack and pith helmet', () => {
    const s = scene(S, S, 'G');
    for (const [x, y, a, b, deg] of [[36, 6, 9, 3.6, -35], [40, 18, 8, 3.2, 40], [2, 22, 6, 2.6, 60], [33, 16, 5, 2, 10], [1, 4, 5, 2.4, 30], [30, 1, 6, 2.2, -5]]) rell(s, x, y, a, b, deg, 'D');
    s.line(29, 11, 43, 1, 'G').line(34, 13, 43, 22, 'G');
    s.band(36, 43, 'A').band(36, 36, 'O').px('O', [2, 40], [9, 42], [20, 42], [30, 42], [41, 41], [14, 40]);
    // the bedroll on top
    const roll = part().rrect(4, 2, 28, 10, 4, 'R').outline();
    roll.shade('R', 'U', { depth: 2 }).rect(9, 3, 10, 9, 'N').rect(20, 3, 21, 9, 'N').ell(26, 6, 2.2, 3.2, 'M').px('U', [26, 5], [26, 6], [27, 7], [25, 7]).px('W', [6, 3], [7, 3], [13, 3], [14, 3]);
    // the pack
    const pack = part().rrect(3, 11, 29, 39, 5, 'O').outline();
    pack.edge('O', 'N', 'br', { against: 'K', depth: 2 }).arc(16, 13, 13, 9, 8, 172, 'N').px('Y', [5, 15], [5, 16], [6, 14], [6, 13]);
    pack.rect(9, 11, 10, 26, 'N').rect(21, 11, 22, 26, 'N').rect(8, 24, 11, 27, 'Y').rect(20, 24, 23, 27, 'Y').px('K', [9, 25], [10, 25], [9, 26], [10, 26], [21, 25], [22, 25], [21, 26], [22, 26]);
    const pocket = part().rrect(8, 29, 24, 37, 2, 'A').outline();
    pocket.shade('A', 'O').rect(8, 29, 24, 31, 'N').px('Y', [16, 32], [16, 33], [15, 32], [15, 33]).px('K', [15, 34], [16, 34]);
    // a tin mug on a strap
    const mug = part().rect(1, 27, 4, 31, 'S').outline();
    mug.px('W', [1, 27], [1, 28]).px('K', [2, 24], [2, 25]);
    // the helmet, set down on the sand
    const helm = part().ell(33, 37, 10, 2.8, 'W').where((x, y) => y <= 36 && ((x - 33) / 7.6) ** 2 + ((y - 36) / 10.5) ** 2 <= 1, 'W').rect(32, 24, 34, 25, 'W').outline();
    helm.where((x, y) => helm.get(x, y) === 'W' && y <= 34 && ((x - 31.5) / 7) ** 2 + ((y - 35) / 10) ** 2 > 1, 'A');
    helm.where((x, y) => helm.get(x, y) !== null && helm.get(x, y) !== 'K' && y >= 32 && y <= 34 && Math.abs(x - 33) <= 7.4, 'N').px('Y', [32, 32], [33, 32], [34, 32], [32, 33], [33, 33], [34, 33], [33, 34]);
    helm.rect(33, 27, 33, 30, 'A').edge('W', 'A', 'b', { against: 'K' }).px('S', [26, 39], [27, 39], [38, 39], [39, 39], [40, 38]);
    s.ell(18, 40.5, 16, 1.6, 'O');
    return s.draw(roll).draw(mug).draw(pack).draw(pocket).draw(helm);
  }],
];
