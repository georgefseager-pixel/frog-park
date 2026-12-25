export type PowerId = 'fly' | 'shadow' | 'voice' | 'tele' | 'volt' | 'force' | 'skin' | 'laser' | 'speed' | 'ice' | 'hide' | 'blast' | 'field' | 'hook' | 'smoke' | 'blade' | 'bomb' | 'phase' | 'mind' | 'rewind' | 'swap' | 'decoy' | 'hush';
/** Where it all came from. You pick one at the start, and most of what you're offered comes from it. */
export type Origin = 'gadget' | 'alien' | 'rad' | 'occult';
export const ORIGINS: Record<Origin, { name: string; line: string; limit: string }> = {
  gadget: { name: 'Gadgets', line: 'No powers. Lots of pockets.', limit: 'Quiet. Runs out.' },
  alien: { name: 'Alien', line: 'Not from around here.', limit: 'Strong. Loud.' },
  rad: { name: 'Radiation', line: 'There was an accident.', limit: 'Fierce. Slow to recharge.' },
  occult: { name: 'Occult', line: 'You read the wrong book.', limit: 'Recharges in the dark.' },
};
export const ALL_ORIGINS = Object.keys(ORIGINS) as Origin[];
export type Family = 'move' | 'sense' | 'control' | 'force' | 'endure';
/** lethal: using it as meant kills. */
/** aim: pick it, then drag. tap: works at once. keep: always on, takes no slot. */
export interface Power { from: Origin; name: string; family: Family; use: 'aim' | 'tap' | 'keep'; does: string; catch: string; how: string; suits: PowerId[]; big?: boolean; lethal?: string }
export const POWERS: Record<PowerId, Power> = {
  laser: { from: 'alien', lethal: 'Lethal', name: 'Heat vision', family: 'force', use: 'aim', big: true, does: 'Burn whoever is in the line.', catch: '', how: '<b>Drag</b> to aim', suits: ['hide', 'speed'] },
  speed: { from: 'rad', name: 'Super speed', family: 'move', use: 'tap', big: true, does: 'The world crawls. You don\u2019t.', catch: '', how: '<b>Move</b>', suits: ['laser', 'blast'] },
  ice: { from: 'alien', lethal: 'Lethal', name: 'Freeze breath', family: 'control', use: 'aim', big: true, does: 'Freeze a man solid. Hit him and he shatters.', catch: '', how: '<b>Drag</b> to breathe. <b>Hit</b> to shatter', suits: ['force', 'blast'] },
  blast: { from: 'rad', name: 'Energy blast', family: 'force', use: 'aim', big: true, does: 'Hurl whoever is in front of you.', catch: 'Loud', how: '<b>Drag</b> to blast', suits: ['ice', 'voice'] },
  field: { from: 'rad', name: 'Force field', family: 'endure', use: 'tap', big: true, does: 'Nothing hurts you for four seconds.', catch: '', how: '', suits: ['voice', 'volt'] },
  hide: { from: 'occult', name: 'Invisibility', family: 'sense', use: 'tap', does: 'Nobody can see you for six seconds.', catch: '', how: 'They can still <b>hear</b> you', suits: ['laser', 'tele'] },
  fly: { from: 'alien', name: 'Flight', family: 'move', use: 'tap', big: true, does: 'Hover for two seconds.', catch: '', how: '<b>Left thumb</b> flies', suits: ['force'] },
  shadow: { from: 'occult', name: 'Shadow step', family: 'move', use: 'aim', does: 'Step from one shadow to another.', catch: '', how: '<b>Drag</b> to another shadow', suits: ['volt', 'tele'] },
  voice: { from: 'occult', name: 'Ventriloquism', family: 'control', use: 'aim', does: 'Put a voice anywhere. They\u2019ll go and look.', catch: '', how: '<b>Drag</b> to place the voice', suits: ['force', 'volt'] },
  tele: { from: 'occult', name: 'Telekinesis', family: 'control', use: 'aim', does: 'Snatch guns and work switches from across the room.', catch: '', how: '<b>Drag</b> to a gun, switch, door or window', suits: ['shadow'] },
  volt: { from: 'rad', name: 'Electric touch', family: 'control', use: 'tap', big: true, does: 'Stun a man and put the lights out.', catch: '', how: '', suits: ['shadow', 'voice'] },
  force: { from: 'alien', name: 'Super strength', family: 'force', use: 'aim', big: true, does: 'Punch or throw a man across the room.', catch: 'Loud', how: '<b>Hit</b> him, or pin him and <b>drag to throw</b>', suits: ['voice', 'fly'] },
  skin: { from: 'alien', name: 'Tough skin', family: 'endure', use: 'keep', does: 'Shrug off the first hit.', catch: '', how: '', suits: ['force'] },
  hook: { from: 'gadget', name: 'Grapple', family: 'move', use: 'aim', big: true, does: 'Zip to any wall or ledge.', catch: '', how: '<b>Drag</b> to fire the line', suits: ['smoke', 'blade'] },
  smoke: { from: 'gadget', name: 'Smoke bombs', family: 'sense', use: 'aim', big: true, does: 'Nobody sees through it.', catch: '', how: '<b>Drag</b> to throw', suits: ['hook', 'blade'] },
  blade: { from: 'gadget', name: 'Throwing blades', family: 'force', use: 'aim', big: true, does: 'Drop a man who hasn\u2019t seen you. Stun one who has.', catch: '', how: '<b>Drag</b> to throw', suits: ['smoke', 'hook'] },
  bomb: { lethal: 'Lethal', from: 'gadget', name: 'Remote charge', family: 'control', use: 'tap', does: 'Leave it. Walk away. Boom.', catch: 'Loud', how: '<b>Tap again</b> to set it off', suits: ['hook', 'voice'] },
  phase: { from: 'rad', name: 'Phasing', family: 'move', use: 'tap', big: true, does: 'Walk through walls. Bullets go through you.', catch: '', how: '', suits: ['volt', 'blast'] },
  mind: { lethal: 'Lethal', from: 'occult', name: 'Possession', family: 'control', use: 'aim', big: true, does: 'Turn a man on his friends.', catch: '', how: '<b>Drag</b> to a man', suits: ['hide', 'voice'] },
  rewind: { from: 'rad', name: 'Rewind', family: 'endure', use: 'tap', big: true, does: 'Take back the last three seconds.', catch: '', how: 'Everything goes back, <b>wounds too</b>', suits: ['speed', 'phase'] },
  swap: { from: 'alien', name: 'Switch places', family: 'move', use: 'aim', big: true, does: 'Swap places with a man you can see.', catch: '', how: '<b>Drag</b> to a man', suits: ['fly', 'force'] },
  decoy: { from: 'gadget', name: 'Decoy', family: 'control', use: 'tap', big: true, does: 'Leave a copy of yourself for them to chase.', catch: '', how: 'Now <b>go somewhere else</b>', suits: ['smoke', 'bomb'] },
  hush: { from: 'occult', name: 'Hush', family: 'sense', use: 'tap', big: true, does: 'Make no sound at all for eight seconds.', catch: '', how: 'Break <b>anything</b>', suits: ['hide', 'shadow'] },
};
/** Gadgets don't recharge: this is all you've brought. */
export const AMMO: Partial<Record<PowerId, number>> = { smoke: 3, blade: 4, bomb: 2, decoy: 3 };
/** Everything there is, whether or not anybody has taught it to you. */
export const ALL_POWERS = Object.keys(POWERS) as PowerId[];
export const SLOTS = 3;
export const slotted = (kit: PowerId[]) => kit.filter((k) => POWERS[k].use !== 'keep');
