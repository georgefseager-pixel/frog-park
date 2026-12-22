// Jiggle Jaggle, second half: very big things. 44 x 44.
// Each one fills the frame, with something tiny beside it to show how big it is.
import { scene, layer } from './draw.mjs';

const S = 44;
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

// A sausage from (x0, y0) to (x1, y1) whose radius runs from r0 to r1.
const taper = (l, x0, y0, x1, y1, r0, r1, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r0 + (r1 - r0) * t;
}, c);

// Slides each column down one pixel for every `run` columns to the right of cx (so the left end climbs).
const shear = (l, cx, run) => {
  const out = part();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.g[y][x] !== null) out.set(x, y + Math.round((x - cx) / run), l.g[y][x]);
  return out;
};

export const pictures = [
  ['dinosaur', () => {
    const s = scene(S, S, 'D');
    // jungle leaves
    for (const [x, y, rx, ry, a] of [[37, 4, 7, 2.2, -25], [41, 11, 6, 2, 25], [29, 2, 6, 1.8, 8], [19, 3, 5, 1.6, -12], [1, 17, 5, 1.8, 40], [0, 25, 5, 1.8, -20], [42, 19, 4, 1.6, -30], [38, 16, 4, 1.4, 60]]) rell(s, x, y, rx, ry, a, 'G');
    s.px('M', [32, 8], [33, 8], [32, 9], [33, 9], [1, 30], [2, 30], [1, 31], [2, 31], [24, 6], [25, 6]).px('Y', [33, 9], [2, 31]);
    s.band(39, 43, 'N').band(39, 39, 'A').px('A', [4, 42], [5, 42], [13, 41], [14, 41], [25, 42], [26, 42], [35, 41], [36, 41]);
    for (const x of [1, 12, 24, 37, 42]) s.px('G', [x, 38], [x + 1, 37], [x - 1, 37], [x, 36]);
    const far = part().rect(23, 32, 26, 39, 'N').rect(34, 31, 36, 39, 'N').outline().px('K', [23, 39], [25, 39], [34, 39], [36, 39]);
    const d = part().ell(25.5, 26.5, 11, 8, 'O');
    taper(d, 18, 24, 11, 13, 4.6, 3.2, 'O');
    taper(d, 11, 13, 9.5, 7, 3.2, 2.8, 'O');
    rell(d, 7.5, 5.5, 5.4, 3.6, -8, 'O');
    taper(d, 34, 26, 40, 30, 3.8, 2.2, 'O');
    taper(d, 40, 30, 42, 36, 2.2, 1, 'O');
    d.rrect(16, 31, 21, 40, 2, 'O').rrect(28, 31, 33, 40, 2, 'O');
    d.where((x, y) => d.get(x, y) === 'O' && ((x - 25) / 8.5) ** 2 + ((y - 34.5) / 4.5) ** 2 <= 1 && y < 35, 'Y');
    d.outline();
    d.shade('O', 'R').where((x, y) => d.get(x, y) === 'O' && x > 28 && y > 22 && [1, 2].some((k) => d.get(x + k, y) === 'K' || d.get(x, y + k) === 'K'), 'R');
    d.where((x, y) => d.get(x, y) === 'O' && y > 9 && y < 25 && x < 16 && [1, 2].some((k) => d.get(x - k, y) === 'K'), 'Y');
    for (const [x, y] of [[21, 21], [26, 20], [31, 22], [16, 17], [13, 12], [36, 27]]) d.rect(x, y, x + 1, y + 1, 'R');
    d.px('R', [23, 24], [29, 24], [18, 21]);
    d.rect(6, 3, 7, 5, 'K').px('W', [6, 3]).px('K', [3, 4], [3, 7], [4, 8], [5, 8], [6, 8], [7, 7]).px('M', [9, 6], [10, 6], [9, 7], [10, 7]).px('Y', [19, 21], [20, 20], [21, 19], [22, 19], [23, 19]);
    d.px('W', [16, 40], [18, 40], [20, 40], [28, 40], [30, 40], [32, 40]);
    const nest = part().ell(4.5, 35.5, 1.6, 2.2, 'W').ell(8, 35.5, 1.6, 2.2, 'W').rect(2, 37, 10, 39, 'N').outline();
    nest.px('A', [3, 38], [5, 37], [7, 38], [9, 37]).px('M', [4, 35], [8, 36], [5, 36]);
    return s.draw(far).draw(d).draw(nest);
  }],

  ['whale', () => {
    const s = scene(S, S, 'M');
    s.band(27, 31, 'O').circ(38, 31, 6.5, 'Y');
    s.rect(0, 13, 5, 13, 'W').rect(1, 12, 4, 12, 'W').rect(24, 4, 31, 4, 'W').rect(26, 3, 29, 3, 'W').rect(23, 14, 27, 14, 'W');
    const w = part().ell(18.5, 23.5, 16, 11, 'B');
    taper(w, 30, 22, 37, 11.5, 4.6, 2, 'B');
    rell(w, 32.5, 7.5, 4.6, 2.3, 28, 'B');
    rell(w, 39, 7, 3.3, 2.2, -42, 'B');
    w.where((x, y) => w.get(x, y) === 'B' && ((x - 14) / 17) ** 2 + ((y - 37) / 11.5) ** 2 <= 1, 'W');
    w.outline();
    w.shade('B', 'V', { depth: 2 });
    w.arc(18.5, 23.5, 13, 8.4, 198, 250, 'C', 2).px('W', [7, 18], [8, 17]).px('C', [31, 6], [32, 6], [33, 7]);
    // grooves on the belly
    for (const [y, x0] of [[28, 12], [30, 9], [32, 7]]) for (let x = x0; x < 30; x++) if (w.get(x, y) === 'W' && x % 8 !== 3) w.set(x, y, 'S');
    w.rect(10, 20, 11, 21, 'K').px('W', [10, 20]).px('M', [13, 23], [14, 23], [13, 24], [14, 24]);
    w.curve([3, 24], [7, 27], [12, 26], 'K').px('K', [15, 12], [16, 12]);
    const fin = rell(part(), 24.5, 28.5, 4.4, 1.9, 38, 'B').outline().shade('B', 'V').px('C', [22, 26], [23, 27]);
    // the spout
    const sp = part().rect(15, 6, 16, 11, 'W').curve([15.5, 7], [12, 0], [8, 7], 'W', 2.2).curve([15.5, 7], [19, 0], [23, 7], 'W', 2.2);
    sp.px('W', [7, 9], [24, 9], [9, 10], [22, 10], [15, 2], [16, 1], [11, 1], [20, 1], [6, 6], [25, 6]).px('C', [16, 7], [16, 8], [16, 9], [16, 10], [16, 11], [10, 6], [21, 6], [11, 4], [20, 4]);
    s.draw(sp).draw(w).draw(fin);
    // the sea in front
    s.band(33, 43, 'V');
    for (let x = 0; x < S; x++) if (x % 6 < 3) s.px('V', [x, 32]);
    s.px('W', [2, 33], [3, 33], [6, 32], [7, 32], [8, 32], [11, 33], [12, 33], [15, 32], [16, 32], [19, 33], [20, 33], [21, 33], [24, 32], [25, 32], [28, 33], [29, 33], [32, 32], [33, 32]);
    s.px('C', [4, 34], [5, 34], [9, 34], [13, 34], [14, 34], [17, 34], [22, 34], [26, 34], [27, 34], [30, 34]);
    for (const [x, y, n] of [[1, 37, 5], [10, 36, 6], [22, 37, 5], [3, 40, 6], [14, 39, 5], [25, 40, 7], [8, 42, 5], [19, 42, 6], [36, 42, 5], [31, 38, 3]]) s.rect(x, y, x + n - 1, y, 'B');
    s.px('C', [2, 37], [11, 36], [23, 37], [4, 40], [15, 39], [26, 40], [9, 42], [20, 42]);
    // a little sailing boat
    const boat = part().rows(35, 29, ['...K....', '...KW...', '...KWW..', '...KWWW.', '...K....', 'NNNNNNNN', '.NNNNNN.']).outline();
    boat.px('R', [37, 28], [36, 28], [37, 27], [36, 27], [35, 27], [35, 28], [34, 27]).px('B', [34, 37], [35, 37], [36, 37], [40, 37], [41, 37]);
    return s.draw(boat);
  }],

  ['jiggle jaggle', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 8, 8, { x0: 3, y0: 3, y1: 30 }).twinkle(37, 4, 'W').twinkle(5, 22, 'W');
    // bulrushes
    s.rect(2, 14, 2, 33, 'D').rect(1, 12, 2, 18, 'N').rect(5, 24, 5, 33, 'D').rect(41, 16, 41, 33, 'D').rect(41, 14, 42, 20, 'N').rect(38, 23, 38, 33, 'D').px('K', [2, 11], [41, 13]);
    s.band(33, 43, 'B').band(33, 33, 'V');
    s.rect(0, 36, 3, 36, 'C').rect(40, 35, 43, 35, 'C').rect(0, 42, 5, 42, 'C').rect(37, 43, 43, 43, 'C').px('W', [1, 36], [41, 35], [2, 42]);
    const pad = part().ell(21.5, 40.5, 15, 2.6, 'D').outline();
    pad.px('G', [9, 40], [10, 40], [11, 39], [12, 41], [13, 41], [30, 42], [31, 42], [32, 41], [24, 42], [25, 42], [18, 42], [19, 42]);
    const lotus = part().rows(34, 38, ['.M.M.', 'MMMMM', '.MMM.']).outline().px('W', [36, 39], [36, 40]);
    const feet = part().ell(5.5, 38, 4.4, 2.4, 'G').mirror(21.5).outline();
    feet.shade('G', 'D').px('K', [3, 40], [5, 40], [7, 40], [40, 40], [38, 40], [36, 40]);
    const f = part().ell(21.5, 26.5, 19, 12, 'G').ell(21.5, 13.5, 14, 9.5, 'G').circ(13.5, 6.5, 4.2, 'G').circ(29.5, 6.5, 4.2, 'G').outline();
    f.shade('G', 'D', { depth: 2 });
    f.ell(21.5, 29, 13.5, 8.6, 'Y').px('Y', [9, 9], [8, 10], [8, 11], [5, 21], [4, 22], [4, 23], [5, 20]);
    f.circ(13.5, 7, 2.6, 'K').circ(29.5, 7, 2.6, 'K').px('W', [12, 6], [13, 6], [12, 7], [28, 6], [29, 6], [28, 7], [15, 9], [31, 9]);
    f.px('K', [20, 11], [23, 11]).curve([14, 14], [21.5, 19.5], [29, 14], 'K').px('K', [13, 13], [30, 13]);
    f.ell(11.5, 16, 2.5, 1.6, 'M').ell(31.5, 16, 2.5, 1.6, 'M');
    const hands = part().ell(11, 24, 3.4, 2.4, 'G').mirror(21.5).outline();
    hands.px('K', [12, 26], [14, 25], [31, 26], [29, 25]).px('D', [10, 26], [11, 26], [33, 26], [32, 26], [34, 25]);
    return s.draw(pad).draw(feet).draw(f).draw(hands).draw(lotus);
  }],

  ['elephant', () => {
    const s = scene(S, S, 'O');
    s.circ(31, 11, 9.5, 'Y');
    s.band(38, 43, 'N').band(38, 38, 'A');
    s.px('G', [1, 37], [2, 36], [3, 37], [26, 37], [27, 36]).px('A', [5, 41], [6, 41], [22, 42], [23, 42], [36, 41], [37, 41], [12, 40], [30, 40]);
    // a far-off tree
    s.rect(39, 31, 43, 31, 'D').rect(40, 30, 43, 30, 'G').rect(38, 32, 43, 32, 'D').px('K', [41, 33], [41, 34], [41, 35], [41, 36], [41, 37], [40, 33], [42, 33]);
    const far = part().rect(21, 28, 24, 36, 'S').rect(26, 28, 29, 36, 'S').outline();
    far.rect(21, 28, 29, 31, 'V').px('V', [24, 32], [24, 33], [24, 34], [24, 35], [24, 36], [29, 32], [29, 33], [29, 34], [29, 35], [29, 36], [25, 32]);
    const body = part().ell(26.5, 20, 14, 11.5, 'S').rrect(13, 24, 19, 38, 2, 'S').rrect(31, 24, 37, 38, 2, 'S').outline();
    body.shade('S', 'V', { depth: 2 }).px('W', [13, 38], [15, 38], [17, 38], [31, 38], [33, 38], [35, 38]);
    body.arc(26.5, 20, 11, 8.6, 222, 285, 'W').px('V', [30, 27], [30, 28], [30, 29], [20, 30], [20, 31]);
    const tail = part().line(40, 16, 42, 23, 'K').px('K', [41, 24], [42, 24], [42, 25]);
    const head = part().circ(11.5, 15.5, 8.5, 'S');
    taper(head, 6, 19, 4, 30, 3.2, 2.3, 'S');
    taper(head, 4, 30, 7, 35, 2.3, 1.9, 'S');
    taper(head, 7, 35, 10.5, 33, 1.9, 1.5, 'S');
    head.outline();
    head.shade('S', 'V', { depth: 2 }).rect(8, 13, 9, 14, 'K').px('W', [8, 13]).px('M', [6, 17], [7, 17], [6, 18], [7, 18]);
    head.px('V', [2, 24], [3, 24], [2, 27], [3, 27], [2, 30], [3, 30]).px('W', [6, 10], [7, 9], [8, 9]);
    const tusk = part().curve([11, 21], [8, 26], [3, 24], 'W', 1.8).outline();
    const ear = part().ell(19, 15, 5.5, 8, 'S').outline();
    ear.shade('S', 'V').ell(19, 15.5, 3.2, 5.6, 'M').px('S', [18, 11], [19, 11]);
    const bird = part().rows(27, 4, ['.RR.', 'RRRR', '.WRR']).outline().px('K', [28, 4]).px('Y', [26, 5]);
    return s.draw(tail).draw(far).draw(body).draw(head).draw(tusk).draw(ear).draw(bird);
  }],

  ['mountain', () => {
    const s = scene(S, S, 'B');
    s.circ(6, 6, 3.5, 'Y').cloud(37, 10, 10, 'W').cloud(4, 21, 9, 'W').px('C', [33, 10], [34, 10], [35, 10], [36, 10], [1, 21], [2, 21], [3, 21]);
    const zig = (x) => [0, 1, 2, 1, 0, -1, 0, 2, 3, 1][((x % 10) + 10) % 10];
    const back = part().poly([[25, 44], [36, 15], [39, 18], [46, 30], [46, 44]], 'S').poly([[-2, 44], [-2, 28], [5, 20], [9, 24], [20, 44]], 'S');
    back.where((x, y) => back.get(x, y) === 'S' && ((x > 22 && y < 22 + zig(x)) || (x < 22 && y < 26 + zig(x))), 'W').outline();
    back.where((x, y) => back.get(x, y) === 'S' && x > 22 && x > 37 + (y - 15) * 0.2, 'V').where((x, y) => back.get(x, y) === 'W' && x > 37 + (y - 15) * 0.2, 'C');
    const m = part().poly([[21, 2], [23, 4], [25, 5], [29, 11], [31, 12], [43, 34], [43, 44], [0, 44], [0, 36], [9, 22], [11, 21], [16, 9], [18, 8]], 'S');
    const ridge = (y) => 21 + (y - 2) * 0.22 + [0, 1, 1, 0, -1, 0][y % 6];
    m.where((x, y) => m.get(x, y) === 'S' && y < 20 + zig(x) * 1.5 - Math.abs(x - 22) * 0.12, 'W');
    m.outline();
    m.where((x, y) => m.get(x, y) === 'S' && x > ridge(y), 'V').where((x, y) => m.get(x, y) === 'W' && x > ridge(y), 'C');
    // snow lying in the gullies, and a few crags
    m.line(15, 22, 11, 30, 'W').line(14, 24, 12, 28, 'W').line(19, 24, 17, 31, 'W').line(8, 28, 5, 33, 'W');
    m.line(28, 24, 31, 31, 'C').line(33, 24, 36, 30, 'C').line(25, 25, 26, 30, 'C').line(36, 33, 38, 36, 'C');
    m.px('K', [11, 33], [12, 34], [20, 33], [21, 34], [16, 29], [17, 30]).px('S', [30, 34], [31, 35], [27, 33], [34, 32], [35, 33], [30, 27], [31, 28]);
    const snow = part().ell(21.5, 47, 31, 11, 'W').outline();
    snow.px('C', [3, 41], [4, 41], [5, 41], [20, 39], [21, 39], [22, 39], [23, 40], [30, 42], [31, 42], [32, 42], [14, 42], [15, 42], [38, 41], [39, 41]);
    const hut = part().rect(6, 33, 12, 38, 'N').poly([[4, 33], [9, 28], [14, 33]], 'R').rect(11, 27, 12, 30, 'N').outline();
    hut.rect(7, 28, 11, 28, 'W').px('W', [8, 29], [9, 29], [10, 29], [6, 30], [5, 31], [12, 30], [13, 31], [11, 26], [12, 26]).rect(7, 34, 8, 35, 'Y').rect(10, 35, 11, 38, 'A').px('K', [11, 37]);
    const pine = (l, x, y) => l.rows(x, y, ['..W..', '.DWD.', '.DDD.', 'DDWDD', 'DWDDD', 'DDDDD', '..N..']);
    const pines = part();
    pine(pines, 28, 31); pine(pines, 37, 32); pine(pines, 33, 34);
    pines.outline();
    return s.draw(back).draw(m).draw(snow).draw(hut).draw(pines);
  }],

  ['hippo', () => {
    const s = scene(S, S, 'G');
    for (const [x, h] of [[1, 9], [3, 12], [6, 7], [9, 10], [34, 8], [37, 12], [40, 9], [42, 6], [14, 5], [29, 5], [24, 4]]) s.rect(x, 13 - h, x, 13, 'D');
    s.rect(3, 0, 3, 3, 'N').rect(37, 0, 37, 3, 'N').rect(9, 2, 9, 4, 'N').px('Y', [6, 5], [34, 4], [42, 6], [12, 9], [31, 10]);
    s.band(13, 43, 'C').band(13, 13, 'D');
    s.rect(0, 16, 4, 16, 'W').rect(39, 18, 43, 18, 'W').rect(1, 22, 3, 22, 'B').rect(40, 24, 43, 24, 'B');
    const body = part().ell(21.5, 25, 19, 12, 'P').outline();
    body.shade('P', 'V', { depth: 2 }).px('M', [6, 19], [7, 18], [8, 17]);
    const head = part().ell(21.5, 18, 10, 8.5, 'P').circ(12.5, 10.5, 2.6, 'P').circ(30.5, 10.5, 2.6, 'P').circ(16, 12, 3.2, 'P').circ(27, 12, 3.2, 'P').outline();
    head.px('M', [12, 10], [12, 11], [13, 11], [31, 10], [31, 11], [30, 11]).circ(16, 12, 1.7, 'W').circ(27, 12, 1.7, 'W').px('K', [16, 12], [16, 13], [17, 12], [17, 13], [26, 12], [26, 13], [27, 12], [27, 13]);
    head.px('W', [16, 12], [26, 12]).shade('P', 'V');
    const muz = part().ell(21.5, 28.5, 14.5, 8.5, 'P').outline();
    muz.shade('P', 'V', { depth: 2 }).rect(15, 23, 16, 24, 'U').rect(27, 23, 28, 24, 'U').px('W', [10, 24], [11, 23], [12, 22]);
    muz.arc(21.5, 26.5, 11.5, 5.6, 15, 165, 'K').rect(12, 31, 13, 33, 'W').rect(30, 31, 31, 33, 'W');
    muz.px('M', [8, 27], [9, 27], [34, 27], [35, 27], [8, 28], [9, 28], [34, 28], [35, 28]).px('V', [19, 28], [21, 29], [23, 28], [20, 26], [22, 26]);
    const bird = part().rows(19, 5, ['.YY..', 'YYYY.', '.YYYY', '.YYY.']).outline().px('K', [20, 6]).px('O', [17, 6], [18, 6], [20, 9], [22, 9], [22, 7], [23, 7], [22, 8]);
    s.draw(body).draw(head).draw(bird).draw(muz);
    // the river in front
    s.band(36, 43, 'C');
    for (let x = 0; x < S; x++) if (x % 8 < 4) s.px('C', [x, 35]);
    s.px('W', [5, 36], [6, 36], [7, 36], [12, 35], [13, 35], [18, 36], [19, 36], [24, 35], [25, 35], [26, 35], [31, 36], [32, 36], [36, 35], [37, 35]);
    for (const [x, y, n] of [[8, 38, 8], [22, 38, 9], [14, 40, 12], [3, 41, 5], [33, 40, 6], [18, 42, 6]]) s.rect(x, y, x + n - 1, y, 'B');
    const pads = part().ell(5, 39, 4, 1.6, 'D').ell(38.5, 42, 4, 1.4, 'D').outline('V');
    pads.px('G', [3, 38], [4, 38], [37, 41], [38, 41]).px('M', [6, 38], [7, 38], [6, 37], [39, 41], [40, 41], [40, 40]).px('C', [5, 40], [39, 43]);
    return s.draw(pads);
  }],

  ['giant tree', () => {
    const s = scene(S, S, 'A');
    s.cloud(38, 33, 9, 'W').cloud(4, 31, 8, 'W');
    s.band(38, 43, 'G').band(38, 38, 'D');
    s.px('D', [2, 41], [3, 40], [4, 41], [38, 42], [39, 41], [40, 42], [14, 42], [30, 43]).px('Y', [6, 40], [36, 40], [41, 39], [1, 43]).px('M', [8, 42], [33, 41], [27, 43], [3, 39], [42, 43], [12, 43]);
    // the path to the door
    s.px('A', [20, 41], [21, 41], [22, 41], [23, 41], [19, 42], [20, 42], [21, 42], [22, 42], [18, 43], [19, 43], [20, 43], [21, 43]);
    const t = part().where((x, y) => y >= 18 && y <= 40 && Math.abs(x - 21.5) <= 7.2 + ((y - 18) / 22) ** 5 * 8, 'N');
    t.outline();
    t.shade('N', 'U', { depth: 2 });
    t.line(15, 26, 15, 34, 'A').line(16, 27, 16, 30, 'A').line(14, 36, 12, 39, 'A').line(18, 26, 18, 29, 'A').px('A', [10, 40], [11, 40], [17, 32], [17, 33]);
    t.line(25, 26, 25, 31, 'K').line(26, 34, 28, 39, 'K').line(18, 36, 17, 39, 'K').px('K', [25, 37], [25, 38], [19, 31], [19, 32]);
    // a tiny door, a window and a lantern
    const door = part().rect(20, 35, 23, 40, 'R').rect(21, 34, 22, 34, 'R').rect(21, 28, 22, 29, 'Y').outline();
    door.px('Y', [22, 38]).px('U', [23, 35], [23, 36], [23, 37], [23, 39], [23, 40]).px('Y', [26, 34], [26, 35]).px('K', [26, 33]);
    // a swing on the lowest branch
    const swing = part().rect(35, 22, 35, 32, 'K').rect(39, 22, 39, 32, 'K').rect(34, 33, 40, 33, 'N').outline().rect(35, 22, 35, 31, 'N').rect(39, 22, 39, 31, 'N');
    const c = part();
    for (const [x, y, r] of [[21.5, 11.5, 10.5], [14, 8, 6], [29, 8, 6], [9, 14.5, 7.5], [34, 14.5, 7.5], [5.5, 19, 4.5], [37.5, 19, 4.5], [15, 19.5, 6], [28, 19.5, 6], [21.5, 20, 5]]) c.circ(x, y, r, 'G');
    c.outline();
    c.shade('G', 'D', { depth: 2 });
    for (const [x, y, r] of [[14, 8, 6], [9, 14.5, 7.5], [21.5, 11.5, 7], [29, 9, 5], [15, 19.5, 5], [33, 15, 5]]) c.arc(x, y, r, r, 15, 100, 'D');
    c.px('Y', [11, 5], [12, 4], [13, 4], [5, 11], [6, 10], [7, 10], [18, 6], [19, 5], [20, 5], [27, 5], [28, 4], [4, 17], [5, 16], [13, 16], [14, 15], [24, 14], [25, 13], [33, 10], [34, 9]);
    for (const [x, y] of [[9, 9], [17, 13], [30, 14], [24, 7], [36, 17], [10, 20], [26, 21]]) c.rect(x, y, x + 1, y + 1, 'R').px('W', [x, y]);
    // a bluebird at the top
    const bird = part().rows(20, 0, ['.BB.', 'BBBB', '.BB.']).outline().px('K', [21, 0]).px('Y', [19, 1]).px('W', [22, 2]);
    return s.draw(swing).draw(t).draw(door).draw(c).draw(bird);
  }],

  ['jumbo jet', () => {
    const s = scene(S, S, 'U');
    s.band(36, 43, 'O').circ(6, 6, 4, 'Y').circ(8, 5, 3.4, 'U');
    s.px('W', [15, 3], [25, 2], [33, 3], [41, 2], [2, 15], [40, 26], [20, 8]).twinkle(31, 31, 'W').twinkle(11, 34, 'W');
    s.cloud(8, 43, 17, 'M').cloud(33, 44, 20, 'M').cloud(22, 45, 12, 'P').cloud(41, 37, 8, 'P');
    const f = part();
    taper(f, 8, 20, 38, 19, 5.7, 2.4, 'W');
    f.ell(12, 15.5, 7.5, 3.4, 'W').poly([[31, 16], [37, 4], [42, 4], [40, 17]], 'R');
    f.outline();
    f.where((x, y) => f.get(x, y) === 'W' && y >= 24, 'S').where((x, y) => f.get(x, y) === 'W' && y === 22, 'R').where((x, y) => f.get(x, y) === 'W' && y === 23, 'V');
    for (let x = 9; x <= 33; x += 2) f.px('K', [x, 19]);
    for (let x = 10; x <= 16; x += 2) f.px('K', [x, 15]);
    f.px('C', [4, 18], [5, 17], [5, 18], [6, 17], [6, 16], [7, 16]).px('K', [4, 19], [5, 19], [6, 18], [7, 17]).circ(38.5, 9.5, 1.7, 'Y').px('W', [8, 13], [9, 13], [10, 12]);
    const tailp = part().poly([[34, 19], [42, 16], [43, 18], [38, 21]], 'S').outline();
    const farw = part().poly([[17, 15], [23, 15], [30, 7], [27, 7]], 'S').rrect(21, 9, 24, 11, 1, 'S').outline().px('K', [21, 10]);
    const wing = part().poly([[16, 23], [25, 23], [35, 37], [31, 37]], 'W').outline();
    wing.shade('W', 'S');
    const eng = part().rrect(16, 27, 22, 30, 1.5, 'S').rrect(22, 32, 28, 35, 1.5, 'S').outline();
    eng.rect(16, 28, 16, 29, 'K').rect(22, 33, 22, 34, 'K').px('W', [18, 27], [19, 27], [24, 32], [25, 32]).px('V', [21, 30], [20, 30], [19, 30], [27, 35], [26, 35], [25, 35]);
    for (const l of [farw, f, tailp, wing, eng]) s.draw(shear(l, 21.5, 7));
    return s;
  }],

  ['hot air balloon', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 14, 10, 'W').cloud(40, 30, 9, 'W').cloud(39, 5, 7, 'W');
    s.px('K', [1, 24], [2, 25], [3, 24], [40, 13], [41, 14], [42, 13]);
    s.ell(8, 45, 15, 6, 'G').ell(35, 46, 17, 6.5, 'D');
    // a tiny house and trees far below
    s.rows(3, 37, ['.RR.', 'RRRR', 'WWWW', 'WKWW']).px('D', [9, 38], [10, 38], [9, 39], [10, 39], [13, 39], [13, 40]).px('G', [33, 41], [34, 41], [38, 40], [39, 40], [29, 42]).px('Y', [10, 42], [11, 42], [12, 43], [13, 43]);
    const cx = 21.5, cy = 16.5, r = 16, neck = 32;
    const hw = (y) => (y <= cy ? r * Math.sqrt(Math.max(0, 1 - ((y - cy) / r) ** 2)) : 3 + (r - 3) * (1 - ((y - cy) / (neck - cy)) ** 1.9));
    const cols = ['R', 'O', 'Y', 'G', 'C', 'B', 'P'], dark = { O: 'R', Y: 'O', G: 'D', C: 'B', B: 'V', P: 'V' };
    const b = part();
    b.where((x, y) => y >= cy - r && y <= neck && Math.abs(x - cx) <= hw(y), 'W');
    for (let y = 0; y <= neck; y++) for (let x = 0; x < S; x++) if (b.get(x, y) === 'W') {
      const t = Math.max(-1, Math.min(1, (x - cx) / Math.max(hw(y), 0.5)));
      b.set(x, y, cols[Math.min(6, Math.floor(((0.45 * t + 0.55 * (Math.asin(t) / (Math.PI / 2)) + 1) / 2) * 7))]);
    }
    b.outline();
    const lo = [];
    for (let y = 0; y <= neck; y++) for (let x = 0; x < S; x++) {
      const c = b.get(x, y);
      if (!dark[c] || (x - cx) + (y - cy) * 0.7 < 3) continue;
      if ((c === 'P' ? [[1, 0], [0, 1]] : [[1, 0], [2, 0], [0, 1], [0, 2], [1, 1]]).some(([dx, dy]) => b.get(x + dx, y + dy) === 'K')) lo.push([x, y, dark[c]]);
    }
    for (const [x, y, c] of lo) b.set(x, y, c);
    b.px('W', [9, 8], [10, 7], [11, 6], [9, 9], [10, 8], [12, 5]);
    // a seam round the middle
    for (let x = 0; x < S; x++) { const y = Math.round(cy + 3 + 3.5 * Math.sqrt(Math.max(0, 1 - ((x - cx) / r) ** 2))); if (dark[b.get(x, y)] || 'URODBV'.includes(b.get(x, y) || '-')) b.set(x, y, 'W'); }
    b.rect(19, 32, 24, 32, 'N');
    const basket = part().rect(18, 37, 25, 41, 'N').outline();
    basket.rect(18, 37, 25, 37, 'A').px('A', [19, 39], [21, 39], [23, 39], [20, 40], [22, 40], [24, 40]).px('K', [25, 39], [25, 40], [25, 41]);
    const ropes = part().line(18, 33, 18, 36, 'K').line(25, 33, 25, 36, 'K').px('Y', [23, 34], [23, 35]).px('O', [23, 36]);
    ropes.rows(19, 35, ['G.G', 'GGG']);
    return s.draw(ropes).draw(b).draw(basket);
  }],

  ['ringed planet', () => {
    const s = scene(S, S, 'K');
    s.ell(7, 36, 12, 7, 'V').ell(37, 7, 11, 7, 'V').ell(2, 7, 7, 5, 'V').ell(40, 38, 8, 5, 'V');
    s.sprinkle('W', 18, 3).twinkle(13, 3, 'C').twinkle(40, 30, 'C').twinkle(3, 20, 'Y').twinkle(30, 40, 'Y');
    const cx = 21.5, cy = 21.5, r = 13, a = (-18 * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
    const uv = (x, y) => [(x - cx) * co + (y - cy) * si, -(x - cx) * si + (y - cy) * co];
    const inRing = (x, y) => { const [u, v] = uv(x, y); return (u / 21) ** 2 + (v / 6.4) ** 2 <= 1 && (u / 15.5) ** 2 + (v / 3.4) ** 2 >= 1; };
    const ringCol = (x, y) => { const [u, v] = uv(x, y); return (u / 18.4) ** 2 + (v / 5) ** 2 <= 1 ? 'P' : 'M'; };
    const back = part().where((x, y) => inRing(x, y) && uv(x, y)[1] < 0, 'M');
    back.where((x, y) => back.get(x, y) === 'M' && ringCol(x, y) === 'P', 'P').swap('M', 'U').swap('P', 'V').swap('U', 'P');
    const p = part().circ(cx, cy, r, 'Y');
    p.where((x, y) => { if (p.get(x, y) !== 'Y') return false; const v = uv(x, y)[1]; return (v >= -10.5 && v < -8.5) || (v >= 0.5 && v < 2.5) || (v >= 7 && v < 9.5); }, 'O');
    p.where((x, y) => { if (p.get(x, y) !== 'Y') return false; const v = uv(x, y)[1]; return (v >= -8.5 && v < -7.5) || (v >= 9.5 && v < 11); }, 'A');
    rell(p, 24.5, 10.8, 2.6, 1.4, -18, 'R');
    p.outline();
    const dk = { Y: 'O', O: 'R', A: 'O', R: 'U' };
    p.where((x, y) => 'YOA'.includes(p.get(x, y) || '-') && Math.hypot(x - cx + 4, y - cy + 4) > r + 1.6, '*');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (p.g[y][x] === '*') p.g[y][x] = 'N';
    p.px('W', [13, 13], [14, 12], [15, 11], [13, 14]);
    p.rect(15, 16, 16, 17, 'K').rect(22, 14, 23, 15, 'K').px('W', [15, 16], [22, 14]).px('K', [17, 20], [18, 21], [19, 21], [20, 21], [21, 20], [22, 20], [23, 19]).px('M', [13, 19], [14, 19], [13, 20], [14, 20], [25, 16], [26, 16], [25, 17], [26, 17]);
    const front = part().where((x, y) => inRing(x, y) && uv(x, y)[1] >= 0, 'M');
    front.where((x, y) => front.get(x, y) === 'M' && ringCol(x, y) === 'P', 'P').outline();
    const rocket = part().rows(4, 3, ['..R..', '.RRR.', '.WWW.', '.WCW.', '.WWW.', 'RWWWR', 'R.S.R']).outline().px('Y', [6, 10], [6, 11], [5, 11]).px('O', [6, 12], [7, 11]);
    const moon = part().circ(37.5, 36.5, 3.2, 'S').outline().px('V', [37, 35], [39, 37], [36, 38], [39, 38], [38, 39]).px('W', [36, 35], [35, 36]);
    const moon2 = part().circ(36.5, 4.5, 1.8, 'C').outline().px('W', [36, 4]);
    return s.draw(back).draw(p).draw(front).draw(rocket).draw(moon).draw(moon2);
  }],

  ['ocean liner', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 10, 'W').cloud(40, 20, 9, 'W').px('K', [38, 10], [39, 11], [40, 10], [41, 11], [42, 10]);
    s.band(35, 43, 'B');
    const smoke = part();
    for (const [x, y, r] of [[21, 4, 1.6], [25, 3, 2], [30, 3, 2.4], [35, 3, 2.8], [41, 4, 3.2], [33, 5, 1.4], [27, 5, 1.2]]) smoke.circ(x, y, r, 'S');
    smoke.px('W', [24, 2], [25, 1], [29, 1], [30, 1], [34, 1], [35, 0], [36, 0], [40, 1], [41, 1]);
    const fun = part().rect(18, 7, 21, 15, 'R').rect(24, 7, 27, 15, 'R').rect(30, 7, 33, 15, 'R').outline();
    for (const x of [18, 24, 30]) fun.rect(x, 7, x + 3, 8, 'K').rect(x + 3, 9, x + 3, 15, 'U').rect(x, 10, x + 2, 10, 'Y');
    const sup = part().rect(8, 21, 37, 25, 'W').rect(11, 16, 35, 20, 'W').rect(11, 13, 16, 15, 'W').outline();
    sup.shade('W', 'S');
    for (let x = 10; x <= 36; x += 2) sup.px('K', [x, 23]);
    for (let x = 13; x <= 17; x += 2) sup.px('B', [x, 18]);
    sup.rect(12, 14, 15, 14, 'B');
    for (const x of [19, 25, 31]) sup.rect(x, 18, x + 3, 19, 'O').rect(x, 20, x + 3, 20, 'K').px('K', [x - 1, 18], [x + 4, 18]);
    const masts = part().rect(7, 9, 7, 24, 'K').rect(39, 12, 39, 24, 'K').px('R', [8, 9], [9, 9], [8, 10], [9, 10], [10, 9]);
    masts.line(6, 12, 1, 24, 'K');
    const hull = part().poly([[0, 26], [43, 26], [41, 38], [6, 38]], 'V').outline();
    hull.rect(0, 26, 43, 26, 'W').where((x, y) => hull.get(x, y) === 'V' && y >= 33, 'R');
    for (let x = 6; x <= 38; x += 3) hull.px('Y', [x, 29]);
    for (let x = 9; x <= 36; x += 3) hull.px('Y', [x, 31]);
    hull.px('K', [3, 28], [3, 29], [2, 30], [4, 30], [3, 30]).where((x, y) => hull.get(x, y) === 'R' && x >= 36, 'U');
    s.draw(smoke).draw(masts).draw(fun).draw(sup).draw(hull);
    s.band(37, 43, 'B');
    s.px('W', [3, 36], [4, 36], [5, 37], [6, 37], [7, 37], [2, 37], [10, 37], [11, 37], [15, 37], [20, 37], [21, 37], [26, 37], [30, 37], [31, 37], [36, 37], [40, 37], [41, 36], [42, 36]);
    for (const [x, y, n] of [[0, 39, 5], [8, 40, 6], [18, 39, 5], [5, 42, 6], [16, 42, 5], [40, 40, 4], [24, 43, 5]]) s.rect(x, y, x + n - 1, y, 'V');
    s.px('C', [1, 38], [2, 38], [12, 38], [13, 38], [22, 41], [23, 41], [9, 41], [41, 42], [42, 42]);
    const tug = part().rows(29, 36, ['....Y....', '..WWWW...', '..WBWB...', 'GGGGGGGGG', '.GGGGGGG.']).outline();
    tug.px('D', [36, 40], [35, 40], [37, 39], [34, 40], [33, 40], [37, 40]).px('W', [28, 41], [27, 41], [38, 41], [39, 41]);
    return s.draw(tug);
  }],

  ['big top', () => {
    const s = scene(S, S, 'B');
    s.poly([[9, 24], [0, 4], [0, 0], [4, 0], [13, 24]], 'C').poly([[34, 24], [43, 4], [43, 0], [39, 0], [30, 24]], 'C');
    s.sprinkle('W', 12, 2, { y1: 20, only: 'B' }).circ(35, 5, 2.6, 'Y').circ(36.2, 4.4, 2.2, 'B');
    s.band(38, 43, 'G').band(38, 38, 'D').px('D', [2, 41], [3, 40], [9, 42], [34, 42], [40, 40], [41, 41]);
    s.poly([[19, 38], [24, 38], [28, 43], [15, 43]], 'A');
    const cx = 21.5, peak = 6, eave = 22;
    const hw = (y) => 1.5 + 18.5 * ((y - peak) / (eave - peak)) ** 1.7;
    const stripe = (x, half) => (Math.min(8, Math.floor((((x - cx) / half + 1) / 2) * 9)) % 2 ? 'W' : 'R');
    const walls = part().where((x, y) => x >= 3 && x <= 40 && y >= 22 && y <= 38, 'W');
    walls.where((x, y) => walls.get(x, y) === 'W' && stripe(x, 20) === 'R', 'R').outline();
    walls.where((x, y) => x >= 34 && walls.get(x, y) === 'W', 'S').where((x, y) => x >= 34 && walls.get(x, y) === 'R', 'U').rect(3, 25, 40, 25, 'U');
    const door = part().rect(17, 29, 26, 38, 'K').rect(18, 28, 25, 28, 'K');
    door.rect(19, 30, 24, 38, 'Y').rect(20, 32, 23, 38, 'O').poly([[18, 29], [21, 29], [18, 37]], 'U').poly([[25, 29], [22, 29], [25, 37]], 'U').px('K', [21, 35], [22, 35], [21, 36], [22, 36], [21, 37], [22, 37], [21, 38], [22, 38], [21, 34], [22, 34], [21, 33], [22, 33]);
    const roof = part().where((x, y) => y >= peak && y <= eave && Math.abs(x - cx) <= hw(y), 'W');
    roof.where((x, y) => roof.get(x, y) === 'W' && stripe(x, hw(y)) === 'R', 'R').outline();
    roof.where((x, y) => roof.get(x, y) === 'W' && (x - cx) / hw(y) > 0.5, 'S').where((x, y) => roof.get(x, y) === 'R' && (x - cx) / hw(y) > 0.5, 'U');
    const val = part().rect(1, 22, 42, 23, 'Y');
    for (let x = 1; x <= 42; x++) if ((x - 1) % 4 === 1 || (x - 1) % 4 === 2) val.set(x, 24, 'Y');
    val.outline().where((x, y) => val.get(x, y) === 'Y' && x >= 34, 'O');
    const flag = part().rect(21, 1, 21, 5, 'K').rows(22, 0, ['YYYY..', 'YYYYYY', 'YYYY..']).outline();
    const poles = part().rect(4, 13, 4, 21, 'K').rect(39, 13, 39, 21, 'K').rows(5, 13, ['YY.', 'YYY', 'YY.']).rows(36, 13, ['.YY', 'YYY', '.YY']);
    // a few tiny people on their way in
    const folk = part().rows(8, 35, ['A', 'O', 'O', 'O']).rows(11, 37, ['A', 'C']).rows(31, 37, ['A', 'Y']).rows(34, 35, ['A', 'C', 'C', 'C']).outline();
    return s.draw(poles).draw(walls).draw(door).draw(roof).draw(val).draw(flag).draw(folk);
  }],

  ['skyscrapers', () => {
    const s = scene(S, S, 'A');
    s.circ(39, 12, 4.6, 'O').circ(39, 12, 3.2, 'Y');
    s.px('K', [3, 5], [4, 6], [5, 5], [9, 9], [10, 10], [11, 9]).rect(36, 3, 42, 3, 'W').rect(38, 2, 41, 2, 'W').rect(0, 9, 4, 9, 'W');
    const win = (l, x0, y0, x1, y1, sx, sy, c, h = 1) => { for (let y = y0; y <= y1; y += sy) for (let x = x0; x <= x1; x += sx) l.rect(x, y, x, y + h - 1, c); return l; };
    const t2 = part().rect(9, 21, 15, 43, 'S').outline();
    win(t2, 10, 23, 14, 40, 2, 2, 'V').rect(15, 21, 15, 43, 'V');
    const t5 = part().rect(35, 20, 42, 43, 'P').rect(37, 18, 40, 19, 'P').outline();
    win(t5, 36, 22, 41, 40, 3, 3, 'M', 2).rect(42, 20, 42, 43, 'V').px('V', [40, 18], [40, 19]);
    const t1 = part().rect(1, 13, 8, 43, 'B').rect(3, 9, 6, 12, 'N').outline();
    win(t1, 2, 15, 6, 40, 2, 3, 'C', 2).rect(8, 13, 8, 43, 'V').px('A', [3, 9], [3, 10]).px('K', [3, 11], [4, 11], [5, 11], [6, 11]).px('R', [4, 8], [5, 8]);
    const t4 = part().poly([[28, 12], [34, 7], [34, 43], [28, 43]], 'C').outline();
    for (let y = 14; y <= 42; y += 3) t4.rect(28, y, 34, y, 'B');
    t4.rect(31, 8, 31, 43, 'B').rect(34, 8, 34, 43, 'B').line(28, 19, 30, 17, 'W').line(28, 22, 30, 20, 'W').line(32, 28, 33, 27, 'W').line(32, 31, 33, 30, 'W').px('W', [29, 12], [30, 11]);
    const t3 = part().rect(15, 29, 27, 43, 'V').rect(16, 13, 26, 28, 'V').rect(18, 7, 24, 12, 'V').rect(20, 4, 22, 6, 'V').outline();
    t3.rect(21, 0, 21, 3, 'K').px('R', [21, 0], [20, 1], [22, 1], [21, 1]);
    win(t3, 17, 15, 25, 26, 2, 2, 'Y');
    win(t3, 16, 31, 26, 40, 2, 3, 'Y', 2);
    win(t3, 19, 8, 23, 11, 2, 2, 'Y');
    t3.px('O', [19, 17], [23, 21], [17, 23], [25, 15], [20, 31], [20, 32], [24, 37], [24, 38], [16, 34], [16, 35]).px('S', [15, 29], [16, 13], [18, 7], [20, 4]).rect(20, 41, 22, 43, 'Y').px('K', [21, 42], [21, 43]);
    s.draw(t2).draw(t5).draw(t1).draw(t4).draw(t3);
    // a cloud drifting past half way up, and the street far below
    s.rect(10, 18, 20, 19, 'W').rect(12, 17, 17, 17, 'W').rect(13, 20, 19, 20, 'S');
    s.band(42, 43, 'K');
    for (const x of [4, 12, 31, 39]) s.circ(x, 40.5, 1.6, 'G').px('K', [x, 42]);
    return s.px('Y', [7, 43], [8, 43], [9, 43], [25, 43], [26, 43], [35, 43], [36, 43]).px('R', [9, 42], [8, 42], [36, 42], [35, 42]);
  }],

  ['ferris wheel', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 16, 4, { y1: 36 }).twinkle(3, 4, 'Y').twinkle(40, 9, 'Y');
    s.band(32, 40, 'P').band(41, 43, 'D').px('G', [2, 41], [3, 41], [14, 42], [15, 42], [27, 41], [28, 41], [38, 42], [39, 42]);
    const cx = 21.5, cy = 19, R = 16;
    const legs = part().line(21, 19, 11, 41, 'W', 2).line(22, 19, 32, 41, 'W', 2).rect(8, 40, 35, 40, 'W').outline();
    legs.shade('W', 'S');
    const wheel = part().arc(cx, cy, R, R, 0, 360, 'W').arc(cx, cy, R - 4, R - 4, 0, 360, 'S');
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      wheel.line(cx, cy, cx + (R - 0.5) * Math.cos(a), cy + (R - 0.5) * Math.sin(a), 'S');
      const b = a + Math.PI / 8;
      wheel.set(Math.round(cx + R * Math.cos(b)), Math.round(cy + R * Math.sin(b)), 'Y').set(Math.round(cx + (R - 4) * Math.cos(b)), Math.round(cy + (R - 4) * Math.sin(b)), 'O');
    }
    const hub = part().circ(cx, cy, 2.6, 'Y').outline().px('O', [21, 19], [22, 19], [22, 20], [21, 20], [23, 20], [22, 21]).px('W', [20, 18]);
    const cars = part();
    ['R', 'Y', 'G', 'C', 'M', 'O', 'B', 'P'].forEach((c, k) => {
      const a = ((k * 45 - 90) * Math.PI) / 180, x0 = Math.round(cx + R * Math.cos(a) - 1.5), y0 = Math.round(cy + R * Math.sin(a)) + 1;
      const car = part().rrect(x0, y0, x0 + 3, y0 + 3, 1, c).rect(x0, y0 + 1, x0 + 3, y0 + 3, c).outline();
      car.rect(x0 + 1, y0 + 1, x0 + 2, y0 + 1, 'W').px('K', [x0 + 1, y0 - 2], [x0 + 2, y0 - 2]);
      cars.draw(car);
    });
    const booth = part().rows(1, 32, ['...Y...', '...R...', '..RWR..', '.RWRWR.', 'RWRWRWR', '.WWWWW.', '.WKKKW.', '.WKKKW.', '.WWWWW.']).outline();
    booth.px('Y', [3, 38], [4, 38]).px('S', [5, 37], [5, 38], [5, 39], [5, 40]);
    const bal = part().circ(39, 31, 1.5, 'R').circ(41.5, 33, 1.5, 'Y').circ(37, 33.5, 1.5, 'C').outline().line(39, 34, 39, 40, 'K').px('K', [38, 36], [40, 36], [40, 35]).px('W', [38, 30], [41, 32], [36, 33]);
    return s.draw(wheel).draw(legs).draw(hub).draw(cars).draw(booth).draw(bal);
  }],

  ['feast table', () => {
    const s = scene(S, S, 'G');
    for (let x = 2; x < S; x += 8) s.rect(x, 0, x + 2, 26, 'D');
    s.rect(0, 27, 43, 43, 'W').rect(0, 26, 43, 26, 'K').rect(0, 34, 43, 34, 'S').rect(0, 39, 43, 40, 'R');
    for (let x = 1; x < S; x += 4) s.px('Y', [x, 39], [x + 1, 40]);
    for (const x of [6, 15, 28, 37]) s.rect(x, 36, x, 38, 'S').rect(x, 41, x, 43, 'S');
    const candles = part().rect(15, 8, 16, 20, 'W').rect(21, 11, 22, 20, 'W').outline();
    candles.px('S', [16, 9], [16, 11], [16, 13], [16, 15], [22, 12], [22, 14]);
    const flames = part().rows(15, 3, ['.Y', 'YY', 'YO', 'OO']).rows(21, 6, ['.Y', 'YY', 'YO', 'OO']).outline();
    // the roast in the middle
    const plat = part().ell(20.5, 29.5, 12, 2.8, 'S').outline();
    plat.rect(11, 28, 18, 28, 'W').px('V', [29, 31], [30, 31], [31, 30], [25, 32], [26, 32], [27, 32]);
    const bone = part().line(29, 16, 31, 13, 'W', 1.7).circ(31, 11.8, 1.2, 'W').circ(32.4, 13.6, 1.2, 'W').outline();
    const roast = part().ell(20.5, 23, 8.6, 5.8, 'O');
    rell(roast, 26.5, 18.5, 4.4, 2.9, -40, 'O');
    roast.outline();
    roast.shade('O', 'N', { depth: 2 }).arc(20.5, 23, 6, 3.8, 200, 262, 'Y', 2).px('W', [15, 20]).px('Y', [25, 17], [26, 16], [27, 16]);
    roast.px('N', [22, 19], [23, 20], [24, 21], [25, 22], [26, 22], [27, 22], [28, 21]);
    const greens = part().px('G', [9, 28], [10, 29], [11, 28], [12, 29], [13, 28], [28, 28], [29, 29], [30, 28], [31, 29], [32, 28], [16, 29], [17, 28], [24, 28], [25, 29]).draw(part().rect(14, 27, 15, 28, 'R').rect(26, 27, 27, 28, 'R').outline().px('W', [14, 27], [26, 27]));
    // fruit on the left
    const pine = part().ell(6, 15, 3, 4.6, 'Y').outline();
    pine.shade('Y', 'O').px('O', [5, 12], [7, 14], [5, 16], [7, 18], [4, 14], [6, 16]);
    const crown = part().rows(3, 3, ['...G...', '..GGG..', 'G.GGG.G', 'GGGGGGG', '.GGGGG.', '..GGG..', '..GGG..']).outline().px('D', [6, 5], [6, 6], [6, 7], [6, 8], [4, 6], [8, 6], [5, 7], [7, 7]);
    const apple = part().circ(3, 21.5, 2.7, 'R').outline().px('W', [2, 20]);
    const orange = part().circ(9, 21.5, 2.5, 'O').outline().px('Y', [8, 20]).px('R', [10, 23], [11, 22]);
    const bowl = part().where((x, y) => y >= 24 && ((x - 6) / 6.6) ** 2 + ((y - 24) / 5.4) ** 2 <= 1, 'B').rect(4, 29, 8, 31, 'B').rect(2, 31, 10, 31, 'B').outline();
    bowl.shade('B', 'V').rect(0, 24, 12, 24, 'W').px('W', [2, 26], [3, 27]);
    const grapes = part();
    for (const [x, y] of [[11, 23], [13, 23], [12, 25], [14, 25], [13, 27], [12, 29]]) grapes.circ(x, y, 1.2, 'P');
    grapes.outline().px('M', [11, 22], [13, 22], [12, 24], [14, 24], [13, 26]).px('V', [12, 30], [14, 26], [14, 28]);
    // cake on the right
    const stand = part().ell(37.5, 28, 5.6, 1.4, 'S').rect(36, 29, 39, 31, 'S').rect(34, 32, 41, 32, 'S').outline();
    stand.px('V', [39, 29], [39, 30], [39, 31], [41, 32], [40, 32]).px('W', [33, 27], [34, 27], [35, 27]);
    const cake = part().rrect(33, 19, 42, 26, 1, 'A').rrect(35, 12, 40, 18, 1, 'A').outline();
    cake.rect(33, 19, 42, 20, 'W').rect(35, 12, 40, 13, 'W');
    for (let x = 33; x <= 42; x++) if (x % 3 !== 1) cake.px('W', [x, 21]);
    for (let x = 35; x <= 40; x++) if (x % 3 !== 0) cake.px('W', [x, 14]);
    cake.rect(33, 23, 42, 23, 'M').rect(35, 16, 40, 16, 'M').shade('A', 'N').px('R', [35, 25], [38, 25], [41, 25]);
    const cherry = part().circ(37.5, 9.5, 1.8, 'R').outline().px('W', [37, 9]).px('G', [38, 6], [39, 5], [39, 4]);
    // bread and a goblet at the front
    const bread = part().ell(18, 32.5, 4, 1.8, 'A').outline().px('N', [16, 32], [18, 32], [20, 32]).px('N', [19, 34], [20, 34], [21, 33]);
    const cup = part().rect(26, 30, 28, 32, 'Y').rect(27, 33, 27, 34, 'Y').rect(26, 35, 28, 35, 'Y').outline().px('R', [26, 30], [27, 30], [28, 30]).px('O', [28, 31], [28, 32], [28, 35]);
    s.draw(candles).draw(flames).draw(pine).draw(crown).draw(plat).draw(bone).draw(roast).draw(greens).draw(apple).draw(orange).draw(bowl).draw(grapes).draw(stand).draw(cake).draw(cherry).draw(bread).draw(cup);
    return s;
  }],
];
