// Gecko, second half: cosy, quiet hiding places. 40 x 40. Shy, snug and gentle.
import { scene, layer } from './draw.mjs';

const S = 40;
const part = () => layer(S, S);

// ----- little helpers shared by the scenes -----

// Turns points by `deg` degrees (clockwise on screen) about (cx, cy).
const turn = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};

// A sausage shape: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// Part of an ellipse's edge, with the whole ellipse turned by `deg` degrees.
const rarc = (l, cx, cy, rx, ry, a0, a1, deg, c) => {
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const a = ((a0 + ((a1 - a0) * i) / 80) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return l.stroke(turn(pts, cx, cy, deg), c);
};

// Draws with fn on a spare layer, then keeps only what lands on the `allowed` colours of `base`.
const inlay = (base, allowed, fn) => {
  const t = part();
  fn(t);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (t.g[y][x] !== null && base.g[y][x] !== null && allowed.includes(base.g[y][x])) base.g[y][x] = t.g[y][x];
  return base;
};

// Leans a layer over: each column slides up one pixel for every `run` columns to the right of cx.
const slant = (l, cx, run) => {
  const out = layer(l.w, l.h);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) out.set(x, y - Math.round((x - cx) / run), l.g[y][x]);
  return out;
};

// A book lying flat: cover colour c with its shadow lo, pages showing at one end.
function book(x0, y0, x1, y1, c, lo, spine = 'l', trim = 'Y') {
  const b = part().rrect(x0, y0, x1, y1, 1, c);
  if (spine === 'l') b.rect(x0 + 4, y0 + 1, x1, y1 - 1, 'W').rect(x0 + 7, y1 - 2, x1, y1 - 2, 'S').rect(x1, y0 + 1, x1, y1 - 1, 'S');
  else b.rect(x0, y0 + 1, x1 - 4, y1 - 1, 'W').rect(x0, y1 - 2, x1 - 7, y1 - 2, 'S').rect(x0, y0 + 1, x0, y1 - 1, 'S');
  b.outline();
  b.rect(x0 + 1, y1, x1 - 1, y1, lo);
  const sx = spine === 'l' ? x0 : x1 - 3;
  b.rect(sx + (spine === 'l' ? 3 : 0), y0 + 1, sx + (spine === 'l' ? 3 : 0), y1 - 1, lo);
  b.rect(sx + 1, y0 + 1, sx + 1, y1 - 1, trim);
  return b;
}

const mod = (n, m) => ((n % m) + m) % m;

// Slanting dashes of rain in colour c, only over cells of colour `only`.
function rain(l, c, only, { x0 = 0, y0 = 0, x1 = S - 1, y1 = S - 1, sx = 6, sy = 7 } = {}) {
  for (let y = y0, r = 0; y <= y1; y += sy, r++) for (let x = x0 + (r % 2 ? sx / 2 : 0); x <= x1; x += sx) {
    for (const [dx, dy] of [[0, 0], [0, 1], [-1, 2]]) if (x + dx >= x0 && y + dy <= y1 && l.get(x + dx, y + dy) === only) l.set(x + dx, y + dy, c);
  }
  return l;
}

