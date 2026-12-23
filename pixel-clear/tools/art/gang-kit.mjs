// The Frigging Gang kit: every one of the nineteen frogs, drawn the same way
// every time, at three sizes. Used by gang-a.mjs and gang-b.mjs.
//
//   import { big, mid, tiny, stand, sizeOf, bobo, CAST } from './gang-kit.mjs';
//   s.draw(big('friggle', { mood: 'happy' }), 7, 9);   // top left corner at (7, 9)
//   stand(s, mid('pip'), 22, 40);                      // or: head centred on x = 22, feet on row 40
//
// big(who, opts)   portrait scale: 29 wide, 31 tall. Wider: Glitter 37 (wings), Mermiggle 34 (tail),
//                  Fraggle 33 (cape). Taller: Chriggle 38, Pip 37, Princess and Rhubarb 35 (hats).
//                  Little ones 23 x 26 (ILC 32 tall with antlers), Froggle on Bobo 27 x 35, Jiggle 37 x 37.
// mid(who, opts)   for three to six frogs: 15 wide, 17 tall (hats up to 21; Fraggle, Glitter, Mermiggle
//                  19 wide; little ones 11 x 15; Froggle on Bobo 15 x 21; Jiggle 19 x 22).
// tiny(who, opts)  for crowds: 7 wide, 7 to 10 tall (Froggle on Bobo and Glitter 9 wide, Mermiggle 8,
//                  Jiggle 11 x 10). Draw them 6 apart (w - 1) and a row of seven shares its outlines
//                  and just fits 44: see 'tinies' in gang-kit-demo.mjs.
//
// Each returns a NEW Layer cropped to the frog, outlined and shaded, see-through
// round it. The layer also carries .cx (the column of the middle of the head),
// which stand() uses. sizeOf(who, scale, opts) gives { w, h, cx } for any frog and options.
//
// opts (all optional):
//   mood: 'calm' | 'happy' | 'sad'   Rhubarb and Biggle are happy unless told otherwise. Cino's eyes
//                                    stay half shut, Zombiggle's tongue stays out, Fraggle scowls.
//                                    A tiny frog has no mouth, except one red pixel when happy.
//   part: 'all' | 'head'             head = the head and whatever sits on it, nothing below the chin
//                                    (big 25 x 20, little ones 21 x 17, mid 13 x 11, plus the hat)
//   arms: 'down' | 'up' | 'none'     down = the frog's usual pose (Cino holds his cup, Glitter her
//                                    wand, Gecko clasps his hands, Mermiggle flings hers out, Fig
//                                    waves, Fraggle's are under his cape); up = both raised;
//                                    none = no arms and nothing held, so you can draw your own
//   flip: true                       mirror left to right
//   bobo: false                      Froggle without Bobo
// bobo(scale) draws Bobo the dumpling on his own ('big' 27 x 14, 'mid' 15 x 9, 'tiny' 9 x 6).
//
// Fraggle is black with a NAVY outline, so he still shows on a black or navy
// background; keep him off flat purple, which eats his cape.
// Colour counts: a frog brings a few pixels each of its accents (white eye glints, pink cheeks,
// a red mouth or gem), so check the sheet tool's "under 5 pixels" warning on every scene.

import { Layer, layer, RAMP } from './draw.mjs';

export const CAST = ['friggle', 'biggle', 'tiggle', 'froggle', 'tilly', 'princess', 'pip', 'rhubarb', 'cino', 'pep', 'chriggle', 'ilc', 'mermiggle', 'fig', 'glitter', 'zombiggle', 'gecko', 'fraggle', 'jiggle'];

// Every frog is built on a big working sheet with the middle of its head on
// column CX and the top of its eye bumps on row HY, then cropped.
const WS = 80, CX = 40, HY = 28, SK = '#'; // SK stands for 'skin' until it is coloured in
const wl = () => layer(WS, WS);
const box = (l, xa, y0, xb, y1, col) => l.rect(Math.min(xa, xb), y0, Math.max(xa, xb), y1, col); // a rect whose x ends may come in either order

// rx, ry: head. hcy: head centre below HY. bdx, bcy, br: eye bumps. chin: row of
// the chin's outline. tw: half the body's width. tb: last row of the body.
const GEO = {
  big: {
    n: { rx: 11.4, ry: 6.5, hcy: 11, bdx: 6, bcy: 4, br: 4.5, chin: 18, tw: 10, tb: 26, my: 12, mw: 4 },
    s: { rx: 9.4, ry: 5.6, hcy: 9, bdx: 5, bcy: 3, br: 3.5, chin: 15, tw: 7, tb: 21, my: 9, mw: 3 },
  },
  mid: {
    n: { rx: 5.4, ry: 3.3, hcy: 5.5, bdx: 3, bcy: 2, br: 2.3, chin: 9, tw: 4, tb: 13, my: 6, mw: 2 },
    s: { rx: 4.4, ry: 2.8, hcy: 4.5, bdx: 2.5, bcy: 1.5, br: 2.1, chin: 8, tw: 3, tb: 11, my: 5, mw: 2 },
  },
};

// Draws with fn on a spare sheet, then keeps only what lands on cells of l that are one of `base`.
function onto(l, base, fn) {
  const t = new Layer(l.w, l.h);
  fn(t);
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (t.g[y][x] !== null && l.g[y][x] !== null && base.includes(l.g[y][x])) l.g[y][x] = t.g[y][x];
  return l;
}

// A bow tie shape (not outlined): two fans and a knot.
function bow(cx, cy, hw, hh, col) {
  const l = wl();
  for (const s of [-1, 1]) l.poly([[cx, cy - 1], [cx + s * hw, cy - hh], [cx + s * hw, cy + hh], [cx, cy + 1]], col);
  l.rect(cx - 1, cy - 1, cx + 1, cy + 1, col);
  for (const s of [-1, 1]) for (const t of [-1, 1]) l.set(cx + s * hw, cy + t * hh, '.');
  return l;
}

// Blotchy tie-dye: a base colour with round blots on it. Blots are [x, y, rx, ry, colour] in big-scale pixels from (CX, HY).
const blots = (base, list) => (dx, dy, c) => {
  const k = c.big ? 1 : 2;
  let col = base;
  for (const [bx, by, rx, ry, cc] of list) if (((dx * k - bx) / rx) ** 2 + ((dy * k - by) / ry) ** 2 <= 1) col = cc;
  return col;
};

const RAINBOW = 'ROYGBP';
const bands = (dx, dy, c) => {
  const tops = c.big ? [5, 10, 15, 20, 25] : [3, 6, 9, 11, 13];
  return RAINBOW[tops.filter((t) => dy >= t).length];
};

// ---------- the nineteen ----------
// skin, lo (its shadow), line (outline), cheek, ink (mouth), torso / sleeve / feet colours, eyes [left, right],
// and hooks that add each frog's own things. In every hook c.x, c.y are the head's middle column and top row.

