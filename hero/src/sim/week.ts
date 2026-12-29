import type { GoalKind, Level, Twist } from './level';
import { FOES, teacher, type FoeId } from './foes';
import { ALL_ORIGINS, ALL_POWERS, type Origin, type PowerId } from './powers';
import { band } from './rep';
import type { Tally } from '../headline';
import { ALL_MILES, beaten, mileOf, MILES, type MileId } from './miles';
import { CALLS, finished, type Run } from './run';
import type { WoeId } from './woes';
import { easeOf, type Diff } from './ease';
/** What happens if you don't stop a crime. You can see it on the card before you choose. */
export interface Skip { t?: Twist; rep?: number; line: string }
const MAN: Skip = { t: 'man', line: 'One more man tomorrow' }, SNIPE: Skip = { t: 'snipe', line: 'A sniper tomorrow' }, SHOT: Skip = { t: 'shot', line: 'A shotgun tomorrow' }, EYES: Skip = { t: 'eyes', line: 'A lookout tomorrow' }, LIT: Skip = { t: 'bright', line: 'Every light on tomorrow' }, WOOD: Skip = { t: 'boards', line: 'Windows boarded tomorrow' }, HATS: Skip = { t: 'helmet', line: 'Helmets tomorrow' }, TORCH: Skip = { t: 'torch', line: 'Torches tomorrow' }, OK: Skip = { line: 'Police will manage' };
export const SKIPS: Record<GoalKind, Skip[]> = {
  clear: [MAN, HATS, WOOD, OK], courier: [MAN, { rep: -3, line: 'The money buys guns' }, TORCH, EYES], keep: [MAN, { rep: -3, line: 'No witness, no trial' }, SHOT, TORCH], steal: [SHOT, LIT, TORCH, MAN], boss: [{ t: 'gun', line: 'Better armed tomorrow' }, EYES, HATS, SNIPE], lord: [{ line: '' }], out: [{ line: '' }],
  free: [{ t: 'bait', line: 'Another hostage tomorrow' }, LIT, { t: 'bait', line: 'Another hostage tomorrow' }, EYES], bomb: [{ rep: -4, line: 'You\u2019ll be blamed' }, { t: 'cut', line: 'Power cut tomorrow' }, WOOD, { t: 'cut', line: 'Power cut tomorrow' }],
  stop: [{ rep: -4, line: 'You\u2019ll be blamed' }, { t: 'cut', line: 'Power cut tomorrow' }, MAN, WOOD],
};
/** Which of them it is for this one: picked when the calls came in. */
export const skipOf = (l: Pick<Level, 'id' | 'goal'>, cost?: Record<string, number>): Skip => SKIPS[l.goal!.k][cost?.[l.id] ?? 0] ?? SKIPS[l.goal!.k][0];
/** What the caller wants, besides the job. */
export type Ask = 'spare' | 'unseen' | 'example';
export const ASKS: Record<Ask, { says: string; line: string; rep: number }> = {
  spare: { says: 'Nobody dies.', line: 'Nobody died', rep: 6 }, unseen: { says: 'Nobody sees you.', line: 'Never seen', rep: 4 }, example: { says: 'Leave nobody alive.', line: 'As requested', rep: -6 },
};
/** Did you do it their way? */
export const kept = (a: Ask | '' | undefined, t: { left: boolean; dead: number; lost: number; copKill: number; copLost: number; spotted: number; men: number }) => !!a && !t.left && (a === 'spare' ? t.dead + t.lost + t.copKill + t.copLost === 0 : a === 'unseen' ? t.spotted === 0 : t.men > 0 && t.dead === t.men);
export const asksFor = (r: Run): Ask[] => { const b = band(r.rep); return b > 0 ? ['spare', 'unseen', 'spare'] : b < 0 ? ['example', 'unseen', 'example'] : ['spare', 'unseen', 'example']; };
/** What you asked for goes for every place you're in all week. */
export const harder = (r: Run): Twist[] => { const e = easeOf(r.diff); return e ? [e] : []; };
/** From Friday they're ready for you in particular: people who care get hostages, people who kill get shotguns. */
export function twists(r: Run): Twist[] { const n = r.done.length, t: Twist = band(r.rep) > 0 ? 'bait' : 'hunt', on = band(r.rep) !== 0; return [...harder(r), ...(r.due ?? []), ...(on && n >= 4 ? [t] : []), ...(on && n >= CALLS - 1 ? [t] : []), ...(n >= CALLS - 1 && r.names.worn.includes('pacifist') ? ['proof' as const] : []), ...(r.hit === n && n < CALLS - 1 ? [`hit-${r.foe}` as const] : []), ...(r.sore && n >= CALLS - 1 ? [`back-${r.foe}` as const] : [])]; }
/** Two weeks in three, one night of it, and never the first or the last: some men standing by, in case you make a noise. */
export const standby = (rnd: () => number): number => { const a = rnd(), b = rnd(); return a < 2 / 3 ? 1 + Math.floor(b * (CALLS - 2)) : -1; };
export const READY: Record<'bait' | 'hunt', string> = { bait: 'They\u2019ve taken a hostage, just for you', hunt: 'They\u2019ve hired a shotgun, just for you' };

