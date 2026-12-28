import { ally, amnesia, armed, breakPane, clear, down, DT, fair, free, fx, gripped, halt, has, HW, kill, killHostage, knockOut, knockThrough, letGo, lightsOut, noise, offFlight, ram, ready, reveal, ruthless, say, sleep, smokeSpot, stun, toAir, under, type Cmd, type Guard, type Walker, type World } from './sim';
import { severs } from './show';
import { bulbs } from './bead';
import { extras, work, type Extra } from './extras';
import { clamp, segBox, toward } from './geom';
import type { Rect, Solid } from './level';
import { trick0, trick1, type TrickS } from './tricks';
import { beast0, beast1, type BeastS } from './beasts';
import { feat0, feat1, type FeatS } from './feats';
import { carrying, roped, spoil0, spoil1, type SpoilS } from './spoils';
import { dressed, pair } from './pairs';
import { cable, dropLoad } from './place';
import type { PowerId } from './powers';
import { harm, things } from './wreck';
import { T } from './tuning';

/** Half of a pair. `y` is the bottom of it; one in the floor lies flat. */
export interface Gate { x: number; y: number; flat: boolean }
/** Something made of light. `v` is how fast it's going, once somebody's hit it hard enough. */
export interface Slab extends Rect { t: number; up: boolean; v: number }
/** `y` is the floor it's standing on. */
export interface Tramp { id: number; x: number; y: number }
export interface KitS extends FeatS, BeastS, TrickS, SpoilS {
  /** Whoever you've just leapt off. You're not on him again till you've been clear of him. */ off: number;
  /** Where he's looking, how long he's been at it, how long since he moved, and how long he'll keep looking after the last shot. */ scope: { x: number; y: number; t: number; still: number; out: number } | null;
  /** On the end of a dart, and how long he's got. */ darts: { id: number; t: number }[]; /** A line, and how long it'll hold. */ wire: { x: number; y: number; x2: number; y2: number; t: number } | null;
  gates: Gate[]; gateT: number; /** Men who've been through this pair, and won't be doing it again. */ been: number[];
  light: Slab[]; tramps: Tramp[]; /** Whoever's just bounced, and when. */ sprung: Record<number, number>;
  /** Who you're behind, how long you can keep it up, and how long you've been pushing away. */ tail: { id: number; t: number; off: number; on: number } | null;
  /** A door, and how many more kicks it'll take. */ locks: { i: number; hp: number; /** Bolted by hand: open it and it's open. */ hand?: boolean }[];
  /** On the way through them. */ run: { ids: number[]; n: number; end: [number, number] | null } | null; /** They haven't noticed yet. */ fall: { ids: number[]; t: number } | null;
}
export const kit0 = (): KitS => ({ off: -1, scope: null, darts: [], wire: null, gates: [], gateT: 0, been: [], light: [], tramps: [], sprung: {}, tail: null, locks: [], run: null, fall: null, ...feat0(), ...beast0(), ...trick0(), ...spoil0() });
export const kit1 = (k: KitS): KitS => ({ ...k, scope: k.scope && { ...k.scope }, darts: k.darts.map((q) => ({ ...q })), wire: k.wire && { ...k.wire }, light: k.light.map((q) => ({ ...q })), sprung: { ...k.sprung }, tail: k.tail && { ...k.tail }, locks: k.locks.map((q) => ({ ...q })), run: k.run && { ...k.run }, fall: k.fall && { ...k.fall }, ...feat1(k), ...beast1(k), ...trick1(k), ...spoil1(k) });

/** The ones you aim. */
export const KIT: PowerId[] = ['rifle', 'portal', 'hard', 'bounce', 'inch', 'flurry'];
const nope = (w: World) => fx(w, 'empty', w.hero.x, w.hero.y - 1), body = (o: { x: number; y: number; st: string; tied?: boolean }): Rect => { const lie = o.st === 'pinned' || (o.st === 'ko' && !o.tied), a = lie ? 0.7 : 0.27; return { x0: o.x - a, x1: o.x + a, y0: o.y - (lie ? 0.35 : o.tied ? 1.1 : 1.75), y1: o.y }; };
/** Half of it's done, and the other half's paid for. */
export const owed = (w: World, k: PowerId) => (k === 'portal' && w.k.gates.length === 1) || (k === 'abduct' && !!w.k.beam && w.guards[w.k.beam.id].st === 'away') || (k === 'goo' && !!w.k.gut) || (k === 'spear' && roped(w)) || (k === 'plank' && carrying(w));

// ---------------------------------------------------------------- the rifle

