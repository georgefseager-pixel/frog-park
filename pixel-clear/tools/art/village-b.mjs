// Froggy Village, part two: village life. 44 x 44. A sunny storybook town of
// frogs: jobs to choose, fields to bring in, a pond to play in, and at the end
// the yellow frog who greets you, outside a mushroom house.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// The top half of an ellipse, sitting on row `by`.
const dome = (l, cx, by, rx, ry, c) => l.where((x, y) => y <= by && ((x - cx) / rx) ** 2 + ((y - by) / ry) ** 2 <= 1, c);

// Stamps a little bitmap; letters found in `map` are swapped for palette colours.
const stamp = (l, x, y, lines, map = {}) => {
  lines.forEach((ln, dy) => [...ln].forEach((ch, dx) => { if (ch !== '.' && ch !== ' ') l.set(x + dx, y + dy, map[ch] || ch); }));
  return l;
};

// A yellow hard hat: a dome with a raised rib over the top and a brim that
// peaks to the right. (cx, by) is the middle of the dome's bottom row.
const hardHat = (cx, by, rx, ry, bl = 2, br = 3) => {
  const h = dome(part(), cx, by, rx, ry, 'Y');
  const r0 = Math.ceil(cx - 2), r1 = Math.floor(cx + 2), top = Math.ceil(by - ry);
  h.rect(r0, top - 1, r1, by, 'Y');
  h.rrect(Math.ceil(cx - rx - bl), by + 1, Math.floor(cx + rx + br), by + 2, 1, 'Y');
  h.outline();
  h.edge('Y', 'O', 'br', { against: 'K' });
  h.rect(r0 - 1, top + 2, r0 - 1, by - 1, 'O').rect(r1 + 1, top + 2, r1 + 1, by - 1, 'O');
  h.rect(Math.ceil(cx - rx) + 1, by, Math.floor(cx + rx) - 1, by, 'O');
  h.glint(Math.round(cx - rx * 0.62), Math.round(by - ry * 0.5)).px('W', [r0, top], [r0, top + 1]);
  return h;
};

// A tin of paint, seen from the side, with its colour slopping over the rim.
const tin = (x0, y0, x1, y1, c, handle = true) => {
  const t = part().rect(x0, y0, x1, y1, 'S').rect(x0, y0 + 3, x1, y1 - 2, c).outline();
  t.rect(x0, y0, x1, y0, c).px(c, [x0 + 2, y0 + 1], [x0 + 2, y0 + 2], [x1 - 2, y0 + 1], [x1 - 1, y0 + 1]);
  t.rect(x0 + 1, y0 + 3, x0 + 1, y1 - 2, 'W').px('W', [x0, y0 + 1], [x0, y1]);
  if (handle) t.arc((x0 + x1) / 2, y0 - 1, (x1 - x0) / 2, 4, 180, 360, 'K');
  return t;
};

// A little village frog, standing and facing us: 11 wide and 13 tall, with its
// feet on row `by`. arms: 'up' (cheering) or 'down'.
const frog = (cx, by, c, lo, { arms = 'down', belly = 'W', blush = 'M' } = {}) => {
  const f = part().ell(cx, by - 5, 5.2, 5, c).circ(cx - 3, by - 10, 2.1, c).circ(cx + 3, by - 10, 2.1, c);
  f.rect(cx - 5, by, cx - 2, by, c).rect(cx + 2, by, cx + 5, by, c);
  const up = () => { if (arms === 'up') { capsule(f, cx - 5, by - 6, cx - 8, by - 11, 0.9, c); capsule(f, cx + 5, by - 6, cx + 8, by - 11, 0.9, c); } };
  up();
  f.outline();
  f.ell(cx, by - 3, 3.2, 2.8, belly).edge(c, lo, 'br', { against: 'K' });
  up();
  f.rect(cx - 4, by - 11, cx - 3, by - 10, 'W').px('K', [cx - 3, by - 10]).rect(cx + 3, by - 11, cx + 4, by - 10, 'W').px('K', [cx + 3, by - 10]);
  f.px('K', [cx - 2, by - 7], [cx - 1, by - 6], [cx, by - 6], [cx + 1, by - 6], [cx + 2, by - 7]);
  if (blush) f.px(blush, [cx - 4, by - 7], [cx + 4, by - 7]);
  return f;
};

// Just a frog's face, 7 by 6, for a cab window.
const frogHead = (l, x, y, c) => stamp(l, x, y, ['.cc.cc.', 'cKWcWKc', 'ccccccc', 'cKcccKc', 'ccKKKcc', '.ccccc.'], { c });

// A wooden cartwheel with eight spokes.
const cartWheel = (cx, cy, r) => {
  const w = part().circ(cx, cy, r, 'N').outline();
  w.circ(cx, cy, r - 1.4, 'A');
  for (const a of [0, 45, 90, 135]) {
    const co = Math.cos((a * Math.PI) / 180) * (r - 1), si = Math.sin((a * Math.PI) / 180) * (r - 1);
    w.line(cx - co, cy - si, cx + co, cy + si, 'N');
  }
  return w.circ(cx, cy, 1.2, 'K');
};

