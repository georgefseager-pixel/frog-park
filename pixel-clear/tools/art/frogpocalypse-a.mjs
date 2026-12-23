// Frogpocalypse, part one: the horde on the move. 44 x 44. A joyful stampede of
// little frogs in every colour, who only want to say hello.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- the little frogs -----

// The shadow tone of each frog colour.
const SH = { R: 'U', O: 'R', Y: 'O', G: 'D', B: 'V', P: 'V', M: 'R', W: 'S', C: 'B', D: 'V', A: 'N', S: 'V', V: 'K', U: 'K', N: 'K' };

// Stamps a bitmap whose letters are looked up in `map` (c: body, d: shadow).
const stamp = (l, x, y, rows, map) => {
  rows.forEach((row, dy) => [...row].forEach((ch, dx) => { if (ch !== '.' && ch !== ' ') l.set(x + dx, y + dy, map[ch] ?? ch); }));
  return l;
};

// Limbs are pixels added to a frog before it is outlined. A y of 6 or more means "below the body".
const LIMBS = {
  upL: [[-1, 3], [-2, 2], [-2, 1]], upR: [[9, 3], [10, 2], [10, 1]],
  highL: [[-1, 2], [-2, 1], [-2, 0], [-2, -1]], highR: [[9, 2], [10, 1], [10, 0], [10, -1]],
  outL: [[-1, 3], [-2, 3]], outR: [[9, 3], [10, 3]],
  longL: [[-1, 3], [-2, 3], [-3, 3]], longR: [[9, 3], [10, 3], [11, 3]],
  downL: [[-1, 3], [-1, 4]], downR: [[9, 3], [9, 4]],
  feet: [[1, 6], [2, 6], [6, 6], [7, 6]], footL: [[1, 6], [2, 6]], footR: [[6, 6], [7, 6]],
  kickL: [[0, 6], [-1, 6], [-2, 5]], kickR: [[8, 6], [9, 6], [10, 5]],
  legs: [[2, 6], [2, 7], [1, 7], [6, 6], [6, 7], [7, 7]],
};
const LOOK = { in: [2, 6], out: [1, 7], r: [2, 7], l: [1, 6] };
const BODY = ['.cc...cc.', 'ccccccccc', 'ccccccccc', 'ccccccccd', 'cccccccdd', '.ddddddd.'];

// One little frog, facing us, on its own layer. The top left of its body (not
// of its outline) is at (x, y); the body is 9 wide and 6 tall (7 with tall).
// limbs: names from LIMBS. look: in, out, r, l, shut. eye: the colour of the eye whites.
// mouth: smile, small, open, o, flat, wobble, none. more: extra body pixels, [dx, dy].
const frog = (x, y, c, { limbs = [], look = 'in', mouth = 'smile', d = SH[c], eye = 'W', tall = false, tongue = 'R', more = [] } = {}) => {
  const rows = tall ? [...BODY.slice(0, 3), 'ccccccccd', ...BODY.slice(3)] : BODY, h = rows.length;
  const l = stamp(part(), x, y, rows, { c, d });
  for (const name of limbs) for (const [dx, dy] of LIMBS[name]) l.set(x + dx, y + (dy >= 5 ? dy + h - 6 : dy), c);
  for (const [dx, dy] of more) l.set(x + dx, y + dy, c);
  l.outline();
  l.px(look === 'shut' ? 'K' : eye, [x + 1, y + 1], [x + 2, y + 1], [x + 6, y + 1], [x + 7, y + 1]);
  if (look !== 'shut') l.px('K', [x + LOOK[look][0], y + 1], [x + LOOK[look][1], y + 1]);
  const m = y + h - 3;
  if (mouth === 'smile') l.px('K', [x + 2, m], [x + 6, m], [x + 3, m + 1], [x + 4, m + 1], [x + 5, m + 1]);
  else if (mouth === 'small') l.px('K', [x + 3, m], [x + 5, m], [x + 4, m + 1]);
  else if (mouth === 'open') l.px('K', [x + 3, m], [x + 4, m], [x + 5, m], [x + 3, m + 1], [x + 5, m + 1]).px(tongue, [x + 4, m + 1]);
  else if (mouth === 'o') l.px('K', [x + 4, m], [x + 4, m + 1]);
  else if (mouth === 'flat') l.px('K', [x + 3, m + 1], [x + 4, m + 1], [x + 5, m + 1]);
  else if (mouth === 'wobble') l.px('K', [x + 2, m + 1], [x + 3, m], [x + 4, m + 1], [x + 5, m], [x + 6, m + 1]);
  return l;
};

