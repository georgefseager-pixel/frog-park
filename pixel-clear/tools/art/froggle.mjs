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

// Points along a curve from a to c, pulled towards b.
const bez = (a, b, c, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n, v = 1 - u;
  return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
});

// A round-brushed tube through points, its radius running from r0 to r1.
const tube = (l, pts, r0, r1, c) => {
  pts.forEach(([x, y], i) => l.circ(x, y, r0 + ((r1 - r0) * i) / Math.max(1, pts.length - 1), c));
  return l;
};

// Mirror a little bitmap left to right, or turn it so that what faced right faces down.
const flipRows = (rows) => rows.map((r) => [...r].reverse().join(''));
const turnRows = (rows) => [...rows[0]].map((_, x) => rows.map((r) => r[x]).join(''));

export const pictures = [
  ['froggle', () => {
    const s = scene(S, S, 'P').dots('M', 6, 6, { x0: 3, y0: 2 });
    const head = part().ell(12.5, 15.5, 9.4, 6.8, 'G').circ(7, 7.5, 3.6, 'G').circ(18, 7.5, 3.6, 'G');
    for (let a = -10; a <= 190; a += 20) head.circ(12.5 + 9.6 * Math.cos((a * Math.PI) / 180), 15.5 + 7 * Math.sin((a * Math.PI) / 180), 1.7, 'G');
    head.rows(10, 4, ['...G..', '.G.GG.', '.GGGG.', 'GGGGGG']);
    head.outline().shade('G', 'D');
    head.circ(7, 7.5, 2.5, 'W').circ(18, 7.5, 2.5, 'W').rect(7, 7, 8, 9, 'K').rect(17, 7, 18, 9, 'K').px('W', [7, 7], [17, 7]);
    head.arc(12.5, 13.5, 6.5, 4.2, 25, 155, 'K').px('K', [11, 12], [14, 12]);
    head.rect(3, 14, 4, 15, 'M').rect(21, 14, 22, 15, 'M');
    head.px('D', [6, 19], [7, 20], [8, 19], [17, 19], [18, 20], [19, 19], [12, 10], [13, 10]);
    return s.draw(head);
  }],

  ['ladybird', () => {
    const s = scene(S, S, 'G');
    s.line(0, 25, 25, 0, 'D').line(4, 21, 4, 25, 'D').line(21, 4, 25, 4, 'D').line(0, 14, 5, 20, 'D').line(11, 0, 20, 5, 'D').line(21, 4, 21, 0, 'D').line(4, 21, 0, 21, 'D');
    const legs = part().line(6, 10, 3, 8, 'K').line(5, 15, 2, 15, 'K').line(6, 20, 4, 23, 'K').mirror(12.5).line(10, 4, 9, 2, 'K').line(15, 4, 16, 2, 'K').px('K', [8, 1], [17, 1]);
    const head = part().ell(12.5, 5.6, 4, 2.6, 'K').px('W', [9, 5], [10, 5], [15, 5], [16, 5], [10, 4], [15, 4]);
    const body = part().circ(12.5, 14.5, 8, 'R').outline();
    body.shade('R', 'U').rect(12, 7, 13, 22, 'K');
    for (const [x, y, w] of [[8, 10, 2], [6, 14, 3], [9, 19, 2]]) body.rect(x, y, x + w - 1, y + w - 1, 'K').rect(26 - x - w, y, 25 - x, y + w - 1, 'K');
    body.glint(8, 8, 'W', 3);
    return s.draw(legs).draw(head).draw(body);
  }],

  ['duckling', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 3, y0: 2 });
    s.ell(13, 23.5, 9, 1.6, 'C').rect(5, 24, 9, 24, 'W');
    const feet = part().rect(11, 21, 12, 22, 'O').rect(9, 23, 12, 23, 'O').rect(16, 21, 17, 22, 'O').rect(14, 23, 17, 23, 'O').outline();
    const body = part().ell(14.5, 16.5, 7, 5, 'Y').poly([[19, 13], [23, 10], [22, 15]], 'Y').outline();
    body.shade('Y', 'O');
    body.arc(15.5, 16, 3.6, 2.6, 20, 200, 'O');
    const beak = part().ell(4, 10.5, 2, 1.5, 'O').outline();
    beak.px('K', [4, 11], [5, 11]);
    const head = part().circ(9.5, 8.5, 5.4, 'Y').px('Y', [9, 2], [10, 1], [11, 2]).outline();
    head.shade('Y', 'O').rect(7, 7, 7, 8, 'K').px('W', [7, 7]).px('O', [10, 10], [11, 10]).glint(11, 5, 'W', 2);
    return s.draw(feet).draw(body).draw(head).draw(beak);
  }],

  ['rain cloud', () => {
    const s = scene(S, S, 'B').band(22, 25, 'V');
    s.rect(1, 23, 6, 23, 'C').rect(15, 24, 22, 24, 'C').rect(9, 25, 12, 25, 'C').rect(11, 22, 14, 22, 'C');
    for (const [x, y] of [[4, 15], [9, 17], [14, 15], [19, 17], [23, 14], [6, 19], [16, 19], [21, 20], [11, 20]]) s.px('C', [x, y], [x, y + 1], [x, y + 2]).px('W', [x, y]);
    const cloud = part().circ(6.5, 10, 3.7, 'W').circ(11.5, 7.2, 4.7, 'W').circ(17.5, 8.6, 3.9, 'W').circ(20.5, 10.6, 2.7, 'W').rrect(3, 10, 22, 13, 2, 'W').outline();
    cloud.shade('W', 'S').face(12, 10, { gap: 5, blush: null }).px('M', [7, 11], [8, 11], [7, 12], [16, 11], [17, 11], [17, 12]);
    return s.draw(cloud);
  }],

  ['acorn', () => {
    const s = scene(S, S, 'C').dots('W', 6, 6, { x0: 2, y0: 2 });
    const leaf = part();
    for (const [x, y, r] of [[14, 21, 1.5], [16.5, 19, 2.8], [18, 16.5, 1.6], [19.5, 13.5, 3], [20.5, 10.5, 1.6], [21.5, 8, 2.6], [22, 5, 1.4]]) leaf.circ(x, y, r, 'G');
    leaf.outline().shade('G', 'D').line(15, 20, 22, 6, 'D');
    const nut = part().ell(10.5, 15, 6, 7, 'O').px('O', [10, 22], [11, 22]).outline();
    nut.shade('O', 'N').glint(7, 13, 'W', 3);
    const cap = part().ell(10.5, 10, 7.4, 5, 'N').rect(0, 12, 25, 25, '.').rect(10, 3, 11, 5, 'N').px('N', [12, 2], [12, 3]).outline();
    cap.dither(3, 6, 18, 11, 'N', 'A', 0).edge('N', 'K', 'b', { against: 'K' });
    return s.draw(leaf).draw(nut).draw(cap);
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
    head.px('W', [10, 2], [14, 2]);
    return s.draw(wings).draw(body).draw(head).sprinkle('W', 9, 4, { only: 'M', avoid: wings, clear: 2 });
  }],

  ['lily pad', () => {
    const s = scene(S, S, 'B');
    for (const [x, y, w] of [[1, 3, 4], [20, 5, 4], [0, 8, 2], [23, 10, 3], [1, 24, 3], [21, 25, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    const pad = part().ell(12.5, 18, 11, 6, 'G');
    pad.poly([[13, 18], [15, 26], [21, 26]], '.');
    pad.outline().shade('G', 'D');
    pad.px('D', [6, 19], [7, 20], [8, 20], [10, 22], [10, 21], [20, 18], [19, 18], [18, 19]);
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

  ['beetle', () => {
    const s = scene(S, S, 'A');
    for (const [x, y, w] of [[1, 3, 5], [20, 5, 5], [0, 12, 3], [21, 18, 4], [2, 22, 6], [16, 24, 5]]) s.rect(x, y, x + w - 1, y, 'N');
    const legs = part().line(8, 10, 5, 8, 'K').line(5, 8, 4, 5, 'K').line(7, 14, 3, 14, 'K').line(3, 14, 2, 17, 'K').line(8, 19, 5, 21, 'K').line(5, 21, 5, 24, 'K').mirror(12.5);
    const jaws = part().rows(8, 1, ['.VV.', 'VV..', 'VV..', 'VVV.', '.VV.']).mirror(12.5).outline();
    const head = part().rrect(9, 6, 16, 8, 1, 'V').outline();
    head.px('M', [10, 7], [15, 7]);
    const back = part().ell(12.5, 17.5, 6, 6.4, 'P').outline();
    back.shade('P', 'V').rect(12, 12, 13, 23, 'K').glint(8, 14, 'M', 3).px('M', [9, 17], [9, 18]).px('V', [16, 14], [17, 16], [17, 18]);
    const chest = part().rrect(7, 9, 18, 12, 2, 'P').outline();
    chest.shade('P', 'V').glint(9, 10, 'M', 2);
    return s.draw(legs).draw(jaws).draw(head).draw(back).draw(chest);
  }],

  ['tadpoles', () => {
    const s = scene(S, S, 'C');
    s.circ(0, 26, 9, 'G').circ(0, 26, 7, 'D').circ(0, 26, 6, 'G').circ(25, 0, 4, 'G');
    for (const [x, y, w] of [[18, 13, 6], [8, 1, 6], [20, 18, 4], [1, 11, 4], [10, 23, 3], [19, 25, 6], [12, 11, 3]]) s.rect(x, y, x + w - 1, y, 'B');
    const big = ['..............KKKKK....', '............KKVVKWWKK..', '...KK......KKVVKKWKKKK.', '..KKKKK...KKVKKKKKKKKKK', '.KK..KKKKKKKKKKKKKKKKKK',
      'KK.....KKKKKKKKKKKKKKKK', 'K..........KKKKKKWKKKK.', '............KKKKKWWKK..', '..............KKKKK....'];
    const mid = ['..........KKKK...', '..KK.....KKVWWK..', '.KKKK...KKVKKKKK.', 'KK..KKKKKKKKKKKKK', 'K.....KKKKKKKKKK.', '.........KKKWWK..', '..........KKKK...'];
    const small = ['.......KKK..', '.KK...KVWKK.', 'K.KKKKKKKKK.', '......KKWKK.', '.......KKK..'];
    s.rows(1, 2, big).rows(3, 13, flipRows(mid)).rows(12, 19, small);
    return s.px('W', [23, 15], [12, 21], [3, 9]);
  }],

  ['paper boat', () => {
    const s = scene(S, S, 'O').band(19, 25, 'B');
    s.circ(20, 6, 3.4, 'Y').rect(1, 4, 6, 4, 'Y').rect(3, 6, 9, 6, 'Y').rect(17, 13, 24, 13, 'Y');
    for (const [x, y, w] of [[0, 21, 5], [19, 22, 6], [6, 24, 8], [21, 25, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    const sail = part().poly([[12.5, 3], [6, 15], [19, 15]], 'W').outline();
    sail.where((x, y) => sail.get(x, y) === 'W' && x >= 13, 'S');
    const hull = part().poly([[1, 12], [9, 16], [16, 16], [24, 12], [19, 20], [6, 20]], 'W').outline();
    hull.edge('W', 'S', 'b', { against: 'K' }).line(9, 16, 6, 20, 'S').line(16, 16, 19, 20, 'S').where((x, y) => hull.get(x, y) === 'W' && x > 17 && y > 14, 'S');
    return s.draw(sail).draw(hull).rect(4, 22, 20, 22, 'C').rect(8, 23, 17, 23, 'W');
  }],

  ['autumn leaf', () => {
    const s = scene(S, S, 'C');
    s.rect(1, 3, 5, 3, 'W').rect(3, 5, 6, 5, 'W').rect(19, 21, 24, 21, 'W').rect(17, 23, 21, 23, 'W').rect(20, 2, 23, 2, 'W');
    const half = [[12.5, 0.5], [10.5, 5.5], [8.5, 4.5], [9.5, 10], [5, 5.5], [5.5, 9.5], [1.5, 8.5], [4, 12.5], [1, 14.5], [6, 17], [5, 20], [11.5, 18.5]];
    const a = (-14 * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
    const turn = ([x, y]) => [12.5 + (x - 12.5) * co - (y - 12) * si, 12 + (x - 12.5) * si + (y - 12) * co];
    const all = [...half, ...half.slice().reverse().map(([x, y]) => [25 - x, y])].map(turn);
    const leaf = part().poly(all, 'O');
    leaf.where((x, y) => leaf.get(x, y) === 'O' && Math.hypot(x - 12.5, y - 13) > 8.2, 'R').where((x, y) => leaf.get(x, y) === 'O' && Math.hypot(x - 12.5, y - 14) < 4.2, 'Y');
    const base = turn([12.5, 18.5]);
    const stem = part().curve(base, turn([12.5, 22]), turn([14.5, 25]), 'N', 1.6).outline();
    leaf.outline();
    for (const tip of [[12.5, 3], [6, 7.5], [19, 7.5], [3.5, 13.5], [21.5, 13.5]]) leaf.line(...base, ...turn(tip), 'N');
    return s.draw(stem).draw(leaf);
  }],

  ['toadstool', () => {
    const s = scene(S, S, 'D').band(23, 25, 'G');
    s.px('Y', [2, 3], [23, 2], [3, 14], [1, 9], [24, 13]).twinkle(21, 7, 'Y').twinkle(4, 6, 'Y');
    s.px('G', [1, 22], [2, 21], [3, 22], [6, 22], [5, 21]);
    const baby = part().rect(20, 19, 21, 22, 'W').outline();
    const babyCap = part().ell(20.5, 19, 3.2, 3, 'R').rect(0, 20, 25, 25, '.').outline();
    babyCap.px('W', [19, 17], [22, 18]).px('U', [23, 19], [22, 19]);
    const stalk = part().rrect(9, 12, 16, 22, 2, 'W').ell(12.5, 21, 4.6, 2, 'W').outline();
    stalk.shade('W', 'S').rect(9, 15, 16, 15, 'S').px('S', [8, 21], [9, 21], [10, 22]);
    const cap = part().ell(12.5, 12, 10.4, 8.4, 'R').rect(0, 13, 25, 25, '.').outline();
    cap.shade('R', 'U').rect(4, 12, 21, 12, 'A');
    cap.circ(8, 8, 1.6, 'W').circ(14.5, 6.5, 2, 'W').circ(19, 10, 1.2, 'W').px('W', [4, 10], [5, 10], [11, 11], [12, 11], [10, 5]);
    return s.draw(baby).draw(babyCap).draw(stalk).draw(cap);
  }],

  ['caterpillar', () => {
    const s = scene(S, S, 'P').dots('W', 6, 6, { x0: 2, y0: 2 });
    const twig = part().rect(0, 21, 25, 22, 'N').outline();
    twig.px('A', [1, 21], [2, 21], [3, 21], [13, 21], [14, 21], [21, 21]);
    const seg = (x, y, r) => { const l = part().circ(x, y, r, 'G').outline(); return l.shade('G', 'D').rect(Math.floor(x), Math.floor(y - 1), Math.floor(x) + 1, Math.floor(y), 'Y'); };
    const head = part().circ(5.5, 12, 4.4, 'G').outline();
    head.shade('G', 'D').face(5.5, 12, { gap: 4, blush: null }).glint(3, 9, 'Y', 2);
    head.px('K', [3, 6], [2, 5], [2, 4], [8, 6], [9, 5], [9, 4], [1, 3], [2, 3], [9, 3], [10, 3]);
    return s.draw(twig).draw(seg(23, 17.5, 2.2)).draw(seg(19.5, 16, 3.2)).draw(seg(15, 14.5, 3.2)).draw(seg(10.5, 16, 3.2)).draw(head);
  }],

  ['worm', () => {
    const s = scene(S, S, 'C').band(16, 25, 'N').band(15, 16, 'G').cloud(21, 6, 8, 'W');
    s.px('G', [1, 14], [2, 13], [3, 14], [22, 14], [23, 13], [24, 14], [7, 14]).px('A', [3, 20], [4, 20], [21, 23], [22, 23], [6, 24], [23, 19], [2, 23]);
    s.ell(15, 20.5, 5, 1.8, 'K');
    const worm = part();
    const path = [...bez([15, 21], [21, 13], [13, 12.5]), ...bez([13, 12.5], [5, 12], [9, 6])];
    tube(worm, path, 2.5, 2.5, 'M').circ(9.5, 5.5, 3, 'M').rect(0, 21, 25, 25, '.').outline();
    worm.edge('M', 'R', 'br', { against: 'K' });
    for (const i of [9, 18, 34]) {
      const [x, y] = path[i], [x2, y2] = path[i + 1], d = Math.hypot(x2 - x, y2 - y), nx = -(y2 - y) / d, ny = (x2 - x) / d;
      worm.line(x - nx * 2.4, y - ny * 2.4, x + nx * 2.4, y + ny * 2.4, 'R');
    }
    worm.px('K', [8, 5], [8, 4], [11, 5], [11, 4], [9, 7], [10, 7]).px('W', [7, 3], [8, 3]);
    return s.draw(worm);
  }],

  ['snail', () => {
    const s = scene(S, S, 'W').band(22, 25, 'G').band(25, 25, 'D');
    for (const [x, y] of [[5, 0], [13, 1], [19, 0], [24, 5], [24, 14], [0, 13], [12, 3]]) s.px('C', [x, y], [x, y + 1]);
    s.px('D', [1, 23], [2, 22], [3, 23], [22, 23], [23, 22], [24, 23]);
    const body = part();
    sausage(body, 5, 20, 21, 20, 1.8, 'A'); sausage(body, 5, 19, 5, 13, 2.2, 'A');
    body.poly([[20, 19], [24, 22], [20, 22]], 'A').px('A', [3, 10], [3, 9], [2, 8], [2, 7], [7, 10], [7, 9], [8, 8], [8, 7]).outline();
    body.edge('A', 'N', 'b', { against: 'K' }).px('K', [4, 15], [5, 16], [6, 15]).px('A', [3, 10], [7, 10]);
    const eyes = part().rect(1, 3, 3, 5, 'W').rect(7, 3, 9, 5, 'W').outline();
    eyes.rect(1, 4, 1, 5, 'K').rect(7, 4, 7, 5, 'K');
    const shell = part().circ(16.5, 12.5, 7, 'O').outline();
    shell.shade('O', 'R');
    const pts = [];
    for (let t = 0; t <= 1; t += 0.01) { const a = 2.4 - t * 4.2 * Math.PI, r = 5.2 * (1 - t); pts.push([16.5 + r * Math.cos(a), 12.5 + r * Math.sin(a)]); }
    shell.stroke(pts, 'N').glint(11, 8, 'W', 3);
    return s.draw(body).draw(eyes).draw(shell);
  }],

  ['goldfish', () => {
    const s = scene(S, S, 'B').band(23, 25, 'A');
    s.rows(1, 3, ['.CC.', 'C..C', 'C..C', '.CC.']).rows(5, 0, ['CC', 'CC']).px('C', [1, 9], [23, 2]).px('W', [2, 4]);
    s.rows(2, 17, ['.GG', '.GG', 'GG.', 'GG.', '.GG', '.GG', 'GG.', 'GG.']).rows(21, 19, ['GG.', 'GG.', '.GG', '.GG', 'GG.', 'GG.']);
    const tail = part().poly([[17, 13], [23, 5], [24, 9], [22, 13], [24, 17], [23, 21]], 'Y').outline();
    tail.shade('Y', 'O').line(19, 12, 22, 8, 'O').line(19, 14, 22, 18, 'O');
    const fins = part().poly([[9, 8], [13, 3], [16, 5], [16, 9]], 'Y').poly([[10, 17], [12, 21], [15, 20], [14, 17]], 'Y').outline();
    fins.shade('Y', 'O');
    const body = part().ell(11, 12.5, 7.5, 5.4, 'O').outline();
    body.shade('O', 'R').ell(9, 15, 4, 1.6, 'Y').rows(5, 9, ['WWW', 'KKW', 'KKW']);
    body.px('K', [3, 14], [4, 14]).px('R', [11, 10], [12, 11], [11, 12], [14, 9], [15, 10], [14, 11], [14, 13], [15, 14], [14, 15]).glint(9, 8, 'Y', 2);
    return s.draw(tail).draw(fins).draw(body);
  }],

  ['fly', () => {
    const s = scene(S, S, 'O').dots('Y', 6, 6, { x0: 3, y0: 2 });
    const legs = part().line(9, 10, 5, 9, 'K').line(5, 9, 4, 5, 'K').line(9, 12, 4, 11, 'K').line(4, 11, 1, 13, 'K').line(10, 21, 9, 24, 'K').px('K', [8, 25]).mirror(12.5);
    const abdomen = part().ell(12.5, 18, 4, 5, 'V').outline();
    abdomen.rect(9, 17, 16, 17, 'S').rect(9, 20, 16, 20, 'S');
    const wings = part().poly([[9, 12], [5, 13], [1, 18], [1, 21], [4, 23], [8, 20], [10, 15]], 'W').mirror(12.5).outline();
    wings.shade('W', 'C');
    const thorax = part().ell(12.5, 11.5, 4.2, 3.6, 'S').outline();
    thorax.shade('S', 'V').rect(11, 9, 11, 13, 'V').rect(14, 9, 14, 13, 'V');
    const head = part().ell(9.5, 5.8, 2.2, 2.6, 'R').ell(15.5, 5.8, 2.2, 2.6, 'R').rect(11, 5, 14, 7, 'S').outline();
    head.glint(8, 4, 'M').glint(14, 4, 'M');
    return s.draw(legs).draw(abdomen).draw(wings).draw(thorax).draw(head);
  }],

  ['fishing float', () => {
    const s = scene(S, S, 'C').band(16, 25, 'B');
    s.circ(4.5, 4.5, 2.6, 'Y').cloud(21, 13, 8, 'W');
    for (const [x, y, w] of [[0, 19, 4], [20, 18, 5], [2, 23, 6], [17, 24, 6]]) s.rect(x, y, x + w - 1, y, 'C');
    const line = part().curve([13, 2], [19, 1], [25, 5], 'K');
    const f = part().circ(12.5, 12.5, 6.4, 'W').rect(12, 2, 13, 6, 'R').rect(12, 19, 13, 21, 'S').outline();
    f.where((x, y) => f.get(x, y) === 'W' && y <= 12, 'R').shade('R', 'U').shade('W', 'S').glint(8, 9, 'W', 3).px('Y', [12, 2], [13, 2], [12, 3], [13, 3]);
    f.swap('W', 'C', (x, y) => y >= 18).swap('K', 'V', (x, y) => y >= 18).swap('S', 'C', (x, y) => y >= 18);
    s.draw(line).draw(f);
    return s.rect(3, 17, 9, 17, 'W').rect(16, 17, 22, 17, 'W').rect(6, 20, 19, 20, 'C').rect(9, 22, 16, 22, 'C');
  }],

  ['hedgehog', () => {
    const s = scene(S, S, 'M').dots('W', 6, 6, { x0: 3, y0: 2, y1: 12 }).band(21, 25, 'G');
    s.px('D', [1, 22], [2, 21], [3, 22], [20, 24], [21, 23], [22, 24], [10, 23], [11, 24]);
    const feet = part().rect(8, 20, 10, 21, 'A').rect(16, 20, 18, 21, 'A').outline();
    const quills = part().where((x, y) => {
      const dx = (x - 15) / 8.6, dy = (y - 13.5) / 7.6, a = Math.atan2(dy, dx), saw = Math.abs(((a * 9) / Math.PI) % 2) - 1;
      return dx * dx + dy * dy <= (0.86 + 0.14 * Math.abs(saw)) ** 2 && y <= 19;
    }, 'N').outline();
    quills.px('A', [12, 8], [13, 7], [17, 8], [18, 7], [20, 11], [21, 10], [15, 11], [16, 10], [19, 15], [20, 14], [13, 13], [14, 12], [17, 13]);
    quills.px('K', [14, 9], [15, 8], [19, 9], [20, 8], [17, 16], [18, 15], [21, 13], [22, 12], [14, 16], [15, 15], [11, 11], [12, 10], [21, 17]);
    const face = part().ell(8, 15.5, 4.6, 4, 'A').poly([[5, 13], [1, 16], [5, 18.5]], 'A').rect(5, 19, 20, 19, 'A').outline();
    face.px('K', [1, 16], [2, 16], [1, 15], [7, 14], [7, 15]).px('W', [7, 14]).px('M', [8, 17], [9, 17]).px('K', [4, 18], [5, 18]);
    const ear = part().circ(10.5, 11.5, 1.4, 'A').outline();
    return s.draw(feet).draw(quills).draw(face).draw(ear);
  }],

  ['bulrushes', () => {
    const s = scene(S, S, 'C').circ(13, 11, 8, 'Y').band(22, 25, 'B');
    s.rect(0, 24, 3, 24, 'C').rect(14, 25, 17, 25, 'C').rect(21, 23, 25, 23, 'C').rect(7, 23, 10, 23, 'C');
    const stalks = part().rect(12, 12, 12, 25, 'G').rect(13, 12, 13, 25, 'D').rect(5, 15, 5, 25, 'G').rect(6, 15, 6, 25, 'D').rect(19, 13, 19, 25, 'G').rect(20, 13, 20, 25, 'D');
    const leaves = part();
    const leaf = (a, b, c) => leaves.curve([a[0] + 1, a[1]], [b[0] + 1, b[1]], [c[0] + 1, c[1]], 'D').curve(a, b, c, 'G');
    leaf([9, 25], [10, 17], [8, 13]); leaf([16, 25], [15, 18], [17, 15]); leaf([2, 25], [3, 19], [0, 16]); leaf([23, 25], [22, 18], [24, 14]);
    const heads = part().rrect(11, 3, 14, 12, 1, 'N').rrect(4, 8, 7, 15, 1, 'N').rrect(18, 5, 21, 13, 1, 'N').rect(12, 1, 13, 2, 'N').rect(5, 6, 6, 7, 'N').rect(19, 3, 20, 4, 'N').outline();
    heads.px('A', [11, 4], [11, 5], [11, 6], [12, 3], [4, 9], [4, 10], [5, 8], [18, 6], [18, 7], [19, 5]);
    return s.draw(stalks).draw(leaves).draw(heads);
  }],

  ['turtle', () => {
    const s = scene(S, S, 'Y').band(21, 25, 'B');
    s.rect(0, 23, 3, 23, 'W').rect(20, 24, 24, 24, 'W').circ(3.5, 4, 2.4, 'W').rect(1, 5, 7, 6, 'W');
    const rock = part().ell(11.5, 22, 10.5, 2.6, 'S').outline();
    rock.px('W', [4, 21], [5, 20], [6, 20]);
    const limbs = part().rect(4, 16, 7, 19, 'G').rect(13, 16, 16, 19, 'G').poly([[3, 13], [0, 15], [3, 15]], 'G');
    limbs.circ(21, 10.5, 2.9, 'G').rect(18, 11, 20, 15, 'G').outline();
    limbs.shade('G', 'D').rect(21, 9, 21, 10, 'K').px('W', [21, 9]).px('K', [21, 12], [22, 12], [23, 11]);
    const shell = part().ell(10.5, 15, 8.5, 9, 'O').rect(0, 16, 25, 25, '.').outline();
    shell.edge('O', 'N', 'br', { against: 'K' }).rect(2, 13, 19, 13, 'N');
    shell.line(8, 8, 13, 8, 'N').line(8, 8, 6, 12, 'N').line(13, 8, 15, 12, 'N').line(8, 8, 7, 6, 'N').line(13, 8, 14, 6, 'N').glint(5, 9, 'Y', 2);
    return s.draw(rock).draw(limbs).draw(shell);
  }],

  ['kingfisher', () => {
    const s = scene(S, S, 'A').dots('W', 6, 6, { x0: 2, y0: 2 });
    const branch = part().rect(0, 21, 25, 22, 'N').outline();
    branch.px('A', [2, 21], [3, 21], [4, 21], [17, 21], [18, 21], [22, 21]);
    const tail = part().poly([[16, 17], [22, 23], [19, 24], [14, 19]], 'B').outline();
    tail.shade('B', 'V');
    const bird = part().circ(11, 8, 4.6, 'B').ell(13.5, 14, 5.5, 6, 'B').outline();
    bird.where((x, y) => bird.get(x, y) === 'B' && ((x - 11) / 4.2) ** 2 + ((y - 15.5) / 5) ** 2 <= 1, 'O');
    bird.rect(10, 9, 12, 10, 'O').rect(8, 11, 10, 12, 'W').px('W', [13, 10], [14, 10], [14, 11]);
    bird.shade('B', 'V').edge('O', 'N', 'b', { against: 'K' }).px('C', [10, 4], [12, 5], [9, 5], [13, 7], [11, 6], [16, 12], [17, 14], [16, 16], [18, 16], [14, 5]);
    bird.px('K', [9, 7], [9, 8]).px('W', [9, 7]);
    const beak = part().poly([[7, 6], [0, 9], [7, 10]], 'K');
    const feet = part().px('O', [11, 20], [12, 20], [14, 20], [15, 20]).outline();
    return s.draw(tail).draw(branch).draw(feet).draw(bird).draw(beak);
  }],

  ['newt', () => {
    const s = scene(S, S, 'S');
    s.ell(22, 3, 5, 3.5, 'G').ell(23, 4, 4, 2.5, 'D').ell(2, 23, 4.5, 3, 'G').ell(1, 24, 3.5, 2, 'D');
    s.px('W', [3, 16], [4, 16], [20, 16], [21, 16], [8, 23], [9, 23], [17, 8], [1, 9]);
    const legs = part();
    tube(legs, [[10, 7], [12, 4]], 1, 1, 'O'); tube(legs, [[9, 8], [6, 11]], 1, 1, 'O');
    tube(legs, [[15, 15], [18, 13]], 1, 1, 'O'); tube(legs, [[12, 16], [9, 18]], 1, 1, 'O');
    legs.rows(11, 1, ['O.O', 'OOO', '.OO']).rows(3, 11, ['.OO.', 'OOO.', 'O.O.']).rows(18, 11, ['.O.O', 'OOOO', '.O.O']).rows(6, 18, ['.OOO', 'OOO.', 'O.O.']).outline();
    const body = part();
    tube(body, bez([6, 5], [12, 6], [13, 12]), 2.3, 2.4, 'O'); tube(body, bez([13, 12], [14, 16], [14, 18]), 2.4, 2, 'O');
    tube(body, bez([14, 18], [14, 24], [20, 22]), 2, 1.1, 'O'); tube(body, bez([20, 22], [23, 21], [23, 17]), 1.1, 0.5, 'O');
    tilt(body, 5.5, 5, 3, 2.6, 30, 'O').outline();
    body.shade('O', 'R').px('Y', [9, 6], [11, 8], [13, 10], [13, 13], [14, 16], [14, 19], [16, 22], [19, 22]);
    body.px('K', [3, 5], [6, 2]).px('W', [4, 4]);
    return s.draw(legs).draw(body);
  }],

  ['mossy log', () => {
    const s = scene(S, S, 'Y').band(21, 25, 'G');
    s.px('D', [1, 22], [2, 21], [3, 22], [22, 23], [23, 22], [24, 23], [10, 24], [11, 23], [12, 24]).circ(21, 4, 2.4, 'W').rect(17, 5, 24, 6, 'W');
    const log = part().rrect(2, 9, 19, 20, 3, 'N').outline();
    log.edge('N', 'K', 'b', { against: 'K' }).rect(4, 15, 8, 15, 'K').rect(10, 17, 14, 17, 'K').rect(5, 18, 7, 18, 'K').rect(11, 13, 13, 13, 'K').px('A', [3, 13], [3, 14], [4, 12]);
    const end = part().ell(19, 14.5, 4.4, 5.8, 'A').outline();
    end.ell(19, 14.5, 3.2, 4.4, 'N').ell(19, 14.5, 2.4, 3.4, 'K').px('W', [18, 14], [18, 15], [20, 14], [20, 15]).px('A', [16, 11], [17, 10]);
    const moss = part().rrect(2, 8, 15, 10, 1, 'G');
    for (const [x, y, r] of [[4, 8, 2], [8, 7.5, 2.4], [12, 8, 2], [14.5, 8.5, 1.6], [5, 11, 1.4], [10, 11.5, 1.6], [13.5, 11, 1.2]]) moss.circ(x, y, r, 'G');
    moss.outline().shade('G', 'D').px('M', [4, 7], [9, 6], [13, 8], [7, 9], [11, 9], [3, 10]);
    return s.draw(log).draw(end).draw(moss);
  }],

  ['swan', () => {
    const s = scene(S, S, 'V').band(19, 25, 'B');
    s.circ(21, 4.5, 2.6, 'Y').circ(20, 3.8, 2.2, 'V').px('W', [2, 2], [13, 1], [16, 6], [1, 10], [24, 9], [13, 7]);
    for (const [x, y, w] of [[1, 21, 4], [20, 22, 5], [8, 24, 6], [0, 25, 3], [17, 20, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    const swan = part().rows(0, 3, [
      '......WWWW................',
      '....OWWWWWW...............',
      '..OOOWWWWWW...............',
      '...OO...WWW...............',
      '........WWW...............',
      '........WWW...............',
      '.......WWW................',
      '......WWW.........WWW.....',
      '......WWW......WWWWWWWW...',
      '......WWWW..WWWWWWWWWWWW..',
      '......WWWWWWWWWWWWWWWWWWW.',
      '.....WWWWWWWWWWWWWWWWWWW..',
      '.....WWWWWWWWWWWWWWWWWWW..',
      '.....WWWWWWWWWWWWWWWWWW...',
      '......WWWWWWWWWWWWWWWW....',
      '.......WWWWWWWWWWWWWW.....',
    ]).outline();
    swan.edge('W', 'S', 'br', { against: 'K' }).px('K', [5, 4], [5, 5], [7, 4]);
    swan.px('S', [11, 14], [11, 15], [12, 16], [13, 17], [14, 17], [15, 17], [16, 17], [17, 17], [18, 16], [19, 16], [20, 15], [21, 14], [17, 12], [18, 13], [19, 13], [20, 12], [15, 14], [16, 15], [17, 15]);
    return s.draw(swan).rect(4, 20, 22, 20, 'C').rect(7, 22, 18, 22, 'S');
  }],

  ['nest', () => {
    const s = scene(S, S, 'Y').dots('W', 6, 6, { x0: 2, y0: 2, y1: 9 });
    const branch = part().rect(0, 22, 25, 23, 'N').outline();
    branch.px('A', [1, 22], [2, 22], [12, 22], [13, 22], [22, 22]);
    const leaves = blade(blade(part(), 0, 21, 4, 13, 4.4, 'G'), 25, 21, 21, 13, 4.4, 'G').outline();
    const back = part().ell(12.5, 13, 10, 2.8, 'K');
    const egg = (x) => { const e = part().ell(x, 10.5, 3, 4, 'C').outline(); return e.shade('C', 'B').glint(Math.round(x - 2), 8, 'W', 3); };
    const front = part().where((x, y) => {
      const u = (x - 12.5) / 10.6, v = (y - 14.5) / 7;
      return u * u + v * v <= 1 && y >= 13 + 2.6 * Math.sqrt(Math.max(0, 1 - ((x - 12.5) / 10) ** 2));
    }, 'N').px('N', [1, 12], [0, 11], [24, 12], [25, 11], [2, 13], [23, 13]).outline();
    front.px('A', [5, 17], [6, 16], [7, 16], [11, 18], [12, 18], [13, 19], [17, 17], [18, 16], [19, 16], [8, 20], [9, 20], [15, 20], [20, 18]);
    front.px('K', [4, 16], [5, 15], [8, 18], [9, 17], [14, 17], [15, 16], [16, 19], [17, 19], [20, 15], [21, 15], [11, 20], [12, 20]);
    return s.draw(branch).draw(leaves).draw(back).draw(egg(6.5)).draw(egg(18.5)).draw(egg(12.5)).draw(front);
  }],

  ['fishing net', () => {
    const s = scene(S, S, 'G');
    s.px('D', [2, 2], [3, 3], [4, 2], [21, 23], [22, 24], [23, 23], [2, 12], [3, 13], [4, 12], [9, 23], [10, 24], [11, 23]);
    const pole = part();
    sausage(pole, 0.5, 24.5, 8, 8.5, 0.9, 'A');
    pole.outline().edge('A', 'N', 'r', { against: 'K' }).px('N', [2, 20], [3, 20], [4, 16], [5, 16], [6, 12], [7, 12]);
    const bag = part().ell(15.5, 7, 7.4, 15.4, 'W').rect(0, 0, 25, 6, '.');
    bag.where((x, y) => bag.get(x, y) === 'W' && ((x + y) % 4 === 0 || (((x - y) % 4) + 4) % 4 === 0), 'S').outline();
    const fish = part().rows(12, 13, ['.OOO..O', 'OOOOOOO', 'OOOOOOO', '.OOO..O']).outline();
    fish.px('K', [13, 14]).px('R', [18, 13], [18, 16], [17, 14], [17, 15], [16, 13], [14, 16], [15, 16]);
    const hoop = part().ell(15.5, 7, 8.2, 3.2, 'S').ell(15.5, 7, 6.6, 1.7, 'W').outline();
    hoop.where((x, y) => hoop.get(x, y) === 'W' && (x + y) % 2 === 0, 'S').px('W', [9, 5], [10, 4], [11, 4]);
    return s.draw(pole).draw(bag).draw(fish).draw(hoop);
  }],

  ['otter', () => {
    const s = scene(S, S, 'B');
    for (const [x, y, w] of [[0, 4, 4], [21, 3, 4], [1, 13, 3], [22, 12, 3], [0, 21, 5], [20, 23, 5], [8, 25, 6]]) s.rect(x, y, x + w - 1, y, 'C');
    s.px('W', [3, 8], [22, 8], [2, 17], [23, 18]);
    const tail = part();
    tube(tail, bez([15, 21], [21, 23], [23, 16]), 2, 1, 'N').outline();
    const feet = part().ell(9, 22.5, 1.8, 2, 'N').ell(16, 22.5, 1.8, 2, 'N').outline();
    feet.px('K', [9, 22], [16, 22]);
    const body = part().ell(12.5, 16, 5.6, 6.6, 'N').outline();
    body.ell(12.5, 16.5, 3.6, 5, 'A');
    const shell = part().ell(12.5, 15, 2.6, 2.2, 'M').outline();
    shell.px('W', [11, 14], [12, 14], [13, 16], [14, 15]);
    const arms = part().ell(8.5, 14.5, 2, 1.5, 'N').ell(16.5, 14.5, 2, 1.5, 'N').outline();
    const head = part().circ(8, 3.5, 1.5, 'N').circ(17, 3.5, 1.5, 'N').circ(12.5, 6.5, 5, 'N').outline();
    head.ell(12.5, 8.5, 3, 2.2, 'A').px('K', [12, 7], [13, 7], [10, 5], [10, 6], [15, 5], [15, 6], [12, 9], [13, 9]).px('W', [10, 5], [15, 5]);
    head.px('A', [8, 3], [17, 3]).px('W', [7, 8], [8, 9], [17, 9], [18, 8]);
    return s.draw(tail).draw(feet).draw(body).draw(arms).draw(shell).draw(head);
  }],

  ['heron', () => {
    const s = scene(S, S, 'P').band(20, 25, 'B');
    s.circ(20.5, 5, 3, 'Y').px('W', [2, 9], [23, 12], [3, 14]);
    for (const [x, y, w] of [[0, 22, 4], [19, 21, 6], [3, 24, 5], [16, 25, 5]]) s.rect(x, y, x + w - 1, y, 'C');
    const legs = part().rect(13, 16, 13, 22, 'Y').rect(16, 16, 16, 18, 'Y').px('Y', [17, 19], [16, 20], [16, 21], [16, 22]);
    const bird = part();
    tilt(bird, 14.5, 13, 5.6, 3.6, 22, 'S');
    bird.poly([[17, 13], [22, 17], [18, 17]], 'S');
    tube(bird, [...bez([10.5, 12], [6, 10.5], [9.5, 7.5]), ...bez([9.5, 7.5], [11.5, 5.5], [9, 4])], 1.3, 1.1, 'W').circ(8.8, 3.8, 1.9, 'W');
    bird.poly([[7, 3], [0.5, 4.5], [7, 5.4]], 'Y').outline();
    bird.shade('S', 'V').px('K', [8, 3], [10, 2], [11, 2], [12, 3], [13, 4]).px('W', [11, 12], [11, 13], [12, 14], [10, 13]);
    bird.px('V', [15, 12], [16, 13], [17, 14], [18, 15], [14, 12], [19, 16], [16, 12], [17, 13], [18, 14]);
    s.draw(legs).draw(bird);
    return s.rect(11, 21, 15, 21, 'C').rect(15, 23, 18, 23, 'C');
  }],

  ['frog on a lily pad', () => {
    const s = scene(S, S, 'B');
    for (const [x, y, w] of [[0, 3, 4], [21, 2, 4], [1, 10, 3], [22, 9, 3], [0, 25, 4], [20, 25, 5]]) s.rect(x, y, x + w - 1, y, 'C');
    const pad = part().ell(12.5, 20.5, 12, 4.4, 'D');
    pad.poly([[20, 20], [26, 21], [26, 25]], '.').outline();
    pad.px('G', [3, 22], [4, 23], [5, 23], [6, 24], [7, 24], [2, 21]);
    const fluff = (l, cx, cy, rx, ry, a0, a1, step) => { for (let a = a0; a <= a1; a += step) l.circ(cx + rx * Math.cos((a * Math.PI) / 180), cy + ry * Math.sin((a * Math.PI) / 180), 1.6, 'G'); return l; };
    const hind = part().ell(5, 17.5, 3, 2.8, 'G').ell(3.5, 20.3, 2.6, 0.9, 'G').mirror(12.5).outline();
    hind.shade('G', 'D');
    const body = fluff(part().ell(12.5, 16, 6.6, 5, 'G'), 12.5, 16, 6.6, 5, 20, 160, 28).outline();
    body.shade('G', 'D').ell(12.5, 17, 4, 3.2, 'Y');
    const front = part().ell(9.5, 21, 1.9, 1, 'G').mirror(12.5).outline();
    const head = fluff(part().ell(12.5, 9.5, 7.6, 4.8, 'G').circ(8, 5, 3, 'G').circ(17, 5, 3, 'G'), 12.5, 9.5, 7.6, 4.8, -10, 190, 25);
    head.rows(11, 3, ['..G.', '.GG.', 'GGGG']).outline();
    head.shade('G', 'D').circ(8, 5, 1.9, 'W').circ(17, 5, 1.9, 'W').rect(8, 5, 8, 6, 'K').rect(17, 5, 17, 6, 'K');
    head.arc(12.5, 9, 4.5, 2.6, 20, 160, 'K').rect(5, 10, 6, 10, 'M').rect(19, 10, 20, 10, 'M');
    const bloom = part().rows(19, 15, ['.M.M.', 'MMMMM', '.MMM.']).outline();
    bloom.px('W', [21, 16]);
    return s.draw(pad).draw(hind).draw(body).draw(front).draw(head).draw(bloom);
  }],
];
