import { foe } from './foe';
import { segBox } from './geom';
import { dropBelow } from './kit';
import { about, pair } from './pairs';
import { hang } from './stow';
import { hurl } from './feats';
import { boarded, breakPane, clear, cloneWorld, down, DT, fair, fast, free, fx, gripped, halt, has, knockOut, noise, offFlight, pierce, ram, say, shotLine, smokeSpot, soon, step, stun, upright, type Guard, type World } from './sim';
import { T } from './tuning';
import { things, whole } from './wreck';

/** What the villains were using, before you had it off them. */
export interface End { /** Who it's caught, or -1 if it's stuck in something. */ g: number; x: number; y: number }
export interface SpoilS {
  /** The rope: what's on it, how long before it goes slack, and how long it's been winding in. */ rope: { ends: End[]; t: number; pull: number } | null;
  /** Hanging there, and who's noticed. */ balloon: { x: number; y: number; t: number; who: number[] } | null; fumes: { x: number; y: number; t: number }[]; /** Who can't stop laughing, and for how much longer. */ giddy: { id: number; t: number; heard: number }[]; /** They've all had a go. */ had: number[];
  /** Which way it's going, how long it's been, who's still sliding, and whether it's coming back. */ shove: { f: number; v: number; t: number; ids: number[]; back: boolean } | null;
  /** On your shoulder, or on the floor. `f` is which way you were facing, and `sw` how long since you turned round. */ plank: { held: boolean; left: number; x: number; y: number; f: number; sw: number; hurt: number } | null;
}
export const spoil0 = (): SpoilS => ({ rope: null, balloon: null, fumes: [], giddy: [], had: [], shove: null, plank: null });
export const spoil1 = (k: SpoilS): SpoilS => ({ rope: k.rope && { ...k.rope, ends: k.rope.ends.map((q) => ({ ...q })) }, balloon: k.balloon && { ...k.balloon, who: k.balloon.who.slice() }, fumes: k.fumes.length ? k.fumes.map((q) => ({ ...q })) : k.fumes, giddy: k.giddy.length ? k.giddy.map((q) => ({ ...q })) : k.giddy, had: k.had.length ? k.had.slice() : k.had, shove: k.shove && { ...k.shove, ids: k.shove.ids.slice() }, plank: k.plank && { ...k.plank } });
const nope = (w: World) => fx(w, 'empty', w.hero.x, w.hero.y - 1);
/** Everyone else is going at a sixth of the speed, and so is anything they're tied to. */
const slowed = (w: World) => (w.hero.haste > 0 || w.hero.dread > 0) && w.tick % Math.round(T.speedSlow) !== 0;

// ---------------------------------------------------------------- the harpoon

