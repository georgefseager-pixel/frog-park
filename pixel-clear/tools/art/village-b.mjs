// Froggy Village, part two: village life. 44 x 44. A sunny storybook town of
// frogs: jobs to choose, fields to bring in, a pond to play in, and at the end
// the yellow frog who greets you, outside a mushroom house.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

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
    post.rows(8, 28, ['KKKKKKK', 'KKWWWKK', 'KWKWKWK', 'KWWKWWK', 'KWWWWWK', 'KKKKKKK']).rect(5, 37, 10, 37, 'S').px('S', [4, 38]);
    // a straw sun hat with a red ribbon
    const straw = dome(part().ell(33, 38, 9.5, 3, 'A'), 33, 37, 6, 9, 'A').outline();
    straw.where((x, y) => straw.get(x, y) === 'A' && y < 34 && y % 2 === 0 && (x + y / 2) % 2 === 0, 'N');
    straw.rect(27, 34, 39, 35, 'R').rect(27, 35, 39, 35, 'U').edge('A', 'N', 'br', { against: 'K' });
    straw.px('R', [39, 36], [40, 36], [40, 37], [41, 38]).px('N', [26, 38], [28, 39], [31, 40], [35, 40], [38, 39]).px('W', [29, 31], [29, 32], [25, 37], [26, 37]);
    return s.draw(hard).draw(fire).draw(post).draw(straw);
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
    const pin = part().rect(7, 5, 9, 7, 'R').outline().px('M', [7, 5]).px('U', [9, 7]);
    return s.draw(bp).draw(pin).draw(sq).draw(pencil);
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
];
