// target: self (tap to use) | enemy | ally | tile (pick a spot)
// cost: actions. ends: finishes the turn. cd: turns before it can be used again. uses: for the whole mission.
export const POWERS = {
  bolt:    { name: 'Bolt', icon: 'bolt', target: 'move', cost: 0, cd: 3, text: 'A full run that costs no action. Nothing gets a reaction shot at her.' },
  thump:   { name: 'Thump', icon: 'thump', target: 'self', cost: 1, cd: 3, radius: 'thumpRadius', dmg: 3, stun: true, text: 'Stamps hard enough to split the road. Hurts and staggers every Ant within 2 tiles, and shatters low cover.' },
  leap:    { name: 'Leap', icon: 'leap', target: 'leap', cost: 1, cd: 2, range: 7, text: 'Clears anything within 7 tiles, and can land on roofs. Nothing gets a reaction shot at him.' },
  after:   { name: 'After you', icon: 'after', target: 'ally', cost: 1, cd: 3, range: 14, text: 'Gives a teammate in sight another action, even if their turn is over.' },
  barrier: { name: 'Barrier', icon: 'barrier', target: 'tile', cost: 1, cd: 4, range: 6, text: 'A wall of hard light, 3 tiles wide. High cover for 2 turns.' },
  curl:    { name: 'Curl up', icon: 'curl', target: 'self', cost: 1, ends: true, cd: 2, text: 'Ends the turn. Until the next one, no hit does more than 1 damage to him, and anybody right beside him takes 2 less.' },
  frag:    { name: 'Frag', icon: 'frag', target: 'tile', cost: 1, ends: true, uses: 2, range: 8, radius: 'fragRadius', dmg: 3, friendly: true, text: 'Hurts everybody in the blast, friends too, and destroys low cover.' },
  patch:   { name: 'Patch up', icon: 'patch', target: 'ally', cost: 1, uses: 2, range: 5, heal: 4, self: true, text: 'Restores 4 health. Gets somebody who is down back on their feet.' },
  arc:     { name: 'Arc', icon: 'arc', target: 'enemy', cost: 1, ends: true, cd: 3, range: 9, dmg: 2, stun: true, text: 'Never misses. Jumps to 2 more Ants close by, and staggers all of them.' },
  slip:    { name: 'Slip', icon: 'slip', target: 'self', cost: 1, cd: 4, text: 'Nothing can see them until they attack, or until their next turn.' },
  mark:    { name: 'Mark', icon: 'mark', target: 'enemy', cost: 1, cd: 2, range: 16, text: 'Until the end of your next turn, everybody has 20 more aim and does 1 more damage against it.' },
  lunge:   { name: 'Lunge', icon: 'lunge', target: 'enemy', cost: 1, ends: true, cd: 2, dmg: [4, 6], text: 'Runs up to a full move at an Ant and cuts it. Never misses.' },
  guard:   { name: 'Guard', icon: 'guard', target: 'self', cost: 1, ends: true, cd: 2, dmg: 4, text: 'Ends the turn. Until the next one, cuts anything that comes within reach.' },
  swap:    { name: 'Swap', icon: 'swap', target: 'any', cost: 1, cd: 3, range: 10, text: 'Trades places with anybody in sight: ours, theirs, or a civilian.' },
  flare:   { name: 'Flare', icon: 'flare', target: 'tile', cost: 1, uses: 2, range: 10, radius: 'flareRadius', text: 'Lights up 4 tiles all round for 2 turns. Ants in the light can be seen by everybody and are easier to hit.' },
  salvo:   { name: 'Salvo', icon: 'salvo', target: 'self', cost: 1, ends: true, cd: 4, text: 'One shot at every Ant in sight, with 15 less aim. Uses 1 ammo in all.' },
  word:    { name: 'Your word', icon: 'radio', target: 'self', cost: 0, uses: 1, text: 'You talk to them. One more action, even if their turn is over. Once in every fight.' },   // not anybody's own: it comes from knowing you
  mine:    { name: 'Mine', icon: 'mine', target: 'tile', cost: 1, uses: 2, range: 6, dmg: 4, text: 'Goes off under the first Ant to come next to it. Safe for people.' },
};
