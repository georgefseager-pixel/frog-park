// Who you've got. One of each skill to start with, and two traits apiece.
export const SKILL = { scavenge: 'Scavenger', fight: 'Fighter', build: 'Builder', heal: 'Medic' };
const JOBS = {
  scavenge: ['Bike courier', 'Cab driver', 'Removals', 'Market trader', 'Postal worker', 'Estate agent', 'Stagehand', 'Traffic warden'],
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
const NAMES = ['Amara', 'Joe', 'Priya', 'Dennis', 'Yusuf', 'Carol', 'Kwame', 'Siobhan', 'Tomasz', 'Leila', 'Gary', 'Ngozi', 'Mei', 'Callum', 'Fatima', 'Patrick', 'Ayesha', 'Winston', 'Magda', 'Femi', 'Hannah', 'Raj', 'Bea', 'Omar', 'Denise', 'Luca',
  'Shanice', 'Terry', 'Ifeoma', 'Vikram', 'Moira', 'Ali', 'Grace', 'Stefan', 'Rosa', 'Neil', 'Zainab', 'Colin', 'Thuy', 'Marlon', 'Eilidh', 'Kofi', 'Jan', 'Sunita', 'Derek', 'Noor', 'Ray', 'Chidi', 'Pauline', 'Emre'];

export function crew(R) {
  const names = [...NAMES], pick = a => a[Math.floor(R() * a.length)], take = a => a.splice(Math.floor(R() * a.length), 1)[0];
  return Object.keys(SKILL).map((skill, i) => {
    const a = pick(GOOD); let b; do b = pick(ODD); while (b === a || [a, b].sort().join() === 'big,small' || [a, b].sort().join() === 'clumsy,steady');
    return { id: i + 1, name: take(names), job: pick(JOBS[skill]), skill, traits: [a, b], hp: 85 + Math.floor(R() * 16), tired: 20, wound: false, hungry: 0, dry: 0, task: skill === 'build' ? 'board' : 'rest' };
  });
}
export const has = (p, t) => p.traits.includes(t);
