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
const sweet = (cx, cy, deg, c, lo) => {
  const l = part();
  for (const k of [-1, 1]) l.poly(turn([[cx + k * 2, cy], [cx + k * 5.2, cy - 2.2], [cx + k * 5.2, cy + 2.2]], cx, cy, deg), c);
  rell(l, cx, cy, 2.9, 2.2, deg, c);
  l.outline().shade(c, lo);
  return l.px('W', [Math.round(cx) - 1, Math.round(cy) - 1]);
};

// A lollipop head: a disc of colour a with a spiral of colour b.
const lolly = (l, cx, cy, r, a, b) => l.where((x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  return d <= r && (((Math.atan2(y - cy, x - cx) + d * 1.25) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) < Math.PI;
}, b).where((x, y) => Math.hypot(x - cx, y - cy) <= r && l.get(x, y) !== b, a);

export const pictures = [
  ['treehouse hideout', () => {
    const s = scene(S, S, 'O');
    s.circ(6.5, 32, 7, 'Y');
    s.where((x, y) => y >= 35.5 + 2 * Math.sin((x + 2) / 6.5), 'P');
    s.band(39, 43, 'D').band(39, 39, 'G');
    const crown = part().circ(9, 18, 8.5, 'G').circ(21.5, 11, 11, 'G').circ(34, 18, 8.5, 'G').ell(21.5, 23, 18, 8, 'G').outline();
    crown.shade('G', 'D', { depth: 2 });
    for (const [x, y] of [[6, 14], [13, 8], [30, 7], [36, 13], [4, 22], [38, 23], [15, 15], [28, 15]]) crown.arc(x, y, 2.5, 2, 20, 160, 'D');
    crown.px('Y', [5, 13], [6, 12], [14, 5], [15, 4], [16, 4], [3, 19]);
    const trunk = part().poly([[18, 32], [25, 32], [26, 39], [29, 43], [14, 43], [17, 39]], 'N');
    capsule(trunk, 19, 37, 8, 32, 1.2, 'N');
    capsule(trunk, 24, 37, 35, 32, 1.2, 'N');
    trunk.outline();
    trunk.shade('N', 'U').px('A', [19, 34], [19, 35], [18, 40], [18, 41], [20, 38]).px('K', [23, 35], [23, 36], [22, 41]);
    const deck = part().rect(5, 31, 38, 32, 'N').outline();
    deck.rect(5, 31, 38, 31, 'A');
    const hut = part().rect(10, 21, 33, 30, 'A').outline();
    for (const x of [14, 18, 22, 26, 30]) hut.rect(x, 21, x, 30, 'N');
    hut.rect(12, 22, 20, 29, 'N').rect(13, 23, 19, 28, 'K').px('R', [14, 25], [15, 25], [17, 25], [18, 25], [14, 26], [15, 26], [17, 26], [18, 26]);
    hut.rect(24, 23, 31, 30, 'N').rect(24, 23, 24, 30, 'K').rect(24, 23, 31, 23, 'K').rect(31, 23, 31, 30, 'K').rect(28, 24, 28, 30, 'U').px('Y', [30, 27]);
    const roof = part().poly([[5, 21], [21.5, 10], [38, 21]], 'P').outline();
    roof.shade('P', 'V', { depth: 2 });
    const flag = part().rect(22, 0, 22, 9, 'S').outline();
    flag.rows(23, 0, ['KKKKKKKKKKK', 'KWKKWWWKKWK', 'KKWWWWWWWKK', 'KKKWKWKWKKK', 'KKKWWWWWKKK', 'KKWKWKWKWKK', 'KWKKKKKKKWK', 'KKKKKKKKKKK']);
    const sign = part().circ(21.5, 38.5, 2.6, 'R').outline();
    sign.rect(20, 38, 23, 39, 'W');
    s.draw(crown).draw(trunk).draw(sign).draw(deck).draw(hut).draw(roof).draw(flag);
    for (let y = 33; y <= 42; y++) s.px('W', [34, y], [37, y]);
    for (const y of [35, 38, 41]) s.rect(34, y, 37, y, 'W');
    return s;
  }],

  ['flame go-kart', () => {
    const s = scene(S, S, 'Y');
    s.rrect(2, 4, 16, 6, 1, 'O').rrect(26, 9, 41, 11, 1, 'O').rrect(30, 3, 38, 4, 1, 'O');
    s.where((x, y) => y >= 29 - 3 * Math.sin((x - 4) / 9), 'G').where((x, y) => y >= 33 - 2 * Math.sin((x + 8) / 7), 'D');
    s.band(36, 43, 'S').band(36, 36, 'K');
    for (let x = 1; x < S; x += 10) s.rect(x, 42, x + 5, 42, 'W');
    const back = part().rect(3, 18, 8, 25, 'S').rect(1, 10, 9, 12, 'P').rect(4, 13, 4, 17, 'K').rect(7, 13, 7, 17, 'K');
    capsule(back, 3, 26, 1, 23, 1, 'S');
    back.outline();
    back.shade('S', 'V').shade('P', 'V').px('W', [3, 18], [4, 18], [3, 19]);
    const seat = part().poly([[9, 11], [12, 11], [15, 19], [15, 23], [9, 23]], 'R').outline();
    seat.shade('R', 'U');
    const body = part().poly([[5, 30], [8, 20], [25, 20], [41, 28], [42, 32], [5, 32]], 'P');
    const fl = part().poly([[41, 31], [41, 28], [34, 24], [26, 21], [11, 21], [19, 23], [22, 24], [13, 25], [21, 27], [25, 28], [18, 30], [27, 31]], 'R')
      .poly([[40, 30], [39, 28], [33, 25], [26, 22.5], [16, 22], [22, 24], [25, 25], [18, 25.5], [24, 27], [28, 28.5], [23, 30], [30, 30.5]], 'O')
      .poly([[39, 30], [37, 28], [32, 26], [26, 24], [22, 23.5], [26, 25.5], [29, 26.5], [25, 27], [30, 28.5], [33, 29.5]], 'Y');
    stencil(body, fl, 'P');
    body.outline();
    body.shade('P', 'V');
    const wheel = (cx, cy, r) => {
      const w = part().circ(cx, cy, r, 'K').outline();
      return w.circ(cx, cy, r - 2.8, 'S').arc(cx, cy, r - 1, r - 1, 195, 255, 'S').shade('S', 'V').px('K', [Math.round(cx), Math.round(cy)]).px('W', [Math.round(cx) - 1, Math.round(cy) - 2]);
    };
    const steer = part().line(27, 20, 23, 14, 'K').line(21, 12, 25, 16, 'K', 2);
    s.circ(2, 15, 2.4, 'W').circ(5, 6, 1.6, 'W');
    return s.draw(back).draw(seat).draw(steer).draw(body).draw(wheel(11, 33.5, 6)).draw(wheel(34.5, 34.5, 5));
  }],

  ['sack of sweets', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'V').band(38, 38, 'K');
    const sack = part().ell(21.5, 28, 15, 11, 'A').poly([[9, 24], [34, 24], [32, 14], [11, 14]], 'A').ell(21.5, 14.5, 11, 3.3, 'A').rrect(8, 33, 35, 40, 3, 'A').outline();
    sack.shade('A', 'N', { depth: 2 });
    sack.curve([12, 18], [9, 25], [12, 32], 'N').curve([30, 18], [33, 23], [31, 28], 'N').px('W', [10, 22], [10, 23], [11, 20]);
    sack.ell(21.5, 14.5, 10, 2.4, 'N');
    sack.rect(25, 29, 30, 34, 'O').px('K', [24, 30], [24, 33], [31, 30], [31, 33], [26, 28], [29, 28], [26, 35], [29, 35]).px('R', [30, 34], [30, 33], [29, 34]);
    // what will not fit in
    const pile = part();
    const cane = part().line(25, 15, 25, 5, 'W', 2.6).arc(22, 5, 3, 3, 180, 360, 'W', 2.6).outline();
    cane.where((x, y) => cane.get(x, y) === 'W' && (x + y) % 4 < 2, 'R');
    const l1 = part().line(13, 10, 15, 16, 'W').circ(11.5, 6.5, 5.5, 'M').outline();
    lolly(l1, 11.5, 6.5, 5.5, 'M', 'W');
    const l2 = part().line(31, 11, 29, 16, 'W').circ(32.5, 8, 4.2, 'Y').outline();
    lolly(l2, 32.5, 8, 4.2, 'Y', 'O');
    pile.draw(cane).draw(l1).draw(l2).draw(sweet(19, 10, -25, 'P', 'V')).draw(sweet(28, 12.5, 20, 'B', 'V'));
    pile.draw(bit((l) => l.circ(15.5, 13.5, 2, 'C').circ(23, 14, 2, 'R').outline().px('W', [15, 13], [22, 13])));
    pile.where((x, y) => pile.get(x, y) && y > 14 && ((x - 21.5) / 10) ** 2 + ((y - 14.5) / 2.4) ** 2 > 1, '.');
    // and what has already escaped
    const loose = part().draw(sweet(5, 35.5, 30, 'M', 'R')).draw(sweet(38.5, 24, -40, 'P', 'V')).draw(sweet(39, 41, 10, 'Y', 'O'));
    const l3 = part().line(31, 42, 34, 40, 'W').circ(36.5, 37, 3.2, 'R').outline();
    lolly(l3, 36.5, 37, 3.2, 'R', 'W');
    loose.draw(l3).draw(bit((l) => l.circ(3.5, 41, 1.8, 'B').circ(9, 41.5, 1.6, 'C').outline().px('W', [3, 40], [9, 41])));
    return s.draw(sack).draw(pile).draw(loose);
  }],

  ['bedsheet rope', () => {
    const s = scene(S, S, 'V');
    s.px('W', [36, 3], [41, 15], [35, 21], [40, 27], [37, 33], [42, 2]).twinkle(38, 20, 'W');
    s.circ(38.5, 8, 4, 'Y').circ(40.2, 6.6, 3.5, 'V');
    s.rect(0, 0, 32, 43, 'P');
    for (const [x, y] of [[1, 3], [26, 24], [3, 26], [24, 35], [1, 36], [27, 1]]) s.rows(x, y, ['VVVVVV', '...V..', 'VVVVVV']);
    for (const [x, y] of [[3, 14], [27, 13], [22, 29], [5, 31], [28, 38], [8, 39]]) s.rows(x, y, ['VVVV', '.V..']);
    s.rect(30, 0, 32, 43, 'V').rect(33, 0, 33, 43, 'K');
    s.band(41, 43, 'D');
    s.circ(39, 41, 5, 'D').circ(35, 42, 3, 'D').px('G', [37, 38], [38, 37], [36, 40], [40, 39], [41, 38]);
    s.circ(3, 42, 4, 'D').px('G', [2, 39], [3, 39], [1, 41], [5, 41]);
    const win = part().rect(7, 3, 26, 18, 'W').rect(5, 18, 28, 19, 'W').outline();
    win.rect(9, 5, 24, 17, 'Y').rect(9, 10, 24, 10, 'W').rect(16, 5, 17, 9, 'W').rect(5, 19, 28, 19, 'S').rect(26, 4, 26, 17, 'S');
    win.poly([[9, 11], [13, 11], [11, 17], [9, 17]], 'M').poly([[24, 11], [20, 11], [22, 17], [24, 17]], 'M').px('W', [10, 6], [11, 6], [10, 7], [19, 6], [20, 6], [19, 7]);
    const rx = (y) => 16 + 1.6 * Math.sin((y - 14) / 5);
    const rope = part();
    for (let y = 13; y <= 39; y++) { const x = Math.round(rx(y)); rope.rect(x - 1, y, x + 2, y, y < 25 ? 'W' : y < 34 ? 'M' : 'C'); }
    for (const [y, a, b] of [[24.5, 'W', 'M'], [33.5, 'M', 'C']]) {
      const x = rx(y) + 0.5;
      rope.ell(x, y - 0.5, 3.6, 1.6, a).ell(x, y + 1, 3.6, 1.6, b).px(a, [Math.round(x) - 5, y + 1.5], [Math.round(x) - 5, y + 2.5]).px(b, [Math.round(x) + 5, y - 1.5], [Math.round(x) + 5, y - 2.5]);
    }
    rope.where((x, y) => rope.get(x, y) === 'C' && (x + y) % 3 === 0, 'W');
    rope.outline();
    rope.shade('W', 'S', { against: 'K', sides: 'r' }).shade('C', 'B', { against: 'K', sides: 'r' }).shade('M', 'U', { against: 'K', sides: 'r' });
    return s.draw(win).draw(rope);
  }],

  ['smart scarecrow', () => {
    const s = scene(S, S, 'M');
    s.cloud(6, 12, 11, 'W').cloud(38, 9, 10, 'W');
    s.band(34, 43, 'Y').band(34, 34, 'O');
    for (let y = 37; y < S; y += 3) for (let x = 1 + (y % 2) * 2; x < S; x += 5) s.px('O', [x, y], [x, y + 1]);
    const pole = part().rect(21, 14, 22, 43, 'N').outline();
    const hands = part()
      .poly([[6, 18], [1, 15], [3, 18], [0, 20], [3, 21], [1, 25], [6, 23]], 'Y')
      .poly([[37, 18], [42, 15], [40, 18], [43, 20], [40, 21], [42, 25], [37, 23]], 'Y').outline();
    const legs = part().rect(15, 31, 20, 38, 'V').rect(23, 31, 28, 38, 'V')
      .poly([[15, 39], [20, 39], [21, 42], [19, 40], [18, 42], [16, 40], [14, 42]], 'Y').poly([[23, 39], [28, 39], [29, 42], [27, 40], [26, 42], [24, 40], [22, 42]], 'Y').outline();
    legs.edge('V', 'B', 'l', { against: 'K' });
    const coat = part().poly([[13, 17], [30, 17], [31, 33], [12, 33]], 'V').rect(5, 18, 14, 24, 'V').rect(29, 18, 38, 24, 'V').outline();
    coat.edge('V', 'B', 'tl', { against: 'K' }).rect(5, 18, 6, 24, 'W').rect(37, 18, 38, 24, 'W');
    coat.poly([[18, 17], [25, 17], [21.5, 25]], 'W').line(17, 17, 21, 26, 'B').line(26, 17, 22, 26, 'B');
    coat.rows(19, 17, ['RR.RR', 'RRURR', 'RR.RR']).px('Y', [21, 28], [22, 28], [21, 31], [22, 31]).rect(25, 23, 29, 23, 'B').px('W', [26, 22], [27, 22], [28, 22], [27, 21]);
    const ruff = part().poly([[15, 15], [28, 15], [30, 18], [27, 16], [25, 18], [23, 16], [20, 16], [18, 18], [16, 16], [13, 18]], 'Y').outline();
    const head = part().circ(21.5, 10.5, 6.2, 'A').outline();
    head.shade('A', 'N').rect(17, 9, 18, 10, 'K').px('W', [17, 9]).px('K', [24, 9], [26, 9], [25, 10], [24, 11], [26, 11]).px('O', [21, 11], [22, 11], [21, 12], [22, 12], [23, 12]);
    head.px('K', [17, 13], [18, 14], [19, 15], [20, 15], [21, 15], [22, 15], [23, 15], [24, 15], [25, 14], [26, 13], [20, 14], [23, 14]).px('N', [19, 7], [20, 7], [20, 8]);
    const hat = part().poly(turn([[12, 4], [31, 4], [31, 6], [12, 6]], 21.5, 5, -7), 'K').poly(turn([[15, -3], [28, -3], [28, 4], [15, 4]], 21.5, 5, -7), 'K');
    hat.poly(turn([[15, 2], [28, 2], [28, 3], [15, 3]], 21.5, 5, -7), 'R');
    s.draw(pole).draw(hands).draw(legs).draw(coat).draw(ruff).draw(head).draw(hat);
    s.rows(31, 12, ['..KKK..', '.KKWKOO', 'KKKKKK.', 'KKKKKK.', '.KKKK..', '..O.O..']);
    return s.px('Y', [14, 7], [13, 8], [14, 9], [29, 6], [30, 7], [29, 8]);
  }],
];
