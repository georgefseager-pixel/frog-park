// Rhubarb: the allotment. 30 x 30.
import { scene, layer } from './draw.mjs';

const S = 30;
const part = () => layer(S, S);

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A pointed leaf from (x0, y0) to (x1, y1), `wide` pixels across at its middle.
const leaf = (l, x0, y0, x1, y1, wide, c) => {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / len2;
    if (t < 0 || t > 1) return false;
    const d = Math.abs((x - x0) * dy - (y - y0) * dx) / len, k = 1 - (2 * t - 1) ** 2;
    return d <= (wide / 2) * k ** 0.75 + 0.2;
  }, c);
};

// A sausage from (x0, y0) to (x1, y1): r0 thick at the first end, r1 at the second.
const taper = (l, x0, y0, x1, y1, r0, r1, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r0 + (r1 - r0) * t;
}, c);

// A crinkly leaf: an oval with `n` round lobes pushed out round its edge.
const crinkle = (l, cx, cy, rx, ry, c, n = 8, turn = 0) => {
  l.ell(cx, cy, rx * 0.85, ry * 0.85, c);
  for (let i = 0; i < n; i++) {
    const a = turn + (i * 2 * Math.PI) / n;
    l.ell(cx + Math.cos(a) * rx * 0.68, cy + Math.sin(a) * ry * 0.68, rx * 0.36, ry * 0.36, c);
  }
  return l;
};

// A heart-shaped leaf whose stalk joins at (x, y) and whose tip points along `deg`
// (270 = straight up): `len` long and `wide` across.
const heartLeaf = (l, x, y, len, wide, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), r = wide / 4;
  return l.where((px, py) => {
    const dx = px - x, dy = py - y, u = dx * co + dy * si, v = -dx * si + dy * co;
    if (Math.hypot(u - r * 0.7, Math.abs(v) - r) <= r + 0.3) return true;
    if (u < r * 0.7 || u > len) return false;
    return Math.abs(v) <= (wide / 2 + 0.3) * (1 - (u - r * 0.7) / (len - r * 0.7)) ** 0.75;
  }, c);
};

