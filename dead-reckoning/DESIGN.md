# Dead Reckoning: design document

*A zombie-apocalypse management game played on the real map of London, for your phone.*

**Where it's up to:** Phases 0 to 4 are built. Since then it's been given a new look (London in 3D, photographs for people, far less on the screen), scenes that make you wait to find out, ground you have to scout, consequences for holding too much, many more uses for a building, hunting in the parks, other groups, and a say in what kind of group yours is. Phase 5, all of London, is next.

## 1. The game in short

London has fallen. You pick any real building in the city as your base and try to keep a small group alive. The supermarket you'd raid is a real supermarket, where it really is. So is the hospital, the builders' merchant and the bridge you'd want to block.

Three ideas make it more than a management game with a map behind it:

1. **Knowing London helps.** Every building's use is on the map from the start, because you'd know it. What's *inside* it now, you don't know until someone goes to look.
2. **The place you pick sets the difficulty.** Nobody hand-designs the levels. Soho is full of supplies and full of the dead. Kew is quiet and you'll be hungry.
3. **You take ground by closing streets.** Barricade the right roads and everything inside the loop becomes yours. Rivers, railways and bridges do some of the work for you, as they would in life.

## 2. The map: how we get real data

This was the biggest unknown, so I tested it. **It works, it's free, and it needs no server.**

![Real London data at phone size](docs/map-test.png)

