// Rae Rabbit, first half: the bedroom, and what she did to it. 36 x 36.
// Every Rae comes from rae-kit.mjs, unaltered. rae.mjs joins this file to rae-b.mjs.
import { scene, layer } from './draw.mjs';
import { big, mid, tiny, stand } from './rae-kit.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Fills where test(u, v) holds, u and v being the distances from (cx, cy) along axes turned by `deg` degrees.
const turned = (l, cx, cy, deg, test, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => test((x - cx) * co + (y - cy) * si, (y - cy) * co - (x - cx) * si), c);
};

// A plump pillow: bulging sides that dip a little before four pointed corners. hw and hh: middle to edge.
const plump = (hw, hh) => (u, v) => {
  const a = Math.abs(u), b = Math.abs(v), nu = hw - 4, nv = hh - 3.2;
  return a <= (b < nv ? hw - 1.6 * (b / nv) ** 2 : hw - 1.6 + (b - nv) * 0.6) && b <= (a < nu ? hh - 1.9 * (a / nu) ** 2 : hh - 1.9 + (a - nu) * 0.5);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Lamp light: recolours the `from` cells within r of (cx, cy).
const glow = (l, cx, cy, r, from, to) => l.swap(from, to, (x, y) => Math.hypot(x - cx, y - cy) <= r);

// Skirting board and floor: a white board with its line, then `floor` from row y + 3 down.
const skirt = (s, y, floor, board = 'W', low = 'S') => s.band(y, y, 'K').band(y + 1, y + 1, board).band(y + 2, y + 2, low).band(y + 3, S - 1, floor);

// Loose feathers, ready outlined.
const FEATHERS = [
  ['.....KKK', '...KKWWK', '..KWWWSK', '.KWWSWK.', '.KWSWSK.', 'KWSWKK..', 'KSKK....', 'K.......'],
  ['KKK......', 'KWWKKK...', 'KWWWWWKK.', '.KWSSSWWK', '.KSWWWSSK', '..KKKKKKK', '........K'],
  ['..KK.', '.KWWK', 'KWWSK', 'KWSWK', 'KWSSK', '.KSK.', '..K..'],
  ['.KKKKK..', 'KWWWWWK.', 'KWSSSWSK', '.KKWWSKK', '...KKK..'],
];
const feather = (s, i, x, y) => s.rows(x, y, FEATHERS[i]);

export const pictures = [
  ['feather pillow', () => {
    const s = scene(S, S, 'M');
    s.stripes('R', 9, 1, { lean: 0 });
    // the bed it is sitting on
    s.band(28, 28, 'K').band(29, 35, 'P').band(29, 29, 'M');
    s.dots('V', 8, 4, { x0: 3, y0: 32 });
    const body = part(), cx = 17.5, cy = 23, shape = plump(16.4, 9.6);
    turned(body, cx, cy, 0, shape, 'W');
    // thin stripes that swell out with the pillow, stopping short of its corners
    for (const [x, b] of [[-11, -1.6], [-6, -0.9], [-1, 0], [4, 0.7], [9, 1.4]]) for (let v = -9; v <= 9; v++) {
      const u = x + b * (1 - (v / 9) ** 2);
      for (const d of [0, 1]) if (shape(u + d, v)) body.set(Math.round(cx + u + d), Math.round(cy + v), 'B');
    }
    // the top edge has split open, with a ragged lip
    const lip = [15, 16, 17, 16, 18, 17, 18, 16, 17, 16, 17, 15];
    lip.forEach((y, k) => body.rect(19 + k, 0, 19 + k, y, '.'));
    body.outline();
    for (const [a, b] of [['W', 'S'], ['B', 'V']]) body.swap(a, b, (x, y) => y > 30.4 - ((x - 17.5) / 12) ** 4 && x > 4 && x < 32);
    // creases running in from the corners
    body.px('S', [5, 18], [6, 19], [7, 19], [5, 28], [6, 27], [30, 28], [29, 27], [28, 27]);
    // down bulging out of the split
    const fluff = part().circ(21.5, 14, 2.6, 'W').circ(25, 11.5, 3.2, 'W').circ(29, 13.5, 2.6, 'W').rect(20, 14, 30, 19, 'W').outline().edge('W', 'S', 'r', { against: 'K' });
    fluff.arc(25, 12, 2, 2, 20, 120, 'S');
    s.draw(fluff).draw(body);
    feather(s, 0, 27, 0); feather(s, 1, 13, 2); feather(s, 2, 3, 4);
    return s;
  }],

  ['chest of drawers', () => {
    const s = scene(S, S, 'Y');
    s.stripes('O', 6, 1, { lean: 0 });
    s.band(30, 30, 'K').band(31, 32, 'W').band(33, 35, 'N').band(33, 33, 'K');
    const chest = part().rect(5, 5, 30, 32, 'B').rect(4, 4, 31, 5, 'C').rect(6, 33, 9, 34, 'B').rect(26, 33, 29, 34, 'B').outline();
    chest.rect(4, 4, 31, 4, 'W');
    s.draw(chest);
    // each drawer: the dark inside, then the front, which stands out wider than the chest
    const drawer = (x0, x1, y) => {
      s.rect(8, y - 4, 27, y, 'K');
      const d = part().rect(x0, y, x1, y + 3, 'C').outline();
      d.edge('C', 'B', 'br', { against: 'K' });
      for (const x of [x0 + 5, x1 - 6]) d.rect(x, y + 1, x + 1, y + 2, 'Y').set(x + 1, y + 2, 'O');
      return d;
    };
    const cloth = (c, lo, fn) => { const l = part(); fn(l); l.outline(); if (lo) l.edge(c, lo, 'br', { against: 'K' }); s.draw(l); return l; };
    const d1 = drawer(4, 31, 11), d2 = drawer(2, 33, 20), d3 = drawer(4, 31, 28);
    // heaps of clothes behind the fronts, and a few things flopped over them
    cloth('G', '', (l) => l.ell(18.5, 9, 4.5, 3, 'G'));
    cloth('P', 'B', (l) => l.rrect(22, 7, 28, 12, 2, 'P'));
    cloth('R', 'U', (l) => l.rrect(9, 6, 15, 12, 2, 'R'));
    s.draw(d1);
    cloth('W', '', (l) => l.ell(14, 18, 3, 3, 'W'));
    cloth('Y', 'O', (l) => l.ell(9.5, 18.5, 3, 3, 'Y'));
    s.draw(d2);
    cloth('M', 'R', (l) => l.rrect(17, 16, 28, 19, 2, 'M').rect(18, 19, 21, 26, 'M').rect(24, 19, 27, 24, 'M'));
    cloth('R', 'U', (l) => l.ell(25, 27, 4, 3, 'R'));
    cloth('P', 'B', (l) => l.ell(17, 27, 5, 2.6, 'P'));
    s.draw(d3);
    cloth('G', '', (l) => l.rrect(7, 25, 14, 28, 1, 'G').rect(8, 28, 11, 33, 'G'));
    s.px('Y', [8, 31], [9, 31], [10, 31], [11, 31]);
    // the sock that nearly got away
    const sock = part().rect(26, 2, 30, 9, 'W').rect(28, 8, 34, 11, 'W').rect(27, 9, 27, 10, 'W').outline();
    sock.swap('W', 'R', (x, y) => (y < 8 && y % 3 === 0) || (x > 32));
    s.draw(sock);
    return s;
  }],

  ['little black t-shirt', () => {
    const s = scene(S, S, 'C');
    s.stripes('W', 6, 2, { lean: 0 });
    // the wardrobe: a rail at the top, its floor along the bottom
    s.band(31, 31, 'K').band(32, 32, 'A').band(33, 35, 'N').band(3, 3, 'K').band(4, 4, 'W').band(5, 5, 'S').band(6, 6, 'K');
    // its neighbours, half out of the picture
    const left = part().line(0, 9, 3, 11, 'A', 2).outline();
    left.draw(part().poly([[-1, 12], [1, 12], [4, 17], [1, 19], [3, 28], [-1, 28]], 'Y').outline().edge('Y', 'O', 'br', { against: 'K' }));
    const right = part().line(35, 9, 32, 11, 'A', 2).outline();
    right.draw(part().poly([[36, 12], [34, 12], [31, 17], [34, 19], [32, 28], [36, 28]], 'M').outline().edge('M', 'R', 'b', { against: 'K' }));
    s.draw(left).draw(right);
    // hanger
    s.draw(part().line(17, 9, 10, 12, 'A', 2).line(18, 9, 25, 12, 'A', 2).rect(12, 13, 23, 14, 'N').outline());
    s.rows(15, 1, ['.KKK.', 'K...K', '....K', '....K', '....K', '...K.', '..K..', '..K..']);
    // the shirt: drawn in navy, given a rim of light, then blacked in
    const shirt = part().poly([[13, 12], [10, 12], [6, 18], [9, 21], [11, 19], [11, 28], [17.5, 28], [17.5, 12]], 'V').mirror(17.5);
    s.rect(14, 12, 21, 13, 'N');
    shirt.ell(17.5, 11.5, 3.2, 2.6, '.').outline();
    shirt.edge('V', 'S', 'tl', { against: 'K' });
    shirt.swap('V', 'K', (x, y) => shirt.get(x + 1, y) !== 'K' && shirt.get(x, y + 1) !== 'K');
    shirt.rect(16, 15, 19, 24, 'R').rect(13, 18, 22, 21, 'R');
    s.draw(shirt);
    return s;
  }],

  ['bedside table', () => {
    const s = scene(S, S, 'U');
    for (const [x, y] of [[3, 2], [24, 3], [32, 6], [28, 11], [33, 15], [22, 9], [1, 13]]) s.twinkle(x, y, 'P');
    glow(s, 10, 9, 14.5, 'U', 'R'); glow(s, 10, 9, 14.5, 'P', 'R'); glow(s, 10, 9, 10.5, 'R', 'O');
    s.band(31, 31, 'K').band(32, 35, 'B');
    s.dots('C', 6, 2, { x0: 1, y0: 33 });
    // the table
    const t = part().rect(4, 31, 6, 33, 'N').rect(29, 31, 31, 33, 'N').rect(4, 23, 31, 30, 'A').rect(2, 20, 33, 21, 'A').outline();
    t.rect(3, 22, 32, 22, 'K').edge('A', 'N', 'br', { against: 'K' }).rect(2, 20, 32, 20, 'W');
    t.rect(7, 24, 28, 29, 'K').rect(8, 25, 27, 28, 'A').rect(8, 28, 27, 28, 'N').rect(27, 25, 27, 28, 'N');
    s.draw(t).draw(part().rrect(16, 25, 19, 28, 1, 'Y').outline().px('O', [18, 28], [19, 27], [18, 27], [17, 28]).px('W', [17, 25], [16, 26]));
    // the lamp
    const lamp = part().rect(9, 11, 11, 13, 'W').ell(10, 15.5, 3.8, 2.9, 'C').rect(7, 18, 13, 18, 'C').outline();
    lamp.edge('C', 'B', 'br', { against: 'K' }).px('W', [8, 14], [9, 14], [8, 15]);
    const shade = part().poly([[7, 2], [13, 2], [17, 10], [3, 10]], 'Y').outline();
    shade.edge('Y', 'O', 'r', { against: 'K', depth: 2 }).rect(3, 10, 17, 10, 'O').line(8, 3, 6, 8, 'W');
    s.draw(lamp).draw(shade);
    // a glass of water
    const glass = part().rect(17, 12, 21, 18, 'W').outline();
    glass.rect(17, 14, 21, 18, 'C').rect(21, 14, 21, 18, 'B').rect(17, 14, 20, 14, 'W').px('W', [18, 16], [18, 17]);
    s.draw(glass);
    // two books
    const book = (x0, x1, y, c, lo) => part().rect(x0, y, x1, y + 2, c).outline().rect(x0 + 1, y + 1, x1, y + 1, 'W').rect(x0 + 1, y + 2, x1, y + 2, lo);
    s.draw(book(24, 32, 16, 'G', 'G')).draw(book(25, 31, 12, 'P', 'P'));
    return s;
  }],

  ['toy piano', () => {
    const s = scene(S, S, 'C');
    s.dots('W', 8, 8, { x0: 1, y0: 3 });
    s.band(27, 27, 'K').band(28, 28, 'W').band(29, 35, 'P');
    s.dots('V', 6, 3, { x0: 1, y0: 31 });
    const body = part().rect(3, 9, 32, 10, 'R').rect(4, 11, 31, 18, 'R').rect(2, 18, 33, 27, 'R').rect(4, 28, 8, 32, 'R').rect(27, 28, 31, 32, 'R').outline();
    body.edge('R', 'U', 'br', { against: 'K' }).rect(4, 11, 31, 11, 'U').rect(3, 9, 31, 9, 'M').rect(4, 32, 8, 33, 'Y').rect(27, 32, 31, 33, 'Y').rect(7, 32, 8, 33, 'O').rect(30, 32, 31, 33, 'O');
    // the keyboard
    body.rect(3, 17, 32, 24, 'K');
    for (let i = 0; i < 7; i++) if (i !== 4) body.rect(4 + i * 4, 18, 6 + i * 4, 23, 'W').rect(4 + i * 4, 23, 6 + i * 4, 23, 'S');
    for (const i of [0, 1, 3, 5]) body.rect(6 + i * 4, 17, 8 + i * 4, 20, 'K');
    // a star on the front
    s.draw(body).draw(part().star(9.5, 14, 3, 'Y').px('O', [11, 16], [8, 16], [12, 13]));
    // the key that has had enough, on its spring
    s.stroke([[21, 23], [20, 22], [21, 21], [22, 20], [21, 19], [20, 18], [21, 17], [22, 16], [21, 15], [20, 14], [21, 13], [22, 12], [21, 11], [22, 10]], 'S');
    s.draw(part().poly([[19, 2], [22, 1], [24, 7], [21, 8]], 'W').outline().edge('W', 'S', 'br', { against: 'K' }));
    // and the noise it makes
    s.rows(5, 1, ['..VVVV', '..V..V', '..V..V', 'VVVVVV', 'VV.VV.']).rows(28, 1, ['..VV', '..V.V', '..V..', 'VVV..', 'VVV..']);
    return s;
  }],

  ['rae shouting', () => {
    const s = scene(S, S, 'O'), cx = 17.5, cy = 18;
    // the shock of it
    s.where((x, y) => (((Math.atan2(y - cy, x - cx) / (2 * Math.PI)) * 14 + 14.25) % 1) < 0.5, 'Y');
    const rae = big({ mood: 'angry', part: 'bust' });
    return s.draw(rae, 17 - rae.cx, S - rae.h);
  }],

  ['pillow fight', () => {
    const s = scene(S, S, 'G');
    s.dots('Y', 8, 6, { x0: 2, y0: 2 });
    s.band(29, 29, 'K').band(30, 35, 'B').rect(0, 30, 35, 30, 'C');
    // the pillow, on its way round
    const cx = 23.5, cy = 9.5, shape = plump(10.8, 7.4), body = part();
    turned(body, cx, cy, -38, shape, 'W');
    turned(body, cx, cy, -38, (u, v) => shape(u, v) && Math.abs(u) < 9.6 && ((Math.round(u) + 41) % 5) < 2, 'M');
    body.outline().edge('W', 'S', 'br', { against: 'K' }).edge('M', 'R', 'br', { against: 'K' });
    s.arc(15, 16, 14, 14, 188, 262, 'W').arc(15, 16, 11, 11, 196, 250, 'W');
    s.draw(body);
    stand(s, mid({ mood: 'angry', arms: 'none' }), 11, 33);
    const arm = (x0, y0, x1, y1) => { const l = part(); capsule(l, x0, y0, x1, y1, 1, 'A'); l.dab(x1, y1, 'A', 2.6).outline(); return l; };
    s.draw(arm(15, 27, 20.5, 21)).draw(arm(7, 27, 3, 23.5)).px('K', [14, 28], [15, 28], [8, 28], [7, 28]);
    feather(s, 1, 1, 1); feather(s, 2, 25, 21); feather(s, 3, 27, 28); feather(s, 0, 17, 27);
    return s;
  }],

  ['monster under the bed', () => {
    const s = scene(S, S, 'G');
    s.stripes('Y', 6, 1, { lean: 0 });
    s.band(31, 31, 'K').band(32, 35, 'A').rect(0, 34, 35, 34, 'N').px('N', [8, 32], [8, 33], [26, 32], [26, 33], [16, 35], [32, 35]);
    // the bed: head board, blanket, frame, and the dark underneath
    const bed = part().rect(1, 4, 3, 32, 'N').rect(32, 9, 34, 32, 'N').rect(3, 11, 32, 14, 'C').outline();
    bed.rect(1, 4, 1, 32, 'A').rect(32, 9, 32, 32, 'A').rect(4, 15, 31, 31, 'V').rect(4, 15, 31, 15, 'K');
    bed.rect(4, 14, 31, 14, 'B').rect(4, 11, 31, 11, 'W');
    for (let x = 6; x < 32; x += 5) bed.px('W', [x, 13], [x + 1, 13]);
    s.draw(bed);
    // the poor monster, all fur
    const m = part().poly([[14, 16], [9, 16], [10, 19], [6, 19], [8, 22], [5, 23], [7, 26], [5, 28], [7, 32], [17.5, 32], [17.5, 16]], 'P').mirror(17.5).outline();
    m.rect(0, 0, 35, 15, '.').rect(0, 32, 35, 35, '.').px('V', [17, 17], [18, 18], [16, 18], [8, 27], [9, 28], [27, 27], [26, 28]);
    // eyes as big as plates, looking up
    for (const x of [12.5, 22.5]) m.circ(x, 21.5, 3.9, 'K').circ(x, 21.5, 3, 'W').rect(x - 0.5, 20, x + 0.5, 21, 'K');
    // a wobbly mouth with two harmless teeth
    m.rows(13, 27, ['.KK..KK..K', 'K.WKKWWKK.', '..W..W....']);
    s.draw(m);
    // paws holding on to the floor
    for (const x of [6, 24]) {
      const paw = part().rrect(x, 29, x + 5, 32, 1, 'P').outline();
      paw.rect(x, 32, x + 5, 32, 'W').px('K', [x + 1, 32], [x + 4, 32], [x + 1, 31], [x + 4, 31]).px('M', [x + 2, 29], [x + 1, 29]);
      s.draw(paw);
    }
    // shaking
    s.px('C', [5, 19], [4, 20], [5, 21], [30, 19], [31, 20], [30, 21]);
    return stand(s, tiny({ mood: 'calm' }), 18, 11);
  }],

  ['bandaged teddy', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 8, 8, { x0: 1, y0: 2 });
    skirt(s, 26, 'C');
    s.dots('B', 6, 2, { x0: 1, y0: 31 });
    const t = part();
    for (const x of [8.5, 26.5]) t.draw(part().circ(x, 5.5, 3.6, 'O').outline().circ(x, 6, 1.8, 'A').edge('O', 'N', 'br', { against: 'K' }));
    t.draw(part().ell(17.5, 25, 9, 8, 'O').outline().ell(17.5, 26, 5.5, 5, 'A').edge('O', 'N', 'br', { against: 'K' }));
    for (const x of [8.5, 26.5]) t.draw(part().circ(x, 30, 4, 'O').outline().edge('O', 'N', 'br', { against: 'K' }).circ(x, 30.5, 2, 'A'));
    // one good arm; the other in a sling
    const good = capsule(part(), 10, 21, 6.5, 24.5, 1.9, 'O').outline().edge('O', 'N', 'br', { against: 'K' });
    const sling = part().poly([[12, 20], [15, 20], [28, 22], [27, 27], [17, 28]], 'W').outline().edge('W', 'S', 'b', { against: 'K' }).line(15, 22, 25, 25, 'S');
    const paw = part().circ(13.5, 25.5, 2.4, 'O').outline().edge('O', 'N', 'b', { against: 'K' }).px('K', [12, 25], [12, 26]);
    t.draw(good).draw(sling).draw(paw);
    const head = part().ell(17.5, 11.5, 10.6, 9, 'O').outline().edge('O', 'N', 'br', { against: 'K' });
    // muzzle and a brave little smile
    head.ell(17.5, 15.5, 4.6, 3.6, 'A').rect(16, 13, 19, 13, 'K').rect(17, 14, 18, 15, 'K').px('K', [14, 16], [15, 17], [16, 17], [17, 16], [18, 16], [19, 17], [20, 17], [21, 16]);
    for (const x of [11, 23]) head.rect(x, 11, x + 1, 13, 'K').set(x, 11, 'W');
    // the bandage: a band over one brow, tied at the side
    const inside = (x, y) => ((x - 17.5) / 10.6) ** 2 + ((y - 11.5) / 9) ** 2 <= 1, low = (x) => 10.6 - (x - 7) * 0.24;
    head.where((x, y) => inside(x, y) && y <= low(x) + 1 && y >= low(x) - 4.8, 'K').where((x, y) => inside(x, y) && y <= low(x) && y >= low(x) - 3.8, 'W');
    head.swap('W', 'S', (x, y) => y < 11 && Math.abs(y - low(x) + 1.9) < 0.5 && x % 6 < 4);
    t.draw(head).draw(part().poly([[27, 6], [32, 4], [31, 8]], 'W').poly([[27, 7], [31, 11], [28, 12]], 'W').outline().px('S', [30, 7], [29, 11], [28, 10]));
    // plasters
    const plaster = (x, y) => t.rows(x, y, ['MMWWMM', 'MMWWMM']);
    plaster(5, 30); t.rows(8, 14, ['MM..', 'MWW.', '.WWM', '..MM']);
    return s.draw(t);
  }],

  ['toy fire engine', () => {
    const s = scene(S, S, 'B');
    for (const [x, y] of [[3, 3], [15, 3], [9, 1], [1, 13]]) s.twinkle(x, y, 'C');
    skirt(s, 26, 'G');
    s.dots('D', 6, 2, { x0: 1, y0: 31 });
    // the ladder, half way up
    const lad = part().line(12, 14, 35, 7, 'Y', 1.6).line(12, 8, 35, 1, 'Y', 1.6);
    for (let x = 14; x < 36; x += 5) lad.rect(x, 9 - Math.round((x - 12) * 0.3), x + 1, 14 - Math.round((x - 12) * 0.3), 'Y');
    s.draw(lad.outline().edge('Y', 'O', 'b', { against: 'K' }));
    const e = part().rrect(3, 11, 13, 27, 2, 'R').rect(13, 15, 33, 27, 'R').outline();
    e.edge('R', 'U', 'br', { against: 'K' });
    // siren, cab window, door
    s.draw(part().rrect(6, 7, 10, 10, 1, 'C').outline().px('W', [6, 8], [7, 7], [7, 8]).px('Y', [3, 6], [4, 7], [12, 7], [13, 6], [8, 4], [8, 3]));
    e.rect(4, 13, 12, 18, 'K').rect(5, 14, 11, 17, 'C').px('W', [6, 16], [7, 15], [8, 14], [6, 17], [7, 16], [8, 15], [9, 14]).rect(14, 12, 14, 26, 'K');
    // white stripe, lockers, hose reel
    e.rect(3, 20, 13, 21, 'W').rect(15, 20, 32, 21, 'W').rect(33, 20, 33, 21, 'S').rect(26, 16, 26, 19, 'U').rect(28, 17, 31, 18, 'S');
    s.draw(e);
    s.draw(part().circ(20.5, 18.5, 3.4, 'Y').outline().circ(20.5, 18.5, 1.6, 'O').edge('Y', 'O', 'br', { against: 'K' }));
    s.draw(part().rect(1, 23, 4, 25, 'S').rect(32, 24, 34, 26, 'S').outline().rect(1, 23, 4, 23, 'W')).px('Y', [3, 18], [3, 19]);
    for (const x of [9.5, 26.5]) s.draw(part().circ(x, 28.5, 4.9, 'K').circ(x, 28.5, 2.6, 'S').rect(x - 0.5, 28, x + 0.5, 29, 'W').px('W', [x - 1.5, 27]));
    return s;
  }],

  ['overflowing laundry basket', () => {
    const s = scene(S, S, 'C');
    for (const y of [5, 12, 19]) s.band(y, y, 'W');
    for (const x of [2, 11, 20, 29]) s.rect(x, 0, x, 26, 'W');
    s.band(27, 27, 'K').band(28, 35, 'G').rect(0, 28, 35, 28, 'D');
    // her ears, one of them flopping over
    const left = part();
    capsule(left, 13, 14, 10.5, 3.5, 2.7, 'A').outline().edge('A', 'N', 'br', { against: 'K' });
    capsule(left, 12.3, 12, 10.5, 4, 1, 'M');
    const right = part();
    capsule(right, 21.5, 14, 22.5, 4, 2.7, 'A').outline().edge('A', 'N', 'br', { against: 'K' });
    capsule(right, 21.5, 12, 22, 7, 1, 'M');
    const tip = part();
    capsule(tip, 24, 3.2, 28.5, 7.5, 2.5, 'A').outline().edge('A', 'N', 'br', { against: 'K' });
    s.draw(left).draw(right).draw(tip);
    // the washing, piled up
    const cloth = (c, lo, fn) => { const l = part(); fn(l); l.outline(); if (lo) l.edge(c, lo, 'br', { against: 'K' }); s.draw(l); return l; };
    cloth('P', '', (l) => l.ell(17, 14.5, 6.5, 4, 'P'));
    cloth('Y', 'O', (l) => l.ell(8.5, 17, 5, 4.6, 'Y'));
    cloth('O', '', (l) => l.ell(28.5, 18, 3.6, 4, 'O'));
    cloth('R', '', (l) => l.ell(23, 17, 5, 4.8, 'R'));
    s.px('W', [21, 14], [24, 15], [20, 17], [23, 18], [26, 17]);
    // the basket
    const b = part().poly([[5, 22], [30, 22], [28, 33], [7, 33]], 'A').outline();
    b.where((x, y) => b.get(x, y) === 'A' && y > 22 && (Math.floor(x / 3) + Math.floor((y - 23) / 2)) % 2 === 0, 'N');
    s.draw(b).draw(part().rrect(3, 20, 32, 22, 1, 'A').outline().rect(4, 22, 32, 22, 'N'));
    // hanging over the edge: spotty pants and a stripy sock
    s.rows(8, 16, ['.KKKKKKKKK.', 'KRRRRRRRRRK', 'KWWWWWWWWWK', 'KWRWWWRWWWK', 'KWWWWWWWWRK', 'KWWWRWWWWWK', '.KWWWWWWWK.', '..KWWRWWK..', '...KWWWK...', '....KKK....']);
    const sock = part().rect(24, 18, 27, 26, 'Y').rect(25, 25, 30, 28, 'Y').outline().swap('Y', 'P', (x, y) => (y % 4 < 2 && y < 26) || x > 28);
    s.draw(sock);
    return s;
  }],

  ['rae rolled in the duvet', () => {
    const s = scene(S, S, 'Y');
    s.stripes('O', 6, 1, { lean: 0 });
    s.band(27, 27, 'K').band(28, 35, 'R').rect(0, 28, 35, 28, 'M');
    // the roll, end on: round and round, white lining inside, its loose end trailing off along the bed
    const cx = 17.5, cy = 18, R = 17, roll = part();
    const depth = (x, y) => R - Math.hypot(x - cx, y - cy);
    roll.rect(18, 31, 35, 34, 'B').circ(cx, cy, R, 'B').outline();
    roll.rect(24, 31, 35, 31, 'W');
    roll.where((x, y) => depth(x, y) >= 0 && Math.floor(depth(x, y)) % 5 === 4, 'K');
    roll.where((x, y) => depth(x, y) >= 0 && Math.floor(depth(x, y)) % 5 === 3, 'W');
    // spots all the way round
    for (const [d, n, o] of [[2, 22, 0], [7, 14, 0.5]]) for (let i = 0; i < n; i++) {
      const a = ((i + o) / n) * 2 * Math.PI, x = Math.round(cx + Math.cos(a) * (R - d)), y = Math.round(cy + Math.sin(a) * (R - d));
      roll.swap('B', 'C', (px, py) => (px === x || px === x + 1) && py === y);
    }
    roll.edge('B', 'V', 'br', { against: 'K' });
    s.draw(roll);
    const rae = big({ mood: 'smug', part: 'head' });
    return s.draw(rae, 17 - rae.cx, 3);
  }],

  ['moon through the curtains', () => {
    const s = scene(S, S, 'M');
    s.stripes('R', 6, 1, { lean: 0 });
    s.band(32, 32, 'K').band(33, 34, 'W').band(35, 35, 'S');
    // the night outside, with a big moon
    s.rect(4, 2, 31, 27, 'K').rect(5, 3, 30, 26, 'A').rect(7, 4, 28, 24, 'V');
    const mx = 18, my = 10.5, r = 6.4;
    glow(s, mx, my, 8.6, 'V', 'B');
    s.circ(mx, my, r, 'W').swap('W', 'S', (x, y) => Math.hypot(x - mx, y - my) <= r && Math.hypot(x - mx + 1.3, y - my + 1.3) > r + 0.2);
    s.rect(14, 7, 15, 8, 'S').rect(20, 11, 21, 12, 'S').rect(14, 13, 15, 13, 'S').px('S', [21, 7], [20, 15]);
    for (const [x, y] of [[23, 21], [26, 15], [9, 13]]) s.twinkle(x, y, 'Y');
    s.px('Y', [10, 6], [26, 6], [20, 22], [27, 20], [15, 20]);
    // the frame and its bars
    s.rect(17, 4, 17, 24, 'A').rect(18, 4, 18, 24, 'N').rect(7, 18, 28, 18, 'A').rect(7, 19, 28, 19, 'N').rect(17, 18, 17, 19, 'A');
    s.draw(part().rect(4, 25, 31, 27, 'A').outline().rect(4, 27, 31, 27, 'N'));
    // plant
    const leaves = part();
    for (const [x, y, deg, h] of [[8.5, 18.5, -40, 3], [14.5, 18.5, 40, 3], [11.5, 17.5, 0, 3.4]]) leaves.draw(turned(part(), x, y, deg, (u, v) => (u / 1.7) ** 2 + (v / h) ** 2 <= 1, 'G').outline());
    s.draw(leaves).draw(part().rect(9, 21, 14, 21, 'R').rect(10, 22, 13, 25, 'R').outline().px('W', [10, 21], [11, 21]));
    // curtains, tied back
    const c = part(), inner = (y) => (y < 19 ? 3.6 + 6.2 * ((19 - y) / 16) ** 1.7 : 3.6 + 4 * Math.min(1, (y - 19) / 8) ** 0.8);
    c.where((x, y) => y >= 3 && y <= 30 && x >= 0 && x <= inner(y), 'Y');
    c.outline().edge('Y', 'O', 'r', { against: 'K' });
    // folds, a pattern, and the tie
    c.curve([5, 4], [4, 12], [2, 17], 'O').line(3, 22, 4, 30, 'O');
    for (const [x, y] of [[2, 5], [7, 5], [1, 10], [5, 9], [1, 15], [1, 23], [5, 26], [1, 28]]) c.rect(x, y, x + 1, y + 1, 'R');
    c.rect(0, 18, 4, 20, 'R').rect(0, 17, 4, 17, 'K').rect(0, 21, 4, 21, 'K').rect(5, 18, 5, 20, 'K');
    for (let y = 0; y < S; y++) for (let x = 0; x < 18; x++) c.g[y][35 - x] = c.g[y][x];
    s.draw(c).draw(part().rect(0, 1, 35, 1, 'O').outline());
    return s;
  }],

  ['knocked-over lamp', () => {
    const s = scene(S, S, 'D');
    s.dots('G', 6, 6, { x0: 1, y0: 1 });
    s.band(24, 35, 'N');
    const bx = 15, by = 26;
    glow(s, bx, by, 15, 'D', 'G'); glow(s, bx, by, 13, 'N', 'O');
    s.band(24, 24, 'K');
    // a picture she has already seen to
    const pic = part(), tilt = (x, y) => y - Math.floor((x - 3) / 3);
    pic.where((x, y) => x >= 3 && x <= 14 && tilt(x, y) >= 2 && tilt(x, y) <= 10, 'A').outline();
    pic.where((x, y) => x >= 5 && x <= 12 && tilt(x, y) >= 4 && tilt(x, y) <= 8, 'C').edge('A', 'N', 'b', { against: 'K' });
    pic.rows(6, 6, ['RR.RR', 'RRRRR', '.RRR.', '..R..']);
    s.draw(pic);
    stand(s, mid({ mood: 'shock' }), 28, 28);
    // the lamp, flat on its side
    s.line(32, 30, 35, 33, 'K');
    const lamp = part().rect(29, 25, 31, 33, 'C').ell(23.5, 29, 4.6, 3.8, 'C').outline().edge('C', 'B', 'br', { against: 'K' }).px('W', [21, 27], [22, 26], [23, 26], [29, 25], [29, 26]);
    s.draw(part().rect(17, 28, 19, 30, 'W').outline()).draw(lamp);
    // the shade, knocked crooked: the round opening faces the bulb
    const ax = 7, ay = 23.5, deg = 14, shade = part();
    turned(shade, ax, ay, deg, (u, v) => u >= -5.5 && u <= 5 && Math.abs(v) <= 4.4 + (u + 5.5) * 0.42, 'R');
    turned(shade, ax, ay, deg, (u, v) => u >= -4 && u <= -2.6 && Math.abs(v) <= 5.4, 'M');
    turned(shade, ax, ay, deg, (u, v) => ((u - 5) / 3) ** 2 + (v / 8.8) ** 2 <= 1, 'K');
    turned(shade, ax, ay, deg, (u, v) => ((u - 5) / 2.4) ** 2 + (v / 8.4) ** 2 <= 1, 'Y');
    s.draw(shade.outline());
    s.draw(part().circ(14, 28.8, 2.4, 'Y').outline().px('W', [13, 28], [14, 27], [13, 29]));
    s.px('Y', [17, 24], [18, 23], [19, 22], [15, 33], [16, 34], [19, 26], [20, 25]);
    return s;
  }],

  ['burst cushion', () => {
    const s = scene(S, S, 'C');
    s.dots('W', 6, 6, { x0: 2, y0: 2 });
    s.band(29, 29, 'K').band(30, 35, 'P');
    const cx = 17.5, cy = 21, shape = plump(14.4, 12.4), inner = plump(12.6, 10.6);
    // a tassel at each corner
    const tassel = (x, y, d) => s.draw(part().rect(x, y, x + 2, y + 1, 'Y').rect(x - 1, y + 2 * d, x + 3, y + 2 * d + 1, 'Y').px('O', [x + 1, y + 2 * d], [x + 1, y + 2 * d + 1]).outline());
    tassel(1, 9, 1); tassel(32, 9, 1); tassel(1, 31, 1); tassel(32, 31, 1);
    const c = part();
    turned(c, cx, cy, 0, shape, 'Y');
    turned(c, cx, cy, 0, inner, 'O');
    c.outline().edge('O', 'R', 'br', { against: 'Y' });
    // quilting pulled in towards the middle
    for (const [x, y] of [[7, 28], [28, 28]]) c.line(cx + Math.sign(x - cx) * 3, 25, x, y + 1, 'R');
    // the hole: everything above a ragged tear across the middle comes away
    const tear = [17, 18, 20, 18, 19, 21, 19, 18, 20, 21, 19, 20, 18, 19, 21, 19, 17];
    const front = c.clone();
    front.where((x, y) => x < 9 || x > 25 ? y < 0 : y < tear[x - 9], '.');
    const dark = part().where((x, y) => x >= 9 && x <= 25 && y >= 13 && y <= tear[x - 9] && inner(x - cx, y - cy), 'K');
    s.draw(c).draw(dark);
    // the stuffing, on its way out over the top
    const fluff = part();
    for (const [x, y, r] of [[11.5, 14, 2.8], [14, 9.5, 3.2], [19, 7, 3.6], [23, 10.5, 3], [23.5, 15, 2.8], [18, 14, 5.4]]) fluff.circ(x, y, r, 'W');
    fluff.outline().edge('W', 'S', 'br', { against: 'K' });
    for (const [x, y, r, a, b] of [[14, 10, 2.4, 30, 120], [19.5, 8, 2.6, 30, 130], [15.5, 15, 2.4, 20, 120], [21, 13.5, 2.4, 20, 120]]) fluff.arc(x, y, r, r, a, b, 'S');
    s.draw(fluff);
    // the front of the cover, in front of the stuffing, with the torn edge dark
    for (let x = 9; x <= 25; x++) for (let y = tear[x - 9]; y < 34; y++) if (front.g[y][x] !== null) s.set(x, y, front.g[y][x]);
    for (let x = 9; x <= 25; x++) { s.set(x, tear[x - 9], 'K'); s.set(x, tear[x - 9] + 1, 'Y'); }
    // the button, hanging on by a thread
    s.px('W', [17, 22], [18, 23], [18, 24]);
    s.rows(15, 24, ['..KKKK..', '.KCWWBK.', 'KCWBCBBK', 'KCCCCCBK', 'KCBCBBBK', '.KBBBBK.', '..KKKK..']);
    // tufts in the air
    s.rows(1, 1, ['..KKK..', '.KWWWK.', 'KWWWWSK', '.KSSSK.', '..KKK..']).rows(27, 1, ['..KKK..', '.KWWWK.', 'KWWWWSK', '.KSSSK.', '..KKK..']);
    return s;
  }],
];
