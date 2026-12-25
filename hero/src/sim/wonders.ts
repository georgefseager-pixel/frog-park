import { armed, breakPane, clear, crash1, cutFloor, linkMen, mindAt, disarm, down, free, fx, has, kill, knockOut, noise, openDoor, pierce, ram, ready, roomAt, say, shotLine, smokeSpot, steel, stun, under, upright, type Guard, type World, steadies } from './sim';
import { shielded } from './lord';
import { mood } from './police';
import type { PowerId } from './powers';
import { aimed, work } from './extras';
import { T } from './tuning';
/** The powers you only learn by showing off. */
export const TAPS: PowerId[] = ['box', 'huff', 'herd', 'pact', 'row', 'wet'], AIMS: PowerId[] = ['hole', 'rang', 'breath', 'sink'];
const DT = 1 / 60;
const fair = (w: World, g: Guard) => upright(g) && !g.risen && g.stair < 0 && g.gone <= 0 && !shielded(w, g) && !(g.cop && mood(w) >= 0);
const nope = (w: World) => fx(w, 'empty', w.hero.x, w.hero.y - 1);
const wallBetween = (w: World, x: number, y: number, X: number) => w.lv.solids.some((s) => s.y1 > y - 1 && s.y0 < y - 0.3 && s.x0 < Math.max(x, X) && s.x1 > Math.min(x, X));
/** Out of the box, one way or another. */
export function unbox(w: World) {
  const h = w.hero; if (!h.box) return; h.box = false; fx(w, 'unbox', h.x, h.y - 0.5, h.f); if (!has(w, 'box.burst')) return;
  for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - h.y) < 1 && Math.abs(g.x - h.x) < 2 && !wallBetween(w, h.x, h.y, g.x)) { fx(w, 'punch', g.x, g.y - 1, 1, g.id); stun(g, 4); g.vx = (Math.sign(g.x - h.x) || 1) * 3; }
}
/** To anybody looking, it's a box: as long as it isn't going anywhere, and he didn't watch you get in. */
export const justABox = (w: World, g?: Guard) => w.hero.box && Math.abs(w.hero.vx) < 0.12 && !(g && g.seen && (g.st === 'fight' || g.st === 'threat'));
const WHAT = ['Just a box.', 'Who left that there?', 'It\u2019s a box.', 'Empty, probably.'];
export function stepBox(w: World) {
  const h = w.hero; if (!h.box) return; if (h.st !== 'ground' || h.roll > 0 || h.rush > 0 || h.haste > 0 || h.tiny > 0 || h.giant > 0 || h.suit > 0 || h.gun) return unbox(w);
  if (!justABox(w)) return; const g = w.guards.find((o) => upright(o) && o.st === 'curious' && Math.abs(o.x - h.x) < 2.6 && Math.abs(o.y - h.y) < 0.6 && (h.x - o.x) * o.f > 0 && w.tick - o.told > 300); if (g) { g.told = w.tick; g.f = Math.sign(h.x - g.x) || g.f; g.aware = 0; say(w, g, WHAT[(g.id + Math.floor(w.tick / 300)) % 4]); }
}
export function wonder(w: World, k: PowerId) {
  const h = w.hero; if (!ready(h, k) || ['pin', 'choke', 'stairs', 'mantle', 'zip', 'dead', 'strike'].includes(h.st)) return nope(w);
  if (k === 'box') { if (h.st !== 'ground' || !under(w, h.x, h.y) || !free(w, h.x, h.y - 0.01, 1)) return nope(w); h.box = true; h.wait.box = 0.5; h.vx = 0; h.gun = false; h.guise = h.hid = 0; h.tool = null; fx(w, k, h.x, h.y - 0.5, h.f); return; }
  if (k === 'pact') {
    const free1 = has(w, 'pact.free') && !w.stats.spotted, l = w.guards.filter((g) => fair(w, g) && (has(w, 'pact.all') || Math.abs(g.y - h.y) < 1.6)); if (!l.length || (h.wounds && !free1)) return nope(w); h.wait.pact = 1; fx(w, k, h.x, h.y - 1, has(w, 'pact.all') ? 26 : 14); if (!free1) { h.wounds = 1; fx(w, 'blood', h.x, h.y - 1, h.f); }
    for (const g of l) { fx(w, 'taken', g.x, g.y - 1, 0, g.id); knockOut(w, g, true); } return;
  }
  if (k === 'wet') { if (!under(w, h.x, h.y) || w.wet.some((q) => Math.abs(q.y - h.y) < 0.3 && Math.abs(q.x - h.x) < 1.2)) return nope(w); h.wait.wet = 0.6; w.wet = [...w.wet, { x: h.x, y: h.y, n: has(w, 'wet.mop') ? 99 : 3 }]; fx(w, k, h.x, h.y - 0.3); return; }
  if (k === 'row') {
    const l = debaters(w); if (h.focus < 1 || !l.length) return nope(w); h.focus--; h.wait.row = 1; fx(w, k, h.x, h.y - 1.2);
    for (const [a, b] of l) for (const [g, o] of [[a, b], [b, a]]) { stun(g, T.rowTime + 0.2); g.row = T.rowTime; g.rival = o.id; g.f = Math.sign(o.x - g.x) || (g.id > o.id ? 1 : -1); }
    say(w, l[0][0], 'He\u2019s a hero!'); say(w, l[0][1], 'He\u2019s a menace!'); return;
  }
  if (k === 'huff') {
    if (!under(w, h.x, h.y)) return nope(w); h.wait.huff = 1; noise(w, h.x, h.y, 14, 'whoosh'); const ways = has(w, 'huff.both') ? [h.f, -h.f] : [h.f], thru = has(w, 'huff.wall');
    for (const f of ways) {
      const X = h.x + f * T.huffReach; fx(w, k, h.x + f * 0.4, h.y - 1.2, f);
      w.lv.doors.forEach((d, i) => { if (!w.doors[i].open && Math.abs(d.y - h.y) < 1 && (d.x - h.x) * f > 0 && Math.abs(d.x - h.x) < T.huffReach && (thru || !wallBetween(w, h.x, h.y, d.x - f * 0.3))) { w.doors[i].open = true; w.doors[i].dir = f; w.doors[i].auto = 0; fx(w, 'burst', d.x, d.y - 1.1, f); } });
      w.lv.panes.forEach((p, i) => { const x = (p.x0 + p.x1) / 2, y = (p.y0 + p.y1) / 2; if (w.panes[i].st !== 2 && Math.abs(y - h.y + 1.2) < 1.3 && (x - h.x) * f > 0 && Math.abs(x - h.x) < T.huffReach + 4 && (thru || !wallBetween(w, h.x, h.y, x - f * 0.4))) breakPane(w, i, x, y, f * 10, 0); });
      for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - h.y) < 1.6 && (g.x - h.x) * f > 0 && (g.x - X) * f < 0 && (thru || !wallBetween(w, h.x, h.y, g.x))) ram(w, g, f * 19, -4.5);
    } return;
  }
  if (!under(w, h.x, h.y) || w.herd.length) return nope(w); h.wait.herd = 1; fx(w, k, h.x, h.y - 0.5, h.f); noise(w, h.x, h.y, 26, 'steps');
  for (const y of has(w, 'herd.up') ? [h.y, h.y - 3.4, h.y + 3.4] : [h.y]) { let x = h.x - h.f * 0.5; for (let i = 0; i < 40 && !wallBetween(w, x, y, x - h.f * 0.3) && under(w, x - h.f * 0.25, y); i++) x -= h.f * 0.25; if (under(w, x, y)) w.herd = [...w.herd, { x, y, f: h.f, t: 0, back: has(w, 'herd.back') }]; }
}
/** Where a breath takes you: along the floor until something solid or a drop. */
export function breathTo(w: World, dx: number): { x: number; ids: number[]; doors: number[] } {
  const h = w.hero, f = Math.sign(dx) || h.f, L = T.breathReach * (has(w, 'breath.far') ? 2 : 1); let x = h.x;
  for (let d = 0.1; d <= L; d += 0.1) { const X = h.x + f * d; if (!under(w, X, h.y) || wallBetween(w, x, h.y, X + f * 0.25)) break; if (free(w, X, h.y - 0.01, 1.7)) x = X; else if (!w.lv.doors.some((q, i) => !w.doors[i].open && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - X) < 0.9)) break; }
  return { x, ids: w.guards.filter((g) => fair(w, g) && Math.abs(g.y - h.y) < 0.8 && (g.x - h.x) * f > -0.2 && (g.x - x) * f < 0.3).map((g) => g.id), doors: w.lv.doors.flatMap((d, i) => (!w.doors[i].open && Math.abs(d.y - h.y) < 0.6 && (d.x - h.x) * f > 0 && (d.x - x) * f < 0.3 ? [i] : [])) };
}
/** Who it hits on the way round, and in what order. */
export function rangMen(w: World, dx: number, dy: number) {
  const s = shotLine(w, dx, dy), ids: number[] = [], N = has(w, 'rang.far') ? 8 : 4; let at = s.guard >= 0 && fair(w, w.guards[s.guard]) ? w.guards[s.guard] : null;
  while (at) { ids.push(at.id); if (ids.length >= N) break; const a: Guard = at; at = w.guards.filter((g) => fair(w, g) && !ids.includes(g.id) && Math.hypot(g.x - a.x, g.y - a.y) < 9 && clear(w, a.x, a.y - 1.2, g.x, g.y - 1.2)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0] ?? null; } return { s, ids };
}
/** Who'd argue with whom: neighbours on the same floor, two by two. */
export function debaters(w: World): [Guard, Guard][] {
  const h = w.hero, R = T.rowReach * (has(w, 'row.far') ? 2 : 1), l = w.guards.filter((g) => fair(w, g) && !['yield', 'threat'].includes(g.st) && g.mind <= 0 && g.frog <= 0 && g.ice <= 0 && Math.hypot(g.x - h.x, (g.y - h.y) * 1.5) < R).sort((a, b) => a.y - b.y || a.x - b.x), out: [Guard, Guard][] = [];
  for (let i = 0; i + 1 < l.length; i++) if (Math.abs(l[i].y - l[i + 1].y) < 0.5 && l[i + 1].x - l[i].x < 9 && !wallBetween(w, l[i].x, l[i].y, l[i + 1].x)) out.push([l[i], l[++i]]); return out;
}
/** Another floor he's too heavy for. */
export function sinks(w: World, g: Guard): boolean {
  const p = w.lv.solids.find((q) => q.k === 'wall' && Math.abs(q.y0 - g.y - 0.3) < 0.12 && q.x0 < g.x + 0.35 && q.x1 > g.x - 0.35); if (p) { const x = g.x < (p.x0 + p.x1) / 2 ? p.x0 - 0.45 : p.x1 + 0.45; if (free(w, x, g.y - 0.01, 0.4)) g.x = x; } // down one side of a wall, not onto the top of it
  g.heavy--; let x0 = g.x - 0.8, x1 = g.x + 0.8; const l = w.lv.solids.filter((q) => q.k === 'slab' && Math.abs(q.y0 - g.y) < 0.12 && g.x > q.x0 && g.x < q.x1);
  for (const q of steel(w.lv)) if (Math.abs(q.y0 - g.y) < 0.12 && q.x0 < x1 && q.x1 > x0) { if (g.x < q.x0) x1 = Math.min(x1, q.x0); else if (g.x > q.x1) x0 = Math.max(x0, q.x1); else x1 = x0; } // up to the steel, and no further
  if (g.x - x0 < 0.3 || x1 - g.x < 0.3 || !l.length || !l.every((s) => cutFloor(w, s, x0, x1))) { g.heavy = 0; return false; }
  fx(w, 'smash', g.x, g.y + 0.15, 1); noise(w, g.x, g.y, 14, 'smash'); g.vx = 0; g.vy = 4; g.flung = 1.5; return true;
}
export const sinkMen = (w: World, id: number) => (has(w, 'sink.two') ? linkMen(w, id).slice(0, 1) : []);
export const holeSize = (w: World) => T.holeReach * (has(w, 'hole.wide') ? 1.7 : 1);
export function wonderCast(w: World, k: PowerId, dx: number, dy: number) {
  const h = w.hero; if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx);
  if (k === 'hole') { if (w.hole) return nope(w); const p = smokeSpot(w, dx, dy); h.wait.hole = 1; h.tool = null; w.hole = { x: p.x, y: p.y, t: 0 }; fx(w, k, p.x, p.y, holeSize(w)); noise(w, p.x, p.y, 10, 'whoosh'); return; }
  if (k === 'sink') {
    const i = mindAt(w, dx, dy); if (i < 0) return nope(w); h.wait.sink = 1; h.tool = null;
    for (const n of [i, ...sinkMen(w, i)]) { const g = w.guards[n]; fx(w, k, g.x, g.y - 1, 0, g.id); knockOut(w, g, false); if (!down(g)) continue; g.heavy = has(w, 'sink.deep') ? 9 : 1; g.vx = 0; if (!sinks(w, g)) { fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 9, 'thud'); } } return;
  }
  if (k === 'rang') {
    const { s, ids } = rangMen(w, dx, dy); if (!h.ammo.rang) return; work(w, k, aimed(w, k, dx, dy)); h.ammo.rang--; h.wait.rang = 0.9; if (!h.ammo.rang) h.tool = null; fx(w, 'blade', s.x, s.y); noise(w, h.x, h.y, 2, 'click'); let x = s.x, y = s.y; if (!ids.length) w.ev.push({ k: 'beam', what: 'rang', x, y, x2: s.x2, y2: s.y2 }); const m = Math.hypot(dx, dy) || 1; pierce(w, s, dx / m, dy / m);
    for (const i of ids) { const g = w.guards[i]; w.ev.push({ k: 'beam', what: 'rang', x, y, x2: g.x, y2: g.y - 1.3 }); x = g.x; y = g.y - 1.3; fx(w, 'punch', x, y, 1, g.id); if (has(w, 'rang.hard') || ['calm', 'curious', 'search'].includes(g.st)) knockOut(w, g, true); else if (g.st !== 'yield') stun(g, 3); }
    w.ev.push({ k: 'beam', what: 'rang', x: ids.length ? x : s.x2, y: ids.length ? y : s.y2, x2: h.x, y2: h.y - 1.2 }); return;
  }
  if (h.st !== 'ground' || h.focus < 1 || w.cut) return nope(w); const b = breathTo(w, dx); if (Math.abs(b.x - h.x) < 1) return nope(w); h.focus--; h.tool = null; fx(w, k, h.x, h.y - 0.9, h.f); for (const i of b.doors) openDoor(w, i, h.f, 3);
  w.ev.push({ k: 'beam', what: 'breath', x: h.x, y: h.y - 0.95, x2: b.x, y2: h.y - 0.95 }); h.x = h.px = b.x; h.vx = 0; h.inv = Math.max(h.inv, 0.7); for (const i of b.ids) { stun(w.guards[i], 3); w.guards[i].vx = 0; } w.cut = { t: 0.85, ids: b.ids };
}
/** Someone's finger is on the trigger and you're what's in front of it. */
function hackles(w: World) {
  const h = w.hero; if (h.dread > 0) { h.dread -= DT; return; } if (!h.kit.includes('sense') || !h.ammo.sense || h.field > 0 || h.phase > 0 || h.par > 0 || h.haste > 0 || h.st === 'dead' || w.over) return;
  const g = w.guards.find((o) => o.st === 'fight' && armed(o) && o.seen && o.mind <= 0 && o.kind !== 'taker' && o.kind !== 'look' && o.aimT >= T.aimRaise + steadies(o) - 0.32); if (!g) return; h.ammo.sense--; h.dread = T.dreadTime * (has(w, 'sense.long') ? 2 : 1); fx(w, 'dread', h.x, h.y - 1.7, Math.sign(g.x - h.x));
}
/** A tick of everything that takes a moment. */
export function stepWonders(w: World) {
  hackles(w); if (!w.went && roomAt(w.lv, w.hero.x, w.hero.y - 0.8) >= 0) w.went = true;
  if (w.cut && (w.cut.t -= DT) <= 0) { const l = w.cut.ids; w.cut = null; for (const i of l) { const g = w.guards[i]; if (!upright(g)) continue; knockOut(w, g, true); if (g.st === 'ko' && has(w, 'breath.tie')) { g.tied = true; fx(w, 'tied', g.x, g.y - 1, 0, g.id); } } if (l.length) fx(w, 'thump', w.hero.x, w.hero.y); }
  for (const q of w.wet) if (q.n > 0) for (const g of w.guards) if (q.n > 0 && fair(w, g) && g.st !== 'stun' && !g.boss && Math.abs(g.x - g.px) > 0.008 && Math.abs(g.y - q.y) < 0.3 && Math.abs(g.x - q.x) < 0.75) {
    const wax = has(w, 'wet.wax'), f = Math.sign(g.x - g.px); q.n--; fx(w, 'skid', g.x, g.y - 0.2, f, g.id); ram(w, g, f * (wax ? 15 : 9), -1.2); noise(w, g.x, g.y, 5, 'scuffle');
  }
  for (const g of w.guards) if (g.row > 0) {
    const o = w.guards[g.rival]; if (g.st !== 'stun' || !o || o.st !== 'stun') { g.row = 0; continue; } const was = g.row; g.row -= DT; const d = o.x - g.x; g.f = Math.sign(d) || g.f; if (Math.abs(d) > 0.85 && free(w, g.x + g.f * 1.7 * DT, g.y - 0.01, 1.7) && under(w, g.x + g.f * 0.3, g.y)) g.x += g.f * 1.7 * DT;
    if (Math.abs(d) < 1.1 && Math.floor(was * 2.2 + (g.id > o.id ? 0.5 : 0)) !== Math.floor(g.row * 2.2 + (g.id > o.id ? 0.5 : 0))) fx(w, 'slap', o.x, o.y - 1.5, g.f, o.id);
    if (g.row <= 0 && g.id > o.id) { o.row = 0; fx(w, 'punch', o.x, o.y - 1.5, 1, o.id); knockOut(w, o, false); if (has(w, 'row.both')) knockOut(w, g, false); else stun(g, 2); }
  }
  const q = w.hole; if (q) {
    q.t += DT; const R = holeSize(w), thru = has(w, 'hole.wide'), l = w.guards.filter((g) => fair(w, g) && Math.hypot(g.x - q.x, g.y - 0.9 - q.y) < R && (g.sucked || thru || clear(w, q.x, q.y, g.x, g.y - 0.9)));
    if (q.t < 0.1) w.lv.panes.forEach((p, i) => { const x = (p.x0 + p.x1) / 2, y = (p.y0 + p.y1) / 2; if (w.panes[i].st !== 2 && Math.hypot(x - q.x, y - q.y) < R * 0.8 && clear(w, q.x, q.y, x + Math.sign(q.x - x) * 0.3, y)) breakPane(w, i, x, y, Math.sign(q.x - x) * 6, 0); });
    for (const g of l) { if (armed(g)) disarm(w, g); g.sucked = true; stun(g, 1.5); g.vx = g.vy = 0; const dx = q.x - g.x, dy = q.y + 0.9 - g.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, (2 + q.t * 11) * DT), a = q.t * 9 + g.id * 2.1, x = g.x + (dx / d) * v + (d < 1.2 ? Math.cos(a) * 0.04 : 0), y = g.y + (dy / d) * v + (d < 1.2 ? Math.sin(a) * 0.04 : 0); if (thru || free(w, x, g.y, 0.8)) g.x = x; if (thru || free(w, g.x, y, 0.8)) g.y = y; g.top = g.y; }
    if (q.t >= T.holeTime) { w.hole = null; fx(w, 'holed', q.x, q.y); noise(w, q.x, q.y, 14, 'thud'); l.forEach((g, i) => { g.sucked = false; if (thru && !free(w, g.x, g.y, 0.8)) { g.x = q.x; g.y = q.y + 0.4; } if (has(w, 'hole.gone')) { kill(w, g, 'kill'); if (down(g)) { g.x = g.px = -900; g.y = g.py = 900; g.found = true; } } else ram(w, g, (i % 2 ? -1 : 1) * (2 + (i % 3) * 1.6), -3); }); for (const g of w.guards) g.sucked = false; }
  }
  for (const b of w.herd) {
    b.t += DT; const x = b.x + b.f * T.herdSpeed * DT, i = w.lv.doors.findIndex((d, n) => !w.doors[n].open && Math.abs(d.y - b.y) < 0.6 && Math.abs(d.x - x) < 0.8); if (i >= 0) { const d = w.lv.doors[i]; w.doors[i].open = true; w.doors[i].dir = b.f; w.doors[i].auto = 0; fx(w, 'burst', d.x, d.y - 1.1, b.f); } crash1(w, x, b.y, b.f);
    if (wallBetween(w, b.x, b.y, x + b.f * 0.6) || !under(w, x, b.y) || Math.abs(x - w.hero.x) > 45) { if (b.back && b.t > 0.2) { b.back = false; b.f = -b.f; b.t = 0; } else b.t = 99; continue; } b.x = x;
    for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - b.y) < 0.8 && Math.abs(g.x - x) < 1.1) ram(w, g, b.f * 7, -5);
  } if (w.herd.some((b) => b.t >= 99)) w.herd = w.herd.filter((b) => b.t < 99);
}
/** What a milestone might want to know: who went down, how fast, and what it had cost you. */
export function scores(w: World) {
  const s = w.stats; for (const g of w.guards) { if (g.outed === 1 && !g.cop && down(g) && roomAt(w.lv, g.x, g.y - 0.5) < 0) { g.outed = 2; s.outed++; } if (!g.tallied && !g.cop && down(g)) { g.tallied = true; w.downs = [...w.downs.filter((t) => w.tick - t <= 180), w.tick]; s.flurry = Math.max(s.flurry, w.downs.length); if (w.hero.wounds) s.hurtful++; } }
}
