// Plays whole games on its own from different parts of London: node tests/balance.mjs [place] [games] [person|slow|idle|careful|greedy] [open]
// "auto" leaves people to search on their own. "open" never builds a barricade, to see what they're worth
import { around, sim, site, stock, streets, crowds, ground, holding as H, dead } from './world.mjs';
import { raid } from './raider.mjs';
const { greens } = await import(new URL('../web/js/greens.js', import.meta.url)), T = await import(new URL('../web/js/game/town.js', import.meta.url)), Hu = await import(new URL('../web/js/game/hunt.js', import.meta.url));
const Morale = await import(new URL('../web/js/game/morale.js', import.meta.url));
const PLACES = { soho: [-.1335, 51.5135], brixton: [-.1145, 51.4625], tower: [-.0759, 51.5081], walthamstow: [-.021, 51.584], bigginhill: [.034, 51.313], barnes: [-.243, 51.472] };
const [, , where = 'brixton', games = 8, style = 'person', ...more] = process.argv, open = more.includes('open'), hands = !more.includes('auto'), near = await around(...PLACES[where]), { GOODS } = stock, LAST = +(process.env.LAST || 45);
const base = near.find(b => b.what === 'Pub') || near.find(b => b.ratings[0].score >= 3), memo = new Map(), bad = [], curve = {}, rows = [], raids = [];
await streets.load(base.x - 1100, base.y - 1100, base.x + 1100, base.y + 1100); H.world.near = near.filter(b => Math.hypot(b.x - base.x, b.y - base.y) < 700); H.world.greens = await greens(base.x, base.y);
const wild = q => ({ id: q.id, x: q.x, y: q.y, kind: 'park', title: Hu.called(q), area: 60, floors: 1, cover: 1, look: true, hunt: { id: q.id, ha: q.ha, what: q.what, name: Hu.called(q), spots: q.spots } });
// The usual way, unless there's a horde known to be standing in it. The planner does the same for a player
const path = async (a, b, mode, g) => { const k = a.id + '>' + b.id + mode; if (!memo.has(k)) memo.set(k, await streets.route(a, b, mode, crowds.crowd)); const p = memo.get(k), l = g && p ? dead.known(g).filter(q => q.n >= 8) : []; return l.some(q => dead.blocks(p, q)) ? await streets.route(a, b, mode, crowds.crowd, ...dead.avoid(l, 14)) || p : p; };
const shy = 'person slow idle'.includes(style) ? .26 : .13, perDay = { person: 4, slow: 3, idle: 2 }[style] || 99, soft = /Turn back|Leave it$|Drop/;
const RINGS = [30, 60, 100, 150, 210].map(size => ground.ring(base, { size })).filter(r => r && !r.zone.open).map(r => ({ ...r, n: H.shutIn(r.zone).length }));
const T0 = performance.now();

