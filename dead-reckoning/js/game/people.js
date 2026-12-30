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
// Names, each with the family it could belong to and which sort of face goes with it. face.js draws from these, so a name and a face always suit each other
export const FAMILY = {
  isles: [['Carol', 'Siobhan', 'Moira', 'Eilidh', 'Pauline', 'Hannah', 'Bea', 'Denise'], ['Joe', 'Dennis', 'Gary', 'Callum', 'Patrick', 'Terry', 'Neil', 'Colin', 'Derek', 'Ray']],
  europe: [['Magda', 'Rosa', 'Ilona'], ['Tomasz', 'Luca', 'Stefan', 'Jan']],
  africa: [['Amara', 'Ngozi', 'Shanice', 'Ifeoma', 'Grace'], ['Kwame', 'Winston', 'Femi', 'Marlon', 'Kofi', 'Chidi']],
  india: [['Priya', 'Sunita', 'Meena'], ['Raj', 'Vikram', 'Anil']],
  levant: [['Leila', 'Fatima', 'Ayesha', 'Zainab', 'Noor'], ['Yusuf', 'Omar', 'Ali', 'Emre']],
  east: [['Mei', 'Thuy', 'Linh'], ['Wei', 'Minh', 'Huy', 'Jun']]
};
export const NAMES = Object.values(FAMILY).flat(2), whose = name => Object.entries(FAMILY).flatMap(([k, two]) => two.map((l, i) => l.includes(name) && [k, i])).find(Boolean) || ['isles', 1];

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