// Points along a smooth curve through the given points (Catmull-Rom).
const spline = (pts, steps = 12) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, g = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
      out.push([g(p0[0], p1[0], p2[0], p3[0]), g(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
};

export const pictures = [
  ['toolbox and hard hat', () => {
    const s = scene(S, S, 'B').dots('V', 6, 6, { x0: 3, y0: 3, y1: 31 });
    s.band(34, 43, 'A').band(41, 43, 'N');
    s.rect(27, 38, 42, 38, 'N').rect(2, 40, 27, 40, 'N').px('N', [33, 40], [34, 40], [35, 40], [40, 36], [41, 36]);
    const hammer = part().rect(14, 9, 16, 23, 'N').rect(10, 4, 18, 8, 'S').rect(19, 3, 21, 9, 'S').px('.', [10, 4], [10, 8], [11, 8]).outline();
    hammer.shade('S').rect(14, 10, 14, 23, 'A').px('W', [11, 5], [12, 5], [19, 4]);
    const spanner = part().rect(27, 9, 29, 23, 'S').circ(28, 7, 3.6, 'S').rect(27, 2, 29, 6, '.').outline();
    spanner.shade('S').rect(27, 11, 27, 23, 'W');
    const driver = part().rrect(35, 5, 39, 14, 2, 'G').rect(37, 15, 37, 23, 'S').outline();
    driver.shade('G').rect(36, 7, 36, 12, 'D').px('Y', [35, 7], [35, 8]);
    const box = part().rrect(10, 21, 41, 36, 2, 'R');
    box.swap('R', 'S', (x, y) => y <= 22).outline();
    box.shade('R', 'U', { depth: 2 }).rect(11, 30, 40, 30, 'U').rect(12, 24, 21, 24, 'M').px('W', [12, 21], [13, 21], [14, 21], [39, 34], [12, 34]);
    for (const x of [15, 32]) box.rows(x, 22, ['KKKKK', 'KSSSK', 'KSWSK', 'KSSSK', 'KSSSK', 'KKSKK', '.KKK.']);
    box.rows(22, 24, ['KKKKKKKK', 'KWWWWWWK', 'KWSSSSWK', 'KWWWWWWK', 'KKKKKKKK']);
    return s.draw(hammer).draw(spanner).draw(driver).draw(box).draw(hardHat(12.5, 35, 9.5, 8.5));
  }],

  ['job hats on pegs', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 3, y0: 7 });
    for (const y of [0, 21]) {
      s.band(y, y, 'A').band(y + 1, y + 1, 'N').band(y + 2, y + 2, 'K');
      for (const x of [10, 32]) s.rect(x, y, x + 3, y + 4, 'K').rect(x + 1, y + 1, x + 2, y + 3, 'N').px('A', [x + 1, y + 1]);
    }
    const hard = hardHat(11.5, 17, 8.5, 9, 1.5, 1.5);
    // a firefighter's helmet: a crest over the top, a gold shield, a wide brim turned down at the ends
    const fire = part().rows(24, 6, [
      '........RRR........',
      '......RRRRRRR......',
      '....RRRRRRRRRRR....',
      '...RRRRRRRRRRRRR...',
      '..RRRRRRYYYRRRRRR..',
      '..RRRRRYYYYYRRRRR..',
      '..RRRRRYYWYYRRRRR..',
      '..RRRRRYYYYYRRRRR..',
      '..RRRRRRYYYRRRRRR..',
      '..RRRRRRRYRRRRRRR..',
      '.RRRRRRRRRRRRRRRRR.',
      'RRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRR',
      'RRR.............RRR']).outline();
    fire.edge('R', 'U', 'br', { against: 'K' }).rect(26, 16, 40, 16, 'U').rect(35, 7, 35, 9, 'U').rect(32, 7, 32, 9, 'M');
    fire.px('O', [35, 11], [36, 12], [36, 13], [35, 14], [34, 15], [33, 15]).px('M', [28, 10], [27, 11], [27, 12], [25, 17], [26, 17], [27, 17]);
    // a postman's cap: wide flat crown, red band, shiny peak, and a letter for a badge
    const post = part().rows(2, 27, [
      '....BBBBBBBBBBB....',
      '..BBBBBBBBBBBBBBB..',
      '.BBBBBBBBBBBBBBBBB.',
      'BBBBBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBBBBB',
      '.BBBBBBBBBBBBBBBBB.',
      '..BBBBBBBBBBBBBBB..',
      '..RRRRRRRRRRRRRRR..',
      '..RRRRRRRRRRRRRRR..',
      '..VVVVVVVVVVVVVVV..',
      '.VVVVVVVVVVVVVVVVV.',
      '.VVVVVVVVVVVVVVVVV.',
      '...VVVVVVVVVVVVV...']).outline();
    post.edge('B', 'V', 'br', { against: 'K' }).rect(4, 33, 18, 33, 'V').rect(4, 35, 18, 35, 'U').px('C', [5, 29], [6, 28], [7, 28], [4, 30]);
    post.rows(7, 28, ['KKKKKKKKK', 'KSWWWWWSK', 'KWSWWWSWK', 'KWWSSSWWK', 'KWWWWWWWK', 'KKKKKKKKK']).rect(5, 37, 10, 37, 'S').px('S', [4, 38]);
    // a straw sun hat with a red ribbon
    const straw = dome(part().ell(33, 38, 9.5, 2.7, 'A'), 33, 37, 6, 9, 'A').outline();
    straw.where((x, y) => straw.get(x, y) === 'A' && y < 34 && y % 2 === 0 && (x + y / 2) % 2 === 0, 'N');
    straw.rect(27, 34, 39, 35, 'R').rect(27, 35, 39, 35, 'U').edge('A', 'N', 'br', { against: 'K' });
    straw.px('R', [39, 36], [40, 36], [40, 37], [41, 38]).px('N', [26, 38], [28, 39], [31, 40], [35, 40], [38, 39]).px('W', [29, 31], [29, 32], [25, 37], [26, 37]);
    return s.draw(hard).draw(fire).draw(post).draw(straw);
  }],

  ['blueprint', () => {
    const s = scene(S, S, 'A');
    for (const [x, y, w] of [[0, 1, 6], [14, 0, 9], [30, 1, 5], [0, 20, 2], [41, 14, 2], [41, 27, 2], [0, 38, 1], [22, 37, 7], [36, 41, 6], [14, 43, 8], [1, 43, 4]]) s.rect(x, y, x + w, y, 'N');
    const bp = part().rect(5, 3, 38, 33, 'B');
    bp.poly([[33, 3], [38, 3], [38, 8]], '.').poly([[33, 3], [33, 8], [38, 8]], 'W').outline();
    bp.edge('B', 'V', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    // the house, drawn in white line
    bp.rect(8, 28, 35, 28, 'W').rect(11, 18, 11, 28, 'W').rect(32, 18, 32, 28, 'W').rect(9, 18, 34, 18, 'W');
    bp.line(9, 18, 21, 6, 'W').line(34, 18, 22, 6, 'W');
    bp.rect(20, 22, 23, 22, 'W').rect(20, 22, 20, 28, 'W').rect(23, 22, 23, 28, 'W');
    for (const x of [13, 26]) bp.rect(x, 20, x + 4, 24, 'W').px('B', [x + 1, 21], [x + 3, 21], [x + 1, 23], [x + 3, 23]);
    bp.rect(27, 9, 30, 9, 'W').rect(27, 9, 27, 10, 'W').rect(30, 9, 30, 13, 'W');
    bp.where((x, y) => bp.get(x, y) === 'B' && x % 4 === 1 && y % 4 === 0, 'C');
    const pencil = part(), ax = 21, ay = 41, L = Math.hypot(22, 9.5), dx = 22 / L, dy = -9.5 / L;
    const tu = (x, y) => [(x - ax) * dx + (y - ay) * dy, -(x - ax) * dy + (y - ay) * dx];
    pencil.where((x, y) => { const [t, o] = tu(x, y); return t >= 0 && t <= L && Math.abs(o) <= (t < 5 ? 0.4 + t * 0.42 : 2.5); }, 'Y');
    pencil.where((x, y) => pencil.get(x, y) && tu(x, y)[1] > 0.9, 'O');
    pencil.where((x, y) => pencil.get(x, y) && tu(x, y)[0] < 5, 'A').where((x, y) => pencil.get(x, y) && tu(x, y)[0] < 1.8, 'K');
    pencil.where((x, y) => pencil.get(x, y) && tu(x, y)[0] > L - 6, 'S').where((x, y) => pencil.get(x, y) && tu(x, y)[0] > L - 3.6, 'M');
    pencil.outline();
    const sq = part().poly([[2, 41], [2, 23], [20, 41]], 'G').poly([[5, 38], [5, 31], [12, 38]], '.').outline();
    sq.shade('G', 'D');
    for (let y = 25; y <= 37; y += 2) sq.px('D', [2, y]);
    sq.px('W', [3, 26], [3, 27]);
    // a red pin holds the corner down
    const pin = part().rect(7, 5, 9, 7, 'R').outline().px('M', [7, 5]);
    return s.draw(bp).draw(pin).draw(sq).draw(pencil);
  }],

  ['painter\'s ladder', () => {
    const s = scene(S, S, 'W');
    for (let y = 5; y < 38; y += 8) s.band(y, y, 'S');
    [40, 40, 40, 40, 40, 27, 13].forEach((h, i) => s.rrect(i * 6, -4, i * 6 + 5, h, 2, 'M'));
    s.rect(33, 28, 33, 30, 'M').px('M', [33, 32], [38, 14], [38, 15], [38, 17]);
    s.band(38, 43, 'G');
    for (let x = 1; x < S; x += 3) s.px('G', [x, 37]);
    s.px('D', [3, 41], [4, 40], [5, 41], [19, 42], [20, 41], [21, 42], [29, 40], [30, 41], [38, 42], [39, 41], [40, 42]);
    for (const [x, y] of [[17, 41], [25, 42], [31, 40]]) s.px('R', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    const lad = part().poly([[9, 41], [12, 41], [17, 12], [14, 12]], 'A').mirror(21.5);
    for (const y of [18, 24, 30, 36]) { const xl = Math.round(9 + ((41 - y) * 5) / 29) + 3; lad.rect(xl, y, 43 - xl, y + 1, 'A'); }
    lad.rect(13, 10, 30, 12, 'A').outline().shade('A', 'N');
    lad.px('M', [19, 24], [20, 24], [20, 25], [26, 36]).px('B', [24, 30], [25, 30]);
    // a brush left on the top step, still dripping
    const brush = part().rows(24, 5, [
      '......KKKKKKKK.',
      'KKKKKKKSSAAAMMK',
      'KNNNNNKSSAAAMMK',
      'KKKKKKKSSAAAMMK',
      '......KKKKKKKK.']).px('M', [37, 10], [37, 11], [37, 13]);
    return s.draw(lad).draw(tin(14, 2, 22, 9, 'M', false)).draw(brush).draw(tin(1, 30, 9, 39, 'B')).draw(tin(34, 30, 42, 39, 'Y'));
  }],

  ['cement mixer and bricks', () => {
    const s = scene(S, S, 'C');
    s.cloud(35, 9, 13, 'W').ell(20, 46, 36, 30, 'G');
    s.px('D', [3, 30], [4, 29], [5, 30], [30, 20], [31, 19], [32, 20], [38, 19], [39, 18], [40, 19]);
    s.band(38, 43, 'A').rect(3, 39, 25, 39, 'N').rect(27, 39, 42, 39, 'N').px('N', [10, 42], [11, 42], [30, 41], [31, 41], [38, 42], [20, 41]);
    const frame = part().rrect(9, 28, 20, 35, 1, 'B').rect(6, 34, 23, 36, 'B').poly([[20, 34], [23, 34], [26, 38], [23, 38]], 'B').outline();
    frame.shade('B', 'V').px('V', [12, 31], [14, 31], [16, 31], [18, 31]);
    frame.circ(7, 35, 3.5, 'K').circ(7, 35, 1.5, 'S');
    const co = 0.766, si = 0.643, cx = 14, cy = 18;
    const uv = (x, y) => [(x - cx) * co - (y - cy) * si, (x - cx) * si + (y - cy) * co];
    const half = (u) => (u < 0 ? 10 * Math.sqrt(Math.max(0, 1 - (u / 10) ** 2)) : 10 - 0.3 * u);
    const drum = part().where((x, y) => { const [u, v] = uv(x, y); return u >= -10 && u <= 11.5 && Math.abs(v) <= half(u); }, 'O');
    drum.where((x, y) => { const [u, v] = uv(x, y); return drum.get(x, y) === 'O' && v > half(u) - 2.6; }, 'R');
    drum.where((x, y) => { const [u, v] = uv(x, y); return drum.get(x, y) !== null && Math.abs(u - (3 - 3.5 * Math.sqrt(Math.max(0, 1 - (v / half(u)) ** 2)))) <= 1.1; }, 'S');
    drum.where((x, y) => { const [u, v] = uv(x, y); return ((u - 11.5) / 3) ** 2 + (v / 6.5) ** 2 <= 1; }, 'Y');
    drum.where((x, y) => { const [u, v] = uv(x, y); return ((u - 11.5) / 2) ** 2 + (v / 5.1) ** 2 <= 1; }, 'K');
    drum.where((x, y) => { const [u, v] = uv(x, y); return ((u - 11.5) / 2) ** 2 + (v / 5.1) ** 2 <= 1 && v > 0; }, 'S');
    drum.outline().glint(7, 14, 'Y').px('Y', [8, 13], [9, 12]);
    const arm = capsule(part(), 17, 34, 15, 21, 1.5, 'B').outline();
    arm.edge('B', 'V', 'r', { against: 'K' }).circ(15, 20, 1.6, 'S').px('K', [15, 20]);
    const bricks = part();
    const brick = (x, y, w = 7) => bricks.rect(x, y, x + w - 1, y + 2, 'R').rect(x, y + 2, x + w - 1, y + 2, 'U').rect(x + w - 1, y, x + w - 1, y + 2, 'U');
    brick(27, 35); brick(35, 35); brick(27, 31, 3); brick(31, 31); brick(39, 31, 3); brick(27, 27); brick(35, 27); brick(31, 23);
    bricks.outline();
    return s.draw(frame).draw(drum).draw(arm).draw(bricks);
  }],

  ['yellow digger', () => {
    const s = scene(S, S, 'B');
    s.cloud(9, 11, 13, 'W').cloud(40, 20, 8, 'W');
    s.band(33, 37, 'G').band(38, 43, 'A');
    s.px('N', [5, 42], [6, 42], [18, 42], [26, 41], [27, 41]);
    const mound = dome(part(), 36, 43, 8, 10, 'N').outline();
    mound.px('A', [32, 37], [33, 36], [38, 39], [35, 41], [41, 41], [30, 41]).px('K', [36, 38], [40, 38], [33, 40]);
    const tracks = part().rrect(3, 33, 27, 40, 3, 'K');
    for (const x of [7, 15, 23]) tracks.circ(x, 36.5, 2.2, 'S').px('K', [x, 36], [x, 37]);
    tracks.px('S', [11, 33], [19, 33], [11, 40], [19, 40]);
    const body = part().rrect(4, 24, 26, 32, 2, 'Y').rect(13, 11, 25, 24, 'Y').rect(12, 9, 26, 11, 'Y').rect(18, 7, 20, 8, 'R').rect(7, 20, 8, 23, 'S').outline();
    body.edge('Y', 'O', 'br', { against: 'K' }).rect(13, 12, 25, 12, 'O').rect(6, 27, 10, 27, 'O').rect(6, 29, 10, 29, 'O').rect(13, 25, 25, 25, 'O');
    body.rect(15, 13, 23, 21, 'K').rect(16, 14, 22, 20, 'C');
    frogHead(body, 16, 15, 'G').px('W', [21, 14], [22, 14]);
    const stick = capsule(part(), 34, 8, 39, 23, 1.8, 'Y').outline();
    stick.edge('Y', 'O', 'br', { against: 'K' });
    const boom = capsule(part(), 25, 24, 34, 8, 2.1, 'Y').outline();
    boom.edge('Y', 'O', 'br', { against: 'K' }).px('K', [34, 8], [25, 24]).px('S', [34, 7], [25, 23]);
    const bucket = part().poly([[35, 22], [42, 22], [42, 28], [39, 32], [34, 31], [33, 27]], 'S').rect(34, 32, 34, 33, 'W').rect(36, 33, 36, 34, 'W').rect(38, 33, 38, 34, 'W').outline();
    bucket.shade('S', 'V').px('W', [36, 23], [37, 23], [35, 24]).px('K', [39, 23]);
    return s.draw(mound).draw(tracks).draw(body).draw(stick).draw(boom).draw(bucket);
  }],

  ['tractor in the field', () => {
    const s = scene(S, S, 'Y');
    s.circ(37, 7, 6.6, 'O').circ(37, 7, 5.2, 'W').cloud(5, 8, 9, 'W');
    s.ell(8, 31, 22, 9, 'D').ell(36, 32, 20, 8, 'D').band(27, 30, 'G').band(31, 43, 'N');
    for (let x = 24; x < S; x += 5) stamp(s, x, 32, ['G.G', '.G.']);
    for (let x = 1; x < S; x += 7) stamp(s, x, 38, ['.GGG.', 'GGGGD', '.DDD.']);
    for (let x = -3; x < S; x += 7) stamp(s, x, 41, ['.GGG.', 'GGGGD', '.DDD.']);
    s.px('A', [6, 37], [7, 37], [27, 37], [28, 37], [41, 37], [1, 40], [22, 40], [36, 40]);
    s.circ(30, 9, 1.6, 'W').circ(27.5, 6, 2, 'W').circ(24, 3, 2.4, 'W');
    const body = part().where((x, y) => y <= 28 && Math.hypot(x - 13, y - 28) <= 10.6, 'R');
    body.rrect(20, 20, 38, 29, 2, 'R').rect(11, 9, 25, 21, 'R').rect(9, 7, 27, 8, 'W').rect(31, 12, 32, 19, 'S').outline();
    body.edge('R', 'U', 'br', { against: 'K' }).rect(26, 21, 34, 21, 'M').rect(36, 22, 38, 27, 'S').rect(36, 24, 38, 24, 'K').rect(36, 26, 38, 26, 'K').px('Y', [37, 21], [38, 21]);
    body.rect(13, 10, 23, 19, 'K').rect(14, 11, 22, 18, 'C');
    frogHead(body, 15, 13, 'Y').px('W', [21, 11], [22, 11], [22, 12]).px('O', [16, 18], [17, 18], [18, 18], [19, 18], [20, 18]);
    const wheel = (cx, cy, r, hub) => {
      const w = part().circ(cx, cy, r, 'K').circ(cx, cy, hub, 'Y').circ(cx, cy, hub * 0.4, 'O');
      if (r > 6) for (let a = 22; a < 360; a += 45) w.px('S', [Math.round(cx + Math.cos((a * Math.PI) / 180) * (r - 1.6)), Math.round(cy + Math.sin((a * Math.PI) / 180) * (r - 1.6))]);
      return w;
    };
    return s.draw(body).draw(wheel(13, 28, 8.5, 4)).draw(wheel(34, 32, 4.5, 2));
  }],

  ['harvest wagon', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 8, 9, 'W').cloud(39, 11, 9, 'W').ell(22, 47, 42, 21, 'G').band(39, 43, 'A');
    s.px('D', [2, 34], [3, 33], [4, 34], [22, 37], [23, 36], [24, 37], [40, 30], [41, 29], [42, 30]).px('N', [3, 41], [4, 41], [21, 42], [22, 42], [38, 41]);
    const corn = capsule(part(), 29, 11, 33, 4, 2.2, 'Y').outline();
    corn.where((x, y) => corn.get(x, y) === 'Y' && (x + y) % 2 === 0, 'O').px('G', [28, 10], [27, 11], [28, 11], [28, 12], [29, 13], [30, 13]);
    const aub = capsule(part(), 11, 14, 14, 6, 2.8, 'P').outline();
    aub.where((x, y) => aub.get(x, y) === 'P' && y <= 5, 'G').px('V', [14, 8], [14, 9], [13, 10], [13, 11], [13, 12], [12, 13], [15, 7]).px('M', [10, 10], [10, 11], [11, 8]);
    const pump = part().ell(22, 15.5, 8.5, 7, 'O').rect(21, 6, 22, 9, 'D').outline();
    pump.edge('O', 'R', 'br', { against: 'K' }).arc(22, 15.5, 4.6, 6.6, 105, 255, 'R').arc(22, 15.5, 4.6, 6.6, -75, 75, 'R').px('Y', [16, 12], [17, 11], [16, 13], [22, 11], [22, 12]);
    const cab = part().circ(11, 18.5, 5.5, 'G').outline();
    cab.edge('G', 'D', 'br', { against: 'K' }).arc(8.5, 20, 4.5, 5.5, 275, 355, 'D').arc(13.5, 20, 4.5, 5.5, 185, 265, 'D').px('W', [8, 16], [9, 15]);
    const tom = (cx, cy, r) => { const l = part().circ(cx, cy, r, 'R').outline(), top = Math.ceil(cy - r); return l.px('G', [cx, top], [cx - 1, top + 1], [cx + 1, top + 1], [cx, top + 1]).px('M', [cx - 2, top + 2], [cx - 1, top + 2], [cx - 2, top + 3]); };
    const box = part().poly([[4, 23], [39, 23], [37, 33], [6, 33]], 'N').outline();
    box.where((x, y) => box.get(x, y) === 'N' && (y === 26 || y === 30), 'K').where((x, y) => box.get(x, y) === 'N' && (y === 23 || y === 27 || y === 31), 'A');
    for (const x of [9, 21, 22, 34]) box.rect(x, 23, x, 33, 'K');
    const shaft = capsule(part(), 39, 30, 44, 38, 1, 'N').outline();
    return s.draw(corn).draw(aub).draw(pump).draw(tom(36, 15, 3)).draw(tom(33, 19, 3.6)).draw(cab).draw(shaft).draw(box).draw(cartWheel(12, 36, 5.4)).draw(cartWheel(31, 36, 5.4));
  }],

  ['water slide', () => {
    const s = scene(S, S, 'B');
    s.cloud(35, 10, 12, 'W').band(35, 43, 'C');
    for (const [x, y, w] of [[24, 37, 5], [33, 40, 6], [23, 42, 4], [38, 38, 3]]) s.rect(x, y, x + w, y, 'B');
    s.px('W', [26, 39], [27, 39], [31, 42], [36, 42]);
    const bank = part().poly([[0, 33], [15, 33], [20, 37], [22, 43], [0, 43]], 'G');
    bank.edge('G', 'N', 'r', { depth: 2 }).px('D', [13, 41], [14, 40], [15, 41], [16, 37], [17, 36], [18, 37]);
    stamp(bank, 5, 38, ['M.M', 'MMM', '.D.', '.D.']);
    const tower = part().rect(2, 13, 3, 36, 'N').rect(10, 13, 11, 36, 'N').rect(0, 11, 13, 12, 'N').rect(12, 2, 12, 10, 'K').poly([[13, 1], [13, 5], [18, 3]], 'R').outline();
    tower.rect(2, 13, 2, 36, 'A').rect(10, 13, 10, 36, 'A').rect(0, 11, 13, 11, 'A');
    for (const y of [16, 20, 24, 28, 32]) tower.rect(5, y, 8, y, 'N');
    const peek = frogHead(part(), 2, 4, 'G').outline();
    const posts = part().rect(17, 20, 18, 37, 'N').rect(28, 31, 29, 40, 'N').outline();
    posts.rect(17, 20, 17, 37, 'A').rect(28, 31, 28, 40, 'A');
    const path = spline([[10, 13], [14, 14], [18, 19], [23, 26], [29, 31], [33, 32.8], [36, 33]]);
    const slide = part().stroke(path, 'R', 5.2).outline();
    slide.edge('R', 'U', 'b', { against: 'K' });
    const lip = path.map(([x, y], i) => { const [ax, ay] = path[Math.max(0, i - 1)], [bx, by] = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [x + ((by - ay) / l) * 2, y - ((bx - ax) / l) * 2]; });
    slide.stroke(lip, 'W');
    // the splash at the bottom
    s.circ(41, 36, 2.6, 'W').circ(37.5, 37.5, 1.5, 'W').px('W', [43, 32], [41, 31], [40, 33], [42, 29], [39, 29], [34, 38], [33, 38]);
    return s.draw(bank).draw(tower).draw(peek).draw(posts).draw(slide).draw(frog(25, 25, 'Y', 'O', { arms: 'up' }));
  }],

  ['snail delivery', () => {
    const s = scene(S, S, 'C');
    s.cloud(30, 6, 12, 'W');
    for (let x = 2; x < S; x += 6) s.circ(x, 10, 3.3, 'D');
    s.band(11, 37, 'G').band(38, 43, 'A');
    s.px('D', [18, 22], [19, 21], [20, 22], [1, 30], [2, 29], [3, 30], [40, 14], [41, 13], [42, 14]).px('N', [5, 41], [6, 41], [20, 42], [33, 40], [34, 40], [41, 42]);
    for (const [x, y] of [[20, 14], [28, 14], [34, 13]]) s.twinkle(x, y, 'W').px('Y', [x, y]);
    for (const [x, y] of [[15, 16], [23, 16]]) stamp(s, x, y, ['M.M', 'MMM', '.D.', '.D.']);
    // the cart and its parcels
    const load = part().rect(3, 17, 9, 24, 'A').outline();
    load.rect(6, 17, 6, 24, 'N').rect(3, 20, 9, 20, 'N');
    const post = part().rect(10, 19, 14, 24, 'W').outline();
    post.rect(12, 19, 12, 24, 'R').rect(10, 21, 14, 21, 'R');
    const top = part().rect(5, 12, 10, 15, 'B').outline();
    top.rect(7, 12, 8, 15, 'Y').px('V', [10, 15], [9, 15], [10, 14]);
    const cart = part().poly([[2, 25], [15, 25], [14, 33], [3, 33]], 'N').outline();
    cart.where((x, y) => cart.get(x, y) === 'N' && y === 25, 'A').where((x, y) => cart.get(x, y) === 'N' && y === 29, 'K');
    s.line(16, 28, 21, 32, 'K');
    // the snail
    const body = capsule(part(), 23, 36.5, 39.5, 36.5, 2, 'A').poly([[19, 38], [24, 35], [24, 38]], 'A');
    capsule(body, 38.5, 35, 39, 27, 2.6, 'A').line(38, 24, 37, 19, 'A').line(40, 24, 41, 19, 'A').rect(36, 17, 38, 19, 'W').rect(40, 17, 42, 19, 'W').outline();
    body.edge('A', 'N', 'b', { against: 'K' }).px('K', [37, 18], [41, 18], [39, 30], [40, 31], [41, 30]).px('M', [37, 31], [37, 30]);
    const shell = part().circ(28.5, 26.5, 8, 'P').outline();
    shell.edge('P', 'V', 'br', { against: 'K' });
    const sp = [];
    for (let a = 0; a <= 15.5; a += 0.05) { const r = 6.4 - a * 0.4; sp.push([28.5 + Math.cos(a + 0.6) * r, 26.5 + Math.sin(a + 0.6) * r]); }
    shell.stroke(sp, 'V').px('M', [23, 23], [24, 22], [25, 21]).px('W', [23, 22]);
    return s.draw(load).draw(post).draw(top).draw(cart).draw(cartWheel(8, 36, 4.4)).draw(body).draw(shell);
  }],

  ['rope swing', () => {
    const s = scene(S, S, 'O');
    s.circ(40.5, 31, 5.6, 'Y').circ(40.5, 31, 3.2, 'W');
    for (const [x, r] of [[13, 2], [19, 3.2], [26, 2.4], [33, 3], [43, 3.4]]) s.circ(x, 34, r, 'D');
    s.band(34, 36, 'D').band(37, 43, 'B');
    for (const [x, y, w] of [[36, 38, 6], [37, 40, 4], [38, 42, 2]]) s.rect(x, y, x + w, y, 'Y');
    for (const [x, y, w] of [[20, 39, 3], [26, 41, 8], [19, 43, 4], [29, 38, 3]]) s.rect(x, y, x + w, y, 'C');
    s.arc(22, 4, 19, 19, 104, 118, 'W').arc(22, 4, 24, 24, 105, 114, 'W');
    const bank = part().poly([[0, 34], [11, 34], [16, 38], [18, 43], [0, 43]], 'G');
    bank.edge('G', 'N', 'r', { depth: 2 }).px('D', [3, 40], [4, 39], [5, 40], [10, 37], [11, 36], [12, 37]);
    stamp(bank, 7, 40, ['M.M', 'MMM']); stamp(bank, 1, 36, ['M.M', 'MMM']);
    const tree = part().poly([[0, 0], [7, 0], [7, 24], [9, 34], [13, 37], [0, 37]], 'N');
    capsule(tree, 5, 4, 39, 3.5, 1.8, 'N').outline();
    tree.rect(1, 8, 1, 33, 'A').rect(2, 12, 2, 20, 'A').rect(10, 3, 34, 3, 'A').px('K', [4, 14], [4, 15], [5, 22], [5, 23], [3, 28], [4, 29], [6, 31], [5, 10]);
    const leaves = part().circ(3, 1, 6, 'G').circ(11, 0, 4.4, 'G').circ(41, 2, 4.6, 'G').circ(35, 0, 3.2, 'G').outline();
    leaves.edge('G', 'D', 'br', { against: 'K' }).px('D', [2, 3], [3, 4], [9, 1], [10, 2], [39, 3], [40, 4], [5, 1]).px('Y', [1, 0], [2, 0], [38, 0], [39, 0]);
    stamp(leaves, 21, 0, ['.GG', 'GGD']); stamp(leaves, 28, 0, ['GG.', 'DGG']);
    const rope = part().line(22, 5, 28, 15, 'A').outline();
    const bar = part().rect(20, 16, 36, 16, 'N').outline();
    const fr = part().ell(28, 27, 5.2, 5, 'G').circ(25, 22, 2.1, 'G').circ(31, 22, 2.1, 'G');
    capsule(fr, 23, 25, 21.5, 17, 0.9, 'G'); capsule(fr, 33, 25, 34.5, 17, 0.9, 'G');
    capsule(fr, 25, 31, 22.5, 34, 1, 'G'); capsule(fr, 31, 31, 33.5, 34, 1, 'G');
    fr.ell(21, 34.6, 2, 1.2, 'G').ell(35, 34.6, 2, 1.2, 'G').outline();
    fr.ell(28, 29, 3.2, 2.6, 'Y').edge('G', 'D', 'br', { against: 'K' });
    fr.rect(24, 21, 25, 22, 'W').px('K', [25, 22]).rect(31, 21, 32, 22, 'W').px('K', [31, 22]);
    fr.px('K', [26, 25], [27, 26], [28, 26], [29, 26], [30, 25]).px('M', [24, 25], [32, 25]);
    return s.draw(bank).draw(tree).draw(leaves).draw(rope).draw(bar).draw(fr);
  }],

  ['diving board', () => {
    const s = scene(S, S, 'C');
    s.circ(6, 6, 4, 'Y').cloud(38, 25, 9, 'W').cloud(13, 12, 8, 'W');
    s.band(28, 30, 'G').circ(41, 27, 3, 'D').circ(36, 28, 2, 'D').circ(20, 28, 2, 'D').band(31, 43, 'B');
    for (const [x, y, w] of [[20, 34, 5], [27, 39, 6], [17, 42, 4], [36, 41, 5], [22, 37, 2]]) s.rect(x, y, x + w, y, 'C');
    const bank = part().poly([[0, 27], [14, 27], [18, 33], [16, 43], [0, 43]], 'G');
    bank.edge('G', 'N', 'r', { depth: 2 }).px('D', [3, 37], [4, 36], [5, 37], [8, 41], [9, 40], [10, 41]);
    const tower = part().rect(2, 22, 4, 34, 'N').rect(11, 22, 13, 34, 'N').rect(1, 20, 14, 21, 'N').outline();
    tower.rect(2, 22, 2, 34, 'A').rect(11, 22, 11, 34, 'A').rect(1, 20, 14, 20, 'A');
    for (const y of [24, 27, 30]) tower.rect(6, y, 9, y, 'N');
    const board = part().rect(1, 16, 35, 18, 'W').outline();
    board.rect(1, 18, 35, 18, 'S').rect(29, 16, 30, 17, 'R').rect(33, 16, 34, 17, 'R');
    // a friend watching from the water, and a lily pad
    s.rows(31, 32, ['.KK...KK.', 'KWWK.KWWK', 'KWKGGGKWK', 'KGGGGGGGK']).rect(29, 36, 41, 36, 'C').px('W', [30, 36], [31, 36], [39, 36]);
    s.ell(23, 40, 4, 1.7, 'G').px('D', [25, 41], [24, 41], [26, 40]).px('B', [23, 39], [23, 40]).px('M', [21, 39], [20, 39], [21, 38], [20, 38]).px('W', [21, 38]);
    return s.draw(bank).draw(tower).draw(board).draw(frog(29, 14, 'O', 'R', { arms: 'up', belly: 'Y' }));
  }],

  ['ferry raft', () => {
    const s = scene(S, S, 'C');
    s.cloud(11, 6, 11, 'W').cloud(34, 5, 8, 'W');
    for (const [x, r] of [[3, 3], [9, 4], [16, 3], [23, 3.6], [29, 3], [35, 4], [41, 3]]) s.circ(x, 11, r, 'D');
    s.band(12, 31, 'G').band(32, 43, 'B');
    s.px('D', [10, 24], [11, 23], [12, 24], [35, 20], [36, 19], [37, 20], [22, 27], [23, 26], [24, 27]);
    for (const [x, y, w] of [[8, 39, 5], [24, 40, 8], [13, 42, 4], [33, 38, 4], [6, 34, 2], [36, 33, 2]]) s.rect(x, y, x + w, y, 'C');
    s.rect(12, 36, 32, 36, 'V').rect(15, 37, 29, 37, 'V');
    const banks = part().poly([[0, 28], [3, 28], [5, 33], [4, 43], [0, 43]], 'G').mirror(21.5).outline();
    banks.edge('G', 'N', 'r', { against: 'K', depth: 2 }).edge('G', 'N', 'l', { against: 'K', depth: 2 });
    const postsL = part().rect(1, 16, 2, 28, 'N').rect(0, 14, 3, 15, 'N').mirror(21.5).outline();
    postsL.rect(1, 16, 1, 28, 'A').rect(41, 16, 41, 28, 'A').rect(0, 14, 3, 14, 'A').rect(40, 14, 43, 14, 'A');
    const rope = part().curve([2, 17], [21.5, 21], [41, 17], 'A').outline();
    const raft = part().rrect(11, 31, 33, 34, 1, 'N').outline();
    raft.rect(12, 31, 32, 31, 'A');
    for (let x = 13; x < 32; x += 4) raft.rect(x, 33, x + 1, 34, 'A').px('K', [x + 2, 33], [x + 2, 34]);
    s.px('W', [8, 36], [9, 36], [35, 36], [36, 36], [7, 34], [37, 34]);
    const crate = part().rect(25, 23, 32, 30, 'A').outline();
    crate.rect(25, 23, 32, 23, 'N').rect(25, 30, 32, 30, 'N').rect(25, 23, 25, 30, 'N').rect(32, 23, 32, 30, 'N').line(26, 24, 31, 29, 'N');
    const apples = part().circ(27, 21, 1.6, 'R').circ(31, 21, 1.6, 'R').circ(29, 19.4, 1.6, 'R').outline();
    apples.px('M', [27, 20], [28, 18], [30, 20], [31, 20]).px('G', [29, 17], [32, 19]);
    return s.draw(banks).draw(postsL).draw(rope).draw(raft).draw(apples).draw(crate).draw(frog(17, 30, 'Y', 'O', { arms: 'up' }));
  }],

  ['fireworks over the rooftops', () => {
    const s = scene(S, S, 'V');
    s.band(25, 43, 'B');
    s.px('W', [2, 3], [14, 2], [30, 20], [41, 22], [3, 26], [17, 23], [28, 2], [42, 1], [12, 9]);
    const burst = (cx, cy, r, c, tip, mid) => {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let d = 3; d <= r; d++) if (d !== 5) s.set(cx + dx * d, cy + dy * d, d > r - 2 ? tip : c);
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let d = 2, n = Math.round(r * 0.72); d <= n; d++) if (d !== 4) s.set(cx + dx * d, cy + dy * d, d > n - 1 ? tip : c);
      for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; for (const d of [r * 0.55, r * 0.85]) s.set(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), mid); }
      s.twinkle(cx, cy, 'W');
    };
    burst(22, 12, 10, 'Y', 'O', 'W');
    s.twinkle(22, 12, 'W', 2).px('Y', [21, 11], [23, 11], [21, 13], [23, 13]);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; s.set(Math.round(22 + Math.cos(a) * 11.4), Math.round(12 + Math.sin(a) * 11.4), 'O'); }
    burst(7, 16, 6, 'M', 'W', 'R');
    burst(37, 9, 7, 'C', 'W', 'G');
    s.px('O', [22, 24], [22, 26], [7, 24], [7, 26]).px('G', [37, 18], [37, 20], [36, 22]);
    const left = part().poly([[-1, 35], [6, 27], [13, 35]], 'R').rect(1, 36, 11, 43, 'A').outline();
    left.edge('R', 'U', 'br', { against: 'K' }).rect(4, 38, 8, 42, 'K').rect(5, 39, 7, 41, 'Y').rect(5, 30, 6, 31, 'W').rect(8, 33, 9, 34, 'W').rect(2, 33, 3, 34, 'W');
    const right = part().rect(40, 27, 41, 33, 'N').poly([[30, 36], [37, 28], [45, 36]], 'R').rect(32, 37, 43, 43, 'A').outline();
    right.edge('R', 'U', 'br', { against: 'K' }).rect(35, 38, 39, 42, 'K').rect(36, 39, 38, 41, 'Y').rect(36, 31, 37, 32, 'W').rect(39, 34, 40, 35, 'W').rect(33, 34, 34, 35, 'W');
    const mush = dome(part(), 22, 36, 11, 9.5, 'R').rect(16, 37, 28, 43, 'W').outline();
    mush.edge('R', 'U', 'br', { against: 'K', depth: 2 }).circ(17, 33, 1.6, 'W').circ(23, 30.5, 2.1, 'W').circ(28.5, 33.5, 1.5, 'W').rect(27, 37, 28, 43, 'S').rect(16, 37, 28, 37, 'S');
    mush.rect(18, 39, 22, 43, 'K').rect(19, 40, 21, 43, 'N').px('Y', [21, 41]).rect(24, 39, 27, 42, 'K').rect(25, 40, 26, 41, 'Y');
    return s.draw(left).draw(right).draw(mush);
  }],

  ['yellow frog and mushroom house', () => {
    const s = scene(S, S, 'C');
    s.circ(5, 5, 3.6, 'Y').px('W', [4, 4], [5, 4], [4, 5]).cloud(11, 15, 10, 'W').circ(37, 2, 1.7, 'W').circ(40, 0, 1.6, 'W');
    s.ell(21.5, 50, 40, 20, 'G');
    s.poly([[22, 39], [30, 39], [40, 43], [21, 43]], 'A').px('N', [27, 41], [28, 41], [33, 42], [24, 42]);
    s.px('D', [0, 37], [1, 36], [2, 37], [0, 42], [1, 41], [2, 42], [41, 41], [42, 40], [43, 41]);
    for (const [x, y] of [[41, 34], [35, 38]]) s.twinkle(x, y, 'W').px('Y', [x, y]);
    stamp(s, 39, 37, ['M.M', 'MMM', '.D.', '.D.']).twinkle(2, 20, 'W');
    const chim = part().rect(34, 7, 37, 14, 'N').rect(33, 5, 38, 6, 'N').outline();
    chim.rect(34, 7, 34, 12, 'A').rect(33, 5, 38, 5, 'A');
    const stalk = part().poly([[17, 23], [37, 23], [39, 38], [15, 38]], 'W').outline();
    stalk.edge('W', 'S', 'r', { against: 'K', depth: 2 }).swap('W', 'S', (x, y) => y <= 26);
    dome(stalk, 26, 31, 3.4, 4, 'K').rect(23, 31, 29, 38, 'K');
    dome(stalk, 26, 31, 2.4, 3, 'N').rect(24, 31, 28, 38, 'N').rect(24, 31, 24, 38, 'A').px('A', [25, 29], [25, 30]).px('Y', [27, 34]).px('K', [26, 32], [26, 35], [26, 36], [26, 37]);
    stalk.circ(34, 30, 2.9, 'K').circ(34, 30, 1.9, 'C').px('W', [33, 29]).px('K', [34, 30], [34, 29], [34, 31], [33, 30], [35, 30]);
    const cap = dome(part(), 27.5, 22, 14.5, 13, 'R').ell(27.5, 22, 14.5, 3, 'R').outline();
    cap.edge('R', 'U', 'br', { against: 'K', depth: 2 });
    for (const [x, y, r] of [[20, 16, 2.6], [30, 13, 3], [38, 19, 2], [26.5, 21, 1.6], [15.5, 21, 1.5], [33, 22.5, 1.3]]) { cap.circ(x, y, r, 'W'); if (r > 1.8) cap.arc(x, y, r - 0.2, r - 0.2, 10, 80, 'S'); }
    cap.px('M', [18, 12], [19, 11], [20, 10], [21, 10]);
    // the yellow frog, waving
    const fr = part().ell(11.5, 32.5, 7.5, 7.5, 'Y').circ(7.5, 25.5, 3.2, 'Y').circ(15.5, 25.5, 3.2, 'Y');
    capsule(fr, 4.5, 32, 3, 35.5, 1.2, 'Y'); capsule(fr, 18.5, 32, 20, 35.5, 1.2, 'Y');
    fr.ell(7.5, 40.3, 3.2, 1.4, 'Y').ell(15.5, 40.3, 3.2, 1.4, 'Y').outline();
    fr.ell(11.5, 36.5, 4.5, 3.2, 'W');
    fr.where((x, y) => { const d = ((x - 11.5) / 7.5) ** 2 + ((y - 32.5) / 7.5) ** 2; return fr.get(x, y) === 'Y' && y >= 29 && y <= 39 && d > 0.62 && d <= 1.03 && x - 11.5 + (y - 32.5) > 5; }, 'O');
    fr.px('O', [18, 40], [18, 41], [10, 41], [21, 36], [20, 37]);
    fr.circ(7.5, 25.5, 2.2, 'W').circ(15.5, 25.5, 2.2, 'W').rect(7, 25, 8, 26, 'K').rect(15, 25, 16, 26, 'K').px('W', [7, 25], [15, 25]);
    fr.px('K', [6, 29], [7, 30], [8, 31], [9, 32], [10, 32], [11, 32], [12, 32], [13, 32], [14, 32], [15, 31], [16, 30], [17, 29], [10, 28], [13, 28]);
    fr.px('M', [5, 31], [6, 31], [17, 31], [18, 31]).px('K', [6, 41], [8, 41], [15, 41], [17, 41]);
    return s.draw(chim).draw(stalk).draw(cap).draw(fr);
  }],
];
