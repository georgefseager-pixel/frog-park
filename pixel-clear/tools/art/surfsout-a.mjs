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
  ['sun cream and goggles', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(36, 43, 'Y').band(36, 36, 'O').ell(18, 40.5, 12, 1.4, 'O').ell(32, 37.8, 10, 1, 'O');
    const b = part().rrect(8, 13, 22, 38, 3, 'O').poly([[10, 13], [13, 9], [17, 9], [20, 13]], 'O').rrect(11, 3, 19, 8, 1, 'W');
    b.outline();
    b.edge('O', 'R', 'br', { against: 'K', depth: 2 }).edge('W', 'S', 'br', { against: 'K' }).rect(11, 9, 19, 9, 'K');
    b.rect(9, 16, 9, 34, 'Y').px('Y', [10, 14], [10, 15], [12, 11]).rect(12, 6, 17, 6, 'S').px('W', [12, 4], [13, 4]);
    b.rrect(11, 18, 20, 33, 1, 'W');
    b.circ(15.5, 23, 2.4, 'Y').px('O', [15, 19], [16, 19], [15, 27], [16, 27], [11, 22], [11, 23], [20, 22], [20, 23], [12, 20], [19, 20], [12, 26], [19, 26]).px('O', [16, 24], [17, 23], [16, 25]);
    b.px('C', [12, 30], [13, 29], [14, 29], [15, 30], [16, 30], [17, 29], [18, 29], [19, 30], [12, 32], [13, 31], [14, 31], [15, 32], [16, 32], [17, 31], [18, 31], [19, 32]);
    const strap = part().arc(32, 30, 9, 11.5, 180, 360, 'M', 2).outline();
    strap.edge('M', 'U', 'r', { against: 'K' });
    const g = part().rrect(22, 27, 30, 34, 3, 'M').rrect(33, 27, 41, 34, 3, 'M').rect(30, 29, 33, 31, 'M').outline();
    g.edge('M', 'U', 'b', { against: 'K' });
    for (const x of [23, 34]) g.rrect(x, 28, x + 6, 33, 2, 'C').px('W', [x + 1, 30], [x + 2, 29], [x + 3, 29], [x + 1, 31]).px('B', [x + 5, 32], [x + 4, 32], [x + 5, 31]);
    return s.draw(b).draw(strap).draw(g);
  }],

  ['sand frog', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 7, 10, 'W').cloud(38, 5, 8, 'W');
    s.band(10, 30, 'B').band(31, 43, 'A').rect(0, 30, 43, 30, 'W');
    for (let x = 0; x < S; x++) if (x % 7 < 4) s.px('W', [x, 29]);
    s.rect(1, 14, 6, 14, 'W').rect(36, 16, 42, 16, 'W').rect(0, 22, 4, 22, 'W').rect(39, 23, 43, 23, 'W').rect(3, 18, 5, 18, 'C').rect(38, 20, 41, 20, 'C');
    const lump = (depth, fn) => bit((l) => { fn(l); l.edge('A', 'O', 'br', { depth }); });
    const f = part();
    f.draw(lump(2, (l) => l.ell(21.5, 29.5, 12.5, 9.5, 'A')));
    f.draw(lump(2, (l) => l.ell(9.5, 33, 4.5, 6, 'A')));
    f.draw(lump(2, (l) => l.ell(33.5, 33, 4.5, 6, 'A')));
    f.draw(lump(1, (l) => l.ell(13.5, 39, 5, 2.4, 'A')));
    f.draw(lump(1, (l) => l.ell(29.5, 39, 5, 2.4, 'A')));
    f.draw(lump(2, (l) => l.ell(21.5, 17.5, 11.5, 8, 'A')));
    f.draw(lump(1, (l) => l.circ(14, 10, 4.2, 'A')));
    f.draw(lump(1, (l) => l.circ(29, 10, 4.2, 'A')));
    f.outline();
    f.circ(14, 10, 1.7, 'N').circ(29, 10, 1.7, 'N').px('W', [13, 9], [28, 9], [11, 8], [26, 8], [12, 14], [13, 13]);
    f.arc(21.5, 16.5, 7, 4.5, 15, 165, 'N').px('N', [20, 15], [23, 15], [11, 40], [13, 40], [16, 40], [27, 40], [30, 40], [32, 40]);
    f.px('N', [17, 31], [26, 34], [21, 36], [8, 31], [35, 36], [27, 29]);
    // a necklace of shells
    for (let i = 0; i <= 12; i++) {
      const a = ((28 + i * 10.3) * Math.PI) / 180, x = Math.round(21.5 + 9 * Math.cos(a)), y = Math.round(23.5 + 4 * Math.sin(a));
      f.px(i % 2 ? 'W' : 'M', [x, y]);
      if (i % 2 === 0) f.px('M', [x, y + 1]);
    }
    const flag = part().rows(22, 1, ['RRRR.', 'RRRRR', 'RRRR.']).outline();
    flag.rect(21, 1, 21, 8, 'K');
    const spade = part().rect(41, 25, 41, 35, 'R').rect(40, 24, 42, 24, 'R').rect(40, 35, 42, 39, 'S').outline();
    s.rows(1, 39, ['.MMM.', 'MWMWM', '.MMM.']);
    return s.draw(flag).draw(f).draw(spade).ell(41, 40.5, 3, 1.4, 'A').px('O', [39, 41], [40, 41], [42, 41]);
  }],

  ['cool box', () => {
    const s = scene(S, S, 'Y');
    s.band(0, 3, 'B').band(4, 9, 'C').rect(0, 9, 43, 10, 'W');
    for (let x = 1; x < S; x += 5) s.circ(x, 10.5, 2.3, 'W');
    s.px('W', [1, 6], [2, 6], [3, 6], [40, 5], [41, 5], [42, 5], [0, 2], [1, 2], [41, 1], [42, 1]);
    s.px('O', [2, 17], [3, 17], [41, 20], [1, 27], [42, 30], [2, 35], [41, 15], [40, 36]).ell(21.5, 41, 19.5, 1.7, 'O');
    const lid = part().rrect(6, 1, 37, 20, 2, 'W').outline();
    lid.rrect(8, 3, 35, 20, 1, 'S').rect(9, 3, 34, 3, 'V').rect(36, 3, 37, 19, 'S');
    // bottles poking out of the ice, each leaning its own way
    const bottle = (cx, c, lo, cap, tilt) => {
      let l = part().rrect(cx - 3, 11, cx + 3, 21, 2, c).rect(cx - 1, 6, cx + 1, 10, c).rect(cx - 2, 4, cx + 2, 5, cap);
      l.px('W', [cx - 1, 7], [cx - 1, 8], [cx - 2, 12], [cx - 2, 13]);
      l = lean(l, (y) => (21 - y) * tilt).outline();
      return l.edge(c, lo, 'r', { against: 'K' });
    };
    const bottles = [bottle(12, 'G', 'D', 'Y', -0.13), bottle(22, 'O', 'R', 'R', 0.03), bottle(31, 'M', 'R', 'Y', 0.13)];
    const ice = part().rect(7, 18, 36, 22, 'W');
    for (const [x, y] of [[7, 15], [11, 14], [16, 16], [20, 15], [25, 16], [29, 14], [33, 15], [13, 17], [22, 17], [28, 18]]) {
      ice.draw(bit((l) => l.rrect(x, y, x + 4, y + 4, 1, 'W').edge('W', 'C', 'br')));
    }
    ice.outline();
    ice.px('C', [9, 20], [18, 20], [26, 20], [34, 20]);
    const box = part().rrect(5, 24, 38, 39, 2, 'B').rrect(4, 21, 39, 24, 1, 'W').outline();
    box.edge('B', 'V', 'br', { against: 'K', depth: 2 }).rect(5, 24, 38, 24, 'S').rect(39, 22, 39, 23, 'S');
    box.rect(7, 30, 36, 32, 'W').rect(35, 30, 36, 32, 'S').rect(6, 26, 6, 36, 'C').rect(7, 26, 7, 28, 'C');
    box.rect(19, 25, 24, 28, 'K').rect(20, 26, 23, 27, 'S');
    s.draw(lid);
    for (const b of bottles) s.draw(b);
    return s.draw(ice).draw(box);
  }],

  ['striped beach huts', () => {
    const s = scene(S, S, 'C');
    s.circ(40, 3, 3.4, 'Y').cloud(4, 6, 9, 'W').cloud(29, 4, 8, 'W');
    s.band(38, 43, 'A').px('N', [14, 41], [15, 41], [28, 42], [3, 42], [40, 41]).px('W', [9, 42], [10, 42], [34, 42], [22, 41]);
    // bunting strung from roof to roof
    const flags = ['R', 'Y', 'W'];
    for (const [p0, p1, p2] of [[[7, 9], [14, 14], [21, 7]], [[21, 7], [28, 14], [35, 9]]]) {
      s.curve(p0, p1, p2, 'K');
      [0.3, 0.5, 0.7].forEach((u, i) => {
        const v = 1 - u, x = Math.round(v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0]), y = Math.round(v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]);
        s.px(flags[i], [x, y + 1], [x + 1, y + 1], [x, y + 2]);
      });
    }
    // one hut: a striped front, a pitched roof, a little door and a step
    const hut = (x0, top, c, lo, roof, roofLo, door, doorLo) => {
      const l = part(), mid = x0 + 5, eave = top + 8;
      l.rect(x0, eave, x0 + 10, 37, c);
      for (const dx of [2, 5, 8]) l.rect(x0 + dx, eave, x0 + dx, 37, 'W');
      l.rect(x0 + 3, 28, x0 + 7, 37, 'K').rect(x0 + 4, 29, x0 + 6, 37, door).rect(x0 + 6, 29, x0 + 6, 37, doorLo);
      l.px('W', [mid, 31], [mid, 32]).px('K', [x0 + 6, 34]);
      l.poly([[mid, top], [x0 + 10, eave - 1], [x0, eave - 1]], roof);
      l.rect(x0, 38, x0 + 10, 38, 'N');
      l.outline();
      l.edge(roof, roofLo, 'r', { against: 'K' }).px('W', [mid - 1, top + 2], [mid - 2, top + 3]);
      l.rect(x0 + 10, eave, x0 + 10, 37, lo);
      for (let x = x0; x <= x0 + 9; x++) l.px(l.get(x, eave) === 'W' ? 'S' : lo, [x, eave]);
      return l;
    };
    const left = hut(2, 9, 'R', 'U', 'Y', 'O', 'B', 'V'), right = hut(30, 9, 'G', 'D', 'B', 'V', 'R', 'U'), mid = hut(16, 7, 'B', 'V', 'R', 'U', 'Y', 'O');
    tuft(s, -1, 39);
    tuft(s, 12, 39);
    tuft(s, 27, 39);
    tuft(s, 40, 39);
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

  ['flower garland', () => {
    const s = scene(S, S, 'P');
    s.cloud(6, 8, 10, 'M').cloud(39, 12, 9, 'M');
    s.band(30, 35, 'B').band(36, 43, 'A').rect(0, 35, 43, 35, 'W');
    s.px('W', [3, 32], [4, 32], [5, 32], [36, 31], [37, 31], [38, 31], [10, 33], [11, 33], [30, 33], [31, 33]);
    s.rows(4, 39, ['.R.', 'RYR', '.R.']).rows(36, 40, ['.M.', 'MYM', '.M.']).px('N', [11, 42], [31, 38], [40, 43], [2, 37]);
    const post = part().poly([[18, 43], [18, 31], [19, 20], [18, 9], [19, 3], [23, 2], [25, 5], [24, 12], [25, 22], [24, 32], [25, 43]], 'N').outline();
    post.edge('N', 'A', 'l', { against: 'K' }).edge('N', 'U', 'r', { against: 'K' });
    post.px('U', [21, 6], [21, 7], [22, 15], [22, 16], [22, 17], [21, 25], [21, 26], [22, 38], [22, 39], [22, 40], [20, 41]).px('A', [20, 4], [21, 4], [22, 4]);
    const top = post.clone();
    top.where((x, y) => y > 12, '.');
    // the garland: a leafy cord strung with blossoms, looped over the top of the post
    const cx = 21.5, cy = 20.5, r = 13, cols = ['M', 'W', 'R', 'Y', 'W', 'M', 'O'], lo = { M: 'R', W: 'S', R: 'U', Y: 'O', O: 'R' };
    const gar = part().arc(cx, cy, r, r, 0, 360, 'G', 3);
    for (let k = 0; k < 14; k++) {
      const a = Math.PI / 2 + (k * Math.PI) / 7, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r), c = cols[k % 7];
      gar.rect(x - 1, y - 2, x + 1, y + 2, c).rect(x - 2, y - 1, x + 2, y + 1, c);
      gar.px(c === 'Y' || c === 'O' ? 'R' : 'Y', [x, y]).px(lo[c], [x + 1, y + 2], [x + 2, y + 1], [x, y + 2]);
    }
    gar.outline();
    return s.draw(post).draw(gar).draw(top);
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
    poles.rect(4, 14, 4, 39, 'W').rect(38, 14, 38, 39, 'W').rect(6, 18, 37, 18, 'S').rect(4, 28, 5, 37, 'R').rect(38, 28, 39, 37, 'R');
    const ball = part().circ(25.5, 7.5, 6, 'W');
    const cut = (cx, cy, rx, ry, c) => ball.where((x, y) => ball.get(x, y) && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c);
    cut(18.5, 5.5, 5.5, 8, 'Y');
    cut(32.5, 10, 5.5, 8, 'B');
    ball.outline();
    ball.edge('W', 'S', 'br', { against: 'K' }).edge('B', 'V', 'br', { against: 'K' }).px('W', [21, 5], [21, 6]);
    const frog = part().ell(21.5, 36.5, 6, 5, 'G').circ(18.5, 30.7, 2.3, 'G').circ(24.5, 30.7, 2.3, 'G');
    capsule(frog, 16.5, 35.5, 12.5, 30.5, 1.1, 'G');
    capsule(frog, 26.5, 35.5, 30.5, 30.5, 1.1, 'G');
    frog.circ(12, 29.5, 1.7, 'G').circ(31, 29.5, 1.7, 'G').rect(18, 41, 20, 42, 'G').rect(23, 41, 25, 42, 'G');
    frog.outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).ell(21.5, 38.5, 3.2, 2.2, 'Y');
    frog.px('W', [18, 30], [24, 30]).px('K', [19, 30], [19, 31], [25, 30], [25, 31], [19, 35], [20, 36], [21, 36], [22, 36], [23, 36], [24, 35]);
    return s.draw(net).draw(poles).draw(ball).draw(frog);
  }],

  ['rubber dinghy', () => {
    const s = scene(S, S, 'A');
    s.band(0, 3, 'B').band(4, 8, 'C').rect(0, 8, 43, 9, 'W');
    for (let x = 2; x < S; x += 5) s.circ(x, 9.5, 2.3, 'W');
    s.px('W', [5, 1], [6, 1], [7, 1], [30, 2], [31, 2], [32, 2], [16, 5], [17, 5], [18, 5], [38, 5], [39, 5]);
    // everything on the boat is laid out flat, then turned a little
    const co = Math.cos(0.22), si = Math.sin(0.22);
    const T = (x, y) => [21.5 + (x - 21.5) * co - (y - 25) * si, 26.5 + (x - 21.5) * si + (y - 25) * co];
    const tube = (l, x0, y0, x1, y1, r, c) => capsule(l, ...T(x0, y0), ...T(x1, y1), r, c);
    const quad = (l, pts, c) => l.poly(pts.map(([x, y]) => T(x, y)), c);
    const boat = part();
    quad(boat, [[8, 19], [30, 19], [34, 25], [30, 31], [8, 31]], 'V');
    for (const y of [22.6, 27.4]) {
      boat.line(...T(10, y), ...T(26, y), 'A');
      capsule(boat, ...T(26, y), ...T(31, y), 1.2, 'W');
    }
    quad(boat, [[16, 19], [20, 19], [20, 31], [16, 31]], 'N');
    quad(boat, [[6, 19], [8, 19], [8, 31], [6, 31]], 'N');
    tube(boat, 7.5, 17, 28, 17, 3.4, 'O');
    tube(boat, 7.5, 33, 28, 33, 3.4, 'O');
    tube(boat, 28, 17, 36.5, 25, 3.4, 'O');
    tube(boat, 28, 33, 36.5, 25, 3.4, 'O');
    boat.outline();
    const near = (x, y, c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => boat.get(x + dx, y + dy) === c);
    boat.where((x, y) => 'VNAW'.includes(boat.get(x, y) || '-') && near(x, y, 'O'), 'K');
    boat.edge('O', 'R', 'br', { against: 'K', depth: 2 });
    for (const [x0, y0, x1, y1] of [[8, 15.6, 28, 15.6], [8, 31.6, 27, 31.6], [29, 16.2, 35, 21.5]]) {
      const [a, b] = T(x0, y0), [c, d] = T(x1, y1);
      inlay(boat, 'O', 'Y', (m) => m.line(a, b, c, d, 'Y'));
    }
    for (let x = 9; x <= 27; x += 3) { const [a, b] = T(x, 34.6); boat.px('W', [Math.round(a), Math.round(b)], [Math.round(a) + 1, Math.round(b)]); }
    boat.edge('N', 'A', 't');
    const shadow = boat.clone();
    shadow.where((x, y) => shadow.get(x, y) !== null, 'N').shift(1, 2);
    const peg = part().rect(40, 37, 41, 40, 'N').outline();
    s.curve([39, 31], [43, 34], [40, 38], 'K');
    s.px('N', [3, 38], [4, 38], [6, 40], [7, 40], [3, 42], [4, 42], [36, 14], [37, 14], [33, 17], [41, 20]).rows(27, 14, ['.MM.', 'MWMM', '.MM.']);
    return s.draw(shadow).draw(boat).draw(peg);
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
    const mallowL = part().rows(6, 15, ['.WWW.', 'WWWAO', 'WWWAO', 'WWWAO', '.SSA.']).outline();
    const mallowR = part().rows(33, 15, ['.WWW.', 'OAWWW', 'OAWWW', 'OAWWW', '.ASS.']).outline();
    s.px('Y', [17, 5], [26, 4], [12, 11]).px('O', [22, 2], [30, 9], [14, 14], [29, 5]);
    return s.draw(fire).draw(stickL).draw(stickR).draw(mallowL).draw(mallowR).draw(logA).draw(logB).draw(stones);
  }],

  ['barbecue', () => {
    const s = scene(S, S, 'C');
    s.band(27, 35, 'G').band(36, 43, 'A');
    for (let x = 1; x < S; x += 5) s.circ(x, 27, 2.6, 'G');
    s.dots('D', 5, 3, { x0: 1, y0: 28, y1: 34, only: 'G' });
    s.circ(4, 4, 2.3, 'W').circ(7, 2, 1.7, 'W').circ(21, 3, 2.2, 'W').circ(24.5, 1.5, 1.6, 'W').circ(38, 3, 2.3, 'W').circ(41, 6, 1.6, 'W');
    s.ell(21.5, 42, 17, 1.2, 'N');
    const cx = 21.5, cy = 16.5, rx = 18.5, ry = 8.5;
    const legs = part();
    capsule(legs, 10, 30, 6.5, 41, 0.9, 'S');
    capsule(legs, 33, 30, 36.5, 41, 0.9, 'S');
    legs.rect(21, 32, 22, 38, 'S').ell(21.5, 38.5, 5, 1.3, 'S').outline();
    const bowl = part().where((x, y) => y >= cy && ((x - cx) / rx) ** 2 + ((y - cy) / 17) ** 2 <= 1, 'R').ell(cx, cy, rx, ry, 'R').outline();
    bowl.edge('R', 'U', 'br', { against: 'K', depth: 2 }).arc(cx, cy, rx - 3, 14, 128, 162, 'M');
    bowl.ell(cx, cy, rx - 1, ry - 1, 'S').ell(cx, cy, rx - 2, ry - 2, 'K');
    const inGrill = (x, y, k = 2) => ((x - cx) / (rx - k)) ** 2 + ((y - cy) / (ry - k)) ** 2 <= 1;
    bowl.where((x, y) => bowl.get(x, y) === 'K' && inGrill(x, y) && x % 3 === 0, 'S');
    bowl.where((x, y) => bowl.get(x, y) === 'K' && inGrill(x, y, 8) && y % 2 === 0, 'U').px('O', [14, 16], [20, 14], [26, 16], [31, 16], [17, 17], [23, 22]);
    const corn = (x0, y0, x1, y1) => {
      const l = capsule(part(), x0, y0, x1, y1, 2.1, 'Y');
      l.poly([[x0 - 1, y0 - 2], [x0 - 5, y0 - 1], [x0 - 1, y0 + 2]], 'G').outline();
      l.where((x, y) => l.get(x, y) === 'Y' && x % 2 === 0 && y % 2 === 0, 'O');
      return l.edge('Y', 'O', 'b', { against: 'K' });
    };
    const skewer = (x0, y0, x1, y1, cols) => {
      const l = part().line(x0, y0, x1, y1, 'A');
      cols.forEach((c, i) => {
        const t = (i + 1.2) / (cols.length + 1.6), x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
        l.rect(x - 1, y - 1, x + 1, y + 1, c);
      });
      return l.outline();
    };
    s.draw(legs).draw(bowl);
    s.draw(corn(9, 13, 19, 11.5)).draw(corn(10, 20, 20, 19));
    return s.draw(skewer(23, 11, 40, 13.5, ['R', 'G', 'N', 'O', 'R'])).draw(skewer(22, 18.5, 39.5, 21.5, ['N', 'O', 'G', 'R', 'N']));
  }],

  ['tiki torches', () => {
    const s = scene(S, S, 'V');
    s.band(22, 25, 'P').band(26, 28, 'M').band(29, 30, 'O').band(31, 35, 'B').band(36, 43, 'N');
    s.px('M', [3, 32], [4, 32], [5, 32], [14, 34], [15, 34], [28, 33], [29, 33], [30, 33], [39, 32], [40, 32]).px('O', [11, 32], [12, 32], [25, 34], [26, 34], [32, 32]);
    s.px('W', [15, 3], [28, 2], [2, 12], [41, 9], [13, 18], [29, 19], [42, 20], [1, 20], [16, 12]).twinkle(31, 20, 'W').twinkle(14, 9, 'W');
    s.circ(21.5, 9, 8, 'P').circ(7.5, 17, 6, 'P').circ(35.5, 15, 6, 'P');
    // palm fronds hanging in at the top corners
    s.curve([0, 1], [7, 0], [13, 6], 'G').curve([43, 1], [36, 0], [30, 6], 'G');
    for (const [x, y] of [[2, 1], [4, 1], [6, 1], [8, 2], [10, 3], [12, 5]]) s.line(x, y, x - 1, y + 3, 'G').line(43 - x, y, 44 - x, y + 3, 'G');
    s.px('A', [3, 38], [4, 38], [13, 41], [14, 41], [28, 39], [29, 39], [40, 42], [16, 37], [30, 42]);
    const torch = (cx, y0, big) => {
      const l = part(), hw = big ? 5 : 3.5, pw = big ? 1.5 : 1;
      l.rect(Math.ceil(cx - pw), y0 + 7, Math.floor(cx + pw), 43, 'Y');
      l.poly([[cx - hw, y0], [cx + hw, y0], [cx + pw + 0.5, y0 + 7], [cx - pw - 0.5, y0 + 7]], 'N');
      flame(l, cx, y0 - 1, big ? 9 : 7, big ? 12 : 9, 'R', 1);
      l.outline();
      inlay(l, 'R', 'O', (m) => flame(m, cx, y0 - 1, big ? 6 : 4.4, big ? 8.5 : 6, 'O', 0.8));
      inlay(l, 'O', 'Y', (m) => flame(m, cx, y0 - 1, big ? 3.4 : 2, big ? 5 : 3.5, 'Y', 0.4));
      l.where((x, y) => l.get(x, y) === 'N' && (x + y) % 3 === 0, 'A').where((x, y) => l.get(x, y) === 'N' && y === y0, 'A');
      l.where((x, y) => l.get(x, y) === 'Y' && y > y0 && l.get(x + 1, y) === 'K', 'O').where((x, y) => l.get(x, y) === 'Y' && y > y0 + 9 && (y - y0) % 7 === 3, 'O');
      l.where((x, y) => 'YO'.includes(l.get(x, y) || '-') && y >= y0 + 7 && y <= y0 + 8, 'R');
      return l;
    };
    s.ell(7.5, 43, 4, 1, 'K').ell(35.5, 43, 4, 1, 'K');
    return s.draw(torch(7.5, 22, false)).draw(torch(35.5, 20, false)).draw(torch(21.5, 15, true));
  }],

  ['windbreak and picnic', () => {
    const s = scene(S, S, 'C');
    s.cloud(9, 5, 10, 'W').cloud(36, 4, 8, 'W');
    s.band(6, 12, 'B').band(13, 43, 'A');
    s.rect(4, 8, 9, 8, 'W').rect(19, 9, 25, 9, 'W').rect(33, 8, 39, 8, 'W').px('N', [1, 20], [42, 22], [1, 30], [42, 31], [2, 26], [41, 27]);
    // three panels of striped cloth, zigzagging between four poles
    const xs = [3, 15, 28, 40], tops = [12, 14, 12, 14], bands = ['R', 'W', 'Y', 'W', 'R'], dark = { R: 'U', W: 'S', Y: 'O' };
    for (let k = 0; k < 3; k++) {
      const p = part();
      for (let x = xs[k] + 1; x < xs[k + 1]; x++) {
        const top = Math.round(tops[k] + ((tops[k + 1] - tops[k]) * (x - xs[k])) / (xs[k + 1] - xs[k]));
        for (let y = top; y < top + 15; y++) { const c = bands[Math.floor((y - top) / 3)]; p.set(x, y, x >= xs[k + 1] - 3 ? dark[c] : c); }
      }
      s.draw(p.outline());
    }
    const poles = part();
    xs.forEach((x, i) => poles.rect(x, tops[i] - 3, x, tops[i] + 18, 'A'));
    poles.outline();
    const rug = part().poly([[4, 32], [39, 32], [43, 42], [0, 42]], 'W');
    rug.where((x, y) => rug.get(x, y) && Math.floor(x / 3) % 2 === 0 && Math.floor((y - 32) / 3) % 2 === 0, 'B');
    rug.where((x, y) => rug.get(x, y) === 'W' && (Math.floor(x / 3) + Math.floor((y - 32) / 3)) % 2 === 1, 'C');
    rug.outline();
    const ham = part().rrect(6, 27, 17, 35, 1, 'N').arc(11.5, 27, 4, 4.5, 180, 360, 'N').outline();
    ham.where((x, y) => ham.get(x, y) === 'N' && y >= 30 && (x + (y % 2) * 2) % 4 === 0, 'A').rect(6, 27, 17, 28, 'A').rect(6, 29, 17, 29, 'U').rect(17, 30, 17, 35, 'U').px('Y', [11, 29], [12, 29], [11, 30], [12, 30]);
    const flask = part().rect(22, 28, 25, 36, 'R').rect(22, 26, 25, 27, 'S').rect(28, 33, 30, 36, 'W').outline();
    flask.rect(22, 31, 25, 32, 'W').rect(25, 28, 25, 36, 'U').px('W', [22, 26], [23, 26]).rect(30, 33, 30, 36, 'S');
    const fruit = part().circ(34.5, 36.5, 2.2, 'O').circ(38.5, 38.5, 2.2, 'O').outline();
    fruit.px('Y', [34, 35], [38, 37]).px('R', [36, 38], [40, 40], [39, 40]);
    return s.draw(poles).draw(rug).draw(ham).draw(flask).draw(fruit);
  }],

  ['beach buggy', () => {
    const s = scene(S, S, 'Y');
    s.circ(35, 8, 5.5, 'W').rect(13, 5, 21, 5, 'O').rect(16, 7, 26, 7, 'O').rect(0, 15, 6, 15, 'O').rect(36, 17, 43, 17, 'O');
    s.band(23, 26, 'B').band(27, 43, 'A').px('W', [20, 24], [21, 24], [22, 24], [30, 25], [31, 25], [1, 25], [2, 25]);
    s.ell(38, 27, 9, 3.2, 'A');
    tuft(s, 37, 26);
    tuft(s, 41, 28);
    s.ell(22, 41.6, 20, 1.3, 'N').circ(1, 37, 2.2, 'W').circ(3.5, 39.5, 1.5, 'W').circ(0, 33, 1.4, 'W').px('N', [30, 43], [12, 43], [40, 37]);
    const cage = part().line(16, 24, 16, 10, 'S').line(16, 10, 8, 21, 'S').line(16, 10, 25, 13, 'S').outline();
    const screen = part().poly([[24, 13], [26, 13], [29, 22], [27, 22]], 'C').outline();
    screen.px('W', [25, 14], [26, 16]);
    const frog = part().circ(20.5, 19.5, 3.7, 'G').circ(18.6, 15.8, 1.6, 'G').circ(22.4, 15.8, 1.6, 'G').outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).px('K', [19, 16], [22, 16], [19, 20], [20, 21], [21, 21], [22, 20]);
    const body = part().poly([[3, 31], [3, 25], [6, 21], [14, 21], [17, 25], [25, 25], [27, 22], [36, 23], [41, 26], [41, 30], [39, 32], [4, 32]], 'M').outline();
    body.edge('M', 'R', 'br', { against: 'K', depth: 2 }).px('W', [6, 22], [7, 22], [8, 22], [5, 23], [28, 23], [29, 23], [30, 23]).rect(19, 28, 26, 28, 'W');
    body.px('Y', [39, 25], [40, 25], [39, 26], [40, 26]).px('W', [39, 25]);
    const pipes = part().rect(0, 27, 2, 28, 'S').outline();
    const wheel = (cx, cy, r) => {
      const l = part().circ(cx, cy, r, 'K');
      for (let a = 0; a < 360; a += 30) l.dab(cx + Math.cos((a * Math.PI) / 180) * (r + 0.4), cy + Math.sin((a * Math.PI) / 180) * (r + 0.4), 'K', 2);
      l.circ(cx, cy, r * 0.5, 'S').edge('S', 'V', 'br').px('W', [Math.floor(cx) - 1, Math.floor(cy) - 1], [Math.floor(cx), Math.floor(cy) - 1]).px('K', [Math.floor(cx), Math.floor(cy)], [Math.ceil(cx), Math.ceil(cy)]);
      return l.arc(cx, cy, r - 1.7, r - 1.7, 195, 250, 'S');
    };
    const whip = part().poly([[5, 3], [11, 5], [5, 7]], 'R').outline();
    whip.px('M', [6, 4], [7, 4]);
    s.line(5, 21, 4, 3, 'K');
    return s.draw(whip).draw(cage).draw(screen).draw(frog).draw(pipes).draw(body).draw(wheel(11.5, 33.5, 7)).draw(wheel(33.5, 34.5, 6));
  }],

  ['shaved ice stand', () => {
    const s = scene(S, S, 'C');
    s.twinkle(25, 14, 'W').px('W', [23, 20], [40, 13], [41, 24], [9, 11], [16, 12]);
    const poles = part().rect(0, 10, 1, 30, 'W').rect(42, 10, 43, 30, 'W').outline();
    poles.rect(1, 10, 1, 30, 'S').rect(43, 10, 43, 30, 'S');
    const aw = part();
    for (let x = 0; x < S; x++) aw.rect(x, 0, x, 6, Math.floor(x / 4) % 2 ? 'W' : 'R');
    for (let k = 0; k < 11; k++) aw.circ(k * 4 + 1.5, 7, 2.3, k % 2 ? 'W' : 'R');
    aw.outline();
    aw.where((x, y) => y === 6 && aw.get(x, y) === 'R', 'U').where((x, y) => y === 6 && aw.get(x, y) === 'W', 'S');
    const counter = part().rect(0, 31, 43, 33, 'A').rect(0, 35, 43, 43, 'N').rect(0, 30, 43, 30, 'K').rect(0, 34, 43, 34, 'K').rect(0, 33, 43, 33, 'O');
    for (const x of [8, 17, 26, 35]) counter.rect(x, 35, x, 43, 'U');
    ['R', 'Y', 'W', 'B', 'R', 'Y', 'W'].forEach((c, k) => counter.rows(1 + k * 6, 35, [c.repeat(5), '.' + c.repeat(3) + '.', '..' + c + '..']));
    counter.px('W', [3, 31], [4, 31], [5, 31], [6, 31], [20, 31], [21, 31]);
    // syrup bottles with pourers
    const syrup = (x, c, lo) => {
      const l = part().rrect(x, 17, x + 4, 29, 1, c).rect(x + 1, 14, x + 3, 16, c).rect(x + 2, 11, x + 2, 13, 'S').px('S', [x + 3, 11]);
      l.outline();
      return l.edge(c, lo, 'r', { against: 'K' }).rect(x, 22, x + 4, 24, 'W').px(c, [x + 2, 23]).px('W', [x + 1, 18], [x + 1, 19]);
    };
    // a rainbow shaved ice in a paper cup
    const ice = part().where((x, y) => y <= 22 && (x - 32.5) ** 2 + (y - 20) ** 2 <= 6.5 ** 2, 'Y');
    ice.where((x, y) => ice.get(x, y) && x + (y % 2) * 0.6 < 30.4, 'R').where((x, y) => ice.get(x, y) && x - (y % 2) * 0.6 > 34.6, 'B');
    ice.poly([[27, 23], [38, 23], [36, 29], [29, 29]], 'W');
    ice.outline();
    ice.edge('B', 'V', 'r', { against: 'K' }).edge('W', 'S', 'r', { against: 'K' }).where((x, y) => ice.get(x, y) === 'W' && y === 23, 'S').where((x, y) => ice.get(x, y) === 'W' && y === 26, 'M');
    ice.px('W', [29, 18], [28, 19], [32, 15], [33, 15], [36, 18], [31, 20]);
    s.line(36, 15, 39, 11, 'M').px('M', [39, 10]);
    return s.draw(poles).draw(aw).draw(counter).draw(syrup(4, 'R', 'U')).draw(syrup(11, 'Y', 'O')).draw(syrup(18, 'B', 'V')).draw(ice);
  }],
];
