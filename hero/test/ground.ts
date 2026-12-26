import { F, LEVELS } from '../src/sim/level';
import type { PowerId } from '../src/sim/powers';
import { newWorld, step, type Cmd, type World } from '../src/sim/sim';
import { PAIRS } from '../src/sim/ups';
/** One long lit room to try things in, and only the men you ask for. */
export const N: Cmd = { mx: 0, my: 0 }, Y = F[2], HOT = { st: 'fight', seen: true, aware: 1, f: -1 }, BAT = { ...HOT, kind: 'thug' }, STREET = { y: 0, homeY: 0, top: 0, py: 0 };
export type Man = [number, number, Record<string, unknown>?];
/** From x 10 to 25.7 with a whole floor, a door at 9.85 and another at 25.85, and an open edge past 26. `whole` false leaves the building as it is. */
export function at(kit: PowerId[], ups: string[], x: number, men: Man[] = [], whole = true, f = 2) {
  const y = F[f], w = newWorld(LEVELS.mercer(), kit, ups); if (whole) w.lv = { ...w.lv, solids: [...w.lv.solids.filter((s) => s.k !== 'slab' || Math.abs(s.y0 - Y) > 0.01 || s.x1 < 9 || s.x0 > 26), { k: 'slab', x0: 0, x1: 26, y0: Y, y1: Y + 0.3 }], spans: [...w.lv.spans.filter((s) => Math.abs(s.y - Y) > 0.01), { y: Y, x0: 0.6, x1: 28.7 }] };
  w.guards.forEach((g) => { const m = men.find((q) => q[0] === g.id); if (m) Object.assign(g, { x: m[1], px: m[1], y, py: y, top: y, homeY: y, f: 1, waitT: 99, a: m[1], b: m[1], kind: 'gun', helm: false, ...m[2] }); else { g.st = 'ko'; g.found = g.tallied = true; g.x = g.px = 500; } });
  Object.assign(w.hero, { x, px: x, y, py: y, peak: y, st: 'ground', f: 1 }); if (w.pal) Object.assign(w.pal, { x: x - 1.1, px: x - 1.1, y, py: y }); step(w, N); return w;
}
/** Everything that happened, by name; what was said; and which pairs went off. */
export const names = (w: World) => w.ev.flatMap((e) => (e.k === 'fx' ? [e.name === 'pair' ? PAIRS[e.v ?? 0] : e.name] : e.k === 'say' ? [e.text] : []));
export const run = (w: World, s: number, c: Partial<Cmd> = {}) => { const l: string[] = []; for (let i = 0; i < s * 60; i++) { step(w, { ...N, ...c }); l.push(...names(w)); } return l; };
/** Until it's so, or that many seconds. How long it took. */
export const till = (w: World, s: number, f: () => boolean, c: Partial<Cmd> = {}) => { let i = 0; for (; i < s * 60 && !f(); i++) step(w, { ...N, ...c }); return i / 60; };
export const tap = (w: World, k: PowerId) => { step(w, { ...N, pick: k }); return names(w); };
export const cast = (w: World, k: PowerId, dx: number, dy = 0) => { if (w.hero.tool !== k) tap(w, k); step(w, { ...N, cast: [dx, dy] }); return names(w); };
export const st = (w: World, i = 3) => w.guards[i].st;
