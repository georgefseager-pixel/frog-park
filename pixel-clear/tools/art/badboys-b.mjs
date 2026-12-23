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
const stencil = (dst, src, only) => dst.where((x, y) => { if (dst.get(x, y) === only && src.get(x, y)) dst.set(x, y, src.get(x, y)); return false; }, only);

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

// An arrow-shaped board with a notched tail, 2L long and 2H tall, pointing along `deg`.
const arrow = (cx, cy, L, H, deg, c, lo) => {
  const l = part().poly(turn([[cx - L, cy - H], [cx + L - H * 1.4, cy - H], [cx + L, cy], [cx + L - H * 1.4, cy + H], [cx - L, cy + H], [cx - L + 2, cy]], cx, cy, deg), c).outline();
  return l.shade(c, lo, { against: 'K' });
};

export const pictures = [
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
    body.shade('P', 'V', { against: 'K', sides: 'b' }).px('M', [5, 21], [6, 21], [5, 22]);
    const wheel = (cx, cy, r) => {
      const w = part().circ(cx, cy, r, 'K').outline();
      w.circ(cx, cy, r - 2.2, 'S').shade('S', 'V');
      return w.px('W', [Math.floor(cx) - 1, Math.floor(cy) - 1]).px('K', [Math.round(cx), Math.round(cy)]);
    };
    return s.draw(drv).draw(scarf).draw(steer).draw(body).draw(wheel(10.5, 36.5, 4.5)).draw(wheel(33.5, 37, 4));
  }],

  ['sack of sweets', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2, y1: 34 });
    s.band(37, 43, 'V').band(37, 37, 'K');
    const sack = part().ell(21.5, 29, 15, 10.5, 'A').poly([[8, 26], [35, 26], [32, 16], [11, 16]], 'A').ell(21.5, 15.5, 12, 3.4, 'A')
      .rrect(8, 34, 35, 40, 3, 'A').poly([[9, 36], [4, 41], [10, 40]], 'A').poly([[34, 36], [39, 41], [33, 40]], 'A').outline();
    sack.shade('A', 'N', { depth: 2 });
    sack.curve([13, 19], [11, 22], [12, 25], 'N').curve([30, 19], [32, 22], [31, 26], 'N').px('W', [10, 26], [10, 27], [11, 24], [11, 23]);
    sack.ell(21.5, 15.5, 11, 2.5, 'N');
    // a sweet stamped on the front
    for (const e of [-1, 1]) sack.poly([[21.5 + e * 2, 29], [21.5 + e * 6, 26.4], [21.5 + e * 6, 31.6]], 'N');
    sack.ell(21.5, 29, 3.4, 2.6, 'N');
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
    const loose = part().draw(sweet(6, 34, 35, 'M', 'R')).draw(sweet(37.5, 27, -40, 'Y', 'O'));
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
    // three sheets knotted end to end
    const cx = (y) => 19.5 + (y - 14) * 0.06, col = (y) => (y < 22 ? 'W' : y < 31 ? 'M' : 'C');
    const rope = part().ell(19.5, 14, 4, 2.6, 'W');
    for (let y = 14; y <= 40; y++) { const x = Math.round(cx(y)); rope.rect(x - 2, y, x + 2, y, col(y)); }
    rope.where((x, y) => rope.get(x, y) === 'M' && x % 3 === 0 && y % 3 === 0, 'W').where((x, y) => rope.get(x, y) === 'C' && y % 3 === 0, 'W');
    for (const [y, a, b] of [[21.5, 'W', 'M'], [30.5, 'M', 'C']]) {
      const x = cx(y);
      rope.ell(x, y, 4.2, 2.6, a).poly([[x - 3, y + 1], [x - 7, y + 4], [x - 4, y + 4.6]], a).poly([[x + 3, y - 1], [x + 7, y - 4], [x + 4, y - 4.6]], b);
    }
    rope.px('C', [18, 41], [20, 41], [22, 41]);
    rope.outline();
    rope.shade('W', 'S', { against: 'K', sides: 'r' }).shade('C', 'B', { against: 'K', sides: 'r' }).shade('M', 'U', { against: 'K', sides: 'r' });
    for (const y of [21, 30]) { const x = Math.round(cx(y)); rope.px('K', [x - 2, y], [x - 1, y + 1], [x, y + 1], [x + 1, y + 1], [x + 2, y]); }
    return s.draw(win).draw(frog).draw(sill).draw(rope);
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
    head.px('K', [17, 14], [18, 15], [19, 16], [20, 16], [21, 16], [22, 16], [23, 16], [24, 16], [25, 15], [26, 14], [20, 15], [20, 17], [23, 15], [23, 17]);
    head.px('R', [15, 13], [16, 13], [27, 13], [28, 13]);
    const hat = part().rect(15, 0, 28, 4, 'K').rect(12, 5, 31, 6, 'K').rect(15, 3, 28, 4, 'R').px('W', [16, 0], [16, 1], [17, 0]);
    s.draw(pole).draw(hands).draw(legs).draw(coat).draw(straw).draw(head).draw(hat);
    return s.rows(31, 13, ['..KKK..', '.KKWKOO', 'KKKKKK.', 'KKKKKK.', '.KKKK..', '..O.O..']);
  }],

  ['ghost train', () => {
    const s = scene(S, S, 'U');
    for (let x = 2; x < S; x += 8) s.rect(x, 0, x, 36, 'K');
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
    for (const x of [12.5, 17, 21.5, 26, 30.5]) { const top = cy - 13.4 * Math.sqrt(1 - ((x - cx) / 14) ** 2); arch.poly([[x - 2, top], [x + 2, top], [x, top + 4.2]], 'W'); }
    const eyes = part().ell(5, 4, 4.2, 3, 'Y').ell(38, 4, 4.2, 3, 'Y').outline();
    eyes.rect(5, 2, 5, 6, 'K').rect(38, 2, 38, 6, 'K').px('W', [3, 3], [36, 3]).line(0, 0, 8, 1, 'K').line(43, 0, 35, 1, 'K');
    const ghost = part().circ(21.5, 17, 4.6, 'W').rect(17, 17, 26, 26, 'W');
    capsule(ghost, 17, 20, 12, 15, 1.3, 'W');
    capsule(ghost, 26, 20, 31, 15, 1.3, 'W');
    ghost.shade('W', 'S').rect(19, 15, 20, 17, 'K').rect(23, 15, 24, 17, 'K').rect(21, 19, 22, 20, 'K');
    const cart = part().rrect(10, 25, 33, 37, 3, 'G').outline();
    cart.shade('G', 'D', { depth: 2 }).rect(11, 25, 32, 26, 'R').px('Y', [12, 28], [12, 29], [13, 28]);
    cart.circ(15, 30.5, 2.2, 'Y').circ(28, 30.5, 2.2, 'Y').px('W', [14, 29], [27, 29]).px('O', [16, 32], [29, 32], [15, 32], [28, 32]);
    cart.rows(16, 32, ['K..........K', 'KKKKKKKKKKKK', '.KWWKWWKWWK.', '..KKKKKKKK..']);
    cart.rect(12, 39, 15, 40, 'K').rect(28, 39, 31, 40, 'K').px('S', [13, 39], [14, 39], [29, 39], [30, 39]);
    return s.draw(arch).draw(eyes).draw(ghost).draw(cart);
  }],

  ['rocket trolley', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [9, 20], [41, 18], [34, 1], [2, 14], [42, 27], [6, 25]).twinkle(8, 5, 'W');
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s.px('M', [Math.round(39 + Math.cos(a) * 2.3), Math.round(7 + Math.sin(a) * 2.3)]).px('Y', [Math.round(39 + Math.cos(a + 0.39) * 4.4), Math.round(7 + Math.sin(a + 0.39) * 4.4)]); }
    s.band(41, 43, 'S').band(41, 41, 'K');
    const frame = part().rect(11, 34, 38, 35, 'S').rect(11, 24, 12, 34, 'S').outline();
    const up = part().rect(13, 5, 17, 14, 'B').poly([[12.5, 5], [15, 1], [17.5, 5]], 'R').rect(20, 4, 25, 14, 'P').poly([[19.5, 4], [22.5, 0], [25.5, 4]], 'Y')
      .rect(28, 6, 32, 14, 'G').poly([[27.5, 6], [30, 2], [32.5, 6]], 'O').outline();
    up.px('Y', [14, 7], [16, 9], [14, 10]).rect(20, 7, 25, 8, 'M').px('W', [28, 8], [29, 8], [30, 8], [31, 8], [32, 8], [28, 10], [29, 10], [30, 10], [31, 10], [32, 10]).shade('B', 'V', { against: 'K', sides: 'r' }).shade('P', 'V', { against: 'K', sides: 'r' }).shade('G', 'D', { against: 'K', sides: 'r' });
    const rk = part().rect(9, 27, 31, 32, 'R').poly([[32, 26.5], [39.5, 29.5], [32, 32.5]], 'Y').poly([[10, 27], [4, 24], [6, 29]], 'B').poly([[10, 32], [4, 35], [6, 30]], 'B').outline();
    rk.where((x, y) => rk.get(x, y) === 'R' && (((x - y) % 7) + 7) % 7 < 3, 'W').shade('Y', 'O').shade('B', 'V');
    const bk = part().poly([[8, 11], [38, 11], [35, 25], [12, 25]], 'K');
    bk.where((x, y) => bk.get(x, y) === 'K' && (x % 4 === 2 || y === 18 || y >= 24 || y <= 12), 'S');
    bk.outline();
    bk.where((x, y) => y === 11 && bk.get(x, y) === 'S', 'W');
    const tie = part().rect(15, 24, 16, 33, 'A').rect(25, 24, 26, 33, 'A').outline();
    tie.rect(16, 24, 16, 33, 'N').rect(26, 24, 26, 33, 'N');
    const handle = part().line(8, 12, 4, 9, 'S', 2).rect(1, 7, 5, 8, 'R').outline();
    const wheels = part().circ(15, 38, 1.8, 'K').circ(34, 38, 1.8, 'K').outline();
    wheels.px('S', [15, 38], [34, 38]);
    s.twinkle(1, 30, 'Y', 2).px('W', [1, 30]).px('O', [0, 27], [3, 33], [0, 33], [3, 27]);
    return s.draw(frame).draw(up).draw(rk).draw(bk).draw(tie).draw(handle).draw(wheels);
  }],

  ['wet cement', () => {
    const s = scene(S, S, 'S');
    s.band(0, 4, 'G').band(5, 5, 'K').band(6, 6, 'A').band(7, 7, 'N').band(8, 8, 'K').band(41, 41, 'K').band(42, 42, 'A').band(43, 43, 'N');
    s.px('D', [3, 2], [4, 1], [12, 3], [13, 2], [28, 2], [29, 1], [38, 3], [39, 2]).px('M', [8, 1], [34, 2]).px('W', [9, 2], [33, 1]);
    for (const [x, y, n] of [[3, 12, 5], [22, 15, 6], [16, 33, 4], [4, 24, 3], [20, 27, 3]]) s.rect(x, y, x + n, y, 'W');
    const L = ['V..V..V', 'VV.V.VV', '.VVVVV.', '.VVVVV.', '..VVV..', '...V...'];
    for (const [x, y] of [[6, 34], [2, 28], [13, 21], [9, 15]]) s.rows(x, y, L).px('W', [x + 5, y + 5], [x + 4, y + 6], [x + 6, y + 4]);
    s.rows(19, 2, L.map((r) => r.replace(/V/g, 'S')));
    const T = ['V.V', 'VVV', '.V.'];
    for (const [x, y] of [[18, 37], [21, 33], [19, 29], [22, 25], [20, 21], [23, 17], [21, 13], [24, 10]]) s.rows(x, y, T);
    const cone = part().poly([[32, 11], [34, 11], [40, 34], [26, 34]], 'O').rrect(24, 35, 42, 39, 1, 'O').outline();
    cone.where((x, y) => cone.get(x, y) === 'O' && ((y >= 17 && y <= 20) || (y >= 26 && y <= 29)), 'W');
    cone.shade('O', 'R', { against: 'K', sides: 'r', depth: 2 }).shade('W', 'S', { against: 'K', sides: 'r', depth: 2 }).rect(24, 39, 42, 39, 'R');
    cone.px('Y', [32, 13], [31, 16], [30, 22], [30, 23], [29, 24], [28, 31], [28, 32], [25, 36], [26, 36]);
    s.ell(33, 40, 10, 0.8, 'V');
    return s.draw(cone);
  }],

  ['foam fountain', () => {
    const s = scene(S, S, 'B');
    s.poly([[0, 24], [4, 20], [8, 24]], 'V').rect(0, 24, 8, 36, 'V').rect(9, 27, 13, 36, 'V').poly([[35, 22], [39.5, 18], [44, 22]], 'V').rect(36, 22, 43, 36, 'V').rect(31, 28, 35, 36, 'V');
    s.px('Y', [2, 27], [3, 27], [2, 28], [3, 28], [39, 25], [40, 25], [39, 26], [40, 26], [11, 30], [33, 31]);
    s.px('W', [4, 4], [12, 9], [31, 12], [40, 10], [36, 14], [2, 13]);
    s.band(37, 43, 'P').band(37, 37, 'V');
    for (const [x, y] of [[3, 39], [14, 41], [27, 39], [40, 38], [18, 39], [30, 42]]) s.rect(x, y, x + 2, y, 'V');
    const cx = 21.5;
    const st = part().rrect(5, 30, 38, 38, 2, 'S').ell(cx, 30, 17, 2.4, 'S').rect(19, 19, 24, 30, 'S').poly([[11, 16], [32, 16], [27, 21], [16, 21]], 'S').rect(20, 9, 23, 16, 'S').outline();
    st.shade('S', 'V', { depth: 2, against: 'K' }).rect(6, 32, 6, 36, 'W').rect(19, 22, 19, 29, 'W').rect(13, 17, 15, 17, 'W');
    for (const x of [14, 21, 29]) st.rect(x, 33, x, 37, 'V');
    const foam = part();
    for (const [x, y, r] of [[21.5, 7, 5], [17, 11, 3.6], [26, 11, 3.6], [21.5, 12.5, 4.5], [11.5, 16.5, 3.2], [31.5, 16.5, 3.2], [9, 20, 2.4], [34, 20.5, 2.6], [16, 16, 2.5], [27, 16, 2.5],
      [7, 28, 4], [13, 27, 4.6], [30, 27, 4.6], [36, 28, 4], [18, 28.5, 3], [25, 28.5, 3], [8, 33, 3], [9, 37, 2.2], [31, 33, 3.4], [33, 37.5, 2.6]]) foam.circ(x, y, r, 'W');
    foam.ell(8, 40.5, 6.5, 2, 'W').ell(35, 41, 7, 2, 'W').ell(21, 42, 4, 1.3, 'W');
    foam.outline();
    foam.shade('W', 'C', { against: 'K' });
    foam.px('C', [20, 6], [21, 5], [12, 26], [13, 25], [29, 26], [30, 25], [31, 32]).px('M', [23, 9], [15, 29], [34, 29], [7, 40], [36, 40]);
    const bottle = part().poly(turn([[26, 0], [31, 0], [31, 8], [26, 8]], 28.5, 4, 40), 'M').poly(turn([[27.5, 8], [29.5, 8], [29.5, 10], [27.5, 10]], 28.5, 4, 40), 'P').outline();
    const duck = part().rows(27, 21, ['.YY..', '.YKOO', 'YYYY.', 'YYYY.']).outline();
    for (const [x, y, r, c] of [[5, 9, 2.4, 'C'], [38, 5, 2, 'C'], [9, 14, 1.5, 'M'], [38, 13, 1.5, 'M'], [3, 17, 1.6, 'C']]) s.arc(x, y, r, r, 0, 360, c).px('W', [Math.round(x - 1), Math.round(y - 1)]);
    return s.draw(st).draw(bottle).draw(foam).draw(duck);
  }],

  ['muddled signpost', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 12, 'W').cloud(39, 20, 9, 'W');
    s.band(38, 43, 'G').band(38, 38, 'D');
    s.px('D', [3, 41], [4, 40], [34, 42], [35, 41], [12, 42]).px('W', [7, 41], [30, 40], [40, 42]).px('Y', [8, 41], [31, 40], [41, 42]);
    const pole = part().rect(20, 8, 22, 43, 'N').outline();
    s.draw(pole);
    s.draw(arrow(21, 5, 5, 2.6, -90, 'M', 'R'));
    s.draw(arrow(29.5, 13, 11, 2.6, -8, 'R', 'U'));
    s.draw(arrow(12, 18.5, 10, 2.6, 186, 'B', 'V'));
    s.draw(arrow(30, 24, 10.5, 2.6, 10, 'Y', 'O'));
    s.draw(arrow(11.5, 29.5, 9.5, 2.6, 160, 'G', 'D'));
    s.draw(arrow(28.5, 34.5, 8, 2.6, -35, 'P', 'V'));
    return s.px('W', [21, 13], [21, 18], [21, 24], [21, 30], [22, 36]);
  }],
];
