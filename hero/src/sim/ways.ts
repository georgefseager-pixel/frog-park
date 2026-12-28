import type { Level } from './level';
import { forecast, onStreet, leapVel, newWorld, roomAt } from './sim';
/** Rooms you can leap straight into from outside with no powers, using the real game: from the roofs, the street and the pipes. */
export function waysIn(lv: Level, enough = 99): Set<number> {
  const out = new Set<number>(), w = newWorld(lv), B = lv.building; w.guards.forEach((g) => { g.st = 'ko'; g.x = 500; }); const at: [number, number, 'ground' | 'climb', number][] = [];
  for (const s of lv.solids) if (s.k === 'out') { const l = s.x1 <= B.x0, e = l ? s.x1 - 0.5 : s.x0 + 0.5; at.push([e, s.y0, 'ground', -1]); }
  lv.pipes.forEach((p, i) => { for (let y = p.y0 + 1; y < p.y1 - 1; y += 1.6) at.push([p.x, y, 'climb', i]); }); for (const b of lv.balconies) at.push([(b.x0 + b.x1) / 2, b.y, 'ground', -1]); at.push([B.x0 - 3, 0, 'ground', -1], [B.x1 + 3, 0, 'ground', -1]);
  const inside = (x: number, y: number) => { const r = roomAt(lv, x, y - 0.8); if (r >= 0) out.add(r); };
  for (const [x, y, st, pipe] of at) { if (out.size >= enough) break; Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st, pipe, peak: y, h: 1.7 }); const d = Math.sign((B.x0 + B.x1) / 2 - x); for (let a = -0.4; a < 1.4; a += 0.2) for (const p of [0.6, 1]) { const f = forecast(w, leapVel(w, d * Math.cos(a), -Math.sin(a), p)); if (f.end !== 'dead' && f.end !== 'off') inside(f.x, f.y); } }
  return out;
}
/** A door or a window you can open at street level on this side, so nobody who ends up out there is stuck. */
export const streetWay = (lv: Level, side: -1 | 1): boolean => { const l = [...lv.solids.filter((s) => s.k === 'wall' && s.y1 > -2.4 && s.y1 <= 0).map((s): [number, boolean] => [(s.x0 + s.x1) / 2, false]), ...lv.doors.filter((d) => d.y === 0).map((d): [number, boolean] => [d.x, true]), ...lv.panes.filter((p) => onStreet(lv, p)).map((p): [number, boolean] => [(p.x0 + p.x1) / 2, true])], end = side * Math.max(...l.map(([x]) => x * side)); return l.some(([x, ok]) => ok && Math.abs(x - end) < 0.3); };
/** Men you could never get to with nothing but your legs, using the real game: leaping, clinging, climbing pipes and taking the stairs. Goes no further than it has to. */
export function stranded(lv: Level): number[] {
  const w = newWorld(lv), S = lv.spans, at = (x: number, y: number) => S.findIndex((s) => Math.abs(s.y - y) < 0.3 && x >= s.x0 - 0.7 && x <= s.x1 + 0.7), post = lv.guards.map((g) => at(g.x, g.y)), got = new Set<number>(), tried = new Set<string>(); w.guards.forEach((g) => { g.st = 'ko'; g.x = 500; }); if (w.place) w.place.go = false;
  const todo: [number, number, 'ground' | 'cling' | 'climb', number, number][] = [], left = () => post.some((p) => !got.has(p)), put = (x: number, y: number, st: 'ground' | 'cling' | 'climb', side = 0, pipe = -1) => { const k = `${st}${Math.round(x / 0.8)},${Math.round(y / 0.8)}`; if (!tried.has(k)) { tried.add(k); todo.push([x, y, st, side, pipe]); } };
  const floor = (i: number) => { if (i < 0 || got.has(i)) return; got.add(i); const s = S[i]; for (let x = s.x0 + 0.1; x < s.x1; x += 1.6) put(x, s.y, 'ground'); put(s.x1 - 0.1, s.y, 'ground'); for (const q of lv.stairs) { const a = at(q.x0, q.y0), b = at(q.x1, q.y1); if (a === i) floor(b); else if (b === i) floor(a); } lv.pipes.forEach((p, n) => { if (p.x > s.x0 - 1 && p.x < s.x1 + 1 && s.y > p.y0 + 0.2 && s.y < p.y1 + 0.5) pipe(n); }); };
  const pipe = (n: number) => { const p = lv.pipes[n]; if (tried.has('p' + n)) return; tried.add('p' + n); for (let y = p.y0 + 0.6; y < p.y1; y += 1.5) put(p.x, y, 'climb', p.side, n); floor(at(p.x + p.side * 0.9, p.y0)); };
  put(lv.start.x, lv.start.y, 'ground'); floor(at(lv.start.x, lv.start.y)); for (const s of lv.solids) if (s.k === 'out') put((s.x0 + s.x1) / 2 + (s.x1 <= lv.building.x0 ? 2 : -2), s.y0, 'ground');
  while (todo.length && left()) {
    const [x, y, st, side, n] = todo.shift()!; Object.assign(w.hero, { x, y, px: x, py: y, vx: 0, vy: 0, st, side, pipe: n, peak: y, h: st === 'ground' ? 1.7 : 1.4, t: 1, f: side || 1, leapt: false });
    for (let a = 0.15; a < 3; a += 0.24) for (const p of [0.7, 1]) { if (st !== 'ground' && Math.cos(a) * side > 0.35) continue; const f = forecast(w, leapVel(w, Math.cos(a), -Math.sin(a), p)); if (f.end === 'dead' || f.end === 'pin' || f.end === 'off') continue; const i = at(f.x, f.y); if (i >= 0) floor(i); else if (f.end === 'land' || f.end === 'mantle') put(f.x, f.y, 'ground'); else if (f.end === 'cling') { const q = lv.pipes.findIndex((o) => Math.abs(o.x - f.x) < 0.7 && f.y > o.y0 && f.y < o.y1 + 0.2); if (q >= 0) pipe(q); else put(f.x, f.y, 'cling', f.pts[f.pts.length - 1][0] >= f.pts[Math.max(0, f.pts.length - 3)][0] ? 1 : -1); } }
  }
  return lv.guards.filter((_, i) => !got.has(post[i])).map((g) => lv.guards.indexOf(g));
}
