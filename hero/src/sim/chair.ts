import { boarded, breakPane, clear, cloneWorld, down, fair as fine, fallen, free, fx, has, knockOut, move, noise, openDoor, ram, say, step, stun, under, upright, type Cmd, type Guard, type World } from './sim';
import { wet } from './place';
import { TAR } from './road';
import { pair, pushed } from './pairs';
import { T } from './tuning';
const DT = 1 / 60;
/** It's got wheels, and it swivels. */
export interface Chair { id: number; x: number; y: number; px: number; py: number; vx: number; vy: number; f: number; /** Who's in it. */ who: number; /** He's met a wall in it. */ hurt: boolean; /** It's been off one and it's on its way back. */ back: boolean; stair: number; /** How far down them. */ k: number; /** What's left in the extinguisher. */ tank: number }
const fair = (w: World, g: Guard) => fine(w, g) && g.stair < 0 && g.seat < 0 && g.spat <= 0 && !g.sucked;
const toward = (v: number, to: number, by: number) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
const still = (q: Chair) => Math.abs(q.vx) < 1.2 && q.stair < 0;
/** One you could take hold of. */
export const chairNear = (w: World): Chair | null => { const h = w.hero; return (h.seat < 0 && h.st === 'ground' && w.chairs.filter((q) => still(q) && q.who < 0 && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < T.chairNear && clear(w, h.x, h.y - 0.5, q.x, q.y - 0.5)).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]) || null; };
/** Get one out, or take hold of the one you've got. */
export function takeChair(w: World) {
  const h = w.hero, no = () => fx(w, 'empty', h.x, h.y - 1); if (h.seat >= 0) return bumping(w) ? no() : getUp(w); if (h.tool === 'chair') { h.tool = null; fx(w, 'pick', h.x, h.y - 1); return; } if (h.st !== 'ground' || h.box || h.mount >= 0 || !under(w, h.x, h.y)) return no();
  if (!chairNear(w)) {
    const x = [0.85, 0.6, -0.85, 0.3].map((d) => h.x + h.f * d).find((X) => free(w, X, h.y - 0.02, 1) && under(w, X, h.y) && clear(w, h.x, h.y - 0.5, X, h.y - 0.5)); if (!h.ammo.chair || x === undefined) return no();
    h.ammo.chair--; w.chairs = [...w.chairs, { id: w.tick * 4 + w.chairs.length, x, y: h.y, px: x, py: h.y, vx: 0, vy: 0, f: h.f, who: -1, hurt: false, back: false, stair: -1, k: 0, tank: has(w, 'chair.jet') ? T.chairJets : 0 }]; fx(w, 'wheeled', x, h.y - 0.5, h.f);
  }
  h.tool = 'chair'; h.gun = false; h.guise = 0; fx(w, 'pick', h.x, h.y - 1);
}
export function shove(w: World, dx: number) {
  const h = w.hero, q = chairNear(w), f = Math.sign(dx) || h.f; h.tool = null; if (!q) { fx(w, 'empty', h.x, h.y - 1); return; }
  const X = h.x + f * 0.8; if ((q.x - h.x) * f < 0.3 && free(w, X, q.y - 0.02, 1) && clear(w, h.x, h.y - 0.5, X, h.y - 0.5)) q.x = q.px = X; h.f = f; h.vx = 0; q.f = f; q.vx = f * (has(w, 'chair.back') ? T.chairShove * 1.08 : T.chairShove); q.back = q.hurt = false; fx(w, 'chair', q.x, q.y - 0.6, f); noise(w, q.x, q.y, 5, 'steps');
}
/** Take a seat. */
export function sit(w: World, id: number) { const h = w.hero, q = w.chairs.find((o) => o.id === id); if (!q || q.who >= 0) return; Object.assign(h, { seat: id, x: q.x, vx: 0, vy: 0, h: T.chairTall, tool: null, gun: false, guise: 0, leapt: false, jet: q.tank }); q.vx = 0; fx(w, 'sit', q.x, q.y - 0.5, h.f); }
/** Halfway down a flight of stairs is no place to stand up. */
export const bumping = (w: World) => w.hero.seat >= 0 && w.chairs.some((q) => q.id === w.hero.seat && q.stair >= 0);
/** Up you get. It carries on without you. */
export function getUp(w: World, kick = 0) { const h = w.hero, q = w.chairs.find((o) => o.id === h.seat); h.seat = -1; h.push = 0; if (q) { q.tank = h.jet; q.x = h.x; q.y = h.y; q.vx = h.vx * 0.85 + kick; q.vy = h.vy; q.back = q.hurt = false; } h.jet = 0; if (h.st === 'ground') h.vx *= 0.3; }
/** Whichever way you point it, you go. */
export function squirt(w: World, vel: [number, number]) {
  const h = w.hero, m = Math.hypot(vel[0], vel[1]) || 1, ux = vel[0] / m, uy = vel[1] / m; h.jet--; h.vx = vel[0] * T.chairJet + h.vx * 0.2; h.vy = vel[1] * T.chairJet; if (h.vy < 0) { h.y -= 0.02; h.st = 'air'; } if (Math.abs(ux) > 0.2) h.f = Math.sign(ux); h.peak = h.y; fx(w, 'squirt', h.x, h.y - 0.75, Math.atan2(-uy, -ux)); noise(w, h.x, h.y, 8, 'whoosh');
  for (const g of w.guards) { const dx = g.x - h.x, dy = g.y - h.y, d = Math.hypot(dx, dy); if (fair(w, g) && d < 3.4 && (dx * -ux + dy * -uy) / (d || 1) > 0.8 && clear(w, h.x, h.y - 0.8, g.x, g.y - 1.4)) { stun(g, 1.8); g.vx = -ux * 3; fx(w, 'foamed', g.x, g.y - 1.5, 0, g.id); } } // in the face
}
/** The glass on the sill he's just run into: it's only a stride from the one to the other. */
export const glass = (w: World, x: number, y: number, f: number) => w.lv.panes.findIndex((p, i) => !p.flat && w.panes[i].st === 0 && !boarded(w, i) && p.y1 < y && p.y1 > y - 0.45 && (p.x0 - x) * f > -0.4 && (p.x0 - x) * f < 0.75);
/** What gets in the way of a chair with somebody in it, or on its own. */
function meets(w: World, b: { x: number; y: number; vx: number }, v: number, hit: ReturnType<typeof move>['hit']): 'door' | 'glass' | 'wall' {
  const f = Math.sign(v); if (hit?.kind === 'd') { if (Math.abs(v) > 4) { const L = w.lv.doors[hit.id]; fx(w, 'burst', L.x, L.y - 1.1, f); } openDoor(w, hit.id, f, 9); b.vx = v * 0.88; return 'door'; }
  const i = Math.abs(v) <= 3 || !hit ? -1 : hit.kind === 'p' ? (boarded(w, hit.id) ? -1 : hit.id) : glass(w, b.x, b.y, f); if (i < 0) return 'wall';
  if (hit!.kind !== 'p') b.y = w.lv.panes[i].y1 - 0.001; breakPane(w, i, b.x, b.y - 0.6, v, 0); b.vx = v * 0.93; return 'glass';
}
/** He sits down, whether he meant to or not. */
function scoop(w: World, q: Chair, g: Guard) { q.who = g.id; q.hurt = false; g.seat = q.id; g.row = 0; stun(g, 2); q.f = Math.sign(q.vx) || q.f; g.f = q.f; q.vx *= 0.94; fx(w, 'scoop', g.x, g.y - 0.8, Math.sign(q.vx), g.id); noise(w, g.x, g.y, 5, 'scuffle'); say(w, g, ['Whoa!', 'Wheee.', 'Not again.'][(g.id + w.tick) % 3]); }
/** End of the line. Out cold if it hurt, and if not, he'd like a word. */
function tip(w: World, q: Chair, g: Guard, f: number, hard: boolean) { q.who = -1; g.seat = -1; g.x = q.x; g.y = q.y; if (hard) { fx(w, 'pounce', g.x, g.y - 0.8, 6, g.id); ram(w, g, f * 2.5, -2.5); if (down(g)) g.found = false; } else { stun(g, 1.7); const x = g.x + f * 0.55; if (free(w, x, g.y - 0.02, 1.7) && under(w, x, g.y)) g.x = x; } q.hurt = false; }
/** Down a flight of stairs, one step at a time. True at the bottom. */
function bumps(w: World, q: Chair, b: { x: number; y: number }, v: number): boolean {
  const s = w.lv.stairs[q.stair]; q.k += (v * DT) / Math.hypot(s.x1 - s.x0, s.y1 - s.y0); const t = Math.max(0, 1 - q.k); b.x = s.x0 + (s.x1 - s.x0) * t; b.y = s.y0 + (s.y1 - s.y0) * t; if (w.tick % 6 === 0) { fx(w, 'clack', b.x, b.y, Math.sign(s.x0 - s.x1)); noise(w, b.x, b.y, 6, 'thud'); } if (q.k < 1) return false; q.stair = -1; b.y = s.y0 - 0.01; return true;
}
/** The top of a flight going its way. */
const flight = (w: World, x: number, y: number, was: number, f: number) => w.lv.stairs.findIndex((s) => !s.ladder && Math.abs(s.y1 - y) < 0.3 && Math.sign(s.x0 - s.x1) === f && (was - s.x1) * f <= 0.05 && (x - s.x1) * f >= 0);
/** It knocks into him and he goes over. */
function clip(w: World, o: Guard, v: number) { fx(w, 'pounce', o.x, o.y - 0.7, 5, o.id); noise(w, o.x, o.y, 6, 'scuffle'); stun(o, 1.8); o.vx = v * 0.6; }
const rolls = (w: World, x: number, y: number, v: number) => { if (Math.abs(v) > 2 && w.tick % 9 === 0) fx(w, 'rolls', x, y, v); if (Math.abs(v) > 3 && w.tick % 26 === 0) noise(w, x, y, 5, 'steps'); };
export function stepChairs(w: World, crawl = false) {
  if (!w.chairs.length) return; const h = w.hero, gone: Chair[] = [], bounce = has(w, 'chair.back');
  for (const q of w.chairs) {
    if (h.seat === q.id) { Object.assign(q, { px: h.px, py: h.py, x: h.x, y: h.y, vx: h.vx, vy: h.vy, f: h.f }); continue; } if (crawl) continue; q.px = q.x; q.py = q.y;
    let g: Guard | null = w.guards[q.who] ?? null; if (g && (g.seat !== q.id || !upright(g) || g.gone > 0 || g.sucked || g.spat > 0 || g.mind > 0 || g.float !== 0)) { if (g.seat === q.id) g.seat = -1; q.who = -1; g = null; }
    if (w.lv.out?.road && q.y > TAR - 0.15) { q.y = TAR; q.vx = q.vy = 0; if (!free(w, q.x, q.y, 0.95)) fx(w, 'flattened', q.x, q.y - 0.4); else if (q.x > w.lv.bounds.x0 - 60) continue; gone.push(q); continue; } // and the next lorry along finds it
    if (q.stair >= 0) { const s = w.lv.stairs[q.stair], f = Math.sign(s.x0 - s.x1), v = Math.max(5.5, Math.abs(q.vx)); if (bumps(w, q, q, v)) { q.vx = f * v * 0.7; if (g) tip(w, q, g, f, true); } continue; }
    const f = Math.sign(q.vx), on = under(w, q.x, q.y + 0.02); if (on) q.vx = toward(q.vx, 0, (bounce ? 4.4 : 6) * DT); q.vy = Math.min(q.vy + T.gravity * DT, 26); const v = q.vx, fell = q.vy, m = move(w, q, g ? 1.45 : 0.95, false); if (g) { g.x = q.x; g.y = q.y; } if (on) rolls(w, q.x, q.y, v);
    if (m.wall) {
      const o = meets(w, q, v, m.hit); if (o === 'glass' && g) { g.outed = g.outed || 1; g.y = q.y; } if (o === 'wall') { const hard = Math.abs(v) > 4; if (Math.abs(v) > 1.5) { fx(w, 'bonk', q.x + f * 0.35, q.y - 0.7, f); noise(w, q.x, q.y, hard ? 9 : 4, 'thud'); } q.vx = -v * (bounce ? 0.88 : 0.2); q.back = true; if (g) { if (bounce) { if (hard) q.hurt = true; } else tip(w, q, g, -f, hard); } }
    }
    if (m.floor) { if (fell > 5) { fx(w, 'thump', q.x, q.y); noise(w, q.x, q.y, 8, 'thud'); q.vx *= 0.8; } if (g) { fallen(w, g); if (down(g)) { g.seat = -1; q.who = -1; } } }
    if (!on && fell > 4) for (const o of w.guards) if (fair(w, o) && Math.abs(o.x - q.x) < 0.6 && q.y > o.y - 1.8 && q.y < o.y - 0.3) { fx(w, 'pounce', o.x, o.y - 1.5, 6, o.id); noise(w, o.x, o.y, 7, 'thud'); knockOut(w, o, false); q.vy = -2.5; q.vx = (f || 1) * 1.5; break; } // from a great height
    if (w.lv.out?.sea !== undefined && wet(w, q.x, q.y - 0.3)) { fx(w, 'splash', q.x, w.lv.out.sea, 8); noise(w, q.x, q.y, 7, 'splash'); gone.push(q); }
    if (q.y > w.lv.bounds.y1 + 3 || q.x < w.lv.bounds.x0 - 60 || q.x > w.lv.bounds.x1 + 60) gone.push(q);
    if (on && Math.abs(q.vx) > 3) for (const o of w.guards) if (o.id !== q.who && fair(w, o) && Math.abs(o.y - q.y) < 0.6 && Math.abs(o.x - q.x) < 0.62 && (o.x - q.x) * f > -0.35) { if (q.who < 0) scoop(w, q, o); else if (o.st !== 'stun' || o.t < 1) { clip(w, o, q.vx); q.vx *= 0.6; } }
    if (on && Math.abs(q.vx) > 1.5) { const i = flight(w, q.x, q.y, q.px, f); if (i >= 0) { q.stair = i; q.k = 0; continue; } }
    if (q.back && bounce && h.st === 'ground' && h.seat < 0 && Math.abs(h.y - q.y) < 0.4 && (h.x - q.x) * f > 0 && Math.abs(h.x - q.x) < 0.8) { q.vx = 0; fx(w, 'caught', q.x, q.y - 0.6, -f); } // and into your hand
    if (m.floor && Math.abs(q.vx) < 0.2) { q.vx = 0; q.back = false; const o = w.guards[q.who]; if (o && q.who >= 0) tip(w, q, o, f || q.f, q.hurt); }
  }
  if (gone.length) { for (const q of gone) { const g = w.guards[q.who]; if (g && g.seat === q.id) g.seat = -1; } w.chairs = w.chairs.filter((q) => !gone.includes(q)); }
}
/** Along for the ride. */
export function seated(w: World, g: Guard): boolean {
  const q = w.chairs.find((o) => o.id === g.seat); if (!q || q.who !== g.id || !upright(g)) { g.seat = -1; return false; }
  Object.assign(g, { px: q.px, py: q.py, x: q.x, y: q.y, vx: q.vx, vy: 0, st: 'stun', t: Math.max(g.t, 1), top: q.stair >= 0 ? q.y : Math.min(g.top, q.y), seen: false, aimT: 0, job: 'none' }); return true;
}
/** You, in it. */
export function coast(w: World, c: Cmd, dir: number) {
  const h = w.hero, q = w.chairs.find((o) => o.id === h.seat); if (!q) { h.seat = -1; return; } h.h = T.chairTall; h.leapt = false; h.push = dir ? 1 : 0;
  if (q.stair >= 0) { const s = w.lv.stairs[q.stair], f = Math.sign(s.x0 - s.x1), v = Math.max(6, Math.abs(h.vx)); h.vy = 0; h.f = f; if (bumps(w, q, h, v)) h.vx = f * v; h.peak = h.y; h.st = 'ground'; return; }
  const on = h.vy >= 0 && under(w, h.x, h.y + 0.02), f0 = Math.sign(h.vx); if (on) { h.vx = toward(h.vx, dir * T.chairRun * (pushed(w) ? 1.4 : 1), (dir ? (f0 === -dir ? 22 : 12) : 2.6) * DT); if (dir) h.f = dir; } else if (dir) h.vx = toward(h.vx, dir * 5, 5 * DT);
  if (on && c.my > 0.55) { const i = w.lv.stairs.findIndex((s) => Math.abs(s.y1 - h.y) < 0.3 && Math.abs(s.x1 - h.x) < 0.95); if (i >= 0) { q.stair = i; q.k = 0; return; } }
  h.vy = Math.min(h.vy + T.gravity * DT, 26); const v = h.vx, f = Math.sign(v), fell = h.vy, m = move(w, h, T.chairTall, false); if (on) rolls(w, h.x, h.y, v); if (h.y < h.peak) h.peak = h.y;
  if (m.wall && meets(w, h, v, m.hit) === 'wall') { if (Math.abs(v) > 3) { fx(w, 'bonk', h.x + f * 0.35, h.y - 0.7, f); noise(w, h.x, h.y, 8, 'thud'); } h.vx = -v * (has(w, 'chair.back') ? 0.88 : 0.3); }
  if (m.floor) { if (fell > 5) { fx(w, 'land', h.x, h.y, fell); noise(w, h.x, h.y, 7, 'thud'); } h.st = 'ground'; h.peak = h.y; } else if (!on) h.st = 'air';
  if (Math.abs(v) > 4.5 || fell > 6) for (const g of w.guards) if (fair(w, g) && g.st !== 'yield' && Math.abs(g.x - h.x) < 0.75 && h.y > g.y - 1.7 && h.y - 1 < g.y && (g.st !== 'stun' || g.t < 1)) { g.sulk = 8; if (pushed(w)) { fx(w, 'pounce', g.x, g.y - 0.7, 8, g.id); noise(w, g.x, g.y, 7, 'scuffle'); knockOut(w, g, false); if (down(g)) { g.vx = v * 0.8; g.vy = -3; } pair(w, 'x.push', g.x, g.y - 1); } else clip(w, g, v); h.vx *= 0.85; }
}
/** Where it'll go, who'll go with it, and what becomes of him. */
export function chairView(w: World, dx: number): { pts: [number, number][]; out: number[]; dead: number[] } | null {
  if (!chairNear(w)) return null; const c = cloneWorld(w), was = new Set(c.guards.filter(down).map((g) => g.id)), pts: [number, number][] = []; shove(c, dx); const id = c.chairs.find((q) => Math.abs(q.vx) > 3)?.id; if (id === undefined) return null; c.hero.inv = 99; let end = 0;
  for (let i = 0; i < 260; i++) { const q = c.chairs.find((o) => o.id === id); if (q) pts.push([q.x, q.y - 0.45]); if (!q || (Math.abs(q.vx) < 0.2 && q.stair < 0 && q.vy < 1)) { if (++end > 25) break; } step(c, { mx: 0, my: 0 }); }
  const l = c.guards.filter((g) => down(g) && !was.has(g.id) && g.x > -500); return { pts, out: l.filter((g) => g.st !== 'dead').map((g) => g.id), dead: l.filter((g) => g.st === 'dead').map((g) => g.id) };
}
