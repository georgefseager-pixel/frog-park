import { twist, type GuardDef, type Level } from './level';

/** What's done to a place to make it easier or harder. Normal is how it was built. */
export type Ease = 'easy' | 'hard';
/** What you choose at the start of the week. Custom is Hard with things wrong with you as well. */
export type Diff = 'easy' | 'normal' | 'hard' | 'custom';
export const DIFFS: readonly Diff[] = ['easy', 'normal', 'hard', 'custom'];
export const isDiff = (d: unknown): d is Diff => (DIFFS as readonly unknown[]).includes(d);
export const easeOf = (d: Diff | undefined): Ease | undefined => (d === 'easy' ? 'easy' : d === 'hard' || d === 'custom' ? 'hard' : undefined);
export const isEase = (t: string): t is Ease => t === 'easy' || t === 'hard';
/** `men`: how many fewer, or more, as a share. The rest are against the usual: `quick`, how long anybody takes to notice you, line you up or swing; `wait`, how long till help gets there, or he loses patience; `clock`, how long you've got on a bomb. */
export const EASE = {
  easy: { men: -0.3, quick: 1.6, wait: 1.4, clock: 4 / 3 },
  normal: { men: 0, quick: 1, wait: 1, clock: 1 },
  hard: { men: 0.25, quick: 0.7, wait: 0.8, clock: 8 / 9 },
};
export const tempo = (w: { lv: Level }) => EASE[w.lv.ease ?? 'normal'];
/** The odds of being taken alive, and whether that's only the once in a week. */
export const TAKEN = { easy: 0.6, normal: 0.2, hard: 0.05 };
export const odds = (d?: Diff) => TAKEN[easeOf(d) ?? 'normal'];

