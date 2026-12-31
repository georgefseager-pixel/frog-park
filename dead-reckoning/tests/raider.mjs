// Goes through a building the way a sensible person would. Used by balance.mjs, or on its own: node tests/raider.mjs [place] [raids]
import { around, sim, site, stock, streets, crowds, holding as H } from './world.mjs';
const web = new URL('../web/js/', import.meta.url), D = await import(new URL('game/raid.js', web)), P = await import(new URL('plan.js', web)), T = await import(new URL('tiles.js', web));
const shapes = new Map(); export async function shape(s) { if (!shapes.has(s.id)) shapes.set(s.id, await T.outline(s.id) || P.box(s)); return shapes.get(s.id); }
export async function raid(g, r, { nerve = .22 } = {}) {
  const s = r.stops[r.leg], z = D.start(g, r, D.plan(g, r, await shape(s))), log = { turns: 0, hits: 0, died: 0, noise: 0, street: 0, met: 0, rooms: z.rooms.length, dead: z.dead.reduce((t, q) => t + q.n, 0) };
  const did = ev => { for (const e of ev || []) { if (e.e === 'hurt') log.hits++; if (e.e === 'died') { log.hits++; log.died++; } if (e.e === 'street') log.street++; if (e.e === 'meet') { log.met++; did(D.join(g, e.item, sim.living(g).length < 7)); } if (e.e === 'dog') did(D.join(g, e.item, true)); if (e.e === 'letter') D.letter(g, e.item); if (e.e === 'big' && !r.claim && Math.min(sim.days(g, 'food'), sim.days(g, 'water')) > 3) D.haul(g, e.item); if (e.e === 'kin') did(D.mercy(g, 'do')); } };
  const way = (from, ok) => { const d = { [from]: [] }, q = [from]; while (q.length) { const i = q.shift(); if (ok(i) && i !== from) return d[i]; for (const { to } of D.beside(z, i)) if (d[to] === undefined && !z.dead.some(a => a.room === to && a.up && z.rooms[to].seen)) { d[to] = [...d[i], to]; q.push(to); } } return ok(from) ? [] : null; };
  did(D.enter(g, z.exits.findIndex(e => !e.locked) >= 0 ? z.exits.findIndex(e => !e.locked) : 0));
  for (let k = 0; k < 90 && g.raid && !z.over; k++) {
    const q = D.here(z), up = q.some(a => a.up), left = D.room(g), odd = q.length ? D.odds(g, 'strike') : 0, items = D.seenItems(g, z.at).filter(t => t.find || t.k && left > 0 || t.box && left > 1 && z.noise < 5), exit = z.exits.findIndex(e => e.room === z.at), full = left <= 0, pressed = z.coming.length || z.dead.some(a => a.up && a.room !== z.at) && D.odds(g, 'strike') > .3; log.turns = z.turn;
    if (q.length && (odd < nerve || up && exit < 0 && !D.beside(z, z.at).length)) { did(D.strike(g)); continue; }
    if (up && sim.party(g, r).length && r.ammo >= 2) { did(D.strike(g, true)); continue; }
    if (!up && items.length && !(pressed && !r.claim)) { did(D.take(g, items.sort((a, b) => (b.find ? 9 : b.n || 5) - (a.find ? 9 : a.n || 5))[0].id)); continue; }
    if (r.claim && D.wanted(g) && D.safe(z)) { did(D.secure(g)); break; }
    if (r.haul && !up || (r.claim ? D.cleared(z) : full || pressed || z.rooms.every(a => a.seen))) { if (exit >= 0) { did(D.leave(g, exit)); break; } const p = way(z.at, i => z.exits.some(e => e.room === i)); if (p?.length) { did(D.go(g, p[0])); continue; } if (q.length) { did(D.strike(g)); continue; } did(D.leave(g, 'window')); break; }
    const p = way(z.at, i => !z.rooms[i].seen && !(D.heard(z, i) && !r.claim)) || way(z.at, i => !z.rooms[i].seen) || way(z.at, i => z.dead.some(a => a.room === i)); if (p?.length) { did(D.go(g, p[0])); continue; }
    if (exit >= 0) { did(D.leave(g, exit)); break; } const e = way(z.at, i => z.exits.some(x => x.room === i)); if (e?.length) did(D.go(g, e[0])); else { did(D.leave(g, 'window')); break; }
  }
  if (g.raid && !z.over) { log.stuck = true; did(D.leave(g, 'window')); } if (z.over) g.raid = null; log.noise = z.made; log.got = Object.values(z.got).reduce((a, b) => a + b, 0); log.killed = z.killed; return log;
}
if (process.argv[1].endsWith('raider.mjs')) {
  const [, , where = 'brixton', many = 300] = process.argv, PLACES = { soho: [-.1335, 51.5135], brixton: [-.1145, 51.4625], bigginhill: [.034, 51.313] }, near = (await around(...PLACES[where], 600)).filter(b => b.area > 25), kinds = {}, base = near.find(b => b.what === 'Pub');
  for (let i = 0; i < +many; i++) { const g = sim.begin(site(base), 1 + i * 7919), b = near[(i * 37) % near.length], day = [1, 5, 15][i % 3]; g.t += (day - 1) * 1440 + 180; g.hands = true; g.raids = i % 9 ? 3 : 0; g.people[0].task = 'rest';
    const s = site(b), leg = { pts: [[base.x, base.y], [b.x + 20, b.y + 20]], len: 300, names: [], main: 0 }, r = sim.send(g, { who: [1 + i % 4, 1 + (i + 1) % 4], mode: 'quiet', stops: [s], legs: [leg], homes: [leg], armed: false }); r.phase = 'inside'; sim.inside(g, s); const cap = r.cap, l = await raid(g, r), k = (['food', 'eats', 'home', 'medicine', 'office', 'station', 'learning'].includes(b.kind) ? b.kind : 'other') + ' day ' + day; (kinds[k] ||= []).push({ ...l, cap }); }
  const avg = (a, f) => (a.reduce((s, x) => s + f(x), 0) / a.length).toFixed(1); for (const [k, a] of Object.entries(kinds).sort()) console.log(k.padEnd(18), String(a.length).padStart(3), 'raids | rooms', avg(a, x => x.rooms), 'dead', avg(a, x => x.dead), 'turns', avg(a, x => x.turns), 'got', avg(a, x => x.got || 0), 'of', avg(a, x => x.cap), 'hurt', avg(a, x => x.hits), 'died', a.filter(x => x.died).length, 'street', avg(a, x => x.street), 'met', a.filter(x => x.met).length, a.some(x => x.stuck) ? 'STUCK ' + a.filter(x => x.stuck).length : '');
}
