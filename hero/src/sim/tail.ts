import { walkable, where } from './pal';
import { clear, DT, free, fx, goTo, hurt, recruit, say, under, type Guard, type Hero, type World } from './sim';

/** Somewhere you've been, how, and when. */
export interface Tread { x: number; y: number; s: Hero['st']; t: number }
/** Somebody in a mac. He's wherever you were eight seconds ago. */
export interface Tail {
  /** Which of them it is just now, and how many there have been. */ id: number; n: number;
  /** Everywhere you've been, how far along it he's got, and what time it was there. */ path: Tread[]; i: number; at: number;
  /** Where he was left, and how he's holding on. */ x: number; y: number; as: Hero['st'];
  /** You've gone somewhere, so there's somebody to follow. */ on: boolean; /** Not where he was: finding his way back to it, and to which bit. */ off: boolean; to: number; lost: number;
  /** His arm's up; how long before he tries it again; how long since the last of them was any use. */ wind: number; cd: number; done: number;
  /** When he last said something, or whistled; how many people have wondered who he is. */ said: number; toot: number; note: number; asked: number; /** It was him. */ did?: boolean;
}
/** How many seconds behind he is, how long they take to send another, and how many there are. */
export const LAG = 8, NEXT = 24, MACS = 5, WIND = 0.6;
const man = (w: World, x: number, y: number, f: number): Guard => ({ ...recruit(w.lv, [], { kind: 'thug', x, y, f, a: x, b: x, wait: 99 }, w.guards.length), helm: false, hp: 1, tail: true });

/** He was there before you were. */
export function tail0(w: World) {
  if (!w.woes.includes('paranoia') || w.lv.training || w.lv.jail) return; const h = w.hero, d = [2.4, -2.4, 1.8, -1.8, 1.3, -1.3].find((o) => under(w, h.x - o, h.y) && free(w, h.x - o, h.y - 0.02, 1.7) && walkable(w, h.x - o, h.x, h.y)) ?? 0, x = h.x - d;
  w.tail = { id: w.guards.length, n: 1, path: [{ x: h.x, y: h.y, s: 'ground', t: 0 }], i: 0, at: 0, x, y: h.y, as: 'ground', on: false, off: true, to: 0, lost: 0, wind: 0, cd: 0, done: 0, said: -999, toot: 0, note: 0, asked: 0 }; w.guards.push(man(w, x, h.y, Math.sign(d) || 1));
}
/** Is he any use to them? */
const spent = (w: World, g: Guard) => g.tied || g.st === 'dead' || g.st === 'away' || g.hung !== '' || (g.st === 'ko' && g.nap <= 0) || w.tail!.lost > 20;
/** Where you've been; and somebody else to go there, if the last one's had enough. */
export function stepTrail(w: World) {
  const T = w.tail, h = w.hero; if (!T || w.ghost) return; const l = T.path, q = l[l.length - 1], s = where(w), D = Math.hypot(h.x - q.x, h.y - q.y);
  if (h.st !== 'dead' && (D > 0.2 || (q.s !== s && D > 0.02))) T.path = [...l, ...(w.tick - q.t > 12 ? [{ ...q, t: w.tick - 5 }] : []), { x: h.x, y: h.y, s, t: w.tick }];
  if (!T.on && Math.hypot(h.x - l[0].x, h.y - l[0].y) > 3.5) T.on = true;
  if (!spent(w, w.guards[T.id])) { T.done = 0; return; } if (w.over || w.cleared || w.lv.out?.road || T.n >= MACS || (T.done += DT) < NEXT) return;
  const a = l[0]; if (Math.hypot(h.x - a.x, h.y - a.y) < 15 || !under(w, a.x, a.y)) return; // not while you're looking
  Object.assign(T, { id: w.guards.length, n: T.n + 1, i: 0, at: 0, x: a.x, y: a.y, as: 'ground', off: false, to: 0, lost: 0, wind: 0, cd: 0, done: 0, said: -999 } satisfies Partial<Tail>); w.guards.push(man(w, a.x, a.y, 1)); fx(w, 'another', a.x, a.y, 0, T.id);
}
/** Doors open for him like anybody else. */
function doors(w: World, g: Guard, x: number) {
  w.lv.doors.forEach((d, i) => { if (Math.abs(d.y - g.y) > 0.6 || (d.x - g.x) * (d.x - x - Math.sign(x - g.x) * 0.5) > 0) return; const o = w.doors[i]; if (!o.open) { o.open = true; o.dir = g.f; fx(w, 'door', d.x, d.y - 1); o.auto = 1.3; } else if (o.auto > 0) o.auto = 1.3; });
}
/** The last place you were that he can walk to from here, not counting the last few seconds. */
function back(w: World, T: Tail, g: Guard): number {
  const cap = w.tick - LAG * 60; let lo = -1e9, hi = 1e9; for (let i = T.path.length - 1; i >= 0; i--) { const q = T.path[i]; if ((q.t > cap && i > 0) || q.s !== 'ground' || Math.abs(q.y - g.y) > 0.25 || q.x < lo || q.x > hi) continue; if (walkable(w, g.x, q.x, g.y)) return i; if (q.x > g.x) hi = q.x; else lo = q.x; } return -1;
}
/** Is there anyone there to hit? */
const there = (w: World, h = w.hero) => h.st !== 'dead' && h.hid <= 0 && !h.box && h.sham <= 0 && h.guise <= 0 && h.phase <= 0 && h.nook < 0 && h.booth <= 0 && !w.truce;
const HELLO = ['Evening.', 'Small world.', 'Don\u2019t mind me.', 'Nice night for it.', 'Is this the queue?'], COVER = ['', 'I\u2019m covering for Derek.', 'Derek\u2019s off sick.', 'Derek sends his regards.', 'Who\u2019s Derek?'], SORRY = ['Sorry.', 'Nothing personal.', 'You dropped this.'];

