// Mermiggle Mermaggle: under the sea. 36 x 36.
import { scene, layer } from './draw.mjs';

const S = 36;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// The same "random" numbers every time for the same seed.
const rng = (seed) => { let a = seed * 7919 + 13; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };

// A smooth tube through [x, y, radius] points: tails, tentacles, necks.
function tube(l, pts, c) {
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k <= 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      const f = (j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      const x = f(0), y = f(1), r = Math.max(0.3, f(2));
      l.where((px, py) => (px - x) ** 2 + (py - y) ** 2 <= r * r, c);
      if (r < 0.8) l.set(Math.round(x), Math.round(y), c);
    }
  }
  return l;
}

// Sea floor from row y down, with a gently rolling top and a few specks.
function seabed(l, y, c = 'A', speck = 'N', seed = 1, amp = 1.2, wave = 6) {
  for (let x = 0; x < S; x++) l.rect(x, y + Math.round(Math.sin(x / wave + seed) * amp), x, S - 1, c);
  if (speck) {
    const r = rng(seed);
    for (let x = 1 + Math.floor(r() * 3); x < S - 1; x += 3 + Math.floor(r() * 3)) {
      const yy = y + 2 + Math.floor(r() * Math.max(1, S - y - 3));
      if (l.get(x, yy) === c) l.set(x, yy, speck);
    }
  }
  return l;
}

// A bubble with its top left at (x, y): 1 is a dot, 3 and 4 are little rings, 5 a ring with a shine.
function bubble(l, x, y, n = 3, c = 'W') {
  const shapes = { 1: ['c'], 2: ['cc', 'cc'], 3: ['.c.', 'c.c', '.c.'], 4: ['.cc.', 'c..c', 'c..c', '.cc.'], 5: ['.ccc.', 'cW..c', 'c...c', 'c...c', '.ccc.'] };
  return l.rows(x, y, shapes[n].map((r) => r.replaceAll('c', c)));
}

// A wavy strand of seaweed, w wide, growing h pixels up from (x, base).
function weed(l, x, base, h, c, phase = 0, w = 2) {
  for (let i = 0; i < h; i++) {
    const dx = Math.round(Math.sin((i + phase) / 2.1) * 1.1);
    l.rect(x + dx, base - i, x + dx + (i > h - 3 ? Math.max(0, w - 2) : w - 1), base - i, c);
  }
  return l;
}

