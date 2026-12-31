// The people in the house: how they're feeling and why, who they're close to, what they've told you, what goes wrong between them, and saying goodbye. No screen in here.
import { asleep, day, days, dark, demand, fade, home, hour, hurt, living, lose, member, note, out, pick, R, sentence, spend } from './sim.js';
import { outside, stir } from './dead.js';
import { all, doing } from './hold.js';
import { stranger } from './people.js';
import { comes, stories } from './drama.js';
import { NODS, SITS, TALES } from './tales.js';

const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), H = 60, DAY = 1440, two = (a, b) => `${Math.min(a.id, b.id)}-${Math.max(a.id, b.id)}`, S = (g, a) => pick(g, a), small = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], count = n => small[n] || String(n), Big = t => t[0].toUpperCase() + t.slice(1), an = j => `${/^[AEIOU]/.test(j) ? 'an' : 'a'} ${/^[A-Z]{2}/.test(j) ? j : j.toLowerCase()}`;

/* Who they are to each other. 0 is not speaking, 100 is inseparable. Everybody starts off polite */
export const tie = (g, a, b) => g.ties?.[two(a, b)] ?? 20;
export function bond(g, a, b, n) { if (a && b && a !== b) (g.ties ||= {})[two(a, b)] = Math.round(clamp(tie(g, a, b) + n) * 10) / 10; }
export const closest = (g, p, among = living(g)) => among.filter(q => q.id !== p.id).sort((a, b) => tie(g, p, b) - tie(g, p, a))[0], friend = (g, p, among) => { const q = closest(g, p, among); return q && tie(g, p, q) >= 40 ? q : null; };
export const between = v => v >= 75 ? 'Inseparable' : v >= 40 ? 'Close' : v < 8 ? 'Not speaking' : '';
const pairs = w => w.flatMap((a, i) => w.slice(i + 1).map(b => [a, b]));
// People look out for a friend, and don't for somebody they can't stand
export const together = (g, w) => { const p = pairs(w).map(([a, b]) => tie(g, a, b)); return !p.length ? 1 : Math.max(...p) >= 40 ? .9 : Math.min(...p) < 8 ? 1.12 : 1; };
export const zeal = p => p.mood === undefined ? 1 : .82 + .0032 * p.mood;           // how much gets done

/* Anybody who hasn't got a life yet gets one: new people, and games begun before there were any */
export function ready(g) {
  g.ties ||= {}; g.left ||= []; alone(g); for (const p of g.people) if (p.mood === undefined) { p.mood = p.from ? 46 : 60; p.heard = 0; p.did = { runs: 0, got: 0, nights: 0 }; p.keeps = []; const used = new Set([...g.people, ...g.left].map(q => q.tale)), free = TALES.map((_, i) => i).filter(i => !used.has(i)); if (!p.dead && free.length) p.tale = pick(g, free); }
}
const away_ = g => (g.missing || []).map(m => m.p);
export const freshId = g => g.ids = Math.max(g.ids || 0, ...g.people.map(p => p.id), ...(g.left || []).map(p => p.id), ...away_(g).map(p => p.id), g.errand?.person?.id || 0) + 1;
// Nobody shares a number. Some older games have two people who do, and whatever happened to one of them happened to the other
export function alone(g) {
  const seen = new Set(), twins = []; for (const p of g.people) { if (!seen.has(p.id)) { seen.add(p.id); continue; } const was = p.id; p.id = freshId(g); seen.add(p.id); twins.push(p);
    for (const r of g.runs) { const i = r.who.lastIndexOf(was); if (r.who.indexOf(was) !== i || r.new === was) { r.who[i] = p.id; if (r.new === was) r.new = p.id; } }
    }
  return twins;
}
export const heard = p => p.tale === undefined ? [] : TALES[p.tale].tell.slice(0, p.heard), carries = p => p.tale === undefined ? '' : TALES[p.tale].keep;

/* How many can live here without being on top of each other */
export const beds = g => Math.min(40, all(g).reduce((s, b, i) => s + clamp(Math.round(b.area * b.floors / (i ? 45 : 32)) * (b.job === 'beds' ? 1.5 : 1), i ? 1 : 6, i ? 10 : 16), 0) | 0);

/* How they feel, and the reasons for it, biggest first */
export function feeling(g, p) {
  const w = [], add = (n, t) => { if (n) w.push([Math.round(n), t]); }, L = living(g), f = friend(g, p), d = Math.min(days(g, 'food'), days(g, 'water')), over = L.length - beds(g), foe = L.find(q => q !== p && tie(g, p, q) < 8);
  if (p.grief) add(-26, `Misses ${p.grief.name}`); if (p.dry > .3) add(-22, 'Thirsty'); if (p.hungry > .3) add(-20, 'Hungry'); if (p.bite?.known) add(-20, 'Bitten'); if (p.wound) add(-10, 'Bleeding'); else if (p.hp < 45) add(-8, 'Hurting'); if (p.sick) add(-12, 'Ill'); if (p.tired > 78) add(-8, 'Worn out'); if (p.shut) add(-10, 'Shut away');
  if (over > 0) add(-Math.min(18, 4 * over), 'No room to think'); if (L.length === 1) add(-16, 'Nobody to talk to'); if (foe) add(-6, `Not speaking to ${foe.name}`); if (f) add(8, `Has ${f.name}`); if (g.zone) add(9, 'Safer behind the barricades'); else if (g.boards >= 10) add(4, 'A door that shuts'); if (d >= 3 && !(p.hungry > .3 || p.dry > .3)) add(6, 'Enough to go round'); if (doing(g, 'kitchen')) add(4, 'Proper meals'); if (doing(g, 'beds')) add(4, 'A proper bed'); if (g.kit.dog) add(4, 'The dog');
  return w.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
}
export const spirits = p => p.mood >= 70 ? 'In good spirits' : p.mood >= 45 ? 'Bearing up' : p.mood >= 25 ? 'Low' : 'Very low', low = p => p.mood !== undefined && p.mood < 25;
const cheer = (w, n) => { for (const p of w) p.mood = clamp((p.mood ?? 50) + n); };

