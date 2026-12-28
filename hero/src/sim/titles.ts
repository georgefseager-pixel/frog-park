/** What they call you. The good ones take a few calls in a row to earn, and last until you break them. You can have several at once. The bad ones take one mistake. */
export type TitleId = 'pacifist' | 'nokill' | 'therapy' | 'nomercy' | 'ghost' | 'home' | 'cannon' | 'super' | 'untouched' | 'swift' | 'badge' | 'outlaw' | 'butcher' | 'quitter' | 'last' | 'copkiller';
export interface Title { name: string; bad?: boolean; line: string; good: string[]; cost: string[]; ends: string; news: [string, string]; lost: [string, string] }
export const TITLES: Record<TitleId, Title> = {
  pacifist: { name: 'Pacifist', line: 'They\u2019ve tried shouting at you. You just nod.', good: ['Gunmen hesitate', 'Find the evidence and Sunday\u2019s villain comes quietly'], cost: ['They aren\u2019t scared, so they chase you faster'], ends: 'Until you knock someone out', news: ['Crime stopped, nobody hurt', 'Hospital catches up on its reading'], lost: ['Pacifist hits someone', '“I\u2019d asked nicely,” he says'] },
  nokill: { name: 'No Kill Rule', line: 'Everyone gets to go to prison.', good: ['The last man standing gives up'], cost: ['Gunmen aim faster'], ends: 'Until you kill someone', news: ['He doesn\u2019t kill', 'Gangs \u201crelieved\u201d, hospitals \u201cfull\u201d'], lost: ['Hero kills after all', '“So much for that,” says mayor'] },
  therapy: { name: 'Concussive Therapy', line: 'Nobody\u2019s booked a second session.', good: ['Men you knock out stay out'], cost: ['Half of them wear helmets'], ends: 'Until you kill someone, or leave someone standing', news: ['Entire gang wakes up with headache', 'Supermarkets out of frozen peas'], lost: ['Hero gives up therapy', 'Frozen peas back on the shelves'] },
  nomercy: { name: 'No Mercy', line: 'Nobody has ever described you twice.', good: ['Each kill stops witnesses in their tracks'], cost: ['Hostage-takers shoot sooner'], ends: 'Until you leave someone alive', news: ['Gangs running short of men', 'Undertakers take on seasonal staff'], lost: ['Hero leaves a survivor', 'First person to meet him and live'] },
  ghost: { name: 'Ghost', line: 'They\u2019ve started leaving a light on.', good: ['They\u2019re slower to believe their eyes'], cost: ['When one sees you, they all come'], ends: 'Until you\u2019re spotted twice in one call', news: ['City haunted, say criminals', 'Priests fully booked'], lost: ['Hero finally spotted', '“Just some guy,” says witness'] },
  home: { name: 'Everyone Goes Home', line: 'The hostages have started a group chat.', good: ['Untie one and they untie each other', 'Hostage-takers hesitate'], cost: ['You can\u2019t leave while anyone is held'], ends: 'Until you lose a hostage or a witness', news: ['Every hostage home in time for tea', 'Families run out of cake'], lost: ['Somebody didn\u2019t get home', 'Flowers left outside'] },
  cannon: { name: 'Loose Cannon', line: 'The insurers have a photo of you.', good: ['Crash in and everyone nearby staggers'], cost: ['Everything you break is louder'], ends: 'Until you finish a call without breaking anything', news: ['Property prices fall wherever he goes', 'Glaziers name a pane after him'], lost: ['Hero leaves building intact', 'Glaziers worried'] },
  super: { name: 'Super', line: 'You\u2019re on a lunchbox.', good: ['The first power you use each call is free', 'The ones that recharge do it faster'], cost: ['Everyone nearby hears you use one'], ends: 'Until you finish a call without using a real power', news: ['Laws of physics suspended', 'Reopening Tuesday'], lost: ['Hero does it by hand', 'Lunchboxes recalled'] },
  untouched: { name: 'Untouchable', line: 'Your tailor is bored.', good: ['Gunmen who miss you lose their nerve'], cost: ['Everyone spots you sooner'], ends: 'Until you\u2019re wounded', news: ['Bullets \u201cmaking excuses\u201d', 'Tailor laid off'], lost: ['Hero wounded', 'Doctors confirm he does bleed'] },
  swift: { name: 'Express', line: 'The engine\u2019s still running.', good: ['You run faster'], cost: ['Your footsteps carry further'], ends: 'Until a call takes you two minutes', news: ['Crime over before anyone noticed', 'Witnesses ask for a repeat'], lost: ['Hero takes his time', '\u201cTraffic,\u201d he says'] },
  badge: { name: 'Friend of the Force', line: 'They\u2019ve saved you a parking space.', good: ['Police bring tasers, not guns'], cost: ['They arrive twice as fast'], ends: 'Until an officer gets hurt, or you\u2019re Feared', news: ['Police deny having a favourite', 'Mug spotted on hero\u2019s hook'], lost: ['Police fall out with hero', '“We have to sleep at night,” says chief'] },
  outlaw: { name: 'Above the Law', line: 'The wanted poster is quite flattering.', good: ['Police take twice as long to come'], cost: ['Every officer wants to arrest you'], ends: 'Until one does', news: ['Police outrun, outclassed, out cold', 'Chief orders ice packs'], lost: ['Police catch up with hero', 'Handcuffs “a nice fit”'] },
  butcher: { name: 'Hostage Killer', bad: true, line: 'They\u2019d rather take their chances.', good: [], cost: ['Hostages scream, and fight the ropes'], ends: 'Until the week is over', news: ['', ''], lost: ['', ''] },
  quitter: { name: 'Quitter', bad: true, line: 'You had somewhere to be.', good: [], cost: ['You lose your other titles', 'One of your two calls won\u2019t have you', 'Do it again and it\u2019s your last chance'], ends: 'Finish two in a row to lose it', news: ['', ''], lost: ['Hero stays to the end', 'Twice in a row'] },
  last: { name: 'Last Chance', bad: true, line: 'The city\u2019s nearly given up on you.', good: [], cost: ['You can\u2019t leave until the job\u2019s done', 'One fewer power to choose from each time'], ends: 'Until the week is over', news: ['', ''], lost: ['City keeps its hopes up', 'Just about'] },
  copkiller: { name: 'Cop Killer', bad: true, line: 'Everyone at the station knows your face.', good: [], cost: ['Police shoot on sight'], ends: 'Until the week is over', news: ['', ''], lost: ['', ''] },
};
export const ALL_TITLES = Object.keys(TITLES) as TitleId[];
export const GOOD = ALL_TITLES.filter((t) => !TITLES[t].bad);
/** Calls in a row to earn one. */
export const streak = (t: TitleId) => (t === 'untouched' || t === 'therapy' ? 3 : 2);
/** Seconds. The clock crawls while you're aiming, so thinking is free. */
export const QUICK = 45;
/** Names you can't have together. */
const PAIRS: [TitleId, TitleId][] = [['nokill', 'nomercy'], ['pacifist', 'nomercy'], ['badge', 'outlaw'], ['therapy', 'nomercy'], ['therapy', 'pacifist']];
export const clash = (a: TitleId, b: TitleId) => PAIRS.some((p) => a !== b && p.includes(a) && p.includes(b));
export interface Feat { /** Got off before it was stopped. */ fled?: boolean; /** What the job was. */ goal?: string; men: number; /** Powers used, not counting the ones that aren't. */ zaps?: number; dead: number; /** Still on their feet at the end. */ up?: number; friendly: number; spotted: number; hostages: number; saved: number; lost: number; oops: number; windows: number; walls: number; burst: number; /** Furniture. */ smashed?: number; /** Who ended up with what the courier had. */ bag?: 'you' | 'law' | 'gone'; left: boolean; boom: boolean; broke: string[]; wounded?: boolean; police?: number; cops?: boolean; copDown?: number; copKill?: number; copLost?: number; nicked?: boolean; /** People you put on the floor, one way or another. */ felled?: number; /** Seconds from going in to being done. */ time?: number; /** Men you've put on the floor at some point and who are still alive; and how many of those only ever got tied up. */ laid?: number; roped?: number; /** Men you put down with your powers, and with your bare hands; and powers used. */ zapped?: number; thumped?: number; used?: number }
export type Names = { worn: TitleId[]; bad: TitleId[]; run: Partial<Record<TitleId, number>>; won: TitleId[]; news: [TitleId, boolean][]; /** Times you've walked out this week. */ quits?: number; /** You've killed somebody this week. That's No Kill Rule gone for good. */ blood?: boolean };
export const nobody = (): Names => ({ worn: [], bad: [], run: {}, won: [], news: [] });
/** Saves from before 0.9.1 held one name at a time. */
export const recall = (n?: Partial<Omit<Names, 'worn' | 'won'>> & { worn?: TitleId[] | string; won?: TitleId[] | string }): Names => { const l = (v?: TitleId[] | string) => (Array.isArray(v) ? v : v ? [v as TitleId] : []).filter((t) => t in TITLES); return { ...nobody(), ...n, worn: l(n?.worn), won: l(n?.won) }; };
/** You walked out, or never turned up. Nobody remembers the good you did. */
export function desert(n: Names): Names {
  if (n.bad.includes('last')) return n; const quits = (n.quits ?? 0) + 1, t: TitleId = quits > 1 ? 'last' : 'quitter', run = { ...n.run, quitter: 0 }; for (const q of GOOD) run[q] = 0;
  return { ...n, worn: [], bad: [...n.bad.filter((q) => q !== 'quitter'), t], run, quits, news: [...n.news, ...n.worn.map((q): [TitleId, boolean] => [q, false]), [t, true]] };
}
/** What a finished call does to your titles. `won` is any you've earned and not yet taken; `news` is what the paper prints: [title, gained]. */
export function judge(n: Names, f: Feat, feared = false): Names {
  const o: Names = { worn: n.worn.slice(), bad: n.bad.slice(), run: { ...n.run }, won: [], news: [], ...(n.quits ? { quits: n.quits } : {}) }, mine = f.dead - f.friendly - (f.police ?? 0), hurt = (f.copDown ?? 0) + (f.copKill ?? 0), killed = mine > 0 || !!f.copKill, wrecked = f.windows + f.walls + f.burst + (f.smashed ?? 0) / 3, quit = f.left && (!f.boom || !!f.fled) && !f.nicked && f.bag !== 'gone'; // there's nothing to stay for once he's driven off
  const kept: Record<string, boolean | null> = { pacifist: !f.felled && mine === 0, nokill: !killed && !n.blood, therapy: f.laid === undefined || !f.men ? null : !killed && !f.oops && f.laid === f.men && (f.roped ?? 0) * 2 < f.men, nomercy: f.men ? f.dead === f.men : null, ghost: f.spotted === 0, home: f.hostages ? f.lost === 0 && f.saved === f.hostages : null, cannon: wrecked >= 4, super: f.zapped === undefined || !f.men ? null : f.zapped >= Math.min(3, f.men) && f.zapped > (f.thumped ?? 0), untouched: !f.wounded, swift: f.time === undefined || f.goal === 'keep' ? null : f.time < QUICK, badge: feared || n.bad.includes('copkiller') ? false : f.cops ? !hurt && !f.copLost : null, outlaw: f.cops ? hurt > 0 : null }; // null: nothing to judge it by
  for (const t of GOOD) { const k = kept[t]; if (f.left) { if (t !== 'home' || f.hostages) o.run[t] = 0; } else if (k !== null) o.run[t] = k ? (o.run[t] ?? 0) + 1 : 0; }
  if (killed || n.blood) o.blood = true;
  const off = (t: TitleId) => { o.news.push([t, false]); o.worn = o.worn.filter((q) => q !== t); o.bad = o.bad.filter((q) => q !== t); o.run[t] = 0; };
  for (const t of n.worn) { const gone = f.broke.includes(t) || (t === 'untouched' && !!f.wounded) || (t === 'nokill' && killed) || (t === 'therapy' && (killed || !!f.oops)) || (t === 'pacifist' && !!f.felled) || (t === 'home' && f.lost > 0) || (t === 'ghost' && f.spotted > 1) || (t === 'badge' && (feared || hurt + (f.copLost ?? 0) > 0)) || (t === 'outlaw' && !!f.nicked) || (!f.left && ((t === 'nomercy' && f.dead < f.men) || (t === 'therapy' && (f.up ?? 0) > 0) || (t === 'cannon' && !wrecked) || (t === 'super' && (f.zaps ?? f.used) === 0) || (t === 'swift' && f.goal !== 'keep' && (f.time ?? 0) >= 120))); if (gone) off(t); }
  if (f.oops) { if (!o.bad.includes('butcher')) { o.bad.push('butcher'); o.news.push(['butcher', true]); } }
  if (f.copKill) { if (!o.bad.includes('copkiller')) { o.bad.push('copkiller'); o.news.push(['copkiller', true]); } } // there's no coming back from either
  if (quit && !o.bad.includes('last')) Object.assign(o, desert(o));
  else if (o.bad.includes('quitter') && !f.left) { o.run.quitter = (o.run.quitter ?? 0) + 1; if (o.run.quitter >= 2) off('quitter'); }
  const due = GOOD.filter((t) => !o.worn.includes(t) && !o.worn.some((q) => clash(q, t)) && (o.run[t] ?? 0) >= streak(t) && !o.news.some(([q]) => q === t)).sort((a, b) => o.run[b]! - o.run[a]!); o.won = due; return o;
}
/** Nobody at the station wants to be seen with a man the city's afraid of. */
export const shun = (n: Names): Names => (n.worn.includes('badge') || n.run.badge ? { ...n, worn: n.worn.filter((t) => t !== 'badge'), run: { ...n.run, badge: 0 }, news: n.worn.includes('badge') ? [...n.news, ['badge', false]] : n.news } : n);
/** Take the new title or don't. Turning one down means earning it again. */
export function wear(n: Names, yes: boolean): Names { const [t, ...won] = n.won; return t ? { ...n, worn: yes ? [...n.worn, t] : n.worn, won, run: { ...n.run, [t]: 0 } } : n; }
export const carried = (n: Names): TitleId[] => [...n.worn, ...n.bad];

