// What's chosen takes time to do, and nobody knows how it went until it's done. This is the bit in between: what's said while they're
// doing it (DO), the moment before you find out (CUT), the moment it goes wrong and somebody has to choose (SNAG), and the longer
// stories at home (HOME). No screen in here.
import { R, asleep, back, choose, dark, day, demand, fight, hold, home, hurt, living, lose, member, note, options, pick, press, sentence, sneak, spend } from './sim.js';
import { TOUGH, able, street, wall } from './hold.js';
import { group, gone as cleared, outside, stir } from './dead.js';
import { stranger } from './people.js';
import * as L from './lives.js';
import { TALES } from './tales.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), risk_ = (v, a = .02, b = .85) => Math.max(a, Math.min(b, v));
const P = (g, id) => g.people.find(p => p.id === id), fill = (t, a, b, x = {}) => t.replace(/\{(\w+)\}/g, (m, k) => k === 'a' ? a?.name ?? 'Somebody' : k === 'b' ? b?.name ?? 'somebody' : x[k] ?? m);
// The next one along, so nothing's heard twice until everything's been heard once
const next = (g, key, list) => { const n = (g.told ||= {})[key] ??= Math.floor(R(g) * list.length); g.told[key] = n + 1; return list[n % list.length]; };

/* ---- While they're doing it. {a} is whoever's in front, {b} is whoever's with them. Lines with a {b} are left out when there's nobody */
const SHOTS = [['{a} counts what’s left, twice.', '“Wait,” says {a}. “Wait. Wait.”', 'Then it’s all noise.'], ['The window goes up an inch at a time.', '{a} breathes out, the way you’re meant to.', 'Every pigeon for half a mile goes up at once.']];
const DO = {
  crowd: {
    'Go round': [['They back up to the corner without turning round.', 'An alley. Bins. A cat that thinks about it, and doesn’t.', '{a} looks out at the far end.']],
    'Slip past|back door': [['Shoes off. Shoes in hands.', 'They go along the wall one at a time, not touching it.{&}', 'The nearest one’s close enough to smell the fabric softener.'], ['{a} goes first, and doesn’t look at any of them.{&}', 'Halfway. {b}’s coat brushes one, and it sways, like something on a hook.', 'It’s turning its head.']],
    'Throw': [['{a} picks up a milk bottle and weighs it.', 'It goes a very long way up.', 'For a moment there’s no sound at all.']],
    'Wait': [['They get down behind a skip, and stay down.', 'An hour’s a long time to look at one brick.', 'Something’s dragging along the other side of the skip.']],
    'Take them on': [['{a} nods. Nobody wanted {a} to nod.{&}', 'They go in from the side, all at once, and nobody shouts.{&}', 'It’s hands and coats and somebody’s breath, and none of it’s anybody’s in particular.{&}']],
    'Shoot': SHOTS
  },
  chased: {
    'Stand': [['{a} stops running. Then everybody has to.{&}', '“Backs to the wall,” says {a}. “Pick one.”{&}', 'The first one gets there, and the rest get there with it.']],
    'Lose them': [['Left. Left again. There’s a gate, and it’s locked.', 'Over it. Somebody’s bag catches, and rips, and comes.', 'Feet, behind. Then feet in front as well.'], ['Through a front door, up a hall, out through a kitchen.', 'There’s a table laid for four.', 'The back gate’s swollen shut.']],
    'Shoot': SHOTS
  },
  block: {
    'Go round': [['There’s a way through the gardens.', 'Fence. Pond. Fence.', 'Somebody’s back door bangs, and there’s no wind.']],
    'Push': [['{a} gets one leg over, and has a look.', 'It’s tight. You’ve got to breathe out to fit.', 'Something shifts, further in, that isn’t any of them.']]
  },
  van: { 'Go through': [['{a} holds the door. Somebody has to climb in.{&}', 'Boxes. More boxes. It smells of oranges and something else.', 'The van rocks, very slightly, on its springs.']] },
  fall: { 'Rest': [['{a} sits on a wall and pretends to like the view.', 'Nobody says anything about how loud everybody’s breathing is.{&}', 'The hedge has stopped moving. It was moving before.']] },
  shout: { 'Get them out': [['“Stay by the window!” Which is a daft thing to shout, and {a} shouts it.', 'Up the stairs. The third floor’s door is open. The fourth’s isn’t.', 'Whoever it is has stopped shouting.']] },
  people: { 'Take theirs': [['{a} walks out into the road with both hands showing.', '“Just the bags,” says {a}. It doesn’t sound like {a}.', 'The one with the limp has something behind their back.']] },
  dusk: {
    'Keep going': [['You can’t see the kerbs. You can hear them, a bit.', '{a} has a hand on the wall and is counting doors.', 'There were two sets of footsteps. Now it sounds like three.{&}']],
    'Hole up': [['The fourth door they try has a lock that works.', 'A stranger’s sofa. A stranger’s photographs, turned round to face the wall.', 'About two in the morning, somebody tries the handle.']]
  },
  outside: {
    'Draw them off': [['{a} takes the big saucepan, and nobody makes a joke about it.', 'Out through the back, over the wall. You can hear {a} land.', 'Nothing. Then, two streets away, a noise like a kitchen falling downstairs.', 'Every head outside comes round.'], ['{a} does up both laces, slowly, like it’s a race.', 'The back gate clicks. It’s the loudest thing anybody’s ever heard.', 'Then the banging starts, and it’s too close.']],
    'Throw': [['{a} opens the top window as far as it goes.', 'It’s in the air a long time.']],
    'Go out': [['They count to three, and go on two.{&}', '{a}’s out first. The cold comes in where {a} was.', 'It’s just feet, and grunting, and somebody saying “sorry, sorry, sorry”.']],
    'Shoot': SHOTS
  },
  siege: {
    'Hold the barricade': [['{a} gets a shoulder to it. Then everybody does.{&}', 'The top rail bends. An arm comes through, up to the elbow.', '“Now,” says {a}. “Now, now, now —”'], ['They wait until there’s a face in every gap.', '{a} and {b} take the middle.', 'The whole thing moves a foot.'], ['Somebody’s crying, and still pushing.{&}', 'A plank goes. {b} puts a back where the plank was.']],
    'Hold the door': [['They drag the chest of drawers back. Just enough.', '{a} goes first, because somebody has to.', 'The door opens six inches, and what’s behind it opens it the rest.'], ['The hinges are coming out of the wood. You can watch them do it.', '{a} has got the big torch. It isn’t for seeing with.']],
    'Keep quiet': [['Everybody sits down with their backs against it.', 'You can feel them through the wood, like a lorry idling.', 'Something’s dripping on {a}. {a} doesn’t look up.'], ['Nobody’s breathing through their nose.', 'The bolts creak. Then it’s the wood.']],
    'Brace': [['The table. The other table. The piano, if anybody can lift it.', 'They can lift it.', 'The letterbox opens, and stays open.']],
    'Keep still': [['Lights out. Shoes off. Everybody on the floor.', 'The handle goes down. The handle comes back up.', '{a} has got a hand over {b}’s mouth.'], ['It’s walking round the house. You can hear it do the gravel, then the grass.', 'It’s stopped at the kitchen window.']],
    'Shoot': SHOTS
  },
  caught: { 'Fight': [['Hammers. They’ve all got hammers, at least.', '{a} shouts for everybody to get in close. Nobody wants to get in close.', 'The scaffolding rings like a bell.']], 'Drop it': [['“Leave it! Leave it, leave it —”', 'It’s sixty yards to the door. It’s never been sixty yards before.', '{a} looks back, which you’re not meant to do.']], 'Shoot': SHOTS },
  shutin: { 'Hunt': [['Two at the front, one at each side, like somebody saw on television.', 'Every gate. Every bin store. Every parked car, and underneath.', '“There,” says {a}, very quietly.']], 'Open up': [['{a} has found a handbell. School, by the look of it.', 'The gate’s open. It feels like leaving the oven on.', '{a}’s walking backwards, ringing.']], 'Shoot': SHOTS },
  found: { '': [['The torch goes in first.', 'There’s a carpet, and a phone table, and a coat that isn’t a coat.', '“On three,” says {a}. “One —”'], ['{a} shuts the door behind them, so it can’t get out. So nobody can.{&}', 'It’s knocked the lamp over.', 'You can hear it from the street.']] },
  locked: { 'Break': [['{a} goes at it with a shoulder. Then with a bin.', 'The whole street’s listening.']], 'Find': [['Round the back, up on a wheelie bin.', 'The window opens as far as somebody’s hips.']] },
  inside: { 'Clear': [['{a} knocks on the door frame, twice, to see what comes.', 'Something comes.']], 'Grab': [['In. Don’t look at the back of the shop. Don’t look.', '{a} looks.']], 'Shoot': SHOTS },
  door: { '': [['The handle goes down. The handle comes back up.', '{a} has got the big torch. It isn’t for seeing with.']] },
  turning: { 'sits with': [['{b} pulls a chair up, and finds the page.', '{a}’s hand is very hot, and then it isn’t.', '{b} is still reading.']] },
  turned: { 'Finish': [['Somebody’s got the coal shovel. Nobody remembers picking it up.', '“{a}?” says somebody. You have to try.']] }
};
const ALONE = ['{a} doesn’t look round.', 'It’s very quiet, and then it isn’t.', 'There’s nobody to say anything to.'];
const ANY = [['Nobody says anything on the way.{&}', '{a} holds up a hand. Everybody stops.{&}']];