/* Losing somebody. Called the moment they die */
export function mourn(g, p) {
  ready(g); const r = g.runs.find(r => r.who.includes(p.id)); p.dead.with = r ? r.who.filter(id => id !== p.id) : []; p.dead.out = !!r; delete p.bite; delete p.sick; delete p.shut; delete p.grief;
  for (const q of living(g)) { const t = tie(g, p, q); q.mood = clamp(q.mood - 6 - t * .2); if (t >= 40 || q === closest(g, p)) q.grief = { id: p.id, name: p.name, until: g.t + DAY * (t >= 40 ? 4 : 2) }; } (g.wakes ||= []).push(p.id);
}
export const stayed = (g, p, t = g.t) => Math.max(1, day(t) - day(p.from || 0) + 1);
// What makes it sting: the bit you never got to hear
export function parting(g, p) { const T = TALES[p.tale]; return !T ? '' : !p.heard ? `Nobody had got round to asking ${p.name} about themselves. There was going to be time.` : p.heard < T.tell.length ? `${p.name} never got to the end of the one about ${T.of}.` : `Everybody knew the one about ${T.of}.`; }
export function eulogy(g, p) {
  const T = TALES[p.tale], n = stayed(g, p, p.dead.t), d = p.did || {}, did = [d.runs > 0 && `went out ${d.runs === 1 ? 'once' : d.runs === 2 ? 'twice' : `${count(d.runs)} times`}`, d.got >= 4 && `carried home ${Math.round(d.got)} things we needed`, d.nights > 0 && `sat up ${d.nights === 1 ? 'a night' : `${count(d.nights)} nights`} so the rest of us could sleep`].filter(Boolean);
  return { days: `${n === 1 ? 'One day' : `${Big(count(n))} days`} with us${p.from ? '' : ', from the first morning'}.`, did: did.length ? `${p.name} ${sentence(did)}.` : '', keep: T?.keep, line: !T ? '' : p.heard === 3 ? T.after.replaceAll('{n}', p.name) : p.heard ? `In the coat there was ${T.keep}. We’d only had ${p.heard === 1 ? 'the start' : 'half'} of that one.` : `In the coat there was ${T.keep}. Nobody knows what it was for.` };
}
export function farewell(g, id, how) {                               // who gets what they carried
  const p = member(g, id), w = home(g), T = TALES[p.tale], to = how === 'give' && closest(g, p, w); p.dead.waked = true; if (to && T) { (to.keeps ||= []).push({ of: p.name, what: T.keep }); to.mood = clamp(to.mood + 10); if (to.grief) to.grief.until -= DAY; } else { (g.shelf ||= []).push(id); cheer(w, 5); }
  const a = friend(g, p, w.filter(q => !p.dead.with?.includes(q.id))), b = (p.dead.with || []).map(i => member(g, i)).find(q => q && !q.dead); if (a && b && a !== b) g.blame = { a: a.id, b: b.id, name: p.name, t: g.t };
  return to ? `${to.name} hasn’t put it down since.` : 'It’s on the shelf in the hall, where everybody goes past it.';
}

/* Sitting down with somebody. Once a day, and it's the only way to hear the rest of it */
const awake = g => home(g).filter(p => !asleep(g, p) && p.hp > 20 && !p.shut);
export const free = (g, p) => g.talked !== day(g.t) && !p.dead && awake(g).includes(p) && awake(g).length > 1;
export function sit(g, p, by) {
  const w = awake(g).filter(q => q !== p), q = by || friend(g, p, w) || S(g, w); if (!q || !w.includes(q)) return null; g.talked = day(g.t); const was = tie(g, p, q); bond(g, p, q, 12); const now = between(tie(g, p, q)); p.mood = clamp(p.mood + 10); q.mood = clamp(q.mood + 4); const more = p.tale !== undefined && p.heard < 3; if (more) p.heard++;
  const fill = t => t.replaceAll('{q}', q.name).replaceAll('{p}', p.name), e = { kind: 'talk', id: p.id, to: q.id, ...(now && now !== between(was) && { now }), ...(more && { beat: p.heard }), text: more ? TALES[p.tale].tell[p.heard - 1] : '', nod: fill(more ? (l => l[(p.id * 3 + p.heard + q.id) % l.length])(NODS.filter(t => dark(g.t) || !/candle/.test(t))) : S(g, SITS)) }; note(g, more ? `${p.name} told ${q.name} ${p.heard === 1 ? 'about' : p.heard === 2 ? 'more about' : 'the rest of the one about'} ${TALES[p.tale].of.replace(/^the /, 'the ')}.` : `${q.name} sat up with ${p.name}.`); return e;
}
export const post = (g, e) => { (g.post ||= []).push(e); };

/* Bites. Some of them say so, and some of them don't */
export function bitten(g, p) { p.bite = { t: g.t, takes: R(g) < .75, due: Math.round(g.t + H * (18 + R(g) * 20)), known: R(g) < .6 }; p.wound = true; return p.bite.known; }
export const teeth = how => !/fall|gunfight|car$|blocked|stranger|breaking in|climbing in|dark$|long way|shooting|rest$/.test(how);
const apart = (g, p, why, until) => { p.shut = { why, until }; p.task = 'apart'; }, letOut = p => { delete p.shut; if (p.task === 'apart') p.task = 'rest'; };
export const release = p => letOut(p), shutAway = (g, p) => apart(g, p, p.bite?.known ? 'bite' : p.sick ? 'sick' : 'you', p.sick || undefined);
export function leave(g, p, why) { letOut(p); p.left = { t: Math.floor(g.t), why }; g.people = g.people.filter(q => q !== p); (g.left ||= []).push(p); for (const q of living(g)) if (tie(g, p, q) >= 40) q.mood = clamp(q.mood - 14); }

