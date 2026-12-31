// What's chosen takes time to do, and nobody knows how it went until it's done. This is the bit in between: what's said while they're
// doing it (DO), the few black screens before you find out (BLACK), the moment it goes wrong and somebody has to choose (SNAG), and the longer
// stories at home (HOME). No screen in here.
import { fits, on as roadon, told, true_ } from '../place.js';
import { snap } from '../streets.js';
import { R, asleep, back, choose, dark, day, demand, fight, here, hold, home, hour, hurt, list, living, lose, member, note, options, pick, press, sentence, sneak, spend, take, tick } from './sim.js';
import { TOUGH, able, behind, called, held, on as onwall, solid, wall, world } from './hold.js';
import { go, group, gone as cleared, stir } from './dead.js';
import { FAMILY, OUTSIDE, He, he, him, himself, his, His, put, seems, stranger } from './people.js';
import { bosses } from './others.js';
import { S as say, THROWN, hidden, off, thin } from './trouble.js';
import * as S from './strays.js';
import * as L from './lives.js';
import * as T from './town.js';
import * as N from './nerve.js';
import { mark } from './morale.js';
import { TALES } from './tales.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), risk_ = (v, a = .02, b = .85) => Math.max(a, Math.min(b, v));
const P = (g, id) => g.people.find(p => p.id === id), fill = (t, a, b, x = {}) => put(t, { a: a || 'Somebody', b: b || 'somebody', ...x });
// The next one along, so nothing's heard twice until everything's been heard once
const next = (g, key, list, f = []) => told(g, key, list, f, R);

/* ---- While they're doing it. {a} is whoever's in front and {b} is whoever's with them. {Who} is all of them, or the name of the one there is, and
   from then on {They} {they} {them} {their} {theyre} is 'they' or 'she', with {go|goes} for the two ways the verb can be. A whole entry, or one line of it,
   can be kept for where it's true, ['road two', …]. `facts` has the words for that, on top of the ones for the place itself (`here` in sim.js) */
const SHOTS = [
  ['two !indoors', ['{a} loads, and checks the safety’s off.', '“Wait till they’re closer,” says {b}.', 'Then {a} starts firing.']],
  ['alone !indoors', ['{a} loads, and checks the safety’s off.', '{a.He} waits till they’re closer.', 'Then {a.he} starts firing.']],
  ['!indoors', ['{a} kneels down and takes aim.', '{a.He} breathes out slowly and picks the nearest one.', ['road', 'The first shot echoes all the way down the street.'], ['!road', 'The first shot’s very loud.']]],
  ['indoors', ['{a} loads, and checks the safety’s off.', '{a.He} stands in the doorway and picks the nearest one.', 'The noise is much worse indoors.']]
], WINDOW = [['{a} opens a window at the front and rests the gun on the sill.', '{a.He} breathes out slowly and picks the nearest one.', 'The first shot echoes all the way down the street.']], STILL = [
  [['dark', '{Who} {put|puts} the lamps out and {lie|lies} down on the floor.'], ['!dark', '{Who} {get|gets} down on the floor, away from the windows.'], 'The door handle goes down, and comes up again.', ['two', '{a} puts a hand over {b}’s mouth.'], ['alone', '{a.He} holds {a.his} breath.']],
  ['{Who} can hear them going round the outside of the house.', 'One of them has stopped at the kitchen window.']
], BRACE = [['{Who} {push|pushes} both tables up against the door, and then everything else {they} can lift.', 'The door’s still moving, a bit at a time.', 'Fingers come in through the letterbox.']], OUT = [
  ['two', ['“Stay near the door,” says {a}. “If it goes wrong, get straight back in.”', '{a} goes out first.', ['mob', 'Two of them turn round straight away.'], ['!mob', 'The nearest one turns round straight away.']]],
  ['two', ['{a} opens the door a few inches and looks out.', '{a} and {b} go down the steps together, with whatever they could find.', 'The dead have heard the door.']],
  ['alone', ['{a} opens the front door and leaves it open behind {a.him}.', ['mob', 'Two of them turn round straight away.'], ['!mob', 'The nearest one turns round straight away.']]]
];
const DO = {
  crowd: {
    'Go round': [
      ['leaving homes', ['{Who} {shut|shuts} the front door again without making any noise.', '{They} {go|goes} out at the back instead, and along behind the houses.']],
      ['leaving !homes', ['{Who} {shut|shuts} the front door again without making any noise.', '{They} {go|goes} out at the back instead, and {keep|keeps} the house between {them} and the dead.']],
      ['!leaving', ['{Who} {back|backs} away without taking {their} eyes off the crowd.', 'It takes a while to get back to the last turning.']],
      ['!leaving', ['{Who} {walk|walks} backwards until {theyre} a good way off.', ['two', '{a} looks down the next turning, and waves {b} on.'], ['alone', '{a.He} looks down the next turning before {a.he} goes any further.']]]
    ],
    'Push through': [
      ['two', ['“Don’t stop,” says {a}. “Whatever happens, don’t stop.”', 'They run at the thinnest part. There are hands on every side.', '{b} goes over, and gets up again.']],
      ['two', ['{a} picks out the widest gap and goes for it, with {b} right behind {a.him}.', 'It’s closing.', ['bags', 'Something gets hold of {b}’s bag.'], ['!bags', 'Something gets hold of {b}’s sleeve.']]],
      ['alone', ['{a} picks out the widest gap and runs at it.', 'It’s closing.', ['bags', 'Something gets hold of {a.his} bag.'], ['!bags', 'Something gets hold of {a.his} sleeve.']]],
      ['alone', ['{a} runs at the thinnest part. There are hands on every side.', '{a.He} goes over, and gets up again.']]
    ],
    'Slip past|back door': [
      ['leaving', ['{Who} {go|goes} through the kitchen to the back door.', 'It sticks. {a} has to lift it a bit so it doesn’t scrape on the step.', '{They} can hear the dead round at the front.']],
      ['nearly homes', ['{Who} {go|goes} along behind the houses, and {count|counts} them, to be sure of getting the right one.', '{They} can hear the dead round at the front.', ['two', '{a} climbs up on the back wall and has a look.'], ['alone', '{a.He} climbs up on the back wall and has a look.']]],
      ['nearly !homes', ['{Who} {go|goes} a long way out to the side, and {come|comes} back to the house from behind.', '{They} can hear the dead round at the front.', ['two', '{a} goes first, and tries the back door.'], ['alone', '{a.He} tries the back door.']]],
      ['!leaving !nearly', ['{Who} {take|takes} {their} shoes off so {they} won’t be heard.', ['two street', 'They go along the wall one at a time, keeping close to it.'], ['two !street', 'They go one at a time, and keep low.'], ['alone street', '{a.He} goes along the wall, keeping close to it.'], ['alone !street', '{a.He} goes a few steps at a time, and keeps low.'], 'The nearest one’s about six feet away, with its back to {them}.']],
      ['!leaving !nearly two', ['{a} goes first, keeping low.', '{b}’s sleeve brushes against one of them.', 'It starts to turn round.']],
      ['!leaving !nearly alone', ['{a} keeps low, and goes past them a few steps at a time.', '{a.His} sleeve brushes against one of them.', 'It starts to turn round.']],
      ['!leaving !nearly grass', ['{Who} {go|goes} round them on the grass, where nothing can hear {their} feet.', 'There’s nothing to get behind. If one of them looks round, it’ll see {them}.', ['three', '{b} treads on a stick, and they all stop.'], ['two !three', '{b} treads on a stick, and they both stop.'], ['alone', '{a.He} treads on a stick, and stops.']]]
    ],
    'Throw': [
      ['{a} picks up a {thing}.', ['road', '{a.He} throws it as far down the road as it’ll go.'], ['!road', '{a.He} throws it as far as it’ll go.'], 'It takes a second or two to land.'],
      ['two', ['{a} looks round for something that’ll make a noise when it lands.', '“Here,” says {b}, and hands {a.him} a {thing}.', '{a} throws it over the top of them, as hard as {a.he} can.']],
      ['alone', ['{a} looks round for something that’ll make a noise when it lands.', 'There’s a {thing} on the ground.', '{a.He} throws it over the top of them, as hard as {a.he} can.']]
    ],
    'Wait': [
      ['{Who} {get|gets} down {hide} and {wait|waits}.', '{Their} legs go numb. {They} {don’t|doesn’t} dare move.', 'Something’s dragging itself along, a few feet away.'],
      ['two', ['They sit down {hide}.', '{a} watches the crowd, and {b} watches the way they came.', 'Some of them have started to move, and then they stop again.']],
      ['alone', ['{a} sits down {hide}.', '{a.He} can see most of them from there.', 'Some of them have started to move, and then they stop again.']]
    ],
    'Take them on': [
      ['two', ['“All at once,” says {a}. “On three.”', 'They come in from the side and get the first few before the rest notice.', 'Then the others turn round, and it’s hand to hand.']],
      ['two lots', ['{a} whistles, and three of them come over to see what it was.', '{a} and {b} kill those first.', 'The rest are coming now.']],
      ['alone', ['{a} comes up behind the nearest one and hits it as hard as {a.he} can.', 'The rest of them have turned round.', '{a.He} keeps moving, so they can’t all get to {a.him} at once.']]
    ],
    'Run for it': [
      ['two', ['“Now,” says {a}, and they run.', 'They go straight past the front of the crowd. All the dead have turned round.', '{b} has dropped back a bit.']],
      ['alone', ['{a} runs.', '{a.He} goes straight past the front of the crowd. All the dead have turned round.', '{a.He} can hear them coming after {a.him}.']]
    ],
    'Shoot': SHOTS
  },
  chased: {
    'Stand': [
      ['two', ['{a} stops. “We can’t outrun them. We’ll have to fight.”', ['street', '“Backs to the wall,” says {b}. “Stay together.”'], ['!street', '“Stay together,” says {b}.'], 'The first one reaches them, and the others are right behind it.']],
      ['two', ['{a} and {b} turn round and wait for them.', 'The quickest one’s well ahead of the rest. {a} hits it, and it goes down.', 'Now the others have got there.']],
      ['alone', ['{a} can’t outrun them, and stops.', ['street', '{a.He} gets {a.his} back against a wall.'], ['!street', '{a.He} turns round to face them.'], 'The first one reaches {a.him}, and the others are right behind it.']]
    ],
    'Lose them': [
      ['street', ['{Who} {turn|turns} left, then left again, and {come|comes} to a locked gate.', '{They} {climb|climbs} over it.', '{They} can hear the dead coming down the alley behind {them}.']],
      ['street homes', ['{Who} {run|runs} in through an open front door and straight through the house.', 'The kitchen door’s locked. {a} goes through the drawers, looking for the key.', 'The dead are in the hall now.']],
      ['grass', ['{Who} {leave|leaves} the path and {run|runs} across the grass.', '{They} {get|gets} down behind some bushes.', 'The dead are coming across the grass. One of them has stopped a few yards away.']],
      ['!grass', ['{Who} {turn|turns} off, and then {turn|turns} off again.', '{They} {get|gets} over a fence and {lie|lies} down on the other side of it.', 'The dead have stopped on the other side. They’re moving up and down it.']]
    ],
    'Shoot': SHOTS
  },
  block: {
    'Go round': [
      ['!haul', ['{Who} {go|goes} back the way {they} came, as far as the last turning.', ['two', '{a} looks round the corner before anybody goes any further.'], ['alone', '{a.He} looks round the corner before {a.he} goes any further.']]],
      ['haul', ['{Who} {have|has} to go back the way {they} came, and round.', 'It’s heavy, and {they} {keep|keeps} having to stop and put it down.']]
    ],
    'Push': [
      ['parked', ['{a} climbs up on a bonnet to look for a way through.', 'There’s a gap along the side, just wide enough to go through sideways.', 'Half way along, something moves on the other side of the glass.']],
      ['gap', ['{Who} {go|goes} in sideways, with one hand on the side of the bus.', ['dark', 'It’s too dark to see where {theyre} putting {their} feet.'], ['!dark', 'There’s broken glass on the ground, and it crunches.'], 'Something’s moving about on the lower deck.']],
      ['!gap !parked', ['{a} walks along the side of the bus, looking for a way past.', 'There’s a gap at the end of it, just wide enough to go through sideways.', 'Something starts banging on the inside of the window.']]
    ]
  },
  van: { 'Go through': [
    ['two', ['{a} keeps watch while {b} climbs into the back.', ['boxes', 'Most of the boxes are taped up, and {b.he} has to cut them open one at a time.'], ['!boxes', 'It’s all strapped in, and it takes {b.him} a while to get it loose.'], '“How much longer?” says {a}.']],
    ['alone', ['{a} climbs into the back.', ['boxes', 'Most of the boxes are taped up, and {a.he} has to cut them open one at a time.'], ['!boxes', 'It’s all strapped in, and it takes {a.him} a while to get it loose.'], '{a.He} keeps stopping to listen.']]
  ] },
  fall: { 'Rest': [
    ['two', ['{a} sits down on the ground. “Just give me a minute.”', '{b} ties a scarf round it, as tight as it’ll go.', '{b.He} keeps looking round.']],
    ['alone', ['{a} sits down on the ground and ties a scarf round it, as tight as it’ll go.', '{a.He} keeps looking round.']]
  ] },
  shout: { 'Get them out': [
    ['two', ['“Stay by the window!” shouts {a}. “We’re coming up!”', ['none', 'The front door’s open, and there’s something moving on the stairs.'], ['one', 'The one at the front door has turned round.'], ['many', 'The ones at the front door have turned round.'], ['none', '{a} goes up first. It’s heard {a.him}, and it’s coming down.'], ['one', '{a} and {b} go for it from both sides.'], ['many', '{b} hits the first one. The rest are all trying to get at {a}.'], 'The shouting upstairs has stopped.']],
    ['alone', ['“Stay by the window!” shouts {a}. “I’m coming up!”', ['none', 'The front door’s open, and there’s something moving on the stairs.'], ['one', 'The one at the front door has turned round.'], ['many', 'The ones at the front door have turned round.'], ['none', '{a} goes up. It’s heard {a.him}, and it’s coming down.'], ['one', '{a.He} hits it, and it keeps coming.'], ['many', '{a.He} hits the first one. The rest are all trying to get at {a.him}.'], 'The shouting upstairs has stopped.']]
  ] },
  people: { 'Take what': [
    ['{a} steps out in front of them and tells them to stop.', ['pram', '“Leave the pushchair and go,” says {a}. “Nobody has to get hurt.”'], ['!pram', '“Put down whatever you’ve got, and go,” says {a}. “Nobody has to get hurt.”'], 'One of them has got a hand behind their back.']
  ] },
  dusk: {
    'Keep going': [
      ['built', ['It’s too dark to see much of the pavement. {Who} {feel|feels} {their} way along the wall.', '{a} counts the turnings.', 'Every so often {they} {stop|stops} and {listen|listens}.']],
      ['It’s too dark to see much. {Who} {go|goes} slowly, and {keep|keeps} stopping to listen.', ['two', '{b} has hold of the back of {a}’s coat.'], ['alone', '{a.He} walks into something, and stands still for a minute.'], '{a} thinks this is the right way.']
    ]
  },
  banging: { 'Draw': [
    ['{a} stops where they can all see {a.him} and gets the saucepan out.', '{a.He} starts banging.', 'The nearest ones have turned round, and the rest are turning after them.', 'All of them are coming. {a} keeps banging, and walks backwards.'],
    ['gardens', ['{a} climbs up on a garden wall, where they can all see {a.him}.', '{a.He} bangs on the saucepan and shouts.', 'It takes them a few seconds. Then every one of them turns round.', '{a.He} waits until they’re close, and gets down off the wall.']],
    ['built', ['{a} waits round the corner for a minute, to get {a.his} breath back.', '{a.He} steps out and starts banging.', 'They’re coming now, all of them.', '{a.He} looks round to check {a.he} can still get out the other way.']]
  ] },
  outside: {
    'Throw': [[['jar', '{a} gets a jar of pickled onions off the kitchen shelf.'], ['!jar', '{a} finds an empty wine bottle under the sink.'], ['upstairs', '{a.He} opens the top window and leans out.'], ['!upstairs', '{a.He} opens the window as far as it’ll go.'], '{a.He} throws it as far as {a.he} can.']],
    'Go out': OUT, 'Shoot': WINDOW
  },
  siege: {
    'Fight them over': [
      ['cars two', ['They climb up on the bonnets with whatever they’ve got.', '{a} leans out over the top and starts hitting.', 'One of them gets hold of {a.his} sleeve and won’t let go.']],
      ['timber two', ['{a} goes up the ladder first.', '“Mind your hands,” says {a}. “They’ll grab anything.”', '{b} hits one, and another climbs up over it.', ['lots', 'They’re three deep against the boards.']]],
      ['timber|cars alone', ['{a} climbs up to where {a.he} can lean over.', '{a.He} hits one, and another climbs up over it.', 'One of them gets hold of {a.his} sleeve and won’t let go.']],
      ['bins', ['{Who} {lean|leans} over the top and {start|starts} hitting.', 'It isn’t very high, and the dead can reach over it as well.', 'One of them gets hold of {a}’s sleeve and won’t let go.']],
      ['{a} has got a length of pipe, and keeps jabbing it through the gap.', 'It takes four or five goes to stop each one.', 'The whole barricade’s shaking.']
    ],
    'Shore': [
      ['two', ['{b} holds the boards while {a} hammers.', 'The nails keep bending.', 'A hand comes through and gets hold of the hammer.']],
      ['alone', ['{a} holds the board up with {a.his} shoulder and hammers.', 'The nails keep bending.', 'A hand comes through and gets hold of the hammer.']],
      ['two', ['{a} and {b} drag out whatever they can find in the house.', 'They push it up against the bad part and lean on it.', 'It’s still moving, but not as much as before.']]
    ],
    'Burn': [
      [['two', '“Get back,” says {a}. “Further than that.”'], '{a} pours the petrol over the top and tries not to breathe it in.', '{a.He} lights a rag and drops it over the side.'],
      ['{a} fills three wine bottles from the can.', '{a.He} throws the first one, and it goes out.', 'The second one doesn’t.']
    ],
    'Go round': [
      ['{a} and {b} go over the garden walls, two doors down.', 'They come out behind the last of them. None of them have looked round.', '{a} counts to three on one hand.'],
      ['{a} and {b} climb out of a back window and run round the block.', 'It’s further than they thought.', 'They can see the backs of them now, all pushing the same way.']
    ],
    'Hold it shut': [
      ['two', ['{a} leans on it as hard as {a.he} can.', ['three', 'The others join in.'], ['!three', '{b} joins in.'], 'An arm comes through the gap, up to the elbow.', '“Push!” shouts {a}. “Keep pushing!”']],
      ['two', ['They wait on the inside with whatever they could find.', '{a} and {b} take the middle, where it’s weakest.', 'The whole barricade shifts about a foot.']],
      ['two timber', ['They’ve all got their backs to it, and their feet are slipping.', 'A plank breaks. {b} gets a shoulder against the hole.']],
      ['alone', ['{a} gets {a.his} back against it, and {a.his} feet are slipping.', 'An arm comes through the gap, up to the elbow.', '{a.He} keeps pushing.']]
    ],
    'Hold the door': [
      ['{Who} {drag|drags} a table in front of the door.', ['two', '{a} gets behind it and pushes.'], ['alone', '{a.He} gets behind it and pushes.'], 'The door opens six inches, and something gets an arm through.'],
      ['The screws are coming out of the hinges.', ['two', '{b} has a shoulder against the door.'], '{a} stands behind it with a hammer.']
    ],
    'Keep quiet': [
      ['{Who} {sit|sits} down with {their} {backs|back} against it.', '{They} can feel it move every time something leans on the other side.', '{a} needs to cough, and holds it in.'],
      ['{Who} {stand|stands} still, and {breathe|breathes} as quietly as {they} can.', ['timber', 'One of the planks starts to creak.'], ['!timber', 'Something’s scraping along the other side of it.']]
    ],
    'Brace': BRACE, 'Keep still': STILL, 'Shoot': SHOTS
  },
  through: {
    'Fight': [
      ['two', ['“Don’t let them spread out!” shouts {a}.', 'They’re coming over the top of each other to get in.', '{a} hits the first one, and the second one’s already there.']],
      ['two', ['{a} stands in the gap with a spade.', '{b} is right behind {a.him}, pulling them off the pile.', 'There’s no room to swing anything.']],
      ['alone', ['{a} stands in the gap with a spade.', 'They’re coming over the top of each other to get in.', '{a.He} hits the first one, and the second one’s already there.']]
    ],
    'Push': [
      ['{a} gets the handbrake off, and {b} gets behind it.', '“Push!”', 'It rolls about a foot, and stops.'],
      ['There’s a car parked twenty feet back, and it’s facing the wrong way.', 'They put their shoulders to it.', 'One of the dead is round the front of it already.']
    ],
    'Set fire': [['{a} kicks the can over and lets it run into the gap.', 'It takes three matches.', ['close', 'You can feel the heat from the front door.'], ['!close', 'You can see the smoke from the front door.']]]
  },
  caught: {
    'Fight': [
      ['two', ['All they’ve got is the hammers they were working with.', '“Get in close and stay together,” shouts {a}.', 'They back up against the barricade as the first ones get to them.']],
      ['alone', ['All {a}’s got is the hammer {a.he} was working with.', '{a.He} backs up against the barricade as the first one gets to {a.him}.']]
    ],
    'Drop it': [
      ['two', ['“Leave the tools,” shouts {a}. “Run!”', 'It’s {far} to the door.', '{b} looks back to see how close they are.']],
      ['alone', ['{a} drops the hammer and runs.', 'It’s {far} to the door.', '{a.He} looks back to see how close they are.']]
    ],
    'Shoot': SHOTS
  },
  shutin: {
    'Hunt': [[['three', 'They split up and work down both sides of the street.'], ['two !three', '{a} takes one side of the street, and {b} takes the other.'], ['alone', '{a} goes down one side of the street and back up the other.'], ['gardens', '{They} {look|looks} in the front gardens, and under the cars.'], ['!gardens', '{They} {look|looks} in all the doorways, and behind the bins.'], ['two', '“Over there,” says {a}, quietly.'], ['alone', 'There’s something moving, a few doors up.']]],
    'Open up': [['{a} has found an old handbell to lead them out with.', '{Who} {pull|pulls} the barricade open, just wide enough.', '{a} walks out backwards, ringing the bell.']], 'Shoot': SHOTS
  },
  found: {
    '^Get ': [[['three', '{a} holds the door shut until the others get there.'], ['!three', '{a} holds the door shut until {b} gets there.'], ['three', 'They’ve brought whatever they could find.'], ['!three', '{b.He}’s brought whatever {b.he} could find.'], '“Ready?” says {a}.']],
    '': [
      [['two', '{a} goes first, and {b} stays right behind {a.him}.'], ['alone', '{a} picks up a chair, and keeps it in front of {a.him}.'], ['dark', 'There’s only the one torch.'], ['!dark', 'The curtains are shut, and it’s hard to see.'], ['many', 'There isn’t room for more than one person at a time.'], ['!many', 'It’s got hold of {a}’s sleeve.']],
      [['many', '{a} shuts the front door, so none of them can get out into the street.'], ['!many', '{a} shuts the front door, so it can’t get out into the street.'], 'Something gets knocked over, and glass breaks.', ['two', '“Mind out,” shouts {b}. “Behind you!”'], ['alone', '{a.He} trips over a chair, and gets up again.']]
    ]
  },
  locked: { 'Break': [[['house', '{a} kicks at the front door, just under the lock.'], ['!house', '{a} kicks at the doors, and one of the handles starts to come away.'], 'It’s making a lot of noise.'], ['two', ['{a} and {b} put their shoulders to it.', 'It gives an inch or so each time, and it’s making a lot of noise.']]], 'Find': [['{Who} {go|goes} round the back, and {try|tries} everything that opens.', 'It’s ten minutes before {they} {find|finds} anything that gives.']] },
  inside: {
    'Clear': [['{a} knocks on the door frame, to draw them out.', ['shelves', 'The first one comes round the end of the shelves.'], ['!shelves', 'The first one comes out of the back room.'], ['two', '“Here they come,” says {b}.']]],
    'Grab': [[['shelves', '{a} goes in fast and starts filling a bag from the nearest shelf.'], ['!shelves', '{a} goes in fast and fills a bag with whatever’s nearest the door.'], 'Something moves, further in.']], 'Shoot': SHOTS
  },
  door: { 'Brace': BRACE, 'Keep still': STILL, 'Go out': OUT, 'Shoot': SHOTS },
  turning: { 'sits with': [[['!shut', '{b} sits down next to the bed and starts to read to {a.him}.'], ['shut', '{b} sits down on the floor outside the door and starts to read to {a.him}.'], ['!shut', '{a}’s breathing gets slower, and then it stops.'], ['shut', '{a} stops answering.'], '{b} carries on reading for a while.']] },
  turned: { 'Finish': [
    ['shut', ['{b} stands outside the door with a hammer.', '{b.He} says {a}’s name through the door, to be sure. Nothing says anything back.']],
    ['!shut', ['{b} finds a hammer in the kitchen drawer.', '{b.He} says {a}’s name, to be sure. {a} looks round, but doesn’t say anything.']]
  ] }
};
const ANY = [['It takes a few minutes.']];

