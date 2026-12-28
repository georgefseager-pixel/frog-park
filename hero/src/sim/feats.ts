import { roomAt, armed, breakPane, clean, clear, cloneWorld, disarm, down, DT, fair, fallen, free, fx, gripped, has, inReach, kill, knockOut, knockThrough, lightsOut, linkMen, move, noise, odd, offFlight, openDoor, ram, reach, say, sleep, step, stun, under, upright, type Cmd, type Guard, type Hero, type World } from './sim';
import { closeBy, work } from './extras';
import { segBox, toward } from './geom';
import { barred } from './kit';
import { along, H } from './level';
import { pair } from './pairs';
import { soaked } from './place';
import type { PowerId } from './powers';
import { harm, LIGHT, things, whole, type Thing } from './wreck';
import { sittable, stepTricks } from './tricks';
import { T } from './tuning';

/** The powers that used to be point at a man and he's gone. */
export interface FeatS {
  /** Rooms where the switch bites. */ live: number[];
  /** Who thinks you work here, and for how much longer. */ hired: { ids: number[]; t: number; said: number } | null;
  /** Going through things with a man underneath you: who, how much further, which way. */ carry: { id: number; d: number; f: number; t: number } | null;
  /** How long you're as light as they are. */ drift: number;
  /** Strung up, floor to ceiling. */ webs: Web[];
  /** All the breath you've got. */ gale: Gale | null;
  /** Furniture on its way to somebody. */ flown: Flown[];
}
/** `i`: which bit of furniture. `through`: it carries on, whoever it hits. `hush`: nobody comes to see what that was. */
export interface Flown { i: number; x: number; y: number; x2: number; y2: number; t: number; T: number; met: number[]; through: boolean; hush: boolean; /** Who it's after, or -1. */ to: number }
/** `n`: how many more it'll hold. `saw`: who watched you do it, and `pull`: how far they've got with taking it down. */
export interface Web { x: number; y0: number; y1: number; n: number; saw: number[]; pull: number; who: number }
/** From where, how much longer, which ways, how far it's got each way, and whether it's still going. `up`: with nothing under your feet. */
export interface Gale { x: number; y: number; t: number; ways: number[]; far: number[]; on: boolean[]; up: boolean; met: number[]; /** Who's gone out of the window. */ over: number; /** And who saw that, and got hold of something. */ grip: number[] }
export const feat0 = (): FeatS => ({ live: [], hired: null, carry: null, drift: 0, webs: [], gale: null, flown: [] });
export const feat1 = (k: FeatS): FeatS => ({ live: k.live, hired: k.hired && { ...k.hired }, carry: k.carry && { ...k.carry }, drift: k.drift, webs: k.webs.length ? k.webs.map((q) => ({ ...q })) : k.webs, gale: k.gale && { ...k.gale }, flown: k.flown.length ? k.flown.map((q) => ({ ...q })) : k.flown });
const nope = (w: World) => fx(w, 'empty', w.hero.x, w.hero.y - 1), cold = (g: Guard) => ['calm', 'curious', 'search'].includes(g.st);
/** Which of these you mean. There may be five of them that way, so how far you point counts, too. */
export function meant<Q extends { x: number; y: number }>(w: World, l: Q[], dx: number, dy: number, near = 1.4): Q | null {
  const h = w.hero, y = h.y - 1.2, m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m; let best: Q | null = null, bd = 1e9;
  for (const q of l) { const X = q.x - h.x, Y = q.y - y, along = X * ux + Y * uy, off = Math.abs(X * uy - Y * ux); if (Math.hypot(X - dx, Y - dy) > near && (along <= 0 || Math.atan2(off, along) > 0.5)) continue; const d = off + Math.abs(along - m) * 0.35; if (d < bd - 1e-9) { bd = d; best = q; } } return best;
}
/** What would come of it: the real thing, run forward on a copy. */
export interface Glimpse { c: World; pts: [number, number][]; out: number[]; dead: number[] }
export function glimpse(w: World, cmd: Partial<Cmd>, secs: number, done: (h: Hero, c: World) => boolean): Glimpse {
  const c = cloneWorld(w), was = new Set(w.guards.filter(down).map((g) => g.id)), pts: [number, number][] = [[c.hero.x, c.hero.y - 0.7]]; c.hero.inv = Math.max(c.hero.inv, 9); step(c, { mx: 0, my: 0, ...cmd });
  for (let i = 0; i < secs * 60 && !done(c.hero, c); i++) { pts.push([c.hero.x, c.hero.y - 0.5]); step(c, { mx: 0, my: 0 }); } pts.push([c.hero.x, c.hero.y - 0.5]); const l = c.guards.filter((g) => down(g) && !was.has(g.id));
  return { c, pts, out: l.filter((g) => g.st !== 'dead').map((g) => g.id), dead: l.filter((g) => g.st === 'dead').map((g) => g.id) };
}