type Story = [string, string];
const ELSEWHERE: Partial<Record<GoalKind, ((at: string, what: string) => Story)[]>> = {
  clear: [(at) => [`Gang takes over ${at}`, 'Neighbours told to get used to it'], (at) => [`Nobody comes to ${at}`, 'Residents waited up'], (at) => [`${at} under new management`, 'They kicked the door in, but still'], (at) => [`Police “aware” of trouble at ${at}`, 'Awareness has not helped'], (at) => [`${at} closed until further notice`, 'The notice has bullet holes in it']],
  steal: [(_, x) => [`Stolen ${x} gone for good`, 'Owner “would have liked some help”'], (at, x) => [`Thieves leave ${at} with ${x}`, 'They took a taxi'], (at, x) => [`${x[0].toUpperCase() + x.slice(1)} ${/wages|takings|money/.test(x) ? 'spent' : 'sold'} by lunchtime`, `Taken from ${at} overnight`], (at) => [`${at} raid goes perfectly`, 'For the raiders'], (_, x) => [`Reward offered for ${x}`, 'The reward has also been stolen']],
  boss: [(_, x) => [`${x} walks free`, 'Seen buying drinks for everyone'], (at, x) => [`${x} opens second office`, `The first, at ${at}, is “thriving”`], (_, x) => [`${x} thanks city for its patience`, 'Nobody remembers being patient'], (at, x) => [`${x} still at ${at}`, 'Now with better guns'], (_, x) => [`${x} gives first interview`, 'Reporter was asked to say it went well']],
  free: [(at) => [`Hostages wait all night at ${at}`, 'Two released, one buried'], (at) => [`Gunmen kill hostage at ${at}`, 'Family ask where the hero was'], (at) => [`${at} siege ends badly`, 'Police went in at dawn, too late'], (at) => [`Ransom paid at ${at}`, 'It didn’t help'], (at) => [`Families wait outside ${at}`, 'Nobody went in']],
  keep: [(at) => [`Witness killed at ${at}`, 'Trial postponed, then forgotten'], (at, x) => [`${x.replace(/^the/, 'The')} saw nothing after all`, `Statement about ${at} withdrawn from hospital`], (at) => [`Vans seen outside ${at}`, 'Police were told. Police said thank you'], (_, x) => [`Nobody came to help ${x}`, 'They had asked twice'], (at) => [`Case collapses over ${at}`, 'Only witness “no longer available”']],
  courier: [(at, x) => [`Courier strolls out of ${at} with ${x}`, 'He held the door for a policeman'], (_, x) => [`Missing ${x} seen in Spain`, 'Courier has sent a postcard'], (at) => [`Car waits all night outside ${at}`, 'It was not a taxi'], (_, x) => [`Police “very close” to finding ${x}`, 'They are in the wrong city'], (at, x) => [`${x[0].toUpperCase() + x.slice(1)} last seen at ${at}`, 'So was the man carrying them']],
  bomb: [(at) => [`Explosion destroys ${at}`, 'Heard eleven streets away'], (at) => [`Not much left of ${at}`, 'It took four seconds'], (at) => [`Bombers hit ${at}`, 'Callers had asked for the hero by name'], (at) => [`Four hurt in ${at} blast`, 'Clock found stopped at midnight'], (at) => [`Bomb goes off at ${at}`, 'There had been a warning. It ticked']],
  stop: [(_, x) => [`Walking robot flattens ${x}`, 'It has not apologised'], (at, x) => [`${x[0].toUpperCase() + x.slice(1)} gone by teatime`, `${at} seen wiping its feet`], (at, x) => [`${at} walks through ${x}`, 'And out of the other side'], (at, x) => [`Glow in sky \u201cwas the ${x}\u201d`, `${at} last seen heading for the coast`], (at, x) => [`${x[0].toUpperCase() + x.slice(1)} closed until further notice`, `It is under ${at}`]],
};
/** The same, if it was an airship they were getting away in. */
const ALOFT: ((at: string) => Story)[] = [(at) => [`${at} lost in cloud`, 'Police waited underneath until four'], () => ['Gang gets away in airship', 'It was doing twenty miles an hour'], (at) => [`${at} last seen over Belgium`, 'Owner would like it back'], () => ['Airship vanishes into cloud', 'Weather presenter “did say”'], (at) => [`No sign of ${at}`, 'Everyone has been asked to look up']];
/** Page four: what happened at the one you didn't go to. */
export function meanwhile(l: Pick<Level, 'goal' | 'place' | 'name'>, used: string[], n: number): Story {
  const g = l.goal!, k = g.k === 'lord' ? 'clear' : g.k, from = g.what === 'clouds' ? ALOFT : ELSEWHERE[k]!, all = from.map((f) => f(l.place ?? l.name, g.what)), i = n % all.length, turn = [...all.slice(i), ...all.slice(0, i)];
  return turn.find(([a], q) => !used.some((u) => u === a || from[(i + q) % all.length]('\u0001', '\u0002')[1] === u)) ?? turn.find(([a]) => !used.includes(a)) ?? turn[0];
}
const SICK: Story[] = [['Hero takes day off', 'Crime does not'], ['No sign of hero', 'Pharmacy reports large sale of bandages'], ['Hero “resting”, says someone', 'City had a bad night']];
export const rested = (r: Run): Story => SICK[r.done.filter((d) => d.rest).length % SICK.length];
/** How it ended. */
export type Cause = 'tunnel' | 'road' | 'load' | 'shot' | 'police' | 'bomb' | 'crash' | 'fall' | 'foe' | 'taker' | 'tail' | 'pen' | 'squad' | 'trap';
/** Complications make for a better death. */
const DIED_OF: Record<WoeId, Story> = {
  blind: ['Hero didn\u2019t see it coming', 'Or the two sofas before that'], amnesia: ['Nobody knows who hero was', 'He\u2019d been asking all week'], thin: ['Hero killed by one bullet', 'They\u2019d brought a whole box'],
  jitters: ['Hero was on his ninth coffee', 'Caf\u00e9 has kept his mug'], hiccups: ['Hero\u2019s hiccups cured', 'Doctors suggest trying water first'], insomnia: ['Hero gets some sleep at last', 'The men he knocked out are still up'],
  storm: ['Hero found in the rain', 'Cape was dry clean only'], paranoia: ['Hero thought he was being followed', 'Five men in macs at the funeral'], monday: ['Hero had asked for the week off', 'It was approved this morning'],
};
const sum = (r: Run) => { const n = r.done.filter((d) => !d.rest), s = (f: (d: Run['done'][0]) => number) => n.reduce((a, d) => a + f(d), 0); return { n: n.length, dead: s((d) => d.dead), saved: s((d) => d.saved), lost: s((d) => d.lost), left: n.filter((d) => d.left).length }; };
const word = (n: number) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] ?? String(n);
/** What it says if you stayed in the chair. */
const TRAPPED: Record<FoeId, Story> = {
  lord: ['Hero found in city\u2019s smallest flat', 'Landlord already has a tenant for it'], twins: ['Hero goes halves with Proctors', 'They\u2019re still arguing over which half'], surgeon: ['Operation on hero a success', 'Doctor Again says she got all of it'], major: ['Lion fed', 'Keepers thank the man in the cape'],
  overtime: ['Hero runs out of time', 'Overtime says he had plenty'], switch: ['Hero killed by falling piano', 'It was in B flat. So was he'], everyman: ['Hero let go', 'Everyman Holdings wishes him well'], hush: ['Hero missing', 'Police have found a lot of sand'],
  clown: ['Hero hit by cannonball', 'Chuckles says you had to be there'], whaler: ['Hero eaten by shark', 'He was indoors at the time'], inspector: ['Hero hit by the 9.14', 'It was running late. He wasn\u2019t'], foreman: ['Hero laid to rest under car park', 'The Foreman did both jobs himself'],
};
/** The death notice: most particular thing first, and not one you've had lately. */
export function obituary(r: Run, why: Cause, had: string[] = []): Story {
  const { n, dead, saved, lost, left } = sum(r), l: Story[] = [], is = (t: string) => ([...r.names.worn, ...r.names.bad] as string[]).includes(t), b = band(r.rep), fly = r.kit.includes('fly');
  if (why === 'bomb') l.push(['Hero found at four addresses', 'Bomb squad: “We did ring.”'], ['Hero was still inside', 'The clock was working perfectly']);
  if (why === 'crash') l.push(['Hero misses his stop', 'It was the last one'], ['Hero was still aboard', 'Robot had been asked to slow down']);
  if (why === 'tunnel') l.push(['Hero meets tunnel', 'The tunnel was there first'], ['Hero dies on roof of train', 'Railway: “There were seats”']);
  if (why === 'road') l.push(['Hero found on hard shoulder', 'And some of the middle lane'], ['Hero dies on motorway', 'One lane closed. Delays expected'], ['Man in cape hits road', 'Lorry driver: “I thought I’d dropped something”']);
  if (why === 'pen') l.push(['Hero eaten at zoo', 'There was a sign'], ['Zoo animals refuse breakfast', 'Police would like the cape back'], ['Hero found in enclosure', 'Some of him, anyway']);
  if (why === 'squad') l.push(['Hit squad finds hero', 'He had been easy to hear'], [`${FOES[r.foe].name} ${r.foe === 'twins' ? 'send' : 'sends'} men for hero`, 'They were back in time for tea'], ['Hero outnumbered', 'He had been given twelve seconds to leave']);
  if (why === 'trap') l.push(TRAPPED[r.foe], ['Hero tied to chair, dies', 'Nobody stayed to watch']);
  if (why === 'load') l.push(['Hero flattened at building site', 'Hard hats were provided'], ['Ton of bricks lands on hero', 'He had just let go of it']);
  if (why === 'fall') l.push(fly ? ['Flying man falls', 'He knew how, say friends. He just didn’t'] : ['Hero jumps, building shorter than expected', 'Pavement unhurt'], ['Gravity stops hero', 'It had been trying all week']);
  if (why === 'police') l.push(b === 2 ? ['Police shoot city’s favourite', 'Station gets a lot of angry cake'] : ['Police shoot hero', 'Resisting arrest, says the report'], ...(n > 3 ? [['Officers end week-long hunt', 'He was in a cape. It took a week'] as Story] : []));
  if (why === 'tail') l.push(['Police seek man in mac', 'It was raining. They have nine thousand'], ['Hero was right all along', 'Someone was following him']); for (const k of r.woes ?? []) if (k in DIED_OF) l.push(DIED_OF[k]);
  const F = FOES[r.foe]; if (why === 'foe') l.push(F.obit, [`Hero dies at ${F.place}`, r.foe === 'lord' ? 'Landlord bills estate for the window' : 'Flowers already ordered, dated Monday'], [`He got as far as ${F.what}`, 'Nobody else has']);
  if (n === 0) l.push(['Unknown man in cape found dead', 'Police checking local parties'], ['Man in costume dies on first night', 'Neighbours “thought he was a waiter”']);
  if (is('untouched')) l.push(['Untouchable man touched', 'Tailor inconsolable']); if (is('last')) l.push(['Last chance taken', 'Replacement already interviewed']); if (is('swift')) l.push(['Hero makes his last stop', 'He was early']); if (is('ghost')) l.push(['Hero seen at last', 'He looked surprised too']); if (is('quitter')) l.push([left === n ? 'Hero dies on the one day he stayed' : 'Hero should have left early', 'Friends say it was out of character']);
  if (is('butcher')) l.push(['Hostages hold small party', 'Killer in cape is dead']); if (is('copkiller')) l.push(['Cop killer dead', 'Officers finish on time for once']); if (is('home') && !lost) l.push(['He got everyone home but himself', `${saved} people at the graveside`]);
  if (lost > saved) l.push(['Hero dead, hostages safer', `He lost ${word(lost)} and saved ${saved ? word(saved) : 'none'}`]); if (left > 1 && left >= n / 2) l.push(['Hero leaves for the last time', 'He was usually quicker']);
  if (b === 2) l.push(['City in mourning', 'Mural to be finished by the weekend'], ['Thousands line street for hero', 'Shops shut. So did the gangs, out of respect']);
  if (b === -2) l.push(['Nightmare over', 'Parents tell children it’s safe to sleep'], ['Feared vigilante dead', 'Undertakers lose best customer']);
  if (n && !dead && !lost) l.push(['He never killed anyone', 'Somebody didn’t return the favour'], ['Kindest man in a mask, dead', `${n === 1 ? 'One call' : `${word(n)[0].toUpperCase() + word(n).slice(1)} calls`}, no bodies until his`]);
  if (dead > 9) l.push([`${dead} dead, then him`, 'Cemetery asks for a week off']); if (saved > 4) l.push([`He saved ${word(saved)} people`, 'They’ve clubbed together for a statue']);
  if (r.kit.includes('side')) l.push(r.lostPal ? ['Hero dead, new sidekick unharmed', 'He\u2019d been told it was usually the other way round'] : ['Hero dead, sidekick promoted', 'He\u2019ll be fourteen in March']); else if (r.lostPal) l.push(['Hero joins sidekick', 'They were always close']); if (r.origin === 'none') l.push(['Man with no powers dead', 'Doctors say he was \u201cjust a man\u201d']);
  l.push(['Hero dead', n ? `He answered ${word(n)} ${n === 1 ? 'call' : 'calls'} before this one` : 'It was his first night'], ['Hero dies, crime sends flowers', 'Card signed by everyone'], ['City looking for new hero', 'Cape provided. Some repairs needed']);
  return l.find(([a]) => !had.includes(a)) ?? l[0];
}
/** What he leaves behind. */
export function survivedBy(r: Run): string { const { dead, saved } = sum(r); if (!saved) return dead ? `He leaves behind ${word(dead)} ${dead === 1 ? 'body' : 'bodies'}.` : 'He is survived by every criminal he met.'; return `He is survived by ${word(saved)} ${saved === 1 ? 'hostage' : 'hostages'}${dead ? `. ${word(dead)[0].toUpperCase() + word(dead).slice(1)} ${dead === 1 ? 'gunman wasn\u2019t' : 'gunmen weren\u2019t'} so lucky` : ' and every criminal he met'}.`; }
/** Monday's front page, if you make it that far. `boss` is how you left the villain. */
export function sunday(r: Run): Story {
  const { dead, lost } = sum(r), st = r.done[r.done.length - 1]?.boss ?? '', b = band(r.rep), gone = st === 'dead' || st === 'ko';
  const N = FOES[r.foe].name; if (r.foe !== 'lord') {
    if (!gone) return [`${N} still in business`, b === 2 ? 'City forgives hero anyway' : 'Open again on Tuesday'];
    if (st === 'dead') return b === -2 ? [`${N} dead. City has someone worse`, 'Nobody voted for him'] : b > 0 ? [`${N} dead, nobody asks how`, 'Hero “was with us all evening”, say 400 people'] : [`${N} dead`, b < 0 ? 'Rivals leave city in a hurry' : 'City gets first quiet Monday in years'];
    if (!dead && !lost) return ['A whole week and nobody died', `${N} in custody, asking for a better lawyer`]; if (b === 2) return [`${N} jailed, street party today`, 'Bring a dish. He’s coming'];
    return b < 0 ? [`${N} asked to be arrested`, 'Cell “the safest place in the city”'] : [`${N} behind bars`, b > 0 ? 'Neighbours sleep through Sunday for once' : 'Rival gangs send a card'];
  }
  if (!gone) return b === 2 ? ['Landlord still in business', 'City forgives hero, pays rent'] : ['Landlord still in business', 'Rents up again on Tuesday'];
  if (st === 'dead') return b === -2 ? ['Landlord dead. City has a new one', 'Nobody voted for him'] : b > 0 ? ['Landlord dead, nobody asks how', 'Hero “was with us all evening”, say 400 people'] : b < 0 ? ['Landlord dead, rents fall', 'Tenants “too scared to celebrate”'] : ['Landlord dead', 'Tenants told rent is “probably cancelled”'];
  if (!dead && !lost) return ['A whole week and nobody died', 'Landlord in custody, asking who to complain to']; if (b === 2) return ['Landlord jailed, street party today', 'Bring a dish. He’s coming']; if (b < 0) return ['Landlord begs to be arrested', 'Cell “the safest place in the city”'];
  return b > 0 ? ['Landlord evicted', 'Tenants already measuring up the penthouse'] : ['Landlord behind bars', 'Cell is small and overpriced'];
}

