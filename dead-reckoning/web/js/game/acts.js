// What people out in the open are seen doing, and what's there with them. George: "if a group is hunting they shouldn't all just be stood in
// a cluster at one spot in the park. They should be moving around the park and doing Hunter-y stuff". And if the words say there's a van in
// the road, there's a van in the road. Like the rest of the stage it only looks at the game: no rule's in here, and nothing here is saved.
import { along } from '../streets.js';
import { green } from '../greens.js';
import { window_ } from '../place.js';
import { pos } from '../city.js';
import * as H from './hold.js';
import * as sim from './sim.js';
import { rand } from './stock.js';

// How each figure stands or goes (the shader in city.js knows them by number)
export const POSE = { stand: 0, walk: 1, fight: 2, sit: 3, lie: 4, creep: 5, crouch: 6, aim: 7, look: 8, carry: 9, rummage: 10, run: 11, hands: 12 }, STAYS = new Set([2, 3, 4, 6, 7, 8, 10, 12]);
const P = POSE, turn = (a, b, k) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return a + d * k; }, of = (a, r) => a[Math.floor(r * a.length) % a.length];
const TOPS = [[96, 88, 72], [70, 78, 92], [104, 70, 60], [78, 92, 70], [120, 104, 80], [62, 60, 72]], LEGS = [[44, 48, 56], [58, 52, 46], [38, 40, 44]], GREY = [[126, 132, 116], [112, 120, 110], [138, 138, 122], [98, 106, 98]], SKIN = [[208, 168, 140], [150, 108, 84], [98, 70, 56], [226, 186, 160]], HAIR = [[40, 34, 30], [66, 52, 38], [110, 100, 92], [26, 24, 24]];

