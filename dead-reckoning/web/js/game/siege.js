// The dead at one of your barricades. George: "Drawing zombies off from a barricade seems to be the only way to deal with them? ... Violence should
// be an option. It shouldn't just be a minor inconvenience." So there are ways to fight, and each costs something different; when a barricade comes
// down it's the worst thing that can happen to you short of the front door; and afterwards there are the bodies. No screen in here.
import { R, dark, demand, heat, home, hour, hurt, lose, press, spend } from './sim.js';
import { TOUGH, able, breach, called, on, power, settle, taken, wall } from './hold.js';
import { go, group, leave as away, many } from './dead.js';
import { mark } from './morale.js';
import { has, him, put } from './people.js';
import { help } from './others.js';
import { LEAN, S, bored, crewOf, off, thin, told_, yet } from './trouble.js';

const HOW = 'on the barricade', H = 60, DAY = 1440, part = (g, a, b) => a + R(g) * (b - a), alive = (g, q) => g.dead.includes(q);
// A fire burns people. It doesn't bite them
function burnt(g, who) {
  const w = who.filter(p => !p.dead); if (!w.length) return ''; const p = w[Math.floor(R(g) * w.length)]; lose(g, p.id, Math.round(10 + R(g) * 24), 'in a fire'); g.hurts = p.id; if (p.dead) return `${p.name} was too close when it caught. ${put('{p.He}', { p })} didn’t make it.`;
  p.wound = true; return put(S(g, ['{p} has burnt both {p.his} hands.', 'It caught sooner than anybody expected, and {p} has burns all up one arm.', ['two', '{p}’s coat caught fire. They got it off {p.him}, but {p.he}’s got burns on {p.his} neck.'], ['alone', '{p}’s coat caught fire. {p.He} got it off, but {p.he}’s got burns on {p.his} neck.']], [w.length > 1 ? 'two' : 'alone']), { p });
}
const cut = (n, was) => n >= was * .6 ? 'most of them' : n >= was * .3 ? 'a good few of them' : n > 1 ? 'some of them' : n ? 'one of them' : '';      // nobody's counting while it's going on

