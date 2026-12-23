// Tiggle Taggle?, part two: stretched out of shape. 44 x 44. Things that are far too long, drawn in
// bath-time colours that are not quite right. Ends on the impostor himself.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one piece on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// Slides every column of a layer down by fn(x) pixels: a clean way to tilt a boxy thing.
const slope = (l, fn) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, y + Math.round(fn(x)), l.g[y][x]);
  return out;
};

// Keeps only the cells of `l` that lie over a filled cell of `on` (not its outline).
const clip = (l, on) => l.where((x, y) => l.get(x, y) !== null && (on.get(x, y) === null || on.get(x, y) === 'K'), '.');

// A fat smooth line through the points (a Catmull-Rom spline), t pixels thick.
const tube = (l, pts, c, t) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, f = (a, b, d, e) => 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u);
      l.dab(f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), c, t);
    }
  }
  return l;
};

export const pictures = [
  ['long-armed gibbon', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 13 });
    [[2, 1, 25], [10, 2, -20], [19, 1, 15], [28, 2, -15], [36, 1, 20], [43, 2, -25]].forEach(([x, y, a]) => rell(s, x, y, 5, 2.4, a, 'D'));
    s.curve([3, 8], [0, 17], [4, 26], 'D').px('D', [1, 12], [3, 18], [1, 22], [5, 26], [5, 27]).curve([41, 8], [43, 22], [39, 33], 'D').px('D', [40, 14], [43, 20], [40, 27], [38, 33], [38, 34]);
    s.rows(4, 30, ['P.P', 'PPP', 'P.P']).px('W', [5, 31]).rows(35, 21, ['P.P', 'PPP', 'P.P']).px('W', [36, 22]);
    const br = part();
    capsule(br, -2, 6.5, 45, 5.5, 1.7, 'N');
    br.outline().edge('N', 'U', 'b', { against: 'K' }).edge('N', 'A', 't', { against: 'K' });
    const ban = part().rows(38, 9, ['.YY..', 'YYYY.', 'YYYYY', 'YY.YY', 'Y..YY', '....Y']).px('N', [40, 8]).outline();
    ban.px('O', [41, 11], [42, 12], [42, 13], [38, 12], [38, 13]);
    const g = part();
    capsule(g, 16.5, 25, 9, 8, 1.2, 'O');
    capsule(g, 26.5, 25, 34, 8, 1.2, 'O');
    g.circ(9, 6.5, 2.1, 'O').circ(34, 6.5, 2.1, 'O').ell(21.5, 29.5, 5.5, 6.5, 'O').circ(21.5, 20, 4.8, 'O');
    capsule(g, 18, 34, 14.5, 37.5, 1.3, 'O');
    capsule(g, 14.5, 37.5, 16.5, 41, 1.3, 'O');
    capsule(g, 25, 34, 28.5, 37.5, 1.3, 'O');
    capsule(g, 28.5, 37.5, 26.5, 41, 1.3, 'O');
    g.outline();
    g.edge('O', 'N', 'br', { against: 'K' });
    g.ell(21.5, 20.5, 3.7, 3.4, 'W').ell(21.5, 21, 2.7, 2.4, 'A').px('K', [20, 20], [23, 20], [21, 22], [22, 22]).ell(21.5, 30, 2.6, 3.6, 'A');
    return s.draw(br).draw(ban).draw(g);
  }],

  ['wacky inflatable tube man', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 25, 11, 'W').cloud(38, 30, 12, 'W');
    s.curve([0, 1], [21, 7], [43, 1], 'K');
    for (const [x, c] of [[3, 'Y'], [9, 'P'], [15, 'G'], [27, 'G'], [33, 'P'], [39, 'Y']]) { const u = x / 43, y = Math.round(1 + 12 * u * (1 - u)) + 1; s.rect(x - 1, y, x + 1, y + 1, c).px(c, [x, y + 2]); }
    s.band(38, 43, 'S').band(38, 38, 'W');
    for (let x = 2; x < S; x += 10) s.rect(x, 41, x + 4, 41, 'W');
    const fan = part().rrect(13, 35, 30, 41, 1, 'B').outline();
    fan.shade('B', 'V').rect(15, 37, 28, 37, 'V').rect(15, 39, 28, 39, 'V').px('C', [14, 35], [15, 35], [16, 35]);
    const b = tube(part(), [[21.5, 34], [19.5, 30], [18, 25], [20.5, 20], [24, 15.5], [24.5, 10], [24, 5]], 'R', 7);
    tube(b, [[19, 20], [13, 18], [9, 12], [5, 7]], 'R', 3);
    tube(b, [[26, 15], [32, 17], [36, 12], [40, 15]], 'R', 3);
    for (let x = 21; x <= 27; x++) b.rect(x, x % 2 ? 0 : 1, x, 3, x % 2 ? 'Y' : 'O');
    b.rect(4, 4, 6, 5, 'Y').rect(40, 16, 42, 17, 'Y').px('O', [5, 4], [41, 17]);
    b.outline();
    b.edge('R', 'U', 'r', { against: 'K' }).edge('R', 'M', 'l', { against: 'K' });
    b.rect(22, 7, 23, 8, 'W').rect(25, 7, 26, 8, 'W').px('K', [23, 8], [26, 8], [22, 10], [23, 11], [24, 11], [25, 11], [26, 10]);
    return s.draw(b).draw(fan);
  }],

  ['trombone at full stretch', () => {
    const s = scene(S, S, 'R').dots('U', 8, 8, { x0: 3, y0: 3, y1: 36 });
    s.band(38, 43, 'N').band(38, 38, 'A').px('A', [5, 41], [6, 41], [7, 41], [30, 42], [31, 42], [20, 40], [21, 40]);
    const note = (x, y, c) => s.rect(x, y, x, y + 4, c).rect(x - 2, y + 4, x, y + 5, c).px(c, [x + 1, y], [x + 2, y + 1]);
    note(38, 2, 'W'); note(41, 14, 'C'); note(37, 17, 'W');
    const t = part().rrect(1, 12, 7, 32, 3, 'Y').rrect(3, 14, 7, 30, 2, '.');
    t.rect(5, 12, 20, 13, 'Y').rect(5, 31, 30, 32, 'S').rect(9, 25, 30, 26, 'S').rect(7, 25, 9, 26, 'S').rect(4, 24, 6, 27, 'S');
    t.rrect(34, 25, 42, 32, 3, 'Y').rrect(34, 27, 40, 30, 1, '.').rect(26, 25, 36, 26, 'Y').rect(26, 31, 36, 32, 'Y');
    t.rect(12, 14, 13, 24, 'Y').rect(15, 27, 16, 30, 'S').rect(32, 27, 33, 30, 'Y');
    t.poly([[19, 12], [24, 11], [28, 8], [31, 3], [31, 22], [28, 17], [24, 14], [19, 13]], 'Y').ell(32, 12.5, 2, 9.6, 'O');
    t.outline();
    t.edge('Y', 'O', 'b', { against: 'K' }).edge('S', 'V', 'b', { against: 'K' }).ell(32, 12.5, 1, 7.6, 'N');
    t.px('W', [25, 11], [26, 10], [27, 9], [28, 8], [8, 12], [9, 12], [10, 12], [1, 16], [1, 17], [1, 18], [28, 25], [29, 25], [30, 25], [12, 25], [13, 25]);
    return s.draw(t);
  }],

  ['stretch limousine', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 2], [22, 3], [28, 1], [41, 3], [9, 7], [33, 6], [25, 8]).twinkle(5, 5, 'Y').twinkle(30, 3, 'Y');
    s.circ(13.5, 5.5, 3.5, 'W').circ(15, 4.5, 3, 'V');
    // the town at night
    const town = [[0, 5, 13, 'P'], [6, 10, 9, 'B'], [11, 17, 15, 'P'], [18, 23, 7, 'B'], [24, 29, 12, 'P'], [30, 34, 16, 'B'], [35, 39, 10, 'P'], [40, 43, 14, 'B']];
    for (const [x0, x1, y, c] of town) {
      s.rect(x0, y, x1, 33, c);
      for (let yy = y + 2; yy < 22; yy += 3) for (let x = x0 + 1; x < x1; x += 2) s.px((x * 7 + yy * 3) % 5 === 0 ? 'Y' : (x * 7 + yy * 3) % 5 === 3 ? 'O' : c, [x, yy]);
    }
    s.band(33, 43, 'S').band(33, 33, 'W').rect(3, 37, 40, 38, 'V');
    for (let x = 1; x < S; x += 9) s.rect(x, 41, x + 4, 41, 'Y');
    const car = part().rrect(1, 24, 42, 33, 3, 'W').poly([[5, 24], [9, 16], [32, 16], [38, 24]], 'W').outline();
    car.shade('W', 'S');
    car.poly([[7, 22], [9, 18], [9, 22]], 'V').poly([[31, 18], [33, 18], [36, 22], [31, 22]], 'V');
    for (let x = 11; x <= 27; x += 4) car.rect(x, 18, x + 2, 22, 'V').px('C', [x + 1, 18], [x, 19]);
    car.px('C', [32, 18], [31, 19], [8, 20]).px('R', [19, 20], [21, 20]);
    car.rect(2, 28, 41, 28, 'S').rect(14, 24, 14, 31, 'S').rect(22, 24, 22, 31, 'S').rect(30, 24, 30, 31, 'S').px('K', [16, 26], [17, 26], [24, 26], [25, 26], [32, 26], [33, 26]);
    car.where((x, y) => x >= 41 && y >= 25 && y <= 27 && 'WS'.includes(car.get(x, y) || '-'), 'Y').where((x, y) => x <= 2 && y >= 25 && y <= 27 && 'WS'.includes(car.get(x, y) || '-'), 'R');
    car.px('O', [40, 29], [41, 29], [2, 29], [3, 29]);
    car.line(4, 23, 2, 17, 'K').rect(40, 19, 40, 23, 'K').rows(37, 19, ['RRR', 'RR.']);
    const wh = part().circ(9.5, 34, 3.4, 'K').circ(34.5, 34, 3.4, 'K').circ(9.5, 34, 2, 'S').circ(34.5, 34, 2, 'S').px('W', [9, 33], [34, 33]).px('K', [10, 34], [35, 34]);
    return s.draw(car).draw(wh);
  }],

  ['very long sausage dog', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(36, 43, 'P').band(36, 36, 'V');
    // somebody is watching through the window
    const win = part().rect(9, 2, 22, 12, 'W').outline();
    win.rect(10, 3, 15, 11, 'C').rect(17, 3, 21, 11, 'C').rows(17, 8, ['GG.GG', 'RK.RK', 'GGGGG', 'GGGGG']).px('W', [11, 4], [12, 4], [11, 5], [18, 4]);
    const tail = part().curve([5, 25], [1, 21], [3, 14], 'N').curve([6, 25], [2, 21], [4, 14], 'N').outline();
    const far = part().rect(11, 32, 13, 38, 'U').rect(24, 32, 26, 38, 'U').outline();
    const d = part();
    capsule(d, 8, 27, 31, 27, 5.5, 'N');
    d.circ(31, 26, 6, 'N').rect(5, 31, 8, 38, 'N').rect(28, 31, 31, 38, 'N').px('N', [9, 38], [32, 38]);
    d.poly([[29, 22], [35, 23], [36, 14], [31, 13]], 'N').circ(35, 16.5, 5, 'N').poly([[36, 15], [42, 18], [42, 20], [41, 21], [36, 21]], 'N');
    d.outline();
    d.edge('N', 'U', 'br', { against: 'K' });
    d.where((x, y) => d.get(x, y) === 'N' && d.get(x, y - 1) === 'K' && y <= 24, 'A');
    // a long stripy jumper
    d.where((x, y) => x >= 10 && x <= 27 && y <= 33 && 'NA'.includes(d.get(x, y) || '-'), 'J').where((x, y) => x >= 10 && x <= 27 && y <= 33 && d.get(x, y) === 'U', 'j');
    d.where((x, y) => d.get(x, y) === 'J', 'R').where((x, y) => d.get(x, y) === 'j', 'U');
    for (let x = 13; x <= 27; x += 6) d.where((xx, y) => xx >= x && xx <= x + 2 && d.get(xx, y) === 'R', 'W').where((xx, y) => xx >= x && xx <= x + 2 && y >= 22 && y <= 33 && d.get(xx, y) === 'U', 'S');
    d.rect(36, 14, 37, 15, 'K').px('W', [36, 14]).px('K', [41, 18], [42, 18], [42, 19], [37, 19], [38, 20], [39, 20], [40, 20], [41, 20]);
    const ear = part();
    rell(ear, 31.5, 18, 2.2, 4.8, 8, 'U');
    ear.outline();
    const bone = part().rows(14, 39, ['WW...WW', 'WWWWWWW', 'WW...WW']).outline();
    bone.px('S', [20, 41], [19, 40], [15, 41]);
    return s.draw(win).draw(tail).draw(far).draw(d).draw(ear).draw(bone);
  }],

  ['giraffe in a tiny tie', () => {
    const s = scene(S, S, 'C');
    s.cloud(8, 11, 13, 'W').cloud(19, 5, 8, 'W');
    s.ell(6, 40, 13, 8, 'P').ell(40, 41, 9, 7, 'P');
    s.band(37, 43, 'G').band(37, 37, 'D').ell(15.5, 42, 11, 1.2, 'D');
    s.px('D', [1, 40], [2, 39], [30, 41], [31, 40], [38, 39], [39, 40]).px('M', [34, 41], [41, 42], [28, 39], [36, 43]).px('W', [33, 39], [42, 39], [26, 42]);
    const tree = part().rect(38, 24, 39, 37, 'N').ell(38.5, 22, 5, 2.6, 'D').outline();
    tree.edge('D', 'G', 't', { against: 'K' }).px('K', [39, 27], [39, 31]);
    s.draw(tree);
    const tail = part().curve([8, 27], [3, 27], [4, 33], 'Y').rect(3, 34, 5, 36, 'N').outline();
    const far = part().rect(12, 32, 13, 41, 'O').rect(22, 32, 23, 41, 'O').rect(12, 40, 13, 41, 'N').rect(22, 40, 23, 41, 'N').outline();
    const g = part().ell(15.5, 29, 8.5, 5, 'Y').rect(8, 31, 9, 41, 'Y').rect(18, 31, 19, 41, 'Y');
    g.poly([[18, 25], [25, 30], [32.5, 9], [28.5, 8]], 'Y');
    g.ell(33, 6.5, 4, 3, 'Y').ell(37.5, 8, 3.2, 2.2, 'A');
    g.rect(31, 2, 31, 3, 'Y').rect(34, 2, 34, 3, 'Y').px('N', [31, 1], [34, 1]);
    g.poly([[29, 5], [26, 3], [27, 6]], 'Y');
    g.where((x, y) => g.get(x, y) === 'Y' && g.get(x - 1, y) === null && x >= 18 && y >= 9 && y <= 24, 'N');
    g.outline();
    g.edge('Y', 'O', 'br', { against: 'K' }).rect(8, 40, 9, 41, 'N').rect(18, 40, 19, 41, 'N');
    const spot = (x, y) => g.px('N', [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    for (const [x, y] of [[13, 26], [9, 28], [12, 30], [16, 28], [20, 27], [16, 32], [21, 31], [29, 11], [27, 13], [28, 16], [25, 18], [23, 25]]) spot(x, y);
    // a collar and a tiny grey tie
    const collar = clip(part().line(19, 20, 28, 24, 'W').line(19, 21, 28, 25, 'W'), g);
    const tie = part().rows(27, 25, ['SSS', '.S.', 'SSS', 'SSS', 'SSS', 'SSS', 'SSS', '.S.']).outline();
    tie.px('W', [27, 27], [27, 28]);
    g.px('K', [33, 5], [33, 6], [39, 7], [36, 9], [37, 9], [38, 9]).px('W', [34, 5]).px('M', [31, 7], [32, 7], [27, 4], [28, 5]);
    return s.draw(tail).draw(far).draw(g).draw(collar).draw(tie);
  }],

  ['stick insect on a twig', () => {
    const s = scene(S, S, 'M');
    s.circ(9.5, 9.5, 8.5, 'Y').dots('W', 8, 8, { x0: 3, y0: 3, only: 'M' });
    const tw = part();
    capsule(tw, -2, 45.5, 45, 22, 1.6, 'N');
    tw.line(4, 41, 2, 33, 'N').outline();
    tw.edge('N', 'U', 'b', { against: 'K' }).edge('N', 'A', 't', { against: 'K' });
    const flower = part().rows(0, 28, ['.WWW.', 'WWYWW', 'WYYYW', 'WWYWW', '.WWW.']).outline();
    const lf = part();
    rell(lf, 35.5, 33.5, 3, 5, -20, 'D');
    rell(lf, 20.5, 40.5, 3, 5, 15, 'D');
    rell(lf, 9, 35.5, 2.4, 4, 30, 'D');
    lf.outline().line(35, 30, 36, 37, 'G').line(21, 37, 20, 43, 'G').line(10, 33, 8, 38, 'G');
    const ty = (x) => Math.round(44.5 - 0.5 * x) - 2;       // the top of the twig at x
    const by = (x) => Math.round(33.5 - 0.5 * x);           // the insect's body at x
    const far = part();
    for (const x of [15, 24]) far.line(x, by(x), x - 1, ty(x - 1), 'D');
    far.line(30, 18, 40, ty(40), 'D');
    const legs = part();
    for (const x of [11, 19]) legs.line(x, by(x), x + 2, by(x) - 5, 'G').line(x + 2, by(x) - 5, x + 1, ty(x + 1), 'G');
    legs.line(29, 19, 36, ty(36), 'G');
    legs.curve([35, 13], [37, 7], [42, 5], 'G').curve([36, 14], [40, 10], [42, 11], 'G').outline();
    const b = part();
    capsule(b, 6, 30.5, 32, 17.5, 1.5, 'G');
    b.circ(34.5, 16, 2.8, 'G').px('G', [4, 32], [3, 33]).outline();
    b.edge('G', 'D', 'b', { against: 'K' });
    b.rect(34, 14, 35, 15, 'W').px('K', [35, 15], [35, 17], [36, 17]);
    const bug = part().rows(24, 27, ['.RRR.', 'RKRKK', 'RRRRK']).outline();
    return s.draw(lf).draw(far).draw(tw).draw(flower).draw(bug).draw(legs).draw(b);
  }],

  ['llama with a woolly neck', () => {
    const s = scene(S, S, 'B');
    s.cloud(34, 9, 13, 'C').cloud(4, 20, 9, 'C');
    for (const [x, y, w] of [[2, 17, 13], [34, 15, 14], [43, 21, 9]]) {
      s.poly([[x - w, 31], [x, y], [x + w, 31]], 'P');
      s.where((xx, yy) => s.get(xx, yy) === 'P' && yy <= y + 3 + ((xx + yy) % 3 === 0 ? 1 : 0) && Math.abs(xx - x) <= 6, 'W');
    }
    s.band(31, 43, 'G').band(31, 31, 'D');
    s.px('D', [2, 35], [3, 34], [9, 40], [10, 39], [40, 36], [41, 35], [38, 41]).px('Y', [5, 38], [12, 35], [41, 39], [6, 42], [37, 34]).px('M', [3, 40], [14, 41], [39, 42], [42, 33]);
    s.ell(27, 42, 11, 1.2, 'D');
    const far = part().rect(24, 34, 26, 41, 'S').rect(29, 34, 31, 41, 'S').rect(24, 40, 26, 41, 'N').rect(29, 40, 31, 41, 'N').outline();
    const l = part().ell(26.5, 29, 10, 5.5, 'W');
    for (let a = 0; a < 360; a += 30) l.circ(26.5 + 10 * Math.cos((a * Math.PI) / 180), 29 + 5.5 * Math.sin((a * Math.PI) / 180), 2.4, 'W');
    l.rect(19, 33, 21, 41, 'W').rect(33, 33, 35, 41, 'W').circ(38, 26.5, 2.2, 'W');
    for (const [x, y] of [[18, 26], [17, 22], [16.2, 18], [15.6, 14], [15, 10.5]]) l.circ(x, y, 3.4, 'W');
    l.ell(13, 7, 4.5, 3.2, 'W').circ(12.5, 4.2, 2, 'W').poly([[14, 5], [14, 1], [16, 4]], 'W').poly([[17, 6], [18, 1], [19, 6]], 'W').ell(8.5, 8.5, 3, 2.2, 'A');
    l.outline();
    l.edge('W', 'S', 'br', { against: 'K' }).rect(19, 40, 21, 41, 'N').rect(33, 40, 35, 41, 'N');
    l.px('K', [12, 6], [12, 7], [11, 5], [6, 8], [7, 10], [8, 10], [9, 10]).px('M', [14, 3], [18, 3], [18, 4], [11, 10], [12, 10]);
    l.px('S', [16, 12], [17, 13], [15, 16], [16, 17], [17, 20], [18, 21], [16, 24], [17, 25], [19, 29], [20, 30], [33, 31], [34, 32], [35, 27], [36, 28], [22, 33], [23, 33], [29, 33], [30, 33]);
    // a bright blanket
    const bl = part().rect(22, 22, 31, 23, 'R').rect(22, 24, 31, 24, 'Y').rect(22, 25, 31, 27, 'P').rect(22, 28, 31, 28, 'Y').rect(22, 29, 31, 30, 'R');
    for (let x = 22; x <= 31; x += 2) bl.px('Y', [x, 31]);
    bl.outline().px('W', [23, 26], [25, 26], [27, 26], [29, 26], [24, 25], [26, 27], [28, 25], [30, 27]);
    return s.draw(far).draw(l).draw(bl);
  }],

  ['bendy bus', () => {
    const s = scene(S, S, 'Y');
    s.cloud(8, 8, 13, 'W').cloud(37, 7, 11, 'W');
    const dy = (x) => (x < 19 ? -(Math.max(x, 1) - 1) / 3 : x > 24 ? -6 + (Math.min(x, 42) - 25) / 3 : -6);
    for (let x = 0; x < S; x++) { const y = 33 + Math.round(dy(x)); s.rect(x, y, x, y + 2, 'S').rect(x, y + 3, x, 43, 'G').px('W', [x, y]).px('D', [x, y + 3]); }
    s.px('D', [3, 40], [4, 39], [12, 42], [13, 41], [30, 42], [31, 41], [39, 40], [40, 39], [21, 36], [22, 35]).px('W', [8, 39], [18, 41], [27, 38], [35, 42], [22, 40]).px('M', [16, 43], [33, 40], [10, 42], [26, 42], [38, 38], [6, 43]);
    const sec = (x0, x1, wins) => {
      const l = part().rrect(x0, 13, x1, 29, 2, 'R').outline();
      l.edge('R', 'U', 'br', { against: 'K' }).rect(x0 + 1, 25, x1 - 1, 25, 'W').rect(x0 + 2, 13, x1 - 2, 13, 'M');
      for (const [a, b] of wins) l.rect(a, 16, b, 22, 'C').px('W', [a, 16], [a, 17], [a + 1, 16]);
      return l;
    };
    const rear = sec(1, 18, [[3, 6], [8, 11], [13, 16]]).rect(1, 26, 2, 27, 'O');
    const front = sec(25, 42, [[27, 30], [32, 35], [37, 41]]).px('Y', [42, 26], [42, 27], [41, 27]).px('O', [41, 23], [42, 23]);
    // the driver has red eyes
    front.rows(37, 18, ['GG.GG', 'RG.GR', 'GGGGG', 'GGGGG', 'GGGGG']);
    const bellows = part().rect(20, 15, 23, 28, 'S').rect(21, 15, 21, 28, 'V').rect(23, 15, 23, 28, 'V').outline();
    const bus = slope(part().draw(bellows).draw(rear).draw(front), dy);
    for (const x of [5.5, 14.5, 29.5, 38.5]) { const y = Math.round(30 + dy(x)); bus.circ(x, y, 3, 'K').rect(Math.floor(x), y - 1, Math.ceil(x), y, 'S'); }
    return s.draw(bus);
  }],

  ['slinky on the stairs', () => {
    const s = scene(S, S, 'W');
    s.where((x) => x % 6 < 2, 'C');
    const pic = part().rect(2, 3, 11, 11, 'Y').outline();
    pic.rect(4, 5, 9, 9, 'P').heart(6.5, 5.5, 4, 'M').px('O', [11, 4], [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10], [11, 11], [10, 11], [9, 11], [8, 11], [7, 11]);
    const st = part().rect(0, 16, 13, 43, 'A').rect(14, 25, 27, 43, 'A').rect(28, 34, 43, 43, 'A').outline();
    st.shade('A', 'N');
    for (const [x0, x1, y] of [[0, 13, 16], [14, 27, 25], [28, 43, 34]]) st.rect(x0, y, x1, y, 'R').rect(x0, y + 1, x1, y + 1, 'U');
    st.px('N', [3, 22], [4, 22], [5, 22], [8, 30], [9, 30], [18, 31], [19, 31], [20, 31], [22, 38], [23, 38], [33, 39], [34, 39], [35, 39], [38, 41], [16, 41], [17, 41]);
    // something lives under the stairs
    st.rrect(4, 33, 11, 43, 3, 'K').rect(6, 37, 7, 38, 'R').rect(9, 37, 10, 38, 'R').px('W', [6, 37], [9, 37]);
    // the spring: a fat band along an arch, with a dark line between each coil
    const pts = [];
    for (let y = 24; y > 20; y -= 0.25) pts.push([19, y, -1, 0]);
    for (let a = 180; a <= 360; a += 1) { const r = (a * Math.PI) / 180; pts.push([27 + 8 * Math.cos(r), 20 + 13 * Math.sin(r), Math.cos(r), Math.sin(r)]); }
    for (let y = 20; y <= 33; y += 0.25) pts.push([35, y, 1, 0]);
    const sp = part();
    for (const [x, y] of pts) sp.dab(x, y, 'W', 8.6);
    sp.where((x, y) => {
      if (sp.get(x, y) !== 'W') return false;
      let best = 1e9, o = 0;
      for (const [px, py, nx, ny] of pts) { const d = (x - px) ** 2 + (y - py) ** 2; if (d < best) { best = d; o = (x - px) * nx + (y - py) * ny; } }
      return o <= -1.4;
    }, 'S');
    let len = 0, next = 1.5;
    for (let i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (len < next) continue;
      next += 3;
      const [x, y, nx, ny] = pts[i], cut = part().line(x - nx * 5, y - ny * 5, x + nx * 5, y + ny * 5, 'V');
      sp.where((xx, yy) => cut.get(xx, yy) && sp.get(xx, yy) !== null, 'V');
    }
    sp.outline();
    return s.draw(pic).draw(st).draw(sp);
  }],

  ['one very long noodle', () => {
    const s = scene(S, S, 'P').dots('V', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.band(38, 43, 'A').band(38, 38, 'N').px('N', [3, 41], [4, 41], [5, 41], [33, 42], [34, 42], [38, 40], [39, 40]);
    s.curve([7, 20], [3, 16], [7, 12], 'W').curve([7, 12], [10, 9], [7, 5], 'W').curve([36, 21], [39, 18], [36, 14], 'W');
    const cx = 21.5;
    const bowl = part().where((x, y) => y >= 27 && ((x - cx) / 17) ** 2 + ((y - 27) / 12) ** 2 <= 1, 'W').ell(cx, 27, 17, 2.6, 'W').rect(16, 39, 27, 41, 'W').outline();
    bowl.shade('W', 'S', { depth: 2 });
    bowl.where((x, y) => 'WS'.includes(bowl.get(x, y) || '-') && y >= 31 && y <= 32, 'B').where((x, y) => 'WS'.includes(bowl.get(x, y) || '-') && y === 35 && x % 4 < 2, 'R');
    bowl.ell(cx, 26.5, 15, 1.7, 'O').px('W', [7, 29], [8, 30], [7, 30]);
    const mound = part().ell(cx, 23.5, 11.5, 4.5, 'Y').outline();
    mound.shade('Y', 'O');
    for (const [x, y, a, b, a0, a1] of [[14, 25, 4, 3, 190, 350], [21.5, 26, 5, 3, 185, 355], [29, 25, 4, 3, 190, 350], [17, 22.5, 4, 2, 200, 340], [26, 22.5, 4, 2, 200, 340]]) mound.arc(x, y, a, b, a0, a1, 'O');
    // the noodle that would not end
    const nd = part();
    for (let y = 22; y >= 4; y -= 0.5) { const x = Math.round(20.5 + 3 * Math.sin((y - 5) * 0.75)); nd.px('Y', [x, Math.round(y)], [x + 1, Math.round(y)]).px('O', [x + 2, Math.round(y)]); }
    nd.outline();
    const ch = part().line(18, 3, 43, -1, 'A').line(18, 4, 43, 0, 'N').line(17, 7, 43, 3, 'A').line(17, 8, 43, 4, 'N').outline();
    const hand = part().circ(41.5, 2.5, 4, 'G').outline();
    hand.shade('G', 'D').px('K', [39, 2], [39, 4]);
    const egg = part().ell(12.5, 23, 3.4, 2.6, 'W').outline();
    egg.circ(12.5, 23, 1.4, 'O').px('Y', [12, 22]).px('S', [15, 24], [14, 25]);
    const swirl = part().circ(30.5, 22.5, 2.8, 'W').outline();
    swirl.px('M', [30, 21], [31, 21], [32, 22], [31, 23], [30, 23], [29, 22], [30, 22]);
    s.draw(bowl).draw(mound).draw(nd).draw(egg).draw(swirl).draw(ch).draw(hand);
    return s.px('G', [17, 21], [18, 21], [24, 24], [25, 24], [21, 26], [22, 26], [26, 21], [16, 25]);
  }],

  ['boxing glove on a scissor arm', () => {
    const s = scene(S, S, 'W');
    s.where((x, y) => Math.floor(((Math.atan2(y - 20.5, x - 36.5) + Math.PI) / Math.PI) * 9) % 2 === 0, 'Y');
    s.band(32, 43, 'A').band(32, 32, 'N').rect(0, 38, 43, 38, 'N');
    s.rect(14, 9, 24, 9, 'C').rect(19, 11, 29, 11, 'C').rect(14, 30, 26, 30, 'C').rect(20, 28, 30, 28, 'C');
    // someone hides behind the box
    const peep = part().circ(3.5, 9.5, 2.2, 'G').circ(9.5, 9.5, 2.2, 'G').rect(2, 11, 11, 13, 'G').outline();
    peep.rect(3, 9, 4, 10, 'R').rect(9, 9, 10, 10, 'R').px('K', [4, 10], [10, 10]);
    const box = part().rect(1, 14, 12, 31, 'P').outline();
    box.shade('P', 'V', { depth: 2 }).rect(1, 14, 11, 14, 'M').star(6, 22.5, 4.2, 'Y').rect(11, 17, 12, 25, 'K');
    const arm = part();
    const bar = (x0, y0, x1, y1) => arm.line(x0, y0, x1, y1, 'S').line(x0, y0 + 1, x1, y1 + 1, 'V');
    bar(12, 16, 20, 24); bar(12, 24, 20, 16); bar(20, 16, 28, 24); bar(20, 24, 28, 16); bar(28, 16, 32, 20); bar(28, 24, 32, 20);
    arm.outline().px('Y', [16, 20], [24, 20], [20, 16], [20, 25], [28, 16], [28, 25]);
    const gl = part().rrect(33, 13, 42, 25, 4, 'R').ell(35.5, 25.5, 3.6, 2.6, 'R').rect(30, 17, 32, 24, 'W').outline();
    gl.edge('R', 'U', 'br', { against: 'K', depth: 2 }).arc(35.5, 25.5, 3.6, 2.6, 195, 335, 'K').px('M', [35, 15], [36, 14], [35, 16], [36, 15]);
    gl.rect(32, 17, 32, 24, 'S').px('R', [30, 19], [31, 19], [30, 22], [31, 22]);
    return s.draw(peep).draw(box).draw(arm).draw(gl);
  }],

  ['funhouse mirror', () => {
    const s = scene(S, S, 'W');
    s.where((x) => x % 8 < 4, 'P').band(36, 43, 'N').band(36, 36, 'K');
    for (const x of [5, 16, 27, 38]) s.rect(x, 37, x, 43, 'A');
    const fr = part().rrect(6, 3, 31, 41, 4, 'Y').circ(18.5, 2.5, 2.2, 'R').outline();
    fr.shade('Y', 'O', { against: 'K' }).px('W', [18, 2]);
    for (let y = 8; y <= 37; y += 5) fr.px('W', [7, y], [30, y]);
    for (let x = 11; x <= 27; x += 5) fr.px('W', [x, 4], [x, 40]);
    const gl = part().rrect(9, 6, 28, 38, 3, 'C').outline();
    gl.line(11, 14, 14, 11, 'W').line(22, 36, 26, 32, 'W').line(24, 36, 26, 34, 'W');
    // what the mirror makes of him
    const r = tube(part(), [[18.5, 16], [16, 20], [20.5, 25], [16.5, 29.5], [18.5, 33]], 'G', 5);
    r.ell(18.5, 13, 5, 3, 'G').circ(15.6, 9.6, 2.2, 'G').circ(21.4, 9.6, 2.2, 'G');
    r.ell(18.5, 34, 5, 2.4, 'G').rect(13, 36, 16, 36, 'G').rect(21, 36, 24, 36, 'G');
    tube(r, [[14, 21], [11, 24], [12, 29]], 'G', 1);
    tube(r, [[22.5, 25], [25, 27], [24.5, 32]], 'G', 1);
    r.outline();
    r.edge('G', 'D', 'br', { against: 'K' });
    r.rect(15, 9, 16, 10, 'R').rect(21, 9, 22, 10, 'R').px('K', [16, 10], [22, 10], [16, 13], [17, 14], [18, 14], [19, 14], [20, 14], [21, 13]);
    r.px('W', [16, 16], [17, 16], [18, 16], [19, 16], [20, 16]).px('S', [17, 17], [18, 17], [17, 18], [18, 18], [16, 19], [17, 19], [16, 20]);
    // the frog who is looking
    const frog = part().ell(37, 37.5, 5, 4.6, 'G').circ(34.4, 32.4, 2.2, 'G').circ(39.6, 32.4, 2.2, 'G').outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).rect(34, 32, 35, 33, 'W').rect(39, 32, 40, 33, 'W').px('K', [34, 33], [39, 33], [36, 37], [37, 37]);
    return s.draw(fr).draw(gl).draw(r).draw(frog);
  }],

  ['tiny frog, long shadow', () => {
    const s = scene(S, S, 'A');
    s.band(0, 3, 'P').band(4, 8, 'M').band(9, 13, 'O');
    s.rect(22, 2, 32, 2, 'M').rect(26, 3, 38, 3, 'M').rect(28, 6, 40, 6, 'O').rect(33, 7, 43, 7, 'O').rect(0, 7, 3, 7, 'O').rect(24, 10, 36, 10, 'Y').rect(30, 11, 43, 11, 'Y');
    s.where((x, y) => y <= 13 && (x - 8.5) ** 2 + (y - 13.5) ** 2 <= 52, 'Y').where((x, y) => y <= 13 && (x - 8.5) ** 2 + (y - 13.5) ** 2 <= 22, 'W');
    s.rows(22, 5, ['K.K', '.K.']).rows(36, 1, ['K.K', '.K.']);
    s.band(14, 17, 'B').band(18, 18, 'W').px('W', [0, 19], [1, 19], [2, 19], [14, 19], [15, 19], [16, 19], [17, 19], [29, 19], [30, 19], [31, 19], [40, 19], [41, 19]).px('A', [22, 18], [23, 18], [24, 18], [36, 18], [37, 18]);
    s.px('C', [16, 15], [17, 15], [18, 15], [24, 16], [25, 16], [30, 15], [31, 15], [39, 16], [40, 16], [41, 16]).px('Y', [3, 15], [4, 15], [12, 16], [13, 16], [6, 16], [7, 16]);
    s.rows(33, 10, ['..W..', '..WW.', '..WWW', '.....', 'NNNNN', '.NNN.']).px('K', [35, 13]);
    // the shadow has ideas of its own
    const sh = part();
    rell(sh, 16.5, 26.5, 5.5, 3, 30, 'N');
    capsule(sh, 19.5, 28, 33, 34, 1.3, 'N');
    rell(sh, 35.5, 35.5, 3.8, 3, 30, 'N');
    sh.circ(37.2, 39.1, 1.9, 'N').circ(39.5, 35.1, 1.9, 'N').px('R', [37, 39], [38, 39], [39, 35], [40, 35]);
    const frog = part().ell(8.5, 19.5, 5, 3.6, 'G').circ(6, 15.6, 1.9, 'G').circ(11, 15.6, 1.9, 'G').rect(2, 22, 5, 23, 'G').rect(12, 22, 15, 23, 'G').outline();
    frog.edge('G', 'D', 'br', { against: 'K' }).px('W', [5, 15], [10, 15]).px('K', [6, 15], [6, 16], [11, 15], [11, 16], [7, 20], [8, 21], [9, 21], [10, 20]);
    const crab = part().rows(4, 34, ['R.....R', 'RR...RR', '.RRRRR.', 'RRKRKRR', '.RRRRR.', 'R.R.R.R']).outline();
    s.px('W', [20, 40], [28, 23], [12, 31], [41, 28], [24, 42], [33, 41]).px('O', [22, 33], [9, 42], [31, 27], [40, 42]).rows(14, 38, ['.MM.', 'MWMM', '.MM.']);
    return s.draw(sh).draw(frog).draw(crab);
  }],

  ['the impostor', () => {
    const s = scene(S, S, 'C');
    s.where((x, y) => y < 33 && (x % 8 === 3 || y % 8 === 1), 'W');
    s.band(34, 43, 'W').band(33, 33, 'B').ell(19.5, 42, 16, 2.6, 'P').ell(38, 43, 5, 1, 'S');
    s.where((x, y) => y === 43 && s.get(x, y) === 'P', 'V').px('M', [6, 42], [9, 41], [30, 41], [33, 42]);
    const ring = (x, y, r) => s.draw(part().circ(x, y, r, 'C').outline('W').px('W', [Math.round(x - r * 0.4), Math.round(y - r * 0.4)]));
    ring(31, 5, 2); ring(7, 21, 1.5);
    const shelf = part().rect(0, 14, 9, 14, 'S').rect(1, 8, 3, 13, 'P').rect(2, 6, 2, 7, 'W').rect(5, 11, 8, 13, 'M').outline();
    shelf.px('V', [3, 9], [3, 10], [3, 11], [3, 12], [3, 13]).px('W', [5, 11], [6, 11]);
    const tub = part().rrect(-4, 28, 4, 38, 3, 'W').rect(-1, 26, 5, 27, 'W').circ(0.5, 23.5, 2, 'W').circ(3.5, 24, 1.5, 'W').px('Y', [2, 39], [3, 39], [3, 40], [2, 40]).outline();
    tub.shade('W', 'S', { against: 'K' });
    const towel = part().rect(31, 11, 43, 11, 'S').rect(33, 10, 40, 23, 'Y').outline();
    towel.rect(33, 14, 40, 15, 'W').rect(33, 19, 40, 20, 'W').edge('Y', 'O', 'br', { against: 'K' }).px('S', [40, 14], [40, 15], [40, 19], [40, 20]);
    const duck = part().ell(37.5, 39.5, 4.2, 2.8, 'Y').circ(39, 35, 2.4, 'Y').px('Y', [33, 37], [33, 38]).px('O', [42, 35], [42, 36]).outline();
    duck.edge('Y', 'O', 'b', { against: 'K' }).px('K', [40, 34]).px('W', [38, 34]).px('O', [36, 40], [37, 41], [38, 41], [39, 40]);
    // the impostor: nothing odd about him at all
    const f = part().circ(16.4, 2.7, 2.2, 'G').ell(19.5, 5.9, 5.2, 2.7, 'G').rect(18, 8, 19, 27, 'G').ell(19.5, 31, 5, 5, 'G');
    f.rect(15, 34, 17, 41, 'G').rect(13, 41, 17, 42, 'G');
    f.line(16, 27, 10, 31, 'G').rect(10, 31, 10, 35, 'G').rows(9, 36, ['GGG', 'GGG', 'G.G']);
    f.mirror(19.5).outline();
    f.edge('G', 'D', 'br', { against: 'K' }).rect(18, 10, 18, 24, 'Y').px('Y', [16, 31], [16, 32]).px('K', [15, 37], [22, 37]);
    f.line(15, 28, 10, 31, 'G').rect(10, 31, 10, 35, 'G').line(24, 28, 29, 31, 'G').rect(29, 31, 29, 35, 'G');
    f.rect(16, 2, 17, 3, 'R').rect(22, 2, 23, 3, 'R').px('K', [17, 3], [23, 3], [17, 6], [18, 7], [19, 7], [20, 7], [21, 7], [22, 6], [23, 5], [14, 42], [16, 42], [23, 42], [25, 42]);
    const tie = part().rows(17, 25, ['WWWWWW', '..SS..', '.SSSS.', '.SSSS.', '.SSSS.', '.SSSS.', '..SS..']).outline();
    tie.px('W', [18, 27], [18, 28]);
    return s.draw(shelf).draw(tub).draw(towel).draw(duck).draw(f).draw(tie);
  }],
];
