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
    swag([4, 12], [10, 22], [17, 6]); swag([24, 5], [30, 20], [36, 11]); swag([36, 11], [42, 10], [40, 19]);
    const tail = (x, y0, y1, ph = 0) => { for (let y = y0; y <= y1; y++) { const o = Math.round(Math.sin((y - y0) * 0.5 + ph) * 0.9); tp.rect(x + o, y, x + o + 1, y, 'W'); } };
    tail(3, 12, 28); tail(11, 24, 33, 1); tail(21, 13, 23, 0); tail(29, 24, 34, 2);
    tp.outline();
    for (const [x, y0, y1] of [[3, 12, 28], [11, 24, 33], [21, 13, 23], [29, 24, 34]]) for (let y = y0 + 4; y < y1; y += 4) tp.swap('W', 'S', (xx, yy) => yy === y && Math.abs(xx - x) <= 2);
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
    for (const [a, b, c] of [[[10, 8], [6, 3], [2, 5]], [[10, 10], [4, 8], [1, 12]], [[10, 13], [4, 14], [1, 19]], [[11, 15], [7, 19], [7, 21]]]) {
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
      const l = part().poly([[2, 34], [2, 13], [4, 11], [9, 11], [10, 17], [16, 25], [19, 30], [19, 34]], 'R');
      l.where((x, y) => l.get(x, y) === 'R' && ((x - 16.5) / 4.6) ** 2 + ((y - 32) / 4.4) ** 2 <= 1, 'W').edge('R', 'K', 'br', { against: 'W' });
      l.rrect(1, 35, 19, 37, 1, 'W').outline();
      l.rect(2, 36, 18, 36, 'R');
      for (let k = 0; k <= 3; k++) { const ex = 10 + k * 1.7, ey = 18 + k * 2; l.line(ex, ey, ex - 3, ey + 2, 'Y'); }
      l.rect(6, 12, 9, 12, 'Y').rect(6, 14, 9, 14, 'Y').rect(6, 16, 9, 16, 'Y');
      l.circ(5, 23, 2.2, 'W').px('R', [5, 23], [4, 23], [6, 23], [5, 22], [5, 24]);
      if (flip) l.flipX(); else l.px('M', [3, 14], [3, 15], [3, 16], [3, 17], [4, 13], [3, 18]);
      return l.edge('R', 'U', 'br', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    };
    // one big bow joins the two
    const lace = part().rows(12, 9, ['..YYYY....', '.YYYYYY...', 'YYY..YYY..', 'YY....YY..', 'YY....YYY.', 'YYY....YY.', '.YYYY..YY.', '..YYYYYYYY', '....YYYYYY', '.......YYY', '.......YYY', '......YYYY', '....YYY.Y.', '..YYY...Y.', '.......Y..', '.......Y..']);
    lace.mirror(21.5).outline();
    lace.edge('Y', 'O', 'b', { against: 'K' }).px('O', [20, 18], [23, 18], [21, 20], [22, 20]);
    s.twinkle(6, 5, 'W').twinkle(37, 5, 'W').px('W', [21, 3], [22, 3]);
    return s.draw(mat).draw(shoe(false)).draw(shoe(true)).draw(lace);
  }],

  ['googly-eyed fridge', () => {
    const s = scene(S, S, 'Y');
    for (let i = 3; i < S; i += 8) s.rect(i, 0, i, 38, 'O').rect(0, i, S - 1, i, 'O');
    s.checker(40, 43, 4, 'V', 'W').band(39, 39, 'K');
    const fridge = part().rrect(9, 10, 34, 38, 3, 'C').rect(11, 39, 13, 39, 'K').rect(30, 39, 32, 39, 'K').outline();
    fridge.rect(9, 21, 34, 21, 'K').edge('C', 'B', 'br', { against: 'K', depth: 2 });
    fridge.px('W', [11, 12], [12, 11], [13, 11], [11, 13], [11, 23], [11, 24], [12, 23]);
    const handles = part().rect(30, 13, 31, 18, 'S').rect(30, 24, 31, 31, 'S').outline();
    handles.px('W', [30, 13], [30, 14], [30, 24], [30, 25], [30, 26]);
    // a googly eye: white disc, black pupil that has slid off to one side
    const eye = (l, x, y, r, dx, dy) => {
      const e = part().circ(x, y, r, 'W').outline();
      if (r < 2) e.px('K', [Math.round(x + dx), Math.round(y + dy)]); else e.circ(x + dx * r * 0.42, y + dy * r * 0.42, r * 0.5, 'K');
      return l.draw(e);
    };
    const eyes = part();
    eye(eyes, 15.5, 15.5, 3.6, 0.9, 0.5); eye(eyes, 24.5, 15.5, 3.6, -0.9, 0.5);
    for (const [x, y, r, dx, dy] of [[14.5, 26.5, 2.6, 0.7, -0.7], [21.5, 25, 1.5, 0, 1], [26, 28, 2.2, -1, 0], [19.5, 31, 2.4, 0.7, 0.7], [25.5, 34, 2.8, 0, -1], [13, 33.5, 1.8, 1, 0], [31.5, 35.5, 1.5, -1, 0], [18, 36, 1.4, 0, -1]]) eye(eyes, x, y, r, dx, dy);
    // things on top, which have not escaped either
    const bottle = part().rect(12, 4, 16, 9, 'W').rect(13, 1, 15, 3, 'W').outline();
    bottle.shade('W', 'S').rect(13, 1, 15, 1, 'B');
    eye(bottle, 14, 6.5, 1.5, 0, 1);
    const pot = part().poly([[25, 5], [32, 5], [31, 9], [26, 9]], 'R').outline();
    pot.shade('R', 'O');
    const plant = part();
    rell(plant, 25, 2.5, 3.6, 1.6, 25, 'G');
    rell(plant, 32, 2.5, 3.6, 1.6, -25, 'G');
    plant.ell(28.5, 2, 1.6, 2.6, 'G').outline();
    plant.px('D', [25, 3], [26, 3], [32, 3], [31, 3], [29, 3], [29, 2]);
    eye(pot, 28.5, 7, 1.4, 1, 0);
    eye(s, 39.5, 34.5, 1.8, -1, 0.5); eye(s, 4, 36.5, 1.4, 1, 0);
    return s.draw(plant).draw(pot).draw(bottle).draw(fridge).draw(handles).draw(eyes);
  }],

  ['cone on the statue', () => {
    const s = scene(S, S, 'P');
    s.cloud(6, 10, 12, 'M').cloud(38, 20, 11, 'M').px('W', [36, 4], [40, 9], [3, 20], [31, 2]);
    for (const x of [2, 9, 34, 41]) s.circ(x, 35, 5, 'D');
    s.band(36, 43, 'D').band(40, 43, 'G').px('G', [2, 33], [3, 32], [9, 32], [35, 32], [40, 33], [41, 32]);
    const plinth = part().rect(11, 34, 32, 41, 'S').rect(9, 33, 34, 35, 'S').rect(9, 40, 34, 42, 'S').outline();
    plinth.shade('S', 'V', { depth: 2 }).rect(10, 33, 30, 33, 'W').rect(16, 37, 27, 38, 'Y').px('O', [27, 37], [27, 38], [26, 38], [25, 38]);
    // a very important frog, in stone
    const bust = part().where((x, y) => y <= 33 && ((x - 21.5) / 12.5) ** 2 + ((y - 33) / 6) ** 2 <= 1, 'S');
    bust.ell(21.5, 23, 11, 6.5, 'S').circ(15, 17, 4, 'S').circ(28, 17, 4, 'S').outline();
    bust.shade('S', 'V', { depth: 2 });
    bust.rect(12, 17, 17, 17, 'V').rect(25, 17, 30, 17, 'V').px('V', [15, 18], [16, 18], [27, 18], [28, 18], [13, 16], [29, 16]).px('W', [13, 14], [14, 14], [26, 14], [27, 14], [12, 21], [12, 22], [13, 20]);
    bust.rect(14, 25, 29, 25, 'V').px('V', [13, 26], [30, 26], [12, 27], [31, 27], [20, 22], [23, 22]);
    bust.px('V', [21, 29], [22, 29], [20, 30], [23, 30], [19, 31], [24, 31], [18, 32], [25, 32]).px('W', [10, 31], [11, 30], [12, 29]);
    // the cone
    const P = (u, v) => turn([[21.5 + u, 12.5 + v]], 21.5, 12.5, 9)[0];
    const cone = part().poly([P(-5.5, 0), P(5.5, 0), P(1.4, -12.5), P(-1.4, -12.5)], 'O');
    cone.where((x, y) => { if (cone.get(x, y) !== 'O') return false; const [, v] = turn([[x, y]], 21.5, 12.5, -9)[0]; const d = 12.5 - v; return (d >= 3 && d < 5.4) || (d >= 7.6 && d < 9.6); }, 'W');
    cone.poly([P(-8, 0), P(8, 0), P(8, 1.6), P(-8, 1.6)], 'O').outline();
    cone.shade('O', 'R').shade('W', 'S').px('Y', P(-3.6, -1.5).map(Math.round), P(-3, -2.5).map(Math.round), P(-1.2, -9.5).map(Math.round), P(-1, -10.5).map(Math.round), P(-7, 0.4).map(Math.round), P(-6, 0.4).map(Math.round));
    const bird = part().ell(35.5, 25, 2.8, 2.2, 'B').circ(37.5, 22.5, 1.6, 'B').px('B', [32, 26], [33, 26]).outline();
    bird.px('V', [34, 25], [35, 26], [36, 26], [35, 25]).px('K', [38, 22]).px('O', [40, 23], [35, 28], [37, 28]);
    return s.draw(plinth).draw(bust).draw(cone).draw(bird);
  }],

  ['scribbled portrait', () => {
    const s = scene(S, S, 'U');
    for (let y = 3, r = 0; y < 38; y += 6, r++) for (let x = 2 + (r % 2) * 3; x < S; x += 6) s.twinkle(x, y, 'R');
    s.band(38, 43, 'N').band(38, 38, 'A').band(43, 43, 'K');
    const frame = part().rrect(4, 1, 39, 35, 2, 'Y').outline();
    frame.edge('Y', 'O', 'br', { against: 'K', depth: 2 });
    for (const [x, y] of [[6, 3], [37, 3], [6, 33], [37, 33]]) frame.circ(x, y, 1.5, 'Y').px('O', [x, y]);
    frame.px('W', [8, 2], [9, 2], [10, 2], [5, 5], [5, 6], [5, 7]).rect(8, 5, 35, 5, 'O').rect(8, 5, 8, 31, 'O').rect(9, 31, 35, 31, 'W').rect(35, 6, 35, 31, 'W');
    // the sitter, who would not be amused
    const pic = part().rect(10, 7, 33, 29, 'V').ell(21.5, 17, 10.5, 10.5, 'B').outline();
    pic.where((x, y) => pic.get(x, y) !== null && (x < 9 || x > 34 || y < 6 || y > 30), '.');
    const frog = part().poly([[12, 29], [14, 25], [29, 25], [31, 29]], 'V').outline();
    frog.where((x, y) => y > 29, '.').poly([[19, 24], [24, 24], [21.5, 28]], 'W').px('Y', [21, 25], [22, 25], [21, 26], [22, 26], [21, 27], [22, 27], [21, 28], [22, 28]);
    const head = part().ell(21.5, 18, 8, 5.5, 'G').circ(17, 12.5, 3, 'G').circ(26, 12.5, 3, 'G').outline();
    head.shade('G', 'D').circ(17, 12.5, 1.8, 'W').circ(26, 12.5, 1.8, 'W').rect(15, 11, 19, 11, 'G').rect(24, 11, 28, 11, 'G').px('K', [17, 13], [26, 13], [16, 12], [17, 12], [18, 12], [25, 12], [26, 12], [27, 12]);
    head.rect(16, 20, 27, 20, 'K').px('K', [15, 21], [28, 21]).px('D', [20, 17], [23, 17]);
    // the improvements
    const pen = part();
    pen.arc(17, 12.5, 4, 4, 0, 360, 'R').arc(26, 12.5, 4, 4, 0, 360, 'R').px('R', [21, 12], [22, 12], [12, 12], [11, 11], [10, 11], [31, 12], [32, 11], [33, 11]);
    pen.curve([21, 18], [17, 21], [13, 17], 'R', 2).curve([22, 18], [26, 21], [30, 17], 'R', 2).px('R', [12, 15], [11, 15], [31, 15], [32, 15], [21, 17], [22, 17]);
    const marker = part().rect(26, 36, 34, 37, 'R').rect(35, 36, 36, 37, 'W').rect(22, 36, 25, 37, 'K').outline();
    marker.px('M', [27, 36], [28, 36], [29, 36]).px('S', [36, 37]);
    return s.draw(frame).draw(pic).draw(frog).draw(head).draw(pen).draw(marker);
  }],

  ['balloon wardrobe', () => {
    const s = scene(S, S, 'W');
    for (let x = 1; x < S; x += 6) s.rect(x, 0, x + 1, 39, 'C');
    s.band(40, 43, 'O').band(40, 40, 'N');
    const robe = part().rect(9, 6, 34, 39, 'N').rect(7, 4, 36, 6, 'A').rect(8, 38, 35, 40, 'N').outline();
    robe.rect(12, 9, 31, 36, 'V').shade('N', 'K').px('W', [8, 4], [9, 4], [10, 4]);
    const doors = part().poly([[11, 8], [3, 10], [3, 39], [11, 37]], 'A').poly([[32, 8], [40, 10], [40, 39], [32, 37]], 'A').outline();
    doors.shade('A', 'N').rect(5, 14, 8, 22, 'N').rect(5, 26, 8, 34, 'N').rect(35, 14, 38, 22, 'N').rect(35, 26, 38, 34, 'N');
    const lo = { R: 'R', Y: 'O', G: 'D', B: 'V', P: 'V', M: 'R' };
    const bal = part();
    const balloon = (x, y, r, c) => {
      const b = part().circ(x, y, r, c).px(c, [Math.round(x), Math.round(y + r + 0.6)]).outline();
      b.edge(c, lo[c], 'br', { against: 'K' }).px('W', [Math.round(x - r * 0.5), Math.round(y - r * 0.5)], [Math.round(x - r * 0.5) + 1, Math.round(y - r * 0.5) - 1]);
      bal.draw(b);
    };
    for (const [x, y, r, c] of [[16, 14, 4.5, 'R'], [27, 13.5, 4.5, 'B'], [15, 33, 4, 'B'], [28, 32.5, 4.2, 'R'], [14.5, 24, 4.5, 'G'], [28.5, 23, 4.5, 'P'], [21.5, 19, 4.8, 'Y'], [21.5, 29.5, 4.6, 'M'],
      [6.5, 17, 4, 'P'], [37, 16.5, 4, 'G'], [21.5, 5, 4.4, 'M'], [34, 4.5, 3.6, 'Y'], [9, 5, 3.6, 'R'], [5, 30, 3.8, 'Y'], [38.5, 29, 3.8, 'M'], [12, 39.5, 3.4, 'G'], [32, 39.5, 3.4, 'B']]) balloon(x, y, r, c);
    return s.draw(robe).draw(doors).draw(bal);
  }],

  ['stink bomb', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'U').band(38, 38, 'K');
    // the cloud, very pleased with itself
    const cloud = part();
    for (const [x, y, r] of [[12, 28, 2.2], [14, 24.5, 3], [18, 20, 4.5], [13, 13, 6], [22, 13, 7.5], [31, 12, 6.5], [35, 18, 4.5], [27, 20, 5], [20, 6.5, 5], [29, 5.5, 4.5], [37, 9, 4]]) cloud.circ(x, y, r, 'G');
    cloud.outline();
    cloud.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    cloud.arc(13, 13, 4.2, 4.2, 190, 260, 'Y').arc(20, 6.5, 3.4, 3.4, 200, 270, 'Y').arc(31, 12, 4, 4, 30, 100, 'D').arc(18, 20, 3, 3, 20, 110, 'D').px('Y', [29, 2], [30, 2], [13, 23]);
    cloud.rect(19, 11, 20, 13, 'K').rect(26, 11, 27, 13, 'K').px('W', [19, 11], [26, 11]).px('K', [18, 16], [19, 17], [20, 18], [21, 18], [22, 18], [23, 18], [24, 18], [25, 18], [26, 17], [27, 16]).px('D', [16, 15], [17, 15], [29, 15], [30, 15]);
    s.curve([5, 12], [3, 9], [6, 6], 'D').curve([6, 6], [8, 3], [5, 1], 'D').curve([40, 26], [42, 24], [40, 22], 'D').curve([4, 22], [2, 20], [4, 18], 'D');
    // the bottle and its cork
    const bottle = part().rrect(8, 31, 15, 39, 2, 'C').rect(10, 28, 13, 31, 'C').outline();
    bottle.where((x, y) => bottle.get(x, y) === 'C' && y >= 34, 'G').shade('G', 'D').px('W', [9, 32], [9, 33], [10, 29]).rect(10, 35, 13, 37, 'W').px('K', [11, 36], [12, 36]);
    const cork = part().rect(18, 37, 20, 39, 'N').outline();
    cork.px('A', [18, 37], [19, 37]);
    // the peg
    const peg = part().poly([[28, 23], [30, 23], [33, 39], [32, 39]], 'A').poly([[37, 23], [35, 23], [32, 39], [33, 39]], 'A').outline();
    peg.shade('A', 'N').rect(28, 29, 37, 30, 'S').px('K', [27, 29], [27, 30], [38, 29], [38, 30]).px('W', [29, 29], [30, 29]).px('K', [32, 33], [33, 33], [32, 34], [33, 34]);
    return s.draw(cloud).draw(bottle).draw(cork).draw(peg);
  }],
];
