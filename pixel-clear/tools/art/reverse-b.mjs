// Reverse Mermiggle, second half: things the wrong way round, and sea creatures living as people do. 40 x 40.
import { scene, layer } from './draw.mjs';
import { big, mid, stand } from './exotic-kit.mjs';
import { mid as gangMid, stand as gangStand } from './gang-kit.mjs';

const S = 40;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// ----- little helpers shared by the scenes -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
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
// `base` cells of that ellipse that fall outside a copy nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx) / (rx + 1.5)) ** 2 + ((y - cy) / (ry + 1.5)) ** 2 <= 1 && ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Bubbles, by size: 1 a plus with no middle, 2 a ring four across, 3 a ring six across.
const RINGS = {
  1: ['.a.', 'a.a', '.a.'],
  2: ['.aa.', 'aw.a', 'a..a', '.aa.'],
  3: ['..aa..', '.a..a.', 'aw...a', 'a....a', '.a..a.', '..aa..'],
};
const bubble = (l, x, y, size, ring = 'W', shine = 'W', fill = '.') =>
  l.rows(x, y, RINGS[size].map((r, i, all) => [...r].map((c, j) => c === 'a' ? ring : c === 'w' ? shine : fill !== '.' && i > 0 && i < all.length - 1 && r.slice(0, j).includes('a') && r.slice(j).includes('a') ? fill : '.').join('')));

