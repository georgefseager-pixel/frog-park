// Everything that can go wrong, and what you can do about it. Each returns { title, text, options }.
// An option is { label, cost, risk, act }: `risk` is the chance of someone getting hurt, shown before you choose.
import { GOODS, LABEL } from './stock.js';
import { armed, back, camp, dark, decoy, demand, detour, fight, heat, hold, home, hurt, hush, list, longer, lose, loud, near, pick, place, press, R, round, sneak, stayIn, take, skip, spend, mins, member } from './sim.js';
import { go, gone, group, leave as away, lure, many, outside, wide } from './dead.js';
import { TOUGH, able, breach, on, power, street, wall, clear } from './hold.js';
import { has } from './people.js';
import { rescue } from './lives.js';

// Somebody's hurt. Say whether it worked as well
const yet = (t, then) => !t || / didn’t make it| never came round the corner/.test(t) ? t : `${t} ${then}`;
// Starts anywhere in the list and works through it, so nobody hears the same line twice running
const S = (g, a) => {
  const h = g.heard ||= {}, k = a.length + String(a[0]).slice(-11), said = g.lately ||= [];
  let i = h[k] === undefined ? Math.floor(R(g) * a.length) : (h[k] + 1) % a.length; for (let n = 1; n < a.length && said.includes(a[i]); n++) i = (i + 1) % a.length;      // never the same line twice running
  delete h[k]; h[k] = i; const old = Object.keys(h); if (old.length > 60) delete h[old[0]]; said.push(a[i]); if (said.length > 8) said.shift(); return a[i];
};
// Text is chosen once, when the trouble starts, and kept with it
export const START = {
  block: (g, r, c) => ({ way: 12 + Math.floor(R(g) * 16), text: S(g, [`A bus is right across ${c.st}, wing mirror against one wall. There’s a gap at the back end, a foot wide and dark.`, `There’s been a pile-up on ${c.st}. A bus, and everything that was behind it. Something’s moving about in the middle.`, `Somebody shut ${c.st} with a bus, and somebody else lost the argument. It’s not empty.`, `A bus and six cars, right across ${c.st}. There’s a way through. There’s a hand in it.`]) }),
  crowd: (g, r, c) => c.gid ? { ...shift(g, r, group(g, c.gid)), text: c.door === 'out' ? S(g, [`They open the door six inches, and shut it again. ${big(c.n)}, right outside.`, `${big(c.n)} on the pavement, close enough to count the buttons.`]) : c.door === 'in' ? S(g, [`Home’s right there. So are ${many(c.n)} of them, between here and the front door.`, `${big(c.n)} of them outside the house. Nobody inside dares wave.`]) : S(g, c.n < 7 ? [`${big(c.n)} of them on ${c.st}, between here and there.`, `${big(c.n)} of them round a bus stop on ${c.st}. Old habits.`, `${big(c.n)} on ${c.st}. One’s still wearing a lanyard.`] : c.n < 20 ? [`${big(c.n)} of them on ${c.st}, facing the other way. For now.`, `${big(c.n)} coming along ${c.st} at no particular speed. It’s the no particular speed that gets you.`, `There’s a crowd on ${c.st}. ${big(c.n)}, spread across both lanes.`] : [`${c.st[0].toUpperCase() + c.st.slice(1)} is full from kerb to kerb. They’re just standing there, like a queue.`, `A slow crowd is crossing ${c.st}. It has been crossing for some time.`, `They’ve filled ${c.st}. One of them is wearing a sash that says “Birthday Girl”.`]) } : ({ wait: 25 + Math.floor(R(g) * 35), text: S(g, [`About thirty of them on ${c.st}, all facing the other way. For now.`, `${c.st[0].toUpperCase() + c.st.slice(1)} is full from kerb to kerb. They’re just standing there, like a queue.`, `A slow crowd is crossing ${c.st}. It has been crossing for some time.`, `They’ve filled the junction on ${c.st}. One of them is wearing a sash that says “Birthday Girl”.`]) }),
  van: (g, r, c) => { const what = S(g, ['food', 'water', 'medicine', 'materials', 'fuel', 'food', 'water']); return { what, n: 3 + Math.floor(R(g) * 6), text: S(g, [`A delivery van on ${c.st}, back doors swinging. Nobody’s been through it.`, `A white van on ${c.st}, abandoned at the lights. The boxes are still taped shut.`, `There’s a van on ${c.st} with the back open and nobody in the front. It’s still got its load, which is odd, by now.`, `Somebody was moving house on ${c.st}. They got as far as the lights.`]) }; },
  fall: (g, r, c) => { const p = S(g, r.who); return { who: p, text: S(g, [`${name(g, p)} went through a cellar hatch on ${c.st}, up to the hip. Swearing, so probably fine.`, `There’s a cellar hatch open on ${c.st}. ${name(g, p)} found it. The boot’s still up here.`, `${name(g, p)} caught an arm on the railings on ${c.st}, getting round a hole in the pavement. It’s a mess.`]) }; },
  shout: (g, r, c) => ({ text: S(g, [`Someone’s shouting from a top-floor window on ${c.st}, and waving a bedsheet. Everything below the window is listening too.`, `There’s a sheet hanging out of a top window on ${c.st}, and a voice behind it. There’s a small crowd underneath, reaching up.`]) }),
  chased: (g, r, c) => ({ text: c.gid ? S(g, [`They’ve picked up a tail. ${big(c.n)}, on ${c.st}, and gaining in the way that doesn’t look like gaining.`, `${big(c.n)} have caught them up on ${c.st}.`]) : S(g, [`They’ve been heard. Six or seven behind them on ${c.st}. Not quick, but not stopping.`, `A car alarm on ${c.st}. Every head in the street comes round.`, `One followed them round the corner on ${c.st}. Then the rest of its friends did.`]) }),
  people: (g, r, c) => ({ text: S(g, [`Two people with a pushchair full of tins on ${c.st}. Nobody’s waving.`, `Two strangers in the middle of ${c.st}, hoods up, standing very still. They’ve seen the bags.`]) }),
  dusk: (g, r, c) => ({ text: S(g, [`The light’s going, and they’re still ${mins(c.left)} from home.`, `Getting dark on ${c.st}. Another ${mins(c.left)} to go.`]) }),
  locked: (g, r, c) => ({ text: S(g, [`The doors at ${c.at} are shut, and there’s a chain through the handles.`, `${c.at} is locked up tight. Somebody’s had a go at it before. You can see where.`, `The doors at ${c.at} are chained. There’s a sign: “Back in 5 mins”.`]) }),
  inside: (g, r, c) => ({ text: S(g, [`Something’s moving about inside ${c.at}. More than one something.`, `The door of ${c.at} is open. So is the one behind it. Someone’s dragging their feet back there.`, `There are staff in ${c.at}. Still in uniform.`, `${c.at} is dark, and it smells. A tin rolls across the floor by itself.`]) }),
  outside: (g, _, c) => { const h = outside(g).some(q => q.id === c.gid), q = group(g, c.gid); return { near: h, who: lurer(g)?.id, text: q.mode === 'hunt' ? `${big(q.n)}, and they’re coming here. There’s still time to change their minds.` : h && knows(g, q) ? S(g, [`${big(q.n)}, still outside. They’ve stopped pushing. They haven’t stopped looking at the door.`, `${big(q.n)} on the step. They know there’s somebody in here. They’ve just forgotten what they were going to do about it.`]) : h ? S(g, [`${big(q.n)} of them, right outside. They don’t know anyone’s in. They’re just standing there, like it’s a bus stop.`, `${big(q.n)} outside. One’s got its forehead against the window. It isn’t looking in.`, `${big(q.n)} on the doorstep, going nowhere. Nobody’s getting out the front without saying hello.`, `${big(q.n)} out there. They’ve stopped, all together, like somebody told them to.`, `${big(q.n)} against the front wall. You can hear their sleeves on the brick.`, `${big(q.n)} outside. One’s got a door key in its hand, and keeps looking at it.`]) : `${big(q.n)}, standing about ${c.st ? `on ${c.st}` : 'down the road'}. They haven’t noticed anyone.` }; },
  siege: (g, _, c) => { const w = c.wid && wall(g, c.wid), n = big(c.n); return { text: `${c.said ? c.said + ' ' : ''}${c.round ? (w ? S(g, [`${n} still there. ${state(w)}`, `${state(w)} ${n} left.`]) : S(g, [`${n} still at the door.`, `The door’s holding. ${n} of them would like it not to.`])) : w ? S(g, c.ready ? [`${n} of them at the barricade ${on(w)}. Everyone’s up.`, `They’ve reached ${street(w)}. ${n}, leaning on it.`] : [`Something’s hitting the barricade ${on(w)}. ${n}, and nobody was watching.`]) : S(g, c.ready ? [`${n} of them, right outside. Whoever’s on watch had time to say so.`, `Movement at the front. ${n}, and they’ve found the door.`] : ['Everyone wakes at once. Something’s leaning on the door.', 'Glass goes downstairs. Nobody was watching.'])}` }; },
  caught: (g, _, c) => ({ text: S(g, [`${big(c.n)} of them have found the building work on ${c.st}.`, `Hammering carries. ${big(c.n)} have come to see about the noise on ${c.st}.`]) }),
  found: (g, _, c) => { const a = name(g, c.who[0]); return { title: 'Checking the houses', text: S(g, c.n > 1 ? [`${c.at[0].toUpperCase() + c.at.slice(1)} was locked from the outside. ${a} worked out why about a second too late. ${big(c.n)}, in the front room, all getting up.`, `They were having some sort of party in ${c.at}. ${big(c.n)} of them. There are still paper hats on.`] : [`${a} opens a wardrobe in ${c.at}. That was the mistake.`, `There’s one in the bath in ${c.at}. It’s been in there a while. It’s still got a shower cap on.`, `Somebody shut themselves in the box room of ${c.at}, with a chair under the handle. The chair’s just fallen over.`, `${a} calls up the stairs in ${c.at}, to be polite. Something comes to the top of the stairs.`]) }; },
  shutin: (g, _, c) => ({ text: S(g, c.outof ? [`A window goes in ${c.outof}. Then there are ${many(c.n)} of them in the road, on our side of the barricades.`, `The front door of ${c.outof} has been shut since all this started. It’s open now. ${big(c.n)}, inside the barricades with us.`, `Nobody ever looked in ${c.outof}. ${big(c.n)} have just come out of it, on this side of the barricades.`] : [`The last board goes on. Then somebody counts. There are ${many(c.n)} on this side of it.`, `Everything’s shut, with ${many(c.n)} of them on the wrong side of it.`]) }),
  dog: (g, r, c) => ({ text: `There’s a dog in the doorway of ${c.at}. All ribs. It looks at them, then at the bags.` }),
  door: g => ({ text: g.watched ? S(g, [`Whoever’s on watch hears it first. A lot of feet, coming up the street.`, `Movement at the front. The watch counts nine, then stops counting.`]) : S(g, ['Everyone wakes at once. Something’s leaning on the door.', 'Glass goes downstairs. Nobody was watching.', 'A noise at the back. Then the same noise at the front.']) }),
  swap: (g, r, c) => ({ ...c, text: S(g, ['A woman with a handcart has stopped at the end of the street. She holds up a hand, then a tin.', 'A man on a milk float. Electric. Silent. He’s doing very well out of this.', 'A knock. An actual, polite knock.']) })
};
// The picture for it. A handful of them isn't a crowd, one in a bedroom isn't a horde, and a shop's got shelves
const SHELVES = ['food', 'tools', 'medicine', 'gear', 'tech', 'shop', 'fuel'];
export const pictured = (g, { kind, c }, r) => {
  const q = group(g, c.gid), few = q && q.n < 10, at = r && r.stops[r.leg];
  if (kind === 'siege') return !c.wid ? 'door' : dark(g.t) ? 'siege' : 'siegeday';
  if (kind === 'outside') return !few ? 'crowd' : c.near ? 'lurk' : 'few';
  if (kind === 'crowd') return few ? 'few' : 'crowd';
  if (kind === 'found') return c.n > 1 ? 'ajar' : 'turned';
  if (kind === 'inside') return SHELVES.includes(at.kind) ? 'aisle' : at.floors > 2 ? 'stairs' : 'ajar';
  return kind;
};
export const knows = (g, q) => g.t - (q.knows ?? -1e6) < 300;      // they've been at the door, and it'll be a while before they forget
const name = (g, id) => g.people.find(p => p.id === id).name, big = n => { const t = many(n); return t[0].toUpperCase() + t.slice(1); };
const state = w => { const v = w.hp / TOUGH[w.lvl]; return v > .75 ? 'The barricade’s barely marked.' : v > .45 ? 'The barricade’s taking it.' : v > .2 ? 'The barricade’s going.' : 'You can see their faces through the barricade.'; };
// They've stopped trying to get in. That isn't the same as leaving
const bored = (g, q, text) => { if (R(g) < .45) { off(g, q, 150 + Math.floor(R(g) * 200)); q.out = g.t; q.asked = 0; return text + ' They haven’t gone, though. They’re standing about outside.'; } away(g, q); return text; };
const crewOf = (g, c) => c.who.map(id => member(g, id)).filter(p => p && !p.dead), some = n => n === 1 ? 'one' : String(n);
function thin(g, q, n) { n = Math.min(q.n, Math.max(0, Math.round(n))); q.n -= n; if (q.n < 2) { gone(g, q); return true; } return false; }
// How long until they're out of the way, and whether there's a way round
const shift = (g, r, q) => { const p = detour(g, r, q), m = Math.round((q.pts ? 0 : q.rest) + (wide(q) + 12) / 1.3); return { wait: Math.max(15, Math.round(m / 5) * 5), ...(p && { path: { pts: p.pts, len: p.len, main: p.main, names: p.names }, more: longer(g, r, p) }) }; };
const lurer = g => home(g).filter(p => p.hp >= 40 && !p.shut && !p.sick && !p.wound && p.tired < 85).sort((a, b) => fast(b) - fast(a) || a.tired - b.tired)[0], fast = p => has(p, 'quick') * 3 + has(p, 'streets') * 2 + (p.skill === 'scavenge') - has(p, 'wheezy') * 2 - has(p, 'clumsy');
const off = (g, q, m = 60) => { q.pts = null; q.mode = 'idle'; q.told = false; q.rest = m; };