/* ---- The moment before you find out. What's on the screen, and the button that shows you */
// The first list could go either way. The second is only for when it's gone badly
const CUT = {
  step: [[['It goes quiet, all at once, like somebody’s shut a door on it.', 'Look back'], ['Nobody says a word till the corner.{&}', 'Look back'], ['The curtain moves, upstairs. Somebody’s watching.', 'Look round']], [['Somebody inside bangs on the window, and points.', 'Look round']]],
  wait: [[['Nobody in that doorway’s breathing.{&}', 'Wait'], ['One of them’s stopped, and turned round.', 'Don’t move'], ['Feet. Then no feet.', 'Look out']], [['There’s something on the step.', 'Look down']]],
  road: [[['It goes quiet, all at once, like somebody’s shut a door on it.', 'Look back'], ['For a second nobody can see {a}.{&}', 'Keep looking'], ['There’s a hand on the wall. It’s not clear whose hand.', 'Get closer'], ['They stop under a bridge, and somebody starts counting.{&}', 'Count heads'], ['{a} stops running, and listens.', 'Listen']], [['{a} is on the ground. {a} isn’t moving yet.', 'Go to {a}'], ['Somebody’s shouting a name. It’s hard to tell whose.{&}', 'Listen'], ['There’s blood on the road, and it’s new.', 'Follow it']]],
  wall: [[['The barricade stops moving. All of it, all at once.', 'Look over the top'], ['It’s gone quiet on the other side. It’s gone quiet on this side as well.', 'Count heads'], ['The dust’s coming down. You can’t see who’s standing.', 'Wait for it to clear']], [['Somebody’s sitting down in the road with their back to everyone.', 'Turn them round'], ['One of them’s not getting up.', 'Go over']]],
  door: [[['Nobody moves. Nobody wants to be the first to move.', 'Look round'], ['It’s stopped. That could mean anything.', 'Put your ear to the door'], ['Somebody lets go of a breath they’ve had for a while.', 'Count heads']], [['Everybody’s sitting where they stopped. One of them’s sitting wrong.', 'Go over'], ['There’s blood on the hall floor. It goes into the kitchen.', 'Follow it']]],
  out: [[['The banging’s stopped.', 'Go to the back window'], ['Twenty minutes. Nobody’s said that it’s been twenty minutes.', 'Keep waiting'], ['There’s nobody at the front. There was a crowd at the front.', 'Look up the road']]],
  grabbed: [[['There’s one pair of feet running. There might be two.', 'Listen'], ['Something comes round the corner, low, and fast.', 'Look']]], left: [[['{b} gets to the lights, and stops, and turns round.', 'Look back']]],
  corner: [[['It’s been a while. Nothing’s come out of that yard.', 'Wait a bit longer'], ['It’s very quiet in there.', 'Look']]],
  arm: [[['Something gives.', 'Look'], ['There’s a noise like a wet sheet tearing.', 'Look']]], hall: [[['It’s gone very quiet up there.', 'Go up'], ['Something falls over, upstairs, and doesn’t get up.', 'Go up']]], under: [[['The dust’s coming down. You can’t see who’s standing.', 'Wait for it to clear'], ['The door opens. It’s only open for a second.', 'See who’s in']]],
  found: [[['It’s gone quiet in there.', 'Go in'], ['Somebody’s standing in the doorway, not saying anything.', 'Look at them']]],
  return: [[['The letterbox shuts, very gently.', 'Look'], ['There’s somebody breathing. It’s on both sides of the door.', 'Look']]], cry: [[['The gate. That’s the gate.', 'See who it is'], ['Feet in the yard. Not many.', 'Look out']]], toll: [[['He’s got to the top floor. He’s stopped counting.', 'Wait'], ['Nobody’s blinked for some time.', 'Wait']]],
  gate: [[['It’s too dark to see the end of the washing line.', 'Go closer']]], face: [[['The curtain’s been drawn. Somebody drew it.', 'Open the curtain']]], tins: [[['There’s a hand, held out flat, in the light.', 'Take it']]], lead: [[['The last bit of paper’s the wrong way up.', 'Turn it over']]], latch: [[['Something’s on the mat. It’s breathing.', 'Light the lamp']]],
  turning: [[['{b} has stopped reading.', 'Go in']]], turned: [[['The door’s open. Nobody’s come out of it.', 'Look in']]], boxroom: [[['It’s gone quiet in there.', 'Listen at the door'], ['The walking’s stopped.', 'Hold up the lamp']]], row: [[['Nothing at all, now.', 'Open the kitchen door']]], bitten: [[['The spoon’s snapped.', 'Look at the arm']]], leaving: [[['The front door opens, and shuts.', 'Look in the hall']]],
  home: [[['It’s been a long time since anybody spoke.', 'Go in']]]
};
const where = d => CUT[d.ask.kind] ? /keeps running$/.test(d.label) ? 'left' : d.ask.kind : d.home ? 'home' : d.run ? /^(Wait|Hole up|Rest)/.test(d.label) ? 'wait' : d.ask.c.door ? 'step' : 'road' : d.ask.kind === 'outside' && /^Draw/.test(d.label) ? 'out' : d.wid || d.ask.kind === 'caught' || d.ask.kind === 'shutin' ? 'wall' : 'door';

/* ---- Doing it */
export const weighs = o => o.risk !== undefined || !!o.slow;             // anything with something riding on it
const doers = (g, a, o) => { const c = a.c, r = g.runs.find(r => r.id === a.run); return (o.by || (r ? r.who : /^Draw/.test(o.label) ? [c.who] : Array.isArray(c.who) ? c.who : able(g).map(p => p.id))).filter(id => P(g, id) && !P(g, id).dead); };
export function commit(g, i) {
  const a = g.ask, o = options(g)[i], who = doers(g, a, o), n = (g.deeds = (g.deeds || 0) + 1), [p, q] = [who[n % Math.max(1, Math.min(who.length, 3))] ?? who[0], 0].map((id, k) => k ? P(g, who.find(x => x !== who[n % Math.max(1, Math.min(who.length, 3))])) : P(g, id));
  const set = o.beats ? [o.beats] : Object.entries(DO[a.kind] || {}).find(([k]) => new RegExp(k).test(o.label))?.[1] || ANY, lines = [...(a.kind === 'turning' ? (x => x.map(t => fill(t, P(g, a.c.id), q || p)))(set[0]) : next(g, 'do' + a.kind + o.label.slice(0, 5), set).filter(t => q || !/\{b\}|\{&\}/.test(t)).map(t => fill(t.replace('{&}', ''), p, q)))];
  if (lines.length < 2) lines.push(...ALONE.map(t => fill(t, p)).slice(0, 3 - lines.length));
  g.ask = null; g.deed = { ask: a, label: o.label, risk: o.risk ?? null, who, a: p?.id, b: q?.id, gid: a.c.gid || 0, wid: a.c.wid || 0, run: a.run || 0, home: !!a.c.home, ...(where({ ask: a, label: o.label }) === 'out' && { at: 'out' }), t: g.t, due: g.t + (a.c.home ? 0 : lines.length * 3), lines };
  if (!a.run) rouse(g, 50); return g.deed;
}
// A noise like that gets everybody up, and it's a while before anybody's asleep again
export function rouse(g, m) { for (const p of home(g)) if (!p.shut) p.roused = Math.max(p.roused || 0, g.t + m); }

