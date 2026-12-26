import { meant } from './feats';
import { goat } from './goat';
import { pair } from './pairs';
import { T } from './tuning';
import { beamUp, canCast, clear, cloneWorld, cutFloor, down, DT, fair, free, fx, goTo, has, knockOut, launch, mindAt, noise, odd, reach, say, sleep, spanOf, steel, step, stun, under, upright, type Guard, type Hostage, type World } from './sim';
import type { Glimpse } from './feats';
import type { Solid } from './level';

/** The ones that move people about. */
export interface TrickS {
  /** Who's up there, and how long you've got to say where he goes. */ beam: { id: number; t: number } | null;
  /** Whose place you're in, on your knees with your hands behind your back. */ knelt: number;
  /** Who it's got in there, and how long since it swallowed. */ gut: { id: number; t: number } | null;
  /** Men who've remembered they had something to do, and which way. */ busy: { id: number; f: number; t: number; /** Where he'd got to, and how long since he got any further. */ x: number; still: number }[]; /** When somebody last had an excuse. */ hum: number;
}
export const trick0 = (): TrickS => ({ beam: null, knelt: -1, gut: null, busy: [], hum: -999 });
export const trick1 = (k: TrickS): TrickS => ({ beam: k.beam && { ...k.beam }, knelt: k.knelt, gut: k.gut && { ...k.gut }, busy: k.busy.length ? k.busy.map((q) => ({ ...q })) : k.busy, hum: k.hum });

// ---------------------------------------------------------------- the light

