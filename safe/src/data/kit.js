// Equipment. One person can carry two things. mod: added to their numbers. power: something extra they can do.
export const KIT = {
  plates: { name: 'Ceramic plates', icon: 'armour', text: '2 more health.', mod: { hp: 2 } },
  scope: { name: 'Smart scope', icon: 'fire', text: '10 more aim.', mod: { aim: 10 } },
  boots: { name: 'Running boots', icon: 'bolt', text: 'Moves 1 tile further on each action.', mod: { move: 1 } },
  hollow: { name: 'Hollow points', icon: 'fire', text: '1 more damage with every shot that hits.', mod: { dmg: 1 } },
  drum: { name: 'Bigger magazine', icon: 'reload', text: '2 more shots before reloading.', mod: { ammo: 2 } },
  keen: { name: 'Laser sight', icon: 'eye', text: '20 more critical chance.', mod: { crit: 20 } },
  sleeve: { name: 'Bite sleeves', icon: 'brace', text: 'Bites do 1 less damage.', mod: { bite: 1 } },
  shot: { name: 'Adrenaline', icon: 'patch', text: 'The first time they would go down in a fight, they stay up with 1 health.', mod: { adrenaline: 1 } },
  cell: { name: 'Spare battery', icon: 'arc', text: 'Their powers are ready a turn sooner.', mod: { cd: 1 } },
  glass: { name: 'Night glasses', icon: 'eye', text: 'Sees 3 tiles further.', mod: { sight: 3 } },
  soles: { name: 'Soft soles', icon: 'boot', text: 'Reaction shots at them are half as likely to hit.', mod: { light: 1 } },
  dressing: { name: 'Field dressing', icon: 'patch', text: 'Can use Patch up once in every fight.', power: ['patch', 1] },
  flares: { name: 'Flare pistol', icon: 'flare', text: 'Can use Flare once in every fight.', power: ['flare', 1] },
  spare: { name: 'Frag grenade', icon: 'frag', text: 'Can use Frag once in every fight.', power: ['frag', 1] },
  // made out of what was in the nest. They only come from there
  shell: { name: 'Shell plates', icon: 'armour', text: '3 more health, and bites do 1 less damage.', mod: { hp: 3, bite: 1 }, rare: true },
  resin: { name: 'Resin rounds', icon: 'fire', text: '1 more damage and 20 more critical chance.', mod: { dmg: 1, crit: 20 }, rare: true },
  wraps: { name: 'Silk wraps', icon: 'boot', text: 'Moves 1 tile further. Reaction shots at them are half as likely to hit.', mod: { move: 1, light: 1 }, rare: true },
  lens: { name: 'Hawk eye', icon: 'eye', text: '15 more aim, and sees 2 tiles further.', mod: { aim: 15, sight: 2 }, rare: true },
};
export const PLAIN = Object.keys(KIT).filter(k => !KIT[k].rare), RARE = Object.keys(KIT).filter(k => KIT[k].rare);
// What going down leaves you with, if you live. It wears off, sooner if you rest.
export const WOUNDS = {
  ribs: { name: 'Cracked ribs', text: '2 less health', mod: { hp: -2 } }, arm: { name: 'Bad arm', text: '10 less aim', mod: { aim: -10 } },
  leg: { name: 'Bad leg', text: 'Moves 1 tile less', mod: { move: -1 } }, eye: { name: 'Blurred sight', text: 'Sees 2 tiles less', mod: { sight: -2 } },
};
// Coming back alive makes people better. fights: how many it takes.
export const RANKS = [{ fights: 0, name: 'New', mod: {} }, { fights: 2, name: 'Steady', mod: { aim: 5 } }, { fights: 4, name: 'Seasoned', mod: { aim: 5, hp: 1 } }, { fights: 6, name: 'Veteran', mod: { aim: 10, hp: 2 } }];
// drill: sessions in the training room. Three of those count as a fight
export const rankOf = p => [...RANKS].reverse().find(r => p.fights + (p.drill || 0) / 3 >= r.fights - 1e-6);
