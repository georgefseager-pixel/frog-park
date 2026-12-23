// The Friggliarchy, part one: arms and the army. 44 x 44. Storybook heroism:
// royal reds and golds, forest greens and stone greys, bright skies and sunsets.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one piece on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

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

// Leans a layer over: each row slides sideways by fn(y) pixels.
const lean = (l, fn) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x + Math.round(fn(y)), y, l.g[y][x]);
  return out;
};

// A point on the curve from a to c pulled towards b, u from 0 to 1.
const bez = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]];

// A tube along that curve, as thick as r(u) says. col is a colour, or a function
// of u that picks one (so bands can be cut straight across the tube).
const tube = (l, a, b, c, r, col, u0 = 0, u1 = 1) => {
  const pts = [];
  for (let i = 0; i <= 240; i++) { const u = u0 + ((u1 - u0) * i) / 240; pts.push([u, ...bez(a, b, c, u)]); }
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
    let best = 1e9, bu = 0;
    for (const [u, px, py] of pts) { const d = Math.hypot(x - px, y - py); if (d < best) { best = d; bu = u; } }
    if (best <= r(bu)) l.set(x, y, typeof col === 'function' ? col(bu) : col);
  }
  return l;
};

// Recolours the cells of `base` that are d0 to d1 pixels in from the edge of the drawing.
const rim = (l, base, to, d0, d1) => {
  const dist = l.g.map((r) => r.map((c) => (c === null ? 0 : 99)));
  for (let d = 1; d <= d1; d++) for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
    if (dist[y][x] !== 99) continue;
    let near = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = l.inside(x + dx, y + dy) ? dist[y + dy][x + dx] : 0; if (v === d - 1 && v !== 99) near = true; }
    if (near) dist[y][x] = -d;
  }
  return l.where((x, y) => l.get(x, y) === base && -dist[y][x] >= d0 && -dist[y][x] <= d1, to);
};

// Rubs out every cell that fails the test.
const keep = (l, test) => l.where((x, y) => l.get(x, y) !== null && !test(x, y), '.');

// A stone wall: courses of blocks drawn in `line` over whatever is there, between rows y0 and y1.
const blocks = (l, y0, y1, line, { bw = 12, bh = 6, only = null } = {}) => {
  for (let y = y0, row = 0; y <= y1; y += bh, row++) {
    l.where((x, yy) => yy === y + bh - 1 && yy <= y1 && (only === null || l.get(x, yy) === only), line);
    for (let x = (row % 2) * (bw / 2) + 3; x < l.w; x += bw) l.where((xx, yy) => xx === x && yy >= y && yy < y + bh && yy <= y1 && (only === null || l.get(xx, yy) === only), line);
  }
  return l;
};

