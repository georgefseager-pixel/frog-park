import type { Level, Solid, Spot } from './level';
/** A motorway, and what's on it. The big ones all do the same speed, so everything's measured from them and the road goes past underneath. The small ones between them can't make their minds up. */
export type Ride = 'tow' | 'hatch' | 'van' | 'pickup';
/** One of the small ones. `x`: where its back bumper belongs; `parts`: what you can stand on or hit, from its back bumper; `goes`: when it moves up or drops back, and to where. */
export interface Vehicle { k: Ride; x: number; L: number; hue: number; parts: [Solid['k'], number, number, number, number][]; goes: [number, number][] }
export type Big = 'lorry' | 'bus' | 'open' | 'bank' | 'flat';
/** Something that takes up a lot of a flatbed. */
export type Cargo = 'digger' | 'pipes' | 'head' | 'boat' | 'house' | 'box' | 'tank' | 'cars' | 'blade';
/** One of the big ones: where it starts, where the body ends, where the cab does, how high the roof is, and what's on the back. */
export interface Rig { k: Big; x0: number; body: number; x1: number; top: number; hue: number; /** Where people go to be out of it: next to the driver. */ cab: Spot; cargo?: { k: Cargo; x: number; w: number }; /** Two boxes, and the space between them. */ gap?: [number, number] }
export interface Road { cars: Vehicle[]; rigs: Rig[]; /** Low bridges: when each gets to the front. */ bridges: number[]; ceil: number }
/** How far it is from one side of a bridge to the other, and how long before it gets to you that anybody says so. */
export const SPAN = 5, LOOM = 2.6;
/** How far down the tarmac is, how fast it goes by, how long a change of place takes, how long the whole pattern is, and how much notice you get. */
export const TAR = 1.2, ROAD = 27, SHIFT = 3.4, ROUND = 48, NOTICE = 0.7;
export const PARTS: Record<Ride, { L: number; parts: Vehicle['parts']; /** Where you land if it scoops you up. */ on: [number, number] }> = {
  tow: { L: 7.4, parts: [['load', 0, 5.2, 0.05, 0.75], ['load', 5.2, 7.4, -1.15, 0.75]], on: [2.6, 0.05] },
  hatch: { L: 4.3, parts: [['load', 0, 4.3, 0.1, 0.9], ['load', 0.5, 2.9, -0.3, 0.1]], on: [1.7, -0.3] },
  van: { L: 5.3, parts: [['load', 0, 4.1, -1.15, 0.8], ['load', 4.1, 5.3, -0.05, 0.8]], on: [2.2, -1.15] },
  pickup: { L: 5, parts: [['load', 0, 2.4, 0.3, 0.8], ['load', 2.4, 3.9, -0.5, 0.8], ['load', 3.9, 5, 0.2, 0.8]], on: [1.2, 0.3] },
};
const ease = (k: number) => k * k * (3 - 2 * k), last = (c: Vehicle) => (c.goes.length ? c.goes[c.goes.length - 1][1] : 0), wrap = (t: number) => ((t % ROUND) + ROUND) % ROUND;
export const rearOf = (c: Vehicle, t: number) => { const q = wrap(t); let x = last(c); for (const [s, to] of c.goes) { if (q < s) break; x += (to - x) * ease(Math.min(1, (q - s) / SHIFT)); } return c.x + x; };
/** Dropping back (-1), moving up (1) or neither, a moment before it does it. */
export function mood(c: Vehicle, t: number): number { const q = wrap(t); let was = last(c); for (const [s, to] of c.goes) { if (q >= s - NOTICE && q < s + SHIFT * 0.85) return Math.sign(to - was); was = to; } return 0; }
/** All of the small ones that's solid, as it is at that moment. `n` is whose it is. */
export const traffic = (r: Road, t: number): Solid[] => r.cars.flatMap((c, n) => { const x = rearOf(c, t); return c.parts.map(([k, a, b, y0, y1]) => ({ k, x0: x + a, x1: x + b, y0, y1, n })); });
/** Where the near side of the next bridge is, if there's one about. */
export function bridge(l: Level, t: number): number | null { const r = l.out?.road; if (!r) return null; const q = r.bridges.find((b) => t < b + (l.building.x1 + 45) / ROAD); return q === undefined ? null : l.building.x1 + 8 + (q - t) * ROAD; }
/** Seconds till it's overhead here. Less than nothing while it is. */
export const bridgeAt = (l: Level, t: number, x: number) => { const r = l.out?.road; if (!r) return 99; const X = l.building.x1 + 8 - x, q = r.bridges.find((b) => b - t + X / ROAD > -SPAN / ROAD); return q === undefined ? 99 : q - t + X / ROAD; };
/** Which of the big ones this is on, or the nearest. */
export const rigAt = (l: Level, x: number): Rig => l.out!.road!.rigs.reduce((a, q) => { const d = (o: Rig) => Math.max(o.x0 - x, x - o.x1, 0); return d(q) < d(a) ? q : a; });