const LOOK = {
  friggle: {
    skin: 'G', lo: 'D', torso: 'V', sleeve: 'V', feet: 'K',
    dress(l, c) {
      const { x, ty } = c;
      if (c.big) {
        l.rows(x - 4, ty, ['BWWWRWWWB', '.BWWRWWB.', '..BWRWB..', '...RRR...', '...RRR...', '...RRR...', '....R....']);
        l.px('W', [x + 6, ty + 3], [x + 7, ty + 3]).px('B', [x - 9, ty + 1], [x - 9, ty + 2], [x - 9, ty + 3]);
      } else l.rows(x - 2, ty, ['WWRWW', '.WRW.', '..R..']);
    },
  },

  biggle: {
    skin: 'G', lo: 'D', little: true, mood: 'happy',
    neck(c) {
      const { x, y } = c;
      if (!c.big) return wl().rows(x - 4, y + 8, ['MM.....MM', 'MMMRMRMMM', 'MM.....MM']).outline();
      const l = bow(x, y + 18, 9, 4, 'M').outline();
      l.edge('M', 'U', 'b', { against: 'K' });
      for (const s of [-1, 1]) l.px('U', [x + s * 2, y + 18], [x + s * 3, y + 17], [x + s * 3, y + 19], [x + s * 4, y + 16], [x + s * 4, y + 20]).px('W', [x + s * 7 - 1, y + 16]);
      return l;
    },
  },

  tiggle: {
    skin: 'G', lo: 'D', little: true,
    neck(c) {
      const { x, ty } = c;
      if (!c.big) return wl().rows(x - 1, ty - 1, ['SSS', '.S.', '.S.', '.S.']);
      const l = wl().rect(x - 1, ty - 1, x + 1, ty + 3, 'S').px('S', [x, ty + 4]).outline();
      return l.px('V', [x + 1, ty + 1], [x + 1, ty + 2], [x + 1, ty + 3], [x, ty + 4]).px('K', [x - 1, ty + 1], [x + 1, ty + 1]).px('S', [x + 1, ty + 1]).rect(x - 1, ty + 1, x + 1, ty + 1, 'V').px('W', [x - 1, ty - 1]);
    },
  },

  froggle: {
    skin: 'G', lo: 'D', little: true, bobo: true,
    dress(l, c) {
      if (c.big) onto(l, ['G', 'D'], (t) => t.ell(c.x, c.ty + 2.5, 4.4, 2.9, 'Y'));
      else l.rect(c.x - 1, c.ty, c.x + 1, c.ty + 1, 'Y');
    },
  },

  tilly: {
    skin: 'C', lo: 'B', torso: 'W', torsoLo: 'A', sleeve: 'W',
    dress(l, c) { // cream cardigan: a lace collar in two flaps, a string of pearls under it
      const { x, ty } = c;
      if (c.big) {
        onto(l, ['W', 'A'], (t) => t.rows(x - 9, ty, ['.........A.........', '........A.A........', 'A......A...A......A', '.AAAAAA.....AAAAAA.']));
        l.px('S', [x - 6, ty + 5], [x - 4, ty + 6], [x - 2, ty + 7], [x, ty + 7], [x + 2, ty + 7], [x + 4, ty + 6], [x + 6, ty + 5]);
      } else l.px('A', [x - 3, ty + 1], [x - 2, ty + 1], [x - 1, ty], [x + 1, ty], [x + 2, ty + 1], [x + 3, ty + 1]).px('S', [x - 2, ty + 3], [x, ty + 3], [x + 2, ty + 3]);
    },
  },

  princess: {
    skin: 'M', lo: 'U', cheek: 'R', eyes: ['lash', 'lash'], lid: 'U', torso: 'M', torsoLo: 'R',
    dress(l, c) {
      const { x, ty, tb } = c;
      if (c.big) {
        l.rect(x - 8, ty, x + 8, ty, 'W').rect(x - 9, tb - 1, x + 9, tb - 1, 'W');
        for (let d = -8; d <= 8; d += 2) l.px('W', [x + d, ty + 1], [x + d, tb - 2]);
        l.rows(x - 3, ty + 2, ['RR...RR', 'RRRURRR', 'RR...RR']);
      } else l.rect(x - 3, ty, x + 3, ty, 'W').rows(x - 2, ty + 1, ['RRURR']).rect(x - 4, c.tb, x + 4, c.tb, 'W');
    },
    hat(c) {
      const { x, y } = c;
      if (c.big) return wl().rows(x - 3, y - 4, ['...Y...', '.Y.Y.Y.', 'YYYRYYY', 'YYYYYYY']).outline();
      return wl().rows(x - 2, y - 2, ['Y.Y.Y', 'YYRYY']).outline();
    },
  },

  pip: {
    skin: 'P', lo: 'V', torso: 'N', feet: 'K',
    dress(l, c) {
      const { x, ty } = c;
      if (c.big) {
        l.rows(x - 4, ty, ['WW.YYY.WW', '.WYYYYYW.', '...YYY...', '....Y....']);
        l.px('Y', [x, ty + 5], [x, ty + 7]).px('A', [x - 7, ty + 3], [x + 6, ty + 5], [x - 5, ty + 6], [x + 8, ty + 2], [x + 4, ty + 3], [x - 4, ty + 4]).px('K', [x, ty + 4], [x, ty + 6]);
      } else l.rows(x - 2, ty, ['WYYYW', '..Y..']).px('Y', [x, ty + 3]);
    },
    mark(l, c) { // the monocle, on the right eye
      const { x, y, g } = c, ex = x + g.bdx, ey = y + g.bcy;
      if (c.big) {
        l.where((xx, yy) => { const d = (xx - ex) ** 2 + (yy - ey) ** 2; return d > 5.3 && d <= 11.5; }, 'Y');
        l.px('Y', [ex + 3, ey + 4], [ex + 4, ey + 6], [ex + 4, ey + 8], [ex + 3, ey + 10]);
      } else l.rect(ex - 1, ey - 1, ex - 1, ey + 1, 'Y').rect(ex + 2, ey - 1, ex + 2, ey + 1, 'Y').rect(ex, ey + 2, ex + 1, ey + 2, 'Y').px('Y', [ex + 2, ey + 3]);
    },
    hat(c) {
      const { x, y } = c;
      if (c.big) return wl().rect(x - 4, y - 6, x + 4, y - 2, 'K').rect(x - 7, y - 1, x + 7, y - 1, 'K').outline().rect(x - 4, y - 3, x + 4, y - 2, 'R').px('V', [x - 3, y - 6], [x - 3, y - 5], [x - 2, y - 6]);
      return wl().rect(x - 2, y - 4, x + 2, y - 2, 'K').rect(x - 4, y - 1, x + 4, y - 1, 'K').outline().rect(x - 2, y - 2, x + 2, y - 2, 'R');
    },
  },

  rhubarb: {
    skin: 'M', lo: 'R', cheek: 'R', mood: 'happy', torso: 'W', torsoLo: 'S', sleeve: 'W',
    dress(l, c) {
      const { x, ty, tb } = c;
      if (c.big) {
        l.where((xx, yy) => Math.abs(xx - x) <= 5 && yy >= ty + 1 && yy <= tb && l.g[yy][xx] !== 'K' && ((xx - x + 9) % 3) !== 2, 'M');
        l.where((xx, yy) => Math.abs(xx - x) <= 5 && yy >= ty + 1 && yy <= tb && l.g[yy][xx] !== 'K' && l.g[yy][xx] !== 'M', 'W');
        l.rect(x - 6, ty + 1, x + 6, ty + 1, 'R').rect(x - 6, ty + 2, x - 6, tb - 1, 'R').rect(x + 6, ty + 2, x + 6, tb - 1, 'R');
        for (const s of [-1, 1]) l.px('R', [x + s * 6, ty], [x + s * 7, ty - 1], [x + s * 7, ty - 2]);
      } else {
        for (let d = -3; d <= 3; d++) l.rect(x + d, ty + 1, x + d, tb, d % 2 ? 'W' : 'M');
        l.px('R', [x - 3, ty], [x + 3, ty]);
      }
    },
    hat(c) {
      const { x, y } = c;
      if (c.big) {
        const l = wl().where((xx, yy) => yy <= y - 1 && ((xx - x) / 9.6) ** 2 + ((yy - (y - 1)) / 3.7) ** 2 <= 1, 'N').rect(x - 11, y - 1, x - 8, y - 1, 'N').px('N', [x - 10, y - 2]).outline();
        return l.px('K', [x, y - 4], [x + 1, y - 4], [x - 6, y - 2], [x - 5, y - 3]);
      }
      return wl().rect(x - 3, y - 3, x + 3, y - 3, 'N').rect(x - 4, y - 2, x + 4, y - 1, 'N').px('N', [x - 5, y - 1], [x - 6, y - 1]).outline();
    },
  },

  cino: {
    skin: 'A', lo: 'N', eyes: ['half', 'half'], torso: 'W', torsoLo: 'A', sleeve: 'W',
    mark(l, c) {
      const { x, y } = c;
      if (c.big) onto(l, ['A'], (t) => t.curve([x - 10, y + 13], [x - 8, y + 16], [x - 4, y + 16], 'N').curve([x + 4, y + 16], [x + 9, y + 15], [x + 10, y + 11], 'N'));
      else onto(l, ['A'], (t) => t.px('N', [x - 5, y + 7], [x - 4, y + 8], [x + 4, y + 8], [x + 5, y + 7]));
    },
    dress(l, c) {
      const { x, ty } = c;
      if (c.big) l.rect(x - 6, ty + 1, x + 6, ty + 1, 'A').px('A', [x - 7, ty], [x + 7, ty]);
      else l.rect(x - 2, ty, x + 2, ty, 'A');
    },
    arms(c) { // both hands round a takeaway cup
      if (!c.big) return null;
      const { x, ty } = c;
      const cup = wl().rect(x - 2, ty, x + 2, ty, 'N').rect(x - 3, ty + 1, x + 3, ty + 1, 'N').rect(x - 3, ty + 2, x + 3, ty + 4, 'W').rect(x - 2, ty + 5, x + 2, ty + 7, 'W').outline();
      cup.rect(x - 3, ty + 3, x + 3, ty + 4, 'N').rect(x - 2, ty + 5, x + 2, ty + 5, 'N').px('A', [x - 3, ty + 3], [x - 3, ty + 4], [x - 2, ty + 5]).px('A', [x + 2, ty + 6], [x + 2, ty + 7], [x + 3, ty + 2], [x - 2, ty]);
      const hand = (s) => box(wl(), x + s * 4, ty + 3, x + s * 5, ty + 5, 'A').px('A', [x + s * 3, ty + 4]).outline().px('N', [x + s * 4, ty + 5], [x + s * 5, ty + 5]);
      return { behind: [], front: [cup, hand(-1), hand(1)] };
    },
  },

  pep: {
    skin: 'N', lo: null, hi: 'A', cuff: 'W', noNose: true,
    mark(l, c) {
      const { x, y } = c;
      if (c.big) for (let d = -4; d <= 4; d++) l.px('W', [x + d, y + (d % 2 ? 8 : 9)]);
      else l.px('W', [x - 1, y + 5], [x, y + 4], [x + 1, y + 5]);
    },
    dress(l, c) {
      const { x, tb } = c;
      if (c.big) for (let d = -8; d <= 8; d++) l.px('W', [x + d, tb - 2 + (Math.abs(d) % 2)]);
      else l.px('W', [x - 3, tb], [x - 1, tb], [x + 1, tb], [x + 3, tb]);
    },
    neck(c) {
      const { x, ty } = c;
      if (!c.big) return wl().rows(x - 2, ty, ['R...R', 'RWRWR', 'R...R']);
      const l = bow(x, ty + 2, 6, 3, 'R').outline();
      return l.where((xx, yy) => l.g[yy][xx] === 'R' && (Math.abs(xx - x) === 3 || Math.abs(xx - x) === 5 || xx === x), 'W').px('R', [x, ty + 2]);
    },
  },

  chriggle: {
    skin: 'D', lo: 'V',
    mark(l, c) {
      const { x, y } = c;
      const at = c.big ? [[-9, 10], [-3, 9], [4, 15], [9, 8], [-6, 15], [2, 6]] : [[-4, 5], [3, 7], [0, 4]];
      onto(l, ['D'], (t) => { for (const [dx, dy] of at) t.set(x + dx, y + dy, 'G'); });
    },
    dress(l, c) {
      const at = c.big ? [[-7, 4], [6, 2], [2, 6], [-3, 7]] : [[2, 2], [-3, 3]];
      onto(l, ['D'], (t) => { for (const [dx, dy] of at) t.set(c.x + dx, c.ty + dy, 'G'); });
    },
    hat(c) {
      const { x, y } = c;
      if (c.big) {
        const l = wl().poly([[x - 7, y - 3], [x - 5, y - 6], [x, y - 7], [x + 5, y - 6], [x + 7, y - 3]], 'R').rect(x + 5, y - 6, x + 9, y - 4, 'R').rect(x + 8, y - 5, x + 10, y - 3, 'R');
        l.rrect(x - 8, y - 2, x + 8, y - 1, 1, 'W').circ(x + 11, y - 1, 1.6, 'W').outline();
        return l.edge('R', 'U', 'r', { against: 'K' }).px('S', [x + 8, y - 1], [x + 7, y - 1], [x + 6, y - 1], [x + 12, y - 1], [x + 11, y]).px('M', [x - 4, y - 5], [x - 3, y - 6]);
      }
      return wl().rect(x - 3, y - 3, x + 3, y - 2, 'R').rect(x - 2, y - 4, x + 2, y - 4, 'R').px('R', [x + 4, y - 3], [x + 5, y - 3]).rect(x - 4, y - 1, x + 4, y - 1, 'W').rect(x + 5, y - 2, x + 6, y - 1, 'W').outline().px('S', [x + 4, y - 1], [x + 6, y - 1]);
    },
    neck(c) {
      const { x, y, g } = c;
      if (!c.big) return wl().rect(x - 4, y + g.chin, x + 4, y + g.chin, 'R').rect(x - 3, y + g.chin + 1, x - 2, y + g.chin + 3, 'R');
      const l = wl().rrect(x - 8, y + 17, x + 8, y + 19, 1, 'R').rect(x - 7, y + 20, x - 4, y + 24, 'R').outline();
      return l.edge('R', 'U', 'br', { against: 'K' }).px('U', [x - 3, y + 19], [x - 4, y + 20], [x - 6, y + 24], [x - 4, y + 24]).px('K', [x - 3, y + 20]);
    },
  },

  ilc: {
    skin: 'G', lo: 'D', little: true, eyes: ['star', 'star'],
    under(c) {
      const { x, y } = c;
      if (!c.big) return wl().px('N', [x - 3, y - 1], [x - 3, y - 2], [x - 4, y - 2], [x - 5, y - 3], [x - 3, y - 3], [x + 3, y - 1], [x + 3, y - 2], [x + 4, y - 2], [x + 5, y - 3], [x + 3, y - 3]);
      const a = ['.N..N.', '.N..N.', '.NN.N.', '..NNN.', '...NN.', '...N..', '...N..'];
      return wl().rows(x - 9, y - 6, a).rows(x + 4, y - 6, a.map((r) => [...r].reverse().join(''))).outline();
    },
    neck(c) {
      const { x, y } = c;
      if (!c.big) return wl().rect(x - 3, y + 8, x + 3, y + 8, 'R').px('Y', [x, y + 9]);
      const l = wl().rect(x - 6, y + 15, x + 6, y + 16, 'R').circ(x, y + 18, 1.5, 'Y').outline();
      return l.px('K', [x, y + 19]).px('W', [x - 1, y + 17]);
    },
  },

  mermiggle: {
    skin: 'G', lo: 'D',
    body(c) {
      const { x, y } = c, l = wl();
      if (c.big) {
        l.rrect(x - 7, y + 17, x + 7, y + 22, 2, SK);
        l.where((xx, yy) => yy >= y + 22 && ((xx - x) / 8) ** 2 + ((yy - (y + 23.5)) / 4.6) ** 2 <= 1, 'C');
        l.curve([x + 2, y + 26], [x + 9, y + 29], [x + 11, y + 24], 'C', 4).poly([[x + 10, y + 25], [x + 12, y + 19], [x + 15, y + 19], [x + 13, y + 23], [x + 16, y + 26], [x + 13, y + 27]], 'C');
        l.outline();
        skin(l, c).edge('C', 'B', 'b', { against: 'K' });
        l.where((xx, yy) => l.g[yy][xx] === 'C' && yy > y + 22 && xx < x + 10 && yy % 2 === 0 && (xx + (yy % 4)) % 4 === 0, 'B');
        for (let d = -6; d <= 6; d += 2) l.px('C', [x + d, y + 21]);
        return l.px('B', [x + 13, y + 21], [x + 13, y + 22], [x + 14, y + 25]);
      }
      l.rect(x - 4, y + 9, x + 4, y + 11, SK).rows(x - 4, y + 12, ['CCCCCCCCC..CC', '.CCCCCCCCC.CC', '..CCCCCCCCCC.', '....CCCCCCC..']).outline();
      skin(l, c).edge('C', 'B', 'b', { against: 'K' });
      return l.px('B', [x - 3, y + 12], [x - 1, y + 12], [x + 1, y + 12], [x + 3, y + 12], [x - 2, y + 13], [x, y + 13], [x + 2, y + 13], [x, y + 14], [x + 2, y + 14], [x + 4, y + 14], [x + 8, y + 13]);
    },
    neck(c) {
      const { x, ty } = c;
      if (!c.big) return wl().rows(x - 2, ty, ['WW.WW', 'WWSWW']);
      const l = bow(x, ty + 1, 5, 2, 'W').outline();
      return l.px('S', [x - 2, ty + 1], [x + 2, ty + 1], [x - 4, ty], [x - 4, ty + 2], [x + 4, ty], [x + 4, ty + 2], [x, ty + 1]);
    },
    arms(c) { // flung out like a showman
      const { x, y } = c;
      const arm = (s) => (c.big
        ? skin(wl().line(x + s * 9, y + 21, x + s * 13, y + 18, SK, 3).circ(x + s * 14, y + 17, 1.9, SK).outline(), c)
        : skin(box(box(wl(), x + s * 5, y + 10, x + s * 6, y + 11, SK), x + s * 7, y + 9, x + s * 8, y + 10, SK).outline(), c));
      return { behind: [arm(-1), arm(1)], front: [] };
    },
  },

  fig: { skin: 'G', lo: null, paint: bands, ramp: true, wave: true },

  glitter: {
    skin: 'M', lo: null,
    paint: blots('M', [[-6, 3, 5.5, 5.5, 'C'], [7, 3, 5.5, 5.5, 'P'], [-9, 13, 5, 4.5, 'Y'], [9, 13, 5.5, 5, 'C'], [-7, 23, 5, 4, 'P'], [6, 24, 5.5, 4, 'Y'], [0, 29, 4, 2.5, 'C'], [-13, 22, 3, 4, 'C'], [13, 20, 3, 3, 'P']]),
    back(c) {
      const { x, y } = c, l = wl();
      if (c.big) {
        for (const s of [-1, 1]) l.ell(x + s * 14.5, y + 13, 3.2, 5.2, 'W').ell(x + s * 14, y + 21.5, 2.6, 3.2, 'W');
        l.outline();
        for (const s of [-1, 1]) l.px('S', [x + s * 15, y + 11], [x + s * 15, y + 12], [x + s * 15, y + 13], [x + s * 15, y + 14], [x + s * 15, y + 21], [x + s * 15, y + 22], [x + s * 16, y + 17], [x + s * 15, y + 17]);
        return l;
      }
      for (const s of [-1, 1]) l.rect(x + s * 7 - (s < 0 ? 1 : 0), y + 5, x + s * 7 + (s > 0 ? 1 : 0), y + 8, 'W').px('W', [x + s * 7, y + 9], [x + s * 7, y + 10], [x + s * 7, y + 4]);
      return l.outline();
    },
    arms(c) { // holding the star wand in front of her in both hands
      const { x, y, ty } = c;
      if (c.big) {
        const wand = wl().rect(x, ty + 3, x, ty + 6, 'A').outline();
        const star = wl().star(x, ty + 1.6, 3.4, 'Y').outline().px('W', [x, ty]);
        const hands = skin(wl().ell(x, ty + 6, 3.2, 1.4, SK).outline(), c).px('K', [x, ty + 6]);
        return { behind: [arm(c, -1, 'down'), arm(c, 1, 'down')], front: [wand, star, hands] };
      }
      const wand = wl().px('Y', [x, ty - 1], [x - 1, ty], [x, ty], [x + 1, ty], [x, ty + 1]).outline().px('Y', [x, ty + 2]);
      return { behind: [arm(c, -1, 'down'), arm(c, 1, 'down')], front: [wand] };
    },
  },

  zombiggle: {
    skin: 'S', lo: 'D', cheek: 'G', eyes: ['dot', 'button'], mouth: 'zombie', torso: 'N', sleeve: 'N', noNose: true,
    mark(l, c) {
      const { x, y } = c;
      if (c.big) {
        onto(l, ['S'], (t) => t.ell(x - 10, y + 7, 2.2, 1.6, 'G').ell(x + 6, y + 16, 2.4, 1.3, 'G'));
        l.rect(x - 3, y + 8, x + 2, y + 8, 'K').px('K', [x - 2, y + 7], [x - 2, y + 9], [x, y + 7], [x, y + 9], [x + 2, y + 7], [x + 2, y + 9]);
      } else l.px('K', [x - 1, y + 4], [x, y + 4], [x + 1, y + 4]);
    },
    dress(l, c) {
      const { x, ty, tb } = c;
      if (c.big) {
        l.rows(x - 3, ty, ['KWWWWWK', '.KWWWK.', '..KWK..', '...K...', '...K...', '...K...', '...K...']);
        l.rect(x - 8, ty + 3, x - 6, ty + 5, 'A').px('K', [x - 7, ty + 4], [x + 6, ty + 5], [x + 7, ty + 5], [x + 6, ty + 3]).px('A', [x + 6, ty + 4], [x + 7, ty + 4]);
        l.px('K', [x - 8, tb], [x - 5, tb], [x - 1, tb], [x + 3, tb], [x + 7, tb]);
      } else l.px('S', [x, ty]).px('K', [x, ty + 1], [x, ty + 2], [x - 3, tb], [x + 2, tb]).px('A', [x - 3, ty + 2], [x + 2, ty + 1]);
    },
  },

  gecko: {
    skin: 'C', lo: null,
    paint: blots('C', [[6, 3, 5.5, 5.5, 'P'], [-9, 13, 5, 4.5, 'P'], [-2, 17, 5, 2.2, 'M'], [-5, 1, 3.5, 2.5, 'M'], [10, 16, 3.5, 3, 'M'], [-6, 23, 5, 4, 'M'], [6, 25, 5.5, 4, 'P'], [13, 22, 3, 4, 'M'], [-13, 22, 3, 4, 'P']]),
    arms(c) { // sitting shyly with his hands clasped
      const { x, ty } = c;
      if (!c.big) return { behind: [arm(c, -1, 'down'), arm(c, 1, 'down')], front: [skin(wl().rect(x - 1, ty + 1, x + 1, ty + 1, SK).outline(), c)] };
      const hands = skin(wl().ell(x, ty + 3.5, 4.2, 2, SK).outline(), c).px('K', [x, ty + 3], [x, ty + 4]);
      return { behind: [arm(c, -1, 'down'), arm(c, 1, 'down')], front: [hands] };
    },
  },

  fraggle: {
    skin: 'K', lo: null, line: 'V', hi: 'S', ink: 'S', eyes: ['red', 'red'], mouth: 'smirk', torso: 'K', feet: null, narrow: true, noNose: true,
    back(c) {
      const { x, y } = c, l = wl();
      if (c.big) {
        for (const s of [-1, 1]) l.poly([[x + s * 4, y + 20], [x + s * 15, y + 9], [x + s * 14, y + 21]], 'P');
        l.poly([[x - 12, y + 19], [x + 12, y + 19], [x + 14, y + 28], [x - 14, y + 28]], 'P').outline();
        l.edge('P', 'V', 'br', { against: 'K' });
        for (const s of [-1, 1]) l.rect(x + s * 9, y + 22, x + s * 9, y + 27, 'V').px('M', [x + s * 14, y + 11], [x + s * 14, y + 12]);
        return l;
      }
      for (const s of [-1, 1]) l.poly([[x + s * 3, y + 10], [x + s * 8, y + 5], [x + s * 7, y + 11]], 'P');
      l.poly([[x - 6, y + 10], [x + 6, y + 10], [x + 7, y + 14], [x - 7, y + 14]], 'P').outline();
      return l.edge('P', 'V', 'br', { against: 'K' });
    },
    neck(c) {
      const { x, ty } = c;
      return c.big ? wl().rows(x - 2, ty, ['SRRRS', '.SRS.']) : wl().px('R', [x, ty]);
    },
    arms() { return { behind: [], front: [] }; }, // under the cape
  },

  jiggle: {
    skin: 'G', lo: 'D', giant: true,
    merge(l, c) { // his head and his enormous body are one piece
      const { x, y } = c;
      if (c.big) l.ell(x, y + 22.5, 17.5, 10.5, SK).ell(x - 10, y + 32.5, 4.5, 2, SK).ell(x + 10, y + 32.5, 4.5, 2, SK);
      else l.ell(x, y + 12.5, 8.6, 6, SK).rect(x - 7, y + 19, x - 4, y + 19, SK).rect(x + 4, y + 19, x + 7, y + 19, SK);
    },
    mark(l, c) {
      const { x, y } = c;
      if (c.part === 'head') return;
      if (c.big) {
        onto(l, ['G', 'D'], (t) => t.ell(x, y + 25, 10.5, 6.5, 'Y'));
        onto(l, ['G'], (t) => t.arc(x, y + 10.5, 9.5, 8, 40, 140, 'D'));
        l.px('D', [x - 6, y + 33], [x - 5, y + 33], [x + 5, y + 33], [x + 6, y + 33]).px('D', [x, y + 27]);
      } else {
        onto(l, ['G', 'D'], (t) => t.ell(x, y + 14, 5, 3.6, 'Y'));
        onto(l, ['G'], (t) => t.px('D', [x - 3, y + 9], [x - 2, y + 9], [x + 2, y + 9], [x + 3, y + 9]));
      }
    },
    arms(c) { // little arms resting on the belly
      const { x, y } = c;
      const one = (s) => (c.big
        ? skin(wl().ell(x + s * 12, y + 20.5, 3.2, 1.9, SK).outline(), c)
        : skin(box(wl(), x + s * 6, y + 11, x + s * 7, y + 11, SK).outline(), c));
      return { behind: [], front: [one(-1), one(1)] };
    },
  },
};

