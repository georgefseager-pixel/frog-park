import { checkWin, fx, kill, law, letGo, lose, offStairs, reveal, type Guard, type Hostage, type World } from './sim';
import { anger } from './police';
import type { Pal } from './pal';
import { wet } from './place';
import { joined } from './titles';
import { T } from './tuning';
const DT = 1 / 60;
/** Somebody who'd be dead if you were anyone else. */
export interface Dying { k: 'guard' | 'hostage' | 'pal' | 'crew'; id: number; t: number; /** Was it you? */ mine: boolean; /** Or was it the police? */ law: boolean; /** The clock stops while you're seeing to them. */ held: boolean }
type Body = Guard | Hostage | Pal;
export const patient = (w: World, d = w.dying): Body | null => (!d ? null : d.k === 'guard' ? w.guards[d.id] : d.k === 'hostage' ? w.hostages[d.id] : d.k === 'pal' ? w.pal : w.crew[d.id]) ?? null;
export const isDying = (w: World, k: Dying['k'], id: number) => w.dying?.k === k && w.dying.id === id;
/** The first one each call, whoever they are and whoever did it. */
export function spare(w: World, k: Dying['k'], id: number, mine: boolean): boolean {
  if (w.ghost || w.spared || w.over || w.boom || !joined(w.titles, 'paragon')) return false; w.spared = true; w.dying = { k, id, t: T.dying, mine, law: false, held: false }; const q = patient(w)!; fx(w, 'dying', q.x, q.y - 0.5, ['guard', 'hostage', 'pal', 'crew'].indexOf(k), id); return true;
}
/** Down, and in a bad way. */
export function lay(w: World, g: Guard, mine: boolean) {
  if (w.hero.g === g.id) letGo(w); const was = g.st === 'ko'; offStairs(w, g); Object.assign(g, { ice: 0, mind: 0, gas: 0, wild: false, helm: false, tied: false, frog: 0, float: 0, web: 0, st: 'ko', t: 0, found: false, aimT: 0, aware: 0 });
  if (!was) { if (law(w) && mine) w.stats.copDown++; if (g.cop) { if (mine) { w.stats.copDown++; anger(w, 1); } else w.stats.copLost++; } if (mine) { w.stats.felled++; w.lead = 1; g.put = 2; } } if (mine) { reveal(w); lose(w, 'pacifist'); if (g.cop) lose(w, 'badge'); } checkWin(w);
}
/** Too late. */
export function bleed(w: World) {
  const d = w.dying, q = patient(w); if (!d || !q) return; w.dying = null; if (w.hero.st === 'mend') { w.hero.st = 'ground'; w.hero.t = 0; }
  if (d.k === 'guard') { const g = q as Guard; if (g.st !== 'dead') kill(w, g, 'bled', d.mine); }
  else if (d.k === 'hostage') { fx(w, 'hostagedead', q.x, q.y - 0.8, 0, d.id); lose(w, 'home'); checkWin(w); }
  else { const p = q as Pal; fx(w, p.sort === 'side' ? 'palgone' : 'crewdown', p.x, p.y - 0.8, p.f); if (p.sort === 'cop') lose(w, 'badge'); }
}
/** Can you get at them from here? */
export function within(w: World): Body | null { const q = patient(w), h = w.hero; return q && (h.st === 'ground' || h.st === 'swim') && h.mount < 0 && Math.abs(q.x - h.x) < 1.25 && Math.abs(q.y - h.y) < (h.st === 'swim' ? 1.8 : 1) ? q : null; }
/** Treading water, with somebody to hold up. */
export const afloat = (w: World) => w.lv.out?.sea !== undefined && wet(w, w.hero.x, w.hero.y - 0.55);
/** They'll live. */
export function mended(w: World) {
  const d = w.dying, q = patient(w); if (!d || !q) return; w.dying = null; fx(w, 'mended', q.x, q.y - 0.7);
  if (d.k === 'guard') { const g = q as Guard; g.was.mended = g.found = true; if (!d.mine && !g.tail) w.stats[g.cop ? 'copLost' : d.law ? 'police' : 'friendly']--; } // nobody died after all
  else if (d.k === 'hostage') { if (d.mine) w.stats.oops = Math.max(0, w.stats.oops - 1); const o = q as Hostage; Object.assign(o, { st: 'free', wait: 0.9, t: 0, vx: 0 }); fx(w, 'freed', o.x, o.y - 1.4, 0, o.id); }
  else { const p = q as Pal; Object.assign(p, { st: 'up', hp: 1, hurt: 2.5, t: 0, vx: 0, path: [] }); }
}
/** A tick of it. */
export function stepDying(w: World) {
  const d = w.dying; if (!d) return; if (w.over) { bleed(w); return; } const h = w.hero; d.held = h.st === 'mend'; if (d.held) return; const was = d.t; d.t -= h.haste > 0 ? DT / T.speedSlow : DT; const beat = d.t < 10 ? 0.5 : 1;
  if (Math.floor(was / beat) !== Math.floor(d.t / beat)) { const q = patient(w)!; fx(w, 'pulse', q.x, q.y - 0.4, d.t); } if (d.t <= 0) bleed(w);
}
