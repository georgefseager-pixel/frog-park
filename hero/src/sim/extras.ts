import { clear, cone, fx, has, hookLine, inCone, laserLine, shotLine, takeItem, unbind, type World, mindAt, webMen } from './sim';
import { inHand, whip } from './courier';
import { segBox } from './geom';
import type { PowerId } from './powers';
import { T } from './tuning';
/** The things you came for, and what a power could obviously do to them without your walking over there. */
export interface Extra { kind: 'bomb' | 'box' | 'panel' | 'valve' | 'loot' | 'rope'; id: number; x: number; y: number; label: string }
type Uses = Partial<Record<Extra['kind'], string>>;
const USES: Partial<Record<PowerId, Uses>> = {
  ice: { bomb: 'Freeze it', panel: 'Freeze it', valve: 'Freeze it till it cracks' }, hook: { loot: 'Reel it in' }, rang: { loot: 'Bring it back' }, web: { loot: 'Reel it in' }, tele: { loot: 'Bring it here', bomb: 'Defuse it', box: 'Switch it off', panel: 'Switch it off', valve: 'Open the valve', rope: 'Untie' },
  rifle: { box: 'Shoot the fuse box', panel: 'Shoot the controls', valve: 'Shoot the valve off' }, quick: { rope: 'Shoot the ropes', box: 'Shoot the fuse box', panel: 'Shoot the controls', valve: 'Shoot the valve off' }, blade: { rope: 'Cut the ropes', box: 'Cut the power', panel: 'Wreck the controls', valve: 'Cut the valve off' }, claw: { rope: 'Cut the ropes', box: 'Cut the power', panel: 'Wreck the controls', valve: 'Cut the valve off' }, laser: { box: 'Burn it out', panel: 'Burn it out', valve: 'Burn the valve off' }, volt: { box: 'Blow the fuses', panel: 'Short it out' },
};
/** Everything on this call that this power is good for. */
export function extras(w: World, k: PowerId): Extra[] {
  const u = USES[k], g = w.lv.goal, out: Extra[] = []; if (!u) return out;
  w.loot.forEach((q, id) => { if (w.items[id]) return; const kind = g?.k === 'bomb' ? 'bomb' : g?.k === 'stop' ? (w.air ? 'valve' : 'panel') : g?.v === 'lord' && id < (g.proof ?? 99) ? 'box' : 'loot', label = u[kind]; if (label) out.push({ kind, id, x: q.x, y: q.y - (kind === 'bomb' ? 0.5 : 1.1), label }); });
  { const q = u.loot && !w.items[0] ? inHand(w) : null; if (q) out.push({ kind: 'loot', id: -1, ...q, label: u.loot! }); } // straight out of his hand
  if (u.rope) for (const q of w.hostages) if (q.st === 'held') out.push({ kind: 'rope', id: q.id, x: q.x, y: q.y - 0.7, label: u.rope }); return out;
}
/** The ones a tap would do from here: claws and electricity. */
export function closeBy(w: World, k: 'claw' | 'volt'): Extra[] { const h = w.hero, R = k === 'claw' ? 2.1 : T.voltJump; return extras(w, k).filter((q) => Math.abs(q.x - h.x) < R && Math.abs(q.y + 0.9 - h.y) < 1.2 && (k === 'volt' || (q.x - h.x) * h.f > -0.35) && clear(w, h.x, h.y - h.h * 0.6, q.x, q.y)); }
/** The ones this drag would do. The aim shows them, and the power uses the same answer. */
export function aimed(w: World, k: PowerId, dx: number, dy: number): Extra[] {
  const all = extras(w, k); if (!all.length || k === 'tele') return []; const h = w.hero, m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, x = h.x, y = h.y - h.h * 0.6, box = (q: Extra) => (q.kind === 'loot' ? { x0: q.x - 0.5, x1: q.x + 0.5, y0: q.y - 0.7, y1: q.y + 1.1 } : { x0: q.x - 0.42, x1: q.x + 0.42, y0: q.y - 0.65, y1: q.y + 0.5 }), far = (q: Extra) => Math.hypot(q.x - x, q.y - y);
  if (k === 'ice') { const c = cone(w, 'ice'); return all.filter((q) => inCone(w, x, y, ux, uy, q.x, q.y, c.R, c.half) && clear(w, x, y, q.x, q.y)); }
  if (k === 'blade' || k === 'laser' || k === 'rang') { const s = k !== 'laser' ? shotLine(w, dx, dy) : laserLine(w, dx, dy), rope = k === 'blade' ? shotLine(w, dx, dy).hostage : -1; return all.filter((q) => (q.kind === 'rope' ? q.id === rope : segBox(s.x, s.y, s.x2 - s.x, s.y2 - s.y, box(q)) <= 1)).slice(0, k === 'laser' ? 9 : 1); }
  if (k === 'hook') { const l = hookLine(w, dx, dy), L = T.hookReach * (has(w, 'hook.far') ? 1.8 : 1), D = Math.hypot(l.x2 - l.x, l.y2 - l.y); return all.map((q) => ({ q, d: segBox(l.x, l.y, ux * L, uy * L, box(q)) * L })).filter((o) => o.d < D + 0.01 && clear(w, l.x, l.y, o.q.x, o.q.y)).sort((a, b) => a.d - b.d).slice(0, 1).map((o) => o.q); }
  if (k === 'web') { if (webMen(w, dx, dy).length || mindAt(w, dx, dy) >= 0) return []; const a = Math.atan2(dy, dx); return all.filter((q) => { const b = Math.atan2(q.y - y, q.x - x) - a; return far(q) < T.webReach + 2 && Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) < 0.35 && clear(w, x, y, q.x, q.y); }).sort((p, q) => far(p) - far(q)).slice(0, 1); }
  return [];
}
/** And do it. */
export function work(w: World, k: PowerId, l: Extra[]) {
  const h = w.hero; for (const q of l) {
    if (q.kind === 'rope') { unbind(w, w.hostages[q.id]); continue; }
    if (q.kind === 'loot') { w.ev.push({ k: 'beam', what: 'loot', x: q.x, y: q.y, x2: h.x, y2: h.y - 0.9 }); } if (k === 'ice') { w.iced = [...w.iced, q.id]; fx(w, 'iced', q.x, q.y); } else if (q.kind === 'box' || q.kind === 'panel') fx(w, 'zapped', q.x, q.y); if (q.id < 0) whip(w); else takeItem(w, q.id);
  }
}