/* Every ten minutes: things that won't wait for a good time */
export function soon(g) {
  if (g.ask || g.event || g.deed) return; const at = home(g);
  for (const p of at) if (p.bite) {
    if (g.t >= p.bite.due) { if (!p.bite.takes) { const known = p.bite.known; delete p.bite; letOut(p); if (known) { p.mood = clamp(p.mood + 25); cheer(at, 6); post(g, { kind: 'news', title: `${p.name}’s fever broke`, text: `${p.name} sat up and asked if there was any toast. There isn’t any toast. There isn’t any bread. Everybody went to look anyway.`, art: 'atbeds', who: [p.id], sound: 'good' }); note(g, `${p.name} got over a bite. It happens.`); } else note(g, `${p.name} had a bad night, and won’t say why.`); return; } return start(g, p.bite.known ? 'turning' : p.shut && locked(g, p).length ? 'boxroom' : 'turned', { id: p.id }); }
    if (p.bite.known && !p.bite.asked && !asleep(g, p)) return start(g, 'bitten', { id: p.id });
  }
  for (const p of living(g)) if (p.bite && g.t >= p.bite.due && out(g, p)) { if (!p.bite.takes) { delete p.bite; continue; } fade(g, p, 999, 'a bite'); return; }
  if (quiet(g) && !g.post?.length && at.length) comes(g, hour(g.t));
}
const start = (g, kind, c) => demand(g, kind, null, c), locked = (g, p) => home(g).filter(q => q !== p && q.shut);      // whoever else is behind that door
const quiet = g => !g.ask && !g.deed && !g.event && !outside(g).length && !(g.dead || []).some(q => q.mode === 'hunt');

/* Every hour */
export function live(g, h) {
  ready(g); const at = home(g), L = living(g), up = awake(g);
  for (const p of L) { const want = clamp(54 + feeling(g, p).reduce((s, [n]) => s + n, 0), 3); p.mood = Math.round(clamp(p.mood + clamp((want - p.mood) * .05, -2.5, 2.5)) * 10) / 10; if (p.grief && g.t > p.grief.until) delete p.grief; if (p.shut?.until && g.t >= p.shut.until && !p.bite?.known && !p.sick) { letOut(p); if (p.from && g.t - p.from < 3 * DAY) note(g, `${p.name} was let out, and had a cup of tea with everybody else.`); } }
  if (h === 3) { for (const p of at) if (p.task === 'watch') p.did.nights++; for (const [a, b] of pairs(at)) if (tie(g, a, b) < 34) bond(g, a, b, .6); }
  illness(g, h, at);
  if (g.light && dark(g.t) && at.length && R(g) < .05) stir(g, g.base.x, g.base.y, .1);
  if (!quiet(g) || !up.length) return;
  if (h >= 19 && h <= 21 && g.wakes?.length) { const id = g.wakes.shift(), p = member(g, id); if (p) post(g, { kind: 'wake', id, to: closest(g, p, up).id }); return; }
  if (h >= 20 && h <= 21 && up.length > 1 && g.talked !== day(g.t) && !L.some(p => p.dead) && R(g) < .4) { const p = [...up].sort((a, b) => a.heard - b.heard || b.did.runs - a.did.runs)[0], e = sit(g, p); if (e) post(g, e); return; }
  stirring(g, h, at, up);
}
function illness(g, h, at) {
  for (const p of living(g)) if (p.sick) { if (g.t >= p.sick) { delete p.sick; if (p.shut?.why === 'sick') letOut(p); note(g, `${p.name} is up and about again.`); } else { p.tired = clamp(p.tired + 2); fade(g, p, .3, 'a fever'); } }
  const ill = at.filter(p => p.sick && !p.dead), loose = ill.filter(p => !p.shut).length; for (const p of at) if (!p.sick && !p.shut && !p.dead && R(g) < .0025 * loose) { fall(g, p); note(g, `${p.name}’s caught it as well.`, 'hurt'); }
  if (h !== 6) return; for (const p of ill) if (g.stock.medicine >= 1) { spend(g, 'medicine', 1); p.sick = Math.min(p.sick, g.t + 9 * H); note(g, `Medicine for ${p.name}’s fever.`); }
  const over = Math.max(0, living(g).length - beds(g)); if (day(g.t) >= 4 && !ill.length && at.length > 1 && !g.ask && R(g) < .035 + (g.rain ? .02 : 0) + Math.min(.15, over * .03)) { const p = [...at].sort((a, b) => a.hp - b.hp)[0]; fall(g, p); start(g, 'sick', { id: p.id }); }
}
const fall = (g, p) => { p.sick = Math.round(g.t + H * (34 + R(g) * 34)); if (p.task !== 'apart') p.task = 'rest'; };

