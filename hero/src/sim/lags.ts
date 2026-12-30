import { type Crime, type Spot } from './level';
import { panic } from './feats';
import { brawls } from './police';
import { clear, DT, fair, free, fx, gripped, goTo, has, hurt, kill, knockOut, noise, recruit, roll, route, say, spanOf, under, upright, type Guard, type World } from './sim';

/** Somebody who's been inside. Either you've let him out, or he's let himself out and he owes you one. */
export interface Lag {
  id: number; /** Which cell's his; nobody's, if he isn't from here. */ cell: number; /** What he'll do. Nobody knows until he's out. */ crime: Crime | null; /** What he's got on, which tells you nothing. */ wear: number; /** `up` and `down`: halfway through a hatch; `under`: down the tunnel. */ st: 'in' | 'up' | 'out' | 'down' | 'under' | 'gone'; t: number;
  /** A friend of yours, and the hatch he came up out of. */ from: Spot | null;
  /** His arm's back; how long before he does it again; who he's after, and when he last made his mind up. */ wind: number; cd: number; on: number; at: number;
  hp: number; done: number; /** You've been past his door; he's had a word with you since. */ met: boolean; chat: boolean; /** Out, and he isn't stopping. */ off: boolean;
}
/** Everybody like that. */
export interface MobS {
  lags: Lag[]; /** Somebody's being sold something; who has been; who hasn't noticed yet. */ con: { lag: number; man: number; t: number } | null; had: number[]; late: { id: number; t: number }[];
  /** Who's seen the quiet one, lately; and when one of them last said so. */ seen: Record<number, number>; cry: number; /** When one of them last said anything, and what was said going past a door. */ said: number; hi: number; /** How many got clean away. */ free: number;
}
export const mob0 = (): MobS => ({ lags: [], con: null, had: [], late: [], seen: {}, cry: -999, said: -999, hi: -1, free: 0 });
export const mob1 = (n: MobS | null): MobS | null => n && { ...n, lags: n.lags.map((q) => ({ ...q, from: q.from && { ...q.from } })), con: n.con && { ...n.con }, late: n.late.map((q) => ({ ...q })), seen: { ...n.seen } };
/** Somebody to come out of somewhere, later on. */
const inmate = (w: World, x: number, y: number, cell: number, wear: number) => { const id = w.guards.length; w.guards.push({ ...recruit(w.lv, [], { kind: 'thug', x, y: 900, f: 1, a: x, b: x, wait: 99 }, id), st: 'away', y: 900, py: 900, helm: false, boss: false, bare: true, hp: 1, tail: true }); w.mob!.lags.push({ id, cell, crime: null, wear, from: null, st: 'in', t: 0, wind: 0, cd: 0, on: -1, at: 0, hp: 1, done: 0, met: false, chat: false, off: false }); };

/** On his hands and knees, in a second. */
export const PACE = 6.5;
const HP: Record<Crime, number> = { assault: 3, fraud: 1, escape: 2, informing: 1, stay: 1, quiet: 1 };
/** Everybody who's still locked up. Until he's let out he isn't anywhere. */
export function intake(w: World) {
  if (w.lv.nick) w.mob = mob0(); mates(w); if (!w.lv.nick) return; w.lv.nick.cells.forEach((c, i) => { if (c.who) inmate(w, c.x, c.y, i, c.who.wear); });
}
/** How many you've let out. Somebody who won't come out doesn't count, and nor does the one who tells on you and shuts himself back in. */
export const freed = (w: World): number => w.mob?.lags.filter((q) => q.cell >= 0 && q.st !== 'in').length ?? 0;
export const lagOf = (w: World, g: Guard): Lag | undefined => w.mob?.lags.find((q) => q.id === g.id);