// ---------------------------------------------------------------- Electric touch

/** Every light the wiring runs to from here. */
export function wiring(w: World): Thing[] {
  const h = w.hero, B = w.lv.building, rigs = w.lv.out?.road?.rigs, on = (x: number) => rigs?.findIndex((r) => x > r.x0 - 0.6 && x < r.x1 + 0.6) ?? 0; if (h.x < B.x0 - 1.2 || h.x > B.x1 + 1.2) return [];
  return things(w.lv).filter((q) => q.k === 'lamp' && whole(w, q) && Math.hypot(q.x - h.x, q.y0 + 1.2 - h.y) < T.voltFar && on(q.x) === on(h.x));
}
/** Which light, and everybody it would come out at. `x`, `y`: where his share of it comes from. */
export interface Jolt { q: Thing; men: { id: number; x: number; y: number }[] }
export function jolt(w: World, dx: number, dy: number): Jolt | null { const l = meant(w, wiring(w).flatMap((q) => [{ q, x: q.x, y: q.y0 + 0.4 }, { q, x: q.x, y: (w.lv.rooms[q.room]?.y1 ?? q.y1 + 2.5) - 1.2 }]), dx, dy); /* the light, or whoever's standing under it */ return l && { q: l.q, men: jolted(w, l.q) }; }
function jolted(w: World, q: Thing): Jolt['men'] {
  const y = q.y0 + 0.5, out = w.guards.filter((g) => fair(w, g) && Math.abs(g.x - q.x) < T.voltWide && g.y > y + 0.6 && g.y < y + 6.4 && clear(w, q.x, y, g.x, g.y - 1.5)).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x)).map((g) => ({ id: g.id, x: q.x, y }));
  if (has(w, 'volt.chain')) for (let i = 0; i < out.length; i++) { const a = w.guards[out[i].id]; for (const g of w.guards) if (fair(w, g) && !out.some((o) => o.id === g.id) && Math.hypot(g.x - a.x, g.y - a.y) < T.voltJump && clear(w, a.x, a.y - 0.9, g.x, g.y - 0.9)) out.push({ id: g.id, x: a.x, y: a.y - 1 }); } return out;
}
/** Down the wires, and out at the other end. */
export function electrify(w: World, dx: number, dy: number) {
  const h = w.hero, hit = jolt(w, dx, dy), sea = soaked(w), pools = has(w, 'x.safety') ? w.wet.slice() : [], box = closeBy(w, 'volt'); if (!hit && !sea.length && !pools.length && !box.length) return nope(w);
  h.wait.volt = T.voltWait; h.tool = null; w.stats.volts++; if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx); fx(w, 'volt', h.x, h.y - 0.9); noise(w, h.x, h.y, 3, 'zap'); let first = true; const got = new Set<number>();
  const bite = (g: Guard, x: number, y: number) => { if (got.has(g.id)) return; got.add(g.id); w.ev.push({ k: 'beam', what: 'bolt', x, y, x2: g.x, y2: g.y - 1.1 }); fx(w, 'zapped', g.x, g.y - 1, 0, g.id); if (first && has(w, 'volt.out')) sleep(w, g); else { offFlight(w, g); stun(g, T.voltStun); g.vx = 0; } first = false; };
  for (const g of sea) bite(g, h.x, h.y - 0.6);
  if (hit) { const { q } = hit; w.ev.push({ k: 'beam', what: 'wire', x: h.x, y: h.y - 1, x2: q.x, y2: q.y0 + 0.4 }); harm(w, q, 9, 0, 3, true); noise(w, q.x, q.y0 + 1.5, 7, 'zap'); for (const o of hit.men) bite(w.guards[o.id], o.x, o.y); dark(w, q.room, T.voltDark); if (has(w, 'volt.live') && !w.k.live.includes(q.room)) { w.k.live = [...w.k.live, q.room]; const r = w.lv.rooms[q.room]; fx(w, 'livewire', r.sw, r.y1 - 1.3); } }
  for (const q of pools) { fx(w, 'puddled', q.x, q.y - 0.1); pair(w, 'x.safety', q.x, q.y - 0.4); const g = w.guards.filter((o) => fair(w, o) && !got.has(o.id) && Math.hypot(o.x - q.x, o.y - q.y) < 2.6 && clear(w, q.x, q.y - 0.4, o.x, o.y - 0.9)); for (const o of g) bite(o, q.x, q.y - 0.2); }
  work(w, 'volt', box);
}
/** Out they go, in there, for this long. */
export function dark(w: World, i: number, t: number) { if (i < 0) return; w.blown[i] = Math.max(w.blown[i], t); if (w.lights[i]) { w.lights[i] = false; lightsOut(w, i); } }
/** It's dark in here, and there's a switch on the wall. */
export function tempted(w: World, g: Guard) {
  if (!w.k.live.length || w.tick % 24 !== g.id % 24 || g.job === 'light' || g.stair >= 0 || g.cop || g.risen || !(g.st === 'calm' || g.st === 'curious' || (g.st === 'search' && g.urge <= 0))) return; const i = roomAt(w.lv, g.x, g.y - 0.8), r = w.lv.rooms[i];
  if (!r || !w.k.live.includes(i) || w.lights[i] || w.guards.some((o) => o !== g && o.job === 'light' && o.jobId === i && upright(o))) return; Object.assign(g, { st: 'curious', job: 'light', jobId: i, t: 0, tx: r.sw, ty: r.y1, urge: 0, delay: 0.4 }); say(w, g, ['Get the lights.', 'I\u2019ll get the lights.', 'Where\u2019s the switch?'][(g.id + w.tick) % 3]);
}
/** He's come to see about the lights. True if that's the last thing he does. */
export function buzzed(w: World, g: Guard): boolean {
  const i = g.jobId, r = w.lv.rooms[i]; if (!w.k.live.includes(i)) return false; w.k.live = w.k.live.filter((q) => q !== i); g.job = 'none'; w.ev.push({ k: 'beam', what: 'bolt', x: r.sw, y: r.y1 - 1.3, x2: g.x, y2: g.y - 1.2 }); fx(w, 'zapped', g.x, g.y - 1, 0, g.id); noise(w, g.x, g.y, 5, 'zap'); g.vx = (Math.sign(g.x - r.sw) || -g.f) * 3; knockOut(w, g, true); return true;
}

