// The one thing worth saying right now, who'd say it, and what to do about it. No screen in here.
import { days, day, hour, home, living, need, out, rich, siteDanger, MAXBOARDS } from './sim.js';
import { GOODS, expect } from './stock.js';
import { canClaim, doing, next, suits, unfinished, JOB, FITOUT, thrift, enclosed } from './hold.js';

export const mins = b => Math.max(1, Math.round(b.away * 1.35 / 55)), called = b => b.name || `${b.what === 'House' || b.what === 'Shed' ? 'a' : 'the'} ${b.what.toLowerCase()}${b.street ? ` on ${b.street}` : ' round the corner'}`;
// Where they'd go for something: worth the walk, and not suicidal
export function seek(g, k, near, calm = 1) {
  let best = null, top = 0; for (const b of near) { if (b.away < 12 || b.id === g.base.id || b.area < 25) continue; const p = g.places[b.id], n = p ? p.left[k] : expect(b, rich(g))[k] || 0; if (n < 2) continue; const all = GOODS.reduce((s, q) => s + (p ? p.left[q] : expect(b, rich(g))[q] || 0), 0), v = (Math.min(n, 16) + Math.min(all, 20) * .25) / (130 + b.away) * (1 - Math.min(.9, siteDanger(g, b) * calm)) * (p?.nest ? .6 : 1) * (b.name ? 1.25 : 1); if (v > top) { top = v; best = b; } }
  return best;
}
const say = (g, a) => a[(day(g.t) * 7 + g.people.length + (g.runsDone || 0)) % a.length], by = (g, skill) => { const h = home(g); return h.find(p => p.skill === skill) || h[0]; };
const FOR = {
  water: [['We’ll be out of water by tonight. {B}, {m} away. I’ll carry.', 'I’ve started looking at the vase. {B}. Please.', 'Nobody’s had a proper drink since yesterday. {B} should have some.'], ['Water’s going faster than I’d like. {B} might have some.', 'I’d feel better with more water in. {B}’s not far.']],
  food: [['That was the last tin. {B}, {m} if we’re quick.', 'I dreamt about toast. {B}. Let’s just go.', 'There’s half a packet of rice and four people. {B}?'], ['We could do with more in the cupboard. {B}, maybe.', '{B}’s only {m} away. Might still have something.']]
};
export function matter(g, near, ground) {
  const h = hour(g.t), at = home(g), hushed = k => (g.hush?.[k] || 0) > g.t, fill = (t, b) => { const c = b && called(b); return b ? t.replace('{B}', c[0].toUpperCase() + c.slice(1)).replace('{b}', c).replace('{m}', mins(b) < 2 ? 'a minute' : mins(b) + ' minutes') : t; }, light = h >= 5.5 && h < 18.5, free = at.filter(p => p.hp >= 30 && p.tired < 85), all = [];
  if (!at.length) return null; const go = (key, p, text, b) => b && all.push({ key, p, text: fill(text, b), act: 'Go there', kind: 'go', b });
  if (!g.runsDone && !g.raids && day(g.t) === 1 && free.length > 1 && light) go('first', by(g, 'scavenge'), 'We’ve enough for a day or two, if nobody’s greedy. {B} is {m} away. I’ll go, if somebody’ll come with me.', seek(g, 'water', near, 1.6) || seek(g, 'food', near));
  const e = g.errand; if (e?.state === 'ask' && at.some(p => p.id === e.who) && !hushed('errand')) all.push({ key: 'errand', p: at.find(p => p.id === e.who), text: e.text, act: 'We’ll look', kind: 'errand', at: [e.x, e.y] });
  const hurt = at.find(p => p.wound); if (hurt && g.stock.medicine < 1 && light) go('medicine', by(g, 'heal'), `${hurt.name}’s bleeding and I’ve nothing to put on it. {B}. Now, if we can.`, seek(g, 'medicine', near));
  for (const k of ['water', 'food']) { const d = days(g, k); if (d < 1.15 && light && free.length) go(k, by(g, k === 'water' ? 'heal' : 'scavenge'), say(g, FOR[k][0]), seek(g, k, near)); }
  if ((h >= 18.5 || h < 5) && !at.some(p => p.task === 'watch')) { const p = [...at].filter(p => p.hp > 30).sort((a, b) => a.tired - b.tired)[0]; if (p) all.push({ key: 'watch', p, text: say(g, ['It’s getting dark. I’ll sit up, if you like.', 'Somebody should watch tonight. I don’t sleep anyway.', 'I’ll take the window. Wake me never.']), act: 'You take it', kind: 'task', task: 'watch' }); }
  if (light && g.stock.materials >= 2 && g.boards < 5 && !at.some(p => p.task === 'board') && !next(g)) { const p = by(g, 'build'); all.push({ key: 'board', p, text: say(g, ['Those windows are just glass. Give me an hour and some planks.', 'A child could get in that door. Let me at it.']), act: 'Board it up', kind: 'task', task: 'board' }); }
  if (ground && light && unfinished(g).length && !at.some(p => p.task === 'wall')) { const p = by(g, 'build'); if (g.stock.materials >= 1) all.push({ key: 'crew', p, text: 'That barricade’s not going to finish itself.', act: `Put ${p.name} on it`, kind: 'task', task: 'wall' }); else go('materials', p, 'We’ve run out of timber halfway up. {B} would have some.', seek(g, 'materials', near)); }
  if (ground && day(g.t) >= 2 && light && !g.walls.length) all.push({ key: 'build', p: by(g, 'build'), text: g.first || 'They just walk up and down out there like it’s theirs. Let’s shut the road.', act: 'Show me', kind: 'build' });
  if (light && g.stock.fuel >= 1 && days(g, 'water') < 2.5 && !at.some(p => p.task === 'boil') && at.length > 1) { const p = [...at].sort((a, b) => b.tired - a.tired).find(p => p.task === 'rest'); if (p) all.push({ key: 'boil', p, text: 'There’s a water butt out the back. I could boil some, if we can spare the fuel.', act: 'Go on, then', kind: 'task', task: 'boil' }); }
  for (const k of ['water', 'food']) if (days(g, k) < 3 && light && h < 16.5 && free.length > 1) go(k, by(g, k === 'water' ? 'heal' : 'scavenge'), say(g, FOR[k][1]), seek(g, k, near, 1.2));
  if (light && h < 16 && free.length > 1 && day(g.t) >= 3) { const c = near.filter(b => b.away < 120 && canClaim(g, b) && siteDanger(g, b) < .6 && suits(b).some(j => !doing(g, j)))[0]; if (c) { const j = suits(c).find(j => !doing(g, j)); all.push({ key: 'claim', p: by(g, 'build'), text: fill(`{B} is right there. Clear it out and we’d have ${{ beds: 'proper beds', kitchen: 'a real kitchen', infirmary: 'somewhere to patch people up', workshop: 'a workshop', water: 'somewhere to catch rain', lookout: 'a lookout', armoury: 'somewhere for the guns' }[j]}.`, c), act: 'Have a look', kind: 'see', b: c }); } }
  if (light && g.stock.medicine < 2 && h < 15 && free.length > 1) go('medicine', by(g, 'heal'), 'I’d like more in this bag than plasters. {B}, when we’ve a minute.', seek(g, 'medicine', near));
  if (light && g.stock.materials < 6 && h < 15 && free.length > 1 && day(g.t) >= 2) go('materials', by(g, 'build'), 'I can’t build out of nothing. {B} would have timber.', seek(g, 'materials', near));
  if (ground && g.zone && light && !unfinished(g).length && g.stock.materials >= 10 && g.t - (g.zone.grew ?? g.zone.since) > 2880) all.push({ key: 'grow', p: by(g, 'build'), text: 'I’ve got timber and nothing to nail it to. We could push out a street.', act: 'Show me', kind: 'build' });
  return all.find(m => m.kind === 'errand' || !hushed(m.key)) || null;
}
