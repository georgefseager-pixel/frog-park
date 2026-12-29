import type { Level } from './level';
import type { FoeId } from './foes';
import { clamp } from './geom';
import { hitPal, team } from './pal';
import { tempo } from './ease';
import { T } from './tuning';
import { DT, fx, hurt, kill, say, type Cmd, type World } from './sim';

/** He beat you in his own house, and he'd rather not just shoot you. A chair, a contraption, a few words, and then he's got somewhere to be. */
export interface Trap {
  /** What the papers call it. */ what: string; /** What he says first, what he says next, and what he says from the lift. */ says: [string, string]; bye: string; /** When he sees you again. */ back: string;
  /** Seconds between one noise and the next, and how much quicker it is by the end. */ beat: number; rush: number;
  /** How far either side of the chair it gets you, and how long it takes to arrive once it's let go. */ reach: [number, number]; land: number;
}
export const TRAPS: Record<FoeId, Trap> = {
  lord: { what: 'moving wall', says: ['I\u2019m making this room a bit cosier.', 'Please, don\u2019t get up.'], bye: 'I\u2019d stay, but there isn\u2019t the space.', back: 'You left without giving notice.', beat: 1.3, rush: 1, reach: [9, 0.45], land: 0.14 },
  twins: { what: 'two saws', says: ['One of the saws is his.', 'The other one\u2019s mine.'], bye: 'First to the middle buys dinner.', back: 'We\u2019d agreed on half each.', beat: 0.62, rush: 0.7, reach: [0.7, 0.7], land: 0.14 },
  surgeon: { what: 'laser', says: ['Are you allergic to anything?', 'Never mind. It\u2019s one long cut.'], bye: 'I\u2019ll be back to put you together again.', back: 'Who discharged you?', beat: 0.5, rush: 0.7, reach: [0.6, 0.6], land: 0 },
  major: { what: 'lion', says: ['He\u2019s had nothing since Tuesday.', 'I\u2019d hunt you myself, but you\u2019re tied to a chair.'], bye: 'Do wriggle. He likes that.', back: 'I\u2019d already cleared a space on the wall.', beat: 2.3, rush: 0.6, reach: [9, 1], land: 0.36 },
  overtime: { what: 'giant pendulum', says: ['It comes down a bit with every swing.', 'You\u2019ve got a minute. No. Less.'], bye: 'Can\u2019t stop. I\u2019m late as it is.', back: 'You were meant to be late by now.', beat: 1.25, rush: 1, reach: [0.6, 0.6], land: 0 },
  switch: { what: 'falling piano', says: ['That\u2019s a grand piano. That\u2019s the rope.', 'I could only find the one rope.'], bye: 'Mind your head.', back: 'That was a good piano.', beat: 1.9, rush: 0.4, reach: [1.05, 1.05], land: 0.16 },
  everyman: { what: 'exploding briefcase', says: ['I\u2019m afraid we\u2019re letting you go.', 'There\u2019s a package. It\u2019s in the briefcase.'], bye: 'Kind regards.', back: 'I thought we\u2019d let you go.', beat: 1, rush: 0.25, reach: [2.6, 2.6], land: 0 },
  hush: { what: 'sand', says: ['', ''], bye: '', back: '', beat: 0.7, rush: 1, reach: [1.1, 1.1], land: 0.3 },
  clown: { what: 'cannon', says: ['What goes fizz, fizz, bang?', 'Clue. It\u2019s behind you.'], bye: 'I hate to miss the punchline.', back: 'You spoiled the punchline.', beat: 0.45, rush: 0.7, reach: [9, 1.2], land: 0.12 },
  whaler: { what: 'shark', says: ['Tide\u2019s coming in.', 'She comes in with it.'], bye: 'I\u2019d say hold your breath. It won\u2019t help.', back: 'You\u2019re the one that got away.', beat: 0.9, rush: 0.8, reach: [9, 99], land: 0.2 },
  inspector: { what: 'express train', says: ['You\u2019re sitting on the line.', 'The 9.14 doesn\u2019t stop here.'], bye: 'It\u2019s running late. Count yourself lucky.', back: 'The 9.14 was meant to deal with you.', beat: 0.8, rush: 0.35, reach: [9, 0.9], land: 0.16 },
  foreman: { what: 'pile driver', says: ['That\u2019s a pile driver. You\u2019re the pile.', 'It comes down a foot a go.'], bye: 'You\u2019d have held up a lovely car park.', back: 'You\u2019re meant to be under a car park.', beat: 1.7, rush: 1, reach: [0.7, 0.7], land: 0.08 },
};
export const FOE_NO = Object.keys(TRAPS) as FoeId[];
/** How long a line stays up. */
export const reads = (s: string) => (s ? 1.15 + s.length * 0.043 : 1.7);
/** Not anybody in the building: he's here to talk, and he can't be got at. The other one's his brother. */
export const HIM = -60, TOO = -61;
/** Him, saying his piece, going to the lift, and gone; then the thing itself; and, if you go back for him, whether he's said anything about it. */
export interface TrapS { by: FoeId; st: 'talk' | 'on' | 'done' | 'back' | 'told'; /** How far through the talking, and for how long. */ step: number; t: number; /** Where he is, and which way he's looking. */ x: number; px: number; f: number; /** How far open the lift is. */ lift: number; /** Seconds since it was started, and how far it's got: 1 is you. */ run: number; k: number; /** Till the next noise. */ next: number; /** How many so far. */ n: number; /** It got you. */ got: boolean; /** Somebody's opened the door, so the water's gone. */ dry: boolean }
/** What he does, in order. */
export const STEP = { look: 0, one: 1, two: 2, start: 3, walk: 4, turn: 5, shut: 6 } as const;
/** How far it's got by the time he's gone, and how long he takes going. */
export const HEAD = 0.2; const GOING = 6;
export const trap0 = (l: Level): TrapS | null => { const q = (st: TrapS['st'], by: FoeId, x: number): TrapS => ({ by, st, step: 0, t: 0, x, px: x, f: -1, lift: 0, run: 0, k: 0, next: 0.2, n: 0, got: false, dry: false }); return l.trap ? q('talk', l.trap.by, l.trap.x + 1.95) : l.sore ? q('back', l.sore, 0) : null; };
/** Half of them have the door on the left. Everything here's worked out as if it were on the right, and turned round: `turned` goes both ways. */
export interface Set1 { x: number; y: number; x0: number; x1: number; lift: number }
export const turned = (l: Level, x: number) => (l.trap!.f > 0 ? x : 2 * l.trap!.x - x);
export const setting = (l: Level): Set1 => { const q = l.trap!, a = turned(l, q.x0), b = turned(l, q.x1); return { x: q.x, y: q.y, x0: Math.min(a, b), x1: Math.max(a, b), lift: turned(l, q.lift) }; };
/** He's still talking, so you can't do anything but listen. */
export const lecture = (w: World) => w.trap?.st === 'talk';
const speak = (w: World, text: string, id = HIM) => { if (text) w.ev.push({ k: 'say', g: id, text }); };
/** He does his bit. Tap and he gets on with it. */
export function monologue(w: World, c: Cmd): Cmd {
  const q = w.trap!, P = TRAPS[q.by], L = setting(w.lv), who = FOE_NO.indexOf(q.by), idle: Cmd = { mx: 0, my: 0 };
  const on = (n: number) => {
    q.step = n; q.t = 0; if (n === STEP.one) speak(w, P.says[0]); if (n === STEP.two) speak(w, P.says[1], q.by === 'twins' ? TOO : HIM); if (n === STEP.start) fx(w, 'trapon', L.x, L.y - 1, who);
    if (n === STEP.walk) { q.f = 1; fx(w, 'liftopen', turned(w.lv, L.lift), L.y - 1); } if (n === STEP.turn) { q.f = -1; speak(w, P.bye); } if (n === STEP.shut) fx(w, 'liftshut', turned(w.lv, L.lift), L.y - 1);
  };
  const hurry = !!c.hit && q.t > 0.25; q.t += DT; q.px = q.x; if (q.step >= STEP.start) { q.run += DT; q.k = Math.min(HEAD, (HEAD * q.run) / GOING); beat(w, q); if (hurry) { q.x = q.px = L.lift; q.lift = 0; yours(w, q); return idle; } }
  if (q.step === STEP.look) { if (hurry || q.t > 1.3) on(STEP.one); } else if (q.step === STEP.one) { if (hurry || q.t > reads(P.says[0]) + 0.25) on(STEP.two); } else if (q.step === STEP.two) { if (hurry || q.t > reads(P.says[1]) + 0.15) on(STEP.start); } else if (q.step === STEP.start) { if (q.t > 1.25) on(STEP.walk); }
  else if (q.step === STEP.walk) { q.lift = Math.min(1, q.lift + DT / 0.6); q.x += clamp(L.lift - q.x, -1.7 * DT, 1.7 * DT); if (Math.abs(q.x - L.lift) < 0.02 && q.lift >= 1) on(STEP.turn); } else if (q.step === STEP.turn) { if (q.t > reads(P.bye) + 0.1) on(STEP.shut); } else if ((q.lift = Math.max(0, q.lift - DT / 0.6)) <= 0 && q.t > 0.9) yours(w, q);
  return idle;
}
/** And you're on your own. */
function yours(w: World, q: TrapS) { q.st = 'on'; q.t = 0; q.k = HEAD; fx(w, 'yours', w.hero.x, w.hero.y - 1); }
/** Where the wall is, or the laser: it goes a bit at a time from one side to you, and then through you. */
export const wallAt = (q: TrapS, L: Set1) => { const a = L.x0 + (q.by === 'lord' ? 0.5 : 0.7), b = L.x - (q.by === 'lord' ? 0.36 : 0); return q.st === 'done' ? b + (q.by === 'lord' ? 0.8 * Math.min(1, q.t / 0.2) : 0) : a + (b - a) * q.k; };
/** You can't walk through a wall, or the bars of a cage, and you don't want to walk into a laser. */
function sides(w: World, q: TrapS) {
  const L = setting(w.lv), x = q.by === 'major' ? (q.st === 'done' ? -99 : L.x0 + 2.05) : q.by === 'lord' || (q.by === 'surgeon' && q.st === 'on') ? wallAt(q, L) : -99; if (x < L.x0) return;
  const f = w.lv.trap!.f, h = w.hero; for (const o of [h, ...w.guards, ...team(w)]) { const X = turned(w.lv, o.x); if (o.y < L.y - 3 || o.y > L.y + 0.3 || X >= x + 0.27 || X < L.x0 - 0.5 || (o === h && (h.st === 'bound' || h.st === 'dead' || h.phase > 0))) continue;
    if (q.by !== 'surgeon') { o.x = turned(w.lv, x + 0.27); if ('vx' in o && o.vx * f < 0) o.vx = 0; } else if (o === h && X > x - 0.3 && h.inv <= 0) { hurt(w, f); o.x = turned(w.lv, x + 0.4); if (w.over === 1) q.got = true; } }
}
/** The noise it makes, closer together all the time. */
function beat(w: World, q: TrapS): boolean { const P = TRAPS[q.by]; if ((q.next -= DT) > 0) return false; q.next += P.beat * (1 + (P.rush - 1) * q.k); q.n++; fx(w, 'trapgo', w.lv.trap!.x, w.lv.trap!.y - 1, FOE_NO.indexOf(q.by)); return true; }
/** Closer. */
export function stepTrap(w: World) {
  const q = w.trap, h = w.hero; if (!q || q.st === 'talk' || q.st === 'told') return;
  if (q.st === 'back') { const g = w.guards.find((o) => o.boss && !o.fake && o.st === 'fight' && o.seen); if (g && !w.over && h.st !== 'dead') { q.st = 'told'; if (TRAPS[q.by].back) say(w, g, TRAPS[q.by].back); } return; }
  const L = setting(w.lv); q.t += DT; q.run += DT; sides(w, q); const P = TRAPS[q.by]; if (q.st === 'done') { if (!q.dry && q.t >= P.land - 1e-6 && q.t - DT < P.land - 1e-6) strike(w, q, L); return; } const sea = q.by === 'whaler';
  if (sea && w.lv.doors.some((d, i) => w.doors[i].open && Math.abs(d.y - L.y) < 0.2 && Math.abs(turned(w.lv, d.x) - L.x1) < 0.5)) { q.dry = true; q.st = 'done'; q.t = 0; fx(w, 'drained', turned(w.lv, L.x1), L.y - 0.5); return; }
  const tick = beat(w, q); q.k = Math.min(1, q.k + ((1 - HEAD) * DT) / (T.trap * tempo(w).clock)); if (q.k < 1 || (q.by === 'overtime' && !tick)) return; /* a pendulum's only over you at the bottom of its swing */
  q.st = 'done'; q.t = 0; fx(w, 'trapend', L.x, L.y - 0.8, FOE_NO.indexOf(q.by)); if (!P.land) strike(w, q, L);
}
/** And there it is. */
function strike(w: World, q: TrapS, L: Set1) {
  const h = w.hero, P = TRAPS[q.by], a = Math.max(L.x0, L.x - P.reach[0]), b = Math.min(L.x1, L.x + P.reach[1]), under = (o: { x: number; y: number }) => { const X = turned(w.lv, o.x); return o.y > L.y - 1.4 && o.y < L.y + 0.3 && X > a && X < b; };
  for (const g of w.guards) if (g.st !== 'dead' && g.st !== 'away' && !g.gone && under(g)) kill(w, g, 'crush', false); for (const p of team(w)) if (p.st === 'up' && under(p)) hitPal(w, p, 1, 9);
  if (q.by === 'everyman') fx(w, 'boom', turned(w.lv, L.x - 0.8), L.y - 0.4, 3);
  if (h.st !== 'dead' && !w.over && h.phase <= 0 && h.field <= 0 && under(h)) { q.got = true; const bang = q.by === 'everyman' || q.by === 'clown' || q.by === 'inspector'; h.soul = null; h.st = 'dead'; h.t = 0; h.vx = bang ? 7 * w.lv.trap!.f : 0; h.vy = bang ? -5 : 0; h.h = 0.6; w.over = 1; fx(w, 'death', h.x, h.y, w.lv.trap!.f); }
}
