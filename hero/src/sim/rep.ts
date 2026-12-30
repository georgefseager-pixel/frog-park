import type { World } from './sim';
import { tempo } from './ease';
import { T } from './tuning';
/** What the city thinks of you, from -100 (Feared) to 100 (Loved). It moves after every call. */
export type Band = -2 | -1 | 0 | 1 | 2;
export const band = (rep: number): Band => (rep <= -50 ? -2 : rep <= -20 ? -1 : rep < 20 ? 0 : rep < 50 ? 1 : 2);
const LONE = 'Lone thugs surrender on sight', SCREAM = 'Hostages scream', CALM = 'Untie hostages faster', BLUFF = 'They know you won\u2019t shoot';
export const BANDS: Record<Band, { name: string; line: string; good: string[]; bad: string[]; police: string }> = {
  [-2]: { name: 'Feared', line: 'Criminals cross the road to avoid you.', good: [LONE, 'Gunmen aim slower'], bad: [SCREAM, 'Hostage-takers shoot sooner'], police: 'Police shoot on sight' },
  [-1]: { name: 'Dangerous', line: 'People wave, but only from indoors.', good: [LONE], bad: [SCREAM], police: 'Police try to arrest you' },
  0: { name: 'Unknown', line: 'Who?', good: [], bad: [], police: 'Police judge you by what they see' },
  1: { name: 'Trusted', line: 'You get the odd free coffee.', good: [CALM], bad: [BLUFF], police: 'Police look the other way' },
  2: { name: 'Loved', line: 'There\u2019s a mural.', good: [CALM, 'Hostage-takers hesitate', 'Four rewards to choose from', 'Wounds heal overnight'], bad: [BLUFF], police: 'Police are on your side' },
};
/** The middle, once the city has already had an opinion of you. */
export const MIXED = { ...BANDS[0], name: 'Divisive', line: 'Depends who you ask.' };
export const standing = (rep: number, seen: boolean) => (band(rep) === 0 && seen ? MIXED : BANDS[band(rep)]);
export interface Deeds { goal?: string; dead: number; friendly: number; executed: number; ko: number; tied: number; lost: number; oops: number; saved: number; untied: number; held: number; left: boolean; police?: number; arrests?: number; copDown?: number; copKill?: number; copLost?: number; /** Prisoners you let out, whatever became of them. */ loosed?: number }
/** What a call does to your name, and why. Fear is quicker to earn than love. Walking away isn't frightening, so it doesn't count. */
export function verdict(d: Deeds): [string, number][] {
  const mine = Math.max(0, d.dead - d.friendly - (d.police ?? 0)), theirs = Math.max(0, d.lost - d.oops), l: [string, number][] = [];
  const who = d.goal === 'keep' ? 'Witness' : 'Hostage'; if (d.oops) l.push([d.oops === 1 ? `${who} killed` : `${d.oops} hostages killed`, -35 * d.oops]); if (theirs) l.push([theirs === 1 ? `${who} lost` : `${theirs} hostages lost`, -12 * theirs]); if (d.goal === 'keep' && !d.lost && !d.left) l.push(['Witness safe', 4]);
  const cop = (n: number | undefined, one: string, v: number) => { if (n) l.push([n === 1 ? `Officer ${one}` : `${n} officers ${one}`, v * n]); }; cop(d.copKill, 'killed', -20); cop(d.copDown, 'struck', -4); cop(d.copLost, 'lost', -5);
  if (d.loosed) l.push([d.loosed === 1 ? 'Prisoner freed' : `${d.loosed} prisoners freed`, -d.loosed]);
  if (mine) l.push([`${mine} killed`, -3 * mine]); if (d.executed) l.push([`${d.executed} executed`, -2 * d.executed]);
  const tied = Math.max(0, d.tied - (d.arrests ?? 0)); if (d.ko + tied) l.push([`${d.ko + tied} spared`, 2 * d.ko + 3 * tied]); const u = Math.min(d.untied, d.saved); if (u) l.push([`${u} untied`, u]); return l;
}
export const moved = (rep: number, l: [string, number][]) => Math.max(-100, Math.min(100, rep + l.reduce((a, [, n]) => a + n, 0)));
export const threatTime = (w: World, base: number) => base * (w.rep <= -2 ? 0.55 : w.rep >= 2 ? 1.5 : 1) * (w.titles.includes('home') ? 1.5 : 1) * (w.titles.includes('nomercy') ? 0.7 : 1) * tempo(w).wait;
/** How long a gunman takes to line you up, against the usual. */
export const steady = (w: World) => (w.rep <= -2 ? 1.6 : 1) * (w.titles.includes('nokill') ? 0.8 : 1) * (w.titles.includes('pacifist') ? 1.4 : 1) * tempo(w).quick;
/** And how long it takes to swing at you. */
export const swing = (w: World) => T.thugSwing * tempo(w).quick;
