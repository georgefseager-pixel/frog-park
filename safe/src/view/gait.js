// Getting from one tile to another without looking like a piece on a board.
// The rules only know tiles. This finds the line somebody would really run between them, how fast they'd take each part of it, and what their legs do.
import { DIRS } from '../sim/field.js';
const { hypot, min, max, abs, sin, cos, PI, floor, sqrt, atan2, sign } = Math, STEP = 0.06, ease = k => k * k * (3 - 2 * k), wrap = d => { d %= PI * 2; return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };

// how each of them moves. v: top speed. up, down: how hard they get going and stop. grip: how fast they dare take a corner. wide: half how much room they need
export const GAIT = { grub: { v: 3.9, up: 11, down: 14, grip: 16, wide: 0.24 }, duster: { v: 3.6, up: 7, down: 10, grip: 9, wide: 0.3 }, hawk: { v: 5.8, up: 11, down: 12, grip: 14, wide: 0.32 }, weaver: { v: 3, up: 7, down: 10, grip: 9, wide: 0.32 }, luna: { v: 3, up: 4.5, down: 7, grip: 7, wide: 0.32 }, atlas: { v: 2.5, up: 4.5, down: 9, grip: 5, wide: 0.44 }, blister: { v: 3.4, up: 8, down: 12, grip: 11, wide: 0.34 }, bombardier: { v: 2.7, up: 6, down: 9, grip: 7, wide: 0.4 }, hornet: { v: 5, up: 9, down: 9, grip: 11, wide: 0.3 }, stag: { v: 4.4, up: 5, down: 12, grip: 6, wide: 0.46 }, mantis: { v: 6.2, up: 16, down: 18, grip: 15, wide: 0.32 }, cicada: { v: 2.6, up: 6, down: 10, grip: 7, wide: 0.38 }, squad: { v: 5.7, up: 14, down: 15, grip: 15, wide: 0.3 }, civ: { v: 5, up: 14, down: 14, grip: 15, wide: 0.28 }, bolt: { v: 9.8, up: 55, down: 30, grip: 60, wide: 0.3 } };
// how each of the squad goes into cover. far: metres on one knee. hand: the free one trails along the ground. back: how far they lean away from it. grit: how much of the road comes with them
export const SKID = { rabbit: { far: 2.1, hand: 1, back: 0.34, grit: 1.4 }, frog: { far: 1.3, back: 0.1, grit: 0.7 }, wasp: { far: 1.7, back: 0.24, grit: 0.9 }, shark: { far: 1.3, back: 0.16, grit: 1.8 }, alien: { far: 1.6, hand: 1, back: 0.26, grit: 1 }, ghost: { far: 2, hand: 1, back: 0.36, grit: 0.7 }, lizard: { far: 1.4, back: 0.14, grit: 1.6 }, doctor: { far: 1.4, back: 0.2, grit: 1 } };

// is there room to stand here? `on` says whether a tile is one you could be on
export function fits(F, x, z, r, on) {
  const X = floor(x), Z = floor(z); if (!on(X, Z)) return false; const fx = x - X, fz = z - Z, near = [fz, 1 - fx, 1 - fz, fx];
  for (let d = 0; d < 4; d++) if (near[d] < r && (F.wall(X, Z, d) > 0 || !on(X + DIRS[d][0], Z + DIRS[d][1]))) return false;
  for (let d = 0; d < 4; d++) { const e = (d + 1) % 4; if (hypot(near[d], near[e]) >= r) continue; const [ax, az] = DIRS[d], [bx, bz] = DIRS[e]; if (!on(X + ax + bx, Z + az + bz) || F.wall(X + ax, Z + az, e) > 0 || F.wall(X + bx, Z + bz, d) > 0) return false; }
  return true;
}
const line = (F, a, b, r, on) => { const L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 0.1); for (let i = 0; i <= n; i++) if (!fits(F, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r, on)) return false; return true; };

// which steps mean going over something, and how high it is: up or down a level, or a wall. An Ant can get over a brick wall, and it used to walk straight through one
export function hops(F, P, y) {
  const side = (x, z, dx, dz) => dx || dz ? F.wall(x, z, DIRS.findIndex(d => d[0] === dx && d[1] === dz)) : 0;
  return P.slice(1).map(([x, z], i) => { const [X, Z] = P[i], dx = x - X, dz = z - Z, wall = abs(dx) + abs(dz) === 1 ? side(X, Z, dx, dz) : max(side(X, Z, dx, 0), side(X, Z, 0, dz), side(x, Z, 0, dz), side(X, z, dx, 0)); return wall > 0 ? wall : abs(y(x, z) - y(X, Z)) > 0.4 ? 0.5 : 0; });
}
// how far off the ground they are at that moment
export const lift = (p, low = 0.52) => p.over ? sin(p.over * PI) * (p.high > 1 && p.high < 3 ? p.high + 0.05 : p.drop < -0.4 ? 0.28 : low) : 0;

