/* Overworld tileset, painted in code from the master palette (no images, no noise: every
 * speckle comes from a fixed hash pattern). Tiles are 16x16; tall objects (round trees, lamps,
 * buildings) are larger and drawn depth-sorted by the world renderer.
 * Look: sunny, soft and round. Grass with tufts, flower beds, swaying tall grass where critters
 * hide, warm dirt paths, a lily pond, picket fences and storybook cottages.
 *
 *   SH.tiles.get(key, variant, frame) -> canvas      (cached)
 *   SH.tiles.building(spec) -> canvas                 (roof, walls, windows, door, sign)
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const T = 16;
  const C = (n) => P.IDX[n];
  const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  /* tiny palette-index canvas */
  function Pix(w, h) {
    const px = new Uint8Array(w * h);
    const o = {
      w, h, px,
      set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = typeof c === 'string' ? C(c) : c; },
      get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : 0; },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) o.set(x + i, y + j, c); return o; },
      fill(c) { return o.rect(0, 0, w, h, c); },
      hline(x0, x1, y, c) { for (let x = x0; x <= x1; x++) o.set(x, y, c); },
      vline(x, y0, y1, c) { for (let y = y0; y <= y1; y++) o.set(x, y, c); },
      // filled ellipse; shade(dx, dy) picks the colour per pixel (dx, dy normalised -1..1)
      oval(cx, cy, rx, ry, shade) {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) o.set(x, y, typeof shade === 'function' ? shade(dx, dy, x, y) : shade);
        }
      },
      // 1px outline in `c` around every opaque pixel (exterior only)
      outline(c) {
        const add = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (px[y * w + x]) continue;
          if (o.get(x - 1, y) || o.get(x + 1, y) || o.get(x, y - 1) || o.get(x, y + 1)) add.push([x, y]);
        }
        for (const [x, y] of add) o.set(x, y, c);
        return o;
      },
    };
    return o;
  }

  function toCanvas(p) {
    const cv = document.createElement('canvas'); cv.width = p.w; cv.height = p.h;
    const x = cv.getContext('2d'); const id = x.createImageData(p.w, p.h);
    for (let i = 0; i < p.px.length; i++) { const v = p.px[i]; if (!v) continue; const c = P.RGB[v]; id.data.set([c[0], c[1], c[2], 255], i * 4); }
    x.putImageData(id, 0, 0);
    return cv;
  }

  /* ---------------- ground ---------------- */
  // little three-pixel grass tufts: a light tip over a darker root
  function tuft(p, x, y, light = 'lime', dark = 'leaf') { p.set(x, y, light); p.set(x - 1, y + 1, dark); p.set(x + 1, y + 1, dark); p.set(x, y + 1, light); }
  function grass(v) {
    const p = Pix(T, T).fill('grass');
    for (let k = 0; k < 3; k++) tuft(p, 2 + ((hash(v, k) * 12) | 0), 2 + ((hash(k, v, 3) * 11) | 0));
    if (v === 2) { p.set(4, 4, 'mint'); p.set(11, 11, 'mint'); }
    if (v === 4) { p.set(9, 6, 'white'); p.set(8, 6, 'lemon'); p.set(10, 6, 'lemon'); p.set(9, 5, 'lemon'); p.set(9, 7, 'lemon'); }   // a lone daisy
    return p;
  }
  // flower beds: clusters of five-petal flowers on grass (walkable)
  const FLOWER_SETS = [['pink', 'lemon'], ['white', 'honey'], ['lavender', 'butter'], ['blush', 'rose'], ['lemon', 'orange'], ['rose', 'butter']];
  function bloom(p, x, y, petal, eye) {
    p.set(x, y - 1, petal); p.set(x - 1, y, petal); p.set(x + 1, y, petal); p.set(x, y + 1, petal); p.set(x, y, eye);
    p.set(x + 1, y + 2, 'leaf'); p.set(x, y + 2, 'leaf');
  }
  function flowers(v) {
    const p = grass(v % 3);
    const spots = [[3, 3], [10, 2], [6, 8], [13, 8], [2, 12], [9, 13]];
    spots.forEach(([x, y], i) => {
      const s = FLOWER_SETS[(v + i * 2) % FLOWER_SETS.length];
      bloom(p, x + ((hash(v, i, 4) * 2) | 0), y + ((hash(i, v, 5) * 2) | 0), s[0], s[1]);
    });
    return p;
  }
  // tall grass: where critters hide (blades sway between two frames)
  function tall(v, frame) {
    // tall grass: fans of blades in staggered clumps, lit on the left, that sway between two frames
    const p = Pix(T, T);   // transparent: the baked ground (darker under tall grass) shows through
    const clumps = [[3, 7], [11, 6], [7, 15], [14, 14], [0, 14]].map(([x, y], i) => [x + ((v + i) % 2), y]);
    for (const [cx, base] of clumps) {
      for (let dx = -2; dx <= 2; dx++) {
        const h = [4, 6, 8, 6, 4][dx + 2] + Math.floor(hash(cx * 3 + dx, v, base) * 2);
        for (let k = 0; k < h; k++) {
          const t = k / h, top = t > 0.5;
          const x = cx + dx + Math.round(dx * t * 0.8) + (top && frame ? (dx <= 0 ? 1 : 0) : 0);
          let c = t < 0.2 ? 'leaf' : t < 0.55 ? 'grass' : t < 0.85 ? 'lime' : 'mint';
          if (dx > 0 && t < 0.7) c = t < 0.35 ? 'forest' : 'leaf';   // the shadow side of the clump
          p.set(x, base - k, c);
        }
      }
    }
    return p;
  }
  function path(v) {
    const p = Pix(T, T).fill('sand');
    for (let k = 0; k < 5; k++) {
      const x = (hash(v, k, 7) * 15) | 0, y = (hash(k, v, 9) * 15) | 0;
      p.set(x, y, k < 2 ? 'tan' : 'cream'); if (k === 0) p.set(x + 1, y, 'tan');
    }
    if (v === 1) { p.set(5, 9, 'cream'); p.set(6, 9, 'cream'); p.set(5, 10, 'tan'); p.set(6, 10, 'tan'); }   // a pebble
    return p;
  }
  function cliff(v, capped) {
    // a grassy ledge: warm earth face with soft strata, a rounded grass lip on top
    const p = Pix(T, T).fill('tan');
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      if ((y + Math.floor(Math.sin((x + v * 3) * 0.7) * 1.5)) % 6 === 0) p.set(x, y, 'sand');
      if ((y + Math.floor(Math.sin((x + v * 3) * 0.7) * 1.5)) % 6 === 5) p.set(x, y, 'cocoa');
    }
    p.hline(0, 15, 15, 'cocoa');
    if (capped) {
      for (let x = 0; x < T; x++) {
        const d = 4 + ((x * 7 + v) % 5 === 0 ? 1 : 0);
        for (let y = 0; y < d; y++) p.set(x, y, y === d - 1 ? 'leaf' : y === 0 ? 'lime' : 'grass');
        if ((x + v) % 5 === 2) p.set(x, d, 'leaf');
      }
    }
    return p;
  }
  function water(v, frame) {
    const p = Pix(T, T).fill('sky');
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if ((x * 2 + y * 3 + v * 5) % 17 === 0) p.set(x, y, 'ocean');
    // drifting ripples
    const r = (frame + v) % 2;
    p.hline(3 + r, 6 + r, 4, 'ice'); p.hline(10 - r, 13 - r, 11, 'ice'); p.set(4 + r, 3, 'cloud');
    if (v === 1) {   // a lily pad with a flower
      p.oval(9, 6, 3.5, 2.5, (dx) => (dx > 0.3 ? 'leaf' : 'grass'));
      p.set(9, 6, 'sky'); p.set(10, 6, 'sky');
      p.set(8, 5, 'blush'); p.set(7, 5, 'pink'); p.set(8, 4, 'pink'); p.set(9, 5, 'pink');
    }
    return p;
  }

  /* ---------------- objects ---------------- */
  // leafy volume made of overlapping clumps; each clump is lit from the upper left, so the crown
  // reads as a cluster of rounded masses instead of one flat ball
  function clumps(p, list, cols, ox = 0, oy = 0) {
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      let best = null, bd = 1e9;
      for (const c of list) { const d = Math.hypot(x + 0.5 - c[0] - ox, y + 0.5 - c[1] - oy) / c[2]; if (d < 1 && d <= bd + 0.25) { bd = d; best = c; } }
      if (!best) continue;
      const nx = (x + 0.5 - best[0] - ox) / best[2], ny = (y + 0.5 - best[1] - oy) / best[2];
      let f = 2.3 - (nx * 0.55 + ny * 0.85) * 1.6 - (best[3] || 0);
      if (bd > 0.82 && nx + ny > 0.2) f -= 1;   // the clump's own shadowed underside
      const i = Math.max(0, Math.min(cols.length - 1, Math.floor(f + ((x + y) & 1 ? 0.12 : -0.12))));
      p.set(x, y, cols[i]);
    }
  }
  // round storybook tree: a clustered crown with fruit or blossom, a trunk with a root flare (22 x 30)
  function tree(v) {
    const p = Pix(22, 30);
    p.rect(9, 18, 4, 11, 'cocoa'); p.vline(9, 18, 28, 'tan'); p.vline(10, 21, 24, 'sand');
    p.set(11, 23, 'ink'); p.set(11, 24, 'ink'); p.hline(7, 14, 28, 'cocoa'); p.set(8, 27, 'cocoa'); p.set(13, 27, 'cocoa');
    clumps(p, [[11, 16, 6, 0.6], [5.5, 13.5, 5.2, 0.3], [16.5, 13.5, 5.2, 0.4], [11, 10, 7.5], [6.5, 7.5, 5], [15.5, 7.5, 5], [11, 4.5, 4.6]],
      ['forest', 'leaf', 'grass', 'lime', 'mint']);
    const fruit = [['cherry', 'pink'], ['orange', 'butter'], ['pink', 'white'], ['cherry', 'pink']][v % 4];
    for (const [x, y] of [[5, 9], [14, 6], [12, 13], [4, 15], [17, 12]]) { p.set(x, y, fruit[0]); p.set(x + 1, y, fruit[0]); p.set(x, y + 1, fruit[0]); p.set(x + 1, y + 1, fruit[0] === 'pink' ? 'rose' : 'rust'); p.set(x, y, fruit[1]); }
    p.outline('forest');
    return p;
  }
  function bush(v) {
    const p = Pix(T, T);
    clumps(p, [[8, 10.5, 5.5, 0.5], [4.5, 10, 4], [11.5, 10.5, 4, 0.3], [8, 7, 4.5]], ['forest', 'leaf', 'grass', 'lime', 'mint']);
    const berry = v % 2 ? 'cherry' : 'lilac';
    for (const [x, y] of [[4, 9], [9, 7], [12, 11], [6, 12]]) { p.set(x, y, berry); p.set(x, y - 1, 'white'); }
    p.outline('forest');
    return p;
  }
  function rock(v) {
    const p = Pix(T, T);
    p.oval(8, 10, 6.5, 5, (dx, dy) => (dx + dy < -0.7 ? 'paper' : dx + dy < 0.3 ? 'cream' : dx + dy < 1 ? 'sand' : 'tan'));
    p.hline(5, 9, 6, 'lime'); p.hline(4, 6, 7, 'grass'); p.set(6, 6, 'mint');   // a cap of moss
    p.outline('cocoa');
    return p;
  }
  function fence(horizontal) {
    // white picket fence
    const p = Pix(T, T);
    if (horizontal) {
      for (const x of [1, 6, 11]) { p.rect(x, 4, 3, 11, 'white'); p.vline(x + 2, 5, 14, 'cloud'); p.set(x + 1, 3, 'white'); }
      p.rect(0, 7, 16, 2, 'paper'); p.hline(0, 15, 8, 'cloud'); p.rect(0, 11, 16, 2, 'paper'); p.hline(0, 15, 12, 'cloud');
    } else {
      p.rect(6, 1, 4, 15, 'white'); p.vline(9, 1, 15, 'cloud'); p.hline(7, 8, 0, 'white');
    }
    p.outline('lilac');
    return p;
  }
  function lamp(frame) {
    // a little garden lantern on a post, glowing honey
    const p = Pix(T, 24);
    p.rect(7, 10, 2, 13, 'grape'); p.vline(7, 10, 22, 'lilac'); p.rect(5, 21, 6, 2, 'grape');
    p.rect(4, 3, 8, 7, 'grape'); p.rect(5, 4, 6, 5, frame === 1 ? 'butter' : 'lemon'); p.set(6, 5, 'white'); p.rect(5, 7, 6, 2, 'honey');
    p.hline(3, 12, 2, 'lilac'); p.hline(5, 10, 1, 'lilac'); p.set(7, 0, 'lilac'); p.set(8, 0, 'lilac');
    p.outline('ink');
    return p;
  }
  function sign() {
    const p = Pix(T, T);
    p.rect(7, 9, 2, 6, 'cocoa');
    p.rect(2, 3, 12, 7, 'sand'); p.hline(2, 13, 3, 'cream'); p.hline(2, 13, 9, 'tan');
    p.hline(4, 11, 5, 'cocoa'); p.hline(4, 9, 7, 'cocoa');
    p.set(12, 4, 'pink'); p.set(13, 5, 'pink'); p.set(12, 5, 'lemon');   // a flower tucked on the corner
    p.outline('cocoa');
    return p;
  }
  function mailbox() {
    const p = Pix(T, 20);
    p.rect(7, 10, 2, 9, 'cocoa');
    p.rect(3, 4, 10, 6, 'sky'); p.hline(4, 11, 3, 'sky'); p.hline(4, 11, 4, 'ice'); p.rect(3, 8, 10, 2, 'ocean');
    p.rect(12, 1, 1, 5, 'cherry'); p.rect(13, 1, 2, 2, 'cherry');   // the flag is up: mail!
    p.rect(4, 5, 3, 2, 'white');
    p.outline('ink');
    return p;
  }
  function mushroom(v) {
    const p = Pix(T, 20);
    p.rect(6, 11, 4, 8, 'paper'); p.vline(9, 11, 18, 'cream');
    p.oval(8, 9, 7.5, 5, (dx, dy) => (dy > 0.55 ? 'berry' : dx + dy < -0.6 ? 'pink' : 'rose'));
    for (const [x, y] of [[5, 7], [10, 6], [8, 9], [12, 9]]) { p.set(x, y, 'white'); p.set(x + 1, y, 'white'); }
    p.hline(3, 12, 13, 'berry');
    p.outline('ink');
    return p;
  }
  function stump() {
    const p = Pix(T, T);
    p.rect(3, 7, 10, 7, 'cocoa'); p.vline(4, 7, 13, 'tan'); p.vline(8, 8, 13, 'ink');
    p.oval(8, 6.5, 5.5, 2.5, (dx, dy) => (Math.hypot(dx, dy) < 0.55 ? 'sand' : 'cream'));
    p.set(8, 6, 'tan');
    p.hline(2, 13, 14, 'cocoa'); p.set(12, 9, 'lime'); p.set(12, 10, 'grass');
    p.outline('ink');
    return p;
  }
  function hive() {
    const p = Pix(T, 20);
    p.rect(7, 15, 2, 4, 'cocoa');
    for (const [y, w] of [[2, 3], [5, 5], [8, 6], [11, 5], [14, 4]]) { p.oval(8, y + 1, w, 1.9, (dx) => (dx < -0.3 ? 'lemon' : dx < 0.4 ? 'honey' : 'orange')); }
    p.rect(7, 10, 2, 2, 'cocoa');
    p.outline('ink');
    return p;
  }

  /* ---------------- interiors ---------------- */
  function floor(v) {
    const p = Pix(T, T).fill('sand');
    for (let y = 0; y < T; y += 4) { p.hline(0, 15, y + 3, 'tan'); const seam = (v * 5 + y * 7 + 3) % 16; p.vline(seam, y, y + 2, 'tan'); p.set((seam + 7) % 16, y + 1, 'cream'); }
    return p;
  }
  function wall(v, window_) {
    // striped cream wallpaper over a wooden dado
    const p = Pix(T, T).fill('paper');
    for (let x = v % 2 * 2; x < T; x += 4) p.vline(x, 0, 10, 'blush');
    p.rect(0, 11, 16, 5, 'tan'); p.hline(0, 15, 11, 'sand'); p.hline(0, 15, 15, 'cocoa');
    if (window_) {
      p.rect(3, 1, 10, 9, 'cocoa'); p.rect(4, 2, 8, 7, 'sky'); p.rect(4, 6, 8, 3, 'ice');
      p.vline(8, 2, 8, 'cocoa'); p.hline(4, 11, 5, 'cocoa'); p.set(5, 3, 'white'); p.set(10, 7, 'cloud');
      p.rect(2, 9, 12, 2, 'leaf'); for (const x of [3, 6, 9, 12]) p.set(x, 9, x % 2 ? 'pink' : 'lemon');   // window box
    }
    return p;
  }
  function counter() { const p = Pix(T, T); p.rect(0, 2, 16, 4, 'cream'); p.hline(0, 15, 2, 'white'); p.rect(0, 6, 16, 10, 'tan'); p.rect(2, 8, 5, 6, 'sand'); p.rect(9, 8, 5, 6, 'sand'); p.hline(0, 15, 6, 'cocoa'); return p; }
  function bed() {
    const p = Pix(T, 32);
    p.rect(1, 0, 14, 4, 'tan'); p.hline(1, 14, 0, 'sand');
    p.rect(2, 4, 12, 5, 'white'); p.hline(2, 13, 8, 'cloud');
    p.rect(1, 9, 14, 20, 'pink'); p.rect(2, 10, 12, 2, 'blush'); p.vline(1, 9, 28, 'rose'); p.vline(14, 9, 28, 'rose');
    for (let y = 14; y < 28; y += 5) for (let x = 3; x < 13; x += 4) { p.set(x, y, 'white'); p.set(x + 1, y + 1, 'lemon'); }
    p.rect(1, 29, 14, 2, 'tan');
    p.outline('cocoa');
    return p;
  }
  function shelf() {
    const p = Pix(T, T).fill('tan');
    const books = ['rose', 'aqua', 'lemon', 'lilac', 'sky', 'orange', 'grass', 'pink'];
    for (const y0 of [1, 8]) { for (let x = 1; x < 15; x++) { const c = books[(x * 3 + y0) % books.length]; p.vline(x, y0 + ((x * 5) % 3 === 0 ? 1 : 0), y0 + 5, c); } p.hline(0, 15, y0 + 6, 'cocoa'); }
    return p;
  }
  function stove(frame) {
    // a round cast-iron stove with a kettle and a cosy glow
    const p = Pix(T, T).fill('paper');
    for (let x = 0; x < T; x += 4) p.vline(x, 0, 15, 'blush');
    p.rect(3, 5, 10, 10, 'grape'); p.rect(4, 6, 8, 8, 'shade');
    p.rect(5, 9, 6, 4, frame === 1 ? 'honey' : 'orange'); p.hline(6, 9, 10, frame === 2 ? 'butter' : 'lemon');
    p.rect(6, 1, 4, 3, 'sky'); p.set(10, 2, 'sky'); p.set(11, 1, 'sky'); p.hline(6, 9, 1, 'ice');   // kettle
    p.hline(2, 13, 4, 'lilac'); p.hline(3, 12, 15, 'grape');
    return p;
  }
  function table() { const p = Pix(T, T); p.rect(1, 3, 14, 7, 'white'); for (let x = 1; x < 15; x += 2) p.set(x, 3, 'pink'); p.hline(1, 14, 9, 'blush'); p.rect(2, 10, 2, 5, 'tan'); p.rect(12, 10, 2, 5, 'tan'); p.rect(6, 4, 3, 3, 'sky'); p.set(9, 5, 'lemon'); p.outline('cocoa'); return p; }
  function plant() { const p = Pix(T, T); p.rect(4, 10, 8, 5, 'orange'); p.hline(4, 11, 10, 'honey'); p.oval(8, 6, 5, 4.5, (dx, dy) => (dx + dy < 0 ? 'lime' : 'grass')); p.set(6, 4, 'pink'); p.set(10, 5, 'lemon'); p.outline('cocoa'); return p; }
  function rug(v) { const p = Pix(T, T).fill('lavender'); for (let i = 0; i < T; i++) { p.set(i, (i + v) % 4 === 0 ? 7 : 8, 'white'); } p.hline(0, 15, 0, 'lilac'); p.hline(0, 15, 15, 'lilac'); return p; }
  function mat() { const p = Pix(T, T).fill('sand'); p.rect(2, 4, 12, 10, 'rose'); p.rect(3, 5, 10, 8, 'pink'); p.hline(3, 12, 8, 'butter'); return p; }

  /* ---------------- buildings ---------------- */
  // roof ramps dark -> light
  const ROOFS = {
    rose: ['berry', 'rose', 'pink', 'blush'], sky: ['navy', 'ocean', 'sky', 'ice'],
    mint: ['teal', 'aqua', 'seafoam', 'mint'], lilac: ['grape', 'lilac', 'lavender', 'blush'], honey: ['rust', 'orange', 'honey', 'lemon'],
  };
  const ICONS = {
    home: ['...g...', '..ggg..', '.ggggg.', '.g.g.g.'],
    book: ['.ggggg.', 'gg.g.gg', 'gg.g.gg', '.ggggg.'],
    leaf: ['...gg..', '..ggg..', '.ggg...', 'g......'],
  };
  /* spec: { w, h (tiles), roof, door: column, windows: [cols], icon } */
  function building(spec) {
    const W = spec.w * T, H = spec.h * T;
    const p = Pix(W, H);
    const wallTop = H - 2 * T + 2;
    const R = ROOFS[spec.roof] || ROOFS.rose;
    // a soft, rounded roof: scalloped shingle rows with a bright ridge, eaves rounded at the ends
    for (let y = 0; y < wallTop; y++) {
      const inset = y < 4 ? 4 - y : 0;
      for (let x = inset; x < W - inset; x++) {
        const row = Math.floor(y / 5), off = row % 2 ? 3 : 0;
        const sc = (x + off) % 6, yy = y % 5;
        let c = R[2];
        if (yy === 4 || (yy === 3 && (sc === 0 || sc === 5))) c = R[1];
        if (yy === 0 && sc > 1 && sc < 5) c = R[3];
        if (y >= wallTop - 3) c = R[0];
        p.set(x, y, c);
      }
    }
    p.hline(5, W - 6, 1, R[3]); p.hline(4, W - 5, 2, R[3]);
    // chimney with a puff of steam
    if (spec.chimney !== false) { const cx = W - 16; p.rect(cx, 0, 6, 7, 'cocoa'); p.hline(cx, cx + 5, 0, 'tan'); p.vline(cx, 1, 6, 'tan'); }
    // cream walls with timber trim
    for (let y = wallTop; y < H; y++) for (let x = 0; x < W; x++) {
      let c = 'cream';
      if (y === wallTop || y === wallTop + 1) c = 'tan';
      else if (x === 0 || x === W - 1 || (x % 32 === 0)) c = 'tan';
      else if ((x + y) % 9 === 0) c = 'paper';
      p.set(x, y, c);
    }
    p.hline(0, W - 1, H - 1, 'cocoa'); p.hline(0, W - 1, H - 2, 'sand');
    // round-topped windows with flower boxes
    for (const col of spec.windows || []) {
      const x0 = col * T + 3, y0 = wallTop + 5;
      p.rect(x0 - 1, y0, 12, 10, 'cocoa'); p.hline(x0, x0 + 9, y0 - 1, 'cocoa');
      p.rect(x0, y0 + 1, 10, 8, 'sky'); p.hline(x0 + 1, x0 + 8, y0, 'sky'); p.rect(x0, y0 + 5, 10, 4, 'ice');
      p.vline(x0 + 4, y0, y0 + 8, 'cocoa'); p.vline(x0 + 5, y0, y0 + 8, 'cocoa'); p.set(x0 + 1, y0 + 1, 'white'); p.set(x0 + 2, y0 + 1, 'white');
      p.rect(x0 - 1, y0 + 9, 12, 3, 'leaf'); p.hline(x0 - 1, x0 + 10, y0 + 11, 'cocoa');
      for (let i = 0; i < 5; i++) p.set(x0 + i * 2 + 1, y0 + 8, ['pink', 'lemon', 'white', 'pink', 'lavender'][i]);
    }
    // a rounded door with a heart window and a welcome step
    if (spec.door != null) {
      const x0 = spec.door * T + 2, y0 = H - 22;
      for (let y = 0; y < 22; y++) for (let x = 0; x < 12; x++) {
        const top = y < 4 && (x - 5.5) ** 2 + (y - 5) ** 2 > 36;
        if (top) continue;
        p.set(x0 + x, y0 + y, x === 0 || x === 11 || y === 0 || (y < 3 && (x < 2 || x > 9)) ? 'cocoa' : x < 6 ? 'rose' : 'berry');
      }
      for (let y = y0 + 6; y < y0 + 20; y += 5) p.hline(x0 + 2, x0 + 9, y, 'berry');
      p.set(x0 + 4, y0 + 4, 'pink'); p.set(x0 + 6, y0 + 4, 'pink'); p.hline(x0 + 4, x0 + 6, y0 + 5, 'pink'); p.set(x0 + 5, y0 + 6, 'pink');
      p.set(x0 + 9, y0 + 12, 'lemon'); p.set(x0 + 9, y0 + 13, 'honey');
      p.hline(x0 - 1, x0 + 12, H - 1, 'sand');
      const ic = ICONS[spec.icon];
      if (ic) {
        const ix = x0 + 2, iy = wallTop - 9;
        p.rect(ix - 1, iy - 1, 9, ic.length + 2, 'paper'); p.hline(ix - 1, ix + 7, iy + ic.length + 1, 'tan');
        ic.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'g') p.set(ix + x, iy + y, R[1]); }));
      }
    }
    p.outline('ink');
    return p;
  }

  const PAINT = {
    grass, flowers, tall, path, water,
    cliff: (v) => cliff(v, false), cliffCap: (v) => cliff(v, true),
    tree, bush, rock, fenceH: () => fence(true), fenceV: () => fence(false), lamp, sign, mailbox: () => mailbox(), mushroom, stump: () => stump(), hive: () => hive(),
    floor, wall: (v) => wall(v, false), window: (v) => wall(v, true), counter, bed, shelf, stove, table, plant: () => plant(), rug, mat,
  };
  const ANIMATED = new Set(['tall', 'water', 'lamp', 'stove']);
  const cache = new Map();
  function get(key, variant = 0, frame = 0) {
    const k = key + ':' + variant + ':' + frame;
    let c = cache.get(k);
    if (!c) {
      const f = PAINT[key];
      if (!f) throw new Error('tile ' + key);
      c = toCanvas(ANIMATED.has(key) ? f(variant, frame) : f(variant));
      cache.set(k, c);
    }
    return c;
  }
  const bcache = new Map();
  function buildingCanvas(spec) {
    const k = JSON.stringify(spec);
    if (!bcache.has(k)) bcache.set(k, toCanvas(building(spec)));
    return bcache.get(k);
  }

  SH.tiles = { T, get, building: buildingCanvas, toCanvas, Pix, hash, PAINT };
})(typeof window !== 'undefined' ? window : globalThis);
