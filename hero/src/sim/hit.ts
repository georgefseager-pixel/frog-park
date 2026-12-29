import { craft, reach, type Kind, type Level, type Spot } from './level';
import { FOES, type FoeId } from './foes';
import { clamp } from './geom';
import { HOVER, moving, overhead } from './place';
import { joined, landing, rehoist } from './police';
import { tempo } from './ease';
import { T } from './tuning';
import { was0, DT, fx, goTo, recruit, say, spanOf, upright, type Guard, type World } from './sim';

/** Whoever's behind the week has some men on call. Make enough noise, on the wrong night, and he sends them. */
export interface HitS {
  by: FoeId; /** Waiting for a reason; on their way; here. */ st: 'ready' | 'called' | 'here'; /** Seconds till they are, and then since. */ t: number;
  /** By helicopter; where they pull up or come down; and which way the car's pointing. */ air: boolean; x: number; y: number; f: number;
  /** Who they are: this many, from this number on. */ from: number; n: number; /** How many have got out so far. */ out: number;
  /** Everywhere there is to look, when each was last looked at, where each of them is off to and how long he's been about it. */ spots: Spot[]; seen: number[]; aim: number[]; at: number[]; due: number[];
  /** Where they were told to start; how long one of them's had his eye on you; and when he last told the others. */ tip: Spot; eye: number; told: number;
  /** One of them killed you. */ shot: boolean; lost: number; ax: number; ay: number;
}
export interface Squad { kinds: Kind[]; /** What they turn up in. */ ride: string; /** The first one out, whoever sees you, and whoever's had enough of looking. */ out: string; got: string; look: string[] }
/** Who each of them sends. */
export const SQUADS: Record<FoeId, Squad> = {
  lord: { kinds: ['shot', 'gun', 'thug'], ride: 'van', out: 'Rent\u2019s due.', got: 'Tenant located.', look: ['Hello? It\u2019s about the arrears.', 'We can hear the telly.'] },
  twins: { kinds: ['gun', 'gun', 'thug', 'thug'], ride: 'car', out: 'Two up, two down.', got: 'He\u2019s here.', look: ['Not in here.', 'Nor here.'] },
  surgeon: { kinds: ['gun', 'thug', 'gun'], ride: 'ambulance', out: 'Which one\u2019s the patient?', got: 'Found the patient.', look: ['The doctor will see you now.', 'This won\u2019t hurt. Us.'] },
  major: { kinds: ['shot', 'gun', 'gun'], ride: 'pickup', out: 'Spread out. Beat him towards the guns.', got: 'Tally-ho.', look: ['Gone to ground.', 'Fresh tracks.'] },
  overtime: { kinds: ['gun', 'gun', 'thug'], ride: 'car', out: 'Four minutes early.', got: 'Got him. Note the time.', look: ['Any minute now.', 'We\u2019re on time and a half.'] },
  switch: { kinds: ['thug', 'gun', 'thug'], ride: 'van', out: 'One item to collect.', got: 'Item located.', look: ['It\u2019s not on the inventory.', 'Bend your knees.'] },
  everyman: { kinds: ['gun', 'gun', 'gun'], ride: 'car', out: 'We\u2019re with the company.', got: 'I have him. Regards.', look: ['Just checking in.', 'Circling back.'] },
  hush: { kinds: ['gun', 'gun', 'thug'], ride: 'van', out: '', got: '', look: [] },
  clown: { kinds: ['thug', 'gun', 'thug', 'thug', 'thug'], ride: 'car', out: 'Mind my foot.', got: 'He\u2019s behind you!', look: ['Is he in the custard?', 'We\u2019ve got a balloon for him.'] },
  whaler: { kinds: ['shot', 'gun', 'thug'], ride: 'van', out: 'He\u2019ll have to come up for air.', got: 'Thar he is.', look: ['Smells all right in here.', 'Nothing biting.'] },
  inspector: { kinds: ['gun', 'gun', 'thug'], ride: 'bus', out: 'Tickets, please.', got: 'No valid ticket.', look: ['Any more fares?', 'Feet off the seats.'] },
  foreman: { kinds: ['thug', 'gun', 'thug'], ride: 'pickup', out: 'Right. Hats on.', got: 'Found your problem.', look: ['That wall\u2019s not load-bearing.', 'Who signed this off?'] },
};
const LONG = 2.6;
/** Somewhere on the street to stop, with a way in: round the other side from the police if there's room, and never on top of anybody else's car. Null if there's no road to it. */
export function kerb(l: Level): { x: number; f: number } | null {
  if (moving(l)) return null; const B = l.building, on = reach(l, l.safe.x, l.safe.y), S = l.spans.filter((s, i) => on.has(i) && Math.abs(s.y) < 0.15), p = l.police && !l.police.air ? l.police.x : null, far = p !== null && p > (B.x0 + B.x1) / 2 ? -1 : 1;
  for (const side of [far, -far]) for (let d = 3.4; d < 14; d += 0.4) {
    const x = side < 0 ? B.x0 - d : B.x1 + d; if (!S.some((s) => s.x0 <= x - LONG && s.x1 >= x + LONG) || x - LONG < l.bounds.x0 || x + LONG > l.bounds.x1) continue;
    if (l.solids.some((s) => s.x0 < x + LONG && s.x1 > x - LONG && s.y0 < -0.1 && s.y1 > -2.1) || (p !== null && Math.abs(x - p) < 6.2) || (l.parcel && Math.abs(x - l.parcel.car.x) < 6.2)) continue; return { x, f: -side };
  }
  return null;
}
/** Not when people are already on their way, or on a villain's own doorstep, or while you're tied to a chair. */
export const hit0 = (l: Level): HitS | null => (!l.squad || l.siege || l.jail || l.training || l.goal?.k === 'lord' ? null : { by: l.squad, st: 'ready', t: 0, air: false, x: 0, y: 0, f: 1, from: -1, n: 0, out: 0, spots: [], seen: [], aim: [], at: [], due: [], tip: { x: 0, y: 0 }, eye: 0, told: -9999, shot: false, lost: 0, ax: 0, ay: 0 });
export const hit1 = (q: HitS | null): HitS | null => q && { ...q, seen: q.seen.slice(), aim: q.aim.slice(), at: q.at.slice(), due: q.due.slice(), tip: { ...q.tip } };
/** Is he one of them? */
export const sent = (w: World, g: Guard) => !!w.hit && w.hit.from >= 0 && g.id >= w.hit.from && g.id < w.hit.from + w.hit.n;
export const squad = (w: World) => (w.hit && w.hit.from >= 0 ? w.guards.slice(w.hit.from, w.hit.from + w.hit.n) : []);
/** On their way, or here and still on their feet. */
export const hunted = (w: World) => !!w.hit && (w.hit.st === 'called' || squad(w).some((g) => g.st !== 'ko' && g.st !== 'dead' && !g.risen && g.gone <= 0));
/** Hush's don't say a word. */
export const mute = (w: World, g: Guard) => w.hit?.by === 'hush' && sent(w, g);

