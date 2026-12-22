// Cino: the coffee shack on the beach. 32 x 32.
import { scene, layer } from './draw.mjs';

const S = 32;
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
// blunt: 0 = pointed at both ends, 1 = rounded at the first end (a surfboard's tail).
const leaf = (l, x0, y0, x1, y1, wide, c, blunt = 0) => {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / len2;
    if (t < 0 || t > 1) return false;
    const d = Math.abs((x - x0) * dy - (y - y0) * dx) / len, k = 1 - (2 * t - 1) ** 2;
    return d <= (wide / 2) * (t < 0.5 && blunt ? Math.sqrt(k) : k ** 0.75) + 0.2;
  }, c);
};

// A palm frond: a thick curve from a to c (pulled towards b) with leaflets hanging under it.
const frond = (l, a, b, c, col = 'G', every = 2) => {
  l.curve(a, b, c, col, 3);
  for (let i = 3; i <= 20; i += every) {
    const u = i / 20, v = 1 - u;
    const x = Math.round(v * v * a[0] + 2 * v * u * b[0] + u * u * c[0]), y = Math.round(v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]);
    l.px(col, [x, y + 2], [x, y + 3]);
  }
  return l;
};

// A little five-petal bloom, 9 x 9 before its outline, with its top left at (x, y).
const bloom = (x, y, c = 'M', mid = 'R') => part().rows(x, y, ['...MMM...', '..MMMMM..', 'MM.MMM.MM', 'MMMMRMMMM', 'MMMRYRMMM', '.MMMRMMM.', '.MMM.MMM.', '.MMM.MMM.', '..M...M..'])
  .swap('M', c).swap('R', mid).outline();

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// One roasted coffee bean: a turned oval with a wavy crease down its length.
const bean = (cx, cy, deg, rx = 7.5, ry = 5.2) => {
  const b = part(), a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  const P = (u, v) => [cx + u * co - v * si, cy + u * si + v * co];
  rell(b, cx, cy, rx, ry, deg, 'N').outline();
  b.shade('N', 'U', { depth: 2 });
  b.curve(P(-rx + 1, 0.6), P(-rx / 2, -2.2), P(0, 0), 'K').curve(P(0, 0), P(rx / 2, 2.2), P(rx - 1, -0.6), 'K');
  return b;
};

