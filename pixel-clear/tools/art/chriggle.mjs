// Chriggle Chraggle: Christmas Eve. 34 x 34.
import { scene, layer } from './draw.mjs';

const S = 34;
const M = 16.5;                      // the middle of the picture, for centring and mirroring
const part = () => layer(S, S);

// ----- little helpers shared by the pictures -----

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A holly leaf centred on (cx, cy): `len` long, `wide` across, turned by `deg`,
// with `n` bites out of each side to make the prickles.
const holly = (l, cx, cy, len, wide, deg, c = 'D', n = 2) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), ha = len / 2, hb = wide / 2, br = len / (n * 2.3);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    if ((u / ha) ** 2 + (v / hb) ** 2 > 1) return false;
    for (let i = 0; i < n; i++) {
      const bu = -ha + ((i + 0.5) * len) / n;
      if (Math.hypot(u - bu, Math.abs(v) - hb - br * 0.45) < br) return false;
    }
    return true;
  }, c);
};

// Copies the cells of `src` onto `l`, but only where `l` already holds one of `onto`.
const paintOn = (l, src, onto) => l.where((x, y) => src.get(x, y) !== null && onto.includes(l.get(x, y) || '-') && (l.set(x, y, src.get(x, y)), false), 'K');

export const pictures = [
  ['christmas tree', () => {
    const s = scene(S, S, 'V');
    s.ell(M, 36, 28, 6.5, 'W');
    const trunk = part().rect(15, 27, 18, 31, 'N').outline();
    const tier = (top, base, half, n) => {
      const t = part().poly([[M, top], [M - half, base], [M + half, base]], 'G'), r = half / n;
      for (let i = 0; i < n; i++) t.circ(M - half + r + i * 2 * r, base, r + 0.25, 'G');
      return t;
    };
    const tiers = [tier(3, 10, 6.5, 3), tier(7, 17, 10.5, 4), tier(12, 25, 14, 5)];
    const tree = part().draw(tiers[2]).draw(tiers[1]).draw(tiers[0]).outline();
    tree.shade('G', 'D', { depth: 2 });
    // each skirt throws a shadow on the one below
    for (const t of tiers.slice(0, 2)) tree.where((x, y) => tree.get(x, y) === 'G' && t.get(x, y) === null && (t.get(x, y - 1) !== null || t.get(x, y - 2) !== null), 'D');
    const ball = (x, y, c) => tree.rows(x, y, ['.cc.', 'cccc', 'cccc', '.cc.'].map((r) => r.replaceAll('c', c))).px('W', [x + 1, y + 1]);
    ball(9, 13, 'C'); ball(19, 12, 'Y'); ball(5, 21, 'R'); ball(14, 20, 'C'); ball(23, 21, 'R');
    tree.px('Y', [12, 9], [20, 8], [15, 15], [24, 16], [7, 17], [11, 23], [20, 24], [28, 24], [3, 25]);
    const star = part().star(M, 4.2, 4.8, 'Y').outline();
    star.shade('Y', 'O').px('W', [15, 3], [16, 2]);
    const gift1 = part().rect(1, 27, 8, 32, 'R').outline();
    gift1.rect(4, 27, 5, 32, 'Y').rect(1, 29, 8, 29, 'Y').px('O', [5, 32], [8, 29]);
    const gift2 = part().rect(25, 26, 32, 32, 'Y').outline();
    gift2.shade('Y', 'O').rect(28, 26, 29, 32, 'R');
    const bow2 = part().rows(26, 23, ['RR..RR', 'RRRRRR', '.RRRR.']).outline();
    s.sprinkle('W', 14, 3, { only: 'V', y1: 26, avoid: tree });
    return s.draw(trunk).draw(tree).draw(star).draw(gift1).draw(gift2).draw(bow2);
  }],

  ['present', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 3, y1: 26 }).band(28, 33, 'W');
    const box = part().rect(8, 17, 29, 31, 'R').outline();
    box.shade('R', 'U', { depth: 2 }).dots('M', 6, 5, { x0: 10, y0: 20, only: 'R' });
    box.rect(17, 17, 20, 31, 'Y').rect(20, 17, 20, 31, 'O').rect(8, 17, 29, 17, 'U').rect(17, 17, 20, 17, 'O');
    const lid = part().rect(6, 12, 31, 15, 'R').outline();
    lid.shade('R', 'U').rect(17, 12, 20, 15, 'Y').rect(20, 12, 20, 15, 'O').rect(7, 12, 15, 12, 'M');
    const bow = part();
    rell(bow, 12.5, 6.5, 5.6, 3.6, 24, 'Y');
    bow.poly([[16, 10], [10, 13], [10, 15], [13, 15], [18, 11]], 'Y');
    bow.mirror(18.5).rrect(16, 6, 21, 10, 1, 'Y').outline();
    bow.shade('Y', 'O');
    rell(bow, 12.3, 6.6, 2.8, 1.5, 24, 'O');
    rell(bow, 24.7, 6.6, 2.8, 1.5, -24, 'O');
    bow.px('W', [9, 4], [10, 3], [17, 7], [22, 4]).px('O', [18, 9], [19, 9]);
    const small = part().rect(2, 24, 11, 31, 'B').rect(1, 21, 12, 23, 'B').outline();
    small.shade('B', 'V').rect(6, 21, 7, 31, 'W').rect(1, 24, 12, 24, 'K').px('C', [2, 21], [3, 21], [4, 21]);
    const sbow = part().rows(3, 17, ['.WW..WW.', 'WWWWWWWW', '.WWWWWW.', '...WW...']).outline();
    return s.draw(box).draw(lid).draw(bow).draw(small).draw(sbow);
  }],

  ['stocking', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 6 });
    const teddy = part().circ(20, 5.5, 4.4, 'N').circ(16.2, 1.8, 1.7, 'N').circ(23.8, 1.8, 1.7, 'N').outline();
    teddy.ell(20, 7, 2.2, 1.6, 'A').px('K', [18, 5], [22, 5], [20, 6], [19, 6]).px('A', [16, 2], [24, 2]);
    const cane = part().line(12, 10, 12, 4, 'W', 2.4).arc(9.5, 4, 2.5, 2.5, 0, -180, 'W', 2.4).outline();
    cane.swap('W', 'R', (x, y) => (x + y) % 4 < 2);
    const sock = part().rect(12, 14, 24, 26, 'R').ell(12.5, 26.8, 9.5, 4.7, 'R').circ(20.5, 26, 5.5, 'R').outline();
    sock.where((x, y) => sock.get(x, y) === 'R' && Math.hypot(x - 2, y - 27.5) < 6.6, 'G').where((x, y) => sock.get(x, y) === 'R' && Math.hypot(x - 27, y - 30) < 6.2, 'G');
    sock.shade('R', 'U', { depth: 2 }).shade('G', 'D');
    sock.rows(12, 18, ['W...W...W...W', '.W.W.W.W.W.W.', '..W...W...W..']).star(15, 26.5, 3, 'Y').px('W', [12, 22], [16, 22], [20, 22], [24, 22]);
    const cuff = part().rrect(9, 9, 27, 14, 2, 'W');
    for (let x = 10.5; x <= 26; x += 3.75) cuff.circ(x, 14.6, 1.9, 'W');
    cuff.outline().shade('W', 'S');
    return s.draw(teddy).draw(cane).draw(sock).draw(cuff);
  }],

  ['bauble', () => {
    const s = scene(S, S, 'W');
    for (const [x, y] of [[4, 12], [28, 10], [3, 24], [30, 21], [6, 31], [28, 31]]) s.twinkle(x, y, 'C');
    const branch = part();
    const pts = [[0, 0], [33, 0], [33, 2]];
    for (let x = 31; x >= 0; x -= 4) pts.push([x, 5 - ((x >> 2) % 2)], [x - 2, 2]);
    branch.poly(pts, 'G').outline();
    branch.shade('G', 'D').rect(0, 0, 33, 0, 'N');
    const ball = part().circ(M, 21.5, 10.9, 'R').outline();
    ball.shade('R', 'U', { depth: 2 });
    const yb = (x) => Math.round(19.5 + 2.6 * Math.sqrt(Math.max(0, 1 - ((x - M) / 11.5) ** 2)));
    ball.where((x, y) => 'RU'.includes(ball.get(x, y) || '-') && y >= yb(x) - 1 && y <= yb(x) + 1, 'Y');
    ball.where((x, y) => ball.get(x, y) === 'Y' && y === yb(x) + 1, 'O');
    ball.where((x, y) => 'R'.includes(ball.get(x, y) || '-') && (y === yb(x) - 4 || y === yb(x) + 4) && x % 3 === 1, 'W');
    ball.arc(M, 21.5, 8.4, 8.4, 195, 250, 'M').px('W', [10, 15], [11, 14], [11, 15]);
    const cap = part().rect(14, 8, 19, 10, 'Y').outline();
    cap.px('O', [19, 8], [19, 9], [19, 10], [15, 10], [17, 10]).px('W', [14, 8]);
    const ring = part().arc(M, 5.6, 1.6, 1.6, 0, 360, 'K');
    return s.draw(ball).draw(cap).draw(branch).draw(ring);
  }],

  ['candy cane', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const cane = part().line(21.5, 28.5, 21.5, 13, 'W', 6.5).arc(14.5, 13, 7, 7, 0, -180, 'W', 6.5).line(7.5, 13, 7.5, 17, 'W', 6.5);
    cane.swap('W', 'R', (x, y) => (x + y) % 7 < 3).outline();
    cane.edge('W', 'S', 'br', { against: 'K' }).edge('R', 'U', 'br', { against: 'K' });
    const bow = part();
    rell(bow, 16, 22, 4.2, 3.2, 20, 'R');
    bow.poly([[20, 24], [16, 30], [19, 31], [21, 26]], 'R').mirror(21.5).rect(20, 21, 23, 24, 'R').outline();
    bow.shade('R', 'U').px('M', [13, 21], [14, 20], [25, 21], [26, 20], [20, 21]).px('K', [19, 22], [19, 23], [24, 22], [24, 23]);
    const mint = part().circ(6.5, 27.5, 4.2, 'W').outline();
    mint.where((x, y) => mint.get(x, y) === 'W' && Math.floor(((Math.atan2(y - 27.5, x - 6.5) + Math.PI) / Math.PI) * 3 + Math.hypot(x - 6.5, y - 27.5) * 0.35) % 2 === 0, 'R');
    for (const [x, y] of [[3, 4], [29, 5], [29, 14], [12, 21]]) s.twinkle(x, y, 'Y');
    return s.draw(cane).draw(bow).draw(mint);
  }],

  ['santa hat', () => {
    const s = scene(S, S, 'B');
    s.ell(15.5, 31, 14, 1.8, 'V');
    const hat = part().poly([[4, 25], [6, 17], [10, 10], [16, 5], [22, 4], [27, 7], [30, 13], [31, 18], [26, 18], [25, 14], [23, 12], [26, 25]], 'R').outline();
    hat.shade('R', 'U', { depth: 2 }).line(23, 12, 19, 9, 'K').px('U', [18, 10], [19, 10], [20, 11], [21, 12], [22, 13], [21, 11], [22, 12]).px('M', [9, 15], [10, 14], [10, 13], [11, 12], [12, 11], [13, 10]);
    const band = part().rrect(2, 24, 28, 29, 2, 'W');
    for (let x = 3.5; x <= 27; x += 3.9) band.circ(x, 23.6, 2, 'W').circ(x, 29.4, 2, 'W');
    band.outline().shade('W', 'S');
    const pom = part().circ(29, 20.5, 3.6, 'W').outline();
    pom.shade('W', 'S');
    s.sprinkle('W', 12, 5, { only: 'B', y1: 26, avoid: hat });
    for (const [x, y] of [[4, 5], [29, 2], [3, 14]]) s.twinkle(x, y, 'C');
    return s.draw(hat).draw(band).draw(pom);
  }],

  ['wreath', () => {
    const s = scene(S, S, 'N');
    for (const x of [5, 16, 27]) s.rect(x, 0, x, 33, 'U').rect(x + 1, 0, x + 1, 33, 'A');
    const ring = part().where((x, y) => {
      const d = Math.hypot(x - M, y - 16), a = Math.atan2(y - 16, x - M);
      return d <= 12.6 + 0.9 * Math.cos(a * 10) && d >= 5.6 + 0.7 * Math.cos(a * 6);
    }, 'G').outline();
    ring.shade('G', 'D', { depth: 2 });
    for (let a = 10; a < 360; a += 30) {
      const r = a % 60 === 10 ? 10.5 : 8, x = Math.round(M + Math.cos((a * Math.PI) / 180) * r), y = Math.round(16 + Math.sin((a * Math.PI) / 180) * r);
      if (ring.get(x, y) === 'G') ring.px('D', [x, y], [x + 1, y - 1]);
    }
    for (const [x, y] of [[6, 11], [8, 21], [15, 5], [25, 9], [26, 19], [21, 7]]) ring.rect(x, y, x + 1, y + 1, 'R').px('W', [x, y]);
    for (const [x, y] of [[10, 7], [5, 16], [27, 14], [23, 23], [11, 24]]) ring.rect(x, y, x + 1, y + 1, 'Y').px('W', [x, y]);
    const bell = part().rows(14, 13, ['..YY..', '.YYYY.', '.YYYY.', 'YYYYYY', '..OO..']).outline();
    bell.px('W', [15, 14]).px('O', [18, 15], [19, 16]).rect(16, 10, 17, 11, 'K');
    const bow = part();
    rell(bow, 11.3, 27, 4.6, 3.2, 20, 'R');
    bow.poly([[15, 29], [11, 33], [14, 33], [16, 30]], 'R').mirror(M).rect(15, 26, 18, 29, 'R').outline();
    bow.shade('R', 'U').px('M', [8, 26], [9, 25], [24, 25], [23, 26], [15, 26]).px('K', [14, 27], [14, 28], [19, 27], [19, 28]);
    return s.draw(ring).draw(bell).draw(bow);
  }],

  ['gold star', () => {
    const s = scene(S, S, 'P').dots('M', 8, 8, { x0: 3, y0: 3 });
    const tip = part().poly([[M, 20], [2, 35], [31, 35]], 'G').outline();
    tip.shade('G', 'D', { depth: 2 }).rect(9, 30, 10, 31, 'R').rect(23, 31, 24, 32, 'R').px('W', [9, 30], [23, 31]).px('Y', [14, 32], [19, 29], [5, 33], [28, 33]);
    const star = part().star(M, 14.5, 13.6, 'Y', 0.5).outline();
    star.shade('Y', 'O', { depth: 2 }).face(M, 15, { gap: 6, eyes: 'tall', blush: 'M' });
    star.px('W', [15, 5], [16, 4], [15, 6], [8, 12], [9, 12]);
    for (const [x, y] of [[4, 4], [29, 5], [30, 20], [3, 21]]) s.twinkle(x, y, 'W');
    return s.draw(tip).draw(star);
  }],

  ['bell', () => {
    const s = scene(S, S, 'U').dots('M', 8, 8, { x0: 3, y0: 3 });
    const clap = part().circ(M, 29.5, 2.4, 'O').outline();
    const bell = part().where((x, y) => {
      if (y < 7 || y > 25) return false;
      const hw = y <= 17 ? 8.5 * Math.sqrt(1 - ((17 - y) / 10.5) ** 2) : 8.5 + ((y - 17) / 8) ** 2 * 4;
      return Math.abs(x - M) <= hw;
    }, 'Y').rrect(3, 24, 30, 27, 2, 'Y').outline();
    bell.shade('Y', 'O', { depth: 2 }).rect(5, 23, 28, 23, 'O').px('W', [10, 12], [10, 13], [11, 11], [9, 15], [9, 16], [9, 17], [5, 25], [6, 25]);
    bell.arc(M, 13, 9, 6, 20, 160, 'O');
    const sprig = part();
    holly(sprig, 10, 6, 13, 7, 18, 'G');
    holly(sprig, 23, 6, 13, 7, -18, 'G');
    sprig.outline().shade('G', 'D').line(6, 4, 14, 7, 'D').line(27, 4, 19, 7, 'D');
    const berries = part().circ(15, 8.5, 1.9, 'R').circ(18.5, 8.5, 1.9, 'R').circ(16.7, 5.6, 1.9, 'R').outline();
    berries.px('W', [14, 8], [18, 8], [16, 5]);
    s.px('W', [2, 14], [1, 15], [1, 16], [1, 17], [2, 18], [31, 14], [32, 15], [32, 16], [32, 17], [31, 18]);
    return s.draw(clap).draw(bell).draw(sprig).draw(berries);
  }],

  ['holly', () => {
    const s = scene(S, S, 'A').dots('W', 8, 8, { x0: 3, y0: 3 });
    const leafAt = (deg, dist, len, wide) => {
      const a = (deg * Math.PI) / 180, l = part();
      holly(l, M + Math.cos(a) * dist, 19 + Math.sin(a) * dist, len, wide, deg, 'D', 3);
      l.outline().edge('D', 'V', 'br', { against: 'K' });
      l.line(M + Math.cos(a) * 2, 19 + Math.sin(a) * 2, M + Math.cos(a) * (dist + len / 2 - 2), 19 + Math.sin(a) * (dist + len / 2 - 2), 'G');
      return l;
    };
    const berries = part().circ(13.5, 21, 3.1, 'R').circ(19.5, 21, 3.1, 'R').circ(16.5, 16.5, 3.1, 'R').outline();
    berries.shade('R', 'U').px('W', [12, 20], [18, 20], [15, 15]).px('K', [14, 23], [20, 23], [17, 18]);
    return s.draw(leafAt(205, 9, 17, 10)).draw(leafAt(-25, 9, 17, 10)).draw(leafAt(270, 9, 17, 10)).draw(berries);
  }],

  ['christmas pudding', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3, y1: 24 }).band(28, 33, 'R');
    const plate = part().ell(M, 28.5, 15, 3, 'W').outline();
    plate.shade('W', 'S');
    const pud = part().ell(M, 18.5, 12.5, 11.5, 'N').rect(0, 28, 33, 33, '.').outline();
    pud.shade('N', 'U', { depth: 2 });
    const ice = part().where((x, y) => y <= 13 + 1.4 * Math.sin((x - 3) * 1.0), 'W');
    capsule(ice, 8, 12, 8, 16, 1.6, 'W');
    capsule(ice, 13.5, 12, 13.5, 19, 1.6, 'W');
    capsule(ice, 20, 12, 20, 16, 1.6, 'W');
    capsule(ice, 25.5, 12, 25.5, 18, 1.6, 'W');
    paintOn(pud, ice, 'NU');
    pud.shade('W', 'S').px('W', [9, 10], [10, 9]);
    pud.px('K', [7, 21], [11, 25], [22, 25], [26, 22], [17, 26], [24, 19]).px('U', [8, 22], [12, 24], [21, 24], [16, 25]);
    pud.face(M, 21, { gap: 7, eyes: 'tall', blush: 'M' });
    const sprig = part();
    holly(sprig, 11, 5, 11, 6, 15, 'G');
    holly(sprig, 22, 5, 11, 6, -15, 'G');
    sprig.outline().shade('G', 'D');
    const berries = part().circ(15, 7, 1.7, 'R').circ(18, 7, 1.7, 'R').circ(16.5, 4.5, 1.7, 'R').outline();
    return s.draw(plate).draw(pud).draw(sprig).draw(berries);
  }],

  ['mince pie', () => {
    const s = scene(S, S, 'B').dots('W', 8, 8, { x0: 3, y0: 2, y1: 22 }).band(25, 33, 'R');
    const plate = part().ell(M, 27.5, 15.6, 4.4, 'W').outline();
    plate.shade('W', 'S').arc(M, 27, 12, 2.6, 20, 160, 'S');
    const pie = part().poly([[4, 13], [29, 13], [27, 26], [6, 26]], 'O').ell(M, 26, 10.5, 2.4, 'O').outline();
    for (let i = 0; i <= 8; i++) pie.line(5.5 + i * 2.9, 17, 7 + i * 2.5, 27, 'N');
    pie.edge('O', 'N', 'r', { against: 'K', depth: 2 });
    const lid = part().ell(M, 13, 13, 6, 'A');
    for (let a = 0; a < 360; a += 20) lid.circ(M + Math.cos((a * Math.PI) / 180) * 13, 13 + Math.sin((a * Math.PI) / 180) * 6, 1.5, 'A');
    lid.outline().shade('A', 'O');
    const st = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3.4 : 7.4; st.push([M + Math.cos(a) * r, 13 + Math.sin(a) * r * 0.6]); }
    lid.poly(st, 'U').px('R', [15, 12], [18, 13], [16, 14]).px('W', [6, 11], [9, 9], [12, 8], [22, 8], [26, 11], [24, 15], [9, 15], [13, 17], [20, 17], [27, 13], [5, 14]);
    const sprig = part().rows(22, 24, ['.G.G.....', 'GGGGG.G.G', '.GGGGGGGG', '..G.GGGGG', '.....G.G.']).outline();
    sprig.circ(26, 28, 1.3, 'R').px('D', [24, 26], [25, 26], [28, 27], [29, 27]);
    return s.draw(plate).draw(pie).draw(lid).draw(sprig);
  }],
];
