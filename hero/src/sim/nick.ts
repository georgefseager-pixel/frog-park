import { H, type Crime, type Gate, type Level, type Solid, type Spot } from './level';
import { clamp, segBox, toward } from './geom';
import { panic } from './feats';
import { powerless } from './place';
import { brawls } from './police';
import { team } from './pal';
import { clear, down, DT, fair, free, fx, gripped, goTo, HW, hurt, kill, knockOut, noise, recruit, route, say, spanOf, spot, stun, toAir, under, upright, type Guard, type Target, type TargetKind, type World } from './sim';

/** A prison with the gang loose in it. Gates that come down when somebody sounds the alarm; people in the cells you can let out, whether or not you ought to; nets; a searchlight; and two ways of getting about that aren't the stairs. */
export interface Lag {
  id: number; /** Which cell's his. */ cell: number; crime: Crime; /** `under`: down the tunnel. */ st: 'in' | 'out' | 'under' | 'gone'; t: number;
  /** His arm's back; how long before he does it again; who he's after, and when he last made his mind up. */ wind: number; cd: number; on: number; at: number;
  hp: number; done: number; /** You've been past his door; he's had a word with you since. */ met: boolean; chat: boolean; /** Out, and he isn't stopping. */ off: boolean;
}
export interface NickS {
  /** The gates: 0 up, 1 about to come down, 2 coming down, 3 down, 4 on their way up. How long it's been that; how long before anybody can do it again; who did it: -1 is you. */ st: 0 | 1 | 2 | 3 | 4; t: number; cd: number; by: number; down: number; bent: boolean[];
  /** Somebody's on his way to a handle, and which. */ keen: number; to: number;
  /** Nets you've had down. */ cut: boolean[]; lags: Lag[]; /** The searchlight: which side, which way it's pointing and going, going round, and how long it's had you. */ on: boolean; side: number; a: number; dir: number; dark: number; got: number;
  /** Somebody's being sold something; who has been; who hasn't noticed yet. */ con: { lag: number; man: number; t: number } | null; had: number[]; late: { id: number; t: number }[];
  /** Who's seen the man from the end cell, lately; and when one of them last said so. */ seen: Record<number, number>; cry: number;
  /** In the tunnel, or down the chute: how far along it, and which way. */ trip: { way: Spot[]; d: number; v: number; wash: boolean } | null; /** Who's in the washing. */ wash: number[]; said: number; /** How many got clean away, and whether it was the whole lot at once. */ free: number; riot: boolean; /** How many of them have been stood under one of the gates. */ flat: number;
}
export const WARN = 1.4, FALL = 0.25, SHUT = 14, LIFT = 1.1, AGAIN = 10, BEAM = 0.13, TURN = 0.6, REACH = 24, CRAWL = 6.5, GAP = 0.36;
const SWEEP = 0.38, HAD = 0.5, NET = 0.14;

export const nick0 = (lv: Level): NickS | null => { const q = lv.nick; return !q ? null : { st: 0, t: 0, cd: 0, by: -1, down: 0, bent: q.gates.map(() => false), keen: -1, to: 0, cut: q.nets.map(() => false), lags: [], on: true, side: lv.start.x < (q.lamp?.x ?? 0) ? 1 : -1, a: q.lamp?.lo ?? 0, dir: 1, dark: 0, got: 0, con: null, had: [], late: [], seen: {}, flat: 0, cry: -999, trip: null, wash: [], said: -999, free: 0, riot: false }; };
export const nick1 = (n: NickS | null): NickS | null => n && { ...n, lags: n.lags.map((q) => ({ ...q })), con: n.con && { ...n.con }, late: n.late.map((q) => ({ ...q })), seen: { ...n.seen }, trip: n.trip && { ...n.trip } };
const HP: Record<Crime, number> = { assault: 3, fraud: 1, escape: 2, informing: 1, stay: 1, quiet: 1 };
/** Everybody who's still locked up. Until he's let out he isn't anywhere. */
export function intake(w: World) {
  const n = w.nick, q = w.lv.nick; if (!n || !q) return; q.cells.forEach((c, i) => { if (!c.who) return; const id = w.guards.length; w.guards.push({ ...recruit(w.lv, [], { kind: 'thug', x: c.x, y: 900, f: 1, a: c.x, b: c.x, wait: 99 }, id), st: 'away', helm: false, boss: false, bare: true, hp: 1, tail: true }); n.lags.push({ id, cell: i, crime: c.who, st: 'in', t: 0, wind: 0, cd: 0, on: -1, at: 0, hp: HP[c.who], done: 0, met: false, chat: false, off: false }); });
}
/** Bars that are down, and nets that are up. */
export const bars = (lv: Level, n: NickS | null): Solid[] => { const q = lv.nick; return !q || !n ? [] : [...q.nets.flatMap((o, i) => (n.cut[i] ? [] : [{ k: 'net' as const, x0: o.x0, x1: o.x1, y0: o.y, y1: o.y + NET, n: i }])), ...(n.down > 0 ? q.gates.flatMap((g, i) => (n.bent[i] ? [] : [{ k: 'gate' as const, x0: g.x - 0.05, x1: g.x + 0.05, y0: g.y - g.h, y1: g.y - g.h * (1 - n.down), n: i }])) : [])]; };
export const strung = (w: World, x: number, y: number) => w.cars.some((q) => q.k === 'net' && x > q.x0 - HW && x < q.x1 + HW && Math.abs(y - q.y0) < 0.08);
export const lagOf = (w: World, g: Guard): Lag | undefined => w.nick?.lags.find((q) => q.id === g.id);

