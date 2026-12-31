// What's chosen takes time to do, and nobody knows how it went until it's done. This is the bit in between: what's said while they're
// doing it (DO), the moment before you find out (CUT), the moment it goes wrong and somebody has to choose (SNAG), and the longer
// stories at home (HOME). No screen in here.
import { R, asleep, back, choose, dark, day, demand, fight, hold, home, hurt, living, lose, member, note, options, pick, press, sentence, sneak, spend } from './sim.js';
import { TOUGH, able, street, wall } from './hold.js';
import { group, gone as cleared, outside, stir } from './dead.js';
import { stranger } from './people.js';
import * as L from './lives.js';
import * as N from './nerve.js';
import { mark } from './morale.js';
import { TALES } from './tales.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), risk_ = (v, a = .02, b = .85) => Math.max(a, Math.min(b, v));
const P = (g, id) => g.people.find(p => p.id === id), fill = (t, a, b, x = {}) => t.replace(/\{(\w+)\}/g, (m, k) => k === 'a' ? a?.name ?? 'Somebody' : k === 'b' ? b?.name ?? 'somebody' : x[k] ?? m);
// The next one along, so nothing's heard twice until everything's been heard once
const next = (g, key, list) => { const n = (g.told ||= {})[key] ??= Math.floor(R(g) * list.length); g.told[key] = n + 1; return list[n % list.length]; };

/* ---- While they're doing it. {a} is whoever's in front, {b} is whoever's with them. Lines with a {b} are left out when there's nobody */
const SHOTS = [['{a} loads, and checks the safety’s off.', '“Wait till they’re closer,” says {a}.', 'Then {a} starts firing.'], ['{a} kneels down and takes aim.', '{a} breathes out slowly and picks the nearest one.', 'The first shot echoes all the way down the street.']];
const DO = {
  crowd: {
    'Go round': [['They back away to the corner without taking their eyes off the crowd.', 'There’s an alley behind the shops. It’s full of bins, but it’s clear.', '{a} checks the far end before going any further.']],
    'Push through': [['“Don’t stop,” says {a}. “Whatever happens, don’t stop.”{&}', 'They run at the thinnest part. There are hands on every side.', '{b} goes over, and gets up again.'], ['{a} picks a gap between two cars and goes for it.', 'It’s closing.', 'Something gets hold of the bag.']],
    'Slip past|back door': [['They take their shoes off so they won’t be heard.', 'They go along the wall one at a time, keeping close to it.{&}', 'The nearest one is about six feet away, with its back to them.'], ['{a} goes first, keeping low.{&}', '{b}’s sleeve brushes against one of them.', 'It starts to turn round.']],
    'Throw': [['{a} picks up an empty milk bottle.', '{a} throws it as far down the road as it’ll go.', 'It takes a second or two to land.']],
    'Wait': [['They get down behind a skip and wait.', 'Their legs go numb. They don’t dare move.', 'Something’s dragging itself along the other side of the skip.']],
    'Take them on': [['“All at once,” says {a}. “On three.”{&}', 'They come in from the side and get the first few before the rest notice.{&}', 'Then the others turn round, and it’s hand to hand.{&}']],
    'Shoot': SHOTS
  },
  chased: {
    'Stand': [['{a} stops. “We can’t outrun them. We’ll have to fight.”{&}', '“Backs to the wall,” says {a}. “Stay together.”{&}', 'The first one reaches them, and the others are right behind it.']],
    'Lose them': [['They turn left, then left again, and come to a locked gate.', 'They climb it. One of the bags catches on the top and tears.', 'They can hear them coming down the alley. There are more up ahead.'], ['They run in through an open front door and straight through the house.', 'The kitchen door’s locked. {a} goes through the drawers, looking for the key.', 'They’re in the hall now.']],
    'Shoot': SHOTS
  },
  block: {
    'Go round': [['There’s a way round through the back gardens.', 'They get over three fences. The last one gives way and comes down with a crash.', 'In the house next door, something starts banging on the window.']],
    'Push': [['{a} climbs up on a bonnet to look for a way through.', 'There’s a gap along the wall, just wide enough to go through sideways.', 'Halfway along, something moves on the other side of the glass.']]
  },
  van: { 'Go through': [['{a} keeps watch while somebody climbs into the back.{&}', 'Most of the boxes are taped up. They have to cut them open one at a time.', 'Something moves at the front of the van, behind the boxes.']] },
  fall: { 'Rest': [['{a} sits down on a wall. “Just give me a minute.”', 'They share out the water and watch both ends of the road.{&}', 'There’s something moving behind the hedge.']] },
  shout: { 'Get them out': [['“Stay by the window!” {a} shouts. “We’re coming up!”', 'They run up the stairs. On the third floor, something’s coming out of one of the flats.', 'The shouting upstairs has stopped.']] },
  people: { 'Take theirs': [['{a} steps out in front of them and tells them to stop.', '“Leave the bags and go,” says {a}. “Nobody has to get hurt.”', 'The taller one has a hand behind their back.']] },
  dusk: {
    'Keep going': [['It’s too dark to see the pavement. They feel their way along the wall.', '{a} counts the turnings.', 'There’s somebody walking behind them. When they stop, it stops.{&}']],
    'Hole up': [['They try four front doors before they find one with a lock that works.', 'They push the sofa against the door and lie down in their coats.', 'At about two in the morning, somebody tries the handle.']]
  },
  outside: {
    'Draw them off': [['{a} takes the big saucepan and a wooden spoon.', '{a} goes out of the back door and over the wall.', 'Nothing happens for a few minutes. Then there’s banging, two streets away.', 'The ones outside start to turn towards it.'], ['{a} does up both laces and has a drink of water.', '“If I’m not back in an hour, don’t come looking,” says {a}.', 'The banging starts. It sounds much too close to the house.']],
    'Throw': [['{a} opens the top window and leans out.', '{a} throws it as far down the road as it’ll go.']],
    'Go out': [['“Stay near the door,” says {a}. “If it goes wrong, get straight back in.”{&}', '{a} goes out first.', 'Two of them turn round straight away.']],
    'Shoot': SHOTS
  },
  siege: {
    'Hold the barricade': [['{a} leans on it as hard as possible, and the others join in.{&}', 'The top rail bends. An arm comes through the gap, up to the elbow.', '“Push!” shouts {a}. “Keep pushing!”'], ['They wait on the inside with whatever they could find.', '{a} and {b} take the middle, where it’s weakest.', 'The whole barricade shifts about a foot.'], ['They’ve all got their backs to it, and their feet are slipping.{&}', 'A plank breaks. {b} gets a shoulder against the hole.']],
    'Hold the door': [['They drag the chest of drawers in front of the door.', '{a} gets behind it and pushes.', 'The door opens six inches, and something gets an arm through.'], ['The screws are coming out of the hinges.', '{a} stands behind the door with a hammer.']],
    'Keep quiet': [['They sit with their backs against it and don’t say a word.', 'They can feel it move every time something leans on the other side.', '{a} needs to cough, and holds it in.'], ['They stand still and breathe as quietly as they can.', 'One of the planks starts to creak.']],
    'Brace': [['They push both tables up against the door, and then the piano.', 'The door’s still moving, a bit at a time.', 'Fingers come in through the letterbox.']],
    'Keep still': [['They put the lamps out and lie down on the floor.', 'The door handle goes down, and comes up again.', '{a} puts a hand over {b}’s mouth.'], ['They can hear it walking round the outside of the house.', 'It’s stopped at the kitchen window.']],
    'Shoot': SHOTS
  },
  caught: { 'Fight': [['All they’ve got is the hammers they were working with.', '“Get in close and stay together,” shouts {a}.', 'They back up against the scaffolding as the first ones get to them.']], 'Drop it': [['“Leave the tools,” shouts {a}. “Run!”', 'It’s about sixty yards to the door.', '{a} looks back to see how close they are.']], 'Shoot': SHOTS },
  shutin: { 'Hunt': [['They split up and work down both sides of the street.', 'They look in the gardens and the bin stores, and under the cars.', '“Over there,” says {a}, quietly.']], 'Open up': [['{a} has found an old handbell to lead them out with.', 'They pull the barricade open, just wide enough.', '{a} walks out backwards, ringing the bell.']], 'Shoot': SHOTS },
  found: { '': [['{a} goes in first, with the torch.', 'There’s a body in the hall. It’s been there for weeks.', '“It’s in the front room,” says {a}. “Ready?”'], ['{a} shuts the front door behind them, so it can’t get out into the street.{&}', 'The lamp gets knocked over, and they can’t see.', '“Where is it?” shouts {a}. “Where’s it gone?”']] },
  locked: { 'Break': [['{a} kicks at the lock. The door moves a bit each time.', 'It’s making a lot of noise.']], 'Find': [['There’s a small window round the back, above the bins.', '{a} gets it open and climbs in head first.']] },
  inside: { 'Clear': [['{a} knocks on the door frame, to draw them out.', 'The first one comes round the end of the counter.']], 'Grab': [['{a} goes in fast and starts filling a bag from the nearest shelf.', 'Something moves at the back of the shop.']], 'Shoot': SHOTS },
  door: { '': [['The door handle goes down, and comes up again.', '{a} stands behind the door with a hammer.']] },
  turning: { 'sits with': [['{b} sits down next to the bed and starts to read.', '{a}’s breathing gets slower, and then it stops.', '{b} carries on reading for a while.']] },
  turned: { 'Finish': [['They stand outside the door with a hammer. Nobody wants to be the one to do it.', '“{a}?” says somebody. “{a}, can you hear me?”']] }
};
const ALONE = ['{a} checks both ways.', 'It’s very quiet.', 'There’s nobody else here to help.'];
const ANY = [['They go quietly, and nobody talks.{&}', '{a} holds up a hand, and they all stop.{&}']];

