// Somebody they left behind, at a real address nearby. One at a time.
import { R, living, member, note, party } from './sim.js';
import { AGE, FAMILY, NAMES, stranger, whose } from './people.js';
import { freshId } from './lives.js';
const REL = ['mum', 'dad', 'sister', 'brother', 'nan', 'best friend', 'ex', 'son', 'daughter', 'flatmate'];
const SIDE = { mum: 0, nan: 0, sister: 0, daughter: 0, dad: 1, brother: 1, son: 1 }, OLDER = { mum: [18, 42], dad: [18, 45], nan: [38, 60], son: [-45, -18], daughter: [-42, -18], sister: [-12, 12], brother: [-12, 12] };
// Who a relative could be: the right side of the family, the right age, and nobody we've had
const could = (g, p, rel) => { const [lo, hi] = OLDER[rel] || [-14, 14], from = rel in SIDE ? FAMILY[whose(p.name)[0]][SIDE[rel]] : NAMES; return from.filter(n => n !== p.name && !g.people.some(q => q.name === n) && AGE[n] - AGE[p.name] >= lo && AGE[n] - AGE[p.name] <= hi); };
const pick = (g, a) => a[Math.floor(R(g) * a.length)], big = t => t[0].toUpperCase() + t.slice(1), asker = g => member(g, g.errand.who);
const ASK = {
  mum: ['Mum’s on {st}. She’ll have bolted the door and put the radio on. Can we look?'], dad: ['My dad’s on {st}. He’d have gone down to the shed and waited. He’d wait years.'], sister: ['My sister’s on {st}. We weren’t talking. I’d like to be talking.'], brother: ['My brother’s on {st}. He owes me forty quid. I just want to know.'], nan: ['Nan’s on {st}. She’s buried two husbands. She’d think this was noise.'],
  'best friend': ['There’s someone on {st}. My best mate. I said I’d come. I said that days ago.'], ex: ['My ex lives on {st}. Don’t say anything. I just need to know.'], son: ['My son’s got a place on {st}. He’s {age}. He still can’t cook. Please.'], daughter: ['My daughter’s on {st}. She stopped texting the first night. Please.'], flatmate: ['My old flatmate’s on {st}. Nobody else would think to check. So I’m thinking to check.']
};
const LETTERS = ['“{who}. Gone with the neighbours, by the river. I waited as long as I could. There’s soup. Love you, you idiot.”', '“If it’s {who}: I’m all right. A van’s taking people out past the M25. I kept your coat.”', '“{who}, love. Don’t be cross. The door wouldn’t hold. Gone north with the people from upstairs. Bring socks.”', '“Dear burglar, take what you like. Dear {who}, I’m fine, I’m with friends, stop worrying.”'];

export function ready(g, near) {                                     // does anybody want to ask?
  if (g.errand && g.errand.state !== 'done') return null; const n = (g.asked ||= []).length, d = Math.floor(g.t / 1440) + 1; if (d < 2 || d < (g.askday || 0)) return null; const who = living(g).filter(p => !g.asked.includes(p.id) && !g.runs.some(r => r.who.includes(p.id))); if (!who.length || !near.length) return null;
  const homes = near.filter(b => b.kind === 'home' && b.street && b.away > 180 && b.away < 640 && b.area > 45 && !g.places[b.id]); if (!homes.length) return null;
  const p = pick(g, who), b = pick(g, homes), can = REL.filter(r => could(g, p, r).length); if (!can.length) return null; const rel = pick(g, can), x = R(g), fate = n === 0 ? x < .5 ? 'alive' : 'gone' : x < .34 ? 'alive' : x < .66 ? 'gone' : 'turned', person = stranger(() => R(g), g.people, freshId(g), pick(g, could(g, p, rel)));
  g.asked.push(p.id); g.askday = d + 4; g.errand = { id: b.id, x: b.x, y: b.y, title: b.title, st: b.street, who: p.id, rel, fate, person, state: 'ask', text: pick(g, ASK[rel]).replace('{st}', b.street).replace('{age}', AGE[person.name]) }; note(g, `${p.name}’s ${rel} lives on ${b.street}.`); return g.errand;
}
export const alive = g => { const p = asker(g), with_ = party(g, g.runs.find(r => r.id === g.raid.run)).includes(p); return with_ ? `${p.name}? Oh, you took your time. You took your bloody time.` : `Did ${p.name} send you? I knew it. I told the cat. I said, ${p.name}’ll come.`; };
export const gone = g => { const p = asker(g); return { p: null, name: `A note, in ${g.errand.person.name}’s writing`, text: pick(g, LETTERS).replaceAll('{who}', p.name), act: party(g, g.runs.find(r => r.id === g.raid.run)).includes(p) ? `Give ${p.name} a minute` : `Take it back to ${p.name}` }; };
export const turned = g => { const p = asker(g), who = party(g, g.runs.find(r => r.id === g.raid.run)), here = who.includes(p); return here ? { p, name: p.name, text: `Don’t. Don’t shoot. That’s my ${g.errand.rel}.`, acts: [[`Let ${p.name} do it`, 'self'], [`Do it for ${p.name}`, 'do'], ['Shut the door and go', 'leave']] } : { p: who[0], name: who[0].name, text: `It’s ${p.name}’s ${g.errand.rel}. Same nose. What do we do?`, acts: [['Do it, quickly', 'do'], ['Shut the door and go', 'leave']] }; };
export function done(g, how) {
  const e = g.errand, p = asker(g), T = { alive: `${big(e.rel)} and all. ${p.name} hasn’t stopped talking since.`, gone: `${p.name} read the note twice, then folded it up very small.`, self: `${p.name} did it. Nobody’s said anything since.`, do: `${p.name} asked if it was quick. They said yes.`, leave: `${p.name} knows where that door is. They all do.` }; e.state = 'done'; e.how = how; e.after = T[how]; if (p.dead) return;
  if (how === 'alive' || how === 'gone') { p.hp = Math.min(100, p.hp + 12); if (!p.traits.includes('steady') && !p.traits.includes('clumsy')) p.traits.push('steady'); } else if (how === 'leave') p.tired = Math.min(100, p.tired + 25); else p.tired = Math.min(100, p.tired + 12); note(g, e.after, how === 'alive' || how === 'gone' ? 'joined' : 'hurt');
}