for (let n = 1 + +(process.env.FROM || 0); n <= +games + +(process.env.FROM || 0) && performance.now() - T0 < +(process.env.MS || 50000); n++) {
  const g = sim.begin(site(base), n * 7919, hands), seen = {}, gone = new Set([base.id]), out = { closed: 0, shut: 0, sieges: 0, breaches: 0, claimed: 0 }; let day0 = 0, today = 0, on = 0, asked = 0, hits = 0, sent = 0, walked = 0, was = null, stage = 0, took = 0, stuck = 0;
  const rounds = new Set();
  while (sim.day(g.t) <= LAST && !sim.over(g)) {
    if (g.event?.kind === 'inside') { const r = g.runs.find(q => q.id === g.event.run); g.event = null; if (r) { const l = await raid(g, r); raids.push(l); hits += l.hits; if (!g.places[r.stops[Math.min(r.leg, r.stops.length - 1)].id]?.all) gone.add(r.stops[r.leg].id); } continue; }
    if (g.event) { if (g.event.kind === 'closed') out.closed ||= sim.day(g.t); if (g.event.kind === 'claimed') out.claimed++; if (g.event.kind === 'hauled') out.hauled = (out.hauled || 0) + 1; if (g.event.hunted) { out.hunts = (out.hunts || 0) + 1; out.meat = (out.meat || 0) + g.event.hunted.fresh; } g.event = null; }
    if (dead.outside && g.t % 10 === 0 && g.dead) { const o = sim.home(g).length && dead.outside(g).length; if (o) { if (!stuck) out.stuck = (out.stuck || 0) + 1; stuck += 10; out.mins = (out.mins || 0) + 10; out.long = Math.max(out.long || 0, stuck); } else stuck = 0; }
    if (was && !g.zone) out.breaches++; was = g.zone;
    for (const r of g.runs) if (r.round && !rounds.has(r.round)) { rounds.add(r.round); out.round = (out.round || 0) + 1; }
    if (g.ask) {
      const a = g.ask, o = sim.options(g), r = g.runs.find(q => q.id === a.run); asked++; { const k = a.kind + (a.kind === 'crowd' ? a.c.big ? a.c.met ? ' known' : ' new' : ' small' : ''); seen[k] = (seen[k] || 0) + 1; } if (a.kind === 'siege' && !a.c.round) out.sieges++;
      if (!o.length || o.some(x => x.risk !== undefined && !(x.risk > 0 && x.risk < 1))) bad.push(a.kind);
      const cost = x => (x.risk ?? x.odds ?? 0) + (/^Fight them from/.test(x.label) ? .3 : 0) + (/^Everybody into/.test(x.label) ? .45 : 0) + (/^Leave them there/.test(x.label) ? .2 : 0) + (soft.test(x.label) ? shy : 0) + (/^Keep quiet/.test(x.label) ? .16 : 0) + (/^Fall back/.test(x.label) ? .5 : 0) + (/^Drop it/.test(x.label) ? .1 : 0) + (/^Let (them|\S+) in/.test(x.label) && Math.min(sim.days(g, 'food'), sim.days(g, 'water')) < 2.2 ? .5 : 0) + (/^(Give them something|Put them in|Keep \S+ with)/.test(x.label) ? .1 : 0) + (/^(Let them take what|Say no$|Take \S+ back|We can’t pay|Give \S+ back)/.test(x.label) ? .34 : 0) + (/^(Put the bags|Go and help|Tell them (that’s|to go|\S+ is staying))/.test(x.label) ? .24 : 0); let best = 0; o.forEach((x, i) => { if (cost(x) < cost(o[best])) best = i; });
      if (a.kind === 'game') { const k = o.map((x, i) => [x.risk, i]).filter(x => x[0] < .62).sort((p, q) => p[0] - q[0])[0]; best = k ? k[1] : o.findIndex(x => /^Leave/.test(x.label)); } if (a.kind === 'litter') best = 0;
      if (/Leave it$/.test(o[best].label) && r) gone.add(r.stops[r.leg].id); if (sim.choose(g, best).hit) hits++; continue;
    }
    const h = sim.hour(g.t), at = sim.home(g);
    if (g.t % 30 === 0) {
      if (h === 7 && !open && sim.day(g.t) >= 2 && !H.unfinished(g).length) {                    // a ring, then a bigger one once that's settled
        const i = g.zone ? RINGS.findIndex(r => r.n > g.zone.ids.length * 1.6 && sim.day(g.t) > stage + 5) : RINGS.findIndex(r => r.n >= 8); if (i >= 0) { const old = g.walls.filter(w => w.made > 0), r = ground.ring(base, { size: [30, 60, 100, 150, 210][i], walls: old }); if (r && r.add.length && H.price(g, r.add) < 45) { H.plan(g, r.add); stage = sim.day(g.t); } }
      }
      if (h === 9 && g.stock.materials >= 7 && !H.unfinished(g).length && !H.all(g).some(b => b.work)) { const b = [...H.all(g)].find(b => !b.job); if (b) { const can = T.kinds(g, b), j = [...T.waiting(g), ...H.suits(b), 'kitchen', 'water', ...can.filter(k => !H.BASIC.includes(k) && H.fine(b, k)), 'infirmary', 'beds', ...can].find(j => can.includes(j) && !H.doing(g, j)); if (j) { H.fitOut(g, b, j); out.uses = (out.uses || new Set()).add(j); } } }
      if (on !== sim.day(g.t)) { on = sim.day(g.t); today = 0; }
      if (h >= 7 && h < 16.5 && today < perDay + (perDay < 9 ? Math.max(0, Math.floor((sim.living(g).length - 4) / 2)) : 0)) {
        const ok = at.filter(p => sim.fit(p) && p.hp > 45 && p.tired < 62 && !p.wound).sort((a, b) => (a.task === 'wall') - (b.task === 'wall') || a.tired - b.tired), short = Math.min(sim.days(g, 'food'), sim.days(g, 'water')); if (h === 7 && day0 !== sim.day(g.t)) { day0 = sim.day(g.t); if (short < 1) for (const id in g.places) if (g.places[id].all) gone.delete(+id); }
        const go = ok.slice(0, 2), mode = style === 'greedy' ? 'fast' : 'quiet', worth = b => { const e = g.places[b.id]?.left || (g.places[b.id] ? {} : stock.expect(b, sim.rich(g))); return Math.min(18, GOODS.reduce((s, k) => s + (e[k] || 0) * .6 * ({ food: 1, water: 1, medicine: 1.5, materials: H.unfinished(g).length ? 1 : .4, fuel: .6, ammo: .6 }[k]) / (.4 + g.stock[k] / 26), 0)); };
        if (go.length === 2 && took !== sim.day(g.t) && h >= 9) {                                 // take somewhere next door
          const c = H.world.near.filter(b => !gone.has(b.id) && H.canClaim(g, b) && sim.siteDanger(g, b, g.t, sim.guess) < .6 && worth(b) > .5 && !(g.places[b.id] && !g.places[b.id].all)).sort((a, b) => worth(b) - worth(a))[0];
          if (c) { const a = await path(base, c, mode, g), z = await path(c, base, mode, g); took = sim.day(g.t); if (a && z) { sim.send(g, { who: go.map(p => p.id), mode, stops: [site(c)], legs: [a], homes: [z], claim: true }); continue; } }
        }
        if (ok.length >= 2 && !more.includes('nohunt') && sim.day(g.t) >= 3 && h >= 8 && h < 13 && g.hunted !== sim.day(g.t) && sim.days(g, 'food') < 4 && at.length > 2) {      // the park, most days they could do with the food
          g.hunted = sim.day(g.t); const q = Hu.best(g, H.world.greens), s = q && wild(q), a = s && await path(base, s, mode, g), z = a && await path(s, base, mode, g); if (z) { sim.send(g, { who: go.map(p => p.id), mode, stops: [s], legs: [a], homes: [z], armed: g.stock.ammo > 2 }); today++; continue; }
        }
        if (ok.length >= 2 && (at.length > 2 || short < 1.5 || sim.living(g).length <= 2) && (short < 4 || g.stock.medicine < 3 || h < 10 || H.unfinished(g).length && g.stock.materials < 3)) {
          const value = b => worth(b) / (35 + b.away / 22) * (1 - (style === 'greedy' ? .5 : 1) * sim.siteDanger(g, b, g.t, sim.guess)), all = near.filter(b => !gone.has(b.id) && !(g.places[b.id] && !g.places[b.id].all)).slice(0, 900).map(b => [value(b), b]).sort((a, b) => b[0] - a[0]), c = all[0]?.[1], c2 = shy > .2 && c && all.slice(1, 60).filter(x => Math.hypot(x[1].x - c.x, x[1].y - c.y) < 250)[0]?.[1];
          if (c) { const st = c2 ? [c, c2] : [c], legs = [], homes = []; for (const [i, q] of st.entries()) { legs.push(await path(i ? st[i - 1] : base, q, mode, g)); homes.push(await path(q, base, mode, g)); } if (legs.some(l => !l)) { gone.add(c.id); if (c2) gone.add(c2.id); continue; } const a = legs[0], who = go.map(p => p.id), o = { who, mode, stops: st.map(site), legs, homes, want: H.next(g) && g.stock.materials < 6 && short > 2 ? 'materials' : 'need' }, f = sim.forecast(g, { ...o, legs: [...legs, homes.at(-1)] }); if (sim.hour(f.back) < 20 && f.back - g.t < 720) { sim.send(g, o); sent++; today++; walked += a.len; } }
        }
      }
    }
    if (g.t % 180 === 0 && sim.living(g).length > 1) (out.mood ||= [0, 0, 0, 0])[Morale.level(g)]++;
    sim.tick(g); if (h === 12 && [2, 4, 6, 8, 10, 15, 20, 25, 30, 40].includes(sim.day(g.t))) (curve[sim.day(g.t)] ||= []).push([sim.days(g, 'food'), sim.days(g, 'water'), sim.living(g).reduce((s, p) => s + p.hp, 0) / 4, g.stock.medicine, g.stock.materials, (g.dead || []).length]); if (h === 12 && g.zone) out.shut++; out.most = Math.max(out.most || 0, sim.living(g).length);
    for (const k of GOODS) if (!(g.stock[k] >= 0)) bad.push(k + ' ' + g.stock[k]); for (const p of g.people) if (!(p.hp >= 0 && p.hp <= 100)) bad.push('hp ' + p.hp); for (const q of g.dead || []) if (!(q.n >= 1 && Number.isFinite(q.x + q.y))) bad.push('group ' + JSON.stringify(q).slice(0, 90)); if (g.zone && (g.dead || []).some(q => !q.pts && q.rest < 3 && H.behind(g, q.x, q.y)) && !g.ask && !g.sweep) out.leak = (out.leak || 0) + 1;
    if (bad.length > 5) break;
  }
  const d = sim.day(g.t); rows.push({ d, most: out.most,  asked: asked / d, sent: sent / d, hits, walk: walked / (sent || 1), first: Math.min(...g.people.filter(p => p.dead).map(p => sim.day(p.dead.t)), 99), how: g.people.filter(p => p.dead).map(p => p.dead.how), seen, size: JSON.stringify(g).length, ...out, held: g.held.length, left: (g.left || []).length, sides: g.walls.length, stage: T.stage(g), found: (g.finds || []).length, home: (g.finds || []).filter(f => f.state === 'home').length, idea: Object.keys(g.can || {}).length });
}
const med = k => { const v = rows.map(r => r[k] || 0).sort((a, b) => a - b); return v[v.length >> 1]; }, how = {}, kinds = {}; for (const r of rows) { for (const h of r.how) how[h] = (how[h] || 0) + 1; for (const [k, v] of Object.entries(r.seen)) kinds[k] = (kinds[k] || 0) + v; }
const avg = f => (raids.reduce((t, l) => t + f(l), 0) / (raids.length || 1)).toFixed(2); const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / rows.length).toFixed(1)).join(', ');
const many = rows.map(r => r.most).sort((a, b) => a - b); console.log(`${where} ${style}${open ? ' no barricades' : ''}, ${base.title}: days ${rows.map(r => r.d).sort((a, b) => a - b).join(' ')} | middle ${med('d')}, first death day ${med('first')}, most people ${many.join(' ')}, choices a day ${med('asked').toFixed(1)}, runs a day ${med('sent').toFixed(1)}, hurt ${med('hits')}, walk ${Math.round(med('walk'))} m, save ${Math.round(med('size') / 1000)} KB, ${Math.round((performance.now() - T0) / rows.length)} ms a game
   ring: closed on day ${rows.map(r => r.closed || '–').join(' ')} | shut ${med('shut')} days, sieges ${med('sieges')}, broken ${med('breaches')}, taken ${med('claimed')}, kept ${med('held')}, barricades at the end ${med('sides')}, leaks ${med('leak')} | rings on offer ${RINGS.map(r => `${r.add.length} for ${r.n}`).join(', ')}
   morale: ${(t => ['very low', 'low', 'steady', 'high'].map((w, i) => `${w} ${Math.round(100 * rows.reduce((s, r) => s + (r.mood?.[i] || 0), 0) / t)}%`).join(', '))(rows.reduce((s, r) => s + (r.mood || []).reduce((a, b) => a + b, 0), 0) || 1)} | left ${med('left')}
   right outside: ${med('stuck')} times, ${(med('mins') / 60).toFixed(0)} hours of ${med('d') * 24}, longest ${(med('long') / 60).toFixed(1)} | went round without asking ${med('round')}
   town: stage ${rows.map(r => r.stage).sort().join(' ')}, ideas ${med('idea')}, finds ${med('found')}, home ${med('home')}, uses ${(a => [...a.reduce((m, u) => m.set(u, (m.get(u) || 0) + 1), new Map())].sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, n]) => k + ' ' + n).join(', '))(rows.flatMap(r => [...(r.uses || [])]))} | hunts ${med('hunts')}, food each ${(rows.reduce((s, r) => s + (r.meat || 0), 0) / Math.max(1, rows.reduce((s, r) => s + (r.hunts || 0), 0))).toFixed(1)}
   raids: ${(raids.length / rows.length).toFixed(0)} a game, turns ${avg(l => l.turns)}, got ${avg(l => l.got)}, hurt ${avg(l => l.hits)}, somebody died in ${raids.filter(l => l.died).length}, street came in ${raids.filter(l => l.street).length}, met ${raids.filter(l => l.met).length} of ${raids.length}
   deaths: ${top(how)}\n   trouble a game: ${top(kinds)}
   day: food, water (days), health, medicine, materials, groups: ${Object.entries(curve).map(([d, v]) => d + ': ' + v[0].map((_, i) => { const q = v.map(x => x[i]).sort((a, b) => a - b); return +q[q.length >> 1].toFixed(i < 2 ? 1 : 0); }).join(' ')).join(' | ')}${bad.length ? '\n   BROKEN: ' + [...new Set(bad)].slice(0, 6) : ''}`);
process.exit(bad.length ? 1 : 0);