/* ---- A black screen, and a button that shows you. George: "A lot of these cliffhangers are just weak. Don't force them where they don't fit." So these are the only ones there are. Each belongs to one scene, where there's something nobody can see yet and somebody's there to wonder about it. Everything else just says what happened. An option can bring its own (`cut`), on the same terms */
const BLACK = {
  grabbed: [[/goes back$/, 'There’s somebody running.', 'Listen']],
  hall: [[/goes in after it$|^Shut the door/, 'It’s gone quiet upstairs.', 'Go up', 'climbed'], [/goes in after it$|^Shut the door/, 'It’s gone quiet in there.', 'Go in']],
  under: [[/goes back/, 'The front door opens, and somebody gets pulled in.', 'See who it is']],
  banging: [[/^Draw/, 'The banging’s stopped.', 'Listen']],
  return: [[/./, 'There’s somebody moving on the other side of the barricade.', 'Look', 'walls'], [/./, 'There’s somebody moving on the other side of the door.', 'Look']],
  face: [[/goes out to/, 'Somebody’s drawn the curtain.', 'Open the curtain']],
  cry: [[/ go$/, 'Somebody’s climbing over the barricade.', 'See who it is', 'walls'], [/ go$/, 'That was the back gate.', 'See who it is'], [/^Bang/, 'The running’s stopped.', 'Look out']],
  turning: [[/sits with/, '{b} has stopped reading.', 'Go in']]
};

