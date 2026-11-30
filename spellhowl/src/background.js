/* SPELLKIN battle backdrops: sunny, round and soft, painted like a 16-bit title screen.
 *
 * Static layers are built once per size into a palette-index buffer, so every pixel stays inside
 * the master palette. Gradients use ordered (Bayer) dithering in a narrow band where one colour
 * meets the next; volumes (clouds, hills, tree crowns, platforms) are lit from the upper left with
 * a few hard tones plus a dithered seam. Animated layers (drifting clouds, petals, butterflies,
 * fireflies, motes, light shafts) are drawn per frame. Themes:
 *   meadow : midday, towering clouds, rolling hills, blossom branch   (Clover Meadow)
 *   glade  : under a leafy canopy, trunks, light shafts, mushrooms    (Mossy Glade)
 *   hill   : golden hour, lavender distance, honey light               (Honey Hill)
 *   rain   : a soft grey-lilac rainy day, heavy clouds, puddles, rain  (Clover Meadow in the rain)
 * Battle platforms (grassy pads with an earth rim) are painted under each fighter.
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const C = P.IDX;
  const HEX = (n) => P.HEX[C[n]];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // pick from a dark->light list by a float index, dithering only near the seam (k = seam sharpness)
  function ramp(cols, f, x, y, k = 2.4) {
    f = Math.max(0, Math.min(cols.length - 1, f));
    const i = Math.floor(f), fr = f - i;
    if (i >= cols.length - 1) return cols[cols.length - 1];
    const q = Math.max(0, Math.min(1, (fr - 0.5) * k + 0.5));
    return q > bayer(x, y) ? cols[i + 1] : cols[i];
  }

  function layout(W, H, theme, groundAt) {
    const ground = groundAt || H - Math.max(10, Math.round(H * 0.075));
    const horizon = ground - Math.max(22, Math.round(Math.min(H, ground * 1.08) * 0.22));
    return { W, H, ground, horizon, theme };
  }

  const THEMES = {
    meadow: {
      sky: ['ocean', 'sky', 'ice', 'cloud'], sun: true, clouds: ['white', 'cloud', 'ice', 'sky'], tower: true,
      far: ['ice', 'cloud'], mid: ['aqua', 'seafoam', 'mint'], near: ['leaf', 'grass', 'lime'], trees: ['forest', 'leaf', 'grass', 'lime'],
      ground: ['leaf', 'grass', 'lime', 'mint'], flowers: ['pink', 'white', 'lemon', 'lavender', 'blush'], particles: 'petals', cottages: true,
      branch: { wood: ['cocoa', 'tan'], bloom: ['rose', 'pink', 'blush', 'white'], eye: 'lemon' }, pad: ['cocoa', 'tan', 'sand', 'leaf', 'grass', 'lime', 'mint'],
    },
    glade: {
      sky: ['mint', 'butter', 'paper', 'white'], sun: false, clouds: null,
      far: ['seafoam', 'mint'], mid: ['aqua', 'seafoam', 'mint'], near: ['forest', 'leaf', 'grass'], trees: ['forest', 'leaf', 'grass', 'lime'],
      ground: ['forest', 'leaf', 'grass', 'lime'], flowers: ['rose', 'lemon', 'white', 'lavender'], particles: 'fireflies', canopy: true, mushrooms: true,
      pad: ['cocoa', 'tan', 'sand', 'forest', 'leaf', 'grass', 'lime'],
    },
    hill: {
      sky: ['lilac', 'lavender', 'pink', 'blush', 'butter'], sun: true, sunLow: true, clouds: ['butter', 'blush', 'pink', 'lavender'],
      far: ['lavender', 'blush'], mid: ['lilac', 'lavender', 'blush'], near: ['leaf', 'grass', 'lime'], trees: ['forest', 'leaf', 'grass', 'honey'],
      ground: ['leaf', 'grass', 'lime', 'butter'], flowers: ['honey', 'white', 'pink', 'lemon'], particles: 'motes', cottages: true,
      branch: { wood: ['cocoa', 'tan'], bloom: ['orange', 'honey', 'lemon', 'butter'], eye: 'rust' }, pad: ['cocoa', 'tan', 'sand', 'leaf', 'grass', 'lime', 'butter'],
    },
    rain: {
      sky: ['lilac', 'lavender', 'lavender', 'ice', 'cloud'], sun: false, clouds: ['cloud', 'ice', 'lavender', 'lilac'], tower: true, overcast: true,
      far: ['lavender', 'ice'], mid: ['teal', 'aqua', 'seafoam'], near: ['forest', 'leaf', 'grass'], trees: ['forest', 'leaf', 'grass', 'lime'],
      ground: ['forest', 'leaf', 'grass', 'lime'], flowers: ['sky', 'white', 'lavender', 'ice'], particles: 'rain', cottages: true, puddles: true,
      pad: ['cocoa', 'tan', 'sand', 'forest', 'leaf', 'grass', 'lime'],
    },
  };
  // older theme names
  THEMES.hushwood = THEMES.meadow; THEMES.barrow = THEMES.glade; THEMES.spire = THEMES.hill;

  /* ---------------- painters (all write palette indices through set) ---------------- */

  // cumulus: a flat-bottomed heap of puffs. Each puff is lit from the upper left; the underside and
  // the side away from the sun sink into the darker tones; seams dither.
  function paintCloud(set, cx, base, w, h, seed, cols, opts = {}) {
    const r = rng(seed), puffs = [];
    const n = Math.max(3, Math.round(w / 9));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), arch = Math.sin(t * Math.PI);
      const pr = h * (0.32 + 0.42 * arch) * (0.8 + r() * 0.35);
      puffs.push([cx - w / 2 + w * (0.1 + t * 0.8) + (r() - 0.5) * 3, base - pr * 0.55 - h * 0.35 * arch, pr]);
    }
    if (opts.tall) for (let i = 0; i < 3; i++) puffs.push([cx + (r() - 0.6) * w * 0.25, base - h * (0.8 + i * 0.35), h * (0.42 - i * 0.07)]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9;
    for (const [px, py, pr] of puffs) { x0 = Math.min(x0, px - pr); x1 = Math.max(x1, px + pr); y0 = Math.min(y0, py - pr); }
    const dl = [cols[3], cols[2], cols[1], cols[0]].filter(Boolean);
    for (let y = Math.floor(y0); y <= base; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      let best = null, bd = 1e9;
      for (const p of puffs) { const d = Math.hypot(x + 0.5 - p[0], y + 0.5 - p[1]) / p[2]; if (d < 1 && d < bd) { bd = d; best = p; } }
      if (!best) continue;
      const nx = (x + 0.5 - best[0]) / best[2], ny = (y + 0.5 - best[1]) / best[2];
      const lit = -(nx * 0.62 + ny * 0.78);                    // facing the sun
      const low = (y - (base - h)) / h;                        // 0 at the top of the heap, 1 at the base
      let f = 2.2 + lit * 1.3 - low * 1.5 + (bd < 0.5 ? 0.25 : 0);
      if (y >= base - 1) f = Math.min(f, 0.6);
      set(x, y, ramp(dl, f, x, y, 2.6));
    }
  }

  // a rolling ridge: returns the top line
  function ridge(W, base, amp, n, seed) {
    const r = rng(seed * 131), humps = [];
    for (let i = -1; i <= n + 1; i++) humps.push({ x: (i + 0.2 + r() * 0.6) * (W / n), w: (0.55 + r() * 0.5) * (W / n), h: amp * (0.55 + r() * 0.45) });
    const top = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      let best = base;
      for (const hm of humps) { const d = (x - hm.x) / hm.w; if (Math.abs(d) < 1) best = Math.min(best, base - hm.h * Math.sqrt(1 - d * d)); }
      top[x] = best;
    }
    return top;
  }
  // shade a ridge: lit shoulders, slopes facing away darker, a bright crest rim, darker with depth
  function paintHills(set, W, top, bottom, cols) {
    for (let x = 0; x < W; x++) {
      const t = Math.round(top[x]);
      const slope = top[Math.min(W - 1, x + 2)] - top[Math.max(0, x - 2)];   // > 0: the ground rises to the left (lit)
      for (let y = t; y <= bottom; y++) {
        const depth = (y - t) / Math.max(4, bottom - t);
        let f = (cols.length - 1) * (0.62 + slope * 0.12 - depth * 0.9);
        if (y - t < 2) f += 0.9;
        set(x, y, ramp(cols, f, x, y));
      }
    }
  }

  // a round tree crown (cluster shaded) on a short trunk
  function paintTree(set, x, y, rad, cols, trunk = ['cocoa', 'tan']) {
    for (let k = 0; k < Math.max(2, rad * 0.8); k++) { set(x, y - k, trunk[0]); if (rad > 3) set(x - 1, y - k, trunk[1]); }
    const cy = y - rad * 0.8 - 1;
    const clumps = [[0, 0, rad], [-rad * 0.55, rad * 0.3, rad * 0.7], [rad * 0.55, rad * 0.3, rad * 0.7], [0, -rad * 0.5, rad * 0.65]];
    for (let yy = -rad * 2; yy <= rad; yy++) for (let xx = -rad * 2; xx <= rad * 2; xx++) {
      let best = null, bd = 1e9;
      for (const c of clumps) { const d = Math.hypot(xx - c[0], yy - c[1]) / c[2]; if (d < 1 && d < bd) { bd = d; best = c; } }
      if (!best) continue;
      const nx = (xx - best[0]) / best[2], ny = (yy - best[1]) / best[2];
      const f = 1.6 - (nx * 0.6 + ny * 0.8) * 1.4 - (yy > rad * 0.3 ? 0.6 : 0);
      set(Math.round(x + xx), Math.round(cy + yy), ramp(cols, f, Math.round(x + xx), Math.round(cy + yy)));
    }
    if (rad >= 4) { set(Math.round(x - rad * 0.4), Math.round(cy - rad * 0.6), cols[cols.length - 1]); set(Math.round(x - rad * 0.3), Math.round(cy - rad * 0.6), cols[cols.length - 1]); }
  }

  function paintCottage(set, x, y, roof) {
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 7; xx++) set(x + xx, y + yy, xx === 6 ? 'cream' : 'paper');
    for (let k = 0; k < 4; k++) for (let xx = -1 + k; xx <= 7 - k; xx++) set(x + xx, y - 1 - k, k === 0 ? roof[0] : xx < 3 ? roof[1] : roof[0]);
    set(x + 2, y + 1, 'sky'); set(x + 4, y + 2, 'rose'); set(x + 4, y + 3, 'rose');
    set(x + 5, y - 4, 'cocoa'); set(x + 5, y - 5, 'cocoa');
  }

  // a five-petal flower, scaled by distance (s = 0 tiny dot .. 2 big)
  function paintFlower(set, x, y, s, petal, eye, stem) {
    if (s <= 0) { set(x, y, petal); return; }
    if (s === 1) { set(x, y - 1, petal); set(x - 1, y, petal); set(x + 1, y, petal); set(x, y + 1, petal); set(x, y, eye); set(x, y + 2, stem); return; }
    for (const [dx, dy] of [[0, -2], [-1, -2], [1, -1], [2, -1], [-2, -1], [-2, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [-1, -1], [1, -2], [0, -1], [-1, 0], [1, 0]]) set(x + dx, y + dy, petal);
    set(x, y, eye); set(x, y - 1, eye); set(x - 1, y - 1, 'white');
    set(x, y + 2, stem); set(x, y + 3, stem); set(x + 1, y + 3, stem);
  }

  function paintPad(set, cx, cy, rx, cols) {
    const ry = Math.max(4, Math.round(rx * 0.26)), depth = 3;
    const [soil0, soil1, soil2, g0, g1, g2, g3] = cols;
    for (let y = -ry; y <= ry + depth; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
      const inTop = (x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1;
      const inSide = y > 0 && (x * x) / (rx * rx) + ((y - depth) * (y - depth)) / (ry * ry) <= 1;
      if (!inTop && !inSide) continue;
      if (inTop) {
        const nx = x / rx, ny = y / ry;
        const f = 2.1 - nx * 0.6 - ny * 0.9;
        const scallop = Math.abs(ny) > 0.6 && ((x + 40) % 5 === 0);
        set(cx + x, cy + y, ny < -0.72 ? g3 : scallop ? g1 : ramp([g0, g1, g2, g3], f, cx + x, cy + y, 2));
      } else {
        const sd = y - Math.round(ry * Math.sqrt(Math.max(0, 1 - (x * x) / (rx * rx))));
        set(cx + x, cy + y, sd <= 1 ? g0 : x < -rx * 0.4 ? soil2 : sd >= depth ? soil0 : soil1);
      }
    }
    // grass blades spilling over the front edge
    for (let x = -rx + 2; x < rx - 1; x += 3) {
      const e = Math.round(ry * Math.sqrt(Math.max(0, 1 - (x * x) / (rx * rx))));
      set(cx + x, cy + e + 1, g1); set(cx + x, cy + e + 2, g0);
    }
  }

  function paintBranch(set, W, B) {
    // a gently curving bough from the top-right corner, with leaves and blossoms
    const pts = [];
    for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([W + 2 - t * W * 0.34, -2 + t * 18 + Math.sin(t * 3) * 4]); }
    pts.forEach(([x, y], i) => { const th = i < 10 ? 2 : 1; for (let q = 0; q < th; q++) set(x, y + q, q === 0 ? B.wood[1] : B.wood[0]); set(x, y + th, 'ink'); });
    const r = rng(19);
    for (let i = 3; i < pts.length; i += 3) {
      const [x, y] = pts[i];
      const bx = Math.round(x + (r() - 0.5) * 4), by = Math.round(y + 2 + r() * 4);
      set(bx - 3, by - 1, 'leaf'); set(bx - 2, by - 1, 'grass'); set(bx - 2, by - 2, 'lime');
      const big = i % 6 === 0;
      for (const [dx, dy] of big ? [[0, -2], [-1, -2], [1, -1], [2, -1], [-2, -1], [-2, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [-1, -1], [1, -2], [0, -1], [-1, 0], [1, 0], [2, 1], [-2, 1]] : [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        set(bx + dx, by + dy, dx + dy < 0 ? B.bloom[3] : dy > 0 ? B.bloom[1] : B.bloom[2]);
      }
      set(bx, by, B.eye);
      if (big) set(bx + 3, by, B.bloom[0]);
    }
  }

  function buildStatic(W, H, themeName, groundAt, platforms) {
    const T = THEMES[themeName] || THEMES.meadow;
    const L = layout(W, H, T, groundAt);
    const buf = new Uint8Array(W * H);
    const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = typeof c === 'string' ? C[c] : c; };

    // --- sky: a smooth dithered gradient, lightest at the horizon
    const skyCols = T.sky.slice().reverse();   // horizon (light) .. zenith
    for (let y = 0; y < L.horizon + 4; y++) {
      const t = 1 - y / (L.horizon + 4);
      for (let x = 0; x < W; x++) set(x, y, ramp(skyCols, Math.pow(t, 1.15) * (skyCols.length - 1) + 0.1, x, y, 3.2));
    }

    // --- the sun and a soft dithered glow
    let sun = null;
    if (T.sun) {
      const sr = Math.max(7, Math.round(Math.min(W, H) * 0.05));
      const sx = Math.round(W * (T.sunLow ? 0.7 : 0.2)), sy = Math.round(T.sunLow ? L.horizon - sr * 0.6 : Math.max(sr + 6, L.horizon * 0.22));
      sun = [sx, sy, sr];
      const glow = T.sunLow ? ['blush', 'butter', 'white'] : ['cloud', 'paper', 'white'];
      for (let yy = Math.floor(sy - sr * 3.2); yy <= sy + sr * 3.2; yy++) for (let xx = Math.floor(sx - sr * 3.2); xx <= sx + sr * 3.2; xx++) {
        if (yy < 0 || yy > L.horizon + 3 || xx < 0 || xx >= W) continue;
        const d = Math.hypot(xx - sx, yy - sy) / sr;
        if (d > 3.2) continue;
        if (d <= 1) { set(xx, yy, d > 0.82 ? (T.sunLow ? 'lemon' : 'butter') : 'white'); continue; }
        const f = (3.2 - d) / 2.2 * 1.6;
        if (f > bayer(xx, yy) * 0.9 + 0.1) set(xx, yy, glow[Math.min(glow.length - 1, Math.floor(f))]);
      }
    }

    // --- big clouds: a towering heap on the horizon and a couple of others
    if (T.clouds) {
      if (T.tower) paintCloud(set, W * 0.74, L.horizon + 4, W * 0.36, Math.min(L.horizon * 0.35, 34), 5, T.clouds, { tall: true });
      paintCloud(set, W * 0.16, L.horizon + 3, W * 0.3, Math.min(L.horizon * 0.2, 18), 9, T.clouds);
      paintCloud(set, W * 0.42, L.horizon * 0.42, W * 0.18, 9, 17, T.clouds);
      if (T.overcast) {   // a heavy blanket of rain clouds across the top of the sky
        const oc = rng(77);
        for (let i = 0; i < 6; i++) paintCloud(set, W * (i / 5) + (oc() - 0.5) * 16, L.horizon * (0.3 + oc() * 0.08), W * (0.34 + oc() * 0.1), L.horizon * (0.16 + oc() * 0.06), 30 + i, T.clouds);
        for (let i = 0; i < 5; i++) paintCloud(set, W * ((i + 0.5) / 5) + (oc() - 0.5) * 16, L.horizon * (0.62 + oc() * 0.08), W * (0.3 + oc() * 0.1), L.horizon * (0.14 + oc() * 0.05), 50 + i, T.clouds);
      }
    }

    // --- three ridges, paler with distance (atmospheric perspective)
    const farTop = ridge(W, L.horizon + 3, H * 0.12, 3, 3);
    const midTop = ridge(W, L.horizon + 5, H * 0.075, 4, 9);
    const nearTop = ridge(W, L.horizon + 7, H * 0.04, 6, 15);
    paintHills(set, W, farTop, L.horizon + 8, T.far);
    if (T.cottages) for (const [fx, roof] of [[0.34, ['berry', 'rose']], [0.58, ['ocean', 'sky']]]) { const x = Math.round(W * fx); paintCottage(set, x, Math.round(farTop[x]) + 4, roof); }
    paintHills(set, W, midTop, L.horizon + 10, T.mid);
    const tr = rng(41);
    for (let i = 0; i < Math.round(W / 16); i++) {
      const x = Math.round(tr() * W), y = Math.round(midTop[Math.max(0, Math.min(W - 1, x))]) + 3;
      paintTree(set, x, y, 2 + Math.round(tr() * 2), T.trees);
    }
    paintHills(set, W, nearTop, L.horizon + 14, T.near);
    for (let i = 0; i < Math.round(W / 40); i++) {
      const x = Math.round(tr() * W), y = Math.round(nearTop[Math.max(0, Math.min(W - 1, x))]) + 4;
      paintTree(set, x, y, 4 + Math.round(tr() * 2), T.trees);
    }

    // --- the meadow: perspective stripes, tufts and flowers that grow toward the viewer
    const gy0 = Math.round(L.horizon + 9);
    const GR = T.ground;
    for (let y = gy0; y < H; y++) {
      const t = (y - gy0) / Math.max(1, H - gy0);
      for (let x = 0; x < W; x++) {
        if (y < nearTop[x] + 9) continue;
        const stripe = Math.sin((y - gy0) / (2 + t * 9) * Math.PI) * 0.5;   // mown bands widening toward the front
        set(x, y, ramp(GR, 1.35 + stripe * 0.5 - t * 0.35, x, y, 3));
      }
    }

    // --- under the trees: a heavy canopy and trunks framing the clearing
    if (T.canopy) {
      const r = rng(5);
      for (let i = 0; i < 4; i++) {
        const tx = Math.round((i % 2 ? W - 10 - r() * W * 0.1 : 4 + r() * W * 0.1) + (i > 1 ? (i % 2 ? -W * 0.16 : W * 0.16) : 0));
        const tw = 6 + Math.round(r() * 4);
        const foot = i > 1 ? L.horizon + 12 : L.ground + 2;
        for (let yy = 0; yy < foot; yy++) for (let xx = 0; xx < tw; xx++) {
          const bark = (xx * 3 + Math.floor(yy / 3) * 5) % 7 === 0;
          set(tx + xx, yy, xx === 0 || xx === tw - 1 ? 'ink' : xx === 1 ? 'tan' : bark ? 'shade' : xx < tw / 2 ? 'cocoa' : ramp(['shade', 'cocoa'], 0.5, tx + xx, yy));
        }
        for (let k = -3; k <= tw + 2; k++) set(tx + k, foot - (k < 0 || k >= tw ? 1 : 0), 'cocoa');   // roots
      }
      const cr = rng(8);
      for (let i = 0; i < 34; i++) {
        const cx = cr() * W, cy = -4 + cr() * L.horizon * 0.42, rad = 7 + cr() * 13;
        paintTree(set, cx, cy + rad, rad, ['forest', 'leaf', 'grass', 'lime'], ['forest', 'forest']);
      }
    }

    const fr = rng(123);
    for (let i = 0; i < Math.round(W * (H - gy0) / 32); i++) {
      const x = Math.floor(fr() * W), y = gy0 + 2 + Math.floor(fr() * (H - gy0 - 2));
      const t = (y - gy0) / Math.max(1, H - gy0);
      const k = fr();
      if (k < 0.6) {   // grass tuft, taller toward the front
        const hgt = 1 + Math.round(t * 3);
        for (let q = 0; q < hgt; q++) { set(x, y - q, q === hgt - 1 ? GR[2] : GR[0]); if (t > 0.4) { set(x - 1, y - q + 1, GR[0]); set(x + 1, y - q + 1, GR[1]); } }
      } else if (k < 0.85) {
        const c = T.flowers[Math.floor(fr() * T.flowers.length)];
        paintFlower(set, x, y, t < 0.25 ? 0 : t < 0.7 ? 1 : 2, c, c === 'lemon' || c === 'honey' ? 'white' : 'lemon', GR[0]);
      }
    }
    if (T.puddles) {   // rain puddles on the meadow, flatter with distance, reflecting the sky
      const pr = rng(57);
      for (let i = 0; i < Math.max(3, Math.round(W / 50)); i++) {
        const y = gy0 + 4 + Math.round(pr() * (H - gy0 - 6)), x = Math.round(pr() * W), t = (y - gy0) / Math.max(1, H - gy0);
        const rx = 5 + t * 16 + pr() * 6, ry = 1 + t * 3.5;
        for (let yy = Math.floor(y - ry - 1); yy <= y + ry + 1; yy++) for (let xx = Math.floor(x - rx - 1); xx <= x + rx + 1; xx++) {
          const d = Math.hypot((xx - x) / rx, (yy - y) / ry);
          if (d > 1.12) continue;
          set(xx, yy, d > 1 ? 'forest' : yy < y - ry * 0.3 ? (d > 0.8 ? 'lilac' : 'lavender') : d < 0.5 ? 'cloud' : 'ice');
        }
      }
    }
    if (T.mushrooms) {
      const mr = rng(31);
      for (let i = 0; i < Math.round(W / 26); i++) {
        const x = Math.round(mr() * W), y = gy0 + 6 + Math.round(mr() * (L.ground - gy0 - 4));
        const s = y > L.ground - 10 ? 2 : 1;
        for (let k = -3 * s; k <= 3 * s; k++) for (let q = 0; q <= 2 * s; q++) if (Math.abs(k) <= 3 * s - q) set(x + k, y - 2 * s - 1 - q, q === 2 * s || k < -1 ? 'pink' : k > 1 ? 'berry' : 'rose');
        set(x - s, y - 2 * s - 2, 'white'); set(x + 2 * s, y - 2 * s - 1, 'white');
        for (let q = 0; q < 2 * s + 1; q++) { set(x, y - q, 'paper'); if (s > 1) set(x + 1, y - q, 'cream'); }
      }
    }

    // --- battle platforms under the fighters
    for (const [px, py, prx] of platforms || []) paintPad(set, px, py, prx, T.pad);

    // --- a blossom branch reaching in from the top corner
    if (T.branch) paintBranch(set, W, T.branch);
    return { buf, L, sun, T };
  }

  function toImageData(ctx, st) {
    const { W, H } = st.L;
    const img = ctx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const c = P.RGB[st.buf[i]]; img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255; }
    return img;
  }

  /* a drifting cloud sprite, painted with the same cumulus painter */
  function cloudCanvas(seed, w, cols) {
    const h = Math.round(w * 0.42);
    const cv = document.createElement('canvas'); cv.width = w + 4; cv.height = h + 4;
    const px = new Uint8Array(cv.width * cv.height);
    paintCloud((x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < cv.width && y < cv.height) px[y * cv.width + x] = typeof c === 'string' ? C[c] : c; }, cv.width / 2, h + 1, w * 0.92, h * 0.75, seed, cols);
    const x = cv.getContext('2d'), id = x.createImageData(cv.width, cv.height);
    for (let i = 0; i < px.length; i++) if (px[i]) { const c = P.RGB[px[i]]; id.data.set([c[0], c[1], c[2], 255], i * 4); }
    x.putImageData(id, 0, 0);
    return cv;
  }

  function create(themeName) {
    let st = null, canvas = null, clouds = [], motes = [], args = null;
    const self = {
      theme: themeName || 'meadow',
      platforms: [],
      build(W, H, groundAt) {
        args = [W, H, groundAt];
        st = buildStatic(W, H, self.theme, groundAt, self.platforms);
        canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
        canvas.getContext('2d').putImageData(toImageData(canvas.getContext('2d'), st), 0, 0);
        const r = rng(4242);
        clouds = st.T.clouds ? [0, 1, 2].map((i) => ({ img: cloudCanvas(11 + i * 7, 22 + Math.round(r() * 18), st.T.clouds), x: r() * W, y: 3 + r() * st.L.horizon * 0.3, sp: 1.2 + r() * 2 })) : [];
        motes = [];
        const count = Math.round((W * H) / (st.T.particles === 'rain' ? 450 : 700));
        for (let i = 0; i < count; i++) motes.push({ x: r() * W, y: r() * H, z: r(), ph: r() * 6.28 });
        return st.L;
      },
      // battle platforms under the fighters: [[cx, groundY, halfWidth], ...]; repaints if changed
      setPlatforms(list) {
        const same = JSON.stringify(list) === JSON.stringify(self.platforms);
        self.platforms = list;
        if (!same && args) self.build(...args);
      },
      get layout() { return st && st.L; },
      draw(ctx, t, shake) {
        if (!st) return;
        const { W } = st.L;
        const sx = shake ? shake[0] : 0, sy = shake ? shake[1] : 0;
        ctx.drawImage(canvas, Math.round(sx * 0.4), Math.round(sy * 0.4));
        for (const c of clouds) {
          const x = ((c.x + t * c.sp) % (W + c.img.width + 20)) - c.img.width - 10;
          ctx.drawImage(c.img, Math.round(x + sx * 0.2), Math.round(c.y));
        }
        if (st.T.canopy) {
          // soft shafts of light slanting into the clearing
          ctx.save(); ctx.globalAlpha = 0.1 + 0.03 * Math.sin(t * 0.8); ctx.fillStyle = HEX('butter');
          for (const [x0, w] of [[0.3, 14], [0.55, 9], [0.72, 12]]) for (let yy = 0; yy < st.L.ground; yy++) ctx.fillRect(Math.round(W * x0 + yy * 0.45), yy, w, 1);
          ctx.restore();
        }
      },
      // drifting petals / fireflies / motes; the nearest pass in front of the fighters
      drawSnow(ctx, t, front) {
        if (!st) return;
        const { W, H } = st.L, kind = st.T.particles;
        for (const m of motes) {
          if ((m.z > 0.8) !== !!front) continue;
          if (kind === 'petals') {
            const x = ((m.x + t * (8 + m.z * 10) + Math.sin(t * 1.3 + m.ph) * 6) % (W + 6)) - 3;
            const y = ((m.y + t * (5 + m.z * 6)) % (H + 6)) - 3;
            const flip = Math.floor(t * 4 + m.ph) % 3;
            ctx.fillStyle = HEX(m.z > 0.6 ? 'pink' : m.z > 0.3 ? 'blush' : 'white');
            ctx.fillRect(Math.round(x), Math.round(y), flip === 1 ? 1 : 2, flip === 1 ? 2 : 1);
            if (m.z > 0.85 && flip !== 1) { ctx.fillStyle = HEX('rose'); ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1); }
            if (m.z > 0.93) {   // the odd butterfly
              const bx = Math.round(x), by = Math.round(y + Math.sin(t * 3 + m.ph) * 3), wing = Math.floor(t * 8 + m.ph) % 2;
              ctx.fillStyle = HEX('lemon'); ctx.fillRect(bx - 2, by - wing, 2, 2); ctx.fillRect(bx + 1, by - wing, 2, 2);
              ctx.fillStyle = HEX('ink'); ctx.fillRect(bx, by, 1, 2);
            }
          } else if (kind === 'rain') {
            // slanting streaks, longer and brighter in front; a little splash where each one lands
            const sp = 120 + m.z * 90, span = H + 20, y = ((m.y + t * sp) % span) - 10, x = ((m.x - y * 0.3) % W + W) % W;
            const len = 3 + Math.round(m.z * 5);
            ctx.save(); ctx.globalAlpha = 0.5 + m.z * 0.4; ctx.fillStyle = HEX(m.z > 0.5 ? 'white' : 'cloud');
            for (let q = 0; q < len; q++) ctx.fillRect(Math.round(x - q * 0.3), Math.round(y + q), 1, 1);
            const gyL = st.L.ground + Math.round((m.y % 9) - 2), ph = ((m.y + t * sp) % span - 10 - gyL);
            if (ph > 0 && ph < 8) { ctx.fillStyle = HEX('white'); const r = ph < 4 ? 1 : 2; ctx.fillRect(Math.round(x) - r, gyL - 1, 1, 1); ctx.fillRect(Math.round(x) + r, gyL - 1, 1, 1); }
            ctx.restore();
          } else if (kind === 'fireflies') {
            const x = (m.x + Math.sin(t * 0.6 + m.ph) * 10 + W) % W, y = st.L.horizon * 0.4 + (m.y % (H * 0.55)) + Math.cos(t * 0.8 + m.ph) * 6;
            if (Math.sin(t * 2.2 + m.ph * 3) > 0.2) { ctx.fillStyle = HEX('lemon'); ctx.fillRect(Math.round(x), Math.round(y), 1, 1); if (m.z > 0.6) { ctx.fillStyle = HEX('butter'); ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); } }
          } else {
            const x = (m.x + t * 3 * (0.5 + m.z)) % W, y = (m.y - t * (4 + m.z * 6) + H * 10) % H;
            if (Math.sin(t * 3 + m.ph * 5) > 0.3) { ctx.fillStyle = HEX(m.z > 0.5 ? 'white' : 'lemon'); ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
          }
        }
      },
    };
    return self;
  }

  SH.background = { create, layout, THEMES, rng };
})(typeof window !== 'undefined' ? window : globalThis);
