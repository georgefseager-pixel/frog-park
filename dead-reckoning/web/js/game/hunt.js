// Hunting in the parks. George: "since the map seems to be able to recognise parkland in green, it would be cool to implement hunting as
// a mechanic. It can have its own rooms etc associated with it, and can be something you do in parkland - with bigger green areas having
// more opportunities etc." The parks are the real ones (greens.js). How big one is decides what lives there and how much of it. It runs
// down as they hunt it, and comes back over a week or so. Meat goes off, so there's a point to a smokehouse. No screen in here.
import { told } from '../place.js';
import { R, dark, day, demand, heat, hour, fight, hurt, lose, near, nerves, note, onward, party, pick, scout, sentence, take } from './sim.js';
import { doing } from './hold.js';
import { has, put } from './people.js';
import { mark } from './morale.js';
import { gone, group } from './dead.js';
import * as S from './strays.js';

const DAY = 1440, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), Big = t => t[0].toUpperCase() + t.slice(1), COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const next = (g, key, list, f = []) => told(g, key, list, f, R);

/* What there is, how big a place has to be to have it, and how much there is to eat on one lot of it */
export const GAME = {
  pigeon: { ha: 0, food: 3, w: 3, some: 'pigeons', one: 'some pigeons', art: 'g-pigeon' }, rabbit: { ha: 1.5, food: 4, w: 3, some: 'rabbits', one: 'a couple of rabbits', art: 'g-rabbit' },
  goose: { ha: 4, food: 6, w: 3, some: 'geese', one: 'a goose', art: 'g-goose' }, muntjac: { ha: 10, food: 11, w: 2.2, some: 'muntjac deer', one: 'a muntjac', art: 'g-muntjac' }, deer: { ha: 32, food: 21, w: 3, some: 'deer', one: 'a deer', art: 'g-deer' }
};
const wild_ = q => q.what === 'wood' || q.what === 'field' ? 2 : 1;       // there's more in a wood than there is on a football pitch
export const lives = q => Object.keys(GAME).filter(k => q.ha * wild_(q) >= GAME[k].ha && !(k === 'goose' && (q.what === 'wood' || q.what === 'graves' || q.what === 'plots')));
export const most = q => clamp(1 + 1.5 * Math.sqrt(q.ha * wild_(q)), 1.6, 26);
export const left = (g, q) => { const m = most(q), w = g.wild?.[q.id]; return w ? Math.min(m, w.n + (g.t - w.t) / DAY * m / 8) : m; };
const use = (g, q, n) => { (g.wild ||= {})[q.id] = { n: Math.max(0, Math.round((left(g, q) - n) * 100) / 100), t: Math.floor(g.t) }; };
export const plenty = (g, q) => { const v = left(g, q) / most(q); return v < .2 ? [0, 'Hardly anything left'] : v < .5 ? [1, 'Not much left'] : v < .8 ? [2, 'Some'] : [3, 'Plenty']; };
export const called = (q, st) => q.name || `the ${{ park: 'green', wood: 'woods', graves: 'cemetery', field: 'fields', plots: 'allotments' }[q.what] || 'green'}${st ? ` by ${st}` : ' round the corner'}`;
export const pitches = q => { const n = q.ha / .714; return n < 1.6 ? 'About one football pitch' : `About ${n < 12 ? Math.round(n) : n < 60 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10} football pitches`; };
export const beasts = q => { const a = lives(q).reverse().slice(0, 3).map(k => GAME[k].some); return Big(sentence(a)); };
// The best one for today: near, big, and with something left in it
export const best = (g, list, far = 1300) => (list || []).map(q => [left(g, q) * (1 + Math.min(q.ha, 60) / 30) / (240 + q.away) * (left(g, q) / most(q) < .3 ? .2 : 1), q]).filter(q => left(g, q[1]) >= 1.2 && q[1].away < far).sort((a, b) => b[0] - a[0])[0]?.[1] || null;