/* ---- Doing it */
export const weighs = o => o.risk !== undefined || !!o.slow;             // anything with something riding on it
const doers = (g, a, o) => { const c = a.c, r = g.runs.find(r => r.id === a.run); return (o.by || (r ? r.who : /^Draw/.test(o.label) ? [c.who] : Array.isArray(c.who) && c.who.length ? c.who : (able(g).length ? able(g) : home(g).filter(p => !p.shut)).map(p => p.id))).filter(id => P(g, id) && !P(g, id).dead).filter((id, _, all) => a.c.home || !P(g, id).shut || all.every(i => P(g, i).shut)); };      // nobody who's shut away is out there helping
const TENS = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'a hundred'], away = (g, w) => Math.hypot(w.at[0] - g.base.x, w.at[1] - g.base.y), yards = m => m < 105 ? `about ${TENS[Math.max(1, Math.round(m / 10))]} yards` : m < 175 ? 'a hundred and fifty yards' : 'over two hundred yards';
const SHELVES = ['food', 'tools', 'medicine', 'gear', 'tech', 'shop', 'fuel'];
// What's true for the ones who are doing it: how many are going, what they've got with them, what they're up against, and what the barricade's made of
function facts(g, a, who) {
  const c = a.c, t = c.text || '', r = g.runs.find(r => r.id === a.run), w = c.wid && wall(g, c.wid), wreck = c.wreck && g.wrecks?.find(w => w.id === c.wreck)?.kind, n = (c.gid && group(g, c.gid)?.n) ?? c.n ?? 0, f = (c.f || []).filter(x => !['alone', 'two', 'three'].includes(x)), add = (k, yes) => { if (yes && !f.includes(k)) f.push(k); };
  add('street', f.includes('road') && f.includes('built')); add('two', who.length > 1); add('alone', who.length < 2); add('three', who.length > 2); add('haul', r?.haul); add('many', n > 1); add('mob', n > 2); add('lots', n > 7); add('leaving', c.door === 'out'); add('nearly', c.door === 'in');
  if (w) { f.push(w.car ? 'cars' : ['bins', 'bins', 'timber', 'cars'][w.lvl]); add('close', away(g, w) < 45); } add('indoors', a.kind === 'siege' && !w || ['inside', 'found', 'door'].includes(a.kind)); add('shelves', r && a.kind === 'inside' && SHELVES.includes(r.stops[r.leg]?.kind));
  add('parked', wreck === 'cars'); add('gap', wreck === 'bus'); add('pram', c.pram || /pushchair/.test(t)); add('none', !n); add('one', n === 1); add('boxes', ['food', 'medicine'].includes(c.what)); add('jar', g.stock.food >= 1); add('climbed', c.climbed); add('shut', typeof c.id === 'number' && P(g, c.id)?.shut); return f;
}
const crew = (t, p, n) => put(t.replace('{&}', '').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, many, one) => n > 1 || !p ? many : one), n > 1 || !p ? { Who: 'They', They: 'They', they: 'they', them: 'them', their: 'their', Their: 'Their', theyre: 'they’re' } : { Who: p, They: He(p), they: he(p), them: him(p), their: his(p), Their: His(p), theyre: `${he(p)}’s` });
const MOVES = { Slip: 8, Push: 11, Lose: 20, Run: 20, Keep: 14 };       // metres a minute they get along the road while they're doing it, so they aren't stood still being told they're running
export function commit(g, i) {
  const a = g.ask, c = a.c, o = options(g)[i], who = doers(g, a, o), n = (g.deeds = (g.deeds || 0) + 1), f = facts(g, a, who), r = g.runs.find(r => r.id === a.run), about = /^turn(ing|ed)$/.test(a.kind) ? c.id : /^Open up/.test(o.label) ? who[0] : a.kind === 'found' && /^Get /.test(o.label) ? c.who?.[0] : who.find(id => id === c.lead || id === c.who || id === c.keen);      // whoever it's about goes first
  const p = P(g, about ?? who[n % Math.max(1, Math.min(who.length, 3))] ?? who[0]), q = P(g, who.find(x => x !== p?.id)), set = o.beats ? [o.beats] : Object.entries(DO[a.kind] || {}).find(([k]) => new RegExp(k).test(o.label))?.[1] || ANY, w = c.wid && wall(g, c.wid);
  const spot = t => { if (/\{hide\}/.test(t)) c.hide ||= hidden(g, c.f || []); if (/\{thing\}/.test(t)) c.thing ||= say(g, THROWN, c.f || []); return t; };      // trouble.js says it again afterwards, and it has to be the same one
  const lines = true_(f, o.beats || next(g, 'do' + a.kind + o.label.slice(0, 5), set, f)).filter(t => q || !/\{b[.}]|\{&\}/.test(t)).map(t => fill(crew(spot(t), p, who.length), p, q, { hide: c.hide, thing: c.thing, far: w ? yards(away(g, w)) : 'a long way' })); if (!lines.length) lines.push(...ANY[0]);
  c.doing = o.label; g.ask = null; g.deed = { ask: a, label: o.label, risk: o.risk ?? null, ...(o.miss && { miss: o.miss }), ...(o.cut && { cut: o.cut }), who, a: p?.id, b: q?.id, gid: c.gid || 0, wid: c.wid || 0, run: a.run || 0, home: !!c.home, t: g.t, due: g.t + (c.home ? o.mins || 0 : lines.length * 3), ...(r?.phase === 'walk' && !r.haul && MOVES[o.label.split(' ')[0]] && { go: a.kind === 'block' ? 3 : MOVES[o.label.split(' ')[0]] }), lines };
  if (a.kind === 'outside' && /^Go out/.test(o.label)) { const q = group(g, c.gid); if (q) { go(g, q, g.base.x, g.base.y, 'hunt'); q.told = true; } }      // they've seen the door open
  if (c.home) c.up = home(g).filter(p => !asleep(g, p)).map(p => p.id);      // the noise is about to wake the rest, and whoever they'd asked to see to it still has to be the one who does
  if (!a.run) rouse(g, 50); after(g); return g.deed;      // anything else that's waiting has to wait, or the clock stops for it and never starts again
}
// A noise like that gets everybody up, and it's a while before anybody's asleep again
export function rouse(g, m) { for (const p of home(g)) if (!p.shut) p.roused = Math.max(p.roused || 0, g.t + m); }

const blackout = (g, d) => { const c = d.ask.c, f = facts(g, d.ask, d.who), [, t, x] = d.cut ? [0, ...pick(g, d.cut)] : (BLACK[d.ask.kind] || []).find(b => b[0].test(d.label) && fits(f, b[3])) || []; return t ? [t, x].map(v => fill(v.replace('{&}', ''), P(g, c.a || c.id) || P(g, d.a), P(g, c.b) || P(g, d.b) || P(g, d.a))) : null; };
/* Somebody in trouble half way through (SNAG) and the black screens share one clock, so there's one every couple of days at most. Whether there's a black screen never goes by how it turned out: that would give it away */
export const CLIFF = 40 * H; const calm_ = g => g.t - (g.snagged ?? -1e9) < CLIFF;
/* It's done. What came of it goes in g.event, unless it isn't over yet, and then it goes in g.ask. A scene at home is told all in one go, so the time it took goes by here */
export function settle(g) {
  const d = g.deed; if (d.home) { for (let i = 0; i < 90 && g.deed === d && g.t < d.due; i++) tick(g); if (g.deed !== d) return; }
  const r = g.runs.find(r => r.id === d.run); tell(g); if (r?.behind && !r.home && g.runs.includes(r)) back(g, r);      // nobody goes on to the shops after leaving somebody behind
}
const CALM = ['game', 'litter', 'dogs', 'grass', 'stuck', 'people', 'sign', 'stopped', 'mugged', 'lying', 'rivals', 'theirgate', 'after', 'strike', 'supper', 'offering', 'letter', 'follow', 'payoff', 'rescue', 'handback', 'cupboards', 'amends'];              // nobody gets grabbed by a street-full of the dead in the middle of these
const after = g => { if (g.event) { (g.post ||= []).unshift(g.event); g.event = null; } };      // something else was waiting to be told. It still is
function tell(g) {
  const d = g.deed; g.deed = null; const out_ = () => !d.run || g.runs.some(q => q.id === d.run && q.who.some(id => P(g, id) && !P(g, id).dead)); if (!out_()) { g.ask = null; after(g); return; }      // the only one of them died of something else first, and that's told on its own
  g.ask = d.ask; const c = d.ask.c, at = options(g).findIndex(o => o.label === d.label);
  if (at < 0) { delete c.up; g.ask = null; after(g); g.event = { kind: 'done', text: c.gid && !group(g, c.gid) ? 'The dead had gone before they could do anything.' : 'They had to give up on that.', run: d.run, label: d.label, was: d.ask.kind }; return; }
  const hit = d.risk !== null && R(g) < d.risk, from = c.from;
  if (hit && !from && !c.home && !CALM.includes(d.ask.kind)) { const s = snag(g, d); if (s) { g.ask = s; return; } }
  g.hurts = null; g.fired = d.a; let res = choose(g, at, d.risk === null ? undefined : hit, !!from); delete g.fired; delete c.up; if (d.miss && !g.hurts) res.hit = false; const sn = res;
  if (from) { res = { ...res, ...ends(g, d, from, sn, out_()) }; res.died ||= sn.died; res.hit = sn.hit || sn.died || !!g.hurts; if (res.text) note(g, res.text, sn.hit || sn.died ? 'hurt' : ''); }
  if (g.ask?.c.said && (res.hit || res.died || from)) { const c = g.ask.c; res.text = c.said; c.text = c.text.replace(c.said + ' ', ''); c.said = ''; } else if (g.ask && !res.died) return; const bad = res.hit || res.died, card = bad || from || d.risk >= .2 || d.risk === null || R(g) < .3, cut = res.text && (from || c.home || !calm_(g)) && blackout(g, d); if (cut) g.snagged = g.t;
  after(g); g.event = { kind: 'done', was: from?.ask.kind || d.ask.kind, label: from?.label || d.label, run: d.run, hurt: g.hurts || 0, a: d.a, ...(d.shut && !g.zone && { lost: true }), ...res, ...(card && res.text && { card: true }), ...(cut && { cut }) }; g.hurts = null;
}
/* What a snag does to the rest of it. A siege goes on, and whoever was sent for help can still get there. Anybody who's had to run for it has finished
   with whatever they were doing: nobody goes back and wins a fight they've just got away from */
function ends(g, d, from, sn, out) {
  const k = d.ask.kind, a = from.ask, c = a.c, q = c.gid && group(g, c.gid), p = P(g, d.ask.c.a), still = p && !p.dead, again = how => { g.ask = a; const i = options(g).findIndex(o => o.label === from.label); if (i >= 0) return choose(g, i, how, true); g.ask = null; return null; };
  if (!out) { g.ask = null; return sn; }
  if (k === 'arm' || k === 'hall') { g.fate = sn.text; c.firm = true; const t = again(true); const text = g.fate ? `${g.fate} ${t?.text || ''}`.trim() : t?.text || ''; g.fate = null; return { ...sn, ...t, text }; }
  if (k === 'corner' && !a.run) {                                      // sent for help
    if (!still) { if (q && home(g).length) demand(g, 'siege', null, { ...c, can: undefined, ready: true, round: (c.round || 0) + 1, n: q.n, said: sn.text }); return { ...sn, text: g.ask ? '' : sn.text }; }
    const t = again(false), s = g.ask?.c; if (!s?.said) return { ...t, text: `${sn.text} ${t?.text || ''}`.trim() }; s.text = s.text.replace(s.said, `${sn.text} ${s.said}`); s.said = `${sn.text} ${s.said}`; return { ...t };
  }
  if (k === 'under') {
    if (a.kind === 'through') { g.ask = a; const t = choose(g, options(g).length - 1, false, true); return { ...sn, over: t.over, text: `${sn.text} ${still ? t.text : t.text.replace(/^Everybody /, 'Everybody else ')}` }; }
    if (a.kind === 'caught') { const w = wall(g, c.wid); if (w) w.made = Math.max(.01, w.made - .2); if (q) off(g, q, 40); g.spook = g.t + 120; for (const id of c.who) if (P(g, id)?.task === 'wall') P(g, id).task = 'rest'; return { ...sn, text: `${sn.text} The dead are pulling the unfinished barricade apart.` }; }
    const w = able(g).map(p => p.id); if (q && w.length) { demand(g, 'shutin', null, { gid: q.id, n: q.n, who: w, still: true, said: sn.text }); return { ...sn, text: '' }; } return sn;
  }
  const r = g.runs.find(r => r.id === a.run); if (q) (r.past ||= {})[q.id] = g.t + 120; if (/keeps running$/.test(d.label)) { if (q?.mode === 'chase') off(g, q, 90); return sn; }
  if (/^(Go|Push|Slip|Use|Throw|Lose|Shoot|Run|Keep)\b/.test(from.label)) again(false); else if (q) { if (q.mode === 'chase') off(g, q, 90); if (/^(Take|Stand)/.test(from.label)) thin(g, q, q.n * .3); }      // they were trying to get past, and they have
  return { ...sn, text: q?.mode === 'chase' ? `${sn.text} The rest of the dead are still following.` : sn.text };
}