const ROPE = { far: 16, wait: 4.2, wind: 1.3, near: 0.95 };
export interface Throw { x: number; y: number; x2: number; y2: number; g: number; ok: boolean }
/** How many things you can get on one rope. */
export const barbs = (w: World) => (has(w, 'spear.three') ? 3 : 2);
/** What this end would catch, or stick in. Two walls won't come any closer together. */
export function spearAt(w: World, dx: number, dy: number): Throw {
  const s = shotLine(w, dx, dy), r = w.k.rope, L = Math.hypot(s.x2 - s.x, s.y2 - s.y), cut = Math.min(1, ROPE.far / (L || 1)), g = s.guard >= 0 && cut === 1 ? w.guards[s.guard] : null, on = g && fair(w, g) && !r?.ends.some((q) => q.g === g.id) ? g.id : -1, hit = on >= 0 || (cut === 1 && s.guard < 0 && s.hostage < 0 && L > 0.6), only = !!r && !r.pull && r.ends.length === barbs(w) - 1 && r.ends.every((q) => q.g < 0);
  return { x: s.pre?.x ?? s.x, y: s.pre?.y ?? s.y, x2: s.x + (s.x2 - s.x) * cut, y2: s.y + (s.y2 - s.y) * cut, g: on, ok: hit && !r?.pull && !(only && on < 0) };
}
/** Half of it's fired, and the other half's paid for. */
export const roped = (w: World) => !!w.k.rope && !w.k.rope.pull;
export function harpoon(w: World, dx: number, dy: number) {
  const h = w.hero, a = spearAt(w, dx, dy), m = Math.hypot(dx, dy) || 1; if (!a.ok) return nope(w); const first = !w.k.rope; if (first) { h.ammo.spear!--; w.k.rope = { ends: [], t: ROPE.wait, pull: 0 }; } const r = w.k.rope!; h.wait.spear = 0.25; r.t = ROPE.wait;
  pierce(w, shotLine(w, dx, dy), dx / m, dy / m); fx(w, 'speared', a.x, a.y, Math.atan2(dy, dx)); noise(w, h.x, h.y, 4, 'click'); r.ends.push({ g: a.g, x: a.x2, y: a.y2 }); const g = w.guards[a.g];
  if (g) { offFlight(w, g); stun(g, ROPE.wait + 0.2); g.vx = 0; fx(w, 'snagline', g.x, g.y - 1.2, 0, g.id); if (r.ends.length === 1) say(w, g, ['My coat!', 'What\u2019s that on my back?', 'Oi!'][(g.id + w.tick) % 3]); } else fx(w, 'stuckin', a.x2, a.y2, Math.atan2(dy, dx));
  if (r.ends.length >= barbs(w)) wind(w);
}
/** In it comes. */
function wind(w: World) {
  const r = w.k.rope!, h = w.hero; if (h.tool === 'spear') h.tool = null; const men = r.ends.filter((q) => q.g >= 0 && fair(w, w.guards[q.g])), wall = r.ends.filter((q) => q.g < 0).pop(); if (!men.length || (!wall && men.length < 2)) return slack(w);
  r.pull = DT; fx(w, 'winding', h.x, h.y - 1.1); noise(w, h.x, h.y, 5, 'winch'); if (has(w, 'x.earth')) earth(w, wall ? [...men, wall] : men);
  for (const q of men) { const g = w.guards[q.g], [X, Y] = toward(w, q); ram(w, g, Math.sign(X - g.x) * 3, Y < g.y - 1.5 ? -4 : -1.5); } r.ends = r.ends.filter((q) => q.g < 0 || down(w.guards[q.g]));
}
/** Middle of a man. */
const waist = (w: World, q: End): [number, number] => (q.g < 0 ? [q.x, q.y] : [w.guards[q.g].x, w.guards[q.g].y - 0.5]);
/** Where this one's being pulled to: whatever the far end's stuck in, or everybody else. */
function toward(w: World, q: End): [number, number] {
  const l = w.k.rope!.ends, wall = l.filter((o) => o.g < 0).pop(); if (wall) return [wall.x, wall.y]; const o = l.filter((p) => p !== q).map((p) => waist(w, p)); return o.length ? [o.reduce((n, p) => n + p[0], 0) / o.length, o.reduce((n, p) => n + p[1], 0) / o.length] : waist(w, q);
}
function slack(w: World) { const r = w.k.rope; w.k.rope = null; if (w.hero.tool === 'spear') w.hero.tool = null; for (const q of r?.ends ?? []) { const g = w.guards[q.g]; if (g && g.st === 'stun' && !gripped(g)) soon(g, 0.6); } fx(w, 'slack', w.hero.x, w.hero.y - 1.1); }
/** It's a good conductor. */
function earth(w: World, l: End[]) {
  const at = l.map((q) => waist(w, q)); let n = 0; for (let i = 1; i < at.length; i++) { const [x, y] = at[i - 1], [X, Y] = at[i]; for (const g of w.guards) if (fair(w, g) && g.st !== 'yield' && !l.some((q) => q.g === g.id) && segBox(x, y, X - x, Y - y, { x0: g.x - 0.75, x1: g.x + 0.75, y0: g.y - 2, y1: g.y + 0.2 }) <= 1) { offFlight(w, g); stun(g, T.voltStun); g.vx = 0; fx(w, 'zapped', g.x, g.y - 1, 0, g.id); n++; } w.ev.push({ k: 'beam', what: 'bolt', x, y, x2: X, y2: Y }); }
  if (n) pair(w, 'x.earth', at[0][0], at[0][1]);
}
function stepRope(w: World) {
  const r = w.k.rope, h = w.hero; if (!r) return; if (!r.pull) { if (h.st === 'dead') return slack(w); if (r.ends.length > 1 && r.ends.some((q) => q.g >= 0) && (h.tool !== 'spear' || r.t - DT <= 0)) return wind(w); if ((r.t -= DT) <= 0) slack(w); return; }
  if (slowed(w)) return; r.pull += DT; const v = Math.min(17, 4 + r.pull * 45), men = r.ends.filter((q) => q.g >= 0); let there = 0;
  for (const q of men) { const g = w.guards[q.g], [X, Y] = toward(w, q), [x, y] = waist(w, q), d = Math.hypot(X - x, Y - y), stuck = r.pull > 0.2 && Math.hypot(g.x - g.px, g.y - g.py) < 0.02; if (d < ROPE.near || stuck) { there++; g.vx *= 0.12; g.vy *= g.vy < 0 ? 0.2 : 1; g.flung = Math.min(g.flung, 0.1); continue; } g.vx = ((X - x) / d) * v; g.vy = ((Y - y) / d) * v; g.flung = Math.max(g.flung, 0.4); g.slip = -1; g.top = Math.min(g.top, g.y); }
  if (there < men.length && r.pull < ROPE.wind) return; w.k.rope = null; const up = r.ends.find((q) => q.g < 0); for (const q of men) { const g = w.guards[q.g]; fx(w, 'thump', g.x, g.y - 0.4); if (up && has(w, 'spear.hang') && g.st === 'ko' && up.y < g.y - 0.2 && Math.abs(up.x - g.x) < 1.1 && !free(w, up.x, up.y, 0.1)) hang(w, g, 'rope'); }
  if (men[0]) { const g = w.guards[men[0].g]; if (men.length > 1) fx(w, 'pounce', g.x, g.y - 0.6, 9, g.id); noise(w, g.x, g.y, 6, 'thud'); }
}

