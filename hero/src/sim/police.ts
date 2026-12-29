import { craft, SQUAD, type Level } from './level';
import { segBox, clamp } from './geom';
import type { Band } from './rep';
import { tempo } from './ease';
import { steady, swing } from './rep';
import { T } from './tuning';
import { HOVER, overhead } from './place';
import { drove } from './courier';
import { early, fled } from './siege';
import { called, sent } from './hit';
import { clean, recruit, route, spanOf, free, offStairs, floored, checkWin, clear, dazed, DT, fx, goTo, lose, noise, roomAt, say, sees, shoot, stun, upright, veiled, type Guard, type World, reloads, steadies } from './sim';

/** The police, for one call. `eta` counts down to them coming in; `trust` and `heat` are what they've made of you tonight. */
export interface Cops { here: boolean; in: boolean; eta: number; trust: number; heat: 0 | 1 | 2; cuff: number; touch: boolean; nicked: boolean; shot: boolean; clear: boolean; /** Counts down to the helicopter with more of them, once you've dealt with the last lot; where it lets them down. */ more: number; ax: number; ay: number; /** How long you've been somewhere they can't follow. */ lost: number }
export const cops0 = (lv: Level): Cops | null => (lv.police ? { here: lv.police.here, in: false, eta: 0, trust: 0, heat: 0, cuff: 0, touch: false, nicked: false, shot: false, clear: false, more: 0, ax: lv.police.x, ay: 0, lost: 0 } : null);
/** Where the squad stands: by the car, facing the front door. */
export const posts = (lv: Level) => { const p = lv.police; if (!p) return []; const f = Math.sign((lv.building.x0 + lv.building.x1) / 2 - p.x) || 1; return Array.from({ length: SQUAD }, (_, i) => ({ x: p.x + (p.air ? 0 : f * i * 0.85), y: 0, f, a: p.x, b: p.x, wait: 9, kind: 'gun' as const })); };

/** How they treat you right now: -2 shoot, -1 arrest, 0 undecided, 1 look away, 2 salute. Unless you're feared or have hurt one of them, what they see you do counts. */
export function mood(w: World): Band {
  const c = w.cops; if (!c) return 0; if (w.rep <= -2 || c.heat === 2 || w.titles.includes('copkiller')) return -2;
  const m = clamp(w.rep + c.trust, -2, 2); return (c.heat || w.titles.includes('outlaw') ? Math.min(m, -1) : m) as Band;
}
const LINES: Record<Band, string[]> = { [-2]: ['Open fire!', 'It\u2019s him! Shoot!'], [-1]: ['Stop! Police!', 'You\u2019re under arrest!'], 0: ['Who\u2019s that?', 'Whose side is he on?'], 1: ['Never saw you.', 'Go on. Quick.'], 2: ['Good to see you.', 'All yours.'] };
export const officers = (w: World) => w.guards.filter((g) => g.cop && upright(g));
const watching = (w: World, x: number, y: number) => officers(w).some((g) => g.st !== 'stun' && Math.hypot(g.x - x, g.y - y) < 13 && clear(w, g.x, g.y - 1.5, x, y - 0.8));
/** They saw that. Good deeds win over the undecided; a killing loses them. */
export function witness(w: World, x: number, y: number, good: boolean) { const c = w.cops; if (!c || !watching(w, x, y)) return; const m = mood(w); c.trust = clamp(c.trust + (good ? 1 : -1), -1, 1); if (mood(w) !== m) fx(w, 'mood', x, y - 2, mood(w)); }
/** You hurt one of theirs. */
export function anger(w: World, n: 1 | 2) { const c = w.cops; if (!c || c.heat >= n) return; c.heat = n; fx(w, 'mood', w.hero.x, w.hero.y - 2, mood(w)); }