/* ---- The moment before you find out. What's on the screen, and the button that shows you */
// The first list could go either way. The second is only for when it's gone badly
const CUT = {
  fight: [[['It’s gone quiet in there.', 'Go and look'], ['Everybody’s standing on the stairs, listening.', 'Go in'], ['Somebody’s crying.', 'Go and look']]],
  refuse: [[['You can hear them talking, but not what they’re saying.', 'Wait'], ['It’s been nearly half an hour.', 'Go and see']]],
  walkout: [[['The talking’s stopped.', 'Go in'], ['The kitchen door opens.', 'Look up']]],
  wander: [[['There are two people at the corner, talking.', 'Keep watching'], ['They’re both out of sight round the corner.', 'Wait'], ['Somebody’s shouting, further up the road.', 'Listen']]],
  step: [[['They’re past. It’s gone quiet behind them.', 'Look back'], ['They don’t stop till they get to the corner.{&}', 'Look back'], ['A curtain moves in an upstairs window.', 'Look round']], [['Somebody indoors is banging on the window and pointing.', 'Look round']]],
  wait: [[['They stand in the doorway and try not to breathe too loudly.{&}', 'Wait'], ['One of them has stopped and turned round.', 'Don’t move'], ['The footsteps have stopped.', 'Look out']], [['There’s something on the step.', 'Look down']]],
  road: [[['The noise has stopped.', 'Look back'], ['For a few seconds nobody can see {a}.{&}', 'Keep looking'], ['There’s somebody leaning against the wall at the end of the road.', 'Get closer'], ['They stop under a railway bridge to get their breath back.{&}', 'Count heads'], ['{a} stops, and listens.', 'Listen']], [['{a} is on the ground, and isn’t moving.', 'Go to {a}'], ['Somebody’s shouting for help. It’s hard to tell who.{&}', 'Listen'], ['There’s fresh blood on the road.', 'Follow it']]],
  wall: [[['The barricade’s stopped moving.', 'Look over the top'], ['It’s gone quiet on the other side.', 'Count heads'], ['There’s dust everywhere. You can’t see who’s still standing.', 'Wait for it to clear']], [['Somebody’s sitting in the road, holding their arm.', 'Go over to them'], ['One of them isn’t getting up.', 'Go over']]],
  door: [[['It’s over. Nobody’s moved yet.', 'Look round'], ['The banging’s stopped.', 'Put your ear to the door'], ['It’s gone quiet outside.', 'Count heads']], [['They’re all sitting down where they were standing. One of them’s slumped over.', 'Go over'], ['There’s blood on the hall floor, going into the kitchen.', 'Follow it']]],
  out: [[['The banging’s stopped.', 'Go to the back window'], ['It’s been twenty minutes.', 'Keep waiting'], ['There’s nobody left at the front of the house.', 'Look up the road']]],
  grabbed: [[['There’s somebody running. It sounds like one person.', 'Listen'], ['Something comes round the corner, fast.', 'Look']]], left: [[['{b} gets as far as the traffic lights, stops, and turns round.', 'Look back']]],
  corner: [[['It’s been ten minutes, and nobody’s come out of that yard.', 'Wait a bit longer'], ['It’s gone quiet in there.', 'Look']]],
  arm: [[['They pull as hard as they can, and something gives.', 'Look'], ['There’s a tearing noise.', 'Look']]], hall: [[['It’s gone quiet upstairs.', 'Go up'], ['Something falls over upstairs.', 'Go up']]], under: [[['There’s dust everywhere. You can’t see who’s still standing.', 'Wait for it to clear'], ['The front door opens, and somebody gets pulled in.', 'See who it is']]],
  game: [[['The birds have all gone up out of the trees.', 'Look'], ['{a} keeps very still.', 'Keep watching'], ['Something’s running through the bushes.', 'Go after it']]], litter: [[['She’s stopped growling.', 'Wait'], ['She’s getting up.', 'Keep still']]],
  dogs: [[['The barking’s stopped.', 'Look round'], ['One of them’s still growling.', 'Look round']], [['Somebody’s on the ground, and there are three dogs on top of them.', 'Get them off']]], stuck: [[['Everybody keeps still.', 'Listen'], ['There were footsteps, and now there aren’t.', 'Look round']]], grass: [[['They’ve both gone down in the long grass.', 'Go and look'], ['It’s gone quiet over there.', 'Look']]],
  close: [[['They’ve both gone down behind the car.', 'Go round and look'], ['It’s stopped moving.', 'Look'], ['{a} is on the ground.', 'Go to {a}']], [['There’s blood all over {a}’s sleeve.', 'Look at the arm']]],
  clearout: [[['They stop banging, and wait.', 'Listen'], ['It’s gone quiet in the road.', 'Look out']], [['Front doors are opening on both sides of the road.', 'See what comes out'], ['Somebody shouts, and the banging stops.', 'Look out']]],
  found: [[['It’s gone quiet in there.', 'Go in'], ['Somebody’s come to the door. There’s blood all down their front.', 'See whose it is']]],
  return: [[['The letterbox shuts.', 'Look'], ['You can hear somebody breathing on the other side of the door.', 'Look']]], cry: [[['That was the back gate.', 'See who it is'], ['Somebody’s come into the yard.', 'Look out']]], toll: [[['He looks up at each of the windows.', 'Wait'], ['He hasn’t said anything for a while.', 'Wait']]],
  gate: [[['It’s too dark to see the end of the yard.', 'Go closer']]], face: [[['Somebody’s drawn the curtain.', 'Open the curtain']]], tins: [[['Whoever’s in there holds out a hand.', 'Take it']]], lead: [[['There’s one vote left to count.', 'Open it']]], latch: [[['Something’s got in. It’s in the hall.', 'Light the lamp']]],
  turning: [[['{b} has stopped reading.', 'Go in']]], turned: [[['The bedroom door’s open.', 'Look in']]], boxroom: [[['It’s gone quiet in there.', 'Listen at the door'], ['The footsteps have stopped.', 'Hold up the lamp']]], row: [[['The kitchen’s gone quiet.', 'Open the kitchen door']]], bitten: [[['It’s done. They’ve got a towel round it.', 'Look at the arm']]], leaving: [[['The front door opens and shuts.', 'Look in the hall']]],
  home: [[['They’ve been in there a long time.', 'Go in']]]
};
const where = d => CUT[d.ask.kind] ? /keeps running$/.test(d.label) ? 'left' : d.ask.kind : d.home ? 'home' : d.run ? /^(Wait|Hole up|Rest)/.test(d.label) ? 'wait' : d.ask.c.door ? 'step' : 'road' : d.ask.kind === 'outside' && /^Draw/.test(d.label) ? 'out' : d.wid || d.ask.kind === 'caught' || d.ask.kind === 'shutin' ? 'wall' : 'door';