// ---------------------------------------------------------------- Forget me

/** Everybody who'd be looking when it goes off. */
export const watching = (w: World): Guard[] => { const h = w.hero, y = h.y - h.h * 0.55, see = (g: Guard) => clear(w, g.x + g.f * 0.1, g.y - 1.55, h.x, y) || clear(w, g.x + g.f * 0.1, g.y - 1.55, h.x, h.y - h.h + 0.15); return w.guards.filter((g) => upright(g) && !g.risen && g.gone <= 0 && !g.cop && !g.tail && g.mind <= 0 && !gripped(g) && g.st !== 'yield' && g.st !== 'stun' && (h.x - g.x) * g.f > -0.25 && Math.hypot(h.x - g.x, h.y - g.y) < T.flashFar && see(g)); };
/** It's his first day. He's settling in. */
export const hired = (w: World, g: Guard) => { const q = w.k.hired; return !!q && q.ids.includes(g.id) && !odd(w.hero); };
function stepHired(w: World) {
  const q = w.k.hired, h = w.hero; if (!q) return; q.t -= DT; q.said -= DT; q.ids = q.ids.filter((i) => { const g = w.guards[i]; return upright(g) && (cold(g) || g.st === 'stun'); }); if (q.t <= 0 || !q.ids.length) { w.k.hired = null; return; }
  if (q.said <= 0 && !odd(h)) { const g = q.ids.map((i) => w.guards[i]).find((o) => cold(o) && o.stair < 0 && Math.abs(o.y - h.y) < 0.6 && Math.abs(o.x - h.x) < 2.6); if (g) { q.said = 2.6; g.f = Math.sign(h.x - g.x) || g.f; g.waitT = Math.max(g.waitT, 1); say(w, g, ['Morning.', 'You\u2019re new.', 'Is that the uniform now?', 'Kettle\u2019s on the left.', 'Don\u2019t talk to Kevin.'][(g.id + w.tick) % 5]); } }
}

// ---------------------------------------------------------------- Roar

