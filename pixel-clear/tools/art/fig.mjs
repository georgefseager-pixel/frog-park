// Fig: the dance floor. 36 x 36.
import { scene, layer } from './draw.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Recolours the `base` cells of a layer in horizontal bands. tops[i] is the
// first row of colour cols[i]; the last band runs on to the bottom.
function bands(l, base, cols, tops) {
  const hits = [];
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.get(x, y) === base) hits.push([x, y]);
  for (const [x, y] of hits) {
    let i = 0;
    while (i < cols.length - 1 && y >= tops[i + 1]) i++;
    l.set(x, y, cols[i]);
  }
  return l;
}

// A sunburst: wedges of c fanning out from (cx, cy), n of them, over cells of `only`.
function rays(l, cx, cy, n, c, only = null, turn = 0) {
  return l.where((x, y) => {
    const a = Math.atan2(y - cy, x - cx) / (2 * Math.PI) + 1 + turn;
    return Math.floor(a * n * 2) % 2 === 0 && (only === null || l.get(x, y) === only);
  }, c);
}

// A little daisy, 5 x 5 before its outline, centred on (x, y).
const daisy = (x, y, petal = 'W', mid = 'Y') => part().rows(x - 2, y - 2, ['.p.p.', 'ppppp', '.pmp.', 'ppppp', '.p.p.'].map((r) => r.replaceAll('p', petal).replaceAll('m', mid))).outline();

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

// A turned frame: frame(cx, cy, dx, dy)(x, y) gives [u, v] for a cell, u measured
// from (cx, cy) along the direction (dx, dy) and v across it.
const frame = (cx, cy, dx, dy) => {
  const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
  return (x, y) => [(x - cx) * ux + (y - cy) * uy, -(x - cx) * uy + (y - cy) * ux];
};
// Fills the cells of l whose (u, v) in frame f pass the test.
const turned = (l, f, test, c) => l.where((x, y) => test(...f(x, y)), c);

// Leans a layer: every column slides up by one row for each `per` columns to the
// right of column x0 (and down to its left). Upright lines stay upright.
const lean = (l, per, x0 = 18) => {
  const old = l.g;
  l.g = Array.from({ length: l.h }, () => new Array(l.w).fill(null));
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (old[y][x] !== null) l.set(x, y - Math.floor((x - x0) / per), old[y][x]);
  return l;
};

// Little music notes to float about a scene. 'c' is swapped for the colour.
const stamp = (l, x, y, lines, c) => l.rows(x, y, lines.map((r) => r.replaceAll('c', c)));
const quaver = (l, x, y, c) => stamp(l, x, y, ['..cc.', '..c.c', '..c.c', '..c..', '.cc..', 'ccc..', '.c...'], c);
const pair = (l, x, y, c) => stamp(l, x, y, ['...cccc', '..ccccc', '..c...c', '..c...c', '.cc..cc', 'ccc.ccc', '.c...c.'], c);

