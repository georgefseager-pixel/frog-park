// Turns the numbers stored on a building into something you can weigh up.
import { KINDS } from './kinds.js';
import { idToM, mapRef } from './geo.js';

export const BOROUGHS = ['Barking and Dagenham', 'Barnet', 'Bexley', 'Brent', 'Bromley', 'Camden', 'City of London', 'Croydon', 'Ealing', 'Enfield', 'Greenwich',
  'Hackney', 'Hammersmith and Fulham', 'Haringey', 'Harrow', 'Havering', 'Hillingdon', 'Hounslow', 'Islington', 'Kensington and Chelsea', 'Kingston upon Thames',
  'Lambeth', 'Lewisham', 'Merton', 'Newham', 'Redbridge', 'Richmond upon Thames', 'Southwark', 'Sutton', 'Tower Hamlets', 'Waltham Forest', 'Wandsworth', 'Westminster'];
export const NEAR = [['food', 'Food shops'], ['eats', 'Pubs, cafés'], ['medicine', 'Medicine'], ['tools', 'Tools'], ['fuel', 'Fuel'], ['arms', 'Weapons'], ['gear', 'Gear']];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const step = (v, cuts) => cuts.reduce((n, c) => n + (v >= c), 1);

// A canopy's a roof on posts. There's nothing to go through, and nothing to bar
export const roofonly = b => /^(Canopy|Shelter)$/.test(b.what || '');
// How many can really live there, once it's yours: the first place, and any other. The same sum as the People page (lives.js), so the two never disagree
export const bunks = (floor, first) => clamp(Math.round(floor / (first ? 32 : 45)), first ? 6 : 1, first ? 16 : 10);
export function read(id, p) {
  const kind = KINDS[p.k] || 'unknown', [x, y] = idToM(id), ref = mapRef(x, y);
  // Seven counts packed into one number, seven bits each
  const near = {}; let c = p.c || 0;
  for (const [k] of NEAR) { near[k] = c % 128; c = Math.floor(c / 128); }

  const floor = p.a * p.f, usable = { outbuilding: .5, landmark: .3, station: .25, worship: .5 }[kind] ?? .7;
  const sleeps = Math.max(1, Math.round(floor * usable / 12));
  const room = step(sleeps, [4, 12, 40, 150]);

  const open = p.o / 10, streets = p.r;
  const cover = clamp(Math.round(5.2 - open * 2.2 - Math.min(streets, 4) * .6), 1, 5);
  const wall = open >= .95 ? 'Stands alone' : open >= .7 ? 'Joined on one side' : open >= .45 ? 'Neighbours on both sides' : 'Hemmed in all round';
  const road = ['set back from any street', 'one street to watch', 'two streets to watch', 'three streets to watch', 'four streets to watch', 'streets on every side'][streets];

  const pull = near.food + near.eats * .25 + near.medicine * 1.2 + near.tools + near.fuel * 2 + near.arms * 4 + near.gear;
  const supplies = step(pull, [3, 10, 28, 70]);
  const best = near.food >= 25 ? 'Plenty of food shops' : near.food >= 8 ? 'A good few food shops' : near.food >= 3 ? 'A few food shops' : near.food ? 'Barely any food shops' : 'No food shops at all';
  const lack = near.food && !near.medicine ? ', no medicine' : near.food >= 3 && !near.tools ? ', no tools' : '';

  const b = {
    id, x, y, kind, what: p.t, name: (p.n || '').replace(/\.$/, ''), also: p.m || '', street: p.d || '', borough: BOROUGHS[p.b] || '', ref,
    near, sleeps, open, floors: p.f, area: p.a, mask: p.w || 0, strength: p.s, cover,
    ratings: [
      { id: 'room', label: 'Room', score: room, note: `Room for ${bunks(p.a * p.f, true)} of you` + (p.f > 1 ? `, over ${p.f} floors` : ', all on one floor') },
      { id: 'strength', label: 'Strength', score: p.s, note: ['It wouldn’t take much to get in', 'Ordinary doors and windows', 'Solid enough, with work', 'Thick walls, few ways in', 'Built to keep people out'][p.s - 1] },
      { id: 'cover', label: 'Cover', score: cover, note: `${wall}, ${road}` },
      { id: 'supplies', label: 'Supplies', score: supplies, note: best + lack }
    ]
  };
  b.title = b.name || b.what + (b.street ? `, ${b.street}` : '');
  b.verdict = verdict(b);
  return b;
}

function verdict(b) {
  const [room, strength, cover, supplies] = b.ratings.map(r => r.score);
  if (roofonly(b)) return 'It’s only a roof. There aren’t any walls.';
  if (b.what === 'Prison') return 'Thick walls, and locks on everything.';
  if (b.kind === 'arms') return 'It’s strong, and there could be weapons in there. Other people will have thought of that too.';
  if (b.what === 'Hospital') return 'It’s where people went when it started, so there could be a lot of them inside.';
  if (b.what === 'Houseboat') return 'It’s small, and it’s on the water.';
  if (b.what === 'Greenhouse') return 'It’s all glass, so anything outside can see in.';
  if (b.kind === 'station') return 'It was rush hour when it started, so there could be a lot of them inside.';
  if (b.what === 'Pub') return supplies > 3 ? 'There’ll be something to eat and drink in there, and plenty more nearby. Other people will have thought of it too.' : 'There’ll be something to eat and drink in there, but there isn’t much else nearby.';
  if (b.kind === 'food') return 'There should be some food in there to start with. It won’t last for ever.';
  if (room === 1) return 'It’s small. There isn’t room for many people.';
  if (strength >= 4 && cover >= 3 && supplies >= 3) return 'It’s strong, it’s out of the way, and there’s plenty nearby.';
  if (strength >= 4 && supplies <= 2) return 'It’s strong, but you’d have to walk a long way for food.';
  if (supplies >= 5 && cover <= 2) return 'There’s a lot nearby, but it’s easy to see, and there’ll be a lot of them about.';
  if (supplies >= 4 && strength <= 2) return 'There’s a lot nearby, but it wouldn’t be hard to get into.';
  if (supplies <= 1) return 'There’s hardly anything nearby. You’d have to walk a long way for food.';
  if (cover >= 4) return 'It’s well out of sight.';
  if (room >= 5) return 'There’s room for a lot of people, and a lot of doors and windows to keep an eye on.';
  return 'It’s an ordinary building. It would do.';
}

// The little of a building that the game needs to keep
export const site = b => ({ id: b.id, x: b.x, y: b.y, kind: b.kind, what: b.what, title: b.title, ...(b.name && { name: b.name }), ...(b.street && { street: b.street }), area: b.area, floors: b.floors, mask: b.mask, strength: b.strength, cover: b.cover, ...(b.open !== undefined && { open: b.open }) });