/** Anywhere but here. */
export function panic(w: World, g: Guard, at: number) {
  const h = w.hero; if (armed(g)) disarm(w, g); if (gripped(g)) { stun(g, 4); return; } clean(g); stun(g, T.panicTime + T.cowerTime); g.boo = T.panicTime; g.flee = Math.abs(g.x - h.x) > 0.15 ? Math.sign(g.x - h.x) : -g.f || 1; g.f = g.flee; g.was.cower = true; g.lx = h.x; g.ly = h.y; g.vx = 0; if (at < 2) say(w, g, ['No, no, no!', 'It\u2019s got teeth!', 'I\u2019m off!', 'Mum!'][(g.id + w.tick) % 4]); fx(w, 'panic', g.x, g.y - 1.6, g.flee, g.id);
}
/** Flat out till there's nowhere to go, and then down on the floor with his hands over his head. */
export function bolt(w: World, g: Guard) {
  g.boo -= DT; g.t = Math.max(g.t, T.cowerTime); g.seen = false; g.aware = 0; g.job = 'none'; const f = g.flee, stop = () => { g.boo = 0; g.vx *= 0.3; g.f = -f; g.t = T.cowerTime; };
  if (g.stair >= 0) { const s = w.lv.stairs[g.stair], up = w.hero.y > g.y + 0.6 ? 1 : -1; if (g.sdir !== up) { g.sdir = up; g.go = 1 - g.go; } g.go = Math.min(1, g.go + DT / 0.6); const t = up > 0 ? g.go : 1 - g.go; g.moving = true; g.f = Math.sign(s.x1 - s.x0) * up; [g.x, g.y] = along(s, t); g.top = g.y; if (g.go >= 1) { g.stair = -1; g.flee = g.f; } return; }
  const on = under(w, g.x, g.y + 0.02); if (on && !under(w, g.x + f * 0.6, g.y + 0.02)) { stop(); return; } // he isn't that frightened
  if (on && !free(w, g.x + f * 0.22, g.y - 0.05, 1.6)) { const i = w.lv.doors.findIndex((d, n) => !w.doors[n].open && (d.x - g.x) * f > -0.2 && Math.abs(d.x - g.x) < 0.8 && Math.abs(d.y - g.y) < 0.6); if (i < 0 || barred(w, g, i)) { stop(); return; } const L = w.lv.doors[i]; fx(w, 'burst', L.x, L.y - 1.1, f); openDoor(w, i, f, 8); }
  g.f = f; g.moving = true; g.vx = toward(g.vx, f * T.panicRun, 34 * DT); g.vy = Math.min(g.vy + T.gravity * DT, 26); g.top = Math.min(g.top, g.y); if (move(w, g, 1.7, false).floor) fallen(w, g); if (down(g)) { g.boo = 0; return; } if (on && w.tick % 13 === g.id % 13) { fx(w, 'run', g.x, g.y); noise(w, g.x, g.y, 4, 'steps', g.id); } if (g.boo <= 0) stop();
}
/** He's had a think, and he's coming back. Without the gun. Unless he'd already given up. */
export function composed(w: World, g: Guard): boolean { if (!g.was.cower) return false; g.was.cower = false; if (g.cop || g.meek) return false; Object.assign(g, { st: 'search', job: 'none', t: 0, urge: 0, delay: 0.6, tx: g.lx, ty: g.ly, wary: 1, aware: 0, aimT: 0 }); return true; }

// ---------------------------------------------------------------- Zero gravity

/** Up in the air, with your shoulder in his ribs. True if he's off. */
export function nudged(w: World, g: Guard): boolean {
  const h = w.hero, v = Math.hypot(h.vx, h.vy); if (g.float <= 0 || g.puck > 0 || g.st !== 'stun' || h.st === 'dead' || h.soul || v < 1.6 || Math.abs(h.x - g.x) > 0.72 || h.y - h.h > g.y + 0.25 || h.y < g.y - 1.9 || (g.x - h.x) * h.vx + (g.y - h.y) * h.vy * 0.5 < -0.3) return false;
  const s = Math.max(9, Math.min(13, v * 1.2)); Object.assign(g, { puck: 1.7, vx: (h.vx / v) * s, vy: (h.vy / v) * s }); g.float = Math.max(g.float, 1.8); g.t = Math.max(g.t, 3.4); fx(w, 'shoved', g.x, g.y - 0.9, Math.sign(h.vx) || h.f, g.id); noise(w, g.x, g.y, 4, 'scuffle'); return true;
}

// ---------------------------------------------------------------- Magnet