/* ---- Doing it */
export const weighs = o => o.risk !== undefined || !!o.slow;             // anything with something riding on it
const doers = (g, a, o) => { const c = a.c, r = g.runs.find(r => r.id === a.run); return (o.by || (r ? r.who : /^Draw/.test(o.label) ? [c.who] : Array.isArray(c.who) ? c.who : able(g).map(p => p.id))).filter(id => P(g, id) && !P(g, id).dead); };
export function commit(g, i) {
  const a = g.ask, o = options(g)[i], who = doers(g, a, o), n = (g.deeds = (g.deeds || 0) + 1), [p, q] = [who[n % Math.max(1, Math.min(who.length, 3))] ?? who[0], 0].map((id, k) => k ? P(g, who.find(x => x !== who[n % Math.max(1, Math.min(who.length, 3))])) : P(g, id));
  const set = o.beats ? [o.beats] : Object.entries(DO[a.kind] || {}).find(([k]) => new RegExp(k).test(o.label))?.[1] || ANY, lines = [...(a.kind === 'turning' ? (x => x.map(t => fill(t, P(g, a.c.id), q || p)))(set[0]) : next(g, 'do' + a.kind + o.label.slice(0, 5), set).filter(t => q || !/\{b\}|\{&\}/.test(t)).map(t => fill(t.replace('{&}', ''), p, q)))];
  if (lines.length < 2) lines.push(...ALONE.map(t => fill(t, p)).slice(0, 3 - lines.length));
  g.ask = null; g.deed = { ask: a, label: o.label, risk: o.risk ?? null, ...(o.miss && { miss: o.miss }), ...(o.cut && { cut: o.cut }), who, a: p?.id, b: q?.id, gid: a.c.gid || 0, wid: a.c.wid || 0, run: a.run || 0, home: !!a.c.home, ...(where({ ask: a, label: o.label }) === 'out' && { at: 'out' }), t: g.t, due: g.t + (a.c.home ? 0 : lines.length * 3), lines };
  if (!a.run) rouse(g, 50); return g.deed;
}
// A noise like that gets everybody up, and it's a while before anybody's asleep again
export function rouse(g, m) { for (const p of home(g)) if (!p.shut) p.roused = Math.max(p.roused || 0, g.t + m); }

const cutFor = (g, d, bad) => { if (d.cut) return next(g, 'cut' + d.label.slice(0, 6), d.cut).map(t => fill(t, P(g, d.a), P(g, d.b) || P(g, d.a))); const k = where(d), [any, worse] = CUT[k], w = bad && worse && R(g) < .5, two_ = !!P(g, d.b), [t, b] = next(g, 'cut' + k + (w ? 'w' : ''), (w ? worse : any).filter(([t, b]) => two_ || !t.includes('{&}'))), at = x => fill(x.replace('{&}', ''), P(g, d.ask.c.a || d.ask.c.id) || P(g, d.a), P(g, d.ask.c.b) || P(g, d.b) || P(g, d.a)); return [at(t), at(b)]; };
/* It's done. What came of it goes in g.event, unless it isn't over yet, and then it goes in g.ask */
export function settle(g) {
  const r = g.runs.find(r => r.id === g.deed.run); tell(g); if (r?.behind && !r.home && g.runs.includes(r)) back(g, r);      // nobody goes on to the shops after leaving somebody behind
}
const CALM = ['game', 'litter', 'dogs', 'grass', 'stuck'];              // nobody gets grabbed by a street-full of the dead in the middle of these
const after = g => { if (g.event) { (g.post ||= []).unshift(g.event); g.event = null; } };      // something else was waiting to be told. It still is
function tell(g) {
  const d = g.deed; g.deed = null; g.ask = d.ask; const at = options(g).findIndex(o => o.label === d.label);
  if (at < 0) { g.ask = null; after(g); g.event = { kind: 'done', text: 'It was over before they got there.', run: d.run, label: d.label, was: d.ask.kind }; return; }
  const hit = d.risk !== null && R(g) < d.risk, from = d.ask.c.from;
  if (hit && !from && !d.ask.c.home && !CALM.includes(d.ask.kind)) { const s = snag(g, d); if (s) { g.ask = s; return; } }
  g.hurts = null; let res = choose(g, at, d.risk === null ? undefined : hit, !!from); if (d.miss && !g.hurts) res.hit = false; const sn = res;
  if (from) { g.fate = res.text; g.ask = from.ask; const i = options(g).findIndex(o => o.label === from.label); if (i >= 0) res = { ...choose(g, i, true, true), hit: true }; else { g.ask = null; res = { ...res, text: '' }; } res.died ||= sn.died; if (!sn.hit && !sn.died) res.hit = !!g.hurts; }
  if (g.fate) { res.text = `${g.fate} ${res.text || ''}`.trim(); g.fate = null; } if (from && !sn.hit && !sn.died && res.text) res.text = res.text.replace(/, though\.$/, '.'); if (from && res.text) note(g, res.text, sn.hit || sn.died ? 'hurt' : '');
  if (g.ask?.c.said && (res.hit || res.died || from)) { const c = g.ask.c; res.text = c.said; c.text = c.text.replace(c.said + ' ', ''); c.said = ''; } else if (g.ask && !res.died) return; const bad = res.hit || res.died, cut = !from && (bad || d.risk >= .2 || d.risk === null || R(g) < .3) || from;
  after(g); g.event = { kind: 'done', was: from?.ask.kind || d.ask.kind, label: from?.label || d.label, run: d.run, hurt: g.hurts || 0, a: d.a, ...(d.shut && !g.zone && { lost: true }), ...res, ...(cut && res.text && { cut: cutFor(g, d, bad) }) }; g.hurts = null;
}