// ---------- shared drawing ----------

// Colours in the skin (SK) cells of an outlined layer and shades them.
function skin(l, c) {
  const L = c.L;
  if (L.paint) {
    for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] === SK) l.g[y][x] = L.paint(x - c.x, y - c.y, c);
    if (L.ramp) for (const col of RAINBOW) l.edge(col, RAMP[col][1], 'r', { against: c.line });
  } else {
    l.swap(SK, L.skin);
    if (L.lo) l.edge(L.skin, L.lo, 'br', { against: c.line });
  }
  return l;
}

function eye(l, x, y, s, c) { // s: -1 the left eye, 1 the right
  const { L, mood } = c, kind = (L.eyes || ['dot', 'dot'])[s < 0 ? 0 : 1];
  const lid = L.lid || L.lo || L.skin, base = kind === 'red' ? 'R' : kind === 'button' ? 'N' : 'K';
  const was = (dx, dy) => l.get(x + dx, y + dy), shine = (dx, dy) => { if (was(dx, dy) === 'K') l.set(x + dx, y + dy, 'W'); };
  if (!c.big && c.lil) { // little ones at mid scale: 2 x 2
    l.rect(x - 0.5, y - 0.5, x + 0.5, y + 0.5, 'K').px('W', [x - 0.5, y - 0.5]);
    if (kind === 'star') l.px('W', [x + 0.5, y + 0.5]);
    return;
  }
  if (!c.big && kind === 'button') { l.rect(x - 1, y - 1, x + 1, y + 1, 'N').px('K', [x - 1, y], [x + 1, y]); return; }
  if (!c.big) { // mid scale: 2 wide and 3 tall, on the outer side of the bump
    const xi = s < 0 ? x : x, xo = x + s; // inner and outer column
    for (let dy = -1; dy <= 1; dy++) for (const xx of [xi, xo]) {
      let col = base;
      if ((kind === 'half' || kind === 'lash') && dy < 0) col = lid;
      if (kind === 'red' && mood !== 'sad' && dy < 0 && xx === xi) col = L.skin;
      if (mood === 'sad' && dy < 0 && xx === xo) col = kind === 'red' ? L.skin : lid;
      l.set(xx, y + dy, col);
    }
    if (kind === 'dot') { const gx = Math.min(xi, xo); if (l.get(gx, y - 1) === 'K') l.set(gx, y - 1, 'W'); else if (l.get(gx + 1, y - 1) === 'K') l.set(gx + 1, y - 1, 'W'); }
    if (kind === 'lash') l.set(xo + s, y - 1, 'K');
    return;
  }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (dx * dx + dy * dy > 5.3) continue;
    const u = -s * dx, v = -dy; // u: towards the nose, v: up
    let col = base;
    if (kind === 'half') col = dy < -1 ? L.skin : dy < 0 ? lid : 'K';
    if (kind === 'lash' && dy < 0) col = lid;
    if (kind === 'red' && mood !== 'sad' && u + v >= 2) col = L.skin;
    if (mood === 'sad' && kind !== 'button' && v - u >= 2) col = kind === 'red' ? L.skin : lid;
    l.set(x + dx, y + dy, col);
  }
  if (kind === 'dot') { shine(-1, -1); shine(0, -1); shine(-1, 0); }
  if (kind === 'star') { shine(0, 0); shine(-1, 0); shine(1, 0); shine(0, -1); shine(0, 1); }
  if (kind === 'half' || kind === 'lash') shine(-1, 0);
  if (kind === 'lash') l.set(x + s * 3, y - 1, 'K');
  if (kind === 'red') l.px('K', [x, y], [x, y + 1]);
  if (kind === 'button') {
    l.where((xx, yy) => { const d = (xx - x) ** 2 + (yy - y) ** 2; return d > 5.3 && d <= 10.5; }, 'K');
    l.px('K', [x - 1, y], [x + 1, y]).px('A', [x - 1, y - 2], [x, y - 2], [x - 2, y - 1]);
  }
}