/** What's between him and the sky. */
const over = (w: World, x: number, y: number): Solid[] => w.lv.solids.filter((s) => s.x0 < x + 0.3 && s.x1 > x - 0.3 && s.y1 <= y - 1.6);
const roof = (w: World, g: { x: number; y: number }): Solid | null => { const l = over(w, g.x, g.y), s = l[0]; return l.length === 1 && s.k === 'slab' && s.x1 - s.x0 > 2 && !steel(w.lv).some((q) => Math.abs(q.y0 - s.y0) < 0.1 && q.x0 < g.x + 0.6 && q.x1 > g.x - 0.6) ? s : null; };
/** Anyone with nothing over his head, or with a skylight, nothing much. */
export const skyward = (w: World, g: Guard) => { const h = w.hero; return g.stair < 0 && Math.abs(g.x - h.x) < T.beamFar && Math.abs(g.y - h.y) < T.beamFar && (!over(w, g.x, g.y).length || (has(w, 'abduct.roof') && !!roof(w, g))); };
export function abduct(w: World, g: Guard) {
  const h = w.hero, s = over(w, g.x, g.y).length ? roof(w, g) : null; if (s) { cutFloor(w, s, g.x - 0.95, g.x + 0.95); fx(w, 'skylight', g.x, s.y0, 0.95); noise(w, g.x, g.y - 3, 8, 'smash'); }
  h.wait.abduct = T.abductWait; h.tool = 'abduct'; fx(w, 'abduct', g.x, g.y - 1, 0, g.id); noise(w, h.x, h.y, 2, 'click'); const x = g.x, y = g.y, f = g.f; beamUp(g); w.k.beam = { id: g.id, t: T.abductTime };
  if (has(w, 'x.fair') && !w.goats.some((q) => q.st !== 'lie')) { w.goats = [...w.goats, goat(w.tick * 2 + 1, x, y - 0.1, f)]; pair(w, 'x.fair', x, y - 0.6); }
}
/** Where the light would put him: the first thing under the sky there, whatever that is, and properly on it. */
export function setDown(w: World, dx: number): { x: number; y: number; on: number } | null {
  const h = w.hero, B = w.lv.bounds, X = Math.max(B.x0 + 1, Math.min(B.x1 - 1, h.x + Math.max(-T.beamFar, Math.min(T.beamFar, dx)))), y0 = B.y0 - 6, L = B.y1 - y0 + 4, at = (x: number) => y0 + L * reach(w, x, y0, 0, L);
  const fit = (x: number) => { const y = at(x); return y >= y0 + L || Math.abs(at(x - 0.28) - y) > 0.06 || Math.abs(at(x + 0.28) - y) > 0.06 || !free(w, x, y - 0.02, 1.7) ? null : y; }, men = w.guards.filter((g) => fair(w, g) && g.id !== w.k.beam?.id && upright(g)), soon = (g: Guard) => g.x + g.vx * 0.7;
  for (const g of men.filter((g) => Math.abs(soon(g) - X) < 1.4).sort((a, b) => Math.abs(soon(a) - X) - Math.abs(soon(b) - X))) { const y = fit(soon(g)); if (y !== null && Math.abs(g.y - y) < 0.6) return { x: soon(g), y, on: g.id }; } // near enough to somebody: on his head
  for (const d of [0, -0.3, 0.3, -0.6, 0.6]) { const x = X + d, y = fit(x); if (y !== null) return { x, y, on: men.find((g) => Math.abs(g.x - x) < 0.8 && Math.abs(g.y - y) < 0.6)?.id ?? -1 }; } return null;
}
/** What becomes of him there. */
export function dropView(w: World, dx: number): { x: number; y: number; out: number[]; dead: number[] } | null {
  const q = w.k.beam, p = setDown(w, dx); if (!q || !p) return null; const c = cloneWorld(w), was = new Set(w.guards.filter(down).map((g) => g.id)); c.hero.inv = 9; step(c, { mx: 0, my: 0, cast: [dx, 0] }); for (let i = 0; i < 80; i++) step(c, { mx: 0, my: 0 });
  const l = c.guards.filter((g) => down(g) && !was.has(g.id)); return { x: p.x, y: p.y, out: l.filter((g) => g.st !== 'dead').map((g) => g.id), dead: l.filter((g) => g.st === 'dead').map((g) => g.id) };
}
export function deliver(w: World, dx: number): boolean { const q = w.k.beam, g = q && w.guards[q.id], p = setDown(w, dx); if (!q || !g || !p || g.gone <= 0) return false; g.ox = p.x; g.oy = p.y; g.gone = Math.min(g.gone, 0.7); g.t = -1; w.k.beam = null; w.hero.tool = null; fx(w, 'beamdown', p.x, p.y, 0, g.id); return true; }
/** Back again, and what's underneath him. True if that was that. */
export function touchdown(w: World, g: Guard): boolean {
  if (w.k.beam?.id === g.id) { w.k.beam = null; if (w.hero.tool === 'abduct') w.hero.tool = null; return false; } const o = w.guards.find((q) => q !== g && fair(w, q) && Math.abs(q.x - g.x) < 0.8 && Math.abs(q.y - g.y) < 0.6); if (!o) { if (!has(w, 'abduct.out') && !has(w, 'x.freight')) stun(g, 2.4); return false; }
  fx(w, 'pounce', o.x, o.y - 1, 9, o.id); noise(w, o.x, o.y, 6, 'thud'); knockOut(w, o, true); knockOut(w, g, true); return true;
}

// ---------------------------------------------------------------- whatever lives under your cape

