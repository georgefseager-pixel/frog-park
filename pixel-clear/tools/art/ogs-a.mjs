// The OGs, first half: perfect pairs. 32 x 32.
// Warm and nostalgic, like a favourite old picture book: two of everything.
import { scene, layer } from './draw.mjs';

const S = 32;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// ----- little helpers shared by the pictures -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy;
    return ((dx * co + dy * si) / rx) ** 2 + ((dy * co - dx * si) / ry) ** 2 <= 1;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A soft crescent of shadow on the bottom right of a round thing: recolours the
// `base` cells that fall outside an ellipse nudged `off` pixels up and left.
const crescent = (l, base, to, cx, cy, rx, ry, off = 2) =>
  l.swap(base, to, (x, y) => ((x - cx + off) / rx) ** 2 + ((y - cy + off) / ry) ** 2 > 1);

export const pictures = [
  ['salt and pepper', () => {
    const s = scene(S, S, 'G');
    s.dots('D', 6, 6, { x0: 2, y0: 2, y1: 22 });
    s.band(24, 31, 'A').band(24, 24, 'N');
    s.ell(10, 27.6, 7, 1.2, 'N').ell(25, 27.6, 7, 1.2, 'N');
    // one shaker, drawn for the salt; the pepper is the same pot moved across
    const pot = (body) => {
      const l = part().rrect(3, 12, 13, 22, 4, body).rrect(3, 17, 13, 26, 2, body);
      return l.rect(5, 9, 11, 11, 'S').rect(6, 8, 10, 8, 'S').rect(7, 7, 9, 7, 'S').outline();
    };
    const cap = (l, dx) => l.rect(5 + dx, 11, 11 + dx, 11, 'V').rect(11 + dx, 9, 11 + dx, 10, 'V').px('K', [6 + dx, 9], [8 + dx, 9], [10 + dx, 9]).px('W', [6 + dx, 8], [7 + dx, 7]);
    const salt = cap(pot('W'), 0);
    salt.edge('W', 'S', 'r', { depth: 2, against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    salt.rect(6, 16, 6, 17, 'K').rect(10, 16, 10, 17, 'K').px('K', [7, 19], [8, 20], [9, 19]).px('M', [4, 19], [5, 19], [11, 19], [12, 19]);
    const pepper = cap(pot('K').shift(15, 0), 15);
    pepper.rect(19, 15, 19, 23, 'V').px('V', [20, 14], [20, 24]).px('S', [20, 15], [20, 16]);
    pepper.rect(21, 16, 21, 17, 'W').rect(25, 16, 25, 17, 'W').px('W', [22, 19], [23, 20], [24, 19]).px('M', [19, 19], [20, 19], [26, 19], [27, 19]);
    return s.draw(salt).draw(pepper);
  }],

  ['knife and fork', () => {
    const s = scene(S, S, 'W');
    const on = (v) => (v + 2) % 8 < 4;
    s.where((x, y) => on(x) || on(y), 'M').where((x, y) => on(x) && on(y), 'R');
    const plate = part().circ(15.5, 15.5, 8.5, 'W').outline();
    crescent(plate, 'W', 'S', 15.5, 15.5, 8.2, 8.2, 1.2);
    for (let a = 15; a < 360; a += 30) plate.px('B', [Math.round(15.5 + 6.3 * Math.cos(rad(a))), Math.round(15.5 + 6.3 * Math.sin(rad(a)))]);
    plate.arc(15.5, 15.5, 4.2, 4.2, -40, 130, 'S');
    const fork = part();
    for (const x of [2, 4, 6]) fork.rect(x, 4, x, 11, 'S');
    fork.rect(2, 11, 6, 14, 'S').rect(3, 15, 5, 16, 'S').px('S', [4, 17]).rrect(3, 18, 5, 28, 1, 'B').outline();
    fork.px('W', [2, 4], [2, 5], [2, 12], [3, 12]).edge('B', 'V', 'r', { against: 'K' }).px('W', [4, 20], [4, 26]);
    const knife = part().rect(25, 6, 28, 16, 'S').rect(26, 5, 28, 5, 'S').rect(27, 4, 28, 4, 'S').px('S', [28, 3]);
    knife.rect(26, 17, 28, 17, 'S').rrect(25, 18, 28, 28, 1, 'B').outline();
    knife.rect(25, 7, 25, 16, 'W').px('W', [26, 5], [26, 6]).edge('B', 'V', 'r', { against: 'K' }).px('W', [26, 20], [26, 26]);
    return s.draw(plate).draw(fork).draw(knife);
  }],

  ['striped socks', () => {
    const s = scene(S, S, 'C');
    s.circ(31, 0, 6, 'Y').cloud(6, 3, 9, 'W');
    s.band(27, 31, 'G').px('G', [2, 26], [7, 26], [15, 26], [16, 26], [24, 26], [29, 26]);
    s.px('D', [9, 28], [10, 29], [12, 30], [13, 29], [19, 28], [20, 29], [16, 30], [29, 29], [1, 30], [22, 28]);
    s.twinkle(4, 29, 'W').twinkle(26, 29, 'W').px('Y', [4, 29], [26, 29]);
    s.curve([-1, 3], [15.5, 8], [32, 3], 'K');
    const sock = part().rect(8, 9, 13, 21, 'W').rrect(2, 19, 13, 25, 3, 'W').px('W', [7, 18], [6, 18], [7, 17]).rect(7, 8, 14, 10, 'R');
    sock.swap('W', 'R', (x, y) => y === 12 || y === 13 || y === 16 || y === 17);
    sock.swap('W', 'R', (x, y) => y >= 19 && (x <= 3 || x === 6 || x === 7));
    sock.swap('W', 'R', (x, y) => (x - 12.5) ** 2 + (y - 23.5) ** 2 <= 6);
    sock.mirror(15.5).outline();
    sock.edge('W', 'S', 'b', { against: 'K' }).edge('R', 'U', 'b', { against: 'K' });
    const pegs = part().rect(10, 4, 11, 9, 'A').mirror(15.5).outline();
    return s.draw(sock).draw(pegs);
  }],

  ['twin cherries', () => {
    const s = scene(S, S, 'Y');
    s.dots('W', 8, 8, { x0: 2, y0: 2 });
    s.ell(16, 30, 12, 1.5, 'O');
    const stem = part().curve([10, 15], [10, 6], [18, 3], 'K').curve([24, 15], [23, 8], [18, 4], 'K');
    stem.curve([9, 15], [9, 6], [17, 3], 'G').curve([23, 15], [22, 8], [17, 3], 'G');
    const nub = part().rect(16, 2, 18, 3, 'N').outline();
    const leaf = part();
    rell(leaf, 23.5, 5, 5, 2.6, -20, 'G');
    leaf.outline().line(19, 6, 27, 4, 'D');
    const cherry = (cx, cy) => {
      const c = part().circ(cx, cy, 6.5, 'R').outline();
      crescent(c, 'R', 'U', cx, cy, 6.3, 6.3, 1.6);
      c.arc(cx, cy, 4.6, 4.6, 195, 250, 'M').glint(cx - 3, cy - 4);
      c.rect(cx - 2, cy - 1, cx - 2, cy, 'K').rect(cx + 2, cy - 1, cx + 2, cy, 'K').px('K', [cx - 1, cy + 2], [cx, cy + 3], [cx + 1, cy + 2]);
      return c.px('M', [cx - 4, cy + 2], [cx + 4, cy + 2]);
    };
    return s.draw(stem).draw(leaf).draw(nub).draw(cherry(9, 22)).draw(cherry(23, 22));
  }],

  ['pencil and eraser', () => {
    const s = scene(S, S, 'W');
    for (let y = 3; y < S; y += 6) s.band(y, y, 'C');
    s.rect(5, 0, 5, 31, 'R');
    for (const y of [6, 18, 30]) s.rect(1, y - 1, 3, y + 1, 'S').rect(1, y, 2, y + 1, 'K');
    s.rows(9, 10, ['.SS.SS.', 'S..S..S', '.S...S.', '..S.S..', '...S...']).px('M', [17, 7], [18, 10], [15, 13]);
    // the pencil lies along a diagonal: t runs along it, p across it
    const pen = part();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = x + y - 31, t = x - y, wide = t < -12 ? (t + 21) / 3 : t > 19 ? 2 : 3;
      if (t < -21 || t > 21 || Math.abs(p) > wide) continue;
      pen.set(x, y, t <= -18 ? 'K' : t <= -12 ? 'A' : t <= 11 ? (p >= 2 ? 'O' : p === -2 && t > -9 && t < 8 ? 'W' : 'Y') : t <= 15 ? (p <= -2 ? 'W' : 'S') : p >= 2 ? 'R' : 'M');
    }
    pen.outline();
    const rub = part().rrect(16, 22, 23, 27, 2, 'M').rect(21, 21, 29, 28, 'W').rect(21, 23, 29, 25, 'B').outline();
    rub.edge('M', 'R', 'b', { against: 'K' }).rect(21, 28, 29, 28, 'S').px('W', [17, 23]);
    return s.draw(pen).draw(rub);
  }],

  ['dustpan and brush', () => {
    const s = scene(S, S, 'A');
    for (const y of [5, 13, 21, 29]) s.band(y, y, 'N');
    s.rect(22, 0, 22, 4, 'N').rect(6, 6, 6, 12, 'N').rect(19, 14, 19, 20, 'N').rect(12, 22, 12, 28, 'N').rect(25, 30, 25, 31, 'N');
    const pan = part().rrect(8, 2, 11, 13, 1, 'R').poly([[5, 12], [14, 12], [17, 26], [2, 26]], 'R').outline();
    pan.edge('R', 'U', 'r', { against: 'K' }).poly([[7, 14], [12, 14], [14, 24], [5, 24]], 'U');
    pan.rect(9, 4, 10, 5, 'K').px('W', [8, 7], [8, 8], [4, 25], [5, 25], [6, 25]).px('A', [8, 22], [10, 21], [11, 23]).px('N', [7, 23], [9, 23], [12, 22]);
    const brush = part().rrect(24, 1, 26, 12, 1, 'B').rect(22, 12, 28, 16, 'B').poly([[22, 17], [28, 17], [29, 26], [21, 26]], 'Y');
    brush.px('.', [22, 26], [25, 26], [28, 26]).outline();
    brush.edge('B', 'V', 'r', { against: 'K' }).rect(22, 16, 28, 16, 'V');
    for (const x of [23, 25, 27]) brush.rect(x, 18, x, 24, 'O');
    brush.edge('Y', 'O', 'r', { against: 'K' }).px('K', [25, 3]).px('W', [24, 5], [24, 6], [23, 13], [24, 13]);
    s.rows(5, 28, ['..N.W..N.', 'N.WN.NW..', '.N..N...N']);
    return s.draw(pan).draw(brush);
  }],

  ['pestle and mortar', () => {
    const s = scene(S, S, 'M');
    for (const x of [3, 11, 19, 27]) s.rect(x, 0, x, 23, 'W');
    for (const y of [1, 9, 17]) s.band(y, y, 'W');
    s.band(24, 31, 'N').band(24, 24, 'A');
    const cx = 14.5, inMouth = (x, y) => ((x - cx) / 9.5) ** 2 + ((y - 13) / 2.3) ** 2 <= 1;
    const bowl = part().where((x, y) => y >= 13 && ((x - cx) / 10.5) ** 2 + ((y - 13) / 11) ** 2 <= 1, 'S');
    bowl.rrect(9, 23, 20, 26, 1, 'S').ell(cx, 13, 11.5, 3.5, 'S').outline();
    bowl.swap('S', 'V', (x, y) => y > 16 && ((x - cx + 2.5) / 10) ** 2 + ((y - 11) / 11) ** 2 > 1).rect(9, 26, 20, 26, 'V');
    bowl.where(inMouth, 'G').where((x, y) => inMouth(x, y) && !inMouth(x, y - 1), 'K');
    bowl.px('D', [9, 14], [12, 15], [18, 14], [20, 13], [15, 15]).arc(cx, 13, 10.5, 2.9, 100, 200, 'W').px('W', [7, 18], [7, 19], [8, 21]);
    const pestle = part();
    capsule(pestle, 14, 13, 25, 4, 1.8, 'A');
    pestle.circ(25.5, 3.5, 2.7, 'A').outline();
    pestle.edge('A', 'N', 'br', { against: 'K' }).where((x, y) => y > 13 && !inMouth(x, y), '.');
    const garlic = part().circ(26.5, 23, 3, 'W').rect(26, 18, 27, 20, 'W').outline();
    garlic.shade('W', 'S').px('S', [25, 22], [25, 23], [25, 24], [28, 22], [28, 23]);
    const herb = part();
    rell(herb, 4, 27, 3.2, 1.8, 25, 'G');
    rell(herb, 5, 30, 3.2, 1.5, -10, 'G');
    herb.outline().line(2, 26, 6, 28, 'D').line(3, 30, 7, 30, 'D');
    return s.draw(bowl).draw(pestle).draw(garlic).draw(herb);
  }],

  ['jigsaw pieces', () => {
    const s = scene(S, S, 'O');
    s.dots('Y', 8, 8, { x0: 3, y0: 3 });
    // a knob: a round head on a short neck, pointing the way (dx, dy) says
    const knob = (cx, cy, dx, dy, c) => {
      const k = part().circ(cx, cy, 2.4, c);
      return dx ? k.rect(cx - 3 * dx, cy - 1, cx - 3 * dx, cy + 1, c) : k.rect(cx - 1, cy - 3 * dy, cx + 1, cy - 3 * dy, c);
    };
    const pz = part().rect(16, 10, 28, 22, 'B').draw(knob(22, 26, 0, 1, 'B'));
    pz.rect(3, 10, 15, 22, 'G').draw(knob(9, 6, 0, -1, 'G')).draw(knob(19, 16, 1, 0, 'G'));
    const hole = knob(9, 19, 0, -1, 'G').outline('G');
    pz.where((x, y) => hole.get(x, y) !== null, '.').outline();
    pz.where((x, y) => pz.get(x, y) === 'B' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => pz.get(x + a, y + b) === 'G'), 'K');
    pz.shade('G', 'D').shade('B', 'V');
    pz.px('W', [5, 12], [6, 12], [5, 13], [18, 12], [19, 12], [18, 13], [8, 5], [21, 25]);
    return s.draw(pz).twinkle(22, 5, 'W').px('W', [26, 3], [18, 2]);
  }],

  ['friendship bracelets', () => {
    const s = scene(S, S, 'B');
    for (let x = 1; x < S; x += 4) s.rect(x, 1, x + 1, 1, 'O').rect(x, 30, x + 1, 30, 'O');
    const ring = (cx, cy, cols, lean) => {
      const l = part();
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 8.5 || d < 5.2) continue;
        const a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 720 + lean * (d - 6.85) * 8;
        l.set(x, y, cols[Math.floor(a / 20) % cols.length]);
      }
      return l.outline();
    };
    const a = ring(11.5, 12.5, ['R', 'Y', 'W'], 1), b = ring(19.5, 19, ['G', 'W', 'C'], -1);
    const shadow = (l) => { const c = l.clone(); return c.where((x, y) => c.get(x, y) !== null, 'V').shift(1, 1); };
    s.draw(shadow(a)).draw(shadow(b));
    a.draw(part().rect(15, 6, 17, 8, 'R').outline());
    b.draw(part().rect(13, 23, 15, 25, 'G').outline());
    s.line(18, 5, 21, 3, 'R').line(19, 7, 22, 6, 'Y').line(12, 26, 9, 28, 'G').line(11, 24, 8, 25, 'C');
    s.draw(a).draw(b);
    const over = a.clone();
    return s.draw(over.where((x, y) => x - y >= 0, '.'));
  }],

  ['milkshake for two', () => {
    const s = scene(S, S, 'C');
    s.where((x) => (x + 2) % 8 < 4, 'W');
    s.band(27, 31, 'R').band(27, 27, 'M').band(31, 31, 'U');
    const straw = (x0, y0, x1, y1, c, sign) => {
      const l = part();
      capsule(l, x0, y0, x1, y1, 1.3, 'W');
      return l.swap('W', c, (x, y) => (((x + sign * y) % 4) + 4) % 4 < 2).outline();
    };
    const glass = part().poly([[9, 13], [22, 13], [19, 25], [12, 25]], 'M').rect(14, 26, 17, 26, 'S').rrect(11, 27, 20, 28, 1, 'S').outline();
    glass.edge('M', 'R', 'r', { depth: 2, against: 'K' }).line(11, 15, 13, 23, 'W').px('W', [12, 27], [13, 27], [14, 26]);
    const cream = part().circ(11.5, 11.5, 2.6, 'W').circ(19.5, 11.5, 2.6, 'W').circ(15.5, 9.5, 3.6, 'W').rect(10, 12, 21, 13, 'W').outline();
    cream.shade('W', 'S');
    const cherry = part().circ(15.5, 5.5, 2.3, 'R').outline();
    cherry.px('W', [14, 5]).px('U', [17, 6], [16, 7], [17, 7]).px('K', [16, 2], [17, 1]);
    return s.draw(straw(11, 13, 3, 2, 'R', 1)).draw(straw(20, 13, 28, 2, 'B', -1)).draw(glass).draw(cream).draw(cherry);
  }],
];
