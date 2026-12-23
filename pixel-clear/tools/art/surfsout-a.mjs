// Surf's Out, part one: on the beach. 44 x 44. A bright surf beach, from a blue morning to the torches at dusk.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// Leans a layer over: each row slides sideways by fn(y) pixels.
const lean = (l, fn) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x + Math.round(fn(y)), y, l.g[y][x]);
  return out;
};

// Recolours the `base` cells of l that fall inside whatever fn draws on a spare layer.
const inlay = (l, base, c, fn) => { const m = part(); fn(m); return l.where((x, y) => l.get(x, y) === base && m.get(x, y) !== null, c); };

// A flame: round at the foot (row `base`), tapering to a tip h pixels up, swaying a little on the way.
const flame = (l, cx, base, w, h, c, sway = 1) => l.where((x, y) => {
  const t = (base - y) / h;
  if (t < 0 || t > 1) return false;
  const hw = t < 0.3 ? (w / 2) * Math.sqrt(1 - ((0.3 - t) / 0.3) ** 2 * 0.75) : (w / 2) * (1 - (t - 0.3) / 0.7) ** 1.25;
  return Math.abs(x - (cx + Math.sin(t * 3.2) * sway * t)) <= hw;
}, c);

// A tuft of dune grass with its roots on row y.
const tuft = (l, x, y, c = 'G') => l.rows(x, y - 3, ['..' + c + '..', c + '.' + c + '.' + c, '.' + c + c + c + '.', '.' + c + c + c + '.']);

