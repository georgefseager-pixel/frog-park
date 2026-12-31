// Who you've got. One of each skill to start with, and two traits apiece.
export const SKILL = { scavenge: 'Scavenger', fight: 'Fighter', build: 'Builder', heal: 'Medic' };
const JOBS = {
  scavenge: ['Bike courier', 'Cab driver', 'Furniture mover', 'Market trader', 'Postal worker', 'Estate agent', 'Stagehand', 'Traffic warden'],
  fight: ['Bouncer', 'PE teacher', 'Boxing coach', 'Security guard', 'Bailiff', 'Ticket inspector', 'Butcher', 'Rugby coach'],
  build: ['Joiner', 'Plumber', 'Locksmith', 'Scaffolder', 'Set builder', 'Electrician', 'Site manager', 'Bus mechanic'],
  heal: ['Dental nurse', 'Vet', 'Paramedic', 'Midwife', 'Pharmacist', 'Care worker', 'School nurse', 'Optician']
};
export const TRAIT = {
  strong: ['Strong', 'carries more'], quick: ['Quick', 'hard to catch'], steady: ['Steady', 'less goes wrong'], streets: ['Knows the back streets', 'less trouble on the way'],
  sleeper: ['Light sleeper', 'half a watch, even in bed'], small: ['Small appetite', 'eats half'], tough: ['Tough', 'heals fast'],
  clumsy: ['Clumsy', 'more goes wrong'], big: ['Big eater', 'eats half as much again'], wheezy: ['Wheezy', 'slower']
};
const GOOD = ['strong', 'quick', 'steady', 'streets', 'sleeper', 'small', 'tough'], ODD = [...GOOD, 'clumsy', 'big', 'wheezy', 'clumsy', 'big', 'wheezy'];
// Names, each with the family it could belong to and which sort of face goes with it. Each has a picture of their own, so a name and a face always go together
export const FAMILY = {
  isles: [['Carol', 'Siobhan', 'Moira', 'Eilidh', 'Pauline', 'Hannah', 'Bea', 'Denise'], ['Joe', 'Ken', 'Gary', 'Callum', 'Patrick', 'Terry', 'Neil', 'Colin', 'Derek', 'Ray']],
  europe: [['Magda', 'Rosa', 'Ilona'], ['Tomasz', 'Luca', 'Stefan', 'Jan']],
  africa: [['Amara', 'Ngozi', 'Shanice', 'Ifeoma', 'Grace'], ['Kwame', 'Winston', 'Femi', 'Marlon', 'Kofi', 'Chidi']],
  india: [['Priya', 'Sunita', 'Meena'], ['Raj', 'Vikram', 'Anil']],
  levant: [['Leila', 'Fatima', 'Ayesha', 'Zainab', 'Noor'], ['Yusuf', 'Omar', 'Ali', 'Emre']],
  east: [['Mei', 'Thuy', 'Linh'], ['Wei', 'Minh', 'Huy', 'Jun']]
};
// How old each of them is. The pictures of them go with this (tools/art/paint/people.txt)
export const AGE = { Carol: 58, Siobhan: 41, Moira: 71, Eilidh: 24, Pauline: 63, Hannah: 29, Bea: 33, Denise: 52, Joe: 27, Ken: 63, Gary: 49, Callum: 22, Patrick: 57, Terry: 66, Neil: 38, Colin: 56, Derek: 69, Ray: 44, Magda: 36, Rosa: 61, Ilona: 27, Tomasz: 31, Luca: 25, Stefan: 47, Jan: 64, Amara: 26, Ngozi: 34, Shanice: 23, Ifeoma: 45, Grace: 62, Kwame: 29, Winston: 67, Femi: 33, Marlon: 40, Kofi: 51, Chidi: 21, Priya: 28, Sunita: 59, Meena: 39, Raj: 35, Vikram: 48, Anil: 65, Leila: 30, Fatima: 60, Ayesha: 24, Zainab: 42, Noor: 35, Yusuf: 26, Omar: 45, Ali: 61, Emre: 32, Mei: 56, Thuy: 27, Linh: 33, Wei: 58, Minh: 41, Huy: 24, Jun: 36 };
// Somebody of theirs that the rest of us have never met. Nobody with one of these names ever turns up, so none of them has a face
export const OUTSIDE = {
  isles: [['Lorna', 'Kirsty', 'Jo'], ['Danny', 'Craig', 'Sam']], europe: [['Anna', 'Lucia', 'Petra'], ['Marek', 'Paolo', 'Dieter']], africa: [['Abena', 'Chioma', 'Efua'], ['Kojo', 'Emeka', 'Tunde']],
  india: [['Anjali', 'Kavita', 'Deepa'], ['Sanjay', 'Arjun', 'Ravi']], levant: [['Hana', 'Salma', 'Dina'], ['Karim', 'Hassan', 'Tariq']], east: [['Lan', 'Ying', 'Hoa'], ['Bao', 'Ming', 'Tuan']]
};
export const NAMES = Object.values(FAMILY).flat(2), whose = name => [...Object.entries(FAMILY), ...Object.entries(OUTSIDE)].flatMap(([k, two]) => two.map((l, i) => l.includes(name) && [k, i])).find(Boolean) || ['isles', 1];