/* ---- At the barricade */
export function siege(g, c) {
  const q = group(g, c.gid), w = wall(g, c.wid), who = crewOf(g, c), P = power(g, who), n = q.n, worn = w.hp / TOUGH[w.lvl] * (w.ramp > g.t ? .7 : 1), one = who.length === 1, f = [one ? 'alone' : 'two', ['', 'bins', 'wood', 'cars'][w.lvl] || 'bins', ...(dark(g.t) ? ['dark'] : [])], both = (h, t) => h && t && !/ didn’t make it/.test(h) ? `${h} ${t}` : h || t;      // `ramp`: the last lot are still lying against it, and make something to climb on
  const hit = d => { if (c.firm) { delete c.firm; d = Math.min(d, w.hp - 1); } w.hp -= d; const left = Math.max(0, w.hp) / TOUGH[w.lvl]; if (!w.low || g.t - w.low.t > 2880 || left < w.low.left) w.low = { t: g.t, left }; return w.hp <= 0; };
  const kill = k => { const was = q.n, last = thin(g, q, k), did = last ? was : was - q.n; c.fell = (c.fell || 0) + did; return last ? c.round ? 'the last of them' : 'all of them' : cut(did, was); };
  const over = said => { pile(g, w, c.fell); mark(g, 'held', 6, 'They held them off', 2); return / (all|the last) of them/.test(said) ? said : `${said} That was the last of them.`; };
  // What it's come to: they're all dead, or it's come down, or it goes on
  const then = (said, fell) => {
    if (!alive(g, q)) return over(said); if (fell) return through(g, c, q, w, said);
    if (!home(g).length) { breach(g, w); go(g, q, g.base.x, g.base.y, 'hunt'); return `${said} There’s nobody left to hold it, and they’re coming over.`; }
    if (c.round >= 4 && R(g) < .3 + c.round * .06) { pile(g, w, c.fell); away(g, q); return `${said} The rest have given up, and they’re walking off.`; }
    c.ready = true; c.round++; demand(g, 'siege', null, { ...c, n: q.n, said }); return '';
  };
  // What there is to do is settled when the question’s asked, so nothing’s taken away again while they’re in the middle of it
  const can = c.can?.round === c.round ? c.can : c.can = { round: c.round, wood: g.stock.materials >= 4 && worn < .98, fuel: g.stock.fuel >= 3, ammo: g.stock.ammo >= 2, pair: c.round > 0 && who.length > 3 ? [...who].filter(p => p.hp >= 50 && p.tired < 80).sort((a, b) => nerve(b) - nerve(a)).slice(0, 2).map(p => p.id) : [] };
  const best = can.pair.map(id => who.find(p => p.id === id)).filter(Boolean), out = [];
  if (who.length) {
    // The line comes after it's known whether the barricade's still up (`b`), so nobody's told it's holding just before they're told it isn't
    const tell = (b, did, list) => told_(who, S(g, [...(did ? [`{Usve} killed ${did}.`] : b ? ['{Usve} been pushed back.'] : []), ...(b ? [] : list)], [...f, ...(did ? ['some'] : ['none']), ...(alive(g, q) ? ['left'] : [])]));
    out.push({ label: 'Fight them over the top', cost: `${one ? `${who[0].name}, alone. ` : ''}Kills a lot, but they can reach you`, risk: press(g, who, n, 1.05, worn, c.ready), act: o => { const did = kill(P * part(g, 1.6, 3.4) * (o ? .7 : 1)), b = hit(n * LEAN * part(g, .18, .82)); c.loud = true; c.last = 'fight'; const t = tell(b, did, [['none', '{Us} can’t reach them from up there.'], ['none', 'The ones at the back keep pushing the front ones out of reach.'], ['some left', `{Usve} killed ${did}, and the ones behind are climbing up on them.`], ['some left', `{Usre} leaning over and hitting anything that comes up. {Theyve} killed ${did}.`]]); return then(o ? both(hurt(g, null, HOW, who, 1.35), did ? told_(who, `{Theyve} killed ${did}.`) : '') : t, b); } });
    if (can.wood) out.push({ label: 'Shore it up', cost: '4 materials', risk: press(g, who, n, .24, worn, c.ready), act: o => { spend(g, 'materials', 4); w.hp = Math.min(TOUGH[w.lvl], w.hp + Math.max(26, TOUGH[w.lvl] * .4)); const b = hit(n * LEAN * part(g, .15, .38)), did = kill(P * part(g, .1, .5)); c.loud = true; c.last = 'shore'; return then(o ? hurt(g, null, HOW, who) : tell(b, did, ['{Usve} got a door and a bed frame up against it, and it’s stopped moving.', '{Usve} nailed more boards across the bad part.', ['cars', '{Usve} put a car door over the worst of the gaps.'], ['wood', '{Usve} wedged two more scaffold poles against the back of it.']]), b); } });
    else out.push({ label: 'Hold it shut', cost: 'Doesn’t kill many', risk: press(g, who, n, .3, worn, c.ready), act: o => { const b = hit(n * LEAN * part(g, .18, .44)), did = kill(P * part(g, .15, .7)); c.loud = true; c.last = 'hold'; return then(o ? hurt(g, null, HOW, who) : tell(b, did, ['It’s holding, and none of them have got through.', ['two', `${who.length > 2 ? 'Everybody’s' : 'They’re both'} pushing against it, and it’s holding so far.`], ['alone', '{Us} has {their} back against it, and it’s holding so far.'], ['two', 'It moved a few inches, and they pushed it back.']]), b); } });
    if (can.fuel) out.push({ label: 'Burn them', cost: `3 fuel. ${g.rain ? 'It won’t burn well in the rain' : 'It might spread'}`, risk: Math.max(.05, Math.min(.4, .09 + (1 - worn) * .14 + (one ? .05 : 0))), act: o => { spend(g, 'fuel', 3); const did = kill(Math.min(24, q.n * part(g, .4, .75) * (g.rain ? .45 : 1))), caught = R(g) < (g.rain ? .1 : .34), b = hit(caught ? TOUGH[w.lvl] * part(g, .35, .6) : n * LEAN * .1); smoke(g, w, .3); c.loud = true; c.last = 'burn'; c.fire = true; const said = did ? `The fire’s killed ${did}.` : 'The rain’s put most of it out, and the fire hasn’t killed any of them.'; return then(`${both(o ? burnt(g, who) : '', said)}${caught && !b ? ' It’s spread to the barricade as well.' : ''}`, b); } });
    if (can.ammo) out.push({ label: 'Shoot', cost: '2 ammunition, and loud', risk: press(g, who, n, .2, worn, c.ready), act: o => { spend(g, 'ammo', 2); const did = kill(5 + R(g) * 6 + P * .5), b = hit(n * LEAN * .2); heat(g, q.x, q.y, .18); c.loud = true; c.last = 'shoot'; const t = `The shots killed ${did || 'nobody'}.`.replace('killed nobody', 'didn’t kill any of them'); return then(both(o ? hurt(g, null, HOW, who) : '', o ? t : S(g, [t, `${t} Everything for half a mile will have heard them.`])), b); } });
    const friends = help(g, q, said => then(said, false)); out.push(...friends);
    if (best.length > 1 && !friends.length) { const [a, b_] = best; out.push({ label: 'Go round behind them', cost: `${a.name} and ${b_.name}, out in the road`, by: [a.id, b_.id], risk: press(g, best, n, 1.15, .4, true), act: o => { const did = kill(power(g, best) * part(g, 2.6, 5) * (o ? .6 : 1) + P * part(g, .6, 1.2)), b = hit(n * LEAN * part(g, .08, .22)); c.last = 'fight'; return then(o ? yet(hurt(g, null, 'out in the road', best, 1.25), did ? `${a.name} and ${b_.name} killed ${did}.` : 'They got back over the wall.') : did ? `The ones at the back never turned round. ${a.name} and ${b_.name} killed ${did}, and they’re both back inside.` : `${a.name} and ${b_.name} couldn’t get close, and they’re both back inside.`, b); } }); }
  }
  if (!c.round && !c.loud && out.length < 5) out.push({ label: 'Keep quiet', cost: 'And hope it holds', slow: true, act: () => { const b = hit(n * LEAN * part(g, .45, 1.15)); if (!b && R(g) < .5 - n * .008) return bored(g, q, 'They’ve stopped pushing at it.'); return then(b ? home(g).length > 1 ? 'They kept quiet, and it didn’t help.' : told_(home(g), '{Us} kept quiet, and it didn’t help.') : home(g).length > 1 ? 'They kept quiet. The dead are still pushing.' : told_(home(g), '{Us} kept quiet. The dead are still pushing.'), b); } });
  out.push({ label: 'Fall back', cost: 'Lose the barricade', act: () => { pile(g, w, c.fell); breach(g, w); return indoors(g, q, w, home(g).length > 1 ? `${home(g).length > 2 ? 'Everybody’s' : 'They’re both'} back in the house, and the barricade’s down.` : told_(home(g), '{Usre} back in the house, and the barricade’s down.')); } });
  return out;
}
const nerve = p => (p.skill === 'fight' ? 2 : 0) + (has(p, 'quick') ? 1 : 0) - p.tired / 60 + p.hp / 100;