/** What it's called with this many things wrong with you. */
export const WORSE = ['Custom', 'Very Hard', 'Too Hard', 'Unfair', 'Inhumane', 'Cruel and Unusual', 'Against Medical Advice', 'A Cry for Help', 'Obituary Already Written', 'Die Trying'];
export const CHOICE: Record<Diff, { name: string; does: string[] }> = {
  easy: { name: 'Easy', does: ['Fewer men', 'Slow to notice, slow to shoot', 'Usually take you alive'] },
  normal: { name: 'Normal', does: ['The usual men', 'Quick enough', 'Might take you alive'] },
  hard: { name: 'Hard', does: ['More men', 'Quick to notice, quick to shoot', 'Hardly ever take you alive'] },
  custom: { name: 'Custom', does: ['Hard', 'With complications', 'At least one'] },
};
/** What to call it: the more that's wrong with you, the worse it sounds. */
export const howHard = (d: Diff | undefined, woes: number) => (d === 'custom' ? WORSE[Math.min(woes, WORSE.length - 1)] : CHOICE[d ?? 'normal'].name);

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen'];
/** The same words with the right number of men in them, and the right number of seconds. */
const reword = (s: string, by: number, was?: number, now?: number) => s.replace(/(^|[ .])([A-Z][a-z]+|\d+) men\b/, (a, b: string, n: string) => { const k = WORDS.includes(n) ? WORDS.indexOf(n) : +n; return Number.isNaN(k) ? a : `${b}${WORDS[k + by] ?? k + by} men`; }).replace(/(\d+)(\s)seconds/, (a, n: string, gap: string) => (+n === was ? `${now}${gap}seconds` : a));
const PLAIN: string[] = ['gun', 'thug', 'shot'], here = (g: GuardDef) => !g.fake && !g.off;
const roomOf = (l: Level, g: GuardDef) => l.rooms.findIndex((r) => g.x > r.x0 - 0.2 && g.x < r.x1 + 0.2 && g.y - 0.8 > r.y0 && g.y - 0.8 < r.y1);
/** Without these ones, and everything that knew a man by his number put right. */
function without(l: Level, out: Set<number>): Level {
  let k = 0; const to = l.guards.map((_, i) => (out.has(i) ? -1 : k++)), G = l.goal, o: Level = { ...l, guards: l.guards.filter((_, i) => !out.has(i)) };
  if (G) o.goal = { ...G, ...(G.boss === undefined ? {} : { boss: to[G.boss] }), ...(G.two === undefined ? {} : { two: to[G.two] }) };
  if (l.parcel) o.parcel = { ...l.parcel, id: to[l.parcel.id], ...(l.parcel.mind === undefined ? {} : { mind: to[l.parcel.mind] }) };
  if (l.nick?.lamp) o.nick = { ...l.nick, lamp: { ...l.nick.lamp, man: to[l.nick.lamp.man] } };
  if (l.lair?.pairs) o.lair = { ...l.lair, pairs: l.lair.pairs.filter((p) => p.every((i) => to[i] >= 0)).map(([a, b]): [number, number] => [to[a], to[b]]) };
  if (l.siege) o.siege = { ...l.siege, waves: l.siege.waves.map((q) => q.map((p) => ({ ...p, men: p.men.filter((i) => to[i] >= 0).map((i) => to[i]) })).filter((p) => p.men.length)).filter((q) => q.length) };
  return o;
}
/** Nobody who matters: not the man on the door, whoever you're there for, whoever's got it, or anybody you've been told about. */
function fewer(l: Level, n: number, r: () => number): Level {
  const G = l.goal, keep = new Set([0, G?.boss, G?.two, l.parcel?.id, l.parcel?.mind, l.nick?.lamp?.man]), out = new Set<number>(), luck = l.guards.map(() => r());
  if (l.lair?.pairs) { const p = l.lair.pairs.slice(0, -1).filter((q) => q.every((i) => !keep.has(i) && PLAIN.includes(l.guards[i].kind))); for (const q of p.sort((a, b) => luck[a[0]] - luck[b[0]]).slice(0, Math.min(Math.round(n / 2), l.lair.pairs.length - 2))) q.forEach((i) => out.add(i)); return without(l, out); } // they come in twos
  const busy = (i: number) => (l.siege ? l.siege.waves.find((q) => q.some((p) => p.men.includes(i)))!.reduce((a, p) => a + p.men.filter((k) => !out.has(k)).length, 0) : l.guards.filter((g, k) => k !== i && !out.has(k) && here(g) && Math.abs(g.y - l.guards[i].y) < 0.6 && roomOf(l, g) === roomOf(l, l.guards[i])).length);
  while (out.size < n) { const c = l.guards.map((_, i) => i).filter((i) => !out.has(i) && !keep.has(i) && here(l.guards[i]) && PLAIN.includes(l.guards[i].kind) && (!l.siege || busy(i) > 1)).sort((a, b) => busy(b) - busy(a) || luck[a] - luck[b])[0]; if (c === undefined) break; out.add(c); } // wherever there are most of them first
  return without(l, out);
}
/** More of the same, wherever there's most room. */
function extra(l: Level, n: number, r: () => number): Level {
  const had = l.guards.length, o = twist(l, Array.from({ length: n }, () => 'man' as const)), late = (l.danger ?? 0) >= 3; o.brief = l.brief; o.call = l.call;
  o.guards = o.guards.map((g, i) => (i < had ? g : { ...g, kind: late && i === had + 1 ? 'shot' : r() < 0.4 ? 'thug' : 'gun' }));
  if (l.lair?.pairs) for (let i = had; i + 1 < o.guards.length; i += 2) { const a = o.guards[i], s = l.spans.find((q) => Math.abs(q.y - a.y) < 0.2 && a.x > q.x0 - 0.3 && a.x < q.x1 + 0.3), d = s && a.b + 1.1 < s.x1 - 0.3 ? 1.1 : -1.1; o.guards[i + 1] = { ...a, x: a.x + d, a: a.a + d, b: a.b + d, kind: 'thug' }; o.lair = { ...o.lair, pairs: [[i, i + 1], ...o.lair!.pairs!] }; }
  if (l.siege && l.siege.waves.length > 1) o.siege = { ...o.siege!, waves: l.siege.waves.map((q, w, all) => { const more = o.guards.map((_, i) => i).filter((i) => i >= had && all.length - 1 - ((i - had) % all.length) === w), least = q.reduce((a, p, i) => (p.men.length < q[a].men.length ? i : a), 0); return q.map((p, i) => (i === least ? { ...p, men: [...p.men, ...more] } : p)); }) }; // spread over all of them, last lot first
  return o;
}
/** Easier or harder: fewer men or more of them, and a different clock. How quick they are is up to `tempo`. */
export function eased(l: Level, e: Ease, r: () => number): Level {
  if (l.training) return l; const E = EASE[e], n = l.guards.filter(here).length, twos = !!l.lair?.pairs, by = Math.max(1, Math.round(n * Math.abs(E.men))), want = twos ? Math.max(2, Math.round(by / 2) * 2) : by;
  const o = { ...(E.men < 0 ? fewer(l, Math.min(want, n - 3), r) : extra(l, want, r)), ease: e }, was = l.goal?.secs, secs = was && Math.round((was * E.clock) / 5) * 5, d = o.guards.length - l.guards.length;
  if (secs) o.goal = { ...o.goal!, secs }; if (l.out?.rail) o.out = { ...l.out, rail: { ...l.out.rail, more: Math.max(1, l.out.rail.more + Math.sign(E.men)) } }; if (o.siege) o.siege = { ...o.siege, quiet: Math.round(o.siege.quiet * E.clock) };
  o.brief = reword(l.brief, d, was, secs); o.call = reword(l.call, d, was, secs); return o;
}