// A smaller frog for the middle distance: 7 wide and 5 tall before the outline.
const SLIMBS = { upL: [[-1, 2], [-2, 1], [-2, 0]], upR: [[7, 2], [8, 1], [8, 0]], outL: [[-1, 2], [-2, 2]], outR: [[7, 2], [8, 2]], feet: [[1, 5], [5, 5]] };
const small = (x, y, c, { limbs = [], look = 'in', mouth = 'flat', d = SH[c], eye = 'W' } = {}) => {
  const l = stamp(part(), x, y, ['cc...cc', 'ccccccc', 'ccccccc', 'ccccccd', '.ddddd.'], { c, d });
  for (const name of limbs) for (const [dx, dy] of SLIMBS[name]) l.set(x + dx, y + dy, c);
  l.outline();
  const p = { in: [2, 4], out: [1, 5], r: [2, 5], l: [1, 4] }[look];
  l.px(look === 'shut' ? 'K' : eye, [x + 1, y + 1], [x + 2, y + 1], [x + 4, y + 1], [x + 5, y + 1]);
  if (p) l.px('K', [x + p[0], y + 1], [x + p[1], y + 1]);
  if (mouth === 'flat') l.px('K', [x + 2, y + 3], [x + 3, y + 3], [x + 4, y + 3]);
  else if (mouth === 'smile') l.px('K', [x + 1, y + 2], [x + 5, y + 2], [x + 2, y + 3], [x + 3, y + 3], [x + 4, y + 3]);
  else if (mouth === 'o') l.px('K', [x + 3, y + 3]);
  return l;
};

// A very small frog for the far distance: 5 wide and 4 tall before the outline.
const tiny = (x, y, c, { d = SH[c], ink = 'K' } = {}) => stamp(part(), x, y, ['cc.cc', 'ccccc', 'ccccd', '.ddd.'], { c, d }).outline().px(ink, [x + 1, y + 1], [x + 3, y + 1]);

// A frog seen from the side, leaping to the right (flip: to the left). 10 wide and 7 tall before the outline.
const leaper = (x, y, c, { d = SH[c], flip = false } = {}) => {
  const rows = ['.....ccc..', '..ccccccc.', '.ccccccccc', 'cccccccccc', 'cccdddddd.', '.ccd..cd..', 'ccd..cd...'];
  const l = stamp(layer(12, 9), 1, 1, rows, { c, d }).outline().px('W', [7, 2]).px('K', [8, 2], [8, 4], [9, 4], [10, 4]);
  if (flip) l.flipX();
  return part().draw(l, x - 1, y - 1);
};

// Turns a layer upside down about the row `axis` (halves are fine).
const upside = (l, axis) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, Math.round(2 * axis - y), l.g[y][x]);
  return out;
};

// Keeps only the part of a layer inside a box.
const clip = (l, x0, y0, x1, y1) => l.where((x, y) => l.g[y][x] !== null && (x < x0 || x > x1 || y < y0 || y > y1), '.');

// A little music note.
const note = (l, x, y, c = 'K') => l.rows(x, y, ['.KK', '.K.', '.K.', 'KK.', 'KK.'].map((r) => r.replaceAll('K', c)));

// Leans a layer for standing on a slope: each column slides down by (x - xc) * slope pixels.
const slant = (l, xc, slope) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, y + Math.round((x - xc) * slope), l.g[y][x]);
  return out;
};

// A tiny umbrella, 11 wide, its top at row y, with a handle hanging from the middle.
const brolly = (cx, y, c1, c2) => {
  const l = part().ell(cx, y + 5, 5.4, 5.2, c1);
  l.where((x, yy) => l.get(x, yy) !== null && yy > y + 4, '.');
  l.where((x, yy) => l.get(x, yy) !== null && (Math.abs(x - cx) <= 1 || Math.abs(x - cx) >= 4), c2);
  l.px('.', [cx - 3, y + 4], [cx + 3, y + 4]).outline();
  return l.px('K', [cx, y - 2]).rect(cx, y + 5, cx, y + 9, 'K');
};
const brollyS = (cx, y, c1) => {
  const l = part().ell(cx, y + 3, 3.4, 3.2, c1);
  l.where((x, yy) => l.get(x, yy) !== null && yy > y + 2, '.').outline();
  return l.rect(cx, y + 3, cx, y + 6, 'K');
};