const cutFor = (g, d, bad) => { const k = where(d), [any, worse] = CUT[k], w = bad && worse && R(g) < .5, two_ = !!P(g, d.b), [t, b] = next(g, 'cut' + k + (w ? 'w' : ''), (w ? worse : any).filter(([t, b]) => two_ || !t.includes('{&}'))), at = x => fill(x.replace('{&}', ''), P(g, d.ask.c.a || d.ask.c.id) || P(g, d.a), P(g, d.ask.c.b) || P(g, d.b) || P(g, d.a)); return [at(t), at(b)]; };
/* It's done. What came of it goes in g.event, unless it isn't over yet, and then it goes in g.ask */
export function settle(g) {
  const r = g.runs.find(r => r.id === g.deed.run); tell(g); if (r?.behind && !r.home && g.runs.includes(r)) back(g, r);      // nobody goes on to the shops after leaving somebody behind
}
function tell(g) {
  const d = g.deed; g.deed = null; g.ask = d.ask; const at = options(g).findIndex(o => o.label === d.label);
  if (at < 0) { g.ask = null; g.event = { kind: 'done', text: 'It was over before they got there.', run: d.run, label: d.label, was: d.ask.kind }; return; }
  const hit = d.risk !== null && R(g) < d.risk, from = d.ask.c.from;
  if (hit && !from && !d.ask.c.home) { const s = snag(g, d); if (s) { g.ask = s; return; } }
  g.hurts = null; let res = choose(g, at, d.risk === null ? undefined : hit, !!from); const sn = res;
  if (from) { g.fate = res.text; g.ask = from.ask; const i = options(g).findIndex(o => o.label === from.label); if (i >= 0) res = { ...choose(g, i, true, true), hit: true }; else { g.ask = null; res = { ...res, text: '' }; } res.died ||= sn.died; if (!sn.hit && !sn.died) res.hit = !!g.hurts; }
  if (g.fate) { res.text = `${g.fate} ${res.text || ''}`.trim(); g.fate = null; } if (from && !sn.hit && !sn.died && res.text) res.text = res.text.replace(/, though\.$/, '.'); if (from && res.text) note(g, res.text, sn.hit || sn.died ? 'hurt' : '');
  if (g.ask?.c.said && (res.hit || res.died || from)) { const c = g.ask.c; res.text = c.said; c.text = c.text.replace(c.said + ' ', ''); c.said = ''; } else if (g.ask && !res.died) return; const bad = res.hit || res.died, cut = !from && (bad || d.risk >= .2 || d.risk === null || R(g) < .3) || from;
  g.event = { kind: 'done', was: from?.ask.kind || d.ask.kind, label: from?.label || d.label, run: d.run, hurt: g.hurts || 0, a: d.a, ...(d.shut && !g.zone && { lost: true }), ...res, ...(cut && res.text && { cut: cutFor(g, d, bad) }) }; g.hurts = null;
}