/** Kneeling, this is where his eye is. */
const EYE = 1.02;
export const muzzle = (w: World): [number, number] => [w.hero.x, w.hero.y - (w.hero.st === 'ground' ? EYE : 0.9)];
/** Somewhere he can keep still. */
export const steady = (w: World) => { const h = w.hero; return h.giant <= 0 && h.tiny <= 0 && h.seat < 0 && h.mount < 0 && !h.box && ((h.st === 'ground' && under(w, h.x, h.y)) || (h.st === 'air' && has(w, 'x.mid'))); };
/** It wanders a little until he's settled. */
export function cross(w: World): [number, number] { const s = w.k.scope!, a = 0.025 + 0.1 * clamp(1 - s.still / 0.7, 0, 1); return [s.x + Math.sin(s.t * 2.3) * a, s.y + Math.sin(s.t * 3.1 + 1) * a * 0.7]; }
/** While he's looking down it, the stick moves the sight and his feet stay where they are. */
export function scoped(w: World, c: Cmd): Cmd {
  const h = w.hero, k = w.k; if (h.tool !== 'rifle' && !(k.scope && k.scope.out > 0 && !c.pick && !c.leap)) { k.scope = null; return c; } if (!steady(w) || c.leap || (k.scope && k.scope.out > 0 && (c.mx || c.my))) { if (k.scope) { k.scope = null; if (h.tool === 'rifle') h.tool = null; } return c; }
  if (!k.scope) { if (!h.ammo.rifle) return c; k.scope = { x: h.x + h.f * T.scopeAhead, y: h.y - EYE, t: 0, still: 0, out: 0 }; h.gun = false; fx(w, 'scope', h.x, h.y - 1); if (h.st === 'air') pair(w, 'x.mid', h.x, h.y - 1); }
  const s = k.scope, B = w.lv.bounds, v = (q: number) => q * Math.abs(q) * T.scopeSpeed * (h.st === 'air' ? 6 : 1) * DT; s.t += DT; if (s.out > 0 && (s.out -= DT) <= 0) { k.scope = null; return c; }
  if (c.mx || c.my) { s.x = clamp(s.x + v(c.mx), B.x0 - 4, B.x1 + 4); s.y = clamp(s.y + v(c.my), B.y0 - 8, B.y1); s.still = 0; } else s.still += DT; if (Math.abs(s.x - h.x) > 0.3) h.f = Math.sign(s.x - h.x); h.guise = h.hid > 0 ? h.guise : 0;
  if (w.drone && has(w, 'x.spot')) { const d = w.drone, dx = s.x - d.x, dy = s.y - d.y, m = Math.hypot(dx, dy), q = Math.min(m, 11 * DT); if (m > 0.05) { const X = d.x + (dx / m) * q, Y = d.y + (dy / m) * q; if (clear(w, d.x, d.y, X, Y)) { d.x = X; d.y = Y; } } d.cd = Math.max(d.cd, 0.3); }
  return { ...c, mx: 0, my: 0, hit: undefined, use: undefined };
}
export interface Bullet {
  /** Every straight bit of it. */ legs: [number, number, number, number][]; men: number[]; hostages: number[]; glass: [number, number, number][]; lamps: number[]; boxes: Extra[]; load: boolean;
  /** It gets as far as the crosshair. */ there: boolean; /** Off the drone. */ bank: boolean;
}
/** What stops it, nearest first. */
function walls(w: World, x: number, y: number, dx: number, dy: number, thin: boolean): number {
  const l: { k: number; b: Rect; soft: boolean }[] = [], put = (b: Rect, soft: boolean) => { const k = segBox(x, y, dx, dy, b); if (k <= 1) l.push({ k, b, soft }); };
  for (const s of w.lv.solids) put(s, s.k === 'wall'); if (w.place || w.show) for (const s of w.cars) put(s, false); if (!has(w, 'hard.pass')) for (const s of w.k.light) put(s, false);
  w.lv.doors.forEach((d, i) => { if (!w.doors[i].open) put({ x0: d.x - 0.08, x1: d.x + 0.08, y0: d.y - d.h, y1: d.y }, true); }); l.sort((a, b) => a.k - b.k); const a = l[0]; if (!a) return 1; if (!thin || !a.soft) return a.k;
  const o = l.find((q) => !q.soft || q.b.x1 < a.b.x0 - 0.01 || q.b.x0 > a.b.x1 + 0.01); return o ? o.k : 1; // one wall, however many bits it's in
}
/** Everywhere this one would go, and everybody it would go through on the way. */
export function bullet(w: World, X: number, Y: number): Bullet {
  let [x, y] = muzzle(w); const m = Math.hypot(X - x, Y - y) || 1, dart = has(w, 'rifle.dart'), out: Bullet = { legs: [], men: [], hostages: [], glass: [], lamps: [], boxes: [], load: false, there: false, bank: false }; let ux = (X - x) / m, uy = (Y - y) / m, left = T.rifleFar;
  for (let n = 0; n < 5 && left > 0.05; n++) {
    const dx = ux * left, dy = uy * left, at = (b: Rect) => segBox(x, y, dx, dy, b); let t = walls(w, x, y, dx, dy, has(w, 'rifle.wall') && !n);
    const hit = [...w.guards.filter((g) => g.st !== 'dead' && g.st !== 'away' && !ally(w, g) && !out.men.includes(g.id)).map((g) => ({ k: at(body(g)), id: g.id, host: false })), ...w.hostages.filter((q) => (q.st === 'held' || q.st === 'free') && !out.hostages.includes(q.id)).map((q) => ({ k: at({ x0: q.x - 0.22, x1: q.x + 0.22, y0: q.y - (q.st === 'held' || q.hide ? 1.05 : 1.65), y1: q.y }), id: q.id, host: true }))].sort((a, b) => a.k - b.k);
    if (dart && hit[0] && hit[0].k < t) t = hit[0].k + 1e-6; const d = !out.bank && has(w, 'x.spot') && w.drone ? at({ x0: w.drone.x - 0.35, x1: w.drone.x + 0.35, y0: w.drone.y - 0.3, y1: w.drone.y + 0.3 }) : 9, p = through(w, x, y, dx, dy); let on: [number, number, number, number, number] | null = null;
    if (d < t) { const q = w.drone!, g = w.guards.filter((o) => fair(w, o) && o.st !== 'yield' && Math.hypot(o.x - q.x, o.y - 1.2 - q.y) < T.bankFar && clear(w, q.x, q.y, o.x, o.y - 1.2)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; t = d; if (g) { const e = Math.hypot(g.x - q.x, g.y - 1.2 - q.y) || 1; out.bank = true; on = [q.x, q.y, (g.x - q.x) / e, (g.y - 1.2 - q.y) / e, T.bankFar + 6]; } } else if (p && p.k < t) { t = p.k; on = [p.x + ux * 0.02, p.y, ux, uy, left * (1 - p.k)]; }
    for (const q of hit) if (q.k < t) (q.host ? out.hostages : out.men).push(q.id); if (!n) out.there = t * left > m - 0.12;
    w.lv.panes.forEach((q, i) => { const k = w.panes[i].st === 2 ? 9 : at(q); if (k < t) out.glass.push([i, x + dx * k, y + dy * k]); }); w.lv.rooms.forEach((_, i) => { if (w.lights[i] && w.blown[i] <= 0 && !out.lamps.includes(i) && bulbs(w, i).some(([a, b]) => at({ x0: a - 0.22, x1: a + 0.22, y0: b - 0.24, y1: b + 0.2 }) < t)) out.lamps.push(i); });
    const c = w.place && cable(w); if (c && at(c) < t) out.load = true; for (const q of extras(w, 'rifle')) if (at({ x0: q.x - 0.4, x1: q.x + 0.4, y0: q.y - 0.6, y1: q.y + 0.5 }) < t) out.boxes.push(q); out.legs.push([x, y, x + dx * t, y + dy * t]); if (!on) break; [x, y, ux, uy, left] = on;
  } return out;
}
function shootRifle(w: World) {
  const h = w.hero, s = w.k.scope; if (!s || !h.ammo.rifle || !steady(w)) return nope(w); const [X, Y] = cross(w), b = bullet(w, X, Y), dart = has(w, 'rifle.dart'), last = b.legs[b.legs.length - 1], mx = muzzle(w), d = Math.hypot(X - mx[0], Y - mx[1]) || 1, ux = (X - mx[0]) / d, uy = (Y - mx[1]) / d;
  h.ammo.rifle--; h.wait.rifle = T.bolt; s.still = 0; b.legs.forEach(([x, y, x2, y2], i) => { const o: [number, number] = i ? [x, y] : [x + ux * 0.8, y + uy * 0.8]; if (dart) w.ev.push({ k: 'beam', what: 'dart', x: o[0], y: o[1], x2, y2 }); else w.ev.push({ k: 'shot', x: o[0], y: o[1], x2, y2, g: -1, hit: b.men.length + b.hostages.length > 0, big: true }); });
  for (const [i, x, y] of b.glass) breakPane(w, i, x, y, ux * 7, uy * 7); if (b.load) dropLoad(w); if (!dart) for (const l of b.legs) severs(w, ...l); for (const i of b.lamps) { const l = bulbs(w, i)[0]; fx(w, 'zapped', l[0], l[1]); for (const q of things(w.lv)) if (q.room === i) harm(w, q, 1, 0, 0, true); w.blown[i] = 9999; w.lights[i] = false; lightsOut(w, i); } work(w, 'rifle', b.boxes);
  if (b.bank) { pair(w, 'x.spot', w.drone!.x, w.drone!.y); fx(w, 'pinged', w.drone!.x, w.drone!.y); }
  if (dart) { for (const i of b.men) { const g = w.guards[i]; if (!fair(w, g)) continue; w.k.darts = [...w.k.darts.filter((q) => q.id !== i), { id: i, t: T.dartTime }]; say(w, g, ['Ow. Wasp.', 'Ow!', 'Something bit me.'][(g.id + w.tick) % 3]); fx(w, 'stung', g.x, g.y - 1.3, 0, g.id); } noise(w, h.x, h.y, 3, 'click'); }
  else { for (const i of b.hostages) { w.stats.oops++; killHostage(w, w.hostages[i]); } for (const i of b.men) { const g = w.guards[i]; if (g.stair >= 0) g.top = w.lv.stairs[g.stair].y0; g.tied = false; g.aimT = 0; kill(w, g, 'shotdead'); if (g.st === 'dead') { g.vx = ux * 7; g.vy = -1.5; } } w.stats.fired++; w.stats.far = Math.max(w.stats.far, b.men.length ? Math.hypot(w.guards[b.men[0]].x - h.x, w.guards[b.men[0]].y - h.y) : 0); ruthless(w); reveal(w); noise(w, h.x, h.y, 60, 'shot'); const one = w.guards[b.men[0]]; if (one) fx(w, 'sniped', one.x, one.y - 1.2, Math.hypot(one.x - h.x, one.y - h.y), one.id); }
  if (has(w, 'x.zip')) { w.k.wire = { x: b.legs[0][0], y: b.legs[0][1], x2: b.legs[0][2] - ux * 0.2, y2: b.legs[0][3] - uy * 0.2, t: T.wireTime }; pair(w, 'x.zip', h.x, h.y - 1); fx(w, 'strung', last[2], last[3]); }
  if (!h.ammo.rifle || has(w, 'x.zip')) { h.tool = null; s.out = has(w, 'x.zip') ? 0.7 : 1.1; }
}
/** Close enough to the near end to get on. */
export const wired = (w: World) => { const q = w.k.wire, h = w.hero; return q && (h.st === 'ground' || h.st === 'cling' || h.st === 'hang') && Math.hypot(h.x - q.x, h.y - 1 - q.y) < 1.3 ? q : null; };
export function ride(w: World) { const q = wired(w), h = w.hero; if (!q) return; if (h.g >= 0) letGo(w); halt(h); h.st = 'zip'; h.tow = 0; h.t = 0; h.pipe = -1; h.leapt = true; h.mx1 = q.x2; h.my1 = q.y2; h.h = 1.1; h.y -= 0.02; h.tool = null; w.k.scope = null; h.f = Math.sign(q.x2 - h.x) || h.f; fx(w, 'hook', h.x, h.y - 1); }

// ---------------------------------------------------------------- portals

/** A straight line meets a hole in the world: how far along, and where it carries on from. */
export function through(w: World, x: number, y: number, dx: number, dy: number): { k: number; x: number; y: number } | null {
  const l = w.k.gates; if (l.length < 2 || !dx) return null; let best: { k: number; x: number; y: number } | null = null;
  l.forEach((a, i) => { const z = l[1 - i]; if (a.flat || z.flat) return; const k = (a.x - x) / dx, Y = y + dy * k; if (k > 1e-4 && k <= 1 && Y < a.y && Y > a.y - TALL && (!best || k < best.k)) best = { k, x: z.x, y: z.y - (a.y - Y) }; }); return best;
}
/** As tall as they come. */
export const TALL = 2.1;
export interface Spot { x: number; y: number; ok: boolean; flat: boolean }
/** Where one would open: standing on the floor, if there's one just underneath, and hanging in the air if there isn't. */
export function gateSpot(w: World, dx: number, dy: number): Spot {
  const h = w.hero, one = w.k.gates[0], X = h.x + dx, Y = h.y - 0.9 + dy, /* point at a man and it opens right under him */ him = has(w, 'portal.trap') ? w.guards.filter((g) => fair(w, g) && g.stair < 0 && under(w, g.x, g.y) && Math.abs(g.x - X) < 0.9 && Y > g.y - 2.1 && Y < g.y + 0.8 && clear(w, h.x, h.y - 1, g.x, g.y - 0.9)).sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X))[0] : undefined, p = him ? { x: him.x, y: him.y - 0.1 } : smokeSpot(w, dx, dy); let y = p.y + 0.85, flat = false; /* anything up to head height and it stands on the floor */ for (let d = 0; d < 1.95; d += 0.05) if (under(w, p.x, p.y + d)) { y = Math.round((p.y + d) * 100) / 100; break; }
  for (let d = -0.1; d < 0.1; d += 0.01) if (under(w, p.x, y + d)) { y += d; break; } const floor = under(w, p.x, y); if (has(w, 'portal.trap') && floor && (him || dy > Math.abs(dx) * 0.12) && p.y > y - 0.45) flat = true;
  const room = flat || (free(w, p.x, y - 0.002, 1.75) && w.lv.doors.every((d) => Math.abs(d.x - p.x) > 0.3 || Math.abs(d.y - y) > 1)); return { x: p.x, y, flat, ok: room && Math.hypot(p.x - h.x, p.y - h.y + 0.9) > 0.5 && (!one || Math.hypot(one.x - p.x, one.y - y) > 1.3) && w.lv.stairs.every((s) => flat || p.x < Math.min(s.x0, s.x1) + 0.2 || p.x > Math.max(s.x0, s.x1) - 0.2 || y < s.y1 - 0.1 || y > s.y0 + 0.1) };
}
interface Flyer { x: number; y: number; px: number; py: number; vx: number; vy: number }
/** In one and out of the other, going the same way at the same speed. */
function pass(w: World, b: Flyer, h: number, i: number): boolean {
  const a = w.k.gates[i], z = w.k.gates[1 - i], q = has(w, 'portal.fast') ? 2 : 1, d = a.flat ? Math.sign(b.vx) || 1 : Math.sign(b.x - b.px) || Math.sign(b.vx) || 1, sp = Math.hypot(b.vx, b.vy); let X = z.x + d * 0.34, Y = a.flat ? z.y - 0.02 : z.y + Math.min(0, b.y - a.y), vx = b.vx, vy = b.vy; if (z.flat) { X = z.x; Y = z.y - 0.03; vy = -Math.max(7, sp); vx *= a.flat ? 1 : 0.35; } else if (a.flat) vx = d * Math.max(1.5, Math.abs(vx));
  const fit = (x: number) => [0, -0.05, -0.2, -0.45, 0.2, 0.5].map((o) => Y + o).find((o) => free(w, x, o - 0.001, h)) ?? null; let at = fit(X); if (at === null && !z.flat) { X = z.x - d * 0.34; vx = -vx; at = fit(X); } if (at === null) return false; b.x = b.px = X; b.y = b.py = at; /* flat against a wall, there's only one way out of it */ b.vx = clamp(vx * q, -26, 26); b.vy = clamp(vy * q, -26, 26); return true;
}
const into = (a: Gate, b: Flyer) => (a.flat ? Math.abs(b.x - a.x) < 0.62 && b.y > a.y - 0.1 && b.y < a.y + 0.4 && b.vy >= 0 : (b.px - a.x) * (b.x - a.x) <= 0 && Math.abs(b.x - b.px) > 1e-5 && b.y < a.y + 0.3 && b.y > a.y - TALL + 0.35);
/** What a fall was worth when it went in is what it's worth when it comes out. */
const drop = (v: number) => (v > 0 ? (v * v) / (2 * T.gravity) : 0);
function gates(w: World) {
  const k = w.k; if (k.gates.length < 2) return; if ((k.gateT -= DT) <= 0) { for (const g of k.gates) fx(w, 'shut', g.x, g.y - 1, g.flat ? 1 : 0); k.gates = []; k.been = []; return; }
  for (const g of w.guards) if (g.stair < 0 && g.st !== 'away' && !['held', 'pinned', 'lift'].includes(g.st) && !(w.hero.st === 'pin' && w.hero.g === g.id) && g.gone <= 0 && g.seat < 0 && !k.been.includes(g.id)) {
    const i = k.gates.findIndex((a) => into(a, g)); if (i < 0 || !pass(w, g, down(g) ? 0.4 : 1.7, i)) continue; const z = k.gates[1 - i], a = k.gates[i]; g.top = g.y - drop(g.vy); k.been = [...k.been, g.id]; fx(w, 'warp', a.x, a.y - 1, i, g.id); fx(w, 'warp', z.x, z.y - 1, 1 - i, g.id); w.stats.ported++;
    if (!down(g)) { if (['fight', 'search'].includes(g.st)) { g.lx = w.hero.x; g.ly = w.hero.y; g.tx = g.x; g.ty = g.y; } if (has(w, 'x.what')) { amnesia(w, [g]); if (has(w, 'forget.new')) w.k.hired = { ids: [...(w.k.hired?.ids ?? []).filter((i) => i !== g.id), g.id], t: T.hired, said: w.k.hired?.said ?? 1.2 }; pair(w, 'x.what', g.x, g.y - 1); } else if (!under(w, g.x, g.y) && dropBelow(w, g.x, g.y) > 1) say(w, g, ['Oh.', 'Oh no.', 'That\u2019s not the\u2014'][(g.id + w.tick) % 3]); }
  }
  for (const l of [w.goats, w.chairs, w.hostages.filter((q) => q.st === 'free' && q.stair < 0)] as Flyer[][]) for (const b of l) { const i = k.gates.findIndex((a) => into(a, b)); if (i >= 0 && pass(w, b, 0.9, i)) { const who = w.guards.find((g) => g.seat >= 0 && w.chairs.some((q) => q === (b as unknown) && q.id === g.seat)); if (who) { who.x = who.px = b.x; who.y = who.py = b.y; who.top = b.y - drop(b.vy); } fx(w, 'warp', k.gates[i].x, k.gates[i].y - 1, i); fx(w, 'warp', k.gates[1 - i].x, k.gates[1 - i].y - 1, 1 - i); } }
}
/** How far down the floor is. */
export function dropBelow(w: World, x: number, y: number) { for (let d = 0; d < 40; d += 0.2) if (under(w, x, y + d)) return d; return 40; }
/** A man going about his business isn't walking into one of those, and nobody does it twice. */
export function shy(w: World, g: Guard, f: number): boolean {
  if (w.k.gates.length < 2 || g.stair >= 0) return false; const hot = g.st === 'fight' || g.st === 'search', a = w.k.gates.find((q) => !q.flat && Math.abs(q.y - g.y) < 0.6 && (q.x - g.x) * f > 0.05 && (q.x - g.x) * f < 0.85); if (!a || (hot && !w.k.been.includes(g.id))) return false;
  g.vx = 0; if (g.st === 'calm' && g.waitT <= 0) { g.goal ^= 1; g.waitT = 1.6; say(w, g, ['Nope.', 'I\u2019m not going in there.', 'That\u2019s new.', 'Not my job.'][(g.id + Math.floor(w.tick / 40)) % 4]); } else if (g.st === 'curious') { g.st = 'calm'; g.job = 'none'; g.waitT = 1.6; } return true;
}