const LOUD = new Set(['shot', 'smash', 'blast']);
/** Loud enough for the street. If they're outside they come straight in; if not, somebody rings them. */
export function alarm(w: World, r: number, what: string) {
  if (r >= 12 && LOUD.has(what) && !w.over && !early(w)) called(w); const c = w.cops; if (!c || c.in || c.eta > 0 || w.over || r < 12 || !LOUD.has(what) || early(w)) return; // nothing to tell them yet
  if (c.here) { c.eta = 1.2; const g = officers(w)[0]; if (g) say(w, g, 'Go, go, go!'); fx(w, 'storm', g?.x ?? 0, 0); }
  else { c.eta = T.police * tempo(w).wait * (w.titles.includes('badge') ? 0.5 : 1) * (w.titles.includes('outlaw') ? 2 : 1); fx(w, 'called', w.hero.x, w.hero.y, c.eta); }
}
/** Out in the open, on whatever you're on, or as near as they can get. */
export const joined = (w: World, a: number, b: number) => a === b || !!route(w, a, b);
function aboard(w: World, px: number): [number, number] {
  const h = w.hero, S = w.lv.spans, to = spanOf(w, h.x, h.y); let best: [number, number] = [px, 0], bd = 1e9; S.forEach((s, i) => { if (s.x1 - s.x0 < 2.4) return; const near = clamp(h.x, s.x0 + 1, s.x1 - 1); for (const x of [near, near + 1.8, near - 1.8, near + 4, near - 4]) { if (x < s.x0 + 0.9 || x > s.x1 - 0.9 || !clear(w, x, s.y - 0.3, x, s.y - 14) || !free(w, x, s.y - 0.02, 1.8)) continue; const d = Math.abs(x - h.x) + (joined(w, i, to) ? 0 : 12) + Math.abs(s.y - h.y) * 0.3; if (d < bd) { bd = d; best = [x, s.y]; } } }); return best;
}
/** You've gone on to the next one and they can't follow. Up on to the roof, on to the rope, and down again wherever you've got to. */
function winch(w: World, c: Cops) { rehoist(w, c, officers(w), c.in && mood(w) < 0 && !w.done && !w.cleared, 'There he is!'); }
export function rehoist(w: World, c: { lost: number; ax: number; ay: number }, all: Guard[], after: boolean, says: string) {
  const h = w.hero, l = all.filter((g) => g.st !== 'stun' && g.stair < 0 && !g.rope), to = spanOf(w, h.x, h.y), off = l.length > 0 && after && h.st !== 'dead' && !w.place!.sw && l.every((g) => Math.abs(g.x - h.x) > 6 && !joined(w, spanOf(w, g.x, g.y), to));
  c.lost = off ? c.lost + DT : 0; if (c.lost < 4 || all.some((g) => g.rope)) return; const [x, y] = aboard(w, w.lv.police!.x); if (l.some((g) => joined(w, spanOf(w, g.x, g.y), spanOf(w, x, y))) || overhead(w, x, 3)) return; c.lost = -6; c.ax = x; c.ay = y;
  l.forEach((g, i) => { fx(w, 'ropes', g.x, g.y - 1); g.x = g.px = x; g.y = g.py = g.top = y + HOVER + 0.6 - i * 2.6; g.rope = true; g.drop = y; g.st = 'search'; g.lx = h.x; g.ly = h.y; g.aimT = 0; }); fx(w, 'ropes', x, y + HOVER); if (says) say(w, l[0], says);
}
/** The roof, if there's a way down from it and nothing overhead. Otherwise the street, where the first lot pulled up. */
export function landing(w: World, p: { x: number; air?: boolean } = w.lv.police!): [number, number] {
  const S = w.lv.spans, h = w.hero; if (w.lv.out?.road || craft(w.lv)) return aboard(w, p.x); if (p.air) return [p.x, 0]; const to = spanOf(w, h.x, h.y);
  for (const i of S.map((_, q) => q).sort((a, b) => S[a].y - S[b].y || Math.abs(clamp(h.x, S[a].x0, S[a].x1) - h.x) - Math.abs(clamp(h.x, S[b].x0, S[b].x1) - h.x))) {
    const s = S[i]; if (s.y > w.lv.building.y0 + 1) break; if (s.x1 - s.x0 < 3 || (i !== to && !route(w, i, to))) continue;
    for (const d of [0, 1.5, -1.5, 3, -3, 5, -5, 8, -8]) { const x = clamp(h.x + d, s.x0 + 1.2, s.x1 - 1.2); if (clear(w, x, s.y - 0.3, x, s.y - 14) && free(w, x, s.y - 0.02, 1.8)) return [x, s.y]; }
  }
  return [p.x, 0];
}
const standing = (w: World) => w.guards.some((g) => g.cop && g.st !== 'ko' && g.st !== 'dead' && g.gone <= 0);
/** You've put the lot of them down. That's not the end of it: a while later there's a helicopter. */
function backup(w: World, c: Cops) {
  if (w.place?.left) return; if (c.more <= 0) { if (!c.heat || !c.here || c.eta > 0 || standing(w)) return; c.more = T.backup * tempo(w).wait * (w.titles.includes('outlaw') ? 2 : 1); fx(w, 'called', w.hero.x, w.hero.y, c.more); return; }
  const was = c.more; c.more -= DT; if (was > 9 && c.more <= 9) [c.ax, c.ay] = landing(w); if (c.more > 0) return;
  if (w.lv.police!.air && overhead(w, c.ax, w.lv.out?.road ? 3 : 5)) { c.more = 0.5; return; }
  c.more = 0; c.in = true; c.clear = false; const n = w.guards.length, h = w.hero, f = Math.sign(h.x - c.ax) || 1;
  const l = Array.from({ length: SQUAD }, (_, i): Guard => ({ ...recruit(w.lv, [], { kind: 'gun', x: c.ax, y: c.ay, f, a: c.ax, b: c.ax, wait: 9 }, n + i), boss: false, helm: false, cop: true, vest: true, st: 'search', rope: true, drop: c.ay, y: c.ay + HOVER + 0.6 - i * 2.6, py: c.ay + HOVER + 0.6 - i * 2.6, top: c.ay + HOVER + 0.6 - i * 2.6, lx: h.x, ly: h.y, quietT: 18, aware: 0 }));
  w.guards = [...w.guards, ...l]; fx(w, 'ropes', c.ax, c.ay + HOVER); fx(w, 'siren', c.ax, c.ay); say(w, l[0], 'Go, go, go!'); noise(w, c.ax, c.ay, 16, 'siren', n);
}
export function police(w: World) {
  const c = w.cops; if (!c || w.over) return; backup(w, c); const road = !!(w.lv.out?.road || craft(w.lv)); if (road) { winch(w, c); if (!c.here && c.eta > 9 && c.eta - DT <= 9) [c.ax, c.ay] = landing(w); }
  if (w.cleared && c.here && !c.in && c.eta <= 0) c.eta = 2.5; // all quiet: they come in to clear up
  if (c.eta > 0 && (c.eta -= DT) <= 0) {
    if (w.lv.police!.air && overhead(w, road ? c.ax : w.lv.police!.x, road ? 3 : 5)) { c.eta = 0.5; return; } // not with a tunnel coming
    c.eta = 0; c.in = true; const l = road ? posts(w.lv).map((q) => ({ ...q, x: c.ax, y: c.ay })) : posts(w.lv), y = l[0].y, mine = w.guards.filter((g) => g.cop);
    if (!c.here) { c.here = true; mine.forEach((g, i) => { if (g.st === 'away') Object.assign(g, { st: 'search', x: l[0].x, y, px: l[0].x, py: y, top: y, f: l[i].f, ...(craft(w.lv) ? { lx: w.hero.x, ly: w.hero.y } : {}) }); if (w.lv.police!.air) { g.rope = true; g.drop = y; g.y = g.py = g.top = y + HOVER + 0.6 - i * 2.6; } }); if (w.lv.police!.air) fx(w, 'ropes', l[0].x, y + HOVER); }
    mine.forEach((g, i) => { g.delay = i * 0.55; }); if (mine.some(upright)) { fx(w, 'siren', l[0].x, 0); noise(w, l[0].x, 0, w.cleared ? 4 : 16, 'siren', mine[0].id); }
  }
  c.cuff = clamp(c.cuff + (c.touch ? DT / T.cuff : -DT * 2), 0, 1); c.touch = false;
  if (c.cuff >= 1) { c.nicked = true; w.over = 3; w.hero.vx = 0; lose(w, 'outlaw'); fx(w, 'nicked', w.hero.x, w.hero.y); }
}