/** How far it gets them from. */
export const pulls = (w: World) => T.magnetReach * (has(w, 'magnet.far') ? 1.35 : 1);
/** A big enough one gets the furniture, by the shortest way, and never mind who's standing there. */
export interface Lug { q: Thing; men: number[] }
export function lugs(w: World): Lug[] {
  if (!has(w, 'magnet.far')) return []; const h = w.hero, x = h.x, y = h.y - 1, mid = (q: Thing) => (q.y0 + q.y1) / 2;
  return things(w.lv).filter((q) => q.of === 'metal' && q.hp <= 4 && whole(w, q) && Math.hypot(q.x - x, mid(q) - y) < pulls(w) && Math.abs(q.x - x) > 1 && clear(w, x, y, q.x, mid(q))).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, 3)
    .map((q) => ({ q, men: w.guards.filter((g) => fair(w, g) && g.st !== 'yield' && segBox(q.x, mid(q), x - q.x, y - mid(q), { x0: g.x - 0.35, x1: g.x + 0.35, y0: g.y - 1.8, y1: g.y }) <= 1).map((g) => g.id) }));
}
export function lug(w: World) { const h = w.hero; for (const { q } of lugs(w)) { const d = Math.sign(h.x - q.x) || 1; fx(w, 'lugged', q.x, (q.y0 + q.y1) / 2, q.i); hurl(w, q, h.x - d * 1.1, h.y - 1, true); } }
/** Up it gets, and off it goes. */
export function hurl(w: World, q: Thing, x2: number, y2: number, through = false, hush = false, to = -1) { const x = q.x, y = (q.y0 + q.y1) / 2; w.k.flown = [...w.k.flown.filter((o) => o.i !== q.i), { i: q.i, x, y, x2, y2, t: -0.12, T: Math.max(0.1, Math.hypot(x2 - x, y2 - y) / 21), met: [], through, hush, to }]; }
/** Where it's got to, this long after it set off. */
export function flownTo(q: Flown, t = q.t): [number, number] { const k = Math.max(0, Math.min(1, t / q.T)), up = t < 0 ? (t + 0.12) * 2 : 0.24 * (1 - k); return [q.x + (q.x2 - q.x) * k, q.y + (q.y2 - q.y) * k - up]; }
function stepFlown(w: World) {
  if (!w.k.flown.length) return; w.k.flown = w.k.flown.filter((o) => {
    const q = things(w.lv).find((p) => p.i === o.i); if (!q || !whole(w, q)) return false; const [a, b] = flownTo(o), him = w.guards[o.to]; if (him && fair(w, him) && Math.abs(him.y - 1 - o.y2) < 1) { o.x2 = him.x; o.y2 = him.y - 1; } o.t += DT; if (o.t < 0) return true; const [x, y] = flownTo(o), f = Math.sign(o.x2 - o.x) || 1, W = Math.min(1, (q.x1 - q.x0) / 2) * 0.6 + 0.35; let stop = o.t >= o.T || !clear(w, a, b, x, y);
    for (const g of w.guards) if (!stop && fair(w, g) && g.st !== 'yield' && g.stair < 0 && !o.met.includes(g.id) && Math.abs(g.x - x) < W && y > g.y - 2.3 && y < g.y + 0.4 && (g.x - o.x) * f > 0) { o.met = [...o.met, g.id]; fx(w, 'hurled', g.x, g.y - 1, o.i, g.id); const din = w.din; ram(w, g, f * (o.hush ? 5 : o.through ? 8 : 11), o.hush ? -2 : -4); if (o.hush) w.din = din; if (!o.through) stop = true; }
    if (!stop) return true; let F = y; while (F < y + 6 && !under(w, x, F)) F += 0.1; const dx = x - q.x, din = w.din, n = w.ev.length; harm(w, { ...q, x, x0: q.x0 + dx, x1: q.x1 + dx, y0: F - (q.y1 - q.y0), y1: F }, 9, f * 9, -3, true); for (const e of w.ev.slice(n)) if (e.k === 'wreck' && e.i === q.i) e.y = y; if (o.hush) w.din = din; return false;
  });
}

// ---------------------------------------------------------------- Pounce