// ---------------------------------------------------------------- what stays with you between weeks: more variety, never more strength

export interface Prog { weeks: number; /** The last few places you've been shown, newest last. */ sights?: string[]; /** Somebody's just seen what the Landlord does. He's first. */ grudge?: boolean; /** Who you've beaten, ever, and who it was last week. */ beat: FoeId[]; foe: string; far: number; looks: string[]; /** Milestones reached, and powers you've had a go with. */ miles: MileId[]; tried: PowerId[]; obits: string[]; /** Complications you've got through a week with, and how hard it was. It's only for the ticks. */ woes?: WoeId[]; diffs?: Diff[]; /** Origins you've had a go at, and the four on the table. */ used: Origin[]; four: Origin[] }
/** Four to choose from, a different four each week, with anything you've never tried at the front of the queue. */
export function choices(p: Prog, rnd: () => number): Origin[] {
  const mix = <X>(a: X[]) => a.map((v) => ({ v, r: rnd() })).sort((a, b) => a.r - b.r).map((q) => q.v), l = ALL_ORIGINS.filter((o) => known(p, o)), a = mix(l.filter((o) => !p.used.includes(o))), b = mix(l.filter((o) => p.used.includes(o))), four = [...a, ...b].slice(0, 4); return ALL_ORIGINS.filter((o) => four.includes(o));
}
export const fresh = (): Prog => ({ weeks: 0, beat: [], foe: '', far: 0, looks: [], miles: [], tried: [], obits: [], used: [], four: [] });
/** Calls you have to have got through in one week before this origin turns up. */
export const NEEDS: Record<string, number> = { gadget: 0, alien: 0, beast: 0, skill: 0, none: 3, any: 2, rad: 2, occult: 4 };
export const known = (p: Prog, o: string) => p.far >= (NEEDS[o] ?? 0);
export interface Won { looks: string[]; miles: MileId[]; origins: string[]; powers: PowerId[] }
/** What you've learned from the people you've beaten, and how. */
export const learned = (p: Pick<Prog, 'beat' | 'miles'>): PowerId[] => ALL_POWERS.filter((k) => p.beat.includes(teacher(k)!) || p.miles.includes(mileOf(k)!));
/** Something worth showing off, done in one call: it counts there and then, whatever becomes of the week. */
export function showOff(p: Prog, t: Tally): [Prog, MileId[]] {
  const l = ALL_MILES.filter((m) => !p.miles.includes(m) && MILES[m].call?.(t)); return [l.length ? { ...p, miles: [...p.miles, ...l], looks: [...p.looks, ...l.map((m) => MILES[m].look).filter((q) => !p.looks.includes(q))] } : p, l];
}
/** Look at a week, finished or not, and hand over anything it has earned. */
export function unlock(p: Prog, r: Run, over: boolean): [Prog, Won] {
  const n = r.done.length, o: Prog = { ...p, far: Math.max(p.far, n), looks: p.looks.slice(), beat: p.beat.slice(), miles: p.miles.slice() }, done = over && finished(r), last = r.done[n - 1], got = (id: string, yes: boolean) => { if (yes && !o.looks.includes(id)) o.looks.push(id); };
  if (done) o.weeks++; const lord = last?.boss === 'dead' || last?.boss === 'ko'; if (lord && !o.beat.includes(r.foe)) o.beat.push(r.foe); if (over && beaten(r)) { if (r.woes?.length) o.woes = [...new Set([...(p.woes ?? []), ...r.woes])]; o.diffs = [...new Set([...(p.diffs ?? []), r.diff ?? 'normal'])]; }
  if (over && beaten(r)) for (const m of ALL_MILES) if (!o.miles.includes(m) && MILES[m].met(r)) { o.miles.push(m); got(MILES[m].look, true); }
  return [o, { miles: o.miles.filter((q) => !p.miles.includes(q)), looks: o.looks.filter((q) => !p.looks.includes(q)), origins: Object.keys(NEEDS).filter((q) => known(o, q) && !known(p, q)), powers: learned(o).filter((q) => !learned(p).includes(q)) }];
}