export const pictures = [
  ['crossed swords', () => {
    const s = scene(S, S, 'V');
    for (let y = 4, r = 0; y < S; y += 8, r++) for (let x = r % 2 ? 6 : 1; x < S; x += 10) s.twinkle(x, y, 'B');
    s.twinkle(6, 12, 'C').twinkle(37, 12, 'C').px('W', [6, 12], [37, 12]).px('Y', [4, 17], [39, 17], [21, 30], [22, 30], [21, 14], [22, 14]);
    const c = [21.5, 19.5], d = [Math.SQRT1_2, -Math.SQRT1_2], n = [Math.SQRT1_2, Math.SQRT1_2];
    const at = (t, o) => [c[0] + d[0] * t + n[0] * o, c[1] + d[1] * t + n[1] * o];
    const rp = (t, o) => at(t, o).map(Math.round);
    const sword = () => {
      const l = part();
      l.poly([at(-12, -2.5), at(19.5, -2.5), at(24.5, 0), at(-12, 0)], 'W');
      l.poly([at(-12, 0), at(24.5, 0), at(19.5, 2.5), at(-12, 2.5)], 'S');
      l.poly([at(-12, 1.7), at(21, 1.7), at(19.5, 2.5), at(-12, 2.5)], 'V');
      l.poly([at(-20.5, -1.7), at(-13, -1.7), at(-13, 1.7), at(-20.5, 1.7)], 'R');
      l.poly([at(-14.6, -7.5), at(-12, -7.5), at(-12, 7.5), at(-14.6, 7.5)], 'Y');
      l.circ(...at(-13.3, -8), 1.8, 'Y').circ(...at(-13.3, 8), 1.8, 'Y').circ(...at(-22.3, 0), 2.7, 'Y');
      l.outline();
      for (const t of [-19.5, -17.5, -15.5]) l.px('U', rp(t, 1), rp(t, 0), rp(t, -1));
      l.edge('Y', 'O', 'br', { against: 'K' });
      l.px('W', rp(-23.2, -0.9), rp(-13.6, -7.4)).px('R', rp(-22.2, 0.2), rp(-21.8, 0.9));
      return l;
    };
    const a = sword(), b2 = sword().flipX();
    // the crown they fight for
    const crown = part().rows(16, 3, ['Y....Y', 'YY...Y', 'YY..YY', 'YYYYYY', 'YYRYYR', 'YYYYYY']).mirror(21.5).outline();
    crown.edge('Y', 'O', 'br', { against: 'K' }).px('W', [16, 3], [21, 3]);
    // a ribbon underneath
    const tails = part().poly([[10, 38], [14, 38], [14, 42], [9, 42], [11, 40]], 'U').mirror(21.5).outline();
    const rib = part().where((x, y) => Math.abs(x - 21.5) <= 8.5 && y >= 39 - ((x - 21.5) / 8.5) ** 2 * 2 && y <= 42 - ((x - 21.5) / 8.5) ** 2 * 2, 'R').outline();
    rib.shade('R', 'U').px('Y', [18, 40], [21, 40], [22, 40], [25, 40]);
    return s.draw(crown).draw(tails).draw(rib).draw(b2).draw(a);
  }],

  ['royal decree', () => {
    const s = scene(S, S, 'U');
    for (let y = 2, r = 0; y < S; y += 6, r++) for (let x = r % 2 ? 5 : 1; x < S; x += 8) s.px('R', [x, y], [x - 1, y + 1], [x + 1, y + 1], [x, y + 2]);
    const page = part().rect(9, 7, 34, 37, 'W').outline();
    page.edge('W', 'A', 'r', { against: 'K', depth: 2 }).rect(9, 8, 34, 9, 'A').rect(9, 35, 34, 35, 'A');
    // a crown at the head, a painted first letter-box, and lines of writing
    page.rows(18, 11, ['Y..YY..Y', 'YY.YY.YY', 'YYYYYYYY', 'ORYRRYRO']);
    page.rect(12, 17, 16, 21, 'B').px('Y', [14, 19], [14, 18], [14, 20], [13, 19], [15, 19]);
    const write = (y, runs) => runs.forEach(([x0, x1]) => page.rect(x0, y, x1, y, 'N'));
    write(18, [[18, 21], [23, 27], [29, 31]]);
    write(21, [[18, 19], [21, 25], [27, 31]]);
    write(24, [[12, 15], [17, 18], [20, 24], [26, 30]]);
    write(27, [[12, 13], [15, 19], [21, 23]]);
    write(30, [[12, 16], [18, 20]]);
    page.px('K', [12, 33], [13, 32], [14, 33], [15, 34], [16, 33], [17, 32], [18, 33], [19, 33], [20, 32]);
    const roll = (y) => {
      const l = part().rect(3, y + 2, 40, y + 3, 'N').circ(3, y + 2.5, 1.7, 'Y').circ(40, y + 2.5, 1.7, 'Y').rrect(7, y, 36, y + 5, 2, 'W').outline();
      return l.rect(7, y + 4, 36, y + 5, 'A').rect(8, y + 5, 35, y + 5, 'N').px('O', [4, y + 3], [41, y + 3], [3, y + 4], [40, y + 4]).px('W', [2, y + 2], [39, y + 2]).px('A', [35, y + 1], [36, y + 2], [36, y + 3], [35, y + 3]);
    };
    // the seal, on its ribbons
    const rib = part().poly([[25, 33], [28, 33], [27, 42], [25, 40], [23, 42]], 'R').poly([[29, 33], [32, 33], [35, 42], [33, 40], [31, 42]], 'R').outline();
    rib.shade('R', 'U');
    const seal = part().circ(28.5, 30.5, 4.6, 'R');
    for (let k = 0; k < 8; k++) seal.circ(28.5 + Math.cos((k * Math.PI) / 4) * 4.3, 30.5 + Math.sin((k * Math.PI) / 4) * 4.3, 1.5, 'R');
    seal.outline();
    seal.shade('R', 'U', { depth: 2 }).circ(28.5, 30.5, 2.6, 'U').circ(28.5, 30.5, 1.7, 'R').px('M', [25, 28], [26, 27], [25, 29], [27, 26], [24, 30], [26, 28], [30, 26], [32, 28]).px('U', [28, 30], [29, 30], [28, 31], [29, 31]);
    return s.draw(page).draw(roll(2)).draw(roll(35)).draw(rib).draw(seal);
  }],

  ['war horn', () => {
    const s = scene(S, S, 'S');
    blocks(s, 0, 43, 'W', { bw: 14, bh: 8 });
    // an arrow slit
    s.rrect(3, 3, 9, 17, 3, 'K').rrect(4, 4, 8, 16, 2, 'C').rect(4, 13, 8, 16, 'G').px('G', [6, 12], [7, 12], [5, 12]).px('W', [5, 7], [6, 7], [7, 7], [6, 6]).rect(4, 4, 4, 16, 'V');
    const A = [4, 26], B = [25, 45], C = [33, 14], w = (u) => 1.4 + 5.6 * u ** 1.15;
    const band = (u) => u < 0.04 || (u > 0.2 && u < 0.26) || (u > 0.68 && u < 0.74) || u > 0.93;
    const h = tube(part(), A, B, C, (u) => w(u) + (band(u) ? 0.6 : 0), (u) => (band(u) ? 'Y' : u < 0.2 ? 'N' : 'A'));
    const ang = (Math.atan2(C[1] - B[1], C[0] - B[0]) * 180) / Math.PI;
    rell(h, C[0], C[1], 3.4, 7.6, ang, 'Y');
    h.outline();
    h.edge('A', 'N', 'br', { against: 'K', depth: 2 }).edge('Y', 'O', 'br', { against: 'K' });
    rell(h, C[0] + 0.3, C[1] - 0.2, 2.2, 6.2, ang, 'N');
    rell(h, C[0] + 0.9, C[1] + 0.8, 1.3, 4.4, ang, 'K');
    // the strap, over a peg
    for (let u = 0.3; u <= 0.64; u += 0.01) {
      const [x, y] = bez(A, B, C, u), [x2, y2] = bez(A, B, C, u + 0.01), len = Math.hypot(x2 - x, y2 - y);
      h.px('W', [Math.round(x + ((y2 - y) / len) * w(u) * 0.5), Math.round(y - ((x2 - x) / len) * w(u) * 0.5)]);
    }
    const st = part().line(13, 29, 17, 5, 'R').line(25, 17, 19, 5, 'R').outline();
    const tassel = part().rect(12, 35, 12, 37, 'Y').rect(11, 38, 13, 41, 'R').outline();
    tassel.rect(11, 38, 13, 38, 'Y').px('U', [13, 39], [13, 40], [13, 41], [12, 41]);
    st.px('U', [14, 22], [15, 16], [16, 10], [23, 13], [21, 9]);
    const peg = part().rect(16, 2, 20, 4, 'N').outline();
    peg.px('A', [16, 2], [17, 2]);
    const sh = h.clone().where((x, y) => h.get(x, y) !== null, 'V').shift(1, 2);
    return s.draw(sh).draw(tassel).draw(st).draw(h).draw(peg);
  }],

  ['royal banner', () => {
    const s = scene(S, S, 'C');
    s.cloud(3, 16, 11, 'W').cloud(41, 25, 12, 'W').cloud(40, 4, 8, 'W');
    // the battlements it flies over
    s.band(39, 43, 'S');
    for (let x = 0; x < S; x += 8) s.rect(x, 35, x + 3, 38, 'S').rect(x, 35, x + 3, 35, 'W').px('V', [x + 3, 36], [x + 3, 37], [x + 3, 38]);
    for (let x = 4; x < S; x += 8) s.rect(x, 39, x + 3, 39, 'W');
    blocks(s, 40, 43, 'V', { bw: 10, bh: 4, only: 'S' });
    const staff = part().rect(21, 3, 22, 4, 'N').poly([[21.5, 0], [23.4, 3], [19.6, 3]], 'Y').outline();
    const bar = part().rect(5, 5, 38, 6, 'N').circ(4, 5.5, 1.6, 'Y').circ(39, 5.5, 1.6, 'Y').outline();
    bar.rect(6, 5, 37, 5, 'A').px('W', [3, 5], [38, 5]).px('O', [5, 6], [40, 6]);
    // tassels on cords at either end
    const tas = part().rect(4, 8, 4, 11, 'Y').rect(3, 12, 5, 16, 'R').rect(39, 8, 39, 11, 'Y').rect(38, 12, 40, 16, 'R').outline();
    tas.px('Y', [3, 12], [4, 12], [5, 12], [38, 12], [39, 12], [40, 12]).px('U', [5, 14], [5, 15], [5, 16], [40, 14], [40, 15], [40, 16]);
    const b = part().poly([[7, 8], [36, 8], [36, 33], [31.5, 39], [26.5, 33], [21.5, 40], [16.5, 33], [11.5, 39], [7, 33]], 'R');
    rim(b, 'R', 'Y', 1, 2);
    b.edge('Y', 'O', 'br', { against: '.' }).edge('R', 'U', 'br', { against: 'Y' });
    b.outline();
    // the crest: the frog king
    const f = part().ell(21.5, 25.5, 9.5, 6.4, 'G').circ(15.5, 18.5, 3.2, 'G').circ(27.5, 18.5, 3.2, 'G').outline();
    f.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    f.rect(15, 18, 16, 19, 'K').rect(27, 18, 28, 19, 'K').px('W', [15, 18], [27, 18]);
    f.rect(13, 24, 14, 25, 'M').rect(29, 24, 30, 25, 'M');
    f.px('K', [18, 26], [19, 27], [20, 28], [21, 28], [22, 28], [23, 28], [24, 27], [25, 26]);
    f.px('Y', [13, 21], [14, 20], [13, 22]).px('D', [20, 23], [23, 23]);
    const crown = part().rows(18, 11, ['Y..YY..Y', 'Y..YY..Y', 'YY.YY.YY', 'YYYYYYYY', 'YRYRRYRY', 'YYYYYYYY']).outline();
    crown.px('O', [25, 14], [25, 16], [24, 16], [23, 16]).px('W', [18, 11], [21, 11]);
    return s.draw(staff).draw(b).draw(f).draw(crown).draw(tas).draw(bar);
  }],

  ['longbow and quiver', () => {
    const s = scene(S, S, 'D');
    for (const [x, y, r] of [[2, 1, 5], [10, -1, 5], [19, 1, 4.5], [27, -1, 5], [35, 1, 5], [42, 0, 4.5], [0, 9, 3.5], [43, 9, 3.5]]) s.circ(x, y, r, 'G');
    s.px('Y', [3, 2], [11, 1], [27, 1], [36, 3], [20, 3]).px('D', [6, 3], [14, 2], [23, 2], [31, 3], [40, 2]);
    s.circ(1, 36, 4.5, 'G').circ(42, 35, 5, 'G').circ(21, 38, 3.5, 'G').px('Y', [1, 34], [41, 32]).px('D', [3, 35], [39, 34], [43, 36]);
    s.band(38, 43, 'G');
    for (const x of [8, 13, 26, 34]) s.px('G', [x, 37], [x + 1, 36], [x + 1, 37]);
    s.px('D', [3, 41], [4, 40], [20, 42], [21, 41], [40, 42], [41, 41], [12, 42], [30, 42]).px('W', [9, 40], [36, 42], [22, 39]).px('M', [19, 40], [6, 42], [41, 39]).px('Y', [10, 40], [37, 42], [23, 39]);
    // the bow
    const A = [16, 2], B = [-8, 21], C = [16, 40], w = (u) => 1.15 + 0.9 * Math.sin(Math.PI * u) + (u > 0.43 && u < 0.57 ? 0.35 : 0);
    const bw = tube(part(), A, B, C, w, (u) => (u < 0.035 || u > 0.965 ? 'N' : u > 0.43 && u < 0.57 ? 'R' : 'A'));
    bw.outline();
    bw.edge('A', 'N', 'br', { against: 'K' }).edge('R', 'U', 'br', { against: 'K' });
    const string = part().rect(17, 3, 17, 39, 'W');
    // the quiver
    const tilt = (y) => (40 - y) * 0.08;
    const q = part();
    const arrow = (x0, x1, top, c, lo) => {
      for (let y = top; y <= 20; y++) {
        const x = Math.round(x1 + ((x0 - x1) * (y - top)) / (20 - top));
        q.px('A', [x, y]);
        if (y > top && y <= top + 7) q.px(c, [x - 1, y], [x + 1, y]);
        if (y > top + 1 && y <= top + 6) q.px(c, [x - 2, y]).px(y > top + 3 ? lo : c, [x + 2, y]);
      }
    };
    arrow(25, 20, 7, 'W', 'S'); arrow(29, 26, 2, 'R', 'U'); arrow(33, 37, 8, 'W', 'S'); arrow(31, 32, 3, 'Y', 'O');
    q.outline();
    const body = part().poly([[23, 19], [35, 19], [33.5, 39], [24.5, 39]], 'R').ell(29, 39, 4.5, 2, 'R').outline();
    body.shade('R', 'U', { depth: 2 }).rect(23, 19, 35, 21, 'Y').rect(24, 35, 34, 36, 'Y').edge('Y', 'O', 'br');
    body.ell(29, 19.5, 5, 1.2, 'K').px('M', [25, 23], [25, 24], [25, 25], [25, 26]);
    body.rows(26, 25, ['..YY..', '.YYYY.', 'YYYYYY', '.YYYY.', '..YY..']).px('O', [29, 29], [30, 28], [28, 30]);
    const strap = part().curve([35, 21], [42, 28], [34, 36], 'N', 2).outline();
    return s.draw(string).draw(bw).draw(lean(strap, tilt)).draw(lean(q, tilt)).draw(lean(body, tilt));
  }],

  ['musketeer hat and rapier', () => {
    const s = scene(S, S, 'B');
    for (let y = 3, r = 0; y < 32; y += 7, r++) for (let x = r % 2 ? 6 : 2; x < S; x += 8) s.px('C', [x, y]).px('C', [x - 1, y + 1], [x + 1, y + 1]).px('C', [x, y + 2]);
    s.band(34, 43, 'N').band(34, 34, 'A').rect(0, 41, 43, 41, 'U');
    // the rapier, laid on the table
    const rp = part().rect(13, 38, 41, 39, 'S').rect(42, 38, 42, 38, 'S').rect(5, 38, 10, 39, 'N').circ(3.5, 38.5, 1.8, 'Y').rect(12, 35, 12, 42, 'Y');
    rp.where((x, y) => x <= 11 && x >= 9 && Math.hypot(x - 12, y - 38.5) <= 3.4, 'Y').arc(7.5, 40, 4.5, 2.6, 0, 180, 'Y').outline();
    rp.rect(13, 38, 41, 38, 'W').px('U', [6, 38], [6, 39], [8, 38], [8, 39]).px('O', [12, 41], [12, 42], [4, 39], [10, 40], [11, 40]).px('W', [3, 38]);
    // the plume, sweeping over from behind
    const A = [31, 23], B = [28, -8], C = [4, 14], pw = (u) => 1.4 + 3.3 * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.7;
    const pl = tube(part(), A, B, C, pw, 'W');
    const side = (u, k) => { const [x, y] = bez(A, B, C, u), [x2, y2] = bez(A, B, C, u + 0.01), len = Math.hypot(x2 - x, y2 - y); return [x + ((y2 - y) / len) * k, y - ((x2 - x) / len) * k]; };
    for (let k = 2; k < 10; k++) pl.circ(...side(k / 10, -pw(k / 10) * 0.8), 1.9, 'W');
    pl.circ(5, 16, 2, 'W').circ(7, 17.5, 1.4, 'W');
    pl.outline();
    pl.edge('W', 'M', 'br', { against: 'K', depth: 2 });
    for (let u = 0.1; u < 0.97; u += 0.005) pl.px('M', side(u, 0.8).map(Math.round));
    for (let k = 2; k < 10; k++) pl.line(...side(k / 10 + 0.02, 0.5), ...side(k / 10 - 0.03, -pw(k / 10) * 0.75), 'M');
    // the hat
    const hat = part();
    rell(hat, 21.5, 28, 19, 6, -4, 'M');
    hat.outline();
    hat.edge('M', 'U', 'br', { against: 'K', depth: 2 }).edge('M', 'Y', 'b', { against: 'U' }).px('W', [6, 27], [7, 26], [8, 26]);
    const crown = part().ell(21.5, 20, 9.5, 7.5, 'M').rect(12, 20, 31, 25, 'M').ell(21.5, 25.5, 9.5, 2.6, 'M').outline();
    crown.where((x, y) => crown.get(x, y) === 'M' && y >= 22 + 2.6 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 9.6) ** 2)), 'Y');
    crown.edge('M', 'U', 'r', { against: 'K', depth: 2 }).edge('Y', 'O', 'r', { against: 'K', depth: 2 }).px('W', [15, 15], [16, 14], [15, 16], [14, 17]);
    crown.rect(20, 24, 23, 27, 'O').rect(21, 25, 22, 26, 'Y').px('O', [14, 26], [17, 27], [26, 27], [29, 26]);
    return s.draw(rp).draw(pl).draw(hat).draw(crown);
  }],

  ['healing potion', () => {
    const s = scene(S, S, 'G');
    for (let y = 4, r = 0; y < 38; y += 8, r++) for (let x = r % 2 ? 7 : 2; x < S; x += 10) s.twinkle(x, y, 'D');
    s.band(38, 43, 'N').band(38, 38, 'A').rect(0, 42, 43, 42, 'U');
    s.twinkle(40, 4, 'W').twinkle(17, 4, 'W').px('W', [42, 21], [35, 14], [2, 17], [13, 17]).px('Y', [41, 10], [14, 8], [34, 5]);
    // the healer's staff: a green stone in a gold ring, with little wings
    const st = part().rect(6, 12, 8, 39, 'A').px('G', [9, 21], [10, 20], [10, 21], [5, 27], [4, 26], [4, 27], [9, 33], [10, 32], [10, 33]).outline();
    st.rect(8, 12, 8, 39, 'N').rect(6, 38, 8, 39, 'N');
    for (const y of [20, 26, 32]) st.px('G', [6, y], [7, y + 1], [8, y + 2]).px('D', [6, y + 1], [7, y + 2]);
    const wings = part().rows(0, 9, ['WW.....', 'WWWW...', 'WWWWWW.', '.WWWWWW', '...WWWW']).mirror(7).outline();
    wings.px('S', [1, 11], [2, 12], [3, 12], [4, 13], [5, 13], [13, 11], [12, 12], [11, 12], [10, 13], [9, 13]);
    const head = part().circ(7, 6, 4.6, 'Y').rect(5, 10, 9, 13, 'Y').outline();
    head.edge('Y', 'O', 'br', { against: 'K' }).circ(7, 6, 2.9, 'K').circ(7, 6, 2.1, 'G').px('W', [6, 5], [6, 4]).px('D', [8, 7], [7, 8], [8, 6]).px('W', [4, 3]);
    // the potion
    const fl = part().circ(28, 27, 10.4, 'C').rect(25, 9, 31, 18, 'C').rect(24, 8, 32, 9, 'C').poly([[25.5, 7], [30.5, 7], [30, 3], [26, 3]], 'N').outline();
    fl.where((x, y) => fl.get(x, y) === 'C' && y >= 21 && Math.hypot(x - 28, y - 27) <= 9.1, 'R');
    fl.shade('R', 'U', { against: 'C', depth: 2 }).ell(28, 21, 7.4, 1.4, 'M');
    fl.heart(28, 24, 9, 'W').px('M', [30, 29], [31, 28], [29, 30], [31, 27], [28, 31]);
    fl.arc(28, 27, 8, 8, 150, 205, 'M').px('W', [20, 23], [21, 22], [20, 24], [26, 10], [26, 11], [26, 12], [26, 13], [33, 33], [23, 33], [24, 34]);
    fl.rect(31, 10, 31, 17, 'B').px('B', [37, 30], [36, 32], [35, 34], [33, 36]).rect(24, 15, 32, 16, 'Y').px('O', [31, 16], [32, 16], [32, 15]).px('A', [27, 4], [27, 5]).px('K', [26, 7], [27, 7], [28, 7], [29, 7], [30, 7]);
    // hearts drifting up
    const h1 = part().rows(36, 9, ['M.M', 'MMM', '.M.']).rows(39, 15, ['M.M', 'MMM', '.M.']).rows(17, 12, ['M.M', 'MMM', '.M.']);
    return s.draw(st).draw(wings).draw(head).draw(fl).draw(h1);
  }],

  ['suit of armour', () => {
    const s = scene(S, S, 'R');
    for (let x = 2; x < S; x += 8) s.rect(x, 0, x + 1, 37, 'U');
    s.band(38, 43, 'A').band(38, 38, 'N');
    for (let x = 5; x < S; x += 11) s.rect(x, 39, x, 43, 'N');
    const stand = part().rect(20, 33, 23, 40, 'N').rect(14, 40, 29, 41, 'N').rect(13, 42, 16, 42, 'N').rect(27, 42, 30, 42, 'N').outline();
    stand.px('A', [20, 36], [20, 37], [20, 38], [14, 40], [15, 40], [16, 40]);
    const metal = (l) => l.outline().edge('S', 'V', 'br', { against: 'K' });
    const arms = bit((l) => {
      capsule(l, 8.5, 21, 8, 25, 2, 'S');
      capsule(l, 8, 29, 8.5, 31, 2, 'S');
      l.poly([[5.5, 32], [11.5, 32], [10.5, 34], [6.5, 34]], 'S').rect(7, 34, 10, 36, 'S');
    });
    metal(arms.mirror(21.5));
    arms.rect(6, 32, 11, 32, 'Y').rect(32, 32, 37, 32, 'Y').px('W', [7, 22], [7, 23], [7, 34], [33, 22], [33, 34]).px('V', [8, 35], [9, 35], [34, 35], [35, 35]);
    const elbows = metal(part().circ(8, 27, 2.4, 'S').mirror(21.5));
    elbows.px('W', [7, 26], [34, 26]);
    const fauld = part().poly([[15, 28], [28, 28], [30, 34], [13, 34]], 'S');
    metal(fauld);
    fauld.rect(14, 31, 29, 31, 'V').rect(13, 34, 30, 34, 'Y').rect(21, 29, 22, 33, 'V').px('W', [15, 29], [15, 30], [14, 32], [14, 33]);
    const chest = part().poly([[13, 17], [30, 17], [30, 22], [27, 27], [16, 27], [13, 22]], 'S');
    metal(chest);
    chest.light('S', 'W', { against: 'K' }).rect(16, 26, 27, 27, 'N').rect(20, 26, 23, 27, 'Y').px('W', [14, 18], [15, 18], [14, 19], [14, 20], [14, 21]);
    chest.rows(19, 19, ['Y.YY.Y', 'YYYYYY', 'YYYYYY']).px('V', [28, 23], [27, 24], [26, 25]);
    const pauld = metal(part().circ(10.5, 19.5, 4.2, 'S').mirror(21.5));
    pauld.light('S', 'W', { against: 'K' }).px('W', [8, 17], [9, 17], [8, 18], [31, 17], [32, 17], [31, 18]).px('Y', [10, 21], [33, 21]);
    const gorget = part().rect(18, 15, 25, 17, 'S').outline();
    gorget.px('V', [24, 16], [25, 16]);
    const helm = part().rrect(14, 5, 29, 15, 5, 'S').circ(16.5, 5.5, 2.7, 'S').circ(26.5, 5.5, 2.7, 'S');
    metal(helm);
    helm.light('S', 'W', { against: 'K' }).rect(15, 8, 28, 8, 'Y').rect(16, 10, 20, 11, 'K').rect(23, 10, 27, 11, 'K');
    helm.px('K', [17, 13], [19, 13], [18, 14], [24, 13], [26, 13], [25, 14]).px('W', [15, 5], [16, 4], [15, 6], [25, 5], [26, 4], [15, 10]);
    const plume = part().circ(21.5, 3, 2.6, 'G').circ(24.5, 1.5, 2.4, 'G').circ(27.5, 2.5, 2.2, 'G').circ(30, 4.5, 1.6, 'G').outline();
    plume.shade('G', 'D').px('D', [23, 3], [26, 2]).px('Y', [21, 1], [24, 0]);
    return s.draw(stand).draw(arms).draw(elbows).draw(fauld).draw(chest).draw(pauld).draw(gorget).draw(plume).draw(helm);
  }],

  ['winged horse', () => {
    const s = scene(S, S, 'M');
    s.cloud(7, 45, 20, 'P').cloud(35, 46, 22, 'P').cloud(21, 47, 14, 'P');
    s.rect(1, 41, 7, 41, 'W').rect(30, 42, 39, 42, 'W').px('W', [3, 40], [4, 40], [33, 41], [34, 41], [35, 41]);
    s.twinkle(40, 5, 'W').twinkle(3, 21, 'W').px('W', [41, 25], [2, 4], [42, 30], [24, 1], [1, 12]).px('Y', [38, 1], [4, 16], [41, 9]);
    const wing = (rx, ry, tips, c) => {
      const l = part().ell(rx - 3, ry - 5, 4.5, 5.5, c);
      for (const [x, y, r] of tips) capsule(l, rx, ry, x, y, r, c);
      return l;
    };
    const far = wing(23, 23, [[23, 5, 2.3]], 'S').outline();
    const tail = tube(part(), [9, 28], [0, 22], [3, 37], (u) => 2.4 - 1.1 * u, 'Y').outline();
    tail.edge('Y', 'O', 'br', { against: 'K' }).px('W', [6, 26], [5, 27]);
    const leg = (pts, c) => { const l = part(); for (let i = 0; i < pts.length - 1; i++) capsule(l, ...pts[i], ...pts[i + 1], 1.9, c); const [hx, hy] = pts[pts.length - 1]; return l.rect(hx - 1, hy, hx + 1, hy + 1, 'N').outline(); };
    const legs2 = part().draw(leg([[16, 32], [13, 36], [11, 39]], 'S')).draw(leg([[24, 31], [28, 35], [29, 38]], 'S'));
    const body = part().ell(18.5, 28.5, 10, 6, 'W');
    capsule(body, 29, 17, 24.5, 25, 3.6, 'W');
    body.outline();
    body.edge('W', 'S', 'b', { against: 'K', depth: 2 });
    const legs1 = part().draw(leg([[12, 32], [7, 35], [5, 38]], 'W')).draw(leg([[26, 31], [32, 32], [34, 36]], 'W'));
    legs1.edge('W', 'S', 'r', { against: 'K' });
    // a royal red collar with a gold medal
    const collar = part().line(22, 20, 28, 25, 'R', 2).outline();
    collar.px('Y', [25, 23], [25, 24], [26, 24]);
    const mane = part();
    for (const [x, y, r] of [[27, 9, 2.1], [25.5, 12.5, 2.3], [24, 16, 2.3], [22.5, 19.5, 2]]) mane.circ(x, y, r, 'Y');
    mane.outline();
    mane.edge('Y', 'O', 'br', { against: 'K' });
    const head = part().circ(32, 13, 5.6, 'W').ell(37.5, 16.5, 3.6, 3, 'W').poly([[28.5, 9], [29, 3], [32.5, 7]], 'W').outline();
    head.edge('W', 'S', 'b', { against: 'K' }).rect(33, 12, 34, 14, 'K').px('W', [33, 12]).px('K', [39, 16], [37, 19], [38, 19]).px('M', [34, 16], [35, 16], [30, 5], [30, 6]);
    head.circ(31.5, 8, 1.6, 'Y').px('Y', [33, 9], [30, 9]).px('O', [32, 9]);
    const near = wing(19, 24, [[17, 4, 2.6], [11, 5, 2.6], [6, 9, 2.5], [4, 15, 2.3]], 'W').outline();
    near.edge('W', 'S', 'b', { against: 'K' }).line(18, 20, 14, 8, 'S').line(17, 21, 9, 10, 'S').line(16, 22, 7, 15, 'S');
    near.px('C', [17, 2], [16, 3], [17, 3], [18, 3], [11, 3], [10, 4], [11, 4], [12, 4], [5, 7], [4, 8], [5, 8], [6, 8], [3, 14], [2, 15], [3, 15], [4, 15]);
    return s.draw(far).draw(tail).draw(legs2).draw(body).draw(collar).draw(mane).draw(head).draw(legs1).draw(near);
  }],

  ['beacon fire', () => {
    const s = scene(S, S, 'V');
    s.circ(21.5, 13, 14.5, 'B');
    s.twinkle(4, 5, 'W').twinkle(39, 9, 'W').px('W', [2, 14], [9, 2], [40, 2], [36, 19], [5, 22], [42, 24], [1, 27], [38, 15]);
    // far hills, each with its own little beacon answering
    s.ell(3, 42, 13, 11, 'D').ell(41, 43, 12, 10, 'D');
    s.px('K', [4, 30], [40, 32]).px('O', [4, 28], [40, 30]).px('Y', [4, 29], [40, 31]).px('O', [3, 29], [5, 29], [39, 31], [41, 31]);
    const hill = part().ell(21.5, 51, 25, 21, 'G').outline();
    hill.where((x, y) => hill.get(x, y) === 'G' && ((x - 17.5) / 25) ** 2 + ((y - 53) / 21) ** 2 > 1, 'D');
    hill.px('D', [8, 38], [9, 37], [14, 41], [15, 40], [6, 42], [20, 42]).px('Y', [17, 32], [18, 31], [25, 31], [26, 32], [13, 34], [30, 34]);
    hill.px('A', [22, 35], [23, 36], [23, 37], [22, 38], [21, 39], [21, 40], [22, 41], [23, 42], [24, 43]);
    // the stone beacon
    const tower = part().poly([[15, 33], [28, 33], [27, 24], [16, 24]], 'S').rect(14, 21, 29, 23, 'S').outline();
    tower.edge('S', 'V', 'r', { against: 'K', depth: 2 }).rect(15, 24, 28, 24, 'V');
    blocks(tower, 25, 33, 'V', { bw: 6, bh: 3, only: 'S' });
    tower.px('V', [19, 22], [24, 22]).px('W', [15, 21], [16, 21], [17, 21], [18, 21], [17, 25], [17, 26]);
    const basket = part().rect(14, 18, 29, 20, 'N').outline();
    basket.px('K', [16, 19], [19, 19], [22, 19], [25, 19], [28, 19]).px('O', [15, 18], [18, 18], [21, 18], [24, 18], [27, 18]);
    // the fire
    const f = part().ell(21.5, 14, 8, 5.5, 'R').poly([[14, 14], [15, 6], [18, 10]], 'R').poly([[17, 12], [22, 0], [27, 11]], 'R').poly([[24, 12], [28, 4], [29.5, 14]], 'R').rect(14, 14, 29, 18, 'R').outline();
    f.ell(21.5, 15, 6, 4.4, 'O').poly([[16, 15], [17, 9], [19, 12]], 'O').poly([[19, 12], [22, 4], [25, 12]], 'O').poly([[25, 13], [27, 8], [28, 15]], 'O').rect(16, 15, 27, 18, 'O');
    f.ell(21.5, 16, 4, 3, 'Y').poly([[19, 15], [22, 8], [24, 15]], 'Y').poly([[18, 16], [18, 12], [20, 15]], 'Y').rect(18, 16, 25, 18, 'Y');
    f.ell(21.5, 17, 2, 1.6, 'W').px('W', [22, 13], [22, 14], [21, 15]);
    s.px('Y', [16, 2], [28, 1], [12, 7], [31, 8], [25, 0]).px('O', [18, 0], [30, 4], [11, 3], [33, 11]);
    return s.draw(hill).draw(tower).draw(f).draw(basket);
  }],

  ['spellbook and staff', () => {
    const s = scene(S, S, 'P');
    const ox = 33.5, oy = 7.5;
    s.circ(ox, oy, 8.4, 'M');
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.39; s.line(ox + Math.cos(a) * 9.5, oy + Math.sin(a) * 9.5, ox + Math.cos(a) * 11.5, oy + Math.sin(a) * 11.5, 'M'); }
    s.band(39, 43, 'V').band(39, 39, 'B');
    s.twinkle(9, 14, 'Y', 2).twinkle(18, 8, 'Y').twinkle(4, 5, 'W').twinkle(16, 18, 'W').px('Y', [12, 3], [23, 3], [5, 20], [21, 14], [3, 11]).px('W', [13, 9], [23, 10], [9, 20], [2, 16]).px('M', [7, 9], [20, 4], [13, 20], [21, 19], [6, 24]);
    // the staff, leaning behind the book
    const st = part();
    capsule(st, 37.5, 40, 34.5, 14, 1.5, 'N');
    st.arc(ox, oy, 5, 5, 15, 170, 'N', 2).outline();
    st.px('A', [34, 16], [34, 17], [35, 20], [35, 21], [35, 22], [28, 9], [29, 11]).rect(33, 13, 36, 14, 'Y').px('O', [36, 14]);
    const orb = part().circ(ox, oy, 3.8, 'C').outline();
    orb.shade('C', 'B').px('W', [32, 6], [33, 5], [32, 5], [33, 6], [31, 7]);
    // the book
    const top = (x) => 26.5 - 3.6 * Math.sin((Math.PI * Math.min(18.5, Math.abs(x - 21.5))) / 18.5) ** 0.8;
    const bk = part();
    bk.where((x, y) => x >= 2 && x <= 41 && y >= top(x) + 2 && y <= top(x) + 14, 'R');
    bk.where((x, y) => x >= 3 && x <= 40 && y >= top(x) + 11 && y <= top(x) + 12, 'S');
    bk.where((x, y) => x >= 3 && x <= 40 && y >= top(x) && y <= top(x) + 10.5, 'W');
    bk.outline();
    bk.rect(21, 26, 22, 38, 'S').where((x, y) => bk.get(x, y) === 'R' && (x <= 4 || x >= 39), 'Y').where((x, y) => bk.get(x, y) === 'R' && y >= top(x) + 13.5, 'U');
    for (const dy of [5, 7, 9]) for (let x = 25; x <= 37; x++) if ((x + dy) % 5 !== 0) bk.px('N', [x, Math.round(top(x) + dy)]);
    bk.rows(25, 24, ['.BB', 'B..', 'B..', '.BB']).rows(30, 25, ['.B.', 'BBB', 'BBB']).rows(35, 25, ['B.B', 'BBB', '.B.']);
    // a magic circle on the left-hand page
    bk.circ(11.5, 29.5, 4.6, 'P').circ(11.5, 29.5, 3.6, 'W').star(11.5, 29.8, 3.6, 'Y').px('O', [11, 30], [12, 30], [11, 31], [12, 31]);
    for (let x = 6; x <= 17; x++) if (x % 4 !== 1) bk.px('N', [x, Math.round(top(x) + 10)]);
    bk.rect(21, 39, 22, 42, 'R').px('U', [22, 40], [22, 41], [22, 42]);
    return s.draw(st).draw(orb).draw(bk);
  }],

  ['anvil and forge', () => {
    const s = scene(S, S, 'U');
    for (let y = 5; y < 36; y += 10) s.rect(20, y, S - 1, y, 'K');
    s.px('K', [34, 0], [34, 1], [34, 2], [34, 3], [34, 4], [40, 16], [40, 17], [40, 18], [40, 19], [40, 20], [40, 21], [40, 22], [40, 23], [40, 24], [24, 26], [24, 27], [24, 28], [24, 29], [24, 30]);
    s.band(36, 43, 'V').band(36, 36, 'K').px('N', [3, 39], [4, 39], [5, 40], [38, 40], [39, 40], [40, 39], [10, 42], [11, 42], [30, 41]);
    // a horseshoe for luck
    s.rows(23, 3, ['.KKKKK.', 'KSSSSSK', 'KSKKKSK', 'KSK.KSK', 'KSK.KSK', 'KSK.KSK', 'KKK.KKK']).px('W', [24, 4], [25, 4]).px('V', [28, 6], [28, 7], [28, 8]);
    // the forge
    const forge = part().rect(0, 7, 19, 35, 'R').poly([[0, 7], [19, 7], [15, 0], [0, 0]], 'S');
    blocks(forge, 7, 35, 'U', { bw: 8, bh: 4, only: 'R' });
    forge.ell(9, 21, 6.5, 7, 'K').rect(3, 21, 15, 30, 'K').rect(0, 31, 20, 33, 'S').outline();
    forge.edge('S', 'V', 'br', { against: 'K' }).rect(0, 6, 19, 6, 'K').px('W', [1, 31], [2, 31], [3, 31], [4, 31], [1, 1], [2, 1], [1, 2]);
    forge.ell(9, 29, 5.5, 2, 'O').poly([[5, 29], [6, 21], [9, 25], [10, 18], [13, 24], [14, 29]], 'O').poly([[7, 29], [8, 24], [10, 22], [12, 29]], 'Y').px('W', [9, 28], [10, 28], [10, 27]).px('R', [4, 30], [6, 30], [9, 30], [12, 30], [14, 30], [5, 26], [13, 22]);
    // the stump, and the anvil on it
    const stump = part().rect(16, 35, 38, 42, 'N').ell(27, 35, 11.5, 1.8, 'A').outline();
    stump.shade('N', 'U', { depth: 2 }).px('U', [20, 38], [20, 39], [26, 40], [26, 41], [31, 38], [31, 39]).px('N', [24, 35], [25, 35], [29, 35], [30, 35], [31, 35]);
    const an = part().rect(16, 18, 38, 22, 'S').poly([[16, 18], [16, 22], [6, 19.5], [7, 18]], 'S').rect(38, 18, 41, 20, 'S').poly([[21, 23], [34, 23], [31, 27], [24, 27]], 'S').poly([[23, 27], [32, 27], [37, 33], [18, 33]], 'S').outline();
    an.edge('S', 'V', 'br', { against: 'K' }).rect(8, 18, 40, 18, 'W').rect(17, 19, 30, 19, 'W').px('W', [24, 24], [24, 25], [24, 26], [20, 31], [21, 30], [22, 29]).rect(22, 22, 37, 22, 'V').px('V', [33, 24], [32, 25], [32, 26], [35, 31], [36, 32]);
    // a sword, hot from the fire, and the hammer
    const blade = part().rect(13, 16, 27, 17, 'O').px('O', [12, 16]).outline();
    blade.rect(14, 16, 26, 16, 'Y').px('W', [16, 16], [17, 16], [18, 16]);
    const ham = part().line(33, 13, 41, 4, 'N', 2).outline();
    const head = part().rect(29, 12, 36, 16, 'S').outline();
    head.shade('S', 'V').px('W', [29, 12], [30, 12], [31, 12]);
    s.twinkle(22, 11, 'Y').px('Y', [18, 12], [25, 8], [20, 8], [15, 13]).px('W', [23, 14], [19, 14]).px('O', [27, 11], [17, 9]);
    return s.draw(forge).draw(stump).draw(an).draw(blade).draw(ham).draw(head);
  }],

  ['jousting lance', () => {
    const s = scene(S, S, 'C');
    s.cloud(17, 12, 11, 'W').cloud(41, 19, 9, 'W');
    s.band(26, 32, 'G').band(26, 26, 'D').band(33, 43, 'A');
    for (const [x, y] of [[4, 36], [15, 41], [27, 38], [38, 41], [33, 35]]) s.px('N', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.px('O', [10, 37], [22, 42], [40, 36], [2, 42]);
    // the tilt barrier, hung with chequered cloth
    const tilt = part().rect(0, 21, 43, 32, 'R');
    tilt.where((x, y) => tilt.get(x, y) && (Math.floor((x + 2) / 6) + Math.floor((y - 21) / 6)) % 2 === 0, 'Y');
    tilt.rect(0, 32, 43, 32, 'U').where((x, y) => y === 32 && (Math.floor((x + 2) / 6) + 1) % 2 === 0, 'O');
    tilt.rect(0, 19, 43, 20, 'N').outline();
    tilt.rect(0, 19, 43, 19, 'A').rect(0, 21, 43, 21, 'K');
    // pennants on its posts
    const flag = (x, c, lo) => {
      const l = part().rect(x, 4, x, 18, 'N').poly([[x + 1, 3], [x + 10, 3], [x + 7, 5.5], [x + 10, 8], [x + 1, 8]], c).outline();
      return l.rect(x + 1, 5, x + 6, 6, 'Y').px(lo, [x + 1, 8], [x + 2, 8], [x + 3, 8], [x + 4, 8], [x + 5, 8], [x + 6, 8], [x + 7, 8], [x + 8, 8]).px('Y', [x, 2], [x, 3]);
    };
    // the lance, propped against it
    const o = [6, 40.5], d = [0.727, -0.687], n = [0.687, 0.727], L = part();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const t = (x - o[0]) * d[0] + (y - o[1]) * d[1], f = (x - o[0]) * n[0] + (y - o[1]) * n[1];
      let hw = 0, c = null;
      if (t >= -2.5 && t < 0) { hw = 2; c = 'Y'; }
      else if (t >= 0 && t < 8) { hw = 1.5; c = 'N'; }
      else if (t >= 8 && t < 13.5) { hw = 7.4 - (t - 8) * 0.8; c = 'S'; }
      else if (t >= 13.5 && t < 45) { hw = 3.1 - (t - 13.5) * 0.05; c = Math.floor((t + f * 1.2) / 4) % 2 ? 'B' : 'W'; }
      else if (t >= 45 && t <= 48) { hw = 2; c = 'Y'; }
      if (c && Math.abs(f) <= hw) L.set(x, y, f > hw * 0.3 ? { Y: 'O', N: 'U', S: 'V', B: 'V', W: 'S' }[c] : c);
    }
    L.outline();
    L.px('W', [13, 30], [14, 29], [13, 31], [12, 31]);
    return s.draw(flag(8, 'G', 'D')).draw(flag(24, 'R', 'U')).draw(tilt).draw(L);
  }],

  ['army camp tent', () => {
    const s = scene(S, S, 'O');
    s.band(22, 32, 'Y').circ(33, 30, 7, 'W');
    s.rect(0, 4, 13, 5, 'M').rect(4, 6, 18, 6, 'M').rect(28, 10, 43, 11, 'M').rect(25, 12, 38, 12, 'M').rect(0, 15, 6, 15, 'M');
    for (const [x, r] of [[3, 5], [12, 4], [31, 4.5], [40, 6]]) s.circ(x, 34, r, 'D');
    s.band(33, 43, 'G').band(33, 33, 'D');
    s.poly([[19, 43], [25, 43], [23, 37], [20, 37]], 'A').px('D', [3, 37], [4, 36], [10, 41], [11, 40], [34, 40], [35, 39], [40, 37], [30, 42]).px('Y', [7, 39], [37, 42], [14, 36]);
    // more of the camp, further off
    s.rows(0, 28, ['..W..', '.WWS.', 'WWKSS', 'WWKSS']).rows(37, 27, ['...W...', '..WWS..', '.WWKSS.', 'WWWKSSS', 'WWWKSSS']);
    const cx = 21.5;
    const t = part().poly([[cx, 7], [37, 20], [6, 20]], 'W').rect(8, 20, 35, 37, 'W');
    t.where((x, y) => t.get(x, y) && y < 20 && Math.floor(((x - cx) / (y - 5.5) + 1.2) / 0.4) % 2 === 0, 'B');
    t.where((x, y) => t.get(x, y) && y >= 20 && Math.floor((x - 8) / 4) % 2 === 0, 'B');
    t.where((x, y) => t.get(x, y) === 'W' && (x >= 32 || (y < 20 && (x - cx) / (y - 5.5) > 0.6)), 'S').where((x, y) => t.get(x, y) === 'B' && (x >= 32 || (y < 20 && (x - cx) / (y - 5.5) > 0.6)), 'V');
    t.rect(6, 20, 37, 21, 'Y');
    for (let x = 7; x < 37; x += 4) t.circ(x + 1.5, 22, 1.6, 'Y');
    t.poly([[cx, 25], [26.5, 37], [16.5, 37]], 'V').outline();
    t.edge('Y', 'O', 'b').px('Y', [21, 30], [22, 30], [21, 31], [22, 31]).px('O', [21, 32], [22, 32]).px('W', [20, 9], [19, 11], [18, 12]);
    const top = part().rect(21, 2, 22, 6, 'N').poly([[23, 1], [32, 1], [29, 3.5], [32, 6], [23, 6]], 'R').outline();
    top.rect(23, 3, 28, 4, 'Y').px('U', [23, 6], [24, 6], [25, 6], [26, 6], [27, 6], [28, 6], [29, 6], [30, 6]).px('Y', [21, 1], [22, 1]);
    // banners either side
    const ban = (x, c, lo) => {
      const l = part().rect(x, 9, x, 36, 'N').rect(x - 2, 11, x + 2, 12, 'N').poly([[x - 2, 13], [x + 2, 13], [x + 2, 22], [x, 20], [x - 2, 22]], c).outline();
      return l.px('Y', [x, 15], [x - 1, 16], [x, 16], [x + 1, 16], [x, 17], [x, 8]).px(lo, [x + 2, 14], [x + 2, 15], [x + 2, 16], [x + 2, 17], [x + 2, 18], [x + 2, 19], [x + 2, 20], [x + 2, 21]);
    };
    return s.draw(ban(3, 'G', 'D')).draw(ban(40, 'R', 'U')).draw(t).draw(top);
  }],

  ['battle map', () => {
    const s = scene(S, S, 'N');
    for (const y of [10, 21, 32]) s.rect(0, y, S - 1, y, 'U');
    s.px('U', [1, 5], [1, 6], [42, 14], [42, 15], [1, 25], [1, 26], [42, 36], [42, 37], [20, 1], [21, 1], [30, 38], [31, 38], [10, 38]);
    s.band(40, 43, 'U').band(39, 39, 'K');
    const m = part().rect(3, 3, 40, 35, 'A').outline();
    m.edge('A', 'W', 'tl', { against: 'K' });
    // the river, with a bridge
    m.curve([23, 3], [14, 12], [21, 19], 'C', 3).curve([21, 19], [27, 26], [20, 35], 'C', 3);
    m.rect(18, 16, 24, 18, 'N').px('K', [18, 15], [20, 15], [22, 15], [24, 15], [18, 19], [20, 19], [22, 19], [24, 19]);
    // the frog castle and its woods
    m.rows(6, 6, ['R......', 'S.S.S.S', 'SSSSSSS', 'SSSSSSS', 'SSKKKSS', 'SSKKKSS']).px('R', [7, 6], [6, 5]);
    for (const [x, y] of [[5, 29], [9, 31], [13, 29], [16, 32]]) m.rows(x, y, ['.D.', 'DDD', '.N.']);
    // mountains and the rabbit camp
    for (const [x, y] of [[32, 5], [36, 6]]) m.rows(x, y, ['.S.', 'SNS', 'N.N']);
    for (const [x, y] of [[26, 30], [31, 31], [36, 29]]) m.rows(x, y, ['.O.', 'OOO', 'OKO']);
    // the plan of attack
    m.px('R', [14, 18], [15, 18], [16, 18], [26, 17], [27, 17], [28, 17], [29, 20], [30, 21], [30, 22]).rows(28, 24, ['.R.', 'R.R', '.R.']).px('R', [30, 16], [30, 17], [30, 18], [31, 17]);
    m.poly([[36, 35], [40, 31], [40, 35]], 'N').poly([[35, 35], [40, 30], [36, 31]], 'W').line(35, 35, 40, 30, 'K').px('K', [36, 31], [37, 31], [36, 32], [36, 30]);
    // little wooden armies: frogs to the west, rabbits to the east
    const frog = ['.GG.GG.', 'GKG.GKG', 'GGGGGGG', 'GGGGGGG', '.GDDDG.', '..GGG..', '.GGGGG.', 'GGGGGDD'];
    const rabbit = ['.W...W.', '.M...M.', '.WW.WW.', 'WWWWWWW', 'WKWWWKW', 'WWWMWWS', '.WWWWS.', '..WWW..', '.WWWWW.', 'WWWWWSS'];
    const men = part().rows(5, 15, frog).rows(12, 21, frog).rows(26, 4, rabbit).rows(33, 16, rabbit).outline();
    // a candle to plan by
    const candle = part().rect(3, 31, 5, 37, 'W').rect(1, 38, 7, 39, 'Y').outline();
    candle.px('S', [5, 32], [5, 33], [5, 34], [5, 35], [5, 36], [5, 37]).px('O', [6, 39], [7, 39], [5, 39]).px('K', [4, 30]).rows(3, 26, ['.O.', '.Y.', 'OYO', 'OWO']);
    return s.draw(m).draw(men).draw(candle);
  }],
];