// ---------------------------------------------------------------- the gates

/** Nobody's walking through that. */
function part(w: World) { const n = w.nick!; w.lv = { ...w.lv, spans: w.lv.nick!.gates.reduce((S, g, i) => (n.bent[i] ? S : S.flatMap((o) => (Math.abs(o.y - g.y) > 0.1 || g.x <= o.x0 || g.x >= o.x1 ? [o] : [{ ...o, x1: g.x - GAP }, { ...o, x0: g.x + GAP }]))), w.lv.spans) }; }
/** And now they can. */
function rejoin(w: World, l: Gate[]) {
  let S = w.lv.spans; for (const g of l) { const a = S.find((o) => Math.abs(o.y - g.y) < 0.1 && Math.abs(o.x1 - g.x + GAP) < 0.02), b = S.find((o) => Math.abs(o.y - g.y) < 0.1 && Math.abs(o.x0 - g.x - GAP) < 0.02); if (a && b) S = S.flatMap((o) => (o === a ? [{ ...a, x1: b.x1 }] : o === b ? [] : [o])); } if (S !== w.lv.spans) w.lv = { ...w.lv, spans: S };
}
/** Somebody's pulled one of the handles. */
export function lock(w: World, by: number, x: number, y: number): boolean {
  const n = w.nick; if (!n || n.st || n.cd > 0 || powerless(w)) return false; Object.assign(n, { st: 1, t: 0, by, keen: -1 }); fx(w, 'klaxon', x, y - 1.4, 0, by < 0 ? undefined : by); noise(w, x, y - 1, 24, 'klaxon', by); return true;
}
/** A gate's no good if you've bent it. */
export function bend(w: World, s: Solid): boolean {
  const n = w.nick, i = s.n ?? -1; if (!n || s.k !== 'gate' || n.bent[i]) return false; const g = w.lv.nick!.gates[i]; n.bent = n.bent.map((b, k) => b || k === i); if (n.st === 3) rejoin(w, [g]); w.cars = bars(w.lv, n); fx(w, 'bent', g.x, w.hero.y - 1, Math.sign(w.hero.vx) || w.hero.f, i); noise(w, g.x, g.y - 1, 13, 'smash'); return true;
}
/** Anyone standing where it comes down gets it on the head, and then he's on one side of it or the other. */
function clonk(w: World, i: number) {
  const g = w.lv.nick!.gates[i], h = w.hero, low = g.y - g.h * (1 - w.nick!.down), at = (b: Spot, tall: number) => Math.abs(b.x - g.x) < HW + 0.06 && b.y < g.y + 0.3 && b.y > g.y - g.h && b.y - tall < low;
  const shift = (b: { x: number; y: number; px?: number }) => { const f = Math.sign(b.x - g.x) || 1, x = [f, -f].map((d) => g.x + d * (HW + 0.07)).find((X) => !w.lv.solids.some((s) => s.k === 'wall' && X > s.x0 - HW && X < s.x1 + HW && b.y > s.y0 && b.y - 1 < s.y1)) ?? g.x + f * (HW + 0.07); b.x = x; };
  for (const o of w.guards) if (o.st !== 'away' && o.stair < 0 && at(o, upright(o) ? 1.7 : 0.4)) { const hit = upright(o) && !o.risen; shift(o); if (!hit) continue; fx(w, 'clonk', o.x, o.y - 1.7, 0, o.id); if (o.cop) { stun(o, 2); continue; } if (!o.tail) w.nick!.flat++; knockOut(w, o, false, w.nick!.by < 0); }
  for (const o of w.hostages) if (o.stair < 0 && at(o, 1)) shift(o); for (const o of team(w)) if (at(o, 1)) shift(o);
  if (h.st !== 'dead' && h.st !== 'stairs' && h.st !== 'zip' && h.phase <= 0 && h.tiny <= 0 && at(h, h.h)) { const f = Math.sign(h.x - g.x) || 1; shift(h); if (h.st !== 'pin' && h.st !== 'choke') h.vx = f * 2; hurt(w, f); }
}
function stepGates(w: World, dt: number) {
  const n = w.nick!, L = w.lv.nick!; if (!n.st) { if (n.cd > 0) n.cd -= dt; return; } n.t += dt; const to = (st: NickS['st']) => { n.st = st; n.t = 0; };
  if (powerless(w) && n.st < 4) { if (n.st === 1) { to(0); return; } if (n.st === 3) to(4); else n.t = 0; }
  if (n.st === 1) { if (n.t < WARN) return; to(2); fx(w, 'gates', 0, 0); }
  if (n.st === 2) {
    n.down = Math.min(1, n.t / FALL); L.gates.forEach((_, i) => { if (!n.bent[i]) clonk(w, i); }); w.cars = bars(w.lv, n); if (n.down < 1) return; to(3); part(w); L.gates.forEach((g, i) => { if (!n.bent[i]) fx(w, 'gatedown', g.x, g.y, i); });
    const g = w.guards.find((o) => fair(w, o) && !o.tail && !o.cop && o.st !== 'fight' && o.st !== 'yield' && o.st !== 'stun' && L.gates.some((q) => Math.abs(q.y - o.y) < 0.3 && Math.abs(q.x - o.x) < 4)); if (g) say(w, g, ['Oi! Let us out!', 'We broke INTO this place.', 'I hate prison.'][(g.id + w.tick) % 3]);
  } else if (n.st === 3) { if (n.t >= SHUT) { to(4); fx(w, 'gatesup', 0, 0); } }
  else if (n.st === 4) { n.down = Math.max(0, 1 - n.t / LIFT); if (n.down <= 0) { rejoin(w, L.gates.filter((_, i) => !n.bent[i])); to(0); n.cd = AGAIN; } w.cars = bars(w.lv, n); }
}
/** He's seen you, there's a handle on the wall, and you're not between him and it. True if that's where he's going. */
export function raises(w: World, g: Guard, look: number): boolean {
  const n = w.nick!, h = w.hero, far = Math.hypot(h.x - g.x, h.y - g.y), can = !n.st && n.cd <= 0 && !powerless(w) && g.st === 'fight' && h.st !== 'dead' && h.st !== 'zip';
  if (n.keen !== g.id) {
    if (n.keen >= 0 || !can || far < 4 || look < 2 || g.stair >= 0 || g.boss || g.fake || g.mind > 0 || !['gun', 'thug', 'shot'].includes(g.kind) || !w.lv.nick!.gates.length) return false;
    const at = spanOf(w, g.x, g.y), i = w.lv.nick!.alarms.findIndex((q) => Math.abs(q.y - g.y) < 0.4 && Math.abs(q.x - g.x) < 9 && spanOf(w, q.x, q.y) === at && !((q.x - g.x) * (h.x - g.x) > 0 && Math.abs(h.x - g.x) < Math.abs(q.x - g.x) + 2 && Math.abs(h.y - g.y) < 2.5)); if (i < 0) return false;
    n.keen = g.id; n.to = i; say(w, g, ['Lock it down!', 'I\u2019m shutting the gates!', 'Get the gates!'][(g.id + w.tick) % 3]); fx(w, 'keen', g.x, g.y - 1.9, i, g.id);
  }
  if (!can || far < 2.2) { n.keen = -1; return false; } const q = w.lv.nick!.alarms[n.to]; if (look) { g.lx = h.x; g.ly = h.y; } g.t = 0; g.aimT = 0;
  if (goTo(w, g, q.x, q.y, 4.2, 0.35)) { n.keen = -1; if (Math.abs(q.x - g.x) > 0.6) return false; g.f = Math.sign(h.x - g.x) || g.f; g.cd = 0.7; lock(w, g.id, q.x, q.y); } return true;
}