/* ---- When it goes wrong: a moment where somebody has to choose. What they choose is who gets hurt */
const wound = (g, p, n, how, bite = 0) => { n = Math.round(n); lose(g, p.id, n, how); g.hurts = p.id; if (p.dead) return `${p.name} didn’t make it.`; p.wound = true; if (bite && day(g.t) > 2 && !p.bite && R(g) < bite) return L.bitten(g, p) ? `${p.name}’s been bitten.` : `${p.name} is bleeding, and says it’s from the glass.`; return p.hp < 40 ? `${p.name} is hurt, and it’s bad.` : R(g) < .3 ? `${p.name} is bleeding, and says it’s from the glass.` : `${p.name} is bleeding.`; };
const some = (g, a, b) => a + R(g) * (b - a), knock = (g, p, n) => { p.hp = Math.max(1, p.hp - Math.round(n)); };
const close = (g, a, b) => { const t = L.tie(g, a, b); return t >= 75 ? 'They’re inseparable' : t >= 40 ? 'They’re close' : t < 8 ? 'They’re not speaking' : ''; };
const SAY = {
  grabbed: ['They’re nearly clear when {a} stops. There’s a hand round {a}’s ankle, out of a cellar grating. {b} is ten feet ahead, and the road in front of {b} is empty.', '{a}’s strap has caught on a wing mirror, and three of them have noticed. {b}’s already at the corner.', '{a} goes down on wet leaves, and doesn’t get up fast enough. {b} can see that. So can they.', 'A door opens as {a} runs past it, and {a} isn’t running any more. {b} hears it, and looks round.', 'There’s a fence. {b}’s over it. {a} isn’t, and there’s something hanging off {a}’s coat.'],
  corner: ['{a} went left where it should have been right. It’s a yard. There’s a wall, and a skip, and one door with a light on behind it.', 'The alley’s got no other end. A wall, a skip, somebody’s back door with a light behind it. They’re coming in after {a}, and they’re filling it.', '{a}’s run into a courtyard with the gate shut. High wall. Big bins. On the ground floor, behind a curtain, there’s a light.'],
  arm: ['The middle board splits, and {a}’s arm goes through to the shoulder. Something on the other side has got hold of it. {b}’s holding the gate shut with both hands.', '{a} slips, and one of them has {a}’s sleeve, and then {a}’s wrist, and it’s pulling. {b} is the only one near enough, and {b}’s holding the prop up.', 'They’ve got {a} by the hood, half over the top. {b} could reach. {b}’d have to let go of the barricade.'],
  hall: ['It’s in. One of them’s in, and it’s on the stairs, between {a} and everybody else.', 'The kitchen window goes. It’s in the hall before anybody’s turned round, and {a}’s on the wrong side of it.', '{a} ran up instead of out. It went up after {a}. There’s one door on that landing, and it’s got no lock.'],
  under: ['A scaffold pole comes down across {a}’s legs. Everybody else is already running. {b} looks back.', 'The ladder goes, with {a} on it. {a}’s under it now, and they’re thirty feet off. {b} still has hold of the hammer.']
};
const TITLE = { grabbed: '{a}’s gone down', corner: 'Dead end', arm: 'They’ve got {a}', hall: 'It’s in the house', under: '{a}’s trapped' };
function snag(g, d) {
  if (g.snagged > g.t - 200 || R(g) > .72) return null; const k = d.ask.kind, r = g.runs.find(r => r.id === d.run), who = d.who.map(id => P(g, id)).filter(p => p && !p.dead), two = who.length > 1;
  const kind = r ? k === 'van' || k === 'fall' || k === 'locked' || k === 'inside' ? '' : two ? 'grabbed' : 'corner' : d.at === 'out' ? 'corner' : !two ? '' : k === 'siege' && d.wid && !/^Keep/.test(d.label) ? 'arm' : k === 'siege' || k === 'door' || k === 'outside' && /^Go out/.test(d.label) ? 'hall' : k === 'caught' || k === 'shutin' && /^Hunt/.test(d.label) ? 'under' : ''; if (!kind) return null;
  const odds = who.map(p => p.traits.includes('quick') ? .5 : 1), a = who.length < 2 ? who[0] : (() => { let x = R(g) * odds.reduce((s, n) => s + n), i = 0; while ((x -= odds[i]) > 0 && i < who.length - 1) i++; return who[i]; })(), rest = who.filter(p => p !== a), b = rest.length ? R(g) < .5 ? L.closest(g, a, rest) : pick(g, rest) : null; g.snagged = g.t;
  return { kind, run: d.run, c: { from: { ask: d.ask, label: d.label }, a: a.id, b: b?.id, gid: d.gid, wid: d.wid, who: [a.id, ...(b ? [b.id] : [])], title: fill(TITLE[kind], a, b), art: { grabbed: 'chased', corner: 'ajar', arm: 'siege', hall: 'stairs', under: 'caught' }[kind], text: fill(next(g, 'snag' + kind, SAY[kind]), a, b), snag: true } };
}
const NO = [{ label: 'Go on', act: () => '' }], pair = (g, c) => [P(g, c.a), P(g, c.b)].map(p => p && !p.dead ? p : null);
export const SNAG = {
  grabbed(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b || !r) return NO; const bags = Object.values(r.bag).some(n => n >= 1), how = 'pulling somebody out', by = [b.id, a.id], vest = r.kit.vest ? .65 : 1;
    return [
      { label: `${b.name} goes back`, cost: close(g, a, b), by, risk: risk_(fight(g, r, .36) + .06), beats: [`${b.name} is already running. The wrong way.`, `There’s a brick. ${b.name} has got the brick.`, 'You can’t see either of them.'], act: hit => { L.bond(g, a, b, 28); if (hit) return `${b.name} got ${a.name} loose, and then didn’t get clear. ${wound(g, b, some(g, 22, 46) * vest, how, .28)}`; knock(g, a, some(g, 5, 12)); a.mood = clamp(a.mood + 6); return next(g, 'saved', [`${b.name} went back without deciding to. Then there were two of them running. ${a.name} hasn’t let go of ${b.name}’s sleeve.`, `It took a brick, twice, and a word nobody’s heard ${b.name} use before. They’re both out.`, `${b.name} got both hands in ${a.name}’s collar and pulled. They landed in a heap. They’re laughing, which is worrying.`]); } },
      ...(bags ? [{ label: `“${a.name}! Drop the bag!”`, cost: 'Lose what they’re carrying', by, risk: risk_(sneak(g, r, .16)), beats: [`${a.name} is trying to do the buckle one-handed.`, 'It’s not a good buckle.'], act: hit => { r.bag = {}; if (hit) return `The bag came off too late. ${wound(g, a, some(g, 16, 34) * vest, how, .2)}`; knock(g, a, 4); return `${a.name} came out of the straps like a coat off a peg, and ran. Behind them something’s eating a rucksack.`; } }] : []),
      { label: `${b.name} keeps running`, cost: `Leave ${a.name} there`, by: [b.id], slow: true, beats: [`${b.name} looks at ${a.name}. ${a.name} looks at ${b.name}.`, `${b.name} runs.`], act: () => { const on = !r.home; adrift(g, a, b, r); return `${b.name} ran as far as the traffic lights, and turned round, and waited. ${a.name} never came round the corner.${on ? r.who.length > 1 ? ' They’re coming home.' : ` ${b.name}’s coming home.` : ''}`; } }
    ];
  },
  corner(g, r, c) {
    const [a] = pair(g, c); if (!a) return NO; const by = [a.id], how = 'in a dead end';
    return [
      { label: 'Over the wall', by, risk: risk_(.36 * (a.traits.includes('quick') ? .6 : 1) * (a.traits.includes('clumsy') || a.traits.includes('wheezy') ? 1.35 : 1)), beats: [`${a.name} takes a run at it, and gets two hands on top.`, 'There’s glass set in the top of the wall.', 'Something’s got a shoe.'], act: hit => hit ? `Over, and down, and it was a long way down. ${wound(g, a, some(g, 18, 40), how, .15)}` : `There’s a trampoline on the other side. Of all the things. ${a.name} went over the next fence without touching it.` },
      { label: 'Into the skip, and don’t move', cost: 'As long as it takes', by, risk: .14, beats: ['Carpet. Plasterboard. Something wet.', 'They’re all round it. You can hear them leaning on the sides.', 'It’s getting dark in there. Or it’s one of them looking in.'], act: hit => { a.tired = clamp(a.tired + 18); if (r) r.wait += 70; return hit ? `One of them reached in. It was only feeling about. ${wound(g, a, some(g, 16, 36), how, .3)}` : `Under a carpet, with one eye on a gap, till they forgot what they’d come in for. ${a.name} smells terrible, and doesn’t care.`; } },
      { label: 'Bang on the door with the light', cost: 'Somebody’s in. Or something is', by, slow: true, beats: [`${a.name} knocks. ${a.name} actually knocks.`, 'The light goes out.', 'A chain. A bolt. Another bolt.'], act: () => { const x = R(g); if (x < .5) { a.hp = Math.min(100, a.hp + 10); a.mood = clamp(a.mood + 14); g.stock.medicine += 1; return `A hand came out and had ${a.name} in by the collar. She was about ninety. She gave ${a.name} soup, and a box of plasters, and wouldn’t come, and wouldn’t say why. “Shut the gate after you,” she said.`; } if (x < .8) { knock(g, a, 11); return `Nobody came. The light was a fridge. ${a.name} got over the wall on the third go, and left most of a trouser leg on it.`; } return `It used to be somebody. It still had its slippers on. ${wound(g, a, some(g, 22, 44), how, .3)}`; } }
    ];
  },
  arm(g, r, c) {
    const [a, b] = pair(g, c), w = wall(g, c.wid); if (!a || !b || !w) return NO; const how = 'on the barricade';
    return [
      { label: `${b.name} lets go, and pulls`, cost: 'The barricade will take it instead', by: [b.id, a.id], risk: .16, beats: [`${b.name} looks at the gate. ${b.name} looks at ${a.name}.`, 'The gate comes in a foot, and then another foot.'], act: hit => { w.hp = Math.max(1, w.hp - TOUGH[w.lvl] * .34); L.bond(g, a, b, 24); if (hit) return `${a.name} came out, and ${b.name} went down underneath. ${wound(g, b, some(g, 14, 32), how, .15)}`; knock(g, a, some(g, 5, 11)); return `${a.name} came out like a cork. The barricade’s a yard further in than it was. ${b.name} hasn’t said a word about it.`; } },
      { label: 'Cut the sleeve and pull', by: [a.id, b.id], risk: .46, beats: ['Scissors. Has anybody got scissors? Nobody’s got scissors.', '“It’s got my hand,” says ' + a.name + ', quite calmly. “It’s got its mouth on my hand.”'], act: hit => { if (hit) return `The sleeve came off. The arm took longer. ${wound(g, a, some(g, 22, 44), how, .45)}`; knock(g, a, 5); return `Bread knife. One go. They’ve kept the sleeve, and ${a.name}’s kept the arm.`; } },
      { label: 'Nobody lets go of anything', cost: `${a.name}’s on their own`, by: [a.id, b.id], slow: true, beats: [`“${b.name},” says ${a.name}. “${b.name}. ${b.name}.”`, `${b.name} is looking straight ahead.`], act: () => { L.bond(g, a, b, -26); return `The barricade held. ${a.name} got the arm back in the end. ${wound(g, a, some(g, 28, 52), how, .5)}`; } }
    ];
  },
  hall(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b) return NO; const how = 'when they got in', p = risk_(hold(g, .42, true) + .05);
    return [
      { label: `${b.name} goes in after it`, cost: close(g, a, b), by: [b.id, a.id], risk: p, beats: [`${b.name} takes the fire extinguisher off the wall.`, 'The stairs creak. They’ve always creaked. Everybody knows which one.', `“Oi,” says ${b.name}.`], act: hit => { L.bond(g, a, b, 26); if (hit) return `It turned round quicker than they’re meant to. ${wound(g, b, some(g, 20, 44), how, .3)}`; return `The extinguisher’s got a dent in it now, and it isn’t coming out of the carpet. ${a.name} and ${b.name} are sitting on the stairs. They’re both shaking. They’re both fine.`; } },
      { label: `${a.name} goes out of the window`, cost: 'First floor, onto concrete', by: [a.id], slow: true, beats: [`${a.name} hangs by both hands, and thinks about it.`, `Then ${a.name}’s hands decide.`], act: () => { const t = `${a.name} missed the bins, which was the plan, and hit the wall, which wasn’t.`; if (R(g) < .4) return `${t} ${wound(g, a, some(g, 14, 26), how)}`; knock(g, a, some(g, 8, 16)); g.hurts = a.id; return `${t} ${a.name} is limping, and very proud.`; } },
      { label: 'Shut the door on it', cost: `With ${a.name} still in there`, by: [a.id, b.id], risk: .58, beats: ['Three of them put their backs to it.', 'It’s loud. Then it’s not loud.', '“Is it —” says somebody, and somebody else says “Don’t.”'], act: hit => { for (const q of home(g)) if (q !== a) L.bond(g, a, q, -7); if (hit) return `They opened it when it had been quiet for a while. ${wound(g, a, some(g, 48, 86), how, .4)}`; a.mood = clamp(a.mood - 12); return `Nothing. Then a voice. “Can somebody let me out now, please.” ${a.name} did it with a lamp. ${a.name} hasn’t looked at anybody since.`; } }
    ];
  },
  under(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b) return NO; const w = c.wid && wall(g, c.wid), how = 'under the scaffolding', rest = home(g).filter(p => p !== a && p.hp > 40);
    return [
      { label: `${b.name} goes back for ${a.name}`, cost: close(g, a, b), by: [b.id, a.id], risk: risk_(hold(g, .4, true) + .05), beats: [`${b.name} gets both hands under it, and lifts.`, 'It comes up an inch.', 'They’re close enough now to hear them breathe, if they breathed.'], act: hit => { L.bond(g, a, b, 27); if (hit) return `Up it came, and ${a.name} rolled out, and ${b.name} was still holding it. ${wound(g, b, some(g, 20, 42), how, .25)}`; knock(g, a, some(g, 6, 14)); return `${b.name} says it can’t have weighed much. Nobody else can lift it. They’ve tried.`; } },
      ...(rest.length > 1 ? [{ label: 'Everybody goes back', cost: w ? 'They’ll have the barricade to bits' : 'All of them, all at once', by: [...rest.map(p => p.id), a.id], risk: .2, beats: ['It’s one person at first. Then it’s all of them.', 'Nobody planned it. Nobody’s holding anything useful.'], act: hit => { if (w) w.made = Math.max(.01, w.made - .3); for (const p of rest) L.bond(g, a, p, 9); if (hit) { const p = pick(g, rest); return `They got ${a.name} out. It cost them. ${wound(g, p, some(g, 14, 32), how, .15)}`; } knock(g, a, 8); return `They carried ${a.name} in like a sofa, all shouting instructions. ${a.name} shouted loudest.`; } }] : []),
      { label: 'Nobody stops', cost: `${a.name} can see them going`, by: [a.id, b.id], slow: true, beats: ['The door’s shut. The bolt’s on.', 'Somebody’s counting. Somebody’s counting again.'], act: () => { for (const p of rest) L.bond(g, a, p, -8); return `${a.name} crawled the last twenty yards. Nobody could look when they let ${a.name} in. ${wound(g, a, some(g, 30, 58), how, .35)}`; } }
    ];
  }
};

