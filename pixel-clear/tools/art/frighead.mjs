// Frighead: gadgets for talking, listening and looking. 28 x 28.
import { scene, layer } from './draw.mjs';

const S = 28;
const part = () => layer(S, S);
const rad = (deg) => (deg * Math.PI) / 180;

// An ellipse turned by `deg` degrees (clockwise on screen).
const rell = (l, cx, cy, rx, ry, deg, c) => {
  const co = Math.cos(rad(deg)), si = Math.sin(rad(deg));
  return l.where((x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * co + dy * si, v = -dx * si + dy * co;
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
  }, c);
};

// A sausage: everything within r of the line from (x0, y0) to (x1, y1).
const capsule = (l, x0, y0, x1, y1, r, c) => l.where((x, y) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r;
}, c);

// A tin can lying on its side with its open end to the left, top left of the body at (x0, y0).
const tinCan = (x0, y0, label, labelLo) => {
  const can = part().rect(x0 + 1, y0, x0 + 9, y0 + 10, 'S').ell(x0 + 1.5, y0 + 5, 2.6, 5.4, 'S').outline();
  can.rect(x0 + 5, y0, x0 + 8, y0 + 10, label);
  can.rect(x0 + 2, y0 + 1, x0 + 9, y0 + 1, 'W').rect(x0 + 2, y0 + 9, x0 + 9, y0 + 10, 'V');
  can.rect(x0 + 5, y0 + 9, x0 + 8, y0 + 10, labelLo).rect(x0 + 5, y0 + 1, x0 + 8, y0 + 1, 'W');
  can.ell(x0 + 1.5, y0 + 5, 2.6, 5.4, 'W').ell(x0 + 1.7, y0 + 5, 1.6, 4.2, 'K');
  return can;
};

