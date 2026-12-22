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

// A sausage that tapers from radius r0 at (x0, y0) to r1 at (x1, y1): drumsticks, limbs.
const taper = (l, x0, y0, x1, y1, r0, r1, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r0 + (r1 - r0) * t;
}, c);

// A round berry with its own outline and a shine, so that a bunch of them stays three berries.
const berry = (l, x, y, r = 2, c = 'R') => {
  const b = part().circ(x, y, r, c).outline();
  if (r >= 2.5) b.shade(c);
  return l.draw(b.px('W', [Math.round(x - r / 2), Math.round(y - r / 2)]));
};

export const pictures = [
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

  ['gold star', () => {
    const s = scene(S, S, 'P').dots('M', 8, 8, { x0: 3, y0: 3 });
    const tip = part().poly([[M, 20], [2, 35], [31, 35]], 'G').outline();
    tip.shade('G', 'D', { depth: 2 }).px('Y', [14, 32], [19, 29], [5, 33], [28, 33]);
    for (const [x, y] of [[9, 30], [23, 31], [15, 28]]) tip.rows(x - 1, y - 1, ['.R.', 'RRR', '.R.']).px('W', [x - 1, y]);
    const star = part().star(M, 14.5, 13.6, 'Y', 0.5).outline();
    star.shade('Y', 'O', { depth: 2 }).face(M, 15, { gap: 6, eyes: 'tall', blush: 'M' });
    star.px('W', [15, 5], [16, 4], [15, 6], [8, 12], [9, 12]);
    for (const [x, y] of [[4, 4], [29, 5], [30, 20], [3, 21]]) s.twinkle(x, y, 'W');
    return s.draw(tip).draw(star);
  }],

  ['holly', () => {
    const s = scene(S, S, 'A').stripes('W', 8, 2);
    const leafAt = (deg, dist, len, wide) => {
      const a = (deg * Math.PI) / 180, l = part();
      holly(l, M + Math.cos(a) * dist, 21 + Math.sin(a) * dist, len, wide, deg, 'D', 3);
      l.outline().edge('D', 'V', 'br', { against: 'K' });
      l.line(M + Math.cos(a) * 2, 21 + Math.sin(a) * 2, M + Math.cos(a) * (dist + len / 2 - 2), 21 + Math.sin(a) * (dist + len / 2 - 2), 'G');
      return l;
    };
    const twig = part().line(16, 24, 15, 32, 'N', 2).outline();
    const berries = part();
    berry(berries, 16.5, 17.5, 3.4); berry(berries, 12.8, 23.4, 3.4); berry(berries, 20.2, 23.4, 3.4);
    berries.px('W', [15, 15], [11, 21], [19, 21]).px('K', [18, 19], [14, 25], [22, 25]);
    return s.draw(twig).draw(leafAt(203, 9.5, 18, 11)).draw(leafAt(-23, 9.5, 18, 11)).draw(leafAt(270, 10.5, 19, 11)).draw(berries);
  }],

  ['bell', () => {
    const s = scene(S, S, 'U').dots('M', 8, 8, { x0: 3, y0: 3 });
    for (const [x, y] of [[3, 14], [30, 13], [4, 31], [29, 31]]) s.twinkle(x, y, 'W');
    const clap = part().circ(M, 29.6, 2.5, 'O').outline();
    clap.px('Y', [16, 28]);
    const bell = part().where((x, y) => {
      if (y < 7 || y > 24) return false;
      const hw = y <= 17 ? 8.5 * Math.sqrt(1 - ((17 - y) / 10.5) ** 2) : 8.5 + ((y - 17) / 7) ** 2 * 3.6;
      return Math.abs(x - M) <= hw;
    }, 'Y').ell(M, 25, 13.4, 2.6, 'Y').outline();
    bell.shade('Y', 'O', { depth: 2 }).ell(M, 25.6, 10.5, 1.1, 'O').px('W', [10, 12], [10, 13], [11, 11], [9, 15], [9, 16], [9, 17], [5, 24], [6, 24]);
    bell.arc(M, 12.5, 9, 6, 20, 160, 'O').arc(M, 14.5, 9.4, 6, 25, 155, 'O');
    const sprig = part();
    holly(sprig, 9.5, 5.5, 15, 8.5, 16, 'G', 3);
    holly(sprig, 23.5, 5.5, 15, 8.5, -16, 'G', 3);
    sprig.outline().shade('G', 'D').line(4, 4, 14, 7, 'D').line(29, 4, 19, 7, 'D');
    const berries = part();
    berry(berries, 16.5, 5, 2.2); berry(berries, 14.2, 8.6, 2.2); berry(berries, 18.8, 8.6, 2.2);
    return s.draw(clap).draw(bell).draw(sprig).draw(berries);
  }],

  ['bauble', () => {
    const s = scene(S, S, 'W');
    for (const [x, y] of [[4, 12], [28, 10], [3, 24], [30, 21], [6, 31], [28, 31]]) s.twinkle(x, y, 'C');
    const branch = part();
    const pts = [[0, 0], [33, 0], [33, 2]];
    for (let x = 31; x >= 0; x -= 4) pts.push([x, 5 - ((x >> 2) % 2)], [x - 2, 2]);
    branch.poly(pts, 'G').outline();
    branch.shade('G', 'D').rect(0, 0, 33, 0, 'D');
    const ball = part().circ(M, 21.5, 10.9, 'R').outline();
    ball.shade('R', 'U', { depth: 2 });
    const yb = (x) => Math.round(19.5 + 2.6 * Math.sqrt(Math.max(0, 1 - ((x - M) / 11.5) ** 2)));
    ball.where((x, y) => 'RU'.includes(ball.get(x, y) || '-') && y >= yb(x) - 1 && y <= yb(x) + 1, 'Y');
    ball.where((x, y) => ball.get(x, y) === 'Y' && y === yb(x) + 1, 'O');
    ball.where((x, y) => 'R'.includes(ball.get(x, y) || '-') && (y === yb(x) - 4 || y === yb(x) + 4) && x % 3 === 1, 'W');
    ball.arc(M, 21.5, 8.4, 8.4, 200, 245, 'W').px('W', [10, 16], [11, 15]);
    const cap = part().rect(14, 8, 19, 10, 'Y').outline();
    cap.px('O', [19, 8], [19, 9], [19, 10], [15, 10], [17, 10]).px('W', [14, 8]);
    const ring = part().arc(M, 5.6, 1.6, 1.6, 0, 360, 'K');
    return s.draw(ball).draw(cap).draw(branch).draw(ring);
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

  ['christmas pudding', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 3, y0: 3, y1: 26 }).band(28, 33, 'R');
    const plate = part().ell(M, 28.5, 15, 3, 'W').outline();
    plate.shade('W', 'S');
    const pud = part().ell(M, 18.5, 12.5, 11.5, 'N').rect(0, 28, 33, 33, '.').outline();
    pud.shade('N', 'U', { depth: 2 });
    const ice = part().where((x, y) => y <= 13 + 1.4 * Math.sin((x - 3) * 1.0), 'W');
    capsule(ice, 8, 12, 8, 16, 1.6, 'W');
    capsule(ice, 13.5, 12, 13.5, 17, 1.6, 'W');
    capsule(ice, 20, 12, 20, 16, 1.6, 'W');
    capsule(ice, 25.5, 12, 25.5, 18, 1.6, 'W');
    paintOn(pud, ice, 'NU');
    pud.shade('W', 'S').px('W', [9, 10], [10, 9]);
    pud.px('K', [6, 20], [8, 24], [25, 24], [27, 21], [17, 26]).px('U', [7, 21], [9, 25], [24, 25], [16, 26], [22, 18]);
    pud.px('K', [12, 20], [12, 21], [21, 20], [21, 21], [15, 22], [16, 23], [17, 23], [18, 22]).px('R', [9, 22], [10, 22], [23, 22], [24, 22]);
    const sprig = part();
    holly(sprig, 10, 5.5, 14, 8, 14, 'G', 3);
    holly(sprig, 23, 5.5, 14, 8, -14, 'G', 3);
    sprig.outline().shade('G', 'D').line(5, 4, 14, 6, 'D').line(28, 4, 19, 6, 'D');
    const berries = part();
    berry(berries, 16.5, 4.6, 2.2); berry(berries, 14.2, 8.2, 2.2); berry(berries, 18.8, 8.2, 2.2);
    return s.draw(plate).draw(pud).draw(sprig).draw(berries);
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

  ['mistletoe', () => {
    const s = scene(S, S, 'M');
    for (const [x, y] of [[2, 3], [29, 2], [2, 22], [29, 23], [4, 30], [27, 30]]) s.rows(x, y, ['W.W', 'WWW', '.W.']);
    const all = part();
    const ends = [[40, 8], [90, 12], [140, 8]].map(([deg, len]) => {
      const a = (deg * Math.PI) / 180;
      return [16.5 + Math.cos(a) * len, 8 + Math.sin(a) * len, deg];
    });
    const stems = part();
    for (const [x, y] of ends) stems.line(16.5, 8, x, y, 'D', 1.6);
    all.draw(stems.outline());
    for (const [x, y, deg] of ends) {
      for (const d of [-32, 32]) {
        const a = ((deg + d) * Math.PI) / 180, lf = part();
        rell(lf, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5.2, 2.6, deg + d, 'G');
        lf.outline().shade('G', 'D').line(x + Math.cos(a) * 2, y + Math.sin(a) * 2, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 'D');
        all.draw(lf);
      }
    }
    for (const [x, y] of ends) berry(all, x, y, 2.4, 'W');
    berry(all, 14.4, 14.5, 2.2, 'W'); berry(all, 18.8, 14.5, 2.2, 'W');
    all.swap('W', 'S', (x, y) => all.get(x + 1, y) === 'K' || all.get(x, y + 1) === 'K');
    const bow = part();
    rell(bow, 11, 5, 4.8, 3.2, 18, 'R');
    bow.poly([[15, 7], [10, 11], [13, 12], [16, 8]], 'R').mirror(M).rect(15, 3, 18, 7, 'R').outline();
    bow.shade('R', 'U').px('W', [8, 3], [9, 3], [24, 3], [15, 3]).px('K', [14, 4], [14, 5], [14, 6], [19, 4], [19, 5], [19, 6]).px('U', [10, 5], [11, 5], [12, 5], [23, 5], [22, 5], [21, 5]);
    return s.draw(all).draw(bow);
  }],

  ['wreath', () => {
    const s = scene(S, S, 'N');
    for (const x of [3, 12, 21, 30]) s.rect(x, 0, x, 33, 'U');
    s.px('U', [7, 3], [8, 3], [16, 30], [17, 30], [25, 2], [26, 2], [7, 31], [26, 29]);
    const ring = part().where((x, y) => {
      const d = Math.hypot(x - M, y - 14.5), a = Math.atan2(y - 14.5, x - M);
      return d <= 12.4 + 0.9 * Math.cos(a * 10) && d >= 5.4 + 0.7 * Math.cos(a * 6);
    }, 'G').outline();
    ring.shade('G', 'D', { depth: 2 });
    for (let a = 10; a < 360; a += 30) {
      const r = a % 60 === 10 ? 10.5 : 8, x = Math.round(M + Math.cos((a * Math.PI) / 180) * r), y = Math.round(14.5 + Math.sin((a * Math.PI) / 180) * r);
      if (ring.get(x, y) === 'G') ring.px('D', [x, y], [x + 1, y - 1]);
    }
    for (const [x, y] of [[6, 9], [8, 19], [15, 3], [25, 7], [26, 17], [20, 5], [10, 13]]) ring.rect(x, y, x + 1, y + 1, 'R').px('W', [x, y]);
    for (const [x, y] of [[10, 5], [5, 14], [27, 12], [23, 21], [22, 11]]) ring.rect(x, y, x + 1, y + 1, 'Y').px('W', [x, y]);
    const bow = part();
    rell(bow, 10.8, 25.5, 5, 3.4, 20, 'R');
    bow.poly([[15, 28], [10, 32], [14, 32], [16, 29]], 'R').mirror(M).rect(15, 24, 18, 28, 'R').outline();
    bow.shade('R', 'U').px('M', [7, 24], [8, 23], [9, 23], [25, 23], [24, 23], [15, 24], [16, 24]).px('K', [14, 25], [14, 26], [14, 27], [19, 25], [19, 26], [19, 27]);
    bow.px('U', [10, 26], [11, 26], [12, 26], [23, 26], [22, 26], [21, 26]);
    return s.draw(ring).draw(bow);
  }],

  ['christmas jumper', () => {
    const s = scene(S, S, 'Y').dots('O', 6, 6, { x0: 2, y0: 2 });
    const along = (x, y) => { const xx = x > M ? 33 - x : x; return ((xx - 10.5) * -7 + (y - 8.5) * 14) / (7 * 7 + 14 * 14); };
    const off = (x, y) => { const xx = x > M ? 33 - x : x; return Math.abs((xx - 10.5) * 14 + (y - 8.5) * 7) / Math.hypot(7, 14); };
    const j = part().rect(9, 6, 24, 30, 'R').where((x, y) => along(x, y) >= -0.15 && along(x, y) <= 1 && off(x, y) <= 3.4, 'R');
    const arm = (x) => x < 9 || x > 24;
    j.swap('R', 'G', (x, y) => (arm(x) && along(x, y) > 0.86) || (!arm(x) && y >= 28));
    j.swap('R', 'W', (x, y) => arm(x) && ((along(x, y) > 0.3 && along(x, y) < 0.42) || (along(x, y) > 0.58 && along(x, y) < 0.7)));
    j.outline();
    j.edge('R', 'U', 'br', { against: 'K' }).swap('G', 'D', (x, y) => y >= 28 && x % 2 === 0 && x >= 9 && x <= 24);
    j.ell(M, 6, 4.4, 2.4, 'G').ell(M, 5.4, 3, 1.4, 'U').rect(9, 16, 9, 27, 'U').rect(24, 16, 24, 27, 'U');
    j.rows(10, 9, ['W...W...W...W.', '.W.W.W.W.W.W.W', '..W...W...W...']).rows(10, 24, ['..W...W...W...', '.W.W.W.W.W.W.W', 'W...W...W...W.']);
    j.rows(13, 12, ['...YY...', '..YYYY..', '...GG...', '..GGGG..', '..GGGG..', '.GGGGGG.', '.GGGGGG.', 'GGGGGGGG', 'GGGGGGGG', '...DD...', '...DD...']).px('W', [15, 16], [18, 18], [14, 20], [17, 20]).px('D', [18, 15], [19, 17], [20, 19], [20, 20]);
    j.twinkle(11, 17, 'W').twinkle(22, 17, 'W');
    return s.draw(j);
  }],

  ['mince pie', () => {
    const s = scene(S, S, 'B').dots('W', 8, 8, { x0: 3, y0: 2, y1: 22 }).band(25, 33, 'R');
    const plate = part().ell(M, 27.5, 15.6, 4.4, 'W').outline();
    plate.shade('W', 'S').arc(M, 27, 12, 2.6, 20, 160, 'S');
    const pie = part().poly([[5, 13], [28, 13], [26.5, 26], [6.5, 26]], 'O').ell(M, 26, 10.5, 2.4, 'O').outline();
    for (let i = 0; i <= 8; i++) pie.line(6 + i * 2.75, 17, 7.5 + i * 2.4, 27, 'N');
    pie.edge('O', 'N', 'r', { against: 'K', depth: 2 });
    const lid = part().ell(M, 13, 12.4, 5.8, 'A');
    for (let a = 0; a < 360; a += 20) lid.circ(M + Math.cos((a * Math.PI) / 180) * 12.4, 13 + Math.sin((a * Math.PI) / 180) * 5.8, 1.5, 'A');
    lid.outline().shade('A', 'O');
    const st = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3.4 : 7.4; st.push([M + Math.cos(a) * r, 13 + Math.sin(a) * r * 0.6]); }
    lid.poly(st, 'U').px('R', [15, 12], [18, 13], [16, 14]).px('W', [6, 11], [9, 9], [12, 8], [22, 8], [26, 11], [24, 15], [9, 15], [13, 17], [20, 17], [27, 13], [5, 14]);
    const sprig = part().rows(21, 24, ['.G.G......', 'GGGGG.G.G.', '.GGGGGGGGG', '..G.GGGGGG', '.....G.G.G']).outline();
    sprig.circ(25, 28, 1.3, 'R').px('D', [22, 26], [23, 26], [24, 26], [27, 27], [28, 27], [29, 27], [26, 26]);
    return s.draw(plate).draw(pie).draw(lid).draw(sprig);
  }],

  ['candle', () => {
    const s = scene(S, S, 'N');
    s.circ(M, 7.5, 10.5, 'O').circ(M, 7.5, 6.6, 'Y');
    const dish = part().ell(M, 30, 13, 2.6, 'Y').arc(29.5, 27.5, 3, 3, -120, 80, 'Y', 2).outline();
    dish.shade('Y', 'O').px('W', [6, 29], [7, 29]);
    const wax = part().rect(10, 15, 23, 28, 'W').ell(M, 15, 7, 1.6, 'W');
    capsule(wax, 9.5, 15, 9.5, 20, 1.5, 'W');
    capsule(wax, 23.5, 15, 23.5, 17.5, 1.4, 'W');
    wax.outline().shade('W', 'S', { depth: 2 }).ell(M, 14.6, 4.4, 0.8, 'S').px('S', [11, 21], [11, 22], [13, 17], [13, 18]).rect(16, 12, 17, 14, 'K');
    const flame = part().rows(13, 1, ['...OO...', '...OO...', '..OOOO..', '..OYYO..', '.OOYYOO.', '.OYYYYO.', 'OOYYYYOO', 'OYYWWYYO', 'OYYWWYYO', '.OYYYYO.', '..OOOO..']).outline();
    const sprig = part();
    holly(sprig, 7.5, 26.5, 13, 7.5, -18, 'G', 3);
    holly(sprig, 25.5, 26.5, 13, 7.5, 18, 'G', 3);
    sprig.outline().shade('G', 'D').line(3, 27.5, 12, 25.5, 'D').line(30, 27.5, 21, 25.5, 'D');
    const berries = part();
    berry(berries, 16.5, 24.6, 2.2); berry(berries, 14.2, 28, 2.2); berry(berries, 18.8, 28, 2.2);
    return s.draw(dish).draw(wax).draw(flame).draw(sprig).draw(berries);
  }],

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

  ['cracker', () => {
    const s = scene(S, S, 'P').stripes('V', 8, 2, { lean: -1 });
    const th = (-32 * Math.PI) / 180, co = Math.cos(th), si = Math.sin(th);
    const uv = (x, y) => [(x - M) * co + (y - M) * si, -(x - M) * si + (y - M) * co];
    const tri = (v) => Math.abs((((v / 2.4) % 2) + 2) % 2 - 1);
    const c = part().where((x, y) => {
      const [u, v] = uv(x, y), au = Math.abs(u), av = Math.abs(v);
      if (au <= 7) return av <= 5.6;
      if (au <= 9) return av <= 2.6;
      return av <= 2.6 + Math.min(1, (au - 9) / 2) * 2.4 && au <= 18.6 - 1.7 * tri(v);
    }, 'R');
    const zone = (lo, hi, col) => c.where((x, y) => c.get(x, y) !== null && Math.abs(uv(x, y)[0]) > lo && Math.abs(uv(x, y)[0]) <= hi, col);
    zone(9, 20, 'G'); zone(7, 9, 'Y'); zone(4.4, 5.8, 'Y'); zone(12.4, 13.8, 'W');
    c.outline();
    c.edge('R', 'U', 'br', { against: 'K', depth: 2 }).edge('G', 'D', 'br', { against: 'K', depth: 2 }).edge('Y', 'O', 'br', { against: 'K' });
    c.star(M, M, 3.6, 'W').px('M', [10, 15], [11, 14], [12, 13], [13, 13], [14, 12]);
    for (const [x, y] of [[5, 6], [28, 27], [9, 28]]) s.twinkle(x, y, 'Y');
    s.twinkle(25, 5, 'W', 2).px('M', [3, 12], [30, 19], [13, 4], [20, 30], [29, 12], [4, 30]);
    return s.draw(c);
  }],

  ['reindeer', () => {
    const s = scene(S, S, 'M');
    const antler = part().line(11, 11, 8, 5, 'A', 2.2).line(8, 5, 6, 1, 'A', 2.2).line(8.5, 6, 12, 2, 'A', 2).line(9.5, 8.5, 3.5, 6, 'A', 2).mirror(M).outline();
    antler.edge('A', 'N', 'br', { against: 'K' });
    const ears = part();
    rell(ears, 5.5, 15, 4.4, 2.7, 22, 'N');
    ears.mirror(M).outline().px('A', [4, 14], [5, 14], [5, 15], [6, 15], [29, 14], [28, 14], [28, 15], [27, 15]);
    const head = part().ell(M, 18.5, 10, 9.5, 'N').ell(M, 24.5, 8, 6.5, 'N').outline();
    head.shade('N', 'U', { depth: 2 }).ell(M, 25.5, 6.5, 4.6, 'A');
    head.rect(10, 16, 11, 18, 'K').px('W', [10, 16]).rect(22, 16, 23, 18, 'K').px('W', [22, 16]);
    head.px('M', [8, 20], [9, 20], [24, 20], [25, 20]).px('K', [14, 27], [15, 28], [16, 28], [17, 28], [18, 28], [19, 27]);
    const nose = part().circ(M, 22.5, 3.4, 'R').outline();
    nose.shade('R', 'U').px('W', [15, 21], [15, 22], [16, 21], [16, 20]);
    const scarf = part().rrect(6, 29, 27, 33, 2, 'G').outline();
    scarf.swap('G', 'W', (x) => x % 6 < 2).shade('G', 'D');
    s.sprinkle('W', 12, 6, { only: 'M', avoid: head });
    return s.draw(antler).draw(ears).draw(head).draw(nose).draw(scarf);
  }],

  ['santa', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 });
    const beard = part().ell(M, 20.5, 12.5, 10.5, 'W');
    for (let a = 10; a <= 170; a += 20) beard.circ(M + Math.cos((a * Math.PI) / 180) * 11.5, 21 + Math.sin((a * Math.PI) / 180) * 9.5, 2.7, 'W');
    beard.outline().shade('W', 'S', { depth: 2 });
    beard.ell(M, 17, 8.6, 5.6, 'A').rect(11, 16, 12, 17, 'K').rect(21, 16, 22, 17, 'K').px('W', [11, 16], [21, 16]).rect(8, 19, 10, 20, 'M').rect(23, 19, 25, 20, 'M');
    beard.arc(M, 25, 4, 5, 20, 160, 'S').px('S', [9, 26], [10, 27], [24, 26], [23, 27]);
    const tash = part();
    rell(tash, 11.5, 22.6, 5.2, 2.5, -14, 'W');
    tash.mirror(M).outline().shade('W', 'S');
    tash.rect(15, 25, 18, 25, 'R').px('K', [15, 26], [16, 26], [17, 26], [18, 26]);
    const nose = part().circ(M, 19.6, 2.4, 'M').outline();
    nose.px('R', [17, 21], [18, 20], [18, 21]).px('W', [15, 19]);
    const hat = part().poly([[6, 10], [8, 4], [13, 1], [19, 0], [25, 1], [29, 5], [30, 10], [26, 10], [25, 6], [23, 5], [27, 10]], 'R').outline();
    hat.shade('R', 'U', { depth: 2 }).px('M', [10, 5], [11, 4], [12, 3]);
    const band = part().rrect(4, 9, 28, 11, 2, 'W');
    for (let x = 5.5; x <= 27; x += 3.6) band.circ(x, 8.6, 1.8, 'W').circ(x, 11.6, 1.8, 'W');
    band.outline().shade('W', 'S');
    const pom = part().circ(29.5, 12.5, 3.1, 'W').outline();
    pom.shade('W', 'S');
    return s.draw(beard).draw(tash).draw(nose).draw(hat).draw(band).draw(pom);
  }],

  ['snow globe', () => {
    const s = scene(S, S, 'R').dots('U', 8, 8, { x0: 3, y0: 3 });
    const base = part().poly([[7, 26], [26, 26], [29, 32], [4, 32]], 'N').outline();
    base.shade('N', 'U').rect(6, 28, 27, 29, 'Y').rect(6, 29, 27, 29, 'O').px('W', [7, 28], [8, 28]);
    const globe = part().circ(M, 14.5, 12, 'C').outline();
    globe.shade('C', 'B', { depth: 2 });
    globe.where((x, y) => 'CB'.includes(globe.get(x, y) || '-') && y >= 21.5 + 1.2 * Math.sin(x * 0.7), 'W');
    globe.arc(M, 14.5, 9.6, 9.6, 195, 250, 'W').px('W', [12, 5], [20, 6], [25, 12], [16, 9], [7, 15], [24, 17], [13, 8]);
    const tree = part().rows(8, 10, ['...G...', '..GGG..', '..GGG..', '.GGGGG.', '..GGG..', '.GGGGG.', 'GGGGGGG', '.GGGGG.', 'GGGGGGG', 'GGGGGGG']).outline();
    tree.shade('G', 'D').px('W', [11, 10], [9, 16], [10, 13]);
    const man = part().circ(21, 19, 3.1, 'W').circ(21, 14.2, 2.3, 'W').outline();
    man.rect(20, 10, 22, 11, 'K').px('K', [20, 14], [22, 14], [21, 19], [21, 21]).px('O', [21, 15], [22, 15]).rect(19, 17, 23, 17, 'R').px('R', [23, 18]);
    return s.draw(base).draw(globe).draw(tree).draw(man);
  }],

  ['roast turkey', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 3, y1: 22 }).band(29, 33, 'N');
    const plate = part().ell(M, 26.5, 16, 4.6, 'W').outline();
    plate.shade('W', 'S', { depth: 2 }).arc(M, 26, 13, 3, 30, 150, 'S');
    const body = part().ell(M, 17.5, 11.5, 8.6, 'O').outline();
    body.shade('O', 'N', { depth: 2 }).arc(M, 17.5, 9, 6.4, 195, 260, 'Y').px('W', [10, 13], [11, 12]).arc(M, 15, 5, 3, 20, 160, 'N');
    const leg = () => {
      const l = taper(part(), 9.5, 21, 5, 11.5, 4.4, 1.7, 'O');
      l.rows(2, 6, ['.W.W.', 'WWWWW', 'WWWWW', '.WWW.', '.WWW.']).outline();
      return l.edge('O', 'N', 'br', { against: 'K' }).px('Y', [7, 18], [7, 19], [8, 17]).px('S', [5, 9], [5, 10]);
    };
    const legL = leg(), legR = leg().flipX();
    const greens = part();
    for (const [x, y] of [[2.5, 24.5], [5.5, 26.5], [9, 27.5], [24, 27.5], [27.5, 26.5], [30.5, 24.5]]) greens.circ(x, y, 2.3, 'G');
    greens.outline().shade('G', 'D');
    const toms = part();
    berry(toms, 14, 28.2, 2); berry(toms, 19, 28.2, 2);
    const steam = part().rows(11, 1, ['.W.', 'W..', '.W.', '..W', '.W.']).rows(20, 2, ['.W.', '..W', '.W.', 'W..', '.W.']).rows(15, 0, ['.W.', '..W', '.W.', 'W..']);
    return s.draw(steam).draw(plate).draw(body).draw(legL).draw(legR).draw(greens).draw(toms);
  }],

  ['angel', () => {
    const s = scene(S, S, 'V');
    s.ell(M, 34, 17, 4.5, 'B').ell(5, 31, 5, 2.6, 'B').ell(28, 31, 5, 2.6, 'B').px('C', [3, 29], [4, 29], [5, 29], [27, 29], [28, 29], [29, 29], [12, 30], [13, 30], [20, 30], [21, 30]);
    const wings = part().circ(8, 13, 4.6, 'W').circ(5.5, 17.5, 3.7, 'W').circ(7.5, 21.5, 3, 'W').poly([[8, 10], [14, 15], [13, 22], [8, 22]], 'W').mirror(M).outline();
    wings.shade('W', 'C').arc(8, 13, 4.6, 4.6, 60, 170, 'C').arc(5.5, 17.5, 3.7, 3.7, 50, 160, 'C').arc(25, 13, 4.6, 4.6, 10, 120, 'C').arc(27.5, 17.5, 3.7, 3.7, 20, 130, 'C');
    const dress = part().poly([[12.5, 15], [20.5, 15], [26, 29], [7, 29]], 'W');
    for (let x = 8.5; x <= 25; x += 4) dress.circ(x, 29.2, 2.1, 'W');
    dress.outline().shade('W', 'S', { depth: 2 }).line(13, 21, 11, 28, 'S').line(20, 21, 22, 28, 'S');
    dress.rect(13, 15, 20, 15, 'Y').px('Y', [9, 27], [17, 27], [24, 27]).px('M', [13, 28], [21, 28]);
    const arms = part().poly([[12, 16], [16, 19], [16, 22], [11, 19]], 'W').mirror(M).outline();
    arms.rect(16, 19, 17, 21, 'A').px('S', [12, 19], [13, 20], [21, 19], [20, 20]);
    const head = part().circ(M, 9, 5.8, 'Y').rect(11, 9, 12, 14, 'Y').rect(21, 9, 22, 14, 'Y').outline();
    head.shade('Y', 'O').ell(M, 10.3, 4.1, 3.9, 'A').px('K', [15, 10], [18, 10], [16, 12], [17, 12]).px('M', [13, 11], [14, 12], [20, 11], [19, 12]).px('Y', [14, 7], [15, 6], [16, 7], [17, 7]);
    const halo = part().arc(M, 1.6, 5, 1.4, 0, 360, 'Y').px('O', [13, 2], [14, 3], [19, 3], [20, 2]);
    for (const [x, y] of [[4, 5], [29, 4], [30, 24], [3, 25]]) s.twinkle(x, y, 'Y');
    s.sprinkle('W', 8, 9, { only: 'V', y1: 27, avoid: wings });
    return s.draw(wings).draw(dress).draw(arms).draw(head).draw(halo);
  }],

  ['elf', () => {
    const s = scene(S, S, 'R').dots('U', 6, 6, { x0: 2, y0: 2 });
    const ears = part().poly([[9, 17], [2, 12], [3, 17], [8, 23]], 'A').mirror(M).outline();
    ears.px('M', [5, 16], [6, 17], [6, 18], [28, 16], [27, 17], [27, 18]);
    const tunic = part().rrect(6, 29, 27, 36, 3, 'G').outline();
    tunic.shade('G', 'D');
    const face = part().circ(M, 19.5, 8.6, 'A').outline();
    face.edge('A', 'O', 'br', { against: 'K' });
    face.rect(12, 17, 13, 19, 'K').rect(20, 17, 21, 19, 'K').px('W', [12, 17], [20, 17]).px('K', [11, 15], [12, 15], [13, 15], [20, 15], [21, 15], [22, 15]);
    face.rect(9, 21, 11, 22, 'M').rect(22, 21, 24, 22, 'M').px('O', [16, 20], [17, 20], [16, 21], [17, 21]);
    face.px('K', [13, 22], [14, 23], [15, 23], [16, 23], [17, 23], [18, 23], [19, 23], [20, 22]);
    face.px('O', [10, 13], [11, 12], [12, 13], [13, 12], [14, 13], [19, 13], [20, 12], [21, 13], [22, 12], [23, 13]);
    const collar = part();
    for (let x = 6; x <= 24; x += 6) collar.poly([[x, 27], [x + 5, 27], [x + 2.5, 31]], 'W');
    collar.rect(7, 26, 26, 27, 'W').outline();
    collar.px('Y', [8, 32], [9, 32], [14, 32], [15, 32], [20, 32], [21, 32], [26, 32], [27, 32]);
    const hat = part().poly([[7, 10], [9, 5], [14, 2], [20, 1], [26, 2], [30, 5], [27, 6], [23, 6], [26, 10]], 'G').outline();
    hat.shade('G', 'D', { depth: 2 }).px('Y', [11, 5], [12, 4], [13, 4]);
    const brim = part().rect(6, 9, 27, 10, 'W');
    for (let x = 6; x <= 24; x += 4) brim.poly([[x, 11], [x + 3, 11], [x + 1.5, 13]], 'W');
    brim.outline().px('R', [8, 10], [12, 10], [16, 10], [17, 10], [21, 10], [25, 10]);
    const bell = part().circ(30, 8.4, 2.3, 'Y').outline();
    bell.px('W', [29, 7]).px('K', [30, 9], [31, 9]).px('O', [31, 8]);
    return s.draw(ears.shift(0, 1)).draw(tunic).draw(face.shift(0, 1)).draw(collar.shift(0, 1)).draw(hat).draw(brim).draw(bell);
  }],

  ['rocking horse', () => {
    const s = scene(S, S, 'U').dots('M', 8, 8, { x0: 3, y0: 3, y1: 26 }).band(31, 33, 'N');
    const rocker = part().arc(M, 13, 15, 18, 28, 152, 'Y', 2.6).outline();
    rocker.shade('Y', 'O');
    const tail = part().curve([8, 15], [3, 15], [3, 23], 'Y', 3).outline();
    tail.shade('Y', 'O');
    const legs = part().line(10, 19, 7, 27, 'W', 2.6).line(13, 19, 12, 28, 'W', 2.6).line(20, 19, 21, 28, 'W', 2.6).line(23, 19, 26, 27, 'W', 2.6).outline();
    legs.edge('W', 'S', 'r', { against: 'K' }).px('K', [6, 27], [7, 27], [11, 28], [12, 28], [21, 28], [22, 28], [26, 27], [27, 27]);
    const horse = part().ell(16, 17, 8, 4.6, 'W').poly([[19, 15], [21, 6], [26, 6], [25, 17]], 'W');
    rell(horse, 27, 8.5, 4.8, 3, 30, 'W');
    horse.poly([[23, 6], [24, 2], [26, 5]], 'W').outline();
    horse.edge('W', 'S', 'br', { against: 'K' }).px('K', [26, 7], [26, 8], [30, 10]).px('M', [27, 10], [28, 10]).px('S', [11, 16], [13, 18], [10, 18], [18, 19]);
    horse.line(24, 12, 28, 6, 'R');
    const mane = part().poly([[19, 14], [20, 6], [22, 3], [23, 6], [22, 14]], 'Y').outline();
    mane.shade('Y', 'O').px('O', [21, 8], [21, 11]);
    const saddle = part().rrect(12, 12, 19, 16, 1, 'R').outline();
    saddle.rect(12, 16, 19, 16, 'Y').px('M', [13, 12], [14, 12]).rect(15, 17, 16, 20, 'R');
    return s.draw(rocker).draw(tail).draw(legs).draw(horse).draw(mane).draw(saddle);
  }],

  ['sleigh', () => {
    const s = scene(S, S, 'C');
    for (const [x, y] of [[2, 20], [29, 19], [25, 21]]) s.poly([[x, y], [x - 3, y + 8], [x + 3, y + 8]], 'D');
    s.ell(7, 33, 15, 7, 'W').ell(27, 34, 14, 7, 'W');
    const runner = part().rect(3, 30, 26, 31, 'Y').arc(26, 27.5, 3.5, 3.5, 90, -70, 'Y', 2).rect(8, 25, 9, 29, 'Y').rect(20, 25, 21, 29, 'Y').outline();
    runner.shade('Y', 'O');
    const sack = part().ell(9, 10.5, 6, 6.5, 'N').poly([[6, 5], [5, 1], [9, 3], [12, 1], [11, 5]], 'N').outline();
    sack.shade('N', 'U', { depth: 2 }).rect(6, 5, 11, 5, 'Y').px('O', [11, 5]).px('K', [8, 2], [9, 3]);
    const g1 = part().rect(14, 9, 20, 17, 'G').outline();
    g1.shade('G', 'D').rect(17, 9, 17, 17, 'Y').rows(15, 6, ['YY.YY', '.YYY.']).px('K', [17, 6]);
    const g2 = part().rect(21, 12, 25, 17, 'W').outline();
    g2.rect(23, 12, 23, 17, 'R').px('R', [22, 11], [24, 11]);
    const body = part().poly([[3, 10], [7, 9], [10, 15], [13, 17], [20, 17], [24, 14], [26, 9], [29, 7], [31, 9], [31, 13], [28, 20], [25, 24], [7, 24], [4, 20]], 'R').outline();
    body.shade('R', 'U', { depth: 2 }).edge('R', 'Y', 't', { against: 'K' });
    body.star(15.5, 20.5, 2.6, 'Y').px('K', [29, 10], [28, 10], [28, 11]).px('O', [17, 22], [14, 22], [16, 20]);
    s.sprinkle('W', 10, 4, { only: 'C', y1: 22, avoid: body });
    return s.draw(runner).draw(sack).draw(g1).draw(g2).draw(body);
  }],

  ['nutcracker', () => {
    const s = scene(S, S, 'G').dots('D', 6, 6, { x0: 2, y0: 2 }).band(32, 33, 'N');
    const legs = part().rect(12, 26, 15, 29, 'B').rect(18, 26, 21, 29, 'B').rect(11, 30, 15, 32, 'K').rect(18, 30, 22, 32, 'K').outline();
    legs.px('W', [12, 26], [12, 27], [18, 26], [18, 27]);
    const arms = part().rect(6, 18, 8, 26, 'R').rect(25, 18, 27, 26, 'R').outline();
    arms.rect(6, 25, 8, 26, 'A').rect(25, 25, 27, 26, 'A').rect(6, 23, 8, 23, 'Y').rect(25, 23, 27, 23, 'Y').rect(27, 18, 27, 22, 'U');
    const coat = part().rect(9, 17, 24, 25, 'R').outline();
    coat.shade('R', 'U', { depth: 2 }).rect(9, 24, 24, 25, 'K').rect(15, 24, 18, 25, 'Y');
    for (const y of [19, 21, 23]) coat.rect(13, y, 20, y, 'Y').px('W', [16, y], [17, y]);
    const pads = part().rect(5, 16, 10, 17, 'Y').rect(23, 16, 28, 17, 'Y').outline();
    const head = part().rect(11, 9, 22, 16, 'A').rect(10, 9, 10, 15, 'W').rect(23, 9, 23, 15, 'W').poly([[11, 16], [22, 16], [19, 20], [14, 20]], 'W').outline();
    head.rect(13, 10, 14, 11, 'K').rect(19, 10, 20, 11, 'K').px('W', [13, 10], [19, 10]).px('R', [16, 12], [17, 12]);
    head.rows(12, 12, ['K........K', '.KKKKKKKK.', '.KWKWWKWK.', '.KWKWWKWK.', '.KKKKKKKK.']);
    const hat = part().rect(11, 1, 22, 8, 'V').outline();
    hat.rect(11, 7, 22, 8, 'Y').rows(15, 2, ['.YY.', 'YRRY', 'YRRY', '.YY.']).rect(12, 1, 12, 5, 'B').px('B', [13, 1]).rect(21, 1, 22, 6, 'K');
    for (const [x, y] of [[3, 5], [30, 7], [3, 28], [30, 27]]) s.twinkle(x, y, 'Y');
    return s.draw(legs).draw(arms).draw(coat).draw(pads).draw(head).draw(hat);
  }],

  ['toy train', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 12, y1: 26 }).band(30, 30, 'S').band(31, 33, 'N');
    for (let x = 1; x < S; x += 4) s.rect(x, 31, x + 1, 31, 'K');
    const steam = part().circ(22.5, 2.6, 2.3, 'W').circ(17, 2.6, 2.9, 'W').circ(11, 3.2, 2.2, 'W').circ(6, 2.6, 1.5, 'W');
    steam.px('S', [18, 5], [19, 4], [23, 4], [12, 5], [17, 5], [11, 5]);
    const frame = part().rect(4, 21, 30, 23, 'U').poly([[30, 21], [33, 28], [29, 28]], 'Y').outline();
    frame.px('O', [31, 26], [32, 27], [31, 27], [30, 27]);
    const boiler = part().rrect(13, 12, 29, 20, 2, 'R').outline();
    boiler.shade('R', 'U', { depth: 2 }).rect(17, 12, 17, 20, 'Y').rect(24, 12, 24, 20, 'Y').px('O', [17, 20], [24, 20], [17, 19], [24, 19]).rect(19, 13, 22, 13, 'W').rect(28, 14, 29, 16, 'Y');
    const funnel = part().rect(24, 7, 26, 11, 'U').rect(23, 5, 27, 6, 'Y').outline();
    funnel.px('O', [27, 6], [27, 5]);
    const dome = part().rows(18, 9, ['.YY.', 'YYYY', 'YYYY']).outline();
    dome.px('O', [21, 10], [21, 11]).px('W', [19, 10]);
    const cab = part().rect(5, 8, 13, 20, 'G').outline();
    cab.shade('G', 'D', { depth: 2 }).rect(7, 10, 11, 14, 'K').rect(8, 11, 11, 14, 'C').px('W', [8, 11], [9, 11], [8, 12]).rect(6, 17, 12, 17, 'Y');
    const roof = part().rect(3, 6, 15, 7, 'Y').outline();
    roof.rect(3, 7, 15, 7, 'O');
    const wheels = part().circ(9.5, 25, 4.4, 'Y').circ(19, 26.5, 3, 'Y').circ(26.5, 26.5, 3, 'Y').outline();
    wheels.shade('Y', 'O').circ(9.5, 25, 1.6, 'R').circ(19, 26.5, 1, 'R').circ(26.5, 26.5, 1, 'R').px('K', [9, 25], [10, 25]);
    return s.draw(steam).draw(frame).draw(boiler).draw(funnel).draw(dome).draw(cab).draw(roof).draw(wheels);
  }],

  ['fairy lights', () => {
    const s = scene(S, S, 'V');
    const all = part();
    const bulb = (x, y, c, lo) => {
      const b = part().rows(x - 3, y + 3, ['..ccc..', '.ccccc.', 'ccccccc', 'ccccccc', 'ccccccc', 'ccccccc', '.ccccc.', '..ccc..', '...c...'].map((r) => r.replaceAll('c', c))).rect(x - 2, y + 1, x + 2, y + 2, 'S').outline();
      b.px(lo, [x + 3, y + 6], [x + 3, y + 7], [x + 3, y + 8], [x + 2, y + 8], [x + 2, y + 9], [x + 1, y + 10], [x + 1, y + 9], [x + 2, y + 7]);
      b.px('W', [x - 2, y + 5], [x - 2, y + 6], [x - 1, y + 4], [x - 1, y + 5], [x - 2, y + 1], [x - 1, y + 1]).px('K', [x, y + 2], [x - 2, y + 2], [x + 2, y + 2]);
      all.draw(b);
    };
    bulb(4, 3, 'R', 'U'); bulb(12, 5, 'Y', 'O'); bulb(21, 5, 'P', 'V'); bulb(29, 3, 'O', 'R');
    bulb(8, 18, 'M', 'R'); bulb(17, 19, 'O', 'R'); bulb(26, 18, 'Y', 'O');
    all.curve([-1, 1], [16.5, 9], [34, 1], 'G').curve([-1, 16], [16.5, 24], [34, 16], 'G');
    s.sprinkle('W', 9, 11, { only: 'V', avoid: all, clear: 1 });
    for (const [x, y] of [[16, 16], [1, 29], [32, 30]]) s.twinkle(x, y, 'Y');
    return s.draw(all);
  }],

  ['chimney', () => {
    const s = scene(S, S, 'B');
    s.circ(25, 9.5, 8.8, 'Y').px('O', [29, 14], [30, 13], [29, 15], [19, 12], [20, 12], [19, 13], [31, 8], [32, 8], [26, 16], [27, 16], [21, 5], [22, 4]);
    s.ell(6, 37, 15, 7, 'W').ell(28, 38, 13, 7, 'W').px('S', [2, 32], [3, 33], [29, 33], [30, 32]);
    const stack = part().rect(9, 25, 24, 33, 'R').outline();
    for (let r = 0; r < 3; r++) {
      stack.rect(9, 27 + r * 3, 24, 27 + r * 3, 'U');
      for (let x = 11 + (r % 2 ? 3 : 0); x <= 24; x += 6) stack.rect(x, 25 + r * 3, x, 26 + r * 3, 'U');
    }
    stack.edge('R', 'U', 'r', { against: 'K' });
    const slab = part().rect(7, 22, 26, 24, 'R').outline();
    slab.px('U', [12, 22], [12, 23], [19, 22], [19, 23], [26, 22], [26, 23]).rect(7, 24, 26, 24, 'U');
    const cap = part().rrect(7, 19, 26, 21, 1, 'W').circ(9.5, 22.5, 1.6, 'W').circ(15, 22, 1.4, 'W').circ(23, 23, 1.8, 'W').outline();
    cap.shade('W', 'S');
    const leg = (x0, xc, dir) => {
      const lo = dir < 0 ? xc - 5 : xc - 2, hi = dir < 0 ? xc + 1 : xc + 4;
      const boot = part().rect(xc - 2, 6, xc + 1, 9, 'K').rrect(lo, 2, hi, 5, 1, 'K').outline();
      boot.rect(lo + 1, 2, hi - 1, 2, 'N').px('S', [xc - 1, 7], [xc - 1, 8], [dir < 0 ? lo + 1 : hi - 1, 4]);
      const trouser = capsule(part(), x0, 19, xc - 0.5, 13, 2.6, 'R').outline();
      trouser.shade('R', 'U');
      const cuff = part().rrect(xc - 3, 10, xc + 2, 12, 1, 'W').outline();
      cuff.px('S', [xc + 2, 11], [xc + 2, 12], [xc + 1, 12]);
      return part().draw(boot).draw(trouser).draw(cuff);
    };
    const sack = part().circ(4.5, 27, 4.2, 'N').poly([[2, 23], [1, 20], [5, 21], [8, 20], [7, 23]], 'N').outline();
    sack.shade('N', 'U').rect(2, 23, 7, 23, 'Y');
    s.sprinkle('W', 8, 2, { only: 'B', y1: 26 });
    return s.draw(sack).draw(stack).draw(leg(13.5, 11, -1)).draw(leg(19.5, 22, 1)).draw(slab).draw(cap);
  }],

  ['fireplace', () => {
    const s = scene(S, S, 'A').dots('W', 6, 4, { x0: 2, y0: 2, y1: 6 }).band(32, 33, 'N');
    const fp = part().rect(3, 9, 30, 30, 'R').outline();
    for (let r = 0; r < 8; r++) {
      fp.rect(3, 11 + r * 3, 30, 11 + r * 3, 'U');
      for (let x = 5 + (r % 2 ? 3 : 0); x <= 30; x += 6) fp.rect(x, 9 + r * 3, x, 10 + r * 3, 'U');
    }
    fp.rrect(8, 18, 25, 30, 3, 'K').rect(8, 27, 25, 30, 'K');
    fp.rows(11, 20, ['.....O......', '..O..OO..O..', '..OO.OYO.OO.', '.OYOOOYYOOO.', '.OYYOYYYOYYO', 'OOYYYYWYYYYO', 'OYYYWWWWYYOO']);
    fp.rect(10, 27, 23, 28, 'N').rect(12, 29, 21, 29, 'N').px('A', [10, 27], [11, 27], [23, 27], [22, 27], [12, 29]);
    const mantel = part().rect(1, 6, 32, 8, 'N').outline();
    mantel.rect(1, 6, 32, 6, 'A');
    const sock = (x, c) => {
      const k = part().rows(x, 10, ['WWWWW.', 'WWWWW.', '.ccc..', '.ccc..', '.cccc.', '.ccccc', '..cccc'].map((r) => r.replaceAll('c', c))).outline();
      return k.px('W', [x + 2, 14]);
    };
    const wreath = part().circ(M, 2.5, 3, 'G').circ(M, 2.5, 1, '.').outline();
    wreath.px('R', [15, 4], [16, 5], [17, 5], [18, 4], [14, 1], [19, 2]);
    const candle = (x) => part().rect(x, 2, x + 1, 5, 'W').outline().px('Y', [x, 0], [x + 1, 0], [x, 1]).px('O', [x + 1, 1]);
    const all = part().draw(fp).draw(wreath).draw(candle(5)).draw(candle(27)).draw(mantel).draw(sock(4, 'G')).draw(sock(14, 'Y')).draw(sock(24, 'B'));
    return s.draw(all.shift(0, 1));
  }],

  ['moon sleigh', () => {
    const s = scene(S, S, 'B');
    s.circ(17, 13, 13.2, 'Y').px('O', [10, 5], [11, 5], [10, 6], [25, 20], [26, 20], [26, 21], [14, 23], [15, 23], [15, 24], [24, 5], [25, 5], [7, 11], [7, 12]);
    s.ell(5, 37, 14, 8, 'W').ell(27, 38, 15, 9, 'W').px('S', [1, 31], [2, 32], [31, 31], [32, 32], [14, 32], [15, 33], [16, 33]);
    const house = (x, y) => part().rect(x, y, x + 6, y + 5, 'V').poly([[x - 1, y], [x + 3, y - 4], [x + 7, y]], 'W').outline().rect(x + 1, y + 1, x + 2, y + 2, 'Y').rect(x + 4, y + 2, x + 5, y + 5, 'R').px('S', [x + 5, y - 1], [x + 6, y - 1], [x + 4, y - 2]);
    const deer = ['........K.K', '........KKK', '.......KKK.', 'K......KKKK', '.KKKKKKKK..', '.KKKKKKKK..', '.KK....KK..', 'KK......KK.', 'K........K.'];
    const fly = part();
    fly.rows(0, 12, ['....W........', '...RR........', '..RRRR.......', '...KK........', 'K.KKKK.....K.', 'KKKKKKK...KK.', 'KKKKKKKKKKK..', '.KKKKKKKKK...', '..K.....K...K', '.KKKKKKKKKKK.']);
    fly.rows(13, 8, deer).rows(23, 3, deer);
    fly.line(12, 15, 14, 13, 'K').line(23, 11, 24, 8, 'K').px('R', [33, 5], [33, 6]);
    s.sprinkle('W', 7, 6, { only: 'B', y1: 26 });
    const pine = (x, y) => part().rows(x, y, ['..D..', '.DDD.', '.DDD.', 'DDDDD', 'DDDDD']).outline().px('W', [x + 2, y], [x + 1, y + 1]);
    return s.draw(pine(13, 28)).draw(pine(17, 29)).draw(house(3, 28)).draw(house(23, 29)).draw(fly);
  }],
];
