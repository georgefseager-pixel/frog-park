// Frobbit, first half: "Hop to it!" Carrots and good things to nibble. 36 x 36.
// Joined with frobbit-b.mjs by frobbit.mjs. Frobbit himself is in none of these fifteen.
import { scene, layer } from './draw.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A carrot's root: fat and round at the shoulder (x0, y0), narrowing to the tip (x1, y1). r is half the width at the top.
const root = (l, x0, y0, x1, y1, r, c = 'O', bulge = 1.7) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r * (1 - 0.88 * t ** bulge);
}, c);

// A feathery carrot leaf along the curve a, b, c: pairs of leaflets, wide in the middle and small at the tip.
const frond = (l, a, b, c, w, n, col = 'G') => {
  for (let i = 0; i <= n; i++) {
    const t = i / n, v = 1 - t;
    const x = v * v * a[0] + 2 * v * t * b[0] + t * t * c[0], y = v * v * a[1] + 2 * v * t * b[1] + t * t * c[1];
    let nx = -(v * (b[1] - a[1]) + t * (c[1] - b[1])), ny = v * (b[0] - a[0]) + t * (c[0] - b[0]);
    const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
    const o = w * (i === n ? 0 : Math.sin(Math.PI * (0.25 + 0.65 * t)));
    for (const s of [-1, 1]) l.line(x, y, x + s * nx * o + ny * o * 0.4, y + s * ny * o - nx * o * 0.4, col, 1.6);
  }
  return l.curve(a, b, c, col, 1.6);
};

// A shape with a wavy edge: n waves, amp deep.
const frill = (l, cx, cy, r, n, amp, c, phase = 0, squash = 1) => l.where((x, y) => {
  const dx = x - cx, dy = (y - cy) / squash;
  return Math.hypot(dx, dy) <= r + amp * Math.sin(n * Math.atan2(dy, dx) + phase);
}, c);

// Shadow on the bottom right of a round thing: the `base` cells outside an ellipse nudged up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// A pointed leaf from its stalk (x0, y0) to its tip (x1, y1), w wide either side of the rib.
const blade = (l, x0, y0, x1, y1, w, c = 'G') => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy), t = ((x - x0) * dx + (y - y0) * dy) / (n * n);
  return t >= 0 && t <= 1 && Math.abs((x - x0) * dy - (y - y0) * dx) / n <= 0.4 + w * Math.sin(Math.PI * t ** 0.8);
}, c);

// A finished carrot: outline, shadow, a few rings on the skin and a shine near the shoulder.
const carrot = (x0, y0, x1, y1, r, { rings = [0.12, 0.36, 0.56], bulge = 1.7, deep = 1, shine = true } = {}) => {
  const l = root(part(), x0, y0, x1, y1, r, 'O', bulge).outline().shade('O', 'R', { depth: deep });
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  const lit = uy + ux >= 0 ? 1 : -1, nx = uy * lit, ny = -ux * lit; // points to the shadow side
  const mark = (x, y, c) => { if (l.get(Math.round(x), Math.round(y)) === 'O') l.set(Math.round(x), Math.round(y), c); };
  rings.forEach((t, i) => {
    const w = r * (1 - 0.88 * t ** bulge), side = i % 2 ? 1 : -1;
    for (let k = 0; k <= w * 0.75; k += 0.5) mark(x0 + ux * len * t + side * nx * (w - k), y0 + uy * len * t + side * ny * (w - k), 'R');
  });
  if (shine) for (let t = -0.02; t <= 0.05 + r * 0.02; t += 0.02) mark(x0 + ux * len * t - nx * r * 0.42, y0 + uy * len * t - ny * r * 0.42, 'Y');
  return l;
};

