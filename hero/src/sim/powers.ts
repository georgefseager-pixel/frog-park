export type PowerId = 'fly' | 'shadow' | 'voice' | 'tele' | 'volt' | 'force' | 'skin' | 'laser' | 'speed' | 'ice' | 'hide' | 'blast' | 'field';
export type Family = 'move' | 'sense' | 'control' | 'force' | 'endure';
/** lethal: using it as meant kills. */
/** aim: pick it, then drag. tap: works at once. keep: always on, takes no slot. */
export interface Power { name: string; family: Family; use: 'aim' | 'tap' | 'keep'; does: string; catch: string; how: string; suits: PowerId[]; big?: boolean; lethal?: string }
export const POWERS: Record<PowerId, Power> = {
  laser: { lethal: 'Lethal', name: 'Heat vision', family: 'force', use: 'aim', big: true, does: 'Burn whoever is in the line.', catch: '', how: '<b>Drag</b> to aim', suits: ['hide', 'speed'] },
  speed: { name: 'Super speed', family: 'move', use: 'tap', big: true, does: 'The world crawls. You don\u2019t.', catch: '', how: '<b>Move</b>', suits: ['laser', 'blast'] },
  ice: { lethal: 'Lethal', name: 'Freeze breath', family: 'control', use: 'aim', big: true, does: 'Freeze a man solid. Hit him and he shatters.', catch: '', how: '<b>Drag</b> to breathe. <b>Hit</b> to shatter', suits: ['force', 'blast'] },
  blast: { name: 'Energy blast', family: 'force', use: 'aim', big: true, does: 'Hurl whoever is in front of you.', catch: 'Loud', how: '<b>Drag</b> to blast', suits: ['ice', 'voice'] },
  field: { name: 'Force field', family: 'endure', use: 'tap', big: true, does: 'Nothing hurts you for four seconds.', catch: '', how: '', suits: ['voice', 'volt'] },
  hide: { name: 'Invisibility', family: 'sense', use: 'tap', does: 'Nobody can see you for six seconds.', catch: '', how: 'They can still <b>hear</b> you', suits: ['laser', 'tele'] },
  fly: { name: 'Flight', family: 'move', use: 'tap', big: true, does: 'Hover for two seconds.', catch: '', how: '<b>Left thumb</b> flies', suits: ['force'] },
  shadow: { name: 'Shadow step', family: 'move', use: 'aim', does: 'Step from one shadow to another.', catch: '', how: '<b>Drag</b> to another shadow', suits: ['volt', 'tele'] },
  voice: { name: 'Ventriloquism', family: 'control', use: 'aim', does: 'Put a voice anywhere. They\u2019ll go and look.', catch: '', how: '<b>Drag</b> to place the voice', suits: ['force', 'volt'] },
  tele: { name: 'Telekinesis', family: 'control', use: 'aim', does: 'Snatch guns and work switches from across the room.', catch: '', how: '<b>Drag</b> to a gun, switch, door or window', suits: ['shadow'] },
  volt: { name: 'Electric touch', family: 'control', use: 'tap', big: true, does: 'Stun a man and put the lights out.', catch: '', how: '', suits: ['shadow', 'voice'] },
  force: { name: 'Super strength', family: 'force', use: 'aim', big: true, does: 'Punch or throw a man across the room.', catch: 'Loud', how: '<b>Hit</b> him, or pin him and <b>drag to throw</b>', suits: ['voice', 'fly'] },
  skin: { name: 'Tough skin', family: 'endure', use: 'keep', does: 'Shrug off the first hit.', catch: '', how: '', suits: ['force'] },
};
export const ALL_POWERS = Object.keys(POWERS) as PowerId[];
export const SLOTS = 3;
export const slotted = (kit: PowerId[]) => kit.filter((k) => POWERS[k].use !== 'keep');
