// Mr Frog and Fraggle Friggle (Original), drawn the same way every time, at two sizes.
//   import { big, mid, stand } from './duo-kit.mjs';
//   stand(s, mid('mrfrog', { mood: 'happy' }), 16, 29);   // middle on x = 16, feet on row 29
// who: 'mrfrog' (squat, wide straight mouth over a white muzzle, striped jumper, satchel; his face NEVER changes, except when sad)
//      'original' (plain spring green, black eyes, smirk, a scribbled shop tag on the eye bump on the right of the picture)
// opts: mood 'calm' | 'happy' | 'sad'; arms 'down' | 'up' | 'none'; part 'all' | 'head'.
// big: 28 wide or so and 28 tall. mid: about 17 wide and 17 tall. Each returns a new Layer with .cx.
import { Layer, layer } from './draw.mjs';
const W = 60, X = 30, wl = () => layer(W, W);

function crop(l) {
  let x0 = W, y0 = W, x1 = -1, y1 = -1;
  l.g.forEach((r, y) => r.forEach((c, x) => { if (c !== null) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  const out = new Layer(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.g[y - y0][x - x0] = l.g[y][x];
  out.cx = X - x0;
  return out;
}
const each = (fn) => { fn(-1); fn(1); };
const bar = (l, s, a, b, y0, y1, c) => l.rect(X + Math.min(s * a, s * b), y0, X + Math.max(s * a, s * b), y1, c); // columns a..b out from the middle

function make(who, isBig, o) {
  const mr = who === 'mrfrog', mood = o.mood || 'calm', pose = o.arms || (mood === 'happy' ? 'up' : 'down'), out = wl(), all = o.part !== 'head';
  // sizes: the head, the eye bumps, and the body under it
  const g = isBig ? { rx: 11.8, ry: mr ? 7.4 : 6.8, hy: 20, bx: 7.6, by: 14, br: 4.3, tw: 8, t0: 25, t1: 35 } : { rx: 6.6, ry: 3.8, hy: 17, bx: 4, by: 13.5, br: 2.4, tw: 4, t0: 20, t1: 25 };
  if (all) {
    each((s) => { // arms
      if (pose === 'none') return;
      const a = wl();
      if (pose === 'up') { if (isBig) { bar(a, s, 9, 12, 24, 27, mr ? 'W' : 'G'); bar(a, s, 11, 13, 18, 24, 'G'); } else { bar(a, s, 5, 7, 20, 21, mr ? 'W' : 'G'); bar(a, s, 7, 8, 16, 20, 'G'); } }
      else if (isBig) { bar(a, s, 9, 11, 27, 32, 'G'); if (mr) { bar(a, s, 9, 11, 27, 29, 'W'); bar(a, s, 9, 11, 28, 28, 'N'); } } else { bar(a, s, 5, 6, 21, 23, 'G'); if (mr) bar(a, s, 5, 6, 21, 21, 'W'); }
      out.draw(a.outline());
    });
    const f = wl(); each((s) => (isBig ? f.rrect(X + s * 5 - 3, 35, X + s * 5 + 3, 38, 1, 'G') : f.rect(X + s * 3 - 1, 25, X + s * 3 + 1, 27, 'G'))); out.draw(f.outline().edge('G', 'D', 'b', { against: 'K' }));
    const b = wl().rrect(X - g.tw, g.t0, X + g.tw, g.t1, 1, mr ? 'W' : 'G').outline();
    if (mr) {
      b.where((x, y) => b.get(x, y) === 'W' && (isBig ? (y - g.t0) % 4 >= 2 : (y - g.t0) % 2 === 1), 'N');
      if (isBig) { b.line(X + 7, 27, X - 2, 31, 'O', 2); b.draw(wl().rect(X - 7, 30, X - 1, 35, 'O').outline().rect(X - 6, 32, X - 2, 32, 'K').px('Y', [X - 4, 32], [X - 4, 33])); }
      else { b.line(X + 3, 21, X - 1, 23, 'O'); b.draw(wl().rect(X - 4, 23, X - 1, 25, 'O').outline().px('Y', [X - 2, 24])); }
    } else b.edge('G', 'D', 'br', { against: 'K' });
    out.draw(b);
  }
  const h = wl().ell(X, g.hy, g.rx, g.ry, 'G'); each((s) => h.circ(X + s * g.bx, g.by, g.br, 'G')); h.outline();
  if (mr) {
    const my = isBig ? 20 : 17, sag = (x) => my + (mood === 'sad' ? Math.round((Math.abs(x - X) / g.rx) ** 2 * (isBig ? 2.4 : 1.2)) : mood === 'happy' && isBig && Math.abs(x - X) > g.rx - 2.5 ? -1 : 0);
    h.where((x, y) => 'GD'.includes(h.get(x, y) || '-') && y >= sag(x), 'W').where((x, y) => h.get(x, y) === 'W' && y === sag(x), 'K').edge('W', 'S', 'b', { against: 'K' });
    if (isBig) h.px('D', [X - 1, 17], [X + 1, 17]);
  } else {
    h.edge('G', 'D', 'br', { against: 'K' });
    each((s) => (isBig ? h.rect(X + s * 9 - 1, 21, X + s * 9 + 1, 22, 'M') : h.rect(X + s * 5 - 1, 17, X + s * 5 + 1, 17, 'M')));
    if (isBig) {
      h.px('D', [X - 1, 18], [X + 1, 18]);
      if (mood === 'happy') h.rows(X - 5, 20, ['KKKKKKKKKKK', '.KRRRRRRRK.', '..KRMMMRK..', '...KKKKK...']); else if (mood === 'sad') h.rows(X - 3, 21, ['.KKKKK.', 'K.....K']); else h.rows(X - 4, 20, ['........K', 'K......K.', '.KKKKKK..']);
    } else if (mood === 'happy') h.rows(X - 2, 17, ['KMMMK', '.KKK.']); else if (mood === 'sad') h.rows(X - 1, 18, ['KKK']); else h.rows(X - 2, 17, ['....K', 'KKKK.']);
  }
  each((s) => { // eyes
    const x = X + s * g.bx, y = g.by;
    if (isBig) {
      h.circ(x, y, 2.6, 'K').px('W', [Math.round(x) - 1, y - 1], [Math.round(x), y - 1]);
      if (!mr && mood !== 'sad') { h.line(x + s * 3, y - 3, x - s * 2, y - 1, 'D'); h.px('W', [Math.round(x) - 1, y + 1], [Math.round(x) - 1, y]); }
      if (mood === 'sad') { h.px('G', [Math.round(x + s * 2), y - 1], [Math.round(x + s * 2), y - 2], [Math.round(x + s), y - 2]); if (s > 0) h.rect(Math.round(x), 18, Math.round(x) + 1, 19, 'C'); }
    } else { h.rect(x - (s > 0 ? 0 : 1), 13, x + (s > 0 ? 1 : 0), 14, 'K').set(x - (s > 0 ? 0 : 1), 13, 'W'); if (mood === 'sad' && s > 0) h.set(x, 16, 'C'); }
  });
  out.draw(h);
  if (!mr) out.draw(isBig ? wl().rows(X + 11, 13, ['WW...', 'WWWW.', 'WKWWW', 'WWKWW', 'WKWWW', 'WWWWW']).outline() : wl().rows(X + 6, 13, ['WW.', 'WWW', 'WKW', 'WWW']).outline());
  return crop(out);
}
export const big = (who, o = {}) => make(who, true, o);
export const mid = (who, o = {}) => make(who, false, o);
export const stand = (scene, l, x, footY) => scene.draw(l, Math.round(x) - l.cx, footY - l.h + 1);