// He or she, to go with the face. George: "'We just couldn't leave them.' Shouldn't that be 'her'?" Give these a person or a name. "They" is for
// more than one, or for somebody nobody's met. In a list of lines, {p} is the name, and {p.he} {p.him} {p.his} {p.hers} {p.himself} {p.He} {p.His} go with it
export const she = p => whose(typeof p === 'string' ? p : p?.name)[1] === 0, he = p => she(p) ? 'she' : 'he', him = p => she(p) ? 'her' : 'him', his = p => she(p) ? 'her' : 'his', hers = p => she(p) ? 'hers' : 'his', himself = p => she(p) ? 'herself' : 'himself', He = p => she(p) ? 'She' : 'He', His = p => she(p) ? 'Her' : 'His';
const WORD = { he, him, his, hers, himself, He, His };
// Puts people into a line. `who` is { p: somebody, q: somebody else }, and can have plain words in it too
export const put = (t, who) => t.replace(/\{(\w+)(?:\.(\w+))?\}/g, (m, k, w) => { const p = who[k]; return p === undefined || p === null ? m : w ? WORD[w] ? WORD[w](p) : m : typeof p === 'object' ? p.name : String(p); });

// Somebody nobody's met, by the look of them. George: "Who are Colin and Winston? The game treats these strangers as if we know them". A name
// comes after they've said it, and never before. seems: 'a man in his sixties'. them: 'two men', 'a man and a woman', 'three people'
const old_ = p => (p.age ?? AGE[p.name] ?? 40) + (p.older || 0), tens = ['', '', 'twenties', 'thirties', 'forties', 'fifties', 'sixties', 'seventies', 'eighties'];
export const seems = p => `${she(p) ? 'a woman' : 'a man'} in ${his(p)} ${tens[Math.floor(old_(p) / 10)] || 'forties'}`, them = l => { const w = l.filter(she).length, m = l.length - w, n = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][l.length] || l.length; return l.length === 1 ? she(l[0]) ? 'a woman' : 'a man' : w && m ? l.length === 2 ? 'a man and a woman' : `${n} people` : `${n} ${w ? 'women' : 'men'}`; };
// Telling two of them apart before there are any names: 'the man', 'the older woman', 'the younger one'
export const which = (p, l) => { const q = l.filter(x => x !== p); return !q.length ? `the ${she(p) ? 'woman' : 'man'}` : q.every(x => she(x) !== she(p)) ? `the ${she(p) ? 'woman' : 'man'}` : q.every(x => old_(x) < old_(p)) ? 'the older one' : q.every(x => old_(x) > old_(p)) ? 'the younger one' : 'one of them'; };

export function crew(R) {
  const names = [...NAMES], pick = a => a[Math.floor(R() * a.length)], take = a => a.splice(Math.floor(R() * a.length), 1)[0];
  return Object.keys(SKILL).map((skill, i) => {
    const a = pick(GOOD); let b; do b = pick(ODD); while (b === a || [a, b].sort().join() === 'big,small' || [a, b].sort().join() === 'clumsy,steady');
    return { id: i + 1, name: take(names), job: pick(JOBS[skill]), skill, traits: [a, b], hp: 85 + Math.floor(R() * 16), tired: 20, wound: false, hungry: 0, dry: 0, task: skill === 'build' ? 'board' : 'rest' };
  });
}
// Somebody new, who isn't anybody you've had
export function stranger(R, people, id, name) {
  const pick = a => a[Math.floor(R() * a.length)], left = NAMES.filter(n => !people.some(p => p.name === n)), skills = Object.keys(SKILL), few = skills.filter(s => !people.some(p => !p.dead && p.skill === s)), skill = pick(few.length && R() < .6 ? few : skills), a = pick(GOOD); let b; do b = pick(ODD); while (b === a || [a, b].sort().join() === 'big,small' || [a, b].sort().join() === 'clumsy,steady');
  return { id, name: name || pick(left.length ? left : NAMES), job: pick(JOBS[skill]), skill, traits: [a, b], hp: 45 + Math.floor(R() * 30), tired: 50, wound: false, hungry: 0, dry: 0, task: 'rest' };
}
export const has = (p, t) => p.traits.includes(t);
