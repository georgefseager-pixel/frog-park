// Everyone and everything out in the streets: your own people living their lives, the dead, the barricades, the fire.
// It only looks at the game. Nothing in here ever changes a rule, and nothing in here is saved.
import { along, net, snap, way } from '../streets.js';
import { pos } from '../city.js';
import * as H from './hold.js';
import * as sim from './sim.js';
import { outside, seen, sight, spot } from './dead.js';
import { rand } from './stock.js';
import { LOOKS } from './looks.js';
import { GLOW } from './uses.js';
import { makeActs } from './acts.js';
import { POSE, STAYS } from './pose.js';
import { makeGait } from './gait.js';

const TOPS = [[74, 82, 92], [92, 74, 58], [66, 78, 62], [112, 96, 74], [84, 58, 54], [58, 66, 84], [104, 104, 98], [78, 70, 86]], LEGS = [[44, 48, 56], [58, 52, 46], [38, 40, 44], [66, 66, 64]], GREY = [[126, 132, 116], [112, 120, 110], [138, 138, 122], [98, 106, 98]], HAIR = [[40, 34, 30], [66, 52, 38], [92, 88, 82], [26, 24, 24]];
// Jobs you can see somebody doing from the road
const OUTDOORS = { garden: POSE.rummage, hens: POSE.rummage, kennels: POSE.crouch, archery: POSE.aim, butts: POSE.aim, bikes: POSE.rummage, forge: POSE.fight, wash: POSE.rummage };
const of = (a, r) => a[Math.floor(r * a.length) % a.length], turn = (a, b, k) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return a + d * k; };