/* ---- When it goes wrong: a moment where somebody has to choose. What they choose is who gets hurt */
export const wound = (g, p, n, how, bite = 0) => { n = Math.round(n); lose(g, p.id, n, how); g.hurts = p.id; if (p.dead) return `${p.name} didn’t make it.`; p.wound = true; if (bite && day(g.t) > 2 && !p.bite && R(g) < bite) return L.bitten(g, p) ? `${p.name} has been bitten.` : `${p.name} is bleeding. ${p.name} says it was broken glass.`; return p.hp < 40 ? `${p.name} is badly hurt.` : R(g) < .3 ? `${p.name} is bleeding. ${p.name} says it was broken glass.` : `${p.name} is bleeding.`; };
const some = (g, a, b) => a + R(g) * (b - a), knock = (g, p, n) => { p.hp = Math.max(1, p.hp - Math.round(n)); };
const close = (g, a, b) => { const t = L.tie(g, a, b); return t >= 75 ? 'They’re very close' : t >= 40 ? 'They’re close' : t < 8 ? 'They’re not speaking' : ''; };
const SAY = {
  grabbed: ['They’re nearly clear when something grabs {a}’s ankle through a cellar grating. {b} is ten feet ahead, and the road in front is empty.', 'The strap of {a}’s bag has caught on a wing mirror, and three of them are coming. {b} is already at the corner.', '{a} slips on wet leaves and goes down hard. They’re only a few yards behind. {b} has stopped, and is looking back.', 'One of them comes out of a doorway and gets hold of {a}. {b} hears the shout and turns round.', '{b} is over the fence. {a} is halfway up it, and one of them has hold of {a}’s coat.'],
  corner: ['{a} takes a wrong turning and ends up in a yard. There’s a high wall, a skip, and a back door with a light on behind it. They’re coming in after {a}.', 'The alley’s a dead end. There’s a wall, a skip, and a back door with a light on. They’re coming in after {a}, and there’s no way past them.', '{a} runs into a courtyard, and the far gate’s locked. There’s a wall, a skip, and a ground-floor flat with a light on. They’ve followed {a} in.'],
  arm: ['The middle board splits, and {a}’s arm goes through to the shoulder. Something on the other side has got hold of it. {b} is holding the gate shut with both hands.', '{a} slips, and one of them gets {a} by the wrist and starts to pull. {b} is the only one close enough to help, and {b} is holding the prop up.', 'They’ve got {a} by the hood, and they’re dragging {a} over the top. {b} could reach, but would have to let go of the barricade.'],
  hall: ['One of them’s got in. It’s on the stairs, between {a} and everybody else.', 'The kitchen window breaks, and one of them’s in the hall before anybody can stop it. {a} is on the wrong side of it.', '{a} ran upstairs, and one of them went up after. There’s only one door up there, and it hasn’t got a lock.'],
  under: ['A scaffold pole comes down across {a}’s legs. The others are already running for the door. {b} stops and looks back.', 'The ladder comes down with {a} on it. {a} is trapped underneath, and they’re thirty feet away. {b} is the nearest.']
};
const TITLE = { grabbed: '{a}’s down', corner: 'Dead end', arm: 'They’ve got {a}', hall: 'It’s in the house', under: '{a}’s trapped' };
function snag(g, d) {
  if (g.snagged > g.t - 200 || R(g) > .72) return null; const k = d.ask.kind, r = g.runs.find(r => r.id === d.run), who = d.who.map(id => P(g, id)).filter(p => p && !p.dead), two = who.length > 1;
  const kind = k === 'close' || k === 'charge' || k === 'bolted' || k === 'wander' ? '' : r ? k === 'van' || k === 'fall' || k === 'locked' || k === 'inside' ? '' : two ? 'grabbed' : 'corner' : d.at === 'out' ? 'corner' : !two ? '' : k === 'siege' && d.wid && !/^Keep/.test(d.label) ? 'arm' : k === 'siege' || k === 'door' || k === 'outside' && /^Go out/.test(d.label) ? 'hall' : k === 'caught' || k === 'shutin' && /^Hunt/.test(d.label) ? 'under' : ''; if (!kind) return null;
  const odds = who.map(p => p.traits.includes('quick') ? .5 : 1), a = who.length < 2 ? who[0] : (() => { let x = R(g) * odds.reduce((s, n) => s + n), i = 0; while ((x -= odds[i]) > 0 && i < who.length - 1) i++; return who[i]; })(), rest = who.filter(p => p !== a), b = rest.length ? R(g) < .5 ? L.closest(g, a, rest) : pick(g, rest) : null; g.snagged = g.t;
  const s = { kind, run: d.run, c: { from: { ask: d.ask, label: d.label }, a: a.id, b: b?.id, gid: d.gid, wid: d.wid, who: [a.id, ...(b ? [b.id] : [])], title: fill(TITLE[kind], a, b), art: { grabbed: 'chased', corner: 'ajar', arm: 'siege', hall: 'stairs', under: 'caught' }[kind], text: fill(next(g, 'snag' + kind, SAY[kind]), a, b), snag: true } }; return N.snap(g, s, SNAG[kind](g, r, s.c));
}
const NO = [{ label: 'Go on', act: () => '' }], pair = (g, c) => [P(g, c.a), P(g, c.b)].map(p => p && !p.dead ? p : null);
export const SNAG = {
  grabbed(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b || !r) return NO; const bags = Object.values(r.bag).some(n => n >= 1), how = 'pulling somebody out', by = [b.id, a.id], vest = r.kit.vest ? .65 : 1;
    return [
      { label: `${b.name} goes back`, cost: close(g, a, b), by, risk: risk_(fight(g, r, .36) + .06), beats: [`${b.name} turns round and runs back.`, `${b.name} picks up a brick.`, 'There are too many of them in the way to see what’s happening.'], act: hit => { L.bond(g, a, b, 28); if (hit) return `${b.name} got ${a.name} loose, but one of them caught ${b.name} on the way out. ${wound(g, b, some(g, 22, 46) * vest, how, .28)}`; knock(g, a, some(g, 5, 12)); a.mood = clamp(a.mood + 6); return next(g, 'saved', [`${b.name} pulled ${a.name} free, and they ran. ${a.name} still hasn’t let go of ${b.name}’s sleeve.`, `${b.name} hit it with the brick until it let go. They both got away.`, `${b.name} got ${a.name} by the collar and dragged. They’re both out, and they’re both all right.`]); } },
      ...(bags ? [{ label: `“${a.name}! Drop the bag!”`, cost: 'Lose what they’re carrying', by, risk: risk_(sneak(g, r, .16)), beats: [`${a.name} is trying to undo the strap with one hand.`, 'The buckle’s stuck.'], act: hit => { r.bag = {}; if (hit) return `${a.name} got the bag off, but not quickly enough. ${wound(g, a, some(g, 16, 34) * vest, how, .2)}`; knock(g, a, 4); return `${a.name} got out of the straps and ran. They’ve lost everything that was in the bag.`; } }] : []),
      { label: `${b.name} keeps running`, cost: `Leave ${a.name} there`, by: [b.id], slow: true, beats: [`${a.name} is shouting for ${b.name}.`, `${b.name} doesn’t stop.`], act: () => { const on = !r.home; adrift(g, a, b, r); return `${b.name} got to the traffic lights and waited, but ${a.name} never came.${on ? r.who.length > 1 ? ' They’re coming home.' : ` ${b.name} is coming home.` : ''}`; } }
    ];
  },
  corner(g, r, c) {
    const [a] = pair(g, c); if (!a) return NO; const by = [a.id], how = 'in a dead end', all = c.from?.label === 'Draw them off' ? 1.5 : 1;      // the whole crowd's in the alley, not just a few of them
    return [
      { label: 'Over the wall', by, risk: risk_(.36 * all * (a.traits.includes('quick') ? .6 : 1) * (a.traits.includes('clumsy') || a.traits.includes('wheezy') ? 1.35 : 1)), beats: [`${a.name} takes a run at it and gets both hands on top.`, 'There’s broken glass set into the top of the wall.', `One of them has hold of ${a.name}’s foot.`], act: hit => hit ? `${a.name} got over, but it was a long drop on the other side. ${wound(g, a, some(g, 18, 40), how, .15)}` : `${a.name} got over the wall, went through two more gardens, and lost them.` },
      { label: 'Into the skip, and don’t move', cost: 'As long as it takes', by, risk: .14 * all * all, beats: [`${a.name} climbs in and pulls some old carpet on top.`, 'They’re all round it. One of them keeps bumping against the side.', 'One of them leans over the top and looks in.'], act: hit => { a.tired = clamp(a.tired + 18); if (r) r.wait += 70; return hit ? `One of them reached in and found ${a.name}. ${wound(g, a, some(g, 16, 36), how, .3)}` : `${a.name} lay under the carpet for over an hour, until they wandered off.`; } },
      { label: 'Bang on the door with the light', cost: 'Somebody might be in', by, slow: true, beats: [`${a.name} bangs on the door. “Please. Let me in.”`, 'The light goes out.', 'Somebody’s pulling back the bolts.'], act: () => { const x = R(g); if (x < .5) { a.hp = Math.min(100, a.hp + 10); a.mood = clamp(a.mood + 14); g.stock.medicine += 1; return `A woman of about ninety opened the door and pulled ${a.name} inside. She gave ${a.name} some soup and a box of plasters. ${a.name} asked her to come back with us, but she didn’t want to leave the house.`; } if (x < .8) { knock(g, a, 11); return `Nobody came to the door. ${a.name} got over the wall on the third try, with a few cuts.`; } return `Whoever lived there had already turned. ${wound(g, a, some(g, 22, 44), how, .3)}`; } }
    ];
  },
  arm(g, r, c) {
    const [a, b] = pair(g, c), w = wall(g, c.wid); if (!a || !b || !w) return NO; const how = 'on the barricade';
    return [
      { label: `${b.name} lets go, and pulls`, cost: 'The barricade will take the damage instead', by: [b.id, a.id], risk: .16, beats: [`“Hold on,” says ${b.name}. “I’m coming.”`, 'With nobody holding it, the gate starts to give.'], act: hit => { w.hp = Math.max(1, w.hp - TOUGH[w.lvl] * .34); L.bond(g, a, b, 24); if (hit) return `${b.name} pulled ${a.name} out, but then one of them got hold of ${b.name}. ${wound(g, b, some(g, 14, 32), how, .15)}`; knock(g, a, some(g, 5, 11)); return `${b.name} pulled ${a.name} out, and they both ended up on the ground. The barricade’s been pushed in about a yard.`; } },
      { label: 'Cut the sleeve and pull', by: [a.id, b.id], risk: .46, beats: ['“Has anybody got a knife? Scissors? Anything?”', '“Hurry up,” says ' + a.name + '. “It’s got its teeth in my sleeve.”'], act: hit => { if (hit) return `It took too long to cut through the sleeve. ${wound(g, a, some(g, 22, 44), how, .45)}`; knock(g, a, 5); return `They cut the sleeve off with a bread knife, and ${a.name} got free without a scratch.`; } },
      { label: 'Nobody lets go of anything', cost: `${a.name} will have to get free alone`, by: [a.id, b.id], slow: true, beats: [`“${b.name}!” shouts ${a.name}. “${b.name}, help me!”`, `${b.name} keeps hold of the barricade.`], act: () => { L.bond(g, a, b, -26); return `The barricade held. ${a.name} got free in the end, but nobody helped. ${wound(g, a, some(g, 28, 52), how, .5)}`; } }
    ];
  },
  hall(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b) return NO; const how = 'when they got in', p = risk_(hold(g, .42, true) + .05);
    return [
      { label: `${b.name} goes in after it`, cost: close(g, a, b), by: [b.id, a.id], risk: p, beats: [`${b.name} takes the fire extinguisher off the wall.`, `${b.name} goes up the stairs as quietly as possible.`, `“Over here!” shouts ${b.name}.`], act: hit => { L.bond(g, a, b, 26); if (hit) return `It turned round and went for ${b.name}. ${wound(g, b, some(g, 20, 44), how, .3)}`; return `${b.name} hit it with the extinguisher until it stopped moving. ${a.name} isn’t hurt.`; } },
      { label: `${a.name} goes out of the window`, cost: 'First floor, onto concrete', by: [a.id], slow: true, beats: [`${a.name} climbs out and hangs from the window ledge.`, `It’s further down than it looked.`], act: () => { const t = `${a.name} let go, and landed badly.`; if (R(g) < .4) return `${t} ${wound(g, a, some(g, 14, 26), how)}`; knock(g, a, some(g, 8, 16)); g.hurts = a.id; return `${t} Nothing’s broken, but ${a.name} is limping.`; } },
      { label: 'Shut the door on it', cost: `With ${a.name} still in there`, by: [a.id, b.id], risk: .58, beats: [`They hold the door shut, with ${a.name} on the other side of it.`, 'There’s shouting, and something heavy falls over. Then it goes quiet.', '“Should we open it?” “Not yet.”'], act: hit => { for (const q of home(g)) if (q !== a) L.bond(g, a, q, -7); if (hit) return `They opened the door once it had been quiet for a while. ${wound(g, a, some(g, 48, 86), how, .4)}`; a.mood = clamp(a.mood - 12); return `“It’s dead,” said ${a.name}, through the door. “You can let me out now.” ${a.name} had killed it with a lamp, and hasn’t spoken to anybody since.`; } }
    ];
  },
  under(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b) return NO; const w = c.wid && wall(g, c.wid), how = 'under the scaffolding', rest = home(g).filter(p => p !== a && p.hp > 40);
    return [
      { label: `${b.name} goes back for ${a.name}`, cost: close(g, a, b), by: [b.id, a.id], risk: risk_(hold(g, .4, true) + .05), beats: [`${b.name} gets both hands under it and lifts.`, 'It only moves an inch.', 'The nearest one’s about ten feet away.'], act: hit => { L.bond(g, a, b, 27); if (hit) return `${a.name} got out from under it, but ${b.name} couldn’t get clear in time. ${wound(g, b, some(g, 20, 42), how, .25)}`; knock(g, a, some(g, 6, 14)); return `${b.name} lifted it just far enough for ${a.name} to crawl out, and they both ran for the door.`; } },
      ...(rest.length > 1 ? [{ label: 'Everybody goes back', cost: w ? 'They’ll pull the barricade apart' : 'All of them at once', by: [...rest.map(p => p.id), a.id], risk: .2, beats: ['One of them turns back, and then the rest do.', 'There isn’t time to pick up anything to fight with.'], act: hit => { if (w) w.made = Math.max(.01, w.made - .3); for (const p of rest) L.bond(g, a, p, 9); if (hit) { const p = pick(g, rest); return `They got ${a.name} out, but it cost them. ${wound(g, p, some(g, 14, 32), how, .15)}`; } knock(g, a, 8); return `They all lifted at once, and carried ${a.name} back inside.`; } }] : []),
      { label: 'Nobody stops', cost: `${a.name} can see them going`, by: [a.id, b.id], slow: true, beats: ['They get inside and bolt the door.', `“Where’s ${a.name}?” says somebody.`], act: () => { for (const p of rest) L.bond(g, a, p, -8); return `${a.name} crawled the last twenty yards to the door. ${wound(g, a, some(g, 30, 58), how, .35)}`; } }
    ];
  }
};

