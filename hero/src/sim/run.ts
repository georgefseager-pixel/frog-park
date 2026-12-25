import { ALL_POWERS, POWERS, slotted, type PowerId } from './powers';
import { open, UPS } from './ups';
import { band } from './rep';
import { newCode, SORTS } from './gen';
/** One night: six calls, each a choice of three buildings that have never been seen before. */
export const CALLS = 6;
export type City = 'boards' | 'torch' | 'helmet' | 'grim';
export const CITY: Record<City, { name: string; does: string; news: string; sub: string }> = {
  boards: { name: 'Boarded windows', does: 'Harder to break.', news: 'Glaziers sold out as gangs switch to plywood', sub: 'Timber merchant \u201cnot asking questions\u201d' },
  torch: { name: 'Torches', does: 'They see further in the dark.', news: 'Every torch in the city sold by midnight', sub: 'Gangs \u201cnot scared of the dark, just careful\u201d' },
  helmet: { name: 'Helmets', does: 'No good if they don\u2019t see you coming.', news: 'Motorbike shop cleaned out of helmets', sub: 'No motorbikes taken' },
  grim: { name: 'No surrender', does: 'And they\u2019re quicker to notice you.', news: 'Gangs told: don\u2019t bother surrendering', sub: '\u201cIt doesn\u2019t help,\u201d says source, briefly' },
};
export interface Log { glass: number; dark: number; dead: number; hard: number }
export interface Done { id: string; a: string; b: string; dead: number; saved: number; lost: number; left: boolean }
export interface Run { on: boolean; kit: PowerId[]; ups: string[]; city: City[]; log: Log; done: Done[]; offer: string[]; next: string[]; news: City | ''; rep: number; told: number }
export const newRun = (): Run => ({ on: false, kit: [], ups: [], city: [], log: { glass: 0, dark: 0, dead: 0, hard: 0 }, done: [], offer: [], next: [], news: '', rep: 0, told: 0 });
export const slotsAt = (done: number) => (done >= 4 ? 3 : done >= 2 ? 2 : 1);
const shuffle = <X>(a: X[], rnd: () => number) => a.map((v) => ({ v, r: rnd() })).sort((p, q) => p.r - q.r).map((q) => q.v);
/** Which buildings are calling now: three different sorts, a little more dangerous every time. You only get to answer one. */
export function scout(r: Run, rnd: () => number): string[] { if (!r.next.length) r.next = shuffle(SORTS, rnd).slice(0, 3).map((s) => newCode(s, r.done.length, rnd)); return r.next; }
/** Your first power: three big ones, no two from the same family where that's possible. */
export function origins(rnd: () => number): PowerId[] {
  const out: PowerId[] = [], pool = shuffle(ALL_POWERS.filter((k) => POWERS[k].big || k === 'tele' || k === 'shadow'), rnd); for (const k of pool) if (out.length < 3 && !out.some((o) => POWERS[o].family === POWERS[k].family)) out.push(k); return out;
}
/** Three rewards. An empty slot brings a new power; the rest grow what you have. */
export function rewards(r: Run, rnd: () => number): string[] {
  const n = band(r.rep) === 2 ? 4 : 3, out: string[] = [], add = (k?: string) => { if (k && out.length < n && !out.includes(k)) out.push(k); }, ok = shuffle(Object.keys(UPS).filter((u) => open(u, r.kit, r.ups)), rnd);
  add(ok.find((u) => UPS[u].and)); const room = slotsAt(r.done.length) - slotted(r.kit).length, fresh = shuffle(ALL_POWERS.filter((k) => !r.kit.includes(k) && POWERS[k].use !== 'keep'), rnd), suits = (k: PowerId) => r.kit.some((h) => POWERS[h].suits.includes(k) || POWERS[k].suits.includes(h));
  if (room > 0) { add(fresh.find(suits) ?? fresh[0]); add(fresh.find((k) => !out.includes(k) && !out.some((o) => o in POWERS && POWERS[o as PowerId].family === POWERS[k].family))); }
  const grow = ok.filter((u) => UPS[u].p && !UPS[u].and); // both roads together, when you've a choice of road
  const two = grow.find((u) => UPS[u].not && grow.includes(UPS[u].not!)); if (room <= 0 && two) { add(two); add(UPS[two].not); } grow.forEach((u) => { if (!out.some((o) => UPS[o]?.p === UPS[u].p)) add(u); });
  const extra = shuffle([...ok.filter((u) => !UPS[u].p), ...(r.kit.includes('skin') ? [] : ['skin'])], rnd); if (out.length < n) add(extra[0]); grow.forEach(add); extra.forEach(add); return out;
}
export function take(r: Run, id: string) { if (id in POWERS) r.kit.push(id as PowerId); else r.ups.push(id); r.offer = []; }
const LIMIT: [City, keyof Log, number][] = [['boards', 'glass', 3], ['torch', 'dark', 2], ['helmet', 'hard', 4]];
/** The city answers whatever you've done most of. One answer a call at most, never the same twice, and three in a night. */
export function adapt(r: Run, l: Log): City | '' {
  for (const k of Object.keys(l) as (keyof Log)[]) r.log[k] += l[k];
  const [c] = r.city.length >= 3 ? [] : LIMIT.filter(([k, f, n]) => !r.city.includes(k) && r.log[f] >= n).sort((a, b) => r.log[b[1]] / b[2] - r.log[a[1]] / a[2]); if (!c) return (r.news = ''); r.city.push(c[0]); return (r.news = c[0]);
}
/** What they'll call you, going by the whole night. */
export function renown(r: Run): [string, string] {
  const n = r.done, dead = n.reduce((a, d) => a + d.dead, 0), saved = n.reduce((a, d) => a + d.saved, 0), lost = n.reduce((a, d) => a + d.lost, 0), left = n.filter((d) => d.left).length;
  if (left === n.length) return n.length ? ['The Passer-by', 'You were definitely there, for a while.'] : ['The New One', 'Nobody had learned the name yet.'];
  if (lost > saved) return ['The Liability', 'People have started asking you not to help.']; if (band(r.rep) === 2 && dead) return ['The Beloved', 'They forgave you the odd one. There\u2019s a mural.']; if (dead === 0) return ['The Good Neighbour', 'Nobody died. Nobody can quite believe it.']; if (dead >= n.length * 4 || band(r.rep) === -2) return ['The Executioner', 'The streets are quiet. So is everyone who mentions you.'];
  if (left > n.length / 2) return ['The Passer-by', 'You were definitely there, for a while.']; if (saved > 5) return ['The Rescuer', `${saved} people went home because of you.`]; return ['The Vigilante', 'Half the city wants your autograph. The other half wants your address.'];
}