// ---------------------------------------------------------------- hard light

const THICK = 0.07, solidAt = (w: World, x: number, y: number) => w.lv.solids.some((s) => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) || w.cars.some((s) => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) || w.lv.doors.some((d, i) => !w.doors[i].open && Math.abs(x - d.x) < 0.09 && y < d.y && y > d.y - d.h);
/** Which way it goes, and how long it is, in one number. */
export const packSlab = (up: boolean, L: number) => Math.round(clamp(L, 0, 40) * 20) + (up ? 1000 : 0);
/** What you'd get. Drawn, it goes where you drew it; otherwise it's a wall in front of you or a bridge from your feet. */
export function slab(w: World, dx: number, dy: number, to = -1): (Slab & { ok: boolean }) | null {
  const h = w.hero, drawn = to >= 0, up = drawn ? to >= 1000 : Math.abs(dy) > Math.abs(dx), f = Math.sign(dx) || h.f, L = clamp(drawn ? (to % 1000) / 20 : up ? 3 : Math.abs(dx), 1.2, up ? 4 : T.lightLong), t = T.lightTime * (has(w, 'hard.long') ? 3 : 1); let x = drawn ? h.x + dx : up ? h.x + f * 0.95 : h.x + f * (L / 2 + 0.1), y = drawn ? h.y - 1.2 + dy : up ? h.y - 1.2 : h.y;
  if (up) {
    const hit = (q: number, o: { x: number; y: number }, tall: number) => Math.abs(o.x - q) < HW + 0.1 && y - L / 2 < o.y && y + L / 2 > o.y - tall, busy = (q: number) => hit(q, h, h.h) || w.guards.some((g) => g.st !== 'away' && hit(q, g, 1.7)) || w.hostages.some((g) => g.st !== 'safe' && hit(q, g, 1.7)), s = Math.sign(h.x - x) || -f;
    if (busy(x)) { const d = Array.from({ length: 28 }, (_, i) => (i + 1) * 0.05).flatMap((q) => [q * s, -q * s]).find((q) => !busy(x + q)); if (d === undefined) return null; x += d; } if (solidAt(w, x, y)) return null; // it goes in beside people, on your side if there's a choice
    let y0 = y, y1 = y; while (y - y0 < L / 2 + 0.8 && !solidAt(w, x, y0 - 0.05)) y0 -= 0.05; while (y1 - y < L / 2 + 0.8 && !solidAt(w, x, y1 + 0.05)) y1 += 0.05; if (y - y0 >= L / 2 + 0.75) y0 = y - L / 2; if (y1 - y >= L / 2 + 0.75) y1 = y + L / 2;
    return { x0: x - THICK, x1: x + THICK, y0, y1, t, up, v: 0, ok: y1 - y0 > 0.9 && Math.hypot(x - h.x, y - h.y + 1) < T.lightReach && clear(w, h.x, h.y - 1.1, x - Math.sign(x - h.x) * 0.12, clamp(h.y - 1.1, y0, y1)) };
  }
  const top = [h.y, ...w.lv.spans.map((s) => s.y)].filter((q) => Math.abs(q - y) < 0.45).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0]; if (top !== undefined) y = top; else if (Math.abs(x - h.x) < L / 2 + HW && y > h.y - h.h - 0.1 && y < h.y) y = h.y;
  const Y = y + THICK, on = (q: number) => !solidAt(w, q, Y) && !w.guards.some((g) => g.st !== 'away' && Math.abs(g.x - q) < HW && g.y > y + 0.02 && g.y - 1.7 < y + THICK * 2); let c = x; if (!on(c)) { const d = Array.from({ length: 24 }, (_, i) => (i + 1) * 0.1).flatMap((q) => [q, -q]).find((q) => Math.abs(q) < L / 2 && on(x + q)); if (d === undefined) return null; c = x + d; }
  let x0 = c, x1 = c; while (x - x0 < L / 2 + 0.8 && on(x0 - 0.05)) x0 -= 0.05; while (x1 - x < L / 2 + 0.8 && on(x1 + 0.05)) x1 += 0.05; if (x - x0 >= L / 2 + 0.75) x0 = x - L / 2; if (x1 - x >= L / 2 + 0.75) x1 = x + L / 2;
  return { x0, x1, y0: y, y1: y + THICK * 2, t, up, v: 0, ok: x1 - x0 > 0.5 && Math.hypot(clamp(h.x, x0, x1) - h.x, y - h.y) < T.lightReach };
}
/** Hit it hard enough and it goes, with everybody who's in front of it. */
export function plough(w: World, ux: number, uy: number, R: number): boolean {
  const h = w.hero; if (!has(w, 'x.plough')) return false; const l = w.k.light.filter((q) => q.up && !q.v && ((q.x0 + q.x1) / 2 - h.x) * ux > 0 && Math.abs((q.x0 + q.x1) / 2 - h.x) < R + 1 && q.y0 < h.y - 0.4 && q.y1 > h.y - 1.4 && Math.abs(uy) < Math.abs(ux)); if (!l.length) return false;
  for (const q of l) { q.v = Math.sign(ux) * T.ploughRun; q.t = Math.min(q.t, 1.6); pair(w, 'x.plough', (q.x0 + q.x1) / 2, h.y - 1); } return true;
}
function light(w: World) {
  const k = w.k; if (!k.light.length) return; for (const q of k.light) {
    q.t -= DT; if (q.v) { const d = q.v * DT, f = Math.sign(q.v), X = (f > 0 ? q.x1 : q.x0) + d; if (w.lv.solids.some((s) => s.k !== 'ground' && s.k !== 'slab' && X > s.x0 && X < s.x1 && s.y0 < q.y1 - 0.4 && s.y1 > q.y0 + 0.4)) { q.t = 0; fx(w, 'thump', X, q.y1); } else { q.x0 += d; q.x1 += d; for (const g of w.guards) if (fair(w, g) && g.y > q.y0 && g.y - 1.7 < q.y1 && (g.x - X) * f < 0.35 && (g.x - X) * f > -0.6) { fx(w, 'pounce', g.x, g.y - 0.9, 9, g.id); ram(w, g, q.v * 1.05, -3); } w.lv.doors.forEach((o, i) => { if (!w.doors[i].open && Math.abs(o.x - X) < 0.4 && o.y > q.y0 && o.y - 1 < q.y1) { w.doors[i].open = true; w.doors[i].dir = f; w.doors[i].auto = 0; fx(w, 'burst', o.x, o.y - 1.1, f); } }); w.lv.panes.forEach((p, i) => { if (!p.flat && w.panes[i].st !== 2 && Math.abs((p.x0 + p.x1) / 2 - X) < 0.4 && p.y0 < q.y1 && p.y1 > q.y0) breakPane(w, i, X, (p.y0 + p.y1) / 2, q.v, 0); }); } }
    if (q.up) for (const g of w.guards) if (['fight', 'search'].includes(g.st) && g.stair < 0 && Math.abs(g.x - (q.x0 + q.x1) / 2) < 0.5 && g.y > q.y0 && g.y - 1.2 < q.y1 && ((q.x0 + q.x1) / 2 - g.x) * g.f > 0 && (w.tick + g.id * 17) % 46 === 0) { fx(w, 'pinged', (q.x0 + q.x1) / 2, g.y - 1.3, 1, g.id); if (w.tick - g.told > 240) { g.told = w.tick; say(w, g, ['What IS this?', 'It\u2019s warm!', 'Kevin, push.', 'There\u2019s a wall here!'][(g.id + w.tick) % 4]); } }
  } if (k.light.some((q) => q.t <= 0)) { for (const q of k.light) if (q.t <= 0) fx(w, 'fizz', (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, q.up ? 1 : 0); k.light = k.light.filter((q) => q.t > 0); }
}

// ---------------------------------------------------------------- the trampoline

/** How far off the floor the top of it is, and half as wide as it is. */
export const BED = 0.55, WIDE = 1;
/** Where it'd end up: on the floor under where you threw it. */
export function trampSpot(w: World, dx: number, dy: number): { x: number; y: number; ok: boolean } {
  const p = smokeSpot(w, dx, dy); let y = p.y; while (y < p.y + 24 && !under(w, p.x, y)) y += 0.05; for (let d = -0.06; d < 0.02; d += 0.01) if (under(w, p.x, y + d)) { y += d; break; }
  const at = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9].map((d) => p.x + d).find((x) => under(w, x, y) && under(w, x - 0.6, y) && under(w, x + 0.6, y) && free(w, x - 0.5, y - 0.01, 0.6) && free(w, x + 0.5, y - 0.01, 0.6)); return { x: at ?? p.x, y, ok: at !== undefined && w.lv.stairs.every((s) => (at < Math.min(s.x0, s.x1) - 0.4 || at > Math.max(s.x0, s.x1) + 0.4) || Math.abs(y - s.y0) > 0.5) };
}
/** How hard it sends you back up. */
const spring = (w: World, v: number, most: number) => clamp(v * 0.97, 11, most) * (has(w, 'bounce.high') ? 1.42 : 1);
export const fold = (w: World) => (has(w, 'bounce.fold') && w.hero.st === 'ground' ? w.k.tramps.find((q) => Math.abs(q.y - w.hero.y) < 0.3 && Math.abs(q.x - w.hero.x) < 1.5) ?? null : null);
export function pickUp(w: World, id: number) { const q = w.k.tramps.find((o) => o.id === id), h = w.hero; if (!q) return; w.k.tramps = w.k.tramps.filter((o) => o !== q); h.ammo.bounce = (h.ammo.bounce ?? 0) + 1; h.f = Math.sign(q.x - h.x) || h.f; fx(w, 'folded', q.x, q.y - 0.4); }
/** Over the edge of it, on the way down. */
const onTo = (w: World, b: Flyer) => (b.vy > 1 ? w.k.tramps.find((q) => Math.abs(b.x - q.x) < WIDE + 0.12 && b.py <= q.y - BED + 0.02 && b.y >= q.y - BED - 0.001 && b.y < q.y + 0.3) : undefined);
function bounces(w: World) {
  if (!w.k.tramps.length) return; for (const g of w.guards) if (g.stair < 0 && g.st !== 'away' && !['held', 'pinned', 'lift'].includes(g.st)) {
    const q = onTo(w, g); if (q) { fx(w, 'boing', q.x, q.y - BED, g.vy, g.id); g.y = g.py = q.y - BED - 0.01; g.vy = -spring(w, g.vy, 14); g.top = g.y; w.k.sprung = { ...w.k.sprung, [g.id]: w.tick }; continue; }
    if (!fair(w, g) || gripped(g) || g.st === 'stun' || Math.abs(g.x - g.px) < 2.4 * DT || w.tick - (w.k.sprung[g.id] ?? -999) < 150) continue; const f = Math.sign(g.x - g.px), o = w.k.tramps.find((p) => Math.abs(p.y - g.y) < 0.2 && (p.x - g.x) * f > 0 && Math.abs(p.x - g.x) < WIDE); if (!o) continue; // he didn't see that coming
    w.k.sprung = { ...w.k.sprung, [g.id]: w.tick }; if (armed(g) && !has(w, 'p.gun')) g.aimT = 0; stun(g, 2.2); g.y = g.py = o.y - BED - 0.02; g.vx = f * 3.4; g.vy = -spring(w, 0, 14) * 0.85; g.top = g.y; fx(w, 'boing', o.x, o.y - BED, 9, g.id); noise(w, o.x, o.y, 6, 'boing'); say(w, g, ['Whoa!', 'Wheee\u2014', 'Who put that there?'][(g.id + w.tick) % 3]);
  } for (const b of [...w.goats, ...w.chairs] as Flyer[]) { const q = onTo(w, b); if (q) { fx(w, 'boing', q.x, q.y - BED, b.vy); b.y = q.y - BED - 0.01; b.vy = -spring(w, b.vy, 12); } }
}

