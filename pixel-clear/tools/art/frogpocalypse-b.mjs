// Frogpocalypse, part two: gems and good times. 44 x 44. A joyful stampede of
// little frogs in every colour, carrying gems about and having a lovely time.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Stamps a hand-drawn bitmap. Letters in `key` are swapped (c: body, s: shadow,
// h: shine); every other letter is a palette colour; '.' is see-through.
const stamp = (l, x, y, lines, key = {}) => {
  lines.forEach((line, dy) => [...line].forEach((ch, dx) => { if (ch !== '.' && ch !== ' ') l.set(x + dx, y + dy, key[ch] || ch); }));
  return l;
};

// The shadow and shine that go with each frog or gem colour.
const LO = { R: 'U', O: 'R', Y: 'O', G: 'D', B: 'V', P: 'V', M: 'R', W: 'S', C: 'B', D: 'V', A: 'N', S: 'V' };
const HI = { R: 'M', O: 'Y', Y: 'W', G: 'Y', B: 'C', P: 'M', M: 'W', W: 'W', C: 'W', D: 'G', A: 'W', S: 'W' };

// The frogs: a rounded body, two eye bumps, a smile. Three sizes. `up` is the
// top of the same frog with both arms in the air; `legs` are feet to stand on.
const FROGS = {
  m: { eyes: [[2, 2], [7, 2]], legs: ['.KccKKKccK.', '..KK...KK..'], rows: [
    '..KK...KK..',
    '.KWWKKKWWK.',
    'KcWWcccWWcK',
    'KccccccccsK',
    'KcKcccccKsK',
    'KccKKKKKcsK',
    'KcccccccssK',
    '.KsssssssK.',
    '..KKKKKKK..'],
  up: ['.K.........K.', 'KcK.......KcK', 'KcKKK...KKKcK', 'KcKWWKKKWWKcK', 'KccWWcccWWccK'],
  wow: ['KcKKKKKKKsK', 'KccKtttKcsK', 'KcccKKKcssK'], shut: ['.KccKKKccK.', 'KcKKcccKKcK'] },
  s: { eyes: [[1, 2], [6, 2]], legs: ['KccKKKccK', '.KK...KK.'], rows: [
    '.KK...KK.',
    'KWWKKKWWK',
    'KWWcccWWK',
    'KcccccccK',
    'KcKcccKsK',
    'KccKKKcsK',
    '.KsssssK.',
    '..KKKKK..'],
  up: ['.K.......K.', 'KcK.....KcK', 'KcKK...KKcK', 'KcWWKKKWWcK', 'KcWWcccWWcK'],
  wow: ['KcKKKKKsK', 'KcKtttKsK', '.KsKKKsK.'], shut: ['KccKKKccK', 'KKKcccKKK'] },
  t: { eyes: null, rows: [
    'KK...KK',
    'KWKKKWK',
    'KcccccK',
    'KcKKKsK',
    'KcccssK',
    '.KKKKK.'] },
};

// One frog with its top left corner at (x, y). look: -1 left, 0 straight
// (a little cross-eyed), 1 right; gaze: 1 looks up. stand: feet below.
// up: both arms in the air (one pixel wider each side, two pixels taller).
// wow: mouth wide open (the colour of its tongue). shut: fast asleep.
const frog = (l, x, y, c, { size = 's', look = 0, gaze = 0, lo = LO[c], stand = false, up = false, wow = null, shut = false } = {}) => {
  const f = FROGS[size];
  stamp(l, x, y, f.rows, { c, s: lo });
  if (up) stamp(l, x - 1, y - 2, f.up, { c, s: lo });
  if (stand) stamp(l, x, y + f.rows.length - 1, f.legs, { c, s: lo });
  if (wow) stamp(l, x, y + 4, f.wow, { c, s: lo, t: wow });
  if (shut) stamp(l, x, y + 1, f.shut, { c, s: lo });
  else if (f.eyes) {
    const [[ax, ay], [bx, by]] = f.eyes;
    l.px('K', [x + ax + (look >= 0 ? 1 : 0), y + ay - gaze], [x + bx + (look > 0 ? 1 : 0), y + by - gaze]);
  }
  return l;
};

