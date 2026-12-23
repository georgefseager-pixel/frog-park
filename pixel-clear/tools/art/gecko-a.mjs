// Gecko, first half: shy creatures, hiding, peeking out and curled up. 40 x 40.
// Snug and gentle: everything here is tucked away somewhere safe and warm.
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

export const pictures = [
  ['armadillo', () => {
    const s = scene(S, S, 'C');
    s.cloud(32, 9, 12, 'W').cloud(4, 12, 9, 'W');
    s.band(28, 39, 'G').band(28, 28, 'D');
    s.ell(21, 35, 15, 2.2, 'D');
    s.px('D', [2, 32], [3, 31], [4, 32], [36, 31], [37, 30], [38, 31], [3, 37], [4, 36], [35, 38], [36, 37]);
    for (const [x, y] of [[2, 34], [37, 34], [9, 38], [30, 38]]) s.twinkle(x, y, 'Y').px('W', [x, y]);
    const cx = 21, cy = 20, R = 13.5;
    const tail = part();
    capsule(tail, 29, 31, 35, 33.5, 1.7, 'M');
    capsule(tail, 35, 33.5, 38, 32, 1.1, 'M');
    tail.outline().px('U', [31, 33], [33, 34], [36, 34]);
    const shell = part().circ(cx, cy, R, 'A').outline();
    crescent(shell, 'A', 'N', cx, cy, R - 0.5, R - 0.5, 2.5);
    // three bands round the middle, a dotted shield at each end
    for (const rx of [3, 8.5]) shell.arc(cx, cy, rx, R, 90, 270, 'N').arc(cx, cy, rx, R, -90, 90, 'N');
    shell.where((x, y) => shell.get(x, y) === 'A' && Math.abs(x - cx) > 8.5 * Math.sqrt(Math.max(0, 1 - ((y - cy) / R) ** 2)) + 1.5 && y % 3 === 0 && (x + (y / 3) * 2) % 4 === 0, 'N');
    shell.arc(cx, cy, R - 2.5, R - 2.5, 205, 250, 'W').px('W', [10, 15]);
    shell.px('W', [14, 9], [14, 10], [19, 8], [19, 9], [24, 8], [24, 9]);
    // the face peeking out underneath
    const ears = part();
    capsule(ears, 12, 21, 10.5, 17, 1.6, 'M');
    capsule(ears, 16.5, 20.5, 17, 16.5, 1.6, 'M');
    ears.outline().line(11, 20, 11, 18, 'U').line(17, 20, 17, 18, 'U');
    const head = part().circ(13, 25.5, 5.2, 'M');
    capsule(head, 10, 28, 4.5, 31, 1.9, 'M');
    head.outline();
    head.shade('M', 'U').px('K', [3, 31], [3, 32], [4, 32]);
    head.rect(10, 24, 11, 26, 'K').px('W', [10, 24]).px('U', [13, 28], [14, 28]).px('K', [7, 32], [8, 31]);
    head.ell(14.5, 21.6, 3, 1.4, 'A').px('N', [13, 22], [15, 21], [16, 22]).px('K', [12, 20], [13, 20], [14, 20], [15, 20], [16, 20], [17, 20]);
    const paws = part().ell(19, 33.5, 2.4, 1.3, 'M').ell(26, 33.8, 2.4, 1.3, 'M').outline().px('W', [17, 34], [19, 34], [24, 34], [26, 34]);
    return s.draw(tail).draw(shell).draw(paws).draw(ears).draw(head);
  }],

  ['pill bug', () => {
    const s = scene(S, S, 'D');
    s.px('G', [2, 3], [3, 3], [2, 4], [36, 2], [37, 3], [37, 2], [1, 12], [2, 13], [37, 37], [36, 36], [38, 30], [20, 1], [21, 2], [3, 38], [4, 37]);
    // a fallen leaf to sit on
    const leaf = part();
    const co = Math.cos(-0.3), si = Math.sin(-0.3);
    leaf.where((x, y) => { const dx = x - 19.5, dy = y - 26, u = dx * co + dy * si, v = -dx * si + dy * co; return Math.abs(u) <= 22 && Math.abs(v) <= 11.5 * (1 - (u / 22) ** 2); }, 'O');
    leaf.outline();
    leaf.edge('O', 'R', 'b', { against: 'K' });
    leaf.line(0, 32, 39, 20, 'Y');
    for (const [x, y] of [[7, 30], [30, 23]]) leaf.line(x, y, x - 1, y - 4, 'Y').line(x + 2, y, x + 5, y + 4, 'Y');
    // the plates, each one tucked under the next, ending in the face
    const cx = 20.5, cy = 18.5, R = 13;
    const bug = part();
    const plate = (px, py, r) => {
      const p = part().where((x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= R * R && (x - px) ** 2 + (y - py) ** 2 <= r * r, 'S').outline();
      bug.draw(p);
    };
    for (const a of [150, 115, 80, 45, 10, -25, -60, -95, -130]) plate(cx + Math.cos((a * Math.PI) / 180) * 5.5, cy + Math.sin((a * Math.PI) / 180) * 5.5, 8);
    plate(13.5, 19.5, 6.5);
    crescent(bug, 'S', 'V', cx, cy, R - 0.5, R - 0.5, 3);
    bug.edge('S', 'V', 'r', { against: 'K' });
    bug.arc(cx, cy, R - 1.5, R - 1.5, 215, 300, 'W').px('W', [10, 15], [11, 15], [10, 16]);
    bug.rect(10, 18, 11, 20, 'K').rect(15, 18, 16, 20, 'K').px('W', [10, 18], [15, 18]).px('K', [12, 22], [13, 23], [14, 22]);
    const feel = part().curve([10, 14], [5, 12], [3, 16], 'K').curve([14, 13], [12, 7], [7, 6], 'K').px('K', [3, 17], [6, 6]);
    const feet = part().rows(9, 26, ['W.W.W.W', 'W.W.W.W']).outline();
    s.draw(leaf).ell(21, 32, 11, 1.6, 'R').draw(feel).draw(feet).draw(bug);
    return s.px('M', [8, 21], [9, 21], [17, 21], [18, 21]).px('C', [32, 28], [33, 28], [32, 29], [33, 29], [4, 30], [5, 30], [4, 31], [5, 31]).px('W', [32, 28], [4, 30]);
  }],

  ['hermit crab', () => {
    const s = scene(S, S, 'C');
    s.circ(4, 5, 3.5, 'Y').cloud(17, 9, 10, 'W');
    s.band(20, 28, 'B').band(20, 20, 'W').band(28, 29, 'W').band(30, 39, 'A');
    s.px('W', [2, 23], [3, 23], [4, 23], [20, 24], [21, 24], [22, 24], [36, 26], [37, 26]);
    s.px('N', [3, 33], [37, 33], [33, 38], [9, 38], [20, 38], [2, 38], [38, 37], [14, 37]);
    const w3 = part().circ(35.5, 4.5, 2.4, 'M').outline();
    const w2 = part().circ(32, 8.5, 5, 'M').outline();
    crescent(w2, 'M', 'U', 32, 8.5, 4.5, 4.5, 1.5);
    const w1 = part().circ(25, 18, 11, 'M').outline();
    crescent(w1, 'M', 'U', 25, 18, 10.5, 10.5, 2.5);
    const sp = [];
    for (let t = 0; t <= 1; t += 0.01) { const a = 3.6 + t * 9.6, r = 9.6 - t * 8.6; sp.push([26 + Math.cos(a) * r, 18 + Math.sin(a) * r]); }
    w1.stroke(sp, 'U');
    w1.arc(25, 18, 8.6, 8.6, 215, 262, 'W').px('W', [16, 15]).px('W', [24, 13], [27, 12], [30, 14], [31, 21], [22, 24]);
    w1.ell(16, 25, 6, 5.2, 'K');
    const legs = part();
    capsule(legs, 25, 29.5, 25.5, 34.5, 1.1, 'O');
    capsule(legs, 30, 28.5, 32, 34, 1.1, 'O');
    capsule(legs, 34, 26, 37.5, 31, 1.1, 'O');
    legs.outline();
    const crab = part().ell(13, 26.5, 6.5, 5, 'O');
    crab.rect(8, 19, 9, 24, 'O').rect(16, 19, 17, 24, 'O');
    crab.outline();
    crab.shade('O', 'R');
    crab.px('K', [11, 28], [12, 29], [13, 29], [14, 28]).px('M', [8, 27], [9, 27], [16, 27], [17, 27]);
    const eyes = part().circ(8.5, 16.5, 2.3, 'W').circ(16.5, 16.5, 2.3, 'W').outline().rect(9, 16, 10, 17, 'K').rect(15, 16, 16, 17, 'K');
    const claws = part().circ(5, 32.5, 3.8, 'O').circ(20, 33.5, 3, 'O').outline();
    claws.shade('O', 'R').px('C', [1, 31]).px('K', [2, 31], [3, 32], [4, 32], [5, 33], [22, 32], [21, 33], [20, 33]).px('Y', [4, 30], [5, 30], [19, 31]);
    return s.draw(w3).draw(w2).draw(w1).draw(legs).draw(crab).draw(eyes).draw(claws);
  }],

  ['dormouse', () => {
    const s = scene(S, S, 'D');
    // hazel leaves in the corners
    const leaves = part();
    for (const [x, y, d] of [[4, 4, 40], [35, 4, -40], [4, 36, -40], [36, 36, 40]]) rell(leaves, x, y, 6, 3.6, d, 'G');
    leaves.outline().line(1, 1, 7, 7, 'D').line(38, 1, 32, 7, 'D').line(1, 39, 7, 33, 'D').line(39, 39, 33, 33, 'D');
    const cx = 19.5, cy = 20;
    const nest = part().circ(cx, cy, 17, 'N').outline();
    for (const [r, c] of [[16, 'A'], [14.5, 'Y'], [13, 'A']]) for (let a = 0; a < 360; a += 40) nest.arc(cx, cy, r, r, a + r * 7, a + r * 7 + 26, c);
    nest.circ(cx, cy, 11.5, 'K');
    const body = part().circ(cx + 0.5, cy + 0.5, 10, 'O').outline();
    crescent(body, 'O', 'N', cx + 0.5, cy + 0.5, 9.5, 9.5, 2);
    body.px('N', [22, 13], [24, 14], [26, 16], [20, 15], [23, 17]);
    // the tail wraps right round under the chin
    const tail = part().arc(cx + 0.5, cy + 0.5, 8, 8, -10, 140, 'O', 4).outline();
    tail.edge('O', 'N', 'br', { against: 'K' }).arc(cx + 0.5, cy + 0.5, 8.6, 8.6, 5, 125, 'A');
    const head = part().ell(13.5, 21, 6.5, 5.5, 'O').ell(10.5, 23.5, 4.5, 3.2, 'A').circ(17.5, 16.5, 2.4, 'M').outline();
    head.px('K', [16, 18], [17, 19], [18, 19], [19, 18]);
    head.px('K', [11, 20], [12, 21], [13, 21], [14, 21], [15, 20]).rect(6, 23, 7, 24, 'M').px('K', [9, 25], [10, 25]);
    head.px('W', [18, 16]).px('M', [14, 23], [15, 23]);
    const paw = part().ell(13.5, 27.5, 1.8, 1.2, 'A').ell(17.5, 28.5, 1.8, 1.2, 'A').outline();
    s.draw(leaves).draw(nest).draw(body).draw(tail).draw(head).draw(paw);
    s.px('W', [5, 21], [4, 20], [3, 20], [5, 26], [4, 27], [3, 27]);
    for (const [x, y] of [[1, 18], [37, 18], [37, 23]]) s.rect(x, y, x + 1, y + 1, 'R').px('W', [x, y]);
    return s;
  }],

  ['fox', () => {
    const s = scene(S, S, 'V');
    s.circ(31, 7, 4.5, 'Y').circ(29, 6, 4, 'V');
    s.px('W', [4, 4], [12, 8], [20, 3], [24, 11], [37, 15], [2, 14], [14, 2], [37, 2]).twinkle(7, 9, 'W');
    // snowy pines a little way off
    const pine = part().poly([[35, 8], [31, 16], [39, 16]], 'D').poly([[35, 13], [29, 23], [41, 23]], 'D').poly([[1, 16], [-3, 24], [5, 24]], 'D').poly([[1, 21], [-4, 30], [6, 30]], 'D');
    pine.px('W', [35, 8], [34, 9], [35, 9], [36, 10], [33, 14], [34, 14], [37, 15], [1, 16], [0, 17], [1, 17], [2, 18]);
    s.draw(pine);
    s.ell(19.5, 39, 26, 9, 'W').ell(24, 42, 22, 8, 'S');
    const body = part().ell(22, 23.5, 14, 9, 'O').outline();
    crescent(body, 'O', 'R', 22, 23.5, 13.5, 8.5, 2);
    body.arc(29, 26, 8, 9, 180, 290, 'R').px('R', [20, 17], [21, 16], [24, 18], [25, 17]);
    const head = part().circ(11.5, 24.5, 6.5, 'O').poly([[5, 21], [5, 12], [11, 18]], 'O').poly([[18, 21], [18, 12], [12, 18]], 'O').outline();
    head.px('K', [5, 12], [5, 13], [6, 14], [5, 14], [18, 12], [18, 13], [17, 14], [18, 14]).px('M', [6, 17], [7, 17], [7, 18], [8, 19], [6, 18], [17, 17], [16, 17], [16, 18], [15, 19], [17, 18]);
    head.ell(7.5, 27.5, 3, 3, 'W').ell(15.5, 27.5, 3, 3, 'W');
    head.px('K', [7, 24], [8, 25], [9, 25], [10, 24], [13, 24], [14, 25], [15, 25], [16, 24]).px('R', [11, 20], [12, 20], [11, 21]);
    const tail = part();
    capsule(tail, 34, 27, 30, 32, 3, 'O');
    capsule(tail, 30, 32, 17, 32.5, 3.2, 'O');
    tail.circ(12, 31.5, 3.4, 'W').outline();
    tail.edge('O', 'R', 'b', { against: 'K' }).shade('W', 'S').px('W', [16, 31], [16, 33]);
    return s.draw(body).draw(head).draw(tail).px('W', [3, 33], [36, 31], [28, 12]);
  }],

  ['cat in a box', () => {
    const s = scene(S, S, 'C');
    for (let x = 3; x < S; x += 8) s.rect(x, 0, x + 1, 31, 'W');
    s.band(32, 39, 'P').band(32, 32, 'V').ell(20, 37.5, 17, 1.6, 'V');
    const back = part().rect(7, 9, 32, 20, 'N').outline();
    back.px('W', [9, 15], [8, 15], [9, 17], [8, 18], [30, 15], [31, 15], [30, 17], [31, 18]);
    const tail = part().curve([30, 15], [39, 15], [35, 4], 'S', 3).outline();
    tail.px('V', [36, 12], [37, 12], [36, 9], [37, 9], [35, 6], [36, 6]).px('W', [34, 3], [35, 3], [34, 4]);
    const flaps = part().poly([[5, 19], [5, 23], [-1, 19], [-1, 15]], 'A').mirror(19.5).outline();
    flaps.px('N', [0, 19], [1, 20], [2, 20], [3, 21], [4, 22], [39, 19], [38, 20], [37, 20], [36, 21], [35, 22]);
    const cat = part().ell(19.5, 14, 9, 7.5, 'S').poly([[11.5, 11], [11.5, 3], [17, 8]], 'S').mirror(19.5).outline();
    cat.px('M', [13, 7], [13, 8], [14, 8], [13, 9], [26, 7], [26, 8], [25, 8], [26, 9]);
    cat.rect(19, 7, 20, 9, 'V').rect(16, 8, 16, 9, 'V').rect(23, 8, 23, 9, 'V').px('V', [11, 14], [12, 14], [11, 16], [28, 14], [27, 14], [28, 16]);
    cat.rect(14, 12, 17, 15, 'G').rect(22, 12, 25, 15, 'G').rect(15, 12, 16, 15, 'K').rect(23, 12, 24, 15, 'K').px('W', [15, 12], [23, 12]);
    cat.ell(19.5, 18, 3.6, 2.4, 'W').px('M', [19, 16], [20, 16]).px('K', [19, 17], [20, 17]);
    const box = part().rect(5, 20, 34, 36, 'A').outline();
    box.shade('A', 'N', { depth: 2 }).rect(5, 26, 34, 26, 'K').rect(5, 27, 32, 27, 'N');
    box.rect(18, 20, 21, 30, 'W').px('S', [21, 20], [21, 21], [21, 22], [21, 23], [21, 24], [21, 25], [21, 27], [21, 28], [21, 29], [21, 30], [18, 30], [19, 30], [20, 30]).rect(18, 26, 21, 26, 'K');
    box.heart(10.5, 29, 6, 'R').px('M', [9, 30]).px('N', [25, 31], [26, 31], [27, 31], [28, 31], [29, 31], [25, 33], [26, 33], [27, 33]);
    const paws = part().ell(12.5, 20, 2.6, 1.8, 'W').ell(26.5, 20, 2.6, 1.8, 'W').outline().px('S', [12, 21], [14, 21], [26, 21], [28, 21]);
    return s.draw(flaps).draw(back).draw(tail).draw(cat).draw(box).draw(paws);
  }],

  ['owl', () => {
    const s = scene(S, S, 'V');
    s.px('W', [2, 5], [1, 17], [3, 28], [37, 9], [38, 22], [36, 33], [2, 36]).twinkle(37, 3, 'Y').twinkle(2, 11, 'Y');
    const trunk = part().rect(6, 0, 33, 39, 'N').outline();
    trunk.rect(30, 0, 33, 39, 'U').rect(6, 0, 6, 39, 'A');
    for (const [x, y0, y1] of [[9, 0, 6], [10, 7, 11], [12, 32, 39], [9, 22, 33], [26, 0, 5], [29, 8, 20], [28, 28, 39], [22, 34, 39], [16, 0, 3], [17, 36, 39]]) trunk.rect(x, y0, x, y1, 'K');
    trunk.px('A', [8, 13], [8, 14], [8, 15], [11, 2], [11, 3], [14, 34], [14, 35], [24, 2], [24, 3], [25, 35], [25, 36]);
    // the hollow, with a lighter lip of worn wood
    trunk.ell(19.5, 19, 11.5, 12.5, 'K').ell(19.5, 19, 10.5, 11.5, 'A').ell(19.5, 19.5, 9.5, 10.5, 'K');
    const inHole = (x, y) => ((x - 19.5) / 9.5) ** 2 + ((y - 19.5) / 10.5) ** 2 <= 1;
    const owl = part().ell(19.5, 22, 8, 9.5, 'O').poly([[12, 17], [12, 10], [17, 14]], 'O').mirror(19.5);
    owl.ell(19.5, 26, 4.6, 3.6, 'A').px('N', [17, 25], [18, 26], [19, 25], [20, 25], [21, 26], [22, 25], [13, 24], [13, 26], [26, 24], [26, 26]);
    owl.where((x, y) => owl.get(x, y) !== null && (!inHole(x, y) || y > 27), '.');
    owl.circ(15.5, 19, 3.8, 'W').circ(23.5, 19, 3.8, 'W');
    owl.circ(15.5, 19, 2.4, 'Y').circ(23.5, 19, 2.4, 'Y').rect(15, 18, 16, 20, 'K').rect(23, 18, 24, 20, 'K').px('W', [15, 18], [23, 18]);
    owl.rect(19, 20, 20, 22, 'R').px('N', [18, 14], [19, 15], [20, 15], [21, 14]);
    s.draw(trunk).draw(owl);
    // the lip of the hollow in front, and two sets of toes holding on
    s.where((x, y) => inHole(x, y) && y >= 28, 'N').where((x, y) => inHole(x, y) && y === 28, 'A');
    s.px('Y', [14, 27], [15, 27], [16, 27], [14, 28], [16, 28], [23, 27], [24, 27], [25, 27], [23, 28], [25, 28]);
    const ivy = part();
    for (const [x, y] of [[4, 6], [7, 12], [3, 19], [6, 27], [4, 34], [35, 30], [33, 37], [36, 24]]) ivy.rows(x - 1, y - 1, ['GG.', 'GGG', '.GG']);
    ivy.outline().px('D', [5, 7], [8, 13], [4, 20], [7, 28], [5, 35], [36, 31], [34, 38], [37, 25]);
    return s.draw(ivy);
  }],

  ['rabbit', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 8, 11, 'W').cloud(34, 6, 9, 'W');
    s.ell(19.5, 40, 30, 29, 'G').arc(19.5, 40, 30, 29, 200, 340, 'D');
    s.px('D', [3, 22], [4, 21], [5, 22], [34, 21], [35, 20], [36, 21], [2, 35], [3, 34], [36, 36], [37, 35], [7, 30], [32, 29]);
    for (const [x, y] of [[4, 28], [35, 27], [8, 37], [31, 38], [2, 18], [37, 17]]) s.twinkle(x, y, 'Y').px('O', [x, y]);
    const hole = part().ell(19.5, 26, 14, 10.5, 'N').outline();
    hole.ell(19.5, 26, 12, 8.5, 'K').px('A', [7, 21], [8, 20], [30, 19], [31, 20], [19, 16], [20, 16]);
    const ears = part();
    capsule(ears, 15.5, 15, 13, 4, 2.5, 'W');
    capsule(ears, 23.5, 15, 26, 4, 2.5, 'W');
    ears.outline();
    ears.line(15, 13, 13, 5, 'M').line(14, 13, 12, 5, 'M').line(24, 13, 26, 5, 'M').line(25, 13, 27, 5, 'M').shade('W', 'S');
    const head = part().ell(19.5, 22, 8, 6.8, 'W').outline();
    crescent(head, 'W', 'S', 19.5, 22, 7.6, 6.4, 1.2);
    head.rect(15, 20, 16, 22, 'K').rect(23, 20, 24, 22, 'K').px('W', [15, 20], [23, 20]);
    head.px('M', [19, 23], [20, 23], [12, 24], [13, 24], [26, 24], [27, 24]).px('K', [18, 25], [19, 24], [20, 24], [21, 25], [19, 25], [20, 25]);
    const mound = part().ell(19.5, 35.5, 16, 4.5, 'N').outline();
    mound.px('A', [8, 34], [9, 33], [14, 32], [15, 32], [29, 36], [30, 35], [22, 37], [23, 37]).px('K', [12, 36], [26, 33], [33, 36]);
    const paws = part().ell(14, 30.5, 2.6, 2, 'W').ell(25, 30.5, 2.6, 2, 'W').outline().px('S', [13, 32], [15, 32], [24, 32], [26, 32]);
    return s.draw(hole).draw(ears).draw(head).draw(mound).draw(paws);
  }],

  ['chameleon', () => {
    // blossom wallpaper: the same pattern is painted on the background and on the chameleon's back half
    const pat = (x, y) => {
      for (let j = -1; j < 7; j++) for (let i = -1; i < 6; i++) {
        const fx = 3 + i * 8 + (j % 2 ? 4 : 0), fy = 2 + j * 7, ax = Math.abs(x - fx), ay = Math.abs(y - fy);
        if (ax + ay === 0) return 'Y';
        if (ax <= 1 && ay <= 1) return 'W';
      }
      return 'M';
    };
    const s = scene(S, S, 'M');
    s.where((x, y) => pat(x, y) === 'W', 'W').where((x, y) => pat(x, y) === 'Y', 'Y');
    const leaf = part();
    for (const [x, y, d] of [[5, 36, 25], [15, 37, -20], [34, 36, -25], [25, 37, 15], [36, 6, -50]]) rell(leaf, x, y, 5.5, 2.6, d, 'G');
    leaf.outline().px('D', [3, 35], [4, 36], [5, 36], [6, 37], [14, 37], [15, 37], [16, 36], [33, 37], [34, 36], [35, 36], [24, 37], [25, 37], [26, 38], [35, 7], [36, 6], [37, 5]);
    const branch = part();
    capsule(branch, -2, 32, 41, 30, 1.8, 'N');
    capsule(branch, 31, 30, 36, 8, 1, 'N');
    branch.outline().px('A', [3, 31], [4, 31], [5, 31], [14, 30], [15, 30], [24, 30], [25, 30]);
    const tailPts = [];
    for (let t = 0; t <= 1; t += 0.005) { const a = -1.57 + t * 9.6, r = 5.4 - t * 4.2; tailPts.push([33.3 + Math.cos(a) * r, 22.5 + Math.sin(a) * r]); }
    const ch = part().stroke(tailPts, 'G', 2.4);
    capsule(ch, 27, 15, 33, 17, 1.7, 'G');
    ch.ell(21, 20, 11.5, 8.2, 'G');
    ch.poly([[1, 22], [5, 16], [9, 13], [13, 8], [15, 11], [17, 18], [14, 26], [6, 26], [2, 24]], 'G');
    capsule(ch, 15, 26, 14, 29.5, 1.6, 'G');
    capsule(ch, 27, 26, 28, 29, 1.6, 'G');
    ch.where((x, y) => ch.get(x, y) === 'G' && x >= 18 + (y % 4 < 2 ? 0 : 2), 'M');
    ch.where((x, y) => ch.get(x, y) === 'M' && pat(x, y) !== 'M', 'X');
    ch.outline();
    ch.shade('G', 'D').edge('M', 'U', 'b', { against: 'K' });
    ch.where((x, y) => ch.get(x, y) === 'X', 'W').where((x, y) => ch.get(x, y) === 'W' && pat(x, y) === 'Y', 'Y');
    ch.px('D', [15, 14], [15, 15], [15, 16], [15, 17], [12, 22], [12, 23], [12, 24]).px('Y', [14, 20], [16, 23], [11, 12]);
    ch.circ(8.5, 18.5, 3.4, 'K').circ(8.5, 18.5, 2.4, 'Y').rect(8, 18, 9, 19, 'K').px('W', [7, 17]);
    ch.px('K', [2, 23], [3, 23], [4, 23], [5, 23], [6, 24], [7, 24], [8, 24], [9, 23]);
    return s.draw(leaf).draw(branch).draw(ch).px('K', [13, 31], [14, 31], [15, 31], [27, 30], [28, 30], [29, 30]);
  }],

  ['pangolin', () => {
    const s = scene(S, S, 'P');
    s.circ(22, 15, 13.5, 'W').circ(28, 8, 2, 'S').circ(13, 9, 1.4, 'S').circ(31, 16, 1.2, 'S');
    s.px('W', [2, 3], [5, 11], [37, 4], [38, 27], [1, 22], [36, 30]).twinkle(3, 28, 'W');
    s.band(33, 39, 'D').band(33, 33, 'K');
    s.px('G', [10, 36], [11, 35], [12, 36], [30, 38], [31, 37], [32, 38], [20, 37], [21, 38], [37, 36], [38, 35], [5, 38], [6, 37]);
    // overlapping scales: rows of little scallops
    const scales = (l) => {
      const at = (x, y) => { const j = Math.floor(y / 3), lx = (x + (j % 2 ? 3 : 0)) % 6, ly = y % 3; return ly === 0 ? (lx === 0 ? 'N' : lx === 3 ? 'Y' : 'O') : ly === 1 ? (lx === 1 || lx === 5 ? 'N' : 'O') : (lx >= 2 && lx <= 4 ? 'N' : 'O'); };
      return l.where((x, y) => l.get(x, y) === 'O' && at(x, y) === 'N', 'N').where((x, y) => l.get(x, y) === 'O' && at(x, y) === 'Y', 'Y');
    };
    const tail = part();
    capsule(tail, 30, 22, 35, 28, 4.4, 'O');
    capsule(tail, 35, 28, 33, 33.5, 3, 'O');
    capsule(tail, 33, 33.5, 25, 36, 1.9, 'O');
    tail.outline();
    scales(tail);
    const legs = part();
    capsule(legs, 13, 28, 12.5, 33, 2, 'N');
    capsule(legs, 18, 29, 18, 33.5, 2, 'N');
    capsule(legs, 25, 29, 25, 33.5, 2, 'N');
    legs.outline().px('W', [10, 35], [12, 35], [14, 35], [16, 35], [18, 35], [20, 35], [23, 35], [25, 35], [27, 35]);
    const body = part().ell(20.5, 21, 12, 9.5, 'O').outline();
    scales(body);
    body.where((x, y) => 'OY'.includes(body.get(x, y)) && ((x - 18.5) / 11.5) ** 2 + ((y - 19) / 9) ** 2 > 1, 'N');
    const head = part().circ(8.5, 23.5, 4.4, 'A');
    capsule(head, 6, 26, 2.5, 30, 1.5, 'A');
    head.circ(11, 19.5, 1.5, 'A').outline();
    head.shade('A', 'N').rect(6, 22, 7, 23, 'K').px('W', [6, 22]).px('K', [1, 31], [2, 31]).px('M', [8, 26], [9, 26]);
    head.px('O', [10, 22], [11, 23], [12, 22], [11, 25], [12, 24]);
    return s.draw(tail).draw(legs).draw(body).draw(head).px('M', [1, 32], [0, 33], [1, 33]);
  }],
];