// ---------------------------------------------------------------- the searchlight

/** Where the lamp is just now. */
export const lampAt = (w: World) => { const q = w.lv.nick!.lamp!; return { x: q.x + w.nick!.side * q.w, y: q.y }; };
export const shining = (w: World) => !!w.nick?.on && !!w.lv.nick?.lamp && w.nick.dark <= 0 && !powerless(w);
/** In the beam. */
export function beamed(w: World, x: number, y: number): boolean {
  if (!shining(w)) return false; const n = w.nick!, a = lampAt(w), dx = (x - a.x) * n.side, dy = y - a.y, d = Math.hypot(dx, dy); return d < REACH && d > 0.2 && Math.abs(Math.atan2(dx, dy) - n.a) < BEAM && clear(w, a.x, a.y, x, y);
}
function stepLamp(w: World, dt: number) {
  const n = w.nick!, q = w.lv.nick!.lamp, h = w.hero; if (!q || !n.on || powerless(w)) return; const g = w.guards[q.man], up = upright(g) && g.st !== 'stun' && g.st !== 'yield' && !gripped(g) && g.mind <= 0 && Math.abs(g.x - q.at.x) < 5 && Math.abs(g.y - q.at.y) < 1;
  if (n.dark > 0) { if (up && (n.dark -= dt) <= 0) { n.dark = 0; n.side = -n.side; n.a = q.lo; n.dir = 1; fx(w, 'lampon', q.x + n.side * q.w, q.y); } return; } if (!up) { n.got = 0; return; }
  const me = h.st !== 'dead' && h.st !== 'zip' && h.hid <= 0 && !h.box && h.nook < 0 && h.sham <= 0 && beamed(w, h.x, h.y - h.h * 0.6), a = lampAt(w);
  if ((g.st === 'fight' || g.st === 'search') && h.st !== 'dead') { // on you if he's got you; about where you were if he hasn't
    const sure = g.seen || me, X = sure ? h.x : g.lx, Y = sure ? h.y - h.h * 0.5 : g.ly - 0.9, side = Math.sign(X - q.x) || n.side; if (side !== n.side && Math.abs(X - q.x) > q.w) { n.dark = TURN; return; } n.a = toward(n.a, clamp(Math.atan2((X - a.x) * n.side, Y - a.y) + (sure ? 0 : Math.sin(w.tick / 50) * 0.3), 0.05, q.hi + 0.3), (sure ? 1.3 : 0.7) * dt);
  }
  else { n.a += n.dir * SWEEP * dt; if (n.a >= q.hi) n.dir = -1; else if (n.a <= q.lo && n.dir < 0) { n.dark = TURN; return; } }
  if (!me) { n.got = Math.max(0, n.got - dt); return; } if ((n.got += dt) < HAD) return; n.got = 0; if (g.st !== 'fight') { spot(w, g); if ((g.st as string) === 'fight') { say(w, g, 'There! By the wall!'); lock(w, g.id, q.at.x, q.at.y); } }
}

// ---------------------------------------------------------------- the prisoners