// P: the tiles. y(x, z): how high the ground is. hop[k]: getting from tile k to the next means going over something. busy: tiles with somebody on them. g: a row of GAIT. skid: how many metres of it to finish on one knee. through: they're still going at the end of it
export function route(F, P, y, hop, busy, g, skid = 0, through = false) {
  const C = P.map(([x, z]) => [x + 0.5, z + 0.5]), H = P.map(([x, z]) => y(x, z)), n = P.length - 1, on = k => (x, z) => F.inside(x, z) && F.standAt(x, z) >= 0 && abs(y(x, z) - H[k]) < 0.2 && !busy.has(F.i(x, z));
  const N = [0]; for (let i = 0; i < n;) { let to = i + 1; if (!hop[i]) { let m = i + 1; while (m < n && !hop[m] && abs(H[m + 1] - H[i]) < 0.2) m++; for (let t = m; t > i + 1; t--) if (line(F, C[i], C[t], g.wide, on(i))) { to = t; break; } } N.push(to); i = to; }
  // corners become curves, as wide as there's room for
  const pts = [], put = (p, q) => { const l = pts.at(-1); if (!l || hypot(p[0] - l.x, p[1] - l.z) > 1e-4) pts.push({ x: p[0], z: p[1], q }); }, run = (a, b, q) => { const L = hypot(b[0] - a[0], b[1] - a[1]), m = max(1, Math.round(L / STEP)); for (let i = 0; i <= m; i++) put([a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m], q); }; let from = C[0];
  for (let q = 0; q < N.length - 1; q++) {
    const a = C[N[q]], b = C[N[q + 1]], c = q + 2 < N.length && C[N[q + 2]]; if (!c) { run(from, b, q); break; } const l1 = hypot(b[0] - a[0], b[1] - a[1]), l2 = hypot(c[0] - b[0], c[1] - b[1]), over = hop[N[q]] || hop[N[q + 1]]; let d = min(over ? 0.28 : 1.15, l1 * 0.49, l2 * 0.49), A, B, bend; const u = [(a[0] - b[0]) / l1, (a[1] - b[1]) / l1], w = [(c[0] - b[0]) / l2, (c[1] - b[1]) / l2];
    for (let t = 0; t < 5; t++, d *= 0.62) { A = [b[0] + u[0] * d, b[1] + u[1] * d]; B = [b[0] + w[0] * d, b[1] + w[1] * d]; bend = Array.from({ length: 13 }, (_, i) => { const k = i / 12, j = 1 - k; return [A[0] * j * j + b[0] * 2 * j * k + B[0] * k * k, A[1] * j * j + b[1] * 2 * j * k + B[1] * k * k]; }); if (over || bend.every(p => fits(F, p[0], p[1], g.wide - 0.02, on(N[q + 1])))) break; }
    run(from, A, q); bend.forEach((p, i) => put(p, i < 7 ? q : q + 1)); from = B;
  }
  const m = pts.length - 1; let s = 0; pts.forEach((p, i) => { if (i) s += hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); p.s = s; const k = N[p.q], e = N[p.q + 1], [ax, az] = C[k], [bx, bz] = C[e], L2 = (bx - ax) ** 2 + (bz - az) ** 2, f = max(0, min(1, ((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / L2)); p.y = H[k] + (H[e] - H[k]) * ease(f); p.over = hop[k] ? f : 0; p.high = hop[k]; p.drop = H[e] - H[k]; }); const all = s;
  // which way they're facing and how sharply it bends, over a hand's width either side so it never twitches
  pts.forEach((p, i) => { const a = pts[max(0, i - 2)], b = pts[min(m, i + 2)]; p.a = atan2(b.x - a.x, b.z - a.z); }); pts.forEach((p, i) => { const a = pts[max(0, i - 3)], b = pts[min(m, i + 3)]; p.c = b.s > a.s ? wrap(b.a - a.a) / (b.s - a.s) : 0; });
  // no skidding round a corner: only as much of the end as is nearly straight
  let far = 0; if (skid) { const last = pts[m].a; for (let i = m; i >= 0 && all - pts[i].s <= skid && abs(wrap(pts[i].a - last)) < 0.5 && !pts[i].over; i--) far = all - pts[i].s; if (far < 0.7 || all < far + 0.9) far = 0; }
  pts.forEach(p => { p.v = min(g.v, sqrt(g.grip / max(0.01, abs(p.c))), p.over > 0.02 && p.over < 0.98 ? g.v * 0.8 : 99); }); pts[0].v = min(1.6, pts[0].v); pts[m].v = through ? g.v : 0.25;
  const stop = p => far && p.s > all - far ? 1e9 : g.down; for (let i = 1; i <= m; i++) pts[i].v = min(pts[i].v, sqrt(pts[i - 1].v ** 2 + 2 * g.up * (pts[i].s - pts[i - 1].s))); for (let i = m - 1; i >= 0; i--) pts[i].v = min(pts[i].v, sqrt(pts[i + 1].v ** 2 + 2 * stop(pts[i]) * (pts[i + 1].s - pts[i].s)));
  if (far) { const i0 = pts.findIndex(p => p.s >= all - far), v0 = pts[i0].v; for (let i = i0; i <= m; i++) pts[i].v = max(0.3, v0 * sqrt(max(0, 1 - (pts[i].s - pts[i0].s) / far))); }   // a knee on tarmac slows you down evenly
  let t = 0; pts.forEach((p, i) => { if (i) t += 2 * (p.s - pts[i - 1].s) / (p.v + pts[i - 1].v); p.t = t; }); let i = 0;
  const at = C.map((c, k) => { if (!k) return 0; if (k === n) return all; let b = 1e9, j = i; for (let q = i; q <= m; q++) { const d = hypot(pts[q].x - c[0], pts[q].z - c[1]); if (d < b) { b = d; j = q; } else if (d > b + 2) break; } i = j; return pts[j].s; }); let c = 0;
  return { all, time: t, far, at, pts, spot(T) { while (c > 0 && pts[c].t > T) c--; while (c < m - 1 && pts[c + 1].t <= T) c++; const a = pts[c], b = pts[min(m, c + 1)], k = b.t > a.t ? max(0, min(1, (T - a.t) / (b.t - a.t))) : 1, mix = n => a[n] + (b[n] - a[n]) * k; return { x: mix('x'), z: mix('z'), y: mix('y'), s: mix('s'), v: mix('v'), c: mix('c'), a: a.a + wrap(b.a - a.a) * k, over: b.over || a.over ? mix('over') : 0, drop: a.drop, high: a.high, push: b.t > a.t ? (b.v - a.v) / (b.t - a.t) : 0 }; } };
}

// ---- legs ----
// where one foot is. f: how far through its stride, 0 to 1. on: how much of that it's on the ground. While it is, it goes back exactly as fast as the ground does, so it doesn't slide
export const foot = (f, on, a, b, kick) => { if (f < on) { const k = f / on; return [a - (a + b) * k, 0]; } const k = (f - on) / (1 - on), e = ease(k); return [-b + (a + b) * e + sin(PI * k) * sin(PI * k * 0.5) * 0.1, kick * sin(PI * k ** 0.72)]; };
// f: how far through the stride. d: their sizes. Gives a pose, and how long one stride is at this speed
export const strideAt = (v, big) => big ? 1.5 + 0.12 * v : 1.15 + 0.25 * v;
export function legs(f, v, d, big) {
  const L = strideAt(v, big), leg = d.thigh + d.shin, quick = min(1, v / 4), a = leg * (big ? 0.42 : 0.3 + 0.12 * quick), b = leg * (big ? 0.45 : 0.36 + 0.16 * quick), on = min(0.62, (a + b) / L), g = (f + 0.5) % 1, l = foot(f, on, a, b, big ? d.thigh * 0.6 : 0.16 + 0.26 * quick), r = foot(g, on, a, b, big ? d.thigh * 0.6 : 0.16 + 0.26 * quick), mid = 4 * PI * (f - on / 2), w = cos(2 * PI * (f - 0.02));
  return { hip: d.hip * (big ? 0.88 : 0.93) - cos(mid) * (big ? 0.05 : 0.022 + 0.022 * quick), fL: [d.stance * 0.75, l[0]], fR: [-d.stance * 0.75, r[0]], fLy: l[1], fRy: r[1], w, on };
}
export { ease, wrap, sign };