/* Out there. They walk about, slowly, till they see something */
const bow = g => doing(g, 'archery'), dogs = g => doing(g, 'kennels'), wait_ = (g, r) => { const q = r.hunt; r.next = g.t + Math.round((18 + R(g) * 28) * Math.pow(most(q) / Math.max(.5, left(g, q)), .6) * (hour(g.t) < 9 || hour(g.t) > 17 ? .75 : 1) / (1 + .7 * Math.min(1.3, dogs(g))) / (party(g, r).some(p => p.skill === 'scavenge') ? 1.2 : 1)); };
export function begin(g, r, s) { r.phase = 'hunt'; r.hunt = { ...s.hunt, since: g.t, seen: 0, k: 0 }; r.spot = [...r.hunt.spots[0]]; r.got = {}; wait_(g, r); }
export function stalk(g, r, meet) {                                 // every minute they're in there
  const q = r.hunt, w = party(g, r), to = q.spots[q.k % q.spots.length], d = Math.hypot(to[0] - r.spot[0], to[1] - r.spot[1]), v = 9;      // creeping about, not marching
   r.was = [...r.spot]; if (d < v) { r.spot = [...to]; q.k = Math.floor(R(g) * q.spots.length); } else r.spot = [r.spot[0] + (to[0] - r.spot[0]) * v / d, r.spot[1] + (to[1] - r.spot[1]) * v / d];
  if (g.t % 3 === 0) S.stamp(g, ...r.spot); if (meet(g, r)) return; const full = Object.values(r.bag).reduce((s, n) => s + n, 0) >= r.cap - .5, long = g.t - q.since;
  if (full || q.done || hour(g.t) >= 19.3 || dark(g.t) || long > 230 || q.seen >= 4) return stop(g, r, full ? '' : q.done || q.seen ? '' : 'dark'); if (g.t < r.next) return;
  if (left(g, q) < .6) return stop(g, r, 'none'); const kinds = lives(q), k = kinds[(() => { let x = R(g) * kinds.reduce((s, k) => s + weight(q, k), 0), i = 0; while ((x -= weight(q, kinds[i])) > 0 && i < kinds.length - 1) i++; return i; })()];
  if (day(g.t) >= 4 && q.seen && !g.finds?.some(f => f.k === 'kennels') && R(g) < .16) { q.seen++; wait_(g, r); return demand(g, 'litter', r, {}); }
  q.seen++; use(g, q, 0); demand(g, 'game', r, { k, st: q.name });
}
const weight = (q, k) => GAME[k].w * (q.ha > 30 && GAME[k].food > 10 ? 1.8 : 1) * (q.ha > 12 && k === 'pigeon' ? .3 : 1);
// They've finished, or they've been called home
export function leave(g, r, why = '') { scout(g, ...r.spot); r.hunted = { name: r.hunt.name, id: r.hunt.id, got: r.got, ...(why && { none: why }) }; r.phase = 'search'; for (const k of ['hunt', 'next', 'spot', 'was', 'got']) delete r[k]; }
const stop = (g, r, why) => { leave(g, r, why); onward(g, r); };

