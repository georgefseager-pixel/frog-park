import { clamp } from './geom';
import type { Habit, Level, Meet, Rota, Spot, Stop } from './level';
import { T } from './tuning';
import { boarded, clear, DT, down, fx, goTo, roomAt, say, spanOf, upright, type Guard, type World } from './sim';

/** Where one of them has got to with his day. `i`: which stop he's at; `ph`: what he's in the middle of; `w`: how long he's been walking; `off`: he's given up on it, there's trouble; `miss`: who he's gone to look for; `hunt`: he didn't find him. */
export interface Shift { i: number; ph: number; t: number; w: number; n: number; off: boolean; miss: number; hunt: boolean; last: number; x: number; y: number }
/** Where the lot of them have got to with it. `on`: how far along; `n`: whose turn it is, or how many times they've done it. */
export interface Gather { on: number; t: number; n: number }
const OVER = 9;
export const shifts0 = (l: Level): Shift[] => (l.rota ?? []).map((q) => ({ i: q?.k === 'rounds' ? 1 : 0, ph: 0, t: 0, w: 0, n: 0, off: false, miss: -1, hunt: false, last: 0, x: 0, y: 0 }));
export const gather0 = (l: Level): Gather[] => (l.meets ?? []).map((m) => ({ on: 0, t: m.first, n: 0 }));
/** The first man on the door is already standing there. */
export function clockOn(w: World) {
  for (const m of w.lv.meets ?? []) if (m.k === 'door') { const g = w.guards[m.men[0]], q = m.at[0]; g.x = g.px = q.x; g.y = g.py = g.top = q.y; g.f = q.f; }
  w.lv.rota?.forEach((q, i) => { const S = w.shift[i], g = w.guards[i]; if (!q) return; S.t = q.k === 'smoke' || q.k === 'sick' || q.k === 'feed' ? 4 + ((i * 7) % 5) * 1.6 : q.k === 'phone' ? 14 : 0; if (q.k === 'telly' && w.lights.every((o) => !o)) S.n = 1; if (q.k === 'rounds') g.waitT = 0.6 + (i % 3) * 0.8; }); // no power, no telly
}
const rota = (w: World, g: Guard) => { const S = w.shift[g.id]; return S && !S.off ? w.lv.rota![g.id] : undefined; };
/** What anybody looking at him would say he was doing. */
export type Doing = 'fish' | 'feed' | 'sick' | 'smoke' | 'phone' | 'telly' | 'nap' | 'chat' | 'cards' | 'brew' | 'mug' | 'tea' | 'door' | 'wait';
export function doing(w: World, g: Guard): Doing | null {
  const S = w.shift[g.id], R = rota(w, g); if (!S || !R || g.st !== 'calm' || g.stair >= 0 || S.miss >= 0 || S.hunt || S.last < w.tick - 2) return null;
  if (R.k === 'phone') return S.ph === 0 ? 'phone' : null; if (R.k === 'telly' || R.k === 'nap') return S.ph === 2 ? (R.k === 'nap' || S.n ? 'nap' : 'telly') : null; if (R.k === 'smoke' || R.k === 'fish' || R.k === 'feed' || R.k === 'sick') return S.ph === 2 ? R.k : null; if (R.set === undefined) return null;
  const m = w.meets[R.set], M = w.lv.meets![R.set], k = M.men.indexOf(g.id);
  if (M.k === 'chat') return m.on === 2 && !g.moving ? 'chat' : m.on === 1 && S.ph === 1 && !g.moving ? 'wait' : null; if (M.k === 'cards') return S.ph === 1 ? 'cards' : null; if (M.k === 'door') return S.ph === 1 && !g.moving ? 'door' : null;
  if (k === 0) return m.on === 1 && S.ph === 1 ? 'brew' : m.on === 2 ? 'mug' : m.on === 3 && m.t < 0.7 ? 'mug' : m.on === 3 ? 'chat' : null; return m.on === 3 ? (m.t < 0.7 ? 'chat' : 'tea') : m.on === 0 && m.n > 0 && m.t > M.every - 7 ? 'tea' : null;
}
/** Dead to the world. */
export const dozing = (w: World, g: Guard) => !!w.shift[g.id] && doing(w, g) === 'nap';
/** How far away a noise seems, to a man with something else going on. */
export const muffled = (w: World, g: Guard): number => { const d = w.shift[g.id] ? doing(w, g) : null; return d === 'nap' ? 2.4 : d === 'phone' || d === 'telly' ? 1.8 : d === 'chat' || d === 'cards' || d === 'sick' ? 1.3 : 1; };
/** How long it takes him to notice what's in front of him, for the same reason. */
export const absent = (w: World, g: Guard): number => { const d = w.shift[g.id] ? doing(w, g) : null; return d === 'phone' || d === 'telly' || d === 'cards' || d === 'sick' ? 1.8 : d === 'chat' || d === 'smoke' || d === 'tea' || d === 'fish' || d === 'feed' ? 1.4 : 1; };
/** That's the end of that. Nobody goes back to a game of cards. */
export function knockOff(w: World, g: Guard) { const S = w.shift[g.id]; if (!S) return; S.off = true; const R = w.lv.rota![g.id]; if (R?.set !== undefined && w.meets[R.set].on !== OVER && w.lv.meets![R.set].men.filter((i) => !w.shift[i].off && upright(w.guards[i])).length < 2) w.meets[R.set].on = OVER; }
/** This is his bit of floor from now on. */
export function settleHere(w: World, g: Guard) { const s = w.lv.spans[spanOf(w, g.x, g.y)], q = w.lv.rooms[roomAt(w.lv, g.x, g.y - 0.8)], lo = Math.max(s.x0, q ? q.x0 + 0.35 : -99), hi = Math.min(s.x1, q ? q.x1 - 0.35 : 999); g.homeY = s.y; g.a = clamp(g.x - 2.5, lo + 0.3, hi - 0.3); g.b = clamp(g.x + 2.5, lo + 0.3, hi - 0.3); }

