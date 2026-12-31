// Somebody they left behind, at a real address nearby. One at a time. They're really in there, whoever goes in and whatever they went for, and
// nobody at home hears how it went until the ones who were there have got back (`told`, from arrive in sim.js).
import { R, home, living, member, note, party } from './sim.js';
import { AGE, FAMILY, He, he, him, his, NAMES, put, she, stranger, whose } from './people.js';
import { TALES } from './tales.js';
import { freshId } from './lives.js';
import { bosses } from './others.js';
import { mark } from './morale.js';
const REL = ['mum', 'dad', 'sister', 'brother', 'nan', 'best friend', 'ex', 'son', 'daughter', 'flatmate'];
const SIDE = { mum: 0, nan: 0, sister: 0, daughter: 0, dad: 1, brother: 1, son: 1 }, OLDER = { mum: [18, 42], dad: [18, 45], nan: [38, 60], son: [-45, -18], daughter: [-42, -18], sister: [-12, 12], brother: [-12, 12] };
// Who a relative could be: the right side of the family, the right age, and nobody we've had
const could = (g, p, rel) => { const [lo, hi] = OLDER[rel] || [-14, 14], from = rel in SIDE ? FAMILY[whose(p.name)[0]][SIDE[rel]] : NAMES; return from.filter(n => n !== p.name && !g.people.some(q => q.name === n) && AGE[n] - AGE[p.name] >= lo && AGE[n] - AGE[p.name] <= hi); };
const pick = (g, a) => a[Math.floor(R(g) * a.length)], big = t => t[0].toUpperCase() + t.slice(1);
// Whoever asked. They could have died or gone by the time anybody's found anything
const asker = g => { const e = g.errand, p = member(g, e.who); if (p && !p.dead) return [p, '']; if (p) return [p, 'dead']; const m = (g.missing || []).find(m => m.p.id === e.who)?.p; return m ? [m, 'missing'] : [(g.left || []).find(p => p.id === e.who) || { id: e.who, name: e.name || 'Somebody' }, 'left']; };
export const waiting = (g, id) => !!g.errand && g.errand.id === id && g.errand.state !== 'done';      // there's somebody in there to be found
const ASK = {
  mum: ['My mum’s on {st}. She’s called {n}, and she’s on her own. Can we go and look?'], dad: ['My dad’s on {st}. He’s called {n}. He won’t have left. He’ll be waiting for somebody to come.'], sister: ['My sister {n} lives on {st}. We hadn’t spoken for a while, before this. I need to know if she’s all right.'], brother: ['My brother {n} lives on {st}. I haven’t heard from him since it started. I just want to know.'], nan: ['My nan’s on {st}. She’s called {n}, and she’s {age}. She’s got nobody else. Somebody has to go and look.'],
  'best friend': ['My best friend {n} lives on {st}. I said I’d come, and I haven’t been.'], ex: ['My ex lives on {st}. {n.His} name’s {n}. I know. I just need to know {n.he}’s all right.'], son: ['My son {n}’s got a flat on {st}. He’s {age}. Please.'], daughter: ['My daughter {n}’s on {st}. She stopped texting the first night. Please.'], flatmate: ['My old flatmate {n} lives on {st}. {n.He} hasn’t got anybody else. Can we check?']
};
// What was in the note. The last one means it: there's food in there (`tins`, raid.js)
const LETTERS = ['“{p}, I’ve gone with the neighbours. They’re heading for the river. I waited as long as I could. I love you.”', '“{p}, if you’re reading this, I’m all right. There’s a van taking people out past the M25. I couldn’t wait any longer.”', '“{p}, the door wasn’t going to hold, so I’ve gone north with the people from next door. Please don’t come after me. Stay safe.”', '“{p}, I’m fine. I’m with friends. There’s food in the kitchen, in the cupboard over the sink. Take all of it.”'], fits = (rel, i) => i ? i !== 2 || rel !== 'nan' : !/friend|ex|flatmate/.test(rel);
// Nobody's going to answer, because whoever asked isn't here any more, or it's been nearly a fortnight. It stays open while anybody's on their way there
const stale = g => { const e = g.errand; return (/dead|left/.test(asker(g)[1]) || g.t - (e.t ??= g.t) > 13 * 1440) && !g.runs.some(r => r.stops.some(s => s.id === e.id)); };