// The gems. d: brilliant cut, D: a big one, e: emerald cut, E: a big one,
// h: hexagon, x: crystal, r: round, q: tiny.
const GEMS = {
  d: ['..KKKKK..', '.KWhccsK.', 'KhhcccssK', '.KhcccsK.', '..KhcsK..', '...KcK...', '....K....'],
  D: ['...KKKKKKK...', '..KhWhcccsK..', '.KhWhhcccssK.', 'KhhhhcccccssK', '.KhhcccccssK.', '..KhhcccssK..', '...KhcccsK...', '....KhcsK....', '.....KcK.....', '......K......'],
  e: ['.KKKKKKK.', 'KhhhhhhcK', 'KhWccccsK', 'KhcccccsK', 'KcssssssK', '.KKKKKKK.'],
  E: ['..KKKKKKK..', '.KhhhhhhcK.', 'KhhWWccccsK', 'KhcWcccccsK', 'KhcccccccsK', 'KhccccccssK', '.KcssssssK.', '..KKKKKKK..'],
  h: ['..KKK..', '.KhhcK.', 'KhWccsK', 'KhcccsK', 'KhcccsK', '.KcssK.', '..KKK..'],
  x: ['...K...', '..KhK..', '.KhhcK.', 'KhhccsK', 'KhWccsK', 'KhhccsK', 'KhhccsK', 'KhcccsK', '.KccsK.', '..KKK..'],
  r: ['.KKK.', 'KWhcK', 'KhcsK', 'KcssK', '.KKK.'],
  q: ['.KKK.', 'KhcsK', '.KcK.', '..K..'],
};
const gem = (l, x, y, c, kind = 'd', { hi = HI[c], lo = LO[c] } = {}) => stamp(l, x, y, GEMS[kind], { c, h: hi, s: lo });
const gems = (l, list) => { for (const [kind, c, x, y] of list) gem(l, x, y, c, kind); return l; };

