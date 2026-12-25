import { crooks } from './sim/police';
import type { World } from './sim/sim';
export interface Tally { id: string; men: number; time: number; ko: number; dead: number; up: number; pounces: number; quiet: number; windows: number; spotted: number; shots: number; friendly: number; noise: number; wounded: boolean; falls: number; burnt: number; shattered: number; returned: number; rammed: number; walls: number; volts: number; flown: number; disarmed: number; thrown: number; tied: number; fired: number; oops: number; held: number; saved: number; lost: number; untied: number; executed: number; brawl: number; hostages: number; left: boolean; burst: number; boom: boolean; broke: string; goal: string; what: string; boss: string; police: number; arrests: number; cops: boolean; copDown: number; copKill: number; copLost: number; copFreed: number; nicked: boolean; place?: string; them?: string }
type Feat = [string, string, (t: Tally) => boolean];
const ALL: Feat[] = [
  ['saved', 'Every hostage saved', (t) => t.saved === t.hostages], ['mercy', 'Nobody dies', (t) => t.dead + t.lost + t.copLost + t.copKill === 0], ['unseen', 'Never spotted', (t) => t.spotted === 0], ['hush', 'No glass broken', (t) => t.windows === 0],
  ['flying', 'Everyone pounced', (t) => t.pounces >= t.men], ['silent', 'Everyone taken silently', (t) => t.quiet >= t.men], ['grim', 'No survivors', (t) => t.dead === t.men && t.lost === 0], ['blitz', 'Under a minute', (t) => t.time < 60], ['own', 'They shot each other', (t) => t.friendly > 0],
];
export const featsFor = (hostages: number) => ALL.filter(([k]) => hostages > 0 || k !== 'saved');
export function tally(w: World, pounces: number, quiet: number, falls: number): Tally {
  const men = crooks(w), G = (s: string) => men.filter((g) => g.st === s).length, H = (...s: string[]) => w.hostages.filter((q) => s.includes(q.st)).length, tied = men.filter((g) => g.st === 'ko' && g.tied).length, ko = G('ko') - tied, dead = G('dead');
  // the clock runs from the moment you go in to the moment it was over: watching first is free
  return { place: w.lv.place, them: w.lv.them, id: w.lv.id, men: men.length, time: w.entered ? Math.max(0, (w.cleared || w.tick) - w.entered) / 60 : 0, ko, dead, burnt: w.stats.burnt, shattered: w.stats.shattered, returned: w.stats.returned, rammed: w.stats.rammed, walls: w.stats.walls, volts: w.stats.volts, flown: w.stats.flown, disarmed: w.stats.disarmed, thrown: w.stats.thrown, tied, fired: w.stats.fired, oops: w.stats.oops, up: men.length - ko - tied - dead, pounces, quiet, falls, windows: w.stats.glass, spotted: w.stats.spotted, shots: w.stats.shots, friendly: w.stats.friendly, noise: w.stats.noise, wounded: w.hero.wounds > 0, held: w.cleared ? 0 : H('held'), saved: H('free', 'safe') + (w.cleared ? H('held') : 0), // with nobody left to hold them, the police can do the untying
     lost: H('dead'), untied: w.stats.untied, burst: w.stats.burst, boom: w.boom, broke: w.broke, goal: w.lv.goal?.k ?? 'clear', what: w.lv.goal?.what ?? '', boss: w.guards.find((g) => g.boss)?.st ?? '', executed: w.stats.executed, brawl: w.stats.brawl, hostages: w.hostages.length, left: w.over === 3,
    police: w.stats.police, arrests: w.stats.arrests, cops: !!w.cops?.here, copDown: w.stats.copDown, copKill: w.stats.copKill, copLost: w.stats.copLost, copFreed: w.stats.copFreed, nicked: !!w.cops?.nicked };
}
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'], num = (n: number) => NUM[n] ?? String(n), few = (n: number) => num(n).toLowerCase();
const PLACE: Record<string, [string, string]> = { mercer: ['Mercer Street', 'gunmen'], bank: ['Halcyon Savings', 'robbers'], flats: ['Calloway Flats', 'gang members'] };
/** The most newsworthy true thing wins, unless the paper has already run it this week. */
export function headline(t: Tally, ran: [string, string][] = []): [string, string] {
  const all = [...stories(t)], old = ([a, b]: [string, string]) => ran.some(([x, y]) => x.slice(0, 12) === a.slice(0, 12) || y === b); return all.find((s) => !old(s)) ?? all[0];
}
function* stories(t: Tally): Generator<[string, string]> {
  const [at, them] = t.place ? [t.place, t.them ?? 'gunmen'] : (PLACE[t.id] ?? PLACE.mercer), Them = them[0].toUpperCase() + them.slice(1);
  if (t.oops > 0) return yield ['Hero shoots hostage', t.saved ? `${num(t.saved)} others freed at ${at}, none of them near him` : `Police at ${at} now looking for two sorts of criminal`];
  if (t.copKill > 0) return yield [t.copKill === 1 ? 'Hero kills officer' : `${num(t.copKill)} officers killed by “hero”`, 'City runs out of reasons'];
  if (t.nicked) return yield ['Hero helps police with their enquiries', `${num(t.up)} ${them} at ${at} also asked to wait`];
  if (t.boom) return yield [`${at} now a hole`, 'Hero “did hear ticking”'];
  if (t.left) {
    if (t.lost > 0) return yield [`Hero leaves, ${few(t.lost)} ${t.lost === 1 ? 'hostage does' : 'hostages do'} not`, `Crowd outside ${at} falls silent, then doesn\u2019t`];
    if (t.saved > 0 && t.held === 0) return yield ['Hostages out, hero out, gang still in', `Police inherit ${few(t.up)} ${them} and a difficult evening`];
    if (t.saved > 0) return yield [`${num(t.saved)} freed, ${few(t.held)} left behind`, 'Families ask how the choice was made'];
    if (!t.spotted && !t.ko && !t.tied && !t.dead) return yield ['Hero looks at building, goes home', 'Witnesses describe \u201ca lot of crouching\u201d'];
    if (t.wounded) return yield ['Hero shot, limps off', `${Them} described as \u201cpleased with themselves\u201d`];
    return yield ['Caped figure leaves job half done', `${num(t.up)} ${them} still inside ${at}, now annoyed`];
  }
  if (t.lost > 0 && t.lost === t.hostages) return yield ['Nobody saved', `Every hostage at ${at} is dead. So are the questions about whether he helps`];
  if (t.lost > 0) return yield [t.dead === t.men ? 'Bloodbath takes hostage with it' : `${num(t.lost)} ${t.lost === 1 ? 'hostage' : 'hostages'} dead at ${at}`, t.dead > 2 ? 'Mayor asks which side the cape is on' : 'Hero \u201cdid his best\u201d, says nobody we spoke to'];
  if (t.copLost > 1) return yield [`${num(t.copLost)} officers down at ${at}`, 'Chief asks who made all that noise'];
  if (t.up > 0) { // the job's done and some of them are still in there
    const rest = `${num(t.up)} ${them}`; if (t.goal === 'steal') return yield [`Stolen ${t.what} stolen back`, `${rest} found guarding an empty shelf`]; if (t.goal === 'bomb') return yield [`${at} fails to explode`, 'Reporter who drove across town for it “delighted, obviously”'];
    if (t.goal === 'boss') return yield t.boss === 'dead' ? [`${t.what} retires, suddenly`, `${rest} now “between managers”`] : [`${t.what} out cold`, `${rest} still waiting for instructions`]; if (t.goal === 'free') return yield [t.saved === 1 ? 'Hostage walks out the front' : 'Hostages walk out the front', `${rest} still guarding them, police say`];
  }
  if (t.dead === t.men) yield ['Nobody left to arrest', t.hostages ? 'Freed hostages thank hero, ask to sit further away from him' : `Police describe scene at ${at} as \u201cquiet, now\u201d`];
  if (t.copLost) yield [`Officer down at ${at}`, 'Chief asks who made all that noise'];
  if (t.copDown > 1) yield ['Police raid ends with police asleep', 'Officers “tucked in”, say neighbours'];
  if (t.police >= t.men / 2) yield ['Police arrive, shoot everybody', 'Hero seen holding their coats'];
  if (t.arrests > 2) yield [`${num(t.arrests)} arrested at ${at}`, 'Police thank caped passer-by for the noise'];
  if (t.spotted === 0 && t.dead === 0 && t.windows === 0) yield [`${num(t.men)} ${them} asleep, nobody saw a thing`, 'Building manager reports everything exactly where he left it'];
  if (t.tied > 1 && t.dead === 0) yield [`${num(t.tied)} ${them} found gift-wrapped`, 'Police “touched”'];
  if (t.returned > 1) yield ['Return to sender', `${Them} shot by their own bullets. Lawyers baffled`];
  if (t.shattered > 0) yield ['Suspect in pieces', 'Police ask for a dustpan, and quiet'];
  if (t.burnt > 1) yield ['If looks could kill', `Hero looks at ${few(t.burnt)} ${them}`];
  if (t.rammed >= 3 && t.dead === 0) yield [`${Them} fly across room, land in custody`, 'Physics teacher asks for the footage'];
  if (t.walls >= 3) yield ['Hero saves everything but the building', `Structural engineer seen weeping outside ${at}`];
  if (t.thrown > 0 && t.dead > 0) yield ['It\u2019s raining men', 'Umbrella sales up. Officials call it “coincidence”'];
  if (t.disarmed > 1) yield [`${Them} disarmed by nobody in particular`, '“It just left my hand,” says man in custody'];
  if (t.friendly > 0) yield [`${Them} shoot each other, blame shadow`, 'Survivors insist somebody else was definitely there'];
  if (t.fired > 0 && t.dead > 1) yield ['Caped figure has a gun now', 'City unsure whether to feel safer'];
  if (t.fired === 0 && t.tied > 0 && t.dead === 0) yield ['Never fired a shot', `${num(t.tied)} surrendered to a man who may have been bluffing`];
  if (t.falls > 0) yield ['Man falls from building, had help', 'Pedestrians advised to look up'];
  if (t.dead >= t.men / 2) yield [t.hostages ? 'Rescued, and rather shaken' : `Hero? ${num(t.men)} went in, some came out`, t.hostages ? 'Hostages \u201cgrateful, mostly\u201d after watching him work' : 'City asks who exactly it has been cheering for'];
  if (t.hostages && t.dead === 0) yield [`All ${few(t.hostages)} hostages walk free`, `Nobody killed at ${at}. Reporter forced to write something nice`];
  if (t.spotted === 0) yield [`Something is in the walls at ${at}`, 'Suspect confesses to everything, asks for a nightlight'];
  if (t.volts > 1) yield [`Blackout at ${at}`, 'Power company blames weather. Weather declines to comment'];
  if (t.flown > 6) yield ['It\u2019s a bird. It\u2019s a plane. It\u2019s trespassing', 'Aviation authority opens file'];
  if (t.windows >= 4) yield ['Hero saves building, not windows', 'Glazier \u201cdelighted\u201d'];
  if (t.time < 60) yield [`${at} siege over before lunch arrived`, 'Our reporter missed it. Our reporter is sorry'];
  if (t.wounded && t.dead === 0) yield ['Shot, bleeding, still wouldn\u2019t kill them', `Caped figure leaves trail of blood and ${few(t.men)} headaches`];
  if (t.dead > 0) yield [`${Them} stopped, not all of them gently`, 'Coroner and doctor share a taxi'];
  if (t.shots > 5) yield [`${Them} miss repeatedly, regret it once`, 'Residents urged to check their wallpaper'];
  yield [`Caped figure clears ${at}`, `${num(t.men)} in custody, all complaining about their necks`];
}