/* Seeing something */
const SEEN = {
  pigeon: ['There are thirty or forty pigeons round the bins by the gate. They haven’t taken any notice of anybody yet.', 'The trees along this side are full of pigeons. {p} puts a hand up, and everybody stops walking.', 'There’s a whole row of pigeons along the top of the railings. They’re fat, and they’re not looking.'],
  rabbit: ['{p} stops and points. There are rabbits all along the edge of the bushes, six or seven of them, eating.', 'There’s a bank with a dozen holes in it, and fresh droppings everywhere. Two rabbits are sitting outside, washing.', 'There are rabbits on the bowling green, about ten of them. The grass has been eaten right down.', '“Look at the state of that flower bed,” says {p}. It’s full of rabbit holes, and one of them’s sitting right on the edge.'],
  goose: ['There are about twenty geese on the grass by the water. One of them has already seen {p}, and it’s hissing.', 'The geese have taken over the playground. They’re fat, and they’re not afraid of people.', 'Five geese are walking down the middle of the path in a line, straight towards {p}.', 'There are geese asleep on the bandstand steps, with their heads under their wings.'],
  muntjac: ['Something small and brown is standing in the brambles. It’s a muntjac, about the size of a Labrador, and it’s looking the other way.', '“Get down,” whispers {p}. There’s a muntjac under the trees, thirty metres away, scratching its neck.', 'Something barks in the bushes, and it isn’t a dog. {p} moves a branch out of the way. It’s a muntjac.', 'There’s a muntjac in the rose garden, eating the last of the roses.'],
  deer: ['There’s a deer out in the open, about sixty metres away. It’s got its head down, eating.', '{p} stops dead. There are four deer at the edge of the trees, and the nearest one isn’t far away.', 'There’s a big buck lying in the long grass, on its own. It hasn’t heard them.', 'Three deer are drinking at the edge of the pond. {p} gets down on the ground, and waves at everybody else to do the same.']
};
export const BEGIN = {}, START = {
  game(g, r, c) { const p = pick(g, party(g, r)); return { ...c, p: p.id, art: GAME[c.k].art, text: next(g, 'seen' + c.k + (party(g, r).length > 1 ? '' : 'one'), SEEN[c.k].filter(t => party(g, r).length > 1 || !/everybody|whispers/.test(t))).replaceAll('{p}', p.name) }; },
  grass(g, r, c) { const p = party(g, r).find(q => q.id === c.p) || pick(g, party(g, r)), n = c.n; return { ...c, p: p.id, title: p.name, art: 'turned', text: next(g, n > 1 ? 'grasses' : 'grass', n > 1 ? [`${p.name} stops. There are ${COUNT[n].toLowerCase()} of the dead standing under the trees, and they’ve all turned round.`, `${COUNT[n]} of them come out of the bushes behind the changing rooms, straight at ${p.name}.`] : [`One of them was lying in the long grass. It’s got ${p.name} by the ankle.`, `${p.name} was watching the trees, and didn’t see the one on the bench. It’s got hold of ${p.name}’s coat.`, `There’s one of them face down in the leaves. ${p.name} steps over it, and it grabs hold.`]) }; },
  litter(g, r, c) { const p = pick(g, party(g, r)); return { ...c, p: p.id, art: 'f-kennels', text: `There’s a lurcher lying under the bandstand with a collar on, and four half-grown pups behind her. She’s very thin. She growls at ${p.name}, but she doesn’t get up. “She’s somebody’s dog,” says ${p.name}. “They’d make good hunters, once they’ve been fed.”` }; },
  dogs(g, r, c) { const p = pick(g, party(g, r)), n = 4 + Math.floor(R(g) * 5); return { ...c, p: p.id, n, art: 'dogs', text: next(g, 'dogs', [`${p.name} looks round. There are ${COUNT[n]?.toLowerCase() || n} dogs behind them${c.st === 'the road' ? '' : ` on ${c.st}`}. They can smell the meat.`, `Something’s been following them for a while. It’s dogs, ${COUNT[n]?.toLowerCase() || n} of them, and they’re not keeping their distance any more.`]) }; }
};
const shot = r => r.ammo >= 1; export const care = w => nerves(w) * (w.some(p => has(p, 'quick')) ? .86 : 1);
// What they get out of it, as much as they can carry
function bag(g, r, k) { use(g, r.hunt, 1); const F = GAME[k], n = take(r, 'food', F.food); r.got[k] = (r.got[k] || 0) + 1; r.fresh = (r.fresh || 0) + n; g.bagged = (g.bagged || 0) + F.food; for (const p of party(g, r)) p.mood = Math.min(100, (p.mood ?? 50) + 3); wait_(g, r); return n < .5 ? ' There’s no room left in the bags for any of it.' : n < F.food - .5 ? ` They can only carry some of it: ${Math.round(n)} food.` : ` That’s ${F.food} food.`; }
const gash = (g, p, n, how) => { lose(g, p.id, Math.round(n), how); g.hurts = p.id; if (p.dead) return `${p.name} didn’t make it.`; p.wound = true; return p.hp < 40 ? `${p.name} is badly hurt.` : `${p.name} is bleeding.`; };
const missed = (g, r, n = .7) => { use(g, r.hunt, n); wait_(g, r); };
const HAND = {
  pigeon: { label: 'Use the catapult', cost: 'Quiet', risk: .34, beats: [['{a} picks a marble out of the bag, and pulls the elastic back.', 'The first one hits a bin, and half of them take off.', '{a} is already loading another.']], yes: ['{a} got five of them before the rest flew off.', 'There are four pigeons on the ground, and {a} looks very pleased about it.'], no: ['They all went up at once, and {a} didn’t hit any of them.', 'One bird, and it wasn’t worth the plucking. The rest have gone.'] },
  rabbit: { label: 'Set some snares, and wait', cost: 'About an hour. Quiet', risk: .3, wait: 50, beats: [['{a} pegs the wire down over the holes.', 'They sit down behind a tree to wait.', 'Forty minutes go by.']], yes: ['There are two rabbits in the snares.', 'They got two. {a} dealt with them quickly.'], no: ['Nothing went near them. They’ve picked the wire up again.', 'One of the snares had been pulled out of the ground, and there was nothing in it.'] },
  goose: { label: 'Run at them with a coat', cost: 'Quieter than a gun. Not by much', risk: .42, loud: 60, beats: [['{a} takes a coat off and holds it out in front.', '{a} runs straight into the middle of them.', 'There are wings everywhere.']], yes: ['{a} got one under the coat, and didn’t let go of it.', '{a} is covered in mud and feathers, and is holding a goose.'], no: ['{a} came out of it with a cut lip and no goose.', 'They were quicker than they looked. {a} got a handful of feathers.'] },
  muntjac: { label: 'Creep up on it', cost: 'Quiet, and it might hear them', risk: .52, beats: [['{a} goes down on hands and knees, with the knife.', 'It’s twenty metres. Then it’s ten.', 'It lifts its head.']], yes: ['{a} got a hand on its back leg and hung on. It was over quickly.', 'It ran the wrong way, straight at {a}.'], no: ['It heard {a} from five metres away. They didn’t even see which way it went.', 'A twig snapped, and it was gone.'] },
  deer: { label: 'Creep up on it', cost: 'Quiet. If it turns round, it could hurt somebody', risk: .62, gore: .3, beats: [['{a} takes the long way round, to stay downwind.', '{a} crawls the last thirty metres on the ground.', 'It’s close enough to hear it chewing.']], yes: ['{a} got it with the spear, and it went about fifty metres before it fell. They all ran after it.', 'It was over in a few seconds. {a} sat down next to it afterwards, and didn’t say much.'], no: ['It heard {a}, and all of them went at once. They’re on the far side of the park by now.', 'The spear went over its back, and it ran.'] }
};
const fill = (t, a, b) => put(t, { a: a || 'Somebody', b: b || 'somebody' });
export const CHOICE = {
  game(g, r, c) {
    if (!r?.hunt) return [{ label: 'Go on', act: () => '' }]; const w = party(g, r), F = GAME[c.k], h = HAND[c.k], a = w.find(p => p.id === c.p) || w[0], b = w.find(p => p !== a), [x, y] = r.spot, many = w.length, dog = dogs(g) ? .88 : 1, k_ = care([a]) * (a.skill === 'scavenge' ? .85 : 1) * dog, gun = w.find(p => p.skill === 'fight') || a, aim = care([gun]) * (gun.skill === 'fight' ? .72 : 1) * dog, out = [], miss = 'gets away', big_ = F.food > 5;
    if (shot(r) && big_) out.push({ label: `Shoot it`.replace('it', c.k === 'goose' ? 'one' : 'it'), cost: `1 ammunition. Everything round here will hear it`, by: [gun.id], miss, risk: clamp((c.k === 'goose' ? .28 : .2) * aim, .05, .8), beats: [`${gun.name} lies down in the grass, and takes a while to get comfortable.`, `${gun.name} breathes out.`, 'The shot’s very loud.'], act: hit => { r.ammo--; heat(g, x, y, .1); S.hear(g, x, y, 320, .75); if (hit) { missed(g, r); r.next += 25; return `${gun.name} missed. Everything in the park heard it. It’ll be a while before anything comes out again.`; } return `${gun.name} got it with the first shot.${bag(g, r, c.k)}`; } });
    if (bow(g) && c.k !== 'pigeon') out.push({ label: 'Use the bow', cost: 'No noise at all', by: [gun.id], miss, risk: clamp((bow(g) >= 1 ? .24 : .34) * aim, .05, .8), beats: [`${gun.name} takes an arrow out, and wets a finger to see which way the wind’s going.`, `${gun.name} pulls the string back and holds it.`], act: hit => { if (hit) { missed(g, r, .5); return `The arrow went into the ground a metre short. ${gun.name} went and got it back, but ${c.k === 'goose' ? 'the geese have' : 'it’s'} gone.`; } return `The arrow hit it behind the shoulder, and it hardly made a sound.${bag(g, r, c.k)}`; } });
    if (c.k === 'deer' && many >= 3) out.push({ label: `Drive it towards ${b.name}`, cost: 'The rest of them make a noise on the other side', by: w.map(p => p.id), miss, risk: clamp(.38 * k_, .05, .8), beats: [`${b.name} hides behind a tree with a spear.`, `${sentence(w.filter(p => p !== b).map(p => p.name))} walk towards it in a line, clapping.`, `It runs, and it’s running the right way.`], act: hit => { S.hear(g, x, y, 90, .5); if (hit) { missed(g, r); return `It went past ${b.name}, close enough to touch, and over the railings.`; } return `It ran straight on to the spear, and knocked ${b.name} flat. ${b.name} is fine.${bag(g, r, c.k)}`; } });
    out.push({ label: h.label, cost: h.cost, by: b ? [a.id, b.id] : [a.id], miss, risk: clamp(h.risk * k_ * (many > 3 ? 1.12 : 1), .05, .85), beats: h.beats[0].map(t => fill(t, a, b)), act: hit => {
      if (h.wait) { r.wait += h.wait; } if (h.loud) S.hear(g, x, y, h.loud, .4); if (!hit) return `${fill(next(g, 'yes' + c.k, h.yes), a, b)}${bag(g, r, c.k)}`;
      missed(g, r); if (h.gore && R(g) < h.gore) return `It swung round instead of running, and caught ${a.name} with its antlers. ${gash(g, a, 18 + R(g) * 22, 'after a deer turned on them')}`; return fill(next(g, 'no' + c.k, h.no), a, b); } });
    out.push({ label: 'Leave it, and keep looking', cost: big_ ? 'There might be an easier one' : 'There might be something bigger', act: () => { missed(g, r, .15); return big_ ? 'They let it go, and went on through the trees.' : 'They left them alone and kept walking.'; } });
    out.push({ label: 'Go home', cost: Object.keys(r.got).length ? `With ${gotten(r.got)}` : 'With nothing', act: () => { r.hunt.done = true; return ''; } }); return out;
  },
  grass(g, r, c) {
    const w = party(g, r), p = w.find(q => q.id === c.p) || w[0], b = w.find(q => q !== p), q = c.gid && group(g, c.gid), n = c.n, it = n > 1 ? 'them' : 'it', all = n > 2 ? 'all of them' : n > 1 ? 'both of them' : 'it', k = 1 + (n - 1) * .35, done = () => { if (q) { S.killed(g, q.n); gone(g, q); } if (r.hunt) use(g, r.hunt, .4); }, odds = v => clamp(fight(g, r, v * k), .04, .75), then = t => / didn’t make it/.test(t) ? t : `${t} They killed ${all}.`; if (c.gid && !q || !p) return [{ label: 'It’s over', act: () => '' }];
    return [
      { label: b ? 'All go for ' + it : 'Fight ' + it, cost: b ? 'Whoever’s nearest could get hurt' : `${p.name}, alone`, by: b ? [p.id, b.id] : [p.id], risk: odds(b ? .24 : .36), beats: b ? [`${b.name} runs across the grass.`, `${b.name} gets hold of ${it} by the collar and pulls.`] : [`${p.name} gets an arm free.`, `${p.name} hits ${it}, and hits ${it} again.`], act: hit => { done(); return hit ? then(hurt(g, r, 'fighting in the park', b ? [p, b] : [p])) : `They killed ${all}. Nobody’s hurt.`.replace(/^They/, b ? 'They' : p.name).replace(' Nobody’s hurt.', b ? ' Nobody’s hurt.' : ''); } },
      ...(shot(r) ? [{ label: 'Shoot ' + it, cost: `${Math.min(n, Math.floor(r.ammo))} ammunition, and there’ll be nothing left to hunt`, by: [(b || p).id], risk: odds(.1), beats: [`“Keep still!” shouts ${(b || p).name}.`, 'The noise goes all the way across the park.'], act: hit => { r.ammo -= Math.min(n, Math.floor(r.ammo)); const [x, y] = near(r); heat(g, x, y, .1); S.hear(g, x, y, 300, .7); done(); if (r.hunt) r.hunt.done = true; return hit ? then(hurt(g, r, 'fighting in the park', [p])) : `That was the end of ${it}. Everything else in the park has gone, so they’re heading home.`; } }] : []),
      { label: 'Get free and run', cost: 'That’s the end of the hunt', by: [p.id], risk: odds(.17), beats: [`${p.name} kicks as hard as possible.`, 'Something rips.'], act: hit => { if (q) S.scatter(g, q); if (r.hunt) r.hunt.done = true; const t = hit ? hurt(g, r, 'running from the dead', [p]) : ''; return hit ? / didn’t make it/.test(t) ? t : `${t} They all got away, and they’re going home.` : `${p.name} got free, and they ran. They’re going home.`; } }];
  },
  litter(g, r, c) {
    const p = party(g, r).find(q => q.id === c.p) || party(g, r)[0], food = r.bag.food || 0; return [
      { label: 'Take them home', cost: food >= 2 ? 'It’ll take 2 food to get her to come' : 'They’ve got nothing to give her', by: [p.id], risk: food >= 2 ? .08 : .4, miss: 'she bites', beats: [`${p.name} sits down on the path, a few metres away, and waits.`, food >= 2 ? `${p.name} holds out a bit of meat.` : `${p.name} holds out a hand.`, 'She looks at it for a long time.'], act: hit => { if (food >= 2) { r.bag.food -= 2; r.fresh = Math.max(0, (r.fresh || 0) - 2); } if (hit) return `She bit ${p.name}, and took the pups off into the bushes. ${gash(g, p, 8 + R(g) * 8, 'after a dog bite')}`; (g.finds ||= []).push({ k: 'kennels', id: 0, title: 'the park', x: Math.round(r.spot[0]), y: Math.round(r.spot[1]), state: 'moving', run: r.id, t: Math.floor(g.t) }); r.pups = true; return `She ate it out of ${p.name}’s hand. After that she got up and followed them, and the pups came too.`; } },
      { label: 'Leave them alone', cost: 'They’ve lasted this long', act: () => 'They went round the other way. She put her head back down.' }];
  },
  dogs(g, r, c) {
    const w = party(g, r), p = w.find(q => q.id === c.p) || w[0], half = Math.ceil((r.bag.food || 0) / 2); return [
      { label: 'Drop some of the meat', cost: `They’d lose ${half} food`, act: () => { r.bag.food -= half; r.fresh = Math.max(0, (r.fresh || 0) - half); return 'The dogs stopped to fight over it, and nobody followed them after that.'; } },
      ...(r.ammo >= 1 ? [{ label: 'Shoot over their heads', cost: '1 ammunition, and it’s loud', by: [p.id], risk: .06, beats: [`${p.name} turns round, and fires into the air.`, 'It echoes all the way down the street.'], act: hit => { r.ammo--; const [x, y] = at(r); heat(g, x, y, .1); S.hear(g, x, y, 260, .7); return hit ? `Most of them ran. One didn’t. ${gash(g, p, 14 + R(g) * 16, 'after dogs attacked them')}` : 'They scattered. They won’t have been the only things that heard it, though.'; } }] : []),
      { label: 'Shout, and throw stones', cost: 'They might not be frightened', by: w.map(q => q.id), risk: clamp(.14 + c.n * .045 - w.length * .05 + (w.some(q => q.skill === 'fight') ? -.06 : 0), .08, .6), beats: [`“Go on! Get away!” shouts ${p.name}.`, 'The one at the front puts its head down, and keeps coming.', 'Everybody throws at once.'], act: hit => { const q = pick(g, w); const [x, y] = at(r); S.hear(g, x, y, 90, .5); return hit ? `They went for ${q.name}. It took everybody to get them off. ${gash(g, q, 20 + R(g) * 22, 'after dogs attacked them')}` : 'One of the stones hit the big one on the nose. It yelped, and they all went.'; } }];
  }
};
const at = r => r.path.pts[Math.min(r.path.pts.length - 1, Math.max(0, Math.round(r.d / Math.max(1, r.path.len) * (r.path.pts.length - 1))))];
export const smells = (g, r) => { if (!r.hunted || !r.home || r.trailed || (r.bag.food || 0) < 9 || r.d < r.path.len * .35 || r.path.len < 160) return false; r.trailed = true; return day(g.t) > 2 && R(g) < .3; };

