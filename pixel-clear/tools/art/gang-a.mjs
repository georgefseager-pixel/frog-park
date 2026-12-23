// The Frigging Gang, part one. 44 x 44. The first ten of the roll call (one frog to a picture, big, with
// their own thing in their own place) and five pictures of the gang together. Every frog comes from
// gang-kit.mjs; where the kit has no pose for what a frog is doing, the frog is drawn with no arms and
// the arms are added here in that frog's colours, the way the kit draws them.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './gang-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// One arm of a big (29 wide) kit frog, just as the kit draws it, so that the two can be posed apart.
// x: the middle column of the head. y: the top row of the eye bumps (the frog's feet end on row y + 29).
// side: -1 our left, 1 our right. pose: 'down' or 'up'. sleeve and skin are colours, lo and skinLo their shadows.
function kitArm(x, y, side, pose, { sleeve, lo = null, skin, skinLo = null, cuff = null }) {
  const l = part();
  const seg = (a, b, y0, y1, col) => l.rect(Math.min(x + side * a, x + side * b), y0, Math.max(x + side * a, x + side * b), y1, col);
  if (pose === 'up') {
    seg(12, 14, y + 16, y + 22, sleeve); seg(13, 15, y + 9, y + 15, sleeve); seg(13, 15, y + 9, y + 11, skin);
    if (cuff) seg(13, 15, y + 12, y + 12, cuff);
  } else {
    seg(11, 13, y + 19, y + 25, sleeve); seg(11, 13, y + 24, y + 25, skin);
    if (cuff) seg(11, 13, y + 23, y + 23, cuff);
  }
  l.outline();
  if (skinLo) l.edge(skin, skinLo, 'br', { against: 'K' });
  if (lo) l.edge(sleeve, lo, side > 0 ? 'r' : 'b', { against: 'K' });
  return l;
}

// A big kit frog posed by hand: the frog with no arms, then `mine` (layers of my own: arms and props) on
// top of its body, then the kit's head again wherever mine went over it, so nothing ever covers a face.
function posed(s, who, opts, x, footY, mine) {
  const f = big(who, { ...opts, arms: 'none' }), h = big(who, { ...opts, part: 'head' }), top = footY - f.h + 1;
  s.draw(f, x - f.cx, top);
  for (const l of mine) s.draw(l);
  for (let yy = 0; yy < h.h; yy++) for (let xx = 0; xx < h.w; xx++) {
    const X = x - h.cx + xx, Y = top + yy;
    if (h.g[yy][xx] !== null && mine.some((l) => l.get(X, Y) !== null)) s.set(X, Y, h.g[yy][xx]);
  }
  return s;
}

// A garden flower: a five-wide cup of colour c with its top on row y, on a leafy stalk down to the bottom.
const flower = (x, y, c) => {
  const l = part().rows(x - 2, y, [`${c}.${c}.${c}`, `${c}${c}${c}${c}${c}`, `${c}${c}${c}${c}${c}`, `.${c}${c}${c}.`]).outline();
  l.px('W', [x - 1, y + 1]).rect(x, y + 5, x, 43, 'D').px('D', [x - 1, y + 6], [x - 2, y + 5], [x + 1, y + 7], [x + 2, y + 6]);
  return l;
};

