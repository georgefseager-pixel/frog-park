// Turns the numbers stored on a building into something you can weigh up.
import { KINDS } from './kinds.js';
import { idToM, mapRef } from './geo.js';

export const BOROUGHS = ['Barking and Dagenham', 'Barnet', 'Bexley', 'Brent', 'Bromley', 'Camden', 'City of London', 'Croydon', 'Ealing', 'Enfield', 'Greenwich',
  'Hackney', 'Hammersmith and Fulham', 'Haringey', 'Harrow', 'Havering', 'Hillingdon', 'Hounslow', 'Islington', 'Kensington and Chelsea', 'Kingston upon Thames',
  'Lambeth', 'Lewisham', 'Merton', 'Newham', 'Redbridge', 'Richmond upon Thames', 'Southwark', 'Sutton', 'Tower Hamlets', 'Waltham Forest', 'Wandsworth', 'Westminster'];
export const NEAR = [['food', 'Food shops'], ['eats', 'Pubs, cafés'], ['medicine', 'Medicine'], ['tools', 'Tools'], ['fuel', 'Fuel'], ['arms', 'Weapons'], ['gear', 'Gear']];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const step = (v, cuts) => cuts.reduce((n, c) => n + (v >= c), 1);
export const about = n => n <= 10 ? n : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 50) * 50;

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
    near, sleeps, floors: p.f, area: p.a, mask: p.w || 0, strength: p.s, cover,
    ratings: [
      { id: 'room', label: 'Room', score: room, note: sleeps > 500 ? 'Sleeps hundreds' : `Sleeps about ${about(sleeps)}` + (p.f > 1 ? `, over ${p.f} floors` : ', all on one floor') },
      { id: 'strength', label: 'Strength', score: p.s, note: ['A stiff breeze would do it', 'Ordinary doors and windows', 'Solid enough, with work', 'Thick walls, few ways in', 'Built to keep people out'][p.s - 1] },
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
  if (b.what === 'Prison') return 'Built to keep people in. The principle’s the same.';
  if (b.kind === 'arms') return 'Everyone will have had this idea.';
  if (b.what === 'Hospital') return 'The first place people went. Think about that.';
  if (b.what === 'Houseboat') return 'They can’t swim. Probably.';
  if (b.what === 'Canopy' || b.what === 'Greenhouse') return 'You’d be easier to see than to reach, but not by much.';
  if (b.kind === 'station') return 'It was rush hour when it started.';
  if (b.what === 'Pub') return supplies > 3 ? 'The obvious choice. That’s the trouble with it.' : 'You could do worse. Plenty did.';
  if (b.kind === 'food') return 'Good for a month. Then it’s just a room with shelves.';
  if (room === 1) return 'Snug. Don’t make friends.';
  if (strength >= 4 && cover >= 3 && supplies >= 3) return 'This might actually work.';
  if (strength >= 4 && supplies <= 2) return 'Safe as anything. You’ll starve in comfort.';
  if (supplies >= 5 && cover <= 2) return 'Everything on the doorstep, including them.';
  if (supplies >= 4 && strength <= 2) return 'You’d eat well, for as long as the door held.';
  if (supplies <= 1) return 'Quiet out here. Long walk to a tin of beans.';
  if (cover >= 4) return 'Tucked away. It’s something.';
  if (room >= 5) return 'Room for everyone. Doors for everyone, too.';
  return 'It’s a roof.';
}

// The little of a building that the game needs to keep
export const site = b => ({ id: b.id, x: b.x, y: b.y, kind: b.kind, what: b.what, title: b.title, area: b.area, floors: b.floors, mask: b.mask, strength: b.strength, cover: b.cover });
