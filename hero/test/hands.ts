import { ALL_POWERS, POWERS, type PowerId } from '../src/sim/powers';
import { owed } from '../src/sim/kit';
import { clear, down, targets, upright, works, type Cmd, type Guard, type World } from '../src/sim/sim';
/** Somebody trying one of them out in the lock-up, about as well as anybody would the first time. */
export { ALL_POWERS };
const N = (o: Partial<Cmd> = {}): Cmd => ({ mx: 0, my: 0, ...o });
export function hands(k: PowerId) {
  let last = -999, n = 0, moved = 0, at = [0, 0], stuck = 0; const P = POWERS[k];
  const men = (w: World) => w.guards.filter((g) => upright(g) && g.st !== 'away' && !g.tail && !g.rope && g.gone <= 0).sort((a, b) => Math.hypot(a.x - w.hero.x, (a.y - w.hero.y) * 3) - Math.hypot(b.x - w.hero.x, (b.y - w.hero.y) * 3));
  const toHim = (w: World, g: { x: number; y: number }): [number, number] => [g.x - w.hero.x, g.y - 0.9 - (w.hero.y - 1.1)];
  const go = (w: World, x: number): Cmd => { const h = w.hero, d = x - h.x; if (Math.abs(h.x - at[0]) < 0.05) stuck++; else stuck = 0; at = [h.x, h.y]; if (stuck > 30) { stuck = 0; const u = targets(w).find((t) => t.kind === 'door'); if (u) return N({ use: [u.kind, u.id] }); return N({ leap: [Math.sign(d) * 5, -6] }); } return N({ mx: Math.abs(d) < 0.15 ? 0 : Math.sign(d) }); };
  /** Where to point it. */
  const aim = (w: World, l: Guard[]): Cmd['cast'] => {
    const h = w.hero, g = l.filter((q) => clear(w, h.x, h.y - 1.1, q.x, q.y - 0.9))[0] ?? l[0]; n++;
    if (k === 'volt') return [(n % 2 ? 7.65 : 12.55) - h.x, -6.2 - (h.y - 1.1)]; if (k === 'voice') return [n % 2 ? 6 : 3, 0]; if (k === 'hook') return n % 2 ? [3, -5] : [6, -4]; if (k === 'shadow') return [20 - h.x, 0]; if (k === 'hard') return n % 2 ? [1.6, 0.2, 1060] : [3, -1, 60]; if (k === 'haunt') return [7 - h.x, -2]; if (k === 'shark') return [4, 1.1]; if (k === 'crane') return [-7.5, 0]; if (k === 'bounce') return [2.4, 1]; if (k === 'inch') return n % 2 ? [2, 0] : [0, -3]; if (k === 'plank') return [4, 0]; if (k === 'blink') return [n % 2 ? 4 : -3, 0]; if (k === 'link' && l[1]) { const a = l[0]; return [...toHim(w, a), l[1].id]; }
    if (k === 'portal') return n % 2 ? [3, 0] : [-1.6, 0]; if (k === 'spear' && !g) return [6, 0]; return g ? toHim(w, g) : [h.f * 5, 0];
  };
  return (w: World): Cmd => {
    const h = w.hero, i = w.tick, l = men(w), g = l[0]; if (i < 30) return N(); if (h.st === 'dead') return N();
    if (h.st === 'pin' || h.st === 'choke') { if (k === 'force' && h.st === 'pin' && h.t > 0.3) return N({ leap: [9 * h.f, -3] }); if (h.g >= 0 && down(w.guards[h.g])) return i % 20 === 0 ? N({ leap: [h.x > 6 ? -5 : 5, -4] }) : N(); return N({ hit: i % 24 === 0 }); }
    if (w.bead) { if (i - last < 0 || w.bead.marks.length === undefined) return N(); const m = w.guards.filter((q) => upright(q) && q.st !== 'away')[w.bead.marks.length]; moved++; return moved % 20 === 0 ? N(m ? { cast: toHim(w, m) } : { pick: k }) : N(); }
    if (k === 'rifle' && w.k.scope) { const s = w.k.scope, m = w.guards.find((q) => upright(q) && q.y === 0 && q.x > 0) ?? w.guards[0], dx = m.x - s.x, dy = m.y - 0.9 - s.y; if (s.out <= 0 && Math.hypot(dx, dy) < 0.35 && s.still > 0.5) return N({ cast: [h.f, 0] }); return N({ mx: Math.max(-1, Math.min(1, dx)) * (Math.abs(dx) > 0.2 ? 1 : 0), my: Math.max(-1, Math.min(1, dy)) * (Math.abs(dy) > 0.2 ? 1 : 0) }); }
    if (h.soul) return h.soul.t < 6 && g && Math.hypot(g.x - h.soul.x, g.y - 0.9 - h.soul.y) < 0.4 ? N({ pick: k }) : N({ mx: g ? Math.sign(g.x - h.soul.x) : 1, my: -0.1 });
    if (h.st === 'fly' ) return N({ mx: 1, my: -0.8 }); if (h.nook >= 0) return N(); if (h.st === 'climb') return N({ my: -1 }); if (h.sham > 0) return N({ mx: h.sham < 1 ? 1 : 0 });
    if (h.st !== 'ground' && !(h.st === 'air' && k === 'glide') && h.st !== 'cling') return N({ my: h.st === 'stairs' ? 1 : 0 });
    if (w.hole && !w.hole.out && i - last > 60 && !h.tool) { last = i; return N({ cast: [6, 0] }); } if (owed(w, k) && i - last > 40) { last = i; return k === 'abduct' ? N({ cast: [-7, 0.6] }) : N({ cast: [6, 0.2] }); } if (k === 'magnet' && h.tool === 'magnet') { last = i; return N({ cast: [5, 0] }); }
    if (k === 'plank' && w.k.plank?.held) return g && Math.abs(g.x - h.x) > 1.3 ? go(w, g.x) : N({ mx: i % 60 < 30 ? 1 : -1 }); if (k === 'glide' && h.tool === k) return i - last > 60 && g ? (last = i, N({ leap: [Math.sign(g.x - h.x) * 8, -3.5] })) : N();
    if (h.tool === k && k !== 'force' && P.use === 'aim') { if (i - last < 20) return N(); last = i; const c = aim(w, l); return N(c ? { cast: c } : {}); }
    if (['speed', 'phase', 'bull', 'hide', 'grow', 'shrink', 'field', 'sense', 'counter', 'stop', 'hush', 'behind', 'clip', 'skin', 'force', 'lift', 'pan', 'crawl', 'side'].includes(k) && (k === 'force' || (i - last > 25 && i - last < 200))) { if (k === 'force' && g) { const t = targets(w).find((q) => q.kind === 'guard'); if (t && i % 10 === 0) return N({ use: [t.kind, t.id] }); return go(w, g.x - 0.9 * Math.sign(g.x - h.x)); } if (k === 'crawl') return N({ mx: -1, my: -1 }); if (k !== 'skin' && k !== 'pan' && k !== 'counter' && k !== 'field' && k !== 'sense') return go(w, g ? g.x : 12); return N(); }
    if (P.use === 'keep' || i - last < 50) return N(); if (works(w, k)) { last = i; if (P.use === 'tap') n++; return N({ pick: k }); }
    if (k === 'guise' || k === 'raise') { const m = w.guards.find((q) => down(q) && q.st !== 'away'); return m ? go(w, m.x - 0.5) : N(); } if (k === 'keys') return go(w, 14.5); if (k === 'peek') return go(w, 9.4); if (k === 'snare' || k === 'tea' || k === 'wet') return go(w, n % 2 ? 3 : 8);
    return g && i - last > 80 ? go(w, g.x - 0.7 * Math.sign(g.x - h.x)) : N();
  };
}