export const pictures = [
  ['knitted jumper', () => {
    const s = scene(S, S, 'C').dots('W', 8, 8, { x0: 3, y0: 8 });
    for (let y = 8; y < S; y += 8) for (let x = 3 + (((y - 8) / 8) % 2 ? 4 : 0); x < S; x += 8) s.px('W', [x + 1, y], [x, y + 1], [x + 1, y + 1]);
    // a peg rail to hang it from
    s.band(0, 2, 'N').band(0, 0, 'A').band(3, 3, 'K');
    const peg = part().circ(19.5, 2, 2.4, 'A').outline().px('N', [20, 4], [21, 3], [21, 2], [20, 3]).px('W', [18, 1]);
    const j = part().poly([[11, 11], [15, 9], [24, 9], [28, 11], [28, 35], [11, 35]], 'R');
    j.poly([[12, 9], [6, 12], [0, 27], [6, 30], [11, 19]], 'R').mirror(19.5);
    j.outline();
    j.shade('R', 'U', { depth: 2 });
    const wool = (x, y) => j.get(x, y) === 'R' || j.get(x, y) === 'U';
    // a snowy band across the chest and arms
    j.where((x, y) => wool(x, y) && (y === 13 || y === 19), 'Y');
    j.where((x, y) => wool(x, y) && y >= 15 && y <= 17 && ((x + 40) % 4 === 0 ? y === 15 : (x + 40) % 4 === 2 ? y === 17 : y === 16), 'W');
    j.heart(19.5, 22, 8, 'W').px('Y', [13, 23], [26, 23], [14, 28], [25, 28], [13, 27], [26, 27]);
    // ribbed hem, cuffs and roll neck
    j.where((x, y) => wool(x, y) && x >= 11 && x <= 28 && y >= 32, 'W').where((x, y) => j.get(x, y) === 'W' && y >= 32 && x % 2 === 0, 'S');
    j.where((x, y) => wool(x, y) && x >= 11 && x <= 28 && y === 31, 'U');
    const along = (x, y) => { const xx = x < 20 ? x : 39 - x; return xx < 11 ? (xx - 6) * -0.333 + (y - 12) * 0.943 : 0; };
    const across = (x, y) => { const xx = x < 20 ? x : 39 - x; return xx * 0.943 + y * 0.333; };
    j.where((x, y) => wool(x, y) && along(x, y) > 13.3, 'W').where((x, y) => j.get(x, y) === 'W' && along(x, y) > 13.3 && mod(Math.floor(across(x, y)), 2) === 0, 'S');
    j.where((x, y) => wool(x, y) && along(x, y) > 12.3, 'U');
    j.px('M', [7, 13], [8, 12], [6, 14], [6, 15], [5, 17], [13, 11], [14, 10], [31, 12], [30, 11]);
    const neck = part().rrect(15, 5, 24, 10, 2, 'W').outline();
    neck.where((x, y) => neck.get(x, y) === 'W' && x % 2 === 0 && y >= 7, 'S').ell(19.5, 6, 3.6, 1.3, 'U');
    return s.draw(peg).draw(j.shift(0, 1)).draw(neck.shift(0, 1));
  }],

  ['mushroom night light', () => {
    const s = scene(S, S, 'U').circ(19.5, 17, 18.5, 'P');
    s.px('W', [2, 3], [36, 2], [1, 28], [38, 29], [2, 31], [37, 32]);
    s.px('Y', [19, 1], [20, 1], [19, 2], [20, 2], [7, 4], [8, 5], [32, 4], [31, 5], [1, 13], [2, 13], [37, 13], [38, 13], [4, 24], [5, 23], [35, 24], [34, 23]);
    s.band(34, 39, 'N').band(34, 34, 'A');
    const base = part().rrect(11, 31, 28, 33, 1, 'N').outline().rect(12, 31, 27, 31, 'A').px('R', [25, 32], [26, 32]);
    const cable = part().curve([29, 33], [34, 33], [39, 36], 'K');
    const stem = part().ell(19.5, 26, 7.5, 5.5, 'W').rect(14, 17, 25, 26, 'W').outline();
    stem.shade('W', 'Y', { depth: 2 }).face(19.5, 24, { gap: 5, eyes: 'shut', mouth: 'smile', blush: 'M' });
    const cap = part().where((x, y) => y <= 18 && ((x - 19.5) / 15) ** 2 + ((y - 18) / 13) ** 2 <= 1, 'R').ell(19.5, 18, 15, 2.4, 'R').outline();
    cap.shade('R', 'U', { depth: 2 });
    inlay(cap, ['R'], (t) => t.arc(19.5, 18, 12.4, 10.4, 196, 236, 'M', 1));
    inlay(cap, ['R', 'U', 'M'], (t) => t.circ(13, 11, 2.6, 'W').circ(22.5, 8.5, 2.2, 'W').circ(29.5, 14.5, 1.9, 'W').circ(19, 15.5, 1.3, 'W').circ(25, 17.5, 1.2, 'W'));
    return s.draw(cable).draw(base).draw(stem).draw(cap);
  }],

  ['ball of wool', () => {
    const s = scene(S, S, 'Y').dots('W', 8, 8, { x0: 4, y0: 3, y1: 30 });
    s.band(34, 39, 'N').band(34, 34, 'A').rect(6, 35, 22, 35, 'U');
    // the knitting, hanging from its needle
    const knit = part().rect(22, 12, 34, 29, 'C');
    knit.where((x, y) => knit.get(x, y) === 'C' && y >= 13 && mod(x - y, 3) === 0 && y % 2 === 0, 'B');
    knit.where((x, y) => knit.get(x, y) === 'C' && y >= 13 && mod(x - y, 3) === 2 && y % 2 === 1, 'B');
    knit.rect(22, 17, 34, 18, 'W').rect(22, 23, 34, 24, 'W');
    capsule(knit, 19, 9.5, 36, 9.5, 0.8, 'A');
    knit.px('A', [18, 10]);
    for (let x = 22; x <= 34; x += 2) knit.px('C', [x, 8], [x, 9], [x, 10], [x, 11]);
    knit.outline();
    const knob = part().circ(37, 9.5, 1.9, 'R').outline().px('M', [36, 9]);
    // the other needle, stuck into the ball
    const n2 = part();
    capsule(n2, 4, 5, 14, 20, 0.8, 'A');
    n2.outline();
    const knob2 = part().circ(3.5, 4.5, 1.9, 'R').outline().px('M', [3, 4]);
    // the ball: a band of wool wound across the middle, more wound the other way behind it
    const cx = 12.5, cy = 23.5, R = 10.5;
    const ball = part().circ(cx, cy, R, 'M').outline();
    ball.edge('M', 'U', 'br', { depth: 2, against: 'K' });
    const rot = (x, y, deg) => { const a = (deg * Math.PI) / 180, dx = x - cx, dy = y - cy; return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)]; };
    const lens = (x, y) => { const [u, v] = rot(x, y, -35); return (u / R) ** 2 + (v / 4.6) ** 2 <= 1; };
    ball.where((x, y) => {
      const c = ball.get(x, y);
      if ((c !== 'M' && c !== 'U') || lens(x, y)) return false;
      const [, v] = rot(x, y, -35);
      const [, w] = rot(x, y, v < 0 ? 62 : 8);
      return mod(Math.round(w), 3) === 0;
    }, 'R');
    inlay(ball, ['M', 'U', 'R'], (t) => { for (const ry of [4.6, 1.6]) rarc(t, cx, cy, R, ry, 0, 360, -35, 'R'); });
    ball.px('W', [6, 17], [7, 16], [5, 19]);
    // the loose end, trailing over the table
    const yarn = part().curve([19, 33], [25, 38], [31, 36], 'M').curve([31, 36], [35, 34], [38, 37], 'M');
    return s.draw(knit).draw(knob).draw(n2).draw(knob2).draw(yarn).draw(ball);
  }],

  ['books and a mug', () => {
    const s = scene(S, S, 'P');
    s.twinkle(5, 6, 'M').twinkle(34, 9, 'M').px('M', [30, 2], [8, 12], [3, 19], [36, 17], [28, 6], [10, 2]);
    s.band(37, 39, 'N').band(37, 37, 'A');
    const b1 = book(4, 30, 35, 35, 'R', 'U', 'l', 'Y');
    const b2 = book(7, 23, 33, 28, 'B', 'V', 'r', 'W');
    const b3 = book(6, 16, 31, 21, 'Y', 'O', 'l', 'R');
    const mug = part().rrect(11, 5, 23, 14, 2, 'W').circ(25.5, 9.5, 3.7, 'W').circ(25.5, 9.5, 1.8, '.').rrect(11, 5, 23, 14, 2, 'W').outline();
    mug.shade('W', 'S').ell(17, 5.7, 5, 0.9, 'N').rect(12, 13, 22, 13, 'R');
    mug.face(17, 9, { gap: 4, eyes: 'shut', mouth: 'smile', blush: 'M' });
    const steam = part().curve([14, 3], [12, 1], [15, 0], 'W').curve([19, 3], [17, 1], [20, 0], 'W');
    return s.draw(b1).draw(b2).draw(b3).draw(mug).draw(steam);
  }],

  ['round door', () => {
    const s = scene(S, S, 'C');
    s.cloud(7, 7, 11, 'W').circ(31.5, 2, 1.8, 'W').circ(34.5, 0.5, 1.5, 'W');
    const chimney = part().rect(28, 5, 31, 13, 'N').rect(27, 4, 32, 5, 'A').outline().px('A', [28, 7], [29, 7], [30, 10], [31, 10]);
    const hill = part().ell(19.5, 33, 26, 25, 'G').outline();
    for (const [x, y] of [[4, 20], [34, 21], [10, 13], [2, 29], [36, 30], [24, 11], [15, 10]]) hill.px('D', [x, y], [x + 1, y - 1], [x + 2, y]);
    // flowers either side
    for (const [x, y, c] of [[4, 34, 'M'], [35, 35, 'W'], [3, 25, 'W'], [36, 26, 'M']]) hill.px(c, [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).px('Y', [x, y]);
    const stones = part().circ(19.5, 25, 12.2, 'S').outline();
    stones.shade('S', 'V', { depth: 1 });
    for (let a = 15; a < 360; a += 30) {
      const r = (a * Math.PI) / 180;
      stones.line(19.5 + Math.cos(r) * 10.6, 25 + Math.sin(r) * 10.6, 19.5 + Math.cos(r) * 12.4, 25 + Math.sin(r) * 12.4, 'K');
    }
    stones.px('W', [11, 17], [10, 18], [15, 14], [16, 14]);
    const door = part().circ(19.5, 25, 9.5, 'R').outline();
    door.shade('R', 'U', { depth: 2 });
    inlay(door, ['R', 'U'], (t) => t.rect(14, 14, 14, 36, 'U').rect(25, 14, 25, 36, 'U').arc(19.5, 25, 7.4, 7.4, 195, 250, 'M'));
    inlay(door, ['R', 'U'], (t) => t.rect(10, 20, 13, 20, 'K').rect(10, 30, 13, 30, 'K'));
    const knob = part().circ(19.5, 25, 1.6, 'Y').outline().px('W', [19, 24]);
    const step = part().rect(11, 38, 28, 39, 'A').outline().px('.', [10, 39], [29, 39]).rect(11, 39, 28, 39, 'N');
    return s.draw(chimney).draw(hill).draw(step).draw(stones).draw(door).draw(knob);
  }],

  ['umbrella in the rain', () => {
    const s = scene(S, S, 'B');
    rain(s, 'C', 'B', { x0: 2, y0: 1, y1: 32, sx: 7, sy: 6 });
    s.band(34, 39, 'V').ell(19.5, 36.5, 15, 2.3, 'C').ell(19.5, 36.5, 15, 2.3, 'C');
    s.rect(9, 37, 13, 37, 'W').rect(25, 36, 30, 36, 'W').px('C', [2, 36], [3, 36], [36, 38], [37, 38]);
    // a yellow mac and two red wellies
    const mac = part().poly([[13, 20], [26, 20], [28, 28], [11, 28]], 'M').outline();
    mac.shade('M', 'U', { depth: 2 });
    const boots = part().rect(13, 29, 17, 34, 'R').rect(10, 32, 17, 35, 'R').mirror(19.5).outline();
    boots.shade('R', 'U').rect(13, 29, 17, 29, 'M').rect(22, 29, 26, 29, 'M').px('W', [11, 33], [23, 33]);
    const tip = part().rect(19, 2, 20, 5, 'R').outline().px('M', [19, 2]);
    const brolly = part().where((x, y) => y <= 21 && ((x - 19.5) / 17.5) ** 2 + ((y - 21) / 15.5) ** 2 <= 1, 'Y');
    for (let k = 0; k < 4; k++) brolly.circ(6.4 + k * 8.75, 23.2, 4.5, '.');
    brolly.outline();
    brolly.shade('Y', 'O', { depth: 2 });
    inlay(brolly, ['Y', 'O'], (t) => t.curve([19.5, 6], [11, 9], [11, 20], 'O').curve([19.5, 6], [28, 9], [28, 20], 'O').line(19.5, 6, 19.5, 20, 'O'));
    inlay(brolly, ['Y'], (t) => t.arc(19.5, 21, 14.5, 12.5, 200, 238, 'W', 1));
    s.draw(mac).draw(boots).draw(tip).draw(brolly);
    // splashes bouncing off the top
    return s.px('W', [10, 5], [8, 7], [29, 5], [31, 7], [24, 3], [15, 3]);
  }],

  ['birdhouse', () => {
    const s = scene(S, S, 'C');
    s.cloud(6, 24, 11, 'W').cloud(34, 12, 10, 'W');
    s.band(36, 39, 'G');
    for (const x of [2, 7, 12, 27, 32, 37]) s.px('D', [x, 36], [x + 1, 37], [x - 1, 37]);
    s.px('M', [5, 35], [30, 35]).px('Y', [10, 35], [35, 35]).px('G', [5, 36], [30, 36], [10, 36], [35, 36]);
    const pole = part().rect(18, 34, 21, 39, 'N').outline().rect(21, 34, 21, 39, 'U').px('.', [17, 39], [22, 39]);
    const floor = part().rect(6, 32, 33, 33, 'N').outline().rect(7, 32, 32, 32, 'A');
    const body = part().poly([[9, 31], [9, 13], [19.5, 4], [30, 13], [30, 31]], 'A').outline();
    body.shade('A', 'N', { depth: 1 }).rect(14, 23, 14, 30, 'N').rect(25, 24, 25, 30, 'N').px('N', [14, 12], [14, 13], [25, 12], [25, 13]);
    // the doorway, and somebody shy inside
    const hole = (x, y) => (x - 19.5) ** 2 + (y - 18) ** 2 <= 5.7 ** 2;
    body.circ(19.5, 18, 6.7, 'K').circ(19.5, 18, 5.7, 'U');
    body.where((x, y) => hole(x, y) && (x - 19.5) ** 2 + (y - 21.5) ** 2 <= 5.4 ** 2, 'Y');
    body.where((x, y) => body.get(x, y) === 'U' && body.get(x, y + 1) === 'Y', 'K');
    body.rect(16, 19, 17, 20, 'K').rect(22, 19, 23, 20, 'K').px('W', [16, 19], [22, 19]).px('M', [15, 22], [16, 22], [23, 22], [24, 22]);
    body.px('Y', [19, 16], [20, 15], [20, 16]);
    body.rows(18, 9, ['M.M', 'MMM', '.M.']);
    const beak = part().rows(18, 21, ['OOOO', '.OO.']).outline();
    const peg = part().rect(18, 27, 21, 28, 'A').outline().rect(18, 28, 21, 28, 'N');
    const fly = part().rows(33, 21, ['M.M', 'MKM', 'M.M']);
    const roof = part().poly([[19.5, 0.6], [2, 14], [4.5, 17.4], [19.5, 5.6]], 'P').mirror(19.5).outline();
    roof.shade('P', 'V', { depth: 1 }).px('M', [16, 4], [14, 6], [12, 8], [10, 9], [8, 11], [17, 3]);
    return s.draw(pole).draw(floor).draw(body).draw(peg).draw(beak).draw(roof).draw(fly).px('M', [3, 29], [5, 29], [3, 30], [5, 30], [3, 31], [5, 31]).px('K', [4, 30]);
  }],

  ['glowing tent', () => {
    const s = scene(S, S, 'V');
    s.sprinkle('W', 14, 5, { y0: 0, y1: 18 }).twinkle(5, 5, 'W').twinkle(24, 3, 'W');
    s.circ(33, 6, 4.2, 'W').circ(31.2, 5, 3.8, 'V');
    // pines, the hill and the lit grass
    for (const [cx, top] of [[3, 14], [9, 18], [37, 16]]) for (let k = 0; k < 3; k++) s.poly([[cx, top + k * 4], [cx - 3 - k, top + 5 + k * 4], [cx + 3 + k, top + 5 + k * 4]], 'D');
    s.band(31, 39, 'D').ell(17, 35.5, 16, 3.4, 'G').ell(17, 35.5, 9, 1.6, 'Y');
    s.px('G', [36, 34], [37, 33], [38, 34], [1, 38], [2, 37], [3, 38]);
    // the dark side of the tent, then the glowing front
    const side = part().poly([[17, 8], [25, 5], [38, 29], [32, 32]], 'R').outline();
    side.shade('R', 'U', { depth: 2 }).line(25, 7, 35, 27, 'U');
    const front = part().poly([[17, 8], [32, 32], [2, 32]], 'O').outline();
    front.poly([[17, 14], [26, 31], [8, 31]], 'Y').poly([[17, 19], [22, 32], [12, 32]], 'W');
    front.line(17, 9, 17, 18, 'K').line(17, 19, 11, 32, 'K').line(17, 19, 23, 32, 'K');
    // somebody is in there
    front.rows(14, 25, ['.KK.KK.', 'KKKKKKK', 'KYKKKYK', 'KKKKKKK', 'KKKKKKK', 'KKKKKKK', 'KKKKKKK']);
    const pole = part().rect(17, 5, 17, 7, 'K');
    const ropes = part().line(4, 29, 0, 34, 'K').line(34, 28, 39, 33, 'K');
    return s.draw(ropes).draw(side).draw(front).draw(pole).px('Y', [28, 14], [6, 22], [35, 22], [12, 12]);
  }],

  ['music box', () => {
    const s = scene(S, S, 'B').dots('C', 8, 8, { x0: 4, y0: 4, y1: 33 });
    s.band(36, 39, 'N').band(36, 36, 'A');
    const lid = part().rrect(2, 3, 29, 21, 2, 'M').outline();
    lid.shade('M', 'U').rrect(4, 5, 27, 20, 1, 'P').rrect(7, 6, 24, 19, 4, 'Y').rrect(8, 7, 23, 18, 3, 'C');
    lid.px('W', [10, 10], [11, 9], [12, 8], [10, 11], [21, 16], [22, 15], [22, 16]);
    const dancer = part().rows(10, 7, [
      '.....NN.....',
      '....NNNN....',
      '....NAAN....',
      '....AAAA....',
      '.....AA.....',
      '....RRRR....',
      '....RRRR....',
      '....RRRR....',
      '.WWWWWWWWWW.',
      'WWWWWWWWWWWW',
      '.WWWWWWWWWW.',
      '....A..A....',
      '....A..A....',
      '....M..M....',
    ]).outline();
    dancer.px('K', [14, 10], [17, 10]).px('S', [19, 17], [20, 17], [18, 17], [20, 16]);
    // arms held out and up
    dancer.px('A', [13, 12], [12, 11], [11, 10], [10, 9], [18, 12], [19, 11], [20, 10], [21, 9]).px('K', [12, 12], [11, 11], [10, 10], [19, 12], [20, 11], [21, 10]);
    const box = part().rrect(1, 22, 30, 33, 1, 'M').outline();
    box.shade('M', 'U', { depth: 2 }).rect(1, 22, 30, 23, 'Y').rect(1, 31, 28, 31, 'Y');
    box.heart(15.5, 25, 4, 'Y').px('K', [15, 27], [16, 27]);
    box.twinkle(7, 27, 'W').twinkle(24, 27, 'W');
    const feet = part().circ(5, 34.5, 1.5, 'Y').circ(26, 34.5, 1.5, 'Y').outline();
    const crank = part().rect(31, 27, 36, 28, 'S').rect(35, 24, 36, 28, 'S').outline();
    const knob = part().circ(35.5, 22.5, 1.9, 'R').outline().px('M', [35, 22]);
    const notes = part().rows(33, 2, ['..WWW', '..W..', '..W..', 'WWW..', 'WWW..']).rows(31, 10, ['..WWWWW', '..W...W', '..W...W', 'WWW.WWW', 'WWW.WWW']);
    return s.draw(lid).draw(dancer).draw(feet).draw(box).draw(crank).draw(knob).draw(notes);
  }],

  ['treehouse', () => {
    const s = scene(S, S, 'O').circ(6, 30, 9, 'Y');
    s.band(35, 39, 'G').band(35, 35, 'D');
    const tree = part().circ(9, 10, 8, 'G').circ(20, 7, 8, 'G').circ(31, 10, 8, 'G').circ(5, 18, 5.5, 'G').circ(34, 18, 5.5, 'G').ell(19.5, 15, 13, 9, 'G').outline();
    tree.shade('G', 'D', { depth: 2 });
    tree.px('D', [6, 6], [7, 5], [8, 6], [30, 5], [31, 4], [32, 5], [3, 15], [4, 14], [5, 15], [34, 14], [35, 13], [36, 14]);
    const trunk = part().poly([[16, 20], [23, 20], [24, 32], [27, 37], [12, 37], [15, 32]], 'N').outline();
    trunk.rect(17, 28, 17, 35, 'A').px('A', [16, 36]).px('K', [20, 31], [21, 32], [20, 33]);
    const struts = part().poly([[7, 28], [10, 28], [16, 32], [16, 34]], 'N').poly([[32, 28], [29, 28], [23, 32], [23, 34]], 'N').outline();
    // rope ladder
    const ladder = part().rect(29, 28, 29, 36, 'K').rect(34, 28, 34, 36, 'K');
    for (let y = 30; y <= 36; y += 2) ladder.rect(30, y, 33, y, 'A');
    const deck = part().rect(5, 26, 34, 27, 'N').outline().rect(5, 26, 34, 26, 'A');
    const house = part().rect(9, 13, 30, 25, 'A').outline();
    house.rect(9, 17, 30, 17, 'N').rect(9, 21, 30, 21, 'N').rect(29, 13, 30, 25, 'N');
    house.rect(11, 15, 18, 22, 'K').rect(12, 16, 17, 21, 'Y').rect(14, 16, 15, 21, 'K').rect(12, 18, 17, 19, 'K').rect(14, 16, 14, 21, 'Y').rect(12, 18, 17, 18, 'Y').px('W', [12, 16], [13, 16]);
    house.rect(21, 16, 27, 25, 'K').rect(22, 17, 26, 25, 'N').px('Y', [25, 21]).rect(22, 17, 26, 17, 'U');
    const roof = part().poly([[19.5, 3], [34, 13], [5, 13]], 'R').outline();
    roof.shade('R', 'U', { depth: 2 }).px('M', [18, 5], [17, 6], [16, 6], [15, 7], [14, 8], [13, 8], [12, 9], [11, 10]);
    const flag = part().rect(19, 0, 19, 2, 'K').rows(20, 0, ['WW.', 'WWW', 'WW.']);
    return s.draw(tree).draw(struts).draw(trunk).draw(ladder).draw(deck).draw(house).draw(roof).draw(flag);
  }],

  ['sleeping bag', () => {
    const s = scene(S, S, 'B');
    s.sprinkle('W', 14, 3, { y0: 0, y1: 13 });
    s.star(7, 6, 3, 'Y').star(21, 4, 2.2, 'Y').twinkle(14, 11, 'W').twinkle(28, 14, 'W').line(17, 15, 22, 12, 'W').px('Y', [23, 11], [24, 11], [23, 12]);
    s.circ(33, 6, 4.6, 'W').circ(31, 5, 4.2, 'B');
    // far hills, then the meadow
    s.ell(7, 21, 13, 5, 'V').ell(30, 21, 14, 4, 'V');
    s.band(20, 39, 'G').band(20, 20, 'D');
    for (const [x, y] of [[3, 38], [14, 39], [26, 38], [35, 39], [35, 23], [22, 23], [29, 22]]) s.px('D', [x, y], [x + 1, y - 1], [x + 2, y]);
    s.ell(22, 36, 17, 1.8, 'D');
    const pillow = part().rrect(1, 20, 17, 33, 4, 'W').outline();
    pillow.shade('W', 'S', { depth: 1 }).px('S', [3, 23], [4, 22]);
    // the bag: fat at the shoulders, narrower at the toes
    const bag = part().where((x, y) => {
      const t = Math.max(0, Math.min(1, (x - 12) / 21)), r = 7.6 - t * 2.2;
      return Math.hypot(x - (12 + t * 21), y - (27 + t * 2)) <= r;
    }, 'P').outline();
    bag.shade('P', 'V', { depth: 2 });
    inlay(bag, ['P', 'V'], (t) => { for (const x of [21, 26, 31, 35]) t.arc(x - 10, 28.5, 10, 12, -60, 60, 'V'); });
    inlay(bag, ['P'], (t) => t.line(20, 22, 33, 25, 'M'));
    // the turned-down top, and a sleepy head
    bag.ell(13.5, 27, 5.4, 7, 'Y').ell(11, 27, 5, 6, 'K');
    const head = part().circ(9.5, 26.5, 4.7, 'A').outline();
    head.rect(5, 22, 13, 23, 'N').px('N', [5, 24], [6, 24], [13, 24], [14, 24], [5, 25], [7, 21], [8, 21], [10, 21], [11, 21], [9, 24]);
    head.px('K', [6, 27], [7, 26], [8, 27], [11, 27], [12, 26], [13, 27], [9, 29], [10, 29]).px('M', [6, 29], [7, 29], [12, 29], [13, 29]);
    return s.draw(pillow).draw(bag).draw(head);
  }],

  ['blanket fort', () => {
    const s = scene(S, S, 'A').dots('W', 8, 8, { x0: 3, y0: 2, y1: 30 });
    s.band(33, 39, 'N').band(33, 33, 'K');
    for (const x of [7, 19, 31]) s.rect(x, 34, x, 39, 'K');
    // the chairs that hold it up
    const chairs = part().rect(7, 2, 8, 34, 'N').rect(3, 26, 4, 35, 'N').circ(7.5, 2.5, 1.6, 'N').mirror(19.5).outline();
    chairs.px('A', [7, 2], [31, 2]);
    // fairy lights slung between them
    const lights = part().curve([9, 3], [19.5, 9], [30, 3], 'K');
    for (const [x, y, c] of [[11, 5, 'Y'], [14, 6, 'C'], [17, 7, 'Y'], [22, 7, 'C'], [25, 6, 'Y'], [28, 5, 'C']]) lights.px(c, [x, y], [x, y + 1]);
    // inside: dark and snug
    const den = part().poly([[19.5, 11], [8, 33], [31, 33]], 'U');
    const bear = part().circ(19.5, 23.5, 3.6, 'N').circ(16.5, 20.5, 1.4, 'N').circ(22.5, 20.5, 1.4, 'N').ell(19.5, 30.5, 4.6, 3.6, 'N').outline();
    bear.ell(19.5, 25, 1.6, 1.2, 'A').px('K', [19, 24], [20, 24], [17, 23], [22, 23]).ell(19.5, 31, 2.4, 2, 'A').px('A', [16, 20], [22, 20]);
    const lamp = part().rows(18, 14, ['.YY.', 'YWWY', 'YWWY', '.YY.']).px('K', [19, 12], [19, 13], [20, 12], [20, 13]);
    // two blankets, pegged together at the top
    const left = part().poly([[2, 31], [3, 9], [7, 5], [13, 8], [19.4, 11], [19.4, 13], [9, 32]], 'M').outline();
    left.shade('M', 'U');
    inlay(left, ['M'], (t) => t.dots('W', 5, 5, { x0: 4, y0: 9 }));
    left.line(7, 7, 5, 30, 'U');
    const right = part().poly([[37, 31], [36, 9], [32, 5], [26, 8], [19.6, 11], [19.6, 13], [30, 32]], 'C').outline();
    right.shade('C', 'B');
    right.where((x, y) => right.get(x, y) === 'C' && mod(x + y, 5) === 0, 'B');
    right.line(32, 7, 34, 30, 'B');
    const peg = part().rect(19, 9, 20, 13, 'Y').outline().px('O', [20, 12], [20, 13]);
    // and a flag, because it is a fort
    const flag = part().rect(19, 1, 19, 7, 'K').rows(20, 1, ['RR..', 'RRRR', 'RR..']);
    // cushions spilling out of the door
    const c1 = part().rrect(3, 30, 12, 36, 2, 'W').outline();
    c1.shade('W', 'S').px('S', [7, 33]);
    const c2 = part().rrect(27, 31, 36, 37, 2, 'Y').outline();
    c2.shade('Y', 'O').px('O', [31, 34], [32, 34]);
    return s.draw(chairs).draw(lights).draw(den).draw(lamp).draw(bear).draw(left).draw(right).draw(flag).draw(peg).draw(c1).draw(c2);
  }],

  ['window seat', () => {
    const s = scene(S, S, 'A');
    // the window and the rain outside
    const win = part().rect(6, 4, 33, 25, 'B').outline('W').outline();
    rain(win, 'C', 'B', { x0: 8, y0: 5, y1: 21, sx: 4, sy: 5 });
    win.where((x, y) => win.get(x, y) === 'B' && y >= 22 - (Math.abs(x - 12) < 5 ? 2 : 0) - (Math.abs(x - 28) < 4 ? 3 : 0), 'V');
    win.rect(19, 4, 20, 25, 'W').rect(6, 14, 33, 14, 'W').px('W', [8, 7], [9, 6], [22, 17], [23, 16]);
    const rod = part().rect(1, 1, 38, 1, 'N').outline().px('A', [1, 1], [38, 1]);
    const drape = part().poly([[2, 3], [8, 3], [7, 11], [4, 19], [5, 27], [2, 27]], 'G').mirror(19.5).outline();
    drape.shade('G', 'D').rect(4, 4, 4, 17, 'D').rect(35, 4, 35, 17, 'D').rect(6, 4, 6, 10, 'D').rect(33, 4, 33, 10, 'D');
    drape.rect(3, 19, 4, 19, 'Y').rect(35, 19, 36, 19, 'Y');
    // the seat
    const bench = part().rect(1, 32, 38, 39, 'N').outline().rect(1, 32, 38, 32, 'A');
    bench.rect(19, 34, 20, 39, 'K').rect(2, 35, 17, 35, 'A').rect(22, 35, 37, 35, 'A').px('Y', [16, 37], [23, 37], [16, 38], [23, 38]);
    const pad = part().rrect(2, 28, 37, 31, 1, 'M').outline();
    pad.shade('M', 'U');
    const pillow = part().rrect(4, 20, 11, 27, 2, 'Y').outline();
    pillow.shade('Y', 'O').px('O', [7, 23], [8, 24]).px('W', [5, 21]);
    const pillow2 = part().rrect(28, 20, 35, 27, 2, 'C').outline();
    pillow2.shade('C', 'B').px('W', [30, 22], [32, 24], [30, 25], [33, 22]);
    // a cat watching the rain
    const cat = part().ell(19.5, 22.5, 5, 5.5, 'O').circ(19.5, 14, 3.7, 'O').poly([[16, 12], [16, 8], [19, 11]], 'O').poly([[23, 12], [23, 8], [20, 11]], 'O');
    cat.curve([23, 26], [28, 27], [26.5, 22], 'O', 2).outline();
    cat.shade('O', 'N').px('N', [18, 14], [19, 14], [20, 14], [21, 14], [17, 20], [18, 20], [21, 20], [22, 20], [17, 23], [18, 23], [21, 23], [22, 23]).px('M', [16, 10], [23, 10]);
    return s.draw(win).draw(rod).draw(drape).draw(bench).draw(pad).draw(pillow).draw(pillow2).draw(cat);
  }],

  ['reading nook', () => {
    const s = scene(S, S, 'G');
    for (let x = 1; x < S; x += 5) s.rect(x, 0, x, 36, 'D');
    s.band(37, 39, 'N').band(37, 37, 'K');
    // the alcove: a white arch with a warm wall inside
    const inside = (x, y) => (y >= 15 && y <= 36 && x >= 5 && x <= 34) || (y < 15 && ((x - 19.5) / 14.6) ** 2 + ((y - 15) / 11.6) ** 2 <= 1);
    const arch = part().ell(19.5, 15, 16.6, 13.6, 'W').rect(3, 15, 36, 36, 'W').outline();
    arch.where(inside, 'A').where((x, y) => arch.get(x, y) === 'W' && (inside(x - 1, y) || inside(x, y - 1)) , 'S');
    arch.where((x, y) => inside(x, y) && (!inside(x - 1, y) || !inside(x, y - 1)), 'N');
    // a shelf of books
    arch.rect(5, 14, 34, 15, 'N').rect(5, 16, 34, 16, 'K');
    const spines = [[7, 4, 'B'], [10, 6, 'R'], [13, 7, 'Y'], [16, 9, 'C'], [19, 8, 'R'], [22, 9, 'B'], [25, 7, 'Y'], [28, 6, 'C'], [31, 4, 'R']];
    for (const [x, h, c] of spines) arch.rect(x, 14 - h, x + 2, 13, c).rect(x + 2, 14 - h, x + 2, 13, 'K').px('W', [x, 12 - Math.min(h - 3, 3)], [x + 1, 12 - Math.min(h - 3, 3)]);
    // the seat and its cushions
    const seat = part().rect(5, 30, 34, 32, 'M').outline();
    seat.rect(5, 32, 34, 32, 'U').rect(5, 33, 34, 36, 'N').rect(5, 33, 34, 33, 'K').rect(18, 35, 21, 35, 'Y');
    const cl = part().rrect(6, 19, 15, 29, 3, 'C').outline();
    cl.shade('C', 'B', { depth: 1 }).rect(8, 22, 13, 22, 'W').rect(8, 25, 13, 25, 'W');
    const cr = part().rrect(24, 19, 33, 29, 3, 'Y').outline();
    cr.shade('Y', 'N', { depth: 1 }).px('R', [28, 23], [29, 24], [28, 25], [27, 24]);
    // a book left open, face down, waiting
    const bk = part().poly([[13, 29], [19.5, 22], [26, 29]], 'R').outline();
    bk.line(19.5, 23, 25, 29, 'U').px('U', [24, 29], [23, 29]).rect(14, 29, 18, 29, 'W').rect(21, 29, 25, 29, 'W').px('M', [18, 25], [17, 26], [16, 27]);
    // a little lamp glowing on the wall
    arch.rows(18, 17, ['.KK.', 'YWWY', '.YY.']);
    return s.draw(arch).draw(seat).draw(cl).draw(cr).draw(bk);
  }],

  ['gecko curled up', () => {
    const s = scene(S, S, 'A').dots('W', 8, 8, { x0: 3, y0: 3, y1: 32 });
    s.band(36, 39, 'W').ell(20, 38.2, 15, 1.2, 'S');
    // tie-dye: bands of colour swirling out from the middle of him
    const hue = ['C', 'G', 'C', 'P', 'G', 'P'];
    const tint = (x, y, turn = 0, wide = 4.4) => {
      const dx = x - 18, dy = y - 26, v = (Math.atan2(dy, dx) / (2 * Math.PI)) * hue.length + Math.hypot(dx, dy) / wide + turn;
      return hue[mod(Math.floor(v), hue.length)];
    };
    const dye = (l, turn = 0, wide = 4.4) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.g[y][x] === 'x') l.g[y][x] = tint(x, y, turn, wide); return l; };
    const rim = (l) => l.edge('C', 'B', 'br', { against: 'K' }).edge('G', 'D', 'br', { against: 'K' }).edge('P', 'B', 'br', { against: 'K' });
    // the ball of him, with two eye bumps on top
    const body = part().ell(19.5, 24, 15.2, 13, 'x').circ(11.5, 12, 6, 'x').circ(27.5, 12, 6, 'x').ell(19.5, 16, 14, 6, 'x').outline();
    rim(dye(body));
    body.ell(19.5, 30.5, 6, 5.5, 'W');
    // two worried eyes, lids drooping at the outside
    const eye = (x, y) => Math.hypot((x < 20 ? x : 39 - x) - 11.5, y - 12) <= 6;
    const lid = (x, y) => y - (13 - ((x < 20 ? x : 39 - x) - 5) * 0.5);
    body.where((x, y) => eye(x, y) && body.get(x, y) !== 'K' && lid(x, y) >= 0.5, 'W');
    body.where((x, y) => eye(x, y) && body.get(x, y) !== 'K' && Math.abs(lid(x, y)) < 0.5, 'K');
    body.arc(11.5, 12, 6.5, 6.5, 0, 150, 'K').arc(27.5, 12, 6.5, 6.5, 30, 180, 'K');
    body.circ(12.5, 14, 2.4, 'K').circ(26.5, 14, 2.4, 'K').px('W', [11, 13], [12, 13], [11, 14], [25, 13], [26, 13], [25, 14]);
    body.ell(6.5, 21, 2.2, 1.3, 'M').ell(32.5, 21, 2.2, 1.3, 'M').px('W', [8, 8], [9, 7], [24, 8], [25, 7]);
    const feet = part().ell(12, 35.6, 6, 2.5, 'x').mirror(19.5).outline();
    dye(feet, 2, 9);
    feet.px('K', [9, 37], [9, 38], [12, 37], [12, 38], [30, 37], [30, 38], [27, 37], [27, 38]);
    // paws up over his mouth, pressed together
    const paw = () => {
      const a = part();
      capsule(a, 7.5, 29.5, 14, 23.5, 2.6, 'x');
      return a.ell(14.5, 23, 4, 3.2, 'x').circ(11.3, 20.6, 1.6, 'x').circ(14.3, 19.4, 1.6, 'x').circ(17.3, 20.2, 1.6, 'x');
    };
    const left = paw().outline(), right = paw().flipX().shift(-1, 0).outline();
    rim(dye(left, 3, 9)).px('W', [11, 20], [14, 19], [17, 20]);
    rim(dye(right, 3, 9)).px('W', [21, 20], [24, 19], [27, 20]);
    for (const l of [body, feet, left, right]) s.draw(l, 0, -1);
    // a little shiver
    return s.px('N', [1, 17], [2, 18], [2, 19], [1, 20], [38, 17], [37, 18], [37, 19], [38, 20], [1, 25], [2, 26], [1, 27], [38, 25], [37, 26], [38, 27]);
  }],
];
