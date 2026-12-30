import { caught, down, law } from './sim/sim';
import { FOES, type FoeId } from './sim/foes';
import { gang } from './sim/police';
import { sent, squad } from './sim/hit';
import { freed } from './sim/lags';
import type { World } from './sim/sim';
import { bill } from './sim/wreck';
export interface Tally { /** Whose contraption you got out of. */ trap?: FoeId; /** Some men were sent for you: whose, how many, how many you put down and how many of those won't get up. */ squad?: { by: FoeId; n: number; down: number; dead: number }; /** How many of the prisoners you let out. */ loosed?: number; /** How many of them got away, whether you'd let the lot out, how many of the gang were flattened by a gate, and whether one of them was the quiet one. */ nick?: { free: number; riot: boolean; flat: number; quiet: boolean }; /** How many of them ended up as somebody's dinner, and whose. */ eaten?: number; ate?: string; /** The goat's out; and the monkeys, with how many guns. */ goat?: boolean; apes?: number; /** How many of them came down by parachute; whether it came down with them; and whether it got into the clouds. */ chutes?: number; landed?: boolean; clouds?: boolean; /** It isn't walking any more. */ halted?: boolean; /** Seconds left when you stopped it. */ spare?: number; /** Got off before it was stopped. */ fled?: boolean; /** Who ended up with the case: you, the police, or whoever drove off with it. */ bag?: 'you' | 'law' | 'gone'; /** Did he ever run for it? */ bolted?: boolean; /** Something up the exhaust (1), or the car blown up (2). */ jam?: 0 | 1 | 2; /** Off a ladder you pushed; and whether they got a shot at whoever you were looking after. */ toppled: number; nudged: boolean; /** Furniture broken; what everything broken will cost; and what most of that was. */ smashed: number; bill: number; most: string; leaps: number; /** The furthest anybody fell, in metres. */ plunge: number; /** Went in at all; powers used; most down in three seconds; down while hurt; out of windows. */ inside: boolean; used: number; zaps: number; flurry: number; hurtful: number; outed: number; crushed: number; soaked: number; mown: number; sort: string; /** What was on, whether it finished, how it was going down, and what stopped it. */ show?: { play: string; title: string; on: boolean; claps: number; why: number }; felled: number; laid: number; roped: number; zapped: number; thumped: number; turned: number; id: string; men: number; time: number; ko: number; dead: number; up: number; pounces: number; quiet: number; windows: number; spotted: number; shots: number; friendly: number; noise: number; wounded: boolean; falls: number; burnt: number; shattered: number; returned: number; rammed: number; walls: number; volts: number; flown: number; disarmed: number; thrown: number; tied: number; fired: number; oops: number; held: number; saved: number; lost: number; untied: number; executed: number; brawl: number; hostages: number; left: boolean; burst: number; boom: boolean; broke: string[]; /** Arrested on evidence, without a fight. */ proof: boolean; goal: string; what: string; foe: string; boss: string; police: number; arrests: number; cops: boolean; copDown: number; copKill: number; copLost: number; copFreed: number; nicked: boolean; place?: string; them?: string }
type Feat = [string, string, (t: Tally) => boolean];
const ALL: Feat[] = [
  ['saved', 'Every hostage saved', (t) => t.saved === t.hostages], ['mercy', 'Nobody dies', (t) => t.dead + t.lost + t.copLost + t.copKill === 0], ['unseen', 'Never spotted', (t) => t.spotted === 0], ['hush', 'No glass broken', (t) => t.windows === 0],
  ['flying', 'Everyone pounced', (t) => t.pounces >= t.men], ['silent', 'Everyone taken silently', (t) => t.quiet >= t.men], ['grim', 'No survivors', (t) => t.dead === t.men && t.lost === 0], ['blitz', 'Under a minute', (t) => t.time < 60], ['own', 'They shot each other', (t) => t.friendly > 0],
];
export const featsFor = (hostages: number, goal = ''): Feat[] => ALL.filter(([k]) => (hostages > 0 || k !== 'saved') && (goal !== 'keep' || k !== 'blitz')).map((q) => (goal === 'keep' && q[0] === 'saved' ? [q[0], 'The witness lived', q[2]] : q));
export function tally(w: World, pounces: number, quiet: number, falls: number): Tally {
  const men = law(w) ? [] : gang(w).filter((g) => !sent(w, g) || g.st === 'ko' || g.st === 'dead'), sq = squad(w), G = (s: string) => men.filter((g) => g.st === s).length, H = (...s: string[]) => w.hostages.filter((q) => s.includes(q.st)).length, tied = men.filter((g) => g.st === 'ko' && g.tied).length, ko = G('ko') - tied, dead = G('dead');
  const ditched = !!w.siege && w.over === 3 && !w.cleared && !w.siege.safe && w.hostages[0].st !== 'dead'; // they came in after you'd gone
  // the clock runs from the moment you go in to the moment it was over: watching first is free
  const cost = bill(w); const c = w.courier; return { ...(w.lv.trap ? { trap: w.lv.trap.by } : {}), ...(sq.length ? { squad: { by: w.hit!.by, n: sq.length, down: sq.filter((g) => g.st === 'ko' || g.st === 'dead').length, dead: sq.filter((g) => g.st === 'dead').length } } : {}), ...(w.place?.halt ? { halted: true, ...(w.lv.goal?.k === 'stop' ? { spare: Math.max(1, Math.ceil(w.fuse)) } : {}) } : {}), ...(w.over === 3 && w.place?.left && w.lv.goal?.k === 'stop' ? { fled: true } : {}), ...(c ? { bolted: c.runs > 0, jam: c.car.bad, ...(c.ph === 'gone' ? { bag: 'gone' as const } : c.law ? { bag: 'law' as const } : w.items[0] || w.cleared ? { bag: 'you' as const } : {}) } : {}), ...(w.air ? { chutes: w.guards.filter((g) => (g.pack ?? 0) > 1).length, landed: !!w.air.fall, clouds: !!w.place?.crash } : {}), ...(w.zoo ? { eaten: w.zoo.eaten, ate: w.zoo.ate, goat: w.zoo.goat, apes: w.zoo.apes.filter((a) => a.gun).length } : {}), ...(w.nick ? { nick: { free: w.mob?.free ?? 0, riot: w.nick.riot, flat: w.nick.flat, quiet: !!w.mob?.lags.some((q) => q.crime === 'quiet' && q.st === 'gone' && q.cell >= 0) } } : {}), ...(freed(w) > 0 ? { loosed: freed(w) } : {}), toppled: w.siege?.fell ?? 0, nudged: (w.siege?.hits ?? 0) > 0, smashed: w.stats.smashed, bill: cost.sum, most: cost.most, leaps: w.stats.leaps, plunge: w.stats.plunge, inside: w.went, used: w.stats.used, zaps: w.stats.zaps, flurry: w.stats.flurry, hurtful: w.stats.hurtful, outed: w.stats.outed, crushed: w.stats.crushed, soaked: w.stats.soaked, mown: w.stats.mown, sort: w.lv.sort ?? '', ...(w.show && w.lv.show ? { show: { play: w.lv.show.play, title: w.lv.show.title, on: w.show.on, claps: w.show.claps, why: w.show.why } } : {}), place: w.lv.place, them: w.lv.them, id: w.lv.id, men: men.length, time: w.entered ? Math.max(0, (w.cleared || w.tick) - w.entered) / 60 : 0, ko, dead, burnt: w.stats.burnt, shattered: w.stats.shattered, returned: w.stats.returned, rammed: w.stats.rammed, walls: w.stats.walls, volts: w.stats.volts, flown: w.stats.flown, disarmed: w.stats.disarmed, thrown: w.stats.thrown, tied, fired: w.stats.fired, oops: w.stats.oops, up: men.length - ko - tied - dead, pounces, quiet, falls, windows: w.stats.glass, spotted: w.stats.spotted, shots: w.stats.shots, friendly: w.stats.friendly, turned: w.stats.turned, noise: w.stats.noise, wounded: w.hero.wounds > w.carried, held: w.cleared ? 0 : H('held'), saved: ditched ? 0 : H('free', 'safe') + (w.cleared ? H('held') : 0), // with nobody left to hold them, the police can do the untying
     lost: H('dead') + +ditched, untied: w.stats.untied, burst: w.stats.burst, boom: w.boom, broke: w.broke, goal: w.lv.goal?.k ?? 'clear', what: w.lv.goal?.what ?? '', foe: w.lv.goal?.v ?? '', boss: ((b) => (b.length && b.every(down) ? (b.some((g) => g.st === 'dead') ? 'dead' : 'ko') : caught(w) ? 'ko' : b[0]?.st ?? ''))(w.guards.filter((g) => g.boss)), executed: w.stats.executed, brawl: w.stats.brawl, hostages: w.hostages.length, left: w.over === 3,
    police: w.stats.police, arrests: w.stats.arrests, cops: !!w.cops?.here || law(w), copDown: w.stats.copDown, copKill: w.stats.copKill, copLost: w.stats.copLost, copFreed: w.stats.copFreed, nicked: !!w.cops?.nicked, proof: caught(w) && w.guards.some((g) => g.boss && !down(g)), felled: w.stats.felled, laid: men.filter((g) => g.put > 0 && g.st !== 'dead').length, roped: men.filter((g) => g.put === 1 && g.st !== 'dead').length, zapped: men.filter((g) => g.by === 2).length, thumped: men.filter((g) => g.by === 1).length };
}
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'], num = (n: number) => NUM[n] ?? String(n), few = (n: number) => num(n).toLowerCase();
const PLACE: Record<string, [string, string]> = { mercer: ['Mercer Street', 'gunmen'], bank: ['Halcyon Savings', 'robbers'], flats: ['Calloway Flats', 'gang members'] };
/** The most newsworthy true thing wins, unless the paper has already run it this week. */
export function headline(t: Tally, ran: [string, string][] = []): [string, string] {
  const on = (q: string) => ((t.sort === 'mech' || t.sort === 'blimp') && t.place ? q.split(` at ${t.place}`).join(` ${t.sort === 'mech' ? 'on' : 'aboard'} ${t.place}`).split(` outside ${t.place}`).join(` under ${t.place}`) : q), all = [...stories(t)].map(([a, b]): [string, string] => [on(a), on(b)]), old = ([a, b]: [string, string]) => ran.some(([x, y]) => x.slice(0, 12) === a.slice(0, 12) || y === b); return all.find((s) => !old(s)) ?? all[0];
}
/** "One robber", "Six robbers". */
export const some = (n: number, them: string) => `${num(n)} ${n === 1 ? (them.endsWith('men') ? them.slice(0, -2) + 'an' : them === 'thieves' ? 'thief' : them.replace(/s$/, '')) : them}`;
const low = (s: string) => s[0].toLowerCase() + s.slice(1);
/** What they found in his cellar, when they went to look. */
const LEFT: Record<FoeId, [string, string]> = {
  lord: ['Room in cellar now a foot wide', 'Landlord has it down as a studio'], twins: ['Two saws found in cellar', 'They had cut a chair in half'], surgeon: ['Laser cuts chair in half', 'Doctor Again had been hoping for more'], major: ['Lion found asleep in cellar', 'It had eaten a chair'],
  overtime: ['Hero gets out with seconds to spare', 'Overtime wants them back'], switch: ['Grand piano dropped on empty chair', 'Piano was insured. Chair wasn\u2019t'], everyman: ['Briefcase explodes in empty room', 'Everyman says he left it by mistake'], hush: ['Cellar found full of sand', 'Nobody heard a thing'],
  clown: ['Cannon goes off in cellar', 'The audience had already left'], whaler: ['Shark found in cellar', 'Fire brigade asked for a bigger van'], inspector: ['9.14 arrives in cellar', 'Passengers asked to leave by the stairs'], foreman: ['Chair driven nine feet into ground', 'Foreman had meant somebody to be in it'],
};
/** The headline says what happened. The line under it adds a plain fact, or a joke that makes sense on its own. */
function* stories(t: Tally): Generator<[string, string]> {
  const [at, them] = t.place ? [t.place, t.them ?? 'gunmen'] : (PLACE[t.id] ?? PLACE.mercer), Them = them[0].toUpperCase() + them.slice(1);
  const men = (n: number) => some(n, them), held = (n: number) => some(n, 'hostages'), police = (n: number) => some(n, 'police officers'), still = t.up ? `${men(t.up)} still inside ${at}` : `Police now clearing up at ${at}`;
  if (t.goal === 'out') {
    if (t.trap) { yield LEFT[t.trap]; return yield ['Hero gets out of chair', `${FOES[t.trap].name} had other plans for him`]; }
    if (t.copKill) return yield [`Hero kills ${t.copKill === 1 ? 'officer' : low(police(t.copKill))} in breakout`, 'Police told to shoot on sight'];
    if (t.cops && !t.spotted) return yield ['Police lose prisoner', 'The chair is still there']; if (t.cops) return yield ['Hero breaks out of police station', t.copDown ? `${police(t.copDown)} off work with headaches` : 'He signed out, say officers'];
    if (t.dead && t.dead === t.men) return yield ['Kidnappers found dead', 'Police looking for whoever they kidnapped']; if (!t.spotted) return yield ['Kidnapped hero walks home', 'Gang still guarding an empty chair'];
    return yield ['Hero escapes gang hideout', 'It was under a launderette the whole time'];
  }
  if (t.oops > 0 && t.goal === 'keep') return yield ['Hero kills witness he was guarding', 'Gang sends flowers']; if (t.oops > 0) return yield [`Hero kills ${t.oops === 1 ? 'hostage' : low(held(t.oops))}`, t.saved ? `${some(t.saved, 'others')} got out of ${at} alive` : `Police want a word about ${at}`];
  if (t.goal === 'keep') { // they came for one person
    const who = t.what.replace(/^the /, ''), Who = who[0].toUpperCase() + who.slice(1); if (t.left && !t.boom && !t.nicked) return yield [`Hero leaves, ${who} killed`, `Gang at ${at} held the door for him`];
    if (t.lost) { yield [`Witness killed at ${at}`, t.up || t.men === t.dead + t.ko + t.tied ? 'The hero was in the building at the time' : 'Gang left the way they came']; return yield [`${Who} dead, trial off`, `Killers got into ${at} past the hero`]; }
    if (!t.boom && !t.nicked && !t.copKill && t.copLost < 2) {
      if (t.toppled > 1) yield [`${men(t.toppled)} fall into the street at ${at}`, `The ${who} they came for watched from the window`]; if (!t.wounded && !t.nudged && t.dead === 0) yield [`${Who} to give evidence in court`, `${men(t.men)} went to ${at} to stop that. They will be there too`]; if (t.nudged) yield [`${Who} shot, will still testify`, `“Just try and stop me,” says ${who}`]; if (t.dead === t.men) yield [`${Who} safe, gang dead`, `There is nobody left to give evidence against`];
      yield [`Gang fails to silence ${who}`, `${men(t.men)} tried. ${Who} “has plenty to say”`]; yield [`Witness safe at ${at}`, 'Police to replace doors, windows and lock'];
    }
    t = { ...t, hostages: 0, saved: 0 };
  }
  if (t.copKill > 0) return yield [`Hero kills ${t.copKill === 1 ? 'police officer' : low(police(t.copKill))}`, 'Police told to shoot on sight'];
  if (t.nicked) return yield [`Hero arrested at ${at}`, t.up ? still : 'Officers ask for an autograph, then fingerprints'];
  if (t.boom && t.goal === 'stop') { if (!t.left) yield [`${at} walks into ${t.what}`, 'Hero was aboard at the time']; yield [`Walking robot flattens ${t.what}`, t.left ? 'Hero had got off the stop before' : 'Hero was at the controls']; return yield [`${t.what[0].toUpperCase() + t.what.slice(1)} destroyed by walking robot`, t.left ? 'Hero seen walking the other way' : 'Hero “nearly had it”']; }
  if (t.goal === 'stop' && t.what === 'clouds' && t.left) { if (!t.clouds) yield ['Gang gets away in airship', 'Hero seen parachuting the other way']; yield [`${at} lost in cloud`, 'Hero later seen parachuting out of it']; return yield ['Airship vanishes into cloud', 'Police have asked everyone to look up']; }
  if (t.boom) return yield [`Bomb destroys ${at}`, t.left ? 'Hero was outside at the time' : 'Hero was inside at the time'];
  const F = FOES[t.foe as FoeId]; if (t.goal === 'lord' && t.foe !== 'lord' && F) {
    if (t.left && t.lost) return yield [`Hero walks out, ${low(held(t.lost))} dead`, `${F.name} still in business`];
    if (t.proof && !t.lost) return yield [`${F.name} arrested at last`, 'Evidence handed in by “a man in a cape”'];
    if (t.left) return yield [F.left[0], t.saved ? `Took ${low(held(t.saved))} with him, at least` : F.left[1]];
    if (t.boss === 'dead' && t.dead === t.men) return yield [`${F.place} is empty`, `${F.what[0].toUpperCase() + F.what.slice(1)} and everyone else there is dead`];
    if (t.boss === 'dead') return yield F.dead; if (t.boss === 'ko') return yield t.lost ? [`${F.name} caught, ${low(held(t.lost))} dead`, still] : F.caught;
  }
  if (t.goal === 'lord' && t.foe === 'lord' && (t.boss === 'dead' || t.boss === 'ko')) { // the end of the week
    if (t.proof && !t.lost) return yield ['Landlord’s own books get him arrested', 'He kept receipts for everything'];
    if (t.boss === 'dead' && t.dead === t.men) return yield ['Eden Tower is vacant', 'Everyone who worked there is dead'];
    if (t.boss === 'dead') return yield [t.dead === 1 ? 'Only the Landlord died' : 'Landlord killed in his own penthouse', t.up ? `${men(t.up)} looking for work` : 'Lights went out all over Eden Tower'];
    if (t.dead + t.lost === 0 && t.spotted === 0) return yield ['Landlord arrested, saw nothing', 'He had 30 cameras'];
    if (t.dead + t.lost === 0) return yield ['Landlord led out in handcuffs', 'Nobody killed at Eden Tower. He asked for a receipt'];
    return yield [t.lost ? `Landlord caught, ${low(held(t.lost))} dead` : 'Landlord caught at last', t.up ? `${men(t.up)} still in the building, rent unpaid` : 'Hero cut the power, then the queue'];
  }
  if (t.left && t.goal === 'lord') return yield ['Hero visits Landlord, leaves', t.saved ? `Took ${low(held(t.saved))} with him, at least` : 'Rents to go up on Monday'];
  if (t.squad && t.lost === 0 && t.goal !== 'lord') { // somebody had some men sent round
    const { by, n, down: d, dead } = t.squad, B = FOES[by].name, s = by === 'twins' ? '' : 's';
    if (d === n) { if (dead === n) yield [`${B} send${s} hit squad after hero`, `${num(n)} went. There will be ${few(n)} funerals`]; yield [`${B} send${s} hit squad to ${at}`, 'Hero sends it back']; }
    else if (!t.wounded || t.left) yield [`Hit squad searches ${at} for hero`, d ? `He was behind ${d === 1 ? 'one' : few(d)} of them` : 'He had already gone home'];
  }
  if (t.left && t.bag === 'gone') { yield [`Courier gets away with ${t.what}`, `Man in cape seen running after car at ${at}`]; return yield [`${t.what[0].toUpperCase() + t.what.slice(1)} leave ${at} at speed`.replace(/^(Silver|Payroll|Prize money) leave /, '$1 leaves '), 'Hero did not get the number plate']; }
  if (t.left) {
    if (t.lost > 0) return yield [`Hero walks out, ${low(held(t.lost))} dead`, still];
    if (t.saved > 0 && t.held === 0) return yield [`${held(t.saved)} saved, gang left behind`, still];
    if (t.saved > 0) return yield [`${held(t.saved)} saved, ${few(t.held)} left behind`, still];
    if (!t.spotted && !t.ko && !t.tied && !t.dead && !t.windows && !t.copDown) return yield ['Hero turns up, does nothing, leaves', `Witnesses at ${at} describe “a lot of crouching”`];
    if (t.goal === 'bomb' && !t.up) return yield ['Hero leaves the bombs behind', `Bomb squad at ${at} asks him to call back`];
    if (t.wounded) return yield [`Hero hurt, flees ${at}`, still];
    return yield [`Hero gives up on ${at}`, still];
  }
  if (t.lost > 0 && t.lost === t.hostages) return yield [t.lost === 1 ? `Hostage dead at ${at}` : `Every hostage dead at ${at}`, 'Rescue ends with nobody rescued'];
  if (t.lost > 0) return yield [`${held(t.lost)} dead at ${at}`, t.saved ? `${some(t.saved, 'others')} made it out alive` : `${some(t.held, 'others')} still being held`];
  if (t.copLost > 1) return yield [`${police(t.copLost)} down at ${at}`, 'Raid goes wrong after noise from inside'];
  if (t.goal === 'courier' && t.jam === 1 && t.bag === 'you' && (t.up > 0 || !t.dead)) yield [t.bolted ? `Getaway car won\u2019t start outside ${at}` : `Getaway driver still waiting outside ${at}`, 'Police remove potato from exhaust'];
  if (t.up > 0) { // the job's done and some of them are still in there
    if (t.goal === 'steal') { yield [`Hero recovers stolen ${t.what}`, `${men(t.up)} at ${at} yet to notice`]; return yield [`Stolen ${t.what} returned`, `Taken from ${at} under the ${t.up === 1 ? 'nose' : 'noses'} of ${low(men(t.up))}`]; }
    if (t.goal === 'courier') { if (t.bag === 'law') yield [`Police find ${t.what} on floor at ${at}`, 'Courier says he had only just dropped them'.replace('them', /^(silver|payroll|prize money)$/.test(t.what) ? 'it' : 'them')]; else if (!t.bolted) yield [`Courier puts case down, loses ${t.what}`, `He was only looking the other way for a second`]; yield ['Getaway car leaves without courier', `Hero has the ${t.what}`]; return yield [`Courier stopped with ${t.what}`, `His car was waiting outside ${at}`]; }
    if (t.goal === 'bomb') { yield [`Hero stops bomb attack on ${at}`, `Building still standing, ${low(men(t.up))} still in it`]; return yield [`Bombs found and defused at ${at}`, 'Reporter who came for the explosion sent home']; }
    if (t.goal === 'stop' && t.sort === 'blimp') { if (t.spare && t.spare < 11) yield [`Airship brought down ${few(t.spare)} ${t.spare === 1 ? 'second' : 'seconds'} from cloud`, 'It has landed across two bus stops']; yield ['Airship comes down in town centre', `${men(t.up)} asking where they are`]; return yield [`${at} brought down`, 'It is taking up nine parking spaces']; }
    if (t.goal === 'stop') { if (t.spare && t.spare < 11) yield [`Walking robot stopped ${few(t.spare)} ${t.spare === 1 ? 'second' : 'seconds'} from ${t.what}`, 'Staff had been told to form a queue']; yield [`Walking robot stops short of ${t.what}`, `${men(t.up)} still aboard, asking for directions`]; return yield [`${t.what[0].toUpperCase() + t.what.slice(1)} saved from walking robot`, `${at} has already had a parking ticket`]; }
    if (t.goal === 'boss') { yield [t.boss === 'dead' ? `${t.what} killed at ${at}` : `${t.what} captured at ${at}`, `${men(t.up)} now looking for a new boss`]; return yield [t.boss === 'dead' ? `Gang boss dead: ${t.what}` : `Gang boss caught: ${t.what}`, `Hero left ${low(men(t.up))} behind to explain`]; }
    if (t.goal === 'free') { yield [t.saved === 1 ? `Hostage freed from ${at}` : `${held(t.saved)} freed from ${at}`, `${men(t.up)} left guarding an empty room`]; return yield ['Hostage rescue is a success', `Everyone got out of ${at}, except ${low(men(t.up))}`]; }
  }
  if (t.show && t.lost === 0 && !t.copLost) {
    const { play, on, claps, why } = t.show, it = `\u201c${t.show.title}\u201d`; if (on && play === 'tragedy' && t.dead === t.men) yield [`Everybody dies in ${it}`, `This time that included ${few(t.men)} ${them}`]; if (on && play === 'mystery' && t.dead) yield ['Real body found in murder mystery', 'The audience had already worked out who did it'];
    if (on && claps > 2) yield [`Audience applauds real fight in ${it}`, 'Most of them thought it was in the script']; if (on && !t.spotted) yield [`Gang caught during ${it}`, 'Nobody in the audience noticed']; if (on) yield [`${it} finishes on time`, `${men(t.men)} did not see the end`];
    if (!on && why === 0) yield [`${it} stopped when man really dies`, claps ? 'The audience had been clapping' : 'The audience was offered another night']; if (!on && why === 1) yield [`Shots fired during ${it}`, play === 'panto' ? 'Several children asked if they could go again' : 'The audience would like its money back']; if (!on && why === 3) yield [`Explosion stops ${it}`, 'The audience had been told there would be effects']; if (!on && why === 2) yield [`Police raid stops ${it}`, 'The audience thought they were in it'];
  }
  if (t.dead === t.men) yield [`No survivors among ${them}`, t.hostages ? `All ${few(t.men)} killed at ${at}. ${t.hostages === 1 ? 'Hostage' : 'Hostages'} safe, and very quiet` : `All ${few(t.men)} killed at ${at}`];
  if (t.copLost) yield [`Police officer down at ${at}`, 'Raid was called after noise from inside'];
  if (t.copDown > 1 && !t.dead) yield [`Hero knocks out ${low(police(t.copDown))}`, `Also ${low(men(t.men))}, in fairness`];
  if (t.bag === 'you' && t.bolted) yield [`Courier caught running with ${t.what}`, `The car was already moving, say people near ${at}`];
  if (t.police >= t.men / 2) yield [`Police raid leaves ${few(t.police)} dead`, `Hero was at ${at}, but police did the shooting`];
  if (t.arrests > 2) yield [`Police arrest ${low(men(t.arrests))}`, `Hero at ${at} let them take the credit`];
  if (t.sort === 'blimp' && t.landed && t.lost === 0) { if (t.spare && t.spare < 11) yield [`Airship brought down ${few(t.spare)} ${t.spare === 1 ? 'second' : 'seconds'} from cloud`, 'It has landed across two bus stops']; yield ['Airship comes down in town centre', 'It is taking up nine parking spaces']; yield [`${at} brought down`, `${Them} said to have gone rather quiet`]; }
  if (t.sort === 'blimp' && t.chutes && t.lost === 0) { if (t.chutes > 1) yield [`${men(t.chutes)} come down by parachute`, 'One is still in a tree']; else yield [`${men(1)} parachutes into police car park`, 'He has been asked to move it']; }
  if (t.spare && t.lost === 0 && t.sort !== 'blimp') { if (t.spare < 11) yield [`Walking robot stopped ${few(t.spare)} ${t.spare === 1 ? 'second' : 'seconds'} from ${t.what}`, 'Staff had been told to form a queue']; yield [`Walking robot stops short of ${t.what}`, `Nobody left aboard ${at} to move it`]; }
  if (t.halted && t.lost === 0 && t.sort !== 'blimp') yield ['Walking robot abandoned in road', 'It has already had a parking ticket'];
  if (t.spotted === 0 && t.dead === 0 && t.windows + t.walls + t.burst + t.smashed === 0) yield [`${men(t.men)} caught, nobody saw how`, `${at} left without a scratch`];
  if (t.tied > 1 && t.dead === 0) yield [`${men(t.tied)} left tied up for police`, 'Officers call it “thoughtful”'];
  if (t.returned > 1) yield [`${Them} shot by their own bullets`, 'Shots bounced off hero, say witnesses'];
  if (t.crushed > 0) yield [t.crushed === 1 ? 'Ton of bricks lands on man' : `Ton of bricks lands on ${few(t.crushed)} men`, 'Crane driver was at home in bed'];
  if (t.mown > 0) yield [t.mown === 1 ? 'Man knocked off lorry into traffic' : `${men(t.mown)} knocked into motorway traffic`, `${t.mown === 1 ? 'He was' : 'They were'} doing sixty at the time`];
  if (t.eaten) { const A = { lion: 'Lions', tiger: 'Tiger', bear: 'Bear', croc: 'Crocodile' }[t.ate ?? 'lion'] ?? 'Lions', s = A === 'Lions' ? 'eat' : 'eats', one = low(men(1)); if (t.eaten === 1) { yield [`${A} ${s} ${one} at ${at}`, 'Feeding time had been at four']; yield [`${men(1)} falls into ${A.toLowerCase()} enclosure`, 'He had been leaning on the sign']; } else { yield [`${men(t.eaten)} eaten at ${at}`, 'Animals not hungry this morning, say keepers']; yield [`${A} ${s} well at ${at}`, `${men(t.eaten)} still missing. Mostly`]; } }
  if (t.apes && t.lost === 0) yield [t.apes === 1 ? `Armed monkey at large in ${at}` : `${num(t.apes)} armed monkeys at large in ${at}`, 'Police are keeping back and being polite'];
  if (t.soaked > 1) yield [`${men(t.soaked)} drown at ${at}`, 'None of them had planned to swim'];
  if (t.sort === 'train' && t.lost === 0) yield t.time < 80 ? ['Train robbery over by next stop', 'Passengers asked if this was normal'] : ['Hero rides train without ticket', `${t.dead ? 'Fine has been waived' : `${Them} were travelling without one too`}`];
  if (t.sort === 'road' && t.lost === 0) yield t.time < 90 ? ['Hijack over before next exit', 'Traffic never slowed down'] : ['Man seen running along lorries', `${Them} now being collected from the verge`];
  if (t.sort === 'mech' && t.lost === 0) { if (!t.halted) yield t.time < 100 ? [`Hero on and off ${at} in four streets`, 'Walking robot did not break step'] : [`${at} walks on without crew`, 'Council asks who left it running']; yield [`${Them} thrown off walking robot`, 'Several parked cars will not be recovering']; }
  if (t.sort === 'blimp' && t.lost === 0 && !t.landed) { yield t.halted ? [`${at} drifting over city`, 'Anyone holding a rope is asked to keep hold of it'] : [`${at} flies on without crew`, 'It was last seen over Kent']; yield [`${Them} caught in mid-air`, 'Hero left by parachute']; }
  if (t.sort === 'zoo' && t.lost === 0) { if (t.goat) yield [`Goat loose after trouble at ${at}`, 'It has chased two reporters']; yield [`${Them} caught at ${at}`, 'All the animals have been counted']; yield [`Hero clears ${at}`, 'Penguins said to have clapped']; }
  if (t.nick) { const { free, riot, flat, quiet } = t.nick, out = some(free, 'prisoners'); if (quiet) yield ['Wrong man let out', 'Police will not say what he did. They have asked everyone to stay in']; if (riot && free > 1) yield [`Riot at ${at}`, `${out} still missing. One has sent a postcard`]; if (riot) yield [`Riot at ${at}`, 'Everyone accounted for. One asked to go back in']; if (free > 1) yield [`${out} missing from ${at}`, 'Hero “only wanted a hand”']; if (free === 1) yield [`One prisoner missing from ${at}`, 'He had eleven days left']; if (flat && t.lost === 0) yield [flat > 1 ? `${men(flat)} knocked out by gates` : 'Man knocked out by gate', `${at} says the gates did what gates do`]; if (t.lost === 0) { yield [`Gang breaks into ${at}`, 'Nobody can remember that happening before']; if (t.dead === 0) yield [`${Them} caught at ${at}`, 'They will not have far to go']; } }
  if (t.sort === 'fair' && t.lost === 0) yield [`Hero clears ${at}`, 'Rides ran throughout. No refunds']; if (t.sort === 'docks' && t.lost === 0 && !t.spotted) yield [`${Them} caught at ${at}`, 'Only clue was a wet footprint']; if (t.sort === 'site' && t.lost === 0 && t.spotted > 1) yield [`Gang beaten at ${at}`, 'He was the only one there without a hard hat'];
  if (t.shattered > 0) yield ['Man frozen solid, then smashed', `Police at ${at} ask for a dustpan`];
  if (t.burnt > 1) yield [`Hero’s eyes burn ${low(men(t.burnt))}`, 'Public advised not to stare back'];
  if (t.rammed >= 3 && t.dead === 0) yield [`Hero sends ${them} flying`, `All ${few(t.men)} landed in custody`];
  if (t.walls >= 3) yield ['Gang beaten, building ruined', `Hero went through ${few(t.walls)} walls at ${at}`];
  if (t.thrown > 0 && t.dead > 0) yield [`${Them} thrown around like toys`, `${num(t.dead)} did not survive ${at}`];
  if (t.disarmed > 1) yield ['Guns fly out of gang’s hands', `${Them} at ${at} swear nobody touched them`];
  if (t.turned > 0 && t.dead < t.men) yield [`${Them} turn on one of their own`, `\u201cHe started it,\u201d says survivor at ${at}`];
  if (t.friendly > t.turned) yield [`${Them} shoot each other`, `They were aiming at the hero, say police at ${at}`];
  if (t.fired > 0 && t.dead > 1) yield ['Hero now carries a gun', `${num(t.dead)} killed at ${at}`];
  if (t.fired === 0 && t.tied > 0 && t.dead === 0) yield ['Hero wins without firing a shot', `${men(t.men)} in custody, all of them alive`];
  if (t.falls > 0) yield [`Man falls to his death at ${at}`, 'Hero was standing right behind him'];
  if (t.dead >= t.men / 2) yield [`${num(t.dead)} killed at ${at}`, t.hostages ? `${t.hostages === 1 ? 'Hostage' : 'Hostages'} saved, but badly shaken` : 'City asks whose side the hero is on'];
  if (t.hostages && t.dead === 0) yield [t.hostages === 1 ? 'Hostage freed unharmed' : `${t.hostages === 2 ? 'Both' : `All ${few(t.hostages)}`} hostages freed unharmed`, `Nobody killed at ${at}, gang included`];
  if (t.spotted === 0) yield ['Gang beaten by someone they never saw', `${Them} from ${at} ask to sleep with the light on`];
  if (t.volts > 1) yield [`Hero electrocutes ${them}`, `Lights still flickering at ${at}`];
  if (t.flown > 6) yield ['Flying man seen over city', `Landed at ${at}. Air traffic control has questions`];
  if (t.windows >= 4) yield [`Hero breaks ${few(t.windows)} windows`, `Also stops ${low(men(t.men))}`];
  if (t.time < 60) yield [`${at} siege over in under a minute`, 'Our reporter was still parking'];
  if (t.wounded && t.dead === 0) yield ['Hero hurt, still spares gang', `Nobody killed at ${at}`];
  if (t.dead > 0 && t.men > t.dead) yield [`${Them} stopped, ${few(t.dead)} killed`, `${some(t.men - t.dead, 'survivors')} in custody`];
  if (t.shots > 5 && !t.wounded && !t.friendly) yield [`Gang fires ${t.shots} shots at hero, misses`, `Residents near ${at} asked to check their walls`];
  yield [`Hero clears ${at}`, t.dead ? `${num(t.dead)} of ${few(t.men)} ${them} killed` : `${men(t.men)} in custody`];
}