/* ---- Left behind. They aren't dead. Nobody knows what they are */
// Went out alone and hasn't come back. Nobody's fault, or everybody's
export function vanish(g, p) {
  g.people = g.people.filter(q => q !== p); const x = R(g); (g.missing ||= []).push({ p, by: 0, t: g.t, due: Math.round(g.t + H * (9 + R(g) * 26)), end: x < .34 ? 'back' : x < .5 ? 'bit' : x < .78 ? 'dead' : 'never' });
  for (const q of living(g)) q.mood = clamp(q.mood - 7 - L.tie(g, p, q) * .1); note(g, `${p.name} went out to draw them off, and hasn’t come back.`, 'hurt'); mark(g, 'behind', -7, `${p.name} never came back from drawing them off`, 3);
}
function adrift(g, p, by, r) {
  if (r) { r.who = r.who.filter(id => id !== p.id); (r.behind ||= []).push(p.name); } g.people = g.people.filter(q => q !== p); const x = R(g);
  (g.missing ||= []).push({ p, by: by.id, t: g.t, due: Math.round(g.t + H * (10 + R(g) * 30)), end: x < .44 ? 'back' : x < .6 ? 'bit' : x < .84 ? 'dead' : 'never' });
  by.mood = clamp(by.mood - 16); for (const q of living(g)) { q.mood = clamp(q.mood - 6 - L.tie(g, p, q) * .1); if (q !== by) L.bond(g, by, q, -4); } note(g, `${by.name} left ${p.name} behind.`, 'hurt'); mark(g, 'behind', -7, `${p.name} got left behind`, 3);
}
const home_ = (g, p, hp) => { g.missing = g.missing.filter(m => m.p !== p); p.hp = Math.min(p.hp, hp); p.tired = 80; p.task = 'rest'; delete p.doing; g.people.push(p); }, laid = (g, p) => { g.missing = g.missing.filter(m => m.p !== p); g.people.push(p); lose(g, p.id, 999, 'out there, alone'); };
export function returns(g) {                                             // looked at every ten minutes, when nothing else is going on
  const m = (g.missing || []).find(m => g.t >= m.due); if (!m || !home(g).some(p => p.hp > 20 && !p.shut)) return false; const by = P(g, m.by), p = m.p;
  if (m.end !== 'never') { rouse(g, 60); demand(g, 'return', null, { id: p.id }); return true; }
  const f = by && !by.dead && by || home(g)[0]; laid(g, p); if (by && !by.dead && N.is(by, 'bolt')) { by.nature = 'loyal'; delete by.shown; }      // never again
  L.post(g, { kind: 'news', title: `${p.name}’s coat`, text: `${f.name} found it on some railings, two streets from where it happened. There’s no sign of ${p.name}.`, art: 'photo', who: [f.id], sound: 'door', ok: 'Bring it inside' }); return true;
}

