// target: self (tap to use) | enemy | ally | tile (pick a spot)
// say: what it does, with whatever numbers it has for this person (see pow() in sim/fight.js). text is how it is for anybody
// cost: actions. ends: finishes the turn. cd: turns before it can be used again. uses: for the whole mission.
export const POWERS = {
  bolt:    { name: 'Bolt', icon: 'bolt', target: 'move', cost: 0, cd: 3, say: p => `${p.far ? 'Half as far again as a full run, and it' : 'A full run that'} costs no action. Nothing gets a reaction shot at her.` },
  thump:   { name: 'Thump', icon: 'thump', target: 'self', cost: 1, cd: 3, radius: 'thumpRadius', dmg: 3, stun: true, say: p => `Stamps hard enough to split the road. Hurts and staggers every Ant within ${2 + (p.wide || 0)} tiles, and shatters low cover.` },
  leap:    { name: 'Leap', icon: 'leap', target: 'leap', cost: 1, cd: 2, range: 7, say: p => `Clears anything within ${p.range} tiles, and can land on roofs. Nothing gets a reaction shot at him.` },
  after:   { name: 'After you', icon: 'after', target: 'ally', cost: 1, cd: 3, range: 14, text: 'Gives a teammate in sight another action, even if their turn is over.' },
  barrier: { name: 'Barrier', icon: 'barrier', target: 'tile', cost: 1, cd: 4, range: 6, tiles: 3, turns: 2, say: p => `A wall of hard light, ${p.tiles} tiles wide. High cover for ${p.turns} turns.` },
  curl:    { name: 'Curl up', icon: 'curl', target: 'self', cost: 1, ends: true, cd: 2, reach: 1, say: p => `Ends the turn. Until the next one, no hit does more than 1 damage to him, and anybody ${p.reach > 1 ? `within ${p.reach} tiles` : 'right beside him'} takes 2 less.` },
  frag:    { name: 'Frag', icon: 'frag', target: 'tile', cost: 1, ends: true, uses: 2, range: 8, radius: 'fragRadius', dmg: 3, friendly: true, text: 'Hurts everybody in the blast, friends too, and destroys low cover.' },
  patch:   { name: 'Patch up', icon: 'patch', target: 'ally', cost: 1, uses: 2, range: 5, heal: 4, self: true, say: p => `Restores ${p.heal} health. Gets somebody who is down back on their feet.` },
  arc:     { name: 'Arc', icon: 'arc', target: 'enemy', cost: 1, ends: true, cd: 3, range: 9, dmg: 2, stun: true, jumps: 2, say: p => `Never misses. Jumps to ${p.jumps > 2 ? 'every Ant it can get to' : '2 more Ants close by'}, and staggers all of them.` },
  slip:    { name: 'Slip', icon: 'slip', target: 'self', cost: 1, cd: 4, text: 'Nothing can see them until they attack, or until their next turn.' },
  mark:    { name: 'Mark', icon: 'mark', target: 'enemy', cost: 1, cd: 2, range: 16, text: 'Until the end of your next turn, everybody has 20 more aim and does 1 more damage against it.' },
  lunge:   { name: 'Lunge', icon: 'lunge', target: 'enemy', cost: 1, ends: true, cd: 2, dmg: [4, 6], say: p => `Runs up to ${p.far ? 'a move and a half' : 'a full move'} at an Ant and cuts it. Never misses.` },
  guard:   { name: 'Guard', icon: 'guard', target: 'self', cost: 1, ends: true, cd: 2, dmg: 4, reach: 1, say: p => `Ends the turn. Until the next one, cuts anything that comes within ${p.reach > 1 ? `${p.reach} tiles` : 'reach'}.` },
  swap:    { name: 'Swap', icon: 'swap', target: 'any', cost: 1, cd: 3, range: 10, text: 'Trades places with anybody in sight: ours, theirs, or a civilian.' },
  flare:   { name: 'Flare', icon: 'flare', target: 'tile', cost: 1, uses: 2, range: 10, radius: 'flareRadius', turns: 2, say: p => `Lights up 4 tiles all round for ${p.turns} turns. Ants in the light can be seen by everybody and are easier to hit.` },
  salvo:   { name: 'Salvo', icon: 'salvo', target: 'self', cost: 1, ends: true, cd: 4, aim: -15, say: p => `One shot at every Ant in sight${p.aim ? `, with ${-p.aim} less aim` : ''}. Uses 1 ammo in all.` },
  word:    { name: 'Your word', icon: 'radio', target: 'self', cost: 0, uses: 1, text: 'You talk to them. One more action, even if their turn is over. Once in every fight.' },   // not anybody's own: it comes from knowing you
  mine:    { name: 'Mine', icon: 'mine', target: 'tile', cost: 1, uses: 2, range: 6, dmg: 4, say: p => `Goes off under the first Ant to come next to it${p.blast ? `, and catches everything within ${p.blast} tiles` : ''}. Safe for people.` },
  channels: { name: 'All channels', short: 'Channels', icon: 'radio', target: 'self', cost: 1, uses: 1, text: 'Everybody else gets another action, even if their turn is over. Once in every fight.' },   // Robin's, once she's Relentless
};
for (const p of Object.values(POWERS)) if (p.say) p.text = p.say(p);
