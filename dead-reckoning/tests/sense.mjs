// Does what the game says make sense? Plays whole games on its own, reads everything it says next to what's true at that moment, and complains when they don't match.
// node tests/sense.mjs [place] [days] [seed] prints it all, to be read by a person. With no arguments it plays six games and prints only what's wrong
import { around, sim, site, streets, crowds, holding as H, dead } from './world.mjs'; import { raid } from './raider.mjs';
const web = new URL('../web/js/game/', import.meta.url), M = await import(new URL('matter.js', web)), T = await import(new URL('trouble.js', web)), D = await import(new URL('raid.js', web));
const P = { brixton: [-.1145, 51.4625], soho: [-.1335, 51.5135], walthamstow: [-.0198, 51.5836] };
export async function listen(w, days, seed, tell) {
  const near = await around(...P[w]), base = near.find(b => b.what === 'Pub'); await streets.load(base.x - 1100, base.y - 1100, base.x + 1100, base.y + 1100); H.world.near = near.filter(b => Math.hypot(b.x - base.x, b.y - base.y) < 700).map(b => ({ ...b, away: Math.hypot(b.x - base.x, b.y - base.y) }));
  const g = sim.begin(site(base), seed * 7919, true), memo = new Map(), path = async (a, b) => { const k = a.id + '>' + b.id; if (!memo.has(k)) memo.set(k, await streets.route(a, b, 'quiet', crowds.crowd)); return memo.get(k); }, wrong = [], count = { said: 0, asked: 0, hurt: 0, taken: 0, faded: 0 };
  const st = () => `${w} ${seed}, day ${sim.day(g.t)} ${sim.clock(g.t)}`, say = (k, t) => { count.said++; tell?.(`${st().padEnd(28)} ${k.padEnd(8)} ${t}`); if (/s’s\b|’s’s|undefined|NaN|\{\w\}|\bis dead:|\. ?\.|  /.test(t)) no('odd words', t); }, no = (what, t) => wrong.push(`${st()}: ${what}: ${t}`);
  const send = async (b, claim) => { const who = sim.home(g).filter(p => sim.fit(p) && !p.wound).sort((a, c) => a.tired - c.tired).slice(0, 2).map(p => p.id), a = who.length && await path(g.base, b), z = a && await path(b, g.base); if (z) sim.send(g, { who, mode: 'quiet', stops: [site(b)], legs: [a], homes: [z], claim }); };
  let n = 0, last = '', held = new Set(); const told = new Set(), named = new Set(g.people.map(p => p.id));
  while (sim.day(g.t) <= days && !sim.over(g)) {
    for (n = Math.min(n, g.log.length); n < g.log.length; n++) say('diary', g.log[n].text); if (g.log.length >= 160) n = 160; if (g.toast) { say('flash', g.toast); g.toast = null; }
    for (const p of g.people) if (p.dead && !told.has(p.id) && ['hunger', 'thirst', 'a wound that wouldn’t close'].includes(p.dead.how) && !sim.over(g)) { if (!g.gone?.some(o => o.id === p.id) && !(g.event?.kind === 'died' && g.event.id === p.id)) no('nobody’s told', `${p.name} ${sim.died(p.dead.how)}`); }
    for (const b of g.held) if (!held.has(b.id)) { held.add(b.id); const pl = g.places[b.id]; count.taken++; if (!pl.kept || pl.kept.rooms.some(q => !q[1]) || pl.kept.dead.length || pl.nest) no('taken without clearing it', b.title); } for (const id of held) if (!g.held.some(b => b.id === id)) { held.delete(id); if (!g.lost?.some(b => b.id === id) || g.event?.kind !== 'gotin') no('lost without a word', id); }
    if (g.event) { const e = g.event; g.event = null; if (e.kind === 'inside') { const r = g.runs.find(q => q.id === e.run); if (r) await raid(g, r); } else { say('news', JSON.stringify(e).slice(0, 220)); if (e.kind === 'died') { told.add(e.id); count.faded++; } if (e.kind === 'gotin' && sim.R(g) < .7) { const b = H.world.near.find(b => b.id === e.id); if (b) await send(b, true); } if (e.kind === 'back' && e.took && !Object.keys(e.bag).length && !e.hurt && !e.lost && !e.new && !e.find) no('nothing to show for a building', e.took); } continue; }
    if (g.ask) {
      const a = g.ask, o = sim.options(g), q = a.c.gid && dead.group(g, a.c.gid), knows = q && T.knows(g, q); say('trouble', a.c.text); count.asked++; if (!o.length) no('nothing to be done', a.kind); if (a.kind === 'siege' && !sim.home(g).length) no('who’s holding the door?', a.c.text);
      if (a.kind === 'outside' && knows && /don’t know anyone|hello|bus stop/.test(a.c.text)) no('they do know', a.c.text); if (a.kind === 'swap' && (dead.outside(g).length || sim.dark(g.t))) no('a trader, through that?', a.c.text); if (a.kind === 'van' && a.run) { const r = g.runs.find(q => q.id === a.run); if (Object.values(r.bag).reduce((s, v) => s + v, 0) >= r.cap) no('nowhere to put it', a.c.text); }
      const i = Math.floor(sim.R(g) * o.length), l = o[i].label, res = sim.choose(g, i); say(res.hit ? '  hurt' : '  so', `[${o.map(x => x.label + (x.cost ? ` (${x.cost})` : '')).join(' / ')}] ${l} -> ${res.text}`); n = g.log.length;
      if (res.hit) { count.hurt++; if (!res.died && !g.ask && res.text.split('. ').length < 2) no('did it work?', `${l}: ${res.text}`); } if (res.died && /It took everyone/.test(res.text) && sim.home(g).length < 2) no('everyone who?', res.text); continue;
    }
    if (g.t % 20 === 0) {
      const m = M.matter(g, H.world.near, true); if (m && m.key + m.text !== last) {
        last = m.key + m.text; say('voice', `${m.p.name}: ${m.text} [${m.act}]`); if (sim.asleep(g, m.p)) no('talking in their sleep', `${m.p.name}: ${m.text}`); if (sim.out(g, m.p)) no('talking from down the road', `${m.p.name}: ${m.text}`); if (m.kind === 'outside' && T.knows(g, dead.group(g, m.id)) && /don’t know/.test(m.text)) no('they do know', m.text);
        if (sim.R(g) < .35) M.later(g, m); else { M.agreed(g, m); if (m.kind === 'task') m.p.task = m.task; if (m.kind === 'outside') sim.demand(g, 'outside', null, { gid: m.id }); if (m.kind === 'make' && g.stock.materials > 5) H.fitOut(g, g.base, 'beds'); if (m.kind === 'go') await send(m.b); if (m.kind === 'see') await send(m.b, true); }
      }
      if (sim.day(g.t) > 1 && sim.hour(g.t) > 7 && sim.hour(g.t) < 15 && !g.runs.length && sim.home(g).length > 2 && g.held.length < 3 && sim.R(g) < .04) { const b = H.world.near.find(b => H.canClaim(g, b) && b.id !== g.base.id && b.area < 500); if (b) await send(b, true); }
    }
    sim.tick(g);
  }
  return { wrong, count, day: sim.day(g.t) };
}
const [, , w, days = 9, seed = 3] = process.argv;
if (w) await listen(w, +days, +seed, t => console.log(t)); else {
  const all = [], sum = {}; for (const [p, s] of [['brixton', 3], ['soho', 11], ['walthamstow', 5], ['brixton', 21], ['soho', 34], ['walthamstow', 40]]) { const r = await listen(p, 12, s); all.push(...r.wrong); for (const k in r.count) sum[k] = (sum[k] || 0) + r.count[k]; }
  console.log(`${sum.said} things said, ${sum.asked} choices, ${sum.hurt} went badly, ${sum.taken} buildings taken, ${sum.faded} faded away`); const kinds = {}; for (const l of all) { const k = l.split(': ')[1]; (kinds[k] ||= []).push(l); } for (const k in kinds) console.log(`FAIL  ${k} (${kinds[k].length})  ${kinds[k].slice(0, 3).join(' | ').slice(0, 420)}`); console.log(all.length ? `${all.length} things that don’t make sense` : 'ok    it all makes sense'); process.exit(all.length ? 1 : 0);
}
process.exit(0);
