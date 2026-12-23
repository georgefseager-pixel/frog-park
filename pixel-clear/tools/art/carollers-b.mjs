// The Carollers, part two: the snowy village they sing round, ending on the
// three of them in the snow. 44 x 44. A Christmas evening: warm windows and
// lanterns against the blue dusk and the white snow.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// The pool of light round a lamp: recolours the `from` cells within r of (cx, cy).
const glow = (l, cx, cy, r, from, to) => l.where((x, y) => l.get(x, y) === from && Math.hypot(x - cx, y - cy) <= r, to);

// Snow lying on a shape: the top `deep` cells of every column turn white.
// Call it before outline(). test(x, y) can keep it to part of the shape.
const snowOn = (l, deep = 1, test = null) => {
  const hits = [];
  for (let x = 0; x < l.w; x++) for (let y = 0; y < l.h; y++) {
    if (l.g[y][x] === null || l.get(x, y - 1) !== null || (test && !test(x, y))) continue;
    for (let d = 0; d < deep && l.get(x, y + d) !== null; d++) hits.push([x, y + d]);
  }
  for (const [x, y] of hits) l.g[y][x] = 'W';
  return l;
};

// A snowy fir tree: three tiers of dark green with snow on their shoulders.
const fir = (cx, base, h, hw) => {
  const l = part(), th = h * 0.46;
  for (let i = 0; i < 3; i++) {
    const y1 = base - 2 - ((2 - i) * (h - 2 - th)) / 2, w = hw * (0.5 + 0.25 * i);
    l.poly([[cx, y1 - th], [cx + w, y1], [cx - w, y1]], 'D');
  }
  snowOn(l, 1);
  l.rect(Math.floor(cx), base - 1, Math.ceil(cx), base, 'N').outline();
  return l.edge('D', 'V', 'r', { against: 'K' });
};

// A string of fairy lights on a sagging wire from a to c (pulled towards b):
// a two-pixel bulb hangs under every `every`th pixel of the wire.
const lights = (l, a, b, c, cols, every = 3, start = 1) => {
  const wire = part().curve(a, b, c, 'K'), pts = [];
  for (let x = 0; x < S; x++) for (let y = S - 1; y >= 0; y--) if (wire.get(x, y)) { pts.push([x, y]); break; }
  l.draw(wire);
  pts.forEach(([x, y], i) => { if (i % every === start) l.px(cols[Math.floor(i / every) % cols.length], [x, y + 1], [x, y + 2]); });
  return l;
};

// A gable-fronted cottage with a thick slab of snow on its roof.
// cx: the middle, hw: half the width of the wall, ay: the top of the roof.
const cottage = (cx, hw, ay, wall, lo, base = 37) => {
  const d = (x) => Math.floor(Math.abs(x - cx));
  const l = part().where((x, y) => d(x) <= hw && y >= ay + d(x) + 2 && y <= base, wall).outline();
  l.edge(wall, lo, 'r', { against: 'K' });
  const roof = part().where((x, y) => d(x) <= hw + 2 && y >= ay + d(x) && y <= ay + d(x) + 2, 'W').outline();
  roof.where((x, y) => roof.get(x, y) === 'W' && x > cx + 1 && y === ay + d(x) + 2, 'S');
  return l.draw(roof);
};

// A brick chimney stack with a cap of snow.
const stack = (x, y0, y1) => bit((l) => l.rect(x, y0, x + 2, y1, 'N').rect(x - 1, y0 - 1, x + 3, y0 - 1, 'W').outline().px('K', [x + 2, y0 + 1], [x + 2, y0 + 2]));