function face(l, c) {
  const { L, g, x, y, big, lil, mood } = c, ink = L.ink || 'K', my = y + g.my, w = g.mw;
  for (const s of [-1, 1]) eye(l, x + s * g.bdx, y + g.bcy, s, c);
  const ch = L.cheek === undefined ? 'M' : L.cheek;
  if (ch) for (const s of [-1, 1]) {
    if (big && !lil) l.rect(x + s * 8 - 1, y + 11, x + s * 8 + 1, y + 12, ch);
    else if (big) l.rect(x + s * 6.5 - 0.5, y + 9, x + s * 6.5 + 0.5, y + 10, ch);
    else if (!lil) l.rect(x + s * 4.5 - 0.5, y + 6, x + s * 4.5 + 0.5, y + 6, ch);
    else l.set(x + s * 4, y + 5, ch);
  }
  if (big && !lil && !L.noNose && L.lo) l.px(L.lo, [x - 1, y + 9], [x + 1, y + 9]);
  const kind = L.mouth || 'plain';
  if (kind === 'zombie') { // hangs open in every mood, tongue lolling
    l.rect(x - w + 1, my - 1, x + w - 1, my - 1, ink).rect(x - w + 1, my, x + w - 1, my, 'U').px(ink, [x - w, my], [x + w, my]).rect(x - w + 1, my + 1, x + w - 1, my + 1, ink);
    if (big) l.rect(x + 1, my + 1, x + 2, my + 3, 'M');
    else l.px('M', [x + 1, my + 1], [x + 1, my + 2]);
  } else if (mood === 'happy') {
    l.rect(x - w, my - 1, x + w, my - 1, ink);
    if (big) {
      l.px(ink, [x - w, my], [x + w, my], [x - w + 1, my + 1], [x + w - 1, my + 1]).rect(x - w + 1, my, x + w - 1, my, 'R').rect(x - w + 2, my + 1, x + w - 2, my + 1, 'M').rect(x - w + 2, my + 2, x + w - 2, my + 2, ink);
      if (kind === 'smirk') l.rect(x - w + 1, my, x + w - 1, my, 'W');
    } else l.px(ink, [x - w, my]).px(ink, [x + w, my]).rect(x - w + 1, my, x + w - 1, my, kind === 'smirk' ? 'W' : 'R').rect(x - w + 1, my + 1, x + w - 1, my + 1, ink);
  } else if (mood === 'sad') {
    l.rect(x - w + 1, my, x + w - 1, my, ink).px(ink, [x - w, my + 1], [x + w, my + 1]);
    const tear = 'W';
    if (big) l.px(tear, [x - g.bdx - 1, y + g.bcy + 4], [x - g.bdx - 1, y + g.bcy + 5]); else if (!lil) l.px(tear, [x - 4, y + 5]);
  } else if (kind === 'smirk') {
    l.rect(x - w + 1, my + 1, x + w - 2, my + 1, ink).px(ink, [x + w - 1, my]);
    if (big) l.px(ink, [x + w, my - 1]);
  } else l.px(ink, [x - w, my], [x + w, my]).rect(x - w + 1, my + 1, x + w - 1, my + 1, ink);
}

