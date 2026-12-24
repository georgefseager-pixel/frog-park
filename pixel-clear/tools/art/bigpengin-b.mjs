// Big Pengin: A shift at the arcade, second half. 44 x 44.
// A gentle giant of a penguin in a red and white uniform, a small yellow blob whose
// face never changes, and an arcade of made-up machines, from first bop to lights out.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './corner-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A crescent of shadow on the bottom right of a round thing.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Recolours the `from` cells within r of (cx, cy).
const glow = (l, cx, cy, r, from, to) => l.swap(from, to, (x, y) => Math.hypot(x - cx, y - cy) <= r);

// A row of bulbs, two colours turn about.
const bulbs = (l, x0, x1, y, a = 'Y', b = 'W', step = 3) => { for (let x = x0, i = 0; x <= x1; x += step, i++) l.set(x, y, i % 2 ? b : a); return l; };

export const pictures = [
  ['whack-a-mole machine', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 8, 6, { x0: 1, y0: 3 }).band(37, 43, 'V').band(37, 37, 'K');
    const cab = part().poly([[6, 8], [37, 8], [41, 34], [2, 34]], 'G').rect(2, 35, 41, 41, 'B').rrect(4, 1, 39, 7, 2, 'R').outline();
    cab.shade('R', 'U').shade('B', 'V', { depth: 2 }).edge('G', 'D', 'r', { against: 'K', depth: 2 }).rect(2, 35, 41, 35, 'K').rect(5, 8, 38, 8, 'K');
    for (const x of [7, 13, 19, 25, 31]) cab.rows(x, 3, ['.Y.', 'YYY', '.Y.']).px('W', [x + 1, 4], [x + 4, 4]);
    for (const x of [8, 21.5, 35]) cab.rrect(x - 3, 37, x + 3, 39, 1, 'Y');
    s.draw(cab);
    const hole = (x, y) => s.draw(part().ell(x, y, 5.6, 2.6, 'D')).draw(part().ell(x, y, 4.6, 1.7, 'K'));
    const mole = (x, y) => {
      hole(x, y);
      const m = part().ell(x, y - 5, 4.6, 5.4, 'N').rect(x - 4, y - 5, x + 4, y, 'N').outline().rect(x - 5, y + 1, x + 5, y + 1, '.');
      m.rows(x - 4, y - 7, ['.WK...WK.', '.KK...KK.', '...MMM...', '..AMMMA..', '..AAKAA..', '...AAA...']).px('A', [x - 1, y - 9], [x, y - 9]);
      m.rect(x - 4, y - 1, x - 3, y, 'M').rect(x + 3, y - 1, x + 4, y, 'M');
      s.draw(m);
    };
    hole(28, 20); hole(35, 31); mole(14, 19); mole(8, 32); mole(21, 32);
    // the soft mallet, on its way down
    const m = part(); capsule(m, 30, 14, 40, 30, 1.2, 'Y').outline();
    const h = part().poly([[21, 16], [33, 8], [37, 14], [25, 22]], 'W').outline();
    h.swap('W', 'R', (x, y) => { const t = (x * 12 - y * 8) / 14.4; return t > 11.4 && t < 18; });
    h.edge('R', 'U', 'b', { against: 'K' });
    return s.draw(m).draw(h);
  }],

  ['slush machine', () => {
    const s = scene(S, S, 'Y');
    s.stripes('O', 8, 2).band(36, 43, 'A').band(36, 36, 'K').rect(0, 41, 43, 41, 'O');
    const tank = (x, a, lo, hi) => {
      const t = part().rrect(x, 6, x + 16, 24, 2, 'W').rect(x + 1, 2, x + 15, 5, 'S').outline();
      t.rect(x + 1, 6, x + 15, 6, 'K').shade('S', 'V').rect(x + 2, 3, x + 8, 3, 'W');
      t.where((X, y) => X >= x + 1 && X <= x + 15 && y <= 23 && y >= 11 + Math.round(1.4 * Math.sin((X - x) * 0.8)), a);
      t.curve([x + 2, 21], [x + 9, 23], [x + 13, 17], hi, 2).curve([x + 13, 16], [x + 8, 11], [x + 3, 16], hi, 2).curve([x + 5, 18], [x + 9, 19], [x + 9, 16], hi);
      t.edge(a, lo, 'br', { against: 'W' }).rect(x + 2, 8, x + 2, 9, 'C').rect(x + 14, 8, x + 14, 9, 'C');
      return t;
    };
    s.draw(tank(4, 'R', 'U', 'M')).draw(tank(23, 'B', 'V', 'C'));
    const base = part().rrect(3, 26, 40, 40, 1, 'S').outline().shade('S', 'V').rect(4, 26, 38, 26, 'W').rect(5, 38, 38, 39, 'K').rect(6, 38, 37, 38, 'V');
    s.draw(base);
    for (const [x, c, lo] of [[9, 'R', 'U'], [34, 'B', 'V']]) {
      const tap = part().rect(x - 1, 27, x + 1, 32, 'K').rrect(x - 3, 28, x + 3, 30, 1, c).outline().px('W', [x - 2, 28], [x - 1, 28]).px(lo, [x + 2, 30], [x + 3, 29]);
      s.draw(tap);
    }
    const cup = part().rect(21, 17, 22, 28, 'R').poly([[16, 31], [27, 31], [25, 41], [18, 41]], 'W').ell(21.5, 30, 5.6, 5, 'P').rect(15, 30, 28, 31, 'W').outline();
    for (const y of [19, 20, 23, 24]) cup.rect(21, y, 22, y, 'W');
    cup.px('M', [18, 27], [19, 27], [18, 28], [17, 28], [17, 29], [20, 29], [21, 29], [22, 28], [23, 28], [24, 27], [19, 26]).edge('W', 'S', 'r', { against: 'K', depth: 2 }).rect(16, 32, 27, 32, 'K').rows(19, 35, ['.BBBB.', 'BBBBBB', 'BBBBBB', '.BBBB.']).px('C', [20, 36], [21, 36], [20, 37]);
    return s.draw(cup);
  }],

  ['racing seat cabinet', () => {
    const s = scene(S, S, 'M');
    s.checker(0, 34, 6, 'M', 'P').band(35, 43, 'V').band(35, 35, 'K');
    const base = part().rrect(2, 36, 41, 41, 1, 'B').outline().shade('B', 'V').rect(3, 36, 40, 36, 'C').rows(5, 38, ['WK'.repeat(17), 'KW'.repeat(17)]);
    const cab = part().poly([[29, 20], [41, 20], [41, 36], [25, 36]], 'R').rrect(17, 2, 41, 21, 2, 'R').outline().shade('R', 'U', { depth: 2 });
    cab.rect(19, 4, 38, 18, 'K').rect(20, 5, 37, 10, 'C').rect(20, 11, 37, 17, 'G').poly([[27, 11], [30, 11], [37, 17], [21, 17]], 'S').rect(32, 6, 34, 8, 'Y').ell(23, 10, 3, 2, 'D').rect(20, 11, 25, 11, 'G');
    cab.px('W', [28, 12], [29, 14], [28, 14], [29, 16], [28, 16], [29, 17], [28, 17], [29, 12]).px('R', [20, 17], [22, 15], [24, 13], [35, 15], [33, 13]).px('W', [21, 16], [23, 14], [34, 14], [36, 16]);
    cab.poly([[33, 25], [38, 25], [38, 31], [32, 31]], 'Y').edge('Y', 'O', 'br', { against: 'R' });
    s.draw(cab);
    // the wheel on its column
    const col = part(); capsule(col, 25, 26, 32, 29, 1.6, 'S').outline();
    const w = part().ell(25, 25, 3.6, 6.4, 'W').outline().edge('W', 'S', 'r', { against: 'K' }).ell(25, 25, 1.6, 4.3, 'K').rect(24, 25, 26, 26, 'W');
    s.draw(col).draw(w).draw(base);
    // the moulded seat
    const seat = part(); capsule(seat, 6.5, 8, 8, 30, 4, 'Y'); capsule(seat, 8, 31, 18, 31.5, 3.2, 'Y'); seat.poly([[9, 13], [14, 17], [13, 26], [19, 29], [10, 31]], 'Y').rect(7, 34, 15, 35, 'S').outline();
    seat.shade('Y', 'O', { depth: 2 }).px('W', [5, 5], [6, 5], [4, 6], [4, 7]);
    capsule(seat, 6, 15, 7, 25, 1.3, 'R'); capsule(seat, 9, 31, 16, 31, 1.3, 'R'); seat.rect(5, 8, 8, 9, 'K');
    return s.draw(seat);
  }],

  ["big pengin's lunch break", () => {
    const s = scene(S, S, 'C');
    // the staff yard: a hedge, a sun, a cloud, paving
    s.circ(36, 7, 4.5, 'Y').draw(part().circ(8, 6.5, 3.4, 'W').circ(12, 7, 2.6, 'W').rrect(2, 7, 16, 10, 1, 'W'));
    for (const x of [2, 11, 21, 32, 41]) s.circ(x, 23, 6, 'D');
    s.band(23, 34, 'D').band(35, 43, 'S').band(35, 35, 'K').rect(0, 39, 43, 39, 'V').px('V', [9, 36], [9, 37], [9, 38], [32, 36], [32, 37], [32, 38], [20, 40], [20, 41], [20, 42], [20, 43]);
    for (const [x, y] of [[3, 20], [11, 19], [32, 19], [40, 21]]) s.px('M', [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    const bench = part().rect(5, 37, 7, 41, 'N').rect(36, 37, 38, 41, 'N').outline();
    const seat = part().rect(1, 33, 42, 36, 'N').outline().rect(1, 33, 42, 34, 'A');
    s.draw(bench).draw(seat);
    s.draw(mid('bigpengin', { mood: 'happy' }), 12, 13);
    const juice = (x, c, lo, fruit) => {
      const j = part().line(x + 5, 19, x + 5, 14, 'W').line(x + 5, 14, x + 7, 14, 'R').rect(x, 19, x + 7, 32, c).outline().edge(c, lo, 'br', { against: 'K', depth: 2 });
      j.rect(x, 19, x + 7, 20, 'W').rect(x, 21, x + 7, 21, 'K').circ(x + 3.5, 26.5, 2.6, 'W');
      return j.circ(x + 3.5, 26.8, 1.6, fruit).px('G', [x + 4, 24]);
    };
    return s.draw(juice(1, 'O', 'R', 'O')).draw(juice(34, 'M', 'U', 'R'));
  }],

  ['photo of the month', () => {
    const s = scene(S, S, 'B');
    s.stripes('V', 6, 2, { lean: 0 });
    const f = part().rrect(3, 6, 40, 42, 2, 'Y').outline().shade('Y', 'O', { depth: 2 }).rect(4, 7, 37, 7, 'W').rect(4, 8, 4, 37, 'W');
    f.rect(7, 9, 36, 39, 'K').rect(8, 10, 35, 38, 'M').swap('M', 'P', (x, y) => Math.floor((Math.atan2(y - 26, x - 21.5) / Math.PI) * 9 + 18.5) % 2 === 0);
    const p = part().draw(big('bigpengin'), 6, 11).where((x, y) => x < 8 || x > 35 || y < 10 || y > 38, '.');
    f.draw(p);
    s.draw(f);
    const st = (x, y, r) => part().star(x, y, r, 'W').outline().shade('W', 'S');
    const gold = part().star(21.5, 6, 6.2, 'R').outline().shade('R', 'U').px('W', [21, 3], [20, 5]);
    return s.draw(st(9, 6, 5)).draw(st(34, 6, 5)).draw(gold);
  }],

  ['pinball flippers', () => {
    const s = scene(S, S, 'V');
    // light lanes painted on the table
    s.arc(21.5, 30, 16, 17, 180, 360, 'B', 3).arc(21.5, 32, 10, 13, 180, 360, 'B', 2);
    const side = part().poly([[0, 19], [3, 22], [3, 34], [13, 41], [13, 43], [0, 43]], 'P').outline().edge('P', 'M', 't', { against: 'K', depth: 2 });
    side.mirror(21.5); s.rect(14, 41, 29, 43, 'K').draw(side);
    const bumper = (x, y, r, c, lo, hi) => {
      const b = part().circ(x, y, r, 'W').outline().circ(x, y, r - 2.4, 'K').circ(x, y, r - 3.2, c);
      crescent(b, 'W', 'S', x, y, r, r, 1.5); crescent(b, c, lo, x, y, r - 3.2, r - 3.2, 1.5);
      return b.px(hi, [Math.ceil(x - 2), Math.ceil(y - 3)], [Math.ceil(x - 1), Math.ceil(y - 3)], [Math.ceil(x - 2), Math.ceil(y - 2)]);
    };
    s.draw(bumper(21.5, 6.5, 6.6, 'O', 'R', 'Y')).draw(bumper(8, 10, 8, 'R', 'U', 'M')).draw(bumper(35, 10, 8, 'G', 'D', 'Y'));
    const flip = part(); capsule(flip, 7, 31, 17, 37, 2.7, 'Y'); flip.circ(6.5, 30.5, 4, 'Y').outline().shade('Y', 'O').circ(6.5, 30.5, 2, 'R').px('W', [9, 28], [11, 30], [12, 30], [13, 31]);
    const up = part(); capsule(up, 36, 32, 27, 27, 2.7, 'Y'); up.circ(36.5, 31.5, 4, 'Y').outline().shade('Y', 'O').circ(36.5, 31.5, 2, 'R').px('W', [26, 25], [27, 25], [28, 25], [30, 26]);
    s.draw(flip).draw(up);
    // the ball, just away from the flipper
    const ball = part().circ(19, 23, 5.4, 'S').outline(); crescent(ball, 'S', 'V', 19, 23, 5.4, 5.4, 2); ball.rect(16, 20, 18, 21, 'W').px('W', [15, 21], [15, 22], [16, 22], [17, 19], [18, 19]);
    s.draw(ball);
    for (const [x, y] of [[26, 18], [28, 20], [24, 16]]) s.px('W', [x, y], [x + 1, y - 1]);
    return s;
  }],

  ['capsule toy machine', () => {
    const s = scene(S, S, 'G');
    s.stripes('D', 10, 2, { lean: 0 }).band(37, 43, 'N').band(37, 37, 'K').rect(0, 40, 43, 40, 'A');
    const body = part().poly([[10, 26], [33, 26], [36, 41], [7, 41]], 'R').rect(6, 40, 37, 41, 'R').outline().shade('R', 'U', { depth: 2 });
    const globe = part().circ(21.5, 15.5, 13.6, 'C').outline();
    const caps = part();
    for (const [x, y, c, lo] of [[22, 9, 'O', 'R'], [30, 9, 'B', 'B'], [10, 16, 'M', 'R'], [18, 16, 'Y', 'O'], [26, 16, 'R', 'U'], [34, 16, 'Y', 'O'], [14, 23, 'B', 'B'], [22, 23, 'G', 'D'], [30, 23, 'M', 'R']]) {
      caps.draw(part().circ(x, y, 3.3, c).where((X, Y) => Y > y && Math.hypot(X - x, Y - y) <= 3.3, 'W').rect(x - 3, y + 1, x + 3, y + 1, 'K').outline().edge(c, lo, 'r', { against: 'K' }).edge('W', 'S', 'r', { against: 'K' }).px('W', [x - 1, y - 2], [x - 2, y - 1]));
    }
    caps.where((x, y) => Math.hypot(x - 21.5, y - 15.5) > 13.6, '.');
    globe.draw(caps).px('W', [11, 10], [12, 8], [12, 9], [13, 7], [13, 8], [14, 6], [14, 7], [15, 5], [15, 6], [16, 5]);
    s.draw(globe).draw(body);
    const top = part().rrect(16, 1, 27, 3, 1, 'R').outline().px('M', [17, 1], [18, 1], [19, 1]).shade('R', 'U');
    const collar = part().rrect(8, 26, 35, 28, 1, 'Y').outline().shade('Y', 'O').px('W', [9, 26], [10, 26], [11, 26]);
    const knob = part().circ(15.5, 34.5, 4, 'S').outline().rect(14, 31, 17, 38, 'K').rect(15, 31, 16, 38, 'W');
    const chute = part().rrect(23, 31, 32, 39, 2, 'Y').rect(24, 33, 31, 39, 'K').outline().rect(25, 35, 30, 36, 'B').rect(26, 34, 29, 34, 'B').rect(25, 38, 30, 38, 'W').rect(26, 39, 29, 39, 'W').px('W', [26, 35]);
    return s.draw(top).draw(collar).draw(knob).draw(chute);
  }],

  ['big pengin fixes the machine', () => {
    const s = scene(S, S, 'A');
    s.stripes('W', 10, 5, { lean: 0 }).band(37, 43, 'P').band(36, 36, 'K').rect(0, 40, 43, 40, 'V');
    const cab = part().rrect(20, 2, 41, 41, 2, 'B').outline().shade('B', 'V', { depth: 2 }).px('C', [21, 3], [22, 3], [23, 3], [21, 4]);
    // a poorly screen
    cab.rrect(23, 5, 37, 15, 1, 'K').rect(24, 6, 36, 14, 'V').px('C', [27, 8], [29, 8], [28, 9], [27, 10], [29, 10], [32, 8], [34, 8], [33, 9], [32, 10], [34, 10], [29, 13], [30, 12], [31, 12], [32, 13]);
    // the open panel and its insides
    cab.rect(22, 19, 38, 38, 'K').rect(23, 20, 37, 37, 'S').rect(23, 20, 37, 21, 'V');
    cab.rect(31, 31, 36, 36, 'D').rect(32, 32, 34, 34, 'Y').px('Y', [36, 32], [36, 34], [32, 36], [34, 36]);
    const wire = (a, b, c, col) => cab.draw(part().curve(a, b, c, col, 2).outline());
    wire([25, 21], [25, 28], [35, 28], 'Y'); wire([30, 21], [30, 24], [35, 24], 'R');
    cab.rect(22, 20, 38, 20, 'K').rect(23, 19, 37, 19, 'B');
    s.draw(cab);
    s.draw(mid('bigpengin'), 1, 17);
    // the spanner is ready
    const sp = part(); capsule(sp, 17, 39, 23, 33, 1.3, 'W'); sp.circ(25, 31, 3.9, 'W').where((x, y) => x >= 25 && y <= 31 && Math.abs((x - 25) - (31 - y)) <= 1, '.');
    sp.outline().edge('W', 'S', 'br', { against: 'K' });
    s.draw(sp);
    const lamp = part().poly([[5, 3], [13, 3], [16, 8], [2, 8]], 'R').outline().shade('R', 'U').rect(9, 0, 9, 1, 'K').rect(6, 10, 12, 10, 'Y').px('W', [6, 4], [5, 5], [7, 4]);
    return s.draw(lamp);
  }],

  ['high score fireworks', () => {
    const s = scene(S, S, 'O');
    s.stripes('Y', 8, 4, { lean: -1 });
    const cab = part().rrect(3, 1, 40, 41, 2, 'R').rect(1, 34, 42, 42, 'R').outline().shade('R', 'U', { depth: 2 });
    cab.rect(5, 4, 37, 30, 'K').rect(6, 5, 36, 29, 'V').rect(1, 33, 42, 33, 'K').rect(1, 34, 40, 34, 'M');
    s.draw(cab);
    const burst = (x, y, r, c, d) => { for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, k = i % 2 ? 0.72 : 1; for (let q = 2; q <= r; q++) s.set(Math.round(x + Math.cos(a) * q * k), Math.round(y + Math.sin(a) * q * k), q > r - 1 ? d : c); } s.set(x, y, 'W'); };
    burst(11, 11, 5, 'M', 'W'); burst(31, 10, 5, 'C', 'W'); burst(11, 23, 4, 'G', 'Y'); burst(32, 22, 4, 'M', 'Y');
    const cup = part().rect(16, 8, 26, 13, 'Y').ell(21, 13, 5.5, 5.5, 'Y').arc(15, 12, 3, 3, 80, 280, 'Y').arc(27, 12, 3, 3, -100, 100, 'Y').rect(20, 18, 22, 22, 'Y').rect(17, 23, 25, 24, 'Y').rect(15, 25, 27, 27, 'N').outline();
    cup.edge('Y', 'O', 'br', { against: 'K', depth: 2 }).rows(19, 11, ['..W..', 'WWWWW', '.WWW.', '.W.W.']).rect(17, 9, 17, 12, 'W');
    s.draw(cup);
    const ball = part().rect(9, 34, 10, 38, 'W').circ(9.5, 33.5, 2.9, 'B').outline().px('C', [8, 32], [9, 32], [8, 33]).ell(9.5, 39, 4, 1.4, 'K');
    s.draw(ball);
    for (const [x, c] of [[19, 'G'], [27, 'C'], [35, 'Y']]) s.draw(part().ell(x, 38, 2.6, 1.8, c).outline().px('W', [x - 1, 37]));
    return s;
  }],

  ['popcorn cart', () => {
    const s = scene(S, S, 'B');
    s.circ(6, 13, 0.5, 'C').sprinkle('C', 12, 3, { y1: 33 }).band(37, 43, 'G').band(37, 37, 'K').rect(0, 41, 43, 41, 'D');
    const body = part().rect(6, 24, 35, 36, 'W').rect(36, 26, 41, 27, 'N').outline();
    body.where((x, y) => x >= 6 && x <= 35 && y >= 24 && y <= 36 && Math.floor((x - 6) / 3) % 2 === 0, 'R').rect(6, 24, 35, 24, 'K');
    const glass = part().rect(7, 9, 34, 23, 'C').outline();
    s.draw(glass).draw(body);
    // popcorn: soft white puffs with a buttery corner, heaped up and over the edge
    const heap = part(), puff = (l, x, y) => l.circ(x, y, 2.6, 'W').px('A', [x + 2, y + 1], [x + 1, y + 2], [x + 2, y], [x, y + 2]).px('Y', [x - 1, y], [x, y], [x, y + 1]);
    for (const [x, y] of [[20, 11], [15, 13], [25, 12], [30, 15], [11, 16], [20, 15], [25, 16], [15, 18], [33, 19], [29, 19], [10, 20], [20, 19], [24, 20], [6, 22], [15, 22], [32, 23], [28, 23], [19, 23], [10, 24], [23, 24], [4, 26], [14, 26], [8, 28], [4, 31]]) puff(heap, x, y);
    s.draw(heap.outline()).rect(35, 9, 35, 16, 'K');
    const roof = part().poly([[7, 1], [35, 1], [40, 6], [2, 6]], 'W');
    for (let i = 0; i < 7; i++) roof.rrect(i * 6, 6, i * 6 + 5, 9, 1, 'W').rect(i * 6, 6, i * 6 + 5, 7, 'W');
    roof.shift(1, 0).outline().where((x, y) => roof.g[y][x] === 'W' && Math.abs(Math.floor((x - 22) / (y > 5 ? 6 : 4.3 + y * 0.28) + 0.5)) % 2 === 1, 'R');
    roof.edge('W', 'S', 'b', { against: 'K' }).edge('R', 'U', 'b', { against: 'K' });
    s.draw(roof);
    const wheel = (x) => { const w = part().circ(x, 36.5, 5.4, 'Y').outline().circ(x, 36.5, 3.5, 'K').circ(x, 36.5, 3.2, 'N').rect(x - 3, 36, x + 3, 37, 'Y').rect(x - 0.5, 33, x + 0.5, 40, 'Y').shade('Y', 'O', { against: 'K' }); return w; };
    s.draw(wheel(13.5)).draw(wheel(28.5));
    for (const [x, y] of [[3, 39], [40, 39], [21, 40]]) s.draw(puff(part(), x, y).outline());
    return s;
  }],

  ['ring toss bottles', () => {
    const s = scene(S, S, 'M');
    s.stripes('W', 10, 4, { lean: 0 }).band(34, 43, 'N').band(33, 33, 'K').band(34, 35, 'A').rect(0, 40, 43, 40, 'K');
    const bottle = (cx, y0, base, c, lo, hi) => {
      const b = part().rect(cx - 1.5, y0 + 2, cx + 1.5, base - 14, c).rrect(cx - 4.5, base - 17, cx + 4.5, base, 3, c).rect(cx - 4.5, base - 4, cx + 4.5, base - 1, c).outline().shade(c, lo, { depth: 2 });
      b.draw(part().rrect(cx - 2.5, y0, cx + 2.5, y0 + 2, 1, c).outline().px(hi, [cx - 1.5, y0], [cx - 0.5, y0]));
      return b.rect(cx - 3.5, base - 13, cx - 3.5, base - 9, hi).rect(cx - 2.5, base - 14, cx - 2.5, base - 13, hi);
    };
    // a ring: the far side goes behind the neck, the near side in front
    const ring = (x, y, rx, ry, c, lo) => part().where((X, Y) => { const u = X - x, v = Y - y; return (u / rx) ** 2 + (v / ry) ** 2 <= 1 && (u / (rx - 2)) ** 2 + (v / (ry - 1.6)) ** 2 > 1; }, c).outline().edge(c, lo, 'b', { against: 'K' });
    const near = (l, y) => l.clone().where((X, Y) => Y < y, '.');
    s.draw(bottle(14.5, 4, 35, 'O', 'R', 'Y')).draw(bottle(28.5, 4, 35, 'P', 'V', 'W'));
    const r1 = ring(7.5, 18, 6.6, 3.4, 'R', 'U'), r2 = ring(35.5, 18, 6.6, 3.4, 'Y', 'O'), r3 = ring(28.5, 9, 6, 3.2, 'R', 'U');
    s.draw(r3).draw(part().draw(bottle(28.5, 4, 35, 'P', 'V', 'W')).where((X, Y) => Y > 10, '.')).draw(near(r3, 10));
    s.draw(r1).draw(r2);
    s.draw(bottle(7.5, 11, 41, 'B', 'V', 'C')).draw(bottle(35.5, 11, 41, 'B', 'V', 'C')).draw(near(r1, 19)).draw(near(r2, 19));
    s.draw(bottle(21.5, 11, 41, 'G', 'D', 'W'));
    return s;
  }],

  ['the blob in the ball bin', () => {
    const s = scene(S, S, 'P');
    s.where((x, y) => (x + y) % 8 === 0 || (x - y + 80) % 8 === 0, 'V').band(0, 1, 'K').band(38, 43, 'N').band(38, 38, 'K');
    for (const x of [2, 40]) s.draw(part().rect(x, 0, x + 1, 32, 'S').outline().rect(x, 0, x, 32, 'W'));
    const cols = { R: 'U', B: 'V', G: 'D', M: 'R', C: 'B', O: 'R' };
    const ball = (x, y, c, r = 3.7) => { const b = part().circ(x, y, r, c).outline(); crescent(b, c, cols[c], x, y, r, r, 1.3); return b.px('W', [Math.ceil(x - 2), Math.ceil(y - 2)], [Math.ceil(x - 1), Math.ceil(y - 2)], [Math.ceil(x - 2), Math.ceil(y - 1)]); };
    for (const [x, y, c] of [[9, 20, 'C'], [34, 20, 'R'], [4, 24, 'R'], [39, 24, 'G'], [13, 25, 'M'], [30, 25, 'B']]) s.draw(ball(x, y, c));
    s.draw(big('blob'), 15, 9).draw(ball(21, 5, 'R', 3.4));
    for (const [x, y, c] of [[8, 28, 'O'], [35, 28, 'M'], [16, 29, 'G'], [26, 29, 'C'], [21, 31, 'B']]) s.draw(ball(x, y, c));
    const bin = part().poly([[3, 32], [40, 32], [38, 41], [5, 41]], 'R').outline();
    bin.where((x, y) => bin.g[y][x] === 'R' && Math.floor((x - 1) / 6) % 2 === 1, 'W').edge('R', 'U', 'b', { against: 'K', depth: 2 }).edge('W', 'S', 'b', { against: 'K', depth: 2 });
    const rim = part().rrect(1, 31, 42, 34, 1, 'B').outline().shade('B', 'V').rect(3, 31, 12, 31, 'C');
    s.draw(bin).draw(rim).draw(ball(40, 40, 'G', 3.2));
    return s;
  }],

  ['token cup', () => {
    const s = scene(S, S, 'C');
    s.stripes('W', 12, 3, { lean: -1 }).band(27, 43, 'D').band(27, 27, 'K').rect(0, 28, 43, 28, 'G');
    // along the cup from its base to its mouth (u), and across it (v)
    const uv = (x, y) => [((x - 8) * 0.78 + (y - 9) * 0.62), (-(x - 8) * 0.62 + (y - 9) * 0.78)];
    const token = (x, y, r = 4.3) => {
      const k = part().circ(x, y, r, 'Y').outline(); crescent(k, 'Y', 'O', x, y, r, r, 1.2);
      return k.rows(x - 2, y - 2, ['..N..', '.NNN.', 'NNNNN', '.NNN.', '..N..']).px('W', [x - 2, y - 3], [x - 3, y - 2], [x - 3, y - 1]);
    };
    s.draw(token(38, 26)).draw(token(24, 30));
    const cup = part().where((x, y) => { const [u, v] = uv(x, y); return u >= -2 && u <= 21 && Math.abs(v) <= 6 + u * 0.21; }, 'W').outline();
    cup.where((x, y) => { const [u, v] = uv(x, y); return cup.g[y][x] === 'W' && Math.floor((v / (6 + u * 0.21)) * 3.5 + 3.5) % 2 === 1; }, 'R');
    cup.where((x, y) => { const [u, v] = uv(x, y); return cup.g[y][x] !== null && cup.g[y][x] !== 'K' && v / (6 + u * 0.21) > 0.62; }, 'U').swap('U', 'S', (x, y) => { const [u, v] = uv(x, y); return v / (6 + u * 0.21) > 0.72; });
    s.draw(cup);
    const mouth = part().where((x, y) => { const [u, v] = uv(x, y); return ((u - 21) / 4.6) ** 2 + (v / 11.3) ** 2 <= 1; }, 'W').outline();
    mouth.where((x, y) => { const [u, v] = uv(x, y); return ((u - 21) / 3) ** 2 + (v / 9.4) ** 2 <= 1; }, 'N');
    s.draw(mouth);
    for (const [x, y] of [[29, 20], [24, 24], [33, 27], [27, 31], [38, 33], [17, 35], [32, 36], [6, 37], [24, 38], [39, 40], [14, 41]]) s.draw(token(x, y));
    for (const [x, y] of [[36, 12], [40, 18], [33, 7]]) s.twinkle(x, y, 'Y');
    return s;
  }],

  ['lights out at closing time', () => {
    const s = scene(S, S, 'V');
    s.band(35, 43, 'U').band(35, 35, 'K');
    // the sleeping machines behind
    const dark = part().rrect(-3, 9, 8, 37, 2, 'K').rrect(23, 12, 30, 37, 2, 'K');
    s.draw(dark).rect(0, 13, 5, 19, 'V').rect(25, 16, 29, 22, 'V');
    glow(s, 15, 17, 16, 'V', 'P'); s.swap('P', 'V', (x) => x > 30);
    s.poly([[8, 38], [23, 38], [28, 43], [2, 43]], 'M');
    // the door, with the night outside
    const door = part().rect(31, 6, 42, 36, 'N').outline().rect(33, 9, 40, 20, 'K').rect(34, 10, 39, 19, 'B').rect(33, 24, 40, 33, 'K').rect(34, 25, 39, 32, 'N').edge('N', 'A', 'l', { against: 'K' });
    door.circ(37, 13, 1.7, 'Y').px('W', [35, 17], [38, 18], [35, 11]).rect(40, 22, 41, 22, 'Y');
    s.draw(door);
    const cab = part().rrect(7, 3, 24, 9, 2, 'Y').rect(8, 9, 23, 25, 'R').poly([[8, 25], [23, 25], [25, 29], [6, 29]], 'R').rect(8, 30, 23, 39, 'R').outline();
    cab.shade('Y', 'O').shade('R', 'U', { depth: 2 }).rect(8, 10, 23, 10, 'K').rect(9, 11, 21, 23, 'K').rect(10, 12, 20, 22, 'C').rect(10, 12, 20, 12, 'W').rect(10, 12, 10, 18, 'W');
    // it is nearly asleep too
    cab.px('K', [12, 16], [13, 17], [14, 16], [17, 16], [18, 17], [19, 16], [15, 19], [16, 19]).px('M', [11, 19], [12, 19], [18, 19], [19, 19]);
    for (const x of [10, 13, 16, 19]) cab.heart(x + 0.5, 5, 3, 'R');
    cab.rect(7, 29, 24, 29, 'K').rect(10, 26, 10, 27, 'K').rect(9, 25, 11, 25, 'Y').px('Y', [15, 27], [18, 27], [21, 27]).rect(12, 32, 18, 36, 'K').rect(14, 33, 16, 35, 'Y');
    s.draw(cab);
    const mop = part().line(35, 34, 30, 12, 'A', 1).line(36, 34, 31, 12, 'A', 1).rrect(32, 34, 40, 36, 1, 'B').rect(31, 37, 41, 41, 'W').outline();
    for (const x of [33, 36, 39]) mop.rect(x, 38, x, 42, 'S');
    return s.draw(mop);
  }],

  ['big pengin carries the blob home', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 12, 4, { y1: 16 }).sprinkle('Y', 5, 9, { y1: 16, only: 'V' });
    // home is one of these
    const town = part().rect(0, 24, 9, 40, 'U').poly([[-3, 24], [4, 18], [11, 24]], 'U').rect(33, 26, 43, 40, 'U').poly([[31, 26], [39, 19], [47, 26]], 'U');
    s.draw(town).band(38, 43, 'P').band(38, 38, 'K').rect(0, 42, 43, 42, 'V');
    glow(s, 4, 9, 7, 'V', 'B'); glow(s, 40, 9, 7, 'V', 'B');
    for (const x of [4, 40]) {
      const l = part().rect(x, 13, x, 39, 'S').rect(x - 1, 38, x + 1, 40, 'S').rrect(x - 2, 6, x + 2, 12, 1, 'Y').rect(x - 1, 4, x + 1, 5, 'S').outline();
      l.rect(x - 1, 7, x, 9, 'W').edge('Y', 'O', 'br', { against: 'K' });
      s.draw(l);
    }
    s.draw(big('bigpengin', { mood: 'happy' }), 7, 3);
    return s;
  }],
];