// ---------------------------------------------------------------- the balloon

export const GAS = { r: 2.5, t: 5, look: 9 };
/** Off it goes. */
export function balloon(w: World, dx: number, dy: number) {
  const h = w.hero; if (w.k.balloon) return nope(w); const p = smokeSpot(w, dx, dy); if (!free(w, p.x, p.y + 0.3, 0.6) && !free(w, p.x, p.y, 0.3)) return nope(w); h.ammo.laugh!--; h.wait.laugh = 0.4; h.tool = null; w.k.balloon = { x: p.x, y: p.y, t: 0, who: [] }; fx(w, 'letgo', p.x, p.y);
}
export function popIt(w: World) { const q = w.k.balloon; if (!q) return; w.k.balloon = null; w.k.fumes = [...w.k.fumes, { x: q.x, y: q.y, t: GAS.t }]; fx(w, 'pop', q.x, q.y); noise(w, q.x, q.y, 7, 'pop'); }
const WHO = ['Is it somebody\u2019s birthday?', 'Ooh, a balloon.', 'Who left a balloon?', 'Nobody told me there was a party.'];
/** Nobody can leave one alone. */
function drawn(w: World) {
  const q = w.k.balloon, h = w.hero; if (!q) return; q.t += DT; if (q.t < 0.45) return; // on its way there
  for (const g of w.guards) {
    if (!fair(w, g) || g.stair >= 0 || g.boss || g.tail || g.cop || g.mind > 0 || !['calm', 'curious'].includes(g.st) || Math.abs(g.y - 1.2 - q.y) > 2.4) continue; const d = q.x - g.x, mine = q.who.includes(g.id);
    if (mine && Math.abs(d) < 1.15) { fx(w, 'poked', q.x, q.y, Math.sign(d) || 1, g.id); return popIt(w); }
    if (mine || q.who.length > 1 || d * g.f < 0 || Math.abs(d) > GAS.look || w.tick % 15 !== g.id % 15 || !clear(w, g.x, g.y - 1.5, q.x, q.y)) continue; q.who.push(g.id); Object.assign(g, { st: 'curious', job: 'none', tx: q.x, ty: g.y, urge: 0, t: 0, delay: 0.5, aware: 0 }); say(w, g, WHO[(g.id + Math.floor(w.tick / 15)) % 4]);
  }
  const near = (o: { x: number; y: number }, b = 1) => Math.abs(o.x - q.x) < 0.5 && Math.abs(o.y - b - q.y) < 0.9; if ((h.st === 'air' || h.st === 'zip' || h.st === 'fly') && Math.hypot(h.vx, h.vy) > 4 && near(h, 0.6)) return popIt(w); if (w.guards.some((g) => g.flung > 0 && near(g, 0.4))) return popIt(w);
  if (w.ev.some((e) => (e.k === 'shot' || (e.k === 'beam' && ['blade', 'rang', 'dart', 'toss', 'gun', 'laser', 'bolt'].includes(e.what))) && segBox(e.x, e.y, e.x2 - e.x, e.y2 - e.y, { x0: q.x - 0.32, x1: q.x + 0.32, y0: q.y - 0.4, y1: q.y + 0.4 }) <= 1)) popIt(w);
}
/** Is he in any state to? */
const tickled = (w: World, g: Guard) => { if (w.k.giddy.some((q) => q.id === g.id)) return true; return !(g.boss && foe(w) === 'clown') && fair(w, g) && !fast(g) && g.gone <= 0 && g.mind <= 0 && g.puck <= 0; };
const HA = ['Hahaha', 'Stop it', 'It\u2019s not even funny', 'I can\u2019t breathe', 'What\u2019s so funny?'];
export const giggly = (w: World) => (has(w, 'laugh.long') ? 5.6 : 2.8);
function setOff(w: World, g: Guard) {
  const on = w.k.giddy.find((q) => q.id === g.id), n = giggly(w); if (on) { on.t = n; g.t = Math.max(g.t, n); return; } if (g.stair >= 0) offFlight(w, g); stun(g, n); g.vx = 0; w.k.giddy = [...w.k.giddy, { id: g.id, t: n, heard: 0 }]; if (!w.k.had.includes(g.id)) w.k.had = [...w.k.had, g.id]; say(w, g, HA[(g.id + w.k.had.length) % 5]); fx(w, 'giggle', g.x, g.y - 1.6, 0, g.id);
  if (has(w, 'x.helium') && g.float === 0) { g.float = Math.max(0.4, n - 0.5); stun(g, n + 1); g.y -= 0.02; fx(w, 'lifted', g.x, g.y - 1, 0, g.id); pair(w, 'x.helium', g.x, g.y - 1); }
}
function stepGas(w: World) {
  const k = w.k, h = w.hero; if (k.fumes.length) {
    for (const q of k.fumes) { q.t -= DT; for (const g of w.guards) if (Math.hypot(g.x - q.x, g.y - 1 - q.y) < GAS.r && tickled(w, g) && clear(w, q.x, q.y, g.x, g.y - 1.2)) setOff(w, g); } k.fumes = k.fumes.filter((q) => q.t > 0);
    if (w.tick % 40 === 0 && h.st !== 'dead' && k.fumes.some((q) => Math.hypot(h.x - q.x, h.y - 1 - q.y) < GAS.r)) { fx(w, 'giggle', h.x, h.y - 1.5); noise(w, h.x, h.y, 7, 'laugh'); }
  }
  if (!k.giddy.length || slowed(w)) return; for (const q of k.giddy.slice()) {
    const g = w.guards[q.id]; q.t -= DT; q.heard += DT; if (g.st !== 'stun') { q.t = 0; continue; } if (Math.floor(q.t / 0.7) !== Math.floor((q.t + DT) / 0.7)) fx(w, 'giggle', g.x, g.y - 1.6, 0, g.id);
    if (q.heard < 1.1 || !has(w, 'laugh.catch')) continue; q.heard = -99; for (const o of w.guards) if (!k.had.includes(o.id) && upright(o) && tickled(w, o) && o.st !== 'yield' && Math.hypot(o.x - g.x, o.y - g.y) < 7 && clear(w, g.x, g.y - 1.4, o.x, o.y - 1.4)) { fx(w, 'caughtit', o.x, o.y - 1.6, 0, o.id); setOff(w, o); }
  } k.giddy = k.giddy.filter((q) => q.t > 0);
}

