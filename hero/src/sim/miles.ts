import type { PowerId } from './powers';
import type { Run } from './run';
import { band } from './rep';
/** Ways to win. Each one, the first time, is worth something to wear and a power to look out for. A win is getting to Saturday and beating whoever is there. */
export type MileId = 'gadget' | 'alien' | 'rad' | 'occult' | 'beast' | 'skill' | 'loved' | 'feared' | 'nokill' | 'ghost' | 'stay' | 'lord';
export interface Mile { name: string; how: string; look: string; power: PowerId; met: (r: Run) => boolean }
const from = (o: string) => (r: Run) => r.origin === o;
export const MILES: Record<MileId, Mile> = {
  gadget: { name: 'Shed genius', how: 'Win with Gadgets', look: 'steel', power: 'armour', met: from('gadget') },
  alien: { name: 'Phone home', how: 'Win as an Alien', look: 'blue', power: 'lift', met: from('alien') },
  rad: { name: 'Half-life', how: 'Win with Radiation', look: 'orange', power: 'grow', met: from('rad') },
  occult: { name: 'Overdue book', how: 'Win with the Occult', look: 'robe', power: 'hex', met: from('occult') },
  beast: { name: 'House-trained', how: 'Win as an Animal', look: 'fur', power: 'wolf', met: from('beast') },
  skill: { name: 'Year twenty', how: 'Win Trained', look: 'gi', power: 'duel', met: from('skill') },
  loved: { name: 'There\u2019s a mural', how: 'Win while Loved', look: 'gold', power: 'bees', met: (r) => band(r.rep) === 2 },
  feared: { name: 'Under the bed', how: 'Win while Feared', look: 'black', power: 'raise', met: (r) => band(r.rep) === -2 },
  nokill: { name: 'Fair trial', how: 'Win with No Kill Rule', look: 'white', power: 'look', met: (r) => r.names.worn.includes('nokill') },
  ghost: { name: 'Who?', how: 'Win as a Ghost', look: 'violet', power: 'shrink', met: (r) => r.names.worn.includes('ghost') },
  stay: { name: 'Full attendance', how: 'Win, missing no calls', look: 'mint', power: 'magnet', met: (r) => r.done.every((d) => !d.left && !d.rest) },
  lord: { name: 'Notice to quit', how: 'Beat the Landlord', look: 'red', power: 'abduct', met: (r) => r.foe === 'lord' },
};
export const ALL_MILES = Object.keys(MILES) as MileId[];
/** The milestone that teaches this power, if one does. */
export const mileOf = (p: string): MileId | undefined => ALL_MILES.find((m) => MILES[m].power === p);
export const beaten = (r: Run) => { const b = r.done[r.done.length - 1]?.boss; return r.done.length >= 6 && (b === 'ko' || b === 'dead'); };