/** What he says when you go past his door. */
const HELLO: Record<Crime, string> = { assault: 'Let me out. I just want a word with them.', fraud: 'Do you own a timeshare?', escape: 'Psst. Got a spoon?', informing: 'I\u2019d never tell anyone you were here.', stay: 'Is it Tuesday?', quiet: 'Good evening.' };
const OUT: Record<Crime, string> = { assault: 'Right.', fraud: 'You won\u2019t regret this.', escape: 'Been lovely.', informing: 'Won\u2019t be a minute.', stay: 'Shut that. There\u2019s a draught.', quiet: 'Thank you.' };
/** His door's open. */
export function letOut(w: World, q: Lag, loud = false) {
  const c = w.lv.nick!.cells[q.cell], g = w.guards[q.id], n = w.nick!; if (q.st !== 'in' || q.done) return; q.met = true; fx(w, 'cellopen', c.x, c.y - 1, q.cell); if (!loud) noise(w, c.x, c.y - 1, 4, 'creak');
  if (q.crime === 'stay') { q.done = 1; say(w, g, OUT.stay); return; } Object.assign(g, { st: 'calm', x: c.x, y: c.y, px: c.x, py: c.y, top: c.y, vx: 0, vy: 0, stair: -1, f: Math.sign(w.hero.x - c.x) || 1, t: 0 }); q.st = 'out'; q.t = 0; q.cd = loud ? 0.5 + (q.cell % 5) * 0.2 : 0.8; if (!loud || w.tick - n.said > 60) { n.said = w.tick; say(w, g, OUT[q.crime]); }
}
const gangs = (g: Guard) => !g.tail && !g.cop && !g.fake, foeOf = (w: World, g: Guard) => gangs(g) && fair(w, g) && g.mind <= 0;
const joined = (w: World, g: Spot, x: number, y: number) => { const a = spanOf(w, g.x, g.y), b = spanOf(w, x, y); return a === b || !!route(w, a, b); };
/** The nearest of them he can get at. */
function nearest(w: World, g: Guard, ok: (o: Guard) => boolean): Guard | null { const far = (o: Guard) => Math.abs(o.x - g.x) + Math.abs(o.y - g.y) * 2.2; return w.guards.filter((o) => foeOf(w, o) && o.stair < 0 && ok(o)).sort((a, b) => far(a) - far(b)).slice(0, 6).find((o) => joined(w, g, o.x, o.y)) ?? null; }
/** The way out he'd take: his own, if he's got one. */
function exit(w: World, g: Guard): Spot & { dig?: boolean } { const s = w.lv.safe, d = w.lv.nick!.dig, far = (q: Spot) => Math.abs(q.x - g.x) + Math.abs(q.y - g.y) * 2.5; return d && lagOf(w, g)!.crime === 'escape' && joined(w, g, d[0].x, d[0].y) && (far(d[0]) < far(s) || !joined(w, g, s.x, s.y)) ? { ...d[0], dig: true } : s; }
function leave(w: World, g: Guard, q: Lag, speed: number): void {
  const n = w.nick!, to = q.off ? { x: q.on, y: 0, dig: false } : exit(w, g); if (!goTo(w, g, to.x, to.y, speed, 0.4) || Math.abs(to.x - g.x) > 0.7 || Math.abs(to.y - g.y) > 0.6) { if (Math.abs(g.vx) < 0.01 && n.st === 3 && !q.chat && w.tick - n.said > 200) { q.chat = true; n.said = w.tick; say(w, g, q.crime === 'quiet' ? 'Would you mind?' : 'Typical.'); } return; }
  if (to.dig) { const d = w.lv.nick!.dig!; q.st = 'under'; q.t = d.reduce((s, p, i) => (i ? s + Math.hypot(p.x - d[i - 1].x, p.y - d[i - 1].y) : 0), 0) / CRAWL + 0.6; fx(w, 'burrow', g.x, g.y - 0.4, 0, g.id); Object.assign(g, { st: 'away', x: -900, px: -900, y: 900, py: 900 }); return; }
  q.st = 'gone'; q.t = 0; n.free++; fx(w, 'escaped', g.x, g.y - 1, n.free, g.id);
}
/** Somebody you've let out, and no reason to hit him: he isn't telling on you, or coming for you. */
export const pals = (w: World, g: Guard): boolean => { const q = g.tail ? lagOf(w, g) : undefined; return !!q && q.crime !== 'informing' && !(q.crime === 'assault' && q.chat && !q.off); };
/** Only one of them at a time: there's enough going on. */
const pipe = (w: World, g: Guard, l: string) => { const n = w.nick!; if (w.tick - n.said > 100 || w.tick < n.said) { n.said = w.tick; say(w, g, l); } };
/** He's hit somebody, or somebody's hit him. */
const swings = (q: Lag, d: number) => { if (q.wind > 0) return (q.wind -= DT) <= 0 ? 2 : 1; if (d < 1 && q.cd <= 0) { q.wind = 0.35; return 1; } return 0; };
/** True if that was the end of it: it was one of the prisoners, and he's been seen to. */
export function struck(w: World, g: Guard, dir: number, shot: boolean): boolean {
  const q = lagOf(w, g); if (!q || q.st !== 'out') return false; q.hp--; g.vx = dir * 1.5; fx(w, shot ? 'blood' : 'punch', g.x, g.y - 1.1, dir, g.id); if (q.hp > 0) return true; if (shot) kill(w, g, 'shotdead', false); else knockOut(w, g, false, false); return true;
}
/** Whichever of them it is, now he's out. */
export function stepLag(w: World, g: Guard): void {
  const q = lagOf(w, g), n = w.nick!, h = w.hero; g.seen = g.knows = g.was.onto = false; g.aware = g.wary = 0; g.job = 'none'; g.vx = 0; if (!q || w.ghost || g.st === 'yield') return; if (g.st !== 'calm') { g.st = 'calm'; g.t = 0; q.wind = 0; q.cd = Math.max(q.cd, 1); q.on = q.off ? q.on : -1; }
  if (q.st === 'gone') { q.t += DT; g.vx = g.f * 1.6; if (q.t > 0.7) Object.assign(g, { st: 'away', x: -900, px: -900, y: 900, py: 900, vx: 0 }); return; }
  q.t += DT; if (q.cd > 0) q.cd -= DT; if (q.t < 0.5) return; // finding his feet
  if (q.crime !== 'quiet') { const c = w.guards.find((o) => o.cop && upright(o) && o.st !== 'stun' && Math.hypot(o.x - g.x, o.y - g.y) < 5.5 && clear(w, o.x, o.y - 1.4, g.x, g.y - 1)); if (c) { g.st = 'yield'; g.f = Math.sign(c.x - g.x) || g.f; say(w, g, ['It was open.', 'I was just stretching my legs.', 'I\u2019m the plumber.'][(g.id + w.tick) % 3]); return; } }
  const wake = w.tick % 24 === g.id % 24;
  if (q.crime === 'assault') {
    if (q.off) return leave(w, g, q, 3); if (wake || q.at === 0) { q.at = 1; if (q.wind <= 0) q.on = nearest(w, g, (o) => o.st !== 'yield')?.id ?? -1; } const o = w.guards[q.on];
    if (o && fair(w, o)) {
      const d = Math.hypot(o.x - g.x, o.y - g.y), s = swings(q, d); if (s) { g.f = Math.sign(o.x - g.x) || g.f; if (s < 2) return; q.cd = 1.1; q.on = -1; q.at = 0; fx(w, 'gswing', g.x, g.y - 1.2, 0, g.id); if (d > 1.4) return; fx(w, 'punch', o.x, o.y - 1.4, 1, o.id); noise(w, o.x, o.y, 5, 'scuffle', g.id); o.vx = g.f * 3; knockOut(w, o, false, false); if (!q.done++) pipe(w, g, 'Next.'); return; }
      goTo(w, g, o.x, o.y, 4.1, 0.75); return;
    }
    const d = Math.hypot(h.x - g.x, h.y - g.y); if (q.done > 90 || h.st === 'dead' || h.hid > 0 || h.box || h.st === 'zip' || !joined(w, g, h.x, h.y) || Math.abs(h.y - g.y) > 8 || d > 26) { q.wind = 0; return leave(w, g, q, 3); } // nobody else to hit
    if (!q.chat && d < 8 && Math.abs(h.y - g.y) < 1) { q.chat = true; say(w, g, 'You put me in here.'); } const s = Math.abs(h.y - g.y) < 0.8 ? swings(q, d) : 0; if (s) { g.f = Math.sign(h.x - g.x) || g.f; if (s < 2) return; q.cd = 1.2; fx(w, 'gswing', g.x, g.y - 1.2, 0, g.id); if (d < 1.35) { fx(w, 'punch', h.x, h.y - 1.2, 1); hurt(w, g.f); q.done = 99; if ((h.st as string) !== 'dead') say(w, g, 'We\u2019re even.'); } return; } goTo(w, g, h.x, h.y, 3.6, 0.7); return;
  }
  if (q.crime === 'fraud') {
    const c = n.con; if (c?.lag === g.id) {
      const o = w.guards[c.man], ok = o && fair(w, o) && ['calm', 'curious'].includes(o.st) && Math.abs(o.x - g.x) < 2.2 && Math.abs(o.y - g.y) < 0.6 && !gripped(o); if (!ok) { n.con = null; q.cd = 1.5; if (o && upright(o)) say(w, g, 'I\u2019ll leave you my card.'); return; }
      const was = c.t; c.t += DT; g.f = Math.sign(o.x - g.x) || g.f; const at = (s: number) => was < s && c.t >= s, k = q.done % 3; if (at(0.05)) say(w, g, ['Can I interest you in a timeshare?', 'Have you thought about your pension?', 'I\u2019m a prince, actually.'][k]); if (at(2)) say(w, o, ['Go on.', 'Not really.', 'You never.'][k]); if (at(3.8)) say(w, g, ['Hold this. I\u2019ll hold that.', 'I\u2019ll need some security.', 'I only need it till Friday.'][k]);
      if (c.t < 5.6) return; n.con = null; n.had = [...n.had, o.id]; q.done++; q.cd = 1; q.on = -1; const had = o.kind !== 'thug'; if (had) { o.kind = 'thug'; o.bare = true; o.aimT = 0; } n.late.push({ id: o.id, t: 2.6 }); fx(w, 'conned', o.x, o.y - 1.2, had ? 1 : 0, o.id); return;
    }
    if (wake || q.at === 0) { q.at = 1; q.on = q.done >= 3 ? -1 : (nearest(w, g, (o) => ['calm', 'curious'].includes(o.st) && !n.had.includes(o.id) && !o.boss && o.id !== w.lv.parcel?.id && !gripped(o))?.id ?? -1); } const o = w.guards[q.on];
    if (!o || !fair(w, o)) { if (!q.chat && q.done) { q.chat = true; say(w, g, 'Pleasure doing business.'); } return leave(w, g, q, 2.2); } if (Math.abs(o.y - g.y) < 0.5 && Math.abs(o.x - g.x) < 1.5 && q.cd <= 0 && o.stair < 0) { if (['calm', 'curious'].includes(o.st)) n.con = { lag: g.id, man: o.id, t: 0 }; return; } goTo(w, g, o.x, o.y, 2.6, 1.1); return;
  }
  if (q.crime === 'informing') {
    if (q.done) { const c = w.lv.nick!.cells[q.cell]; if (goTo(w, g, c.x, c.y, 2.4, 0.2) && Math.abs(c.y - g.y) < 0.3) { q.st = 'in'; q.done = 1; fx(w, 'cellshut', c.x, c.y - 1, q.cell); Object.assign(g, { st: 'away', x: -900, px: -900, y: 900, py: 900 }); } return; } // was never here
    if (wake || q.at === 0) { q.at = 1; q.on = nearest(w, g, (o) => ['calm', 'curious', 'search'].includes(o.st))?.id ?? -1; } const o = w.guards[q.on]; if (!o || !fair(w, o)) { q.done = 1; return; } if (Math.abs(o.y - g.y) > 0.5 || Math.abs(o.x - g.x) > 1.6 || o.stair >= 0) { goTo(w, g, o.x, o.y, 3.4, 1.2); return; }
    g.f = Math.sign(o.x - g.x) || g.f; q.done = 1; say(w, g, 'He\u2019s in here. I\u2019ll show you.'); fx(w, 'grassed', o.x, o.y - 1.9, 0, o.id); for (const m of w.guards) if (foeOf(w, m) && ['calm', 'curious', 'search'].includes(m.st) && (m === o || (Math.hypot(m.x - o.x, m.y - o.y) < 10 && clear(w, m.x, m.y - 1.4, o.x, o.y - 1.4)))) Object.assign(m, { st: 'search', t: 0, urge: 1, job: 'none', delay: 1, wary: 1, tx: h.x, ty: h.y, lx: h.x, ly: h.y }); return;
  }
  if (q.crime === 'quiet') {
    if (!q.chat && h.st !== 'dead' && Math.hypot(h.x - g.x, h.y - g.y) < 2.2 && q.t > 2.5 && h.hid <= 0) { q.chat = true; say(w, g, 'Mind how you go.'); } const c = w.guards.find((o) => o.cop && upright(o) && Math.abs(o.x - g.x) < 3 && Math.abs(o.y - g.y) < 1); if (c && q.done < 99) { q.done = 99; say(w, g, 'Officer.'); } return leave(w, g, q, 1.25);
  }
  leave(w, g, q, 4.7);
}
/** One man who isn't theirs, out of his cell and coming the other way. True if that's who he's dealing with. */
export function rioted(w: World, g: Guard, look: number): boolean {
  const n = w.nick!, h = w.hero; if (g.stair >= 0 || g.kind === 'look' || g.kind === 'taker' || !['calm', 'curious', 'search', 'fight'].includes(g.st)) return false; const far = (q: Lag) => Math.hypot(w.guards[q.id].x - g.x, w.guards[q.id].y - g.y);
  const q = n.lags.filter((o) => { const m = w.guards[o.id]; return o.st === 'out' && (o.crime === 'assault' || o.crime === 'escape') && upright(m) && m.st !== 'stun' && far(o) < 9.5 && (g.st === 'fight' || far(o) < 2.6 || (m.x - g.x) * g.f > 0) && clear(w, g.x, g.y - 1.45, m.x, m.y - 0.95); }).sort((a, b) => far(a) - far(b))[0]; if (!q) return false; const d = far(q), m = w.guards[q.id];
  if (look > 0 && Math.hypot(h.x - g.x, h.y - g.y) < d + 1) return false; if (g.st !== 'fight') { g.aimT = 0; g.cd = 0.45; pipe(w, g, q.crime === 'escape' ? ['Nobody leaves!', 'Oi! Get back in there!'][g.id % 2] : ['Who let HIM out?', 'He\u2019s out! He\u2019s out!'][g.id % 2]); } brawls(w, g, m.x, m.y, 0.95, d, () => struck(w, m, g.f, false), m); return true;
}
/** He's being sold something, and he's very interested. */
export function sold(w: World, g: Guard): boolean { const c = w.nick!.con; if (!c || c.man !== g.id || !['calm', 'curious'].includes(g.st)) return false; g.vx = 0; g.moving = false; g.seen = false; g.aware = 0; g.st = 'calm'; g.t = 0; g.waitT = Math.max(g.waitT, 1); g.f = Math.sign(w.guards[c.lag].x - g.x) || g.f; return true; }
/** Nobody stays where he can see them. */
function dread(w: World) {
  const n = w.nick!, q = n.lags.find((o) => o.crime === 'quiet' && o.st === 'out'); if (!q) return; const m = w.guards[q.id], h = w.hero; if (!upright(m) || m.st !== 'calm' || q.t < 0.5) return;
  for (const g of w.guards) {
    if (!foeOf(w, g) || g.stair >= 0 || g.nook !== -1 || g.st === 'yield' || g.st === 'stun' || gripped(g) || w.tick - (n.seen[g.id] ?? -9999) < 540) continue; const dx = m.x - g.x, d = Math.hypot(dx, m.y - g.y); if (d > 7.5 || Math.abs(m.y - g.y) > 2 || (d > 2.4 && dx * g.f < 0) || !clear(w, g.x, g.y - 1.45, m.x, m.y - 1)) continue;
    const X = h.x, kind = g.kind; n.seen[g.id] = w.tick; h.x = m.x; g.kind = 'thug'; panic(w, g, 9); g.kind = kind; h.x = X; g.lx = g.x; g.ly = g.y; if (w.tick - n.cry > 50) { n.cry = w.tick; say(w, g, ['That\u2019s HIM.', 'No. No, no, no.', 'Who opened that door?', 'Put him back! Put him back!'][(g.id + w.tick) % 4]); }
  }
}