// ---------------------------------------------------------------- the whole building

const SHOVE = { v: 8, hard: 11.4, down: 2.2, wall: 4.2 };
/** Would he go over? */
const topples = (w: World, g: Guard) => fair(w, g) && g.float === 0 && g.flat <= 0 && !fast(g) && !g.rope && g.seat < 0;
export function shunt(w: World, dx: number) {
  const h = w.hero, f = Math.sign(dx) || h.f; if (!['ground', 'cling', 'bound', 'stairs'].includes(h.st) || w.k.shove) return nope(w); h.wait.shunt = 0.6; h.tool = null; if (h.st === 'ground') { h.f = f; halt(h); h.vx = 0; } shift(w, f, has(w, 'shunt.back'), true);
}
function shift(w: World, f: number, back: boolean, first: boolean) {
  const h = w.hero, ids: number[] = [], v = has(w, 'shunt.hard') ? SHOVE.hard : SHOVE.v; fx(w, 'shunt', h.x, h.y - 1, first ? f : f * 2); noise(w, h.x, h.y, 24, 'smash');
  for (const g of w.guards) { if (!topples(w, g)) continue; if (g.stair >= 0) { stun(g, SHOVE.down); continue; } stun(g, SHOVE.down); g.was.floored = true; g.vx = f * v; ids.push(g.id); fx(w, 'skid', g.x, g.y - 0.2, f, g.id); } for (const c of w.chairs) c.vx += f * v * 0.8;
  if (first && has(w, 'x.loose')) loose(w, f); w.k.shove = { f, v, t: 0, ids, back };
}
/** Nothing in here was nailed down. */
function loose(w: World, f: number) {
  const h = w.hero, used: number[] = []; for (const g of w.guards.filter((o) => topples(w, o) && o.stair < 0).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))) {
    if (used.length > 2) break; const q = things(w.lv).filter((o) => whole(w, o) && o.k !== 'lamp' && !used.includes(o.i) && Math.abs(o.y1 - g.y) < 1 && (g.x - o.x) * f > 0.3 && Math.abs(g.x - o.x) < 6 && clear(w, o.x, g.y - 1, g.x, g.y - 1)).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0]; if (!q) continue;
    if (!used.length) pair(w, 'x.loose', q.x, q.y1 - 0.9); used.push(q.i); fx(w, 'hefted', q.x, (q.y0 + q.y1) / 2, q.i); hurl(w, q, g.x + f * 2.5, g.y - 0.8, false, false, g.id);
  }
}
/** Before they've moved: whatever's in the way of a man on his back. */
function sliding(w: World) {
  const q = w.k.shove; if (!q || slowed(w)) return; q.t += DT; for (const i of q.ids) {
    const g = w.guards[i]; if (g.st !== 'stun' || g.vx * q.f < 4 || g.stair >= 0) continue; const x = g.x + q.f * 0.42;
    w.lv.panes.forEach((p, n) => { if (!p.flat && w.panes[n].st !== 2 && !boarded(w, n) && Math.abs(g.vx) > T.glassSpeed && x > p.x0 - 0.15 && x < p.x1 + 0.15 && g.y > p.y0 && g.y - 1.2 < p.y1) { breakPane(w, n, g.x, g.y - 0.8, g.vx, 0); if (!g.outed) g.outed = 1; } });
    w.lv.doors.forEach((d, n) => { if (!w.doors[n].open && Math.abs(d.y - g.y) < 0.6 && (d.x - g.x) * q.f > 0 && Math.abs(d.x - g.x) < 0.6) { w.doors[n].open = true; w.doors[n].dir = q.f; w.doors[n].auto = 0; fx(w, 'burst', d.x, d.y - 1.1, q.f); g.vx *= 0.8; } });
  }
}
/** After: who's hit what. */
function slid(w: World) {
  const q = w.k.shove; if (!q || slowed(w)) return; q.ids = q.ids.filter((i) => {
    const g = w.guards[i]; if (g.st !== 'stun') return false; if (g.vx * q.f > 1.5) { const o = w.guards.find((p) => p !== g && q.ids.includes(p.id) && Math.abs(p.y - g.y) < 0.6 && (p.x - g.x) * q.f > 0 && Math.abs(p.x - g.x) < 0.5 && Math.abs(p.vx) < Math.abs(g.vx) - 1); if (o) { o.vx = g.vx; g.vx *= 0.3; stun(o, SHOVE.wall); stun(g, SHOVE.wall); fx(w, 'punch', o.x, o.y - 0.6, 1, o.id); } return true; }
    if (g.vx === 0 && q.v - 8 * q.t > 1) { stun(g, SHOVE.wall); fx(w, 'thump', g.x + q.f * 0.3, g.y - 0.5); } return false;
  });
  if (q.t < 1.1 || (!q.back && q.ids.length && q.t < 2)) return; w.k.shove = null; if (q.back && w.hero.st !== 'dead') shift(w, -q.f, false, false);
}
/** Where they'd all end up, and who wouldn't be getting up. */
export function shuntView(w: World, dx: number): { pts: [number, number][]; out: number[]; dead: number[] } { const f = Math.sign(dx) || w.hero.f, v = foresee(w, 'shunt', dx, 0, 110); return { ...v, pts: Array.from({ length: 8 }, (_, i) => [w.hero.x + f * (0.5 + i * 0.2), w.hero.y - 1]) }; }
/** Ahead of time, on a world nobody'll miss. */
function foresee(w: World, k: 'shunt' | 'spear', dx: number, dy: number, n: number) {
  const c = cloneWorld(w), was = new Set(w.guards.filter(down).map((g) => g.id)), pts: [number, number][] = []; c.hero.inv = 9; c.hero.tool = k; step(c, { mx: 0, my: 0, cast: [dx, dy] }); const id = k === 'spear' ? c.k.rope?.ends.find((q) => q.g >= 0)?.g ?? -1 : -1;
  for (let i = 0; i < n; i++) { if (id >= 0 && (c.k.rope || i < 4)) pts.push([c.guards[id].x, c.guards[id].y - 0.5]); step(c, { mx: 0, my: 0 }); } const l = c.guards.filter((g) => down(g) && !was.has(g.id)); return { pts, out: l.filter((g) => g.st !== 'dead').map((g) => g.id), dead: l.filter((g) => g.st === 'dead').map((g) => g.id) };
}
export const spearView = (w: World, dx: number, dy: number) => (w.k.rope && w.k.rope.ends.length === barbs(w) - 1 && spearAt(w, dx, dy).ok ? foresee(w, 'spear', dx, dy, 130) : null);

