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
    const spark = part().rows(27, 3, ['....Y....', '.Y..Y..Y.', '..Y.O.Y..', '...OOO...', 'YYOOWOOYY', '...OOO...', '..Y.O.Y..', '.Y..Y..Y.', '....Y....']).px('W', [31, 6], [30, 7], [32, 7], [31, 8]);
    spark.px('Y', [37, 3], [25, 12], [36, 13]).px('O', [38, 9], [24, 9]);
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
    s.px('W', [3, 3], [9, 8], [2, 14], [36, 15], [27, 3], [11, 2], [37, 22], [6, 20]).twinkle(5, 9, 'W').twinkle(35, 18, 'W');
    s.circ(33.5, 6.5, 4.5, 'Y').circ(31.6, 5.4, 3.8, 'V');
    s.band(32, 39, 'B');
    for (let x = 0; x < S; x += 6) s.rect(x, 34 + ((x / 6) % 2), x + 2, 34 + ((x / 6) % 2), 'C').rect(x + 3, 37 - ((x / 6) % 2), x + 4, 37 - ((x / 6) % 2), 'C');
    const smoke = part().circ(20, 5.5, 3, 'S').circ(16, 2.5, 2.4, 'S').circ(23.5, 2, 1.8, 'S').px('W', [18, 4], [19, 3], [20, 3], [15, 1], [16, 1], [23, 1]).px('O', [19, 8], [20, 8], [21, 8], [22, 7]);
    const hill = part().poly([[1, 33], [12.5, 11], [26.5, 11], [38, 33]], 'N').outline();
    hill.shade('N', 'K', { depth: 2 }).edge('N', 'A', 'l', { against: 'K', depth: 1 });
    hill.px('K', [30, 23], [31, 25], [29, 27], [32, 28], [7, 28], [8, 29], [28, 17]).px('A', [10, 22], [9, 25], [12, 17]);
    // lava at the lip, with one long dribble between the eyes and a short one each side
    hill.ell(19.5, 11.5, 7.5, 1.7, 'O').rect(15, 11, 24, 11, 'Y');
    hill.rect(19, 12, 20, 17, 'O').rect(14, 12, 15, 14, 'O').rect(24, 12, 25, 15, 'O').px('O', [14, 15], [25, 16]);
    hill.px('Y', [19, 12], [19, 13], [19, 14], [14, 12], [24, 12], [24, 13]).px('R', [19, 18], [20, 18], [20, 17], [15, 15], [14, 16], [24, 16], [25, 17]);
    // the lair shows its face: two slanted windows and a doorway with the light on
    hill.poly([[11, 18.5], [17, 21], [17, 23], [12, 23]], 'K').poly([[28, 18.5], [22, 21], [22, 23], [27, 23]], 'K');
    hill.px('Y', [13, 21], [14, 21], [15, 22], [14, 22], [13, 22], [26, 21], [25, 21], [24, 22], [25, 22], [26, 22]).px('R', [15, 21], [16, 22], [24, 21], [23, 22]);
    hill.rrect(15, 25, 24, 33, 4, 'K').rrect(16, 26, 23, 33, 3, 'Y').rect(16, 32, 23, 33, 'O');
    hill.rows(18, 29, ['R..R', 'KKKK', 'KKKK', 'K..K']);
    const palm = part().rect(34, 26, 34, 32, 'N').rows(30, 22, ['..DDD.DDD', '.DGGGDGGG', 'DG..GDG..', '....GD...']).outline();
    const isle = part().ell(33, 33.5, 5, 1.6, 'A').ell(5, 33.6, 4, 1.4, 'A').outline();
    return s.draw(smoke).draw(isle).draw(hill).draw(palm);
  }],

  ['ray gun', () => {
    const s = scene(S, S, 'D');
    s.circ(20.5, 17.5, 16.5, 'G');
    s.px('W', [2, 2], [37, 3], [38, 31], [1, 30], [22, 37], [33, 37]).twinkle(36, 35, 'Y').twinkle(3, 36, 'Y').px('Y', [1, 9], [38, 12]);
    const gun = part();
    gun.poly([[8, 23], [17, 23], [15, 37], [6, 37]], 'N');
    gun.rect(22, 14, 23, 20, 'S').rect(24, 10, 25, 24, 'Y').rect(27, 12, 28, 22, 'Y').rect(30, 14, 31, 20, 'Y').rect(32, 16, 34, 17, 'S');
    gun.rect(26, 15, 26, 19, 'S').rect(29, 15, 29, 19, 'S');
    gun.rect(12, 7, 13, 10, 'S');
    gun.ell(12.5, 17, 10, 7.5, 'R');
    gun.outline();
    gun.shade('R', 'U', { depth: 2 }).shade('Y', 'O').shade('N', 'K').edge('S', 'W', 't', { against: 'K' });
    gun.arc(12.5, 17, 7.6, 5.4, 195, 262, 'W').px('W', [6, 13]);
    gun.rrect(8, 15, 18, 20, 2, 'K').rect(9, 16, 17, 19, 'C').rect(9, 18, 17, 19, 'B').px('W', [10, 16], [11, 16], [12, 16], [10, 17]).px('K', [13, 18], [14, 17], [15, 18], [16, 17]);
    gun.px('S', [8, 26], [9, 26], [10, 26], [8, 29], [9, 29], [7, 32], [8, 32], [9, 32]).rect(6, 36, 15, 37, 'S').px('W', [6, 36], [7, 36]);
    gun.arc(19.5, 24, 3.5, 4, -10, 170, 'K').px('K', [19, 25], [19, 26], [18, 27]);
    const ball = part().circ(12.5, 5, 2.2, 'Y').circ(36, 16.5, 1.8, 'C').outline().px('W', [11, 4], [35, 16]).px('O', [14, 6], [13, 7]).px('B', [37, 17], [36, 18]);
    s.draw(gun).draw(ball);
    return s.px('Y', [39, 16], [39, 17], [38, 13], [39, 12], [38, 20], [39, 21], [36, 12], [36, 21]);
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
    r.rect(19, 25, 20, 27, 'R').px('K', [22, 29], [23, 29], [23, 30], [24, 30]);
    // somebody is looking out of the window
    r.circ(19.5, 17, 4.6, 'K').circ(19.5, 17, 3.6, 'Y').rows(17, 15, ['KK..KK', 'RK..KR', 'KKKKKK', 'KKKKKK', '.KKKK.']).px('W', [16, 15], [17, 14]);
    const fire = part();
    flame(fire, 19.5, 31, 9, 9, 0, ['R', 'O', 'Y'], -1);
    fire.px('W', [19, 32], [20, 32]);
    const puff = part();
    for (const [x, y, rr] of [[6, 36, 5], [13, 37, 4], [33, 36, 5], [26, 37, 4], [19.5, 39, 4], [1, 33, 3], [38, 33, 3]]) puff.circ(x, y, rr, 'W');
    puff.px('S', [5, 38], [6, 38], [7, 39], [12, 39], [13, 39], [33, 38], [34, 38], [27, 39], [26, 39], [1, 35], [38, 35], [9, 36], [30, 36]);
    return s.draw(tower).draw(puff).draw(fire).draw(r);
  }],

  ['giant laser', () => {
    const s = scene(S, S, 'B');
    s.px('W', [3, 3], [12, 2], [2, 15], [20, 5], [8, 9], [37, 20], [36, 29], [25, 2]).twinkle(16, 12, 'W');
    // the moon is not happy about this
    const moon = part().circ(33.5, 6, 4.8, 'W').outline('V');
    moon.shade('W', 'S', { depth: 1 }).px('K', [32, 5], [35, 5], [33, 8], [34, 8]).px('S', [36, 3], [31, 3]);
    s.draw(moon);
    // a dome on a rock for the gun to stand on
    s.ell(19.5, 44, 30, 9, 'V');
    const dome = part().circ(14, 40, 13, 'S').outline();
    dome.shade('S', 'V', { depth: 2 }).arc(14, 40, 10.5, 10.5, 200, 255, 'W').rect(1, 37, 27, 39, 'Y');
    for (let x = 1; x < 28; x += 4) dome.px('K', [x, 37], [x + 1, 37], [x + 1, 38], [x + 2, 38], [x + 2, 39], [x + 3, 39]);
    // everything on the gun is drawn lying flat, then turned to point up at the moon
    const box = (u0, v0, u1, v1) => turn([[13 + u0, 25 + v0], [13 + u1, 25 + v0], [13 + u1, 25 + v1], [13 + u0, 25 + v1]], 13, 25, -45);
    const gun = part().poly(box(-6, -5, 3, 5), 'P').poly(box(3, -3.2, 12, 3.2), 'S').poly(box(12, -4.6, 14.5, 4.6), 'Y').poly(box(14.5, -1.2, 18, 1.2), 'S');
    gun.outline();
    gun.shade('P', 'V', { depth: 2 }).shade('S', 'V').shade('Y', 'O');
    for (const u of [5, 8]) gun.poly(box(u, -4.6, u + 1.2, 4.6), 'R');
    const tip = part().circ(26.5, 11.5, 1.8, 'R').outline().px('W', [26, 11]);
    const beam = part();
    capsule(beam, 28.5, 9.5, 31, 7, 0.8, 'R');
    const pivot = part().circ(13, 25, 2.6, 'Y').outline().px('K', [13, 25]).px('O', [14, 26], [15, 25], [13, 27]);
    return s.draw(dome).draw(gun).draw(pivot).draw(beam).draw(tip).twinkle(30, 8, 'Y', 1).px('W', [30, 8]);
  }],

  ['shark tank', () => {
    const s = scene(S, S, 'U');
    s.rect(0, 1, 39, 2, 'S').rect(0, 2, 39, 2, 'V').px('K', [6, 1], [20, 1], [34, 1]);
    s.band(36, 39, 'S').band(36, 36, 'W');
    const tank = part().rect(2, 5, 37, 31, 'B').outline();
    tank.rect(2, 5, 37, 7, 'W').rect(2, 8, 37, 10, 'C');
    for (let x = 2; x < 38; x += 6) tank.px('W', [x, 8], [x + 1, 8], [x + 2, 8]).px('C', [x + 3, 11], [x + 4, 11]);
    tank.rect(2, 29, 37, 31, 'A').px('A', [6, 28], [7, 28], [8, 28], [20, 28], [21, 28], [30, 28], [31, 28], [32, 28]).px('N', [4, 30], [12, 31], [17, 30], [25, 30], [34, 31], [29, 31]);
    tank.line(4, 22, 9, 17, 'C').line(4, 26, 13, 17, 'C');
    const shark = part().ell(18, 19, 12, 5.6, 'S').poly([[4, 19], [11, 14], [11, 24], [6, 22]], 'S');
    shark.poly([[28, 19], [35, 12], [33, 19], [35, 27]], 'S').poly([[15, 14], [21, 4], [23, 14]], 'S').poly([[15, 23], [19, 28], [21, 23]], 'S');
    shark.outline();
    shark.where((x, y) => shark.get(x, y) === 'S' && y >= 20 && x < 29 && ((x - 16) / 13) ** 2 + ((y - 25) / 5.2) ** 2 <= 1, 'W');
    shark.edge('S', 'V', 'br', { against: 'K' }).px('V', [20, 8], [21, 9], [21, 10], [22, 11], [22, 12]);
    shark.rect(9, 16, 10, 17, 'K').px('W', [9, 16]).px('K', [7, 14], [8, 14], [9, 15], [10, 15], [11, 15]);
    shark.rect(6, 21, 13, 21, 'K').px('K', [14, 20], [7, 22], [9, 22], [11, 22], [13, 22]).px('W', [6, 22], [8, 22], [10, 22], [12, 22]);
    shark.px('K', [16, 17], [16, 18], [16, 19], [18, 17], [18, 18], [18, 19]);
    const bits = part().rows(29, 5, ['.YY.', 'OYKY', '.YYY', 'YYYY']).rows(25, 22, ['.W.', 'W.W', '.W.']).px('W', [30, 15], [27, 12], [5, 13]).rows(31, 25, ['O.O', '.O.', 'O.O']);
    const stand = part().rect(1, 33, 38, 35, 'Y').outline();
    stand.stripes('K', 6, 3, { only: 'Y' });
    return s.draw(tank).draw(shark).draw(bits).draw(stand);
  }],

  ["villain's chair", () => {
    const s = scene(S, S, 'S');
    bricks(s, 0, 31, 'W', 8, 14, 6);
    s.px('V', [2, 2], [12, 2], [22, 2], [32, 2], [5, 10], [15, 10], [35, 10], [2, 18], [36, 18], [3, 26], [36, 26]);
    s.band(32, 39, 'V').band(32, 32, 'K').ell(19.5, 37.5, 13, 1.6, 'K');
    const back = part().rrect(8, 2, 31, 27, 8, 'R').ell(8, 13, 3, 7, 'R').ell(31, 13, 3, 7, 'R').outline();
    back.edge('R', 'Y', 'tlr', { against: 'K' }).shade('R', 'U', { depth: 2 });
    back.where((x, y) => back.get(x, y) === 'R' && x > 9 && x < 30 && y > 3 && ((x + y) % 7 === 0 || (x - y + 70) % 7 === 0), 'U');
    for (let y = 6; y < 24; y += 7) for (let x = 11; x < 30; x += 7) back.px('Y', [x + ((y - 6) / 7 % 2 ? 3 : 0), y]);
    const seat = part().rrect(4, 18, 10, 31, 3, 'R').rrect(29, 18, 35, 31, 3, 'R').rect(10, 26, 29, 31, 'R').outline();
    seat.shade('R', 'U', { depth: 2 }).rect(11, 26, 28, 26, 'M').px('M', [5, 19], [6, 19], [5, 20], [30, 19], [31, 19], [30, 20]).rect(11, 29, 28, 29, 'K');
    seat.px('Y', [6, 23], [7, 23], [6, 24], [7, 24], [32, 23], [33, 23], [32, 24], [33, 24]);
    const foot = part().rect(18, 32, 21, 35, 'S').ell(19.5, 36.5, 9, 1.6, 'S').outline().px('W', [12, 36], [13, 36], [14, 36], [18, 32], [18, 33]);
    // the white cat every villain needs
    const cat = part().ell(19.5, 24.5, 5, 4, 'W').ell(19.5, 17.5, 5, 4, 'W').poly([[14.5, 16], [15, 11], [18.5, 14]], 'W').poly([[24.5, 16], [24, 11], [20.5, 14]], 'W');
    cat.curve([24, 26], [29, 27], [27, 22], 'W', 2).outline();
    cat.shade('W', 'S').px('M', [16, 13], [16, 14], [23, 13], [23, 14], [19, 19], [20, 19]);
    cat.px('K', [16, 17], [17, 16], [18, 17], [21, 17], [22, 16], [23, 17], [18, 20], [19, 21], [20, 21], [21, 20]).px('S', [18, 26], [18, 27], [21, 26], [21, 27]);
    return s.draw(back).draw(foot).draw(seat).draw(cat);
  }],

  ['big red button', () => {
    const s = scene(S, S, 'G').dots('D', 8, 8, { x0: 3, y0: 3 });
    for (let y = 3; y < S; y += 8) for (let x = 3 + (((y - 3) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('D', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    s.ell(21, 36.5, 17, 2.4, 'D');
    const base = part().ell(19.5, 25, 16.5, 6, 'Y').rect(3, 25, 36, 31, 'Y').ell(19.5, 31, 16.5, 6, 'Y').outline();
    base.where((x, y) => base.get(x, y) === 'Y' && ((x - 19.5) / 16.5) ** 2 + ((y - 25) / 6) ** 2 > 1 && (x + y) % 8 < 4, 'K');
    base.where((x, y) => base.get(x, y) === 'Y' && ((x - 19.5) / 16.5) ** 2 + ((y - 25) / 6) ** 2 <= 1, 'S');
    base.arc(19.5, 25.5, 16.5, 6, 0, 180, 'K').edge('S', 'W', 'tl', { against: 'K' }).ell(19.5, 25, 12.5, 4.4, 'V');
    base.where((x, y) => base.get(x, y) === 'Y' && x > 30, 'O');
    const dome = part().where((x, y) => y <= 22 && ((x - 19.5) / 11) ** 2 + ((y - 22) / 11.5) ** 2 <= 1, 'R').ell(19.5, 22, 11, 3.6, 'R').outline();
    dome.shade('R', 'U', { depth: 2 }).arc(19.5, 21, 8.5, 8, 195, 262, 'M', 2).px('W', [12, 16], [13, 15], [12, 17]);
    // a certain somebody cannot resist
    const hand = part();
    capsule(hand, 37, 1, 31, 4, 2.8, 'K'); capsule(hand, 31, 4, 25.5, 7.5, 1.5, 'K');
    hand.circ(25.5, 7.5, 2, 'K').circ(32, 7.5, 1.8, 'K').circ(34.5, 8, 1.6, 'K');
    hand.poly([[34, 0], [39, 0], [39, 6]], 'P').px('V', [26, 6], [27, 5], [28, 4], [24, 7], [30, 2], [31, 1]).px('W', [35, 0], [36, 1], [37, 2], [38, 3], [39, 4]);
    return s.draw(base).draw(dome).draw(hand).px('W', [21, 5], [20, 7], [23, 3]);
  }],

  ['robot henchman', () => {
    const s = scene(S, S, 'O').stripes('Y', 10, 4, { lean: -1 });
    s.band(35, 39, 'U').band(35, 35, 'K');
    const arms = part();
    capsule(arms, 10, 26, 5, 30, 1.6, 'S'); capsule(arms, 29, 26, 34, 21, 1.6, 'S');
    arms.rows(2, 31, ['.SSS.', 'SS.SS', 'S...S', 'S...S']).rows(32, 14, ['S...S', 'S...S', 'SS.SS', '.SSS.', '..S..', '..S..']).outline();
    arms.shade('S', 'V');
    const legs = part().rect(13, 33, 16, 36, 'V').rect(23, 33, 26, 36, 'V').rrect(11, 36, 17, 38, 1, 'S').rrect(22, 36, 28, 38, 1, 'S').outline().px('W', [12, 36], [13, 36], [23, 36], [24, 36]);
    const body = part().rrect(10, 23, 29, 33, 2, 'S').rect(17, 21, 22, 22, 'V').outline();
    body.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'tl', { against: 'K' });
    body.rect(13, 26, 26, 31, 'K').rect(14, 27, 25, 30, 'V').rect(15, 28, 16, 29, 'R').rect(19, 28, 20, 29, 'Y').rect(23, 28, 24, 29, 'G');
    const tie = part().rows(15, 21, ['RR.....RR', 'RRR.Y.RRR', 'RRRYYYRRR', 'RRR.Y.RRR', 'RR.....RR']).outline();
    tie.px('U', [16, 25], [17, 24], [22, 25], [23, 24]);
    const head = part().rrect(10, 8, 29, 20, 3, 'S').rect(7, 12, 9, 16, 'Y').rect(30, 12, 32, 16, 'Y').outline();
    head.shade('S', 'V', { depth: 2 }).edge('S', 'W', 'tl', { against: 'K' }).shade('Y', 'O');
    head.rrect(12, 10, 27, 15, 2, 'K').poly([[13, 11], [18, 13], [18, 14], [14, 14]], 'R').poly([[26, 11], [21, 13], [21, 14], [25, 14]], 'R').px('W', [15, 12], [24, 12]);
    head.rect(15, 17, 24, 18, 'K').px('W', [16, 17], [18, 17], [20, 17], [22, 17], [17, 18], [19, 18], [21, 18], [23, 18]);
    const hat = part().ell(19.5, 6, 6.5, 5, 'K').rect(0, 7, 39, 39, '.').rect(10, 6, 29, 7, 'K');
    hat.rect(13, 5, 26, 5, 'R').px('V', [15, 2], [16, 1], [17, 1], [14, 3]);
    return s.draw(legs).draw(arms).draw(body).draw(tie).draw(head).draw(hat);
  }],

  ['world map', () => {
    const s = scene(S, S, 'U');
    s.band(34, 39, 'K').rect(0, 33, 39, 33, 'P');
    const map = part().rect(2, 3, 37, 29, 'N').outline();
    map.edge('N', 'A', 'tl', { against: 'K' }).rect(4, 5, 35, 27, 'C').rect(3, 4, 36, 4, 'K').rect(3, 28, 36, 28, 'K').rect(3, 4, 3, 28, 'K').rect(36, 4, 36, 28, 'K');
    map.rows(4, 5, [
      '................................',
      '..GGG.......G..GGGGGGGGGGGG.....',
      'GGGGGGGG...GG.GGGGGGGGGGGGGGGG..',
      'GGGGGGGGG....GGGGGGGGGGGGGGGGGG.',
      '.GGGGGGGG...GG.GGGGGGGGGGGGGGG..',
      '..GGGGGGG...GGGGGGGGGGGGGGGGG.G.',
      '...GGGGG....GGG.GGGGGGGGGGGG..G.',
      '...GGGG......GGGGG.GGGGGGGG.....',
      '....GGG.....GGGGGG..GGG.GGG.....',
      '.....GG.....GGGGGGG..G...G......',
      '......GGG...GGGGGGG......GG.....',
      '......GGGG...GGGGGG.......G.G...',
      '......GGGGG...GGGG.........GG...',
      '......GGGGG...GGGG...........G..',
      '.......GGGG...GGG..........GGGG.',
      '.......GGG....GGG.........GGGGGG',
      '.......GGG.....G..........GGGGGG',
      '.......GG..................GG.GG',
      '.......G........................',
      '.......G......................G.',
      '................................',
      '...WWWWWWWWWWWWWWWWWWWWWWWWW....',
      '.WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.',
    ]);
    map.shade('G', 'D');
    // the plan: dotted routes from pin to pin
    const dots = (a, b, c) => { for (let i = 1; i < 12; i++) { const u = i / 12, v = 1 - u; if (i % 2) map.set(Math.round(v * v * a[0] + 2 * v * u * b[0] + u * u * c[0]), Math.round(v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]), 'W'); } };
    dots([9, 9], [13, 3], [19, 8]); dots([19, 8], [25, 3], [29, 9]); dots([9, 9], [5, 16], [12, 18]); dots([29, 9], [36, 14], [32, 21]);
    for (const [x, y] of [[9, 9], [19, 8], [29, 9], [12, 18], [32, 21], [20, 15]]) map.rows(x - 1, y - 2, ['RRR', 'RRR', '.K.']).px('W', [x - 1, y - 2]);
    // the mastermind admires his work
    const frog = part().ell(19.5, 39, 9, 7, 'K').circ(14.5, 32.5, 3, 'K').circ(24.5, 32.5, 3, 'K');
    frog.outline('V').px('S', [13, 30], [14, 30], [23, 30], [24, 30]);
    return s.draw(map).draw(frog);
  }],

  ['vault door', () => {
    const s = scene(S, S, 'R');
    bricks(s, 0, 35, 'U', 6, 12, 3);
    s.band(36, 39, 'A').band(36, 36, 'K').px('N', [4, 38], [12, 37], [28, 38], [35, 37], [20, 38]);
    const hinge = part().rect(0, 10, 5, 14, 'V').rect(0, 25, 5, 29, 'V').outline().px('S', [1, 10], [2, 10], [1, 25], [2, 25]);
    const door = part().circ(19.5, 18.5, 16.5, 'V').outline();
    door.circ(19.5, 18.5, 14.5, 'S').shade('S', 'V', { depth: 2 }).arc(19.5, 18.5, 14, 14, 180, 270, 'W');
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26, x = Math.round(19.5 + Math.cos(a) * 12), y = Math.round(18.5 + Math.sin(a) * 12); door.px('K', [x, y]).px('W', [x - 1, y - 1]); }
    door.circ(19.5, 18.5, 9.5, 'K').circ(19.5, 18.5, 8.5, 'V').circ(19.5, 18.5, 7.5, 'S');
    const wheel = part();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, x = 19.5 + Math.cos(a) * 9.5, y = 18.5 + Math.sin(a) * 9.5; wheel.line(19.5, 18.5, x, y, 'Y', 2).circ(x, y, 1.6, 'Y'); }
    wheel.circ(19.5, 18.5, 3.4, 'Y').outline();
    wheel.shade('Y', 'O').circ(19.5, 18.5, 1.4, 'K').px('W', [18, 16], [17, 17]);
    return s.draw(hinge).draw(door).draw(wheel);
  }],
];
