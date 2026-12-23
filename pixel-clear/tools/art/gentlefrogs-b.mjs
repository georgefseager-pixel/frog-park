// Gentlefrogs, part two: grand places to practise good manners. 44 x 44.
// Polished, old-fashioned and a little grand: deep blues, plums, burgundy, gold and cream.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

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

// A tiled floor seen in perspective: rows get deeper towards the viewer and the
// joints fan out from a vanishing point at (21.5, vy). bands: the top row of each rank.
const tiles = (s, bands, vy, w0, c1, c2) => s.where((x, y) => y >= bands[0], c1).where((x, y) => {
  if (y < bands[0]) return false;
  let r = 0;
  while (r + 1 < bands.length && y >= bands[r + 1]) r++;
  const c = Math.floor(((x - 21.5) * (bands[0] - vy)) / ((y - vy) * w0) + 50);
  return (r + c) % 2 === 0;
}, c2);

// Tips a layer over: each column slides down by fn(x) pixels.
const tip = (l, fn) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, y + fn(x), l.g[y][x]);
  return out;
};

// A candle flame, three pixels tall, with its base centred on (x, y).
const flame = (l, x, y) => l.px('O', [x, y - 2]).px('Y', [x, y - 1], [x - 1, y], [x + 1, y]).px('W', [x, y]);

// A small frog's head, nine pixels wide and seven tall, with its top left at
// (x, y): two eye bumps and a wide smile.
const head = (l, x, y, c) => l.rows(x, y, ['.cc...cc.', 'cccc.cccc', 'cKcccccKc', 'ccccccccc', 'cKcccccKc', '.cKKKKKc.', '..ccccc..'].map((r) => r.replaceAll('c', c)));

// A spoked wheel: dark tyre, gold felloe and spokes, with the scene showing through.
const wheel = (l, cx, cy, r, step = 45) => {
  l.where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= r - 0.8 && d > r - 1.9; }, 'Y');
  for (let a = 0; a < 180; a += step) {
    const co = Math.cos((a * Math.PI) / 180) * (r - 1), si = Math.sin((a * Math.PI) / 180) * (r - 1);
    l.line(cx - co, cy - si, cx + co, cy + si, 'Y');
  }
  l.where((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= r + 0.25 && d > r - 0.8; }, 'K');
  return l.circ(cx, cy, 1.3, 'K');
};