export function ready(g, near) {                                     // does anybody want to ask?
  if (g.errand && g.errand.state !== 'done') { if (!stale(g)) return null; g.errand.state = 'done'; } const n = (g.asked ||= []).length, d = Math.floor(g.t / 1440) + 1; if (d < 2 || d < (g.askday || 0)) return null; const who = living(g).filter(p => !g.asked.includes(p.id) && !p.shut && !p.sick && !g.runs.some(r => r.who.includes(p.id))); if (!who.length || !near.length) return null;
  const homes = near.filter(b => b.kind === 'home' && b.street && b.away > 180 && b.away < 640 && b.area > 45 && !g.places[b.id]); if (!homes.length) return null;
  const p = pick(g, who), b = pick(g, homes), can = REL.filter(r => !TALES[p.tale]?.kin?.includes(r) && r !== p.is && r !== p.lost?.rel && could(g, p, r).length); if (!can.length) return null; const rel = pick(g, can), x = R(g), fate = n === 0 ? x < .5 ? 'alive' : 'gone' : x < .34 ? 'alive' : x < .66 ? 'gone' : 'turned', person = stranger(() => R(g), [...bosses(g), ...g.people], freshId(g), pick(g, could(g, p, rel))), letter = fate === 'gone' && pick(g, [0, 1, 2, 3].filter(i => fits(rel, i)));
  g.asked.push(p.id); g.askday = d + 4; g.errand = { id: b.id, x: b.x, y: b.y, title: b.title, st: b.street, who: p.id, name: p.name, t: Math.floor(g.t), rel, fate, person, ...(fate === 'gone' && { letter, ...(letter === 3 && { tins: 3 }) }), state: 'ask', text: put(pick(g, ASK[rel]), { n: person, st: b.street, age: AGE[person.name] }) }; return g.errand;
}
export const said = g => { const e = g.errand; if (e?.state === 'ask' && !e.said) { e.said = true; note(g, `${e.name}’s ${e.rel} ${e.person.name} lives on ${e.st}.`); } };      // it goes in the diary once they've told anybody
const there = g => { const [p] = asker(g); return party(g, g.runs.find(r => r.id === g.raid.run)).find(q => q.id === p.id && !q.dead); };      // whoever asked, if they came along
export const alive = g => { const [p] = asker(g); return there(g) ? `${p.name}? Oh my God. I didn’t think you were coming.` : `Did ${p.name} send you? Is ${he(p)} all right? I’ve been waiting and waiting.`; };
export const gone = g => { const [p, off] = asker(g), e = g.errand; return { p: null, name: `A note, in ${e.person.name}’s writing`, text: put(LETTERS[e.letter ??= 1], { p }), act: there(g) ? `Give ${p.name} a minute` : off ? 'Keep it' : `Take it back to ${p.name}` }; };
export const turned = g => {
  const [p, off] = asker(g), who = party(g, g.runs.find(r => r.id === g.raid.run)).filter(p => !p.dead), e = g.errand, Her = He(e.person); return there(g) ? { p, name: p.name, text: `Don’t. Please don’t. That’s my ${e.rel}.`, acts: [[`Let ${p.name} do it`, 'self'], [`Do it for ${p.name}`, 'do'], ['Shut the door and go', 'leave']] }
    : { p: who[0], name: who[0].name, text: `I think that’s ${p.name}’s ${e.rel}. ${Her} looks just like the photo.${off ? '' : who.length > 1 ? ' What do we do?' : ' What do I do?'}`, acts: [['Do it, quickly', 'do'], ['Shut the door and go', 'leave']] };
};
export function done(g, how) {                                       // what they found, and what they did about it
  const e = g.errand, [p] = asker(g), { person: q } = e; if (how === 'alive' && !/friend|ex|flatmate/.test(e.rel)) { q.kin = p.id; q.is = e.rel === 'nan' ? 'grandchild' : /mum|dad/.test(e.rel) ? she(p) ? 'daughter' : 'son' : /son|daughter/.test(e.rel) ? she(p) ? 'mum' : 'dad' : she(p) ? 'sister' : 'brother'; for (const m of g.raid?.rooms || []) for (const i of m.items || []) if (i.who?.id === q.id) Object.assign(i.who, { kin: p.id, is: q.is }); }      // so nobody has them sharing a bed (lives.js)
  Object.assign(e, { state: 'done', how, ...(g.raid && { run: g.raid.run, went: !!there(g) }) }); if (!g.raid) told(g);
}
// They're back, and now everybody knows. What it says goes on the card when they come in
export function told(g, r) {
  const e = g.errand; if (e?.later && r?.who.includes(e.who)) return late(g, e); if (!e || e.state !== 'done' || !e.how || e.heard || r && e.run !== r.id) return ''; e.heard = true; const [p, off] = asker(g), q = member(g, e.person.id), rel = `${p.name}’s ${e.rel}`, along = e.went && !off, how = e.how === 'alive' && r && (!q || q.dead || !r.who.includes(q.id)) ? 'lost' : e.how, n = e.person.name;
  const w = r ? party(g, r).filter(x => !x.dead && x.id !== e.person.id) : [], lone = w.length === 1 && w[0], They = lone ? lone.name : 'They', Theyve = lone ? `${lone.name}’s` : 'They’ve', they = lone ? he(lone) : 'they';      // whoever went
  const in_ = along || home(g).includes(p), quiet = `${He(p)} didn’t say a word all the way home.`.replace(/ didn’t.+/, m => lone ? ' doesn’t want to talk about it.' : m), later = `${p.name}’s still out, and doesn’t know yet.`;
  const text = how === 'lost' ? off ? '' : `${n} was alive when ${lone ? lone.name : 'they'} found ${him(n)}, but ${q?.dead ? `${he(n)} was killed on the way back` : `${he(n)} got left behind on the way back`}. ${along ? quiet.replace(He(p), p.name) : in_ ? `Somebody’s had to tell ${p.name}.` : later}`
    : how === 'alive' ? off ? `${They} found ${rel} ${n}, and brought ${him(n)} here. ${He(n)}’d been waiting for ${p.name}, and somebody’s had to tell ${him(n)} that ${off === 'dead' ? `${p.name}’s dead` : off === 'missing' ? `nobody knows where ${p.name} is` : `${p.name}’s left`}.` : `${They} found ${along && lone ? his(p) : `${p.name}’s`} ${e.rel} ${n}, and brought ${him(n)} home. ${in_ ? `${p.name}’s sitting with ${him(n)}.` : later}`
    : off ? how === 'gone' ? `${Theyve} put the note from ${n} on the shelf in the kitchen. ${p.name} never got to see it.` : ''
    : { gone: along ? `${p.name}’s got the note in ${his(p)} pocket. ${He(p)} read it twice on the way home.` : in_ ? `${Theyve} given ${p.name} the note, and ${he(p)}’s gone to sit down and read it.` : `${Theyve} put the note for ${p.name} on the shelf in the kitchen. ${He(p)}’s still out.`, self: `${p.name} did it ${she(p) ? 'herself' : 'himself'}. ${quiet}`,
      do: along ? `They did it so that ${p.name} wouldn’t have to. ${quiet}` : in_ ? `${Theyve} told ${p.name} about ${his(p)} ${e.rel}. ${He(p)} asked if it was quick, and ${lone ? lone.name : 'they'} said yes.` : `${They} found ${rel}, and ${he(n)}’d turned. ${later}`, leave: along ? `${They} shut the door on ${lone ? his(p) : `${p.name}’s`} ${e.rel} and came home. ${quiet}` : in_ ? `${Theyve} told ${p.name} that ${they} found ${his(p)} ${e.rel}, and that ${they} shut the door and left ${him(n)} there.` : `${They} found ${rel}, and ${he(n)}’d turned. ${later}` }[how];
  const good = how === 'alive' || how === 'gone', [all, own] = { alive: [7, 24], gone: [2, 8], lost: [-4, -20], self: [-3, -14], do: [-3, -8], leave: [-4, -20] }[how]; if (text || how === 'alive') mark(g, 'errand', off && how !== 'alive' ? Math.sign(all) : all, { alive: `Finding ${n}`, gone: `The note for ${p.name}`, lost: `What happened to ${n}`, self: `What ${p.name} had to do`, do: `What happened to ${n}`, leave: `Leaving ${n} there` }[how], 4);
  if (text) note(g, text, good ? 'joined' : 'hurt'); if (off) return text; if (in_) takes(p, how, own); else e.later = [how, own]; return text;
}
// Whoever asked was out when the others got back with it, and has only just come in
const late = (g, e) => { const p = member(g, e.who), [how, own] = e.later, q = member(g, e.person.id), n = e.person.name; e.later = null; if (!p || p.dead || how === 'alive' && !(q && home(g).includes(q))) return ''; takes(p, how, own); const text = how === 'alive' ? `${p.name} came in and found ${his(p)} ${e.rel} ${n} there.` : how === 'gone' ? `There was a note from ${n} waiting for ${p.name}, and ${he(p)}’s gone to sit down and read it.` : `Somebody’s had to tell ${p.name} about ${his(p)} ${e.rel} ${n}.`; note(g, text, how === 'alive' || how === 'gone' ? 'joined' : 'hurt'); return text; };
function takes(p, how, own) {
  p.mood = Math.max(0, Math.min(100, (p.mood ?? 50) + own));
  if (how === 'alive' || how === 'gone') { p.hp = Math.min(100, p.hp + 12); if (!p.traits.includes('steady') && !p.traits.includes('clumsy')) p.traits.push('steady'); } else p.tired = Math.min(100, p.tired + (how === 'leave' || how === 'lost' ? 25 : 12));
}
