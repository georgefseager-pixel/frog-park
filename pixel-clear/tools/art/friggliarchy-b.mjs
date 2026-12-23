// The Friggliarchy, part two: the kingdom the three royal frogs defend. 44 x 44.
// Storybook heroism: royal reds, golds, forest greens and stone greys.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one thing on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// A row of battlements: merlons w wide and h tall with their feet on row y, one every `step` from x0 to x1.
const merlons = (l, x0, x1, y, w, step, h, c) => { for (let x = x0; x <= x1; x += step) l.rect(x, y - h + 1, x + w - 1, y, c); return l; };

// A pointed (gothic) arch about the middle of the picture: hw is half its width,
// sy the row where the curve starts, d how pointed it is (0 = round).
const arch = (hw, sy, d, cx = 21.5) => (x, y) => {
  const dx = Math.abs(x - cx);
  return y >= sy ? dx <= hw : Math.hypot(dx + d, y - sy) <= hw + d;
};

// Copies onto `to` every cell of `from` that passes the test (a stencil).
const stamp = (to, from, test) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (from.get(x, y) !== null && test(x, y)) to.set(x, y, from.get(x, y)); return to; };

// A small gold crown, w wide (8 or 10) and three rows tall, with its top left at (x, y).
const crown = (l, x, y, wide = 8) => l.rows(x, y, wide === 10 ? ['Y...YY...Y', 'YY.YYYY.YY', 'YYYYYYYYYY'] : ['Y..YY..Y', 'YY.YY.YY', 'YYYYYYYY']);

// A front-facing frog soldier in a tabard, 12 wide and 21 tall, with its feet on row fy.
// hold: the column of a pole for one hand to reach out and grip.
const soldier = (cx, fy, coat = 'R', lo = 'U', hold = null) => {
  const g = part();
  g.ell(cx - 2.5, fy, 2.3, 1.2, 'G').ell(cx + 2.5, fy, 2.3, 1.2, 'G');
  g.rrect(cx - 3.5, fy - 8, cx + 3.5, fy - 1, 1, coat);
  g.rect(cx - 5.5, fy - 7, cx - 4.5, fy - 4, 'G').rect(cx + 4.5, fy - 7, cx + 5.5, fy - 4, 'G');
  if (hold !== null) g.rect(Math.min(hold, cx), fy - 7, Math.max(hold, cx), fy - 6, 'G').rrect(cx - 3.5, fy - 8, cx + 3.5, fy - 1, 1, coat);
  g.ell(cx, fy - 12.5, 5.5, 4, 'G').circ(cx - 3, fy - 17, 2.2, 'G').circ(cx + 3, fy - 17, 2.2, 'G');
  g.outline();
  g.shade('G', 'D', { against: 'K' }).shade(coat, lo, { against: 'K' });
  for (const ex of [cx - 3.5, cx + 2.5]) g.rect(ex, fy - 18, ex + 1, fy - 17, 'K').px('W', [ex, fy - 18]);
  g.rect(cx - 2.5, fy - 11, cx + 2.5, fy - 11, 'K').px('K', [cx - 3.5, fy - 12], [cx + 3.5, fy - 12]);
  g.rect(cx - 1.5, fy - 8, cx + 1.5, fy - 8, 'W').rect(cx - 0.5, fy - 6, cx + 0.5, fy - 5, 'Y').rect(cx - 3.5, fy - 3, cx + 2.5, fy - 3, 'Y');
  return g;
};

