// Faces, drawn from parts. The same person always looks the same, only worse.
import { rand } from './stock.js';
import { whose } from './people.js';
const INK = '#191f24', SKIN = [['#f0c9a4', '#d79f78'], ['#e0ac80', '#c08355'], ['#c68a5c', '#a0663d'], ['#99623d', '#754526'], ['#6d432b', '#4e2d1b']], HAIR = ['#22201f', '#3b2820', '#6b3f22', '#a8602a', '#c99a4a', '#8d8d88', '#d9d3c4'], BACK = { scavenge: '#dfa23b', fight: '#b4522a', build: '#2f7f7c', heal: '#8fa3a4' };
const TOP = { scavenge: ['#33608c', '#66773f', '#dfa23b'], fight: ['#191f24', '#48606f', '#c4281c'], build: ['#e5731f', '#dfa23b', '#48606f'], heal: ['#2f7f7c', '#f8f1de', '#8fbcb0'] };
// What suits whom: skins, how fair their hair might be, and styles for each side of the family
const WOMEN = ['long', 'bob', 'bun', 'curls', 'crop', 'beanie', 'long'], MEN = ['crop', 'crop', 'bald', 'curls', 'beanie', 'cap'];
const SUITS = {
  isles: [[0, 0, 0, 1], 5, WOMEN, MEN], europe: [[0, 0, 1], 4, WOMEN, MEN], africa: [[3, 4], 1, ['afro', 'locs', 'bun', 'curls', 'crop', 'afro'], ['crop', 'crop', 'bald', 'locs', 'afro', 'beanie', 'cap']],
  india: [[2, 3], 2, ['long', 'bun', 'bob', 'long'], ['crop', 'crop', 'curls', 'cap', 'turban']], levant: [[1, 2, 2], 2, ['scarf', 'scarf', 'long', 'curls'], ['crop', 'crop', 'curls', 'beanie', 'cap']], east: [[0, 1], 1, ['long', 'bob', 'bun', 'long', 'crop'], ['crop', 'crop', 'cap', 'beanie']]
};
const seed = p => rand((p.id * 7919 + p.name.length * 104729 + [...p.name].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) + (p.look || 0)) >>> 0);
export const older = p => { if (p.old !== undefined) return p.old; const f = seed(p); f(); return f() > .8; };         // grey, or on the way
const s = (d, f = 'none', w = 3.4, c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

const STYLE = {                                                       // [behind the head, in front of it]
  crop: h => ['', s('M27 42Q24 14 50 13Q76 14 73 42Q70 28 60 27Q44 30 34 26Q28 32 27 42z', h)],
  afro: h => [s('M50 4Q84 4 84 36Q84 58 70 58H30Q16 58 16 36Q16 4 50 4z', h), s('M28 38Q30 24 50 23Q70 24 72 38Q74 16 50 14Q26 16 28 38z', h, 0)],
  long: h => [s('M24 40Q22 10 50 10Q78 10 76 40Q80 74 84 84Q66 90 50 88Q34 90 16 84Q20 74 24 40z', h), s('M28 42Q28 22 46 21Q60 34 72 42Q74 14 50 13Q26 14 28 42z', h)],
  bob: h => [s('M22 42Q20 10 50 10Q80 10 78 42V64Q70 70 64 66H36Q30 70 22 64z', h), s('M28 40Q26 20 50 20Q74 20 72 40Q62 30 50 33Q38 30 28 40z', h)],
  bun: h => [s('M38 12Q38 0 50 0Q62 0 62 12Q60 20 50 20Q40 20 38 12z', h), s('M27 40Q26 13 50 13Q74 13 73 40Q66 24 50 23Q34 24 27 40z', h)],
  curls: h => [[[26, 34], [22, 48], [26, 62], [74, 34], [78, 48], [74, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${h}" stroke="${INK}" stroke-width="3"/>`).join(''), [[32, 24], [42, 16], [54, 14], [65, 19], [71, 29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${h}" stroke="${INK}" stroke-width="3"/>`).join('')],
  locs: h => ['', [26, 34, 42, 50, 58, 66, 74].map((x, i) => s(`M50 14Q${x} 14 ${x} ${i > 1 && i < 5 ? 26 : 62}`, 'none', 9.5) + s(`M50 14Q${x} 14 ${x} ${i > 1 && i < 5 ? 26 : 61}`, 'none', 5, h)).join('')],
  bald: h => [s('M25 44Q23 36 27 32L31 50zM75 44Q77 36 73 32L69 50z', h, 2.6), ''],
  grey: h => ['', s('M26 44Q22 26 34 20Q44 12 60 15Q78 20 74 44Q70 34 68 28Q50 34 34 28Q28 34 26 44z', h)],
  scarf: (h, c) => [s('M20 46Q16 6 50 6Q84 6 80 46Q82 74 74 88H26Q18 74 20 46z', c), s('M30 46Q28 22 50 21Q72 22 70 46Q71 64 50 72Q29 64 30 46Q24 60 36 76Q50 86 64 76Q76 60 70 46Q74 12 50 11Q26 12 30 46z', c, 2.6)],
  beanie: (h, c) => ['', s('M25 36Q24 8 50 8Q76 8 75 36z', c) + s('M23 30H77V40H23z', c) + s('M34 32v6M44 32v6M54 32v6M64 32v6', 'none', 2.2)],
  cap: (h, c) => ['', s('M26 32Q26 9 50 9Q74 9 74 32z', c) + s('M26 32Q50 24 74 32L88 37Q80 42 66 38Q46 33 26 36z', c)],
  turban: (h, c) => ['', s('M22 36Q16 6 50 5Q84 6 78 36Q64 24 50 24Q36 24 22 36z', c) + s('M26 26Q44 8 72 14M34 26Q52 12 76 22', 'none', 2.4)]
};

export const face = p => { const h = head(p); return `<svg class="face${p.dead ? ' lost' : ''}" viewBox="0 0 100 100" aria-hidden="true">${h.back + h.behind + h.chest + h.front}</svg>`; };
export function head(p, shut) {
  const f = seed(p), any = a => a[Math.floor(f() * a.length)], [fam, him] = whose(p.name), [skins, fair, hers, his] = SUITS[fam];
  const [skin, shade] = SKIN[any(skins)]; f(); const old = older(p), beardy = him === 1, hair = old ? HAIR[5 + (f() < .4)] : HAIR[Math.floor(f() * fair)], top = any(TOP[p.skill]), wear = any(['#c4281c', '#33608c', '#66773f', '#dfa23b', '#48606f']);
  let style = any(beardy ? old ? [...his, 'grey', 'grey', 'bald'] : his : old ? hers.filter(x => x !== 'crop' && x !== 'beanie') : hers); if (style === 'turban' && p.name !== 'Raj') style = 'crop'; const [behind, front] = STYLE[style](hair, wear);
  const bad = p.dead ? 3 : p.hp < 35 ? 2 : p.hp < 65 || p.wound ? 1 : 0, tired = p.tired > 65, w = any([0, 0, 1.5, -1.5]), beard = beardy && f() < .5, stubble = beardy && !beard && f() < .4, specs = f() < .24, brow = p.skill === 'fight' ? 2 : 0;
  const back = `<rect width="100" height="100" fill="${BACK[p.skill]}"/>`; let o = s('M6 106Q8 82 34 77L50 84L66 77Q92 82 94 106z', top) + s(`M41 60V76Q50 86 59 76V60z`, shade);
  o += p.skill === 'build' ? s('M24 80L30 104M76 80L70 104', 'none', 6, '#f8f1de') : p.skill === 'heal' ? s('M38 77L50 94L62 77', 'none') : p.skill === 'fight' ? s('M36 76Q50 90 64 76', 'none') : s('M38 77L46 90L50 84L54 90L62 77', wear);
  const chest = o; o = `<g stroke="${INK}" stroke-width="3.200"><circle cx="${26 - w}" cy="47" r="5" fill="${skin}"/><circle cx="${74 + w}" cy="47" r="5" fill="${skin}"/></g>` + s(`M${28 - w} 40Q28 17 50 17Q72 17 ${72 + w} 40Q${73 + w} 58 62 68Q50 76 38 68Q${27 - w} 58 ${28 - w} 40z`, skin);
  o += `<path d="M54 19Q72 20 ${71 + w} 41Q${71 + w} 57 61 66Q55 70 50 71Q62 46 54 19z" fill="${shade}" opacity=".55"/>`;
  if (beard) o += s('M29 48Q31 58 38 57Q50 51 62 57Q69 58 71 48Q74 66 62 74Q50 82 38 74Q26 66 29 48z', hair, 3) + s('M43 62Q50 65 57 62', 'none', 3, skin); else if (stubble) o += `<path d="M31 56Q38 60 50 56Q62 60 69 56Q66 70 50 73Q34 70 31 56z" fill="${hair}" opacity=".28"/>`;
  const e = 45; if (p.dead) o += s(`M37 ${e - 3}l6 6M43 ${e - 3}l-6 6M57 ${e - 3}l6 6M63 ${e - 3}l-6 6`, 'none', 3);
  else if (shut) o += s(`M35 ${e}Q40 ${e + 4} 45 ${e}M55 ${e}Q60 ${e + 4} 65 ${e}`, 'none', 3); else o += `<circle cx="40" cy="${e}" r="2.800" fill="${INK}"/><circle cx="60" cy="${e}" r="2.800" fill="${INK}"/>` + (tired ? s(`M35 ${e - 2}Q40 ${e - 5} 45 ${e - 2}M55 ${e - 2}Q60 ${e - 5} 65 ${e - 2}`, 'none', 2.6) + s(`M36 ${e + 5}Q40 ${e + 7} 44 ${e + 5}M56 ${e + 5}Q60 ${e + 7} 64 ${e + 5}`, 'none', 1.8, shade) : '');
  o += s(bad ? `M34 ${e - 7}L45 ${e - 10}M55 ${e - 10}L66 ${e - 7}` : `M34 ${e - 9}L45 ${e - 9 + brow}M55 ${e - 9 + brow}L66 ${e - 9}`, 'none', 3, style === 'bald' ? INK : hair === HAIR[6] ? '#8d8d88' : hair) + s('M50 47L47 55H51', 'none', 2.4);
  if (!beard) o += s(bad > 1 ? 'M43 65Q50 60 57 65' : bad ? 'M43 63H56' : f() < .5 ? 'M42 61Q50 66 58 61' : 'M43 62H57', 'none', 3);
  o += front; if (specs) o += `<g fill="#f8f1de" fill-opacity=".25" stroke="${INK}" stroke-width="2.600"><circle cx="40" cy="${e}" r="7.500"/><circle cx="60" cy="${e}" r="7.500"/><path d="M47.500 ${e}H52.500"/></g>`;
  if (bad === 1) o += `<g transform="rotate(-24 62 56)">${s('M54 53h16v6H54z', '#e8c9a0', 2)}</g>`; if (bad > 1) o += s('M27 30Q50 22 73 30V39Q50 31 27 39z', '#f8f1de', 2.6) + '<path d="M58 28q7 1 6 7q-6 1-9-2z" fill="#c4281c"/>' + s('M64 37Q66 48 63 58', 'none', 2.6, '#c4281c');
  return { back, behind, chest, front: o, skin, shade, top };
}

// Which picture goes at the top of a building's card
export function picture(b) {
  const w = b.what || '';
  if (w === 'Flats' || w === 'Halls of residence' || b.kind === 'home' && b.floors >= 5) return 'flats';
  if (w === 'Supermarket' || w === 'Shopping centre' || w === 'Department store') return 'super'; if (/Hospital/.test(w)) return 'hospital'; if (/Gym|Leisure|Sport|Cinema|Community/i.test(w)) return 'office'; if (w === 'Pub' || w === 'Bar' || w === 'Nightclub' || w === 'Brewery') return 'pub';
  return { food: 'corner', eats: 'cafe', medicine: 'chemist', tools: 'tools', fuel: 'fuel', arms: 'police', gear: 'gear', tech: 'gear', learning: 'school', worship: 'church', office: 'office', industry: 'industry', station: 'station', farm: 'farm', shop: 'shop', landmark: 'landmark', civic: 'landmark', outbuilding: 'shed', hotel: 'hotel' }[b.kind] || (b.area * b.floors > 900 ? b.floors >= 4 ? 'office' : 'industry' : 'home');
}
