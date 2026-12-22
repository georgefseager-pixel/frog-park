// Fraggle Friggle: the secret lair. 40 x 40. Comically evil, never frightening.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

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

// Leans a layer over: each column slides up one pixel for every `run` columns to the right of cx.
const slant = (l, cx, run) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, y - Math.round((x - cx) / run), l.g[y][x]);
  return out;
};

// A pointed flame standing on row `base` (or hanging from it with dir = -1).
function flame(l, cx, base, w, h, lean = 0, cols = ['R', 'O', 'Y'], dir = 1) {
  cols.forEach((c, i) => {
    const k = 1 - i * 0.34, ww = (w * k) / 2, hh = h * k * dir;
    l.poly([[cx - ww, base], [cx - ww, base - hh * 0.3], [cx + lean * k, base - hh], [cx + ww, base - hh * 0.3], [cx + ww, base]], c);
  });
  return l;
}

// A wall of bricks or panels: lines of `c` every `h` rows, with uprights every `w` columns, alternate rows offset.
function bricks(l, y0, y1, c, h = 6, w = 12, x0 = 3) {
  for (let y = y0 + h - 1, r = 0; y <= y1 + h - 1; y += h, r++) {
    if (y <= y1) l.rect(0, y, S - 1, y, c);
    for (let x = x0 + (r % 2 ? w / 2 : 0); x < S; x += w) l.rect(x, Math.max(y0, y - h + 1), x, Math.min(y1, y - 1), c);
  }
  return l;
}

