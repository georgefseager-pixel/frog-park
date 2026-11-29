/* SPELLHOWL sprite rig.
 *
 * Sprites are authored as skeletal rigs of shaded parts, then rasterised pixel by pixel into
 * palette-indexed frames. Nothing is random: every pixel comes from a shape's signed distance
 * field, a banded light model, and deterministic clean-up passes.
 *
 *   bones  : { name: { parent, pivot:[x,y] } }        pivots in rest-pose sprite coordinates
 *   parts  : [ { name, bone, shape, ramp, R, ... } ]  drawn back -> front (painter's order)
 *   pose   : { boneName: { r: deg, x, y, sx, sy } }   per-frame bone deltas
 *
 * Shading: the SDF gives an outward gradient and a depth; together they bend a normal like a
 * rounded volume of thickness R. Lambert against one light (upper left, toward viewer) is cut
 * into 5 hard bands, then shifted by tone/markings. Clean-up removes orphan pixels, front parts
 * cast a 1px contact shadow onto parts behind, and a selective 1px outline goes round the
 * silhouette (darkest on the shadow side, a coloured dark on the lit side).
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D2R = Math.PI / 180;

  /* ------------------------------------------------------------------------------------------
   * Shapes: { f(x,y) -> signed distance, bb:[x0,y0,x1,y1] }
   * ---------------------------------------------------------------------------------------- */
  const S = {};
  S.circle = (cx, cy, r) => ({ f: (x, y) => Math.hypot(x - cx, y - cy) - r, bb: [cx - r, cy - r, cx + r, cy + r] });
  S.ellipse = (cx, cy, rx, ry, rot = 0) => {
    const c = Math.cos(-rot * D2R), s = Math.sin(-rot * D2R);
    const m = Math.max(rx, ry);
    return {
      f: (x, y) => {
        const dx = x - cx, dy = y - cy;
        const px = dx * c - dy * s, py = dx * s + dy * c;
        const k0 = Math.hypot(px / rx, py / ry);
        const k1 = Math.hypot(px / (rx * rx), py / (ry * ry));
        return k1 < 1e-9 ? -Math.min(rx, ry) : (k0 * (k0 - 1)) / k1;
      },
      bb: [cx - m, cy - m, cx + m, cy + m],
    };
  };
  // tapered capsule from a (radius r1) to b (radius r2)
  S.cap = (ax, ay, bx, by, r1, r2 = r1) => {
    const dx = bx - ax, dy = by - ay, h = Math.hypot(dx, dy);
    const ux = h ? dx / h : 0, uy = h ? dy / h : 1;
    let b = h ? (r1 - r2) / h : 0;
    b = clamp(b, -0.999, 0.999);
    const a = Math.sqrt(1 - b * b);
    const m = Math.max(r1, r2);
    return {
      f: (x, y) => {
        const qx = x - ax, qy = y - ay;
        const px = Math.abs(qx * uy - qy * ux), py = qx * ux + qy * uy;
        const k = -b * px + a * py;
        if (k < 0) return Math.hypot(px, py) - r1;
        if (k > a * h) return Math.hypot(px, py - h) - r2;
        return px * a + py * b - r1;
      },
      bb: [Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m],
    };
  };
  // chain of tapered capsules through [x,y,r] points, smoothly joined
  S.chain = (pts, k = 1.5) => {
    const caps = [];
    for (let i = 0; i < pts.length - 1; i++) caps.push(S.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2]));
    return S.union(k, ...caps);
  };
  S.poly = (pts, round = 0) => {
    const n = pts.length;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return {
      f: (px, py) => {
        let d = (px - pts[0][0]) ** 2 + (py - pts[0][1]) ** 2, s = 1;
        for (let i = 0, j = n - 1; i < n; j = i, i++) {
          const ex = pts[j][0] - pts[i][0], ey = pts[j][1] - pts[i][1];
          const wx = px - pts[i][0], wy = py - pts[i][1];
          const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
          const bx = wx - ex * t, by = wy - ey * t;
          d = Math.min(d, bx * bx + by * by);
          const c1 = py >= pts[i][1], c2 = py < pts[j][1], c3 = ex * wy > ey * wx;
          if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
        }
        return s * Math.sqrt(d) - round;
      },
      bb: [x0 - round, y0 - round, x1 + round, y1 + round],
    };
  };
  const smin = (a, b, k) => {
    if (k <= 0) return Math.min(a, b);
    const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  S.union = (k, ...shapes) => ({
    f: (x, y) => { let d = shapes[0].f(x, y); for (let i = 1; i < shapes.length; i++) d = smin(d, shapes[i].f(x, y), k); return d; },
    bb: shapes.reduce((b, s) => [Math.min(b[0], s.bb[0]), Math.min(b[1], s.bb[1]), Math.max(b[2], s.bb[2]), Math.max(b[3], s.bb[3])], [1e9, 1e9, -1e9, -1e9]),
  });
  // a minus b (smooth when k > 0)
  S.sub = (a, b, k = 0) => ({ f: (x, y) => -smin(-a.f(x, y), b.f(x, y), k), bb: a.bb });
  S.move = (a, dx, dy) => ({ f: (x, y) => a.f(x - dx, y - dy), bb: [a.bb[0] + dx, a.bb[1] + dy, a.bb[2] + dx, a.bb[3] + dy] });
  S.inter = (a, b) => ({ f: (x, y) => Math.max(a.f(x, y), b.f(x, y)), bb: a.bb });
  S.grow = (a, d) => ({ f: (x, y) => a.f(x, y) - d, bb: [a.bb[0] - d, a.bb[1] - d, a.bb[2] + d, a.bb[3] + d] });
  /* Fur tufts / ragged edges: spikes pushed out of the silhouette over an angular range around
   * (cx,cy). sweep > 0 makes saw-tooth spikes swept one way (fur lies backwards). */
  S.tufts = (a, o) => {
    const { cx, cy, from, to, n, amp, sweep = 0.6, phase = 0 } = o;
    const span = ((to - from + 360) % 360) || 360;
    return {
      f: (x, y) => {
        const d = a.f(x, y);
        if (d > amp + 1 || d < -amp - 1) return d;
        let ang = Math.atan2(y - cy, x - cx) / D2R;
        let t = ((ang - from + 720) % 360) / span;
        if (t > 1) return d;
        const win = Math.sin(t * Math.PI) ** 0.5;
        const ph = (t * n + phase) % 1;
        const spike = sweep > 0 ? Math.pow(ph, 1 + sweep * 2) : 1 - Math.abs(ph * 2 - 1);
        return d - amp * win * spike;
      },
      bb: [a.bb[0] - amp, a.bb[1] - amp, a.bb[2] + amp, a.bb[3] + amp],
    };
  };
  // ragged hem along a horizontal-ish edge: spikes hanging downward below y = baseline
  S.hem = (a, o) => {
    const { y0, n, amp, x0, x1, phase = 0, sharp = 1 } = o;
    return {
      f: (x, y) => {
        const d = a.f(x, y);
        if (y < y0 - 2) return d;
        const t = (x - x0) / (x1 - x0);
        const u = t * n + phase;
        const ph = ((u % 1) + 1) % 1;
        const tooth = ((Math.floor(u) % 7) + 7) % 7;
        const vary = o.vary ? [1, 0.55, 1.35, 0.75, 1.15, 0.45, 1.25][tooth] : 1;
        const spike = Math.pow(1 - Math.abs(ph * 2 - 1), sharp);
        return d - amp * vary * spike * clamp((y - y0 + 2) / 4, 0, 1);
      },
      bb: [a.bb[0], a.bb[1], a.bb[2], a.bb[3] + amp],
    };
  };
  SH.shape = S;

  /* ------------------------------------------------------------------------------------------
   * Affine helpers: m = [a, b, c, d, e, f]  =>  x' = a x + c y + e ; y' = b x + d y + f
   * ---------------------------------------------------------------------------------------- */
  const mMul = (m, n) => [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
  ];
  const mInv = (m) => {
    const det = m[0] * m[3] - m[1] * m[2];
    const a = m[3] / det, b = -m[1] / det, c = -m[2] / det, d = m[0] / det;
    return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
  };
  const mApply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  function boneMatrices(def, pose) {
    const out = {};
    const get = (name) => {
      if (out[name]) return out[name];
      const b = def.bones[name];
      if (!b) throw new Error('bone ' + name);
      const p = (pose && pose[name]) || {};
      const [px, py] = b.pivot;
      const r = (p.r || 0) * D2R, sx = p.sx ?? 1, sy = p.sy ?? 1;
      const c = Math.cos(r), s = Math.sin(r);
      // T(pivot + offset) * R * S * T(-pivot)
      const local = mMul([c * sx, s * sx, -s * sy, c * sy, px + (p.x || 0), py + (p.y || 0)], [1, 0, 0, 1, -px, -py]);
      const m = b.parent ? mMul(get(b.parent), local) : mMul([1, 0, 0, 1, def.ox || 0, def.oy || 0], local);
      out[name] = m;
      return m;
    };
    for (const name in def.bones) get(name);
    return out;
  }

  /* ------------------------------------------------------------------------------------------
   * Light model
   * ---------------------------------------------------------------------------------------- */
  const L = (() => { const v = [-0.42, -0.82, 0.42]; const n = Math.hypot(...v); return v.map(x => x / n); })();
  const BANDS = [-0.1, 0.22, 0.55, 0.88]; // l thresholds between bands 1|2|3|4|5

  const BAYER2 = [0, 0.5, 0.75, 0.25];
  // how much a silhouette edge at (lx, ly) faces the key light (world space)
  function litEdge(m, shape, lx, ly) {
    const e = 0.35;
    const gx = shape.f(lx + e, ly) - shape.f(lx - e, ly), gy = shape.f(lx, ly + e) - shape.f(lx, ly - e);
    const wx = m[0] * gx + m[2] * gy, wy = m[1] * gx + m[3] * gy;
    const gl = Math.hypot(wx, wy) || 1;
    return (wx * L[0] + wy * L[1]) / gl;
  }

  function bandOf(l, bands) {
    bands = bands || BANDS;
    let b = 1;
    for (let i = 0; i < bands.length; i++) if (l > bands[i]) b = i + 2;
    return b;
  }

  /* ------------------------------------------------------------------------------------------
   * Render one frame
   * ---------------------------------------------------------------------------------------- */
  function render(def, pose = {}, opts = {}) {
    const W = def.w, H = def.h, N = W * H;
    const part = new Int16Array(N).fill(-1);   // part index per pixel
    const band = new Int8Array(N);              // shading band 1..5 (0 = flat colour)
    const col = new Uint8Array(N);              // final palette index
    const bounce = new Uint8Array(N);           // bounce-light mask
    const mats = boneMatrices(def, pose);
    const hidden = new Set(pose._hide || []);
    const parts = def.parts;
    const extraTone = pose._tone || {};

    for (let pi = 0; pi < parts.length; pi++) {
      const pt = parts[pi];
      if (hidden.has(pt.name)) continue;
      if (pt.show && !(pose._show || []).includes(pt.name)) continue;
      const m = mats[pt.bone || 'root'];
      if (pt.line) {   // crisp 1-2px pixel line (staffs, chains): Bresenham in world space
        const [[ax, ay], [bx, by]] = pt.line;
        const [x0w, y0w] = mApply(m, ax, ay), [x1w, y1w] = mApply(m, bx, by);
        let x0 = Math.floor(x0w), y0 = Math.floor(y0w); const x1 = Math.floor(x1w), y1 = Math.floor(y1w);
        const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = dx + dy, n = 0;
        const total = Math.max(dx, -dy) || 1;
        const cols = pt.lineCols.map(c => P.IDX[c]);
        for (;;) {
          const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { const i = y * W + x; part[i] = pi; band[i] = 0; col[i] = c; } };
          const t = n / total;
          const seg = pt.lineSeg ? pt.lineSeg(t) : null;
          put(x0, y0, seg != null ? P.IDX[seg] : cols[0]);
          if (pt.width === 2) put(x0 + 1, y0, cols[1]);
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
          n++;
        }
        continue;
      }
      const inv = mInv(m);
      const shape = pt.shapeFn ? pt.shapeFn(pose) : pt.shape;
      // world-space bounding box
      const [bx0, by0, bx1, by1] = shape.bb;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [cx, cy] of [[bx0, by0], [bx1, by0], [bx0, by1], [bx1, by1]]) {
        const [wx, wy] = mApply(m, cx, cy);
        x0 = Math.min(x0, wx); y0 = Math.min(y0, wy); x1 = Math.max(x1, wx); y1 = Math.max(y1, wy);
      }
      x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2);
      x1 = Math.min(W - 1, Math.ceil(x1) + 2); y1 = Math.min(H - 1, Math.ceil(y1) + 2);
      const R = pt.R || 6;
      const tone = (def.tone || 0) + (pt.tone || 0) + (extraTone[pt.name] || 0);
      const bias = pt.bias || 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const [lx, ly] = mApply(inv, x + 0.5, y + 0.5);
          const d = shape.f(lx, ly) - bias;
          if (d >= 0) continue;
          const i = y * W + x;
          part[i] = pi;
          if (pt.flat != null) { band[i] = 0; col[i] = typeof pt.flat === 'string' ? P.IDX[pt.flat] : pt.flat; continue; }
          if (pt.gel) {
            // gel: a translucent, glossy volume. Smooth sphere shading from one ellipsoid, light that
            // passes through and glows in the lower body, thicker (darker) edges, a reflected rim on
            // the lower right, and 2x2 ordered dither where one band meets the next.
            const g = pt.gel, [fcx, fcy, frx, fry] = g.form;
            const u = (lx - fcx) / frx, v = (ly - fcy) / fry, r2 = Math.min(1, u * u + v * v);
            const nz = Math.sqrt(1 - r2), nn = Math.hypot(u, v, nz) || 1;
            const D = 0.5 + 0.5 * (u * L[0] + v * L[1] + nz * L[2]) / nn;
            const gu = u - (g.glow ? g.glow[0] : 0.25), gv = v - (g.glow ? g.glow[1] : 0.4);
            const Gl = Math.max(0, 1 - (gu * gu / 0.3 + gv * gv / 0.15));
            const E = r2 * r2 * r2;
            let V = (g.base ?? 0.1) + 0.62 * D + (g.sss ?? 0.36) * Gl - 0.28 * E * (1 - Gl);
            if (v > 0.78 && g.contact !== false) V -= (v - 0.78) * 1.1;   // contact shade where it meets the ground
            const nbnd = g.bands || 4;
            const th = (BAYER2[(y & 1) * 2 + (x & 1)] - 0.375) * (g.dither ?? 0.42);
            let b = Math.floor(clamp(V, 0, 0.999) * nbnd + th) + 1;
            if (r2 > 0.72 && u > 0.05 && v > 0.05 && v < 0.9) b = Math.max(b, g.rimBand || 3);   // reflected rim
            if (pt.rim !== false && -d < 1.1 && litEdge(m, shape, lx, ly) > 0.55) b = Math.max(b, nbnd);   // lit edge
            band[i] = clamp(b + tone, 1, Math.min(nbnd + (g.over || 0), pt.ramp.length - 1));
            bounce[i] = 0;
            continue;
          }
          // normal from SDF gradient, bent by depth
          const e = 0.35;
          let gx = shape.f(lx + e, ly) - shape.f(lx - e, ly);
          let gy = shape.f(lx, ly + e) - shape.f(lx, ly - e);
          // local -> world gradient (rotation part of m)
          let wx = m[0] * gx + m[2] * gy, wy = m[1] * gx + m[3] * gy;
          const gl = Math.hypot(wx, wy) || 1;
          wx /= gl; wy /= gl;
          const depth = clamp(-d / R, 0, 1);
          const k = Math.sqrt(1 - depth * depth) * (pt.round ?? 1);   // rounded profile
          let nx = wx * k, ny = wy * k, nz = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny));
          if (pt.form) {
            // blend with one big ellipsoid volume so a part reads as a single lit form
            const [fcx, fcy, frx, fry, fw] = pt.form;
            let u = (lx - fcx) / frx, v = (ly - fcy) / fry;
            const r2 = u * u + v * v;
            if (r2 > 1) { const q = 1 / Math.sqrt(r2); u *= q; v *= q; }
            const fu = m[0] * u + m[2] * v, fv = m[1] * u + m[3] * v;
            const fz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
            nx = nx * (1 - fw) + fu * fw; ny = ny * (1 - fw) + fv * fw; nz = nz * (1 - fw) + fz * fw;
          }
          if (pt.tilt) { nx += pt.tilt[0]; ny += pt.tilt[1]; }
          const nn = Math.hypot(nx, ny, nz) || 1;
          let l = (nx * L[0] + ny * L[1] + nz * L[2]) / nn;
          if (pt.strands) {   // clumped fur strands: zig-zag the band borders along the flow
            const s = pt.strands, a = s.angle * D2R;
            const u = lx * Math.cos(a) + ly * Math.sin(a), v = -lx * Math.sin(a) + ly * Math.cos(a);
            const ph = ((v / s.period + u / (s.len || 999)) % 1 + 1) % 1;
            l += s.amp * (Math.pow(ph, 1.5) - 0.4);
          }
          let b = bandOf(l, def.bands) + tone;
          // crisp lit rim: the outermost pixel on edges facing the light
          if (pt.rim !== false && -d < (pt.rimW || 1.1) && (wx * L[0] + wy * L[1]) > 0.55) b = Math.max(b, (pt.rimBand || 4) + tone);
          if (pt.mark) b += pt.mark(lx, ly, l) || 0;
          if (pt.minBand) b = Math.max(b, pt.minBand);
          if (pt.maxBand) b = Math.min(b, pt.maxBand);
          band[i] = clamp(b, 1, pt.ramp.length - 1);
          // snow bounce: edges facing straight down catch cool light reflected off the snow
          if (def.bounce && pt.bounce !== false && -d < 1.6 && wy > 0.6 && band[i] <= 2) bounce[i] = 1; else bounce[i] = 0;
        }
      }
    }

    // ---- clean-up: orphan band pixels inside a part take the majority neighbour band
    const nb = [-1, 1, -W, W];
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (part[i] < 0 || band[i] === 0 || parts[part[i]].gel) continue;
        let same = 0; const cnt = [0, 0, 0, 0, 0, 0, 0];
        for (const o of nb) {
          const j = i + o;
          if (part[j] === part[i]) { if (band[j] === band[i]) same++; cnt[band[j]]++; }
        }
        if (same === 0) {
          let best = band[i], bc = 0;
          for (let b = 1; b < 7; b++) if (cnt[b] > bc) { bc = cnt[b]; best = b; }
          if (bc >= 2) band[i] = best;
        }
      }
    }

    // ---- fur fringe: where a lighter band sits above a darker one, drip deliberate spikes of the
    //      light tone down into the shadow (period-spaced, 2px centre, 1px shoulders)
    {
      const nbnd = band.slice();
      for (let y = 1; y < H - 2; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, pi = part[i];
        if (pi < 0) continue;
        const fr = parts[pi].fringe;
        if (!fr) continue;
        const j = i - W;
        if (part[j] !== pi || band[j] <= band[i] || band[i] === 0) continue;
        const per = fr.period || 4;
        const k = (((x + (fr.shear ? Math.round(y * fr.shear) : 0) + (fr.phase || 0)) % per) + per) % per;
        let len = k === 0 ? (fr.len || 2) : (k === 1 || k === per - 1) && per > 3 ? 1 : 0;
        for (let q = 0; q < len; q++) {
          const t = i + q * W;
          if (part[t] === pi && band[t] < band[j]) nbnd[t] = band[j];
        }
      }
      band.set(nbnd);
    }

    // ---- silhouette clean-up: lone protruding pixels and pinholes
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      let inside = 0, pj = -1;
      for (const o of nb) if (part[i + o] >= 0) { inside++; pj = i + o; }
      if (part[i] >= 0 && inside <= 1 && !parts[part[i]].keepThin && !parts[part[i]].line) { part[i] = -1; }
      else if (part[i] < 0 && inside === 4) { part[i] = part[pj]; band[i] = band[pj]; col[i] = col[pj]; }
    }

    // ---- contact shadows / inner lines: front parts darken pixels of parts behind them
    const band2 = band.slice();
    const lineMask = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, pi = part[i];
      if (pi < 0 || band[i] === 0) continue;
      // neighbours up / left (toward light) that belong to a part drawn in front
      const cand = [];
      if (x > 0) cand.push(i - 1);
      if (y > 0) cand.push(i - W);
      if (x > 0 && y > 0) cand.push(i - W - 1);
      let shade = 0, line = false;
      for (const j of cand) {
        const pj = part[j];
        if (pj > pi && parts[pj].cast) {
          if (parts[pj].cast === 'line' && j !== i - W - 1) line = true; else shade = 1;
        }
      }
      // lines also on the far side (right / below) of a front part that wants a full line
      for (const j of [x < W - 1 ? i + 1 : -1, y < H - 1 ? i + W : -1]) {
        if (j >= 0 && part[j] > pi && parts[part[j]].cast === 'line') line = true;
      }
      if (line && !parts[pi].noLine) lineMask[i] = 1;
      else if (shade) band2[i] = Math.max(1, band[i] - 1);
    }

    // ---- resolve colours
    for (let i = 0; i < N; i++) {
      const pi = part[i];
      if (pi < 0) continue;
      const pt = parts[pi];
      if (band[i] === 0) continue;
      const onBottom = i + W < N && (part[i + W] < 0 || (i + 2 * W < N && part[i + 2 * W] < 0));
      col[i] = lineMask[i] ? pt.ramp[pt.lineIdx ?? 1] : (bounce[i] && onBottom ? P.IDX[def.bounce] : pt.ramp[band2[i]]);
    }

    // ---- selective outline round the silhouette
    if (!def.noOutline) {
      const out = new Uint8Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (part[i] >= 0) continue;
        let litSide = null, darkSide = null;
        // neighbour to the right/below => this pixel is on the up/left (lit) side
        const checks = [[x + 1, y, 1], [x, y + 1, 1], [x - 1, y, 0], [x, y - 1, 0]];
        for (const [cx, cy, lit] of checks) {
          if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
          const j = cy * W + cx;
          if (part[j] < 0) continue;
          const pt = parts[part[j]];
          if (pt.noOutline) continue;
          if (lit) litSide = litSide || j; else darkSide = darkSide || j;
        }
        if (darkSide != null) {
          const pt = parts[part[darkSide]];
          out[i] = pt.outline != null ? P.IDX[pt.outline] || pt.outline : pt.ramp[0];
        } else if (litSide != null) {
          const pt = parts[part[litSide]];
          const bright = band[litSide] >= 4;
          out[i] = pt.outline != null ? P.IDX[pt.outline] || pt.outline : (bright && def.selective !== false ? pt.ramp[pt.litOutline ?? 1] : pt.ramp[0]);
        }
      }
      for (let i = 0; i < N; i++) if (out[i]) col[i] = out[i];
    }

    // ---- decals: hand-placed pixel details (eyes, claws, glints) riding on bones
    const anchors = {};
    for (const dc of def.decals || []) {
      if (hidden.has(dc.name)) continue;
      if (dc.when && !dc.when(pose)) continue;
      const m = mats[dc.bone || 'root'];
      const [ax, ay] = mApply(m, dc.at[0], dc.at[1]);
      const ox = Math.round(ax - 0.5), oy = Math.round(ay - 0.5);
      const pix = typeof dc.pixels === 'function' ? dc.pixels(pose) : dc.pixels;
      for (const [dx, dy, c] of pix) {
        const x = ox + dx, y = oy + dy;
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const i = y * W + x;
        if (dc.onlyInside && part[i] < 0 && !col[i]) continue;
        col[i] = P.IDX[c];
      }
    }
    for (const name in def.anchors || {}) {
      const a = def.anchors[name];
      const [ax, ay] = mApply(mats[a.bone || 'root'], a.at[0], a.at[1]);
      anchors[name] = [Math.round(ax), Math.round(ay)];
    }
    const frame = { w: W, h: H, px: col, anchors };
    if (opts.post) opts.post(frame, part);
    return frame;
  }

  /* Motion smear: streak the trailing edge of each row backwards (dir = +1 streaks to the right). */
  function smear(frame, dir, len, colors) {
    const { w, h, px } = frame;
    const out = px.slice();
    for (let y = 0; y < h; y++) {
      // find trailing edge of the row
      let edge = -1;
      if (dir > 0) { for (let x = w - 1; x >= 0; x--) if (px[y * w + x]) { edge = x; break; } }
      else { for (let x = 0; x < w; x++) if (px[y * w + x]) { edge = x; break; } }
      if (edge < 0) continue;
      // streak only on rows with a solid run (avoids streaking stray tips), every other row band
      const band = (y >> 1) % 3;
      const L = Math.round(len * (band === 0 ? 1 : band === 1 ? 0.55 : 0.3));
      for (let k = 1; k <= L; k++) {
        const x = edge + dir * k;
        if (x < 0 || x >= w) break;
        if (out[y * w + x]) continue;
        out[y * w + x] = P.IDX[colors[Math.min(colors.length - 1, Math.floor((k / (L + 1)) * colors.length))]];
      }
    }
    return { ...frame, px: out };
  }

  /* Solid silhouette in one colour (hurt flash, shadows). */
  function silhouette(frame, colorName) {
    const c = P.IDX[colorName];
    return { ...frame, px: frame.px.map(v => (v ? c : 0)) };
  }

  /* Palette-indexed frame -> RGBA ImageData-like buffer */
  function toRGBA(frame, tint) {
    const { w, h, px } = frame;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const v = px[i];
      if (!v) continue;
      let [r, g, b] = P.RGB[tint && tint[v] ? tint[v] : v];
      rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = 255;
    }
    return rgba;
  }

  function colorsUsed(frames) {
    const s = new Set();
    for (const f of frames) for (const v of f.px) if (v) s.add(v);
    return s;
  }

  SH.rig = { render, smear, silhouette, toRGBA, colorsUsed, boneMatrices, mApply, L };
})(typeof window !== 'undefined' ? window : globalThis);