// ---------------------------------------------------------------- you, after you've moved

/** Portals and trampolines, for whoever's wearing the mask. Straight after he's moved. */
export function heroKit(w: World) {
  const h = w.hero, k = w.k; if (h.st === 'dead' || h.st === 'stairs' || h.st === 'mantle' || h.soul) return;
  if (k.gates.length > 1 && !h.tow && ['ground', 'air', 'fly', 'pin', 'swim'].includes(h.st)) {
    const i = k.gates.findIndex((a) => into(a, h)), v = Math.hypot(h.vx, h.vy), d = Math.sign(h.x - h.px); if (i >= 0 && pass(w, h, h.st === 'pin' ? 0.8 : Math.min(h.h, 1.7), i)) {
      const a = k.gates[i], z = k.gates[1 - i]; h.peak = h.y - drop(h.vy); h.inv = Math.max(h.inv, 0.15); fx(w, 'warped', a.x, a.y - 1, i); fx(w, 'warped', z.x, z.y - 1, 1 - i); w.stats.ported++; if (h.st === 'ground' && ((has(w, 'portal.fast') && v > 4) || z.flat)) { toAir(h, true); h.leapt = v > 4; h.vy = Math.min(h.vy, z.flat ? -7 : -2.5); } if (h.st === 'pin' && h.g >= 0) { const g = w.guards[h.g]; g.x = g.px = h.x; g.y = g.py = h.y; g.top = h.peak; }
      for (const g of w.guards) if (g.st === 'fight' && g.seen && Math.abs(g.y - a.y) < 1) { g.lx = a.x + (d || Math.sign(a.x - g.x)) * 1.2; g.ly = a.y; } // they'll be right behind you
    }
  }
  if (k.tramps.length && (h.st === 'air' || h.st === 'pin' || h.st === 'fly')) {
    const q = onTo(w, h); if (q) {
      const p = w.pal, two = has(w, 'x.double') && !!p && p.st === 'up' && !p.hold && Math.hypot(p.x - q.x, p.y - q.y) < 9, v = spring(w, h.vy, 17) * (two ? 1.42 : 1); fx(w, 'boing', q.x, q.y - BED, h.vy, -1); noise(w, q.x, q.y, 5, 'boing'); h.y = q.y - BED - 0.01; h.vy = -Math.min(v, 34); h.peak = h.y; h.glide = 0; w.stats.bounced++; if (h.st === 'pin' && h.g >= 0) { const g = w.guards[h.g]; g.top = h.y; if (down(g)) { h.g = -1; h.st = 'air'; g.vy = h.vy * 0.75; g.vx = -h.f * 1.2; } } if (h.st === 'air') { h.leapt = true; h.sprung = true; h.h = 1.1; }
      if (two) { p.path = []; p.off = null; p.on = -1; p.x = q.x - h.f * 0.55; p.y = q.y - BED; p.as = 'air'; pair(w, 'x.double', q.x, q.y - 1); }
    }
  }
}

