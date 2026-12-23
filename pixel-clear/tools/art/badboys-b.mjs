// Bad Boys, part two: a night out causing trouble. 44 x 44. Cheeky, never nasty.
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

// Paints layer `src` onto `dst`, but only over cells of `dst` that are colour `only`.
const stencil = (dst, src, only) => {
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (dst.get(x, y) === only && src.get(x, y)) dst.set(x, y, src.get(x, y));
  return dst;
};

// A wrapped sweet: a fat middle with a twist of paper at each end, turned by deg.
const sweet = (cx, cy, deg, c, lo, k = 1) => {
  const l = part();
  for (const e of [-1, 1]) l.poly(turn([[cx + e * 2 * k, cy], [cx + e * 5.2 * k, cy - 2.3 * k], [cx + e * 5.2 * k, cy + 2.3 * k]], cx, cy, deg), c);
  rell(l, cx, cy, 2.9 * k, 2.2 * k, deg, c);
  l.outline().shade(c, lo);
  return l.px('W', [Math.round(cx) - 1, Math.round(cy) - 1]);
};

// A lollipop head: a disc of colour a with a spiral of colour b.
const lolly = (l, cx, cy, r, a, b) => l.where((x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  return d <= r && (((Math.atan2(y - cy, x - cx) + d * 1.25) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) < Math.PI;
}, b).where((x, y) => Math.hypot(x - cx, y - cy) <= r && l.get(x, y) !== b, a);

// A pointed sign board, five rows tall, from x0 to x1 about row y, pointing right (dir 1)
// or left (-1). `slope` leans it over in clean steps.
const board = (x0, x1, y, dir, c, lo, slope = 0) => {
  const flat = part(), tip = dir > 0 ? x1 : x0, tail = dir > 0 ? x0 : x1, mid = (x0 + x1) / 2;
  flat.rect(Math.min(tail, tip - dir * 2), y - 2, Math.max(tail, tip - dir * 2), y + 2, c).rect(tip - dir, y - 1, tip - dir, y + 1, c).px(c, [tip, y]).px('.', [tail, y]);
  const l = part();
  for (let yy = 0; yy < S; yy++) for (let x = 0; x < S; x++) if (flat.get(x, yy)) l.set(x, yy + Math.round((x - mid) * slope), c);
  return l.outline().shade(c, lo, { against: 'K', sides: 'b' });
};

// Brick courses over a box: lines of `line` colour, bw wide and bh tall, every other course offset.
const bricks = (l, x0, y0, x1, y1, line, bw = 8, bh = 4) => l.where((x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const row = Math.floor((y - y0) / bh);
  return (y - y0) % bh === bh - 1 || (x - x0 + (row % 2 ? bw / 2 : 0)) % bw === bw - 1;
}, line);

// A side-on chair: seat at row sy, w wide, with a back post on the left (-1), right (1) or none (0).
const chair = (x0, sy, w, back, c, lo, hi, legs = 6) => {
  const l = part().rect(x0, sy, x0 + w - 1, sy + 1, c).rect(x0 + 1, sy + 2, x0 + 1, sy + 1 + legs, c).rect(x0 + w - 2, sy + 2, x0 + w - 2, sy + 1 + legs, c);
  if (back) { const bx = back < 0 ? x0 : x0 + w - 1; l.rect(bx, sy - 9, bx, sy - 1, c).rect(Math.min(bx, bx - back * 2), sy - 9, Math.max(bx, bx - back * 2), sy - 8, c).px(c, [bx - back, sy - 5], [bx - back, sy - 4]); }
  return l.outline().rect(x0, sy + 1, x0 + w - 1, sy + 1, lo).rect(x0 + 1, sy, x0 + 4, sy, hi);
};

// A plastic lawn flamingo facing right, with its body centred on (bx, by).
const flamingo = (bx, by) => {
  const l = part().ell(bx, by, 5, 3.4, 'M').poly([[bx - 4, by - 1], [bx - 7, by + 1], [bx - 4, by + 2]], 'M');
  l.curve([bx + 3, by - 1], [bx + 7, by - 5], [bx + 3.5, by - 8], 'M', 2.2).curve([bx + 3.5, by - 8], [bx + 1.5, by - 10], [bx + 3.5, by - 12], 'M', 2.2).circ(bx + 4, by - 12.5, 1.9, 'M');
  l.px('W', [bx + 6, by - 13], [bx + 7, by - 13]).px('K', [bx + 7, by - 12], [bx + 8, by - 12]);
  l.outline();
  l.rect(bx - 1, by + 4, bx - 1, by + 12, 'K').rect(bx + 1, by + 4, bx + 1, by + 12, 'K');
  return l.shade('M', 'R', { against: 'K', sides: 'b' }).arc(bx - 0.5, by, 3.2, 2, 20, 190, 'R').px('K', [bx + 4, by - 13]).px('W', [bx - 2, by - 2], [bx - 1, by - 2]);
};

export const pictures = [
  ['muddled signpost', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 12, 'W').cloud(39, 20, 9, 'W');
    s.band(38, 43, 'G').band(38, 38, 'D');
    s.px('D', [3, 41], [4, 40], [34, 42], [35, 41], [12, 42]).px('W', [7, 41], [30, 40], [40, 42]).px('Y', [8, 41], [31, 40], [41, 42]);
    const pole = part().rect(20, 9, 22, 43, 'N').outline();
    const up = part().rect(19, 2, 23, 9, 'M').rect(20, 1, 22, 1, 'M').px('M', [21, 0]).outline();
    up.shade('M', 'R', { against: 'K', sides: 'r' });
    s.draw(pole).draw(up);
    s.draw(board(19, 41, 13, 1, 'R', 'U', -0.12));
    s.draw(board(1, 23, 19, -1, 'B', 'V', 0.1));
    s.draw(board(19, 40, 25, 1, 'Y', 'O', 0.15));
    s.draw(board(3, 23, 31, -1, 'G', 'D', -0.2));
    s.draw(board(20, 31, 36, 1, 'P', 'V', -0.5));
    return s.px('W', [21, 13], [21, 19], [21, 25], [21, 31], [21, 6]);
  }],

  ['wet cement', () => {
    const s = scene(S, S, 'S');
    s.band(0, 7, 'G').band(8, 8, 'K').band(9, 9, 'A').band(10, 10, 'N').band(11, 11, 'K').band(41, 41, 'K').band(42, 42, 'A').band(43, 43, 'N');
    s.px('D', [3, 2], [4, 1], [22, 5], [23, 4], [28, 2], [29, 1], [38, 5], [39, 4], [6, 6], [34, 6]).px('W', [8, 3], [33, 2], [41, 1]).px('Y', [8, 4], [33, 3], [41, 2]);
    for (const [x, y, n] of [[1, 14, 4], [27, 15, 3], [15, 30, 4], [1, 37, 3], [37, 23, 5]]) s.rect(x, y, x + n, y, 'W');
    const paw = ['...VV...', 'VV.VV.VV', 'VV....VV', '..VVVV..', '.VVVVVV.', '.VVVVVV.', '..VVVV..'], mini = ['..V..', 'V...V', '.VVV.', '.VVV.'];
    for (const [x, y] of [[7, 33], [1, 27], [12, 21], [6, 15]]) s.rows(x, y, paw).px('W', [x + 6, y + 6], [x + 7, y + 5], [x + 7, y + 4]);
    s.rows(11, 1, paw.map((r) => r.replace(/V/g, 'S')));
    for (const [x, y] of [[20, 36], [17, 32], [21, 28], [19, 24], [22, 20], [19, 16], [23, 12]]) s.rows(x, y, mini);
    const cone = part().poly([[32, 13], [34, 13], [40, 34], [26, 34]], 'O').rrect(24, 35, 42, 39, 1, 'O').outline();
    cone.where((x, y) => cone.get(x, y) === 'O' && ((y >= 18 && y <= 21) || (y >= 26 && y <= 29)), 'W');
    cone.shade('O', 'R', { against: 'K', sides: 'r', depth: 2 }).shade('W', 'S', { against: 'K', sides: 'r', depth: 2 }).rect(24, 39, 42, 39, 'R');
    cone.px('Y', [32, 15], [31, 17], [30, 22], [30, 23], [29, 24], [28, 31], [28, 32], [25, 36], [26, 36]);
    s.ell(33, 40, 10, 0.8, 'V');
    return s.draw(cone);
  }],

  ['smart scarecrow', () => {
    const s = scene(S, S, 'M');
    s.cloud(6, 13, 11, 'W').cloud(38, 10, 10, 'W');
    s.band(35, 43, 'G').band(35, 35, 'D');
    s.px('D', [3, 38], [4, 37], [9, 41], [10, 40], [34, 39], [35, 38], [40, 41], [41, 40], [6, 42], [37, 42]);
    const pole = part().rect(21, 30, 22, 43, 'N').outline();
    const hands = part()
      .poly([[6, 20], [1, 17], [3, 20], [0, 22], [3, 23], [1, 27], [6, 25]], 'Y')
      .poly([[37, 20], [42, 17], [40, 20], [43, 22], [40, 23], [42, 27], [37, 25]], 'Y').outline();
    hands.px('O', [4, 22], [5, 23], [39, 22], [38, 23], [5, 21], [38, 21]);
    const legs = part().rect(14, 33, 20, 39, 'V').rect(23, 33, 29, 39, 'V')
      .poly([[14, 40], [20, 40], [21, 43], [19, 41], [17, 43], [15, 41], [13, 43]], 'Y').poly([[23, 40], [29, 40], [30, 43], [28, 41], [26, 43], [24, 41], [22, 43]], 'Y').outline();
    legs.edge('V', 'B', 'l', { against: 'K' });
    const coat = part().poly([[13, 19], [30, 19], [31, 35], [12, 35]], 'V').rect(5, 20, 14, 26, 'V').rect(29, 20, 38, 26, 'V').outline();
    coat.edge('V', 'B', 'tl', { against: 'K' }).rect(5, 20, 6, 26, 'W').rect(37, 20, 38, 26, 'W');
    coat.poly([[17, 19], [26, 19], [21.5, 28]], 'W').line(16, 19, 21, 29, 'B').line(27, 19, 22, 29, 'B');
    coat.rows(18, 20, ['RR...RR', 'RRRKRRR', 'RRRKRRR', 'RR...RR']);
    coat.px('Y', [21, 31], [22, 31], [21, 34], [22, 34]).rect(25, 26, 29, 26, 'B').px('W', [26, 25], [27, 25], [28, 25], [27, 24]);
    const straw = part().poly([[17, 17], [12, 18], [15, 19], [12, 21], [17, 20]], 'Y').poly([[26, 17], [31, 18], [28, 19], [31, 21], [26, 20]], 'Y')
      .poly([[15, 7], [12, 8], [14, 9], [12, 11], [15, 11]], 'Y').poly([[28, 7], [31, 8], [29, 9], [31, 11], [28, 11]], 'Y').outline();
    const head = part().circ(21.5, 11.5, 7, 'A').outline();
    head.shade('A', 'N');
    head.rect(17, 10, 18, 11, 'K').rect(25, 10, 26, 11, 'K').px('W', [17, 10], [25, 10]).px('O', [21, 12], [22, 12], [21, 13], [22, 13], [23, 13]);
    head.px('K', [17, 14], [18, 15], [19, 16], [20, 16], [21, 16], [22, 16], [23, 16], [24, 16], [25, 15], [26, 14], [20, 15], [23, 15]);
    head.px('R', [15, 13], [16, 13], [27, 13], [28, 13]);
    const hat = part().rect(15, 0, 28, 4, 'K').rect(12, 5, 31, 6, 'K').rect(15, 3, 28, 4, 'R').px('W', [16, 0], [16, 1], [17, 0]);
    s.draw(pole).draw(hands).draw(legs).draw(coat).draw(straw).draw(head).draw(hat);
    return s.rows(31, 13, ['..KKK..', '.KKWKOO', 'KKKKKK.', 'KKKKKK.', '.KKKK..', '..O.O..']);
  }],

  ['flamingo garden', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 6, 9, 'W').cloud(38, 5, 8, 'W');
    s.band(16, 43, 'G').band(16, 16, 'D');
    s.poly([[20, 17], [23, 17], [27, 43], [16, 43]], 'A');
    s.px('D', [3, 24], [4, 23], [40, 25], [41, 24], [30, 40], [31, 39], [12, 41], [13, 40], [26, 19], [8, 21]);
    for (let x = 0; x < S; x += 3) if (x < 11 || x > 32) s.rect(x, 11, x + 1, 15, 'W').px('S', [x + 1, 13], [x + 1, 14], [x + 1, 15]);
    s.rect(0, 13, 10, 13, 'S').rect(33, 13, 43, 13, 'S');
    const house = part().rect(13, 8, 30, 15, 'W').poly([[10, 8], [21.5, 2], [33, 8]], 'R').outline();
    house.shade('R', 'U', { against: 'K', sides: 'b' }).rect(20, 10, 23, 15, 'B').px('Y', [22, 13]).rect(15, 10, 17, 12, 'Y').rect(26, 10, 28, 12, 'Y').rect(13, 15, 30, 15, 'S');
    const mid = ['....MMW', '....MMK', '....M..', '...MM..', '.MMMM..', 'MMMMMM.', '.MMMM..', '..K.K..', '..K.K..', '..K.K..'], tiny = ['..MM', '..M.', 'MMM.', 'MMM.', '.K..', '.K..'];
    const flock = part().rows(19, 20, mid).rows(1, 17, tiny).rows(26, 0, tiny).outline();
    const flock2 = part().rows(19, 32, mid).rows(1, 17, tiny).outline();
    flock2.flipX();
    return s.draw(house).draw(flock).draw(flock2).draw(flamingo(9, 30)).draw(flamingo(9, 31).flipX());
  }],

  ['treehouse hideout', () => {
    const s = scene(S, S, 'O');
    s.circ(6.5, 38, 8, 'Y');
    s.band(40, 43, 'D').band(40, 40, 'G');
    s.rows(1, 3, ['K.K', '.K.']).rows(39, 4, ['K.K', '.K.']);
    const crown = part().circ(9, 18, 8.5, 'G').circ(21.5, 11, 11, 'G').circ(34, 18, 8.5, 'G').ell(21.5, 23, 18, 8, 'G').outline();
    crown.shade('G', 'D', { depth: 2 });
    for (const [x, y] of [[6, 14], [13, 8], [30, 7], [36, 13], [4, 22], [38, 23], [15, 15], [28, 15]]) crown.arc(x, y, 2.5, 2, 20, 160, 'D');
    crown.px('Y', [5, 13], [6, 12], [14, 5], [15, 4], [16, 4], [3, 19]);
    const trunk = part().poly([[17, 34], [26, 34], [27, 40], [30, 43], [13, 43], [16, 40]], 'N');
    capsule(trunk, 18, 39, 9, 34, 1, 'N');
    capsule(trunk, 25, 39, 34, 34, 1, 'N');
    trunk.outline();
    trunk.shade('N', 'U', { against: 'K', sides: 'r', depth: 2 }).rect(18, 36, 18, 41, 'A').px('A', [17, 42], [19, 39]).px('K', [22, 38], [23, 38], [22, 39]);
    const deck = part().rect(4, 32, 39, 33, 'N').outline();
    deck.rect(4, 32, 39, 32, 'A');
    const hut = part().rect(9, 21, 34, 31, 'A').outline();
    for (const x of [13, 17, 21, 25, 29, 33]) hut.rect(x, 21, x, 31, 'N');
    hut.rect(9, 21, 34, 21, 'N');
    hut.rect(11, 23, 20, 30, 'N').rect(12, 24, 19, 29, 'K').px('R', [13, 26], [14, 26], [13, 27], [14, 27], [17, 26], [18, 26], [17, 27], [18, 27]);
    hut.rect(23, 23, 32, 31, 'K').rect(24, 24, 31, 31, 'N').rect(31, 24, 31, 31, 'U');
    hut.circ(27.5, 27.5, 2.6, 'R').rect(26, 27, 29, 28, 'W');
    const roof = part().poly([[4, 21], [21.5, 9], [39, 21]], 'P').outline();
    roof.where((x, y) => roof.get(x, y) === 'P' && y % 3 === 1 && (x + (y % 2) * 2) % 4 === 0, 'V');
    roof.shade('P', 'V', { against: 'K', sides: 'b' });
    roof.where((x, y) => x < 20 && roof.get(x, y) === 'P' && roof.get(x - 1, y) === 'K', 'M');
    const flag = part().rect(22, 0, 22, 9, 'S').outline();
    flag.rows(23, 0, ['KKKKKKKKKKK', 'KWKKWWWKKWK', 'KKWWWWWWWKK', 'KKKWKWKWKKK', 'KKKWWWWWKKK', 'KKWKWKWKWKK', 'KWKKKKKKKWK', 'KKKKKKKKKKK']);
    s.draw(crown).draw(trunk).draw(deck).draw(hut).draw(roof).draw(flag);
    for (let y = 34; y <= 43; y++) s.px('W', [35, y], [39, y]);
    for (const y of [36, 39, 42]) s.rect(35, y, 39, y, 'W');
    return s;
  }],

  ['sack of sweets', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2, y1: 34 });
    s.band(37, 43, 'V').band(37, 37, 'K');
    const sack = part().ell(21.5, 29, 15, 10.5, 'A').poly([[8, 26], [35, 26], [32, 16], [11, 16]], 'A').ell(21.5, 15.5, 12, 3.4, 'A')
      .rrect(8, 34, 35, 40, 3, 'A').poly([[9, 36], [4, 41], [10, 40]], 'A').poly([[34, 36], [39, 41], [33, 40]], 'A').outline();
    sack.shade('A', 'N', { depth: 2 });
    sack.px('W', [10, 28], [10, 29], [11, 26], [11, 25]);
    sack.ell(21.5, 15.5, 11, 2.5, 'N');
    // the cord that was meant to keep it shut
    sack.curve([10, 20], [21.5, 25], [33, 20], 'N', 2).circ(27.5, 23, 1.6, 'N').curve([27, 24], [26, 28], [28, 31], 'N').curve([28, 24], [31, 27], [31, 30], 'N').px('K', [28, 32], [31, 31]);
    // what will not fit in
    const pile = part();
    const cane = part().line(24, 17, 24, 6, 'W', 3).arc(27, 6, 3, 3.2, 180, 360, 'W', 3).line(30, 6, 30, 8, 'W', 3).outline();
    cane.where((x, y) => cane.get(x, y) === 'W' && (((x + y) % 4) + 4) % 4 < 2, 'R');
    const l1 = part().rect(13, 11, 14, 17, 'W').circ(11, 7.5, 6.5, 'M').outline();
    lolly(l1, 11, 7.5, 6.5, 'M', 'W');
    pile.draw(cane).draw(l1).draw(sweet(33.5, 11, -30, 'P', 'V', 1.4)).draw(sweet(18, 13.5, 15, 'B', 'V'));
    pile.draw(bit((l) => l.circ(22, 15, 2.2, 'Y').circ(28.5, 14.5, 2.2, 'R').outline().px('W', [21, 14], [28, 13]).px('O', [23, 16], [22, 17], [23, 15])));
    pile.where((x, y) => pile.get(x, y) && y > 15 && ((x - 21.5) / 11) ** 2 + ((y - 15.5) / 2.5) ** 2 > 1, '.');
    // and what has already escaped
    const loose = part().draw(sweet(6, 34, 35, 'M', 'R')).draw(sweet(36, 27, -40, 'Y', 'O'));
    const l3 = part().line(30, 41, 33, 40, 'W').circ(36.5, 38, 3.4, 'R').outline();
    lolly(l3, 36.5, 38, 3.4, 'R', 'W');
    loose.draw(l3).draw(bit((l) => l.circ(3, 40.5, 2, 'C').circ(12.5, 41, 1.7, 'B').outline().px('W', [2, 39], [12, 40])));
    return s.draw(sack).draw(pile).draw(loose);
  }],

  ['bedsheet rope', () => {
    const s = scene(S, S, 'V');
    s.px('W', [36, 3], [41, 15], [35, 22], [40, 28], [37, 33], [42, 2]).twinkle(38, 20, 'W');
    s.circ(38.5, 8, 4, 'Y').circ(40.2, 6.6, 3.5, 'V');
    s.rect(0, 0, 32, 43, 'P');
    for (const [x, y] of [[1, 20], [25, 22], [2, 29], [24, 35], [0, 37], [8, 24]]) s.rows(x, y, ['VVVVVV', '...V..', 'VVVVVV']);
    for (const [x, y] of [[26, 18], [10, 33], [26, 29], [28, 39], [9, 39], [11, 19]]) s.rows(x, y, ['VVVV', '.V..']);
    s.rect(30, 0, 32, 43, 'V').rect(33, 0, 33, 43, 'K');
    s.band(41, 43, 'D');
    s.circ(39, 41, 5, 'D').circ(35, 42, 3, 'D').px('G', [37, 38], [38, 37], [36, 40], [40, 39], [41, 38]);
    s.circ(3, 42, 4, 'D').px('G', [2, 39], [3, 39], [1, 41], [5, 41]);
    const win = part().rect(3, 1, 28, 15, 'W').outline();
    win.rect(5, 3, 26, 14, 'Y').rect(5, 8, 26, 8, 'W').rect(15, 3, 16, 7, 'W').rect(28, 2, 28, 14, 'S');
    win.rect(5, 9, 6, 14, 'M').rect(25, 9, 26, 14, 'M').px('M', [7, 9], [24, 9]).px('W', [7, 4], [8, 4], [7, 5], [18, 4], [19, 4], [18, 5]);
    const frog = part().rows(6, 8, ['.GG...GG.', 'GWWG.GWWG', 'GWKGGGWKG', 'GGGGGGGGG', 'GGGGGGGGG', 'GMKGGGKMG', 'GGGKKKGGG']).outline();
    frog.edge('G', 'D', 'r', { against: 'K' });
    const sill = part().rect(1, 15, 30, 16, 'W').outline();
    sill.rect(1, 16, 30, 16, 'S');
    // four sheets knotted end to end
    const cx = (y) => Math.round(19.5 + 1.3 * Math.sin((y - 10) / 8)), col = (y) => (y <= 18 ? 'W' : y <= 27 ? 'M' : y <= 36 ? 'C' : 'W');
    const rope = part();
    for (let y = 9; y <= 41; y++) rope.rect(cx(y) - 1, y, cx(y) + 1, y, col(y));
    rope.where((x, y) => rope.get(x, y) === 'M' && y % 2 === 0 && x === cx(y), 'W').where((x, y) => rope.get(x, y) === 'C' && y % 2 === 0, 'W');
    rope.rect(cx(9) - 2, 9, cx(9) + 2, 10, 'W');
    for (const y of [18, 27, 36]) {
      const x = cx(y), a = col(y), b = col(y + 1);
      rope.rect(x - 2, y - 1, x + 2, y + 1, a).px(a, [x - 3, y + 1], [x - 4, y + 2], [x - 3, y + 2]).px(b, [x + 3, y - 1], [x + 4, y - 2], [x + 3, y - 2]);
    }
    rope.outline();
    rope.shade('W', 'S', { against: 'K', sides: 'r' }).shade('C', 'B', { against: 'K', sides: 'r' }).shade('M', 'U', { against: 'K', sides: 'r' });
    return s.draw(win).draw(frog).draw(sill).draw(rope);
  }],

  ['runaway cake', () => {
    const s = scene(S, S, 'A').dots('O', 8, 6, { x0: 3, y0: 2, y1: 14 });
    s.band(16, 18, 'W').band(18, 18, 'S').band(19, 19, 'K');
    s.checker(20, 43, 6, 'W', 'C');
    s.rect(0, 26, 2, 26, 'K').rect(0, 30, 1, 30, 'K').px('M', [1, 37], [3, 39], [5, 42]).px('U', [2, 36], [0, 42], [4, 40]);
    const car = part().poly([[4, 29], [4, 25], [20, 25], [23, 20], [31, 20], [35, 25], [41, 27], [41, 31], [4, 31]], 'R').rect(42, 29, 42, 30, 'S').outline();
    car.shade('R', 'U', { against: 'K', sides: 'b' }).poly([[24, 21], [30, 21], [33, 25], [22, 25]], 'C').shade('C', 'B', { sides: 'r' }).px('W', [25, 22], [26, 22], [25, 23]);
    car.rect(5, 27, 40, 27, 'W').rect(5, 28, 40, 28, 'Y');
    const wheel = (cx, cy) => {
      const w = part().circ(cx, cy, 4.6, 'K');
      for (let a = 22; a < 360; a += 45) w.px('K', [Math.round(cx + Math.cos((a * Math.PI) / 180) * 5.6), Math.round(cy + Math.sin((a * Math.PI) / 180) * 5.6)]);
      w.outline();
      return w.circ(cx, cy, 2.2, 'Y').px('O', [cx + 1, cy + 1], [cx, cy + 2], [cx + 2, cy]).px('K', [cx, cy]);
    };
    const cake = part().rrect(5, 12, 19, 22, 1, 'M').rect(3, 23, 21, 23, 'W').outline();
    cake.rect(5, 12, 19, 14, 'W').px('W', [6, 15], [6, 16], [10, 15], [14, 15], [14, 16], [14, 17], [18, 15]).rect(5, 19, 19, 19, 'U').rect(19, 15, 19, 22, 'R').rect(20, 23, 21, 23, 'S');
    const tops = part().circ(8, 10.2, 1.7, 'R').circ(12, 9.8, 1.7, 'R').circ(16, 10.2, 1.7, 'R').outline();
    tops.px('W', [7, 9], [11, 9], [15, 9]);
    const aerial = part().line(37, 26, 40, 6, 'K').circ(40, 4.5, 1.6, 'P');
    s.arc(40, 4.5, 4.5, 4.5, 150, 250, 'W').arc(40, 4.5, 7, 7, 160, 240, 'W');
    return s.draw(aerial).draw(tops).draw(cake).draw(car).draw(wheel(12, 34)).draw(wheel(33, 34));
  }],

  ['torch shadows', () => {
    const s = scene(S, S, 'V');
    bricks(s, 0, 0, 43, 38, 'K');
    const cx = 24.5, cy = 16, R = 16, far = (x, y) => Math.hypot(x - cx, y - cy);
    const beam = part().poly([[8, 33], [8.6, 17.9], [26.1, 31.9], [13, 36]], 'B');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = s.get(x, y), d = far(x, y);
      if (d <= R - 1) s.set(x, y, v === 'V' ? 'A' : 'Y');
      else if (d <= R) s.set(x, y, 'O');
      else if (beam.get(x, y)) s.set(x, y, v === 'V' ? 'B' : 'V');
    }
    const shadow = part()
      .rows(11, 7, ['.KKK...KKK.', 'KKKKK.KKKKK', 'KKKKK.KKKKK', 'KKKKKKKKKKK', 'KKKKKKKKKKK', 'KKKKKKKKKKK', '.KKKKKKKKK.', '...KKKKK...', '.KKKKKKKKK.', 'KKKKKKKKKKK', 'KK.KKKKK.KK', 'KK.KKKKK.KK', '...KKKKK...', '...KKKKK...', '...KK.KK...', '...KK.KK...', '...KK.KK...', '..KKK.KKK..'])
      .rows(23, 14, ['.KK.KK.', 'KKKKKKK', 'KKKKKKK', 'KKKKKKK', '.KKKKK.', 'KK.K.KK', '.KKKKK.', '.KKKKK.', '.KK.KK.', '.KK.KK.', 'KKK.KKK'])
      .rows(31, 7, ['.KK...KKK', 'KKKK.KKKK', 'KKKK.KKKK', 'KKKKKKKKK', 'KKKKKKKKK', 'KKKKKKKKK', '.KKKKKKK.', '...KKK...', '..KKKKKKKKK', '..KKKKKKKKK', '..KKKKK..K.', '..KKKKK....', '..KKKKK....', '..KK.KK....', '..KK.KK....', '..KK.KK....', '..KK.KK....', '.KKK.KKK...']);
    s.where((x, y) => shadow.get(x, y) && far(x, y) <= R - 1, 'K');
    s.band(39, 43, 'S').band(39, 39, 'K');
    s.px('D', [20, 38], [21, 37], [22, 38], [36, 38], [37, 37], [40, 38], [30, 38]).px('G', [21, 38], [37, 38], [41, 38], [35, 38], [29, 38], [31, 37]);
    const torch = part();
    capsule(torch, 2, 42, 7, 37, 2.2, 'R');
    torch.poly([[6, 34], [10, 38], [13, 37], [7, 31]], 'S').outline();
    torch.line(8, 32, 12, 36, 'Y').shade('R', 'U').px('S', [1, 40], [2, 39]).px('K', [4, 39]);
    return s.draw(torch);
  }],

  ['flame go-kart', () => {
    const s = scene(S, S, 'Y');
    s.rrect(27, 8, 42, 10, 1, 'O').rrect(31, 3, 40, 4, 1, 'O').rrect(1, 2, 7, 3, 1, 'O').rrect(35, 15, 43, 16, 1, 'O');
    s.where((x, y) => y >= 30 - 3 * Math.sin((x - 4) / 9), 'G').where((x, y) => y >= 35 - 2 * Math.sin((x + 8) / 7), 'D');
    s.band(38, 43, 'S').band(38, 38, 'K');
    for (let x = 19; x < S; x += 12) s.rect(x, 42, x + 5, 42, 'W');
    s.rect(0, 24, 2, 24, 'W').rect(0, 28, 1, 28, 'W').circ(1.5, 41, 2, 'W').circ(0, 36.5, 1.5, 'W');
    // the driver
    const drv = part().ell(15.5, 13.5, 7, 5.6, 'V').circ(11.5, 8, 3.2, 'V').circ(19.5, 8, 3.2, 'V').rect(11, 17, 20, 21, 'V');
    capsule(drv, 20, 19.5, 28, 17.5, 1.1, 'V');
    drv.outline();
    drv.edge('V', 'B', 'tl', { against: 'K' }).swap('V', 'K').swap('B', 'V');
    drv.rows(9, 6, ['RR..', 'RWRR', '.RRR']).rows(18, 6, ['..RR', 'RRWR', 'RRR.']);
    drv.px('W', [10, 14], [21, 14]).rect(11, 15, 20, 15, 'W').rect(12, 16, 19, 16, 'W').px('K', [14, 15], [17, 15], [14, 16], [17, 16]);
    const scarf = part().rect(10, 18, 20, 18, 'R').poly([[10, 17], [3, 14], [1, 16], [4, 17], [0, 20], [9, 19]], 'R').outline();
    scarf.shade('R', 'U');
    const steer = part().arc(30, 16, 2, 4.2, 0, 360, 'K').line(29, 20, 27, 21, 'K');
    const body = part().poly([[3, 20], [25, 20], [41, 29], [41, 34], [3, 34]], 'P');
    const fl = part().poly([[41, 34], [41, 29], [35, 25], [29, 22.5], [21, 21.5], [9, 21.5], [15, 23.5], [19, 25], [7, 25.5], [14, 27.5], [18, 29], [9, 30], [16, 32], [22, 34]], 'R')
      .poly([[41, 33], [40, 30], [34, 26.5], [28, 24], [21, 23], [14, 22.6], [19, 24.5], [23, 26], [12, 26.3], [18, 28], [22, 29.5], [14, 30.6], [20, 32.3], [26, 33.5]], 'O')
      .poly([[40, 32.5], [38, 30], [33, 28], [28, 26], [22, 25], [26, 27], [28, 28.5], [20, 28], [25, 30], [28, 31.5], [22, 32], [30, 33]], 'Y');
    stencil(body, fl, 'P');
    body.outline();
    body.shade('P', 'V', { against: 'K', sides: 'b' }).px('W', [5, 21], [6, 21], [5, 22]);
    const wheel = (cx, cy, r) => {
      const w = part().circ(cx, cy, r, 'K').outline();
      w.circ(cx, cy, r - 2.2, 'S').shade('S', 'V');
      return w.px('W', [Math.floor(cx) - 1, Math.floor(cy) - 1]).px('K', [Math.round(cx), Math.round(cy)]);
    };
    return s.draw(drv).draw(scarf).draw(steer).draw(body).draw(wheel(10.5, 36.5, 4.5)).draw(wheel(33.5, 37, 4));
  }],

  ['ghost train', () => {
    const s = scene(S, S, 'U');
    for (let x = 6; x < S; x += 8) s.rect(x, 0, x, 36, 'K');
    s.band(37, 43, 'V').band(37, 37, 'K');
    s.rect(9, 40, 34, 40, 'N').rect(6, 42, 37, 43, 'N').line(13, 38, 8, 43, 'S').line(30, 38, 35, 43, 'S');
    const cx = 21.5, cy = 20;
    const inArch = (x, y, rx, ry) => y <= 36 && (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 || (Math.abs(x - cx) <= rx && y >= cy));
    const arch = part().where((x, y) => inArch(x, y, 17, 16.4), 'P').outline();
    arch.where((x, y) => inArch(x, y, 14, 13.4), 'K');
    for (let a = 180; a <= 360; a += 22.5) {
      const co = Math.cos((a * Math.PI) / 180), si = Math.sin((a * Math.PI) / 180);
      arch.line(cx + co * 14.6, cy + si * 14, cx + co * 17, cy + si * 16.4, 'V');
    }
    for (const y of [24, 28, 32]) arch.rect(5, y, 7, y, 'V').rect(36, y, 38, y, 'V');
    for (let a = 191.25; a < 360; a += 22.5) arch.px('Y', [Math.round(cx + Math.cos((a * Math.PI) / 180) * 15.6), Math.round(cy + Math.sin((a * Math.PI) / 180) * 15)]);
    arch.px('Y', [6, 22], [6, 26], [6, 30], [6, 34], [37, 22], [37, 26], [37, 30], [37, 34]);
    for (const x of [11.5, 16, 27, 31.5]) { const top = cy - 13.4 * Math.sqrt(1 - ((x - cx) / 14) ** 2); arch.poly([[x - 2, top], [x + 2, top], [x, top + 3.4]], 'W'); }
    const eyes = part().ell(5.5, 4.5, 4, 3.2, 'Y').ell(37.5, 4.5, 4, 3.2, 'Y').outline();
    eyes.rect(5, 2, 6, 7, 'K').rect(37, 2, 38, 7, 'K').px('W', [3, 3], [35, 3]);
    const ghost = part().circ(21.5, 16.5, 4.6, 'W').rect(17, 17, 26, 26, 'W');
    capsule(ghost, 17, 20, 14, 16.5, 1.5, 'W');
    capsule(ghost, 26, 20, 29, 16.5, 1.5, 'W');
    ghost.shade('W', 'S').rect(19, 15, 20, 17, 'K').rect(23, 15, 24, 17, 'K').rect(21, 19, 22, 20, 'K');
    const cart = part().rrect(10, 25, 33, 37, 3, 'G').outline();
    cart.shade('G', 'D', { depth: 2 }).rect(11, 25, 32, 26, 'R').px('Y', [12, 28], [12, 29], [13, 28]);
    cart.circ(15, 30, 2.2, 'Y').circ(28, 30, 2.2, 'Y').px('W', [14, 29], [27, 29]).px('O', [16, 31], [15, 32], [16, 32], [29, 31], [28, 32], [29, 32]);
    cart.rows(16, 33, ['K..........K', 'KKKKKKKKKKKK', '.KWWKWWKWWK.', '..KKKKKKKK..']);
    cart.rect(12, 39, 15, 40, 'K').rect(28, 39, 31, 40, 'K').px('S', [13, 39], [14, 39], [29, 39], [30, 39]);
    return s.draw(arch).draw(eyes).draw(ghost).draw(cart);
  }],

  ['rocket trolley', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [9, 20], [41, 18], [34, 1], [2, 14], [42, 27], [6, 25]).twinkle(8, 5, 'W');
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) s.px('M', [Math.round(39 + dx * 2), Math.round(6 + dy * 2)]).px('Y', [Math.round(39 + dx * 4), Math.round(6 + dy * 4)]);
    s.px('W', [39, 6]);
    s.band(41, 43, 'S').band(41, 41, 'K');
    const frame = part().rect(11, 34, 38, 35, 'S').rect(11, 24, 12, 34, 'S').outline();
    const up = part().rect(13, 5, 17, 14, 'B').poly([[12.5, 5], [15, 1], [17.5, 5]], 'R').rect(20, 4, 25, 14, 'P').poly([[19.5, 4], [22.5, 0], [25.5, 4]], 'Y')
      .rect(28, 6, 32, 14, 'G').poly([[27.5, 6], [30, 2], [32.5, 6]], 'O').outline();
    up.px('Y', [14, 7], [16, 9], [14, 10]).rect(20, 7, 25, 8, 'M').rect(28, 8, 32, 8, 'W').shade('B', 'V', { against: 'K', sides: 'r' }).shade('P', 'V', { against: 'K', sides: 'r' });
    const rk = part().rect(9, 27, 31, 32, 'R').poly([[32, 26.5], [39.5, 29.5], [32, 32.5]], 'Y').poly([[10, 27], [4, 24], [6, 29]], 'B').poly([[10, 32], [4, 35], [6, 30]], 'B').outline();
    rk.where((x, y) => rk.get(x, y) === 'R' && (((x - y) % 7) + 7) % 7 < 3, 'W').shade('Y', 'O').shade('B', 'V');
    const bk = part().poly([[8, 11], [38, 11], [35, 25], [12, 25]], 'K');
    bk.where((x, y) => bk.get(x, y) === 'K' && (x % 4 === 2 || y === 18 || y >= 24 || y <= 12), 'S');
    bk.outline();
    bk.where((x, y) => y === 11 && bk.get(x, y) === 'S', 'W');
    const tie = part().rect(15, 24, 16, 33, 'A').rect(25, 24, 26, 33, 'A').outline();
    tie.rect(16, 24, 16, 33, 'N').rect(26, 24, 26, 33, 'N');
    const handle = part().line(8, 12, 4, 9, 'S', 2).rect(1, 7, 5, 8, 'R').outline();
    const wheels = part().circ(15, 38, 2.2, 'K').circ(34, 38, 2.2, 'K').outline();
    wheels.px('S', [15, 38], [34, 38], [14, 37], [33, 37]);
    s.twinkle(1, 30, 'Y', 2).px('W', [1, 30]).px('O', [0, 27], [3, 33], [0, 33], [3, 27]);
    return s.draw(frame).draw(up).draw(rk).draw(bk).draw(tie).draw(handle).draw(wheels);
  }],

  ['chair tower', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 14, y1: 36 });
    s.band(38, 39, 'W').band(40, 40, 'K').band(41, 43, 'N').band(41, 41, 'A');
    const shelf = part().rect(0, 9, 43, 10, 'N').poly([[4, 11], [7, 11], [4, 14]], 'N').poly([[39, 11], [36, 11], [39, 14]], 'N').outline();
    shelf.rect(0, 9, 43, 9, 'A');
    const cup = part().poly([[4, 5], [11, 5], [10, 8], [5, 8]], 'C').ell(7.5, 3.5, 4, 2, 'M').circ(7.5, 1.6, 2, 'M').outline();
    cup.px('B', [5, 6], [5, 7], [7, 6], [7, 7], [9, 6], [9, 7]).px('R', [7, 0], [8, 0]).px('W', [5, 3], [6, 2]);
    const cake = part().rrect(30, 3, 41, 8, 1, 'A').outline();
    cake.rect(30, 3, 41, 4, 'M').px('M', [31, 5], [34, 5], [34, 6], [38, 5], [41, 5]).rect(30, 7, 41, 7, 'U').px('R', [32, 2], [33, 2], [35, 2], [36, 2], [38, 2], [39, 2]).px('W', [31, 3], [32, 3]);
    const tower = part().draw(chair(13, 32, 17, -1, 'N', 'U', 'A', 6)).draw(chair(17, 24, 14, 1, 'B', 'V', 'C')).draw(chair(15, 16, 11, 0, 'R', 'U', 'M'));
    const frog = part().ell(21.5, 6.5, 5.5, 4, 'G').circ(18.5, 3, 2.3, 'G').circ(24.5, 3, 2.3, 'G').rect(19, 10, 24, 14, 'G').rect(18, 15, 20, 15, 'G').rect(23, 15, 25, 15, 'G').outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).rect(18, 2, 19, 3, 'W').rect(24, 2, 25, 3, 'W').px('K', [19, 3], [25, 3]);
    frog.px('K', [22, 8], [23, 8], [24, 8], [25, 7]).px('M', [17, 7], [18, 7]).rows(19, 10, ['MM.MM', 'MMRMM', 'MM.MM']);
    s.arc(9, 26, 3, 7, 120, 240, 'W').arc(6, 26, 2, 5, 130, 230, 'W').arc(34, 26, 3, 7, -60, 60, 'W').arc(37, 26, 2, 5, -50, 50, 'W');
    const tongue = part().curve([25, 8], [28, 10], [31, 6], 'M', 1.6).outline();
    return s.draw(shelf).draw(cup).draw(cake).draw(tower).draw(frog).draw(tongue);
  }],

  ['foam fountain', () => {
    const s = scene(S, S, 'B');
    s.poly([[0, 24], [4, 20], [8, 24]], 'V').rect(0, 24, 8, 36, 'V').rect(9, 27, 13, 36, 'V').poly([[35, 22], [39.5, 18], [44, 22]], 'V').rect(36, 22, 43, 36, 'V').rect(31, 28, 35, 36, 'V');
    s.px('Y', [2, 27], [3, 27], [2, 28], [3, 28], [39, 25], [40, 25], [39, 26], [40, 26]).px('O', [1, 32], [2, 32], [1, 33], [2, 33], [41, 29], [42, 29], [41, 30], [42, 30]);
    s.px('W', [4, 4], [12, 9], [31, 12], [40, 12], [35, 3], [2, 13]);
    s.band(37, 43, 'P').band(37, 37, 'V');
    for (const [x, y] of [[1, 39], [13, 39], [27, 39], [34, 43], [6, 43], [15, 42]]) s.rect(x, y, x + 2, y, 'V');
    const cx = 21.5;
    const st = part().rrect(4, 31, 39, 38, 2, 'S').ell(cx, 31, 18, 2.2, 'S').rect(19, 21, 24, 31, 'S').poly([[10, 18], [33, 18], [28, 22], [15, 22]], 'S').rect(9, 16, 34, 17, 'S').rect(20, 10, 23, 16, 'S').circ(21.5, 8.5, 2.2, 'S').outline();
    st.shade('S', 'V', { depth: 2, against: 'K' }).rect(5, 33, 5, 36, 'W').rect(19, 23, 19, 29, 'W').rect(10, 16, 14, 16, 'W').rect(20, 11, 20, 14, 'W');
    for (const x of [13, 21, 30]) st.rect(x, 34, x, 37, 'V');
    const foam = part();
    for (const [x, y, r] of [[21.5, 5.5, 3.2], [19, 7.5, 2], [24, 7.5, 2], [13, 14.5, 2.6], [17.5, 13.5, 3], [25.5, 13.5, 3], [30, 14.5, 2.6], [10.5, 19.5, 1.8], [32.5, 19, 2], [33, 21.5, 1.5],
      [7, 28, 3], [11.5, 26.5, 3.6], [16.5, 27.5, 3], [27, 27.5, 3], [31.5, 26.5, 3.6], [36, 28, 3], [8.5, 35, 2.2], [30.5, 36, 2.2]]) foam.circ(x, y, r, 'W');
    foam.rect(12, 14, 31, 16, 'W').rect(10, 16, 11, 19, 'W').rect(6, 28, 37, 30, 'W').rect(7, 30, 10, 35, 'W').rect(29, 30, 32, 36, 'W').rect(20, 30, 22, 33, 'W');
    foam.ell(9, 41, 7, 1.8, 'W').ell(25, 41.5, 6, 1.6, 'W');
    foam.outline();
    foam.shade('W', 'C', { against: 'K' });
    foam.px('C', [17, 13], [18, 12], [11, 26], [12, 25], [31, 26], [32, 25], [30, 33]).px('M', [22, 5], [26, 14], [15, 28], [35, 28], [7, 41], [24, 41], [8, 32]);
    // the empty bottle
    const bottle = part().rrect(36, 33, 42, 41, 1, 'M').rect(38, 31, 40, 32, 'M').rect(38, 29, 40, 30, 'P').outline();
    bottle.rect(37, 35, 41, 39, 'W').px('C', [38, 36], [40, 37], [38, 38], [39, 36]).rect(42, 34, 42, 40, 'P').px('W', [37, 33]);
    const duck = part().rows(29, 19, ['.YY..', '.YKOO', 'YYYY.', 'YYYY.']).outline();
    for (const [x, y, r, c] of [[5, 9, 2.4, 'C'], [38, 7, 2.4, 'C'], [10, 14, 1.5, 'M'], [36, 14, 1.5, 'M'], [3, 17, 1.6, 'C'], [29, 3, 1.5, 'C'], [14, 4, 1.6, 'M']]) s.arc(x, y, r, r, 0, 360, c).px('W', [Math.round(x - 1), Math.round(y - 1)]);
    return s.draw(st).draw(foam).draw(duck).draw(bottle);
  }],

  ['three frogs peeking', () => {
    const s = scene(S, S, 'V');
    s.px('W', [1, 2], [42, 4], [0, 13], [43, 14], [2, 9], [39, 1], [5, 1]).twinkle(3, 5, 'W').twinkle(41, 9, 'W');
    s.circ(21.5, 14, 19, 'Y').arc(21.5, 14, 18, 18, 190, 250, 'W');
    s.rrect(23, 2, 28, 4, 1, 'O').rect(12, 6, 15, 7, 'O').rect(32, 8, 35, 9, 'O').px('O', [20, 10], [21, 10]);
    // the black one
    const bf = part().ell(8, 27, 7.5, 8, 'V').circ(4.2, 16.5, 4, 'V').circ(11.8, 16.5, 4, 'V').outline();
    bf.edge('V', 'B', 't', { against: 'K' }).swap('V', 'K');
    bf.rows(1, 14, ['RRRR..', 'RRRRR.', 'RWMRRR', 'RMRRRR', '.RRRR.']).rows(9, 14, ['..RRRR', '.RRRRR', 'RRRMWR', 'RRRRMR', '.RRRR.']);
    bf.px('V', [7, 23], [9, 23]).px('W', [2, 25], [14, 25]).rect(3, 26, 13, 26, 'W').rect(4, 27, 12, 27, 'W').px('K', [5, 26], [5, 27], [8, 26], [8, 27], [11, 26], [11, 27]);
    // the zombie one
    const zf = part().ell(35.5, 27, 7, 8, 'S').circ(31.8, 16.5, 3.8, 'S').circ(39.6, 17, 3.3, 'S').outline();
    zf.edge('S', 'G', 'br', { against: 'K', depth: 3 }).edge('G', 'D', 'br', { against: 'K' });
    zf.circ(31.8, 16.5, 3, 'K').rect(30, 15, 33, 18, 'W').px('K', [31, 17]);
    zf.rect(37, 16, 42, 16, 'K').rect(38, 17, 41, 19, 'Y').px('K', [40, 18], [40, 19], [37, 17], [42, 17]);
    zf.rect(33, 22, 38, 22, 'K').px('K', [34, 21], [34, 23], [36, 21], [36, 23], [38, 21], [38, 23]);
    zf.px('K', [30, 26], [31, 27], [32, 28], [33, 28], [34, 27], [35, 28], [36, 28], [37, 28], [38, 27], [39, 26]).rect(35, 29, 37, 31, 'M').px('R', [37, 30], [37, 31], [36, 31]).px('K', [36, 29]);
    // the baby one
    const baby = part().ell(22, 28.5, 5.5, 5, 'G').circ(19, 23, 2.8, 'G').circ(25, 23, 2.8, 'G').outline();
    baby.edge('G', 'D', 'r', { against: 'K' }).edge('G', 'Y', 't', { against: 'K' }).rect(18, 22, 20, 24, 'W').rect(24, 22, 26, 24, 'W').rect(18, 23, 19, 24, 'K').rect(24, 23, 25, 24, 'K');
    baby.px('K', [19, 28], [20, 29], [21, 29], [22, 29], [23, 29], [24, 29], [25, 28]).px('M', [17, 27], [18, 27], [26, 27], [27, 27]).px('D', [21, 26], [23, 26]);
    // the wall
    const wall = part().rect(0, 32, 43, 43, 'P');
    bricks(wall, 0, 37, 43, 43, 'V');
    wall.rect(0, 32, 43, 32, 'K').rect(0, 33, 43, 33, 'W').rect(0, 34, 43, 35, 'S').rect(0, 36, 43, 36, 'K');
    const paws = (xs, c, w = 2) => { const l = part(); for (const x of xs) l.rect(x, 32, x + w - 1, 34, c).rect(x + w + 1, 32, x + 2 * w, 34, c); return l.outline(); };
    const bow = part().rows(20, 32, ['MM.MM', 'MMRMM', 'MM.MM']).outline();
    const tiny = part().rect(16, 32, 17, 33, 'G').rect(27, 32, 28, 33, 'G').outline();
    const claws = part();
    for (const x of [1, 3, 5, 10, 12, 14]) claws.rect(x, 32, x, 34, 'K').px('B', [x, 32]);
    return s.draw(bf).draw(zf).draw(baby).draw(wall).draw(claws)
      .draw(paws([30, 38], 'S').px('G', [31, 34], [34, 34], [39, 34], [42, 34])).draw(tiny).draw(bow);
  }],
];