const chance = (w: World, g: Guard) => { const s = Math.sin((w.tick * 12.9898 + g.id * 78.233) * 1.37) * 43758.5453; return s - Math.floor(s); };
/** Shoulder to shoulder doesn't count as in the way. */
const mate = (w: World, g: Guard, x: number, y: number, but?: Guard) => w.guards.some((q) => q !== g && q !== but && q.cop === g.cop && upright(q) && Math.hypot(q.x - g.x, q.y - g.y) > 0.9 && inLine(g, q, 1.75, x, y));
/** Don't stand on top of each other. */
function spread(w: World, g: Guard) { if (w.guards.some((o) => o !== g && o.cop === g.cop && upright(o) && o.stair < 0 && Math.abs(o.y - g.y) < 0.5 && Math.abs(o.x - g.x) < 0.65 && ((o.x - g.x) * g.f > 0.02 || (Math.abs(o.x - g.x) <= 0.02 && o.id < g.id)))) g.vx = -g.f * 1.1; }
/** Line someone up and fire. Not everybody is a good shot. */
function aimAt(w: World, g: Guard, x: number, y: number, wild: number, hold: boolean) {
  const need = T.aimRaise + steadies(g) * (wild ? 1.25 : steady(w)); g.st = 'fight'; if (Math.abs(x - g.x) > 0.15) g.f = Math.sign(x - g.x);
  spread(w, g);
  if (g.cd > 0) return;
  if (hold) { g.aimT = Math.min(g.aimT + DT, T.aimRaise); return; } g.aimT += DT;
  if (g.aimT < need - T.aimLock) { const dx = x - g.x, dy = y - (g.y - 1.4), m = Math.hypot(dx, dy) || 1; g.adx = dx / m; g.ady = dy / m; }
  if (g.aimT < need) return; const a = (chance(w, g) - 0.5) * wild, c = Math.cos(a), s = Math.sin(a), X = g.adx, Y = g.ady; g.adx = X * c - Y * s; g.ady = X * s + Y * c; shoot(w, g); g.aimT = 0; g.cd = reloads(w, g);
}
const spy = (w: World, g: Guard, o: { x: number; y: number }, all: boolean) => { const d = Math.hypot(o.x - g.x, o.y - g.y); return d < 11 && (all || d < 3 || (o.x - g.x) * g.f > 0) && clear(w, g.x, g.y - 1.45, o.x, o.y - 0.95) && !veiled(w, g.x, g.y - 1.45, o.x, o.y - 0.95); };
const nearest = (g: Guard, l: Guard[]) => l.reduce<Guard | null>((a, o) => (!a || Math.hypot(o.x - g.x, o.y - g.y) < Math.hypot(a.x - g.x, a.y - g.y) ? o : a), null);
const inLine = (g: Guard, o: { x: number; y: number }, tall: number, x: number, y: number) => segBox(g.x, g.y - 1.4, x - g.x, y - (g.y - 1.4), { x0: o.x - 0.32, x1: o.x + 0.32, y0: o.y - tall, y1: o.y }) < 1;

