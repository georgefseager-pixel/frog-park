import { POWERS, type Origin, type PowerId } from './powers';
/** What a power can grow into. `not` marks the other road; `and` marks a combination of two grown powers. No `p` means it isn't tied to a power. */
export interface Up { from?: Origin; p?: PowerId; and?: PowerId; name: string; does: string; needs?: string; not?: string; lethal?: string }
export const UPS: Record<string, Up> = {
  'force.break': { p: 'force', name: 'Wrecking ball', does: 'Leap through walls.', not: 'force.slam' },
  'force.through': { p: 'force', name: 'No ceiling', does: 'And through floors.', needs: 'force.break' },
  'force.slam': { p: 'force', name: 'Hard landing', does: 'Landing staggers everyone nearby.', not: 'force.break' },
  'force.quake': { p: 'force', name: 'Earthquake', does: 'Landing knocks them out.', needs: 'force.slam' },
  'laser.pierce': { p: 'laser', name: 'Skewer', does: 'Burns everyone in the line.', not: 'laser.melt', lethal: 'Lethal' },
  'laser.cut': { p: 'laser', name: 'Cut through', does: 'Goes through walls.', needs: 'laser.pierce', lethal: 'Lethal' },
  'laser.melt': { p: 'laser', name: 'Meltdown', does: 'Melts guns, not people.', not: 'laser.pierce' },
  'laser.flash': { p: 'laser', name: 'White heat', does: 'Dazzles them too.', needs: 'laser.melt' },
  'fly.ram': { p: 'fly', name: 'Missile', does: 'Twice as fast. Go through glass, doors and people.', not: 'fly.owl' },
  'fly.far': { p: 'fly', name: 'Long haul', does: 'Five seconds in the air.', needs: 'fly.ram' },
  'fly.owl': { p: 'fly', name: 'Night owl', does: 'Six seconds. Unseen in the dark.', not: 'fly.ram' },
  'fly.swoop': { p: 'fly', name: 'Swoop', does: 'Touch a man to take him out silently.', needs: 'fly.owl' },
  'ice.wide': { p: 'ice', name: 'Blizzard', does: 'Freezes everyone in front of you.', not: 'ice.hold', lethal: 'Lethal' },
  'ice.deep': { p: 'ice', name: 'Deep freeze', does: 'Further, and for longer.', needs: 'ice.wide', lethal: 'Lethal' },
  'ice.hold': { p: 'ice', name: 'Cold custody', does: 'Tie up frozen men.', not: 'ice.wide' },
  'ice.snap': { p: 'ice', name: 'Cold snap', does: 'Freezes everyone in front of you.', needs: 'ice.hold' },
  'blast.wide': { p: 'blast', name: 'Shockwave', does: 'Wider. Breaks doors and windows.', not: 'blast.jump' },
  'blast.ring': { p: 'blast', name: 'Ground zero', does: 'Blasts in every direction.', needs: 'blast.wide' },
  'blast.jump': { p: 'blast', name: 'Rocket', does: 'Aim down to launch yourself.', not: 'blast.wide' },
  'blast.hush': { p: 'blast', name: 'Muffled', does: 'Much quieter.', needs: 'blast.jump' },
  'tele.lift': { p: 'tele', name: 'Puppeteer', does: 'Lift and throw unarmed men.', not: 'tele.far' },
  'tele.heavy': { p: 'tele', name: 'Heavy lifting', does: 'Lift anyone.', needs: 'tele.lift' },
  'tele.far': { p: 'tele', name: 'Long reach', does: 'Twenty metres, through walls.', not: 'tele.lift' },
  'tele.strip': { p: 'tele', name: 'Strip search', does: 'Snatch every gun nearby.', needs: 'tele.far' },
  'speed.ram': { p: 'speed', name: 'Battering run', does: 'Run people over.', not: 'speed.blur' },
  'speed.blur': { p: 'speed', name: 'Blur', does: 'Unseen while you\u2019re fast.', not: 'speed.ram' },
  'speed.long': { p: 'speed', name: 'Second wind', does: 'Lasts twice as long.' },
  'volt.chain': { p: 'volt', name: 'Chain lightning', does: 'Jumps from man to man.', not: 'volt.city' },
  'volt.out': { p: 'volt', name: 'Flatline', does: 'Knocks them out.', needs: 'volt.chain' },
  'volt.city': { p: 'volt', name: 'Blackout', does: 'Every light in the building.', not: 'volt.chain' },
  'hide.long': { p: 'hide', name: 'Out of mind', does: 'Ten seconds.', not: 'hide.hush' },
  'hide.hush': { p: 'hide', name: 'Soft shoes', does: 'Unheard, too.', not: 'hide.long' },
  'field.back': { p: 'field', name: 'Return to sender', does: 'Bullets go back where they came from.', not: 'field.push', lethal: 'Lethal' },
  'field.push': { p: 'field', name: 'Personal space', does: 'Hurls everyone away as it starts.', not: 'field.back' },
  'shadow.strike': { p: 'shadow', name: 'Behind you', does: 'Arrive beside a man to take him out.', not: 'shadow.dim' },
  'shadow.dim': { p: 'shadow', name: 'Dusk', does: 'Step out of the light, too.', not: 'shadow.strike' },
  'voice.loud': { p: 'voice', name: 'Stage voice', does: 'Carries twice as far.', not: 'voice.calm' },
  'voice.calm': { p: 'voice', name: 'Familiar voice', does: 'They never get suspicious.', not: 'voice.loud' },
  'x.super': { p: 'fly', and: 'force', name: 'Man of steel', does: 'Fly through walls and floors.' },
  'x.hail': { p: 'ice', and: 'blast', name: 'Hailstorm', does: 'Blast a frozen man. The shards do the rest.', lethal: 'Lethal' },
  'x.night': { p: 'shadow', and: 'volt', name: 'Nightfall', does: 'Step into lit rooms. The lights go out.' },
  'hook.yank': { p: 'hook', name: 'Get over here', does: 'Reel a man in. He drops his gun.', not: 'hook.far' },
  'hook.hang': { p: 'hook', name: 'Reel him out', does: 'He doesn\u2019t get up.', needs: 'hook.yank' },
  'hook.far': { p: 'hook', name: 'Long line', does: 'Twice as far, and faster.', not: 'hook.yank' },
  'hook.kick': { p: 'hook', name: 'Boots first', does: 'Zip into a man to knock him out.', needs: 'hook.far' },
  'smoke.gas': { p: 'smoke', name: 'Knockout gas', does: 'Puts them to sleep.', not: 'smoke.wide' },
  'smoke.wide': { p: 'smoke', name: 'Pea soup', does: 'Bigger. Lasts longer.', not: 'smoke.gas' },
  'blade.fan': { p: 'blade', name: 'Handful', does: 'Three at once.', not: 'blade.edge' },
  'blade.back': { p: 'blade', name: 'Boomerang', does: 'Hit someone and it comes back.', needs: 'blade.fan' },
  'blade.edge': { p: 'blade', name: 'Sharpened', does: 'Stops anyone.', not: 'blade.fan', lethal: 'Lethal' },
  'bomb.flash': { p: 'bomb', name: 'Flashbang', does: 'Blinds them instead.', not: 'bomb.big' },
  'bomb.big': { p: 'bomb', name: 'Demolition', does: 'Bigger. Takes the floor with it.', not: 'bomb.flash', lethal: 'Lethal' },
  'phase.floor': { p: 'phase', name: 'Sinking feeling', does: 'Drop through floors.', not: 'phase.touch' },
  'phase.touch': { p: 'phase', name: 'Pass through', does: 'Walk through a man to knock him out.', not: 'phase.floor' },
  'phase.long': { p: 'phase', name: 'Half-life', does: 'Lasts twice as long.' },
  'mind.lull': { p: 'mind', name: 'Sleepwalker', does: 'He puts himself to bed.', not: 'mind.spree' },
  'mind.spree': { p: 'mind', name: 'Old grudges', does: 'Lasts twice as long.', not: 'mind.lull', lethal: 'Lethal' },
  'x.vanish': { p: 'hook', and: 'smoke', name: 'Vanishing act', does: 'Leave smoke behind when you zip.' },
  'x.live': { p: 'speed', and: 'volt', name: 'Live wire', does: 'Shock everyone you run past.' },
  'x.boo': { p: 'hide', and: 'shadow', name: 'Boogeyman', does: 'Stay invisible when you strike.' },
  'p.gun': { from: 'gadget', name: 'Pistol', does: 'Six rounds. Loud.', lethal: 'Lethal' },
  'p.quiet': { from: 'gadget', name: 'Silencer', does: 'A quieter pistol.', needs: 'p.gun', lethal: 'Lethal' },
  'p.knots': { name: 'Quick hands', does: 'Tie and untie instantly.' },
  'p.legs': { name: 'Cat\u2019s feet', does: 'Land without a sound.' },
};
/** Everything the powers could do before they had to be grown: what practice starts with. */
export const FULL = ['force.break', 'force.through', 'force.slam', 'laser.pierce', 'fly.ram', 'fly.far', 'ice.wide', 'blast.wide', 'blast.jump', 'tele.lift', 'speed.ram', 'speed.long', 'volt.chain', 'field.back', 'x.super', 'hook.far', 'smoke.wide', 'blade.fan', 'phase.long', 'p.gun'];
/** Does using it as meant kill, the way you've grown it? */
export function lethalOf(k: PowerId, ups: string[]): string {
  const has = (u: string) => ups.includes(u); if (k === 'laser') return has('laser.melt') ? '' : 'Lethal'; if (k === 'ice') return has('ice.hold') ? '' : 'Lethal'; if (k === 'field') return has('field.back') ? 'Lethal' : ''; if (k === 'blade') return has('blade.edge') ? 'Lethal' : ''; if (k === 'bomb') return has('bomb.flash') ? '' : 'Lethal'; if (k === 'mind') return has('mind.lull') ? '' : 'Lethal'; return POWERS[k].lethal ?? '';
}
export const fromOf = (id: string): Origin | undefined => (id in POWERS ? POWERS[id as PowerId].from : UPS[id]?.p ? POWERS[UPS[id].p!].from : UPS[id]?.from);
export const isUp = (id: string) => id in UPS;
/** Could this be offered to someone carrying these? */
export function open(id: string, kit: PowerId[], ups: string[]): boolean {
  const u = UPS[id]; if (!u || ups.includes(id) || (u.needs && !ups.includes(u.needs)) || (u.not && ups.includes(u.not))) return false; if (!u.p) return true;
  const grown = (k: PowerId) => kit.includes(k) && ups.some((q) => UPS[q]?.p === k && !UPS[q].and); return u.and ? grown(u.p) && grown(u.and) : kit.includes(u.p);
}