export const pictures = [
  ['sword in the stone', () => {
    const s = scene(S, S, 'D');
    // sunbeams slanting down through the trees
    s.where((x, y) => { const u = x - y * 0.5; return y < 35 && [[5, 8], [12, 15], [19, 22]].some(([a, b]) => u >= a && u < b); }, 'G');
    // dark leaves overhead, and a tree trunk either side
    for (const [x, y, r] of [[5, 0, 4.5], [10, -1, 3.5], [38, 0, 4.5], [33, -1, 3.5], [6, 5, 2.5], [37, 5, 2.5]]) s.circ(x, y, r, 'V');
    const trunks = part().rect(0, 0, 3, 36, 'N').rect(40, 0, 43, 36, 'N').poly([[3, 30], [6, 36], [3, 36]], 'N').poly([[40, 30], [37, 36], [40, 36]], 'N').outline();
    trunks.px('A', [1, 8], [1, 9], [1, 10], [1, 16], [1, 17], [1, 24], [1, 25], [1, 26], [41, 6], [41, 7], [41, 14], [41, 15], [41, 16], [41, 23], [41, 24]);
    trunks.px('K', [2, 12], [3, 13], [2, 20], [42, 10], [41, 19], [42, 20], [42, 28]);
    s.draw(trunks);
    // the glade floor
    s.band(34, 43, 'G');
    for (const [x, y, r] of [[3, 35, 4.5], [9, 35, 2.5], [40, 35, 4.5], [34, 35, 2.5]]) s.circ(x, y, r, 'D');
    s.px('D', [8, 40], [9, 39], [14, 42], [15, 41], [30, 42], [31, 41], [36, 40], [37, 39], [3, 42], [4, 41], [40, 42], [21, 42], [22, 41]);
    // the sword
    const sw = part();
    sw.rect(19, 12, 20, 30, 'W').rect(21, 12, 22, 30, 'S').rect(23, 12, 23, 30, 'V');
    sw.rrect(12, 9, 30, 11, 1, 'Y').rect(20, 5, 22, 8, 'R').circ(21, 2.5, 2, 'Y');
    sw.outline();
    sw.px('O', [13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [18, 11], [24, 11], [25, 11], [26, 11], [27, 11], [28, 11], [29, 11], [30, 10], [22, 4], [22, 3]);
    sw.px('Y', [20, 6], [21, 6], [22, 6], [20, 8], [21, 8], [22, 8]).px('R', [21, 10], [21, 2]).px('W', [20, 1], [13, 9], [14, 9]).px('K', [20, 10], [22, 10]);
    // the stone
    const st = part().rrect(8, 28, 34, 40, 5, 'S').ell(15, 30, 7, 4, 'S').ell(27, 31, 8, 5, 'S').outline();
    st.shade('S', 'V', { depth: 2, against: 'K' });
    st.px('W', [10, 30], [11, 29], [12, 28], [13, 27], [14, 27], [15, 27], [10, 31], [9, 33], [9, 34], [25, 28], [26, 27], [27, 27]);
    st.px('K', [18, 27], [19, 27], [20, 27], [21, 27], [22, 27], [23, 27], [24, 27]).px('V', [19, 28], [20, 28], [21, 28], [22, 28], [23, 28]);
    st.line(14, 33, 17, 36, 'V').line(17, 36, 16, 39, 'V').line(28, 31, 30, 34, 'V').px('V', [24, 37], [25, 38], [31, 35]);
    st.px('G', [9, 39], [10, 40], [11, 40], [12, 40], [31, 40], [32, 40], [33, 39], [29, 27], [30, 27], [31, 28], [32, 28]).px('D', [10, 39], [32, 39], [30, 28]);
    // a bluebird has found a perch
    const bird = part().rows(26, 4, ['.BBB.', 'BBKBO', 'BWWB.', '.BB..']).outline();
    s.draw(sw).draw(st).draw(bird);
    // flowers and drifting motes of light
    for (const [x, y] of [[5, 39], [38, 38], [17, 42], [27, 42]]) s.px('W', [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    s.px('M', [12, 41], [13, 41], [33, 42], [34, 42], [41, 40], [2, 39], [24, 42], [9, 37], [35, 37], [20, 43]).px('B', [7, 42], [36, 42]);
    s.twinkle(12, 19, 'W').twinkle(31, 22, 'Y').px('Y', [9, 25], [34, 14], [15, 6], [28, 17], [8, 14], [36, 27]).px('W', [26, 23], [16, 24]);
    return s;
  }],

  ['city walls at sunset', () => {
    const s = scene(S, S, 'O');
    s.band(0, 3, 'P').band(4, 9, 'M');
    s.rect(0, 4, 11, 4, 'P').rect(20, 3, 31, 3, 'M').rect(14, 10, 24, 10, 'M').rect(30, 9, 41, 9, 'O').rect(36, 11, 43, 11, 'M');
    s.circ(11.5, 20, 9.5, 'Y').rect(0, 14, 9, 14, 'M').rect(6, 17, 17, 17, 'O').rect(18, 16, 23, 16, 'M');
    s.rows(36, 5, ['K.K', '.K.']).rows(17, 6, ['K.K', '.K.']);
    // the town behind the wall
    const town = part().poly([[16, 24], [16, 18], [19, 15], [22, 18], [22, 24]], 'U').rect(23, 13, 25, 24, 'U').poly([[22, 13], [26, 13], [24, 6]], 'U').poly([[-1, 24], [-1, 19], [2, 16], [5, 19], [5, 24]], 'U');
    town.px('Y', [18, 19], [19, 19], [24, 15], [24, 16], [1, 20], [2, 20]);
    s.draw(town);
    // the wall
    const wall = part().rect(0, 24, 43, 39, 'S');
    merlons(wall, -1, 43, 23, 4, 7, 4, 'S');
    wall.outline();
    wall.shade('S', 'V', { depth: 2, against: 'K' }).edge('S', 'W', 't', { against: 'K' });
    for (const [x, y] of [[3, 28], [14, 28], [8, 32], [19, 32], [3, 36], [14, 36], [41, 30]]) wall.rect(x, y, x + 3, y, 'V');
    wall.rect(11, 29, 11, 32, 'K').rect(22, 29, 22, 32, 'K');
    // the tower
    const tw = part().rect(27, 15, 38, 39, 'S').poly([[24.5, 15], [40.5, 15], [32.5, 4]], 'R').rect(32, 0, 32, 3, 'K').outline();
    tw.where((x, y) => tw.get(x, y) === 'S' && x >= 36, 'V').where((x, y) => tw.get(x, y) === 'S' && x <= 27, 'W');
    tw.where((x, y) => tw.get(x, y) === 'R' && x >= 33 + (15 - y) * 0.2, 'U').rect(26, 16, 39, 16, 'K');
    tw.rect(31, 20, 34, 25, 'K').rect(32, 21, 33, 25, 'Y').px('O', [33, 23], [33, 24], [33, 25]).rect(31, 31, 31, 34, 'K').px('V', [29, 28], [30, 28], [33, 29], [34, 29], [29, 36], [30, 36], [33, 35], [34, 35]);
    tw.poly([[33, 0], [38, 1.5], [33, 3]], 'Y');
    s.draw(wall).draw(tw);
    s.band(40, 43, 'D');
    const bush = part().circ(3, 38, 3.4, 'G').circ(8, 39.5, 2.4, 'G').circ(19, 39.5, 2.2, 'G').outline();
    bush.shade('G', 'D', { against: 'K' }).px('Y', [2, 36], [7, 38]);
    s.draw(bush);
    s.px('G', [13, 42], [14, 41], [8, 42], [9, 41], [16, 41], [17, 40], [23, 42], [24, 41], [30, 41], [31, 40], [38, 42], [39, 41], [42, 41]).px('R', [5, 42], [13, 41], [27, 42], [35, 41], [20, 43]);
    return s;
  }],

  ['round table', () => {
    const s = scene(S, S, 'D').dots('G', 6, 6, { x0: 3, y0: 3 });
    const cx = 21.5, cy = 22, rx = 19, ry = 14;
    const P = (r, a) => [cx + r * rx * Math.cos((a * Math.PI) / 180), cy + r * ry * Math.sin((a * Math.PI) / 180)];
    // six high-backed chairs
    const chair = (x0, y0, x1, y1) => bit((l) => { l.rrect(x0, y0, x1, y1, 2, 'R').outline(); l.edge('R', 'Y', 'tlr', { against: 'K' }).edge('R', 'U', 'br'); });
    s.draw(chair(6, 1, 14, 13)).draw(chair(29, 1, 37, 13)).draw(chair(-3, 14, 2, 27)).draw(chair(41, 14, 46, 27));
    // the table
    const tb = part().ell(cx, cy + 3, rx, ry, 'N').rect(3, cy, 40, cy + 3, 'N').ell(cx, cy, rx, ry, 'A').outline();
    tb.where((x, y) => tb.get(x, y) === 'N' && x >= 29, 'U');
    for (const a of [27, 90, 153, 207, 270, 333]) tb.line(...P(0.36, a), ...P(0.97, a), 'N');
    tb.arc(cx, cy, rx - 2, ry - 2, 205, 238, 'W');
    tb.ell(cx, cy, 6.4, 4.6, 'K').ell(cx, cy, 5.4, 3.7, 'Y').arc(cx, cy, 4.4, 2.8, 10, 170, 'O').ell(cx, cy, 2.6, 1.6, 'R').px('W', [18, 20], [19, 20]).px('U', [22, 23], [23, 23]);
    // six swords laid with their points to the middle
    const sword = (a) => bit((l) => {
      const [x0, y0] = P(0.4, a), [x1, y1] = P(0.74, a), [x2, y2] = P(0.88, a);
      const [ox, oy] = a % 180 === 0 ? [0, 1] : [1, 0];
      l.line(x0, y0, x1, y1, 'W').line(x0 + ox, y0 + oy, x1 + ox, y1 + oy, 'S').line(x1, y1, x2, y2, 'Y').line(x1 + ox, y1 + oy, x2 + ox, y2 + oy, 'Y');
      const d = Math.hypot(x1 - x0, y1 - y0), ux = -(y1 - y0) / d, uy = (x1 - x0) / d;
      l.px('Y', [Math.round(x1 + ux * 1.4), Math.round(y1 + uy * 1.4)], [Math.round(x1 - ux * 1.4), Math.round(y1 - uy * 1.4)]);
      l.outline().px('R', [Math.round(x2), Math.round(y2)]);
    });
    for (const a of [0, 53.6, 126.4, 180, 233.6, 306.4]) tb.draw(sword(a));
    s.draw(tb);
    return s.draw(chair(6, 34, 14, 46)).draw(chair(29, 34, 37, 46));
  }],

  ['stained-glass window', () => {
    const s = scene(S, S, 'K');
    // the dark stone wall
    for (let y = 2, r = 0; y < S; y += 5, r++) { s.rect(0, y, S - 1, y, 'V'); for (let x = r % 2 ? 2 : 7; x < S; x += 10) s.rect(x, y + 1, x, y + 4, 'V'); }
    const inG = (x, y) => y <= 37 && arch(13.5, 22, 3)(x, y), inF = arch(16.5, 22, 3);
    const fr = part().where((x, y) => y <= 38 && inF(x, y), 'S').rect(2, 39, 41, 41, 'S').outline();
    fr.edge('S', 'V', 'br', { against: 'K' }).edge('S', 'W', 't', { against: 'K' });
    // the glass: a golden glory behind the frog's head, and coloured panes fanning out beyond it
    const cx = 21.5, cy = 19;
    const g = part().where(inG, 'B');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (!inG(x, y)) continue;
      const r = Math.hypot(x - cx, y - cy), w = Math.floor(((Math.atan2(Math.abs(x - cx), cy - y) * 180) / Math.PI + 15) / 30);
      g.set(x, y, Math.abs(r - 11) <= 0.55 ? 'K' : r < 11 ? (w % 2 ? 'O' : 'Y') : 'CBP'[w % 3]);
    }
    const lead = part();
    for (let a = 15; a < 360; a += 30) lead.line(cx, cy, cx + Math.cos((a * Math.PI) / 180) * 40, cy + Math.sin((a * Math.PI) / 180) * 40, 'K');
    stamp(g, lead, inG);
    // the robe, with a white fur collar
    const robe = part().poly([[12, 30], [31, 30], [36, 38], [7, 38]], 'R');
    robe.where((x, y) => robe.get(x, y) && x >= 28 + (y - 30) * 0.4, 'U').rect(21, 30, 22, 38, 'Y');
    robe.line(15, 31, 12, 38, 'K').line(28, 31, 31, 38, 'K').rect(20, 30, 20, 38, 'K').rect(23, 30, 23, 38, 'K').outline();
    const collar = part().poly([[11, 29], [32, 29], [33, 32], [25, 34], [21.5, 32], [18, 34], [10, 32]], 'W').outline();
    collar.px('K', [12, 31], [15, 32], [18, 32], [25, 32], [28, 32], [31, 31]);
    stamp(g, robe, inG);
    stamp(g, collar, inG);
    g.outline();
    // the frog king
    const frog = part().ell(cx, 23, 9, 6.5, 'G').circ(16.5, 16.5, 3, 'G').circ(26.5, 16.5, 3, 'G').outline();
    frog.shade('G', 'D', { against: 'K' });
    frog.rect(16, 15, 17, 17, 'K').rect(26, 15, 27, 17, 'K').px('W', [16, 15], [26, 15]);
    frog.curve([14, 23], [21.5, 29], [29, 23], 'K').px('M', [12, 24], [13, 24], [13, 25], [30, 24], [31, 24], [30, 25]).px('K', [20, 21], [23, 21]);
    const cr = crown(part(), 17, 8, 10).rect(17, 11, 26, 12, 'Y').outline();
    cr.px('R', [21, 11], [22, 11], [18, 11], [25, 11]).px('O', [26, 10], [26, 12], [25, 12], [24, 12], [23, 12], [22, 12]).px('W', [17, 9], [18, 10]);
    return s.draw(fr).draw(g).draw(frog).draw(cr);
  }],

  ['great hall', () => {
    const s = scene(S, S, 'V');
    // a chequered floor running away from us
    s.where((x, y) => { if (y < 32) return false; const t = y - 25; return (Math.floor(((x - 21.5) / t) * 2 + 100) + Math.floor(44 / t)) % 2 === 0; }, 'W');
    s.where((x, y) => y >= 32 && s.get(x, y) === 'V', 'S').band(31, 31, 'K');
    s.band(0, 2, 'N').band(3, 3, 'K').band(0, 0, 'A');
    // stone columns either side
    const col = part().rect(0, 4, 2, 30, 'S').rect(0, 4, 3, 6, 'S').rect(0, 27, 3, 30, 'S').outline();
    col.rect(0, 7, 0, 26, 'W').rect(0, 4, 2, 4, 'W').rect(0, 27, 2, 27, 'W');
    col.mirror(21.5);
    // the great doors, under a window
    const inD = arch(7, 17, 3), inSur = arch(9, 17, 3);
    const sur = part().where((x, y) => y <= 29 && inSur(x, y), 'S').outline();
    sur.edge('S', 'W', 'tl', { against: 'K' });
    const fan = part().where((x, y) => y <= 16 && inD(x, y), 'C').outline();
    for (const a of [210, 240, 270, 300, 330]) fan.line(21.5, 17, 21.5 + Math.cos((a * Math.PI) / 180) * 12, 17 + Math.sin((a * Math.PI) / 180) * 12, 'K');
    fan.where((x, y) => fan.get(x, y) && !(y <= 17 && inSur(x, y)), '.').where((x, y) => fan.get(x, y) === 'C' && Math.hypot(x - 21.5, y - 17) < 4.5, 'W');
    const doors = part().rect(15, 18, 20, 29, 'N').rect(23, 18, 28, 29, 'N').outline();
    doors.rect(15, 18, 15, 29, 'A').rect(23, 18, 23, 29, 'A').rect(15, 20, 20, 20, 'Y').rect(23, 20, 28, 20, 'Y').rect(15, 27, 20, 27, 'Y').rect(23, 27, 28, 27, 'Y').px('Y', [19, 24], [24, 24], [20, 24], [23, 24]).px('K', [18, 22], [18, 23], [25, 22], [25, 23]);
    const step = part().rect(12, 30, 31, 31, 'W').outline();
    step.rect(12, 31, 31, 31, 'S');
    // long banners
    const ban = part().rect(3, 4, 14, 4, 'Y').rect(5, 5, 12, 24, 'R').rows(5, 25, ['RRRRRRRR', 'RRR..RRR', 'RR....RR', 'R......R']).outline();
    ban.rect(12, 6, 12, 25, 'U').rect(5, 5, 12, 5, 'U').px('U', [12, 26], [12, 27], [7, 26], [6, 27]);
    crown(ban, 6, 8, 6);
    ban.rows(6, 8, ['Y.YY.Y', 'YYYYYY', 'YYYYYY']).rows(7, 13, ['.YY.', 'YWWY', 'YWWY', '.YY.']).rect(5, 19, 11, 19, 'Y').rect(5, 21, 11, 21, 'Y').px('O', [11, 9], [11, 10], [10, 15], [10, 14]);
    ban.mirror(21.5);
    // the red carpet
    const hw = (y) => 6.5 + Math.floor((y - 30) / 2);
    const carpet = part().where((x, y) => y >= 30 && Math.abs(x - 21.5) <= hw(y), 'R').outline();
    carpet.where((x, y) => carpet.get(x, y) === 'R' && hw(y) - Math.abs(x - 21.5) === 1, 'Y').where((x, y) => carpet.get(x, y) === 'R' && hw(y) - (x - 21.5) === 2, 'U');
    return s.draw(col).draw(sur).draw(fan).draw(doors).draw(step).draw(ban).draw(carpet);
  }],

  ['fortress in the pass', () => {
    const s = scene(S, S, 'C');
    s.cloud(21, 8, 12, 'W').cloud(27, 12, 8, 'W');
    // two great mountains, with snow on top
    const mtn = (pts, ridge, snow) => {
      const l = part().poly(pts, 'P');
      l.where((x, y) => l.get(x, y) && x > ridge(y), 'V');
      const cap = part().poly(snow, 'W');
      stamp(l, cap, (x, y) => l.get(x, y) !== null);
      l.where((x, y) => l.get(x, y) === 'W' && x > ridge(y), 'S');
      return l.outline();
    };
    const left = mtn([[-1, 44], [-1, 12], [7, 1], [13, 12], [17, 22], [22, 35], [24, 44]], (y) => 7 - (y - 1) * 0.06, [[7, 0], [-1, 11], [2, 9], [4, 12], [6, 9], [9, 13], [11, 10], [13, 12]]);
    const right = mtn([[44, 44], [44, 9], [37, 3], [31, 13], [27, 22], [21, 35], [19, 44]], (y) => 37 + (y - 3) * 0.08, [[37, 2], [30, 14], [33, 12], [35, 15], [37, 12], [40, 15], [42, 12], [45, 13], [45, 8]]);
    left.px('V', [2, 18], [3, 19], [1, 25], [2, 26], [3, 31], [4, 32]).px('P', [9, 16], [10, 17], [8, 24], [9, 25], [7, 31], [8, 32]);
    right.px('V', [31, 20], [32, 21], [29, 26], [30, 27], [34, 28], [35, 29], [33, 34], [34, 35]);
    // the fortress
    const fort = part();
    fort.draw(bit((l) => { l.rect(11, 25, 21, 33, 'S'); merlons(l, 11, 21, 24, 2, 5, 2, 'S'); l.outline().shade('S', 'V', { against: 'K', sides: 'b' }).edge('S', 'W', 't', { against: 'K' }); }));
    fort.draw(bit((l) => l.rect(10, 20, 14, 33, 'S').poly([[8.5, 20], [15.5, 20], [12, 12]], 'R').rect(12, 8, 12, 11, 'K').outline().px('W', [10, 21], [10, 22], [10, 23], [10, 24], [10, 25], [10, 26], [10, 27], [10, 28], [10, 29], [10, 30], [10, 31], [10, 32], [10, 33]).px('K', [12, 24], [12, 25]).px('U', [13, 19], [14, 19], [13, 18], [13, 17], [12, 19])));
    fort.mirror(21.5);
    fort.draw(bit((l) => {
      l.rect(17, 17, 26, 33, 'S');
      merlons(l, 17, 25, 16, 2, 4, 3, 'S');
      l.outline().where((x, y) => l.get(x, y) === 'S' && x >= 25, 'V').edge('S', 'W', 't', { against: 'K' }).rect(17, 17, 17, 33, 'W');
      l.rect(19, 26, 24, 33, 'K').rect(20, 25, 23, 25, 'K').rect(20, 27, 23, 33, 'N').rect(21, 26, 22, 26, 'N').rect(20, 27, 20, 33, 'A').px('K', [21, 27], [21, 28], [21, 29], [21, 30], [21, 31], [21, 32], [21, 33]).px('Y', [22, 30]);
      l.rect(20, 19, 23, 23, 'R').px('Y', [21, 20], [22, 20], [21, 21], [22, 21]).px('K', [20, 24], [23, 24], [19, 20], [24, 20]).px('U', [23, 22], [23, 23], [22, 23]);
    }));
    const flags = part().rect(21, 7, 21, 12, 'K').poly([[22, 7], [27, 8.5], [22, 10]], 'R').poly([[13, 8], [16, 9], [13, 10]], 'Y').poly([[30, 8], [27, 9], [30, 10]], 'Y');
    // the green foot of the pass, with a road winding up to the gate
    const foot = part().ell(21.5, 46, 27, 12, 'G').outline();
    foot.px('D', [6, 41], [7, 40], [35, 42], [36, 41], [14, 38], [29, 39], [2, 43], [41, 43]);
    const road = part();
    for (const [a, b, c] of [[[21.5, 34], [26, 36], [22, 38]], [[22, 38], [16, 40], [22, 44]]]) road.curve(a, b, c, 'A', 2.6);
    stamp(foot, road, (x, y) => foot.get(x, y) === 'G');
    const pines = part();
    for (const [x, y] of [[3, 34], [9, 37], [38, 35], [32, 38]]) pines.rows(x, y, ['..D..', '.DDD.', '.DDD.', 'DDDDD', 'DDDDD', '..N..']);
    pines.outline();
    return s.draw(left).draw(right).draw(flags).draw(fort).draw(foot).draw(pines);
  }],

  ['castle gate', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 12, 11, 'W').cloud(40, 9, 10, 'W');
    s.band(38, 43, 'G');
    s.poly([[13, 38], [30, 38], [36, 43], [7, 43]], 'A');
    s.px('D', [2, 42], [3, 41], [40, 42], [41, 41], [5, 43], [38, 43], [1, 39], [42, 39]).px('N', [16, 41], [17, 41], [25, 40], [26, 40], [20, 42], [29, 42]);
    // the gatehouse
    const gh = part().rect(6, 5, 37, 38, 'S').rect(0, 23, 5, 38, 'S').rect(38, 23, 43, 38, 'S');
    merlons(gh, 6, 34, 4, 4, 7, 4, 'S');
    gh.rect(-1, 20, 1, 22, 'S').rect(42, 20, 44, 22, 'S').outline();
    gh.shade('S', 'V', { against: 'K' }).edge('S', 'W', 't', { against: 'K' }).rect(36, 7, 36, 37, 'V');
    for (const [x, y] of [[8, 9], [14, 7], [27, 8], [32, 10], [9, 15], [32, 16], [7, 20], [34, 21]]) gh.rect(x, y, x + 2, y, 'V');
    // the arch: a ring of stones round a dark doorway
    const cx = 21.5, cy = 23;
    const inRing = (r) => (x, y) => y <= 38 && (y >= cy ? Math.abs(x - cx) <= r : Math.hypot(x - cx, y - cy) <= r);
    const ring = part().where(inRing(11.5), 'W').outline();
    for (let a = 191.25; a < 360; a += 22.5) ring.line(cx + Math.cos((a * Math.PI) / 180) * 8, cy + Math.sin((a * Math.PI) / 180) * 8, cx + Math.cos((a * Math.PI) / 180) * 12, cy + Math.sin((a * Math.PI) / 180) * 12, 'S');
    for (const y of [26, 30, 34]) ring.rect(10, y, 13, y, 'S').rect(30, y, 33, y, 'S');
    const hole = part().where(inRing(7.6), 'V').outline();
    // the portcullis, half raised
    const bars = part();
    for (const x of [16, 21, 26]) bars.rect(x, 15, x, 33, 'A').rect(x + 1, 15, x + 1, 33, 'N').px('S', [x, 34], [x + 1, 34], [x, 35]).px('W', [x, 34]);
    for (const y of [18, 24, 30]) bars.rect(14, y, 29, y, 'A').rect(14, y + 1, 29, y + 1, 'N');
    for (const x of [16, 21, 26]) for (const y of [18, 24, 30]) bars.px('Y', [x, y], [x + 1, y]).px('O', [x, y + 1], [x + 1, y + 1]);
    stamp(hole, bars, (x, y) => hole.get(x, y) === 'V');
    // the royal badge over the gate
    const badge = crown(part(), 18, 7).outline();
    badge.px('R', [19, 9], [24, 9]).px('O', [25, 8], [25, 9], [22, 9], [23, 9]);
    s.draw(gh).draw(ring).draw(hole).draw(badge);
    // two frog guards, each with a tall spear
    const guard = (cx2, fy, dir) => {
      const sx = cx2 + dir * 6.5;
      const spear = part().rect(sx, 13, sx, fy + 1, 'N').rows(sx - 1, 7, ['.W.', 'WWS', 'WWS', 'WWS', '.S.', '.S.']).outline();
      return part().draw(spear).draw(soldier(cx2, fy, 'R', 'U', sx));
    };
    return s.draw(guard(5.5, 40, 1)).draw(guard(37.5, 40, -1));
  }],

  ['village and windmill', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 9, 12, 'W').cloud(39, 13, 11, 'W');
    s.rows(34, 4, ['K.K', '.K.']).rows(39, 7, ['K.K', '.K.']);
    // far hills, the mill's hill, and the village green
    s.ell(1, 30, 12, 9, 'D').ell(43, 31, 12, 9, 'D');
    s.ell(21.5, 42, 24, 15, 'G').band(37, 43, 'G');
    s.curve([21.5, 31], [27, 36], [20, 44], 'A', 3.4);
    // the windmill
    const mill = part().poly([[17, 31], [26, 31], [24, 13], [19, 13]], 'W');
    mill.where((x, y) => y <= 13 && ((x - 21.5) / 3.6) ** 2 + ((y - 13.5) / 5) ** 2 <= 1, 'R').outline();
    mill.where((x, y) => mill.get(x, y) === 'W' && x >= 23 + (y - 13) * 0.11, 'S').where((x, y) => mill.get(x, y) === 'R' && x >= 23, 'U');
    mill.rect(18, 14, 25, 14, 'K').rect(20, 26, 23, 31, 'K').rect(21, 27, 22, 31, 'N').rect(20, 18, 23, 22, 'K').rect(21, 19, 22, 21, 'B').px('C', [21, 19]);
    const sails = part();
    for (const [hx, hy, dx, dy, ox, oy] of [[22, 12, 1, -1, 1, 0], [22, 13, 1, 1, 0, 1], [21, 13, -1, 1, -1, 0], [21, 12, -1, -1, 0, -1]]) {
      const b = part();
      for (let t = 1; t <= 10; t++) {
        const x = hx + dx * t, y = hy + dy * t;
        b.px('N', [x, y]);
        if (t >= 3) b.px(t % 2 ? 'W' : 'A', [x + ox, y + oy], [x + ox * 2, y + oy * 2]);
      }
      sails.draw(b.outline());
    }
    sails.rect(21, 12, 22, 13, 'Y').px('K', [20, 12], [20, 13], [23, 12], [23, 13], [21, 11], [22, 11], [21, 14], [22, 14]);
    // two thatched cottages
    const cot = part();
    cot.draw(bit((l) => l.rect(11, 20, 13, 25, 'R').outline().px('U', [13, 21], [13, 22], [13, 23])));
    cot.draw(bit((l) => {
      l.rect(1, 32, 13, 40, 'W').outline();
      l.rect(1, 32, 1, 40, 'N').rect(13, 32, 13, 40, 'N').rect(1, 36, 4, 36, 'N').line(2, 40, 4, 37, 'N');
      l.rect(5, 34, 9, 40, 'K').rect(6, 35, 8, 40, 'N').px('Y', [8, 38]).px('A', [6, 35], [6, 36], [6, 37]);
      l.rect(10, 34, 12, 36, 'B').px('C', [10, 34]).px('R', [10, 37], [12, 37]).px('M', [11, 37]);
    }));
    cot.draw(bit((l) => {
      l.poly([[-1, 33], [2, 25], [5, 22], [10, 22], [13, 25], [16, 33]], 'Y').outline();
      l.shade('Y', 'O', { against: 'K', depth: 2, sides: 'b' });
      l.px('O', [4, 26], [4, 27], [7, 25], [7, 26], [10, 27], [10, 28], [2, 29], [12, 30]).px('W', [4, 23], [5, 23], [3, 25]).px('N', [5, 22], [7, 22], [9, 22]);
    }));
    const cot2 = cot.clone().flipX();
    cot2.rect(31, 34, 33, 36, 'R').px('M', [31, 34]);
    // smoke, a fence and flowers
    s.px('W', [12, 17], [13, 17], [12, 16], [13, 14], [14, 14], [14, 13], [31, 17], [30, 17], [30, 15], [29, 15]);
    s.draw(mill).draw(sails).draw(cot).draw(cot2);
    s.px('D', [16, 42], [17, 41], [27, 42], [28, 41], [1, 42], [42, 42]).px('R', [15, 40], [29, 40], [18, 43]).px('M', [16, 38], [28, 38], [26, 43]).px('W', [17, 39], [27, 39]);
    return s;
  }],

  ['royal garden pond', () => {
    const s = scene(S, S, 'C');
    s.cloud(11, 7, 11, 'W').cloud(34, 6, 9, 'W');
    // a clipped hedge with roses, and the lawn
    s.band(12, 19, 'D');
    for (let x = 1; x < S; x += 5) s.circ(x + 1, 12, 2.6, 'D');
    s.band(20, 43, 'G');
    s.px('R', [9, 14], [10, 14], [9, 15], [14, 17], [15, 17], [29, 15], [30, 15], [30, 16], [34, 13], [35, 13], [12, 12], [31, 18]).px('M', [10, 15], [15, 16], [29, 16], [35, 14]);
    s.px('D', [3, 23], [4, 22], [39, 23], [40, 22], [1, 42], [2, 41], [41, 42], [42, 41]);
    // two clipped trees in pots
    const tree = part().poly([[4.5, 3], [8.5, 19], [0.5, 19]], 'G').rect(4, 20, 5, 21, 'N').rect(2, 22, 7, 25, 'O').outline();
    tree.where((x, y) => tree.get(x, y) === 'G' && x >= 5 + (y - 3) * 0.12, 'D').rect(2, 22, 7, 22, 'Y').px('R', [7, 23], [7, 24], [7, 25], [6, 25]).px('Y', [3, 13], [4, 9]);
    tree.mirror(21.5);
    // the pond, with a stone rim
    const rim = part().ell(21.5, 34.5, 20, 9, 'S').outline();
    rim.edge('S', 'V', 'b', { against: 'K' }).edge('S', 'W', 't', { against: 'K' });
    const water = part().ell(21.5, 34.5, 17.5, 6.8, 'C').outline();
    water.edge('C', 'B', 't', { against: 'K', depth: 2 }).arc(21.5, 34.5, 14.5, 4.6, 25, 60, 'B').arc(21.5, 34.5, 14.5, 4.6, 120, 150, 'B');
    water.ell(21.5, 36.5, 8.5, 1.4, 'W').px('B', [12, 36], [13, 37], [30, 37], [31, 36]);
    // the fountain: two stone bowls, and a golden frog on top
    const frog = part().ell(21.5, 11.5, 3.8, 2.8, 'Y').ell(21.5, 8, 4, 2.6, 'Y').circ(19.3, 5.2, 1.7, 'Y').circ(23.7, 5.2, 1.7, 'Y').outline();
    frog.shade('Y', 'O', { against: 'K' }).px('K', [19, 5], [24, 5], [19, 8], [20, 9], [21, 9], [22, 9], [23, 9], [24, 8]).px('W', [18, 7], [20, 4]);
    const f = part();
    f.rect(19, 29, 24, 35, 'S').ell(21.5, 35.5, 4.5, 1.5, 'S');
    f.where((x, y) => y >= 25 && y <= 30 && ((x - 21.5) / 10.5) ** 2 + ((y - 25) / 5.5) ** 2 <= 1, 'S').ell(21.5, 25, 10.5, 1.6, 'S');
    f.rect(20, 16, 23, 24, 'S').circ(21.5, 20.5, 2.6, 'S');
    f.where((x, y) => y >= 14 && y <= 17 && ((x - 21.5) / 6.5) ** 2 + ((y - 14) / 3.6) ** 2 <= 1, 'S').ell(21.5, 14, 6.5, 1.3, 'S');
    f.outline();
    f.shade('S', 'V', { against: 'K' }).rect(23, 17, 23, 23, 'V').rect(24, 30, 24, 34, 'V');
    f.rect(13, 25, 30, 25, 'C').rect(17, 14, 26, 14, 'C').px('W', [13, 24], [14, 24], [15, 24], [12, 26], [12, 27], [16, 13], [17, 13], [16, 15], [20, 18], [20, 19], [20, 30], [20, 31], [20, 32]);
    s.draw(tree).draw(rim).draw(water).draw(frog).draw(f);
    // water spilling from the top bowl, and splashing into the pond
    for (const d of [-1, 1]) {
      s.curve([21.5 + d * 6, 14], [21.5 + d * 9, 15], [21.5 + d * 8.5, 23], 'W');
      s.px('W', [21.5 + d * 3.5, 15], [21.5 + d * 3.5, 17], [21.5 + d * 4.5, 26], [21.5 + d * 4.5, 28], [21.5 + d * 11.5, 27], [21.5 + d * 11.5, 29], [21.5 + d * 11.5, 31], [21.5 + d * 12.5, 34], [21.5 + d * 10.5, 34]);
      s.px('C', [21.5 + d * 3.5, 16], [21.5 + d * 4.5, 27], [21.5 + d * 11.5, 28], [21.5 + d * 11.5, 30]).px('B', [21.5 + d * 13.5, 35], [21.5 + d * 9.5, 35]);
    }
    // lily pads and a goldfish
    const pads = part();
    for (const [x, y, rx] of [[7.5, 35, 3], [35, 37.5, 3.4], [14.5, 39, 3], [29.5, 39.5, 2.6]]) pads.ell(x, y, rx, 1.5, 'G');
    pads.outline();
    pads.shade('G', 'D', { against: 'K' }).px('C', [9, 35], [10, 35], [37, 37], [38, 37]).px('K', [8, 35], [36, 37]);
    pads.rows(13, 37, ['.M.', 'MWM']).rows(34, 35, ['.M.', 'MYM']).px('M', [6, 34]);
    s.draw(pads);
    s.rows(21, 38, ['.OO.O', 'OOOOO', '.OO.O']).px('K', [22, 39]).px('Y', [23, 39]);
    return s;
  }],

  ['royal balcony', () => {
    const s = scene(S, S, 'C');
    s.cloud(2, 7, 8, 'W').cloud(42, 10, 8, 'W');
    // the tower wall and its doorway
    const wall = part().rect(6, -1, 37, 44, 'S').outline();
    wall.rect(6, 0, 6, 43, 'W').rect(36, 0, 37, 43, 'V');
    for (const [x, y] of [[8, 3], [32, 5], [9, 9], [33, 11], [31, 39], [9, 40], [8, 12], [33, 2]]) wall.rect(x, y, x + 2, y, 'V');
    const inA = arch(8.5, 13, 2), inSur = arch(10.5, 13, 2);
    const sur = part().where((x, y) => y <= 26 && inSur(x, y), 'W').outline();
    for (const y of [15, 19, 23]) sur.rect(11, y, 12, y, 'S').rect(31, y, 32, y, 'S');
    const door = part().where((x, y) => y <= 26 && inA(x, y), 'V').outline();
    crown(door, 18, 7).px('R', [19, 9], [24, 9]).px('O', [25, 8], [25, 9], [22, 9], [23, 9]);
    // two heralds blowing long trumpets, a banner hanging from each
    const herald = () => {
      const flag = part().poly([[2, 16], [6, 20], [6, 27], [4, 25.5], [2, 27]], 'R').outline();
      flag.rect(4, 21, 4, 22, 'Y').px('Y', [3, 22], [5, 22]).rect(6, 21, 6, 26, 'U');
      const tr = part().line(10, 22, 3, 15, 'Y').line(9, 22, 2, 15, 'Y').circ(2.3, 13, 2.4, 'Y').outline();
      tr.line(9, 22, 4, 17, 'O').px('O', [3, 15], [4, 14], [4, 13]).px('W', [1, 12], [2, 11]).px('K', [2, 13], [3, 13], [2, 14]);
      const body = part().rrect(10, 25, 17, 30, 1, 'R').rect(8, 22, 10, 24, 'G').outline();
      body.rect(13, 25, 14, 30, 'Y').px('U', [17, 26], [17, 27], [17, 28]);
      const hd = part().ell(13.5, 20.5, 5.5, 4, 'G').circ(10.5, 16, 2.2, 'G').circ(16.5, 16, 2.2, 'G').outline();
      hd.shade('G', 'D', { against: 'K' }).rect(10, 15, 11, 16, 'K').rect(16, 15, 17, 16, 'K').px('W', [10, 15], [16, 15]).px('M', [16, 21], [17, 21], [17, 22]).px('K', [11, 22], [12, 23], [13, 23]);
      return part().draw(flag).draw(body).draw(hd).draw(tr);
    };
    const hl = herald(), hr = herald().flipX();
    // the balcony, with the royal banner over the rail
    const bal = part().rect(1, 27, 42, 33, 'V').rect(0, 34, 43, 36, 'S').poly([[9, 37], [14, 37], [9, 42]], 'S').poly([[34, 37], [29, 37], [34, 42]], 'S').outline();
    bal.rect(1, 27, 42, 28, 'W').rect(0, 34, 43, 34, 'W').rect(0, 36, 43, 36, 'V');
    for (let x = 2; x <= 40; x += 4) bal.rect(x, 29, x + 1, 33, 'W').px('S', [x + 1, 29], [x + 1, 30], [x + 1, 31], [x + 1, 32], [x + 1, 33]);
    const ban = part().rect(15, 27, 28, 38, 'R').poly([[15, 39], [28, 39], [21.5, 43]], 'R').outline();
    ban.rect(15, 27, 28, 28, 'Y').where((x, y) => ban.get(x, y) === 'R' && x >= 27, 'U');
    crown(ban, 18, 30);
    ban.px('R', [19, 32], [24, 32]).ell(21.5, 37, 3.6, 2.2, 'G').px('G', [19, 34], [20, 34], [23, 34], [24, 34]).px('K', [19, 35], [24, 35], [20, 37], [21, 38], [22, 38], [23, 37]);
    return s.draw(wall).draw(sur).draw(door).draw(hl).draw(hr).draw(bal).draw(ban);
  }],

  ['rabbit camp', () => {
    const s = scene(S, S, 'P');
    s.band(15, 43, 'M');
    s.rect(0, 14, 12, 14, 'M').rect(27, 13, 43, 13, 'M').rect(8, 16, 22, 16, 'P').rect(30, 15, 40, 15, 'P');
    s.circ(38, 5, 3.6, 'W').px('S', [37, 4], [39, 6], [37, 7], [40, 4], [36, 6]);
    s.px('W', [3, 3], [24, 2], [1, 11], [42, 12]).twinkle(20, 5, 'Y').px('Y', [8, 8], [30, 6], [4, 7]);
    // the far hill
    const hill = part().ell(21.5, 52, 36, 33, 'D').outline();
    hill.arc(21.5, 52, 34.5, 31.5, 222, 262, 'G');
    const path = part().curve([21.5, 33], [27, 37], [21, 44], 'A', 3);
    stamp(hill, path, (x, y) => hill.get(x, y) === 'D');
    hill.px('G', [5, 31], [6, 30], [36, 31], [37, 30], [10, 36], [33, 37]);
    // rows of carrots growing by the path
    for (const [x, y] of [[3, 38], [9, 40], [14, 38], [31, 39], [36, 41], [40, 38]]) hill.rows(x, y, ['G.G', '.G.', '.O.']);
    // striped tents
    const tent = (ax, ay, hw, by, k) => bit((l) => {
      l.poly([[ax - hw, by], [ax, ay], [ax + hw, by]], 'W');
      l.where((x, y) => l.get(x, y) && Math.floor(((x - ax) / Math.max(1, y - ay)) * k + 50.5) % 2 === 0, 'O');
      l.poly([[ax - 2.4, by], [ax, by - 6], [ax + 2.4, by]], 'V').rect(ax, ay - 4, ax, ay - 1, 'K').poly([[ax + 1, ay - 4], [ax + 4, ay - 3], [ax + 1, ay - 2]], 'O');
      l.outline();
    });
    // banners with the rabbits' badge: a carrot
    const banner = (x, dir) => bit((l) => {
      const fx = dir > 0 ? x + 1 : x - 7;
      l.rect(x, 2, x, 24, 'N').rect(fx, 3, fx + 6, 12, 'W').px('W', [fx, 13], [fx + 1, 13], [fx + 5, 13], [fx + 6, 13], [fx, 14], [fx + 6, 14]);
      l.outline();
      l.rows(fx + 1, 4, ['G.G.G', '.GGG.', '.OOO.', '.OOO.', '.OOO.', '..OO.', '..O..', '..O..']).px('Y', [x, 1]).px('R', [fx + 3, 7], [fx + 3, 8], [fx + 3, 9]);
    });
    // two rabbits keeping watch by the fire
    const rabbit = (x, y, ear) => bit((l) => {
      l.rows(x, y, [ear ? '.W..WW.' : '.W...W.', '.W...W.', '.W...W.', '.WWWWW.', 'WWWWWWW', 'WWWWWWW', '.WWWWW.', '.WWWWW.', 'WWWWWWW', 'WWWWWWW', '.WW.WW.']);
      l.outline();
      l.px('K', [x + 1, y + 4], [x + 5, y + 4]).px('M', [x + 3, y + 5], [x + 1, y + 1], [x + 5, y + 1], [x + 1, y + 2], [x + 5, y + 2]).px('S', [x + 5, y + 8], [x + 6, y + 9], [x + 5, y + 9]);
    });
    const fire = part().rows(19, 28, ['..R..', '.RO.R', '.OOR.', 'ROYO.', 'OYYOR', '.OYO.']).rect(18, 34, 24, 34, 'N').outline();
    s.draw(hill).draw(tent(6, 17, 5.5, 26, 2.6)).draw(tent(37, 17, 5.5, 26, 2.6)).draw(banner(10, 1)).draw(banner(33, -1)).draw(tent(21.5, 10, 7.5, 23, 3.4));
    return s.draw(rabbit(11, 25, false)).draw(rabbit(27, 26, true)).draw(fire);
  }],

  ['royal galleon', () => {
    const s = scene(S, S, 'M');
    s.cloud(8, 7, 13, 'W').cloud(38, 10, 11, 'W');
    // the harbour town on the far shore
    s.ell(4, 31, 9, 4, 'D').rows(1, 24, ['.R..R.', 'RRRRRR', 'WWWWWW', 'WKWWKW']);
    s.band(31, 43, 'B');
    for (const [x, y, c] of [[2, 33, 'C'], [10, 35, 'V'], [30, 36, 'C'], [38, 33, 'V'], [20, 37, 'V'], [4, 37, 'C'], [36, 37, 'C'], [14, 33, 'C'], [26, 34, 'V']]) s.rect(x, y, x + 3, y, c);
    // rigging, masts and flags
    const rig = part().line(19, 3, 3, 20, 'S').line(19, 3, 32, 6, 'S').line(32, 6, 43, 15, 'S');
    const masts = part().rect(19, 2, 19, 24, 'N').rect(32, 5, 32, 21, 'N').rect(8, 8, 8, 19, 'N').line(37, 21, 43, 15, 'N').outline();
    const flags = part().poly([[20, 0], [27, 1.5], [20, 3]], 'R').poly([[33, 3], [38, 4.5], [33, 6]], 'Y').poly([[9, 6], [13, 7.5], [9, 9]], 'Y').outline();
    // the hull
    const hull = part().poly([[3, 20], [12, 20], [12, 25], [29, 25], [29, 22], [36, 22], [41, 19], [42, 20], [36, 32], [8, 32], [4, 26]], 'N').outline();
    hull.where((x, y) => hull.get(x, y) === 'N' && (y === 26 || y === 27), 'R').where((x, y) => hull.get(x, y) === 'N' && hull.get(x, y - 1) === 'K', 'Y');
    hull.where((x, y) => hull.get(x, y) === 'R' && x >= 34, 'U').where((x, y) => hull.get(x, y) === 'N' && y === 28, 'A');
    for (const x of [9, 14, 19, 24, 29]) hull.rect(x, 29, x + 1, 30, 'K').px('Y', [x, 28], [x + 1, 28]);
    hull.rect(5, 22, 6, 23, 'Y').rect(9, 22, 10, 23, 'Y').px('O', [6, 23], [10, 23]).px('A', [31, 24], [32, 24], [33, 24], [14, 30], [15, 30], [16, 30]);
    // sails
    const sail = (pts, fn) => { const l = part().poly(pts, 'W').outline(); l.shade('W', 'S', { against: 'K' }); if (fn) fn(l); return l; };
    const main = sail([[13, 13], [25, 13], [27, 22], [11, 22]], (l) => { crown(l, 15, 15); l.rect(15, 18, 22, 18, 'Y').px('R', [16, 18], [21, 18]).px('O', [22, 16], [22, 17], [22, 18]); });
    const top = sail([[14, 5], [24, 5], [25, 11], [13, 11]], (l) => l.rect(14, 7, 24, 8, 'R').px('U', [24, 8], [23, 8]));
    const fore = sail([[29, 12], [35, 12], [37, 19], [28, 19]], (l) => l.rect(29, 15, 36, 15, 'R'));
    const foretop = sail([[29, 7], [35, 7], [35, 10], [29, 10]]);
    const miz = sail([[3, 18], [9, 9], [11, 9], [11, 18]]);
    s.draw(rig).draw(masts).draw(flags).draw(miz).draw(foretop).draw(fore).draw(top).draw(main).draw(hull);
    s.px('W', [5, 31], [6, 31], [7, 32], [12, 32], [13, 32], [22, 32], [23, 32], [31, 32], [32, 32], [37, 31], [38, 31], [39, 30]).px('C', [9, 33], [10, 33], [26, 33], [27, 33], [35, 33], [17, 33]);
    // the quay, with a bollard, a rope and a crate
    const quay = part().rect(0, 40, 43, 43, 'S').outline();
    quay.rect(0, 40, 43, 40, 'W').rect(0, 43, 43, 43, 'V');
    for (const x of [6, 17, 28, 39]) quay.rect(x, 41, x, 42, 'V');
    const bol = part().rect(37, 36, 39, 39, 'K').rect(36, 35, 40, 35, 'K').px('S', [37, 36], [37, 37]);
    const crate = part().rect(1, 34, 6, 39, 'A').outline();
    crate.rect(1, 34, 6, 34, 'N').rect(1, 39, 6, 39, 'N').line(1, 34, 6, 39, 'N').px('O', [6, 35], [6, 36], [6, 37], [6, 38]);
    s.curve([37, 36], [35, 35], [36, 31], 'K');
    return s.draw(quay).draw(bol).draw(crate);
  }],

  ['tournament ground', () => {
    const s = scene(S, S, 'C');
    s.cloud(10, 7, 10, 'W').cloud(34, 6, 9, 'W');
    s.band(33, 43, 'G').band(36, 39, 'A');
    s.px('N', [6, 37], [7, 37], [15, 38], [16, 38], [24, 37], [25, 37], [33, 38], [34, 38], [40, 37]).px('D', [3, 34], [4, 34], [20, 34], [38, 34], [10, 35], [30, 35]);
    for (let x = 1; x < S; x += 7) s.rect(x, 40, x, 43, 'N');
    s.band(41, 41, 'W');
    // tall flag poles
    const poles = part().rect(2, 3, 2, 33, 'N').rect(41, 3, 41, 33, 'N').poly([[3, 3], [10, 5], [3, 7]], 'R').poly([[40, 3], [33, 5], [40, 7]], 'B').outline();
    poles.px('Y', [2, 2], [41, 2]);
    // the stand: two rows of frogs, and the royal box in the middle
    const st = part().rect(6, 17, 37, 32, 'V').outline();
    st.rect(6, 22, 37, 22, 'N').rect(6, 27, 37, 27, 'N').rect(6, 28, 37, 32, 'B').rect(6, 28, 37, 28, 'Y');
    for (let x = 8; x <= 36; x += 4) st.px('Y', [x, 30], [x, 31]);
    const folk = (x, y, c) => st.rows(x, y, ['G.G', 'GGG', c + c + c, c + c + c]);
    folk(8, 18, 'M'); folk(12, 18, 'Y'); folk(29, 18, 'W'); folk(33, 18, 'P');
    folk(7, 23, 'P'); folk(11, 23, 'W'); folk(30, 23, 'Y'); folk(34, 23, 'M');
    st.rect(17, 17, 26, 21, 'R').rect(16, 17, 16, 27, 'N').rect(27, 17, 27, 27, 'N');
    crown(st, 18, 18);
    folk(18, 23, 'R'); folk(23, 23, 'M');
    st.px('Y', [18, 22], [20, 22], [23, 22], [25, 22]);
    st.rect(17, 28, 26, 32, 'R').rect(17, 28, 26, 28, 'Y').rect(21, 30, 22, 31, 'Y');
    for (const [x, a, b] of [[9, 'W', 'R'], [31, 'Y', 'W']]) st.rect(x - 1, 28, x + 4, 32, 'K').rows(x, 29, [a + a + b + b, a + a + b + b, a + a + b + b, '.' + a + b + '.']);
    // a striped awning, with a pointed canopy over the royal box
    const roof = part().poly([[4, 15], [39, 15], [36, 9], [7, 9]], 'W');
    roof.where((x, y) => roof.get(x, y) && Math.floor((x - 4) / 3) % 2 === 0, 'R');
    for (let x = 4; x <= 39; x += 3) { const c = Math.floor((x - 4) / 3) % 2 === 0 ? 'R' : 'W'; roof.rect(x, 16, x + 2, 16, c).px(c, [x + 1, 17]); }
    roof.outline();
    const canopy = part().poly([[13, 10], [30, 10], [21.5, 2]], 'R').circ(21.5, 1.5, 1.2, 'Y').outline();
    canopy.rect(13, 10, 30, 10, 'Y').where((x, y) => canopy.get(x, y) === 'R' && x >= 23, 'U').line(21, 3, 14, 9, 'Y');
    return s.draw(poles).draw(st).draw(roof).draw(canopy);
  }],

  ['victory parade', () => {
    const s = scene(S, S, 'C');
    s.cloud(21, 8, 10, 'W');
    // a house either side of the street
    const house = (x0, x1) => {
      const l = part().rect(x0, 12, x1, 30, 'W').outline();
      l.rect(x0, 12, x1, 13, 'S');
      const mid = Math.round((x0 + x1) / 2);
      l.rect(mid - 3, 15, mid + 2, 20, 'K').rect(mid - 2, 16, mid - 1, 19, 'B').rect(mid, 16, mid + 1, 19, 'B').px('C', [mid - 2, 16], [mid, 16]).rect(mid - 3, 21, mid + 2, 21, 'N');
      const r = part().poly([[x0 - 2, 12], [(x0 + x1) / 2, 1], [x1 + 2, 12]], 'R').outline();
      r.where((x, y) => r.get(x, y) === 'R' && x > (x0 + x1) / 2 + 1, 'U');
      return l.draw(r);
    };
    s.draw(house(-1, 12)).draw(house(31, 44));
    // the cobbled street
    s.band(31, 43, 'S').band(31, 31, 'K');
    for (const [x, y] of [[3, 34], [14, 33], [27, 34], [38, 33], [9, 37], [32, 38], [14, 41], [28, 42], [2, 42], [40, 41]]) s.rect(x, y, x + 1, y, 'V');
    // bunting across the street
    const bunt = part();
    for (let i = 0; i <= 6; i++) {
      const x = 9 + i * 4, y = Math.round(13 + 5 * (1 - ((x + 1 - 21.5) / 13) ** 2));
      bunt.rows(x, y, ['ccc', '.c.'].map((r) => r.replaceAll('c', 'RYBM'[i % 4])));
    }
    bunt.outline();
    // the parade: two banner bearers and a drummer
    const pole = (x, c, fn) => bit((l) => { const fx = x < 21 ? x + 1 : x - 9; l.rect(x, 2, x, 42, 'N').rect(fx, 3, fx + 8, 11, c).rows(fx, 12, [c.repeat(9), c.repeat(3) + '...' + c.repeat(3), c + c + '.....' + c + c]).outline(); fn(l, fx); });
    const p1 = pole(1, 'R', (l, fx) => { crown(l, fx, 5); l.px('U', [fx + 8, 4], [fx + 8, 5], [fx + 8, 6], [fx + 8, 7], [fx + 8, 8], [fx + 8, 9], [fx + 8, 10], [fx + 8, 11], [fx + 8, 12], [fx + 8, 13]).rect(fx, 9, fx + 7, 9, 'Y'); });
    const p2 = pole(42, 'B', (l, fx) => { l.star(fx + 4, 7, 3.4, 'Y').px('V', [fx + 8, 4], [fx + 8, 5], [fx + 8, 6], [fx + 8, 7], [fx + 8, 8], [fx + 8, 9], [fx + 8, 10], [fx + 8, 11], [fx + 8, 12], [fx + 8, 13]); });
    const f1 = soldier(7.5, 41, 'R', 'U', 1), f3 = soldier(35.5, 41, 'R', 'U', 42), f2 = soldier(21.5, 41, 'B', 'V');
    const drum = part().rect(17, 34, 26, 39, 'R').ell(21.5, 34, 5, 1.7, 'W').outline();
    drum.rect(17, 36, 26, 36, 'Y').rect(17, 39, 26, 39, 'Y').px('Y', [18, 37], [19, 38], [21, 37], [22, 38], [24, 37], [25, 38]).px('U', [26, 37], [26, 38]).px('S', [24, 34], [25, 34], [23, 35]);
    const sticks = part().line(16, 33, 13, 28, 'N').line(27, 33, 30, 28, 'N').outline();
    sticks.px('W', [13, 28], [30, 28]);
    const fg = part().draw(p1).draw(p2).draw(f1).draw(f3).draw(f2).draw(drum).draw(sticks);
    s.draw(bunt);
    // confetti in the air, and a little on the ground
    'RYMBG'.split('').forEach((c, i) => s.sprinkle(c, 7, 5 + i * 3, { only: 'C', avoid: fg, clear: 1 }));
    'RYM'.split('').forEach((c, i) => s.sprinkle(c, 3, 40 + i * 5, { only: 'S', avoid: fg, clear: 1 }));
    return s.draw(fg);
  }],

  ['three royal frogs', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 3, y0: 2, y1: 37 });
    s.band(40, 43, 'S').band(40, 40, 'W');
    for (const x of [5, 16, 27, 38]) s.rect(x, 41, x, 43, 'V');
    s.twinkle(34, 4, 'Y').twinkle(2, 4, 'Y').twinkle(38, 15, 'Y');
    // ----- the king: a gold crown, a red robe trimmed with white fur, and a sceptre -----
    const kfeet = part().ell(7, 40.3, 2.6, 1.3, 'G').ell(14, 40.3, 2.6, 1.3, 'G').outline();
    const robe = part().poly([[4, 24], [17, 24], [20, 39], [1, 39]], 'R').outline();
    robe.where((x, y) => robe.get(x, y) === 'R' && x >= 16 + (y - 24) * 0.2, 'U');
    robe.where((x, y) => robe.get(x, y) && robe.get(x, y) !== 'K' && (y >= 37 || (x >= 9 && x <= 12 && y >= 27)), 'W');
    robe.px('K', [3, 38], [7, 38], [15, 38], [18, 38], [5, 37], [17, 37], [10, 30], [11, 33], [10, 36], [11, 38]).px('S', [19, 37], [19, 38], [19, 39], [12, 28], [12, 29], [12, 31], [12, 32], [12, 34], [12, 35]);
    const khands = part().circ(3, 31.5, 1.7, 'G').circ(18.5, 31.5, 1.7, 'G').outline();
    const collar = part().ell(10.5, 25.5, 7.5, 2.4, 'W').outline();
    collar.px('K', [5, 26], [8, 27], [13, 27], [16, 26]).rect(10, 26, 11, 27, 'Y').px('O', [11, 27]);
    const khead = part().ell(10.5, 18, 7.5, 6, 'G').circ(6.5, 12.5, 3, 'G').circ(14.5, 12.5, 3, 'G').outline();
    khead.shade('G', 'D', { against: 'K' });
    khead.rect(6, 11, 7, 13, 'K').rect(14, 11, 15, 13, 'K').px('W', [6, 11], [14, 11]);
    khead.curve([5, 19], [10.5, 24.5], [16, 19], 'K').px('K', [9, 17], [12, 17]).px('M', [3, 19], [4, 20], [17, 20], [18, 19]);
    const kcrown = crown(part(), 6, 3, 10).rect(6, 6, 15, 8, 'Y').outline();
    kcrown.px('R', [10, 7], [11, 7]).px('W', [7, 7], [14, 7], [6, 4]).px('O', [15, 5], [15, 6], [15, 7], [15, 8], [14, 8], [13, 8], [12, 8]);
    const sceptre = part().rect(2, 16, 2, 38, 'Y').circ(2, 13, 1.7, 'Y').px('R', [2, 10]).outline();
    sceptre.px('O', [3, 14], [2, 14]).px('W', [1, 12]).px('G', [2, 30], [2, 31], [2, 32]).px('R', [2, 13]);
    const king = part().draw(kfeet).draw(robe).draw(khands).draw(collar).draw(khead).draw(kcrown).draw(sceptre);
    // ----- the musketeer: a pink coat, a wide pink hat with a big feather, and a thin sword -----
    const boots = part().rect(21, 38, 24, 40, 'N').rect(27, 38, 30, 40, 'N').outline();
    const coat = part().poly([[21, 29], [30, 29], [32, 38], [19, 38]], 'M').rect(18, 30, 20, 33, 'M').outline();
    coat.shade('M', 'U', { against: 'K' }).rect(25, 32, 25, 38, 'K').px('Y', [27, 33], [27, 36]).rect(20, 34, 31, 34, 'N').rect(24, 34, 26, 34, 'Y');
    coat.rows(23, 29, ['WWWWWW', '.WWWW.', '..WW..']).px('S', [27, 30], [26, 31]).px('G', [18, 34], [19, 34]);
    const hat = part().ell(25.5, 16.8, 7.5, 2.2, 'M');
    hat.where((x, y) => y <= 16 && ((x - 25.5) / 5.2) ** 2 + ((y - 16.5) / 5.6) ** 2 <= 1, 'M').outline();
    hat.rect(21, 14, 30, 15, 'Y').px('O', [30, 14], [30, 15], [29, 15]).edge('M', 'U', 'br', { against: 'K' }).px('W', [27, 12], [28, 12]);
    const feather = part();
    for (let i = 0; i <= 40; i++) { const u = i / 40, v = 1 - u; feather.dab(v * v * 21.5 + 2 * v * u * 17.5 + u * u * 27.5, v * v * 13 + u * u * 6, 'W', 2 + 2.2 * Math.sin(Math.PI * Math.min(1, u * 1.2))); }
    feather.outline();
    feather.edge('W', 'M', 'br', { against: 'K' }).curve([21.5, 12], [18.5, 1.5], [26, 5.5], 'S');
    const mhead = part().ell(25.5, 24.5, 5.5, 4.2, 'G').circ(22.5, 20.2, 2.3, 'G').circ(28.5, 20.2, 2.3, 'G').outline();
    mhead.shade('G', 'D', { against: 'K' }).rect(22, 19, 23, 20, 'K').rect(28, 19, 29, 20, 'K').px('W', [22, 19], [28, 19]);
    mhead.rect(23, 26, 28, 26, 'K').px('K', [22, 25], [29, 25]).px('M', [21, 24], [30, 24]);
    const arm = part().line(31, 30, 33, 26, 'M', 2.4).circ(33.5, 23.5, 1.6, 'G').outline();
    const rapier = part().line(34, 22, 41, 8, 'W').rect(32, 21, 36, 21, 'Y').outline();
    rapier.px('O', [36, 21]);
    const musk = part().draw(boots).draw(coat).draw(hat).draw(feather).draw(mhead).draw(rapier).draw(arm);
    // ----- the knight: tiny, in a green cloak, with a little sword held high -----
    const nfeet = part().ell(35.5, 40.3, 1.8, 1, 'G').ell(39.5, 40.3, 1.8, 1, 'G').outline();
    const cloak = part().poly([[34, 35], [41, 35], [43, 39], [32, 39]], 'D').outline();
    cloak.rect(36, 36, 39, 39, 'S').px('W', [36, 36], [36, 37]).px('V', [39, 37], [39, 38], [39, 39]).rect(37, 35, 38, 35, 'Y');
    const nsword = part().rect(42, 19, 42, 26, 'W').rect(41, 27, 43, 27, 'Y').rect(42, 28, 42, 30, 'G').rect(41, 31, 42, 35, 'D').outline();
    const nhead = part().ell(37.5, 32, 4, 3.2, 'G').circ(35.5, 28.8, 1.8, 'G').circ(39.5, 28.8, 1.8, 'G').outline();
    nhead.shade('G', 'D', { against: 'K' }).rect(35, 28, 36, 29, 'K').rect(39, 28, 40, 29, 'K').px('W', [35, 28], [39, 28]);
    nhead.rect(36, 33, 39, 33, 'K').px('K', [35, 32], [40, 32]);
    const knight = part().draw(nfeet).draw(cloak).draw(nsword).draw(nhead);
    return s.draw(king).draw(musk).draw(knight);
  }],
];
