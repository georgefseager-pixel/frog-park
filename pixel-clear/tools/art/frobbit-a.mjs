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

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// Shadow on the bottom right of a round thing: the `base` cells outside an ellipse nudged up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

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
    top.rect(26, 2, 27, 4, 'G').rect(24, 1, 25, 3, 'G').rect(26, 5, 29, 6, 'G').outline().px('D', [27, 4], [27, 3], [29, 6], [28, 6], [27, 6], [25, 3]);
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
    const big = carrot(17.5, 18, 17.5, 33.5, 7.8, { rings: [0.7, 0.55, 0.85], deep: 2, bulge: 1.9 });
    for (const x of [12, 20]) big.px('K', [x, 18], [x, 17], [x + 1, 16], [x + 2, 16], [x + 3, 17], [x + 3, 18]);
    big.px('K', [15, 20], [16, 21], [17, 21], [18, 21], [19, 21], [20, 20]).rect(10, 20, 12, 21, 'M').rect(22, 20, 24, 21, 'M').px('Y', [11, 14], [12, 13], [13, 12], [12, 14], [14, 12], [11, 15]);
    s.draw(big);
    s.px('K', [5, 16], [7, 16], [28, 16], [30, 16]).px('W', [4, 16], [6, 16], [29, 16], [31, 16]);
    return s;
  }],

  ['carrot boat', () => {
    const s = scene(S, S, 'M');
    s.circ(4, 18, 6.6, 'Y').cloud(6, 6, 10, 'W').cloud(33, 15, 8, 'W');
    s.band(20, 35, 'B').rect(0, 20, 9, 20, 'Y').rect(1, 22, 5, 22, 'Y');
    for (const [x, y, n] of [[31, 20, 4], [0, 25, 2], [0, 30, 3], [5, 34, 6], [14, 33, 4], [33, 25, 2]]) s.rect(x, y, x + n, y, 'C');
    // a big leaf for a sail, its rib for a mast
    const mast = part().rect(14, 14, 16, 22, 'N').rect(14, 14, 14, 22, 'A').outline();
    const sail = part().poly([[15, 16], [11, 13], [9, 9], [11, 5], [15, 2], [23, 0], [28, 4], [30, 9], [29, 14], [25, 16]], 'G').outline().shade('G', 'D');
    sail.curve([16, 16], [17, 8], [23, 1], 'D').line(17, 12, 11, 8, 'D').line(18, 8, 13, 4, 'D').line(17, 13, 27, 12, 'D').line(18, 9, 28, 7, 'D').line(20, 5, 25, 3, 'D');
    sail.px('Y', [11, 7], [12, 6], [13, 6], [11, 6]);
    const tuft = part().line(5, 22, 1, 18, 'G', 2).line(5, 22, 6, 17, 'G', 2).line(5, 22, 0, 23, 'G', 1.6).outline().px('D', [2, 20], [6, 20], [6, 19], [3, 21], [5, 21]);
    const hull = part().where((x, y) => {
      if (y < 22 || x < 5 || x > 34) return false;
      const d = x < 10 ? 3 + 6 * Math.sqrt(Math.max(0, 1 - ((10 - x) / 5.5) ** 2)) : 9 * (1 - ((x - 10) / 25) ** 2.4);
      return y <= 21 + d;
    }, 'O').outline();
    hull.shade('O', 'R', { sides: 'b', depth: 2 }).rect(6, 22, 32, 23, 'Y').rect(9, 23, 26, 23, 'A');
    hull.px('R', [8, 25], [9, 25], [10, 25], [8, 28], [9, 28], [15, 25], [15, 26], [16, 27], [21, 25], [21, 26], [26, 25], [27, 25]);
    s.draw(tuft).draw(mast).draw(sail).draw(hull);
    // a lily pad drifting past
    s.draw(part().ell(29, 32.5, 5.2, 1.9, 'G').outline()).rect(26, 34, 32, 34, 'D');
    return s.draw(part().rows(27, 28, ['..W..', 'W.W.W', 'WWYWW', '.WWW.']).outline());
  }],

  ['lettuce basket', () => {
    const s = scene(S, S, 'W');
    for (let y = 4; y < 29; y += 6) s.band(y, y, 'S');
    s.band(29, 29, 'K').band(30, 35, 'B').px('C', [2, 32], [3, 32], [31, 33], [32, 33], [5, 34], [34, 31]);
    s.draw(part().arc(17.5, 18, 14.5, 15.5, 180, 360, 'A', 2).outline().shade('A', 'N'));
    // frilly leaves, each with a pale rib; the ones behind are darker
    const leaf = (cx, cy, rx, ry, ph, c = 'G') => {
      const l = frill(part(), cx, cy, rx, 12, 0.65, c, ph, ry / rx).outline();
      if (c === 'G') l.shade('G', 'D').light('G', 'Y', { sides: 't' });
      const rib = c === 'G' ? 'W' : 'G', y = Math.round(cy), x = Math.round(cx);
      l.rect(x, y - 2, x, y + 7, rib).px(rib, [x - 1, y], [x - 2, y - 1], [x + 1, y + 1], [x + 2, y], [x - 1, y + 4], [x - 2, y + 3], [x + 1, y + 5], [x + 2, y + 4]);
      return s.draw(l);
    };
    leaf(10, 11, 5, 6, 0, 'D'); leaf(25, 11, 5, 6, 1, 'D'); leaf(17.5, 8.5, 5, 6, 0.4, 'D');
    leaf(6.5, 16, 4.6, 5, 0.6); leaf(29, 16, 4.6, 5, 0.2); leaf(13, 14.5, 4.8, 6, 0); leaf(22.5, 14.5, 4.8, 6, 1);
    const b = part().poly([[5, 21], [30, 21], [27, 33], [8, 33]], 'A').outline();
    for (let y = 21, r = 0; y <= 33; y += 3, r++) for (let x = 0; x < S; x++) for (let k = 0; k < 3; k++) if (b.get(x, y + k) === 'A' && (k === 2 || (x + (r % 2) * 3) % 6 === 5)) b.set(x, y + k, 'N');
    const rim = part().rrect(3, 18, 32, 20, 1, 'A').outline().rect(4, 20, 31, 20, 'N');
    for (let x = 6; x < 32; x += 4) rim.px('N', [x, 19], [x + 1, 18]);
    const bug = part().rows(20, 10, ['.KKKK..', 'KRRKRK.', 'RKRKRKK', 'RRRKRRW', 'KKKKKKK']);
    return s.draw(b).draw(rim).draw(bug);
  }],

  ['dandelion clock', () => {
    const s = scene(S, S, 'V').band(15, 25, 'P').band(26, 35, 'M');
    for (let x = 0; x < S; x++) { if (x % 6 < 3) s.set(x, 14, 'P'); if ((x + 3) % 6 < 3) s.set(x, 25, 'M'); }
    s.ell(30, 38, 16, 7, 'D').ell(4, 38, 12, 6, 'D');
    const stem = part().curve([14, 22], [13, 29], [16, 36], 'G', 2.4).poly([[16, 36], [20, 29], [27, 27], [24, 30], [26, 32], [21, 33], [20, 36]], 'G').poly([[15, 36], [11, 31], [4, 29], [7, 32], [5, 34], [10, 34], [11, 36]], 'G').outline().shade('G', 'D');
    const cx = 14, cy = 12.5;
    const head = part().circ(cx, cy, 10.6, 'B').outline();
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8, at = (r, d = 0) => [cx + Math.cos(a + d) * r, cy + Math.sin(a + d) * r];
      head.line(...at(2), ...at(8), 'S');
      head.line(...at(8.5, -0.14), ...at(9.8, -0.2), 'W').line(...at(8.5, 0.14), ...at(9.8, 0.2), 'W').line(...at(8), ...at(10), 'W');
      if (k % 2) head.line(...at(5, -0.3), ...at(5, 0.3), 'W');
    }
    head.circ(cx, cy, 2, 'N');
    s.draw(stem).draw(head);
    for (const [x, y] of [[27, 2], [30, 10], [25, 18], [31, 21]]) s.rows(x, y, ['W.W.W', '.WWW.', '..S..', '..N..']);
    return s.px('Y', [1, 1], [34, 8], [26, 9], [2, 23], [22, 24], [25, 1]);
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
    s.circ(5, 6, 4, 'Y').circ(7, 5, 3.2, 'V').px('W', [13, 2], [1, 15], [23, 3], [34, 14], [34, 2]).twinkle(3, 20, 'W');
    s.band(27, 35, 'D').band(31, 35, 'G');
    for (let x = 0; x < S; x += 4) s.px('G', [x, 30], [x + 1, 30], [x, 29]).px('D', [x + 2, 31], [x + 1, 34]);
    const back = part().ell(16.5, 25, 12.5, 4, 'N').outline().ell(16.5, 25, 10.5, 2.4, 'K');
    const cx = 14.5;
    const mole = part().ell(cx, 15, 8.5, 9.5, 'S').rect(6, 16, 23, 28, 'S').outline();
    mole.shade('S', 'B').rect(13, 4, 13, 4, 'K').px('K', [14, 3], [15, 4], [16, 3], [13, 5]);
    for (const x of [9.5, 19.5]) mole.draw(part().circ(x, 12.5, 2.6, 'W').outline()).rect(x, 12, x + 1, 14, 'K').px('W', [x - 0.5, 12]);
    mole.rect(13, 12, 16, 12, 'K').draw(part().ell(cx, 16.5, 2.6, 1.6, 'M').outline()).px('W', [13, 16]).rect(13, 20, 16, 22, 'K').rect(14, 21, 15, 22, 'R');
    mole.px('M', [7, 17], [8, 17], [7, 18], [8, 18], [21, 17], [22, 17], [21, 18], [22, 18]);
    const front = part().where((x, y) => y <= 35 && y >= 25 + (x % 3 === 0 ? 1 : 0) - (x % 5 === 2 ? 1 : 0) && Math.abs(x - 16.5) <= 11.5 + (y - 25) * 0.55, 'N').outline();
    front.shade('N', 'U').px('A', [9, 28], [10, 28], [15, 30], [22, 27], [23, 27], [7, 32], [18, 33], [19, 33], [26, 31], [12, 33], [6, 28]).px('K', [12, 29], [19, 29], [25, 29], [10, 31], [22, 32], [15, 27]);
    s.draw(back).draw(mole);
    const greens = part();
    frond(greens, [28.5, 11], [27, 6], [24.5, 3], 1.6, 3); frond(greens, [28.5, 11], [30, 6], [32.5, 3], 1.6, 3);
    s.draw(greens.outline()).draw(carrot(28.5, 13, 28.5, 28, 3.6, { rings: [0.12, 0.6, 0.75] })).draw(front);
    const paw = (x, y, flip) => { const p = part().rows(x, y, ['.KKKKK.', 'KMMMMMK', 'KMMMMMK', 'KMKMKMK', '.K.K.K.']); return s.draw(p); };
    paw(25, 18); paw(3, 22);
    return s;
  }],

  ['carrot juice stand', () => {
    const s = scene(S, S, 'C').cloud(18, 17, 9, 'W');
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
    const jug = part().rect(8, 14, 13, 21, 'O').rect(8, 13, 14, 14, 'W').px('W', [15, 13]).rect(5, 16, 6, 16, 'W').rect(5, 17, 5, 19, 'W').rect(6, 19, 7, 19, 'W').outline().shade('O', 'R', { sides: 'r' }).rect(8, 15, 8, 19, 'W').px('Y', [10, 15], [11, 15], [10, 17]);
    const glass = (x) => part().rect(x, 17, x + 3, 21, 'O').rect(x, 17, x + 3, 17, 'W').outline().px('W', [x, 18], [x, 19]).px('R', [x + 3, 18], [x + 3, 19], [x + 3, 20], [x + 3, 21]).px('G', [x + 2, 16], [x + 3, 15], [x + 2, 17]);
    const lying = (x, y) => part().rows(x, y, ['.KKKKKKK..', 'KOOYYOOKGK', '.KKOOROKGG', '...KKKKKK.']);
    return s.draw(posts).draw(roof).draw(jug).draw(glass(16)).draw(glass(20)).draw(lying(24, 18)).draw(lying(24, 15)).draw(lying(24, 12)).draw(front);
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
    const tops = frond(part(), at(0, -1), at(-1, -4), at(-3.4, -5.6), 1.7, 3); frond(tops, at(0, -1), at(1, -4), at(3.4, -5.6), 1.7, 3);
    const c = carrot(...at(0, 0), ...at(0, 9), 3.4, { rings: [0.15, 0.4, 0.62], bulge: 2 });
    // the open end, dark inside
    box(pack, -7.4, -12, 7.4, -10.4, 'K');
    s.draw(pack).draw(tops.outline().shade('G', 'D')).draw(c);
    // seeds tumble out into a heap
    s.draw(part().ell(28, 32.5, 6.5, 3.5, 'A').rect(22, 33, 34, 33, 'A').outline());
    for (const [x, y] of [[24, 32], [27, 30], [30, 31], [28, 33], [32, 33], [25, 34], [31, 34]]) s.px('N', [x, y]).px('W', [x + 1, y]);
    for (const [x, y] of [[29, 15], [32, 18], [28, 20], [31, 23], [27, 25], [33, 27], [20, 34], [17, 31]]) s.draw(part().rect(x, y, x + 1, y + 1, 'A').outline()).px('W', [x, y]);
    return s;
  }],

  ['carrot soup', () => {
    const s = scene(S, S, 'U').stripes('R', 8, 1, { y1: 24 }).band(25, 25, 'K').band(26, 35, 'A').rect(0, 30, 35, 30, 'N');
    const bowl = part().where((x, y) => y >= 18 && y <= 31 && ((x - 16.5) / 14.5) ** 2 + ((y - 18) / 14) ** 2 <= 1, 'B').rect(11, 31, 22, 33, 'B').outline();
    bowl.shade('B', 'V', { depth: 2 }).rect(11, 32, 22, 32, 'V');
    const rim = part().ell(16.5, 17.5, 15, 5.5, 'W').outline().shade('W', 'S', { sides: 'b' }).draw(part().ell(16.5, 17.5, 12, 3.6, 'O').outline());
    rim.arc(16.5, 17.5, 7, 2, 20, 320, 'W').arc(15.5, 17.5, 3, 1, 0, 180, 'W');
    s.draw(bowl).draw(rim);
    return s;
  }],

  ['garden fork and a prize carrot', () => {
    const s = scene(S, S, 'C').cloud(15, 6, 8, 'W');
    s.band(28, 35, 'G');
    for (let x = -1; x < S; x += 6) s.draw(part().rect(x, 15, x + 3, 28, 'W').rect(x + 1, 14, x + 2, 14, 'W').outline('S').shade('W', 'S', { sides: 'r' }));
    for (let x = 1; x < S; x += 5) s.px('D', [x, 31], [x + 1, 32], [x + 2, 34]).px('G', [x, 27], [x + 1, 27], [x + 1, 26]);
    const fork = part().rrect(4, 1, 11, 7, 2, 'N').rect(7, 6, 8, 20, 'N').outline();
    fork.rect(6, 3, 9, 5, '.').px('K', [6, 3], [9, 3]).outline().shade('N', 'K', { sides: 'r' });
    const head = part().rect(6, 16, 9, 20, 'S').rect(2, 20, 13, 21, 'S');
    for (const x of [2, 5, 9, 12]) head.rect(x, 20, x + 1, 32, 'S').rect(x, 33, x, 33, 'S');
    s.draw(fork).draw(head.outline());
    const tops = part();
    frond(tops, [24, 8], [19, 6], [15, 3], 2.4, 4); frond(tops, [24, 8], [29, 6], [33, 3], 2.4, 4); frond(tops, [24, 9], [24, 5], [24, 1], 2.6, 4);
    s.draw(tops.outline().shade('G', 'D')).draw(carrot(24, 15, 24, 34, 7.4, { rings: [0.05, 0.55, 0.66, 0.8], deep: 2, bulge: 2 }));
    const ros = part().poly([[21, 20], [23, 20], [22, 28], [19, 27]], 'R').poly([[25, 20], [27, 20], [29, 27], [26, 28]], 'R').outline();
    ros.draw(frill(part(), 24, 18, 4.6, 10, 0.5, 'R').outline().shade('R', 'U')).draw(part().circ(24, 18, 2.2, 'Y').outline('U'));
    return s.draw(ros);
  }],

  ['salad bowl', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 2, y0: 2, y1: 27 }).band(28, 28, 'K').band(29, 35, 'C');
    const leaf = (cx, cy, r, ph, c) => {
      const l = frill(part(), cx, cy, r, 11, 0.7, c, ph).outline();
      if (c === 'G') l.shade('G', 'D');
      l.line(cx, cy + 5, cx, cy - 3, c === 'G' ? 'W' : 'G').px(c === 'G' ? 'W' : 'G', [cx - 1, cy], [cx - 2, cy - 1], [cx + 1, cy - 1], [cx + 2, cy - 2]);
      return s.draw(l);
    };
    leaf(17, 8, 6, 0, 'D'); leaf(8, 12, 6, 0.5, 'G'); leaf(27, 11, 6, 1, 'G');
    const slice = (x, y) => s.draw(part().circ(x, y, 3.9, 'D').outline().circ(x, y, 3, 'W')).px('G', [x - 1, y - 1], [x + 1, y - 1], [x, y + 1], [x - 2, y + 1], [x + 2, y + 1]);
    const tom = (x, y, r) => { const l = part().circ(x, y, r, 'R').outline(); crescent(l, 'R', 'U', x, y, r, r, 1.5); return s.draw(l.px('W', [x - 2, y - 2], [x - 1, y - 2])); };
    slice(17, 12); tom(9, 16, 4.2); tom(27, 16, 4.2); slice(21, 16);
    const curl = part().arc(15, 16, 3, 3, 90, 380, 'O', 2).outline();
    s.draw(curl);
    const bowl = part().where((x, y) => y >= 21 && y <= 33 && ((x - 17.5) / 15.5) ** 2 + ((y - 19) / 15) ** 2 <= 1, 'N').outline();
    const rim = part().rrect(1, 18, 34, 20, 1, 'A').outline().rect(2, 20, 33, 20, 'N');
    return s.draw(bowl).draw(rim);
  }],

  ['raspberry canes', () => {
    const s = scene(S, S, 'Y');
    s.circ(6, 6, 3, 'W').circ(31, 30, 3.6, 'W').circ(20, 33, 2, 'W');
    const cane = part().curve([2, 36], [2, 8], [35, 16], 'N', 2).outline();
    s.draw(cane);
    const leaf = (cx, cy, deg, r = 5) => {
      const l = rell(part(), cx, cy, r, r * 0.6, deg, 'G').outline().shade('G', 'D'), a = (deg * Math.PI) / 180;
      return s.draw(l.line(cx - Math.cos(a) * r * 0.8, cy - Math.sin(a) * r * 0.8, cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, 'D'));
    };
    leaf(6, 11, -120); leaf(13, 7, -60); leaf(3, 25, 100); leaf(28, 21, 40);
    const berry = (cx, cy) => {
      const l = part().ell(cx, cy, 4.6, 4, 'R').ell(cx, cy + 1.5, 3.6, 4.4, 'R').outline().shade('R', 'U');
      l.where((x, y) => l.get(x, y) === 'R' && (x + (Math.floor(y / 2) % 2) * 2) % 4 === 0 && y % 2 === 0, 'M').where((x, y) => l.get(x, y) === 'R' && (x + (Math.floor(y / 2) % 2) * 2) % 4 === 1 && y % 2 === 1, 'U');
      return s.draw(l).draw(part().rows(Math.round(cx) - 3, Math.round(cy) - 6, ['...G...', '.GGGGG.', 'G.G.G.G']));
    };
    berry(9, 21); berry(18, 18); berry(15, 29); berry(25, 29);
    const bird = part().ell(27, 9, 5.5, 4.6, 'B').circ(22.5, 6, 3.8, 'B').poly([[31, 8], [36, 3], [36, 7], [32, 11]], 'B').outline();
    return s.draw(bird);
  }],

  ['snail on a carrot top', () => {
    const s = scene(S, S, 'C').circ(5, 6, 7, 'O').circ(5, 6, 5.6, 'Y').circ(4, 5, 3, 'W');
    s.ell(28, 40, 20, 8, 'D');
    const top = frond(part(), [3, 32], [12, 20], [35, 27], 5, 9).outline().shade('G', 'D');
    top.curve([3, 32], [12, 20], [35, 27], 'D');
    s.draw(top).draw(carrot(4, 33, 1, 48, 5));
    const body = part().rrect(8, 19, 29, 22, 2, 'A').rect(27, 14, 30, 22, 'A').outline().shade('A', 'N');
    const shell = part().circ(18, 13, 7.4, 'M').outline();
    crescent(shell, 'M', 'P', 18, 13, 7.6, 7.6, 2);
    return s.draw(body).draw(shell);
  }],
];
