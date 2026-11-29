/* SPELLHOWL battle backdrops: sunny, round and soft.
 *
 * Static layers (sky, sun, hills, trees, meadow) are built once per size into a palette-index
 * buffer, so every pixel stays inside the master palette. Animated layers (drifting clouds,
 * petals and butterflies, fireflies, glittering motes, light shafts) are drawn per frame.
 * The sky is deliberately banded (no dither). Themes:
 *   meadow : midday, clouds, rolling hills, flowers         (Clover Meadow)
 *   glade  : under the trees, light shafts, mushrooms         (Mossy Glade)
 *   hill   : golden hour, lavender hills, honey light         (Honey Hill)
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const C = P.IDX;
  const HEX = (n) => P.HEX[C[n]];

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function layout(W, H, theme, groundAt) {
    const ground = groundAt || H - Math.max(10, Math.round(H * 0.075));
    const horizon = ground - Math.max(20, Math.round(Math.min(H, ground * 1.08) * 0.2));
    return { W, H, ground, horizon, theme };
  }

  const THEMES = {
    meadow: { sky: ['sky', 'sky', 'ice', 'ice', 'cloud', 'paper'], sun: ['butter', 'lemon'], hills: [['seafoam', 'mint'], ['lime', 'grass'], ['grass', 'leaf']],
      ground: ['grass', 'lime', 'leaf'], flowers: ['pink', 'white', 'lemon', 'lavender', 'blush'], particles: 'petals', clouds: true, trees: true },
    glade: { sky: ['ice', 'cloud', 'cloud', 'paper', 'paper', 'butter'], sun: null, hills: [['mint', 'seafoam'], ['leaf', 'grass'], ['forest', 'leaf']],
      ground: ['leaf', 'grass', 'forest'], flowers: ['rose', 'lemon', 'white'], particles: 'fireflies', canopy: true, mushrooms: true },
    hill: { sky: ['lilac', 'lavender', 'pink', 'blush', 'butter', 'lemon'], sun: ['butter', 'white'], sunLow: true, hills: [['lavender', 'blush'], ['lilac', 'lavender'], ['grass', 'lime']],
      ground: ['grass', 'honey', 'leaf'], flowers: ['honey', 'white', 'pink'], particles: 'motes', clouds: true, trees: true },
  };
  // older theme names
  THEMES.hushwood = THEMES.meadow; THEMES.barrow = THEMES.glade; THEMES.spire = THEMES.hill;

  function buildStatic(W, H, themeName, groundAt) {
    const T = THEMES[themeName] || THEMES.meadow;
    const L = layout(W, H, T, groundAt);
    const buf = new Uint8Array(W * H);
    const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = typeof c === 'string' ? C[c] : c; };
    const get = (x, y) => buf[y * W + x];
    const R = rng(77);

    // --- sky: stepped bands, thinner toward the horizon
    const weights = [0.24, 0.2, 0.17, 0.15, 0.13, 0.11];
    let y = 0;
    for (let i = 0; i < T.sky.length; i++) {
      const y1 = i === T.sky.length - 1 ? L.horizon : y + Math.round(L.horizon * weights[i]);
      for (let yy = y; yy < y1; yy++) for (let x = 0; x < W; x++) set(x, yy, T.sky[i]);
      y = y1;
    }

    // --- sun with two stepped halo rings that lighten whatever sky lies beneath
    let sun = null;
    if (T.sun) {
      const sx = Math.round(W * (T.sunLow ? 0.72 : 0.18)), sy = Math.round(T.sunLow ? L.horizon - 6 : L.horizon * 0.26), sr = Math.max(7, Math.round(Math.min(W, H) * 0.045));
      sun = [sx, sy, sr];
      const lighter = { sky: 'ice', ice: 'cloud', cloud: 'paper', lilac: 'lavender', lavender: 'blush', pink: 'blush', blush: 'butter', butter: 'white', lemon: 'butter', paper: 'white' };
      const names = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k]));
      for (const rr of [sr * 2.6, sr * 1.7]) {
        for (let yy = Math.floor(sy - rr); yy <= sy + rr; yy++) for (let xx = Math.floor(sx - rr); xx <= sx + rr; xx++) {
          if (xx < 0 || yy < 0 || xx >= W || yy >= L.horizon || (xx - sx) ** 2 + (yy - sy) ** 2 > rr * rr) continue;
          const nm = names[get(xx, yy)];
          if (lighter[nm]) set(xx, yy, lighter[nm]);
        }
      }
      for (let yy = -sr; yy <= sr; yy++) for (let xx = -sr; xx <= sr; xx++) {
        const d2 = xx * xx + yy * yy;
        if (d2 > sr * sr + sr * 0.5) continue;
        set(sx + xx, sy + yy, d2 > (sr - 1.5) ** 2 ? T.sun[0] : T.sun[1]);
      }
    }

    // --- rolling hills: three layers of soft round humps, paler with distance
    const hillTops = [];
    const layers = [
      { base: L.horizon + 2, amp: H * 0.12, n: 3, seed: 3 },
      { base: L.horizon + 4, amp: H * 0.08, n: 4, seed: 9 },
      { base: L.horizon + 6, amp: H * 0.045, n: 6, seed: 15 },
    ];
    layers.forEach((ly, li) => {
      const r = rng(ly.seed * 131);
      const humps = [];
      for (let i = -1; i <= ly.n + 1; i++) humps.push({ x: (i + 0.2 + r() * 0.6) * (W / ly.n), w: (0.5 + r() * 0.5) * (W / ly.n), h: ly.amp * (0.55 + r() * 0.45) });
      const top = new Int16Array(W);
      for (let x = 0; x < W; x++) {
        let best = ly.base;
        for (const hm of humps) { const d = (x - hm.x) / hm.w; if (Math.abs(d) < 1) best = Math.min(best, ly.base - hm.h * Math.sqrt(1 - d * d)); }
        top[x] = Math.round(best);
      }
      hillTops.push(top);
      const [body, lit] = T.hills[li];
      for (let x = 0; x < W; x++) for (let yy = top[x]; yy <= L.ground; yy++) {
        // the upper-left shoulder of each hump catches the light
        const slope = top[Math.min(W - 1, x + 1)] - top[Math.max(0, x - 1)];
        set(x, yy, yy < top[x] + 3 && slope >= 0 ? lit : body);
      }
    });

    // --- tiny lollipop trees on the middle hills, two cottages on the far ones
    if (T.trees) {
      const r = rng(41);
      for (let i = 0; i < Math.round(W / 22); i++) {
        const x = Math.round(r() * W), ty = hillTops[1][Math.max(0, Math.min(W - 1, x))] + 2;
        const rad = 2 + Math.round(r() * 2);
        set(x, ty, 'cocoa'); set(x, ty - 1, 'cocoa');
        for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) if (xx * xx + yy * yy <= rad * rad + 0.5) set(x + xx, ty - 2 - rad + yy, xx + yy < -1 ? 'lime' : xx + yy > 1 ? 'leaf' : 'grass');
      }
      for (const fx of [0.36, 0.62]) {
        const x = Math.round(W * fx), ty = hillTops[0][x] + 3;
        for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 5; xx++) set(x + xx, ty + yy, 'paper');
        for (let k = 0; k < 3; k++) for (let xx = -1 + k; xx <= 5 - k; xx++) set(x + xx, ty - 1 - k, 'rose');
        set(x + 2, ty + 1, 'sky');
      }
    }

    // --- under the trees: a heavy canopy and trunks framing the clearing
    if (T.canopy) {
      const r = rng(5);
      for (let i = 0; i < 4; i++) {
        const tx = Math.round((i % 2 ? W - 8 - r() * W * 0.12 : 6 + r() * W * 0.12) + (i > 1 ? (i % 2 ? -W * 0.14 : W * 0.14) : 0));
        const tw = 5 + Math.round(r() * 4);
        for (let yy = 0; yy < L.ground; yy++) for (let xx = 0; xx < tw; xx++) set(tx + xx, yy, xx === 0 ? 'tan' : xx === tw - 1 ? 'ink' : xx < tw / 2 ? 'cocoa' : 'shade');
      }
      const cr = rng(8);
      for (let i = 0; i < 26; i++) {
        const cx = cr() * W, cy = cr() * L.horizon * 0.45, rad = 8 + cr() * 14;
        for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) {
          if (xx * xx + yy * yy > rad * rad) continue;
          set(cx + xx, cy + yy, xx + yy < -rad * 0.6 ? 'grass' : xx + yy < 0 ? 'leaf' : 'forest');
        }
      }
    }

    // --- the meadow underfoot: mown stripes, tufts and flowers in small clusters
    const [g0, g1, g2] = T.ground;
    const gy0 = L.horizon + 6;
    for (let yy = gy0; yy < H; yy++) for (let x = 0; x < W; x++) if (yy > hillTops[2][x]) set(x, yy, g0);
    for (const band of [0.3, 0.62, 0.9]) {
      const by = Math.round(gy0 + (L.ground + 8 - gy0) * band);
      for (let x = 0; x < W; x++) { const wv = Math.round(Math.sin((x + band * 90) / 23) * 1.5); set(x, by + wv, g1); set(x, by + wv + 1, g1); }
    }
    const fr = rng(123);
    for (let i = 0; i < Math.round(W * (H - gy0) / 70); i++) {
      const x = Math.floor(fr() * W), yy = gy0 + 3 + Math.floor(fr() * (H - gy0 - 3));
      const kind = fr();
      if (kind < 0.45) { set(x, yy, g2); set(x + 1, yy - 1, g2); set(x - 1, yy - 1, g2); }   // grass tuft
      else {
        const c = T.flowers[Math.floor(fr() * T.flowers.length)];
        set(x, yy, c); set(x - 1, yy, c); set(x + 1, yy, c); set(x, yy - 1, c); set(x, yy + 1, c);
        set(x, yy, c === 'lemon' || c === 'honey' ? 'white' : 'lemon');
        set(x, yy + 2, g2);
      }
    }
    // mushrooms in the glade
    if (T.mushrooms) {
      const mr = rng(31);
      for (let i = 0; i < Math.round(W / 30); i++) {
        const x = Math.round(mr() * W), yy = gy0 + 6 + Math.round(mr() * (L.ground - gy0 - 4));
        for (let k = -3; k <= 3; k++) set(x + k, yy - 3, 'rose'); for (let k = -2; k <= 2; k++) set(x + k, yy - 4, 'rose');
        set(x - 1, yy - 4, 'white'); set(x + 2, yy - 3, 'white');
        set(x, yy - 2, 'paper'); set(x, yy - 1, 'paper'); set(x - 1, yy, 'leaf'); set(x + 1, yy, 'leaf');
      }
    }
    return { buf, L, sun, hillTops, T };
  }

  function toImageData(ctx, st) {
    const { W, H } = st.L;
    const img = ctx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const c = P.RGB[st.buf[i]]; img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255; }
    return img;
  }

  /* a fluffy cloud sprite: overlapping puffs, flat-ish base, shaded underside */
  function cloudCanvas(seed, w) {
    const r = rng(seed), h = Math.round(w * 0.45);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    const puffs = [];
    for (let i = 0; i < 5; i++) puffs.push([w * (0.15 + i * 0.18), h * (0.55 - Math.sin((i / 4) * Math.PI) * 0.25), h * (0.28 + Math.sin((i / 4) * Math.PI) * 0.18) + r() * 2]);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      let inside = false;
      for (const [px, py, pr] of puffs) if ((xx - px) ** 2 + (yy - py) ** 2 <= pr * pr) inside = true;
      if (!inside || yy > h * 0.82) continue;
      x.fillStyle = HEX(yy > h * 0.68 ? 'ice' : yy > h * 0.55 ? 'cloud' : 'white');
      x.fillRect(xx, yy, 1, 1);
    }
    return cv;
  }

  function create(themeName) {
    let st = null, canvas = null, clouds = [], motes = [];
    const self = {
      theme: themeName || 'meadow',
      build(W, H, groundAt) {
        st = buildStatic(W, H, self.theme, groundAt);
        canvas = (typeof OffscreenCanvas !== 'undefined') ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
        canvas.getContext('2d').putImageData(toImageData(canvas.getContext('2d'), st), 0, 0);
        const r = rng(4242);
        clouds = st.T.clouds ? [0, 1, 2, 3].map((i) => ({ img: cloudCanvas(11 + i * 7, 26 + Math.round(r() * 22)), x: r() * W, y: 4 + r() * st.L.horizon * 0.45, sp: 1.5 + r() * 2.5 })) : [];
        motes = [];
        const count = Math.round((W * H) / 700);
        for (let i = 0; i < count; i++) motes.push({ x: r() * W, y: r() * H, z: r(), ph: r() * 6.28 });
        return st.L;
      },
      get layout() { return st && st.L; },
      draw(ctx, t, shake) {
        if (!st) return;
        const { W, horizon } = st.L;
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
            const flip = Math.floor(t * 4 + m.ph) % 2;
            ctx.fillStyle = HEX(m.z > 0.6 ? 'pink' : m.z > 0.3 ? 'blush' : 'white');
            ctx.fillRect(Math.round(x), Math.round(y), flip ? 2 : 1, flip ? 1 : 2);
            if (m.z > 0.93) {   // the odd butterfly
              const bx = Math.round(x), by = Math.round(y + Math.sin(t * 3 + m.ph) * 3), wing = Math.floor(t * 8 + m.ph) % 2;
              ctx.fillStyle = HEX('lemon'); ctx.fillRect(bx - 2, by - wing, 2, 2); ctx.fillRect(bx + 1, by - wing, 2, 2);
              ctx.fillStyle = HEX('ink'); ctx.fillRect(bx, by, 1, 2);
            }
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
