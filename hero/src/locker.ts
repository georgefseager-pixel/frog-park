import { ALL_LOOKS, LOOKS, worn, type LookId } from './looks';
import { figure } from './view/costume';
import { ICONS } from './icons';
import { ALL_MILES, GROUPS, mileOf, MILES, type MileId } from './sim/miles';
import { AMMO, ALL_POWERS, ORIGINS, POWERS, SETS, type PowerId } from './sim/powers';
import { pool } from './sim/run';
import { UPS } from './sim/ups';
import { learned, type Prog } from './sim/week';
/** Everything you've done, everything you own and everything you could be: one screen, three tabs. A list on the left, and whatever you tapped on the right. */
export type Tab = 'miles' | 'wear' | 'book';
export interface Shelf { show: (html: string, bind: Record<string, () => void>) => HTMLElement; prog: () => Prog; wear: (l: LookId) => void; back: () => void; tap: () => void; test: (k: PowerId) => void }
export const lookMile = (l: LookId): MileId | undefined => ALL_MILES.find((m) => MILES[m].look === l);
const NAMES: Record<Tab, string> = { miles: 'Milestones', wear: 'Costumes', book: 'Powers' }, at: Partial<Record<Tab, string>> = {};
const lethal = (s?: string) => (s ? `<u class="lethal">${s}</u>` : '');

/** One power: the roads it can take, each step after the last, then what it does with another. */
export function tree(k: PowerId, have: PowerId[]): string {
  const P = POWERS[k], all = Object.keys(UPS), own = all.filter((u) => UPS[u].p === k && !UPS[u].and), roots = own.filter((u) => !UPS[u].needs), pairs = all.filter((u) => UPS[u].and && (UPS[u].p === k || UPS[u].and === k) && have.includes(UPS[u].p === k ? UPS[u].and! : UPS[u].p!));
  const row = (u: string, step = false) => `<div class="step${step ? ' on' : ''}"><b>${UPS[u].name}</b><span>${UPS[u].does}</span>${UPS[u].lethal && !P.lethal ? lethal('Lethal') : ''}</div>`, after = (u: string): string => own.filter((q) => UPS[q].needs === u).map((q) => row(q, true) + after(q)).join(''), road = (u: string) => `<div class="road">${row(u)}${after(u)}</div>`;
  const done = new Set<string>(), forks = roots.flatMap((u) => { if (done.has(u)) return []; const o = roots.filter((q) => q !== u && (UPS[u].not === q || UPS[q].not === u)); [u, ...o].forEach((q) => done.add(q)); return [o.length ? `<div class="fork">${[u, ...o].map(road).join('<i>or</i>')}</div>` : '']; }), loose = roots.filter((u) => !roots.some((q) => UPS[u].not === q || UPS[q].not === u));
  return `${roots.length ? `<h4>Upgrades</h4>${forks.join('')}${loose.map(road).join('')}` : ''}${pairs.length ? `<h4>Together</h4>${pairs.map((u) => { const q = UPS[u].p === k ? UPS[u].and! : UPS[u].p!; return `<div class="road t ${POWERS[q].from}"><em>${ICONS[q]}${POWERS[q].name}</em>${row(u)}</div>`; }).join('')}` : ''}`;
}
/** The way to something you haven't got. */
/** Nothing up its sleeve: a hanger. */
const HANGER = '<svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 00-3 3h2a1 1 0 111.500.900C11.600 7.300 11 8.100 11 9v.800L2.600 16.300C1.300 17.300 2 19 3.500 19h17c1.500 0 2.200-1.700.900-2.700L13 9.800V9c0-.200.100-.300.300-.400A3 3 0 0012 3zm0 8.500L18.500 17h-13z" fill="currentColor"/></svg>';
const way = (m: MileId) => `<button class="go" data-go="miles:${m}"><b>${MILES[m].name}</b>${MILES[m].how}</button>`;
const powerCard = (k: PowerId) => `<button class="go t ${POWERS[k].from}" data-go="book:${k}"><b>${ICONS[k]}${POWERS[k].name}</b>${POWERS[k].does}</button>`;