// ---------------------------------------------------------------- nets, tunnels and laundry

/** Down it comes, and whoever's under it is in it. */
export function cutNet(w: World, i: number) {
  const n = w.nick!, q = w.lv.nick!.nets[i]; if (!q || n.cut[i]) return; n.cut = n.cut.map((b, k) => b || k === i); w.cars = bars(w.lv, n); fx(w, 'netcut', (q.x0 + q.x1) / 2, q.y, i); let floor = 1e9; for (const s of w.lv.solids) if ((s.k === 'slab' || s.k === 'ground') && s.y0 > q.y + 1 && s.x0 < (q.x0 + q.x1) / 2 && s.x1 > (q.x0 + q.x1) / 2) floor = Math.min(floor, s.y0);
  for (const g of w.guards) if (fair(w, g) && !g.cop && g.stair < 0 && g.x > q.x0 - 0.1 && g.x < q.x1 + 0.1 && Math.abs(g.y - floor) < 0.4) { stun(g, 8); g.web = 8; g.vx = 0; fx(w, 'netted', g.x, g.y - 0.9, i, g.id); }
}
/** Somebody who won't be needing his own clothes for a bit. */
const washable = (w: World): Guard | undefined => { const c = w.lv.nick!.chute, h = w.hero; return !c ? undefined : w.guards.find((g) => down(g) && !g.cop && g.nook === -1 && !g.hung && Math.abs(g.y - c[0].y) < 0.4 && Math.abs(g.x - c[0].x) < 1.5 && Math.abs(h.x - g.x) < 2.6); };
const HANDY = new Set<TargetKind>(['alarm', 'cells', 'cell', 'net', 'beam', 'dig', 'chute']);
export const barred = (k: TargetKind) => HANDY.has(k);
/** What there is to pull, open, cut or climb into. */
export function warder(w: World): Target[] {
  const L = w.lv.nick, n = w.nick, h = w.hero, out: Target[] = []; if (!L || !n) return out; const s = h.soul, by = (x: number, y: number, d: number) => (s ? Math.abs(x - s.x) < 1.5 && Math.abs(y - 0.9 - s.y) < 1.7 : Math.abs(h.x - x) < d && Math.abs(h.y - y) < 0.5); if (!s && h.st !== 'ground') return out;
  if (!n.st && n.cd <= 0 && L.gates.length && !powerless(w)) L.alarms.forEach((q, i) => { if (by(q.x, q.y, 0.85)) out.push({ kind: 'alarm', id: i, x: q.x, y: q.y - 1.9, label: 'Sound the alarm' }); });
  if (L.panel && n.lags.some((q) => q.st === 'in' && !q.done) && !powerless(w) && by(L.panel.x, L.panel.y, 0.85)) out.push({ kind: 'cells', id: 0, x: L.panel.x, y: L.panel.y - 1.9, label: 'Open every cell' });
  for (const q of n.lags) { const c = L.cells[q.cell]; if (q.st === 'in' && !q.done && by(c.x, c.y, 0.85)) out.push({ kind: 'cell', id: q.id, x: c.x, y: c.y - 2.3, label: 'Let him out' }); }
  if (L.lamp && by(L.lamp.at.x, L.lamp.at.y, 0.8) && !powerless(w)) out.push({ kind: 'beam', id: 0, x: L.lamp.at.x, y: L.lamp.at.y - 1.8, label: n.on ? 'Searchlight off' : 'Searchlight on' }); if (s) return out;
  L.nets.forEach((q, i) => { if (n.cut[i] || Math.abs(h.y - q.y) > 0.3) return; const e = Math.abs(h.x - q.x0) < Math.abs(h.x - q.x1) ? q.x0 : q.x1; if (Math.abs(h.x - e) < 1) out.push({ kind: 'net', id: i, x: e, y: q.y - 0.5, label: 'Cut the net down' }); });
  if (h.giant > 0) return out; if (L.dig) for (const i of [0, 1]) { const q = i ? L.dig[L.dig.length - 1] : L.dig[0]; if (by(q.x, q.y, 0.9)) out.push({ kind: 'dig', id: i, x: q.x, y: q.y - (i ? 0.9 : 1.9), label: i ? 'Into the tunnel' : L.horse ? 'Under the horse' : 'Behind the poster' }); }
  if (L.chute && by(L.chute[0].x, L.chute[0].y, 1)) { const g = washable(w), q = L.chute[0]; if (g) out.push({ kind: 'chute', id: 1, x: q.x, y: q.y - 1.75, label: 'Send him down' }); else out.push({ kind: 'chute', id: 0, x: q.x, y: q.y - 1.75, label: 'Down the chute' }); } return out;
}
export function turnkey(w: World, kind: TargetKind, id: number) {
  const L = w.lv.nick!, n = w.nick!, h = w.hero, face = (x: number) => { h.f = Math.sign(x - h.x) || h.f; };
  if (kind === 'alarm') { const q = L.alarms[id]; if (!h.soul) face(q.x); lock(w, -1, q.x, q.y); return; } if (kind === 'net') { face((L.nets[id].x0 + L.nets[id].x1) / 2); cutNet(w, id); return; }
  if (kind === 'cells') { const q = L.panel!; fx(w, 'unlocked', q.x, q.y - 1.3); noise(w, q.x, q.y - 1, 13, 'clang'); n.riot = true; n.said = w.tick - 61; for (const o of n.lags) letOut(w, o, true); return; }
  if (kind === 'cell') { const q = n.lags.find((o) => o.id === id); if (q) letOut(w, q); return; } if (kind === 'beam') { n.on = !n.on; n.got = 0; fx(w, 'beamed', L.lamp!.at.x, L.lamp!.at.y - 1.3, n.on ? 1 : 0); return; }
  if (kind === 'chute' && id === 1) { const g = washable(w); if (!g) return; const q = L.chute![1]; fx(w, 'posted', g.x, g.y - 0.8, 0, g.id); Object.assign(g, { x: q.x, y: q.y, px: q.x, py: q.y, top: q.y, vx: 0, vy: 0, nook: -2, tied: true, found: true }); n.wash = [...n.wash, g.id]; noise(w, L.chute![0].x, L.chute![0].y, 3, 'thud'); return; }
  const wash = kind === 'chute', way = wash ? [L.chute![0], { x: (L.chute![0].x + L.chute![1].x) / 2, y: L.chute![0].y + H * 0.7 }, L.chute![1]] : id ? L.dig!.slice().reverse() : L.dig!; n.trip = { way, d: 0, v: wash ? 1.5 : CRAWL, wash }; Object.assign(h, { st: 'zip', tow: 7, t: 0, vx: 0, vy: 0, h: 1.1, pipe: -1, leapt: false, tool: null, gun: false }); fx(w, wash ? 'chuted' : 'burrow', way[0].x, way[0].y - 0.6);
}
/** Where that is, that far along it. */
export function along(way: Spot[], d: number): { x: number; y: number; f: number; up: number; end: boolean } { for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], m = Math.hypot(b.x - a.x, b.y - a.y); if (d < m) return { x: a.x + ((b.x - a.x) * d) / m, y: a.y + ((b.y - a.y) * d) / m, f: Math.sign(b.x - a.x), up: (b.y - a.y) / m, end: false }; d -= m; } const q = way[way.length - 1]; return { x: q.x, y: q.y, f: 0, up: 0, end: true }; }
/** On your hands and knees in the dark, or on your back in somebody's sheets. */
export function tunnelled(w: World) {
  const h = w.hero, t = w.nick?.trip; if (!t) { h.tow = 0; toAir(h); return; } if (t.wash) t.v = Math.min(11, t.v + 14 * DT); t.d += t.v * DT; const q = along(t.way, t.d); h.inv = Math.max(h.inv, 0.25); h.x = q.x; h.y = q.y; if (q.f) h.f = q.f; h.peak = h.y; if (!q.end) { if (!t.wash && w.tick % 16 === 0) fx(w, 'scrape', h.x, h.y - 0.4); return; }
  w.nick!.trip = null; h.tow = 0; h.t = 0; h.vx = h.vy = 0; fx(w, t.wash ? 'laundered' : 'surfaced', h.x, h.y); noise(w, h.x, h.y, 2, 'thud'); if (under(w, h.x, h.y + 0.02)) { h.st = 'ground'; h.h = free(w, h.x, h.y - 0.001, 1.7) ? 1.7 : 1.1; h.leapt = false; } else toAir(h);
}

