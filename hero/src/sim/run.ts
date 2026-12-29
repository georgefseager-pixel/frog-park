import { ALL_POWERS, POWERS, slotted, type Origin, type PowerId } from './powers';
import { fromOf, open, UPS } from './ups';
import { band } from './rep';
import type { Jail } from './cell';
import { generate, levelOf, newCode, newPlace, PLACES, tonightAt } from './gen';
import { odds, type Diff } from './ease';
import { type ComboId, nobody, type Names } from './titles';
import type { Level, Twist } from './level';
import { ALL_FOES, teacher, type FoeId } from './foes';
import { mileOf } from './miles';
import { asksFor, harder, skipOf, SKIPS, twists, type Ask } from './week';
import type { WoeId } from './woes';
/** One run is a week: seven calls, Monday to Sunday, each a choice of two buildings that have never been seen before. The last is whoever has been behind it all week. */
export const CALLS = 7;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export type City = 'boards' | 'torch' | 'helmet' | 'grim';
export const CITY: Record<City, { name: string; does: string; news: string; sub: string }> = {
  boards: { name: 'Boarded windows', does: 'Harder to break.', news: 'Glaziers sold out as gangs switch to plywood', sub: 'Timber merchant \u201cnot asking questions\u201d' },
  torch: { name: 'Torches', does: 'They see further in the dark.', news: 'Every torch in the city sold by midnight', sub: 'Gangs \u201cnot scared of the dark, just careful\u201d' },
  helmet: { name: 'Helmets', does: 'No good if they don\u2019t see you coming.', news: 'Motorbike shop cleaned out of helmets', sub: 'No motorbikes taken' },
  grim: { name: 'No surrender', does: 'And they\u2019re quicker to notice you.', news: 'Gangs told: don\u2019t bother surrendering', sub: '\u201cIt doesn\u2019t help,\u201d says source, briefly' },
};
export interface Log { glass: number; dark: number; dead: number; hard: number }
export interface Done { /** What you broke, in pounds. */ bill?: number; id: string; a: string; b: string; dead: number; saved: number; lost: number; left: boolean; rest?: boolean; boss?: string; /** What you didn't go to. */ miss?: [string, string, string][]; /** Which side of the map you went. */ at?: number }
/** One-off rewards: no slot, no second helping. */
export const BOONS: Record<'rest' | 'luck', { name: string; does: string; tag: string }> = {
  rest: { name: 'Well Rested', does: 'You\u2019re not wounded any more.', tag: 'Works now' }, luck: { name: 'Lucky Break', does: 'The next time you\u2019d die, you\u2019re captured instead.', tag: 'Works once' },
};
export type Boon = keyof typeof BOONS;
export const isBoon = (k: string): k is Boon => k in BOONS;
/** Locked up somewhere: where, what you'd done by then, and what it did to your name. */
export interface Held { id: string; /** Whoever's behind it all has something set up for you. */ trap?: boolean; dead: number; saved: number; lost: number; judged: [string, number][] }
export interface Run { on: boolean; /** The night whoever's behind it has men standing by, if there is one: -1 if there isn't. */ hit?: number; /** You've been in whatever he had set up, and he only does that once. */ sore?: boolean; /** Been captured this week; where you are now; a Lucky Break in hand. */ held?: boolean; cell?: Held | null; luck?: boolean; kit: PowerId[]; ups: string[]; city: City[]; log: Log; done: Done[]; offer: string[]; next: string[]; /** Joined names you've been told about. */ both?: ComboId[]; news: City | ''; rep: number; told: number; /** Has been something other than Unknown this week. */ seen: boolean; origin: Origin | ''; names: Names; /** Still bleeding from last time. */ hurt: boolean; /** What ignoring yesterday's other crime did to today's. */ due: Twist[]; asks: (Ask | '')[]; /** Which price goes with which call. */ cost?: Record<string, number>; /** Has been told they're Divisive. */ mixed: boolean; /** Who's behind it all. */ foe: FoeId; /** What you've learned from people like that. */ knows: PowerId[]; /** You had a sidekick. */ lostPal?: boolean; /** How hard you asked for it to be, once you've been asked, and what's wrong with you if that's Custom. */ diff?: Diff; woes?: WoeId[]; /** Amnesia: what you've woken up with so far, and the last night you did. */ had?: PowerId[]; woke?: number }
export const newRun = (): Run => ({ on: false, kit: [], ups: [], city: [], log: { glass: 0, dark: 0, dead: 0, hard: 0 }, done: [], offer: [], next: [], news: '', rep: 0, told: 0, seen: false, origin: '', names: nobody(), hurt: false, due: [], asks: [], mixed: false, foe: 'lord', knows: [] });
export const isFoeId = (f: unknown): f is FoeId => (ALL_FOES as unknown[]).includes(f);
/** Somebody has to teach you this one, or you have to earn it. */
export const secret = (k: string) => !!teacher(k) || !!mileOf(k);
/** Powers this hero could have. */
export const pool = (r: { knows: PowerId[]; woes?: WoeId[] }): PowerId[] => ALL_POWERS.filter((k) => (!secret(k) || r.knows.includes(k)) && !(k === 'regrow' && r.woes?.includes('thin'))); // nothing to grow back
/** How far into the week it feels. */
export const grade = (r: Run) => Math.min(CALLS - 2, r.done.length + (r.woes?.includes('monday') ? 3 : 0));
/** Something anybody could do. */
export const plain = (k: string) => k in POWERS && POWERS[k as PowerId].from === 'none';
/** From outside your origin. */
export const wild = (r: Run, k: string): k is PowerId => k in POWERS && !!r.origin && r.origin !== 'any' && r.origin !== 'none' && !plain(k) && POWERS[k as PowerId].from !== r.origin;
export const slotsAt = (done: number) => (done >= 4 ? 3 : done >= 2 ? 2 : 1);
const shuffle = <X>(a: X[], rnd: () => number) => a.map((v) => ({ v, r: rnd() })).sort((p, q) => p.r - q.r).map((q) => q.v);
/** Jobs you can do without laying a finger on anyone. Not looking after somebody they're coming for, and not getting something off a man who'll run with it. */
export const gentle = (k: string) => k === 'free' || k === 'steal' || k === 'bomb' || k === 'stop';
/** Who's calling: two crimes of different sorts, a little more dangerous every time. You can only stop one. On Sunday there's only one that matters. And always one that needn't come to blows. */
export function scout(r: Run, rnd: () => number, seen: string[] = []): string[] {
  if (r.next.length) return r.next; const step = grade(r); if (r.done.length >= CALLS - 1) { r.asks = ['']; return (r.next = [newCode(r.foe, CALLS - 1, rnd)]); }
  const sorts = shuffle(PLACES, rnd).slice(0, 2), goal = (c: string) => generate(c).goal!.k; r.next = sorts.map((s) => newPlace(s, step, rnd, seen));
  for (let i = 0; i < 12 && goal(r.next[0]) === goal(r.next[1]); i++) r.next[1] = newPlace(sorts[1], step, rnd, seen); // never the same job twice
  // always one that needn't come to blows: somewhere else entirely, if neither of these will do
  for (let i = 0; i < 900 && !r.next.some((c) => gentle(goal(c))); i++) { const at = i % 2, other = r.next[1 - at], far = shuffle(PLACES, i < 60 ? () => 0 : rnd).find((s) => !other.startsWith(s + '-'))!, c = newPlace(i < 60 ? sorts[at] : far, step, rnd, i < 300 ? seen : [], true); if (gentle(goal(c)) && goal(c) !== goal(other)) r.next[at] = c; }
  if (!gentle(goal(r.next[0])) && r.names.bad.includes('quitter')) r.next.reverse(); // a Quitter only gets the first
  r.cost = {}; let one = ''; for (const c of r.next) { const l = SKIPS[goal(c)].map((q, k) => ({ q, k })).filter(({ q }) => q.line !== one && !(r.city as string[]).includes(q.t ?? '')), { q, k } = l[Math.floor(rnd() * l.length)]; r.cost[c] = k; one = q.line; } // two different prices for not going, and neither one already paid
  const a = asksFor(r), who = rnd() < 0.65 ? (rnd() < 0.5 ? 0 : 1) : -1, ask = a[Math.floor(rnd() * a.length)]; r.asks = [0, 1].map((i) => (i === who ? ask : '')); return r.next;
}
/** A building as it stands today, with whatever the week has done to it. */
export const site = (r: Run, id: string): Level => tonightAt(id, twists(r));
/** The crimes you didn't stop have their say. Returns what it did to your name. */
export function skip(r: Run, ids: string[]): [string, number][] {
  r.due = []; const l: [string, number][] = []; for (const id of ids) { const g = levelOf(id), q = skipOf(g, r.cost); if (q.t) r.due.push(q.t); if (q.rep) l.push([`Didn\u2019t come to ${g.place ?? g.name}`, q.rep]); } return l;
}
/** Your first power: three from where you came from, starting with any you've earned and not yet tried. */
export const firsts = (o: Origin, rnd: () => number, knows: PowerId[] = [], keen = knows, woes: WoeId[] = []): PowerId[] => {
  const l = shuffle(pool({ knows, woes }).filter((k) => (o === 'any' || POWERS[k].from === o) && POWERS[k].use !== 'keep'), rnd), one = l.find((k) => keen.includes(k)), big = l.find((k) => k !== one && POWERS[k].big && !secret(k)), out = [one, big, ...l].filter((k): k is PowerId => !!k); return [...new Set(out)].slice(0, 3);
};
/** Amnesia: how much of it has come back to you by each night of the week. */
const BACK = [0, 1, 1, 2, 2, 3, 3];
/** You wake up with something, and it isn't what you had yesterday. */
export function forget(r: Run, rnd: () => number): PowerId {
  const n = r.done.length, l = pool(r).filter((k) => (r.origin === 'any' || POWERS[k].from === r.origin) && POWERS[k].use !== 'keep'), had = r.had ?? [], fresh = l.filter((k) => !had.includes(k)), k = shuffle(fresh.length ? fresh : l.filter((q) => q !== had[had.length - 1]), rnd)[0]; r.kit = [k]; r.ups = []; r.had = [...had, k]; r.woke = n; r.offer = [];
  for (let i = 0; i < (BACK[n] ?? 3); i++) { const u = shuffle(Object.keys(UPS).filter((q) => UPS[q].p === k && !UPS[q].and && open(q, r.kit, r.ups)), rnd)[0]; if (u) r.ups.push(u); } return k;
}
/** Does something special with what you've got. */
const mixes = (r: Run, k: PowerId) => Object.values(UPS).some((u) => u.and && ((u.p === k && r.kit.includes(u.and)) || (u.and === k && r.kit.includes(u.p!))));
/** Rewards. An empty slot brings a new power; the rest grow what you have. Whenever there's a slot to fill, the last card is a wildcard: a power from somewhere else entirely. */
export function rewards(r: Run, rnd: () => number, thanks = false): string[] {
  const all = (band(r.rep) === 2 || thanks ? 4 : 3) - (r.names.bad.includes('last') ? 1 : 0), empty = slotsAt(r.done.length) > slotted(r.kit).length, any = r.origin === 'any', alone = r.origin === 'none', n = empty && !any && !alone ? all - 1 : all, out: string[] = [], home = (k: string) => { const f = fromOf(k); return any || !f || f === r.origin || r.kit.includes(UPS[k]?.p as PowerId); }, away = () => out.filter((k) => !home(k)).length, add = (k?: string) => { if (k && out.length < n && !out.includes(k) && (home(k) || (!empty && !away()))) out.push(k); };
  const ok = shuffle(Object.keys(UPS).filter((u) => open(u, r.kit, r.ups)), rnd), room = slotsAt(r.done.length) - slotted(r.kit).length, fresh = shuffle(pool(r).filter((k) => !r.kit.includes(k) && POWERS[k].use !== 'keep'), rnd), mine = fresh.filter(home), suits = (k: PowerId) => r.kit.some((h) => POWERS[h].suits.includes(k) || POWERS[k].suits.includes(h));
  const ups = ok.filter((u) => UPS[u].p && !UPS[u].and);
  add(ok.find((u) => UPS[u].and));
  if (room > 0) { const a = (rnd() < 0.6 && mine.find((k) => mixes(r, k))) || (mine.find(suits) ?? mine[0]); add(a); const odd = !any && !alone && rnd() < 0.3 && fresh.find(plain); if (odd && out.length < n) out.push(odd); else if (n > 2 || !ups.length) add(mine.find((k) => k !== a)); }
  const grow = ups; // both roads together, when you've a choice of road
  const extra = shuffle([...ok.filter((u) => !UPS[u].p && (!alone || home(u))), ...(['skin', 'sense'] as const).filter((k) => !r.kit.includes(k) && (any || r.origin === POWERS[k].from))], rnd).sort((a, b) => +!!UPS[b]?.needs - +!!UPS[a]?.needs);
  const two = grow.find((u) => UPS[u].not && grow.includes(UPS[u].not!)); if (room <= 0 && two) { add(two); add(UPS[two].not); if (rnd() < 0.3) add(extra[0]); } grow.forEach((u) => { if (!out.some((o) => UPS[o]?.p === UPS[u].p)) add(u); });
  if (out.length < n) add(extra[0]); grow.forEach(add); extra.forEach(add); for (const k of [...extra, ...(room > 0 ? mine : [])]) if (out.length < n && !out.includes(k)) out.push(k); const one: Boon | '' = r.hurt && rnd() < 0.6 ? 'rest' : !r.luck && rnd() < (alone ? 0.16 : 0.08) ? 'luck' : ''; if (one && out.length > 1) out[out.length - 1] = one; const w = empty && ((rnd() < 0.5 && fresh.find((k) => wild(r, k) && mixes(r, k))) || fresh.find((k) => wild(r, k))); if (w) out.push(w); return out;
}
/** The week's over once whoever's behind it has been dealt with, or hasn't. */
export const finished = (r: Run) => r.done.length >= CALLS || !!r.done[r.done.length - 1]?.boss;
/** He didn't make it. The slot's free again, if that helps, and there's always another one. */
export function bury(r: Run) { r.kit = r.kit.filter((k) => k !== 'side'); r.ups = r.ups.filter((u) => UPS[u].p !== 'side'); r.lostPal = true; }
export function take(r: Run, id: string) { if (id === 'rest') r.hurt = false; else if (id === 'luck') r.luck = true; else if (id in POWERS) r.kit.push(id as PowerId); else r.ups.push(id); r.offer = []; }
const LIMIT: [City, keyof Log, number][] = [['boards', 'glass', 3], ['torch', 'dark', 2], ['helmet', 'hard', 4]];
/** The city answers whatever you've done most of. One answer a call at most, never the same twice, and three in a week. */
export function adapt(r: Run, l: Log): City | '' {
  for (const k of Object.keys(l) as (keyof Log)[]) r.log[k] += l[k];
  const [c] = r.city.length >= 3 ? [] : LIMIT.filter(([k, f, n]) => !r.city.includes(k) && r.log[f] >= n).sort((a, b) => r.log[b[1]] / b[2] - r.log[a[1]] / a[2]); if (!c) return (r.news = ''); r.city.push(c[0]); return (r.news = c[0]);
}
/** What they'll call you, going by the whole week. */
export function renown(r: Run): [string, string] {
  const n = r.done.filter((d) => !d.rest), dead = n.reduce((a, d) => a + d.dead, 0), saved = n.reduce((a, d) => a + d.saved, 0), lost = n.reduce((a, d) => a + d.lost, 0), left = n.filter((d) => d.left).length;
  if (left === n.length) return n.length ? ['The Passer-by', 'You were definitely there, for a while.'] : ['The New One', 'Nobody had learned the name yet.'];
  if (lost > saved) return ['The Liability', 'People have started asking you not to help.']; if (band(r.rep) === 2 && dead) return ['The Beloved', dead < 4 ? 'They forgave you the odd one. There\u2019s a mural.' : 'They\u2019d forgive you anything. There\u2019s a mural.']; if (dead + lost === 0) return ['The Good Neighbour', 'You’ve been asked to judge the cakes at the fete.']; if (dead >= n.length * 4 || band(r.rep) === -2) return ['The Executioner', 'Crime is right down, and so is the population.'];
  if (left > n.length / 2) return ['The Passer-by', 'You were definitely there, for a while.']; if (saved > 5) return ['The Rescuer', `${saved} people owe you a drink.`]; return ['The Vigilante', 'Half the city wants your autograph. The other half wants your address.'];
}
/** They'd rather have you alive. Where you'll wake up, if so: `by` is who got you, or nobody. It's the once in a week, unless you've asked for it easy. */
export function seized(r: Run, by: Jail | '', roll: number, arrest = false): Jail | '' { const had = r.held && r.diff !== 'easy'; return arrest ? (had ? '' : by) : r.luck ? by || 'cells' : !had && by && roll < odds(r.diff) ? by : ''; }
/** Off you go. A wound is still a wound, unless you mend yourself or somebody there likes you. */
export function lock(r: Run, where: Jail, wounds: number, dead: boolean, had: Omit<Held, 'id'>, rnd: () => number, seen: string[] = []) { if (dead) r.luck = false; r.held = true; r.cell = { id: newPlace(where, r.done.length >= CALLS - 1 ? r.done.length : grade(r), rnd, seen), ...had }; if (where === 'den' && r.done.length >= CALLS - 1 && !r.sore) r.sore = r.cell.trap = true; r.hurt = (dead || wounds > 0) && !r.kit.includes('regrow') && !(where === 'cells' && band(r.rep) > 0); }
/** What you wake up in front of, if he caught you himself. */
export const rack = (r: Run): Twist[] => [...harder(r), ...(r.cell?.trap ? [`trap-${r.foe}` as const] : [])];