function headLayer(c) {
  const { L, g, x, y } = c, l = wl();
  l.ell(x, y + g.hcy, g.rx, g.ry, SK);
  for (const s of [-1, 1]) l.circ(x + s * g.bdx, y + g.bcy, g.br, SK);
  if (L.merge && c.part !== 'head') L.merge(l, c);
  l.outline(c.line);
  skin(l, c);
  if (L.hi) l.where((xx, yy) => l.g[yy][xx] === L.skin && yy <= y + (c.big ? 1 : 0) && xx !== x && l.get(xx, yy - 1) === c.line, L.hi);
  face(l, c);
  if (L.mark) L.mark(l, c);
  return l;
}

function bodyLayer(c) {
  const { L, g, x, y, big, lil } = c, l = wl(), tc = L.torso || SK, tw = L.narrow ? (big ? 6 : 2) : g.tw;
  l.rrect(x - tw, y + g.chin - 1, x + tw, c.tb, big ? 3 : 1, tc);
  if (L.narrow) l.rect(x - tw, c.tb, x + tw, c.tb + (big ? 2 : 1), tc);
  if (L.feet !== null) {
    const fc = L.feet || SK;
    for (const s of [-1, 1]) {
      if (big && !lil) l.rrect(x + s * 5.5 - 3.5, c.tb, x + s * 5.5 + 3.5, c.tb + 2, 1, fc);
      else if (big) l.rrect(x + s * 6 - 3, c.tb, x + s * 6 + 3, c.tb + 2, 1, fc);
      else l.rect(x + s * 3 - 1, c.tb + 1, x + s * 3 + 1, c.tb + 1, fc);
    }
  }
  if (!big && lil && c.arms === 'down' && !L.arms) l.rect(x - 4, y + 9, x + 4, y + 10, SK); // the little ones' arms are just shoulders
  l.outline(c.line);
  skin(l, c);
  if (L.torso && L.torsoLo) l.edge(L.torso, L.torsoLo, 'br', { against: c.line });
  if (L.dress) L.dress(l, c);
  return l;
}

