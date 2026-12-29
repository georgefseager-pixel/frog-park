import { blimp } from './blimp';
import { fair } from './fun';
import { motorway } from './haul';
import { theatre } from './playhouse';
import type { Level, Nick, Outdoors, Show } from './level';
import { mech } from './mech';
import { prison } from './prison';
import { docks } from './quay';
import { train } from './rails';
import { site } from './works';
import { zoo } from './zoo';
import { BUDGET, cutOff, near, WEIGH, type Outside, type R } from './yard';
export { isOutside, OUTSIDE, type Outside } from './yard';
export const outdoors = (kind: Outside, r: R, step: number, code: string): Level => ({ train, site, docks, fair, road: motorway, theatre, mech, zoo, blimp, prison })[kind](r, step, code);
/** The other way round. The rest of the building is turned over elsewhere. */
export function turned(o: Outdoors, W: number): Outdoors {
  const X = (x: number) => near(W - x), B = <T extends { x0: number; x1: number }>(q: T): T => ({ ...q, x0: X(q.x1), x1: X(q.x0) });
  return { ...o, ...(o.rail ? { rail: { ...o.rail, f: -o.rail.f, on: { ...o.rail.on, x: X(o.rail.on.x) } } } : {}), ...(o.mech ? { mech: { ...o.mech, f: -o.mech.f, legs: o.mech.legs.map(X), parts: o.mech.parts.map(B) } } : {}), ...(o.blimp ? { blimp: { ...o.blimp, f: -o.blimp.f, parts: o.blimp.parts.map(B), skins: o.blimp.skins.map((q) => ({ ...B(q), cx: X(q.cx) })), cells: o.blimp.cells.map((q) => ({ ...q, x: X(q.x), side: -q.side, ...(q.bag ? { bag: { ...q.bag, x: X(q.bag.x) } } : {}) })), pods: o.blimp.pods.map(B), wells: o.blimp.wells.map((q) => ({ ...q, x: X(q.x) })) } } : {}), ...(o.crane ? { crane: { ...o.crane, x: X(o.crane.x), mast: X(o.crane.mast), lever: { ...o.crane.lever, x: X(o.crane.lever.x) } } } : {}), ...(o.wheel ? { wheel: { ...o.wheel, x: X(o.wheel.x) } } : {}), ...(o.water ? { water: o.water.map(B) } : {}), ...(o.bounce ? { bounce: o.bounce.map(B) } : {}), ...(o.ships ? { ships: o.ships.map((q) => ({ ...B(q), f: -q.f })) } : {}), ...(o.zoo ? { zoo: { ...o.zoo, pens: o.zoo.pens.map((q) => ({ ...B(q), lip: [q.lip[1], q.lip[0]] as [number, number], den: X(q.den), ...(q.wade ? { wade: [X(q.wade[1]), X(q.wade[0])] as [number, number] } : {}), meat: { ...q.meat, x: X(q.meat.x) } })), goat: { ...B(o.zoo.goat), gate: X(o.zoo.goat.gate) }, ...(o.zoo.apes ? { apes: { ...B(o.zoo.apes), gate: X(o.zoo.apes.gate) } } : {}), ...(o.zoo.birds ? { birds: B(o.zoo.birds) } : {}), big: o.zoo.big.map(B) } } : {}), ...(o.rides ? { rides: o.rides.map((q) => ({ ...B(q), ...(q.pts ? { pts: q.pts.map((v, i) => (i % 2 ? v : X(v))) } : {}) })) } : {}) };
}
/** So does the stage. */
export function reversed(o: Show, W: number): Show {
  const X = (x: number) => near(W - x), B = <T extends { x0: number; x1: number }>(q: T): T => ({ ...q, x0: X(q.x1), x1: X(q.x0) });
  return { ...o, stage: B(o.stage), house: o.house.map(B), lip: o.lip.map((q) => ({ x: X(q.x), f: -q.f })), traps: o.traps.map(B), lever: { ...o.lever, x: X(o.lever.x) }, flies: o.flies.map((q) => ({ ...q, x: X(q.x), rope: X(q.rope) })), rail: { ...o.rail, side: -o.rail.side, edge: X(o.rail.edge) }, seats: o.seats.map((q) => ({ ...B(q), f: -q.f })), ...(o.pit ? { pit: B(o.pit) } : {}) };
}
/** And so does everything in a prison. */
export function inverted(o: Nick, W: number): Nick {
  const X = (x: number) => near(W - x), B = <T extends { x0: number; x1: number }>(q: T): T => ({ ...q, x0: X(q.x1), x1: X(q.x0) }), P = <T extends { x: number }>(q: T): T => ({ ...q, x: X(q.x) });
  return { cells: o.cells.map(P), gates: o.gates.map(P), alarms: o.alarms.map(P), nets: o.nets.map(B), ...(o.panel ? { panel: P(o.panel) } : {}), ...(o.lamp ? { lamp: { ...P(o.lamp), at: P(o.lamp.at) } } : {}), ...(o.dig ? { dig: o.dig.map(P) } : {}), ...(o.horse ? { horse: true } : {}), ...(o.chute ? { chute: [P(o.chute[0]), P(o.chute[1])] as [typeof o.chute[0], typeof o.chute[1]] } : {}), ...(o.legs ? { legs: B(o.legs) } : {}) };
}
/** Anything wrong with it that can be told by looking. */
export function flaws(l: Level): string[] {
  const out: string[] = [], at = (x: number, y: number) => l.spans.findIndex((s) => Math.abs(s.y - y) < 0.2 && x >= s.x0 - 0.3 && x <= s.x1 + 0.3), seen = new Set([at(l.safe.x, l.safe.y)]); if (l.out?.road) l.spans.forEach((s, i) => { if (Math.abs(s.y) < 0.1) seen.add(i); }); // from one to the next you jump
  if (seen.has(-1)) out.push('nowhere safe');
  for (let more = true; more; ) { more = false; for (const s of l.stairs) { const a = at(s.x0, s.y0), b = at(s.x1, s.y1); if (a < 0 || b < 0) return ['stairs lead nowhere']; if (seen.has(a) !== seen.has(b)) { seen.add(a).add(b); more = true; } } }
  l.guards.forEach((g) => { if (at(g.x, g.y) < 0 || (g.kind !== 'look' && g.kind !== 'snipe' && !seen.has(at(g.x, g.y)))) out.push('a man you can\u2019t reach'); if (g.b - g.a < 1.4 || at(g.a, g.y) !== at(g.b, g.y)) out.push('a beat that can\u2019t be walked'); if (Math.abs(g.y - l.start.y) < 2.4 && Math.min(Math.abs(g.a - l.start.x), Math.abs(g.b - l.start.x), Math.abs(g.x - l.start.x)) < 10) out.push('start in view'); });
  for (const q of [...l.hostages, ...(l.items ?? [])]) if (!seen.has(at(q.x, q.y))) out.push('a job you can\u2019t reach'); const k = l.goal!.k, n = l.items!.length; if ((k === 'steal' && n !== 1) || ((k === 'bomb' || k === 'stop') && n < 2) || ((k === 'boss' || k === 'lord') && l.goal!.boss === undefined) || (k === 'free' && !l.hostages.length)) out.push('nothing to do');
  l.rooms.forEach((a, i) => l.rooms.forEach((b, j) => { if (j > i && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.05 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.05) out.push('two rooms in one place'); }));
  for (const s of l.stairs) for (const d of l.doors) if ((Math.abs(d.y - s.y0) < 0.1 && Math.abs(d.x - s.x0) < 0.6) || (Math.abs(d.y - s.y1) < 0.1 && Math.abs(d.x - s.x1) < 0.6)) out.push('stairs in a doorway'); l.stairs.forEach((s, i) => l.stairs.forEach((q, j) => { if (j > i && Math.abs(s.y0 - q.y0) < 0.1 && Math.min(Math.max(s.x0, s.x1), Math.max(q.x0, q.x1)) > Math.max(Math.min(s.x0, s.x1), Math.min(q.x0, q.x1))) out.push('stairs on top of stairs'); })); l.stairs.forEach((s, i) => l.stairs.forEach((q, j) => { if (j > i && ((Math.abs(s.y0 - q.y0) < 0.1 && Math.abs(s.x0 - q.x0) < 1) || (Math.abs(s.y1 - q.y1) < 0.1 && Math.abs(s.x1 - q.x1) < 1))) out.push('two ways from one spot'); })); // you could only ever take the nearer
  if (l.rooms.every((q) => q.on)) out.push('nowhere dark'); if (!l.out?.road && cutOff(l).length) out.push('a room nobody can get to'); if (l.guards.some((g) => l.guards.filter((q) => Math.abs(q.y - g.y) < 1 && Math.abs(q.x - g.x) < 2.5).length > 4)) out.push('a crowd'); if (l.rooms.some((q) => q.x1 - q.x0 < 2.8)) out.push('a cupboard'); if (l.guards.length < 4) out.push('too few men'); const cost = l.guards.reduce((a, g) => a + (g.off ? 0 : WEIGH[g.kind]), 0); if (Math.abs(cost - BUDGET[l.danger!] - (k === 'clear' ? 0 : 1)) > 1.6) out.push('wrong danger'); return out;
}

