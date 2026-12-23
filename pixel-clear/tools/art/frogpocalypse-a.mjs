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

// Limbs are pixels added to a frog before it is outlined. A y of 5 or more is a
// leg or foot, and moves down a row with the body when the frog is tall.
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
// limbs: names from LIMBS. look: in, out, r, l, shut, glow (no pupils). eye: the colour of the eye whites.
// mouth: smile, side, small, open, o, flat, wobble, none. more: extra body pixels, [dx, dy]. ink: the smile's colour.
const frog = (x, y, c, { limbs = [], look = 'in', mouth = 'smile', d = SH[c], eye = 'W', tall = false, tongue = 'R', more = [], ink = 'K' } = {}) => {
  const rows = tall ? [...BODY.slice(0, 3), 'ccccccccd', ...BODY.slice(3)] : BODY, h = rows.length;
  const l = stamp(part(), x, y, rows, { c, d });
  for (const name of limbs) for (const [dx, dy] of LIMBS[name]) l.set(x + dx, y + (dy >= 5 ? dy + h - 6 : dy), c);
  for (const [dx, dy] of more) l.set(x + dx, y + dy, c);
  l.outline();
  l.px(look === 'shut' ? 'K' : eye, [x + 1, y + 1], [x + 2, y + 1], [x + 6, y + 1], [x + 7, y + 1]);
  if (LOOK[look]) l.px('K', [x + LOOK[look][0], y + 1], [x + LOOK[look][1], y + 1]);
  const m = y + h - 3;
  if (mouth === 'smile') l.px(ink, [x + 2, m], [x + 6, m], [x + 3, m + 1], [x + 4, m + 1], [x + 5, m + 1]);
  else if (mouth === 'side') l.px(ink, [x + 5, m + 1], [x + 6, m + 1], [x + 7, m]);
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
  ['doorbell tower', () => {
    const s = scene(S, S, 'A');
    for (let y = 3, k = 0; y < 40; y += 5, k++) for (let x = k % 2 ? 2 : 7; x < 24; x += 10) s.px('O', [x, y], [x + 1, y], [x + 2, y]);
    s.band(41, 43, 'S');
    const door = part().rrect(27, 5, 39, 40, 2, 'B').outline('W').outline();
    door.shade('B', 'V').rect(29, 8, 37, 9, 'V').rect(29, 8, 29, 19, 'V').rect(29, 23, 37, 24, 'V').rect(29, 23, 29, 37, 'V').rect(31, 11, 36, 17, 'Y').rect(33, 11, 33, 17, 'K').rect(31, 14, 36, 14, 'K');
    door.px('Y', [30, 21], [31, 21], [30, 22], [31, 22]);
    s.draw(door);
    s.rect(26, 41, 41, 42, 'R').rect(28, 41, 29, 42, 'O').rect(33, 41, 34, 42, 'O').rect(38, 41, 39, 42, 'O');
    const bell = part().rect(20, 6, 23, 10, 'S').outline();
    bell.px('R', [21, 7], [22, 7], [21, 8], [22, 8]).px('V', [23, 10], [22, 10], [23, 9]);
    s.draw(bell);
    s.px('K', [19, 3], [18, 2], [21, 3], [21, 2], [24, 3], [25, 2], [17, 5], [16, 5]);
    const tower = [[6, 34, 'R', ['upL', 'upR', 'feet'], { mouth: 'wobble' }], [5, 26, 'Y', ['outL', 'outR', 'feet'], { look: 'shut' }], [7, 18, 'G', ['upL', 'upR', 'feet'], {}], [6, 10, 'M', ['outL', 'outR', 'feet'], { mouth: 'flat', look: 'r' }], [8, 2, 'P', ['downL', 'feet'], { mouth: 'open', look: 'r', more: [[9, 3], [10, 4], [11, 5], [11, 6]] }]];
    for (const [x, y, c, limbs, o] of tower) s.draw(frog(x, y, c, { limbs, ...o }));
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

  ['giant carrot', () => {
    const s = scene(S, S, 'C');
    s.cloud(36, 7, 11, 'W');
    s.band(38, 43, 'G');
    for (const x of [2, 12, 22, 31, 40]) s.px('D', [x, 42], [x + 1, 41], [x + 2, 42]);
    const leaf = part().poly([[10, 12], [6, 4], [3, 2], [1, 5], [6, 14]], 'G').poly([[10, 14], [3, 11], [0, 14], [2, 18], [10, 18]], 'G').poly([[10, 19], [5, 27], [2, 28], [0, 25], [6, 17]], 'G').outline();
    leaf.shade('G', 'D').line(3, 4, 8, 12, 'D').line(2, 14, 8, 16, 'D').line(2, 26, 7, 20, 'D');
    const car = part().poly([[10, 8], [14, 5], [23, 7], [33, 13], [41, 21], [42, 24], [40, 27], [33, 28], [13, 28], [10, 26], [8, 21], [8, 13]], 'O').outline();
    car.shade('O', 'R', { depth: 2 });
    car.line(12, 9, 15, 8, 'Y').line(16, 8, 22, 9, 'Y').line(24, 10, 30, 14, 'Y').px('R', [13, 13], [14, 13], [15, 14], [27, 15], [28, 15], [29, 16], [34, 20], [35, 20], [11, 21], [12, 21], [13, 22], [28, 24], [29, 24]);
    // tied up with a ribbon, as a present
    car.where((x, y) => car.get(x, y) !== null && car.get(x, y) !== 'K' && x >= 19 && x <= 21, 'B').where((x, y) => car.get(x, y) === 'B' && (x === 21 || y >= 27), 'V');
    const bow = part().ell(16.5, 3.5, 2.6, 2.2, 'B').ell(23.5, 3.5, 2.6, 2.2, 'B').rect(19, 3, 21, 5, 'B').outline();
    bow.px('V', [20, 4], [17, 4], [24, 4]).px('C', [15, 2], [22, 2]);
    s.draw(leaf).draw(car).draw(bow);
    const team = [[4, 31, 'P', {}], [14, 32, 'W', { mouth: 'open' }], [24, 31, 'M', { look: 'r' }], [34, 32, 'Y', { mouth: 'wobble' }]];
    for (const [x, y, c, o] of team) s.draw(frog(x, y, c, { limbs: ['highL', 'highR', 'feet'], ...o }));
    return s;
  }],

  ['group hug', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 3 });
    s.band(41, 43, 'O').band(41, 41, 'W');
    const rab = part().ell(14.5, 7, 2.4, 6, 'W').ell(28.5, 7, 2.4, 6, 'W').ell(21.5, 17, 8.5, 7, 'W').ell(21.5, 31, 9.5, 9, 'W').ell(16, 40, 3.5, 2, 'W').ell(27, 40, 3.5, 2, 'W');
    rab.outline().edge('W', 'S', 'br', { against: 'K', depth: 2 });
    rab.ell(14.5, 7.5, 0.9, 4, 'M').ell(28.5, 7.5, 0.9, 4, 'M');
    rab.rows(15, 13, ['.KK.', 'KWWK', 'KWKK', '.KK.']).rows(25, 13, ['.KK.', 'KWWK', 'KKWK', '.KK.']);
    rab.px('M', [21, 19], [22, 19], [14, 19], [15, 19], [28, 19], [29, 19]).rows(20, 21, ['.KK.', 'KRRK', '.KK.']);
    s.draw(rab);
    s.heart(6, 5, 5, 'R').heart(37, 4, 5, 'R').heart(38, 14, 3, 'M').heart(5, 14, 3, 'M');
    s.draw(small(18, 5, 'M', { limbs: ['feet'], look: 'shut', mouth: 'smile' }));
    s.draw(frog(2, 20, 'G', { limbs: ['longR'], look: 'shut' })).draw(frog(33, 20, 'P', { limbs: ['longL'], look: 'shut' }));
    s.draw(frog(1, 28, 'B', { limbs: ['longR'], look: 'r' })).draw(frog(34, 28, 'R', { limbs: ['longL'], look: 'l', mouth: 'open', tongue: 'M' }));
    s.draw(frog(8, 35, 'M', { limbs: ['upR'], look: 'r' })).draw(frog(27, 35, 'G', { limbs: ['upL'], look: 'l' }));
    s.draw(frog(17, 36, 'O', { limbs: ['upL', 'upR'], look: 'shut' }));
    return s;
  }],

  ['hilltop hello', () => {
    const s = scene(S, S, 'O');
    s.circ(29.5, 13, 11, 'Y');
    s.cloud(7, 8, 10, 'M');
    const hill = part().circ(29, 49, 28, 'G').outline();
    for (const [x, y] of [[20, 28], [37, 26], [27, 24], [14, 31], [40, 30]]) hill.px('D', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.draw(hill);
    const rab = part().rows(24, 3, [
      '..WW...WW..',
      '..WW...WW..',
      '..WM...MW..',
      '..WM...MW..',
      '..WW...WW..',
      '..WWWWWWW..',
      '.WWWWWWWWW.',
      '.WWKWWWKWW.',
      '.WWWWMWWWW.',
      '..WWWWWWW.W',
      '...WWWWW.WW',
      '..WWWWWWWW.',
      '.WWWWWWWW..',
      'WWWWWWWWW..',
      '.WWWWWWWW..',
      '..WWW.WWW..',
    ]).outline();
    rab.edge('W', 'S', 'b', { against: 'K' }).px('M', [26, 11], [32, 11]);
    s.draw(rab);
    const fore = part().rect(0, 34, 43, 43, 'G');
    for (let x = 2; x < S; x += 8) fore.circ(x, 34, 3.5, 'G');
    s.draw(fore.outline());
    for (const x of [3, 14, 24, 33, 41]) s.px('D', [x, 42], [x + 1, 41], [x + 2, 42]);
    const crowd = [
      [1, 27, 'R', { limbs: ['highR'] }], [11, 28, 'P', { limbs: ['upL', 'upR'] }], [21, 27, 'B', { limbs: ['highL'] }], [31, 28, 'M', { limbs: ['highR'] }],
      [-4, 36, 'O', { limbs: ['upR'] }], [6, 35, 'Y', { limbs: ['highL', 'highR'] }], [16, 36, 'W', { limbs: ['highR'] }], [26, 35, 'O', { limbs: ['upL', 'highR'] }], [36, 36, 'R', { limbs: ['highL'] }],
    ];
    for (const [x, y, c, o] of crowd) s.draw(frog(x, y, c, { tall: true, mouth: 'side', look: 'r', ...o }));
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
    s.draw(pole).draw(knob).px('M', [20, 7], [23, 7]).px('W', [20, 8], [23, 8]);
    tie(19, 31, 'R'); tie(24, 31, 'O');
    s.draw(frog(1, 25, 'B', { limbs: ['highR', 'feet'], look: 'r' })).draw(frog(34, 25, 'P', { limbs: ['highL', 'feet'], look: 'l' }));
    s.draw(frog(9, 32, 'R', { limbs: ['highR', 'kickL', 'footR'], mouth: 'open', tongue: 'M' })).draw(frog(26, 32, 'O', { limbs: ['highL', 'kickR', 'footL'] }));
    return s;
  }],

  ['umbrella drop', () => {
    const s = scene(S, S, 'B');
    s.cloud(3, 22, 9, 'W').cloud(40, 5, 9, 'W').cloud(27, 31, 8, 'W');
    s.ell(8, 46, 16, 6, 'G').ell(34, 47, 18, 7, 'G').band(42, 43, 'G');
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

  ['conga line', () => {
    const s = scene(S, S, 'C');
    s.circ(37.5, 5.5, 4.6, 'Y').px('W', [35, 3], [36, 3], [35, 4]);
    s.cloud(25, 7, 9, 'W');
    note(s, 15, 2); note(s, 26, 10); note(s, 35, 13);
    // the far end of the line is still coming over the next hill
    const far = part().ell(9, 32, 17, 19, 'D').outline();
    for (const [x, y] of [[4, 19], [13, 22], [2, 26], [9, 17]]) far.px('G', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.draw(far).draw(tiny(1, 10, 'P')).draw(tiny(13, 10, 'O')).draw(tiny(7, 8, 'G'));
    // the leader is already over the top, and the last of this bunch is still climbing
    s.draw(frog(37, 24, 'Y', { tall: true, limbs: ['upL', 'upR'], mouth: 'open', tongue: 'M', look: 'r' }));
    s.draw(frog(-3, 23, 'B', { tall: true, limbs: ['upR'], look: 'r', mouth: 'open', tongue: 'M' }));
    const cx = 21.5, cy = 66, r = 40;
    const hill = part().circ(cx, cy, r, 'G');
    hill.where((x, y) => hill.get(x, y) === 'G' && Math.hypot(x - (cx - 7), y - (cy - 3)) > r - 1, 'D');
    hill.outline();
    for (const [x, y] of [[12, 33], [24, 31], [33, 34], [17, 39], [28, 38], [38, 41], [5, 40], [22, 42]]) hill.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    for (const [x, y] of [[18, 34], [29, 33], [8, 37], [22, 36], [34, 39], [12, 42], [31, 42], [39, 35]]) hill.px('D', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.draw(hill);
    // in party hats, each holding on to the one in front
    const hat = (x, y, c) => part().rect(x + 3, y - 2, x + 5, y - 1, c).px(c, [x + 4, y - 3]).px('W', [x + 4, y - 4]).outline();
    s.draw(hat(27, 19, 'P')).draw(frog(27, 19, 'O', { tall: true, limbs: ['feet'], more: [[9, 5], [9, 6]], look: 'r' }));
    s.draw(hat(17, 17, 'B')).draw(frog(17, 17, 'R', { tall: true, limbs: ['feet'], more: [[9, 4], [10, 5]], look: 'r', mouth: 'open', tongue: 'M' }));
    s.draw(hat(7, 19, 'Y')).draw(frog(7, 19, 'M', { tall: true, limbs: ['outR', 'feet'], look: 'r' }));
    return s;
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
    const hull = part().poly([[1, 25], [6, 27], [37, 27], [42, 24], [40, 31], [36, 35], [30, 37], [13, 37], [7, 35], [3, 31]], 'N');
    hull.edge('N', 'A', 't', { depth: 2 }).outline();
    hull.line(6, 32, 37, 32, 'K').px('A', [6, 30], [7, 30], [8, 30], [10, 30]);
    s.draw(hull);
    // one leans over the side
    s.draw(frog(21, 22, 'P', { limbs: ['downL', 'downR'] }));
    s.band(36, 43, 'B');
    for (const [x, w] of [[2, 4], [9, 6], [19, 5], [28, 5], [38, 4]]) s.rect(x, 36, x + w, 36, 'W');
    for (const [x, y, w] of [[13, 40, 7], [25, 39, 5], [37, 41, 6], [20, 42, 4]]) s.rect(x, y, x + w, y, 'V');
    const oar = part().line(26, 26, 33, 37, 'A').ell(34.5, 39.5, 1.6, 2.6, 'A').outline();
    s.draw(oar);
    // and one has gone for a swim
    const swim = small(2, 38, 'G', { look: 'r' });
    s.draw(swim.where((x, y) => swim.get(x, y) !== null && y > 41, '.'));
    return s.rect(0, 42, 10, 42, 'W').px('W', [11, 41], [0, 40]);
  }],

  ['frog bus', () => {
    const s = scene(S, S, 'Y');
    s.cloud(2, 5, 8, 'W').cloud(41, 6, 8, 'W');
    s.ell(4, 38, 14, 9, 'G').ell(38, 40, 16, 12, 'G');
    s.band(38, 43, 'S');
    for (let x = 1; x < S; x += 10) s.rect(x, 41, x + 4, 41, 'W');
    const bus = part().rrect(2, 16, 41, 35, 3, 'R').outline();
    bus.shade('R', 'U', { depth: 2 }).rect(3, 27, 40, 28, 'W');
    for (const [x0, x1] of [[4, 11], [13, 20], [22, 29], [31, 39]]) bus.rect(x0, 19, x1, 25, 'V');
    bus.rect(40, 30, 41, 32, 'O').rect(2, 30, 2, 32, 'O').px('M', [4, 17], [5, 17], [6, 17], [4, 18]).px('W', [40, 30]);
    bus.rect(22, 30, 29, 35, 'U').rect(23, 31, 28, 35, 'R').rect(25, 30, 25, 35, 'U');
    const ride = (x, c, x0, x1, o) => bus.draw(clip(small(x, 20, c, o), x0, 19, x1, 25));
    ride(4, 'G', 4, 11, { look: 'r' }); ride(14, 'O', 13, 20, { mouth: 'smile' }); ride(22, 'M', 22, 29, { look: 'r' }); ride(32, 'B', 31, 39, { look: 'r', mouth: 'smile' });
    const wheels = part().circ(11.5, 36.5, 3.5, 'K').circ(31.5, 36.5, 3.5, 'K');
    wheels.circ(11.5, 36.5, 1.6, 'S').circ(31.5, 36.5, 1.6, 'S').px('W', [11, 36], [31, 36]);
    s.draw(bus).draw(wheels);
    const top = [
      [3, 8, 'G', { limbs: ['feet', 'upL'] }], [13, 8, 'W', { limbs: ['feet'], mouth: 'open' }], [23, 8, 'P', { limbs: ['feet'], look: 'shut' }], [33, 8, 'O', { limbs: ['feet', 'upR'], look: 'r' }],
      [8, 1, 'M', { limbs: ['feet'], look: 'l' }], [18, 1, 'B', { limbs: ['feet'], mouth: 'open' }], [28, 1, 'G', { limbs: ['feet'], look: 'r' }],
    ];
    for (const [x, y, c, o] of top) s.draw(frog(x, y, c, o));
    return s;
  }],

  ['bathtub', () => {
    const s = scene(S, S, 'M');
    s.where((x, y) => y < 38 && (x % 7 === 3 || y % 7 === 2), 'W');
    s.checker(38, 43, 3, 'B', 'V');
    const shower = part().rect(36, 0, 37, 3, 'S').poly([[32, 7], [41, 7], [38, 4], [35, 4]], 'S').outline();
    shower.shade('S', 'V');
    s.draw(shower);
    for (const [x, y] of [[33, 10], [36, 11], [39, 10], [34, 14], [38, 14], [40, 17]]) s.px('C', [x, y], [x, y + 1]);
    const heap = [
      [20, 2, 'G', { limbs: ['upL', 'upR'], mouth: 'open' }],
      [7, 8, 'B', { look: 'l' }], [17, 8, 'Y'], [27, 8, 'P', { look: 'shut' }],
      [3, 15, 'R', { look: 'r', d: 'R' }], [21, 15, 'G', { look: 'out' }],
    ];
    for (const [x, y, c, o] of heap) s.draw(frog(x, y, c, o));
    const feet = part().rect(6, 37, 9, 40, 'Y').rect(34, 37, 37, 40, 'Y').outline();
    feet.shade('Y', 'O');
    const tub = part().rrect(4, 24, 39, 36, 5, 'W').rrect(2, 22, 41, 24, 1, 'W').outline();
    tub.shade('W', 'S', { depth: 2 }).rect(5, 25, 38, 25, 'S').px('W', [7, 27], [8, 27], [7, 28], [7, 29]);
    s.draw(feet).draw(tub);
    // two sit on the rim with their legs over the side
    const dangle = [[2, 6], [2, 7], [2, 8], [2, 9], [2, 10], [1, 10], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [7, 10]];
    s.draw(frog(12, 16, 'P', { more: dangle, mouth: 'open' })).draw(frog(30, 16, 'O', { more: dangle, look: 'l' }));
    const foam = part().circ(4, 21, 2.2, 'W').circ(7, 22, 1.6, 'W').circ(23, 22, 1.8, 'W').circ(26, 21.5, 2.2, 'W').circ(40, 21.5, 2, 'W').outline();
    foam.edge('W', 'S', 'b', { against: 'K' });
    s.draw(foam);
    const bub = part().circ(3.5, 10.5, 1.6, 'W').circ(1.5, 5.5, 1.1, 'W').circ(40.5, 28.5, 1.1, 'W').outline();
    s.draw(bub);
    s.rect(20, 26, 20, 30, 'C').rect(22, 26, 22, 28, 'C').rect(9, 26, 9, 27, 'C').ell(41, 41.5, 2.5, 1.2, 'C').px('W', [40, 41]);
    const duck = part().rows(9, 2, ['...YY.', '...YKO', 'Y.YYY.', 'YYYYY.', '.YYYY.']).outline();
    duck.px('K', [13, 3]).px('O', [10, 6], [11, 6], [12, 6]);
    return s.draw(duck);
  }],

  ['stampede', () => {
    const s = scene(S, S, 'B');
    s.band(39, 43, 'Y').band(39, 39, 'O');
    for (const [x, y, w] of [[0, 41, 3], [9, 42, 4], [20, 41, 3], [30, 42, 5], [39, 41, 3]]) s.rect(x, y, x + w, y, 'O');
    for (const [x, y, w] of [[0, 9, 5], [0, 13, 2], [1, 4, 6], [0, 20, 1], [38, 3, 4]]) s.rect(x, y, x + w, y, 'W');
    // legs and arms poke out from behind the dust
    const limbs = part();
    const leg = (x, c, up = 0) => limbs.rect(x, 30 - up, x + 1, 37 - up, c).px(c, [x + 2, 37 - up], [x + 3, 37 - up]);
    leg(9, 'Y'); leg(14, 'Y', 2); leg(19, 'M'); leg(24, 'G', 1); leg(28, 'O', 2); leg(33, 'R'); leg(38, 'R', 2);
    limbs.rect(39, 11, 43, 12, 'M').px('M', [43, 10], [43, 13]).rect(31, 3, 32, 7, 'O').px('O', [30, 3], [33, 3]);
    limbs.outline();
    s.draw(limbs);
    const cloud = part().ell(23, 19.5, 14, 9, 'A');
    const puffs = [[8, 21, 4], [10, 14, 4.2], [15, 9.5, 4.5], [22.5, 8, 5], [30, 9, 4.6], [36, 13, 4.6], [39, 20, 4.6], [36, 25.5, 4], [29.5, 27.5, 3.8], [23, 28, 3.8], [16.5, 27.5, 3.8], [10, 26, 3.6]];
    for (const [x, y, r] of puffs) cloud.circ(x, y, r, 'A');
    cloud.outline().edge('A', 'N', 'br', { against: 'K' });
    for (const [x, y, r] of puffs.slice(1, 7)) cloud.px('W', [Math.round(x - r / 2), Math.round(y - r / 2)], [Math.round(x - r / 2) + 1, Math.round(y - r / 2)], [Math.round(x - r / 2), Math.round(y - r / 2) + 1]);
    const eyes = (x, y) => cloud.rows(x, y, ['.KK...KK.', 'KWWK.KWWK', 'KWKK.KWKK', '.KK...KK.']);
    eyes(11, 13); eyes(23, 12); eyes(6, 20); eyes(18, 19); eyes(29, 17);
    s.draw(cloud);
    s.draw(frog(18, 1, 'P', { limbs: ['upL', 'upR'], mouth: 'open' }));
    s.draw(frog(9, 25, 'Y', { limbs: ['upL', 'upR'], mouth: 'open' }));
    s.draw(frog(31, 24, 'R', { limbs: ['upL', 'upR'], mouth: 'open', tongue: 'M', look: 'r' }));
    // little puffs trail behind
    const puff = part().circ(2.5, 26.5, 2.2, 'A').circ(1.5, 33.5, 1.5, 'A').circ(3, 18, 1.4, 'A').outline();
    s.draw(puff);
    return s.twinkle(40, 7, 'Y').twinkle(4, 12, 'Y').px('N', [2, 40], [6, 41], [1, 43]);
  }],

  ['house of frogs', () => {
    const s = scene(S, S, 'C');
    s.circ(5.5, 4.5, 3.6, 'Y').cloud(40, 5, 8, 'W');
    s.band(41, 43, 'G');
    const wall = part().rect(2, 15, 41, 40, 'A').outline();
    for (const [x, y] of [[14, 20], [27, 22], [5, 38], [12, 38], [8, 36], [31, 38], [38, 38], [35, 36]]) wall.px('O', [x, y], [x + 1, y]);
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

  ['moonlit eyes', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 12, 4, { y1: 15 }).twinkle(6, 5, 'Y').twinkle(17, 10, 'Y');
    s.circ(31.5, 9.5, 9, 'B').circ(31.5, 9.5, 7.4, 'W').circ(29, 6, 1.3, 'S').circ(35, 9.5, 1.6, 'S').px('S', [32, 4], [27, 10]);
    s.ell(7, 22, 16, 5, 'K').ell(36, 23, 17, 6, 'K');
    const dark = (fn, x, y, o = {}) => s.draw(fn(x, y, 'K', { d: 'K', eye: 'Y', look: 'glow', mouth: 'none', ...o }));
    dark(frog, 27, 11);
    for (const [x, y] of [[3, 19], [11, 18], [19, 20], [39, 19], [7, 21], [24, 21]]) s.px('Y', [x, y], [x + 2, y]);
    s.band(23, 43, 'D');
    for (const [x, y] of [[2, 26], [14, 24], [40, 27], [33, 25], [23, 25]]) s.px('Y', [x, y], [x + 2, y]);
    // a patch of moonlight, and three who have come out to say hello
    s.ell(21.5, 33, 13, 5, 'G');
    [[2, 28], [35, 29], [-3, 36], [38, 36]].forEach(([x, y]) => dark(small, x, y));
    s.draw(small(9, 28, 'O', { limbs: ['upL', 'feet'], mouth: 'smile' })).draw(small(28, 28, 'P', { limbs: ['upR', 'feet'], mouth: 'smile' }));
    s.draw(frog(17, 28, 'M', { tall: true, limbs: ['upL', 'upR', 'feet'], mouth: 'open' }));
    [[5, 38], [16, 39], [27, 38]].forEach(([x, y], i) => dark(frog, x, y, { mouth: 'smile', ink: 'S' }));
    for (const [x, y] of [[1, 34], [40, 34], [13, 36], [33, 35], [24, 37], [19, 25], [8, 25], [28, 24]]) if (s.get(x, y) === 'D' && s.get(x + 2, y) === 'D') s.px('Y', [x, y], [x + 2, y]);
    return s;
  }],
];