function arm(c, s, pose) {
  const { L, x, y, big, lil } = c, l = wl(), sl = L.sleeve || SK;
  const seg = (a, b, y0, y1, col) => l.rect(x + s * a - (s < 0 ? b - a : 0), y0, x + s * a + (s > 0 ? b - a : 0), y1, col); // columns a..b out from the middle
  if (big && !lil) {
    if (pose === 'up') { seg(12, 14, y + 16, y + 22, sl); seg(13, 15, y + 9, y + 15, sl); seg(13, 15, y + 9, y + 11, SK); if (L.cuff) seg(13, 15, y + 12, y + 12, L.cuff); } else { seg(11, 13, y + 19, y + 25, sl); seg(11, 13, y + 24, y + 25, SK); if (L.cuff) seg(11, 13, y + 23, y + 23, L.cuff); }
  } else if (big) {
    if (pose === 'up') { seg(9, 10, y + 13, y + 18, sl); seg(10, 11, y + 7, y + 12, sl); } else seg(9, 10, y + 16, y + 19, sl);
  } else if (!lil) {
    if (pose === 'up') { seg(7, 8, y + 5, y + 10, sl); seg(5, 6, y + 10, y + 11, sl); seg(7, 8, y + 5, y + 6, SK); } else { seg(5, 6, y + 10, y + 12, sl); seg(5, 6, y + 12, y + 12, SK); }
  } else if (pose === 'up') { seg(6, 6, y + 4, y + 9, sl); seg(4, 5, y + 9, y + 9, sl); } else return null;
  l.outline(c.line);
  skin(l, c);
  if (sl !== SK && RAMP[sl] && big) l.edge(sl, sl === 'V' ? 'V' : sl === 'W' ? (L.torsoLo || 'S') : sl === 'N' ? 'N' : RAMP[sl][1], s > 0 ? 'r' : 'b', { against: c.line });
  return l;
}

