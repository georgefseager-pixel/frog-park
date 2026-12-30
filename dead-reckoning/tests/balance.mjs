// Plays whole games on its own from different parts of London: node tests/balance.mjs [place] [games] [person|slow|idle|careful|greedy]
import { around, sim, site, stock, streets, crowds } from './world.mjs';
const PLACES = { soho: [-.1335, 51.5135], brixton: [-.1145, 51.4625], tower: [-.0759, 51.5081], walthamstow: [-.021, 51.584], bigginhill: [.034, 51.313], barnes: [-.243, 51.472] };
const [, , where = 'brixton', games = 12, style = 'person'] = process.argv, near = around(...PLACES[where]), { GOODS } = stock, LAST = 40;
const base = near.find(b => b.what === 'Pub') || near.find(b => b.ratings[0].score >= 3), memo = new Map(), bad = [];
const path = async (a, b, mode) => { const k = a.id + '>' + b.id + mode; if (!memo.has(k)) memo.set(k, await streets.route(a, b, mode, crowds.crowd)); return memo.get(k); };
const curve = {}, rows = [], shy = 'person slow idle'.includes(style) ? .26 : .13, perDay = { person: 4, slow: 3, idle: 2 }[style] || 99;
for (let n = 1; n <= +games; n++) {
  const g = sim.begin(site(base), n * 7919), seen = {}, gone = new Set([base.id]); let day0 = 0, today = 0, on = 0, asked = 0, hits = 0, sent = 0, walked = 0, far = 0, low = 99;
  while (sim.day(g.t) <= LAST && !sim.over(g)) {
    if (g.ask) { const o = sim.options(g); asked++; seen[g.ask.kind] = (seen[g.ask.kind] || 0) + 1; if (!o.length || o.some(x => x.risk !== undefined && !(x.risk > 0 && x.risk < 1))) bad.push(g.ask.kind); let best = 0; o.forEach((x, i) => { if ((x.risk || 0) + (/Turn back|Leave it$|Drop/.test(x.label) ? shy : 0) < (o[best].risk || 0) + (/Turn back|Leave it$|Drop/.test(o[best].label) ? shy : 0)) best = i; }); const a = g.ask, r = g.runs.find(q => q.id === a.run); if (/Leave it$/.test(o[best].label) && r) gone.add(r.stops[r.leg].id); if (sim.choose(g, best).hit) hits++; continue; }
    const h = sim.hour(g.t), at = sim.home(g);
    if (g.t % 30 === 0) {
      if (h === 21) { const w = [...at].sort((a, b) => a.tired - b.tired)[0]; if (w) w.task = 'watch'; }
      if (h === 6) for (const p of at) p.task = 'rest';
      for (const p of at) if (h > 6 && h < 20) p.task = sim.days(g, 'water') < 2 && g.stock.fuel >= 1 && p.tired < 70 ? 'boil' : p.skill === 'build' && g.stock.materials >= 1 && g.boards < 20 && p.tired < 70 ? 'board' : 'rest';
      if (on !== sim.day(g.t)) { on = sim.day(g.t); today = 0; }
      if (h >= 7 && h < 16.5 && today < perDay) {
        const ok = at.filter(p => sim.fit(p) && p.hp > 45 && p.tired < 62 && !p.wound).sort((a, b) => a.tired - b.tired), short = Math.min(sim.days(g, 'food'), sim.days(g, 'water')); if (h === 7 && day0 !== sim.day(g.t)) { day0 = sim.day(g.t); if (short < 1) for (const id in g.places) if (g.places[id].all) gone.delete(+id); }
        if (ok.length >= 2 && (at.length > 2 || short < 1.5 || sim.living(g).length <= 2) && (short < 4 || g.stock.medicine < 3 || h < 10)) {
          const go = ok.slice(0, 2), mode = style === 'greedy' ? 'fast' : 'quiet', worth = b => { const e = g.places[b.id]?.left || (g.places[b.id] ? {} : stock.expect(b)); return Math.min(18, GOODS.reduce((s, k) => s + (e[k] || 0) * .6 * ({ food: 1, water: 1, medicine: 1.5, materials: .4, fuel: .6, ammo: .6 }[k]) / (.4 + g.stock[k] / 26), 0)); };
          const value = b => worth(b) / (35 + b.away / 22) * (1 - (style === 'greedy' ? .5 : 1) * sim.siteDanger(g, b)), all = near.filter(b => !gone.has(b.id) && !(g.places[b.id] && !g.places[b.id].all)).slice(0, 900).map(b => [value(b), b]).sort((a, b) => b[0] - a[0]), c = all[0]?.[1], c2 = shy > .2 && c && all.slice(1, 60).filter(x => Math.hypot(x[1].x - c.x, x[1].y - c.y) < 250)[0]?.[1];
          if (c) { const st = c2 ? [c, c2] : [c], legs = [], homes = []; for (const [i, q] of st.entries()) { legs.push(await path(i ? st[i - 1] : base, q, mode)); homes.push(await path(q, base, mode)); } if (legs.some(l => !l)) { gone.add(c.id); if (c2) gone.add(c2.id); continue; } const a = legs[0], who = go.map(p => p.id), o = { who, mode, stops: st.map(site), legs, homes }, f = sim.forecast(g, { ...o, legs: [...legs, homes.at(-1)] }); if (sim.hour(f.back) < 20 && f.back - g.t < 720) { sim.send(g, o); sent++; today++; walked += a.len; far = Math.max(far, a.len); } }
        }
      }
    }
    sim.tick(g); if (h === 12 && [2, 4, 6, 8, 10, 15, 20, 25, 30].includes(sim.day(g.t))) (curve[sim.day(g.t)] ||= []).push([sim.days(g, 'food'), sim.days(g, 'water'), sim.living(g).reduce((s, p) => s + p.hp, 0) / 4, g.stock.medicine, g.boards]); if (h === 12) low = Math.min(low, sim.days(g, 'food'));
    for (const k of GOODS) if (!(g.stock[k] >= 0)) bad.push(k + ' ' + g.stock[k]); for (const p of g.people) if (!(p.hp >= 0 && p.hp <= 100)) bad.push('hp ' + p.hp);
    if (bad.length > 5) break;
  }
  const d = sim.day(g.t); rows.push({ d, alive: sim.living(g).length, asked: asked / d, sent: sent / d, hits, walk: walked / (sent || 1), far, first: Math.min(...g.people.filter(p => p.dead).map(p => sim.day(p.dead.t)), 99), how: g.people.filter(p => p.dead).map(p => p.dead.how), seen, size: JSON.stringify(g).length, food: sim.days(g, 'food') });
}
const med = k => { const v = rows.map(r => r[k]).sort((a, b) => a - b); return v[v.length >> 1]; }, ds = rows.map(r => r.d).sort((a, b) => a - b), how = {}; for (const r of rows) for (const h of r.how) how[h] = (how[h] || 0) + 1; const kinds = {}; for (const r of rows) for (const [k, v] of Object.entries(r.seen)) kinds[k] = (kinds[k] || 0) + v;
console.log(`${where} ${style}, ${base.title}: days ${ds.join(' ')} | middle ${med('d')}, alive ${med('alive')}, first death day ${med('first')}, choices a day ${med('asked').toFixed(1)}, runs a day ${med('sent').toFixed(1)}, hurt ${med('hits')}, walk ${Math.round(med('walk'))} m, furthest ${med('far')}, save ${Math.round(med('size') / 1000)} KB, food left ${med('food').toFixed(1)}d\n   deaths: ${Object.entries(how).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x.join(' ')).join(', ')}\n   trouble: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', ')}\n   day: food, water (days), health, medicine, boards: ${Object.entries(curve).map(([d, v]) => d + ': ' + v[0].map((_, i) => { const q = v.map(x => x[i]).sort((a, b) => a - b); return +q[q.length >> 1].toFixed(i < 2 ? 1 : 0); }).join(' ')).join(' | ')}${bad.length ? '\n   BROKEN: ' + [...new Set(bad)].slice(0, 6) : ''}`);
process.exit(bad.length ? 1 : 0);
