import { ally, unfold, lead, armed, breakPane, clear, cloneWorld, cutFloor, reach, step, linkMen, mindAt, disarm, down, fair, free, fx, gripped, has, kill, knockOut, more, offFlight, soon, noise, openDoor, pierce, ram, ready, roomAt, say, shotLine, smokeSpot, halt, steel, stun, under, upright, type Guard, type World, steadies, toAir, lightAt, persuade } from './sim';
import { type PowerId } from './powers';
import { KIT, kitCast, kitTap, stepKit } from './kit';
import { perform, point, stepFamous } from './famous';
import { stepChats } from './chat';
import { puff } from './feats';
import { aimed, work } from './extras';
import { goat, loose } from './goat';
import { segBox } from './geom';
import { deep, opened, pair, sharknado } from './pairs';
import { balloon, harpoon, lumber, shunt, stepSpoils } from './spoils';
import { whistle } from './lags';
import { tempo } from './ease';
import { T } from './tuning';
/** The powers you only learn by showing off. */
export const TAPS: PowerId[] = ['box', 'huff', 'herd', 'wet', 'tea', 'goo', 'peek', 'behind', 'keys', 'plank', 'mate'], AIMS: PowerId[] = ['hole', 'rang', 'sink', 'haunt', 'shark', 'crane', 'rifle', 'portal', 'hard', 'bounce', 'inch', 'flurry', 'spear', 'laugh', 'shunt'];
const DT = 1 / 60;
const nope = (w: World) => fx(w, 'empty', w.hero.x, w.hero.y - 1);
const wallBetween = (w: World, x: number, y: number, X: number) => w.lv.solids.some((s) => s.y1 > y - 1 && s.y0 < y - 0.3 && s.x0 < Math.max(x, X) && s.x1 > Math.min(x, X));
/** Out of the box, one way or another. */
export function unbox(w: World) {
  const h = w.hero; if (!h.box) return; h.box = false; fx(w, 'unbox', h.x, h.y - 0.5, h.f); opened(w); if (!has(w, 'box.burst')) return;
  for (const g of w.guards) if (fair(w, g) && Math.abs(g.y - h.y) < 1 && Math.abs(g.x - h.x) < 2 && !wallBetween(w, h.x, h.y, g.x)) { fx(w, 'punch', g.x, g.y - 1, 1, g.id); stun(g, 4); g.vx = (Math.sign(g.x - h.x) || 1) * 3; }
}
/** To anybody looking, it's a box: as long as it isn't going anywhere, and he didn't watch you get in. */
export const justABox = (w: World, g?: Guard) => w.hero.box && (Math.abs(w.hero.vx) < 0.12 || has(w, 'x.derby')) && !(g && g.seen && (g.st === 'fight' || g.st === 'threat'));
const WHAT = ['Just a box.', 'Who left that there?', 'It\u2019s a box.', 'Empty, probably.'];
export function stepBox(w: World) {
  const h = w.hero; if (!h.box) return; if (h.st !== 'ground' || h.roll > 0 || h.rush > 0 || h.haste > 0 || h.tiny > 0 || h.giant > 0 || h.sham > 0 || h.pan > 0 || h.guise > 0 || h.seat >= 0 || h.mount >= 0 || h.gun) return unbox(w);
  if (!justABox(w)) return; const g = w.guards.find((o) => upright(o) && o.st === 'curious' && Math.abs(o.x - h.x) < 2.6 && Math.abs(o.y - h.y) < 0.6 && (h.x - o.x) * o.f > 0 && w.tick - o.told > 300); if (g) { g.told = w.tick; g.f = Math.sign(h.x - g.x) || g.f; g.aware = 0; say(w, g, WHAT[(g.id + Math.floor(w.tick / 300)) % 4]); }
}
export function wonder(w: World, k: PowerId) {
  const h = w.hero; if (!ready(h, k) || ['pin', 'choke', 'stairs', 'mantle', 'zip', 'dead', 'strike'].includes(h.st)) return nope(w); if (['tea', 'goo', 'peek'].includes(k)) return perform(w, k); if (k === 'behind' || k === 'keys') return kitTap(w, k); if (k === 'plank') return lumber(w); if (k === 'mate') { if (!whistle(w)) return nope(w); h.wait.mate = 1; h.tool = null; fx(w, k, h.x, h.y - 1.5, h.f); noise(w, h.x, h.y - 1, 6, 'whistle'); return; }
  if (k === 'box') { if (h.st !== 'ground' || h.giant > 0 || h.tiny > 0 || h.haste > 0 || !under(w, h.x, h.y) || !free(w, h.x, h.y - 0.01, 1)) return nope(w); halt(h); h.pan = 0; h.box = true; h.wait.box = 0.5; h.vx = 0; h.gun = false; h.guise = h.hid = 0; h.tool = null; fx(w, k, h.x, h.y - 0.5, h.f); return; }
  if (k === 'wet') { if (!under(w, h.x, h.y) || w.wet.some((q) => Math.abs(q.y - h.y) < 0.3 && Math.abs(q.x - h.x) < 1.2)) return nope(w); h.wait.wet = 0.6; w.wet = [...w.wet, { x: h.x, y: h.y, n: has(w, 'wet.mop') ? 99 : 3 }]; fx(w, k, h.x, h.y - 0.3); return; }
  if (k === 'huff') { const up = !under(w, h.x, h.y); if (w.k.gale || (up && !(has(w, 'x.thrust') && (h.st === 'air' || h.st === 'fly'))) || (!up && h.st !== 'ground')) return nope(w); h.wait.huff = 1; if (!up) h.vx = 0; puff(w, up); if (has(w, 'x.nado')) for (const f of w.k.gale!.ways) sharknado(w, f); if (up) { const both = has(w, 'huff.both'); toAir(h); h.vx = both ? h.vx * 0.5 : -h.f * 11; h.vy = both ? -9.5 : -5; h.leapt = true; pair(w, 'x.thrust', h.x, h.y - 0.9); } return; }
  if (!under(w, h.x, h.y) || loose(w)) return nope(w); h.wait.herd = 1; fx(w, k, h.x + h.f, h.y - 0.6, h.f);
  for (const f of has(w, 'herd.up') ? [h.f, -h.f] : [h.f]) { const x = [0.9, 0.4, 0].map((d) => h.x + f * d).find((q) => free(w, q, h.y - 0.02, 0.95) && under(w, q, h.y)) ?? h.x; w.goats = [...w.goats, { ...goat(w.tick * 2 + (f > 0 ? 1 : 0), x, h.y - 0.05, f), rider: has(w, 'x.jockey') }]; }
}
/** Who it hits on the way round, and in what order. */
export function rangMen(w: World, dx: number, dy: number) {
  const s = shotLine(w, dx, dy), ids: number[] = [], N = has(w, 'rang.far') ? 8 : 4; let at = s.guard >= 0 && fair(w, w.guards[s.guard]) ? w.guards[s.guard] : null;
  while (at) { ids.push(at.id); if (ids.length >= N) break; const a: Guard = at; at = w.guards.filter((g) => fair(w, g) && !ids.includes(g.id) && Math.hypot(g.x - a.x, g.y - a.y) < 9 && clear(w, a.x, a.y - 1.2, g.x, g.y - 1.2)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0] ?? null; } return { s, ids };
}
/** Would he? He's not in the mood with his hands up. */
const argues = (w: World, g: Guard) => fair(w, g) && g.stair < 0 && !['yield', 'threat', 'stun'].includes(g.st) && !gripped(g) && g.row <= 0 && !g.tail && !g.boss && !g.cop;
const level = (w: World, a: Guard, b: { x: number; y: number }) => Math.abs(a.y - b.y) < 0.5 && Math.abs(a.x - b.x) < T.rowGap && !wallBetween(w, a.x, a.y, b.x);
/** Whoever he'd have it out with: the nearest of his friends on this floor. */
export const opponent = (w: World, a: Guard) => w.guards.filter((g) => g !== a && argues(w, g) && level(w, a, g)).sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0] ?? null;
/** Everyone else in earshot comes over to watch. */
export const audience = (w: World, a: Guard, b: Guard) => { const at = { x: (a.x + b.x) / 2, y: a.y }; return w.guards.filter((g) => g !== a && g !== b && fair(w, g) && g.stair < 0 && g.mind <= 0 && !g.cop && !g.tail && !g.boss && ['calm', 'curious', 'search'].includes(g.st) && g.kind !== 'snipe' && g.kind !== 'taker' && g.job !== 'light' && level(w, g, at)); };
/** Another floor he's too heavy for. */
export function sinks(w: World, g: Guard): boolean {
  const p = w.lv.solids.find((q) => q.k === 'wall' && Math.abs(q.y0 - g.y - 0.3) < 0.12 && q.x0 < g.x + 0.35 && q.x1 > g.x - 0.35); if (p) { const x = g.x < (p.x0 + p.x1) / 2 ? p.x0 - 0.45 : p.x1 + 0.45; if (free(w, x, g.y - 0.01, 0.4)) g.x = x; } // down one side of a wall, not onto the top of it
  g.heavy--; let x0 = g.x - 0.8, x1 = g.x + 0.8; const l = w.lv.solids.filter((q) => q.k === 'slab' && Math.abs(q.y0 - g.y) < 0.12 && g.x > q.x0 && g.x < q.x1);
  for (const q of steel(w.lv)) if (Math.abs(q.y0 - g.y) < 0.12 && q.x0 < x1 && q.x1 > x0) { if (g.x < q.x0) x1 = Math.min(x1, q.x0); else if (g.x > q.x1) x0 = Math.max(x0, q.x1); else x1 = x0; } // up to the steel, and no further
  if (g.x - x0 < 0.3 || x1 - g.x < 0.3 || !l.length || !l.every((s) => cutFloor(w, s, x0, x1))) { g.heavy = 0; return false; }
  fx(w, 'smash', g.x, g.y + 0.15, 1); noise(w, g.x, g.y, 14, 'smash'); g.vx = 0; g.vy = 4; g.flung = 1.5; return true;
}
export const sinkMen = (w: World, id: number) => (has(w, 'sink.two') ? linkMen(w, id).slice(0, 1) : []);
/** What went in comes out, the way you said. */
export function spitOut(w: World, dx: number, dy: number) { const q = w.hole, m = Math.hypot(dx, dy); if (q && m > 0) q.out = [dx / m, dy / m]; }
/** Whoever's first in line gets the bullets back. */
function returnFire(w: World, x: number, y: number, a: number) {
  const X = Math.cos(a) * 30, Y = Math.sin(a) * 30; let t = Math.min(1, reach(w, x, y, X, Y)), g: Guard | null = null; for (const o of w.guards) if (upright(o) && o.spat <= 0 && !ally(w, o)) { const k = segBox(x, y, X, Y, { x0: o.x - 0.27, x1: o.x + 0.27, y0: o.y - 1.75, y1: o.y }); if (k < t) { t = k; g = o; } }
  w.lv.panes.forEach((p, i) => { if (w.panes[i].st !== 2 && segBox(x, y, X, Y, p) < t) breakPane(w, i, (p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, Math.cos(a) * 6, 0); }); w.ev.push({ k: 'shot', x, y, x2: x + X * t, y2: y + Y * t, g: -2, hit: !!g }); if (g) { w.stats.returned++; g.vx = Math.cos(a) * 3; kill(w, g, 'shotdead'); }
}
/** Where they'd end up, if you let go now: the way the first of them goes, and who'd be out cold at the end of it. */
export function spitView(w: World, dx: number, dy: number): { pts: [number, number][]; out: number[]; /** Who won't be getting up. */ dead: number[]; shot: { x: number; y: number; x2: number; y2: number; g: number } | null } | null {
  const q = w.hole; if (!q) return null; const c = cloneWorld(w), was = new Set(c.guards.filter(down).map((g) => g.id)), pts: [number, number][] = [[q.x, q.y]]; let id = -1, shot: { x: number; y: number; x2: number; y2: number; g: number } | null = null; c.hero.inv = 99; spitOut(c, dx, dy);
  for (let i = 0; i < 210; i++) { step(c, { mx: 0, my: 0 }); for (const e of c.ev) if (!shot && e.k === 'shot' && e.g === -2) shot = { x: e.x, y: e.y, x2: e.x2, y2: e.y2, g: e.hit ? c.guards.findIndex((g) => g.st === 'dead' && !was.has(g.id)) : -1 }; if (id < 0 && !c.hole) id = c.guards.findIndex((g) => g.spat > 0); if (id >= 0 && !down(c.guards[id])) pts.push([c.guards[id].x, c.guards[id].y - 0.6]); if (!c.hole && !c.guards.some((g) => g.spat > 0 || (g.x < 400 && g.x > -400 && !was.has(g.id) && g.vy > 1))) break; }
  if (id < 0) { const m = Math.hypot(dx, dy) || 1; pts.push([q.x + (dx / m) * 4, q.y + (dy / m) * 4]); } return { pts, out: c.guards.filter((g) => down(g) && !was.has(g.id) && g.x > -500 && g.st !== 'dead').map((g) => g.id), dead: c.guards.filter((g) => g.st === 'dead' && !was.has(g.id) && g.x > -500).map((g) => g.id), shot };
}
export const holeSize = (w: World) => T.holeReach * (has(w, 'hole.wide') ? 1.4 : 1);
/** Start something between them. */
export function quarrel(w: World, a: Guard, g: Guard, said = ['You said WHAT?', 'Said what?']) { for (const [p, o] of [[a, g], [g, a]]) { stun(p, 9); p.row = T.rowTime; p.rival = o.id; p.vx = 0; p.f = Math.sign(o.x - p.x) || (p.id > o.id ? 1 : -1); } say(w, a, said[0]); say(w, g, said[1]); }
export function wonderCast(w: World, k: PowerId, dx: number, dy: number, to = -1) {
  if (['haunt', 'shark', 'crane'].includes(k)) return point(w, k, dx, dy); if (KIT.includes(k)) return kitCast(w, k, dx, dy, to); if (k === 'shunt') return shunt(w, dx); const h = w.hero;
  if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx);
  if (k === 'spear') return harpoon(w, dx, dy); if (k === 'laugh') return balloon(w, dx, dy);
  if (k === 'hole') { if (w.hole) return nope(w); const p = smokeSpot(w, dx, dy); h.wait.hole = 1; h.tool = null; w.hole = { x: p.x, y: p.y, t: 0, lead: 0, guns: 0, ate: false, out: null }; fx(w, k, p.x, p.y, holeSize(w)); noise(w, p.x, p.y, 10, 'whoosh'); return; }
  if (k === 'sink') {
    const i = mindAt(w, dx, dy); if (i < 0) return nope(w); h.wait.sink = 1; h.tool = null;
    for (const n of [i, ...sinkMen(w, i)]) { const g = w.guards[n]; fx(w, k, g.x, g.y - 1, 0, g.id); knockOut(w, g, false); if (!down(g)) continue; g.heavy = has(w, 'sink.deep') ? 9 : 1; g.vx = 0; if (!sinks(w, g)) { fx(w, 'thump', g.x, g.y); noise(w, g.x, g.y, 9, 'thud'); } } return;
  }
  if (k === 'rang') {
    const { s, ids } = rangMen(w, dx, dy); if (!h.ammo.rang) return; work(w, k, aimed(w, k, dx, dy)); h.ammo.rang--; h.wait.rang = 0.9; if (!h.ammo.rang) h.tool = null; fx(w, 'blade', h.x, h.y - 1.2); const late = lead(w, s, 'rang'); noise(w, h.x, h.y, 2, 'click'); let x = s.x, y = s.y; if (!ids.length) w.ev.push({ k: 'beam', what: 'rang', x, y, x2: s.x2, y2: s.y2, late }); const m = Math.hypot(dx, dy) || 1; pierce(w, s, dx / m, dy / m);
    for (const i of ids) { const g = w.guards[i]; w.ev.push({ k: 'beam', what: 'rang', x, y, x2: g.x, y2: g.y - 1.3, late }); x = g.x; y = g.y - 1.3; fx(w, 'punch', x, y, 1, g.id); if (armed(g) && has(w, 'x.fetch')) { w.ev.push({ k: 'beam', what: 'gun', x: g.x, y: g.y - 1.1, x2: h.x, y2: h.y - 1.1, late: 0.3 }); disarm(w, g); pair(w, 'x.fetch', g.x, g.y - 1.1); } if (has(w, 'rang.hard') || g.ice > 0 || ['calm', 'curious', 'search', 'yield'].includes(g.st)) knockOut(w, g, true); else more(g, 3); }
    { const X = ids.length ? x : s.x2, Y = ids.length ? y : s.y2, p = s.pre; if (p) w.ev.push({ k: 'beam', what: 'rang', x: X, y: Y, x2: s.x, y2: s.y, late: 0.1 }); w.ev.push({ k: 'beam', what: 'rang', x: p ? p.x2 : X, y: p ? p.y2 : Y, x2: h.x, y2: h.y - 1.2, late: p ? 0.17 : 0 }); } return;
  }
}
/** Someone's finger is on the trigger and you're what's in front of it. */
function hackles(w: World) {
  const h = w.hero; if (h.dread > 0) { h.dread -= DT; return; } if (!h.kit.includes('sense') || !h.ammo.sense || h.field > 0 || h.phase > 0 || h.par > 0 || h.haste > 0 || h.st === 'dead' || w.over) return;
  const g = w.guards.find((o) => o.st === 'fight' && armed(o) && o.seen && o.mind <= 0 && o.kind !== 'taker' && o.kind !== 'look' && o.aimT >= T.aimRaise + steadies(o) * tempo(w).quick - 0.32); if (!g) return; h.ammo.sense--; h.dread = T.dreadTime * (has(w, 'sense.long') ? 2 : 1); fx(w, 'dread', h.x, h.y - 1.7, Math.sign(g.x - h.x));
}
/** A tick of everything that takes a moment. */
export function stepWonders(w: World) {
  hackles(w); stepFamous(w); stepKit(w); stepSpoils(w); stepChats(w); if (!w.went && roomAt(w.lv, w.hero.x, w.hero.y - 0.8) >= 0) w.went = true;
  for (const q of w.wet) if (q.n > 0) for (const g of w.guards) if (q.n > 0 && fair(w, g) && g.stair < 0 && g.st !== 'stun' && !g.boss && Math.abs(g.x - g.px) > 0.008 && Math.abs(g.y - q.y) < 0.3 && Math.abs(g.x - q.x) < 0.75) {
    if (has(w, 'x.deep') && !q.fed && !g.fake && !g.tail) { deep(w, q, g); continue; }
    const wax = has(w, 'wet.wax'), f = Math.sign(g.x - g.px), sign = has(w, 'x.sign') && lightAt(w, q.x, q.y - 0.6) === 'dark'; if (sign) pair(w, 'x.sign', q.x, q.y - 0.4); else q.n--; fx(w, 'skid', g.x, g.y - 0.2, f, g.id); /* three go down for good; after that they only go down */ const hard = (q.out ?? 0) < 3; q.out = (q.out ?? 0) + 1; if (hard) ram(w, g, f * (wax ? 15 : 9), -1.2); else { stun(g, 3); g.was.floored = true; g.vx = f * (wax ? 9 : 5); g.vy = -1.2; } noise(w, sign ? q.x : g.x, g.y, sign ? 13 : 5, sign ? 'thud' : 'scuffle'); if (sign) say(w, g, ['Help!', 'My back!', 'Who put that there?'][(g.id + w.tick) % 3]);
  }
  for (const g of w.guards) if (g.was.laced) { if (!fair(w, g)) g.was.laced = false; else if (g.stair < 0 && g.st !== 'stun' && g.float === 0 && Math.abs(g.x - g.px) > 0.008) { const f = Math.sign(g.x - g.px); g.was.laced = false; fx(w, 'tripped', g.x, g.y - 0.2, f, g.id); ram(w, g, f * 3.6, -1); noise(w, g.x, g.y, 5, 'thud'); } }
  for (const g of w.guards) if (g.row > 0) {
    const o = w.guards[g.rival]; g.vx = 0; if (g.st !== 'stun' || !o || o.st !== 'stun' || o.row <= 0 || gripped(g) || gripped(o)) { g.row = 0; g.was.off = false; if (g.st === 'stun') soon(g, 1.2); continue; } const d = o.x - g.x, lead = g.id > o.id, f = Math.sign(d) || g.f; g.f = f; g.t = Math.max(g.t, 0.5);
    if (Math.abs(d) > 0.95) { // first they have to get to each other
      const x = g.x + f * 3 * DT; w.lv.doors.forEach((q, i) => { if (!w.doors[i].open && Math.abs(q.y - g.y) < 0.6 && (q.x - g.x) * f > 0 && Math.abs(q.x - g.x) < 0.8) openDoor(w, i, f, 3); });
      if (free(w, x, g.y - 0.01, 1.7) && under(w, g.x + f * 0.35, g.y)) { g.x = x; g.vx = f * 3; } else if (Math.abs(o.vx) < 0.1 && w.tick % 60 === 0) g.row -= 1; if (Math.abs(d) > 1.6) continue;
    }
    const was = g.row, at = (v: number) => Math.floor(v * 1.9 + (lead ? 0.5 : 0)); g.row = lead ? g.row - DT : Math.max(0.001, g.row - DT); if (was < T.rowTime * 0.55 && at(was) !== at(g.row)) { fx(w, 'slap', o.x, o.y - 1.5, g.f, o.id); noise(w, o.x, o.y, 5, 'scuffle'); }
    if (lead) { const l = [o, g].map((p, i) => ({ p, s: i ? ['To my face, then!', 'After everything!', 'My own mug!'] : ['Who told you that?', 'It was Kevin!', 'It was a joke!'] })), n = Math.floor((T.rowTime - g.row) / 1.15); if (n > 0 && n < 4 && n !== Math.floor((T.rowTime - was) / 1.15)) say(w, l[n % 2].p, l[n % 2].s[(n - 1 + g.id) % 3]); }
    if (g.row <= 0 && lead) { o.row = 0; fx(w, 'punch', o.x, o.y - 1.5, 1, o.id); knockOut(w, o, false); if (g.was.off) { g.sworn = 1; persuade(w, g, false); pair(w, 'x.shift', g.x, g.y - 1.4); say(w, g, ['Right. I\u2019m going home.', 'I\u2019ve had enough of tonight.', 'They can keep the job.'][g.id % 3]); } else soon(g, 2); }
  }
  for (const g of w.guards) if (g.row > 0 && g.id > g.rival && w.guards[g.rival].row > 0) { // and everyone wants to see
    const o = w.guards[g.rival], c = (g.x + o.x) / 2, n = [0, 0]; for (const p of audience(w, g, o).sort((a, b) => Math.abs(a.x - c) - Math.abs(b.x - c))) {
      const s = p.x < c ? 0 : 1, X = c + (s ? 1 : -1) * (1.9 + 0.75 * n[s]++), new1 = p.st !== 'curious' || p.job !== 'none' || Math.abs(p.tx - X) > 3; if (new1) { p.delay = 0.35 + (p.id % 4) * 0.2; if (n[s] === 1 && !s) say(w, p, 'Fight!'); }
      Object.assign(p, { st: 'curious', job: 'none', tx: X, ty: p.y, urge: 0 }); if (Math.abs(p.x - X) < 1.1 && p.delay <= 0) { p.waitT = 100; p.t = 0; p.f = Math.sign(c - p.x) || p.f; } else { if (p.waitT >= 100) p.waitT = 0.3; p.t = Math.min(p.t, 1); }
    }
  }
  const q = w.hole; if (q) {
    const h = w.hero; q.t += DT; if (h.tow === 3) q.t = Math.min(q.t, T.holeTime - 0.05 - Math.max(0, 1.8 - h.t)); else if (has(w, 'x.trip') && !q.out && q.t > 0.25 && ['ground', 'air', 'fly'].includes(h.st) && h.mount < 0 && h.seat < 0 && h.lug < 0 && Math.hypot(h.x - q.x, h.y - 0.9 - q.y) < 1.05) { h.st = 'zip'; h.tow = 3; h.t = 0; h.tool = null; h.gun = false; h.vx = h.vy = 0; fx(w, 'gulped', q.x, q.y); pair(w, 'x.trip', q.x, q.y); } const R = holeSize(w), l = w.guards.filter((g) => fair(w, g) && g.spat <= 0 && Math.hypot(g.x - q.x, g.y - 0.9 - q.y) < R && (g.sucked || clear(w, q.x, q.y, g.x, g.y - 0.9)));
    if (q.t < 0.1) w.lv.panes.forEach((p, i) => { const x = (p.x0 + p.x1) / 2, y = (p.y0 + p.y1) / 2; if (w.panes[i].st !== 2 && Math.hypot(x - q.x, y - q.y) < R * 0.8 && clear(w, q.x, q.y, x + Math.sign(q.x - x) * 0.3, y)) breakPane(w, i, x, y, Math.sign(q.x - x) * 6, 0); });
    for (const g of l) {
      if (armed(g)) { disarm(w, g); q.guns++; } offFlight(w, g, 0.8); g.sucked = true; g.row = 0; stun(g, 1.5); g.vx = g.vy = 0; const dx = q.x - g.x, dy = q.y + 0.9 - g.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, (2 + q.t * 11) * DT), a = q.t * 9 + g.id * 2.1, x = g.x + (dx / d) * v + (d < 1.2 ? Math.cos(a) * 0.04 : 0), y = g.y + (dy / d) * v + (d < 1.2 ? Math.sin(a) * 0.04 : 0); if (free(w, x, g.y, 0.8)) g.x = x; if (free(w, g.x, y, 0.8)) g.y = y; g.top = g.y;
      if (d < 0.6 && !q.ate && has(w, 'hole.gone')) { q.ate = true; g.sucked = false; kill(w, g, 'kill'); if (g.st === 'dead') { g.x = g.px = -900; g.y = g.py = 900; g.found = true; } }
    }
    if ((q.out && q.t >= T.holeMin) || q.t >= T.holeTime) {
      w.hole = null; fx(w, 'holed', q.x, q.y, q.out ? Math.atan2(q.out[1], q.out[0]) : undefined); noise(w, q.x, q.y, 14, 'thud'); let n = 0; const o = q.out; if (h.tow === 3) { h.tow = 0; toAir(h); if (!free(w, h.x, h.y, 1.1)) for (const d of [0.4, -0.4, 0.9, -0.9]) if (free(w, h.x, h.y + d, 1.1)) { h.y += d; break; } h.peak = h.y; h.leapt = true; if (o) { h.vx = o[0] * T.holeSpit * 0.92; h.vy = o[1] * T.holeSpit * 0.92 - 1.5; h.f = Math.sign(h.vx) || h.f; h.maul = true; h.inv = Math.max(h.inv, 0.4); } } for (const g of w.guards) {
        if (!g.sucked) continue; g.sucked = false; if (!upright(g)) continue; unfold(w, g); const d = Math.hypot(g.x - q.x, g.y - 0.9 - q.y); if (!o || d > 1.3) { stun(g, 1.8); continue; } // nobody chose, or he hadn't got there yet
        const a = Math.atan2(o[1], o[0]) + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.05, v = T.holeSpit * (1 - n * 0.045); n++; g.spat = 1.6; g.vx = Math.cos(a) * v; g.vy = Math.sin(a) * v - 1.2; g.f = Math.sign(g.vx) || g.f;
      }
      for (let i = 0; o && i < Math.min(3, q.lead); i++) returnFire(w, q.x, q.y, Math.atan2(o[1], o[0]) + (i - 1) * 0.035);
    }
  }
}
/** What a milestone might want to know: who went down, how fast, and what it had cost you. */
export function scores(w: World) {
  const s = w.stats; for (const g of w.guards) { if (g.tail) continue; if (g.outed === 1 && !g.cop && down(g) && roomAt(w.lv, g.x, g.y - 0.5) < 0) { g.outed = 2; s.outed++; } if (!g.tallied && !g.cop && down(g)) { g.tallied = true; w.downs = [...w.downs.filter((t) => w.tick - t <= 180), w.tick]; s.flurry = Math.max(s.flurry, w.downs.length); if (w.hero.wounds) s.hurtful++; } }
}
