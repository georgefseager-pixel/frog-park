// The S.A.F.E. House: what every room is for, how long things take, and what they're worth.
import { MOTHS } from './units.js';

// secs: how long one time round takes, before anybody speeds it up. spaces: how many people fit
export const ROOMS = {
  rest:   { name: 'Break room', icon: 'mug', spaces: 8, secs: 12, text: 'Where everybody ends up if you leave them alone. A proper rest gives them 10 more aim in their next fight.' },
  office: { name: 'Your office', icon: 'talk', spaces: 1, secs: 20, text: 'Time with you, one at a time. The better they know you, the more they can do.' },
  med:    { name: 'Medbay', icon: 'patch', spaces: 2, secs: 16, text: 'Clears one injury at a time, like cracked ribs or a bad arm. Ordinary health comes back by itself between fights.' },
  train:  { name: 'Training room', icon: 'drill', spaces: 2, secs: 22, text: 'Three sessions are worth as much as one real fight.' },
  shop:   { name: 'Workshop', icon: 'spanner', spaces: 2, secs: 26, text: 'Builds one piece of equipment at a time. Anybody can carry on what somebody else started.', line: 'One thing at a time. Anybody can finish it.' },
  lab:    { name: 'Lab', icon: 'flask', spaces: 1, secs: 24, text: 'Runs one experiment at a time, for everybody.', line: 'Open one up, and everybody does 1 more damage to that kind.' },
};
export const HOUSE = {
  siren: [38, 84],     // it goes somewhere between these, in seconds, and nobody knows when

  drill: 3,            // sessions that count as one fight
  rested: { aim: 10 },
  bond: [1, 2, 3, 4],   // how many times round the office for each level
};
// how many times round the workshop each thing takes
export const WORK = { flares: 4, soles: 4, dressing: 4, glass: 4, sleeve: 4, drum: 5, keen: 5, boots: 5, shot: 5, spare: 5, scope: 6, hollow: 6, cell: 6, plates: 6 };

// What the Lab can do. when: what has to have happened first (slain: a kind of Ant killed this run, night: how late in the run, known: how many
// kinds are already understood). gives: what it does for good. known: everybody does 1 more damage to that kind
const MANY = { grub: 'Nippers', duster: 'Dusters', hawk: 'Hawks', weaver: 'Weavers', luna: 'Lunas', atlas: 'Atlases', blister: 'Blisters', bombardier: 'Bombardiers', hornet: 'Hornets', stag: 'Stags', mantis: 'Mantises', cicada: 'Cicadas', clutch: 'clutches' }, LOOPS = { atlas: 4, stag: 4, mantis: 4, clutch: 4 };
export const EXPERIMENTS = Object.fromEntries(Object.entries(MANY).map(([k, many]) => ['open_' + k, { name: `Open up ${k === 'atlas' ? 'an' : 'a'} ${MOTHS[k].name}`, icon: 'flask', loops: LOOPS[k] || 3, when: { slain: k }, locked: `Kill one first`, gives: { known: k }, text: `Everybody does 1 more damage to ${many}, for the rest of the run.` }]));

// ---- bonds ----
export const BONDS = [
  { name: 'Hardly know you' },
  { name: 'Talking', perk: 'Hold on', text: 'They last a turn longer when they are bleeding out.' },
  { name: 'Trust', perk: 'Your word', text: 'Once in every fight, you can talk them into another action.' },
  { name: 'Close', perk: 'At their best' },   // what that means is in BETTER
  { name: 'Best friends', perk: 'Something to come back for', text: "Once in a run, the blow that should have killed them doesn't. They hold on until somebody gets to them." },   // or something more. It's worth the same
];
// the third level: one of their powers gets better. change goes over the top of what's in data/powers.js
export const BETTER = {
  rabbit: { id: 'thump', change: { dmg: 4 }, text: 'Thump does 1 more damage.' },
  frog:   { id: 'after', change: { cd: 2 }, text: 'After you is ready a turn sooner.' },
  lizard: { id: 'barrier', change: { turns: 3, text: 'A wall of hard light, 3 tiles wide. High cover for 3 turns.' }, text: 'His barrier stays up a turn longer.' },
  doctor: { id: 'patch', change: { heal: 6, text: 'Restores 6 health. Gets somebody who is down back on their feet.' }, text: 'Patch up restores 2 more health.' },
  wasp:   { id: 'mark', change: { cd: 1 }, text: 'She can use Mark every turn.' },
  shark:  { id: 'lunge', change: { dmg: [5, 7] }, text: 'Lunge does 1 more damage.' },
  alien:  { id: 'swap', change: { cd: 2 }, text: 'Swap is ready a turn sooner.' },
  ghost:  { id: 'mine', change: { dmg: 6 }, text: 'His mines do 2 more damage.' },
};
