// Rae Rabbit, second half: Bedroom rampage. 36 x 36.
// The bedroom where the toy rabbit Rae lives, and what she makes of it. Every
// wall is a different colour, so that the menu looks like a very loud nursery.
import { scene, layer } from './draw.mjs';
import { big, mid } from './rae-kit.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

// Skirting board and floorboards: the skirting is three rows ending on row y.
const floor = (s, y, { skirt = 'W', low = 'S', c = 'A', line = 'N', step = 3 } = {}) => {
  s.band(y - 2, y, skirt).band(y - 3, y - 3, 'K').band(y, y, low).band(y + 1, y + 1, 'K').band(y + 2, S - 1, c);
  for (let yy = y + 1 + step, k = 0; yy < S; yy += step, k++) s.band(yy, yy, line);
  for (let yy = y + 2, k = 0; yy < S; yy += step, k++) for (let x = 5 + (k % 2) * 7; x < S; x += 14) s.rect(x, yy, x, Math.min(S - 1, yy + step - 2), line);
  return s;
};

// A cheap tilt: slides column x down by col(x) pixels, and row y right by row(y).
const slide = (l, { col = () => 0, row = () => 0 }) => {
  const mid1 = part(), out = part();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.get(x, y) !== null) mid1.set(x, y + Math.round(col(x)), l.get(x, y));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (mid1.get(x, y) !== null) out.set(x + Math.round(row(y)), y, mid1.get(x, y));
  return out;
};