// Nobody walks through anybody. Each keeps a sidestep of their own, which eases off when there's room, and two coming at each other pass on the same side
export function apart(list, kept, need, dt) {
  const ease = Math.exp(-dt * 1.4), q = list.map(f => { const o = kept.get(f.id) || [0, 0]; return { f, x: f.x + o[0] * ease, y: f.y + o[1] * ease }; }), C = .92, S = .39;
  for (let n = 0; n < 5; n++) for (let i = 1; i < q.length; i++) for (let j = 0; j < i; j++) {
    const a = q[j], b = q[i]; if (a.f.stay && b.f.stay) continue; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= need) continue; const p = need - d; if (d < need * .02) { dx = Math.cos(b.f.id * 2.4); dy = Math.sin(b.f.id * 2.4); d = 1; }
    const ux = (dx * C - dy * S) / d * p, uy = (dx * S + dy * C) / d * p, k = a.f.stay ? 1 : b.f.stay ? 0 : .5; b.x += ux * k; b.y += uy * k; a.x -= ux * (1 - k); a.y -= uy * (1 - k);
  }
  kept.clear(); for (const { f, x, y } of q) { let dx = x - f.x, dy = y - f.y; const l = Math.hypot(dx, dy), k = l > need * 1.6 ? need * 1.6 / l : 1; dx *= k; dy *= k; kept.set(f.id, [dx, dy]); f.x += dx; f.y += dy; } return list;
}
export function makeStage(M) {
  const city = M.city, packs = new Map(), men = new Map(), doors = new Map(); let g = null, last = 0, built = '', fire = null, base = 0, talk = null, next = 0, spent = 0, born = 0, lit = 0;
  let alive = []; const steps = new Map(), gait = makeGait();                          // everybody who's out of doors, where they're drawn
  const big = () => city.big(), near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;

  // Which way the street runs here, and how wide it is
  function street(x, y) {
    const s = snap(x, y); if (!s) return null; const e = net.edges[s.id], p = e.p; let best = 1e9, ux = 1, uy = 0;
    for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / (l * l))), d = Math.hypot(p[i] + dx * t - x, p[i + 1] + dy * t - y); if (d < best) { best = d; ux = dx / l; uy = dy / l; } }
    return { x: s.x, y: s.y, ux, uy, half: [1.6, 3.4, 4.6, 6][e.cls] || 3.4, off: best };
  }
  // The pavement outside a building
  function door(b) {
    let d = doors.get(b.id); if (d && d.n === net.edges.length) return d; const s = street(b.x, b.y); if (!s) return null; const l = Math.hypot(b.x - s.x, b.y - s.y) || 1, k = Math.min(l * .5, s.half + 1.2);
    d = { n: net.edges.length, x: s.x + (b.x - s.x) / l * k, y: s.y + (b.y - s.y) / l * k, ux: s.ux, uy: s.uy, in: Math.atan2(b.y - s.y, b.x - s.x), sx: s.x, sy: s.y }; doors.set(b.id, d); return d;
  }

  // How much of a barricade there's room to stand at, between the walls either side: from 0 to 1 along it, and how many metres that is
  const gaps = new Map();
  function gap(w) {
    let q = gaps.get(w.id); if (q && q.n === net.edges.length && last - q.t < 4000) return q; const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy) || 1, wall = t => city.over(...pos(w.a[0] + dx * t, w.a[1] + dy * t));
    let lo = .5, hi = .5; const d = .4 / l; if (wall(.5)) { lo = 0; hi = 1; } else { while (lo > d && !wall(lo - d)) lo -= d; while (hi < 1 - d && !wall(hi + d)) hi += d; }
    q = { n: net.edges.length, t: last, lo, hi, l: Math.max(1.5, (hi - lo) * l) }; gaps.set(w.id, q); return q;
  }

  // Round a parked car, not through it. Everybody keeps to the side they started on, and drifts out and back
  const sides = new Map();
  function skirt(list, dt) {
    const S = big(), on = new Set(); for (const f of list) {
      const key = f.key ?? f.id; if (f.z || f.own && !sides.has(key) || f.gait === POSE.lie || key === undefined) continue;      // out for a stroll, they've already gone round
       const long = 1.7 * S, q = !f.own && city.car(...pos(f.x, f.y), Math.min(11, long)); let m = sides.get(key), tx = 0, ty = 0; const fresh = !m;
      if (!q && !m) continue; on.add(key); if (!m) sides.set(key, m = { id: '', s: 1, x: 0, y: 0 });
      // Coming along the road, that's round its side. Crossing over, it's round the front or the back of it
      if (q) { const { c } = q; if (m.id !== c.id) { m.id = c.id; m.end = Math.abs(Math.cos(f.yaw) * c.ux + Math.sin(f.yaw) * c.uy) < .6 && Math.abs(q.on) < c.l + .3 * S; m.s = (m.end ? q.on : q.side) < 0 ? -1 : 1; m.new = true; }
        const [half, by, over_, nx, ny] = m.end ? [c.l, q.on, Math.abs(q.side) - c.w, c.ux, c.uy] : [c.w, q.side, Math.abs(q.on) - c.l, -c.uy, c.ux], wide = half + .3 * S; if (m.new) { m.new = false; const at = s => [f.x + nx * (s * wide - by), f.y + ny * (s * wide - by)]; if (walled(...at(m.s)) && !walled(...at(-m.s))) m.s = -m.s; }
        const u = Math.max(0, Math.min(1, 1 - over_ / long)), k = u * u * (3 - 2 * u), out = m.s * by, p = out >= wide ? 0 : (wide - out) * k * Math.max(0, Math.min(1, 1 - (-out - wide) / long)) * m.s; tx = nx * p; ty = ny * p; }
      const e = fresh ? 1 : 1 - Math.exp(-dt * 5); m.x += (tx - m.x) * e; m.y += (ty - m.y) * e; if (!q && Math.hypot(m.x, m.y) < .02) { sides.delete(key); continue; } f.x += m.x; f.y += m.y;
    } for (const k of sides.keys()) if (!on.has(k)) sides.delete(k);
  }
  const walled = (x, y) => !!city.over(...pos(x, y));
  // Somewhere nobody can stand: in a wall, or up against a parked car
  const shut = (x, y) => walled(x, y) || !!city.car(...pos(x, y), .1 * big());
  const clear = (x, y) => { const q = city.car(...pos(x, y), .13 * big()); if (!q) return [x, y]; const k = (q.c.w + .14 * big()) * (q.side < 0 ? -1 : 1) - q.side; return [x - q.c.uy * k, y + q.c.ux * k]; };      // beside it, instead
  // One of the dead making for a spot. It slows as it gets there instead of stopping and starting, turns before it goes, and goes where it's facing. It goes round parked cars, whichever way's shorter
  function shamble(m, dx, dy, most, dt, home) {
    const X = m.x + dx, Y = m.y + dy; if (!m.way || (m.think -= dt) <= 0 || Math.hypot(X - m.for[0], Y - m.for[1]) > 1.5) { m.think = .35 + .3 * m.luck; m.for = [X, Y]; m.way = round(m.x, m.y, [[X, Y]]); }
    const near = .25 * big() + .1; while (m.way.length > 1 && Math.hypot(m.way[0][0] - m.x, m.way[0][1] - m.y) < near) m.way.shift(); let d = 0, px = m.x, py = m.y; for (const [x, y] of m.way) { d += Math.hypot(x - px, y - py); px = x; py = y; }
    const [tx, ty] = m.way[0], leg = Math.hypot(tx - m.x, ty - m.y), far = d > (m.go ? .35 : 1.1); m.go = far; const want = far ? Math.min(most * Math.max(1, d / 9), d * .9) : 0, a = Math.atan2(ty - m.y, tx - m.x); m.v = (m.v || 0) + (want - (m.v || 0)) * (1 - Math.exp(-dt * 2.2)); const still = !far && m.v < .06; if (still) m.v = 0;
    if (far) { const t = turn(m.yaw, a, 1 - Math.exp(-dt * 2.4)) - m.yaw; m.yaw += Math.max(-1.5 * dt, Math.min(1.5 * dt, t)); }
    if (!still && leg > .01) { const off = Math.cos(a - m.yaw), v = Math.min(leg, m.v * (far ? Math.max(.12, off) : 1) * dt), h = off > .3 ? m.yaw : a, x = m.x + Math.cos(h) * v, y = m.y + Math.sin(h) * v; if (!walled(x, y) || walled(m.x, m.y)) { m.x = x; m.y = y; } else { const e = Math.atan2(home[1] - m.y, home[0] - m.x), u = m.x + Math.cos(e) * v, w = m.y + Math.sin(e) * v; if (!walled(u, w)) { m.x = u; m.y = w; m.yaw = turn(m.yaw, e, 1 - Math.exp(-dt * 3)); } } }      // along the wall, back towards the others, and not through it
    // Up against a car: they slide along it
    const S = big(), pad = .12 * S, q = city.car(...pos(m.x, m.y), pad); if (q) { const { c } = q, g = pad + .01, by = c.w + g - Math.abs(q.side), on = c.l + g - Math.abs(q.on), side = by <= on, k = Math.min(side ? by : on, 1.5 * Math.sqrt(S) * dt) * ((side ? q.side : q.on) < 0 ? -1 : 1), x = m.x + (side ? -c.uy : c.ux) * k, y = m.y + (side ? c.ux : c.uy) * k; if (!walled(x, y)) { m.x = x; m.y = y; } } return !still;
  }
  /* The dead. Each one follows the crowd at its own pace, so they shamble and bunch and never march */
  function pack(q, at, dt, out) {
    let k = packs.get(q.id); const want = Math.min(q.n, map_() < 15.6 ? 9 : 60); if (!k) packs.set(q.id, k = { list: [], st: null }); k.on = true;
    if (!k.st || Math.hypot(k.st.fx - at[0], k.st.fy - at[1]) > 5) { const was = k.st; k.st = { ...(street(...at) || { ux: 1, uy: 0, half: 4 }) }; if (was && was.ux * k.st.ux + was.uy * k.st.uy < 0) { k.st.ux *= -1; k.st.uy *= -1; } k.st.fx = at[0]; k.st.fy = at[1]; }
    while (k.list.length < want) { const r = rand(q.id * 7919 + k.list.length * 104729), i = k.list.length, a = r() * 2 - 1, b = r() * 2 - 1; k.list.push({ a: a * (2.5 + Math.sqrt(i) * 2.6), b, luck: r(), size: .92 + r() * .16, top: of(TOPS, r()), legs: of(LEGS, r()), skin: of(GREY, r()), hair: of(HAIR, r()), yaw: r() * 6.28, slow: .55 + r() * .6, x: null }); } k.list.length = want;
    const w = g.ask?.c?.gid === q.id && H.wall(g, g.ask.c.wid) || g.deed?.gid === q.id && H.wall(g, g.deed.wid) || q.mode === 'hunt' && q.rest > 0 && g.walls.find(w => w.made >= 1 && Math.hypot(w.at[0] - q.x, w.at[1] - q.y) < 16), at_ = !w && (g.ask?.c?.gid === q.id && g.ask.kind === 'siege' || g.deed?.gid === q.id && g.deed.ask.kind === 'siege') && door(g.base), s = Math.min(1.6, big() * .42), { ux, uy, half } = k.st, face = w ? Math.atan2(w.at[1] - q.y, w.at[0] - q.x) : 0, up_ = !w && !at_ && q.gaze && !q.pts ? Math.atan2(q.gaze[1] - q.y, q.gaze[0] - q.x) : null;      // `gaze`: under somebody's window, looking up
    // Out in the open they don't stand inside each other. Shoved up against a barricade or a door, they do get close
    if (!w && !at_ && up_ === null && dt > 0) { const need = .44 * big(), l = k.list, ease = Math.min(1, dt * 2.5) / 2; for (let i = 1; i < l.length; i++) if (l[i].x !== null) for (let j = 0; j < i; j++) { const a = l[i], b = l[j], dx = a.x - b.x, dy = a.y - b.y; if (Math.abs(dx) > need || Math.abs(dy) > need) continue; const d = Math.hypot(dx, dy); if (d >= need || d < 1e-4) continue; const p = (need - d) * ease / d, ax = a.x + dx * p, ay = a.y + dy * p, bx = b.x - dx * p, by = b.y - dy * p; if (!shut(ax, ay)) { a.x = ax; a.y = ay; } if (!shut(bx, by)) { b.x = bx; b.y = by; } } }
    const keen = q.mode === 'hunt' || q.mode === 'chase' || !!(w || at_ || up_ !== null); k.list.forEach((m, i) => {
      let f = 1, x, y, look = null; do { x = at[0] + (ux * m.a * s - uy * m.b * half) * f; y = at[1] + (uy * m.a * s + ux * m.b * half) * f; } while ((f -= .2) > 0 && walled(x, y));
      if (w) { const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy) || 1, sd = Math.sign((q.x - w.at[0]) * -dy + (q.y - w.at[1]) * dx) || 1, room = gap(w), row = Math.max(2, Math.floor(room.l / (.8 * s))), t = room.lo + (room.hi - room.lo) * (i % row + .5 + m.b * .35) / row, o = 1.2 + Math.floor(i / row) * 1.15 * s + m.luck * .8; x = w.a[0] + dx * t - dy / l * sd * o; y = w.a[1] + dy * t + dx / l * sd * o; look = Math.atan2(-dx * sd, dy * sd); }
      else if (at_) { const t = m.b * 1.5, o = 1 + (i % 4) * 1.4 * s; x = at_.x - Math.cos(at_.in + t * .5) * o + at_.ux * t * 3; y = at_.y - Math.sin(at_.in + t * .5) * o + at_.uy * t * 3; look = at_.in; }
      else if (up_ !== null) { const t = (i % 5 - 2 + m.b * .3) * .85 * s, o = Math.floor(i / 5) * 1.1 * s + m.luck * .5; x = at[0] - Math.cos(up_) * o - Math.sin(up_) * t; y = at[1] - Math.sin(up_) * o + Math.cos(up_) * t; look = up_; }
      if (m.x === null || Math.hypot(x - m.x, y - m.y) > 70) { [m.x, m.y] = clear(x, y); m.way = null; } const dx = x - m.x, dy = y - m.y, walks = shamble(m, dx, dy, (w || at_ ? 5 : 2.6) * m.slow, dt, at); if (walks) {} else if (look !== null) m.yaw = turn(m.yaw, look, Math.min(1, dt * 3)); else if (q.mode === 'hunt') m.yaw = turn(m.yaw, Math.atan2(g.base.y - m.y, g.base.x - m.x), dt); else m.yaw += Math.sin(m.luck * 40 + spent / 4000) * .12 * dt;
      out.push({ key: m, own: true, x: m.x, y: m.y, z: 0, yaw: m.yaw, gait: 1, dead: 1, keen, luck: m.luck, size: m.size, top: m.top, legs: m.legs, skin: m.skin, hair: m.hair });
    });
  }
  const map_ = () => M.map.getZoom();

  /* Your own. Working where they're working, and otherwise out and about, when it's safe to be */
  const looks = p => LOOKS[p.name] || { top: of(TOPS, (p.id * .37) % 1), skin: [186, 142, 116], hair: of(HAIR, (p.id * .53) % 1) }, legs = p => of(LEGS, (p.id * .61) % 1), put = (p, x, y, yaw, gait, z = 0) => { const l = looks(p); return { id: p.id, x, y, z, yaw, gait, dead: 0, luck: (p.id * .37) % 1, size: 1, top: l.top, legs: legs(p), skin: l.skin, hair: l.hair }; };
  const quiet = () => !g.still && !g.ask && !g.deed && !outside(g).length && !(g.dead || []).some(q => (q.mode === 'hunt' || Math.hypot(q.x - g.base.x, q.y - g.base.y) < 150) && !H.behind(g, q.x, q.y) && (q.told || seen(g, q)) && !g.zone) && !H.road(g).length;
  function haunts() {                                                // where there is to go
    const o = []; for (const b of H.all(g)) { const d = door(b); if (d) o.push({ x: d.x - Math.cos(d.in) * .8, y: d.y - Math.sin(d.in) * .8, w: b === g.base ? 3 : OUTDOORS[b.job] !== undefined ? 4 : 2, ...(OUTDOORS[b.job] !== undefined && !b.work && { does: OUTDOORS[b.job] }) }); }
    if (g.zone) for (const w of g.zone.ways) for (const [x, y] of w) if (Math.hypot(x - g.base.x, y - g.base.y) < 170) o.push({ x, y, w: 1 }); return o.length ? o : [];
  }
  // A stroll goes round whatever's parked in the way: past whichever corners make it shortest, or squeezing through between two of them
  function round(x, y, pts) {
    const S = big(), wide = .45 * S, thin = .12 * S, o = [], at_ = (q, c, X, Y) => [X - q.on * c.ux + q.side * c.uy, Y - q.on * c.uy - q.side * c.ux]; for (let [px, py] of pts) {
      for (let k = 0; k < 3; k++) { const q = city.car(...pos(px, py), k < 2 ? wide : thin); if (!q) break; const { c } = q, s = (q.side < 0 ? -1 : 1) * (k ? -1 : 1), d = s * (c.w + wide + .1) - q.side; px -= c.uy * d; py += c.ux * d; }
      for (let n = 0; n < 24; n++) {
        const l = Math.hypot(px - x, py - y); let q = null, C = null; for (let d = .4; d < l && !q; d += .5) { const X = x + (px - x) * d / l, Y = y + (py - y) * d / l; q = city.car(...pos(X, Y), thin); if (q) C = at_(q, q.c, X, Y); } if (!q) break;
        const { c } = q, into = (X, Y) => [(X - C[0]) * c.ux + (Y - C[1]) * c.uy, (Y - C[1]) * c.ux - (X - C[0]) * c.uy], A = into(x, y), B = into(px, py), back = ([a, b]) => [C[0] + a * c.ux - b * c.uy, C[1] + a * c.uy + b * c.ux], hit = (a, b) => { for (let t = 0; t <= 1; t += .04) if (Math.abs(a[0] + (b[0] - a[0]) * t) < c.l + thin * .9 && Math.abs(a[1] + (b[1] - a[1]) * t) < c.w + thin * .9) return true; return false; };
        let best = null, len = 1e9; const straight = Math.hypot(B[0] - A[0], B[1] - A[1]); for (const g of [wide, thin * 1.6]) { const L = c.l + g, H = c.w + g, K = [[L, H], [L, -H], [-L, -H], [-L, H]]; for (let i = 0; i < 4; i++) for (const w of [[K[i]], [K[i], K[(i + 1) % 4]], [K[i], K[(i + 3) % 4]]]) { const all = [A, ...w, B]; let d = g < wide ? 2 : 0; for (let j = 1; j < all.length; j++) d += Math.hypot(all[j][0] - all[j - 1][0], all[j][1] - all[j - 1][1]) + (hit(all[j - 1], all[j]) ? 40 : 0); for (const k of w) { const p = back(k); if (walled(...p)) d += 15; if (city.car(...pos(...p), thin)) d += 12; } if (d < len) { len = d; best = w; } } }
        for (const k of best) o.push(back(k)); [x, y] = o[o.length - 1]; if (len > straight + 38) break;
      }
      o.push([px, py]); x = px; y = py;
    } return o;
  }
  // Where a group on a trip really walks: along the road they've been sent down, swinging out past whatever's parked on it. How far to the side, for each metre of the way
  const lanes = new WeakMap();
  function lane(path, now) {
    let l = lanes.get(path); const S = big(), k = city.tiles.size + ':' + Math.round(S * 3); if (l && (l.k === k || now - l.at < 600)) return l; const g = .85 * S, n = Math.ceil(path.len) + 1, off = new Float32Array(n), runs = [];
    for (let i = 0; i < n; i++) { const [x, y] = along(path, i); if (!city.car(...pos(x, y), g)) continue; const [ax, ay] = along(path, Math.max(0, i - 1.5)), [bx, by] = along(path, Math.min(path.len, i + 1.5)), d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d, clear = s => { for (let t = .3; t < 9; t += .3) if (!city.car(...pos(x + nx * t * s, y + ny * t * s), g)) return walled(x + nx * t * s, y + ny * t * s) ? 20 + t : t; return 40; }, q = { i, l: clear(1), r: clear(-1) }, w = runs[runs.length - 1]; if (w && i - w[w.length - 1].i < 9) w.push(q); else runs.push([q]); }
    for (const w of runs) { const a = Math.max(...w.map(q => q.l)), b = Math.max(...w.map(q => q.r)), s = a <= b ? 1 : -1; for (const q of w) { const t = Math.min(6, (s > 0 ? q.l : q.r) % 20); for (let j = Math.max(0, q.i - 9); j < Math.min(n, q.i + 10); j++) { const u = Math.max(0, 1 - Math.max(0, Math.abs(j - q.i) - 1) / 8), v = t * u * u * (3 - 2 * u); if (v > Math.abs(off[j])) off[j] = v * s; } } }
    lanes.set(path, l = { k, off, was: l?.off, at: now }); return l;
  }
  const beside = (path, d, now) => { const l = lane(path, now), i = Math.max(0, Math.min(l.off.length - 1.001, d)), j = Math.floor(i), f = i - j, at = o => o[j] * (1 - f) + (o[j + 1] ?? o[j]) * f, u = Math.min(1, (now - l.at) / 500), t = l.was && u < 1 ? at(l.was) * (1 - u) + at(l.off) * u : at(l.off), [x, y] = along(path, d); if (!t) return [x, y]; const [ax, ay] = along(path, Math.max(0, d - 1.5)), [bx, by] = along(path, Math.min(path.len, d + 1.5)), m = Math.hypot(bx - ax, by - ay) || 1; return [x - (by - ay) / m * t, y + (bx - ax) / m * t]; };
  const path = (m, to) => { const cuts = H.barred(g), p = Math.hypot(to.x - m.x, to.y - m.y) < 14 ? null : way(m, to, 'quiet', sim.busy, id => cuts.has(id) ? Infinity : 1); m.path = round(m.x, m.y, p ? [...p.pts.slice(1, -1), [to.x, to.y]] : [[to.x, to.y]]); };
  function about(p, i, dt, out) {                                     // wherever they've a mind to be
    let m = men.get(p.id); const b = door(g.base); if (!b) return; const night = sim.dark(g.t), h = sim.hour(g.t), safe = quiet(), up = !sim.asleep(g, p) && !p.shut && !p.sick && p.hp >= 35 && !(p.lie > g.t);
    const w = !g.ask && !g.deed && H.posted(g, p), guard = ['siege', 'through'].includes(g.ask?.kind) && g.ask.c.who.includes(p.id) || !!g.deed && (g.deed.who?.includes(p.id) || !!g.deed.wid && Array.isArray(g.deed.ask.c.who) && g.deed.ask.c.who.includes(p.id)), wid = g.ask?.c?.wid || g.deed?.wid, keep = guard && wid && H.wall(g, wid);
    // Gone to meet them: between the door and the dead, or round behind the ones at the barricade
    const foe = g.deed?.gid && g.deed.who?.includes(p.id) && /^Go (out|round)/.test(g.deed.label) && (g.dead || []).find(q => q.id === g.deed.gid);
    if (foe && (keep || g.deed.ask.kind === 'outside')) { const k = g.deed.who.indexOf(p.id) - (g.deed.who.length - 1) / 2, from = keep ? keep.at : [b.x, b.y], dx = foe.x - from[0], dy = foe.y - from[1], l = Math.hypot(dx, dy) || 1, o = keep ? l + 9 * k_() : Math.min(l * .5, 6 * k_()), s = k * 1.5 * k_(), x = from[0] + dx / l * o - dy / l * s, y = from[1] + dy / l * o + dx / l * s; if (keep && (!m || Math.hypot(m.x - x, m.y - y) > 14)) men.set(p.id, m = { x, y, yaw: 0, path: null, till: 0, off: (p.id * .618) % 1 }); return stand(p, m, x, y, Math.atan2(dy, dx) + (keep ? Math.PI : 0), 2, dt, out); }
    if (keep || w) { const W = keep || w, dx = W.b[0] - W.a[0], dy = W.b[1] - W.a[1], l = Math.hypot(dx, dy) || 1, sd = Math.sign((g.base.x - W.at[0]) * -dy + (g.base.y - W.at[1]) * dx) || 1, n = i.n || 1, room = gap(W), t = room.lo + (room.hi - room.lo) * (i.k + .5) / n, did = g.deed?.label || ''; if (keep && /^(Fall back|Drop it|Everybody into)/.test(did)) return stand(p, m, b.x, b.y, b.in, 0, dt, out, POSE.run);
      return stand(p, m, W.a[0] + dx * t - dy / l * sd * 2.2, W.a[1] + dy * t + dx / l * sd * 2.2, Math.atan2(-dx * sd, dy * sd), !keep ? 2 : /^Keep quiet/.test(did) ? 0 : /^(Hold|Push|Shoot)/.test(did) ? POSE.aim : /^(Burn|Set fire)/.test(did) ? POSE.look : did ? 2 : g.ask?.kind === 'siege' ? POSE.aim : POSE.look, dt, out, keep ? POSE.run : POSE.walk); }      // arms out in front of them: they're leaning on it
    if (up && p.task === 'watch' && !guard) { const z = city.top(g.base.id), on = city.over(...pos(g.base.x, g.base.y)) === g.base.id; if (on) { men.delete(p.id); return out.push(put(p, g.base.x + Math.cos(p.id) * 1.5, g.base.y + Math.sin(p.id) * 1.5, spent / 9000 + p.id, POSE.look, z)); } }
    if (g.deed?.ask.kind === 'clearout' && guard) { const n = g.deed.who.length, s = (g.deed.who.indexOf(p.id) - (n - 1) / 2) * 1.5 * k_(); return stand(p, m, b.x - Math.cos(b.in) * 5 + b.ux * s, b.y - Math.sin(b.in) * 5 + b.uy * s, b.in + 3.14, 2, dt, out); }
    // Out looking for the ones that got shut in, or at the door of the house with one in it
    if (guard && !wid && /^(shutin|found)$/.test(g.deed?.ask.kind)) {
      const d = g.deed, q = (g.dead || []).find(q => q.id === d.gid), n = d.who.length, s = (d.who.indexOf(p.id) - (n - 1) / 2) * 1.6 * k_(), h = d.ask.kind === 'found' && H.world.near.find(b => b.id === d.ask.c.id), at = h && door(h), W = q && /^Open up/.test(d.label) && H.solid(g).sort((a, b) => Math.hypot(a.at[0] - q.x, a.at[1] - q.y) - Math.hypot(b.at[0] - q.x, b.at[1] - q.y))[0], away = n < 2 ? 0 : p.id * 2.4;
      if (at) return stand(p, m, at.x + at.ux * s, at.y + at.uy * s, at.in, 2, dt, out, POSE.run); if (W) return stand(p, m, W.at[0] + (b.x - W.at[0]) * .06 + b.ux * s, W.at[1] + (b.y - W.at[1]) * .06 + b.uy * s, Math.atan2(q.y - W.at[1], q.x - W.at[0]), POSE.look, dt, out, POSE.run);
      if (q) return stand(p, m, q.x + Math.cos(away) * 3 * k_(), q.y + Math.sin(away) * 3 * k_(), away + 3.1416, /^Shoot/.test(d.label) ? POSE.aim : 2, dt, out, POSE.run);
    }
    if (up && p.task === 'sweep' && !g.ask && !g.deed) { const h = g.allout && H.doors(g)[i.k] || H.house(g), d = h && door(h); if (d) return stand(p, m, d.x + d.ux * i.k * 1.6, d.y + d.uy * i.k * 1.6, d.in, 0, dt, out); }
    if (up && p.task === 'road' && !g.ask && !g.deed && !sim.dark(g.t)) { const q = H.road(g)[Math.floor(i.k / 2)] || H.road(g)[0], s = q && singles.get(q); if (q) { const x = s?.x ?? q.x, y = s?.y ?? q.y, a = p.id * 2.4 + i.k * 2.6; return stand(p, m || { ...{ x: b.x, y: b.y, yaw: b.in + 3.14, path: null, till: 0, off: (p.id * .618) % 1 } }, x + Math.cos(a) * 1.3 * k_(), y + Math.sin(a) * 1.3 * k_(), a + 3.1416, 2, dt, out); } }
    if (up && p.task === 'board' && safe) return stand(p, m, b.x + b.ux * i.k * 2, b.y + b.uy * i.k * 2, b.in, 2, dt, out);
    if (up && p.cool && safe) return stand(p, m, b.x + Math.cos(b.in), b.y + Math.sin(b.in), b.in + 3.1416, POSE.sit, dt, out);
    const free = up && !p.strike && !p.wound && !p.worn && !p.cool && !g.table?.who.includes(p.id) && (p.task === 'rest' || !['boil', 'fit', 'board', 'wall', 'sweep', 'road', 'watch', 'apart'].includes(p.task)) && !guard, dusk = h >= 18 && h < 22.5, can = free && safe && (g.zone ? !night || dusk : !night && H.all(g).length > 1 || !night && (p.id * 7 + Math.floor(g.t / 90)) % 3 === 0) && !(g.rain && (p.id + Math.floor(g.t / 60)) % 3);
    if (!m) { if (!can) return; m = { x: b.x + Math.cos(b.in) * 1.5, y: b.y + Math.sin(b.in) * 1.5, yaw: b.in + 3.14, path: null, till: 0, off: (p.id * .618) % 1 }; men.set(p.id, m); }
    if (!can && !m.home) { m.home = true; m.with = null; path(m, H.all(g).map(door).filter(Boolean).sort((a, c) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(c.x - m.x, c.y - m.y))[0] || b); } if (can) m.home = false;
    if (can && fire && lit > 1) { const a = m.off * 6.2832, x = fire.x + Math.cos(a) * 2.6 * k_(), y = fire.y + Math.sin(a) * 2.6 * k_(); if (!m.sat) { m.sat = true; path(m, { x, y }); } if (!m.path?.length) return stand(p, m, x, y, a + 3.1416, 3, dt, out); } else m.sat = false;
    if (m.path?.length) {
      trot(m, 1.35 * Math.sqrt(big()) * (m.home && !safe ? 2.4 : 1) * dt, dt);
      if (!m.path.length) { if (m.home) { men.delete(p.id); return; } m.till = spent + 6000 + (p.id * 7919 + last) % 14000; const q = m.with && men.get(m.with.id); if (q && !q.path?.length) { q.till = m.till = spent + 9000; q.eye = m; m.eye = q; if (last > next) { next = last + 11000; talk = { a: p, b: m.with, x: m.x, y: m.y, t: last }; } } m.with = null; } return out.push({ ...put(p, m.x, m.y, m.yaw, 1), own: true });
    }
    if (m.home) { men.delete(p.id); return; }
    if (spent > m.till) {                                              // off somewhere else, to see somebody as often as not
      m.eye = null; const others = [...men].filter(([id, q]) => id !== p.id && !q.path?.length && !q.eye && !q.home), all = haunts(); const o = others.length && Math.random() < .55 ? others[Math.floor(Math.random() * others.length)] : null; if (o) { const s = 1.1 * k_(), a = Math.atan2(m.y - o[1].y, m.x - o[1].x); m.with = sim.member(g, o[0]); path(m, { x: o[1].x + Math.cos(a) * s, y: o[1].y + Math.sin(a) * s }); }
      else if (all.length) { let r = Math.random() * all.reduce((s, c) => s + c.w, 0), c = 0; while ((r -= all[c].w) > 0 && c < all.length - 1) c++; const j = () => (Math.random() * 2 - 1) * 2.2; let to = null; for (let n = 0; n < 6 && !to; n++) { const x = all[c].x + j(), y = all[c].y + j(); if (!walled(x, y)) to = { x, y }; } path(m, to || { x: all[c].x, y: all[c].y }); m.does = all[c].does ?? [0, POSE.look, POSE.sit][Math.floor(Math.random() * 3)]; } else m.till = spent + 9000;
    }
    if (m.eye) veer(m, Math.atan2(m.eye.y - m.y, m.eye.x - m.x), dt); out.push({ ...put(p, m.x, m.y, m.yaw, m.eye ? 0 : m.does || 0), own: true });
  }
  const k_ = () => Math.max(1, big() * .5);
  // Nobody spins round faster than their feet can follow, or sets off properly until they're facing the way they're going
  const veer = (m, a, dt) => { const t = turn(m.yaw, a, 1 - Math.exp(-dt * 6)) - m.yaw; m.yaw += Math.max(-3 * dt, Math.min(3 * dt, t)); }, ready = (m, a) => Math.max(.25, Math.cos(a - m.yaw));
  // Round as many corners as they get to
  function trot(m, v, dt) { if (m.path.length) v *= ready(m, Math.atan2(m.path[0][1] - m.y, m.path[0][0] - m.x)); while (v > 0 && m.path.length) { const [x, y] = m.path[0], dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d < .4) { m.path.shift(); continue; } const s = Math.min(d, v); m.x += dx / d * s; m.y += dy / d * s; v -= s; veer(m, Math.atan2(dy, dx), dt); } }
  // Somewhere they've got a reason to be. They come out of the front door and go there by the road, unless they were already at it when the game was opened
  function stand(p, m, x, y, yaw, gait, dt, out, go = POSE.walk) {
    if (!m) { const b = spent - born > 400 && door(g.base); men.set(p.id, m = { x: b ? b.x : x, y: b ? b.y : y, yaw: b ? b.in + 3.1416 : yaw, path: null, till: 0, off: (p.id * .618) % 1 }); }
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d > 400) { m.x = x; m.y = y; m.path = null; } const v = 3.4 * Math.sqrt(big()) * (go === POSE.run ? 1.6 : 1) * dt;
    if (d > 14 && d <= 400) { if (!m.path?.length || !m.aim || Math.hypot(m.aim[0] - x, m.aim[1] - y) > 4) { path(m, { x, y }); m.aim = [x, y]; } trot(m, v * Math.max(1, d / 40), dt); return out.push(put(p, m.x, m.y, m.yaw, go)); }
    m.aim = null; if (d > .6 && d <= 14) { const s = Math.min(d, v * ready(m, Math.atan2(dy, dx))); m.x += dx / d * s; m.y += dy / d * s; veer(m, Math.atan2(dy, dx), dt); m.path = null; return out.push(put(p, m.x, m.y, m.yaw, go)); } m.path = null; veer(m, yaw, dt); out.push(put(p, m.x, m.y, m.yaw, gait)); }

  /* The ones and twos. Each one's drawn where it is, and walks when it moves */
  const singles = new Map();
  function single(q, dt, out) {
    let m = singles.get(q); if (!m) { const r = rand(Math.round(q.x * 31 + q.y * 17) >>> 0); singles.set(q, m = { x: q.x, y: q.y, o: r() * 2 - 1, luck: r(), size: .92 + r() * .16, top: of(TOPS, r()), legs: of(LEGS, r()), skin: of(GREY, r()), hair: of(HAIR, r()), yaw: r() * 6.28, slow: .6 + r() * .5, st: null, a: null }); } m.on = true;
    if (!m.a || m.a[0] !== q.x || m.a[1] !== q.y) { m.a = [q.x, q.y]; m.st = street(q.x, q.y); const o = (m.st?.half || 3) * m.o; m.tx = q.x - (m.st?.uy || 0) * o; m.ty = q.y + (m.st?.ux || 0) * o; if (walled(m.tx, m.ty)) { m.tx = q.x; m.ty = q.y; } if (Math.hypot(m.tx - m.x, m.ty - m.y) > 60 || m.fresh === undefined) { [m.x, m.y] = clear(m.tx, m.ty); m.way = null; m.fresh = 1; } }
    const dx = m.tx - m.x, dy = m.ty - m.y, walks = shamble(m, dx, dy, 2.4 * m.slow, dt, [q.x, q.y]); if (!walks) m.yaw += Math.sin(m.luck * 40 + spent / 4000) * .12 * dt;
    out.push({ key: m, own: true, x: m.x, y: m.y, z: 0, yaw: m.yaw, gait: 1, dead: 1, luck: m.luck, size: m.size, top: m.top, legs: m.legs, skin: m.skin, hair: m.hair });
  }

  /* Barricades, made of whatever was lying about. As much of one is standing as they've built */
  function wall(w, o) {
    const r = rand(w.id * 104729), { lo, hi } = gap(w), ax = w.a[0] + (w.b[0] - w.a[0]) * lo, ay = w.a[1] + (w.b[1] - w.a[1]) * lo, dx = (w.b[0] - w.a[0]) * (hi - lo), dy = (w.b[1] - w.a[1]) * (hi - lo), L = Math.hypot(dx, dy) || 1, yaw = Math.atan2(dy, dx), hp = w.made < 1 ? 1 : w.hp / H.TOUGH[w.lvl], made = w.made >= 1 ? 1 : w.made, at = (t, back, z, dy_, hw, hd, hh, c) => o.push([ax + dx * t - Math.sin(yaw) * back, ay + dy * t + Math.cos(yaw) * back, z, yaw + dy_, hw, hd, hh, ...c]);
    const n = Math.max(3, Math.round(L / 1.7)), WOOD = [[150, 118, 82], [128, 98, 66], [168, 136, 98], [112, 92, 70]], TIN = [[118, 124, 124], [96, 104, 108], [132, 110, 88]], BIN = [[52, 74, 56], [60, 64, 70], [92, 66, 48]], DOOR = [[122, 48, 40], [52, 78, 92], [188, 180, 164], [70, 88, 62]], CAR = [[126, 36, 32], [48, 66, 90], [168, 168, 162], [58, 60, 62], [150, 128, 70]];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, up = t <= made, a = r(), b = r(), c = r(), gone = c > hp + .12; if (!up) continue; const tilt = (a - .5) * .35;
      if (w.lvl === 1 && w.car) { if (i === Math.floor(n / 2)) { const col = CAR[w.id % CAR.length]; at(.5, 0, .22, tilt * .3, 2.1, .86, .36, col); at(.5, 0, .9, tilt * .3, 1.15, .76, .28, [34, 40, 44]); at(.5, 0, 1.44, tilt * .3, 1.05, .74, .04, col); } else if (Math.abs(t - .5) * L > 2.6) at(t, 0, 0, tilt, .82, .09, gone ? .45 : .98, of(DOOR, b)); }
      else if (w.lvl === 1) { a < .45 ? at(t, (b - .5) * .7, 0, tilt, .42, .42, .62, of(BIN, b)) : at(t, (b - .5) * .4, 0, tilt, .82, .09, gone ? .45 : .98, of(DOOR, b)); if (!gone && c > .3) at(t, .5 - b, .55 + a * .35, tilt * .3, .95, .06, .11, of(WOOD, c)); if (c > .72) at(t, -.8, 0, b, .5, .4, .32, of(WOOD, a)); }
      else if (w.lvl === 2) { at(t, 0, 0, 0, .1, .1, gone ? .8 : 1.35, of(WOOD, a)); for (let k = 0; k < (gone ? 1 : 3); k++) at(t, .12, .35 + k * .75, (b - .5) * .06, .92, .05, .24, of(WOOD, (a + k * .31) % 1)); at(t, -.7, 0, 0, .05, .05, 1.5, TIN[1]); if (c > .5) at(t, -.7, 1.7, 0, .92, .34, .05, WOOD[3]); }
      else { at(t, 0, 0, 0, .9, .07, gone ? .9 : 1.45, of(TIN, a)); at(t, .2, 1.1, (b - .5) * .05, .92, .06, .16, of(WOOD, c)); if (i % 3 === 1) { const col = of(CAR, b); at(t, 1.7, .22, tilt * .4, 2.1, .86, .36, col); at(t, 1.7, .9, tilt * .4, 1.15, .76, .28, [34, 40, 44]); at(t, 1.7, 1.44, tilt * .4, 1.05, .74, .04, col); } if (c > .6) at(t, -.8, 1.6, 0, .92, .4, .05, WOOD[3]); } }
    if (w.made > 0 && w.made < 1 || w.made <= 0 && H.next(g) === w) { const t = Math.min(.95, made + .1); at(t, -2.4, 0, .5, 1.1, .35, .16, WOOD[2]); at(t, -2.4, .32, .7, 1, .3, .1, WOOD[0]); }      // what they've still to put up
  }
  // Where they fell, up against the outside of a barricade, till somebody's moved them or burned them
  function bodies(o) {
    const s = Math.min(1.5, Math.max(1, big() * .4)); for (const h of g.heaps || []) { const w = H.wall(g, h.wid) || g.walls.find(w => w.id === h.wid), r = rand(h.wid * 389 + 3), m = Math.min(26, h.n), [x, y] = h.at; r(); const dx = w ? w.b[0] - w.a[0] : 6, dy = w ? w.b[1] - w.a[1] : 0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, sd = Math.sign((x - g.base.x) * -uy + (y - g.base.y) * ux) || 1, across = Math.max(3, Math.min(8, Math.round((w ? gap(w).l : 6) / (.75 * s))));
      for (let i = 0; i < m; i++) { const t = ((i % across) + .5 + (r() - .5) * .8) / across - .5, back = 1.1 + Math.floor(i / across) * .55 + r() * .5; o.push([x + ux * t * across * .75 * s - uy * sd * back * s, y + uy * t * across * .75 * s + ux * sd * back * s, Math.max(0, .3 * Math.floor((m - i) / across) * (i < across ? 1 : .4)), Math.atan2(uy, ux) + 1.57 + (r() - .5) * 1.5, .86 * s, .25 * s, .17 * s, ...of(TOPS, r())]); } }
  }
  function camp(o) {                                                  // signs of life behind the barricades
    const b = door(g.base); fire = null; if (!b || !g.zone) return; const s = street(b.sx, b.sy); if (!s) return; const f = { x: b.sx + s.ux * 7, y: b.sy + s.uy * 7 }; if (!H.behind(g, f.x, f.y)) { f.x = b.sx - s.ux * 7; f.y = b.sy - s.uy * 7; } if (!H.behind(g, f.x, f.y)) return; fire = f; const yaw = Math.atan2(s.uy, s.ux), k = k_();
    o.push([f.x, f.y, 0, .4, .34, .34, .46, 62, 48, 40], [f.x, f.y, .86, .4, .3, .3, .05, 150, 62, 30]); if (lit === 1) o.push([f.x, f.y, .86, .4, .26, .26, .16, 255, 90, 24]); if (lit > 1) o.push([f.x, f.y, .86, .4, .3, .3, .95, 255, 130, 40], [f.x + .12, f.y - .1, .86, 1.3, .2, .2, .62, 255, 170, 50], [f.x - .13, f.y + .08, .86, 2.2, .2, .2, .7, 255, 110, 30]); for (const a of [0, 1.57, 3.14, 4.71]) o.push([f.x + Math.cos(yaw + a) * 2.6 * k, f.y + Math.sin(yaw + a) * 2.6 * k, .2, yaw + a, .2, .85, .07, 128, 98, 66]);
    const n = Math.min(9, Math.floor((g.stock.food + g.stock.water + g.stock.materials) / 14)), r = rand(g.seed); for (let i = 0; i < n; i++) o.push([b.x + b.ux * (2.4 + i % 3 * 1.1) - Math.cos(b.in) * .2, b.y + b.uy * (2.4 + i % 3 * 1.1) - Math.sin(b.in) * .2, Math.floor(i / 3) * .7, b.in + (r() - .5) * .3, .42, .42, .34, ...of([[150, 118, 82], [92, 110, 88], [120, 104, 84]], r())]);
    for (const h of H.all(g)) if (h.job === 'water') { const d = door(h); if (d) for (let i = 0; i < 4; i++) o.push([d.x + d.ux * (i * .95 - 1.4), d.y + d.uy * (i * .95 - 1.4), 0, 0, .36, .36, .6, 44, 84, 128]); }
  }
  // 2 is a fire with somebody at it, from when it gets dark till they've gone to bed, and 1 is what's left of it for an hour or two after
  const burning = () => { const h = sim.hour(g.t); return (city.light?.night || 0) < .02 || g.still || g.rain || h > 6 && h < 18 || h > .5 && h <= 6 ? 0 : h < 22.5 && h > 12 && sim.awake(g).length && quiet() ? 2 : h >= 22.5 || h < .5 ? 1 : 0; };
  let scene_ = () => ({ key: '', o: [] });
  function fixed() {                                                  // only when something's been built or knocked down
    const key = [g.base.id, lit, net.edges.length, Math.round(k_() * 4), g.walls.map(w => [w.id, w.car ? 'car' : w.lvl, Math.round(w.made * 24), Math.round(w.hp / 8), Math.round(gap(w).l)]), g.old?.map(w => Math.round(w.made * 24)), H.next(g)?.id, g.zone?.len, H.all(g).map(b => b.job), Math.min(9, Math.floor((g.stock.food + g.stock.water + g.stock.materials) / 14)), scene_().key, (g.wrecks || []).map(w => [w.id, w.open ? 1 : 0, w.left > 0 ? 1 : 0]), (g.heaps || []).map(h => [h.wid, h.n])].join(); if (key === built) return; built = key; const o = []; for (const w of g.walls) wall(w, o); for (const w of g.old || []) wall(w, o); acts.wrecks(o); bodies(o); camp(o); o.push(...scene_().o); city.bits(o);
  }
  function lights() {
    const o = [], night = city.light?.night || 0; if (night < .02) { if (base) city.lamps([]); base = 0; return; } base = 1; const f = () => .88 + Math.sin(last / 90) * .06 + Math.sin(last / 37) * .06, inn = g.light && !g.still && sim.home(g).some(p => !p.shut), up = sim.awake(g).length > 0, busy = up && sim.home(g).some(p => H.posted(g, p)) && H.next(g); city.windows(inn ? 1 : 0, inn && up ? 1 : 0); if (fire && lit > 1) o.push([fire.x, fire.y, 2.2, 26, [2.6 * f(), 1.25 * f(), .4 * f()]]);
    for (const r of g.runs) if (r.phase === 'walk' && !r.camp) { const [x, y] = along(r.path, Math.min(r.d, r.path.len)); o.push([x, y, 2.4, 11, [.55, .55, .5]]); }      // nobody's got a torch. It's only so you can make them out
    if (inn) for (const b of H.all(g)) { const d = door(b); if (d && (b === g.base || up)) o.push([d.x - Math.cos(d.in), d.y - Math.sin(d.in), 3, b === g.base ? 17 : 12, !b.off && !b.work && GLOW[b.job] || [1.7, 1.05, .45]]); } for (const w of g.walls) if (w === busy || g.ask?.c?.wid === w.id || g.deed?.wid === w.id || inn && up && w.made >= 1) o.push([w.at[0], w.at[1], 3, 15, [1.3, .85, .4]]); city.lamps(o);
  }

  const acts = makeActs({ put, street, big, k_, door, city }); scene_ = acts.scene;
  return {
    // `k` is how far through this minute it is, and `rate` how many times quicker than Play the clock's going, which everybody has to keep up with.
    // Paused, they stop where they are. George: "someone walking back from building a barricade and changing to fast forward didn't change how fast he moved"
    draw(game, now, k, running, rate = 1) {
      if (game !== g) { g = game; packs.clear(); singles.clear(); men.clear(); doors.clear(); steps.clear(); gait.clear(); alive = []; built = ''; fire = null; born = spent; } if (!g) { city.time(18.4, 0); city.folk([]); city.bits([]); city.lamps([]); return; }
      if (map_() < 14.75) alive = []; if (running) city.run(Math.min(.25, (now - last) / 1000)); const real = running ? Math.min(.12, (now - last) / 1000) : 0, dt = real * rate; spent += dt * 1000; last = now; city.time(sim.hour(g.t), g.rain ? 1 : 0); if (!net.edges.length || map_() < 14.75) return; acts.begin(g, spent, dt); lit = burning(); fixed(); const out = [], eyes = sight(g); for (const p of packs.values()) p.on = false;
      for (const q of g.dead || []) if (q.told || seen(g, q, eyes) || packs.has(q.id) && seen(g, q, eyes.map(([x, y, r]) => [x, y, r + 45]))) pack(q, spot(q, k), dt, out); for (const w of g.wrecks || []) if (w.kind === 'cars' && w.n && seen(g, { x: w.x, y: w.y, n: w.n }, eyes)) out.push(...acts.stuck(w)); for (const [id, p] of packs) if (!p.on) packs.delete(id);
      for (const m of singles.values()) m.on = false; if (g.loose) { let n = 0; for (const q of g.loose) if (n < 90 && seen(g, { x: q.x, y: q.y, n: singles.has(q) ? 25 : 1 }, eyes)) { n++; single(q, dt, out); } } for (const [q, m] of singles) if (!m.on) singles.delete(q);
      for (const r of g.runs) if (!r.camp && acts.draw(r, k, out)) for (const p of sim.party(g, r)) men.delete(p.id);
      const seen_ = acts.scene(); out.push(...seen_.who);
      for (const r of g.runs) if (r.phase === 'walk' && !r.camp) {
        const w = sim.party(g, r), far = sim.strides(g, r), d = r.d + k * far, s = big(), a = [g.ask, g.deed?.ask].find(a => a?.run === r.id), them = r.lead && g.deed?.run === r.id && (g.dead || []).find(q => q.id === r.lead); for (const p of w) men.delete(p.id);
        if (them) { const [x, y] = along(r.path, Math.min(r.d, r.path.len)); for (const p of w) out.push(put(p, x, y, Math.atan2(them.y - y, them.x - x), 2)); continue; }
        const on = w.map((p, i) => { const e = Math.max(0, Math.min(d - (Math.floor(i / 2) * 1.25 + (i % 2) * .4) * s, r.path.len)), [x, y] = beside(r.path, e, now), t = 1.6 * s, a = beside(r.path, Math.max(0, e - t), now), b = beside(r.path, Math.min(r.path.len, e + t), now), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), o = (i % 2 ? 1 : -1) * (w.length > 1 ? .55 : 0) * s; return { p, x: x - Math.sin(yaw) * o, y: y + Math.cos(yaw) * o, yaw }; });
        if (r.with) { const e = Math.max(0, Math.min(d - 1.3 * s, r.path.len)), [x, y] = beside(r.path, e, now), b = beside(r.path, Math.min(r.path.len, e + 1.6 * s), now); out.push({ ...acts.folk(r.id * 31 + 5, x, y, Math.atan2(b[1] - y, b[0] - x), far > 0 ? POSE.walk : 0), own: true }); }      // somebody they've got with them
        if (a) { acts.halted(r, a, on, out); continue; }
        // on the way: running if there's something after them, hunched over what they're carrying, and down in a doorway if they're waiting for a road to clear
        const chased = (g.dead || []).some(q => q.mode === 'chase' && q.run === r.id), sat = r.sit && (g.dead || []).find(q => q.id === r.sit.id), go = far > 0 ? chased ? POSE.run : r.haul ? POSE.carry : POSE.walk : sat ? POSE.crouch : r.wait > 0 ? POSE.look : 0; for (const { p, x, y, yaw } of on) { out.push({ ...put(p, x, y, sat ? Math.atan2(sat.y - y, sat.x - x) : yaw, go), own: true }); acts.keep(p, x, y, yaw); }
      }
      const at = sim.home(g), posts = {}; for (const p of at) { const c = H.posted(g, p) ? 'wall' : p.task; (posts[c] ||= []).push(p); } const g_ = ['siege', 'through'].includes(g.ask?.kind) ? g.ask.c.who : g.deed?.wid && Array.isArray(g.deed.ask.c.who) ? g.deed.ask.c.who : g.deed?.who || []; for (const p of at) { const c = posts[H.posted(g, p) ? 'wall' : p.task], i = g_.indexOf(p.id); about(p, i >= 0 ? { k: i, n: g_.length } : { k: c.indexOf(p), n: c.length }, dt, out); } for (const id of men.keys()) if (!at.some(p => p.id === id)) men.delete(id);
      alive = out.filter(f => f.id); for (const f of alive) f.stay = STAYS.has(f.gait); apart(alive, steps, .98 * big(), real); skirt(out, dt); city.folk(gait.move(out, big(), real, rate)); lights();
    },
    // Whoever's under a finger, out in the street
    at(x, y) { let best = null, d = 2.2 * k_() + 1.5; for (const f of alive) { const e = Math.hypot(f.x - x, f.y - y); if (e < d) { d = e; best = f.id; } } return best; },
    // Which way to look to see the front of it from along its street, whichever end leaves north nearest the top
    facing(b) { const s = street(b.x, b.y); if (!s) return null; const deg = (x, y) => Math.atan2(x, y) * 180 / Math.PI, near = a => ((a % 360) + 540) % 360 - 180, inn = deg(b.x - s.x, b.y - s.y), [a] = [deg(s.ux, s.uy), deg(-s.ux, -s.uy)].map(a => near(a + Math.sign(near(inn - a)) * 24)).sort((p, q) => Math.abs(p) - Math.abs(q)); return a; },
    where: id => alive.find(f => f.id === id), get people() { return alive; }, get chat() { const t = talk; talk = null; return t; }, get fire() { return fire; }, get out() { return men.size; }
  };
}
