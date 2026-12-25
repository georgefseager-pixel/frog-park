/** What they call you. The good ones take two calls in a row to earn, and last until you break them. The bad ones take one mistake. */
export type TitleId = 'nokill' | 'nomercy' | 'ghost' | 'home' | 'cannon' | 'butcher' | 'quitter';
export interface Title { name: string; bad?: boolean; line: string; good: string[]; cost: string[]; ends: string; news: [string, string]; lost: [string, string] }
export const TITLES: Record<TitleId, Title> = {
  nokill: { name: 'No Kill Rule', line: 'Everyone gets to go to prison.', good: ['Men you knock out stay out'], cost: ['Gunmen aim faster'], ends: 'Until you kill someone', news: ['He doesn\u2019t kill', 'Gangs \u201crelieved\u201d, hospitals \u201cfull\u201d'], lost: ['So much for the rule', 'A city takes down one poster'] },
  nomercy: { name: 'No Mercy', line: 'Nobody has ever described you twice.', good: ['Each kill stops witnesses in their tracks'], cost: ['Hostage-takers shoot sooner'], ends: 'Until you leave someone alive', news: ['No survivors. Again.', 'Undertakers take on seasonal staff'], lost: ['He let one live', 'Survivor signs book deal'] },
  ghost: { name: 'Ghost', line: 'They\u2019ve started leaving a light on.', good: ['Slower to notice you'], cost: ['When one sees you, they all come'], ends: 'Until you\u2019re spotted twice in one call', news: ['City haunted, say criminals', 'Priests fully booked'], lost: ['Ghost is just some guy', 'Witness \u201cquite disappointed\u201d'] },
  home: { name: 'Everyone Goes Home', line: 'You counted them in. You count them out.', good: ['Untie one and the whole room goes free', 'Hostage-takers hesitate'], cost: ['You can\u2019t leave while anyone is held'], ends: 'Until you lose a hostage', news: ['All of them. Out. Again.', 'Families run out of cake'], lost: ['Not everyone went home', 'Flowers left outside'] },
  cannon: { name: 'Loose Cannon', line: 'The insurers have a photo of you.', good: ['Crash in and everyone nearby staggers'], cost: ['Everything you break is louder'], ends: 'Until you finish a call without breaking anything', news: ['Property prices fall wherever he goes', 'Glaziers name a pane after him'], lost: ['Hero uses door', 'Glaziers issue profit warning'] },
  butcher: { name: 'Hostage Killer', bad: true, line: 'They\u2019d rather take their chances.', good: [], cost: ['Hostages scream, and fight the ropes'], ends: 'Save four in a row to lose it', news: ['', ''], lost: ['City decides to forgive', 'Not forget'] },
  quitter: { name: 'Quitter', bad: true, line: 'You had somewhere to be.', good: [], cost: ['One fewer call to choose from'], ends: 'Finish two in a row to lose it', news: ['', ''], lost: ['He stayed to the end', 'Bookmakers stunned'] },
};
export const ALL_TITLES = Object.keys(TITLES) as TitleId[];
export const GOOD = ALL_TITLES.filter((t) => !TITLES[t].bad);
export const STREAK = 2;
export interface Feat { men: number; dead: number; friendly: number; spotted: number; hostages: number; saved: number; lost: number; oops: number; windows: number; walls: number; burst: number; left: boolean; boom: boolean; broke: string }
export type Names = { worn: TitleId | ''; bad: TitleId[]; run: Partial<Record<TitleId, number>>; won: TitleId | ''; news: [TitleId, boolean][] };
export const nobody = (): Names => ({ worn: '', bad: [], run: {}, won: '', news: [] });
/** What a finished call does to your titles. `won` is one you've earned and not yet taken; `news` is what the paper prints: [title, gained]. */
export function judge(n: Names, f: Feat): Names {
  const o: Names = { worn: n.worn, bad: n.bad.slice(), run: { ...n.run }, won: '', news: [] }, mine = f.dead - f.friendly, wrecked = f.windows + f.walls + f.burst, quit = f.left && !f.boom;
  const kept: Record<string, boolean | null> = { nokill: mine === 0, nomercy: f.dead === f.men, ghost: f.spotted === 0, home: f.hostages ? f.lost === 0 && f.saved === f.hostages : null, cannon: wrecked >= 4 }; // null: nothing to judge it by
  for (const t of GOOD) { const k = kept[t]; if (f.left) { if (t !== 'home' || f.hostages) o.run[t] = 0; } else if (k !== null) o.run[t] = k ? (o.run[t] ?? 0) + 1 : 0; }
  const off = (t: TitleId) => { o.news.push([t, false]); if (o.worn === t) o.worn = ''; o.bad = o.bad.filter((q) => q !== t); o.run[t] = 0; };
  if (o.worn) { const t = o.worn, gone = f.broke === t || (t === 'nokill' && mine > 0) || (t === 'home' && f.lost > 0) || (t === 'ghost' && f.spotted > 1) || (!f.left && ((t === 'nomercy' && f.dead < f.men) || (t === 'cannon' && !wrecked))); if (gone) off(t); }
  if (f.oops) { if (!o.bad.includes('butcher')) { o.bad.push('butcher'); o.news.push(['butcher', true]); } o.run.butcher = 0; } else if (o.bad.includes('butcher')) { o.run.butcher = f.lost ? 0 : (o.run.butcher ?? 0) + f.saved; if (o.run.butcher >= 4) off('butcher'); }
  if (quit) { if (!o.bad.includes('quitter')) { o.bad.push('quitter'); o.news.push(['quitter', true]); } o.run.quitter = 0; } else if (o.bad.includes('quitter') && !f.left) { o.run.quitter = (o.run.quitter ?? 0) + 1; if (o.run.quitter >= 2) off('quitter'); }
  const due = GOOD.filter((t) => t !== o.worn && (o.run[t] ?? 0) >= STREAK && !o.news.some(([q]) => q === t)).sort((a, b) => o.run[b]! - o.run[a]!); if (due.length) o.won = due[0]; return o;
}
/** Take the new title, or keep the one you have. Turning one down means earning it again. */
export function wear(n: Names, yes: boolean): Names { const t = n.won; if (!t) return n; return yes ? { ...n, worn: t, won: '', run: { ...n.run, [t]: 0 } } : { ...n, won: '', run: { ...n.run, [t]: 0 } }; }
export const carried = (n: Names): TitleId[] => [...(n.worn ? [n.worn] : []), ...n.bad];