export const pictures = [
  ['walkie-talkie', () => {
    const s = scene(S, S, 'B');
    s.arc(11, 3, 4, 4, -50, 50, 'C').arc(11, 3, 7.5, 7.5, -42, 42, 'C').arc(11, 3, 11, 11, -30, 34, 'C');
    s.px('C', [2, 3], [3, 22], [25, 24], [1, 12], [25, 14]);
    const aerial = part().rect(8, 2, 9, 10, 'S').outline();
    aerial.px('W', [8, 2], [8, 3]).px('V', [9, 6], [9, 7], [9, 8], [9, 9]);
    const knob = part().rect(15, 7, 19, 10, 'S').outline();
    knob.px('W', [15, 7], [16, 7]).px('V', [19, 8], [17, 8]);
    const ptt = part().rect(3, 13, 6, 18, 'Y').outline();
    const body = part().rrect(6, 10, 21, 25, 2, 'O').outline();
    body.shade('O', 'R').rect(7, 25, 20, 25, 'R').glint(7, 11, 'Y', 2);
    body.rect(8, 12, 19, 16, 'K').rect(9, 13, 18, 13, 'S').rect(9, 15, 18, 15, 'S');
    body.rect(8, 18, 15, 22, 'K').rect(9, 19, 14, 21, 'C').px('W', [9, 19], [10, 19], [9, 20]);
    body.rect(17, 18, 19, 19, 'Y').rect(17, 21, 19, 22, 'W');
    return s.draw(aerial).draw(knob).draw(ptt).draw(body);
  }],

  ['radio', () => {
    const s = scene(S, S, 'A').dots('W', 7, 6, { x0: 3, y0: 2, y1: 20 }).band(23, 27, 'N').band(23, 23, 'K');
    s.rows(2, 2, ['..U.', '..UU', '..U.', '.UU.', 'UUU.', '.U..']).rows(9, 0, ['..U.', '..UU', '..U.', '.UU.', 'UUU.', '.U..']);
    const aerial = part().line(19, 9, 25, 3, 'S').rect(25, 1, 26, 2, 'S').outline();
    const handle = part().arc(11.5, 10, 6.5, 4, 180, 360, 'S', 2).outline();
    const feet = part().rect(5, 24, 7, 25, 'K').rect(20, 24, 22, 25, 'K');
    const body = part().rrect(3, 10, 24, 23, 2, 'R').outline();
    body.shade('R', 'U').rect(4, 23, 23, 23, 'U').rect(5, 11, 13, 11, 'M');
    body.circ(9.5, 17, 5.2, 'K').circ(9.5, 17, 4.2, 'S').where((x, y) => body.get(x, y) === 'S' && x % 2 === 0 && y % 2 === 0, 'K');
    body.rect(16, 12, 23, 16, 'K').rect(17, 13, 22, 15, 'W').rect(20, 13, 20, 15, 'R').px('S', [17, 15], [18, 15], [22, 15], [22, 14]);
    body.rows(15, 18, ['.KKK.', 'KYYYK', 'KYYNK', 'KYNNK', '.KKK.']).rows(19, 18, ['.KKK.', 'KYYYK', 'KYYNK', 'KYNNK', '.KKK.']);
    return s.draw(feet).draw(handle).draw(aerial).draw(body);
  }],

  ['headphones', () => {
    const s = scene(S, S, 'Y').dots('W', 7, 7, { x0: 3, y0: 3 });
    const band = part().arc(13.5, 15, 9.5, 12, 180, 360, 'P', 3).outline();
    band.edge('P', 'V', 'br', { against: 'K' }).px('M', [8, 5], [9, 4], [10, 4], [11, 3]);
    const cups = part().rrect(2, 13, 6, 25, 2, 'P').rect(7, 15, 9, 23, 'S').mirror(13.5).outline();
    cups.shade('P', 'V').shade('S', 'V').px('M', [3, 15], [3, 16], [21, 15], [21, 16]).px('W', [7, 16], [18, 16]);
    const note = part().rows(10, 12, ['...OOOOO', '...OOOOO', '...O...O', '...O...O', '...O...O', '.OOO.OOO', 'OOOO.OOOO'.slice(0, 8), 'OOO..OOO'.slice(0, 8)]);
    note.rows(10, 17, ['.OOO.OOO', 'OOOOOOOO', '.OO..OO.']);
    return s.draw(note).draw(band).draw(cups);
  }],

  ['megaphone', () => {
    const s = scene(S, S, 'C').dots('W', 7, 6, { x0: 2, y0: 2 });
    const mouth = part().rect(2, 11, 5, 16, 'S').outline();
    mouth.rect(2, 15, 5, 16, 'V').px('W', [2, 11], [3, 11]);
    const grip = part().rect(9, 18, 11, 25, 'S').outline();
    grip.rect(11, 18, 11, 25, 'V');
    const cone = part().poly([[6, 11], [19, 5], [19, 22], [6, 16]], 'R').outline();
    cone.edge('R', 'U', 'b', { against: 'K' }).rect(10, 3, 12, 24, '.').where((x, y) => x >= 10 && x <= 12 && cone.get(x - 3, y) && cone.get(x + 3, y) && cone.get(x - 3, y) !== 'K', 'W');
    const bell = part().ell(21, 13.5, 3.2, 11, 'W').outline();
    bell.shade('W', 'S').ell(21, 13.5, 1.7, 8.6, 'U').ell(21.4, 13.5, 0.9, 6, 'K');
    s.px('Y', [26, 5], [27, 4], [26, 13], [27, 13], [26, 14], [27, 14], [26, 22], [27, 23]);
    return s.draw(mouth).draw(grip).draw(cone).draw(bell);
  }],

  ['tin can telephone', () => {
    const s = scene(S, S, 'P').dots('M', 7, 7, { x0: 3, y0: 3 });
    s.curve([13, 7], [24, 6], [16, 14], 'W').curve([16, 14], [5, 21], [14, 20], 'W');
    const a = tinCan(3, 2, 'R', 'U');
    const b = tinCan(3, 2, 'G', 'D').flipX().shift(0, 13);
    return s.draw(a).draw(b);
  }],

  ['mobile phone', () => {
    const s = scene(S, S, 'M').dots('W', 7, 7, { x0: 3, y0: 3 });
    s.px('W', [4, 10], [3, 11], [3, 12], [3, 13], [3, 14], [3, 15], [3, 16], [4, 17], [2, 7], [1, 8], [1, 9], [0, 10], [0, 11], [0, 12], [0, 13], [0, 14], [0, 15], [0, 16], [0, 17], [1, 18], [1, 19], [2, 20]).mirror(13.5);
    const ph = part().rrect(7, 2, 20, 25, 2, 'V').outline();
    ph.rect(8, 4, 19, 21, 'C').rect(12, 3, 15, 3, 'S').rect(13, 23, 14, 24, 'S');
    const cols = ['R', 'Y', 'G', 'W', 'G', 'R', 'Y', 'W', 'R', 'W', 'Y', 'G'];
    cols.forEach((c, i) => { const x = 9 + (i % 3) * 4, y = 6 + Math.floor(i / 3) * 4; ph.rect(x, y, x + 1, y + 1, c); });
    return s.draw(ph);
  }],
];
