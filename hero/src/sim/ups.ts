import { POWERS, type Origin, type PowerId } from './powers';
/** What a power can grow into. `not` marks the other road; `and` marks a combination of two grown powers. No `p` means it isn't tied to a power. */
export interface Up { from?: Origin; p?: PowerId; and?: PowerId; name: string; does: string; needs?: string; not?: string; lethal?: string }
export const UPS: Record<string, Up> = {
  'force.break': { p: 'force', name: 'Wrecking ball', does: 'Leap through walls.', not: 'force.slam' },
  'force.through': { p: 'force', name: 'No ceiling', does: 'Leap through floors, too.', needs: 'force.break' },
  'force.slam': { p: 'force', name: 'Hard landing', does: 'Landing staggers everyone nearby.', not: 'force.break' },
  'force.quake': { p: 'force', name: 'Earthquake', does: 'Landing knocks them out.', needs: 'force.slam' },
  'laser.pierce': { p: 'laser', name: 'Skewer', does: 'The beam burns everyone in the line.', not: 'laser.melt', lethal: 'Lethal' },
  'laser.cut': { p: 'laser', name: 'Cut through', does: 'The beam goes through walls.', needs: 'laser.pierce', lethal: 'Lethal' },
  'laser.melt': { p: 'laser', name: 'Meltdown', does: 'The beam melts guns, not people.', not: 'laser.pierce' },
  'laser.flash': { p: 'laser', name: 'White heat', does: 'The beam dazzles them, too.', needs: 'laser.melt' },
  'fly.ram': { p: 'fly', name: 'Missile', does: 'Fly twice as fast, through glass, doors and people.', not: 'fly.owl' },
  'fly.far': { p: 'fly', name: 'Long haul', does: 'Fly for five seconds.', needs: 'fly.ram' },
  'fly.owl': { p: 'fly', name: 'Night owl', does: 'Fly for six seconds, unseen in the dark.', not: 'fly.ram' },
  'fly.swoop': { p: 'fly', name: 'Swoop', does: 'Fly into a man to take him out silently.', needs: 'fly.owl' },
  'ice.wide': { p: 'ice', name: 'Blizzard', does: 'Your breath freezes everyone in front of you.', not: 'ice.hold', lethal: 'Lethal' },
  'ice.deep': { p: 'ice', name: 'Deep freeze', does: 'Your breath goes further, and they stay frozen longer.', needs: 'ice.wide', lethal: 'Lethal' },
  'ice.hold': { p: 'ice', name: 'Cold custody', does: 'Tie up frozen men.', not: 'ice.wide' },
  'ice.snap': { p: 'ice', name: 'Cold snap', does: 'Your breath freezes everyone in front of you.', needs: 'ice.hold' },
  'blast.wide': { p: 'blast', name: 'Shockwave', does: 'A wider blast. Breaks doors and windows.', not: 'blast.jump' },
  'blast.ring': { p: 'blast', name: 'Ground zero', does: 'Blast in every direction at once.', needs: 'blast.wide' },
  'blast.jump': { p: 'blast', name: 'Rocket', does: 'Blast the ground to launch yourself.', not: 'blast.wide' },
  'blast.hush': { p: 'blast', name: 'Muffled', does: 'A much quieter blast.', needs: 'blast.jump' },
  'tele.lift': { p: 'tele', name: 'Puppeteer', does: 'Lift and throw unarmed men with your mind.', not: 'tele.far' },
  'tele.heavy': { p: 'tele', name: 'Heavy lifting', does: 'Lift anyone, armed or not.', needs: 'tele.lift' },
  'tele.far': { p: 'tele', name: 'Long reach', does: 'Reach twenty metres, through walls.', not: 'tele.lift' },
  'tele.strip': { p: 'tele', name: 'Strip search', does: 'Snatch every gun nearby.', needs: 'tele.far' },
  'speed.ram': { p: 'speed', name: 'Battering run', does: 'Run people over at full speed.', not: 'speed.blur' },
  'speed.blur': { p: 'speed', name: 'Blur', does: 'Nobody sees you at full speed.', not: 'speed.ram' },
  'speed.long': { p: 'speed', name: 'Second wind', does: 'Stay fast for twice as long.' },
  'volt.chain': { p: 'volt', name: 'Chain lightning', does: 'The shock jumps from man to man.', not: 'volt.city' },
  'volt.out': { p: 'volt', name: 'Flatline', does: 'The shock knocks them out.', needs: 'volt.chain' },
  'volt.city': { p: 'volt', name: 'Blackout', does: 'The shock puts out every light in the building.', not: 'volt.chain' },
  'hide.long': { p: 'hide', name: 'Out of mind', does: 'Stay invisible for ten seconds.', not: 'hide.hush' },
  'hide.hush': { p: 'hide', name: 'Soft shoes', does: 'Nobody hears you while you\u2019re invisible.', not: 'hide.long' },
  'field.back': { p: 'field', name: 'Return to sender', does: 'The field sends bullets back.', not: 'field.push', lethal: 'Lethal' },
  'field.push': { p: 'field', name: 'Personal space', does: 'The field hurls everyone away as it starts.', not: 'field.back' },
  'shadow.strike': { p: 'shadow', name: 'Behind you', does: 'Step out beside a man to take him out.', not: 'shadow.dim' },
  'shadow.dim': { p: 'shadow', name: 'Dusk', does: 'Step out of lit places, too.', not: 'shadow.strike' },
  'voice.loud': { p: 'voice', name: 'Stage voice', does: 'Your thrown voice carries twice as far.', not: 'voice.calm' },
  'voice.calm': { p: 'voice', name: 'Familiar voice', does: 'Your thrown voice never makes them suspicious.', not: 'voice.loud' },
  'x.super': { p: 'fly', and: 'force', name: 'Man of steel', does: 'Fly through walls and floors.' },
  'x.hail': { p: 'ice', and: 'blast', name: 'Hailstorm', does: 'Blast a frozen man. The shards do the rest.', lethal: 'Lethal' },
  'x.night': { p: 'shadow', and: 'volt', name: 'Nightfall', does: 'Step into lit rooms. The lights go out.' },
  'hook.yank': { p: 'hook', name: 'Get over here', does: 'Hook a man and reel him in. He drops his gun.', not: 'hook.far' },
  'hook.hang': { p: 'hook', name: 'Reel him out', does: 'Men you reel in don\u2019t get up.', needs: 'hook.yank' },
  'hook.far': { p: 'hook', name: 'Long line', does: 'The line goes twice as far, and faster.', not: 'hook.yank' },
  'hook.kick': { p: 'hook', name: 'Boots first', does: 'Zip into a man to knock him out.', needs: 'hook.far' },
  'smoke.gas': { p: 'smoke', name: 'Knockout gas', does: 'The smoke puts them to sleep.', not: 'smoke.wide' },
  'smoke.wide': { p: 'smoke', name: 'Pea soup', does: 'Bigger clouds that last longer.', not: 'smoke.gas' },
  'blade.fan': { p: 'blade', name: 'Handful', does: 'Throw three blades at once.', not: 'blade.edge' },
  'blade.back': { p: 'blade', name: 'Boomerang', does: 'A blade that hits someone comes back.', needs: 'blade.fan' },
  'blade.edge': { p: 'blade', name: 'Sharpened', does: 'Your blades stop anyone.', not: 'blade.fan', lethal: 'Lethal' },
  'bomb.flash': { p: 'bomb', name: 'Flashbang', does: 'The charge blinds them instead.', not: 'bomb.big' },
  'bomb.big': { p: 'bomb', name: 'Demolition', does: 'A bigger charge. Takes the floor with it.', not: 'bomb.flash', lethal: 'Lethal' },
  'phase.floor': { p: 'phase', name: 'Sinking feeling', does: 'Drop through floors.', not: 'phase.touch' },
  'phase.touch': { p: 'phase', name: 'Pass through', does: 'Walk through a man to knock him out.', not: 'phase.floor' },
  'phase.long': { p: 'phase', name: 'Half-life', does: 'Walk through walls for twice as long.' },
  'mind.lull': { p: 'mind', name: 'Sleepwalker', does: 'A possessed man puts himself to bed.', not: 'mind.spree' },
  'mind.spree': { p: 'mind', name: 'Old grudges', does: 'Possess a man for twice as long.', not: 'mind.lull', lethal: 'Lethal' },
  'rewind.long': { p: 'rewind', name: 'Long memory', does: 'Take back six seconds.', not: 'rewind.self' },
  'rewind.self': { p: 'rewind', name: 'Just me', does: 'Only you go back. What you did stays done.', not: 'rewind.long' },
  'swap.daze': { p: 'swap', name: 'Rough landing', does: 'The man you swap with is out cold.', not: 'swap.far' },
  'swap.far': { p: 'swap', name: 'Anyone, anywhere', does: 'Swap from twenty metres, through walls.', not: 'swap.daze' },
  'decoy.flash': { p: 'decoy', name: 'Surprise', does: 'The copy goes off in their faces.', not: 'decoy.walk' },
  'decoy.walk': { p: 'decoy', name: 'Off you go', does: 'The copy walks the way you\u2019re facing.', not: 'decoy.flash' },
  'hush.long': { p: 'hush', name: 'Vow of silence', does: 'Make no sound for fourteen seconds.', not: 'hush.room' },
  'hush.room': { p: 'hush', name: 'Quiet, please', does: 'Nobody near you makes a sound, either.', not: 'hush.long' },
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
