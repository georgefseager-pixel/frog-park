import { flight } from './beasts';
import type { Goat } from './goat';
import { pair } from './pairs';
import { clean, clear, disarm, armed, down, DT, fair, free, fx, gripped, has, knockOut, noise, offFlight, openDoor, say, stun, under, type Guard, type World } from './sim';
import { T } from './tuning';

/** It gets on a man's head, and puts its hands over his eyes. */
export interface Monkey { id: number; x: number; y: number; f: number; /** On its way, up there, or on its way back to you. */ st: 'go' | 'on' | 'off'; t: number; again: number; pts: [number, number][]; /** What it's brought away with it. */ gun: string; /** How many more it'll jump on, if they ask for it. */ n: number; had: number[]; /** Who's about to take a swing at it, and how long he's been lining it up. */ who: number; swat: number; /** Seconds he'll stand there holding his nose. */ halt: number }
const CROWN = 1.5, HOPS = 2, one = <X>(l: readonly X[], n: number) => l[Math.abs(Math.floor(n)) % l.length];
const monkey = (x: number, y: number, id: number, f: number, pts: [number, number][], n: number, had: number[] = []): Monkey => ({ id, x, y, f, st: 'go', t: 0, again: 0.35, pts, gun: '', n, had, who: -1, swat: 0, halt: 0 });
/** Off it goes. */
export function letGoApe(w: World, g: Guard) {
  const h = w.hero, pts = flight(w, h.x, h.y - h.h * 0.7, g.x, g.y - 1.2); if (!pts) return; w.k.apes = [...w.k.apes, monkey(pts[0][0], pts[0][1], g.id, h.f, pts.slice(1), has(w, 'ape.hop') ? HOPS : 0)];
}
/** The goat's just been introduced to somebody, and there's somebody else over there. */
export function jockey(w: World, q: Goat, not: Guard) {
  if (!q.rider) return; const l = w.guards.filter((g) => g !== not && fair(w, g) && !gripped(g) && g.st !== 'yield' && g.stair < 0 && Math.hypot(g.x - q.x, g.y - q.y) < 14).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y));
  for (const g of l) { const pts = flight(w, q.x, q.y - 1, g.x, g.y - 1.2); if (!pts) continue; q.rider = false; w.k.apes = [...w.k.apes, monkey(q.x, q.y - 1, g.id, q.f, pts.slice(1), has(w, 'ape.hop') ? HOPS : 0)]; pair(w, 'x.jockey', q.x, q.y - 1.3); return; }
}
const GERROFF = ['Get it off!', 'Who turned the lights out?', 'It\u2019s got my ears!', 'What IS it?', 'I can\u2019t see!'], STILL = ['Hold still.', 'Don\u2019t move.', 'I\u2019ve got it.', 'Keep still, Dave.'], OOPS = ['Missed.', 'Sorry.', 'It ducked.', 'You moved.'];
/** Two feet on his shoulders. */
function lands(w: World, q: Monkey, g: Guard) {
  offFlight(w, g); clean(g); g.seen = false; if (has(w, 'ape.gun') && armed(g)) { q.gun = g.look; disarm(w, g); } g.ape = g.boss ? T.apeTime / 2 : T.apeTime; stun(g, g.ape + 0.2); Object.assign(q, { st: 'on', t: 0, x: g.x, y: g.y - CROWN, pts: [], had: [...q.had, g.id], who: -1, swat: 0, halt: 0.5 }); say(w, g, one(GERROFF, g.id + w.tick)); fx(w, 'aped', g.x, g.y - 1.6, 0, g.id); noise(w, g.x, g.y, 5, 'chatter', g.id);
}
function away(q: Monkey) { Object.assign(q, { st: 'off', t: 0, again: 0, pts: [], who: -1 }); }
/** Whoever's with him, and thinks he can help. */
const helps = (w: World, g: Guard, o: Guard) => o !== g && fair(w, o) && !gripped(o) && o.stair < 0 && !o.cop && !o.tail && ['calm', 'curious', 'search'].includes(o.st) && Math.abs(o.y - g.y) < 0.5 && Math.abs(o.x - g.x) < 1.25;
/** He's taking aim at a monkey, and that's all he's doing. */
export function swatting(w: World, o: Guard): boolean {
  const q = w.k.apes.find((a) => a.st === 'on' && a.who === o.id), g = q && w.guards[q.id]; if (!q || !g || g.ape <= 0 || !helps(w, g, o)) return false;
  o.vx = 0; o.f = Math.sign(g.x - o.x) || o.f; o.aimT = 0; q.swat += DT; q.halt = Math.max(q.halt, 0.1); if (q.swat < 0.9) return true;
  const f = o.f; fx(w, 'gswing', o.x, o.y - 1.2); fx(w, 'punch', g.x, g.y - 1.4, 1, g.id); fx(w, 'swat', g.x, g.y - 1.5, f, o.id); noise(w, g.x, g.y, 5, 'scuffle', o.id); g.ape = 0; knockOut(w, g, true, false); g.vx = f * 2.4; if (down(g)) g.found = true; Object.assign(o, { st: 'search', job: 'none', t: 0, delay: 1.1, urge: 0, wary: 1, tx: g.x, ty: g.y });
  if (q.n > 0) { q.n--; Object.assign(q, { id: o.id, st: 'go', t: 0, again: 0.3, pts: [[o.x, o.y - CROWN]], who: -1 }); } else { away(q); say(w, o, one(OOPS, o.id + w.tick)); } return true;
}
/** He can't see where he's going, and he's going there anyway. */
export function groping(w: World, g: Guard): boolean {
  const q = w.k.apes.find((a) => a.st === 'on' && a.id === g.id); g.ape = q ? Math.max(0, g.ape - DT) : 0; g.seen = false; if (g.ape <= 0) { g.vx = 0; return true; } if (!under(w, g.x, g.y + 0.02)) return true; if (q!.halt > 0) { q!.halt -= DT; g.vx = 0; return true; }
  if (!free(w, g.x + g.f * 0.15, g.y - 0.05, 1.6)) { const i = w.lv.doors.findIndex((d, n) => !w.doors[n].open && Math.abs(d.x - g.x) < 0.7 && Math.abs(d.y - g.y) < 0.6); fx(w, 'bonk', g.x + g.f * 0.3, g.y - 1.5, g.f); noise(w, g.x, g.y, 5, 'thud', g.id); q!.halt = 0.6; if (i >= 0) openDoor(w, i, g.f, 5); else g.f = -g.f; g.vx = 0; return true; }
  g.vx = g.f * T.apeWalk * (0.65 + 0.35 * Math.abs(Math.sin(q!.t * 4.4))); g.moving = true; return true;
}
export function stepApes(w: World) {
  if (!w.k.apes.length) return; for (const q of w.k.apes) {
    q.t += DT; q.again -= DT; let g: Guard | undefined = w.guards[q.id];
    if (q.st === 'on') {
      if (!g || g.ape <= 0 || down(g) || g.gone > 0 || g.x < -800) { if (g) g.ape = 0; away(q); continue; } q.x = g.x; q.y = g.y - CROWN; q.f = g.f;
      if (q.who < 0 || !helps(w, g, w.guards[q.who])) { const o = q.t > 0.5 ? w.guards.find((p) => helps(w, g!, p) && !w.k.apes.some((a) => a.who === p.id)) : undefined; q.who = o ? o.id : -1; q.swat = 0; if (o) say(w, o, one(STILL, o.id + w.tick)); } continue;
    }
    let X = w.hero.x, Y = w.hero.y - w.hero.h * 0.7; if (q.st === 'go') {
      if (!g || !fair(w, g) || g.ape > 0) { g = w.guards.filter((o) => fair(w, o) && !gripped(o) && !q.had.includes(o.id) && o.st !== 'yield' && Math.hypot(o.x - q.x, o.y - 1.2 - q.y) < 7 && clear(w, q.x, q.y, o.x, o.y - 1.2)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (g) { q.id = g.id; q.again = 0; } }
      if (!g || q.t > 7) { away(q); continue; } X = g.x; Y = g.y - CROWN; if (Math.hypot(X - q.x, Y - q.y) < 0.55) { lands(w, q, g); continue; }
    } else if (Math.hypot(X - q.x, Y - q.y) < 0.8) { if (q.gun) { w.hero.rounds += 2; fx(w, 'fetched', w.hero.x, w.hero.y - 1); } q.t = 99; continue; } else if (q.t > 6) { q.t = 99; fx(w, 'whiff', q.x, q.y); continue; }
    if (q.again <= 0) { q.again = 0.35; if (clear(w, q.x, q.y, X, Y)) q.pts = [[X, Y]]; else { const l = flight(w, q.x, q.y, X, Y + (q.st === 'go' ? 0.3 : 0)); if (l) q.pts = l.slice(1); else if (!q.pts.length && q.st === 'off') { q.t = 99; fx(w, 'whiff', q.x, q.y); continue; } } }
    let go = T.apeRun * DT; while (go > 0 && q.pts.length) { const [a, b] = q.pts[0], d = Math.hypot(a - q.x, b - q.y); if (Math.abs(a - q.x) > 0.1) q.f = Math.sign(a - q.x); if (d <= go) { q.x = a; q.y = b; go -= d; q.pts = q.pts.slice(1); } else { q.x += ((a - q.x) / d) * go; q.y += ((b - q.y) / d) * go; go = 0; } } if (!q.pts.length) q.again = Math.min(q.again, 0.05);
  } if (w.k.apes.some((q) => q.t >= 99)) w.k.apes = w.k.apes.filter((q) => q.t < 99);
}