// ---------------------------------------------------------------- right behind you

/** A man with his back to you, close enough to fall in with. */
export function shadowed(w: World, but = -1, near = T.behindNear): Guard | null {
  const h = w.hero; return w.guards.filter((g) => g.id !== but && fair(w, g) && !gripped(g) && !g.boss && ['calm', 'curious', 'search', 'fight'].includes(g.st) && !g.seen && Math.abs(g.y - h.y) < 0.5 && Math.abs(g.x - h.x) < near && (but >= 0 || (h.x - g.x) * g.f < 0.12) && clear(w, h.x, h.y - 0.9, g.x, g.y - 0.9)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0] ?? null;
}
const stepOff = (w: World) => { const h = w.hero; w.k.tail = null; h.wait.behind = 0.5; h.vx = 0; if (h.st === 'stairs') return; h.st = 'ground'; h.t = 0; h.leapt = false; };
/** Where he goes, you go, and you're never where he's looking. True while that's all you're doing. */
export function follow(w: World, c: Cmd): boolean {
  const k = w.k, q = k.tail, h = w.hero; if (!q) return false; const g = w.guards[q.id], dir = Math.abs(c.mx) > 0.5 ? Math.sign(c.mx) : 0; q.t -= DT; q.on += DT; q.off = dir && dir !== g.f && g.stair < 0 ? q.off + DT : 0;
  const his = c.use?.[0] === 'guard' && c.use[1] === q.id; if (his && g.st === 'fight') g.st = 'search'; if (his || c.use || c.leap || c.shoot || c.draw || q.t <= 0 || q.off > 0.16 || !fair(w, g) || gripped(g) || g.st === 'stun' || g.st === 'yield' || !['ground', 'stairs'].includes(h.st) || Math.hypot(g.x - h.x, g.y - h.y) > 2.6) { if (his && g.stair < 0) { h.x = free(w, g.x - g.f * 0.55, h.y - 0.001, 1.6) ? g.x - g.f * 0.55 : h.x; } if (q.t <= 0) fx(w, 'unhide', h.x, h.y - 1); stepOff(w); return false; }
  h.t += DT; h.leapt = false; h.pipe = -1; h.gun = false; h.peak = h.y; h.vy = 0; const x0 = h.x;
  if (g.stair >= 0) { const s = w.lv.stairs[g.stair], d = Math.sign(s.x1 - s.x0) * g.sdir, t = clamp((g.x - d * 0.5 - s.x0) / (s.x1 - s.x0), 0, 1); h.st = 'stairs'; h.stair = g.stair; h.sdir = g.sdir || 1; h.push = 0; h.t = clamp(t, 0.02, 0.98); h.x = s.x0 + (s.x1 - s.x0) * t; h.y = s.y0 + (s.y1 - s.y0) * t; h.f = d || h.f; }
  else { h.st = 'ground'; h.stair = -1; h.y = g.y; const X = g.x - g.f * 0.55, x = toward(h.x, X, 9 * DT); if (free(w, x, h.y - 0.001, 1.6)) h.x = x; h.f = g.f; h.h = 1.7; }
  h.vx = (h.x - x0) / DT; if (has(w, 'behind.pocket') && !g.was.dud && armed(g) && q.on > 0.9) { g.was.dud = true; fx(w, 'pocket', g.x - g.f * 0.2, g.y - 1, 0, g.id); } return true;
}

