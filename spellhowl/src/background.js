/* SPELLHOWL battle backdrop: the Hushwood at night.
 *
 * Static layers (sky, moon, stars, three ridges, pines, snowfield) are built once per size into a
 * palette-index buffer, so every pixel stays inside the master palette. Animated layers (aurora,
 * twinkle, drifting fog, falling snow) are drawn per frame; aurora and fog use translucency, as
 * SNES colour math would. Everything is deterministic (seeded), and the sky is deliberately
 * banded with no dither. Layers carry parallax factors so screen shake and drift read as depth.
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;
  const C = P.IDX;

  // small deterministic PRNG (mulberry32)
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Layout for a scene of W x H logical pixels. Ground line is where the fighters' feet go. */
  function layout(W, H, theme, groundAt) {
    const ground = groundAt || H - Math.max(10, Math.round(H * 0.075));
    const horizon = ground - Math.max(18, Math.round(Math.min(H, ground * 1.08) * 0.17));
    return { W, H, ground, horizon, theme: theme || THEMES.hushwood };
  }

  const THEMES = {
    // sky bands top -> horizon, moon, aurora colours, ridge tones
    hushwood: { sky: ['ink', 'night1', 'night2', 'night3', 'night4', 'slate'], aurora: ['teal1', 'teal2', 'teal3'], aurora2: ['vio1', 'vio2'],
      moon: true, ridge: [['night3', 'night4', 'dusk', 'frost'], ['night2', 'night3', 'slate', 'snow2'], ['night1', 'night2', 'night4', 'frost']], pines: 1 },
    barrow: { sky: ['ink', 'night1', 'night2', 'vio0', 'night3', 'night4'], aurora: ['teal0', 'teal1', 'teal2'], aurora2: ['vio0', 'vio1'],
      moon: true, ridge: [['night2', 'night3', 'night4', 'slate'], ['night1', 'night2', 'night3', 'frost'], ['ink', 'night1', 'night3', 'slate']], pines: 0.6 },
    spire: { sky: ['ink', 'night1', 'vio0', 'night2', 'night3', 'night4'], aurora: ['vio1', 'vio2', 'vio3'], aurora2: ['teal1', 'teal2'],
      moon: true, ridge: [['night3', 'night4', 'slate', 'frost'], ['night2', 'night3', 'dusk', 'snow2'], ['night1', 'night2', 'slate', 'snow1']], pines: 0.3 },
  };

  function buildStatic(W, H, themeName, groundAt) {
    const L = layout(W, H, THEMES[themeName] || THEMES.hushwood, groundAt);
    const T = L.theme;
    const buf = new Uint8Array(W * H);
    const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = typeof c === 'string' ? C[c] : c; };
    const get = (x, y) => buf[y * W + x];
    const R = rng(1234);

    // --- sky: stepped bands, thinner toward the horizon
    const weights = [0.26, 0.21, 0.17, 0.14, 0.12, 0.10];
    let y = 0;
    const skyBottom = L.horizon;
    const bandEdges = [];
    for (let i = 0; i < T.sky.length; i++) {
      const h = Math.round(skyBottom * weights[i]);
      const y1 = i === T.sky.length - 1 ? skyBottom : y + h;
      for (let yy = y; yy < y1; yy++) for (let x = 0; x < W; x++) set(x, yy, T.sky[i]);
      bandEdges.push(y1);
      y = y1;
    }

    // --- stars: fixed field, a few bright crosses (bright ones are animated separately)
    const stars = [];
    const n = Math.round((W * L.horizon) / 140);
    for (let i = 0; i < n; i++) {
      const sx = Math.floor(R() * W), sy = Math.floor(Math.pow(R(), 1.4) * L.horizon * 0.8);
      const b = R();
      set(sx, sy, b > 0.85 ? 'snow1' : b > 0.5 ? 'frost' : 'slate');
      if (b > 0.93) stars.push([sx, sy]);
    }

    // --- moon (upper left = the scene's key light) with stepped halo
    const mx = Math.round(W * 0.2), my = Math.round(L.horizon * 0.3), mr = Math.max(9, Math.round(Math.min(W, H) * 0.055));
    const lighter = { ink: 'night1', night1: 'night2', night2: 'night3', night3: 'night4', night4: 'slate', slate: 'dusk', vio0: 'night3', vio1: 'vio2', dusk: 'frost' };
    const names = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k]));
    if (T.moon) {
      for (const [rr, steps] of [[mr * 2.6, 1], [mr * 1.7, 2]]) {
        for (let yy = Math.floor(my - rr); yy <= my + rr; yy++) for (let xx = Math.floor(mx - rr); xx <= mx + rr; xx++) {
          if (xx < 0 || yy < 0 || xx >= W || yy >= L.horizon) continue;
          if ((xx - mx) ** 2 + (yy - my) ** 2 > rr * rr) continue;
          let nm = names[get(xx, yy)];
          if (steps === 1 && !(nm in lighter)) continue;
          if (steps === 2) nm = lighter[nm] || nm;
          if (lighter[nm]) set(xx, yy, lighter[nm]);
        }
      }
      for (let yy = -mr; yy <= mr; yy++) for (let xx = -mr; xx <= mr; xx++) {
        const d2 = xx * xx + yy * yy;
        if (d2 > mr * mr + mr * 0.6) continue;
        // terminator: shadow toward lower right (lit from the upper left, like everything else)
        const sh = (xx + mr * 0.45) ** 2 + (yy + mr * 0.35) ** 2 > (mr * 1.12) ** 2;
        let c = sh ? 'snow2' : 'snow1';
        if (d2 > (mr - 1) * (mr - 1) && xx + yy > mr * 0.4) c = 'frost';
        set(mx + xx, my + yy, c);
      }
      // hand-placed craters
      const cr = [[-3, -2, 2], [2, 1, 3], [-1, 4, 1], [4, -4, 1], [-5, 2, 1]];
      for (const [cx, cy, r] of cr) {
        const s = mr / 11;
        const ax = Math.round(mx + cx * s), ay = Math.round(my + cy * s);
        for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
          if (xx * xx + yy * yy > r * r + 0.5) continue;
          set(ax + xx, ay + yy, (xx + yy) < 0 ? 'snow2' : 'frost');
        }
        set(ax + r, ay + r, 'white');
      }
      set(mx - Math.round(mr * 0.55), my - Math.round(mr * 0.6), 'white');
      set(mx - Math.round(mr * 0.55) + 1, my - Math.round(mr * 0.6), 'white');
    }

    // --- ridges: back to front. Each peak is a cone; the visible peak at a pixel is the one whose
    //     slope is highest there. A diagonal spine runs down-right from each summit: left of it is
    //     lit (the moon is upper left), right of it is in shadow. Snow caps end in jagged tongues.
    const ridgeDefs = [
      { base: L.horizon, top: L.horizon - Math.round(H * 0.31), peaks: 3, seed: 7, cap: 0.5 },
      { base: L.horizon + 2, top: L.horizon - Math.round(H * 0.2), peaks: 4, seed: 23, cap: 0.36 },
      { base: L.horizon + 3, top: L.horizon - Math.round(H * 0.075), peaks: 7, seed: 5, cap: 0.0 },
    ];
    const ridgeTops = [];
    const tongue = [0, 2, 5, 3, 1, 4, 7, 4, 2, 0, 1, 3, 2];
    ridgeDefs.forEach((rd, li) => {
      const r = rng(rd.seed * 977);
      const tones = T.ridge[li];    // [shadow body, lit body, snow shadow, snow lit]
      const pk = [];
      const span = W / rd.peaks;
      for (let i = -1; i <= rd.peaks + 1; i++) {
        const px = Math.round((i + 0.15 + r() * 0.7) * span);
        const py = Math.round(rd.top + (rd.base - rd.top) * (0.0 + r() * 0.45));
        const sl = 0.55 + r() * 0.35, sr = 0.7 + r() * 0.4;     // left / right slopes
        pk.push({ px, py, sl, sr });
        // a shoulder peak on the right flank of big peaks
        if (li < 2) pk.push({ px: px + Math.round(span * 0.28), py: py + Math.round((rd.base - py) * 0.32), sl: sl * 0.9, sr: sr * 1.1 });
      }
      const hgt = new Int16Array(W);
      const owner = new Int16Array(W);
      for (let x = 0; x < W; x++) {
        let best = rd.base + 1, bi = 0;
        pk.forEach((p, i) => {
          const dx = x - p.px;
          // gentle irregular jogs so slopes are not ruler-straight
          const jog = ((Math.abs(dx) * 7 + p.px) % 13 < 2) ? 1 : 0;
          const yy = p.py + (dx < 0 ? -dx * p.sl : dx * p.sr) + jog;
          if (yy < best) { best = yy; bi = i; }
        });
        hgt[x] = Math.round(best); owner[x] = bi;
      }
      ridgeTops.push(hgt);
      for (let x = 0; x < W; x++) {
        const p = pk[owner[x]];
        for (let yy = hgt[x]; yy < L.ground + 1; yy++) {
          const depth = yy - p.py;
          const spine = p.px + depth * 0.42 + ((depth >> 2) % 2);
          const lit = x < spine;
          const capD = (rd.base - p.py) * rd.cap + tongue[(x + p.px) % tongue.length] * (rd.cap > 0 ? 1 : 0);
          let c = lit ? tones[1] : tones[0];
          if (rd.cap > 0 && depth < capD) c = lit ? tones[3] : tones[2];
          // crisp lit edge along the ridge line
          if (rd.cap === 0 && lit && yy === hgt[x]) c = tones[1];
          set(x, yy, c);
        }
      }
    });

    // --- pines: tiered conifers. Each tier is a drooping triangle; lit (left) half mid tone, right
    //     half dark, snow resting on the upper-left edge of every tier.
    function pine(px, baseY, h, dark, mid, snow) {
      const tiers = Math.max(3, Math.round(h / 10));
      const top = baseY - h;
      const trunk = Math.max(1, Math.round(h * 0.08));
      for (let k = 0; k < tiers; k++) {
        const t0 = top + Math.round((k / tiers) * (h - trunk) * 0.92);
        const t1 = top + Math.round(((k + 1) / tiers) * (h - trunk)) + 1;
        const wmax = Math.max(1.5, (h * 0.12) + (k / tiers) * h * 0.24);
        for (let yy = t0; yy <= t1; yy++) {
          const f = (yy - t0) / Math.max(1, t1 - t0);
          const w = wmax * f;
          for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
            if (Math.abs(dx) > w) continue;
            const left = dx < 0;
            let c = left ? mid : dark;
            const edge = Math.abs(dx) >= w - 1.2;
            if (left && edge && f < 0.45) c = snow;
            if (left && yy === t1 && dx < -w * 0.4) c = snow;
            if (!left && edge && f < 0.3) c = mid;
            set(px + dx, yy, c);
            // droop: the tips of each tier sag a pixel below the tier
            if (yy === t1 && Math.abs(dx) > w * 0.6) set(px + dx, yy + 1, left ? (dx < -w * 0.8 ? snow : mid) : dark);
          }
        }
      }
      for (let yy = baseY - trunk; yy < baseY + 1; yy++) { set(px, yy, dark); set(px - 1, yy, mid); }
    }
    const rp = rng(99);
    const nPine = Math.round((W / 7) * T.pines);
    // far pine belt along the foot of the near ridge
    for (let i = 0; i < nPine; i++) {
      const px = Math.round(rp() * W);
      pine(px, L.horizon + 3 + Math.round(rp() * 2), 6 + Math.round(rp() * 7), C.night1, C.night3, C.slate);
    }

    // --- snowfield: dune bands with lit crests
    for (let yy = L.horizon + 3; yy < H; yy++) for (let x = 0; x < W; x++) set(x, yy, yy < L.horizon + 6 ? 'frost' : 'snow2');
    const dunes = [
      { y: L.horizon + 6, amp: 2, per: 61, ph: 3 },
      { y: L.horizon + Math.round((L.ground - L.horizon) * 0.45), amp: 2, per: 83, ph: 17 },
      { y: L.ground - 2, amp: 1.5, per: 97, ph: 41 },
      { y: L.ground + Math.round((H - L.ground) * 0.6), amp: 2, per: 71, ph: 9 },
    ];
    for (const d of dunes) {
      for (let x = 0; x < W; x++) {
        const cy = Math.round(d.y + Math.sin((x + d.ph) / d.per * Math.PI * 2) * d.amp + Math.sin((x + d.ph * 3) / (d.per * 0.37)) * 0.6);
        // crest highlight, then shadow band on the far (lower right) side
        set(x, cy, 'snow1');
        set(x, cy + 1, 'snow1');
        const shadeLen = 2 + ((x + d.ph) % 23 < 9 ? 1 : 0);
        for (let k = 0; k < shadeLen; k++) set(x, cy - 1 - k, k === 0 ? 'frost' : 'snow2');
      }
    }
    // pine framing on the far left and right edges (tall, dark, partly off-screen)
    const fr = Math.round(H * 0.42);
    pine(Math.round(W * 0.02), L.horizon + 9, fr, C.night1, C.night3, C.frost);
    pine(W - 2, L.horizon + 11, Math.round(fr * 0.86), C.night1, C.night3, C.frost);
    pine(Math.round(W * 0.12), L.horizon + 5, Math.round(fr * 0.5), C.night1, C.night3, C.dusk);
    pine(Math.round(W * 0.9), L.horizon + 5, Math.round(fr * 0.45), C.night1, C.night3, C.dusk);

    return { buf, L, stars, moon: [mx, my, mr], ridgeTops };
  }

  function toImageData(ctx, st) {
    const { W, H } = st.L;
    const img = ctx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const c = P.RGB[st.buf[i]];
      img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255;
    }
    return img;
  }

  /* Backdrop object: build(W,H) once per resize, then draw(ctx, t) every frame. */
  function create(themeName) {
    let st = null, canvas = null;
    let flakes = [];
    const self = {
      theme: themeName || 'hushwood',
      build(W, H, groundAt) {
        st = buildStatic(W, H, self.theme, groundAt);
        canvas = (typeof OffscreenCanvas !== 'undefined') ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
        const c = canvas.getContext('2d');
        c.putImageData(toImageData(c, st), 0, 0);
        const r = rng(4242);
        flakes = [];
        const count = Math.round((W * H) / 260);
        for (let i = 0; i < count; i++) {
          const depth = r();
          flakes.push({ x: r() * W, y: r() * H, z: depth, ph: r() * 6.28, sp: 6 + depth * 16 });
        }
        return st.L;
      },
      get layout() { return st && st.L; },
      draw(ctx, t, shake) {
        if (!st) return;
        const { W, H, horizon, ground } = st.L;
        const sx = shake ? shake[0] : 0, sy = shake ? shake[1] : 0;
        // static layer moves at half the shake: backdrop parallax
        ctx.drawImage(canvas, Math.round(sx * 0.4), Math.round(sy * 0.4));
        const T = THEMES[self.theme] || THEMES.hushwood;
        // aurora: curtains whose lower edge rides two sine waves; stepped translucent bands
        ctx.save();
        const ay = Math.round(horizon * 0.42);
        const cols = T.aurora.map((n) => P.HEX[C[n]]);
        const cols2 = T.aurora2.map((n) => P.HEX[C[n]]);
        for (let x = 0; x < W; x += 1) {
          const s1 = Math.sin(x * 0.045 + t * 0.35) * 6 + Math.sin(x * 0.11 - t * 0.6) * 3;
          const edge = Math.round(ay + s1);
          const ht = 10 + Math.round((Math.sin(x * 0.07 + t * 0.25) + 1) * 7);
          const fade = Math.max(0, Math.sin((x / W) * Math.PI * 1.15 + 0.2));
          if (fade < 0.15) continue;
          // three stepped bands: bright lower lip, mid, faint upper veil
          ctx.globalAlpha = 0.55 * fade; ctx.fillStyle = cols[2]; ctx.fillRect(x + Math.round(sx * 0.3), edge, 1, 1);
          ctx.globalAlpha = 0.36 * fade; ctx.fillStyle = cols[1]; ctx.fillRect(x + Math.round(sx * 0.3), edge - Math.round(ht * 0.4), 1, Math.round(ht * 0.4));
          ctx.globalAlpha = 0.2 * fade; ctx.fillStyle = cols[0]; ctx.fillRect(x + Math.round(sx * 0.3), edge - ht, 1, ht - Math.round(ht * 0.4));
          // second, violet curtain higher up and fainter
          const e2 = Math.round(ay * 0.62 + Math.sin(x * 0.03 - t * 0.28) * 5);
          ctx.globalAlpha = 0.18 * fade; ctx.fillStyle = cols2[1]; ctx.fillRect(x, e2, 1, 1);
          ctx.globalAlpha = 0.1 * fade; ctx.fillStyle = cols2[0]; ctx.fillRect(x, e2 - 8, 1, 8);
        }
        ctx.restore();
        // twinkling bright stars (4-point glints)
        ctx.fillStyle = P.HEX[C.snow1];
        st.stars.forEach(([x, y], i) => {
          const tw = Math.sin(t * 2.1 + i * 1.7);
          if (tw > 0.55) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
        });
        // fog: translucent bands drifting along the foot of the ridges and the snowfield
        ctx.save();
        ctx.fillStyle = P.HEX[C.snow2];
        for (let k = 0; k < 3; k++) {
          const fy = horizon - 4 + k * 5;
          for (let x = 0; x < W; x += 2) {
            const v = Math.sin((x + t * (6 + k * 3)) * 0.035 + k * 2) + Math.sin((x - t * 4) * 0.013 + k);
            if (v < 0.2) continue;
            ctx.globalAlpha = 0.07 + 0.05 * Math.min(1, v - 0.2);
            ctx.fillRect(x, fy + Math.round(Math.sin(x * 0.05 + k) * 1.5), 2, 3 + k);
          }
        }
        ctx.restore();
      },
      // falling snow is drawn after the fighters so the nearest flakes pass in front
      drawSnow(ctx, t, front) {
        if (!st) return;
        const { W, H } = st.L;
        for (const f of flakes) {
          if ((f.z > 0.75) !== !!front) continue;
          const y = (f.y + t * f.sp) % (H + 4) - 2;
          const x = ((f.x + Math.sin(t * 0.8 + f.ph) * (2 + f.z * 3) + t * (2 + f.z * 4)) % (W + 4) + W + 4) % (W + 4) - 2;
          ctx.fillStyle = P.HEX[f.z > 0.75 ? C.white : f.z > 0.4 ? C.snow1 : C.frost];
          const s = f.z > 0.88 ? 2 : 1;
          ctx.fillRect(Math.round(x), Math.round(y), s, s);
        }
      },
    };
    return self;
  }

  SH.background = { create, layout, THEMES, rng };
})(typeof window !== 'undefined' ? window : globalThis);