/** Down he goes. */
export function gulp(w: World, g: Guard) {
  const h = w.hero; if (has(w, 'goo.keep')) return; sleep(w, g); if (g.st !== 'ko') return; g.nook = -2; g.tied = g.found = true; w.k.gut = { id: g.id, t: 0 }; h.goo = 0; h.gun = false; h.tool = 'goo'; h.wait.goo = 0;
}
const mouth = (w: World): [number, number] => { const h = w.hero; return [h.x, h.y - Math.min(1.2, h.h * 0.75)]; };
/** Out he comes, at a fair speed. */
export function spew(w: World, dx: number, dy: number, hard = T.spew) {
  const q = w.k.gut, h = w.hero, g = q && w.guards[q.id]; w.k.gut = null; h.tool = null; if (!g || g.nook !== -2) return; const m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, [x, y] = mouth(w), k = Math.min(1, reach(w, x, y, ux * 0.8, uy * 0.8)) * 0.7; if (Math.abs(dx) > 0.1 && h.st !== 'cling') h.f = Math.sign(dx);
  g.nook = -1; g.tied = g.found = false; g.x = g.px = free(w, x + ux * k, y + 0.2, 0.4) ? x + ux * k : x; g.y = g.py = g.top = free(w, g.x, y + uy * k + 0.2, 0.4) ? y + uy * k + 0.2 : y + 0.2; g.vx = g.vy = 0; launch(g, ux * hard, uy * hard - 1.5); g.f = -(Math.sign(ux) || h.f); fx(w, 'spatout', g.x, g.y - 0.2, Math.sign(ux) || h.f, g.id); noise(w, h.x, h.y, 6, 'splash');
}
/** The way he'd go, and who he'd hit. */
export function spewView(w: World, dx: number, dy: number): Omit<Glimpse, 'c'> | null {
  const id = w.k.gut?.id ?? -1; if (id < 0) return null; const c = cloneWorld(w), was = new Set(w.guards.filter(down).map((g) => g.id)), pts: [number, number][] = [mouth(w)]; c.hero.inv = 9; step(c, { mx: 0, my: 0, cast: [dx, dy] });
  for (let i = 0; i < 90; i++) { const g = c.guards[id]; pts.push([g.x, g.y - 0.3]); if (i > 3 && Math.hypot(g.vx, g.vy) < 1) break; step(c, { mx: 0, my: 0 }); } const l = c.guards.filter((g) => (down(g) && !was.has(g.id)) || (g.id === id && g.st === 'dead')); return { pts, out: l.filter((g) => g.st !== 'dead').map((g) => g.id), dead: l.filter((g) => g.st === 'dead').map((g) => g.id) };
}
function stepGut(w: World) { const q = w.k.gut, h = w.hero; if (!q) return; q.t += DT; const g = w.guards[q.id]; if (!g || g.nook !== -2) { w.k.gut = null; if (h.tool === 'goo') h.tool = null; return; } if (q.t > T.gutTime || w.over || h.st === 'dead') spew(w, h.f, 0, 1.6); else if (h.tool === null && !h.gun && canCast(h)) h.tool = 'goo'; }

// ---------------------------------------------------------------- the clipboard

const THINGS = ['Just heading off.', 'Got a thing.', 'Not my department.', 'I was never here.', 'Kevin does the forms.', 'I\u2019m on my break.'];
/** He'd rather not be asked. */
const dodgy = (w: World, g: Guard) => fair(w, g) && !g.cop && !g.boss && !g.tail && !g.risen && g.stair < 0 && g.mind <= 0 && g.kind !== 'snipe' && g.kind !== 'taker' && g.nook === -1 && g.sulk <= 0 && (g.st === 'calm' || g.st === 'curious' || (g.st === 'search' && g.urge <= 0));
function stepClip(w: World) {
  const h = w.hero, on = h.clip && h.guise > 0 && !odd(h) && h.st !== 'dead'; if (!on) { if (w.k.busy.length) w.k.busy = []; return; } for (const g of w.guards) { if (w.k.busy.some((q) => q.id === g.id) || !dodgy(w, g) || Math.abs(g.y - h.y) > 0.7 || Math.abs(g.x - h.x) > T.clipFar || (h.x - g.x) * g.f < -0.1 || !clear(w, g.x, g.y - 1.5, h.x, h.y - 1)) continue; w.k.busy = [...w.k.busy, { id: g.id, f: Math.sign(g.x - h.x) || -g.f, t: 0, x: g.x, still: 0 }]; Object.assign(g, { job: 'none', aware: 0, urge: 0, st: 'calm', t: 0 }); if (w.tick - w.k.hum > 200) { w.k.hum = w.tick; say(w, g, THINGS[(g.id * 5 + w.tick) % THINGS.length]); } }
}
/** Off he goes, not looking round. True while that's what he's doing. */
export function dodging(w: World, g: Guard): boolean {
  const q = w.k.busy.find((o) => o.id === g.id), h = w.hero; if (!q) return false; const d = (h.x - g.x) * -q.f, off = () => { w.k.busy = w.k.busy.filter((o) => o !== q); return false; }; if (g.st !== 'calm' || g.stair >= 0 || !dodgy(w, g)) return off(); q.t += DT; g.seen = false; g.aware = 0; g.aimT = 0;
  if (Math.abs(h.y - g.y) > 1.5 || d < -0.8) { g.waitT = 1; return off(); } if (d > T.clipFar + 1.5) { g.vx = 0; g.f = q.f; return true; }
  q.still = Math.abs(g.x - q.x) < 0.004 ? q.still + DT : 0; q.x = g.x; const s = w.lv.spans[spanOf(w, g.x, g.y)], X = q.f > 0 ? s.x1 - 0.5 : s.x0 + 0.5, stuck = q.still > 0.7 || !under(w, g.x + q.f * 0.45, g.y) || goTo(w, g, X, s.y, T.dodge, 0.3); if (stuck) { g.vx = 0; g.f = q.f; } // nose to the wall
  if (stuck && d < T.clipNear && !has(w, 'clip.close')) { say(w, g, ['Hang on. What\u2019s that say?', 'That\u2019s a menu.', 'That\u2019s blank.'][(g.id + w.tick) % 3]); g.f = -q.f; g.aware = 0.5; g.waitT = 0.6; g.sulk = 6; return off(); } return true;
}

