import type { Level } from './level';
import { forecast, onStreet, leapVel, newWorld, roomAt } from './sim';
/** Rooms you can leap straight into from outside with no powers, using the real game: from the roofs, the street and the pipes. */
export function waysIn(lv: Level, enough = 99): Set<number> {
  const out = new Set<number>(), w = newWorld(lv), B = lv.building; w.guards.forEach((g) => { g.st = 'ko'; g.x = 500; }); const at: [number, number, 'ground' | 'climb', number][] = [];
  for (const s of lv.solids) if (s.k === 'out') { const l = s.x1 <= B.x0, e = l ? s.x1 - 0.5 : s.x0 + 0.5; at.push([e, s.y0, 'ground', -1]); }
  lv.pipes.forEach((p, i) => { for (let y = p.y0 + 1; y < p.y1 - 1; y += 1.6) at.push([p.x, y, 'climb', i]); }); for (const b of lv.balconies) at.push([(b.x0 + b.x1) / 2, b.y, 'ground', -1]); at.push([B.x0 - 3, 0, 'ground', -1], [B.x1 + 3, 0, 'ground', -1]);
  const inside = (x: number, y: number) => { const r = roomAt(lv, x, y - 0.8); if (r >= 0) out.add(r); };
  for (const [x, y, st, pipe] of at) { if (out.size >= enough) break; Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st, pipe, peak: y, h: 1.7 }); const d = Math.sign((B.x0 + B.x1) / 2 - x); for (let a = -0.4; a < 1.4; a += 0.2) for (const p of [0.6, 1]) { const f = forecast(w, leapVel(w, d * Math.cos(a), -Math.sin(a), p)); if (f.end !== 'dead') inside(f.x, f.y); } }
  return out;
}
/** A door or a window you can open at street level on this side, so nobody who ends up out there is stuck. */
export const streetWay = (lv: Level, side: -1 | 1): boolean => { const x = side < 0 ? lv.building.x0 : lv.building.x1; return lv.doors.some((d) => d.y === 0 && Math.abs(d.x - x) < 0.6) || lv.panes.some((p) => onStreet(lv, p) && Math.abs((p.x0 + p.x1) / 2 - x) < 0.6); };
