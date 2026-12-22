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

// A tiny fish with its top left at (x, y), swimming left (right with flip). big: 8 x 5, else 6 x 3.
function minnow(l, x, y, c, flip = false, big = false) {
  const shape = big ? ['..cc...c', '.cccc.cc', 'cKcccccc', '.cccc.cc', '..cc...c'] : ['.cc.cc', 'cKcccc', '.cc.cc'];
  return l.rows(x, y, shape.map((r) => (flip ? [...r].reverse().join('') : r).replaceAll('c', c)));
}

export const pictures = [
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

  ['whale', () => {
    const s = scene(S, S, 'C');
    s.circ(1.5, 1.5, 5, 'Y').rect(0, 15, 5, 15, 'W').rect(1, 14, 3, 14, 'W').rect(24, 3, 31, 3, 'W').rect(26, 2, 29, 2, 'W');
    const spout = part().rect(11, 7, 12, 12, 'W');
    spout.arc(8, 7.5, 3.4, 3.6, 180, 360, 'W', 2).arc(15.5, 7.5, 3.4, 3.6, 180, 360, 'W', 2).px('W', [4, 10], [5, 12], [19, 10], [18, 12], [8, 10], [15, 10], [11, 4], [12, 3]);
    spout.px('B', [12, 9], [12, 10], [12, 11], [19, 7], [19, 8], [6, 9]);
    const boat = part().rows(31, 22, ['..W..', '..WW.', '..WWW', '..WWW', '..K..', 'RRRRR', '.RRR.']);
    const w = part();
    tube(w, [[20, 20.5, 6.6], [25.5, 19.5, 4.2], [28.8, 15.5, 2.5], [29, 12.5, 1.8]], 'B');
    w.ell(14, 20, 11.5, 8, 'B');
    w.rows(23, 5, ['.BB......BB.', 'BBBB....BBBB', 'BBBBB..BBBBB', '.BBBBBBBBBB.', '..BBBBBBBB..', '....BBBB....', '....BBBB....']);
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

  ['crab', () => {
    const s = scene(S, S, 'Y');
    s.band(0, 8, 'C').band(9, 13, 'B');
    for (let x = 0; x < S; x++) { const y = 13 + Math.round(Math.sin(x / 3) * 1); s.rect(x, y, x, y + 1, 'W'); if (y < 13) s.set(x, 14, 'Y'); }
    s.rect(3, 3, 9, 3, 'W').rect(4, 2, 7, 2, 'W').rect(26, 5, 33, 5, 'W').rect(28, 4, 31, 4, 'W').rect(4, 10, 8, 10, 'C').rect(25, 11, 30, 11, 'C').rect(14, 10, 17, 10, 'C');
    for (const [x, y] of [[3, 20], [8, 34], [31, 21], [27, 34], [33, 28], [2, 28], [17, 33], [14, 17], [22, 31]]) s.px('O', [x, y], [x + 1, y]);
    const legs = part();
    tube(legs, [[9, 24, 1.2], [5, 26, 1.1], [2.5, 30.5, 0.9]], 'R');
    tube(legs, [[10, 26.5, 1.2], [7, 29.5, 1.1], [5.5, 33.5, 0.9]], 'R');
    tube(legs, [[12.5, 28, 1.2], [11, 31, 1.1], [10.5, 34, 0.9]], 'R');
    legs.mirror(17.5).outline().edge('R', 'U', 'br', { against: 'K' });
    const claws = part();
    tube(claws, [[9.5, 20, 1.7], [5.5, 17.5, 1.6], [5, 14, 1.5]], 'R');
    claws.circ(6, 9.5, 4.3, 'R').poly([[6.5, 10], [6.5, 3], [12, 6]], '.');
    claws.mirror(17.5).outline().edge('R', 'U', 'br', { against: 'K' }).px('M', [3, 8], [3, 9], [4, 7], [32, 7], [29, 8]);
    const body = part().ell(17.5, 22.5, 10.5, 6.5, 'R').rect(13, 13, 14, 17, 'R').rect(21, 13, 22, 17, 'R').circ(13.5, 11.5, 2.4, 'W').circ(21.5, 11.5, 2.4, 'W');
    body.outline().shade('R', 'U', { depth: 2 });
    body.rect(13, 11, 14, 12, 'K').rect(21, 11, 22, 12, 'K').px('W', [13, 11], [21, 11]);
    body.px('K', [15, 23], [16, 24], [17, 24], [18, 24], [19, 24], [20, 23]).px('M', [11, 23], [12, 23], [23, 23], [24, 23]);
    body.arc(17.5, 22.5, 8.5, 4.8, 200, 255, 'M').px('O', [17, 19], [20, 20], [14, 20], [22, 18], [18, 27], [12, 26], [23, 26]);
    return s.draw(legs).draw(claws).draw(body);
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

  ['stingray', () => {
    const s = scene(S, S, 'Y');
    for (const [cx, cy, r] of [[4, 6, 5], [30, 4, 6], [3, 28, 6], [31, 30, 5], [18, 34, 7]]) s.arc(cx, cy, r, r * 0.45, 200, 340, 'O');
    for (const [x, y] of [[9, 2], [24, 9], [2, 14], [34, 13], [11, 30], [27, 24], [33, 22], [6, 21]]) s.set(x, y, 'N');
    const shape = (l, c) => {
      l.poly([[17.5, 3], [11, 5.5], [5, 10.5], [1.5, 16.5], [5, 18.5], [10, 19.5], [14, 23], [17.5, 26], [21, 23], [25, 19.5], [30, 18.5], [33.5, 16.5], [30, 10.5], [24, 5.5]], c);
      tube(l, [[17.5, 24, 1.7], [18.6, 28.5, 1.1], [16.5, 33.5, 0.7]], c);
      return l;
    };
    const shadow = shape(part(), 'O').shift(2, 2);
    const r = shape(part(), 'B').outline();
    r.edge('B', 'V', 'br', { against: 'K', depth: 2 }).edge('B', 'C', 'tl', { against: 'K' });
    r.px('C', [8, 13], [9, 13], [8, 14], [11, 16], [12, 16], [6, 15], [12, 10], [26, 13], [27, 13], [27, 14], [24, 16], [23, 16], [29, 15], [23, 10], [15, 19], [20, 19], [17, 22], [18, 22], [15, 16], [20, 16]);
    r.px('W', [9, 12], [27, 12]);
    r.rect(13, 9, 14, 10, 'K').rect(21, 9, 22, 10, 'K').px('W', [13, 9], [21, 9]).px('K', [16, 12], [17, 13], [18, 13], [19, 12]).px('M', [12, 12], [13, 12], [14, 12], [21, 12], [22, 12], [23, 12]);
    const shell = part().rows(27, 28, ['.MMM.', 'MMWMM', 'MWMMM', 'MMMWM', '.MMM.']).outline();
    return s.draw(shadow).draw(shell).draw(r);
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
    minnow(s, 26, 24, 'Y'); minnow(s, 29, 28, 'Y'); minnow(s, 22, 29, 'Y');
    bubble(s, 1, 7, 3); bubble(s, 3, 11, 1); bubble(s, 30, 6, 1); bubble(s, 2, 25, 1);
    return s;
  }],

  ['squid', () => {
    const s = scene(S, S, 'G');
    s.band(0, 2, 'C');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 1) > 0.2) s.set(x, 3, 'C');
    weed(s, 0, 35, 22, 'D', 0, 2); weed(s, 34, 35, 17, 'D', 2, 2); weed(s, 3, 35, 9, 'D', 4, 2); weed(s, 31, 35, 8, 'D', 5, 2);
    const arms = part();
    for (const [x, x1, y1, k] of [[12.5, 9, 33.5, 1], [15, 13.5, 35, -1], [17.5, 17.5, 34, 1], [20, 21.5, 35, -1], [22.5, 26, 33.5, 1]]) tube(arms, [[x, 24, 1.3], [(x + x1) / 2 + k, 29, 1.2], [x1, y1, 0.9]], 'O');
    tube(arms, [[11.5, 23, 1.1], [7, 24.5, 1], [4.5, 28, 1], [4.5, 31, 1.8]], 'O');
    tube(arms, [[23.5, 23, 1.1], [28, 23.5, 1], [30.5, 20, 1], [30, 17, 1.8]], 'O');
    arms.outline().edge('O', 'R', 'r', { against: 'K' }).px('Y', [4, 30], [30, 16], [9, 32], [17, 32], [26, 32]);
    const fins = part().poly([[13, 3], [4.5, 10], [12.5, 13]], 'O').poly([[22, 3], [30.5, 10], [22.5, 13]], 'O').outline();
    fins.edge('O', 'R', 'b', { against: 'K' }).px('Y', [10, 7], [9, 8], [8, 9], [25, 7]);
    const m = part().ell(17.5, 10.5, 6, 9, 'O').poly([[13, 6], [17.5, 0.6], [22, 6]], 'O').rrect(11, 17, 24, 25, 3, 'O');
    m.outline().edge('O', 'R', 'r', { against: 'K', depth: 2 }).edge('O', 'R', 'b', { against: 'K' });
    m.px('Y', [15, 4], [14, 6], [14, 7], [14, 8], [15, 3]).px('R', [17, 8], [19, 11], [15, 12], [18, 14], [19, 6], [16, 15]);
    m.circ(13.6, 20.4, 2.4, 'W').circ(21.4, 20.4, 2.4, 'W').rect(13, 20, 14, 21, 'K').rect(21, 20, 22, 21, 'K').px('W', [13, 20], [21, 20]);
    m.px('K', [16, 22], [17, 23], [18, 23], [19, 22]).px('M', [10, 22], [11, 22], [12, 23], [23, 23], [24, 22], [25, 22]);
    s.draw(arms).draw(fins).draw(m);
    minnow(s, 26, 27, 'Y');
    bubble(s, 3, 5, 4); bubble(s, 8, 15, 1); bubble(s, 30, 5, 3); bubble(s, 27, 13, 1); bubble(s, 5, 18, 3);
    return s;
  }],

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
    foam.circ(9, 30.5, 1.4, 'W').circ(26.5, 30.5, 1.4, 'W').px('W', [5, 28], [30, 27], [8, 26], [27, 28], [3, 31], [32, 30], [11, 28], [24, 29]).px('C', [9, 35], [10, 35], [14, 35], [15, 35], [21, 35], [22, 35], [26, 35], [27, 35], [12, 33], [23, 33]);
    return s.draw(tail).draw(fluke).draw(foam);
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

  ['swordfish', () => {
    const s = scene(S, S, 'Y');
    s.circ(5, 6, 3.6, 'W').rect(22, 20, 31, 20, 'O').rect(25, 21, 35, 21, 'O').rect(0, 14, 5, 14, 'O').rect(26, 3, 30, 3, 'O').rect(0, 22, 2, 22, 'O');
    s.band(29, 35, 'B');
    for (const [x, y, w] of [[18, 31, 5], [27, 30, 6], [22, 34, 5], [31, 33, 4], [14, 34, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    const fin = part().poly([[11.5, 20], [9, 9], [13, 11], [16, 6], [18, 9.5], [21, 7], [22.5, 11]], 'V').outline();
    fin.line(11, 13, 13.5, 17, 'B').line(15, 9, 16.5, 14, 'B').line(19.5, 9.5, 20.5, 12, 'B');
    const f = part();
    tube(f, [[6.5, 27, 1.4], [10, 23.5, 2.9], [16, 18, 4.2], [22, 12.5, 3.7], [26, 9, 2.3]], 'B');
    f.poly([[6.5, 27], [1.5, 22], [4, 27], [5.5, 33.5], [8.5, 28.5]], 'B');
    f.outline();
    const belly = part();
    tube(belly, [[11.5, 25, 1.6], [17.5, 19.6, 2.4], [23.5, 14, 2.1], [27, 10.5, 1.2]], 'W');
    f.where((x, y) => f.get(x, y) === 'B' && belly.get(x, y) === 'W', 'W');
    f.edge('W', 'S', 'br', { against: 'K' }).edge('B', 'V', 'tl', { against: 'K' });
    f.rect(23, 10, 24, 11, 'K').px('W', [23, 10]).px('C', [13, 19], [14, 18], [17, 15], [18, 14], [20, 12]);
    const sword = part().line(27, 8, 34, 1, 'S').line(27, 9, 30, 6, 'S').outline();
    const pec = part().poly([[18.5, 18], [21, 17], [22.5, 23], [20, 22]], 'V').outline();
    const splash = part();
    for (const [x, y, r] of [[2, 30.5, 1.8], [5.5, 30, 2.2], [9.5, 30.5, 2], [13, 31, 1.4]]) splash.circ(x, y, r, 'W');
    splash.px('W', [1, 25], [12, 26], [11, 28], [14, 28], [2, 20], [10, 33], [6, 33]);
    return s.draw(fin).draw(sword).draw(f).draw(pec).draw(splash);
  }],

  ['lobster', () => {
    const s = scene(S, S, 'A');
    for (const [cx, cy, r] of [[3, 8, 5], [31, 20, 6], [4, 30, 6], [30, 33, 5], [18, 3, 6]]) s.arc(cx, cy, r, r * 0.4, 200, 340, 'Y');
    for (const [x, y] of [[2, 15], [33, 12], [9, 34], [27, 27], [34, 27], [1, 22], [24, 34], [12, 2], [30, 6]]) s.set(x, y, 'N');
    weed(s, 0, 35, 14, 'G', 0, 2); weed(s, 3, 35, 7, 'G', 3, 2); weed(s, 34, 35, 17, 'G', 2, 2); weed(s, 31, 35, 8, 'G', 5, 2);
    const ant = part().curve([16, 9], [13, 3], [4, 1], 'U').curve([19, 9], [22, 3], [31, 1], 'U');
    const legs = part();
    for (const [y0, dx, dy] of [[14.5, 7, 3], [17, 8, 5], [19, 7, 7.5]]) tube(legs, [[13.5, y0, 1], [13.5 - dx * 0.6, y0 + dy * 0.25, 1], [13.5 - dx, y0 + dy, 0.8]], 'R');
    legs.mirror(17.5).outline();
    const claws = part();
    tube(claws, [[14, 12.5, 1.5], [9.5, 12.5, 1.5], [7.5, 9, 1.5]], 'R');
    claws.ell(7, 6, 3.3, 4.6, 'R').poly([[7.5, 6], [7.5, 0], [11, 2]], '.');
    claws.mirror(17.5).outline().edge('R', 'U', 'br', { against: 'K' }).px('M', [5, 4], [5, 5], [6, 3], [27, 3], [26, 4]).px('O', [9, 12], [26, 12]);
    const b = part();
    b.ell(17.5, 32.6, 2, 2.4, 'R').ell(13.6, 31.8, 2, 2.3, 'R').ell(21.4, 31.8, 2, 2.3, 'R');
    b.poly([[13, 19], [22, 19], [20.5, 30], [14.5, 30]], 'R').ell(17.5, 14, 5.2, 6.2, 'R').poly([[16, 9], [17.5, 6], [19, 9]], 'R');
    b.circ(14.5, 8.5, 1.3, 'W').circ(20.5, 8.5, 1.3, 'W');
    b.outline().edge('R', 'U', 'r', { against: 'K', depth: 2 });
    for (const y of [20, 23, 26, 29]) b.where((x, yy) => yy === y && x > 12 && x < 23 && 'RU'.includes(b.get(x, yy) || '-'), 'U');
    b.px('K', [14, 8], [20, 8], [16, 13], [17, 14], [18, 14], [19, 13]).px('M', [14, 11], [14, 12], [15, 10], [14, 21], [14, 24]).px('O', [13, 32], [17, 33], [21, 32], [15, 16], [19, 17], [16, 18]);
    s.draw(ant).draw(legs).draw(claws).draw(b);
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
    fish.rect(6, 13, 8, 15, 'W').rect(6, 14, 7, 15, 'K').px('K', [4, 20], [5, 21], [6, 21]).px('M', [6, 18], [7, 18]);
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

  ['sea turtle', () => {
    const s = scene(S, S, 'C');
    s.band(31, 35, 'B');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3 + 1) > 0) s.set(x, 30, 'B');
    minnow(s, 25, 3, 'Y', false, true); minnow(s, 29, 9, 'Y');
    const t = part();
    t.circ(6.5, 15, 5.2, 'G');
    tube(t, [[8, 16.5, 2.8], [13, 18.5, 3]], 'G');
    tube(t, [[27, 21, 2], [31, 24.5, 1.9], [33.6, 27.5, 0.9]], 'G');
    t.poly([[29, 17], [33.5, 19.5], [29, 21]], 'G');
    t.outline().edge('G', 'D', 'br', { against: 'K' });
    t.rect(4, 13, 5, 15, 'K').px('W', [4, 13]).px('K', [2, 17], [3, 18], [4, 18], [5, 18]).px('M', [6, 17], [7, 17], [8, 17], [7, 16], [8, 16]).px('D', [8, 11], [9, 12], [6, 10], [31, 25], [32, 26]);
    const sh = part().ell(20, 18.5, 10.6, 9, 'O').rect(0, 22, 35, 35, '.').ell(20, 21.4, 10.6, 2, 'A');
    sh.outline();
    sh.arc(20, 18.5, 6.6, 5.4, 180, 360, 'N');
    for (const a of [205, 240, 270, 300, 335]) { const r = (a * Math.PI) / 180; sh.line(20 + Math.cos(r) * 6.6, 18.5 + Math.sin(r) * 5.4, 20 + Math.cos(r) * 10.6, 18.5 + Math.sin(r) * 9, 'N'); }
    sh.line(16.5, 14, 16.5, 20, 'N').line(23.5, 14, 23.5, 20, 'N');
    sh.rect(10, 21, 30, 21, 'N').swap('O', 'N', (x, y) => y === 20 && (x < 11 || x > 29));
    sh.px('Y', [18, 15], [19, 15], [18, 16], [13, 12], [14, 11], [25, 15], [11, 17], [20, 11]).px('N', [13, 22], [18, 22], [23, 22], [27, 22]).px('W', [12, 22], [17, 22]);
    const fl = part();
    tube(fl, [[13.5, 21.5, 2.3], [11, 26, 2.9], [7.5, 31, 1.3]], 'G');
    fl.outline().edge('G', 'D', 'br', { against: 'K' }).px('D', [11, 25], [12, 27], [10, 28]).px('Y', [10, 24], [9, 27]);
    s.draw(t).draw(sh).draw(fl);
    bubble(s, 1, 6, 4); bubble(s, 6, 3, 3); bubble(s, 2, 2, 1); bubble(s, 22, 3, 1); bubble(s, 30, 30, 3); bubble(s, 20, 31, 1);
    return s;
  }],

  ['anchor', () => {
    const s = scene(S, S, 'G');
    s.band(0, 2, 'C');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 1) > 0.2) s.set(x, 3, 'C');
    seabed(s, 31, 'A', 'N', 5, 1, 5);
    weed(s, 1, 32, 16, 'D', 0, 2); weed(s, 33, 32, 20, 'D', 2, 2); weed(s, 4, 32, 8, 'D', 4, 2); weed(s, 30, 32, 9, 'D', 5, 2);
    const rope = part();
    tube(rope, [[19, 4.5, 1], [24, 3, 1], [27, 7, 1], [31, 6, 1], [36, 2, 1]], 'A');
    rope.outline().px('N', [21, 4], [24, 3], [26, 5], [28, 7], [31, 6], [33, 4]);
    const a = part();
    a.arc(17.5, 19.5, 11, 10.5, 12, 168, 'S', 3.6);
    a.poly([[2, 23], [6.5, 15], [10.5, 22]], 'S').poly([[33, 23], [28.5, 15], [24.5, 22]], 'S');
    a.rect(16, 8, 19, 31, 'S').poly([[15, 30], [20, 30], [17.5, 33]], 'S');
    a.rect(9, 10, 26, 12, 'S').circ(8.5, 11, 1.8, 'S').circ(26.5, 11, 1.8, 'S');
    a.circ(17.5, 5, 3.6, 'S').circ(17.5, 5, 1.4, '.');
    a.outline().shade('S', 'V').edge('S', 'W', 'l', { against: 'K' });
    a.px('W', [15, 3], [16, 2], [9, 10], [10, 10], [11, 10]).px('K', [17, 15], [18, 15], [17, 22], [18, 22]);
    const star = part().rows(25, 29, ['...R...', '...R...', 'RRRRRRR', '.RRRRR.', '..RRR..', '.RR.RR.', '.R...R.']).outline().px('A', [28, 31], [28, 32], [27, 31]);
    s.draw(a).draw(rope).draw(star);
    bubble(s, 3, 7, 4); bubble(s, 8, 5, 1); bubble(s, 30, 12, 3); bubble(s, 5, 14, 1);
    return s;
  }],

  ['trident', () => {
    const s = scene(S, S, 'B');
    s.circ(17.5, 11, 13.5, 'C');
    s.band(30, 35, 'V');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3 + 1) > 0) s.set(x, 29, 'V');
    weed(s, 2, 35, 12, 'G', 0, 2); weed(s, 32, 35, 14, 'G', 3, 2); weed(s, 5, 35, 6, 'G', 4, 2);
    const rock = part().ell(17.5, 34.5, 10, 4.6, 'S').ell(11, 34, 4, 3, 'S').outline();
    rock.shade('S', 'V').px('W', [11, 32], [12, 31], [16, 31], [17, 31]);
    const t = part();
    t.arc(17.5, 12.5, 10, 6.4, 0, 180, 'Y', 3.4);
    t.rect(6, 11, 9, 13, 'Y').rect(26, 11, 29, 13, 'Y').poly([[3.5, 11.5], [7.5, 4], [11.5, 11.5]], 'Y').poly([[24, 11.5], [28, 4], [32, 11.5]], 'Y');
    t.rect(16, 6, 19, 32, 'Y').poly([[12.5, 9], [17.5, 0.5], [22.5, 9]], 'Y');
    t.rect(15, 16, 20, 21, 'Y');
    t.outline().shade('Y', 'O');
    t.rect(15, 16, 20, 16, 'O').rect(15, 21, 20, 21, 'O').circ(17.5, 18.5, 1.6, 'R').px('W', [17, 18]);
    t.rect(16, 25, 19, 25, 'O').rect(16, 27, 19, 27, 'O').px('W', [16, 3], [17, 2], [16, 4], [6, 7], [7, 6], [26, 7], [27, 6], [16, 10], [16, 11], [16, 12], [16, 23], [16, 29], [16, 30]);
    s.draw(rock).draw(t);
    s.twinkle(4, 3, 'W').twinkle(31, 2, 'W').twinkle(2, 21, 'Y').twinkle(33, 20, 'Y').px('W', [29, 26], [6, 26], [33, 13]);
    return s;
  }],

  ['conch shell', () => {
    const s = scene(S, S, 'V');
    s.circ(6, 5.5, 3.8, 'Y').circ(4.4, 4.4, 3.2, 'V');
    s.px('W', [2, 10], [13, 2], [19, 3], [24, 1], [30, 4], [33, 9], [15, 7], [1, 1]).twinkle(27, 4, 'W');
    s.band(12, 20, 'B');
    for (let x = 0; x < S; x++) { const y = 20 + Math.round(Math.sin(x / 3.4 + 1) * 1.1); s.rect(x, y, x, y + 1, 'W').rect(x, y + 2, x, 35, 'N'); }
    for (const [x, y] of [[2, 26], [8, 33], [30, 32], [34, 27], [14, 34], [24, 34], [1, 32], [33, 23]]) s.px('A', [x, y], [x + 1, y]);
    s.ell(19, 31.6, 11, 1.3, 'K');
    const c = part();
    c.poly([[1, 17.5], [6, 14], [7, 12.5], [11, 11], [12, 9], [18, 7], [25, 7], [30, 9.5], [33.5, 15], [33, 23], [29.5, 28], [24, 30.5], [16, 29.5], [11, 26], [7, 22], [4, 19.5]], 'A');
    for (const [x, y] of [[12.5, 8.2], [17.5, 6], [22.5, 5.4], [27.5, 7], [7.5, 11.8]]) c.circ(x, y, 1.7, 'A');
    c.outline();
    c.edge('A', 'O', 'b', { against: 'K', depth: 2 });
    c.curve([7, 12.5], [8.5, 17], [7, 22], 'N').curve([12, 9], [14.5, 17], [11, 26], 'N').curve([18, 8], [14, 13], [15, 22], 'O').curve([24, 8], [18, 10], [17, 14], 'O').curve([4, 16], [4.5, 18], [4, 19], 'N').px('O', [13, 22], [13, 23], [14, 26], [9, 20], [9, 21], [5, 17]);
    c.ell(24.5, 20, 7.2, 7.4, 'M').ell(25.5, 20.5, 4.6, 5.2, 'R').ell(26, 21, 2.4, 3.4, 'U');
    c.swap('M', 'W', (x, y) => (x - 24.5) ** 2 / 52 + (y - 20) ** 2 / 55 > 0.72 && x + y < 42).px('W', [22, 17], [21, 18], [12, 8], [17, 6], [22, 5], [27, 7], [5, 15], [9, 12]);
    return s.draw(c);
  }],

  ['message in a bottle', () => {
    const s = scene(S, S, 'Y');
    s.circ(8, 5, 3.6, 'W').rect(20, 3, 30, 3, 'O').rect(23, 4, 34, 4, 'O').rect(0, 7, 3, 7, 'O').rect(14, 6, 18, 6, 'O');
    s.band(9, 16, 'B');
    for (const [x, y, w] of [[2, 11, 4], [12, 10, 5], [24, 12, 6], [7, 14, 3], [30, 10, 4], [18, 14, 4]]) s.rect(x, y, x + w - 1, y, 'C');
    for (let x = 0; x < S; x++) { const y = 16 + Math.round(Math.sin(x / 3.4) * 1.2); s.rect(x, y, x, y + 1, 'W').rect(x, y + 2, x, 35, 'A'); }
    s.ell(19, 32.4, 10, 1.5, 'O');
    for (const [x, y] of [[2, 23], [31, 22], [33, 31], [3, 33], [26, 34], [1, 28], [29, 26], [22, 21]]) s.set(x, y, 'N');
    const b = part();
    tube(b, [[8, 28, 5.6], [20, 20.8, 5.6]], 'C');
    tube(b, [[20, 20.8, 5.6], [24.5, 18, 2.7], [29.5, 15, 2.2]], 'C');
    b.circ(30.2, 14.6, 2.9, 'C');
    b.outline();
    const roll = part();
    tube(roll, [[9.5, 27.2, 2.7], [19, 21.5, 2.7]], 'W');
    b.where((x, y) => roll.get(x, y) === 'W' && b.get(x, y) === 'C', 'W');
    b.where((x, y) => b.get(x, y) === 'W' && Math.abs((x - 14.2) * 0.857 - (y - 24.4) * 0.515) < 1.2, 'R');
    b.edge('W', 'A', 'b').edge('C', 'B', 'br', { against: 'K' });
    b.line(5.5, 24.5, 15.5, 18.5, 'W').px('C', [9, 22], [10, 22]).line(22, 16.8, 26, 14.4, 'W').px('A', [8, 27], [8, 28], [9, 28]).px('K', [9, 27]);
    const cork = part();
    tube(cork, [[31.6, 13.6, 1.9], [33.4, 12.5, 1.9]], 'N');
    cork.outline().px('A', [32, 12], [33, 11]);
    const shell = part().rows(26, 27, ['.MMM.', 'MMWMM', 'MWMMM', 'MMMWM', '.MMM.']).outline().px('R', [30, 30], [29, 31]);
    return s.draw(cork).draw(b).draw(shell);
  }],

  ['pearl in an oyster', () => {
    const s = scene(S, S, 'U');
    seabed(s, 31, 'A', 'N', 3, 1, 5);
    const lid = part();
    const hx = 17.5, hy = 26, half = 1.2, n = 7;
    const inEll = (x, y) => ((x - 17.5) / 14) ** 2 + ((y - 13.5) / 11.5) ** 2 <= 1;
    lid.where((x, y) => inEll(x, y) && y < 25 && Math.abs(Math.atan2(x - hx, hy - y)) <= half, 'S');
    for (let i = 0; i < n; i++) {
      const th = -half + (2 * half * (i + 0.5)) / n;
      let d = 4;
      while (inEll(hx + Math.sin(th) * d, hy - Math.cos(th) * d)) d += 0.25;
      lid.circ(hx + Math.sin(th) * (d - 1.3), hy - Math.cos(th) * (d - 1.3), 2.8, 'S');
    }
    lid.outline();
    const rim = lid.clone();
    lid.where((x, y) => { if (rim.get(x, y) !== 'S') return false; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2 && rim.get(x + dx, y + dy) !== 'S') return false; return true; }, 'M');
    lid.where((x, y) => { if (lid.get(x, y) !== 'M') return false; const f = ((Math.atan2(x - hx, hy - y) + half) / (2 * half)) * n, fr = f - Math.floor(f), wd = ((2 * half) / n) * Math.hypot(x - hx, y - hy); return (1 - fr) * wd < 1 && wd > 2; }, 'R');
    lid.edge('S', 'W', 'tl', { against: 'K' }).swap('W', 'S', (x, y) => x > 20 && lid.get(x, y - 1) === 'K');
    const bowl = part();
    const lip = (x) => 25 + 2.4 * Math.sqrt(Math.max(0, 1 - ((x - 17.5) / 13.5) ** 2));
    bowl.where((x, y) => ((x - 17.5) / 13.5) ** 2 + ((y - 25) / 7) ** 2 <= 1 && y >= 23, 'M');
    bowl.outline();
    bowl.where((x, y) => bowl.get(x, y) === 'M' && y > lip(x), 'S');
    bowl.where((x, y) => bowl.get(x, y) === 'S' && bowl.get(x, y - 1) === 'M', 'W');
    bowl.edge('S', 'V', 'br', { against: 'K' }).edge('M', 'R', 't', { against: 'K' });
    for (const x of [9, 13, 17, 21, 25]) for (let y = 28; y < 33; y++) if (bowl.get(x + Math.round((x - 17.5) * (y - 28) * -0.04), y) === 'S') bowl.set(x + Math.round((x - 17.5) * (y - 28) * -0.04), y, 'V');
    const pearl = part().circ(17.5, 19.5, 5.9, 'W').outline();
    pearl.shade('W', 'S', { depth: 2 }).px('C', [14, 17], [15, 16], [14, 18], [15, 17]);
    s.draw(lid).draw(bowl).draw(pearl);
    const front = part();
    front.where((x, y) => bowl.get(x, y) && y > lip(x) - 1 && y >= 25, 'S');
    s.where((x, y) => front.get(x, y) === 'S', null);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (front.get(x, y) === 'S') s.set(x, y, bowl.get(x, y));
    s.twinkle(26, 12, 'Y', 2).twinkle(7, 4, 'Y').twinkle(31, 22, 'Y').px('W', [26, 12]).px('C', [2, 12], [33, 6], [3, 22], [30, 2], [4, 27], [33, 28]);
    return s;
  }],

  ['diving helmet', () => {
    const s = scene(S, S, 'V');
    s.band(0, 2, 'B');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 1) > 0.2) s.set(x, 3, 'B');
    seabed(s, 32, 'A', 'N', 6, 1, 5);
    weed(s, 1, 33, 15, 'G', 0, 2); weed(s, 33, 33, 19, 'G', 3, 2); weed(s, 30, 33, 7, 'G', 5, 2);
    const hose = part();
    tube(hose, [[25, 7, 1.2], [29.5, 3.5, 1.2], [33, 5, 1.2], [36, 2, 1.2]], 'N');
    hose.outline().px('A', [28, 3], [31, 4], [34, 3]);
    const ears = part().ell(6, 15.5, 2.2, 3.8, 'O').ell(29, 15.5, 2.2, 3.8, 'O').outline();
    ears.rect(5, 14, 5, 17, 'B').rect(30, 14, 30, 17, 'B').px('N', [6, 19], [29, 19]);
    const h = part();
    h.poly([[5, 34], [8, 26], [27, 26], [30, 34]], 'Y').circ(17.5, 15, 11.5, 'Y').rect(15, 2, 20, 4, 'Y').rect(16, 1, 19, 1, 'Y');
    h.outline().shade('Y', 'O', { depth: 2 });
    h.arc(17.5, 15, 9.6, 9.6, 198, 250, 'W', 1.6);
    h.rect(8, 25, 27, 27, 'O').rect(8, 28, 27, 28, 'K').px('N', [10, 26], [14, 26], [21, 26], [25, 26], [17, 26], [18, 26]).px('Y', [9, 25], [10, 25], [11, 25]);
    h.px('N', [8, 32], [12, 32], [16, 32], [20, 32], [24, 32], [27, 32]).px('W', [9, 30], [10, 29]).rect(15, 4, 20, 4, 'O');
    h.circ(17.5, 15.5, 7.3, 'K').circ(17.5, 15.5, 6.4, 'O').circ(17.5, 15.5, 4.9, 'K').circ(17.5, 15.5, 4, 'B');
    h.px('Y', [13, 11], [14, 10], [15, 10], [12, 12], [12, 13]).px('N', [17, 9], [18, 9], [17, 22], [18, 22], [11, 15], [11, 16], [24, 15], [24, 16]);
    h.px('C', [15, 13], [16, 12], [15, 14], [14, 14], [17, 12], [14, 15], [20, 19], [19, 19]).rect(15, 16, 16, 17, 'W').rect(19, 16, 20, 17, 'W').px('K', [16, 17], [20, 17]);
    s.draw(hose).draw(ears).draw(h);
    bubble(s, 24, 1, 3); bubble(s, 21, 5, 1); bubble(s, 2, 8, 4); bubble(s, 4, 14, 1); bubble(s, 32, 9, 3);
    return s;
  }],

  ['microphone', () => {
    const s = scene(S, S, 'P');
    for (const x of [1, 8, 27, 34]) s.rect(x, 0, x, 29, 'V');
    for (const x of [4, 5, 30, 31]) s.rect(x, 0, x, 29, 'M');
    s.circ(17.5, 13, 13, 'Y');
    s.band(30, 35, 'N').band(30, 30, 'A');
    for (const [x, y] of [[6, 32], [7, 32], [22, 34], [23, 34], [30, 32], [12, 34], [13, 34], [2, 34], [31, 34]]) s.set(x, y, 'A');
    s.ell(17.5, 32.6, 9.5, 1.6, 'K');
    const stand = part().rect(17, 24, 18, 31, 'S').ell(17.5, 31.6, 6.5, 1.7, 'S').outline();
    stand.edge('S', 'V', 'br', { against: 'K' }).px('W', [13, 31], [14, 31], [17, 26], [17, 27], [17, 28]);
    const yoke = part().arc(17.5, 12.5, 9.6, 11.4, 8, 172, 'S', 1.8).circ(7.8, 13, 1.5, 'S').circ(27.2, 13, 1.5, 'S').rect(16, 23, 19, 25, 'S').outline();
    yoke.edge('S', 'V', 'br', { against: 'K' }).px('W', [7, 12], [27, 12], [16, 23]);
    const head = part().rrect(12, 2, 23, 19, 5, 'S').outline();
    for (const y of [4, 6, 8, 14, 16, 18]) head.where((x, yy) => yy === y && head.get(x, yy) === 'S' && x > 12 && x < 23, 'K');
    head.rect(12, 10, 23, 12, 'W').rect(12, 10, 23, 10, 'K').rect(12, 12, 23, 12, 'K').rect(15, 11, 20, 11, 'R');
    head.where((x, y) => head.get(x, y) === 'S' && x >= 21, 'V').where((x, y) => head.get(x, y) === 'S' && x <= 15 && x >= 14, 'W');
    s.draw(stand).draw(yoke).draw(head);
    s.twinkle(2, 4, 'W').twinkle(33, 9, 'W').px('W', [3, 12], [32, 3], [6, 9], [29, 27], [33, 17]);
    for (const [x, y] of [[1, 20], [30, 21]]) s.rows(x, y, ['..WW.', '..W.W', '..W..', '.WW..', 'WWW..', '.W...']);
    return s;
  }],

  ['anglerfish', () => {
    const s = scene(S, S, 'K');
    s.band(0, 5, 'V');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.6) > 0) s.set(x, 6, 'V');
    s.ell(2, 36, 7, 4, 'V').ell(31, 36, 9, 4.5, 'V');
    s.circ(6.5, 6.5, 5.6, 'B');
    const fin = part().poly([[29, 19], [34, 12], [35, 19], [34, 26]], 'P').poly([[20, 10], [23, 5], [25, 10]], 'P').poly([[25, 11], [28.5, 7], [29, 14]], 'P').outline('V');
    fin.line(31, 18, 34, 15, 'V').line(31, 20, 34, 23, 'V');
    const f = part();
    f.ell(19.5, 19.5, 11, 10, 'P').poly([[7, 22], [10, 30], [21, 30], [17, 22]], 'P');
    f.outline('V');
    f.edge('P', 'V', 'br', { against: 'V', depth: 2 }).edge('P', 'M', 'tl', { against: 'V' }).swap('M', 'P', (x) => x > 21);
    f.poly([[7.5, 19.5], [17, 18], [19, 21.5], [17, 26], [8.5, 25.5]], 'U');
    f.rows(8, 19, ['W..W..W..', 'W..W..W..', '...W.....']).rows(9, 23, ['...W.....', 'W..W..W..', 'W..W..W..']);
    f.circ(16, 13.5, 2.2, 'W').rect(15, 13, 16, 14, 'K').px('K', [13, 10], [14, 11], [15, 11], [16, 11], [17, 11], [18, 12]);
    f.px('M', [22, 13], [24, 15], [21, 16], [25, 19], [23, 11]).px('V', [22, 24], [23, 24], [24, 23], [25, 22], [22, 26], [23, 26]);
    const lure = part().curve([18, 9], [16, 1], [8, 4], 'M').circ(6.5, 6.5, 2.3, 'Y').px('W', [6, 6], [6, 5], [5, 6]).px('O', [8, 8], [7, 8], [8, 7], [8, 6], [6, 8], [5, 8]);
    s.draw(fin).draw(f).draw(lure);
    s.px('C', [1, 2], [12, 2], [3, 13], [11, 10], [1, 9], [30, 3], [34, 8], [27, 31], [4, 31], [14, 33]).px('Y', [2, 5], [11, 6], [6, 12], [6, 1]);
    minnow(s, 0, 16, 'C', true);
    return s;
  }],

  ['shipwreck', () => {
    const s = scene(S, S, 'B');
    s.band(0, 2, 'C');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 3) > 0.2) s.set(x, 3, 'C');
    for (let x = 0; x < S; x++) s.rect(x, 26 + Math.round(Math.sin(x / 3.5) * 1.2), x, 35, 'V');
    // the ship is drawn in its own coordinates (deck at y = 0, bow to the right) and tipped bow-up
    const co = Math.cos(-0.21), si = Math.sin(-0.21);
    const R = ([x, y]) => [17 + x * co - y * si, 20.5 + x * si + y * co];
    const P = (pts) => pts.map(R);
    const L = (l, a, b, c, t = 1) => { const [x0, y0] = R(a), [x1, y1] = R(b); return l.line(x0, y0, x1, y1, c, t); };
    const rig = part();
    L(rig, [0, 0], [0, -17], 'N'); L(rig, [-6, -13], [6, -13], 'N'); L(rig, [10.5, -3], [11, -8], 'N'); L(rig, [16, -6], [19.5, -9], 'N');
    rig.poly(P([[-5.5, -12], [5.5, -12], [6, -6], [3, -7.5], [1.5, -3.5], [-1.5, -7], [-4, -4.5]]), 'W');
    rig.poly(P([[0.6, -17.4], [6, -16], [0.6, -14.4]]), 'R');
    rig.outline().edge('W', 'S', 'br', { against: 'K' });
    const hull = part();
    hull.poly(P([[-15, -5], [-9, -5], [-9, 0], [8, 0], [9, -3], [13, -3], [17, -6], [14.5, 3], [10, 10], [-10, 11], [-14.5, 6]]), 'N');
    hull.outline();
    L(hull, [-14.5, -4], [-9.5, -4], 'A'); L(hull, [-8.5, 1], [8, 1], 'A'); L(hull, [9.5, -2], [13, -2], 'A'); L(hull, [13, -2], [16, -4.5], 'A');
    const seam = part();
    L(seam, [-13.5, 4.5], [-4, 4.5], 'K'); L(seam, [8, 4.5], [13, 4.5], 'K'); L(seam, [-9, 8], [-3, 8], 'K'); L(seam, [5, 8], [10, 8], 'K');
    seam.poly(P([[-1, 3], [2, 2.4], [5, 3], [6.5, 5], [4, 6.6], [0, 6.2], [-2, 4.8]]), 'K');
    seam.poly(P([[-13.6, -2.6], [-12.2, -2.6], [-12.2, -0.6], [-13.6, -0.6]]), 'K').poly(P([[-11.2, -2.6], [-9.9, -2.6], [-9.9, -0.6], [-11.2, -0.6]]), 'K');
    hull.where((x, y) => seam.get(x, y) === 'K' && hull.get(x, y) === 'N', 'K');
    const sand = part();
    for (let x = 0; x < S; x++) sand.rect(x, 32 + Math.round(Math.sin(x / 4 + 1.5) * 1.3), x, 35, 'A');
    sand.px('N', [3, 34], [12, 35], [20, 34], [27, 35], [33, 34], [8, 33], [30, 33]);
    s.draw(rig).draw(hull);
    minnow(s, 18, 23, 'Y');
    s.draw(sand);
    weed(s, 1, 32, 9, 'G', 0, 2); weed(s, 32, 31, 12, 'G', 2, 2); weed(s, 28, 31, 5, 'G', 4, 2);
    minnow(s, 24, 5, 'Y'); minnow(s, 28, 9, 'Y'); minnow(s, 1, 13, 'Y', true);
    bubble(s, 3, 5, 3); bubble(s, 7, 9, 1); bubble(s, 21, 2, 1);
    return s;
  }],

  ['lighthouse', () => {
    const s = scene(S, S, 'V');
    s.poly([[15, 5.5], [0, 0], [0, 11]], 'Y').poly([[20, 5.5], [35, 0], [35, 11]], 'Y');
    s.px('W', [3, 14], [9, 17], [30, 15], [25, 13], [33, 19], [6, 20], [28, 20], [11, 13]).twinkle(31, 24, 'W').twinkle(4, 24, 'W');
    s.band(29, 35, 'B');
    for (const [x, y, w] of [[0, 31, 4], [29, 30, 5], [2, 34, 5], [30, 34, 4], [8, 32, 3], [25, 32, 3]]) s.rect(x, y, x + w - 1, y, 'C');
    const rocks = part().ell(17.5, 32, 11.5, 4, 'S').ell(9, 33, 5, 3, 'S').ell(27, 33.5, 5, 2.6, 'S').outline();
    rocks.shade('S', 'V', { depth: 2 }).px('W', [10, 29], [11, 29], [7, 31], [20, 29], [24, 31]);
    const t = part().poly([[12.5, 30], [14.6, 10], [20.4, 10], [22.5, 30]], 'W').outline();
    t.where((x, y) => t.get(x, y) === 'W' && Math.floor((y - 10) / 4) % 2 === 0, 'R');
    t.edge('W', 'S', 'r', { against: 'K', depth: 2 }).edge('R', 'U', 'r', { against: 'K', depth: 2 });
    t.rrect(16, 25, 19, 30, 1, 'N').px('Y', [18, 28]).rect(17, 15, 18, 16, 'K').rect(17, 20, 18, 21, 'K');
    const top = part().rect(13, 8, 22, 9, 'S').rect(15, 4, 20, 7, 'Y').poly([[14, 3], [17.5, 0.4], [21, 3]], 'R').rect(14, 3, 21, 3, 'R').outline();
    top.rect(17, 4, 18, 7, 'K').px('W', [15, 4], [16, 4], [15, 5]).px('O', [19, 7], [20, 7], [20, 6], [19, 6], [16, 7], [15, 7]).px('U', [20, 3], [21, 3], [19, 2]).px('V', [20, 9], [21, 9], [22, 9]).px('K', [14, 7], [21, 7]);
    const foam = part();
    for (const [x, y, r] of [[5, 31, 1.5], [8, 30.5, 1.3], [28, 31, 1.5], [31, 31.5, 1.2]]) foam.circ(x, y, r, 'W');
    foam.px('W', [3, 29], [10, 28], [26, 29], [32, 29]);
    return s.draw(rocks).draw(t).draw(top).draw(foam);
  }],

  ['coral reef', () => {
    const s = scene(S, S, 'B');
    s.band(0, 2, 'C');
    for (let x = 0; x < S; x++) if (Math.sin(x / 2.5 + 2) > 0.2) s.set(x, 3, 'C');
    seabed(s, 32, 'A', null, 2, 1, 5);
    const wd = part();
    weed(wd, 1, 33, 18, 'G', 0, 2); weed(wd, 4, 33, 12, 'G', 3, 2); weed(wd, 31, 33, 22, 'G', 2, 2);
    const br = part();
    tube(br, [[18, 32, 2.1], [18, 23, 1.9], [17.5, 13, 1.5], [18, 7, 1.2]], 'O');
    tube(br, [[18, 25, 1.6], [13.5, 20, 1.5], [12, 13, 1.3], [12.5, 9, 1.1]], 'O');
    tube(br, [[13.2, 19, 1.2], [9, 17, 1.2], [7, 12.5, 1.1]], 'O');
    tube(br, [[18, 20, 1.5], [22.5, 16, 1.4], [24, 10, 1.2], [23.5, 6, 1]], 'O');
    tube(br, [[23, 15, 1.2], [27, 13.5, 1.2], [29, 9.5, 1.1]], 'O');
    br.outline().edge('O', 'R', 'br', { against: 'K' }).px('Y', [18, 7], [12, 9], [7, 12], [23, 6], [29, 9], [17, 14], [17, 22], [17, 27]);
    const pil = part();
    for (const [x0, top] of [[23, 22], [31, 25], [27, 18]]) {
      const p = part().rrect(x0, top, x0 + 4, 34, 2, 'P').outline();
      p.edge('P', 'V', 'r', { against: 'K' }).rect(x0 + 1, top + 1, x0 + 3, top + 1, 'V').px('M', [x0, top + 3], [x0, top + 4]);
      pil.draw(p);
    }
    const brain = part().ell(7.5, 29, 6.5, 5.5, 'M').rect(0, 34, 35, 35, '.').outline();
    brain.rows(3, 25, ['...R.RR.R..', '.R.R...R.R.', 'R..RR.R..R.', '.RR..R.RR.R', 'R..R.RR...R', '.R.RR..R.R.', '.R...R.R...']).edge('M', 'R', 'r', { against: 'K' }).px('W', [4, 25], [5, 24]);
    const cup = part().ell(17, 32.5, 5, 2.6, 'Y').outline();
    cup.px('O', [14, 32], [16, 31], [18, 33], [20, 32], [16, 34], [19, 31], [13, 33]);
    s.draw(wd).draw(br).draw(pil).draw(brain).draw(cup);
    minnow(s, 27, 5, 'Y'); minnow(s, 2, 7, 'Y', true, true);
    bubble(s, 14, 2, 3); bubble(s, 17, 1, 1); bubble(s, 32, 14, 1); bubble(s, 3, 11, 1);
    return s;
  }],

  ['stage curtains', () => {
    const s = scene(S, S, 'B');
    s.band(22, 30, 'V');
    for (let x = 0; x < S; x++) if (Math.sin(x / 3) > 0) s.set(x, 21, 'V');
    s.poly([[16, 6], [19, 6], [27, 30], [8, 30]], 'C').ell(17.5, 30, 9.5, 2.4, 'W');
    s.band(31, 35, 'N').band(31, 31, 'A');
    for (const x of [5, 13, 22, 30]) s.rect(x, 33, x, 35, 'K');
    s.ell(17.5, 31.5, 9, 1.6, 'A');
    const star = part().star(17.5, 25, 5.2, 'Y', 0.5).outline();
    star.edge('Y', 'O', 'br', { against: 'K' }).px('K', [16, 25], [19, 25], [17, 27], [18, 27]);
    const side = part().poly([[0, 5], [12, 5], [11.5, 10], [9, 15], [6, 19.5], [7.5, 25], [9.5, 31], [0, 31]], 'R');
    side.mirror(17.5).outline();
    for (const [a, b, c] of [[[9, 6], [8, 13], [4, 19]], [[6, 6], [5, 13], [2.5, 19]], [[3, 6], [2, 12], [1, 18]], [[4, 22], [5, 26], [6.5, 31]], [[2, 22], [2.5, 26], [3.5, 31]]]) side.curve(a, b, c, 'U');
    side.rect(0, 19, 6, 21, 'Y').px('O', [0, 21], [1, 21], [2, 21], [3, 21], [4, 21], [5, 21], [6, 21]).rect(6, 22, 7, 25, 'Y').px('O', [7, 23], [7, 24], [7, 25], [6, 26]);
    side.mirror(17.5);
    const top = part().rect(0, 0, 35, 4, 'R');
    for (const x of [2.5, 8.5, 14.5, 20.5, 26.5, 32.5]) top.circ(x, 4.5, 2.9, 'R');
    top.outline();
    top.where((x, y) => top.get(x, y) === 'R' && top.get(x, y + 1) === 'K' && y > 3, 'Y').rect(0, 0, 35, 0, 'U').px('U', [5, 2], [5, 3], [11, 2], [11, 3], [17, 2], [17, 3], [23, 2], [23, 3], [29, 2], [29, 3]);
    const lamp = part().poly([[15, 8], [20, 8], [19, 10], [16, 10]], 'N').outline().px('Y', [16, 10], [17, 10], [18, 10], [19, 10]);
    s.draw(star).draw(side).draw(lamp).draw(top);
    bubble(s, 12, 12, 3); bubble(s, 22, 16, 3); bubble(s, 14, 18, 1); bubble(s, 24, 11, 1); bubble(s, 11, 22, 1);
    return s;
  }],
];
