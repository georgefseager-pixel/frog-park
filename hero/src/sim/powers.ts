export type PowerId = 'fly' | 'shadow' | 'voice' | 'tele' | 'volt' | 'force' | 'skin' | 'laser' | 'speed' | 'ice' | 'hide' | 'blast' | 'field';
export type Family = 'move' | 'sense' | 'control' | 'force' | 'endure';
/** lethal: using it as meant kills, and this says who. falls: it only kills if they land badly. */
/** aim: pick it, then drag. tap: works at once. keep: always on, takes no slot. */
export interface Power { name: string; family: Family; use: 'aim' | 'tap' | 'keep'; does: string; catch: string; how: string; suits: PowerId[]; big?: boolean; lethal?: string; falls?: boolean }
export const POWERS: Record<PowerId, Power> = {
  laser: { lethal: 'Lethal', name: 'Heat vision', family: 'force', use: 'aim', big: true, does: 'Burn a line through doors, glass and every man in the way.', catch: 'It kills whoever it touches, hostages included.', how: '<b>Drag</b> to aim, let go to burn. It goes through <b>everyone</b> in the line', suits: ['hide', 'speed'] },
  speed: { falls: true, name: 'Super speed', family: 'move', use: 'tap', big: true, does: 'The world crawls for four seconds. You don\u2019t.', catch: 'Ten seconds to get your breath back.', how: 'Everyone else is crawling. <b>Run into people</b> to send them flying', suits: ['laser', 'blast'] },
  ice: { lethal: 'Lethal if you hit them frozen', name: 'Freeze breath', family: 'control', use: 'aim', big: true, does: 'Freeze everyone in front of you solid. Hit them and they shatter.', catch: 'Short range. They thaw in nine seconds, furious.', how: '<b>Drag</b> to breathe on them. Hit a frozen man and he <b>shatters</b>', suits: ['force', 'blast'] },
  blast: { falls: true, name: 'Energy blast', family: 'force', use: 'aim', big: true, does: 'Hurl everyone in front of you across the room. Aim it down to launch yourself.', catch: 'The whole street hears it.', how: '<b>Drag</b> to blast everyone that way. Aim <b>down</b> to launch yourself', suits: ['ice', 'voice'] },
  field: { lethal: 'Lethal to anyone who shoots you', name: 'Force field', family: 'endure', use: 'tap', big: true, does: 'Nothing hurts you for four seconds, and bullets go back where they came from.', catch: 'Ten seconds to recharge.', how: 'Let them shoot. <b>It goes straight back</b>', suits: ['voice', 'volt'] },
  hide: { name: 'Invisibility', family: 'sense', use: 'tap', does: 'Nobody can see you for six seconds, even in the light.', catch: 'They still hear you, and hurting anyone ends it.', how: 'You can\u2019t be seen, but you can be <b>heard</b>. Hurting anyone ends it', suits: ['laser', 'tele'] },
  fly: { falls: true, name: 'Flight', family: 'move', use: 'tap', big: true, does: 'Fly for five seconds. Hit someone at speed and he goes flying too.', catch: 'Refills only while you stand on something solid.', how: '<b>Left thumb</b> flies. Gently is silent. <b>Flat out</b> goes through glass, doors and people', suits: ['force'] },
  shadow: { name: 'Shadow step', family: 'move', use: 'aim', does: 'Step out of one shadow and into another, through anything between.', catch: 'Neither end can be in the light.', how: '<b>Drag</b> to choose where you come out. Both ends must be out of the light', suits: ['volt', 'tele'] },
  voice: { name: 'Ventriloquism', family: 'control', use: 'aim', does: 'Put a voice anywhere, and they\u2019ll go and look.', catch: 'They\u2019re quicker to notice you afterwards.', how: '<b>Drag</b> to place the voice. Whoever lights up will come and look', suits: ['force', 'volt'] },
  tele: { falls: true, name: 'Telekinesis', family: 'control', use: 'aim', does: 'From across a room: pull a gun away, then lift the man and throw him. Works switches, doors and windows too.', catch: 'You need a clear view of it.', how: '<b>Drag</b> towards a gun, switch, door or window. An <b>unarmed man</b> can be lifted, then thrown', suits: ['shadow'] },
  volt: { name: 'Electric touch', family: 'control', use: 'tap', big: true, does: 'Lightning jumps from man to man, and the lights on your floor go out.', catch: 'Everyone you stunned wakes up angry, and knows you\u2019re there.', how: 'The lights are out. The switches won\u2019t work for a while', suits: ['shadow', 'voice'] },
  force: { falls: true, name: 'Super strength', family: 'force', use: 'aim', big: true, does: 'Leap through walls, floors and ceilings. Punch or throw men across a room.', catch: 'Very loud, and people fall down holes.', how: '<b>Leap at a wall, floor or ceiling</b> to go through it, except steel by the stairs. On top of someone, <b>drag to throw him</b>', suits: ['voice', 'fly'] },
  skin: { name: 'Tough skin', family: 'endure', use: 'keep', does: 'Shrug off the first hit, whatever it is.', catch: 'Once per building, and it rings like a bell.', how: '', suits: ['force'] },
};
export const ALL_POWERS = Object.keys(POWERS) as PowerId[];
export const SLOTS = 3;
export const slotted = (kit: PowerId[]) => kit.filter((k) => POWERS[k].use !== 'keep');
/** Three to choose from, each from a different family, one of them suiting something you already have. */
export function offer(kit: PowerId[], rnd: () => number): PowerId[] {
  const pool = ALL_POWERS.filter((k) => !kit.includes(k)).map((k) => ({ k, r: rnd() })).sort((a, b) => a.r - b.r).map((q) => q.k), out: PowerId[] = [];
  const add = (k?: PowerId) => { if (k && out.length < 3 && !out.some((o) => POWERS[o].family === POWERS[k].family)) out.push(k); };
  add(pool.find((k) => kit.some((h) => POWERS[h].suits.includes(k) || POWERS[k].suits.includes(h)))); if (!out.some((k) => POWERS[k].big)) add(pool.find((k) => POWERS[k].big && POWERS[k].family !== POWERS[out[0]]?.family)); pool.forEach(add); for (const k of pool) if (out.length < 3 && !out.includes(k)) out.push(k);
  return out;
}