export const pictures = [
  ['lifeguard tower', () => {
    const s = scene(S, S, 'B');
    s.circ(3, 3, 5.5, 'Y').px('W', [2, 2], [3, 2], [2, 3]);
    s.cloud(6, 19, 11, 'W').cloud(40, 14, 9, 'W');
    s.band(29, 35, 'C').band(36, 43, 'A');
    s.rect(2, 31, 7, 31, 'W').rect(19, 32, 29, 32, 'W').rect(36, 31, 42, 31, 'W').rect(0, 35, 43, 35, 'W').rect(8, 34, 15, 34, 'W').rect(30, 34, 39, 34, 'W');
    s.ell(25, 41.6, 13, 1.1, 'N').px('N', [40, 38], [41, 38], [9, 42], [36, 43], [4, 43]);
    // railings and cross braces, as bare dark lines
    s.rect(9, 21, 14, 21, 'K').rect(9, 21, 9, 25, 'K').rect(12, 21, 12, 25, 'K').rect(35, 21, 38, 21, 'K').rect(38, 21, 38, 25, 'K');
    s.line(17, 30, 31, 39, 'K').line(31, 30, 17, 39, 'K');
    const legs = part().rect(15, 29, 16, 40, 'N').rect(32, 29, 33, 40, 'N').outline();
    legs.rect(15, 29, 15, 40, 'A').rect(32, 29, 32, 40, 'A');
    const ramp = part().poly([[9, 27], [13, 27], [6, 40], [2, 40]], 'A').outline();
    ramp.where((x, y) => ramp.get(x, y) === 'A' && y % 3 === 0, 'N');
    const cab = part().rect(16, 14, 33, 26, 'W').rect(16, 22, 33, 24, 'R').outline();
    cab.edge('W', 'S', 'r', { against: 'K' }).edge('R', 'U', 'r', { against: 'K' });
    cab.rect(25, 15, 32, 20, 'K').rect(26, 16, 31, 19, 'V').px('C', [26, 16], [27, 16], [26, 17]).px('B', [31, 19], [30, 19], [31, 18]);
    const ring = part().rows(17, 15, ['.RRWW.', 'RRRWWW', 'RRSSWW', 'WWSSRR', 'WWWRRR', '.WWRR.']).outline();
    const deck = part().rect(9, 27, 38, 28, 'A').outline();
    deck.rect(9, 28, 38, 28, 'N');
    const roof = part().poly([[13, 13], [36, 13], [33, 8], [16, 8]], 'R').outline();
    roof.edge('R', 'U', 'br', { against: 'K' }).rect(17, 8, 31, 8, 'M');
    const flag = part().rect(31, 1, 31, 7, 'S').rows(32, 1, ['RRRR.....', 'RRRRRRRRR', 'RRRRRRRRR', 'RRRRRRRRR', '....RRRRR']).outline();
    flag.px('U', [32, 4], [33, 4], [34, 4], [35, 4], [36, 5], [37, 5], [38, 5], [39, 5], [40, 5]).px('M', [32, 1], [33, 1], [34, 1]);
    return s.draw(legs).draw(ramp).draw(cab).draw(ring).draw(deck).draw(roof).draw(flag);
  }],

  ['striped beach huts', () => {
    const s = scene(S, S, 'C');
    s.circ(40, 4, 3.4, 'Y').cloud(14, 8, 9, 'W').cloud(28, 6, 8, 'W');
    s.band(38, 43, 'A');
    // one hut: striped front with a gable, a painted door, a thick roof and a little deck
    const hut = (x0, top, c, lo, roof, door, doorLo) => {
      const l = part(), mid = x0 + 5, eave = top + 7;
      l.rect(x0, eave, x0 + 10, 37, 'W');
      for (let k = 1; k <= 5; k++) l.rect(x0 + k, eave - k, x0 + 10 - k, eave - k, 'W');
      l.where((x, y) => l.get(x, y) === 'W' && [0, 1, 4, 5, 6, 9, 10].includes(x - x0), c);
      l.rect(x0 + 2, 25, x0 + 8, 37, 'K').rect(x0 + 3, 26, x0 + 7, 37, door).rect(x0 + 7, 26, x0 + 7, 37, doorLo);
      l.px('W', [mid, 28], [mid - 1, 29], [mid, 29], [mid + 1, 29], [mid, 30]).px('K', [x0 + 6, 33], [mid, eave - 2]);
      l.rect(x0 - 1, 38, x0 + 11, 39, 'N');
      for (let k = 0; k <= 6; k++) for (const sx of [-1, 1]) l.px(roof, [mid + sx * k, top + k], [mid + sx * k, top + k + 1]);
      l.outline();
      // shadow under the eaves, down the right side and along the deck
      l.where((x, y) => l.get(x, y - 1) === roof && l.get(x, y) === 'W', 'S').where((x, y) => l.get(x, y - 1) === roof && l.get(x, y) === c && roof !== c, lo);
      l.rect(x0 + 10, eave + 1, x0 + 10, 37, lo).rect(x0 - 1, 39, x0 + 11, 39, 'K').rect(x0 - 1, 38, x0 + 1, 38, 'A');
      return l;
    };
    const left = hut(3, 11, 'R', 'U', 'U', 'B', 'V'), right = hut(29, 11, 'B', 'V', 'V', 'Y', 'O'), mid = hut(16, 9, 'Y', 'O', 'O', 'R', 'U');
    tuft(s, -1, 38);
    tuft(s, 40, 38);
    return s.draw(left).draw(right).draw(mid);
  }],

  ['wetsuit on the line', () => {
    const s = scene(S, S, 'M');
    s.circ(31, 4, 3.4, 'Y').rect(3, 3, 9, 3, 'W').rect(6, 4, 13, 4, 'W').rect(19, 2, 24, 2, 'W').rect(36, 14, 39, 14, 'W');
    s.band(29, 33, 'B').band(34, 43, 'A').rect(0, 34, 43, 34, 'W');
    s.px('W', [5, 31], [6, 31], [7, 31], [26, 30], [27, 30], [28, 32], [29, 32], [39, 31], [40, 31]);
    const posts = part().rect(1, 6, 2, 40, 'N').rect(41, 5, 42, 40, 'N').outline();
    posts.rect(1, 6, 1, 40, 'A').rect(41, 5, 41, 40, 'A');
    const rope = part().curve([2, 8], [21, 15], [41, 7], 'K');
    const w = part().rect(14, 12, 18, 13, 'V').rrect(11, 14, 21, 29, 2, 'V').rect(11, 28, 15, 38, 'V').rect(17, 28, 21, 38, 'V');
    capsule(w, 10.5, 16, 6.5, 27, 1.7, 'V');
    capsule(w, 21.5, 16, 25.5, 27, 1.7, 'V');
    w.outline();
    inlay(w, 'V', 'C', (m) => m.poly([[11, 18], [16, 21], [21, 18], [21, 20], [16, 23], [11, 20]], 'C'));
    inlay(w, 'V', 'Y', (m) => m.line(11, 22, 16, 25, 'Y').line(16, 25, 21, 22, 'Y'));
    w.where((x, y) => w.get(x, y) === 'V' && (y >= 37 || (y >= 26 && (x < 10 || x > 22))), 'C');
    w.edge('V', 'B', 'l', { against: 'K' }).px('K', [15, 12], [16, 12], [17, 12]);
    w.shift(0, -1);
    const towel = part().rect(30, 10, 38, 31, 'W');
    towel.where((x, y) => towel.get(x, y) && (y - 10) % 7 < 3, 'C').where((x, y) => towel.get(x, y) === 'W' && [4, 5].includes((y - 10) % 7), 'R');
    towel.outline();
    towel.edge('W', 'S', 'r', { against: 'K' }).edge('C', 'B', 'r', { against: 'K' }).edge('R', 'U', 'r', { against: 'K' });
    for (let x = 30; x <= 38; x += 2) towel.px('W', [x, 32]).px('K', [x, 33]);
    const pegs = part().rect(12, 10, 12, 13, 'R').rect(20, 10, 20, 13, 'R').rect(32, 8, 32, 11, 'R').rect(36, 8, 36, 11, 'R').outline();
    s.ell(16, 41, 5, 1.2, 'C').px('W', [13, 41], [14, 41]).px('C', [13, 39], [19, 39]);
    tuft(s, 4, 41);
    tuft(s, 36, 42);
    return s.draw(posts).draw(rope).draw(w).draw(towel).draw(pegs);
  }],

  ['beach volleyball', () => {
    const s = scene(S, S, 'O');
    s.circ(7, 9, 4.6, 'Y').rect(33, 4, 41, 4, 'M').rect(36, 6, 43, 6, 'M').rect(34, 12, 40, 12, 'M');
    s.rect(14, 5, 17, 5, 'W').rect(13, 8, 17, 8, 'W').rect(14, 11, 17, 11, 'W');
    s.band(24, 29, 'B').band(30, 43, 'A');
    s.px('C', [1, 26], [2, 26], [3, 26], [15, 27], [16, 27], [17, 27], [40, 26], [41, 26], [42, 26]).rect(0, 29, 3, 29, 'W').rect(40, 29, 43, 29, 'W');
    s.px('N', [8, 36], [9, 36], [11, 39], [12, 39], [14, 42], [15, 42], [38, 42], [3, 41]);
    const net = part();
    for (let x = 8; x <= 35; x += 3) net.rect(x, 20, x, 29, 'W');
    for (let y = 22; y <= 28; y += 3) net.rect(6, y, 37, y, 'W');
    net.rect(6, 30, 37, 30, 'W').rect(6, 31, 37, 31, 'K');
    for (let y = 10; y <= 15; y++) net.px(y % 4 < 2 ? 'R' : 'W', [8, y], [35, y]);
    const poles = part().rect(4, 14, 5, 39, 'S').rect(38, 14, 39, 39, 'S').rect(6, 17, 37, 18, 'W').outline();
    poles.rect(4, 14, 4, 39, 'W').rect(38, 14, 38, 39, 'W').rect(6, 18, 37, 18, 'S');
    const ball = part().circ(25.5, 7.5, 6, 'W');
    const cut = (cx, cy, rx, ry, c) => ball.where((x, y) => ball.get(x, y) && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c);
    cut(18.5, 5.5, 5.5, 8, 'Y');
    cut(32.5, 10, 5.5, 8, 'B');
    ball.outline();
    ball.edge('W', 'S', 'br', { against: 'K' }).edge('B', 'V', 'br', { against: 'K' }).px('W', [21, 5], [21, 6]);
    const frog = part().ell(28, 36.5, 6, 5, 'G').circ(25, 30.5, 2.3, 'G').circ(31, 30.5, 2.3, 'G');
    capsule(frog, 23, 34, 20.5, 27, 1.2, 'G');
    capsule(frog, 33, 34, 35.5, 27, 1.2, 'G');
    frog.circ(20.5, 26.5, 1.6, 'G').circ(35.5, 26.5, 1.6, 'G').rect(24, 41, 26, 42, 'G').rect(30, 41, 32, 42, 'G');
    frog.outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).ell(28, 38.5, 3.2, 2.2, 'Y');
    frog.px('W', [24, 30], [30, 30]).px('K', [25, 30], [25, 31], [31, 30], [31, 31], [26, 35], [27, 36], [28, 36], [29, 36], [30, 35]);
    return s.draw(net).draw(poles).draw(ball).draw(frog);
  }],

  ['bonfire and marshmallows', () => {
    const s = scene(S, S, 'V');
    s.circ(37, 6, 4, 'W').circ(38.6, 5, 3.4, 'V');
    s.twinkle(5, 5, 'W').twinkle(27, 3, 'W').px('W', [12, 2], [17, 9], [2, 14], [41, 15], [31, 11], [9, 11]).px('Y', [20, 3], [3, 9], [42, 19], [14, 6]);
    s.band(22, 26, 'B').band(27, 43, 'A');
    s.px('C', [2, 24], [3, 24], [4, 24], [38, 23], [39, 23], [40, 23], [34, 25], [35, 25], [7, 23], [8, 23]);
    s.ell(21.5, 38.5, 19, 4.6, 'Y');
    const fire = part();
    flame(fire, 21.5, 35, 20, 29, 'R', 1.6);
    flame(fire, 14.5, 34, 8, 17, 'R', -1.2);
    flame(fire, 28.5, 34, 8, 19, 'R', 1.2);
    fire.outline();
    inlay(fire, 'R', 'O', (m) => { flame(m, 21.5, 35, 14, 22, 'O', 1.6); flame(m, 15.5, 34, 5, 11, 'O', -1); flame(m, 27.5, 34, 5, 13, 'O', 1); });
    inlay(fire, 'O', 'Y', (m) => flame(m, 21.5, 35, 9, 15, 'Y', 1.2));
    inlay(fire, 'Y', 'W', (m) => flame(m, 21.5, 35, 4, 8, 'W', 0.6));
    const log = (x0, y0, x1, y1, ex, ey) => {
      const l = capsule(part(), x0, y0, x1, y1, 2.2, 'N').outline();
      return l.edge('N', 'U', 'b', { against: 'K' }).circ(ex, ey, 1.5, 'A').px('N', [Math.round(ex), Math.round(ey)]);
    };
    const logA = log(9, 37, 32, 31, 9, 37), logB = log(11, 31, 34, 37, 34, 37);
    const stones = part();
    for (const [x, y] of [[5.5, 38], [10.5, 40.5], [16.5, 41.5], [23, 41.8], [29.5, 41.2], [35, 40], [39, 37.5]]) {
      stones.draw(bit((l) => l.circ(x, y, 2.2, 'S').outline().edge('S', 'V', 'br', { against: 'K' }).px('W', [Math.round(x) - 1, Math.round(y) - 1])));
    }
    // marshmallows on sticks, toasting side to the fire
    const stickL = part().line(2, 39, 8, 20, 'N').outline();
    const stickR = part().line(41, 39, 35, 20, 'N').outline();
    const mallowL = part().rows(7, 15, ['WWWA', 'WWAO', 'WWAO', 'WWWA', 'SSSA']).outline();
    const mallowR = part().rows(33, 15, ['AWWW', 'OAWW', 'OAWW', 'AWWW', 'ASSS']).outline();
    s.px('Y', [17, 5], [26, 4], [12, 11]).px('O', [22, 2], [30, 9], [14, 14], [29, 5]);
    return s.draw(fire).draw(stickL).draw(stickR).draw(mallowL).draw(mallowR).draw(logA).draw(logB).draw(stones);
  }],
];