/* ---- When it goes wrong: a moment where somebody has to choose. What they choose is who gets hurt */
// `who` is what to call them, for when they've just been named: 'She's bleeding'
export const wound = (g, p, n, how, bite = 0, who = p.name) => { n = Math.round(n * T.padded(g) * (g.runs.find(r => r.who.includes(p.id))?.kit.vest ? .65 : 1)); lose(g, p.id, n, how); g.hurts = p.id; if (p.dead) return `${who} didn’t make it.`; p.wound = true; if (bite && day(g.t) > 2 && !p.bite && R(g) < bite) return L.bitten(g, p) ? `${who}’s been bitten.` : `${who}’s bleeding. ${He(p)} says it was broken glass.`; return p.hp < 40 ? `${who}’s badly hurt.` : R(g) < .3 ? `${who}’s bleeding. ${He(p)} says it was broken glass.` : `${who}’s bleeding.`; };
const some = (g, a, b) => a + R(g) * (b - a), knock = (g, p, n) => { p.hp = Math.max(1, p.hp - Math.round(n)); };
const close = (g, a, b) => { const t = L.tie(g, a, b); return t >= 75 ? 'They’re very close' : t >= 40 ? 'They’re close' : t < 8 ? 'They’re not speaking' : ''; };
// The same words as in DO, and `bold` if they'd picked a fight, `lure` if it's the whole crowd that's after them, `sent` if they'd gone for help
const SAY = {
  grabbed: [
    ['road homes|shops !haul', '{a}’s nearly clear when something grabs {a.his} ankle through a cellar grating. {b} is ten feet ahead, and there’s nothing in front of {b.him}.'],
    ['road bags', 'The strap of {a}’s bag has caught on a wing mirror, and some of them are coming. {b} is already at the corner.'],
    ['road rain', '{a} slips on the wet road and goes down hard. The dead are only a few yards behind. {b} has stopped, and is looking back.'],
    ['road !rain', '{a} trips on the kerb and goes down hard. The dead are only a few yards behind. {b} has stopped, and is looking back.'],
    ['road built', 'One of them comes out of a doorway and gets hold of {a}. {b} hears {a.him} shout, and turns round.'],
    ['gardens', '{b} is over the fence. {a} is halfway up it, and one of them has hold of {a.his} coat.'],
    ['grass', 'One of them was lying in the long grass, and it’s got {a} by the ankle. {b} is twenty yards ahead.'],
    '{a} catches {a.his} foot on something and goes down hard. The dead are only a few yards behind. {b} has stopped, and is looking back.'
  ],
  corner: [
    ['bold', 'There are too many of them. {a} runs for it, takes a wrong turning, and ends up in a yard. There’s a high wall, a skip, and a back door with a light on behind it. They’re coming in after {a.him}.'],
    ['!bold !lure !sent', 'Some of them have seen {a}, and they’re after {a.him}. {a.He} takes a wrong turning and ends up in a yard. There’s a high wall, a skip, and a back door with a light on behind it.'],
    ['!bold !lure !sent', '{a}’s been heard. {a.He} turns down an alley to get away from them, and it’s a dead end. There’s a wall, a skip, and a back door with a light on. There’s no way back past them.'],
    ['lure', '{a} turns down an alley to lose them, and it’s a dead end. There’s a wall, a skip, and a back door with a light on. All of them are coming in after {a.him}.'],
    ['lure', '{a} runs into a courtyard, and the far gate’s locked. There’s a wall, a skip, and a door with a light on behind it. All of them have followed {a.him} in.'],
    ['sent', '{a}’s two streets away when some of them see {a.him}. {a.He} turns down an alley, and it’s a dead end. There’s a wall, a skip, and a back door with a light on.']
  ],
  arm: [
    ['timber', 'The middle board splits, and {a}’s arm goes through to the shoulder. Something on the other side has got hold of it. {b} is holding up the rest of the boards with both hands.'],
    ['bins', 'One of the doors tips over, and {a}’s arm goes down behind it. Something on the other side has got hold of it. {b} is holding the door up with both hands.'],
    ['cars', '{a} leans too far over, and something on the other side gets hold of {a.his} arm. {b} is holding up the fence with both hands.'],
    '{a} slips, and one of them gets {a.him} by the wrist and starts to pull. {b}’s the only one close enough to help, and {b.he}’s holding the barricade up.',
    ['timber|cars', 'They’ve got {a} by the hood, and they’re dragging {a.him} over the top. {b} could reach {a.him}, but {b.he}’d have to let go of the barricade.']
  ],
  hall: [
    ['upstairs indoors', 'The kitchen window breaks, and one of them’s in before anybody can stop it. It’s on the stairs, between {a} and the rest of the house.'],
    ['indoors', 'The kitchen window breaks, and one of them’s inside before anybody can stop it. {a} is on the wrong side of it.'],
    ['upstairs indoors', 'One of them’s got in at the back. {a} ran up the stairs, and it went after {a.him}. There’s only one door up there that shuts, and it hasn’t got a lock.'],
    ['upstairs !indoors', 'One of them’s got in at the front door. {a} ran up the stairs, and it went after {a.him}.'],
    ['!indoors', 'One of them’s got in at the front door. {a}’s in there with it, and it’s between {a.him} and the way out.']
  ],
  under: [
    ['fled timber', 'A scaffold pole comes down across {a}’s legs. {b} was already running for the door. {b.He} stops and looks back.'],
    ['fled !timber', 'Part of the barricade tips over on top of {a}, and {a.his} leg’s trapped. {b} was already running for the door. {b.He} stops and looks back.'],
    ['!fled !hunt timber', 'There are too many of them to hold off. A scaffold pole comes down across {a}’s legs as {a.he} runs for the house. {b} is a few yards away.'],
    ['!fled !hunt', 'There are too many of them to hold off. Part of the barricade comes down on top of {a} as {a.he} runs for the house, and {a.his} leg’s trapped. {b} is a few yards away.'],
    ['hunt', 'More of them come out of a gateway than anybody expected. {a} goes over a garden wall to get away from them, and it comes down on top of {a.him}. {b} stops and looks back.']
  ]
};
const TITLE = { grabbed: '{a}’s down', corner: 'Dead end', arm: 'They’ve got {a}', hall: 'It’s in the house', under: '{a}’s trapped' };
function snag(g, d) {
  if (calm_(g) || R(g) > .72) return null; const k = d.ask.kind, r = g.runs.find(r => r.id === d.run), who = d.who.map(id => P(g, id)).filter(p => p && !p.dead), two = who.length > 1, f = facts(g, d.ask, d.who), add = (t, yes) => yes && f.push(t);
  const kind = ['close', 'charge', 'bolted', 'wander'].includes(k) ? '' : r ? ['van', 'fall', 'locked', 'inside', 'shout'].includes(k) || r.haul || /^Hole up/.test(d.label) ? '' : two ? 'grabbed' : f.includes('built') && f.includes('road') ? 'corner' : '' : /^Send for/.test(d.label) ? 'corner' : !two ? '' : k === 'siege' && d.wid ? /^(Keep|Burn|Go round)/.test(d.label) ? '' : 'arm' : k === 'siege' || k === 'door' || k === 'outside' && /^Go out/.test(d.label) ? 'hall' : k === 'caught' || k === 'through' && !/^Set/.test(d.label) || k === 'shutin' && /^Hunt/.test(d.label) ? 'under' : ''; if (!kind) return null;
  const odds = who.map(p => p.traits.includes('quick') ? .5 : 1), a = who.length < 2 ? who[0] : (() => { let x = R(g) * odds.reduce((s, n) => s + n), i = 0; while ((x -= odds[i]) > 0 && i < who.length - 1) i++; return who[i]; })(), rest = who.filter(p => p !== a), b = rest.length ? R(g) < .5 ? L.closest(g, a, rest) : pick(g, rest) : null; g.snagged = g.t;
  add('bold', /^(Take|Stand|Shoot)/.test(d.label)); add('lure', /^Draw/.test(d.label)); add('sent', /^Send/.test(d.label)); add('fled', /^Drop/.test(d.label)); add('hunt', k === 'shutin'); const text = fill(next(g, 'snag' + kind, SAY[kind], f), a, b);
  const s = { kind, run: d.run, c: { from: { ask: d.ask, label: d.label }, a: a.id, b: b?.id, gid: d.gid, wid: d.wid, who: [a.id, ...(b ? [b.id] : [])], of: who.length, st: d.ask.c.st, title: fill(TITLE[kind], a, b), art: { grabbed: 'chased', corner: 'ajar', arm: 'siege', hall: 'stairs', under: 'caught' }[kind], text, f, ...(/stairs/.test(text) && { climbed: true }), ...(/hood/.test(text) && { hood: true }), ...(/^One of them|something grabs|one of them has/.test(text) && { one: true }), snag: true } }; return N.snap(g, s, SNAG[kind](g, r, s.c));
}
const NO = [{ label: 'Go on', act: () => '' }], pair = (g, c) => [P(g, c.a), P(g, c.b)].map(p => p && !p.dead ? p : null);
export const SNAG = {
  grabbed(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b || !r) return NO; const n = r.who.length, share = Object.fromEntries(Object.entries(r.bag).map(([k, v]) => [k, Math.ceil(v / n)]).filter(([, v]) => v >= 1)), how = 'pulling somebody out', by = [b.id, a.id], vest = r.kit.vest ? .65 : 1, road = !c.f || c.f.includes('road'), lump = road ? 'half a brick' : 'a bit of branch', all = n > 2 ? 'They all got away.' : 'They both got away.';
    return [
      { label: `${b.name} goes back`, cost: close(g, a, b), by, risk: risk_(fight(g, r, .36) + .06), beats: [`${b.name} turns round and runs back.`, `${He(b)} picks up ${lump}.`, c.one ? 'It’s on top of both of them.' : 'There are too many of them in the way to see what’s happening.'], act: hit => { L.bond(g, a, b, 28); if (hit) { const t = `${b.name} got ${a.name} loose, but one of them caught ${him(b)} on the way out. ${wound(g, b, some(g, 22, 46) * vest, how, .28, He(b))}`; return b.dead ? t : `${t} ${all}`; } knock(g, a, some(g, 5, 12)); a.mood = clamp(a.mood + 6); return next(g, 'saved', [`${b.name} pulled ${a.name} free, and they ran. ${a.name} still hasn’t let go of ${his(b)} sleeve.`, `${b.name} hit it with ${lump} until it let go. ${all}`, `${b.name} got ${a.name} by the collar and dragged ${him(a)} clear. Neither of them’s badly hurt.`]); } },
      ...(Object.keys(share).length ? [{ label: `“${a.name}! Drop the bag!”`, cost: `Lose what ${he(a)}’s carrying`, by, risk: risk_(sneak(g, r, .16)), beats: [`${a.name} is trying to undo the strap with one hand.`, 'The buckle’s stuck.'], act: hit => { for (const k in share) r.bag[k] = Math.max(0, r.bag[k] - share[k]); const gone = sentence(list(share)); if (hit) { const t = `${a.name} got the bag off, but not quickly enough. ${wound(g, a, some(g, 16, 34) * vest, how, .2, He(a))}`; return a.dead ? t : `${t} ${all}`; } knock(g, a, 4); return `${a.name} got out of the straps and ran. ${He(a)}’s lost the bag, with ${gone} in it.`; } }] : []),
      { label: `${b.name} keeps running`, cost: `Leave ${a.name} there`, by: [b.id], slow: true, beats: [`${a.name} is shouting for ${him(b)}.`, `${b.name} doesn’t stop.`], act: () => { const on = !r.home; adrift(g, a, b, r, c.st); return `${n > 2 ? 'The others' : b.name} stopped ${road ? 'at the next corner' : `when ${n > 2 ? 'they' : he(b)} couldn’t hear the dead any more`} and waited, but ${a.name} never came.${on ? r.who.length > 1 ? ' They’re coming home.' : ` ${He(b)}’s coming home.` : ''}`; } }
    ];
  },
  corner(g, r, c) {
    const [a] = pair(g, c); if (!a) return NO; const by = [a.id], how = 'in a dead end', all = c.from?.label === 'Draw them off' ? 1.5 : 1;      // the whole crowd's in the alley, not just a few of them
    return [
      { label: 'Over the wall', by, risk: risk_(.36 * all * (a.traits.includes('quick') ? .6 : 1) * (a.traits.includes('clumsy') || a.traits.includes('wheezy') ? 1.35 : 1)), beats: [`${a.name} takes a run at it and gets both hands on top.`, 'There’s broken glass set into the top of the wall.', `One of them has hold of ${his(a)} foot.`], act: hit => hit ? `${a.name} got over, but it was a long drop on the other side. ${wound(g, a, some(g, 18, 40), how, .15, He(a))}` : `${a.name} got over the wall, went through two more gardens, and lost them.` },
      { label: 'Into the skip, and don’t move', cost: 'As long as it takes', by, risk: .14 * all * all, beats: [`${a.name} climbs in and pulls some old carpet on top of ${him(a)}.`, 'They’re all round it. One of them keeps bumping against the side.', 'One of them leans over the top and looks in.'], act: hit => { a.tired = clamp(a.tired + 18); if (r) r.wait += 70; return hit ? `One of them reached in and found ${a.name}. ${wound(g, a, some(g, 16, 36), how, .3, He(a))}` : `They haven’t found ${a.name}. ${He(a)}’s staying under the carpet till they wander off, however long it takes.`; } },
      { label: 'Bang on the door with the light', cost: 'Somebody might be in', by, slow: true, beats: [`${a.name} bangs on the door. “Please. Let me in.”`, 'There’s something moving on the other side.'], act: () => { const x = R(g); if (x < .5) { a.hp = Math.min(100, a.hp + 10); a.mood = clamp(a.mood + 14); if (r) take(r, 'medicine', 1); else g.stock.medicine += 1; return `A woman of about ninety opened the door and pulled ${a.name} inside. She gave ${him(a)} some soup and a box of plasters. ${a.name} asked her to come back with ${him(a)}, but she didn’t want to leave the house.`; } if (x < .8) { knock(g, a, 11); return `Whoever it was, they wouldn’t open the door. ${a.name} got over the wall on the third try, with a few cuts.`; } return `Whoever lived there had already turned. ${wound(g, a, some(g, 22, 44), how, .3)}`; } }
    ];
  },
  arm(g, r, c) {
    const [a, b] = pair(g, c), w = wall(g, c.wid); if (!a || !b || !w) return NO; const how = 'on the barricade';
    return [
      { label: `${b.name} lets go, and pulls`, cost: 'The barricade will take the damage instead', by: [b.id, a.id], risk: .16, beats: [`“Hold on,” says ${b.name}. “I’m coming.”`, c.of > 2 ? 'With one fewer holding it, the barricade starts to give.' : 'With nobody holding it, the barricade starts to give.'], act: hit => { w.hp = Math.max(1, w.hp - TOUGH[w.lvl] * .34); L.bond(g, a, b, 24); if (hit) return `${b.name} pulled ${a.name} out, but then one of them got hold of ${b.name}. ${wound(g, b, some(g, 14, 32), how, .15, He(b))}`; knock(g, a, some(g, 5, 11)); return `${b.name} pulled ${a.name} out, and they both ended up on the ground. The barricade’s been pushed in about a yard.`; } },
      { label: c.hood ? 'Cut the hood off and pull' : 'Cut the sleeve and pull', by: [a.id, b.id], risk: .46, beats: ['“Has anybody got a knife? Scissors? Anything?”', c.hood ? `${a.name} can’t breathe.` : `“Hurry up,” says ${a.name}. “It’s got its teeth in my sleeve.”`], act: hit => { if (hit) return `It took too long to cut through ${his(a)} ${c.hood ? 'hood' : 'sleeve'}. ${wound(g, a, some(g, 22, 44), how, .45)}`; knock(g, a, 5); return c.hood ? `They cut the hood off with a bread knife, and ${a.name} fell back on this side. ${His(a)} neck’s sore, but ${he(a)}’s all right.` : `They cut the sleeve off with a bread knife, and ${a.name} got ${his(a)} arm back. It’s bruised, but there’s no bite on it.`; } },
      { label: 'Nobody lets go of anything', cost: `${a.name} will have to get free alone`, by: [a.id, b.id], slow: true, beats: [`“${b.name}!” shouts ${a.name}. “${b.name}, help me!”`, `${b.name} keeps hold of the barricade.`], act: () => { L.bond(g, a, b, -26); return `Nobody let go, and the barricade’s still up. ${a.name} got ${himself(a)} free in the end. ${wound(g, a, some(g, 28, 52), how, .5, He(a))}`; } }
    ];
  },
  hall(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b) return NO; const how = 'when they got in', p = risk_(hold(g, .42, true) + .05), up = c.climbed, out = home(g).filter(q => q !== a && !q.shut).length;
    return [
      { label: `${b.name} goes in after it`, cost: close(g, a, b), by: [b.id, a.id], risk: p, beats: [`${b.name} picks up a hammer.`, up ? `${He(b)} goes up the stairs as quietly as ${he(b)} can.` : `${He(b)} goes in as quietly as ${he(b)} can.`, `“Over here!” shouts ${b.name}.`], act: hit => { L.bond(g, a, b, 26); if (hit) return `It turned round and went for ${b.name}. ${wound(g, b, some(g, 20, 44), how, .3, He(b))}${b.dead ? '' : ` It’s dead now, and ${a.name} isn’t hurt.`}`; return `${b.name} hit it with the hammer until it stopped moving. ${a.name} isn’t hurt.`; } },
      { label: `${a.name} goes out of the window`, cost: up ? 'First floor, onto concrete' : 'It’s small, and there’s glass in it', by: [a.id], slow: true, beats: up ? [`${a.name} climbs out and hangs from the window ledge.`, 'It’s further down than it looked.'] : [`${a.name} knocks most of the glass out of the frame.`, `${He(a)} gets one leg through, and then the other.`], act: () => { const t = up ? `${a.name} let go, and landed badly.` : `${a.name} got out, but ${he(a)} cut ${himself(a)} on the way.`; if (R(g) < .4) return `${t} ${wound(g, a, some(g, 14, 26), how, 0, He(a))}`; knock(g, a, some(g, 8, 16)); g.hurts = a.id; return up ? `${t} Nothing’s broken, but ${he(a)}’s limping.` : `${t} It isn’t deep.`; } },
      { label: 'Shut the door on it', cost: `With ${a.name} still in there`, by: [a.id, b.id], risk: .58, beats: [`${out > 1 ? 'They hold' : `${b.name} holds`} the door shut, with ${a.name} on the other side of it.`, 'There’s shouting, and something heavy falls over. Then it goes quiet.', ...(out > 1 ? ['“Should we open it?” “Not yet.”'] : [])], act: hit => { for (const q of home(g)) if (q !== a) L.bond(g, a, q, -7); if (hit) return `${out > 1 ? 'They' : b.name} opened the door once it had been quiet for a while. ${wound(g, a, some(g, 48, 86), how, .4)} It’s dead as well.`.replace(a.dead ? /$^/ : / It’s dead as well\.$/, ' The one that got in is dead.'); a.mood = clamp(a.mood - 12); return `“It’s dead,” said ${a.name}, through the door. “You can let me out now.” ${He(a)}’d killed it with a lamp, and ${he(a)} won’t speak to ${out > 1 ? 'anybody' : b.name}.`; } }
    ];
  },
  under(g, r, c) {
    const [a, b] = pair(g, c); if (!a || !b) return NO; const w = c.wid && wall(g, c.wid), how = 'getting back to the house', rest = able(g).filter(p => p !== a && p.hp > 40), pole = /pole/.test(c.text);
    return [
      { label: `${b.name} goes back for ${a.name}`, cost: close(g, a, b), by: [b.id, a.id], risk: risk_(hold(g, .4, true) + .05), beats: [`${b.name} gets both hands under ${pole ? 'the pole' : 'the edge of it'} and lifts.`, 'It only moves an inch.', 'The nearest one’s about ten feet away.'], act: hit => { L.bond(g, a, b, 27); if (hit) return `${a.name} got out from under it, but ${b.name} couldn’t get clear in time. ${wound(g, b, some(g, 20, 42), how, .25, He(b))}`; knock(g, a, some(g, 6, 14)); return `${b.name} lifted it just far enough for ${a.name} to crawl out, and they both got back to the house.`; } },
      ...(rest.length > 1 ? [{ label: 'Everybody goes back', cost: w ? 'They’ll pull the barricade apart' : 'All of them at once', by: [...rest.map(p => p.id), a.id], risk: .2, beats: [`${b.name} turns back, and then the rest do.`, 'There isn’t time to pick up anything to fight with.'], act: hit => { if (w) w.made = Math.max(.01, w.made - .3); for (const p of rest) L.bond(g, a, p, 9); if (hit) { const p = pick(g, rest); return `They got ${a.name} out, but one of the dead got hold of ${p.name}. ${wound(g, p, some(g, 14, 32), how, .15, He(p))}`; } knock(g, a, 8); return `They all lifted at once, and carried ${a.name} back to the house.`; } }] : []),
      { label: 'Nobody stops', cost: `${a.name} can see them going`, by: [a.id, b.id], slow: true, beats: [rest.some(p => p !== b) ? 'They get inside and bolt the door.' : `${b.name} gets inside and bolts the door.`, rest.some(p => p !== b) ? `“Where’s ${a.name}?” says ${rest.find(p => p !== b).name}.` : `${He(b)} can still hear ${a.name} out there.`], act: () => { for (const p of rest) L.bond(g, a, p, -8); return `${a.name} pulled ${his(a)} leg out in the end, and crawled the last twenty yards to the door. ${wound(g, a, some(g, 30, 58), how, .35, He(a))}`; } }
    ];
  }
};

