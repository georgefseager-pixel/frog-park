// Pep (Peppermint, the gingerbread frog boy): the bakery. 32 x 32.
import { scene, layer } from './draw.mjs';

const S = 32;
const part = () => layer(S, S);

// ----- little helpers shared by the pictures -----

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

// Points along a quadratic Bezier from a to c, pulled towards b.
const bez = (a, b, c, n = 60) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); }
  return pts;
};

// Points along part of an ellipse's edge (angles in degrees, 0 = right, 90 = down).
const arcPts = (cx, cy, rx, ry, a0, a1, n = 80) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return pts;
};

// Paints colour c on the listed pixels of layer l, but only where l already holds
// one of the colours in `on` (icing piped on a biscuit never spills off it).
const pipe = (l, pts, c, on) => l.where((x, y) => pts.some(([px, py]) => px === x && py === y) && on.includes(l.get(x, y) || '.'), c);

// A bun shape: a round top (ry tall above cy) on a squarer bottom (rb deep below cy).
const dome = (l, cx, cy, rx, ry, rb, c, n = 3.5) => l.where((x, y) => {
  const dx = Math.abs(x - cx) / rx;
  return y <= cy ? dx ** 2 + ((cy - y) / ry) ** 2 <= 1 : dx ** n + ((y - cy) / rb) ** n <= 1;
}, c);

