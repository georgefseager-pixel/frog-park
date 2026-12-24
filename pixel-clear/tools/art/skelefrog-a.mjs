// Skelefrog, first half: "Museum after dark". Bones, fossils and the things in a museum at night. 28 x 28.
// Friendly and funny, never scary. skelefrog.mjs joins this file to skelefrog-b.mjs.
import { scene, layer } from './draw.mjs';

const S = 28;
const part = () => layer(S, S);

// A tapering sausage: radius r0 at (x0, y0) going to r1 at (x1, y1). Horns, fangs, bones.
const taper = (l, x0, y0, x1, y1, r0, r1, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r0 + (r1 - r0) * t;
}, c);

export const pictures = [
  ['ammonite', () => {
    const s = scene(S, S, 'D').dots('G', 4, 4, { x0: 0, y0: 0 });
    const slab = part().poly([[4, 2], [15, 1], [23, 2], [26, 9], [25, 20], [21, 26], [8, 26], [2, 23], [1, 10]], 'S').outline();
    slab.shade('S', 'V').px('W', [4, 4], [5, 3], [6, 3], [3, 5], [3, 6], [3, 7], [2, 10], [7, 2], [2, 11], [4, 3]).px('V', [21, 5], [22, 6], [22, 7], [23, 8], [18, 3], [19, 4]);
    // A spiral that halves its size each turn: the mouth is on the right, facing up.
    const CX = 11.6, CY = 13.6, R0 = 12.9, grow = 1.95, TAU = Math.PI * 2;
    const r = (turn) => R0 * grow ** -turn, on = (turn, k = 1) => [CX + Math.cos(turn * TAU) * r(turn) * k, CY + Math.sin(turn * TAU) * r(turn) * k];
    const sh = part().where((x, y) => Math.hypot(x - CX, y - CY) <= r(((Math.atan2(y - CY, x - CX) + TAU) % TAU) / TAU), 'O').outline();
    sh.edge('O', 'Y', 'tl', { against: 'K' });
    for (let k = 0; k < 13; k++) { const t = 0.07 + k / 14.5, a = on(t, 0.99), b = on(t, 0.76); sh.line(a[0], a[1], b[0], b[1], 'N'); }
    const line = [];
    for (let i = -2; i <= 150; i++) line.push(on(1 + i / 100));
    sh.stroke(line, 'K').px('Y', [10, 11], [9, 12]).rect(19, 13, 23, 13, 'Y');
    return s.draw(slab).draw(sh);
  }],

  ['t-rex skull', () => {
    const s = scene(S, S, 'U').dots('R', 6, 6, { x0: 0, y0: 2 }).band(24, 27, 'R').band(24, 24, 'K');
    const stand = part().rect(10, 20, 13, 24, 'N').rrect(5, 24, 19, 26, 1, 'N').outline();
    stand.rect(9, 25, 15, 25, 'Y').rect(6, 26, 18, 26, 'K').rect(5, 27, 19, 27, 'R');
    const jaw = part().poly([[2, 10], [6, 10], [8, 16], [23, 19], [25, 20], [23, 22], [7, 21], [2, 16]], 'A').outline();
    const low = part();
    for (const [x, y] of [[11, 15], [15, 16], [19, 17]]) low.rows(x - 1, y, ['.W.', 'WWW', 'WWW']);
    low.outline();
    const up = part();
    for (const [x, n] of [[9, 0], [13, 0], [17, 1], [21, 2]]) up.rect(x - 1, 11, x + 1, 12 + n, 'W').px('W', [x, 13 + n]);
    up.outline();
    const sk = part().rows(2, 1, [
      '....AAAAA...............',
      '..AAAAAAAAAA............',
      '.AAAAAAAAAAAAAAAAA......',
      'AAAKKKAAAAAAAAAAAAAA....',
      'AAKWWKKAAAKKAAAAAAAAAA..',
      'AAKWKKKAAKKKKAAAAAKKAAA.',
      'AAKKKKKAAKKKKKAAAAAKAAAA',
      'AAAKKKAAAAAAAAAAAAAAAAAA',
      '.AAAAAAAAAAAAAAAAAAAAAAA',
      '.AAAAA.AAAAAAAAAAAAAAAA.',
    ]).outline();
    for (const l of [jaw, sk]) l.shade('A', 'N', { against: 'K' });
    sk.px('W', [6, 2], [7, 2], [4, 3]);
    return s.draw(stand).draw(jaw).draw(low).draw(up).draw(sk);
  }],

  ['fish skeleton', () => {
    const s = scene(S, S, 'B').dots('C', 4, 4, { x0: 0, y0: 0 });
    const slab = part().poly([[3, 4], [7, 2], [16, 2], [18, 3], [25, 2], [26, 9], [26, 22], [22, 25], [13, 24], [11, 26], [3, 25], [1, 18], [1, 8]], 'A').outline();
    slab.shade('A', 'N', { against: 'K' });
    slab.px('N', [18, 4], [18, 5], [19, 6], [11, 24], [10, 23], [22, 23], [21, 22], [4, 6], [5, 5]).px('W', [8, 3], [9, 3], [3, 8], [3, 9], [20, 4], [21, 4]);
    const f = part().ell(10, 13.5, 7.9, 7, 'N').poly([[16, 12], [19, 11], [23, 7], [23, 20], [19, 16], [16, 15]], 'N').outline();
    f.rect(11, 13, 19, 14, 'W');
    for (const [x, h] of [[12, 4], [14, 3], [16, 2]]) f.rect(x, 13 - h, x, 14 + h, 'W');
    f.rows(19, 9, ['...W', '..WW', '..WW', '.WW.', 'WWW.', 'WWW.', '.WW.', '..WW', '..WW', '...W']);
    const sk = part().ell(6.5, 13.5, 4.2, 5.2, 'W');
    sk.edge('W', 'S', 'br', { against: '.' }).rows(4, 10, ['.KKK.', 'KWWKK', 'KWKKK', 'KKKKK', '.KKK.']).rows(2, 15, ['WKK', 'KKK', 'WWW']);
    return s.draw(slab).draw(f).draw(sk);
  }],

  ['triceratops skull', () => {
    const s = scene(S, S, 'G').dots('D', 4, 4, { x0: 0, y0: 1 });
    const fr = part().ell(13.5, 12.5, 12, 10.6, 'O').outline();
    fr.where((x, y) => fr.get(x, y) === 'O' && ((x - 13.5) / 10.2) ** 2 + ((y - 12.5) / 8.8) ** 2 > 1 && Math.floor(((Math.atan2(y - 12.5, x - 13.5) * 180) / Math.PI + 360) / 15) % 2, 'A').mirror(13.5);
    const face = part().rows(3, 11, [
      '........AAA',
      '.......AAAA',
      '......AAAAA',
      '.....AAAAAA',
      '...AAAAAAAA',
      '..AAAAAAAAA',
      '.AAAAAAAAAA',
      'AAAAAAAAAAA',
      'AAAAAAAAAAA',
      '..AAAAAAAAA',
      '....AAAAAAA',
      '......AAAAA',
      '.......AAAA',
      '.......AAAA',
      '........AAA',
      '.........AA',
    ]).mirror(13.5).outline();
    face.shade('A', 'N', { against: 'K' });
    face.rows(7, 15, ['KKK', 'KWK', 'KKK']).rows(18, 15, ['KKK', 'KWK', 'KKK']).px('K', [12, 23], [15, 23]);
    const horn = part(); taper(horn, 8.5, 11.5, 3.5, 1.5, 1.8, 0.5, 'W'); horn.mirror(13.5).outline();
    horn.shade('W', 'S', { sides: 'r', against: 'K' });
    const nose = part().rect(13, 14, 14, 20, 'W').rect(12, 18, 15, 20, 'W').outline();
    nose.px('S', [14, 16], [14, 17], [15, 18], [15, 19], [15, 20], [14, 20]);
    return s.draw(fr).draw(face).draw(horn).draw(nose);
  }],

  ['trilobite', () => {
    const s = scene(S, S, 'P').stripes('V', 4, 1, { lean: 0 });
    const cs = part().rect(2, 1, 25, 21, 'C').outline();
    for (const [x, y] of [[3, 5], [4, 4], [5, 3], [6, 2], [3, 7], [4, 6], [3, 6], [24, 17], [23, 18], [24, 18], [22, 20], [23, 19]]) cs.px('W', [x, y]);
    const base = part().rrect(1, 22, 26, 26, 1, 'N').outline();
    base.rect(9, 23, 18, 25, 'W').rect(11, 24, 16, 24, 'S');
    const t = part().rows(4, 2, [
      '.....OOOOO',
      '...OOOOOOO',
      '..OOOOOOOO',
      '.OOOOOOOOO',
      '.OOOOOOOOO',
      '.OOOOOOOOO',
      '.OKNNNNNNN',
      '.OKOOOOOOO',
      '.OKNNNNNNN',
      '.OKOOOOOOO',
      '.O.NNNNNNN',
      '...OOOOOOO',
      '....NNNNNN',
      '....OOOOOO',
      '....NNNNNN',
      '....OOOOOO',
      '.....NNNNN',
      '.....OOOOO',
      '.......OOO',
    ]).mirror(13.5).outline();
    t.where((x, y) => (x === 11 || x === 16) && y >= 8 && y <= 18, 'N').where((x, y) => x >= 12 && x <= 15 && y >= 8 && y <= 19 && t.get(x, y) === 'O', 'Y');
    t.edge('O', 'N', 'r', { against: 'K' });
    t.rows(7, 4, ['WKK', 'KKK']).rows(18, 4, ['WKK', 'KKK']).px('Y', [10, 3], [11, 3], [9, 3]).rows(12, 5, ['K..K', '.KK.']);
    return s.draw(cs).draw(base).draw(t);
  }],

  ['dinosaur eggs', () => {
    const s = scene(S, S, 'O').circ(13.5, 10, 13, 'Y');
    const egg = (cx, cy, rx, ry, c, lo) => {
      const e = part().where((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / (y < cy ? ry * 1.15 : ry * 0.9)) ** 2 <= 1, c).outline();
      return e.shade(c, lo, { against: 'K' });
    };
    const l = egg(5, 16, 4.2, 5.6, 'A', 'N').px('N', [4, 12], [2, 15], [5, 15], [3, 18]).px('W', [3, 11], [2, 12], [2, 13]);
    const r = egg(22, 16, 4.2, 5.6, 'A', 'N').px('N', [23, 12], [21, 15], [24, 15], [22, 18]).px('W', [21, 11], [20, 12], [20, 13]);
    // The middle egg has lost its top; the baby looks out over the zigzag edge with a bit of shell on its head.
    const baby = part().ell(13.5, 8.8, 6.8, 5.8, 'G').rect(9, 10, 18, 17, 'G').outline().shade('G', 'D', { against: 'K' });
    baby.rows(8, 7, ['.KK.', 'KWWK', 'KWKK', '.KK.']).rows(16, 7, ['.KK.', 'KWWK', 'KWKK', '.KK.']).rows(12, 11, ['K..K', '.KK.']).px('O', [8, 11], [9, 11], [18, 11], [19, 11]);
    const cap = part().rows(9, 1, ['...WWWW...', '.WWWWWWWW.', 'WWWWWWWWWW', '.W..WW..W.']).outline();
    cap.shade('W', 'C', { sides: 'r', against: 'K' }).px('C', [12, 2], [15, 3]);
    const m = egg(13.5, 17, 6.2, 7.6, 'W', 'C').rect(0, 0, 27, 15, '.');
    m.rows(7, 14, ['.K...KK...K..', 'KWK.KWWK.KWK.K', 'KWWKWWWWKWWWKK']).px('C', [10, 18], [14, 18], [12, 21], [17, 20], [15, 22]);
    const nest = part().where((x, y) => y >= 24 - 5 * ((x - 13.5) / 13) ** 2 && y <= 29 - 7 * ((x - 13.5) / 13) ** 4 && x > 0 && x < 27, 'N').outline();
    for (const [a, b, c, d] of [[2, 21, 6, 24], [3, 25, 8, 26], [8, 24, 13, 26], [14, 26, 19, 24], [19, 26, 24, 25], [21, 24, 25, 21]]) nest.line(a, b, c, d, 'A');
    return s.draw(l).draw(r).draw(baby).draw(cap).draw(m).draw(nest);
  }],

  ['dog with an enormous bone', () => {
    const s = scene(S, S, 'M').band(20, 20, 'K').band(21, 27, 'U');
    const rope = part().curve([3, 7], [13.5, 9], [24, 7], 'R', 2).outline();
    const posts = part().rect(2, 6, 3, 17, 'Y').rect(24, 6, 25, 17, 'Y').rect(1, 4, 4, 5, 'Y').rect(23, 4, 26, 5, 'Y').outline();
    posts.px('W', [1, 4], [2, 4], [23, 4], [24, 4]);
    const b = part().rect(5, 18, 22, 23, 'W');
    for (const [x, y] of [[4, 18], [4, 23], [23, 18], [23, 23]]) b.circ(x, y, 3.2, 'W');
    b.outline().shade('W', 'S', { against: 'K' });
    const d = part().rows(5, 2, [
      '...........NNNN...',
      'N.........NNNNNN..',
      'NN.......UUNNNNN..',
      '.NN......UUNNKNNN.',
      '.NN......UUNKNKAAK',
      '..NN.....UUNNNAAAA',
      '..NN.....UUNNAAKKA',
      '..NNNNNNNNNNNNARR.',
      '..NNNNNNNNYYYYARR.',
      '..NNNNNNNNNNAA....',
      '..NNNNNNNNNNAA....',
      '..NNNNNNNNNNA.....',
      '..NN.NN...NN.NN...',
      '..NN.NN...NN.NN...',
    ]).outline();
    return s.draw(rope).draw(posts).draw(b).draw(d);
  }],

  ['beetle in amber', () => {
    const s = scene(S, S, 'V').circ(13.5, 13.5, 14.5, 'U');
    const a = part().poly([[8, 3], [16, 2], [22, 5], [25, 9], [25, 18], [20, 25], [10, 25], [3, 21], [2, 14], [4, 7]], 'O').outline();
    a.shade('O', 'R', { against: 'K' }).ell(13.5, 13.5, 8.6, 8.4, 'Y').px('W', [6, 7], [7, 6], [8, 5], [9, 5], [5, 8], [5, 9], [4, 11], [4, 12], [21, 9], [20, 20]);
    const b = part().ell(13.5, 15, 3.6, 5, 'G').ell(13.5, 9.5, 2.6, 1.8, 'G').outline();
    b.shade('G', 'D', { against: 'K' }).rect(13, 11, 13, 20, 'K').rect(14, 12, 14, 19, 'G').px('W', [11, 13], [11, 14], [12, 9]);
    const legs = part().line(10, 13, 7, 11, 'K').line(9, 15, 6, 15, 'K').line(10, 18, 7, 20, 'K').line(12, 8, 10, 5, 'K').mirror(13.5);
    return s.draw(a).draw(legs).draw(b);
  }],

  ['flying reptile on wires', () => {
    const s = scene(S, S, 'N');
    const win = part().ell(13.5, 12, 15, 12.5, 'A').rect(0, 12, 27, 27, 'A').outline();
    win.ell(13.5, 13, 13.8, 12.2, 'V').rect(0, 13, 27, 25, 'V').rect(0, 25, 27, 25, 'K');
    win.circ(20, 6, 3, 'Y').px('Y', [6, 23], [21, 23], [6, 3], [13, 23], [2, 8], [25, 8]);
    const mem = part().poly([[11, 12], [7, 14], [3, 11], [1, 22], [4, 19], [7, 22], [10, 18], [13, 18]], 'B').mirror(13.5).outline();
    const bones = part();
    taper(bones, 11, 12, 7, 14, 0.8, 0.8, 'W'); taper(bones, 7, 14, 3, 11, 0.8, 0.8, 'W'); taper(bones, 3, 11, 1, 22, 0.8, 0.2, 'W');
    bones.rows(11, 12, ['WWW', 'KKW', 'WWW', 'KKW', 'WWW', '.KW', '.WW', '.W.', '.W.', 'W..', 'W..']).mirror(13.5).outline();
    const sk = part().rows(5, 3, ['..........WWWW', '.....WWWWWWW..', 'WWWWWWWKWWW...', '..WWWWWWWW....', '........WW....', '........WW....', '........WW....', '........WW....']).outline();
    const wires = part().rect(3, 0, 3, 10, 'S').rect(24, 0, 24, 10, 'S').rect(13, 0, 13, 3, 'S');
    return s.draw(win).draw(mem).draw(wires).draw(bones).draw(sk);
  }],

  ['mammoth skull', () => {
    const s = scene(S, S, 'P').band(23, 27, 'V').band(23, 23, 'K');
    const stand = part().rect(19, 17, 21, 25, 'N').rrect(14, 25, 26, 26, 1, 'N').outline();
    stand.rect(18, 25, 23, 25, 'Y');
    const jaw = part().poly([[23, 13], [25, 15], [23, 20], [16, 21], [15, 19], [19, 18]], 'A').outline().shade('A', 'N', { against: 'K' });
    // One long tusk: down out of the front of the skull, along the bottom and back up into a hook.
    const t = part(), run = (c, r0, r1) => {
      for (let i = 0; i <= 120; i++) {
        const u = i / 120, v = 1 - u, at = (k) => v ** 3 * c[0][k] + 3 * v * v * u * c[1][k] + 3 * v * u * u * c[2][k] + u ** 3 * c[3][k];
        t.where((x, y) => Math.hypot(x - at(0), y - at(1)) <= r0 + (r1 - r0) * u, 'W');
      }
    };
    run([[14, 14], [13, 31.5], [-6, 29.5], [3, 8]], 2.4, 1.2);
    run([[3, 8], [4, 4.6], [7.4, 4], [8.8, 7]], 1.2, 0.4);
    t.outline().shade('W', 'S', { against: 'K' });
    const sk = part().ell(19, 7, 6.8, 6.4, 'A').poly([[13, 6], [12, 12], [10.6, 17], [16, 18], [19, 15], [25, 15], [25, 8]], 'A').outline().shade('A', 'N', { against: 'K' });
    sk.rows(14, 7, ['.KKK.', 'KWWKK', 'KWKKK', 'KKKKK', '.KKK.']).rows(21, 11, ['KK.', 'KKK']).rows(12, 13, ['KK', '.K']).px('W', [15, 3], [16, 2], [17, 2], [14, 4]);
    return s.draw(stand).draw(jaw).draw(t).draw(sk);
  }],

  ['x-ray of a hand', () => {
    const s = scene(S, S, 'S');
    s.rect(0, 27, 27, 27, 'V').rect(27, 0, 27, 27, 'V').rect(1, 0, 26, 0, 'W').rect(2, 2, 25, 24, 'K').rect(18, 26, 24, 26, 'G');
    const flesh = part(), bones = part();
    for (const [x0, y0, x, y] of [[10.5, 18, 5, 13], [12, 16.5, 8.5, 5.5], [15, 16, 16, 5], [17, 17.5, 22.5, 9.5]]) {
      taper(flesh, x0, y0, x, y, 2.1, 1.7, 'V'); flesh.circ(x, y, 2.5, 'V');
      const at = (t) => [x0 + (x - x0) * t, y0 + (y - y0) * t], far = Math.hypot(x - x0, y - y0) > 9;
      for (const [a, b] of far ? [[0.02, 0.32], [0.55, 0.76]] : [[0.02, 0.5]]) taper(bones, ...at(a), ...at(b), 0.8, 0.8, 'C');
      bones.circ(x, y, 1, 'C');
    }
    flesh.ell(13.8, 19, 5, 4.2, 'V').rect(11, 20, 17, 24, 'V').outline('B').rect(0, 25, 27, 27, '.');
    bones.rect(12, 20, 13, 21, 'C').rect(15, 20, 16, 21, 'C').rect(12, 23, 13, 24, 'C').rect(15, 23, 16, 24, 'C');
    return s.draw(flesh).draw(bones.edge('C', 'W', 'l', { against: '.' }));
  }],

  ['snake skeleton', () => {
    const s = scene(S, S, 'R').dots('U', 5, 5, { x0: 1, y0: 1 }).band(25, 27, 'N').band(25, 25, 'K');
    // One long path: two loops of coil, each a little smaller and higher, then the neck. z says which part lies on top.
    const pts = [], push = (x, y, z) => { const l = pts[pts.length - 1]; pts.push({ x, y, z, s: l ? l.s + Math.hypot(x - l.x, y - l.y) : 0 }); };
    for (let i = 0; i <= 400; i++) {
      const u = i / 400, a = (0.1 + u * 1.75) * Math.PI * 2, R = 11 - 4.5 * u;
      push(13.5 + Math.cos(a) * R, 21 - 5.5 * u + Math.sin(a) * R * 0.3, u * 6 + Math.sin(a));
    }
    const e = pts[pts.length - 1];
    for (let i = 1; i <= 100; i++) { const u = i / 100, v = 1 - u; push(v * v * e.x + 2 * v * u * 20 + u * u * 12, v * v * e.y + 2 * v * u * 3 + u * u * 6, 8 + u); }
    const r = 2.1, body = part().where((x, y) => pts.some((p) => Math.hypot(p.x - x, p.y - y) <= r + 1), 'K');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const near = pts.filter((p) => Math.hypot(p.x - x, p.y - y) <= r + 0.9);
      if (!near.length) continue;
      const top = near.reduce((a, b) => (b.z > a.z ? b : a));
      let d = 99, at = 0;
      for (const p of near) if (Math.abs(p.s - top.s) < 5) { const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; at = p.s; } }
      if (d <= r && (d < 0.55 || at % 2.6 < 1.3)) body.set(x, y, 'W');
    }
    s.draw(body.edge('W', 'S', 'b', { against: 'K' }));
    const head = part().rows(2, 1, ['....WWWWW...', '..WWWWWWWWW.', '.WWWKKWWWWWW', 'WWWKWKKWWWWW', 'WKWKKKKWWWWW', 'WWWWKKWWWWW.', 'WWWWWWWWWW..', '.W..WWWW....']).outline();
    return s.draw(head.shade('W', 'S', { against: 'K' }).px('S', [2, 8]).px('W', [2, 8]));
  }],

  ['sabre-tooth skull', () => {
    const s = scene(S, S, 'S');
    s.where((x, y) => y % 5 === 4 || (y % 5 !== 4 && (x + (Math.floor(y / 5) % 2) * 4) % 8 === 2), 'V').band(24, 27, 'U').band(24, 24, 'K');
    const stand = part().rect(17, 18, 19, 25, 'N').rrect(12, 25, 24, 26, 1, 'N').outline();
    const jaw = part().poly([[21, 10], [24, 13], [21, 18], [16, 21], [12, 21], [12, 18], [17, 16], [18, 12]], 'A').outline();
    jaw.shade('A', 'N', { against: 'K' });
    const far = part().rows(10, 12, ['WWS', 'WWS', 'WWS', 'WWS', 'WWS', '.WS', '.WS', '.WW', '..W']).outline();
    const near = part().rows(3, 12, ['WWWS.', 'WWWS.', 'WWWS.', 'WWWS.', 'WWWS.', '.WWS.', '.WWS.', '.WWWS', '..WWS', '..WWS', '...WW', '....W']).outline();
    const sk = part().rows(2, 1, [
      '.........AAAAAAA........',
      '......AAAAAAAAAAAAA.....',
      '....AAAAAAAAAAAAAAAAA...',
      '...AAAKKKKAAAAAAAAAAAA..',
      '.AAAAKWWKKKAAAAAAAAAAAA.',
      'KKAAAKWKKKKAAAAAAAAAAAAA',
      'KKKAAKKKKKAAAAAKKKAAAAAA',
      'KKAAAAKKKAAAAAKKKKKAAAAA',
      'AAAAAAAAAAAAAAAAKKAAAAA.',
      'AAAAAAAAAAAAAAAAAAAAAA..',
      '.AAAAAAAAAAAAAA...AAA...',
    ]).outline();
    sk.shade('A', 'N', { against: 'K' }).px('W', [9, 3], [10, 2], [11, 2]);
    return s.draw(stand).draw(jaw).draw(far).draw(near).draw(sk);
  }],

  ['wishbone', () => {
    const s = scene(S, S, 'Y').dots('O', 5, 5, { x0: 1, y0: 1 }).band(24, 27, 'O').band(24, 24, 'K');
    const cu = part().rrect(2, 19, 25, 25, 2, 'P').ell(13.5, 21, 9, 3.4, 'P').outline();
    cu.shade('P', 'V', { against: 'K' }).px('V', [4, 20], [5, 21], [22, 21], [23, 20], [4, 24], [5, 23], [22, 23]);
    const knots = part();
    for (const [x, y] of [[1, 18], [26, 18], [1, 25], [26, 25]]) knots.rect(x === 1 ? 1 : 25, y, x === 1 ? 2 : 26, y + 1, 'O');
    knots.outline();
    const w = part();
    for (let i = 0; i <= 80; i++) { const u = i / 80, v = 1 - u, at = (a, b, c, d) => v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d; w.dab(at(13, 4, 4, 6), at(7, 7, 14, 21.5), 'W', 2.6); }
    w.rect(12, 2, 13, 9, 'W').ell(13.5, 2.4, 2.8, 2, 'W').mirror(13.5).outline();
    w.shade('W', 'S', { against: 'K' });
    const bow = part().rows(9, 6, ['RR......RR', 'RRRR..RRRR', 'RRRRRRRRRR', 'RRRR..RRRR', 'RR.R..R.RR', '...R..R...', '..RR..RR..', '..RR..RR..', '..R....R..']).outline();
    bow.shade('R', 'U', { sides: 'b', against: 'K' }).px('U', [12, 8], [15, 8]);
    return s.draw(knots).draw(cu).draw(w).draw(bow);
  }],

  ['giant footprint', () => {
    const s = scene(S, S, 'N');
    const f = part();
    for (const [x, y] of [[4.6, 10.6], [13.5, 8], [22.4, 10.6]]) taper(f, 13.5, 19, x, y, 1.4, 3.6, 'K');
    f.ell(13.5, 20, 7, 6, 'K');
    // A deep hole, dark inside: only the far wall catches a little light, and there is rainwater in the heel.
    f.edge('K', 'U', 'br', { against: '.' }).rows(8, 18, ['..BBBB.....', '.BWWWBBB...', 'BWWBBBBBBB.', 'BWBBBBBBCCB', '.BBBBCCCCB.', '...CCCCB...']);
    f.rect(13, 0, 14, 2, 'K').rows(1, 2, ['KK.', 'KKK', '.KK']).rows(24, 2, ['.KK', 'KKK', 'KK.']);
    const rim = f.clone(); rim.where((x, y) => rim.get(x, y) !== null, 'A');
    s.draw(rim, 1, 1).draw(rim, 0, 1).draw(f);
    const fern = part().rows(0, 21, ['..G....', 'G.GG.G.', 'GGDG.G.', '.GDGG..', 'G.DGDG.', 'GGDDDG.', '.GDDDGG']);
    return s.draw(fern).draw(fern.clone().flipX());
  }],
];