export const pictures = [
  ['conga line', () => {
    const s = scene(S, S, 'C');
    s.circ(37.5, 5.5, 4.6, 'Y').px('W', [35, 3], [36, 3], [35, 4]);
    s.cloud(7, 9, 11, 'W');
    const cx = 22, cy = 54, r = 34;
    const hill = part().circ(cx, cy, r, 'G');
    hill.where((x, y) => hill.get(x, y) === 'G' && Math.hypot(x - (cx - 6), y - (cy - 3)) > r - 1, 'D');
    hill.outline();
    for (const [x, y] of [[11, 30], [22, 26], [32, 31], [16, 37], [27, 36], [37, 40], [5, 39], [21, 41]]) hill.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    for (const [x, y] of [[16, 29], [27, 29], [8, 35], [21, 33], [33, 37], [12, 42], [30, 42]]) hill.px('D', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.draw(hill);
    note(s, 18, 3); note(s, 27, 2); note(s, 23, 6);
    // the line dances over the top, each frog holding on to the one in front
    s.draw(slant(frog(33, 15, 'R', { tall: true, limbs: ['upL', 'upR', 'feet'], mouth: 'open', tongue: 'M', look: 'r' }), 37, 0.45));
    s.draw(frog(23, 12, 'O', { tall: true, limbs: ['outR', 'feet'], look: 'r' }));
    s.draw(frog(13, 12, 'Y', { tall: true, limbs: ['outR', 'feet'], look: 'r', mouth: 'open' }));
    s.draw(slant(frog(3, 15, 'M', { tall: true, limbs: ['upR', 'feet'], look: 'r' }), 7, -0.45));
    s.draw(slant(frog(-5, 21, 'B', { tall: true, limbs: ['upR', 'feet'], look: 'r', mouth: 'open' }), -1, -0.6));
    return s;
  }],

  ['garden fence', () => {
    const s = scene(S, S, 'C');
    s.cloud(37, 6, 10, 'W');
    const hedge = part().rect(0, 15, 43, 40, 'D');
    for (const x of [2, 11, 21, 31, 41]) hedge.circ(x, 14, 5.4, 'D');
    hedge.outline();
    for (let y = 12, k = 0; y < 38; y += 4, k++) for (let x = k % 2 ? 1 : 4; x < S; x += 6) if (hedge.get(x, y) === 'D' && hedge.get(x + 1, y + 1) === 'D') hedge.px('G', [x, y], [x + 1, y], [x, y + 1]);
    s.draw(hedge);
    s.band(40, 43, 'G');
    // more are on their way over from behind
    s.draw(frog(7, 8, 'P', { look: 'r' })).draw(frog(27, 8, 'B', { look: 'l' }));
    const rail = part().rect(0, 20, 43, 21, 'W').rect(0, 32, 43, 33, 'W').outline();
    rail.rect(0, 21, 43, 21, 'S').rect(0, 33, 43, 33, 'S');
    const pk = part();
    for (const x0 of [2, 9, 16, 23, 30, 37]) pk.rect(x0, 14, x0 + 3, 41, 'W').px('W', [x0 + 1, 13], [x0 + 2, 13]);
    pk.outline().edge('W', 'S', 'r');
    for (const x0 of [2, 9, 16, 23, 30, 37]) pk.px('S', [x0 + 1, 20], [x0 + 1, 32]);
    s.draw(rail).draw(pk);
    s.draw(frog(17, 1, 'O', { limbs: ['upL', 'upR', 'feet'], mouth: 'open' }));
    s.draw(frog(17, 9, 'Y', { limbs: ['downL', 'downR'], look: 'shut' }));
    s.draw(upside(frog(8, 19, 'R', { limbs: ['upL', 'upR'], mouth: 'open', tongue: 'M' }), 21.5));
    s.draw(frog(24, 22, 'M', { limbs: ['upL', 'upR', 'feet'], mouth: 'o' }));
    s.draw(frog(0, 33, 'B')).draw(frog(18, 32, 'P', { look: 'out' })).draw(frog(35, 33, 'O', { look: 'l' }));
    s.draw(frog(9, 35, 'Y', { mouth: 'open' })).draw(frog(27, 35, 'R', { look: 'shut' }));
    for (const x of [2, 13, 24, 34, 41]) s.px('D', [x, 43], [x + 1, 42], [x + 2, 43]);
    return s;
  }],

  ['frog pyramid', () => {
    const s = scene(S, S, 'P').dots('V', 8, 8, { x0: 3, y0: 3, y1: 38 });
    s.band(40, 43, 'Y').band(40, 40, 'O');
    for (let x = 5; x < S; x += 11) s.rect(x, 41, x, 43, 'O');
    s.twinkle(5, 8, 'W').twinkle(38, 11, 'W').px('W', [10, 17], [33, 4], [36, 23], [4, 25], [9, 2]);
    const all = [
      [2, 34, 'R', { mouth: 'wobble', limbs: ['feet', 'downL'] }], [12, 34, 'Y', { mouth: 'flat', look: 'out', limbs: ['feet'] }],
      [22, 34, 'B', { mouth: 'wobble', look: 'shut', limbs: ['feet'] }], [32, 34, 'M', { limbs: ['feet', 'downR'] }],
      [7, 26, 'G', { limbs: ['feet', 'upL'] }], [17, 26, 'W', { mouth: 'open', limbs: ['feet'] }], [27, 26, 'O', { limbs: ['feet', 'upR'], look: 'r' }],
      [12, 18, 'B', { limbs: ['feet', 'upL'], look: 'l' }], [22, 18, 'R', { limbs: ['feet', 'upR'], mouth: 'open', tongue: 'M' }],
      [17, 10, 'G', { limbs: ['feet', 'highL', 'highR'], mouth: 'open' }],
    ];
    for (const [x, y, c, o] of all) s.draw(frog(x, y, c, o));
    const star = part().star(21, 5, 3.9, 'Y').outline();
    star.px('W', [20, 4], [21, 3]).px('O', [22, 6], [23, 5]);
    return s.draw(star);
  }],

  ['rowing boat', () => {
    const s = scene(S, S, 'M');
    s.circ(6.5, 6.5, 4.6, 'Y').px('W', [4, 4], [5, 4], [4, 5]);
    s.cloud(36, 9, 11, 'W');
    s.band(33, 43, 'B');
    const heap = [
      [17, 3, 'P', { limbs: ['upL', 'upR'], mouth: 'open' }],
      [11, 9, 'O', { look: 'l' }], [22, 8, 'Y', { look: 'r' }],
      [7, 15, 'B', { look: 'out' }], [17, 14, 'G', { mouth: 'open' }], [27, 15, 'R', { look: 'r' }],
      [3, 21, 'R', { look: 'l' }], [12, 21, 'Y', { look: 'shut' }], [30, 21, 'O', { mouth: 'open' }],
    ];
    for (const [x, y, c, o] of heap) s.draw(frog(x, y, c, o));
    s.draw(tiny(38, 34, 'G'));
    const hull = part().poly([[1, 25], [6, 27], [37, 27], [42, 24], [40, 31], [36, 35], [30, 37], [13, 37], [7, 35], [3, 31]], 'N');
    hull.edge('N', 'A', 't', { depth: 2 }).outline();
    hull.line(6, 32, 37, 32, 'K').px('A', [6, 30], [7, 30], [8, 30], [10, 30]);
    s.draw(hull);
    // one leans over the side
    s.draw(frog(21, 22, 'P', { limbs: ['downL', 'downR'] }));
    s.band(36, 43, 'B');
    for (const [x, w] of [[2, 4], [9, 6], [19, 5], [28, 5], [38, 4]]) s.rect(x, 36, x + w, 36, 'W');
    for (const [x, y, w] of [[0, 39, 5], [12, 40, 7], [25, 39, 5], [37, 41, 6], [5, 42, 5], [20, 42, 4]]) s.rect(x, y, x + w, y, 'V');
    const oar = part().line(26, 26, 33, 37, 'A').ell(34.5, 39.5, 1.6, 2.6, 'A').outline();
    return s.draw(oar);
  }],

  ['bathtub', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y < 38 && (x % 7 === 3 || y % 7 === 2), 'W');
    s.checker(38, 43, 3, 'B', 'V');
    const shower = part().rect(36, 0, 37, 3, 'S').poly([[32, 7], [41, 7], [38, 4], [35, 4]], 'S').outline();
    shower.shade('S', 'V');
    s.draw(shower);
    for (const [x, y] of [[33, 10], [36, 11], [39, 10], [34, 14], [38, 14], [40, 17]]) s.px('B', [x, y], [x, y + 1]);
    const heap = [
      [20, 2, 'M', { limbs: ['upL', 'upR'], mouth: 'open' }],
      [7, 8, 'O', { look: 'l' }], [17, 8, 'B'], [27, 8, 'Y', { look: 'shut' }],
      [3, 14, 'R', { look: 'r' }], [12, 14, 'G', { mouth: 'open' }], [21, 14, 'M', { look: 'out' }], [30, 14, 'P', { look: 'l' }],
    ];
    for (const [x, y, c, o] of heap) s.draw(frog(x, y, c, o));
    const feet = part().rect(6, 37, 9, 40, 'Y').rect(34, 37, 37, 40, 'Y').outline();
    feet.shade('Y', 'O');
    const tub = part().rrect(4, 24, 39, 36, 5, 'W').rrect(2, 22, 41, 24, 1, 'W').outline();
    tub.shade('W', 'S', { depth: 2 }).rect(5, 25, 38, 25, 'S').px('W', [7, 27], [8, 27], [7, 28], [7, 29]);
    s.draw(feet).draw(tub);
    // foam along the rim, and a dollop running down the side
    const foam = part().rect(4, 21, 39, 23, 'W');
    for (let k = 0; k < 9; k++) foam.circ(4.5 + k * 4.4, 21 - (k % 2), 2.5 + (k % 3) * 0.3, 'W');
    foam.ell(15, 26, 2.6, 3.4, 'W').circ(34, 25, 1.8, 'W');
    foam.outline().edge('W', 'S', 'b', { against: 'K' });
    s.draw(foam);
    const bub = part().circ(3.5, 9.5, 1.6, 'W').circ(41, 20, 1.2, 'W').circ(30.5, 3.5, 1.2, 'W').circ(2, 32, 1.2, 'W').outline();
    s.draw(bub);
    const duck = part().rows(9, 2, ['...YY.', '...YKO', 'Y.YYY.', 'YYYYY.', '.YYYY.']).outline();
    duck.px('K', [13, 3]).px('O', [10, 6], [11, 6], [12, 6]);
    return s.draw(duck);
  }],

  ['house of frogs', () => {
    const s = scene(S, S, 'C');
    s.circ(5.5, 4.5, 3.6, 'Y').cloud(40, 5, 8, 'W');
    s.band(41, 43, 'G');
    const wall = part().rect(2, 15, 41, 40, 'A').outline();
    for (const [x, y] of [[15, 19], [27, 21], [14, 31], [27, 37], [5, 37], [36, 26], [20, 26]]) wall.px('O', [x, y], [x + 1, y]);
    s.draw(wall);
    const chim = part().rect(31, 8, 35, 13, 'A').rect(30, 6, 36, 7, 'O').outline();
    s.draw(chim).draw(tiny(31, 1, 'G'));
    const roof = part().poly([[0, 14], [43, 14], [22, 4], [21, 4]], 'R');
    roof.where((x, y) => roof.get(x, y) === 'R' && y % 3 === 0 && (x + (y % 6 ? 2 : 0)) % 4 === 0, 'U');
    roof.edge('R', 'U', 'b').outline();
    s.draw(roof);
    const attic = part().circ(21.5, 10, 2.9, 'V').outline('W').outline();
    const peek = tiny(19, 8, 'O');
    s.draw(attic).draw(peek.where((x, y) => peek.get(x, y) !== null && Math.hypot(x - 21.5, y - 10) > 3.2, '.'));
    const win = (x0, y0, c, arm, o = {}) => {
      const w = part().rect(x0 + 1, y0 + 1, x0 + 9, y0 + 6, 'V').rect(x0, y0 + 7, x0 + 10, y0 + 7, 'W').outline();
      const f = small(x0 + 2, y0 + 2, c, { limbs: [arm], ...o });
      s.draw(w).draw(f.where((x, y) => f.get(x, y) !== null && y > y0 + 6, '.'));
    };
    win(3, 16, 'G', 'upR'); win(16, 16, 'P', 'upL', { mouth: 'smile' }); win(29, 16, 'Y', 'upL', { look: 'l' });
    win(3, 27, 'B', 'upL', { look: 'r' }); win(29, 27, 'M', 'upR', { mouth: 'smile' });
    const door = part().rect(17, 28, 25, 40, 'V').outline();
    const leaf = part().rect(27, 29, 28, 40, 'B').outline();
    leaf.px('Y', [27, 35]);
    s.draw(door).draw(leaf).draw(small(18, 35, 'R', { limbs: ['upL', 'feet'], mouth: 'smile' }));
    const bush = part().circ(1.5, 39.5, 3.4, 'G').circ(42, 40, 3, 'G').outline();
    bush.shade('G', 'D').px('M', [1, 38], [3, 40], [41, 39]);
    s.draw(bush);
    for (const x of [7, 12, 32, 36]) s.px('D', [x, 42], [x + 1, 41], [x + 2, 42]);
    return s.rect(17, 42, 25, 43, 'A');
  }],

  ['frog bus', () => {
    const s = scene(S, S, 'C');
    s.cloud(2, 5, 8, 'W').cloud(41, 6, 8, 'W');
    s.ell(4, 38, 14, 9, 'G').ell(38, 40, 16, 12, 'G');
    s.band(38, 43, 'S');
    for (let x = 1; x < S; x += 10) s.rect(x, 41, x + 4, 41, 'W');
    const bus = part().rrect(2, 16, 41, 35, 3, 'R').outline();
    bus.shade('R', 'U', { depth: 2 }).rect(3, 27, 40, 28, 'W');
    for (const [x0, x1] of [[4, 11], [13, 20], [22, 29], [31, 39]]) bus.rect(x0, 19, x1, 25, 'V');
    bus.rect(40, 30, 41, 32, 'Y').rect(2, 30, 2, 32, 'O').px('M', [4, 17], [5, 17], [6, 17], [4, 18]);
    const ride = (x, c, x0, x1, o) => bus.draw(clip(small(x, 20, c, o), x0, 19, x1, 25));
    ride(4, 'G', 4, 11, { look: 'r' }); ride(14, 'Y', 13, 20, { mouth: 'smile' }); ride(22, 'M', 22, 29, { look: 'r' }); ride(32, 'B', 31, 39, { look: 'r', mouth: 'smile' });
    const wheels = part().circ(11.5, 36.5, 3.5, 'K').circ(31.5, 36.5, 3.5, 'K');
    wheels.circ(11.5, 36.5, 1.6, 'S').circ(31.5, 36.5, 1.6, 'S').px('W', [11, 36], [31, 36]);
    s.draw(bus).draw(wheels);
    const top = [
      [3, 8, 'G', { limbs: ['feet', 'upL'] }], [13, 8, 'W', { limbs: ['feet'], mouth: 'open' }], [23, 8, 'P', { limbs: ['feet'], look: 'shut' }], [33, 8, 'O', { limbs: ['feet', 'upR'], look: 'r' }],
      [8, 1, 'Y', { limbs: ['feet'], look: 'l' }], [18, 1, 'B', { limbs: ['feet'], mouth: 'open' }], [28, 1, 'M', { limbs: ['feet'], look: 'r' }],
    ];
    for (const [x, y, c, o] of top) s.draw(frog(x, y, c, o));
    return s;
  }],

  ['stampede', () => {
    const s = scene(S, S, 'C');
    s.band(37, 43, 'Y').band(37, 37, 'O');
    for (const [x, y, w] of [[0, 40, 3], [8, 42, 4], [20, 41, 3], [30, 42, 5], [39, 40, 3]]) s.rect(x, y, x + w, y, 'O');
    for (const [x, y, w] of [[0, 10, 3], [0, 17, 2], [1, 5, 4]]) s.rect(x, y, x + w, y, 'W');
    s.draw(frog(24, 0, 'P', { limbs: ['upL', 'upR'], mouth: 'open' }));
    const legs = part();
    const leg = (x, c, up = 0) => legs.rect(x, 33 - up, x + 1, 35 - up, c).px(c, [x + 2, 35 - up], [x + 3, 35 - up]);
    leg(5, 'P', 1); leg(10, 'R'); leg(15, 'B', 2); leg(21, 'M'); leg(26, 'O', 1); leg(31, 'G');
    legs.outline();
    s.draw(legs);
    const cloud = part();
    for (const [x, y, r] of [[21, 23, 11], [8, 23, 6.5], [12, 14, 6.5], [21, 10, 7], [31, 13, 6.5], [36, 22, 6.5], [32, 29, 5], [21, 29, 5], [11, 29, 5], [3, 30, 3]]) cloud.circ(x, y, r, 'A');
    cloud.outline().edge('A', 'N', 'br', { against: 'K', depth: 2 });
    cloud.arc(12, 14, 5, 5, 20, 100, 'N').arc(21, 10, 5.5, 5.5, 30, 110, 'N').arc(31, 13, 5, 5, 60, 150, 'N').arc(8, 23, 5, 5, 30, 110, 'N');
    cloud.px('W', [9, 10], [10, 10], [9, 11], [18, 5], [19, 5], [18, 6], [28, 8], [29, 8], [28, 9], [4, 19], [5, 19], [4, 20]);
    const eyes = (x, y) => cloud.rows(x, y, ['.KK..KK.', 'KWWKKWWK', 'KWKKKWKK', '.KK..KK.']);
    eyes(13, 13); eyes(23, 16); eyes(4, 22); eyes(24, 24);
    s.draw(cloud);
    s.draw(frog(11, 24, 'Y', { limbs: ['upL', 'upR'], mouth: 'open' }));
    s.draw(leaper(33, 25, 'R'));
    const puff = part().circ(10, 32, 3, 'A').circ(18, 32.5, 2.6, 'A').circ(1, 35, 1.6, 'A').outline();
    s.draw(puff);
    return s;
  }],

  ['umbrella drop', () => {
    const s = scene(S, S, 'B');
    s.cloud(3, 22, 9, 'W').cloud(40, 5, 9, 'W').cloud(27, 31, 8, 'W');
    s.ell(8, 46, 16, 6, 'G').ell(34, 47, 18, 7, 'G');
    const hang = (cx, y, u1, u2, c, flip, o = {}) => {
      s.draw(brolly(cx, y, u1, u2));
      s.draw(frog(flip ? cx - 10 : cx + 2, y + 10, c, { limbs: [flip ? 'highR' : 'highL', 'legs'], ...o }));
    };
    const hangS = (cx, y, u, c, o = {}) => { s.draw(brollyS(cx, y, u)); s.draw(small(cx + 2, y + 7, c, { limbs: ['upL', 'feet'], ...o })); };
    hangS(20, 2, 'G', 'M');
    hangS(3, 27, 'O', 'R');
    hang(8, 3, 'R', 'W', 'Y', false, { mouth: 'open' });
    hang(35, 8, 'Y', 'O', 'P', true);
    hang(13, 24, 'M', 'W', 'G', false, { look: 'l' });
    hang(38, 24, 'P', 'W', 'O', true, { mouth: 'open' });
    return s;
  }],

  ['maypole', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 10, 'W').cloud(38, 7, 9, 'W');
    const field = part().ell(21.5, 46, 34, 24, 'G').outline();
    for (const [x, y] of [[4, 37], [38, 38], [20, 41], [30, 42], [12, 42]]) field.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    for (const [x, y] of [[2, 41], [22, 27], [40, 33], [35, 42], [8, 40]]) field.px('D', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.draw(field);
    const tie = (x, y, c) => s.line(x < 21.5 ? 21 : 22, 7, x, y, c);
    tie(10, 20, 'Y'); tie(35, 20, 'M'); tie(11, 24, 'B'); tie(32, 24, 'P');
    s.draw(small(12, 20, 'Y', { limbs: ['upL', 'feet'], mouth: 'smile' })).draw(small(27, 20, 'M', { limbs: ['upR', 'feet'], mouth: 'smile' }));
    const pole = part().rect(21, 6, 22, 34, 'W');
    pole.where((x, y) => pole.get(x, y) === 'W' && (x + y) % 4 < 2, 'R').outline();
    const knob = part().circ(21.5, 4.5, 2.1, 'Y').outline();
    knob.px('W', [21, 4]).px('O', [22, 5]);
    s.draw(pole).draw(knob);
    tie(19, 31, 'R'); tie(24, 31, 'O');
    s.draw(frog(1, 25, 'B', { limbs: ['highR', 'feet'], look: 'r' })).draw(frog(34, 25, 'P', { limbs: ['highL', 'feet'], look: 'l' }));
    s.draw(frog(9, 32, 'R', { limbs: ['highR', 'kickL', 'footR'], mouth: 'open', tongue: 'M' })).draw(frog(26, 32, 'O', { limbs: ['highL', 'kickR', 'footL'] }));
    return s;
  }],
];
