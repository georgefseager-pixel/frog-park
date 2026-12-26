import { whole, things } from './wreck';
import { fx, free, noise, reach, under, type Guard, type World } from './sim';
import { clamp } from './geom';
/** Where you put men so nobody trips over them. If a body's out of sight, you should be able to see why. */
const DT = 1 / 60;
/** How far a man in a net hangs down. */
export const BUNDLE = 1.05;
/** The underside of whatever's over his head, if anything is. */
export const ceiling = (w: World, x: number, y: number): number | null => { const k = reach(w, x, y - 1, 0, -9); return k < 1 ? y - 1 - 9 * k : null; };
/** Not in the building any more. */
export function away(g: Guard) { g.x = g.px = -900; g.y = g.py = g.top = 900; g.vx = g.vy = 0; g.tied = g.found = true; g.hung = ''; g.snag = false; }
/** Up he goes, and nobody ever looks up. With no ceiling, a cocoon goes on the wall next to you, and a net keeps going. */
export function hang(w: World, g: Guard, how: 'net' | 'silk') {
  if (g.st !== 'ko') return; const top = ceiling(w, g.x, g.y), h = w.hero; g.tied = g.found = true; g.vx = g.vy = g.flung = 0; g.slip = -1;
  if (top !== null) Object.assign(g, { hung: how, hx: g.x, hy: Math.min(g.y - 0.3, top + Math.min(BUNDLE, Math.max(0.8, g.y - top - 1.7))) }); else if (how === 'silk') Object.assign(g, { hung: how, hx: h.x, hy: h.y + 0.5 }); else { g.hung = 'sky'; fx(w, 'upup', g.x, g.y - 1, 0, g.id); }
}
/** True if he's somewhere the floor can't get at him. If it was inside something, and it's broken, he falls out. */
export function stowed(w: World, g: Guard): boolean {
  if (g.x < -800 || g.nook === -2 || (w.wolf && w.wolf.haul === g.id)) return true; if (g.nook >= 0) { const q = things(w.lv).find((o) => o.i === g.nook); if (q && whole(w, q)) return true; g.nook = -1; g.tied = g.found = false; g.vx = g.f * -2; g.vy = -2; fx(w, 'thump', g.x, g.y); } if (!g.hung) return false; const was = g.y;
  if (g.hung === 'sky') { g.vy -= 60 * DT; g.y += g.vy * DT; g.top = g.y; if (g.vy < -36) { fx(w, 'twinkle', g.x, g.y, 0, g.id); away(g); } return true; }
  g.vx = g.vy = 0; g.x += clamp(g.hx - g.x, -8 * DT, 8 * DT); g.y += clamp(g.hy - g.y, -9 * DT, 9 * DT); g.top = g.y; if (was !== g.y && Math.abs(g.y - g.hy) < 0.01) { fx(w, 'hung', g.x, g.y - BUNDLE, 0, g.id); noise(w, g.x, g.y, 3, 'creak'); }
  if (was === g.y && w.tick % 12 === 0 && [-0.4, 0, 0.4].every((d) => free(w, g.x + d, g.y, BUNDLE + 0.2))) { g.hung = ''; g.found = g.snag = false; } // somebody's had the ceiling down
  return true;
}
/** Backwards, in tugs, with a man in his teeth. Wherever it is he goes, they both go. */
export function haul(w: World, q: NonNullable<World['wolf']>) {
  const g = w.guards[q.haul]; if (!g || (g.st !== 'ko' && g.st !== 'dead')) { q.haul = -1; q.t = 0; return; }
  const v = q.t < 0.4 ? 0 : 3.8 * (0.6 + 0.4 * Math.sin(q.t * 14)), x = q.x - q.f * v * DT; if (free(w, x - q.f * 0.5, q.y - 0.05, 1) && under(w, x - q.f * 0.5, q.y)) q.x = x; g.vx = g.vy = 0; g.f = -q.f; const at = q.x + q.f * 1.99; if ((g.x - at) * q.f > 0) g.x += clamp(at - g.x, -6 * DT, 6 * DT);
  if (q.t > 2.7) { away(g); w.wolf = null; }
}