export const pictures = [
  ['bunch of carrots', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    const leaf = (a, b, c) => { const l = frond(part(), a, b, c, 2.7, 5).outline().curve(a, b, c, 'D'); s.draw(l); };
    leaf([17, 10], [10, 10], [3, 6]); leaf([18, 10], [25, 10], [32, 6]);
    leaf([17, 10], [13, 6], [10.5, 1.5]); leaf([18, 10], [22, 6], [24.5, 1.5]);
    leaf([17.5, 10], [17.5, 6], [17.5, 1.5]);
    const stems = part();
    for (const x of [7.5, 12.5, 17.5, 22.5, 27.5]) stems.line(17.5 + (x - 17.5) * 0.2, 11, x, 17, 'G', 1.6);
    s.draw(stems.outline().shade('G', 'D'));
    s.draw(carrot(7, 17.5, 3, 30, 3.2)).draw(carrot(28, 17.5, 32, 30, 3.2));
    s.draw(carrot(12, 18.5, 10, 32, 3.4)).draw(carrot(23, 18.5, 25, 32, 3.4));
    s.draw(carrot(17.5, 19, 17.5, 34, 3.7));
    // string wound round the stalks, with a bow
    const tie = part().rect(15, 9, 20, 12, 'A').ell(12.5, 11.5, 2, 1.6, 'A').ell(22.5, 11.5, 2, 1.6, 'A').outline();
    tie.rect(15, 10, 20, 10, 'N').rect(15, 12, 20, 12, 'N').rect(20, 9, 20, 12, 'N').px('K', [12, 12], [13, 12], [22, 12], [23, 12]).px('W', [15, 9], [16, 9], [17, 9], [15, 11], [16, 11], [11, 11], [12, 10], [22, 10]);
    return s.draw(tie);
  }],

  ['carrot cake', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 }).band(28, 28, 'K').band(29, 35, 'C');
    const plate = part().ell(17.5, 31.5, 16.5, 3, 'W').outline().shade('W', 'S').rect(5, 33, 24, 33, 'W');
    const cake = part().poly([[4, 13], [31, 13], [25, 8]], 'W').rect(4, 13, 31, 31, 'A').outline();
    for (let y = 9; y <= 13; y++) cake.swap('K', 'W', (x, yy) => yy === y && x > 6 && x < 28 && cake.get(x, y - 1) !== null && cake.get(x, y + 1) === 'W' && cake.get(x, y - 1) === 'W');
    cake.rect(4, 13, 31, 15, 'W').rect(28, 14, 31, 31, 'W');
    cake.rect(4, 22, 27, 23, 'W').rect(4, 31, 27, 31, 'N');
    // the icing runs down in drips, each with its little shadow
    const drip = [1, 2, 2, 1, 0, 0, 1, 1, 0, 2, 3, 3, 2, 0, 0, 1, 2, 1, 0, 0, 1, 1, 0, 0];
    drip.forEach((d, i) => { cake.rect(4 + i, 16, 4 + i, 15 + d, 'W').px('N', [4 + i, 16 + d]); });
    cake.rect(4, 24, 27, 24, 'N').rect(31, 13, 31, 31, 'S').rect(28, 16, 28, 31, 'S').rect(28, 31, 31, 31, 'S').px('S', [30, 12], [29, 11], [30, 30], [4, 23], [27, 23], [27, 22]);
    for (const [x, y] of [[6, 20], [12, 19], [18, 21], [24, 19], [9, 27], [15, 29], [21, 27], [25, 29], [5, 29]]) cake.px('O', [x, y], [x + 1, y]);
    cake.px('N', [9, 21], [15, 20], [21, 20], [26, 21], [7, 26], [12, 28], [18, 26], [23, 28], [10, 30], [19, 30]);
    const top = part();
    top.rect(26, 2, 27, 4, 'G').rect(24, 1, 25, 3, 'G').rect(26, 5, 29, 6, 'G').outline().px('D', [27, 4], [27, 3], [29, 6], [28, 6], [27, 6], [26, 6], [25, 3], [24, 3], [29, 5]);
    return s.draw(plate).draw(cake).draw(top).draw(carrot(23.5, 6.5, 15, 10, 2.5, { rings: [0.3, 0.6], shine: false }).px('W', [22, 5], [21, 5]));
  }],

  ['carrots in the ground', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 4, 10, 'W').cloud(31, 5, 9, 'W');
    s.band(13, 35, 'N').band(9, 12, 'G').band(12, 12, 'D');
    for (let x = 0; x < S; x += 4) s.px('G', [x + 1, 8], [x + 2, 12]).px('D', [x, 13], [x + 1, 13]);
    s.px('K', [1, 30], [2, 30], [11, 31], [12, 31], [9, 24], [26, 32], [27, 32], [24, 28], [33, 34], [34, 34], [35, 29], [0, 20], [5, 33], [6, 33], [0, 34]);
    s.px('A', [2, 27], [3, 27], [9, 29], [27, 24], [32, 31], [33, 31], [8, 34], [9, 34], [25, 34], [35, 24], [1, 23], [11, 27], [26, 29], [22, 33]);
    const leaf = (a, b, c, w, n) => s.draw(frond(part(), a, b, c, w, n).outline().curve(a, b, c, 'D'));
    leaf([5, 13], [4, 8], [2, 4], 1.8, 3); leaf([30, 13], [31, 8], [33, 4], 1.8, 3);
    leaf([17, 12], [12, 9], [8, 2], 2.8, 5); leaf([18, 12], [23, 9], [27, 2], 2.8, 5); leaf([17.5, 12], [17.5, 6], [17.5, 1], 2.8, 5);
    s.draw(carrot(4.5, 15, 5, 27, 2.8, { rings: [0.55, 0.75], shine: false })).draw(carrot(30.5, 15, 30, 29, 2.8, { rings: [0.55, 0.75], shine: false }));
    const big = carrot(17.5, 18, 17.5, 33.5, 7.8, { rings: [0.7, 0.55, 0.85], deep: 2, bulge: 1.9, shine: false });
    for (const x of [12, 20]) big.px('K', [x, 18], [x, 17], [x + 1, 16], [x + 2, 16], [x + 3, 17], [x + 3, 18]);
    big.px('K', [15, 20], [16, 21], [17, 21], [18, 21], [19, 21], [20, 20]).rect(10, 20, 12, 21, 'M').rect(22, 20, 24, 21, 'M').px('Y', [11, 14], [12, 13], [13, 12], [12, 14], [14, 12], [11, 15], [11, 16], [13, 14], [14, 13], [15, 12]);
    s.draw(big);
    s.px('K', [5, 16], [7, 16], [28, 16], [30, 16]).px('W', [4, 16], [6, 16], [29, 16], [31, 16]);
    return s;
  }],

  ['carrot boat', () => {
    const s = scene(S, S, 'M');
    s.circ(4, 18, 6.6, 'Y').cloud(5, 6, 10, 'W').cloud(33, 12, 9, 'W');
    s.band(20, 35, 'B').rect(0, 20, 9, 20, 'Y').rect(1, 22, 5, 22, 'Y');
    for (const [x, y, n] of [[31, 20, 4], [0, 25, 2], [0, 30, 3], [5, 34, 6], [14, 33, 4], [33, 25, 2]]) s.rect(x, y, x + n, y, 'C');
    // a big pointed leaf for a sail; its own stalk is the mast
    const mast = part().rect(18, 14, 20, 22, 'G').outline().rect(20, 14, 20, 22, 'D').rect(19, 14, 19, 22, 'D');
    const sail = part().poly([[19, 1], [23, 4], [27, 8], [30, 14], [30, 18], [25, 17], [19, 16], [13, 17], [8, 18], [8, 14], [11, 8], [15, 4]], 'G').outline().shade('G', 'D');
    sail.rect(19, 2, 19, 16, 'D');
    for (const y of [6, 10, 14]) for (const d of [-1, 1]) sail.line(19, y, 19 + d * (y * 0.62 + 0.5), y - (y * 0.62 + 0.5) * 0.5, 'D');
    sail.px('Y', [15, 5], [14, 6], [13, 7], [16, 4], [12, 8], [12, 9]);
    const tuft = part().line(5, 22, 1, 18, 'G', 2).line(5, 22, 6, 17, 'G', 2).line(5, 22, 0, 23, 'G', 1.6).outline().px('D', [2, 20], [6, 20], [6, 19], [3, 21], [5, 21]);
    const hull = part().where((x, y) => {
      if (y < 22 || x < 5 || x > 34) return false;
      const d = x < 10 ? 3 + 6 * Math.sqrt(Math.max(0, 1 - ((10 - x) / 5.5) ** 2)) : 9 * (1 - ((x - 10) / 25) ** 2.4);
      return y <= Math.min(29, 21 + d);
    }, 'O').outline();
    hull.shade('O', 'R', { sides: 'b', depth: 2 }).rect(6, 22, 32, 23, 'Y').rect(9, 23, 26, 23, 'A');
    hull.px('R', [6, 26], [7, 26], [8, 26], [13, 25], [13, 26], [14, 27], [20, 25], [20, 26], [26, 25], [27, 25]);
    s.draw(tuft).draw(mast).draw(sail).draw(hull);
    // a lily pad drifting past
    s.draw(part().ell(29, 32.5, 5.2, 1.9, 'G').outline()).rect(26, 34, 32, 34, 'D');
    return s.draw(part().rows(27, 28, ['..W..', 'W.W.W', 'WWYWW', '.WWW.']).outline());
  }],

  ['lettuce basket', () => {
    const s = scene(S, S, 'W');
    for (let y = 4; y < 29; y += 6) s.band(y, y, 'S');
    s.band(29, 29, 'K').band(30, 35, 'B').px('C', [2, 32], [3, 32], [31, 33], [32, 33], [5, 34], [34, 31], [1, 34], [2, 34], [33, 31], [30, 34], [1, 31]);
    s.rect(13, 12, 22, 20, 'K');
    // a lettuce: dark frilly leaves outside, a pale one with a white rib in front
    const lettuce = (cx, cy, r, ph, rib = 9) => {
      const l = frill(part(), cx, cy, r, 13, 0.7, 'D', ph).outline();
      for (let k = 0; k < 7; k++) { const a = Math.PI * (1 + k / 6); l.line(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, cx + Math.cos(a) * (r - 1.2), cy + Math.sin(a) * (r - 1.2), 'G'); }
      l.draw(frill(part(), cx, cy + 2.5, r - 2, 11, 0.6, 'G', ph + 1).light('G', 'Y', { sides: 't' }).outline());
      const x = Math.round(cx), y = Math.round(cy);
      return s.draw(l.rect(x, y, x, y + rib, 'W').px('W', [x - 1, y + 3], [x - 2, y + 2], [x + 1, y + 4], [x + 2, y + 3], [x + 3, y + 2], [x - 3, y + 1]).px(rib > 6 ? 'W' : 'G', [x - 1, y + 7], [x - 2, y + 6], [x + 1, y + 8], [x + 2, y + 7]));
    };
    lettuce(17.5, 8, 7.4, 0, 5); lettuce(8.4, 14.5, 7.2, 0.6); lettuce(26.6, 14.5, 7.2, 0);
    // the wicker basket, with a loop at each end
    const loops = part().arc(4, 25, 2.6, 3.5, 90, 270, 'A', 1.6).arc(31, 25, 2.6, 3.5, -90, 90, 'A', 1.6).outline().shade('A', 'N');
    const b = part().poly([[5, 24], [30, 24], [28, 33], [7, 33]], 'A').outline();
    for (let y = 24, r = 0; y <= 33; y += 3, r++) for (let x = 0; x < S; x++) for (let k = 0; k < 3; k++) if (b.get(x, y + k) === 'A' && (k === 2 || (x + (r % 2) * 3) % 6 === 5)) b.set(x, y + k, 'N');
    const rim = part().rrect(3, 20, 32, 22, 1, 'A').outline().rect(4, 22, 31, 22, 'N');
    for (let x = 6; x < 32; x += 4) rim.px('N', [x, 21], [x + 1, 20]);
    const bug = part().rows(21, 5, ['...KKKKK.', '.KKRRKRRK', 'KWKRKRRKR', 'KKKRRRKRR', '.KKKKKKKK']).px('K', [30, 7], [30, 8], [21, 3], [22, 4], [24, 3], [23, 4]);
    return s.draw(loops).draw(b).draw(rim).draw(bug);
  }],

  ['dandelion clock', () => {
    const s = scene(S, S, 'V').band(15, 25, 'P').band(26, 35, 'M');
    for (let x = 0; x < S; x++) { if (x % 6 < 3) s.set(x, 14, 'P'); if ((x + 3) % 6 < 3) s.set(x, 25, 'M'); }
    s.ell(30, 38, 16, 7, 'D').ell(4, 38, 12, 6, 'D');
    const stem = part().curve([14, 22], [13, 29], [16, 36], 'G', 2.4).poly([[16, 36], [20, 29], [27, 27], [24, 30], [26, 32], [21, 33], [20, 36]], 'G').poly([[15, 36], [11, 31], [4, 29], [7, 32], [5, 34], [10, 34], [11, 36]], 'G').outline().shade('G', 'D');
    const cx = 14, cy = 12.5;
    const head = frill(part(), cx, cy, 10.4, 20, 0.7, 'W');
    // the bite the breeze has taken out of it
    head.where((x, y) => { const a = Math.atan2(y - cy, x - cx); return a > -0.75 && a < 0.02 && Math.hypot(x - cx, y - cy) > 4.4; }, '.');
    head.outline().swap('W', 'S', (x, y) => Math.hypot(x - cx, y - cy) <= 7.4);
    for (let k = 0; k < 14; k++) {
      const a = (k * Math.PI) / 7;
      for (let r = 2; r <= 8; r += 0.5) { const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r); if (head.get(x, y) === 'S') head.set(x, y, 'W'); }
    }
    crescent(head, 'W', 'S', cx, cy, 11, 11, 2);
    for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 + 0.15; head.set(Math.round(cx + Math.cos(a) * 3.2), Math.round(cy + Math.sin(a) * 3.2), 'N'); }
    head.circ(cx, 12.5, 1.2, 'N');
    head.line(18, 10, 20, 9, 'S').px('W', [21, 8], [22, 8], [21, 7], [22, 6], [22, 9], [23, 7], [23, 9]); // one seed still holding on
    s.draw(stem).draw(head);
    for (const [x, y] of [[27, 2], [30, 10], [25, 18], [31, 21]]) s.rows(x, y, ['W.W.W', '.WWW.', '..S..', '..N..']);
    return s.px('Y', [1, 9], [25, 6], [5, 2], [2, 13], [1, 1], [34, 8], [26, 9], [2, 23], [22, 24], [25, 1]);
  }],

  ['clover meadow', () => {
    const s = scene(S, S, 'D').band(0, 6, 'C');
    for (let x = 0; x < S; x++) s.rect(x, 7 - (x % 5 === 2 ? 2 : x % 5 === 1 || x % 5 === 3 ? 1 : 0), x, 7, 'D');
    for (const [x, y] of [[2, 14], [18, 15], [33, 21], [20, 32], [1, 32], [34, 11], [16, 10]]) s.px('G', [x, y], [x - 1, y + 1], [x + 1, y + 1], [x, y + 2], [x, y + 3]);
    const clover = (cx, cy, r, turn) => {
      const l = part().line(cx, cy, cx + 1, 36, 'G', 2).outline();
      for (const deg of [turn + 30, turn + 150, turn - 90]) {
        const a = (deg * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), p = part();
        const at = (d, n) => [cx + ux * d * r - uy * n * r, cy + uy * d * r + ux * n * r];
        p.circ(...at(1.25, 0.42), r * 0.52, 'G').circ(...at(1.25, -0.42), r * 0.52, 'G').poly([[cx + ux * 1.5, cy + uy * 1.5], at(1.1, 0.9), at(1.3, 0), at(1.1, -0.9)], 'G').outline().shade('G', 'D');
        for (const n of [-0.7, -0.6, -0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) { const [x, y] = at(1.12 - Math.abs(n) * 0.45, n).map(Math.round); if (p.get(x, y) === 'G') p.set(x, y, 'W'); }
        l.draw(p);
      }
      return l;
    };
    // a clover flower: rings of narrow petals, all pointing out from the bottom of the ball
    const flower = (cx, cy, r) => {
      const l = part().line(cx, cy, cx, 36, 'G', 2).outline();
      const f = part().where((x, y) => { const a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy); return d <= r + (Math.cos(a * 12) > 0 ? 0.7 : -0.5); }, 'M').outline();
      f.where((x, y) => {
        if (f.get(x, y) !== 'M') return false;
        const dx = x - cx, dy = y - cy - r * 0.5, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), ring = Math.floor(d / 3);
        return Math.cos(a * (6 + ring * 4) + ring * Math.PI) < -0.45;
      }, 'P');
      f.where((x, y) => f.get(x, y) === 'M' && f.get(x, y - 1) === 'K' && x < cx + 2, 'W');
      return l.draw(f);
    };
    const bee = part().rows(4, 1, ['.....KKK.KK..', '....KWWCKWCK.', '....KWWCKWCK.', '..KKKWCKWCK..', '.KYYYKKYKYYK.', 'KYKYYKYYKYYKK', 'KYYYYKYYKYYKK', 'KMYYOKOOKOOK.', '.KKOOKOOKOK..', '...KKKKKKK...']);
    return s.draw(flower(26.5, 12, 6.5)).draw(clover(29, 28, 5.4, 0)).draw(clover(11.5, 23, 7, 0)).draw(bee);
  }],

  ['mole in a molehill', () => {
    const s = scene(S, S, 'V');
    s.circ(4, 6, 4, 'Y').circ(6, 5, 3.2, 'V').px('W', [11, 2], [1, 15], [19, 1], [34, 15], [22, 5]).twinkle(3, 20, 'W');
    s.band(27, 35, 'D').band(31, 35, 'G');
    for (let x = 0; x < S; x += 4) s.px('G', [x, 30], [x + 1, 30], [x, 29]).px('D', [x + 2, 31], [x + 1, 34]);
    const back = part().ell(16.5, 25, 12.5, 4, 'N').outline().ell(16.5, 25, 10.5, 2.4, 'K');
    const cx = 14.5;
    const mole = part().ell(cx, 15, 8.5, 9.5, 'S').rect(6, 16, 23, 28, 'S').outline();
    mole.shade('S', 'V').px('W', [9, 8], [10, 7], [11, 7]);
    for (const x of [9.5, 19.5]) mole.draw(part().circ(x, 12.5, 2.6, 'W').outline()).rect(x, 12, x + 1, 14, 'K').px('W', [x - 0.5, 12]);
    mole.rect(13, 12, 16, 12, 'K').draw(part().ell(cx, 16.5, 2.6, 1.6, 'M').outline()).px('W', [13, 16]).rect(13, 20, 16, 22, 'K').rect(14, 21, 15, 22, 'R');
    mole.px('M', [7, 17], [8, 17], [7, 18], [8, 18], [21, 17], [22, 17], [21, 18], [22, 18]);
    const front = part().where((x, y) => y <= 35 && y >= 25 + (x % 3 === 0 ? 1 : 0) - (x % 5 === 2 ? 1 : 0) && Math.abs(x - 16.5) <= 11.5 + (y - 25) * 0.55, 'N').outline();
    front.px('A', [9, 28], [10, 28], [15, 30], [22, 27], [23, 27], [7, 32], [18, 33], [19, 33], [26, 31], [12, 33], [6, 28]).px('K', [12, 29], [13, 29], [19, 29], [25, 29], [10, 31], [22, 32], [23, 32], [15, 27], [27, 33]);
    s.draw(back).draw(mole);
    for (const [tx, ty, bx] of [[24, 3, 26], [33, 3, 31], [28.5, 1, 28.5]]) s.draw(frond(part(), [28.5, 12], [bx, 7], [tx, ty], 1.7, 3).outline().curve([28.5, 12], [bx, 7], [tx, ty], 'D'));
    s.draw(carrot(28.5, 14, 28.5, 28, 3.7, { rings: [0.12, 0.6, 0.75] })).draw(front);
    const paw = (x, y) => s.draw(part().rows(x, y, ['.KKKKK.', 'KMMMMMK', 'KMMMMMK', 'KMKMKMK', '.K.K.K.']));
    paw(25, 19); paw(3, 22);
    return s;
  }],

  ['carrot juice stand', () => {
    const s = scene(S, S, 'C');
    s.ell(3, 31, 10, 9, 'D').ell(33, 31, 9, 10, 'D').band(29, 35, 'G').px('D', [1, 33], [2, 33], [33, 34], [34, 34]);
    const posts = part().rect(3, 9, 5, 24, 'A').rect(30, 9, 32, 24, 'A').outline().shade('A', 'N', { sides: 'r' });
    const roof = part().poly([[6, 1], [29, 1], [33, 7], [2, 7]], 'W').rect(2, 7, 33, 9, 'W');
    for (let k = 0; k < 8; k++) roof.rect(2 + k * 4, 10, 5 + k * 4, 10, 'W').rect(3 + k * 4, 11, 4 + k * 4, 11, 'W');
    roof.outline().where((x, y) => roof.get(x, y) === 'W' && Math.floor((17.5 + (x - 17.5) * (y < 7 ? 1 + (7 - y) * 0.055 : 1) - 2) / 4) % 2 === 0, 'O');
    roof.swap('W', 'S', (x, y) => y === 8 || y === 7).swap('O', 'R', (x, y) => y === 8 || y === 7);
    const front = part().rect(3, 25, 32, 33, 'N').rect(1, 22, 34, 24, 'A').outline();
    front.rect(1, 24, 34, 24, 'N').rect(3, 25, 32, 25, 'K');
    for (const x of [8, 27]) front.rect(x, 26, x, 33, 'K');
    // the sign: just a carrot
    front.draw(part().rrect(11, 26, 24, 32, 2, 'W').outline()).rows(12, 27, ['.......OO...', '...OOOOOOGGG', 'OOOROOROOGG.', '..OOOOOOOGGG', '.......RR...']);
    const jug = part().rect(9, 14, 14, 21, 'O').rect(9, 12, 14, 13, 'W').px('W', [15, 12]).rect(7, 14, 7, 14, 'W').rect(6, 15, 6, 18, 'W').rect(7, 19, 8, 19, 'W').px('W', [8, 14]).outline().shade('O', 'R', { sides: 'r' }).rect(9, 14, 9, 19, 'W').px('Y', [11, 15], [12, 15], [11, 16], [11, 17], [11, 18], [12, 16]);
    const glass = (x) => part().rect(x, 17, x + 2, 21, 'O').rect(x, 16, x + 2, 16, 'W').outline().px('W', [x, 17], [x, 18]).px('R', [x + 2, 18], [x + 2, 19], [x + 2, 20], [x + 2, 21]).px('G', [x + 2, 16], [x + 2, 15], [x + 3, 14]).px('Y', [x + 1, 18], [x + 1, 19]);
    const lying = (x, y) => part().rows(x, y, ['..KKKKK.KK.', 'KKOOOOOKGGK', 'KOOOORRKGGK', '.KKKKKKKKK.']);
    return s.draw(posts).draw(roof).draw(jug).draw(glass(17)).draw(glass(21)).draw(lying(25, 18)).draw(lying(24, 15)).draw(lying(25, 12)).draw(front);
  }],

  ['seed packet', () => {
    const s = scene(S, S, 'N');
    for (const y of [8, 17, 26]) s.band(y, y, 'K');
    s.px('K', [6, 4], [7, 4], [30, 5], [31, 5], [32, 5], [3, 31], [4, 31], [5, 31], [20, 32], [1, 12], [2, 12], [33, 22]);
    // the packet lies at 45 degrees: u runs across it, v from its open top down to its foot
    const cx = 14.5, cy = 16.5, q = Math.SQRT1_2, at = (u, v) => [cx + (u - v) * q, cy + (u + v) * q];
    const box = (l, u0, v0, u1, v1, c) => l.where((x, y) => { const u = ((x - cx) + (y - cy)) * q, v = ((y - cy) - (x - cx)) * q; return u >= u0 && u <= u1 && v >= v0 && v <= v1; }, c);
    const pack = box(part(), -8.6, -12, 8.6, 12, 'W').outline().shade('W', 'S');
    box(pack, -6.4, -7.6, 6.4, 9.8, 'C');
    pack.where((x, y) => { const u = ((x - cx) + (y - cy)) * q, v = ((y - cy) - (x - cx)) * q; return Math.abs(u) <= 6.4 && v <= 9.8 && v > 6.6 + Math.sin(u) * 0.6; }, 'G');
    const tops = part().line(...at(0, 0), ...at(-3.8, -3.6), 'G', 2).line(...at(0, 0), ...at(3.8, -3.6), 'G', 2).line(...at(0, 0), ...at(0, -5), 'G', 2);
    const c = carrot(...at(0, 1.6), ...at(0, 9.4), 3.2, { rings: [0.15, 0.4, 0.62], bulge: 2, shine: false }).px('Y', [13, 16], [13, 17], [12, 17]);
    box(pack, -8.6, -9.4, 8.6, -7.8, 'R'); box(pack, -8.6, 10.6, 8.6, 11.4, 'Y');
    box(pack, -7.4, -13, 7.4, -11, 'K'); // the open end, dark inside
    s.draw(pack).draw(tops.outline().shade('G', 'D')).draw(c);
    // seeds tumble out into a heap
    s.draw(part().ell(28, 32.5, 6.5, 3.5, 'A').rect(22, 33, 34, 33, 'A').outline());
    for (const [x, y] of [[24, 32], [27, 30], [30, 31], [28, 33], [32, 33], [25, 34], [31, 34]]) s.px('N', [x, y]).px('W', [x + 1, y]);
    for (const [x, y] of [[29, 15], [32, 18], [28, 20], [31, 23], [27, 25], [33, 27], [20, 34], [17, 31]]) s.draw(part().rect(x, y, x + 1, y + 1, 'A').outline()).px('W', [x, y]);
    return s;
  }],

  ['carrot soup', () => {
    const s = scene(S, S, 'U').stripes('R', 8, 1, { y1: 24 }).band(26, 26, 'K').band(27, 35, 'A').rect(0, 31, 35, 31, 'N');
    // steam
    for (const x of [7, 14, 21]) s.curve([x, 10], [x + 4, 6], [x, 4], 'W', 1.6).curve([x, 4], [x - 2, 2], [x + 1, 0], 'W', 1.6);
    const bowl = part().where((x, y) => y >= 18 && y <= 32 && ((x - 16.5) / 15) ** 2 + ((y - 17) / 15.5) ** 2 <= 1, 'B').rect(10, 32, 23, 33, 'B').outline();
    bowl.shade('B', 'V', { depth: 2 }).rect(11, 32, 22, 32, 'V');
    const rim = part().ell(16.5, 17, 15.4, 6.6, 'W').outline().shade('W', 'S', { sides: 'b' });
    const soup = part().ell(16.5, 17, 12.4, 4.6, 'O').outline().shade('O', 'R', { sides: 't' });
    soup.rows(6, 14, ['...WWWWWWW...', '.WW.......WW.', 'W...WWWWW...W', 'W..W.....W..W', 'W..WWWW..W...', '.W.......W...', '..WWWWWWW....']);
    const spoon = part().line(27, 15, 34, 3, 'S', 2.2).outline().line(27, 14, 33, 3, 'W');
    s.draw(bowl).draw(rim.draw(soup)).draw(spoon);
    return s.draw(blade(part(), 19, 20, 26, 16, 1.7).outline().shade('G', 'D').line(20, 19, 25, 17, 'D'));
  }],

  ['garden fork and a prize carrot', () => {
    const s = scene(S, S, 'C');
    s.ell(4, 32, 14, 9, 'D').ell(34, 32, 14, 10, 'D').band(29, 35, 'G');
    for (let x = 1; x < S; x += 5) s.px('D', [x, 31], [x + 1, 32], [x + 2, 34]);
    const fork = part().rrect(4, 1, 11, 7, 2, 'N').rect(7, 6, 8, 20, 'N').outline();
    fork.rect(6, 3, 9, 5, '.').outline().rect(5, 2, 9, 2, 'A').rect(7, 9, 7, 14, 'A');
    const head = part().rect(6, 16, 9, 20, 'S').rect(2, 20, 13, 21, 'S');
    for (const x of [2, 5, 9, 12]) head.rect(x, 20, x + 1, 32, 'S').rect(x, 33, x, 33, 'S');
    head.outline().rect(2, 20, 2, 30, 'W').rect(5, 23, 5, 29, 'W').rect(9, 23, 9, 29, 'W').rect(12, 23, 12, 29, 'W').rect(3, 20, 8, 20, 'W').rect(6, 17, 6, 19, 'W');
    s.draw(fork).draw(head);
    for (const [tx, ty, bx, by] of [[15, 5, 18, 11], [31, 5, 28, 11], [18, 0, 21, 7], [28, 0, 25, 7]]) s.draw(frond(part(), [23, 12], [bx, by - 2], [tx, ty], 1.9, 4).outline().curve([23, 12], [bx, by - 2], [tx, ty], 'D'));
    s.draw(carrot(23, 17.5, 22, 34.5, 7.2, { rings: [0.34, 0.2, 0.56, 0.7], bulge: 2 }));
    const ros = part().poly([[27, 26], [29, 26], [28, 33], [25, 31]], 'R').poly([[30, 26], [32, 26], [34, 31], [31, 33]], 'R').outline().shade('R', 'U');
    ros.draw(frill(part(), 29.5, 23.5, 4.3, 10, 0.5, 'R').outline().shade('R', 'U')).draw(part().circ(29.5, 23.5, 1.8, 'Y').outline('U')).px('W', [29, 22], [28, 23], [29, 23]);
    return s.draw(ros);
  }],

  ['salad bowl', () => {
    const s = scene(S, S, 'P').dots('M', 6, 4, { x0: 1, y0: 2, y1: 27 }).band(28, 28, 'K').band(29, 35, 'C');
    const leaf = (cx, cy, r, ph, c) => {
      const l = frill(part(), cx, cy, r, 11, 0.7, c, ph).outline(), v = c === 'G' ? 'W' : 'G';
      if (c === 'G') l.shade('G', 'D');
      return s.draw(l.line(cx, cy + 5, cx, cy - 4, v).px(v, [cx - 1, cy], [cx - 2, cy - 1], [cx - 3, cy - 2], [cx + 1, cy - 1], [cx + 2, cy - 2], [cx + 3, cy - 3]));
    };
    leaf(18, 8, 6.4, 0, 'D'); leaf(7, 12, 6, 0.5, 'G'); leaf(28, 11, 6, 1, 'G');
    const slice = (x, y) => s.draw(part().circ(x, y, 4.4, 'D').outline().circ(x, y, 3.6, 'G').circ(x, y, 2.9, 'W')).px('G', [x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]);
    const tom = (x, y, r) => { const l = part().circ(x, y, r, 'R').outline(); crescent(l, 'R', 'U', x, y, r, r, 1.5); return s.draw(l.px('W', [x - 2, y - 2], [x - 1, y - 2], [x - 2, y - 1])); };
    slice(23, 10); slice(13, 11); tom(5, 18, 4.4); tom(28, 18, 5.2);
    // ribbons of carrot
    // crinkled ribbons of carrot
    const wave = (x0, x1, y, ph) => { const l = part(); for (let x = x0; x <= x1; x += 0.25) l.dab(x, y + 2 * Math.sin(x * 0.9 + ph), 'O', 2); return s.draw(l.outline().shade('O', 'R')); };
    wave(10, 23, 16.6, 0.4);
    const bowl = part().where((x, y) => y >= 23 && y <= 33 && ((x - 17.5) / 15.5) ** 2 + ((y - 20) / 14) ** 2 <= 1, 'N').outline().shade('N', 'U', { depth: 2 });
    bowl.rect(5, 26, 15, 26, 'A').rect(8, 29, 12, 29, 'A').rect(19, 28, 25, 28, 'A');
    const rim = part().rrect(1, 20, 34, 22, 1, 'A').outline().rect(2, 22, 33, 22, 'N');
    s.draw(bowl).draw(rim);
    return s;
  }],

  ['raspberry canes', () => {
    const s = scene(S, S, 'Y').dots('W', 6, 6, { x0: 2, y0: 2 });
    s.draw(part().curve([2, 36], [1, 10], [36, 17], 'N', 2).outline());
    const leaf = (x0, y0, x1, y1, w = 3) => s.draw(blade(part(), x0, y0, x1, y1, w).outline().shade('G', 'D').line(x0 * 0.85 + x1 * 0.15, y0 * 0.85 + y1 * 0.15, x0 * 0.2 + x1 * 0.8, y0 * 0.2 + y1 * 0.8, 'D'));
    leaf(8, 17, 0, 5, 3.6); leaf(9, 16, 12, 2, 3.8); leaf(4, 23, 0, 34, 2.8); leaf(25, 17, 35, 24);
    const berry = (cx, cy) => {
      const l = part().ell(cx, cy, 4.6, 4, 'R').ell(cx, cy + 1.5, 3.6, 4.4, 'R').outline().shade('R', 'U');
      l.where((x, y) => l.get(x, y) === 'R' && (x + (Math.floor(y / 2) % 2) * 2) % 4 === 0 && y % 2 === 0, 'M').where((x, y) => l.get(x, y) === 'R' && (x + (Math.floor(y / 2) % 2) * 2) % 4 === 1 && y % 2 === 1, 'U');
      return s.draw(l).draw(part().rows(Math.round(cx) - 3, Math.round(cy) - 6, ['...G...', '.GGGGG.', 'G.G.G.G']));
    };
    berry(9, 21); berry(19, 20); berry(14, 29); berry(25, 29);
    // the thief
    const bird = part().ell(27, 9.5, 5.6, 4.4, 'B').circ(22.5, 6, 3.9, 'B').poly([[31, 8], [36, 3], [36, 7], [32, 11]], 'B').outline().shade('B', 'V');
    bird.where((x, y) => bird.get(x, y) === 'B' && y >= 9 && x < 29 && ((x - 25) / 5) ** 2 + ((y - 12) / 4) ** 2 <= 1, 'O');
    bird.draw(part().ell(29, 8.5, 3, 1.8, 'V')).rect(21, 5, 22, 6, 'K').px('W', [21, 5], [20, 8], [21, 8], [22, 8]).px('K', [26, 15], [29, 15]);
    bird.rows(15, 5, ['..KK', '.OOO', '.KKK']);
    return s.draw(bird).draw(part().rows(12, 6, ['.GGG', 'RMRR', 'RRRU', '.RU.']).outline());
  }],

  ['snail on a carrot top', () => {
    const s = scene(S, S, 'P').band(19, 35, 'M').circ(5, 6, 6, 'Y').circ(4, 5, 2.6, 'W');
    for (let x = 0; x < S; x += 6) s.rect(x, 18, x + 2, 18, 'M');
    s.px('Y', [13, 6], [14, 6], [12, 10], [13, 11], [9, 13], [10, 14], [5, 14], [5, 15], [1, 13], [0, 14], [12, 2], [13, 1]);
    s.band(33, 35, 'N').band(33, 33, 'K');
    // the leaf: leaflets along a bending stalk
    const a = [3, 32], b = [8, 19], c = [36, 22], on = (t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);
    for (const [t, len, d] of [[0.2, 7, -1], [0.34, 9, 1], [0.54, 6, 1], [0.68, 8, 1], [0.84, 5, 1]]) {
      const [x, y] = on(t);
      s.draw(blade(part(), x - 1, y, d > 0 ? x + 4 : 0, y + d * len, 1.9).outline().shade('G', 'D'));
    }
    s.draw(part().curve(a, b, c, 'G', 2).outline().shade('G', 'D', { sides: 'b' }));
    s.draw(carrot(4, 37, 4, 60, 6.4));
    // dew on the tips
    for (const [x, y] of [[20, 27], [30, 27]]) s.draw(part().rows(x, y, ['..C..', '.WCC.', 'WWCCC', 'WCCCC', '.CCC.']).outline());
    const body = part().poly([[7, 22], [14, 18], [25, 18], [27, 12], [31, 11], [33, 14], [31, 20], [27, 22]], 'A').line(28, 12, 27, 8, 'A').line(31, 11, 33, 8, 'A').outline().shade('A', 'N');
    body.px('K', [30, 14], [31, 17], [32, 16], [30, 17]);
    const shell = part().circ(18, 13, 7.2, 'M').outline();
    crescent(shell, 'M', 'R', 18, 13, 7.4, 7.4, 2);
    const pts = [];
    for (let i = 0; i <= 100; i++) { const an = (i / 100) * Math.PI * 4 + 1.2, r = 6.6 * (1 - i / 105); pts.push([18 + Math.cos(an) * r, 13 + Math.sin(an) * r]); }
    shell.stroke(pts, 'R').px('W', [14, 9], [15, 8], [14, 10]);
    return s.draw(body, 0, -2).draw(shell, 0, -2);
  }],
];
