import { clamp } from './geom';
import { beside } from './besiege';
import { reach, walled, type Breach, type Level } from './level';
import { breakPane, checkWin, clear, down, fx, goTo, killHostage, lightAt, noise, roomAt, say, spanOf, stun, upright, type Guard, type Hostage, type Target, type World } from './sim';
import { bolt, locked } from './kit';
import { brawls } from './police';
import { tempo } from './ease';
import { T } from './tuning';
import { things, whole } from './wreck';
/** Somebody saw something, and they're coming to see that nobody hears about it. The job the other way round: you're in, they're out. */
const DT = 1 / 60;
/** `due`: on the way. `foot`: crossing the street with a ladder. `roof`: along the roof next door. `wait`: at the bottom of it, or the end. `on`: on it. `in`: past all that. `round`: the ladder's gone, so back down and in by the door. `gone`: they've done what they came for. */
type Phase = 'due' | 'foot' | 'roof' | 'wait' | 'on' | 'in' | 'round' | 'gone';
export interface Raider { /** He's here for one person, and leaves you to the others. */ set: boolean; way: number; ph: Phase; t: number; /** Which room he's looking in, and whether he's been to the far end of it. */ room: number; leg: number; /** How sure he is that's who he's after. */ eye: number }
/** A ladder, or a plank: still being carried, going up, up, or on the floor. `x`, `y`: where it is while it's not up. `by`: who's got it. */
export interface Rig { st: 0 | 1 | 2 | 3; t: number; by: number; x: number; y: number; here: boolean }
export interface SiegeS {
  /** Seconds till the next lot, and how many lots have come. */ t: number; n: number; men: Raider[]; rigs: Rig[]; vans: { side: number; t: number; n: number }[]; /** When each room was last looked in. */ looked: number[];
  /** Where they last saw who they're after. */ known: { x: number; y: number; t: number } | null; hits: number; sore: number;
  /** You've told them to stop where they are, and where that is; or where they last saw you. */ stay: boolean; den: { x: number; y: number }; /** Too late. */ lost: boolean; /** The police got here first. */ safe: boolean; /** Doors nobody's ever going to bolt again. */ off: number[]; moaned: number; /** How many you've tipped off a ladder. */ fell: number;
}
export const siege0 = (l: Level): SiegeS | null => l.siege ? { t: l.siege.quiet, n: 0, men: l.guards.map((_, i) => { const lot = l.siege!.waves.find((q) => q.some((o) => o.men.includes(i))), p = lot?.find((q) => q.men.includes(i)), all = lot?.flatMap((q) => q.men) ?? []; return { set: all.length > 1 && all[all.length - 1] === i, /* one in every lot */ way: p ? p.way : 0, ph: 'due', t: 0, room: -1, leg: 0, eye: 0 }; }), rigs: l.siege.ways.map((q) => ({ st: 0, t: 0, by: -1, x: q.x0, y: q.y0, here: false })), vans: [], looked: l.rooms.map(() => -9999), known: null, hits: 0, sore: 0, stay: false, den: { ...l.siege.at }, lost: false, safe: false, off: [], moaned: -9999, fell: 0 } : null;
export const siege1 = (s: SiegeS | null): SiegeS | null => s && { ...s, men: s.men.map((q) => ({ ...q })), rigs: s.rigs.map((q) => ({ ...q })), vans: s.vans.map((q) => ({ ...q })), looked: s.looked.slice(), known: s.known && { ...s.known }, den: { ...s.den }, off: s.off.slice() };
/** Did what he came to do, and went home. */
export const fled = (w: World, g: Guard) => w.siege?.men[g.id]?.ph === 'gone';
/** They've done it, or the police are here and they aren't going to: either way, they're off. */
const over = (s: SiegeS) => s.lost || s.safe;
/** Nobody's here yet. */
export const early = (w: World) => !!w.siege && w.siege.n === 0;
/** Somebody's life depends on you still being here. */
export const needed = (w: World) => !!w.siege && !over(w.siege) && !w.cleared && w.hostages[0].st !== 'dead';
/** Still to come. */
export const coming = (w: World) => (w.siege && !over(w.siege) ? w.lv.siege!.waves.length - w.siege.n : 0);
/** Which ways in they're using, this minute. */
export const live = (w: World): number[] => (w.siege && !w.siege.safe ? w.lv.siege!.ways.map((_, i) => i).filter((i) => w.guards.some((g) => { const r = w.siege!.men[g.id]; return !!r && r.way === i && (r.ph === 'due' ? r.t < 0 : upright(g) && (r.ph === 'foot' || r.ph === 'roof' || r.ph === 'wait' || r.ph === 'on' || (r.ph === 'in' && roomAt(w.lv, g.x, g.y - 0.8) < 0))); })) : []);
const free4 = (g: Guard) => g.st === 'calm' || g.st === 'curious' || g.st === 'search' || g.st === 'fight';
const sober = (g: Guard) => free4(g) && g.mind <= 0 && !g.risen;
/** Which roof next door he's on, if he's on one. */
const nextDoor = (l: Level, g: { x: number; y: number }): number => { for (const s of [-1, 1]) { const n = beside(l, s); if (n && Math.abs(g.y - n.y0) < 0.4 && g.x > n.x0 - 0.5 && g.x < n.x1 + 0.5) return s; } return 0; };

