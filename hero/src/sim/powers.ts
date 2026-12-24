export type PowerId = 'fly' | 'shadow' | 'voice' | 'tele' | 'volt' | 'force' | 'skin' | 'laser' | 'speed' | 'ice' | 'hide' | 'blast' | 'field';
export type Family = 'move' | 'sense' | 'control' | 'force' | 'endure';
/** lethal: using it as meant kills, and this says who. falls: it only kills if they land badly. */
/** aim: pick it, then drag. tap: works at once. keep: always on, takes no slot. */
export interface Power { name: string; family: Family; use: 'aim' | 'tap' | 'keep'; does: string; catch: string; how: string; suits: PowerId[]; big?: boolean; lethal?: string; falls?: boolean }
export const POWERS: Record<PowerId, Power> = {
  laser: { lethal: 'Lethal', name: 'Heat vision', family: 'force', use: 'aim', big: true, does: 'Burn the first man in the line, however far away he is.', catch: 'It kills whoever it touches, hostages included. Doors stop it.', how: '<b>Drag</b> to aim, let go to burn', suits: ['hide', 'speed'] },
  speed: { falls: true, name: 'Super speed', family: 'move', use: 'tap', big: true, does: 'The world crawls for two seconds. You don\u2019t.', catch: 'Ten seconds to get your breath back.', how: 'Everyone else is crawling. <b>Move</b>', suits: ['laser', 'blast'] },
  ice: { lethal: 'Lethal if you hit them frozen', name: 'Freeze breath', family: 'control', use: 'aim', big: true, does: 'Freeze the nearest man solid. Hit him and he shatters.', catch: 'Short range. He thaws in nine seconds, furious.', how: '<b>Drag</b> to breathe on someone. Hit a frozen man and he <b>shatters</b>', suits: ['force', 'blast'] },
  blast: { falls: true, name: 'Energy blast', family: 'force', use: 'aim', big: true, does: 'Hurl whoever is in front of you across the room.', catch: 'Short range, and the whole street hears it.', how: '<b>Drag</b> to blast that way', suits: ['ice', 'voice'] },
  field: { name: 'Force field', family: 'endure', use: 'tap', big: true, does: 'Nothing hurts you for four seconds.', catch: 'Ten seconds to recharge.', how: '<b>Nothing hurts you</b> while it glows', suits: ['voice', 'volt'] },
  hide: { name: 'Invisibility', family: 'sense', use: 'tap', does: 'Nobody can see you for six seconds, even in the light.', catch: 'They still hear you, and hurting anyone ends it.', how: 'You can\u2019t be seen, but you can be <b>heard</b>. Hurting anyone ends it', suits: ['laser', 'tele'] },
  fly: { falls: true, name: 'Flight', family: 'move', use: 'tap', big: true, does: 'Hover and drift for two seconds, without a sound.', catch: 'Refills only while you stand on something solid.', how: '<b>Left thumb</b> flies. It\u2019s silent', suits: ['force'] },
  shadow: { name: 'Shadow step', family: 'move', use: 'aim', does: 'Step out of one shadow and into another, through anything between.', catch: 'Neither end can be in the light.', how: '<b>Drag</b> to choose where you come out. Both ends must be out of the light', suits: ['volt', 'tele'] },
  voice: { name: 'Ventriloquism', family: 'control', use: 'aim', does: 'Put a voice anywhere, and they\u2019ll go and look.', catch: 'They\u2019re quicker to notice you afterwards.', how: '<b>Drag</b> to place the voice. Whoever lights up will come and look', suits: ['force', 'volt'] },
  tele: { falls: true, name: 'Telekinesis', family: 'control', use: 'aim', does: 'From across a room: pull a gun out of a man\u2019s hand, or work switches, doors and windows.', catch: 'You need a clear view of it.', how: '<b>Drag</b> towards a gun, switch, door or window', suits: ['shadow'] },
  volt: { name: 'Electric touch', family: 'control', use: 'tap', big: true, does: 'Stun the nearest man, and the lights on your floor go out.', catch: 'He wakes up angry, and knows you\u2019re there.', how: 'The lights are out. The switches won\u2019t work for a while', suits: ['shadow', 'voice'] },
  force: { falls: true, name: 'Super strength', family: 'force', use: 'aim', big: true, does: 'Punch or throw a man across a room.', catch: 'Nobody sleeps through it.', how: '<b>Hit</b> someone to send him flying. On top of him, <b>drag to throw him</b>', suits: ['voice', 'fly'] },
  skin: { name: 'Tough skin', family: 'endure', use: 'keep', does: 'Shrug off the first hit, whatever it is.', catch: 'Once per building, and it rings like a bell.', how: '', suits: ['force'] },
};
export const ALL_POWERS = Object.keys(POWERS) as PowerId[];
export const SLOTS = 3;
export const slotted = (kit: PowerId[]) => kit.filter((k) => POWERS[k].use !== 'keep');
