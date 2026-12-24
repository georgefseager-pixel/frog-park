import type { World } from './sim/sim';
export interface Tally { time: number; ko: number; dead: number; pounces: number; quiet: number; windows: number; spotted: number; shots: number; friendly: number; noise: number; wounded: boolean; falls: number }
export const FEATS: [string, string, (t: Tally) => boolean][] = [
  ['mercy', 'Nobody dies', (t) => t.dead === 0], ['unseen', 'Never spotted', (t) => t.spotted === 0], ['hush', 'No glass broken', (t) => t.windows === 0],
  ['flying', 'All six pounced', (t) => t.pounces >= 6], ['silent', 'All six taken silently', (t) => t.quiet >= 6], ['grim', 'No survivors', (t) => t.ko === 0], ['blitz', 'Under 45 seconds', (t) => t.time < 45], ['own', 'They shot each other', (t) => t.friendly > 0],
];
export function tally(w: World, pounces: number, quiet: number, falls: number): Tally {
  return { time: w.tick / 60, ko: w.guards.filter((g) => g.st === 'ko').length, dead: w.guards.filter((g) => g.st === 'dead').length, pounces, quiet, falls, windows: w.stats.glass, spotted: w.stats.spotted, shots: w.stats.shots, friendly: w.stats.friendly, noise: w.stats.noise, wounded: w.hero.wounds > 0 };
}
/** The most newsworthy true thing wins. */
export function headline(t: Tally): [string, string] {
  if (t.dead === 6) return ['Nobody left to arrest', 'Police describe scene at Mercer Street as \u201cquiet, now\u201d'];
  if (t.spotted === 0 && t.dead === 0 && t.windows === 0) return ['Six gunmen asleep, nobody saw a thing', 'Building manager reports everything exactly where he left it, apart from the gunmen'];
  if (t.friendly > 0) return ['Gunmen shoot each other, blame shadow', 'Survivors insist somebody else was definitely there'];
  if (t.falls > 0) return ['Man falls from building, had help', 'Pedestrians advised to look up'];
  if (t.dead >= 3) return ['Hero? Six went in, some came out', 'City asks who exactly it has been cheering for'];
  if (t.spotted === 0) return ['Something is in the walls on Mercer Street', 'Suspect confesses to everything, asks for a nightlight'];
  if (t.windows >= 4) return ['Hero saves building, not windows', 'Glazier \u201cdelighted\u201d'];
  if (t.time < 45) return ['Mercer Street siege over before lunch arrived', 'Our reporter missed it. Our reporter is sorry'];
  if (t.wounded && t.dead === 0) return ['Shot, bleeding, still wouldn\u2019t kill them', 'Caped figure leaves trail of blood and six headaches'];
  if (t.dead > 0) return ['Gunmen stopped, not all of them gently', 'Coroner and doctor share a taxi'];
  if (t.shots > 5) return ['Gunmen miss repeatedly, regret it once', 'Residents urged to check their wallpaper'];
  return ['Caped figure clears Mercer Street', 'Six in custody, all complaining about their necks'];
}
