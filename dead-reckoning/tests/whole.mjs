// Whether it's one game or a lot of separate ones. Every line is a link between two systems: set the first one low and then high, and see that
// the second one moves the way anybody would expect. George: "Make sure they all work, they all integrate with one another, none contradict or
// undermine each other." If a new system goes in, what it does to the others goes in here as well. node tests/whole.mjs
import { around, sim, site, streets, holding as H, dead, ground } from './world.mjs';
const web = new URL('../web/js/game/', import.meta.url), use = f => import(new URL(f, web)), [O, W, L, Mo, T, S, J, D, Hu, E, Tr] = await Promise.all(['others.js', 'ways.js', 'lives.js', 'morale.js', 'town.js', 'strays.js', 'jobs.js', 'drama.js', 'hunt.js', 'errand.js', 'trouble.js'].map(use));
const near = await around(-.1145, 51.4625), base = near.find(b => b.what === 'Pub'), DAY = 1440, only = process.argv[2]; let bad = 0, ran = 0; const { R } = sim;
await streets.load(base.x - 1100, base.y - 1100, base.x + 1100, base.y + 1100); H.world.near = near.filter(b => Math.hypot(b.x - base.x, b.y - base.y) < 760);
const plan = [30, 60, 100].map(size => ground.ring(base, { size })).find(r => r && !r.zone.open && H.shutIn(r.zone).length >= 6);
const fresh = (s = 7, d = 5, h = 12) => { const g = sim.begin(site(base), s * 7919, true); O.begin(g); g.t = (d - 1) * DAY + h * 60; g.rain = false; g.heat = []; g.wilful = g.snagged = g.calm = 1e9; for (const p of g.people) { p.hp = 90; p.tired = 20; p.traits = ['strong', 'tough']; p.mood = 55; } return g; };
const ring = g => { H.plan(g, plan.add); for (const w of g.walls) { w.made = 1; w.hp = H.TOUGH[w.lvl]; } H.settle(g); g.event = null; g.post = []; g.loose = g.loose.filter(q => !H.behind(g, q.x, q.y)); return g; };
const give = (g, job, x = 60, y = 0) => { const b = H.world.near.filter(b => !g.held.some(h => h.id === b.id) && b.id !== base.id && b.area > 120)[g.held.length]; g.held.push({ ...site(b), job, fitted: true, since: 0, fed: 1e9 }); return g; };
const sum = (n, f) => { let t = 0; for (let i = 0; i < n; i++) t += +f(i) || 0; return t / n; };
// `f` gives a number for the low setting and for the high one. `more` is how much bigger the second has to be, or smaller if it's under one
function link(what, low, high, more, f) {
  if (only && !what.toLowerCase().includes(only.toLowerCase())) return; ran++; let a, b, why = ''; try { a = f(low); b = f(high); } catch (e) { why = String(e.stack).split('\n').slice(0, 2).join(' ').slice(0, 170); }
  const ok = !why && (more >= 1 ? b > a * more && b > 0 : b < a * more); if (!ok) bad++; const r = v => v === undefined ? '-' : Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(3); console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}: ${why || `${r(a)} then ${r(b)}`}`);
}
const sweep = (g, r) => { g.loose = g.loose.filter(q => Math.hypot(q.x - base.x, q.y - base.y) > r); g.killed = (g.killed || 0) + 1; }, shop = H.world.near.filter(b => b.kind === 'food' || b.kind === 'shop' || b.kind === 'eats').find(b => Math.hypot(b.x - base.x, b.y - base.y) < 200), moods = (g, m) => { for (const p of g.people) p.mood = m; };

/* How many dead there are, and everywhere that ought to matter */
link('clearing the streets makes a night at home safer', 0, 300, .75, r => sum(6, s => { const g = fresh(s + 1, 5, 1); sweep(g, r); return sim.tonight ? sim.tonight(g) : (sim.danger(g, base.x, base.y) - .06) * .7; }));
link('and makes the shops there safer', 0, 300, .85, r => sum(6, s => { const g = fresh(s + 1); sweep(g, r); return sim.siteDanger(g, site(shop)); }));
link('and makes it less likely something gets into a building outside the barricades', 0, 300, .8, r => sum(6, s => { const g = fresh(s + 1); sweep(g, r); return sim.danger(g, base.x + 60, base.y, g.t - 240); }));
link('letting them gather makes it worse', 0, 30, 1.1, n => sum(6, s => { const g = fresh(s + 1); for (let i = 0; i < n; i++) g.loose.push({ x: base.x + i * 4 - 60, y: base.y + 20 }); return sim.danger(g, base.x, base.y); }));
link('killing them on the barricades means fewer turn up for a few days', 0, 90, .92, n => sum(10, s => { const g = fresh(s + 1); g.dead = []; for (let k = 0; k < n; k += 15) { const q = dead.spawn(g, 200, 500, 16); g.dead = g.dead.filter(o => o !== q); g.dead.push(q); Tr.thin(g, q, 99); } g.dead = []; for (let i = 0; i < 18; i++) dead.fill(g); return g.dead.reduce((t, q) => t + q.n, 0); }));
link('nobody’s told about dead that nobody’s seen', 0, 40, .999999, n => { const g = fresh(3), f = sim.guess || sim.danger, x = base.x + 520, y = base.y + 200, was = f(g, x, y); if (!n) return was + 1e-9; for (let i = 0; i < n; i++) g.loose.push({ x: x + i * 3 - 60, y }); g.t += 10; const now = f(g, x, y); return Math.abs(now - was) < .002 ? was - 1e-6 : now + 1; });

/* Noise */
const come = g => { const h = g.heat.reduce((t, [, , v]) => t + v, 0); return h; };
for (const k of ['broadcast', 'arcade', 'cinema', 'local', 'musicroom']) link(`a ${k} can be heard outside`, 0, 1, 1, on => { const g = fresh(4, 6, 19); if (on) give(g, k); g.stock.fuel = 9; g.heat = []; T.hourly(g, 20); return come(g); });
link('and not when it’s been turned off', 1, 0, .5, on => { const g = give(fresh(4, 6, 19), 'arcade'); g.stock.fuel = 9; if (!on) T.quiet(g, g.held.at(-1)); g.heat = []; T.hourly(g, 20); return come(g) + 1e-6; });
link('rain covers a noise', false, true, .85, wet => { const g = fresh(4); g.rain = wet; g.heat = []; sim.heat(g, base.x, base.y, .2); return come(g); });
link('noise makes the night worse', 0, .3, 1.15, v => { const g = fresh(4, 5, 1); g.heat = v ? [[base.x, base.y, v]] : []; return sim.tonight ? sim.tonight(g) : sim.danger(g, base.x, base.y); });

/* Fights: against the dead, against people, and with animals */
const pair = g => g.people.slice(0, 2), against = { 'the dead on the barricades': g => sim.press(g, pair(g), 12, 1, .5, true), 'people who break in': g => O.clash(g, pair(g), 5, .74), 'something cornered in a park': g => Hu.care(pair(g)) };
for (const [k, f] of Object.entries(against)) {
  link(`tired people do worse against ${k}`, 10, 85, 1.05, t => { const g = fresh(5); for (const p of g.people) p.tired = t; return f(g); });
  link(`miserable people do worse against ${k}`, 60, 12, 1.03, m => { const g = fresh(5); moods(g, m); return f(g); });
  link(`hurt people do worse against ${k}`, 90, 30, 1.05, n => { const g = fresh(5); for (const p of g.people) p.hp = n; return f(g); });
}
for (const k of ['the dead on the barricades', 'people who break in']) { link(`weapons help against ${k}`, 0, 1, .97, on => { const g = fresh(5); if (on) give(g, 'armoury'); return against[k](g); }); link(`so does a forge, against ${k}`, 0, 1, .99, on => { const g = fresh(5); if (on) give(g, 'forge'); return against[k](g); }); }
link('friends look after each other in a fight with people', 0, 70, .96, n => { const g = fresh(5); L.bond(g, ...pair(g), n - L.tie(g, ...pair(g))); return O.clash(g, pair(g), 5, .74); });
link('thicker clothes help wherever it happens', 0, 1, .95, on => sum(200, s => { const g = fresh(1 + s % 3); g.r = s * 99991; if (on) give(g, 'sewing'); const p = g.people[0]; D.wound(g, p, 30, 'a fall'); return 90 - p.hp; }));

/* People who come in the night */
const night = (o = {}) => { const g = fresh(6, 6, 2); g.zone = null; if (o.ring) ring(g); if (o.job) give(g, o.job); if (o.dog) g.kit.dog = 1; for (const p of g.people) p.task = 'rest'; if (o.watch) g.people[0].task = 'watch'; moods(g, o.mood ?? 55); if (o.sleeper) g.people[1].traits = ['sleeper', 'strong']; const m = g.camps[0]; Object.assign(m, { kind: 'rob', mood: -60, known: 2, n: 8, pact: 0 }); m.act = { k: 'nightraid', t: 0 }; return [g, m]; };
const raids = o => sum(160, s => { const [g] = night(o); g.r = s * 7577 + 5; g.post = []; g.called = undefined; O.hourly(g, 2); return g.ask?.kind === 'nightraid' ? g.ask.c.seen ? .74 : 1 : 0; });
link('barricades keep some of them out', {}, { ring: 1, watch: 1 }, .75, raids); link('and mean more with somebody watching', { ring: 1 }, { ring: 1, watch: 1 }, .85, raids); link('somebody sitting up hears them coming', {}, { watch: 1 }, .85, raids); link('so does the dog', {}, { dog: 1 }, .9, raids); link('and somebody who sleeps badly', {}, { sleeper: 1 }, .9, raids); link('when things are bad, whoever’s watching drops off', { watch: 1 }, { watch: 1, mood: 10 }, 1.05, raids);
link('and barricades make it an easier fight', 0, 1, .95, on => { const [g, m] = night(on ? { ring: 1 } : {}); g.boards = 0; const c = { id: m.id, n: 5, seen: true, ...(on && { wid: g.walls[0].id }) }; return O.CHOICE.nightraid(g, null, c).find(o => /^Fight/.test(o.label)).risk; });
link('a light in the window brings them sooner', false, true, .999, on => { const [g, m] = night(); g.light = on; m.act.t = g.t + 3 * DAY; O.hourly(g, 22); return m.act.t; });
link('and so does a hole in the barricade', 0, 1, .999, on => { const [g, m] = night(); if (on) g.breached = g.t - 300; m.act.t = g.t + 3 * DAY; O.hourly(g, 22); return m.act.t; });
link('being feared keeps robbers off you', 0, 80, .9, n => { const g = fresh(6); W.ways(g).feared = n; return O.clash(g, pair(g), 5, .74); }); link('being liked brings people to the door', 0, 80, 1.3, n => { const g = fresh(6); W.ways(g).liked = n; return T.callers(g); }); link('being feared doesn’t', 0, 80, .75, n => { const g = fresh(6); W.ways(g).feared = n; return T.callers(g); });

/* Somebody you're holding */
const kept = (g, on = 1) => { if (on) W.ways(g).captive = { name: 'Moira', id: 99, camp: g.camps[0].id, traits: [] }; else W.ways(g); return g; };
link('a prisoner has to be fed', 0, 1, 1.1, on => sim.need(kept(fresh(6), on)).food); link('and dogs do as well', 0, 1, 1.05, on => { const g = fresh(6); if (on) give(g, 'kennels'); return sim.need(g).food; });
link('a lock-up keeps hold of them', 0, 1, .3, on => sum(400, s => { const g = kept(fresh(6, 6, 7)); g.r = s * 4447 + 3; g.post = []; if (on) give(g, 'cells'); W.hourly(g, 7); return !g.ways.captive; }));

/* Being ill */
const ill = on => { const g = fresh(6); for (const p of g.people) if (p.skill === 'heal') p.skill = 'build'; if (on === 'bay') give(g, 'infirmary'); if (on === 'medic') g.people[1].skill = 'heal'; g.people[0].sick = g.t + 48 * 60; let n = 0; g.r = 11; g.stock.medicine = 0; while (g.people[0].sick && n < 90) { g.t += 60; L.live(g, 12); n++; } return n; };
link('a sick bay gets people over a fever sooner', '', 'bay', .85, ill); link('and so does a medic', '', 'medic', .92, ill);

/* How everybody's feeling: what it's made of */
const lifts = f => on => { const g = fresh(6); g.stock.food = g.stock.water = 60; g.marks = []; if (on) f(g); return 100 + Mo.marks(g).reduce((s, [n]) => s + n, 0); };
link('a barricade going gets everybody down', 0, 1, .97, lifts(g => { ring(g); g.marks = []; H.breach(g, g.walls[0]); })); link('finding somebody’s family cheers everybody up', 0, 1, 1.03, lifts(g => { g.errand = { who: 1, person: { name: 'Bea' }, st: 'Elm Road', rel: 'sister', state: 'go' }; E.done(g, 'alive'); })); link('leaving them behind doesn’t', 0, 1, .98, lifts(g => { g.errand = { who: 1, person: { name: 'Bea' }, st: 'Elm Road', rel: 'sister', state: 'go' }; E.done(g, 'leave'); }));
link('getting somewhere finished cheers them up', 0, 1, 1.02, lifts(g => { const b = give(g, '').held.at(-1); b.work = { job: 'kitchen', made: .999, cost: 0 }; g.t = 5 * DAY + 600; const p = g.people[0]; for (let i = 0; i < 6 && b.work; i++) { p.task = 'fit'; p.doing = 'fit' + b.id; H.work(g); } }));
link('somebody dying gets everybody down', 0, 1, .95, lifts(g => { sim.lose(g, g.people[3].id, 999, 'a fall'); })); link('somewhere to go in the evening lifts them', 0, 1, 1.02, on => { const g = fresh(6); g.stock.food = g.stock.water = 60; if (on) give(g, 'local'); return 100 + L.feeling(g, g.people[0]).reduce((s, [n]) => s + n, 0); }); link('being hungry gets them down', 0, 30, .97, n => { const g = fresh(6); g.stock.water = 60; for (const p of g.people) p.hungry = n; return 100 + L.feeling(g, g.people[0]).reduce((s, [v]) => s + v, 0); });

/* And what it does */
link('happier people get more done', 15, 85, 1.2, m => { const g = fresh(6); moods(g, m); return H.quick(g, g.people[0], { cls: 1 }); }); link('miserable ones fall asleep on watch', 70, 10, 1.5, m => sum(400, s => { const g = fresh(6); g.r = s * 911; moods(g, m); g.people[0].task = 'watch'; return !!Mo.dozed(g); })); link('and fight each other', 70, 10, 1.5, m => sum(200, s => { const g = fresh(6, 6, 12); g.calm = 0; g.r = s * 3571; moods(g, m); for (const a of g.people) for (const b of g.people) if (a.id < b.id) L.bond(g, a, b, 10 - L.tie(g, a, b)); L.live(g, 12); return ['fight', 'row', 'thief', 'refuse', 'walkout'].includes(g.ask?.kind); }));
link('somebody who won’t go out doesn’t work outside either', 0, 1, .5, on => { const g = fresh(6, 5, 10); H.plan(g, plan.add); g.stock.materials = 60; for (const p of g.people) if (on) p.strike = g.t + DAY; g.now = 'wall'; J.share(g); return g.people.filter(p => p.task === 'wall').length; }); link('and says so', 0, 1, 1, on => { const g = fresh(6, 5, 10); H.plan(g, plan.add); g.stock.materials = 60; for (const p of g.people) if (on) p.strike = g.t + DAY; J.share(g); const j = J.jobs(g).find(j => j.task === 'wall'), s = J.stopped(g, j); return +(s?.why === 'strike'); });

/* What buildings are for */
const nth = (g, k, n) => { for (let i = 0; i < n; i++) give(g, k); return g; }, used = (g, h) => { const was = g.stock.fuel; for (let i = 0; i < h; i++) { g.t += 60; T.hourly(g, sim.hour(g.t) | 0); g.ask = g.event = null; g.post = []; } return was - g.stock.fuel; };
link('a wash house means fewer people get ill', 0, 1, .8, n => T.ills(nth(fresh(6), 'wash', n))); link('and a second one still helps', 1, 2, .97, n => T.ills(nth(fresh(6), 'wash', n))); link('two pantries make the food last longer than one', 1, 2, .95, n => sim.need(nth(fresh(6), 'kitchen', n)).food);
link('a bigger building has room for more people to live in', 60, 400, 1.5, area => H.doors_({ kind: 'home', what: 'House', area, floors: 2 })); link('and having their own front door cheers them up', 0, 1, 1.02, on => { const g = fresh(6); g.stock.food = g.stock.water = 60; if (on) { give(g, 'homes'); T.movein(g); } return 100 + L.feeling(g, g.people[0]).reduce((s, [n]) => s + n, 0); });
link('there’s less in the rain butts when it hasn’t rained', 0, 5, .6, dry => H.butts(1, 1, false, dry)); link('a smokehouse stops the meat going off', 0, 1, 1.5, on => { const g = fresh(6); if (on) nth(g, 'smokehouse', 2); g.stock.food = 20; g.meat = [{ n: 12, t: g.t - 6 * DAY }]; Hu.rot(g); return g.stock.food; });
link('a generator that’s been turned off doesn’t use any fuel', 0, 1, .2, off => { const g = give(fresh(6), 'cinema'); g.held[0].fed = 0; g.stock.fuel = 9; if (off) T.quiet(g, g.held[0]); return used(g, 96) + .01; });
{ const { greens } = await import(new URL('../web/js/greens.js', import.meta.url)), Ra = await use('raid.js'); H.world.greens = await greens(base.x, base.y);
  link('somebody has to be fit to go round the snares', 1, 0, .1, well => { const g = give(fresh(6, 6, 9), 'snares'); for (const p of g.people) p.hp = well ? 90 : 20; return (Hu.rounds(g, 9) ? g.runs.length : 0) + .01; }); link('and while they’re doing it they’re not at home', 0, 1, .99, on => { const g = give(fresh(6, 6, 9), 'snares'); if (on) Hu.rounds(g, 9); return sim.home(g).length; });
  link('a tall building takes longer to check', 1, 12, 1.5, floors => 1 + Ra.above({ kind: 'home', what: 'Flats', floors })); link('a dog they’ve found isn’t at home till they are', 0, 1, 1, back => { const g = fresh(6), leg = { pts: [[base.x + 40, base.y], [base.x, base.y]], len: 40, names: [], main: 0 }, s = site(shop), r = sim.send(g, { who: [1, 2], mode: 'quiet', stops: [s], legs: [leg], homes: [leg] }); r.home = true; r.path = leg; r.d = 0; r.dog = r.stray = true; for (let i = 0; back && i < 60 && g.runs.length; i++) { g.loose = []; g.dead = []; sim.tick(g); g.ask = null; } return g.kit.dog ? 1 : 0; }); }

console.log(bad ? `${bad} of ${ran} links missing` : `all ${ran} links hold`); process.exit(bad ? 1 : 0);
