import { clamp } from './geom';
import type { Level } from './level';
import { sent } from './hit';
import { inPen } from './pens';
import { checkWin, clear, fx, goTo, noise, say, spanOf, startle, takeItem, upright, type Guard, type World } from './sim';
import { T } from './tuning';
/** One of them has what you came for, in a case. He carries it about, puts it down wherever he stops, and runs for the car the moment he knows about you. */
const DT = 1 / 60;
/** `round`: doing his rounds. `bolt`: running for it. `car`: getting in. `gone`: got away. `stuck`: the car went without him. */
export interface CourierS {
  /** Who's got hold of it: nobody (-1), or you (-2). */ by: number; /** Whose it is to look after. */ own: number; ph: 'round' | 'bolt' | 'car' | 'gone' | 'stuck'; /** Where he's off to next, and how long he's been at whatever he's doing. */ i: number; t: number;
  /** He's put it down for a minute, and which side of it he's standing. */ set: boolean; side: number; /** He's laid eyes on you since he started running; how many times you've turned him back; how much longer he's running the other way, and to where. */ seen: boolean; turns: number; dodge: number; tx: number; ty: number;
  /** Who's coming to pick it up. */ next: number; /** When it last hit the floor. */ fell: number; /** How many times anybody's run for it. */ runs: number; /** The police have got it. */ law: boolean; /** Waiting, leaving, left; how long it's been leaving; whether he's in it; and whether it'll go at all: something up the exhaust (1), or blown up (2). */ car: { st: 0 | 1 | 2; t: number; full: boolean; bad: 0 | 1 | 2 };
}
export const courier0 = (l: Level): CourierS | null => (l.parcel ? { by: l.parcel.id, own: l.parcel.id, ph: 'round', i: 0, t: 0, set: false, side: 1, seen: false, turns: 0, dodge: 0, tx: 0, ty: 0, next: -1, fell: -999, runs: 0, law: false, car: { st: 0, t: 0, full: false, bad: 0 } } : null);
export const courier1 = (c: CourierS | null): CourierS | null => c && { ...c, car: { ...c.car } };
/** Away with it, and there's nothing more to be done. */
export const escaped = (w: World) => w.courier?.ph === 'gone';
/** That's him in the car. */
export const drove = (w: World, g: Guard) => w.courier?.ph === 'gone' && w.courier.by === g.id;
/** On his feet, and his own man. */
const able = (g: Guard) => ['calm', 'curious', 'search', 'fight'].includes(g.st) && g.mind <= 0 && !g.risen && g.gone <= 0 && !g.cop && !g.tail && !g.fake;
/** Who's got it in his hand this minute. */
export const carrier = (w: World): Guard | null => { const c = w.courier; return c && c.by >= 0 && c.ph !== 'gone' ? w.guards[c.by] : null; };
/** Who you should be looking at: him, or whoever's standing over it. */
export const bagman = (w: World): Guard | null => { const c = w.courier; if (!c || c.by === -2 || c.ph === 'gone') return null; return c.by >= 0 ? w.guards[c.by] : c.set ? w.guards[c.own] : null; };
/** Half his mind's on the door. Anything loud, he hears from twice as far off. */
export const listens = (w: World, g: Guard) => { const c = w.courier; return !!c && c.by !== -2 && c.ph !== 'gone' && g.id === (c.set ? c.own : c.by); };
export const running = (w: World) => !!w.courier && (w.courier.ph === 'bolt' || w.courier.ph === 'car');
/** The floor under it. */
function floor(w: World, x: number, y: number): { x: number; y: number } {
  const n = inPen(w, { x, y }), p = w.lv.out?.zoo?.pens[n]; if (p) { const X = clamp(x, p.x0 + 0.4, p.x1 - 0.4), q = p.wade; return { x: !q || X < q[0] || X > q[1] ? X : q[0] > p.x0 + 1 ? q[0] - 0.5 : q[1] + 0.5, y: p.y }; } // in with the lions
  const S = w.lv.spans, l = S.filter((s) => s.y > y - 0.4 && x > s.x0 - 0.3 && x < s.x1 + 0.3).sort((a, b) => a.y - b.y)[0] ?? S[spanOf(w, x, y)]; return { x: clamp(x, l.x0 + 0.2, l.x1 - 0.2), y: l.y };
}
/** Out of his hand, one way or another. */
export function letFall(w: World, g: Guard) {
  const c = w.courier!, at = floor(w, g.x - g.f * 0.35, g.y); w.loot = [at]; Object.assign(c, { by: -1, set: false, ph: c.ph === 'stuck' ? 'stuck' : 'round', t: 0, next: -1, dodge: 0, fell: w.tick }); fx(w, 'casedrop', at.x, at.y - 0.2, 0, g.id); noise(w, at.x, at.y, 5, 'thud', g.id);
}
/** You've had it off him from over there. */
export function whip(w: World) { const c = w.courier, g = carrier(w); if (!c || !g) return; w.loot = [{ x: g.x + g.f * 0.3, y: g.y }]; c.by = -1; c.set = false; c.next = -1; takeItem(w, 0); if (able(g) && g.st !== 'fight' && g.stair < 0) startle(w, g, w.hero.x, w.hero.y, 'The case!'); }
/** Can a power get at it where it is? */
export const inHand = (w: World): { x: number; y: number } | null => { const g = carrier(w); return g && able(g) && g.st !== 'pinned' && w.courier!.ph !== 'car' ? { x: g.x + g.f * 0.3, y: g.y - 0.75 } : null; };