/* Once a day or so, something happens between people who can't get away from each other */
function stirring(g, h, at, up) {
  const d = day(g.t); if (g.owed?.some(o => g.t >= o.t) && h >= 7 && h < 12) { const o = g.owed.find(o => g.t >= o.t); g.owed = g.owed.filter(q => q !== o); const n = o.n > 1; g.stock.medicine += 2; g.stock.food += 5; note(g, `A bag on the step, from ${sentence(o.who)}: 5 food and 2 medicine.`, 'find'); return post(g, { kind: 'news', title: 'On the step', text: `A carrier bag, tied in a bow. Five tins and two packets of something with a pharmacy sticker on. There’s a note: “Told you we’d remember. ${sentence(o.who)}.”`, art: 'swap', who: [], sound: 'good', bag: { food: 5, medicine: 2 } }); }
  if (h < 8 || h > 20 || d < 2 || g.t < (g.calm || 0) || up.length < 1) return; const L = living(g), many = up.length, sore = pairs(up).filter(([a, b]) => tie(g, a, b) < 32).sort((x, y) => tie(g, ...x) - tie(g, ...y))[0], sad = up.filter(p => p.mood < 18 && L.length > 2)[0], pair = pairs(up).find(([a, b]) => tie(g, a, b) >= 80 && !a.pair && !b.pair), bl = g.blame && up.some(p => p.id === g.blame.a) && up.some(p => p.id === g.blame.b), room = beds(g) + 2 - L.length, once = (k, days_) => !(g.when?.[k] > g.t - days_ * DAY);
  const w = [
    ['blame', bl && g.t - g.blame.t > 6 * H ? 9 : 0], ['leaving', sad ? 5 : 0],
    ['knock', room > 0 && h < 19 && !dark(g.t) && once('knock', g.light ? 1 : 2.5) ? (g.light ? 6 : L.length < 4 ? 4 : 2) : 0],
    ['row', sore && many > 2 && once('row', 2) ? 2.2 : 0], ['thief', d >= 4 && many > 2 && g.stock.food >= 8 && once('thief', 9) ? 1.1 : 0],
    ['birthday', d >= 3 && many > 2 && g.stock.food >= 4 && once('birthday', 7) && up.some(p => !p.bday) ? .9 : 0], ['music', d >= 3 && many > 1 && h >= 16 && once('music', 9) ? 1.4 : 0], ['couple', pair ? 4 : 0], ...stories(g, h, up, once)
  ], sum = w.reduce((s, x) => s + x[1], 0); if (!sum || R(g) > .19) return; let n = R(g) * sum, i = 0; while ((n -= w[i][1]) > 0) i++; const kind = w[i][0];
  (g.when ||= {})[kind] = g.t; g.calm = g.t + H * (9 + Math.round(R(g) * 11));
  const own = w[i][2]; if (own) return start(g, kind, own()); const c = { blame: () => { const b = g.blame; g.blame = null; return b; }, leaving: () => ({ a: sad.id }), knock: () => callers(g, room), row: () => ({ a: sore[0].id, b: sore[1].id }), thief: () => { const p = [...up].sort((a, b) => a.mood - b.mood)[0]; return { a: p.id, b: closest(g, p, up).id }; }, birthday: () => ({ a: S(g, up.filter(p => !p.bday)).id }), music: () => ({ a: S(g, up).id }), couple: () => ({ a: pair[0].id, b: pair[1].id }) }[kind](); start(g, kind, c);
}
function callers(g, room) {
  const n = Math.min(room, R(g) < .58 ? 1 : R(g) < .7 ? 2 : 3), folk = []; for (let i = 0; i < n; i++) { const p = stranger(() => R(g), [...g.people, ...(g.left || []), ...away_(g), ...folk], freshId(g)); p.from = Math.floor(g.t); folk.push(p); } const b = R(g) < .16 && day(g.t) > 3 ? S(g, folk) : null; if (b) { b.bite = { t: g.t - 300, takes: R(g) < .8, due: Math.round(g.t + H * (6 + R(g) * 14)), known: false }; }
  return { folk, odd: b ? R(g) < .75 ? b.name : '' : R(g) < .12 ? S(g, folk).name : '' };
}
// Somebody got out of a building by people who happened to be passing
export function rescue(g, r) { if (living(g).length >= beds(g) + 2) return null; const p = stranger(() => R(g), [...g.people, ...(g.left || []), ...away_(g)], freshId(g)); p.from = Math.floor(g.t); p.hp = Math.max(40, p.hp); g.people.push(p); ready(g); r.who.push(p.id); r.new = p.id; for (const id of r.who) bond(g, p, member(g, id), 18); note(g, `${p.name} came along with them.`, 'joined'); return p; }
function join(g, folk, shut) { for (const p of folk) { g.people.push(p); ready(g); if (shut) apart(g, p, 'new', g.t + DAY); } for (const [a, b] of pairs(folk)) bond(g, a, b, 45); cheer(home(g).filter(p => !folk.includes(p)), 3); }