/** Whichever of them it is, on his feet. True if he's somewhere that gravity doesn't get a say. */
export function stepTail(w: World, g: Guard): boolean {
  const T = w.tail, h = w.hero; g.seen = g.knows = g.onto = false; g.aware = g.wary = 0; g.job = 'none'; g.vx = 0; if (!T || T.id !== g.id || w.ghost) { g.st = g.st === 'yield' ? 'yield' : 'calm'; return !!T && T.id === g.id && !T.off && T.as !== 'ground'; }
  if (g.st === 'yield') { T.off = true; T.wind = 0; T.x = g.x; T.y = g.y; if ((g.t += DT) < 10) return false; } if (g.st !== 'calm') { g.st = 'calm'; g.t = 0; T.off = true; T.to = -1; T.wind = 0; T.cd = Math.max(T.cd, 1.5); }
  if (Math.hypot(g.x - T.x, g.y - T.y) > 0.4) { T.off = true; T.to = -1; T.wind = 0; } T.x = g.x; T.y = g.y; if (T.cd > 0) T.cd -= DT;
  const dx = h.x - g.x, d = Math.hypot(dx, h.y - g.y), by = Math.abs(dx) < 0.95 && Math.abs(h.y - g.y) < 0.75, stands = under(w, g.x, g.y), cap = w.tick - LAG * 60;
  if (T.off && !stands) { T.as = 'ground'; return false; } // on his way down
  if (T.wind > 0) {
    g.f = Math.sign(dx) || g.f; if ((T.wind -= DT) > 0) return T.as !== 'ground' && !stands; T.wind = 0; fx(w, 'cosh', g.x + g.f * 0.5, g.y - 1.5, 0, g.id); if (!there(w) || Math.abs(dx) > 1.35 || Math.abs(h.y - g.y) > 0.95) { T.cd = 1.2; return false; }
    T.cd = 7; hurt(w, Math.sign(dx) || g.f); if (h.st === 'dead') T.did = true; else say(w, g, SORRY[(w.tick + T.n) % 3]); T.said = w.tick; return false;
  }
  if (T.on && by && !w.over && T.cd <= 0 && there(w) && clear(w, g.x, g.y - 1, h.x, h.y - h.h * 0.5)) { T.wind = WIND; g.f = Math.sign(dx) || g.f; fx(w, 'lurk', g.x, g.y - 1.9, 0, g.id); return T.as !== 'ground' && !stands; }
  if (T.on && T.i > 0 && d < 6 && T.cd <= 0 && (T.said < 0 || w.tick - T.said > 1100) && clear(w, g.x, g.y - 1.5, h.x, h.y - 0.9)) { const first = T.said < 0; T.said = w.tick; say(w, g, (first && COVER[T.n - 1]) || HELLO[(w.tick + T.n * 3) % 5]); }
  if (T.asked < 3) { const o = w.guards.find((q) => !q.tail && !q.cop && q.st === 'calm' && !q.eyed && Math.abs(q.y - g.y) < 0.6 && Math.abs(q.x - g.x) < 1.6 && (g.x - q.x) * q.f > 0); if (o && w.tick - T.toot > 240) { T.toot = w.tick; say(w, o, ['Thought he was with you.', 'Evening.', 'Who\u2019s he with?'][T.asked++]); } }
  if (T.cd > 4.5 || (by && T.cd > 0) || (by && !there(w))) { T.at = Math.min(T.at, cap); return T.as !== 'ground' && !stands; } // back behind the paper
  if (T.off) {
    if (T.i === 0 && T.at === 0 && w.tick < LAG * 60 && T.to === 0) return false; if (T.to < 0 || w.tick % 45 === 0) T.to = back(w, T, g); const q = T.path[T.to]; if (!q) { T.lost += DT; const p = T.path[Math.max(0, T.path.findIndex((o) => o.t > cap) - 1)]; if (T.lost > 20) { if (T.lost < 20 + DT * 1.5) say(w, g, 'Taxi!'); return false; } g.y = Math.round(g.y * 1000) / 1000; goTo(w, g, p.x, p.y, 3.4); return false; } T.lost = 0;
    const m = q.x - g.x; if (Math.abs(m) > 0.1) { const v = Math.min(3.6, Math.abs(m) / DT); g.f = Math.sign(m); g.vx = g.f * v; g.moving = true; doors(w, g, g.x + g.vx * DT); T.x = g.x + g.vx * DT; return false; } T.off = false; T.i = T.to; T.at = Math.min(q.t, cap);
  }
  // where you were, when you were there; quicker if he's behind, and he doesn't stand about when you did
  const lag = (w.tick - T.at) / 60; let t = Math.max(T.at, Math.min(cap, T.at + (lag > LAG + 0.1 ? Math.min(1.7, 1 + (lag - LAG) * 0.4) : 1))); const l = T.path; while (T.i < l.length - 1) { const a = l[T.i], b = l[T.i + 1]; if (b.t <= t) { T.i++; continue; } if (b.t <= cap && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.02) { t = b.t; T.i++; continue; } break; } T.at = t;
  const a = l[T.i], b = l[T.i + 1], k = b && b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0, X = b ? a.x + (b.x - a.x) * k : a.x, Y = b ? a.y + (b.y - a.y) * k : a.y, mx = X - g.x, my = Y - g.y, m = Math.hypot(mx, my);
  if (m > 1.1) { fx(w, 'whiff', g.x, g.y - 0.8); fx(w, 'whiff', X, Y - 0.8); g.px = X; g.py = Y; } else if (Math.abs(mx) > 0.004) g.f = Math.sign(mx); if (m > 0.004 && m <= 1.1) doors(w, g, X);
  const was = T.as; g.x = T.x = X; g.y = T.y = g.top = Y; g.vy = 0; g.moving = m > 0.012; T.as = a.s === 'ground' && !under(w, X, Y) ? 'air' : a.s; if (was === 'air' && T.as === 'ground') fx(w, 'land', X, Y, 5); if (T.as === 'air') g.vx = (mx / DT) * 0.2;
  if (T.on && g.moving && d < 10 && w.tick - T.toot > 21) { T.toot = w.tick; fx(w, 'toot', g.x, g.y - 1.75, T.note++, g.id); } return T.as !== 'ground';
}