export const pictures = [
  ['equaliser bars', () => {
    const s = scene(S, S, 'V');
    const cols = ['R', 'O', 'Y', 'G', 'C', 'B', 'P'], tall = [5, 8, 6, 10, 7, 9, 4];
    cols.forEach((c, i) => {
      const x = 1 + i * 5;
      for (let k = 0; k < 10; k++) s.rect(x, 30 - k * 3, x + 3, 31 - k * 3, k < tall[i] ? c : 'K');
      s.rect(x, 30 - tall[i] * 3, x + 3, 30 - tall[i] * 3, 'W').px('W', [x, 34 - tall[i] * 3]);
    });
    return s.band(33, 33, 'S');
  }],

  ['rainbow heart', () => {
    const s = scene(S, S, 'W');
    rays(s, 17.5, 17.5, 8, 'M');
    const h = part().heart(17.5, 4, 30, 'W');
    bands(h, 'W', ['R', 'O', 'Y', 'G', 'B', 'P'], [0, 9, 13, 17, 21, 25]);
    h.outline();
    h.edge('R', 'U', 'r', { against: 'K', depth: 2 }).edge('O', 'R', 'r', { against: 'K', depth: 2 }).edge('Y', 'O', 'r', { against: 'K', depth: 2 });
    h.edge('G', 'D', 'r', { against: 'K', depth: 2 }).edge('B', 'V', 'r', { against: 'K', depth: 2 }).edge('P', 'V', 'r', { against: 'K', depth: 2 });
    h.px('W', [5, 8], [5, 9], [6, 7], [7, 6], [8, 6], [5, 11]);
    h.rect(11, 14, 12, 15, 'K').rect(23, 14, 24, 15, 'K').px('W', [11, 14], [23, 14]);
    h.px('K', [16, 17], [17, 18], [18, 18], [19, 17]).px('M', [8, 17], [9, 17], [10, 17], [25, 17], [26, 17], [27, 17]);
    return s.draw(h);
  }],

  ['peace sign', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 0, y0: 3 });
    const p = part().circ(17, 17, 14.3, 'W');
    p.where((x, y) => (x - 17) ** 2 + (y - 17) ** 2 <= 11.3 ** 2, 'S');
    p.rect(16, 4, 18, 30, 'W');
    capsule(p, 17, 17, 8.5, 25.5, 1.45, 'W'); capsule(p, 17, 17, 25.5, 25.5, 1.45, 'W');
    p.fill(11, 14, 'R').fill(23, 14, 'Y').fill(13, 26, 'B').fill(21, 26, 'G');
    p.outline();
    p.edge('W', 'S', 'br', { against: 'K' });
    p.px('W', [8, 13], [9, 12], [10, 11], [8, 15], [9, 14], [21, 11], [22, 10], [23, 9]);
    return s.draw(p).draw(daisy(3, 3)).draw(daisy(32, 3)).draw(daisy(3, 32)).draw(daisy(32, 32));
  }],

  ['vinyl record', () => {
    const s = scene(S, S, 'A').dots('O', 6, 6, { x0: 2, y0: 2 });
    const sl = part().rect(2, 2, 23, 23, 'B').outline();
    sl.shade('B', 'V');
    for (let i = 0; i < 4; i++) sl.where((x, y) => sl.get(x, y) === 'B' && x + y >= 14 + i * 3 && x + y < 17 + i * 3, 'ROYG'[i]);
    sl.px('W', [4, 4], [5, 4], [4, 5]).twinkle(19, 5, 'W');
    const cx = 21.5, cy = 21.5;
    const d = part().circ(cx, cy, 12.5, 'K');
    // the shine: two wedges across the grooves
    d.where((x, y) => {
      const r = Math.hypot(x - cx, y - cy), a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
      return r > 5.6 && r < 11.6 && (Math.abs(a + 132) < 9 || Math.abs(a - 48) < 9);
    }, 'S');
    d.arc(cx, cy, 7.6, 7.6, 0, 360, 'K').arc(cx, cy, 9.8, 9.8, 0, 360, 'K');
    d.px('W', [14, 13], [15, 14], [13, 14]);
    d.circ(cx, cy, 4.6, 'R').outline();
    d.shade('R', 'U').circ(cx, cy, 1.6, 'Y').rect(21, 21, 22, 22, 'K').px('W', [19, 18], [20, 18], [19, 19]);
    return s.draw(sl).draw(d);
  }],

  ['music notes', () => {
    const s = scene(S, S, 'M');
    for (let x = 0; x < S; x++) for (const k of [-8, -4, 0, 4, 8]) s.set(x, Math.round(19 + k + 3 * Math.sin(((x - 4) / 36) * 2 * Math.PI)), 'W');
    const n = part();
    rell(n, 6.5, 28, 4.4, 3.3, -20, 'B'); rell(n, 18.5, 25.5, 4.4, 3.3, -20, 'B');
    n.rect(9, 12, 10, 28, 'B').rect(21, 9, 22, 25, 'B');
    n.poly([[9, 10], [22, 7], [22, 12], [9, 15]], 'B');
    n.outline();
    n.shade('B', 'V').edge('B', 'C', 'tl', { against: 'K' });
    const q = part();
    rell(q, 27, 18, 3.9, 3, -20, 'Y');
    q.rect(29, 3, 30, 18, 'Y').curve([30, 3], [34, 6], [33, 11], 'Y', 2.2);
    q.outline();
    q.shade('Y', 'O').px('W', [25, 17], [26, 16]);
    const small = part();
    quaver(small, 29, 26, 'P'); quaver(small, 2, 2, 'P');
    small.outline();
    return s.draw(n).draw(q).draw(small).twinkle(16, 3, 'W').px('W', [13, 20], [24, 30], [3, 13]);
  }],

  ['cassette tape', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 3, y0: 2 });
    const c = part().rrect(3, 7, 32, 28, 2, 'P').outline();
    c.shade('P', 'V', { depth: 2 }).px('W', [4, 8], [5, 8], [4, 9]);
    c.rect(6, 9, 29, 21, 'W');
    c.rect(6, 9, 29, 10, 'R').rect(6, 11, 29, 11, 'O').rect(6, 12, 29, 12, 'C');
    c.rrect(9, 14, 26, 20, 2, 'K');
    c.circ(12.5, 17, 2.5, 'W').circ(22.5, 17, 2.5, 'W').rect(12, 16, 13, 17, 'K').rect(22, 16, 23, 17, 'K');
    c.rect(16, 16, 19, 18, 'N');
    c.poly([[9, 28], [11, 23], [24, 23], [26, 28]], 'S').px('K', [13, 26], [17, 26], [18, 26], [22, 26]).px('W', [11, 23], [12, 23], [13, 23]);
    c.px('K', [5, 8], [30, 8], [5, 26], [30, 26]);
    return s.draw(c).twinkle(5, 3, 'W').twinkle(30, 32, 'W').px('W', [31, 2], [4, 32]);
  }],

  ['disco ball', () => {
    const s = scene(S, S, 'V');
    const cx = 17.5, cy = 20, R = 13;
    rays(s, cx, cy, 7, 'P', null, 0.02);
    s.circ(cx, cy, 16, 'V');
    const b = part().circ(cx, cy, R, 'S');
    // mirror tiles: lit from the top left
    b.where((x, y) => b.get(x, y) === 'S' && (x - cx) + (y - cy) < -10, 'W');
    b.where((x, y) => b.get(x, y) === 'S' && (x - cx) + (y - cy) < -3, 'C');
    b.where((x, y) => b.get(x, y) === 'S' && (x - cx) + (y - cy) > 8, 'B');
    // the grid: straight rows, curved columns
    for (let y = 7; y <= 33; y++) if ((y - 7) % 4 === 3) b.where((x, yy) => yy === y && b.get(x, yy) !== null, 'V');
    for (const k of [-0.86, -0.6, -0.31, 0, 0.31, 0.6, 0.86]) {
      const pts = [];
      for (let y = cy - R; y <= cy + R; y += 0.5) pts.push([cx + Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) * k, y]);
      b.stroke(pts, 'V');
    }
    // a few tiles catch the coloured lights
    for (const [x, y, c] of [[20, 20, 'M'], [11, 28, 'M'], [15, 24, 'Y'], [24, 16, 'Y'], [12, 13, 'M'], [26, 24, 'M']]) if (b.get(x, y) !== 'V') b.fill(x, y, c);
    b.outline();
    const top = part().rect(16, 4, 19, 5, 'S').rect(17, 0, 18, 3, 'S').outline().px('W', [16, 4], [17, 1], [17, 3]);
    s.twinkle(3, 17, 'Y', 2).twinkle(32, 9, 'Y', 2).twinkle(32, 31, 'W').px('Y', [3, 29], [6, 7]).px('W', [2, 24], [33, 19], [5, 33], [29, 3]);
    return s.draw(top).draw(b);
  }],

  ['bunch of balloons', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 35, 12, 'W').cloud(31, 34, 11, 'W').cloud(30, 4, 9, 'W');
    const spots = [[9, 8, 'Y', 'O'], [26.5, 8.5, 'B', 'V'], [6.5, 18, 'R', 'U'], [29, 18.5, 'P', 'V'], [17.5, 14.5, 'G', 'D']];
    const strings = part();
    for (const [cx, cy] of spots) strings.line(cx, cy + 7, 17.5, 33, 'K');
    s.draw(strings);
    for (const [cx, cy, c, lo] of spots) {
      const b = part().ell(cx, cy, 5.6, 6.6, c).rect(Math.floor(cx), Math.round(cy + 7), Math.ceil(cx), Math.round(cy + 7), c).outline();
      b.shade(c, lo, { depth: 2 }).px('W', [Math.round(cx - 3), Math.round(cy - 3)], [Math.round(cx - 2), Math.round(cy - 4)], [Math.round(cx - 3), Math.round(cy - 2)]);
      s.draw(b);
    }
    const bow = part().rows(14, 30, ['RR....RR', 'RRR..RRR', 'RRRRRRRR', 'RRR..RRR', 'RR....RR']).outline().px('W', [15, 31], [20, 31]);
    return s.draw(bow);
  }],

  ['platform boot', () => {
    const s = scene(S, S, 'M').band(34, 35, 'P');
    s.twinkle(4, 6, 'W', 2).twinkle(29, 8, 'W', 2).twinkle(4, 25, 'W').px('W', [27, 15], [31, 2], [2, 15], [25, 3]).px('Y', [6, 13], [30, 14], [24, 11], [2, 31], [28, 19]);
    const sole = part().rect(9, 27, 32, 28, 'W').rect(9, 29, 15, 33, 'W').rrect(18, 27, 33, 33, 2, 'W');
    bands(sole, 'W', ['R', 'O', 'Y', 'G', 'B'], [0, 29, 30, 31, 32]);
    sole.outline();
    const b = part().poly([[10, 2], [21, 2], [20, 17], [25, 19], [30, 21], [32, 24], [32, 26], [9, 26], [9, 17]], 'P').outline();
    b.shade('P', 'V', { depth: 2 }).rect(10, 2, 21, 4, 'W').edge('W', 'S', 'b');
    b.star(15, 12, 4.4, 'Y').px('W', [11, 7], [11, 8], [11, 9], [27, 22], [28, 22], [27, 23]).px('O', [17, 14], [16, 15]);
    return s.draw(sole).draw(b);
  }],

  ['lava lamp', () => {
    const s = scene(S, S, 'V').band(31, 35, 'N').band(31, 31, 'A');
    s.circ(17.5, 15, 15, 'B');
    const glass = part().poly([[13, 5], [22, 5], [26, 25], [9, 25]], 'P').outline();
    glass.shade('P', 'V', { depth: 2, sides: 'r' });
    glass.ell(16.5, 23, 5, 2.6, 'M').ell(15, 20.5, 2.4, 2.4, 'M').ell(19.5, 13.5, 2.6, 3, 'M').circ(16, 8.5, 1.5, 'M').circ(21.5, 20, 1.3, 'M');
    glass.px('W', [18, 12], [18, 13], [14, 19], [15, 7]).rect(11, 9, 11, 16, 'W').px('W', [12, 7], [12, 8]);
    const base = part().poly([[8, 26], [27, 26], [22, 29], [27, 34], [8, 34], [13, 29]], 'S').poly([[14, 1], [21, 1], [22, 4], [13, 4]], 'S').outline();
    base.shade('S', 'V', { depth: 2 }).px('W', [10, 27], [11, 27], [14, 2], [15, 2], [11, 32], [11, 33], [12, 31]);
    return s.draw(glass).draw(base).twinkle(3, 5, 'Y').twinkle(32, 9, 'Y').px('W', [2, 19], [33, 21], [30, 2], [5, 27]).px('Y', [31, 27], [4, 13]);
  }],

  ['roller skate', () => {
    const s = scene(S, S, 'Y').band(32, 35, 'O').band(32, 32, 'W');
    s.rect(0, 9, 4, 9, 'W').rect(0, 15, 3, 15, 'W').rect(0, 21, 4, 21, 'W').twinkle(29, 5, 'W', 2).px('W', [25, 9], [33, 12], [23, 3]);
    const under = part().rect(9, 24, 13, 27, 'S').rect(23, 24, 27, 27, 'S').circ(31.5, 25.5, 1.7, 'R').outline();
    const wheels = part().circ(11.5, 28.5, 3.6, 'M').circ(25.5, 28.5, 3.6, 'M').outline();
    wheels.shade('M', 'R').rect(11, 28, 12, 29, 'Y').rect(25, 28, 26, 29, 'Y').px('K', [12, 29], [26, 29]).px('W', [9, 27], [10, 26], [23, 27], [24, 26]);
    const boot = part().poly([[8, 3], [18, 3], [18, 11], [24, 13], [29, 16], [30, 19], [30, 21], [7, 21], [7, 6]], 'W').rect(6, 22, 31, 23, 'N').outline();
    boot.shade('W', 'S', { depth: 1 });
    boot.where((x, y) => boot.get(x, y) === 'W' && x >= 8 && x <= 22 && x + y >= 22 && x + y <= 23, 'R');
    boot.where((x, y) => boot.get(x, y) === 'W' && x >= 8 && x <= 24 && x + y >= 25 && x + y <= 26, 'Y');
    boot.where((x, y) => boot.get(x, y) === 'W' && x >= 8 && x <= 26 && x + y >= 28 && x + y <= 29, 'B');
    boot.rect(8, 3, 18, 4, 'M').px('K', [17, 6], [18, 7], [17, 8], [18, 9], [17, 10], [19, 11], [20, 12], [21, 12], [22, 13], [23, 13]);
    boot.px('S', [26, 18], [27, 18], [28, 19]);
    return s.draw(under).draw(wheels).draw(boot);
  }],

  ['tambourine', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 1, y0: 1 });
    const cx = 17.5, cy = 15.5;
    const rib = part().curve([12, 26], [6, 30], [10, 35], 'R', 2.4).curve([23, 26], [29, 30], [26, 35], 'G', 2.4).outline();
    const t = part().circ(cx, cy, 13.5, 'N').outline();
    t.shade('N', 'U', { depth: 2 }).edge('N', 'A', 'tl', { against: 'K' });
    t.circ(cx, cy, 9.4, 'K').circ(cx, cy, 8.5, 'W');
    t.edge('W', 'S', 'br', { depth: 2 }).px('S', [12, 11], [13, 10], [14, 10]);
    const zils = part();
    for (let i = 0; i < 8; i++) {
      const a = ((i * 45 + 22.5) * Math.PI) / 180, x = Math.round(cx + Math.cos(a) * 11.5 - 0.5) + 0.5, y = Math.round(cy + Math.sin(a) * 11.5 - 0.5) + 0.5;
      zils.rect(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 'K').rect(x - 0.5, y - 1.5, x + 0.5, y + 1.5, 'Y').rect(x - 1.5, y - 0.5, x + 1.5, y + 0.5, 'Y').px('W', [x - 0.5, y - 0.5]);
    }
    return s.draw(rib).draw(t).draw(zils).px('W', [2, 5], [3, 3], [5, 2], [33, 5], [32, 3], [30, 2]);
  }],

  ['maracas', () => {
    const s = scene(S, S, 'C');
    // bunting along the top
    s.curve([0, 1], [17.5, 5], [35, 1], 'K');
    [[2, 'R'], [8, 'Y'], [14, 'M'], [20, 'G'], [26, 'R'], [32, 'Y']].forEach(([x, c]) => {
      const y = Math.round(1.6 + 2.2 * (1 - ((x - 16) / 17.5) ** 2));
      s.rows(x, y + 1, ['ccccc', '.ccc.', '..c..'].map((r) => r.replaceAll('c', c)));
    });
    const one = (hx, hy, dx, dy, c, lo) => {
      const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
      const m = part();
      capsule(m, hx + ux * 6, hy + uy * 6, hx + ux * 21, hy + uy * 21, 1.5, 'N');
      m.outline().edge('N', 'A', 'tl', { against: 'K' });
      const head = part();
      head.where((x, y) => { const u = (x - hx) * ux + (y - hy) * uy, v = -(x - hx) * uy + (y - hy) * ux; return (u / 8.2) ** 2 + (v / 6.6) ** 2 <= 1; }, c);
      head.outline().shade(c, lo, { depth: 2 });
      head.where((x, y) => { const u = (x - hx) * ux + (y - hy) * uy; return 'RGUD'.includes(head.get(x, y) || '-') && Math.abs(u - 0.5) <= 1.8; }, 'Y');
      head.where((x, y) => { const u = (x - hx) * ux + (y - hy) * uy; return 'RGUD'.includes(head.get(x, y) || '-') && Math.abs(Math.abs(u - 0.5) - 2.7) <= 0.9; }, 'W');
      head.edge('Y', 'O', 'r', { against: 'K', depth: 2 });
      return m.draw(head);
    };
    const a = one(26, 17, -13, 20, 'G', 'D'), b = one(9, 17, 13, 20, 'R', 'U');
    b.glint(5, 13, 'W', 3); a.glint(23, 12, 'W', 3);
    s.px('W', [2, 24], [3, 27], [33, 25], [32, 28], [17, 10], [17, 31], [6, 33], [30, 33]).px('M', [1, 30], [34, 22], [14, 22]).px('Y', [20, 33], [3, 20], [33, 31]);
    return s.draw(a).draw(b);
  }],

  ['stack of speakers', () => {
    const s = scene(S, S, 'O');
    rays(s, 17.5, 17, 9, 'Y');
    s.band(32, 35, 'N').band(32, 32, 'A');
    const low = part().rect(7, 18, 28, 32, 'V').outline();
    low.edge('V', 'B', 'tl', { against: 'K' });
    low.circ(17.5, 25, 6.4, 'K').circ(17.5, 25, 5.4, 'S').circ(17.5, 25, 3.6, 'K').circ(17.5, 25, 1.5, 'S').px('W', [13, 23], [14, 22], [13, 24], [16, 24]);
    low.px('S', [8, 19], [27, 19], [8, 31], [27, 31]).rect(24, 20, 25, 21, 'R');
    const top = part().rect(9, 3, 26, 16, 'V').outline();
    top.edge('V', 'B', 'tl', { against: 'K' });
    top.circ(17.5, 11, 4.4, 'K').circ(17.5, 11, 3.4, 'S').circ(17.5, 11, 1.8, 'K').px('W', [15, 9], [15, 10], [16, 9]);
    top.circ(12, 6, 1.6, 'K').px('S', [12, 6]).circ(23, 6, 1.6, 'K').px('S', [23, 6]).rect(22, 13, 23, 14, 'R');
    const waves = part();
    for (const [r, a] of [[3, 30], [6, 38], [9, 44]]) waves.arc(28, 13, r + 2, r + 3, -a, a, 'W').arc(7, 13, r + 2, r + 3, 180 - a, 180 + a, 'W');
    return s.draw(waves).draw(low).draw(top);
  }],

  ['star sunglasses', () => {
    const s = scene(S, S, 'C');
    rays(s, 17.5, 20, 8, 'W');
    const f = part().ell(17.5, 23.5, 14.5, 10.5, 'G').circ(9, 12, 5.5, 'G').circ(26, 12, 5.5, 'G');
    bands(f, 'G', ['R', 'O', 'Y', 'G', 'B'], [0, 15, 20, 25, 30]);
    f.outline();
    f.rows(11, 25, ['K............K', '.K..........K.', '..KKKKKKKKKK..', '...KRRRRRRK...', '....KKKKKK....']).rect(5, 23, 7, 24, 'M').rect(28, 23, 30, 24, 'M');
    const g = part().star(9.5, 13.5, 8.3, 'Y', 0.5).star(25.5, 13.5, 8.3, 'Y', 0.5).rect(16, 10, 19, 11, 'Y').outline();
    g.shade('Y', 'O');
    const lens = part().star(9.5, 13.8, 5, 'V', 0.52).star(25.5, 13.8, 5, 'V', 0.52);
    lens.where((x, y) => lens.get(x, y) === 'V' && y >= 15, 'B').px('W', [8, 11], [9, 10], [24, 11], [25, 10], [10, 13], [26, 13]);
    return s.draw(f).draw(g).draw(lens);
  }],

  ['bongos', () => {
    const s = scene(S, S, 'G').band(30, 35, 'Y');
    const frond = (x0, y0, x1, y1) => { capsule(s, x0, y0, x1, y1, 2.6, 'D'); s.line(x0, y0, x1, y1, 'G'); };
    frond(-2, 5, 10, 1); frond(-1, 11, 7, 6); frond(37, 5, 25, 1); frond(36, 11, 28, 6);
    s.px('O', [3, 32], [9, 34], [15, 33], [21, 34], [28, 33], [33, 31]).ell(17.5, 30.5, 15, 1.4, 'O');
    const link = part().rect(13, 17, 20, 22, 'N').outline();
    const drum = (cx, top, rx, bot, rb) => {
      const d = part().poly([[cx - rx, top], [cx + rx, top], [cx + rb, bot], [cx - rb, bot]], 'O').ell(cx, bot, rb, 1.6, 'O').ell(cx, top, rx, rx * 0.42, 'O').outline();
      d.shade('O', 'R', { depth: 2 });
      d.where((x, y) => 'OR'.includes(d.get(x, y) || '-') && y >= top + 8 && y <= top + 11, 'Y').edge('Y', 'O', 'r', { against: 'K', depth: 2 });
      for (let x = Math.ceil(cx - rx) + 2; x < cx + rx - 2; x += 3) d.px('R', [x, top + 9], [x + 1, top + 10]);
      d.ell(cx, top, rx, rx * 0.42, 'S').ell(cx, top - 0.3, rx - 1.2, rx * 0.42 - 1, 'W');
      for (const k of [-0.62, 0, 0.62]) d.rect(Math.round(cx + rx * k), Math.round(top + rx * 0.42 * Math.sqrt(1 - k * k)) + 1, Math.round(cx + rx * k), Math.round(top + rx * 0.42 * Math.sqrt(1 - k * k)) + 3, 'S');
      return d;
    };
    const a = drum(8.5, 13, 6.5, 28, 4.6), b = drum(25.5, 11, 8, 30, 5.8);
    a.px('A', [9, 14], [10, 14], [11, 14], [12, 13]); b.px('A', [27, 12], [28, 12], [29, 12], [30, 11], [26, 12]);
    return s.draw(link).draw(a).draw(b).px('W', [4, 8], [8, 7], [12, 8], [20, 5], [25, 4], [31, 5]);
  }],

  ['headphones', () => {
    const s = scene(S, S, 'V');
    for (const r of [17, 21]) s.arc(17.5, 22, r, r, 150, 215, 'B').arc(17.5, 22, r, r, -35, 30, 'B');
    const band = part().arc(17.5, 19, 14.5, 12.5, 180, 360, 'M', 3.2).outline();
    band.shade('M', 'R').px('W', [9, 8], [10, 7], [11, 7]);
    const f = part().ell(17.5, 24, 12, 9.4, 'G').circ(11, 14, 5, 'G').circ(24, 14, 5, 'G');
    bands(f, 'G', ['R', 'O', 'Y', 'G', 'B'], [0, 15, 19, 24, 29]);
    f.outline();
    f.circ(11, 14.5, 2.5, 'K').circ(24, 14.5, 2.5, 'K').px('W', [10, 13], [10, 14], [23, 13], [23, 14]);
    f.px('K', [13, 24], [14, 25], [15, 26], [16, 26], [17, 26], [18, 26], [19, 26], [20, 26], [21, 25], [22, 24]);
    f.rect(9, 24, 11, 25, 'M').rect(24, 24, 26, 25, 'M');
    const cups = part().rrect(1, 16, 5, 30, 2, 'M').rect(6, 18, 6, 28, 'S').rrect(30, 16, 34, 30, 2, 'M').rect(29, 18, 29, 28, 'S').outline();
    cups.shade('M', 'R').px('W', [2, 18], [2, 19], [2, 20], [31, 18], [31, 19], [31, 20]);
    const notes = part();
    quaver(notes, 1, 2, 'C'); pair(notes, 28, 2, 'Y');
    return s.draw(band).draw(f).draw(cups).draw(notes);
  }],

  ['boombox', () => {
    const s = scene(S, S, 'P').band(30, 35, 'S').band(30, 30, 'W');
    for (let y = 3; y < 30; y += 5) s.band(y, y, 'V');
    for (let y = 0; y < 30; y += 5) for (let x = (y / 5) % 2 ? 4 : 9; x < S; x += 10) s.rect(x, y - 1, x, y + 2, 'V');
    const handle = part().rrect(8, 3, 27, 12, 2, 'S').rect(10, 5, 25, 12, '.').outline();
    const aerial = part().line(27, 9, 33, 1, 'S').outline().px('W', [33, 1]);
    const b = part().rrect(1, 10, 34, 31, 2, 'R').outline();
    b.shade('R', 'U', { depth: 2 });
    b.rect(3, 11, 32, 15, 'S').rect(12, 11, 23, 15, 'K').rect(13, 12, 22, 14, 'W').px('K', [15, 13], [20, 13]).px('R', [17, 13], [18, 13]);
    b.px('Y', [4, 12], [5, 12], [4, 13], [5, 13]).px('C', [7, 12], [8, 12], [7, 13], [8, 13]).px('K', [10, 12], [10, 13]);
    b.px('Y', [30, 12], [31, 12], [30, 13], [31, 13]).px('C', [27, 12], [28, 12], [27, 13], [28, 13]).px('K', [25, 12], [25, 13]);
    for (const cx of [9, 26]) {
      b.circ(cx, 23, 6.3, 'K').circ(cx, 23, 5.2, 'S').circ(cx, 23, 3.6, 'K').circ(cx, 23, 1.6, 'S');
      b.px('W', [cx - 4, 21], [cx - 3, 20], [cx - 4, 22], [cx - 1, 22]);
    }
    b.rect(16, 18, 19, 19, 'Y').rect(16, 21, 19, 22, 'C').rect(16, 24, 19, 25, 'W').rect(16, 27, 19, 28, 'W');
    const notes = part();
    quaver(notes, 1, 1, 'W');
    return s.draw(handle).draw(aerial).draw(b).draw(notes);
  }],

  ['trumpet', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    for (let y = 2; y < S; y += 6) for (let x = 2 + (((y - 2) / 6) % 2 ? 3 : 0); x < S; x += 6) s.px('D', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    const t = part();
    // drawn level, then leaned so the bell points up
    t.rect(3, 17, 26, 18, 'Y');
    t.where((x, y) => x >= 24 && x <= 33 && Math.abs(y - 17.5) <= 1 + ((x - 24) / 9) ** 2 * 8.5, 'Y');
    t.rect(6, 22, 26, 23, 'Y').rect(6, 17, 7, 23, 'Y').rect(25, 17, 26, 23, 'Y');
    for (const x of [11, 15, 19]) t.rect(x, 12, x + 2, 25, 'Y').rect(x + 1, 10, x + 1, 11, 'S').rect(x, 8, x + 2, 9, 'W');
    t.rect(0, 16, 1, 19, 'S').rect(2, 17, 2, 18, 'S');
    lean(t, 3);
    t.outline();
    t.edge('Y', 'O', 'br', { against: 'K' }).edge('W', 'S', 'r');
    const bell = part().where((x, y) => x >= 32 && x <= 33 && Math.abs(y - 17.5) <= 7.4, 'O');
    lean(bell, 3);
    t.draw(bell).px('W', [27, 13], [28, 12], [29, 11], [30, 9], [8, 20], [9, 20], [10, 19]);
    const notes = part();
    quaver(notes, 20, 2, 'M'); pair(notes, 3, 3, 'W'); quaver(notes, 28, 27, 'C');
    return s.draw(t).draw(notes);
  }],

  ['saxophone', () => {
    const s = scene(S, S, 'U');
    s.circ(17.5, 18, 15.5, 'P');
    const x = part();
    capsule(x, 13, 7, 15, 16, 1.9, 'Y'); capsule(x, 15, 16, 17, 25, 2.7, 'Y');
    x.arc(22, 25.5, 5, 5.2, 0, 180, 'Y', 6.2);
    x.poly([[24, 26], [30, 26], [32, 17], [34, 13], [22, 13], [24, 17]], 'Y');
    x.curve([13, 7], [12, 2], [6, 4], 'Y', 2.6);
    x.outline().shade('Y', 'O', { depth: 2 });
    x.ell(28, 13.6, 5.4, 1.6, 'O').rect(25, 14, 31, 14, 'K').px('W', [23, 13], [24, 12]);
    const mouth = part();
    capsule(mouth, 6, 4, 3, 6.5, 1.1, 'K');
    mouth.outline().px('S', [5, 4], [5, 5]);
    for (const [cx, cy] of [[14.5, 11], [15.5, 15], [16.5, 19], [17.5, 23], [27.5, 19], [27, 23]]) x.rect(Math.floor(cx), Math.floor(cy), Math.floor(cx) + 1, Math.floor(cy) + 1, 'W').px('S', [Math.floor(cx) + 1, Math.floor(cy) + 1]);
    x.px('W', [14, 8], [15, 21], [20, 28], [25, 16], [25, 17], [25, 18]).px('S', [19, 22], [19, 23], [20, 24], [23, 20], [23, 21]);
    const notes = part();
    quaver(notes, 21, 3, 'C'); pair(notes, 27, 2, 'W'); quaver(notes, 3, 20, 'C');
    return s.draw(mouth).draw(x).draw(notes).px('W', [2, 13], [33, 30], [4, 31]);
  }],

  ['tap shoes', () => {
    const s = scene(S, S, 'N');
    for (const x of [5, 17, 29]) s.rect(x, 0, x, 35, 'U');
    s.circ(17.5, 17.5, 16.5, 'Y');
    const shape = (cx) => part().ell(cx, 9.5, 5.6, 7.4, 'V').poly([[cx - 5.4, 10], [cx + 5.4, 10], [cx + 4.2, 27], [cx - 4.2, 27]], 'V').ell(cx, 27.5, 4.5, 5, 'V');
    // the left shoe, seen from above
    const a = shape(9).outline();
    a.shade('V', 'K', { depth: 2 });
    a.ell(9, 24.5, 2.8, 5.2, 'K').ell(9, 25.5, 1.8, 4, 'A').px('N', [8, 22], [9, 22], [10, 22], [10, 23], [10, 24]);
    a.px('W', [6, 6], [6, 7], [7, 5], [6, 9]).rect(7, 2, 11, 2, 'S');
    const bow = part().rows(5, 13, ['RR.....RR', 'RRR...RRR', 'RRRRRRRRR', 'RRR...RRR', 'RR.....RR']).outline().px('W', [5, 13], [12, 13]).px('U', [9, 15], [10, 15]);
    // the right shoe, turned over to show its taps
    const b = shape(26).swap('V', 'A').outline();
    b.edge('A', 'N', 'r', { against: 'K' });
    b.where((x, y) => b.get(x, y) === 'A' && y <= 12 && ((x - 26) / 4.5) ** 2 + ((y - 9.5) / 6.3) ** 2 <= 1, 'S');
    b.where((x, y) => b.get(x, y) === 'A' && y >= 25 && ((x - 26) / 3.4) ** 2 + ((y - 27.5) / 3.9) ** 2 <= 1, 'S');
    b.px('K', [26, 5], [23, 9], [29, 9], [26, 11], [24, 27], [28, 27], [26, 30]).px('W', [23, 6], [24, 5], [23, 7], [24, 26]).px('N', [26, 15], [26, 17], [26, 19], [26, 21]);
    return s.draw(a).draw(bow).draw(b).twinkle(17, 4, 'W').twinkle(18, 32, 'W').px('W', [17, 19], [2, 33], [33, 2]);
  }],

  ['electric guitar', () => {
    const s = scene(S, S, 'C');
    const burst = [];
    for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, r = i % 2 ? 12 : 18.5; burst.push([17.5 + Math.cos(a) * r, 17.5 + Math.sin(a) * r]); }
    s.poly(burst, 'W');
    const f = frame(11.5, 24.5, 1, -1);
    const g = part();
    turned(g, f, (u, v) => ((u + 3) / 6.5) ** 2 + (v / 7.2) ** 2 <= 1, 'R');
    turned(g, f, (u, v) => ((u - 3.5) / 5.5) ** 2 + (v / 5.8) ** 2 <= 1, 'R');
    turned(g, f, (u, v) => (u - 8.6) ** 2 + (v + 4.4) ** 2 <= 2.5 ** 2, 'R');
    turned(g, f, (u, v) => (u - 7.4) ** 2 + (v - 4.2) ** 2 <= 2.2 ** 2, 'R');
    g.outline().shade('R', 'U', { depth: 2 });
    turned(g, f, (u, v) => g.get(Math.round(11.5 + (u + v) * 0.7071), Math.round(24.5 + (v - u) * 0.7071)) !== null && ((u + 0.5) / 6.5) ** 2 + ((v - 3.4) / 2.7) ** 2 <= 1, 'W');
    turned(g, f, (u, v) => Math.abs(u - 2) <= 0.75 && Math.abs(v) <= 2.6, 'K');
    turned(g, f, (u, v) => Math.abs(u + 1.5) <= 0.75 && Math.abs(v) <= 2.6, 'K');
    turned(g, f, (u, v) => Math.abs(u + 5.5) <= 0.75 && Math.abs(v) <= 2.2, 'S');
    g.px('M', [6, 22], [6, 21], [6, 20], [7, 19], [8, 18], [9, 17], [10, 17]);
    turned(g, f, (u, v) => u >= -5 && u <= 6 && Math.abs(v) <= 0.5, 'S');
    const neck = part();
    turned(neck, f, (u, v) => u >= 5 && u <= 24 && Math.abs(v) <= 1.5, 'N');
    turned(neck, f, (u, v) => ((u - 26.3) / 3.4) ** 2 + ((v + 0.7) / 2.5) ** 2 <= 1, 'A');
    neck.outline();
    for (let u = 7; u <= 23; u += 3.5) { const x = Math.round(11.5 + u * 0.7071), y = Math.round(24.5 - u * 0.7071); neck.px('A', [x, y]); }
    neck.px('S', [28, 4], [30, 4], [32, 6], [32, 8]);
    const amp = part().rect(24, 24, 34, 34, 'N').outline();
    amp.rect(25, 27, 33, 33, 'S').dots('K', 2, 2, { x0: 25, y0: 27, y1: 33, only: 'S' }).rect(25, 24, 33, 25, 'K').px('Y', [26, 24], [28, 24], [30, 24]).px('R', [32, 24], [32, 25]).swap('S', 'N', (x, y) => x < 25 || x > 33);
    const bolt = part().rows(2, 2, ['...YYY', '..YYY.', '.YYY..', 'YYYYY.', '..YYY.', '.YYY..', '.YY...', 'YY....']).outline();
    return s.draw(amp).draw(bolt).draw(g).draw(neck);
  }],

  ['ballet slippers', () => {
    const s = scene(S, S, 'V');
    s.poly([[10, 0], [25, 0], [37, 27], [-2, 27]], 'P').band(27, 35, 'N').ell(17.5, 32, 15, 3.4, 'A');
    const foot = (dx, dy) => {
      const leg = part().rect(13 + dx, 0, 18 + dx, 16 + dy, 'W').outline();
      leg.edge('W', 'S', 'r', { against: 'K', depth: 2 });
      leg.line(13 + dx, 8 + dy, 18 + dx, 12 + dy, 'M').line(18 + dx, 8 + dy, 13 + dx, 12 + dy, 'M').line(13 + dx, 13 + dy, 18 + dx, 15 + dy, 'M');
      const sh = part().poly([[13, 15], [19, 15], [21, 20], [22, 26], [22, 31], [18, 31], [17, 27], [14, 23], [12, 19], [12, 16]].map(([x, y]) => [x + dx, y + dy]), 'M').outline();
      sh.shade('M', 'R', { depth: 1 }).px('W', [14 + dx, 17 + dy], [15 + dx, 17 + dy], [14 + dx, 18 + dy], [19 + dx, 24 + dy], [19 + dx, 25 + dy]).rect(18 + dx, 30 + dy, 22 + dx, 31 + dy, 'R');
      return leg.draw(sh);
    };
    const tutu = part();
    for (let x = 1; x < S; x += 5) tutu.circ(x + 1.5, 1, 2.6, 'W');
    tutu.outline('M');
    return s.draw(foot(-6, -2)).draw(foot(4, 0)).draw(tutu).twinkle(3, 14, 'Y').twinkle(32, 12, 'Y').px('W', [5, 21], [31, 22], [29, 6], [2, 8]);
  }],

  ['accordion', () => {
    const s = scene(S, S, 'A').stripes('O', 8, 2, { lean: -1 });
    const a = part();
    a.rect(2, 8, 11, 29, 'R').rect(25, 9, 33, 28, 'R');
    a.rect(12, 9, 24, 28, 'W');
    lean(a, 6);
    a.outline();
    a.shade('R', 'U', { depth: 2 });
    for (let x = 12; x <= 24; x++) { const up = Math.floor((x - 18) / 6); if ((x - 12) % 3 === 2) a.rect(x, 9 - up, x, 28 - up, 'K'); else if ((x - 12) % 3 === 1) a.rect(x, 9 - up, x, 28 - up, 'S'); }
    for (const x of [12, 15, 18, 21, 24]) { const up = Math.floor((x - 18) / 6); a.px('R', [x, 9 - up], [x, 28 - up]); }
    // the keyboard down the left side
    a.rect(3, 12, 6, 29, 'W');
    for (let y = 14; y <= 29; y += 3) a.rect(3, y, 6, y, 'K');
    for (let y = 12; y <= 27; y += 3) a.rect(5, y, 6, y + 1, 'K');
    a.swap('W', 'R', (x, y) => x <= 6 && y < 12).rect(8, 12, 10, 13, 'Y').rect(8, 15, 10, 16, 'Y').rect(8, 19, 10, 26, 'K').px('S', [8, 20], [10, 21], [9, 23], [8, 25], [10, 25]);
    // bass buttons on the right
    for (let y = 9; y <= 24; y += 3) for (const x of [26, 28, 30]) a.px('W', [x, y - Math.floor((x - 18) / 6) + (x === 28 ? 1 : 0)]);
    a.rect(32, 8, 32, 25, 'N');
    const notes = part();
    quaver(notes, 29, 28, 'K'); pair(notes, 14, 0, 'K'); quaver(notes, 1, 1, 'K');
    return s.draw(a).draw(notes);
  }],

  ['keytar', () => {
    const s = scene(S, S, 'V');
    s.circ(26, 9, 9.5, 'P').band(11, 11, 'V').band(14, 14, 'V').band(16, 17, 'V');
    s.rows(1, 20, ['C.....', '.C....', '..C...', '.C....', 'C.....']).rows(2, 30, ['YY', 'YY']).rows(9, 31, ['C.C.C', '.C.C.']).rows(30, 30, ['Y.Y', '.Y.', 'Y.Y']).rows(1, 11, ['.C.', 'CCC', '.C.']);
    const cx = 20, cy = 19, f = frame(cx, cy, -1, -1);
    const strap = part().curve([5, 3], [34, -6], [33, 21], 'Y', 2).outline();
    const k = part();
    const rr = (u, v, u0, u1, v0, v1, r) => { const du = Math.max(u0 + r - u, u - (u1 - r), 0), dv = Math.max(v0 + r - v, v - (v1 - r), 0); return u >= u0 && u <= u1 && v >= v0 && v <= v1 && du * du + dv * dv <= r * r; };
    turned(k, f, (u, v) => rr(u, v, -13, 8, -7.4, 6.6, 2.5), 'M');
    turned(k, f, (u, v) => rr(u, v, 7, 21, 0, 4.4, 1), 'P');
    turned(k, f, (u, v) => rr(u, v, 20, 23.4, -1.4, 5.8, 1.4), 'M');
    k.outline().edge('M', 'R', 'br', { against: 'K', depth: 2 }).edge('P', 'V', 'br', { against: 'K' });
    turned(k, f, (u, v) => u >= -11.4 && u <= 6.2 && v >= -6.4 && v <= -0.4, 'W');
    k.where((x, y) => k.get(x, y) === 'W' && (x + y) % 3 === 0, 'K');
    k.where((x, y) => { const [, v] = f(x, y); return k.get(x, y) === 'W' && v > -3.2 && (x + y) % 3 === 1 && Math.floor((x + y) / 3) % 3 !== 0; }, 'K');
    turned(k, f, (u, v) => u >= -10.5 && u <= -3.5 && v >= 1.6 && v <= 4.6, 'C');
    turned(k, f, (u, v) => u >= -10.5 && u <= -3.5 && v >= 1.6 && v <= 2.4, 'W');
    for (const u of [-0.5, 3.5]) turned(k, f, (uu, v) => (uu - u) ** 2 + (v - 3.2) ** 2 <= 1.7, 'Y');
    for (const u of [9.5, 13, 16.5]) turned(k, f, (uu, v) => (uu - u) ** 2 + (v - 2.2) ** 2 <= 0.9, 'W');
    return s.draw(strap).draw(k);
  }],

  ['jukebox', () => {
    const s = scene(S, S, 'P');
    s.checker(31, 35, 3, 'K', 'W');
    const j = part().ell(17.5, 13, 12.5, 11.5, 'N').rect(5, 13, 30, 32, 'N').outline();
    j.shade('N', 'U', { depth: 2 });
    const inside = (rx, ry, x0, x1) => (x, y) => y <= 23 && (((x - 17.5) / rx) ** 2 + ((y - 13) / ry) ** 2 <= 1 || (y >= 13 && x >= x0 && x <= x1));
    j.where(inside(10.6, 9.6, 7, 28), 'R').where(inside(8.6, 7.6, 9, 26), 'Y').where(inside(6.6, 5.6, 11, 24), 'V');
    j.circ(17.5, 13, 4.2, 'K').circ(17.5, 13, 1.4, 'R').px('S', [15, 11], [16, 10], [20, 15], [19, 16]).px('W', [12, 10], [13, 9]);
    j.rect(11, 20, 24, 23, 'S').px('W', [12, 21], [14, 21], [16, 21], [19, 21], [21, 21], [23, 21]).px('R', [13, 22], [18, 22], [22, 22]);
    j.px('W', [8, 9], [9, 7], [8, 15], [8, 18]).px('O', [27, 10], [27, 14], [27, 18], [25, 9], [25, 15]);
    j.rrect(8, 25, 27, 31, 2, 'A').dots('N', 3, 2, { x0: 9, y0: 26, y1: 30, only: 'A' }).rect(16, 26, 19, 30, 'Y').px('O', [19, 27], [19, 28], [19, 29], [19, 30]);
    const notes = part();
    quaver(notes, 0, 1, 'W'); quaver(notes, 31, 3, 'W');
    return s.draw(j).draw(notes).px('W', [2, 14], [33, 15], [1, 25], [34, 24]);
  }],

  ['grand piano', () => {
    const s = scene(S, S, 'S').band(30, 35, 'N').band(30, 30, 'A');
    s.circ(17.5, 15, 15.5, 'W');
    const lid = part().poly([[11, 17], [32, 17], [33, 4], [22, 4], [15, 9]], 'V').outline();
    lid.edge('V', 'K', 'br', { against: 'K', depth: 2 }).line(16, 10, 22, 6, 'B').line(23, 5, 31, 5, 'B').line(27, 16, 30, 7, 'Y');
    const legs = part().rect(5, 24, 6, 31, 'V').rect(28, 24, 29, 31, 'V').rect(18, 24, 19, 29, 'V').rect(13, 24, 13, 28, 'V').rect(15, 24, 15, 28, 'V').outline();
    legs.px('Y', [12, 29], [13, 29], [15, 29], [16, 29]).px('B', [5, 25], [28, 25], [18, 25]);
    const body = part().rrect(3, 17, 32, 23, 2, 'V').rect(2, 20, 14, 23, 'V').outline();
    body.shade('V', 'K', { depth: 2 }).rect(4, 17, 30, 17, 'B');
    body.rect(3, 20, 14, 21, 'W').px('K', [4, 20], [5, 20], [7, 20], [8, 20], [10, 20], [11, 20], [13, 20], [6, 21], [9, 21], [12, 21]).rect(3, 22, 14, 22, 'S').px('Y', [20, 20], [21, 20], [22, 20]);
    const stand = part().rect(4, 12, 12, 16, 'W').outline().rect(8, 12, 8, 16, 'S').px('K', [5, 13], [6, 13], [5, 15], [6, 15], [10, 13], [11, 13], [10, 15], [11, 15]);
    const stool = part().rect(0, 25, 3, 26, 'R').outline().rect(1, 28, 1, 31, 'K').rect(3, 28, 3, 31, 'K');
    return s.draw(legs).draw(lid).draw(body).draw(stand).draw(stool).twinkle(5, 5, 'Y').twinkle(31, 27, 'Y').px('Y', [10, 3], [2, 12], [33, 14]);
  }],

  ['DJ decks', () => {
    const s = scene(S, S, 'V');
    for (const [x, y, r, c] of [[4, 3, 2.6, 'P'], [12, 5, 1.8, 'M'], [20, 2, 2.4, 'C'], [28, 5, 2.8, 'P'], [33, 1, 1.6, 'M'], [8, 0, 1.4, 'C']]) s.circ(x, y, r, c);
    s.band(33, 35, 'K');
    const d = part().poly([[3, 9], [32, 9], [35, 30], [0, 30]], 'S').rect(0, 31, 35, 32, 'S').outline();
    d.swap('S', 'B', (x, y) => y >= 31).edge('S', 'W', 't', { against: 'K' });
    for (const [cx, c] of [[8.5, 'R'], [26.5, 'C']]) {
      d.ell(cx, 17, 6.6, 5.6, 'K').ell(cx, 17, 2.4, 2, c).px('W', [cx - 0.5, 17], [cx + 0.5, 17]).arc(cx, 17, 4.6, 3.8, 200, 250, 'S').arc(cx, 17, 4.6, 3.8, 20, 70, 'S');
    }
    d.rect(15, 11, 20, 28, 'K').rect(16, 13, 16, 22, 'B').rect(19, 13, 19, 22, 'B').px('W', [16, 15], [16, 16], [19, 19], [19, 20]).px('Y', [16, 11], [19, 11]).px('M', [17, 12], [18, 12]);
    d.rect(16, 25, 19, 25, 'B').px('W', [17, 25], [18, 25]);
    d.line(14, 11, 12, 15, 'W').line(32, 11, 30, 15, 'W').px('B', [14, 10], [32, 10]);
    for (const x0 of [3, 21]) ['R', 'Y', 'G', 'M'].forEach((c, i) => d.rect(x0 + i * 3, 25, x0 + i * 3 + 1, 26, c));
    return s.draw(d);
  }],

  ['drum kit', () => {
    const s = scene(S, S, 'R');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 1, 30, 'U');
    s.band(31, 35, 'N').band(31, 31, 'A');
    const stands = part().rect(4, 10, 4, 31, 'S').rect(31, 6, 31, 31, 'S').outline();
    const cym = part().ell(4.5, 9.5, 5, 1.4, 'Y').ell(30.5, 5.5, 5.2, 1.5, 'Y').outline();
    cym.px('W', [1, 9], [2, 9], [3, 9], [27, 5], [28, 5], [29, 5]).px('O', [6, 10], [7, 10], [8, 10], [32, 6], [33, 6], [34, 6]).px('K', [4, 8], [31, 4]);
    const tom = (x0, x1, y0, y1) => {
      const t = part().rect(x0, y0, x1, y1, 'B').ell((x0 + x1) / 2, y0, (x1 - x0) / 2 + 0.4, 1.7, 'W').ell((x0 + x1) / 2, y1, (x1 - x0) / 2 + 0.4, 1.4, 'B').outline();
      return t.shade('B', 'V', { depth: 2 }).edge('W', 'S', 'b');
    };
    const side = part().draw(tom(0, 8, 19, 23)).draw(tom(27, 35, 18, 27));
    side.rect(1, 26, 1, 31, 'S').rect(7, 26, 7, 31, 'S').rect(28, 30, 28, 32, 'S').rect(34, 30, 34, 32, 'S');
    const toms = part().draw(tom(8, 16, 9, 14)).draw(tom(19, 27, 9, 14));
    const bass = part().circ(17.5, 23.5, 9, 'B').outline();
    bass.shade('B', 'V', { depth: 1 }).circ(17.5, 23.5, 7, 'W');
    bass.edge('W', 'S', 'br', { depth: 2 }).star(17.5, 23.8, 4.4, 'Y').shade('Y', 'O').px('S', [9, 22], [26, 22], [17, 15], [18, 15], [17, 32], [18, 32]);
    return s.draw(stands).draw(side).draw(toms).draw(bass).draw(cym);
  }],

  ['light-up dance floor', () => {
    const s = scene(S, S, 'V');
    s.poly([[0, 0], [6, 0], [16, 19], [4, 19]], 'P').poly([[35, 0], [29, 0], [19, 19], [31, 19]], 'P');
    s.twinkle(3, 13, 'W').twinkle(32, 12, 'W').px('Y', [9, 3], [26, 4], [1, 6], [34, 17], [14, 1]);
    // the floor: rows of lit tiles running back to a far point
    const rowsAt = [22, 26, 31, 36], lit = ['M', 'C', 'Y', 'W'];
    const tile = (x, y) => [Math.floor((x - 17.5) / ((9 * (Math.min(y, 35) + 20)) / 56) + 50.5), rowsAt.findIndex((t) => y < t) - 1];
    for (let y = 22; y < S; y++) for (let x = 0; x < S; x++) {
      const [c, r] = tile(x, y), [c2] = tile(x + 1, y), [, r2] = tile(x, y + 1);
      s.set(x, y, c !== c2 || (r !== r2 && y < S - 1) ? 'K' : lit[(c + r * 2) % 4]);
    }
    const f = part().ell(17.5, 12.5, 8, 5.4, 'G').circ(13, 7.5, 3.1, 'G').circ(22, 7.5, 3.1, 'G').ell(17.5, 21.5, 5.6, 6, 'G');
    capsule(f, 22, 18, 29, 10, 1.7, 'G'); capsule(f, 13, 19, 9, 22, 1.6, 'G'); capsule(f, 9, 22, 12, 24, 1.4, 'G');
    capsule(f, 15, 26, 13, 31, 1.9, 'G'); capsule(f, 20, 26, 25, 29, 1.9, 'G'); f.ell(11.5, 32, 2.6, 1.3, 'G').ell(27, 29, 1.6, 2.4, 'G');
    bands(f, 'G', ['R', 'O', 'Y', 'G', 'B', 'P'], [0, 10, 14, 19, 24, 28]);
    f.outline();
    f.rect(12, 7, 13, 8, 'K').rect(21, 7, 22, 8, 'K').px('W', [12, 7], [21, 7]).px('K', [15, 13], [16, 14], [17, 14], [18, 14], [19, 13]).px('M', [11, 13], [12, 13], [22, 13], [23, 13]);
    return s.draw(f.shift(0, -1));
  }],
];