/** They all know each other is there. Nobody starts anything until the police go in, or he comes out. */
const standoff = (w: World, crook: Guard) => !w.cops!.in && crook.x > w.lv.building.x0 && crook.x < w.lv.building.x1;
/** A gunman who can see an officer has something other than you to worry about. True if that's what he's doing. */
export function brawl(w: World, g: Guard): boolean {
  const law = !!w.cops?.here && !standoff(w, g); if (g.stair >= 0 || !['calm', 'curious', 'search', 'fight'].includes(g.st)) return false;
  const o = nearest(g, w.guards.filter((q) => q !== g && upright(q) && (q.mind > 0 ? turned(q) : law && q.cop) && spy(w, g, q, g.st === 'fight' || g.st === 'search'))); if (!o) return false; const d = Math.hypot(o.x - g.x, o.y - g.y), h = w.hero, ours = o.mind > 0;
  if (g.st === 'fight' && sees(w, g) === 2 && Math.hypot(h.x - g.x, h.y - g.y) < d) return false;
  if (g.st !== 'fight') { g.aimT = 0; g.cd = 0.25; if (g.lx !== o.x) say(w, g, o.risen ? 'He was DEAD!' : ours ? 'He\u2019s gone mad!' : g.kind === 'thug' && d > 2.5 ? 'All right! All right!' : 'Police!'); if (!ours && g.kind === 'thug' && d > 2.5) { g.st = 'yield'; g.quietT = 0; g.vx = 0; return true; } } // a bat against a gun: he gives up
  g.st = 'fight'; g.t = 0; g.wary = 1; g.job = 'none'; g.blind = 0; g.lx = o.x; g.ly = o.y; g.vx = 0; if (g.cd > 0) g.cd -= DT;
  if (g.kind === 'thug') {
    if (g.aimT > 0) { g.aimT += DT; if (g.aimT >= swing(w)) { g.aimT = 0; g.cd = 0.8; fx(w, 'gswing', g.x, g.y - 1.2); if (d < 1.3) { fx(w, 'punch', o.x, o.y - 1.2, 1, o.id); if (!ours) knock(w, o); else floored(w, o); } } }
    else if (d < 1.1) { g.f = Math.sign(o.x - g.x) || g.f; g.aimT = DT; } else goTo(w, g, o.x, o.y, T.thugRun, 0.8); return true;
  }
  if (g.kind === 'shot' && d > T.shotRange * 0.8) { goTo(w, g, o.x, o.y, T.guardRun * 0.7, 2); return true; }
  aimAt(w, g, o.x, o.y - 0.95, T.crookWild, mate(w, g, o.x, o.y - 0.95, o)); return true;
}
/** The same, against someone who isn't one of theirs or the law: your friend. */
export function brawls(w: World, g: Guard, x: number, y: number, up: number, d: number, land: () => void, but?: Guard) {
  g.st = 'fight'; g.t = 0; g.wary = 1; g.job = 'none'; g.blind = 0; g.lx = x; g.ly = y; g.vx = 0; if (g.cd > 0) g.cd -= DT;
  if (g.kind === 'thug') { if (g.aimT > 0) { g.aimT += DT; if (g.aimT >= swing(w)) { g.aimT = 0; g.cd = 0.9; fx(w, 'gswing', g.x, g.y - 1.2); if (d < 1.3) land(); } } else if (d < 1.1) { g.f = Math.sign(x - g.x) || g.f; if (g.cd <= 0) g.aimT = DT; } else goTo(w, g, x, y, T.thugRun, 0.8); return; }
  if (g.kind === 'shot' && d > T.shotRange * 0.8) { goTo(w, g, x, y, T.guardRun * 0.7, 2); return; } aimAt(w, g, x, y - up, T.crookWild, mate(w, g, x, y - up, but));
}
/** Somebody else is driving him, and he's shown it. Until he does, nobody knows. The dead don't get the benefit of the doubt. */
const turned = (g: Guard) => g.mind > 0 && (g.wild || g.risen);
/** An officer goes down, and it wasn't you. */
export function knock(w: World, o: Guard) { offStairs(w, o); clean(o); o.st = 'ko'; o.t = 0; o.aimT = 0; w.stats.copLost++; lose(w, 'badge'); fx(w, 'ko', o.x, o.y - 0.5, 0, o.id); }
/** A vest stops one bullet. */
export function vest(w: World, o: Guard, dir: number): boolean { if (!o.vest) return false; o.vest = false; o.excused = true; stun(o, 0.9); o.vx = dir * 2; fx(w, 'blocked', o.x, o.y - 1.1, dir); return true; }