export const pictures = [
  ['patchwork quilt', () => {
    const s = scene(S, S, 'C');
    for (let x = 0; x < S; x += 6) s.rect(x, 0, x + 1, 35, 'W');
    floor(s, 29, { low: 'W', c: 'N', line: 'K' });
    // the rail: a pole with a knob at each end, on two feet
    const rail = part().rect(0, 4, 35, 6, 'A').rect(9, 26, 10, 33, 'A').rect(25, 26, 26, 33, 'A').rect(7, 33, 12, 34, 'A').rect(23, 33, 28, 34, 'A').outline().shade('A', 'N');
    const knobs = part().circ(1.5, 5, 2.3, 'A').circ(33.5, 5, 2.3, 'A').outline().shade('A', 'N').px('W', [1, 4], [33, 4]);
    // the patches, 8 x 7 each
    const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], STAR = ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.'];
    const FLOWER = ['..##..', '.####.', '##OO##', '##OO##', '.####.', '..##..'];
    const stamp = (map, a, b, dx = 0) => (u, v) => { const c = (map[v] || '')[u - dx]; return c === '#' ? b : c && c !== '.' ? c : a; };
    const spots = (a, b) => (u, v) => (((u === 1 || u === 2 || u === 5 || u === 6) && (v === 0 || v === 1 || v === 4 || v === 5)) || ((u === 3 || u === 4 || u === 0 || u === 7) && (v === 2 || v === 3)) ? b : a);
    const bars = (a, b) => (u) => (u % 4 < 2 ? a : b);
    const checks = (a, b) => (u, v) => (((u >> 1) + ((v + 1) >> 1)) % 2 ? a : b);
    const zig = (a, b) => (u, v) => ((v + Math.abs((u % 8) - 3.5) - 0.5) % 4 < 2 ? a : b);
    const slant = (a, b) => (u, v) => ((u + v) % 4 < 2 ? a : b);
    const P = [
      [bars('B', 'W'), checks('Y', 'R'), spots('G', 'W')],
      [stamp(HEART, 'M', 'R'), stamp(FLOWER, 'P', 'W', 1), zig('O', 'Y')],
      [checks('W', 'G'), stamp(STAR, 'B', 'Y'), spots('M', 'W')],
      [slant('O', 'Y'), stamp(HEART, 'W', 'R'), bars('P', 'M')],
    ];
    const sag = [0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 1, 1, 0, 0];
    const quilt = part();
    for (let x = 5; x <= 30; x++) {
      const low = 27 + sag[x - 5], u = x - 6;
      for (let y = 2; y <= low; y++) quilt.set(x, y, x === 5 || x === 30 || y >= low ? 'R' : P[Math.min(3, Math.floor(y / 7))][Math.min(2, Math.floor(u / 8))](u % 8, y >= 28 ? y - 21 : y % 7));
    }
    quilt.px('.', [5, 2], [30, 2]).outline();
    // the back half hangs a little lower, lining side out
    const back = part().rect(8, 20, 31, 30, 'P').px('.', [8, 30], [31, 30]).outline().px('W', [10, 30], [14, 30], [18, 30], [22, 30], [26, 30], [30, 30]);
    return s.draw(rail).draw(knobs).draw(back).draw(quilt);
  }],

  ['hobby horse', () => {
    const s = scene(S, S, 'G');
    for (let x = 1; x < S; x += 5) s.rect(x, 0, x, 35, 'D');
    floor(s, 29, { skirt: 'W', low: 'W' });
    const stick = part();
    capsule(stick, 22, 17, 27, 32, 1.2, 'A').outline().shade('A', 'N', { sides: 'r' });
    const wheel = part().circ(27.5, 32, 2.6, 'R').outline().rect(27, 31, 28, 32, 'Y');
    const h = part();
    h.circ(18, 9, 5.6, 'N').poly([[14, 4], [22, 6], [27, 19], [17, 19], [17, 15], [11, 18], [4, 16], [4, 11]], 'N').rrect(3, 10, 9, 17, 3, 'A');
    h.poly([[13, 5], [12, 0], [16, 4]], 'N').poly([[18, 4], [20, 0], [22, 5]], 'N').outline();
    h.edge('A', 'N', 'b', { against: 'K' });
    // the red bridle and its gold ring
    h.where((x, y) => (x === 10 || x === 11) && h.get(x, y) !== null && h.get(x, y) !== 'K', 'R').line(12, 13, 21, 12, 'R').line(21, 12, 23, 6, 'R').rect(18, 18, 26, 19, 'R').px('K', [18, 18]);
    h.rect(10, 12, 12, 14, 'Y').px('O', [11, 13]);
    // worried eye, raised brow, wobbly mouth
    h.rows(14, 7, ['.KKK.', 'KWWWK', 'KWKKK', 'KWKKK', '.KKK.']).px('K', [12, 6], [13, 5], [14, 5], [5, 12], [3, 16], [4, 15], [5, 15], [6, 15], [7, 16]);
    h.px('A', [13, 2], [13, 3], [20, 2], [20, 3], [19, 4]).px('N', [18, 16], [19, 16], [20, 16]);
    const mane = part();
    for (const [x, y] of [[24, 4], [26.5, 7], [28, 10.5], [29.5, 14], [30.5, 18]]) mane.circ(x, y, 2.4, 'Y');
    mane.outline().shade('Y', 'O').px('O', [24, 4], [25, 5], [27, 7], [28, 8], [28, 11], [29, 12], [30, 14], [30, 15], [31, 18], [30, 19]);
    const curl = part().rows(14, 0, ['.YY.', 'YYYY', 'YYY.', 'YY..', 'Y...']).outline().px('O', [16, 1], [15, 2], [15, 3]);
    // two beads of sweat
    s.draw(stick).draw(wheel).draw(mane).draw(h).draw(curl);
    return s.rows(6, 3, ['.C.', 'CWC', 'CCC']).rows(3, 6, ['.C.', 'CWC', 'CCC']);
  }],

  ['nesting dolls', () => {
    const s = scene(S, S, 'Y').dots('W', 6, 5, { x0: 2, y0: 2 });
    s.band(28, 28, 'K').band(29, 35, 'N').band(29, 31, 'A').band(32, 32, 'K').rect(8, 33, 8, 35, 'K').rect(20, 33, 20, 35, 'K').rect(32, 33, 32, 35, 'K');
    const doll = (cx, top, base, rx, hr, coat, dark) => {
      const l = part(), hy = top + hr, cy = (hy + base) / 2 + 2;
      l.circ(cx, hy, hr, coat).ell(cx, cy, rx, base - cy + 2.5, coat).where((x, y) => y > base, '.').outline();
      return crescent(l, coat, dark, cx, cy - 4, rx + 1.4, (base - top) / 2 + 3, 2);
    };
    const a = doll(7.5, 1, 31, 7, 6.1, 'R', 'U');
    a.rows(4, 3, ['..NNNN..', '.NNAANN.', 'NNAAAANN', 'NAKAAKAN', 'AAKAAKAA', 'AMMAAMMA', '.AARRAA.', '..AAAA..']);
    a.rect(1, 17, 14, 17, 'Y').rect(1, 18, 14, 18, 'K').ell(7.5, 25, 4.2, 5.2, 'W');
    a.rows(5, 21, ['.RRRR.', 'RRYYRR', 'RRYYRR', '.RRRR.', '..GG..', 'GGGGGG', '..GG..']);
    a.px('M', [3, 4], [2, 5], [2, 6]);
    // the middle one, opened: a cup below, and its top half knocked askew
    const whole = doll(20, 9, 31, 5.5, 5, 'B', 'V');
    whole.rows(17, 11, ['..NNN..', '.NNANN.', 'NAAAAAN', 'AKAAAKA', 'MKAAAKM', '.AAKAA.', '..AAA..']);
    const cup = whole.clone().where((x, y) => y < 22, '.').draw(part().ell(20, 22, 5.6, 1.7, 'N').outline().rect(16, 21, 24, 21, 'K'));
    const lid = part().circ(20.5, 8.5, 4.9, 'B').poly([[16, 10], [25, 10], [26.4, 16], [14.6, 13]], 'B');
    for (let x = 14; x <= 27; x++) { const low = 14 + Math.floor((x - 14) / 3); lid.rect(x, low + 1, x, 35, '.'); if (x < 27) lid.rect(x, low - 1, x, low, 'Y').set(x, low - 2, 'B'); }
    lid.outline();
    crescent(lid, 'B', 'V', 20, 10, 6, 7, 2).rows(17, 5, ['..NNN..', '.NNANN.', 'NAAAAAN', 'AKAAAKA', 'MAAAAAM', '.AAKAA.', '..AAA..']);
    cup.rows(18, 25, ['..W..', '.WWW.', 'WWYWW', '.WWW.', '..W..']);
    const c = doll(30.5, 18, 32, 4, 4.1, 'G', 'D');
    c.rows(28, 20, ['.NNNN.', 'NAAAAN', 'AKAAKA', 'MARRAM', '.AAAA.']).rect(28, 26, 33, 26, 'Y').px('W', [29, 28], [31, 28], [33, 28], [30, 30], [32, 30], [28, 30]);
    return s.draw(a).draw(cup).draw(lid).draw(c);
  }],

  ['unmade bed', () => {
    const s = scene(S, S, 'M');
    for (let x = 3; x < S; x += 6) s.rect(x, 0, x + 1, 35, 'W');
    const line = (x) => (x < 17 ? 24 - Math.floor(x / 2) : 16 + Math.floor((x - 17) / 2));
    for (let x = 0; x < S; x++) { const y = line(x); s.rect(x, y, x, 35, 'A').rect(x, y, x, y, 'K').rect(x, y - 2, x, y - 1, 'W').rect(x, y - 3, x, y - 3, 'K'); }
    s.where((x, y) => s.get(x, y) === 'A' && (x - 2 * y + 80) % 10 < 2, 'N');
    const at = (u, v, z = 0) => [2 + u + v, 18 + u / 2 - v / 2 - z];
    const head = part().poly([at(0, 0, 11), at(0, 13, 11), at(0, 13, -6), at(0, 0, -6)], 'R').outline();
    head.poly([at(0, 3, 9), at(0, 10, 9), at(0, 10, 4), at(0, 3, 4)], 'U');
    const base = part().poly([at(1, 0), at(19, 0), at(19, 0, -6), at(1, 0, -5)], 'R').poly([at(19, 0), at(19, 13), at(19, 13, -5), at(19, 0, -6)], 'U').outline();
    const mat = part().poly([at(1, 0, 2), at(1, 13, 2), at(19, 13, 2), at(19, 0, 2)], 'W').poly([at(1, 0, 2), at(19, 0, 2), at(19, 0, -2), at(1, 0, -2)], 'W').poly([at(19, 0, 2), at(19, 13, 2), at(19, 13, -2), at(19, 0, -2)], 'S').outline();
    mat.where((x, y) => mat.get(x, y) === 'W' && x < 21 && y > 19 + (x - 2) / 2, 'S');
    // the blanket: a tangled heap that slides off the long side on to the floor
    const b = part().poly([[12, 17], [15, 13], [19, 14], [22, 11], [28, 14], [30, 18], [26, 22], [22, 23], [20, 28], [21, 32], [15, 34], [11, 32], [12, 27], [10, 22]], 'B').outline();
    b.shade('B', 'V', { depth: 2 }).line(15, 18, 20, 21, 'V').line(20, 21, 18, 27, 'V').line(22, 14, 25, 18, 'V').line(14, 24, 15, 31, 'V').line(24, 18, 21, 20, 'V');
    b.px('Y', [13, 19], [17, 16], [17, 23], [23, 12], [12, 30], [18, 30], [20, 17], [27, 16], [16, 27]);
    const pillow = part().rrect(0, 27, 9, 33, 2, 'W').px('W', [0, 26], [9, 26], [0, 34], [9, 34]).outline().shade('W', 'S').px('M', [3, 28], [3, 29], [3, 30], [3, 31], [6, 28], [6, 29], [6, 30], [6, 31]);
    const ted = part().rows(23, 19, ['..AA...AA..', '..NNN.NNN..', '..NNNNNNN..', '..NAAAAAN..', '..NAAAAAN..', '.NNNAAANNN.', 'NNYYYYYYYNN', 'NN.NNNNN.NN', 'NNNNAAANNNN', 'AANAAKAANAA', '.NNNAAANNN.', '.NNKNNNKNN.', '.NNNNNNNNN.', '.NAN...NAN.', '.NN.....NN.']).outline();
    return s.draw(head).draw(base).draw(mat).draw(b).draw(pillow).draw(ted).px('K', [22, 29], [22, 33], [10, 27]);
  }],

  ['pop-up book', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('Y', 9, 4, { only: 'V', y1: 22 });
    s.band(28, 28, 'K').band(29, 35, 'N');
    const book = part().poly([[2, 27], [33, 27], [35, 34], [0, 34]], 'R').outline();
    const page = part().poly([[3, 23], [17, 25], [17, 33], [0, 31]], 'W').poly([[32, 23], [18, 25], [18, 33], [35, 31]], 'W').outline();
    page.poly([[4, 24], [17, 26], [17, 27], [3, 26]], 'G').poly([[31, 24], [18, 26], [18, 27], [32, 26]], 'G').rect(18, 26, 18, 33, 'S').line(17, 26, 17, 33, 'K');
    page.line(3, 29, 8, 30, 'S').line(10, 30, 15, 31, 'S').line(32, 29, 27, 30, 'S').line(25, 30, 20, 31, 'S');
    // the castle
    const cas = part().rect(8, 14, 17, 28, 'S').rect(8, 12, 9, 13, 'S').rect(12, 12, 13, 13, 'S').rect(16, 12, 17, 13, 'S').rect(4, 10, 8, 27, 'S').rect(16, 10, 20, 27, 'S').poly([[6, 3], [3, 9], [9, 9]], 'R').poly([[18, 3], [15, 9], [21, 9]], 'R').outline();
    cas.rect(4, 11, 4, 27, 'W').rect(16, 11, 16, 27, 'W').rect(9, 15, 9, 27, 'W').rect(6, 13, 6, 15, 'K').rect(18, 13, 18, 15, 'K');
    cas.rect(10, 22, 14, 28, 'K').px('S', [10, 22], [14, 22]).rect(11, 23, 13, 28, 'N').rect(12, 17, 12, 19, 'K').px('Y', [13, 25]);
    // two paper trees and the dragon
    const tree = part().rect(1, 26, 2, 29, 'N').poly([[1.5, 16], [-1, 21], [4, 21]], 'G').poly([[1.5, 20], [-2, 26], [5, 26]], 'G').outline();
    const wing = part().rows(29, 13, ['....KK.', '...KPPK', '..KPPPK', '.KPPKPK', 'KPPPKPK', 'KPPKPPK', '.KPKPK.', '..K.K..']);
    const d = part().ell(28.5, 22, 4.8, 5.4, 'G');
    capsule(d, 29, 19, 29.5, 11, 2.2, 'G');
    d.ell(28, 9, 3.8, 3.4, 'G').rrect(22, 9, 28, 12, 1, 'G').rect(24, 27, 26, 28, 'G').rect(30, 27, 32, 28, 'G').px('Y', [28, 5], [28, 4], [31, 6], [31, 5]);
    d.px('O', [32, 8], [33, 11], [32, 12], [33, 14], [32, 15], [33, 17]).outline().shade('G', 'D');
    d.ell(26, 22, 1.7, 4, 'Y').px('O', [25, 20], [26, 20], [27, 20], [25, 23], [26, 23], [27, 23]).rect(26, 7, 27, 9, 'W').rect(26, 8, 26, 9, 'K').px('K', [23, 10], [22, 12], [23, 12], [24, 12], [25, 11]);
    const fire = part().rows(16, 11, ['.O.O..', 'OOYOO.', 'OYYWYO', '.OYYO.', 'O.OO..']);
    s.draw(book).draw(page);
    for (const l of [cas, d, wing, fire, tree]) s.draw(l, 0, -2);
    return s;
  }],

  ['rae looks innocent', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 1, y0: 2 });
    // what is left of the robot
    const bot = part().rect(27, 2, 34, 8, 'S').rect(30, 0, 31, 1, 'R').outline().shade('S', 'V');
    bot.rect(28, 4, 29, 5, 'Y').rect(32, 4, 33, 5, 'Y').px('K', [29, 5], [32, 5], [29, 7], [30, 7], [31, 7], [32, 7]).px('W', [27, 2], [28, 2], [27, 3]);
    for (let y = 10; y < 18; y++) s.rect(y % 2 ? 29 : 31, y, y % 2 ? 31 : 33, y, 'K');
    const arm = part();
    capsule(arm, 3, 7, 3, 16, 1.2, 'S').rows(0, 2, ['SS..SS', 'SS..SS', 'SS..SS', '.SSSS.', '..SS..']).outline().px('W', [0, 2], [0, 3], [4, 2]);
    s.draw(bot).draw(arm);
    const halo = part();
    halo.where((x, y) => {
      const a = (-12 * Math.PI) / 180, dx = x - 15.5, dy = y - 4.5, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a);
      return (u / 8.2) ** 2 + (v / 3.4) ** 2 <= 1 && (u / 6) ** 2 + (v / 1.5) ** 2 > 1;
    }, 'Y').outline();
    s.draw(big({ mood: 'smug', part: 'bust' }), 1, 10).draw(halo);
    return s;
  }],

  ['bouncing on the bed', () => {
    const s = scene(S, S, 'C');
    for (let x = 0; x < S; x += 6) s.rect(x, 0, x, 35, 'B');
    s.band(31, 31, 'K').band(32, 35, 'A').band(34, 34, 'N');
    const frame = part().rect(1, 17, 3, 33, 'R').rect(32, 21, 34, 33, 'R').circ(2, 15, 1.9, 'O').circ(33, 19, 1.9, 'O').rect(3, 29, 32, 31, 'R').outline().shade('R', 'U');
    const mat = part();
    for (let x = 5; x <= 30; x++) { const d = Math.round(3.4 * Math.max(0, 1 - ((x - 17.5) / 9) ** 2)); mat.rect(x, 22 + d, x, 28, 'W'); }
    mat.outline().shade('W', 'S');
    for (let x = 7; x < 30; x += 4) mat.where((a, b) => (a === x) && mat.get(a, b) === 'W', 'M');
    // two pillows in flight, shedding feathers
    const pil = (x, y, tilt, c, lo) => {
      const l = part().rows(x, y, ['WWWWWWWW', 'WWWWWWWW', '.WWWWWW.', '.WWWWWW.', '.WWWWWW.', 'WWWWWWWW', 'WWWWWWWW']).swap('W', c).outline().shade(c, lo);
      return slide(l.rect(x + 2, y + 1, x + 2, y + 4, 'W').rect(x + 5, y + 1, x + 5, y + 4, 'W'), { col: (a) => (a - x - 3.5) * tilt });
    };
    s.draw(frame).draw(mat).draw(pil(1, 5, 0.34, 'M', 'U')).draw(pil(27, 3, -0.4, 'Y', 'O'));
    for (const [x, y] of [[7, 1], [2, 2], [28, 13], [32, 14], [30, 17]]) s.rows(x, y, ['.W', 'W.']);
    // the way she came up
    s.rect(14, 21, 14, 23, 'Y').rect(18, 21, 18, 24, 'Y').rect(22, 21, 22, 23, 'Y');
    s.draw(mid({ mood: 'happy', arms: 'up' }), 9, 1);
    return s;
  }],

  ['crayon on the wallpaper', () => {
    const s = scene(S, S, 'W');
    for (let x = 0; x < S; x += 5) s.rect(x, 0, x + 1, 35, 'C');
    s.band(29, 29, 'K').band(30, 31, 'Y').band(32, 32, 'K').band(33, 35, 'G');
    const r = part();
    // rabbit face, sun and spiral, in fat wobbly wax
    r.rows(1, 1, [
      '..RRR....RRR..',
      '.RR.RR..RR.R..',
      '.R...R..R..RR.',
      '.R...R..R...R.',
      '.RR..RR.RR..R.',
      '..R...RRR...R.',
      '..RR.......RR.',
      '.RR.........RR',
      '.R..RR...RR..R',
      'RR..RR...RR..R',
      'R.............R'.slice(0, 14),
      'R.....RRR....R',
      'RR..R..R...R.R',
      '.R..RR.R..RR.R',
      '.RR..RRRRRR.RR',
      '..RR.......RR.',
      '...RRRRRRRRR..',
    ]);
    r.rows(21, 1, [
      '....RR....',
      'R...R....R',
      '.R.....RR.',
      '...RRRR...',
      '..RR..RR..',
      'R.R....R.R',
      'RRR....R.R',
      '..RR..RR..',
      '...RRRR...',
      '.RR.....R.',
      'R....R...R',
    ]);
    r.rows(0, 19, ['..RRRRR..', '.R.....R.', 'R..RRR..R', 'R.R...R.R', 'R.R.R.R.R', 'R.R.RR..R', 'R..R...R.', '.R..RRR..', '..R......']);
    s.draw(r);
    const rae = mid({ mood: 'happy', arms: 'up' }), fist = part();
    s.draw(rae, 16, 15);
    // the crayon goes behind her fist
    const cr = part().rows(7, 20, ['.....KKKKKK..', '...KKURRRUKK.', '.KKRRURWWURKK', 'KRRRRURRRURRR', '.KKRRURRRURRR', '...KKUUUUURRR', '.....KKKKKKKK']);
    for (let y = 8; y <= 13; y++) for (let x = 2; x <= 5; x++) if (rae.get(x, y) !== null) fist.set(x + 16, y + 15, rae.get(x, y));
    s.draw(cr).draw(fist);
    // the ones she has finished with
    return s.draw(part().rect(2, 33, 7, 34, 'B').outline().px('W', [3, 33], [4, 33])).draw(part().rect(12, 34, 16, 35, 'M').outline());
  }],

  ["toys' tea party", () => {
    const s = scene(S, S, 'O').dots('Y', 6, 5, { x0: 2, y0: 1 });
    s.band(27, 27, 'K').band(28, 35, 'A').band(31, 31, 'N').band(35, 35, 'N');
    const wide = (l, x, y, px = 1) => l.rect(x, y, x + 2, y + 2, 'W').set(x + px, y + 1, 'K');
    const ted = part().ell(6.5, 23, 5.2, 6, 'N').circ(2.3, 7.5, 1.9, 'N').circ(10.7, 7.5, 1.9, 'N').circ(6.5, 12, 5.3, 'N').outline();
    ted.ell(6.5, 14.8, 2.6, 1.8, 'A'); wide(ted, 3, 9); wide(ted, 8, 9); ted.rect(6, 13, 7, 14, 'K').px('K', [5, 16], [6, 15], [7, 15], [8, 16]);
    const doll = part().poly([[14, 12], [21, 12], [24, 26], [11, 26]], 'M').circ(17.5, 8, 5, 'A').outline();
    wide(doll, 14, 7); wide(doll, 19, 7);
    const el = part().ell(29, 23, 5.2, 6, 'S').ell(24.5, 11, 2.6, 4.2, 'S').ell(33.5, 11, 2.6, 4.2, 'S').circ(29, 12, 4.8, 'S').outline();
    wide(el, 25, 9); wide(el, 30, 9);
    ted.rows(3, 19, ['RRR.RRR', 'RRRRRRR', 'RRR.RRR']);
    // yarn hair with a parting, two plaits
    doll.rows(12, 2, ['...RRRRRR...', '..RRRRRRRR..', '.RRRRRRRRRR.', '.RRRAAAARRR.', '.RR......RR.']);
    for (const x of [11, 23]) doll.rect(x, 6, x + 1, 15, 'R').px('Y', [x, 13], [x + 1, 13]);
    doll.px('R', [17, 11], [18, 11]).px('K', [16, 12], [17, 13], [18, 13], [19, 12]);
    // trunk, held very still
    const trunk = part().rect(28, 13, 30, 19, 'S').outline().px('K', [29, 15], [29, 17]);
    el.rect(24, 9, 24, 13, 'M').rect(34, 9, 34, 13, 'M');
    const table = part().ell(17.5, 27, 16, 3.4, 'B').rect(2, 27, 33, 30, 'B').rect(4, 31, 6, 34, 'N').rect(29, 31, 31, 34, 'N').outline();
    table.where((x, y) => y >= 28 && y <= 30 && table.get(x, y) === 'B' && (y < 30 || x % 4 < 2), 'W');
    const pot = part().ell(17.5, 23.5, 3.8, 3.2, 'W').rect(16, 19, 19, 20, 'W').rect(17, 18, 18, 18, 'R').rows(21, 21, ['..WW', '.WW.', 'WW..']).rows(11, 21, ['WWW', 'W..', 'WWW']).outline().shade('W', 'S');
    pot.rows(15, 22, ['R.RR', 'RRRR', '.RR.']);
    const cup = (x) => part().rect(x, 23, x + 3, 25, 'W').set(x + 4, 24, 'W').outline().shade('W', 'S').rect(x, 23, x + 3, 23, 'N');
    s.draw(doll).draw(ted).draw(el).draw(trunk).draw(table).draw(pot).draw(cup(5)).draw(cup(26));
    return s;
  }],

  ['wind-up mouse', () => {
    const s = scene(S, S, 'R');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 1, 35, 'U');
    floor(s, 27, { low: 'W' });
    const tail = part().curve([28, 26], [36, 27], [33, 20], 'M', 1.5).curve([33, 20], [30, 14], [35, 12], 'M', 1.5).outline();
    const key = part().rect(25, 7, 26, 14, 'Y').circ(22, 4.5, 3.4, 'Y').circ(29, 4.5, 3.4, 'Y').rect(23, 4, 28, 5, 'Y').outline();
    key.rect(21, 4, 22, 5, 'K').rect(29, 4, 30, 5, 'K').shade('Y', 'O').px('W', [20, 3], [21, 2], [27, 3], [28, 2]);
    const m = part().ell(18, 21, 11.6, 9, 'S').poly([[2, 23], [12, 14], [14, 28], [5, 28]], 'S').where((x, y) => y > 28, '.').outline();
    m.swap('S', 'V', (x, y) => x > 11 && ((x - 16) / 13) ** 2 + ((y - 19) / 9.4) ** 2 > 1);
    // plates, rivets and a very fixed stare
    m.curve([20, 12], [23, 20], [20, 28], 'K').px('W', [23, 15], [24, 19], [23, 24]);
    m.rows(7, 17, ['.KKK.', 'KWWWK', 'KWKKK', 'KWKKK', '.KKK.']).circ(3, 23, 1.6, 'M').px('W', [2, 22]).px('K', [5, 26], [6, 26], [7, 25], [9, 24], [10, 23], [11, 23], [9, 26], [10, 26], [11, 26]);
    const ear = part().circ(12.5, 11.5, 4.7, 'S').outline();
    crescent(ear, 'S', 'V', 12.5, 11.5, 4.9, 4.9, 1).circ(12.5, 11.5, 2.6, 'M').px('W', [9, 9], [10, 8]);
    const wheel = (x) => part().circ(x, 29.5, 3.2, 'Y').outline().shade('Y', 'O').rect(x - 0.5, 29, x + 0.5, 30, 'K');
    s.draw(tail).draw(key).draw(m).draw(ear).draw(wheel(10.5)).draw(wheel(23.5));
    return s.rect(32, 30, 35, 30, 'W').rect(30, 32, 34, 32, 'W').px('W', [15, 2], [16, 1], [17, 1], [33, 9], [34, 8], [34, 7]);
  }],

  ['toy tipper truck', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    floor(s, 29, { low: 'W' });
    const at = (u, v) => [10 + 0.82 * u - 0.57 * v, 25 - 0.57 * u - 0.82 * v];
    const under = part().rect(9, 25, 33, 28, 'S').outline(), ram = part().rect(20, 15, 21, 25, 'S').outline().rect(20, 15, 20, 25, 'W');
    // the load, sliding for the open end
    const brick = (x, y, c, w = 4, h = 3) => part().rect(x, y, x + w, y + h, c).outline().rect(x + 1, y + 1, x + w - 1, y + 1, 'W');
    const ball = (x, y, r, c) => part().circ(x, y, r, c).outline().px('W', [Math.round(x - r / 2), Math.round(y - r / 2)]);
    const load = part().draw(ball(18, 6, 2.6, 'M')).draw(brick(11, 6, 'G', 4, 5)).draw(ball(9, 13, 2.6, 'R'));
    const tip = part().poly([at(0, 0), at(17.5, 0), at(19.5, 8), at(-1, 8)], 'Y').outline().shade('Y', 'O', { depth: 2, sides: 'b' });
    for (const x of [9, 13, 17]) tip.where((a, b) => (a === x || a === x + 1) && tip.get(a, b) === 'Y' && [-2, -1, 1, 2].every((d) => 'YO'.includes(tip.get(a, b + d) || '.')), 'O');
    const cab = part().rrect(25, 14, 34, 27, 2, 'Y').outline().shade('Y', 'O').rect(28, 16, 33, 20, 'K').rect(29, 17, 33, 20, 'C').px('W', [29, 18], [30, 17], [29, 17]).rect(33, 24, 34, 25, 'W').rect(26, 23, 27, 23, 'O');
    const wheel = (x) => part().circ(x, 30.5, 4, 'K').circ(x, 30.5, 1.8, 'R').px('W', [x, 30]);
    s.draw(under).draw(ram).draw(load).draw(tip).draw(cab).draw(wheel(15)).draw(wheel(28));
    // what has landed so far
    s.draw(ball(4, 21, 1.8, 'M')).draw(brick(1, 25, 'R', 3, 3)).draw(ball(7.5, 27.5, 1.6, 'C')).draw(brick(0, 31, 'G', 4, 3)).draw(ball(8, 33, 1.9, 'M'));
    return s;
  }],

  ['sulking in the corner', () => {
    const s = scene(S, S, 'G');
    s.rect(18, 0, 35, 35, 'D').dots('Y', 6, 6, { x0: 3, y0: 3 });
    for (let x = 0; x < S; x++) { const y = 24 + Math.floor(Math.abs(x - 17.5) / 2); s.rect(x, y, x, 35, 'A').rect(x, y - 3, x, y - 1, 'W').set(x, y, 'K').set(x, y - 4, 'K'); }
    const stool = part().rect(9, 27, 26, 29, 'R').rect(10, 30, 11, 34, 'O').rect(24, 30, 25, 34, 'O').outline();
    // the cloud: grey fluff, crossed out in a fury
    const cloud = part();
    for (const [x, y, rx, ry] of [[10.5, 6, 3, 2.6], [14.5, 4, 3.2, 3], [20, 3.6, 3.6, 3], [25, 5.8, 3, 2.8], [17.5, 7, 7, 2]]) cloud.ell(x, y, rx, ry, 'S');
    cloud.outline();
    [[8, 6], [10, 5], [12, 7], [16, 3], [19, 7], [22, 4], [24, 7], [27, 5]].forEach(([x, y], k, all) => k && cloud.line(...all[k - 1], x, y, 'K'));
    s.draw(cloud).draw(stool).draw(mid({ mood: 'sad' }), 8, 11);
    for (const [x, y, f] of [[6, 16, 0], [4, 21, 0], [28, 16, 1], [30, 21, 1]]) s.rows(x, y, f ? ['C.', 'CC', '.C'] : ['.C', 'CC', 'C.']);
    s.draw(part().circ(3.5, 32, 2.5, 'O').outline().px('Y', [2, 31], [3, 30]).px('R', [5, 33], [4, 34], [5, 32]));
    return s;
  }],

  ['ambush from the toy box', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 20, x - 17.5) + Math.PI) / (2 * Math.PI)) * 24) % 2 === 0, 'O');
    const lid = part().poly([[8, 11], [27, 11], [31, 23], [4, 23]], 'N').outline().shade('N', 'A', { sides: 't' });
    const box = part().rect(5, 25, 30, 34, 'N').rect(4, 23, 31, 25, 'A').outline();
    box.rect(5, 26, 30, 26, 'K').rect(7, 28, 28, 33, 'B').rows(14, 28, ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '..YYY..', '.YY.YY.']).px('C', [7, 28], [8, 28], [9, 28], [7, 29], [7, 30], [23, 28], [24, 28], [25, 28]).rect(4, 25, 31, 25, 'N');
    s.draw(lid).draw(mid({ mood: 'angry', part: 'bust' }), 8, 4).draw(box);
    const ball = part().circ(4, 5, 3, 'R').outline().px('W', [2, 4], [3, 3]).line(4, 7, 6, 4, 'W');
    const block = slide(part().rows(1, 13, ['GGGGGGG', 'GWWWWWG', 'GWRWRWG', 'GWRRRWG', 'GWWRWWG', 'GWWWWWG', 'GGGGGGG']).outline(), { col: (x) => (4 - x) / 3 });
    const rocket = slide(part().rows(27, 1, ['...R...', '..RRR..', '..WWW..', '.WCCCW.', '.WCCCW.', '.WWWWW.', 'RRWWWRR', 'R.YYY.R']).outline(), { row: (y) => (4 - y) / 4 });
    const bear = part().rows(29, 14, ['M...M', 'MMMMM', 'MKMKM', 'MMWMM', '.MMM.', 'MMMMM', '.M.M.']).outline();
    return s.draw(ball).draw(block).draw(rocket).draw(bear);
  }],

  ['a very tight hug', () => {
    const s = scene(S, S, 'M');
    for (const [x, y] of [[1, 1], [30, 1], [1, 25], [5, 31], [30, 25], [27, 31]]) s.rows(x, y, ['W.W', 'WWW', '.W.']);
    s.draw(big({ mood: 'happy', arms: 'none' }), 1, 0);
    const p = part().circ(18, 23.5, 5.8, 'B').rect(14, 27, 22, 31, 'B').ell(18, 33.5, 7, 4, 'B').outline().shade('B', 'V');
    p.ell(18, 33.5, 4.4, 3.5, 'W').ell(18, 26, 3.6, 2.4, 'W').rect(16, 25, 20, 25, 'O').rect(17, 26, 19, 27, 'O').rect(17, 26, 19, 26, 'R');
    const fl = part();
    capsule(fl, 13, 28, 5, 25, 1.5, 'B'); capsule(fl, 23, 28, 31, 25, 1.5, 'B');
    fl.outline().shade('B', 'V', { sides: 'b' });
    const arms = part();
    capsule(arms, 9, 21, 8, 29, 1.6, 'A'); capsule(arms, 8, 29, 16, 32, 1.6, 'A'); capsule(arms, 27, 21, 28, 29, 1.6, 'A'); capsule(arms, 28, 29, 20, 32, 1.6, 'A');
    arms.outline().shade('A', 'N', { sides: 'b' });
    const eyes = part().circ(13.5, 22.5, 2.9, 'W').outline().draw(part().circ(22.5, 22.5, 2.9, 'W').outline()).px('K', [13, 22], [23, 22]);
    return s.draw(p).draw(arms).draw(fl).draw(eyes);
  }],

  ['rae asleep at last', () => {
    const s = scene(S, S, 'P').dots('M', 4, 5, { x0: 1, y0: 2 });
    const win = part().rect(4, 0, 31, 16, 'V').outline('N');
    win.rect(3, 0, 32, 0, 'N').px('W', [6, 3], [10, 5], [13, 2], [6, 8], [21, 4], [23, 2], [30, 9], [15, 5]).rows(26, 1, ['..YY.', '.YY..', 'YYY..', 'YYY.Y', '.YYYY', '..YY.']);
    win.rect(17, 0, 18, 16, 'N').rect(2, 0, 2, 16, 'K').rect(33, 0, 33, 16, 'K');
    const pillow = part().rrect(-2, 14, 37, 32, 4, 'W').outline().shade('W', 'S', { sides: 'r', depth: 2 });
    s.draw(win).draw(pillow).draw(big({ mood: 'asleep', part: 'head' }), 1, 7);
    s.swap('W', 'S', (x, y) => y > 15 && x < 7 && (s.get(x + 1, y) === 'K' || s.get(x + 2, y) === 'K'));
    const ted = part().circ(27, 17.5, 1.9, 'N').circ(34, 17.5, 1.9, 'N').circ(30.5, 22.5, 5.2, 'N').outline().ell(30.5, 24.5, 2.8, 1.8, 'A').rect(30, 23, 31, 23, 'K').px('K', [27, 21], [28, 22], [29, 21], [32, 21], [33, 22], [34, 21], [30, 25], [31, 25]).px('A', [27, 17], [34, 17]);
    const quilt = part().rect(0, 30, 35, 35, 'B').rect(0, 27, 35, 28, 'W').outline().rect(0, 28, 35, 28, 'R');
    for (const [x, y] of [[4, 32], [16, 32], [28, 32], [10, 34], [22, 34], [34, 34]]) quilt.twinkle(x, y, 'Y');
    return s.draw(ted).draw(quilt);
  }],
];