// ---------------------------------------------------------------- the keys

/** The nearest one you could reach the handle of. */
export function lockable(w: World): number {
  const h = w.hero; let best = -1, bd = T.lockNear; w.lv.doors.forEach((d, i) => { const q = Math.abs(d.x - h.x); if (Math.abs(d.y - h.y) < 0.5 && q < bd && !w.k.locks.some((l) => l.i === i) && !w.hostages.some((o) => o.st !== 'dead' && o.st !== 'safe' && Math.abs(o.x - d.x) < 0.45 && Math.abs(o.y - d.y) < 1)) { bd = q; best = i; } }); return best;
}
export const locked = (w: World, i: number) => w.k.locks.some((l) => l.i === i);
function lock(w: World, i: number, mine: boolean) {
  const h = w.hero, L = w.lv.doors[i], d = w.doors[i], s = Math.abs(L.x - h.x) < HW + 0.1 ? -h.f : Math.sign(L.x - h.x); if (d.open) {
    if (Math.abs(L.x - h.x) < HW + 0.1) { const x = L.x + h.f * (HW + 0.1); if (free(w, x, h.y - 0.001, h.h)) h.x = x; } for (const g of w.guards) if (g.st !== 'away' && Math.abs(g.x - L.x) < 0.75 && Math.abs(g.y - L.y) < 0.6 && !down(g)) { const x = L.x + s * (HW + 0.12); if (free(w, x, g.y - 0.001, 1.7)) g.x = g.px = x; if (!fair(w, g)) continue; fx(w, 'slammed', L.x, L.y - 1.2, s, g.id); if (has(w, 'keys.slam')) { knockOut(w, g, true); g.vx = s * 3; } else { stun(g, 2.2); g.vx = s * 3.5; } }
  } d.open = false; d.auto = 0; const c = mine && has(w, 'x.wedge') ? w.chairs.find((q) => Math.abs(q.y - L.y) < 0.5 && Math.abs(q.x - L.x) < 3.2) : undefined; w.k.locks = [...w.k.locks, { i, hp: c ? 1e9 : T.lockTime }]; fx(w, 'locked', L.x, L.y - 1, s); if (c) { if (h.seat >= 0) h.seat = -1; c.x = c.px = L.x - s * 0.42; c.vx = 0; pair(w, 'x.wedge', L.x, L.y - 1); }
}
/** He tries the handle. If he's only going about his business, that's that; if he's after you, it'll keep him busy. True while it won't open. */
export function barred(w: World, g: Walker, i: number): boolean {
  const l = w.k.locks.find((q) => q.i === i); if (!l || !('aware' in g)) return false; const o = g as Guard; if (ally(w, o)) return false; const L = w.lv.doors[i], hot = o.st === 'fight' || o.st === 'threat' || o.st === 'search' || !!w.siege; o.vx = 0; o.doorT += DT;
  if (!hot) { if (o.doorT < 0.7) { if (o.doorT - DT <= 0.2 && o.doorT > 0.2) fx(w, 'handle', L.x, L.y - 1, o.f, o.id); return true; } o.doorT = 0; say(w, o, ['Locked.', 'Who locked this?', 'Kevin\u2019s got the keys.', 'Oh, for\u2026'][(o.id + Math.floor(w.tick / 50)) % 4]); o.f = -o.f; if (o.st === 'calm') { o.goal ^= 1; o.waitT = 0.9; } else { o.st = 'calm'; o.job = 'none'; o.waitT = 0.9; } return true; }
  l.hp -= DT; if (w.tick % 38 === (o.id * 7) % 38) { fx(w, 'banged', L.x, L.y - 1.1, o.f, o.id); noise(w, L.x, L.y, 6, 'thud', o.id); if (w.tick - o.told > 200) { o.told = w.tick; say(w, o, ['Open the door!', 'Get this door open!', 'He\u2019s locked it!', 'I can hear you in there!'][(o.id + w.tick) % 4]); } }
  if (l.hp > 0) return true; w.k.locks = w.k.locks.filter((q) => q !== l); if (w.siege) w.siege.off = [...w.siege.off, i]; w.doors[i].open = true; w.doors[i].dir = o.f; w.doors[i].auto = 0; o.doorT = 0; fx(w, 'burst', L.x, L.y - 1.1, o.f); noise(w, L.x, L.y, 12, 'door', o.id); return false;
}

