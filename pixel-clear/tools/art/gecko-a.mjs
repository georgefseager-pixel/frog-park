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
    s.cloud(32, 9, 12, 'W').cloud(5, 13, 9, 'W');
    s.band(28, 39, 'G').band(28, 28, 'D');
    s.ell(21, 35, 14, 2.2, 'D');
    s.px('D', [2, 32], [3, 31], [4, 32], [36, 31], [37, 30], [38, 31], [3, 37], [4, 36], [35, 37], [36, 36]);
    s.px('Y', [2, 35], [37, 34], [8, 38], [31, 38]).px('W', [1, 35], [3, 35], [2, 34], [2, 36], [36, 34], [38, 34], [37, 33], [37, 35]);
    const cx = 20.5, cy = 20, R = 13.5;
    const tail = part();
    capsule(tail, 28, 31, 35, 33.5, 1.7, 'M');
    capsule(tail, 35, 33.5, 38, 32, 1.1, 'M');
    tail.outline().px('U', [30, 33], [33, 34], [36, 34]);
    const shell = part().circ(cx, cy, R, 'A').outline();
    crescent(shell, 'A', 'N', cx, cy, R - 0.5, R - 0.5, 2.5);
    // three bands round the middle, a dotted shield at each end
    for (const rx of [3, 8.5]) shell.arc(cx, cy, rx, R, 90, 270, 'N').arc(cx, cy, rx, R, -90, 90, 'N');
    shell.where((x, y) => shell.get(x, y) === 'A' && Math.abs(x - cx) > 8.5 * Math.sqrt(Math.max(0, 1 - ((y - cy) / R) ** 2)) + 1.5 && y % 3 === 0 && (x + (y / 3) * 2) % 4 === 0, 'N');
    shell.arc(cx, cy, R - 2.5, R - 2.5, 200, 255, 'W').px('W', [10, 14]);
    // the face peeking out underneath
    const head = part();
    rell(head, 12.5, 27, 6, 4.2, -28, 'M');
    capsule(head, 9, 29, 5, 31.5, 1.6, 'M');
    capsule(head, 14.5, 24, 13.5, 19.5, 1.5, 'M');
    capsule(head, 17.5, 25, 18.5, 21, 1.4, 'M');
    head.outline();
    head.shade('M', 'U').px('U', [14, 21], [14, 22], [18, 23]).px('K', [4, 31], [4, 32]);
    head.rect(10, 26, 11, 27, 'K').px('W', [10, 26]).px('R', [13, 29], [14, 29]);
    const paws = part().ell(18, 33.5, 2.4, 1.3, 'M').ell(25, 33.8, 2.4, 1.3, 'M').outline().px('W', [16, 34], [18, 34], [23, 34], [25, 34]);
    return s.draw(tail).draw(shell).draw(paws).draw(head);
  }],

  ['pill bug', () => {
    const s = scene(S, S, 'D');
    s.px('G', [2, 3], [3, 3], [2, 4], [36, 2], [37, 3], [37, 2], [1, 36], [2, 37], [37, 37], [36, 36], [38, 20], [1, 18]);
    // a fallen leaf to sit on
    const leaf = part();
    rell(leaf, 20, 24, 19, 12.5, -14, 'O');
    leaf.poly([[35, 12], [39, 13], [37, 18]], 'O').poly([[4, 30], [0, 37], [6, 34]], 'O').outline();
    crescent(leaf, 'O', 'R', 21, 25, 18.5, 12, 1);
    leaf.line(1, 35, 38, 14, 'Y');
    for (const [x, y] of [[8, 31], [15, 27], [22, 23], [29, 19]]) leaf.line(x, y, x - 1, y - 8, 'Y').line(x + 2, y, x + 8, y + 5, 'Y');
    const cx = 19.5, cy = 19.5, R = 12.5, hx = 16, hy = 24;
    const bug = part().circ(cx, cy, R, 'S').outline();
    crescent(bug, 'S', 'V', cx, cy, R - 0.5, R - 0.5, 2.5);
    for (let a = -170; a <= 90; a += 26) {
      const px = cx + Math.cos((a * Math.PI) / 180) * R, py = cy + Math.sin((a * Math.PI) / 180) * R;
      const mx = (hx + px) / 2, my = (hy + py) / 2, nx = -(py - hy) * 0.22, ny = (px - hx) * 0.22;
      bug.curve([hx, hy], [mx + nx, my + ny], [px, py], 'K');
    }
    bug.arc(cx, cy, R - 2.5, R - 2.5, 205, 250, 'W').px('W', [10, 14]);
    const face = part();
    rell(face, 15, 25, 4.2, 3, -30, 'K');
    face.rect(12, 24, 13, 25, 'W').rect(16, 26, 17, 27, 'W').px('K', [13, 25], [17, 27]);
    face.curve([12, 26], [7, 25], [5, 29], 'K').curve([14, 28], [11, 31], [10, 35], 'K').px('K', [4, 30], [10, 36]);
    s.ell(21, 32, 11, 2, 'R');
    return s.draw(leaf).ell(21, 32.5, 11, 1.6, 'R').draw(bug).draw(face).px('C', [31, 30], [32, 30], [31, 31], [6, 22], [7, 22], [6, 23]).px('W', [32, 31], [7, 23]);
  }],

  ['hermit crab', () => {
    const s = scene(S, S, 'C');
    s.circ(5, 5, 3.5, 'Y').cloud(20, 8, 10, 'W');
    s.band(20, 28, 'B').band(20, 20, 'W').band(28, 29, 'W').band(30, 39, 'A');
    s.px('W', [3, 23], [4, 23], [5, 23], [30, 25], [31, 25], [32, 25], [12, 22], [13, 22]);
    s.px('N', [3, 33], [36, 32], [30, 37], [9, 38], [20, 38]).px('Y', [2, 37], [35, 36], [14, 36]);
    const w3 = part().circ(34, 6, 2.6, 'M').outline();
    const w2 = part().circ(30, 11, 5.5, 'M').outline();
    crescent(w2, 'M', 'U', 30, 11, 5, 5, 1.5);
    const w1 = part().circ(24, 20, 10.5, 'M').outline();
    crescent(w1, 'M', 'U', 24, 20, 10, 10, 2.5);
    w1.arc(24, 20, 8, 8, 200, 255, 'W').px('W', [16, 16]);
    for (const r of [4, 7.5]) w1.arc(27, 17, r, r * 1.2, 60, 200, 'U');
    w1.ell(15.5, 26, 5.5, 5, 'K');
    const legs = part();
    capsule(legs, 22, 30, 23, 35, 1.2, 'O');
    capsule(legs, 26, 30, 29, 35, 1.2, 'O');
    legs.outline();
    const crab = part().ell(13.5, 27, 5.5, 4.5, 'O');
    crab.rect(9, 18, 10, 24, 'O').rect(15, 18, 16, 24, 'O');
    crab.outline();
    crab.shade('O', 'R');
    const eyes = part().circ(9.5, 16.5, 2.2, 'W').circ(15.5, 16.5, 2.2, 'W').outline().px('K', [9, 17], [10, 17], [15, 17], [16, 17], [9, 16], [15, 16]);
    crab.px('K', [12, 28], [13, 29], [14, 29], [15, 28]).px('M', [10, 28], [17, 28]);
    const claws = part().circ(6, 31, 4, 'O').circ(19, 33, 2.8, 'O').outline();
    claws.shade('O', 'R').px('K', [3, 30], [4, 30], [5, 31], [18, 32], [19, 33]).px('Y', [5, 28], [6, 28], [18, 31]);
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
    const body = part().circ(cx, cy + 0.5, 10, 'O').outline();
    crescent(body, 'O', 'N', cx, cy + 0.5, 9.5, 9.5, 2);
    const tail = part().arc(cx, cy + 0.5, 8, 8, 0, 150, 'O', 4).outline();
    tail.shade('O', 'N');
    const head = part().ell(13.5, 22.5, 6, 5, 'O').ell(11, 25, 4, 3, 'A').outline();
    head.px('K', [11, 22], [12, 23], [13, 23], [14, 22]).px('M', [8, 25], [8, 26]).px('W', [12, 26], [13, 27]);
    const ear = part().circ(17, 17.5, 2.2, 'M').outline();
    s.draw(leaves).draw(nest).draw(body).draw(tail).draw(head).draw(ear);
    return s.px('R', [3, 20], [4, 20], [3, 21], [4, 21], [36, 19], [37, 19], [36, 20], [37, 20]).px('W', [3, 20], [36, 19]);
  }],

  ['fox', () => {
    const s = scene(S, S, 'V');
    s.circ(32, 7, 4.5, 'Y').circ(30, 6, 4, 'V');
    s.px('W', [4, 4], [12, 8], [20, 3], [26, 12], [37, 16], [2, 14], [8, 16], [16, 12]).twinkle(7, 9, 'W');
    s.ell(19.5, 39, 26, 9, 'W').ell(24, 42, 22, 8, 'S');
    const body = part().ell(22, 23.5, 14, 9, 'O').outline();
    crescent(body, 'O', 'R', 22, 23.5, 13.5, 8.5, 2);
    const head = part().circ(11.5, 24.5, 6.5, 'O').poly([[5, 21], [5, 13], [11, 18]], 'O').poly([[18, 21], [18, 13], [12, 18]], 'O').outline();
    head.px('K', [5, 14], [6, 15], [5, 15], [18, 14], [17, 15], [18, 15]).px('M', [7, 18], [8, 19], [16, 18], [15, 19]);
    head.ell(7.5, 27.5, 3, 3, 'W').ell(15.5, 27.5, 3, 3, 'W');
    head.px('K', [7, 24], [8, 25], [9, 25], [10, 24], [13, 24], [14, 25], [15, 25], [16, 24]);
    const tail = part();
    capsule(tail, 34, 27, 30, 32, 3, 'O');
    capsule(tail, 30, 32, 17, 32.5, 3.2, 'O');
    tail.circ(12, 31.5, 3.4, 'W').outline();
    tail.shade('O', 'R').shade('W', 'S');
    return s.draw(body).draw(head).draw(tail);
  }],
];
