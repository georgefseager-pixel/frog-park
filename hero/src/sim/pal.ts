import { segBox, toward } from './geom';
import { brawls, mood } from './police';
import { shielded } from './lord';
import { joined } from './titles';
import { spare } from './mend';
import { baton, clear, clout, DT, fair, fx, gunshot, has, lose, noise, openDoor, say, under, upright, type Guard, type Hero, type World } from './sim';
import { pushed } from './pairs';
import { clearance, flat } from './place';
import { T } from './tuning';

/** Your sidekick, an officer or a henchman. */
export type Sort = 'side' | 'cop' | 'hood';
/** A smaller hero who goes exactly where you went, and does only what you've done first. `path` is where you've been since; `off` is where he left it to deal with somebody. */
export interface Pal { /** He's been dead once already. */ undead?: boolean; /** Seconds since you threw him. */ flew?: number; sort: Sort; /** How far back in the queue. */ slot: number; vest: boolean; adx: number; ady: number; x: number; y: number; px: number; py: number; vx: number; vy: number; f: number; st: 'up' | 'dead'; as: Hero['st']; hold: boolean; path: { x: number; y: number; s: Hero['st'] }[]; off: { x: number; y: number } | null; on: number; t: number; cd: number; hp: number; hurt: number; shown: number }
export const pal0 = (x: number, y: number, ups: string[]): Pal => ({ sort: 'side', slot: 0, vest: ups.includes('side.tough'), adx: 1, ady: 0, x: x - 1.1, y, px: x - 1.1, py: y, vx: 0, vy: 0, f: 1, st: 'up', as: 'ground', hold: false, path: [], off: null, on: -1, t: 0, cd: 0, hp: 1, hurt: 0, shown: 0 });
/** Whoever your names bring along. Nobody follows you into a cell, or into the tutorial. */
export function crew0(w: World): Pal[] {
  if (w.lv.jail) return []; const l: Sort[] = [...(joined(w.titles, 'people') ? ['cop', 'cop'] : []), ...(joined(w.titles, 'villain') ? ['hood', 'hood'] : [])] as Sort[], h = w.hero;
  return l.map((sort, i) => { const slot = i + (w.pal ? 1 : 0), out = [1.1 + slot * 0.8, 1.1, 0.6, 0].find((d) => under(w, h.x - d, h.y)) ?? 0, x = h.x - out; return { ...pal0(x + 1.1, h.y, []), sort, slot }; });
}
/** Everybody with you. */
export const team = (w: World): Pal[] => (w.pal ? [w.pal, ...w.crew] : w.crew);
/** Are they still with you? */
const loyal = (w: World, p: Pal) => p.sort === 'side' || joined(w.titles, p.sort === 'cop' ? 'people' : 'villain');
/** Somewhere a person can stop. */
const SET: Partial<Record<Hero['st'], Hero['st']>> = { ground: 'ground', pin: 'ground', choke: 'ground', strike: 'ground', tie: 'ground', work: 'ground', untie: 'ground', stairs: 'stairs', cling: 'cling', climb: 'climb', hang: 'hang' };
const trouble = (w: World, p: Pal) => w.guards.some((g) => upright(g) && (!g.cop || (p.sort === 'hood' && mood(w) === -2)) && (g.st === 'fight' || g.st === 'threat'));
/** How you got here, as far as anyone following is concerned. Pouncing on a man in mid-air isn't standing on anything. */
export const where = (w: World): Hero['st'] => { const h = w.hero, s = SET[h.st] ?? 'air'; return h.tumble > 0 ? 'stairs' : s === 'stairs' && w.lv.stairs[h.stair]?.ladder ? 'climb' : s === 'ground' && !under(w, h.x, h.y) ? 'air' : s; };
/** Floor all the way, and no wall in it. */
export const walkable = (w: World, x: number, X: number, y: number) => { for (let q = Math.min(x, X); q < Math.max(x, X); q += 0.4) if (!under(w, q, y)) return false; return !w.lv.solids.some((s) => s.k === 'wall' && s.y1 > y - 0.5 && s.y0 < y - 0.1 && s.x0 < Math.max(x, X) && s.x1 > Math.min(x, X)); };
/** Who he'd go for: anyone in a fight, or anyone with his back turned, but only once you've shown him how. */
function mark(w: World, p: Pal): Guard | undefined {
  if (p.sort === 'side' && !w.lead && !has(w, 'side.keen')) return; const hot = trouble(w, p), R = p.hold ? 2.5 : 8; if (p.sort !== 'side' && !hot) return; // they don't start it
  return w.guards.filter((g) => upright(g) && !g.cop && !g.risen && g.mind <= 0 && g.gone <= 0 && g.frog <= 0 && g.stair < 0 && g.st !== 'yield' && g.st !== 'threat' && !shielded(w, g) && !(g.ice > 0 && !has(w, 'ice.hold') && (p.sort !== 'side' || w.lead < 2)) /* he'd break */ && Math.abs(g.y - p.y) < 0.4 && Math.abs(g.x - p.x) < R && (hot || g.st === 'stun' || (p.x - g.x) * g.f < 0) && walkable(w, p.x, g.x, p.y)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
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
export function stepPal(w: World) { if (!w.ghost) for (const p of team(w)) follow(w, p); }
function follow(w: World, p: Pal) {
  const h = w.hero; p.px = p.x; p.py = p.y; if (p.hurt > 0) p.hurt -= DT; if (p.cd > 0) p.cd -= DT; if (p.shown > 0) p.shown -= DT; p.t += DT;
  if (p.st === 'dead' || (p.as === 'ground' && !under(w, p.x, p.y))) { if (p.st === 'dead') p.vx = toward(p.vx, 0, 9 * DT); if (!under(w, p.x, p.y)) { p.vy = Math.min(p.vy + T.gravity * DT, 26); p.y += p.vy * DT; for (const s of w.lv.solids) if (p.x > s.x0 && p.x < s.x1 && p.y > s.y0 && p.y - p.vy * DT <= s.y0 + 0.05) { p.y = s.y0; p.vy = 0; } } else p.vy = 0; if (p.st === 'dead') return; } else p.vy = 0;
  if (p.sort === 'side' && pushed(w)) { p.path = []; p.off = null; p.on = -1; p.hold = false; p.as = 'ground'; p.f = h.f; const X = h.x - h.f * 0.78; p.x += Math.max(-16 * DT, Math.min(16 * DT, X - p.x)); p.y = h.y; p.vx = h.vx; p.vy = 0; return; }
  const down = !!w.place && p.as === 'ground' && flat(w, p), last = p.path[p.path.length - 1], how = where(w); if (h.st !== 'dead' && (!last || Math.hypot(h.x - last.x, h.y - last.y) > 0.12 || last.s !== how)) { const o = last ?? { x: p.x, y: p.y, s: p.as }; if (how === 'ground' && o.s === how && Math.abs(o.y - h.y) < 0.1 && Math.abs(o.x - h.x) > 0.6 && walkable(w, o.x, h.x, h.y)) for (let x = o.x, d = Math.sign(h.x - o.x) * 0.3; Math.abs(h.x - x) > 0.4; ) p.path.push({ x: (x += d), y: h.y, s: how }); /* you were there and now you're here: he'll walk it */ retrace(w, p, { x: h.x, y: h.y, s: how }); }
  p.vx = 0; if (down) { p.on = -1; return; } const stands = p.as === 'ground';
  if (!loyal(w, p)) { const m = w.crew.find((o) => o !== p && o.sort === p.sort && o.st === 'dead' && Math.abs(o.y - p.y) < 0.4); if (stands) { p.path.length = 0; p.on = -1; p.hold = !!m && Math.abs(m.x - p.x) < 0.9; if (m && !p.hold && walkable(w, p.x, m.x, p.y)) run(w, p, m.x - Math.sign(m.x - p.x) * 0.7, 5); return; } } // he's got his friend to see to
  if (stands && p.sort === 'hood' && !w.over && armed(w, p)) return;
  if (stands && !w.over) {
    let g = p.on >= 0 && w.guards[p.on] && upright(w.guards[p.on]) && Math.abs(w.guards[p.on].y - p.y) < 0.4 && walkable(w, p.x, w.guards[p.on].x, p.y) ? w.guards[p.on] : undefined; if (!g) { g = p.cd > 0 ? undefined : mark(w, p); p.on = g ? g.id : -1; }
    if (g) {
      p.off ??= { x: p.x, y: p.y }; if (trouble(w, p)) p.shown = 4; if (Math.abs(g.x - p.x) > 0.75) { run(w, p, g.x, trouble(w, p) ? 5.4 : 3.4); return; }
      p.f = Math.sign(g.x - p.x) || p.f; if (p.cd > 0) return; p.cd = 0.7; const cold = g.st !== 'fight'; fx(w, 'palhit', p.x, p.y - 0.9); fx(w, 'punch', g.x, g.y - 1.1, 1, g.id); noise(w, g.x, g.y, cold ? 3 : 5, 'scuffle', g.id); g.vx = p.f * 2; if (p.sort === 'cop') baton(w, g); else clout(w, g, cold, w.lead > 1);
      if (!upright(g)) { p.on = -1; if (has(w, 'side.tidy') && g.st === 'ko') g.tied = true; } return;
    }
    if (p.off) { if (Math.abs(p.off.y - p.y) > 0.5 || Math.abs(p.off.x - p.x) < 0.15 || !walkable(w, p.x, p.off.x, p.y)) p.off = null; else { run(w, p, p.off.x, 5); return; } }
  }
  if (p.hold) return;
  // two of them down the same drop land on the same spot
  const shoved = p.as === 'ground' && Math.abs(h.x - p.x) < 5 && team(w).some((q) => q !== p && q.st === 'up' && Math.abs(q.x - p.x) < 0.7 && Math.abs(q.y - p.y) < 0.3);
  if (stands && h.st === 'ground' && Math.abs(h.vx) < 0.3 && Math.abs(h.y - p.y) < 0.3 && (Math.abs(h.x - p.x) < 0.7 + p.slot * 0.8 || shoved) && p.path.every((q) => q.s === 'ground')) p.path.length = 0;
  const room = 0.9 + p.slot * 0.8; if (stands && !p.path.length && h.st === 'ground' && Math.abs(h.y - p.y) < 0.3 && (Math.abs(h.x - p.x) < 0.7 + p.slot * 0.8 || shoved)) { const d = p.x < h.x || (p.x === h.x && h.f > 0) ? -1 : 1, e = [d, -d].find((k) => walkable(w, p.x, h.x + k * room, p.y)); if (e) { run(w, p, h.x + e * room, 2.4); if (Math.abs(p.vx) < 0.1) p.f = h.f; } } // room for two
  // how far along your path he can go and still have somewhere to stand, without treading on your heels
  let far = 0, to = -1, all = 0; for (let i = p.path.length - 1; i >= 0; i--) { const q = p.path[i], n = p.path[i + 1]; if (n) far += Math.hypot(n.x - q.x, n.y - q.y); if (to < 0 && q.s !== 'air' && ((far >= 1.15 + p.slot * 0.85 && !(q.s === 'stairs' && far < 2)) || (p.path[i - 1]?.s ?? p.as) === 'air')) to = i; if (to >= 0) all += n && i < to ? Math.hypot(n.x - q.x, n.y - q.y) : 0; }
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
/** Henchmen stand where they are and shoot. True while that's what he's doing. */
function armed(w: World, p: Pal): boolean {
  const law = mood(w) === -2, l = trouble(w, p) ? w.guards.filter((g) => upright(g) && (!g.cop || law) && !g.risen && g.mind <= 0 && g.gone <= 0 && g.frog <= 0 && !['yield', 'threat', 'pinned', 'held', 'lift'].includes(g.st) && !shielded(w, g) && Math.hypot(g.x - p.x, g.y - p.y) < 10 && clear(w, p.x, p.y - 1.4, g.x, g.y - 1.1) && !w.hostages.some((q) => (q.st === 'held' || q.st === 'free') && segBox(p.x, p.y - 1.4, g.x - p.x, g.y - 1.1 - (p.y - 1.4), { x0: q.x - 0.3, x1: q.x + 0.3, y0: q.y - 1.65, y1: q.y }) < 1)) : [];
  const g = l.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!g) { p.on = -1; return false; }
  if (p.on !== g.id) { p.on = g.id; p.cd = Math.max(p.cd, 0.55 + p.slot * 0.12); } p.shown = 4; p.f = Math.sign(g.x - p.x) || p.f; const dx = g.x - p.x, dy = g.y - 1.1 - (p.y - 1.4), m = Math.hypot(dx, dy) || 1; p.adx = dx / m; p.ady = dy / m;
  if (p.cd <= 0) { p.cd = 1; const k = Math.sin((w.tick * 12.9898 + p.slot * 78.233) * 1.37) * 43758.5453; gunshot(w, p.x, p.y - 1.4, p.adx, p.ady, g, k - Math.floor(k) < 0.65); } return true;
}
/** He's been hit, and once is enough. A vest stops the first one. */
export function hitPal(w: World, p: Pal | null, dir: number, n = 1) {
  if (!p || p.st === 'dead' || p.hurt > 0 || w.over) return; p.hurt = 0.5; p.f = -dir || p.f; if (p.vest && n < 9) { p.vest = false; fx(w, 'blocked', p.x, p.y - 1.1, dir); return; } p.hp -= n; fx(w, 'blood', p.x, p.y - 0.8, dir);
  if (p.hp <= 0) { p.st = 'dead'; p.t = 0; p.vx = dir * 3; p.as = 'ground'; p.on = -1; if (spare(w, p === w.pal ? 'pal' : 'crew', Math.max(0, w.crew.indexOf(p)), false)) return; fx(w, p.sort === 'side' ? 'palgone' : 'crewdown', p.x, p.y - 0.8, dir); if (p.sort === 'cop') lose(w, 'badge'); }
}
const tall = (p: Pal) => (p.sort === 'side' ? 1.4 : 1.7), there = (p: Pal) => p.st === 'up';
export const palBox = (p: Pal) => ({ x0: p.x - 0.22, x1: p.x + 0.22, y0: p.y - tall(p), y1: p.y });
/** A man who's noticed your friend, and can't see you any nearer. Once he's fighting, anyone with you will do; until then, only someone who's joined in. True if that's who he's fighting. */
export function mobbed(w: World, g: Guard, you: number): boolean {
  if (g.stair >= 0 || g.kind === 'look' || !['calm', 'curious', 'search', 'fight'].includes(g.st)) return false; const far = (q: Pal) => Math.hypot(q.x - g.x, q.y - g.y);
  const p = team(w).filter((q) => there(q) && (q.shown > 0 || g.st === 'fight') && q.as === 'ground' && !g.cop && far(q) <= 11 && (g.st === 'fight' || far(q) <= 3 || (q.x - g.x) * g.f >= 0) && clear(w, g.x, g.y - 1.45, q.x, q.y - tall(q) * 0.57)).sort((a, b) => far(a) - far(b))[0]; if (!p) return false;
  const d = far(p); if (you > 0 && Math.hypot(w.hero.x - g.x, w.hero.y - g.y) < d + 1) return false;
  if (g.st !== 'fight') { g.aimT = 0; g.cd = 0.4; say(w, g, p.sort === 'side' ? 'There\u2019s a little one!' : p.sort === 'cop' ? 'Police!' : 'He\u2019s brought friends!'); } brawls(w, g, p.x, p.y, tall(p) * 0.57, d, () => hitPal(w, p, g.f)); return true;
}
export const palsNear = (w: World, x: number, y: number, R: number) => team(w).filter((p) => there(p) && Math.hypot(p.x - x, p.y - 0.7 - y) < R);
/** Which of them this line of fire meets first, and how far along. */
export function inWay(w: World, x: number, y: number, dx: number, dy: number): [number, Pal | null] { let t = 2, o: Pal | null = null; for (const p of team(w)) if (there(p)) { const k = segBox(x, y, dx, dy, palBox(p)); if (k < t) { t = k; o = p; } } return [t, o]; }

// ---------------------------------------------------------------- the drone

export interface Drone { x: number; y: number; px: number; py: number; t: number; cd: number; /** Has had its first. */ hit: boolean }
/** Hovers at your shoulder and zaps whoever can see you. */
export function stepDrone(w: World, zap: (g: Guard) => void) {
  const q = w.drone, h = w.hero; if (!q) return; q.px = q.x; q.py = q.y; if ((q.t -= DT) <= 0 || h.st === 'dead' || (w.place && clearance(w, q.x, q.y, 0.2) < 0.02)) { fx(w, 'droned', q.x, q.y); w.drone = null; return; } if (q.cd > 0) q.cd -= DT;
  const k = 1 - Math.exp(-DT * 5), o = w.decoy && !w.x.lap && has(w, 'x.strings') ? w.decoy : h, X = o.x - o.f * (o === h ? 0.7 : 0.1), Y = o.y - (o === h ? 2 : 2.35) + Math.sin(q.t * 4) * 0.08; if (!w.k.scope || w.k.scope.out > 0 || !has(w, 'x.spot')) { q.x += (X - q.x) * k; q.y += (Y - q.y) * k; } if (q.cd > 0) return;
  const g = w.guards.filter((o) => fair(w, o) && o.mind <= 0 && o.st !== 'stun' && o.st !== 'yield' && (o.seen || o.st === 'fight' || o.st === 'threat') && Math.hypot(o.x - q.x, o.y - 1 - q.y) < 9 && clear(w, q.x, q.y, o.x, o.y - 1.2)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
  if (g) { q.cd = 2.2; w.ev.push({ k: 'beam', what: 'bolt', x: q.x, y: q.y, x2: g.x, y2: g.y - 1.1 }); fx(w, 'zapped', g.x, g.y - 1, 0, g.id); zap(g); }
}