/** He's under you, and you're both still going: through doors, through glass, through whoever's there, till you've run out of go or building. */
export function barge(w: World): boolean {
  const h = w.hero, q = w.k.carry, g = q && w.guards[q.id]; if (!q || !g || h.st !== 'pin' || h.g !== q.id || g.st !== 'pinned' || h.tumble > 0) { w.k.carry = null; return false; }
  q.t += DT; const on = under(w, h.x, h.y + 0.02), x = h.x, v = h.vy; if (q.d > 0) h.vx = q.f * T.carrySpeed; else h.vx = toward(h.vx, 0, (on ? 40 : 3) * DT); h.vy = on && h.vy >= 0 ? 0.5 : Math.min(h.vy + T.gravity * DT, 26); const m = move(w, h, h.h, true); if (h.y < h.peak) h.peak = h.y; q.d -= Math.abs(h.x - x); g.x = h.x; g.y = h.y; g.top = Math.min(g.top, g.y); g.vx = g.vy = 0; h.f = q.f;
  if (on && w.tick % 4 === 0) fx(w, 'skid', h.x, h.y, q.f); if (Math.abs(h.vx) > 5) for (const o of w.guards) if (o !== g && fair(w, o) && o.stair < 0 && o.st !== 'stun' && !gripped(o) && Math.abs(o.x - h.x) < 0.85 && (o.x - h.x) * q.f > -0.3 && Math.abs(o.y - h.y) < 1) { fx(w, 'punch', o.x, o.y - 1.1, 1, o.id); noise(w, o.x, o.y, 6, 'scuffle'); stun(o, T.bowled); o.vx = q.f * 6; o.vy = -2.5; o.y -= 0.02; }
  const drop = h.y - h.peak; if (m.floor && v > 6) { fx(w, 'thump', h.x, h.y); noise(w, h.x, h.y, 9, 'thud'); q.d = 0; } if (m.floor && drop > 2 * H - 0.8) { w.k.carry = null; h.vx = h.vy = 0; h.peak = h.y; kill(w, g, 'crush'); Object.assign(h, { st: 'ground', t: 0, g: -1 }); return true; } // you're fine. He was underneath
  if (m.wall) { fx(w, 'thump', h.x + q.f * 0.4, h.y - 0.7); fx(w, 'bonk', h.x + q.f * 0.4, h.y - 0.6, q.f); noise(w, h.x, h.y, 9, 'thud'); q.d = 0; }
  if (!(q.d <= 0 && m.floor) && q.t < 4) return true; w.k.carry = null; h.vx *= 0.3; h.vy = 0; h.peak = h.y; knockOut(w, g, true); if (down(g)) { g.vx = q.f * 2; if (h.g === g.id || h.st === 'pin') Object.assign(h, { st: 'ground', t: 0, g: -1 }); }
  if (w.x.yoyo && (h.st as Hero['st']) === 'ground' && h.g < 0) { Object.assign(h, { st: 'zip', tow: 4, t: 0, h: 1.1 }); fx(w, 'yoyo', h.x, h.y - 0.9); w.ev.push({ k: 'beam', what: 'line', x: h.x, y: h.y - 0.9, x2: w.x.yoyo.x, y2: w.x.yoyo.y - 0.9 }); pair(w, 'x.yoyo', h.x, h.y - 0.9); } return true;
}
/** Where the two of you end up, and what it does to everybody. */
export const pounceView = (w: World, dx: number, dy: number) => glimpse(w, { cast: [dx, dy] }, 3.4, (h, c) => h.st !== 'zip' && h.st !== 'pin' && !c.k.carry);

// ---------------------------------------------------------------- Webs

/** Where one would hang, floor to ceiling. Near enough to a doorway is the doorway. */
export function webSpot(w: World, dx: number, dy: number): { x: number; y0: number; y1: number } | null {
  const h = w.hero, y = h.y - h.h * 0.6, m = Math.hypot(dx, dy) || 1, L = Math.min(m, T.webReach), ux = dx / m, uy = dy / m, k = Math.min(1, reach(w, h.x, y, ux * L, uy * L)), d = L * k - (k < 1 ? 0.2 : 0), X = h.x + ux * d, Y = y + uy * d, D = w.lv.doors.filter((q) => Math.abs(q.x - X) < 1.1 && Y > q.y - q.h - 0.5 && Y < q.y + 0.4).sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X))[0];
  const x = D ? D.x : X, up = D ? 0 : reach(w, x, Y, 0, -5), dn = D ? 0 : reach(w, x, Y, 0, 5), y0 = D ? D.y - D.h : Y - 5 * up, y1 = D ? D.y : Y + 5 * dn; if (up >= 1 || dn >= 1 || y1 - y0 > 4.4 || y1 - y0 < 1 || w.k.webs.some((q) => Math.abs(q.x - x) < 0.6 && Math.abs(q.y1 - y1) < 1)) return null; return { x, y0, y1 };
}
/** Everybody who's watching you do it. */
export function string(w: World, q: { x: number; y0: number; y1: number }) {
  const y = (q.y0 + q.y1) / 2, saw = w.guards.filter((g) => upright(g) && g.st !== 'stun' && (g.seen || ((q.x - g.x) * g.f > 0 && Math.hypot(q.x - g.x, y - g.y) < 14 && clear(w, g.x, g.y - 1.5, q.x - Math.sign(q.x - g.x) * 0.25, y)))).map((g) => g.id); w.k.webs = [...w.k.webs, { ...q, n: has(w, 'web.burst') ? 99 : 1, saw, pull: 0, who: -1 }]; fx(w, 'spun', q.x, y, q.y1 - q.y0);
}
function stepWebs(w: World) {
  if (!w.k.webs.length) return; for (const q of w.k.webs) {
    let busy = false; for (const g of w.guards) {
      if (q.n <= 0 || !fair(w, g) || g.web > 0 || g.stair >= 0 || g.y - 0.1 < q.y0 || g.y - 1.6 > q.y1 || Math.abs(g.x - q.x) > 1.6) continue; const f = Math.sign(q.x - g.px) || g.f, met = (g.px - q.x) * (g.x - q.x) <= 0 || Math.abs(g.x - q.x) < 0.2;
      if (q.saw.includes(g.id) && g.st !== 'stun') { if (!met && !(Math.abs(g.x - q.x) < 0.62 && (g.x - g.px) * f > 0)) continue; g.x = Math.abs(g.px - q.x) > 0.3 ? g.px : q.x - f * 0.45; g.vx = 0; g.f = f; q.who = g.id; busy = true; continue; }
      if (!met) continue; g.x = free(w, q.x, g.y - 0.02, 1.6) ? q.x : g.px; g.vx = g.vy = 0; g.flung = 0; g.puck = 0; q.n--; q.pull = 0; fx(w, 'stuck', g.x, g.y - 1, 0, g.id); noise(w, g.x, g.y, 4, 'scuffle', g.id); if (g.float > 0) g.float = 0; wrap(w, g); if (g.st === 'stun') say(w, g, ['What the\u2014', 'Oh, that\u2019s disgusting.', 'It\u2019s in my mouth!', 'Get it off!'][(g.id + w.tick) % 4]);
    }
    if (busy) { if (q.pull === 0) { const g = w.guards[q.who]; if (g) say(w, g, ['I saw that.', 'Very clever.', 'Who does he think he is?'][(g.id + w.tick) % 3]); } q.pull += DT; if (q.pull > T.webPull) { q.n = 0; fx(w, 'torn', q.x, (q.y0 + q.y1) / 2); } }
  } if (w.k.webs.some((q) => q.n <= 0)) w.k.webs = w.k.webs.filter((q) => q.n > 0);
}
/** Done up like a Christmas present. */
export function wrap(w: World, g: Guard) { if (has(w, 'web.stay')) { sleep(w, g); if (g.st === 'ko') g.tied = true; } else { stun(g, T.webTime); g.web = T.webTime; } if (g.st === 'ko' || g.st === 'stun') g.web = Math.max(g.web, 1); }

