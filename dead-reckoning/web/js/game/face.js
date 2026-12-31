// Faces. There's a picture of everybody there could be, kept by name (tools/art/paint makes them): as they are, badly hurt, and as one of the dead.
import { AGE, NAMES } from './people.js';
const file = n => n.toLowerCase(), img = (cls, n, how, big) => `<img class="${cls}" src="pics/people/${big ? 'big/' : ''}${file(n)}${how}.webp" alt="" decoding="sync" draggable="false">`;
export const bashed = p => !p.dead && (p.hp < 45 || !!p.wound), how = p => p.turned ? '-t' : bashed(p) ? '-h' : '';
export const face = p => img(`face${p.dead ? ' lost' : ''}`, p.name, how(p));                      // small and square, for anywhere there's a name
export const portrait = (p, as = how(p)) => img('art who', p.name, as, true);                      // filling the top of the screen
export const photo = p => `pics/people/${file(p.name)}${how(p)}.webp`;
export const age = p => (p.age ?? AGE[p.name] ?? 40) + (p.older || 0), older = p => age(p) >= 55;

// The dead: anybody who's never been one of yours. The same one each time for the same number
let ours = new Set(); export const cast = g => { ours = new Set([...g.people, ...(g.left || []), ...(g.missing || []).map(m => m.p)].map(p => p.name)); if (g.errand?.person) ours.add(g.errand.person.name); };
export const corpse = i => { const free = NAMES.filter(n => !ours.has(n)); return { name: (free.length ? free : NAMES)[Math.abs(i * 7919 + 13) % (free.length || NAMES.length)], turned: true, hp: 0 }; };
export const crowdOf = (n, seed = 0, most = 3) => `<span class="ghouls">${Array.from({ length: Math.min(n, most) }, (_, i) => face(corpse(seed + i))).join('')}</span>`;

// Which picture goes at the top of a building's card
export function picture(b) {
  const w = b.what || '';
  if (w === 'Flats' || w === 'Halls of residence' || b.kind === 'home' && b.floors >= 5) return 'flats';
  if (w === 'Supermarket' || w === 'Shopping centre' || w === 'Department store') return 'super'; if (/Hospital/.test(w)) return 'hospital'; if (/Gym|Leisure|Sport|Cinema|Community/i.test(w)) return 'office'; if (w === 'Pub' || w === 'Bar' || w === 'Nightclub' || w === 'Brewery') return 'pub';
  return { food: 'corner', eats: 'cafe', medicine: 'chemist', tools: 'tools', fuel: 'fuel', arms: 'police', gear: 'gear', tech: 'gear', learning: 'school', worship: 'church', office: 'office', industry: 'industry', station: 'station', farm: 'farm', shop: 'shop', landmark: 'landmark', civic: 'landmark', outbuilding: 'shed', hotel: 'hotel' }[b.kind] || (b.area * b.floors > 900 ? b.floors >= 4 ? 'office' : 'industry' : 'home');
}
