import { amnesia, armed, beamUp, blow, breakPane, clean, clear, clearShot, cutFloor, disarm, down, fair, floored, footing, free, fx, goTo, gripped, halt, has, kill, knockOut, latch, launch, letGo, lightAt, meltdown, more, move, noise, odd, offFlight, openDoor, persuade, pierce, prey, ram, reach, roomAt, say, sleep, soon, stick, stun, surprise, swarm, toAir, under, upright, using, willing, type Guard, type Hero, type Shot, type World } from './sim';
import { nookOf, roomy } from './famous';
import { goat } from './goat';
import { away } from './stow';
import { clamp, segBox } from './geom';
import { harm, things, whole } from './wreck';
import { quarrel } from './wonders';
import { shielded } from './lord';
import { spare } from './powers';
import { carry, PAIRS } from './ups';
import { T } from './tuning';
/** Two powers are more than one power and another power. Everything they get up to together lives here. */
const DT = 1 / 60;
export interface PairS {
  /** Whose go it is: if you're hurt, it was him. */ who: number;
  /** Bullets in your next blast; wounds closed so far; things that have come out of boxes. */ bank: number; meat: number; inside: number;
  /** Seconds left in a meltdown that's still on its way down; till the next man nods off; and when somebody last became a frog. */ core: number; nap: number; hexed: number;
  /** Seconds of running up a wall, and of being on a bee. */ ramp: number; bee: number; /** You're in a wall. */ wall: boolean;
  /** When a stray shock last put a man out. */ flat: number; /** Something's already had its dinner. */ fed: boolean;
  /** What you've left lying there. */ skin: { x: number; y: number; f: number; t: number } | null;
  /** Where your web takes you back to, and what you were doing there. */ yoyo: { x: number; y: number; st: Hero['st']; side: number } | null;
  /** A rocket with you on it. */ ride: { x: number; y: number; ux: number; uy: number; t: number } | null;
  /** The you from before, and everywhere you went. */ lap: { pts: [number, number][]; t: number } | null;
  /** He's going for his gun. */ noon: { id: number; t: number } | null;
  /** Which bit of furniture just spoke. */ psst: { i: number; t: number } | null;
  /** Blades in mid-air, going nowhere till everything starts again. */ air: { x: number; y: number; x2: number; y2: number; ids: number[]; ux: number }[];
  /** Boxes with bees in; and where your blades ended up. */ crates: { x: number; y: number; t: number }[]; blades: { x: number; y: number }[];
}
export const pairs0 = (): PairS => ({ who: -1, bank: 0, meat: 0, inside: 0, core: 0, nap: 1.5, hexed: -9999, ramp: 0, bee: 0, wall: false, flat: -9999, fed: false, skin: null, yoyo: null, ride: null, lap: null, noon: null, psst: null, air: [], crates: [], blades: [] });
export const pairs1 = (x: PairS): PairS => ({ ...x, skin: x.skin && { ...x.skin }, ride: x.ride && { ...x.ride }, lap: x.lap && { ...x.lap }, noon: x.noon && { ...x.noon }, psst: x.psst && { ...x.psst }, crates: x.crates.map((q) => ({ ...q })) });
export const P = { rocket: 13, ride: 2.4, boom: 4.5, reel: 24, bee: 3, thunder: 72, yawn: 1.1, nods: 132, snooze: 30, fence: 1.4, steam: 5, skin: 5, near: 2.2, crate: 0.95 };
/** The two of them have just done something neither of them could. */
export const pair = (w: World, key: string, x: number, y: number) => fx(w, 'pair', x, y, PAIRS.indexOf(key));
/** Everyone this could get to from here, nearest first. */
export const about = (w: World, x: number, y: number, R: number) => w.guards.filter((g) => fair(w, g) && Math.hypot(g.x - x, g.y - y) < R && clear(w, x, y - 0.9, g.x, g.y - 0.9)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
const plain = (g: Guard) => !g.boss && !g.fake && !g.tail;
const cold = (g: Guard) => g.st === 'calm' || g.st === 'curious' || g.st === 'search';
/** A shock from somewhere other than your fingers. It only ever puts out one man at a time. */
export function zap(w: World, g: Guard, x: number, y: number) {
  w.ev.push({ k: 'beam', what: 'bolt', x, y, x2: g.x, y2: g.y - 1 }); fx(w, 'zapped', g.x, g.y - 1, 0, g.id);
  if (has(w, 'volt.out') && w.tick - w.x.flat > 240) { w.x.flat = w.tick; sleep(w, g); } else { stun(g, 3); g.vx = 0; }
}

// ---------------------------------------------------------------- hanging on

const drop = (h: Hero, vx: number, vy: number) => { h.tow = 0; toAir(h); h.vx = vx; h.vy = vy; h.leapt = true; };
const put = (w: World, X: number, Y: number) => { const h = w.hero, d = [0, -0.3, 0.3, -0.6, 0.6].find((k) => free(w, X, Y + k, 1.1)); if (d === undefined) return false; h.x = X; h.y = Y + d; return true; };
/** Something else is doing the travelling. */
export function towed(w: World) {
  const h = w.hero; h.h = 1.1; h.vx = h.vy = 0; h.pipe = -1; h.peak = h.y;
  if (h.tow === 1) { const q = w.x.ride; if (!q || !put(w, q.x - q.ux * 0.9, q.y - q.uy * 0.9 + 0.55)) return drop(h, q ? q.ux * 6 : 0, -2); h.f = Math.sign(q.ux) || h.f; }
  else if (h.tow === 2) { const b = w.ball; h.inv = Math.max(h.inv, 0.5); if (!b || b.ph !== 1 || !put(w, b.x - b.d * 1.3, b.y - 0.4)) return drop(h, b ? b.d * 4 : 0, -3); h.f = b.d; }
  else if (h.tow === 3) { const q = w.hole; h.inv = Math.max(h.inv, 0.3); if (!q) { put(w, h.x, h.y); return drop(h, 0, 0); } h.x = q.x; h.y = q.y + 0.55; }
  else {
    const q = w.x.yoyo; if (!q || h.t > 1.4) { w.x.yoyo = null; return drop(h, 0, 0); } const dx = q.x - h.x, dy = q.y - h.y, d = Math.hypot(dx, dy), s = P.reel * DT;
    if (d > s) { h.x += (dx / d) * s; h.y += (dy / d) * s; if (Math.abs(dx) > 0.2) h.f = Math.sign(dx); return; }
    h.x = q.x; h.y = q.y; h.peak = h.y; h.tow = 0; h.t = 0; w.x.yoyo = null; fx(w, 'yoyoed', h.x, h.y - 0.9); if (q.st === 'hang') stick(h); else if (q.st === 'cling') { toAir(h); latch(w, q.side); } else if (under(w, h.x, h.y + 0.02) && free(w, h.x, h.y - 0.001, 1.7)) Object.assign(h, { st: 'ground', h: 1.7, leapt: false }); else toAir(h);
  }
}
/** It goes where you sent it, and it takes you along until one of you lets go. */
export function hop(w: World, x: number, y: number, ux: number, uy: number) { const h = w.hero; if (h.st === 'stairs') h.stair = -1; w.x.ride = { x: x + ux * 0.9, y: y + uy * 0.9, ux, uy, t: 0 }; if (!clear(w, x, y, w.x.ride.x, w.x.ride.y)) Object.assign(w.x.ride, { x, y }); h.st = 'zip'; h.tow = 1; h.t = 0; h.leapt = true; h.tool = null; pair(w, 'x.ride', x, y); }
function stepRide(w: World) {
  const q = w.x.ride, h = w.hero, B = w.lv.bounds; if (!q) return; q.t += DT; const X = q.x + q.ux * P.rocket * DT, Y = q.y + q.uy * P.rocket * DT; clearShot(w, q.x, q.y, X, Y, q.ux, q.uy);
  if (q.t < P.ride && reach(w, q.x, q.y, X - q.x, Y - q.y) >= 1 && X > B.x0 + 1 && X < B.x1 - 1 && !w.guards.some((g) => fair(w, g) && Math.abs(g.x - X) < 0.45 && Y > g.y - 1.85 && Y < g.y + 0.05)) { q.x = X; q.y = Y; if (w.tick % 14 === 0) noise(w, X, Y, 9, 'whoosh'); return; }
  if (h.tow === 1) { h.tow = 0; drop(h, -q.ux * 4, -4); } const { x, y } = q; w.x.ride = null; blast(w, x, y);
}
/** What a rocket does when it gets there. */
export function blast(w: World, x: number, y: number) { blow(w, x, y, has(w, 'rocket.soft')); if (has(w, 'x.goat')) kid(w, x, y); }
/** And what was in it. */
function kid(w: World, x: number, y: number) {
  for (const [a, b] of [[0, 0], [0, 0.6], [0, -0.6], [-0.7, 0], [0.7, 0], [-0.7, 0.7], [0.7, 0.7]]) { let Y = y + b; if (!free(w, x + a, Y, 1)) continue; for (let n = 0; n < 60 && free(w, x + a, Y + 0.1, 1); n++) Y += 0.1; const p = prey(w, x + a, Y); w.goats = [...w.goats, goat(w.tick * 4 + w.goats.length, x + a, y + b, p ? Math.sign(p.x - x) || 1 : w.hero.f)]; pair(w, 'x.goat', x, y); return; }
}
/** An explosion, and you're dressed for it. */
export function thrown(w: World, x: number, y: number) {
  const h = w.hero, dx = h.x - x, dy = h.y - 0.9 - y, d = Math.hypot(dx, dy) || 1; if (h.st === 'dead' || h.st === 'bound' || h.st === 'stairs' || h.st === 'mantle' || h.mount >= 0 || h.seat >= 0) return; if (h.st === 'pin' || h.st === 'choke') letGo(w); h.inv = Math.max(h.inv, 0.5); h.y -= 0.05; if (!free(w, h.x, h.y, 1.1)) h.y += 0.05; drop(h, (dx / d) * 12, Math.min(-6.5, (dy / d) * 13)); pair(w, 'x.jump', h.x, h.y - 0.9);
}
/** That was the last of the armour, and it isn't going quietly. */
export function eject(w: World, dir: number) {
  const h = w.hero; pair(w, 'x.eject', h.x, h.y - 0.9); fx(w, 'eject', h.x, h.y - 0.9, 3.5); noise(w, h.x, h.y, 22, 'blast'); for (const g of about(w, h.x, h.y, 3.5)) { stun(g, 2.6); g.vx = (Math.sign(g.x - h.x) || 1) * 7; g.excused = false; }
  if (h.st === 'pin' || h.st === 'choke') letGo(w); if (h.st === 'dead' || h.st === 'bound' || h.st === 'stairs' || h.mount >= 0 || h.seat >= 0) { h.inv = 1.2; return; } h.y -= 0.05; if (!free(w, h.x, h.y, 1.1)) h.y += 0.05; drop(h, dir * 11, -7); h.inv = 1.2;
}
/** You've got him by the collar, and he's not enjoying the view. */
function lug(w: World) {
  const h = w.hero, o = w.guards[h.lug]; if (h.lug >= 0) {
    if (!o || o.st !== 'held' || h.st !== 'fly') { h.lug = -1; if (o && o.st === 'held') { stun(o, 1.5); o.vx = h.vx * 0.5; o.vy = Math.max(0, h.vy * 0.5); o.top = o.y; } return; }
    const d = [1, 0.8, 0.6, 0.4, 0.2, 0].find((k) => free(w, h.x, h.y + k, 1 + k * 0.4)) ?? 0; Object.assign(o, { x: h.x, y: h.y + d, top: h.y + d, vx: 0, vy: 0, f: h.f, seen: false, aimT: 0 }); return;
  }
  if (h.st !== 'fly' || w.x.bee > 0 || !has(w, 'x.hand')) return; const g = w.guards.find((q) => fair(w, q) && plain(q) && q.st !== 'yield' && !gripped(q) && Math.abs(q.x - h.x) < 0.65 && h.y > q.y - 2 && h.y - h.h < q.y - 0.3); if (!g) return;
  if (armed(g)) disarm(w, g); offFlight(w, g); clean(g); stun(g, 1); g.st = 'held'; h.lug = g.id; pair(w, 'x.hand', g.x, g.y - 1); fx(w, 'grab', g.x, g.y - 1.2, 0, g.id); say(w, g, ['Put me down!', 'I don\u2019t like heights!', 'Not up!'][(g.id + w.tick) % 3]);
}

// ---------------------------------------------------------------- hitting things that can't hit back

/** Off he goes, stiff as a board or light as a feather, and through anybody in the way. True while he's still going. */
export function skate(w: World, g: Guard): boolean {
  if (g.puck <= 0) return false; g.puck -= DT; g.t = Math.max(g.t, 0.3); g.seen = false; g.moving = false; const up = g.float > 0, fell = g.vy; if (!up) g.vy = Math.min(g.vy + T.gravity * DT, 26); const vx = g.vx, vy = g.vy, v = Math.hypot(vx, vy), m = move(w, g, 1.7, true);
  if (v > 4) for (const o of w.guards) if (o !== g && fair(w, o) && o.stair < 0 && o.puck <= 0 && Math.abs(o.x - g.x) < 0.75 && Math.abs(o.y - g.y) < 1.2 && (o.x - g.x) * vx > -0.2) { fx(w, 'pounce', o.x, o.y - 1, 8, o.id); noise(w, o.x, o.y, 7, 'scuffle'); if (up && o.float > 0) { Object.assign(o, { puck: Math.max(1.2, g.puck), vx, vy }); g.vx = vx * -0.5; } else ram(w, o, vx * 0.7, -4); }
  if (up) { if (m.wall) { g.vx = -vx * 0.92; bump(w, g, Math.sign(vx)); } if (m.floor || m.ceil) { g.vy = -vy * 0.92; bump(w, g, 0); } g.top = g.y; if (g.puck <= 0) { g.puck = 0; g.float = 0; g.top = g.y; ram(w, g, g.vx * 0.4, 2); } return true; }
  if (m.floor) g.vx = Math.sign(vx) * Math.max(0, Math.abs(vx) - 9.5 * DT);
  if (!m.wall && g.puck > 0 && Math.abs(g.vx) > 2.5 && !(m.floor && fell > 6)) { if (w.tick % 5 === 0 && m.floor) fx(w, 'skated', g.x, g.y, Math.sign(vx), g.id); return true; }
  g.puck = 0; if (m.wall) bump(w, g, Math.sign(vx)); fx(w, 'thawed', g.x, g.y - 0.9, 0, g.id); sleep(w, g); g.vx = m.wall ? -vx * 0.12 : vx * 0.3; return true;
}
function bump(w: World, g: Guard, f: number) { fx(w, 'bonk', g.x + f * 0.35, g.y - 1, f || 1); noise(w, g.x, g.y, 7, 'thud'); }
/** Hot meets cold. */
export function steamed(w: World, g: Guard): boolean { if (!has(w, 'x.steam') || g.ice <= 0 || !upright(g)) return false; w.smoke = [...w.smoke, { x: g.x, y: g.y - 1, r: 1.9, t: P.steam, steam: true }]; fx(w, 'steamed', g.x, g.y - 1, 1.9, g.id); noise(w, g.x, g.y, 6, 'hiss'); pair(w, 'x.steam', g.x, g.y - 1); sleep(w, g); g.found = false; return true; }
/** You've stopped. The noise you were making hasn't. */
export function sonic(w: World) {
  const h = w.hero; if (h.st === 'dead' || w.over) return; pair(w, 'x.boom', h.x, h.y - 0.9); fx(w, 'sonic', h.x, h.y - 0.9, P.boom); noise(w, h.x, h.y, 24, 'blast'); for (const g of about(w, h.x, h.y, P.boom)) { stun(g, 2.6); g.vx = (Math.sign(g.x - h.x) || 1) * 7; }
  w.lv.panes.forEach((p, i) => { const X = (p.x0 + p.x1) / 2, Y = (p.y0 + p.y1) / 2; if (w.panes[i].st !== 2 && Math.hypot(X - h.x, Y - h.y + 0.9) < P.boom + 1) breakPane(w, i, X, Y, Math.sign(X - h.x) * 9, -2); }); for (const q of things(w.lv)) if (whole(w, q) && Math.hypot(q.x - h.x, q.y - h.y + 0.9) < 4 && clear(w, h.x, h.y - 0.9, q.x, q.y)) harm(w, q, 2, Math.sign(q.x - h.x) * 6, -3, true);
}
/** The floor's had enough. False if there's nothing under it but the ground. */
export function sinkIn(w: World, R = 1): boolean {
  const h = w.hero, s = w.lv.solids.find((b) => b.k === 'slab' && h.x > b.x0 && h.x < b.x1 && Math.abs(b.y0 - h.y) < 0.2); if (!s || ![R, 0.8, 0.6].some((r) => cutFloor(w, s, h.x - r, h.x + r))) return false;
  fx(w, 'smash', h.x, h.y + 0.15, 1); noise(w, h.x, h.y, 14, 'smash'); toAir(h); h.y += 0.02; h.vy = 5; h.leapt = false; return true;
}

// ---------------------------------------------------------------- calling for things

/** You roared, and something heard. */
export function howl(w: World, l: Guard[]) {
  const h = w.hero; if (has(w, 'x.mouth')) { const p = l.filter((g) => upright(g) && plain(g) && g.st !== 'yield' && g.bees <= 0).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)).slice(0, 2); for (const g of p) { w.ev.push({ k: 'beam', what: 'bees', x: h.x + h.f * 0.2, y: h.y - 1.55, x2: g.x, y2: g.y - 1.2 }); swarm(w, g, Math.sign(g.x - h.x) || 1); } if (p.length) pair(w, 'x.mouth', h.x, h.y - 1.5); }
  if (has(w, 'x.call') && !w.wolf) { const y = h.y, p = h.st === 'ground' ? prey(w, h.x, y) : null; if (p) { const f = Math.sign(p.x - h.x) || 1, d = [2.2, 1.6, 1, 0.5, 0].find((k) => free(w, h.x - f * k, y - 0.05, 1) && under(w, h.x - f * k, y) && clear(w, h.x, y - 0.5, h.x - f * k, y - 0.5)) ?? 0; w.wolf = { x: h.x - f * d, y, f, id: p.id, n: 1, t: 0, haul: -1 }; fx(w, 'wolf', h.x - f * d, y - 0.5, f); pair(w, 'x.call', h.x - f * d, y - 0.5); } }
}
/** The wolf's got a friend. It's after somebody else. */
export function flock(w: World, x: number, y: number, id: number) { if (!has(w, 'x.sheep') || w.goats.some((q) => q.st !== 'lie')) return; const o = w.guards.filter((g) => g.id !== id && fair(w, g) && g.stair < 0 && Math.abs(g.y - y) < 1).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0], f = o ? Math.sign(o.x - x) || 1 : -w.hero.f; w.goats = [...w.goats, goat(w.tick * 4 + w.goats.length, x, y - 0.3, f)]; fx(w, 'herd', x, y - 0.5, f); pair(w, 'x.sheep', x, y - 0.6); }
/** You're out of the box. It isn't empty. */
export function opened(w: World) {
  const h = w.hero; if (h.st === 'dead') return;
  if (has(w, 'x.thisway') && (h.ammo.bees ?? 0) > 0 && under(w, h.x, h.y)) { h.ammo.bees!--; w.x.crates = [...w.x.crates, { x: h.x, y: h.y, t: 0 }]; pair(w, 'x.thisway', h.x, h.y - 0.5); const g = w.guards.filter((o) => fair(w, o) && plain(o) && o.stair < 0 && (o.st === 'calm' || o.st === 'curious') && !gripped(o) && Math.abs(o.y - h.y) < 0.6 && Math.abs(o.x - h.x) < 9 && clear(w, h.x, h.y - 0.5, o.x, o.y - 0.9)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (g) { Object.assign(g, { st: 'curious', job: 'none', t: 0, urge: 0, delay: 0.8, tx: h.x, ty: h.y }); say(w, g, ['Is that for me?', 'Who ordered that?', 'It\u2019s not even my birthday.'][(g.id + w.tick) % 3]); } }
  if (has(w, 'x.inside') && w.x.inside < 2 && !w.over) { w.x.inside++; pair(w, 'x.inside', h.x, h.y - 0.9); surprise(w); }
}
function stepCrates(w: World) {
  for (const q of w.x.crates) { q.t += DT; const g = w.guards.find((o) => fair(w, o) && plain(o) && cold(o) && o.stair < 0 && !gripped(o) && Math.abs(o.x - q.x) < P.crate && Math.abs(o.y - q.y) < 0.6); if (!g || q.t < 0.4) continue; w.x.crates = w.x.crates.filter((o) => o !== q); fx(w, 'opened', q.x, q.y - 0.4, 0, g.id); noise(w, q.x, q.y, 5, 'clatter', g.id); swarm(w, g, Math.sign(g.x - q.x) || 1); return; }
}

// ---------------------------------------------------------------- talk

/** Whatever you've just made say something. */
export function threw(w: World, x: number, y: number) {
  const h = w.hero; if (has(w, 'x.words') && (h.ammo.mind ?? 0) > 0) { const g = mouth(w, x, y), o = g && beside(w, g); if (g && o) { h.ammo.mind!--; o.grudge = g.id; o.sulk = 6; g.f = Math.sign(o.x - g.x) || g.f; g.waitT = Math.max(g.waitT, 3); pair(w, 'x.words', g.x, g.y - 1.6); say(w, g, ['I had your sandwich.', 'Is that a wig?', 'Your team\u2019s rubbish.', 'I\u2019ve met your sister.'][(g.id + w.tick) % 4]); return; } }
  if (has(w, 'x.psst') && (h.ammo.peek ?? 0) > 0) { const q = speaking(w, x, y); if (q) { h.ammo.peek!--; w.x.psst = { i: q.i, t: 9 }; pair(w, 'x.psst', q.x, q.y); fx(w, 'judder', q.x, q.y, q.i); } }
}
/** Whose mouth it would come out of. */
export const mouth = (w: World, x: number, y: number) => w.guards.filter((g) => fair(w, g) && plain(g) && g.stair < 0 && !gripped(g) && g.st !== 'stun' && Math.abs(g.x - x) < 0.8 && y > g.y - 2.3 && y < g.y + 0.2).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
/** And who'd take it badly. */
export const beside = (w: World, g: Guard) => w.guards.filter((o) => o !== g && fair(w, o) && plain(o) && !o.cop && o.stair < 0 && !gripped(o) && o.st !== 'stun' && o.st !== 'yield' && Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < 4.5 && clear(w, o.x, o.y - 1.4, g.x, g.y - 1.4)).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0] ?? null;
/** The furniture there, if it's big enough to be hiding anything. */
export const speaking = (w: World, x: number, y: number) => things(w.lv).filter((q) => roomy(w, q) && x > q.x0 - 0.3 && x < q.x1 + 0.3 && y > q.y0 - 0.6 && y < q.y1 + 0.3 && !w.guards.some((g) => g.nook === q.i)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
/** Things a man has on his mind that aren't you. True if that's all he's doing. */
export function settle(w: World, g: Guard): boolean {
  if (g.yawn > 0) { g.vx = 0; g.moving = false; g.seen = false; g.yawn -= DT; if (g.yawn <= 0) { g.yawn = 0; sleep(w, g); if (g.st === 'ko') { g.nap = P.snooze; g.found = false; fx(w, 'nodded', g.x, g.y - 0.4, 0, g.id); } } return true; }
  if (g.grudge >= 0) {
    const o = w.guards[g.grudge]; if (!o || !upright(o) || gripped(o) || g.sulk <= 0 || o.stair >= 0) { g.grudge = -1; g.sulk = 0; return false; } g.seen = false; g.aimT = 0; g.f = Math.sign(o.x - g.x) || g.f; if (g.sulk > 5.1) { g.vx = 0; g.moving = false; return true; } o.waitT = Math.max(o.waitT, 0.5); o.vx = 0;
    if (goTo(w, g, o.x, o.y, T.guardRun, 0.85)) { fx(w, 'gswing', g.x, g.y - 1.3, g.f, g.id); fx(w, 'punch', o.x, o.y - 1.5, 1, o.id); noise(w, o.x, o.y, 5, 'scuffle', o.id); floored(w, o); o.vx = g.f * 4; g.grudge = -1; g.sulk = 0; Object.assign(g, { st: 'calm', t: 0, urge: 0, job: 'none', waitT: 2.5, wary: 0, aware: 0 }); } return true;
  }
  if (g.agog > 0 && w.x.skin) { const q = w.x.skin; g.seen = false; g.aimT = 0; g.f = Math.sign(q.x - g.x) || g.f; goTo(w, g, q.x, q.y, T.guardWalk * 1.4, 1.2); return true; }
  return false;
}
/** He's looking straight at you, and he doesn't care. */
export function passes(w: World, g: Guard): boolean {
  const h = w.hero; if (g.agog > 0 || h.tow === 3 || (g.job === 'tea' && !!w.truce && has(w, 'x.break'))) return true; if (g.sulk > 0 || (g.seen && (g.st === 'fight' || g.st === 'threat'))) return false; if (h.seat >= 0 && has(w, 'x.manager')) return true; return has(w, 'x.sparky') && !odd(h) && dead(w);
}
/** There's no power where you are, and somebody ought to be seeing to it. */
export const dead = (w: World) => { const i = roomAt(w.lv, w.hero.x, w.hero.y - 0.9); return i >= 0 && w.blown[i] > 0; };

// ---------------------------------------------------------------- all the time

/** Too fast for a wall to do anything about. */
export const tunnelling = (w: World) => { const h = w.hero; return h.haste > 0 && has(w, 'x.tunnel') && (Math.abs(h.vx) > 7 || !free(w, h.x, h.y - 0.001, 1)); };
/** It wore off with you still in the wall. The nearest side will do. */
export function pop(w: World) { const h = w.hero; if (free(w, h.x, h.y - 0.001, 1)) return; for (let d = 0.1; d < 1.6; d += 0.1) for (const s of [h.f, -h.f]) if (free(w, h.x + s * d, h.y - 0.001, 1)) { h.x = h.px = h.x + s * d; return; } }
/** Mind out. */
function derby(w: World) { const h = w.hero; if (!h.box || !has(w, 'x.derby') || Math.abs(h.vx) < 4) return; const g = w.guards.find((o) => fair(w, o) && o.stair < 0 && o.st !== 'yield' && !(o.st === 'stun' && o.t > 0.8) && Math.abs(o.y - h.y) < 0.7 && Math.abs(o.x - h.x) < 0.8 && (o.x - h.x) * h.vx > -0.1); if (!g) return; fx(w, 'pounce', g.x, g.y - 0.6, 6, g.id); noise(w, g.x, g.y, 6, 'scuffle'); stun(g, 2.2); g.vx = h.vx * 0.7; h.vx *= 0.5; pair(w, 'x.derby', h.x, h.y - 0.5); }
export function stepPairs(w: World) {
  const x = w.x, h = w.hero; x.who = -1; if (h.sham <= 0) x.fed = false; if (x.bee > 0 && ((x.bee -= DT) <= 0 || h.st !== 'fly' || h.tiny <= 0)) { x.bee = 0; if (h.st === 'fly') { toAir(h); h.leapt = false; } } if (x.ramp > 0) x.ramp -= DT; if (x.core > 0) x.core = Math.max(0, x.core - DT); if (h.haste > 0 && has(w, 'x.tunnel')) { const y = !free(w, h.x, h.y - 0.001, 1); if (y !== x.wall) { x.wall = y; fx(w, 'phase', h.x, h.y - 0.9); if (y) pair(w, 'x.tunnel', h.x, h.y - 0.9); } } else x.wall = false; stepRide(w); lug(w);
  if (w.charge?.on !== undefined) { const g = w.guards[w.charge.on]; w.charge = g && g.x > -800 && g.gone <= 0 ? { x: g.x, y: g.y - (upright(g) ? 1.1 : 0.3), on: g.id } : { x: w.charge.x, y: w.charge.y }; }
  if (h.field > 0 && has(w, 'x.fence')) for (const g of w.guards) if (fair(w, g) && g.st !== 'yield' && !(g.st === 'stun' && g.t > 1) && Math.abs(g.x - h.x) < P.fence && Math.abs(g.y - h.y) < 1.3) { zap(w, g, h.x + Math.sign(g.x - h.x) * 0.7, h.y - 1); g.vx = (Math.sign(g.x - h.x) || 1) * 5; pair(w, 'x.fence', g.x, g.y - 1); }
  if (has(w, 'x.thunder') && w.tick % P.thunder === 0) for (const p of w.smoke) if (!p.steam && !p.dust) { const g = w.guards.find((o) => fair(w, o) && o.st !== 'yield' && !(o.st === 'stun' && o.t > 0.6) && Math.hypot(o.x - p.x, o.y - 0.9 - p.y) < p.r + 0.3); if (g) { zap(w, g, p.x + (g.x - p.x) * 0.3, p.y - p.r * 0.7); pair(w, 'x.thunder', g.x, g.y - 1); noise(w, p.x, p.y, 6, 'zap'); } }
  if (has(w, 'x.catch') && w.tick - x.hexed < T.hexTime * 60) for (const g of w.guards) if (g.frog <= 0 && fair(w, g) && plain(g) && g.st !== 'yield' && g.stair < 0) { const o = w.guards.find((q) => q !== g && q.frog > 0 && Math.abs(q.x - g.x) < 1 && Math.abs(q.y - g.y) < 0.8); if (!o) continue; clean(g); g.duel = 0; const t = T.hexTime - (w.tick - x.hexed) / 60; stun(g, t); g.frog = t; g.vx = 0; fx(w, 'hexed', g.x, g.y - 0.9, 0, g.id); pair(w, 'x.catch', g.x, g.y - 0.9); break; }
  if (h.hush > 0 && has(w, 'x.nap') && !w.over && (x.nap -= DT) <= 0) { x.nap = P.nods / 60; const g = w.guards.filter((o) => fair(w, o) && plain(o) && !o.cop && cold(o) && !gripped(o) && o.stair < 0 && o.yawn <= 0 && o.fan <= 0 && lightAt(w, o.x, o.y) === 'dark' && Math.hypot(o.x - h.x, (o.y - h.y) * 1.5) < 14).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (g) { g.yawn = P.yawn; g.job = 'none'; pair(w, 'x.nap', g.x, g.y - 1.6); fx(w, 'yawned', g.x, g.y - 1.7, 0, g.id); say(w, g, ['Long shift.', '*yawn*', 'Just resting my eyes.'][(g.id + w.tick) % 3]); } }
  if (x.psst) { const q = nookOf(w, x.psst.i); if (!q || !whole(w, q) || (x.psst.t -= DT) <= 0) x.psst = null; else { const g = w.guards.find((o) => fair(w, o) && plain(o) && cold(o) && !gripped(o) && o.stair < 0 && Math.abs(o.y - q.y1) < 0.5 && Math.abs(o.x - clamp(o.x, q.x0, q.x1)) < 0.75); if (g) { x.psst = null; if (armed(g)) disarm(w, g); sleep(w, g); fx(w, 'grabbed', g.x, g.y - 1.1, Math.sign(q.x - g.x) || 1, g.id); noise(w, q.x, q.y1, 3, 'scuffle'); if (g.st === 'ko') { Object.assign(g, { nook: q.i, tied: true, found: true, x: q.x, y: q.y1, vx: 0, vy: 0 }); fx(w, 'stuffed', q.x, q.y1 - 0.8, g.f, g.id); } } } }
  if (x.skin && (x.skin.t -= DT) <= 0) { x.skin = null; const g = w.guards.find((o) => o.agog > 0 && upright(o)); if (g) say(w, g, 'There\u2019s nobody in it.'); for (const o of w.guards) if (o.agog > 0) { o.agog = 0; if (upright(o) && cold(o)) Object.assign(o, { st: 'search', t: 0, urge: 0, delay: 1 }); } }
  for (const g of w.guards) { if (g.agog > 0) g.agog -= DT; if (g.sulk > 0) g.sulk -= DT; if (g.yawn > 0 && !cold(g)) g.yawn = 0; }
  if (x.crates.length) stepCrates(w); bang(w); derby(w);
  { const p = w.pal; if (p && p.st === 'dead' && !w.dying && has(w, 'x.rest') && p.t > 1.4 && under(w, p.x, p.y + 0.05)) { Object.assign(p, { st: 'up', hp: 1, hurt: 1, undead: true, path: [], t: 0, vx: 0, vy: 0 }); fx(w, 'rise', p.x, p.y - 0.6); pair(w, 'x.rest', p.x, p.y - 0.8); } }
}

// ---------------------------------------------------------------- things thrown, and things coming back

/** Are you in the smoke? */
export const smoky = (w: World, x: number, y: number) => w.smoke.some((p) => !p.dust && Math.hypot(x - p.x, y - p.y) < p.r);
/** Where that one ended up. */
export function landed(w: World, s: Shot, ids: number[]) { if (!has(w, 'x.return')) return; const g = w.guards[ids[0]]; w.x.blades = [...w.x.blades, g ? { x: g.x, y: g.y - 1.2 } : { x: s.x2, y: s.y2 }]; }
/** The ones that could get back to you. */
export const loose = (w: World) => { const h = w.hero, x = h.x, y = h.y - 1.1; return !has(w, 'x.return') ? [] : w.x.blades.filter((q) => { const d = Math.hypot(q.x - x, q.y - y) || 1; return d < 13 && clear(w, q.x + ((x - q.x) / d) * 0.12, q.y + ((y - q.y) / d) * 0.12, x, y); }); };
/** Back they come, by the shortest way. */
export function reclaim(w: World) {
  const h = w.hero, x = h.x, y = h.y - 1.1, l = loose(w), full = carry('blade', w.ups) + spare(w.titles); if (!l.length) return; w.x.blades = w.x.blades.filter((q) => !l.includes(q)); h.ammo.blade = Math.min(full, (h.ammo.blade ?? 0) + l.length); pair(w, 'x.return', x, y); l.forEach((q, i) => w.ev.push({ k: 'beam', what: 'blade', x: q.x, y: q.y, x2: x, y2: y, late: i * 0.07 }));
  for (const g of w.guards) if (fair(w, g) && g.st !== 'yield' && l.some((q) => segBox(q.x, q.y, x - q.x, y - q.y, { x0: g.x - 0.35, x1: g.x + 0.35, y0: g.y - 1.8, y1: g.y }) <= 1)) cutDown(w, g, Math.sign(x - g.x) || 1);
}
const cutDown = (w: World, g: Guard, f: number) => { fx(w, 'punch', g.x, g.y - 1.2, 1, g.id); g.vx = f * 2; if (has(w, 'blade.edge')) kill(w, g, 'kill'); else knockOut(w, g, true); };
/** You let go of it. It stays where it is. */
export function hung(w: World, s: Shot, ids: number[], ux: number) { const h = w.hero, g = w.guards[ids[0]]; h.wait.blade = 0.14; if (h.st !== 'cling' && Math.abs(ux) > 0.1) h.f = Math.sign(ux); w.x.air = [...w.x.air, { x: s.x, y: s.y, x2: g ? g.x : s.x2, y2: g ? g.y - 1.2 : s.y2, ids: ids.slice(), ux }]; fx(w, 'blade', s.x, s.y); if (w.x.air.length === 1) pair(w, 'x.hang', s.x, s.y); }
/** And everything carries on. */
export function release(w: World) {
  const l = w.x.air; if (!l.length) return; w.x.air = []; noise(w, w.hero.x, w.hero.y, 2, 'click');
  for (const q of l) { w.ev.push({ k: 'beam', what: 'blade', x: q.x, y: q.y, x2: q.x2, y2: q.y2 }); for (const i of q.ids) { const g = w.guards[i]; if (!g || !fair(w, g)) continue; if (g.ice > 0 || cold(g) || g.st === 'yield' || has(w, 'blade.edge')) cutDown(w, g, Math.sign(q.ux) || 1); else { fx(w, 'punch', g.x, g.y - 1.2, 1, g.id); more(g, T.bladeStun); } } }
}
/** Bombs away. */
export function strafe(w: World) {
  const h = w.hero; if (!has(w, 'x.strafe') || !h.ammo.blade || (h.wait.blade ?? 0) > 0) return; const g = w.guards.filter((o) => fair(w, o) && o.st !== 'yield' && Math.abs(o.x - h.x) < 0.5 && o.y > h.y + 0.4 && o.y - h.y < 9 && clear(w, h.x, h.y - 0.2, o.x, o.y - 1.6)).sort((a, b) => a.y - b.y)[0]; if (!g) return;
  h.ammo.blade--; h.wait.blade = 0.3; w.ev.push({ k: 'beam', what: 'blade', x: h.x, y: h.y - 0.4, x2: g.x, y2: g.y - 1.6 }); using(w, 'blade'); pair(w, 'x.strafe', h.x, h.y - 0.6); landed(w, { x: h.x, y: h.y, x2: g.x, y2: g.y, guard: g.id } as Shot, [g.id]); cutDown(w, g, h.f);
}
/** He's within reach, and he's up for it. */
export const handy = (w: World) => { const p = w.pal, h = w.hero; return has(w, 'x.fast') && !!p && p.st === 'up' && Math.hypot(p.x - h.x, p.y - h.y) < 3 && h.st !== 'fly'; };
/** Off he goes. */
export function pitch(w: World, s: Shot, ux: number, uy: number) {
  const h = w.hero, p = w.pal!, g = w.guards[s.guard]; h.tool = null; fx(w, 'toss', s.x, s.y); pierce(w, s, ux, uy); w.ev.push({ k: 'beam', what: 'toss', x: s.x, y: s.y, x2: s.x2, y2: s.y2, thing: 'sidekick' }); noise(w, s.x2, s.y2, 6, 'scuffle'); pair(w, 'x.fast', s.x, s.y);
  const x = [0.5, 0.8, 1.2].map((d) => s.x2 - ux * d).find((X) => free(w, X, s.y2 + 0.6, 1.2)) ?? h.x, y = free(w, x, s.y2 + 0.6, 1.2) ? s.y2 + 0.6 : h.y; Object.assign(p, { x, px: x, y, py: y, vx: 0, vy: 0, path: [], on: -1, as: 'ground', hold: false, t: 0, flew: 0.5, f: Math.sign(ux) || p.f });
  if (g && upright(g) && !g.risen && !shielded(w, g)) { fx(w, 'pounce', g.x, g.y - 1, 9, g.id); knockOut(w, g, true); if (down(g)) { g.vx = ux * 6; g.vy = -2.5; g.y -= 0.02; g.flung = 0.7; } } else if (g && upright(g)) knockOut(w, g, false);
}

// ---------------------------------------------------------------- one thing and then the other

/** Whoever was standing too close. */
export function crackle(w: World) { const h = w.hero, l = about(w, h.x, h.y, P.near).filter((g) => g.st !== 'yield'); for (const g of l) zap(w, g, h.x, h.y - 1); if (l.length) pair(w, 'x.static', h.x, h.y - 0.9); }
/** He'd been thinking the same. */
export function clockOff(w: World, g: Guard) { const o = w.guards.filter((q) => q !== g && willing(w, q) && Math.hypot(q.x - g.x, q.y - g.y) < 8).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; if (!o) return; persuade(w, o); pair(w, 'x.shift', o.x, o.y - 1.4); say(w, o, ['Me too.', 'Wait for me.', 'I\u2019ll get my coat.'][(o.id + w.tick) % 3]); }
/** Both of you, hands by your sides. */
export function noon(w: World, g: Guard) { const h = w.hero; stun(g, 1.7); g.vx = 0; g.f = Math.sign(h.x - g.x) || g.f; w.x.noon = { id: g.id, t: 0.95 }; pair(w, 'x.noon', h.x, h.y - 1); fx(w, 'noon', (g.x + h.x) / 2, h.y - 1.5, 0, g.id); say(w, g, 'Draw.'); }
function bang(w: World) {
  const q = w.x.noon, h = w.hero; if (!q || (q.t -= DT) > 0) return; w.x.noon = null; const g = w.guards[q.id]; if (!g || !upright(g) || h.st === 'dead' || w.over) return; const x = h.x, y = h.y - h.h * 0.74, X = g.x, Y = g.y - 1.25, d = Math.hypot(X - x, Y - y) || 1, ux = (X - x) / d, uy = (Y - y) / d; if (h.st !== 'cling') h.f = Math.sign(ux) || h.f;
  clearShot(w, x, y, X, Y, ux, uy); w.ev.push({ k: 'shot', x: x + ux * 0.6, y: y + uy * 0.6, x2: X, y2: Y, g: -1, hit: true }); fx(w, 'quick', h.x, h.y - 1.2); w.stats.fired++; noise(w, h.x, h.y, 30, 'shot'); if (has(w, 'quick.wing')) { if (armed(g)) disarm(w, g); stun(g, 4); fx(w, 'pinged', X, Y, 0, g.id); } else { g.vx = ux * 3; kill(w, g, 'shotdead'); }
  for (const o of w.guards) if (o !== g && o.watch > 0) { o.watch = 0; if (armed(o)) { fx(w, 'laid', o.x, o.y - 0.9, 0, o.id); disarm(w, o); } if (o.st === 'stun') soon(o, 1); }
}
/** Straight into the wardrobe, without opening it. */
export function tuckIn(w: World, i: number) { const h = w.hero, q = nookOf(w, i)!; h.ammo.peek!--; h.wait.shadow = T.shadowWait; halt(h); Object.assign(h, { x: q.x, px: q.x, y: q.y1, py: q.y1, peak: q.y1, vx: 0, vy: 0, st: 'ground', h: 1.7, pipe: -1, leapt: false, tool: null, gun: false, box: false, nook: i, nookT: 0, nookG: -1 }); fx(w, 'shadow', q.x, q.y1 - 0.8); fx(w, 'peek', q.x, q.y1 - 0.6, 1); pair(w, 'x.bed', q.x, q.y1 - 0.8); }
/** That was meant for you. */
export function dolled(w: World): boolean {
  const h = w.hero, g = !has(w, 'x.doll') ? null : w.guards.filter((o) => o.bond > 0 && fair(w, o)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (!g) return false;
  h.inv = 0.9; w.ev.push({ k: 'beam', what: 'link', x: h.x, y: h.y - 1, x2: g.x, y2: g.y - 1 }); fx(w, 'punch', g.x, g.y - 1.3, 1, g.id); pair(w, 'x.doll', h.x, h.y - 1); say(w, g, 'Ow! What?'); knockOut(w, g, true); return true;
}
/** Your skin can take it. What's underneath took it personally. */
export function touchy(w: World) {
  const h = w.hero, g = w.guards[w.x.who]; if (!has(w, 'x.bite') || !g || h.bite >= 0 || !fair(w, g) || !plain(g) || g.nook !== -1 || Math.hypot(g.x - h.x, g.y - h.y) > 14 || !clear(w, h.x, h.y - 1, g.x, g.y - 0.9)) return;
  h.goo = Math.max(h.goo, 1); h.gooN = Math.max(h.gooN, 1); h.bite = g.id; h.biteT = 0; if (g.stair >= 0) offFlight(w, g, 1); clean(g); stun(g, 1.2); g.vx = 0; fx(w, 'lick', h.x, h.y - 1.3, Math.sign(g.x - h.x) || 1, g.id); pair(w, 'x.bite', h.x, h.y - 1.2);
}
/** Somebody else fancies his chances. */
export function nextUp(w: World, g: Guard): boolean {
  const h = w.hero, l = w.guards.filter((o) => o !== g && o.watch > 0 && o.st === 'stun' && fair(w, o) && !gripped(o)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)), o = l[0]; if (!has(w, 'x.next') || has(w, 'duel.win') || !o) return false;
  for (const q of l) { stun(q, T.duelTime); q.watch = T.duelTime; } o.watch = 0; if (armed(o)) { fx(w, 'laid', o.x, o.y - 0.9, 0, o.id); disarm(w, o); } Object.assign(o, { st: 'fight', t: 0, aware: 1, cd: 0.8, lx: h.x, ly: h.y, duel: T.duelTime }); fx(w, 'duel', o.x, o.y - 1.2, 0, o.id); pair(w, 'x.next', o.x, o.y - 1.4); say(w, o, ['Hold my jacket.', 'My turn.', 'Right. Me, then.'][(o.id + w.tick) % 3]); return true;
}
/** It's that sort of weather. */
export function sharknado(w: World, f: number) {
  const h = w.hero, g = w.guards.filter((o) => fair(w, o) && plain(o) && o.nook === -1 && o.stair < 0 && Math.abs(o.y - h.y) < 1.6 && (o.x - h.x) * f > 0 && Math.abs(o.x - h.x) < T.huffReach && clear(w, h.x, h.y - 1, o.x, o.y - 1)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (!g) return;
  fx(w, 'sharked', g.x, g.y - 1, f, g.id); pair(w, 'x.nado', h.x + f * 0.5, h.y - 1.2); if (has(w, 'shark.veg')) { knockOut(w, g, true); if (down(g)) launch(g, f * 14, -6); return; } kill(w, g, 'eaten'); if (g.st === 'dead') { fx(w, 'boots', g.x, g.y, 0, g.id); away(g); }
}
/** Straight up out of the puddle. */
export function deep(w: World, q: World['wet'][0], g: Guard) { q.fed = true; w.traps = [...w.traps, { x: q.x, y: q.y, t: 0, n: 0, ids: [g.id], hosts: [], ate: [], pool: true }]; g.x = q.x + clamp(g.x - q.x, -0.4, 0.4); stun(g, 2); g.vx = 0; pair(w, 'x.deep', q.x, q.y - 0.3); say(w, g, 'Is that a fin?'); }
/** Curiosity. */
export function bait(w: World, g: Guard): boolean { if (!has(w, 'x.bait') || w.x.fed || !plain(g) || g.nook !== -1) return false; w.x.fed = true; w.traps = [...w.traps, { x: g.x, y: g.y, t: 0, n: 0, ids: [g.id], hosts: [], ate: [] }]; stun(g, 2); g.vx = 0; pair(w, 'x.bait', g.x, g.y - 0.3); return true; }
/** One of them walks out of it. It isn't one of them. */
export function dressed(w: World, ids: number[]) { const h = w.hero, l = ids.map((i) => w.guards[i]).filter((g) => down(g) && !g.cop && g.x > -800), g = l[l.length - 1]; if (!g || !has(w, 'x.change') || h.giant > 0 || h.st === 'dead') return; h.guise = T.guiseTime; h.clip = false; h.garb = g.id; g.robbed = true; h.gun = false; fx(w, 'guise', h.x, h.y - 0.9, 0, g.id); pair(w, 'x.change', h.x, h.y - 0.9); }
/** You're there. So somebody has to be here. */
export function trade(w: World, x: number, y: number) {
  const h = w.hero; if (!has(w, 'x.trade') || !free(w, x, y - 0.001, 1.2)) return; const g = w.guards.filter((o) => fair(w, o) && plain(o) && o.stair < 0 && !gripped(o) && Math.abs(o.y - h.y) < 1 && Math.abs(o.x - h.x) < 6).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (!g) return;
  fx(w, 'swapped', g.x, g.y - 1); Object.assign(g, { x, px: x, y, py: y, top: y, vx: 0, vy: 0, seen: false }); fx(w, 'swapped', x, y - 1, 0, g.id); pair(w, 'x.trade', h.x, h.y - 0.9); if (has(w, 'swap.daze')) sleep(w, g); else stun(g, 2.4);
}
/** You get up. Most of you, anyway. */
export function shed(w: World) { const h = w.hero; if (!has(w, 'x.shed')) return; let n = 0; for (const g of w.guards) if (fair(w, g) && plain(g) && g.st !== 'yield' && g.st !== 'stun' && g.stair < 0 && Math.abs(g.y - h.y) < 0.8 && Math.abs(g.x - h.x) < T.shamReach && !(g.seen && g.st === 'fight')) { Object.assign(g, { agog: P.skin, st: 'curious', job: 'none', t: 0, tx: h.x, ty: h.y, delay: 0, aware: 0, aimT: 0, seen: false }); n++; } if (!n) return; w.x.skin = { x: h.x, y: h.y, f: h.f, t: P.skin }; pair(w, 'x.shed', h.x, h.y - 0.3); }
/** He won't be needing that. */
export function nick(w: World) { const h = w.hero; if (!has(w, 'x.fingers')) return; for (const g of w.guards) if (armed(g) && fair(w, g) && Math.abs(g.x - h.x) < 0.85 && Math.abs(g.y - h.y) < 1) { w.ev.push({ k: 'beam', what: 'gun', x: g.x, y: g.y - 1.1, x2: h.x, y2: h.y - 0.6 }); disarm(w, g); g.cd = Math.max(g.cd, 0.6); pair(w, 'x.fingers', g.x, g.y - 1.1); } }
/** One clean hit on a man who can't duck. True if he's off. */
export function punt(w: World, g: Guard, f: number): boolean {
  if (g.ice > 0 && has(w, 'x.slap')) { Object.assign(g, { puck: 2.6, vx: f * 16, vy: -1 }); stun(g, 3); fx(w, 'slapshot', g.x, g.y - 1, f, g.id); pair(w, 'x.slap', g.x, g.y - 1); noise(w, g.x, g.y, 9, 'clang'); return true; }
  if (g.float > 0 && has(w, 'x.hockey')) { Object.assign(g, { puck: 3.4, vx: f * 11, vy: -5.5 }); g.float = Math.max(g.float, 4); stun(g, 4); fx(w, 'pounce', g.x, g.y - 1, 12, g.id); pair(w, 'x.hockey', g.x, g.y - 1); noise(w, g.x, g.y, 7, 'thud'); return true; } return false;
}
/** Through the ceiling, and you with it. */
export function gnaw(w: World): boolean { const h = w.hero; if (h.st !== 'hang' || !has(w, 'x.wood')) return false; const s = w.lv.solids.find((b) => b.k === 'slab' && h.x > b.x0 && h.x < b.x1 && Math.abs(b.y1 - (h.y - 1.1)) < 0.3); if (!s || ![0.85, 0.65].some((r) => cutFloor(w, s, h.x - r, h.x + r))) return false; fx(w, 'smash', h.x, (s.y0 + s.y1) / 2, 1); noise(w, h.x, h.y, 12, 'smash'); for (const g of w.guards) if (fair(w, g) && g.stair < 0 && Math.abs(g.y - s.y0) < 0.3 && Math.abs(g.x - h.x) < 0.9) ram(w, g, Math.sign(g.x - h.x) * 4, -8); toAir(h); h.vy = -8.8; h.up = w.holes.length; h.leapt = true; pair(w, 'x.wood', h.x, h.y - 1); return true; }
/** He's no use to you empty. */
export function refill(w: World, g: Guard): boolean { if (!has(w, 'x.waste') || !plain(g) || g.x < -800 || !down(g)) return false; const x = footing(w, g); if (x === undefined) return false; if (g.st === 'dead') { g.risen = true; } else g.sapped = true; g.x = g.px = x; g.tied = false; g.found = true; clean(g); stun(g, 0); g.mind = has(w, 'raise.long') ? 90 : T.raiseTime; g.cd = 0.9; g.top = g.y; g.bond = 0; fx(w, 'rise', g.x, g.y - 1, 0, g.id); pair(w, 'x.waste', g.x, g.y - 1); return true; }
/** Smile. */
export function snap(w: World, g: Guard) { const q = w.drone!; fx(w, 'snap', q.x, q.y, 0, g.id); q.cd = 3.4; const l = about(w, g.x, g.y, 4.5).filter((o) => o !== g && o.st !== 'yield'); for (const o of l) { stun(o, 1.7); if (has(w, 'bang.guns') && armed(o)) disarm(w, o); } if (l.length) pair(w, 'x.paps', q.x, q.y); }
/** Pointing at the one thing sure to start something. */
export function stir(w: World) { const h = w.hero, l = w.guards.filter((g) => fair(w, g) && plain(g) && !g.cop && g.stair < 0 && !gripped(g) && g.row <= 0 && g.st !== 'yield' && g.st !== 'threat' && Math.abs(g.y - h.y) < 1.6 && Math.abs(g.x - h.x) < T.lookReach).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)), a = l[0], g = a && l.find((o) => o !== a && Math.abs(o.y - a.y) < 0.5 && Math.abs(o.x - a.x) < 9 && clear(w, a.x, a.y - 1, o.x, o.y - 1)); if (!a || !g || !has(w, 'x.look')) return; quarrel(w, a, g, ['It\u2019s a bird.', 'It\u2019s a plane.']); pair(w, 'x.look', (a.x + g.x) / 2, a.y - 1.6); }

