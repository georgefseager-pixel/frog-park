import type { PowerId } from './powers';
import type { Run } from './run';
import { band } from './rep';
import { FOES, type FoeId } from './foes';
import type { Tally } from '../headline';
import { carried, COMBOS, joined, TITLES, type ComboId, type TitleId } from './titles';
/** Ways to win. Each one, the first time, is worth something to wear and a power to look out for. A win is getting to Sunday and beating whoever is there. */
export type MileId = 'any' | 'gadget' | 'alien' | 'rad' | 'occult' | 'beast' | 'skill' | 'none' | 'pal' | 'loved' | 'feared' | 'mixed' | 'deep' | 'feet' | 'stay' | 'late' | 'sofa' | 'goal' | 'rain' | 'spare' | 'hands' | 'limp' | 'fed' | TitleId | ComboId | FoeId | 'open';
export interface Mile { name: string; how: string; /** What it takes, if that isn't obvious. */ also?: string; look: string; /** Some of them only teach you how to dress. */ power?: PowerId; met: (r: Run) => boolean; /** Done in one call, any call, and nothing to do with the week. */ call?: (t: Tally) => boolean }
const from = (o: string) => (r: Run) => r.origin === o;
/** Any title will do it, including the ones nobody wants. */
const named = (t: TitleId, name: string, how: string, look: string, power: PowerId): Mile => ({ name, how: `Win ${how}`, look, power, met: (r) => carried(r.names).includes(t) });
/** Two names at once. */
const both = (c: ComboId, name: string, as: string, look: string, power: PowerId): Mile => { const l = COMBOS[c].of.map((t) => TITLES[t].name); return { name, how: `Win as ${as}`, also: l.length > 2 ? `Any two of ${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l.join(' + '), look, power, met: (r) => joined(carried(r.names), c) }; };
/** Beat them, and you've worked out how they did it. */
const versus = (f: FoeId, name: string, look: string): Mile => ({ name, how: `Beat ${FOES[f].what}`, look, ...(FOES[f].power ? { power: FOES[f].power } : f === 'lord' ? { power: 'abduct' as const } : {}), met: (r) => r.foe === f });
const once = (name: string, how: string, look: string, power: PowerId, call: (t: Tally) => boolean): Mile => ({ name, how, look, power, met: () => false, call });
export const MILES: Record<MileId, Mile> = {
  late: once('Thirty minutes or less', 'Finish a call within 20 seconds', 'pizza', 'box', (t) => t.inside && t.time <= 20),
  spare: once('Strike', 'Put five men down in three seconds', 'bowls', 'herd', (t) => t.flurry >= 5),
  rain: once('Raining men', 'Send three men through windows in one call', 'mac', 'huff', (t) => t.outed >= 3),
  deep: once('Going down', 'Drop a man three floors or more', 'bell', 'sink', (t) => t.plunge >= 10),
  feet: once('Both feet on the ground', 'Finish a call without leaping', 'mop', 'wet', (t) => t.leaps === 0 && t.inside && t.goal !== 'out'),
  goal: once('Own goal', 'Get them to shoot three of each other in one call', 'ref', 'rang', (t) => t.friendly >= 3),
  hands: once('Look, no powers', 'Take everyone down unseen, without using a power', 'blind', 'flurry', (t) => t.used === 0 && !t.fired && t.spotted === 0 && t.men >= 5 && t.up === 0),
  sofa: once('Working from home', 'Finish a call without going inside', 'cardy', 'hole', (t) => !t.inside && t.goal !== 'out'),
  limp: once('Walk it off', 'Put six men down in one call while hurt', 'devil', 'soul', (t) => t.hurtful >= 6),
  fed: once('Don\u2019t feed the animals', 'Feed a man to an animal at the zoo', 'croc', 'ape', (t) => (t.eaten ?? 0) > 0),
  open: once('Open day', 'Start a riot by opening every cell in a prison', 'arrows', 'mate', (t) => !!t.nick?.riot),
  gadget: { name: 'Shed genius', how: 'Win with Gadgets', look: 'steel', power: 'rifle', met: from('gadget') },
  alien: { name: 'Phone home', how: 'Win as an Alien', look: 'blue', power: 'lift', met: from('alien') },
  rad: { name: 'Half-life', how: 'Win with Radiation', look: 'orange', power: 'grow', met: from('rad') },
  occult: { name: 'Overdue book', how: 'Win with the Occult', look: 'robe', power: 'hex', met: from('occult') },
  beast: { name: 'House-trained', how: 'Win as an Animal', look: 'fur', power: 'wolf', met: from('beast') },
  skill: { name: 'Year twenty', how: 'Win Trained', look: 'gi', power: 'behind', met: from('skill') },
  none: { name: 'Anyone could do it', how: 'Win with Nothing', look: 'plain', power: 'trip', met: from('none') },
  pal: { name: 'Bring your kid to work', how: 'Win with your Sidekick alive', look: 'match', power: 'drone', met: (r) => r.kit.includes('side') },
  any: { name: 'Full house', how: 'Win as a Wildcard', look: 'motley', power: 'lucky', met: from('any') },
  loved: { name: 'There\u2019s a mural', how: 'Win while Loved', look: 'gold', power: 'bees', met: (r) => band(r.rep) === 2 },
  feared: { name: 'Under the bed', how: 'Win while Feared', look: 'black', power: 'raise', met: (r) => band(r.rep) === -2 },
  mixed: { name: 'Mixed reviews', how: 'Win while Divisive', look: 'half', power: 'inch', met: (r) => band(r.rep) === 0 },
  stay: { name: 'Full attendance', how: 'Win, missing no calls', look: 'mint', power: 'magnet', met: (r) => r.done.every((d) => !d.left && !d.rest) },
  pacifist: named('pacifist', 'Use your words', 'as a Pacifist', 'peace', 'forget'),
  nokill: named('nokill', 'Fair trial', 'with No Kill Rule', 'white', 'keys'),
  nomercy: named('nomercy', 'Closed casket', 'with No Mercy', 'hearse', 'melt'),
  ghost: named('ghost', 'Who?', 'as a Ghost', 'violet', 'shrink'),
  home: named('home', 'Home time', 'with Everyone Goes Home', 'hivis', 'talk'),
  cannon: named('cannon', 'Load bearing', 'as a Loose Cannon', 'hat', 'rocket'),
  untouched: named('untouched', 'Dry clean only', 'while Untouchable', 'silk', 'blink'),
  swift: named('swift', 'Double parked', 'as the Express', 'dash', 'stop'),
  badge: named('badge', 'Honorary constable', 'as a Friend of the Force', 'bobby', 'bang'),
  outlaw: named('outlaw', 'Most wanted', 'while Above the Law', 'cowboy', 'bull'),
  butcher: named('butcher', 'Nobody clapped', 'as a Hostage Killer', 'sack', 'drain'),
  quitter: named('quitter', 'Half the job', 'as a Quitter', 'bed', 'recall'),
  last: named('last', 'Third time lucky', 'on your Last Chance', 'plaster', 'sham'),
  copkiller: named('copkiller', 'Evidence', 'as a Cop Killer', 'riot', 'quick'),
  therapy: named('therapy', 'Have a lie-down', 'with Concussive Therapy', 'boxer', 'tea'),
  super: named('super', 'Batteries included', 'while Super', 'trunks', 'portal'),
  protector: both('protector', 'Safe pair of hands', 'a Lethal Protector', 'goo', 'goo'),
  legend: both('legend', 'Friend of a friend', 'an Urban Legend', 'moth', 'haunt'),
  boogey: both('boogey', 'Check the wardrobe', 'the Boogeyman', 'monster', 'peek'),
  people: both('people', 'Opened a supermarket', 'The People\u2019s Hero', 'knit', 'bounce'),
  paragon: both('paragon', 'Takes the trolley back', 'a Paragon', 'marble', 'hard'),
  ball: both('ball', 'Open plan', 'a Wrecking Ball', 'dome', 'crane'),
  villain: both('villain', 'Volcano with sea views', 'a Supervillain', 'collar', 'shark'),
  lord: versus('lord', 'Notice to quit', 'red'), twins: versus('twins', 'Two for one', 'pair'), surgeon: versus('surgeon', 'Second opinion', 'scrubs'), major: versus('major', 'Bigger game', 'safari'),
  overtime: versus('overtime', 'Time and a half', 'clock'), switch: versus('switch', 'Wrong coat', 'swapped'), everyman: versus('everyman', 'The real one', 'office'), hush: versus('hush', 'Quiet please', 'muffs'),
  clown: versus('clown', 'Nobody laughed', 'party'), whaler: versus('whaler', 'The one that got away', 'diver'), inspector: versus('inspector', 'Fare enough', 'offpeak'), foreman: versus('foreman', 'Made good', 'cone'),
};
export const GROUPS: [string, MileId[]][] = [['Win a week', ['gadget', 'alien', 'rad', 'occult', 'beast', 'skill', 'none', 'any', 'pal', 'loved', 'feared', 'mixed', 'stay']], ['Show off', ['late', 'spare', 'rain', 'deep', 'feet', 'goal', 'hands', 'sofa', 'limp', 'fed', 'open']], ['Make a name', ['pacifist', 'nokill', 'nomercy', 'ghost', 'home', 'cannon', 'untouched', 'swift', 'badge', 'outlaw', 'butcher', 'quitter', 'last', 'copkiller', 'therapy', 'super']], ['Be two things at once', ['protector', 'legend', 'boogey', 'people', 'paragon', 'ball', 'villain']], ['Beat a villain', ['lord', 'twins', 'surgeon', 'major', 'overtime', 'switch', 'everyman', 'hush', 'clown', 'whaler', 'inspector', 'foreman']]];
export const ALL_MILES = Object.keys(MILES) as MileId[];
/** The milestone that teaches this power, if one does. */
export const mileOf = (p: string): MileId | undefined => ALL_MILES.find((m) => MILES[m].power === p);
export const beaten = (r: Run) => { const b = r.done[r.done.length - 1]?.boss; return (b === 'ko' || b === 'dead'); };
