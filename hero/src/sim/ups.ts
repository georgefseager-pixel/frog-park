import { POWERS, type PowerId } from './powers';
/** What a power can grow into. `not` marks the other road; `and` marks a combination of two grown powers. No `p` means it isn't tied to a power. */
export interface Up { p?: PowerId; and?: PowerId; name: string; does: string; needs?: string; not?: string; lethal?: string }
export const UPS: Record<string, Up> = {
  'force.break': { p: 'force', name: 'Wrecking ball', does: 'Leap further, and straight through walls.', not: 'force.slam' },
  'force.through': { p: 'force', name: 'No ceiling', does: 'Floors and ceilings won\u2019t stop you either.', needs: 'force.break' },
  'force.slam': { p: 'force', name: 'Hard landing', does: 'Leap further. Land from a height and everyone nearby staggers.', not: 'force.break' },
  'force.quake': { p: 'force', name: 'Earthquake', does: 'Your landing knocks them out, five metres either way.', needs: 'force.slam' },
  'laser.pierce': { p: 'laser', name: 'Skewer', does: 'It doesn\u2019t stop at the first man, or at doors.', not: 'laser.melt', lethal: 'Lethal' },
  'laser.cut': { p: 'laser', name: 'Cut through', does: 'Walls don\u2019t stop it either.', needs: 'laser.pierce', lethal: 'Lethal' },
  'laser.melt': { p: 'laser', name: 'Meltdown', does: 'Melts every gun and door in the line, and nobody dies.', not: 'laser.pierce' },
  'laser.flash': { p: 'laser', name: 'White heat', does: 'Everyone it passes is dazzled for four seconds too.', needs: 'laser.melt' },
  'fly.ram': { p: 'fly', name: 'Missile', does: 'Twice as fast. Flat out, you go through glass, doors and people.', not: 'fly.owl' },
  'fly.far': { p: 'fly', name: 'Long haul', does: 'Stay up for five seconds.', needs: 'fly.ram' },
  'fly.owl': { p: 'fly', name: 'Night owl', does: 'Six seconds in the air, and nobody sees you out of the light.', not: 'fly.ram' },
  'fly.swoop': { p: 'fly', name: 'Swoop', does: 'Touch a man who hasn\u2019t noticed you and he\u2019s out without a sound.', needs: 'fly.owl' },
  'ice.wide': { p: 'ice', name: 'Blizzard', does: 'Freezes everyone in front of you, from further away.', not: 'ice.hold', lethal: 'Lethal if you hit them frozen' },
  'ice.deep': { p: 'ice', name: 'Deep freeze', does: 'Reaches ten metres and lasts twenty seconds.', needs: 'ice.wide', lethal: 'Lethal if you hit them frozen' },
  'ice.hold': { p: 'ice', name: 'Cold custody', does: 'Frozen men don\u2019t shatter, and you can tie them up where they stand.', not: 'ice.wide' },
  'ice.snap': { p: 'ice', name: 'Cold snap', does: 'Freezes everyone in front of you.', needs: 'ice.hold' },
  'blast.wide': { p: 'blast', name: 'Shockwave', does: 'Wider and further, and it takes doors and windows with it.', not: 'blast.jump' },
  'blast.ring': { p: 'blast', name: 'Ground zero', does: 'It goes off all around you.', needs: 'blast.wide' },
  'blast.jump': { p: 'blast', name: 'Rocket', does: 'Aim it down to launch yourself two floors up.', not: 'blast.wide' },
  'blast.hush': { p: 'blast', name: 'Muffled', does: 'Only the people nearby hear it.', needs: 'blast.jump' },
  'tele.lift': { p: 'tele', name: 'Puppeteer', does: 'Lift an unarmed man and throw him.', not: 'tele.far' },
  'tele.heavy': { p: 'tele', name: 'Heavy lifting', does: 'Lift armed men too. They drop the gun.', needs: 'tele.lift' },
  'tele.far': { p: 'tele', name: 'Long reach', does: 'Twenty metres, and through walls.', not: 'tele.lift' },
  'tele.strip': { p: 'tele', name: 'Strip search', does: 'Take one gun and every gun near it comes too.', needs: 'tele.far' },
  'speed.ram': { p: 'speed', name: 'Battering run', does: 'Run into people to send them flying.', not: 'speed.blur' },
  'speed.blur': { p: 'speed', name: 'Blur', does: 'Nobody can see you while you\u2019re fast.', not: 'speed.ram' },
  'speed.long': { p: 'speed', name: 'Second wind', does: 'It lasts four seconds.' },
  'volt.chain': { p: 'volt', name: 'Chain lightning', does: 'It jumps from man to man.', not: 'volt.city' },
  'volt.out': { p: 'volt', name: 'Flatline', does: 'It knocks them out cold, and nobody dies.', needs: 'volt.chain' },
  'volt.city': { p: 'volt', name: 'Blackout', does: 'Every light in the building, for twenty-five seconds. Torches too.', not: 'volt.chain' },
  'hide.long': { p: 'hide', name: 'Out of mind', does: 'Unseen for ten seconds.', not: 'hide.hush' },
  'hide.hush': { p: 'hide', name: 'Soft shoes', does: 'Nobody hears you move either.', not: 'hide.long' },
  'field.back': { p: 'field', name: 'Return to sender', does: 'Bullets go back to whoever fired them.', not: 'field.push', lethal: 'Lethal to anyone who shoots you' },
  'field.push': { p: 'field', name: 'Personal space', does: 'Switching it on hurls everyone near you away.', not: 'field.back' },
  'shadow.strike': { p: 'shadow', name: 'Behind you', does: 'Step out beside a man and he\u2019s down without a sound.', not: 'shadow.dim' },
  'shadow.dim': { p: 'shadow', name: 'Dusk', does: 'You can start from the light. Only the far end must be dark.', not: 'shadow.strike' },
  'voice.loud': { p: 'voice', name: 'Stage voice', does: 'Carries almost twice as far.', not: 'voice.calm' },
  'voice.calm': { p: 'voice', name: 'Familiar voice', does: 'They come and look, and suspect nothing afterwards.', not: 'voice.loud' },
  'x.super': { p: 'fly', and: 'force', name: 'Man of steel', does: 'With strength ready, fly straight through walls and floors.' },
  'x.hail': { p: 'ice', and: 'blast', name: 'Hailstorm', does: 'Blast a frozen man and the shards knock out everyone near him.', lethal: 'Lethal to anyone frozen' },
  'x.night': { p: 'shadow', and: 'volt', name: 'Nightfall', does: 'Step into lit rooms. The lights go out as you arrive.' },
  'p.gun': { name: 'Pistol', does: 'Six rounds a building. Loud, deadly, and very persuasive.', lethal: 'Lethal' },
  'p.quiet': { name: 'Silencer', does: 'Only the people nearby hear your pistol.', needs: 'p.gun', lethal: 'Lethal' },
  'p.knots': { name: 'Quick hands', does: 'Tie and untie people in a moment.' },
  'p.legs': { name: 'Cat\u2019s feet', does: 'You land without a sound, from any height.' },
};
/** Everything the powers could do before they had to be grown: what practice starts with. */
export const FULL = ['force.break', 'force.through', 'force.slam', 'laser.pierce', 'fly.ram', 'fly.far', 'ice.wide', 'blast.wide', 'blast.jump', 'tele.lift', 'speed.ram', 'speed.long', 'volt.chain', 'field.back', 'x.super', 'p.gun'];
/** Does using it as meant kill, the way you've grown it? */
export function lethalOf(k: PowerId, ups: string[]): string {
  const has = (u: string) => ups.includes(u); if (k === 'laser') return has('laser.melt') ? '' : 'Lethal'; if (k === 'ice') return has('ice.hold') ? '' : 'Lethal if you hit them frozen'; if (k === 'field') return has('field.back') ? 'Lethal to anyone who shoots you' : ''; return POWERS[k].lethal ?? '';
}
/** Can the falls it causes kill, the way you've grown it? */
export const fallsOf = (k: PowerId, ups: string[]) => !!POWERS[k].falls && (k === 'force' || k === 'blast' || ups.includes(k + (k === 'tele' ? '.lift' : '.ram')));
export const isUp = (id: string) => id in UPS;
/** Could this be offered to someone carrying these? */
export function open(id: string, kit: PowerId[], ups: string[]): boolean {
  const u = UPS[id]; if (!u || ups.includes(id) || (u.needs && !ups.includes(u.needs)) || (u.not && ups.includes(u.not))) return false; if (!u.p) return true;
  const grown = (k: PowerId) => kit.includes(k) && ups.some((q) => UPS[q]?.p === k && !UPS[q].and); return u.and ? grown(u.p) && grown(u.and) : kit.includes(u.p);
}
