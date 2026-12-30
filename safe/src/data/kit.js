// Equipment. One person can carry two things, and there's only ever one of each. mod: added to their numbers. power: something extra they can do: [which, how many times a fight].
// George wanted rarity, and to feel you can get to the good stuff, so everything has a tier. tier: 1 to 4, below. A tier is what it's worth in a fight, and tools/kit.mjs measures that: run it after changing or adding anything.
export const TIERS = [null,
  { name: 'Standard', color: '#9fb0d6', loops: 2 },     // loops: how many times round the workshop one takes
  { name: 'Custom', color: '#4fb4ff', loops: 4 },
  { name: 'Prototype', color: '#ffb83d', loops: 6 },
  { name: 'Nest-made', color: '#b487ff', loops: 8 },   // out of what's found in the nest. Only from beating it, or once Grub has shown the workshop how
];
export const KIT = {
  // ---- standard: one small thing each ----
  plates: { tier: 1, name: 'Ceramic plates', text: '2 more health.', mod: { hp: 2 } },
  scope: { tier: 1, name: 'Smart scope', text: '10 more aim.', mod: { aim: 10 } },
  drum: { tier: 1, name: 'Bigger magazine', text: '2 more shots before reloading.', mod: { ammo: 2 } },
  keen: { tier: 1, name: 'Laser sight', text: '20 more critical chance.', mod: { crit: 20 } },
  sleeve: { tier: 1, name: 'Bite sleeves', text: 'Bites do 1 less damage.', mod: { bite: 1 } },
  glass: { tier: 1, name: 'Night glasses', text: 'Sees 3 tiles further.', mod: { sight: 3 } },
  soles: { tier: 1, name: 'Soft soles', text: 'Reaction shots at them are half as likely to hit.', mod: { light: 1 } },
  flares: { tier: 1, name: 'Flare pistol', text: 'Can use Flare once in every fight.', power: ['flare', 1] },
  spare: { tier: 1, name: 'Frag grenade', text: 'Can use Frag once in every fight.', power: ['frag', 1] },
  // ---- custom: something you'd notice ----
  boots: { tier: 2, name: 'Running boots', text: 'Moves 1 tile further on each action.', mod: { move: 1 } },
  hollow: { tier: 2, name: 'Hollow points', text: '1 more damage with every shot that hits.', mod: { dmg: 1 } },
  loader: { tier: 2, name: 'Auto-loader', text: '1 more shot, and reloading costs no action.', mod: { ammo: 1, autoload: 1 } },
  cell: { tier: 2, name: 'Spare battery', text: 'Their powers are ready a turn sooner.', mod: { cd: 1 } },
  dressing: { tier: 2, name: 'Field dressing', text: 'Can use Patch up once in every fight.', power: ['patch', 1] },
  bipod: { tier: 2, name: 'Bipod', text: "20 more aim, if they haven't moved this turn.", mod: { still: 20 } },
  barbs: { tier: 2, name: 'Barbed plates', text: '1 more health. Anything that bites them takes 2 damage.', mod: { hp: 1, barbs: 2 } },
  mask: { tier: 2, name: 'Sealed mask', text: '1 more health. Acid, poison and screams do nothing to them.', mod: { hp: 1, sealed: 1 } },
  motion: { tier: 2, name: 'Motion tracker', text: 'Sees 2 tiles further, and 25 more aim on reaction shots.', mod: { sight: 2, watch: 25 } },
  stim: { tier: 2, name: 'Stim patches', text: 'One more action on the first turn of every fight.', mod: { stim: 1 } },
  // ---- prototypes: they change how somebody fights ----
  legs: { tier: 3, name: 'Powered legs', text: 'Moves 2 tiles further on each action.', mod: { move: 2 } },
  brain: { tier: 3, name: 'Targeting computer', text: '15 more aim and 25 more critical chance.', mod: { aim: 15, crit: 25 } },
  shot: { tier: 3, name: 'Adrenaline', text: 'The first time they would go down in a fight, they stay up with 1 health.', mod: { adrenaline: 1 } },
  react: { tier: 3, name: 'Reactive plates', text: '2 more health. The first hit in every fight only does 1 damage.', mod: { hp: 2, react: 1 } },
  core: { tier: 3, name: 'Tungsten rounds', text: '1 more damage. Goes straight through armour and low cover.', mod: { dmg: 1, pierce: 1 } },
  camo: { tier: 3, name: 'Optic cloak', text: 'Can use Slip, or use it 2 turns sooner.', power: ['slip'] },
  wall: { tier: 3, name: 'Barrier projector', text: 'Can use Barrier, or use it 2 turns sooner.', power: ['barrier'] },
  trauma: { tier: 3, name: 'Trauma kit', text: 'Can use Patch up twice in every fight.', power: ['patch', 2] },
  sentry: { tier: 3, name: 'Sentry rig', text: 'Overwatch takes two shots, not one, with 15 more aim.', mod: { twice: 1, watch: 15 } },
  // ---- made out of what was in the nest ----
  shell: { tier: 4, name: 'Shell plates', text: '4 more health, and bites do 1 less damage.', mod: { hp: 4, bite: 1 } },
  resin: { tier: 4, name: 'Resin rounds', text: '2 more damage with every shot that hits.', mod: { dmg: 2 } },
  wraps: { tier: 4, name: 'Silk wraps', text: 'Moves 2 tiles further, and nothing gets a reaction shot at them.', mod: { move: 2, ghost: 1 } },
  lens: { tier: 4, name: 'Hawk eye', text: '25 more aim, and sees 3 tiles further.', mod: { aim: 25, sight: 3 } },
  jelly: { tier: 4, name: 'Royal jelly', text: '2 more health, and gets 1 back at the start of every turn.', mod: { hp: 2, regen: 1 } },
  claw: { tier: 4, name: 'Mantis claw', text: '2 more health. Can use Lunge, or use it every turn.', mod: { hp: 2 }, power: ['lunge'] },
  skin: { tier: 4, name: 'Shed skin', text: '10 more aim. After a kill, nothing can see them until their next turn.', mod: { aim: 10, shed: 1 } },
  gland: { tier: 4, name: 'Blister rounds', text: '1 more damage. Anything they shoot dead bursts: 3 to every Ant beside it.', mod: { dmg: 1, gland: 3 } },
};
export const ofTier = n => Object.keys(KIT).filter(k => KIT[k].tier === n), PLAIN = Object.keys(KIT).filter(k => KIT[k].tier < 4), RARE = ofTier(4);
// How likely each tier is, for one thing. The row is how good things have got: the workshop starts at the top and goes down one for every step bought from Grub, and one more once the nest has been beaten.
// The last column is only counted if the workshop knows how (see plans() in sim/house.js).
export const ODDS = [[62, 33, 5, 0], [42, 44, 14, 0], [22, 48, 30, 0], [8, 40, 40, 12], [0, 28, 50, 22]];
// What a job pays with. The row is how bad the street was (0 to 2), and one more after the nest. It's the best thing on offer; the rest are the same or worse
export const PAYS = [[55, 40, 5], [22, 62, 16], [0, 65, 35], [0, 45, 55]];
// What going down leaves you with, if you live. It wears off, sooner if you rest.
export const WOUNDS = {
  ribs: { name: 'Cracked ribs', text: '2 less health', mod: { hp: -2 } }, arm: { name: 'Bad arm', text: '10 less aim', mod: { aim: -10 } },
  leg: { name: 'Bad leg', text: 'Moves 1 tile less', mod: { move: -1 } }, eye: { name: 'Blurred sight', text: 'Sees 2 tiles less', mod: { sight: -2 } },
};
// Coming back alive makes people better, all the way through a run. fights: how many it takes. gives: what that step adds to everything before it, and text says so on screen.
// George says a whole story run will be about three times as long as the nine nights there are now, so these are spread over 27. In a run that long, anybody who goes out most nights gets to 27 or so,
// and somebody who trains every day as well gets to 36 (three sessions are a fight). In nine nights the best of them get to Elite. To add one, add a row.
// choice: whoever gets here also picks one of two things only they can do. They're in data/skills.js, a pair for each of these rows.
export const RANKS = [
  { fights: 0, name: 'New', gives: {}, text: '' },
  { fights: 1, name: 'Blooded', gives: { crit: 5 }, text: '5 more critical chance' },
  { fights: 2, name: 'Steady', gives: { aim: 5 }, text: '5 more aim' },
  { fights: 4, name: 'Seasoned', gives: { hp: 1 }, text: '1 more health' },
  { fights: 6, name: 'Hardened', gives: { aim: 5, hp: 1 }, text: '5 more aim, 1 more health', choice: true },
  { fights: 8, name: 'Veteran', gives: { crit: 10 }, text: '10 more critical chance' },
  { fights: 11, name: 'Elite', gives: { cd: 1 }, text: 'Powers ready a turn sooner' },
  { fights: 14, name: 'Ace', gives: { dmg: 1 }, text: '1 more damage with every shot', choice: true },
  { fights: 17, name: 'Fearless', gives: { aim: 5, hp: 1 }, text: '5 more aim, 1 more health' },
  { fights: 21, name: 'Relentless', gives: { move: 1 }, text: 'Moves 1 tile further', choice: true },
  { fights: 25, name: 'Unbroken', gives: { hp: 2 }, text: '2 more health' },
  { fights: 30, name: 'Legend', gives: { stim: 1 }, text: 'An extra action on the first turn' },
];
RANKS.reduce((all, r) => { r.mod = { ...all }; for (const k in r.gives) r.mod[k] = (r.mod[k] || 0) + r.gives[k]; return r.mod; }, {});   // mod: all of it so far
// what getting there is worth, in words
export const brings = r => r.text + (r.choice ? ', a new ability' : '');
// drill: sessions in the training room. Three of those count as a fight
const seen = p => p.fights + (p.drill || 0) / 3;
export const rankOf = p => [...RANKS].reverse().find(r => seen(p) >= r.fights - 1e-6);
// the one after that, and how many more fights it takes
export const nextRank = p => { const r = RANKS[RANKS.indexOf(rankOf(p)) + 1]; return r && { ...r, left: Math.ceil(r.fights - seen(p) - 1e-6) }; };
