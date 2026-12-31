// Sends people all over real places, in ones, twos and fours, by day and by night, and reads every word of what happens to them next to what's
// really there on the map: no windows in a park, no buses down an alley, no names nobody's been told, no "them" for one woman.
// node tests/fits.mjs [1|2|3|4|5] [seconds] [tell]    1 to 3 are out in the streets, 4 and 5 are at home, each in its own process
import { around, sim, site, streets, crowds, holding as H, dead } from './world.mjs'; import { raid } from './raider.mjs'; import reads from './odd.js'; import true_ from './true.js';
const web = new URL('../web/js/game/', import.meta.url), Dr = await import(new URL('drama.js', web)), Pe = await import(new URL('people.js', web)), Tr = await import(new URL('trouble.js', web)), { existsSync } = await import('node:fs');
const LOTS = [{ soho: [-.1335, 51.5135], clapham: [-.1480, 51.4590], bigginhill: [.034, 51.313] }, { brixton: [-.1145, 51.4625], walthamstow: [-.0198, 51.5836], richmond: [-.2900, 51.4480] }, { barnes: [-.2430, 51.4730], hampstead: [-.1680, 51.5580], barking: [.0800, 51.5390] }];
const [, , part = '1', secs = 50, tell] = process.argv, names = [...Pe.NAMES, ...Object.values(Pe.OUTSIDE).flat(2)], wrong = new Map(), count = { asked: 0, said: 0, kinds: {} }, till = Date.now() + secs * 1000;
const no = (why, where) => { const k = why.replace(/“.*$/, '').trim() + why.slice(-60); if (!wrong.has(k)) wrong.set(k, `${where}: ${why}`); };
// Everything there to be read: what's happened, the buttons and what they cost, what's told while they do it, and how it went
function read(g, r, t, where, facts, met) {
  if (!t) return; count.said++; const f = facts, ours = g.people.map(p => p.name); if (tell) console.log(`${where.padEnd(34)} ${t}   [${f.join(' ')}]`);
  const why = reads(t) || true_.missing(t, f) || true_.them(t, names, !/ (?:fall|game|litter|grass|wander|birthday|cry|face|sick|bitten|turning)\b/.test(where)) || true_.again(t, names) || true_.unmet(t, met, names); if (why) no(why, `${where} [${f.join(' ')}]`);
}
const copy = g => JSON.parse(JSON.stringify(g));
function live(g, id, where, met, deep) {
  const a = g.ask, r = () => g.runs.find(q => q.id === id), at = () => [...new Set([...(a.c.f || []), ...(r() ? sim.here(g, r()) : []), ...(/crowd|chased|close|after|mugged|people|stopped|envoy/.test(a.kind) ? ['many'] : []), ...(a.c.door ? ['home'] : []), ...(a.kind === 'dusk' ? ['built', 'shops', 'in'] : [])])]      // where they're headed, and not where they are
   , o = sim.options(g), f = at(); count.asked++; count.kinds[a.kind] = (count.kinds[a.kind] || 0) + 1; const seen = new Set(met);
  read(g, r(), [a.c.title, a.c.text].filter(Boolean).map((x, i, l) => i < l.length - 1 && !/[.?!]$/.test(x) ? x + '.' : x).join(' '), `${where} ${a.kind}`, f, seen); for (const b of a.c.beats || []) read(g, r(), b[1], `${where} ${a.kind} beat`, f, seen); for (const x of o) read(g, r(), [x.label, x.cost].filter(t => typeof t === 'string').join('. '), `${where} ${a.kind} button`, f, seen);
  if (!a.c.home && !a.c.snag) { const n = Tr.pictured(g, a, r()); if (n && !existsSync(new URL(`../web/pics/${n}.webp`, import.meta.url))) no(`there’s no picture called ${n}`, `${where} ${a.kind}`); } if (a.c.home && a.c.art && !existsSync(new URL(`../web/pics/${a.c.art}.webp`, import.meta.url))) no(`there’s no picture called ${a.c.art}`, `${where} ${a.kind}`);
  for (const x of o) { const p = x.risk ?? x.odds; if (x.miss && (typeof x.miss !== 'string' || !/^\w+[’\w]* \w/.test(x.miss))) no(`“${x.label}” says 1 in ${Math.round(1 / p)} ${x.miss}`, `${where} ${a.kind}`); if (p !== undefined && !(p > 0 && p <= 1)) no(`“${x.label}” has a chance of ${p}`, `${where} ${a.kind}`); }
  o.forEach((x, i) => { const h = copy(g), m = new Set(seen), me = `${where} ${a.kind} > ${x.label}`, facts = [...f, ...(/Hole up|Wait|Get (?:in|out of sight)|Go in|have a look|Break/.test(x.label) ? ['in', 'dark'] : [])], n = h.log.length;
    if (Dr.weighs(sim.options(h)[i])) { Dr.commit(h, i); if (h.deed) { for (const l of h.deed.lines) read(h, r(), l, me, facts, m); for (let k = 0; k < 90 && h.deed; k++) { if (h.deed.home) { Dr.settle(h); break; } sim.tick(h); } } const e = h.event; if (e?.kind === 'done') { for (const l of e.cut || []) read(h, r(), String(l), me + ' cut', facts, m); read(h, r(), e.text, me, facts, m); h.event = null; } }
    else read(h, r(), sim.choose(h, i).text, me, facts, m);
    if (h.ask && deep > 0) live(h, id, where, m, deep - 1);
  });
}
// At home: a house with two, five or ten in it, left to get on with things, and everything that happens gets every answer
if (+part > 3) for (const [w, at] of Object.entries(+part === 4 ? { brixton: [-.1145, 51.4625], hampstead: [-.1680, 51.5580] } : { walthamstow: [-.0198, 51.5836], soho: [-.1335, 51.5135] })) {
  const end = Date.now() + (till - Date.now()) / (w === 'brixton' || w === 'walthamstow' ? 2 : 1), near = await around(...at), base = near.find(b => b.kind === 'home' && b.area > 60 && b.area < 400) || near[0]; await streets.load(base.x - 1300, base.y - 1300, base.x + 1300, base.y + 1300); H.world.near = near.filter(b => Math.hypot(b.x - base.x, b.y - base.y) < 700).map(b => ({ ...b, away: Math.hypot(b.x - base.x, b.y - base.y) }));
  for (let s = 0; Date.now() < end; s++) {
    const g = sim.begin(site(base), 3 + s * 7919 + +part, true), many = [2, 5, 10, 1, 7][s % 5], where = `${w} ${s} ${many}p home`; while (g.people.length < many) g.people.push(Pe.stranger(() => sim.R(g), g.people, 40 + g.people.length)); g.people.length = many; for (const p of g.people) { p.hp = Math.max(70, p.hp); p.came ??= 0; } g.t = (3 + s * 3 % 17) * 1440 + 420; g.errand = { state: 'done' }; if (s % 3) g.stock.ammo = 14; const first = {};
    for (let k = 0, met = new Set(); k < 6000 && Date.now() < end && !sim.over(g); k++) {
      const told = t => { if (t) true_.unmet(String(t), met, names); }; for (const p of g.people) met.add(p.name); g.stock.food = Math.max(g.stock.food, s % 4 ? 40 : 6); g.stock.water = Math.max(g.stock.water, 40); g.stock.materials = 30; if (k % 200 === 0) { g.had = {}; g.last = 0; g.calm = 0; for (const p of g.people) if (!p.dead) p.hp = Math.max(p.hp, 60); }
      if (g.ask) { const a = g.ask; if ((first[a.kind] = (first[a.kind] || 0) + 1) < 3) live(copy(g), a.run, where, met, 1); told(a.c.text); for (const b of a.c.beats || []) told(b[1]); const o = sim.options(g); if (!o.length) { no('nothing to be done', `${where} ${a.kind}`); g.ask = null; } else told(sim.choose(g, Math.floor(sim.R(g) * o.length)).text); g.last = 0; }
      if (g.event) { const e = g.event; g.event = null; for (const t of [e.title, e.text]) if (typeof t === 'string') read(g, null, t, `${where} ${e.kind}`, [...sim.here(g, null), 'many', 'in'], met); if (e.kind === 'inside') { const r = g.runs.find(q => q.id === e.run); if (r) { r.phase = 'search'; sim.back(g, r); } } } g.deed = null; sim.tick(g);
    }
  }
}
else for (const [w, at] of Object.entries(LOTS[(+part || 1) - 1])) {
  const end = Date.now() + (till - Date.now()) / (Object.keys(LOTS[(+part || 1) - 1]).length - Object.keys(LOTS[(+part || 1) - 1]).indexOf(w)), near = await around(...at), base = near.find(b => b.kind === 'home' && b.area > 60 && b.area < 400) || near[0]; await streets.load(base.x - 1300, base.y - 1300, base.x + 1300, base.y + 1300);
  H.world.near = near.filter(b => Math.hypot(b.x - base.x, b.y - base.y) < 700); const far = near.filter(b => { const d = Math.hypot(b.x - base.x, b.y - base.y); return d > 250 && d < 1050 && b.area > 25; }), routes = [];
  for (let i = 0; i < 26 && far.length; i++) { const b = far[(i * 7919) % far.length], a = await streets.route(base, b, i % 3 ? 'quiet' : 'fast', crowds.crowd), z = a && await streets.route(b, base, 'quiet', crowds.crowd); if (z) routes.push([b, a, z]); }
  for (let s = 0; Date.now() < end && routes.length; s++) {
    const [b, a, z] = routes[s % routes.length], g = sim.begin(site(base), 1 + s * 7919, true), many = [2, 1, 4, 2, 3][s % 5]; g.t = (2 + s % 11) * 1440 + [600, 840, 1290, 420, 1380][s % 5 ^ s % 2] + s % 60; g.dead = s % 4 ? [] : g.dead; g.wilful = s % 6 ? 1e12 : 0; g.rain = s % 7 === 3; g.stock.food = g.stock.water = 60; g.errand = { state: 'done' }; if (s % 2) g.stock.ammo = 12;
    const met = new Set(g.people.map(p => p.name)), r = sim.send(g, { who: g.people.slice(0, many).map(p => p.id), mode: s % 3 ? 'quiet' : 'fast', stops: [site(b)], legs: [a], homes: [z], armed: s % 2 === 1 }), where = `${w} ${s} ${many}p`;
    for (let k = 0; k < 400 && g.runs.includes(r) && Date.now() < end; k++) {
      if (g.ask) { if (g.ask.run === r.id) { live(copy(g), r.id, where, met, 2); g.ask = null; r.met = Math.min(r.met, 1); r.clear = 0; } else { g.ask = null; } g.last = 0; } if (g.event) { const e = g.event; g.event = null; if (e.kind === 'inside') { r.phase = 'search'; sim.back(g, r); } } g.deed = null; if (r.phase === 'inside') sim.back(g, r); for (const p of g.people) if (!p.dead) { p.hp = Math.max(p.hp, 70); p.tired = 20; }
      sim.tick(g);
    }
  }
}
const kinds = Object.entries(count.kinds).sort((a, b) => b[1] - a[1]).map(k => k.join(' ')).join(', '); if (wrong.size) console.log([...wrong.values()].slice(0, tell ? 999 : 60).join('\n') + '\n');
console.log(`${wrong.size ? 'FAIL ' : 'ok   '} everything said ${+part > 3 ? 'at home' : 'out there'} is true  (part ${part}: ${count.asked} things happened, ${count.said} lines read, ${wrong.size} wrong. ${kinds})`); process.exit(wrong.size ? 1 : 0);