/* ---- It's come down. They're in the gap, and there's about a minute to do something about it */
function through(g, c, q, w, said) { breach(g, w); pile(g, w, c.fell); demand(g, 'through', null, { gid: q.id, wid: w.id, n: q.n, who: c.who, st: c.st, said, last: c.last }); return ''; }
export const gap = (g, c) => {
  const q = group(g, c.gid), w = wall(g, c.wid), who = crewOf(g, c), P = power(g, who), n = q?.n || 0, one = who.length === 1; if (!q || !w) return [{ label: 'They’ve gone', act: () => '' }]; c.fuel ||= g.stock.fuel >= 3;
  const back = said => indoors(g, q, w, said), out = [], ran = one ? told_(who, '{Theyve} run for the house.') : `${who.length > 2 ? 'Everybody’s' : 'They’ve both'} run for the house.`;
  if (who.length) out.push({ label: 'Fight them in the gap', cost: one ? `${who[0].name}, alone` : 'Hand to hand', risk: press(g, who, n, 1.25, .1, true), act: o => {
    const was = q.n, last = thin(g, q, P * part(g, 2.2, 4.4) * (o ? .75 : 1)), did = cut(was - (last ? 0 : q.n), was), h = o ? hurt(g, null, HOW, who, 1.6) : '', all = told_(who, o ? '{They}' : '{Us}'); pile(g, w, was - (last ? 0 : q.n));
    if (last) { mark(g, 'held', 7, 'They fought them off in the road', 3); return `${h ? h + ' ' : ''}${all} killed all of them. The barricade will have to be built again.`; }
    if (q.n < was * .45 || q.n < 5) { away(g, q); return `${h ? h + ' ' : ''}${all} killed ${did}, and ${q.n > 1 ? 'the rest are' : 'the last one’s'} walking off.`; } return back(`${h ? h + ' ' : ''}${all} ${did ? `killed ${did}` : 'couldn’t hold the gap'}, but there were too many. ${ran}`.replace('couldn’t hold the gap, but there were too many', 'couldn’t hold the gap')); } });
  const alley = w.cls === 0, are_ = alley ? 'The bins are' : 'The car’s';      // nobody's parked a car down an alley
  if (who.length > 1) out.push({ label: alley ? 'Push the bins across the gap' : 'Push a car across the gap', cost: alley ? 'They might not hold' : 'It might not move in time', ...(alley && { beats: [`${who[0].name} and ${who[1].name} get behind a row of wheelie bins and push.`, 'Two of them tip over on the way.', 'One of the dead is round the side of them already.'] }), risk: press(g, who, n, .5, .3, true), act: o => {
    const h = o ? hurt(g, null, HOW, who) + ' ' : '', k = Math.max(.25, Math.min(.85, .42 + who.length * .07 + (who.some(p => p.skill === 'build') ? .12 : 0) - n * .006 - (o ? .2 : 0)));
    if (R(g) > k) return back(`${h}${alley ? 'The bins went over, and the dead came straight across them' : 'The car wouldn’t move, and they were already past it'}. ${ran}`); const lvl = 1; Object.assign(w, { made: 1, lvl, hp: TOUGH[lvl] * .6, up: 0, ...(!alley && { car: true }) }); settle(g, true); thin(g, q, P * part(g, .3, 1));
    if (!alive(g, q)) return `${h}${are_} across the gap, and there’s nothing left on the other side.`; if (R(g) < .4) { away(g, q); return `${h}${are_} across the gap, and ${alley ? 'they’re' : 'it’s'} wedged. The dead have stopped pushing, and they’re walking off.`; } demand(g, 'siege', null, { gid: q.id, wid: w.id, round: 3, n: q.n, ready: true, loud: true, who: c.who, st: c.st, said: `${h}${are_} across the gap, and the way in’s shut again.` }); return ''; } });
  if (g.stock.fuel >= 3 || c.fuel) out.push({ label: 'Set fire to the gap', cost: `3 fuel. ${g.rain ? 'It won’t burn well in the rain, and the' : 'The'} barricade will go too`, risk: Math.max(.08, Math.min(.4, .15 + (one ? .06 : 0))), act: o => {
    spend(g, 'fuel', 3); const was = q.n, last = thin(g, q, q.n * part(g, .45, .8) * (g.rain ? .5 : 1)), h = o ? burnt(g, who) + ' ' : ''; pile(g, w, was - (last ? 0 : q.n)); w.made = .02; smoke(g, w, .34);
    if (!last) q.n < 9 || R(g) < .6 ? away(g, q) : off(g, q, 90 + Math.floor(R(g) * 60)); return `${h}${last ? 'The fire’s killed all of them.' : `The fire’s killed ${cut(was - q.n, was) || 'some of them'}, and the rest won’t come through it.`} The barricade’s burnt down.`; } });
  out.push({ label: home(g).length > 2 ? 'Everybody into the house' : home(g).length > 1 ? 'Both of them into the house' : 'Into the house', cost: 'The dead will have the run of the street', act: () => back(home(g).length > 1 ? `${home(g).length > 2 ? 'Everybody' : 'They both'} got indoors, and the door’s bolted.` : told_(home(g), '{Us} got indoors, and the door’s bolted.')) });
  return out;
};
// Running for it. They come after you, and there's nothing between them and anything else you've got
function indoors(g, q, w, said) {
  const b = g.held.filter(b => Math.hypot(b.x - w.at[0], b.y - w.at[1]) < 170 && !b.shut).sort((a, b) => Math.hypot(a.x - w.at[0], a.y - w.at[1]) - Math.hypot(b.x - w.at[0], b.y - w.at[1]))[0], got = b && R(g) < .3 + q.n * .012; if (got) taken(g, b);
  go(g, q, g.base.x, g.base.y, 'hunt'); q.told = true; return `${said}${got ? ` The dead have got into ${called(b)} on the way.` : ''} They’re making for the front door.`;
}
// It can be seen from a long way off
function smoke(g, w, v) { heat(g, ...w.at, v); const far = (g.dead || []).filter(q => q.mode === 'idle' || q.mode === 'drift').map(q => [q, Math.hypot(q.x - w.at[0], q.y - w.at[1])]).filter(([, d]) => d > 60 && d < 650).sort((a, b) => a[1] - b[1])[0]; if (far && R(g) < .55) go(g, far[0], ...w.at, 'noise'); }