/** Two names that turn into something else when you hold both. You still have both, and losing either breaks it. */
export type ComboId = 'protector' | 'legend' | 'boogey' | 'people' | 'paragon' | 'ball' | 'villain';
export interface Combo { name: string; bad?: boolean; line: string; does: string; of: TitleId[] }
export const COMBOS: Record<ComboId, Combo> = {
  protector: { name: 'Lethal Protector', of: ['home', 'nomercy'], line: 'They all went home. Some of them in bags.', does: 'With a hostage in the room, every hit kills' },
  legend: { name: 'Urban Legend', of: ['pacifist', 'ghost'], line: 'Everybody knows somebody who\u2019s seen you.', does: 'The first man to see you each call freezes up' },
  boogey: { name: 'Boogeyman', of: ['therapy', 'ghost'], line: 'Grown men are checking under their beds.', does: 'Take a man out unseen and the lights go out all along that floor' },
  people: { name: 'The People\u2019s Hero', of: ['badge', 'home'], line: 'There\u2019s a sandwich named after you.', does: 'Two officers come in with you. Batons only' },
  paragon: { name: 'Paragon', of: ['home', 'nokill'], line: 'The crooks send you Christmas cards.', does: 'The first one to die each call is only dying. Get there in time.' },
  ball: { name: 'Wrecking Ball', of: ['super', 'cannon'], line: 'Estate agents follow you at a distance.', does: 'Men you hit go flying. Walls don\u2019t stop them. The damage is added up as you go' },
  villain: { name: 'Supervillain', bad: true, of: ['copkiller', 'butcher', 'nomercy'], line: 'You should probably get a chair that turns round.', does: 'Two henchmen come in with you. They shoot to kill' },
};
export const ALL_COMBOS = Object.keys(COMBOS) as ComboId[];
/** Any two of its names will do. */
export const joined = (l: TitleId[], c: ComboId) => COMBOS[c].of.filter((t) => l.includes(t)).length > 1;
export const together = (l: TitleId[]): ComboId[] => ALL_COMBOS.filter((c) => joined(l, c));