// ---------------------------------------------------------------- the plank

const PLANK = { reach: 1.9, men: 3, tough: 5, gap: 0.35 };
/** He's got hold of the other end. */
export const helped = (w: World) => { const p = w.pal, h = w.hero; return has(w, 'x.tome') && !!p && p.st === 'up' && !p.flew && Math.abs(p.y - h.y) < 0.8 && Math.abs(p.x - h.x) < 4.5; };
export const plankFar = (w: World) => Math.min(4.6, PLANK.reach * (has(w, 'plank.long') ? 1.6 : 1) * (helped(w) ? 1.9 : 1));
/** You'd have both hands free, and room to turn round. */
const shoulder = (w: World) => { const h = w.hero; return ['ground', 'air', 'stairs'].includes(h.st) && h.giant <= 0 && h.tiny <= 0 && !h.box && h.seat < 0 && h.mount < 0 && !h.soul && h.nook < 0 && h.sham <= 0; };
const byIt = (w: World) => { const q = w.k.plank, h = w.hero; return !!q && !q.held && Math.abs(q.y - h.y) < 0.7 && Math.abs(q.x - h.x) < 1.8; };
/** Yours already: on your shoulder, or by your feet. */
export const carrying = (w: World) => !!w.k.plank && (w.k.plank.held || byIt(w));
export function lumber(w: World) {
  const h = w.hero, q = w.k.plank; if (q?.held) return lay(w); if (h.st !== 'ground' || !shoulder(w)) return nope(w); if (byIt(w)) { Object.assign(q!, { held: true, f: h.f, sw: 9, hurt: h.wounds }); fx(w, 'plank', h.x, h.y - 1.4, h.f); return; }
  h.wait.plank = 0.4; h.gun = false; w.k.plank = { held: true, left: has(w, 'plank.thick') ? PLANK.tough : PLANK.men, x: h.x, y: h.y, f: h.f, sw: 9, hurt: h.wounds }; fx(w, 'plank', h.x, h.y - 1.4, h.f);
}
function lay(w: World) { const q = w.k.plank!, h = w.hero; q.held = false; q.x = h.x; q.y = h.y + dropBelow(w, h.x, h.y); fx(w, 'plankdown', q.x, q.y); noise(w, q.x, q.y, 6, 'clang'); }
function stepPlank(w: World) {
  const q = w.k.plank, h = w.hero; if (!q || !q.held) return; q.x = h.x; q.y = h.y; q.sw += DT; if (!shoulder(w) || h.wounds > q.hurt) return lay(w); if (h.f === q.f || q.sw < PLANK.gap) { return; }
  q.f = h.f; q.sw = 0; const R = plankFar(w), two = helped(w); fx(w, 'plankswing', h.x, h.y - 1.4, h.f); let n = 0;
  for (const g of about(w, h.x, h.y, R + 0.3).filter((o) => o.st !== 'yield' && o.stair < 0 && Math.abs(o.x - h.x) < R && Math.abs(o.y - h.y) < 0.8)) { if (q.left <= 0) break; const d = Math.sign(g.x - h.x) || h.f; q.left -= two ? 0.5 : 1; n++; fx(w, 'planked', g.x, g.y - 1.6, d, g.id); knockOut(w, g, false); g.vx = d * 5; if (down(g)) { g.vy = -2; g.y -= 0.02; } }
  if (n) { noise(w, h.x, h.y, 6, 'thud'); if (two) pair(w, 'x.tome', h.x, h.y - 1.4); } if (q.left <= 0) { w.k.plank = null; fx(w, 'planksnap', h.x, h.y - 1.4, h.f); }
}

// ---------------------------------------------------------------- all of it

/** Before they've had their turn. */
export function stepSpoils(w: World) { stepRope(w); sliding(w); stepPlank(w); }
/** And after. */
export function lateSpoils(w: World) { drawn(w); stepGas(w); slid(w); }
