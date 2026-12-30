import { CRUISE, LANDED, type Blimp, type Skin } from './blimp';
import { toward } from './geom';
import { roomAt, down, DT, fx, grounded, kill, killHostage, knockOut, noise, say, stun, upright, type Guard, type Target, type World } from './sim';
import { CRUNCH, FLOAT, leapOff } from './place';
import { things, whole } from './wreck';
import type { Level } from './level';
/** An airship's own rules: what you can stand on, what holds it up, and what happens to anybody who comes off it. */
export interface AloftS { /** Valves you've opened, or bags somebody's put a hole in; how much is left in each; and when it'll feel it. */ open: boolean[]; gas: number[]; due: number[]; /** Which end's low, from -1 to 1, and which way it's going. */ list: number; to: number; /** How far it's sunk, and how fast. */ sunk: number; vs: number; /** Seconds since the last of the gas went; since it touched down. */ fall: number; down: number; from?: number; /** Helium, and where. */ squeak: { x: number; y: number; t: number }[] }
export const aloft0 = (lv: Level): AloftS | null => { const n = lv.out?.blimp?.cells.length; return n === undefined ? null : { open: Array(n).fill(false), gas: Array(n).fill(1), due: Array(n).fill(0), list: 0, to: 0, sunk: 0, vs: 0, fall: 0, down: 0, squeak: [] }; };
export const aloft1 = (a: AloftS | null): AloftS | null => a && { ...a, open: a.open.slice(), gas: a.gas.slice(), due: a.due.slice(), squeak: a.squeak.map((q) => ({ ...q })) };
/** Steeper than this and there's no standing on it; steeper than this and you'd think twice. */
export const STEEP = 0.8, WARY = 0.5;
/** The top of the balloon at x, and which way it slopes. Where there's a deck on it, that. */
export function crown(l: Level, x: number): { y: number; slope: number; s: Skin } | null {
  const o = l.out?.blimp; if (!o) return null; for (const s of o.skins) { if (x <= s.x0 || x >= s.x1) continue; const u = (x - s.cx) / s.a; if (Math.abs(u) > 0.995) return null; const k = Math.sqrt(1 - u * u), y = s.cy - s.b * k; return s.flat !== undefined && y < s.flat ? { y: s.flat, slope: 0, s } : { y, slope: (s.b * u) / (s.a * k), s }; } return null;
}
/** Feet on the balloon. */
export function perched(l: Level, x: number, y: number) { const c = crown(l, x); return !!c && Math.abs(c.slope) <= STEEP && Math.abs(y - c.y) < 0.07; }
/** Too steep to stop on. */
export const slick = (l: Level, x: number, y: number) => { const c = crown(l, x); return !!c && Math.abs(c.slope) > STEEP && y > c.y - 0.1 && y < c.y + 0.6 && !decked(l, x, y, c.y); };
/** There's a deck over that bit, and he's on it. */
function decked(l: Level, x: number, y: number, top: number) { return l.solids.some((s) => s.k === 'slab' && s.x0 < x && s.x1 > x && s.y0 < top + 0.02 && s.y0 > top - 1.2 && y < s.y0 + 0.1); }
/** Nothing holding you up but gas. */
export const springy = (l: Level, x: number, y: number) => { const c = crown(l, x); return !!c && c.slope !== 0 && Math.abs(y - c.y) < 0.12 && !decked(l, x, y, c.y); };
/** Coming down on it, or walking along it. True if it'll hold him. Too steep, and he's off down the side. */
export function lands(l: Level, b: { x: number; y: number; vx: number; vy: number }, x: number, y: number): boolean {
  const c = crown(l, b.x); if (!c) return false; const o = crown(l, x), on = !!o && Math.abs(y - o.y) < 0.07 && b.vy >= -0.01; if (b.y < c.y && !(on && b.y > c.y - 0.16) ) return false; if (b.y > c.y + 0.55 || y > (o?.y ?? c.y) + 0.55) return false; if (decked(l, b.x, b.y, c.y)) return false;
  b.y = c.y; if (Math.abs(c.slope) <= STEEP) return true; const d = Math.sign(c.slope), v = Math.max(3, Math.abs(b.vx), b.vy * 0.6); b.vx = d * Math.min(9, v); b.vy = Math.min(14, Math.abs(c.slope) * v * 0.6); return false;
}
/** How far down the street is now. */
export const alt = (w: World) => (w.lv.out!.blimp!.street < 20 ? w.lv.out!.blimp!.street : w.lv.out!.blimp!.street - w.air!.sunk);
/** Past this there's nothing left to catch hold of. */
export const OVER = 7;
const past = (w: World) => Math.min(OVER, alt(w) - 0.6);
/** How long the engines take to stop, once there's nobody telling them not to. */
export const SPOOL = 4.5;
export const cruising = (w: World) => (w.lv.out!.blimp!.v || CRUISE) * Math.max(0, 1 - w.place!.halt / SPOOL);
/** All of it gone. */
export const flat = (w: World) => !!w.air && w.air.open.every(Boolean);
/** How long from the last of the gas to the ground. */
export const SINK = 5.5;
const ease = (k: number) => { const u = Math.max(0, Math.min(1, k)); return u * u * u * (u * (u * 6 - 15) + 10); };
/** Somebody's opened it, or put a hole in it. */
export function vent(w: World, i: number, hole = false) {
  const a = w.air, q = w.lv.out?.blimp?.cells[i]; if (!a || !q || a.open[i]) return; a.open = a.open.map((v, k) => v || k === i); a.due = a.due.map((v, k) => (k === i ? 1.3 : v)); const x = hole && q.bag ? q.bag.x : q.x, y = hole && q.bag ? q.bag.y - 4.2 : q.y - 1.1; fx(w, hole ? 'burstbag' : 'vent', x, y, i); noise(w, q.x, q.y, 11, 'gas'); a.squeak = [...a.squeak, { x, y: q.y, t: 14 }];
}
/** Has he had a lungful of it? */
export const squeaky = (w: World, x: number, y: number) => !!w.air && w.air.squeak.some((q) => Math.abs(q.x - x) < 7 && Math.abs(q.y - y) < 4.5);
/** The valves, when they aren't what you came for. */
export function valves(w: World): Target[] {
  const a = w.air, l = w.lv.out?.blimp?.cells, h = w.hero; if (!a || !l || w.lv.goal?.k === 'stop' || w.over) return []; const by = (x: number, y: number) => (h.soul ? Math.abs(x - h.soul.x) < 1.5 && Math.abs(y - h.soul.y) < 1.7 : h.st === 'ground' && Math.abs(x - h.x) < 1 && Math.abs(y - h.y) < 0.5); return l.flatMap((q, i) => (!a.open[i] && by(q.x, q.y) ? [{ kind: 'valve' as const, id: i, x: q.x, y: q.y - 1.75, label: 'Let the gas out' }] : []));
}
/** It drops at one end. You knew that was coming. The ones inside stagger; the ones outside go down the deck, and some of them run out of it. */
function lurch(w: World, side: number, hard: number) {
  const d = Math.sign(side); fx(w, 'lurch', w.hero.x, w.hero.y, side); for (const g of w.guards) {
    if (!upright(g) || ['stun', 'yield', 'away'].includes(g.st) || g.stair >= 0 || g.gone > 0 || g.float > 0 || g.ice > 0 || g.frog > 0 || g.flung > 0 || g.seat >= 0 || g.rope || !grounded(w, g.x, g.y)) continue; const out = roomAt(w.lv, g.x, g.y - 0.8), open = out < 0 || w.lv.rooms[out].style === 'deck'; stun(g, (open ? 1.9 : 0.9) + (g.id % 3) * 0.2); g.excused = true; if (Math.abs(side) > 0.25) g.vx = d * (open ? 6.5 : 2.6) * hard;
  }
  if (d) for (const q of w.chairs) if (w.hero.seat !== q.id) q.vx += d * 3.4;
}
/** It's down. The ground's where it ought to be. */
function touchdown(w: World) {
  const a = w.air!, o = w.lv.out!, s = LANDED - o.blimp!.street; a.down = DT; a.vs = 0; w.lv = { ...w.lv, deep: LANDED, solids: w.lv.solids.map((q) => (q.k === 'ground' ? { ...q, y0: q.y0 + s, y1: q.y1 + s } : q)), out: { ...o, blimp: { ...o.blimp!, street: LANDED } } }; a.sunk = 0; a.to = 0;
  for (const b of [w.hero, ...w.guards, ...w.hostages, ...w.chairs, ...w.goats]) if (b.y > LANDED) { b.y += Math.max(LANDED - b.y, s); b.py = b.y; } fx(w, 'touchdown', (w.lv.building.x0 + w.lv.building.x1) / 2, LANDED); lurch(w, 0, 0); noise(w, w.hero.x, w.hero.y, 30, 'thud');
}
/** Off the side, with a parachute, and awake enough to have opened it. */
export function drops(w: World, g: Guard): boolean {
  if (g.pack !== 2) return false; const f = w.lv.out!.blimp!.f, low = alt(w); g.t += DT; if (g.y >= low) { g.y = low; g.vx = g.vy = 0; g.x -= f * cruising(w) * DT; g.pack = 3; return true; } g.vy = toward(g.vy, FLOAT, 30 * DT); g.vx = toward(g.vx, -f * Math.max(1.2, cruising(w) * 0.7), 5 * DT); g.x += g.vx * DT; g.y = Math.min(low, g.y + (g.vy - w.air!.vs) * DT); g.top = g.y; return true;
}
/** Anybody who works outside has one. */
export const wears = (g: Guard) => g.pack === 1 || g.cop;
/** Somebody's got to pull the cord, and it isn't going to be a man who's out cold. */
const pulls = (g: Guard) => wears(g) && upright(g) && g.ice <= 0 && g.frog <= 0 && !g.risen;
/** Nothing behind him for it to catch on. */
const behind = (w: World, g: Guard) => { const f = w.lv.out!.blimp!.f; return !w.lv.solids.some((q) => q.k !== 'ground' && (f > 0 ? q.x0 < g.x + 0.9 : q.x1 > g.x - 0.9) && q.y1 > g.y - 4.6); };
function overboard(w: World, by: number) {
  const low = alt(w), edge = Math.min(3, low - 0.3); for (const g of w.guards) {
    if (g.y > low && g.st !== 'away' && g.gone <= 0) { const v = g.vy; g.y = low; g.vy = Math.min(0, v); if (g.pack === 3 || g.st === 'dead') g.top = low; } // it comes up to meet them
    if (g.st === 'away' || g.gone > 0 || g.st === 'pinned' || g.st === 'held' || g.st === 'lift' || g.rope || g.pack === 2 || Math.abs(g.x) > 260 || (g.y < edge && !(g.vy > 6 && low > 8 && pulls(g) && !grounded(w, g.x, g.y) && behind(w, g)))) continue; if (g.pack === 3 || g.st === 'dead') { if (g.y > low - 0.2) g.x -= by; continue; }
    if (low > 8 && pulls(g)) { if (g.vy < 6) continue; g.helm = false; knockOut(w, g, true, false); if ((g.st as string) === 'dead') continue; g.st = 'ko'; g.pack = 2; g.nap = 0; g.flung = 0; g.slip = -1; g.found = true; g.t = 0; fx(w, 'canopy', g.x, g.y - 1.4, 0, g.id); continue; }
    if (low < 8 && g.y > low - 0.2) { if (upright(g)) knockOut(w, g, false); g.found = true; g.x -= by; continue; } if (g.y > past(w) && low >= 8) { if (!g.cop) w.stats.plunge = Math.max(w.stats.plunge, low - g.top); g.helm = false; kill(w, g, 'plummet', !down(g) || g.by > 0); }
  }
  for (const q of w.chairs) if (q.y > low) { q.y = low; q.vy = Math.min(0, q.vy); } for (const q of w.chairs) if (q.y > low - 0.2 && w.hero.seat !== q.id) q.x -= by; for (const q of w.hostages) if (q.y > low - 0.4 && q.st !== 'safe' && q.st !== 'dead') killHostage(w, q);
}
/** Once a tick. */
export function flies(w: World, o: Blimp, dt: number) {
  const a = w.air!, p = w.place!, h = w.hero, by = o.f * cruising(w) * dt; if (p.halt && p.halt < SPOOL) p.halt = Math.min(SPOOL, p.halt + dt); if (!p.halt && !w.ghost) { const q = things(w.lv).find((s) => s.k === 'cockpit' || s.k === 'helm'); if (q && !whole(w, q)) { p.halt = DT; fx(w, 'cutout', q.x, q.y - 1); noise(w, q.x, q.y, 14, 'thud'); } }
  if (!w.ghost && w.lv.goal?.k !== 'stop') for (const q of things(w.lv)) if (q.k === 'valve' && !whole(w, q)) vent(w, o.cells.findIndex((c) => Math.abs(c.x - q.x) < 0.2 && Math.abs(c.y - q.y) < 0.2)); // broken is as good as open
  if (!w.ghost) for (const q of things(w.lv)) if (q.k === 'gasbag' && !whole(w, q)) { const i = o.cells.findIndex((c) => c.bag && Math.abs(c.bag.x - q.x) < 0.2 && Math.abs(c.bag.y - q.y) < 0.2); if (i >= 0 && !a.open[i]) { if (w.lv.goal?.k === 'stop' && !w.items[i]) w.items[i] = true; vent(w, i, true); } }
  a.gas = a.gas.map((v, i) => (a.open[i] ? Math.max(0, v - dt / 3.2) : v)); if (a.squeak.length) a.squeak = a.squeak.map((q) => ({ ...q, t: q.t - dt })).filter((q) => q.t > 0);
  a.due.forEach((v, i) => { if (v <= 0) return; a.due = a.due.map((q, k) => (k === i ? q - dt : q)); if (a.due[i] > 0) return; const s = o.cells[i].side; a.to = Math.max(-1, Math.min(1, a.to + s * 0.75)); lurch(w, s, 1); });
  a.list += (a.to - a.list) * Math.min(1, dt * 1.5); const n = a.open.filter(Boolean).length, all = n === a.open.length;
  if (!a.down) { const was = a.sunk; if (all && a.due.every((v) => v <= 0)) { if (!a.fall) { a.fall = DT; if (!p.halt) p.halt = DT; a.from = a.sunk; fx(w, 'sinking', h.x, h.y); } a.fall += dt; const k = a.fall / SINK; a.sunk = a.from! + (o.street - LANDED - a.from!) * ease(k); a.to = o.f * -0.25 * (1 - k); if (k >= 1 && !w.ghost) { touchdown(w); return; } } else a.sunk += (n * 3 - a.sunk) * Math.min(1, dt * 0.7); a.vs = dt > 0 ? (a.sunk - was) / dt : 0; } else a.down += dt;
  for (const g of w.guards) { if (g.stair >= 0 || g.gone > 0 || g.rope || g.st === 'away' || g.st === 'pinned' || g.st === 'held' || g.st === 'lift' || g.float > 0) continue; const c = crown(w.lv, g.x); if (!c || c.slope === 0 || Math.abs(g.y - c.y) > 0.12 || decked(w.lv, g.x, g.y, c.y)) continue; const d = Math.sign(c.slope); if (upright(g)) { if (g.st !== 'stun') { stun(g, 1); if (!w.ghost) say(w, g, ['Whoa.', 'No, no, no.', 'Who polishes this?'][g.id % 3]); } g.vx = d * Math.min(7, Math.max(2.4, Math.abs(g.vx) + 6 * dt)); } else if (down(g)) g.vx += d * (Math.abs(c.slope) + 0.45) * 17 * dt; } // it's a balloon: there's nothing to hold on to
  overboard(w, by); if (h.st === 'dead' && h.y > past(w) && !p.left) { p.left = true; } if (p.left || w.over || h.st === 'dead' || h.st === 'fly' || h.y < past(w) || p.crash) return; if (w.ghost) p.off = true; else leapOff(w, false);
}
/** They're in the clouds, and that's the last anybody sees of them. */
export function vanish(w: World): boolean { if (!w.lv.out?.blimp) return false; if (w.place!.crash < CRUNCH) return true; w.over = 3; fx(w, 'gone', w.hero.x, w.hero.y); return true; }
