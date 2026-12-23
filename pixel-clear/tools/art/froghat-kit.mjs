// The Frog Hat, drawn the same way every time, at three sizes. Used by froghat-a.mjs and froghat-b.mjs.
//
//   import { hat, wear } from './froghat-kit.mjs';
//   s.draw(hat('big'), 3, 2);              // top left corner at (3, 2)
//   wear(s, hat('mid'), 18, 14);           // or: put it on a head: the middle on column 18, its brim's lowest row on row 14
//
// hat(size, opts)  'big' 29 x 19, 'mid' 21 x 14, 'small' 15 x 11. Returns a NEW Layer, outlined and shaded, see-through round it.
// opts: mood: 'calm' | 'happy' | 'sad'  (small has no room for moods: it only smiles)
//       flat: true   without the face, for a hat seen from behind
//       c, lo: other colours for the cloth and its shadow ('G' and 'D' unless told otherwise)
// It has a WHITE eye with a black pupil in each bump, a stitched smile and pink cheeks. Colours: G D K W M (and R when happy).
import { layer } from './draw.mjs';

// crown and brim: how far the cloth reaches either side of the middle, row by row from `top`; the row between them is the band.
const SPEC = {
  big: { w: 29, h: 19, top: 3, crown: [3, 5, 6, 7, 7, 8, 8, 8, 8], brim: [9, 10, 11, 13, 11], bump: [9, 4, 3.2] },
  mid: { w: 21, h: 14, top: 2, crown: [2, 4, 5, 5, 6, 6], brim: [7, 8, 9, 7], bump: [7, 3, 2.3] },
  small: { w: 15, h: 11, top: 2, crown: [2, 3, 4, 4, 4], brim: [5, 6], bump: [5, 2, 1.5] },
};

export function hat(size = 'big', { mood = 'calm', flat = false, c = 'G', lo = 'D' } = {}) {
  const S = SPEC[size];
  if (!S) throw new Error(`froghat: no size called ${size}`);
  const cx = (S.w - 1) / 2, out = layer(S.w, S.h), [bx, by, br] = S.bump;
  // the two eye bumps, behind the crown
  for (const side of [-1, 1]) {
    const b = layer(S.w, S.h).circ(cx + side * bx, by, br, c).outline(), ex = cx + side * bx;
    b.shade(c, lo, { against: 'K' });
    if (!flat) {
      if (size === 'big') { b.circ(ex, by, 2.3, 'W').rect(ex - 1, by - 1, ex + 1, by + 1, 'K'); if (mood === 'sad') b.where((x, y) => b.get(x, y) !== null && y >= by - 2 && y <= by - 1 && Math.abs(x - ex) <= 2 && (y === by - 2 || (x - ex) * side >= 0), lo); }
      else if (size === 'mid') { b.rect(ex - 1, by - 1, ex + 1, by + 1, 'W').px('K', [ex, by], [ex, by + 1]); if (mood === 'sad') b.rect(ex - 1, by - 1, ex + 1, by - 1, lo); }
      else b.rect(ex - 1, by - 1, ex + 1, by, 'W').px('K', [ex, by]);
    }
    out.draw(b);
  }
  // the crown, the band and the wide brim
  const l = layer(S.w, S.h), band = S.top + S.crown.length;
  S.crown.forEach((half, i) => l.rect(cx - half, S.top + i, cx + half, S.top + i, c));
  l.rect(cx - S.crown.at(-1), band, cx + S.crown.at(-1), band, c);
  S.brim.forEach((half, i) => l.rect(cx - half, band + 1 + i, cx + half, band + 1 + i, c));
  l.outline().shade(c, lo, { against: 'K' });
  l.rect(cx - S.crown.at(-1), band, cx + S.crown.at(-1), band, 'K');
  l.where((x, y) => l.get(x, y) === c && y === band - 1, lo);
  if (size === 'big') l.where((x, y) => l.get(x, y) === c && y === band + 3 && (x + 1) % 3 !== 0, lo);
  // the button on top
  if (size !== 'small') l.rect(cx - 1, S.top - 1, cx + 1, S.top - 1, c).rect(cx - 1, S.top - 2, cx + 1, S.top - 2, 'K').px('K', [cx - 2, S.top - 1], [cx + 2, S.top - 1]);
  if (!flat) {
    // the stitched mouth, a little stitched flower at each end of it, and the cheeks
    if (size === 'big') {
      if (mood === 'sad') l.rect(cx - 3, 8, cx + 3, 8, 'K').px('K', [cx - 4, 9], [cx + 4, 9], [cx - 5, 10], [cx + 5, 10], [cx - 3, 10], [cx + 3, 10]);
      else l.rect(cx - 3, 9, cx + 3, 9, 'K').px('K', [cx - 4, 8], [cx + 4, 8], [cx - 5, 7], [cx + 5, 7], [cx - 3, 7], [cx + 3, 7]);
      if (mood === 'happy') l.rect(cx - 2, 10, cx + 2, 10, 'R').px('K', [cx - 3, 10], [cx + 3, 10]).rect(cx - 2, 11, cx + 2, 11, 'K');
      for (const side of [-1, 1]) l.px('M', [cx + side * 6, 9], [cx + side * 7, 9], [cx + side * 6, 10], [cx + side * 7, 10]);
    } else if (size === 'mid') {
      if (mood === 'sad') l.rect(cx - 2, 5, cx + 2, 5, 'K').px('K', [cx - 3, 6], [cx + 3, 6]);
      else l.rect(cx - 2, 6, cx + 2, 6, 'K').px('K', [cx - 3, 5], [cx + 3, 5]);
      if (mood === 'happy') l.rect(cx - 1, 7, cx + 1, 7, 'R');
      for (const side of [-1, 1]) l.px('M', [cx + side * 4, 6], [cx + side * 5, 6]);
    } else l.rect(cx - 1, 5, cx + 1, 5, 'K').px('K', [cx - 2, 4], [cx + 2, 4]).px('M', [cx - 3, 5], [cx + 3, 5]);
  }
  return out.draw(l);
}

// Puts a hat on a head: the middle of the hat on column x, the lowest row of its brim on row y.
export function wear(scene, h, x, y) { scene.draw(h, Math.round(x - (h.w - 1) / 2), y - h.h + 1); return scene; }
