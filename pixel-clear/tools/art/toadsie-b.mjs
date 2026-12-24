// Toadsie, part two: date night. 44 x 44. Toadsie, who is pink and in love, and
// her Frorge. The other half of the chapter is toadsie-a.mjs; toadsie.mjs joins them.
// Every Toadsie and Frorge with a face comes from the kit.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './exotic-kit.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Hearts, by how many pixels wide they are.
const HEARTS = {
  5: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  7: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  9: ['.###.###.', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  11: ['..##...##..', '.####.####.', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
};
// A heart on its own layer, its top left corner at (x, y): outlined, shaded and shiny.
const love = (x, y, w, { c = 'R', lo = 'U', hi = 'W', line = true } = {}) => {
  const l = part().rows(x, y, HEARTS[w].map((r) => r.replaceAll('#', c)));
  if (line) l.outline();
  if (lo && w > 4) l.edge(c, lo, 'br', line ? { against: 'K' } : {});
  if (hi && w > 4) { l.set(x + 1, y + 1, hi); if (w > 6) l.set(x + 2, y + 1, hi).set(x + 1, y + 2, hi); }
  return l;
};

// An arm (or anything bendy) through a list of points, t pixels thick, outlined and shaded.
// Centres on halves give even widths. PINK and GREEN are their two skins.
const PINK = ['M', 'R'], GREEN = ['G', 'D'];
const limb = (pts, [c, lo], t = 3) => {
  const l = part();
  for (let i = 1; i < pts.length; i++) l.line(...pts[i - 1], ...pts[i], c, t);
  return l.outline().edge(c, lo, 'br', { against: 'K' });
};

// Paints `what` on `l` only where `mask` has something: a picture in a frame, a face in a mirror.
const inside = (l, mask, what, dx = 0, dy = 0) => {
  for (let y = 0; y < what.h; y++) for (let x = 0; x < what.w; x++) if (what.g[y][x] !== null && mask.get(x + dx, y + dy) !== null) l.set(x + dx, y + dy, what.g[y][x]);
  return l;
};

// Short level dashes, [x, y, length]: ripples and glints.
const dashes = (l, c, list) => { for (const [x, y, n] of list) l.rect(x, y, x + n - 1, y, c); return l; };

// A daisy of five round petals, nine pixels across, its top left corner at (x, y).
const daisy = (x, y) => part().rows(x, y, ['...WWW...', '...WWW...', 'WWWSWSWWW', 'WWWYYYWWW', 'WWSYYYSWW', '.WSYYYSW.', '.WWSWSWW.', '.WWW.WWW.', '..W...W..']).outline().edge('W', 'S', 'br', { against: 'K' });

export const pictures = [
  ['toadsie gets ready', () => {
    const s = scene(S, S, 'V');
    // the mirror, with her in it
    const frame = part().rrect(1, 1, 42, 37, 5, 'P').outline().edge('P', 'V', 'br', { against: 'K' });
    frame.rrect(4, 4, 39, 36, 4, 'K');
    const glass = part().rrect(5, 5, 38, 35, 3, 'C');
    frame.draw(glass);
    frame.where((x, y) => glass.get(x, y) !== null && ((x + y > 13 && x + y < 18) || (x + y > 19 && x + y < 22) || (x + y > 45 && x + y < 48 && x > 30)), 'W');
    inside(frame, glass, big('toadsie', { mood: 'happy', arms: 'none' }), 3, 7);
    // her arm, brushing her hair
    const brush = part().rrect(34, 12, 37, 21, 2, 'O').rect(35, 21, 36, 31, 'O').outline().edge('O', 'N', 'r', { against: 'K' });
    brush.rect(32, 13, 32, 20, 'W').px('K', [32, 14], [32, 16], [32, 18], [32, 20], [31, 13], [31, 15], [31, 17], [31, 19]).px('Y', [35, 14], [35, 15]);
    inside(frame, glass, brush);
    inside(frame, glass, limb([[28, 38], [33, 34], [35.5, 28]], PINK, 3));
    s.draw(frame);
    // bulbs all round it
    for (const [x, y] of [[7, 2], [16, 2], [27, 2], [36, 2], [2, 10], [2, 19], [2, 28], [41, 10], [41, 19], [41, 28]]) {
      s.draw(part().rect(x - 1, y - 1, x + 1, y + 1, 'Y').outline().px('W', [x - 1, y - 1], [x, y - 1], [x - 1, y]));
    }
    // the dressing table
    s.draw(part().rect(0, 36, 43, 43, 'A').rect(0, 40, 43, 43, 'N').rect(0, 35, 43, 35, 'K').rect(0, 39, 43, 39, 'K').rect(20, 41, 23, 41, 'Y'));
    // a scent bottle, a lipstick and a little pot of cream
    const scent = part().rrect(3, 31, 10, 37, 2, 'B').rect(5, 28, 8, 30, 'Y').outline().edge('B', 'V', 'br', { against: 'K' });
    s.draw(scent.rect(5, 33, 5, 35, 'W').px('O', [8, 28], [8, 29], [8, 30]));
    s.draw(part().rect(15, 34, 17, 37, 'Y').rect(15, 31, 17, 33, 'R').set(15, 31, '.').outline().px('O', [17, 34], [17, 35], [17, 36], [17, 37]).px('W', [16, 32]));
    s.draw(part().rect(22, 36, 29, 38, 'C').rect(21, 34, 30, 34, 'W').rect(22, 35, 29, 35, 'C').outline().edge('C', 'B', 'br', { against: 'K' }).rect(22, 35, 29, 35, 'K').px('W', [23, 36], [23, 37]));
    return s;
  }],

  ['toadsie at the window', () => {
    const s = scene(S, S, 'V');
    // night: a fat moon and stars, and the pond
    s.circ(6, 13, 5.4, 'Y').px('A', [4, 11], [8, 14], [8, 13], [9, 14], [4, 16], [5, 16], [7, 10]).px('W', [3, 10], [2, 11], [2, 12]);
    for (const [x, y] of [[2, 3], [8, 5], [3, 23], [10, 22], [7, 27]]) s.set(x, y, 'W');
    s.band(31, 43, 'B');
    dashes(s, 'C', [[1, 33, 4], [8, 32, 3], [1, 39, 4], [21, 36, 5], [38, 39, 5], [13, 42, 5], [39, 35, 4]]);
    dashes(s, 'Y', [[27, 34, 7], [24, 35, 5], [31, 36, 5]]);
    // the cottage: plaster walls and a tiled roof
    s.draw(part().rect(13, 6, 43, 32, 'A').outline());
    const roof = part().poly([[9, 5], [13, -2], [44, -2], [44, 5]], 'N').outline();
    for (let x = 12; x < 44; x += 5) roof.rect(x, 4, x, 5, 'K').rect(x + 2, 0, x + 2, 2, 'K');
    s.draw(roof.rect(11, 3, 43, 3, 'K'));
    // the lit window with her in it
    s.draw(part().rrect(15, 8, 43, 29, 3, 'W').outline());
    const lit = part().rrect(17, 10, 41, 29, 3, 'Y');
    s.draw(lit.clone().outline());
    inside(s, lit, mid('toadsie', { part: 'head' }), 20, 15);
    const drape = part().poly([[16, 9], [23, 9], [21, 14], [18, 19], [16, 19]], 'P').rect(16, 20, 18, 21, 'P').poly([[16, 22], [18, 22], [20, 29], [16, 29]], 'P').outline().edge('P', 'V', 'r', { against: 'K' });
    drape.rect(17, 20, 18, 20, 'W').px('V', [19, 11], [19, 12], [18, 13], [18, 14]);
    drape.mirror(29);
    inside(s, lit, drape);
    // the sill, and her hands on it
    s.draw(part().rect(14, 29, 43, 30, 'N').outline());
    for (const x of [24, 32]) s.draw(part().rect(x, 28, x + 2, 29, 'M').outline().px('R', [x + 2, 29]));
    // the path
    for (const [x, y, rx, ry] of [[3, 35, 3, 0.9], [11, 37, 4.4, 1.3], [22, 39.5, 6, 1.7], [36, 42, 8, 2.1]]) {
      s.draw(part().ell(x, y, rx, ry, 'G').outline().edge('G', 'D', 'b', { against: 'K' }));
    }
    return s;
  }],

  ['toadsie writes a love letter', () => {
    const s = scene(S, S, 'G');
    for (const [x, y] of [[4, 3], [3, 12], [30, 4], [36, 23], [41, 21], [28, 0], [1, 20], [5, 8]]) s.twinkle(x, y, 'Y');
    s.band(35, 43, 'A');
    s.draw(big('toadsie', { arms: 'none' }), 0, 0);
    // the desk
    const desk = part().poly([[3, 26], [40, 26], [43, 32], [0, 32]], 'O').rect(1, 33, 42, 35, 'N').rect(2, 34, 5, 41, 'N').rect(38, 34, 41, 41, 'N').outline();
    s.draw(desk.rect(1, 33, 42, 33, 'K'));
    s.draw(part().poly([[12, 25], [25, 25], [27, 32], [10, 32]], 'W').outline().edge('W', 'S', 'b', { against: 'K' }));
    s.draw(love(15, 26, 7, { line: false, hi: null }));
    // ink
    s.draw(part().rrect(2, 28, 7, 32, 1, 'V').rect(3, 26, 6, 27, 'V').outline().rect(3, 26, 6, 26, 'K').rect(3, 29, 3, 31, 'C'));
    // the feather
    const f = part().poly([[33, 20], [33, 12], [35, 6], [39, 2], [42, 1], [43, 4], [42, 11], [39, 16], [35, 21]], 'C').outline();
    f.edge('C', 'B', 'br', { against: 'K' });
    f.curve([32, 26], [34, 13], [41, 3], 'W').line(31, 27, 25, 30, 'K').px('K', [24, 31]).px('K', [39, 16], [38, 15], [42, 10], [41, 9], [33, 13], [34, 14]);
    s.draw(f);
    s.draw(limb([[28, 23], [31, 26]], PINK, 3));
    s.draw(limb([[7, 24], [9, 28]], PINK, 3));
    // the tries that were not good enough
    const ball = (x, y) => part().rows(x, y, ['..WWW.', '.WWWWW', 'WWWWWW', 'WWWWWW', '.WWWW.']).outline().edge('W', 'S', 'br', { against: 'K' }).px('S', [x + 2, y + 1], [x + 3, y + 2], [x + 1, y + 3]);
    s.draw(ball(29, 33)).draw(ball(34, 33));
    const bin = part().poly([[28, 37], [40, 37], [39, 43], [29, 43]], 'B').outline().edge('B', 'V', 'r', { against: 'K' });
    for (const x of [31, 34, 37]) bin.rect(x, 38, x, 43, 'V');
    s.draw(bin.rect(28, 37, 40, 37, 'C'));
    s.draw(ball(8, 37)).draw(ball(17, 38));
    return s;
  }],

  ['one umbrella for two', () => {
    const s = scene(S, S, 'C');
    s.band(37, 43, 'S');
    // rain
    for (const [x, y] of [[2, 6], [5, 19], [1, 26], [38, 3], [42, 11], [41, 22], [42, 30], [6, 1], [3, 33], [39, 34], [12, 0], [32, 0]]) s.line(x, y, x - 1, y + 2, 'B');
    s.draw(part().ell(20.5, 40.5, 20, 2.7, 'B').outline('V'));
    dashes(s, 'W', [[5, 41, 5], [26, 42, 7], [33, 39, 4]]);
    stand(s, mid('frorge', { mood: 'happy', arms: 'none' }), 29, 40);
    stand(s, mid('toadsie', { mood: 'happy' }), 12, 40);
    // the pole, and his hand on it
    s.draw(part().rect(21, 14, 22, 35, 'O').outline().edge('O', 'N', 'r', { against: 'K' }));
    s.draw(limb([[26.5, 36.5], [22.5, 32.5]], GREEN, 2));
    // the umbrella
    const u = part().ell(21.5, 18, 19.5, 15, 'R').rect(0, 18, 43, 43, '.');
    for (const x of [6, 14, 21.5, 29, 37]) u.ell(x, 18.5, 3.2, 2.2, '.');
    u.outline();
    u.edge('R', 'U', 'br', { against: 'K', depth: 2 });
    u.curve([20, 4], [12, 7], [10, 16], 'U').curve([23, 4], [31, 7], [33, 16], 'U');
    u.curve([9, 9], [6, 12], [5, 15], 'M').px('M', [11, 7], [12, 6]);
    s.draw(u).draw(part().rect(21, 1, 22, 2, 'O').outline());
    // drops bouncing off the top
    s.px('W', [6, 7], [4, 9], [36, 7], [39, 9], [15, 1], [28, 1]);
    return s;
  }],

  ["toadsie's picture of frorge", () => {
    const s = scene(S, S, 'P');
    s.stripes('V', 8, 1, { lean: 0 });
    const frame = part().rect(6, 6, 37, 38, 'Y');
    for (const [x, y] of [[7, 7], [36, 7], [7, 37], [36, 37]]) frame.circ(x, y, 3.6, 'Y');
    for (const x of [5, 38]) frame.ell(x, 22, 2.2, 4, 'Y');
    frame.outline().edge('Y', 'O', 'br', { against: 'K' });
    for (const [x, y] of [[7, 7], [36, 7]]) frame.circ(x, y, 1.2, 'O').set(x, y, 'K');
    for (const x of [5, 38]) frame.px('O', [x, 20], [x, 22], [x, 24]);
    frame.rect(9, 9, 34, 35, 'K');
    const back = part().rect(10, 10, 33, 34, 'M');
    frame.draw(back);
    inside(frame, back, big('frorge', { mood: 'happy', arms: 'none' }), 9, 12);
    s.draw(frame);
    s.draw(love(16, 0, 11));
    // flowers along the bottom
    const leaves = part().poly([[10, 38], [14, 36], [17, 37], [14, 40]], 'D').outline().edge('D', 'G', 't', { against: 'K' });
    s.draw(leaves).draw(leaves.clone().flipX());
    for (const x of [3, 32]) s.draw(daisy(x, 33));
    s.rect(17, 36, 25, 38, 'K').draw(love(18, 36, 7, { c: 'M', lo: 'R' }));
    return s;
  }],

  ['at the pictures', () => {
    const s = scene(S, S, 'V');
    s.stripes('K', 6, 1, { lean: 0 });
    // the film: the sun going down over the sea
    const film = part().rect(4, 2, 39, 27, 'Y').rect(4, 8, 39, 9, 'O').rect(4, 12, 39, 13, 'O').rect(4, 15, 39, 16, 'O');
    film.circ(21.5, 13, 6.4, 'R').rect(4, 17, 39, 27, 'B').rect(18, 18, 25, 18, 'O').rect(19, 20, 24, 20, 'O').outline('W');
    s.draw(film.outline());
    // popcorn
    const tub = part().poly([[16, 28], [27, 28], [26, 42], [17, 42]], 'W').outline();
    for (const x of [18, 22, 26]) tub.swap('W', 'B', (xx, yy) => xx >= x - (yy > 34 && x > 22 ? 1 : 0) && xx < x + 2);
    const corn = part();
    for (const [x, y] of [[18, 25], [20.5, 23], [23.5, 23.4], [26, 25], [22, 26]]) corn.circ(x, y, 1.9, 'W');
    corn.outline().edge('W', 'Y', 'br', { against: 'K' }).px('Y', [19, 25], [22, 25], [24, 25]);
    // her bob
    const T = part().ell(9.5, 22, 8.6, 8.2, 'U').rect(1, 22, 18, 30, 'U').ell(1.5, 30, 2.4, 2, 'U').ell(17.5, 30, 2.4, 2, 'U').outline();
    T.curve([4, 20], [6, 16], [10, 16], 'R').curve([5, 24], [5, 27], [4, 30], 'R').rect(9, 25, 9, 31, 'K').rect(14, 26, 14, 31, 'K');
    s.draw(T);
    // his head and his quiff
    const F = part().circ(28.8, 20.4, 2.9, 'G').circ(39.2, 20.4, 2.9, 'G').ell(34, 25.5, 8.4, 7, 'G').outline().edge('G', 'D', 'br', { against: 'K' });
    F.rect(26, 24, 28, 24, 'K').rect(40, 24, 42, 24, 'K');
    F.draw(part().rows(30, 13, ['...NNNN.', '..NNNNNN', '.NNNNNNN', 'NNNNNNNN', 'NNNNNNNN', '.NNNNNN.', '..NN.NN.']).outline().px('O', [34, 14], [33, 15], [36, 15], [35, 16], [32, 16], [34, 17]));
    s.draw(F);
    s.draw(corn).draw(tub);
    // both of them reaching in
    s.draw(limb([[12, 32], [16, 28.5]], PINK, 3)).draw(limb([[31, 32], [27, 28.5]], GREEN, 3));
    // two seats
    for (const x of [0, 27]) {
      const c = part().rrect(x, 32, x + 16, 47, 4, 'R').outline().edge('R', 'U', 'br', { against: 'K' });
      s.draw(c.px('U', [x + 4, 36], [x + 8, 38], [x + 12, 36], [x + 4, 41], [x + 12, 41]).rect(x + 4, 33, x + 7, 33, 'M'));
    }
    return s;
  }],

  ['dancing under the lanterns', () => {
    const s = scene(S, S, 'B');
    s.where((x, y) => y > 30 - 3 * Math.sin(x / 5) - 2 * Math.sin(x / 2.3), 'V');
    for (const [x, y] of [[1, 16], [23, 21], [12, 1], [31, 1], [21, 27], [1, 26], [42, 27]]) s.set(x, y, 'S');
    s.band(35, 43, 'N');
    s.rect(0, 35, 43, 35, 'K');
    for (const [y, o] of [[38, 5], [41, 12]]) { s.rect(0, y, 43, y, 'K'); for (let x = o; x < 44; x += 15) s.rect(x, y - 2, x, y, 'K'); }
    dashes(s, 'A', [[1, 36, 3], [23, 36, 5], [14, 39, 4], [32, 39, 5], [3, 42, 6], [21, 42, 5]]);
    // the lanterns
    s.curve([-1, -1], [21.5, 9], [44, -1], 'K');
    for (const [x, y, c, lo] of [[3, 8, 'R', 'U'], [12, 11, 'Y', 'O'], [21.5, 12, 'M', 'R'], [31, 11, 'G', 'D'], [40, 8, 'O', 'R']]) {
      const l = part().ell(x, y, 3.7, 4.3, c).outline().edge(c, lo, 'br', { against: 'K' }), a = Math.floor(x - 0.5), b = Math.ceil(x + 0.5);
      l.rect(a, y - 6, b, y - 4, 'K').rect(a, y + 4, b, y + 5, 'K').rect(a + 1, y + 6, a + 1, y + 7, c);
      s.draw(l.px('W', [a - 1, y - 1], [a - 1, y - 2], [a, y - 2]));
    }
    // the two of them, hips swinging, hand in hand
    const sway = (l, d) => { const o = layer(l.w + 2, l.h); for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) o.set(x + 1 + (y > 15 ? d : 0), y, l.g[y][x]); o.cx = l.cx + 1; return o; };
    stand(s, sway(mid('toadsie', { mood: 'happy', arms: 'up' }), 1), 13, 40);
    stand(s, sway(mid('frorge', { mood: 'happy', arms: 'up' }), -1), 30, 40);
    // the tune
    for (const [x, y] of [[2, 18], [36, 18]]) s.rows(x, y, ['.WWWW', '.W..W', '.W..W', 'WW.WW', 'WW.WW']);
    return s;
  }],

  ['cosy on the sofa', () => {
    const s = scene(S, S, 'A');
    s.stripes('W', 6, 2, { lean: 0 });
    s.band(39, 43, 'N');
    // a picture and a lamp
    s.draw(part().rect(3, 1, 13, 9, 'W').outline().draw(love(5, 2, 7, { line: false, hi: null })));
    s.draw(part().rect(38, 7, 38, 38, 'K').poly([[35, 0], [41, 0], [43, 7], [33, 7]], 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }));
    // the sofa
    s.draw(part().rect(2, 39, 5, 42, 'N').rect(38, 39, 41, 42, 'N').outline());
    s.draw(part().rrect(4, 11, 39, 38, 4, 'B').outline().edge('B', 'V', 'br', { against: 'K' }));
    stand(s, mid('frorge', { arms: 'none', mood: 'happy' }), 29, 32);
    stand(s, mid('toadsie', { arms: 'none' }), 15, 32);
    // the blanket
    const q = part().rrect(8, 27, 35, 41, 2, 'R'), PATCH = ['ROYMRY', 'YMGROG', 'GRYOMR'];
    for (let y = 27; y <= 41; y++) for (let x = 8; x <= 35; x++) if (q.get(x, y)) q.set(x, y, PATCH[Math.floor((y - 27) / 5)][Math.min(5, Math.floor((x - 7) / 5))]);
    s.draw(q.outline());
    for (const x of [1, 36]) s.draw(part().rrect(x, 23, x + 6, 40, 3, 'B').rect(x, 34, x + 6, 40, 'B').outline().edge('B', 'V', 'br', { against: 'K' }).rect(x + 2, 25, x + 3, 25, 'W'));
    // two mugs
    for (const [x, [c, lo]] of [[15, PINK], [29, GREEN]]) {
      s.draw(part().rect(x - 2, 30, x + 2, 35, 'W').outline().edge('W', 'S', 'br', { against: 'K' }).rect(x - 2, 30, x + 2, 30, 'N').rect(x - 2, 32, x + 2, 33, 'R'));
      for (const k of [-1, 1]) { const a = k < 0 ? x - 4 : x + 3; s.draw(part().rect(a, 32, a + 1, 34, c).outline().px(lo, [a + 1, 34], [a, 34])); }
    }
    return s;
  }],

  ['swan pedalo', () => {
    const s = scene(S, S, 'C');
    s.circ(36.5, 7, 4.4, 'Y');
    s.circ(18, 5, 2.2, 'W').circ(21.5, 3.6, 3, 'W').circ(25, 5.4, 2, 'W').rect(15, 6, 27, 7, 'W').circ(37, 11.4, 2.4, 'W').circ(34, 12, 1.6, 'W').rect(31, 12, 41, 13, 'W');
    s.band(27, 43, 'B');
    dashes(s, 'C', [[0, 29, 4], [40, 30, 4], [1, 34, 2], [5, 41, 6], [18, 42, 8], [34, 40, 7], [40, 36, 4]]);
    stand(s, mid('frorge', { mood: 'happy' }), 32, 34);
    stand(s, mid('toadsie', { mood: 'happy' }), 19, 34);
    // the swan
    const w = part().ell(23, 32, 18.5, 6.5, 'W').rect(0, 20, 43, 28, '.').poly([[37, 30], [43, 21], [42, 31], [38, 35]], 'W');
    w.curve([7, 32], [-1, 20], [7, 13], 'W', 5).curve([7, 13], [11, 8], [7, 6], 'W', 5).circ(6.5, 6, 3.8, 'W').outline();
    w.edge('W', 'S', 'br', { against: 'K' });
    const beak = part().poly([[3, 5], [3, 8], [0, 9], [0, 7]], 'O').outline();
    w.draw(beak).rect(5, 4, 6, 5, 'K').set(5, 4, 'W');
    w.curve([14, 28], [15, 34], [21, 35], 'S').curve([21, 35], [27, 36], [28, 34], 'S').curve([28, 34], [32, 35], [32, 32], 'S').curve([32, 32], [35, 32], [35, 29], 'S').curve([19, 30], [22, 32], [26, 31], 'S');
    s.draw(w);
    dashes(s, 'W', [[3, 38, 9], [17, 39, 12], [34, 38, 7]]);
    return s;
  }],

  ['toadsie daydreams', () => {
    const s = scene(S, S, 'O');
    for (const [x, y] of [[2, 31], [41, 28], [40, 38], [3, 40]]) s.twinkle(x, y, 'Y', 2);
    for (const [x, y] of [[39, 21], [36, 33], [6, 35], [2, 18], [1, 2], [42, 2]]) s.twinkle(x, y, 'Y');
    s.draw(big('toadsie', { part: 'head' }), 5, 19);
    for (const [x, k] of [[9, 1], [33, -1]]) s.draw(limb([[x - k * 2, 46], [x + k * 1, 39]], PINK, 3));
    // the thought
    s.draw(part().ell(4.5, 25.5, 1.6, 1.6, 'W').outline());
    s.draw(part().ell(8.5, 20.5, 2.6, 2.1, 'W').outline().edge('W', 'S', 'br', { against: 'K' }));
    const c = part().rect(6, 5, 37, 13, 'W');
    for (const [x, y, r] of [[6, 9.5, 4.6], [11.5, 5.5, 4.6], [19, 4.8, 4], [26, 5.2, 4.4], [33, 5.6, 4.4], [37.5, 10, 4.4], [12, 13, 4], [20, 14, 3.6], [27, 13.6, 4], [34, 13, 3.6]]) c.circ(x, y, r, 'W');
    s.draw(c.outline().edge('W', 'S', 'br', { against: 'K' }));
    s.draw(mid('frorge', { part: 'head', mood: 'happy' }), 8, 2);
    s.draw(love(26, 5, 9));
    return s;
  }],

  ['a flower for toadsie', () => {
    const s = scene(S, S, 'Y');
    s.circ(4, 5, 2, 'W').rect(0, 6, 9, 7, 'W').circ(7, 5.4, 1.5, 'W').circ(38, 3, 2.4, 'W').rect(33, 4, 43, 5, 'W');
    // a garden fence
    for (let x = 0; x < 44; x += 7) s.draw(part().poly([[x, 28], [x + 2, 25], [x + 4, 28], [x + 4, 40], [x, 40]], 'W').outline('S'));
    for (const y of [30, 36]) s.rect(0, y, 43, y + 1, 'W').rect(0, y + 2, 43, y + 2, 'S');
    s.band(39, 43, 'G');
    for (const x of [1, 5, 12, 19, 24, 31, 42]) s.px('D', [x, 42], [x + 1, 41]);
    s.px('W', [17, 41], [20, 42], [25, 42]);
    stand(s, mid('frorge', { mood: 'happy', arms: 'none' }), 8, 41);
    stand(s, mid('toadsie', { mood: 'happy', arms: 'up' }), 34, 41);
    // the flower
    s.draw(part().rect(20, 20, 21, 38, 'D').poly([[21, 28], [24, 24], [25, 27], [23, 30]], 'D').outline().px('G', [23, 26], [24, 25], [22, 28], [20, 23], [20, 25], [20, 27], [20, 37]));
    s.draw(limb([[13.5, 37.5], [16.5, 36.5], [19.5, 33.5]], GREEN, 2)).draw(limb([[3.5, 35.5], [2.5, 38.5]], GREEN, 2));
    const fl = part();
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.39; fl.draw(part().circ(20.5 + Math.cos(a) * 7, 11.5 + Math.sin(a) * 7, 2.9, 'R').outline().edge('R', 'U', 'br', { against: 'K' })); }
    fl.draw(part().circ(20.5, 11.5, 4.2, 'O').outline().edge('O', 'N', 'br', { against: 'K' }).face(20.5, 12, { gap: 3, eyes: 'dot', blush: null }));
    s.draw(fl);
    s.draw(love(35, 13, 7));
    return s;
  }],

  ['tunnel of love', () => {
    const s = scene(S, S, 'W');
    s.stripes('M', 8, 4, { lean: 0 });
    // the heart-shaped mouth: a red rim with bulbs on, then the dark, then the light at the far end
    const plain = layer(60, 60).heart(29.5, 5, 39, 'R');
    const rim = part().where((x, y) => plain.get(x + 8, Math.round(5 + (y - 4) / 1.22)) !== null, 'R');
    const depth = part();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (rim.get(x, y)) {
      let r = 9;
      for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) if (y + dy < S && !rim.get(x + dx, y + dy)) r = Math.min(r, Math.hypot(dx, dy));
      depth.set(x, y, r);
    }
    s.draw(rim.clone().outline().edge('R', 'U', 'br', { against: 'K' }));
    s.where((x, y) => depth.get(x, y) > 5, 'K');
    const dark = part().where((x, y) => depth.get(x, y) > 6, 'V');
    s.draw(dark);
    inside(s, dark, part().ell(21.5, 26, 13, 10.5, 'P').ell(21.5, 27, 10.8, 8.6, 'O').ell(21.5, 28, 8.6, 6.8, 'Y'));
    for (const [x, y] of [[21, 11], [15, 7], [9, 6], [4, 10], [3, 16], [5, 22], [9, 27]]) for (const xx of x === 21 ? [21] : [x, 42 - x]) s.rect(xx, y, xx + 1, y + 1, 'Y').set(xx, y, 'W');
    // a frill along the top
    for (let x = 1; x < 44; x += 6) s.draw(part().ell(x + 1.5, -1, 2.6, 3, 'P').outline());
    s.band(32, 43, 'B');
    dashes(s, 'C', [[1, 34, 5], [38, 34, 4], [2, 40, 6], [16, 42, 8], [33, 40, 7], [5, 37, 3], [37, 37, 3]]);
    dashes(s, 'Y', [[17, 39, 9], [19, 40, 4]]);
    s.draw(tiny('toadsie', { mood: 'happy' }), 14, 20).draw(tiny('frorge', { mood: 'happy' }), 22, 20);
    s.draw(part().poly([[9, 28], [12, 29], [31, 29], [34, 28], [30, 35], [13, 35]], 'C').outline().edge('C', 'B', 'br', { against: 'K' }).rect(12, 28, 31, 28, 'N').draw(love(19, 30, 5, { line: false, hi: null })));
    return s;
  }],

  ['waiting up with cocoa', () => {
    const s = scene(S, S, 'D');
    for (let y = 2; y < 37; y += 5) for (let x = (y % 2) * 3; x < 44; x += 6) s.px('G', [x, y], [x, y + 1]);
    s.band(37, 43, 'N');
    s.rect(0, 37, 43, 37, 'K');
    // night outside
    s.draw(part().rect(3, 1, 17, 10, 'V').outline('W').outline().rect(10, 1, 10, 10, 'W').circ(14, 5, 2.3, 'Y').px('W', [5, 3], [8, 7], [6, 9]));
    // the fire
    const hearth = part().rect(28, 19, 43, 39, 'S').rect(26, 15, 43, 17, 'W').outline().rect(26, 18, 43, 18, 'K').rrect(31, 23, 40, 39, 3, 'K').rect(31, 30, 40, 39, 'K');
    hearth.edge('W', 'S', 'b', { against: 'K' }).px('K', [28, 23], [29, 23], [30, 23], [28, 28], [29, 28], [28, 33], [29, 33], [42, 25], [43, 25], [42, 30], [43, 30], [42, 35], [43, 35], [33, 20], [33, 21], [38, 20], [38, 21]);
    hearth.poly([[32, 37], [32, 31], [34, 33], [36, 25], [38, 32], [39, 30], [39, 37]], 'R').poly([[33, 37], [34, 34], [36, 29], [38, 34], [38, 37]], 'O').poly([[35, 37], [36, 33], [37, 37]], 'Y').rect(32, 38, 39, 39, 'N').px('A', [33, 38], [37, 39], [36, 38]);
    s.draw(hearth);
    // the clock
    s.draw(part().circ(35, 7, 5.2, 'W').outline('O').outline().rect(35, 3, 35, 7, 'K').px('K', [34, 6], [33, 5]).px('S', [35, 2], [39, 7], [31, 7], [35, 11]));
    // her chair
    s.draw(part().rrect(2, 13, 20, 38, 5, 'O').outline().edge('O', 'N', 'br', { against: 'K' }));
    s.draw(part().rect(3, 31, 21, 38, 'O').outline());
    stand(s, mid('toadsie', { arms: 'none' }), 11, 37);
    s.draw(limb([[7.5, 34.5], [8.5, 36.5]], PINK, 2));
    for (const x of [-1, 20]) s.draw(part().rrect(x, 27, x + 4, 40, 2, 'O').outline().edge('O', 'N', 'br', { against: 'K' }));
    // her slippers
    for (const x of [6, 12]) s.draw(part().rrect(x, 36, x + 4, 40, 1, 'B').outline().edge('B', 'V', 'br', { against: 'K' }).rect(x + 1, 36, x + 2, 37, 'W'));
    // cocoa
    s.draw(part().rect(21, 23, 25, 28, 'W').outline().edge('W', 'S', 'br', { against: 'K' }).rect(21, 23, 25, 23, 'N').rect(21, 25, 25, 26, 'R'));
    s.px('W', [22, 20], [22, 19], [23, 18], [23, 17], [22, 16], [22, 15], [23, 14], [25, 20], [25, 19], [24, 13], [24, 12]);
    s.draw(limb([[15.5, 35.5], [18.5, 34.5], [21.5, 30.5]], PINK, 2));
    return s;
  }],

  ['cheek to cheek', () => {
    const s = scene(S, S, 'B');
    s.dots('C', 6, 6, { x0: 1, y0: 1 });
    s.draw(part().rect(6, 26, 22, 50, 'M').outline().edge('M', 'R', 'r', { against: 'K' })).draw(limb([[4, 35], [3, 46]], PINK, 3));
    s.draw(big('toadsie', { part: 'head', mood: 'happy' }), -2, 4);
    s.draw(big('frorge', { arms: 'none', mood: 'happy' }), 19, 15);
    s.draw(love(31, 2, 11));
    return s;
  }],

  ['toadsie says mwah', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 24, x - 16) + Math.PI) / (Math.PI * 2)) * 20) % 2 === 0, 'O');
    s.draw(big('toadsie', { arms: 'none', mood: 'kiss' }), -1, 10);
    s.rect(9, 40, 21, 43, 'M');
    // a daisy in her hair
    s.draw(part().poly([[9, 15], [13, 11], [16, 12], [13, 15]], 'G').outline().edge('G', 'D', 'br', { against: 'K' }));
    s.draw(daisy(2, 8));
    // the kiss: up goes her hand, and off it flies
    s.draw(limb([[3, 38], [2, 46]], PINK, 3));
    const hand = part().line(33, 47, 30, 39, 'M', 3).line(30, 39, 24, 33, 'M', 3).ell(22, 32, 3, 1.9, 'M').outline().edge('M', 'R', 'br', { against: 'K' });
    s.draw(hand);
    s.draw(love(29, 26, 5, { hi: null })).draw(love(34, 18, 7, { c: 'P', lo: 'V' })).draw(love(20, 1, 7, { c: 'P', lo: 'V' })).draw(love(31, 2, 11));
    s.draw(love(38, 31, 5, { hi: null }));
    return s;
  }],
];