export const pictures = [
  ['street lamp', () => {
    const s = scene(S, S, 'V');
    glow(s, 21.5, 13, 13, 'V', 'B');
    s.sprinkle('W', 14, 5, { only: 'B' }).sprinkle('C', 14, 9, { only: 'V', y1: 33 });
    s.band(37, 43, 'W').poly([[0, 39], [13, 39], [9, 43], [0, 43]], 'S').poly([[31, 39], [42, 39], [43, 40], [43, 43], [35, 43]], 'S');
    const bench = part().rows(1, 26, [
      '.WWWWWWWWWWW.',
      '.NNNNNNNNNNN.',
      '.NNNNNNNNNNN.',
      '.K.........K.',
      '.NNNNNNNNNNN.',
      '.K.........K.',
      'WWWWWWWWWWWWW',
      'NNNNNNNNNNNNN',
      'NNNNNNNNNNNNN',
      '.K.........K.',
      '.K.........K.',
      '.K.........K.']).outline();
    const tree = fir(36, 38, 18, 6.5);
    const lamp = part();
    lamp.rect(21, 20, 22, 37, 'D').rect(20, 31, 23, 31, 'D').rect(19, 35, 24, 37, 'D').rect(18, 38, 25, 38, 'D');
    lamp.rect(15, 21, 28, 21, 'D').rect(19, 19, 24, 20, 'D').rect(17, 18, 26, 18, 'D');
    lamp.poly([[18, 4], [25, 4], [29, 8], [14, 8]], 'D').ell(21.5, 4.4, 5.5, 1.7, 'W').rect(21, 1, 22, 3, 'D');
    lamp.px('W', [15, 20], [16, 20], [27, 20], [28, 20]).outline();
    lamp.rect(21, 22, 21, 34, 'G').px('G', [19, 35], [19, 36], [15, 7], [16, 6], [17, 5]);
    const glass = part().poly([[15, 9], [28, 9], [26, 17], [17, 17]], 'Y').outline();
    glass.edge('Y', 'O', 'br', { against: 'K' }).line(18, 9, 19, 17, 'O').line(25, 9, 24, 17, 'O').ell(21.5, 13, 2.2, 3, 'W');
    const bow = part().rows(17, 23, ['RRR....RRR', 'RRRR..RRRR', 'RRRRUURRRR', '.RRRUURRR.', '..RR..RR..', '.RR....RR.', '.R......R.']).outline();
    bow.px('U', [26, 24], [26, 25], [25, 26], [24, 28], [25, 28], [25, 29]);
    return s.draw(bench).draw(tree).draw(lamp).draw(glass).draw(bow);
  }],

  ['front door', () => {
    const s = scene(S, S, 'B');
    for (let y = 4; y < 40; y += 4) s.rect(0, y, S - 1, y, 'V');
    s.sprinkle('W', 8, 3, { only: 'B', y1: 36 });
    s.band(41, 43, 'W').ell(3, 41.5, 5, 2.2, 'W').ell(40, 41.5, 5, 2.2, 'W');
    const cx = 21.5, ay = 13.5, far = (x, y) => Math.hypot(x - cx, y - ay);
    const frame = part().where((x, y) => y <= ay && far(x, y) <= 11.6, 'W').rect(10, 14, 33, 37, 'W').outline();
    frame.shade('W', 'S', { against: 'K' });
    // the fanlight, lit from the hall
    const fan = part().where((x, y) => y <= 13 && far(x, y) <= 7.7, 'Y');
    fan.where((x, y) => fan.get(x, y) && far(x, y) > 6.4, 'O').where((x, y) => fan.get(x, y) && far(x, y) <= 2.7, 'W');
    fan.line(19, 11, 15, 7, 'K').line(24, 11, 28, 7, 'K').outline();
    const door = part().rect(14, 15, 29, 37, 'R').outline();
    door.shade('R', 'U', { against: 'K' });
    const panel = (x0, y0, x1, y1) => door.rect(x0, y0, x1, y0, 'U').rect(x0, y1, x1, y1, 'U').rect(x0, y0, x0, y1, 'U').rect(x1, y0, x1, y1, 'U');
    panel(16, 32, 20, 36);
    panel(23, 32, 27, 36);
    door.rect(17, 28, 24, 29, 'Y').rect(18, 29, 23, 29, 'K').px('O', [24, 28], [24, 29]).px('Y', [27, 28], [27, 29]).px('O', [28, 28], [28, 29]);
    const knock = part().rows(18, 16, [
      '..YWYY..',
      '..YYYO..',
      '.YYOOYY.',
      'YYRRRRYO',
      'YRRRRRRO',
      'YRRRRRRO',
      'YYRRRROO',
      '.YYYOOO.',
      '..YOOO..']).outline();
    // a fir garland over the arch, with a red bow
    const gar = part();
    for (let a = 180; a <= 270; a += 10) gar.circ(cx + Math.cos((a * Math.PI) / 180) * 11.3, ay + Math.sin((a * Math.PI) / 180) * 11.3, 2.1, 'D');
    for (let y = 15; y <= 23; y += 2) gar.circ(10.2, y, 2.2 - (y - 15) * 0.13, 'D');
    gar.mirror(21.5);
    snowOn(gar, 1, (x, y) => y < 9).outline();
    for (const a of [190, 214, 238, 302, 326, 350]) gar.px('R', [Math.round(cx + Math.cos((a * Math.PI) / 180) * 11.3), Math.round(ay + Math.sin((a * Math.PI) / 180) * 11.3)]);
    gar.px('G', [10, 12], [11, 8], [14, 5], [29, 5], [32, 8], [33, 12], [10, 17], [33, 17], [10, 21], [33, 21]).px('R', [11, 15], [32, 15], [10, 19], [33, 19]);
    const bow = part().rows(18, 0, ['RR....RR', 'RRR..RRR', 'RRRUURRR', 'RRR..RRR', 'RR....RR']).outline();
    bow.px('U', [25, 3], [25, 4], [24, 4]);
    // a lamp and a little fir in a stone urn on each side
    const side = part().rows(1, 13, ['..KK..', '.KKKK.', 'KYYYYK', 'KYWWYK', 'KYWWYK', 'KOYYOK', '.KOOK.', '..KK..']);
    const tree = part().poly([[4, 24], [7, 35], [1, 35]], 'D');
    snowOn(tree, 1).rect(1, 36, 7, 36, 'S').rect(2, 37, 6, 39, 'S').outline();
    tree.px('V', [6, 37], [6, 38], [6, 39], [7, 36]).px('W', [2, 37]).px('G', [4, 28], [3, 32], [5, 33]);
    side.draw(tree).mirror(21.5);
    const step = part().rect(8, 39, 35, 40, 'S').outline();
    step.rect(8, 39, 35, 39, 'W').px('W', [8, 40], [9, 40], [34, 40], [35, 40]).rect(17, 39, 26, 40, 'N').px('O', [19, 39], [22, 39], [25, 39], [18, 40], [21, 40], [24, 40]);
    return s.draw(side).draw(frame).draw(fan).draw(door).draw(knock).draw(gar).draw(bow).draw(step);
  }],

  ['footprints to the house', () => {
    const s = scene(S, S, 'V');
    glow(s, 27.5, 10, 12, 'V', 'B');
    s.sprinkle('W', 12, 3, { only: 'V', y1: 22 }).sprinkle('W', 5, 8, { only: 'B', y1: 12 });
    s.circ(7, 6, 3.4, 'Y').circ(8.7, 5, 2.8, 'V');
    s.circ(36, 1.4, 1.4, 'S').circ(39.5, 0.6, 2, 'S').px('W', [39, 0], [36, 1]);
    s.ell(2, 28, 15, 9, 'S').ell(44, 27, 13, 9, 'S');
    s.ell(22, 49, 36, 33, 'W');
    s.poly([[27, 17], [28, 17], [30, 21], [25, 21]], 'Y');
    s.px('C', [9, 26], [14, 22], [33, 26], [20, 38], [26, 41], [3, 33], [30, 33], [35, 22], [12, 30]);
    // the trail: frog feet, bigger towards us
    const at = (t) => { const u = 1 - t, f = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; return [f(5, 30, 10, 27), f(42, 37, 27, 22)]; };
    [0.03, 0.13, 0.23, 0.33, 0.42, 0.51, 0.6, 0.68, 0.76, 0.83, 0.9, 0.96].forEach((t, i) => {
      const [x, y] = at(t), [x2, y2] = at(t + 0.01), len = Math.hypot(x2 - x, y2 - y) || 1, w = (2.6 * (1 - t) + 0.8) * (i % 2 ? 1 : -1);
      const px = Math.round(x - ((y2 - y) / len) * w), py = Math.round(y + ((x2 - x) / len) * w);
      if (t < 0.36) s.rows(px - 2, py - 2, ['B.B.B', 'BBBBB', '.BBB.', '..B..']);
      else if (t < 0.65) s.rows(px - 1, py - 1, ['B.B', 'BBB', '.B.']);
      else s.rows(px, py, ['BB', 'B.']);
    });
    const lit = part().rect(23, 11, 25, 14, 'Y').rect(30, 11, 32, 14, 'Y').rect(27, 11, 28, 16, 'Y').rect(27, 7, 28, 8, 'Y').outline();
    lit.px('O', [23, 14], [24, 14], [25, 14], [30, 14], [31, 14], [32, 14], [27, 16], [28, 16]).px('K', [24, 11], [24, 12], [24, 13], [31, 11], [31, 12], [31, 13]);
    const house = cottage(27.5, 6, 3, 'R', 'U', 16).px('U', [22, 15], [23, 16], [26, 9], [29, 16], [33, 15]);
    s.draw(stack(31, 2, 7)).draw(house).draw(lit);
    return s.draw(fir(5, 27, 13, 4.5)).draw(fir(40, 26, 11, 4)).draw(fir(38, 46, 21, 7.5));
  }],

  ['stone bridge', () => {
    const s = scene(S, S, 'U');
    s.sprinkle('W', 12, 8, { only: 'U', y1: 20 });
    s.circ(21.5, 5, 4.6, 'W').px('S', [23, 6], [24, 5], [20, 7], [22, 3], [19, 4]);
    s.band(27, 43, 'W').poly([[19, 27], [24, 27], [39, 43], [4, 43]], 'C');
    for (const [x, h] of [[15, 4], [18, 6], [26, 5], [29, 3]]) s.poly([[x, 27 - h], [x + 2, 27], [x - 2, 27]], 'D');
    s.line(18, 27, 3, 43, 'S').line(25, 27, 40, 43, 'S');
    s.where((x, y) => s.get(x, y) === 'C' && y <= 33, 'B');
    s.rect(17, 35, 21, 35, 'W').rect(25, 38, 30, 38, 'W').rect(11, 41, 16, 41, 'W').rect(23, 42, 27, 42, 'W').px('W', [14, 37], [15, 37], [28, 35], [29, 35]);
    const top = (x) => Math.round(12 + 0.013 * (x - 21.5) ** 2);
    const ring = (x, y, r, dx = 0) => ((x - dx - 21.5) / (9.5 + r)) ** 2 + ((y - 32) / (10 + r)) ** 2 <= 1;
    // the underside of the arch, seen through it
    s.where((x, y) => ring(x, y, 0) && !ring(x, y, 0, 2) && y <= 31, 'V');
    const br = part().where((x, y) => y >= top(x) && y <= 31 && !ring(x, y, 0), 'S');
    br.where((x, y) => br.get(x, y) && y <= top(x) + 1, 'W').outline();
    br.where((x, y) => br.get(x, y) === 'S' && y === top(x) + 5, 'V');
    br.where((x, y) => br.get(x, y) === 'S' && ring(x, y, 2.3) && y <= 30, 'W').rect(21, 19, 22, 21, 'W');
    for (const a of [200, 222, 244, 296, 318, 340]) { const c = Math.cos((a * Math.PI) / 180), si = Math.sin((a * Math.PI) / 180); br.px('S', [Math.round(21.5 + c * 10.4), Math.round(32 + si * 10.9)], [Math.round(21.5 + c * 11.4), Math.round(32 + si * 11.9)]); }
    br.px('V', [1, 27], [2, 27], [5, 29], [6, 29], [3, 25], [4, 25], [41, 27], [42, 27], [37, 29], [38, 29], [39, 25], [40, 25], [14, 20], [15, 20], [28, 20], [29, 20]);
    const lamps = part();
    for (const x of [6, 33]) lamps.rows(x, 5, ['.WWW.', 'KKKKK', 'KYYYK', 'KYWYK', 'KOYOK', '.KKK.', '..K..', '..K..', '..K..']);
    s.draw(br).draw(lamps);
    s.px('W', [16, 25], [16, 26], [19, 24], [19, 25], [19, 26], [24, 24], [24, 25], [27, 25]);
    s.circ(10.5, 32.5, 2.8, 'W').circ(32.5, 32.5, 2.8, 'W').px('O', [5, 8], [9, 8], [36, 8], [32, 8]).px('N', [8, 33], [8, 34], [35, 33], [35, 34], [7, 35], [36, 35]);
    return s.draw(fir(40, 42, 13, 4.5)).draw(fir(4, 43, 18, 6));
  }],

  ['snowy cottages', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 12, 6, { only: 'V', y1: 30 });
    s.band(38, 43, 'W');
    const smoke = (x, y) => s.circ(x, y, 1.4, 'S').circ(x + 3, y - 3, 2, 'S').circ(x + 7, y - 5.5, 2.6, 'S').px('W', [Math.round(x + 2), Math.round(y - 4)], [Math.round(x + 3), Math.round(y - 4)], [Math.round(x + 6), Math.round(y - 7)], [Math.round(x + 7), Math.round(y - 7)], [Math.round(x + 5), Math.round(y - 6)]);
    smoke(5, 8);
    smoke(27, 4);
    smoke(40, 6);
    const mid = part().draw(stack(25, 6, 13)).draw(cottage(21.5, 6, 9, 'A', 'N'));
    const left = part().draw(stack(3, 12, 18)).draw(cottage(7, 5, 14, 'R', 'U'));
    const right = part().draw(stack(38, 10, 16)).draw(cottage(36, 5, 12, 'G', 'D'));
    // lit windows and front doors
    const lit = part();
    lit.rect(6, 21, 8, 23, 'Y').rect(8, 28, 11, 32, 'Y').rect(3, 31, 5, 37, 'D');
    lit.rect(21, 15, 22, 16, 'Y').rect(17, 20, 19, 23, 'Y').rect(24, 20, 26, 23, 'Y').rect(22, 28, 27, 33, 'Y').rect(16, 30, 19, 37, 'R');
    lit.rect(35, 19, 37, 21, 'Y').rect(32, 28, 35, 32, 'Y').rect(38, 31, 40, 37, 'N');
    lit.outline();
    lit.px('Y', [5, 34], [19, 34], [38, 34]).rect(8, 30, 11, 30, 'K').rect(22, 30, 27, 30, 'K').rect(24, 28, 25, 33, 'K').rect(32, 30, 35, 30, 'K');
    mid.rect(15, 26, 28, 26, 'N');
    s.draw(mid).draw(left).draw(right).draw(lit);
    // drifts against the walls, paths from the doors and a little fence
    s.circ(13.5, 38.5, 2.2, 'W').circ(29.5, 38.5, 2.2, 'W').circ(0, 38.5, 2, 'W').circ(43, 38.5, 2, 'W');
    s.px('R', [19, 15], [26, 17], [15, 19]).px('G', [24, 15], [17, 17], [28, 19]);
    for (const [x0, x1] of [[8, 13], [22, 35]]) { s.rect(x0, 41, x1, 41, 'N'); for (let x = x0; x <= x1; x += 3) s.rect(x, 40, x, 42, 'N').px('W', [x, 39]); }
    s.rect(3, 39, 5, 39, 'S').rect(4, 41, 6, 41, 'S').rect(3, 43, 5, 43, 'S').rect(16, 39, 19, 39, 'S').rect(17, 41, 20, 41, 'S').rect(16, 43, 19, 43, 'S').rect(38, 39, 40, 39, 'S').rect(37, 41, 39, 41, 'S').rect(38, 43, 40, 43, 'S').rect(0, 41, 0, 41, 'N').rect(43, 40, 43, 42, 'N').rect(42, 41, 42, 41, 'N');
    return s;
  }],

  ['church', () => {
    const s = scene(S, S, 'P');
    s.sprinkle('W', 12, 4, { only: 'P', y1: 30 });
    s.circ(38, 5, 3.6, 'Y').circ(39.7, 4, 3, 'P');
    s.band(38, 43, 'W').poly([[25, 38], [31, 38], [35, 43], [22, 43]], 'S');
    const cx = 28, d = (x) => Math.abs(x - cx);
    const nave = part().where((x, y) => d(x) <= 12 && y >= 9 + d(x) && y <= 37, 'A').outline();
    nave.edge('A', 'N', 'r', { against: 'K' }).px('N', [18, 34], [19, 34], [36, 22], [37, 22], [22, 30], [34, 34], [35, 34]);
    const roof = part().where((x, y) => d(x) <= 14 && y >= 6 + d(x) && y <= 8 + d(x), 'W').outline();
    roof.where((x, y) => roof.get(x, y) === 'W' && x > cx + 1 && y === 8 + d(x), 'S');
    // the great window
    const win = part().where((x, y) => (y >= 17 && y <= 26 && x >= 23 && x <= 33) || (y < 17 && Math.hypot(x - 28, y - 17) <= 5.6), 'Y');
    const pane = (x0, y0, x1, y1, c) => win.where((x, y) => win.get(x, y) && x >= x0 && x <= x1 && y >= y0 && y <= y1, c);
    pane(23, 12, 25, 16, 'B'); pane(31, 12, 33, 16, 'R');
    pane(23, 18, 25, 21, 'R'); pane(27, 18, 29, 21, 'G'); pane(31, 18, 33, 21, 'B');
    pane(23, 23, 25, 26, 'G'); pane(27, 23, 29, 26, 'O'); pane(31, 23, 33, 26, 'R');
    pane(26, 12, 26, 26, 'K'); pane(30, 12, 30, 26, 'K'); pane(23, 17, 33, 17, 'K'); pane(23, 22, 33, 22, 'K');
    win.outline().px('W', [28, 14], [27, 15], [28, 15], [29, 15], [28, 16]);
    const lancet = (x) => bit((l) => l.rows(x, 24, ['.Y.', 'YYY', 'BBB', 'BBB', 'YYY', 'RRR', 'RRR', 'YYY']).outline());
    const door = part().rect(25, 31, 31, 37, 'R').rect(26, 30, 30, 30, 'R').outline();
    door.rect(28, 30, 28, 37, 'U').px('Y', [27, 34], [29, 34]).rect(31, 32, 31, 37, 'U');
    const tower = part().rect(4, 15, 12, 37, 'A').poly([[2, 14], [14, 14], [8, 3]], 'B');
    tower.where((x, y) => tower.get(x, y) === 'B' && x <= 7 + (y % 3 === 0 ? 1 : 0), 'W').rect(2, 14, 14, 15, 'W');
    tower.px('Y', [8, 0], [8, 1], [8, 2], [7, 1], [9, 1]).outline();
    tower.edge('A', 'N', 'r', { against: 'K' }).edge('B', 'V', 'r', { against: 'K' }).px('S', [13, 15], [14, 15], [14, 14], [12, 15]);
    tower.px('N', [5, 25], [6, 25], [10, 35], [11, 35], [5, 31]);
    const bel = part().rows(6, 17, ['.VVV.', 'VVYVV', 'VYYYV', 'VYYYV', 'YYYYY', 'VVOVV']).outline();
    const slit = part().rows(7, 27, ['.Y.', 'YYY', 'RRR', 'YYY', 'BBB', 'YYY']).outline();
    s.draw(nave).draw(roof).draw(win).draw(lancet(18)).draw(lancet(36)).draw(door).draw(tower).draw(bel).draw(slit);
    return s.circ(15, 38, 2.2, 'W').circ(41, 38.5, 2.4, 'W').circ(2, 38.5, 2.2, 'W');
  }],

  ['clock tower', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 14, 11, { only: 'V', y1: 30 });
    s.circ(9, 9, 7.4, 'Y').arc(9, 9, 6.2, 6.2, 175, 265, 'W').circ(6.5, 11.5, 1.5, 'O').circ(11.5, 5.5, 1.1, 'O').px('O', [9, 14], [10, 14], [12, 10]);
    const tw = part().rect(14, 12, 29, 43, 'R').poly([[14, 9], [29, 9], [22, 0], [21, 0]], 'D');
    tw.where((x, y) => tw.get(x, y) === 'D' && (x <= 21 - (y / 9) * 7 + 1.6 || y <= 1), 'W');
    tw.rect(12, 10, 31, 10, 'W').rect(13, 11, 30, 11, 'W').rect(13, 27, 30, 28, 'W').outline();
    tw.edge('R', 'U', 'r', { against: 'K', depth: 2 }).edge('D', 'V', 'r', { against: 'K' });
    tw.px('S', [29, 11], [30, 11], [31, 10], [30, 28], [29, 28], [30, 27], [28, 28]);
    tw.px('U', [15, 13], [16, 13], [25, 13], [26, 13], [15, 24], [16, 24], [17, 30], [18, 30], [24, 41], [25, 41], [16, 36], [15, 36], [16, 41]);
    const face = part().circ(21.5, 18.5, 6.7, 'Y').outline();
    face.circ(21.5, 18.5, 5.6, 'W').arc(21.5, 18.5, 5, 5, 15, 75, 'S');
    for (const a of [30, 60, 120, 150, 210, 240, 300, 330]) face.px('O', [Math.round(21.5 + Math.cos((a * Math.PI) / 180) * 4.4), Math.round(18.5 + Math.sin((a * Math.PI) / 180) * 4.4)]);
    face.px('K', [21, 14], [22, 14], [26, 18], [26, 19], [21, 23], [22, 23], [17, 18], [17, 19]);
    face.rect(22, 14, 22, 18, 'K').rect(21, 15, 21, 18, 'R').rect(21, 18, 22, 19, 'K');
    const bel = part().rows(18, 31, ['..VVVV..', '.VVVVVV.', 'VVVYYVVV', 'VVYYYYVV', 'VVYYYYVV', 'VYYYYYYV', 'VVVOOVVV']).outline();
    bel.rect(17, 39, 26, 39, 'W');
    const lit = part().rect(4, 37, 6, 39, 'Y').rect(37, 39, 39, 41, 'Y').outline();
    tw.px('G', [20, 3], [19, 5], [20, 5], [18, 7], [19, 7], [17, 9], [18, 9], [21, 2]);
    s.circ(36, 27, 1.3, 'S').circ(38.5, 24.5, 1.8, 'S').circ(42, 22.5, 2.3, 'S').px('W', [38, 24], [41, 22], [42, 21]);
    s.draw(stack(34, 30, 36)).draw(cottage(5, 5, 30, 'U', 'K', 43)).draw(cottage(38, 5, 32, 'U', 'K', 43)).draw(lit).draw(tw).draw(face).draw(bel);
    return s.px('W', [34, 6], [38, 12], [33, 16], [40, 3]).px('Y', [36, 9], [41, 15], [33, 22]);
  }],

  ['bandstand', () => {
    const s = scene(S, S, 'B');
    s.sprinkle('W', 12, 2, { only: 'B', y1: 28 });
    s.band(36, 43, 'W').band(32, 35, 'D');
    for (let x = 0; x < S; x += 4) s.circ(x + 1, 32, 1.6, 'W');
    const cols = ['Y', 'R', 'G', 'M'];
    lights(s, [20, 2], [10, 8.5], [2, 6], cols, 2, 0);
    lights(s, [23, 2], [33, 8.5], [41, 6], cols, 2, 1);
    const pole = (x) => bit((l) => l.rect(x, 9, x + 1, 37, 'N').circ(x + 0.5, 7, 1.6, 'Y').outline().px('W', [x, 6]));
    const inside = part().rect(8, 17, 35, 31, 'V');
    inside.rect(21, 17, 22, 18, 'K').rect(20, 19, 23, 22, 'Y').rect(21, 20, 22, 21, 'W').px('O', [20, 22], [23, 22], [23, 21]).px('K', [20, 23], [23, 23], [21, 23], [22, 23]);
    for (const [x, c] of [[11, 'R'], [13, 'G'], [18, 'M'], [25, 'Y'], [30, 'R'], [32, 'G']]) inside.px(c, [x, 18], [x, 19]);
    const rail = part().rect(11, 26, 13, 26, 'W').px('W', [11, 27], [11, 28], [11, 29], [11, 30], [13, 27], [13, 28], [13, 29], [13, 30]).mirror(21.5);
    const posts = part();
    for (const x of [8, 15]) posts.draw(bit((l) => l.rect(x, 17, x + 1, 31, 'W').mirror(21.5).outline()));
    posts.swap('W', 'S', (x) => x === 9 || x === 16 || x === 28 || x === 35);
    const base = part().rect(7, 33, 36, 37, 'S').rect(6, 32, 37, 32, 'W').outline();
    base.shade('S', 'V', { against: 'K' }).px('V', [12, 34], [13, 34], [30, 35], [31, 35], [10, 36], [33, 34]);
    const steps = part().rect(18, 33, 25, 37, 'W').outline();
    steps.rect(18, 34, 25, 34, 'S').rect(18, 36, 25, 36, 'S');
    const hw = (y) => 2 + 14.5 * ((y - 4) / 11) ** 1.4;
    const roof = part().where((x, y) => y >= 4 && y <= 15 && Math.abs(x - 21.5) <= hw(y), 'R');
    roof.where((x, y) => roof.get(x, y) && y <= 8 + (x % 3 === 0 ? 1 : 0), 'W');
    roof.rect(5, 16, 38, 16, 'W').rect(21, 1, 22, 3, 'Y').outline();
    roof.edge('R', 'U', 'r', { against: 'K', depth: 2 }).line(18, 10, 13, 15, 'U').line(25, 10, 30, 15, 'U').px('S', [37, 16], [38, 16]).px('O', [22, 2], [22, 3]);
    return s.draw(pole(1)).draw(pole(41)).draw(inside).draw(rail).draw(posts).draw(base).draw(steps).draw(roof);
  }],

  ['hot drinks stall', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 6, 5, { only: 'V', y1: 6 });
    for (const [x, t] of [[3, 3], [13, 0], [24, 2], [34, -1], [43, 4]]) s.poly([[x, t], [x + 9, 36], [x - 9, 36]], 'D');
    s.band(8, 37, 'D').band(38, 43, 'W');
    const back = part().rect(5, 14, 38, 28, 'U');
    back.px('Y', [7, 16], [7, 17], [27, 16], [27, 17]).px('G', [17, 16], [17, 17], [36, 16], [36, 17]);
    const posts = part().rect(4, 14, 5, 37, 'N').rect(38, 14, 39, 37, 'N').outline();
    const counter = part().rect(3, 30, 40, 37, 'N').rect(2, 28, 41, 29, 'A').outline();
    counter.shade('N', 'U', { against: 'K' }).px('N', [40, 29], [41, 29], [41, 28]).rect(3, 30, 40, 30, 'U');
    for (let k = 0; k < 4; k++) counter.arc(8.5 + k * 9, 30.5, 4.2, 3.4, 10, 170, 'D', 2);
    for (const x of [4, 13, 22, 31, 40]) counter.rows(x - 1, 30, ['R.R', 'RRR', 'R.R']);
    counter.px('G', [7, 33], [16, 33], [25, 33], [34, 33], [10, 33], [19, 33], [28, 33], [37, 33]);
    // three big mugs, steaming
    const mug = (x, c, lo) => bit((l) => {
      l.rect(x, 22, x + 5, 27, c).ell(x + 2.5, 21.2, 3, 1.9, 'W').outline();
      l.rect(x + 5, 23, x + 5, 27, lo).rect(x, 27, x + 4, 27, lo).px('K', [x + 7, 23], [x + 8, 24], [x + 8, 25], [x + 7, 26]).px('S', [x + 4, 21], [x + 5, 21], [x + 3, 22]);
      l.px('W', [x + 2, 17], [x + 3, 16], [x + 2, 15], [x + 4, 18]);
    });
    const m1 = mug(8, 'R', 'U').rows(9, 23, ['W.W', 'WWW', '.W.']);
    const m2 = mug(18, 'W', 'S').rect(18, 24, 22, 24, 'R').rect(18, 26, 22, 26, 'R');
    const m3 = mug(28, 'G', 'D').px('Y', [30, 23], [29, 24], [30, 24], [31, 24], [30, 25]);
    m3.rows(32, 16, ['.RW', 'R.R', '..W', '..R', '..W']);
    const hw = (y) => 14.5 + ((y - 5) / 7) * 5;
    const aw = part().where((x, y) => y >= 5 && y <= 12 && Math.abs(x - 21.5) <= hw(y), 'R');
    const stripe = (x) => (((Math.floor((x - 20) / 4) % 2) + 2) % 2 === 1 ? 'W' : 'R');
    aw.where((x, y) => aw.get(x, y) && stripe(x) === 'W', 'W');
    for (let x0 = 4; x0 <= 36; x0 += 4) aw.rect(x0, 13, x0 + 3, 13, stripe(x0)).rect(x0 + 1, 14, x0 + 2, 14, stripe(x0));
    aw.rect(2, 13, 3, 13, 'W').rect(40, 13, 41, 13, 'W').swap('R', 'U', (x, y) => y === 12).swap('W', 'S', (x, y) => y === 12);
    aw.rect(7, 3, 36, 4, 'W');
    for (let x = 9; x <= 34; x += 5) aw.circ(x, 3.2, 1.7, 'W');
    aw.outline();
    s.draw(back).draw(posts).draw(m1).draw(m2).draw(m3).draw(counter).draw(aw);
    return s.circ(3, 38.5, 2.2, 'W').circ(40, 38.5, 2.2, 'W').rect(8, 39, 35, 39, 'S');
  }],

  ['tram in the snow', () => {
    const s = scene(S, S, 'P');
    for (const [cx, ay, hw] of [[3, 6, 5], [13, 3, 5], [24, 7, 6], [35, 4, 5], [44, 7, 4]]) {
      s.where((x, y) => Math.abs(x - cx) <= hw && y >= ay + Math.abs(x - cx) && y <= 36, 'V');
      s.where((x, y) => Math.abs(x - cx) <= hw && y === ay + Math.abs(x - cx), 'W');
    }
    s.rect(12, 8, 13, 9, 'Y').rect(34, 8, 35, 9, 'Y').rect(2, 10, 3, 11, 'Y').rect(24, 11, 25, 11, 'Y');
    s.sprinkle('W', 9, 7, { only: 'P', y1: 9 }).rect(0, 1, 43, 1, 'K').px('W', [5, 0], [6, 0], [17, 0], [18, 0], [19, 0], [33, 0], [34, 0]);
    s.band(38, 43, 'W').twinkle(1, 30, 'Y');
    s.rect(0, 41, 43, 41, 'K').rect(6, 40, 37, 40, 'S');
    for (let x = 1; x < S; x += 5) s.px('S', [x, 42], [x + 1, 42]);
    s.px('W', [9, 41], [10, 41], [22, 41], [23, 41], [24, 41], [38, 41], [39, 41]);
    const tram = part().rect(4, 18, 39, 26, 'A').rect(4, 27, 39, 35, 'G').rect(3, 15, 40, 17, 'S').rect(5, 13, 38, 14, 'W');
    tram.circ(10, 13, 1.6, 'W').circ(21, 12.6, 1.9, 'W').circ(32, 13, 1.6, 'W');
    tram.rect(7, 36, 36, 37, 'K').circ(11.5, 38, 2, 'K').circ(31.5, 38, 2, 'K').outline();
    tram.rect(4, 27, 39, 27, 'Y').rect(4, 34, 39, 35, 'D').edge('A', 'N', 'r', { against: 'K' }).rect(39, 28, 39, 33, 'D');
    for (let x = 5, i = 0; x <= 38; x += 3, i++) tram.px(['R', 'Y', 'G'][i % 3], [x, 16]);
    tram.rect(33, 18, 33, 35, 'K').rect(34, 18, 38, 33, 'D').px('Y', [35, 29]).px('S', [11, 38], [12, 38], [31, 38], [32, 38]);
    tram.rect(5, 29, 6, 31, 'Y').px('W', [5, 29]).px('O', [6, 31]).rows(18, 29, ['R.R', 'RRR', 'R.R']).px('D', [17, 30], [21, 30], [16, 30], [22, 30]);
    const win = part();
    for (const x of [7, 14, 21, 28]) win.rect(x, 19, x + 4, 24, 'Y');
    win.rect(35, 19, 37, 25, 'Y').outline();
    win.px('W', [8, 20], [9, 19], [8, 19], [36, 20], [35, 21]).px('O', [11, 24], [18, 24], [25, 24], [32, 24], [37, 25]);
    // three passengers we know
    win.rows(15, 20, ['D.D', 'KDK', 'DDD', 'RRR', 'DDD']).rows(22, 22, ['G.G', 'KGK', 'GGG']).rows(29, 20, ['N.N', 'KNK', 'NNN', 'WRW', 'NNN']);
    s.draw(tram).draw(win).line(20, 11, 27, 2, 'K');
    return s.twinkle(27, 1, 'Y').px('W', [27, 1]);
  }],

  ['post office', () => {
    const s = scene(S, S, 'R');
    for (let y = 2, i = 0; y < 38; y += 4, i++) for (let x = i % 2 ? 2 : 7; x < S; x += 10) s.rect(x, y, x + 3, y, 'U');
    s.band(40, 43, 'W');
    const frame = part().rect(4, 12, 18, 38, 'W').outline();
    const door = part().rect(5, 13, 17, 38, 'B').outline();
    door.shade('B', 'V', { against: 'K' });
    const pane = part().rect(7, 16, 15, 22, 'Y').outline();
    pane.rect(11, 16, 11, 22, 'K').rect(7, 19, 15, 19, 'K').px('O', [10, 22], [15, 22], [15, 21], [10, 18], [15, 18]).px('W', [7, 16], [12, 16]);
    door.rect(8, 26, 14, 27, 'Y').rect(9, 27, 13, 27, 'K').px('Y', [15, 30]).px('O', [16, 30]);
    for (const x of [7, 12]) door.rect(x, 31, x + 3, 31, 'V').rect(x, 36, x + 3, 36, 'V').rect(x, 31, x, 36, 'V').rect(x + 3, 31, x + 3, 36, 'V');
    const canopy = part().rect(2, 9, 20, 10, 'B').rect(2, 7, 20, 8, 'W').circ(6, 7, 1.6, 'W').circ(12, 6.6, 1.8, 'W').circ(17, 7, 1.5, 'W').outline();
    canopy.px('V', [19, 10], [20, 10], [20, 9]);
    // the sign: no words, just an envelope
    const sign = part().rect(27, 4, 39, 11, 'W').outline();
    sign.line(27, 4, 33, 8, 'K').line(39, 4, 33, 8, 'K').shade('W', 'S', { against: 'K' }).px('R', [33, 8], [32, 9], [33, 9], [34, 9], [33, 10]);
    sign.rect(24, 1, 41, 1, 'K').px('K', [29, 2], [37, 2], [24, 2], [24, 3]).px('W', [26, 0], [27, 0], [28, 0], [33, 0], [34, 0], [38, 0], [39, 0], [40, 0]);
    const box = (x0, y0, x1, y1, c, lo, str) => bit((l) => {
      l.rect(x0, y0, x1, y1, c).outline();
      l.shade(c, lo, { against: 'K' });
      const mx = Math.round((x0 + x1) / 2), my = Math.round((y0 + y1) / 2);
      l.rect(mx, y0, mx, y1, str).rect(x0, my, x1, my, str);
    });
    const p1 = box(22, 29, 33, 39, 'A', 'N', 'K').px('W', [23, 30], [24, 30], [25, 30], [23, 31], [24, 31], [25, 31]).px('R', [31, 30], [32, 30], [31, 31], [32, 31]);
    const p2 = box(35, 31, 42, 39, 'W', 'S', 'R');
    const p3 = box(24, 20, 32, 27, 'G', 'D', 'Y');
    const p4 = box(34, 23, 40, 29, 'A', 'N', 'B').px('W', [35, 24], [36, 24]);
    const p5 = box(27, 14, 33, 18, 'W', 'S', 'B').px('R', [32, 15]);
    const sack = part().ell(3, 35, 4.6, 4.8, 'S').rect(1, 28, 5, 31, 'S').outline();
    sack.shade('S', 'V', { against: 'K' }).rect(0, 34, 7, 35, 'B').rows(0, 25, ['.WWW..', 'WWRWW.', '.WWWWW', '..WWW.']).px('K', [0, 28], [1, 28], [5, 28], [6, 28]);
    const step = part().rect(2, 39, 20, 39, 'S').outline();
    s.draw(step).draw(frame).draw(door).draw(pane).draw(canopy).draw(sign).draw(p1).draw(p2).draw(p3).draw(p4).draw(p5).draw(sack);
    s.rect(24, 19, 29, 19, 'W').rect(25, 18, 26, 18, 'W').rect(36, 22, 40, 22, 'W').rect(37, 21, 39, 21, 'W').rect(28, 12, 32, 13, 'W').px('W', [27, 13], [33, 13]);
    return s.circ(21, 40.5, 2, 'W').circ(43, 40, 2, 'W').px('W', [22, 6], [42, 15], [1, 16], [23, 12], [2, 3]);
  }],

  ['bakery window', () => {
    const s = scene(S, S, 'U');
    s.band(0, 6, 'M').band(6, 6, 'R').band(7, 7, 'K').band(0, 1, 'W');
    for (const [x, n] of [[0, 2], [4, 1], [8, 3], [13, 1], [17, 2], [22, 1], [26, 3], [31, 2], [35, 1], [39, 3]]) s.rect(x, 2, x + 2, 1 + n, 'W');
    s.rect(2, 9, 41, 36, 'K').rect(3, 10, 40, 35, 'A').rect(5, 12, 38, 34, 'K').rect(6, 13, 37, 33, 'Y');
    s.rect(6, 23, 37, 23, 'A').rect(6, 24, 37, 24, 'N').rect(6, 33, 37, 33, 'N');
    const iced = (x, ice, top) => bit((l) => {
      l.rows(x, 17, ['..IIII..', '.IIIIII.', 'OIOIIOIO', 'OOOOOOOO', 'OOOOOOOO', '.NNNNNN.']).swap('I', ice).rect(x + 3, 15, x + 4, 16, top).outline();
      l.px('A', [x + 1, 20], [x + 2, 20]).px('N', [x + 7, 20], [x + 7, 21]);
    });
    const glazed = (x) => bit((l) => l.rows(x, 28, ['.OOO.', 'OAAOO', 'OOOOO', 'OOOON', '.NNN.']).outline().px('W', [x + 3, 28], [x + 1, 30]));
    s.draw(iced(8, 'W', 'R')).draw(iced(18, 'M', 'W')).draw(glazed(7)).draw(glazed(14)).draw(glazed(21));
    s.px('R', [20, 18], [23, 17], [22, 19]).px('W', [21, 17], [24, 18]);
    // the glass has steamed up on one side, and somebody has drawn in it
    const fog = (x, y) => x >= 6 && x <= 37 && y >= 13 && y <= 33 && (x >= 28 + Math.round(1.5 * Math.sin(y * 0.7)) || y <= 13 + (x % 6 < 2 ? 1 : 0));
    s.where(fog, 'W');
    s.ell(33, 30, 3.6, 2.3, 'A').rect(30, 23, 37, 23, 'A');
    s.heart(33, 14.6, 7, 'Y').px('Y', [33, 21], [33, 22], [30, 25], [30, 26], [30, 27], [36, 24], [36, 25]);
    s.px('W', [7, 15], [7, 16], [7, 17], [16, 15], [16, 16], [16, 17], [16, 18], [26, 15], [26, 16]);
    s.rect(1, 36, 42, 37, 'W').circ(6, 36, 1.8, 'W').circ(15, 35.8, 1.5, 'W').circ(26, 36, 1.7, 'W').circ(39, 35.8, 1.9, 'W').rect(2, 38, 41, 38, 'S');
    s.rect(4, 40, 39, 40, 'M').band(41, 43, 'W');
    const robin = part().rows(30, 31, ['..NNN.', 'YNKNN.', '.RRNNN', '.RRRNN', '..WWN.']).outline();
    return s.draw(robin);
  }],

  ['town hall steps', () => {
    const s = scene(S, S, 'A');
    s.band(0, 1, 'W').band(2, 2, 'S').band(3, 3, 'K').band(4, 4, 'N');
    const sur = part().rect(15, 10, 28, 23, 'W').outline();
    const door = part().rect(16, 15, 27, 23, 'N').rect(16, 11, 27, 13, 'Y').outline();
    door.rect(16, 14, 27, 14, 'K').px('K', [19, 11], [19, 12], [19, 13], [24, 11], [24, 12], [24, 13]).rect(21, 15, 22, 23, 'K');
    door.rect(17, 16, 19, 19, 'Y').rect(24, 16, 26, 19, 'Y').px('O', [17, 19], [18, 19], [19, 19], [24, 19], [25, 19], [26, 19]).px('Y', [20, 21], [23, 21]);
    door.rect(17, 21, 19, 22, 'U').rect(24, 21, 26, 22, 'U');
    const col = (x) => bit((l) => l.rect(x, 7, x + 3, 21, 'W').rect(x - 1, 5, x + 4, 6, 'W').rect(x - 1, 22, x + 4, 23, 'W').outline().rect(x + 3, 7, x + 3, 21, 'S').px('S', [x + 4, 6], [x + 4, 23], [x + 4, 5], [x + 3, 23]));
    const gar = part().arc(21.5, 4, 7.5, 4, 0, 180, 'D', 2).arc(8, 4, 3, 3.2, 0, 180, 'D', 2).arc(35, 4, 3, 3.2, 0, 180, 'D', 2).outline();
    gar.px('G', [15, 6], [18, 8], [21, 8], [25, 8], [28, 6], [6, 6], [9, 7], [34, 7], [37, 6]).px('R', [16, 7], [22, 9], [27, 7], [8, 7], [35, 6]);
    const bows = part();
    for (const x of [3, 10, 30, 37]) bows.rows(x, 4, ['R..R', 'RRRR', 'R..R']);
    bows.outline();
    // the steps, wider towards us, with the carpet down the middle
    s.band(24, 24, 'W').band(25, 25, 'S').rect(16, 24, 27, 24, 'R').rect(16, 25, 27, 25, 'U').px('Y', [15, 24], [28, 24]).px('O', [15, 25], [28, 25]);
    const rail = part();
    for (let k = 0; k < 6; k++) {
      const y0 = 26 + 3 * k, inn = Math.round((5 - k) * 1.6), cw = 5.5 + k * 0.6, c0 = Math.ceil(21.5 - cw), c1 = Math.floor(21.5 + cw);
      s.rect(inn, y0, 43 - inn, y0 + 1, 'W').rect(inn, y0 + 2, 43 - inn, y0 + 2, 'S');
      s.rect(c0, y0, c1, y0 + 1, 'R').rect(c0, y0 + 2, c1, y0 + 2, 'U').px('Y', [c0 - 1, y0], [c0 - 1, y0 + 1], [c1 + 1, y0], [c1 + 1, y0 + 1]).px('O', [c0 - 1, y0 + 2], [c1 + 1, y0 + 2]);
      if (inn >= 2) rail.rect(inn - 2, y0, inn - 1, y0 + 2, 'D').rect(44 - inn, y0, 45 - inn, y0 + 2, 'D');
    }
    rail.outline();
    rail.px('G', [6, 27], [4, 30], [3, 33], [1, 36], [37, 27], [39, 30], [40, 33], [42, 36]).px('R', [7, 26], [5, 31], [2, 35], [36, 26], [38, 31], [41, 35]).px('W', [6, 26], [4, 29], [37, 26], [39, 29]);
    const lamps = part().circ(2.5, 28.3, 2.1, 'Y').rect(2, 31, 3, 33, 'K').mirror(21.5).outline();
    lamps.px('W', [2, 27], [40, 27]).px('O', [3, 30], [4, 29], [41, 30], [42, 29]);
    s.draw(sur).draw(door).draw(gar);
    for (const x of [3, 10, 30, 37]) s.draw(col(x));
    return s.draw(bows).draw(rail).draw(lamps);
  }],

  ['toy shop window', () => {
    const s = scene(S, S, 'P');
    s.band(6, 6, 'V').band(7, 7, 'K');
    for (const x of [4, 14, 25, 35]) s.rows(x, 2, ['..Y..', 'YYYYY', '.YYY.', '.Y.Y.']);
    s.band(0, 0, 'W');
    for (let x = 2; x < S; x += 5) s.rect(x, 1, x + 2, 1, 'W');
    s.where((x, y) => (x <= 3 || x >= 40) && y >= 8 && y <= 39, 'W').where((x, y) => (x <= 3 || x >= 40) && y >= 8 && y <= 39 && (((x + y) % 4) + 4) % 4 < 2, 'R');
    s.rect(4, 8, 39, 36, 'K').rect(5, 9, 38, 35, 'Y').rect(5, 21, 38, 21, 'A').rect(5, 22, 38, 22, 'N').rect(5, 35, 38, 35, 'N');
    s.rect(4, 37, 39, 39, 'P').rect(4, 39, 39, 39, 'V').px('O', [8, 38], [14, 38], [29, 38], [35, 38]);
    s.band(40, 43, 'W').line(34, 10, 37, 13, 'W').line(32, 10, 33, 11, 'W');
    const boat = part().rows(7, 11, ['....K....', '...WK....', '..WWKR...', '..WWKRR..', '.WWWKRRR.', '.WWWK....', 'WWWWK....', 'BBBBBBBBB', '.BBBBBBB.', '..BBBBB..']).outline();
    boat.px('V', [13, 19], [12, 20], [14, 19]);
    const rings = part().rows(17, 12, ['....R....', '...RRR...', '...UUU...', '..GGGGG..', '..DDDDD..', '.BBBBBBB.', '.VVVVVVV.', 'RRRRRRRRR', 'UUUUUUUUU']).outline();
    const rocket = part().rows(28, 11, ['...R...', '..RRR..', '..WWW..', '.WWBWW.', '.WWBWW.', '.WWWWW.', '.WWWSS.', 'RRWWSRR', 'R.OOO.R', '...O...']).outline();
    const teddy = part().rows(6, 25, ['NN.....NN', 'NNNNNNNNN', '.NNNNNNN.', '.NKNNNKN.', '.NNAAANN.', '.NNAKANN.', '..NNNNN..', 'NNNAAANNN', 'NNNAAANNN', '.NN...NN.']).outline();
    const robot = part().rows(29, 25, ['...RR...', '...SS...', '.SSSSSS.', '.SKSSKS.', '.SSRRSS.', '..SSSS..', 'SSSSSSSS', 'SBBSGGSS', 'SSSSSSSS', '.SS..SS.']).outline();
    // somebody very small has stopped to look
    const frog = part().rrect(18, 37, 25, 42, 2, 'G').rect(16, 34, 16, 37, 'G').rect(27, 34, 27, 37, 'G').rect(17, 37, 26, 37, 'G').ell(21.5, 33.5, 5, 3.8, 'G').circ(19, 30, 2, 'G').circ(24, 30, 2, 'G').outline();
    frog.shade('G', 'D', { against: 'K' }).rect(18, 37, 25, 38, 'R').px('R', [25, 39], [26, 39], [25, 40], [26, 40], [26, 41]).px('U', [18, 38], [20, 38], [22, 38], [24, 38]);
    frog.px('N', [18, 27], [18, 26], [17, 25], [19, 25], [16, 26], [25, 27], [25, 26], [24, 25], [26, 25], [27, 26]);
    return s.draw(boat).draw(rings).draw(rocket).draw(teddy).draw(robot).draw(frog);
  }],

  ['three carol singers', () => {
    const s = scene(S, S, 'V');
    glow(s, 22, 9, 12.5, 'V', 'B');
    s.sprinkle('W', 12, 12, { only: 'V', y1: 34 }).sprinkle('W', 6, 5, { only: 'B' });
    s.band(38, 43, 'W').ell(7.5, 40.5, 6.5, 1.2, 'S').ell(35.5, 40.5, 6.5, 1.2, 'S').ell(22.5, 41.6, 4.5, 1, 'S');
    s.rows(31, 2, ['..YY', '..Y.', '..Y.', 'YYY.', 'YYY.']).rows(37, 0, ['.YYYY', '.Y..Y', '.Y..Y', 'YY.YY', 'YY.YY']);
    // the lantern on its crook
    const pole = part().rect(16, 3, 16, 37, 'N').rect(16, 3, 22, 3, 'N').outline();
    const lantern = part().rows(19, 4, ['...K...', '..KKK..', '.KKKKK.', 'KYYYYYK', 'KYWWWYK', 'KYWWWYK', 'KYYWYYK', 'KOYYYOK', '.KKKKK.']);
    // a big frog: body, feet, head and two eye bumps
    const frog = (cx, skin, lo, hi, look) => {
      const l = part().rrect(cx - 4.5, 25, cx + 4.5, 36, 2, skin).ell(cx - 3, 38, 2.4, 1.3, skin).ell(cx + 3, 38, 2.4, 1.3, skin);
      l.ell(cx, 18.5, 7, 5.5, skin).circ(cx - 3.5, 12.5, 2.6, skin).circ(cx + 3.5, 12.5, 2.6, skin).outline();
      l.shade(skin, lo, { against: 'K' });
      l.edge(skin, hi, 'tl', { against: 'K' });
      for (const bx of [cx - 3.5, cx + 3.5]) l.rect(bx - 1, 11, bx + 1, 13, 'W').rect(bx + (look > 0 ? 0 : -1), 12, bx + (look > 0 ? 1 : 0), 13, 'K');
      l.rows(cx - 2.5, 18, ['KKKKKK', 'KRRRRK', 'KRMMRK', '.KMMK.', '..KK..']).rect(cx - 5.5, 19, cx - 4.5, 20, 'M').rect(cx + 4.5, 19, cx + 5.5, 20, 'M');
      return l;
    };
    const book = (x) => bit((l) => l.rect(x, 28, x + 7, 34, 'R').outline().rect(x, 28, x + 7, 28, 'W').rect(x + 7, 29, x + 7, 34, 'U').px('Y', [x + 4, 30], [x + 4, 31], [x + 4, 32], [x + 2, 32], [x + 3, 32], [x + 2, 33], [x + 3, 33], [x + 4, 33]).px('O', [x + 5, 30], [x + 5, 31]));
    // Chriggle: dark green and sparkly, in a Santa hat and scarf
    const hat = part().poly([[4, 8], [11, 8], [8, 2], [3, 4]], 'R').rect(3, 8, 12, 9, 'W').circ(2.2, 4.6, 1.7, 'W').outline();
    hat.px('U', [9, 5], [10, 6], [10, 7], [9, 7]);
    const chr = frog(7.5, 'D', 'V', 'G', 1);
    chr.px('Y', [6, 15], [12, 22], [11, 31], [4, 22], [13, 17]).px('W', [9, 16], [2, 21], [12, 34], [10, 23]);
    const scarf = part().rect(3, 24, 12, 26, 'R').rect(10, 27, 12, 32, 'R').outline();
    scarf.px('U', [4, 25], [6, 25], [8, 25], [10, 25], [12, 25], [12, 27], [12, 28], [12, 29], [12, 30], [12, 31], [10, 29], [11, 29]).px('W', [10, 32], [12, 32]);
    const hand = part().rect(13, 27, 16, 28, 'D').outline();
    // Pep: gingerbread, piped with icing, in a peppermint bow tie
    const pep = frog(35.5, 'N', 'U', 'A', -1);
    pep.px('W', [33, 16], [34, 15], [35, 16], [36, 15], [37, 16], [38, 15]);
    pep.px('W', [32, 36], [33, 35], [34, 36], [35, 35], [36, 36], [37, 35], [38, 36], [39, 35]);
    const tie = part().rows(31, 24, ['RWR.WW.RWR', 'RWRRWWRRWR', 'RWR.WW.RWR']).outline();
    const arms = part().rect(29, 28, 30, 32, 'N').rect(41, 28, 42, 32, 'N').outline();
    arms.px('W', [29, 29], [30, 29], [41, 29], [42, 29]).px('U', [42, 31], [42, 32]);
    // ILC: tiny, spring green, with antlers and a bell
    const ilc = part().rrect(20, 33, 25, 38, 1, 'G').ell(21, 39.6, 1.7, 1, 'G').ell(24, 39.6, 1.7, 1, 'G').rect(18, 34, 19, 35, 'G').rect(26, 34, 27, 35, 'G');
    ilc.ell(22.5, 28.5, 4.6, 4, 'G').circ(20.2, 24.8, 1.9, 'G').circ(24.8, 24.8, 1.9, 'G').outline();
    ilc.shade('G', 'D', { against: 'K' });
    ilc.rect(20, 24, 21, 25, 'K').rect(24, 24, 25, 25, 'K').px('W', [20, 24], [24, 24]).rows(21, 28, ['KKKK', 'KRRK', '.KK.']).px('M', [19, 29], [26, 29]);
    ilc.rect(20, 33, 25, 33, 'R').px('Y', [22, 34], [23, 34], [22, 35]).px('O', [23, 35]);
    ilc.px('N', [20, 22], [20, 21], [19, 20], [21, 20], [18, 19], [25, 22], [25, 21], [24, 20], [26, 20], [27, 19]);
    s.draw(pole).draw(lantern).draw(hat).draw(chr).draw(scarf).draw(book(1)).draw(hand);
    return s.draw(pep).draw(tie).draw(book(31)).draw(arms).draw(ilc);
  }],
];
