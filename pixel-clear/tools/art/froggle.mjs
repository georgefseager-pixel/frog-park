// Froggle: the pond. 26 x 26.
import { scene, layer } from './draw.mjs';

const S = 26;
const part = () => layer(S, S);

// An ellipse turned by `deg` degrees (clockwise on screen).
const tilt = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A pointed blade (leaf, petal, feather) from (x0, y0) to (x1, y1), `wide` across its middle.
const blade = (l, x0, y0, x1, y1, wide, c) => {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return l.where((x, y) => {
    const t = ((x - x0) * dx + (y - y0) * dy) / len2;
    if (t < 0 || t > 1) return false;
    const d = Math.abs((x - x0) * dy - (y - y0) * dx) / len;
    return d <= (wide / 2) * (1 - (2 * t - 1) ** 2) ** 0.7 + 0.2;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const sausage = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

export const pictures = [
  ['lily pad', () => {
    const s = scene(S, S, 'B');
    for (const [x, y, w] of [[1, 3, 4], [20, 5, 4], [0, 8, 2], [23, 10, 3], [1, 24, 3], [20, 24, 5]]) s.rect(x, y, x + w - 1, y, 'C');
    const pad = part().ell(12.5, 18, 11, 6, 'G');
    pad.poly([[12.5, 18], [5, 25], [9.5, 26]], '.');
    pad.outline().shade('G', 'D');
    pad.line(14, 18, 21, 16, 'D').line(13, 19, 17, 22, 'D').line(10, 17, 4, 16, 'D').px('Y', [3, 16], [4, 15], [5, 14], [6, 14], [19, 14], [20, 15]);
    const petal = (x0, y0, x1, y1, w) => blade(part(), x0, y0, x1, y1, w, 'M');
    const outer = petal(12.5, 14, 1.5, 10, 5).mirror(12.5).outline();
    outer.shade('M', 'R');
    const inner = petal(12.5, 14.5, 5.5, 2.5, 6).mirror(12.5).outline();
    inner.shade('M', 'R');
    const mid = petal(12.5, 15.4, 12.5, 0.4, 7.4).outline();
    mid.shade('M', 'R').px('W', [11, 5], [11, 6], [12, 4]);
    inner.px('W', [6, 5], [7, 5], [6, 6]);
    outer.px('W', [4, 10], [5, 10]);
    return s.draw(pad).draw(outer).draw(inner).draw(mid);
  }],

  ['dragonfly', () => {
    const s = scene(S, S, 'M');
    const wings = part();
    tilt(wings, 6, 6.6, 5.2, 2, 14, 'W'); tilt(wings, 6.6, 12, 4.6, 1.8, -16, 'W');
    wings.mirror(12.5).outline().shade('W', 'C');
    wings.px('B', [2, 5], [3, 5], [3, 13], [4, 13]).mirror(12.5);
    const body = part().rect(12, 11, 13, 23, 'B').ell(12.5, 8.5, 2, 2.8, 'B').outline();
    for (let y = 13; y <= 23; y += 3) body.rect(12, y, 13, y, 'C');
    body.shade('B', 'V').px('C', [11, 7], [12, 6]);
    const head = part().circ(10.8, 3.6, 1.9, 'G').circ(14.2, 3.6, 1.9, 'G').rect(12, 3, 13, 5, 'B').outline();
    head.px('W', [10, 2], [14, 2]).px('D', [11, 5], [15, 5], [16, 4]);
    return s.draw(wings).draw(body).draw(head).sprinkle('W', 9, 4, { only: 'M', avoid: wings, clear: 2 });
  }],

  ['tadpoles', () => {
    const s = scene(S, S, 'C');
    s.circ(25, 26, 6.5, 'G').circ(25, 26, 4.5, 'D').circ(0, 0, 5, 'G').circ(0, 0, 3, 'D');
    const tadpole = (cx, cy, r, deg, len = 1) => {
      const a = (deg * Math.PI) / 180, fx = Math.cos(a), fy = Math.sin(a);
      const P = (u, v) => [cx + u * fx - v * fy, cy + u * fy + v * fx];
      const t = part();
      t.curve(P(-r + 1, 0), P(-r - 3 * len, 3), P(-r - 5.5 * len, 0), 'V', 2.2);
      t.curve(P(-r - 5.5 * len, 0), P(-r - 8 * len, -3), P(-r - 10.5 * len, 0), 'V', 1);
      tilt(t, cx, cy, r + 0.5, r - 0.2, deg, 'V');
      return t.outline();
    };
    const big = tadpole(17.5, 7.5, 4.4, -18);
    const mid = tadpole(8, 18, 3.4, 205, 0.9);
    const small = tadpole(20.5, 16, 2.3, -35, 0.6);
    s.px('W', [3, 12], [4, 12], [3, 13], [23, 3], [12, 2], [13, 24], [14, 24]);
    return s.draw(big).draw(mid).draw(small);
  }],

  ['bulrushes', () => {
    const s = scene(S, S, 'C').circ(13, 11, 8, 'Y').band(22, 25, 'B');
    s.rect(1, 24, 4, 24, 'C').rect(14, 25, 18, 25, 'C').rect(20, 23, 24, 23, 'C');
    const stalks = part().rect(12, 12, 12, 25, 'G').rect(13, 12, 13, 25, 'D').rect(5, 15, 5, 25, 'G').rect(6, 15, 6, 25, 'D').rect(19, 13, 19, 25, 'G').rect(20, 13, 20, 25, 'D');
    const leaves = part();
    blade(leaves, 9, 27, 9, 12, 3, 'G'); blade(leaves, 16, 27, 17, 14, 3, 'G'); blade(leaves, 2, 27, 1, 15, 3, 'G'); blade(leaves, 23, 27, 24, 12, 3, 'G');
    leaves.outline('D');
    const heads = part().rrect(11, 3, 14, 12, 1, 'N').rrect(4, 8, 7, 15, 1, 'N').rrect(18, 5, 21, 13, 1, 'N').outline();
    heads.px('A', [11, 4], [11, 5], [11, 6], [12, 3], [4, 9], [4, 10], [5, 8], [18, 6], [18, 7], [19, 5]).rect(12, 0, 13, 1, 'N').rect(5, 6, 6, 6, 'N').rect(19, 3, 20, 3, 'N');
    return s.draw(stalks).draw(leaves).draw(heads);
  }],

  ['froggle', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 3, y0: 2 });
    const head = part().ell(12.5, 15.5, 9.4, 6.8, 'G').circ(7, 7.5, 3.6, 'G').circ(18, 7.5, 3.6, 'G');
    for (let a = -10; a <= 190; a += 20) head.circ(12.5 + 9.6 * Math.cos((a * Math.PI) / 180), 15.5 + 7 * Math.sin((a * Math.PI) / 180), 1.7, 'G');
    head.rows(10, 4, ['...G..', '.G.GG.', '.GGGG.', 'GGGGGG']);
    head.outline().shade('G', 'D');
    head.circ(7, 7.5, 2.5, 'W').circ(18, 7.5, 2.5, 'W').rect(7, 7, 8, 9, 'K').rect(17, 7, 18, 9, 'K').px('W', [7, 7], [17, 7]);
    head.arc(12.5, 13.5, 6.5, 4.2, 25, 155, 'K').px('K', [11, 12], [14, 12]);
    head.rect(3, 14, 4, 15, 'M').rect(21, 14, 22, 15, 'M');
    head.px('Y', [5, 12], [6, 11], [9, 12], [10, 11], [12, 6], [11, 7], [3, 18], [4, 19]).px('D', [16, 19], [17, 18], [8, 20], [9, 21], [19, 12], [20, 11]);
    return s.draw(head);
  }],

  ['fly', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 3, y0: 2 });
    const legs = part().line(9, 10, 5, 9, 'K').line(5, 9, 4, 5, 'K').line(9, 12, 4, 12, 'K').line(4, 12, 2, 14, 'K').line(10, 20, 9, 24, 'K').px('K', [8, 25]).mirror(12.5);
    const abdomen = part().ell(12.5, 17.5, 3.4, 4.6, 'V').outline();
    abdomen.rect(10, 17, 15, 17, 'S').rect(10, 20, 15, 20, 'S');
    const wings = part().poly([[10, 12], [6, 14], [2, 19], [2, 22], [5, 23], [9, 19], [11, 15]], 'W').mirror(12.5).outline();
    wings.shade('W', 'C');
    const thorax = part().ell(12.5, 11, 3.6, 3.2, 'S').outline();
    thorax.shade('S', 'V').rect(11, 9, 11, 12, 'V').rect(14, 9, 14, 12, 'V');
    const head = part().ell(9.5, 5.8, 2.2, 2.6, 'R').ell(15.5, 5.8, 2.2, 2.6, 'R').rect(11, 5, 14, 7, 'S').outline();
    head.glint(8, 4, 'M').glint(14, 4, 'M');
    return s.draw(legs).draw(abdomen).draw(wings).draw(thorax).draw(head);
  }],
];