const high = (w: World) => w.hero.y < w.lv.building.y0 * 0.5;
/** Somebody's heard, and it isn't only the police who get a call. */
export function called(w: World) {
  const q = w.hit, h = w.hero; if (!q || q.st !== 'ready' || w.gone || w.place?.left || w.done) return; const k = kerb(w.lv), up = !k || (high(w) && landing(w, { x: k.x })[1] < -3);
  q.st = 'called'; q.t = T.squad * tempo(w).wait; q.air = up; q.tip = { x: h.x, y: h.y }; if (k) { q.x = k.x; q.f = k.f; } fx(w, 'hitcall', h.x, h.y, up ? 1 : 0);
}
/** What it sounds like: nothing at all, a car, a very small car, or an ambulance. */
const din = (f: FoeId) => (f === 'hush' ? 0 : f === 'clown' ? 2 : f === 'surgeon' ? 3 : 1);
/** Everywhere there is to look. `on`: which floors there's a way to; on the motorway that keeps changing, so it's all of them. */
function places(l: Level, on: Set<number> | null): Spot[] {
  const B = l.building, pens = l.out?.zoo?.pens ?? []; return l.spans.flatMap((s, i) => { const a = on ? Math.max(s.x0, B.x0 - 1) : s.x0, b = on ? Math.min(s.x1, B.x1 + 1) : s.x1, k = Math.max(1, Math.round((b - a) / 7)); return (on && !on.has(i)) || b - a < 1.2 ? [] : Array.from({ length: k }, (_, j) => ({ x: a + ((b - a) * (j + 0.5)) / k, y: s.y })); }).filter((o) => !pens.some((p) => Math.abs(p.y - o.y) < 0.5 && o.x > p.x0 && o.x < p.x1));
}
/** One fewer of them, or one more. */
const party = (w: World, by: FoeId): Kind[] => { const k = SQUADS[by].kinds; return w.lv.ease === 'easy' ? k.slice(0, -1) : w.lv.ease === 'hard' ? [...k, 'gun'] : k; };
function arrive(w: World, q: HitS) {
  const kinds = party(w, q.by), n = w.guards.length, f = q.air ? Math.sign(q.tip.x - q.x) || 1 : q.f, on = reach(w.lv, q.x, q.y); q.st = 'here'; q.t = 0; q.from = n; q.n = kinds.length; q.out = 0;
  w.guards = [...w.guards, ...kinds.map((kind, i): Guard => ({ ...recruit(w.lv, [], { kind, x: q.x, y: q.y, f, a: q.x, b: q.x, wait: 1 }, n + i), was: was0(), boss: false, helm: false, st: 'away', y: 900, py: 900, wary: 1, pack: w.lv.out?.blimp ? 1 : 0 }))];
  q.spots = places(w.lv, w.lv.out?.road ? null : on);
  q.seen = q.spots.map(() => -99999); q.aim = kinds.map(() => -1); q.at = kinds.map(() => 0); q.due = kinds.map(() => 0); fx(w, q.air ? 'ropes' : 'hithere', q.x, q.air ? q.y + HOVER : q.y, din(q.by));
}
/** One at a time, out of the car or down the rope. */
function alight(w: World, q: HitS) {
  const i = q.out, g = w.guards[q.from + i], air = q.air, y = air ? q.y + HOVER + 0.6 : q.y; q.out++;
  Object.assign(g, { st: 'search', x: q.x + (air ? 0 : q.f * 0.9), y, py: y, top: y, rope: air, drop: q.y, f: air ? g.f : -g.f, delay: 0.25, lx: q.tip.x, ly: q.tip.y, tx: q.tip.x, ty: q.tip.y, waitT: 0.3 }); g.px = g.x; if (!air) fx(w, 'hitout', g.x, g.y - 1, i, g.id); if (!i && SQUADS[q.by].out) say(w, g, SQUADS[q.by].out);
}
const FLOORS = ['Ground floor.', 'First floor.', 'Second floor.', 'Third floor.', 'Fourth floor.', 'Fifth floor.', 'Sixth floor.', 'Seventh floor.', 'Eighth floor.'];
/** He's got you. He says so, into the thing on his shoulder, and the rest of them come. */
function radio(w: World, q: HitS, g: Guard) {
  const h = w.hero, l = squad(w).filter((o) => o !== g && upright(o) && o.mind <= 0 && ['calm', 'curious', 'search'].includes(o.st)); q.told = w.tick; q.eye = 0; q.tip = { x: h.x, y: h.y }; if (!l.length) return;
  const n = Math.round(-h.y / 3.4); fx(w, 'radio', g.x, g.y - 1.6, 0, g.id); if (SQUADS[q.by].got) say(w, g, `${SQUADS[q.by].got}${!w.lv.out && FLOORS[n] ? ` ${FLOORS[n]}` : ''}`);
  for (const o of l) { Object.assign(o, { st: 'search', job: 'none', t: 0, urge: 1, delay: 0.35, wary: 1, tx: h.x, ty: h.y }); q.aim[o.id - q.from] = -1; }
}
export function stepHit(w: World) {
  const q = w.hit; if (!q || q.st === 'ready' || w.over) return;
  if (q.st === 'called') {
    if (w.place?.left || w.gone) return; const was = q.t; q.t -= DT;
    if (was > 6 && q.t <= 6) { if (q.air) [q.x, q.y] = landing(w, { x: q.x || w.lv.police?.x || w.lv.safe.x }); fx(w, q.air ? 'hitair' : 'hitcar', q.x, q.y, din(q.by)); }
    if (q.t > 0) return; if (q.air && overhead(w, q.x, w.lv.out?.road ? 3 : 5)) { q.t = 0.5; return; } arrive(w, q); return;
  }
  if (w.lv.out?.road && w.tick % 20 === 0) { const l = places(w.lv, null); if (l.length === q.spots.length) q.spots = l; } // the lorries don't keep still
  q.t += DT; while (q.out < q.n && q.t >= q.out * T.hop && !(q.air && overhead(w, q.x, 1.5))) alight(w, q);
  if (q.air && (w.lv.out?.road || craft(w.lv)) && q.out === q.n) rehoist(w, q, squad(w).filter(upright), true, SQUADS[q.by].got && 'There he is!');
  const eye = squad(w).find((g) => g.st === 'fight' && g.seen && g.mind <= 0); q.eye = eye ? q.eye + DT : Math.max(0, q.eye - DT); if (eye && q.eye > T.spots * tempo(w).quick && w.tick - q.told > 480) radio(w, q, eye);
  for (const g of squad(w)) if (upright(g) && !g.rope) for (let i = 0; i < q.spots.length; i++) if (Math.abs(q.spots[i].y - g.y) < 0.5 && Math.abs(q.spots[i].x - g.x) < 1.6) q.seen[i] = w.tick;
}
/** Not everybody to the same place: where nobody's been lately, not far off, and nowhere near where the others are going. */
function choose(w: World, q: HitS, i: number, g: Guard): number {
  const mates = squad(w).filter((o) => o !== g && upright(o)), at = spanOf(w, g.x, g.y); let best = -1, bs = -1e9;
  q.spots.forEach((s, k) => { if (q.aim.some((a, j) => j !== i && a === k)) return; const near = Math.min(30, ...mates.map((o) => { const t = q.spots[q.aim[o.id - q.from]] ?? o; return Math.abs(t.x - s.x) + Math.abs(t.y - s.y) * 2; })); const v = Math.min(60, (w.tick - q.seen[k]) / 60) - (w.tick - q.seen[k] < 240 ? 90 : 0) - (Math.abs(s.x - g.x) + Math.abs(s.y - g.y) * 2.2) * 0.45 + near * 0.8 - (i ? 0 : Math.abs(s.x - q.tip.x) + Math.abs(s.y - q.tip.y) * 2) * (q.told < 0 && q.t < 25 ? 1.5 : 0.1); if (v > bs && joined(w, at, spanOf(w, s.x, s.y))) { bs = v; best = k; } });
  return best;
}
/** Room by room, until they've got you or you've got them. True if that's what he's doing. */
export function sweeps(w: World, g: Guard): boolean {
  const q = w.hit; if (!q || !sent(w, g) || g.job !== 'none' || g.urge || g.delay > 0 || g.stoop > 0 || (g.st !== 'calm' && g.st !== 'search') || w.hero.st === 'dead' || (w.hero.sham > 0 && Math.hypot(g.x - w.hero.x, g.y - w.hero.y) < 1.6)) return false;
  const i = g.id - q.from; g.st = 'search'; g.t = 0; g.vx = 0; if (q.aim[i] < 0) { q.aim[i] = choose(w, q, i, g); q.at[i] = q.due[i] = 0; if (q.aim[i] < 0) { const s = w.lv.spans[spanOf(w, g.x, g.y)]; goTo(w, g, (Math.floor(w.tick / 240) + g.id) % 2 ? s.x1 - 0.6 : s.x0 + 0.6, s.y, T.sweep, 0.3); return true; } } // nowhere left to go: up and down where he is
  const s = q.spots[q.aim[i]]; q.due[i] += DT; if (q.at[i] <= 0 && q.due[i] < 20 && !goTo(w, g, s.x, s.y, T.sweep, 0.35)) return true;
  g.vx = 0; const a = q.at[i]; q.at[i] += DT; if (Math.floor(a / 0.75) !== Math.floor(q.at[i] / 0.75)) g.f = -g.f; if (a <= 0 && (g.id * 7 + w.tick) % 5 === 0) { const l = SQUADS[q.by].look; if (l.length) say(w, g, l[(g.id + w.tick) % l.length]); }
  if (q.at[i] >= 2.2) { q.seen[q.aim[i]] = w.tick; q.aim[i] = -1; } return true;
}
/** What to call them. */
export const whose = (f: FoeId) => { const n = FOES[f].what, N = n[0].toUpperCase() + n.slice(1); return `${N}\u2019${n.endsWith('s') ? '' : 's'}`; };
export const left = (w: World) => clamp(Math.ceil(w.hit?.t ?? 0), 0, 99);