export const pictures = [
  ['bomb', () => {
    const s = scene(S, S, 'P').stripes('U', 10, 3, { lean: 1 });
    s.band(33, 39, 'N').band(33, 33, 'A').ell(21, 36.5, 13, 1.8, 'K');
    s.px('A', [3, 36], [4, 36], [5, 37], [33, 38], [34, 38], [36, 36]);
    const body = part().circ(19.5, 22.5, 12.5, 'V').outline();
    body.shade('V', 'K', { depth: 2 }).arc(19.5, 22.5, 9.5, 9.5, 190, 260, 'B', 2).px('W', [11, 16], [12, 15], [11, 17]);
    // a wicked face
    body.poly([[11, 18.5], [17, 21.5], [17, 22.5], [12, 22.5]], 'R').poly([[28, 18.5], [22, 21.5], [22, 22.5], [27, 22.5]], 'R');
    body.px('Y', [15, 22], [24, 22], [14, 22], [25, 22]).px('K', [11, 17], [12, 18], [13, 18], [14, 19], [28, 17], [27, 18], [26, 18], [25, 19]);
    body.rows(13, 26, ['W.W.W.W.W.W.W.', 'WWWWWWWWWWWWWW', '.WWWWWWWWWWWW.', '..WWWWWWWWWW..']).px('K', [15, 27], [18, 27], [21, 27], [24, 27], [15, 28], [18, 28], [21, 28], [24, 28]);
    body.px('S', [16, 29], [17, 29], [19, 29], [20, 29], [22, 29], [23, 29], [25, 28], [14, 28]);
    const cap = part().rect(16, 7, 23, 10, 'S').outline().px('W', [16, 7], [17, 7], [16, 8]).rect(22, 7, 23, 10, 'V').rect(16, 10, 23, 10, 'V');
    const fuse = part().curve([19.5, 6], [20, 1], [27, 3], 'N', 1.6).curve([27, 3], [30, 4], [31, 7], 'N', 1.6).outline();
    fuse.px('A', [20, 3], [21, 2], [23, 2], [25, 2], [28, 3]);
    const spark = part().rows(27, 3, ['....Y....', '.Y..Y..Y.', '..Y.O.Y..', '...OOO...', 'YYOOWOOYY', '...OOO...', '..Y.O.Y..', '.Y..Y..Y.', '....Y....']).px('W', [31, 6], [30, 7], [32, 7], [31, 8]);
    spark.px('Y', [37, 3], [25, 12], [36, 13]).px('O', [38, 9], [24, 9]);
    return s.draw(fuse).draw(body).draw(cap).draw(spark);
  }],

  ['disguise', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3; y < S; y += 8) for (let x = 3 + (((y - 3) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('O', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    const brows = part().poly([[4, 8], [16, 5], [17, 8], [5, 11]], 'N').mirror(19.5).outline();
    brows.px('A', [6, 8], [8, 7], [10, 7], [12, 6], [14, 6], [33, 8], [31, 7], [29, 7], [27, 6], [25, 6]);
    const glass = part().circ(10.5, 16.5, 7.5, 'K').circ(10.5, 16.5, 5.5, 'C').mirror(19.5).rect(17, 14, 22, 15, 'K');
    glass.poly([[6, 15], [10, 11], [12, 11], [6, 17]], 'W').poly([[25, 15], [29, 11], [31, 11], [25, 17]], 'W').outline('K');
    glass.edge('C', 'B', 'br', { against: 'K' });
    const nose = part().ell(19.5, 22, 4.6, 6, 'A').ell(19.5, 25.5, 5.6, 3, 'A').outline();
    nose.shade('A', 'O', { depth: 2 }).glint(17, 19, 'W', 3).px('N', [17, 27], [18, 27], [21, 27], [22, 27]);
    const tash = part().ell(13, 32, 7.5, 3.6, 'K').poly([[3, 29], [8, 30], [6, 34]], 'K').mirror(19.5).rect(17, 29, 22, 31, 'K').outline('K');
    tash.curve([7, 31], [12, 29], [17, 31], 'S', 1).curve([32, 31], [27, 29], [22, 31], 'S', 1);
    return s.draw(brows).draw(glass).draw(tash).draw(nose);
  }],

  ['big red button', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3; y < S; y += 8) for (let x = 3 + (((y - 3) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('D', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    s.ell(21, 37, 17, 2.2, 'D');
    const base = part().ell(19.5, 26, 16.5, 6, 'Y').rect(3, 26, 36, 32, 'Y').ell(19.5, 32, 16.5, 5.6, 'Y').outline();
    base.where((x, y) => base.get(x, y) === 'Y' && ((x - 19.5) / 16.5) ** 2 + ((y - 26) / 6) ** 2 > 1 && (x + y) % 8 < 4, 'K');
    base.where((x, y) => base.get(x, y) === 'Y' && ((x - 19.5) / 16.5) ** 2 + ((y - 26) / 6) ** 2 <= 1, 'S');
    base.arc(19.5, 26.5, 16.5, 6, 0, 180, 'K').edge('S', 'W', 'tl', { against: 'K' }).ell(19.5, 26, 12.5, 4.4, 'V');
    base.where((x, y) => base.get(x, y) === 'Y' && x > 30, 'O');
    const dome = part().where((x, y) => y <= 23 && ((x - 19.5) / 11) ** 2 + ((y - 23) / 11) ** 2 <= 1, 'R').ell(19.5, 23, 11, 3.6, 'R').outline();
    dome.shade('R', 'U', { depth: 2 }).arc(19.5, 22, 8.5, 7.6, 195, 262, 'M', 2).px('W', [12, 17], [13, 16], [12, 18]);
    // a certain somebody cannot resist
    const hand = part().rect(23, 0, 30, 1, 'P').rect(23, 2, 30, 3, 'W').outline();
    hand.px('V', [29, 0], [30, 0], [29, 1], [30, 1]).px('S', [29, 2], [30, 2], [29, 3], [30, 3]);
    const fist = part().rrect(23, 5, 30, 9, 2, 'K').rect(24, 4, 29, 4, 'K').rect(24, 10, 26, 12, 'K').circ(25, 13, 1.8, 'K').circ(22.6, 7.5, 1.6, 'K');
    fist.px('V', [24, 5], [25, 5], [26, 5], [24, 6], [24, 11], [24, 12]).px('K', [28, 10], [29, 10]).px('V', [27, 9], [29, 9]);
    return s.draw(base).draw(dome).draw(hand).draw(fist).px('W', [20, 9], [18, 7], [30, 13], [32, 11]);
  }],

  ['magnet', () => {
    const s = scene(S, S, 'W');
    for (let i = 4; i < S; i += 7) s.rect(i, 0, i, 39, 'C').rect(0, i, 39, i, 'C');
    const m = part().circ(19.5, 15, 14, 'R').rect(0, 15, 39, 39, '.').rect(5.5, 15, 33, 26, 'R').circ(19.5, 15, 6.6, '.').rect(13, 15, 26, 30, '.');
    m.outline();
    m.where((x, y) => m.get(x, y) === 'R' && y >= 21, 'S').shade('R', 'U', { depth: 2 }).shade('S', 'V', { depth: 1 });
    m.rect(6, 20, 12, 20, 'K').rect(27, 20, 33, 20, 'K').arc(19.5, 15, 11.6, 11.6, 188, 262, 'M', 2).px('W', [7, 22], [8, 22], [7, 23], [28, 22], [29, 22], [28, 23], [8, 11], [9, 10]);
    // the pull
    const zap = part().rows(3, 28, ['.O.', 'OO.', '.OO', '.O.']).rows(34, 28, ['.O.', '.OO', 'OO.', '.O.']).rows(14, 28, ['O.', '.O', 'O.']).rows(24, 28, ['.O', 'O.', '.O']);
    // a nut, a bolt, a cog, a coin and somebody's key on their way up
    const bits = part();
    bits.rows(16, 22, ['.SSSSSS.', 'SSS..SSS', 'SSS..SSS', '.SSSSSS.']);
    bits.rows(5, 32, ['SSSSS', 'SSSSS', '.SSS.', '.SSS.', '.SSS.', '.SSS.']);
    bits.rows(28, 30, ['..YY.', '..Y..', '..YY.', '..Y..', '.YYY.', 'YY.YY', 'YY.YY', '.YYY.']);
    bits.rows(18, 31, ['S.SS.S', '.SSSS.', 'SS..SS', 'SS..SS', '.SSSS.', 'S.SS.S']);
    bits.circ(13, 35, 2.4, 'Y');
    bits.outline();
    bits.px('O', [14, 36], [13, 37], [14, 35], [31, 36], [32, 35], [31, 37]).px('V', [9, 33], [8, 36], [8, 37], [9, 32], [23, 23], [23, 24], [23, 34], [22, 35]).px('W', [12, 34], [5, 32], [6, 32], [17, 22], [18, 22]);
    s.draw(m).draw(zap).draw(bits);
    return s.px('B', [10, 31], [10, 32], [3, 34], [3, 35], [36, 33], [36, 34], [25, 31], [25, 32], [16, 37], [16, 38], [33, 30]);
  }],

  ['money bag', () => {
    const s = scene(S, S, 'M');
    s.dots('W', 10, 9, { x0: 4, y0: 4, y1: 28 }).twinkle(5, 12, 'W').twinkle(34, 6, 'W').twinkle(35, 24, 'W');
    s.band(32, 39, 'V').band(32, 32, 'K');
    // banknotes fanned out behind the bag
    const notes = part().poly(turn([[22, 8], [36, 8], [36, 16], [22, 16]], 29, 12, 28), 'G').outline();
    notes.poly(turn([[24, 10], [34, 10], [34, 14], [24, 14]], 29, 12, 28), 'D');
    const notes2 = part().poly(turn([[22, 3], [36, 3], [36, 11], [22, 11]], 29, 7, 8), 'G').outline();
    notes2.poly(turn([[24, 5], [34, 5], [34, 9], [24, 9]], 29, 7, 8), 'D').circ(29, 7, 1.6, 'G');
    const bag = part().ell(19.5, 24, 13, 11, 'A').rect(0, 34, 39, 39, '.').rect(10, 32, 29, 33, 'A').poly([[14, 14], [16, 9], [23, 9], [25, 14]], 'A');
    bag.poly([[13, 9], [12, 4], [16, 6], [19.5, 3], [23, 6], [27, 4], [26, 9]], 'A').outline();
    bag.shade('A', 'N', { depth: 2 }).px('N', [16, 6], [17, 7], [22, 6], [23, 7], [19, 5], [20, 6], [11, 20], [12, 22], [28, 18]);
    bag.arc(19.5, 24, 10.5, 8.6, 195, 250, 'W').px('W', [9, 21]);
    // a red ribbon round the neck
    bag.rect(14, 10, 25, 12, 'R').rect(14, 12, 25, 12, 'U').px('K', [14, 9], [25, 9], [14, 13], [25, 13]);
    // the mark of gold on the front
    bag.circ(19.5, 23.5, 5.6, 'K').circ(19.5, 23.5, 4.6, 'Y').arc(19.5, 23.5, 4.6, 4.6, -40, 120, 'O').arc(19.5, 23.5, 2.6, 2.6, 0, 360, 'O').px('W', [16, 21], [17, 20], [16, 22]);
    const bow = part().rows(24, 10, ['RR...', 'RRR..', '.RRR.', '.RR.R', 'RR..R']).outline();
    const coins = part();
    for (const y of [36, 34, 32, 30]) coins.ell(5, y, 4, 1.5, 'Y');
    coins.ell(33, 36, 4, 1.5, 'Y').ell(34.5, 34, 4, 1.5, 'Y').circ(27.5, 34.5, 3, 'Y').ell(13, 37, 3.6, 1.4, 'Y');
    coins.outline();
    coins.shade('Y', 'O').px('W', [3, 29], [4, 29], [26, 33], [26, 32], [32, 33], [11, 36]).px('K', [1, 34], [9, 34], [1, 32], [9, 32], [1, 36], [9, 36]).px('O', [28, 35], [27, 36]);
    return s.draw(notes).draw(notes2).draw(bag).draw(bow).draw(coins);
  }],

  ['ray gun', () => {
    const s = scene(S, S, 'D');
    s.circ(20.5, 17.5, 16.5, 'G');
    s.px('W', [2, 2], [37, 3], [38, 31], [1, 30], [22, 37], [33, 37]).twinkle(36, 35, 'Y').twinkle(3, 36, 'Y').px('Y', [1, 9], [38, 12]);
    const gun = part();
    gun.poly([[8, 23], [17, 23], [15, 37], [6, 37]], 'N');
    gun.rect(22, 14, 23, 20, 'S').rect(24, 10, 25, 24, 'Y').rect(27, 12, 28, 22, 'Y').rect(30, 14, 31, 20, 'Y').rect(32, 16, 34, 17, 'S');
    gun.rect(26, 15, 26, 19, 'S').rect(29, 15, 29, 19, 'S');
    gun.rect(12, 7, 13, 10, 'S');
    gun.ell(12.5, 17, 10, 7.5, 'R');
    gun.outline();
    gun.shade('R', 'U', { depth: 2 }).shade('Y', 'O').shade('N', 'K').edge('S', 'W', 't', { against: 'K' });
    gun.arc(12.5, 17, 7.6, 5.4, 195, 262, 'W').px('W', [6, 13]);
    gun.rrect(8, 15, 18, 20, 2, 'K').rect(9, 16, 17, 19, 'C').rect(9, 18, 17, 19, 'B').px('W', [10, 16], [11, 16], [12, 16], [10, 17]).px('K', [13, 18], [14, 17], [15, 18], [16, 17]);
    gun.px('S', [8, 26], [9, 26], [10, 26], [8, 29], [9, 29], [7, 32], [8, 32], [9, 32]).rect(6, 36, 15, 37, 'S').px('W', [6, 36], [7, 36]);
    gun.arc(19.5, 24, 3.5, 4, -10, 170, 'K').px('K', [19, 25], [19, 26], [18, 27]);
    const ball = part().circ(12.5, 5, 2.2, 'Y').circ(36, 16.5, 1.8, 'C').outline().px('W', [11, 4], [35, 16]).px('O', [14, 6], [13, 7]).px('B', [37, 17], [36, 18]);
    s.draw(gun).draw(ball);
    return s.px('Y', [39, 16], [39, 17], [38, 13], [39, 12], [38, 20], [39, 21], [36, 12], [36, 21]);
  }],

  ['rocket', () => {
    const s = scene(S, S, 'C');
    s.cloud(33, 9, 11, 'W').cloud(4, 20, 9, 'W').rect(29, 10, 37, 10, 'B').rect(1, 21, 7, 21, 'B');
    const tower = part().rect(3, 6, 4, 39, 'U').rect(9, 6, 10, 39, 'U').rect(3, 6, 10, 7, 'U');
    for (let y = 8; y < 36; y += 6) tower.line(5, y, 8, y + 3, 'U').line(8, y + 3, 5, y + 5, 'U');
    tower.rect(11, 14, 13, 15, 'U').rect(11, 22, 13, 23, 'U').px('R', [3, 5], [4, 5], [3, 4], [4, 4]);
    const r = part().rrect(14, 9, 25, 27, 1, 'W');
    r.where((x, y) => y <= 10 && ((x - 19.5) / 6.3) ** 2 + ((y - 11) / 10) ** 2 <= 1, 'R');
    r.poly([[14, 19], [8, 28], [8, 30], [14, 28]], 'R').poly([[25, 19], [31, 28], [31, 30], [25, 28]], 'R');
    r.poly([[16, 28], [23, 28], [24, 30], [15, 30]], 'S');
    r.outline();
    r.shade('W', 'S', { depth: 2 }).shade('R', 'U').px('W', [17, 4], [17, 5], [16, 6], [16, 7]);
    r.rect(14, 11, 25, 11, 'K').rect(14, 23, 25, 24, 'Y').px('K', [14, 23], [15, 23], [18, 23], [19, 23], [22, 23], [23, 23], [16, 24], [17, 24], [20, 24], [21, 24], [24, 24], [25, 24]);
    r.rect(19, 25, 20, 27, 'R').px('V', [22, 29], [23, 29], [23, 30], [24, 30], [21, 30], [22, 30]).px('V', [15, 13], [15, 20], [15, 26], [24, 13]);
    // somebody is looking out of the window
    r.circ(19.5, 17, 4.6, 'K').circ(19.5, 17, 3.6, 'Y').rows(17, 15, ['KK..KK', 'RK..KR']).where((x, y) => y >= 17 && y <= 21 && r.get(x, y) === 'Y', 'K').px('W', [17, 14], [18, 14]);
    const fire = part();
    flame(fire, 19.5, 31, 9, 9, 0, ['R', 'O', 'Y'], -1);
    fire.px('W', [19, 32], [20, 32]);
    const puff = part();
    for (const [x, y, rr] of [[6, 36, 5], [13, 37, 4], [33, 36, 5], [26, 37, 4], [19.5, 39, 4], [1, 33, 3], [38, 33, 3]]) puff.circ(x, y, rr, 'W');
    puff.px('S', [5, 38], [6, 38], [7, 39], [12, 39], [13, 39], [33, 38], [34, 38], [27, 39], [26, 39], [1, 35], [38, 35], [9, 36], [30, 36]);
    return s.draw(tower).draw(puff).draw(fire).draw(r);
  }],

  ['frog face', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 21, x - 19.5) + Math.PI) / (Math.PI * 2)) * 16 + 0.5) % 2 === 0, 'O');
    const coat = part().poly([[0, 39], [1, 25], [8, 31], [14, 36], [25, 36], [31, 31], [38, 25], [39, 39]], 'P').outline();
    coat.swap('P', 'V', (x, y) => x >= 37 || y >= 38).px('M', [2, 27], [2, 28], [3, 29], [2, 29], [3, 30], [2, 30]).rect(16, 36, 23, 39, 'W').circ(19.5, 38, 1.8, 'R').px('Y', [17, 37], [22, 37], [17, 39], [22, 39]).px('S', [16, 36], [23, 36], [16, 37], [23, 37]);
    const f = part().ell(19.5, 22, 16, 10.5, 'V').circ(11, 11, 6.4, 'V').circ(28, 11, 6.4, 'V').outline();
    f.edge('V', 'B', 'tl', { against: 'K', depth: 1 }).swap('V', 'K').swap('B', 'V').swap('V', 'K', (x, y) => x >= 16 && x <= 23 && y >= 10);
    // red eyes under heavy, slanting lids
    const eyes = part().rows(6, 8, ['RRR.......', 'RRRRR.....', 'RWWRRRR...', 'RWRRKKRRR.', '.RRRKKRRRR', '.RRRRRRRRU', '..RRRRRUU.', '...UUUU...']).mirror(19.5);
    f.draw(eyes).px('S', [7, 6], [8, 5], [9, 5], [24, 6], [25, 5], [26, 5], [5, 9]).px('V', [17, 19], [22, 19], [17, 20], [22, 20]);
    f.ell(6.5, 22.5, 2.6, 1.7, 'M').ell(32.5, 22.5, 2.6, 1.7, 'M');
    // mwahaha
    const top = (x) => 22.5 + 2 * (1 - ((x - 19.5) / 11) ** 2), bot = (x) => 22.5 + 8.5 * (1 - ((x - 19.5) / 11) ** 2);
    f.where((x, y) => Math.abs(x - 19.5) <= 11 && y >= top(x) && y <= bot(x), 'U');
    f.where((x, y) => f.get(x, y) === 'U' && y <= top(x) + 2.2, 'W');
    f.ell(19.5, 30, 4.4, 2, 'M').px('R', [19, 29], [20, 29], [19, 30], [20, 30]);
    for (const x of [13, 16, 23, 26]) f.where((xx, y) => xx === x && f.get(xx, y) === 'W', 'K');
    return s.draw(coat).draw(f);
  }],

  ['vault door', () => {
    const s = scene(S, S, 'R');
    bricks(s, 0, 35, 'U', 6, 12, 3);
    s.band(36, 39, 'A').band(36, 36, 'K').px('N', [4, 38], [5, 38], [12, 37], [13, 37], [28, 38], [29, 38], [35, 37], [20, 38], [21, 38]);
    const hinge = part().rect(0, 10, 5, 14, 'V').rect(0, 25, 5, 29, 'V').outline().px('S', [1, 10], [2, 10], [1, 25], [2, 25]);
    const door = part().circ(19.5, 18.5, 16.5, 'V').outline();
    door.arc(19.5, 18.5, 15.6, 15.6, 195, 255, 'B').circ(19.5, 18.5, 14.5, 'K').circ(19.5, 18.5, 13.6, 'S').shade('S', 'V', { depth: 2 }).arc(19.5, 18.5, 13, 13, 180, 270, 'W');
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26, x = Math.round(19.5 + Math.cos(a) * 11.4), y = Math.round(18.5 + Math.sin(a) * 11.4); door.px('K', [x, y]).px('W', [x - 1, y - 1]); }
    door.circ(19.5, 18.5, 9.2, 'V').circ(19.5, 18.5, 8.2, 'S').arc(19.5, 18.5, 7.6, 7.6, 180, 270, 'W');
    // the wheel: a ring with four spokes
    const wheel = part().circ(19.5, 18.5, 7, 'Y').circ(19.5, 18.5, 4.9, '.').rect(19, 12, 20, 25, 'Y').rect(13, 18, 26, 19, 'Y').circ(19.5, 18.5, 2.4, 'Y').outline();
    wheel.shade('Y', 'O').circ(19.5, 18.5, 1, 'K').px('W', [15, 13], [14, 14], [14, 15], [16, 12], [18, 17]);
    wheel.where((x, y) => wheel.get(x, y) === 'K' && (x - 19.5) ** 2 + (y - 18.5) ** 2 < 4.6 ** 2 && (x - 19.5) ** 2 + (y - 18.5) ** 2 > 3.6 ** 2 && Math.abs(x - 19.5) > 1.6 && Math.abs(y - 18.5) > 1.6, 'S');
    return s.draw(hinge).draw(door).draw(wheel);
  }],

  ['dynamite', () => {
    const s = scene(S, S, 'G').stripes('D', 12, 4, { lean: 1, y1: 34 });
    s.band(35, 39, 'N').band(35, 35, 'A').ell(21, 37, 15, 1.6, 'K');
    const wires = part().arc(14.5, 5, 5, 4, 180, 360, 'K').arc(24.5, 5, 5, 4, 180, 360, 'K').px('Y', [14, 1], [15, 1], [24, 1], [25, 1]);
    const sticks = part();
    for (const x of [5, 15, 25]) sticks.rect(x, 7, x + 8, 35, 'R');
    sticks.outline();
    for (const x of [5, 15, 25]) sticks.rect(x + 6, 7, x + 8, 35, 'U').rect(x + 1, 9, x + 1, 33, 'M').rect(x, 7, x + 8, 8, 'A').px('N', [x + 7, 7], [x + 8, 7], [x + 7, 8], [x + 8, 8]).px('K', [x + 4, 6], [x + 4, 5]);
    sticks.rect(5, 11, 33, 12, 'K').rect(5, 31, 33, 32, 'K').px('S', [6, 11], [7, 11], [16, 11], [17, 11], [26, 11], [27, 11], [6, 31], [7, 31], [26, 31], [27, 31]);
    // an alarm clock with two bells (ticks, no numbers)
    const bells = part().circ(13.5, 14.5, 3, 'Y').circ(25.5, 14.5, 3, 'Y').rect(19, 12, 20, 14, 'S').rect(13, 29, 14, 31, 'S').rect(25, 29, 26, 31, 'S').outline();
    bells.shade('Y', 'O').px('W', [12, 13], [24, 13]);
    const clock = part().circ(19.5, 22, 8.4, 'Y').outline();
    clock.shade('Y', 'O', { depth: 1 }).circ(19.5, 22, 6.6, 'W').arc(19.5, 22, 6.6, 6.6, -30, 110, 'S');
    clock.px('K', [19, 16], [20, 16], [19, 28], [20, 28], [14, 22], [25, 22], [14, 21], [25, 21], [16, 18], [23, 18], [16, 25], [23, 25]);
    clock.line(19.5, 22, 19.5, 18, 'K').line(19, 22, 19, 18, 'K').line(20, 22, 23, 23, 'K').line(19, 22, 15, 26, 'R').px('R', [19, 22], [20, 22]).px('W', [14, 17], [15, 16]);
    return s.draw(wires).draw(sticks).draw(bells).draw(clock);
  }],

  ['moustache', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3; y < S; y += 8) for (let x = 3 + (((y - 3) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('W', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    // a very ordinary blue suit
    const suit = part().poly([[2, 39], [5, 33], [34, 33], [37, 39]], 'B').outline();
    suit.shade('B', 'V', { depth: 2 }).poly([[14, 33], [25, 33], [19.5, 39]], 'W').poly([[18, 34], [21, 34], [22, 39], [17, 39]], 'R').px('U', [21, 36], [21, 37], [22, 38], [22, 39]).px('K', [13, 34], [12, 35], [26, 34], [27, 35]);
    const f = part().ell(19.5, 23, 14.5, 9.5, 'V').circ(11.5, 14, 5.6, 'V').circ(27.5, 14, 5.6, 'V').outline();
    f.edge('V', 'B', 'tl', { against: 'K', depth: 1 }).swap('V', 'K').swap('B', 'V');
    // big innocent eyes, looking sideways
    for (const cx of [11.5, 27.5]) f.circ(cx, 14.5, 3.8, 'W').circ(cx + 1, 15, 2.5, 'R').rect(cx + 0.5, 14, cx + 1.5, 16, 'K').px('W', [cx - 0.5, 13]);
    f.ell(6.5, 23, 2.2, 1.5, 'M').ell(32.5, 23, 2.2, 1.5, 'M').px('S', [8, 9], [9, 9], [24, 9], [25, 9]);
    const hat = part().ell(19.5, 8, 7.5, 6.6, 'N').rect(0, 9, 39, 39, '.').rrect(9, 8, 30, 10, 1, 'N').outline();
    hat.shade('N', 'K', { depth: 1 }).rect(13, 6, 26, 7, 'R').arc(19.5, 8, 5.4, 4.8, 200, 260, 'A').px('U', [25, 7], [26, 7], [26, 6]);
    // the moustache: two fat curls of ginger
    const tash = part();
    capsule(tash, 17, 26, 9, 27.5, 3, 'O'); capsule(tash, 9, 27.5, 4.5, 24, 1.8, 'O'); tash.circ(4.5, 22.5, 1.7, 'O');
    tash.mirror(19.5).outline();
    tash.shade('O', 'R', { depth: 1 }).px('Y', [10, 25], [11, 25], [12, 25], [13, 24], [14, 24], [25, 24], [26, 24], [27, 25], [28, 25], [4, 22], [35, 22]).px('K', [19, 24], [20, 24], [19, 25], [20, 25]);
    tash.px('R', [12, 28], [14, 29], [16, 28], [23, 28], [25, 29], [27, 28]);
    const drop = part().rows(35, 12, ['.C.', '.C.', 'CCC', 'CWC', '.C.']).outline('B');
    return s.draw(suit).draw(f).draw(hat).draw(tash).draw(drop);
  }],

  ['diamond', () => {
    const s = scene(S, S, 'V');
    s.circ(19.5, 13, 15.5, 'B');
    s.band(33, 39, 'U').band(33, 33, 'K');
    for (let x = 3; x < S; x += 9) s.rect(x, 36, x + 4, 36, 'P');
    // three beams, and the boxes they come from
    const beams = part().line(1, 7, 38, 25, 'R').line(38, 5, 1, 27, 'R');
    s.draw(beams);
    const stand = part().rect(13, 27, 26, 37, 'S').rect(11, 25, 28, 27, 'S').rect(11, 36, 28, 38, 'S').outline();
    stand.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'l', { against: 'K' }).rect(11, 27, 28, 27, 'V').rect(16, 29, 16, 34, 'V').rect(20, 29, 20, 34, 'V').rect(24, 29, 24, 34, 'V');
    const cushion = part().ell(19.5, 23.5, 7, 2, 'P').outline();
    cushion.shade('P', 'U').px('Y', [12, 24], [27, 24], [11, 25], [28, 25]).px('M', [15, 22], [16, 22]);
    // the gem: facets told apart by colour alone
    const T = [[11, 2], [17, 2], [22, 2], [28, 2]], G = [[6, 8], [13, 8], [19.5, 8], [26, 8], [33, 8]], tip = [19.5, 22];
    const gem = part().poly([T[0], T[3], G[4], tip, G[0]], 'C').outline();
    gem.poly([T[0], G[0], G[1]], 'W').poly([T[1], G[1], G[2]], 'W').poly([T[1], T[2], G[2]], 'C').poly([T[2], G[2], G[3]], 'B').poly([T[3], G[3], G[4]], 'B').poly([T[2], T[3], G[3]], 'C');
    gem.poly([[6, 9], [13, 9], tip], 'C').poly([[13, 9], [19.5, 9], tip], 'W').poly([[19.5, 9], [26, 9], tip], 'C').poly([[26, 9], [33, 9], tip], 'B');
    gem.where((x, y) => gem.get(x, y) === 'K' && y > 2 && y < 21 && gem.get(x - 1, y) !== null && gem.get(x + 1, y) !== null && x > 7 && x < 32 && y !== 9, 'C');
    gem.rect(8, 9, 31, 9, 'V').px('W', [9, 10], [10, 11], [11, 12], [12, 3], [13, 3]);
    const front = part().line(1, 31, 38, 36, 'R');
    const box = part().rect(0, 5, 1, 9, 'S').rect(38, 3, 39, 7, 'S').rect(0, 25, 1, 29, 'S').rect(38, 23, 39, 27, 'S').rect(0, 29, 1, 33, 'S').rect(38, 34, 39, 38, 'S').outline();
    box.px('Y', [1, 7], [38, 5], [1, 27], [38, 25], [1, 31], [38, 36]);
    s.draw(stand).draw(cushion).draw(gem).draw(front).draw(box);
    return s.twinkle(4, 15, 'W').twinkle(35, 13, 'W', 2).twinkle(4, 2, 'W', 2).px('W', [30, 19], [9, 20]).px('M', [3, 8], [36, 6], [3, 26], [36, 24], [10, 32], [28, 35], [3, 31]);
  }],

  ['robot henchman', () => {
    const s = scene(S, S, 'O').stripes('Y', 13, 3, { lean: -1 });
    s.band(35, 39, 'U').band(35, 35, 'K');
    const arms = part();
    capsule(arms, 10, 26, 5, 30, 1.6, 'S'); capsule(arms, 29, 26, 34, 21, 1.6, 'S');
    arms.rows(2, 31, ['.SSS.', 'SS.SS', 'S...S', 'S...S']).rows(32, 14, ['S...S', 'S...S', 'SS.SS', '.SSS.', '..S..', '..S..']).outline();
    arms.shade('S', 'V');
    const legs = part().rect(13, 33, 16, 36, 'V').rect(23, 33, 26, 36, 'V').rrect(11, 36, 17, 38, 1, 'S').rrect(22, 36, 28, 38, 1, 'S').outline().px('W', [12, 36], [13, 36], [23, 36], [24, 36]);
    const body = part().rrect(10, 23, 29, 33, 2, 'S').rect(17, 21, 22, 22, 'V').outline();
    body.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'tl', { against: 'K' });
    body.rect(13, 26, 26, 31, 'K').rect(14, 27, 25, 30, 'V').rect(15, 28, 16, 29, 'R').rect(19, 28, 20, 29, 'Y').rect(22, 28, 24, 29, 'G');
    const tie = part().rows(15, 21, ['RR.....RR', 'RRR.Y.RRR', 'RRRYYYRRR', 'RRR.Y.RRR', 'RR.....RR']).outline();
    tie.px('U', [16, 25], [17, 24], [22, 25], [23, 24]);
    const head = part().rrect(10, 8, 29, 20, 3, 'S').rect(7, 12, 9, 16, 'Y').rect(30, 12, 32, 16, 'Y').outline();
    head.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'tl', { against: 'K' }).shade('Y', 'O');
    head.rrect(12, 10, 27, 15, 2, 'K').poly([[13, 11], [18, 13], [18, 14], [14, 14]], 'R').poly([[26, 11], [21, 13], [21, 14], [25, 14]], 'R').px('W', [15, 12], [24, 12]);
    head.rect(15, 17, 24, 18, 'K').px('W', [16, 17], [18, 17], [20, 17], [22, 17], [17, 18], [19, 18], [21, 18], [23, 18]);
    const hat = part().ell(19.5, 6, 6.5, 5, 'K').rect(0, 7, 39, 39, '.').rect(10, 6, 29, 7, 'K');
    hat.rect(13, 5, 26, 5, 'R').px('V', [15, 2], [16, 1], [17, 1], [14, 3]);
    return s.draw(legs).draw(arms).draw(body).draw(tie).draw(head).draw(hat);
  }],

  ['big chair', () => {
    const s = scene(S, S, 'S');
    bricks(s, 0, 31, 'W', 8, 14, 6);
    s.px('V', [2, 2], [12, 2], [22, 2], [32, 2], [5, 10], [15, 10], [35, 10], [2, 18], [36, 18], [3, 26], [36, 26]);
    s.band(32, 39, 'V').band(32, 32, 'K').rect(0, 35, 39, 35, 'B').ell(19.5, 37.5, 13, 1.6, 'K');
    for (let x = 4; x < S; x += 10) s.rect(x, 33, x, 34, 'B').rect(x - 2, 36, x - 2, 39, 'B');
    const back = part().rrect(6, 2, 33, 27, 9, 'R').outline();
    back.edge('R', 'Y', 'tlr', { against: 'K' }).shade('R', 'U', { depth: 2 }).swap('Y', 'O', (x, y) => x > 22 && y > 6);
    // buttoned leather: studs with a little dimple under each
    for (let y = 6, r = 0; y < 24; y += 5, r++) for (let x = r % 2 ? 14 : 11; x < 30; x += 6) back.px('Y', [x, y]).px('U', [x, y + 1], [x - 1, y + 1], [x + 1, y + 1]);
    const seat = part().rrect(4, 18, 10, 31, 3, 'R').rrect(29, 18, 35, 31, 3, 'R').rect(10, 26, 29, 31, 'R').outline();
    seat.shade('R', 'U', { depth: 2 }).rect(11, 26, 28, 26, 'M').px('M', [5, 19], [6, 19], [5, 20], [30, 19], [31, 19], [30, 20]).rect(11, 29, 28, 29, 'K');
    seat.px('Y', [6, 23], [7, 23], [6, 24], [7, 24], [32, 23], [33, 23], [32, 24], [33, 24]).px('O', [7, 24], [33, 24]);
    const foot = part().rect(18, 32, 21, 35, 'S').ell(19.5, 36.5, 9, 1.6, 'S').outline().px('W', [12, 36], [13, 36], [14, 36], [18, 32], [18, 33]);
    // the white cat every villain needs
    const cat = part().ell(19.5, 24.5, 5, 4, 'W').ell(19.5, 17.5, 5, 4, 'W').poly([[14.5, 16], [15, 11], [18.5, 14]], 'W').poly([[24.5, 16], [24, 11], [20.5, 14]], 'W');
    cat.curve([24, 26], [29, 27], [27, 22], 'W', 2).outline();
    cat.shade('W', 'S').px('M', [16, 13], [16, 14], [23, 13], [23, 14], [19, 19], [20, 19]);
    cat.px('K', [16, 17], [17, 16], [18, 17], [21, 17], [22, 16], [23, 17], [18, 20], [19, 21], [20, 21], [21, 20]).px('S', [18, 26], [18, 27], [21, 26], [21, 27]);
    cat.rect(16, 22, 23, 22, 'B').px('Y', [19, 23], [20, 23]);
    return s.draw(back).draw(foot).draw(seat).draw(cat);
  }],

  ['airship', () => {
    const s = scene(S, S, 'P');
    s.circ(33, 6, 3.6, 'Y').px('W', [31, 4], [32, 4]).px('W', [3, 3], [10, 1], [22, 2], [38, 14], [1, 12]);
    for (const [x, y, w] of [[7, 39, 16], [22, 40, 14], [35, 38, 13]]) s.cloud(x, y, w, 'M');
    s.px('W', [4, 33], [5, 32], [6, 32], [20, 34], [21, 33], [33, 31], [34, 30], [35, 30]).rect(0, 38, 39, 39, 'M');
    const fins = part().poly([[7, 12], [1, 4], [5, 4], [12, 9]], 'R').poly([[7, 18], [1, 26], [5, 26], [12, 21]], 'R').outline();
    fins.shade('R', 'U');
    const gond = part().rrect(14, 25, 26, 30, 2, 'V').rect(16, 23, 16, 25, 'K').rect(24, 23, 24, 25, 'K').outline();
    gond.rect(16, 26, 18, 27, 'Y').rect(20, 26, 22, 27, 'Y').px('R', [20, 26], [22, 26]).px('K', [21, 26], [20, 27], [21, 27], [22, 27]).rect(24, 26, 24, 27, 'Y').px('S', [15, 25], [16, 25], [17, 25]);
    const prop = part().rows(10, 25, ['Y', 'Y', 'S', 'Y', 'Y']).rect(11, 27, 13, 27, 'S').outline();
    const ship = part().ell(20, 14, 17, 9.5, 'S').outline();
    ship.shade('S', 'V', { depth: 2 }).arc(20, 14, 14, 7, 195, 265, 'W', 2);
    ship.where((x, y) => 'SVW'.includes(ship.get(x, y) || '-') && x >= 32, 'R').edge('R', 'U', 'br', { against: 'K', depth: 2 }).px('M', [33, 9], [34, 10]);
    ship.arc(20, 14, 17, 3, 35, 180, 'V').rect(10, 6, 10, 21, 'V').rect(31, 7, 31, 21, 'K');
    // the house badge: two red eyes
    ship.circ(20.5, 13.5, 5.6, 'K').rect(17, 12, 19, 14, 'R').rect(22, 12, 24, 14, 'R').px('K', [17, 12], [18, 12], [24, 12], [23, 12], [19, 14], [22, 14]).px('W', [18, 13], [23, 13]);
    const side = part().poly([[2, 13], [8, 13], [10, 16], [2, 16]], 'R').outline();
    side.shade('R', 'U');
    const birds = part().rows(31, 25, ['K...K', '.K.K.', '..K..']).rows(36, 22, ['K.K', '.K.']).rows(3, 29, ['K.K', '.K.']);
    return s.draw(fins).draw(gond).draw(prop).draw(ship).draw(side).draw(birds);
  }],

  ['bubbling flask', () => {
    const s = scene(S, S, 'D');
    s.rect(0, 9, 39, 10, 'N').rect(0, 11, 39, 11, 'K').rect(0, 9, 39, 9, 'A');
    s.rows(1, 3, ['.KK.', '.SS.', 'SSSS', 'SWSS', 'SSSS', 'SSSS']).rows(33, 2, ['..K..', '.YYY.', 'YYWYY', 'YYYYY', 'YYYYY', '.YYY.', '.YYY.']).rows(7, 5, ['RR', 'RR', 'RR', 'RR']).px('K', [7, 4], [8, 4]);
    s.band(35, 39, 'N').band(35, 35, 'A').ell(21, 37, 14, 1.4, 'K');
    const glass = part().poly([[16, 4], [23, 4], [23, 14], [33, 31], [31, 34], [8, 34], [6, 31], [16, 14]], 'C').rect(14, 3, 25, 4, 'C').outline();
    // the brew, with a froth on top
    glass.where((x, y) => glass.get(x, y) === 'C' && y >= 19, 'P').where((x, y) => glass.get(x, y) === 'C' && y >= 17 && y <= 18, 'M');
    glass.shade('P', 'V', { depth: 2 }).edge('C', 'B', 'r', { against: 'K' });
    for (const [x, y, r] of [[12, 18, 2], [17, 17, 2.4], [22, 18, 2], [26, 19, 1.6], [14.5, 15.5, 1.4], [20, 14.5, 1.6]]) glass.circ(x, y, r, 'M');
    glass.px('W', [11, 17], [16, 16], [21, 17], [20, 14], [17, 6], [17, 7], [17, 8], [17, 9], [17, 11], [11, 24], [10, 26], [9, 28], [10, 27]);
    for (const [x, y] of [[14, 24], [22, 22], [25, 28], [17, 29], [12, 31], [21, 32]]) glass.rows(x, y, ['MM', 'MP']);
    glass.px('M', [19, 25], [27, 25], [15, 28], [23, 30], [10, 30]);
    // froth over the lip, and bubbles away
    const froth = part().circ(15, 2.5, 2, 'M').circ(19.5, 1.6, 2.6, 'M').circ(24, 2.6, 2, 'M').rect(24, 4, 25, 9, 'M').px('M', [24, 10]).outline();
    froth.shade('M', 'R').px('W', [18, 0], [19, 0], [14, 2], [23, 2]);
    const bub = part().rows(27, 8, ['.MM.', 'MWMM', 'MMMM', '.MM.']).rows(8, 12, ['.MM.', 'MWMM', 'MMMM', '.MM.']).rows(31, 15, ['MM', 'MM']).rows(5, 19, ['MM', 'MM']).rows(29, 3, ['.M.', 'M.M', '.M.']);
    s.draw(glass).draw(froth).draw(bub);
    return s.twinkle(35, 23, 'Y').twinkle(3, 27, 'Y').px('Y', [36, 30], [2, 15], [30, 20]);
  }],

  ['cape and mask', () => {
    const s = scene(S, S, 'C');
    for (let x = 2; x < S; x += 9) s.rect(x, 0, x + 3, 32, 'W');
    s.band(33, 39, 'N').band(33, 33, 'K').rect(0, 36, 39, 36, 'K').px('A', [4, 34], [5, 34], [22, 38], [23, 38], [33, 34], [34, 34], [10, 38]);
    // a costume stand: the cape opens to show its red lining
    const pole = part().rect(19, 30, 20, 36, 'S').ell(19.5, 37, 6, 1.4, 'S').outline().px('W', [15, 37], [16, 37]);
    const cape = part().poly([[12, 14], [27, 14], [38, 33], [30, 31], [24, 34], [19.5, 31], [15, 34], [9, 31], [1, 33]], 'P').outline();
    cape.shade('P', 'V', { depth: 2 });
    cape.poly([[14, 17], [25, 17], [28, 30], [24, 32], [19.5, 29], [15, 32], [11, 30]], 'R').poly([[17, 17], [22, 17], [23, 28], [19.5, 26], [16, 28]], 'U');
    cape.line(8, 22, 5, 30, 'V').line(31, 22, 34, 30, 'V').px('M', [10, 18], [9, 20], [8, 22], [7, 24], [9, 19], [8, 21]);
    const collar = part().poly([[12, 15], [5, 5], [11, 8], [16, 13]], 'P').poly([[27, 15], [34, 5], [28, 8], [23, 13]], 'P').outline();
    collar.shade('P', 'V').poly([[12, 14], [8, 8], [12, 10], [15, 13]], 'R').poly([[27, 14], [31, 8], [27, 10], [24, 13]], 'R');
    const clasp = part().rect(15, 14, 24, 15, 'Y').circ(19.5, 15, 2, 'R').outline().px('W', [19, 14]).px('O', [23, 15], [24, 15], [16, 15], [23, 14], [24, 14]);
    const head = part().circ(19.5, 7, 6, 'W').rect(18, 12, 21, 14, 'W').outline();
    head.shade('W', 'S', { depth: 1 }).px('K', [18, 10], [19, 11], [20, 11], [21, 10]).px('M', [14, 9], [15, 9], [24, 9], [25, 9]);
    // a black mask with its ribbons flying
    const mask = part().rows(12, 4, ['.KKKKKKKKKKKKKK.', 'KKKKKKKKKKKKKKKK', 'KKWWWKKKKKKWWWKK', 'KKKWWKKKKKKWWKKK', '.KKKKKK..KKKKKK.']);
    mask.px('K', [28, 5], [29, 4], [30, 4], [31, 5], [28, 7], [29, 8], [30, 8], [11, 5], [10, 4], [9, 4]).px('K', [14, 6], [25, 6]);
    return s.draw(pole).draw(cape).draw(collar).draw(head).draw(mask).draw(clasp).twinkle(3, 12, 'Y').twinkle(36, 15, 'Y').px('Y', [2, 22], [37, 24], [35, 3]);
  }],

  ['giant laser', () => {
    const s = scene(S, S, 'B');
    s.px('W', [3, 3], [12, 2], [2, 15], [20, 5], [8, 9], [37, 20], [36, 29], [25, 2]).twinkle(16, 12, 'W');
    // the moon is not happy about this
    const moon = part().circ(33.5, 6, 4.8, 'W').outline('V');
    moon.shade('W', 'S', { depth: 1 }).px('K', [32, 5], [35, 5], [33, 8], [34, 8]).px('S', [36, 3], [31, 3]);
    s.draw(moon);
    // a dome on a rock for the gun to stand on
    s.ell(19.5, 44, 30, 9, 'V').poly([[20, 39], [30, 24], [33, 29], [38, 21], [39, 22], [39, 39]], 'V');
    s.px('S', [30, 25], [29, 26], [30, 26], [31, 26], [38, 22], [37, 23], [38, 23], [39, 23]).px('Y', [33, 33], [34, 33], [36, 35]);
    const dome = part().circ(14, 40, 13, 'S').outline();
    dome.shade('S', 'V', { depth: 2 }).arc(14, 40, 10.5, 10.5, 200, 255, 'W').rect(1, 37, 27, 39, 'Y');
    for (let x = 1; x < 28; x += 4) dome.px('K', [x, 37], [x + 1, 37], [x + 1, 38], [x + 2, 38], [x + 2, 39], [x + 3, 39]);
    // everything on the gun is drawn lying flat, then turned to point up at the moon
    const box = (u0, v0, u1, v1) => turn([[13 + u0, 25 + v0], [13 + u1, 25 + v0], [13 + u1, 25 + v1], [13 + u0, 25 + v1]], 13, 25, -45);
    const gun = part().poly(box(-6, -5, 3, 5), 'P').poly(box(3, -3.2, 12, 3.2), 'S').poly(box(12, -4.6, 14.5, 4.6), 'Y').poly(box(14.5, -1.2, 18, 1.2), 'S');
    gun.outline();
    gun.shade('P', 'V', { depth: 2 }).shade('S', 'V').shade('Y', 'O');
    for (const u of [5, 8]) gun.poly(box(u, -4.6, u + 1.2, 4.6), 'R');
    const tip = part().circ(26.5, 11.5, 1.8, 'R').outline().px('W', [26, 11]);
    const beam = part();
    capsule(beam, 28.5, 9.5, 31, 7, 0.8, 'R');
    const pivot = part().circ(13, 25, 2.6, 'Y').outline().px('K', [13, 25]).px('O', [14, 26], [15, 25], [13, 27]);
    return s.draw(dome).draw(gun).draw(pivot).draw(beam).draw(tip).twinkle(30, 8, 'Y', 1).px('W', [30, 8]);
  }],

  ['volcano', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [9, 8], [2, 14], [36, 15], [27, 3], [11, 2], [37, 22], [6, 20]).twinkle(5, 9, 'W').twinkle(35, 18, 'W');
    s.circ(33.5, 6.5, 4.5, 'Y').circ(31.6, 5.4, 3.8, 'V');
    s.band(32, 39, 'B');
    for (let x = 0; x < S; x += 6) s.rect(x, 34 + ((x / 6) % 2), x + 2, 34 + ((x / 6) % 2), 'C').rect(x + 3, 37 - ((x / 6) % 2), x + 4, 37 - ((x / 6) % 2), 'C');
    const smoke = part().circ(20, 5.5, 3, 'S').circ(16, 2.5, 2.4, 'S').circ(23.5, 2, 1.8, 'S').px('W', [18, 4], [19, 3], [20, 3], [15, 1], [16, 1], [23, 1]).px('O', [19, 8], [20, 8], [21, 8], [22, 7]);
    const hill = part().poly([[1, 33], [12.5, 11], [26.5, 11], [38, 33]], 'N').outline();
    hill.shade('N', 'K', { depth: 2 }).edge('N', 'A', 'l', { against: 'K', depth: 1 });
    hill.px('K', [30, 23], [31, 25], [29, 27], [32, 28], [7, 28], [8, 29], [28, 17]).px('A', [10, 22], [9, 25], [12, 17]);
    // lava at the lip, with one long dribble between the eyes and a short one each side
    hill.ell(19.5, 11.5, 7.5, 1.7, 'O').rect(15, 11, 24, 11, 'Y');
    hill.rect(19, 12, 20, 17, 'O').rect(14, 12, 15, 14, 'O').rect(24, 12, 25, 15, 'O').px('O', [14, 15], [25, 16]);
    hill.px('Y', [19, 12], [19, 13], [19, 14], [14, 12], [24, 12], [24, 13]).px('R', [19, 18], [20, 18], [20, 17], [15, 15], [14, 16], [24, 16], [25, 17]);
    // the lair shows its face: two slanted windows and a doorway with the light on
    hill.poly([[11, 18.5], [17, 21], [17, 23], [12, 23]], 'K').poly([[28, 18.5], [22, 21], [22, 23], [27, 23]], 'K');
    hill.px('Y', [13, 21], [14, 21], [15, 22], [14, 22], [13, 22], [26, 21], [25, 21], [24, 22], [25, 22], [26, 22]).px('R', [15, 21], [16, 22], [24, 21], [23, 22]);
    hill.rrect(15, 25, 24, 33, 4, 'K').rrect(16, 26, 23, 33, 3, 'Y').rect(16, 32, 23, 33, 'O');
    hill.rows(18, 29, ['R..R', 'KKKK', 'KKKK', 'K..K']);
    const palm = part().rect(34, 26, 34, 32, 'N').rows(30, 22, ['..DDD.DDD', '.DGGGDGGG', 'DG..GDG..', '....GD...']).outline();
    const isle = part().ell(33, 33.5, 5, 1.6, 'A').ell(5, 33.6, 4, 1.4, 'A').outline();
    return s.draw(smoke).draw(isle).draw(hill).draw(palm);
  }],

  ['helicopter', () => {
    const s = scene(S, S, 'O');
    s.circ(12, 22, 11.5, 'Y').rect(0, 12, 6, 12, 'R').rect(28, 20, 39, 20, 'R').rect(30, 3, 39, 3, 'R').rect(0, 26, 3, 26, 'R');
    // the skyline, with a few lights on
    for (const [x0, x1, y] of [[0, 4, 31], [5, 9, 34], [10, 13, 29], [14, 19, 33], [20, 24, 35], [25, 28, 31], [29, 34, 34], [35, 39, 30]]) s.rect(x0, y, x1, 39, 'U');
    s.px('Y', [1, 33], [3, 35], [11, 31], [12, 34], [16, 35], [26, 33], [27, 36], [36, 32], [38, 35], [31, 36], [7, 36], [22, 37]).px('U', [11, 27], [11, 28], [37, 28], [37, 29]);
    const heli = part().ell(25, 17, 9.5, 6.5, 'V').poly([[17, 14], [4, 11], [4, 13], [17, 20]], 'V').poly([[2, 5], [5, 5], [7, 12], [3, 13]], 'V');
    heli.rect(24, 8, 25, 11, 'V').rect(18, 23, 19, 26, 'V').rect(28, 23, 29, 26, 'V').rect(15, 26, 33, 26, 'V').px('V', [34, 25], [35, 24]);
    heli.outline().edge('V', 'B', 'tl', { against: 'K' }).swap('V', 'K').swap('B', 'V');
    // a red stripe, the glass, and the pilot
    heli.rect(8, 14, 20, 14, 'R').px('R', [5, 13], [6, 13], [7, 14], [21, 15], [22, 15]).rect(17, 19, 30, 19, 'R');
    heli.where((x, y) => x >= 26 && y <= 18 && ((x - 26) / 7.5) ** 2 + ((y - 17.5) / 5.4) ** 2 <= 1, 'C').rect(26, 12, 26, 18, 'K').px('W', [28, 14], [29, 13], [28, 13]);
    heli.rows(29, 15, ['K..K', 'RKKR', 'KKKK', 'KKKK']).px('W', [33, 17]);
    const rotor = part().rect(7, 6, 39, 7, 'S').rect(22, 5, 27, 5, 'S').outline();
    rotor.rect(7, 6, 39, 6, 'W').px('K', [24, 6], [25, 6], [24, 7], [25, 7]);
    const tail = part().rect(3, 1, 3, 9, 'S').outline().px('W', [3, 1], [3, 2]).px('K', [3, 5]);
    // making off with the loot
    const bag = part().circ(23.5, 34, 3.4, 'A').rect(22, 29, 25, 31, 'A').outline();
    bag.shade('A', 'N').rect(22, 30, 25, 30, 'R').px('Y', [23, 34], [24, 34], [23, 33], [24, 33]).px('W', [21, 32]);
    const rope = part().rect(23, 27, 23, 28, 'K').rect(24, 27, 24, 28, 'N');
    return s.draw(heli).draw(rotor).draw(tail).draw(rope).draw(bag);
  }],

  ['secret folder', () => {
    const s = scene(S, S, 'B');
    for (let i = 3; i < S; i += 8) s.rect(i, 0, i, 39, 'C').rect(0, i, 39, i, 'C');
    const back = part().rect(5, 7, 34, 36, 'A').rrect(6, 3, 18, 8, 1, 'A').outline();
    back.shade('A', 'N').rect(8, 5, 15, 5, 'N');
    const pages = part().rect(8, 6, 35, 34, 'W').outline();
    pages.rect(21, 7, 33, 7, 'S').rect(35, 9, 35, 34, 'S').px('S', [35, 8]);
    const front = part().poly([[5, 9], [33, 9], [34, 36], [5, 36]], 'A').outline();
    front.shade('A', 'N', { depth: 2 }).edge('A', 'W', 't', { against: 'K' });
    // a big rubber stamp, on the slant (bars, not words)
    const stamp = slant(part().rect(7, 23, 28, 33, 'R').rect(9, 25, 26, 31, '.').rect(11, 26, 24, 27, 'R').rect(11, 29, 20, 30, 'R'), 17, 4);
    stamp.px('.', [8, 25], [20, 21], [27, 31], [13, 34]);
    // a photo held on with a paperclip
    const photo = part().rect(21, 12, 31, 22, 'W').outline();
    photo.rect(22, 13, 30, 20, 'C').rows(23, 15, ['KK...KK', 'RK...KR', 'KKKKKKK', 'KKKKKKK', 'KKKKKKK', '.KKKKK.']).px('S', [31, 13], [31, 15], [31, 17], [31, 19], [31, 21]).px('M', [23, 18], [29, 18], [23, 19], [29, 19]);
    const clip = part().rect(25, 8, 25, 14, 'S').rect(27, 9, 27, 13, 'S').px('S', [26, 8], [26, 14]).px('K', [24, 10], [24, 11], [28, 10], [28, 11]);
    const seal = part().circ(10.5, 15, 3.6, 'R').outline();
    seal.shade('R', 'U').px('M', [9, 13], [10, 12], [9, 14]).px('U', [10, 15], [11, 16], [12, 15], [11, 14]);
    const tie = part().rect(5, 20, 34, 20, 'U').px('K', [5, 20], [34, 20]);
    return s.draw(back).draw(pages).draw(front).draw(tie).draw(stamp).draw(photo).draw(clip).draw(seal);
  }],

  ['wanted poster', () => {
    const s = scene(S, S, 'N');
    for (let x = 9; x < S; x += 10) s.rect(x, 0, x, 39, 'K');
    s.px('K', [3, 6], [4, 6], [14, 30], [15, 30], [24, 12], [34, 25], [35, 25], [3, 33], [36, 5]).px('A', [2, 14], [2, 15], [13, 4], [13, 5], [33, 34], [33, 35], [23, 36], [5, 25]);
    const paper = part().poly([[6, 2], [33, 2], [33, 34], [30, 37], [6, 37]], 'A').outline();
    paper.shade('A', 'O', { depth: 1 }).poly([[33, 35], [31, 35], [31, 37]], 'N').px('K', [30, 34], [31, 34], [32, 34], [30, 35], [30, 36]);
    paper.px('N', [6, 12], [7, 12], [6, 26], [32, 20], [31, 20], [18, 37], [18, 36]);
    // plain blocks for a headline (no letters), a mugshot, and the reward
    for (let x = 9; x < 30; x += 4) paper.rect(x, 4, x + 2, 7, 'R').px('U', [x + 2, 7], [x + 2, 6], [x + 1, 7]);
    paper.rect(8, 9, 31, 29, 'K').rect(9, 10, 30, 28, 'W').rect(10, 11, 29, 27, 'S');
    for (let y = 12; y < 27; y += 3) paper.rect(10, y, 29, y, 'W');
    const frog = part().ell(19.5, 21.5, 9, 5.6, 'V').circ(14.5, 15.5, 3.4, 'V').circ(24.5, 15.5, 3.4, 'V');
    frog.edge('V', 'B', 'tl').swap('V', 'K').swap('B', 'V');
    frog.rect(13, 15, 16, 17, 'R').rect(23, 15, 26, 17, 'R').px('K', [13, 15], [14, 15], [26, 15], [25, 15], [16, 17], [23, 17]).px('W', [15, 15], [24, 15]).px('K', [15, 16], [24, 16]);
    frog.rect(11, 21, 13, 22, 'M').rect(26, 21, 28, 22, 'M').rect(16, 23, 23, 24, 'W').px('K', [18, 23], [21, 23], [18, 24], [21, 24], [16, 24], [23, 24]);
    frog.poly([[10, 27], [10, 24], [15, 27]], 'P').poly([[29, 27], [29, 24], [24, 27]], 'P').rect(18, 27, 21, 27, 'W').px('R', [19, 27], [20, 27]);
    paper.rect(9, 31, 20, 31, 'N').rect(9, 33, 16, 33, 'N').rect(9, 35, 18, 35, 'N');
    const coins = part().circ(24, 33.5, 1.6, 'Y').circ(28, 33.5, 1.6, 'Y').outline().px('O', [24, 35], [28, 35], [25, 34], [29, 34]);
    const nail = part().rect(19, 1, 20, 2, 'S').outline().px('W', [19, 1]);
    return s.draw(paper).draw(frog).draw(coins).draw(nail);
  }],

  ['submarine', () => {
    const s = scene(S, S, 'B');
    s.band(0, 4, 'C');
    for (let x = 0; x < S; x += 8) s.rect(x, 5, x + 3, 5, 'C').rect(x + 5, 7, x + 6, 7, 'C');
    s.ell(8, 41, 13, 6, 'V').ell(31, 42, 14, 7, 'V').px('B', [5, 37], [6, 37], [30, 37], [31, 37], [35, 38]);
    for (const [x, h] of [[3, 7], [6, 5], [35, 8], [38, 5]]) s.curve([x, 37], [x + 2, 37 - h / 2], [x, 37 - h], 'G', 1.6).px('V', [x, 36]);
    const prop = part().rows(0, 16, ['.YY', 'YYY', 'YY.', '.S.', '.S.', '.S.', 'YY.', 'YYY', '.YY']).outline();
    const fins = part().poly([[7, 20], [2, 14], [4, 20], [2, 27]], 'R').poly([[17, 28], [14, 33], [22, 33], [21, 28]], 'R').outline();
    fins.shade('R', 'U');
    const scope = part().rect(19, 1, 20, 8, 'S').rect(19, 1, 23, 2, 'S').outline().px('C', [23, 1], [23, 2]).px('W', [19, 3], [19, 4]);
    const tower = part().rrect(14, 7, 24, 15, 2, 'P').outline();
    tower.shade('P', 'V', { depth: 1 }).rect(15, 9, 23, 9, 'Y').px('M', [15, 7], [16, 7], [17, 7]);
    const hull = part().ell(20, 21, 15.5, 7.6, 'P').outline();
    hull.shade('P', 'V', { depth: 2 }).arc(20, 21, 13, 5.6, 200, 262, 'M').rect(6, 22, 33, 22, 'V');
    // windows, one with a passenger
    for (const x of [11, 18]) hull.circ(x, 18.5, 2.9, 'K').circ(x, 18.5, 1.9, 'Y').px('W', [x - 1, 17]);
    hull.px('K', [17, 18], [19, 18], [17, 19], [18, 19], [19, 19], [18, 20], [17, 20], [19, 20]).px('R', [17, 18], [19, 18]);
    // the bow has a face painted on
    hull.poly([[24, 16], [30, 18.5], [30, 20], [25, 20]], 'K').px('Y', [26, 18], [27, 19], [26, 19], [28, 19]).px('R', [27, 18], [28, 18]);
    hull.rows(25, 23, ['KKKKKKKKKK', 'WKWKWKWKWK', 'WWWWWWWWK.', '.KKKKKKK..']).px('S', [26, 25], [28, 25], [30, 25]);
    hull.px('K', [8, 24], [12, 25], [16, 26], [20, 26], [8, 16], [13, 15]).px('M', [9, 24], [13, 25], [17, 26], [21, 26]);
    const bub = part().rows(34, 9, ['.W.', 'W.W', '.W.']).rows(36, 14, ['WW', 'WW']).px('W', [33, 6], [31, 12], [2, 10]).rows(4, 9, ['OO.O', 'OOOO', 'OO.O']).px('K', [5, 9]).rows(9, 28, ['.OO.O', 'OOOOO', '.OO.O']).px('K', [10, 28]);
    return s.draw(prop).draw(fins).draw(scope).draw(tower).draw(hull).draw(bub);
  }],

  ['tesla coil', () => {
    const s = scene(S, S, 'U');
    bricks(s, 0, 33, 'K', 8, 16, 5);
    s.band(34, 39, 'V').band(34, 34, 'K').rect(0, 37, 39, 37, 'B');
    // lightning first, so the coil stands in front of it
    const zaps = [[[9, 8], [5, 6], [6, 10], [2, 9], [3, 13], [0, 13]], [[10, 5], [7, 2], [5, 3], [3, 0]], [[9, 11], [6, 14], [8, 17], [4, 20], [5, 23]],
      [[30, 8], [34, 6], [33, 10], [37, 9], [36, 13], [39, 13]], [[29, 5], [32, 2], [34, 3], [36, 0]], [[30, 11], [33, 14], [31, 17], [35, 20]], [[19, 4], [18, 2], [21, 1], [20, 0]]];
    for (const z of zaps) { for (let i = 1; i < z.length; i++) s.line(z[i - 1][0], z[i - 1][1], z[i][0], z[i][1], 'Y'); for (const [x, y] of z.slice(1, -1)) s.px('W', [x, y]); }
    s.twinkle(5, 24, 'O').twinkle(1, 4, 'O').twinkle(38, 3, 'O').px('O', [1, 15], [38, 15], [23, 1], [16, 1]);
    // a ball on a stick to catch the spark
    const ball = part().circ(35.5, 22.5, 2.4, 'S').rect(35, 25, 36, 33, 'S').rect(33, 33, 38, 33, 'S').outline();
    ball.shade('S', 'V').px('W', [34, 21], [35, 21]);
    const base = part().rrect(7, 30, 32, 36, 1, 'S').outline();
    base.shade('S', 'V', { depth: 2 }).edge('S', 'W', 't', { against: 'K' }).circ(12, 33, 1.8, 'K').px('R', [12, 33], [11, 33], [12, 32]).rect(18, 32, 27, 34, 'K').px('G', [19, 33], [20, 33], [21, 33], [22, 33], [23, 33], [24, 33]).px('R', [25, 33], [26, 33]);
    const prim = part().ell(19.5, 28.5, 11, 2.2, 'O').outline();
    prim.shade('O', 'R').rect(10, 28, 29, 28, 'K').px('Y', [10, 27], [11, 27], [12, 27], [13, 27]);
    const col = part().rect(15, 12, 24, 27, 'O').outline();
    for (let y = 13; y < 28; y += 2) col.rect(15, y, 24, y, 'N');
    col.rect(15, 12, 16, 27, 'Y').rect(23, 12, 24, 27, 'R').where((x, y) => col.get(x, y) === 'R' && y % 2 === 1, 'K').where((x, y) => col.get(x, y) === 'Y' && y % 2 === 1, 'O');
    const top = part().ell(19.5, 8.5, 11, 4, 'S').outline();
    top.shade('S', 'V', { depth: 1 }).arc(19.5, 8.5, 9, 2.6, 190, 265, 'W').rect(15, 10, 24, 10, 'V').px('W', [10, 7], [11, 6]);
    return s.draw(ball).draw(base).draw(col).draw(prim).draw(top);
  }],

  ['spy camera', () => {
    const s = scene(S, S, 'A');
    for (let x = 4; x < S; x += 8) s.rect(x, 4, x + 2, 35, 'W');
    s.band(0, 3, 'N').band(3, 3, 'K').band(35, 39, 'N').band(35, 35, 'K').px('A', [20, 37], [21, 37], [30, 38], [31, 38], [15, 38]);
    const plate = part().rrect(35, 8, 38, 23, 1, 'S').outline().px('W', [35, 9], [35, 10]).px('K', [36, 10], [36, 21]).rect(38, 9, 38, 22, 'V');
    const cable = part().rect(37, 4, 37, 6, 'K').curve([33, 22], [34, 28], [39, 27], 'K');
    const body = part().rrect(8, 10, 33, 21, 2, 'W').outline();
    body.shade('W', 'S', { depth: 2 }).rect(30, 10, 33, 21, 'V').rect(29, 10, 29, 21, 'K').rect(32, 11, 33, 20, 'K').px('V', [32, 11], [32, 12]);
    body.rect(17, 18, 27, 18, 'R').rect(25, 12, 27, 14, 'K').rect(25, 12, 26, 13, 'R').px('W', [25, 12]);
    const hood = part().poly([[2, 9], [5, 5], [31, 5], [31, 9]], 'S').outline();
    hood.edge('S', 'W', 't', { against: 'K' }).rect(4, 9, 31, 9, 'V').px('V', [3, 8]);
    const lens = part().circ(9.5, 15.5, 6.4, 'S').outline();
    lens.shade('S', 'V').circ(9.5, 15.5, 4.8, 'K').circ(9.5, 15.5, 3.6, 'B').circ(9.5, 15.5, 1.6, 'R').px('W', [7, 13], [8, 13], [7, 14]).px('V', [12, 17], [11, 18], [12, 16]).px('Y', [9, 15]);
    // a pot plant, minding its own business
    const plant = part().poly([[3, 33], [12, 33], [11, 37], [4, 37]], 'O');
    rell(plant, 4.5, 29.5, 2.2, 4.4, -24, 'G'); rell(plant, 11, 29.5, 2.2, 4.4, 24, 'G'); rell(plant, 7.5, 28, 2.2, 4.6, 0, 'G');
    plant.outline();
    plant.shade('O', 'R').rect(3, 33, 12, 33, 'Y').line(7, 25, 7, 31, 'D').line(3, 27, 5, 31, 'D').line(13, 27, 10, 31, 'D');
    // and a picture on the wall with eyes that follow you round the room
    const pic = part().rect(20, 25, 29, 32, 'Y').outline();
    pic.shade('Y', 'O').rect(21, 26, 28, 31, 'B').rows(22, 27, ['KK..KK', 'RK..KR', 'KKKKKK', 'KKKKKK', '.KKKK.']);
    return s.draw(cable).draw(plate).draw(body).draw(hood).draw(lens).draw(pic).draw(plant).px('Y', [4, 35], [5, 36]);
  }],

  ['shark tank', () => {
    const s = scene(S, S, 'U');
    s.rect(0, 1, 39, 2, 'S').rect(0, 2, 39, 2, 'V').px('K', [6, 1], [20, 1], [34, 1]);
    s.band(36, 39, 'S').band(36, 36, 'W');
    const tank = part().rect(2, 5, 37, 31, 'B').outline();
    tank.rect(2, 5, 37, 7, 'W').rect(2, 8, 37, 10, 'C');
    for (let x = 2; x < 38; x += 6) tank.px('W', [x, 8], [x + 1, 8], [x + 2, 8]).px('C', [x + 3, 11], [x + 4, 11]);
    tank.rect(2, 29, 37, 31, 'A').px('A', [6, 28], [7, 28], [8, 28], [20, 28], [21, 28], [30, 28], [31, 28], [32, 28]).px('N', [4, 30], [5, 30], [12, 31], [17, 30], [18, 30], [25, 30], [34, 31], [29, 31], [22, 31], [8, 31]);
    tank.line(4, 22, 9, 17, 'C').line(4, 26, 13, 17, 'C');
    const shark = part().ell(18, 19, 12, 5.6, 'S').poly([[4, 19], [11, 14], [11, 24], [6, 22]], 'S');
    shark.poly([[28, 19], [35, 12], [33, 19], [35, 27]], 'S').poly([[15, 14], [21, 4], [23, 14]], 'S').poly([[15, 23], [19, 28], [21, 23]], 'S');
    shark.outline();
    shark.where((x, y) => shark.get(x, y) === 'S' && y >= 20 && x < 29 && ((x - 16) / 13) ** 2 + ((y - 25) / 5.2) ** 2 <= 1, 'W');
    shark.edge('S', 'V', 'br', { against: 'K' }).px('V', [20, 8], [21, 9], [21, 10], [22, 11], [22, 12]);
    shark.rect(9, 16, 10, 17, 'K').px('W', [9, 16]).px('K', [7, 14], [8, 14], [9, 15], [10, 15], [11, 15]);
    shark.rect(6, 21, 13, 21, 'K').px('K', [14, 20], [7, 22], [9, 22], [11, 22], [13, 22]).px('W', [6, 22], [8, 22], [10, 22], [12, 22]);
    shark.px('K', [16, 17], [16, 18], [16, 19], [18, 17], [18, 18], [18, 19]);
    const bits = part().rows(29, 5, ['.YY.', 'OYKY', '.YYY', 'YYYY']).rows(25, 22, ['.W.', 'W.W', '.W.']).px('W', [30, 15], [27, 12], [5, 13]).rows(30, 24, ['..O..', 'OOOOO', '.OOO.', '.O.O.']);
    const stand = part().rect(1, 33, 38, 35, 'Y').outline();
    stand.stripes('K', 6, 3, { only: 'Y' });
    return s.draw(tank).draw(shark).draw(bits).draw(stand);
  }],

  ['flying saucer', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [10, 8], [35, 2], [31, 9], [2, 16], [37, 18], [8, 22], [33, 24], [25, 1]).twinkle(5, 11, 'W').twinkle(36, 12, 'W');
    s.circ(4, 4, 2.6, 'Y').circ(5.2, 3.2, 2.2, 'V');
    s.ell(8, 42, 18, 9, 'D').ell(32, 43, 16, 9, 'D').rect(0, 38, 39, 39, 'D');
    s.px('G', [3, 35], [4, 34], [9, 34], [12, 35], [30, 35], [34, 35], [36, 36], [27, 37], [5, 37], [15, 37]);
    // the beam lightens whatever is behind it
    s.where((x, y) => y >= 17 && y <= 39 && Math.abs(x - 19.5) <= 5 + (y - 17) * 0.34, 'B').where((x, y) => s.get(x, y) === 'B' && y >= 35 && Math.abs(x - 19.5) <= 5 + (y - 17) * 0.34 && (y >= 38 || Math.abs(x - 19.5) > 9 - (38 - y) * 3), 'G');
    s.px('C', [16, 20], [23, 22], [14, 26], [25, 28], [22, 18], [13, 31], [27, 33]);
    const cow = part().rows(14, 24, ['.W.W........', 'WWWW..WWWWW.', 'WKWWWWWWKKWW', 'MMWWWKKWWKWW', 'MM.WWKKWWWWW', '...WWWWWWWW.', '...W.W.MW.W.', '...W.W..W.W.']).outline();
    cow.px('K', [17, 32], [19, 32], [22, 32], [24, 32]).px('S', [21, 29], [22, 29]);
    const dome = part().ell(19.5, 10, 7, 6.6, 'C').rect(0, 11, 39, 39, '.').outline();
    dome.rows(16, 6, ['KKK..KKK', 'KRK..KRK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK']).px('W', [14, 7], [15, 6], [15, 5], [14, 8]).px('B', [25, 8], [25, 9], [24, 10], [25, 10]);
    const disc = part().ell(19.5, 13.5, 17, 4.4, 'S').outline();
    disc.shade('S', 'V', { depth: 1 }).arc(19.5, 13.5, 15, 3, 195, 262, 'W').rect(12, 11, 27, 11, 'K');
    for (let i = 0; i < 6; i++) disc.rect(5 + i * 6, 14, 6 + i * 6, 15, i % 2 ? 'R' : 'Y');
    const under = part().ell(19.5, 17.5, 7, 1.6, 'S').outline().rect(15, 17, 24, 17, 'Y').rect(14, 18, 25, 18, 'V');
    return s.draw(under).draw(disc).draw(dome).draw(cow);
  }],

  ['giant robot', () => {
    const s = scene(S, S, 'C');
    s.cloud(5, 9, 10, 'W').cloud(35, 20, 9, 'W').cloud(2, 24, 7, 'W');
    // a town, about knee high
    for (const [x0, x1, y] of [[0, 3, 30], [4, 7, 33], [32, 35, 29], [36, 39, 32], [17, 22, 34]]) s.rect(x0, y, x1, 39, 'U');
    s.px('Y', [1, 32], [2, 35], [5, 35], [33, 31], [34, 34], [37, 34], [38, 37], [19, 36], [1, 37], [33, 37]).px('K', [1, 29], [33, 28], [33, 27]);
    s.band(38, 39, 'V');
    const legs = part().rect(11, 26, 17, 34, 'P').rect(22, 26, 28, 34, 'P').rect(14, 23, 25, 26, 'V').rrect(8, 34, 18, 37, 1, 'S').rrect(21, 34, 31, 37, 1, 'S').outline();
    legs.shade('P', 'V', { depth: 2 }).shade('S', 'V').rect(11, 29, 17, 30, 'S').rect(22, 29, 28, 30, 'S').px('W', [9, 34], [10, 34], [22, 34], [23, 34], [11, 29], [22, 29]).px('K', [14, 24], [19, 24], [20, 24], [25, 24]);
    const arms = part().rect(2, 15, 6, 24, 'P').rect(33, 15, 37, 24, 'P').rrect(1, 24, 7, 29, 1, 'S').rrect(32, 24, 38, 29, 1, 'S').outline();
    arms.shade('P', 'V').shade('S', 'V').px('K', [3, 28], [3, 29], [5, 28], [5, 29], [34, 28], [34, 29], [36, 28], [36, 29]).px('W', [2, 24], [33, 24]).rect(2, 19, 6, 19, 'K').rect(33, 19, 37, 19, 'K');
    const body = part().poly([[8, 12], [31, 12], [28, 23], [11, 23]], 'P').circ(6, 13, 3.6, 'S').circ(33, 13, 3.6, 'S').outline();
    body.shade('P', 'V', { depth: 2 }).shade('S', 'V').px('W', [4, 11], [5, 10], [31, 11], [32, 10]).px('M', [10, 13], [11, 13], [12, 13], [10, 14], [10, 15]);
    // the driver sits in the chest
    body.rrect(14, 14, 25, 21, 2, 'K').rect(15, 15, 24, 20, 'Y').rows(17, 16, ['KK..KK', 'RK..KR', 'KKKKKK', 'KKKKKK', 'KKKKKK']).px('W', [15, 15], [16, 15]).px('O', [15, 20], [16, 20], [23, 20], [24, 20], [24, 19], [24, 18], [15, 19]);
    const head = part().rrect(13, 3, 26, 10, 2, 'P').rect(17, 11, 22, 11, 'V').rect(19, 0, 20, 2, 'S').outline();
    head.shade('P', 'V', { depth: 1 }).rect(14, 5, 25, 7, 'K').poly([[15, 5], [18, 6.4], [18, 7], [15, 7]], 'R').poly([[24, 5], [21, 6.4], [21, 7], [24, 7]], 'R').px('Y', [19, 0], [20, 0]).px('M', [14, 3], [15, 3], [14, 4]);
    head.rect(17, 9, 22, 9, 'K').px('S', [18, 9], [20, 9], [22, 9]);
    return s.draw(legs).draw(arms).draw(body).draw(head);
  }],

  ['world map', () => {
    const s = scene(S, S, 'U');
    bricks(s, 0, 39, 'P', 10, 20, 9);
    const map = part().rect(2, 2, 37, 30, 'N').outline();
    map.edge('N', 'A', 'tl', { against: 'K' }).rect(4, 4, 35, 28, 'C').rect(3, 3, 36, 3, 'K').rect(3, 29, 36, 29, 'K').rect(3, 3, 3, 29, 'K').rect(36, 3, 36, 29, 'K');
    map.rows(4, 5, [
      '................................',
      '..GGG.......G..GGGGGGGGGGGG.....',
      'GGGGGGGG...GG.GGGGGGGGGGGGGGGG..',
      'GGGGGGGGG....GGGGGGGGGGGGGGGGGG.',
      '.GGGGGGGG...GG.GGGGGGGGGGGGGGG..',
      '..GGGGGGG...GGGGGGGGGGGGGGGGG.G.',
      '...GGGGG....GGG.GGGGGGGGGGGG..G.',
      '...GGGG......GGGGG.GGGGGGGG.....',
      '....GGG.....GGGGGG..GGG.GGG.....',
      '.....GG.....GGGGGGG..G...G......',
      '......GGG...GGGGGGG......GG.....',
      '......GGGG...GGGGGG.......G.G...',
      '......GGGGG...GGGG.........GG...',
      '......GGGGG...GGGG...........G..',
      '.......GGGG...GGG..........GGGG.',
      '.......GGG....GGG.........GGGGGG',
      '.......GGG.....G..........GGGGGG',
      '.......GG..................GG.GG',
      '.......G........................',
      '.......G......................G.',
      '................................',
      '...WWWWWWWWWWWWWWWWWWWWWWWWW....',
      '.WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.',
    ]);
    map.shade('G', 'D');
    // the plan: dotted routes from pin to pin, and a cross where it all ends
    const dots = (a, b, c) => { for (let i = 1; i < 12; i++) { const u = i / 12, v = 1 - u; if (i % 2) map.set(Math.round(v * v * a[0] + 2 * v * u * b[0] + u * u * c[0]), Math.round(v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]), 'W'); } };
    dots([9, 9], [13, 3], [19, 8]); dots([19, 8], [25, 3], [29, 9]); dots([9, 9], [5, 16], [12, 18]); dots([29, 9], [36, 14], [32, 21]);
    for (const [x, y] of [[9, 9], [19, 8], [29, 9], [12, 18], [32, 21]]) map.rows(x - 1, y - 2, ['RRR', 'RRR', '.K.']).px('W', [x - 1, y - 2]);
    map.rows(18, 14, ['.RRR.', 'R...R', 'R.R.R', 'R...R', '.RRR.']);
    // a pointer, and the hand of the mastermind
    const stick = part().line(22, 18, 33, 35, 'Y', 1.7).outline();
    stick.px('O', [23, 20], [25, 23], [27, 26], [29, 29], [31, 32]).px('R', [21, 17], [22, 17], [21, 18]);
    const hand = part().circ(34, 36, 3.2, 'K').poly([[33, 39], [39, 33], [39, 39]], 'P').outline();
    hand.px('V', [32, 34], [33, 33], [34, 33], [32, 35]).px('W', [35, 39], [36, 38], [37, 37], [38, 36], [39, 35]).px('K', [36, 39], [37, 38], [38, 37], [39, 36]).shade('P', 'V');
    return s.draw(map).draw(stick).draw(hand);
  }],

  ['castle storm', () => {
    const s = scene(S, S, 'U');
    for (const [x, y, w] of [[6, 6, 15], [31, 5, 17], [19, 3, 12]]) s.cloud(x, y, w, 'P');
    s.rect(0, 0, 39, 1, 'P').px('V', [2, 7], [3, 7], [4, 7], [9, 7], [10, 7], [26, 6], [27, 6], [28, 6], [34, 6], [35, 6]);
    for (const [x, y] of [[13, 12], [23, 9], [2, 22], [12, 5], [25, 14], [38, 30], [33, 31], [1, 16], [37, 1], [29, 3]]) s.px('C', [x, y], [x - 1, y + 1]);
    s.ell(19.5, 42, 26, 11, 'K').px('D', [6, 34], [7, 33], [8, 33], [27, 32], [28, 33], [32, 34], [33, 35], [3, 37], [36, 37], [23, 32], [24, 32], [12, 32], [1, 36], [38, 36], [9, 35], [10, 35], [30, 36], [31, 36], [20, 34], [15, 35]);
    // the big flash
    const bolt = part().poly([[35, 7], [31, 16], [34, 16], [30, 28], [38, 14], [35, 14], [38, 7]], 'Y');
    bolt.px('W', [35, 9], [34, 11], [34, 13], [35, 15], [34, 17], [33, 19], [32, 22]).px('O', [31, 27], [30, 28], [31, 25], [37, 8], [38, 8], [37, 10]);
    const walls = part().rect(10, 17, 22, 32, 'S').rect(2, 13, 9, 33, 'S').rect(23, 18, 29, 33, 'S').rect(14, 11, 19, 17, 'S');
    for (const x of [10, 21]) walls.rect(x, 15, x + 1, 16, 'S');
    walls.outline();
    walls.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'l', { against: 'K' });
    walls.px('V', [5, 22], [6, 22], [12, 23], [13, 23], [25, 28], [26, 28], [20, 28], [4, 30], [5, 30]);
    // lit windows and the gate
    for (const [x, y] of [[5, 16], [5, 25], [25, 21], [16, 13]]) walls.rect(x, y, x + 1, y + 2, 'Y').px('K', [x, y - 1], [x + 1, y - 1]).px('O', [x + 1, y + 2], [x + 1, y + 1]);
    walls.rect(11, 20, 12, 21, 'Y').rect(20, 20, 21, 21, 'Y').rrect(13, 25, 19, 32, 2, 'K').rect(14, 27, 18, 32, 'N').rect(16, 27, 16, 32, 'K').px('Y', [17, 30]).px('K', [14, 29], [15, 29], [17, 29], [18, 29]);
    const roofs = part().poly([[5.5, 3], [0, 12], [11, 12]], 'B').poly([[26, 9], [21, 17], [31, 17]], 'B').poly([[16.5, 3], [12, 10], [21, 10]], 'B').outline();
    roofs.shade('B', 'V', { depth: 1 }).px('C', [5, 5], [4, 7], [3, 9], [25, 11], [24, 13], [16, 5], [15, 7]);
    const flag = part().rect(16, 0, 16, 2, 'K').rows(17, 0, ['RRRR', 'RRR.', 'R...']);
    return s.draw(bolt).draw(walls).draw(roofs).draw(flag);
  }],
];