export const pictures = [
  ['rhubarb stalks', () => {
    const s = scene(S, S, 'Y').dots('W', 6, 6, { x0: 2, y0: 2 });
    const mk = (x, y, len, wide, deg) => heartLeaf(part(), x, y, len, wide, deg, 'G').outline().edge('G', 'D', 'br', { against: 'K' });
    const lf = mk(7, 13, 11, 11, 250), rf = mk(22, 13, 11, 11, 290), mf = mk(14.5, 10.5, 10, 12, 270);
    lf.line(7, 12, 4, 5, 'M').px('D', [3, 9], [4, 10], [8, 7], [7, 8]);
    rf.line(22, 12, 25, 5, 'M').px('D', [26, 9], [25, 10], [21, 7], [22, 8]);
    mf.line(14, 9, 14, 3, 'M').px('D', [11, 5], [12, 6], [17, 5], [16, 6], [10, 8], [11, 9], [18, 8], [17, 9]);
    const stalk = (x0, y0, x1, y1) => {
      const l = taper(part(), x0, y0, x1, y1, 2, 1.7, 'R').outline();
      l.edge('R', 'M', 'l', { against: 'K' }).edge('R', 'U', 'r', { against: 'K' });
      l.where((x, y) => y > y0 && 'RMU'.includes(l.get(x, y) || '.'), 'W').where((x, y) => y === y0 && 'RU'.includes(l.get(x, y) || '.'), 'M');
      return l;
    };
    const s1 = stalk(10, 26, 7, 13), s3 = stalk(19, 26, 22, 13), s2 = stalk(14.5, 27, 14.5, 10);
    const tie = part().rect(8, 20, 21, 21, 'A').outline();
    tie.rect(8, 21, 21, 21, 'N').rect(14, 20, 15, 21, 'N').px('A', [14, 20]);
    const tails = part().px('A', [13, 23], [12, 24], [12, 25], [16, 23], [17, 24], [18, 25]);
    return s.draw(lf).draw(rf).draw(s1).draw(s3).draw(mf).draw(s2).draw(tie).draw(tails);
  }],

  ['flat cap', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2, y1: 20 }).band(24, 29, 'A').band(24, 24, 'W');
    const shadow = part().ell(15, 25.5, 13, 1.4, 'N');
    const peak = part().poly([[0.5, 21], [2, 19], [7, 18], [14, 19.5], [14, 22], [3, 23]], 'N').outline();
    peak.swap('N', 'U').rect(2, 19, 8, 19, 'N');
    const crown = part().poly([[5, 20], [5, 17], [7, 13], [11, 10], [16, 8], [21, 7.5], [25, 9], [27.5, 12.5], [28, 17], [27, 20.5], [16, 21.5]], 'N').outline();
    crown.where((x, y) => crown.get(x, y) === 'N' && (Math.floor(x / 4) % 2 ? (x + y) % 4 === 0 : (x - y + 40) % 4 === 0), 'U');
    crown.edge('N', 'U', 'br', { against: 'K' }).edge('N', 'A', 't', { against: 'K' });
    return s.draw(shadow).draw(peak).draw(crown);
  }],

  ['flat cap b', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2, y1: 20 }).band(24, 29, 'A').band(24, 24, 'W');
    const shadow = part().ell(15, 25.5, 13, 1.4, 'N');
    const peak = part().poly([[0.5, 21], [2, 19], [7, 18], [14, 19.5], [14, 22], [3, 23]], 'N').outline();
    peak.swap('N', 'U').rect(2, 19, 8, 19, 'N');
    const crown = part().poly([[5, 20], [5, 17], [7, 13], [11, 10], [16, 8], [21, 7.5], [25, 9], [27.5, 12.5], [28, 17], [27, 20.5], [16, 21.5]], 'N').outline();
    crown.edge('N', 'U', 'br', { against: 'K', depth: 2 });
    crown.curve([20, 7], [12, 12], [8, 20], 'U').curve([21, 7], [20, 14], [17, 21], 'U').curve([22, 7], [27, 12], [26, 20], 'U');
    crown.edge('N', 'A', 't', { against: 'K' });
    const button = part().rect(20, 6, 22, 6, 'U').outline();
    return s.draw(shadow).draw(peak).draw(crown).draw(button);
  }],

  ['flat cap c', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2, y1: 20 }).band(24, 29, 'A').band(24, 24, 'W');
    const shadow = part().ell(15, 26, 12, 1.4, 'N');
    const peak = part().ell(14.5, 20.5, 10, 4.6, 'U').outline();
    peak.arc(14.5, 20.5, 9, 3.6, 20, 160, 'N');
    const crown = part().ell(14.5, 12.5, 13, 8.5, 'N').outline();
    crown.where((x, y) => crown.get(x, y) === 'N' && (Math.floor(x / 4) % 2 ? (x + y) % 4 === 0 : (x - y + 40) % 4 === 0), 'U');
    crown.edge('N', 'U', 'br', { against: 'K' }).edge('N', 'A', 't', { against: 'K' });
    const button = part().rect(14, 8, 15, 9, 'U').outline();
    return s.draw(shadow).draw(peak).draw(crown).draw(button);
  }],

  ['rhubarb crumble', () => {
    const s = scene(S, S, 'B').band(21, 29, 'W');
    s.where((x, y) => y >= 21 && (x % 4 < 2) !== (y % 4 < 2), 'M').where((x, y) => y >= 21 && x % 4 < 2 && y % 4 < 2, 'R');
    const steam = part().rows(5, 0, ['.W..', '..W.', '..W.', '.W..', 'W...']).rows(12, 0, ['..W.', '.W..', '.W..', '..W.']);
    const dish = part().ell(14.5, 16, 13, 5.5, 'W').poly([[1.5, 16], [27.5, 16], [24.5, 25], [4.5, 25]], 'W').ell(14.5, 24.5, 10, 2, 'W').outline();
    dish.edge('W', 'S', 'br', { against: 'K', depth: 2 });
    dish.arc(14.5, 16, 13, 5.5, 0, 360, 'B').ell(14.5, 16, 12, 4.5, 'R');
    dish.px('M', [4, 17], [8, 19], [13, 20], [22, 19], [25, 17]);
    const top = part().ell(14.5, 15, 11.5, 4.5, 'A');
    for (const [x, y, r] of [[6, 13.5, 2.6], [10, 11, 3], [14.5, 10, 3.2], [19, 11, 3], [23, 13.5, 2.6]]) top.circ(x, y, r, 'A');
    top.where((x, y) => y >= 16 && ((x - 14.5) / 11) ** 2 + ((y - 15.5) / 3.6) ** 2 > 1, '.').outline();
    top.shade('A', 'O');
    top.px('O', [7, 12], [8, 12], [11, 10], [12, 9], [16, 9], [17, 10], [10, 14], [11, 14], [14, 13], [15, 13], [8, 16], [20, 12], [21, 12], [22, 15], [23, 15]);
    top.px('N', [9, 13], [14, 11], [19, 10], [12, 12], [17, 13], [6, 15], [23, 13], [20, 14]);
    top.px('W', [9, 9], [13, 8], [5, 13], [18, 9]);
    top.ell(15.5, 17, 4.6, 2.4, 'K').ell(15.5, 17.4, 3.6, 1.7, 'R').px('M', [13, 17], [14, 17], [17, 18], [15, 16]).px('U', [16, 17], [18, 17], [14, 18], [12, 18], [16, 19]);
    const spoon = part().line(18, 16, 26, 8, 'S', 2.2).outline();
    spoon.px('W', [21, 12], [22, 11], [23, 10], [24, 9]);
    return s.draw(steam).draw(dish).draw(top).draw(spoon);
  }],

  ['mug of tea', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2, y1: 20 }).band(22, 29, 'A').band(22, 22, 'W');
    const steam = part().rows(7, 0, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.']).rows(13, 0, ['.W..', '..W.', '...W', '...W', '..W.']);
    const handle = part().arc(20.5, 15.5, 4.6, 5, -90, 90, 'W', 3).outline();
    handle.edge('W', 'S', 'b', { against: 'K' });
    const mug = part().rect(4, 9, 19, 23, 'W').ell(11.5, 23, 7.9, 2.6, 'W').ell(11.5, 9, 7.9, 2.6, 'W').outline();
    const f = (x) => Math.round(2.4 * Math.sqrt(Math.max(0, 1 - ((x - 11.5) / 8.4) ** 2)));
    mug.where((x, y) => mug.get(x, y) === 'W' && y - f(x) >= 12 && (y - f(x) - 12) % 4 < 2 && y - f(x) < 22, 'B');
    mug.edge('B', 'V', 'r', { against: 'K', depth: 2 }).edge('W', 'S', 'r', { against: 'K', depth: 2 });
    mug.ell(11.5, 9, 6.8, 1.8, 'N').px('A', [7, 9], [8, 8], [9, 8]);
    const bis = part().circ(23.5, 22.5, 4.4, 'A').circ(27.5, 19.5, 1.8, '.').outline();
    bis.shade('A', 'N').px('N', [21, 21], [24, 20], [23, 23], [26, 23], [21, 25], [24, 25]);
    const crumbs = part().px('N', [18, 27], [28, 27], [16, 28]);
    return s.draw(steam).draw(handle).draw(mug).draw(bis).draw(crumbs);
  }],

  ['yorkshire pudding', () => {
    const s = scene(S, S, 'B').stripes('V', 8, 2);
    const plate = part().ell(14.5, 23, 13.5, 5.5, 'W').outline();
    plate.shade('W', 'S').arc(14.5, 22.5, 10.5, 3.6, 20, 160, 'S');
    const pud = part().ell(14.5, 14.5, 11.5, 4, 'O').poly([[3, 14.5], [26, 14.5], [23, 24], [6, 24]], 'O').ell(14.5, 23.5, 8.5, 2.2, 'O');
    for (const [x, y, r] of [[5.5, 12, 2.6], [8.5, 9.5, 2.6], [12.5, 10.8, 2.4], [16.5, 10.4, 2.4], [20, 11, 2.6], [23.5, 12.4, 2.5]]) pud.circ(x, y, r, 'O');
    pud.outline();
    pud.edge('O', 'N', 'br', { against: 'K', depth: 2 }).edge('O', 'Y', 't', { against: 'K' });
    pud.ell(14.5, 14, 9.5, 3.6, 'A').ell(14.5, 15, 8.2, 2.6, 'N').arc(14.5, 15, 9.5, 3.6, 15, 165, 'Y');
    pud.px('W', [9, 15], [10, 15], [11, 14]);
    pud.rect(11, 18, 13, 21, 'N').px('N', [12, 22]).px('A', [11, 19]);
    pud.line(7, 19, 8, 23, 'N').line(18, 20, 18, 23, 'N').line(22, 19, 21, 22, 'N');
    const boat = part().ell(22, 4, 4.6, 2.8, 'W').poly([[14.5, 3.5], [19, 2], [19, 6]], 'W').arc(26.5, 4, 2, 2.2, -90, 90, 'W').outline();
    boat.shade('W', 'S').rect(18, 2, 25, 2, 'N');
    const pour = part().line(15, 5, 14.5, 13, 'N', 2);
    const peas = part();
    for (const [x, y] of [[3, 23], [6, 26], [26, 24], [22, 27]]) peas.rect(x - 1, y - 1, x + 1, y + 1, 'G').px('W', [x - 1, y - 1]).px('D', [x + 1, y + 1], [x, y + 1], [x + 1, y]);
    peas.outline();
    return s.draw(plate).draw(pud).draw(pour).draw(boat).draw(peas);
  }],

  ['garden shed', () => {
    const s = scene(S, S, 'C').band(23, 29, 'G');
    s.circ(25, 3.5, 2.6, 'Y').cloud(5, 7, 8, 'W').poly([[8, 26], [15, 26], [18, 29], [5, 29]], 'A');
    const bush = part().circ(2, 21.5, 2.4, 'G').circ(0, 23, 2, 'G').outline();
    bush.px('Y', [1, 21], [3, 22]).px('W', [2, 20], [0, 23]);
    const wall = part().rect(5, 13, 24, 25, 'A').poly([[14.5, 4], [5, 13], [24, 13]], 'A').outline();
    for (let x = 7; x <= 23; x += 3) wall.where((xx, y) => xx === x && wall.get(xx, y) === 'A', 'N');
    wall.rect(8, 15, 14, 25, 'R').rect(8, 15, 14, 15, 'K').rect(7, 15, 7, 25, 'K').rect(15, 15, 15, 25, 'K').px('Y', [13, 20], [13, 21]);
    wall.rect(8, 17, 9, 17, 'K').rect(8, 23, 9, 23, 'K');
    wall.rect(17, 15, 22, 20, 'K').rect(18, 16, 21, 19, 'C').rect(18, 17, 21, 17, 'W').px('W', [18, 16]).rect(17, 21, 22, 21, 'N');
    const roof = part().poly([[14.5, 2], [1, 12], [1, 15.4], [14.5, 5.5], [28, 15.4], [28, 12]], 'S').outline();
    roof.edge('S', 'V', 'b');
    const pot = part().poly([[24, 22], [28, 22], [27, 26], [25, 26]], 'R').outline();
    pot.px('G', [26, 20], [25, 19], [27, 19], [26, 19]).px('Y', [26, 18]).px('K', [26, 21]);
    return s.draw(bush).draw(wall).draw(roof).draw(pot).px('Y', [2, 27], [22, 28]).px('W', [20, 27], [1, 28], [28, 28]);
  }],
];