const one = <X>(l: readonly X[], n: number): X => l[Math.abs(Math.floor(n)) % l.length];
/** Only if you're near enough to hear it. */
const mutter = (w: World, g: Guard, text: string) => { if (Math.hypot(g.x - w.hero.x, (g.y - w.hero.y) * 1.6) < 17) say(w, g, text); };
const CHATS: readonly (readonly string[])[] = [
  ['How\u2019s your knee?', 'Don\u2019t ask.'], ['Quiet tonight.', 'Don\u2019t say that.'], ['She\u2019s moved back in.', 'Oh, mate.'], ['Did you lock the van?', 'You had the keys.'], ['Is there a toilet on this floor?', 'There was.'], ['My lad\u2019s got a solo.', 'In what?', 'Recorder.'],
  ['Did you do your timesheet?', 'There\u2019s a timesheet?'], ['I\u2019m thinking of getting a boat.', 'You live in a flat.'], ['What\u2019s he want it all for?', 'I just carry it.'], ['You still vegetarian?', 'Mondays.'], ['Do we get a pension?', 'In this job?'], ['I had this dream about you.', 'No.'],
  ['Are you going to Kevin\u2019s thing?', 'What thing?', 'Never mind.'], ['Is that a new gun?', 'Birthday.'], ['I did a course.', 'In what?', 'Leadership.'], ['What did you have for lunch?', 'Same.'], ['He never says thank you.', 'He pays you.', 'Still.'], ['Do you ever think about it?', 'About what?', 'All of it.', 'No.'],
];
const PHONE = ['No, Mum.', 'I\u2019m at work, Mum.', 'Security. I told you.', 'Yes, I\u2019ve eaten.', 'It\u2019s not dangerous.', 'Put Dad on.', 'I am wearing a vest.', 'He\u2019s fine. They\u2019re all fine.', 'I\u2019ll ring you Sunday.', 'Who\u2019s died?', 'No, I don\u2019t know her.', 'Because I\u2019m working.'], CARDS = ['Snap.', 'I fold.', 'Whose go is it?', 'You can\u2019t do that with a four.', 'Are we playing for money?', 'I had that.', 'Is an ace high?', 'You\u2019re cheating.', 'Twist.', 'I don\u2019t know the rules.'];