/* What's said, and what you can do. Same shape as trouble.js. `home` means it's told on a card of its own when it's over */
const who = (g, ...ids) => ids.map(id => member(g, id)).filter(Boolean), names = f => sentence(f.map(p => p.name));
export const BEGIN = {
  bitten(g, r, { id }) { const [p] = who(g, id); p.bite.asked = true; return { title: `${p.name}’s been bitten`, art: 'bitten', who: [id], text: home(g).length < 2 ? `${p.name} rolls the sleeve up. Both rows of teeth. There’s nobody in to show it to.` : p.bite.seen ? `${p.bite.seen} asked, and ${p.name} rolled the sleeve up. It’s a bite. It’s been a bite for a while.` : S(g, [`${p.name} puts it on the table for everyone to see. Forearm. Both rows of teeth. “Well,” says ${p.name}. “There it is.”`, `“It’s only small,” says ${p.name}, and it is. Nobody’s looking at anything else.`]) }; },
  turning(g, r, { id }) { const [p] = who(g, id); return { title: `It’s nearly time`, art: 'bedside', who: [id], text: home(g).length < 2 ? `${p.name}’s stopped shivering, which is the bad sign. There’s nobody else in. It’s very quiet.` : `${p.name}’s stopped shivering, which is the bad sign. ${p.shut ? 'Through the door, ' : ''}${p.name} asks what the weather’s doing${p.heard ? `, and whether anybody’s written down the one about ${TALES[p.tale].of}` : ''}.` }; },
  boxroom(g, r, { id }) { const [p] = who(g, id), qs = locked(g, p), q = closest(g, p, qs), more = qs.filter(x => x !== q); return { title: 'The box room', art: 'boxroom', who: [id, q.id], text: `${p.name} was bitten, and hadn’t told anyone. Something’s walking into the wall in there, over and over. Under that, very quietly, ${q.name}’s saying “${p.name}. ${p.name}. It’s only me.”${more.length ? ` ${names(more)} ${more.length > 1 ? 'are' : 'is'} in there too.` : ''}` }; },
  turned(g, r, { id }) { const [p] = who(g, id); return { title: 'Something’s wrong indoors', art: p.shut ? 'boxroom' : 'ajar', who: [id], text: `${p.name} was bitten, and hadn’t told anyone. ${p.shut ? `Something’s walking into the wall in the box room, over and over. It isn’t ${p.name} any more.` : `It’s standing in the hall in ${p.name}’s jumper, and it isn’t ${p.name} any more.`}` }; },
  sick(g, r, { id }) { const [p] = who(g, id); return { title: `${p.name}’s ill`, art: 'sick', who: [id], text: S(g, [`${p.name} is burning up, and says it’s just the blankets.`, `${p.name} has coughed all night. Everybody’s awake, and everybody’s being very nice about it.`]) }; },
  knock(g, r, { folk, odd }) { const [a, b] = folk, bag = S(g, ['a suitcase with no handle', 'one carrier bag', 'a cat box with no cat in it', 'somebody else’s coat']); return { title: 'A knock at the door', art: dark(g.t) ? 'knock' : 'knockday', who: [], bag, text: `${g.light ? 'They saw the light. ' : ''}${folk.length === 1 ? `One person, on their own, with ${bag}. “I’m ${a.name}. I’m ${an(a.job)}. I can hear you breathing.”` : folk.length === 2 ? `${a.name} and ${b.name}, holding hands so hard it looks painful. They’ve got ${bag} between them.` : `Three of them on the step, with ${bag}. ${a.name} does the talking. ${b.name} hasn’t looked up.`}${odd ? ` ${folk.length > 1 ? `${odd}’s` : 'They’re'} keeping one sleeve pulled down.` : ''}` }; },
  row(g, r, { a, b }) { const [p, q] = who(g, a, b); return { title: `${p.name} and ${q.name}`, art: 'row', who: [a, b], text: S(g, [`They’re not speaking. It’s about a tin of peaches. It isn’t really about the peaches.`, `Raised voices. ${p.name} says ${q.name} snores. ${q.name} says ${p.name} hums. Both of these things are true.`, `${q.name} used ${p.name}’s towel. It’s been going on for an hour.`, `It started with who left the lid off the water. It’s got as far as who anybody thinks they are.`]) }; },
  thief(g, r, { a, b }) { const [p, q] = who(g, a, b); spend(g, 'food', 3); return { title: 'Three tins short', art: 'pantry', who: [b, a], text: S(g, [`${q.name} has counted the cupboard twice. There’s a spoon under ${p.name}’s pillow.`, `Three tins of rice pudding, gone in the night. ${q.name} found the lids. They were in ${p.name}’s boot.`]) }; },
  leaving(g, r, { a }) { const [p] = who(g, a); return { title: `${p.name}’s packed a bag`, art: 'leaving', who: [a], text: `It isn’t much of a bag. “It’s not you,” says ${p.name}. “${p.grief ? `I keep laying a place for ${p.grief.name}` : 'It’s the walls. It’s all of it'}. I can’t do another night here.”` }; },
  birthday(g, r, { a }) { const [p] = who(g, a), q = closest(g, p, awake(g)); p.bday = true; return { title: `${p.name}’s birthday`, art: 'party', who: [a], text: `${p.name} hasn’t said anything. ${q?.name || 'Somebody'} worked it out from an old library card.` }; },
  music(g, r, { a }) { const [p] = who(g, a), t = S(g, ['a guitar, with four strings on it', 'an accordion, of all things', 'a recorder. Everybody can play one tune on the recorder']); return { title: 'In the loft', art: 'music', who: [a], text: `${p.name} has found ${t}.` }; },
  couple(g, r, { a, b }) { const [p, q] = who(g, a, b); p.pair = q.id; q.pair = p.id; return { title: `${p.name} and ${q.name}`, art: 'talk', who: [a, b], text: `${p.name} and ${q.name} have pushed their beds together. They think nobody’s noticed.` }; },
  blame(g, r, { a, b, name }) { const [p, q] = who(g, a, b); return { title: `${p.name} and ${q.name}`, art: 'row', who: [a, b], text: `${p.name} won’t sit in the same room as ${q.name}. “You came back,” says ${p.name}. “${name} didn’t.”` }; },
  dose(g, r, { ids }) { return { title: 'There’s only the one', art: 'sickbay', who: ids, text: `One packet left, and ${names(who(g, ...ids))} both bleeding. They’ve each said the other one should have it.` }; }
};
const over_ = (p, text) => ({ title: `${p.name} died`, art: 'lost', text }), gone = (g, p) => lose(g, p.id, 999, 'a bite'), medic = (g, p) => awake(g).find(q => q.skill === 'heal' && q !== p);
export const CHOICE = {
  bitten(g, r, { id }) {
    const [p] = who(g, id); if (!p) return [{ label: 'Carry on', act: () => '' }]; const m = medic(g, p), q = friend(g, p, awake(g)) || closest(g, p, awake(g)), early = g.t - p.bite.t < 7 * H, sole = home(g).length < 2;
    return [
      { label: 'Shut the door, and wait', cost: 'One in four get over it', act: () => { apart(g, p, 'bite', p.bite.due + 1); return sole ? `${p.name} went into the box room and sat down with a book. It’s a good book. It’s a shame about the timing.` : `${p.name} went into the box room without being asked, and locked it from the inside, and pushed the key out under the door.`; } },
      { label: 'Cut it out', cost: `1 medicine. ${sole ? 'One-handed' : `${m ? m.name : 'Nobody here'}’s ${m ? 'done worse' : 'ever done it'}`}. ${early ? 'It might be early enough' : 'It might be too late'}`, off: g.stock.medicine < 1 || p.hp < 28, slow: true, beats: ['The kitchen table. The good knife. The big saucepan, boiling.', `Somebody gives ${p.name} a wooden spoon to bite on.`, `“Talk to me,” says ${p.name}, round the spoon. “Somebody talk to me about something.”`], act: () => { spend(g, 'medicine', 1); lose(g, id, 16, 'a wound that wouldn’t close'); if (R(g) < (m ? .75 : .5) * (early ? 1 : .5)) { delete p.bite; p.wound = false; cheer(home(g), 5); return { title: 'It’s out', text: `On the kitchen table, with a wooden spoon to bite on. It’s out. All of it. ${p.name} wants to keep the spoon.` }; } apart(g, p, 'bite', p.bite.due + 1); return `It’s gone up the arm already. There’s nothing left to cut. ${sole ? `${p.name} went and sat in the box room.` : `${p.name} said thank you, and asked to be shut in the box room.`}`; } },
      ...(sole ? [] : [{ label: `Keep ${p.name} with everyone`, cost: 'If it goes badly, it’ll go badly in here', act: () => { p.mood = clamp(p.mood + 12); cheer(home(g), 3); return `Nobody’s locking anybody in anything. ${q ? `${q.name}’s sitting up with ${p.name}, by the door, just in case.` : ''}`; } }, { label: `Ask ${p.name} to go`, cost: 'Safest', act: () => { cheer(home(g), -10); leave(g, p, 'bitten'); return { title: `${p.name}’s gone`, art: 'leaving', text: `${p.name} nodded for quite a long time. Then took a coat, and left the good torch.` }; } }])
    ];
  },
  turning(g, r, { id }) {
    const [p] = who(g, id); if (!p) return [{ label: 'Carry on', act: () => '' }]; const q = friend(g, p, awake(g)) || closest(g, p, awake(g)); if (home(g).length < 2) return [{ label: 'Leave a note for the others', act: () => { gone(g, p); return over_(p, `It says where the good tins are. It says sorry about the mug.`); } }, { label: 'Go out by the back', act: () => { gone(g, p); return over_(p, `${p.name} locked the door behind them, and posted the key back through it.`); } }];
    return [
      { label: q ? `${q.name} sits with ${p.name}` : `Somebody sits with ${p.name}`, cost: 'Till it’s over', off: !q, by: q && [q.id], ...(!p.shut ? { risk: .22 } : { slow: true }), act: hit => { gone(g, p); q.mood = clamp(q.mood - 4); const t = `${q.name} read out loud, from whatever was on the shelf. It was the instructions for a boiler. ${p.name} said it was good, and to keep going.`; return over_(p, hit ? `${t} It was quicker than anybody thought. ${hurt(g, null, 'sitting with a friend', [q])}` : t); } },
      { label: `Let ${p.name} walk`, cost: 'While they still can', act: () => { gone(g, p); return over_(p, `${p.name} shook everybody’s hand, which was awful, and went out by the back. Nobody watched. Everybody listened.`); } },
      { label: 'Make it quick', act: () => { cheer(home(g), -6); gone(g, p); return over_(p, `It was quick. Nobody’s saying whose job it was, and nobody’s asking.`); } }
    ];
  },
  // Two people went into that room, and one of them's turned
  boxroom(g, r, { id }) {
    const [p] = who(g, id); if (!p) return [{ label: 'Carry on', act: () => '' }]; const qs = locked(g, p), q = closest(g, p, qs), s = home(g).filter(x => x !== p && !x.shut && x.hp >= 30).sort((a, b) => (b.skill === 'fight') * 40 + b.hp - (a.skill === 'fight') * 40 - a.hp)[0], how = 'getting somebody out of the box room', free = () => qs.forEach(letOut), lost_ = () => { for (const x of qs) lose(g, x.id, 999, 'shut in with it'); gone(g, p); };
    if (!q) return [{ label: 'Go on', act: () => { gone(g, p); return over_(p, 'It took a minute. Nobody says anything about it.'); } }]; if (!s) return [{ label: 'Go on', act: () => { lost_(); return { title: 'The box room', art: 'lost', text: 'There was nobody in to open the door.' }; } }];
    return [
      { label: `${s.name} goes in for ${q.name}`, by: [s.id, q.id], risk: .3, beats: ['The bolt goes back. It’s never been that loud.', 'It’s black in there. Somebody’s breathing.', `“${q.name}?” says ${s.name}. “Come towards my voice.”`], act: hit => {
        free(); gone(g, p); bond(g, s, q, 26); if (!hit) return { title: `${q.name}’s out`, art: 'ajar', text: `${s.name} came out backwards, pulling ${q.name} by both wrists. ${q.name} was still talking to it. Then somebody went in with the shovel, and shut the door behind them.` };
        const x = R(g) < .55 ? s : q, t = hurt(g, null, how, [x]); return { title: x.dead ? `${x.name} died` : 'The box room', art: x.dead ? 'lost' : 'hurt', text: `${x === s ? `It had hold of ${q.name}. ${s.name} got it off, and it took hold of ${s.name} instead.` : `It got to ${q.name} first, by about a second.`} ${t}${x.dead ? '' : ' They’re both out. It isn’t.'}` };
      } },
      { label: 'Slide a knife under the door', cost: `${q.name}’d have to do it`, by: [q.id, s.id], risk: .36, beats: ['There’s a gap. It’s just about wide enough.', `You can hear ${q.name} find it.`, 'Nobody says what it’s for.'], act: hit => {
        q.mood = clamp(q.mood - 20); if (!hit) { free(); gone(g, p); return { title: `${q.name}’s out`, art: 'ajar', text: `${q.name} knocked on the inside of the door, twice, to be let out. There isn’t a mark on ${q.name}. ${q.name} won’t put the knife down.` }; }
        if (R(g) < .5) { for (const x of qs) x === q || letOut(x); lose(g, q.id, 999, 'shut in with it'); gone(g, p); return { title: `${q.name} died`, art: 'lost', text: `${q.name} couldn’t do it. They listened to ${q.name} not being able to do it. Then they went in, too late, with everything they had.` }; }
        free(); gone(g, p); const t = hurt(g, null, how, [q]); return { title: q.dead ? `${q.name} died` : 'The box room', art: q.dead ? 'lost' : 'hurt', text: `${q.name} did it, and not soon enough. ${t}` };
      } },
      { label: 'Nobody opens it', cost: `${q.name}’s in there with it`, by: [s.id], slow: true, beats: ['Nobody says it. Everybody’s looking at the bolt.', `“Is somebody there?” says ${q.name}. “I can hear you out there.”`, 'Somebody turns the tap on, so there’s a noise.'], act: () => {
        lost_(); cheer(home(g), -14); for (const [a, b] of pairs(home(g))) bond(g, a, b, -5); return { title: 'The box room', art: 'lost', text: `It went quiet in the end. They waited ${dark(g.t) ? 'till it got light' : 'an hour'}, and went in with the shovel, for ${qs.length > 1 ? 'all' : 'both'} of them. Nobody’s going to use that room.` };
      } }
    ];
  },
  turned(g, r, { id }) {
    const [p] = who(g, id); if (!p) return [{ label: 'Carry on', act: () => '' }]; const w = home(g).filter(q => q !== p), safe = !!p.shut; if (!w.length) return [{ label: 'Go on', act: () => { gone(g, p); return `There was nobody else in.`; } }];
    return [
      { label: 'Finish it', risk: safe ? .06 : .3, act: hit => { gone(g, p); cheer(home(g), -5); const t = hit ? `${hurt(g, null, 'when somebody turned', w)} ` : ''; return over_(p, `${t}It’s done. Somebody’s put ${p.name}’s jumper on a chair, and folded it.`); } },
      { label: dark(g.t) ? 'Get out, and lock it in till daylight' : 'Shut it in, and wait till everybody’s ready', cost: dark(g.t) ? 'Nobody sleeps' : 'It’ll take it out of them', act: () => { gone(g, p); for (const q of home(g)) q.tired = clamp(q.tired + 26); return over_(p, `They sat on the stairs ${dark(g.t) ? 'till it got light' : 'for most of an hour'}, and then they went and did it. It took a minute. The sitting was worse.`); } }
    ];
  },
  sick(g, r, { id }) {
    const [p] = who(g, id); if (!p?.sick) return [{ label: 'Carry on', act: () => '' }];
    return [
      { label: `Give ${p.name} the medicine`, cost: '1 medicine', off: g.stock.medicine < 1, act: () => { spend(g, 'medicine', 1); p.sick = Math.min(p.sick, g.t + 9 * H); return `${p.name} pulled a face, took it, and went back to sleep. It should be gone by tonight.`; } },
      { label: 'Put them in the box room', cost: 'Nobody else gets it', act: () => { apart(g, p, 'sick', p.sick); return `A bucket, a blanket and a bell. ${p.name} is already overdoing the bell.`; } },
      { label: 'Let them sleep it off', cost: 'It might go round', act: () => `${p.name}’s in the corner bed, with a hot water bottle and no sympathy.` }
    ];
  },
  knock(g, r, { folk, bag }) {
    const n = folk.length, t = names(folk), are = n > 1 ? 'are' : 'is', need = n * 2;
    return [
      { label: n > 1 ? 'Let them in' : `Let ${folk[0].name} in`, cost: `${Big(count(n))} more to feed`, act: () => { join(g, folk); return { title: `That makes ${count(living(g).length)}`, text: `${t} ${are} in the hall, not touching anything. ${S(g, ['Somebody’s found another cup.', 'Everybody’s talking at once.', 'It’s warmer already.'])}` }; } },
      { label: 'Let them in, but shut them away till tomorrow', cost: 'If there’s a bite, it’ll show', act: () => { join(g, folk, true); return { title: `That makes ${count(living(g).length)}`, text: `${t} ${are} in the box room, with a jug of water and the door shut. ${n > 1 ? 'They' : folk[0].name} said ${n > 1 ? 'they’d' : 'it’s what anybody would'} have done${n > 1 ? ' the same' : ''}.` }; } },
      { label: 'Give them something, and send them on', cost: `${need} food`, off: g.stock.food < need, act: () => { spend(g, 'food', need); cheer(home(g), 3); if (!folk.some(p => p.bite)) (g.owed ||= []).push({ t: g.t + DAY * (2 + R(g) * 4), n, who: folk.map(p => p.name) }); return `“We’ll remember this,” says ${folk[0].name}. People do say that.`; } },
      { label: 'Nobody’s home', act: () => { cheer(home(g), -4); g.refused = { name: folk[0].name, bag: bag || 'one carrier bag', t: Math.round(g.t + DAY * (1 + R(g) * 2.5)) }; return `${home(g).length < 2 ? home(g)[0].name : 'Everyone'} stood very still. They knocked twice more, not very hard, and then they stopped.`; } }
    ];
  },
  row(g, r, { a, b }) {
    const [p, q] = who(g, a, b); if (!p || !q) return [{ label: 'Carry on', act: () => '' }]; const side = (x, y) => ({ label: `Side with ${x.name}`, act: () => { x.mood = clamp(x.mood + 6); y.mood = clamp(y.mood - 9); bond(g, x, y, -9); return `${x.name}’s insufferable about it. ${y.name}’s gone to stand in the yard.`; } });
    return [{ label: 'Give them both the washing up', cost: 'It’ll fix it, or it won’t', slow: true, beats: ['The kitchen door’s shut.', 'Running water. Nobody’s talking.', 'Something breaks.'], act: () => { if (R(g) < .62) { bond(g, p, q, 22); cheer([p, q], 6); return `It was quiet for ten minutes. Then somebody laughed. They’ve come out wet to the elbows, and they’re telling everyone it was the other one’s fault.`; } bond(g, p, q, -6); return `That’s two plates broken, and nobody’s saying who.`; } }, side(p, q), side(q, p)];
  },
  thief(g, r, { a, b }) {
    const [p, q] = who(g, a, b); if (!p || !q) return [{ label: 'Carry on', act: () => '' }];
    return [
      { label: 'Have a quiet word', act: () => { p.mood = clamp(p.mood - 3); bond(g, p, q, 8); return `${p.name} didn’t deny it. ${p.name} did everybody’s washing, and nobody’s mentioned why.`; } },
      { label: 'Say it in front of everyone', act: () => { p.mood = clamp(p.mood - 18); for (const o of home(g)) if (o !== p) { bond(g, p, o, -7); o.mood = clamp(o.mood + 3); } return `It got said. ${p.name} looked at the floor. It won’t happen again, and neither will some other things.`; } },
      { label: 'Say nothing', act: () => { spend(g, 'food', 3); cheer(home(g).filter(o => o !== p), -4); return `Nobody said a word. Another three went while nobody was saying it.`; } }
    ];
  },
  leaving(g, r, { a }) {
    const [p] = who(g, a); if (!p) return [{ label: 'Carry on', act: () => '' }]; const q = friend(g, p, awake(g)), stay = by => { p.mood = Math.max(p.mood, 42); p.grief && (p.grief.until = Math.min(p.grief.until, g.t + DAY)); if (by) bond(g, p, by, 10); const said = `${by ? `${by.name} didn’t say anything clever. ${by.name} just took the bag, and put the kettle on.` : `It took most of an hour.`} ${p.name}’s staying.`; return { title: `${p.name}’s staying`, art: 'talk', text: said }; }, go = t => { leave(g, p, 'gone'); return { title: `${p.name}’s gone`, text: `${t} ${p.name} left the key on the table, with a note under it that says sorry.` }; };
    return [
      ...(q ? [{ label: `${q.name} talks to ${p.name}`, cost: 'They’re close', slow: true, beats: [`${q.name} sits down on the bag, so it can’t be picked up.`, 'It goes on for a long time. You can hear the voices, but not the words.'], act: () => R(g) < .88 ? stay(q) : go(`${q.name} tried.`) }] : [{ label: `Ask ${p.name} to stay`, cost: 'It might be enough', slow: true, beats: ['It’s hard to know where to start.', `${p.name} listens, and looks at the door.`], act: () => R(g) < .5 ? stay() : go('It wasn’t enough.') }]),
      { label: 'Pack them some food', cost: '4 food', off: g.stock.food < 4, act: () => { spend(g, 'food', 4); (g.owed ||= []).push({ t: g.t + DAY * (3 + R(g) * 4), n: 1, who: [p.name] }); return go('Four tins, and the decent opener.'); } },
      { label: 'Let them go', act: () => { cheer(home(g), -5); return go('Nobody knew what to say, so nobody said it.'); } }
    ];
  },
  birthday(g, r, { a }) {
    const [p] = who(g, a); if (!p) return [{ label: 'Carry on', act: () => '' }];
    return [{ label: 'Make a fuss', cost: '2 food', off: g.stock.food < 2, act: () => { spend(g, 'food', 2); cheer(home(g), 9); p.mood = clamp(p.mood + 10); for (const q of home(g)) bond(g, p, q, 5); return `A candle in a tin of sponge pudding. ${p.name} made a wish, and wouldn’t say what. Everybody knows what.`; } }, { label: 'Just say it', act: () => { p.mood = clamp(p.mood + 7); return `Everybody said it, one at a time, as they went past. ${p.name}’s pretending to have something in one eye.`; } }];
  },
  music(g, r, { a }) {
    const [p] = who(g, a); if (!p) return [{ label: 'Carry on', act: () => '' }];
    return [{ label: 'Go on, then', cost: 'It’ll carry', act: () => { cheer(home(g), 9); for (const q of home(g)) bond(g, p, q, 4); stir(g, g.base.x, g.base.y, .14); return `${p.name} only knows two songs. By the end everybody knew two songs. It was very loud, and nobody minded till afterwards.`; } }, { label: 'Quietly', act: () => { cheer(home(g), 4); return `One song, under a blanket. You could hardly hear it. You could, though.`; } }, { label: 'Not worth it', act: () => { cheer(home(g), -2); return `It’s gone back in the loft.`; } }];
  },
  couple(g, r, { a, b }) {
    const [p, q] = who(g, a, b); if (!p || !q) return [{ label: 'Carry on', act: () => '' }];
    return [{ label: 'Nobody’s noticed', act: () => { cheer([p, q], 12); return 'Nobody’s said a word. Somebody’s moved the squeaky bed to the other room, that’s all.'; } }, { label: 'Give them a cheer', act: () => { cheer([p, q], 7); cheer(home(g), 5); return `${p.name} went bright red. ${q.name} took a bow.`; } }];
  },
  blame(g, r, { a, b, name }) {
    const [p, q] = who(g, a, b); if (!p || !q) return [{ label: 'Carry on', act: () => '' }];
    return [{ label: `Let ${p.name} say it`, act: () => { p.mood = clamp(p.mood + 9); q.mood = clamp(q.mood - 8); bond(g, p, q, 10); return `${p.name} said all of it. ${q.name} let it happen. Afterwards they sat on the stairs, and talked about ${name}.`; } }, { label: `It wasn’t ${q.name}’s fault`, act: () => { q.mood = clamp(q.mood + 10); p.mood = clamp(p.mood - 7); return `${p.name} knows that. That’s what makes it worse.`; } }, { label: 'Keep them apart', act: () => { bond(g, p, q, -14); return `One at one end, one at the other. They both always know where the other one is.`; } }];
  },
  dose(g, r, { ids }) {
    const w = who(g, ...ids).filter(p => p.wound); if (!w.length || g.stock.medicine < 1) return [{ label: 'Carry on', act: () => '' }];
    return [...w.slice(0, 3).map(p => ({ label: `Give it to ${p.name}`, cost: p.hp < 25 ? 'Won’t last without it' : p.hp < 45 ? 'In a bad way' : 'Bleeding, but talking', act: () => { spend(g, 'medicine', 1); p.wound = false; p.hp = Math.min(100, p.hp + 8); const o = w.filter(q => q !== p); for (const q of o) { q.mood = clamp(q.mood - 5); if (tie(g, p, q) < 40) bond(g, p, q, -3); } return `${p.name}’s cleaned and dressed. ${names(o)} said that was fine. It isn’t fine. They’ll need some by tomorrow.`; } })), { label: 'Keep it', cost: 'For something worse', act: () => 'It’s back in the tin. Nobody’s looking at the tin.' }];
  }
};
export const KINDS = Object.keys(BEGIN);