// ---------------------------------------------------------------- the one-inch punch

export interface Punch { /** Where his fist lands, and which way he's facing. */ x: number; y: number; ux: number; uy: number; /** The far side of it. */ x2: number; y2: number; solid: Solid | null; door: number; id: number }
/** What's in reach, and who's behind it. */
export function inch(w: World, dx: number, dy: number): Punch | null {
  const h = w.hero, flat = Math.abs(dx) >= Math.abs(dy), ux = flat ? Math.sign(dx) || h.f : 0, uy = flat ? 0 : Math.sign(dy), x = h.x, y = flat ? h.y - Math.min(1.1, h.h * 0.65) : uy > 0 ? h.y - 0.3 : h.y - h.h + 0.2, L = flat ? T.inchReach : uy > 0 ? 0.5 : 1.5, far = T.inchFar * (has(w, 'inch.far') ? 2 : 1); let k = 1.0001, solid: Solid | null = null, door = -1, b: Rect | null = null;
  for (const s of w.lv.solids) { const t = segBox(x, y, ux * L, uy * L, s); if (t < k) { k = t; solid = s; b = s; } } w.lv.doors.forEach((d, i) => { if (w.doors[i].open || !flat) return; const q = { x0: d.x - 0.08, x1: d.x + 0.08, y0: d.y - d.h, y1: d.y }, t = segBox(x, y, ux * L, 0, q); if (t < k) { k = t; solid = null; door = i; b = q; } }); if (!b) return null;
  const s = b as Rect, x2 = flat ? (ux > 0 ? s.x1 : s.x0) : x, y2 = flat ? y : uy > 0 ? s.y1 : s.y0, g = w.guards.filter((o) => fair(w, o) && (flat ? Math.abs(o.y - h.y) < 1.1 && (o.x - x2) * ux > -0.1 && Math.abs(o.x - x2) < far && clear(w, x2 + ux * 0.06, y, o.x, o.y - 1) : Math.abs(o.x - x) < 1.05 && (uy > 0 ? o.y - 1.7 > y2 - 0.35 && o.y - 1.7 - y2 < far : o.y < y2 + 0.35 && y2 - o.y < far) && clear(w, x, y2 + uy * 0.08, o.x, o.y - 1))).sort((p, q) => Math.hypot(p.x - x2, p.y - y2) - Math.hypot(q.x - x2, q.y - y2))[0];
  return { x: x + ux * L * k, y: y + uy * L * k, ux, uy, x2, y2, solid, door, id: g ? g.id : -1 };
}
function punch(w: World, dx: number, dy: number) {
  const h = w.hero, p = inch(w, dx, dy), cut = p && has(w, 'inch.hole') && (p.solid?.k === 'wall' || p.solid?.k === 'slab' || p.door >= 0); if (!p || (p.id < 0 && !cut) || h.focus < 1) return nope(w); h.focus--; h.tool = null; h.wait.inch = 0.4; if (p.ux && h.st !== 'cling') { h.f = p.ux; const X = p.x - p.ux * 0.56; if (h.st === 'ground' && Math.abs(p.x - h.x) > 0.56 && free(w, X, h.y - 0.001, h.h)) h.x = X; } fx(w, 'inch', p.x, p.y, Math.atan2(p.uy, p.ux)); fx(w, 'inched', p.x2, p.y2, Math.atan2(p.uy, p.ux), p.id);
  if (p.id >= 0) { const g = w.guards[p.id]; fx(w, 'punch', g.x, g.y - 1.1, 1, g.id); knockOut(w, g, true); if (down(g)) { g.vx = p.ux * 7; g.vy = p.uy < 0 ? -6 : -2.5; g.flung = 0.7; g.y -= 0.02; } noise(w, p.x2, p.y2, 4, 'thud'); } else noise(w, p.x2, p.y2, 4, 'thud');
  if (cut && p.door >= 0) { const d = w.doors[p.door], L = w.lv.doors[p.door]; d.open = true; d.auto = 0; d.dir = p.ux; fx(w, 'burst', L.x, L.y - 1.1, p.ux); } else if (cut && p.solid) { const V = [h.vx, h.vy, h.mighty, h.up]; h.vx = p.ux * 6; h.vy = p.uy * 6; const at = p.ux ? { x: p.x, y: h.y, px: p.x, py: h.y, vx: h.vx, vy: 0 } : { x: h.x, y: h.y, px: h.x, py: h.y, vx: 0, vy: h.vy }; knockThrough(w, at, p.solid, p.solid.k === 'slab'); [h.vx, h.vy, h.mighty, h.up] = V; }
}
/** And whoever's behind him. */
export function domino(w: World, g: Guard) {
  const h = w.hero, f = Math.sign(g.x - h.x) || h.f; if (!has(w, 'x.domino')) return; const o = w.guards.filter((q) => q !== g && fair(w, q) && (q.x - g.x) * f > 0.1 && Math.abs(q.x - g.x) < T.inchFar * (has(w, 'inch.far') ? 2 : 1) && Math.abs(q.y - g.y) < 0.8 && clear(w, g.x, g.y - 1, q.x, q.y - 1)).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0]; if (!o) return; pair(w, 'x.domino', o.x, o.y - 1.1); fx(w, 'punch', o.x, o.y - 1.1, 1, o.id); knockOut(w, o, false); if (down(o)) { o.vx = f * 6; o.vy = -2; o.flung = 0.7; }
}

// ---------------------------------------------------------------- the flurry