// ---------------------------------------------------------------- the rest of it

/** You've come out of the box, and you've never been here before. */
export function changed(w: World) {
  const h = w.hero; if (h.st === 'dead') return; if (has(w, 'x.secret')) { const l = w.guards.filter((g) => fair(w, g) && !g.cop && !gripped(g) && g.st !== 'yield' && g.st !== 'stun' && (g.st !== 'calm' || g.wary > 0 || g.aware > 0)); if (l.length) { amnesia(w, l); pair(w, 'x.secret', h.x, h.y - 1.4); } }
  if (has(w, 'x.home')) { const g = w.guards.filter((o) => fair(w, o) && plain(o) && !gripped(o) && o.st !== 'yield' && Math.hypot(o.x - h.x, (o.y - h.y) * 1.5) < 14).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (g) { offFlight(w, g); fx(w, 'abduct', g.x, g.y - 1); beamUp(g); pair(w, 'x.home', g.x, g.y - 1); } }
}
/** Down it goes, and down you go after it. */
export function fallout(w: World) { meltdown(w, 2.2); if (!sinkIn(w)) w.x.core = 0; }
/** It's wearing the charge. */
export const parcelled = (w: World) => has(w, 'x.parcel') && !!w.decoy && (w.hero.ammo.bomb ?? 0) > 0;
/** Who'll be carrying it. */
export const sticksTo = (w: World): Guard | null => { const h = w.hero; return about(w, h.x, h.y, 6).find((g) => g.st !== 'yield' && !gripped(g)) ?? null; };
/** Run for it. It's all in the wrists. */
export function leadOn(w: World, d: NonNullable<World['decoy']>) {
  if (d.hop && d.hop > 0) { d.hop -= DT; const x = d.x + d.f * 5.4 * DT; if (free(w, x, d.y - 0.01, 0.9)) d.x = x; const k = 1 - Math.max(0, d.hop) / 0.62; d.y = d.y0! - Math.sin(Math.PI * k) * 2; if (d.hop <= 0) { d.hop = 0; d.y = d.y0!; } return; }
  const g = w.guards.filter((o) => upright(o) && o.stair < 0 && o.st !== 'stun' && o.st !== 'yield' && Math.abs(o.y - d.y) < 0.8 && Math.abs(o.x - d.x) < 6.5).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0]; if (!g) return; if (d.y0 === undefined) { d.y0 = d.y; pair(w, 'x.strings', d.x, d.y - 1.9); }
  d.f = Math.sign(d.x - g.x) || d.f; const x = d.x + d.f * 3.7 * DT; w.lv.doors.forEach((q, i) => { if (!w.doors[i].open && Math.abs(q.y - d.y) < 0.6 && (q.x - d.x) * d.f > 0 && Math.abs(q.x - d.x) < 0.7) openDoor(w, i, d.f, 3); });
  if (free(w, x + d.f * 0.2, d.y - 0.01, 1.6) && under(w, x, d.y)) d.x = x; else if (Math.abs(g.x - d.x) < 1.7) { d.f = -d.f; d.hop = 0.62; d.y0 = d.y; fx(w, 'yanked', d.x, d.y - 1, d.f, g.id); } // nowhere left to run, so over his head
}
/** Furniture your mind could get a grip on. */
export const movable = (w: World) => things(w.lv).filter((q) => whole(w, q) && q.k !== 'lamp');
/** Whoever it would hit, if you threw it. */
export const target = (w: World, q: { x: number; y1: number }) => w.guards.filter((o) => fair(w, o) && o.stair < 0 && o.st !== 'yield' && Math.abs(o.y - q.y1) < 1 && Math.abs(o.x - q.x) > 0.3 && Math.abs(o.x - q.x) < 9 && clear(w, q.x, o.y - 1, o.x, o.y - 1)).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0] ?? null;
export function heft(w: World, i: number) {
  const h = w.hero, q = things(w.lv).find((o) => o.i === i); if (!q) return; const g = target(w, q), f = g ? Math.sign(g.x - q.x) || 1 : Math.sign(q.x - h.x) || 1; fx(w, 'hurled', q.x, q.y1 - 0.9, i, g ? g.id : undefined); harm(w, q, 9, f * 13, -5, true); if (!g) return;
  pair(w, 'x.moving', q.x, q.y1 - 0.9); ram(w, g, f * 11, -4); h.wait.tele = T.spent;
}
/** He's behind you, holding on. */
export const pushed = (w: World) => { const h = w.hero, p = w.pal; return h.seat >= 0 && has(w, 'x.push') && !!p && p.st === 'up' && !p.flew && Math.hypot(p.x - h.x, p.y - h.y) < 1.6; };
