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
    const lf = mk(7, 13, 10, 13, 255), rf = mk(22, 13, 10, 13, 285), mf = mk(14.5, 10.5, 10, 13, 270);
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
    peak.edge('N', 'U', 'b', { depth: 2 }).rect(2, 19, 7, 19, 'A');
    const crown = part().poly([[5, 20], [5, 17], [7, 13], [11, 10], [16, 8], [21, 7.5], [25, 9], [27.5, 12.5], [28, 17], [27, 20.5], [16, 21.5]], 'N').outline();
    crown.where((x, y) => crown.get(x, y) === 'N' && (Math.floor(x / 4) % 2 ? (x + y) % 4 === 0 : (x - y + 40) % 4 === 0), 'U');
    crown.edge('N', 'U', 'br', { against: 'K' }).edge('N', 'A', 't', { against: 'K' }).edge('U', 'A', 't', { against: 'K' });
    crown.rows(21, 14, ['.W.', 'WAW', '.W.']).px('K', [22, 17]).px('G', [21, 17], [23, 17]);
    return s.draw(shadow).draw(peak).draw(crown);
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
    top.ell(15.5, 17, 4.6, 2.4, 'K').ell(15.5, 17.4, 3.6, 1.7, 'R').px('M', [13, 17], [14, 17], [17, 18], [15, 16]).px('U', [16, 17], [18, 17], [14, 18], [12, 18], [16, 19], [13, 16], [17, 16]);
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
    pud.ell(14.5, 14, 9.5, 3.6, 'Y').ell(14.5, 15, 8.2, 2.6, 'N').arc(14.5, 15, 9.5, 3.6, 15, 165, 'Y');
    pud.px('W', [9, 15], [10, 15], [11, 14]);
    pud.rect(11, 18, 13, 21, 'N').px('N', [12, 22]);
    pud.line(7, 19, 8, 23, 'N').line(18, 20, 18, 23, 'N').line(22, 19, 21, 22, 'N');
    const boat = part().ell(22, 4, 4.6, 2.8, 'W').poly([[14.5, 3.5], [19, 2], [19, 6]], 'W').arc(26.5, 4, 2, 2.2, -90, 90, 'W').outline();
    boat.shade('W', 'S').rect(18, 2, 25, 2, 'N');
    const pour = part().line(15, 5, 14.5, 13, 'N', 2);
    const peas = part();
    for (const [x, y] of [[3, 23], [6, 26], [26, 24], [22, 27]]) peas.rect(x - 1, y - 1, x + 1, y + 1, 'G').px('D', [x + 1, y + 1], [x, y + 1]);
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

  ['carrot', () => {
    const s = scene(S, S, 'C').band(11, 29, 'N').band(11, 11, 'G');
    s.cloud(5, 6, 8, 'W').rect(22, 3, 27, 4, 'W').rect(23, 2, 25, 2, 'W');
    s.px('G', [1, 10], [5, 10], [8, 10], [21, 10], [25, 10], [28, 10]);
    s.px('A', [3, 15], [4, 15], [24, 20], [25, 20], [25, 21], [6, 27], [23, 14], [26, 27], [27, 27], [8, 20]);
    s.px('M', [2, 22], [3, 21], [4, 21], [5, 22], [6, 23], [7, 23], [8, 22]).px('K', [2, 21]);
    const frond = ['...G...', '..GGG..', '.GGGGG.', '..GGG..', '.GGGGG.', 'GGGGGGG', '..GGG..', '.GGGGG.', 'GGGGGGG', '..GGG..', '...G...', '...G...'];
    const tops = part();
    frond.forEach((row, i) => tops.rows(11 - Math.round((11 - i) * 0.6) - 3, i + 1, [row]).rows(18 + Math.round((11 - i) * 0.6) - 3, i + 1, [row]));
    tops.rows(11, 0, frond).rect(13, 11, 16, 12, 'G').outline();
    tops.shade('G', 'D');
    const c = taper(part(), 14.5, 16.5, 14.5, 28, 6.5, 0.6, 'O').outline();
    c.edge('O', 'Y', 'l', { against: 'K' }).edge('O', 'N', 'r', { against: 'K' });
    c.rect(9, 13, 11, 13, 'N').rect(17, 22, 19, 22, 'N').rect(11, 24, 12, 24, 'N').rect(16, 12, 18, 12, 'N').rect(14, 26, 15, 26, 'N');
    c.face(14.5, 17, { gap: 5, blush: 'M' });
    return s.draw(tops).draw(c);
  }],

  ['leek', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 2, y0: 2 });
    const l1 = leaf(part(), 14, 17, 19, -1, 7, 'D').outline();
    l1.line(16, 13, 18, 3, 'G');
    const l3 = leaf(part(), 14, 16, 31, 12, 7, 'D').outline();
    l3.line(18, 15, 28, 13, 'G');
    const l2 = leaf(part(), 13, 17, 29, 1, 8, 'G').outline();
    l2.shade('G', 'D').line(18, 12, 26, 4, 'D');
    const shaft = taper(part(), 6, 24, 16, 14, 3.5, 3, 'W').outline();
    const t = (x, y) => (x - 6 + (24 - y)) / 20;
    shaft.swap('W', 'G', (x, y) => t(x, y) > 0.82).swap('W', 'Y', (x, y) => t(x, y) > 0.62);
    shaft.edge('W', 'S', 'br', { against: 'K' }).edge('Y', 'G', 'br', { against: 'K' }).edge('G', 'D', 'br', { against: 'K' });
    shaft.line(6, 22, 12, 16, 'S');
    const roots = part().line(3, 26, 0, 27, 'N').line(3, 27, 1, 29, 'N').line(4, 27, 4, 29, 'N').line(5, 27, 7, 29, 'N');
    return s.draw(l1).draw(l3).draw(l2).draw(roots).draw(shaft);
  }],

  ['potato', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2, y1: 22 }).band(24, 29, 'N');
    s.px('A', [2, 26], [3, 26], [9, 28], [17, 27], [18, 27], [27, 28]).px('K', [6, 27], [13, 28], [22, 28], [28, 26]);
    const small = part().ell(24, 22.5, 3.8, 3, 'A').outline();
    small.shade('A', 'O').px('N', [23, 22], [26, 23]).px('W', [22, 21]);
    const sprout = part().line(18, 6, 19, 2, 'G').rows(20, 1, ['.GG', 'GGG', 'GG.']).rows(15, 2, ['.W.', 'WOW', '.W.']).outline();
    const p = part();
    rell(p, 14, 15, 11, 8.5, -12, 'A');
    p.circ(20, 11.5, 5, 'A').circ(8, 18.5, 5.5, 'A').outline();
    p.edge('A', 'O', 'br', { against: 'K', depth: 2 });
    p.px('N', [6, 13], [7, 13], [21, 8], [22, 8], [23, 17], [24, 17], [9, 22], [10, 22], [18, 21]);
    p.face(14.5, 15, { gap: 6, blush: 'O' }).glint(8, 11, 'W', 3);
    return s.draw(small).draw(sprout).draw(p);
  }],

  ['onion', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 2, y0: 2, y1: 22 }).band(25, 29, 'A').band(25, 25, 'W');
    const on = part().circ(12, 16, 9, 'O');
    taper(on, 12, 9, 12.5, 2.5, 4, 0.8, 'O').rect(9, 25, 15, 25, 'O').outline();
    on.edge('O', 'N', 'br', { against: 'K', depth: 2 });
    on.arc(12, 16, 5, 9, 100, 260, 'N').arc(12, 16, 5, 9, -80, 80, 'N').arc(12, 16, 7.5, 8, 160, 235, 'Y');
    on.swap('O', 'A', (x, y) => y <= 4).px('A', [10, 26], [12, 26], [14, 26]).px('N', [11, 26], [13, 26]);
    on.face(12, 17, { gap: 5, blush: 'M' });
    const half = part().circ(22.5, 21.5, 5.2, 'W').outline();
    half.edge('W', 'O', 'tlbr', { against: 'K' }).arc(22.5, 21.5, 3, 3, 0, 360, 'S').px('S', [22, 21], [23, 22]).px('Y', [22, 22], [23, 21]);
    return s.draw(on).draw(half);
  }],

  ['cabbage', () => {
    const s = scene(S, S, 'W').stripes('C', 8, 3);
    const outer = crinkle(part(), 14.5, 16, 14.5, 12.5, 'G', 9, 0.35).outline();
    outer.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    for (let i = 0; i < 9; i++) {
      const a = 0.35 + (i * 2 * Math.PI) / 9, b = a + Math.PI / 9;
      outer.line(14.5 + Math.cos(a) * 9, 16 + Math.sin(a) * 8, 14.5 + Math.cos(a) * 12.5, 16 + Math.sin(a) * 10.6, 'Y');
      outer.line(14.5 + Math.cos(b) * 8, 16 + Math.sin(b) * 7, 14.5 + Math.cos(b) * 12, 16 + Math.sin(b) * 10, 'K');
    }
    const head = part().circ(14.5, 14.5, 8.5, 'G').outline();
    head.shade('G', 'D', { depth: 2 });
    head.curve([8, 9], [18, 13], [12, 22], 'D').curve([21, 9], [14, 15], [19, 22], 'D');
    head.curve([10, 11], [8, 15], [9, 18], 'Y').px('Y', [11, 9], [12, 8], [13, 8]);
    const bug = part().rect(21, 22, 24, 24, 'R').rect(22, 21, 23, 25, 'R').outline();
    bug.px('K', [22, 22], [24, 23], [22, 24]).rect(25, 22, 25, 24, 'K').px('W', [25, 22]);
    return s.draw(outer).draw(head).draw(bug);
  }],

  ['peas in a pod', () => {
    const s = scene(S, S, 'W').dots('M', 6, 6, { x0: 2, y0: 2 });
    const A = [0.5, 20.5], B = [28.5, 9], at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const pod = leaf(part(), ...A, ...B, 15, 'D').outline();
    pod.edge('D', 'G', 't', { against: 'K', depth: 2 });
    for (const [t, r] of [[0.11, 1.9], [0.29, 2.6], [0.5, 3.3], [0.71, 2.6], [0.89, 1.9]]) {
      const [fx, fy] = at(t), x = Math.round(fx * 2) / 2, y = Math.round(fy * 2) / 2;
      pod.circ(x, y, r, 'G').px('Y', [Math.round(x - r * 0.5), Math.round(y - r * 0.55)]);
    }
    pod.px('K', [13, 14], [16, 14], [14, 16], [15, 16]).px('K', [8, 17], [10, 17]).px('K', [20, 12], [22, 12]);
    const curl = part().arc(4.5, 9, 2.6, 2.6, 30, 330, 'G').line(6, 10, 2, 18, 'G').outline('D');
    const loose = part().circ(22.5, 23.5, 2.7, 'G').circ(15, 26, 1.9, 'G').outline();
    loose.shade('G', 'D').px('Y', [21, 22], [14, 25]);
    const bloom = part().rows(22, 1, ['.PP.PP.', 'PPPPPPP', '.PPWPP.', '..PPP..']).outline();
    bloom.px('M', [25, 2], [24, 4], [26, 4]);
    return s.draw(curl).draw(bloom).draw(pod).draw(loose);
  }],

  ['tomatoes on the vine', () => {
    const s = scene(S, S, 'V').dots('B', 6, 6, { x0: 2, y0: 2 });
    const vine = part().curve([0, 4], [14, 1], [29, 5], 'G', 2).line(7.5, 3, 7.5, 9, 'G', 2).line(21.5, 3, 21.5, 8, 'G', 2).line(14.5, 2, 14.5, 17, 'G', 2).outline();
    vine.shade('G', 'D');
    const tom = (cx, cy) => {
      const l = part().ell(cx, cy, 6.3, 5.8, 'R').outline();
      l.shade('R', 'U', { depth: 2 }).glint(Math.round(cx - 4), Math.round(cy - 2), 'W', 3).px('M', [Math.round(cx - 3), Math.round(cy - 3)], [Math.round(cx - 2), Math.round(cy - 3)]);
      l.rows(Math.round(cx - 3.5), Math.round(cy - 6), ['.G.GG.G.', '..GGGG..', 'GGGGGGGG', '..G..G..']).px('D', [Math.round(cx - 0.5), Math.round(cy - 5)], [Math.round(cx + 0.5), Math.round(cy - 5)]);
      return l;
    };
    const lf = leaf(part(), 23, 3, 31, -2, 6, 'G').outline();
    return s.draw(lf).draw(vine).draw(tom(7.5, 14.5)).draw(tom(21.5, 13.5)).draw(tom(14.5, 22.5));
  }],

  ['prize pumpkin', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 9, y1: 22 }).band(25, 29, 'W').band(25, 25, 'S');
    const sag = (x) => Math.round(1 + 2.2 * (1 - ((x - 14.5) / 14.5) ** 2));
    for (let x = 0; x < S; x++) s.px('K', [x, sag(x)]);
    ['R', 'Y', 'B', 'W', 'R', 'Y'].forEach((c, i) => { const x = 2 + i * 5, y = sag(x + 1) + 1; s.rect(x, y, x + 3, y, c).rect(x, y + 1, x + 3, y + 1, c).rect(x + 1, y + 2, x + 2, y + 3, c); });
    const pk = part().ell(14.5, 17.5, 12.5, 8.2, 'O').outline();
    pk.edge('O', 'R', 'br', { against: 'K' });
    pk.arc(14.5, 17.5, 4, 8.2, 0, 360, 'R').arc(14.5, 17.5, 8.6, 8.2, 0, 360, 'R');
    pk.arc(14.5, 17.5, 10.8, 6.6, 175, 245, 'Y').arc(14.5, 17.5, 6.4, 7, 185, 250, 'Y').arc(14.5, 17.5, 2, 7, 195, 255, 'Y');
    const stem = part().poly([[13, 10], [16, 10], [18, 6], [15, 6]], 'G').outline();
    stem.shade('G', 'D');
    const tails = part().rect(18, 22, 20, 28, 'B').rect(22, 22, 24, 28, 'B').px('.', [19, 28], [23, 28]).outline();
    const ros = crinkle(part(), 21, 19.5, 4.2, 4.2, 'B', 8).outline();
    ros.circ(21, 19.5, 2, 'W').px('Y', [21, 19], [20, 20], [22, 20], [21, 20], [21, 21]);
    return s.draw(pk).draw(stem).draw(tails).draw(ros);
  }],

  ['beetroot', () => {
    const s = scene(S, S, 'A').dots('W', 6, 6, { x0: 2, y0: 2 });
    const mk = (x0, y0, x1, y1, w) => {
      const l = leaf(part(), x0, y0, x1, y1, w, 'G').outline();
      l.shade('G', 'D').line(x0, y0, x0 + (x1 - x0) * 0.8, y0 + (y1 - y0) * 0.8, 'R');
      return l;
    };
    const ll = mk(11, 10, 0, 3, 8), lr = mk(18, 10, 29, 3, 8), lm = mk(14.5, 10, 14.5, -2, 9);
    const stalks = part().line(11, 10, 13, 13, 'R', 2).line(18, 10, 16, 13, 'R', 2).line(14.5, 9, 14.5, 13, 'R', 2).outline();
    const b = part().circ(14.5, 19, 8, 'U');
    taper(b, 14.5, 25, 15.5, 29.5, 2.6, 0.4, 'U').outline();
    b.arc(14.5, 19, 6, 6, 180, 265, 'R').px('M', [9, 16], [9, 17], [10, 15], [10, 14], [11, 13]).rect(11, 25, 13, 25, 'R').rect(16, 24, 18, 24, 'R').px('R', [13, 27], [14, 27]);
    b.edge('U', 'K', 'r', { against: 'K' });
    return s.draw(ll).draw(lr).draw(lm).draw(stalks).draw(b);
  }],

  ['sweetcorn', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    const hl = leaf(part(), 13, 30, 0, 9, 9, 'G').outline(), hr = leaf(part(), 16, 30, 29, 9, 9, 'G').outline();
    hl.shade('G', 'D').line(11, 26, 4, 14, 'D');
    hr.shade('G', 'D').line(18, 26, 25, 14, 'D');
    const silk = part().rows(11, 0, ['N.N..N.N', '.N.NN.N.', '..NNNN..', '..NNNN..']);
    const cob = taper(part(), 14.5, 20, 14.5, 7, 6, 3.6, 'Y').outline();
    cob.where((x, y) => cob.get(x, y) === 'Y' && ((x - 9) % 3 === 2 || (y + (Math.floor((x - 9) / 3) % 2)) % 3 === 0), 'O');
    cob.edge('Y', 'O', 'r', { against: 'K' }).px('W', [12, 6], [9, 11], [12, 12], [9, 17], [15, 9], [12, 18]);
    const front = part().poly([[7, 19], [14.5, 24], [22, 19], [20, 29], [9, 29]], 'G').outline();
    front.shade('G', 'D').line(14, 25, 14, 29, 'D');
    return s.draw(silk).draw(hl).draw(hr).draw(cob).draw(front);
  }],

  ['radishes', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 2, y0: 2 });
    const rad = (cx, cy, r, lean) => {
      const l = part().circ(cx, cy, r, 'R');
      taper(l, cx, cy + r - 1, cx + lean, cy + r + 4, 1.5, 0.3, 'R').outline();
      l.edge('R', 'U', 'r', { against: 'K' }).glint(Math.round(cx - r * 0.6), Math.round(cy - r * 0.5), 'M', 3);
      l.where((x, y) => y > cy + r * 0.5 && 'RU'.includes(l.get(x, y) || '.'), 'W').where((x, y) => y === Math.ceil(cy + r * 0.5) && l.get(x, y) === 'W', 'M');
      return l;
    };
    const mk = (cx, cy, turn) => { const l = crinkle(part(), cx, cy, 5.5, 4.5, 'G', 7, turn).outline(); return l.edge('G', 'D', 'br', { against: 'K' }); };
    const stems = part().line(6.5, 16, 13, 10, 'G', 2).line(22.5, 16, 16, 10, 'G', 2).line(14.5, 15, 14.5, 9, 'G', 2).outline();
    const la = mk(6.5, 6, 0.2).line(11, 9, 5, 5, 'D'), lb = mk(22.5, 6, 0.6).line(18, 9, 24, 5, 'D'), lc = mk(14.5, 4.5, 0.4).line(14, 8, 14, 2, 'D');
    return s.draw(la).draw(lb).draw(lc).draw(stems).draw(rad(6.5, 21, 4.6, -1)).draw(rad(22.5, 21, 4.6, 1)).draw(rad(14.5, 20.5, 5.4, 0));
  }],

  ['turnip', () => {
    const s = scene(S, S, 'O').stripes('Y', 8, 2);
    const mk = (x0, y0, x1, y1, w) => { const l = leaf(part(), x0, y0, x1, y1, w, 'G').outline(); l.shade('G', 'D').line(x0, y0, x0 + (x1 - x0) * 0.8, y0 + (y1 - y0) * 0.8, 'D'); return l; };
    const ll = mk(13, 11, 3, 2, 8), lr = mk(16, 11, 26, 2, 8), lm = mk(14.5, 11, 14.5, -2, 9);
    const t = part().ell(14.5, 17.5, 10.5, 8, 'W');
    taper(t, 14.5, 24, 14.5, 29.5, 3, 0.4, 'W').outline();
    t.swap('W', 'P', (x, y) => y <= 14 + Math.round(1.2 * Math.sin(x * 0.9)));
    t.edge('W', 'S', 'br', { against: 'K', depth: 2 }).edge('P', 'V', 'r', { against: 'K', depth: 2 }).glint(7, 12, 'M', 3);
    t.face(14.5, 19, { gap: 6, blush: 'M' });
    return s.draw(ll).draw(lr).draw(lm).draw(t);
  }],

  ['mushrooms', () => {
    const s = scene(S, S, 'Y').band(23, 29, 'G');
    for (let x = 0; x < S; x++) { if (x % 3 === 0) s.px('G', [x, 22]); if (x % 5 === 1) s.px('G', [x, 21], [x, 22]); }
    s.px('D', [2, 26], [3, 25], [8, 27], [18, 26], [19, 25], [27, 27], [26, 26], [14, 28]).twinkle(24, 5, 'W').twinkle(3, 9, 'W').px('W', [19, 2], [28, 11]);
    const shroom = (cx, top, rx, ry, sw, base) => {
      const stem = part().rect(Math.ceil(cx - sw), top + ry, Math.floor(cx + sw), base, 'W').ell(cx, base, sw + 1, 1.5, 'W').outline();
      stem.edge('W', 'S', 'r', { against: 'K', depth: sw > 2 ? 2 : 1 });
      const cap = part().ell(cx, top + ry, rx, ry, 'N').where((x, y) => y > top + ry, '.').ell(cx, top + ry + 0.5, rx, ry * 0.3, 'N').outline();
      cap.edge('N', 'U', 'br', { against: 'K', depth: rx > 6 ? 2 : 1 });
      cap.ell(cx, top + ry + 1.2, rx - 2, ry * 0.2, 'A').arc(cx, top + ry, rx - 2.5, ry - 2, 195, 250, 'A');
      return stem.draw(cap);
    };
    const big = shroom(12, 2, 10.5, 8.5, 3, 24), mid = shroom(23, 12, 5.5, 4.5, 1.5, 25), wee = shroom(3.5, 17, 3.6, 3, 0.6, 25);
    big.face(12, 18, { gap: 4, blush: null });
    return s.draw(mid).draw(wee).draw(big);
  }],

  ['runner beans', () => {
    const s = scene(S, S, 'C').band(26, 29, 'N');
    s.cloud(24, 7, 8, 'W').px('A', [2, 28], [3, 28], [12, 27], [21, 28], [27, 27]);
    const canes = part();
    for (const bx of [3, 10.5, 18.5, 26]) canes.line(14.5 + (14.5 - bx) * 0.14, 0, bx, 27, 'A');
    canes.outline().rect(13, 3, 16, 4, 'N');
    const vine = part();
    for (const [x, y] of [[12, 9], [16.5, 10], [9, 16], [14, 15.5], [19, 16.5], [6, 22.5], [10.5, 22], [15, 23], [19.5, 22], [24, 23]]) vine.circ(x, y, 2.3, 'G');
    vine.outline().shade('G', 'D');
    vine.px('R', [12, 8], [13, 8], [17, 10], [9, 15], [10, 15], [19, 16], [14, 16], [6, 22], [7, 22], [15, 22], [24, 22], [20, 23]);
    const pods = part().rect(11, 12, 11, 15, 'D').rect(17, 12, 17, 16, 'D').rect(8, 18, 8, 21, 'D').rect(16, 18, 16, 21, 'D').rect(21, 19, 21, 22, 'D').rect(13, 18, 13, 20, 'D');
    return s.draw(canes).draw(pods).draw(vine);
  }],

  ['scarecrow', () => {
    const s = scene(S, S, 'C').band(24, 29, 'G');
    s.cloud(5, 7, 8, 'W');
    for (let x = 1; x < S; x += 4) s.px('Y', [x, 24], [x, 25], [x + 1, 23]);
    const pole = part().rect(14, 12, 15, 29, 'N').outline();
    const hands = part().rect(0, 15, 2, 16, 'Y').px('Y', [0, 13], [1, 14], [0, 18], [1, 17]).mirror(14.5).outline();
    const straw = part().rows(9, 24, ['YYYYYYYYYYYY', 'Y.YY.YY.YY.Y', 'Y..Y..Y..Y.Y']).px('Y', [13, 13], [14, 13], [15, 13], [16, 13]).outline();
    const shirt = part().rect(3, 14, 26, 17, 'R').rect(9, 14, 20, 23, 'R').outline();
    shirt.edge('R', 'U', 'b', { against: 'K' }).rect(14, 14, 15, 23, 'U').px('W', [14, 16], [14, 19], [14, 22]);
    shirt.rect(17, 19, 19, 21, 'Y').px('K', [16, 19], [16, 21], [20, 20]);
    const head = part().circ(14.5, 9, 4.3, 'A').outline();
    head.px('K', [13, 8], [16, 8], [12, 10], [13, 11], [14, 11], [15, 11], [16, 11], [17, 10]).px('O', [14, 9], [15, 9], [15, 10]);
    const hat = part().rect(9, 5, 20, 5, 'Y').rrect(11, 1, 18, 4, 1, 'Y').outline();
    hat.rect(11, 4, 18, 4, 'R').edge('Y', 'O', 'r', { against: 'K' }).px('O', [19, 5], [20, 5]);
    const crow = part().rows(21, 9, ['.KK...', 'KKKOO.', 'KKKK..', '.KKKKK', '..KKK.']).px('W', [22, 10]);
    return s.draw(pole).draw(hands).draw(straw).draw(shirt).draw(head).draw(hat).draw(crow);
  }],

  ['wellies', () => {
    const s = scene(S, S, 'S').band(24, 29, 'B');
    for (const [x, y] of [[3, 2], [9, 1], [22, 3], [27, 8], [2, 12], [25, 15], [28, 1], [1, 20], [22, 10], [15, 0]]) s.px('W', [x, y], [x - 1, y + 1]);
    s.rect(0, 26, 4, 26, 'C').rect(23, 28, 28, 28, 'C').rect(7, 28, 12, 28, 'C').rect(25, 25, 29, 25, 'C').px('W', [2, 23], [28, 22], [29, 23], [1, 22]);
    const boot = (dx, dy) => {
      const l = part().rrect(11, 3, 18, 20, 1, 'Y').rrect(11, 15, 26, 23, 3, 'Y').rect(11, 24, 26, 24, 'N').rect(11, 25, 14, 25, 'N').rect(18, 25, 26, 25, 'N').outline();
      l.rect(11, 3, 18, 4, 'O').edge('Y', 'O', 'r', { against: 'K' }).rect(12, 23, 26, 23, 'O');
      l.rect(12, 6, 12, 12, 'W').px('W', [20, 17], [21, 17], [20, 18]).px('O', [17, 15], [18, 14], [16, 16]);
      return l.shift(dx, dy);
    };
    return s.draw(boot(-7, -1)).draw(boot(1, 0));
  }],

  ['water butt', () => {
    const s = scene(S, S, 'A').band(26, 29, 'G');
    for (let y = 4; y < 26; y += 5) s.rect(0, y, 29, y, 'N');
    s.px('Y', [1, 27], [27, 28], [17, 28]).px('W', [3, 28], [24, 27]);
    const pipe = part().rect(11, 0, 13, 6, 'S').outline();
    pipe.rect(11, 0, 11, 6, 'W');
    const stand = part().rect(5, 23, 9, 25, 'R').rect(15, 23, 19, 25, 'R').outline();
    const butt = part().rrect(4, 6, 20, 22, 2, 'G').outline();
    butt.shade('G', 'D', { depth: 2 }).rect(4, 11, 20, 11, 'D').rect(4, 17, 20, 17, 'D');
    butt.rect(6, 8, 6, 10, 'Y').rect(6, 12, 6, 16, 'Y').rect(6, 18, 6, 20, 'Y').ell(12, 6.5, 7.5, 1.4, 'D').rect(6, 5, 18, 5, 'K');
    const tap = part().rect(21, 16, 23, 17, 'S').rect(23, 18, 23, 18, 'S').rect(22, 14, 22, 15, 'R').outline();
    const can = part().rrect(20, 21, 26, 26, 1, 'S').line(26, 23, 29, 20, 'S', 1.6).arc(20, 23.5, 2, 2, 90, 270, 'S').outline();
    can.edge('S', 'W', 'l', { against: 'K' }).rect(21, 21, 25, 21, 'C');
    const drop = part().px('C', [23, 19], [23, 20]);
    return s.draw(pipe).draw(stand).draw(butt).draw(tap).draw(can).draw(drop);
  }],

  ['thermos flask', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2, y1: 24 }).band(26, 29, 'N').band(26, 26, 'A');
    const fl = part().rrect(5, 9, 17, 25, 2, 'B').rect(7, 7, 15, 8, 'B').outline();
    fl.where((x, y) => fl.get(x, y) === 'B' && ([8, 9, 14, 15].includes(x) || [13, 14, 20, 21].includes(y)), 'V');
    fl.where((x, y) => 'BV'.includes(fl.get(x, y) || '.') && (x === 12 || y === 17), 'W').where((x, y) => 'BV'.includes(fl.get(x, y) || '.') && (x === 6 || y === 11 || y === 23), 'R');
    fl.rect(5, 24, 17, 25, 'S').rect(7, 7, 15, 8, 'S').px('W', [7, 7], [8, 7], [5, 24], [6, 24]);
    const lid = part().rrect(6, 1, 16, 6, 1, 'W').outline();
    lid.shade('W', 'S', { depth: 2 }).rect(6, 5, 16, 5, 'S');
    const cup = part().rrect(20, 18, 26, 25, 1, 'W').arc(27, 21.5, 2, 2.5, -90, 90, 'W').outline();
    cup.shade('W', 'S').rect(20, 18, 26, 18, 'N');
    const steam = part().rows(21, 9, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.', '.W..']);
    return s.draw(fl).draw(lid).draw(cup).draw(steam);
  }],
];