/* ---- Left behind. They aren't dead. Nobody knows what they are */
function adrift(g, p, by, r) {
  if (r) { r.who = r.who.filter(id => id !== p.id); (r.behind ||= []).push(p.name); } g.people = g.people.filter(q => q !== p); const x = R(g);
  (g.missing ||= []).push({ p, by: by.id, t: g.t, due: Math.round(g.t + H * (10 + R(g) * 30)), end: x < .44 ? 'back' : x < .6 ? 'bit' : x < .84 ? 'dead' : 'never' });
  by.mood = clamp(by.mood - 16); for (const q of living(g)) { q.mood = clamp(q.mood - 6 - L.tie(g, p, q) * .1); if (q !== by) L.bond(g, by, q, -4); } note(g, `${by.name} left ${p.name} behind.`, 'hurt');
}
const home_ = (g, p, hp) => { g.missing = g.missing.filter(m => m.p !== p); p.hp = Math.min(p.hp, hp); p.tired = 80; p.task = 'rest'; delete p.doing; g.people.push(p); }, laid = (g, p) => { g.missing = g.missing.filter(m => m.p !== p); g.people.push(p); lose(g, p.id, 999, 'out there, on their own'); };
export function returns(g) {                                             // looked at every ten minutes, when nothing else is going on
  const m = (g.missing || []).find(m => g.t >= m.due); if (!m || !home(g).some(p => p.hp > 20 && !p.shut)) return false; const by = P(g, m.by), p = m.p;
  if (m.end !== 'never') { rouse(g, 60); demand(g, 'return', null, { id: p.id }); return true; }
  const f = by && !by.dead && by || home(g)[0]; laid(g, p); L.post(g, { kind: 'news', title: `${p.name}’s coat`, text: `${f.name} found it on some railings, two streets from where it happened. It was folded, with the sleeves tucked in. ${p.name} always did that. Nobody’s said what it means.`, art: 'photo', who: [f.id], sound: 'door', ok: 'Bring it inside' }); return true;
}