export function stepCop(w: World, g: Guard) {
  const h = w.hero, c = w.cops!, inside = roomAt(w.lv, g.x, g.y - 0.8) >= 0;
  if (g.st === 'stun') return dazed(w, g);
  g.vx = 0; if (g.cd > 0) g.cd -= DT; const look = h.st === 'dead' ? 0 : sees(w, g); g.seen = look === 2; g.aware = clamp(g.aware + (look ? DT / (c.heat ? 0.3 : 0.6) : -DT * 0.4), 0, 1);
  const m = mood(w), dh = Math.hypot(h.x - g.x, h.y - g.y);
  if (g.aware >= 1 && g.met !== m) { const first = g.met === 9 || m < g.met; if (first ? !w.guards.some((o) => o !== g && o.cop && o.met === m && Math.abs(o.x - g.x) < 5) : m > 0) say(w, g, first ? (m === -2 && w.titles.includes('badge') ? 'Taser! Taser!' : LINES[m][g.id % 2]) : 'He\u2019s with us!'); g.met = m; if (m === 2) g.salute = 1.6; }
  if (g.salute > 0) g.salute -= DT;
  const foe = nearest(g, w.guards.filter((o) => (o.mind > 0 ? o !== g && turned(o) : !o.cop && !o.tail && o.st !== 'yield' && o.st !== 'stun') && !standoff(w, o) && upright(o) && o.stair < 0 && spy(w, g, o, c.in && inside))), df = foe ? Math.hypot(foe.x - g.x, foe.y - g.y) : 99;
  const bare = g.kind === 'thug'; /* you've had his gun, so it'll have to be the cuffs */ if (!bare && m === -2 && look === 2 && g.aware >= 1 && dh < df) { g.lx = h.x; g.ly = h.y; g.quietT = 5; g.job = 'none'; aimAt(w, g, h.x, h.y - h.h * 0.55, 0, mate(w, g, h.x, h.y - 0.9)); return; }
  if (foe && !bare) {
    const X = foe.x, Y = foe.y - 0.95, civ = w.hostages.some((q) => (q.st === 'held' || q.st === 'free') && inLine(g, q, q.st === 'held' || q.hide ? 1.2 : 1.65, X, Y)), ours = mate(w, g, X, Y, foe) || (m > -2 && h.st !== 'dead' && inLine(g, h, h.h, X, Y));
    if (foe.st === 'threat') { // talks first. It doesn't always help: he's watching the officer now, so he keeps counting
      foe.quietT = 0; const lost = w.hostages.some((q) => q.st === 'dead'); g.hold += DT; if (!lost && g.hold < 6) { if (g.cd <= 0) { if (!w.guards.some((o) => o.cop && o.id < g.id && upright(o) && o.st === 'fight')) say(w, g, 'Let them go!'); g.cd = 2.6; } g.st = 'fight'; g.f = Math.sign(X - g.x) || g.f; if (df < 1.7) g.vx = -g.f * 1.2; else spread(w, g); g.aimT = T.aimRaise * 0.9; return; }
    } else g.hold = 0;
    if (g.st !== 'fight') { g.aimT = 0; if (!w.guards.some((o) => o !== g && o.cop && o.st === 'fight')) say(w, g, 'Armed police!'); } g.job = 'none'; g.delay = 0;
    if (civ) g.wary += DT; else g.wary = 0; aimAt(w, g, X, Y, T.copWild, ours || (civ && g.wary < 2.2)); return; // loses patience in the end
  }
  g.aimT = Math.max(0, g.aimT - DT * 2);
  if (m < 0 && h.st !== 'dead' && ((look && g.aware >= 1) || g.quietT > 0)) { // after you
    g.st = 'fight'; if (look) { g.quietT = 5; g.lx = h.x; g.ly = h.y; } else g.quietT -= DT;
    if (dh < 1 && Math.abs(h.y - g.y) < 0.9 && h.hid <= 0 && !h.box && h.phase <= 0 && h.field <= 0 && h.st !== 'fly' && h.st !== 'zip' && h.st !== 'mantle' && clear(w, g.x, g.y - 1, h.x, h.y - 0.6)) { g.f = Math.sign(h.x - g.x) || g.f; c.touch = true; if (dh > 0.6) g.vx = g.f * T.copRun * 0.6; return; }
    if (goTo(w, g, g.lx, g.ly, T.copRun, 0.4) && !look) g.quietT = 0; return;
  }
  g.quietT = 0;
  if (!c.in) { g.st = 'calm'; if (look && Math.abs(h.x - g.x) > 0.3) g.f = Math.sign(h.x - g.x); else if (Math.abs(g.a - g.x) > 4) goTo(w, g, g.a, 0, T.guardWalk); else if (!look) g.f = posts(w.lv)[0].f; return; }
  if (g.delay > 0) { g.delay -= DT; g.st = 'search'; return; }
  errand(w, g);
}
type Task = { job: 'cuff' | 'free' | 'sweep'; id: number; x: number; y: number; cost: number };
/** Inside, with nobody to fight: untie people, cuff people, look for more. They split up. */
function errand(w: World, g: Guard) {
  const c = w.cops!, mates = w.guards.filter((o) => o !== g && o.cop && upright(o)), task = (job: Task['job'], id: number, x: number, y: number, k: number): Task => ({ job, id, x, y, cost: Math.abs(x - g.x) + Math.abs(y - g.y) * 2.2 + k + (mates.some((o) => o.job === job && o.jobId === id) ? 16 : 0) + (g.skip === job + id ? 60 : 0) });
  const l: Task[] = [...w.hostages.filter((q) => q.st === 'held').map((q) => task('free', q.id, q.x, q.y, -3)), ...w.guards.filter((o) => !o.cop && !o.tail).flatMap((o) => (o.st === 'yield' || (o.st === 'ko' && !o.tied) ? [task('cuff', o.id, o.x, o.y, 3)] : upright(o) ? [task('sweep', o.id, o.x, o.y, 0)] : []))];
  let t = l.find((q) => q.job === g.job && q.id === g.jobId); if (!t || (g.job === 'sweep' && w.tick % 60 === 0)) { t = l.sort((a, b) => a.cost - b.cost)[0]; if (t && (t.job !== g.job || t.id !== g.jobId)) { g.job = t.job; g.jobId = t.id; g.t = 0; g.hold = 0; } }
  if (!t) { g.job = 'none'; g.st = 'calm'; if (!c.clear) { c.clear = true; say(w, g, 'All clear.'); } return; }
  g.st = 'search'; if (!goTo(w, g, t.x, t.y, T.copRun * 0.82, t.job === 'sweep' ? 1.2 : 0.65)) return; g.vx = 0;
  if (Math.abs(t.y - g.y) > 0.7 || Math.abs(t.x - g.x) > 1.6) { g.skip = t.job + t.id; g.job = 'none'; return; } // can't get there
  if (t.job === 'sweep') { g.f = Math.sign(t.x - g.x) || g.f; return; } g.f = Math.sign(t.x - g.x) || g.f; g.hold += DT; if (g.hold < 1.1) return; g.hold = 0; g.job = 'none';
  if (t.job === 'free') { const q = w.hostages[t.id]; q.st = 'free'; q.wait = 0.15; w.stats.copFreed++; say(w, g, 'You\u2019re safe. Go.'); fx(w, 'freed', q.x, q.y - 1.2, 0, q.id); return; }
  const o = w.guards[t.id]; if (o.st === 'yield') { o.st = 'ko'; o.t = 0; w.stats.arrests++; } o.tied = true; o.found = true; fx(w, 'cuffed', o.x, o.y - 0.6, 0, o.id); if (g.id % 2) say(w, g, 'You\u2019re nicked.'); checkWin(w);
}
/** An officer close by keeps a man's hands up. */
export const minded = (w: World, g: Guard) => !!w.cops?.in && w.guards.some((o) => o.cop && upright(o) && o.st !== 'stun' && Math.hypot(o.x - g.x, o.y - g.y) < 14);
/** The ones who are up. Doctor Again keeps some in bed. */
export const crooks = (w: World) => gang(w).filter((g) => !fled(w, g) && !drove(w, g) && !sent(w, g));
/** And everyone who was here, whether or not they still are. */
export const gang = (w: World) => w.guards.filter((g) => !g.cop && !g.fake && !g.tail && !w.v.beds.includes(g.id));
