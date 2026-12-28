import { breakPane, clear, down, fair as fine, free, fx, goTo, letGo, move, noise, openDoor, ram, say, toAir, under, type Guard, type Walker, type World } from './sim';
import { T } from './tuning';
import { along } from './level';
import { jockey } from './monkey';
import { going, ground, heading, moving, VERGE, wet } from './place';
/** A goat. It goes for anything that moves, and it isn't on anybody's side. */
export interface Goat extends Walker { st: 'look' | 'walk' | 'paw' | 'run' | 'daze' | 'lie' | /** Come off something doing sixty, and trying to keep up with it. */ 'off'; /** How many more times it can be bothered. */ n: number; /** Who it's got its eye on. -1 is you. */ eye: number; /** Seconds since anything caught its eye. */ dull: number; /** There's a monkey on it. */ rider?: boolean }
const DT = 1 / 60;
const fair = (w: World, g: Guard) => fine(w, g) && g.stair < 0;
export const goat = (id: number, x: number, y: number, f: number): Goat => ({ id, x, y, px: x, py: y, vx: 0, vy: -3, f, t: 0, stair: -1, sdir: 0, go: 0, moving: false, doorT: 0, st: 'look', n: T.goatGo, eye: -2, dull: 0 });
/** Whatever's moving in front of it, nearest first. */
function mover(w: World, q: Goat): { id: number; x: number } | null {
  const h = w.hero, on = (o: { x: number; y: number }) => Math.abs(o.y - q.y) < 1 && (o.x - q.x) * q.f > 0.1 && Math.abs(o.x - q.x) < T.goatSees && clear(w, q.x, q.y - 0.8, o.x, o.y - 0.8), l = w.guards.filter((g) => fair(w, g) && (g.moving || Math.abs(g.vx) > 0.8) && on(g)).map((g) => ({ id: g.id, x: g.x }));
  if (w.over !== 1 && h.mount < 0 && h.hid <= 0 && h.phase <= 0 && h.st !== 'dead' && h.st !== 'stairs' && Math.abs(h.vx) > 0.8 && on(h)) l.push({ id: -1, x: h.x });
  return l.sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0] ?? null;
}
const set = (q: Goat, st: Goat['st']) => { q.st = st; q.t = 0; };
const spent = (q: Goat, st: Goat['st']) => { q.n--; q.dull = 0; set(q, q.n > 0 ? st : 'lie'); };
/** He goes flying, and everybody who saw it decides to keep very still. */
function butt(w: World, q: Goat, g: Guard, f: number) {
  fx(w, 'butt', g.x, g.y - 0.7, f, g.id); noise(w, g.x, g.y, 7, 'scuffle'); ram(w, g, f * 13, -5); g.was.gored = down(g); jockey(w, q, g); let told = false;
  for (const o of w.guards) if (o !== g && fair(w, o) && !o.cop && ['calm', 'curious', 'search'].includes(o.st) && Math.abs(o.y - q.y) < 1 && Math.abs(o.x - q.x) < 11 && clear(w, q.x, q.y - 0.8, o.x, o.y - 1.4)) { Object.assign(o, { st: 'calm', job: 'none', urge: 0, waitT: 3, vx: 0, f: Math.sign(q.x - o.x) || o.f }); o.was.wise = true; if (!told) { told = true; say(w, o, ['Nobody move.', 'Don\u2019t look at it.', 'Nice goat.'][w.tick % 3]); } }
}
/** Straight into you. It's only a goat, but you'll be going some way. */
function tossed(w: World, q: Goat): boolean {
  const h = w.hero; if (h.mount >= 0 || h.inv > 0 || h.phase > 0 || h.st === 'dead' || h.st === 'stairs' || h.st === 'mantle' || h.st === 'bound' || h.st === 'zip' || w.over) return false; if (Math.abs(h.x - q.x) > 0.7 || h.y < q.y - 0.95 || h.y - h.h > q.y) return false;
  if (h.field > 0 || h.giant > 0) { fx(w, 'blocked', h.x - q.f * 0.7, h.y - 0.8, -q.f); spent(q, 'daze'); return true; }
  if (h.st === 'pin' || h.st === 'choke') letGo(w); fx(w, 'butt', h.x, h.y - 0.7, q.f); noise(w, h.x, h.y, 6, 'scuffle'); h.roll = h.rush = 0; h.box = false; h.y -= 0.05; toAir(h); h.leapt = true; h.vx = q.f * 11; h.vy = -6.5; h.inv = Math.max(h.inv, 0.5); spent(q, 'look'); return true;
}
/** It's on the ground, and the ground isn't coming with us. */
export const dropped = (w: World, q: { y: number }) => !!w.place && moving(w.lv) && q.y > ground(w) - 0.15;
/** There's one here already, and it's still got something to say. */
export const loose = (w: World) => w.goats.some((q) => q.st !== 'lie' && q.st !== 'off' && !dropped(w, q));
/** Fast enough that a goat can't. */
const FAST = 6;
/** Flat out on the hard shoulder, and losing. */
function chases(w: World, q: Goat) {
  const f = heading(w.lv), v = going(w), low = w.lv.out!.road ? VERGE : ground(w), k = Math.min(1, q.t / 0.45); if (v < FAST) { q.y = ground(w); q.vx = q.vy = 0; q.n = 1; set(q, 'look'); return; } // it's stopped for it
  const go = T.goatRun * Math.max(0.2, Math.min(1, 1.7 - q.t / 4)); q.f = f; q.moving = true; q.vx = f * go; q.vy = 0; q.y = ground(w) + (low - ground(w)) * k - Math.sin(k * Math.PI) * 0.4; q.x -= f * Math.max(0, v - go) * Math.min(1, q.t / 1.4) ** 1.5 * DT; if (w.tick % 9 === 0 && k >= 1) fx(w, 'hoof', q.x, q.y); // it can't keep that up
}
/** He's seen what it does. While it's looking his way he isn't moving. */
function wary(w: World) { for (const g of w.guards) if (g.was.wise && g.st === 'calm' && w.goats.some((q) => q.st !== 'lie' && q.st !== 'off' && Math.abs(q.y - g.y) < 1 && Math.abs(q.x - g.x) < T.goatSees + 1 && clear(w, q.x, q.y - 0.8, g.x, g.y - 1.4))) g.waitT = Math.max(g.waitT, 0.6); }
export function stepGoats(w: World) {
  if (w.goats.length) wary(w); for (const q of w.goats) {
    q.px = q.x; q.py = q.y; q.moving = false; q.t += DT; const h = w.hero; if (h.mount === q.id) { q.x = h.x; q.y = h.y; q.vx = h.vx; q.vy = h.vy; q.f = h.f; q.st = 'look'; q.dull = 0; q.moving = Math.abs(h.vx) > 0.5; continue; }
    if (q.st === 'off') { chases(w, q); continue; } if (q.stair < 0 && dropped(w, q) && going(w) > FAST) { fx(w, 'thump', q.x, q.y); noise(w, q.x, q.y, 6, 'thud'); set(q, 'off'); q.stair = -1; continue; }
    if (q.stair >= 0) { const s = w.lv.stairs[q.stair]; q.moving = true; q.go += DT / 1.1; const t = q.sdir > 0 ? Math.min(1, q.go) : Math.max(0, 1 - q.go); [q.x, q.y] = along(s, t); q.f = Math.sign(s.x1 - s.x0) * q.sdir; if (q.go >= 1) { q.stair = -1; q.t = 0; } continue; }
    const on = under(w, q.x, q.y + 0.02); if (q.st !== 'run') q.vx = on ? 0 : q.vx;
    if ((q.st === 'look' || q.st === 'walk') && on) {
      const m = mover(w, q); q.dull += DT; if (m) { q.eye = m.id; set(q, 'paw'); q.vx = 0; fx(w, 'paw', q.x, q.y, q.f); }
      else if (q.st === 'look') { if (q.dull > 3) set(q, 'walk'); else if (q.t > 1.15) { q.t = 0; q.f = -q.f; } }
      else { // it goes where you go, whether you like it or not
        const to = h.hid > 0 || h.st === 'dead' ? null : h, i = w.lv.doors.findIndex((d, n) => !w.doors[n].open && Math.abs(d.y - q.y) < 0.6 && (d.x - q.x) * q.f > 0 && Math.abs(d.x - q.x) < 0.8); if (i >= 0) openDoor(w, i, q.f, 6);
        if (!to || goTo(w, q, to.x, to.y, 2, 3, true) || q.t > 9) { set(q, 'look'); q.dull = 0; }
      }
    } else if (q.st === 'paw') { const o = q.eye < 0 ? w.hero : w.guards[q.eye]; if (o) q.f = Math.sign(o.x - q.x) || q.f; if (q.t > T.goatPaw) { set(q, 'run'); q.vx = q.f * 5; noise(w, q.x, q.y, 6, 'steps'); } }
    else if (q.st === 'run') {
      q.vx = Math.sign(q.vx || q.f) * Math.min(T.goatRun, Math.abs(q.vx) + 40 * DT); q.moving = true; if (w.tick % 13 === 0 && on) fx(w, 'hoof', q.x, q.y); const o = q.eye < 0 ? w.hero : w.guards[q.eye], g = w.guards.find((p) => fair(w, p) && Math.abs(p.x - q.x) < 0.75 && Math.abs(p.y - q.y) < 0.9);
      if (g) { butt(w, q, g, q.f); q.vx = q.f * 2.5; spent(q, 'look'); } else if (tossed(w, q)) q.vx = q.f * 2.5; else if (on && (q.t > 2.4 || !o || (q.x - o.x) * q.f > 3)) spent(q, 'look');
    } else if (q.st === 'daze' && q.t > 1.7) set(q, 'look');
    const v = q.vx, fell = q.vy; q.vy = Math.min(q.vy + T.gravity * DT, 26); const m = move(w, q, 0.95, Math.abs(q.vx) > 4);
    if (m.wall && q.st === 'run') { const i = m.hit; if (i?.kind === 'd') { openDoor(w, i.id, q.f, 8); q.vx = v * 0.8; } else if (i?.kind === 'p') { breakPane(w, i.id, q.x, q.y - 0.6, v, 0); q.vx = v * 0.8; } else { fx(w, 'bonk', q.x + q.f * 0.6, q.y - 0.8, q.f); noise(w, q.x, q.y, 8, 'thud'); q.vx = -q.f * 1.5; spent(q, 'daze'); } }
    if (m.floor && fell > 7) { fx(w, 'thump', q.x, q.y); noise(w, q.x, q.y, 6, 'thud'); const g = w.guards.find((p) => fair(w, p) && Math.abs(p.x - q.x) < 0.7 && Math.abs(p.y - q.y) < 0.7); if (g) ram(w, g, q.f * 4, -3); } // goats land on their feet, and on other people's
  }
  const sea = w.lv.out?.sea; const lost = (q: Goat) => q.y > w.lv.bounds.y1 + 3 || q.x < w.lv.bounds.x0 - 45 || q.x > w.lv.bounds.x1 + 45 || (sea !== undefined && q.y > sea + 0.7 && (!w.zoo || wet(w, q.x, q.y - 0.4))); if (w.goats.some(lost)) w.goats = w.goats.filter((q) => { const out = lost(q); if (out && sea !== undefined) fx(w, 'splash', q.x, sea, 8); return !out; });
}
/** It won't stand for that for long. */
export const rideable = (w: World, q: Goat) => q.st !== 'lie' && q.st !== 'run' && q.st !== 'off' && q.stair < 0 && Math.abs(q.x - w.hero.x) < 1.25 && Math.abs(q.y - w.hero.y) < 0.6;
export function mount(w: World, id: number) { const h = w.hero, q = w.goats.find((o) => o.id === id); if (!q) return; h.mount = id; h.ride = T.goatRide; h.x = q.x; h.f = q.f; h.vx = 0; h.leapt = false; h.gun = false; h.guise = 0; fx(w, 'mount', h.x, h.y - 1); noise(w, h.x, h.y, 5, 'steps'); }
/** Off you get, or off you come. */
export function dismount(w: World, how: 'hop' | 'buck' | 'wall' = 'hop') {
  const h = w.hero, q = w.goats.find((o) => o.id === h.mount), f = h.f; h.mount = -1; h.ride = 0; if (q) { Object.assign(q, { x: h.x, y: h.y, vx: 0, vy: 0, f }); spent(q, how === 'wall' ? 'daze' : 'look'); } if (how === 'hop') return;
  fx(w, how === 'wall' ? 'bonk' : 'buck', h.x + f * 0.5, h.y - 0.9, f); h.y -= 0.6; if (!free(w, h.x, h.y, 1.1)) h.y += 0.55; toAir(h); h.leapt = true; h.vx = how === 'wall' ? -f * 3 : f * 7.5; h.vy = how === 'wall' ? -4 : -7.5; h.inv = Math.max(h.inv, 0.5);
}
/** You choose the way it goes. That's all you choose. */
export function ride(w: World, dir: number) {
  const h = w.hero, q = w.goats.find((o) => o.id === h.mount); if (!q) { h.mount = -1; return; } h.ride -= DT; const f = dir || h.f, max = T.goatRun * 0.88; h.vx += Math.max(-34 * DT, Math.min(34 * DT, f * max - h.vx)); if (Math.abs(h.vx) > 1.5) h.f = Math.sign(h.vx); h.leapt = false; h.h = 1.7; const v = h.vx, m = move(w, h, 1.7, Math.abs(v) > 5);
  if (w.tick % 13 === 0) { fx(w, 'hoof', h.x, h.y); noise(w, h.x, h.y, 7, 'steps'); } if (Math.abs(v) > 4) for (const g of w.guards) if (q.n > 0 && fair(w, g) && Math.abs(g.y - h.y) < 0.8 && (g.x - h.x) * h.f > -0.3 && Math.abs(g.x - h.x) < 1) { butt(w, q, g, h.f); q.n--; }
  if (m.wall && m.hit) { if (m.hit.kind === 'd') openDoor(w, m.hit.id, h.f, 8); else if (m.hit.kind === 'p') breakPane(w, m.hit.id, h.x, h.y - 0.6, h.f * 7, 0); else if (Math.abs(v) > 6) { noise(w, h.x, h.y, 8, 'thud'); return dismount(w, 'wall'); } }
  if (h.ride <= 0 || q.n <= 0) return dismount(w, 'buck'); if (!under(w, h.x, h.y + 0.02)) { toAir(h); h.leapt = false; }
}
