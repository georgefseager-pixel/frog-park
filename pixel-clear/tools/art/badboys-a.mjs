// Bad Boys, part one: the pranks. 44 x 44. Cheeky mischief caught at the best moment.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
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

// Points along a wiggly line from a to b: a sine wave `amp` pixels high with `waves` whole waves.
const wiggle = (a, b, amp, waves, n = 80) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, o = amp * Math.sin(t * waves * 2 * Math.PI); pts.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]); }
  return pts;
};

// A bendy tube, r thick, along a list of close-together points. col(d) picks
// the colour from the distance along the tube, so it can be banded.
const tube = (l, pts, r, col) => {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) {
    let best = Infinity, at = 0;
    pts.forEach(([px, py], i) => { const d = Math.hypot(x - px, y - py); if (d < best) { best = d; at = i; } });
    if (best <= r) l.set(x, y, typeof col === 'function' ? col(len[at]) : col);
  }
  return l;
};

export const pictures = [
  ['bucket on the door', () => {
    const s = scene(S, S, 'G');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x, 40, 'D');
    s.band(41, 43, 'P').band(41, 41, 'V');
    // the doorway, dark inside, and somebody waiting to watch
    s.rect(11, 19, 36, 40, 'V');
    const frame = part().rect(8, 16, 39, 40, 'W').rect(11, 19, 36, 40, '.').outline();
    frame.shade('W', 'S');
    s.draw(frame);
    s.rect(12, 30, 13, 31, 'R').rect(15, 30, 16, 31, 'R').px('W', [12, 30], [15, 30]).px('W', [12, 34], [13, 35], [14, 35], [15, 35], [16, 34]);
    // the door, swung half open towards us
    const top = (x) => 15 + (x - 21) * (4 / 14), bot = (x) => 43 - (x - 21) * (3 / 14);
    const door = part().poly([[35, 19], [21, 15], [21, 43], [35, 40]], 'N').rect(18, 15, 20, 43, 'A').outline();
    door.shade('N', 'U');
    for (const [u0, u1] of [[0.12, 0.44], [0.56, 0.88]]) {
      for (let x = 24; x <= 32; x++) {
        const y0 = Math.round(top(x) + (bot(x) - top(x)) * u0), y1 = Math.round(top(x) + (bot(x) - top(x)) * u1);
        door.px('U', [x, y0]).px('A', [x, y1]);
        if (x === 24) door.rect(x, y0, x, y1, 'U');
        if (x === 32) door.rect(x, y0 + 1, x, y1, 'A');
      }
    }
    door.rect(20, 16, 20, 43, 'N');
    const knob = part().circ(23, 30.5, 1.3, 'Y').outline();
    knob.px('W', [22, 30]);
    // the bucket, balanced on the top corner
    const cx = 23.5, cy = 8.5, deg = -13, P = (u, v) => turn([[cx + u, cy + v]], cx, cy, deg)[0];
    const bucket = part().poly([P(-8, -4.5), P(8, -4.5), P(5.5, 6), P(-5.5, 6)], 'S');
    rell(bucket, ...P(0, 6), 5.5, 1.4, deg, 'S');
    rell(bucket, ...P(0, -4.5), 8, 2.6, deg, 'S');
    bucket.outline();
    bucket.shade('S', 'V', { depth: 2 });
    rell(bucket, ...P(0, -4.5), 6.6, 1.5, deg, 'C');
    bucket.line(...P(-6.6, -4.2), ...P(6.6, -4.2), 'B');
    bucket.line(...P(-5.6, -0.5), ...P(-4.6, 4.5), 'W').line(...P(-4.4, -0.5), ...P(-3.8, 2.5), 'W');
    bucket.curve(P(-8, -3), P(0, 5), P(8, -3), 'K');
    const splash = part().circ(...P(-8.5, -6), 1.7, 'C').px('C', [11, 11], [11, 12], [9, 15], [9, 16], [13, 6], [14, 14]).outline();
    splash.px('W', P(-9, -6.5).map(Math.round));
    s.px('W', [34, 5], [35, 6], [35, 7], [34, 8], [37, 3], [38, 4], [39, 5], [39, 6], [39, 7], [38, 8], [37, 9]);
    return s.draw(door).draw(knob).draw(bucket).draw(splash);
  }],

  ['toilet paper tree', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [41, 17], [2, 22], [42, 31], [1, 34]).px('C', [8, 1], [1, 11], [40, 27], [33, 1], [3, 29]).twinkle(41, 2, 'W').twinkle(5, 33, 'C');
    s.circ(36.5, 7.5, 4.6, 'Y').px('S', [38, 9], [39, 6], [37, 11], [38, 10], [36, 4]).px('W', [34, 5], [35, 5], [34, 6]);
    s.band(37, 43, 'D').band(37, 37, 'G').px('G', [3, 40], [4, 39], [22, 41], [23, 40], [30, 42], [31, 41], [12, 42], [18, 40]);
    const trunk = part().poly([[17, 25], [24, 25], [25, 34], [27, 38], [14, 38], [16, 34]], 'N').outline();
    trunk.shade('N', 'U');
    trunk.where((x, y) => trunk.get(x, y) !== null && trunk.get(x, y) !== 'K' && [[30, 32], [34, 36]].some(([a, b]) => y + (x - 20) * 0.45 >= a && y + (x - 20) * 0.45 < b), 'W');
    const crown = part().circ(20, 13, 10.5, 'G').circ(10, 17, 7.5, 'G').circ(30, 17, 7.5, 'G').circ(14, 8, 7, 'G').circ(26, 8, 7, 'G').circ(20, 21, 9, 'G').outline();
    crown.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    crown.arc(9, 19, 4, 3, 20, 160, 'D').arc(30, 19, 4, 3, 20, 160, 'D').arc(20, 25, 5, 3, 20, 160, 'D').arc(15, 7, 5, 4, 195, 260, 'Y').arc(8, 16, 4, 4, 180, 240, 'Y');
    // the paper: swags over the top, long tails hanging down
    const tp = part();
    const swag = (a, b, c) => tp.curve(a, b, c, 'W').curve([a[0], a[1] + 1], [b[0], b[1] + 1], [c[0], c[1] + 1], 'W');
    swag([4, 12], [11, 22], [19, 8]); swag([22, 6], [29, 20], [36, 11]); swag([36, 11], [42, 10], [40, 19]);
    const tail = (x, y0, y1, ph = 0) => { for (let y = y0; y <= y1; y++) { const o = Math.round(Math.sin((y - y0) * 0.5 + ph) * 0.9); tp.rect(x + o, y, x + o + 1, y, 'W'); } };
    tail(3, 12, 27); tail(11, 17, 32, 1); tail(19, 8, 21, 0); tail(29, 14, 34, 2);
    tp.outline();
    for (const [x, y0, y1] of [[3, 12, 27], [11, 17, 32], [19, 8, 21], [29, 14, 34]]) for (let y = y0 + 4; y < y1; y += 4) tp.swap('W', 'S', (xx, yy) => yy === y && Math.abs(xx - x) <= 2);
    const roll = part().rrect(37, 19, 42, 24, 1, 'W').outline();
    roll.shade('W', 'S').px('N', [39, 21], [40, 21], [39, 22], [40, 22]);
    const roll2 = part().circ(7.5, 39.5, 2.8, 'W').rect(10, 41, 15, 42, 'W').outline();
    roll2.shade('W', 'S').px('N', [7, 39], [8, 39], [7, 40], [8, 40]);
    // the culprit
    const tot = part().rows(33, 33, ['.GG...GG.', 'GWKG.GWKG', 'GGGGGGGGG', 'GMGGGGGMG', 'GGKKKKKGG', '.GGGGGGG.', '..MMKMM..', '.GGGGGGG.', '.GG...GG.']).outline();
    tot.px('D', [41, 35], [41, 36], [40, 38], [40, 40]);
    return s.draw(trunk).draw(crown).draw(tp).draw(roll).draw(roll2).draw(tot);
  }],

  ['snakes in a tin', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 30, x - 21.5) + Math.PI) / (Math.PI * 2)) * 16 + 0.5) % 2 === 0, 'O');
    s.band(38, 43, 'P').band(38, 38, 'V');
    const bulge = (x) => 2.2 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 8.6) ** 2));
    const tin = part().rect(14, 29, 29, 39, 'B').ell(21.5, 39.5, 8, 2.2, 'B').ell(21.5, 29, 8, 2.4, 'B').outline();
    tin.where((x, y) => tin.get(x, y) === 'B' && y >= 32 + bulge(x) && y <= 36 + bulge(x), 'W');
    tin.swap('B', 'V', (x) => x >= 27).swap('W', 'S', (x) => x >= 27).swap('B', 'C', (x) => x === 15 || x === 16);
    tin.ell(21.5, 29, 6.6, 1.4, 'K').star(21.5, 36.2, 2.6, 'R');
    const front = tin.clone().where((x, y) => y < 30 || (y < 32 && Math.abs(x - 21.5) < 7), '.');
    const snake = (a, b, amp, waves, c, lo, look, tongue) => {
      const pts = wiggle(a, b, amp, waves), l = part();
      tube(l, pts, 2.3, (d) => (Math.floor(d / 1.6) % 3 === 2 ? lo : c));
      const [hx, hy] = b;
      l.circ(hx, hy, 3.4, c).outline();
      const ex = Math.round(hx), ey = Math.round(hy);
      l.rect(ex - 2, ey - 2, ex - 1, ey - 1, 'W').rect(ex + 1, ey - 2, ex + 2, ey - 1, 'W').px('K', [ex - 2 + look, ey - 1], [ex + 1 + look, ey - 1]);
      l.px('K', [ex - 1, ey + 1], [ex, ey + 1], [ex + 1, ey + 1]).px(tongue, [ex, ey + 2], [ex, ey + 3]);
      return l;
    };
    const s1 = snake([18, 31], [7, 10], 3, 1.5, 'G', 'D', 0, 'R');
    const s3 = snake([25, 31], [37, 12], -3, 1.5, 'R', 'U', 1, 'W');
    const s2 = snake([21.5, 31], [21.5, 6], 3.4, 1.5, 'P', 'V', 0, 'R');
    // the lid, sent flying
    const lid = part();
    rell(lid, 37.5, 30, 4.8, 2.4, -22, 'B');
    lid.outline();
    rell(lid, 37.2, 29.4, 3.4, 1.2, -22, 'C');
    lid.px('V', [40, 30], [39, 31], [38, 32], [37, 32], [41, 29]);
    s.px('W', [33, 34], [34, 35], [35, 36], [37, 35], [38, 36], [41, 33], [42, 34]).twinkle(3, 24, 'W').twinkle(40, 22, 'W').twinkle(12, 3, 'W').twinkle(31, 3, 'W');
    return s.draw(tin).draw(s1).draw(s3).draw(s2).draw(front).draw(lid);
  }],

  ['spider over the bed', () => {
    const s = scene(S, S, 'B');
    s.dots('V', 8, 6, { x0: 3, y0: 3, y1: 38 });
    s.band(41, 43, 'V').band(41, 41, 'K');
    const win = part().rect(31, 2, 42, 15, 'W').rect(32, 3, 41, 14, 'V').rect(36, 3, 37, 14, 'W').rect(32, 8, 41, 9, 'W').outline();
    win.circ(39.6, 5.4, 1.6, 'Y').px('W', [33, 5], [34, 12], [40, 12], [33, 11]).rect(30, 16, 43, 16, 'S');
    // the bed
    const bed = part().rect(2, 23, 5, 40, 'N').circ(3.5, 21.5, 2.2, 'N').rect(38, 29, 41, 40, 'N').circ(39.5, 27.5, 2.2, 'N').rect(5, 37, 38, 39, 'N').outline();
    bed.shade('N', 'U');
    const mat = part().rect(6, 33, 37, 36, 'W').outline();
    mat.shade('W', 'S');
    const pillow = part().rrect(6, 29, 18, 33, 2, 'W').outline();
    pillow.shade('W', 'S');
    const head = part().ell(11.5, 27.5, 5, 4, 'G').circ(8.5, 24, 2.2, 'G').circ(14.5, 24, 2.2, 'G').outline();
    head.shade('G', 'D').px('K', [7, 24], [8, 25], [9, 24], [14, 24], [15, 25], [16, 24], [10, 28], [11, 29], [12, 29], [13, 28]).px('M', [7, 27], [7, 28], [16, 27], [16, 28]);
    const bubble = part().circ(19.5, 25.5, 1.8, 'C').outline();
    bubble.px('W', [19, 25]);
    const rug = part().ell(28, 32.5, 10, 4.5, 'R').rect(17, 32, 37, 38, 'R');
    for (let x = 17; x <= 37; x += 4) rug.circ(x + 0.5, 38.5, 1.6, 'R');
    rug.outline();
    rug.shade('R', 'U', { depth: 2 }).dots('M', 6, 3, { x0: 22, y0: 30, only: 'R' }).swap('R', 'W', (x) => x <= 19).swap('U', 'S', (x) => x <= 19);
    // the spider
    s.rect(16, 0, 16, 4, 'W');
    const legs = part();
    for (const [a, b, c] of [[[22, 8], [26, 3], [30, 5]], [[22, 10], [28, 8], [31, 12]], [[22, 13], [28, 14], [31, 19]], [[21, 15], [25, 19], [25, 21]]]) {
      legs.line(...a, ...b, 'K').line(...b, ...c, 'K');
    }
    legs.mirror(16);
    const sp = part().circ(16, 11, 6.5, 'P').outline();
    sp.shade('P', 'V', { depth: 2 }).circ(13, 10, 2.6, 'W').circ(19, 10, 2.6, 'W').rect(12, 11, 13, 12, 'K').rect(19, 11, 20, 12, 'K');
    sp.px('K', [13, 15], [14, 16], [15, 16], [16, 16], [17, 16], [18, 16], [19, 15]).px('W', [14, 17], [18, 17]).px('M', [12, 6], [13, 5], [11, 7]).px('G', [16, 6], [20, 6], [22, 13], [10, 14]);
    return s.draw(win).draw(mat).draw(bed).draw(pillow).draw(head).draw(rug).draw(bubble).draw(legs).draw(sp);
  }],

  ['tied laces', () => {
    const s = scene(S, S, 'P').dots('V', 8, 8, { x0: 3, y0: 3, y1: 33 });
    s.band(37, 43, 'N').band(37, 37, 'K');
    for (const x of [9, 22, 35]) s.rect(x, 38, x, 43, 'U');
    const mat = part().rrect(3, 39, 40, 42, 1, 'G').outline();
    mat.shade('G', 'D');
    const shoe = (flip) => {
      const l = part().poly([[2, 34], [2, 16], [4, 14], [9, 14], [10, 19], [16, 25], [19, 30], [19, 34]], 'R');
      l.where((x, y) => l.get(x, y) === 'R' && ((x - 16.5) / 4.6) ** 2 + ((y - 32) / 4.4) ** 2 <= 1, 'W').edge('R', 'K', 'br', { against: 'W' });
      l.rrect(1, 35, 19, 37, 1, 'W').outline();
      l.rect(2, 36, 18, 36, 'R');
      for (let k = 0; k <= 3; k++) { const ex = 9.5 + k * 1.7, ey = 19 + k * 1.8; l.line(ex, ey, ex - 3, ey + 2, 'Y'); }
      l.rect(6, 15, 9, 15, 'Y').rect(6, 17, 9, 17, 'Y');
      l.circ(5, 24, 1.8, 'W').px('R', [5, 24]);
      l.px('M', [3, 17], [3, 18], [3, 19], [3, 20], [4, 16]);
      if (flip) l.flipX();
      return l.edge('R', 'U', 'br', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    };
    // one big bow joins the two
    const lace = part().rows(12, 11, ['..YYYY....', '.YYYYYY...', 'YYY..YYY..', 'YY....YY..', 'YY....YYY.', 'YYY....YY.', '.YYYY..YY.', '..YYYYYYYY', '....YYYYYY', '.......YYY', '.......YYY', '......YYYY', '....YYY.Y.', '..YYY...Y.', '.......Y..', '.......Y..']);
    lace.mirror(21.5).outline();
    lace.edge('Y', 'O', 'b', { against: 'K' }).px('O', [20, 20], [23, 20], [21, 22], [22, 22]);
    return s.draw(mat).draw(shoe(false)).draw(shoe(true)).draw(lace);
  }],
];