/** Its back end's nearest the building. */
export const exhaust = (l: Level) => { const q = l.parcel!.car; return { x: q.x - q.f * 2.38, y: 0 }; };
/** Near enough to put something up it. */
export const tailpipe = (w: World) => { const c = w.courier, h = w.hero; if (!c || !w.lv.parcel || c.car.st || c.car.bad || w.done) return null; const q = exhaust(w.lv); return Math.abs(h.x - q.x) < 1.25 && Math.abs(h.y) < 0.4 ? q : null; };
/** It coughs, and that's that. Whoever's near enough to hear it wonders what's up. */
export function jam(w: World) { const q = exhaust(w.lv); w.courier!.car.bad = 1; fx(w, 'jammed', q.x, -0.3, w.lv.parcel!.car.f); noise(w, q.x, 0, T.jamNoise, 'stall'); }
/** Something's gone off near it. */
export function wreckCar(w: World, x: number, y: number, r: number) { const c = w.courier, P = w.lv.parcel; if (!c || !P || c.car.st || c.car.bad === 2 || Math.hypot(clamp(x, P.car.x - 2.1, P.car.x + 2.1) - x, y + 0.6) > r) return; c.car.bad = 2; fx(w, 'wrecked', P.car.x + P.car.f * 1.5, -0.8, P.car.f); }
function leave(w: World, full: boolean) { const c = w.courier!, q = w.lv.parcel!.car; if (c.car.bad) return; c.car = { st: 1, t: 0, full, bad: 0 }; fx(w, 'getaway', q.x, -0.6, q.f, full ? 1 : 0); }
/** The case and the car. He sees to himself. */
export function stepCourier(w: World) {
  const c = w.courier, P = w.lv.parcel; if (!c || !P) return; if (c.car.st === 1 && (c.car.t += DT) > 3.2) c.car.st = 2; if (w.over || c.ph === 'gone') return;
  if (w.items[0]) { if (c.by !== -2) { c.by = -2; if (!c.law) c.next = -1; c.t = c.set ? c.t : 0; if (c.ph !== 'stuck') c.ph = 'round'; } if (c.car.st === 0 && w.done && w.tick - w.done > 240) leave(w, false); return; }
  if (c.car.st === 0 && c.ph !== 'car' && c.ph !== 'stuck' && w.cops && (w.cops.in || (w.cops.eta > 0 && w.cops.eta < 3)) && (!c.car.bad || c.ph === 'bolt')) { const bad = c.car.bad; leave(w, false); if (bad) { c.ph = 'stuck'; return; } if (c.ph === 'bolt') c.ph = 'stuck'; const g = carrier(w); if (g && able(g) && Math.abs(g.y) < 0.6 && Math.abs(g.x - P.car.x) < 12) say(w, g, 'Oi! Wait for me!'); } // nobody waits for a siren
  const g = c.by >= 0 ? w.guards[c.by] : null; if (g && !able(g)) { letFall(w, g); return; }
  if (c.set && !able(w.guards[c.own])) c.set = false; if (c.by !== -1 || c.set) return; const at = w.loot[0];
  if (w.cops?.in) { const o = w.guards.find((q) => q.cop && upright(q) && q.st !== 'fight' && q.stair < 0 && Math.abs(q.y - at.y) < 0.5 && Math.abs(q.x - at.x) < 2.2); if (o) { c.law = true; c.next = o.id; say(w, o, 'I\u2019ll take that.'); takeItem(w, 0); return; } }
  if (c.next >= 0 && !able(w.guards[c.next])) c.next = -1; if (c.next >= 0 || w.tick % 8) return; // the next man who sees it lying there
  let best = 1e9; for (const o of w.guards) { const d = Math.abs(o.x - at.x), mine = o.id === c.own; if (!able(o) || sent(w, o) || o.stair >= 0 || Math.abs(o.y - at.y) > 0.5 || d > (mine ? 10 : 7) || d > best || (o.st === 'fight' && !mine) || (!mine && d > 1.2 && (at.x - o.x) * o.f < 0) || !clear(w, o.x, o.y - 1.4, at.x, at.y - 0.4)) continue; best = d; c.next = o.id; }
  if (c.next >= 0) { c.t = 0; const o = w.guards[c.next]; if (o.id !== c.own) say(w, o, w.guards[c.own].st === 'yield' ? 'Give me that.' : 'The case!'); }
}
/** He's in the back, and they're still here. */
function wontGo(w: World, g: Guard): boolean {
  const c = w.courier!, n = Math.floor((c.t - T.carStart) / 1.1); if (n !== Math.floor((c.t - T.carStart - DT) / 1.1)) { if (n === 0) say(w, g, 'Go! Go!'); if (n < 3) { fx(w, 'crank', w.lv.parcel!.car.x, -0.6, n, g.id); noise(w, g.x, 0, T.jamNoise, 'stall', g.id); } }
  if (c.t < T.carStart + T.carDead) return true; Object.assign(c, { ph: 'stuck', t: 0 }); fx(w, 'stalled', g.x, g.y - 1, 0, g.id); say(w, g, ['It was fine this morning.', 'You said you\u2019d had it serviced.', 'We should have got a taxi.'][(g.id + w.tick) % 3]); noise(w, g.x, g.y, T.callReach, 'call', g.id); g.lx = w.hero.x; g.ly = w.hero.y; g.f = -w.lv.parcel!.car.f; return true;
}
function bolt(w: World, g: Guard): boolean {
  const c = w.courier!; c.runs++; Object.assign(c, { ph: c.car.st === 0 ? 'bolt' : 'stuck', t: 0, turns: 0, dodge: 0, seen: g.st === 'fight' }); say(w, g, ['Start the car!', 'I\u2019m off.', 'Keep him busy!', 'Tell him I\u2019m coming!'][(g.id + w.tick) % 4]); fx(w, 'scarper', g.x, g.y - 2, 0, g.id); noise(w, g.x, g.y, T.callReach, 'call', g.id); return c.car.st === 0;
}
/** He runs for it, or he's on his way to pick it up. True if that's all he's doing. */
export function legs(w: World, g: Guard, look: number): boolean {
  const c = w.courier, P = w.lv.parcel; if (!c || !P || c.by === -2 || c.ph === 'gone' || !able(g) || g.stair >= 0) return false; const at = w.loot[0], calmly = () => { g.st = 'search'; g.job = 'none'; g.urge = 0; g.delay = 0; g.t = 0; g.aimT = 0; g.wary = 1; };
  if (c.by === -1 && !c.set) { // it's lying there
    if (c.next !== g.id || !at) return false; calmly(); if (Math.abs(g.x - at.x) > 0.45 || Math.abs(g.y - at.y) > 0.5) { goTo(w, g, at.x, at.y, T.courierRun * 0.85, 0.35); c.t = 0; return true; } g.vx = 0; if ((c.t += DT) < 0.3) return true;
    Object.assign(c, { by: g.id, own: g.id, next: -1 }); w.loot = []; fx(w, 'caseup', g.x, g.y - 0.6, 0, g.id); bolt(w, g); return true;
  }
  if (g.id !== (c.set ? c.own : c.by) || c.ph === 'stuck') return false;
  if (c.ph === 'round') { if (g.st !== 'fight' && g.st !== 'search') return false; if (!bolt(w, g)) return false; }
  calmly(); g.vx = 0; c.t += DT; if (look === 2 && !c.seen) { c.seen = true; w.stats.spotted++; g.lx = w.hero.x; g.ly = w.hero.y; say(w, g, 'He\u2019s here!'); fx(w, 'spotted', g.x, g.y - 2, 0, g.id); }
  if (c.ph === 'car') { g.f = P.car.f; if (c.t < T.carStart) return true; if (c.car.bad) return wontGo(w, g); Object.assign(g, { st: 'away', y: 900, py: 900, top: 900 }); c.ph = 'gone'; c.by = g.id; leave(w, true); checkWin(w); return true; }
  if (c.t < 0.8) return true; // takes a moment to sink in
  if (c.set) { if (Math.abs(g.x - at.x) > 0.45 || Math.abs(g.y - at.y) > 0.5) goTo(w, g, at.x, at.y, T.courierRun, 0.35); else { Object.assign(c, { by: g.id, set: false }); w.loot = []; fx(w, 'caseup', g.x, g.y - 0.6, 0, g.id); } return true; }
  const h = w.hero; if (c.dodge > 0) { c.dodge -= DT; goTo(w, g, c.tx, c.ty, T.courierRun, 0.3); return true; }
  if (goTo(w, g, P.car.x, 0, T.courierRun, 0.35) && Math.abs(g.y) < 0.5 && Math.abs(g.x - P.car.x) < 0.7) { c.ph = 'car'; c.t = 0; g.vx = 0; fx(w, 'cardoor', P.car.x, -0.8, 0, g.id); return true; }
  if (look === 2 && c.turns < 2 && Math.abs(h.y - g.y) < 0.7 && (h.x - g.x) * g.f > 0 && Math.abs(h.x - g.x) < 5) { // not that way
    c.turns++; c.dodge = 2.2; const s = w.lv.spans[spanOf(w, g.x, g.y)], back = g.f < 0 ? s.x1 - g.x : g.x - s.x0, o = P.stops.filter((q) => Math.abs(q.y - g.y) > 1).sort((a, b) => Math.abs(a.y - g.y) - Math.abs(b.y - g.y))[0]; [c.tx, c.ty] = back > 6 || !o ? [clamp(g.x - g.f * 9, s.x0 + 0.4, s.x1 - 0.4), s.y] : [o.x, o.y]; g.vx = 0; say(w, g, ['Not that way.', 'Other way!', 'Oh no you don\u2019t.'][(g.id + c.turns) % 3]);
  }
  return true;
}
const PACE = 1.75, IDLE = 5.5;
/** Nobody's bothering him. From one place to the next, and at each of them he puts it down and has a minute to himself. */
export function strolls(w: World, g: Guard): boolean {
  const c = w.courier, P = w.lv.parcel; if (!c || !P || c.ph !== 'round') return false;
  if (P.mind === g.id) { // where he goes, his friend goes
    const o = w.guards[c.own]; if (!able(o) || (c.by !== o.id && !c.set)) return false; const q = o.stair >= 0 ? P.stops[c.i] : o, side = Math.sign(g.x - q.x) || -o.f, s = w.lv.spans[spanOf(w, q.x, q.y)], x = clamp(c.set ? w.loot[0].x - c.side * 1.5 : q.x + (o.moving ? -o.f : side) * 1.5, s.x0 + 0.4, s.x1 - 0.4); g.a = g.b = g.x; g.homeY = g.y; if (goTo(w, g, x, s.y, PACE * 1.2, 0.4) && Math.abs(g.y - s.y) < 0.5) { g.vx = 0; g.f = c.set ? -c.side : Math.sign(g.x - o.x) || g.f; } return true;
  }
  if (g.id !== (c.set ? c.own : c.by)) return false; const q = P.stops[c.i % P.stops.length], at = w.loot[0]; g.a = g.x - 0.5; g.b = g.x + 0.5; g.homeY = g.y;
  if (c.set) {
    c.t += DT; if (c.t < IDLE) { if (goTo(w, g, at.x + c.side * 1.15, at.y, T.guardWalk, 0.15)) g.f = c.side; return true; }
    if (Math.abs(g.x - at.x) > 0.5) { goTo(w, g, at.x, at.y, T.guardWalk * 1.2, 0.4); if (!w.items[0]) return true; } if (w.items[0]) { c.set = false; c.t = 0; startle(w, g, at.x, at.y, 'Where\u2019s the case?'); noise(w, g.x, g.y, T.callReach, 'call', g.id); return true; } // he only had to look after one thing
    g.vx = 0; Object.assign(c, { by: g.id, set: false, t: 0, i: (c.i + 1) % P.stops.length }); w.loot = []; fx(w, 'caseup', g.x, g.y - 0.6, 0, g.id); return true;
  }
  if (c.by === -2) return false;
  if (goTo(w, g, q.x, q.y, PACE, 0.15) && Math.abs(g.y - q.y) < 0.5) { if ((c.t += DT) < 0.35) return true; c.side = (g.id + c.i) % 2 ? 1 : -1; Object.assign(c, { by: -1, set: true, t: 0, fell: w.tick }); w.loot = [{ x: g.x, y: q.y }]; fx(w, 'casedown', g.x, g.y - 0.2, 0, g.id); } else c.t = 0; return true;
}