/** What you get going past a door. None of it means anything. */
export const HELLO = ['Psst. Got a spoon?', 'Do you own a timeshare?', 'I\u2019d never tell anyone you were here.', 'Is it Tuesday?', 'Good evening.', 'Let me out. I just want a word with them.', 'It was like that when I found it.', 'I only came to visit.', 'I\u2019ve been no trouble.', 'What time\u2019s dinner?', 'They\u2019ve got the wrong man.', 'Have they gone?'];
const OUT: Record<Crime, string> = { assault: 'Right.', fraud: 'You won\u2019t regret this.', escape: 'Been lovely.', informing: 'Won\u2019t be a minute.', stay: 'Shut that. There\u2019s a draught.', quiet: 'Thank you.' };
/** What sort he turns out to be. There's only ever one of each of the last three. */
const ODDS: Record<Crime, number> = { assault: 30, fraud: 22, escape: 18, informing: 12, stay: 10, quiet: 8 };
export function turnsOut(w: World, q: Lag, odds = ODDS): Crime {
  const n = w.mob!, l = (Object.keys(odds) as Crime[]).map((k): [Crime, number] => { const c = n.lags.filter((o) => o !== q && o.crime === k).length; return [k, !c ? odds[k] : ['informing', 'stay', 'quiet'].includes(k) ? 0 : odds[k] / (1 + c)]; }); let v = roll(w) * l.reduce((a, o) => a + o[1], 0); for (const [k, o] of l) if ((v -= o) < 0) return k; return 'assault';
}
/** His door's open. */
export function letOut(w: World, q: Lag, loud = false) {
  const c = w.lv.nick!.cells[q.cell], g = w.guards[q.id], n = w.mob!; if (q.st !== 'in' || q.done) return; q.met = true; q.crime ??= turnsOut(w, q); q.hp = HP[q.crime]; fx(w, 'cellopen', c.x, c.y - 1, q.cell); if (!loud) noise(w, c.x, c.y - 1, 4, 'creak');
  if (q.crime === 'stay') { q.done = 1; say(w, g, OUT.stay); return; } Object.assign(g, { st: 'calm', x: c.x, y: c.y, px: c.x, py: c.y, top: c.y, vx: 0, vy: 0, stair: -1, f: Math.sign(w.hero.x - c.x) || 1, t: 0 }); q.st = 'out'; q.t = 0; q.cd = loud ? 0.5 + (q.cell % 5) * 0.2 : 0.8; if (!loud || w.tick - n.said > 60) { n.said = w.tick; say(w, g, OUT[q.crime]); }
}
const gangs = (g: Guard) => !g.tail && !g.cop && !g.fake, foeOf = (w: World, g: Guard) => gangs(g) && fair(w, g) && g.mind <= 0;
const joined = (w: World, g: Spot, x: number, y: number) => { const a = spanOf(w, g.x, g.y), b = spanOf(w, x, y); return a === b || !!route(w, a, b); };
/** The nearest of them he can get at. */
function nearest(w: World, g: Guard, ok: (o: Guard) => boolean): Guard | null { const far = (o: Guard) => Math.abs(o.x - g.x) + Math.abs(o.y - g.y) * 2.2; return w.guards.filter((o) => foeOf(w, o) && o.stair < 0 && ok(o)).sort((a, b) => far(a) - far(b)).slice(0, 6).find((o) => joined(w, g, o.x, o.y)) ?? null; }
/** The way out he'd take: his own, if he's got one. */
function exit(w: World, g: Guard): Spot & { dig?: boolean; lid?: boolean } { const s = w.lv.safe, q = lagOf(w, g)!; if (q.from && (q.crime === 'assault' || q.crime === 'fraud' || !joined(w, g, s.x, s.y))) return { ...q.from, lid: true }; const d = w.lv.nick?.dig, far = (q: Spot) => Math.abs(q.x - g.x) + Math.abs(q.y - g.y) * 2.5; return d && q.crime === 'escape' && joined(w, g, d[0].x, d[0].y) && (far(d[0]) < far(s) || !joined(w, g, s.x, s.y)) ? { ...d[0], dig: true } : s; }
function leave(w: World, g: Guard, q: Lag, speed: number): void {
  const n = w.mob!, to = q.off ? { x: q.on, y: 0, dig: false, lid: false } : exit(w, g); if (!goTo(w, g, to.x, to.y, speed, to.lid ? 0.1 : 0.4) || Math.abs(to.x - g.x) > 0.7 || Math.abs(to.y - g.y) > 0.6) { if (Math.abs(g.vx) < 0.01 && w.nick?.st === 3 && !q.chat && w.tick - n.said > 200) { q.chat = true; n.said = w.tick; say(w, g, q.crime === 'quiet' ? 'Would you mind?' : 'Typical.'); } return; }
  if (to.dig) { const d = w.lv.nick!.dig!; q.st = 'under'; q.t = d.reduce((s, p, i) => (i ? s + Math.hypot(p.x - d[i - 1].x, p.y - d[i - 1].y) : 0), 0) / PACE + 0.6; fx(w, 'burrow', g.x, g.y - 0.4, 0, g.id); Object.assign(g, { st: 'away', x: -900, px: -900, y: 900, py: 900 }); return; }
  if (to.lid) { q.st = 'down'; q.t = 0; g.vx = 0; g.x = to.x; fx(w, 'hatched', g.x, g.y, 0, g.id); return; } q.st = 'gone'; q.t = 0; if (q.from) return; n.free++; fx(w, 'escaped', g.x, g.y - 1, n.free, g.id);
}
/** Somebody you've let out, and no reason to hit him: he isn't telling on you, or coming for you. */
export const pals = (w: World, g: Guard): boolean => { const q = g.tail ? lagOf(w, g) : undefined; return !!q && (!!q.from || (q.crime !== 'informing' && !(q.crime === 'assault' && q.chat && !q.off))); };
/** Only one of them at a time: there's enough going on. */
const pipe = (w: World, g: Guard, l: string) => { const n = w.mob!; if (w.tick - n.said > 100 || w.tick < n.said) { n.said = w.tick; say(w, g, l); } };
/** He's hit somebody, or somebody's hit him. */
const swings = (q: Lag, d: number) => { if (q.wind > 0) return (q.wind -= DT) <= 0 ? 2 : 1; if (d < 1 && q.cd <= 0) { q.wind = 0.35; return 1; } return 0; };
/** True if that was the end of it: it was one of the prisoners, and he's been seen to. */
export function struck(w: World, g: Guard, dir: number, shot: boolean): boolean {
  const q = lagOf(w, g); if (!q || q.st !== 'out') return false; q.hp--; g.vx = dir * 1.5; fx(w, shot ? 'blood' : 'punch', g.x, g.y - 1.1, dir, g.id); if (q.hp > 0) return true; if (shot) kill(w, g, 'shotdead', false); else knockOut(w, g, false, false); return true;
}
/** Whichever of them it is, now he's out. */
export function stepLag(w: World, g: Guard): void {
  const q = lagOf(w, g), n = w.mob!, h = w.hero; g.seen = g.knows = g.was.onto = false; g.aware = g.wary = 0; g.job = 'none'; g.vx = 0; if (!q || w.ghost || g.st === 'yield') return; if (g.st !== 'calm') { g.st = 'calm'; g.t = 0; q.wind = 0; q.cd = Math.max(q.cd, 1); q.on = q.off ? q.on : -1; }
  if (q.st === 'gone') { q.t += DT; g.vx = g.f * 1.6; if (q.t > 0.7) Object.assign(g, { st: 'away', x: -900, px: -900, y: 900, py: 900, vx: 0 }); return; }
  if (q.st === 'up') { if ((q.t += DT) < RISE) return; q.st = 'out'; q.t = 0; q.cd = 0.3; say(w, g, HERE[q.crime!]!); return; } if (q.st === 'down') { if ((q.t += DT) > RISE) { q.st = 'gone'; Object.assign(g, { st: 'away', x: -900, px: -900, y: 900, py: 900, vx: 0 }); } return; }
  q.t += DT; if (q.cd > 0) q.cd -= DT; if (q.t < 0.5) return; // finding his feet
  if (q.crime !== 'quiet') { const c = w.guards.find((o) => o.cop && upright(o) && o.st !== 'stun' && Math.hypot(o.x - g.x, o.y - g.y) < 5.5 && clear(w, o.x, o.y - 1.4, g.x, g.y - 1)); if (c) { g.st = 'yield'; g.f = Math.sign(c.x - g.x) || g.f; say(w, g, ['It was open.', 'I was just stretching my legs.', 'I\u2019m the plumber.'][(g.id + w.tick) % 3]); return; } }
  const wake = w.tick % 24 === g.id % 24;
  if (q.crime === 'assault') {
    if (q.off) return leave(w, g, q, 3); if (q.from && q.done >= enough(w)) { if (!q.chat) { q.chat = true; say(w, g, 'That\u2019s us quits.'); } return leave(w, g, q, 3); } if (wake || q.at === 0) { q.at = 1; if (q.wind <= 0) q.on = nearest(w, g, (o) => o.st !== 'yield')?.id ?? -1; } const o = w.guards[q.on];
    if (o && fair(w, o)) {
      const d = Math.hypot(o.x - g.x, o.y - g.y), s = swings(q, d); if (s) { g.f = Math.sign(o.x - g.x) || g.f; if (s < 2) return; q.cd = 1.1; q.on = -1; q.at = 0; fx(w, 'gswing', g.x, g.y - 1.2, 0, g.id); if (d > 1.4) return; fx(w, 'punch', o.x, o.y - 1.4, 1, o.id); noise(w, o.x, o.y, 5, 'scuffle', g.id); o.vx = g.f * 3; knockOut(w, o, false, false); if (!q.done++) pipe(w, g, 'Next.'); return; }
      goTo(w, g, o.x, o.y, 4.1, 0.75); return;
    }
    if (q.from) return bored(w, g, q); const d = Math.hypot(h.x - g.x, h.y - g.y); if (q.done > 90 || h.st === 'dead' || h.hid > 0 || h.box || h.st === 'zip' || !joined(w, g, h.x, h.y) || Math.abs(h.y - g.y) > 8 || d > 26) { q.wind = 0; return leave(w, g, q, 3); } // nobody else to hit
    if (!q.chat && d < 8 && Math.abs(h.y - g.y) < 1) { q.chat = true; say(w, g, 'You put me in here.'); } const s = Math.abs(h.y - g.y) < 0.8 ? swings(q, d) : 0; if (s) { g.f = Math.sign(h.x - g.x) || g.f; if (s < 2) return; q.cd = 1.2; fx(w, 'gswing', g.x, g.y - 1.2, 0, g.id); if (d < 1.35) { fx(w, 'punch', h.x, h.y - 1.2, 1); hurt(w, g.f); q.done = 99; if ((h.st as string) !== 'dead') say(w, g, 'We\u2019re even.'); } return; } goTo(w, g, h.x, h.y, 3.6, 0.7); return;
  }
  if (q.crime === 'fraud') {
    const c = n.con; if (c?.lag === g.id) {
      const o = w.guards[c.man], ok = o && fair(w, o) && ['calm', 'curious'].includes(o.st) && Math.abs(o.x - g.x) < 2.2 && Math.abs(o.y - g.y) < 0.6 && !gripped(o); if (!ok) { n.con = null; q.cd = 1.5; if (o && upright(o)) say(w, g, 'I\u2019ll leave you my card.'); return; }
      const was = c.t; c.t += DT; g.f = Math.sign(o.x - g.x) || g.f; const at = (s: number) => was < s && c.t >= s, k = q.done % 3; if (at(0.05)) say(w, g, ['Can I interest you in a timeshare?', 'Have you thought about your pension?', 'I\u2019m a prince, actually.'][k]); if (at(2)) say(w, o, ['Go on.', 'Not really.', 'You never.'][k]); if (at(3.8)) say(w, g, ['Hold this. I\u2019ll hold that.', 'I\u2019ll need some security.', 'I only need it till Friday.'][k]);
      if (c.t < 5.6) return; n.con = null; n.had = [...n.had, o.id]; q.done++; q.cd = 1; q.on = -1; const had = o.kind !== 'thug'; if (had) { o.kind = 'thug'; o.bare = true; o.aimT = 0; } n.late.push({ id: o.id, t: 2.6 }); fx(w, 'conned', o.x, o.y - 1.2, had ? 1 : 0, o.id); return;
    }
    if (wake || q.at === 0) { q.at = 1; q.on = q.done >= enough(w) ? -1 : (nearest(w, g, (o) => ['calm', 'curious'].includes(o.st) && !n.had.includes(o.id) && !o.boss && o.id !== w.lv.parcel?.id && !gripped(o))?.id ?? -1); } const o = w.guards[q.on];
    if (!o || !fair(w, o)) { if (!q.chat && q.done) { q.chat = true; say(w, g, 'Pleasure doing business.'); } return q.from ? bored(w, g, q) : leave(w, g, q, 2.2); } if (Math.abs(o.y - g.y) < 0.5 && Math.abs(o.x - g.x) < 1.5 && q.cd <= 0 && o.stair < 0) { if (['calm', 'curious'].includes(o.st) && !n.con) n.con = { lag: g.id, man: o.id, t: 0 }; return; } goTo(w, g, o.x, o.y, 2.6, 1.1); return;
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
  const n = w.mob!, h = w.hero; if (g.stair >= 0 || g.kind === 'look' || g.kind === 'taker' || !['calm', 'curious', 'search', 'fight'].includes(g.st)) return false; const far = (q: Lag) => Math.hypot(w.guards[q.id].x - g.x, w.guards[q.id].y - g.y);
  const q = n.lags.filter((o) => { const m = w.guards[o.id]; return o.st === 'out' && (o.wear >= 0 || o.done > 0) && (o.crime === 'assault' || o.crime === 'escape') && upright(m) && m.st !== 'stun' && far(o) < 9.5 && (g.st === 'fight' || far(o) < 2.6 || (m.x - g.x) * g.f > 0) && clear(w, g.x, g.y - 1.45, m.x, m.y - 0.95); }).sort((a, b) => far(a) - far(b))[0]; if (!q) return false; const d = far(q), m = w.guards[q.id];
  if (look > 0 && Math.hypot(h.x - g.x, h.y - g.y) < d + 1) return false; if (g.st !== 'fight') { g.aimT = 0; g.cd = 0.45; pipe(w, g, q.crime === 'escape' ? ['Nobody leaves!', 'Oi! Get back in there!'][g.id % 2] : ['Who let HIM out?', 'He\u2019s out! He\u2019s out!'][g.id % 2]); } brawls(w, g, m.x, m.y, 0.95, d, () => struck(w, m, g.f, false), m); return true;
}
/** He's being sold something, and he's very interested. */
export function sold(w: World, g: Guard): boolean { const c = w.mob!.con; if (!c || c.man !== g.id || !['calm', 'curious'].includes(g.st)) return false; g.vx = 0; g.moving = false; g.seen = false; g.aware = 0; g.st = 'calm'; g.t = 0; g.waitT = Math.max(g.waitT, 1); g.f = Math.sign(w.guards[c.lag].x - g.x) || g.f; return true; }
/** Nobody stays where he can see them. */
export function dread(w: World) {
  const n = w.mob!, h = w.hero; for (const q of n.lags) { if (q.crime !== 'quiet' || q.st !== 'out') continue; const m = w.guards[q.id]; if (upright(m) && m.st === 'calm' && q.t >= 0.5) scares(w, n, m, h); }
}
function scares(w: World, n: MobS, m: Guard, h: World['hero']) {
  for (const g of w.guards) {
    if (!foeOf(w, g) || g.stair >= 0 || g.nook !== -1 || g.st === 'yield' || g.st === 'stun' || gripped(g) || w.tick - (n.seen[g.id] ?? -9999) < 540) continue; const dx = m.x - g.x, d = Math.hypot(dx, m.y - g.y); if (d > 7.5 || Math.abs(m.y - g.y) > 2 || (d > 2.4 && dx * g.f < 0) || !clear(w, g.x, g.y - 1.45, m.x, m.y - 1)) continue;
    const X = h.x, kind = g.kind; n.seen[g.id] = w.tick; h.x = m.x; g.kind = 'thug'; panic(w, g, 9); g.kind = kind; h.x = X; g.lx = g.x; g.ly = g.y; if (w.tick - n.cry > 50) { n.cry = w.tick; say(w, g, ['That\u2019s HIM.', 'No. No, no, no.', 'Who opened that door?', 'Put him back! Put him back!'][(g.id + w.tick) % 4]); }
  }
}
/** Once a tick, if there's anybody like that about. */
export function stepMob(w: World) {
  const n = w.mob; if (!n || w.ghost) return; const dt = w.hero.haste > 0 ? DT / 6 : DT; dread(w);
  if (n.con && !(upright(w.guards[n.con.lag]) && w.guards[n.con.lag].st === 'calm')) n.con = null;
  for (const q of n.late) { const g = w.guards[q.id]; if ((q.t -= dt) > 0 || !g) continue; if (upright(g) && ['calm', 'curious', 'search'].includes(g.st)) say(w, g, g.bare ? 'Hang on. Where\u2019s my gun?' : 'Hang on. Where\u2019s my wallet?'); } if (n.late.some((q) => q.t <= 0)) n.late = n.late.filter((q) => q.t > 0);
}

// ---------------------------------------------------------------- somebody you knew inside

/** How long it takes to climb out of a hole. */
export const RISE = 0.85;
/** What you might get. Nobody you'd whistle for would tell on you, and nobody comes all that way not to come out. */
const FRIENDS: Record<Crime, number> = { assault: 36, fraud: 30, escape: 16, quiet: 18, informing: 0, stay: 0 };
const HERE: Partial<Record<Crime, string>> = { assault: 'Right. Which ones?', fraud: 'I\u2019ve gone straight. Watch this.', escape: 'This isn\u2019t Portugal.', quiet: 'You whistled.' };
/** That's what he owed you. */
const enough = (w: World) => (has(w, 'mate.stay') ? 5 : 3);
/** Nobody for him to do anything about. */
function bored(w: World, g: Guard, q: Lag) { if (!q.chat) { q.chat = true; say(w, g, q.done ? 'That\u2019s the lot.' : 'Got me up for this?'); } leave(w, g, q, 3); }
/** They're all out there somewhere. */
function mates(w: World) { if (!w.hero.kit.includes('mate')) return; w.mob ??= mob0(); for (let i = 0; i < 4; i++) inmate(w, w.lv.start.x, 0, -1, has(w, 'x.garb') ? -1 : i); }
/** Where there's floor to come up through, with nothing in the way. */
function room(w: World, no: number[]): number | null {
  const h = w.hero, s = spanOf(w, h.x, h.y); if (h.st !== 'ground' || s < 0 || !under(w, h.x, h.y)) return null;
  return [1.1, -1.1, 1.6, -1.6, 0.8, -0.8, 2.2, -2.2].map((d) => h.x + d * h.f).find((x) => no.every((o) => Math.abs(o - x) > 0.9) && spanOf(w, x, h.y) === s && under(w, x - 0.3, h.y) && under(w, x + 0.3, h.y) && free(w, x, h.y - 0.02, 1.7) && clear(w, h.x, h.y - 0.6, x, h.y - 0.6)) ?? null;
}
/** One of them comes up through the floor. True if there was anybody, and anywhere. */
export function whistle(w: World): boolean {
  const h = w.hero, n = w.mob, at: number[] = [], who: Partial<Record<Crime, number>> = {}; if (!n) return false;
  for (let i = 0; i < (has(w, 'mate.two') ? 2 : 1); i++) {
    const q = n.lags.find((o) => o.cell < 0 && o.st === 'in') ?? n.lags.find((o) => o.cell < 0 && o.st === 'gone' && w.guards[o.id].st === 'away'), x = q && room(w, at); if (!q || x === null || x === undefined) break; at.push(x); const g = w.guards[q.id], calm = w.guards.some((o) => foeOf(w, o) && ['calm', 'curious'].includes(o.st) && !o.boss);
    Object.assign(g, { st: 'calm', x, px: x, y: h.y, py: h.y, top: h.y, vx: 0, vy: 0, stair: -1, f: -Math.sign(x - h.x) || 1, t: 0, mind: 0 }); Object.assign(q, { st: 'up', t: -0.25 * i, wind: 0, cd: 0, on: -1, at: 0, done: 0, chat: false, off: false, from: { x, y: h.y } });
    q.crime = turnsOut(w, q, { ...FRIENDS, ...(calm ? {} : { fraud: 0 }), ...(joined(w, g, w.lv.safe.x, w.lv.safe.y) ? {} : { escape: 0 }), ...who }); who[q.crime] = 0; /* never two the same */ q.hp = HP[q.crime]; fx(w, 'hatched', x, h.y, 1, g.id);
  }
  return at.length > 0;
}