export function makeActs({ put, street, big, k_, door, city }) {
  const crew = new Map(); let quarry = null, last = 0, dt = 0, g = null;
  const folk = (seed, x, y, yaw, gait = 0) => { const r = rand(seed * 7919 + 17); r(); return { x, y, z: 0, yaw, gait, dead: 0, luck: r(), size: .96 + r() * .08, top: of(TOPS, r()), legs: of(LEGS, r()), skin: of(SKIN, r()), hair: of(HAIR, r()) }; };
  // Somebody going to a spot, and what they do once they're there
  function goes(p, x, y, o, out) {
    let m = crew.get(p.id); if (!m || last - m.at > 1500 || Math.hypot(m.x - x, m.y - y) > 190) crew.set(p.id, m = { x: o.x ?? x, y: o.y ?? y, yaw: o.face ?? 0 }); m.at = last;
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d > (m.on ? .3 : 1.4)) { m.on = true; const v = Math.min(d, (o.v || 4) * Math.max(1, d / 16) * dt); m.x += dx / d * v; m.y += dy / d * v; m.yaw = turn(m.yaw, Math.atan2(dy, dx), Math.min(1, dt * 6)); out.push(put(p, m.x, m.y, m.yaw, d / (o.v || 4) > 7 ? P.walk : o.go ?? P.walk)); return m; }
    m.on = false; if (o.face !== undefined) m.yaw = turn(m.yaw, o.face, o.now && !dt ? 1 : Math.min(1, dt * 5));      // `now`: an event's stopped the clock, and they've already looked round
     out.push(put(p, m.x, m.y, m.yaw, o.pose || 0)); return m;
  }
  const facing = (m, x, y) => Math.atan2(y - m.y, x - m.x), clear = (x, y) => !city.over(...pos(x, y)), beat = d => d ? Math.max(0, Math.min(1, (g.t - d.t) / Math.max(1, d.due - d.t))) : 0;

  /* Hunting: strung out in a line across the park, each keeping an eye on their own bit. Creep a few yards, get down, watch, and on again */
  function hunt(r, k, out) {
    const w = sim.party(g, r), h = r.hunt, was = r.was || r.spot, cx = was[0] + (r.spot[0] - was[0]) * k, cy = was[1] + (r.spot[1] - was[1]) * k, to = h.spots[h.k % h.spots.length], game = [g.ask, g.deed?.ask].find(a => a?.kind === 'game' && a.run === r.id), n = w.length;
    if (game) return stalking(r, w, game, out);
    quarry = null; const way = Math.hypot(to[0] - cx, to[1] - cy) > 3 ? Math.atan2(to[1] - cy, to[0] - cx) : (h.id + h.k) % 6, ux = Math.cos(way), uy = Math.sin(way), gap = 7 + 3.4 * k_();
    w.forEach((p, i) => {
      let m = crew.get(p.id); if (!m?.post || Math.hypot(m.cx - cx, m.cy - cy) > gap * 2.2 || last > m.till) {
        const s = (i - (n - 1) / 2) * gap + Math.sin(p.id * 9 + last / 9000) * gap * .3, f = Math.sin(p.id * 5 + last / 7000) * gap * .6 + (n < 2 ? 0 : (i % 2 ? .5 : -.5) * gap * .5); let q = 1; const at = () => [cx + ux * f * q - uy * s * q, cy + uy * f * q + ux * s * q]; while (q > .1 && (!green(...at()) || !clear(...at()))) q -= .22;
        const first = !m, [x, y] = at(); if (first) crew.set(p.id, m = { x: cx - uy * i * 1.5, y: cy + ux * i * 1.5, yaw: way, at: last }); m.post = [x, y]; m.cx = cx; m.cy = cy; m.till = last + 5200 + (p.id * 2713 + last) % 5200; m.does = [P.crouch, P.look, P.crouch, P.aim][Math.floor((p.id * 3 + last / 5000) % 4)]; m.eye = way + Math.sin(p.id + last / 3000) * .9;
      }
      goes(p, ...m.post, { v: 3.2 + k_() * 1.6, go: P.creep, pose: m.does, face: m.eye }, out);
    });
  }
  // They've seen something. Everybody gets down, and whoever's doing it goes in
  function stalking(r, w, a, out) {
    const key = a.run + ':' + a.c.k + ':' + r.hunt.seen, d = g.deed, c = a.c, by = w.find(p => p.id === (d?.who?.[0] ?? c.p)) || w[0], m0 = crew.get(by.id) || { x: r.spot[0], y: r.spot[1] };
    if (quarry?.key !== key) { const s = rand(r.hunt.seen * 977 + r.id * 31 + 5); s(); let best = null; for (let i = 0; i < 16; i++) { const an = s() * 6.2832, l = 13 + 5 * k_() + s() * 5, x = m0.x + Math.cos(an) * l, y = m0.y + Math.sin(an) * l; if (green(x, y) && clear(x, y)) { best = [x, y]; break; } best ||= [m0.x + 9, m0.y + 9]; } quarry = { key, k: c.k, x: best[0], y: best[1], yaw: s() * 6.28, n: { pigeon: 14, rabbit: 6, goose: 8, muntjac: 1, deer: c.lot ?? (/four|Three/.test(c.text) ? 3 : 1) }[c.k] || 1 }; }
    const { x, y } = quarry, b = beat(d), l = d?.label || '', near = Math.max(2.4, 1.3 * k_());
    w.forEach((p, i) => {
      const m = crew.get(p.id) || { x: r.spot[0], y: r.spot[1] }, f = facing(m, x, y), mine = d && p === by; if (d && /^Drive/.test(l) && p.id !== (d.b || d.who?.[1])) { const an = f + (i - w.length / 2) * .5; return goes(p, x - Math.cos(an) * (16 - 8 * b), y - Math.sin(an) * (16 - 8 * b), { v: 5, go: P.walk, pose: P.hands, face: f }, out); }
      if (!mine) return goes(p, m.x, m.y, { pose: P.crouch, face: f, now: true }, out); if (/^Shoot|bow|catapult/.test(l)) return goes(p, m.x, m.y, { pose: P.aim, face: f, now: true }, out);
      const far = Math.hypot(x - m.x, y - m.y), go = Math.min(1, b * 1.25), to = Math.max(near, far * (1 - go)); goes(p, x - Math.cos(f) * to, y - Math.sin(f) * to, { v: /^Run/.test(l) ? 9 : 4, go: /^Run/.test(l) ? P.run : P.creep, pose: /snare/.test(l) ? P.rummage : P.crouch, face: f }, out);
    });
  }

  /* Clearing a street, one after another */
  function mop(r, out) {
    const w = sim.party(g, r), s = r.stops[r.leg], [x, y] = r.spot || sim.near(r), lot = (g.loose || []).filter(q => Math.hypot(q.x - x, q.y - y) < 14);
    w.forEach((p, i) => { const q = lot[i % Math.max(1, lot.length)], a = p.id * 2.4 + i * 2.1, k = q ? 1.25 * k_() : (1.6 + i * .5) * k_(), tx = (q?.x ?? x) + Math.cos(a) * k, ty = (q?.y ?? y) + Math.sin(a) * k; goes(p, tx, ty, { v: 6, pose: q || r.wait > 0 && r.mop ? P.fight : P.look, face: q ? Math.atan2(q.y - ty, q.x - tx) : a, go: P.walk }, out); });
  }
  // Having a good look round: up and down the road a bit, and stop, and look
  function looking(r, x, y, out) {
    const w = sim.party(g, r), st = street(x, y) || { ux: 1, uy: 0, half: 3 }; w.forEach((p, i) => { let m = crew.get(p.id); if (!m?.post || last > m.till || Math.hypot(m.post[0] - x, m.post[1] - y) > 40) { const f = Math.sin(p.id * 3 + last / 2300) * (6 + 3 * k_()), s = (i - (w.length - 1) / 2) * Math.min(st.half, 2.2 * k_()); if (!m) crew.set(p.id, m = { x, y, yaw: 0, at: last }); m.post = [x + st.ux * f - st.uy * s, y + st.uy * f + st.ux * s]; m.till = last + 3600 + p.id * 700 % 2500; m.eye = Math.sin(p.id + last / 1700) * 3; } goes(p, ...m.post, { v: 4.5, pose: P.look, face: m.eye }, out); });
  }

  /* Something's come up on the way. Whoever it's about does what the words say they're doing. Nobody walks off: they're all stood where they stopped */
  const AT = {
    crowd: () => P.crouch, chased: () => P.look, close: (a, p) => a.c.who?.includes(p.id) || g.deed ? P.fight : P.look, fall: (a, p) => p.id === a.c.who || p.id === a.c.who?.[0] ? P.sit : P.crouch, mugged: () => P.hands, stopped: () => P.stand, dogs: () => P.fight, block: () => P.look, shout: () => P.look, van: () => P.look, lying: () => P.look
  };
  // And once you've said what to do, they're doing it
  const DOES = [[/^(Take them on|Stand|Fight|Get them out|Clear)/, P.fight], [/^Shoot/, P.aim], [/^(Run|Lose)/, P.run], [/^(Slip|Use the back|Go round)/, P.creep], [/^(Wait|Hole up|Rest|Get out of sight)/, P.crouch], [/^Keep going/, P.walk]];
  function halted(r, a, w, out) {                                      // [x, y, yaw] is where each of them stopped
    const pose = AT[a.kind]; w.forEach((q, i) => { const { p, x, y, yaw } = q; let g_ = pose ? pose(a, p) : P.stand, f = yaw; if ((a.kind === 'chased' || a.kind === 'dogs') && !/^(Run|Lose)/.test(g.deed?.label)) f += 3.1416; if (a.kind === 'close') { const o = (g.dead || []).find(o => o.id === a.c.gid); if (o) f = Math.atan2(o.y - y, o.x - x); } if (g.deed && a.kind === 'van' && (g.deed.b || g.deed.a) === p.id && /through/.test(g.deed.label)) g_ = P.rummage; else if (g.deed && !['close', 'van', 'fall'].includes(a.kind)) g_ = DOES.find(([k]) => k.test(g.deed.label))?.[1] ?? (/^Push/.test(g.deed.label) ? a.kind === 'crowd' ? P.run : P.creep : g_); out.push(put(p, x, y, f, g_)); keep(p, x, y, f); });
  }
  const keep = (p, x, y, yaw) => { const m = crew.get(p.id) || {}; crew.set(p.id, Object.assign(m, { x, y, yaw, at: last, post: null })); };

  /* What's there: boxes, in the same shape the barricades are made of. [x, y, up, yaw, half long, half wide, half tall, colour] */
  const WHITE = [196, 198, 196], DARK = [30, 34, 38], RED = [142, 30, 28], TYRE = [22, 22, 24];
  function thing(o, x, y, yaw, k, list) { const c = Math.cos(yaw), s = Math.sin(yaw); for (const [a, b, z, l, w, h, col, t = 0] of list) o.push([x + (a * c - b * s) * k, y + (a * s + b * c) * k, z * k, yaw + t, l * k, w * k, h * k, ...col]); }
  const wheels = (l, w) => [[l, w, 0, .34, .12, .34, TYRE], [l, -w, 0, .34, .12, .34, TYRE], [-l, w, 0, .34, .12, .34, TYRE], [-l, -w, 0, .34, .12, .34, TYRE]];
  const VAN = [...wheels(1.6, .92), [.0, 0, .35, 1.7, .98, .12, DARK], [-.35, .94, .55, 1.65, .04, .95, WHITE], [-.35, -.94, .55, 1.65, .04, .95, WHITE], [-.35, 0, 2.4, 1.65, .98, .04, WHITE], [1.3, 0, .55, .04, .95, .95, WHITE], [1.95, 0, .5, .62, .94, .38, WHITE], [1.65, 0, 1.25, .34, .88, .4, DARK], [-2.35, 1.3, .55, .45, .04, .9, WHITE, .5], [-2.35, -1.3, .55, .45, .04, .9, WHITE, -.5], [-.4, .35, .6, .4, .32, .3, [150, 118, 82]], [-1.1, -.3, .6, .36, .36, .34, [138, 108, 74]], [.4, -.25, .6, .4, .4, .5, [128, 98, 66]]];
  const BUS = [...wheels(3.4, 1.15), [0, 0, .4, 5.2, 1.22, .55, RED], [0, 0, 1.5, 5.1, 1.18, .36, DARK], [0, 0, 2.2, 5.2, 1.22, .32, RED], [0, 0, 2.84, 5.1, 1.18, .36, DARK], [0, 0, 3.55, 5.2, 1.22, .16, RED]], CAR = c => [...wheels(1.3, .82), [0, 0, .3, 2.05, .85, .3, c], [-.15, 0, .9, 1.1, .76, .26, DARK], [-.15, 0, 1.4, 1, .72, .04, c]];
  const STEEL = [150, 156, 160], TINS = [[128, 98, 66], [150, 118, 82], [96, 104, 88]], CART = [[.55, .5, 0, .3, .05, .3, TYRE], [.55, -.5, 0, .3, .05, .3, TYRE], [0, 0, .42, .95, .45, .05, [122, 92, 60]], [1.25, .4, .5, .35, .03, .03, [122, 92, 60]], [1.25, -.4, .5, .35, .03, .03, [122, 92, 60]], [-.35, .1, .5, .3, .3, .22, TINS[0]], [.3, -.1, .5, .3, .28, .16, TINS[1]], [-.1, -.2, .5, .22, .2, .34, TINS[2]]];
  const TROLLEY = [[0, 0, .1, .48, .28, .03, STEEL], [0, 0, .5, .48, .28, .03, STEEL], [0, .28, .5, .48, .02, .24, STEEL], [0, -.28, .5, .48, .02, .24, STEEL], [.48, 0, .5, .02, .28, .24, STEEL], [-.48, 0, .5, .02, .28, .28, STEEL], [0, 0, .55, .38, .22, .13, TINS[1]]], SACK = [[0, 0, 0, .28, .28, .3, DARK], [.6, .2, 0, .26, .26, .26, DARK], [.2, .65, 0, .28, .24, .28, DARK]];
  const brown = [128, 92, 60], BEAST = {
    deer: [[0, 0, .72, .52, .17, .2, brown], [.6, 0, .98, .12, .1, .24, brown], [.78, 0, 1.38, .2, .09, .1, brown], [-.55, 0, .95, .06, .1, .1, [214, 206, 190]], ...[[.38, .1], [.38, -.1], [-.38, .1], [-.38, -.1]].map(([a, b]) => [a, b, 0, .045, .045, .38, [96, 70, 48]])], rabbit: [[0, 0, 0, .17, .1, .1, [124, 106, 84]], [.17, 0, .12, .08, .07, .07, [124, 106, 84]], [.16, .03, .24, .02, .02, .08, [140, 118, 96]], [.16, -.03, .24, .02, .02, .08, [140, 118, 96]]],
    goose: [[0, 0, .16, .3, .15, .14, [132, 120, 104]], [.3, 0, .34, .05, .05, .2, [34, 32, 32]], [.38, 0, .72, .1, .05, .05, [34, 32, 32]]], pigeon: [[0, 0, .03, .13, .07, .07, [112, 118, 130]], [.12, 0, .14, .05, .05, .05, [92, 98, 112]]], dog: [[0, 0, .3, .36, .11, .13, [92, 74, 56]], [.42, 0, .5, .15, .08, .09, [92, 74, 56]], ...[[.26, .08], [.26, -.08], [-.26, .08], [-.26, -.08]].map(([a, b]) => [a, b, 0, .04, .04, .16, [80, 64, 48]])]
  }; BEAST.muntjac = BEAST.deer.map(b => [b[0] * .55, b[1] * .6, b[2] * .5, b[3] * .6, b[4] * .7, b[5] * .55, b[6]]);
  /* What people leave across a road to say it's theirs. Whatever the words say is there (`sign` and `stopped`, others.js) is there to be seen */
  const PAINT = [150, 26, 24], WOOD = [104, 78, 54], CLOTH = [206, 202, 190], round_ = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.2832)), across = (n, wide, f) => Array.from({ length: n }, (_, i) => f(((i + .5) / n - .5) * wide, i));
  const RING = round_(18, a => [Math.cos(a) * 1.7, Math.sin(a) * 1.7, .02, .14, .32, .012, PAINT, a]), DISC = (x, z, r) => round_(12, a => [x, Math.cos(a) * r, z + Math.sin(a) * r, .03, r * .3, r * .3, PAINT]);
  const STRING = [[0, 0, .52, .012, 3.6, .012, CLOTH], ...across(9, 6.8, (y, i) => [0, y, .2, .13, .13, .17, i % 3 ? STEEL : [148, 60, 46]])], CHAIN = [[0, 3.7, 0, .09, .09, .5, DARK], [0, -3.7, 0, .09, .09, .5, DARK], ...across(24, 7.2, y => [0, y, .5 + .42 * (y / 3.6) ** 2, .035, .11, .035, STEEL])];
  const WASHING = [[0, 0, 2.5, .012, 4, .012, CLOTH], ...across(6, 6.6, (y, i) => [0, y, 1.5 + (i % 2) * .3, .02, .34, .5 - (i % 2) * .15, [CLOTH, [92, 110, 132], [150, 92, 84]][i % 3]])], POST = [[0, 0, 0, .06, .06, .9, WOOD], [-.08, 0, 1.15, .03, .42, .32, [186, 170, 140]], ...DISC(-.13, 1.47, .2)];
  const BRANCHES = across(7, 4.4, (y, i) => [(i % 3 - 1) * .25, y - .9, .05 + (i % 2) * .12, .07, .8, .06, WOOD, (i % 2 ? .4 : -.3)]);
  function left_(o, t, on, k) {
    const put = (m, l, turn = 0) => { const [x, y, w] = on(m); thing(o, x, y, w + turn, k, l); };
    if (/string of tins/.test(t)) put(5, STRING); if (/chain across/.test(t)) put(6.5, CHAIN); if (/circle painted on (?!every)/.test(t)) put(6, RING); if (/washing on a line/.test(t)) put(10, WASHING); if (/board to a post/.test(t)) { const [x, y, w] = on(5); thing(o, x - Math.sin(w) * 2 * k, y + Math.cos(w) * 2 * k, w, k, POST); } if (/laid branches/.test(t)) put(5, BRANCHES);
  }
  /* A bus or a pile-up across a road, or a van with something still in it. The game remembers them (`g.wrecks`, trouble.js), so they're drawn from that, and
     they're there every time anybody goes by. `stuck` is whoever can't get out of the cars */
  const COLS = [[126, 36, 32], [48, 66, 90], [168, 168, 162], [58, 60, 62]];
  function wrecks(o) {
    const k = Math.min(1.7, Math.max(1, k_() * .8)); for (const w of g.wrecks || []) { const s = rand(w.id * 977 + 11), c = Math.cos(w.yaw), n = Math.sin(w.yaw); s(); if (w.kind === 'van') { thing(o, w.x, w.y, w.yaw, k, w.left > 0 ? VAN : VAN.slice(0, -3)); continue; }
      if (w.kind === 'bus') thing(o, w.x, w.y, w.yaw + 1.35, k, BUS); const m = w.kind === 'bus' ? 2 : w.open ? 5 : 7; for (let i = 0; i < m; i++) { const t = w.kind === 'bus' ? (i ? 1 : -1) * 6.5 * k : (i - (m - 1) / 2) * 1.75 * k * (w.open && i > 2 ? 1.5 : 1), f = w.kind === 'bus' ? (s() - .5) * 3 * k : (i % 2 ? 2.4 : -2) * k + (s() - .5) * k; thing(o, w.x + c * f - n * t, w.y + n * f + c * t, w.yaw + (i % 2 ? 1.2 : .3) + (s() - .5) * .8, k, CAR(of(COLS, s()))); } }
  }
  const stuck = w => { const s = rand(w.id * 613 + 7); s(); return Array.from({ length: w.n || 0 }, (_, i) => { const t = (s() - .5) * 7, f = (s() - .5) * 2.4; return { ...folk(w.id * 53 + i, w.x + Math.cos(w.yaw) * f - Math.sin(w.yaw) * t, w.y + Math.sin(w.yaw) * f + Math.cos(w.yaw) * t, w.yaw + 3.1416 + (s() - .5)), dead: 1, skin: of(GREY, s()) }; }); };
  let set = { key: '', o: [], who: [] };
  function scene() {                                                  // worked out once, when it comes up, and gone once it's over
    const a = g.ask || g.deed?.ask, r = a?.run && g.runs.find(q => q.id === a.run), hunting = r?.phase === 'hunt', key = !a ? '' : !r ? a.c?.out > 0 ? `home:${a.kind}:${a.c.id}:${a.c.p}:${a.c.out}:${Math.round(k_() * 3)}` : '' : `${r.id}:${a.kind}:${r.met}:${hunting && quarry ? quarry.key : ''}:${Math.round(k_() * 3)}`; if (key === set.key) return set; set = { key, o: [], who: [] }; if (!key) return set; if (!r) return callers(a.c, a.kind), set;
    const o = set.o, k = Math.min(1.7, Math.max(1, k_() * .8)), s = rand(r.id * 101 + r.met * 13 + 3); s(); const [x0, y0] = sim.near(r), on = m => { const d = Math.min(r.d + m * k, r.path.len), [x, y] = along(r.path, d), [p, q] = along(r.path, Math.max(0, d - 4)); return [x, y, Math.atan2(y - q, x - p)]; };
    if (hunting) { if (a.kind === 'game' && quarry) { const z = k_() * .75; for (let i = 0; i < quarry.n; i++) { const e = i ? (1.2 + s() * 2.4) * z * (quarry.k === 'deer' ? 1.4 : 1) : 0, an = s() * 6.28; thing(o, quarry.x + Math.cos(an) * e, quarry.y + Math.sin(an) * e, quarry.yaw + (s() - .5) * 2.4, z * (quarry.k === 'pigeon' || quarry.k === 'rabbit' ? 1.3 : 1), BEAST[quarry.k]); } } if (a.kind === 'litter') for (let i = 0; i < 5; i++) thing(o, x0 + 4 * k + (i ? s() * 2 * k : 0), y0 + 3 * k + (i ? s() * 2 * k : 0), s() * 6.28, k * (i ? .5 : 1), BEAST.dog); return set; }
    if (r.phase !== 'walk') return set; const [x, y, yaw] = on(9), c = a.c;
    if (a.kind === 'dogs') for (let i = 0; i < Math.min(8, c.n || 5); i++) { const [bx, by, bw] = on(-8 - s() * 6), t = (s() - .5) * 7 * k; thing(o, bx - Math.sin(bw) * t, by + Math.cos(bw) * t, bw, k * 1.1, BEAST.dog); }
    if (a.kind === 'shout') { const b = c.at ? { x: c.at[0], y: c.at[1], up: c.at[2] } : (q => q && { x: q[1], y: q[2], up: q[4] })(window_(x0, y0)); if (b) { const l = Math.hypot(b.x - x0, b.y - y0) || 1; let t = 0; while (t < l && clear(x0 + (b.x - x0) * t / l, y0 + (b.y - y0) * t / l)) t += .4; const f = Math.atan2(b.y - y0, b.x - x0), z = Math.max(2.6, (b.up - 1) * 2.9); o.push([x0 + Math.cos(f) * (t - .25), y0 + Math.sin(f) * (t - .25), z - 1.6, f + 1.5708, .8, .05, 1, 226, 222, 210]); } }
    // `lead` is how the one in the middle's standing, if it isn't the same as the rest
    const them = (n, m, wide, gait, back, lead = gait) => { for (let i = 0; i < n; i++) { const [ex, ey, ew] = on(m + (i % 2) * 1.6), t = (i - (n - 1) / 2) * wide * k_(); set.who.push(folk(r.id * 37 + r.met * 11 + i, ex - Math.sin(ew) * t, ey + Math.cos(ew) * t, ew + (back ? 0 : 3.1416), i === n >> 1 ? lead : gait)); } };
    if (a.kind === 'people') them(c.n || (/two people|two of them/i.test(c.text) ? 2 : 3), 11, 1.1, 0); if (a.kind === 'mugged' || a.kind === 'stopped' && c.how === 'rob') { const n = Math.min(6, c.n || 3), f = c.front ?? Math.ceil(n / 2); them(f, 6, 1.2, 0); them(n - f, -7, 1.2, 0, true); }
    if (a.kind === 'stopped' && c.how !== 'rob' && !c.high) { if (c.how === 'gun') them(1, 9, 0, P.aim); else if (/chain across/.test(c.text)) them(Math.min(5, c.n || 2), 9, 1.2, P.sit, false, /gets up/.test(c.text) ? 0 : P.sit); else them(Math.min(5, c.n || 2), 9, 1.2, 0, false, c.how === 'pay' && /crossbow/.test(c.text) ? P.aim : 0); }
    if (a.kind === 'sign' || a.kind === 'stopped') { left_(o, c.text, on, k); if (/three of the dead/.test(c.text)) for (let i = 0; i < 3; i++) { const [ax, ay, aw] = on(6), t = (2.4 + i * .95) * k; set.who.push({ ...folk(r.id * 37 + i, ax - Math.sin(aw) * t, ay + Math.cos(aw) * t, aw, P.lie), dead: 1, skin: of(GREY, s()) }); } } if (a.kind === 'lying') them(1, 9, 0, P.lie); if (a.kind === 'after') them(c.what === 'road' ? c.n || 2 : 1, 4, 1.1, P.sit);
    if (a.kind === 'rivals') { const s_ = r.stops[r.leg], d = s_ && door(s_); if (d) for (const [i, l] of (c.sacks ? [SACK] : [TROLLEY, TROLLEY]).entries()) thing(o, d.x + d.ux * (1.2 + i * 1.3) * k, d.y + d.uy * (1.2 + i * 1.3) * k, d.in + i * .7, k, l); } if (a.kind === 'sign' && /cars/.test(c.text)) { const [sx, sy, sw] = on(7); for (const t of [-1.1, 1.1]) thing(o, sx - Math.sin(sw) * t * 2.1 * k, sy + Math.cos(sw) * t * 2.1 * k, sw + 1.5708, k, CAR(COLS[t > 0 ? 1 : 3])); }
    return set;
  }
  // Whoever's at the door. With the road closed off, they're on the other side of the barricade
  function callers(c, kind) {
    const k = Math.min(1.7, Math.max(1, k_() * .8)), w = c.bar && g.walls.find(q => q.id === c.bar), d = w ? null : door(g.base); if (!w && !d) return; const x = w ? w.at[0] : d.x, y = w ? w.at[1] : d.y, f = w ? Math.atan2(g.base.y - y, g.base.x - x) : d.in, far = c.far ? 7 : 2.6 * k, t = ['swap', 'mercy'].includes(kind) && c.out < 2;
    for (let i = 0; i < Math.min(8, c.out); i++) { const b = far + (i % 2) * 1.5 * k_() + Math.floor(i / 5) * 1.4 * k_(), l = (i % 5 - (Math.min(5, c.out) - 1) / 2) * 1.1 * k_(); set.who.push(folk((c.id || 7) * 41 + i, x - Math.cos(f) * b - Math.sin(f) * l, y - Math.sin(f) * b + Math.cos(f) * l, f)); } if (t) thing(set.o, x - Math.cos(f) * (far + 1.8 * k), y - Math.sin(f) * (far + 1.8 * k), f + 3.1416, k, CART);
  }

  return {
    keep, crew, halted, folk, scene, wrecks, stuck, get quarry() { return quarry; },
    begin(game, now, step) { if (game !== g) { g = game; crew.clear(); quarry = null; set = { key: '', o: [], who: [] }; } last = now; dt = step; for (const [id, m] of crew) if (now - m.at > 4000) crew.delete(id); },
    // Runs that are out in the open but not going anywhere. True if it's been seen to
    draw(r, k, out) {
      if (r.phase === 'hunt') { hunt(r, k, out); return true; } if (r.phase === 'mop') { mop(r, out); return true; } if (r.phase !== 'search') return false; const s = r.stops[r.leg]; if (!s) return false; const [x, y] = sim.near(r);
      if (s.look || ['offering', 'letter', 'follow'].includes(r.visit?.k)) { looking(r, x, y, out); return true; } if (['supper', 'rescue', 'cupboards'].includes(r.visit?.k)) return false;
      if (s.camp || s.fetch) { const st = street(x, y) || { ux: 1, uy: 0 }, d = door(s) || { x, y, in: 0 }, w = sim.party(g, r); w.forEach((p, i) => { const t = (i - (w.length - 1) / 2) * 1.2 * k_(); goes(p, d.x - Math.cos(d.in) * 3 + st.ux * t, d.y - Math.sin(d.in) * 3 + st.uy * t, { v: 5, pose: s.fetch ? P.rummage : P.stand, face: d.in }, out); }); if (s.camp) for (let i = 0; i < 2; i++) { const t = (i - .5) * 2.2 * k_(); out.push(folk(s.camp * 7 + i, d.x + st.ux * t, d.y + st.uy * t, d.in + 3.1416, i ? 0 : P.aim)); } return true; }
      return false;
    }
  };
}