/* ---- Afterwards. Somebody has to do something about the bodies */
function pile(g, w, n) { if (!n || n < 6) return; const h = (g.heaps ||= []).find(h => h.wid === w.id); if (h) { h.n += n; h.t = g.t; } else g.heaps.push({ wid: w.id, st: w.st || '', at: [...w.at], n, t: g.t }); }
export const rotten = g => g.rot > g.t ? 2.3 : 1;                       // how much likelier anybody is to fall ill
export function aftermath(g) {                                         // every hour
  if (g.ask || g.deed || g.event || !g.heaps?.length || dark(g.t) || hour(g.t) < 8 || hour(g.t) > 16 || able(g).length < 1 || (g.dead || []).some(q => q.mode === 'hunt')) return; const h = g.heaps.find(h => g.t - h.t > 3 * H && !(h.left > g.t)); if (!h) return; demand(g, 'heap', null, { h });
}
export const BEGIN = {
  heap: (g, _, { h }) => {
    const a = able(g), p = a[Math.floor(R(g) * a.length)], w = g.walls.find(w => w.id === h.wid), up = w && w.made >= 1, where = h.st ? `on ${h.st}` : 'in the alley', f = [...(up ? ['up'] : ['down']), ...(h.n > 14 ? ['lots'] : []), ...(h.left ? ['again'] : ['fresh']), ...(home(g).length > 1 ? ['two'] : ['alone'])], n = many(h.n);
    return { title: `${up ? 'The barricade' : 'The bodies'} ${where}`, art: 'heap', a: p.id, who: [p.id], text: put(S(g, [['up two', `There are ${n} bodies up against the barricade ${where}. “We can’t leave them there,” says {p}.`], ['up fresh', `{p} has been to look at the barricade ${where}. The ones that were killed are still lying against it, and the smell’s already coming in at the windows.`], ['up lots', `The bodies are piled up against the barricade ${where}, nearly to the top. {p} thinks the next lot could climb straight up them.`],
      ['down', `There are ${n} bodies lying ${where}, where the barricade was. {p} says somebody has to move them before it’s built again.`], ['down two', `Nobody’s moved the bodies ${where}. “We can’t leave them there,” says {p}.`], ['again', `The bodies ${where} are still there, and {p} says it’s getting worse every day.`]], f), { p }) };
  }
};
export const CHOICE = {
  heap: (g, _, c) => {
    const { h } = c, clear_ = () => { g.heaps = (g.heaps || []).filter(o => o !== h && !(o.wid === h.wid && o.t === h.t)); }, two = able(g).filter(p => p.tired < 88).sort((a, b) => a.tired - b.tired).slice(0, 2), w = g.walls.find(w => w.id === h.wid), names = two.map(p => p.name).join(' and '), out = [];
    if (g.stock.fuel >= 2) out.push({ label: 'Burn them', cost: '2 fuel. The smoke will show for miles', off: g.rain, act: () => { spend(g, 'fuel', 2); smoke(g, { at: h.at }, .2); clear_(); return `${told_(two.length ? two : home(g), '{Usve}')} burned them in the road, a few at a time. The smell’s in ${home(g).length > 1 ? 'everybody’s' : 'all the'} clothes.`; } });
    if (two.length) out.push({ label: 'Drag them away', cost: `${names}. It’ll wear ${two.length > 1 ? 'them both' : him(two[0])} out`, by: two.map(p => p.id), risk: .07, beats: two.length > 1 ? ['They tie scarves over their mouths and use a tarpaulin.', 'They take them round the corner two at a time, and lay them in a skip.'] : ['{a} ties a scarf over {a.his} mouth and uses a tarpaulin.', '{a.He} takes them round the corner one at a time, and lays them in a skip.'], act: o => { clear_(); for (const p of two) p.tired = Math.min(100, p.tired + (two.length > 1 ? 30 : 45)); return o ? yet(hurt(g, null, 'moving the bodies', two), told_(two, 'One of the bodies wasn’t dead. {Theyve} moved the rest.')) : `The road’s clear. ${names} ${two.length > 1 ? 'have' : 'has'} gone to wash.`; } });
    out.push({ label: 'Leave them there', cost: 'It’ll smell, and somebody could fall ill', act: () => { g.rot = g.t + 5 * DAY; const k = (g.heaps || []).find(o => o === h || o.wid === h.wid && o.t === h.t); if (k) k.left = g.t + 5 * DAY; if (w && w.made >= 1) w.ramp = g.t + 6 * DAY; mark(g, 'rot', -5, 'You can smell the bodies from the house', 5); return ''; } });
    return out;
  }
};