/** One of them who could be getting on with it. */
const about = (w: World, g: Guard) => upright(g) && g.st === 'calm' && !g.cop && g.mind <= 0 && !w.shift[g.id].off && !w.shift[g.id].hunt && w.shift[g.id].miss < 0;
const at = (g: Guard, q: Spot, r = 0.45) => g.stair < 0 && Math.abs(g.x - q.x) < r && Math.abs(g.y - q.y) < 0.5;
/** Not where he should be. Off to find him. */
function seek(w: World, g: Guard, id: number, what: string) { const S = w.shift[g.id], o = w.lv.guards[id]; Object.assign(S, { miss: id, ph: 0, t: 0, w: 0, x: o.x, y: o.y }); g.waitT = 0.7; say(w, g, what); }
/** Get him there. Gives it up if it's taking all day. */
function walk(w: World, g: Guard, q: Spot, speed = T.guardWalk, r = 0.12): boolean {
  const S = w.shift[g.id]; if (g.waitT > 0) { g.waitT -= DT; g.vx = 0; return false; } S.w += DT;
  if (goTo(w, g, q.x, q.y, speed, r) && Math.abs(g.y - q.y) < 0.5 && Math.abs(g.x - q.x) < r + 0.2) { S.w = 0; return true; } if (S.w > 30) { S.w = 0; S.off = true; settleHere(w, g); } return false;
}

/** The things they do together. Once a tick, before any of them moves. */
export function stepMeets(w: World) {
  w.meets.forEach((m, i) => {
    if (m.on === OVER) return; const M = w.lv.meets![i], men = M.men.map((k) => w.guards[k]); if (men.some((g) => !g)) return; const S = (g: Guard) => w.shift[g.id], ready = men.filter((g) => about(w, g));
    if (men.some((g) => down(g) && g.found) || men.every((g) => !upright(g) || S(g).off || S(g).hunt)) { m.on = OVER; return; } if (!ready.length || men.some((g) => S(g).miss >= 0)) return;
    if (M.k === 'chat') {
      if (m.on === 0) { if ((m.t -= DT) <= 0) begin(w, m, men, 1); return; } m.t += DT;
      const here = ready.filter((g) => at(g, M.at[M.men.indexOf(g.id)]));
      if (m.on === 1) { if (here.length === 2) { m.on = 2; m.t = 0; m.n++; } else if (m.t > M.wait && here.length) seek(w, here[0], other(M, here[0]), one(['Where\u2019s he got to?', 'He\u2019s never late.', 'He said he\u2019d be here.'], here[0].id + m.n)); else if (m.t > M.wait * 2.5) { m.on = 0; m.t = M.every; } return; }
      const L = one(CHATS, m.n * 5 + i * 7 + men[0].id * 3), k = Math.floor((m.t - 0.7) / 2.1), was = Math.floor((m.t - DT - 0.7) / 2.1); if (here.length < 2) { m.on = 0; m.t = M.every; return; } if (k !== was && k >= 0 && k < L.length) mutter(w, men[k % 2], L[k]); if (m.t > 8.5) { m.on = 0; m.t = M.every; }
    } else if (M.k === 'cards') {
      if (m.on === 0) { if ((m.t -= DT) <= 0) { for (let k = 1; k <= men.length; k++) { const n = (m.n + k) % men.length; if (ready.includes(men[n]) && S(men[n]).ph === 1) { m.n = n; m.on = 1; m.t = 0; S(men[n]).i = 0; S(men[n]).t = 0; S(men[n]).ph = 2; S(men[n]).w = 0; mutter(w, men[n], one(['Deal me out.', 'My turn to look round.', 'Don\u2019t look at my cards.'], n + i)); break; } } if (m.on === 0) m.t = 3; } else if (Math.floor(m.t / 3.3) !== Math.floor((m.t + DT) / 3.3)) { const l = ready.filter((g) => S(g).ph === 1); if (l.length > 1) mutter(w, one(l, m.t / 3.3 + m.n), one(CARDS, m.t / 3.3 + m.n * 4 + i)); } return; }
      m.t += DT; const o = men[m.n]; if (S(o).ph === 1 && about(w, o)) { m.on = 0; m.t = M.every; return; } if (m.t > M.wait) { const g = ready.find((q) => q !== o && S(q).ph === 1); if (g) seek(w, g, o.id, one(['He\u2019s been gone a while.', 'He\u2019s missing his go.', 'Where\u2019s he got to?'], g.id + m.n)); else m.on = OVER; }
    } else if (M.k === 'tea') {
      const [a, b] = men; if (m.on === 0) { if ((m.t -= DT) <= 0) { begin(w, m, men, 1); S(b).ph = 0; } return; } m.t += DT;
      if (m.on === 1 && about(w, a) && S(a).ph === 1 && (S(a).t += DT) > 4) { m.on = 2; S(a).ph = 0; S(a).w = 0; fx(w, 'brewed', a.x, a.y - 1); return; }
      if (m.on === 2 && ready.length === 2 && at(a, M.at[0]) && at(b, M.at[1])) { m.on = 3; m.t = 0; m.n++; mutter(w, a, one(['Two sugars.', 'Mind, it\u2019s hot.', 'There you go.'], m.n + i)); return; }
      if (m.on === 3) { if (m.t >= 1.7 && m.t - DT < 1.7) mutter(w, b, one(['Ta.', 'Is this decaf?', 'You\u2019re a good lad.', 'That\u2019s not my mug.'], m.n + i + b.id)); if (m.t > 3.4) { m.on = 0; m.t = M.every; } return; }
      if (m.t > M.wait) { if (m.on === 2 && about(w, a) && at(a, M.at[0])) seek(w, a, b.id, 'His tea\u2019s going cold.'); else if (about(w, b) && !about(w, a)) seek(w, b, a.id, 'Where\u2019s my tea?'); else if (m.t > M.wait * 2.5) { m.on = 0; m.t = M.every; } }
    } else {
      const a = men[m.n], b = men[1 - m.n]; if (m.on === 0) { if ((m.t -= DT) <= 0 && about(w, b)) begin(w, m, [b], 1); else if (m.t < -4 && about(w, a) && at(a, M.at[0])) { m.on = 1; m.t = 0; } return; } m.t += DT;
      if (about(w, b) && at(b, M.at[0], 1.3)) { if (about(w, a) && at(a, M.at[0], 1)) { mutter(w, b, one(['My turn.', 'Off you go.', 'Swap.'], m.t + i + b.id)); m.n = 1 - m.n; m.on = 0; m.t = M.every; S(a).ph = 0; S(a).w = 0; g0(a); } else if (m.t > 3 && !(about(w, a) && Math.hypot(a.x - b.x, a.y - b.y) < 6)) seek(w, b, a.id, 'He\u2019s meant to be here.'); } else if (m.t > M.wait && about(w, a)) seek(w, a, b.id, one(['He\u2019s late.', 'Is nobody taking over?', 'Where\u2019s he got to?'], a.id + i));
    }
  });
}
const g0 = (g: Guard) => { g.waitT = 0; };
const other = (M: Meet, g: Guard) => M.men[M.men[0] === g.id ? 1 : 0];
function begin(w: World, m: Gather, men: Guard[], on: number) { m.on = on; m.t = 0; for (const g of men) { const S = w.shift[g.id]; if (S.miss >= 0) continue; S.ph = 0; S.t = 0; S.w = 0; if (g.st === 'calm') g.waitT = 0; } }