function armsFor(c) {
  const { L } = c;
  if (c.arms === 'none') return { behind: [], front: [] };
  if (c.arms === 'up') {
    if (L.giant) { const up = (s) => skin(wl().rect(c.x + s * (c.big ? 13 : 7) - (s < 0 ? (c.big ? 2 : 1) : 0), c.y + (c.big ? 7 : 4), c.x + s * (c.big ? 13 : 7) + (s > 0 ? (c.big ? 2 : 1) : 0), c.y + (c.big ? 17 : 10), SK).outline(), c); return { behind: [up(-1), up(1)], front: [] }; }
    return { behind: [arm(c, -1, 'up'), arm(c, 1, 'up')], front: [] };
  }
  const own = L.arms && L.arms(c);
  if (own) return own;
  if (L.wave) return { behind: [arm(c, -1, 'up'), arm(c, 1, 'down')], front: [] };
  return { behind: [arm(c, -1, 'down'), arm(c, 1, 'down')], front: [] };
}

function boboLayer(big, x, cy) {
  const l = wl();
  if (big) {
    l.ell(x, cy - 0.5, 12.5, 5.6, 'W').outline();
    l.where((xx, yy) => l.g[yy][xx] === 'W' && ((xx - x + 1.5) / 12.5) ** 2 + ((yy - cy + 2) / 5.6) ** 2 > 1, 'S');
    return l.px('K', [x - 3, cy], [x - 3, cy + 1], [x + 3, cy], [x + 3, cy + 1], [x - 1, cy + 2], [x, cy + 3], [x + 1, cy + 2]).rect(x - 7, cy + 2, x - 6, cy + 2, 'M').rect(x + 6, cy + 2, x + 7, cy + 2, 'M').px('S', [x - 1, cy + 5], [x + 1, cy + 5], [x, cy + 4]);
  }
  l.ell(x, cy, 6.5, 3.3, 'W').outline();
  l.edge('W', 'S', 'b', { against: 'K' });
  return l.px('K', [x - 2, cy], [x + 2, cy], [x - 1, cy + 1], [x, cy + 2], [x + 1, cy + 1]).px('M', [x - 4, cy + 1], [x + 4, cy + 1]);
}

