// Frog Bros: sports day. 24 x 24.
import { scene, layer } from './draw.mjs';

const S = 24;
const part = () => layer(S, S);

// Corners of a regular polygon, first corner at angle a0 (degrees, 270 = up).
const ngon = (cx, cy, r, n, a0) => Array.from({ length: n }, (_, i) => {
  const a = ((a0 + (i * 360) / n) * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});

// A crescent of shadow down the bottom right of a ball of colour `base`.
const ballShade = (l, base, lo, cx, cy, r, off = 1.3) =>
  l.where((x, y) => l.get(x, y) === base && Math.hypot(x - (cx - off), y - (cy - off)) > r - 0.5, lo);

// Turns (x, y) into distances along and across a line through (cx, cy) at `deg` degrees.
const turned = (cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  return (x, y) => [(x - cx) * c + (y - cy) * n, -(x - cx) * n + (y - cy) * c];
};

export const pictures = [
  ['football', () => {
    const s = scene(S, S, 'G');
    for (let y = 4; y < S; y += 8) s.band(y, y + 3, 'D');               // mown stripes
    const ball = part().circ(11.5, 11.5, 9.3, 'W');
    ballShade(ball, 'W', 'S', 11.5, 11.5, 9.3, 1.5);
    const pat = part().poly(ngon(11.5, 11.8, 3.1, 5, -90), 'K');
    for (let i = 0; i < 5; i++) {
      const a = ((-90 + 72 * i) * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
      pat.line(11.5 + c * 3, 11.8 + n * 3, 11.5 + c * 6.6, 11.8 + n * 6.6, 'K');
      pat.poly(ngon(11.5 + c * 10, 11.8 + n * 10, 3.6, 5, 90 + 72 * i), 'K');
    }
    ball.where((x, y) => ball.get(x, y) !== null && pat.get(x, y) === 'K', 'K');
    ball.outline();
    return s.draw(ball);
  }],

  ['basketball', () => {
    const s = scene(S, S, 'P').band(19, 23, 'A').band(19, 19, 'N');
    s.twinkle(2, 3, 'W').twinkle(21, 15, 'W').px('W', [21, 2], [2, 15]);
    s.ell(12, 21.5, 7, 1.2, 'N');
    const ball = part().circ(11.5, 10.5, 9.3, 'O');
    ballShade(ball, 'O', 'R', 11.5, 10.5, 9.3, 1.5);
    const seams = part()
      .curve([10, 1], [13.5, 10.5], [10, 20], 'K')
      .curve([2, 9.5], [11.5, 13.5], [21, 9.5], 'K')
      .curve([4, 3], [9, 10.5], [4, 18], 'K')
      .curve([18.5, 2.5], [14.5, 10.5], [18.5, 18.5], 'K');
    ball.where((x, y) => ball.get(x, y) !== null && seams.get(x, y) === 'K', 'K');
    ball.outline();
    ball.px('Y', [6, 4], [7, 4], [8, 3], [6, 5], [5, 6], [5, 7]);
    return s.draw(ball);
  }],

  ['rugby ball', () => {
    const s = scene(S, S, 'C').band(19, 23, 'G').band(19, 19, 'D');
    s.rect(3, 0, 4, 19, 'W').rect(19, 0, 20, 19, 'W').rect(3, 12, 20, 13, 'W');   // the posts, far off
    const t = turned(11.5, 11.5, -35);
    const ball = part().where((x, y) => {
      const [u, v] = t(x, y);
      return Math.abs(u) <= 11 && Math.abs(v) <= 6.4 * (1 - (u / 11) ** 2) ** 0.6;
    }, 'A');
    ball.outline();
    ball.shade('A', 'N').edge('A', 'N', 'br', { against: 'N' });
    ball.where((x, y) => { const [u] = t(x, y); const c = ball.get(x, y); return (c === 'A' || c === 'N') && Math.abs(Math.abs(u) - 6.8) <= 1; }, 'W');
    ball.where((x, y) => { const [u, v] = t(x, y); return ball.get(x, y) === 'A' && Math.abs(u) < 5.2 && Math.abs(v + 1 - (u / 5.2) ** 2) <= 0.5; }, 'K');
    ball.px('W', [14, 4], [15, 4], [14, 5]);
    return s.draw(ball);
  }],

  ['frisbee', () => {
    const s = scene(S, S, 'Y');
    s.rect(0, 7, 4, 7, 'W').rect(0, 11, 2, 11, 'W').rect(1, 15, 5, 15, 'W').twinkle(20, 3, 'W').px('W', [3, 2], [21, 20], [16, 21]);
    const t = turned(12, 11, -20);
    const inDisc = (x, y, k = 1, dy = 0) => { const [u, v] = t(x, y - dy); return (u / (10 * k)) ** 2 + (v / (4.6 * k)) ** 2 <= 1; };
    const disc = part().where((x, y) => inDisc(x, y, 1, 2), 'V').where((x, y) => inDisc(x, y), 'B');
    disc.where((x, y) => inDisc(x, y, 0.74) && !inDisc(x, y, 0.56), 'C');
    disc.outline();
    disc.px('W', [5, 10], [6, 9], [7, 8], [8, 8]).px('C', [11, 11], [12, 11], [12, 10], [13, 10]);
    return s.draw(disc);
  }],

  ['shuttlecock', () => {
    const s = scene(S, S, 'B').dots('C', 6, 6, { x0: 2, y0: 2 });
    const skirt = part().poly([[2, 5], [21, 5], [14, 15], [9, 15]], 'W');
    for (const x of [3.5, 7.5, 11.5, 15.5, 19.5]) skirt.circ(x, 4.2, 1.9, 'W');
    skirt.outline();
    skirt.shade('W', 'S');
    skirt.line(5.5, 5, 9.6, 15, 'K').line(9.5, 5, 10.8, 15, 'K').line(13.5, 5, 12.2, 15, 'K').line(17.5, 5, 13.4, 15, 'K');
    skirt.px('K', [5, 4], [9, 4], [14, 4], [18, 4]);
    skirt.swap('W', 'S', (x, y) => y === 9 || y === 12).swap('S', 'W', (x, y) => (y === 9 || y === 12) && x < 6);
    const cork = part().circ(11.5, 18, 3.6, 'W').rect(8, 15, 15, 16, 'R').outline();
    cork.shade('W', 'S').px('M', [8, 15], [9, 15], [10, 15], [8, 16], [9, 16]);
    return s.draw(skirt).draw(cork);
  }],

  ['whistle', () => {
    const s = scene(S, S, 'V').dots('B', 6, 6, { x0: 2, y0: 2 });
    const cord = part().curve([19, 5], [23, 5], [23, 0], 'R', 2).outline();
    const ring = part().circ(18.5, 6, 2.4, 'S').circ(18.5, 6, 1, '.').outline();
    const w = part().circ(14, 14, 6.4, 'Y').rect(2, 8, 14, 12, 'Y').outline();
    w.shade('Y', 'O');
    ballShade(w, 'Y', 'O', 14, 14, 6.4, 1.2);
    w.rect(10, 8, 12, 9, 'K').circ(14, 14.5, 2.2, 'O').px('W', [3, 9], [4, 9], [5, 9], [10, 12], [9, 13], [9, 14]);
    s.px('W', [9, 4], [11, 3], [13, 4], [8, 2], [11, 1], [14, 2]);
    return s.draw(cord).draw(ring).draw(w);
  }],
];
