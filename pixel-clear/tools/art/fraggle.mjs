// Fraggle Friggle: the secret lair. 40 x 40. Comically evil, never frightening.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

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

// A pointed flame standing on row `base` (or hanging from it with dir = -1).
function flame(l, cx, base, w, h, lean = 0, cols = ['R', 'O', 'Y'], dir = 1) {
  cols.forEach((c, i) => {
    const k = 1 - i * 0.34, ww = (w * k) / 2, hh = h * k * dir;
    l.poly([[cx - ww, base], [cx - ww, base - hh * 0.3], [cx + lean * k, base - hh], [cx + ww, base - hh * 0.3], [cx + ww, base]], c);
  });
  return l;
}

// A wall of bricks or panels: lines of `c` every `h` rows, with uprights every `w` columns, alternate rows offset.
function bricks(l, y0, y1, c, h = 6, w = 12, x0 = 3) {
  for (let y = y0 + h - 1, r = 0; y <= y1 + h - 1; y += h, r++) {
    if (y <= y1) l.rect(0, y, S - 1, y, c);
    for (let x = x0 + (r % 2 ? w / 2 : 0); x < S; x += w) l.rect(x, Math.max(y0, y - h + 1), x, Math.min(y1, y - 1), c);
  }
  return l;
}

export const pictures = [
  ['bomb', () => {
    const s = scene(S, S, 'P').stripes('U', 10, 3, { lean: 1 });
    s.band(33, 39, 'N').band(33, 33, 'A').ell(21, 36.5, 13, 1.8, 'K');
    s.px('A', [3, 36], [4, 36], [5, 37], [33, 38], [34, 38], [36, 36]);
    const body = part().circ(19.5, 22.5, 12.5, 'V').outline();
    body.shade('V', 'K', { depth: 2 }).arc(19.5, 22.5, 9.5, 9.5, 190, 260, 'B', 2).px('W', [11, 16], [12, 15], [11, 17]);
    // a wicked face
    body.poly([[11, 18.5], [17, 21.5], [17, 22.5], [12, 22.5]], 'R').poly([[28, 18.5], [22, 21.5], [22, 22.5], [27, 22.5]], 'R');
    body.px('Y', [15, 22], [24, 22], [14, 22], [25, 22]).px('K', [11, 17], [12, 18], [13, 18], [14, 19], [28, 17], [27, 18], [26, 18], [25, 19]);
    body.rows(13, 26, ['W.W.W.W.W.W.W.', 'WWWWWWWWWWWWWW', '.WWWWWWWWWWWW.', '..WWWWWWWWWW..']).px('K', [15, 27], [18, 27], [21, 27], [24, 27], [15, 28], [18, 28], [21, 28], [24, 28]);
    body.px('S', [16, 29], [17, 29], [19, 29], [20, 29], [22, 29], [23, 29], [25, 28], [14, 28]);
    const cap = part().rect(16, 7, 23, 10, 'S').outline().px('W', [16, 7], [17, 7], [16, 8]).rect(22, 7, 23, 10, 'V').rect(16, 10, 23, 10, 'V');
    const fuse = part().curve([19.5, 6], [20, 1], [27, 3], 'N', 1.6).curve([27, 3], [30, 4], [31, 7], 'N', 1.6).outline();
    fuse.px('A', [20, 3], [21, 2], [23, 2], [25, 2], [28, 3]);
    const spark = part().rows(28, 4, ['...Y...', '.Y.Y.Y.', '..YOY..', 'YYOWOYY', '..YOY..', '.Y.Y.Y.', '...Y...']).px('R', [31, 6], [30, 7], [32, 7], [31, 8]).px('W', [31, 7]);
    spark.px('Y', [36, 4], [26, 11], [35, 11]).px('O', [37, 9], [25, 8]);
    return s.draw(fuse).draw(body).draw(cap).draw(spark);
  }],

  ['disguise', () => {
    const s = scene(S, S, 'Y').dots('O', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3; y < S; y += 8) for (let x = 3 + (((y - 3) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('O', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    const brows = part().poly([[4, 8], [16, 5], [17, 8], [5, 11]], 'N').mirror(19.5).outline();
    brows.px('A', [6, 8], [8, 7], [10, 7], [12, 6], [14, 6], [33, 8], [31, 7], [29, 7], [27, 6], [25, 6]);
    const glass = part().circ(10.5, 16.5, 7.5, 'K').circ(10.5, 16.5, 5.5, 'C').mirror(19.5).rect(17, 14, 22, 15, 'K');
    glass.poly([[6, 15], [10, 11], [12, 11], [6, 17]], 'W').poly([[25, 15], [29, 11], [31, 11], [25, 17]], 'W').outline('K');
    glass.edge('C', 'B', 'br', { against: 'K' });
    const nose = part().ell(19.5, 22, 4.6, 6, 'A').ell(19.5, 25.5, 5.6, 3, 'A').outline();
    nose.shade('A', 'O', { depth: 2 }).glint(17, 19, 'W', 3).px('N', [17, 27], [18, 27], [21, 27], [22, 27]);
    const tash = part().ell(13, 32, 7.5, 3.6, 'K').poly([[3, 29], [8, 30], [6, 34]], 'K').mirror(19.5).rect(17, 29, 22, 31, 'K').outline('K');
    tash.curve([7, 31], [12, 29], [17, 31], 'S', 1).curve([32, 31], [27, 29], [22, 31], 'S', 1);
    return s.draw(brows).draw(glass).draw(tash).draw(nose);
  }],

  ['volcano', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 3], [9, 8], [2, 14], [36, 15], [28, 2], [14, 3], [37, 22], [6, 20]).twinkle(5, 9, 'W').twinkle(34, 19, 'W');
    s.circ(33, 6.5, 4.5, 'Y').circ(31.2, 5.4, 3.8, 'V');
    s.band(31, 39, 'B');
    for (let x = 0; x < S; x += 6) s.rect(x, 34 + ((x / 6) % 2), x + 2, 34 + ((x / 6) % 2), 'C').rect(x + 3, 37 - ((x / 6) % 2), x + 4, 37 - ((x / 6) % 2), 'C');
    const smoke = part().circ(15, 6, 3, 'S').circ(20, 3.5, 3.6, 'S').circ(25, 6.5, 2.8, 'S').circ(28, 2, 2, 'S').px('W', [18, 2], [19, 1], [20, 1], [13, 5], [14, 4], [24, 5]);
    smoke.px('O', [15, 8], [16, 8], [20, 6], [21, 6], [24, 8], [25, 8]);
    const hill = part().poly([[1, 32], [12, 10], [27, 10], [38, 32]], 'N').outline();
    hill.shade('N', 'K', { depth: 2 }).edge('N', 'A', 'l', { against: 'K', depth: 1 });
    hill.px('K', [29, 20], [30, 22], [28, 24], [31, 26], [8, 26], [9, 27], [27, 16]);
    // lava at the lip and running down the sides
    hill.ell(19.5, 10.5, 7.5, 1.7, 'O').rect(15, 10, 24, 10, 'Y');
    hill.curve([13.5, 11], [12, 15], [8, 19], 'O', 2.2).curve([26, 11], [27, 14], [31, 17], 'O', 2.2).rect(19, 11, 20, 14, 'O');
    hill.px('Y', [13, 12], [12, 14], [11, 16], [26, 12], [27, 14], [19, 12], [19, 11], [20, 11]).px('R', [7, 20], [8, 21], [9, 20], [31, 19], [32, 18], [30, 19], [19, 15], [20, 15], [20, 16]);
    // the lair shows its face: two slanted windows and a doorway with the light on
    hill.poly([[12, 17.5], [18, 20], [18, 22], [13, 22]], 'K').poly([[27, 17.5], [21, 20], [21, 22], [26, 22]], 'K');
    hill.px('Y', [14, 20], [15, 20], [16, 21], [15, 21], [14, 21], [25, 20], [24, 20], [23, 21], [24, 21], [25, 21]).px('R', [16, 20], [17, 21], [23, 20], [22, 21]);
    hill.rrect(15, 24, 24, 32, 4, 'K').rrect(17, 26, 22, 32, 2, 'Y').px('O', [17, 32], [22, 32], [17, 31], [22, 31]).rect(19, 29, 20, 32, 'K').px('K', [19, 28], [20, 28]).px('R', [19, 29], [20, 29]);
    const palm = part().rect(34, 25, 34, 31, 'N').rows(30, 21, ['..DDD.DDD', '.DGGGDGGG', 'DG..GDG..', '....GD...']).outline();
    const rock = part().ell(4, 32, 3, 1.6, 'S').ell(36, 33, 2.4, 1.4, 'S').outline().px('W', [3, 31], [35, 32]);
    return s.draw(smoke).draw(hill).draw(palm).draw(rock);
  }],

  ['ray gun', () => {
    const s = scene(S, S, 'V');
    s.px('W', [3, 2], [30, 3], [37, 27], [2, 27], [21, 37], [10, 36], [24, 29]).twinkle(36, 5, 'W').twinkle(3, 34, 'W');
    s.circ(31, 32, 4.6, 'B').px('C', [29, 29], [30, 29], [28, 30], [28, 31]).arc(31, 32, 8, 2.2, -30, 210, 'C');
    const gun = part();
    gun.poly([[8, 21], [16, 21], [14, 34], [6, 34]], 'N');
    gun.rect(20, 13, 21, 20, 'S').rect(22, 11, 23, 22, 'Y').rect(25, 12, 26, 21, 'Y').rect(28, 14, 29, 19, 'Y').rect(30, 16, 33, 17, 'S');
    gun.rect(24, 15, 24, 18, 'S').rect(27, 15, 27, 18, 'S');
    gun.poly([[5, 12], [2, 4], [4, 4], [12, 10]], 'Y');
    gun.ell(12, 16.5, 9, 6.5, 'R');
    gun.outline();
    gun.shade('R', 'U', { depth: 2 }).shade('Y', 'O').shade('N', 'K').edge('S', 'W', 't', { against: 'K' });
    gun.arc(12, 16.5, 6.8, 4.6, 195, 265, 'M').px('W', [6, 13], [7, 12]);
    gun.rrect(8, 15, 17, 19, 2, 'K').rect(9, 16, 16, 18, 'G').px('Y', [9, 16], [10, 16], [11, 16]).px('D', [16, 16], [16, 17], [16, 18], [15, 18], [14, 18]);
    gun.px('A', [8, 23], [9, 23], [8, 26], [9, 26], [7, 29], [8, 29], [7, 32], [8, 32]).rect(6, 33, 14, 34, 'S').px('W', [6, 33], [7, 33]);
    gun.arc(18.5, 22, 3.5, 4, -10, 170, 'K').px('K', [18, 23], [18, 24], [17, 25]);
    const tip = part().circ(35, 16.5, 1.6, 'C').outline().px('W', [34, 16]);
    s.draw(gun).draw(tip);
    return s.px('G', [38, 16], [39, 16], [38, 13], [39, 12], [38, 20], [39, 21], [36, 12], [36, 21]).px('Y', [38, 17], [39, 17]);
  }],

  ['rocket', () => {
    const s = scene(S, S, 'C');
    s.cloud(33, 9, 11, 'W').cloud(4, 20, 9, 'W');
    const tower = part().rect(3, 6, 4, 39, 'U').rect(9, 6, 10, 39, 'U').rect(3, 6, 10, 7, 'U');
    for (let y = 8; y < 36; y += 6) tower.line(5, y, 8, y + 3, 'U').line(8, y + 3, 5, y + 5, 'U');
    tower.rect(11, 14, 13, 15, 'U').rect(11, 22, 13, 23, 'U').px('R', [3, 5], [4, 5], [3, 4], [4, 4]);
    const r = part().rrect(14, 9, 25, 27, 1, 'W');
    r.where((x, y) => y <= 10 && ((x - 19.5) / 6.3) ** 2 + ((y - 11) / 10) ** 2 <= 1, 'R');
    r.poly([[14, 19], [8, 28], [8, 30], [14, 28]], 'R').poly([[25, 19], [31, 28], [31, 30], [25, 28]], 'R');
    r.poly([[16, 28], [23, 28], [24, 30], [15, 30]], 'S');
    r.outline();
    r.shade('W', 'S', { depth: 2 }).shade('R', 'U').px('W', [17, 4], [17, 5], [16, 6], [16, 7]);
    r.rect(14, 11, 25, 11, 'K').rect(14, 23, 25, 24, 'Y').px('K', [14, 23], [15, 23], [18, 23], [19, 23], [22, 23], [23, 23], [16, 24], [17, 24], [20, 24], [21, 24], [24, 24], [25, 24]);
    r.rect(19, 25, 20, 27, 'R').px('V', [22, 29], [23, 29], [23, 30], [24, 30]);
    r.circ(19.5, 16.5, 4.2, 'K').circ(19.5, 16.5, 3.2, 'Y').rows(17, 15, ['K..K', 'KKKK', 'RKKR', 'KKKK']).px('W', [17, 14]);
    const fire = part();
    flame(fire, 19.5, 31, 8, 9, 0, ['R', 'O', 'Y'], -1);
    fire.px('W', [19, 32], [20, 32]);
    const puff = part();
    for (const [x, y, rr] of [[6, 36, 5], [13, 37, 4], [33, 36, 5], [26, 37, 4], [19.5, 39, 4], [1, 33, 3], [38, 33, 3]]) puff.circ(x, y, rr, 'W');
    puff.px('S', [5, 38], [6, 38], [7, 39], [12, 39], [13, 39], [33, 38], [34, 38], [27, 39], [26, 39], [1, 35], [38, 35], [9, 36], [30, 36]);
    return s.draw(tower).draw(puff).draw(fire).draw(r);
  }],

  ['giant laser', () => {
    const s = scene(S, S, 'B');
    s.px('W', [3, 3], [12, 2], [2, 15], [20, 5], [8, 9], [37, 20], [36, 29]).twinkle(16, 12, 'W');
    const moon = part().circ(32, 7, 5.6, 'W').outline('V');
    moon.shade('W', 'S', { depth: 1 }).px('S', [30, 5], [31, 5], [34, 8], [31, 10]);
    s.draw(moon);
    s.ell(30, 43, 22, 9, 'V').ell(2, 42, 14, 7, 'V');
    // everything on the gun is drawn lying flat, then turned to point up at the moon
    const P = (pts) => turn(pts, 13, 27, -45);
    const box = (u0, v0, u1, v1) => P([[13 + u0, 27 + v0], [13 + u1, 27 + v0], [13 + u1, 27 + v1], [13 + u0, 27 + v1]]);
    const base = part().poly([[6, 38], [20, 38], [17, 29], [9, 29]], 'S').outline();
    base.shade('S', 'V', { depth: 2 }).rect(6, 37, 20, 38, 'Y').px('K', [7, 37], [8, 38], [11, 37], [12, 38], [15, 37], [16, 38], [19, 37], [20, 38]).px('W', [9, 30], [9, 31], [8, 33]);
    const gun = part().poly(box(-7, -5, 4, 5), 'P').poly(box(4, -3.2, 15, 3.2), 'S').poly(box(15, -4.6, 17.5, 4.6), 'Y').poly(box(17.5, -1.2, 21, 1.2), 'S');
    gun.outline();
    gun.shade('P', 'V', { depth: 2 }).shade('S', 'V').shade('Y', 'O');
    for (const u of [6, 9, 12]) gun.poly(box(u, -4.6, u + 1.2, 4.6), 'R');
    const tip = part().circ(29, 11, 2, 'R').outline().px('W', [28, 10]);
    const beam = part().line(31, 9, 29, 11, 'R').line(30, 9, 31, 8, 'M');
    const pivot = part().circ(13, 27, 2.6, 'Y').outline().px('K', [13, 27]).px('O', [14, 28], [15, 27], [13, 29]);
    return s.draw(base).draw(gun).draw(pivot).draw(tip).draw(beam).twinkle(31, 8, 'Y', 2).px('W', [31, 8]);
  }],
];
