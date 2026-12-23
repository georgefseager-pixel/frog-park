// Learn to Chill, second half: calm places. 40 x 40.
// Soft and quiet: warm water, still lakes, gentle skies and room to breathe.
// Ends on the chapter's own two frogs, meditating at sunrise.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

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

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Draws with fn on a spare layer, then keeps only what lands on the `allowed` colours of `base`.
const inlay = (base, allowed, fn) => {
  const t = part();
  fn(t);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (t.g[y][x] !== null && base.g[y][x] !== null && allowed.includes(base.g[y][x])) base.g[y][x] = t.g[y][x];
  return base;
};

// A point on the curve from a to c, pulled towards b; u runs from 0 to 1.
const bez = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];

// Still water: copies what is above row `wy` upside down below it (squashed by
// `squash`), through a colour map, skipping every `gap`th row so it looks rippled.
const reflect = (l, wy, rows, map, { squash = 1, gap = 3, x0 = 0, x1 = S - 1 } = {}) => {
  for (let d = 0; d < rows; d++) {
    if (gap && d % gap === gap - 1) continue;
    for (let x = x0; x <= x1; x++) {
      const c = l.get(x, wy - 1 - Math.round(d / squash));
      if (c && map[c]) l.set(x, wy + d, map[c]);
    }
  }
  return l;
};

// A koi seen from above, swimming along the curve from its tail at a, by b, to its nose at c.
// spots: [how far along, colour, size, how far off to one side].
const koi = (a, b, c, base, spots, k = 1) => {
  const f = part(), at = (u) => bez(a, b, c, u), wide = (u) => k * (0.9 + 2.1 * Math.sin(Math.PI * (0.05 + 0.7 * u)));
  const dir = (u) => { const [x0, y0] = at(Math.max(0, u - 0.04)), [x1, y1] = at(Math.min(1, u + 0.04)), l = Math.hypot(x1 - x0, y1 - y0) || 1; return [(x1 - x0) / l, (y1 - y0) / l]; };
  const [tx, ty] = dir(0);
  for (const sg of [-1, 1]) capsule(f, a[0], a[1], a[0] - tx * 3.6 * k - ty * sg * 2.6 * k, a[1] - ty * 3.6 * k + tx * sg * 2.6 * k, 1.1 * k, base);
  const [fx, fy] = at(0.7), [ux, uy] = dir(0.7);
  for (const sg of [-1, 1]) capsule(f, fx - uy * sg * 2 * k, fy + ux * sg * 2 * k, fx - uy * sg * 4.4 * k - ux * 1.6 * k, fy + ux * sg * 4.4 * k - uy * 1.6 * k, 0.9 * k, base);
  for (let i = 0; i <= 80; i++) { const [x, y] = at(i / 80); f.dab(x, y, base, 2 * wide(i / 80)); }
  for (const [u, col, rad, off = 0] of spots) {
    const [x, y] = at(u), [dx, dy] = dir(u);
    f.swap(base, col, (px, py) => Math.hypot(px - (x - dy * off), py - (y + dx * off)) <= rad);
  }
  f.outline();
  const [ex, ey] = at(0.92), [hx, hy] = dir(0.92);
  for (const sg of [-1, 1]) f.set(Math.round(ex - hy * sg * 1.8 * k), Math.round(ey + hx * sg * 1.8 * k), 'K');
  return f;
};

// A trailing stem with a little leaf every third row, swaying as it hangs.
const vine = (l, x, y0, y1, ph = 0) => {
  for (let y = y0; y <= y1; y++) {
    const vx = x + Math.round(Math.sin((y + ph) / 2.2));
    l.set(vx, y, 'D');
    if ((y - y0) % 3 === 1) { const left = Math.floor((y - y0) / 3) % 2 === 0; l.rect(vx + (left ? -2 : 1), y, vx + (left ? -1 : 2), y + 1, 'G'); }
  }
  return l;
};