export function locker(s: Shelf, tab: Tab, pick?: string) {
  const p = s.prog(), have = pool({ knows: learned(p) }), owns = (l: LookId) => l === 'rags' || p.looks.includes(l), mine = ALL_LOOKS.filter(owns), rest = ALL_LOOKS.filter((l) => !owns(l));
  const count: Record<Tab, [number, number]> = { miles: [p.miles.length, ALL_MILES.length], wear: [mine.length, ALL_LOOKS.length], book: [have.length, ALL_POWERS.length] };
  let on = pick ?? (tab === 'wear' ? worn.id : at[tab]) ?? (tab === 'miles' ? GROUPS.flatMap(([, l]) => l).find((m) => !p.miles.includes(m)) ?? 'gadget' : ALL_POWERS.find((k) => k === SETS.flatMap((o) => have.filter((q) => POWERS[q].from === o))[0])!);
  const head = (n: string, a?: number, b?: number, how = '') => `<h3>${n}${b ? `<small>${a} of ${b}</small>` : ''}${how ? `<i>${how}</i>` : ''}</h3>`;
  const list = () => tab === 'miles' ? GROUPS.map(([n, l]) => `${head(n, l.filter((m) => p.miles.includes(m)).length, l.length, n === 'Win a week' ? 'Beat Sunday\u2019s villain' : '')}<div class="deeds">${l.map((m) => `<button data-i="${m}" class="t ${MILES[m].power ? POWERS[MILES[m].power!].from : 'none'}${p.miles.includes(m) ? ' got' : ''}">${MILES[m].power ? ICONS[MILES[m].power!] : HANGER}<span><b>${MILES[m].name}</b>${MILES[m].how}</span></button>`).join('')}</div>`).join('')
    : tab === 'wear' ? [['Yours', mine] as const, ['Still to earn', rest] as const].filter(([, l]) => l.length).map(([n, l]) => `${head(n)}<div class="figs">${l.map((q) => `<button data-i="${q}" aria-label="${LOOKS[q].name}" class="${owns(q) ? '' : 'no'}${worn.id === q ? ' worn' : ''}">${figure(q)}</button>`).join('')}</div>`).join('')
    : SETS.map((o) => { const l = ALL_POWERS.filter((k) => POWERS[k].from === o), got = l.filter((k) => have.includes(k)); return `${head(ORIGINS[o].name, got.length, l.length)}<div class="pows">${[...got, ...l.filter((k) => !got.includes(k))].map((k) => `<button data-i="${k}" class="t ${o}${got.includes(k) ? '' : ' no'}">${ICONS[k]}<b>${POWERS[k].name}</b></button>`).join('')}</div>`; }).join('');
  const about = () => {
    if (tab === 'miles') { const m = on as MileId, q = MILES[m], got = p.miles.includes(m); return `<h2>${q.name}</h2><p>${q.how}</p>${q.also ? `<p class="needs">${q.also}</p>` : ''}${got ? '<em class="tick">Done</em>' : ''}<button class="go suit${owns(q.look as LookId) ? "" : " no"}" data-go="wear:${q.look}">${figure(q.look as LookId)}<b>${LOOKS[q.look as LookId].name}</b></button>${q.power ? powerCard(q.power) : ''}`; }
    if (tab === 'wear') { const l = on as LookId, m = lookMile(l), yes = owns(l); return `<div class="big${yes ? '' : ' no'}">${figure(l)}</div><h2>${LOOKS[l].name}</h2>${yes ? '<em class="tick">Wearing it</em>' : m ? way(m) : ''}`; }
    const k = on as PowerId, P = POWERS[k], n = AMMO[k], m = mileOf(k), yes = have.includes(k); return `<div class="t ${P.from} name">${ICONS[k]}<h2>${P.name}</h2></div><p>${P.does}</p>${P.lethal || n ? `<p class="bits">${lethal(P.lethal)}${n ? `<small>${n} a call</small>` : ''}</p>` : ''}<button class="try" data-try="${k}">Test it</button>${!yes && m ? way(m) : ''}${tree(k, have)}`;
  };
  const root = s.show(`<div class="locker"><nav>${(Object.keys(NAMES) as Tab[]).map((t) => `<button data-k="${t}" class="${t === tab ? 'on' : ''}">${NAMES[t]}<small>${count[t][0]}/${count[t][1]}</small></button>`).join('')}<button class="b q" data-k="back">Back</button></nav><div class="list">${list()}</div><aside class="about">${about()}</aside></div>`, { back: s.back, ...Object.fromEntries((Object.keys(NAMES) as Tab[]).filter((t) => t !== tab).map((t) => [t, () => locker(s, t)])) });
  const box = root.querySelector<HTMLElement>('.list')!, side = root.querySelector<HTMLElement>('.about')!, mark = () => { at[tab] = on; for (const b of box.querySelectorAll<HTMLElement>('[data-i]')) { b.classList.toggle('on', b.dataset.i === on); if (tab === 'wear') b.classList.toggle('worn', b.dataset.i === worn.id); } };
  mark(); const cur = box.querySelector<HTMLElement>('.on'); if (cur && cur.offsetTop + cur.offsetHeight > box.clientHeight) box.scrollTop = cur.offsetTop - box.clientHeight / 2 + cur.offsetHeight / 2;
  box.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-i]'); if (!b) return; s.tap(); on = b.dataset.i!; if (tab === 'wear' && owns(on as LookId)) s.wear(on as LookId); mark(); side.innerHTML = about(); side.scrollTop = 0; });
  side.addEventListener('click', (e) => { const go = (e.target as HTMLElement).closest<HTMLElement>('[data-try]'); if (go) { s.tap(); return s.test(go.dataset.try as PowerId); } const b = (e.target as HTMLElement).closest<HTMLElement>('[data-go]'); if (!b) return; s.tap(); const [t, i] = b.dataset.go!.split(':') as [Tab, string]; locker(s, t, i); });
}
