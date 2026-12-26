import { breakPane, clear, clearShot, disarm, down, fx, has, kill, lightsOut, noise, reveal, stun, treat, upright, armed, unbind, using, takeItem, type World } from './sim';
import { costs } from './powers';
import { shielded } from './lord';
import { cable, dropLoad } from './place';
import { extras } from './extras';
import { mood } from './police';
import { segBox } from './geom';
import { harm, things } from './wreck';
import { T } from './tuning';
const DT = 1 / 60;
/** Something worth a bullet. */
export interface Mark { k: 'man' | 'lamp' | 'pane' | 'load' | 'rope' | 'box'; id: number; x: number; y: number }
/** Everything's stopped, and you're choosing. */
export interface Bead { t: number; marks: Mark[]; /** Chosen: how many have gone, and how long till the next. */ go: boolean; n: number; wait: number }
export const barrels = (w: World) => (has(w, 'quick.four') ? 4 : 2);
const same = (a: Mark, b: Mark) => a.k === b.k && a.id === b.id;
/** Where the lights hang, the same as they're drawn. */
export function bulbs(w: World, i: number): [number, number][] { const r = w.lv.rooms[i], W = r.x1 - r.x0, n = Math.max(1, Math.round(W / 4.4)); return Array.from({ length: n }, (_, k) => [r.x0 + (W * (k + 0.5)) / n, r.y0 + 0.5]); }
/** Everything you could hit from here. Nobody innocent is ever in the way. */
export function targetsFor(w: World): Mark[] {
  const h = w.hero, x = h.x, y = h.y - h.h * 0.8, R = T.quickReach, out: Mark[] = [], sees = (X: number, Y: number) => Math.hypot(X - x, Y - y) < R && clear(w, x, y, X, Y), safe = (X: number, Y: number) => !w.hostages.some((q) => (q.st === 'held' || q.st === 'free') && segBox(x, y, X - x, Y - y, { x0: q.x - 0.24, x1: q.x + 0.24, y0: q.y - (q.st === 'held' || q.hide ? 1.1 : 1.7), y1: q.y }) <= 1);
  for (const g of w.guards) if (upright(g) && !g.risen && g.gone <= 0 && !shielded(w, g) && !(g.cop && mood(w) >= 0) && sees(g.x, g.y - 1.2) && safe(g.x, g.y - 1.2)) out.push({ k: 'man', id: g.id, x: g.x, y: g.y - 1.2 });
  w.lv.rooms.forEach((_, i) => { if (!w.lights[i] || w.blown[i] > 0) return; const l = bulbs(w, i).filter(([X, Y]) => sees(X, Y - 0.1) || sees(X, Y + 0.1)).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; if (l) out.push({ k: 'lamp', id: i, x: l[0], y: l[1] }); });
  w.lv.panes.forEach((p, i) => { const X = (p.x0 + p.x1) / 2, Y = (p.y0 + p.y1) / 2, d = Math.hypot(X - x, Y - y) || 1; if (w.panes[i].st !== 2 && d > 1 && sees(X - ((X - x) / d) * 0.3, Y - ((Y - y) / d) * 0.3)) out.push({ k: 'pane', id: i, x: X, y: Y }); });
  const c = w.place && cable(w); if (c) { const X = (c.x0 + c.x1) / 2, Y = Math.max(c.y0 + 0.4, Math.min(c.y1 - 0.4, y)); if (Math.hypot(X - x, Y - y) < R * 1.6 && clear(w, x, y, X, Y)) out.push({ k: 'load', id: 0, x: X, y: Y }); }
  for (const q of extras(w, 'quick')) if (sees(q.x, q.y)) out.push({ k: q.kind === 'rope' ? 'rope' : 'box', id: q.id, x: q.x, y: q.y });
  return out;
}
/** The one nearest your finger. */
export function markAt(w: World, dx: number, dy: number, all = targetsFor(w)): Mark | null {
  const h = w.hero, X = h.x + dx, Y = h.y - 1.2 + dy, far = (m: Mark) => (m.k === 'man' ? Math.max(0, Math.hypot((m.x - X) * 1.3, Math.max(0, Math.abs(m.y + 0.3 - Y) - 0.8)) - 0.25) : Math.hypot(m.x - X, Math.max(0, Math.abs(m.y - Y) - (m.k === 'pane' ? 0.6 : 0))));
  return all.map((m) => ({ m, d: far(m) })).filter((q) => q.d < 1.3).sort((a, b) => a.d - b.d)[0]?.m ?? null;
}
/** Freeze. */
export function draw(w: World): boolean { const h = w.hero; if (h.focus < costs('quick') || w.bead || !targetsFor(w).length) return false; w.bead = { t: T.quickTime, marks: [], go: false, n: 0, wait: 0 }; h.gun = false; h.tool = null; fx(w, 'bead', h.x, h.y - 1.2); return true; }
/** While it's stopped. */
export function stepBead(w: World, tap: [number, number] | undefined, again: boolean) {
  const b = w.bead!, h = w.hero; for (const q of [...w.guards, ...w.hostages, ...w.goats, ...w.chairs]) { q.px = q.x; q.py = q.y; }
  if (!b.go) {
    b.t -= DT; if (tap) { const m = markAt(w, ...tap); if (m) { const had = b.marks.some((q) => same(q, m)); b.marks = had ? b.marks.filter((q) => !same(q, m)) : [...b.marks, m]; b.t = Math.max(b.t, 2.4); if (b.marks.length) b.t = Math.min(b.t, 2.4); fx(w, had ? 'unmark' : 'mark', m.x, m.y); } }
    if (!again && b.t > 0 && b.marks.length < barrels(w)) return; if (!b.marks.length) { w.bead = null; fx(w, 'unstop', h.x, h.y - 0.9); return; }
    b.go = true; b.wait = 0.2; if (!treat(w, 'quick')) h.focus -= costs('quick'); using(w, 'quick'); fx(w, 'quick', h.x, h.y - 1.2); return;
  }
  if ((b.wait -= DT) > 0) return; b.wait = 0.13; const m = b.marks[b.n++]; if (m) shoot(w, m); if (b.n < b.marks.length) return;
  w.bead = null; noise(w, h.x, h.y, 30, 'shot'); reveal(w); for (const g of w.guards) if (upright(g) && !g.risen) g.aimT = Math.min(g.aimT, 0);
}
function shoot(w: World, m: Mark) {
  const h = w.hero, x = h.x, y = h.y - h.h * 0.8, d = Math.hypot(m.x - x, m.y - y) || 1, ux = (m.x - x) / d, uy = (m.y - y) / d, g = w.guards[m.id]; if (Math.abs(ux) > 0.1 && h.st !== 'cling') h.f = Math.sign(ux);
  clearShot(w, x, y, m.x, m.y, ux, uy); w.ev.push({ k: 'shot', x: x + ux * 0.6, y: y + uy * 0.6, x2: m.x, y2: m.y, g: -1, hit: m.k === 'man' }); w.stats.fired++;
  if (m.k === 'man') { if (down(g)) return; if (has(w, 'quick.wing')) { if (armed(g)) disarm(w, g); stun(g, 3); fx(w, 'pinged', m.x, m.y, 0, g.id); } else { g.vx = ux * 3; kill(w, g, 'shotdead'); } }
  else if (m.k === 'lamp') { fx(w, 'zapped', m.x, m.y); for (const q of things(w.lv)) if (q.room === m.id) harm(w, q, 1, 0, 0, true); w.blown[m.id] = 9999; w.lights[m.id] = false; lightsOut(w, m.id); }
  else if (m.k === 'pane') breakPane(w, m.id, m.x, m.y, ux * 6, uy * 6);
  else if (m.k === 'load') dropLoad(w);
  else if (m.k === 'rope') unbind(w, w.hostages[m.id]);
  else { fx(w, 'zapped', m.x, m.y); takeItem(w, m.id); }
}
