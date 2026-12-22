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

// A cute face centred on the half-pixel column cx (15.5 = between columns 15 and 16):
// tall eyes `half` pixels either side, a four-pixel smile under them, and blush.
const cute = (l, cx, y, half = 3, { blush = 'M', ink = 'K' } = {}) => {
  const a = Math.floor(cx), xl = a - half, xr = a + 1 + half;
  l.px(ink, [xl, y], [xl, y - 1], [xr, y], [xr, y - 1], [a - 1, y + 1], [a, y + 2], [a + 1, y + 2], [a + 2, y + 1]);
  if (blush) l.px(blush, [xl - 2, y + 1], [xl - 1, y + 1], [xr + 1, y + 1], [xr + 2, y + 1]);
  return l;
};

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
    cute(loaf, 15.5, 20, 4).px('M', [9, 22], [22, 22]);
    return s.draw(steam).draw(loaf);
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

  ["chef's hat", () => {
    const s = scene(S, S, 'R').dots('M', 6, 6, { x0: 1, y0: 1 });
    s.twinkle(3, 20, 'W').twinkle(28, 4, 'W');
    const hat = part().circ(8.5, 10, 6, 'W').circ(15.5, 7.5, 7, 'W').circ(22.5, 10, 6, 'W').poly([[6, 12], [25, 12], [23.5, 22], [7.5, 22]], 'W').rect(7, 22, 24, 28, 'W');
    hat.outline().shade('W', 'S', { depth: 2 });
    hat.arc(15.5, 7.5, 7, 7, 115, 160, 'S').arc(15.5, 7.5, 7, 7, 20, 65, 'S');
    hat.line(11, 16, 11, 20, 'S').line(15, 15, 15, 20, 'S').line(20, 16, 20, 20, 'S');
    hat.rect(7, 22, 24, 22, 'S').rect(7, 25, 24, 26, 'B').rows(14, 23, ['.YY.', 'YYYY', 'YYYY', 'YYYY', '.YY.']).px('O', [17, 24], [17, 25], [17, 26], [16, 27], [15, 27], [14, 26]);
    hat.px('W', [5, 8], [6, 7]);
    return s.draw(hat);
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

  ['oven glove', () => {
    const s = scene(S, S, 'Y').stripes('O', 8, 2);
    const loop = part().arc(23, 29, 2.5, 2.5, -90, 180, 'R').outline();
    const g = part().rrect(10, 2, 25, 23, 7, 'R');
    capsule(g, 10, 16, 5.5, 10.5, 3.2, 'R');
    g.outline().shade('R', 'U', { depth: 2 }).edge('R', 'M', 'tl', { against: 'K' });
    for (const [x, y] of [[12, 6], [21, 4], [6, 11], [12, 19], [17, 19], [22, 18], [12, 13], [22, 11]]) g.rect(x, y, x + 1, y + 1, 'W');
    g.heart(17.5, 8, 7, 'W');
    const cuff = part().rrect(9, 23, 26, 29, 1, 'W').outline();
    cuff.shade('W', 'S');
    for (let x = 11; x <= 24; x += 3) cuff.rect(x, 24, x, 28, 'S');
    return s.draw(loop).draw(g).draw(cuff);
  }],

  ['cinnamon bun', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 2, y1: 20 }).band(25, 31, 'N');
    const plate = part().ell(15.5, 26.5, 14.5, 3.4, 'W').outline();
    plate.shade('W', 'S');
    const cx = 15.5, cy = 11.5, rx = 12.5, ry = 6.5, rim = (x) => Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)));
    const bun = part().ell(cx, cy, rx, ry, 'O').rect(3, 12, 28, 19, 'O').ell(cx, 19.5, rx, ry, 'O').outline();
    bun.shade('O', 'N', { depth: 2 });
    bun.ell(cx, cy, rx, ry, 'W');
    // icing running over the rim and down the side in drips
    for (let x = 5; x <= 26; x++) bun.px('W', [x, rim(x)]);
    for (const [x, w, len] of [[6, 3, 5], [11, 2, 2], [15, 2, 1], [19, 2, 2], [23, 3, 6]]) for (let i = 0; i < w; i++) bun.rect(x + i, rim(x + i), x + i, rim(x + 1) + len - (i === 0 || i === w - 1 ? 1 : 0), 'W');
    bun.edge('W', 'S', 'b', { against: 'ON' });
    const sp = [];
    for (let i = 0; i <= 300; i++) { const t = i / 300, a = 1.2 + t * Math.PI * 2 * 2.4; sp.push([cx + Math.cos(a) * t * 10.6, cy + Math.sin(a) * t * 5.2]); }
    bun.stroke(sp, 'N');
    cute(bun, 15.5, 22, 2, { blush: null }).px('M', [10, 22], [11, 22], [10, 23], [11, 23], [20, 22], [21, 22], [20, 23], [21, 23]);
    return s.draw(plate).draw(bun);
  }],

  ['jam tart', () => {
    const s = scene(S, S, 'W');
    for (let y = 1, r = 0; y < S; y += 7, r++) for (let x = r % 2 ? 5 : 1; x < S; x += 8) s.rows(x, y, ['M.M', 'MMM', '.M.']);
    const cx = 15.5, cy = 13;
    const t = part().ell(cx, 19.5, 10.5, 7, 'A').poly([[3, 13], [28, 13], [26, 20], [5, 20]], 'A');
    for (let i = 0; i < 16; i++) { const a = ((i + 0.5) * Math.PI * 2) / 16; t.circ(cx + Math.cos(a) * 11.8, cy + Math.sin(a) * 7.8, 2, 'A'); }
    t.ell(cx, cy, 11.8, 7.8, 'A').outline();
    t.shade('A', 'O', { depth: 2 });
    for (let i = 0; i <= 8; i++) { const a = (i * Math.PI) / 8; t.line(Math.round(cx + Math.cos(a) * 12), Math.round(cy + Math.sin(a) * 7.6) + 2, Math.round(cx + Math.cos(a) * 10), Math.round(19.5 + Math.sin(a) * 6), 'N'); }
    t.ell(cx, cy, 9.6, 5.8, 'R').edge('R', 'U', 'tl').arc(cx, cy, 7.8, 4.2, 20, 80, 'M');
    t.px('W', [8, 11], [9, 10], [9, 11]);
    const h = part().heart(15.5, 10, 7, 'A').outline('N');
    return s.draw(t).draw(h);
  }],

  ['rolling pin', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 1, y0: 1 });
    const dough = part().ell(15.5, 16, 13.5, 12.5, 'W').circ(5, 12, 3, 'W').circ(26, 21, 3.4, 'W').outline();
    dough.shade('W', 'A', { depth: 2 });
    const handles = capsule(part(), 2.5, 28.5, 28.5, 2.5, 1.6, 'R').outline();
    handles.shade('R', 'U');
    const pin = capsule(part(), 8, 23, 23, 8, 4.3, 'A').outline();
    pin.shade('A', 'N', { depth: 2 }).line(7, 19, 19, 7, 'W');
    return s.draw(dough).draw(handles).draw(pin).px('W', [3, 4], [28, 28], [29, 12], [3, 23], [1, 9], [30, 25], [9, 2], [6, 29]);
  }],

  ['bag of flour', () => {
    const s = scene(S, S, 'O').dots('Y', 8, 8, { x0: 3, y0: 3 }).band(28, 31, 'N');
    const bag = part().rrect(5, 9, 26, 28, 3, 'W').rect(7, 4, 24, 9, 'W').outline();
    bag.shade('W', 'S', { depth: 2 }).rect(7, 9, 24, 9, 'S').rect(8, 6, 23, 6, 'S');
    bag.rrect(9, 13, 22, 25, 2, 'B').edge('B', 'V', 'br');
    bag.rows(13, 14, ['..YY..', '.YYYY.', 'Y.YY.Y', 'YYYYYY', 'Y.YY.Y', 'YYYYYY', '..YY..', '..YY..', '..YY..', '..YY..']);
    const puff = part().ell(3.5, 28.5, 3.4, 2, 'W').ell(27, 29, 4, 1.8, 'W').px('W', [8, 30], [22, 30], [1, 24], [3, 22], [29, 25]);
    return s.draw(bag).draw(puff);
  }],

  ['butter dish', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 2, y1: 18 }).band(25, 31, 'B').band(25, 25, 'V');
    const dish = part().rrect(1, 22, 30, 26, 2, 'W').rect(6, 27, 25, 27, 'W').outline();
    dish.shade('W', 'S').rect(3, 24, 28, 24, 'B');
    const knife = part();
    capsule(knife, 24, 9, 28.5, 2.5, 1.6, 'N');
    knife.poly([[20, 13], [22, 15], [25, 10], [23, 8]], 'S').outline().px('W', [22, 11], [23, 10]);
    const b = part().poly([[5, 12], [22, 12], [25, 8], [8, 8]], 'Y').rect(5, 12, 22, 22, 'Y').poly([[23, 12], [25, 8], [25, 18], [23, 22]], 'O').outline();
    b.rect(5, 12, 22, 12, 'W').edge('Y', 'O', 'b', { against: 'K', depth: 2 }).px('W', [9, 9], [10, 9], [11, 9]);
    cute(b, 13.5, 17, 3).px('M', [8, 19], [19, 19]);
    return s.draw(dish).draw(knife).draw(b);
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

  ['swiss roll', () => {
    const s = scene(S, S, 'P').dots('W', 8, 8, { x0: 3, y0: 2, y1: 18 }).band(26, 31, 'V');
    const plate = part().ell(15.5, 27, 14.5, 3.2, 'W').outline();
    plate.shade('W', 'S');
    const log = part();
    for (let t = 0; t <= 1; t += 0.05) log.ell(10 + t * 12.5, 17 - t * 3.5, 7, 8.5, 'O');
    log.outline().shade('O', 'N', { depth: 2 });
    log.px('W', [14, 7], [17, 6], [20, 6], [23, 5], [16, 9], [19, 8], [22, 8], [25, 8], [26, 6], [24, 11], [27, 11], [21, 11], [18, 11], [27, 14]);
    const face = part().ell(10, 17, 7, 8.5, 'A').outline();
    const sp = [];
    for (let i = 0; i <= 240; i++) { const t = i / 240, a = 0.6 + t * Math.PI * 2 * 2.1; sp.push([10 + Math.cos(a) * t * 5.6, 17 + Math.sin(a) * t * 7]); }
    face.stroke(sp, 'R').edge('A', 'O', 'br', { against: 'K' });
    const berry = part().circ(26.5, 25, 2.6, 'R').outline();
    berry.px('W', [25, 24], [27, 26], [28, 24]).px('K', [26, 22]);
    return s.draw(plate).draw(log).draw(face).draw(berry);
  }],

  ['box of eggs', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 1 }).band(28, 31, 'O');
    const lid = part().rrect(2, 3, 29, 16, 2, 'C').outline();
    lid.rect(4, 6, 27, 16, 'B').px('W', [3, 4], [4, 4], [5, 4]);
    const eggs = part();
    for (const [x, c] of [[6.5, 'A'], [15.5, 'W'], [24.5, 'A']]) {
      const e = part().ell(x, 15, 3.8, 6, c).outline();
      e.shade(c, c === 'W' ? 'S' : 'N').px('W', [x - 2.5, 12], [x - 2.5, 13]);
      e.px('K', [x - 1.5, 15], [x - 1.5, 14], [x + 1.5, 15], [x + 1.5, 14], [x - 0.5, 17], [x + 0.5, 17]).px('M', [x - 2.5, 17], [x + 2.5, 17]);
      eggs.draw(e);
    }
    const box = part().rrect(1, 21, 30, 28, 2, 'C').circ(2, 20.5, 1.2, 'C').circ(11, 20.5, 1.6, 'C').circ(20, 20.5, 1.6, 'C').circ(29, 20.5, 1.2, 'C').outline();
    box.shade('C', 'B', { depth: 2 }).rect(11, 23, 11, 27, 'B').rect(20, 23, 20, 27, 'B').px('W', [3, 22], [4, 22], [13, 22], [22, 22]);
    return s.draw(lid).draw(eggs).draw(box);
  }],

  ['baguettes', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 3 }).band(29, 31, 'B');
    const stick = (x0, y0, x1, y1, r) => {
      const b = capsule(part(), x0, y0, x1, y1, r, 'O').outline();
      b.shade('O', 'N');
      for (let t = 0.1; t < 0.62; t += 0.17) {
        const x = Math.round(x1 + (x0 - x1) * t), y = Math.round(y1 + (y0 - y1) * t);
        pipe(b, [[x - 1, y + 1], [x, y], [x + 1, y - 1], [x - 1, y], [x, y - 1]], 'A', 'ON');
      }
      return b;
    };
    const bag = part().poly([[6, 15], [25, 15], [24, 30], [7, 30]], 'W');
    for (let x = 6; x <= 25; x += 2) bag.px('.', [x, 15]);
    bag.outline().shade('W', 'S', { depth: 2 });
    bag.rect(8, 19, 22, 20, 'B').rect(8, 25, 22, 26, 'R').line(21, 17, 22, 29, 'S');
    return s.draw(stick(11, 22, 6.5, 4.5, 2.7)).draw(stick(20, 22, 25, 5.5, 2.7)).draw(stick(15.5, 22, 15.5, 4, 2.9)).draw(bag);
  }],

  ['eclair', () => {
    const s = scene(S, S, 'M');
    s.where((x) => x % 6 === 2, 'R');
    const doily = part();
    for (let i = 0; i < 20; i++) { const a = (i * Math.PI * 2) / 20; doily.circ(15.5 + Math.cos(a) * 13, 15.5 + Math.sin(a) * 13, 2.2, 'W'); }
    doily.circ(15.5, 15.5, 13, 'W').outline('S');
    for (let i = 0; i < 20; i++) { const a = ((i + 0.5) * Math.PI * 2) / 20; doily.px('S', [Math.round(15.5 + Math.cos(a) * 11.4), Math.round(15.5 + Math.sin(a) * 11.4)]); }
    const P0 = [7.5, 9.5], P1 = [23.5, 21.5];
    const e = capsule(part(), P0[0], P0[1], P1[0], P1[1], 6.2, 'A').outline();
    e.shade('A', 'O', { depth: 2 });
    const g = capsule(part(), P0[0] + 1.2, P0[1] - 0.2, P1[0] + 0.2, P1[1] - 1, 3.3, 'N');
    for (const t of [0.1, 0.36, 0.62, 0.88]) g.circ(P0[0] + (P1[0] - P0[0]) * t - 1.8, P0[1] + (P1[1] - P0[1]) * t + 2.4, 1.5, 'N');
    e.where((x, y) => g.get(x, y) && 'AO'.includes(e.get(x, y) || '.'), 'N');
    e.edge('N', 'U', 'b', { against: 'AO' });
    for (const t of [0.14, 0.34, 0.54, 0.74, 0.94]) { const x = Math.round(P0[0] + (P1[0] - P0[0]) * t), y = Math.round(P0[1] + (P1[1] - P0[1]) * t); pipe(e, [[x + 2, y - 3], [x + 1, y - 2], [x + 1, y - 1], [x, y], [x - 1, y + 1], [x - 1, y + 2]], 'W', 'N'); }
    e.px('W', [5, 6], [6, 5], [4, 8]);
    const rasp = part().circ(25.5, 7, 2.6, 'R').outline();
    rasp.px('M', [24, 6], [26, 7], [25, 8], [26, 5]).px('G', [24, 4], [25, 4], [26, 4], [27, 5], [25, 3]);
    return s.draw(doily).draw(e).draw(rasp);
  }],

  ['pancakes', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 3, y1: 22 }).band(26, 31, 'D');
    const plate = part().ell(15.5, 27.5, 14.5, 3, 'W').outline();
    plate.shade('W', 'S');
    s.draw(plate);
    for (const [cy, dx] of [[23, 0], [19.5, 1], [16, -1], [12.5, 0]]) {
      const c = part().ell(15.5 + dx, cy, 11.5, 3.2, 'A').rect(4 + dx, cy, 27 + dx, cy + 2, 'A').ell(15.5 + dx, cy + 2.5, 11.5, 3.2, 'A').outline();
      c.edge('A', 'O', 'br', { against: 'K' }).ell(15.5 + dx, cy, 11.5, 3.2, 'O');
      s.draw(c);
    }
    const syrup = part().ell(15.5, 12.5, 8.5, 2.1, 'N');
    for (const [x, len] of [[8, 4], [13, 9], [20, 6], [24, 3]]) syrup.rect(x, 13, x + 1, 14 + len, 'N').px('N', [x, 15 + len]);
    syrup.px('W', [9, 12], [10, 12], [13, 17], [13, 18], [20, 16], [20, 17]);
    const butter = part().poly([[13, 10], [18, 10], [19, 9], [14, 9]], 'Y').rect(13, 10, 18, 12, 'Y').outline();
    butter.px('W', [14, 9], [15, 9], [16, 9], [17, 9], [18, 9]);
    const berry = part().circ(3.5, 26.5, 2, 'B').circ(28, 27, 2, 'B').outline();
    berry.px('W', [3, 26], [27, 26]).px('K', [4, 27], [29, 28]);
    return s.draw(syrup).draw(butter).draw(berry);
  }],

  ['piping bag', () => {
    const s = scene(S, S, 'P').band(29, 31, 'V');
    s.twinkle(4, 5, 'W').twinkle(27, 22, 'W').px('W', [12, 3], [29, 14], [2, 13], [22, 27]);
    const cup = part().poly([[3, 23], [16, 23], [14.5, 30], [4.5, 30]], 'C').outline();
    for (const [x0, x1] of [[5, 6], [8, 8.5], [11, 10.5], [14, 13]]) cup.line(x0, 24, x1, 30, 'B');
    const top = part().ell(9.5, 22, 7.5, 2.6, 'M').ell(9.5, 19.3, 5.6, 2.4, 'M').ell(9.5, 16.8, 3.4, 2, 'M').outline();
    top.shade('M', 'R').arc(9.5, 19.3, 5.6, 2.4, 10, 110, 'R').px('Y', [6, 21], [12, 18], [13, 22], [9, 16], [10, 20], [15, 21]).px('C', [9, 22], [7, 18]).px('W', [4, 22], [5, 19]);
    const T = [10.5, 15.5], d = [0.79, -0.61], hw = (t) => (t < 4 ? 0.9 + t * 0.35 : t < 17 ? 2.3 + (t - 4) * 0.28 : t < 20.5 ? 5.9 - (t - 17) * 1.4 : 1 + (t - 20.5) * 0.9);
    const bag = part().where((x, y) => {
      const px = x - T[0], py = y - T[1], t = px * d[0] + py * d[1], n = Math.abs(-px * d[1] + py * d[0]);
      return t >= 0 && t <= 23.5 && n <= hw(t);
    }, 'W').outline();
    const along = (x, y) => (x - T[0]) * d[0] + (y - T[1]) * d[1];
    bag.shade('W', 'S', { depth: 2 }).swap('W', 'S', (x, y) => along(x, y) < 4).swap('S', 'V', (x, y) => along(x, y) < 4 && bag.get(x + 1, y) === 'K');
    bag.where((x, y) => 'WS'.includes(bag.get(x, y) || '.') && Math.abs(along(x, y) - 20.5) < 0.8, 'R');
    bag.line(15, 13, 23, 7, 'S');
    return s.draw(cup).draw(top).draw(bag);
  }],

  ['waffle', () => {
    const s = scene(S, S, 'R');
    s.where((x) => x % 8 < 4, 'M');
    const plate = part().circ(15.5, 15.5, 14.6, 'W').outline();
    plate.shade('W', 'S');
    const w = part().rrect(6, 6, 25, 25, 2, 'Y').outline();
    w.edge('Y', 'O', 'br', { against: 'K' });
    const wet = (i, j) => [[1, 1], [2, 1], [1, 2], [2, 2], [2, 3], [0, 2]].some(([a, b]) => a === i && b === j);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = 7 + i * 5, y = 7 + j * 5;
      w.rect(x, y, x + 2, y + 2, wet(i, j) ? 'N' : 'O');
      if (!wet(i, j)) w.rect(x, y, x + 2, y, 'N').rect(x, y, x, y + 2, 'N'); else w.px('W', [x + 1, y + 1]);
    }
    w.rect(10, 12, 21, 13, 'N').rect(12, 10, 13, 21, 'N').rect(17, 12, 18, 23, 'N').rect(7, 17, 13, 18, 'N');
    const butter = part().rect(13, 12, 18, 16, 'W').outline();
    butter.rect(13, 16, 18, 16, 'Y').px('Y', [18, 13], [18, 14], [18, 15]);
    const sb = part().poly([[21, 20], [28, 20], [27.5, 24], [24.5, 28], [21.5, 24]], 'R').outline();
    sb.px('W', [23, 22], [26, 22], [24, 24], [25, 26]).px('G', [22, 19], [23, 19], [24, 19], [25, 19], [26, 19], [27, 19], [24, 18], [25, 18]);
    return s.draw(plate).draw(w).draw(butter).draw(sb);
  }],

  ['star cutter', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 1 });
    const dough = part().ell(15, 17, 14, 13.5, 'A');
    dough.star(10, 12, 5.2, '.', 0.48).outline();
    dough.edge('A', 'O', 'br', { against: 'K' }).px('W', [4, 21], [7, 25], [16, 6], [11, 29], [3, 15], [26, 23], [21, 9]);
    const cutter = part().star(19, 20.5, 8.6, 'S', 0.5);
    cutter.star(19, 20.8, 5.2, '.', 0.5).outline();
    cutter.edge('S', 'V', 'b', { against: 'K' }).px('W', [19, 12], [19, 13], [18, 14], [12, 18], [13, 18], [14, 18], [14, 23], [13, 25], [13, 26]);
    const cookie = part().star(26, 6.5, 5.6, 'A', 0.5).outline();
    cookie.shade('A', 'O').px('W', [25, 4], [24, 6], [27, 7]);
    return s.draw(dough).draw(cutter).draw(cookie).px('W', [30, 16], [1, 30], [18, 1], [1, 2], [30, 29]);
  }],

  ['whisk and bowl', () => {
    const s = scene(S, S, 'M').band(27, 31, 'A').band(27, 27, 'N');
    for (const x of [7, 15, 23, 31]) s.rect(x, 0, x, 26, 'W');
    for (const y of [5, 13, 21]) s.rect(0, y, 31, y, 'W');
    const bowl = part().ell(15.5, 15, 13.5, 13.5, 'B').rect(0, 0, 31, 14, '.').ell(15.5, 15, 13.5, 3.6, 'B').rect(10, 28, 21, 29, 'B').outline();
    bowl.swap('B', 'W', (x, y) => y === 20 || y === 21 || y === 24 || y === 25);
    bowl.edge('B', 'V', 'br', { against: 'K', depth: 2 }).edge('W', 'S', 'br', { against: 'K', depth: 2 }).px('W', [4, 17], [4, 18]);
    bowl.ell(15.5, 15, 12.3, 2.6, 'Y').px('W', [7, 14], [8, 14], [9, 14]);
    const co = Math.cos((-52 * Math.PI) / 180), si = Math.sin((-52 * Math.PI) / 180);
    const loop = (ry) => { const pts = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2, u = Math.cos(a) * 6.6, v = Math.sin(a) * ry; pts.push([17.5 + u * co - v * si, 10.5 + u * si + v * co]); } return pts; };
    const w = rell(part(), 17.5, 10.5, 6.8, 4.7, -52, 'S').outline();
    w.stroke(loop(2.4), 'W').line(21, 6, 14, 15, 'W');
    const handle = capsule(part(), 22, 5, 26.5, -1, 1.7, 'N').outline();
    handle.px('A', [24, 1], [23, 2]).px('S', [21, 5], [22, 6], [21, 6]);
    const blob = part().ell(13.5, 15.6, 3.2, 1.2, 'Y').px('Y', [9, 8], [8, 9], [9, 9], [26, 11], [27, 11], [27, 12]);
    return s.draw(bowl).draw(w).draw(handle).draw(blob);
  }],

  ['cherry pie', () => {
    const s = scene(S, S, 'C').band(26, 31, 'W').band(26, 26, 'S');
    s.cloud(26, 6, 8, 'W');
    const steam = part().rows(7, 0, ['..W.', '.W..', '.W..', '..W.', '...W']).rows(14, 0, ['.W..', '..W.', '..W.', '.W..', 'W...', '.W..']).rows(20, 1, ['..W.', '.W..', '.W..', '..W.']);
    const dish = part().poly([[2, 16], [29, 16], [25, 25], [6, 25]], 'B').outline();
    dish.px('C', [5, 20], [5, 21], [6, 22], [6, 23]).rect(8, 24, 23, 24, 'S');
    const pie = part();
    for (let i = 0; i < 18; i++) { const a = ((i + 0.5) * Math.PI * 2) / 18; pie.circ(15.5 + Math.cos(a) * 12.8, 14 + Math.sin(a) * 6.3, 1.9, 'A'); }
    pie.ell(15.5, 14, 12.8, 6.3, 'A').outline();
    pie.shade('A', 'O', { depth: 2 });
    pie.ell(15.5, 14, 10.4, 4.6, 'R');
    pie.where((x, y) => pie.get(x, y) === 'R' && ([9, 10, 15, 16, 21, 22].includes(x) || y === 12 || y === 15), 'A');
    pie.edge('R', 'U', 't', { against: 'A' }).px('W', [7, 11], [12, 10]);
    const ch = part().circ(26.5, 27.5, 2.3, 'R').circ(21.5, 28.5, 2.1, 'R').outline();
    ch.shade('R', 'U').px('W', [25, 26], [20, 27]);
    const stem = part().line(26, 25, 24, 21, 'G').line(22, 26, 24, 21, 'G').px('G', [25, 20], [26, 20], [25, 21]);
    return s.draw(steam).draw(dish).draw(pie).draw(stem).draw(ch);
  }],

  ['apron', () => {
    const s = scene(S, S, 'W');
    s.where((x) => x % 8 < 3, 'Y');
    const strap = part().arc(15.5, 6, 5, 5.5, 180, 360, 'R', 1.8).outline();
    const ties = part().line(5, 15, 1, 17, 'R', 1.8).line(26, 15, 30, 17, 'R', 1.8).line(1, 17, 2, 22, 'R', 1.6).line(30, 17, 29, 22, 'R', 1.6).outline();
    const a = part().rect(10, 6, 21, 15, 'B').poly([[6, 14], [25, 14], [27, 27], [4, 27]], 'B').rrect(4, 22, 27, 29, 3, 'B').outline();
    a.where((x, y) => a.get(x, y) === 'B' && x % 4 === 1, 'W');
    a.edge('B', 'V', 'br', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    a.rect(6, 14, 25, 15, 'R');
    const pocket = part().rrect(10, 19, 21, 26, 2, 'W').outline();
    pocket.shade('W', 'S').rect(10, 19, 21, 20, 'R').rows(13, 21, ['.R..R.', 'RRRRRR', 'RRRRRR', '.RRRR.', '..RR..']);
    a.rect(11, 7, 20, 13, 'W').rows(12, 8, ['.GG..GG.', 'GKGGGGKG', 'GGGGGGGG', 'GKGGGGKG', '.GKKKKG.']);
    return s.draw(strap).draw(ties).draw(a).draw(pocket);
  }],

  ['birthday cake', () => {
    const s = scene(S, S, 'B');
    for (const [x, y, c] of [[2, 3, 'C'], [5, 9, 'Y'], [1, 15, 'M'], [3, 22, 'C'], [28, 2, 'M'], [26, 8, 'C'], [30, 13, 'Y'], [28, 20, 'M'], [12, 1, 'M'], [19, 2, 'C'], [5, 28, 'Y'], [26, 28, 'C']]) s.px(c, [x, y], [x + 1, y]);
    const stand = part().ell(15.5, 26.5, 13.5, 2.4, 'W').rect(13, 28, 18, 29, 'W').rect(10, 30, 21, 30, 'W').outline();
    stand.shade('W', 'S');
    const rim = (x, cy) => Math.round(cy + 3.4 * Math.sqrt(Math.max(0, 1 - ((x - 15.5) / 11) ** 2)));
    const cake = part().ell(15.5, 13.5, 11, 3.4, 'M').rect(5, 13, 26, 23, 'M').ell(15.5, 23, 11, 3.4, 'M').outline();
    cake.shade('M', 'R', { depth: 2 });
    for (let x = 5; x <= 26; x++) { cake.px('W', [x, rim(x, 13.5)]); if (x % 3 !== 0) cake.px('W', [x, rim(x, 13.5) + 1]); cake.px('W', [x, rim(x, 23) - 1]); }
    for (const x of [8, 15, 22]) cake.px('W', [x, rim(x, 18.5) - 1], [x + 1, rim(x + 1, 18.5) - 1]).px('Y', [x, rim(x, 18.5)], [x + 1, rim(x + 1, 18.5)]);
    cake.edge('W', 'S', 'r', { against: 'K' });
    const candles = part();
    for (const x of [9, 15, 21]) candles.rect(x, 6, x + 1, 13, 'C').px('W', [x, 7], [x + 1, 8], [x, 10], [x + 1, 11]);
    candles.outline();
    for (const x of [9, 15, 21]) candles.rows(x - 1, 0, ['.Y..', '.YY.', 'YYYY', 'YOOY', '.OO.']).px('K', [x, 5], [x + 1, 5]);
    return s.draw(stand).draw(cake).draw(candles);
  }],

  ['oven', () => {
    const s = scene(S, S, 'Y').band(28, 31, 'N').band(28, 28, 'A');
    for (const x of [7, 15, 23, 31]) s.rect(x, 0, x, 27, 'W');
    for (const y of [4, 12, 20]) s.rect(0, y, 31, y, 'W');
    const o = part().rrect(3, 3, 28, 28, 2, 'C').rect(5, 29, 7, 29, 'K').rect(24, 29, 26, 29, 'K').outline();
    o.edge('C', 'B', 'br', { against: 'K', depth: 2 }).rect(4, 4, 27, 9, 'W').rect(4, 9, 27, 9, 'S');
    for (const x of [7, 12, 17]) o.circ(x, 6.5, 1.5, 'R').px('W', [x, 6]).px('K', [x, 8]);
    o.rect(21, 5, 25, 7, 'K').px('Y', [22, 6], [24, 6]);
    o.rrect(6, 13, 25, 25, 1, 'K').rect(8, 15, 23, 23, 'O').rect(8, 15, 23, 16, 'Y').rect(8, 22, 23, 22, 'K');
    o.rect(7, 11, 24, 11, 'S').px('W', [8, 11], [9, 11], [10, 11]).px('K', [6, 11], [25, 11]);
    o.rows(11, 17, ['...AAAA...', '.AAAAAAAA.', 'AAAAAAAAAA', 'SSSSSSSSSS', '.SSSSSSSS.']).px('N', [19, 18], [20, 19], [18, 17]).px('W', [13, 18], [14, 17]).px('R', [15, 16], [16, 16]);
    o.px('Y', [9, 18], [22, 18], [9, 20], [22, 20]);
    return s.draw(o);
  }],

  ['gingerbread house', () => {
    const s = scene(S, S, 'V').band(27, 31, 'W');
    s.sprinkle('W', 12, 4, { y1: 24 }).circ(4.5, 4.5, 3, 'Y').circ(6, 3.6, 2.6, 'V').px('S', [2, 29], [3, 29], [4, 30], [26, 29], [27, 29], [28, 30], [12, 30], [19, 30]);
    const chimney = part().rect(20, 5, 22, 11, 'N').rect(19, 3, 23, 4, 'W').outline();
    const walls = part().poly([[6, 27], [6, 15], [15.5, 5], [25, 15], [25, 27]], 'N').outline();
    walls.shade('N', 'U', { depth: 2 });
    walls.rrect(12, 19, 19, 27, 3, 'W').rrect(13, 20, 18, 27, 2, 'R').px('Y', [17, 24]).px('U', [18, 22], [18, 23], [18, 24], [18, 25], [18, 26], [18, 27]);
    for (const x of [7, 20]) walls.rect(x, 17, x + 4, 21, 'W').rect(x + 1, 18, x + 3, 20, 'Y').px('O', [x + 3, 20], [x + 2, 20], [x + 3, 19]);
    walls.rows(13, 10, ['.WRR.', 'RWRWW', 'RRWRR', 'WWRWR', '.RRW.']);
    for (let x = 7; x <= 24; x += 2) if (x < 12 || x > 19) walls.px('W', [x, 26]);
    const roof = part().line(15.5, 4.5, 3, 16.5, 'W', 3.4).mirror(15.5).outline();
    roof.shade('W', 'S');
    roof.rect(10, 8, 11, 9, 'R').rect(6, 12, 7, 13, 'G').rect(20, 8, 21, 9, 'G').rect(24, 12, 25, 13, 'R');
    return s.draw(chimney).draw(walls).draw(roof);
  }],

  ['wedding cake', () => {
    const s = scene(S, S, 'U').dots('M', 8, 8, { x0: 3, y0: 2 });
    s.twinkle(4, 6, 'W').twinkle(27, 4, 'W').px('W', [26, 12], [3, 14]);
    const stand = part().ell(15.5, 28, 14, 1.6, 'Y').rect(12, 29, 19, 30, 'Y').outline();
    stand.px('O', [18, 29], [19, 29], [18, 30], [19, 30], [26, 28], [27, 28], [28, 28]).px('W', [4, 28], [5, 28]);
    const tier = (x0, y0, x1, y1) => {
      const t = part().rrect(x0, y0, x1, y1, 1, 'W').outline();
      t.shade('W', 'S', { depth: 2 }).rect(x0, y1 - 1, x1, y1 - 1, 'M').px('R', [x1 - 1, y1 - 1], [x1, y1 - 1]);
      for (let x = x0 + 2; x <= x1 - 3; x += 3) t.px('M', [x, y0 + 2]);
      return t;
    };
    const rose = (x, y) => part().rows(x, y, ['MM.', 'MRM', '.MM']).px('G', [x - 1, y + 2], [x + 3, y + 1], [x + 3, y + 2]);
    const topper = part().heart(15.5, 1, 7, 'R').outline();
    topper.px('M', [13, 2], [14, 2], [13, 3]).px('U', [17, 5], [16, 6], [18, 4]);
    s.draw(stand).draw(tier(4, 20, 27, 27)).draw(tier(8, 13, 23, 19)).draw(tier(11, 7, 20, 12)).draw(topper);
    return s.draw(rose(5, 17)).draw(rose(5, 17).flipX()).draw(rose(8, 10)).draw(rose(8, 10).flipX());
  }],

  ['bread basket', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 3, y1: 24 }).band(27, 31, 'A').band(27, 27, 'N');
    const handle = part().arc(15.5, 17, 12.5, 15, 180, 360, 'N', 2.4).outline();
    handle.edge('N', 'A', 'tl', { against: 'K' });
    const stick = (x0, y0, x1, y1) => {
      const b = capsule(part(), x0, y0, x1, y1, 2.8, 'O').outline();
      b.shade('O', 'N');
      for (const t of [0.12, 0.34, 0.56]) { const x = Math.round(x1 + (x0 - x1) * t), y = Math.round(y1 + (y0 - y1) * t), d = x1 < x0 ? 1 : -1; pipe(b, [[x - d, y - 1], [x, y], [x + d, y + 1], [x, y - 1], [x + d, y]], 'A', 'ON'); }
      return b;
    };
    const loaf = dome(part(), 21.5, 14, 6.5, 5.5, 4, 'O').outline();
    loaf.shade('O', 'N', { depth: 2 }).px('A', [20, 11], [21, 10], [23, 11], [24, 10], [26, 12], [25, 13]).px('Y', [17, 13], [17, 12], [18, 11], [18, 10], [19, 10]);
    const roll = part().ell(9.5, 14.5, 5, 4.2, 'A').outline();
    roll.shade('A', 'O', { depth: 2 }).px('N', [7, 13], [8, 12], [10, 13], [11, 12]);
    const b = part().poly([[3, 18], [28, 18], [26, 29], [5, 29]], 'N').outline();
    b.where((x, y) => b.get(x, y) === 'N' && (Math.floor(x / 3) + Math.floor((y - 18) / 2)) % 2 === 0, 'A');
    b.edge('A', 'O', 'r', { against: 'K', depth: 2 }).edge('N', 'U', 'r', { against: 'K', depth: 2 });
    const rim = part().rrect(2, 16, 29, 18, 1, 'A').outline();
    rim.where((x, y) => rim.get(x, y) === 'A' && (x + y) % 3 === 0, 'N');
    const cloth = part().poly([[11, 17], [22, 17], [16.5, 25]], 'W').outline();
    cloth.where((x, y) => cloth.get(x, y) === 'W' && (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0, 'R');
    return s.draw(handle).draw(stick(12, 17, 6, 4)).draw(stick(17, 17, 24, 3.5)).draw(loaf).draw(roll).draw(b).draw(rim).draw(cloth);
  }],
];