/** Who, in what order, in one number. */
export const packMen = (ids: number[]) => ids.reduceRight((n, i) => n * 64 + i + 1, 0);
const unpack = (n: number) => { const l: number[] = []; for (; n > 0 && l.length < 6; n = Math.floor(n / 64)) l.push((n % 64) - 1); return l; };
export const mostMen = (w: World) => (has(w, 'flurry.five') ? 5 : 3);
const farMen = (w: World) => T.flurryFar * (has(w, 'flurry.five') ? 1.6 : 1);
/** As much of that line as he could run, and where he'd pull up. */
export function rush(w: World, ids: number[]): { ids: number[]; end: [number, number] } {
  const h = w.hero, out: number[] = []; let x = h.x, y = h.y, left = farMen(w), f = h.f; for (const i of ids) { const g = w.guards[i]; if (!g || out.includes(i) || out.length >= mostMen(w) || !fair(w, g)) break; const d = Math.hypot(g.x - x, g.y - y); if (d > left || Math.abs(g.y - y) > 1.6 || !clear(w, x, y - 1, g.x, g.y - 1)) break; left -= d; if (Math.abs(g.x - x) > 0.1) f = Math.sign(g.x - x); out.push(i); x = g.x; y = g.y; }
  const X = [1.3, 1, 0.7, -0.8, 0].map((d) => x + f * d).find((q) => free(w, q, y - 0.001, 1.6) && under(w, q, y) && clear(w, x, y - 0.8, q, y - 0.8)) ?? x; return { ids: out, end: [X, y] };
}
/** Left to himself: the nearest one that way, and then whoever's nearest to him. */
export function chain(w: World, dx: number, dy: number): number[] {
  const h = w.hero, m = Math.hypot(dx, dy) || 1, ok = w.guards.filter((g) => fair(w, g)), ids: number[] = []; let x = h.x, y = h.y; for (let n = 0; n < mostMen(w); n++) { const g = ok.filter((o) => !ids.includes(o.id) && Math.abs(o.y - y) < 1.6 && (n || ((o.x - x) * dx + (o.y - y) * dy) / (m * (Math.hypot(o.x - x, o.y - y) || 1)) > 0.6) && clear(w, x, y - 1, o.x, o.y - 1)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!g) break; ids.push(g.id); x = g.x; y = g.y; } return rush(w, ids).ids;
}
function flurry(w: World, dx: number, dy: number, to: number) {
  const h = w.hero, r = rush(w, to > 0 ? unpack(to) : chain(w, dx, dy)); if (h.focus < 2 || !r.ids.length || !['ground', 'air', 'fly'].includes(h.st)) return nope(w); h.focus -= 2; h.tool = null; h.wait.flurry = 0.5; halt(h); w.k.run = { ids: r.ids, n: 0, end: r.end }; h.st = 'zip'; h.tow = 5; h.t = 0; h.pipe = -1; h.leapt = false; fx(w, 'flurry', h.x, h.y - 0.9, r.ids.length);
}
/** Too quick to see. */
export function dash(w: World) {
  const h = w.hero, r = w.k.run; h.vx = h.vy = 0; h.peak = h.y; h.inv = Math.max(h.inv, 0.35); if (!r || h.t > 2.5) { w.k.run = null; h.tow = 0; toAir(h); return; } let s = T.flurryRun * DT;
  while (s > 0) {
    const g = w.guards[r.ids[r.n]], [X, Y] = g ? [g.x, g.y] : r.end!, dx = X - h.x, dy = Y - h.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.05) h.f = Math.sign(dx); if (d > s) { h.x += (dx / d) * s; h.y += (dy / d) * s; h.vx = h.f * T.flurryRun; return; } h.x = X; h.y = Y; s -= d;
    if (g) { if (fair(w, g)) { offFlight(w, g); stun(g, 1.4); g.vx = 0; fx(w, 'cutdown', g.x, g.y - 1.1, r.n, g.id); } r.n++; continue; }
    w.k.run = null; w.k.fall = { ids: r.ids, t: 0.42 }; h.tow = 0; h.t = 0; h.h = 1.6; h.vx = 0; if (under(w, h.x, h.y) || under(w, h.x, h.y + 0.02)) h.st = 'ground'; else toAir(h); fx(w, 'pulled', h.x, h.y - 0.9, h.f); return;
  }
}
/** And then they do. */
function falls(w: World) {
  const q = w.k.fall; if (!q || (q.t -= DT) > 0) return; w.k.fall = null; for (const i of q.ids) { const g = w.guards[i]; if (!fair(w, g)) continue; fx(w, 'punch', g.x, g.y - 1.1, 1, g.id); knockOut(w, g, false); if (g.st === 'ko' && has(w, 'flurry.tie')) { g.tied = true; fx(w, 'tied', g.x, g.y - 0.6, 0, g.id); } } noise(w, w.hero.x, w.hero.y, 6, 'scuffle'); fx(w, 'flurried', w.hero.x, w.hero.y - 1, q.ids.length); dressed(w, q.ids);
}

// ---------------------------------------------------------------- all of it

export function kitTap(w: World, k: PowerId) {
  const h = w.hero; if (k === 'behind') {
    const on = w.k.tail; if (on) { const o = has(w, 'behind.swap') ? shadowed(w, on.id, 2.6) : null; if (o) { w.k.tail = { id: o.id, t: on.t, off: 0, on: 0 }; fx(w, 'behind', o.x, o.y - 1, 1, o.id); } else stepOff(w); return; }
    const g = shadowed(w); if (!g || h.st !== 'ground' || h.focus < 1 || h.giant > 0) return nope(w); h.focus--; halt(h); h.tool = null; h.gun = false; w.k.tail = { id: g.id, t: T.behindTime, off: 0, on: 0 }; fx(w, 'behind', g.x, g.y - 1, 0, g.id); return;
  }
  const i = lockable(w); if (i < 0 || !['ground', 'air'].includes(h.st)) return nope(w); h.wait.keys = 0.4; const L = w.lv.doors[i]; h.f = Math.sign(L.x - h.x) || h.f; lock(w, i, true); noise(w, L.x, L.y, 2, 'click'); if (has(w, 'keys.all')) w.lv.doors.forEach((d, j) => { if (j !== i && Math.abs(d.y - L.y) < 0.5 && !locked(w, j) && !w.hostages.some((q) => q.st === 'free' && Math.abs(q.x - d.x) < 0.45 && Math.abs(q.y - d.y) < 1)) lock(w, j, false); });
}
export function kitCast(w: World, k: PowerId, dx: number, dy: number, to = -1) {
  const h = w.hero; if (!ready(h, k) && !owed(w, k)) return; if (k === 'rifle') return shootRifle(w); if (k === 'inch') return punch(w, dx, dy); if (k === 'flurry') return flurry(w, dx, dy, to); if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx);
  if (k === 'portal') { const p = gateSpot(w, dx, dy), two = owed(w, k); if (!p.ok) return nope(w); if (!two) { w.k.gates = []; w.k.been = []; h.wait.portal = 0.3; } w.k.gates = [...w.k.gates, { x: p.x, y: p.y, flat: p.flat }]; if (two) { w.k.gateT = T.portalTime; h.tool = null; } fx(w, 'portal', p.x, p.y - 1, w.k.gates.length - 1); noise(w, h.x, h.y, 3, 'whoosh'); return; }
  if (k === 'hard') { const s = slab(w, dx, dy, to); if (!s || !s.ok) return nope(w); const { ok: _, ...q } = s; h.wait.hard = 0.35; w.k.light = [...w.k.light, q]; h.tool = null; fx(w, 'hard', (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, q.up ? 1 : 0); noise(w, h.x, h.y, 3, 'hum'); return; }
  if (k === 'bounce') { const p = trampSpot(w, dx, dy); if (!p.ok) return nope(w); h.wait.bounce = 0.4; h.tool = null; w.k.tramps = [...w.k.tramps, { id: w.tick, x: p.x, y: p.y }]; w.ev.push({ k: 'beam', what: 'toss', x: h.x, y: h.y - 1, x2: p.x, y2: p.y - 0.3, thing: 'tramp' }); fx(w, 'bounce', p.x, p.y - 0.4); noise(w, p.x, p.y, 3, 'click'); }
}
export function stepKit(w: World) {
  const k = w.k; gates(w); light(w); bounces(w); falls(w); if (k.wire && (k.wire.t -= DT) <= 0) k.wire = null;
  if (k.darts.length) { for (const q of k.darts) { q.t -= DT; const g = w.guards[q.id]; if (q.t <= 0 && fair(w, g)) { say(w, g, ['I\u2019ll just\u2026', 'So tired\u2026', 'Five minutes\u2026'][g.id % 3]); sleep(w, g); } } k.darts = k.darts.filter((q) => q.t > 0); }
  if (k.locks.length) k.locks = k.locks.filter((l) => !(w.doors[l.i].open && w.doors[l.i].auto <= 0)); // somebody's had it off its hinges
}
/** With a key in the door, you can go through it and it'll lock itself behind you. */
export const keyed = (w: World, i: number) => { if (!locked(w, i)) return; if (w.k.locks.some((l) => l.i === i && l.hand)) w.k.locks = w.k.locks.filter((l) => l.i !== i); else w.doors[i].auto = 0.8; };
/** Across it goes. No key: it'll hold a man for a bit. */
export function bolt(w: World, i: number) { const L = w.lv.doors[i], d = w.doors[i]; w.hero.f = Math.sign(L.x - w.hero.x) || w.hero.f; d.open = false; d.auto = 0; w.k.locks = [...w.k.locks, { i, hp: T.boltTime, hand: true }]; fx(w, 'bolted', L.x, L.y - 1); }
/** Stopped by something you can see through. */
export const halts = (w: World, x: number, y: number, dx: number, dy: number, mine = false) => { let t = 1; if (!(mine && has(w, 'hard.pass'))) for (const s of w.k.light) t = Math.min(t, segBox(x, y, dx, dy, s)); return t; };