// How hard they lean. At 2.8 about one attack in seven brings the flimsiest barricade down, from the second week on
const LEAN = 2.8;
export const TROUBLE = {
  block: (g, r, c) => [
    { label: 'Go round', cost: `${c.way} minutes`, risk: sneak(g, r, .07), act: o => { skip(r, c.way); return o ? yet(hurt(g, r, 'taking the long way round'), 'They’re round it, though.') : 'The long way, then.'; } },
    { label: 'Push through', risk: sneak(g, r, .32), act: o => o ? yet(hurt(g, r, 'in a blocked road'), 'They’re through, though.') : 'Through, and nobody looked round.' },
    turnBack(g, r)
  ],
  crowd: (g, r, c) => { const q = c.gid && group(g, c.gid); if (!q) return loose(g, r, c); const k = .5 + q.n / 26, then = m => { (r.past ||= {})[q.id] = g.t + m; }; return [
    ...(c.path ? [{ label: 'Go round', cost: `${mins(c.more)} longer`, risk: sneak(g, r, .03), act: o => { round(r, c.path); then(12); return o ? yet(hurt(g, r, 'taking the long way round'), 'They’re round it, though.') : 'Round the back, and over a wall.'; } }] : []),
    { label: c.door ? 'Use the back door' : 'Slip past', risk: sneak(g, r, (c.door ? .16 : .27) * k), act: o => { then(90); return o ? yet(hurt(g, r, 'slipping past a crowd'), c.door === 'in' ? 'They’re nearly in, though.' : c.door ? 'They’re out, though.' : 'They’re past, though.') : c.door ? 'Over the bins, and not a sound.' : 'Past them. Not one head turned.'; } },
    { label: 'Throw something', cost: 'They go to see what it was', risk: sneak(g, r, .19 * k), act: o => { then(60); skip(r, 10); lure(g, q, 130); return o ? yet(hurt(g, r, 'leading a crowd away'), 'The rest went after the noise.') : 'A milk bottle, right down the road. Off they all go to look.'; } },
    ...(!c.path && !c.door && c.wait <= 240 ? [{ label: 'Wait for them to move on', cost: c.wait < 58 ? `About ${mins(c.wait)}` : `Could be ${mins(c.wait)}`, risk: sneak(g, r, .08 * k), act: o => { skip(r, c.wait); then(c.wait + 60); return o ? yet(hurt(g, r, 'waiting for a crowd to pass'), 'They’ve moved further back to wait.') : 'They’re in a doorway, and not one head’s turned. Now it’s only waiting.'; } }] : []),
    ...(q.n <= 12 ? [{ label: 'Take them on', risk: fight(g, r, .16 + q.n * .032), act: o => { const done = thin(g, q, o ? q.n * .6 : q.n); then(60); return o ? yet(hurt(g, r, 'fighting in the street'), done ? 'They’re all down, though.' : 'More than half of them are down, and there’s a way past.') : done ? 'All down. The street’s that bit quieter.' : 'Most of them. It’ll do.'; } }] : []),
    ...shoot(g, r, () => { thin(g, q, 6 + R(g) * 8); then(40); }), c.door === 'out' ? { label: 'Stay in', act: () => { stayIn(g, r); return 'Later, then.'; } } : c.door ? { label: 'Wait for them to go', cost: 'Could be hours', act: () => { skip(r, 45); then(44); return 'They find a doorway with a view of the front door.'; } } : turnBack(g, r)
  ]; },
  // Looking out at them from indoors
  outside: (g, _, c) => { const q = group(g, c.gid); if (!q) return [{ label: 'They’ve gone', act: () => '' }]; const k = .5 + q.n / 26, p = c.who && member(g, c.who), on = q.mode === 'hunt', d = Math.hypot(q.x - g.base.x, q.y - g.base.y), n = loud(g).length, who = able(g); q.asked = g.t; return [
    ...(c.near && !on ? [{ label: 'Keep quiet and wait', cost: `${n ? 'Nobody hammers. ' : ''}${knows(g, q) ? 'Until they forget. ' : ''}Could be hours`, act: () => { hush(g); return 'Socks on. Nobody’s home.'; } }] : []),
    ...(p ? [{ label: 'Draw them off', cost: `${p.name}, out the back with a saucepan`, risk: hold(g, (on ? .3 : c.near ? .2 : .13) * k * (has(p, 'quick') ? .6 : 1)), act: o => { p.tired = Math.min(100, p.tired + 16); delete q.knows; lure(g, q, 270); const t = o ? hurt(g, null, 'drawing a crowd away', [p]) : ''; if (p.dead) return `${t} But they followed the banging.`; const r = decoy(g, p, q); return `${t ? t + ' And it' : 'It'}’s worked. They’ve gone after the noise, the whole lot of them. ${p.name}’s ${r ? 'coming home the long way round' : 'back in, and out of breath'}.`; } }] : []),
    ...(d < 130 && !(g.threw > g.t) ? [{ label: 'Throw something down the road', cost: 'It might work', slow: true, act: () => { g.threw = g.t + 120; const x = R(g); if (x < .5) { lure(g, q, 130); return 'A jar of pickled onions. Every head turns, then every foot.'; } if (!on && x > .88) { go(g, q, g.base.x, g.base.y, 'hunt'); q.told = true; return 'They didn’t look where it landed. They looked where it came from.'; } return 'It smashed beautifully. Not one of them looked round.'; } }] : []),
    ...(c.near && who.length && q.n <= 16 ? [{ label: 'Go out and see them off', cost: who.length > 1 ? 'Everyone who can' : `${who[0].name}, alone`, risk: press(g, who, q.n, .75, .3, true), act: o => { const last = thin(g, q, power(g, who) * (2 + R(g) * 2)); if (!last) away(g, q); return o ? yet(hurt(g, null, 'clearing the doorstep', who), last ? 'That’s all of them, though.' : 'The rest are wandering off.') : last ? 'All of them. That’s the doorstep back.' : 'That’s the doorstep back. The rest are wandering off.'; } }] : []),
    ...(g.stock.ammo >= 2 && d < 130 && who.length ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: press(g, who, q.n, .12, .6, true), act: o => { spend(g, 'ammo', 2); if (!thin(g, q, 6 + R(g) * 7)) go(g, q, g.base.x, g.base.y, 'hunt'); heat(g, q.x, q.y, .18); const left = g.dead.includes(q); return o ? yet(hurt(g, null, 'shooting from a window', who), left ? 'And the ones still standing know where it came from.' : 'It cleared them, though.') : left ? 'That thinned them out. The ones still standing know where it came from.' : 'Loud, and thorough.'; } }] : []),
    { label: 'Leave them be', act: () => '' }
  ]; },
  siege: (g, _, c) => { const q = group(g, c.gid), w = c.wid ? wall(g, c.wid) : null, who = crewOf(g, c), P = power(g, who), n = q.n, worn = w ? w.hp / TOUGH[w.lvl] : Math.min(.85, .05 + g.base.strength * .08 + g.boards * .018), how = w ? 'on the barricade' : 'defending the door';
    const hit = d => { if (!w) return false; w.hp -= d; const left = Math.max(0, w.hp) / TOUGH[w.lvl]; if (!w.low || g.t - w.low.t > 2880 || left < w.low.left) w.low = { t: g.t, left }; if (w.hp > 0) return false; breach(g, w); return true; }, again = said => { if (!home(g).length) { if (w) { breach(g, w); go(g, q, g.base.x, g.base.y, 'hunt'); return `${said} There’s nobody left to hold it.`; } return `${said} ${broke(g, q)}`; } if (c.round >= 6) { away(g, q); return said + ' Then, for no reason anyone can see, they wander off.'; } c.ready = true; c.round++; demand(g, 'siege', null, { ...c, n: q.n, said }); return ''; };
    const after = (said, broke) => { if (!g.dead.includes(q)) return `${said} That’s the last of them.`; if (broke) { go(g, q, g.base.x, g.base.y, 'hunt'); q.told = true; return `${said} Then the barricade goes. They’re coming through.`; } return again(said); };
    return [
      ...(who.length ? [{ label: w ? 'Hold the barricade' : 'Hold the door', risk: press(g, who, n, w ? .44 : .8, worn, c.ready), act: o => { const k = P * (w ? 1.2 + R(g) * 1.6 : .9 + R(g) * 1.2), b = hit(n * LEAN * (.25 + R(g) * .4)); thin(g, q, o ? k * .7 : k); const down = g.dead.includes(q) ? n - q.n : n; return after(o ? hurt(g, null, how, who) : b ? S(g, ['Everybody’s got a shoulder to it.', 'It holds, and it holds.', 'The top half goes first.']) : S(g, [down ? `${some(down)} down.` : 'Not one of them got a foot in.', 'Pushed back.', 'A bad few minutes, mostly for them.']), b); } }] : []),
      ...(g.stock.ammo >= 2 && who.length ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: press(g, who, n, .2, worn, c.ready), act: o => { spend(g, 'ammo', 2); const b = hit(n * LEAN * .2); thin(g, q, 5 + R(g) * 6 + P * .5); heat(g, q.x, q.y, .18); return after(o ? hurt(g, null, how, who) : 'Very effective. Very loud.', b); } }] : []),
      ...(w ? [{ label: 'Keep quiet, let it take the weight', slow: true, act: () => { const b = hit(n * LEAN * (.45 + R(g) * .7)); if (!b && R(g) < .5 - n * .008) return bored(g, q, 'A lot of leaning. Then they lose interest.'); return after('Nobody breathes.', b); } },
        { label: 'Fall back to the house', cost: 'Lose the barricade', act: () => { breach(g, w); go(g, q, g.base.x, g.base.y, 'hunt'); q.told = true; return 'Everyone in. Leave it.'; } }] : [
        ...(g.stock.materials >= 3 ? [{ label: 'Brace the door', cost: '3 materials', risk: hold(g, .22 * (.5 + n / 18) * (1.25 - worn)), act: o => { spend(g, 'materials', 3); if (o) return broke(g, q); return bored(g, q, 'The door held. So did everyone leaning on it.'); } }] : []),
        { label: 'Keep still and hope', risk: hold(g, .46 * (.5 + n / 18) * (1.25 - worn) * (c.ready ? 1 : 1.3)), act: o => { if (o) return broke(g, q); return bored(g, q, 'It felt like an hour. They’ve given up on the door.'); } }])
    ]; },
  caught: (g, _, c) => { const q = group(g, c.gid), w = wall(g, c.wid), who = crewOf(g, c); return [
    { label: 'Fight them off', risk: press(g, who, q.n, .8, w.made * .5, true), act: o => { const k = power(g, who) * (1.5 + R(g) * 1.5), last = thin(g, q, k); if (!last) off(g, q, 25); return o ? yet(hurt(g, null, 'fighting by an unfinished barricade', who), last ? 'That’s the last of them, though.' : 'The rest have backed off.') : last ? 'Dealt with. Back to work.' : 'Enough of them to put the rest off.'; } },
    ...(g.stock.ammo >= 2 ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: press(g, who, q.n, .22, .5, true), act: o => { spend(g, 'ammo', 2); if (!thin(g, q, 7 + R(g) * 7)) off(g, q, 25); heat(g, q.x, q.y, .2); return o ? yet(hurt(g, null, 'fighting by an unfinished barricade', who), 'It cleared the site, though.') : 'That cleared the site.'; } }] : []),
    { label: 'Drop it and get indoors', cost: 'They’ll pull some of it down', risk: press(g, who, q.n, .16, .5, true), act: o => { w.made = Math.max(.01, w.made - .35); off(g, q, 40); g.spook = g.t + 120; for (const p of who) if (p.task === 'wall') p.task = 'rest'; return o ? yet(hurt(g, null, 'running for the door', who), 'Everyone’s in. Something’s chewing the scaffolding.') : 'Everyone’s in. Something’s chewing the scaffolding.'; } }
  ]; },
  found: (g, _, c) => { const who = crewOf(g, c), all = able(g), mind = () => clear(g, c.id), how = 'in somebody’s house'; return [
    { label: who.length > 1 ? `${who[0]?.name} and ${who[1].name} deal with it` : `${who[0]?.name || 'Somebody'} deals with it`, off: !who.length, by: who.map(p => p.id), risk: press(g, who.length ? who : all, c.n * 3, .7, .4, true), act: o => { mind(); return o ? yet(hurt(g, null, how, who), 'The house is clear, though.') : S(g, ['Done. There were photographs all the way up the stairs. Nobody looked at them.', 'It’s done. They’ve shut the curtains, and shut the door, and written the date on it.', 'It didn’t take long. It never does, when it’s only somebody’s dad.']); } },
    ...(all.length > who.length ? [{ label: 'Get everybody', cost: 'And wait on the landing till they come', by: all.map(p => p.id), risk: press(g, all, c.n * 3, .55, .5, true), act: o => { mind(); return o ? yet(hurt(g, null, how, all), 'The house is clear, though.') : 'It took a minute, with that many. It was so quick that some of them were still coming up the stairs.'; } }] : []),
    { label: 'Shut the door, and mark it', cost: 'It’ll still be in there', act: () => { (g.marked ||= {})[c.id] = g.t + 2880; g.sweeping = null; return 'A cross on the door, in lipstick. They’ve gone on to the next one. They’re walking a bit quicker.'; } }
  ]; },
  shutin: (g, _, c) => { const q = group(g, c.gid), who = crewOf(g, c); return [
    { label: 'Hunt them down', cost: 'Street by street', risk: press(g, who, q.n, .85, .4, true), act: o => { gone(g, q); return o ? `${hurt(g, null, 'clearing the streets inside', who)} But it’s done.` : 'Door to door, till there were none left.'; } },
    ...(g.stock.ammo >= 2 ? [{ label: 'Shoot them', cost: '2 ammunition, and loud', risk: press(g, who, q.n, .22, .4, true), act: o => { spend(g, 'ammo', 2); gone(g, q); heat(g, q.x, q.y, .2); return o ? yet(hurt(g, null, 'clearing the streets inside', who), 'That’s all of them, though.') : 'Quick, and heard in Zone 6.'; } }] : []),
    { label: 'Open up and lead them out', cost: 'A bell and a brave face', risk: press(g, who, q.n, .4, .4, true), act: o => { const a = R(g) * 6.283; q.x += Math.cos(a) * 500; q.y += Math.sin(a) * 500; off(g, q, 120); return o ? yet(hurt(g, null, 'leading them out', who), 'They’re out, though, and it’s shut again.') : 'They follow the bell out, like a school trip.'; } }
  ]; },
  van: (g, r, c) => [
    { label: 'Go through it', cost: '15 minutes', risk: sneak(g, r, .16), act: o => { skip(r, 15); const n = take(r, c.what, c.n), t = `${n} ${LABEL[c.what].toLowerCase()}, just sitting there.${n < c.n ? ' The rest wouldn’t fit in the bags.' : ''}`; return o ? `${t} ${hurt(g, r, 'going through a car')}` : t; } },
    { label: 'Leave it', act: () => '' }
  ],
  fall: (g, r, c) => [
    ...((r.bag.medicine || 0) >= 1 ? [{ label: 'Patch it up', cost: '1 medicine', act: () => { r.bag.medicine--; return 'Strapped up and walking.'; } }] : []),
    { label: 'Rest a while', cost: '35 minutes', risk: sneak(g, r, .06), act: o => { skip(r, 35); return o ? yet(hurt(g, r, 'stopping to rest'), 'So much for a sit down.') : 'Better for a sit down.'; } },
    { label: 'Keep walking', cost: 'It’ll get worse', act: () => { lose(g, c.who, 9, 'a bad fall'); return `${name(g, c.who)} isn’t complaining. That’s the worrying part.`; } }
  ],
  shout: (g, r) => [
    { label: 'Get them out', risk: fight(g, r, .38), cost: '25 minutes', act: o => { skip(r, 25); const p = R(g) < .6 && rescue(g, r); if (p) return `${o ? hurt(g, r, 'helping a stranger', r.who.filter(id => id !== p.id).map(id => member(g, id))) + ' ' : ''}${p.name}’s coming with them. ${p.name}’s brought the bedsheet.`; const f = take(r, 'food', 6), m = take(r, 'medicine', 2), t = f + m ? 'They won’t come along, but they throw down a bag by way of thanks.' : 'They won’t come along. They offer a bag. There’s no room for it.'; return o ? `${hurt(g, r, 'helping a stranger')} ${t}` : t; } },
    { label: 'Slip by while it’s noisy', act: () => 'It was the sensible thing. Nobody talks for a while.' }
  ],
  chased: (g, r, c) => { const q = c.gid && group(g, c.gid), k = q ? .45 + q.n / 14 : 1, free = () => { if (q) { off(g, q, 90); (r.past ||= {})[q.id] = g.t + 120; } }; return [
    { label: 'Stand and fight', risk: fight(g, r, .34 * k), act: o => { free(); if (q) thin(g, q, o ? q.n * .5 : q.n * .9); return o ? yet(hurt(g, r, 'fighting in the street'), 'It bought them a way out.') : 'Quick and ugly. All theirs.'; } },
    { label: 'Lose them in the side streets', cost: '20 minutes', risk: sneak(g, r, .2 * Math.min(k, 1.7)), act: o => { free(); skip(r, 20); return o ? yet(hurt(g, r, 'being chased'), 'They’ve lost them, though.') : 'Left, left, right, over a wall. Gone.'; } },
    ...(list(r.bag).length ? [{ label: 'Drop the bags and go', cost: 'Lose what they’re carrying', act: () => { free(); r.bag = {}; return 'Empty-handed, but home’s still an option.'; } }] : []),
    ...shoot(g, r, () => { free(); if (q) thin(g, q, 6 + R(g) * 8); })
  ]; },
  people: (g, r) => [
    { label: 'Let them pass', act: () => 'Everyone keeps to their own side of the road.' },
    { label: 'Share some food', cost: '2 food', off: (r.bag.food || 0) < 2, act: () => { r.bag.food -= 2; const n = take(r, 'medicine', 2) || take(r, 'fuel', 2); return n ? 'They look surprised. Then they hand something back.' : 'They look surprised. They say thank you. It’s been a while.'; } },
    { label: 'Take theirs', risk: fight(g, r, .3), act: o => { const n = take(r, 'food', 7); g.shame = (g.shame || 0) + 1; return o ? yet(hurt(g, r, 'robbing strangers'), `${n} food, for that.`) : n ? `${n} food. They didn’t put up a fight. It’d be easier if they had.` : 'There was no room to carry it. They left it in the road.'; } }
  ],
  dusk: (g, r, c) => [
    { label: 'Keep going in the dark', risk: sneak(g, r, .16), act: o => o ? yet(hurt(g, r, 'walking home in the dark'), 'They’re still walking.') : 'Slowly, and by the wall.' },
    { label: 'Hole up until morning', cost: 'Back tomorrow', risk: sneak(g, r, .09), act: o => { camp(r); return o ? yet(hurt(g, r, 'sleeping rough'), 'They’ve found somewhere better to see out the night.') : 'A flat with a door that still shuts. It’ll do.'; } }
  ],
  locked: (g, r, c) => [
    ...(r.kit.crowbar ? [{ label: 'Use the crowbar', cost: '5 minutes', act: () => { skip(r, 5); place(g, r).locked = false; return 'Pops like a tin.'; } }] : []),
    { label: 'Break it down', cost: '10 minutes, and loud', risk: sneak(g, r, .2), act: o => { skip(r, 10); place(g, r).locked = false; heat(g, ...near(r), .18); return o ? yet(hurt(g, r, 'breaking in'), 'The door’s open, though.') : 'It gave in before the neighbours did.'; } },
    { label: 'Find another way in', cost: '30 minutes', risk: sneak(g, r, .11), act: o => { skip(r, 30); place(g, r).locked = false; return o ? yet(hurt(g, r, 'climbing in'), 'They’re in, though.') : 'A toilet window. It’s always a toilet window.'; } },
    leave(g, r)
  ],
  inside: (g, r) => [
    { label: 'Clear it out', cost: '15 minutes', risk: fight(g, r, .36), act: o => { skip(r, 15); place(g, r).nest = false; return o ? yet(hurt(g, r, 'clearing a building'), 'It’s clear, though.') : 'Quiet again. Properly, this time.'; } },
    { label: 'Grab what’s by the door', risk: sneak(g, r, .17), act: o => { r.grab = true; return o ? yet(hurt(g, r, 'grabbing what they could'), 'They got something.') : 'In, out, and mostly tins.'; } },
    ...shoot(g, r, () => { place(g, r).nest = false; }), leave(g, r)
  ],
  dog: (g, r) => [
    { label: 'Bring it along', cost: 'Eats 1 food a day', act: () => { g.kit.dog = 1; return 'It falls in beside them as if it was always the plan.'; } },
    { label: 'Leave it be', act: () => 'It watches them go in. It’s still there when they come out.' }
  ],
  door: g => { const w = g.watched ? 1 : 1.6, wall = 1 - Math.min(.7, g.base.strength * .07 + g.boards * .022); return [
    { label: 'Keep still and hope', risk: hold(g, .5 * w * wall), act: o => o ? broke(g) : 'It felt like an hour. Then they went to bother someone else.' },
    ...(g.stock.materials >= 3 ? [{ label: 'Brace the door', cost: '3 materials', risk: hold(g, .24 * w * wall), act: o => { spend(g, 'materials', 3); return o ? broke(g) : 'The door held. So did everyone leaning on it.'; } }] : []),
    { label: 'Go out and see them off', risk: hold(g, .34 * w, true), act: o => o ? hurt(g, null, 'defending the door') : 'Seen off. Someone’s going to have to wash that wall.' },
    ...(g.stock.ammo >= 2 ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: hold(g, .08 * w), act: o => { spend(g, 'ammo', 2); heat(g, g.base.x, g.base.y, .22); return o ? hurt(g, null, 'defending the door') : 'Very effective. Very loud.'; } }] : [])
  ]; },
  swap: (g, r, c) => [
    ...c.deals.map(([a, n, b, m]) => ({ label: `${n} ${LABEL[a].toLowerCase()} for ${m} ${LABEL[b].toLowerCase()}`, off: g.stock[a] < n, act: () => { spend(g, a, n); g.stock[b] += m; return 'Shaken on, elbows only.'; } })),
    { label: 'No, thanks', act: () => 'A nod, and on to the next street.' }
  ]
};
const turnBack = (g, r) => ({ label: 'Turn back', cost: 'Straight home', act: () => { back(g, r); return 'Not today.'; } });
const leave = (g, r) => ({ label: 'Leave it', act: () => { r.skip = true; return 'It’ll still be there tomorrow. So will they.'; } });
const shoot = (g, r, then) => armed(r) ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: fight(g, r, .07), act: o => { r.ammo -= 2; then?.(); heat(g, ...near(r), .25); return o ? yet(hurt(g, r, 'a gunfight, more or less'), 'It did the job, though.') : 'That did it. The whole postcode heard.'; } }] : [];
function broke(g, q) {
  g.boards = Math.max(0, g.boards - 5); g.broke = true; const told = !!g.fate; for (const o of [g.hush, g.no]) if (o) delete o.board; const t = hurt(g, null, 'when they got in'), k = pick(g, ['food', 'water', 'materials', 'medicine'].filter(k => g.stock[k] >= 2)), n = k ? Math.ceil(g.stock[k] * .2) : 0; if (n) spend(g, k, n);
  const w = able(g), last = q && thin(g, q, 2 + power(g, w.length ? w : home(g)) * (1.5 + R(g))); if (q && !last) away(g, q);
  const left = home(g), out = !left.length ? 'There was nobody left to put them out again.' : `${left.length > 1 ? 'It took everyone' : `It took ${left[0].name} an age`} to get them back out through the door${last ? ', and none of them got far' : ''}.`; return `${told ? '' : 'They got in. '}${t}${t ? ' ' : ''}${!told ? out : !left.length ? out : last ? 'The rest of them never got past the hall.' : 'The rest are back out in the road, and the door’s shut.'}${n ? ` ${n} ${LABEL[k].toLowerCase()} ${{ food: 'trodden into the floor', water: 'all over the floor', materials: 'in splinters', medicine: 'under somebody’s boot' }[k]}.` : ''}`;
}
const loose = (g, r, c) => [                                          // a crowd too far from home to be on the map
    { label: 'Wait it out', cost: `About ${c.wait} minutes`, risk: sneak(g, r, .1), act: o => { skip(r, c.wait); return o ? yet(hurt(g, r, 'waiting for a crowd to pass'), 'The rest drifted off, in the end.') : 'They drifted off, in the end.'; } },
    { label: 'Slip past', risk: sneak(g, r, .28), act: o => o ? yet(hurt(g, r, 'slipping past a crowd'), 'They’re past, though.') : 'Past them. Not one head turned.' },
    { label: 'Run for it', risk: sneak(g, r, .42), cost: 'Loud', act: o => { heat(g, ...near(r), .2); r.d += 150; return o ? yet(hurt(g, r, 'running from a crowd'), 'They got away, though.') : 'They ran, and it worked. It won’t always.'; } },
    turnBack(g, r)
];
