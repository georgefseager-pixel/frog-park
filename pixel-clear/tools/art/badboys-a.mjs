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

// Biggle Baggle, very small: a baby frog with a pink bow. 9 wide and 9 tall before its outline, top left at (x, y).
const tot = (x, y) => part().rows(x, y, ['.GG...GG.', 'GWKG.GWKG', 'GGGGGGGGG', 'GMGGGGGMG', 'GGKKKKKGG', '.GGGGGGG.', '..MMKMM..', '.GGGGGGG.', '.GG...GG.']).outline();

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
    const crown = part().circ(20, 13, 10.5, 'G').circ(10, 17, 7.5, 'G').circ(30, 17, 7.5, 'G').circ(14, 8, 7, 'G').circ(26, 8, 7, 'G').circ(20, 21, 9, 'G');
    for (const [x, y] of [[5.5, 11.5], [34.5, 11.5], [20, 3.5], [7, 23.5], [33, 23.5], [13.5, 27.5], [26.5, 27.5]]) crown.circ(x, y, 3.6, 'G');
    crown.outline();
    crown.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    crown.arc(9, 19, 4, 3, 20, 160, 'D').arc(30, 19, 4, 3, 20, 160, 'D').arc(20, 25, 5, 3, 20, 160, 'D').arc(15, 7, 5, 4, 195, 260, 'Y').arc(8, 16, 4, 4, 180, 240, 'Y');
    // the paper: wound round and round, with long tails left hanging
    const tp = part();
    const band = (a, b, c) => { for (const [d, col] of [[2, 'S'], [0, 'W'], [1, 'W']]) tp.curve([a[0], a[1] + d], [b[0], b[1] + d], [c[0], c[1] + d], col); };
    band([2, 15], [17, 23], [35, 7]); band([4, 8], [22, 11], [38, 21]); band([38, 21], [43, 21], [40, 27]);
    const tail = (x, y0, y1, ph = 0) => {
      for (let y = y0; y <= y1; y++) { const o = Math.round(Math.sin((y - y0) * 0.5 + ph) * 0.9); tp.rect(x + o, y, x + o + 1, y, (y - y0) % 4 === 3 ? 'S' : 'W').px('K', [x + o + 2, y]); }
    };
    tail(1, 16, 30); tail(10, 28, 35, 1); tail(28, 29, 36, 3);
    const roll = part().rrect(37, 26, 42, 31, 1, 'W').outline();
    roll.shade('W', 'S').px('N', [39, 28], [40, 28], [39, 29], [40, 29]);
    const roll2 = part().circ(7.5, 39.5, 2.8, 'W').rect(10, 41, 15, 42, 'W').outline();
    roll2.shade('W', 'S').px('N', [7, 39], [8, 39], [7, 40], [8, 40]);
    // the culprit
    const baby = tot(32, 34).px('D', [40, 36], [40, 37], [39, 39], [39, 41]);
    return s.draw(trunk).draw(crown).draw(tp).draw(roll).draw(roll2).draw(baby);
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
    s.rect(15, 0, 15, 4, 'W');
    const legs = part();
    for (const [a, b, c] of [[[10, 8], [6, 3], [2, 5]], [[10, 10], [4, 8], [1, 12]], [[10, 13], [4, 14], [1, 19]], [[11, 15], [7, 19], [7, 21]]]) {
      legs.line(...a, ...b, 'K').line(...b, ...c, 'K');
    }
    legs.mirror(16);
    const sp = part().circ(16, 11, 6.5, 'P').outline();
    sp.shade('P', 'V', { depth: 2 }).circ(13, 10, 2.6, 'W').circ(19, 10, 2.6, 'W').rect(12, 11, 13, 12, 'K').rect(19, 11, 20, 12, 'K');
    sp.px('K', [13, 15], [14, 16], [15, 16], [16, 16], [17, 16], [18, 16], [19, 15]).px('W', [14, 17], [18, 17]).px('M', [12, 6], [13, 5], [11, 7]).px('G', [16, 6], [20, 6], [22, 13], [10, 14]);
    return s.draw(win).draw(mat).draw(bed).draw(pillow).draw(head).draw(rug).draw(bubble).draw(legs.shift(-1, 0)).draw(sp.shift(-1, 0));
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
      l.circ(5.5, 23.5, 2.3, 'W').rect(5, 23, 6, 24, 'R');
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
    const fridge = part().rrect(3, 3, 31, 38, 3, 'C').rect(5, 39, 8, 39, 'K').rect(26, 39, 29, 39, 'K').outline();
    fridge.rect(3, 18, 31, 18, 'K').edge('C', 'B', 'br', { against: 'K', depth: 2 });
    fridge.px('W', [5, 5], [6, 4], [7, 4], [5, 6], [5, 7], [5, 20], [5, 21], [6, 20]);
    const handles = part().rect(27, 7, 28, 14, 'S').rect(27, 22, 28, 30, 'S').outline();
    handles.px('W', [27, 7], [27, 8], [27, 9], [27, 22], [27, 23], [27, 24]);
    // a googly eye: white disc, black pupil that has slid off to one side
    const eye = (l, x, y, r, dx, dy) => {
      const e = part().circ(x, y, r, 'W').outline(), px = x + dx * r * 0.32, py = y + dy * r * 0.32;
      if (r < 2.2) e.px('K', [Math.round(px), Math.round(py)]);
      else if (r < 3.5) e.rect(Math.round(px - 0.5), Math.round(py - 0.5), Math.round(px - 0.5) + 1, Math.round(py - 0.5) + 1, 'K');
      else e.circ(px, py, r * 0.5, 'K').px('W', [Math.round(px - 1), Math.round(py - 1)]);
      return l.draw(e);
    };
    const eyes = part();
    eye(eyes, 10.5, 10.5, 4, 0.9, 0.6); eye(eyes, 20.5, 10.5, 4, -0.9, 0.6);
    for (const [x, y, r, dx, dy] of [[9.5, 24.5, 2.6, 0.9, -0.9], [16.5, 23.5, 2, 0, 1], [22.5, 27.5, 2.6, -1, 0.3], [14.5, 30.5, 2.6, 0.9, 0.9], [21.5, 34.5, 2.6, 0.3, -1], [8.5, 33.5, 2, 1, 0]]) eye(eyes, x, y, r, dx, dy);
    // and one more going on
    const baby = tot(34, 30);
    baby.rect(33, 27, 34, 32, 'G').px('K', [32, 27], [32, 28], [32, 29], [32, 30], [32, 31], [32, 32], [33, 33], [35, 27], [35, 28], [35, 29]).px('D', [42, 32], [42, 33], [41, 35], [41, 37], [41, 38], [33, 32]);
    eye(baby, 33.5, 24.5, 2, 0.8, 0.6);
    return s.draw(fridge).draw(handles).draw(eyes).draw(baby);
  }],

  ['cone on the statue', () => {
    const s = scene(S, S, 'P');
    s.cloud(6, 10, 12, 'M').cloud(38, 21, 11, 'M').px('W', [36, 4], [40, 9], [3, 20], [31, 2], [9, 28]);
    for (const x of [2, 9, 34, 41]) s.circ(x, 35, 5, 'D');
    s.band(36, 43, 'D').band(40, 43, 'G').px('G', [2, 33], [3, 32], [9, 32], [35, 32], [40, 33], [41, 32]);
    const plinth = part().rect(11, 35, 32, 42, 'S').rect(9, 34, 34, 36, 'S').rect(9, 41, 34, 43, 'S').outline();
    plinth.shade('S', 'V', { depth: 2 }).rect(10, 34, 30, 34, 'W').rect(16, 38, 27, 39, 'Y').px('O', [27, 38], [27, 39], [26, 39], [25, 39], [24, 39]);
    // a very important frog, in stone
    const bust = part().where((x, y) => y <= 34 && ((x - 21.5) / 12.5) ** 2 + ((y - 34) / 6) ** 2 <= 1, 'S');
    bust.ell(21.5, 24.5, 11, 6.5, 'S').circ(15, 18.5, 4, 'S').circ(28, 18.5, 4, 'S').outline();
    bust.edge('S', 'V', 'br', { against: 'K', depth: 2 });
    bust.rows(12, 18, ['VVV...', 'WWWVVV', 'WWKKWW', '.WWWW.']).mirror(21.5);
    bust.rect(14, 27, 29, 27, 'K').px('K', [13, 28], [30, 28]).px('V', [20, 24], [23, 24], [14, 28], [29, 28]).px('W', [11, 23], [11, 24], [12, 22]);
    bust.px('V', [21, 31], [22, 31], [20, 32], [23, 32], [19, 33], [24, 33], [21, 33], [22, 33]).px('W', [10, 32], [11, 31], [12, 30]);
    // the cone
    const bx = 21.5, by = 14, tilt = 8, P = (u, v) => turn([[bx + u, by + v]], bx, by, tilt)[0];
    const cone = part().poly([P(-6, 0), P(6, 0), P(1.5, -12.5), P(-1.5, -12.5)], 'O');
    cone.where((x, y) => { if (cone.get(x, y) !== 'O') return false; const d = by - turn([[x, y]], bx, by, -tilt)[0][1]; return d >= 4 && d < 8; }, 'W');
    cone.poly([P(-8.5, 0), P(8.5, 0), P(8.5, 1.8), P(-8.5, 1.8)], 'O').outline();
    cone.edge('O', 'R', 'br', { against: 'K' }).edge('W', 'S', 'r', { against: 'K' });
    cone.px('Y', ...[P(-4, -1.5), P(-3.6, -2.5), P(-3.2, -3.5), P(-1, -10), P(-0.8, -11), P(-7.5, 0.5), P(-6.5, 0.5)].map((q) => q.map(Math.round)));
    const bird = part().ell(35.5, 26, 2.8, 2.2, 'B').circ(37.5, 23.5, 1.6, 'B').px('B', [32, 27], [33, 27]).outline();
    bird.px('V', [34, 26], [35, 27], [36, 27], [35, 26]).px('K', [38, 23]).px('O', [40, 24], [35, 29], [37, 29]);
    return s.draw(plinth).draw(bust).draw(cone).draw(bird);
  }],

  ['scribbled portrait', () => {
    const s = scene(S, S, 'U');
    for (let y = 3, r = 0; y < 40; y += 6, r++) for (let x = 2 + (r % 2) * 3; x < S; x += 6) s.twinkle(x, y, 'R');
    s.band(40, 43, 'N').band(40, 40, 'A');
    const frame = part().rrect(2, 1, 41, 36, 2, 'Y').outline();
    frame.edge('Y', 'O', 'br', { against: 'K', depth: 2 });
    for (const [x, y] of [[4, 3], [39, 3], [4, 34], [39, 34]]) frame.circ(x, y, 1.5, 'Y').px('O', [x, y]);
    frame.px('W', [7, 2], [8, 2], [9, 2], [3, 6], [3, 7], [3, 8]).rect(6, 4, 37, 4, 'O').rect(5, 5, 5, 33, 'O').rect(6, 33, 38, 33, 'W').rect(38, 5, 38, 32, 'W');
    // the sitter, who would not be amused
    const pic = part().rect(7, 6, 36, 31, 'V').outline();
    pic.where((x, y) => pic.get(x, y) === 'V' && ((x - 21.5) / 13) ** 2 + ((y - 17) / 11.5) ** 2 <= 1, 'B');
    const suit = part().poly([[9, 31], [13, 26], [30, 26], [34, 31]], 'V').outline();
    suit.where((x, y) => y > 31, '.').poly([[18, 26], [25, 26], [21.5, 31]], 'W').rect(21, 27, 22, 31, 'Y').px('K', [17, 27], [18, 28], [19, 29], [20, 30], [26, 27], [25, 28], [24, 29], [23, 30]);
    const head = part().ell(21.5, 19.5, 10, 6.5, 'G').circ(15.5, 12.5, 3.8, 'G').circ(27.5, 12.5, 3.8, 'G').outline();
    head.edge('G', 'D', 'br', { against: 'K' }).circ(15.5, 12.5, 2.4, 'W').circ(27.5, 12.5, 2.4, 'W').rect(13, 11, 18, 11, 'K').rect(25, 11, 30, 11, 'K').rect(13, 10, 18, 10, 'G').rect(25, 10, 30, 10, 'G').rect(15, 12, 16, 13, 'K').rect(27, 12, 28, 13, 'K');
    head.rect(16, 24, 27, 24, 'K').px('K', [15, 25], [28, 25]).px('D', [20, 17], [23, 17]);
    // the improvements
    const pen = part();
    pen.arc(15.5, 12.5, 5, 5, -60, 280, 'R').arc(27.5, 13, 5.4, 4.6, -100, 250, 'R').px('R', [21, 12], [22, 13], [10, 11], [9, 10], [8, 10], [8, 9], [33, 12], [34, 11], [35, 11], [18, 7], [19, 7], [29, 8], [30, 7]);
    pen.curve([21, 19], [17, 23], [12, 19], 'R', 2).curve([22, 19], [26, 23], [32, 19], 'R', 2).px('R', [11, 18], [10, 17], [10, 16], [11, 15], [33, 18], [34, 17], [34, 16], [33, 15], [32, 15]);
    const marker = part().rect(24, 37, 34, 39, 'R').rect(35, 38, 36, 38, 'W').rect(13, 37, 17, 39, 'K').outline();
    marker.rect(25, 37, 30, 37, 'W').rect(24, 39, 34, 39, 'U').px('S', [14, 37], [15, 37], [16, 37], [13, 38], [14, 38]);
    return s.draw(frame).draw(pic).draw(suit).draw(head).draw(pen).draw(marker);
  }],

  ['balloon wardrobe', () => {
    const s = scene(S, S, 'W');
    for (let x = 1; x < S; x += 6) s.rect(x, 0, x + 1, 39, 'C');
    s.band(40, 43, 'O').band(40, 40, 'N');
    const robe = part().rect(10, 6, 33, 39, 'N').rect(8, 3, 35, 5, 'A').rect(9, 38, 34, 40, 'N').outline();
    robe.rect(12, 8, 31, 36, 'V').rect(12, 8, 31, 8, 'K').shade('N', 'K').px('W', [9, 3], [10, 3], [11, 3]).rect(9, 5, 34, 5, 'N');
    const doors = part().poly([[10, 7], [2, 10], [2, 40], [10, 38]], 'A').poly([[33, 7], [41, 10], [41, 40], [33, 38]], 'A').outline();
    doors.shade('A', 'N');
    for (const x of [4, 35]) for (const [y0, y1] of [[14, 22], [26, 35]]) doors.rect(x, y0, x + 4, y0, 'N').rect(x, y0, x, y1, 'N').rect(x, y1, x + 4, y1, 'N').rect(x + 4, y0, x + 4, y1, 'N');
    const lo = { R: 'R', Y: 'O', G: 'D', B: 'V', P: 'V', M: 'R' };
    const bal = part();
    const balloon = (x, y, r, c) => {
      const b = part().circ(x, y, r, c).px(c, [Math.round(x), Math.round(y + r + 0.6)]).outline();
      b.edge(c, lo[c], 'br', { against: 'K' }).px('W', [Math.round(x - r * 0.5), Math.round(y - r * 0.5)], [Math.round(x - r * 0.5) + 1, Math.round(y - r * 0.5) - 1]);
      bal.draw(b);
    };
    for (const [x, y, r, c] of [[14, 22.5, 4, 'P'], [29.5, 23.5, 4, 'M'], [21.5, 33.5, 3.8, 'B'], [17, 14.5, 4.5, 'R'], [26.5, 16, 4.5, 'B'], [15.5, 31, 4.3, 'G'], [27.5, 30.5, 4.5, 'P'], [21.5, 23.5, 5, 'Y'],
      [23, 4.5, 4.6, 'M'], [33.5, 2.5, 3.5, 'Y'], [6, 34, 3.6, 'R'], [38, 20, 3.8, 'G'], [12.5, 39.5, 3.3, 'B'], [36, 39.5, 3.3, 'M']]) balloon(x, y, r, c);
    return s.draw(robe).draw(doors).draw(bal);
  }],

  ['stink bomb', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'U').band(38, 38, 'K');
    // the cloud, very pleased with itself
    const cloud = part();
    for (const [x, y, r] of [[10.5, 24.5, 2], [13, 21.5, 2.8], [17, 18.5, 3.6], [23, 12, 7.5], [14, 11, 5.5], [32, 11, 6.5], [37.5, 16, 4], [27, 17.5, 4], [20, 5.5, 4.5], [29, 4.5, 4.5], [36.5, 7, 3.6], [9, 14.5, 3.2]]) cloud.circ(x, y, r, 'G');
    cloud.outline();
    cloud.edge('G', 'D', 'br', { against: 'K', depth: 2 });
    cloud.arc(14, 11, 3.8, 3.8, 190, 260, 'Y').arc(20, 5.5, 3, 3, 200, 270, 'Y').arc(32, 11, 4.4, 4.4, 20, 90, 'D').arc(17, 18.5, 2.2, 2.2, 20, 110, 'D').px('Y', [28, 1], [29, 1], [8, 13], [12, 20]);
    cloud.rect(20, 9, 21, 11, 'K').rect(27, 9, 28, 11, 'K').px('W', [20, 9], [27, 9]).px('K', [19, 14], [20, 15], [21, 16], [22, 16], [23, 16], [24, 16], [25, 16], [26, 16], [27, 16], [28, 15], [29, 14]).px('D', [17, 13], [18, 13], [30, 13], [31, 13]);
    // flies have come to see
    s.rows(1, 4, ['W.W', 'KKK', '.K.']).rows(2, 20, ['W.W', 'KKK', '.K.']).px('K', [5, 6], [7, 5], [5, 23], [7, 24], [4, 25]);
    const puffs = part().circ(40.5, 24, 1.6, 'G').circ(4, 12, 1.4, 'G').circ(22, 23.5, 1.4, 'G').outline();
    // the bottle and its cork
    const bottle = part().rrect(5, 30, 14, 39, 2, 'C').rect(8, 27, 11, 30, 'C').rect(7, 26, 12, 27, 'C').outline();
    bottle.where((x, y) => bottle.get(x, y) === 'C' && y >= 33, 'G').shade('G', 'D').px('W', [6, 31], [6, 32], [8, 28], [8, 29]).rect(7, 34, 12, 37, 'W').px('K', [8, 35], [11, 35], [9, 36], [10, 36]);
    const cork = part().rect(18, 37, 20, 39, 'N').outline();
    cork.px('A', [18, 37], [19, 37]);
    // the peg, for somebody's nose
    const qc = [31.5, 33.5], Q = (u, v) => turn([[qc[0] + u, qc[1] + v]], qc[0], qc[1], 80)[0];
    const peg = part();
    for (const k of [-1, 1]) { capsule(peg, ...Q(k * 3.6, -7), ...Q(k * 1.5, -2), 1.3, 'A'); capsule(peg, ...Q(k * 1.5, -2), ...Q(k * 1.2, 7.5), 1.3, 'A'); }
    peg.outline();
    peg.shade('A', 'N').line(...Q(0, -1), ...Q(0, 8), 'K').line(...Q(-3.4, -2.6), ...Q(3.4, -2.6), 'S', 2).px('K', Q(-0.5, 4).map(Math.round), Q(0.5, 4).map(Math.round));
    return s.draw(cloud).draw(puffs).draw(bottle).draw(cork).draw(peg);
  }],

  ['broom ghost', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 2, y0: 2 });
    // the window, and the night outside
    const win = part().rect(6, 4, 37, 35, 'W').outline();
    win.rect(8, 6, 35, 33, 'V').shade('W', 'S');
    win.px('W', [11, 9], [31, 8], [33, 19], [10, 21], [28, 25], [12, 29]).px('C', [14, 14], [30, 14], [32, 28], [9, 26]);
    win.circ(31, 11, 2.6, 'Y').circ(32.2, 10, 2.2, 'V');
    win.where((x, y) => win.get(x, y) === 'V' && y >= 29 + Math.round(Math.sin(x * 0.7) * 1.2), 'B');
    // a sheet over a broom, with the bristles for hair
    const ghost = part().ell(21, 14, 7, 6, 'W').poly([[14, 14], [28, 14], [31, 27], [11, 27]], 'W');
    for (let x = 12; x <= 30; x += 4) ghost.circ(x + 0.5, 27.5, 1.7, 'W');
    ghost.outline();
    ghost.edge('W', 'S', 'br', { against: 'K', depth: 2 }).line(17, 20, 15, 26, 'S').line(25, 20, 26, 26, 'S').line(21, 23, 21, 27, 'S');
    ghost.where((x, y) => (ghost.get(x, y) === 'W' || ghost.get(x, y) === 'S') && y === 25 - Math.round(Math.abs(x - 21) * 0.08), 'C');
    ghost.ell(18, 13.5, 1.6, 2.3, 'K').ell(24, 13.5, 1.6, 2.3, 'K').ell(21, 19.5, 1.7, 2.2, 'K').px('W', [17, 12], [23, 12]);
    const hair = part().rows(15, 2, ['Y...Y..Y....', 'Y.Y.YY.Y.Y.Y', 'YYYYOYYYOYYY', '.YOYOYOYOYO.', '.YOYYOYOYYO.', '..YOYOYOYY..']).outline();
    const stick = part().rect(20, 28, 21, 33, 'N').outline();
    stick.rect(19, 32, 22, 33, 'G').px('K', [18, 32], [18, 33], [23, 32], [23, 33], [19, 31], [22, 31]).px('D', [22, 33], [21, 33]);
    // glass, sill and curtains
    const glass = part().line(27, 6, 21, 12, 'C').line(35, 9, 30, 14, 'C').line(13, 24, 8, 29, 'C');
    const sill = part().rect(4, 36, 39, 38, 'W').outline();
    sill.shade('W', 'S');
    const drape = (x0, x1, dir) => {
      const l = part();
      for (let y = 3; y <= 40; y++) { const w = Math.round(Math.sin(y * 0.45) * 0.8); if (dir > 0) l.rect(x0, y, x1 + w, y, 'R'); else l.rect(x0 + w, y, x1, y, 'R'); }
      l.outline();
      for (let x = x0 + 2; x < x1; x += 3) l.rect(x, 4, x, 39, 'U');
      return l;
    };
    const rod = part().rect(1, 1, 42, 2, 'Y').outline();
    rod.rect(1, 2, 42, 2, 'O');
    return s.draw(win).draw(ghost).draw(hair).draw(stick).draw(glass).draw(sill).draw(drape(0, 5, 1)).draw(drape(38, 43, -1)).draw(rod);
  }],

  ['ping-pong avalanche', () => {
    const s = scene(S, S, 'C');
    for (let i = 5; i < S; i += 8) s.rect(i, 0, i, 39, 'W').rect(0, i, S - 1, i, 'W');
    s.band(40, 43, 'V');
    const cup = part().rect(10, 2, 31, 40, 'P').rect(8, 0, 33, 2, 'P').outline();
    cup.edge('P', 'V', 'br', { against: 'K', depth: 2 }).rect(12, 4, 29, 38, 'V').rect(12, 14, 29, 14, 'P').rect(12, 25, 29, 25, 'P').rect(12, 15, 29, 15, 'K').rect(12, 26, 29, 26, 'K').px('M', [9, 0], [10, 0], [11, 0], [10, 3], [10, 4], [10, 5]);
    const door = part().poly([[9, 3], [1, 6], [1, 43], [9, 40]], 'P').outline();
    door.edge('P', 'V', 'b', { against: 'K' }).rect(3, 11, 7, 11, 'V').rect(3, 11, 3, 22, 'V').rect(3, 22, 7, 22, 'M').rect(7, 11, 7, 22, 'M').rect(3, 26, 7, 26, 'V').rect(3, 26, 3, 37, 'V').rect(3, 37, 7, 37, 'M').rect(7, 26, 7, 37, 'M');
    // one ball: 4 across, white or orange
    const balls = part();
    const ball = (x, y, c = 'W') => {
      const b = part().circ(x + 1.5, y + 1.5, 2, c).outline();
      b.px(c === 'W' ? 'S' : 'R', [x + 3, y + 2], [x + 2, y + 3]);
      if (c === 'O') b.px('Y', [x + 1, y + 1]);
      balls.draw(b);
    };
    const O = 'O';
    // still on the shelves
    for (const [x, y, c] of [[13, 5], [18, 5, O], [23, 5], [15, 9], [20, 9], [25, 9, O], [13, 16, O], [18, 16], [23, 16], [16, 20], [21, 20, O], [25, 21]]) ball(x, y, c);
    // on the way out
    for (const [x, y, c] of [[14, 27], [19, 28, O], [24, 27], [28, 23], [33, 20, O], [30, 29], [36, 26], [39, 14], [35, 31, O], [40, 30], [16, 31], [21, 32], [26, 32, O], [31, 34], [12, 34, O],
      [37, 35], [41, 36, O], [9, 37], [14, 37], [19, 36, O], [24, 36], [29, 38], [34, 38, O], [39, 39], [4, 39, O], [-1, 40], [11, 41], [16, 40, O], [21, 40], [26, 41], [31, 41, O], [36, 41], [41, 41], [6, 42]]) ball(x, y, c);
    s.arc(39, 22, 5, 9, 200, 250, 'W').arc(31, 22, 4, 5, 250, 320, 'W');
    return s.draw(cup).draw(door).draw(balls);
  }],

  ['frog graffiti', () => {
    const s = scene(S, S, 'V');
    for (let y = 3, r = 0; y < 38; y += 5, r++) { s.rect(0, y, S - 1, y, 'B'); for (let x = 4 + (r % 2) * 5; x < S; x += 10) s.rect(x, y - 4, x, y - 1, 'B'); }
    s.band(38, 43, 'S').band(38, 38, 'K').px('V', [6, 41], [7, 41], [8, 42], [26, 40], [27, 41]);
    // the masterpiece
    const f = part().ell(16.5, 21, 12.5, 8.5, 'G').circ(10, 11.5, 5, 'G').circ(23, 11.5, 5, 'G');
    for (const [x, y0, y1] of [[8, 26, 32], [15, 28, 35], [22, 28, 31], [26, 24, 29]]) f.rect(x, y0, x + 1, y1, 'G').circ(x + 0.5, y1, 1.3, 'G');
    f.edge('G', 'D', 'br', { against: '.', depth: 1 }).edge('G', 'Y', 'tl', { against: '.' });
    f.circ(10, 11.5, 3.4, 'W').circ(23, 11.5, 3.4, 'W').rect(11, 11, 12, 13, 'K').rect(24, 11, 25, 13, 'K');
    const top = (x) => 21 + 1.5 * (1 - ((x - 16.5) / 9) ** 2), bot = (x) => 21 + 6 * (1 - ((x - 16.5) / 9) ** 2);
    f.where((x, y) => Math.abs(x - 16.5) <= 9 && y >= top(x) && y <= bot(x), 'K').ell(17.5, 26.5, 3, 2.4, 'M').px('R', [17, 25], [17, 26], [18, 27]).px('K', [6, 20], [27, 20], [14, 18], [19, 18]);
    s.draw(f);
    for (const [x, y] of [[2, 15], [3, 22], [30, 17], [31, 9], [29, 26], [1, 28], [16, 4], [5, 7], [28, 31], [12, 33], [4, 33]]) s.px('G', [x, y]);
    s.rows(14, 0, ['Y.Y.Y', 'YYYYY', 'YYYYY']);
    // the can, and the lid it came with
    const can = part().rect(33, 21, 41, 38, 'W').ell(37, 20.5, 4.5, 2.6, 'S').rect(36, 16, 38, 17, 'S').rect(35, 13, 38, 15, 'R').outline();
    can.rect(33, 24, 41, 33, 'G').edge('W', 'S', 'r', { against: 'K', depth: 2 }).edge('G', 'D', 'r', { against: 'K', depth: 2 }).star(36.5, 28.5, 2.6, 'Y').px('W', [34, 25], [34, 26], [34, 27], [35, 19], [36, 19], [34, 35], [34, 36]).px('K', [35, 14]).px('V', [40, 20], [40, 21], [39, 22]);
    s.px('G', [33, 14], [31, 13], [32, 15], [30, 15], [29, 13], [31, 16], [28, 15]);
    const lid = part().rect(24, 39, 29, 41, 'G').outline();
    lid.px('D', [29, 40], [29, 41], [28, 41]).px('Y', [24, 39], [25, 39]);
    return s.draw(can).draw(lid);
  }],

  ['squirting flower', () => {
    const s = scene(S, S, 'P');
    for (let x = 4; x < S; x += 6) s.rect(x, 0, x, 43, 'V');
    // shirt, bow tie and lapel
    s.poly([[0, 0], [12, 0], [0, 22]], 'W').px('S', [2, 8], [2, 9], [2, 14], [2, 15], [1, 19]);
    const lapel = part().poly([[12, 0], [25, 0], [27, 5], [22, 9], [25, 12], [8, 43], [0, 43], [0, 22]], 'V').outline();
    lapel.edge('V', 'B', 'l', { against: 'K' }).line(21, 9, 15, 9, 'B').px('B', [13, 1], [14, 1], [15, 1]);
    const tie = part().poly([[0, 1], [2, 2], [9, 0], [9, 8], [2, 5], [0, 6]], 'R').outline();
    tie.shade('R', 'U').rect(2, 2, 2, 5, 'K');
    const pocket = part().poly([[30, 34], [32, 28], [34, 32], [37, 27], [39, 32], [40, 34]], 'W').outline();
    pocket.shade('W', 'S').rect(28, 34, 42, 35, 'V').rect(28, 33, 42, 33, 'K').rect(28, 36, 42, 36, 'K').px('K', [27, 34], [27, 35], [43, 34], [43, 35]);
    // the flower
    const cx = 15.5, cy = 25.5, fl = part();
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.2; rell(fl, cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 4.6, 2.9, (a * 180) / Math.PI, 'W'); }
    fl.outline();
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + 0.2 + Math.PI / 8; fl.line(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, cx + Math.cos(a) * 6.6, cy + Math.sin(a) * 6.6, 'S'); }
    fl.edge('W', 'S', 'br', { against: 'K' });
    const eye = part().circ(cx, cy, 3.6, 'Y').outline();
    eye.shade('Y', 'O').px('W', [14, 23], [13, 24]).rect(15, 25, 16, 26, 'K');
    const stem = part().rect(13, 36, 14, 42, 'G').ell(17.5, 40, 2.6, 1.5, 'G').outline();
    stem.px('D', [14, 37], [14, 38], [14, 40], [14, 41], [18, 41], [19, 40]);
    // the jet
    const jet = part(), pts = [];
    for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push([16.5 + 24 * t, 24.5 - 25 * t + 5 * t * t]); }
    pts.forEach(([x, y], i) => jet.dab(x, y, 'C', 1.6 + 2.8 * (i / 60)));
    jet.circ(41, 12, 1.3, 'C').circ(31, 3, 1.2, 'C').circ(42, 18.5, 0.8, 'C').px('C', [26, 7], [26, 8], [37, 16], [37, 17]).outline();
    pts.forEach(([x, y], i) => { if (i > 8 && i % 3 === 0) jet.px('W', [Math.round(x - 0.8 - i / 40), Math.round(y - 0.8)]); });
    jet.edge('C', 'B', 'br', { against: 'K' }).px('W', [40, 11], [30, 2]);
    return s.draw(lapel).draw(tie).draw(pocket).draw(stem).draw(fl).draw(eye).draw(jet);
  }],

  ['ding dong dash', () => {
    const s = scene(S, S, 'B');
    for (let y = 3; y < 24; y += 5) s.rect(0, y, S - 1, y, 'V');
    s.band(24, 27, 'S').band(24, 24, 'W').band(27, 27, 'K').band(28, 43, 'G');
    s.poly([[20, 28], [43, 28], [43, 31], [27, 43], [0, 43], [0, 36]], 'A').px('D', [2, 30], [3, 29], [8, 32], [9, 31], [38, 39], [39, 38], [41, 42], [35, 42], [14, 29]);
    // the front door
    const door = part().rect(2, 0, 22, 23, 'W').rect(4, 0, 20, 23, 'R').outline();
    door.rect(3, 0, 3, 23, 'K').rect(21, 0, 21, 23, 'K').edge('R', 'U', 'r', { against: 'K', depth: 2 }).shade('W', 'S');
    for (const [x0, y0, x1, y1] of [[6, 1, 10, 7], [14, 1, 18, 7], [6, 14, 10, 21], [14, 14, 18, 21]]) door.rect(x0, y0, x1, y0, 'U').rect(x0, y0, x0, y1, 'U').rect(x0, y1, x1, y1, 'M').rect(x1, y0, x1, y1, 'M');
    door.rect(8, 10, 16, 11, 'Y').px('O', [16, 11], [15, 11], [14, 11], [8, 11]).px('K', [7, 10], [7, 11], [17, 10], [17, 11]).rect(8, 9, 16, 9, 'K').rect(8, 12, 16, 12, 'K').circ(18.5, 12.5, 1.2, 'Y');
    // the bell, still ringing
    const bell = part().rrect(28, 3, 38, 17, 2, 'Y').outline();
    bell.edge('Y', 'O', 'br', { against: 'K', depth: 2 }).circ(33, 10, 3.2, 'K').circ(33, 10, 2.2, 'W').px('S', [34, 11], [33, 11], [34, 10], [35, 10], [33, 12]).px('W', [29, 4], [30, 4], [29, 5]).px('K', [33, 5], [33, 15]);
    s.arc(33, 10, 8.5, 8.5, -32, 32, 'W').arc(33, 10, 8.5, 8.5, 148, 212, 'W').arc(33, 10, 10.5, 10.5, -20, 20, 'W').px('W', [33, 0], [33, 1], [33, 20], [33, 21]);
    // somebody stood here, and then did not
    const print = (x, y, deg, r) => {
      const a = (deg * Math.PI) / 180;
      s.dab(x, y, 'N', r > 3.4 ? 2 : 1);
      for (const d of [-38, 0, 38]) {
        const b = a + (d * Math.PI) / 180, k = r + (d === 0 ? 0.8 : 0), ex = x + Math.cos(b) * k, ey = y + Math.sin(b) * k;
        s.line(x, y, ex, ey, 'N').dab(ex, ey, 'N', r > 3.4 ? 2 : 1);
      }
    };
    print(30, 26, -90, 2.2); print(36, 26, -90, 2.2);
    const ux = -0.931, uy = 0.366;
    [3, 3.4, 3.8, 4.2, 4.6].forEach((r, k) => { const side = k % 2 ? 1 : -1; print(Math.round(36 + ux * 7.6 * k - uy * 2.4 * side), Math.round(31 + uy * 7.6 * k + ux * 2.4 * side), 159, r); });
    s.px('N', [40, 30], [25, 37], [12, 41]);
    return s.draw(door).draw(bell);
  }],
];