// A limb or a pole: a line of colour with its own outline.
const limb = (l, pts, c, t = 1) => {
  const a = part();
  for (let i = 0; i < pts.length - 1; i++) a.line(...pts[i], ...pts[i + 1], c, t);
  return l.draw(a.outline());
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

export const pictures = [
  ['heap of gems', () => {
    const s = scene(S, S, 'P');
    s.band(37, 43, 'V');
    for (const [x, y] of [[5, 5], [38, 6], [4, 14], [40, 30]]) s.twinkle(x, y, 'W');
    s.px('M', [12, 3], [31, 3], [2, 9], [41, 12], [36, 2], [8, 10]);
    const h = part();
    frog(h, 16, 1, 'G', { size: 'm' });
    frog(h, 34, 13, 'R', { look: -1 }); frog(h, 1, 18, 'B', { look: 1 });
    gems(h, [
      ['x', 'C', 10, 7], ['x', 'M', 28, 8],
      ['d', 'R', 17, 10],
      ['h', 'Y', 12, 15], ['e', 'B', 20, 15], ['h', 'G', 29, 15],
      ['d', 'O', 6, 20], ['h', 'B', 15, 20], ['d', 'M', 22, 20], ['e', 'Y', 30, 21],
      ['e', 'G', 3, 26], ['h', 'R', 10, 26], ['D', 'W', 15, 24], ['d', 'B', 27, 26], ['h', 'O', 34, 27],
      ['d', 'Y', 0, 32], ['e', 'R', 8, 34], ['r', 'B', 17, 36], ['E', 'G', 24, 32], ['d', 'R', 34, 33],
      ['r', 'O', 4, 39], ['r', 'M', 21, 38], ['r', 'W', 38, 39],
    ]);
    return s.draw(h);
  }],

  ['sack of gems', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3, y1: 36 });
    s.band(39, 43, 'G').band(39, 39, 'D');
    const top = gems(part(), [['x', 'G', 19, -1], ['d', 'R', 9, 2], ['d', 'B', 26, 2], ['h', 'M', 14, 4], ['h', 'C', 23, 4]]);
    const sack = part().rect(14, 11, 29, 16, 'A').ell(21.5, 24.5, 16, 9, 'A').poly([[14, 15], [29, 15], [35, 21], [8, 21]], 'A');
    for (let x = 11.5; x < 33; x += 4) sack.circ(x, 9.5, 2.3, 'A');
    sack.outline();
    sack.shade('A', 'N', { depth: 2 });
    sack.rect(13, 14, 30, 15, 'N').px('K', [13, 16], [30, 16], [17, 14], [21, 15], [25, 14]);
    sack.rows(30, 13, ['.KK.', 'KNNK', 'KNK.', 'KNK.', '.K..']);
    sack.line(17, 17, 15, 20, 'N').line(22, 17, 22, 20, 'N').line(26, 17, 28, 20, 'N');
    sack.rect(9, 21, 14, 26, 'N').px('K', [8, 22], [8, 24], [8, 26], [10, 20], [12, 20], [14, 20], [15, 22], [15, 24], [15, 26], [9, 27], [11, 27], [13, 27]);
    sack.px('N', [19, 23], [25, 22], [28, 25], [18, 26], [23, 25]).px('W', [7, 19], [8, 18], [9, 17], [12, 8], [16, 8], [20, 8]);
    gem(sack, 31, 20, 'G', 'h').px('K', [30, 21], [29, 22], [30, 23], [30, 26], [29, 25]);
    const frg = part().ell(21.5, 35.5, 9, 6, 'B').circ(16.5, 29.5, 3, 'B').circ(26.5, 29.5, 3, 'B');
    capsule(frg, 13, 35, 7, 29, 1.5, 'B'); capsule(frg, 30, 35, 36, 29, 1.5, 'B');
    frg.ell(15.5, 42, 2.5, 1, 'B').ell(27.5, 42, 2.5, 1, 'B').outline();
    frg.shade('B', 'V', { depth: 2 }).ell(21.5, 38, 5, 2.6, 'C');
    frg.circ(16.5, 29.5, 2, 'W').circ(26.5, 29.5, 2, 'W').px('K', [17, 30], [17, 29], [26, 30], [26, 29]);
    frg.arc(21.5, 32, 5, 2.5, 20, 160, 'K').px('M', [14, 33], [15, 33], [28, 33], [29, 33]);
    const kids = part();
    frog(kids, 0, 31, 'R', { stand: true, look: 1, gaze: 1 }); frog(kids, 35, 31, 'M', { stand: true, look: -1, gaze: 1 });
    gem(kids, 1, 21, 'B', 'r'); gem(kids, 38, 23, 'R', 'r');
    kids.px('W', [3, 19], [3, 18], [40, 21], [40, 20]);
    return s.draw(top).draw(sack).draw(frg).draw(kids);
  }],

  ['wheelbarrow of gems', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 10, 11, 'W').cloud(39, 6, 8, 'W');
    s.band(38, 43, 'G').band(38, 38, 'D');
    s.px('W', [14, 41], [27, 40], [5, 42]).px('Y', [15, 41], [28, 40], [6, 42]).px('D', [31, 42], [32, 41], [10, 40], [20, 42]);
    const pile = gems(part(), [['x', 'P', 16, 6], ['x', 'C', 33, 7]]);
    frog(pile, 23, 3, 'M', { up: true, look: 1 });
    gems(pile, [['d', 'B', 19, 10], ['h', 'Y', 29, 10], ['h', 'R', 14, 14], ['E', 'G', 19, 14], ['D', 'O', 27, 13], ['r', 'P', 37, 17]]);
    const bar = part();
    limb(bar, [[19, 31], [13, 31]], 'N', 2);
    limb(bar, [[22, 32], [21, 36]], 'N', 2);
    limb(bar, [[33, 31], [37, 35]], 'N', 2);
    bar.draw(part().poly([[13, 21], [41, 21], [35, 32], [19, 32]], 'R').outline());
    bar.shade('R', 'U', { depth: 2 }).rect(14, 21, 40, 21, 'M').px('M', [16, 23], [16, 24], [17, 25]);
    const wheel = part().circ(37, 36, 4.3, 'W').outline().outline();
    wheel.line(34, 36, 40, 36, 'K').line(37, 33, 37, 39, 'K').circ(37, 36, 1.2, 'Y');
    const push = part();
    frog(push, 1, 28, 'P', { size: 'm', stand: true, look: 1 });
    push.rows(11, 30, ['KK.', 'PPK', 'PPK', 'KK.']);
    return s.draw(pile).draw(bar).draw(wheel).draw(push);
  }],

  ['giant emerald', () => {
    const s = scene(S, S, 'A');
    s.band(38, 43, 'N').px('A', [3, 41], [4, 41], [20, 42], [21, 42], [36, 41], [37, 41], [12, 40], [29, 40]);
    for (const [x, y] of [[41, 4], [1, 25], [42, 26]]) s.twinkle(x, y, 'W');
    const O8 = [[11, 2], [32, 2], [39, 9], [39, 21], [32, 28], [11, 28], [4, 21], [4, 9]];
    const I8 = [[14, 7], [29, 7], [34, 12], [34, 18], [29, 23], [14, 23], [9, 18], [9, 12]];
    const ln = (l, a, b, c) => l.line(a[0], a[1], b[0], b[1], c);
    const e = part().poly(O8, 'G');
    e.poly([O8[2], O8[3], I8[3], I8[2]], 'D').poly([O8[3], O8[4], I8[4], I8[3]], 'D').poly([O8[4], O8[5], I8[5], I8[4]], 'D');
    ln(e, O8[3], I8[3], 'G'); ln(e, O8[4], I8[4], 'G');
    ln(e, O8[1], I8[1], 'D'); ln(e, I8[1], I8[2], 'D'); ln(e, O8[6], I8[6], 'D'); ln(e, I8[5], I8[6], 'D'); ln(e, O8[5], I8[5], 'D');
    ln(e, I8[7], I8[0], 'Y'); ln(e, I8[0], I8[1], 'Y'); ln(e, I8[6], I8[7], 'Y'); ln(e, O8[7], I8[7], 'Y'); ln(e, O8[0], I8[0], 'Y');
    e.where((x, y) => e.get(x, y) === 'G' && x > 9 && x < 34 && y > 7 && y < 23 && x + y > 22 && x - y < 20 && [26, 27, 30].includes(x + y), 'W');
    e.outline();
    e.px('W', [8, 7], [9, 6], [10, 5], [9, 7]);
    const crew = part();
    ['R', 'B', 'O', 'M'].forEach((c, i) => frog(crew, 2 + i * 10, 31, c, { stand: true, up: true, gaze: 1, look: i < 2 ? 1 : -1 }));
    return s.draw(e).draw(crew).twinkle(6, 4, 'W', 2);
  }],

  ['gem trail', () => {
    const s = scene(S, S, 'C');
    s.circ(7, 6, 4, 'Y').px('W', [5, 4], [6, 4], [5, 5]).cloud(34, 7, 11, 'W');
    s.ell(3, 36, 17, 18, 'D');
    const over = part();
    frog(over, 27, 10, 'M', { size: 't' }); frog(over, 33, 12, 'O', { size: 't' }); frog(over, 38, 15, 'P', { size: 't' });
    s.draw(over);
    s.ell(23, 46, 30, 31, 'G');
    const pts = [[10, 43], [16, 39], [28, 35], [31, 30], [24, 26], [16, 23], [15, 20], [21, 17.5], [25, 15.5]];
    pts.slice(1).forEach((b, i) => {
      const a = pts[i];
      for (let k = 0; k <= 20; k++) { const u = k / 20, t = (i + u) / (pts.length - 1); s.dab(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 'A', 9 - 7 * t); }
    });
    s.px('D', [4, 30], [5, 29], [38, 26], [39, 25], [35, 22], [3, 40], [4, 39], [30, 41], [9, 26], [28, 20]);
    s.px('W', [36, 29], [6, 36], [30, 23]).px('Y', [37, 29], [7, 36], [31, 23]);
    const g = gems(part(), [['q', 'B', 22, 12], ['q', 'R', 18, 16], ['r', 'P', 13, 18], ['h', 'Y', 18, 22], ['d', 'B', 25, 28], ['D', 'R', 8, 32]]);
    frog(g, 33, 32, 'O', { stand: true, look: -1 });
    return s.draw(g);
  }],

  ['picnic blanket', () => {
    const s = scene(S, S, 'G');
    s.px('D', [2, 3], [3, 2], [40, 5], [41, 4], [1, 12], [42, 15], [20, 1], [21, 0], [2, 21], [43, 28], [0, 33]);
    for (const [x, y] of [[5, 4], [38, 2], [41, 10], [1, 7], [14, 1], [30, 1]]) s.twinkle(x, y, 'W').px('Y', [x, y]);
    s.rect(2, 42, 43, 42, 'D');
    const rug = part().poly([[7, 8], [36, 8], [42, 41], [1, 41]], 'W');
    const band = (v) => Math.floor(v / 4) % 2;
    rug.where((x, y) => rug.get(x, y) === 'W' && band(x + 2) + band(y) === 1, 'M');
    rug.where((x, y) => rug.get(x, y) === 'W' && band(x + 2) + band(y) === 2, 'R');
    rug.outline();
    const f = part();
    frog(f, 8, 4, 'P', { look: 1 }); frog(f, 18, 3, 'O'); frog(f, 28, 4, 'B', { look: -1 });
    frog(f, 3, 14, 'G', { look: 1 }); frog(f, 32, 14, 'M', { look: -1 });
    // the basket, with a bottle and a baguette in it
    const bk = part();
    capsule(bk, 22, 18, 26, 12, 1.4, 'A');
    bk.rect(16, 12, 17, 18, 'D').px('A', [16, 11], [17, 11]);
    bk.arc(19.5, 18, 5.5, 5, 180, 360, 'N', 2).rect(14, 19, 25, 25, 'A').rect(13, 18, 26, 19, 'N').outline();
    bk.where((x, y) => bk.get(x, y) === 'A' && y >= 20 && (x + (y % 2) * 2) % 4 === 0, 'N').px('N', [24, 14], [25, 13]).px('G', [16, 14], [17, 14], [16, 15], [17, 15]);
    f.draw(bk);
    // a pie, sandwiches and cups
    const pie = part().ell(25.5, 30.5, 5.5, 2, 'W').outline();
    pie.shade('W', 'S').draw(part().ell(25.5, 28.5, 4, 2.4, 'O').rect(22, 29, 29, 29, 'A').outline()).px('K', [24, 27], [26, 27], [25, 28]).px('Y', [23, 27]);
    f.draw(pie);
    f.draw(part().poly([[13, 31], [18, 31], [13, 27]], 'W').outline()).px('G', [14, 31], [15, 31], [16, 31], [17, 31]).px('A', [13, 28], [13, 29], [13, 30]);
    f.draw(part().rect(28, 21, 30, 23, 'B').outline()).px('C', [28, 21]);
    frog(f, 0, 23, 'Y', { size: 'm', look: 1 }); frog(f, 33, 23, 'G', { size: 'm', look: -1 });
    frog(f, 5, 33, 'B', { size: 'm', look: 1 }); frog(f, 17, 34, 'M', { size: 'm' }); frog(f, 29, 33, 'O', { size: 'm', look: -1 });
    return s.draw(rug).draw(f);
  }],

  ['long bed', () => {
    const s = scene(S, S, 'V');
    s.band(41, 43, 'A');
    for (const [x, y] of [[4, 3], [14, 2], [22, 4], [30, 2], [40, 4], [9, 6], [35, 6]]) s.px('Y', [x, y]);
    s.circ(26.5, 3.5, 2.6, 'Y').circ(27.7, 2.8, 2.2, 'V');
    const bed = part().rrect(3, 8, 40, 22, 3, 'N').rect(0, 6, 1, 40, 'N').rect(42, 6, 43, 40, 'N').circ(0.5, 4.5, 1.6, 'A').circ(42.5, 4.5, 1.6, 'A').outline();
    bed.rrect(5, 10, 38, 14, 2, 'A').rrect(6, 11, 37, 14, 1, 'N');
    const bol = part().rrect(3, 13, 40, 21, 2, 'W').outline();
    bol.shade('W', 'S').px('S', [10, 14], [10, 15], [18, 14], [18, 15], [25, 14], [25, 15], [33, 14], [33, 15]);
    const f = part();
    [['R', 3], ['Y', 10], ['G', 18], ['P', 25], ['O', 33]].forEach(([c, x], i) => frog(f, x, 15, c, { lo: c === 'Y' ? 'O' : c === 'P' ? 'V' : c === 'O' ? 'R' : c, shut: i !== 2, look: 1 }));
    const rug = part().rect(3, 22, 40, 37, 'C').outline();
    rug.rect(3, 22, 40, 24, 'W').rect(3, 24, 40, 24, 'S').dots('W', 8, 5, { x0: 6, y0: 27, y1: 35, only: 'C' });
    for (const x of [10, 18, 25, 33]) rug.line(x, 26, x, 30, 'B').px('B', [x - 1, 31], [x + 1, 31]);
    for (const x of [6, 14, 21, 29, 36]) rug.arc(x + 0.5, 35, 2.5, 2, 180, 360, 'B');
    rug.shade('C', 'B', { against: 'K' });
    const foot = part().rect(3, 37, 40, 39, 'N').outline();
    foot.rect(3, 37, 40, 37, 'A');
    return s.draw(bed).draw(bol).draw(f).draw(rug).draw(foot);
  }],

  ['seesaw', () => {
    const s = scene(S, S, 'C');
    s.circ(4, 4, 3.5, 'Y').px('W', [3, 2], [2, 3]).cloud(35, 33, 11, 'W').cloud(24, 8, 9, 'W');
    s.band(39, 43, 'G').band(39, 39, 'D').px('D', [3, 42], [4, 41], [36, 42], [37, 41], [12, 42]);
    const yc = (x) => 35.5 - 0.39 * (x - 1);
    const ful = part().poly([[25, 28], [19, 39], [31, 39]], 'R').outline();
    ful.shade('R', 'U', { depth: 2 }).px('M', [24, 31], [23, 33]);
    const plank = part().line(1, yc(1), 42, yc(42), 'Y', 3).outline();
    plank.shade('Y', 'O');
    plank.rows(37, Math.round(yc(38)) - 6, ['KKK', '.K.', '.K.', '.K.']);
    const crowd = part();
    frog(crowd, 8, 10, 'M', { up: true });
    frog(crowd, 4, 18, 'P', { look: 1 }); frog(crowd, 11, 15, 'O', { look: 1 });
    frog(crowd, 0, 25, 'R', { look: 1 }); frog(crowd, 7, 23, 'B', { look: 1 }); frog(crowd, 14, 20, 'G', { look: 1 });
    const flyer = part();
    frog(flyer, 32, 4, 'Y', { up: true, stand: true, wow: 'R' });
    s.px('W', [34, 15], [34, 16], [38, 15], [38, 16], [36, 16], [36, 17], [41, 13], [42, 12], [31, 18], [30, 17]);
    return s.draw(ful).draw(plank).draw(crowd).draw(flyer);
  }],

  ['roller coaster', () => {
    const s = scene(S, S, 'B');
    s.cloud(34, 9, 13, 'W').cloud(9, 41, 13, 'W').px('W', [1, 2], [2, 3], [3, 4], [8, 1], [9, 2], [14, 3], [15, 4]);
    const yr = (x) => Math.round(21 + 0.35 * x);
    for (const x of [5, 19, 33]) s.rect(x, yr(x) + 4, x + 1, 43, 'S').rect(x, yr(x) + 4, x, 43, 'W');
    s.line(6, yr(6) + 16, 19, yr(19) + 5, 'S').line(20, yr(20) + 12, 33, yr(33) + 5, 'S');
    for (let x = 0; x < S; x++) {
      s.px('W', [x, yr(x)]).px('S', [x, yr(x) + 1], [x, yr(x) + 4]);
      if (x % 4 === 1) s.px('S', [x, yr(x) + 2], [x, yr(x) + 3]);
    }
    const riders = part();
    frog(riders, 4, yr(9) - 18, 'G', { size: 'm', up: true, wow: 'U' });
    frog(riders, 16, yr(21) - 18, 'M', { size: 'm', up: true, wow: 'U' });
    frog(riders, 28, yr(33) - 18, 'Y', { size: 'm', up: true, wow: 'U' });
    const car = part().poly([[2, yr(2) - 10], [38, yr(38) - 10], [42, yr(42) - 7], [41, yr(41) - 3], [2, yr(2) - 3]], 'R').outline();
    car.shade('R', 'U', { depth: 2 });
    for (let x = 3; x <= 40; x++) if (car.get(x, yr(x) - 8) === 'R') car.set(x, yr(x) - 8, 'Y');
    car.px('W', [40, yr(40) - 7], [40, yr(40) - 6]);
    const wheels = part();
    for (const x of [8, 22, 36]) wheels.circ(x, yr(x) - 1.5, 1.7, 'K').px('S', [x, yr(x) - 2]);
    return s.draw(riders).draw(car).draw(wheels);
  }],

  ['pond party', () => {
    const s = scene(S, S, 'C');
    for (let x = 0; x < S; x++) s.rect(x, 0, x, 5 + Math.round(Math.sin(x / 3.2)), 'G').px('D', [x, 6 + Math.round(Math.sin(x / 3.2))]);
    s.rect(2, 0, 2, 5, 'N').rect(41, 0, 41, 5, 'N').curve([2, 0], [21.5, 5], [41, 0], 'K');
    ['R', 'Y', 'P', 'M', 'B', 'O', 'R'].forEach((c, i) => { const x = 5 + i * 5.3, y = Math.round(2.3 - ((x - 21.5) / 19.5) ** 2 * 2.3) + 1; s.rows(Math.round(x), y, [`${c}${c}${c}`, `.${c}.`]); });
    for (const [x, y] of [[21, 10], [2, 24], [38, 25], [22, 36], [9, 28], [33, 6]]) s.rect(x, y, x + 2, y, 'W');
    for (const [x, y] of [[20, 16], [3, 27], [40, 28], [12, 23], [31, 24], [24, 41]]) s.rect(x, y, x + 2, y, 'B');
    const floaty = (x, y, c, ring, stripe, look) => {
      const cx = x + 5, cy = y + 8, l = part();
      const r = part().ell(cx, cy, 8.4, 3.4, ring);
      if (stripe) r.where((px, py) => r.get(px, py) === ring && Math.floor((px - cx + 40.5) / 3) % 2 === 0, stripe);
      r.outline();
      l.draw(r);
      frog(l, x, y, c, { size: 'm', look });
      l.where((px, py) => py >= cy && r.get(px, py) !== null, '.');
      for (let py = cy; py < S; py++) for (let px = 0; px < S; px++) if (r.get(px, py) !== null) l.set(px, py, r.get(px, py));
      l.rows(x - 3, y + 6, ['.KK', `K${c}${c}`]).rows(x + 11, y + 6, ['KK.', `${c}${c}K`]);
      s.rect(cx - 6, cy + 5, cx + 6, cy + 5, 'W');
      return s.draw(l);
    };
    floaty(5, 8, 'G', 'R', 'W', 1); floaty(28, 9, 'O', 'B', 'W', -1);
    floaty(17, 21, 'P', 'Y', null, 0);
    floaty(3, 30, 'M', 'G', 'W', 1); floaty(29, 31, 'Y', 'M', 'W', -1);
    return s;
  }],
];