export const pictures = [
  ['croquet lawn', () => {
    const s = scene(S, S, 'G');
    s.band(0, 8, 'C').cloud(9, 6, 11, 'W');
    // a tea tent beyond the hedge
    s.poly([[26, 9], [33, 2], [40, 9]], 'W').px('R', [33, 1], [34, 1], [33, 0]).rect(31, 4, 32, 9, 'R').rect(35, 5, 36, 9, 'R').rect(28, 8, 28, 9, 'R').rect(39, 8, 39, 9, 'R');
    for (let x = 1; x < S; x += 5) s.circ(x + 0.5, 12, 3.1, 'D');
    s.band(12, 15, 'D');
    for (let x = 2; x < S; x += 5) s.px('G', [x, 10], [x + 1, 10], [x - 1, 11]);
    s.px('D', [2, 30], [3, 29], [20, 26], [21, 25], [40, 30], [41, 29], [3, 41], [4, 40], [21, 41], [22, 40], [41, 42]);
    s.px('W', [22, 37], [1, 35], [35, 27]).px('Y', [23, 37], [2, 35], [36, 27]);
    // the peg and a far hoop
    const peg = part().rect(21, 8, 22, 20, 'W').outline();
    peg.rect(21, 10, 22, 11, 'B').rect(21, 13, 22, 14, 'R').rect(21, 16, 22, 17, 'Y').px('S', [22, 8], [22, 9], [22, 12], [22, 15], [22, 18], [22, 19], [22, 20]);
    const far = part().rect(27, 13, 27, 22, 'W').rect(33, 13, 33, 22, 'W').rect(28, 12, 32, 12, 'W').outline();
    s.ell(29, 25.5, 3, 1, 'D').ell(41, 30, 2.4, 1, 'D');
    const black = part().circ(40.5, 28.5, 2.5, 'K').px('S', [39, 27], [40, 27]);
    const blue = part().circ(28.5, 23.5, 2.7, 'B').outline();
    blue.shade('B', 'V').px('C', [27, 22], [28, 22], [27, 23]);
    // the near hoop, with red on its way through
    const hoop = part().rrect(5, 15, 18, 46, 3, 'W').rrect(7, 17, 16, 46, 2, '.');
    hoop.where((x, y) => y > 39, '.').outline();
    hoop.shade('W', 'S');
    s.ell(12, 39.5, 5, 1.3, 'D');
    const red = part().circ(11.5, 35.5, 3.6, 'R').outline();
    red.shade('R', 'U').px('W', [10, 33], [11, 33], [10, 34]);
    s.ell(24.5, 34, 4, 1.2, 'D');
    const yel = part().circ(23.5, 31.5, 3.1, 'Y').outline();
    yel.shade('Y', 'O').px('W', [22, 30], [23, 30], [22, 31]);
    // the mallet
    s.ell(33, 40.5, 8, 1.4, 'D');
    const mal = part();
    capsule(mal, 33, 34, 40.5, 10, 0.9, 'A');
    mal.outline();
    mal.where((x, y) => mal.get(x, y) === 'A' && y <= 17, 'R');
    const mhead = part().rrect(26, 34, 39, 39, 2, 'N').outline();
    mhead.shade('N', 'U').rect(28, 34, 29, 39, 'Y').rect(36, 34, 37, 39, 'Y').px('O', [28, 39], [29, 39], [36, 39], [37, 39]).px('A', [30, 35], [31, 35], [32, 35], [33, 35]);
    return s.draw(peg).draw(far).draw(black).draw(blue).draw(hoop).draw(red).draw(yel).draw(mal).draw(mhead);
  }],

  ['grand piano', () => {
    const s = scene(S, S, 'A');
    for (let x = 2; x < S; x += 6) s.rect(x, 0, x + 2, 31, 'W');
    s.band(32, 33, 'W').band(33, 33, 'S').band(34, 43, 'N');
    s.rect(0, 34, 43, 34, 'K').rect(3, 37, 42, 43, 'R').rect(3, 37, 42, 37, 'U').rect(4, 39, 41, 39, 'Y').rect(4, 42, 41, 42, 'O');
    for (let x = 6; x < 41; x += 4) s.px('U', [x, 40], [x + 1, 41]);
    const p = part();
    p.poly([[16, 20], [19, 4], [28, 2], [36, 5], [41, 11], [42, 20]], 'K');
    p.rrect(14, 21, 42, 27, 2, 'K').rect(8, 25, 15, 28, 'K').rect(8, 22, 14, 24, 'W');
    p.poly([[9, 29], [12, 29], [11, 37], [10, 37]], 'K').poly([[37, 28], [40, 28], [39, 37], [38, 37]], 'K');
    p.rect(9, 38, 12, 38, 'Y').rect(37, 38, 40, 38, 'Y');
    p.rect(23, 28, 23, 35, 'K').rect(26, 28, 26, 35, 'K').rect(22, 36, 27, 37, 'K').px('Y', [22, 38], [24, 38], [25, 38], [27, 38]);
    p.outline();
    p.poly([[18, 19], [20.5, 6], [28, 4], [35, 7], [39.5, 12], [40, 19]], 'V');
    p.line(23, 7, 21, 17, 'B').line(25, 6, 23, 17, 'B').line(31, 6, 30, 12, 'B').px('S', [21, 7], [22, 6]);
    p.rect(17, 20, 41, 20, 'Y').line(34, 19, 37, 10, 'Y').px('O', [20, 20], [24, 20], [28, 20], [32, 20], [36, 20], [40, 20]);
    p.rect(16, 22, 40, 22, 'V').px('S', [16, 22], [17, 22], [18, 22], [19, 22], [41, 23], [41, 24], [40, 26]).px('V', [9, 30], [9, 31], [10, 33], [10, 35], [37, 29], [37, 31], [38, 33], [38, 35], [9, 26], [10, 26], [11, 26]);
    p.px('K', [9, 22], [11, 22], [13, 22], [9, 23], [11, 23], [13, 23]).rect(8, 24, 14, 24, 'S');
    const sheet = part().rect(13, 13, 14, 20, 'K').rect(5, 10, 12, 20, 'W').outline();
    sheet.rect(6, 12, 11, 12, 'S').rect(6, 15, 11, 15, 'S').rect(6, 18, 11, 18, 'S');
    sheet.px('K', [6, 13], [8, 11], [8, 12], [10, 13], [11, 14], [7, 16], [7, 15], [9, 17], [10, 16], [10, 15], [6, 19], [8, 18], [8, 17], [11, 19]);
    const stool = part().rect(1, 28, 5, 30, 'R').outline();
    stool.px('U', [5, 30], [4, 30], [3, 30], [5, 29]).rect(1, 32, 1, 39, 'K').rect(5, 32, 5, 39, 'K').rect(1, 35, 5, 35, 'K');
    // a few notes drifting off
    s.rows(1, 15, ['.UU', '.U.', '.U.', 'UU.', 'UU.']).rows(2, 3, ['.UUUU', '.U..U', '.U..U', 'UU.UU', 'UU.UU']).rows(10, 1, ['.UU', '.U.', '.U.', 'UU.', 'UU.']);
    return s.draw(p).draw(sheet).draw(stool);
  }],

  ['station clock', () => {
    const s = scene(S, S, 'C');
    s.cloud(37, 18, 12, 'W').cloud(42, 12, 9, 'W').cloud(31, 13, 7, 'W');
    s.ell(9, 35, 16, 7, 'G').ell(36, 36, 15, 6, 'G').px('D', [3, 31], [4, 30], [5, 31], [12, 30], [13, 29], [14, 30], [34, 32], [35, 31], [36, 32], [41, 32], [42, 31]);
    s.band(34, 35, 'N').band(34, 34, 'K');
    for (let x = 1; x < S; x += 4) s.px('K', [x, 35]);
    // the platform
    s.band(36, 43, 'S').band(36, 36, 'W').band(37, 37, 'V');
    for (let x = 6; x < S; x += 10) s.rect(x, 38, x, 39, 'V').rect(x + 5, 41, x + 5, 43, 'V');
    s.rect(0, 40, 43, 40, 'V');
    // the canopy
    const can = part().rect(0, 0, 43, 4, 'U');
    for (let x = 0, i = 0; x < S; x += 4, i++) can.rect(x, 5, x + 3, 8, i % 2 ? 'R' : 'W').px(i % 2 ? 'R' : 'W', [x + 1, 9], [x + 2, 9]);
    can.outline();
    can.rect(0, 0, 43, 0, 'K').rect(0, 4, 43, 4, 'K').px('S', [3, 8], [11, 8], [19, 8], [27, 8], [35, 8], [43, 8]).px('U', [7, 8], [15, 8], [23, 8], [31, 8], [39, 8]);
    for (let x = 2; x < S; x += 6) can.px('R', [x, 2], [x + 1, 2]);
    // an iron column
    const col = part().rect(4, 10, 6, 35, 'D').rect(3, 10, 7, 11, 'D').rect(3, 33, 7, 35, 'D').rect(2, 36, 8, 37, 'D');
    col.curve([7, 17], [8, 11], [13, 10], 'D').curve([3, 17], [2, 11], [-3, 10], 'D');
    col.outline();
    col.rect(4, 13, 4, 31, 'G').rect(3, 12, 7, 12, 'Y').rect(3, 32, 7, 32, 'Y').px('G', [3, 33], [2, 36], [3, 36]);
    // the clock
    const ck = part().rect(21, 9, 22, 10, 'K').rect(20, 10, 23, 11, 'Y').circ(21.5, 20.5, 8.4, 'Y').rect(21, 29, 22, 30, 'Y').outline();
    ck.edge('Y', 'O', 'br', { against: 'K', depth: 2 }).circ(21.5, 20.5, 6.4, 'W').edge('W', 'S', 'tl', { against: 'Y' }).edge('W', 'S', 'tl', { against: 'O' });
    ck.px('K', [21, 15], [22, 15], [21, 26], [22, 26], [16, 20], [16, 21], [27, 20], [27, 21]).px('S', [24, 16], [26, 18], [26, 23], [24, 25], [19, 25], [17, 23], [17, 18], [19, 16]);
    ck.line(21, 20, 18, 18, 'K').line(22, 20, 25, 17, 'K').line(22, 21, 25, 16, 'K').rect(21, 20, 22, 21, 'R');
    ck.px('W', [15, 14], [16, 13], [17, 13]);
    // luggage waiting for the train
    const trunk = part().rrect(29, 30, 41, 38, 1, 'N').outline();
    trunk.shade('N', 'U').rect(32, 30, 33, 38, 'A').rect(37, 30, 38, 38, 'A').px('Y', [29, 30], [41, 30], [29, 38], [41, 38], [35, 33], [35, 34]).px('N', [33, 30], [38, 30]);
    const bag = part().rrect(31, 24, 39, 28, 1, 'R').rect(34, 22, 36, 22, 'K').px('K', [33, 23], [37, 23]).outline();
    bag.shade('R', 'U').px('Y', [33, 26], [37, 26]).px('W', [34, 25], [35, 25], [36, 25]);
    return s.draw(can).draw(col).draw(ck).draw(trunk).draw(bag);
  }],

  ['club doorway', () => {
    const s = scene(S, S, 'U');
    for (let y = 1, i = 0; y < 40; y += 3, i++) for (let x = (i % 2) * 4 - 2; x < S; x += 8) s.rect(x, y, x + 2, y, 'R');
    s.circ(38.5, 11, 7.6, 'R').circ(38.5, 11, 5.4, 'O');
    s.band(41, 43, 'S').band(41, 41, 'W');
    for (let x = 3; x < S; x += 9) s.rect(x, 42, x, 43, 'V');
    // the door
    const door = part().rect(13, 12, 26, 36, 'B').outline();
    door.rect(13, 12, 26, 18, 'K').where((x, y) => y <= 17 && y >= 13 && Math.hypot(x - 19.5, y - 17.5) <= 5.6, 'Y');
    door.px('K', [19, 13], [20, 13], [19, 14], [20, 14], [19, 15], [20, 15], [17, 15], [16, 14], [22, 15], [23, 14], [15, 17], [16, 16], [24, 17], [23, 16]).px('W', [18, 16], [19, 16], [20, 16], [21, 16], [19, 17], [20, 17], [18, 17], [21, 17]);
    door.rect(13, 19, 13, 36, 'K').rect(26, 19, 26, 36, 'K');
    for (const [x, y, h] of [[15, 21, 6], [21, 21, 6], [15, 30, 5], [21, 30, 5]]) door.rect(x, y, x + 3, y + h - 1, 'V').rect(x, y, x + 3, y, 'K').rect(x, y, x, y + h - 1, 'K');
    door.rect(19, 19, 20, 36, 'B').px('V', [20, 19], [20, 22], [20, 25], [20, 28], [20, 31], [20, 34], [25, 20], [25, 24], [25, 28], [25, 32], [25, 36], [20, 36]);
    door.px('Y', [18, 29], [21, 29]).rows(18, 23, ['.YY.', 'Y..Y', '.YY.']);
    // the porch
    const porch = part().poly([[5, 8], [19.5, 0], [34, 8]], 'W').rect(6, 9, 33, 11, 'W').rect(8, 12, 11, 36, 'W').rect(28, 12, 31, 36, 'W').rect(7, 12, 12, 12, 'W').rect(27, 12, 32, 12, 'W').rect(7, 35, 12, 36, 'W').rect(27, 35, 32, 36, 'W');
    porch.rect(6, 37, 33, 38, 'W').rect(4, 39, 35, 40, 'W');
    porch.outline();
    porch.rect(6, 11, 33, 11, 'S').rect(11, 13, 11, 34, 'S').rect(31, 13, 31, 34, 'S').rect(9, 13, 9, 34, 'S').rect(29, 13, 29, 34, 'S').rect(6, 38, 33, 38, 'S').rect(4, 40, 35, 40, 'S').rect(5, 39, 34, 39, 'W');
    porch.poly([[10, 7], [19.5, 2], [29, 7]], 'S').poly([[12, 7], [19.5, 3], [27, 7]], 'W').rows(17, 4, ['.KKK.', '.KKK.', 'KKKKK']).px('R', [18, 5], [19, 5], [20, 5]);
    porch.rect(15, 37, 24, 40, 'R').rect(15, 38, 24, 38, 'U').rect(15, 40, 24, 40, 'U').px('Y', [15, 37], [24, 37], [15, 39], [24, 39]);
    // bay trees in tubs
    const bay = part().circ(9.5, 26.5, 3.3, 'D').rect(9, 30, 10, 32, 'N').rect(7, 33, 12, 36, 'N').mirror(19.5).outline();
    bay.shade('N', 'K', { sides: 'r' }).px('G', [8, 24], [9, 24], [7, 25], [8, 25], [10, 26], [28, 24], [29, 24], [27, 25], [28, 25], [30, 26]).px('Y', [7, 34], [12, 34], [27, 34], [32, 34], [9, 34], [10, 34], [29, 34], [30, 34]);
    // the street lamp
    const lamp = part().rect(38, 17, 39, 40, 'K').rect(36, 39, 41, 40, 'K').rect(37, 37, 40, 38, 'K').rect(36, 18, 41, 18, 'K').rect(37, 16, 40, 16, 'K');
    lamp.poly([[35, 8], [42, 8], [40, 15], [37, 15]], 'Y').rect(34, 6, 43, 7, 'K').rect(36, 5, 41, 5, 'K').rect(38, 3, 39, 4, 'K');
    lamp.outline();
    lamp.rect(38, 9, 39, 13, 'W').px('O', [36, 9], [41, 9], [37, 12], [40, 12], [37, 14], [40, 14]).px('S', [38, 20], [38, 24], [38, 28], [38, 32], [36, 39], [37, 37]).px('K', [38, 8], [39, 8]);
    return s.draw(door).draw(porch).draw(bay).draw(lamp);
  }],

  ['manor house', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 6, 11, 'W').cloud(39, 5, 9, 'W');
    s.rows(19, 2, ['K.K', '.K.']).rows(24, 4, ['K.K', '.K.']);
    for (const [x, y, r] of [[1, 22, 5], [6, 26, 4], [42, 22, 5], [37, 26, 4]]) s.circ(x, y, r, 'D');
    s.px('G', [0, 19], [1, 18], [2, 19], [5, 24], [6, 23], [41, 19], [42, 18], [36, 24], [37, 23]);
    s.band(30, 43, 'G').band(30, 30, 'D');
    // the drive: a turning circle before the door and a sweep away to the gate
    s.ell(21.5, 35.5, 15, 4.6, 'A').poly([[27, 38], [36, 36], [43, 39], [43, 43], [31, 43]], 'A');
    s.edge('A', 'N', 'b').ell(21.5, 35.2, 8.5, 2, 'G').edge('G', 'D', 'b', { against: 'A' });
    s.px('D', [3, 36], [4, 35], [5, 41], [6, 40], [14, 42], [15, 41], [40, 33], [41, 32]);
    const bush = part().circ(21.5, 33.5, 2.2, 'D').outline();
    bush.px('G', [20, 32], [21, 32], [20, 33]).px('M', [22, 34], [23, 33], [21, 35]);
    // the house
    const h = part();
    h.rect(11, 3, 13, 8, 'R').rect(30, 3, 32, 8, 'R');
    h.poly([[5, 13], [9, 7], [34, 7], [38, 13]], 'V');
    h.rect(6, 14, 37, 29, 'R').rect(5, 13, 38, 13, 'W').poly([[15, 13], [21.5, 6], [28, 13]], 'W');
    h.outline();
    h.rect(11, 3, 13, 3, 'W').px('U', [13, 4], [13, 5], [13, 6], [32, 4], [32, 5], [32, 6]);
    h.rect(10, 7, 33, 7, 'S').px('B', [8, 10], [9, 10], [12, 11], [13, 11], [31, 10], [32, 10], [34, 11], [35, 11], [11, 9], [30, 9]);
    h.poly([[17, 13], [21.5, 8], [26, 13]], 'W').rect(30, 3, 32, 3, 'W').rect(16, 13, 27, 13, 'S').rect(21, 10, 22, 11, 'V');
    for (const x of [8, 12, 29, 33]) for (const y of [16, 23]) h.rect(x, y, x + 2, y + 3, 'V').px('C', [x, y], [x + 1, y], [x, y + 1]).rect(x, y - 1, x + 2, y - 1, 'W').rect(x, y + 4, x + 2, y + 4, 'W');
    h.rect(20, 15, 23, 17, 'V').px('C', [20, 15], [21, 15]).rect(20, 18, 23, 18, 'W');
    h.rect(16, 19, 27, 20, 'W').rect(16, 20, 27, 20, 'S').rect(17, 21, 18, 29, 'W').rect(25, 21, 26, 29, 'W').rect(18, 21, 18, 29, 'S').rect(26, 21, 26, 29, 'S');
    h.rect(20, 23, 23, 29, 'U').rect(20, 21, 23, 22, 'Y').px('Y', [21, 26]).px('K', [22, 23], [22, 24], [22, 25], [22, 27], [22, 28], [22, 29]);
    for (let y = 15; y < 29; y += 2) h.px('W', [6, y], [37, y]);
    h.px('U', [10, 21], [11, 21], [15, 16], [14, 28], [15, 28], [28, 21], [35, 21], [36, 28], [31, 14]);
    h.px('D', [6, 28], [7, 28], [7, 27], [6, 26], [8, 29], [7, 29], [6, 29]).px('G', [6, 27], [7, 26]);
    s.draw(h).draw(bush);
    s.px('M', [8, 31], [11, 31], [14, 31], [29, 31], [32, 31], [35, 31]).px('R', [9, 31], [33, 31], [13, 31], [30, 31]).px('D', [10, 31], [12, 31], [31, 31], [34, 31], [7, 31], [36, 31]);
    s.rect(18, 30, 25, 30, 'W').rect(17, 31, 26, 31, 'S');
    return s;
  }],

  ['rowing boat', () => {
    const s = scene(S, S, 'A');
    s.circ(8, 8, 4.6, 'Y').circ(8, 8, 2.8, 'W');
    s.rect(15, 4, 22, 4, 'W').rect(17, 3, 20, 3, 'W').rect(0, 13, 4, 13, 'W');
    for (let x = 0; x < S; x += 4) s.circ(x + 1, 16.5 - (x % 3), 2.8, 'D');
    s.band(17, 19, 'D');
    for (let x = 1; x < S; x += 8) s.px('G', [x, 15], [x + 1, 14], [x + 4, 16]);
    s.band(20, 43, 'B').band(20, 20, 'C');
    for (const [x, y, w] of [[2, 24, 5], [28, 23, 4], [0, 30, 3], [1, 38, 6], [24, 41, 7], [36, 36, 6], [12, 42, 5], [39, 42, 4], [38, 30, 5]]) s.rect(x, y, x + w - 1, y, 'C');
    s.ell(21.5, 35, 17, 1.6, 'V').rect(6, 37, 12, 37, 'V').rect(26, 37, 34, 37, 'V');
    // a swan, far off
    const swan = part().rows(1, 17, ['....WW.', '....W..', '.W..W..', 'WWWWW..', 'WWWWWW.', '.WWWW..']).outline();
    swan.px('Y', [7, 17]).px('S', [4, 22], [5, 21], [6, 21], [3, 22]);
    // the boat
    const boat = part().where((x, y) => y >= 27 && y <= 34 && ((x - 21.5) / 17.5) ** 2 + ((y - 27) / 7.5) ** 2 <= 1, 'N').px('N', [4, 26], [39, 26], [5, 26], [38, 26]);
    boat.outline();
    boat.rect(4, 27, 39, 27, 'A').where((x, y) => boat.get(x, y) === 'N' && y === 30, 'K').px('A', [6, 26], [37, 26]);
    boat.where((x, y) => boat.get(x, y) !== null && y >= 34, '.');
    // the rower, in a straw boater
    const row = head(part(), 10, 14, 'G').rows(10, 11, ['..AAAAA..', '..RRRRR..', 'AAAAAAAAA']).rows(11, 21, ['.BBWBB.', 'BBBRBBB', 'BBBRBBBBB', 'BBBBBBB.BG', 'BBBBBBB', 'BBBBBBB']).outline();
    row.shade('B', 'V').px('M', [10, 17], [18, 17]);
    // the passenger, under a very large parasol
    const tig = part().rows(25, 19, ['.GG.GG.', 'GGGGGGG', 'GKGGGKG', 'GGGGGGG', '.GKKKG.', '..GSG..', '.GGSGGG', '.GGSGG.']).outline();
    const hw = (y) => Math.sqrt(Math.max(0.03, 1 - ((13.5 - Math.min(y, 13)) / 7.5) ** 2));
    const par = part().where((x, y) => y <= 13 && ((x - 33) / 9.5) ** 2 + ((y - 13.5) / 7.5) ** 2 <= 1, 'W');
    for (const k of [-2, -1, 0, 1, 2]) par.circ(33 + k * 3.8, 13.8, 1.9, 'W');
    par.where((x, y) => par.get(x, y) === 'W' && Math.abs(Math.floor((x - 33) / (3.8 * hw(y)) + 0.5)) % 2 === 1, 'M');
    par.rect(33, 4, 33, 5, 'N').outline();
    par.shade('W', 'S', { against: 'K', sides: 'b' }).shade('M', 'R', { against: 'K', sides: 'b' });
    const stick = part().rect(33, 15, 33, 26, 'N').outline();
    const oar = part().line(20, 24, 7, 37, 'A');
    rell(oar, 5.5, 38.5, 3.2, 1.5, -45, 'A');
    oar.outline();
    oar.px('N', [5, 39], [6, 38], [4, 40]);
    // lily pads
    const pads = part().ell(36.5, 40, 4, 1.5, 'G').ell(17, 40.5, 3, 1.2, 'G').outline();
    pads.shade('G', 'D').px('M', [36, 39], [37, 39], [36, 38]).px('W', [37, 38]);
    s.draw(swan).draw(stick).draw(tig).draw(row).draw(boat).draw(par).draw(oar).draw(pads);
    return s.rect(7, 34, 12, 34, 'C').rect(15, 35, 30, 35, 'C').rect(31, 34, 36, 34, 'C').px('W', [16, 35], [17, 35], [25, 35], [9, 34], [33, 34]);
  }],

  ['carriage and horse', () => {
    const s = scene(S, S, 'M');
    s.circ(37, 6, 4.6, 'Y').circ(37, 6, 2.8, 'W');
    s.rect(1, 5, 9, 5, 'W').rect(3, 4, 7, 4, 'W').rect(24, 3, 30, 3, 'W').rect(0, 18, 3, 18, 'W');
    for (const [x0, x1, y] of [[0, 5, 27], [6, 10, 23], [11, 17, 29], [18, 22, 25], [23, 30, 28], [31, 35, 22], [36, 43, 26]]) s.rect(x0, y, x1, 36, 'P');
    s.px('P', [7, 22], [7, 21], [19, 24], [19, 23], [33, 21], [33, 20], [41, 25], [41, 24], [2, 26]).px('Y', [8, 26], [8, 27], [20, 28], [20, 29], [2, 30], [2, 31], [32, 25], [32, 26], [39, 29], [39, 30], [42, 33], [27, 31]);
    s.band(37, 43, 'S').band(37, 37, 'W');
    for (let y = 39; y < S; y += 2) for (let x = (y % 4) * 2; x < S; x += 7) s.rect(x, y, x + 2, y, 'V');
    // the horse
    const h = part();
    h.rect(8, 28, 9, 37, 'S').rect(13, 28, 14, 37, 'S');
    h.ell(11.5, 25, 6.5, 4, 'W').poly([[5, 23], [6, 13], [9, 14], [11, 22]], 'W');
    rell(h, 4.5, 13.5, 3.6, 2.1, -45, 'W');
    h.px('W', [7, 9], [7, 10], [8, 10]);
    h.rect(5, 28, 6, 37, 'W').rect(16, 28, 17, 37, 'W');
    h.curve([18, 23], [21, 25], [20, 31], 'S', 2);
    h.outline();
    h.shade('W', 'S', { against: 'K' }).line(9, 11, 11, 19, 'S').line(10, 12, 12, 20, 'S');
    h.px('K', [4, 12], [5, 37], [6, 37], [16, 37], [17, 37], [13, 37], [14, 37], [8, 37], [9, 37], [1, 16]).px('M', [3, 16]);
    h.line(6, 21, 10, 19, 'N').line(6, 22, 10, 20, 'N').px('R', [6, 7], [6, 6], [7, 6], [7, 5]).rect(10, 21, 13, 22, 'R').px('Y', [10, 23], [11, 23], [12, 23], [13, 23]);
    // the carriage
    const c = part();
    c.rrect(26, 15, 40, 27, 3, 'V').rect(26, 15, 40, 19, 'V').rect(25, 13, 41, 14, 'K').rect(20, 18, 26, 25, 'V').rect(18, 25, 22, 25, 'K');
    c.outline();
    c.rect(29, 16, 37, 23, 'Y').rect(30, 17, 36, 22, 'C').rows(31, 18, ['P.P.P', 'PPPPP', 'KPPPK', 'PPPPP', '.PPP.']).px('R', [30, 17], [30, 18], [36, 17], [36, 18]);
    c.rect(27, 25, 39, 25, 'Y').px('Y', [38, 21]).rect(20, 17, 25, 17, 'R').shade('V', 'K', { against: 'K' }).rect(26, 13, 40, 13, 'S');
    c.rows(41, 16, ['K', 'Y', 'Y', 'K']);
    const driver = head(part(), 17, 6, 'G').rows(18, 2, ['.KKKKK.', '.KKKKK.', '.RRRRR.', 'KKKKKKK']).rows(18, 13, ['.BBBBB.', 'BBBBBBB', 'GBBBBBB', 'BBBBBBB']).outline();
    driver.shade('B', 'V').px('S', [19, 2]);
    c.rect(22, 28, 41, 28, 'K');
    wheel(c, 35.5, 32.5, 5.6);
    wheel(c, 24.5, 34, 4.2, 90);
    s.line(3, 16, 17, 15, 'K').line(9, 26, 20, 26, 'N');
    return s.draw(h).draw(c).draw(driver);
  }],

  ['garden maze', () => {
    const s = scene(S, S, 'A');
    const hedge = part();
    const ring = (a) => hedge.rect(a, a, 43 - a, a + 1, 'G').rect(a, 42 - a, 43 - a, 43 - a, 'G').rect(a, a, a + 1, 43 - a, 'G').rect(42 - a, a, 43 - a, 43 - a, 'G');
    ring(0); ring(6); ring(12);
    // ways through, and dead ends
    hedge.rect(20, 42, 23, 43, '.').rect(9, 6, 12, 7, '.').rect(36, 26, 37, 29, '.').rect(12, 19, 13, 22, '.').rect(25, 30, 28, 31, '.');
    hedge.rect(2, 14, 5, 15, 'G').rect(29, 2, 30, 5, 'G').rect(38, 14, 41, 15, 'G').rect(10, 38, 11, 41, 'G').rect(33, 38, 34, 41, 'G');
    hedge.rect(8, 30, 11, 31, 'G').rect(20, 8, 21, 11, 'G').rect(32, 16, 35, 17, 'G').rect(18, 32, 19, 35, 'G');
    hedge.shade('G', 'D');
    // roses in the hedges
    [[5, 0], [17, 0], [34, 0], [0, 9], [0, 24], [0, 36], [15, 6], [29, 6], [6, 19], [6, 34], [42, 6], [42, 22], [42, 37], [14, 12], [26, 12], [12, 27], [30, 16], [36, 10], [36, 34], [8, 42], [30, 42], [16, 36], [28, 36], [30, 27]]
      .forEach(([x, y], i) => { if (hedge.get(x, y) === 'G') hedge.set(x, y, 'MRMYR'[i % 5]); });
    s.where((x, y) => hedge.get(x, y) === null && (hedge.get(x - 1, y) !== null || hedge.get(x, y - 1) !== null), 'K');
    s.px('W', [3, 9], [9, 3], [22, 3], [40, 20], [3, 30], [16, 40], [28, 9], [9, 22], [34, 34], [16, 16], [27, 27], [28, 17]);
    s.draw(hedge);
    // stone posts at the way in
    const posts = part().rect(18, 41, 19, 43, 'S').rect(24, 41, 25, 43, 'S').outline();
    posts.px('W', [18, 41], [24, 41]).px('Y', [18, 40], [19, 40], [24, 40], [25, 40], [18, 39], [25, 39]);
    // the fountain in the middle
    const f = part().circ(21.5, 21.5, 6.2, 'S').outline();
    f.shade('S', 'V').circ(21.5, 21.5, 4.9, 'B').px('C', [17, 21], [18, 20], [25, 24], [24, 25], [18, 24], [19, 25], [26, 21]);
    f.rect(19, 21, 24, 21, 'S').rect(21, 22, 22, 24, 'S').rect(20, 25, 23, 25, 'S').px('V', [24, 21], [22, 23], [22, 24], [23, 25]);
    f.rect(21, 17, 22, 20, 'W').px('W', [20, 18], [19, 19], [23, 18], [24, 19], [18, 22], [25, 22]).px('C', [19, 20], [24, 20], [19, 23], [24, 23]);
    // flowers in the corners of the court, and a visitor in a top hat who is quite lost
    for (const [x, y] of [[15, 15], [27, 15], [15, 27], [27, 27]]) s.px('M', [x, y], [x + 1, y + 1]).px('R', [x + 1, y]).px('D', [x, y + 1]);
    const pip = part().rows(39, 7, ['.K.', '.K.', 'KKK', 'P.P', 'KPK', 'PPP', 'VVV']);
    return s.draw(posts).draw(f).draw(pip);
  }],

  ['ballroom', () => {
    const s = scene(S, S, 'U');
    s.band(28, 28, 'Y').band(29, 29, 'O');
    tiles(s, [30, 32, 35, 39], 10, 5, 'W', 'S');
    // tall windows on to the night
    const win = part().ell(4, 11.5, 3.4, 4, 'V').rect(1, 11, 7, 25, 'V');
    win.px('Y', [2, 10], [6, 16], [2, 22], [5, 23]).px('W', [5, 11], [3, 17]);
    win.rect(4, 8, 4, 25, 'S').rect(1, 13, 7, 13, 'S').rect(1, 19, 7, 19, 'S');
    win.outline('W').outline().mirror(21.5);
    // the chandelier
    const ch = part();
    ch.rect(10, 6, 12, 9, 'W').rect(15, 4, 17, 7, 'W');
    ch.rect(9, 10, 13, 10, 'Y').rect(14, 8, 18, 8, 'Y');
    ch.curve([11, 11], [13, 17], [20, 13], 'Y').curve([11, 12], [13, 18], [20, 14], 'O');
    ch.curve([16, 9], [16, 13], [20, 11], 'Y').curve([16, 10], [16, 14], [20, 12], 'O');
    ch.rect(21, 0, 21, 14, 'Y').rect(20, 2, 21, 3, 'Y').rect(20, 6, 21, 7, 'Y').rect(19, 10, 21, 13, 'Y');
    ch.where((x, y) => y >= 14 && x <= 21 && ((x - 21.5) / 5.5) ** 2 + ((y - 14) / 4.6) ** 2 <= 1, 'C');
    ch.px('Y', [21, 19]);
    ch.mirror(21.5).outline();
    ch.shade('W', 'S').px('O', [22, 4], [22, 5], [22, 8], [22, 9], [23, 11], [23, 12], [24, 13], [23, 3], [23, 7], [22, 19]);
    ch.px('W', [18, 15], [19, 16], [20, 17], [21, 15], [22, 16], [24, 15]).px('B', [25, 16], [24, 17], [23, 18], [26, 15], [22, 18]);
    for (const x of [11, 32]) flame(s, x, 4);
    for (const x of [16, 27]) flame(s, x, 2);
    s.px('C', [9, 12], [34, 12], [14, 18], [29, 18]).px('W', [9, 13], [34, 13], [14, 19], [29, 19]);
    // a waltzing couple
    const he = head(part(), 11, 23, 'G').rows(11, 30, ['..BBWBB..', '.BBBRBBB.', '.BBBRBBBGG', '.BBBBBBB.', '.BBBBBBB.', '..BB.BB..', '..BB.BB..', '..BB.BB..', '.KKK.KKK.']).outline();
    he.shade('B', 'V').px('M', [11, 26], [19, 26]);
    const she = head(part(), 22, 23, 'G').rows(21, 30, ['....MMMMM.', '...MMMMMM.', '.GGMMMMMM.', '....MMMMM.', '...MMMMMM.', '..MMMMMMMM', '..MMMMMMMM', '.MMMMMMMMM', '.MMMMMMMMM']).outline();
    she.shade('M', 'R').px('Y', [25, 22], [26, 21], [27, 22]).px('M', [22, 26], [30, 26]);
    return s.draw(win).draw(ch).draw(he).draw(she);
  }],

  ['afternoon tea', () => {
    const s = scene(S, S, 'P');
    s.dots('M', 6, 6, { x0: 3, y0: 2, y1: 20 });
    s.band(38, 43, 'N').band(38, 38, 'K');
    // the table and its cloth
    const cx = 21.5;
    const cloth = part().where((x, y) => y >= 27 && y <= 39 && Math.abs(x - cx) <= 21, 'W').ell(cx, 27, 21, 7, 'W');
    for (let x = 2; x <= 41; x += 4) cloth.circ(x + 0.5, 39.5, 2, 'W');
    cloth.outline();
    cloth.where((x, y) => cloth.get(x, y) === 'W' && y >= 37 && y <= 38, 'M');
    for (const x of [5, 13, 21, 30, 38]) cloth.rect(x, 36, x, 40, 'S');
    cloth.arc(cx, 27, 21, 7, 5, 175, 'S');
    // three tiers of good things
    const stand = part().ell(cx, 23.5, 8, 1.8, 'W').ell(cx, 16, 6.5, 1.5, 'W').ell(cx, 9.5, 4.5, 1.2, 'W').rect(21, 4, 22, 23, 'Y').outline();
    stand.shade('W', 'S').rect(22, 4, 22, 22, 'O').rows(20, 1, ['.YY.', 'Y..Y', '.YY.']);
    const food = part();
    food.rows(14, 19, ['AAAAA', 'GRGRG', 'AAAAA']).rows(25, 19, ['AAAAA', 'GRGRG', 'AAAAA']);
    food.rows(15, 12, ['.OOO.', 'WWRWW', 'OOOOO']).rows(24, 12, ['.OOO.', 'WWRWW', 'OOOOO']);
    food.rows(17, 5, ['.R.', 'MMM', 'WWW', 'MMM']).rows(24, 5, ['.R.', 'MMM', 'WWW', 'MMM']);
    food.outline();
    // the pot
    const pot = part().ell(8.5, 19.5, 5, 4.8, 'W').ell(8.5, 14.5, 3, 1.2, 'W').circ(8.5, 12.5, 1, 'W');
    pot.poly([[4, 19], [1, 15], [2, 14], [5, 17]], 'W');
    pot.outline();
    pot.shade('W', 'S').rect(4, 20, 13, 20, 'B').px('B', [6, 22], [8, 23], [10, 22], [7, 17], [9, 17], [8, 16], [8, 18]);
    pot.px('K', [15, 17], [16, 18], [16, 19], [16, 20], [15, 21], [14, 22]).px('W', [15, 18], [15, 19], [15, 20], [14, 21]).px('K', [14, 18], [14, 19], [14, 20]);
    // roses
    const vase = part().rrect(33, 18, 38, 24, 2, 'W').outline();
    vase.shade('W', 'S').rect(33, 21, 37, 21, 'B');
    const roses = part().circ(32.5, 13, 2.4, 'R').circ(38.5, 13.5, 2.4, 'R').circ(35.5, 9.5, 2.4, 'R').px('G', [35, 16], [36, 16], [35, 15], [36, 17], [31, 16], [40, 16], [32, 17], [39, 17], [30, 15], [41, 15], [35, 13], [36, 14]).outline();
    roses.shade('R', 'U').px('M', [32, 12], [38, 12], [35, 8], [33, 13], [39, 13], [36, 9]).px('D', [36, 17], [32, 17], [39, 17], [36, 14], [35, 15], [31, 16], [40, 16], [30, 15]);
    // three cups
    const cup = (x, y) => bit((l) => {
      l.rows(x, y, ['WOOOOW..', 'WWWWWWWW', '.WWWW..W', '.WWWWWW.', '..WW....', 'WWWWWWW.']).outline();
      l.rect(x, y + 1, x + 5, y + 1, 'B').px('S', [x + 4, y + 3], [x + 4, y + 2], [x + 5, y + 5], [x + 6, y + 5]);
    });
    return s.draw(cloth).draw(stand).draw(food).draw(pot).draw(vase).draw(roses).draw(cup(4, 26)).draw(cup(32, 26)).draw(cup(18, 27));
  }],

  ['opera box', () => {
    const s = scene(S, S, 'A');
    s.band(0, 0, 'O').band(42, 43, 'O').px('O', [1, 8], [1, 16], [42, 8], [42, 16], [1, 24], [42, 24]);
    const box = part().rect(5, 3, 38, 30, 'V').outline();
    // the audience
    const frig = head(part(), 10, 13, 'G').rect(10, 20, 18, 28, 'B').outline();
    frig.px('W', [13, 20], [14, 20], [15, 20]).px('R', [14, 21], [14, 22], [14, 23], [14, 24]).px('M', [10, 16], [18, 16]).shade('B', 'V');
    frig.px('V', [12, 21], [13, 22], [16, 21], [15, 22]).px('G', [11, 27], [12, 27], [16, 27], [17, 27]);
    const pip = head(part(), 25, 13, 'P').rect(25, 20, 33, 28, 'N').outline();
    pip.px('W', [28, 20], [29, 20], [30, 20]).px('R', [28, 21], [30, 21], [27, 21], [31, 21]).px('K', [29, 21]).px('M', [25, 16]);
    pip.px('Y', [32, 14], [31, 15], [33, 15], [32, 16], [33, 17], [33, 18], [33, 19], [29, 23], [29, 25]).px('P', [26, 27], [27, 27], [31, 27], [32, 27]);
    const tig = part().rows(19, 22, ['GG..GG', 'GGGGGG', 'GKGGKG', 'GGGGGG', 'GGGGGG', 'GGGGGG']).outline();
    // curtains
    const cur = part().rect(5, 3, 38, 5, 'R');
    for (let x = 7; x <= 37; x += 6) cur.circ(x + 0.5, 5.5, 2.8, 'R');
    cur.where((x, y) => x < 5 || x > 38, '.');
    cur.poly([[5, 7], [10, 7], [9, 13], [7, 19], [8, 27], [5, 27]], 'R').poly([[38, 7], [33, 7], [34, 13], [36, 19], [35, 27], [38, 27]], 'R');
    cur.outline();
    cur.shade('R', 'U').line(7, 10, 6, 17, 'U').line(36, 10, 37, 17, 'U').line(6, 22, 6, 26, 'U').line(37, 22, 37, 26, 'U');
    for (let x = 7; x <= 37; x += 6) cur.px('Y', [x, 8], [x + 1, 8]).px('U', [x + 3, 3], [x + 3, 4], [x + 3, 5]);
    cur.rect(5, 19, 7, 20, 'Y').rect(36, 19, 38, 20, 'Y').px('O', [5, 21], [5, 22], [38, 21], [38, 22], [7, 20], [38, 20]);
    cur.rect(5, 2, 38, 2, 'Y');
    // the front of the box
    const front = part().rrect(3, 30, 40, 38, 3, 'Y').rect(3, 28, 40, 30, 'R').outline();
    front.shade('Y', 'O', { depth: 2 }).shade('R', 'U').rect(4, 28, 30, 28, 'M');
    for (const x of [10.5, 21.5, 32.5]) front.arc(x, 31, 4.5, 4, 10, 170, 'W');
    for (const x of [5, 16, 27, 38]) front.rect(x - 1, 31, x, 32, 'R').px('M', [x - 1, 31]);
    // a rose left on the rail
    const rose = part().rows(28, 26, ['.RR', 'RRR', '.G.']);
    rose.px('M', [29, 26]);
    return s.draw(box).draw(frig).draw(pip).draw(tig).draw(cur).draw(front).draw(rose);
  }],

  ['chess table', () => {
    const s = scene(S, S, 'P');
    for (let y = 3; y < 20; y += 5) s.px('V', [1, y], [42, y]);
    // the window, and the garden beyond it
    const win = part().rect(10, 0, 33, 15, 'W').rect(12, 2, 31, 13, 'C');
    win.where((x, y) => win.get(x, y) === 'C' && ((x - 16) / 9) ** 2 + ((y - 15) / 4.5) ** 2 <= 1, 'G');
    win.where((x, y) => win.get(x, y) === 'C' && ((x - 31) / 8) ** 2 + ((y - 15) / 6) ** 2 <= 1, 'G');
    win.rect(14, 5, 19, 5, 'W').rect(15, 4, 18, 4, 'W').circ(27.5, 5.5, 1.8, 'Y');
    win.rect(21, 2, 22, 13, 'W').rect(12, 7, 31, 7, 'W').rect(8, 16, 35, 17, 'W');
    win.outline();
    win.rect(8, 17, 35, 17, 'S').rect(22, 2, 22, 13, 'S').rect(12, 8, 20, 8, 'S').rect(23, 8, 31, 8, 'S');
    const cur = part().poly([[3, 2], [11, 2], [10, 7], [7, 11], [8, 20], [3, 20]], 'Y').mirror(21.5).rect(2, 0, 41, 2, 'Y').outline();
    cur.shade('Y', 'O').line(5, 4, 4, 10, 'O').line(8, 4, 6, 10, 'O').line(5, 13, 5, 19, 'O').line(38, 4, 39, 10, 'O').line(35, 4, 37, 10, 'O').line(38, 13, 38, 19, 'O');
    cur.rect(3, 11, 7, 12, 'R').rect(36, 11, 40, 12, 'R').px('U', [7, 12], [40, 12], [6, 12], [39, 12]);
    for (let x = 4; x < 41; x += 4) cur.px('O', [x, 2], [x + 1, 2]);
    // the table, with the board let into the top
    const tb = part().poly([[8, 21], [35, 21], [44, 41], [-1, 41]], 'U').rect(0, 42, 43, 43, 'U').outline();
    tb.rect(9, 21, 34, 21, 'R').rect(0, 42, 43, 42, 'R');
    const edge = (y) => { const t = (y - 22) / 19; return [10 - 7.5 * t, 33 + 7.5 * t]; };
    const starts = [22, 24, 26, 28, 30, 33, 36, 39], foot = [23, 25, 27, 29, 32, 35, 38, 41];
    const rankOf = (y) => starts.filter((b) => y >= b).length - 1;
    tb.where((x, y) => { if (y < 22 || y > 41) return false; const [a, b] = edge(y); return x >= a - 1.3 && x <= b + 1.3; }, 'Y');
    tb.where((x, y) => { if (y < 22 || y > 41) return false; const [a, b] = edge(y); return x >= a - 0.3 && x <= b + 0.3; }, 'A');
    tb.where((x, y) => {
      if (tb.get(x, y) !== 'A') return false;
      const [a, b] = edge(y), file = Math.max(0, Math.min(7, Math.floor(((x - a + 0.3) / (b - a + 0.6)) * 8)));
      return (file + rankOf(y)) % 2 === 1;
    }, 'N');
    // the men
    const SMALL = { king: ['.X.', 'XXX', '.X.', 'XXX', '.X.', 'XXX'], rook: ['X.X', 'XXX', '.X.', '.X.', 'XXX'], pawn: ['.X.', 'XXX', '.X.', 'XXX'], bishop: ['.X.', 'XXX', 'XXX', '.X.', 'XXX'] };
    const BIG = {
      king: ['..X..', '.XXX.', '..X..', '.XXX.', 'XXXXX', '.XXX.', '.XXX.', '.XXX.', 'XXXXX', 'XXXXX'],
      queen: ['X.X.X', 'XXXXX', '.XXX.', '..X..', '.XXX.', '.XXX.', 'XXXXX', 'XXXXX'],
      pawn: ['.XXX.', '.XXX.', '..X..', '.XXX.', 'XXXXX', 'XXXXX'],
      knight: ['.XX..', 'XXXX.', 'XXXXX', 'X.XXX', '..XXX', '.XXX.', 'XXXXX', 'XXXXX'],
      rook: ['X.X.X', 'XXXXX', '.XXX.', '.XXX.', '.XXX.', 'XXXXX', 'XXXXX'],
    };
    const men = part();
    const man = (kind, file, rank, c) => {
      const rows = (rank >= 4 ? BIG : SMALL)[kind], y = foot[rank], [a, b] = edge(y);
      const x = Math.round(a + ((file + 0.5) / 8) * (b - a) - (rows[0].length - 1) / 2);
      const l = part().rows(x, y - rows.length + 1, rows.map((r) => r.replaceAll('X', c))).outline();
      if (c === 'W') l.shade('W', 'S', { sides: 'r' });
      else l.px('S', [x + 1, y - rows.length + 2]);
      men.draw(l);
    };
    man('king', 4, 0, 'V'); man('rook', 7, 0, 'V'); man('pawn', 1, 1, 'V'); man('pawn', 5, 2, 'V'); man('bishop', 6, 3, 'W');
    man('knight', 3, 4, 'V'); man('pawn', 7, 5, 'W'); man('queen', 1, 6, 'W'); man('rook', 0, 7, 'W'); man('king', 5, 7, 'W');
    return s.draw(win).draw(cur).draw(tb).draw(men);
  }],

  ['banquet table', () => {
    const s = scene(S, S, 'V');
    s.band(0, 1, 'U');
    for (let x = 1; x < S; x += 6) s.circ(x + 0.5, 1, 2.9, 'U').px('Y', [x, 4], [x + 1, 4]);
    s.ell(14.5, 8, 8, 5.6, 'B').ell(28.5, 8, 8, 5.6, 'B');
    s.band(41, 43, 'N').band(41, 41, 'K');
    // high-backed chairs
    const chair = (x0) => bit((l) => {
      l.rrect(x0, 12, x0 + 7, 30, 3, 'Y').px('Y', [x0 + 3, 11], [x0 + 4, 11]).outline();
      l.shade('Y', 'O').rrect(x0 + 1, 13, x0 + 6, 30, 2, 'R').shade('R', 'U').px('U', [x0 + 2, 17], [x0 + 5, 17], [x0 + 2, 21], [x0 + 5, 21]).px('M', [x0 + 2, 14], [x0 + 3, 14]);
    });
    // the table
    const tb = part().rect(0, 28, 43, 39, 'W');
    for (let x = 1; x < S; x += 4) tb.circ(x + 0.5, 39.5, 2, 'W');
    tb.outline();
    tb.rect(0, 32, 43, 32, 'S');
    for (const x of [3, 11, 18, 25, 32, 40]) tb.rect(x, 37, x, 41, 'S');
    for (const cx of [7, 21.5, 36]) tb.arc(cx, 33, 7, 3.4, 8, 172, 'Y').arc(cx, 34, 7, 3.4, 12, 168, 'O');
    for (const x of [14, 28]) tb.rect(x, 33, x + 1, 34, 'R').px('U', [x + 1, 34]).px('R', [x, 35], [x + 1, 36]);
    tb.rect(0, 33, 0, 34, 'R').rect(43, 33, 43, 34, 'R');
    // silver in the middle, fruit either side
    const cloche = part().where((x, y) => y <= 28 && ((x - 21.5) / 4.2) ** 2 + ((y - 28.5) / 5.5) ** 2 <= 1, 'S').rect(16, 29, 27, 30, 'S').rect(21, 22, 22, 22, 'Y').outline();
    cloche.shade('S', 'V').px('W', [19, 25], [19, 26], [20, 24], [17, 29], [18, 29], [19, 29]);
    const fruit = part().rows(0, 26, ['..RG.PP..', '.RRGGPPP.', 'YYYYYYYYY', '.YYYYYYY.']).mirror(21.5).outline();
    fruit.px('O', [7, 29], [6, 29], [8, 28], [36, 29], [37, 29], [35, 28]).px('M', [2, 27], [41, 27]).px('G', [3, 25], [40, 25]);
    // candelabra
    const cand = part().rows(9, 7, ['.....W', '.....W', '.....W', '.WW..W', '.WW..W', '.WW..W', '.WW.YY', '.WW..Y', 'YYYY.Y', '.YY..Y', '..Y..Y', '..YY.Y', '...YYY', '.....Y', '....YY', '....YY', '.....Y', '.....Y', '.....Y', '....YY', '.....Y', '.....Y', '....YY', '...YYY']);
    cand.mirror(14.5).mirror(21.5).outline();
    cand.shade('W', 'S', { sides: 'r' }).edge('Y', 'O', 'r', { against: 'K' }).px('O', [13, 30], [14, 30], [15, 30], [16, 30], [27, 30], [28, 30], [29, 30], [30, 30]);
    const fl = (x, y) => s.px('O', [x, y - 2], [x + 1, y - 2]).px('Y', [x, y - 1], [x + 1, y - 1], [x, y], [x + 1, y]).px('W', [x, y]);
    s.draw(chair(3)).draw(chair(33)).draw(tb).draw(cand).draw(cloche).draw(fruit);
    for (const [x, y] of [[10, 8], [14, 5], [18, 8], [24, 8], [28, 5], [32, 8]]) fl(x, y);
    return s.px('W', [2, 9], [41, 9]).px('Y', [3, 14], [40, 14]);
  }],

  ['library wall', () => {
    const s = scene(S, S, 'K');
    s.band(40, 43, 'R');
    for (let x = 1; x < S; x += 6) s.px('Y', [x, 41], [x + 1, 42], [x + 2, 41]);
    s.band(0, 2, 'N').band(0, 0, 'A').band(3, 3, 'Y');
    const LO = { R: 'U', B: 'V', G: 'D', U: 'K', O: 'N', V: 'K', D: 'K', A: 'N', P: 'V' }, COLS = Object.keys(LO);
    let seed = 5;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const books = (x0, x1, yb) => {
      let x = x0, last = null;
      while (x <= x1) {
        const w = Math.min(rnd() < 0.5 ? 2 : 3, x1 - x + 1), hgt = 5 + Math.floor(rnd() * 3);
        let c = last;
        while (c === last) c = COLS[Math.floor(rnd() * COLS.length)];
        last = c;
        s.rect(x, yb - hgt + 1, x + w - 1, yb, c);
        if (w >= 2) s.rect(x + w - 1, yb - hgt + 1, x + w - 1, yb, LO[c]);
        if (rnd() < 0.5 && w >= 2) s.rect(x, yb - hgt + 2, x + w - 2, yb - hgt + 2, c === 'O' || c === 'A' ? 'R' : 'Y');
        x += w;
      }
    };
    for (const yb of [10, 19, 28, 37]) {
      for (const x0 of [2, 16, 30]) books(x0, x0 + 11, yb);
      s.rect(0, yb + 1, 43, yb + 1, 'A').rect(0, yb + 2, 43, yb + 2, 'N');
    }
    // a leaning book, a fern, a pile and a marble bust, to break up the rows
    s.rect(36, 4, 41, 10, 'K').rows(36, 5, ['GD.RU.', 'GD.RU.', 'GD..RU', 'YD..RU', 'GD...R', 'GD...R']);
    s.rect(8, 13, 13, 19, 'K').circ(10.5, 15, 2.4, 'G').px('D', [10, 15], [12, 16], [9, 16], [11, 14]).px('G', [8, 13], [13, 14], [10, 12]).rect(9, 18, 12, 19, 'O').rect(12, 18, 12, 19, 'N');
    s.rect(30, 22, 36, 28, 'K').rect(30, 26, 36, 28, 'B').rect(30, 28, 36, 28, 'V').px('Y', [31, 27], [35, 27]).rect(31, 23, 36, 25, 'R').rect(31, 25, 36, 25, 'U').px('Y', [32, 24], [35, 24]);
    s.rect(2, 31, 7, 37, 'K').rows(3, 31, ['.WW.', 'WWWW', '.WS.', 'WWWS', 'WWSS', '.SS.', 'SSSS']);
    for (const x of [0, 14, 28, 42]) s.rect(x, 4, x + 1, 39, 'N').rect(x, 4, x, 39, 'A');
    // the ladder, and somebody small who wants the top shelf
    const lad = part().rect(19, 4, 20, 42, 'A').rect(30, 4, 31, 42, 'A').outline();
    lad.shade('A', 'N', { sides: 'r' });
    for (const y of [6, 12, 18, 24, 30, 36]) lad.rect(21, y, 29, y, 'A').rect(21, y + 1, 29, y + 1, 'N');
    lad.px('S', [19, 3], [20, 3], [30, 3], [31, 3]);
    const tig = part().rows(21, 13, ['..GG.GG..', '.GGGGGGG.', '.GKGGGKG.', '.GGGGGGG.', '..GKKKG..', '...GSG...', 'GGGGSGGGG', '...GSG...', '...GGG...', '..GG.GG..', '.GGG.GGG.']).outline();
    return s.draw(lad).draw(tig);
  }],

  ['three frogs raising hats', () => {
    const s = scene(S, S, 'Y');
    s.where((x, y) => Math.floor(((Math.atan2(y - 42, x - 21.5) * 180) / Math.PI + 360 + 7.5) / 15) % 2 === 0, 'A');
    s.band(39, 43, 'R').band(39, 39, 'K').band(41, 41, 'O');
    // one big frog, built on the left and mirrored for the one on the right:
    // the arm goes up behind the head and the hand has the brim of the hat
    const gent = (skin, lo, suit, suitLo, band) => {
      const body = part().rrect(4, 27, 12, 37, 1, suit).outline();
      body.shade(suit, suitLo, { against: 'K' });
      const shoes = part().ell(5.5, 39, 2.4, 1.2, 'K').ell(10.5, 39, 2.4, 1.2, 'K').outline();
      const hd = part().ell(8, 20.5, 6.5, 5.5, skin).circ(4.5, 15.5, 2.6, skin).circ(11.5, 15.5, 2.6, skin).outline();
      hd.shade(skin, lo, { against: 'K' });
      const down = part().rect(13, 28, 14, 33, suit).rect(13, 34, 14, 35, skin).outline();
      down.px(suitLo, [14, 29], [14, 30], [14, 31], [14, 32], [14, 33]);
      const up = part().rect(1, 11, 2, 29, suit).rect(1, 10, 2, 10, 'W').rect(1, 7, 3, 9, skin).outline();
      const hat = tip(part().rect(6, 2, 12, 8, 'K').rect(3, 9, 14, 9, 'K').rect(6, 6, 12, 7, band).px('S', [7, 3], [7, 4], [8, 3]), (x) => (x <= 7 ? -1 : x >= 11 ? 1 : 0)).outline();
      return part().draw(shoes).draw(body).draw(hat).draw(up).draw(down).draw(hd).shift(1, 0);
    };
    const frig = gent('G', 'D', 'B', 'V', 'R');
    frig.px('W', [7, 27], [8, 27], [10, 27], [11, 27], [8, 28], [10, 28]).px('R', [9, 27], [9, 28], [9, 29], [9, 30], [9, 31]).px('K', [9, 36], [9, 37]).px('V', [6, 27], [7, 28], [8, 29], [12, 27], [11, 28], [10, 29]);
    frig.rect(5, 15, 6, 16, 'K').rect(12, 15, 13, 16, 'K').px('W', [5, 15], [12, 15]);
    frig.rect(5, 21, 13, 21, 'K').px('K', [6, 22], [12, 22], [7, 23], [8, 23], [9, 23], [10, 23], [11, 23]).rect(7, 22, 11, 22, 'R').px('M', [3, 20], [4, 20], [14, 20], [15, 20]);
    const pip = gent('P', 'V', 'N', 'K', 'Y').flipX();
    pip.px('W', [33, 27], [34, 27], [35, 27]).px('R', [32, 28], [33, 28], [35, 28], [36, 28]).px('K', [34, 28], [34, 36], [34, 37]).rect(33, 29, 35, 33, 'Y').px('O', [34, 30], [34, 32], [35, 29], [35, 31], [35, 33]).px('A', [31, 30], [37, 31], [31, 34], [37, 35], [32, 36], [36, 29]);
    pip.rect(30, 15, 31, 16, 'K').rect(37, 15, 38, 16, 'K').px('W', [30, 15], [37, 15]);
    pip.px('Y', [37, 14], [38, 14], [36, 15], [39, 15], [36, 16], [39, 16], [37, 17], [38, 17], [39, 18], [40, 19], [40, 20], [40, 21], [40, 22]);
    pip.rect(30, 21, 38, 21, 'K').px('K', [31, 22], [37, 22], [32, 23], [33, 23], [34, 23], [35, 23], [36, 23]).rect(32, 22, 36, 22, 'R').px('M', [28, 20], [29, 20], [39, 20]);
    // the small one in the middle
    const arm = part().rect(27, 24, 27, 35, 'G').rect(26, 21, 27, 23, 'G').outline();
    const tig = part().rrect(19, 35, 24, 39, 1, 'G').ell(19.5, 40.5, 1.6, 1, 'G').ell(23.5, 40.5, 1.6, 1, 'G').rect(18, 36, 18, 37, 'G');
    tig.ell(21.5, 30.5, 4.5, 4, 'G').circ(19.1, 27.2, 1.9, 'G').circ(23.9, 27.2, 1.9, 'G').outline();
    tig.shade('G', 'D', { against: 'K' }).rect(21, 35, 22, 38, 'S').px('S', [20, 35], [23, 35]).px('V', [22, 37], [22, 38]);
    tig.rect(18, 27, 19, 28, 'K').rect(23, 27, 24, 28, 'K').px('W', [18, 27], [23, 27]).px('K', [18, 31], [25, 31], [19, 32], [20, 32], [21, 32], [22, 32], [23, 32], [24, 32]).px('M', [17, 30], [26, 30]);
    const hat = part().rect(19, 15, 24, 20, 'K').rect(17, 21, 26, 21, 'K').outline();
    hat.rect(19, 19, 24, 19, 'S').px('S', [20, 16], [20, 17]);
    s.twinkle(21, 6, 'W', 2).twinkle(17, 11, 'W').twinkle(27, 3, 'W').px('W', [24, 10], [15, 4], [29, 9]);
    return s.draw(frig).draw(pip).draw(hat).draw(arm).draw(tig);
  }],
];