/* ---- Longer stories. Same shape as in lives.js. `beats` are told one at a time before you have to choose */
const two = (g, ...ids) => ids.map(id => member(g, id)).filter(p => p && !p.dead), ONLY = NO.map(o => ({ ...o, label: 'Carry on' })), lift = (g, n, but) => { for (const p of home(g)) if (p !== but) p.mood = clamp((p.mood ?? 50) + n); };
const newcomer = (g, hp = 50) => { const p = stranger(() => R(g), [...g.people, ...(g.left || []), ...(g.missing || []).map(m => m.p)], L.freshId(g)); p.from = Math.floor(g.t); p.hp = hp; return p; }, joins = (g, p, pal) => { g.people.push(p); L.ready(g); if (pal) L.bond(g, p, pal, 45); note(g, `${p.name} came to stay.`, 'joined'); };
const lostOne = (g, id) => (g.missing || []).find(m => m.p.id === id);
export const BEGIN = {
  return(g, _, { id }) {
    const m = lostOne(g, id), by = P(g, m.by), q = by && home(g).includes(by) ? by : home(g).filter(p => !p.shut)[0];
    const door = dark(g.t) ? 'knock' : 'knockday'; return { title: 'Three knocks, then two', art: door, who: [q.id], beats: [[door, 'Somebody’s knocking at the front door. Three knocks, then two.'], [q.id, `“That’s how ${m.p.name} knocks,” says ${q.name}.`]], text: `There’s somebody on the step. They’re about the right height, and they’re wearing ${m.p.name}’s coat. They won’t answer when anybody calls out.` };
  },
  face(g, _, { a, b, rel }) { const [p] = two(g, a); return { title: `${p.name}’s ${rel}`, art: 'lamppost', who: [a, b], beats: [['lamppost', 'One of the dead has been standing by the lamp post since it got light. It isn’t trying to get in.'], [a, `“I know that coat,” says ${p.name}. “That’s my ${rel}.”`]], text: `${p.name} had been trying to find them since the start. The last time they spoke was on the phone, and it ended in an argument.` }; },
  gate(g, _, { a, b, rel }) { const [p, q] = two(g, a, b); return { title: 'The back door’s open', art: 'backyard', who: [a, b], beats: [['pantry', 'There are two more tins missing, and a plate.'], [b, `“Why’s the back door open?” says ${q.name}.`]], text: `${p.name} is in the yard, holding out a plate of cold rice. ${p.name}’s ${rel} is tied to the end of the washing line, four feet away, and has been dead for a long time.` }; },
  tins(g, _, { a, b }) { const [p, q] = two(g, a, b); return { title: `Where ${p.name} goes`, art: 'lockup', who: [a, b], beats: [[b, `“${p.name} goes out every morning before it’s light,” says ${q.name}. “With two tins. And comes back without them.”`], ['shed', `So ${q.name} follows. ${p.name} goes round the back of the garages and knocks on the third door along. There’s a candle lit inside.`]], text: `Somebody’s living in there. They’re frightened, and they won’t come out while ${q.name} is around. ${p.name} has been taking them food for over a week.` }; },
  lead(g, _, { a, b }) { const [p, q] = two(g, a, b); return { title: 'Who’s in charge?', art: 'chair', who: [a, b], beats: [[a, `“It’s always the same people who go out,” says ${p.name}. “And it’s always you who says so. When did we agree to that?”`], [b, `“Somebody has to decide,” says ${q.name}. “We’re all still alive, aren’t we?”`]], text: 'They both look round the table, waiting for somebody to take a side.' }; },
  cry(g, _, { a, b }) { const [p] = two(g, a); return { title: 'Somebody’s calling', art: 'calling', who: [a, b], beats: [['dusk', 'Just as it’s getting dark, somebody starts shouting, a couple of streets away. It’s the same name, over and over.'], [a, `“That’s been twenty minutes,” says ${p.name}. “Everything for half a mile will have heard that.”`]], text: '“They might be hurt.” “They might be bait.”' }; },
  latch(g, _, { a, b, name }) { const [p, q] = two(g, a, b); return { title: 'The front door', art: 'bolt', who: [a, b], beats: [[b, `“That’s three nights running,” says ${q.name}. “I bolt that door before I go up. In the morning it’s unbolted.”`]], text: `It’s ${p.name}. ${p.name} has been coming down once everybody’s asleep and unbolting it, in case ${name} comes home and can’t get in.` }; },
  toll(g) { const up = able(g), [p] = [...up.filter(p => !asleep(g, p)), ...up, ...home(g)]; asleep(g, p) && (p.roused = g.t + 60); return { title: 'A man in a clean coat', art: 'coat', who: [p.id], beats: [['coat', 'He’s at the front door, with two others behind him. They’ve both got cricket bats.'], [p.id, `“He wants food,” says ${p.name}. “He says if we pay him, nobody will bother us.”`]], text: '“Eight tins,” he says, through the letterbox. “That’s all. You don’t want the wrong sort of people turning up here.”' }; }
};
export const CHOICE = {
  ...SNAG,
  return(g, _, { id }) {
    const m = lostOne(g, id); if (!m) return ONLY; const p = m.p, by = P(g, m.by), T = TALES[p.tale], sour = () => { if (by && !by.dead) { L.bond(g, p, by, -40); g.blame = null; } };
    const inside = () => { home_(g, p, 34 + R(g) * 14); p.wound = m.end === 'back' && R(g) < .4; sour(); lift(g, 9, p); g.hurts = p.id; };
    return [
      { label: 'Open the door', cost: 'It might really be them', slow: true, beats: ['They take off the chain, then the top bolt, then the bottom one.', 'The knocking’s stopped.', 'Whoever it is, they’re still there.'], act: () => {
        if (m.end === 'dead') { laid(g, p); return { title: `It wasn’t ${p.name}`, art: 'turned', text: `${p.name} had turned. It came straight in as soon as the bolts were off. ${hurt(g, null, 'when somebody turned')}` }; }
        inside(); if (m.end === 'bit') { p.bite = { t: m.t, takes: R(g) < .8, due: Math.round(g.t + H * (7 + R(g) * 12)), known: false }; return { title: `${p.name}’s home`, text: `${p.name} was soaked through and freezing, but alive. Everybody talked at once. ${p.name} kept one sleeve pulled down, and didn’t want anybody looking at that arm.` }; }
        return { title: `${p.name}’s home`, text: by && !by.dead ? `${p.name} walked straight past ${by.name}, sat down in the kitchen, and asked if there was any tea.` : `${p.name} came in, sat down in the kitchen, and asked if there was any tea.` }; } },
      { label: `Ask something only ${p.name} would know`, cost: 'It takes a minute, and it’s loud', slow: true, beats: [`“What was it you told us about ${T?.of || 'your old job'}?” somebody asks, through the door.`, 'Nothing.', 'The letterbox opens.'], act: () => {
        stir(g, g.base.x, g.base.y, .08); if (m.end === 'dead') { laid(g, p); return { title: 'It didn’t answer', art: 'wake', text: `It put its fingers through the letterbox and felt around. Then it started knocking again. They sat with their backs against the door until it stopped.` }; }
        inside(); if (m.end === 'bit') { p.bite = { t: m.t, takes: R(g) < .8, due: Math.round(g.t + H * (7 + R(g) * 12)), known: true, asked: false }; return { title: `${p.name}’s home`, text: `“I’ll tell you,” said ${p.name}, “but you need to see this first.” ${p.name} put an arm through the letterbox with the sleeve rolled up. There’s a bite on it.` }; }
        return { title: `${p.name}’s home`, text: `“Are you serious?” said ${p.name}. “I’ve been hiding in a coal hole ${['all day', 'since yesterday'][day(g.t) - day(m.t)] || 'for two days'}. Open the door.”` }; } },
      { label: 'Don’t open it', act: () => {
        lift(g, -8); if (m.end === 'dead') { laid(g, p); return { title: 'In the morning', art: 'wake', text: `It knocked all night. When it got light they could see that it was ${p.name}, and that ${p.name} had turned. ${home(g)[0].name} went out and put an end to it, and they buried ${p.name} behind the house.` }; }
        g.missing = g.missing.filter(x => x !== m); (g.left ||= []).push({ ...p, left: { t: Math.floor(g.t), why: 'gone' } }); return { title: 'The knocking stopped', art: 'leaving', text: `It stopped just before it got light. There was a note on the step, in ${p.name}’s handwriting. “I know why you didn’t open the door,” it said. “I’d probably have done the same. Look after each other.”` }; } }
    ];
  },
  face(g, _, { a, b, rel, gid }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY; const less = () => { const o = group(g, gid); if (o && --o.n < 2) cleared(g, o); }, done = () => { less(); p.grief = { id: 0, name: `their ${rel}`, until: g.t + DAY }; };
    return [
      { label: `${p.name} goes out to it`, cost: `${p.name} wants to be the one`, by: [a], risk: .2, beats: [`${p.name} takes a hammer and goes out alone.`, `From the window, they can see ${p.name} talking to it.`, 'It’s turned to face the voice.'], act: hit => { done(); if (hit) return { title: p.name, text: `${p.name} waited too long, and it got hold of ${p.name}. ${wound(g, p, some(g, 18, 36), 'saying goodbye', .4)}` }; p.mood = clamp(p.mood + 8); return { title: p.name, text: `It took ten minutes. ${p.name} came back in, said it was done, and asked to be left alone for a bit.` }; } },
      { label: `${q.name} does it, and ${p.name} doesn’t look`, by: [b, a], risk: .1, beats: [`“Go inside,” says ${q.name}. “You don’t need to see this.”`, `${p.name} sits on the stairs and waits.`], act: hit => { done(); L.bond(g, p, q, 20); return hit ? `${q.name} did it, but got hurt doing it. ${wound(g, q, some(g, 12, 26), 'doing somebody a kindness', .2)}` : `${q.name} did it. ${p.name} asked if it was quick, and ${q.name} said it was.`; } },
      { label: 'Leave it where it is', cost: 'It isn’t doing any harm', act: () => { g.soft = { a, b, rel, gid, t: Math.round(g.t + DAY * (1 + R(g))) }; return `Nobody goes near it. ${p.name} has moved a chair over to the window.`; } }
    ];
  },
  gate(g, _, { a, b, rel, gid }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY; const less = () => { const o = group(g, gid); if (o && --o.n < 2) cleared(g, o); };
    return [
      { label: `Talk ${p.name} in, quietly`, cost: 'It could get loose while you talk', by: [b, a], slow: true, beats: [`“${p.name},” says ${q.name}, from the step. “Come on. Come inside.”`, `${p.name} doesn’t turn round.`, 'It pulls towards them, and the washing line goes tight.'], act: () => { less(); if (R(g) < .62) { L.bond(g, p, q, 14); return `${p.name} put the plate down and came in. ${q.name} went out later and dealt with it. ${p.name} hasn’t asked about it.`; } return `The knot came undone. ${wound(g, p, some(g, 24, 46), 'saying goodbye', .6)} ${q.name} killed it before it could do any more.`; } },
      { label: `${q.name} goes out and ends it`, by: [b], risk: .14, beats: [`${q.name} picks up the spade.`, `“Don’t,” says ${p.name}. “Please.”`], act: hit => { less(); L.bond(g, p, q, -34); p.mood = clamp(p.mood - 18); return `${hit ? wound(g, q, some(g, 10, 24), 'ending it', .15) + ' ' : ''}${q.name} killed it with the spade. ${p.name} went upstairs without saying anything.`; } },
      { label: `Let ${p.name} finish`, cost: 'To say goodbye', by: [a], risk: .3, beats: [`They leave ${p.name} with it and wait in the kitchen.`, `They can hear ${p.name} talking.`, 'Then they can’t.'], act: hit => { less(); if (hit) return `${p.name} got too close to it. ${wound(g, p, some(g, 22, 42), 'saying goodbye', .7)}`; p.mood = clamp(p.mood + 16); return `${p.name} came in, washed up the plate, and put it away. “It’s done,” ${p.name} said.`; } }
    ];
  },
  tins(g, _, { a, b }) {
    const [p, q] = two(g, a, b); if (!p) return ONLY;
    return [
      { label: 'Bring them in', cost: 'One more to feed', by: [a], slow: true, beats: [`${p.name} goes in to talk to them.`, 'They’re in there for twenty minutes, whispering.', 'Two people come out. One of them’s shading their eyes.'], act: () => { const n = newcomer(g, 44); joins(g, n, p); p.mood = clamp(p.mood + 14); return { title: `That makes ${living(g).length}`, text: `“This is ${n.name},” says ${p.name}. ${n.name} had been sleeping sitting up in that garage since the start, and was asleep on our floor within five minutes.` }; } },
      { label: 'Let it carry on', cost: '4 food, and nobody has to know', off: g.stock.food < 4, act: () => { spend(g, 'food', 4); p.mood = clamp(p.mood + 8); if (q) L.bond(g, p, q, 12); g.lodger = { a, t: Math.round(g.t + DAY * (2 + R(g) * 3)) }; return `They’ve left four tins in a carrier bag by the back door. ${p.name} saw it, and said thank you.`; } },
      { label: 'It stops today', act: () => { p.mood = clamp(p.mood - 16); if (q) L.bond(g, p, q, -14); return `${p.name} put the two tins back on the shelf. “They’ll think I’ve forgotten about them,” said ${p.name}.`; } }
    ];
  },
  lead(g, _, { a, b }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY; const wins = (w, l, t) => { w.mood = clamp(w.mood + 13); l.mood = clamp(l.mood - 9); return t; }, for_ = (x, y) => home(g).filter(o => o !== x && o !== y).reduce((s, o) => s + Math.sign(L.tie(g, x, o) - L.tie(g, y, o) + R(g) * 16 - 8), 0);
    return [
      { label: 'Vote on it', by: [a, b], slow: true, beats: ['They tear up an old gas bill to write the names on.', 'Everybody folds theirs up and puts it in the saucepan.', 'They count them twice, to be sure.'], act: () => { const s = for_(p, q), [w, l] = s >= 0 ? [p, q] : [q, p]; lift(g, 5); return wins(w, l, `${w.name} won${Math.abs(s) < 2 ? ' by one vote' : ' easily'}. ${l.name} shook hands, but isn’t happy about it.`); } },
      { label: `${p.name}’s got a point`, act: () => wins(p, q, `${p.name} hadn’t expected anybody to agree. ${q.name} took the rest of dinner upstairs.`) },
      { label: `${q.name}’s right`, act: () => { L.bond(g, p, q, -10); return wins(q, p, `“Fine,” said ${p.name}, and left the table.`); } },
      { label: 'Nobody’s in charge. We take turns', act: () => { L.bond(g, p, q, 8); lift(g, 2); return 'Neither of them’s completely happy with it, but they’ve both agreed. There’s a list up in the kitchen now, of whose turn it is.'; } }
    ];
  },
  cry(g, _, { a, b }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY;
    return [
      { label: `${p.name} and ${q.name} go`, cost: 'Two streets, in the dark', by: [a, b], risk: risk_(hold(g, .34, true) + .04), beats: ['They go without a torch, so they won’t be seen.', 'It’s coming from under a parked car.', 'The shouting’s stopped.'], act: hit => { const t = hit ? ` ${wound(g, R(g) < .5 ? p : q, some(g, 16, 38), 'helping a stranger', .15)}` : '', x = R(g); L.bond(g, p, q, 10); if (x < .58) { const n = newcomer(g, 42); joins(g, n, p); return { title: `That makes ${living(g).length}`, text: `${n.name} had been under that car since the morning, too frightened to come out.${t} They all got home.` }; } if (x < .8) { g.stock.medicine += 2; return { title: 'It was a phone', text: `There was a dead man under the car, and a phone in his coat. His alarm was a recording of a little girl shouting for him.${t} There were some pills in his other pocket.` }; } lift(g, -4); return { title: 'Too late', text: `They got there a minute too late.${t} There was nothing they could do.` }; } },
      { label: 'Bang a pan, so they know which way to run', cost: 'They won’t be the only ones who hear', by: [a], slow: true, beats: ['Somebody bangs a saucepan out of the top window.', 'The shouting’s stopped.', 'There’s somebody running towards the house, with a lot more behind them.'], act: () => { stir(g, g.base.x, g.base.y, .22); if (R(g) < .55) { const n = newcomer(g, 48); joins(g, n, p); return { title: `That makes ${living(g).length}`, text: `${n.name} got over the wall and in through the back door just in time. The ones who were following are still on their way.` }; } return `Whoever it was didn’t come. The dead heard the pan, though, and they’re coming down the road now.`; } },
      { label: 'Shut the window', act: () => { lift(g, -7); return 'It went on until about eleven, and then it stopped.'; } }
    ];
  },
  latch(g, _, { a, b, name }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY;
    return [
      { label: `${q.name} sits up with ${p.name}`, act: () => { L.bond(g, p, q, 20); p.mood = clamp(p.mood + 10); p.tired = clamp(p.tired + 14); q.tired = clamp(q.tired + 14); return `They sat on the bottom stair with a blanket till it got light, and the bolt stayed on. ${p.name} talked about ${name} for most of the night.`; } },
      { label: 'Put a light in the window instead', cost: `${name} could see that from the end of the road. So could anybody`, act: () => { g.light = true; p.mood = clamp(p.mood + 15); return `${p.name} put a lamp in the front window, and hasn’t touched the bolt since.`; } },
      { label: 'Say nothing', cost: 'And leave the door unbolted at night', risk: .4, by: [a, b], beats: [`${p.name} comes down at two in the morning.`, 'The bolt slides back.', 'At about four, something comes up the path.'], act: hit => { if (hit) return `It wasn’t ${name}. ${hurt(g, null, 'when they got in')} They got it back out between them. ${p.name} put the bolt back on.`; p.mood = clamp(p.mood + 4); return `It was only a fox. But ${p.name} saw how easily it got in, and has stopped doing it.`; } }
    ];
  },
  toll(g) {
    const n = home(g).filter(p => p.hp > 35).length;
    return [
      { label: 'Pay him', cost: '8 food', off: g.stock.food < 8, act: () => { spend(g, 'food', 8); lift(g, -5); g.toll = { paid: true, t: Math.round(g.t + DAY * (5 + R(g) * 3)) }; return 'He counted them, said thank you, and left.'; } },
      { label: 'Show him how many of us there are', cost: `${n} of us, at the windows`, risk: risk_(.62 - .085 * n, .06), beats: ['They all go to the windows and pull back the curtains.', 'They hold up whatever they’ve got.', 'He’s counting how many of us there are.'], act: hit => { if (hit) return `It didn’t put him off. One of them smashed the front window with his bat. ${hurt(g, null, 'fighting for the house')} They took what was nearest the door.${(() => { const k = Math.min(6, Math.floor(g.stock.food * .3)); spend(g, 'food', k); return k ? ` ${k} food.` : ''; })()}`; lift(g, 9); g.toll = null; return 'He had a good look, said good evening, and went. They haven’t been back.'; } },
      { label: 'Say no, and bolt the door', cost: 'He knows where we live', act: () => { g.toll = { t: Math.round(g.t + H * (20 + R(g) * 30)) }; return '“That’s a shame,” he said. “We’ll come back when you’ve had a think.”'; } }
    ];
  }
};

