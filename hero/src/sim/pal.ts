import { segBox, toward } from './geom';
import { brawls, mood } from './police';
import { shielded } from './lord';
import { clear, clout, DT, fx, has, noise, openDoor, say, under, upright, type Guard, type Hero, type World } from './sim';
import { T } from './tuning';

/** A smaller hero who goes exactly where you went, and does only what you've done first. `path` is where you've been since; `off` is where he left it to deal with somebody. */
export interface Pal { x: number; y: number; px: number; py: number; vx: number; vy: number; f: number; st: 'up' | 'dead'; as: Hero['st']; hold: boolean; path: { x: number; y: number; s: Hero['st'] }[]; off: { x: number; y: number } | null; on: number; t: number; cd: number; hp: number; hurt: number; shown: number }
export const pal0 = (x: number, y: number, ups: string[]): Pal => ({ x: x - 1.1, y, px: x - 1.1, py: y, vx: 0, vy: 0, f: 1, st: 'up', as: 'ground', hold: false, path: [], off: null, on: -1, t: 0, cd: 0, hp: ups.includes('side.tough') ? 4 : 2, hurt: 0, shown: 0 });
/** Somewhere a person can stop. */
const SET: Partial<Record<Hero['st'], Hero['st']>> = { ground: 'ground', pin: 'ground', choke: 'ground', strike: 'ground', tie: 'ground', work: 'ground', untie: 'ground', stairs: 'stairs', cling: 'cling', climb: 'climb', hang: 'hang' };
const trouble = (w: World) => w.guards.some((g) => upright(g) && !g.cop && g.stair < 0 && (g.st === 'fight' || g.st === 'threat'));
/** Floor all the way, and no wall in it. */
const walkable = (w: World, x: number, X: number, y: number) => { for (let q = Math.min(x, X); q < Math.max(x, X); q += 0.4) if (!under(w, q, y)) return false; return !w.lv.solids.some((s) => s.k === 'wall' && s.y1 > y - 0.5 && s.y0 < y - 0.1 && s.x0 < Math.max(x, X) && s.x1 > Math.min(x, X)); };
/** Who he'd go for: anyone in a fight, or anyone with his back turned, but only once you've shown him how. */
function mark(w: World, p: Pal): Guard | undefined {
  if (!w.lead && !has(w, 'side.keen')) return; const hot = trouble(w), R = p.hold ? 2.5 : 8;
  return w.guards.filter((g) => upright(g) && !g.cop && !g.risen && g.mind <= 0 && g.gone <= 0 && g.frog <= 0 && g.stair < 0 && g.st !== 'yield' && g.st !== 'threat' && !shielded(w, g) && Math.abs(g.y - p.y) < 0.4 && Math.abs(g.x - p.x) < R && (hot || g.st === 'stun' || (p.x - g.x) * g.f < 0) && walkable(w, p.x, g.x, p.y)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
}
function run(w: World, p: Pal, x: number, v: number) {
  const d = x - p.x; p.f = Math.sign(d) || p.f; p.vx = p.f * Math.min(v, Math.abs(d) / DT); w.lv.doors.forEach((q, i) => { if (!w.doors[i].open && Math.abs(q.x - p.x) < 0.5 && (q.x - p.x) * p.f > -0.1 && Math.abs(q.y - p.y) < 0.6) openDoor(w, i, p.f, 3); }); p.x += p.vx * DT;
}
/** Another step along your path. If you've doubled back to somewhere you've been, he doesn't need to see the bit in between. */
function retrace(w: World, p: Pal, n: Pal['path'][0]) {
  const l = p.path, flat = n.s === 'ground' || n.s === 'stairs'; if (flat && l.length) {
    if (p.as === n.s && !p.off && Math.abs(n.y - p.y) < 0.2 && Math.abs(n.x - p.x) < 0.25) l.length = 0;
    else { const i = l.findIndex((q, j) => j < l.length - 6 && q.s === n.s && Math.abs(q.x - n.x) < 0.14 && Math.abs(q.y - n.y) < 0.14); if (i >= 0) l.length = i + 1; }
  }
  l.push(n);
}
export function stepPal(w: World) {
  const p = w.pal, h = w.hero; if (!p || w.ghost) return; p.px = p.x; p.py = p.y; if (p.hurt > 0) p.hurt -= DT; if (p.cd > 0) p.cd -= DT; if (p.shown > 0) p.shown -= DT; p.t += DT;
  if (p.st === 'dead' || (p.as === 'ground' && !under(w, p.x, p.y))) { if (p.st === 'dead') p.vx = toward(p.vx, 0, 9 * DT); if (!under(w, p.x, p.y)) { p.vy = Math.min(p.vy + T.gravity * DT, 26); p.y += p.vy * DT; for (const s of w.lv.solids) if (p.x > s.x0 && p.x < s.x1 && p.y > s.y0 && p.y - p.vy * DT <= s.y0 + 0.05) { p.y = s.y0; p.vy = 0; } } else p.vy = 0; if (p.st === 'dead') return; } else p.vy = 0;
  const last = p.path[p.path.length - 1]; if (h.st !== 'dead' && (!last || Math.hypot(h.x - last.x, h.y - last.y) > 0.12 || last.s !== (SET[h.st] ?? 'air'))) retrace(w, p, { x: h.x, y: h.y, s: SET[h.st] ?? 'air' });
  p.vx = 0; const stands = p.as === 'ground';
  if (stands && !w.over) {
    let g = p.on >= 0 && w.guards[p.on] && upright(w.guards[p.on]) && Math.abs(w.guards[p.on].y - p.y) < 0.4 && walkable(w, p.x, w.guards[p.on].x, p.y) ? w.guards[p.on] : undefined; if (!g) { g = p.cd > 0 ? undefined : mark(w, p); p.on = g ? g.id : -1; }
    if (g) {
      p.off ??= { x: p.x, y: p.y }; if (trouble(w)) p.shown = 4; if (Math.abs(g.x - p.x) > 0.75) { run(w, p, g.x, trouble(w) ? 5.4 : 3.4); return; }
      p.f = Math.sign(g.x - p.x) || p.f; if (p.cd > 0) return; p.cd = 0.7; const cold = g.st !== 'fight'; fx(w, 'palhit', p.x, p.y - 0.9); fx(w, 'punch', g.x, g.y - 1.1, 1, g.id); noise(w, g.x, g.y, cold ? 3 : 5, 'scuffle', g.id); g.vx = p.f * 2; clout(w, g, cold, w.lead > 1);
      if (!upright(g)) { p.on = -1; if (has(w, 'side.tidy') && g.st === 'ko') { g.tied = g.found = true; } } return;
    }
    if (p.off) { if (Math.abs(p.off.y - p.y) > 0.5 || Math.abs(p.off.x - p.x) < 0.15 || !walkable(w, p.x, p.off.x, p.y)) p.off = null; else { run(w, p, p.off.x, 5); return; } }
  }
  if (p.hold) return;
  if (stands && h.st === 'ground' && Math.abs(h.vx) < 0.3 && Math.abs(h.y - p.y) < 0.3 && Math.abs(h.x - p.x) < 0.7 && p.path.every((q) => q.s === 'ground')) p.path.length = 0;
  if (stands && !p.path.length && h.st === 'ground' && Math.abs(h.y - p.y) < 0.3 && Math.abs(h.x - p.x) < 0.7) { const d = p.x < h.x || (p.x === h.x && h.f > 0) ? -1 : 1, e = [d, -d].find((k) => walkable(w, p.x, h.x + k * 0.9, p.y)); if (e) { run(w, p, h.x + e * 0.9, 2.4); if (Math.abs(p.vx) < 0.1) p.f = h.f; } } // room for two
  // how far along your path he can go and still have somewhere to stand, without treading on your heels
  let far = 0, to = -1, all = 0; for (let i = p.path.length - 1; i >= 0; i--) { const q = p.path[i], n = p.path[i + 1]; if (n) far += Math.hypot(n.x - q.x, n.y - q.y); if (to < 0 && q.s !== 'air' && ((far >= 1.15 && !(q.s === 'stairs' && far < 2)) || (p.path[i - 1]?.s ?? p.as) === 'air')) to = i; if (to >= 0) all += n && i < to ? Math.hypot(n.x - q.x, n.y - q.y) : 0; }
  // nobody waits halfway up a flight: if you're off it, so is he
  if (to >= 0 && p.path[to].s === 'stairs' && h.st !== 'stairs') for (let i = to + 1; i < p.path.length; i++) if (p.path[i].s !== 'stairs') { if (p.path[i].s !== 'air') to = i; break; }
  if (to < 0 && p.as === 'stairs' && h.st !== 'stairs') to = p.path.findIndex((q) => q.s !== 'stairs' && q.s !== 'air');
  let left = (all > 7 ? 9.5 : all > 2 ? 6.6 : 3.2) * (p.as === 'air' ? 1.6 : 1) * DT;
  for (; to >= 0 && left > 0; ) {
    const q = p.path[0], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.01) p.f = Math.sign(dx);
    if (d > 1.6 && p.as !== 'air' && q.s !== 'air') { if (Math.abs(dy) < 0.1 && walkable(w, p.x, q.x, p.y)) { run(w, p, q.x, 6.6); return; } fx(w, 'whiff', p.x, p.y - 0.8); p.x = p.px = q.x; p.y = p.py = q.y; left = 0; }
    else if (d > left) { w.lv.doors.forEach((o, i) => { if (!w.doors[i].open && Math.abs(o.x - p.x) < 0.45 && p.y > o.y - 2.4 && p.y < o.y + 0.3) openDoor(w, i, p.f, 2); }); p.x += (dx / d) * left; p.y += (dy / d) * left; p.vx = (dx / d) * (left / DT); p.as = q.s === 'air' || p.as === 'air' ? 'air' : q.s === 'ground' ? p.as : q.s; break; } else { p.x = q.x; p.y = q.y; left -= d; }
    p.as = q.s; p.path.shift(); to--;
  }
}
/** He's been hit. */
export function hitPal(w: World, dir: number, n = 1) {
  const p = w.pal; if (!p || p.st === 'dead' || p.hurt > 0 || w.over) return; p.hp -= n; p.hurt = 0.5; p.f = -dir || p.f; fx(w, 'blood', p.x, p.y - 0.8, dir);
  if (p.hp <= 0) { p.st = 'dead'; p.t = 0; p.vx = dir * 3; p.as = 'ground'; p.on = -1; fx(w, 'palgone', p.x, p.y - 0.8, dir); }
}
export const palBox = (p: Pal) => ({ x0: p.x - 0.22, x1: p.x + 0.22, y0: p.y - 1.4, y1: p.y });
/** A man who's noticed your friend, and can't see you any nearer. True if that's who he's fighting. */
export function mobbed(w: World, g: Guard, you: number): boolean {
  const p = w.pal; if (!p || p.st === 'dead' || p.shown <= 0 || p.as !== 'ground' || g.cop || g.stair >= 0 || g.duel > 0 || g.kind === 'look' || !['calm', 'curious', 'search', 'fight'].includes(g.st)) return false;
  const d = Math.hypot(p.x - g.x, p.y - g.y); if (d > 11 || (you > 0 && Math.hypot(w.hero.x - g.x, w.hero.y - g.y) < d + 1) || (g.st !== 'fight' && d > 3 && (p.x - g.x) * g.f < 0) || !clear(w, g.x, g.y - 1.45, p.x, p.y - 0.8)) return false;
  if (g.st !== 'fight') { g.aimT = 0; g.cd = 0.4; say(w, g, 'There\u2019s a little one!'); } brawls(w, g, p.x, p.y, 0.8, d, () => hitPal(w, g.f)); return true;
}
export const palNear = (w: World, x: number, y: number, R: number) => !!w.pal && w.pal.st === 'up' && Math.hypot(w.pal.x - x, w.pal.y - 0.7 - y) < R;