/* ---- Longer stories. Same shape as in lives.js. `beats` are told one at a time before you have to choose */
const two = (g, ...ids) => ids.map(id => member(g, id)).filter(p => p && !p.dead), ONLY = NO.map(o => ({ ...o, label: 'Carry on' })), lift = (g, n, but) => { for (const p of home(g)) if (p !== but) p.mood = clamp((p.mood ?? 50) + n); };
const newcomer = (g, hp = 50) => { const p = stranger(() => R(g), [...g.people, ...(g.left || []), ...(g.missing || []).map(m => m.p)], L.freshId(g)); p.from = Math.floor(g.t); p.hp = hp; return p; }, joins = (g, p, pal) => { g.people.push(p); L.ready(g); if (pal) L.bond(g, p, pal, 45); note(g, `${p.name} came to stay.`, 'joined'); };
const lostOne = (g, id) => (g.missing || []).find(m => m.p.id === id);
export const BEGIN = {
  return(g, _, { id }) {
    const m = lostOne(g, id), by = P(g, m.by), q = by && home(g).includes(by) ? by : home(g).filter(p => !p.shut)[0];
    const door = dark(g.t) ? 'knock' : 'knockday'; return { title: 'Three knocks, then two', art: door, who: [q.id], beats: [[door, 'Something’s knocking. It isn’t loud. Three, and then two.'], [q.id, `“That’s how ${m.p.name} knocks,” says ${q.name}. Nobody moves.`]], text: `There’s a shape behind the glass. It’s the right height. It’s got ${m.p.name}’s coat on.` };
  },
  face(g, _, { a, b, rel }) { const [p] = two(g, a); return { title: `${p.name}’s ${rel}`, art: 'lamppost', who: [a, b], beats: [['lamppost', 'One of them has been by the lamp post since it got light. It doesn’t push, and it doesn’t wander. It looks at the house.'], [a, `“I know that coat,” says ${p.name}. “I bought that coat.”`]], text: `It’s ${p.name}’s ${rel}. The last time they spoke was on the phone, and ${p.name} hung up first.` }; },
  gate(g, _, { a, b, rel }) { const [p, q] = two(g, a, b); return { title: 'The back door’s open', art: 'backyard', who: [a, b], beats: [['pantry', 'Two tins short again. And a plate, this time.'], [b, `“Why’s the back door open?” says ${q.name}. “Why is the back door open?”`]], text: `${p.name}’s in the yard with a plate of cold rice, talking quietly. The ${rel} is four feet away, on the end of a washing line. It isn’t much of a knot.` }; },
  tins(g, _, { a, b }) { const [p, q] = two(g, a, b); return { title: `Where ${p.name} goes`, art: 'lockup', who: [a, b], beats: [[b, `“${p.name}’s out again,” says ${q.name}. “Every morning, before it’s light. Two tins go out. None come back.”`], ['shed', `So ${q.name} follows. Round the back of the garages, third door along. There’s a candle going in there.`]], text: `There’s somebody living in it. They won’t come out while ${q.name}’s there. ${p.name} sits with them till the tins are empty, then comes home and says it was a nice walk.` }; },
  lead(g, _, { a, b }) { const [p, q] = two(g, a, b); return { title: 'Who decided?', art: 'chair', who: [a, b], beats: [[a, `“I’ve been counting,” says ${p.name}. “Who goes out there. Who stays in. Who decided that?”`], [b, `“We’re alive,” says ${q.name}. “That’s who decided it.”`]], text: 'Everybody’s stopped talking. They’re looking at the chair at the end of the table, and nobody’s sitting in it.' }; },
  cry(g, _, { a, b }) { const [p] = two(g, a); return { title: 'Somebody’s calling', art: 'calling', who: [a, b], beats: [['dusk', 'It starts just as the light goes. One voice, a couple of streets off. It’s saying a name, over and over.'], [a, `“That’s twenty minutes,” says ${p.name}. “You don’t go on for twenty minutes if there’s nobody left to hear it.”`]], text: 'Everybody’s found something to do with their hands.' }; },
  latch(g, _, { a, b, name }) { const [p, q] = two(g, a, b); return { title: 'The bolt', art: 'bolt', who: [a, b], beats: [[b, `“That’s three nights running,” says ${q.name}. “I bolt that door. I know I bolt that door.”`]], text: `It’s ${p.name}. ${p.name} comes down when everybody’s asleep, and slides it back. It’s in case somebody called ${name} comes home and can’t get in.` }; },
  toll(g) { const up = able(g), [p] = [...up.filter(p => !asleep(g, p)), ...up, ...home(g)]; asleep(g, p) && (p.roused = g.t + 60); return { title: 'A man in a clean coat', art: 'coat', who: [p.id], beats: [['coat', 'Nobody’s coat is clean any more. His is. There are two more behind him, with a cricket bat each.'], [p.id, `“He says it isn’t a threat,” says ${p.name}. “He says it’s insurance.”`]], text: '“Eight tins,” he says, through the letterbox. “And nothing happens to you. You’d be amazed what’s been happening to people.”' }; }
};
export const CHOICE = {
  ...SNAG,
  return(g, _, { id }) {
    const m = lostOne(g, id); if (!m) return ONLY; const p = m.p, by = P(g, m.by), T = TALES[p.tale], sour = () => { if (by && !by.dead) { L.bond(g, p, by, -40); g.blame = null; } };
    const inside = () => { home_(g, p, 34 + R(g) * 14); p.wound = m.end === 'back' && R(g) < .4; sour(); lift(g, 9, p); g.hurts = p.id; };
    return [
      { label: 'Open the door', cost: 'It might be', slow: true, beats: ['The chain. The top bolt. The bottom bolt.', 'It’s stopped knocking.', 'It’s waiting.'], act: () => {
        if (m.end === 'dead') { laid(g, p); return { title: 'It wasn’t', art: 'turned', text: `It was ${p.name}’s coat, and it was ${p.name}’s height, and it came in with its arms out, the way ${p.name} would have. ${hurt(g, null, 'when somebody turned')}` }; }
        inside(); if (m.end === 'bit') { p.bite = { t: m.t, takes: R(g) < .8, due: Math.round(g.t + H * (7 + R(g) * 12)), known: false }; return { title: `${p.name}’s home`, text: `${p.name} stood in the hall, dripping, and everybody talked at once. ${p.name} said it was cold, and kept one sleeve pulled down, and asked who’d been using their mug.` }; }
        return { title: `${p.name}’s home`, text: `${p.name} walked straight past ${by && !by.dead ? by.name : 'everybody'}, and sat down, and asked if there was any tea. That was all ${p.name} said for an hour.` }; } },
      { label: `Ask something only ${p.name} would know`, cost: 'It takes a minute, and it’s loud', slow: true, beats: [`“What was the one about ${T?.of || 'the lift'}?” somebody says, through the wood.`, 'Nothing.', 'Then the letterbox lifts.'], act: () => {
        stir(g, g.base.x, g.base.y, .08); if (m.end === 'dead') { laid(g, p); return { title: 'It didn’t know', art: 'wake', text: `It put its fingers through, and felt about. Then it knocked again. Three, and two. They sat with their backs to the door till it stopped, and nobody told anybody not to cry.` }; }
        inside(); if (m.end === 'bit') { p.bite = { t: m.t, takes: R(g) < .8, due: Math.round(g.t + H * (7 + R(g) * 12)), known: true, asked: false }; return { title: `${p.name}’s home`, text: `“I’ll tell you,” said ${p.name}, “but there’s something else first.” And ${p.name} put an arm through the letterbox, with the sleeve rolled up, so that nobody would open the door without knowing.` }; }
        return { title: `${p.name}’s home`, text: `“You’re really asking me that?” said ${p.name}. “Now? I’ve been in a coal hole ${['all day', 'since yesterday'][day(g.t) - day(m.t)] || 'for two days'}.” Somebody was already undoing the bolts.` }; } },
      { label: 'Don’t open it', act: () => {
        lift(g, -8); if (m.end === 'dead') { laid(g, p); return { title: 'It got light', art: 'wake', text: `It knocked all night. In the morning they could see what it was. ${home(g)[0].name} went out and did what you do, and carried ${p.name} in.` }; }
        g.missing = g.missing.filter(x => x !== m); (g.left ||= []).push({ ...p, left: { t: Math.floor(g.t), why: 'gone' } }); return { title: 'It stopped', art: 'leaving', text: `It stopped just before it got light. There was a tin of peaches on the step, and a note. “I understand,” it said. “I’d have done the same.” It’s ${p.name}’s writing.` }; } }
    ];
  },
  face(g, _, { a, b, rel, gid }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY; const less = () => { const o = group(g, gid); if (o && --o.n < 2) cleared(g, o); }, done = () => { less(); p.grief = { id: 0, name: `their ${rel}`, until: g.t + DAY }; };
    return [
      { label: `${p.name} goes out to it`, cost: 'It ought to be family', by: [a], risk: .2, beats: [`${p.name} takes a hammer, and then puts it down, and takes a pillow.`, `From the window you can see ${p.name} talking to it.`, 'It’s listening. You’d swear it was listening.'], act: hit => { done(); if (hit) return { title: p.name, text: `${p.name} waited too long. ${p.name} says it smiled. ${wound(g, p, some(g, 18, 36), 'saying goodbye', .4)}` }; p.mood = clamp(p.mood + 8); return { title: p.name, text: `It took ten minutes. ${p.name} came back in with a watch, and wound it, and put it on.` }; } },
      { label: `${q.name} does it, and ${p.name} doesn’t look`, by: [b, a], risk: .1, beats: [`${q.name} turns ${p.name} round by the shoulders, and goes out.`, `${p.name} looks at the wallpaper. ${p.name} counts the birds on it.`], act: hit => { done(); L.bond(g, p, q, 20); return hit ? `${q.name} did it. It wasn’t clean. ${wound(g, q, some(g, 12, 26), 'doing somebody a kindness', .2)}` : `${q.name} washed for a long time afterwards. ${p.name} asked if it had been quick, and ${q.name} said yes, it was very quick.`; } },
      { label: 'Leave it where it is', cost: 'It isn’t hurting anyone', act: () => { g.soft = { a, b, rel, gid, t: Math.round(g.t + DAY * (1 + R(g))) }; return `Nobody goes near it. ${p.name}’s put a chair by the window.`; } }
    ];
  },
  gate(g, _, { a, b, rel, gid }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY; const less = () => { const o = group(g, gid); if (o && --o.n < 2) cleared(g, o); };
    return [
      { label: `Talk ${p.name} in, quietly`, cost: 'It might listen to a quiet voice as well', by: [b, a], slow: true, beats: [`“${p.name},” says ${q.name}, from the step. “It’s getting cold.”`, `${p.name} doesn’t turn round.`, 'The washing line goes tight.'], act: () => { less(); if (R(g) < .62) { L.bond(g, p, q, 14); return `${p.name} put the plate down where it could reach, and said goodnight to it, and came in. ${q.name} went out later, with a pillow. Nobody’s mentioned it.`; } return `The knot went. ${wound(g, p, some(g, 24, 46), 'saying goodbye', .6)} It’s over, though. ${q.name} saw to it.`; } },
      { label: `${q.name} goes out and ends it`, by: [b], risk: .14, beats: [`${q.name} doesn’t say anything. ${q.name} picks up the spade.`, `${p.name} looks round.`], act: hit => { less(); L.bond(g, p, q, -34); p.mood = clamp(p.mood - 18); return `${hit ? wound(g, q, some(g, 10, 24), 'ending it', .15) + ' ' : ''}One go, with the flat of it. ${p.name} hasn’t shouted. ${p.name} just said “Thank you for that”, and went upstairs, and moved the bed against the door.`; } },
      { label: `Let ${p.name} finish`, cost: 'One last time', by: [a], risk: .3, beats: ['Everybody goes in. Everybody stands in the kitchen.', 'You can hear a spoon on a plate.', 'You can’t hear a spoon on a plate.'], act: hit => { less(); if (hit) return `It wasn’t hungry for rice. ${wound(g, p, some(g, 22, 42), 'saying goodbye', .7)}`; p.mood = clamp(p.mood + 16); return `${p.name} came in with the plate, and washed it, and dried it. “That’s done,” said ${p.name}. The washing line’s been put back up.`; } }
    ];
  },
  tins(g, _, { a, b }) {
    const [p, q] = two(g, a, b); if (!p) return ONLY;
    return [
      { label: 'Bring them in', cost: 'One more to feed', by: [a], slow: true, beats: [`${p.name} goes in on hands and knees, and is a long time in there.`, 'The candle goes out.', 'Two people come out. One of them’s got a hand up against the light.'], act: () => { const n = newcomer(g, 44); joins(g, n, p); p.mood = clamp(p.mood + 14); return { title: `That makes ${living(g).length}`, text: `“This is ${n.name},” says ${p.name}. “${n.name}’s been ever so patient.” ${n.name} hasn’t slept lying down since it started. ${n.name}’s asleep on the hall floor.` }; } },
      { label: 'Let it carry on', cost: '4 food, and nobody mentions it', off: g.stock.food < 4, act: () => { spend(g, 'food', 4); p.mood = clamp(p.mood + 8); if (q) L.bond(g, p, q, 12); g.lodger = { a, t: Math.round(g.t + DAY * (2 + R(g) * 3)) }; return `Four tins by the back door, in a carrier bag. ${p.name} looked at it for a while, and then looked at everybody else.`; } },
      { label: 'It stops today', act: () => { p.mood = clamp(p.mood - 16); if (q) L.bond(g, p, q, -14); return `${p.name} put two tins back on the shelf. They were warm, from the pocket. “They’ll think I forgot,” said ${p.name}.`; } }
    ];
  },
  lead(g, _, { a, b }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY; const wins = (w, l, t) => { w.mood = clamp(w.mood + 13); l.mood = clamp(l.mood - 9); return t; }, for_ = (x, y) => home(g).filter(o => o !== x && o !== y).reduce((s, o) => s + Math.sign(L.tie(g, x, o) - L.tie(g, y, o) + R(g) * 16 - 8), 0);
    return [
      { label: 'Vote on it', by: [a, b], slow: true, beats: ['Bits of a gas bill, folded in four, in the big saucepan.', 'Somebody’s written a name and crossed it out and written it again.', 'They count it twice.'], act: () => { const s = for_(p, q), [w, l] = s >= 0 ? [p, q] : [q, p]; lift(g, 5); return wins(w, l, `${w.name}. By ${Math.abs(s) < 2 ? 'one' : 'a mile'}. ${l.name} shook hands, and it was nearly all right. ${w.name} sat down in the chair, very carefully, as if it might be hot.`); } },
      { label: `${p.name}’s got a point`, act: () => wins(p, q, `${p.name} didn’t expect that, and had nothing else ready to say. ${q.name} finished eating, standing up, by the window.`) },
      { label: `${q.name}’s right`, act: () => { L.bond(g, p, q, -10); return wins(q, p, `“Fine,” said ${p.name}. It was the sort of fine you can hear through a wall.`); } },
      { label: 'Nobody’s in charge, and we all wash up', act: () => { L.bond(g, p, q, 8); lift(g, 2); return 'Somebody laughed. It wasn’t that funny. The chair’s been put out in the hall with coats on it.'; } }
    ];
  },
  cry(g, _, { a, b }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY;
    return [
      { label: `${p.name} and ${q.name} go`, cost: 'Two streets, in the dark', by: [a, b], risk: risk_(hold(g, .34, true) + .04), beats: ['They go without a torch.', 'It’s coming from under a car.', 'It’s stopped.'], act: hit => { const t = hit ? ` ${wound(g, R(g) < .5 ? p : q, some(g, 16, 38), 'helping a stranger', .15)}` : '', x = R(g); L.bond(g, p, q, 10); if (x < .58) { const n = newcomer(g, 42); joins(g, n, p); return { title: `That makes ${living(g).length}`, text: `${n.name} had been under there since it got light, saying ${n.name}’s own name, so as not to forget it.${t} They’re all home. ${n.name} is still saying it, but quieter.` }; } if (x < .8) { g.stock.medicine += 2; return { title: 'It was a phone', text: `Somebody’s phone, in somebody’s coat. An old message, playing round and round till the battery went. It was a child, asking when Dad was coming.${t} There were some pills in the other pocket. They brought them home, and they brought the phone.` }; } lift(g, -4); return { title: 'Too late', text: `They were about a minute late. It might have been less than a minute.${t} ${q.name}’s brought back a shoe, and can’t say why.` }; } },
      { label: 'Bang a pan, so they know which way to run', cost: 'They won’t be the only ones who hear', by: [a], slow: true, beats: ['Three bangs. Then a gap. Then three.', 'The voice has stopped.', 'There’s somebody running. There’s a lot of somebodies running, and one of them’s in front.'], act: () => { stir(g, g.base.x, g.base.y, .22); if (R(g) < .55) { const n = newcomer(g, 48); joins(g, n, p); return { title: `That makes ${living(g).length}`, text: `${n.name} came over the wall without touching it, and lay on the kitchen floor, and said “thank you” to the ceiling about forty times. The rest of them are still coming.` }; } return `Nobody came. Nobody you’d want. They’re coming down the road now, looking for the pan.`; } },
      { label: 'Shut the window', act: () => { lift(g, -7); return 'It stopped at ten to eleven. Everybody heard it stop.'; } }
    ];
  },
  latch(g, _, { a, b, name }) {
    const [p, q] = two(g, a, b); if (!p || !q) return ONLY;
    return [
      { label: `${q.name} sits up with ${p.name}`, act: () => { L.bond(g, p, q, 20); p.mood = clamp(p.mood + 10); p.tired = clamp(p.tired + 14); q.tired = clamp(q.tired + 14); return `Bottom stair, one blanket, till it got light. The bolt stayed on. ${p.name} kept a hand on it the whole time, and told ${q.name} what ${name} takes in tea.`; } },
      { label: 'Put a light in the window instead', cost: `${name} could see that from the end of the road. So could anybody`, act: () => { g.light = true; p.mood = clamp(p.mood + 15); return `${p.name} polished the glass first. “There,” said ${p.name}. The bolt’s been on every night since.`; } },
      { label: 'Say nothing', cost: 'It’s only a bolt', risk: .4, by: [a, b], beats: [`${p.name} comes down at two, in socks.`, 'The bolt goes back.', 'About four, something comes up the path.'], act: hit => { if (hit) return `It wasn’t ${name}. ${hurt(g, null, 'when they got in')} They got it back out through the door between them. ${p.name} did the bolt.`; p.mood = clamp(p.mood + 4); return `It was a fox. It had a look at everybody, and went. ${p.name}’s stopped doing it. It’s hard to say why a fox would do it.`; } }
    ];
  },
  toll(g) {
    const n = home(g).filter(p => p.hp > 35).length;
    return [
      { label: 'Pay him', cost: '8 food', off: g.stock.food < 8, act: () => { spend(g, 'food', 8); lift(g, -5); g.toll = { paid: true, t: Math.round(g.t + DAY * (5 + R(g) * 3)) }; return 'He counted them. He said thank you. He wiped his feet on the way out, though he’d never come in.'; } },
      { label: 'Show him how many of us there are', cost: `${n} of us, at the windows`, risk: risk_(.62 - .085 * n, .06), beats: ['Curtains. One window, then another.', 'Somebody’s holding a frying pan like they mean it.', 'He’s counting.'], act: hit => { if (hit) return `He counted, and he smiled, and one of the bats came through the glass. ${hurt(g, null, 'fighting for the house')} They took what was nearest the door.${(() => { const k = Math.min(6, Math.floor(g.stock.food * .3)); spend(g, 'food', k); return k ? ` ${k} food.` : ''; })()}`; lift(g, 9); g.toll = null; return 'He counted as far as the top floor, and wished everybody a good evening. He meant it. They’ve gone to be amazed at somebody else.'; } },
      { label: 'Say no, and bolt the door', cost: 'He knows where we live', act: () => { g.toll = { t: Math.round(g.t + H * (20 + R(g) * 30)) }; return '“That’s a shame,” he said. You could hear him write something down.'; } }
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
  if (g.lodger && g.t >= g.lodger.t && h >= 7 && h < 11) { const p = P(g, g.lodger.a); g.lodger = null; g.stock.fuel += 5; g.stock.ammo += 4; note(g, 'Something left in the third garage along: 5 fuel and 4 ammunition.', 'find'); L.post(g, { kind: 'news', title: 'The third garage along', text: `It’s empty, and it’s been swept. The candle’s been put out properly, with a saucer. By the door there’s a petrol can and a box of shells, with a label on, and the label says “${p && !p.dead ? p.name : 'For the soup'}”.`, art: 'shed', who: p && !p.dead ? [p.id] : [], sound: 'good', bag: { fuel: 5, ammo: 4 } }); return true; }
  if (g.toll && g.t >= g.toll.t && h >= 7) { const t = g.toll; g.toll = null; if (t.paid) { if (g.stock.food >= 8 && h < 19 && home(g).length > 1) { demand(g, 'toll', null, {}); return true; } return false; }
    const k = ['food', 'water', 'materials'].filter(k => g.stock[k] >= 4).slice(0, 2), bag = Object.fromEntries(k.map(k => [k, Math.ceil(g.stock[k] * .25)])); for (const x of k) spend(g, x, bag[x]); g.boards = Math.max(0, g.boards - 4); L.post(g, { kind: 'news', title: 'He came back', text: `Nobody heard them. The back window’s out, and so is a quarter of the ${k.length ? k.map(k => ({ food: 'food', water: 'water', materials: 'wood' }[k])).join(' and ') : 'crockery'}. There’s a receipt on the table, made out properly, with the date on.`, art: 'pantry', who: [], sound: 'glass' }); note(g, 'The man in the clean coat came back.', 'hurt'); return true; }
  if (g.refused && g.t >= g.refused.t && h >= 8 && h < 20 && (g.dead || []).some(q => q.told && Math.hypot(q.x - g.base.x, q.y - g.base.y) < 320)) { const r = g.refused, w = home(g).filter(p => !asleep(g, p) && !p.shut)[0]; g.refused = null; if (!w) return false; lift(g, -5); L.post(g, { kind: 'news', title: 'One of them’s got a bag', text: `${w.name} saw it first. It’s going along the end of the road with the others, and it’s still dragging ${r.bag}. “I’m ${r.name},” it said, last time. “I can hear you breathing.”`, art: 'lurk', who: [w.id], sound: 'groan', ok: 'Come away from the window' }); return true; }
  return false;
}
/* What it did to somebody, in words. Never a number, and never the same twice running */
const HARM = {
  open: ['{a} got an arm up in time. The arm’s open to the elbow.', 'One of them had {a} by the hair. {a} left some of it behind, and a lot of blood.', '{a} went down under two of them. It took too long to get them off.', '{a}’s holding one hand in the other, very tightly, and won’t let anybody see.', 'It got {a} across the back, right through the coat.'],
  cut: ['Nails, not teeth. {a} keeps saying it. Nails, not teeth.', '{a}’s bleeding down the back of one leg, and hadn’t noticed.', 'There’s blood all down {a}’s neck. Most of it’s {a}’s.', '{a}’s bleeding, and swearing, and still going.'],
  blunt: ['{a} hit the kerb face first, and got up again, and spat out a tooth.', 'One of them landed on {a} with its whole weight. {a} can’t lift that arm.', '{a} got thrown into a wall, and there’s something wrong with how {a}’s breathing.'],
  shaken: ['{a}’s coat is in two halves. {a} isn’t.', '{a} got dragged ten feet and kicked free. {a}’s hands won’t stop shaking.', 'It had {a} by the throat. There’s a mark. {a} keeps touching it.'],
  again: ['It’s the same side {a} was already hurt on. {a} isn’t making any noise about it, which is worse.', '{a} was hurt before this. {a} can’t stand up straight now.'],
  reopened: ['{a}’s bandage has come off, and what was under it has opened again.', 'It’s nothing new. It’s {a}’s old one, come open.'],
  glass: ['{a} put a hand through a window getting clear. The glass is still in it.', '{a} came off a wall onto railings. It missed everything that matters. It didn’t miss {a}.'],
  drop: ['{a} came down badly. {a} says it isn’t broken. It’s the wrong shape.', 'Something heavy came down on {a}. It took all of them to shift it.', '{a} missed a step in the dark, and found all the others.']
};
export const harm = (g, p, n, had, teeth) => { const bad = n > 24, k = had ? bad ? 'again' : 'reopened' : p.wound ? !teeth ? 'glass' : bad ? 'open' : 'cut' : !teeth ? 'drop' : bad ? 'blunt' : 'shaken'; g.hurts = p.id; return fill(next(g, 'harm' + k, HARM[k]), p); };
export const LAST = { siege: ['{a} was the last one to let go. {a} didn’t make it.', '{a} held it by {a}’s own weight till somebody else got there. {a} didn’t make it.'], road: ['{a} told the others to keep going. They did. {a} didn’t make it.', '{a} went back for a dropped bag. {a} didn’t make it.', 'There was a second where it looked as if {a} had got through. {a} didn’t make it.'], home: ['{a} got between it and everybody else. {a} didn’t make it.', '{a} was nearest. That’s all it was. {a} didn’t make it.'] };
export const last = (g, p, how, r) => fill(next(g, 'last' + (r ? 'r' : /barricade|door/.test(how) ? 's' : 'h'), LAST[r ? 'road' : /barricade|door/.test(how) ? 'siege' : 'home']), p);