// ---------------------------------------------------------------- somebody else's place

/** Tied to a chair, near enough. */
export const sittable = (w: World, q: Hostage) => { const h = w.hero; return q.st === 'held' && q.stair < 0 && h.st !== 'bound' && under(w, h.x, h.y) && h.stair < 0 && !h.giant && Math.hypot(q.x - h.x, q.y - h.y) < (has(w, 'swap.far') ? 1e9 : T.aimed) && (has(w, 'swap.far') || clear(w, h.x, h.y - h.h * 0.8, q.x, q.y - 0.7)); };
/** Who you'd end up as: one of them, or one of the ones they've got. */
export function swapAt(w: World, dx: number, dy: number): { g: number; q: number } {
  const h = w.hero, i = mindAt(w, dx, dy), l = w.hostages.filter((q) => sittable(w, q)).map((q) => ({ id: q.id, x: q.x, y: q.y - 0.6 })), o = l.length ? meant(w, l, dx, dy, 1) : null; if (!o) return { g: i, q: -1 }; if (i < 0) return { g: -1, q: o.id };
  const g = w.guards[i], a = Math.atan2(dy, dx), off = (x: number, y: number) => { const b = Math.atan2(y - h.y + 1.2, x - h.x) - a; return Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) + Math.abs(Math.hypot(x - h.x, y - h.y + 1.2) - Math.hypot(dx, dy)) * 0.03; }; return off(o.x, o.y) < off(g.x, g.y - 1) ? { g: -1, q: o.id } : { g: i, q: -1 };
}
/** They're where you were, and you're where they were, and nobody counts hostages. */
export function changePlaces(w: World, id: number) {
  const h = w.hero, q = w.hostages[id], x = h.x, y = h.y; fx(w, 'swapped', q.x, q.y - 1); fx(w, 'swapped', x, y - 1); Object.assign(h, { x: q.x, px: q.x, y: q.y, py: q.y, vx: 0, vy: 0, h: 1.1, st: 'ground', pipe: -1, leapt: false, peak: q.y, f: q.f || h.f, tool: null, gun: false }); Object.assign(q, { x, px: x, y, py: y, vx: 0, vy: 0 }); h.wait.swap = T.swapWait; w.k.knelt = id;
}
/** On your knees, and not moving. */
export const kneeling = (w: World) => w.k.knelt >= 0;
export function stepKnelt(w: World) { const h = w.hero; if (w.k.knelt < 0) return; if (h.st !== 'ground' || Math.abs(h.vx) > 0.3 || h.tool || h.gun || h.x !== h.px) { w.k.knelt = -1; fx(w, 'unhide', h.x, h.y - 0.8); } }

export function stepTricks(w: World) { if (w.k.beam && (w.k.beam.t -= DT) <= -1) { w.k.beam = null; if (w.hero.tool === 'abduct') w.hero.tool = null; } stepGut(w); stepClip(w); stepKnelt(w); }