function crop(l, ax, flip) {
  let x0 = l.w, y0 = l.h, x1 = -1, y1 = -1;
  for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (l.g[y][x] !== null) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Layer(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.g[y - y0][x - x0] = l.g[y][x];
  out.cx = ax - x0;
  if (flip) { out.flipX(); out.cx = out.w - 1 - out.cx; }
  return out;
}

// ---------- tiny ----------
// Hand-drawn, 5 wide before the outline (7 with it, so a row can share outlines at 6 apart).
// Each eye is a glint and a pupil side by side under its bump. k is the mouth: it only shows (red) when happy.
// head: how many rows are head and hat.
const TINY = {
  friggle: { head: 3, rows: ['GG.GG', 'WKGWK', 'MGkGM', 'VWRWV', 'VVRVV', 'KK.KK'] },
  biggle: { head: 3, rows: ['GG.GG', 'WKGWK', 'GGkGG', 'MMUMM', 'GG.GG'] },
  tiggle: { head: 3, rows: ['GG.GG', 'WKGWK', 'GGkGG', 'GGSGG', 'GGSGG'] },
  froggle: { head: 3, rows: ['.GG.GG.', '.WKGWK.', '.GGkGG.', '.GYYYG.', 'WWWWWWW', 'WKWWWKW', 'MWWKWWM', '.WWWSS.'], solo: ['GG.GG', 'WKGWK', 'GGkGG', 'GYYYG', 'GG.GG'] },
  tilly: { head: 3, rows: ['CC.CC', 'WKCWK', 'MCkCM', 'WWWWW', 'WSWSW', 'CC.CC'] },
  princess: { head: 4, rows: ['.YRY.', 'MMYMM', 'UKMUK', 'RMkMR', 'WMRMW', 'MMMMM', 'WWWWW'] },
  pip: { head: 5, rows: ['.KKK.', '.RRR.', 'KKKKK', 'WKPYK', 'MPkPY', 'NWYWN', 'NNYNN', 'KK.KK'] },
  rhubarb: { head: 4, rows: ['.NNN.', 'NNNNN', 'WKMWK', 'RMkMR', 'WMWMW', 'WMWMW', 'MM.MM'] },
  cino: { head: 3, rows: ['AA.AA', 'NKANK', 'MAkAM', 'WWWWW', 'WWNWW', 'AA.AA'] },
  pep: { head: 3, rows: ['NN.NN', 'WKNWK', 'MNkNM', 'RWRWR', 'NNWNN', 'NW.WN'] },
  chriggle: { head: 5, rows: ['..RR.', '.RRRW', 'WWWWW', 'GKDGK', 'MDkDM', 'RRRRR', 'DRDDD', 'DD.DD'] },
  ilc: { head: 5, rows: ['N...N', 'NN.NN', 'GG.GG', 'WKGWK', 'GGkGG', 'RRYRR', 'GG.GG'] },
  mermiggle: { head: 3, rows: ['GG.GG', 'WKGWK', 'MGkGM', 'GWWWG', 'CBCBC', '.CBC.C', '..CCCC'] },
  fig: { head: 3, rows: ['RR.RR', 'WKRWK', 'MOkOM', 'YYYYY', 'GGGGG', 'BBBBB', 'PP.PP'] },
  glitter: { head: 3, rows: ['.CC.PP.', '.WKMWK.', '.YMkMC.', 'WMMMMPW', 'WWPMYWW', '.PP.YY.'] },
  zombiggle: { head: 3, rows: ['SS.NN', 'WKSNK', 'GSUSS', 'NNMNN', 'NNNNN', 'SS.SS'] },
  gecko: { head: 3, rows: ['CC.PP', 'WKCWK', 'MCkCM', 'PCCMM', 'CMCPP', 'CC.PP'] },
  fraggle: { head: 3, rows: ['KK.KK', 'RKKRK', 'MKkKM', 'PKRKP', 'PPKPP', 'PPKPP'] },
  jiggle: { head: 3, rows: ['.GG...GG.', '.WKGGGWK.', '.MGkkkGM.', 'GGGGGGGGG', 'GGYYYYYGG', 'GGYYYYYGD', 'GGGYYYGGD', '.GG...GD.'] },
};

function tinyFrog(who, o) {
  const L = LOOK[who], T = TINY[who], mood = o.mood || L.mood || 'calm';
  let rows = who === 'froggle' && o.bobo === false ? T.solo : T.rows;
  if (o.part === 'head') rows = rows.slice(0, T.head);
  const w = Math.max(...rows.map((r) => r.length)), l = layer(w + 2, rows.length + 2);
  rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') l.set(xx + 1, yy + 1, ch === 'k' ? (mood === 'happy' ? 'R' : r.slice(0, xx).replace(/k/g, '').slice(-1)) : ch); }));
  l.outline(L.line || 'K');
  return crop(l, Math.floor((w + 1) / 2), o.flip);
}

// ---------- the three scales ----------

function frog(who, scale, o = {}) {
  const L = LOOK[who];
  if (!L) throw new Error(`gang-kit: no frog called "${who}" (see CAST)`);
  if (scale === 'tiny') return tinyFrog(who, o);
  const big = scale === 'big', lil = !!L.little, g = GEO[scale][lil ? 's' : 'n'];
  const c = { who, L, big, lil, g, x: CX, y: HY, mood: o.mood || L.mood || 'calm', arms: o.arms || 'down', part: o.part || 'all', line: L.line || 'K', ty: HY + g.chin + 1, tb: HY + g.tb, tw: g.tw };
  const out = wl(), add = (l) => { if (l) out.draw(l); };
  if (c.part === 'head') { if (L.under) add(L.under(c)); add(headLayer(c)); if (L.hat) add(L.hat(c)); return crop(out, CX, o.flip); }
  const arms = armsFor(c);
  if (L.back) add(L.back(c));
  if (L.bobo && o.bobo !== false) add(boboLayer(big, CX, HY + (big ? 27 : 15)));
  if (!L.merge) add(L.body ? L.body(c) : bodyLayer(c));
  arms.behind.forEach(add);
  if (L.under) add(L.under(c));
  add(headLayer(c));
  if (L.hat) add(L.hat(c));
  if (L.neck) add(L.neck(c));
  arms.front.forEach(add);
  return crop(out, CX, o.flip);
}

export const big = (who, opts) => frog(who, 'big', opts);
export const mid = (who, opts) => frog(who, 'mid', opts);
export const tiny = (who, opts) => frog(who, 'tiny', opts);

// How big a frog will come out: { w, h, cx }. scale: 'big', 'mid' or 'tiny'.
export function sizeOf(who, scale, opts) {
  const l = frog(who, scale, opts);
  return { w: l.w, h: l.h, cx: l.cx };
}

// Draws a frog onto a scene with the middle of its head on column x and its lowest row on row footY.
export function stand(scene, frogLayer, x, footY) {
  return scene.draw(frogLayer, Math.round(x) - frogLayer.cx, footY - frogLayer.h + 1);
}

// Bobo the dumpling on his own.
export function bobo(scale = 'big') {
  if (scale === 'tiny') {
    const l = layer(9, 6).rows(1, 1, ['WWWWWWW', 'WKWWWKW', 'MWWKWWM', '.WWWSS.']).outline();
    l.cx = 4;
    return l;
  }
  return crop(boboLayer(scale === 'big', CX, HY), CX, false);
}