/** Whoever's coming next, coming. */
export function stepSiege(w: World) {
  const s = w.siege, S = w.lv.siege; if (!s || !S || w.over) return; for (const v of s.vans) v.t += DT; if (s.sore > 0) s.sore -= DT; const q = w.hostages[0], h = w.hero;
  if (q.st === 'dead' && w.dying?.k !== 'hostage' && !s.lost) { s.lost = true; fx(w, 'gotthem', q.x, q.y - 1); for (const r of s.men) if (r.ph === 'due') r.ph = 'gone'; checkWin(w); }
  if (!over(s) && !w.cleared && s.n && w.cops?.in) { // in the nick of time
    s.safe = true; for (const r of s.men) if (r.ph === 'due') r.ph = 'gone'; fx(w, 'rescued', q.x, q.y - 1, 0, q.id); const g = w.guards.find((o) => s.men[o.id] && s.men[o.id].ph !== 'gone' && sober(o)); if (g) say(w, g, ['Police! Out!', 'That\u2019s the police. Go!', 'Leave it. Leave it!'][(g.id + w.tick) % 3]); checkWin(w);
  }
  const up = w.guards.some((g) => s.men[g.id] && s.men[g.id].ph !== 'due' && !fled(w, g) && !down(g) && !g.risen), due = s.men.some((r) => r.ph === 'due' && r.t < 0);
  if (!over(s) && h.st !== 'dead' && s.n < S.waves.length && !w.plan) { s.t -= DT; if (s.n && !up && !due) s.t = Math.min(s.t, T_REST); if (s.t <= 0) { land(w, s, s.n++); s.t = 20; } }
  for (const g of w.guards) { const r = s.men[g.id]; if (r && r.ph === 'due' && r.t < 0 && (r.t += DT) >= 0) enter(w, g, r); }
  s.rigs.forEach((o, i) => {
    const p = S.ways[i], b = o.by >= 0 ? w.guards[o.by] : null, r = b && s.men[b.id]; if (o.st === 3) { o.t += DT; return; }
    if (b && r) { if (!sober(b) || b.st === 'fight' || !['foot', 'roof', 'wait'].includes(r.ph) || r.way !== i) { o.by = -1; if (o.st === 1) { o.st = 0; o.t = 0; } fx(w, 'ladderdown', b.x, b.y - 0.2, 0, i); } else if (o.st === 0) { o.x = b.x; o.y = b.y; } }
    if (o.st === 1 && b && (o.t += DT / 1.3) >= 1) { o.st = 2; o.t = 0; o.by = -1; fx(w, 'propped', p.x1, p.y1, 0, i); noise(w, p.x1, p.y1, 7, 'thud', b.id); }
  });
}
const T_REST = 6;
/** They're here. Round one side or both. */
function land(w: World, s: SiegeS, n: number) {
  const S = w.lv.siege!, party = S.waves[n];
  for (const p of party) {
    const b = S.ways[p.way], o = s.rigs[p.way]; if (o.st === 3) s.rigs[p.way] = { st: 0, t: 0, by: -1, x: b.x0, y: b.y0, here: false }; const roof = b.k === 'plank'; let wait = 0.5; if (!roof) { const had = s.vans.filter((v) => v.side === b.side).length; if (had < 2) { s.vans = [...s.vans, { side: b.side, t: 0, n: had }]; wait = 2.4; fx(w, 'van', b.x0, 0, b.side); } }
    p.men.forEach((id, i) => { const r = s.men[id]; if (r.ph === 'due') { r.way = p.way; r.t = -(wait + i * 0.65); } });
  }
  fx(w, 'raid', w.hero.x, w.hero.y, n); s.known = null; const c = w.cops; if (!n && c && !c.in && c.eta <= 0) { c.eta = ((20 * (S.waves.length - 1) + T.hold) / tempo(w).clock) * (w.titles.includes('badge') ? 0.5 : 1) * (w.titles.includes('outlaw') ? 2 : 1); fx(w, 'called', w.hero.x, w.hero.y, c.eta); } // the first thing anybody would do
}
/** Out of the back of the van, or along next door's roof. */
function enter(w: World, g: Guard, r: Raider) {
  const s = w.siege!, b = w.lv.siege!.ways[r.way], n = beside(w.lv, b.side), edge = b.side < 0 ? n.x1 : n.x0, roof = b.k === 'plank', x = roof ? edge + b.side * Math.min(9, n.x1 - n.x0 - 0.6) : edge - b.side * 0.35, y = roof ? n.y0 : 0, o = s.rigs[r.way];
  Object.assign(g, { st: 'calm', x, y, px: x, py: y, top: y, f: -b.side, wary: 1, a: x, b: x, homeY: y, waitT: 0, vx: 0, vy: 0, job: 'none' }); r.t = 0; r.ph = b.k === 'door' ? 'in' : roof ? 'roof' : 'foot'; if (b.k !== 'door' && o.st === 0 && o.by < 0 && !o.here) { o.by = g.id; o.here = true; o.x = x; o.y = y; }
  if (r.set) say(w, g, `${['I\u2019ll find', 'I\u2019ll get', 'Leave me'][g.id % 3]} the ${w.lv.siege!.who}.`); else if (!w.guards.some((q) => q !== g && s.men[q.id] && s.men[q.id].way === r.way && s.men[q.id].ph !== 'due' && upright(q))) say(w, g, (b.k === 'door' ? ['In and out.', 'Two minutes.', 'Find them.', 'Nobody talks.'] : ['Up there.', 'Mind the glass.', 'Hold it steady.', 'After you.'])[(g.id + w.tick) % 4]);
}
/** Where he is on it, from nought to one, and then through the window. */
const at = (b: Breach, t: number): [number, number] => (t < 1 ? [b.x0 + (b.x1 - b.x0) * t, b.y0 + (b.y1 - b.y0) * t] : (() => { const k = Math.min(1, t - 1); return [b.x1 + (b.in.x - b.x1) * k, b.y1 + (b.in.y - b.y1) * Math.min(1, k * 1.6)] as [number, number]; })());
/** Halfway there, and not to be put off. */
export const busy = (w: World, g: Guard) => { const p = w.siege?.men[g.id]?.ph; return p === 'on' || p === 'roof' || p === 'wait' || p === 'round'; };
/** Shots, shouting, glass: somebody else's problem. He's looking for somebody. */
export const deaf = (w: World, g: Guard, what: string, x: number, y: number) => { const r = w.siege?.men[g.id]; return !!r && r.set && !over(w.siege!) && r.ph === 'in' && DIN.has(what) && Math.hypot(x - g.x, (y - g.y) * 1.5) > 6; };
const DIN = new Set(['shot', 'thud', 'scuffle', 'glass', 'shout', 'smash', 'crash', 'door', 'burst', 'call', 'radio', 'camera', 'land', 'run']);
/** Holding on with both hands. True while that's all he's doing. */
export function raid(w: World, g: Guard): boolean {
  const s = w.siege, r = s?.men[g.id]; if (!s || !r) return false; const l = w.lv.siege!, b = l.ways[r.way], o = s.rigs[r.way];
  if (!sober(g)) { if (r.ph !== 'due' && r.ph !== 'gone') { r.ph = 'in'; r.room = -1; } r.eye = 0; return false; }
  const side = r.ph === 'on' ? 0 : nextDoor(w.lv, g); if (side && r.ph !== 'in' && (g.st === 'search' || g.st === 'curious')) Object.assign(g, { st: 'calm', job: 'none', aware: 0, waitT: 0 }); if (side) { const n = beside(w.lv, side); g.x = clamp(g.x, n.x0 + 0.35, n.x1 - 0.35); } // he can see where the roof stops
  if (r.ph !== 'on') return false; const len = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), [ex, ey] = at(b, r.t); if (o.st === 3 || Math.hypot(g.x - ex, g.y - ey) > 0.8) { r.ph = 'in'; r.room = -1; return false; }
  g.seen = false; g.aimT = 0; g.vx = g.vy = 0; g.moving = true; g.f = -b.side;
  if (r.t < 1) { const p = w.guards.some((q) => q !== g && s.men[q.id]?.ph === 'on' && s.men[q.id].way === r.way && s.men[q.id].t > r.t && s.men[q.id].t - r.t < 0.9 / len); if (p) g.moving = false; else r.t = Math.min(1, r.t + ((b.k === 'ladder' ? 1.7 : 2.1) * DT) / len); if (r.t >= 1) g.t = 0; }
  else {
    const shut = b.pane !== undefined && w.panes[b.pane].st === 0; if (shut) { g.moving = false; const hard = w.city.includes('boards'); g.t += DT; if (hard && w.tick % 30 === 0) { fx(w, 'banged', b.x1, b.y1 - 1, -b.side, g.id); noise(w, b.x1, b.y1, 8, 'thud', g.id); } if (g.t > (hard ? 2.2 : 0.45)) { const p = w.lv.panes[b.pane!]; breakPane(w, b.pane!, (p.x0 + p.x1) / 2, p.y1 - 1.1, -b.side * 5, 0); w.stats.glass--; } /* that one's not on you */ } // he's not stopping to look for the catch
    else r.t += DT / 0.45;
  }
  [g.x, g.y] = at(b, r.t); g.top = g.y; if (r.t < 2) return true; r.ph = 'in'; r.t = 0; r.room = -1; g.st = 'calm'; g.job = 'none'; g.x = b.in.x; g.y = g.top = b.in.y; fx(w, 'land', g.x, g.y, 3); return true;
}
/** Is that a room anybody could be in, and can he get to it? */
const rooms = (w: World, g: Guard) => { const to = reach(w.lv, g.x, w.lv.spans[spanOf(w, g.x, g.y)].y); return w.lv.rooms.map((q, i) => ({ q, i, s: spanOf(w, (q.x0 + q.x1) / 2, q.y1) })).filter(({ q, s }) => walled(q) && q.x1 - q.x0 > 1.6 && Math.abs(w.lv.spans[s].y - q.y1) < 0.2 && to.has(s)); };
function choose(w: World, g: Guard, r: Raider) {
  const s = w.siege!, home = roomAt(w.lv, w.lv.siege!.at.x, w.lv.siege!.at.y - 0.8); let best = -1, bc = 1e9;
  for (const { q, i } of rooms(w, g)) { const c = Math.abs((q.x0 + q.x1) / 2 - g.x) + Math.abs(q.y1 - g.y) * 2.4 + Math.max(0, 70 - (w.tick - s.looked[i]) / 60) + (w.guards.some((o) => o !== g && upright(o) && s.men[o.id]?.room === i && s.men[o.id].ph === 'in') ? 26 : 0) - (i === home && s.looked[i] < 0 ? 60 : 0); if (c < bc) { bc = c; best = i; } }
  r.room = best; r.t = 0; r.leg = 0;
}
/** One end of a room to the other. */
function ends(w: World, i: number, x: number): [number, number, number] { const q = w.lv.rooms[i], s = w.lv.spans[spanOf(w, (q.x0 + q.x1) / 2, q.y1)], lo = Math.max(q.x0, s.x0) + 0.8, hi = Math.min(q.x1, s.x1) - 0.8; return lo > hi ? [(lo + hi) / 2, (lo + hi) / 2, q.y1] : Math.abs(x - lo) < Math.abs(x - hi) ? [lo, hi, q.y1] : [hi, lo, q.y1]; }
/** What he does while nothing's bothering him. True if it's any of our business. */
export function prowl(w: World, g: Guard): boolean {
  const s = w.siege, r = s?.men[g.id]; if (!s || !r || !sober(g)) return false; const S = w.lv.siege!, b = S.ways[r.way], o = s.rigs[r.way], side = nextDoor(w.lv, g); r.t += DT; g.a = g.b = g.x; g.homeY = g.y;
  if (side && (r.ph === 'in' || r.ph === 'foot')) r.ph = b.k === 'plank' && b.side === side && o.st !== 3 && !over(s) ? 'roof' : 'round'; if (!side && (r.ph === 'roof' || r.ph === 'round')) r.ph = 'in'; if (o.st === 3 && (r.ph === 'foot' || r.ph === 'wait' || r.ph === 'roof')) r.ph = side ? 'round' : 'in'; if (over(s) && (r.ph === 'foot' || r.ph === 'wait')) r.ph = side ? 'round' : 'in';
  if (r.ph === 'round') { if (r.leg !== 9) { r.leg = 9; r.t = 0; } const n = beside(w.lv, side), far = side < 0 ? n.x0 + 0.5 : n.x1 - 0.5; if (Math.abs(g.x - far) > 0.25 && r.t < 4.5) { g.f = Math.sign(far - g.x); g.vx = g.f * 3.6; g.moving = true; return true; } g.st = 'away'; g.y = g.py = 900; if (over(s)) { r.ph = 'gone'; checkWin(w); return true; } const door = S.ways.findIndex((q) => q.k === 'door' && q.side === side), way = door >= 0 ? door : S.ways.findIndex((q) => q.k === 'door'); r.way = way; r.ph = 'due'; r.t = -5; return true; }
  if (r.ph === 'foot' || r.ph === 'roof') {
    if (o.by < 0 && o.st === 0) { const d = o.x - g.x; if (Math.abs(d) < 0.35) { o.by = g.id; o.here = true; fx(w, 'pickup', g.x, g.y - 0.4, 0, g.id); } else { g.f = Math.sign(d); g.vx = g.f * 2.8; g.moving = true; return true; } }
    const n = w.guards.filter((q) => q !== g && s.men[q.id]?.way === r.way && s.men[q.id].ph === 'wait' && upright(q)).length, to = b.x0 + b.side * (o.by === g.id ? 0.05 : 0.55 + n * 0.5), d = to - g.x; if (Math.abs(d) < 0.15) { g.vx = 0; r.ph = 'wait'; r.t = 0; g.f = -b.side; return true; }
    if (r.ph === 'foot') { goTo(w, g, to, 0, 2.7, 0.1); return true; } g.f = Math.sign(d); g.vx = g.f * 3; g.moving = true; return true;
  }
  if (r.ph === 'wait') {
    g.vx = 0; g.f = -b.side; if (o.st === 0) { if (o.by === g.id) { o.st = 1; o.t = 0; fx(w, 'ladderup', b.x0, b.y0, 0, r.way); } else if (o.by < 0) r.ph = side ? 'roof' : 'foot'; return true; }
    if (o.st === 2 && r.t > 0.3) { const first = w.guards.every((q) => q === g || s.men[q.id]?.way !== r.way || !upright(q) || (s.men[q.id].ph === 'on' ? s.men[q.id].t > 0.42 : s.men[q.id].ph !== 'wait' || Math.abs(q.x - b.x0) >= Math.abs(g.x - b.x0) - 0.01)); if (first && Math.abs(g.x - b.x0) > 0.12) { g.f = Math.sign(b.x0 - g.x); g.vx = g.f * 1.6; g.moving = true; return true; } if (first) { r.ph = 'on'; r.t = 0; g.x = b.x0; g.y = b.y0; } } return true;
  }
  if (r.ph !== 'in') return false;
  if (over(s)) { home(w, g, r); return true; }
  if (g.waitT > 0) { g.waitT -= DT; g.vx = 0; return true; } if (r.room < 0 || r.t > 16) { choose(w, g, r); if (r.room < 0) return false; }
  const here = roomAt(w.lv, g.x, g.y - 0.8), [near, far, y] = ends(w, r.room, g.x);
  if (here === r.room && !w.lights[here] && w.blown[here] <= 0 && !w.city.includes('torch') && r.leg < 1) { r.leg = 1; const q = w.lv.rooms[here]; Object.assign(g, { st: 'curious', job: 'light', jobId: here, tx: q.sw, ty: q.y1, delay: 0.35, t: 0, urge: 0 }); say(w, g, ['Can\u2019t see a thing.', 'Where\u2019s the light?', 'Hello?'][(g.id + w.tick) % 3]); return true; }
  const to = r.leg < 2 ? near : g.ty; if (r.leg < 2 && Math.abs(g.x - near) < 1 && Math.abs(g.y - y) < 0.5) { r.leg = 2; g.ty = far; } if (goTo(w, g, r.leg < 2 ? to : g.ty, y, PACE, 0.25) && Math.abs(g.y - y) < 0.5 && r.leg >= 2) { s.looked[r.room] = w.tick; r.room = -1; g.waitT = 0.5; if ((g.id + w.tick) % 3 === 0) say(w, g, ['Clear.', 'Not in here.', 'Nobody.', 'Try next door.'][(g.id + Math.floor(w.tick / 3)) % 4]); }
  return true;
}
const PACE = 1.9;
/** Out by the nearest door and off up the street; not the one the police are coming in by, if there's another. */
function home(w: World, g: Guard, r: Raider) {
  const law = w.siege!.safe && w.lv.police ? Math.sign(w.lv.police.x - (w.lv.building.x0 + w.lv.building.x1) / 2) : 0, d = w.lv.siege!.ways.filter((q) => q.k === 'door').sort((p, q) => Math.abs(p.x0 - g.x) + (p.side === law ? 99 : 0) - Math.abs(q.x0 - g.x) - (q.side === law ? 99 : 0))[0], n = beside(w.lv, d.side), out = d.side < 0 ? n.x1 + 0.4 : n.x0 - 0.4; if (goTo(w, g, out, 0, w.siege!.safe ? 4.4 : 3.3, 0.3) && Math.abs(g.y) < 0.5 && Math.abs(g.x - out) < 0.6) { r.ph = 'gone'; g.st = 'away'; g.y = g.py = 900; checkWin(w); }
}
/** Something big enough to get down behind. */
export function behind(w: World, x: number, y: number, R = 0.35): { x: number; y: number } | null {
  let b: { x: number; y: number } | null = null, bd = R; for (const t of things(w.lv)) { if (t.k === 'lamp' || t.y1 < t.y - 0.3 || t.x1 - t.x0 < 0.85 || t.y1 - t.y0 < 0.75 || Math.abs(t.y - y) > 0.3 || !whole(w, t)) continue; const d = Math.max(0, Math.abs(t.x - x) - 0.15); if (d < bd) { bd = d; b = { x: t.x, y: t.y }; } } return b;
}
/** Can he see who he's after? Crouched behind something, only from right on top of them. */
function sights(w: World, g: Guard, q: Hostage, r: Raider): boolean {
  const dx = q.x - g.x, dy = q.y - g.y, d = Math.hypot(dx, dy), l = lightAt(w, q.x, q.y); if (d > 10 || (dx * g.f < 0 && d > 0.9 && r.eye < 1) || Math.abs(dy) > 3.6) return false;
  const hid = q.hide && !q.moving, far = (l === 'lit' ? 9.5 : l === 'dim' ? 4.8 : 1.7) * (hid ? (behind(w, q.x, q.y) ? 0.16 : 0.6) : 1) * (r.eye >= 1 ? 1.5 : 1); return d < far && clear(w, g.x, g.y - 1.5, q.x, q.y - (hid ? 0.55 : 1.1));
}
/** He's after somebody else. True if that's who he's dealing with. */
export function beset(w: World, g: Guard, you: number): boolean {
  const s = w.siege, r = s?.men[g.id], q = w.hostages[0]; if (s?.safe && r && sober(g) && g.stair < 0 && (r.ph === 'in' || r.ph === 'foot' || r.ph === 'wait') && !nextDoor(w.lv, g)) { r.ph = 'in'; // he'd sooner be somewhere else, unless you're stood in his way
    const h = w.hero, dx = h.x - g.x; if (you === 2 && Math.abs(dx) < 1.6 && Math.abs(h.y - g.y) < 0.8 && dx * g.f > 0) return false; Object.assign(g, { st: 'search', job: 'none', urge: 0, delay: 0, t: 0, aimT: 0, wary: 1 }); g.vx = 0; home(w, g, r); return true;
  }
  if (!s || !r || s.lost || !sober(g) || g.stair >= 0 || r.ph === 'due' || q.st !== 'free' || w.cleared) return false; const d = Math.hypot(q.x - g.x, q.y - g.y);
  if ((you > 0 || g.st === 'fight' && r.eye < 1) && Math.hypot(w.hero.x - g.x, w.hero.y - g.y) < d + 1.5) { r.eye = Math.max(0, r.eye - DT); return false; }
  if (!sights(w, g, q, r)) { r.eye = Math.max(0, r.eye - DT * 0.7); return false; }
  if (r.eye < 1) { r.eye += DT / 0.55; if (r.eye < 1) return false; r.eye = 1; if (!s.known || w.tick - s.known.t > 240) { say(w, g, ['There! That\u2019s them.', 'Found them!', 'In here!', 'That\u2019s the one.'][(g.id + w.tick) % 4]); fx(w, 'found', q.x, q.y - 1.9, 0, g.id); g.cd = Math.max(g.cd, 0.8); } }
  if (r.eye < 1.4) r.eye = 1.4; if (!s.known || w.tick - s.known.t > 60) { noise(w, g.x, g.y, 6, 'shout', g.id); for (const o of w.guards) { const p = s.men[o.id]; if (o !== g && p?.ph === 'in' && sober(o) && o.st !== 'fight' && o.stair < 0 && Math.hypot(o.x - q.x, (o.y - q.y) * 1.5) < 16) Object.assign(o, { st: 'search', job: 'none', urge: 1, t: 0, delay: 0.4, tx: q.x, ty: q.y, wary: 1 }); } } s.known = { x: q.x, y: q.y, t: w.tick };
  if (s.sore > 0) { // that's that, then. Is it?
    g.aimT = 0; g.st = 'search'; const f = Math.sign(q.x - g.x) || g.f, near = !w.guards.some((o) => o !== g && upright(o) && s.men[o.id]?.ph === 'in' && Math.abs(o.y - q.y) < 0.6 && Math.abs(o.x - q.x) < d); g.f = f; g.vx = near && d > 1.1 && g.stair < 0 ? f * 1.5 : 0; g.moving = g.vx !== 0; g.tx = q.x; g.ty = q.y; g.t = 0; g.cd = Math.max(g.cd, 0.5);
    if (near && s.sore > DOWN - DT * 1.5) say(w, g, ['Got them.', 'Job done.', 'That\u2019s that.'][(g.id + w.tick) % 3]); else if (near && s.sore < 0.7 && s.sore > 0.7 - DT * 1.5) say(w, g, ['Still breathing!', 'Hang on. Still moving.', 'Not dead!'][(g.id + w.tick) % 3]); return true;
  }
  brawls(w, g, q.x, q.y, q.hide ? 0.5 : 0.95, d, () => wound(w, q, g.f)); return true;
}
/** How long they lie there after the first one. */
const DOWN = 3.2;
/** Once puts them on the floor. Twice is what they came for. */
export function wound(w: World, q: Hostage, dir: number) {
  const s = w.siege; if (!s) return killHostage(w, q); if (s.sore > 0 || q.st === 'dead') return; s.hits++; s.sore = DOWN; if (s.hits > 1) return killHostage(w, q); fx(w, 'winged', q.x, q.y - 1, dir, q.id); q.vx = 0; q.hide = false;
}
const mine = (w: World, q: Hostage) => w.guards.filter((g) => w.siege!.men[g.id] && upright(g) && g.st !== 'yield' && g.st !== 'stun' && g.mind <= 0 && !g.risen && w.siege!.men[g.id].ph === 'in' && Math.abs(g.y - q.y) < 0.8 && Math.abs(g.x - q.x) < 7 && clear(w, q.x, q.y - 0.8, g.x, g.y - 0.9)).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0];
/** Does as you say, within reason. True while there's anything to be frightened of. */
export function obeys(w: World, q: Hostage): boolean {
  const s = w.siege, h = w.hero; if (!s || s.lost || w.cleared) return false; if (s.safe) { q.vx = 0; q.moving = false; if (!mine(w, q)) q.hide = false; return true; } if (s.sore > 0) { q.vx = 0; q.moving = false; q.hide = false; return true; } const run = s.hits ? 2.9 : 3.9, g = mine(w, q), in0 = roomAt(w.lv, h.x, h.y - 0.8) >= 0, same = spanOf(w, h.x, h.y);
  if (!s.stay && h.st === 'ground' && in0 && Math.abs(w.lv.spans[same].y - h.y) < 0.2) s.den = { x: h.x, y: h.y }; else if (!s.stay && !in0 && h.st === 'ground' && !s.lost && Math.hypot(h.x - q.x, h.y - q.y) < 9 && w.tick - s.moaned > 1200) { s.moaned = w.tick; fx(w, 'refuse', q.x, q.y - 1.7, 0, q.id); }
  if (g && s.men[g.id].eye >= 1) { // run for it, away from him, as far as there is to run
    const f = Math.sign(q.x - g.x) || 1, sp = w.lv.spans[spanOf(w, q.x, q.y)], x = clamp(q.x + f * 5, sp.x0 + 0.4, sp.x1 - 0.4), stop = w.lv.doors.some((d, i) => locked(w, i) && Math.abs(d.y - q.y) < 0.4 && (d.x - q.x) * f > 0 && (d.x - q.x) * f < 0.7); q.hide = false; if (!stop && Math.abs(x - q.x) > 0.3) goTo(w, q, x, q.y, run * 1.1, 0.2); else { q.f = -f; q.hide = true; } return true;
  }
  const d = Math.hypot(s.den.x - q.x, s.den.y - q.y);
  if (g && Math.abs(g.x - q.x) < 6) { q.hide = true; q.vx = 0; if (!s.stay || d < 0.4) return true; } // down, and quiet
  if (s.stay) { if (goTo(w, q, s.den.x, s.den.y, run, 0.12) && Math.abs(q.y - s.den.y) < 0.5) { q.hide = true; if (g) q.f = Math.sign(g.x - q.x) || q.f; } else q.hide = false; return true; }
  if (d > 1.5 || Math.abs(s.den.y - q.y) > 0.6) { q.hide = false; goTo(w, q, s.den.x, s.den.y, run, 1.1); } else { q.hide = false; q.f = Math.sign(h.x - q.x) || q.f; } return true;
}
/** Buttons for all that. */
export function orders(w: World): Target[] {
  const s = w.siege, out: Target[] = [], h = w.hero, q = w.hostages[0]; if (!s || h.st !== 'ground' || h.giant > 0 || h.tiny > 0) return out;
  if (!over(s) && !w.cleared && q.st === 'free' && s.sore <= 0 && !(s.known && w.tick - s.known.t < 90) && q.stair < 0 && Math.abs(q.y - h.y) < 0.6 && Math.abs(q.x - h.x) < 1.6) out.push({ kind: 'escort', id: 0, x: q.x, y: q.y - 2.35, label: s.stay ? 'Come with me' : behind(w, q.x, q.y, 3) ? 'Hide' : 'Stay here' });
  w.lv.siege!.ways.forEach((b, i) => { const o = s.rigs[i]; if (b.k === 'door' || o.st !== 2) return; if (Math.abs(b.in.y - h.y) < 0.6 && Math.abs(b.x1 - h.x) < 1.7) out.push({ kind: 'shove', id: i, x: b.x1, y: b.y1 - 0.6, label: 'Push it off' }); else if (Math.abs(b.y0 - h.y) < 0.6 && Math.abs(b.x0 - h.x) < 1.3) out.push({ kind: 'shove', id: i, x: b.x0, y: b.y0 - 1.9, label: b.k === 'ladder' ? 'Pull it down' : 'Kick it off' }); });
  if (!w.cleared && !over(s)) w.lv.doors.forEach((d, i) => { if (Math.abs(d.y - h.y) < 0.5 && Math.abs(d.x - h.x) < 1.3 && Math.abs(d.x - h.x) > 0.39 && !locked(w, i) && !s.off.includes(i) && !w.guards.some((g) => g.st !== 'away' && Math.abs(g.x - d.x) < 0.5 && Math.abs(g.y - d.y) < 1) && !(Math.abs(q.x - d.x) < 0.45 && Math.abs(q.y - d.y) < 1 && q.st === 'free')) out.push({ kind: 'bolt', id: i, x: d.x, y: d.y - 2.05, label: 'Bolt' }); });
  return out;
}
export function order(w: World, kind: 'escort' | 'shove' | 'bolt' | 'ready', id: number) {
  const s = w.siege!, q = w.hostages[0], h = w.hero;
  if (kind === 'ready') { if (!s.n) s.t = Math.min(s.t, 0.4); return; }
  if (kind === 'bolt') { bolt(w, id); return; }
  if (kind === 'escort') { s.stay = !s.stay; s.den = s.stay ? behind(w, q.x, q.y, 3) ?? { x: q.x, y: q.y } : { x: h.x, y: h.y }; h.f = Math.sign(q.x - h.x) || h.f; fx(w, s.stay ? 'told' : 'comeon', q.x, q.y - 1.7, 0, q.id); return; }
  const b = w.lv.siege!.ways[id]; h.f = Math.sign(b.x1 - h.x) || h.f; h.push = 1; topple(w, id); noise(w, b.x0, b.y0, 9, 'thud');
}
/** Over it goes, and whoever's on it. */
export function topple(w: World, i: number) {
  const s = w.siege!, b = w.lv.siege!.ways[i], o = s.rigs[i]; if (o.st !== 2 && o.st !== 1) return; o.st = 3; o.t = 0; o.by = -1; fx(w, 'toppled', b.x1, b.y1, b.side, i);
  for (const g of w.guards) { const r = s.men[g.id]; if (r?.ph !== 'on' || r.way !== i || !upright(g)) continue; r.ph = 'in'; r.room = -1; if (r.t >= 1.35) continue; g.top = g.y; s.fell++; stun(g, 1.4); g.vx = b.side * (b.k === 'ladder' ? 2.2 : 0); g.vy = 0; say(w, g, ['Whoa!', 'No, no, no\u2014', 'Hold it!'][g.id % 3]); }
}