// Two of them bleeding, and enough for one
export function short(g) { const w = home(g).filter(p => p.wound); if (!g.hands || w.length < 2 || Math.floor(g.stock.medicine) !== 1 || g.dosed > g.t) return false; if (g.ask || g.event || !w.some(p => !asleep(g, p))) return true; g.dosed = g.t + DAY; demand(g, 'dose', null, { ids: w.slice(0, 3).map(p => p.id) }); return true; }

/* Things people say about each other, for matter.js */
export function murmurs(g, up) {
  const out_ = [], L = living(g), h = hour(g.t);
  const bit = up.find(p => p.bite && !p.bite.known && g.t - p.bite.t > 3 * H && !p.shut), q = bit && closest(g, bit, up); if (q) out_.push({ key: 'sleeve' + bit.id, p: q, now: true, kind: 'sleeve', id: bit.id, act: `Ask ${bit.name}`, text: `${bit.name}’s got one sleeve rolled down, and won’t say why. I don’t like it.` });
  const sat = up.filter(p => p.hp > 20), sad = sat.filter(p => p.mood < 30 && free(g, p)).sort((a, b) => a.mood - b.mood)[0], f = sad && closest(g, sad, sat); if (f && h >= 9) out_.push({ key: 'low', p: f, kind: 'sit', id: sad.id, act: `Sit with ${sad.name}`, text: S({ r: g.seed + day(g.t) }, sad.grief ? [`${sad.name} keeps laying a place for ${sad.grief.name}. Somebody should sit down with them.`, `I heard ${sad.name} talking to ${sad.grief.name}. Out loud. I’ll go and sit in there.`] : [`${sad.name}’s not said a word all day. I could go and sit with them.`, `Has anyone actually talked to ${sad.name} lately? I’ll go.`]) });
  if (day(g.t) >= 3 && !g.light && L.length < beds(g) && L.length < 12 && h >= 16) out_.push({ key: 'light', p: up.find(p => p.skill === 'heal') || up[0], kind: 'light', act: 'Put one up', text: S({ r: g.seed }, ['We’ve got beds going spare. If we put a light in the window, somebody might see it. Not only somebodies, I know.', 'There’s people out there with nowhere to go. A light in the window, that’s all it’d take. It’d bring the others as well, a bit.']) });
  return out_;
}
export function reveal(g, id) { const p = member(g, id); if (!p?.bite) return null; const q = closest(g, p, awake(g)); p.bite.known = true; p.bite.seen = q?.name || 'Somebody'; start(g, 'bitten', { id }); return true; }
