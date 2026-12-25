import type { Level, Solid } from './level';
/** A motorway, and what's on it. Everything is measured from the breakdown truck at the back, which never changes its mind; the road goes past underneath. */
export type Ride = 'tow' | 'hatch' | 'carrier' | 'lorry' | 'bank';
/** One of them. `x`: where its back bumper belongs; `parts`: what you can stand on or hit, from its back bumper and the road; `goes`: when it moves up or drops back, and to where. */
export interface Vehicle { k: Ride; x: number; L: number; parts: [Solid['k'], number, number, number, number][]; goes: [number, number][] }
export interface Road { cars: Vehicle[]; /** Low bridges: when each gets to the front. */ bridges: number[]; ceil: number; /** Which one you're trying to get to. */ to: number }
/** How fast the road goes by, how long a change of place takes, how long the whole pattern is, and how much notice you get. */
export const ROAD = 27, SHIFT = 3.4, ROUND = 48, NOTICE = 0.7, SPOT = 5;
const ease = (k: number) => k * k * (3 - 2 * k), at = (c: Vehicle, t: number) => { const q = ((t % ROUND) + ROUND) % ROUND; let x = c.goes.length ? c.goes[c.goes.length - 1][1] : 0; for (const [s, to] of c.goes) { if (q < s) break; x += (to - x) * ease(Math.min(1, (q - s) / SHIFT)); } return x; };
export const rearOf = (c: Vehicle, t: number) => c.x + at(c, t);
/** Dropping back (-1), moving up (1) or neither, a moment before it does it. */
export function mood(c: Vehicle, t: number): number { const q = ((t % ROUND) + ROUND) % ROUND; let was = c.goes.length ? c.goes[c.goes.length - 1][1] : 0; for (const [s, to] of c.goes) { if (q >= s - NOTICE && q < s + SHIFT * 0.85) return Math.sign(to - was); was = to; } return 0; }
/** All of it that's solid, as it is at that moment. `n` is whose it is. */
export const traffic = (r: Road, t: number): Solid[] => r.cars.flatMap((c, n) => { const x = rearOf(c, t); return c.parts.map(([k, a, b, y0, y1]) => ({ k, x0: x + a, x1: x + b, y0, y1, n })); });
/** Where the next bridge is, if there's one about. */
export function bridge(l: Level, t: number): number | null { const r = l.out?.road; if (!r) return null; const q = r.bridges.find((b) => t < b + 6); return q === undefined ? null : l.building.x1 + 8 + (q - t) * ROAD; }
/** Seconds till it's overhead here. */
export const bridgeAt = (l: Level, t: number, x: number) => { const q = bridge(l, t); return q === null || q < x - 1 ? 99 : (q - x) / ROAD; };
/** Five of them and nobody to fight: is it any good just getting about? */
export function road(): Level {
  const cars: Vehicle[] = [
    { k: 'tow', x: 0, L: 7.4, parts: [['load', 0, 5.2, -1.15, -0.45], ['load', 5.2, 7.4, -2.35, -0.45]], goes: [] },
    { k: 'hatch', x: 11.4, L: 4.3, parts: [['load', 0, 4.3, -1.1, -0.3], ['load', 0.5, 2.9, -1.5, -1.1]], goes: [[5, 1.6], [14, -2.2], [25, 1.4], [36, -1.6], [44, 0]] },
    { k: 'carrier', x: 19.7, L: 13.4, parts: [['load', 0, 11, -0.95, -0.4], ['car', 0.4, 10.6, -3.55, -3.35], ['load', 11.5, 13.4, -2.9, -0.4], ['load', 6.4, 10.2, -2.3, -0.95]], goes: [[9, -1.4], [19, 1.2], [32, 0]] },
    { k: 'lorry', x: 37.3, L: 11.2, parts: [['load', 0, 8.6, -4, -1], ['load', 9, 11.2, -3, -0.4]], goes: [[12, 1.7], [27, -1.3], [40, 0]] },
    { k: 'bank', x: 52.4, L: 5.8, parts: [['load', 0, 4.3, -2.7, -0.4], ['load', 4.3, 5.8, -2.1, -0.4]], goes: [[7, 2], [18, -1.2], [30, 2.6], [42, 0]] },
  ];
  const bridges: number[] = []; for (let t = 17; t < 1500; t += bridges.length % 2 ? 23 : 19) bridges.push(t);
  return {
    id: 'road', name: 'The motorway', place: 'the motorway', brief: 'Get to the bank van, then get back.', call: 'Get to the bank van, then get back.', deep: 0.6, training: true, solids: [{ k: 'ground', x0: -200, y0: 0, x1: 260, y1: 12 }], sort: 'road',
    hostages: [], safe: { x: 1, y: -1.15 }, exits: [], balconies: [], rooms: [], panes: [], doors: [], stairs: [], spans: [], pipes: [], guards: [], props: [], start: { x: 1.6, y: -1.15 }, bounds: { x0: -14, y0: -16, x1: 76, y1: 3 }, building: { x0: 0, y0: -5, x1: 60, y1: 0 },
    out: { road: { cars, bridges, ceil: -5.3, to: 4 } },
  };
}