export const pictures = [
  ['legs out of the sea', () => {
    const s = scene(S, S, 'C');
    s.circ(35, 3, 4.4, 'Y').cloud(3, 20, 12, 'W').cloud(37, 24, 10, 'W');
    s.band(27, 39, 'B').band(27, 27, 'V');
    const legs = part();
    // thigh, shin and a webbed foot, fanned out
    capsule(legs, 16, 34, 8.5, 23.5, 3.1, 'G');
    capsule(legs, 8.5, 23, 10.5, 13, 2.5, 'G');
    legs.poly([[10, 15], [3.5, 7.5], [6, 8], [10, 5.5], [14, 8], [16.5, 8]], 'Y');
    capsule(legs, 10, 14, 3.2, 7, 1, 'G').circ(3, 6, 1.9, 'G');
    capsule(legs, 10, 14, 10, 4, 1, 'G').circ(10, 3, 1.9, 'G');
    capsule(legs, 10, 14, 16.5, 7, 1, 'G').circ(16.6, 6, 1.9, 'G');
    capsule(legs, 10, 13, 10, 16, 1.6, 'G');
    legs.mirror(19.5).outline();
    legs.edge('G', 'D', 'br', { against: 'K' });
    legs.px('W', [2, 5], [9, 2], [15, 5], [22, 5], [28, 2], [35, 5]);
    s.draw(legs);
    // the splash, and the sea in front of it
    s.where((x, y) => y >= 33, 'B');
    s.ell(19.5, 33, 13, 2.6, 'W').ell(19.5, 33.8, 10.5, 1.7, 'C').ell(19.5, 34.4, 7, 1, 'B');
    s.px('W', [5, 30], [34, 30], [7, 28], [32, 28], [20, 29], [19, 26]);
    for (const [x0, x1, y] of [[0, 4, 30], [35, 39, 29], [1, 6, 36], [27, 33, 37], [36, 39, 34], [10, 15, 38]]) s.rect(x0, y, x1, y, 'V');
    // a small fish who has seen it all
    const fish = part().ell(36, 36, 3, 2, 'O').outline();
    s.draw(fish.px('K', [35, 35]));
    bubble(s, 17, 18, 3); bubble(s, 21, 12, 2); bubble(s, 17, 8, 1);
    return s;
  }],

  ['reverse mermiggle on his rock', () => {
    const s = scene(S, S, 'O');
    s.band(0, 6, 'P').band(7, 12, 'M').band(20, 27, 'O');
    s.circ(9, 26, 7.5, 'Y');
    s.rect(24, 9, 39, 9, 'P').rect(0, 11, 5, 11, 'P').rect(28, 14, 39, 14, 'M').rect(0, 16, 7, 16, 'M');
    s.band(27, 39, 'V');
    for (const [x0, x1, y] of [[3, 15, 28], [5, 13, 30], [2, 10, 32], [6, 11, 34], [4, 8, 36], [36, 39, 30], [34, 39, 33]]) s.rect(x0, y, x1, y, y < 33 ? 'Y' : 'O');
    // a ship going by
    const ship = part().rect(3, 25, 11, 25, 'N').rect(4, 26, 10, 26, 'N').poly([[7, 14], [7, 23], [2, 23]], 'W').poly([[9, 16], [9, 23], [12, 23]], 'W').outline();
    s.draw(ship.rect(8, 13, 8, 24, 'K').px('S', [6, 23], [6, 22], [5, 23], [9, 23], [10, 23], [11, 23]).px('R', [9, 13], [10, 13], [9, 14]));
    // the rock
    const rock = part().poly([[13, 40], [15, 33], [19, 28], [33, 28], [37, 34], [39, 40]], 'S').outline();
    s.draw(rock.edge('S', 'V', 'br', { against: 'K' }).rect(18, 32, 20, 32, 'V').rect(33, 35, 35, 35, 'V').rect(17, 37, 21, 37, 'V'));
    // crossed legs, then the fish half on top of them
    const under = part();
    capsule(under, 24, 27, 30, 30, 2.4, 'G'); capsule(under, 30, 30, 30.5, 34, 1.7, 'G'); capsule(under, 30, 36, 35, 36, 1.2, 'G');
    s.draw(under.outline().edge('G', 'D', 'br', { against: 'K' }));
    const over = part();
    capsule(over, 29, 27, 21, 29.5, 2.4, 'G'); capsule(over, 21, 29.5, 19, 33, 1.7, 'G'); capsule(over, 18.5, 35, 14, 34, 1.2, 'G');
    s.draw(over.outline().edge('G', 'D', 'br', { against: 'K' }));
    s.draw(big('reverse', { part: 'head' }), 13, 0);
    return s;
  }],

  ['fish reading in an armchair', () => {
    const s = scene(S, S, 'U');
    s.dots('P', 6, 6, { x0: 1, y0: 2, y1: 32 });
    s.band(34, 39, 'N');
    const rug = part().ell(19, 38, 19, 3.4, 'P'); s.draw(rug);
    // the lamp and its light
    s.poly([[1, 11], [12, 11], [17, 33], [-2, 33]], 'Y');
    const lamp = part().rect(6, 10, 6, 35, 'N').rect(3, 36, 9, 36, 'N').poly([[4, 1], [9, 1], [12, 9], [1, 9]], 'W').outline();
    s.draw(lamp.edge('W', 'A', 'br', { against: 'K', depth: 2 }));
    // the chair: its back, then the fish, then the arm in front
    const chair = part().rrect(23, 5, 36, 34, 4, 'G').rect(15, 27, 34, 34, 'G').rect(16, 36, 17, 36, 'N').rect(34, 36, 35, 36, 'N').outline();
    s.draw(chair.edge('G', 'D', 'br', { against: 'K', depth: 2 }));
    const fin = part().poly([[20, 9], [23, 4], [26, 5], [29, 8], [29, 13]], 'Y').outline();
    const fish = part().ell(22, 17, 7.6, 9, 'O');
    capsule(fish, 21, 25, 14, 27, 2.4, 'O'); capsule(fish, 13, 27, 11, 30, 2, 'O');
    fish.circ(14.6, 19, 1.4, 'M').circ(14.8, 21.4, 1.2, 'M').outline();
    s.draw(fin).draw(fish);
    return s;
  }],

  ['shark at the dentist', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => x % 8 === 3 || y % 8 === 3, 'W').band(34, 39, 'A');
    const chair = part(); capsule(chair, 36, 14, 33, 30, 3, 'P'); capsule(chair, 33, 32, 14, 34, 2.2, 'P'); chair.rect(24, 36, 28, 37, 'V').rect(19, 38, 33, 38, 'V').outline();
    s.draw(chair);
    const back = part().poly([[25, 8], [33, 0], [34, 10]], 'S').outline();
    const shark = part().poly([[9, 9], [13, 6], [22, 5], [31, 8], [37, 15], [36, 28], [30, 32], [20, 31], [12, 29], [11, 26], [24, 19]], 'S').outline();
    s.draw(back).draw(shark);
    return s;
  }],

  ['octopus doing the dishes', () => {
    const s = scene(S, S, 'Y');
    s.checker(0, 27, 4, 'Y', 'A').band(28, 39, 'N');
    const arms = part();
    const plates = [[4, 4.5], [4, 13.5], [4.5, 22.5], [12.5, 26]];
    arms.curve([15, 15], [9, 12], [7, 5], 'P', 3).curve([14, 17], [10, 18], [6, 14], 'P', 3).curve([14, 19], [11, 23], [6, 23], 'P', 3).curve([16, 20], [14, 24], [13, 26], 'P', 3);
    arms.mirror(19.5).outline();
    s.draw(arms);
    const head = part().ell(19.5, 11, 8, 9, 'P').rrect(13, 15, 26, 23, 3, 'P').outline();
    s.draw(head);
    for (const [x, y] of plates) for (const cx of [x, 39 - x]) { const p = part().circ(cx, y, 3.4, 'W').outline().circ(cx, y, 1.6, 'C'); s.draw(p); }
    const sink = part().rrect(6, 30, 33, 38, 2, 'S').outline();
    s.draw(sink);
    return s;
  }],
];
