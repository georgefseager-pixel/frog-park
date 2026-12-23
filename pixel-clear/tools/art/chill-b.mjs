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
  const f = part(), at = (u) => bez(a, b, c, u), wide = (u) => k * (0.8 + 1.8 * Math.sin(Math.PI * (0.05 + 0.7 * u)));
  const dir = (u) => { const [x0, y0] = at(Math.max(0, u - 0.04)), [x1, y1] = at(Math.min(1, u + 0.04)), l = Math.hypot(x1 - x0, y1 - y0) || 1; return [(x1 - x0) / l, (y1 - y0) / l]; };
  const [tx, ty] = dir(0);
  for (const sg of [-1, 1]) capsule(f, a[0], a[1], a[0] - tx * 4.2 * k - ty * sg * 3 * k, a[1] - ty * 4.2 * k + tx * sg * 3 * k, 1 * k, base);
  const [fx, fy] = at(0.7), [ux, uy] = dir(0.7);
  for (const sg of [-1, 1]) capsule(f, fx - uy * sg * 1.6 * k, fy + ux * sg * 1.6 * k, fx - uy * sg * 3.7 * k - ux * 1.8 * k, fy + ux * sg * 3.7 * k - uy * 1.8 * k, 0.8 * k, base);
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
const vine = (l, x, y0, y1, sway = 0) => {
  for (let y = y0; y <= y1; y++) {
    const vx = x + Math.round(Math.sin(y / 2.2) * sway);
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
    s.rect(4, 32, 35, 32, 'W').rect(6, 33, 33, 33, 'B').rect(16, 35, 23, 35, 'W').rect(14, 38, 20, 38, 'B');
    // two more oranges bobbing in the pool
    const bob = part().circ(11.5, 35.5, 2.1, 'O').circ(28.5, 36.5, 2.1, 'O').outline();
    bob.px('N', [13, 36], [12, 37], [30, 37], [29, 38]).px('W', [10, 35], [27, 36]).px('G', [12, 33], [13, 33], [29, 34], [30, 34]);
    s.draw(bob).rect(9, 38, 14, 38, 'W').rect(26, 39, 31, 39, 'W');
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
    face.rect(16, 18, 23, 28, 'K').rect(17, 19, 22, 28, 'A').rect(18, 20, 21, 23, 'K').rect(19, 21, 20, 22, 'Y').px('K', [21, 25], [21, 26]).rect(22, 19, 22, 28, 'N');
    face.rect(10, 19, 14, 24, 'K').rect(11, 20, 13, 23, 'Y').px('W', [11, 20]);
    const roof = part().where((x, y) => { const t = 6.2 + Math.abs(x - 19.5) * 0.5; return x >= 5 && x <= 34 && y >= t && y < t + 4; }, 'U');
    roof.where((x, y) => roof.get(x, y) === 'U' && roof.get(x, y - 2) === null, 'W').outline();
    const towel = part().rect(26, 20, 28, 25, 'W').outline().rect(26, 21, 28, 21, 'C').rect(26, 24, 28, 24, 'C');
    const bucket = part().rect(32, 27, 35, 30, 'A').outline().rect(32, 28, 35, 28, 'N').px('K', [32, 25], [33, 24], [34, 24], [35, 25]);
    const jetty = part().rect(15, 30, 24, 37, 'A').rect(13, 34, 14, 38, 'N').rect(25, 34, 26, 38, 'N').outline();
    jetty.rect(15, 32, 24, 32, 'N').rect(15, 35, 24, 35, 'N');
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
    s.draw(pad(20.5, 27.8, 2.5)).draw(pad(2, 27, 2.4)).draw(pad(3, 37.5, 2.2));
    s.rows(18, 26, ['.M.M.', 'MMWMM', '.MYM.']);
    const k1 = koi([10, 32], [9, 21], [24, 21.5], 'O', [[0.3, 'W', 2.1], [0.66, 'W', 2.2, 1.2]]);
    const k2 = koi([34, 23], [35, 35], [19, 34], 'W', [[0.3, 'R', 2.1], [0.62, 'O', 2.3, -1], [0.9, 'R', 1.4, 1]]);
    s.draw(k1).draw(k2);
    return s.px('W', [28, 18], [29, 18], [30, 18], [14, 29], [15, 29], [2, 32], [3, 32], [4, 32], [31, 38], [32, 38], [33, 38], [12, 38], [13, 38]);
  }],

  ['bamboo fountain', () => {
    const s = scene(S, S, 'D');
    // the bamboo grove behind
    for (const [x, w, n] of [[1, 2, 6], [7, 1, 3], [32, 1, 9], [36, 2, 4]]) { s.rect(x, 0, x + w, 31, 'G'); for (let y = n; y < 31; y += 9) s.rect(x, y, x + w, y, 'D'); }
    for (const [x, y, d] of [[4, 9, 1], [4, 18, 1], [35, 14, -1], [35, 24, -1], [31, 2, -1], [9, 12, -1]]) s.line(x, y, x + 3 * d, y + 2, 'G');
    s.band(32, 39, 'A').band(32, 32, 'N').px('N', [28, 35], [35, 34], [24, 38], [38, 36]);
    // the feed pipe and its drip
    const feed = part().rect(0, 3, 9, 4, 'Y').outline();
    feed.rect(0, 4, 9, 4, 'O').px('N', [9, 3]);
    const post = part().rect(23, 4, 25, 34, 'Y').outline();
    post.rect(25, 4, 25, 34, 'O').rect(23, 20, 25, 20, 'O').rect(23, 28, 25, 28, 'O').px('W', [23, 5], [23, 6], [23, 16], [23, 17]);
    // the tipping tube, lashed to its post
    const tube = part();
    capsule(tube, 33, 6, 12, 17, 3, 'Y');
    tube.outline();
    tube.shade('Y', 'O');
    inlay(tube, 'YO', (t) => t.rect(23, 5, 25, 16, 'N').line(27.8, 6.3, 29.8, 10.1, 'O').line(19.4, 10.7, 21.4, 14.5, 'O').line(30.5, 5.8, 29, 6.6, 'W').line(21.5, 10.4, 18, 12.4, 'W').line(17, 13, 14, 14.6, 'W'));
    tube.px('K', [24, 10], [24, 11]);
    rell(tube, 11, 17.5, 2.2, 3, -27.6, 'K');
    rell(tube, 11, 17.5, 1.2, 2.1, -27.6, 'N');
    // the stone basin
    const basin = part().rrect(2, 26, 21, 36, 4, 'S').outline();
    basin.shade('S', 'V', { depth: 2 });
    basin.ell(11.5, 28.2, 7.6, 2.2, 'K').ell(11.5, 28.5, 6.6, 1.4, 'C').px('W', [3, 30], [3, 31], [4, 30]).px('V', [8, 33], [13, 32], [16, 34]);
    const pebbles = part().ell(31, 36.5, 3, 1.6, 'W').ell(36.5, 37.5, 2.2, 1.4, 'S').ell(27.5, 38, 2, 1.2, 'S').outline();
    s.draw(feed).draw(post).draw(tube).draw(basin).draw(pebbles);
    // water tipping out, and the splash
    s.rect(10, 20, 10, 28, 'W').rect(11, 20, 11, 28, 'C').px('W', [11, 20], [7, 26], [14, 26], [6, 24], [15, 24], [8, 28], [13, 28], [8, 24], [13, 23]);
    s.px('C', [10, 6], [10, 7], [10, 10]).px('W', [10, 8]);
    s.px('G', [1, 37], [2, 38], [0, 38], [22, 37], [23, 37], [22, 36], [23, 38]);
    return s.rows(32, 30, ['.M.M.', 'MMYMM', '.MMM.']).px('G', [34, 33], [35, 33], [31, 33]);
  }],

  ['hanging egg chair', () => {
    const s = scene(S, S, 'W');
    s.dots('S', 8, 8, { x0: 3, y0: 5, y1: 30 });
    s.band(34, 39, 'A').band(34, 34, 'N').ell(19.5, 37.2, 11, 1.4, 'N');
    s.rect(19, 0, 20, 4, 'K').px('S', [19, 1], [20, 1], [19, 3], [20, 3]);
    // trailing plants in hanging baskets
    const basket = (x, y, long, short) => {
      const b = part();
      vine(b, x - 1, y + 2, long);
      vine(b, x + 4, y + 2, short);
      const pot = part().rrect(x, y + 2, x + 4, y + 5, 1, 'N').circ(x + 0.5, y + 0.5, 1.9, 'G').circ(x + 3.5, y + 0.5, 1.9, 'G').circ(x + 2, y - 0.5, 2.1, 'G').outline();
      pot.px('D', [x + 1, y + 1], [x + 3, y], [x + 2, y - 1]).px('A', [x + 1, y + 3], [x + 1, y + 4]).line(x + 2, 0, x + 2, y - 4, 'K');
      return b.draw(pot);
    };
    const plant = basket(2, 7, 29, 13), pot = basket(33, 4, 13, 23);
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

  ['bean bag nook', () => {
    const s = scene(S, S, 'M');
    s.band(33, 39, 'A').band(33, 33, 'N').px('N', [26, 37], [27, 37], [28, 37], [33, 35], [34, 35], [35, 35]);
    s.ell(11, 37, 12.5, 2.4, 'P').ell(11, 37, 10, 1.2, 'W');
    // a leafy print on the wall
    const frame = part().rect(3, 2, 12, 10, 'W').outline();
    frame.rect(12, 3, 12, 10, 'S').rect(3, 10, 12, 10, 'S').rect(7, 4, 7, 9, 'D').px('G', [5, 8], [6, 8], [8, 7], [9, 7], [5, 6], [6, 6], [8, 5], [9, 5], [7, 3], [8, 3]).px('D', [6, 7], [8, 6], [6, 5]);
    // the bean bag: a big squashy pear with a dip to sit in
    const bag = part().ell(10.5, 28, 10, 7, 'C').ell(8.5, 21.5, 6.2, 5.2, 'C').outline();
    crescent(bag, 'C', 'B', 10.5, 26, 10.5, 10, 2.5);
    inlay(bag, 'C', (t) => t.curve([8, 17], [2.5, 23], [3, 31], 'B').curve([9, 17], [15, 19], [17, 25], 'B').arc(11, 29, 6, 2.2, 10, 170, 'B'));
    bag.px('W', [4, 21], [5, 20], [4, 22], [3, 28], [3, 29]);
    const book = part().rows(8, 23, ['WWWW.WWWW', 'WWWWKWWWW', 'PPPPKPPPP']).outline();
    book.px('S', [9, 24], [10, 24], [14, 24], [15, 24]);
    // two shelves of house plants
    const shelf = part().rect(21, 14, 39, 15, 'N').rect(21, 28, 39, 29, 'N').outline();
    shelf.rect(21, 14, 39, 14, 'A').rect(21, 28, 39, 28, 'A').px('K', [24, 17], [25, 17], [24, 18], [36, 17], [35, 17], [36, 18], [24, 31], [25, 31], [24, 32], [36, 31], [35, 31], [36, 32]);
    const p1 = part().rect(23, 10, 29, 10, 'W').rect(24, 11, 28, 13, 'W').circ(24.5, 7.3, 2.3, 'G').circ(28, 7, 2.3, 'G').circ(26.2, 5.2, 2.5, 'G').outline();
    p1.rect(28, 11, 28, 13, 'S').px('D', [25, 8], [27, 6], [29, 8], [26, 4], [24, 6], [28, 9]).px('Y', [25, 6], [27, 8]);
    const p2 = part().rect(31, 10, 37, 10, 'O').rect(32, 11, 36, 13, 'O').rect(32, 4, 33, 9, 'G').rect(34, 1, 35, 9, 'G').rect(36, 5, 37, 9, 'G').px('G', [32, 3], [35, 0], [37, 4]).outline();
    p2.rect(33, 4, 33, 9, 'D').rect(35, 1, 35, 9, 'D').rect(37, 5, 37, 9, 'D').px('Y', [32, 5], [32, 7], [34, 3], [34, 6], [36, 7]).rect(36, 11, 36, 13, 'N');
    const p3 = part().rect(24, 24, 30, 24, 'Y').rect(25, 25, 29, 27, 'Y').circ(25.5, 20.5, 1.7, 'G').circ(29.5, 20.5, 1.7, 'G').circ(27.5, 18.4, 1.9, 'G').outline();
    p3.rect(29, 25, 29, 27, 'O').px('D', [26, 21], [30, 21], [28, 19], [26, 22], [30, 22]).px('W', [25, 25]);
    const p4 = part().rect(32, 24, 38, 24, 'W').rect(33, 25, 37, 27, 'W');
    for (const [bx, by, ex, ey] of [[32, 17, 31.5, 21.5], [38, 17, 38.5, 21.5], [34, 16, 33.5, 17.5], [36, 16, 36.5, 17.5]]) p4.curve([35, 23.4], [bx, by], [ex, ey], 'G', 1.6);
    p4.outline();
    p4.px('D', [35, 22], [35, 21], [34, 19], [36, 19], [33, 20], [37, 20]).px('K', [34, 25], [36, 25], [35, 26]).rect(37, 25, 37, 27, 'S');
    s.draw(frame).draw(bag).draw(book).draw(shelf).draw(p1).draw(p2).draw(p3).draw(p4);
    return vine(s, 22, 11, 21);
  }],

  ['sun lounger', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 8, 9, 'W');
    // a hedge, the deck and the pool
    s.band(15, 20, 'G').band(19, 20, 'D');
    for (let x = 1; x < S; x += 5) s.circ(x, 15, 2.6, 'G');
    s.px('D', [2, 16], [8, 17], [13, 15], [27, 16], [33, 17], [38, 15]).px('M', [5, 16], [11, 14], [30, 15], [36, 17], [24, 17]);
    s.band(21, 32, 'W').band(32, 32, 'S').ell(21, 31, 14, 1, 'S');
    s.band(33, 39, 'B');
    for (const [x0, x1, y] of [[12, 19, 35], [26, 34, 36], [15, 21, 38], [31, 37, 38]]) s.rect(x0, y, x1, y, 'C');
    s.px('W', [22, 35], [23, 35], [36, 34], [37, 34], [13, 37]);
    // steps down into the water
    for (const x of [2, 7]) s.rect(x, 28, x, 36, 'K').rect(x + 3, 28, x + 3, 31, 'K').rect(x + 1, 27, x + 2, 27, 'K').rect(x, 33, x, 36, 'S');
    // the straw parasol
    const pole = part().rect(20, 6, 21, 30, 'N').outline();
    const thatch = part().poly([[20.5, 2], [3, 12], [38, 12]], 'Y').rect(19, 0, 22, 2, 'N');
    for (let x = 3; x <= 38; x++) { if (x % 3) thatch.set(x, 13, 'Y'); if (x % 3 === 1) thatch.set(x, 14, 'Y'); }
    thatch.outline();
    inlay(thatch, 'Y', (t) => {
      for (const x of [5, 9, 13, 17, 24, 28, 32, 36]) t.line(20.5 + (x - 20.5) * 0.62, 8.2, x, 12, 'O');
      for (const x of [14, 18, 23, 27]) t.line(20.5 + (x - 20.5) * 0.35, 4, 20.5 + (x - 20.5) * 0.75, 6.4, 'O');
      for (let x = 4; x <= 37; x += 3) t.px('O', [x, 14]);
    });
    // the lounger, with a pillow, a towel and a cold drink
    const legs = part().rect(12, 26, 33, 27, 'N').rect(14, 28, 15, 30, 'N').rect(30, 28, 31, 30, 'N').line(9, 21, 12, 26, 'N').outline();
    const bed = part();
    capsule(bed, 8.5, 17.5, 14.5, 24.3, 1.7, 'M');
    capsule(bed, 14.5, 24.3, 32.5, 24.3, 1.7, 'M');
    bed.outline();
    bed.swap('M', 'W', (x) => x % 4 < 2);
    const towel = part().rect(29, 22, 32, 28, 'B').outline().rect(29, 24, 32, 24, 'W').rect(29, 27, 32, 27, 'W');
    const table = part().rect(34, 26, 38, 26, 'N').rect(36, 27, 36, 30, 'N').rect(35, 30, 37, 30, 'N').rect(35, 22, 37, 25, 'O').outline();
    table.rect(35, 22, 37, 22, 'W').px('Y', [35, 24], [36, 23]).px('K', [37, 20], [37, 19], [38, 18]);
    return s.draw(pole).draw(thatch).draw(legs).draw(bed).draw(towel).draw(table);
  }],

  ['paddleboard', () => {
    const s = scene(S, S, 'A');
    s.band(11, 19, 'Y');
    s.rect(2, 3, 11, 3, 'W').rect(5, 4, 15, 4, 'W').rect(25, 6, 34, 6, 'W').rect(29, 7, 37, 7, 'W');
    s.circ(26.5, 19.5, 6.5, 'O');
    s.ell(4, 20, 10, 4.5, 'P').ell(37, 20, 7, 2.6, 'P');
    s.band(20, 39, 'C');
    // the sun's path across the still water
    for (const [x0, x1, y, c] of [[20, 33, 20, 'O'], [22, 31, 22, 'Y'], [24, 29, 24, 'O'], [23, 30, 26, 'Y']]) s.rect(x0, y, x1, y, c);
    // the board: a long oval, seen from above
    const co = Math.cos(-0.2), si = Math.sin(-0.2), bx = 19, by = 31;
    const uv = (x, y) => [(x - bx) * co + (y - by) * si, -(x - bx) * si + (y - by) * co];
    const oval = (x, y, grow = 0) => { const [u, v] = uv(x, y); return Math.abs(u / (16.5 + grow)) ** 2.6 + Math.abs(v / (4.3 + grow)) ** 2; };
    s.where((x, y) => oval(x - 1, y - 2) <= 1 && s.get(x, y) === 'C', 'B');
    const board = part().where((x, y) => oval(x, y) <= 1, 'W').outline();
    board.where((x, y) => board.get(x, y) === 'W' && oval(x, y, -1.5) > 1, 'M');
    board.where((x, y) => { const [u, v] = uv(x, y); return board.get(x, y) === 'W' && u > -12.5 && u < -0.5 && Math.abs(v) <= 1.9; }, 'S');
    board.where((x, y) => { const [u] = uv(x, y); return board.get(x, y) === 'W' && ((u > 8 && u < 9.6) || (u > 11 && u < 12.6)); }, 'M');
    // the paddle, laid across it
    const paddle = part().line(9, 21.5, 23, 32, 'N').line(7.6, 22.6, 10, 20.2, 'N');
    rell(paddle, 25.4, 33.9, 3.2, 2, 38, 'R');
    paddle.outline().px('M', [24, 33], [25, 34]);
    s.draw(board).draw(paddle);
    return s.rect(0, 26, 5, 26, 'W').rect(31, 33, 38, 33, 'W').rect(33, 37, 38, 37, 'W').rect(5, 38, 13, 38, 'W').rect(12, 23, 17, 23, 'W');
  }],

  ['porch swing', () => {
    const s = scene(S, S, 'M');
    s.band(11, 32, 'O');
    s.rect(8, 6, 15, 6, 'Y').rect(25, 5, 32, 5, 'Y').rect(28, 8, 34, 8, 'Y');
    s.circ(19.5, 15, 7.5, 'Y').circ(19.5, 15, 4.5, 'W');
    s.ell(4, 33, 9, 6, 'P').ell(35, 33.5, 9, 7, 'P');
    s.band(33, 39, 'N').band(33, 33, 'K').ell(19.5, 36.2, 12, 1.2, 'U');
    for (const x of [4, 13, 22, 31]) s.rect(x, 34, x, 39, 'U');
    // the porch: beam, posts and corner brackets
    const porch = part().rect(0, 0, 39, 2, 'W').rect(0, 0, 2, 32, 'W').rect(37, 0, 39, 32, 'W').poly([[3, 3], [8, 3], [3, 8]], 'W').poly([[36, 3], [31, 3], [36, 8]], 'W').outline();
    porch.rect(0, 2, 39, 2, 'S').rect(2, 3, 2, 32, 'S').rect(39, 3, 39, 32, 'S');
    s.draw(porch);
    for (const x of [7, 32]) for (let y = 4; y <= 19; y++) s.px(y % 2 ? 'K' : 'S', [x, y]);
    // the swing seat, in warm wood, with the sun going down behind it
    const bench = part().rect(7, 16, 32, 17, 'A').rect(8, 18, 31, 24, 'A').rect(6, 25, 33, 27, 'A').rect(5, 21, 8, 22, 'A').rect(31, 21, 34, 22, 'A').rect(5, 23, 6, 24, 'A').rect(33, 23, 34, 24, 'A').outline();
    for (let x = 9; x <= 30; x += 3) bench.rect(x, 18, x, 24, 'N');
    bench.rect(6, 27, 33, 27, 'N').rect(8, 18, 31, 18, 'N');
    const c1 = part().rrect(10, 19, 16, 25, 2, 'M').outline();
    c1.shade('M', 'U').px('W', [11, 20], [12, 20], [11, 21]).px('U', [13, 22]);
    const c2 = part().rrect(23, 19, 29, 25, 2, 'C').outline();
    c2.rect(24, 21, 28, 21, 'W').rect(24, 23, 28, 23, 'W');
    // a fern in a pot
    const fern = part().rect(32, 34, 36, 34, 'W').rect(33, 35, 35, 37, 'W');
    capsule(fern, 34, 32, 30.5, 29, 1.1, 'G');
    capsule(fern, 34, 32, 34, 28, 1.1, 'G');
    capsule(fern, 34.5, 32, 38, 29, 1.1, 'G');
    fern.outline().rect(35, 35, 35, 37, 'S');
    return s.draw(bench).draw(c1).draw(c2).draw(fern);
  }],

  ['mountain lake', () => {
    const s = scene(S, S, 'Y');
    s.circ(34, 4, 2.6, 'W').rect(2, 5, 8, 5, 'W').rect(20, 3, 26, 3, 'W');
    const peak = (ax, ay, l, r, snow) => {
      const p = part().poly([[ax, ay], [l, 20], [r, 20]], 'P');
      inlay(p, 'P', (t) => t.poly([[ax, ay], [r, 20], [ax + 6, 20], [ax + 2, ay + 7]], 'V'));
      inlay(p, 'PV', (t) => t.poly(snow, 'W'));
      return p.outline();
    };
    s.draw(peak(29, 6, 17, 42, [[29, 6], [24.3, 11.5], [26.5, 10.5], [28.5, 13], [30.5, 11], [32.5, 13], [34.1, 11.5]]));
    s.draw(peak(13, 2, -4, 30, [[13, 2], [6.9, 8.5], [9.5, 7.5], [11.5, 10], [13.5, 8], [16, 10.5], [18, 8], [19.1, 8.5]]));
    for (const [x, h] of [[0, 6], [3, 8], [6, 5], [34, 5], [37, 8], [40, 6]]) s.poly([[x, 20 - h], [x - 2.5, 20], [x + 2.5, 20]], 'D');
    s.rect(0, 20, 39, 20, 'D');
    // the still lake, with everything upside down in it
    s.band(21, 39, 'C');
    reflect(s, 21, 15, { P: 'P', V: 'V', W: 'W', D: 'D' }, { squash: 0.8, gap: 3 });
    s.rect(0, 37, 4, 37, 'B').rect(34, 38, 39, 38, 'B').rect(33, 31, 37, 31, 'B');
    // a rowing boat, and the jetty running out from the shore
    const boat = part().poly([[1, 30], [10, 30], [8.5, 33], [2.5, 33]], 'R').outline();
    boat.rect(1, 30, 10, 30, 'W').px('N', [5, 31], [6, 31]);
    const jetty = part().poly([[15, 27], [24, 27], [31, 39], [8, 39]], 'A').outline();
    inlay(jetty, 'A', (t) => t.rect(0, 29, 39, 29, 'N').rect(0, 32, 39, 32, 'N').rect(0, 36, 39, 36, 'N'));
    const posts = part().rect(13, 23, 14, 28, 'N').rect(25, 23, 26, 28, 'N').rect(10, 29, 11, 34, 'N').rect(28, 29, 29, 34, 'N').outline();
    posts.px('A', [13, 23], [25, 23], [10, 29], [28, 29]);
    return s.draw(boat).rect(3, 35, 8, 35, 'R').draw(jetty).draw(posts);
  }],

  ['pagoda', () => {
    const s = scene(S, S, 'A');
    s.circ(19.5, 15, 13.5, 'W');
    s.band(36, 39, 'G').band(36, 36, 'D').px('D', [10, 38], [11, 38], [28, 38], [29, 38], [19, 39], [20, 39]);
    s.px('M', [3, 14], [36, 13], [10, 12], [29, 11], [2, 21], [37, 20], [12, 4], [27, 5], [7, 29], [33, 28], [14, 2], [24, 3]);
    // three tiers, each with a wide roof that curls up at the corners
    const tower = part().rect(19, 1, 20, 5, 'Y').px('Y', [18, 3], [21, 3]);
    const roof = (rows, tipY) => { for (const [y, x0] of rows) tower.rect(x0, y, 39 - x0, y, 'V'); const x0 = rows[rows.length - 1][1] - 1; tower.px('V', [x0, tipY], [39 - x0, tipY]); };
    roof([[6, 17], [7, 14], [8, 11], [9, 9]], 8);
    tower.rect(15, 10, 24, 13, 'R');
    roof([[14, 13], [15, 10], [16, 7], [17, 5]], 16);
    tower.rect(12, 18, 27, 22, 'R');
    roof([[23, 10], [24, 7], [25, 4], [26, 2]], 25);
    tower.rect(9, 27, 30, 33, 'R').rect(6, 34, 33, 35, 'S').outline();
    tower.rect(15, 10, 24, 10, 'U').rect(12, 18, 27, 18, 'U').rect(9, 27, 30, 27, 'U').rect(24, 11, 24, 13, 'U').rect(27, 19, 27, 22, 'U').rect(30, 28, 30, 33, 'U');
    tower.rect(15, 13, 23, 13, 'Y').rect(12, 22, 26, 22, 'Y').rect(18, 11, 21, 12, 'W');
    tower.rect(14, 19, 17, 21, 'W').rect(22, 19, 25, 21, 'W').rect(14, 20, 17, 20, 'K').rect(22, 20, 25, 20, 'K');
    tower.rect(11, 29, 14, 31, 'W').rect(25, 29, 28, 31, 'W').rect(11, 30, 14, 30, 'K').rect(25, 30, 28, 30, 'K');
    tower.rect(17, 29, 22, 33, 'N').rect(18, 28, 21, 28, 'N').px('Y', [19, 31], [20, 31]).px('K', [12, 35], [20, 35], [27, 35]);
    tower.px('S', [17, 6], [18, 6], [14, 7], [13, 14], [14, 14], [10, 15], [10, 23], [11, 23], [12, 23], [7, 24]);
    // cherry blossom, in clouds at every corner
    const bloom = part();
    const puffs = [[2, 3, 3], [7, 2, 2.6], [2.5, 8.5, 2.4], [7.5, 6.5, 1.8], [1.5, 31, 3], [5, 35, 2.6], [1, 37.5, 2.6]];
    for (const [x, y, r] of puffs) bloom.circ(x, y, r, 'M');
    bloom.mirror(19.5).outline();
    for (const [x, y] of puffs) bloom.px('W', [Math.round(x - 1), Math.round(y - 1)], [Math.round(40 - x), Math.round(y - 1)]).px('U', [Math.round(x + 1), Math.round(y + 1)], [Math.round(38 - x), Math.round(y + 1)]);
    return s.draw(tower).draw(bloom);
  }],

  ['stepping stones', () => {
    const s = scene(S, S, 'C');
    // the far bank and its bushes
    s.where((x, y) => y <= 8.5 + Math.sin(x / 3.2) * 1.3, 'G');
    s.where((x, y) => s.get(x, y) === 'C' && s.get(x, y - 1) === 'G', 'D');
    for (const [x, y, r] of [[3, 1.5, 3.6], [11, 0.5, 3], [20, 1.5, 3.6], [29, 0.5, 3], [37, 1.5, 3.6]]) s.circ(x, y, r, 'D');
    s.px('M', [7, 5], [15, 4], [25, 5], [33, 4], [2, 2], [20, 1], [36, 2]).px('Y', [11, 6], [29, 6], [20, 7], [38, 7], [3, 7]);
    // the near bank
    s.ell(19.5, 46, 34, 10, 'G').arc(19.5, 46, 34, 10, 200, 340, 'D');
    s.px('D', [6, 38], [7, 37], [8, 38], [30, 38], [31, 37], [32, 38]);
    for (const [x, y] of [[14, 38], [25, 38]]) s.twinkle(x, y, 'W').px('Y', [x, y]);
    s.px('M', [2, 39], [20, 39], [37, 39]);
    // a couple of fish, deep down
    s.ell(32, 15, 2.4, 1, 'B').px('B', [35, 14], [35, 16]).ell(6, 20, 2.2, 1, 'B').px('B', [3, 19], [3, 21]);
    // the stones, small and far to big and near
    const stone = (x, y, rx, ry, h) => {
      s.ell(x + 1, y + h + 1.3, rx + 1, ry, 'B');
      const p = part().rect(Math.ceil(x - rx), Math.round(y), Math.floor(x + rx), Math.round(y + h), 'V').ell(x, y + h, rx, ry, 'V').ell(x, y, rx, ry, 'S').outline();
      p.px('W', [Math.round(x - rx * 0.55), Math.round(y - ry * 0.3)], [Math.round(x - rx * 0.55) + 1, Math.round(y - ry * 0.3) - (ry > 1.8 ? 1 : 0)]);
      s.draw(p).px('W', [Math.round(x - rx) - 3, Math.round(y + h)], [Math.round(x - rx) - 4, Math.round(y + h)], [Math.round(x + rx) + 3, Math.round(y) + 1]);
    };
    stone(22, 12, 3, 1.2, 1);
    stone(15.5, 15.5, 3.8, 1.6, 1);
    stone(23.5, 19.5, 4.8, 2, 1.5);
    stone(14, 24.5, 5.8, 2.5, 2);
    stone(24.5, 30.5, 6.8, 3, 2);
    s.px('G', [12, 24], [13, 23], [13, 24], [26, 30], [27, 30], [27, 29]);
    // reeds on one side, a lily on the other
    for (const [x, top] of [[2, 24], [5, 21], [8, 27]]) s.rect(x, top, x, 37, 'D').rect(x, top, x, top + 3, 'N').px('D', [x, top - 1]).line(x + 1, 37, x + 3, top + 7, 'G');
    const pad = part().circ(34.5, 24.5, 3, 'G');
    pad.poly([[34.5, 24.5], [39, 22], [39, 25]], '.').outline();
    pad.shade('G', 'D').rows(32, 22, ['.M.M.', 'MMWMM', '.MYM.']);
    return s.draw(pad);
  }],

  ['frog cloud', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 23, 8, 'W');
    // a far hill, and the near one with a path up it
    s.ell(37, 42, 15, 13, 'D');
    s.ell(19.5, 46, 32, 22, 'G').arc(19.5, 46, 32, 22, 200, 340, 'D');
    const path = part().poly([[13, 39], [21, 39], [20, 33], [21.5, 28], [20.5, 24.6], [19, 24.6], [18, 28], [15.5, 33]], 'A');
    s.draw(path).px('N', [14, 38], [17, 34], [19, 29]);
    s.px('D', [5, 33], [6, 32], [7, 33], [27, 30], [28, 29], [29, 30], [9, 38], [10, 37], [11, 38], [31, 37], [32, 36], [33, 37]);
    for (const [x, y] of [[4, 37], [11, 31], [26, 35], [36, 34]]) s.twinkle(x, y, 'W').px('Y', [x, y]);
    s.px('M', [8, 35], [14, 28], [24, 31], [30, 33], [35, 38], [2, 31]).px('Y', [16, 36], [23, 27], [29, 38], [7, 29]);
    // a little tree
    const tree = part().rect(34, 26, 35, 30, 'N').circ(34.5, 22.5, 3.4, 'G').outline();
    crescent(tree, 'G', 'D', 34.5, 22.5, 3, 3, 1.2);
    tree.px('Y', [33, 21]);
    s.draw(tree);
    // the cloud: two eye bumps, round cheeks and a big calm smile
    const cloud = part().circ(13, 6, 4.4, 'W').circ(26, 6, 4.4, 'W').ell(19.5, 11.5, 13, 6, 'W').circ(8.5, 13.5, 3.8, 'W').circ(30.5, 13.5, 3.8, 'W');
    cloud.where((x, y) => y > 17, '.').outline('B');
    cloud.shade('W', 'S').swap('W', 'S', (x, y) => y === 17);
    cloud.rect(12, 5, 13, 6, 'B').rect(26, 5, 27, 6, 'B');
    cloud.px('B', [14, 12], [15, 13], [16, 14], [17, 14], [18, 14], [19, 14], [20, 14], [21, 14], [22, 14], [23, 14], [24, 13], [25, 12]);
    cloud.rect(9, 13, 10, 13, 'M').rect(29, 13, 30, 13, 'M');
    return s.draw(cloud);
  }],

  ['foot spa', () => {
    const s = scene(S, S, 'G');
    s.band(21, 39, 'W').band(21, 21, 'S').rect(0, 28, 39, 28, 'S').rect(0, 35, 39, 35, 'S');
    for (const [x, y0, y1] of [[5, 22, 27], [19, 22, 27], [33, 22, 27], [12, 29, 34], [26, 29, 34], [5, 36, 39], [19, 36, 39], [33, 36, 39]]) s.rect(x, y0, x, y1, 'S');
    // steam
    for (const [x, y] of [[8, 12], [19, 11]]) s.curve([x, y], [x - 3, y - 3], [x, y - 5], 'W', 1.6).curve([x, y - 5], [x + 3, y - 7], [x + 1, y - 10], 'W', 1.6);
    s.px('W', [28, 4], [31, 10], [2, 5], [14, 3]);
    // the wooden tub
    const tx = 14.5;
    const tub = part().ell(tx, 19, 12.5, 5.2, 'N').ell(tx, 29.5, 11.5, 4.2, 'N').poly([[2, 19], [27, 19], [26, 29.5], [3, 29.5]], 'N').outline();
    inlay(tub, 'N', (t) => { for (let x = 4; x <= 25; x += 3) t.rect(x, 20, x, 34, 'U'); });
    tub.swap('N', 'U', (x) => x >= 24);
    inlay(tub, 'NU', (t) => t.arc(tx, 22.5, 12.3, 5.2, 5, 175, 'S').arc(tx, 27.5, 11.8, 4.6, 5, 175, 'S'));
    tub.ell(tx, 19, 12.5, 5.2, 'A').ell(tx, 19, 11, 4, 'U').ell(tx, 20, 10.5, 3.2, 'C');
    // petals and a flower on the water
    tub.px('M', [7, 19], [8, 19], [17, 21], [18, 21], [21, 19], [22, 19], [9, 22], [10, 22]).px('R', [15, 18], [16, 18], [6, 21], [20, 22], [21, 22], [23, 21]).px('W', [18, 19], [19, 19], [13, 22], [14, 22]);
    tub.rows(11, 19, ['.M.', 'MYM', '.M.']);
    // a candle, a rolled towel and a pair of slippers
    const candle = part().rect(34, 22, 36, 26, 'A').outline();
    candle.px('K', [35, 20]).rows(34, 17, ['.Y.', 'YYY', '.Y.']).px('W', [34, 23], [34, 24]);
    const towel = part().rect(31, 28, 38, 33, 'P').circ(31.5, 30.5, 3, 'P').outline();
    towel.rect(35, 28, 36, 33, 'W').rect(37, 33, 38, 33, 'U').px('U', [31, 29], [32, 29], [33, 30], [33, 31], [32, 32], [31, 32], [30, 31], [31, 30]);
    const slip = (x, y) => part().rows(x, y, ['.MMMM.', 'MWWWWM', 'MWWWWM', 'MMMMMM', '.MMMM.']).outline();
    return s.draw(tub).draw(candle).draw(towel).draw(slip(26, 35)).draw(slip(33, 35));
  }],

  ['two frogs meditating', () => {
    const s = scene(S, S, 'M');
    s.rect(1, 2, 8, 2, 'W').rect(4, 3, 11, 3, 'W').rect(29, 1, 37, 1, 'W').rect(32, 2, 39, 2, 'W');
    s.circ(19.5, 7.5, 6.6, 'Y');
    // a calm sea, with the sun's path down the middle
    s.band(7, 27, 'B');
    for (const [x0, x1, y] of [[15, 24, 8], [18, 21, 10], [19, 20, 12], [19, 20, 15], [19, 20, 18], [19, 20, 21], [19, 20, 24]]) s.rect(x0, y, x1, y, 'Y');
    for (const [x0, x1, y] of [[0, 4, 9], [34, 39, 8], [26, 30, 9], [8, 12, 8]]) s.rect(x0, y, x1, y, 'C');
    s.band(28, 39, 'A').band(28, 28, 'W').px('N', [19, 31], [20, 39], [0, 39], [39, 30]);
    const mats = part().rect(0, 33, 17, 37, 'P').rect(22, 33, 39, 37, 'M').outline();
    mats.rect(0, 36, 17, 36, 'W').rect(22, 36, 39, 36, 'W');
    s.draw(mats);
    // one frog, sitting cross-legged with paws on knees: `dye` colours him in, `rim` shades him
    const frog = (cx, dye, rim) => {
      const legs = part().ell(cx, 31, 8, 2.8, 'x').outline();
      const feet = part().ell(cx - 5.4, 33, 2.3, 1.3, 'x').ell(cx + 5.4, 33, 2.3, 1.3, 'x').outline();
      const body = part().ell(cx, 25.5, 6.2, 5.8, 'x').outline();
      const arms = part();
      for (const d of [-1, 1]) { capsule(arms, cx + d * 5.8, 22.5, cx + d * 6.8, 27.3, 1.5, 'x'); arms.circ(cx + d * 6.8, 28.2, 1.7, 'x'); }
      arms.outline();
      const head = part().ell(cx, 16, 8, 5.6, 'x').circ(cx - 4, 10.6, 3.1, 'x').circ(cx + 4, 10.6, 3.1, 'x').outline();
      for (const l of [legs, feet, body, arms, head]) { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.g[y][x] === 'x') l.g[y][x] = dye(x, y); rim(l); }
      body.ell(cx, 26.5, 3.8, 4.2, 'W');
      legs.line(cx - 4.5, 29.6, cx + 2.5, 32, 'K').line(cx + 4.5, 29.6, cx + 1.5, 30.6, 'K');
      feet.px('K', [Math.round(cx - 6.4), 33], [Math.round(cx - 4.4), 33], [Math.round(cx + 4.4), 33], [Math.round(cx + 6.4), 33]);
      return { legs, feet, body, arms, head };
    };
    // Cino: latte and cream, eyes shut, perfectly calm
    const cino = frog(9.5, () => 'A', (l) => l.edge('A', 'N', 'br', { against: 'K' }));
    cino.head.swap('A', 'W', (x, y) => ((x - 9.5) / 6.8) ** 2 + ((y - 21.5) / 3.2) ** 2 <= 1);
    cino.head.swap('A', 'N', (x, y) => y <= 8);
    inlay(cino.head, 'A', (t) => t.curve([3, 13], [1.5, 16], [4, 19], 'N').curve([16, 13], [17.5, 16], [15, 19], 'N').rows(8, 12, ['W.W', 'WWW', '.W.']));
    cino.head.px('K', [4, 10], [5, 11], [6, 11], [7, 10], [12, 10], [13, 11], [14, 11], [15, 10]);
    cino.head.px('K', [7, 17], [8, 18], [9, 18], [10, 18], [11, 18], [12, 17]).px('N', [9, 16], [10, 16]).rect(3, 17, 4, 17, 'M').rect(15, 17, 16, 17, 'M');
    inlay(cino.body, 'A', (t) => t.curve([4, 23], [5, 27], [4, 30], 'N').curve([15, 23], [14, 27], [15, 30], 'N'));
    // Gecko: pastel tie-dye, one eye open, trying his best
    const hue = ['C', 'G', 'C', 'P', 'G', 'P'];
    const tint = (x, y) => { const dx = x - 29.5, dy = y - 19, v = (Math.atan2(dy, dx) / (2 * Math.PI)) * hue.length + Math.hypot(dx, dy) / 4.4; return hue[((Math.floor(v) % hue.length) + hue.length) % hue.length]; };
    const gecko = frog(29.5, tint, (l) => l.edge('C', 'B', 'br', { against: 'K' }).edge('G', 'D', 'br', { against: 'K' }).edge('P', 'B', 'br', { against: 'K' }));
    gecko.head.circ(25.5, 10.8, 2.2, 'W').rect(24, 10, 25, 11, 'K').px('W', [24, 10]);
    gecko.head.px('K', [32, 10], [33, 11], [34, 11], [35, 10]);
    gecko.head.px('K', [27, 17], [28, 18], [29, 17], [30, 18], [31, 17]).rect(23, 17, 24, 17, 'M').rect(35, 17, 36, 17, 'M');
    for (const f of [cino, gecko]) s.draw(f.legs).draw(f.feet).draw(f.body).draw(f.arms).draw(f.head);
    return s;
  }],
];