export const pictures = [
  // ---------- the roll call ----------

  ['friggle', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 8, 7, { x0: 3, y0: 3, y1: 27 });
    const x = 19, y = 5; // his feet are under the table
    const suit = { sleeve: 'V', skin: 'G', skinLo: 'D' };
    const steam = part().px('W', [35, 6], [36, 5], [36, 4], [35, 3], [35, 2], [36, 1], [38, 5], [39, 4], [39, 3], [38, 2]);
    const cup = part().rect(33, 8, 38, 10, 'W').rect(34, 11, 37, 12, 'W').rect(39, 8, 40, 8, 'W').px('W', [40, 9]).rect(39, 10, 40, 10, 'W').outline();
    cup.rect(33, 9, 38, 9, 'Y').px('S', [38, 8], [38, 10], [37, 11], [37, 12]);
    posed(s, 'friggle', {}, x, y + 29, [kitArm(x, y, -1, 'down', suit), kitArm(x, y, 1, 'up', suit), cup]);
    s.draw(steam);
    // the tea table, across the front
    s.band(31, 43, 'C').band(31, 31, 'K').band(40, 40, 'B');
    for (let fx = 0; fx < S; fx++) { if (fx % 4 !== 3) s.px('W', [fx, 43]); if (fx % 4 === 1) s.px('W', [fx, 42]); }
    const pot = part().ell(8, 32, 5.5, 4.8, 'B').rect(5, 26, 11, 27, 'B').rect(7, 24, 9, 25, 'Y');
    pot.poly([[12, 31], [15, 27], [17, 28], [14, 34]], 'B').curve([3, 29], [-1, 32], [3, 35], 'B').outline();
    pot.shade('B', 'V', { against: 'K' }).px('V', [5, 28], [6, 28], [7, 28], [8, 28], [9, 28], [10, 28], [11, 28]);
    pot.px('W', [5, 30], [6, 30], [5, 31], [9, 33], [10, 31], [7, 34], [11, 34]);
    const stand2 = part().ell(37, 35.4, 6.6, 1.5, 'W').outline();
    stand2.px('S', [40, 36], [41, 36], [42, 36], [43, 35], [39, 36]);
    const cake = part().rrect(32, 27, 42, 33, 1, 'A').rect(32, 27, 42, 28, 'N').px('N', [33, 29], [36, 29], [37, 29], [40, 29], [36, 30]).circ(37.5, 25, 1.2, 'R').outline();
    cake.rect(32, 31, 42, 31, 'W').px('N', [42, 30], [42, 32], [42, 33], [41, 33]).px('W', [37, 24]);
    const plate = part().ell(23, 37, 5.4, 1.6, 'S').outline();
    plate.rect(19, 36, 27, 36, 'W').rect(20, 37, 26, 37, 'W');
    const buns = part().circ(21, 35, 1.3, 'A').circ(25, 35, 1.3, 'Y').outline();
    buns.px('N', [22, 36], [21, 36]).px('A', [26, 36], [25, 36]).px('W', [20, 34], [24, 34]);
    return s.draw(stand2).draw(cake).draw(pot).draw(plate).draw(buns);
  }],

  ['biggle', () => {
    const s = scene(S, S, 'P');
    s.band(35, 43, 'A').band(35, 35, 'N');
    for (const [bx, by] of [[6, 39], [20, 39], [34, 39], [13, 43], [27, 43], [41, 43]]) s.rect(bx, by - 3, bx, by, 'N');
    s.band(39, 39, 'N');
    // bunting
    s.curve([0, 1], [21.5, 6], [43, 1], 'K');
    ['R', 'Y', 'C', 'W', 'R', 'Y', 'C'].forEach((c, i) => {
      const fx = 3 + i * 6 + (i > 3 ? 1 : 0), fy = Math.round(1 + 2.6 * (1 - ((fx - 21.5) / 21.5) ** 2)) + 1;
      s.poly([[fx - 2, fy], [fx + 2, fy], [fx, fy + 3]], c);
    });
    // a pie that has already landed
    const splat = part().circ(6.5, 13, 4.4, 'Y').circ(2, 10, 1.5, 'Y').circ(11, 9.5, 1.6, 'Y').circ(1.5, 16, 1.3, 'Y').rect(4, 16, 5, 22, 'Y').rect(8, 16, 8, 19, 'Y').px('Y', [11, 16], [12, 17], [4, 23]).outline();
    splat.shade('Y', 'O', { against: 'K' }).circ(6, 12.5, 2, 'W').px('W', [8, 12], [5, 15]).px('S', [7, 14], [6, 14]);
    s.draw(splat);
    // toys
    const ball = part().circ(5, 39, 3.7, 'R').outline();
    ball.where((bx, by) => ball.get(bx, by) === 'R' && Math.abs(bx - by + 34) <= 1, 'W').shade('R', 'U', { against: 'K' }).px('W', [3, 37]);
    const block = (bx, by, c, lo) => part().rect(bx, by, bx + 5, by + 5, c).outline().rect(bx, by + 5, bx + 5, by + 5, lo).rect(bx + 5, by, bx + 5, by + 5, lo).rect(bx + 2, by + 2, bx + 3, by + 3, 'W');
    s.draw(ball).draw(block(30, 37, 'R', 'U')).draw(block(37, 37, 'Y', 'O')).draw(block(34, 30, 'C', 'B'));
    // Biggle, with the next pie held high
    const arm = part();
    capsule(arm, 30, 31, 33.5, 23.5, 1.4, 'G');
    arm.circ(34, 21.5, 2, 'G').outline().shade('G', 'D', { against: 'K' });
    const pie = part().ell(34.5, 15.5, 5, 3.4, 'Y').where((px, py) => py > 15, '.').rect(29, 16, 40, 16, 'S').rect(30, 17, 39, 17, 'S').rect(31, 18, 38, 18, 'S');
    pie.ell(34.5, 12.4, 2.6, 1.5, 'W').px('W', [34, 10], [35, 10]).outline();
    pie.px('O', [38, 14], [39, 15], [38, 15], [37, 15]).px('W', [30, 16], [31, 16], [32, 16]).px('S', [36, 13], [35, 13]);
    s.draw(arm).draw(pie);
    stand(s, big('biggle', { arms: 'none' }), 18, 39);
    return s;
  }],

  ['tiggle', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y < 36 && (x % 7 === 3 || y % 7 === 2), 'W');
    s.band(36, 43, 'B').ell(21.5, 42.6, 18, 1.2, 'V');
    // a tap on the wall
    const tap = part().rect(37, 7, 43, 8, 'S').rect(36, 7, 37, 10, 'S').rect(40, 4, 41, 6, 'S').rect(39, 3, 42, 3, 'S').outline();
    tap.px('W', [38, 7], [39, 7], [36, 7]).px('V', [36, 10], [37, 10], [43, 8], [42, 8]);
    s.draw(tap).px('B', [36, 13], [37, 13], [36, 14], [37, 14], [36, 12]).px('W', [36, 13]);
    // loose bubbles
    for (const [bx, by, r] of [[5, 5, 2], [31, 3, 1.5], [1, 16, 1.5], [41, 17, 1.5], [9, 12, 1], [27, 9, 1]]) {
      s.circ(bx, by, r + 1, 'B').circ(bx, by, r, 'C').px('W', [bx - (r > 1 ? 1 : 0), by - (r > 1 ? 1 : 0)]);
    }
    stand(s, big('tiggle', { arms: 'up', mood: 'happy' }), 16, 28);
    const feet = part().rect(7, 38, 10, 41, 'Y').rect(33, 38, 36, 41, 'Y').outline();
    feet.shade('Y', 'O', { against: 'K' });
    const tub = part().rrect(3, 20, 40, 38, 5, 'W').where((x, y) => y < 29, '.').outline();
    tub.shade('W', 'S', { against: 'K', depth: 2 });
    const rim = part().rrect(1, 27, 42, 28, 1, 'W').outline();
    rim.rect(2, 28, 41, 28, 'S');
    // foam heaped inside the tub: bumpy on top, the rim in front of it
    const foam = part().rect(4, 24, 39, 28, 'W');
    for (const [fx, fy, r] of [[5, 23, 2.6], [9.5, 21.5, 3], [13.5, 24, 2], [19.5, 25.5, 1.8], [23.5, 24.5, 2.2], [27.5, 23, 2.6], [32, 23.5, 2.4], [37, 23, 3]]) foam.circ(fx, fy, r, 'W');
    foam.outline();
    foam.px('S', [7, 24], [8, 25], [9, 25], [10, 24], [11, 23], [25, 25], [26, 25], [27, 24], [34, 25], [35, 25], [36, 24], [38, 25], [5, 25], [14, 25], [30, 25], [21, 26]);
    const duck = part().ell(37, 19.5, 4.6, 3, 'Y').circ(33.5, 15.5, 2.7, 'Y').px('Y', [41, 16], [42, 16], [41, 17]).rect(29, 16, 30, 16, 'R').px('R', [30, 17]).outline();
    duck.shade('Y', 'O', { against: 'K' }).px('K', [33, 15]).px('W', [32, 14]).px('O', [36, 19], [37, 20], [38, 20], [39, 19]);
    const dollop = part().circ(16, 2.8, 1.9, 'W').circ(14, 3.8, 1.1, 'W').circ(18.2, 3.9, 1, 'W').outline();
    return s.draw(feet).draw(tub).draw(duck).draw(foam).draw(rim).draw(dollop.px('S', [17, 4], [16, 4]));
  }],

  ['froggle', () => {
    const s = scene(S, S, 'B');
    s.band(0, 11, 'C').cloud(34, 5, 9, 'W');
    for (const [cx, r] of [[1, 2.5], [6, 1.8], [11, 2.6], [31, 2], [36, 2.8], [42, 2.2]]) s.circ(cx, 11, r, 'D');
    s.band(11, 12, 'D').band(13, 13, 'V');
    for (const [rx, ry, w] of [[10, 17, 3], [35, 16, 5], [1, 26, 3], [8, 34, 3], [36, 34, 4], [33, 27, 3], [5, 21, 2]]) s.rect(rx, ry, rx + w - 1, ry, 'C');
    // bulrushes on the left, growing out of the water
    const rush = (x, y0, h, y1) => {
      const l = part().rect(x, y0, x + 1, y0 + h - 1, 'N').outline();
      return l.px('O', [x, y0], [x, y0 + 1]).rect(x, y0 + h + 1, x, y1, 'G').px('N', [x, y0 - 2], [x, y0 - 3]);
    };
    s.curve([4, 38], [4, 30], [8, 25], 'G').curve([1, 38], [0, 32], [0, 27], 'G');
    s.draw(rush(2, 14, 7, 38)).draw(rush(6, 21, 6, 37));
    // a lily pad with a flower, and a goldfish, on the right
    const pads = part().ell(39, 22.5, 4.2, 1.8, 'G').ell(2.5, 31.5, 3.6, 1.6, 'G').outline();
    pads.px('B', [41, 21]).px('K', [41, 22], [42, 21]).px('D', [38, 24], [39, 24], [40, 24], [41, 24], [2, 33], [3, 33], [4, 33]);
    const lily = part().rows(36, 19, ['.M.M.', 'MMWMM', '.MYM.']).outline();
    s.draw(pads).draw(lily);
    s.ell(40, 30, 2.6, 1.4, 'O').px('O', [37, 29], [36, 28], [36, 31], [37, 30]).px('R', [40, 29], [41, 29], [39, 29]).px('K', [42, 30]).px('W', [38, 31], [39, 31]);
    // the near bank
    const bank = part().ell(21.5, 47, 32, 13, 'G');
    bank.edge('G', 'D', 't');
    s.draw(bank);
    for (const [tx, ty] of [[12, 40], [31, 41], [20, 42], [37, 40], [4, 41]]) s.px('D', [tx, ty], [tx + 1, ty - 1], [tx + 2, ty]);
    stand(s, big('froggle', { mood: 'happy' }), 22, 40);
    return s;
  }],

  ['tilly', () => {
    const s = scene(S, S, 'D');
    s.band(0, 3, 'C');
    for (const [cx, r] of [[3, 3], [10, 2.5], [17, 3], [24, 2.5], [31, 3], [38, 2.5], [43, 2]]) s.circ(cx, 5, r, 'D');
    for (const [lx, ly] of [[31, 7], [36, 12], [41, 8], [33, 16], [39, 19], [2, 8], [42, 24], [30, 12], [22, 4], [9, 4], [1, 28]]) s.px('G', [lx, ly], [lx + 1, ly - 1]);
    s.band(31, 43, 'G');
    for (const [tx, ty] of [[26, 33], [30, 37], [9, 40], [22, 39], [15, 42], [29, 42]]) s.px('D', [tx, ty], [tx + 1, ty - 1], [tx + 2, ty]);
    // butterflies
    s.px('M', [35, 8], [35, 9], [38, 8], [38, 9], [34, 8], [39, 8]).px('K', [36, 9], [37, 9], [36, 8]).px('Y', [40, 14], [42, 14], [40, 15], [42, 15]).px('K', [41, 15]);
    const x = 14, y = 7;
    const cardi = { sleeve: 'W', lo: 'A', skin: 'C', skinLo: 'B' };
    const arm = part();
    capsule(arm, 26, 27, 28.5, 22.5, 1.5, 'W');
    arm.outline().shade('W', 'A', { against: 'K' });
    const can = part().poly([[30, 19], [36, 21.5], [34, 28.5], [28, 26]], 'S').line(35, 25, 40, 28, 'S', 2).poly([[39, 27], [42, 27], [43, 30], [40, 31]], 'S').curve([31, 18], [25, 17], [27, 25], 'S').outline();
    can.edge('S', 'V', 'br', { against: 'K' }).px('W', [30, 21], [31, 21], [30, 22], [31, 22]).px('K', [41, 29], [42, 30], [40, 29]);
    const hand = part().circ(28.5, 20.5, 1.7, 'C').outline();
    hand.px('B', [29, 22], [30, 21]);
    posed(s, 'tilly', { mood: 'happy' }, x, y + 29, [kitArm(x, y, -1, 'down', cardi), arm, can, hand]);
    s.px('C', [40, 33], [42, 33], [41, 32]).px('W', [39, 34], [43, 34], [41, 34]);
    return s.draw(flower(35, 36, 'R')).draw(flower(41, 35, 'Y')).draw(flower(3, 36, 'P'));
  }],

  ['princess', () => {
    const s = scene(S, S, 'S');
    for (const [bx, by] of [[1, 3], [40, 5], [2, 27], [39, 28], [0, 33], [41, 34]]) s.rect(bx, by, bx + 2, by, 'V').px('V', [bx + 1, by + 1]);
    s.band(40, 43, 'V');
    // tall windows
    for (const wx of [1, 39]) {
      const win = part().rrect(wx, 8, wx + 3, 23, 2, 'C').outline();
      s.draw(win.px('W', [wx + 1, 10], [wx + 1, 11], [wx, 12]).rect(wx, 16, wx + 3, 16, 'K'));
    }
    // the red carpet
    s.poly([[10, 40], [33, 40], [39, 43], [4, 43]], 'R').line(10, 40, 4, 43, 'Y').line(33, 40, 39, 43, 'Y').rect(8, 43, 35, 43, 'U');
    // the throne
    const back = part().rrect(7, 1, 36, 39, 6, 'Y').outline();
    back.edge('Y', 'O', 'br', { against: 'K' }).rrect(9, 3, 34, 39, 5, 'P').edge('P', 'V', 'tl');
    for (const [vx, vy] of [[14, 6], [29, 6], [21, 4], [22, 4], [11, 10], [32, 10], [10, 30], [33, 30]]) back.px('V', [vx, vy]);
    back.px('R', [21, 1], [22, 1], [21, 2], [22, 2]).px('W', [10, 2], [11, 2], [9, 3]);
    const rests = part().rrect(3, 37, 11, 38, 1, 'Y').rrect(32, 37, 40, 38, 1, 'Y').rect(4, 39, 7, 43, 'Y').rect(36, 39, 39, 43, 'Y').outline();
    rests.edge('Y', 'O', 'br', { against: 'K' }).px('W', [4, 37], [5, 37], [33, 37], [34, 37]);
    s.draw(back);
    stand(s, big('princess'), 22, 39);
    return s.draw(rests);
  }],

  ['pip', () => {
    const s = scene(S, S, 'V');
    // the wall of books
    s.rect(35, 0, 35, 40, 'N');
    for (const [sy, list] of [[8, 'RBGY'], [18, 'GYRC'], [28, 'BRCG'], [38, 'YCBR']]) {
      s.rect(35, sy, 43, sy, 'N').rect(35, sy + 1, 43, sy + 1, 'K');
      [...list].forEach((c, i) => {
        const h = 5 + ((i * 3 + sy) % 3);
        s.rect(36 + i * 2, sy - h, 37 + i * 2, sy - 1, c).px('W', [36 + i * 2, sy - h + 1]).px('K', [37 + i * 2, sy - 1]);
      });
    }
    s.band(41, 43, 'U');
    // the wing-back armchair
    const chair = part().rrect(3, 1, 31, 39, 5, 'O').ell(2.5, 18, 3.4, 10, 'O').ell(31.5, 18, 3.4, 10, 'O').rrect(-1, 29, 6, 39, 2, 'O').rrect(28, 29, 35, 39, 2, 'O').outline();
    chair.shade('O', 'R', { against: 'K', depth: 1 });
    for (const [bx, by] of [[8, 5], [26, 5], [5, 11], [29, 11], [12, 3], [22, 3]]) chair.px('R', [bx, by]).px('Y', [bx - 1, by - 1]);
    chair.rect(6, 29, 6, 38, 'K').rect(28, 29, 28, 38, 'K').px('Y', [1, 30], [2, 30], [30, 30], [31, 30]);
    const legs = part().rect(3, 40, 5, 41, 'N').rect(29, 40, 31, 41, 'N').outline();
    s.draw(legs).draw(chair);
    stand(s, big('pip'), 17, 40);
    return s;
  }],

  ['rhubarb', () => {
    const s = scene(S, S, 'C');
    s.cloud(16, 6, 9, 'W').circ(3, 3, 2.7, 'Y');
    s.band(29, 32, 'G').band(33, 43, 'N');
    for (const [cx, r] of [[11, 2], [16, 1.6], [36, 2.2], [42, 1.8]]) s.circ(cx, 29, r, 'G');
    // rows of vegetables
    for (const [vx, vy] of [[1, 36], [6, 37], [38, 36], [43, 37], [3, 41], [40, 41]]) s.px('G', [vx, vy], [vx - 1, vy - 1], [vx + 1, vy - 1], [vx, vy - 2]).px('D', [vx, vy - 1]);
    for (const [vx, vy] of [[9, 42], [14, 43], [20, 43], [26, 43], [32, 43], [36, 42]]) s.px('O', [vx, vy], [vx, vy - 1]).px('G', [vx, vy - 2], [vx - 1, vy - 3], [vx + 1, vy - 3]);
    // the shed
    const shed = part().rect(0, 15, 7, 32, 'A').poly([[-3, 15], [3.5, 8], [10, 15]], 'R').outline();
    shed.rect(2, 15, 2, 32, 'N').rect(6, 15, 6, 32, 'N').rect(1, 23, 5, 32, 'N').rect(1, 22, 5, 22, 'K').rect(0, 23, 0, 32, 'K').rect(6, 23, 6, 32, 'K').px('Y', [4, 28]).shade('R', 'U', { against: 'K' });
    shed.rect(2, 17, 4, 19, 'C').rect(1, 16, 5, 16, 'K').rect(1, 20, 5, 20, 'K').rect(1, 17, 1, 19, 'K').rect(5, 17, 5, 19, 'K').px('W', [2, 17]);
    s.draw(shed);
    // the rhubarb
    const x = 21, y = 12;
    const stalks = part();
    for (const [x0, x1, y1] of [[34.5, 31.5, 9], [35.5, 36, 7], [36.5, 40.5, 10]]) capsule(stalks, x0, 27, x1, y1, 1, 'R');
    stalks.outline();
    stalks.where((sx, sy) => stalks.get(sx, sy) === 'R' && stalks.get(sx - 1, sy) === 'K', 'M');
    const leaves = part().ell(31, 6, 3.4, 3, 'G').ell(36.5, 4, 3.6, 3.2, 'G').ell(41, 8, 3, 3, 'G').outline();
    leaves.shade('G', 'D', { against: 'K' }).px('D', [31, 6], [30, 5], [32, 7], [36, 4], [37, 5], [35, 3], [41, 8], [40, 7], [42, 9]);
    s.draw(stalks).draw(leaves);
    const shirt = { sleeve: 'W', lo: 'S', skin: 'M', skinLo: 'R' };
    posed(s, 'rhubarb', {}, x, y + 29, [kitArm(x, y, -1, 'down', shirt), kitArm(x, y, 1, 'up', shirt)]);
    return s;
  }],

  ['cino', () => {
    const s = scene(S, S, 'M');
    s.circ(5, 7, 4.6, 'Y').rect(0, 15, 7, 15, 'W').rect(3, 19, 9, 19, 'W').rect(10, 2, 15, 2, 'W');
    // the wave
    s.poly([[-1, 44], [-1, 30], [5, 27], [10, 22], [14, 15], [18, 8], [23, 3], [28, -1], [44, -1], [44, 44]], 'B');
    s.curve([1, 31], [12, 26], [17, 12], 'C').curve([35, 33], [38, 22], [36, 8], 'C').curve([40, 35], [43, 22], [41, 7], 'C');
    const foam = part();
    for (const [fx, fy, r] of [[19, 7.5, 2], [22, 4, 2.4], [26, 1.5, 2.4], [30.5, 0.5, 2.6], [35, 1, 2.6], [39.5, 1.5, 2.4], [43, 3, 2.6]]) foam.circ(fx, fy, r, 'W');
    foam.outline().shade('W', 'S', { against: 'K' });
    s.draw(foam).px('W', [15, 9], [13, 13], [16, 5], [11, 17], [18, 1]);
    // the board
    const board = part();
    capsule(board, 5, 36.5, 37, 34, 2.1, 'R');
    board.poly([[36, 32], [42, 32.5], [37, 36]], 'R').outline();
    board.where((bx, by) => board.get(bx, by) === 'R' && Math.abs(by - (36.6 - (bx - 5) * 0.078)) < 0.6, 'W').shade('R', 'U', { against: 'K' });
    s.band(38, 43, 'B').rect(0, 40, 43, 40, 'V');
    for (const [rx, ry, w] of [[2, 42, 5], [14, 43, 4], [24, 42, 6], [36, 43, 5]]) s.rect(rx, ry, rx + w - 1, ry, 'C');
    s.draw(board);
    const spray = part();
    for (const [fx, fy, r] of [[2, 39, 2], [6, 40, 1.6], [10, 39.5, 1.4], [0, 36, 1.4]]) spray.circ(fx, fy, r, 'W');
    spray.outline().shade('W', 'S', { against: 'K' });
    stand(s, big('cino'), 21, 34);
    return s.draw(spray).px('W', [13, 37], [1, 33], [4, 34]);
  }],

  ['pep', () => {
    const s = scene(S, S, 'Y');
    // a shelf of loaves
    const shelf = part().rect(0, 8, 31, 8, 'N').ell(5, 5, 3.6, 2.4, 'O').ell(14.5, 4.5, 4.2, 3, 'O').rect(22, 2, 27, 7, 'W').rect(22, 1, 27, 1, 'R').outline();
    shelf.shade('O', 'N', { against: 'K' }).px('A', [4, 4], [6, 4], [12, 3], [14, 3], [16, 3], [13, 5], [15, 5], [17, 5]).rect(23, 4, 26, 5, 'M').px('S', [27, 3], [27, 6], [27, 7]);
    s.draw(shelf);
    // the brick oven
    const oven = part().rect(33, 3, 43, 36, 'R').outline();
    oven.where((ox, oy) => oven.get(ox, oy) === 'R' && (oy % 4 === 2 || (ox % 6 === (oy % 8 < 4 ? 1 : 4) && oy % 4 !== 2)), 'U');
    oven.ell(38.5, 20, 4.2, 5, 'K').rect(35, 20, 42, 27, 'K').rect(33, 28, 43, 29, 'S').rect(33, 30, 43, 30, 'K').rect(33, 27, 43, 27, 'K');
    oven.rows(35, 21, ['...O....', '..OO..O.', '.OOYO.OO', '.OYYOOYO', 'OOYYYOYO', 'OYYWYYYO']).px('W', [34, 28], [35, 28]);
    s.draw(oven);
    const x = 17, y = 11;
    const skin = { sleeve: 'N', skin: 'N', cuff: 'W' };
    posed(s, 'pep', { mood: 'happy' }, x, y + 29, [kitArm(x, y, -1, 'down', skin), kitArm(x, y, 1, 'down', skin)]);
    // the tray of gingerbread, hot from the oven
    const tray = part().rect(3, 38, 31, 43, 'S').outline();
    tray.rect(3, 38, 31, 38, 'W').rect(3, 43, 31, 43, 'V');
    for (const mx of [9, 17, 25]) tray.rows(mx - 2, 39, ['.NNN.', 'NNNNN', '.NNN.', '.N.N.']).px('W', [mx, 41]).px('K', [mx - 1, 39], [mx + 1, 39]);
    const mitts = part().rrect(1, 35, 6, 39, 2, 'R').rrect(28, 35, 33, 39, 2, 'R').outline();
    mitts.shade('R', 'U', { against: 'K' }).px('W', [2, 36], [29, 36]);
    return s.draw(tray).draw(mitts);
  }],

  // ---------- the gang together ----------

  ['tower of frogs', () => {
    const s = scene(S, S, 'Y');
    s.band(34, 43, 'O').band(34, 34, 'N').cloud(6, 12, 10, 'W').cloud(38, 24, 9, 'W').cloud(37, 6, 7, 'W');
    // the littlest at the top, a foot on each of the heads below
    stand(s, mid('biggle', { arms: 'up' }), 22, 15);
    stand(s, mid('gecko', { mood: 'happy' }), 15, 31);
    stand(s, mid('pep', { mood: 'happy' }), 29, 31);
    // Jiggle at the bottom, so big that only his head fits in
    stand(s, big('jiggle'), 22, 64);
    // wobble marks
    s.px('K', [12, 3], [11, 4], [11, 5], [32, 3], [33, 4], [33, 5], [5, 17], [4, 18], [4, 19], [39, 17], [40, 18], [40, 19]);
    return s;
  }],

  ['minibus', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 6, 9, 'W').cloud(40, 9, 8, 'W');
    s.band(32, 37, 'G').band(38, 43, 'S').band(38, 38, 'K').rect(3, 40, 41, 40, 'V');
    for (let dx = 1; dx < S; dx += 9) s.rect(dx, 42, dx + 4, 42, 'W');
    // luggage on the roof
    const rack = part().rect(4, 11, 39, 11, 'K').rect(4, 9, 4, 11, 'K').rect(39, 9, 39, 11, 'K');
    const cases = part().rect(6, 6, 13, 9, 'N').rect(16, 4, 22, 9, 'B').ell(26.5, 7.5, 2.8, 2.2, 'M').rrect(31, 4, 35, 9, 1, 'G').outline();
    cases.rect(8, 6, 8, 9, 'A').rect(11, 6, 11, 9, 'A').px('K', [9, 4], [10, 4]).rect(16, 9, 22, 9, 'V').rect(22, 4, 22, 9, 'V').px('Y', [19, 6], [19, 7]).px('W', [17, 5]);
    cases.px('U', [28, 8], [27, 9], [26, 9], [29, 7]).px('W', [25, 6]).rect(32, 7, 34, 8, 'D').px('D', [35, 9], [35, 8], [35, 7]).px('Y', [33, 6]);
    s.draw(cases).draw(rack);
    stand(s, tiny('biggle', { mood: 'happy' }), 39, 10);
    // the bus
    const bus = part().rrect(1, 12, 42, 35, 3, 'W').outline();
    bus.where((x, y) => bus.get(x, y) === 'W' && y >= 28, 'R').where((x, y) => bus.get(x, y) === 'W' && y === 27, 'Y');
    bus.shade('R', 'U', { against: 'K' }).rect(2, 13, 41, 13, 'S').rect(41, 29, 42, 31, 'Y').px('W', [41, 29]).rect(1, 29, 1, 31, 'O');
    bus.rect(0, 34, 3, 35, 'S').rect(40, 34, 43, 35, 'S').rect(0, 33, 3, 33, 'K').rect(40, 33, 43, 33, 'K').px('K', [4, 34], [4, 35], [39, 34], [39, 35]);
    s.draw(bus);
    [['princess', 3], ['fig', 16], ['cino', 29]].forEach(([who, wx]) => {
      s.rect(wx - 1, 14, wx + 11, 26, 'K').rect(wx, 15, wx + 10, 25, 'C').px('W', [wx + 9, 15], [wx + 10, 15], [wx + 10, 16], [wx, 24], [wx, 25], [wx + 1, 25]);
      const h = mid(who, { part: 'head', mood: 'happy' });
      for (let yy = 0; yy < h.h; yy++) for (let xx = 0; xx < h.w; xx++) {
        const X = wx + 5 - h.cx + xx, Y = 15 + yy;
        if (h.g[yy][xx] !== null && X >= wx && X <= wx + 10 && Y <= 25) s.set(X, Y, h.g[yy][xx]);
      }
    });
    // wheels
    for (const wx of [10.5, 32.5]) s.circ(wx, 36.5, 4.2, 'K').circ(wx, 36.5, 1.8, 'S').px('W', [wx - 0.5, 35.5 + 0.5]);
    return s;
  }],

  ['campfire', () => {
    const s = scene(S, S, 'V');
    for (const [sx, sy] of [[3, 2], [9, 5], [15, 1], [22, 4], [28, 2], [31, 7], [42, 12], [20, 9], [6, 9]]) s.px('W', [sx, sy]);
    s.twinkle(12, 3, 'W').twinkle(26, 6, 'W').circ(37, 5, 3.6, 'Y').circ(38.8, 4, 3.2, 'V');
    // pines
    for (const [px, top, h] of [[2, 7, 15], [9, 11, 11], [20, 9, 13], [27, 12, 10], [34, 10, 12], [42, 8, 14]]) {
      s.poly([[px, top], [px + h / 3, top + h], [px - h / 3, top + h]], 'D').where((x, y) => s.get(x, y) === 'D' && x > px && y >= top && y <= top + h, 'K');
    }
    s.band(22, 43, 'D').ell(21.5, 39, 16, 6, 'G');
    stand(s, mid('tilly', { mood: 'happy' }), 14, 27);
    stand(s, mid('cino'), 29, 27);
    // the fire
    const logs = part();
    capsule(logs, 15, 41, 28, 38.5, 1.3, 'N');
    capsule(logs, 15, 38.5, 28, 41, 1.3, 'N');
    logs.outline().px('A', [14, 41], [14, 40], [29, 41], [29, 40], [14, 38], [29, 38]);
    s.draw(logs).rows(16, 25, ['.....R......', '.....RR.....', '....RRR..R..', '....RORR.R..', '.R.RROORRR..', '.R.ROOYORR..', '.RRROYYOOR.R', 'RRROOYYYORRR', 'RROOYYYYOORR', 'RROYYWWYYORR', 'RROYYWWYYOR.', '.RROYYYYOOR.', '..RROOOORR..']);
    s.px('O', [19, 21], [24, 22], [22, 18]).px('Y', [21, 22], [23, 20]);
    stand(s, mid('rhubarb'), 7, 39);
    stand(s, mid('fig', { arms: 'down', mood: 'happy' }), 36, 39);
    // marshmallows on sticks
    const sticks = part().line(12, 35, 16, 33, 'A').line(31, 35, 27, 33, 'A');
    const mallows = part().rect(16, 31, 18, 33, 'W').rect(25, 31, 27, 33, 'W').outline();
    mallows.px('S', [18, 33], [27, 33], [17, 33], [26, 33]).px('A', [16, 31], [17, 31], [25, 31], [26, 31]);
    return s.draw(sticks).draw(mallows);
  }],

  ['tug of war', () => {
    const s = scene(S, S, 'C');
    s.cloud(21, 8, 11, 'W').circ(3, 3, 2.8, 'Y').band(20, 43, 'A').band(20, 20, 'N');
    for (const [fx, fy] of [[1, 24], [20, 26], [40, 31], [2, 41], [12, 42], [33, 42], [41, 40], [21, 30]]) s.px('N', [fx, fy], [fx + 1, fy]);
    // the mud in the middle
    const mud = part().ell(24.5, 41, 5.6, 1.8, 'N').px('N', [17, 40], [32, 41]).outline();
    s.draw(mud.px('A', [22, 40], [23, 40], [26, 41]));
    // the ones at the back hang on to the ones in front
    stand(s, mid('zombiggle', { arms: 'none' }), 6, 30);
    stand(s, mid('biggle', { arms: 'none' }), 29, 26);
    stand(s, mid('tiggle', { arms: 'none', mood: 'happy' }), 39, 26);
    stand(s, mid('fraggle'), 13, 39);
    stand(s, mid('friggle', { arms: 'none', mood: 'happy' }), 33, 39);
    // the rope, a paw on it either side of each frog at the front, and the ribbon in the middle
    const line = part().rect(0, 35, 43, 36, 'A');
    line.where((x, y) => line.get(x, y) === 'A' && (x + y) % 3 === 0, 'N').outline();
    s.draw(line);
    for (const [px, skin, lo, ink] of [[10, 'K', 'S', 'V'], [15, 'K', 'S', 'V'], [30, 'G', 'D', 'K'], [35, 'G', 'D', 'K']]) {
      const paw = part().rect(px, 34, px + 1, 36, skin).outline(ink);
      s.draw(paw.px(lo, [px + (skin === 'K' ? 0 : 1), skin === 'K' ? 34 : 36]));
    }
    const ribbon = part().rows(24, 37, ['RR', 'RR', 'R.']).outline();
    s.draw(ribbon.px('U', [25, 38])).rect(24, 35, 25, 36, 'R').px('U', [25, 36]);
    // hard work
    s.px('W', [23, 27], [22, 29], [26, 28], [24, 31]);
    return s;
  }],

  ['the band', () => {
    const s = scene(S, S, 'V');
    s.poly([[8, 0], [13, 0], [21, 25], [0, 25]], 'B').poly([[29, 0], [34, 0], [43, 25], [21, 25]], 'B');
    for (const lx of [8, 29]) s.rect(lx, 0, lx + 5, 0, 'S').rect(lx, 1, lx + 5, 1, 'K').rect(lx + 1, 2, lx + 4, 2, 'Y');
    const note = (x, y, c) => s.rect(x, y + 3, x + 1, y + 4, c).rect(x + 2, y, x + 2, y + 3, c).px(c, [x + 3, y + 1]);
    note(19, 3, 'Y'); note(23, 9, 'W');
    // the boards
    s.band(25, 28, 'N').band(29, 43, 'A').band(25, 25, 'K');
    for (const [bx, dx] of [[5, -3], [14, -2], [22, 0], [30, 2], [39, 3]]) s.line(bx, 29, bx + dx, 43, 'N');
    s.ell(17, 41.5, 10, 2, 'Y').ell(34, 42.4, 6, 1, 'N');
    // the curtains
    for (const [x0, x1, edge] of [[0, 3, 4], [40, 43, 39]]) {
      s.rect(x0, 0, x1, 35, 'R').rect(edge, 0, edge, 36, 'K').rect(x0, 36, x1, 36, 'K').rect(x0 + 1, 0, x0 + 1, 35, 'U').rect(x0 + 3, 4, x0 + 3, 35, 'U').rect(x0, 22, x1, 23, 'Y');
    }
    // the back row: Pip on the violin, Cino on the ukulele
    stand(s, mid('pip', { arms: 'none' }), 11, 24);
    const violin = part().rrect(14, 19, 18, 21, 1, 'O').line(19, 19, 22, 16, 'N').outline();
    violin.px('K', [15, 20]).px('R', [18, 21], [17, 21]);
    const bowHand = part().rect(11, 22, 12, 23, 'P').outline();
    s.draw(violin).line(12, 23, 20, 15, 'W').draw(bowHand);
    stand(s, mid('cino', { arms: 'none', mood: 'happy' }), 31, 24);
    const uke = part().ell(30, 20.6, 3, 2.2, 'Y').line(33, 20, 38, 16, 'N').px('N', [38, 15], [39, 15]).outline();
    uke.px('K', [30, 20], [31, 20]).px('O', [31, 22], [30, 22], [32, 21], [29, 22]);
    const cinoPaws = part().rect(35, 17, 36, 18, 'A').rect(27, 20, 28, 21, 'A').outline();
    s.draw(uke).draw(cinoPaws);
    // the front row: Mermiggle at the microphone, Fig dancing
    stand(s, mid('mermiggle', { mood: 'happy', flip: true }), 17, 42);
    const mic = part().rect(20, 35, 22, 37, 'S').outline();
    s.draw(mic.px('W', [20, 35]).px('K', [22, 37], [22, 35])).rect(21, 39, 21, 43, 'K').rect(19, 43, 23, 43, 'K');
    stand(s, mid('fig', { mood: 'happy' }), 34, 40);
    s.px('W', [24, 27], [23, 29], [42, 38], [43, 40]);
    return s;
  }],
];