export const pictures = [
  ['mermaid tail', () => {
    const s = scene(S, S, 'O');
    s.circ(17.5, 28, 13, 'Y');
    s.rect(1, 7, 7, 7, 'M').rect(3, 8, 10, 8, 'M').rect(27, 13, 34, 13, 'M').rect(30, 14, 35, 14, 'M').rect(0, 18, 3, 18, 'M').rect(32, 21, 35, 21, 'M');
    s.band(29, 35, 'B');
    for (const [x, y, w] of [[1, 31, 4], [30, 31, 5], [2, 34, 4], [29, 34, 5], [0, 32, 2]]) s.rect(x, y, x + w - 1, y, 'C');
    s.rect(6, 30, 9, 30, 'Y').rect(25, 30, 29, 30, 'Y');
    const tail = part();
    tube(tail, [[17.5, 35, 5.2], [14.5, 28, 5], [16, 21, 4], [18.5, 16.5, 2.9], [18.5, 14, 2.4]], 'G');
    tail.rect(0, 33, 35, 35, '.').outline().shade('G', 'D', { depth: 2 });
    tail.where((x, y) => tail.get(x, y) === 'G' && y > 16 && y % 2 === 0 && (x + (y / 2 % 2) * 2) % 4 === 0, 'Y');
    const fluke = part();
    tube(fluke, [[18.5, 13.5, 2.2], [12.5, 11, 3.3], [8, 7.5, 2.7], [5.5, 3, 0.7]], 'C');
    tube(fluke, [[18.5, 13.5, 2.2], [24.5, 11, 3.3], [29, 7.5, 2.7], [31.5, 3, 0.7]], 'C');
    fluke.outline().shade('C', 'B');
    fluke.line(15, 11, 9, 7, 'W').line(13, 12, 7, 6, 'B').line(21, 11, 27, 7, 'W').line(23, 12, 29, 7, 'B').px('W', [7, 5], [28, 5]);
    fluke.rect(16, 15, 20, 15, 'D').px('Y', [17, 15], [19, 15]);
    const foam = part();
    for (const [x, y, r] of [[7, 32.5, 1.7], [10.5, 33, 2.3], [14, 33.6, 2.4], [18, 33.8, 2.4], [22, 33.6, 2.4], [25.5, 33, 2.3], [29, 32.5, 1.7]]) foam.circ(x, y, r, 'W');
    foam.px('W', [5, 28], [30, 27], [8, 26], [27, 29], [3, 31], [32, 30], [9, 29]).px('C', [9, 35], [10, 35], [14, 35], [15, 35], [21, 35], [22, 35], [26, 35], [27, 35]);
    return s.draw(tail).draw(fluke).draw(foam);
  }],

  ['scallop shell', () => {
    const s = scene(S, S, 'C');
    s.band(0, 3, 'B');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5) > 0.2) s.set(x, 4, 'B');
    seabed(s, 30, 'A', 'N', 2, 1, 5);
    const back = part();
    weed(back, 1, 31, 13, 'G', 0); weed(back, 4, 31, 7, 'G', 3); weed(back, 32, 31, 15, 'G', 2);
    const sh = part();
    const hx = 17.5, hy = 28.5, half = 1.13, n = 7;
    const inEll = (x, y) => ((x - 17.5) / 14) ** 2 + ((y - 15.5) / 12.5) ** 2 <= 1;
    sh.where((x, y) => inEll(x, y) && Math.abs(Math.atan2(x - hx, hy - y)) <= half, 'M');
    for (let i = 0; i < n; i++) {
      const th = -half + (2 * half * (i + 0.5)) / n;
      let d = 4;
      while (inEll(hx + Math.sin(th) * d, hy - Math.cos(th) * d)) d += 0.25;
      sh.circ(hx + Math.sin(th) * (d - 1.3), hy - Math.cos(th) * (d - 1.3), 2.8, 'M');
    }
    sh.poly([[11, 27], [24, 27], [22, 30], [13, 30]], 'M');
    sh.outline();
    // fluted ribs: a groove down the right of each, a lit edge down the left, the two right-hand ribs in shadow
    const ribAt = (x, y) => { const f = ((Math.atan2(x - hx, hy - y) + half) / (2 * half)) * n; return [Math.floor(f), f - Math.floor(f)]; };
    const wide = (x, y) => ((2 * half) / n) * Math.hypot(x - hx, y - hy);
    sh.where((x, y) => sh.get(x, y) === 'M' && y < 27 && ribAt(x, y)[0] >= 6, 'R');
    sh.where((x, y) => { const c = sh.get(x, y); if ((c !== 'M' && c !== 'R') || y >= 27) return false; const [i, fr] = ribAt(x, y); return i >= 0 && i < n - 1 && (1 - fr) * wide(x, y) < 1.05 && c === 'R'; }, 'U');
    sh.where((x, y) => { if (sh.get(x, y) !== 'M' || y >= 27) return false; const [i, fr] = ribAt(x, y); return i >= 0 && i < n - 1 && (1 - fr) * wide(x, y) < 1.05; }, 'R');
    sh.where((x, y) => { if (sh.get(x, y) !== 'M' || y >= 26) return false; const [, fr] = ribAt(x, y); return wide(x, y) > 3.6 && fr * wide(x, y) < 1; }, 'W');
    sh.edge('M', 'R', 'b', { against: 'K' });
    sh.where((x, y) => 'MW'.includes(sh.get(x, y) || '-') && y < 27 && Math.hypot(x - hx, y - hy) < 5.5, 'R');
    sh.rect(12, 27, 23, 27, 'U').swap('M', 'R', (x, y) => y >= 29 || x >= 21 && y >= 28).px('W', [12, 28], [13, 28]);
    const star = part().rows(27, 28, ['...Y...', '...Y...', 'YYYYYYY', '.YYYYY.', '..YYY..', '.YY.YY.', '.Y...Y.']).outline();
    star.px('O', [30, 31], [33, 30], [31, 32], [32, 33], [32, 34], [30, 30]);
    s.draw(back).draw(sh).draw(star);
    bubble(s, 1, 6, 4); bubble(s, 1, 13, 3); bubble(s, 32, 5, 3); bubble(s, 34, 10, 1); bubble(s, 6, 8, 1); bubble(s, 30, 2, 1);
    return s;
  }],

  ['starfish', () => {
    const s = scene(S, S, 'A');
    for (let x = 0; x < S; x++) {
      const y = 4 + Math.round(Math.sin(x / 3.2) * 1.3);
      s.rect(x, 0, x, y, 'C').rect(x, y + 1, x, y + 2, 'W').set(x, y + 3, 'Y');
    }
    s.band(0, 1, 'B');
    for (const [x, y] of [[3, 12], [9, 32], [31, 12], [28, 34], [5, 22], [33, 24], [16, 34], [1, 27], [34, 33], [24, 9], [11, 9], [2, 17]]) s.set(x, y, 'N');
    const st = part(), cx = 17, cy = 20.4;
    const tips = [];
    for (let i = 0; i < 5; i++) {
      const a = ((-90 - 10 + 72 * i) * Math.PI) / 180;
      tips.push(a);
      tube(st, [[cx, cy, 6], [cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 4.1], [cx + Math.cos(a) * 13.5, cy + Math.sin(a) * 13.5, 2.2]], 'O');
    }
    st.outline().edge('O', 'R', 'br', { against: 'K' });
    for (const a of tips) {
      for (const d of [8, 11, 13.5]) st.set(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 'Y');
      const b = a - 0.32;
      st.set(Math.round(cx + Math.cos(b) * 9.5), Math.round(cy + Math.sin(b) * 9.5), 'Y');
    }
    st.face(17.5, 20, { gap: 6, eyes: 'big', mouth: 'smile', blush: 'M' });
    st.px('W', [12, 16], [13, 15], [13, 8], [4, 17]);
    const bits = part().rows(1, 29, ['.MMM.', 'MMWMM', 'MWMMM', 'MMMWM', '.MMM.']).rows(29, 30, ['.MM.', 'MWMM', 'MMMM']).outline();
    bits.px('R', [5, 32], [4, 33], [32, 32]);
    return s.draw(bits).draw(st);
  }],

  ['seahorse', () => {
    const s = scene(S, S, 'B');
    s.band(31, 35, 'V');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3 + 1) > 0) s.set(x, 30, 'V');
    const back = part();
    weed(back, 3, 35, 21, 'D', 0, 2); weed(back, 7, 35, 12, 'G', 2, 2); weed(back, 32, 35, 9, 'D', 4, 2);
    // a little pink coral in the corner
    tube(back, [[28.5, 35, 1.4], [28.5, 31, 1.3], [26, 28, 1.1], [25.5, 25.5, 1]], 'M'); tube(back, [[28.5, 32, 1.2], [31, 29, 1.1], [31.5, 26.5, 1]], 'M'); tube(back, [[26.5, 29, 1], [28.5, 27.5, 0.9]], 'M');
    back.px('R', [29, 35], [29, 34], [29, 33], [29, 32], [32, 28], [32, 27], [26, 27], [26, 26]).px('W', [25, 25], [31, 26]);
    const fin = part().poly([[23, 14], [28, 13], [31, 17], [30, 22], [24, 23]], 'O').outline();
    fin.line(25, 16, 28, 14, 'R').line(25, 18, 30, 17, 'R').line(25, 20, 30, 20, 'R').line(25, 22, 29, 22, 'R');
    const h = part();
    tube(h, [[17.5, 10, 3.4], [20, 14, 4.2], [20.5, 19.5, 5.2], [19, 25, 3.8], [16, 29.5, 2.6], [12, 31, 2], [9, 28.5, 1.7], [11, 25.5, 1.4], [13.5, 27, 1]], 'Y');
    h.circ(16, 8.5, 4.6, 'Y').rect(7, 8, 12, 10, 'Y').rect(6, 7, 7, 10, 'Y');
    h.rows(14, 2, ['.Y..Y..', '.YY.YY.Y', 'YYYYYYYY']);
    h.outline().edge('Y', 'O', 'br', { against: 'K' });
    for (const y of [14, 17, 20, 23]) for (let x = 13; x < 20; x++) if (h.get(x, y) === 'Y') h.set(x, y, 'O');
    for (const [x, y] of [[17, 27], [15, 29], [12, 30], [10, 28]]) if (h.get(x, y) === 'Y') h.set(x, y, 'O');
    h.rect(14, 7, 15, 8, 'K').px('W', [14, 7]).px('M', [16, 10], [17, 10], [15, 10]).px('W', [18, 6], [19, 7], [22, 16], [23, 17]);
    h.px('O', [7, 10], [8, 10], [9, 10], [10, 10], [11, 10]).px('K', [6, 9]);
    s.draw(back).draw(fin).draw(h);
    bubble(s, 1, 3, 4); bubble(s, 3, 10, 3); bubble(s, 6, 1, 1); bubble(s, 29, 5, 3); bubble(s, 32, 10, 1); bubble(s, 27, 2, 1);
    return s;
  }],

  ['octopus', () => {
    const s = scene(S, S, 'C');
    s.band(0, 2, 'B');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 2) > 0.2) s.set(x, 3, 'B');
    seabed(s, 31, 'A', 'N', 4, 1, 5);
    s.px('N', [2, 33], [17, 34], [18, 34], [33, 33], [9, 35], [27, 35]);
    const legs = part();
    tube(legs, [[9, 17, 2.8], [4.5, 18.5, 2.5], [2.2, 15, 1.9], [3.8, 11.5, 1.2]], 'P');
    tube(legs, [[10.5, 20.5, 2.9], [7, 26, 2.6], [3.6, 29.5, 2], [1.6, 27, 1.2]], 'P');
    tube(legs, [[14, 21.5, 2.9], [12.6, 27.5, 2.6], [10.8, 32, 2], [8, 33.2, 1.2]], 'P');
    legs.mirror(17.5).outline().shade('P', 'V');
    legs.px('M', [3, 19], [2, 17], [2, 14], [6, 27], [4, 30], [2, 29], [12, 29], [11, 32], [9, 33]);
    legs.px('M', [32, 19], [33, 17], [33, 14], [29, 27], [31, 30], [33, 29], [23, 29], [24, 32], [26, 33]);
    const head = part().ell(17.5, 12.5, 10.5, 9.5, 'P').outline();
    head.shade('P', 'V', { depth: 2 }).glint(11, 6, 'M', 3).px('M', [10, 8]);
    head.rect(12, 12, 14, 15, 'W').rect(21, 12, 23, 15, 'W').rect(13, 13, 14, 15, 'K').rect(21, 13, 22, 15, 'K').px('W', [13, 13], [21, 13]);
    head.px('K', [16, 17], [17, 18], [18, 18], [19, 17]).px('M', [10, 17], [11, 17], [24, 17], [25, 17]);
    s.draw(legs).draw(head);
    bubble(s, 30, 5, 3); bubble(s, 33, 2, 1); bubble(s, 28, 2, 1);
    return s;
  }],

  ['jellyfish', () => {
    const s = scene(S, S, 'V');
    s.band(0, 4, 'B');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.6 + 1) > 0) s.set(x, 5, 'B');
    s.band(32, 35, 'K');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.6) > 0.1) s.set(x, 31, 'K');
    const arms = part();
    for (const [x, ph, len] of [[7, 0, 29], [11, 2, 33], [24, 1, 33], [28, 3, 29]]) for (let y = 17; y < len; y++) arms.set(x + Math.round(Math.sin((y + ph * 2) / 2.4) * 1.3), y, 'M');
    for (const [x, ph, len] of [[14, 0, 29], [17, 3, 32], [20, 6, 28]]) for (let y = 17; y < len; y++) {
      const dx = Math.round(Math.sin((y + ph) / 2.2) * 1.2);
      arms.px('W', [x + dx, y]).px('P', [x + dx + 1, y]);
    }
    const bell = part().ell(17.5, 14, 12.5, 11, 'M').rect(0, 16, 35, 35, '.');
    for (const x of [7, 11.2, 15.4, 19.6, 23.8, 28]) bell.circ(x, 15.6, 2, 'M');
    bell.outline().shade('M', 'P', { depth: 2 });
    bell.arc(17.5, 14, 9.5, 8.2, 192, 244, 'W', 1.8).px('W', [20, 5], [21, 5]);
    bell.face(17.5, 11, { gap: 6, eyes: 'big', mouth: 'smile', blush: null }).px('R', [11, 12], [12, 12], [12, 13], [24, 12], [25, 12], [24, 13]);
    s.draw(arms).draw(bell);
    s.px('C', [3, 9], [31, 8], [33, 21], [2, 25], [31, 28], [5, 15], [4, 29]).twinkle(32, 14, 'C').twinkle(3, 20, 'C');
    s.px('Y', [1, 13], [33, 25], [30, 19], [5, 27], [2, 2], [29, 2], [9, 30], [26, 30], [33, 6]);
    return s;
  }],

  ['clownfish', () => {
    const s = scene(S, S, 'B');
    s.band(0, 2, 'C');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 1) > 0.2) s.set(x, 3, 'C');
    const back = part();
    [23, 25, 27, 28, 27, 28, 27, 25, 23].forEach((top, i) => back.rrect(i * 4 + 1, top, i * 4 + 3, 35, 1, 'P').rect(i * 4 + 3, top + 1, i * 4 + 3, 35, 'V'));
    const fish = part();
    fish.ell(30, 17, 3.6, 5.6, 'O').ell(15, 8.8, 7.5, 3, 'O').ell(11.5, 25.6, 3, 2.4, 'O').ell(21, 25, 2.8, 2.2, 'O');
    const inBody = (x, y) => ((x - 15.5) / 11.5) ** 2 + ((y - 17) / 8.6) ** 2 <= 1;
    fish.where(inBody, 'O');
    fish.outline().edge('O', 'R', 'b', { against: 'K' });
    for (const [x0, x1] of [[10, 11], [17, 19], [25, 26]]) {
      fish.where((x, y) => inBody(x, y) && (x === x0 - 1 || x === x1 + 1), 'K');
      fish.where((x, y) => inBody(x, y) && x >= x0 && x <= x1, 'W');
    }
    fish.rect(5, 13, 7, 15, 'W').rect(6, 14, 7, 15, 'K').px('K', [4, 20], [5, 21], [6, 21]).px('M', [6, 18], [7, 18]);
    fish.px('Y', [6, 10], [7, 10], [13, 10], [14, 10], [22, 11], [14, 7], [15, 7], [30, 13], [13, 20], [14, 20], [13, 21], [14, 21]);
    fish.px('K', [14, 18], [15, 19], [15, 20], [15, 21], [14, 22], [33, 14], [33, 15], [33, 19], [33, 20], [32, 12], [32, 22]);
    const front = part();
    const tops = [28, 30, 31, 32, 31, 32, 31, 30, 28];
    tops.forEach((top, i) => front.rrect(i * 4, top, i * 4 + 3, 35, 1, 'M'));
    front.outline();
    tops.forEach((top, i) => front.rect(i * 4 + 3, top + 1, i * 4 + 3, 35, 'U').px('W', [i * 4 + 1, top + 1]));
    s.draw(back).draw(fish).draw(front);
    bubble(s, 1, 9, 3); bubble(s, 3, 6, 1); bubble(s, 30, 5, 4); bubble(s, 33, 11, 1);
    return s;
  }],

  ['angelfish', () => {
    const s = scene(S, S, 'D');
    weed(s, 0, 35, 30, 'G', 0, 2); weed(s, 33, 35, 33, 'G', 1, 2); weed(s, 29, 35, 12, 'G', 4, 2); weed(s, 3, 35, 11, 'G', 5, 2);
    s.band(33, 35, 'A');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3) > 0.3) s.set(x, 32, 'A');
    s.px('N', [3, 34], [9, 35], [16, 34], [23, 35], [29, 34], [33, 35], [20, 33], [13, 33]);
    const f = part();
    f.poly([[10, 12], [14, 7], [23, 2], [22, 7], [20, 13]], 'Y');
    f.poly([[10, 24], [14, 29], [23, 32], [22, 28], [20, 23]], 'Y');
    f.poly([[19, 16], [24, 16], [31, 10], [29.5, 18], [31, 26], [24, 20], [19, 20]], 'Y');
    const inBody = (x, y) => ((x - 13.5) / 7.6) ** 2 + ((y - 18) / 8) ** 2 <= 1;
    f.where(inBody, 'Y').poly([[3, 18], [7, 15], [7, 21]], 'Y');
    f.outline().edge('Y', 'O', 'br', { against: 'K' });
    f.where((x, y) => 'YO'.includes(f.get(x, y) || '-') && ((x >= 10 && x <= 11 && inBody(x, y)) || (x >= 15 && x <= 16) || (x >= 20 && x <= 20 && y > 13 && y < 23)), 'V');
    f.line(18, 8, 21, 5, 'O').line(18, 28, 21, 30, 'O').line(24, 17, 28, 14, 'O').line(24, 18, 28, 18, 'O').line(24, 19, 28, 22, 'O');
    f.rect(6, 15, 8, 17, 'W').rect(6, 16, 7, 17, 'K').px('W', [6, 16]).px('K', [4, 19], [5, 20]).px('W', [12, 12], [13, 11], [13, 12], [18, 13]);
    f.line(9, 26, 6, 31, 'O').line(12, 27, 11, 31, 'O');
    s.draw(f);
    bubble(s, 3, 9, 3); bubble(s, 5, 3, 4); bubble(s, 2, 14, 1); bubble(s, 28, 4, 3); bubble(s, 26, 9, 1);
    return s;
  }],

  ['pufferfish', () => {
    const s = scene(S, S, 'P');
    s.band(31, 35, 'V');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3 + 2) > 0) s.set(x, 30, 'V');
    s.band(0, 1, 'M');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5) > 0.2) s.set(x, 2, 'M');
    const fins = part().ell(4.5, 19, 2.5, 3.6, 'O').ell(30.5, 19, 2.5, 3.6, 'O').poly([[14, 8], [17.5, 2.5], [21, 8]], 'O').outline();
    fins.px('R', [3, 18], [3, 20], [4, 22], [32, 18], [32, 20], [31, 22], [17, 5], [18, 5], [17, 6], [18, 6]);
    const b = part().circ(17.5, 18.5, 10.6, 'Y');
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * Math.PI * 2;
      b.line(17.5 + Math.cos(a) * 10, 18.5 + Math.sin(a) * 10, 17.5 + Math.cos(a) * 12.6, 18.5 + Math.sin(a) * 12.6, 'Y');
    }
    b.outline();
    b.where((x, y) => b.get(x, y) === 'Y' && ((x - 17.5) / 9) ** 2 + ((y - 26.5) / 6.6) ** 2 <= 1, 'W');
    b.edge('Y', 'O', 'br', { against: 'K' }).edge('W', 'S', 'br', { against: 'K' });
    b.px('O', [10, 11], [11, 10], [14, 9], [22, 9], [25, 11], [9, 14], [26, 14], [18, 11], [17, 8]);
    b.px('S', [13, 25], [14, 26], [21, 26], [22, 25], [17, 27], [18, 27]);
    b.circ(12.5, 16.5, 2.6, 'W').circ(22.5, 16.5, 2.6, 'W').rect(12, 16, 14, 18, 'K').rect(21, 16, 23, 18, 'K').px('W', [12, 16], [21, 16]);
    b.rows(16, 20, ['.KK.', 'KRRK', 'KRRK', '.KK.']).px('M', [9, 20], [10, 20], [9, 21], [25, 20], [26, 20], [26, 21]);
    b.glint(11, 12, 'W', 2);
    s.draw(fins).draw(b);
    bubble(s, 1, 5, 4); bubble(s, 31, 7, 3); bubble(s, 33, 3, 1); bubble(s, 5, 11, 1); bubble(s, 30, 27, 1); bubble(s, 3, 27, 3);
    return s;
  }],

  ['whale', () => {
    const s = scene(S, S, 'C');
    s.circ(1.5, 1.5, 5, 'Y').rect(0, 15, 5, 15, 'W').rect(1, 14, 3, 14, 'W').rect(19, 4, 25, 4, 'W').rect(20, 3, 23, 3, 'W');
    const spout = part().rect(11, 7, 12, 12, 'W');
    spout.arc(8, 7.5, 3.4, 3.6, 180, 360, 'W', 2).arc(15.5, 7.5, 3.4, 3.6, 180, 360, 'W', 2).px('W', [4, 10], [5, 12], [19, 10], [18, 12], [8, 10], [15, 10], [11, 4], [12, 3]);
    spout.px('B', [12, 9], [12, 10], [12, 11], [19, 7], [19, 8], [6, 9]);
    const boat = part().rows(31, 22, ['..W..', '..WW.', '..WWW', '..WWW', '..K..', 'RRRRR', '.RRR.']);
    const w = part();
    tube(w, [[20, 20.5, 6.6], [26, 19.5, 4.2], [30, 15.5, 2.5], [30.5, 12.5, 1.8]], 'B');
    w.ell(14, 20, 11.5, 8, 'B');
    tube(w, [[30.5, 12.5, 1.6], [28, 9.5, 2.2], [24.8, 8.2, 0.9]], 'B');
    tube(w, [[30.5, 12.5, 1.6], [32.6, 9.3, 2.2], [34.4, 6.6, 0.9]], 'B');
    w.outline();
    const yb = (x) => 20.6 + (x - 2) * 0.2;
    w.where((x, y) => w.get(x, y) === 'B' && x < 26 && y > yb(x), 'W');
    w.edge('B', 'V', 'r', { against: 'K', depth: 2 }).edge('W', 'S', 'b', { against: 'K' });
    for (let x = 3; x < 12; x++) if (w.get(x, Math.round(yb(x))) === 'B') w.set(x, Math.round(yb(x)), 'K');
    w.px('K', [12, 22], [13, 21]);
    for (const [x0, x1, y] of [[6, 17, 25], [9, 20, 27]]) for (let x = x0; x <= x1; x++) if (w.get(x, y) === 'W') w.set(x, y, 'S');
    w.rect(10, 17, 11, 18, 'K').px('W', [10, 17]);
    w.arc(14, 20, 9, 5.6, 205, 262, 'C', 1.6).px('K', [11, 12], [12, 12]);
    const flip = part().poly([[16, 23], [20, 24], [21, 29], [18, 29]], 'B').outline();
    flip.edge('B', 'V', 'br', { against: 'K' });
    const sea = part();
    for (let x = 0; x < S; x++) { const y = 29 + Math.round(Math.sin(x / 2.8) * 1); sea.rect(x, y, x, 35, 'V').set(x, y, 'W'); }
    sea.rect(3, 32, 7, 32, 'B').rect(14, 33, 20, 33, 'B').rect(26, 32, 31, 32, 'B').rect(9, 34, 11, 34, 'B').rect(22, 31, 24, 31, 'B');
    return s.draw(spout).draw(boat).draw(w).draw(flip).draw(sea);
  }],

  ['dolphin', () => {
    const s = scene(S, S, 'M');
    s.circ(17.5, 24, 11.5, 'Y');
    s.rect(0, 5, 6, 5, 'W').rect(2, 4, 5, 4, 'W').rect(26, 3, 34, 3, 'W').rect(28, 2, 32, 2, 'W').rect(30, 24, 35, 24, 'O').rect(0, 12, 3, 12, 'O').rect(0, 20, 2, 20, 'O').rect(32, 8, 35, 8, 'O');
    s.band(29, 35, 'B');
    for (const [x, y, w] of [[13, 30, 9], [15, 32, 6], [16, 34, 4]]) s.rect(x, y, x + w - 1, y, 'Y');
    for (const [x, y, w] of [[0, 32, 3], [28, 31, 6], [3, 34, 5], [25, 34, 4], [31, 33, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    const d = part();
    tube(d, [[5, 26.5, 1.6], [8.5, 20.5, 2.7], [14.5, 14, 3.9], [22, 11, 4.3], [27, 13, 4]], 'B');
    tube(d, [[29.5, 15.5, 1.7], [32, 17, 1.3], [33.8, 18.2, 1]], 'B');
    d.poly([[14, 12], [14, 5], [16, 3], [17, 6], [20, 9]], 'B');
    tube(d, [[5, 26.5, 1.5], [2.4, 26, 1.7], [1, 24, 0.8]], 'B');
    tube(d, [[5, 26.5, 1.5], [6, 29.5, 1.7], [8, 31.5, 0.8]], 'B');
    d.outline();
    const belly = part();
    tube(belly, [[9.5, 23.5, 1.2], [15, 18, 1.7], [21, 15.2, 2.1], [26, 16.6, 2], [30, 17.6, 1], [33.8, 19.3, 0.8]], 'W');
    d.where((x, y) => d.get(x, y) === 'B' && belly.get(x, y) === 'W', 'W');
    d.edge('B', 'V', 'b', { against: 'K' }).edge('W', 'C', 'b', { against: 'K' });
    d.px('C', [17, 9], [18, 9], [19, 8], [20, 8], [21, 8], [24, 9], [25, 9], [12, 15], [11, 16], [15, 6]);
    d.rect(26, 11, 27, 12, 'K').px('W', [26, 11]).px('K', [29, 17], [30, 17], [31, 18], [32, 18], [28, 16]).px('M', [25, 14], [26, 14]);
    const flip = part().poly([[19, 16], [22, 17], [20, 22.5], [18, 22]], 'B').outline();
    flip.edge('B', 'V', 'br', { against: 'K' });
    const splash = part();
    for (const [x, y, r] of [[2, 31, 1.6], [5, 30.5, 2], [8.5, 31, 1.8], [11.5, 31.5, 1.3]]) splash.circ(x, y, r, 'W');
    splash.px('W', [11, 26], [12, 28], [10, 23], [1, 29], [13, 30]);
    return s.draw(d).draw(flip).draw(splash);
  }],

  ['shark', () => {
    const s = scene(S, S, 'B');
    s.band(0, 3, 'C');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 2) > 0.2) s.set(x, 4, 'C');
    s.band(31, 35, 'V');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3) > 0) s.set(x, 30, 'V');
    const k = part();
    k.poly([[27, 16], [31, 10], [34, 6], [33, 14], [32, 17], [34, 24], [30, 21], [27, 18]], 'S');
    k.poly([[15, 11], [20, 3], [22, 4], [22, 8], [24, 11]], 'S');
    tube(k, [[3.5, 17.5, 2.6], [9, 16.5, 6.4], [17, 16.5, 6.8], [24, 17, 4.2], [29, 17, 2.2]], 'S');
    k.outline();
    k.where((x, y) => k.get(x, y) === 'S' && x < 27 && y > 18.4 + Math.abs(x - 14) * 0.02, 'W');
    k.edge('S', 'V', 'r', { against: 'K' }).edge('W', 'S', 'b', { against: 'K' });
    k.rows(3, 19, ['KKKKKKKKKK', 'KWRWRWRWRK', '.KRRRRRRK.', '..KWRWRK..', '...KKKK...']).px('K', [13, 18], [14, 17]);
    k.rect(8, 13, 9, 14, 'K').px('W', [8, 13]).px('K', [6, 11], [7, 11], [8, 12], [9, 12], [10, 12]);
    k.px('V', [15, 14], [15, 15], [15, 16], [17, 14], [17, 15], [17, 16], [19, 14], [19, 15], [19, 16]);
    k.px('W', [18, 6], [19, 5], [9, 9], [10, 9]);
    const pec = part().poly([[15, 21], [20, 21], [21, 28], [18, 27]], 'S').outline();
    pec.edge('S', 'V', 'br', { against: 'K' });
    s.draw(k).draw(pec);
    s.rows(27, 25, ['.YY..Y', 'YYYYYY', '.YY..Y']).rows(29, 28, ['.YY..Y', 'YYYYYY', '.YY..Y']).px('K', [28, 26], [30, 29]);
    bubble(s, 1, 7, 3); bubble(s, 3, 11, 1); bubble(s, 30, 6, 1); bubble(s, 2, 25, 1);
    return s;
  }],
];