// ---------------------------------------------------------------- Huff and puff

/** Deep breath. */
export function puff(w: World, up: boolean) { const h = w.hero, ways = has(w, 'huff.both') ? [h.f, -h.f] : [h.f]; w.k.gale = { x: h.x, y: h.y, t: up ? 0.7 : T.galeTime, ways, far: ways.map(() => 0.3), on: ways.map(() => true), up, met: [], over: -1, grip: [] }; for (const f of ways) fx(w, 'huff', h.x + f * 0.4, h.y - 1.2, f); noise(w, h.x, h.y, 14, 'whoosh'); }
const YELL = ['Hold on to something!', 'My hat!', 'Where\u2019s that coming from?', 'Shut that window!'];
function stepGale(w: World) {
  const q = w.k.gale, h = w.hero; if (!q) return; q.t -= DT; if (q.t <= 0 || w.over || (!q.up && (h.st !== 'ground' || Math.abs(h.vx) > 0.5 || h.roll > 0))) { w.k.gale = null; fx(w, 'puffed', h.x, h.y - 1.4, h.f); return; } if (!q.up && w.tick % 30 === 0) { fx(w, 'gale', h.x, h.y - 1.4, h.f); noise(w, h.x, h.y, 9, 'whoosh'); }
  q.on = q.on.slice(); q.far = q.far.map((d, i) => {
    if (!q.on[i]) return d; const f = q.ways[i], a = q.x + f * d, b = a + f * T.galeRun * DT, met = (x: number) => (x - a) * f > -0.06 && (x - b) * f <= 0; if (d > T.huffReach + 6) { q.on[i] = false; return d; }
    w.lv.doors.forEach((o, n) => { if (!w.doors[n].open && Math.abs(o.y - q.y) < 1 && met(o.x)) { Object.assign(w.doors[n], { open: true, dir: f, auto: 0 }); w.stats.burst++; fx(w, 'burst', o.x, o.y - 1.1, f); noise(w, o.x, o.y, 9, 'door'); } });
    w.lv.panes.forEach((p, n) => { const x = (p.x0 + p.x1) / 2; if (w.panes[n].st !== 2 && !p.flat && p.y0 < q.y - 0.3 && p.y1 > q.y - 2 && met(x)) breakPane(w, n, x, (p.y0 + p.y1) / 2, f * 10, 0); });
    for (const o of things(w.lv)) if (whole(w, o) && o.hp <= 3 && o.y0 < q.y - 0.1 && o.y1 > q.y - 2.4 && met(o.x)) harm(w, o, LIGHT.has(o.of) ? 2 : 1, f * 13, -4.5, true);
    const s = w.lv.solids.find((o) => o.k !== 'slab' && o.k !== 'ground' && o.y1 > q.y - 0.9 && o.y0 < q.y - 0.3 && met(f > 0 ? o.x0 : o.x1)); if (s) { const V = [h.vx, h.vy, h.mighty, h.up]; h.vx = f * 9; const ok = has(w, 'huff.straw') && s.k === 'wall' && knockThrough(w, { x: (s.x0 + s.x1) / 2, y: q.y, vx: 0, vy: 0 }, s, false); [h.vx, h.vy, h.mighty, h.up] = V; if (!ok) { q.on[i] = false; return d; } } return Math.abs(b - q.x);
  });
  for (const g of w.guards) if (g.outed <= 0 && q.met.includes(g.id) && w.lv.panes.some((p, n) => { const x = (p.x0 + p.x1) / 2; return !p.flat && w.panes[n].st === 2 && p.y0 < g.y - 0.3 && p.y1 > g.y - 2 && (g.px - x) * (g.x - x) < 0; })) g.outed = 1; // the glass went first, but he still went out of the window
  for (const g of w.guards) {
    if (!fair(w, g) || g.stair >= 0 || Math.abs(g.y - q.y) > 1.7 || g.web > 0 || g.nook !== -1 || g.st === 'pinned' || g.st === 'held') continue; const i = q.ways.findIndex((o, n) => (g.x - q.x) * o > 0.15 && (g.x - q.x) * o < q.far[n]); if (i < 0) continue; const f = q.ways[i], d = Math.abs(g.x - q.x);
    if (!q.met.includes(g.id)) { q.met = [...q.met, g.id]; if (q.met.length < 3) say(w, g, YELL[(g.id + w.tick) % 4]); if (armed(g) && has(w, 'x.hot')) { fx(w, 'redhot', g.x, g.y - 1.1, 0, g.id); disarm(w, g); say(w, g, 'Hot! Hot!'); pair(w, 'x.hot', g.x, g.y - 1.1); } }
    const v = T.galePush * (1 - d / T.galeFar); if (v < 0.4) continue; if (q.grip.includes(g.id)) { stun(g, 0.8); g.vx = 0; g.f = -f; continue; } const edge = !under(w, g.x + f * 0.45, g.y) && !under(w, g.x + f * 0.9, g.y);
    if (edge && under(w, g.x, g.y)) { if (q.over < 0 || q.over === g.id) q.over = g.id; else { q.grip = [...q.grip, g.id]; g.vx = 0; fx(w, 'gripped', g.x + f * 0.3, g.y - 1.2, f, g.id); stun(g, 0.8); continue; } }
    stun(g, 0.8); g.f = -f; g.vx = toward(g.vx, f * v, 34 * DT); /* the further off, the less there is of it */
  }
  if (w.smoke.length) w.smoke = w.smoke.map((s) => { const i = q.ways.findIndex((o, n) => (s.x - q.x) * o > 0 && (s.x - q.x) * o < q.far[n]); return i < 0 || Math.abs(s.y - q.y + 1) > 2 || !free(w, s.x + q.ways[i] * 0.4, s.y + 0.3, 0.6) ? s : { ...s, x: s.x + q.ways[i] * 6.5 * DT }; });
}

// ---------------------------------------------------------------- what there is to point at

const MEN: PowerId[] = ['mind', 'hex', 'swap', 'abduct', 'link', 'sink', 'bees', 'ape', 'wolf', 'talk', 'lunge'];
/** Is there anything here for it to do? */
export function apt(w: World, k: PowerId): boolean {
  if (k === 'volt') return wiring(w).length > 0 || soaked(w).length > 0 || (has(w, 'x.safety') && w.wet.length > 0) || closeBy(w, 'volt').length > 0;
  if (k === 'swap' && w.hostages.some((q) => sittable(w, q))) return true; return !MEN.includes(k) || w.guards.some((g) => inReach(w, k, g) && (k !== 'link' || linkMen(w, g.id).length > 0));
}

// ---------------------------------------------------------------- every tick

/** Once everybody's moved. */
export const stepSnags = stepWebs;
export function stepFeats(w: World) { stepHired(w); stepTricks(w); stepGale(w); stepFlown(w); if (w.k.drift > 0 && (w.k.drift -= DT) <= 0) { w.k.drift = 0; if (w.hero.st === 'air') w.hero.peak = w.hero.y; fx(w, 'landed', w.hero.x, w.hero.y - 0.9); } }