/* Getting it home, and eating it before it goes off */
export const gotten = got => { const a = Object.entries(got || {}).sort((p, q) => GAME[q[0]].food - GAME[p[0]].food).map(([k, n]) => k === 'pigeon' ? 'pigeons' : k === 'rabbit' ? n > 1 ? `${COUNT[n * 2]?.toLowerCase() || n * 2} rabbits` : 'two rabbits' : n === 1 ? GAME[k].one : `${COUNT[n]?.toLowerCase() || n} ${GAME[k].some.replace('muntjac deer', 'muntjac')}`); return sentence(a); };
export function landed(g, r) {                                       // they're in the door with it. What the butcher's makes of it
  const f = Math.floor(Math.min(r.fresh || 0, r.bag.food || 0)); if (r.pups) { const p = g.finds?.find(q => q.k === 'kennels'); if (p) { p.state = 'home'; delete p.run; } } if (!f) return 0; const more = Math.round(f * .5 * Math.min(1, doing(g, 'butcher')) * (doing(g, 'butcher') >= 1 ? 1 : .9)); g.stock.food += more; (g.meat ||= []).push({ n: f + more, t: Math.floor(g.t) }); mark(g, 'meat', Math.min(8, 3 + f / 4), 'Fresh meat', 1.5); return more;
}
export const eaten = (g, n) => { for (const m of g.meat || []) { const k = Math.min(n, m.n); m.n -= k; n -= k; if (n <= 0) break; } if (g.meat) { g.meat = g.meat.filter(m => m.n > .05); if (!g.meat.length) delete g.meat; } };
export const keeps = g => { const d = doing(g, 'smokehouse'); return d >= 1 ? Infinity : d > 0 ? 7 * DAY : 2.25 * DAY; };
export const fresh = g => (g.meat || []).reduce((s, m) => s + m.n, 0), offin = g => { const k = keeps(g); return g.meat?.length && k < 1e8 ? (g.meat[0].t + k - g.t) / DAY : null; };
export function rot(g) {                                             // every morning
  if (!g.meat) return; const k = keeps(g), bad = g.meat.filter(m => g.t - m.t > k), n = Math.min(Math.floor(bad.reduce((s, m) => s + m.n, 0)), Math.floor(g.stock.food)); g.meat = g.meat.filter(m => !bad.includes(m)); if (!g.meat.length) delete g.meat; if (n < 1) return; g.stock.food -= n; g.spoiled = Math.floor(g.t); note(g, `${n} food had gone off. It was meat, and it doesn’t keep.`, 'hurt'); g.toast = g.log.at(-1).text;
}
// The shed with the wire in it, and whatever was in the snares this morning
export const snared = (g, list) => { const d = doing(g, 'snares'); if (!d || !list?.length) return 0; const q = list.filter(q => q.away < 900).sort((a, b) => b.ha / (200 + b.away) - a.ha / (200 + a.away))[0]; if (!q || left(g, q) < 1) return 0; use(g, q, Math.min(1, most(q) * .11)); return Math.round(clamp(1.2 + Math.sqrt(q.ha) * .55, 1.5, 5) * d); };