/* ---- Left behind. They aren't dead. Nobody knows what they are */
// Went out alone and hasn't come back. Nobody's fault, or everybody's
export function vanish(g, p) {
  for (const r of g.runs) if (r.lead && r.who.includes(p.id)) r.who = [];
  g.people = g.people.filter(q => q !== p); const x = R(g); (g.missing ||= []).push({ p, by: 0, t: g.t, due: Math.round(g.t + H * (9 + R(g) * 26)), end: x < .34 ? 'back' : x < .5 ? 'bit' : x < .78 ? 'dead' : 'never' });
  for (const q of living(g)) q.mood = clamp(q.mood - 7 - L.tie(g, p, q) * .1); note(g, `${p.name} went out to draw them off, and hasn’t come back.`, 'hurt'); mark(g, 'behind', -7, `${p.name} never came back from drawing them off`, 3);
}
function adrift(g, p, by, r, st) {
  if (r) { r.who = r.who.filter(id => id !== p.id); (r.behind ||= []).push(p.name); } g.people = g.people.filter(q => q !== p); const x = R(g);
  (g.missing ||= []).push({ p, by: by.id, ...(st && { st }), t: g.t, due: Math.round(g.t + H * (10 + R(g) * 30)), end: x < .44 ? 'back' : x < .6 ? 'bit' : x < .84 ? 'dead' : 'never' });
  by.mood = clamp(by.mood - 16); for (const q of living(g)) { q.mood = clamp(q.mood - 6 - L.tie(g, p, q) * .1); if (q !== by) L.bond(g, by, q, -4); } note(g, `${by.name} left ${p.name} behind${st && !/^the /.test(st) ? ` on ${st}` : ''}.`, 'hurt'); mark(g, 'behind', -7, `${p.name} got left behind`, 3);
}
const home_ = (g, p, hp) => { g.missing = g.missing.filter(m => m.p !== p); p.hp = Math.min(p.hp, hp); p.tired = 80; p.task = 'rest'; delete p.doing; g.people.push(p); }, laid = (g, p) => { g.missing = g.missing.filter(m => m.p !== p); g.people.push(p); lose(g, p.id, 999, 'out there, alone'); };
const up_ = g => home(g).filter(p => !asleep(g, p) && !p.shut && p.hp > 20), next_ = (g, h) => g.t - g.t % DAY + (hour(g.t) >= h ? DAY : 0) + h * H;      // the next time it's that o'clock
export function returns(g) {                                             // looked at every ten minutes, when nothing else is going on
  const m = (g.missing || []).find(m => g.t >= m.due); if (!m || !home(g).some(p => p.hp > 20 && !p.shut)) return false; const by = P(g, m.by), p = m.p, up = up_(g), f = up.find(q => q !== by && !q.sick) || up[0], walls = !!g.zone;
  if (m.shut) {                                                          // nobody opened it. Now it's light, and they can see who it was
    if (dark(g.t) || !f) return false; const night_ = day(m.shut) < day(g.t) || hour(m.shut) < 6, when = night_ ? 'when it got light' : 'an hour later', where = walls ? 'on the road, by the barricade' : 'on the step';
    if (m.end === 'dead') { laid(g, p); L.post(g, { kind: 'news', title: `It was ${p.name}`, text: `It was still knocking ${when}, and by then ${f.name} had got a proper look at its face. It was ${p.name}, and ${he(p)}’d turned. ${f.name} went out and put an end to it, and ${up.length > 1 ? 'they' : he(f)} buried ${him(p)} behind the house.`, art: 'wake', who: [f.id], sound: 'door', ok: 'Carry on' }); return true; }
    g.missing = g.missing.filter(x => x !== m); (g.left ||= []).push({ ...p, left: { t: Math.floor(g.t), why: 'gone' } }); L.post(g, { kind: 'news', title: 'There’s nobody there', text: `The knocking had stopped ${night_ ? 'by the time it got light' : 'after an hour'}. ${f.name} went to look, and found a note ${where}, in ${p.name}’s handwriting. “I know why you didn’t open the door,” it says. “I’d probably have done the same. Look after each other.”`, art: 'leaving', who: [f.id], sound: 'door', ok: 'Carry on' }); return true;
  }
  if (m.end !== 'never') { rouse(g, 60); demand(g, 'return', null, { id: p.id }); return true; }
  if (dark(g.t) || !f) return false; laid(g, p); if (by && !by.dead && N.is(by, 'bolt')) { by.nature = 'loyal'; delete by.shown; }      // never again
  L.post(g, { kind: 'news', title: p.name, text: `One of the dead has just gone past the end of the road in ${p.name}’s coat. ${f.name} got a good look at its face, and it’s ${him(p)}.`, art: 'lurk', who: [f.id], sound: 'groan', ok: 'Come away from the window' }); return true;
}

/* ---- Longer stories. Same shape as in lives.js. `beats` are told one at a time before you have to choose, and `mins` is how long an option takes.
   Nothing that happens at night is told by day: it's kept (g.latch, g.tins, g.toll), it happens when it says it does, and they hear about it then */