export const pictures = [
  ['latte', () => {
    const s = scene(S, S, 'M').band(24, 31, 'N').band(24, 24, 'A');
    const steam = part().rows(7, 0, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.']).rows(13, 0, ['.W..', '..W.', '...W', '...W', '..W.', '.W..']).rows(19, 1, ['..W.', '.W..', '.W..', '..W.', '...W']);
    const saucer = part().ell(15.5, 25.5, 13.5, 3.2, 'W').outline();
    saucer.shade('W', 'S');
    const handle = part().arc(24.5, 15.5, 4, 4.5, -90, 90, 'B', 2.2).outline();
    handle.shade('B', 'V');
    const cup = part().ell(14, 12, 10.5, 13, 'B').rect(0, 0, 31, 11, '.').ell(14, 12, 10.5, 5.3, 'B').rect(9, 24, 19, 25, 'B');
    cup.outline().shade('B', 'V', { depth: 2 });
    cup.ell(14, 12, 9.5, 4.1, 'A').ell(14, 12.2, 8.5, 3.3, 'N');
    cup.rows(10, 9, ['.WW...WW.', 'WWWW.WWWW', 'WWWWWWWWW', '.WWWWWWW.', '..WWWWW..', '....W....']);
    cup.px('C', [5, 16], [5, 17], [6, 18], [6, 19], [7, 20]);
    return s.draw(steam).draw(saucer).draw(handle).draw(cup);
  }],

  ['coffee beans', () => {
    const s = scene(S, S, 'W').dots('A', 8, 8, { x0: 3, y0: 3 });
    const l1 = leaf(part(), 16, 10, 31, 0, 9, 'G').outline();
    l1.shade('G', 'D').line(18, 9, 30, 1, 'D');
    const l2 = leaf(part(), 15, 23, 0, 31, 8, 'G').outline();
    l2.shade('G', 'D').line(13, 24, 1, 30, 'D');
    const b1 = bean(10, 9.5, -30, 8, 5.6), b2 = bean(21, 16.5, 60, 8, 5.6), b3 = bean(10.5, 22, 8, 8, 5.6);
    b1.px('A', [5, 8], [6, 7], [7, 6]);
    b2.px('A', [17, 10], [18, 9]);
    b3.px('A', [4, 20], [5, 19], [6, 19]);
    const cherry = part().circ(26, 26, 3.1, 'R').circ(20, 27.5, 2.6, 'R').outline();
    cherry.shade('R', 'U').px('W', [25, 24], [24, 25], [19, 26]);
    return s.draw(l1).draw(l2).draw(b1).draw(b2).draw(b3).draw(cherry);
  }],

  ['ice lolly', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 2, y0: 2 }).circ(0, 0, 6.4, 'Y');
    for (const [x, y] of [[4, 12], [27, 13], [5, 23], [26, 27], [28, 3]]) s.twinkle(x, y, 'W');
    const stick = part().rrect(13, 22, 18, 30, 1, 'A').outline();
    stick.shade('A', 'N').px('N', [15, 27], [16, 27]);
    const l = part().rrect(8, 1, 23, 23, 5, 'M');
    l.swap('M', 'W', (x, y) => y >= 9).swap('W', 'C', (x, y) => y >= 16);
    l.rect(9, 24, 10, 25, 'C').px('C', [9, 26]);
    l.outline();
    l.edge('W', 'C', 'r', { depth: 2, against: 'K' }).shade('C', 'B', { depth: 2 });
    l.face(15.5, 13, { gap: 6, blush: 'M' }).px('W', [10, 5], [11, 4], [10, 6], [10, 18], [10, 19]);
    const bite = (x, y) => Math.hypot(x - 23.5, y - 3) <= 3.4 || Math.hypot(x - 19.5, y - 1) <= 2;
    l.where((x, y) => l.get(x, y) && !bite(x, y) && (bite(x + 1, y) || bite(x, y - 1) || bite(x - 1, y) || bite(x, y + 1)), 'K').where(bite, '.');
    l.edge('M', 'R', 'r', { depth: 2, against: 'K' });
    return s.draw(stick).draw(l);
  }],

  ['flip-flops', () => {
    const s = scene(S, S, 'A').sprinkle('N', 16, 7);
    s.where((x, y) => y <= 1 + Math.round(1.2 * Math.sin(x * 0.55)), 'C').where((x, y) => s.get(x, y) === 'A' && s.get(x, y - 1) === 'C', 'W');
    const sole = part();
    rell(sole, 7.5, 10.5, 5.2, 7, -8, 'C');
    rell(sole, 9, 21, 4.3, 7.5, -8, 'C');
    sole.mirror(15.5).outline();
    sole.shade('C', 'B');
    for (const [x, y] of [[9, 22], [23, 22]]) sole.twinkle(x, y, 'W').px('B', [x, y]).px('W', [x - 2, y + 4], [x + 2, y - 4]);
    const strap = part().line(7.5, 8, 3.5, 15, 'R', 2).line(7.5, 8, 12, 16, 'R', 2).mirror(15.5).outline();
    strap.shade('R', 'U');
    return s.draw(sole).draw(strap);
  }],

  ['takeaway cup', () => {
    const s = scene(S, S, 'C').band(17, 21, 'B').band(22, 31, 'A');
    s.circ(27, 4.5, 3.2, 'Y').rect(0, 19, 4, 19, 'W').rect(27, 18, 31, 18, 'W').rect(26, 20, 29, 20, 'C').rect(2, 20, 5, 20, 'C');
    s.ell(18, 29, 9, 1.5, 'N').px('N', [3, 25], [6, 28], [27, 25], [29, 28], [2, 30]);
    const cup = part().poly([[7, 10], [24, 10], [21, 28], [10, 28]], 'W').outline();
    cup.shade('W', 'S', { depth: 2 });
    cup.where((x, y) => y >= 14 && y <= 23 && 'WS'.includes(cup.get(x, y) || '.'), 'N');
    cup.edge('N', 'U', 'r', { depth: 2, against: 'K' }).edge('N', 'A', 'l', { against: 'K' });
    cup.circ(15, 18.5, 3.6, 'W').rows(13, 16, ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..']);
    const lid = part().rrect(6, 7, 25, 9, 1, 'W').rect(8, 5, 23, 6, 'W').outline();
    lid.shade('W', 'S').rect(11, 5, 13, 5, 'K');
    const steam = part().rows(10, 0, ['..W.', '...W', '..W.', '.W..']);
    return s.draw(cup).draw(lid).draw(steam);
  }],

  ['pineapple', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3 }).band(27, 31, 'A');
    const tuft = (pts, wide) => { const l = part(); for (const [x, y] of pts) leaf(l, 15.5, 14, x, y, wide, 'G'); return l.outline().shade('G', 'D'); };
    const far = tuft([[5, 7], [26, 7]], 4), midl = tuft([[8, 2], [23, 2]], 4), near = tuft([[12, 0], [19, 0]], 4), mid = tuft([[15.5, 0]], 4.6);
    const body = part().ell(15.5, 21, 8.5, 9, 'Y').outline();
    body.shade('Y', 'O', { depth: 2 });
    body.where((x, y) => body.get(x, y) === 'Y' && ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0), 'O');
    body.rect(9, 18, 14, 21, 'K').rect(17, 18, 22, 21, 'K').rect(8, 18, 23, 18, 'K').px('W', [10, 19], [11, 19], [18, 19], [19, 19]).px('K', [14, 25], [15, 26], [16, 26], [17, 25]);
    return s.draw(far).draw(midl).draw(near).draw(mid).draw(body);
  }],

  ['sunglasses', () => {
    const s = scene(S, S, 'W').stripes('C', 8, 4);
    const g = part().rect(1, 8, 14, 13, 'K').ell(7.5, 15, 6.9, 8.4, 'K');
    g.rect(3, 10, 12, 13, 'M').ell(7.5, 15, 4.9, 6.4, 'M');
    g.swap('M', 'O', (x, y) => y >= 13).swap('O', 'B', (x, y) => y >= 17);
    g.rows(5, 14, ['.YYY.', 'YYYYY', 'YYYYY']).px('C', [5, 18], [6, 18], [9, 19], [10, 19], [7, 20]);
    g.mirror(15.5).rect(13, 10, 18, 12, 'K').rect(0, 9, 0, 11, 'K').rect(31, 9, 31, 11, 'K');
    g.px('W', [4, 11], [5, 10], [4, 10], [20, 11], [21, 10], [20, 10]).rect(3, 8, 8, 8, 'S').rect(19, 8, 24, 8, 'S');
    const star = part().star(26, 27, 3.2, 'O').outline();
    return s.draw(g).draw(star);
  }],

  ['blueberry muffin', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3 }).band(27, 31, 'W');
    const cs = part().poly([[7, 18], [24, 18], [22, 28], [9, 28]], 'R').outline();
    for (const [x0, x1] of [[10, 11], [13, 13.5], [16, 16], [19, 18.5], [22, 21]]) cs.line(x0, 19, x1, 28, 'U');
    const top = part().ell(15.5, 11.5, 11, 7.5, 'A').ell(15.5, 14.5, 12.5, 4.5, 'A').outline();
    top.shade('A', 'O', { depth: 2 });
    for (const [x, y] of [[10, 9], [16, 7], [22, 9], [7, 13], [25, 13], [10, 17], [22, 17]]) top.circ(x, y, 1.5, 'B').px('V', [x + 1, y + 1], [x, y + 1], [x + 1, y]).px('W', [x - 1, y - 1]);
    top.face(15.5, 13, { gap: 6, blush: 'M' }).px('M', [10, 14], [22, 14]);
    const loose = part().circ(3.5, 28, 1.9, 'B').circ(28, 28.5, 1.9, 'B').outline();
    loose.shade('B', 'V').px('W', [3, 27], [27, 28]);
    return s.draw(cs).draw(top).draw(loose);
  }],

  ['surfboard', () => {
    const s = scene(S, S, 'C').band(19, 23, 'B').band(24, 31, 'A');
    s.circ(26.5, 5, 3.2, 'Y').cloud(6, 8, 9, 'W').rect(0, 21, 4, 21, 'W').rect(24, 20, 29, 20, 'W').rect(26, 22, 31, 22, 'C');
    const b = leaf(part(), 12, 33, 18.5, 2, 11, 'M', 1).outline();
    b.shade('M', 'R');
    const t = (x, y) => ((x - 12) * 6.5 + (y - 33) * -31) / (6.5 * 6.5 + 31 * 31);
    b.where((x, y) => 'MR'.includes(b.get(x, y) || '.') && t(x, y) > 0.5 && t(x, y) < 0.6, 'W');
    b.where((x, y) => 'MR'.includes(b.get(x, y) || '.') && t(x, y) > 0.63 && t(x, y) < 0.68, 'Y');
    b.line(13, 26, 18, 4, 'W').twinkle(14, 22, 'W').px('Y', [14, 22]);
    const sand = part().ell(13, 31, 9, 3, 'A').px('N', [8, 30], [17, 31], [9, 28], [10, 28], [11, 28], [12, 28], [13, 28], [14, 28], [15, 28], [16, 28]);
    const star = part().star(26, 27, 3.2, 'O').outline();
    return s.draw(b).draw(sand).draw(star).px('N', [3, 27], [6, 25], [22, 30], [29, 30]);
  }],

  ['frappe', () => {
    const s = scene(S, S, 'P').dots('M', 8, 8, { x0: 3, y0: 3 }).band(28, 31, 'U').band(28, 28, 'M');
    const straw = part().line(20, 13, 25, 3, 'G', 2.2).outline();
    straw.swap('G', 'W', (x, y) => y % 4 < 2);
    const cup = part().poly([[8, 15], [23, 15], [21, 28], [10, 28]], 'A').outline();
    cup.shade('A', 'N', { depth: 2 });
    cup.rect(8, 15, 23, 16, 'N').px('N', [10, 17], [10, 18], [13, 17], [17, 17], [17, 18], [17, 19], [21, 17]);
    cup.face(15.5, 23, { gap: 5, blush: 'M' }).px('W', [11, 20], [11, 21]);
    const cream = part().ell(15.5, 13, 9, 3, 'W').ell(15.5, 9.8, 7, 2.8, 'W').ell(15.5, 7, 4.5, 2.4, 'W').outline();
    cream.shade('W', 'S').arc(15.5, 9.8, 7, 2.8, 10, 110, 'S').arc(15.5, 7, 4.5, 2.4, 10, 110, 'S');
    cream.px('N', [8, 13], [9, 14], [12, 12], [13, 13], [14, 14], [17, 12], [18, 13], [19, 14], [11, 9], [12, 10], [15, 8], [16, 9], [17, 10], [14, 6], [15, 7]);
    const cherry = part().circ(15.5, 3.6, 1.9, 'R').outline().px('M', [15, 3]);
    return s.draw(straw).draw(cup).draw(cream).draw(cherry);
  }],

  ['milk carton', () => {
    const s = scene(S, S, 'C').band(22, 31, 'G');
    s.cloud(25, 7, 9, 'W').rows(1, 24, ['D.D', '.D.']).rows(26, 29, ['D.D', '.D.']).rows(1, 29, ['D.D', '.D.']).px('M', [4, 27], [27, 25], [24, 30]).px('W', [8, 30]);
    const c = part().rect(5, 11, 16, 28, 'W').poly([[5, 11], [10.5, 5], [16, 11]], 'W').rect(17, 11, 22, 28, 'S').poly([[16, 11], [10.5, 5], [17, 5], [22, 11]], 'B').rect(10, 3, 17, 4, 'W');
    c.outline();
    c.rect(5, 22, 16, 28, 'B').px('B', [5, 21], [6, 21], [9, 21], [10, 21], [11, 21], [14, 21], [15, 21]).rect(17, 22, 22, 28, 'V').rect(16, 11, 16, 28, 'K');
    c.face(10.5, 16, { gap: 5, blush: 'M' }).px('M', [6, 17], [15, 17]).px('S', [16, 3], [17, 3], [16, 4], [17, 4]);
    const straw = part().rect(26, 12, 27, 19, 'R').outline();
    straw.rect(26, 14, 27, 14, 'W').rect(26, 17, 27, 17, 'W');
    const glass = part().rect(24, 18, 29, 28, 'W').outline();
    glass.rect(24, 18, 29, 19, 'C').rect(29, 20, 29, 28, 'S').rect(24, 28, 29, 28, 'S');
    return s.draw(c).draw(straw).draw(glass);
  }],

  ['hibiscus', () => {
    const s = scene(S, S, 'V').px('B', [28, 2], [30, 6], [26, 4], [1, 14], [30, 14], [14, 30], [16, 1], [30, 19], [3, 17], [17, 30]);
    const lv = part();
    leaf(lv, 14, 14, 0, 0, 10, 'G');
    leaf(lv, 18, 18, 31, 31, 10, 'G');
    leaf(lv, 14, 18, 0, 31, 9, 'G');
    lv.outline().shade('G', 'D').line(10, 10, 1, 1, 'D').line(21, 21, 30, 30, 'D').line(10, 22, 1, 30, 'D');
    const lobe = (x, y) => 13.6 * (0.7 + 0.3 * Math.sqrt(Math.abs(Math.cos(2.5 * (Math.atan2(y - 15.5, x - 15.5) + Math.PI / 2)))));
    const f = part().where((x, y) => Math.hypot(x - 15.5, y - 15.5) <= lobe(x, y), 'R').outline();
    f.shade('R', 'U', { depth: 2 }).edge('R', 'M', 'tl', { against: 'K' });
    for (let i = 0; i < 5; i++) {
      const a = ((-54 + i * 72) * Math.PI) / 180, b = ((-90 + i * 72) * Math.PI) / 180;
      f.line(15.5 + Math.cos(a) * 3, 15.5 + Math.sin(a) * 3, 15.5 + Math.cos(a) * 9, 15.5 + Math.sin(a) * 9, 'U');
      f.line(15.5 + Math.cos(b) * 5, 15.5 + Math.sin(b) * 5, 15.5 + Math.cos(b) * 9, 15.5 + Math.sin(b) * 9, 'M');
    }
    f.circ(15.5, 15.5, 2.6, 'U').line(16, 15, 22, 9, 'Y', 1.8).px('O', [21, 7], [22, 6], [24, 7], [25, 9], [25, 11], [23, 11]).px('Y', [22, 7], [23, 8], [24, 9], [24, 10]);
    return s.draw(lv).draw(f);
  }],

  ['iced coffee', () => {
    const s = scene(S, S, 'Y').band(21, 26, 'B').band(27, 31, 'N').band(27, 27, 'A');
    s.circ(4.5, 5.5, 3.3, 'O').rect(1, 23, 4, 23, 'C').rect(26, 22, 30, 22, 'C').rect(2, 25, 6, 25, 'C').rect(25, 25, 28, 25, 'C');
    const glass = part().poly([[7, 6], [24, 6], [22, 27], [9, 27]], 'W').outline();
    const top = [13, 13, 13, 14, 14, 14, 13, 13, 13, 13, 14, 14, 14, 14, 13, 13, 13, 13], mid = [19, 19, 19, 19, 20, 20, 20, 20, 19, 19, 19, 20, 20, 20, 20, 19, 19, 19];
    glass.where((x, y) => glass.get(x, y) === 'W' && y <= 8, '.');
    glass.swap('W', 'N', (x, y) => y <= top[x - 7]).swap('W', 'A', (x, y) => y <= mid[x - 7]);
    glass.edge('W', 'S', 'br', { against: 'K' }).edge('A', 'N', 'r', { against: 'K' });
    glass.rows(9, 6, ['WWWWW', 'WCCCB', 'WCCCB', 'WCCCB', 'WBBBB']).rows(14, 9, ['WWWWW', 'WCCCB', 'WCCCB', 'WCCCB', 'WBBBB']).rows(19, 11, ['WWWW', 'WCCB', 'WCCB', 'WBBB']);
    glass.rect(10, 16, 10, 18, 'W').rect(10, 22, 10, 24, 'S').px('N', [12, 15], [12, 16], [17, 15], [17, 16], [17, 17], [20, 16]).px('A', [13, 21], [18, 21], [18, 22], [15, 21]);
    const straw = part().line(17, 11, 22, 1, 'R', 2.2).outline();
    straw.swap('R', 'W', (x, y) => y % 4 < 2).where((x, y) => y >= 9, '.');
    return s.draw(glass).draw(straw);
  }],

  ['coconut drink', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 3, y1: 25 }).band(27, 31, 'A');
    s.ell(15.5, 29.5, 10, 1.4, 'N');
    const straw = part().line(18, 12, 25, 2, 'Y', 2.2).outline();
    straw.swap('Y', 'W', (x, y) => y % 4 < 2);
    const brolly = part().line(8, 7, 12, 13, 'N').poly([[1, 7], [7, 1], [13, 7]], 'R').outline();
    brolly.poly([[5, 7], [7, 1], [9, 7]], 'Y').px('K', [7, 0]);
    const nut = part().circ(15.5, 19.5, 9.5, 'N').outline();
    nut.shade('N', 'U', { depth: 2 });
    nut.ell(15.5, 12.6, 6.5, 2.4, 'W').ell(15.5, 12.8, 5, 1.4, 'C');
    nut.px('A', [8, 17], [9, 16], [8, 20], [10, 14], [22, 15], [7, 22]);
    nut.face(15.5, 21, { gap: 6, blush: 'R' });
    return s.draw(nut).draw(straw).draw(brolly);
  }],

  ['skateboard', () => {
    const s = scene(S, S, 'S');
    for (let y = 5; y < S; y += 9) s.rect(0, y, 31, y, 'W');
    s.rect(10, 0, 10, 5, 'W').rect(22, 5, 22, 14, 'W').rect(6, 14, 6, 23, 'W').rect(26, 23, 26, 31, 'W').rect(14, 23, 14, 31, 'W');
    const sh = capsule(part(), 9, 26, 26, 11, 4.8, 'V');
    const wh = part();
    for (const [x, y] of [[12.8, 26], [5.2, 17.4], [25.8, 14.6], [18.2, 6]]) wh.circ(x, y, 2.6, 'Y');
    wh.outline().shade('Y', 'O');
    const d = capsule(part(), 7, 23.5, 24, 8.5, 4.9, 'R').outline();
    d.shade('R', 'U');
    capsule(d, 9, 21.7, 22, 10.3, 1.2, 'W');
    d.star(15.5, 16, 3.6, 'Y').px('K', [8, 21], [10, 23], [7, 23], [9, 25], [21, 7], [23, 9], [20, 9], [22, 11]).px('M', [4, 22], [4, 23], [5, 21], [6, 20], [7, 19], [20, 5], [21, 4]);
    return s.draw(sh).draw(wh).draw(d);
  }],

  ['ukulele', () => {
    const s = scene(S, S, 'G').stripes('D', 8, 2);
    const u = part().rrect(13, 1, 19, 5, 1, 'N').rect(14, 6, 18, 13, 'N').ell(16, 15.5, 6.5, 5, 'O').ell(16, 23, 8.5, 6.5, 'O');
    u.px('W', [12, 2], [12, 4], [20, 2], [20, 4]).outline();
    u.shade('O', 'N', { depth: 2 });
    u.rect(14, 6, 18, 13, 'N').circ(16, 18, 2.8, 'Y').circ(16, 18, 1.9, 'K').rect(13, 25, 19, 26, 'N');
    u.rect(14, 6, 18, 6, 'W').rect(14, 9, 18, 9, 'A').rect(14, 12, 18, 12, 'A');
    u.rect(15, 2, 15, 25, 'W').rect(17, 2, 17, 25, 'W').px('Y', [11, 13], [12, 12], [9, 20], [10, 19]);
    return s.draw(bloom(1, 1)).draw(bloom(22, 21)).draw(u);
  }],

  ['moka pot', () => {
    const s = scene(S, S, 'P').band(28, 31, 'A').band(28, 28, 'N');
    s.twinkle(29, 20, 'W').px('W', [1, 11], [3, 15], [30, 3], [26, 1], [30, 12], [25, 18], [0, 1], [8, 0]);
    const handle = part().rect(22, 5, 28, 6, 'K').rect(27, 5, 28, 14, 'K').px('S', [24, 5], [25, 5], [27, 8], [27, 9]);
    const pot = part().poly([[5, 21], [22, 21], [20, 14], [7, 14]], 'S').rect(6, 12, 21, 13, 'S').poly([[7, 11], [20, 11], [22, 4], [5, 4]], 'S');
    pot.poly([[5, 4], [2, 3], [5, 7]], 'S').rect(6, 3, 21, 3, 'S').rect(9, 2, 18, 2, 'S').outline();
    pot.rect(12, 0, 15, 1, 'K');
    pot.edge('S', 'V', 'r', { depth: 3, against: 'K' }).rect(7, 13, 20, 13, 'V').rect(6, 11, 21, 11, 'K');
    pot.line(15, 4, 15, 10, 'V').line(15, 14, 16, 21, 'V');
    pot.line(9, 4, 10, 10, 'W').line(10, 14, 9, 21, 'W').px('W', [7, 12], [8, 12], [9, 2], [10, 2], [3, 4]);
    pot.rect(12, 17, 13, 18, 'Y');
    const fire = part().rows(5, 23, ['..O....O...O....O.', '.OYO..OYO.OYO..OYO', 'OYYYOOYYYOYYYOOYYY', 'OYYYYYYYYYYYYYYYYO', '.OOOOOOOOOOOOOOOO.']);
    fire.rows(1, 18, ['..O.', '..O.', '.OO.', '.OYO', 'OOYO']).rows(23, 19, ['.O..', '.OO.', 'OYO.', 'OYOO']);
    fire.rect(2, 22, 25, 22, 'K').rect(3, 23, 3, 27, 'K').rect(24, 23, 24, 27, 'K');
    return s.draw(handle).draw(fire).draw(pot);
  }],

  ['cafetiere', () => {
    const s = scene(S, S, 'G').band(27, 31, 'N').band(27, 27, 'A');
    s.dots('D', 6, 6, { x0: 2, y0: 2, y1: 24 });
    const handle = part().arc(26, 17, 4, 6.5, -90, 90, 'K', 2.4).px('S', [29, 14], [29, 15], [29, 16]);
    const pot = part().rect(14, 9, 25, 26, 'C').outline();
    pot.rect(14, 14, 25, 26, 'N').rect(14, 13, 25, 13, 'A').rect(14, 9, 25, 10, 'S').rect(14, 24, 25, 26, 'S');
    pot.rect(19, 11, 20, 12, 'S').rect(15, 15, 15, 21, 'A').px('W', [15, 11], [15, 12], [14, 9], [15, 9], [14, 24], [15, 24]);
    pot.rect(24, 14, 25, 23, 'K').rect(14, 26, 25, 26, 'K').rect(16, 26, 23, 26, 'S');
    const top = part().rect(13, 7, 26, 8, 'S').rect(15, 6, 24, 6, 'S').rect(19, 3, 20, 5, 'S').circ(19.5, 1.8, 1.6, 'K').outline();
    top.px('W', [14, 7], [15, 7], [16, 6]);
    const mug = part().rrect(4, 19, 10, 26, 1, 'Y').arc(3.5, 22.5, 2, 2.5, 90, 270, 'Y').outline();
    mug.shade('Y', 'O').rect(4, 19, 10, 19, 'N');
    const steam = part().rows(5, 12, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.']);
    return s.draw(handle).draw(pot).draw(top).draw(mug).draw(steam);
  }],

  ['coffee grinder', () => {
    const s = scene(S, S, 'W');
    s.where((x, y) => x % 8 < 4, 'Y').checker(28, 31, 2, 'R', 'W');
    const heap = part().ell(15.5, 12, 7.5, 3.4, 'N').circ(11, 10, 1.6, 'N').circ(20, 10, 1.6, 'N').circ(15.5, 9, 2, 'N').outline();
    heap.px('K', [10, 10], [11, 9], [19, 10], [20, 9], [12, 11], [13, 10], [18, 11]).px('A', [9, 11], [21, 11]);
    const crank = part().rect(15, 6, 16, 10, 'S').rect(15, 5, 26, 6, 'S').rect(25, 3, 26, 5, 'S').outline();
    crank.px('W', [15, 5], [16, 5], [17, 5]);
    const knob = part().circ(25.5, 2.5, 1.7, 'R').outline().px('W', [25, 2]);
    const bowl = part().ell(15.5, 13, 9, 5, 'S').rect(6, 8, 25, 12, '.').outline();
    bowl.shade('S', 'V').px('W', [8, 13], [9, 13], [10, 13], [8, 14]);
    const box = part().rect(6, 19, 25, 27, 'N').rect(5, 18, 26, 19, 'N').rect(5, 26, 26, 27, 'N').outline();
    box.edge('N', 'A', 'tl', { against: 'K' }).rect(10, 21, 21, 24, 'A').rect(10, 24, 21, 24, 'K').rect(21, 21, 21, 24, 'K').rect(15, 22, 16, 23, 'K');
    return s.draw(heap).draw(crank).draw(knob).draw(box).draw(bowl);
  }],

  ['coffee sack', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 2, y0: 2, y1: 26 }).band(28, 31, 'N').band(28, 28, 'A');
    const scoop = part().line(21, 7, 26, 2, 'S', 2).circ(19.5, 7, 2.8, 'S').outline();
    scoop.px('W', [25, 2], [24, 3], [23, 4], [18, 5], [19, 5], [18, 6]);
    const heap = part().ell(15.5, 9, 7.5, 4, 'N').circ(11, 7, 2.4, 'N').circ(16, 5.5, 2.6, 'N').circ(20.5, 7.5, 2.2, 'N').outline();
    heap.shade('N', 'U').px('K', [10, 7], [11, 6], [15, 6], [16, 5], [17, 5], [20, 8], [21, 7], [13, 9], [14, 10]);
    const sack = part().rrect(6, 12, 25, 28, 4, 'A').ell(15.5, 20, 11, 7, 'A').outline();
    sack.shade('A', 'N', { depth: 2 });
    sack.swap('A', 'R', (x, y) => y === 15 || y === 26).swap('N', 'U', (x, y) => y === 15 || y === 26);
    const rim = part().ell(15.5, 12, 9.5, 2.6, 'A').outline();
    rim.rect(8, 11, 23, 11, 'N');
    sack.ell(15.5, 20.5, 3.4, 4.2, 'N').curve([15, 17], [17.5, 20.5], [15, 24], 'A');
    const spill = part().rows(1, 24, ['.NNN.', 'NNKNN', 'NKNNN', '.NNN.']).outline(), spill2 = part().rows(26, 24, ['.NNN.', 'NNKNN', 'NNNKN', '.NNN.']).outline();
    sack.px('W', [9, 14], [10, 13], [8, 16], [8, 17]);
    return s.draw(scoop).draw(heap).draw(sack).draw(rim).draw(spill).draw(spill2);
  }],

  ['espresso machine', () => {
    const s = scene(S, S, 'C').band(28, 31, 'N').band(28, 28, 'A');
    for (let x = 7; x < S; x += 8) s.rect(x, 0, x, 27, 'W');
    for (let y = 2; y < 28; y += 8) s.rect(0, y, 31, y, 'W');
    const m = part().rect(2, 6, 10, 26, 'R').rrect(2, 5, 26, 11, 2, 'R').rrect(2, 24, 28, 26, 1, 'R').outline();
    m.shade('R', 'U').rect(4, 6, 9, 6, 'M');
    m.rect(12, 24, 27, 24, 'S');
    m.circ(6, 17, 2.7, 'K').circ(6, 17, 1.7, 'W').px('R', [7, 16]).px('K', [6, 17]);
    m.rect(13, 7, 14, 8, 'Y').rect(16, 7, 17, 8, 'Y').rect(21, 7, 23, 9, 'K').px('S', [21, 7], [22, 7]);
    const head = part().rect(15, 12, 22, 12, 'S').rect(13, 13, 24, 14, 'S').rect(25, 13, 30, 14, 'N').rect(17, 15, 20, 15, 'S').outline();
    head.px('W', [13, 13], [14, 13], [15, 12]).px('A', [25, 13], [26, 13]);
    const cup = part().rrect(14, 19, 23, 23, 1, 'W').outline();
    cup.shade('W', 'S').rect(15, 19, 22, 19, 'N');
    const cups = part().rect(5, 2, 9, 3, 'W').rect(12, 2, 16, 3, 'W').outline();
    cups.px('S', [9, 3], [16, 3]);
    const pour = part().px('N', [17, 16], [17, 17], [17, 18], [20, 16], [20, 17], [20, 18]);
    return s.draw(cups).draw(m).draw(head).draw(cup).draw(pour);
  }],

  ['breaking wave', () => {
    const s = scene(S, S, 'M').band(20, 25, 'O');
    s.circ(23.5, 22.5, 4.6, 'Y').px('W', [24, 4], [27, 7], [30, 9], [21, 2], [29, 5], [3, 4], [6, 8], [2, 12]);
    const w = part();
    w.circ(16, 17, 13.5, 'B').where((x, y) => x <= 16 && ((x - 16) / 17.5) ** 2 + ((y - 31) / 27.5) ** 2 <= 1, 'B');
    w.circ(22, 19.5, 8.5, '.');
    w.rect(0, 26, 31, 31, 'B');
    const dh = (x, y) => Math.hypot(x - 22, y - 19.5), dc = (x, y) => Math.hypot(x - 16, y - 17);
    w.where((x, y) => w.get(x, y) === 'B' && dh(x, y) <= 11 && y < 26, 'C');
    w.where((x, y) => w.get(x, y) === 'C' && dh(x, y) <= 10 && y < 16 && x > 19, 'V');
    w.where((x, y) => w.get(x, y) && dc(x, y) >= 11.4 && y < 16 && x > 7, 'W');
    for (const a of [215, 235, 255, 275, 295, 315, 335]) w.circ(16 + Math.cos((a * Math.PI) / 180) * 13, 17 + Math.sin((a * Math.PI) / 180) * 13, 1.7, 'W');
    w.circ(28, 15, 2.2, 'W').circ(26, 25.5, 2.4, 'W').circ(29.5, 25, 2.6, 'W').circ(22.5, 26.5, 1.8, 'W').rect(22, 26, 31, 28, 'W');
    w.outline();
    w.edge('W', 'C', 'b', { against: 'B' }).where((x, y) => y > 22 && w.get(x, y) === 'W' && w.get(x, y + 1) === 'B', 'S').where((x, y) => y > 22 && w.get(x, y) === 'C' && w.get(x, y + 1) === 'B' && w.get(x, y - 1) === 'W', 'S');
    w.arc(16, 17, 8.5, 8.5, 175, 240, 'C').arc(22, 19.5, 9.8, 9.8, 120, 200, 'B');
    w.rect(2, 28, 7, 28, 'V').rect(12, 29, 19, 29, 'V').rect(22, 30, 28, 30, 'V').rect(5, 30, 8, 30, 'C');
    return s.draw(w);
  }],

  ['palm tree', () => {
    const s = scene(S, S, 'C').circ(26, 21.5, 3.6, 'Y').band(24, 31, 'B');
    s.cloud(5, 22, 8, 'W').rect(0, 26, 3, 26, 'W').rect(27, 27, 31, 27, 'W').rect(22, 25, 29, 25, 'Y');
    const isle = part().ell(15.5, 29.5, 13, 4.5, 'A').outline();
    isle.px('N', [8, 28], [20, 29], [14, 30], [24, 30]);
    const trunk = part().curve([12, 27], [11, 17], [17, 9], 'N', 3.2).ell(12, 27, 2.6, 1.2, 'N').outline();
    trunk.where((x, y) => trunk.get(x, y) === 'N' && y % 3 === 0 && trunk.get(x - 1, y) === 'K', 'A');
    trunk.where((x, y) => trunk.get(x, y) === 'N' && y % 3 === 0 && trunk.get(x - 1, y) === 'A', 'A');
    const crown = part();
    frond(crown, [17, 8], [9, 1], [2, 8]);
    frond(crown, [17, 8], [9, 8], [5, 15]);
    frond(crown, [17, 8], [25, 1], [30, 8]);
    frond(crown, [17, 8], [25, 8], [28, 15]);
    crown.curve([17, 8], [15, 3], [12, 1], 'G', 3);
    crown.outline().shade('G', 'D');
    const nuts = part().circ(15, 10.5, 1.6, 'N').circ(18.5, 11, 1.6, 'N').outline();
    const crab = part().rows(19, 26, ['R...R', '.RRR.', 'RRRRR']).px('K', [20, 27], [22, 27]);
    return s.draw(isle).draw(trunk).draw(crown).draw(nuts).draw(crab);
  }],

  ['tiki mask', () => {
    const s = scene(S, S, 'V').sprinkle('W', 7, 9, { y1: 12 });
    const torch = part().rect(2, 17, 3, 31, 'N').rect(1, 15, 4, 16, 'K').rows(1, 8, ['..O.', '.OO.', '.OYO', 'OYYO', 'OYYO', 'OYYO', '.OO.']).mirror(15.5);
    const crown = part();
    for (const [x, y] of [[5, 4], [26, 4], [10, 0], [21, 0], [15.5, -2]]) leaf(crown, 15.5, 10, x, y, 4.4, 'G');
    crown.outline().shade('G', 'D');
    const m = part().rrect(8, 7, 23, 29, 3, 'N').outline();
    m.edge('N', 'A', 'l', { against: 'K' });
    m.rows(9, 8, ['R.YYY.RR.YYY.R', 'RR.Y.RRRR.Y.RR']);
    m.rows(9, 11, ['.KKKK....KKKK.', 'KWWWWK..KWWWWK', 'KWKKWK..KWKKWK', 'KWKKWK..KWKKWK', 'KWWWWK..KWWWWK', '.KKKK....KKKK.']);
    m.rect(14, 14, 17, 19, 'A').px('K', [14, 19], [17, 19]).px('N', [17, 14], [17, 15], [17, 16], [17, 17], [17, 18]);
    m.rows(9, 20, ['K............K', 'KKKKKKKKKKKKKK', '.KWWKWWKWWKWK.', '.KWWKWWKWWKWK.', '..KKRRRRRRKK..', '...KKRRRRKK...', '.....KKKK.....']);
    m.px('R', [9, 17], [10, 17], [9, 18], [21, 17], [22, 17], [22, 18]);
    return s.draw(torch).draw(crown).draw(m);
  }],

  ['seagull', () => {
    const s = scene(S, S, 'C').band(22, 31, 'B');
    s.circ(5, 5, 3.2, 'Y').rect(0, 24, 4, 24, 'W').rect(24, 26, 30, 26, 'W').rect(22, 23, 26, 23, 'C').rect(2, 28, 6, 28, 'C');
    const post = part().rect(11, 26, 19, 31, 'N').outline();
    post.rect(11, 26, 19, 26, 'A').rect(18, 27, 19, 31, 'K').px('A', [12, 28], [12, 29]);
    const legs = part().rect(13, 22, 13, 25, 'O').rect(17, 22, 17, 25, 'O').rect(12, 25, 14, 25, 'O').rect(16, 25, 18, 25, 'O');
    const g = part().ell(13.5, 16.5, 8, 5, 'W').poly([[6, 14], [1, 12], [1, 16], [7, 19]], 'W').ell(20, 13, 3.4, 4, 'W').circ(21.5, 8.5, 4, 'W');
    g.poly([[25, 8], [30, 9.5], [25, 11]], 'Y').outline();
    g.ell(11.5, 16.5, 6.5, 3.2, 'S').poly([[5, 15], [1, 12], [1, 14], [5, 17]], 'K').shade('W', 'S').px('K', [23, 8]).px('O', [29, 10], [28, 10], [27, 11], [26, 11]).arc(11.5, 16.5, 6.5, 3.2, 10, 120, 'K').px('W', [8, 15], [9, 14], [10, 14]);
    return s.draw(post).draw(legs).draw(g);
  }],

  ['campervan', () => {
    const s = scene(S, S, 'Y').band(26, 31, 'A');
    s.circ(29.5, 1.5, 4.4, 'O').ell(15.5, 29.5, 13, 1.2, 'N');
    const van = part().rrect(2, 11, 29, 25, 3, 'W').rect(1, 23, 2, 24, 'S').rect(29, 23, 30, 24, 'S');
    van.swap('W', 'C', (x, y) => y >= 19).outline();
    van.shade('C', 'B').shade('W', 'S', { sides: 'r' });
    for (const x of [5, 10, 15]) van.rect(x, 13, x + 3, 17, 'B').px('C', [x, 13], [x + 1, 13], [x, 14]);
    van.rect(23, 13, 27, 17, 'B').px('C', [23, 13], [24, 13], [23, 14]).px('W', [27, 13]);
    van.rect(21, 12, 21, 18, 'S').rect(21, 19, 21, 24, 'B').px('K', [20, 19]).rect(28, 20, 28, 21, 'Y').twinkle(14, 21, 'W').px('Y', [14, 21]);
    const wheels = part().circ(8.5, 25.5, 3.2, 'K').circ(23.5, 25.5, 3.2, 'K').circ(8.5, 25.5, 1.5, 'S').circ(23.5, 25.5, 1.5, 'S').px('W', [8, 25], [23, 25]);
    const b2 = leaf(part(), 5, 8.5, 27, 8.5, 3, 'C', 1).outline();
    const b1 = leaf(part(), 3, 5, 28, 5, 4, 'M', 1).outline();
    b1.rect(7, 5, 23, 5, 'W');
    return s.draw(van).draw(wheels).draw(b2).draw(b1);
  }],

  ['sandcastle', () => {
    const s = scene(S, S, 'C').band(19, 23, 'B').band(24, 31, 'A');
    s.cloud(26, 7, 9, 'W').circ(4.5, 4.5, 2.8, 'Y').rect(0, 21, 1, 21, 'W').rect(30, 20, 31, 20, 'W').px('N', [9, 30], [20, 30], [13, 29], [23, 29]);
    const flag = part().rect(15, 0, 15, 4, 'K').poly([[16, 0], [20, 1.5], [16, 3]], 'R').outline();
    const keep = part().rect(11, 7, 20, 20, 'A').rect(11, 5, 12, 6, 'A').rect(15, 5, 16, 6, 'A').rect(19, 5, 20, 6, 'A').outline();
    keep.shade('A', 'N').rect(15, 10, 16, 12, 'K').px('N', [13, 9], [18, 13], [13, 14]);
    const base = part().rect(5, 17, 26, 27, 'A');
    for (let x = 5; x <= 26; x += 4) base.rect(x, 15, x + 1, 16, 'A');
    base.outline().shade('A', 'N').rrect(13, 21, 18, 27, 2, 'K').px('N', [9, 20], [22, 23], [10, 24], [21, 19]);
    const tower = part().rect(2, 13, 7, 27, 'A').rect(2, 11, 3, 12, 'A').rect(6, 11, 7, 12, 'A').outline();
    tower.shade('A', 'N').rect(4, 16, 5, 18, 'K');
    const tower2 = tower.clone().shift(22, 0);
    const bucket = part().poly([[1, 24], [7, 24], [6, 29], [2, 29]], 'R').outline();
    bucket.shade('R', 'U').rect(1, 24, 7, 24, 'Y');
    const spade = part().line(29, 19, 27, 26, 'Y', 1.6).rect(25, 26, 28, 29, 'S').outline();
    return s.draw(flag).draw(keep).draw(base).draw(tower).draw(tower2).draw(bucket).draw(spade);
  }],

  ['sunset', () => {
    const s = scene(S, S, 'P').band(5, 9, 'M').band(10, 14, 'O').band(15, 18, 'Y').band(19, 31, 'B');
    s.rect(14, 2, 24, 2, 'M').rect(20, 6, 29, 6, 'P').rect(22, 11, 31, 11, 'M').rect(0, 13, 3, 13, 'Y').rect(26, 16, 31, 16, 'O');
    s.where((x, y) => y <= 18 && Math.hypot(x - 16.5, y - 18.5) <= 7.6, 'Y').where((x, y) => y <= 18 && Math.hypot(x - 16.5, y - 18.5) <= 6.4, 'W');
    s.rect(11, 19, 22, 19, 'W').rect(12, 21, 21, 21, 'Y').rect(13, 23, 20, 23, 'O').rect(10, 25, 15, 25, 'Y').rect(18, 26, 24, 26, 'O').rect(12, 28, 21, 28, 'Y').rect(15, 30, 19, 30, 'O');
    s.rect(1, 21, 6, 21, 'V').rect(25, 20, 31, 20, 'V').rect(24, 23, 30, 23, 'V').rect(3, 24, 8, 24, 'V').rect(26, 28, 31, 28, 'V').rect(2, 28, 7, 28, 'V').rect(22, 30, 27, 30, 'V');
    const pal = part().curve([2, 31], [3, 20], [7, 11], 'K', 2).ell(1, 31, 6, 2.2, 'K');
    pal.rows(0, 4, ['...KK....KKK...', '.KKKKKK.KKKKKK.', 'KK.K.KKKKK.K.KK', 'K.K.KKKKKKK.K.K', '..K.KK.K.KK.K..', '.K..K.KKK.K..K.', '.K.K..KKK..K.K.', '...K...K...K...']);
    s.rows(26, 14, ['.K.', '.KK', 'KKK', 'KKK']).px('K', [25, 18], [26, 18], [27, 18], [28, 18], [29, 18], [21, 3], [22, 4], [23, 3], [27, 8], [28, 9], [29, 8]);
    return s.draw(pal);
  }],

  ['hammock', () => {
    const s = scene(S, S, 'C').band(21, 24, 'B').band(25, 31, 'A');
    s.circ(15.5, 5, 3.2, 'Y').rect(8, 22, 12, 22, 'C').rect(19, 23, 24, 23, 'C').ell(12, 29.5, 6, 1.2, 'N').px('N', [6, 27], [27, 30], [28, 26]);
    const tl = part().curve([4, 31], [5, 16], [2, 0], 'N', 3.2).outline();
    tl.where((x, y) => tl.get(x, y) === 'N' && y % 4 === 1 && tl.get(x - 1, y) === 'K', 'A').where((x, y) => tl.get(x, y) === 'N' && y % 4 === 1 && tl.get(x - 1, y) === 'A', 'A');
    const fl = part();
    frond(fl, [2, 1], [7, -2], [11, 3]);
    frond(fl, [2, 2], [5, 2], [7, 7], 'G', 3);
    fl.outline().shade('G', 'D');
    const tr = tl.clone().flipX(), fr = fl.clone().flipX();
    const top = (x) => 12 + 3 * Math.sin((Math.PI * (x - 6)) / 19), bot = (x) => top(x) + 2 + 6.5 * Math.sin((Math.PI * (x - 6)) / 19);
    const h = part().where((x, y) => x >= 6 && x <= 25 && y >= top(x) && y <= bot(x), 'R');
    h.swap('R', 'Y', (x, y) => Math.floor(((y - top(x)) / (bot(x) - top(x) + 0.01)) * 5) % 2 === 1).outline();
    const rope = part().line(4, 10, 5, 12, 'K').line(4, 10, 5, 14, 'K').line(27, 10, 26, 12, 'K').line(27, 10, 26, 14, 'K');
    const pillow = part().ell(10.5, 13.5, 3.2, 2.4, 'W').outline();
    const cup = part().rect(19, 26, 22, 29, 'W').rect(18, 25, 23, 25, 'W').outline();
    cup.rect(19, 27, 22, 28, 'N');
    return s.draw(tl).draw(tr).draw(fl).draw(fr).draw(rope).draw(pillow).draw(h).draw(cup);
  }],

  ['beach shack', () => {
    const s = scene(S, S, 'P').band(22, 25, 'B').band(26, 31, 'A');
    s.sprinkle('W', 7, 3, { y1: 8 }).px('N', [1, 28], [29, 30], [2, 30], [30, 28], [13, 30]);
    const walls = part().rect(4, 15, 27, 27, 'C').outline();
    for (let x = 7; x <= 25; x += 3) walls.rect(x, 15, x, 27, 'B');
    walls.rect(6, 17, 20, 22, 'K').rect(5, 23, 21, 23, 'W');
    walls.rows(7, 17, ['.AAA.AAA.', 'AWKA.AWKA', 'AAAAAAAAA', 'AKAAAAAKA', 'AAKKKKKAA', '.AAAAAAA.']).rows(17, 19, ['NNN', 'WWW', 'WWW', 'WWW']);
    walls.rect(5, 15, 26, 16, 'R').where((x, y) => y >= 15 && y <= 16 && x >= 5 && x <= 26 && (x - 5) % 4 < 2, 'W');
    const board = leaf(part(), 24.5, 31, 24, 13, 5.5, 'R', 1).outline();
    board.line(24, 28, 24, 16, 'W').px('Y', [23, 21], [25, 21], [24, 20], [24, 22]);
    const roof = part().poly([[1, 14], [15.5, 6], [30, 14]], 'Y').outline();
    roof.shade('Y', 'O', { depth: 2 }).px('O', [9, 11], [12, 9], [14, 12], [18, 10], [20, 12], [23, 11], [16, 8], [6, 13], [26, 13]);
    const sign = part().rrect(12, 1, 18, 5, 1, 'W').arc(19.5, 3, 1.5, 1.5, -90, 90, 'W').outline();
    sign.rect(13, 1, 17, 1, 'N');
    return s.draw(walls).draw(board).draw(roof).draw(sign);
  }],
];