*London Bridge, drawn from the real data at phone size. Red: medicine (the largest block is part of Guy's Hospital). Dark green: food, including Borough Market. Pale green: pubs, cafés and restaurants. Orange: tools and materials. Teal: gear and electronics. Brown: libraries and colleges.*

### Where it comes from

Two free sources, each used for what it does best:

- **OpenStreetMap, for what each place is.** Volunteers tag shops, chemists, pubs, police stations and so on by hand. I used the ready-made London extract from BBBike.
- **Overture Maps, for building shapes, roads, parks and water.** Its shapes are mostly OpenStreetMap's own, with gaps filled by Microsoft.

Overture also has its own business listings. I compared the two, and OpenStreetMap was clearly better:

| | OpenStreetMap | Overture listings |
|---|---|---|
| Food shops sitting exactly on a building | 95% | 63% |
| Hardware and DIY shops listed | 995 | 6,498, but only 10% match a shop on OpenStreetMap |
| Boots branches found | 238 | 291, including its opticians |

So OpenStreetMap decides what a building is, and Overture only fills in missing branches of chains we recognise.

### What I measured

- **1.46 million buildings**, ignoring sheds and anything else under 25 m².
- **The whole of London is 64 MB**, including search and postcodes. A tighter custom format would get the map itself to about 20 MB if we ever need it.
- **Your phone loads only what you look at.** A tile roughly 1.5 km across is usually about 70 KB, and up to 290 KB in the very centre.
- **It fits on GitHub Pages.** With this added, your published games total about 245 MB and the limit is 1 GB.

### How each building gets its use

The game tries these in order and stops at the first that fits:

| Step | Source | Share of buildings |
|---|---|---|
| 1 | A shop or service we recognise | 2% |
| 2 | The building's own type (house, school, church…) | 48% |
| 3 | The zone it stands in (residential, industrial…) | 48% |
| 4 | Nothing known: a guess from its size | 2% |

Step 1 is only 2% of buildings, but that is about 33,000 places to raid.

### What was cleaned up

- **Big sites are filled in.** A hospital or school boundary marks all of its buildings, and a shop in the lobby doesn't turn the hospital into a shop.
- **Many shops under one roof** become a shopping centre, a market or a row of shops, and remember everything inside.
- **Missing chain branches are borrowed.** 172 branches of well-known chains came from Overture where OpenStreetMap had none nearby.
- **Private names stay out.** Only well-known chains are taken from Overture, because many of its other listings look like firms registered to a home address.
- **Heights are patchy.** Only 39% of buildings have one. The rest are estimated from similar buildings nearby.

### What I ruled out

- **Google Maps:** its terms ban bulk downloading and storing places data, which is exactly what this game needs.
- **Live map services:** they'd make the game depend on someone else's server, and it wouldn't work offline.
- **Ordnance Survey's free data:** good building shapes, but no shop types. A fallback only.

### Licence

Free to use. The game must credit "© OpenStreetMap contributors" and Overture's other sources, and because the site is public, our processed map must stay under the same open licence (ODbL). One credits screen covers it.

## 3. How it plays

### The clock

The game runs on a clock you can pause, with normal and fast speeds. A day lasts about 8 minutes at normal speed. It pauses itself whenever you have a decision to make, but keeps going while you look round the house. Nothing happens while the app is closed, and there are no real-world waiting timers.

- **Morning:** see what the night cost you and set everyone's jobs.
- **Day:** send out runs, build, clear, claim ground.
- **Dusk:** get people home.
- **Night:** the dead are more active, noise carries, and attacks come.

### Choosing your base

Search or scroll to any building and tap it. You see four ratings, all worked out from real data:

- **Room:** floor area, so how many people it sleeps.
- **Strength:** what kind of building it is.
- **Cover:** how hemmed in it is, and how few streets run past.
- **Supplies:** what's within ten minutes' walk along real streets, so the far bank of the river doesn't count unless there's a bridge.

These vary a lot without any design work. Counts within 500 m, from OpenStreetMap before any clean-up:

| Start | Buildings | Food | Medicine |
|---|---|---|---|
| Soho | 1,646 | 66 | 17 |
| Brixton | 1,423 | 67 | 3 |
| Tower of London | 315 | 10 | 4 |
| Biggin Hill | 923 | 4 | 2 |
| Kew Gardens | 117 | 0 | 0 |

### Supplies

Six things to manage, plus morale: **food, water, medicine, materials, fuel, ammunition.**

| Real place | What it gives |
|---|---|
| Supermarkets, corner shops | Food |
| Pubs, cafés, restaurants | A little food, but they're everywhere |
| Boots, chemists, GPs, hospitals, vets | Medicine |
| B&Q, Screwfix, builders' merchants, industrial units | Materials and tools |
| Petrol stations, garages | Fuel |
| Police stations, barracks | Weapons and ammunition; the most dangerous places to go |
| Outdoor and sports shops | Gear: carry more, move quieter |
| Libraries, colleges | Train skills |
| Homes | A bit of anything |
| Parks, woods, cemeteries | Fresh meat, if you can catch it |
| Thames, canals, reservoirs | Water, once you can clean it |

**Supplies run out for good.** An emptied shop stays empty, so your surroundings are slowly used up. That is what pushes you to expand, farm or move.

### Scouting runs

1. Tap a target, or several for a round trip.
2. Pick who goes, one to four people.
3. Send them.
4. Watch them walk the real streets there.
5. **Go in with them.** You play the inside of the building yourself.
6. Get them home.

**Walking is the dangerous part.** Within about 850 metres of home you can see the crowds and plan round them. Past that nobody knows what's there, and every hundred metres might have something in it. Trips are planned with that in view: the building says how far and how often they'd meet trouble, whoever'd be on their own says what they think of it, and nobody sets off on a walk they'd be too tired to get home from (about five kilometres each way, fresh). Alone, it goes badly more often and hurts more.

Trouble on the way comes as short choices: *"The road's blocked at the junction. Go round, or push through?"* You see the risk before choosing. A long run may mean a night away from home.

### Keeping going

When they come out with room in the bags, and there's somewhere worth trying close by, you're asked: one or two buildings, how far, what's probably in there and how risky it is, against going home now with what they've got. It gets riskier as they go on. They get tired, they've made a noise, and it gets dark.

### Inside a building

The floor plan is cut from the building's real outline, so a corner shop is a corner shop and the hospital is enormous. Rooms are dark until you step into one.

- **Every move is a turn.** Step into a room, take something, force a box, fight, wedge a door.
- **Noise is the clock.** Everything you do adds to it. Sleepers wake, and in the end the street hears and comes in.
- **You hear before you see.** A door with something behind it is marked, but not with how many.
- **Bags are small.** What you leave is still there next time.
- **You always choose when to go**, and that is the whole game: one more room, or out.

A search takes a minute or two. The clock then races until they're on the way home.

### What to do next

One person at a time says what's worrying them, and points at a real place: a shop, a street to close, somebody's mum. One button does it. You can ignore them all.

Some of it is personal. Each game, somebody has a relative at a real address nearby. They might be alive. They might have left a note. They might be standing in the front room.

### Your people

Survivors are named individuals with a former job, one main skill, two traits, and a health and tiredness state. Skills are **scavenge, fight, build, heal, grow**. Death is permanent.

You find people out on runs, and where you find them fits who they were: a nurse near a hospital, a mechanic near a garage. Every new arrival is a pair of hands and another mouth.

**You say what gets done. They sort out who does it.** Home is a list of jobs, each a picture with the people on it at work, a bar that fills, and when it'll be done. The last thing you ask for goes first. They rest when they're tired and take turns at the window at night. You can ask for somebody by name, but you never have to.

**Nothing stops without saying why.** No materials, dark outside, everybody worn out, the dead at the door: every stopped job gives its reason in words, with a button that does something about it. The same reason is on the map beside the barricade, and along the bottom of the screen.

**They don't always wait to be told.** Everybody has a nature, and you find out what it is the first time it matters. One goes back for people whatever anybody says. One runs when it gets bad, and leaves the others there. One walks straight at a horde with a bit of pipe. One can't turn anybody away from the door, and one goes out alone in the morning without saying. You don't get a say in that part. You do get a say in what happens next, and once you know what somebody's like, you can choose who goes with whom.

**Morale is the whole house's.** It has four levels, with the reasons listed: who died, who left, what's running out, what went well. When it's high, people help each other and jobs get done faster. When it's low, they row, fight, steal food, refuse to go out, fall asleep on watch and act on their own more often, and in the end a few of them pack their bags together. You can cook a proper dinner or give everybody the day off, but both cost you something, and neither fixes what's causing it.

### Expanding and reinforcing

- **Claim** a building next to one you hold: clear every room, then bar the door. Everything still in it is yours, carried or not.
- **Reinforce** it: boarded windows, barred doors, a watch post. Taller buildings see further.
- **Fit it out:** pantry, rain butts, bunk room, sick bay, workshop, watch post, gun room. Each says what it will do for you and what it costs, before you choose. You can choose without the materials: it waits, and says so. They're used up as the work goes. It takes one person about four hours, and the new room appears bit by bit. Your base has a spare room to start with, and every building you take adds another to the house.
- **More uses, as you grow.** Four people in a house need beds, water and a boarded door. Thirty people need somewhere to eat together, somewhere to argue and somewhere to drink. So the basics are always there, and the rest come up when you're big enough to need them: somebody asks for it, and from then on you can build it. There are five sizes of place, and Places says which you are and what the next takes.
- **One-offs.** Now and then a search turns up something enormous: arcade machines with a generator, a piano, a film projector, a set of brewing tanks, somebody’s model railway. You can carry it home, which usually takes two to four people, is slow, and can be heard streets away. Or take over the building it's in and leave it there. Either way it needs a building to itself, and no two games end up with the same ones.
- **Generators** use a fuel every two days. When there's none the place stops, and you can switch one off to save it.
- **Sheds are sheds.** Anything under 60 square metres that the map calls a shed or a garage only takes what would fit in one: a workshop, a gun cupboard, water butts, hens, a smokehouse, a cell.
- **Close streets:** when your barricades, buildings and natural barriers form a full loop, everything inside becomes a **safe zone** where the dead no longer wander in.

Closing streets is the signature mechanic, and was the riskiest to get right, because real streets are messy. So the game always knows which few barricades would shut your own street, and shows them as gaps to fill. Build them one at a time, all at once, or put one on any street you like. Rivers, railways and long walls count for free, so a good spot needs far fewer.

Each barricade starts as a chalk outline across the road and fills in with timber from one end. A small sign beside it says where it is in the line, who's on it or why it's stopped. When it's up it gets a tick. Once you're shut in, you grow by picking a finished one and pushing it further down its street, usually for about three new barricades. The old ones come down and give back their timber.

I tried this on 20 real bases across London. A first block takes 2 to 10 barricades, usually 4 to 7, and about 10 to 35 materials.

### Hunting

Every green place within about two and a half kilometres is somewhere to hunt: parks, commons, playing fields, allotments, woods and cemeteries. The bigger it is, the more lives in it. A square has pigeons, a few hectares has rabbits, a proper park has geese and muntjac, and somewhere like Richmond Park has deer. Tap one to see how big it is, what lives there and how much is left. It empties as you hunt it, and takes about a week to recover.

Hunters walk about until they see something, and then it's your choice: a quiet way that might miss, a loud way that won't, or leave it and hope for something bigger. Being out in the open for hours is the risk. Fresh meat goes off in two days, so it can't be hoarded without a smokehouse. A butcher's, a trapper's shed, kennels and an archery range all come from hunting.

### Zombies

- **Where they are** follows the real city: stations, shopping streets and tower blocks are thick with them, suburbs thinner.
- **Noise draws them.** Gunfire, engines and building work all carry. So do a generator, a music room and a busy pub. Rain covers a lot of it.
- **They're everywhere, and each one counts.** A few hundred of them stand about in the streets round your base, thick in some and thin in others. Every one is really there. They turn towards noise, and enough of them in one place becomes a horde. Clear a street and it's safer, by day and at night, for anybody walking through it and for the buildings on it, until more wander in after a few days. Leave them to gather and it gets worse.
- **You only know what you've seen.** A street nobody's been down could have anything in it, and the planner says so. What you saw this morning may have moved by tonight.
- **Hordes** are named after the street where you first met them, and they don't disappear. They shamble. They stand about in a street for hours, then shuffle on to the next one, so you plan round them: your usual way might be shut, and the long way costs daylight. Walk round a corner into one and it's go round, push through, draw them off or turn back. They may follow you. You see them coming if you have lookouts, and you remember where you last saw the rest, and which way they were going. Sometimes they gather right outside your door. They don't know you're in, and until they move on you're stuck: keep quiet and wait, draw them off, slip out the back, or fight.
- **Noise indoors** brings whoever's really outside. You see how many that is before you start, and make up your mind.
- **Closing a street shuts some of them in with you.** The road has to be cleared before it's safe, and only then can anybody check the houses.
- **Attacks** come down real roads to specific barricades. You choose who defends and what they do, round by round, and when to fall back.

### Other survivors

Two to four other groups live near you, each with somebody in charge, ground they hold and a way of doing things. Some want a fair deal, some want paying, some rob you, some are only frightened, and some are lying. Nobody tells you which. You find out by dealing with them, and what they've done to you is on their page from then on.

They come to your door, stop you on the road, leave signs, turn up at a building you're searching, take your people and attack at night. You can go to their gate and talk, pay, swap, make friends, ask them to come and live with you, tell them they're paying you, or go round the back and take what they've got. You can't take buildings on their ground.

### How it all fits together

Nothing works on its own. These are the main threads:

- **The dead.** How many are really about sets how dangerous a street is, how likely a night attack is, and what gets into your buildings outside the walls. Killing a lot of them means fewer hordes for a few days.
- **Spirits.** Hunger, wounds, deaths, a barricade going, people breaking in, what you did to somebody, and whether somebody's sister was alive all get into how people feel. How they feel sets how fast they work, how well they fight anybody or anything, whether they stay awake on watch, whether they fight each other, and whether they'll go outside at all.
- **People breaking in.** They have to get over the barricades, and somebody watching often puts them off. A dog or a light sleeper hears them too. A light in the window, a radio station or a hole in the barricade brings them sooner. Being feared puts them off, and makes everybody else keep away as well.
- **Being looked after.** A medic and a sick bay get people over a fever sooner, and fewer catch it. Thicker clothes help in every fight. Prisoners and dogs have to be fed, and somebody you're holding will get out if there's nowhere to lock them up.
- **Time to breathe.** Things that aren't urgent wait until it's been quiet for a while.

### What kind of group you are

There's a trader who comes round. You can swap with them, feed them, or rob them. If you rob them you have to decide what to do next: let them go and have everybody hear about it, give it back, or kill them so that nobody does. The same goes for anybody else you get the better of.

What you do adds up. People who are frightened of you leave you alone, hand things over and hesitate to rob you. Then the ones who've had enough get together. The person you killed turns out to have had a sister. Hard people come and ask to join, your softer people stop sleeping, and some leave. People who trust you give you better swaps, warn you about hordes, send people to you, and sometimes a whole group moves in, all of whom need feeding.

You can also sit everybody down and agree how you do things: help people, leave them alone, or take what you need. It changes what your own people do without asking, and who can bear to stay.

None of this is ever a number on the screen. It's what people say, and what they do.

The groups are fictional, and won't be based on real organisations, communities or places of worship.

### Losing and winning

If your base falls, survivors can flee and start again elsewhere with what they carry. You lose when nobody is left.

You can play on for as long as you like, with three goals to aim for:

- **Rebuild:** take back a whole borough. There are 33.
- **Escape:** ready a boat and get everyone down the Thames.
- **Cure:** gather what's needed from London's big hospitals.

### Suspense

**Nothing's told before it's happened.** Choose something dangerous and they go and do it. You watch it a line at a time. Sometimes it stops on a black screen and you have to tap to find out. Half way through it can go wrong, and then it's usually about two people and which of them gets hurt.

People get left behind. They might come back. They might come back bitten. Somebody's wife might be standing under the lamp post, turned, for days, and what you do about that comes back too.

### What you know

About 780 metres round home is clear from the start. Past that is fog. Walking somewhere clears it, and you can send somebody just to look. Places in the fog can't be raided until somebody's seen them.

### Holding too much

Every barricade and every building outside the walls wants watching. With too few people for it, the night watch misses things and the places outside get lost. Inside the walls, the houses nobody's checked may have something shut in them, and at night it can get out on your side. Going round them all is a job somebody can do.

### Look and feel

London itself, in 3D, at whatever time of day it is: long shadows, wet streets, lamps, fires. You can pick out your own people in their own coats, building, strolling, or sitting round a fire in the evening.

- **People** are photographs, made for the game. They look worse as they get worse.
- **There's very little on the screen.** The clock, four buttons, and one person at a time saying what's on their mind.
- **No footnotes about the data.** What you need to know, somebody in the house tells you.
- The pictures are made with a free model on our own machine, with no paid art services.

The map turns with two fingers. A compass appears when north isn't up, and tapping it puts north back.

## 4. How it's built

- **A web page**, like your other games, that you can add to your home screen.
- **MapLibre**, a free map engine, for drawing, pinch-zoom and street names. Phone speed is the first thing Phase 0 tests.
- **Two levels of detail.** Building by building around your base; the rest of London in 1 km squares, about 1,700 of them (already printed on the map, with street-atlas page numbers), each tracking hordes and who holds it. That keeps the whole city alive without draining the phone.
- **Small saves.** Only what has changed is stored on your phone. Phones can clear a website's storage, so you'll be able to export a save and load it back.
- **Offline play** for areas you've already opened.

### Publishing

- The game goes to the **`gh-pages` branch, in its own `dead-reckoning/` folder**, and touches nothing outside it.
- **`main` is never touched.**
- Source and this document live on the working branch.
- It will be at `georgefseager-pixel.github.io/frog-park/dead-reckoning/`.
- The map is rebuilt rarely, because each rebuild adds about 75 MB to the repository's history.

## 5. Phases

Each phase ends with something published that you can play on your phone. We don't start the next until the current one passes its test.

### Phase 0: The map

*All of London on your phone, with a use for every building.*

- Build the cleaned-up map from the two sources.
- Pan, zoom and search. Tap a building for its name, use and four ratings.
- "Make this my base" plants a flag and is remembered.
- First pass at the look.

**Passes when:** it moves smoothly on your phone, and streets you know well look right to you.

### Phase 1: Staying alive

*A small, complete survival game.*

- The clock, day and night, pause and speed.
- Four survivors, all six supplies, and hunger.
- Scouting runs along real streets, with choices on the way.
- Buildings that empty for good. Danger is a rating for each area, with no visible zombies yet.
- Saving, exporting a save, and losing.

**Passes when:** you want to play day 11 after reaching day 10.

### Phase 2: Holding ground

*The dead arrive, and you push outwards.*

- Visible hordes, noise and night attacks.
- Claiming, reinforcing and giving jobs to buildings.
- Barricades, closed streets and safe zones.
- Basic sound, because hearing them coming matters.
- **Taking a building** is something you do, never something that happens: get in, clear every room, be sure nobody's coming up the road, then bar the door. Run, and whoever was coming has it instead. It can be lost, and won back. Buildings stay as you left them.

**Passes when:** closing off your first block feels like a real win.

### Phase 3: People

*A group you care about.*

- **Everybody has a story,** told in three parts, a part at a time, when somebody sits down with them. One a day. If they die first, you never hear the end of it, and you're told so.
- **Spirits, with reasons.** Everybody's page says how they are and why, who they're close to, what they've told you and what they've done.
- **Friends and enemies.** People who go out together get closer, and look out for each other. Losing a friend hurts for days.
- **Goodbyes.** The evening after a death, the house stops. You decide who keeps what they carried.
- **Bites.** Some people say so. Some don't, and somebody might notice.
- **Illness** goes round the house unless you shut a door on it.
- **Hard choices at home:** one dose for two people, a knock at the door, a thief, a row, somebody packing a bag.
- **A bigger group,** up to 40 with enough buildings. A light in the window brings more people, and more of the dead.

**Passes when:** losing someone makes you wince.

### Phase 4: Other groups

*You're not the only ones.* **Built.**

- Hostile groups that expand, scavenge and hold territory.
- Trade, threats, raids, alliances and defectors.
- A reputation, and choosing how your own group behaves.

**Passes when:** you've had to change your plans because of a neighbour.

### Phase 5: All of London

*From one block to the city.*

- Vehicles, second bases, and moving your base.
- Farming in real parks. Seasons, with a hard winter.
- Travel by river, and by the real Tube tunnels: fast, dark and full of the dead.
- Taking back boroughs, and all three endings.

**Passes when:** you've finished one of the endings.

### Phase 6: Finish

- A gentle first few days that teach the game.
- Difficulty options and balance across very different starting places.
- Final art, sound and speed.

### How your idea maps to the phases

| Your idea | Phase |
|---|---|
| Pick any building in London | 0 |
| Real places by use | 0 |
| Manage resources, make choices | 1 |
| Scouting runs | 1 |
| Build up, expand, reinforce | 2 |
| Face zombies | 2 |
| Recruit survivors | 3 |
| Hostile groups with territory | 4 |

## 6. Main risks

1. **The map is slow on a phone.** Tested first, in Phase 0. If MapLibre can't cope, I write a simpler renderer around the 20 MB format.
2. **Closing streets is fiddly.** The first version asked for a whole ring at once, which was hard to read. Now it's one barricade at a time, and the game finds the gaps.
3. **Some areas are dull or impossible.** The base ratings warn you beforehand, and Phase 6 evens out the extremes.
4. **It grows too big to finish.** Each phase is a playable game by itself, so stopping early still leaves you with something.

## 7. Decisions made

- **A clock you can pause**, not turns.
- **Endless, with three optional goals:** rebuild, escape or cure.
- **Played straight:** tense and a bit bleak, with dry humour in the writing.
- **The name is *Dead Reckoning*.**
- **The map turns**, with no fixed up.
- **A building use takes up a whole building.** It's not realistic, but otherwise most of them would stand empty.
- **No paid art services** without your say-so.

---

*Sources: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Google Maps Platform terms](https://cloud.google.com/maps-platform/terms), [Overture places guide](https://docs.overturemaps.org/guides/places/). Map figures were measured from Overture release 2026-12-16.0 and the [BBBike](https://download.bbbike.org/osm/bbbike/London/) OpenStreetMap extract, both downloaded on 30 December 2026. Map data © OpenStreetMap contributors, Overture Maps Foundation, Microsoft, Meta, Foursquare.*