const two = (g, ...ids) => ids.map(id => member(g, id)).filter(p => p && !p.dead), ONLY = NO.map(o => ({ ...o, label: 'Carry on' })), lift = (g, n, but) => { for (const p of home(g)) if (p !== but) p.mood = clamp((p.mood ?? 50) + n); };
const newcomer = (g, hp = 50) => { const p = stranger(() => R(g), [...bosses(g), ...g.people, ...(g.left || []), ...(g.missing || []).map(m => m.p)], L.freshId(g)); p.from = Math.floor(g.t); p.hp = hp; return p; }, joins = (g, p, pal) => { g.people.push(p); L.ready(g); if (pal) L.bond(g, p, pal, 45); note(g, `${p.name} came to stay.`, 'joined'); };
const lostOne = (g, id) => (g.missing || []).find(m => m.p.id === id), Up = t => t[0].toUpperCase() + t.slice(1), has_ = (c, k) => !!c.f?.includes(k);
// Somebody of theirs that the rest of us never met
const RELS = ['sister', 'brother', 'cousin', 'best friend'], kin = (g, p) => { if (p.lost) return { rel: p.lost.rel, name: p.lost.name }; const rel = pick(g, RELS.filter(r => !TALES[p.tale]?.kin?.includes(r) && !(g.errand?.who === p.id && g.errand.rel === r))), [w, m] = Object.entries(FAMILY).find(([, two]) => two.flat().includes(p.name)) ? OUTSIDE[Object.entries(FAMILY).find(([, two]) => two.flat().includes(p.name))[0]] : OUTSIDE.isles; return p.lost = { rel, name: pick(g, rel === 'sister' ? w : rel === 'brother' ? m : [...w, ...m]) }; };
const theirs_ = c => c.name || (c.rel === 'sister' ? 'Lorna' : 'Danny'), relOf = c => c.rel || (he(theirs_(c)) === 'she' ? 'sister' : 'brother');
// One of the dead standing by itself where the house can see it. It's a real one from round about, and it stays put (`stay`, strays.js)
const lamp = g => (g.loose || []).find(q => q.kin), dealt = (g, gid) => { const q = lamp(g), o = !q && gid && group(g, gid); if (q) S.fell(g, [q]); else if (o && --o.n < 2) cleared(g, o); };
function stands(g) {
  const [q] = S.around(g, g.base.x, g.base.y, 260); if (!q) return null; const w = g.zone && solid(g).sort((a, b) => Math.hypot(a.at[0] - g.base.x, a.at[1] - g.base.y) - Math.hypot(b.at[0] - g.base.x, b.at[1] - g.base.y))[0], [x, y] = w ? w.at : [g.base.x, g.base.y], near_ = w ? 7 : Math.sqrt(g.base.area) / 2 + 12;
  for (let i = 0; i < 24; i++) { const s = snap(x + Math.cos(i * .785) * (near_ + (i >> 3) * 8), y + Math.sin(i * .785) * (near_ + (i >> 3) * 8)); if (!s || behind(g, s.x, s.y) || Math.hypot(s.x - x, s.y - y) > near_ + 30) continue; Object.assign(q, { x: Math.round(s.x * 2) / 2, y: Math.round(s.y * 2) / 2, kin: 1, stay: g.t + 3 * DAY, s: [s.x, s.y, g.t] }); delete q.to; return w || {}; }
  return null;
}
// A street a couple of streets away, for something to be happening on
function nearby(g) { for (let i = 0, a = R(g) * 6.283; i < 24; i++, a += 2.4) { const d = 120 + i * 5, s = snap(g.base.x + Math.cos(a) * d, g.base.y + Math.sin(a) * d); if (!s || behind(g, s.x, s.y)) continue; const st = roadon(s.x, s.y); if (!/^the /.test(st) && st !== g.base.street) return st; } return ''; }
const did_ = p => p.did?.runs || 0, TIMES = ['never been out', 'been out once', 'been out twice', 'been out three times', 'been out four times', 'been out five times', 'been out six times', 'been out seven times', 'been out eight times', 'been out nine times'], times = n => TIMES[n] || `been out ${n} times`, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const BEGIN = {
  return(g, _, c) {
    const m = lostOne(g, c.id), by = P(g, m.by), p = m.p, up = up_(g), q = by && up.includes(by) ? by : up[0] || home(g).filter(p => !p.shut)[0], walls = !!g.zone, door = dark(g.t) ? 'knock' : 'knockday';
    return { q: q.id, title: 'Three knocks, then two', art: door, who: [q.id], beats: [[door, `Somebody’s knocking ${walls ? 'on the barricade' : 'at the front door'}. Three knocks, then two.`], [q.id, `“That’s how ${p.name} knocks,” says ${q.name}.`]], text: `There’s somebody ${walls ? 'on the other side of it' : 'on the step'}. They’re about ${his(p)} height, and they’re wearing ${his(p)} coat. They’ve got their head down, and they aren’t saying anything.` };
  },
  face(g, _, c) {
    const [p] = two(g, c.a), w = stands(g), her = him(theirs_(c)), rel = relOf(c); p.lost = { rel, name: theirs_(c), found: true }; return { rel, name: theirs_(c), title: `${p.name}’s ${rel}`, art: 'lamppost', who: [c.a, c.b], beats: [['lamppost', `One of the dead is standing ${w?.at ? `on the other side of the barricade ${onwall(w)}` : 'by the lamp post outside'}. It’s been there for about an hour, and it isn’t trying to get in.`], [c.a, `“I know that coat,” says ${p.name}. “That’s my ${rel}.”`]],
      text: `${Up(his(p))} ${rel}’s called ${theirs_(c)}. ${p.name} had been trying to get hold of ${her} since the start. The last time they spoke was on the phone, and it ended in an argument.` };
  },
  gate(g, _, c) {
    const [p, q] = two(g, c.a, c.b), who = theirs_(c), her = he(who); dealt(g, c.gid); spend(g, 'food', 2); return { gid: 0, rel: relOf(c), name: who, title: 'The back door’s open', art: 'backyard', who: [c.a, c.b], beats: [['pantry', 'There are two tins missing, and a plate.'], [c.b, `“Why’s the back door open?” says ${q.name}.`]], text: `${p.name} is out at the back, holding out a plate of cold rice. ${Up(his(p))} ${relOf(c)}’s there as well. ${p.name} has brought ${him(who)} in off the road and tied ${him(who)} to the end of the washing line. ${Up(her)}’s four feet away, and pulling on it.` };
  },
  tins(g, _, c) {
    const [p, q] = two(g, c.a, c.b), n = c.n || 3, at = c.at || lair(g); return { at, x: c.x || newcomer(g, 44), title: `Where ${p.name} goes`, art: 'lockup', who: [c.a, c.b], beats: [[c.b, `“${p.name}’s been going out before it’s light,” says ${q.name}. “${He(p)} takes two tins with ${him(p)}, and comes back without them.”`], ['shed', `So ${q.name} followed ${him(p)} this morning. ${p.name} went to ${at} and knocked. There was a candle lit inside.`]],
      text: `There’s somebody living in there. They’re frightened, and they wouldn’t come out while ${q.name} was there. ${p.name}’s been taking them food for ${NUM[n] || n} days.` };
  },
  lead(g, _, c) {
    const [p, q] = two(g, c.a, c.b), a = did_(p), b = did_(q); return { title: 'Who’s in charge?', art: 'chair', who: [c.a, c.b], beats: [[c.a, a > b ? `“I’ve ${times(a)},” says ${p.name}. “You’ve ${times(b)}. Who decides who goes?”` : `“Who decides who goes out?” says ${p.name}. “Because I never get asked.”`], [c.b, `“Somebody has to,” says ${q.name}. “You’re better at it than I am.”`]], text: 'They’re both waiting for somebody to take a side.' };
  },
  cry(g, _, c) {
    const [p, q] = two(g, c.a, c.b), st = c.st || nearby(g), h = Math.floor(hour(g.t)), when = dark(g.t) ? 'It’s only just got dark, and somebody’s started' : h > 19 ? 'It’s starting to get dark, and somebody’s' : `It’s ${NUM[h - 12] ? `gone ${NUM[h - 12]}` : 'getting late'}, and somebody’s`; return { st, x: c.x || newcomer(g, 45), title: 'Somebody’s calling', art: 'calling', who: [c.a, c.b], beats: [[dark(g.t) || h > 19 ? 'dusk' : 'calling', `${when} shouting, ${st ? `over on ${st}` : 'a couple of streets away'}. It’s the same name, over and over.`], [c.a, `“That’s been ten minutes now,” says ${p.name}. “Everything for half a mile will have heard that.”`]], text: `“They might be hurt,” says ${p.name}. “They might be bait,” says ${q.name}.` };
  },
  latch(g, _, c) { const [p, q] = two(g, c.a, c.b), who = theirs_(c); return { rel: relOf(c), name: who, title: 'The front door', art: 'bolt', who: [c.a, c.b], beats: [[c.b, `“That’s three nights running,” says ${q.name}. “I bolt that door before I go to bed, and in the morning it’s unbolted.”`]], text: `It’s ${p.name}. ${He(p)}’s been getting up once everybody’s asleep and unbolting it, in case ${his(p)} ${relOf(c)} ${who} comes home and can’t get in.` }; },
  toll(g, _, c) {
    const up = able(g), [p] = [...up.filter(p => !asleep(g, p)), ...up, ...home(g)], walls = !!g.zone, at = walls ? 'at the barricade' : 'at the front door'; asleep(g, p) && (p.roused = g.t + 60); return { title: c.again ? 'He’s back' : 'A man in a clean coat', art: 'coat', who: [p.id], beats: c.again ? [['coat', `The man in the clean coat’s ${at} again, with the same two behind him.`]] : [['coat', `There’s a man in a clean coat ${at}, with two others behind him. They’ve both got cricket bats.`], [p.id, `“He wants food,” says ${p.name}. “He says if we pay him, nobody will bother us.”`]],
      text: c.again ? '“Same as last time,” he says. “Eight tins, and nobody bothers you.”' : `“Eight tins,” he says, ${walls ? 'over the top of it' : 'through the letterbox'}. “That’s all. You don’t want the wrong sort of people turning up here.”` };
  }
};
// Somewhere real for somebody to be hiding: a garage or a shed if there's one near
function lair(g) { const off = b => Math.hypot(b.x - g.base.x, b.y - g.base.y), l = world.near.filter(b => b.id !== g.base.id && !held(g, b.id) && off(b) < 260 && (b.street || b.name)).sort((a, b) => (b.kind === 'outbuilding') - (a.kind === 'outbuilding') || off(a) - off(b)); return l.length ? called(l[0]) : 'one of the garages round the back'; }
export const CHOICE = {
  ...SNAG,
  return(g, _, c) {
    const m = lostOne(g, c.id); if (!m) return ONLY; const p = m.p, by = P(g, m.by), T = p.heard > 0 && TALES[p.tale], walls = !!g.zone, q = P(g, c.q) || home(g).find(x => !x.shut) || { name: 'Somebody' }, sour = () => { if (by && !by.dead) { L.bond(g, p, by, -40); g.blame = null; } };
    const inside = () => { home_(g, p, 34 + R(g) * 14); p.wound = m.end === 'back' && R(g) < .4; sour(); lift(g, 9, p); g.hurts = p.id; }, bite = known => { p.bite = { t: m.t, takes: R(g) < .8, due: Math.round(g.t + H * (7 + R(g) * 12)), known, ...(known && { asked: false }) }; }, n = home(g).filter(x => !x.shut).length;
    return [
      { label: walls ? 'Open the barricade' : 'Open the door', cost: `It might really be ${him(p)}`, slow: true, mins: 3, beats: walls ? [`${q.name} unhooks the chain and pulls the end board back.`, 'The knocking’s stopped.', 'Whoever it is, they’re still there.'] : [`${q.name} takes off the chain, then the top bolt, then the bottom one.`, 'The knocking’s stopped.', 'Whoever it is, they’re still there.'], act: () => {
        if (m.end === 'dead') { laid(g, p); const t = hurt(g, null, 'when somebody turned'); return { title: `It wasn’t ${p.name}`, art: 'turned', text: `${p.name} had turned. It came straight in as soon as ${walls ? 'the board was out of the way' : 'the bolts were off'}. ${t}${home(g).length ? ' They had to kill it.' : ''}`.replace('They had', home(g).length > 1 ? 'They had' : `${home(g)[0]?.name} had`) }; }
        inside(); if (m.end === 'bit') { bite(false); return { title: `${p.name}’s home`, text: `${p.name} was filthy and freezing, but alive. ${n > 2 ? 'Everybody talked at once. ' : n > 1 ? 'They both talked at once. ' : ''}${He(p)} kept one sleeve pulled down, and didn’t want anybody looking at that arm.` }; }
        return { title: `${p.name}’s home`, text: `${p.name} ${by && by !== p && home(g).includes(by) && !by.shut ? `walked straight past ${by.name}` : 'came in'}, sat down in the kitchen, and asked if there was any tea.` }; } },
      { label: `Ask something only ${p.name} would know`, cost: 'It takes a minute, and it’s loud', slow: true, mins: 4, beats: [T ? `“What was it you told us about ${T.of}?” ${q.name} asks, ${walls ? 'over the top' : 'through the door'}.` : `“What did you do before all this?” ${q.name} asks, ${walls ? 'over the top' : 'through the door'}.`, 'There’s no answer for a while.', walls ? 'Then there’s a hand on top of the boards.' : 'Then the letterbox opens.'], act: () => {
        stir(g, g.base.x, g.base.y, .08); if (m.end === 'dead') { laid(g, p); return { title: 'It didn’t answer', art: 'wake', text: `It ${walls ? 'put a hand over the top and felt around' : 'put its fingers through the letterbox and felt around'}. Then it started knocking again. It was ${p.name}, and ${he(p)}’d turned. ${q.name} ${walls ? 'climbed up and put an end to it' : 'went round from the back and put an end to it'}.` }; }
        inside(); if (m.end === 'bit') { bite(true); return { title: `${p.name}’s home`, text: `“I’ll tell you,” said ${p.name}, “but you need to see this first.” ${He(p)} ${walls ? 'rolled up one sleeve and held out the arm' : 'put an arm through the letterbox, with the sleeve rolled up'}. There’s a bite on it. ${q.name} has let ${him(p)} in anyway.` }; }
        return { title: `${p.name}’s home`, text: `“${T ? 'Are you serious?' : `I was ${/^[aeiou]/i.test(p.job) ? 'an' : 'a'} ${/^PE/.test(p.job) ? p.job : p.job.toLowerCase()}. Are you serious?`}” said ${p.name}. “${m.camp ? g.camps?.some(o => o.id === m.camp) ? 'They let me go. Open the door, will you?' : 'They’ve all gone, and they left me there. Open the door, will you?' : `I’ve been hiding in a coal hole ${['all day', 'since yesterday'][day(g.t) - day(m.t)] || 'for two days'}. Let me in.`}”` }; } },
      { label: walls ? 'Leave it shut' : 'Don’t open it', act: () => { lift(g, -8); m.shut = Math.floor(g.t); m.due = dark(g.t) ? next_(g, 6) : Math.floor(g.t + 60); return { title: 'Nobody’s opened it', art: c.art, text: 'It’s still knocking. Three, then two.' }; } }
    ];
  },
  face(g, _, c) {
    const [p, q] = two(g, c.a, c.b), who = theirs_(c), rel = relOf(c), [he_, him_] = [he(who), him(who)]; if (!p || !q) return ONLY; const done = () => { dealt(g, c.gid); p.grief = { id: 0, name: `their ${rel}`, until: g.t + DAY }; };
    return [
      { label: `${p.name} goes out to ${him_}`, cost: `${He(p)} wants to be the one`, by: [c.a], mins: 10, risk: press(g, [p], 1, 1.1, .4, true), beats: [`${p.name} takes a hammer and goes out alone.`, `From the window, ${q.name} can see ${him(p)} talking to ${him_}.`, `${Up(he_)}’s turned to face ${p.name}.`], act: hit => { done(); if (hit) { const t = wound(g, p, some(g, 18, 36), 'saying goodbye', .4, He(p)); return { title: p.name, text: `${p.name} waited too long, and ${who} got hold of ${him(p)}. ${t} ${p.dead ? `${q.name} ran out and killed ${him_}.` : `${q.name} had to go out and finish it.`}` }; } p.mood = clamp(p.mood + 8); return { title: p.name, text: `It took ten minutes. ${p.name} came back in, said it was done, and asked to be left alone for a bit.` }; } },
      { label: `${q.name} does it, and ${p.name} doesn’t look`, by: [c.b, c.a], mins: 6, risk: press(g, [q], 1, .7, .4, true), beats: [`“Go inside,” says ${q.name}. “You don’t need to see this.”`, `${p.name} sits on the stairs and waits.`.replace('on the stairs', has_(c, 'upstairs') ? 'on the stairs' : 'in the kitchen')], act: hit => { done(); L.bond(g, p, q, 20); return hit ? `${q.name} did it, but ${who} got hold of ${him(q)} first. ${wound(g, q, some(g, 12, 26), 'doing somebody a kindness', .2, He(q))}` : `${q.name} did it. ${p.name} asked if it was quick, and ${q.name} said it was.`; } },
      { label: `Leave ${him_} where ${he_} is`, cost: `${Up(he_)} isn’t doing any harm`, act: () => { g.soft = { a: c.a, b: c.b, rel, name: who, gid: lamp(g) ? 0 : c.gid || 0, t: Math.round(g.t + DAY * (1 + R(g))) }; return `Nobody’s gone near ${him_}. ${p.name} has moved a chair over to the window.`; } }
    ];
  },
  gate(g, _, c) {
    const [p, q] = two(g, c.a, c.b), who = theirs_(c), [he_, him_] = [he(who), him(who)]; if (!p || !q) return ONLY; const more = up_(g).length > 2;
    return [
      { label: `Talk ${p.name} in, quietly`, cost: `${who} could get loose while you talk`, by: [c.b, c.a], mins: 10, slow: true, beats: [`“${p.name},” says ${q.name}, from the step. “Come on. Come inside.”`, `${p.name} doesn’t turn round.`, `${who} pulls towards them, and the washing line goes tight.`], act: () => { if (R(g) < .62) { L.bond(g, p, q, 14); return `${p.name} put the plate down and came in. ${q.name} went back out and dealt with it. ${p.name} hasn’t asked about it.`; } return `The knot came undone, and ${who} got to ${p.name}. ${wound(g, p, some(g, 24, 46), 'saying goodbye', .6, He(p))} ${q.name} killed ${him_} before ${he_} could do any more.`; } },
      { label: `${q.name} goes out and ends it`, by: [c.b], mins: 4, risk: press(g, [q], 1, .9, .4, true), beats: [`${q.name} picks up the spade.`, `“Don’t,” says ${p.name}. “Please.”`], act: hit => { L.bond(g, p, q, -34); p.mood = clamp(p.mood - 18); return `${q.name} killed ${who} with the spade${hit ? `, but ${who} got hold of ${him(q)} first. ${wound(g, q, some(g, 10, 24), 'ending it', .15, He(q))}` : '.'} ${p.name} went ${has_(c, 'upstairs') ? 'upstairs' : 'back in'} without saying anything.`; } },
      { label: `Let ${p.name} finish`, cost: 'To say goodbye', by: [c.a], mins: 20, risk: .3, beats: [more ? `They leave ${p.name} out there and wait in the kitchen.` : `${q.name} leaves ${him(p)} to it and waits in the kitchen.`, `${more ? 'They' : He(q)} can hear ${p.name} talking.`, 'After a while the talking stops.'], act: hit => { if (hit) { const t = wound(g, p, some(g, 22, 42), 'saying goodbye', .7, He(p)); return `${p.name} got too close, and ${who} got hold of ${him(p)}. ${t} ${q.name} ran out and killed ${him_}.`; } p.mood = clamp(p.mood + 16); return `${p.name} came in, washed up the plate, and put it away. “It’s done,” ${he(p)} said.`; } }
    ];
  },
  tins(g, _, c) {
    const [p, q] = two(g, c.a, c.b), at = c.at || 'the garage'; if (!p) return ONLY;
    return [
      { label: 'Bring them in', cost: 'One more to feed', by: [c.a], mins: 30, slow: true, beats: [`${p.name} goes back there to talk to them.`, `${He(p)}’s in there for twenty minutes.`, 'Two people come out. One of them’s shading their eyes.'], act: () => { const n = c.x || newcomer(g, 44); g.tins = null; joins(g, n, p); p.mood = clamp(p.mood + 14); return { title: `That makes ${living(g).length}`, text: `“This is ${n.name},” says ${p.name}. ${n.name} had been sleeping sitting up in there since the start, and ${he(n)} was asleep on our floor within five minutes.` }; } },
      { label: 'Let it carry on', cost: '2 food a day, for as long as they’re there', off: g.stock.food < 4, act: () => { spend(g, 'food', 2); g.tins = null; p.mood = clamp(p.mood + 8); if (q) L.bond(g, p, q, 12); g.lodger = { a: c.a, at, day: day(g.t), t: Math.round(g.t + DAY * (2 + R(g) * 3)) }; return `They’ve put two tins in a carrier bag for tomorrow, and left it by the back door. ${p.name} saw it, and said thank you.`; } },
      { label: 'It stops today', act: () => { g.tins = null; p.mood = clamp(p.mood - 16); if (q) L.bond(g, p, q, -14); return `${p.name} says ${he(p)}’ll stop. “They’ll think I’ve forgotten about them,” ${he(p)} said.`; } }
    ];
  },
  lead(g, _, c) {
    const [p, q] = two(g, c.a, c.b); if (!p || !q) return ONLY; const wins = (w, l, t) => { w.mood = clamp(w.mood + 13); l.mood = clamp(l.mood - 9); return t; }, rest = home(g).filter(o => o !== p && o !== q && !o.shut && !asleep(g, o)), off_ = l => has_(c, 'upstairs') ? `${l.name} went upstairs` : `${l.name} left the room`;
    return [
      ...(rest.length ? [{ label: 'Vote on it', by: [c.a, c.b], mins: 15, slow: true, beats: ['They tear up an old gas bill to write the names on.', 'Everybody folds theirs up and puts it in the saucepan.', `${rest[0].name} counts them twice, to be sure.`], act: () => {
        const a = 1 + rest.filter(o => L.tie(g, p, o) - L.tie(g, q, o) + R(g) * 24 - 12 > 0).length, b = rest.length + 2 - a, [w, l, x, y] = a > b || a === b && R(g) < .5 ? [p, q, a, b] : [q, p, b, a]; lift(g, 5); return wins(w, l, x === y ? `It was ${NUM[x] || x} ${x > 1 ? 'votes' : 'vote'} each, so they tossed a coin, and ${w.name} won. ${l.name} shook hands, but ${he(l)} isn’t happy about it.` : `${w.name} got ${NUM[x] || x} votes, and ${l.name} got ${y > 1 ? NUM[y] || y : 'one'}. ${He(l)} shook hands, but ${he(l)} isn’t happy about it.`); } }] : []),
      { label: `${p.name}’s got a point`, act: () => wins(p, q, `${p.name} hadn’t expected anybody to agree. ${off_(q)} without saying anything.`) },
      { label: `${q.name}’s right`, act: () => { L.bond(g, p, q, -10); return wins(q, p, `“Fine,” said ${p.name}, and ${has_(c, 'upstairs') ? 'went upstairs' : 'left the room'}.`); } },
      { label: 'Nobody’s in charge. We take turns', act: () => { L.bond(g, p, q, 8); lift(g, 2); g.turn = { a: c.a, b: c.b, n: did_(q), t: Math.floor(g.t + 3 * DAY) }; return `Neither of them’s completely happy with it, but they’ve both agreed. ${q.name}’s going out next.`; } }
    ];
  },
  cry(g, _, c) {
    const [p, q] = two(g, c.a, c.b), night_ = dark(g.t), walls = !!g.zone, there = c.st ? `on ${c.st}` : 'two streets away'; if (!p || !q) return ONLY; const x = c.x || newcomer(g, 45), more = f => (g.dead || []).filter(q => q.mode === 'noise' || q.mode === 'hunt').length > f, count = () => (g.dead || []).filter(q => q.mode === 'noise' || q.mode === 'hunt').length;
    return [
      { label: `${p.name} and ${q.name} go`, cost: `Over ${there}${night_ ? ', in the dark' : ''}`, by: [c.a, c.b], mins: 25, risk: risk_(hold(g, .34, true) + .04), beats: [night_ ? 'They go without a torch, so they won’t be seen.' : 'They keep close to the walls all the way there.', 'It’s coming from under a parked car.', 'The shouting’s stopped.'], act: hit => {
        const y = hit && (R(g) < .5 ? p : q), t = y ? ` One of the dead got hold of ${y.name} on the way back. ${wound(g, y, some(g, 16, 38), 'helping a stranger', .15, He(y))}` : '', k = R(g); L.bond(g, p, q, 10);
        if (k < .58) { joins(g, x, p); return { title: `That makes ${living(g).length}`, text: `There was ${seems(x)} under the car. ${He(x)}’d been shouting for ${his(x)} ${pick(g, ['brother', 'sister', 'son'])}, who went to find water yesterday and never came back.${t} They got ${him(x)} home, and ${he(x)} says ${his(x)} name’s ${x.name}.` }; }
        if (k < .8) { g.stock.medicine += 2; return { title: 'It was a phone', text: `There was a dead man under the car, and a phone in his coat. The alarm on it was a recording of a little girl shouting for him. There were some pills in his other pocket.${t}` }; }
        lift(g, -4); return { title: 'Too late', text: `The dead had got there before them, and there was nothing they could do.${t}` }; } },
      { label: 'Bang a pan, so they know which way to run', cost: 'They won’t be the only ones who hear', by: [c.a], mins: 6, slow: true, beats: [`${p.name} leans out of the ${has_(c, 'upstairs') ? 'top window' : 'window'} and bangs on a saucepan.`, 'The shouting’s stopped.', 'There’s somebody running.'], act: () => {
        const was = count(); stir(g, g.base.x, g.base.y, .22); const some_ = more(was); if (R(g) < .55) { joins(g, x, p); return { title: `That makes ${living(g).length}`, text: `${Up(seems(x))} got over the ${walls ? 'barricade' : 'back wall'} and in at the back door, too out of breath to talk. ${He(x)} says ${his(x)} name’s ${x.name}.${some_ ? ' Some of the dead heard the pan as well, and they’re coming this way.' : ' Nothing’s followed him.'.replace('him', him(x))}` }; }
        return `Whoever it was, they didn’t get here. The running stopped before they reached the end of the road.${some_ ? ' The dead heard the pan as well, and some of them are coming this way.' : ''}`; } },
      { label: 'Shut the window', act: () => { lift(g, -7); return 'They can still hear it with the window shut.'; } }
    ];
  },
  latch(g, _, c) {
    const [p, q] = two(g, c.a, c.b), who = theirs_(c); if (!p || !q) return ONLY; const keep = k => { g.latch = { k, a: c.a, b: c.b, name: who, t: next_(g, k === 'sit' ? 6 : 2) }; };
    return [
      { label: `${q.name} sits up with ${him(p)}`, cost: 'They’ll both be tired tomorrow', act: () => { keep('sit'); return `They’re going to sit up together tonight, and leave the bolt on.`; } },
      { label: 'Put a light in the window instead', cost: `${who} could see that from the end of the road. So could anybody`, act: () => { g.light = true; p.mood = clamp(p.mood + 15); return `${p.name} has put a lamp in the front window, and says ${he(p)}’ll leave the bolt alone.`; } },
      { label: 'Say nothing', cost: g.zone ? 'The door’s unbolted at night, but there are the barricades' : 'The door’s unbolted at night, and anything could get in', act: () => { keep('open'); return `Nobody’s said anything to ${him(p)}.`; } }
    ];
  },
  toll(g) {
    const n = home(g).filter(p => p.hp > 35 && !p.shut).length, h = hour(g.t), walls = !!g.zone;
    return [
      { label: 'Pay him', cost: '8 food', off: g.stock.food < 8, act: () => { spend(g, 'food', 8); lift(g, -5); g.toll = { paid: true, t: Math.round(g.t + DAY * (5 + R(g) * 3)) }; return 'He counted them, said thank you, and left.'; } },
      ...(n < 3 ? [] : [{ label: 'Show him how many of us there are', cost: `${Up(NUM[n] || String(n))} of us, ${walls ? 'along the top of the barricade' : 'at the windows'}`, mins: 5, risk: risk_(.62 - .085 * n, .06), beats: [walls ? 'They all climb up where he can see them.' : 'They all go to the windows and pull back the curtains.', 'They hold up whatever they’ve got.', 'He’s counting them.'], act: hit => { if (hit) { g.toll = null; const t = hurt(g, null, 'fighting for the house'), k = Math.min(6, Math.floor(g.stock.food * .3)); spend(g, 'food', k); return `It didn’t put him off. ${walls ? 'The two with the bats came over the barricade.' : 'One of them smashed the front window with his bat, and they climbed in.'} ${t}${k ? ` They got away with ${k} food.` : ' They left when they saw there was nothing to take.'}`; } lift(g, 9); g.toll = null; return `He had a good look, said good ${h < 12 ? 'morning' : h < 17.5 ? 'afternoon' : 'evening'}, and went.`; } }]),
      { label: walls ? 'Say no' : 'Say no, and bolt the door', cost: 'He knows where we live', act: () => { g.toll = { t: Math.round(g.t - g.t % DAY + DAY * (R(g) < .5 ? 1 : 2) + H * (1 + R(g) * 3)) }; return '“That’s a shame,” he said. “We’ll come back when you’ve had a think.”'; } }
    ];
  }
};

