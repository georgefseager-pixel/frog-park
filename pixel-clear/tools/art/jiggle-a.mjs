// Jiggle Jaggle, part one: giant food. 44 x 44. Everything is enormous and generous.
import { scene, layer } from './draw.mjs';

const S = 44;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Builds one ingredient on its own layer, so it can be shaded before it is stacked.
const bit = (fn) => { const l = part(); fn(l); return l; };

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Leans a layer over: each row slides sideways by fn(y) pixels.
const lean = (l, fn) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x + Math.round(fn(y)), y, l.g[y][x]);
  return out;
};

// A frilly lettuce leaf: a strip with a scalloped lower edge.
const frill = (l, x0, x1, y, c, r = 1.9, step = 4) => {
  l.rect(x0 + 1, y - 1, x1 - 1, y, c);
  for (let x = x0 + 1; x <= x1; x += step) l.circ(x, y + 0.5, r, c);
  return l;
};

export const pictures = [
  ['giant pretzel', () => {
    const s = scene(S, S, 'W');
    s.where((x, y) => (((x + y) % 12) + 12) % 12 < 6 !== (((x - y) % 12) + 12) % 12 < 6, 'C');
    const path = [[13, 33.5], [17, 28.5], [21.5, 23], [26, 16.5], [31, 10.5], [37.5, 13.5], [39, 21], [35, 30.5], [28, 37], [21.5, 38.5], [15, 37], [8, 30.5], [4, 21], [5.5, 13.5], [12, 10.5], [17, 16.5], [21.5, 23], [26, 28.5], [30, 33.5]];
    const rope = (l, pts, t = 5.4) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let k = 0; k <= 12; k++) {
          const u = k / 12, f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
          l.dab(f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), 'O', t);
        }
      }
      return l;
    };
    const rub = (l, [x0, y0], r) => l.where((x, y) => Math.hypot(x - x0, y - y0) <= r, '.');
    const p = rope(part(), path).outline();
    p.draw(rub(rope(part(), path.slice(14)).outline(), path[14], 4.6));
    p.draw(rub(rope(part(), path.slice(0, 5)).outline(), path[4], 4.6));
    p.edge('O', 'N', 'br', { against: 'K', depth: 2 }).edge('O', 'A', 't', { against: 'K' });
    for (const [x, y] of [[8, 14], [5, 22], [10, 31], [18, 37], [26, 37], [33, 31], [38, 22], [35, 13], [29, 13], [14, 13], [19, 19], [24, 26], [16, 30], [24, 19], [28, 31]]) p.px('W', [x, y], [x + 1, y]);
    // two little birds have come for the salt
    const tit = part().rows(7, 2, ['..BBB.', '.BWKWO', 'GGYYY.', 'BGGYY.', '.BGYY.']).outline();
    const robin = part().rows(30, 2, ['..NNN.', 'YNKNN.', '.RRNNN', '.RRRNN', '..WWN.']).outline();
    return s.draw(p).draw(tit).draw(robin);
  }],

  ['hot dog', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3 });
    const c = [21.5, 21], d = [0.883, -0.469], n = [0.469, 0.883];
    const at = (t, o) => [c[0] + d[0] * t + n[0] * o, c[1] + d[1] * t + n[1] * o];
    const cap = (l, t0, t1, o, r, col) => capsule(l, ...at(t0, o), ...at(t1, o), r, col);
    const along = (l, t0, t1, o, col, w = 1) => { const pts = []; for (let t = t0; t <= t1; t += 0.25) pts.push(at(t, typeof o === 'function' ? o(t) : o)); return l.stroke(pts, col, w); };
    const tray = part().poly([at(-18, 0), at(18, 0), at(15, 16), at(-15, 16)], 'W').outline();
    tray.where((x, y) => tray.get(x, y) === 'W' && ((((x - c[0]) * d[0] + (y - c[1]) * d[1]) % 6) + 6) % 6 < 2.5, 'R');
    const back = cap(part(), -13.5, 13.5, -4.8, 6.2, 'O').outline();
    back.shade('O', 'N', { depth: 2 });
    along(back, -11, 3, -8.8, 'A', 2);
    const dog = cap(part(), -16.5, 16.5, 0, 4.6, 'R').outline();
    dog.shade('R', 'U', { depth: 2 });
    along(dog, -17, -13, -2.6, 'M', 2);
    along(dog, 13.5, 17, -2.8, 'M');
    along(dog, -12, 12, (t) => -1.3 + 2.1 * (4 * Math.abs((((t / 6) % 1) + 1) % 1 - 0.5) - 1), 'Y', 2);
    for (const t of [-10.5, -4.5, 1.5, 7.5]) dog.px('G', at(t, 0.6).map(Math.round));
    for (const t of [-7.5, -1.5, 4.5, 10.5]) dog.px('G', at(t, -3.2).map(Math.round));
    const front = cap(part(), -13.5, 13.5, 7.8, 5.6, 'O').outline();
    front.shade('O', 'N', { depth: 2 });
    along(front, -11, 5, 4.2, 'A', 2);
    return s.draw(tray).draw(back).draw(dog).draw(front);
  }],

  ['watermelon', () => {
    const s = scene(S, S, 'P').dots('V', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.checker(35, 43, 3, 'W', 'C');
    const cx = 21.5, cy = 19.5, rx = 19, ry = 14.5;
    const m = part().ell(cx, cy, rx, ry, 'G');
    m.where((x, y) => {
      if (m.get(x, y) !== 'G') return false;
      const hw = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      return [-0.82, -0.5, -0.17, 0.17, 0.5, 0.82].some((u) => Math.abs(x - (cx + u * hw) - (y % 4 < 2 ? 0 : 1)) <= 1);
    }, 'D');
    m.edge('G', 'D', 'br', { against: '.', depth: 2 });
    // the cut: a wedge taken out of the top
    m.poly([[27, 20], [25, 4], [40, 11]], 'R').edge('R', 'W', 'lb');
    m.where((x, y) => m.get(x, y) !== null && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1, '.');
    m.line(27, 19, 33, 7, 'U').px('K', [28, 10], [29, 14], [34, 11], [35, 14], [31, 17]);
    m.outline();
    m.arc(cx, cy, 15.5, 11, 204, 226, 'Y', 2).px('W', [10, 10], [11, 9], [10, 11]);
    // the slice, propped up in front
    const wedge = (dy, c) => rell(part().poly(turn([[2, 37 + dy], [24, 37 + dy], [13, 19 + dy]], 13, 30, 8), c), 13, 37 + dy, 11, 3, 8, c);
    const sl = wedge(0, 'G'), w1 = wedge(-2, 'W'), w2 = wedge(-3, 'R');
    sl.where((x, y) => sl.get(x, y) && w1.get(x, y), 'W').where((x, y) => sl.get(x, y) && w2.get(x, y), 'R');
    sl.shade('R', 'U', { against: '.' }).outline();
    sl.px('K', [14, 24], [12, 28], [16, 28], [10, 32], [14, 32], [18, 32], [12, 35], [17, 35]).px('M', [13, 22], [12, 24], [12, 25], [11, 27], [10, 29]);
    s.draw(m).draw(sl);
    // ants on the picnic cloth, making off with a crumb
    for (const x of [27, 36]) s.rows(x, 40, ['KK.K.KK', '.K.K.K.']);
    return s.px('R', [26, 38], [27, 38], [26, 39], [27, 39]);
  }],

  ['wobbling jelly', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(34, 43, 'W').band(34, 34, 'S');
    for (let x = 3; x < S; x += 7) s.rect(x, 35, x + 1, 43, 'M');
    s.twinkle(4, 6, 'Y').twinkle(38, 26, 'Y').twinkle(13, 3, 'Y').px('Y', [34, 3], [2, 27]);
    const plate = part().ell(21.5, 37.5, 20.5, 4, 'W').outline();
    plate.shade('W', 'S').arc(21.5, 37, 16, 2.4, 10, 170, 'S');
    let j = part();
    j.draw(bit((l) => { l.poly([[8, 22], [35, 22], [38, 34], [5, 34]], 'R'); for (let k = 0; k < 7; k++) l.circ(7.4 + k * 4.7, 34, 2.7, 'R'); l.shade('R', 'U', { depth: 2 }); }));
    j.ell(21.5, 21.5, 13.5, 3.2, 'M');
    j.draw(bit((l) => l.poly([[13, 12], [30, 12], [32, 22], [11, 22]], 'R').ell(21.5, 12, 8.5, 3, 'R').ell(21.5, 22, 10.5, 2.4, 'R').shade('R', 'U')));
    j.ell(21.5, 11.6, 7, 2, 'M');
    for (let k = -3; k <= 2; k++) j.line(21.5 + (k + 0.5) * 4.2, 25, 21.5 + (k + 0.5) * 4.7, 36, 'U');
    for (let k = -2; k <= 1; k++) j.line(21.5 + (k + 0.5) * 4.2, 14, 21.5 + (k + 0.5) * 5, 23, 'U');
    j.line(8, 25, 7, 31, 'W').px('W', [9, 23], [14, 14], [14, 15], [13, 17], [13, 18], [17, 11], [18, 11]);
    j = lean(j, (y) => (34 - y) * 0.1).outline();
    j.face(22, 29, { gap: 8, eyes: 'big', mouth: 'smile', blush: 'M' });
    const cream = part().circ(24, 8, 2.7, 'W').circ(21.5, 9.4, 1.8, 'W').circ(26.5, 9.4, 1.8, 'W').outline();
    cream.shade('W', 'S');
    const cherry = part().circ(24, 4, 2.1, 'R').outline();
    cherry.px('M', [23, 3]).px('U', [25, 5]).px('K', [25, 1], [26, 0]).px('G', [27, 0], [28, 0], [28, 1], [29, 1], [27, 1]);
    s.arc(8, 15, 3, 6, 130, 235, 'W').arc(4, 16, 3, 5, 135, 230, 'W').arc(38, 15, 3, 6, -55, 50, 'W').arc(42, 16, 3, 5, -50, 45, 'W');
    return s.draw(plate).draw(j).draw(cream).draw(cherry);
  }],

  ['stack of pancakes', () => {
    const s = scene(S, S, 'M').dots('W', 8, 8, { x0: 3, y0: 3, y1: 32 });
    s.band(36, 43, 'P').band(36, 36, 'V');
    const plate = part().ell(21.5, 38.5, 20.5, 4, 'W').outline();
    plate.shade('W', 'S').arc(21.5, 38, 16, 2.4, 10, 170, 'S');
    const st = part(), off = [0, 1, 2, 1, 0, -1, -1];
    for (let i = 0; i < 7; i++) {
      const y1 = 36 - i * 4, x0 = 7 + off[i];
      st.draw(bit((l) => l.rrect(x0, y1 - 3, x0 + 29, y1, 2, 'A').shade('A', 'O')));
    }
    const cx = 20.5;
    st.ell(cx, 9, 15, 4.2, 'A').ell(cx, 8.8, 13.6, 3.2, 'O');
    st.outline();
    // syrup pooling on top and running down the sides
    st.ell(cx - 0.5, 8.8, 11.5, 2.6, 'N');
    for (const [x, w, y] of [[9, 2, 24], [14, 3, 18], [20, 2, 15], [25, 3, 30], [31, 2, 20]]) {
      st.rect(x, 10, x + w - 1, y, 'N').circ(x + (w - 1) / 2, y, w / 2 + 0.6, 'N').px('O', [x, y - 1], [x, y - 2], [x, y - 4]).px('K', [x + w - 1, y + 1]);
    }
    st.px('O', [12, 8], [13, 8], [14, 7], [15, 7]).px('W', [11, 8], [14, 16], [25, 27]);
    const butter = part().rrect(17, 4, 24, 7, 1, 'Y').outline();
    butter.shade('Y', 'O').px('W', [18, 4], [19, 4], [18, 5]);
    const fruit = part().circ(28.5, 7, 1.6, 'B').circ(31.5, 9, 1.6, 'B').circ(4.5, 37, 1.6, 'B').circ(38, 38, 1.6, 'B').circ(35, 39.5, 1.6, 'B').outline();
    fruit.px('V', [29, 8], [32, 10], [5, 38], [39, 39], [36, 40]).px('C', [28, 6], [31, 8], [4, 36], [37, 37], [34, 39]);
    return s.draw(plate).draw(st).draw(butter).draw(fruit);
  }],

  ['cheese wheel', () => {
    const s = scene(S, S, 'V');
    for (let y = 3; y < 22; y += 6) { s.rect(0, y, S - 1, y, 'B'); for (let x = 4 + (((y - 3) / 6) % 2) * 6; x < S; x += 12) s.rect(x, Math.max(0, y - 5), x, y - 1, 'B'); }
    s.band(22, 43, 'N').band(22, 22, 'A');
    for (const y of [33, 40]) s.rect(0, y, S - 1, y, 'K');
    const cx = 20.5, cy = 12.5, rx = 18, ry = 7, h = 11;
    const pt = (a, dy = 0) => [cx + rx * Math.cos((a * Math.PI) / 180), cy + ry * Math.sin((a * Math.PI) / 180) + dy];
    const w = part().ell(cx, cy + h, rx, ry, 'O').rect(3, cy, 38, cy + h, 'O').ell(cx, cy, rx, ry, 'Y');
    w.shade('O', 'N', { depth: 2 });
    for (const [x, y, a, b] of [[9.5, 11.5, 2.6, 1.3], [17, 8.5, 2, 1], [28, 9.5, 2.8, 1.4], [33.5, 13, 1.6, 0.9], [13.5, 16, 1.8, 0.9]]) w.ell(x, y, a, b, 'O');
    // the cut: two inside walls and the table showing through
    const a1 = 38, a2 = 112;
    w.poly([[cx, cy], pt(a1), pt(a1, h), pt(a2, h), pt(a2)], '.');
    w.poly([[cx, cy], pt(a1), pt(a1, h), [cx, cy + h]], 'A').poly([[cx, cy], pt(a2), pt(a2, h), [cx, cy + h]], 'O');
    w.poly([[cx, cy + h + 1], pt(a1, h + 1), pt(a2, h + 1)], 'U');
    w.outline();
    w.line(cx, cy, cx, cy + h, 'N').line(pt(a2)[0], pt(a2)[1] + 1, pt(a2)[0], pt(a2)[1] + h, 'N');
    w.circ(27, 19.5, 1.7, 'O').circ(31, 23.5, 1.2, 'O').circ(24.5, 25, 1, 'O').px('N', [17, 19], [18, 20], [16, 25], [17, 25], [18, 16]);
    w.arc(cx, cy, 15, 4.6, 190, 250, 'W').rect(5, 17, 5, 25, 'Y').rect(6, 19, 6, 22, 'Y');
    // the wedge that came out
    const T = [24, 36], B1 = [36, 29], B2 = [42, 35], t = 6;
    const wd = part().poly([T, B1, B2], 'Y').poly([T, B2, [B2[0], B2[1] + t], [T[0], T[1] + t]], 'A').outline();
    wd.line(B1[0], B1[1], B2[0], B2[1], 'O').line(B1[0] - 1, B1[1] + 1, B2[0] - 1, B2[1] + 1, 'O').shade('A', 'O');
    wd.circ(35, 39, 1.6, 'O').circ(29.5, 39.5, 1.1, 'O').px('O', [39, 38], [31, 33], [32, 33]).px('W', [27, 34], [28, 33], [29, 33]);
    // a visitor
    const mouse = part().ell(8, 38.5, 5, 3.3, 'S').ell(13.5, 38.6, 3.2, 2.3, 'S').circ(11.2, 34.6, 2.3, 'S').outline();
    mouse.shade('S', 'V', { against: 'K' }).circ(11.2, 34.6, 1.2, 'M').px('M', [16, 39]).px('K', [14, 38]).px('W', [5, 36], [6, 36], [7, 36]);
    const tail = part().curve([3, 40], [0, 39], [1, 34], 'M');
    return s.draw(w).draw(wd).draw(tail).draw(mouse).px('Y', [19, 40], [20, 41], [22, 40]);
  }],

  ['prize pumpkin', () => {
    const s = scene(S, S, 'C');
    s.cloud(8, 8, 12, 'W').cloud(36, 12, 10, 'W');
    s.band(33, 43, 'G').band(33, 33, 'D');
    // a picket fence, a long way down
    for (let x = 0; x < S; x += 5) s.rect(x, 22, x + 2, 33, 'W').px('W', [x + 1, 21]).rect(x + 2, 23, x + 2, 33, 'S');
    s.rect(0, 25, S - 1, 25, 'S').rect(0, 30, S - 1, 30, 'S');
    s.px('D', [2, 37], [3, 36], [40, 38], [41, 37], [6, 41], [37, 41]).ell(21.5, 38.5, 19, 2, 'D');
    const lobe = (x, y, a, b, sides, depth = 1) => bit((l) => l.ell(x, y, a, b, 'O').edge('O', 'R', sides, { depth }));
    const pk = part();
    pk.draw(lobe(7.5, 25, 6, 11, 'b')).draw(lobe(35.5, 25, 6, 11, 'rb', 2));
    pk.draw(lobe(13.5, 24.5, 7, 12.5, 'lb')).draw(lobe(29.5, 24.5, 7, 12.5, 'rb'));
    pk.draw(lobe(21.5, 24, 7, 13.5, 'lrb'));
    pk.outline();
    pk.arc(21.5, 24, 5, 11, 200, 250, 'Y').arc(13.5, 24.5, 5, 10, 190, 240, 'Y').arc(7.5, 25, 4, 9, 180, 235, 'Y', 2).px('W', [5, 19], [5, 20], [6, 18]);
    const stem = part().poly([[19, 12], [24, 12], [24, 8], [27, 6], [26, 3], [22, 4], [20, 7]], 'G').outline();
    stem.shade('G', 'D').px('Y', [21, 7], [21, 8], [22, 5]);
    const leaf = part().ell(12, 9, 4.5, 2.6, 'G').poly([[15, 9], [19, 11], [15, 11]], 'G').outline();
    leaf.shade('G', 'D').line(9, 9, 15, 10, 'D');
    s.curve([25, 9], [28, 4], [31, 8], 'D').curve([31, 8], [32, 11], [29, 10], 'D');
    // first prize
    const ros = part();
    ros.poly([[26, 30], [30, 30], [29, 41], [27, 39], [25, 41]], 'P').poly([[31, 30], [35, 30], [36, 41], [34, 39], [32, 41]], 'P');
    for (let k = 0; k < 8; k++) ros.circ(30.5 + Math.cos((k * Math.PI) / 4) * 4.2, 27.5 + Math.sin((k * Math.PI) / 4) * 4.2, 1.9, 'P');
    ros.circ(30.5, 27.5, 4.2, 'P').outline();
    ros.shade('P', 'V').circ(30.5, 27.5, 2.9, 'W').star(30.5, 27.7, 2.6, 'Y');
    const bird = part().rows(34, 8, ['..NNN.', 'YNKNN.', '.RRNNN', '.RRRNN', '..WWN.']).outline();
    return s.draw(pk).draw(leaf).draw(stem).draw(ros).draw(bird);
  }],

  ['roast turkey', () => {
    const s = scene(S, S, 'U').dots('R', 8, 8, { x0: 3, y0: 3, y1: 30 });
    s.band(37, 43, 'N');
    const plate = part().ell(21.5, 35, 21, 6, 'S').outline();
    plate.shade('S', 'V', { depth: 2 }).arc(21.5, 35, 19, 4.6, 185, 300, 'W');
    // the far leg
    const far = part();
    capsule(far, 25, 16, 29, 7, 2.2, 'O');
    far.circ(29.5, 5.5, 2.6, 'W').circ(27.5, 3.5, 1.5, 'W').circ(31, 3, 1.5, 'W').outline();
    far.shade('O', 'N').px('S', [31, 6], [30, 7]);
    const body = part().ell(18.5, 21.5, 15, 11, 'O').outline();
    body.shade('O', 'N', { depth: 2 }).arc(18.5, 21.5, 12, 8, 195, 262, 'Y', 2).px('W', [8, 16], [9, 15], [8, 17]);
    body.px('N', [20, 14], [24, 17], [13, 26], [9, 23], [17, 29], [22, 28]);
    body.arc(15, 25, 6, 4, 180, 330, 'N').px('N', [20, 26], [19, 27], [18, 27]);
    // the near leg, with a paper frill
    const leg = part();
    rell(leg, 29.5, 23.5, 8.5, 6, -35, 'O');
    capsule(leg, 33, 19, 39, 10, 2.3, 'O');
    leg.circ(39.5, 8, 2.8, 'W').circ(37.5, 5.5, 1.6, 'W').circ(41, 5, 1.6, 'W').circ(39.5, 4, 1.5, 'W').outline();
    leg.shade('O', 'N', { depth: 2 }).arc(29.5, 23.5, 6, 4, 190, 260, 'Y').px('S', [41, 9], [40, 10], [41, 8]);
    // trimmings
    const trim = part();
    for (const x of [3, 7, 11, 31, 35, 39]) trim.circ(x, 33.5, 2.3, 'G');
    trim.circ(15, 35, 2, 'R').circ(27, 35.5, 2, 'R').circ(21, 36, 2, 'R').outline();
    trim.shade('G', 'D').shade('R', 'U').px('W', [14, 34], [26, 34], [20, 35]).px('Y', [3, 32], [7, 32], [35, 32], [39, 32]);
    s.rows(11, 2, ['.W.', 'W..', '.W.', '..W', '.W.']).rows(17, 1, ['.W.', 'W..', '.W.', '..W', '.W.']).rows(5, 5, ['.W.', 'W..', '.W.']);
    return s.draw(plate).draw(far).draw(body).draw(leg).draw(trim);
  }],

  ['towering burger', () => {
    const s = scene(S, S, 'C');
    s.cloud(4, 17, 15, 'W').cloud(40, 27, 14, 'W').cloud(38, 9, 9, 'W');
    s.band(39, 43, 'G').band(39, 39, 'D').ell(21.5, 42.5, 17, 1.6, 'D');
    // a little house and a tree, far below
    s.rows(37, 34, ['..RR..', '.RRRR.', 'RRRRRR', '.WWWW.', '.WKWW.', '.WKWW.']);
    s.rows(1, 33, ['.DD.', 'DDDD', 'DDDD', 'DDDD', '.DD.', '.NN.', '.NN.']);
    s.rows(7, 6, ['K.K', '.K.']).rows(2, 9, ['K.K', '.K.']);
    const b = part();
    b.draw(bit((l) => l.rrect(9, 36, 34, 39, 2, 'O').shade('O', 'N')));
    b.draw(bit((l) => l.rrect(8, 32, 35, 35, 2, 'N').shade('N', 'U')));
    b.draw(bit((l) => l.rect(7, 31, 36, 31, 'Y').poly([[10, 31], [16, 31], [13, 34]], 'Y').poly([[26, 31], [34, 31], [30, 35]], 'Y').shade('Y', 'O')));
    b.draw(bit((l) => frill(l, 6, 37, 29, 'G').shade('G', 'D')));
    b.draw(bit((l) => l.rrect(9, 25, 34, 27, 1, 'O').shade('O', 'N')));
    b.draw(bit((l) => l.rrect(8, 21, 35, 24, 2, 'N').shade('N', 'U')));
    b.draw(bit((l) => l.rect(7, 20, 36, 20, 'Y').poly([[8, 20], [14, 20], [11, 23]], 'Y').poly([[22, 20], [30, 20], [26, 24]], 'Y').shade('Y', 'O')));
    b.draw(bit((l) => l.rrect(8, 17, 35, 19, 1, 'R').shade('R', 'U')));
    b.draw(bit((l) => frill(l, 6, 37, 15, 'G').shade('G', 'D')));
    b.draw(bit((l) => l.where((x, y) => y <= 13 && ((x - 21.5) / 13.5) ** 2 + ((y - 14) / 10.5) ** 2 <= 1, 'O').shade('O', 'N', { depth: 2 })));
    b.outline();
    b.arc(21.5, 14, 10.5, 7.5, 198, 262, 'A', 2).px('W', [12, 8], [13, 7]);
    b.px('W', [20, 6], [21, 6], [26, 7], [27, 7], [17, 9], [18, 9], [23, 10], [24, 10], [29, 10], [30, 10], [14, 12], [15, 12], [20, 12], [21, 12], [27, 12]);
    b.px('M', [10, 18], [11, 18], [19, 18], [20, 18], [27, 18], [28, 18]).px('A', [11, 21], [17, 22], [31, 21], [12, 32], [20, 33], [24, 32]);
    b.px('A', [11, 36], [12, 36], [13, 36], [11, 25], [12, 25]).px('Y', [8, 14], [16, 14], [24, 14], [32, 14], [12, 28], [20, 28], [28, 28]);
    b.shift(0, 2);
    const flag = part().rect(21, 1, 21, 6, 'W').poly([[22, 1], [28, 3], [22, 5]], 'R').outline();
    flag.px('U', [22, 5], [23, 4], [24, 4]);
    return s.draw(flag).draw(b);
  }],

  ['whole pizza', () => {
    const s = scene(S, S, 'W').checker(0, 43, 4, 'R', 'W');
    s.circ(21.5, 21.5, 21.3, 'K').circ(21.5, 21.5, 20.4, 'N').arc(21.5, 21.5, 19.4, 19.4, 180, 270, 'A').arc(21.5, 21.5, 19.6, 19.6, 0, 90, 'U');
    const cx = 20, cy = 20, ang = (x, y) => ((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 360) % 360;
    const pz = part().circ(cx, cy, 16.6, 'O');
    pz.shade('O', 'N', { depth: 2 }).arc(cx, cy, 15.6, 15.6, 185, 265, 'A', 2).circ(cx, cy, 13.6, 'R').circ(cx, cy, 12.6, 'Y');
    for (let k = 0; k < 14; k++) pz.circ(cx + Math.cos(k * 0.449 * 2 * Math.PI / 6.283 * 6.283) * 12.6, cy + Math.sin(k * 0.449) * 12.6, 1.3, 'Y');
    for (let a = 10; a < 360; a += 45) pz.line(cx, cy, cx + Math.cos((a * Math.PI) / 180) * 13, cy + Math.sin((a * Math.PI) / 180) * 13, 'O');
    // toppings
    for (const [x, y] of [[13, 12], [24, 10], [28, 19], [12, 23], [19, 28], [27, 28], [20, 18]]) pz.circ(x, y, 2.3, 'R').px('U', [x + 1, y + 2], [x + 2, y + 1], [x, y + 2]).px('M', [x - 1, y - 1]);
    for (const [x, y] of [[18, 9], [9, 17], [15, 18], [24, 24], [29, 13], [14, 29], [23, 15]]) pz.px('K', [x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    for (const [x, y, r] of [[17, 14, 30], [26, 21, -30], [10, 20, 60], [18, 23, -20], [23, 30, 20]]) { rell(pz, x, y, 2.2, 1.2, r, 'G'); pz.px('D', [x, y]); }
    // one slice is on its way out
    const sl = part();
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = ang(x, y), v = pz.get(x, y); if (v && a > 10 && a < 55 && Math.hypot(x - cx, y - cy) > 1.5) { sl.set(x + 4, y + 2, v); pz.set(x, y, null); } }
    pz.outline();
    sl.outline();
    s.draw(pz).draw(sl);
    return s.px('Y', [24, 22], [25, 23], [23, 20], [30, 23], [31, 23], [22, 23], [23, 24]);
  }],

  ['spaghetti and meatballs', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 3, y1: 34 });
    s.checker(36, 43, 4, 'R', 'W').band(36, 36, 'K');
    const cx = 21.5;
    const bowl = part().where((x, y) => y >= 25 && ((x - cx) / 19.5) ** 2 + ((y - 25) / 14) ** 2 <= 1, 'W').ell(cx, 25, 19.5, 3, 'W').rect(15, 38, 28, 40, 'W').outline();
    bowl.shade('W', 'S', { depth: 2 }).where((x, y) => bowl.get(x, y) === 'W' && y >= 30 && y <= 31, 'B');
    const mound = part().ell(cx, 20, 17, 9, 'Y').ell(cx, 24.5, 18, 2.6, 'Y').outline();
    mound.shade('Y', 'O');
    for (const [x, y, a, b, a0, a1] of [[10, 24, 5, 4, 185, 360], [18, 25, 6, 3.5, 180, 360], [27, 25, 6, 3.5, 180, 360], [34, 24, 4, 4, 180, 345], [13, 20.5, 5, 2.5, 200, 350], [30, 20.5, 5, 2.5, 190, 340], [21.5, 21.5, 5, 2, 180, 360], [8, 21, 3, 3, 200, 330], [35, 20, 3, 3, 210, 340]]) mound.arc(x, y, a, b, a0, a1, 'O');
    mound.px('W', [7, 22], [8, 21], [14, 23], [15, 22], [23, 23], [24, 22], [31, 23]);
    const hang = part().curve([12, 26], [9, 29], [12, 32], 'Y', 1.6).outline();
    const sauce = part().ell(cx, 14.5, 10.5, 4.5, 'R').circ(12.5, 17, 2, 'R').circ(30, 17.5, 2.2, 'R').circ(20.5, 18.5, 2, 'R').circ(25.5, 18, 1.6, 'R').outline('U');
    sauce.px('M', [13, 14], [14, 13], [29, 15]).px('W', [16, 17], [27, 17], [22, 16], [31, 14], [12, 15]);
    const balls = part().circ(15.5, 12, 3.6, 'N').circ(27.5, 11.5, 3.6, 'N').circ(21.5, 8, 3.9, 'N').outline();
    balls.shade('N', 'U').px('A', [14, 10], [13, 11], [26, 9], [25, 10], [19, 6], [20, 5], [19, 7]).px('R', [22, 11], [23, 11], [21, 12]);
    const basil = part();
    rell(basil, 12, 7.5, 3, 1.8, 30, 'G');
    rell(basil, 9.5, 10.5, 2.4, 1.5, -40, 'G');
    basil.outline().px('D', [11, 7], [12, 8], [13, 8], [9, 11], [10, 10]);
    const fork = part().line(31, 15, 41, 2, 'S', 2).outline();
    fork.px('W', [39, 3], [38, 4], [37, 6]);
    return s.draw(bowl).draw(mound).draw(hang).draw(sauce).draw(fork).draw(balls).draw(basil);
  }],

  ['three-tier cake', () => {
    const s = scene(S, S, 'P');
    s.twinkle(4, 5, 'W').twinkle(39, 8, 'W').twinkle(6, 22, 'W').twinkle(38, 22, 'W').px('Y', [10, 12], [34, 15], [2, 14], [41, 30], [3, 32]).px('C', [8, 9], [36, 3], [40, 17], [2, 27], [12, 3]);
    const stand = part().ell(21.5, 38.5, 20.5, 2, 'S').rect(19, 40, 24, 41, 'S').ell(21.5, 42.2, 8, 1.2, 'S').outline();
    stand.px('W', [3, 38], [4, 38], [5, 38], [6, 37], [7, 37], [19, 40], [15, 42], [16, 42]).px('V', [24, 40], [24, 41], [27, 42], [28, 42], [36, 39], [37, 39], [38, 38]);
    // one tier: sponge, a puddle of icing on top that runs down the side, piping round the foot
    const tier = (x0, y0, x1, y1, c, lo, ice, drips) => {
      const l = part().rrect(x0, y0, x1, y1, 2, c).shade(c, lo, { depth: c === 'M' ? 1 : 2 });
      l.rect(x0, y0, x1, y0 + 1, ice);
      drips.forEach((n, i) => { const x = x0 + 1 + i * 3; l.rect(x, y0, x + 1, y0 + 1 + n, ice); });
      for (let x = x0 + 1; x <= x1 - 1; x += 3) l.px(ice, [x, y1], [x + 1, y1], [x, y1 - 1]);
      return l.outline();
    };
    const t1 = tier(5, 28, 38, 37, 'N', 'U', 'M', [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2]);
    t1.px('W', [6, 28], [7, 28], [8, 28]).px('U', [37, 28], [38, 28], [38, 29], [37, 29]);
    const t2 = tier(10, 18, 33, 27, 'M', 'R', 'W', [1, 3, 1, 2, 1, 4, 2, 1]);
    t2.px('S', [31, 18], [32, 18], [32, 19], [31, 19], [32, 27], [31, 27]).px('R', [13, 24], [19, 23], [25, 24], [30, 23], [16, 25], [22, 25]);
    const t3 = tier(15, 9, 28, 17, 'Y', 'O', 'W', [2, 1, 3, 1, 2]);
    t3.px('S', [27, 9], [28, 10], [27, 10], [27, 17], [26, 17]);
    // cherries on the ledges
    const ch = part().circ(7.5, 25.5, 1.9, 'R').circ(35.5, 25.5, 1.9, 'R').circ(12.5, 15.5, 1.9, 'R').circ(30.5, 15.5, 1.9, 'R').outline();
    ch.px('W', [7, 24], [35, 24], [12, 14], [30, 14]).px('U', [9, 26], [37, 26], [14, 16], [32, 16]);
    // a great big strawberry on top
    const berry = part().poly([[17, 3], [26, 3], [21.5, 9]], 'R').rect(18, 2, 25, 4, 'R').outline();
    berry.rows(18, 0, ['.G.GG.G.', 'GGGGGGGG', '.G.GG.G.']).px('K', [17, 1], [26, 1]).px('Y', [19, 4], [22, 4], [24, 5], [20, 6], [22, 7]).px('U', [25, 4], [24, 6], [23, 7], [22, 8]).px('M', [18, 3]);
    return s.draw(stand).draw(t1).draw(t2).draw(t3).draw(ch).draw(berry);
  }],

  ['ice cream sundae', () => {
    const s = scene(S, S, 'D').dots('G', 8, 8, { x0: 3, y0: 3, y1: 36 });
    s.band(40, 43, 'G').band(40, 40, 'K');
    const wafer = part().poly([[29, 3], [39, 6], [30, 18]], 'A').outline();
    wafer.line(31, 5, 36, 9, 'O').line(34, 5, 31, 12, 'O').line(30, 8, 34, 12, 'O').line(37, 6, 32, 15, 'O');
    const roll = part();
    capsule(roll, 12, 14, 6, 3, 1.6, 'A');
    roll.outline().px('N', [6, 3], [7, 5], [8, 7], [9, 9], [10, 11], [11, 13]).px('O', [7, 3], [8, 5], [9, 7], [10, 9], [11, 11]);
    const scoop = (x, y, r, c, lo) => { const l = part().circ(x, y, r, c); for (let k = -2; k <= 2; k++) l.circ(x + k * (r / 2.4), y + r * 0.72, r / 3.2, c); return l.outline().shade(c, lo, { depth: 2 }); };
    const s1 = scoop(14, 17.5, 6.5, 'M', 'R').px('W', [10, 14], [11, 13], [10, 15]).px('Y', [9, 18], [12, 20]).px('C', [11, 17], [9, 21]);
    const s2 = scoop(29, 17.5, 6.5, 'N', 'U').px('A', [26, 13], [27, 12], [25, 14]);
    const s3 = scoop(21.5, 11, 6.5, 'W', 'S');
    s3.where((x, y) => s3.get(x, y) === 'W' && y <= 8 + Math.sin(x * 1.3) * 1.6, 'N').px('N', [18, 10], [18, 11], [24, 10], [24, 11], [24, 12], [21, 10]);
    s3.px('Y', [17, 13], [22, 14], [26, 12], [20, 16], [16, 11]).px('C', [19, 14], [24, 15]).px('R', [20, 12], [25, 14]);
    const cherry = part().circ(21.5, 3, 2.3, 'R').outline();
    cherry.px('M', [20, 2]).px('U', [23, 4], [22, 5]).px('K', [22, 0], [23, 0]);
    // the glass
    const hw = (y) => 3 + 9.5 * Math.sqrt(Math.max(0, 1 - ((y - 22) / 15) ** 2));
    const g = part().where((x, y) => y >= 22 && y <= 36 && Math.abs(x - 21.5) <= hw(y), 'M');
    g.where((x, y) => g.get(x, y) && y >= 27 + Math.sin(x * 0.9) * 1.2, 'W').where((x, y) => g.get(x, y) && y >= 31 + Math.cos(x * 0.8) * 1.2, 'N');
    g.rect(20, 37, 23, 39, 'C').ell(21.5, 41, 8, 1.6, 'C').outline();
    g.edge('M', 'C', 'lr', { against: 'K' }).edge('W', 'C', 'lr', { against: 'K' }).edge('N', 'C', 'lr', { against: 'K' }).rect(10, 22, 33, 22, 'C');
    g.px('W', [12, 24], [12, 25], [13, 27], [13, 28], [14, 30], [20, 37], [15, 41], [16, 41], [11, 22], [12, 22], [13, 22]).px('B', [23, 38], [23, 39], [27, 41], [28, 41], [26, 42]);
    g.px('R', [17, 29], [18, 30], [24, 29], [25, 28], [21, 30]);
    return s.draw(wafer).draw(roll).draw(s1).draw(s2).draw(s3).draw(cherry).draw(g);
  }],

  ['club sandwich tower', () => {
    const s = scene(S, S, 'B');
    for (let i = 5; i < S; i += 9) s.rect(i, 0, i, 37, 'C').rect(0, i, S - 1, i, 'C');
    s.band(37, 43, 'S').band(37, 37, 'W');
    const plate = part().ell(21.5, 40.5, 18, 2.4, 'W').outline();
    plate.shade('W', 'S');
    let t = part();
    const toast = (y) => bit((l) => l.rrect(10, y, 33, y + 3, 1, 'A').rect(11, y, 32, y, 'O').rect(11, y + 3, 32, y + 3, 'O').rect(10, y + 1, 10, y + 2, 'O').rect(33, y + 1, 33, y + 2, 'N').px('N', [32, y + 3], [31, y + 3], [32, y]).px('W', [13, y + 1], [14, y + 1], [15, y + 1], [13, y + 2]));
    t.draw(toast(37));
    t.draw(bit((l) => frill(l, 8, 35, 35, 'G').shade('G', 'D')));
    t.draw(bit((l) => { for (let x = 9; x <= 34; x++) { const y = 32 + (x % 8 < 4 ? 0 : 1); l.px(x % 4 === 1 ? 'M' : 'R', [x, y]).px(x % 4 === 1 ? 'M' : 'U', [x, y + 1]); } }));
    t.draw(toast(28));
    t.draw(bit((l) => l.rect(9, 27, 34, 27, 'Y').poly([[9, 27], [15, 27], [10, 31]], 'Y').poly([[27, 27], [34, 27], [33, 31]], 'Y').shade('Y', 'O')));
    t.draw(bit((l) => l.rect(9, 24, 34, 26, 'M').shade('M', 'R')));
    t.draw(bit((l) => frill(l, 8, 35, 23, 'G').shade('G', 'D')));
    t.draw(toast(18));
    t.draw(bit((l) => l.rrect(9, 16, 34, 17, 1, 'W').ell(15, 16.5, 2.4, 1, 'Y').ell(27, 16.5, 2.4, 1, 'Y').px('S', [33, 17], [34, 17], [34, 16])));
    t.draw(bit((l) => l.rect(9, 13, 34, 15, 'R').shade('R', 'U').px('M', [10, 15], [11, 15], [20, 15], [21, 15], [29, 15])));
    t.draw(bit((l) => frill(l, 8, 35, 12, 'G').shade('G', 'D')));
    t.draw(toast(7));
    t = lean(t, (y) => (40 - y) * 0.07).outline();
    const pick = part().rect(24, 0, 24, 7, 'N').circ(24, 3, 2.3, 'G').outline();
    pick.px('R', [25, 2], [25, 3]).px('Y', [23, 1]).px('D', [23, 4], [24, 5], [25, 4]);
    return s.draw(plate).draw(pick).draw(t);
  }],

  ['doughnut tower', () => {
    const s = scene(S, S, 'V');
    s.px('M', [3, 4], [39, 12], [5, 26], [40, 30]).px('Y', [37, 4], [2, 16], [41, 21], [4, 35]).px('C', [8, 10], [36, 18], [2, 31], [40, 36], [3, 11]).twinkle(38, 26, 'W').twinkle(5, 20, 'W').twinkle(34, 8, 'W');
    s.band(40, 43, 'P').band(40, 40, 'K');
    const plate = part().ell(21.5, 40.5, 19, 2.2, 'W').outline();
    plate.shade('W', 'S');
    const ring = (x0, y0, c, lo, ph) => {
      const l = part().rrect(x0, y0, x0 + 25, y0 + 6, 3, 'A').shade('A', 'O', { depth: 1 });
      l.where((x, y) => l.get(x, y) && y <= y0 + 3.2 + Math.sin(x * 1.1 + ph) * 1.1, c);
      l.where((x, y) => l.get(x, y) === c && x >= x0 + 24, lo).where((x, y) => l.get(x, y) === c && l.get(x, y + 1) !== c && l.get(x, y + 1) !== null && x > x0 + 12, lo);
      return l.outline().px('W', [x0 + 2, y0 + 1], [x0 + 3, y0]);
    };
    const d1 = ring(9, 33, 'N', 'U', 0).px('W', [14, 34], [19, 35], [24, 34], [29, 35], [17, 33], [27, 33]);
    const d2 = ring(11, 26, 'W', 'S', 2).px('R', [15, 27], [26, 26], [21, 28]).px('P', [20, 26], [31, 28], [17, 28]).px('C', [23, 27], [29, 26], [14, 28]);
    const d3 = ring(8, 19, 'P', 'V', 4).px('Y', [12, 20], [17, 21], [22, 20], [27, 21], [15, 19], [25, 19]);
    const d4 = ring(10, 12, 'Y', 'O', 1).px('W', [14, 13], [15, 14], [18, 13], [19, 14], [22, 13], [23, 14], [26, 13], [27, 14], [30, 13]);
    const d5 = ring(8, 5, 'M', 'R', 3).px('W', [12, 7], [22, 8], [28, 7]).px('C', [16, 8], [26, 6]).px('Y', [19, 7], [30, 8], [14, 6]);
    d5.ell(20.5, 5.6, 4, 1.1, 'K').px('U', [19, 5], [20, 5], [21, 5], [22, 5]);
    // somebody means to get to the top
    const ladder = part();
    for (let y = 14; y <= 40; y++) { const x = 41.5 - (40 - y) * 0.14; ladder.px('A', [Math.round(x), y], [Math.round(x) - 3, y]); if (y % 3 === 0) ladder.rect(Math.round(x) - 3, y, Math.round(x), y, 'A'); }
    return s.draw(plate).draw(d1).draw(d2).draw(d3).draw(d4).draw(d5).draw(ladder);
  }],
];
