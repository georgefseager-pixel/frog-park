import { BOLTS, deal, parcelLine, reach, walled, type GuardDef, type Level, type Spot } from './level';
/** Any ordinary place with nobody tied up in it: one of the men has what you're after, and there's a car waiting for him. */
type R = () => number;
/** What's in the case, by sort of place. */
export const CARRIED: Record<string, string[]> = {
  flats: ['passports', 'savings'], bank: ['diamonds', 'bonds'], depot: ['microchips', 'gold coins'], tower: ['blueprints', 'payroll'], house: ['silver', 'pearls'], museum: ['coins', 'emeralds'], club: ['takings', 'tapes'], hospital: ['vaccines', 'medical records'],
  site: ['wages', 'blueprints'], docks: ['diamonds', 'passports'], fair: ['takings', 'prize money'], zoo: ['takings', 'rare eggs'], prison: ['prison records', 'wages'],
};
/** `id`: who's got it. `stops`: where he goes, in turn. `car`: what's waiting for him, and which way it leaves. `mind`: who goes everywhere with him. */
export interface Parcel { id: number; stops: Spot[]; car: { x: number; f: number }; mind?: number }
const near = (n: number) => Math.round(n * 100) / 100;
/** Null if the place won't do. */
export function load(l: Level, r: R): Level | null {
  const what = CARRIED[l.sort ?? ''], k = l.goal?.k, pick = r(), late = (l.danger ?? 0) >= 3 && r() < 0.6; if (!what || l.hostages.length || !(k === 'clear' || k === 'steal' || k === 'boss')) return null;
  const on = reach(l, l.safe.x, l.safe.y), B = l.building, far = (x: number, y: number) => Math.hypot(x - l.start.x, y - l.start.y) > 10.5 && Math.abs(x - l.start.x) > 9.8, shut = (x: number, y: number) => l.stairs.some((s) => (Math.abs(s.y0 - y) < 0.2 && Math.abs(s.x0 - x) < 1.3) || (Math.abs(s.y1 - y) < 0.2 && Math.abs(s.x1 - x) < 1.3)) || l.doors.some((d) => Math.abs(d.y - y) < 0.2 && Math.abs(d.x - x) < 1.3);
  // somewhere to stop, put it down and look at his watch: one to a room, with a bit of floor either side
  const all = deal(r, l.rooms.map((q, i) => ({ q, i })).filter(({ q }) => walled(q) && q.name !== 'Lift shaft' && q.x1 - q.x0 > 3.6)).flatMap(({ q, i }) => {
    const s = l.spans.findIndex((o, n) => on.has(n) && Math.abs(o.y - q.y1) < 0.15 && Math.min(o.x1, q.x1) - Math.max(o.x0, q.x0) > 3.4); if (s < 0) return []; const lo = Math.max(q.x0, l.spans[s].x0) + 1.5, hi = Math.min(q.x1, l.spans[s].x1) - 1.5;
    const x = [0.5, 0.35, 0.65, 0.2, 0.8, 0.05, 0.95].map((t) => lo + (hi - lo) * t).find((v) => far(v, q.y1) && !shut(v, q.y1) && Math.abs(v - l.safe.x) + Math.abs(q.y1) * 2 > 14); return x === undefined ? [] : [{ x: near(x), y: q.y1, room: i }];
  });
  if (all.length < 3) return null; const car = { x: near(l.safe.x), f: Math.sign(l.safe.x - (B.x0 + B.x1) / 2) || -1 }, out = (q: Spot) => Math.abs(q.x - car.x) + Math.abs(q.y) * 3;
  // whoever was in charge, or else somebody well inside; never the man on the door
  const men = l.guards.map((g, i) => ({ g, i })).filter(({ g, i }) => i > 0 && !g.fake && !g.off && (g.kind === 'gun' || g.kind === 'thug' || i === l.goal!.boss) && l.spans.some((s, n) => on.has(n) && Math.abs(s.y - g.y) < 0.15 && g.x > s.x0 - 0.3 && g.x < s.x1 + 0.3)); if (men.length < 2) return null;
  const him = men.find(({ i }) => i === l.goal!.boss) ?? men.slice().sort((a, b) => out(b.g) - out(a.g))[0];
  const gap = (a: Spot, q: Spot) => Math.abs(a.x - q.x) + Math.abs(a.y - q.y) * 3, stops = [all.slice().sort((a, q) => gap(a, him.g) - gap(q, him.g))[0]]; while (stops.length < Math.min(all.length, 4)) stops.push(all.filter((q) => !stops.includes(q)).sort((a, q) => Math.min(...stops.map((o) => gap(o, q))) - Math.min(...stops.map((o) => gap(o, a))))[0]);
  if (Math.max(...stops.map(out)) < 14) return null; const mate = late ? men.filter((m) => m !== him && m.g.kind === 'gun').sort((a, q) => gap(a.g, him.g) - gap(q.g, him.g))[0] : undefined;
  const [at] = stops, guards = l.guards.map((g, i): GuardDef => (i === him.i ? { ...g, kind: 'thug', x: at.x, y: at.y, a: near(at.x - 1), b: near(at.x + 1) } : i === mate?.i ? { ...g, x: near(at.x + 1.3), y: at.y, a: near(at.x), b: near(at.x + 1.4) } : { ...g })), n = guards.filter((g) => !g.fake).length, prize = what[Math.floor(pick * what.length)], brief = `${NUM[n] ?? n} men. ${parcelLine(prize)}`;
  return { ...l, props: l.props.slice(), goal: { k: 'courier', what: prize }, items: [], guards, police: l.police && { ...l.police, here: false }, parcel: { id: him.i, stops: stops.map(({ x, y }) => ({ x, y })), car, ...(mate ? { mind: mate.i } : {}) }, brief, call: brief + BOLTS };
}
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen'];