// ---------------------------------------------------------------- once a tick
export function stepNick(w: World) {
  const n = w.nick, L = w.lv.nick, h = w.hero; if (!n || !L || w.ghost) return; const dt = h.haste > 0 ? DT / 6 : DT; { const g = w.guards[n.keen]; if (n.keen >= 0 && (!g || !upright(g) || g.st !== 'fight')) n.keen = -1; }
  stepGates(w, dt); stepLamp(w, dt); dread(w);
  for (const q of n.lags) if (q.st === 'under' && (q.t -= dt) <= 0) { const d = L.dig!, e = d[d.length - 1], g = w.guards[q.id], f = e.x < (w.lv.building.x0 + w.lv.building.x1) / 2 ? -1 : 1; q.st = 'out'; q.off = true; q.on = e.x + f * 1.5; q.t = 0.5; Object.assign(g, { st: 'calm', x: e.x, px: e.x, y: e.y, py: e.y, top: e.y, vx: 0, vy: 0, stair: -1, f }); fx(w, 'surfaced', e.x, e.y); }
  if (n.con && !(upright(w.guards[n.con.lag]) && w.guards[n.con.lag].st === 'calm')) n.con = null;
  for (const q of n.late) { const g = w.guards[q.id]; if ((q.t -= dt) > 0 || !g) continue; if (upright(g) && ['calm', 'curious', 'search'].includes(g.st)) say(w, g, g.bare ? 'Hang on. Where\u2019s my gun?' : 'Hang on. Where\u2019s my wallet?'); } if (n.late.some((q) => q.t <= 0)) n.late = n.late.filter((q) => q.t > 0);
  if (w.tick % 8 === 0 && h.st !== 'dead' && w.tick - n.said > 150 && !w.guards.some((g) => g.st === 'fight' && g.seen)) for (const q of n.lags) { const c = L.cells[q.cell]; if (q.st !== 'in' || q.met || Math.abs(c.x - h.x) > 1.5 || Math.abs(c.y - h.y) > 0.5) continue; q.met = true; n.said = w.tick; say(w, w.guards[q.id], HELLO[q.crime]); break; }
}
/** A blade, a laser or a bullet that goes along one of the ropes it's hung from. */
export function slits(w: World, x: number, y: number, x2: number, y2: number) { const L = w.lv.nick, n = w.nick; if (!L || !n) return; L.nets.forEach((q, i) => { if (!n.cut[i] && [q.x0, q.x1].some((e) => segBox(x, y, x2 - x, y2 - y, { x0: e - 0.35, x1: e + 0.35, y0: q.y - 0.1, y1: q.y + 0.15 }) <= 1)) cutNet(w, i); }); }