// ---------------------------------------------------------------- the drone

export interface Drone { x: number; y: number; px: number; py: number; t: number; cd: number }
/** Hovers at your shoulder and zaps whoever can see you. */
export function stepDrone(w: World, zap: (g: Guard) => void) {
  const q = w.drone, h = w.hero; if (!q) return; q.px = q.x; q.py = q.y; if ((q.t -= DT) <= 0 || h.st === 'dead') { fx(w, 'droned', q.x, q.y); w.drone = null; return; } if (q.cd > 0) q.cd -= DT;
  const k = 1 - Math.exp(-DT * 5), X = h.x - h.f * 0.7, Y = h.y - 2 + Math.sin(q.t * 4) * 0.08; q.x += (X - q.x) * k; q.y += (Y - q.y) * k; if (q.cd > 0) return;
  const g = w.guards.filter((o) => upright(o) && !o.risen && o.mind <= 0 && o.stair < 0 && o.gone <= 0 && o.st !== 'stun' && o.st !== 'yield' && !shielded(w, o) && !(o.cop && mood(w) >= 0) && (o.seen || o.st === 'fight' || o.st === 'threat') && Math.hypot(o.x - q.x, o.y - 1 - q.y) < 9 && clear(w, q.x, q.y, o.x, o.y - 1.2)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
  if (g) { q.cd = 2.2; w.ev.push({ k: 'beam', what: 'bolt', x: q.x, y: q.y, x2: g.x, y2: g.y - 1.1 }); fx(w, 'zapped', g.x, g.y - 1, 0, g.id); zap(g); }
}
/** Does this line of fire meet him first? */
export const inWay = (w: World, x: number, y: number, dx: number, dy: number) => (w.pal && w.pal.st === 'up' ? segBox(x, y, dx, dy, palBox(w.pal)) : 2);