/* What could happen today, and how likely, for lives.js */
export function stories(g, h, up, once) {
  const d = day(g.t), many = up.length, a = pick(g, up), other = p => L.closest(g, p, up), any = p => pick(g, up.filter(q => q !== p)), settled = up.filter(p => g.t - (p.from || 0) > 3 * DAY), hopes = settled.filter(p => !p.lost?.found), room = living(g).length < L.beds(g) + 2;   // been here long enough to have habits
  const t = g.tins, fed = t && t.n > 2 && h > 6 && h < 12 && many > 1 && up.find(p => p.id === t.a), most = [...settled].sort((x, y) => did_(y) - did_(x))[0], least = [...settled].sort((x, y) => did_(x) - did_(y))[0];
  return [
    ['face', d >= 3 && many > 1 && h < 19 && !g.soft && up.some(p => !p.lost?.found) && S.around(g, g.base.x, g.base.y, 260).length && once('face', 9) ? 3.2 : 0, () => { const p = a.lost?.found ? up.find(p => !p.lost?.found) : a; return { a: p.id, b: other(p).id, ...kin(g, p) }; }],
    ['tins', fed && room ? 9 : 0, () => ({ a: fed.id, b: any(fed).id, n: t.n, at: t.at })],
    ['lead', d >= 4 && many > 3 && most && did_(most) > 3 && did_(least) * 2 <= did_(most) && once('lead', 11) ? 1.8 : 0, () => ({ a: most.id, b: least.id })],
    ['cry', d >= 2 && many > 2 && h >= 18 && room && once('cry', 6) ? 4 : 0, () => { const f = up.filter(p => p.hp > 45 && p.tired < 85), p = f[0] || a; return { a: p.id, b: (f.find(q => q !== p) || any(p)).id }; }],
    ['latch', d >= 4 && many > 2 && settled.length > 1 && hopes.length && !g.light && !g.latch && once('latch', 20) ? 1.5 : 0, () => { const p = pick(g, hopes); return { a: p.id, b: pick(g, settled.filter(q => q !== p)).id, ...kin(g, p) }; }],
    ['toll', !g.camps?.length && d >= 5 && many > 1 && !g.toll && h < 18 && g.stock.food >= 8 && once('toll', 10) ? 1.8 : 0, () => ({})]
  ];
}
// Somebody's been taking two tins a day to somebody they haven't told anybody about. It really goes, and it's noticed after a few days
function feeding(g, h) {
  if (h < 5 || h >= 6) return; const d = day(g.t), up = home(g).filter(p => !p.shut && !p.sick && p.hp > 45);
  if (!g.tins) { const w = up.filter(p => g.t - (p.from || 0) > 2 * DAY); if (d < 3 || up.length < 3 || !w.length || g.lodger || g.stock.food < 9 || g.tinned === d || d - (g.had?.tins ?? -99) < 12) return; g.tinned = d; if (R(g) < .13) g.tins = { a: pick(g, w).id, at: lair(g), n: 0, day: 0 }; else return; }
  const t = g.tins, p = P(g, t.a); if (!p || p.dead || t.n > 12) { g.tins = null; return; } if (t.day === d || !up.includes(p) || g.stock.food < 4) return; t.day = d; t.n++; spend(g, 'food', 2); note(g, t.n > 1 ? 'Another two tins have gone from the kitchen.' : 'There are two tins missing from the kitchen.');
}
// The door's been left unbolted, or two of them are sitting up so that it isn't
function unbolted(g, h) {
  const l = g.latch, p = P(g, l.a), q = P(g, l.b), in_ = x => x && !x.dead && !x.shut && home(g).includes(x), t = h < 12 ? h + 24 : h; if (!in_(p) || l.k === 'sit' && !in_(q)) { if (g.t > l.t) g.latch = null; return false; }
  if (l.k === 'sit') {
    if (t >= 22 && g.t < l.t) { p.roused = q.roused = g.t + 30; return false; } if (g.t < l.t) return false; g.latch = null; if (h > 12) return false; L.bond(g, p, q, 20); p.mood = clamp(p.mood + 10); for (const x of [p, q]) x.tired = clamp(x.tired + 14);
    L.post(g, { kind: 'news', title: 'The front door', text: `They sat ${g.base.floors > 1 ? 'on the bottom stair' : 'by the front door'} with a blanket till it got light, and the bolt stayed on. ${p.name} talked about ${l.name} for most of the night.`, art: 'bolt', who: [p.id, q.id], sound: 'door', ok: 'Carry on' }); return true;
  }
  if (g.t < l.t) return false; g.latch = null; if (h >= 5) return false; const w = home(g).find(x => x !== p && x.task === 'watch' && x.name !== g.dozed && !x.shut), near = S.around(g, g.base.x, g.base.y, 120).length;
  if (w) { L.bond(g, p, w, 12); p.mood = clamp(p.mood + 4); L.post(g, { kind: 'news', title: 'The front door', text: `${p.name} came down at two in the morning to unbolt the door, and ${w.name} was on watch. ${w.name} put the bolt back on, and sat with ${him(p)} for a while.`.replace('came down', g.base.floors > 1 ? 'came down' : 'got up'), art: 'bolt', who: [p.id, w.id], sound: 'door', ok: 'Carry on' }); return true; }
  if (g.zone || R(g) > Math.min(.75, .25 + near * .06)) { note(g, `${p.name} unbolted the front door again in the night. Nothing came in.`); return false; }
  rouse(g, 60); const cut = ['Something’s got in. It’s by the front door.', 'Light the lamp'], told_ = { title: 'The front door', art: 'bolt', who: [p.id] }; g.snagged = g.t; g.hurts = null;
  if (R(g) < .4) { p.mood = clamp(p.mood + 4); L.post(g, { kind: 'done', text: `It was only a fox. But ${p.name} saw how easily it got in, and ${he(p)}’s put the bolt back on.`, told: told_, cut, was: 'latch' }); return true; }
  const was = g.people.filter(x => x.dead).length, t_ = hurt(g, null, 'when they got in'), left = home(g); note(g, `One of the dead got in at the front door in the night. ${t_}`, 'hurt'); L.post(g, { kind: 'done', text: `It wasn’t ${l.name}. It was one of the dead. ${t_}${left.length ? ` ${left.length > 1 ? 'They' : left[0].name} killed it by the front door${p.dead ? '' : `, and ${p.name}’s put the bolt back on`}.` : ''}`, told: told_, cut, hit: true, hurt: g.hurts || 0, was: 'latch', ...(g.people.filter(x => x.dead).length > was && { died: true }) }); g.hurts = null; return true;
}
// The man in the clean coat. If nobody paid him he comes back in the small hours, and somebody might hear
function callers(g, h) {
  const t = g.toll, at = home(g).filter(p => !p.shut), up = up_(g);
  if (t.paid) { if (h < 8 || h >= 19) return false; g.toll = null; if (g.stock.food < 8 || at.length < 2 || !up.length) return false; demand(g, 'toll', null, { again: true }); return true; }
  if (t.took) { const f = up[0]; if (h < 6 || !f) return false; g.toll = null; const w = t.dozed && P(g, t.dozed), got = sentence(list(t.took)); L.post(g, { kind: 'news', title: 'He came back', text: `${f.name} got up and found the front door open. They came in the night, and nobody heard them. ${w ? `${w.name} was meant to be on watch, and had gone to sleep. ` : ''}${got ? `They’ve taken ${got}.` : 'They didn’t find anything to take.'}`, art: 'pantry', who: [f.id], sound: 'glass', ok: 'Carry on' }); note(g, `The man in the clean coat came back in the night${got ? `, and took ${got}` : ''}.`, 'hurt'); return true; }
  if (h < 1 || h >= 5) return false; const w = at.find(p => p.task === 'watch'), on_ = w && w.name !== g.dozed, ear = on_ ? w : at.find(p => p.traits.includes('sleeper')), dog = g.kit.dog; g.toll = null;
  if (at.length && (ear || dog)) { rouse(g, 40); g.boards = Math.max(0, g.boards - 1); lift(g, 3); L.post(g, { kind: 'news', title: 'He came back', text: `${on_ ? `${ear.name} was on watch, and heard somebody` : ear ? `${ear.name} woke up and heard somebody` : 'The dog started barking. There was somebody'} at the front door with a crowbar. It was the man in the clean coat, with the same two. They ran for it when ${at.length > 1 ? 'the lights came on' : `${at[0].name} shouted`}.`, art: 'coat', who: ear ? [ear.id] : [], sound: 'thud', ok: 'Go back to bed' }); note(g, 'The man in the clean coat came back, and somebody heard him.', 'won'); return true; }
  const bag = Object.fromEntries(['food', 'water', 'materials'].filter(k => g.stock[k] >= 4).slice(0, 2).map(k => [k, Math.ceil(g.stock[k] * .25)])); for (const x in bag) spend(g, x, bag[x]); g.boards = Math.max(0, g.boards - 4); g.toll = { took: bag, t: g.t, ...(w && { dozed: w.id }) }; return false;
}
/* Things that were left to sort themselves out, and have. True if something's come of one */
export function comes(g, h) {
  if (returns(g)) return true; feeding(g, h);
  if (g.soft && g.t >= g.soft.t && (h >= 20 || h < 6)) { const s = g.soft, w = two(g, s.a, s.b); g.soft = null; if (w.length === 2 && w.every(p => home(g).includes(p) && !p.shut && !p.sick)) { for (const p of w) p.roused = Math.max(p.roused || 0, g.t + 40); demand(g, 'gate', null, { a: s.a, b: s.b, rel: s.rel, name: s.name, gid: s.gid }); return true; } }
  if (g.lodger) {
    const l = g.lodger, p = P(g, l.a), at = l.at || 'the garage'; if (!p || p.dead) g.lodger = null; else if (h >= 5 && home(g).includes(p) && !p.shut && !p.sick && l.day !== day(g.t)) {
      l.day = day(g.t); if (g.t < l.t) { if (g.stock.food >= 4) { spend(g, 'food', 2); note(g, `${p.name} took two tins round to ${at}.`); } } else if (h < 12) { g.lodger = null; p.roused = Math.max(p.roused || 0, g.t + 30); g.stock.fuel += 5; g.stock.ammo += 4; note(g, `Something left in ${at}: 5 fuel and 4 ammunition.`, 'find'); L.post(g, { kind: 'news', title: 'Nobody there', text: `${p.name} took the tins round this morning, and there was nobody in ${at} any more. They’d left a petrol can and a box of shells just inside the door, with a note. “Thank you for the food,” it says. ${p.name}’s brought it all home.`, art: 'shed', who: [p.id], sound: 'good', bag: { fuel: 5, ammo: 4 } }); return true; }
    }
  }
  if (g.latch && unbolted(g, h)) return true; if (g.toll && g.t >= g.toll.t && callers(g, h)) return true;
  if (g.turn) { const { a, b, n, t } = g.turn, p = P(g, a), q = P(g, b); if (!p || !q || p.dead || q.dead) g.turn = null; else if (did_(q) > n) { g.turn = null; L.bond(g, p, q, 10); p.mood = clamp(p.mood + 6); note(g, `${q.name} took ${his(q)} turn going out, like ${he(q)} said ${he(q)} would.`); } else if (g.t > t && h >= 9 && h < 20 && home(g).includes(p) && home(g).includes(q)) { g.turn = null; L.bond(g, p, q, -14); p.mood = clamp(p.mood - 8); L.post(g, { kind: 'news', title: 'Whose turn is it?', text: `${q.name} said ${he(q)}’d go out next, and that was three days ago. ${He(q)} still hasn’t been. ${p.name} isn’t speaking to ${him(q)}.`, art: 'chair', who: [p.id, q.id], sound: 'door', ok: 'Carry on' }); return true; } }
  if (g.refused && g.t >= g.refused.t && h >= 8 && h < 20) { const r = g.refused, w = up_(g)[0], q = (g.dead || []).filter(q => q.told && Math.hypot(q.x - g.base.x, q.y - g.base.y) < 320).sort((a, b) => Math.hypot(a.x - g.base.x, a.y - g.base.y) - Math.hypot(b.x - g.base.x, b.y - g.base.y))[0]; if (!q) return false; g.refused = null; if (!w) return false; lift(g, -5); L.post(g, { kind: 'news', title: 'One of them’s got a bag', text: `There’s a crowd of the dead on ${roadon(q.x, q.y)}, and one of them’s carrying ${r.bag}. ${w.name} saw it first. It’s the ${he(r.name) === 'she' ? 'woman' : 'man'} who knocked on our door and asked to come in.`, art: 'lurk', who: [w.id], sound: 'groan', ok: 'Come away from the window' }); return true; }
  return false;
}
/* What it did to somebody, in words. Never a number, and never the same twice running. How they came by it matters as much as how bad it is, and so
   does where they were: nobody hits a kerb in the hall */