export const pictures = [
  ['peppermint swirl', () => {
    const s = scene(S, S, 'G').stripes('D', 8, 2);
    const wrap = part().poly([[8, 14], [8, 17], [1, 24], [1, 7]], 'W');
    wrap.px('.', [1, 7], [1, 10], [1, 13], [1, 18], [1, 21], [1, 24]);
    wrap.line(7, 15, 2, 9, 'S').line(7, 16, 2, 22, 'S').line(6, 15, 2, 15, 'S').line(6, 16, 2, 16, 'S');
    wrap.mirror(15.5).outline();
    const c = part().circ(15.5, 15.5, 9.6, 'W');
    c.where((x, y) => {
      if (c.get(x, y) !== 'W') return false;
      const dx = x - 15.5, dy = y - 15.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + r * 0.14 + 0.2;
      return ((Math.floor(a / (Math.PI / 5)) % 2) + 2) % 2 === 0;
    }, 'R');
    c.outline();
    c.edge('R', 'U', 'br', { against: 'K', depth: 2 }).edge('W', 'S', 'br', { against: 'K', depth: 2 });
    c.edge('R', 'M', 'tl', { against: 'K' });
    c.circ(15.5, 15.5, 1.3, 'W');
    s.twinkle(4, 4, 'W').twinkle(27, 27, 'W').px('W', [27, 4], [4, 27]);
    return s.draw(wrap).draw(c);
  }],

  ['pretzel', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 1, y0: 1 });
    const T = 4.4;
    const u = part().stroke(arcPts(15.5, 13.5, 12, 12.5, -20, 200), 'N', T).outline();
    const strand = () => {
      const l = part().stroke([...bez([27.5, 12], [28, 3], [21, 4]), ...bez([21, 4], [15, 5], [14.5, 11]), ...bez([14.5, 11], [12.5, 18], [9.5, 23.5])], 'N', T).outline();
      return l.where((x, y) => l.get(x, y) === 'K' && Math.hypot(x - 27.5, y - 12.5) < 4.5 && y > 9, '.');
    };
    const a = strand(), b = strand().flipX();
    for (const l of [u, a, b]) l.shade('N', 'U').edge('N', 'O', 't', { against: 'K' });
    const p = part().draw(u).draw(a).draw(b);
    p.px('W', [8, 5], [9, 5], [21, 5], [24, 7], [25, 7], [3, 13], [3, 14], [28, 16], [28, 17], [12, 26], [13, 26], [19, 25], [12, 15], [18, 13], [18, 14], [7, 21], [23, 22], [24, 22]);
    return s.draw(p);
  }],

  ['bagel', () => {
    const s = scene(S, S, 'W').stripes('C', 8, 2);
    const bottom = part().ell(15.5, 21.5, 12.5, 6.5, 'O').outline();
    bottom.shade('O', 'N', { depth: 2 });
    const salmon = part();
    for (let i = 0; i <= 8; i++) { const a = (Math.PI * (i + 0.5)) / 9; salmon.circ(15.5 + Math.cos(a) * 12.6, 18.5 + Math.sin(a) * 4.6, 2.2, 'M'); }
    salmon.ell(15.5, 17.5, 13, 5, 'M').outline().shade('M', 'R');
    const cheese = part().ell(15.5, 15.5, 12.8, 5.4, 'W').outline();
    const top = part().ell(15.5, 11.5, 12.5, 7.5, 'O').ell(15.5, 10.5, 4.4, 2.4, '.').outline();
    top.fill(15, 10, 'N').px('W', [14, 11], [15, 11], [16, 11], [17, 11]);
    top.shade('O', 'N', { depth: 2 }).arc(15.5, 11.5, 10.5, 5.6, 195, 250, 'Y');
    top.px('W', [9, 8], [10, 8], [20, 6], [21, 6], [23, 10], [24, 10], [6, 12], [7, 12], [11, 14], [12, 14], [18, 15], [19, 15], [22, 13], [14, 6], [25, 13], [9, 16], [15, 17]);
    return s.draw(bottom).draw(salmon).draw(cheese).draw(top);
  }],

  ['hot cross bun', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[3, 3], [27, 2], [2, 25], [29, 24], [15, 1]]) s.twinkle(x, y, 'W').px('Y', [x, y]);
    s.band(28, 31, 'D');
    const bun = dome(part(), 15.5, 17, 13.5, 11.5, 10, 'O').outline();
    bun.shade('O', 'N', { depth: 2 });
    const bar = part().stroke(arcPts(15.5, 24, 16.5, 11, 190, 350), 'W', 3).rect(14, 5, 17, 27, 'W');
    bun.where((x, y) => bar.get(x, y) && 'ON'.includes(bun.get(x, y) || '.'), 'W');
    bun.shade('W', 'S');
    bun.arc(15.5, 17, 11, 9, 205, 250, 'Y').px('W', [6, 12], [7, 11]);
    bun.px('U', [7, 20], [8, 20], [8, 21], [22, 22], [23, 22], [23, 21], [10, 24], [11, 24], [21, 16], [22, 16], [9, 15]);
    return s.draw(bun);
  }],

  ['loaf of bread', () => {
    const s = scene(S, S, 'P').dots('M', 8, 8, { x0: 3, y0: 2, y1: 24 }).band(27, 31, 'N').band(27, 27, 'A');
    const steam = part().rows(6, 1, ['.W..', '..W.', '..W.', '.W..', 'W...', '.W..']).rows(14, 0, ['..W.', '.W..', '.W..', '..W.', '...W', '..W.']).rows(22, 1, ['.W..', '..W.', '..W.', '.W..', 'W...', '.W..']);
    const loaf = dome(part(), 15.5, 17, 13.5, 8.5, 9.5, 'O', 4).outline();
    loaf.shade('O', 'N', { depth: 2 });
    for (const x of [7.5, 15.5, 23.5]) {
      const y = x === 15.5 ? 12 : 14, cut = capsule(part(), x - 1.6, y + 2, x + 1.6, y - 2, 1.3, 'A');
      loaf.where((px, py) => cut.get(px - 1, py - 1) && loaf.get(px, py) === 'O', 'N').where((px, py) => cut.get(px, py) && 'ON'.includes(loaf.get(px, py) || '.'), 'A');
    }
    loaf.arc(15.5, 17, 11.5, 6.5, 180, 222, 'Y');
    loaf.face(15.5, 20, { gap: 8, blush: 'M' });
    return s.draw(steam).draw(loaf);
  }],

  ['gingerbread man', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3 });
    const g = part().circ(15.5, 9, 6.5, 'N').rrect(11, 14, 15, 23, 2, 'N');
    capsule(g, 11.5, 16.5, 4.5, 13, 2.6, 'N');
    capsule(g, 13, 22, 10, 27.5, 3, 'N');
    g.mirror(15.5).outline();
    g.shade('N', 'U').edge('N', 'A', 'tl', { against: 'K' });
    g.px('K', [13, 8], [13, 9], [18, 8], [18, 9], [14, 11], [15, 12], [16, 12], [17, 11]).px('R', [10, 11], [11, 11], [20, 11], [21, 11]);
    pipe(g, [[7, 11], [6, 12], [7, 13], [6, 14], [7, 15], [6, 16], [24, 11], [25, 12], [24, 13], [25, 14], [24, 15], [25, 16]], 'W', 'NUA');
    pipe(g, [[7, 26], [8, 27], [9, 26], [10, 27], [11, 26], [12, 27], [13, 26], [18, 26], [19, 27], [20, 26], [21, 27], [22, 26], [23, 27], [24, 26]], 'W', 'NUA');
    g.rows(13, 15, ['RR..RR', 'RRUURR', 'RR..RR']).rect(15, 19, 16, 20, 'G').rect(15, 22, 16, 23, 'G');
    return s.draw(g);
  }],

  ['cinnamon bun', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 3, y1: 20 }).band(24, 31, 'N').band(24, 24, 'A');
    const plate = part().ell(15.5, 26, 14.5, 3.6, 'W').outline();
    plate.shade('W', 'S');
    const cx = 15.5, cy = 11.5, rx = 12.5, ry = 6.5, rim = (x) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
    const bun = part().ell(cx, cy, rx, ry, 'O').rect(3, 12, 28, 19, 'O').ell(cx, 19.5, rx, ry, 'O').outline();
    bun.shade('O', 'N', { depth: 2 });
    bun.ell(cx, cy, rx, ry, 'W');
    // icing running over the rim and down the side
    for (let x = 3; x <= 28; x++) { const y = Math.round(rim(x)); bun.px('W', [x, y], [x, y + 1]); }
    for (const [x, len] of [[5, 3], [9, 6], [14, 4], [19, 7], [24, 4]]) { const y = Math.round(rim(x + 0.5)); bun.rect(x, y, x + 1, y + len, 'W'); }
    bun.swap('W', 'O', (x, y) => bun.get(x + 1, y) === 'K' || bun.get(x - 1, y) === 'K' && y > 12);
    const sp = [];
    for (let i = 0; i <= 300; i++) { const t = i / 300, a = 1.2 + t * Math.PI * 2 * 2.4; sp.push([cx + Math.cos(a) * t * 10.6, cy + Math.sin(a) * t * 5.2]); }
    bun.stroke(sp, 'N');
    bun.face(15.5, 22, { gap: 6, blush: 'M' });
    return s.draw(plate).draw(bun);
  }],

  ['jam tart', () => {
    const s = scene(S, S, 'W');
    for (let y = 1, r = 0; y < S; y += 7, r++) for (let x = r % 2 ? 5 : 1; x < S; x += 8) s.rows(x, y, ['M.M', 'MMM', '.M.']);
    const cx = 15.5, cy = 12.5;
    const t = part().poly([[3, 13], [28, 13], [25, 25], [6, 25]], 'A').ell(cx, 25, 9.6, 2.6, 'A');
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI * 2) / 16; t.circ(cx + Math.cos(a) * 11.6, cy + Math.sin(a) * 6.6, 2, 'A'); }
    t.ell(cx, cy, 11.6, 6.6, 'A').outline();
    t.shade('A', 'O', { depth: 2 });
    for (let i = 0; i <= 8; i++) { const a = ((i + 0.5) * Math.PI) / 8 - Math.PI / 16; t.line(Math.round(cx + Math.cos(a) * 11), Math.round(cy + Math.sin(a) * 6.4) + 3, Math.round(cx + Math.cos(a) * 9), Math.round(24.5 + Math.sin(a) * 2), 'N'); }
    t.ell(cx, cy, 9.4, 4.8, 'R').edge('R', 'U', 'tl', { depth: 1 }).arc(cx, cy, 7.4, 3.2, 20, 70, 'M');
    t.px('W', [20, 15], [21, 14]);
    const h = part().heart(15.5, 10, 7, 'A').outline('N');
    return s.draw(t).draw(h);
  }],

  ['toffee apple', () => {
    const s = scene(S, S, 'V').band(28, 31, 'N').band(28, 28, 'A');
    s.curve([0, 2], [15.5, 9], [31, 2], 'B');
    for (const [x, y, c] of [[2, 3, 'Y'], [7, 5, 'M'], [22, 5, 'Y'], [27, 3, 'M']]) s.rect(x, y, x + 1, y + 1, c);
    s.px('B', [3, 12], [27, 14], [2, 21], [29, 22], [5, 17], [26, 9]);
    const stick = part().rect(15, 0, 16, 10, 'A').outline();
    stick.rect(16, 0, 16, 10, 'N');
    const a = part().ell(15.5, 17.5, 10.5, 9.5, 'R').ell(15.5, 27, 8.5, 2, 'R').px('.', [15, 8], [16, 8]).outline();
    a.shade('R', 'U', { depth: 2 }).edge('R', 'M', 'tl', { against: 'K' });
    a.arc(15.5, 17.5, 7.5, 6.5, 190, 250, 'W', 2).px('W', [8, 20]);
    a.px('U', [13, 27], [14, 27], [15, 27], [16, 27], [17, 27], [18, 27]);
    return s.draw(stick).draw(a);
  }],

  ["chef's hat", () => {
    const s = scene(S, S, 'R').dots('M', 8, 8, { x0: 3, y0: 3 });
    const hat = part().circ(8.5, 10, 6, 'W').circ(15.5, 7.5, 7, 'W').circ(22.5, 10, 6, 'W').poly([[6, 12], [25, 12], [23.5, 22], [7.5, 22]], 'W').rect(7, 22, 24, 28, 'W');
    hat.outline().shade('W', 'S', { depth: 2 });
    hat.arc(8.5, 10, 6, 6, -40, 30, 'S').arc(22.5, 10, 6, 6, 150, 215, 'S');
    hat.line(11, 16, 11, 20, 'S').line(15, 15, 15, 20, 'S').line(20, 16, 20, 20, 'S');
    hat.rect(7, 22, 24, 22, 'S').rect(7, 25, 24, 26, 'B').swap('B', 'V', (x) => x >= 23);
    hat.px('W', [5, 8], [6, 7]);
    return s.draw(hat);
  }],

  ['oven glove', () => {
    const s = scene(S, S, 'Y').stripes('O', 8, 2);
    const loop = part().arc(23, 29, 2.5, 2.5, -90, 180, 'R').outline();
    const g = part().rrect(10, 2, 25, 23, 7, 'R');
    capsule(g, 10, 16, 5.5, 10.5, 3.2, 'R');
    g.outline();
    g.where((x, y) => g.get(x, y) === 'R' && ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0), 'U');
    g.shade('R', 'U', { depth: 2 }).edge('R', 'M', 'tl', { against: 'K' });
    const cuff = part().rrect(9, 23, 26, 29, 1, 'W').outline();
    cuff.shade('W', 'S');
    for (let x = 11; x <= 24; x += 3) cuff.rect(x, 24, x, 28, 'S');
    const h = part().heart(17.5, 9, 9, 'W').outline();
    return s.draw(loop).draw(g).draw(h).draw(cuff);
  }],

  ['rolling pin', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 3 });
    const dough = part().ell(15.5, 17, 14, 10.5, 'Y').circ(6, 11, 4, 'Y').circ(25, 23, 5, 'Y').circ(24, 10, 4, 'Y').outline();
    dough.shade('Y', 'O', { depth: 2 });
    const handles = capsule(part(), 2.5, 28.5, 28.5, 2.5, 1.6, 'R').outline();
    handles.shade('R', 'U');
    const pin = capsule(part(), 8, 23, 23, 8, 4.3, 'A').outline();
    pin.shade('A', 'N', { depth: 2 }).line(7, 19, 19, 7, 'W');
    return s.draw(dough).draw(handles).draw(pin).px('W', [3, 4], [28, 27], [12, 28], [4, 20]);
  }],
];