/* What could happen today, and how likely, for lives.js */
const RELS = ['sister', 'brother', 'best friend', 'cousin'], NAMES_ = ['Danny', 'Jo', 'Sam', 'Alex', 'Robin', 'Pat'];
export function stories(g, h, up, once) {
  const d = day(g.t), many = up.length, a = pick(g, up), near = d >= 3 && many > 1 && (g.dead || []).find(q => q.told && q.n > 3 && Math.hypot(q.x - g.base.x, q.y - g.base.y) < 190), other = p => L.closest(g, p, up), any = p => pick(g, up.filter(q => q !== p)), settled = up.filter(p => g.t - (p.from || 0) > 3 * DAY);   // been here long enough to have habits
  return [
    ['face', near && h < 19 && !g.soft && once('face', 9) ? 3.2 : 0, () => { const p = up.find(p => p.id !== g.errand?.who) || a; return { a: p.id, b: other(p).id, rel: pick(g, RELS), gid: near.id }; }],
    ['tins', d >= 4 && many > 2 && g.stock.food >= 7 && living(g).length < L.beds(g) + 1 && settled.length && once('tins', 12) ? 1.7 : 0, () => { const p = pick(g, settled); return { a: p.id, b: any(p).id }; }],
    ['lead', d >= 4 && many > 3 && settled.length > 1 && once('lead', 11) ? 1.8 : 0, () => { const p = [...settled].sort((x, y) => x.mood - y.mood)[0]; return { a: p.id, b: [...settled].filter(q => q !== p).sort((x, y) => L.tie(g, p, x) - L.tie(g, p, y))[0].id }; }],
    ['cry', d >= 2 && many > 2 && h >= 18 && living(g).length < L.beds(g) + 2 && once('cry', 6) ? 4 : 0, () => { const f = up.filter(p => p.hp > 45 && p.tired < 85), p = f[0] || a; return { a: p.id, b: (f.find(q => q !== p) || any(p)).id }; }],
    ['latch', d >= 3 && many > 2 && settled.length > 1 && !g.light && once('latch', 20) ? 1.5 : 0, () => { const p = pick(g, settled); return { a: p.id, b: pick(g, settled.filter(q => q !== p)).id, name: pick(g, NAMES_) }; }],
    ['toll', d >= 5 && many > 1 && !g.toll && h < 18 && g.stock.food >= 8 && once('toll', 10) ? 1.8 : 0, () => ({})]
  ];
}
/* Things that were left to sort themselves out, and have. True if something's come of one */
export function comes(g, h) {
  if (returns(g)) return true;
  if (g.soft && g.t >= g.soft.t && (h >= 19 || h < 7)) { const s = g.soft; g.soft = null; const w = two(g, s.a, s.b); if (w.length === 2 && w.every(p => home(g).includes(p))) { rouse(g, 40); demand(g, 'gate', null, { a: s.a, b: s.b, rel: s.rel, gid: s.gid }); return true; } }
  if (g.lodger && g.t >= g.lodger.t && h >= 7 && h < 11) { const p = P(g, g.lodger.a); g.lodger = null; g.stock.fuel += 5; g.stock.ammo += 4; note(g, 'Something left in the third garage along: 5 fuel and 4 ammunition.', 'find'); L.post(g, { kind: 'news', title: 'The third garage along', text: `There’s nobody in there any more. They’ve left a petrol can and a box of shells by the door, with a note${p && !p.dead ? ` for ${p.name}` : ''}. “Thank you for the food,” it says.`, art: 'shed', who: p && !p.dead ? [p.id] : [], sound: 'good', bag: { fuel: 5, ammo: 4 } }); return true; }
  if (g.toll && g.t >= g.toll.t && h >= 7) { const t = g.toll; g.toll = null; if (t.paid) { if (g.stock.food >= 8 && h < 19 && home(g).length > 1) { demand(g, 'toll', null, {}); return true; } return false; }
    const k = ['food', 'water', 'materials'].filter(k => g.stock[k] >= 4).slice(0, 2), bag = Object.fromEntries(k.map(k => [k, Math.ceil(g.stock[k] * .25)])); for (const x of k) spend(g, x, bag[x]); g.boards = Math.max(0, g.boards - 4); L.post(g, { kind: 'news', title: 'He came back', text: `They came in through the back window during the night, and nobody heard them. A quarter of the ${k.length ? k.map(k => ({ food: 'food', water: 'water', materials: 'wood' }[k])).join(' and ') : 'crockery'} has gone.`, art: 'pantry', who: [], sound: 'glass' }); note(g, 'The man in the clean coat came back.', 'hurt'); return true; }
  if (g.refused && g.t >= g.refused.t && h >= 8 && h < 20 && (g.dead || []).some(q => q.told && Math.hypot(q.x - g.base.x, q.y - g.base.y) < 320)) { const r = g.refused, w = home(g).filter(p => !asleep(g, p) && !p.shut)[0]; g.refused = null; if (!w) return false; lift(g, -5); L.post(g, { kind: 'news', title: 'One of them’s got a bag', text: `${w.name} saw it first. It’s with the others at the end of the road, and it’s still got ${r.bag} with it. It’s ${r.name}, who knocked on our door and asked to come in.`, art: 'lurk', who: [w.id], sound: 'groan', ok: 'Come away from the window' }); return true; }
  return false;
}
/* What it did to somebody, in words. Never a number, and never the same twice running */
const HARM = {
  open: ['{a} got an arm up in time. It’s cut open to the elbow.', 'One of them had {a} by the hair. {a} has lost a lot of blood.', '{a} went down under two of them. It took too long to get them off.', '{a} is holding one hand in the other, and won’t let anybody look at it.', 'One of them got {a} across the back, through the coat.'],
  cut: ['{a} says it’s a scratch, not a bite. {a} keeps saying it.', '{a} is bleeding down the back of one leg.', 'There’s blood all down {a}’s neck.', '{a} is bleeding, but still standing.'],
  blunt: ['{a} hit the kerb face first, and has lost a tooth.', 'One of them landed on {a}. {a} can’t lift that arm.', '{a} got thrown against a wall, and is having trouble breathing.'],
  shaken: ['{a}’s coat is ripped open, and there’s a deep cut under it.', '{a} got dragged about ten feet before kicking free.', 'It had {a} by the throat. You can see the marks.'],
  again: ['It’s the same side {a} was already hurt on, and it’s worse now.', '{a} was already hurt, and can hardly stand up now.'],
  reopened: ['{a}’s bandage has come off, and the wound’s opened up again.', 'It’s {a}’s old wound. It’s opened up again.'],
  glass: ['{a} put a hand through a window getting clear. There’s glass in it.', '{a} came off a wall onto some railings.'],
  drop: ['{a} came down badly. That wrist might be broken.', 'Something heavy came down on {a}. It took a while to shift it.', '{a} missed a step in the dark and fell down the rest.']
};
export const harm = (g, p, n, had, teeth) => { const bad = n > 24, k = had ? bad ? 'again' : 'reopened' : p.wound ? !teeth ? 'glass' : bad ? 'open' : 'cut' : !teeth ? 'drop' : bad ? 'blunt' : 'shaken'; g.hurts = p.id; return fill(next(g, 'harm' + k, HARM[k]), p); };
export const LAST = { siege: ['{a} was the last one still holding on. {a} didn’t make it.', '{a} held them off until the others got there. {a} didn’t make it.'], road: ['{a} told the others to keep going. {a} didn’t make it.', '{a} went back for a dropped bag. {a} didn’t make it.', 'It looked for a moment as if {a} had got through. {a} didn’t make it.'], home: ['{a} got between it and everybody else. {a} didn’t make it.', '{a} was the nearest. {a} didn’t make it.'] };
export const last = (g, p, how, r) => fill(next(g, 'last' + (r ? 'r' : /barricade|door/.test(how) ? 's' : 'h'), LAST[r ? 'road' : /barricade|door/.test(how) ? 'siege' : 'home']), p);