/** A calm man getting on with his day. False if all there is to it at the moment is walking up and down. */
export function routine(w: World, g: Guard): boolean {
  const S = w.shift[g.id], R = rota(w, g); if (!S || !R) return false; const cut = S.last < w.tick - 2; S.last = w.tick; if (cut) { S.w = 0; if (R.k === 'nap' && S.ph === 2) { S.ph = 1; S.t = 11; } else if (R.k === 'telly') S.ph = 0; if (AWAY[R.k] && S.ph === 2) S.ph = 1; }
  if (S.miss >= 0) return looking(w, g, S); if (S.hunt || R.k === 'rounds') return walksRound(w, g, S, R.stops);
  if (R.set !== undefined) return together(w, g, S, R.set);
  const A = AWAY[R.k]; if (A) return smokes(w, g, S, R, A); if (R.k === 'phone') return natters(w, g, S); return sits(w, g, S, R.stops[0], R.k === 'nap' || S.n > 0);
}
/** One room after another. A good look both ways in each. */
function walksRound(w: World, g: Guard, S: Shift, l: Stop[]): boolean {
  if (!l.length) return false; const q = l[S.i % l.length]; if (S.ph === 0) { if (walk(w, g, q, T.guardWalk * 1.15)) { S.ph = 1; S.t = 0; g.f = q.f; } return true; }
  const was = S.t; S.t += DT; g.vx = 0; if (was < 1 && S.t >= 1) g.f = -g.f; if (S.t > 1.9) { S.ph = 0; S.i = (S.i + 1) % l.length; } return true;
}
function looking(w: World, g: Guard, S: Shift): boolean {
  const o = w.guards[S.miss], R = w.lv.rota![g.id]!, m = R.set === undefined ? null : w.meets[R.set], done = () => { S.miss = -1; S.ph = 0; S.t = 0; S.w = 0; };
  if (upright(o) && o.gone <= 0 && o.stair < 0 && g.stair < 0 && Math.abs(o.y - g.y) < 0.6 && Math.abs(o.x - g.x) < 5 && clear(w, g.x, g.y - 1.5, o.x, o.y - 1)) { g.vx = 0; g.f = Math.sign(o.x - g.x) || g.f; say(w, g, one(['There you are.', 'I was looking for you.', 'We said ten past.'], g.id + w.tick)); g.waitT = 1.2; done(); if (m) { if (w.shift[o.id].off) m.on = OVER; else { m.on = 0; m.t = Math.max(6, w.lv.meets![R.set!].every * 0.6); } } return true; }
  if (S.ph === 0) { if (walk(w, g, S, T.guardWalk * 1.35, 0.3)) { S.ph = 1; S.t = 0; } return true; } const was = S.t; S.t += DT; g.vx = 0; if (Math.floor(S.t / 0.9) !== Math.floor(was / 0.9)) g.f = -g.f;
  if (S.t > 2.4) { done(); S.hunt = true; S.i = 0; g.wary = 1; g.waitT = 0.4; say(w, g, one(['He\u2019s not here.', 'That\u2019s not like him.', 'I don\u2019t like this.'], g.id + w.tick)); fx(w, 'curious', g.x, g.y, 0, g.id); if (m) m.on = OVER; } return true;
}
/** Things he goes off and does by himself at the edge of something: how long it takes, how long till he does it again, and what he says about it on the way and while he's there. */
const AWAY: Partial<Record<Habit, { stay: number; gap: number; off: readonly string[]; on: readonly string[] }>> = {
  smoke: { stay: 9.5, gap: 12, off: ['Back in a minute.', 'I need some air.', 'Just popping out.'], on: [] }, sick: { stay: 7, gap: 10, off: ['Oh no.', 'Excuse me.', 'Not again.'], on: ['I\u2019m fine.', 'I said I\u2019d get the train.', 'It\u2019s the swaying.', 'Never again.'] },
  fish: { stay: 19, gap: 8, off: ['Back to it.', 'They\u2019ll be biting now.'], on: ['Come on.', 'That was one.', 'I can see it.', 'Any minute now.'] }, feed: { stay: 7, gap: 11, off: ['Dinner time.', 'I\u2019ll do the animals.'], on: ['Not the hand.', 'One each.', 'Who\u2019s a good boy?', 'Don\u2019t look at me like that.'] },
};
/** Out to the edge, or up to the window (which he opens, and shuts after himself), do it, and back to his floor. */
function smokes(w: World, g: Guard, S: Shift, R: Rota, A: NonNullable<(typeof AWAY)[Habit]>): boolean {
  const i = R.pane, n = S.n % R.stops.length, q = R.stops[n];
  if (S.ph === 0) { S.t -= DT; if (S.t > 0 || (i !== undefined && boarded(w, i))) return false; S.ph = 1; S.w = 0; g.waitT = 0; if (Math.abs(g.x - q.x) > 2.5) mutter(w, g, one(A.off, g.id + w.tick)); return true; }
  if (S.ph === 1) { if (walk(w, g, q)) { S.ph = 2; S.t = 0; g.f = q.f; const p = i === undefined ? null : w.panes[i]; if (p && p.st === 0 && i !== undefined && !boarded(w, i)) { p.st = 1; p.noted = true; const L = w.lv.panes[i]; fx(w, 'slide', L.x0, (L.y0 + L.y1) / 2); } } return true; }
  const was = S.t, past = (t: number) => was < t && S.t >= t; g.vx = 0; g.f = q.f; S.t += DT; if (A.on.length && past(R.k === 'fish' ? 6 : 4.4)) mutter(w, g, one(A.on, g.id * 3 + S.n));
  if (R.k === 'sick' && (past(0.9) || past(2.8))) fx(w, 'retch', g.x + g.f * 0.6, g.y - 0.8, g.f, g.id); if (R.k === 'fish' && past(14.5)) fx(w, 'reeled', g.x + g.f * 1.4, g.y, 0, g.id);
  if (R.k === 'feed' && w.zoo && past(1.1)) { const k = R.pens![n]; if (w.zoo.fed[k] < 0) mutter(w, g, 'Who\u2019s had the bucket?'); else { w.zoo.snack[k] = A.stay + 1; fx(w, 'fedthem', q.x, q.y - 0.9, q.f, k); } }
  if (S.t < A.stay) return true; const p = i === undefined ? null : w.panes[i], L = i === undefined ? null : w.lv.panes[i]; if (p && L && p.st === 1 && Math.hypot(w.hero.x - (L.x0 + L.x1) / 2, w.hero.y - w.hero.h / 2 - (L.y0 + L.y1) / 2) > 1.2) { p.st = 0; p.noted = false; fx(w, 'slide', L.x0, (L.y0 + L.y1) / 2); } S.ph = 0; S.t = A.gap; S.n++; g.goal ^= 1; return true;
}
/** Up and down with his mother in his ear. */
function natters(w: World, g: Guard, S: Shift): boolean {
  if (S.ph === 1) { S.t -= DT; if (S.t > 0) return false; S.ph = 0; S.t = 15; S.n++; fx(w, 'ringing', g.x, g.y - 1.4, 0, g.id); g.waitT = 0.9; return true; }
  const was = S.t; S.t -= DT; if (Math.floor(S.t / 4.6) !== Math.floor(was / 4.6)) mutter(w, g, one(PHONE, S.t / 4.6 + S.n * 3 + g.id * 5)); if (S.t <= 0) { S.ph = 1; S.t = 9; return false; }
  if (walk(w, g, { x: g.goal ? g.b : g.a, y: g.homeY }, T.guardWalk * 0.85)) { g.goal ^= 1; g.waitT = 0.5; } return true;
}
/** In front of the telly, or asleep. */
function sits(w: World, g: Guard, S: Shift, q: Stop, nap: boolean): boolean {
  if (S.ph === 1) { S.t -= DT; if (S.t > 0) return false; S.ph = 0; S.w = 0; g.waitT = 0; return true; } if (S.ph === 0) { if (walk(w, g, q)) { S.ph = 2; S.t = 0; g.f = q.f; } return true; }
  g.vx = 0; g.f = q.f; S.t += DT; if (!nap) { const r = roomAt(w.lv, q.x, q.y - 0.8); if (r >= 0 && w.blown[r] > 0 && S.t > 4) { S.n = 1; S.t = 0; } return true; } // nothing on, so he nods off
  g.aware = 0; const o = S.t > 5 ? w.guards.find((p) => p !== g && !p.cop && p.st === 'calm' && p.moving && p.stair < 0 && Math.abs(p.y - g.y) < 0.4 && Math.abs(p.x - g.x) < 1.4 && !dozing(w, p)) : undefined; // somebody always does
  if (o) { say(w, o, one(['Wake up.', 'Oi. Up.', 'Are you asleep?'], o.id + w.tick)); o.f = Math.sign(g.x - o.x) || o.f; o.waitT = 1.3; S.ph = 1; S.t = 13; g.waitT = 1.4; mutter(w, g, 'I was resting my eyes.'); } return true;
}
function together(w: World, g: Guard, S: Shift, n: number): boolean {
  const m = w.meets[n], M = w.lv.meets![n], k = M.men.indexOf(g.id); if (m.on === OVER) { if (M.k === 'cards' || S.ph) S.ph = 0; return false; }
  const stand = (q: Stop, r?: number) => { if (S.ph === 1 && at(g, q, 0.5)) { g.vx = 0; g.f = q.f; return true; } S.ph = 0; if (walk(w, g, q, T.guardWalk, r)) { S.ph = 1; S.t = 0; g.f = q.f; } return true; };
  if (M.k === 'chat') return m.on === 0 ? ((S.ph = 0), false) : stand(M.at[k]);
  if (M.k === 'cards') { if (S.ph !== 2) return stand(M.at[k]); const l = w.lv.rota![g.id]!.stops, q = l[S.i]; if (!q) { S.ph = 0; return true; } if (S.t <= 0) { if (walk(w, g, q)) { S.t = 1.8; g.f = q.f; } return true; } S.t -= DT; g.vx = 0; if (S.t < 0.9 && S.t + DT >= 0.9) g.f = -g.f; if (S.t <= 0) S.i++; return true; }
  if (M.k === 'door') { const q = M.at[0], duty = m.n === k; if (duty) return stand(q); if (m.on === 0) { S.ph = 0; return false; } return stand({ ...q, x: clamp(q.x - q.f * 1.1, w.lv.spans[spanOf(w, q.x, q.y)].x0, w.lv.spans[spanOf(w, q.x, q.y)].x1) }); }
  if (m.on === 0) { S.ph = 0; return false; } if (k === 0 && m.on === 1) return stand({ x: M.x, y: M.y, f: g.f }); if (k === 1 && m.on === 1) return false; return stand(M.at[k]);
}