export const pictures = [
  ['capybara hot spring', () => {
    const s = scene(S, S, 'P');
    s.px('W', [2, 2], [11, 5], [29, 2], [37, 6], [33, 13], [1, 9], [14, 1], [25, 6]);
    s.band(23, 39, 'C');
    // steam curling up
    for (const [x, y] of [[5, 12], [34, 11]]) s.curve([x, y], [x - 3, y - 3], [x, y - 5], 'W', 1.6).curve([x, y - 5], [x + 3, y - 7], [x + 1, y - 10], 'W', 1.6);
    // snowy rocks round the pool
    const rock = (x, y, rx, ry, cut = 99) => {
      const r = part().ell(x, y, rx, ry, 'S');
      r.where((px, py) => py > cut, '.').outline();
      return r.edge('S', 'W', 't', { depth: 2 }).shade('S', 'V');
    };
    s.draw(rock(2.5, 19.5, 5.5, 5, 22)).draw(rock(36.5, 19, 5.5, 5.6, 22)).draw(rock(10.5, 21, 3.6, 3, 22)).draw(rock(29, 21, 3.6, 3, 22));
    const body = part().ell(19.5, 32, 15.5, 8, 'N');
    body.where((x, y) => y > 31, '.').outline();
    crescent(body, 'N', 'U', 19.5, 32, 15, 7.5, 2);
    const head = part().rrect(9, 10, 30, 27, 7, 'N').circ(10.5, 11.5, 2.5, 'N').circ(28.5, 11.5, 2.5, 'N').outline();
    crescent(head, 'N', 'U', 19.5, 18.5, 11.5, 9.6, 1.6);
    head.ell(19.5, 22.5, 6.5, 4.4, 'A').rect(10, 11, 11, 12, 'U');
    head.rect(17, 19, 22, 20, 'U').px('K', [17, 20], [22, 20]);
    head.px('K', [19, 22], [20, 22], [17, 23], [18, 24], [19, 24], [20, 24], [21, 24], [22, 23]);
    head.px('K', [12, 15], [13, 16], [14, 16], [15, 15], [24, 15], [25, 16], [26, 16], [27, 15]);
    head.rect(10, 19, 12, 19, 'M').rect(27, 19, 29, 19, 'M').px('A', [13, 12], [14, 11], [15, 11]);
    // the orange on its head
    const orange = part().circ(19.5, 6, 4.2, 'O').outline();
    crescent(orange, 'O', 'N', 19.5, 6, 3.8, 3.8, 1.4);
    orange.px('W', [17, 4], [18, 3], [17, 3]).px('G', [21, 1], [22, 1], [23, 1], [22, 0], [23, 0], [24, 0]);
    s.draw(body).draw(head).draw(orange);
    // ripples where it sits in the water
    s.rect(4, 32, 35, 32, 'W').rect(6, 33, 33, 33, 'B').rect(9, 35, 16, 35, 'W').rect(22, 36, 29, 36, 'W').rect(15, 38, 21, 38, 'B');
    return s.draw(rock(1.5, 38.5, 6.5, 4.5)).draw(rock(38, 38, 6.5, 5));
  }],

  ['sauna hut', () => {
    const s = scene(S, S, 'V');
    s.px('W', [1, 6], [8, 10], [12, 7], [31, 8], [38, 9], [34, 15], [2, 19], [22, 5]).twinkle(35, 3, 'W');
    const pine = part();
    for (const [x, t] of [[3, 10], [36, 12]]) pine.poly([[x, t], [x - 3, t + 6], [x + 3, t + 6]], 'D').poly([[x, t + 4], [x - 4.5, t + 11], [x + 4.5, t + 11]], 'D').poly([[x, t + 8], [x - 6, t + 17], [x + 6, t + 17]], 'D');
    pine.px('W', [3, 10], [2, 11], [3, 11], [1, 15], [2, 15], [5, 19], [6, 19], [0, 21], [36, 12], [35, 13], [36, 13], [38, 17], [39, 17], [33, 21], [34, 21]);
    s.draw(pine);
    // the snowy bank and the lake
    s.band(28, 31, 'W').ell(19.5, 29, 17, 2.4, 'W').band(31, 31, 'S').band(32, 39, 'B');
    for (const [x0, x1, y] of [[1, 6, 34], [28, 35, 37], [5, 10, 38], [31, 34, 34]]) s.rect(x0, y, x1, y, 'C');
    s.rect(10, 34, 13, 34, 'Y').rect(11, 36, 12, 36, 'Y');
    // the stove pipe, and steam drifting off across the sky
    const pipe = part().rect(26, 6, 28, 12, 'S').rect(25, 5, 29, 5, 'S').outline();
    pipe.rect(28, 6, 28, 12, 'V');
    s.draw(pipe);
    for (const [x, y, r] of [[27.5, 2, 1.8], [23.5, 1.5, 2.2], [18.5, 2.3, 2.6], [13, 1.5, 2.2], [8.5, 3, 1.7], [5, 1.5, 1.1]]) s.circ(x, y, r, 'W');
    const face = part().poly([[19.5, 8], [9, 14], [9, 28], [30, 28], [30, 14]], 'N').outline();
    for (const y of [17, 20, 23, 26]) face.rect(9, y, 30, y, 'U');
    face.rect(9, 12, 9, 28, 'A').circ(19.5, 13.5, 3, 'K').circ(19.5, 13.5, 2, 'Y');
    face.rect(16, 18, 23, 28, 'K').rect(17, 19, 22, 28, 'A').rect(19, 19, 19, 28, 'N').px('K', [21, 24], [21, 25]);
    face.rect(10, 19, 14, 24, 'K').rect(11, 20, 13, 23, 'Y').px('W', [11, 20]);
    const roof = part().where((x, y) => { const t = 6.2 + Math.abs(x - 19.5) * 0.5; return x >= 5 && x <= 34 && y >= t && y < t + 4; }, 'U');
    roof.where((x, y) => roof.get(x, y) === 'U' && roof.get(x, y - 2) === null, 'W').outline();
    const towel = part().rect(26, 20, 28, 25, 'W').outline().rect(26, 21, 28, 21, 'C').rect(26, 24, 28, 24, 'C');
    const bucket = part().rect(26, 27, 29, 30, 'A').outline().rect(26, 28, 29, 28, 'N').px('K', [26, 25], [27, 24], [28, 24], [29, 25]);
    const jetty = part().rect(17, 30, 22, 36, 'A').rect(15, 35, 16, 38, 'N').rect(23, 35, 24, 38, 'N').outline();
    jetty.rect(17, 32, 22, 32, 'N').rect(17, 34, 22, 34, 'N');
    return s.draw(face).draw(roof).draw(towel).draw(bucket).draw(jetty);
  }],

  ['koi pond', () => {
    const s = scene(S, S, 'C');
    s.band(0, 11, 'G');
    for (const [x, y, r] of [[2, 3, 4.5], [37, 3, 4.5], [9, 0, 3.2], [30, 0, 3.2]]) s.circ(x, y, r, 'D');
    s.px('M', [1, 2], [3, 4], [5, 1], [36, 2], [38, 5], [34, 1], [9, 1], [30, 1], [0, 6], [39, 2]);
    // the red bridge: an arched deck, a hand rail and gold-capped posts
    const top = (x) => 7.5 + ((x - 19.5) / 20) ** 2 * 9, under = (x) => 11.5 + ((x - 19.5) / 20) ** 2 * 12;
    s.where((x, y) => y > under(x) && y <= under(x) + 2 && s.get(x, y) === 'C', 'B');
    const bridge = part().where((x, y) => y >= top(x) && y <= under(x), 'R');
    bridge.where((x, y) => Math.round(top(x) - 5) === y, 'R');
    for (const x of [3, 9, 15]) bridge.rect(x, Math.round(top(x + 0.5)) - 6, x + 1, Math.round(top(x + 0.5)), 'R');
    bridge.mirror(19.5).outline();
    bridge.where((x, y) => bridge.get(x, y) === 'R' && y > top(x) + 1 && (bridge.get(x, y + 1) === 'K' || Math.round(top(x) + 3.5) === y), 'U');
    for (const x of [3, 9, 15]) { const y = Math.round(top(x + 0.5)) - 6; bridge.px('Y', [x, y], [x + 1, y], [38 - x, y], [39 - x, y]); }
    s.draw(bridge);
    const pad = (x, y, r) => {
      const p = part().circ(x, y, r, 'G');
      p.poly([[x, y], [x + r + 1, y - 2], [x + r + 1, y + 1]], '.').outline();
      return p.shade('G', 'D');
    };
    s.draw(pad(5, 35.5, 3.6)).draw(pad(35.5, 20.5, 2.8)).draw(pad(37, 37.5, 2.6));
    s.rows(3, 32, ['.M.M.', 'MMWMM', '.MYM.']);
    const k1 = koi([7, 31], [11, 20], [23, 22], 'O', [[0.25, 'W', 2.2], [0.62, 'W', 2.4, 1.5], [0.99, 'W', 1.7]]);
    const k2 = koi([34, 25], [33, 36], [19, 34], 'W', [[0.3, 'R', 2.2], [0.65, 'O', 2.6, -1], [0.92, 'R', 1.5, 1]]);
    s.draw(k1).draw(k2);
    s.arc(24, 22, 5, 5, -50, 50, 'W').arc(18, 34, 5, 4.5, 130, 230, 'W');
    return s.px('W', [15, 28], [16, 28], [17, 28], [26, 27], [27, 27], [12, 37], [13, 37], [14, 37], [30, 16], [31, 16]);
  }],

  ['bamboo fountain', () => {
    const s = scene(S, S, 'D');
    // the bamboo grove behind
    for (const [x, w, n] of [[1, 2, 6], [7, 1, 3], [32, 1, 9], [36, 2, 4]]) { s.rect(x, 0, x + w, 31, 'G'); for (let y = n; y < 31; y += 9) s.rect(x, y, x + w, y, 'D'); }
    for (const [x, y, d] of [[10, 1, 1], [12, 4, 1], [30, 2, -1], [28, 0, -1], [18, 1, 1], [21, 3, -1]]) s.line(x, y, x + 3 * d, y + 2, 'G');
    s.band(32, 39, 'A').band(32, 32, 'N').px('N', [28, 35], [35, 34], [24, 38], [38, 36]);
    // the feed pipe and its drip
    const feed = part().rect(0, 6, 10, 7, 'Y').outline();
    feed.rect(0, 7, 10, 7, 'O').px('N', [10, 6]);
    // the tipping tube
    const tube = part();
    capsule(tube, 33, 8, 13, 20, 3, 'Y');
    tube.outline();
    tube.shade('Y', 'O');
    inlay(tube, 'YO', (t) => t.line(27.9, 8.5, 30.1, 12.3, 'O').line(19.5, 13.5, 21.7, 17.3, 'O').line(30, 8, 27, 10, 'W').line(21, 13.5, 17, 16, 'W'));
    rell(tube, 11.8, 20.7, 2.2, 3, -31, 'K');
    rell(tube, 11.8, 20.7, 1.2, 2.1, -31, 'N');
    const post = part().rect(24, 7, 26, 34, 'Y').outline();
    post.rect(26, 7, 26, 34, 'O').rect(24, 20, 26, 20, 'O').rect(24, 28, 26, 28, 'O').rect(24, 12, 26, 14, 'N').px('K', [25, 13]).px('W', [24, 8], [24, 9]);
    // the stone basin
    const basin = part().rrect(2, 26, 21, 36, 4, 'S').outline();
    basin.shade('S', 'V', { depth: 2 });
    basin.ell(11.5, 28.2, 7.6, 2.2, 'K').ell(11.5, 28.5, 6.6, 1.4, 'C').px('W', [3, 30], [3, 31], [4, 30]).px('V', [8, 33], [13, 32], [16, 34]);
    const pebbles = part().ell(31, 36.5, 3, 1.6, 'W').ell(36.5, 37.5, 2.2, 1.4, 'S').ell(27.5, 38, 2, 1.2, 'S').outline();
    s.draw(feed).draw(tube).draw(post).draw(basin).draw(pebbles);
    // water tipping out, and the splash
    s.curve([11.5, 22.5], [9.5, 24], [10, 28], 'W', 1.6).px('C', [11, 25], [11, 26], [11, 27], [12, 23]).px('W', [7, 26], [14, 26], [6, 25], [15, 25], [8, 28], [13, 28]);
    s.px('C', [11, 9], [11, 10], [11, 13]).px('W', [11, 11]);
    s.px('G', [1, 37], [2, 38], [0, 38], [22, 37], [23, 37], [22, 36], [23, 38]);
    return s.rows(32, 30, ['.M.M.', 'MMYMM', '.MMM.']).px('G', [34, 33], [35, 33], [31, 33]);
  }],

  ['hanging egg chair', () => {
    const s = scene(S, S, 'W');
    s.dots('S', 8, 8, { x0: 3, y0: 5, y1: 30 });
    s.band(34, 39, 'A').band(34, 34, 'N').ell(19.5, 37.2, 11, 1.4, 'N');
    s.rect(19, 0, 20, 4, 'K').px('S', [19, 1], [20, 1], [19, 3], [20, 3]);
    // a trailing plant in a hanging basket
    const plant = part();
    vine(plant, 2, 8, 29);
    vine(plant, 9, 8, 14, 3);
    const pot = part().rrect(3, 8, 8, 12, 1, 'N').circ(4, 6.5, 2, 'G').circ(7.5, 6.5, 2, 'G').circ(5.5, 5.5, 2.2, 'G').outline();
    pot.px('D', [4, 7], [7, 6], [6, 5]).px('A', [4, 9], [4, 10]).line(5.5, 0, 3, 3, 'K').line(5.5, 0, 8, 3, 'K');
    vine(pot, 6, 8, 20, 1);
    // the wicker pod
    const pod = part().ell(19.5, 18.5, 12.5, 14, 'A').outline();
    pod.where((x, y) => pod.get(x, y) === 'A' && ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0), 'N');
    pod.ell(19.5, 17.5, 9.5, 10.5, 'K').ell(19.5, 17.5, 8.5, 9.5, 'U');
    const back1 = part().circ(15.5, 19.5, 4.6, 'P').outline();
    crescent(back1, 'P', 'U', 15.5, 19.5, 4.2, 4.2, 1.4);
    back1.px('K', [15, 19]).px('W', [13, 17], [14, 16]);
    const back2 = part().circ(24, 20.5, 4, 'C').outline();
    crescent(back2, 'C', 'B', 24, 20.5, 3.6, 3.6, 1.4);
    back2.px('W', [22, 18], [23, 18], [22, 19]);
    const seat = part().ell(19.5, 26.5, 9, 3.6, 'M').outline();
    seat.shade('M', 'U').px('W', [13, 25], [14, 24], [15, 24]).px('U', [19, 26], [20, 26]);
    return s.draw(plant).draw(pot).draw(pod).draw(back1).draw(back2).draw(seat);
  }],
];