const HARM = {
  open: ['{a} got {a.his} arm up in time, but it’s cut open to the elbow.', '{a} got pulled over by the hair, and {a.his} head’s bleeding where {a.he} landed on it.', '{a} went down, and took too long to get up again. There’s blood all over {a.his} arm.', ['two', '{a}’s holding one hand in the other, and won’t let anybody look at it.'], '{a}’s been cut right across the back, through {a.his} coat.'],
  cut: [['two', '{a}’s bleeding. {a.He} keeps saying it’s only a scratch, and not a bite.'], ['alone', '{a}’s got a long scratch down one arm, and it’s bleeding.'], '{a}’s bleeding down the back of one leg.', 'There’s blood all down {a}’s neck.', '{a}’s bleeding, but {a.he}’s still standing.'],
  blunt: [['road', '{a} hit the kerb face first, and {a.he}’s lost a tooth.'], ['home|street', '{a} got pushed back against a wall, and {a.he}’s having trouble breathing.'], '{a} went over sideways, and can’t lift {a.his} arm.', '{a} got knocked flat on {a.his} back, and it hurts {a.him} to breathe.'],
  shaken: ['{a}’s coat is ripped open, and {a.he}’s bruised all down one side.', '{a} got dragged about ten feet before {a.he} kicked free.', '{a} got grabbed by the throat. You can see the marks.'],
  again: ['It’s the same side {a} was already hurt on, and it’s worse now.', '{a} was already hurt, and {a.he} can hardly stand up now.'],
  reopened: ['{a}’s bandage has come off, and the wound’s opened up again.', 'It’s {a}’s old wound. It’s opened up again.'],
  glass: [
    ['van', '{a} cut {a.his} hand open on something sharp in the back of the van.'], ['van', 'One of the van doors swung back and cut {a}’s head open.'], ['shoot mine', 'The gun kicked back into {a}’s face, and {a.he}’s bleeding above one eye.'], ['shoot street|home', 'A bit of brick came off the wall and hit {a} in the face. It’s bleeding a lot.'], ['shoot !mine !home', 'One of the shots came back off the ground and hit {a} in the leg. It’s bleeding a lot.'], ['people', 'One of them caught {a} across the back of the head. It’s bleeding a lot.'], ['people', '{a} got hit in the face, and it’s split {a.his} eyebrow open.'], ['cars', '{a} cut {a.his} leg open on a piece of bumper.'], ['cars', 'There was broken glass on one of the bonnets, and {a} put {a.his} hand down on it.'],
    ['!van !shoot !people !cars built|home', '{a} put {a.his} hand through a window. There’s glass in it.'], ['!van !shoot !people !cars built !home', '{a} cut {a.his} leg open on some railings.'], ['!van !shoot !people', '{a} fell on something sharp, and {a.he}’s cut {a.his} hand open.'], ['!van !shoot !people', '{a}’s cut {a.his} hand open.']
  ],
  drop: [
    ['van', 'Some of the boxes came down on {a}, and {a.he} can’t lift {a.his} arm.'], ['van', '{a} slipped getting down out of the van, and {a.he}’s hurt {a.his} knee.'], ['shoot mine', 'The gun kicked back harder than {a} expected, and it’s hurt {a.his} shoulder.'], ['shoot mine', '{a} went over backwards with the first shot, and landed on {a.his} elbow.'], ['shoot !mine !home', '{a} fell over backing away from them, and {a.he}’s hurt {a.his} wrist.'], ['shoot !mine !home', '{a} came down badly on one side, getting out of the way of them.'], ['shoot !mine home', '{a} fell over a chair, getting away from the window. {a.He}’s hurt {a.his} wrist.'], ['people', 'One of them hit {a} in the ribs, and it hurts {a.him} to breathe.'], ['people', '{a} got knocked down and kicked.'], ['cars', '{a} slipped off one of the cars and landed on {a.his} back.'],
    ['!van !shoot !people !cars dark', '{a} couldn’t see where {a.he} was going, and fell down some steps.'], ['!van !shoot !people', '{a} came down badly. {a.His} wrist might be broken.'], ['!van !shoot !people', '{a} turned {a.his} ankle, and {a.he} can’t put much weight on it.'], ['!van !shoot !people', '{a} came down badly on one side.']
  ],
  burnt: ['{a}’s burnt both hands.', ['two', '{a}’s sleeve caught fire. They got it out, but {a.his} arm’s badly burnt.'], ['alone', '{a}’s sleeve caught fire. {a.He} got it out, but {a.his} arm’s badly burnt.'], '{a} got too close to it, and {a.he}’s burnt down one side.']
};
export const LAST = {
  siege: [['two', '{a} was the last one still holding on. {a.He} didn’t make it.'], ['two', '{a} held them off until {b} got there. {a.He} didn’t make it.'], '{a} held them off for as long as {a.he} could. {a.He} didn’t make it.'],
  road: [['two !few', '{a} told {b} to keep going. {a.He} didn’t make it.'], ['two !few', '{a} was at the back, and they caught up with {a.him}. {a.He} didn’t make it.'], ['two !few', 'It looked for a moment as if {a} had got through. {a.He} didn’t make it.'], ['two few', '{a} was the first one in. {a.He} didn’t make it.'], ['two few', 'It got {a} by the neck before {b} could get to {a.him}. {a.He} didn’t make it.'], ['alone !few', 'There were too many of them, and there was nobody there to help {a}. {a.He} didn’t make it.'], ['alone !few', '{a} got most of the way clear before they caught {a.him}. {a.He} didn’t make it.'], ['alone few', '{a} went in there on {a.his} own, and there was nobody to help {a.him}. {a.He} didn’t make it.']],
  home: [['three', '{a} got between it and everybody else. {a.He} didn’t make it.'], ['three', '{a} was the nearest. {a.He} didn’t make it.'], ['two', 'It got hold of {a} before {b} could reach {a.him}. {a.He} didn’t make it.'], ['alone', 'There was nobody there to help {a}. {a.He} didn’t make it.']],
  people: ['They hit {a}, and kept hitting {a.him}. {a.He} didn’t make it.', '{a} hit {a.his} head on the way down. {a.He} didn’t make it.'], burnt: ['{a}’s clothes caught fire, and there was no way to put it out in time. {a.He} didn’t make it.'], fall: ['{a} fell, and hit {a.his} head. {a.He} didn’t make it.']
};
// What happened to them, from what they were doing (`how`), and where they were when it did
const cause = (g, p, r, how) => { const rest = r ? r.who.map(id => P(g, id)) : home(g), others = rest.filter(q => q && q !== p && !q.dead && !q.shut), in_ = /^(a fight in|cornered in|getting (clear in|out of)|climbing out|clearing a building|grabbing|when |in (?!a |the (road|dark|street))|defending|sitting)/.test(how), f = here(g, r).filter(k => !['alone', 'two', 'three', ...(in_ ? ['road', 'wide', 'path', 'grass', 'park'] : [])].includes(k)); f.push(others.length ? 'two' : 'alone'); if (others.length > 1) f.push('three'); if (in_ && !f.includes('home')) f.push('home'); if (r && f.includes('road') && f.includes('built')) f.push('street'); for (const [k, re] of [['people', /fighting for the house|robbing|gunfight|mugg|a fight(?! in)/], ['shoot', /shooting/], ['van', /van$/], ['cars', /blocked road|wrecked car/], ['mine', g.fired === p.id ? /shooting/ : /^$/], ['few', /out of a house/]]) if (re.test(how)) f.push(k); return [f, others]; };
export const harm = (g, p, n, had, teeth, how = '', r = null) => { const bad = n > 24, [f] = cause(g, p, r, how), k = /on fire/.test(how) ? 'burnt' : had ? bad ? 'again' : 'reopened' : p.wound ? !teeth ? 'glass' : bad ? 'open' : 'cut' : !teeth ? 'drop' : bad ? 'blunt' : 'shaken'; g.hurts = p.id; return fill(next(g, 'harm' + k, HARM[k], f), p); };
export const last = (g, p, how, r) => { const [f, [q]] = cause(g, p, r, how), k = f.includes('people') ? 'people' : /on fire/.test(how) ? 'burnt' : /fall|climbing|blocked|^going through|breaking in|heavy/.test(how) ? 'fall' : r || /crowd away|road|street/.test(how) ? 'road' : /barricade|door/.test(how) ? 'siege' : 'home'; return fill(next(g, 'last' + k, LAST[k], f), p, q); };
