export type PowerId = 'fly' | 'shadow' | 'see' | 'voice' | 'tele' | 'volt' | 'force' | 'skin';
export type Family = 'move' | 'sense' | 'control' | 'force' | 'endure';
/** aim: pick it, then drag. tap: works at once. keep: always on, takes no slot. */
export interface Power { name: string; family: Family; use: 'aim' | 'tap' | 'keep'; does: string; catch: string; how: string; suits: PowerId[] }
export const POWERS: Record<PowerId, Power> = {
  fly: { name: 'Flight', family: 'move', use: 'tap', does: 'Go anywhere for four seconds, without a sound.', catch: 'Refills only while you stand on something solid.', how: '<b>Left thumb</b> flies, in any direction. Tap again to drop', suits: ['force', 'see'] },
  shadow: { name: 'Shadow step', family: 'move', use: 'aim', does: 'Step out of one shadow and into another, through anything between.', catch: 'Neither end can be in the light.', how: '<b>Drag</b> to choose where you come out. Both ends must be out of the light', suits: ['volt', 'tele'] },
  see: { name: 'Foresight', family: 'sense', use: 'tap', does: 'See where everyone will be in the next three seconds.', catch: 'Only while you stand still, and not what you\u2019re about to change.', how: '<b>Keep still</b> to see three seconds ahead', suits: ['tele', 'shadow', 'fly'] },
  voice: { name: 'Ventriloquism', family: 'control', use: 'aim', does: 'Put a voice anywhere, and they\u2019ll go and look.', catch: 'They\u2019re quicker to notice you afterwards.', how: '<b>Drag</b> to place the voice. Whoever lights up will come and look', suits: ['force', 'volt'] },
  tele: { name: 'Telekinesis', family: 'control', use: 'aim', does: 'From across a room: pull a gun out of someone\u2019s hand, throw a switch, work a door or window.', catch: 'You need a clear view of it.', how: '<b>Drag</b> towards a gun, switch, door or window', suits: ['shadow', 'see'] },
  volt: { name: 'Electric touch', family: 'control', use: 'tap', does: 'Kill the lights on your floor for fifteen seconds, and stun anyone beside you.', catch: 'Everyone you stunned wakes up angry, and knows you\u2019re there.', how: 'The lights are out. The switches won\u2019t work for a while', suits: ['shadow', 'voice'] },
  force: { name: 'Super strength', family: 'force', use: 'aim', does: 'Leap through walls and floors. Throw the man you\u2019re holding down.', catch: 'Very loud, and people fall down holes.', how: '<b>Leap at a wall or straight down</b> to go through it. On top of someone, <b>drag to throw him</b>', suits: ['voice', 'fly'] },
  skin: { name: 'Tough skin', family: 'endure', use: 'keep', does: 'Shrug off the first hit, whatever it is.', catch: 'Once per building, and it rings like a bell.', how: '', suits: ['force'] },
};
export const ALL_POWERS = Object.keys(POWERS) as PowerId[];
export const SLOTS = 3;
export const slotted = (kit: PowerId[]) => kit.filter((k) => POWERS[k].use !== 'keep');
/** Three to choose from, each from a different family, one of them suiting something you already have. */
export function offer(kit: PowerId[], rnd: () => number): PowerId[] {
  const pool = ALL_POWERS.filter((k) => !kit.includes(k)).map((k) => ({ k, r: rnd() })).sort((a, b) => a.r - b.r).map((q) => q.k), out: PowerId[] = [];
  const add = (k?: PowerId) => { if (k && out.length < 3 && !out.some((o) => POWERS[o].family === POWERS[k].family)) out.push(k); };
  add(pool.find((k) => kit.some((h) => POWERS[h].suits.includes(k) || POWERS[k].suits.includes(h)))); pool.forEach(add); for (const k of pool) if (out.length < 3 && !out.includes(k)) out.push(k);
  return out;
}
