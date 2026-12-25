# Froggy Village: game design document

13 December 2026

## Vision and pillars

Froggy Village is a phone city-builder where you run a town of 20 to 60 named frogs with one finger. You build the town, pick frogs up, toss them about, and drop them onto buildings to give them jobs. The frogs live whole lives: they are born, fall in love, have babies, get sick and die. Rabbits raid the town, and frogs die defending it. "Froggy Village" is a working title.

The game is Animal Crossing in look and Clash of Clans in pressure, with a streak of dark comedy.

**Five pillars.** Every feature should serve at least one of these.

1. **One finger does everything.** Jobs, healing, matchmaking, defence and play all run through pick up, toss and drop.
2. **Every frog is someone.** Each frog has a name, a colour, traits, a family and a history. The town is small enough to know them all.
3. **Cute, with teeth.** The town is soft and cheerful. Death is frequent, slapstick and bloodless: a frog flips over with Xs for eyes.
4. **Always something to juggle.** Food, water, health, mood, babies and rabbits pull in different directions. No town is ever solved.
5. **It respects your time.** The town pauses when the app is closed. There are no wait timers.

**What the game is not.**

- No attacking: the player defends against rabbits and never raids them.
- No other players: no multiplayer, no leaderboards.
- No progress while away: nothing happens to the town when the app is closed.
- No crowds: the town tops out at about 60 frogs, never hundreds of anonymous units.

**A typical session** lasts 5 to 15 minutes, which is about one in-game season. In that time the player might place two buildings, reassign a few workers, rush a sick frog to the clinic, introduce a couple, and fight off a raid.

## The finger

The player has one finger, and a raid, a sick frog and a hungry nursery can all want it at once. That shortage is the heart of the game.

| Gesture | What it does |
| --- | --- |
| Tap a frog | Opens its card: name, age, job, mood, needs, family |
| Press and hold a frog | Picks it up. It dangles from wherever it was grabbed: head, hand or foot |
| Let go gently | Drops the frog where the finger is. It lands on its feet |
| Let go with a flick | Tosses the frog. It tumbles through the air as a ragdoll, flops, bounces, and picks itself up |
| Drop a frog on a building | Gives it a job there, or uses the building: a clinic treats it, a house becomes its home |
| Set a frog down beside another frog | Introduces them. They may become friends or fall in love |
| Drop a frog on top of another frog | Both go tumbling as ragdolls, then pick themselves up |
| Toss a frog into other frogs | Bowls them over. Each frog it hits takes some of its speed and may knock into the next |
| Toss a frog at a rabbit | Stuns the rabbit and leaves the frog dizzy |
| Flick a rabbit | Knocks it back. Small rabbits can be flung right out of town |
| Drop a dead frog on the graveyard | Buries it |
| Drag on empty ground | Moves the camera. Pinch to zoom |
| Tap the build button | Opens the build menu. Drag a building onto the map |

**Rules for handling frogs**

- **Tossing is fun for healthy adults.** A toss never hurts a healthy adult or froglet. Landing in a pond gives a mood boost.
- **A toss can kill the frail.** An elder or a sick frog has about a 1 in 10 chance of dying when tossed, and more for a hard throw. Survivors are dizzy and lose mood and health. Frogs that see a frog die this way lose mood.
- **Gentle is always safe.** A gentle drop never hurts any frog, and neither does a landing in water. Carrying a sick frog to the clinic is safe but slow. Tossing it there is fast and risky.
- **Water babies stay put.** Eggs and tadpoles cannot be picked up.
- **A held frog is safe and idle.** Nothing can hurt a frog in the hand, but it does no work there.
- **Frogs have their own will.** A frog with no job wanders, eats, sleeps and socialises unprompted. A frog with a job keeps it until the player moves it.
- **Buildings answer back.** While a frog is held, buildings with a free job light up and show how well that frog suits the work. A full building bounces the frog off.

## Frogs

A frog lives about 65 in-game days, which is a little over four hours of play and just over three in-game years. All numbers in this document are starting values to tune during playtesting.

**Life cycle**

1. **Egg, 1 day.** Laid in a nursery pond. Cannot be moved.
2. **Tadpole, 3 days.** Lives in the nursery pond and needs feeding by a nursery minder.
3. **Froglet, 5 days.** Lives on land, plays, and goes to school if there is one. Too young to work.
4. **Adult, about 40 days.** Works, falls in love and has babies.
5. **Elder, about 16 days.** Works slowly and cannot guard, but teaches well and cheers up frogs nearby. Dies of old age between day 58 and day 72.

**Identity.** Each frog has a name, a colour, a pattern and two traits. Names come from a list of silly names, and the player can rename any frog.

| Trait | Effect |
| --- | --- |
| Brave | Fights well as a guard. Does not run from rabbits, which can get it killed |
| Timid | Runs first in a raid and survives more often. Poor guard |
| Hard worker | Works faster |
| Lazy | Naps on the job, but is easier to keep happy |
| Romantic | Falls in love quickly. Grieves longer |
| Glutton | Eats more. Extra happy when food is plentiful |
| Hardy | Rarely gets sick |
| Sickly | Catches illness easily |
| Clumsy | Has occasional accidents at work. Gets dizzy when tossed |
| Cheerful | Lifts the mood of frogs nearby |
| Grumpy | Lowers the mood of frogs nearby. Good guard |
| Brainy | Learns skills faster. Good nurse or teacher |

**Inheritance.** A baby takes one trait from a parent and one at random. Its colour falls between its parents' colours with a little drift, and its pattern comes from either parent. About 1 baby in 30 is a mutation: an unexpected colour or a rare kind such as golden, albino or glass frog. Frogs come in about 40 skin colours across six families (greens, yellows and oranges, reds and pinks, purples, blues, and browns, greys and white). A frog's markings can be a darker shade of its skin or a bold contrast, and its belly can be pale, cream, white or a soft pastel. The first settlers are a mix of colours, no more than two from one family, so rare kinds and unusual mixes are what take generations or newcomers. A frog book records every colour, pattern and rare kind the town has ever had.

**Needs**

| Need | Met by | If ignored |
| --- | --- | --- |
| Food | Flies from bug farms, kept in the larder | Slow and unhappy, then starves after about 2 days |
| Moisture | Ponds, rain, wells | Skin dries out and health drains. Deadly in a drought |
| Rest | A bed in a house | Sleeps rough: lower mood, more illness, can freeze in winter |
| Health | Clean water, enough food, the clinic | Illness worsens and can kill |
| Mood | Friends, love, fun buildings, decorations, a toss into the pond | Works slowly and will not pair up. At rock bottom the frog packs a bundle and leaves town |

Mood and urgent needs show as small icons above a frog's head: a smile or frown, a fly, a water drop, a thermometer, a heart. Exact values appear only on the frog's card.

## Love, families and babies

Frogs fall in love without help, and the player can speed it up by dropping one frog onto another.

- **Falling in love.** Two single, unrelated adults can fall for each other when they spend time together and both are in a decent mood. Workmates and neighbours pair up most often.
- **Matchmaking.** Setting one frog down beside another introduces them. Dropping it right on top just knocks them both over. Some pairs click and some do not, and a mismatch ends in a comic slap. Traits hint at who suits whom.
- **Courtship.** A courting frog croaks a serenade at the pond at dusk and brings gifts of flies.
- **Couples.** A couple moves into one house and both get a mood bonus while the other is alive.
- **Babies.** A happy, fed couple lays 1 to 3 eggs in a nursery pond in spring and summer. Each nursery pond holds a fixed number of eggs and tadpoles, so ponds and housing set the population limit.
- **Family.** Every frog's card shows its parents, partner and children. Close relatives never pair up.
- **Grief.** When a frog dies, its partner, children and friends grieve for several days and visit the grave. A widowed frog may pair up again later.
- **Orphans.** A froglet with no living parent is taken in by an elder or the school.
- **Newcomers.** Wandering frogs arrive at the edge of town when the town is happy and has free beds. They bring new colours and traits.

Rivals, jealousy and break-ups are left for after the first version.

## Sickness and death

Every illness has a cause the player can fix, and every death leaves a mark on the town.

| Illness | Cause | Effect | Cure |
| --- | --- | --- | --- |
| Sniffles | Cold nights, sleeping rough, winter | Slow work. Spreads mildly | A day of rest at home or in the clinic |
| Bad tummy | Spoiled food from an overfull larder | Cannot work | Clinic |
| Dry skin | Too long away from water | Health drains steadily | Get the frog to water |
| Pond rot | Dirty or overcrowded ponds | Health drains. Spreads through shared water | Clinic, and clean the pond |
| Hopping cough | Arrives with a newcomer or a raid | Spreads fast. Deadly to elders and froglets | Quarantine and clinic |

**How sickness plays**

- **It shows.** A sick frog turns pale, wobbles, and has a thermometer in its mouth.
- **It spreads.** Contagious illness passes between frogs that share a building or stand close together.
- **The player acts.** Dropping a sick frog on the clinic treats it. Dropping it far from others slows the spread.
- **The clinic has limits.** It needs a nurse, herbs and a free bed. In an outbreak the player chooses who gets treated first.
- **Left alone, it is a gamble.** A hardy frog may recover untreated. Others get worse and die.

**Ways to die:** old age, starvation, drying out, illness, freezing, rabbits, work accidents, and a toss from the player when old or sick.

**How death looks.** The frog flips onto its back with its legs in the air and Xs for eyes. A small ghost puffs upward to a squeaky jingle. There is no blood. The comedy is in the moment, and the sadness comes afterwards from the family and the grave.

**After a death**

- **The body stays where it fell.** An undertaker or idle frog carries it to the graveyard, or the player drops it there.
- **Bodies left lying cause harm.** They lower the mood of passers-by, and after a day they spread illness.
- **Tossing the dead is allowed.** Any frog that sees it is horrified and loses mood.
- **Each grave is personal.** It carries the frog's name, its dates and a generated epitaph, for example "Here lies Pip. Brave. Too brave."
- **Skills die with the frog.** Losing a master worker leaves a real gap.
- **The town remembers.** A chronicle logs every birth, pairing, death and raid.

## Jobs and skills

An adult frog gets a job when the player drops it on a building with a free place.

| Job | Building | What the frog does | Suited traits |
| --- | --- | --- | --- |
| Bug catcher | Bug farm | Produces flies, the town's food | Hard worker |
| Reed cutter | Reed bed | Produces reeds for building | Hard worker |
| Pebble digger | Pebble pit | Produces pebbles for defences and sturdier buildings | Hard worker, hardy |
| Herbalist | Herb garden | Grows herbs for the clinic | Brainy |
| Builder | Builder's yard | Constructs and repairs buildings | Hard worker |
| Pond keeper | Any pond | Keeps water clean and fetches water in a drought | Hardy |
| Nursery minder | Nursery pond | Feeds tadpoles and watches the eggs | Cheerful |
| Teacher | School | Teaches froglets so they start adult life with a skill | Brainy, elders |
| Nurse | Clinic | Treats sick and injured frogs | Brainy, hardy |
| Entertainer | Bandstand, fly café | Raises the mood of frogs nearby | Cheerful |
| Guard | Watchtower, guard post | Spots raids early and fights rabbits | Brave, grumpy |
| Undertaker | Graveyard | Collects the dead and digs graves | Grumpy |

**How jobs work**

- **Places are limited.** Each building has 1 to 3 jobs, and upgrades add more.
- **Skill grows with time.** A frog has a skill level from 1 to 5 in each job it has done. A level 5 master works twice as fast as a level 1 beginner.
- **Moving a frog has a cost.** A frog in a new job starts at its own level for that job, often level 1.
- **Elders pass skills on.** An elder dropped on the school teaches its best skill to the froglets.
- **Idle hands still help.** Adults with no job haul materials, carry the dead and help builders slowly.
- **Frogs keep a routine.** They wake, eat, work, eat, gather at dusk and sleep. Guards take turns on night watch.

## Town, buildings and resources

The town sits in a meadow with a stream, a little larger than two phone screens, ringed by woods where the rabbits live. Buildings go on a grid. The player drags one from the build menu, and builder frogs construct it from stored materials.

**Four resources**

| Resource | Comes from | Used for |
| --- | --- | --- |
| Flies | Bug farms | Food for every frog and tadpole |
| Reeds | Reed beds | Most buildings and repairs |
| Pebbles | Pebble pits | Defences, sturdier buildings, ammunition for watchtowers |
| Herbs | Herb gardens | Medicine at the clinic |

**Buildings**

| Group | Building | Purpose |
| --- | --- | --- |
| Centre | Town stump | The starting building. Small store. Upgrading it moves the town up a size |
| Homes | Mushroom house | Beds for 2 frogs, or 4 once upgraded |
| Food | Bug farm | Produces flies |
| Food | Larder | Stores flies and stops them spoiling. The rabbits' main target |
| Water | Pond | Moisture and fun. Gets dirty with use |
| Water | Nursery pond | Holds eggs and tadpoles |
| Water | Well | Moisture during droughts and freezes |
| Materials | Reed bed, pebble pit, herb garden | Produce reeds, pebbles and herbs |
| Materials | Storehouse | Raises how much the town can hold |
| Materials | Builder's yard | Base for builders |
| Care | Clinic | Treats the sick and injured |
| Care | School | Teaches froglets |
| Care | Graveyard | Holds graves. Needs more plots as the town ages |
| Fun | Bandstand, fly café, diving board | Raise mood nearby |
| Fun | Decorations | Flowers, lanterns and benches give a small mood lift nearby |
| Defence | Hedge and gate | Slow rabbits down |
| Defence | Watchtower | Early warning. A guard on top throws pebbles |
| Defence | Guard post | Base for guards on the ground |
| Defence | Snare | Holds one rabbit for a while |
| Defence | Alarm bell | Sends frogs with no guard duty running for houses and ponds |

**Town sizes.** New buildings unlock as the population grows and the town stump is upgraded.

| Size | Frogs | Unlocks |
| --- | --- | --- |
| Camp | 6 at the start | Houses, bug farm, pond, nursery pond, reed bed, larder |
| Hamlet | 12 | Clinic, herb garden, graveyard, builder's yard, hedges, alarm bell |
| Village | 25 | School, pebble pit, watchtower, guard post, well, bandstand |
| Town | 40 | Fly café, snares, upgrades for every building, decorations in full |

## Time, seasons and weather

One in-game day lasts 4 minutes, a season lasts 5 days, and a year lasts 20 days, which is 80 minutes of play.

- **Day and night.** Each day is 3 minutes of light and 1 minute of dark. Frogs sleep at night while guards keep watch.
- **Speed.** The player can pause, play at normal speed, or play at double speed. While paused the player can read cards and place building plans but cannot move frogs.
- **Closed means paused.** When the app is closed or in the background, the town stops exactly where it was. Nothing is gained or lost while away.

| Season | What happens |
| --- | --- |
| Spring | Rain is frequent. Eggs are laid, herbs grow, and newcomers arrive |
| Summer | Flies are plentiful and a second round of eggs is laid. Droughts and heatwaves are a risk |
| Autumn | Flies dwindle. It is the last chance to fill the larder. Raids pick up |
| Winter | No flies, so the town lives off the larder. Ponds freeze, no eggs are laid, and frogs work slowly. Rabbits are hungriest and raids are largest |

| Weather | Effect |
| --- | --- |
| Rain | Tops up ponds, meets moisture needs everywhere, lifts mood |
| Drought | Ponds shrink. Wells and pond keepers become vital |
| Heatwave | Frogs dry out faster |
| Storm | Damages buildings. Lightning can strike an unlucky frog |
| Fog | Raids are spotted later |
| Snow | Frogs outdoors get cold faster |

## Rabbits and defence

Rabbits raid the town for its food, and they kill frogs that get in the way. They are two to three times the size of a frog, fluffy, blank-eyed and unstoppable-looking. A rabbit kills by stomping: the frog goes flat, with Xs for eyes.

**How a raid runs**

1. **Warning.** Distant thumping starts and a scout keeps peeping out of the woods about a day ahead. A staffed watchtower gives earlier warning and shows the direction and size of the raid.
2. **Arrival.** The rabbits come out of the woods on one side of the map, usually at dusk.
3. **The raid.** They head for the larder and bug farms. They chew through hedges, smash buildings in their path, and stomp frogs they meet.
4. **Retreat.** They leave once each has grabbed a load of food, once enough of them are dead or have fled, or at dawn.
5. **Aftermath.** The town repairs buildings, carries the injured to the clinic, buries the dead and grieves.

| Rabbit | Behaviour | How to stop it |
| --- | --- | --- |
| Scout | Small and fast. Steals a little food | One flick sends it out of town |
| Raider | The standard rabbit. Stomps and steals | Guards, snares, or several flicks |
| Bruiser | Huge. Smashes hedges and buildings. Cannot be flicked away | Guards and watchtowers. A poke only stuns it |
| Digger | Tunnels under hedges and pops up inside town | Guards placed inside the walls |

**Defences**

- **Hedges and gates** slow rabbits down and steer them towards the defenders.
- **Watchtowers** warn early, and the guard on top throws pebbles.
- **Guard frogs** fight with reed spears. Skill and traits matter, and guards can die.
- **Snares** hold one rabbit each for a while.
- **The alarm bell** sends other frogs into houses and ponds. Rabbits cannot swim, so ponds are safe. Houses can be smashed.
- **The finger** flicks rabbits, plucks frogs out of danger, moves guards to where they are needed, and throws frogs at rabbits to stun them.

**Rabbits die or flee**

- **They can be killed.** Guards, watchtowers and snares wound rabbits. A rabbit that takes enough damage dies, with Xs for eyes.
- **They can lose their nerve.** A badly hurt rabbit drops its loot and runs. So does any rabbit once half the raid is dead or gone.
- **Flung rabbits count as fled.** A rabbit flicked out of town does not come back during that raid.
- **Bodies need clearing.** A dead rabbit lies where it fell until the undertaker drags it off or the player flings it out of town.

**Pacing**

- **Year one is gentle.** A lone scout arrives in the first autumn as a lesson. The first true raid comes in the first winter.
- **Raids scale with success.** Raid size grows with the town's size and how full the larder is.
- **Frequency.** About one raid a season at hamlet size, rising to two at town size, with extra raids in winter.
- **Fair losses.** A prepared town should lose little. An unprepared town should lose a few frogs and most of its larder, but not everything.

## Losing, rebuilding and progression

There is no game-over screen. A town that collapses becomes ruins, and the player rebuilds on top of them.

**Collapse and rebuilding**

- **Collapse.** If the last adult frog dies, the town falls quiet and the chronicle closes that chapter.
- **What remains.** Ruined buildings and the graveyard stay on the map. The frog book and the chronicle are kept.
- **A new start.** A few days later a wandering pair arrives and adopts any surviving froglets. Ruins cost less to repair than new buildings cost to build.
- **The record shows it.** The chronicle counts how many times the town has been founded.

**What the player works towards**

- **A bigger town.** The town grows from a camp of 6 frogs to a town of up to 60, unlocking buildings on the way.
- **The frog book.** Collecting every colour, pattern and rare kind takes many generations of matchmaking.
- **Milestones.** A list of goals gives direction, for example: survive the first winter, raise a golden frog, see a frog die of old age, house three generations of one family.
- **The chronicle.** The town's written history is a reward in itself.

The game has no ending. A town can run for as long as the player keeps it alive.

**The first ten minutes** teach the game by doing: place a house, drop a frog on the bug farm, toss a frog into the pond, introduce a couple, and see the first eggs.

## Look, sound and feel

The game is 3D, soft and rounded, with a glossy, toy-like finish in the spirit of Animal Crossing. The camera looks down at the town from a fixed tilt, so buildings show their fronts and roofs. The player can pan and zoom but not rotate.

**Look**

- **Finish.** Everything is a smooth, rounded 3D model, like a vinyl toy. Bright highlights and soft blob shadows make the world look polished and a little wet. Colours are bright pastels.
- **Frogs** stand upright like soft toys: a big head with bead eyes on top and a wide smile, a small round body, stubby arms with mitten hands, and big three-toed feet. They squash and stretch when they hop and land. Each colour reads clearly at a glance.
- **Jelly.** Frogs are soft, not stiff. Their features are smooth: two round eye nubs stand up from the top of the head and the toes swell out of the feet, but the eyes, smile, belly, blush and spots all lie flat on the surface rather than sticking out. Arms are short and chunky. The body stretches thin when pulled and bulges when squashed, the arms and legs bend like noodles, and the head and hands wobble after every move. Body parts always stay joined.
- **Ragdolls.** A frog that is carried or thrown goes limp. Its head, body, arms and legs swing, stretch, tumble and flop under their own weight, then it gets back on its feet. This is what makes tossing fun, so it gets the most tuning.
- **Frogs are solid to each other.** A thrown frog bowls over the frogs it hits, and they can knock into more, with each hit weaker than the last so a pile-up dies down. A frog let go on top of another sends both tumbling. A frog swung hard on the finger knocks others over, but one carried past overhead does not. A frog knocked off a lily pad falls in the pond. Swimmers can be bowled over or landed on too, and splash back into the water. Frogs going about their day never walk or swim through each other: they step round one another, and swimmers paddle round lily pads rather than under them.
- **Faces.** A frog that is picked up or thrown pokes a little tongue out from under its smile, and it flicks its tongue while eating.
- **Work clothes.** A frog's job shows at a glance: hats sit towards the back of the head, tipped back so the brim clears the eye nubs; bug catchers wear a straw sun hat, reed cutters a green bucket hat with a cattail tucked in, and frogs helping to build an orange hard hat. At work each has a tool and its own movement: bug catchers sweep a net to and fro and hop to catch a bug, reed cutters bend over and chop with a sickle, builders swing a mallet.
- **Buildings** are chunky and toy-like: mushroom houses, a tree-stump town hall, lily pads on the ponds.
- **Faces by names.** Wherever a frog is named on a card or in a message, a little picture of its face, in its own colours, sits in front of the name.
- **House signs.** Each house has a wooden board by its door painted with the faces of the frogs who live there, and a dotted outline for each free bed.
- **Rabbits** are fluffy and cute with blank, unblinking eyes.
- **Key moments** get the most animation care: dangling in the hand, the pond splash, hearts, Xs for eyes, the ghost puff, the rabbits' thumping.

**Dark comedy rules**

- Deaths are quick, slapstick and bloodless.
- The game never lingers on suffering. A sick frog looks sorry for itself, not in agony.
- The sadness is real but comes afterwards: a partner at the grave, an empty bed, an epitaph.

**Sound**

- **Voices.** Frogs speak in croaks and squeaks, pitched by age and size.
- **Music.** Light, plucky tunes that change with the season, and drums when a raid is coming.
- **The evening chorus.** Happy frogs sing at dusk. A fuller chorus means a happier town, so the player can hear how things are going.
- **Touch.** The phone buzzes lightly on pick-up and landing where it supports that.

**Screen layout**

- **Portrait, one-handed.** The game is held upright and played with a thumb or finger.
- **Top strip:** season and day, the four resources, population, overall mood.
- **Bottom strip:** build button, speed control, and alerts. Tapping an alert jumps to the frog or building that needs attention.
- **Frog card:** slides up from the bottom when a frog is tapped.
- **Few words.** Icons above heads and buildings carry most of the information.

## Platform, tech and saving

Froggy Village is a browser game that plays on a phone and can be added to the home screen, where it opens full-screen with its own icon.

- **Where it runs.** Any modern phone browser. It also works on a computer with a mouse.
- **Price.** Free, with no adverts and nothing to buy.
- **Works offline.** Once loaded, the game needs no connection.
- **No server.** There are no accounts and nothing is sent anywhere.
- **Saving.** The town saves to the phone automatically every in-game day and whenever the player leaves.
- **Backup.** The player can export the save as a file and import it again. Browser storage can be wiped, so this matters.
- **Where the code lives.** Its own folder in the frog-park repository.

**Technical approach**

- **Drawing.** The game is drawn in 3D with WebGL, using the Three.js library. A copy of the library ships in the game's own folder, so there is still no build step and nothing is fetched from another site.
- **Ragdoll physics.** Each frog's body is nine points joined by rods. The game runs this itself in a few hundred lines, with no physics library.
- **Simulation apart from drawing.** The town's rules run on a fixed tick, separate from what is drawn. Pause and double speed fall out of this for free.
- **Balancing by machine.** Because the rules run without graphics, a test can play hundreds of in-game years in seconds to check that towns neither always die nor always thrive.
- **Performance target.** 60 frogs, 15 rabbits and 80 buildings running smoothly on a mid-range phone.

## Build plan

The game is built in seven steps, and each step ends with something playable on a phone. The first step proves the finger is fun before any town exists.

1. **Toy.** A meadow with a pond and 6 wandering frogs. Pick up, toss and drop feel great. Camera pan and zoom work. *Done when:* tossing frogs is fun for five minutes with nothing else to do.
2. **Town.** Build menu, grid, flies and reeds, houses, bug farm, larder, jobs by dropping, hunger, sleep, day and night, the frog card, saving. *Done when:* a camp of 6 can be kept fed and housed.
3. **Lives.** Ageing, love, matchmaking, eggs to tadpoles to froglets, inherited colours and traits, death from old age and hunger, the graveyard, grief, the chronicle. *Done when:* a town runs for three generations.
4. **Trouble.** Moisture, illness and the clinic, seasons, weather, winter, and unhappy frogs leaving town. *Done when:* a careless player loses frogs in the first winter and a careful one does not.
5. **Rabbits.** Raids with warnings, the four rabbit types, hedges, watchtowers, guards, snares, the alarm bell, flicking, damage and repair. *Done when:* a raid is tense, readable and survivable.
6. **Shape.** Town sizes and unlocks, the first ten minutes, milestones, the frog book, collapse and rebuilding, and a balancing pass by machine. *Done when:* a new player can start cold and play for an hour without help.
7. **Polish.** Final art, sound and music, phone buzz, home-screen install, save export, and speed checks on real phones. *Done when:* it is ready to hand to friends.

**Where the build is.** Steps 1 to 7 are done. Step 2 settled these starting values and rules, all open to tuning:

- **The grid.** Squares are a twentieth of the meadow's width, so it is 20 squares across and 36 deep. A house, larder or reed bed takes 2 by 2 squares and a bug farm 3 by 2. Buildings cannot go on water or off the meadow, and houses, larders and the stump need a clear patch in front for their door.
- **The camp starts with** the town stump, 6 frogs, 12 flies and 40 reeds, early on day 1. The stump holds 15 flies and 40 reeds.

| Building | Cost in reeds | Building time | What it does |
| --- | --- | --- | --- |
| Bug farm | 8 | 28 frog-seconds | 2 bug catchers, each makes a fly every 17 seconds |
| Reed bed | 5 | 20 frog-seconds | 2 reed cutters, each cuts a reed every 13 seconds |
| Mushroom house | 10 | 36 frog-seconds | Beds for 2 |
| Larder | 12 | 36 frog-seconds | Holds 40 more flies and stops them spoiling |

- **Building.** Placing a plan costs its reeds at once. Up to four frogs with no job build it, and dropping a frog on a plan sends it to help. Removing a building gives back half its reeds, or all of them if it was never finished.
- **Work.** Frogs work from just after dawn until late afternoon. A frog works faster when it is happy and its skill grows, one level for every 5 minutes on the job, each level 25% faster. A starving frog works at half speed. Work stops when the store is full.
- **Food.** A frog goes from full to empty in 6 minutes, eats when it is under half full, and a meal is one fly. Without a larder, a quarter of the town's flies spoil each night.
- **Sleep.** At dusk every frog heads to bed. A frog with no home moves into any free bed by itself; with none free it sleeps out, which rests it less well and lowers its mood. About one night in four it swims out and curls up on a free lily pad, one frog to a pad; otherwise it sleeps on the grass near the stump. A frog already sitting on a pad at bedtime with no bed to go to nods off where it is. A frog that is very tired naps wherever it is.
- **Mood** drifts towards a target set by food, rest, a home and fun such as tossing and swimming.
- **Saving** happens at dawn, after every change the player makes, every 30 seconds of play, and when the game is put away.
- **Thrown frogs** that hit a building are given to it, then bounce off. A gentle drop does the same without the bump. A tap never gives a frog a job.

**Frogs together.** Ahead of step 3, frogs already have their two traits and get on with each other by themselves:

- **Liking.** Every pair of frogs has a liking from -1 to 1. At 0.4 they become friends and at -0.3 they fall out, and both show as a message. Two frogs' traits set how well they suit each other: shared traits help, and cheerful with grumpy or hard worker with lazy clash.
- **Get-togethers.** A frog with nothing to do may hop over to another frog that is standing about or working, which waits and waves. They then chat, high-five, hug, dance, play leapfrog, play tag, croak a duet or squabble, each for a few seconds. What they do is drawn at random, weighted by traits, liking and needs. Cheerful frogs dance and high-five; romantics hug and sing; brave frogs play leapfrog; brainy frogs chat; grumpy, hungry or worn-out frogs and frogs who dislike each other squabble. Only good friends hug, unless one is sad and the other kind. Friends seek each other out, and grumps go looking for frogs they dislike.
- **What it does.** Fun get-togethers raise mood and liking; a squabble lowers both and may end with the crosser frog shoving the other over. A hug cheers up a sad frog. Cheerful company lifts the mood of frogs nearby and grumpy company lowers it. Friends passing each other wave.
- **How often.** In a camp of six it is about two get-togethers a minute, and each camp makes two or three friendships in its first four days. After each one a frog waits 20 to 50 seconds before seeking another (cheerful frogs less).
- **Breaks.** A frog works in stints of about a minute and a half (half as long if lazy, half as long again if a hard worker), then takes a 10 to 16 second break, when it may go and see someone. Frogs on a break can also call a working frog away.
- **Showing it.** A small picture over the frogs' heads says what they are doing: a speech bubble over whoever is talking, a heart, music notes, a laughing face, a star or an angry mark. A frog's card lists its nature, its friends and any frogs it is not keen on.
- **Introductions.** Setting a frog down near another makes it go over and say hello straight away, whatever the waiting time.
- **Traits so far.** Hard workers work 20% faster and lazy frogs 15% slower, but lazy frogs are easier to keep happy. Gluttons get hungry sooner, eat more and are happier when the larder has 10 flies or more. Brainy frogs learn skills 40% faster. Clumsy frogs get dizzy after any tumble. Bravery, timidity, romance and health change only how frogs get on, until steps 3 to 5 give them their full effects.

**Getting to know each other.** Frogs make friends and fall in love on their own, without the player pushing them together:

- **Side by side.** Workmates at the same building, frogs under one roof at night, frogs eating together and frogs lounging or swimming close by warm to each other a little every second, faster when their natures match. Natures that clash (cheerful and grumpy, hard worker and lazy) rub each other up the wrong way instead. This alone takes two frogs no further than 0.55 liking or down to -0.35; best friends and feuds are made by doing things together. Workmates natter as they work, with a chat bubble now and then.
- **Free time.** Everyone stops for a short lunch break at midday (0.3 to 0.35 of the day), and frogs are almost twice as keen to see friends at lunch and in the evening. After a get-together a frog waits only 8 to 22 seconds before the next. A frog wandering about can be invited over.
- **Crushes.** A single frog that likes another single, unrelated frog goes out of its way to see it, and courts once liking reaches 0.34 (0.22 for a romantic) while both are in good spirits.
- **Getting home.** Routes go round the ponds unless the frog is heading for the water, and never along the strip between a building and the edge of the meadow. At bedtime a frog with a bed climbs out of the pond on the side nearest home, and no frog starts a casual dip in the last moments before bed.
- **Building cards** list each worker with its skill level and a button to take it off the job.
- In tests, most towns have their first couple by day 4 and a dozen or so friendships across six towns, with no matchmaking.

**Lives.** Step 3 settled these:

- **Ages.** A frog is an egg for half a day and a tadpole until day 2, when it hops out of the nursery pond as a froglet a little over half size. It grows to full size by day 5 (sped up from 1, 4 and 9 days after playtesting: growing up took 36 minutes), is an elder for its last 16 days, and dies of old age on a day between 58 and 72. The first settlers are 12 to 26 days old. Froglets take shorter hops, cannot work, build or take a bed, and sleep in a parent's house. Elders are paler, hop slowly, work 20% slower and cheer up frogs nearby.
- **Love.** Two single, grown-up frogs who are not close relatives can court once they like each other (0.4, or 0.25 for a romantic) and both are in good spirits. The courting frog croaks a serenade, gives a fly from the store and waits; it works about half the time, more for romantics and with a gift. Parents, children, brothers and sisters, grandparents, aunts and uncles never pair up; cousins may.
- **Matchmaking.** Setting a single frog down beside another single one sends them on a blind date. They either click (hearts, and they are a couple) or one slaps the other, which knocks it dizzy and spoils their liking. How they get on, their natures and their moods set the odds.
- **Couples** move into a house with room for both as soon as there is one, and are happier while both are alive. A widowed frog can love again once its grief has eased.
- **Eggs.** A couple of grown-ups (not elders) who are both happy and fed lays 1 to 3 eggs at the nearest nursery pond with room, then waits 6 to 9 days before the next clutch. A nursery pond holds 6 eggs and tadpoles. No eggs are laid while the town has 4 or more frogs (and eggs) beyond its beds, so houses set the size of the town.
- **Tadpoles** need feeding. The nursery minder gives the hungriest a fly every 7 seconds or so of work; a fed tadpole lasts 0.7 of a day, and one left hungry for a third of a day more dies, so one nobody feeds never hatches.
- **Inheritance.** A baby's colour falls between its parents', nearer one than the other, with some drift: an even blend every time turned whole towns the same colour within a few generations. Its pattern, markings and belly each come from one parent, and markings or a belly in a shade of the parent's skin are shaded to the baby's own. It takes one trait from a parent and one of its own. One baby in 30 is a mutation, half an unexpected colour and half a rare kind: golden (shiny), albino (pale, pink eyes) or glass (see-through). A rare frog's baby is the same rare kind one time in four.
- **Death.** A frog dies of old age, or starves after 2 days with no food (with a warning after the first). It dies only where it can lie down, so never in mid-air, swimming or indoors. It keels over onto its back, sideways to the camera, with crosses for eyes, and a little ghost floats up to a squeaky jingle. Its partner grieves 3 days, its parents and children 2, brothers and sisters 1.5 and friends 1 (half as long again if romantic), which lowers mood.
- **Bodies** lie where they fall and upset any frog within a few steps. Throwing one about upsets every frog that sees it. A body dropped or thrown on a graveyard is buried there; the graveyard's undertaker fetches bodies by itself, carrying them over its head, until bedtime.
- **The graveyard** holds 8 graves at a time, each a headstone with the frog's face. Its card lists each grave with the day of death, the age and an epitaph from the frog's nature, such as "Here lies Pip. Brave. Too brave." Grieving frogs visit the grave in their own time and leave a flower.
- **New buildings.** A nursery pond (2 by 2, 8 reeds, 26 frog-seconds, 1 minder) and a graveyard (3 by 2, 6 reeds, 24 frog-seconds, 1 undertaker). The minder wears a sun bonnet and the undertaker a top hat.
- **Newcomers.** Now and then at dawn, a wandering adult with new colours and traits arrives at the bottom of the meadow, if the town is happy and has a free bed.
- **The chronicle**, in the menu, records the founding, every love, clutch, hatching, growing up, death and burial, and lost tadpoles. A frog's card shows its life stage and age, its partner or who it lost, its parents, children and brothers and sisters, each a button to that frog's card. A departed frog's card shows how it died and its epitaph.
- **Three generations.** In a test with a careful player, two towns reach their third generation, lose their first settlers to old age and bury them, and nobody starves, in 48 days.

**Trouble.** Step 4 settled these:

- **The year.** Spring is days 1 to 5, summer 6 to 10, autumn 11 to 15 and winter 16 to 20, then round again. Bugs come at the usual rate in spring, 1.3 times in summer, 0.7 in autumn and not at all in winter. Herbs grow 1.3 times in spring, 0.7 in autumn and not in winter. Winter work is a quarter slower, and frogs get hungry at 0.6 of the usual rate. Eggs are laid in spring and summer only. Newcomers mostly come in spring. The meadow turns golden in autumn and white in winter, and the flowers go.
- **Weather** is chosen each dawn, and the first two days are always fine. Rain wets every frog out of doors and lifts their mood. A storm adds lightning every 7 to 14 seconds somewhere in the meadow: a frog right under it loses a third of its health and is knocked dizzy. A heatwave more than doubles how fast skin dries. A drought lasts 2 or 3 summer days, and turns the ponds to mud that barely wets a frog and may give it pond rot. Snow falls in winter and makes a night outdoors worse. Fog only closes in the view for now; storms damaging buildings and fog hiding raids are still to come.
- **Winter.** The ponds freeze: frogs walk on the ice, and nobody swims or sits on a lily pad. A frog asleep outdoors on a winter night loses about a third of its health (more in snow, less if hardy) and often wakes with the sniffles, so two or three nights out kill. Frogs in a house are safe.
- **Skin.** A frog's skin dries in about a day and a half, and one soak in a pond wets it again. A frog with time to spare takes a dip when it is under 40% damp, and drops everything under 15%. A well is as good as a pond, and is the only water in winter and the only clean water in a drought. A frog that is bone dry loses half its health a day.
- **Health** runs from full to nothing, and a frog at nothing dies of whatever did it the most harm. It mends by about a third a day when the frog is well, fed and damp, and twice as fast in bed.
- **Four illnesses.** *The sniffles* come from nights out of doors and from frogs close by; work is slower, and half a day in the frog's own bed or two and a half days of waiting cures it. *A bad tummy* comes from eating in a town with no larder (1 meal in 20, more in summer); the frog cannot work for a day and a half. *Pond rot* comes from murky water (see *Towns that last*), from muddy drought water, and from bodies left lying for a day; it never clears up without the clinic (hardy frogs shake it off in 3 days) and kills in about 5 days. *Hopping cough* arrives with one newcomer in eight after day 8, spreads between frogs standing or living together (no faster in a crowd than to one neighbour at a time), passes in 3 and a half days, kills some elders, froglets and frogs already weak before then, and cannot be caught twice. Hardy frogs catch things less than half as often and sickly ones twice as often. A sick frog is pale and has a thermometer in its mouth.
- **The clinic** (2 by 2, 14 reeds, 40 frog-seconds) has 1 nurse and 2 beds and holds 8 herbs. Drop a sick or weak frog of any age on it to be treated; a healthy frog dropped there becomes the nurse. The nurse doses each patient with one herb (the sniffles need none) and the cure takes a third of a day, or up to four fifths for hopping cough, faster with a skilled or brainy nurse. With no herb the cure crawls, and with no nurse it does not start. Patients are fed from the store and sent home when they are well.
- **The herb garden** (2 by 2, 6 reeds, 22 frog-seconds) has 1 herbalist, who grows a herb every 34 seconds of work. The stump holds 4 herbs. **The well** (1 square, 6 reeds, 18 frog-seconds) needs nobody to work it.
- **Frail frogs.** Tossing an elder or a sick frog kills it 1 time in 10, or 1 in 4 if it hits something hard. Otherwise it is hurt, upset and dizzy.
- **Leaving town.** A grown frog whose mood stays at rock bottom for half a day is said to be thinking of leaving. After a whole day it ties up a spotted bundle and walks off the bottom of the meadow for good, unless it is cheered up on the way. The chronicle records it, and its partner grieves.
- **On screen.** The clock shows the season and the weather. Frogs show a sign when sick, freezing, parched or leaving. The frog card has skin and health meters and says what ails it and what to do. The menu says how many days are left in the season. The hint line warns when winter is a week off and the larders are not full.
- **The first winter.** In a test, a player who builds only one farm, one reed bed and one house loses at least two frogs in the first winter, in each of three towns, to cold, hunger, sickness and walking out. A careful player, with beds for all, larders filled in autumn, a well, a herb garden and a clinic, loses none.

**Rabbits.** Step 5 settled these:

- **The calendar.** A lone scout comes on day 12, in the first autumn, and the first real raid on day 17, in the first winter, with at most 3 rabbits. After that the gap between raids is 5 days for a town under 12 frogs, 4 under 20 and 3 above, a quarter shorter in winter, give or take a day. Raids come from the west, east or north woods, at two thirds of the way through the day (dusk), and the rabbits come out a couple of seconds apart.
- **Raid size** is 2, plus 1 for every 9 frogs, plus 1 for every 60 flies in store, up to 7. About 1 in 5 is a scout. Bruisers join from day 24, at most 1 in 4 of a raid of 4 or more, and diggers once the town has 3 hedges.
- **Warning.** At dusk the evening before, thumping starts in the woods and a scout keeps hopping out of the woods on the raid's side: it sits up, looks the town over for about ten seconds, thumps and hops back in. A tap, a swipe, a thrown frog or a frog coming close sends it running. A frog up a watchtower sees it coming a whole day early, and says how many of each kind and from where. A red banner shows the warning and then the raid, with the bell button.
- **The four rabbits.** Sizes are relative to a frog. *Scout* 1.45, 2 hit points, fast, never stomps, carries 5 flies, gone after 1 flick. *Raider* 2.15, 6 hit points, carries 12, gives up after 3 flicks. *Bruiser* 2.9, 15 hit points, carries 16, cannot be flicked (a flick or tap only rocks it), and smashes one house with frogs hiding inside it each raid. *Digger* 1.85, 5 hit points, carries 10, gives up after 2 flicks, and burrows under hedges. They are glossy jelly toys like the frogs, standing up on their back feet, with big shiny eyes, blushing cheeks, a button nose and buck teeth. Each kind dresses the part: a sandy scout in a leaf-green scarf, a brown raider in a red spotted bandana, a big grey bruiser with a scowl and a sticking plaster, and a ginger digger with goggles pushed up on its forehead. The raid icon is the raider's head.
- **Debug.** The menu has a button to start a raid at once, sized for the town as it is.
- **What rabbits do.** Each heads for the nearest larder or stump with flies in it, then for the bug farms (which they eat bare), taking a fly every half second, and goes home when its sack is full. A raider, bruiser or digger goes for any frog within a few steps on the way, and when there is nothing to steal, hunts the frogs for up to 50 seconds. They leap at a frog and stomp. A stomp takes a raider's worth of health (a bruiser's 1.4 times), and a frog it does not kill is left dizzy and spared for a few seconds. Rabbits go round ponds (they cannot swim) and buildings (a bruiser smashes through), and chew through hedges. Every rabbit gives up and goes home after 80 seconds or at dawn.
- **Frogs** that see a rabbit close by run: into the nearest pond, into a house, or just away. A stomped frog lies flat with crosses for eyes.
- **Hedge** (1 square, 2 reeds, 7 frog-seconds) blocks rabbits until it is chewed through; it is placed in rows. **Snare** (1 square, 3 reeds) holds a rabbit that lands on it for 13 seconds (a scout 9, a bruiser 5), hurting it, and is set again at dawn. **Guard post** (2 by 2, 8 reeds, 2 guards) and **watchtower** (1 square, 10 reeds, 1 lookout, very tall) are jobs. **Alarm bell** (1 square, 5 reeds).
- **Guards** wear acorn helmets and carry reed spears. In a raid they leave their post and fight any rabbit within 400 of it, jabbing for 1.5 damage every 0.7 seconds and knocking it back. They dodge some stomps (more with skill) and take a third of the harm when they do not, and a guard down to 45% health leaves the fight. The **lookout** wears a feather, and throws pebbles (0.8 damage) at rabbits within 330 of the tower.
- **The bell**, rung from the banner, sends every frog but the guards and lookout to the nearest house (as a shelter, whoever lives there), pond or hiding spot until the bell stops or the raid ends.
- **The finger.** A swipe across a rabbit flicks it through the air: a flick counts against its limit, makes it drop what it stole, and one landing outside the meadow is gone for the raid, and one landing in a pond paddles out and flees. A tap stuns a rabbit for a moment. A frog thrown into a rabbit stuns it for 2.4 seconds (1.2 for a bruiser) and hurts it a little.
- **Nerve.** A rabbit badly hurt runs and drops its loot, and once half the raid is dead or run off the rest flee too. Dead rabbits lie for up to 3 days unless the undertaker drags them off or the player moves them. The finger picks a dead rabbit up by the scruff and carries it about: let go and it drops where it is, throw it off the meadow and it is gone, drop it in a pond and it sinks.
- **Damage and repair.** Rabbits chew buildings in their way: hedges shrink, and other buildings shake. Worn through, a building is wrecked: it tilts over, throws out anyone inside, and is back at under half built, so its own workers (or builders) rebuild it at no cost. Removing a ruin gives back half its reeds.
- **Balance.** In tests with a careful player (a guard post from day 8, a bell, a watchtower, two snares, and more guards as the town grows), towns lose about one frog in ten raids and around 6 flies a raid, and kill about one rabbit a raid. A careless player's town loses frogs in winter raids, when the ponds are frozen and there is nowhere to hide. Gates are not built yet.

**Shape.** Step 6 settled these:

- **Town sizes.** The town starts as a **camp**: bug farm, reed bed, mushroom house, larder, nursery pond and graveyard. At 8 frogs and 20 reeds it can grow into a **hamlet** (well, herb garden, clinic, hedge, snare, guard post, alarm bell, watchtower), at 14 frogs and 35 reeds a **village** (flower bed, and houses can be made bigger), and at 24 frogs and 50 reeds a **town** (lantern). Growing is the player's choice: tap the stump and press Grow. Each size also lets the stump hold more: 10, 20 and 35 more flies, and 20, 40 and 60 more reeds. The stump shows it: bunting for a hamlet, a mushroom turret for a village, and a golden star and window boxes for a town.
- **Locked buildings** show greyed out at the end of the build menu, with the size that brings them.
- **Bigger houses.** In a village, a house can be made big enough for four, for 12 reeds. A big house gets a little mushroom annexe round the side.
- **Decorations.** A flower bed (1 square, 3 reeds) and a lantern (1 square, 5 reeds, glows at night) each cheer up frogs within 160 a little: a mood lift of 0.08, or 0.12 with two or more near.
- **Milestones.** 18 goals, in about the order a town meets them, from building a house and the first farm job, through love, frogspawn, the hamlet, the first raid without a loss and the first spring, to three generations alive at once, a golden frog and fifty frogs. Each goes in the chronicle and pops up when it is met. The menu lists them, with the day each was met.
- **The frog book** keeps every skin colour (39), pattern (3) and rare kind (3) the town has ever had, shown as swatches with names and question marks for those still to come. A new one pops up when it first appears.
- **Collapse and rebuilding.** When the last grown frog is gone, the town falls quiet: raids stop, every building but the stump and graveyard falls to ruin (back to under half built, so it is quicker to put up again), and the chronicle closes the chapter. Two days later, in the morning, a wandering couple comes over the hill, takes in any froglets left behind, and founds the town again with at least 20 reeds and 10 flies. The chronicle counts the foundings. The milestones, frog book and chronicle carry on.
- **The first hour.** The hint line teaches by doing: pick up a frog, toss it, toss one into the pond, then build a bug farm, give it a worker, build a reed bed and houses, give idle frogs jobs, send a frog to build any plan nobody is building, introduce two frogs, build a nursery, and grow the town. Hints never ask for a building that is still locked, and a hungry town is told to put more frogs on the farm, or, when the farms are full, to build another. A hint shows for about nine seconds (the first-touch steps for sixteen), then gets out of the way; tapping it puts it away sooner. The same hint only comes back after two minutes if it still applies, and after one goes there is a pause of about 25 seconds before the next, unless rabbits are coming or a frog is leaving. Hints can be turned off in the menu.
- **Balance by machine.** A test player that only does what the hint line says, a few seconds after reading it, plays three towns for fifteen days (an hour at normal speed). Each grows into a hamlet, passes the first six milestones, and loses at most one frog, none to hunger. Run on to day 24, six such towns all came through their first winter. The careful test player now grows the town as soon as it can, and gets to a hamlet by day 6, a village around day 20 and a town around day 29.
- **Fixed along the way.** Frogs could get stuck hopping at a spot past the edge of the meadow (for example a guard chasing a rabbit into the woods), and the strip between a building and the edge was off limits to the path-finder, so a frog chased in there, or a body lying there, could never be reached. Both now work.

**Polish.** Step 7 settled these:

- **Music.** Original music made while it plays, never a recording, with a tune for each season: a bouncy spring pluck, a lazy swung summer marimba, a mellow autumn tune and slow winter bells with no beat. Nights go quiet and bell-like. Drums can be heard far off while rabbits are coming, and a raid has its own quick minor tune. Each tune is an eight-bar phrase that keeps changing, and the music gets quieter at night and when paused.
- **Evening chorus.** At dusk, happy frogs croak, and the happier the town, the louder the chorus.
- **Settings.** The menu has switches for sounds, music and phone buzz (buzz only where the phone can do it). The game remembers them.
- **A title card.** It says hello and holds the town still until a choice is made; the first tap also wakes the sound. It offers "Carry on: day N, M frogs" and lists the three towns.
- **Three towns.** A phone keeps up to three towns, each with its own day, frogs and level. The title card and the menu's "Your towns" switch between them, and an empty one founds a new town, named and given a level. "Start a new town here" replaces only the town being played, and asks first. Towns saved before there were three are Town 1.
- **Difficulty**, chosen when a town is founded and kept with it:
  - **Cosy:** raids about 40% smaller (1 to 5 rabbits) and a third less often, frogs 20% less hungry, illness 40% less likely, a toss 60% less likely to kill a frail frog, and full stores to start (15 flies, 40 reeds).
  - **Normal:** as everything above says (12 flies, 40 reeds).
  - **Wild:** raids about 35% bigger (up to 9 rabbits) and a third more often, frogs slightly hungrier, illness 40% more likely, a toss 60% more likely to kill a frail frog, and bare stores (8 flies, 28 reeds).
  - **Grim**, for old hands: raids about 75% bigger (3 to 11 rabbits) and nearly twice as often, frogs 15% hungrier, illness 80% more likely, a toss more than twice as likely to kill a frail frog, and almost nothing to start (4 flies, 22 reeds).
  - **By machine,** to day 24: the hint-following beginner keeps every Cosy town going (with at most two frogs lost) and every Normal one, but half its Wild towns are down to a handful of frogs. The careful player brings Wild towns through with at most one frog lost, against about 14 rabbits to Normal's 10. In Grim the beginner's towns all hang on but are down to 3 to 7 frogs. The careful player keeps three towns in four going with 10 to 14 frogs, losing a few, and the fourth only just survives.
- **Town names.** A new town is named when it is founded: the game offers a name (Puddlewick, Moss Hollow, Fernpool…), which the player can change or roll again. The name heads the menu, where a pencil renames it, and shows in the list of towns and on a saved file. Towns from before names are shown as Town 1, 2 or 3.
- **Home-screen install.** The game has an icon (a glossy frog on a pond), an app manifest and an offline helper. Added to the home screen it opens full screen like an app, and after its first visit it starts with no internet.
- **Save to a file.** The menu can save the town to a file (shared on a phone, downloaded on a computer) and load one back. A file that is not a Froggy Village town is refused, and loading asks twice first.
- **Speed.** Zoomed out, frogs are drawn with simpler shapes, which cuts the drawing by nearly half with sixty frogs about. The screen resolution drops a step when frames are slow and climbs back when they are smooth. Path-finding is about thirty times quicker in a big town, so frogs no longer cause stutters when they set off. The menu's "Debug: show speed" shows frames a second, draw calls and resolution, to check on real phones.
- **Polish pass.** A tour of every screen on small and large phones, a tablet and a computer, and a fresh review of the code:
  - The menu is grouped into the town, settings and towns, with a "How to play" page for friends, and the debug buttons folded away.
  - A town is greeted by name when founded or switched to, and its founding line in the chronicle names it. Frogs growing up on the same day share one line in the chronicle.
  - A saved town opens looking at its stump rather than the pond, and switching towns fades rather than blinks.
  - The top strip fits the game's column on every screen: on wider Android phones and computers the menu button had been pushed off the edge.
  - Fixed: a first visit reloaded before choosing a level saved an unchosen town; a failed import could stop all saving; a town file could carry markup or a level name that broke the town, so imports are now checked; a town name with "&" showed escaped; music played for players who had muted the game before music existed; two quick taps while switching towns could found a town over a saved one; and frogs' shared shapes could lose their buffers when one frog's copy was thrown away.

**Decorations.** Added after step 7:

- Every decoration lifts the mood of frogs within 160: one by 0.08, two or three by 0.12, and four or more by 0.15. Each has a little touch of its own as well:

| Decoration | Comes with | Reeds | Its touch |
|---|---|---|---|
| Log bench | Camp | 3 | Idle frogs nearby sit rather than wander, for longer, and a sit there slowly rests them |
| Flower bed | Village | 3 | (Mood only) |
| Dew bowl | Hamlet | 5 | Frogs within 130 dry out 30% slower |
| Fairy ring (2×2) | Hamlet | 6 | Idle frogs wander over and dance in it, hopping about and croaking, and it is fun for them |
| Owl totem | Hamlet | 6 | Rabbits within 150 take hops about a quarter shorter |
| Wind chimes | Village | 4 | Sway and tinkle, more in wind and rain; frogs asleep in houses within 150 rest 25% faster |
| Frog statue | Village | 12 | Counts as two decorations and reaches 240 |
| Lantern | Town | 5 | Glows at night |

- They have a section of their own at the end of the build menu. A decoration's card says how many frogs it is cheering up, and who is dancing or sitting there. The milestone "Pretty as a picture" is met at five decorations, and a hint suggests them to a hamlet with reeds to spare and none yet.
- Towns without decorations play out exactly as before: the random draws they add only happen when one is near.

**Parked for after the first version:** a rabbit warlord at the end of each winter, raiding the rabbit warren, rivals and break-ups, seasonal festivals, visiting toad traders, and new landscapes.

## Towns that last

*Stage 1 of the [roadmap](ROADMAP.md): an old, crowded town should be able to go on for years, and if it falls, the player should have been told why.*

- **Water.** Each pond has its own dirt, from clear to a little cloudy, murky and foul. Every dip adds some, a dip by a frog with pond rot adds two and a half times that, and the small pond dirties twice as fast. A pond clears about a quarter of the way each day by itself. Up to about 20 frogs, it stays clean without help. From murky on, a swim can give pond rot, and the player is told once. Murky water turns green, with scum spreading out from the banks. Most frogs put off a swim in it, and use a well if they can.
- **The pond keeper** works from a pond hut (1 square, 6 reeds, from hamlet on), goes to whichever pond is dirtiest and skims it with a net from the bank. One keeper looks after about 25 frogs. Tapping a pond shows how clean it is, who is in it and who keeps it.
- **How the town is doing.** The stump's card lists beds, food, winter stores, water, care, graves, guards and young frogs, and says exactly what to build or whom to put to work for the number of frogs there are. The hint line gives the most pressing one.
- **Big larders.** From village on, a larder can be made bigger for 16 reeds, to hold 100 flies.
- **Winter stores.** The stump counts the flies as well as the room for them, and warns three days before winter if there are too few. A town with a larder that will run out before spring goes on short rations: frogs get hungry at 0.6 of the winter rate and are a little glummer.
- **A raid takes a share.** One raid carries off at most a quarter of the flies in store (more on harder levels, less on easier ones, and at least 12), so a full larder is never emptied in one night. Before this, a run of raids starved whole towns before spring.
- **Old graves make way.** When a graveyard is full, the oldest grave makes room for a new one once it is a season (5 days) old. The graveyard keeps count of those from long ago, and their cards can still be opened from the chronicle and from their families' cards. Before this, a full graveyard left bodies lying about, which spread pond rot and ended most old towns.
- **Hard times are slower.** A starving frog in a town with no flies rummages in the grass, and now and then finds a scrap that holds off the end. Miserable frogs leave one at a time, at least a third of a day apart.
- **The past is light.** A frog long buried is kept as a name, face, family, traits, dates and epitaph. Only frogs still about are looked at each moment, so 600 graves cost no speed.
- **The long test.** `node test/long.mjs 1,2,3,4 200` plays towns with a careful player and fails if one collapses, or drops below 10 frogs after day 40. It takes several minutes, so it is not part of `npm test`.

## The valley

Added in Stage 2 of the roadmap. A town is made of areas, each 20 by 36 squares. Home Meadow is the first, unchanged, so a town that has not explored plays exactly as it did before. The rules are in `js/valley.js` and the shape of the land in `js/world.js`.

**Exploring.** From a hamlet on, a signpost stands at the gap in the trees on each side. Drop a grown, healthy frog there and it is gone for a day or two. It may bring back goods, a friend or only a story; it may come back hurt; now and then it never comes back. The first explorer always comes home unhurt. Nobody goes in winter or during a raid, or when the town has too few grown frogs to spare one.

**Opening an area.** Once an area has been seen, the map offers to clear the way: 70 reeds and 20 flies for the first, 90 and 35 for the second. Up to six frogs do the work, and any you drop at the gap join in.

| | Reed Marsh | Pebble Hill |
| --- | --- | --- |
| **Only here** | Giant reed bed (twice as fast) | Pebble quarry (works all winter) |
| **Brings** | Marsh frogs in eight colours of their own, drawn by a free bed in the marsh | Pebbles, for stone cottages (four beds, very tough), dry-stone walls and stepping stones, which can be built anywhere |
| **The catch** | Mud slows frogs and rabbits, though not marsh frogs. Mist hides a raid until the day it comes, unless a lookout stands there | No pond, and skin dries faster, so it needs wells |

**Getting about.** The map button shows the whole valley; tap to jump. Stepping stones make frogs quicker, and they go a little out of their way to use them. Each morning a few frogs who live far from their work move nearer if there is a bed, couples together.

**Neighbourhoods.** Each area has a name you can change, its own houses (red, teal or golden caps) and a card on the map with its frogs, couples, beds and what it is short of.

**Favourites.** The star on a frog's card. A favourite's name always shows, and its news always reaches you. In a big town small news about other frogs is left to the chronicle.

**Raids** come from any open side, no more often than before. Each watchtower minds its own area, except that Pebble Hill also sees over Home Meadow.

**Keeping it quick.** All frogs are drawn in shared batches, one for each body part (`js/crowd.js`), and scenery in thirds of an area. A town of 150 frogs in three areas takes 268 draw calls at the usual zoom, where a 42-frog town took 630 before. The rules take about 0.7 thousandths of a second a step on the test machine, down from 2.

## A town worth filling

Added in Stage 3 of the roadmap. Prices and numbers live in `js/town.js`; the rules are in `js/goods.js` (goods and levels), `js/outings.js` (school, band, café, diving board) and `js/works.js` (great works and deeds).

- **Goods made from goods.** Flies, reeds, herbs and pebbles are gathered. A rope walk twists reeds into rope, a pie kitchen bakes flies and herbs into pies that never go off, a kiln on Pebble Hill fires pebbles into bricks, and a still brews tonic, which cures three times as fast. A workshop always leaves the town enough of what it uses. A storehouse holds more of everything, and pies can be spent on a feast.
- **Three levels.** Every working building can be improved twice where it stands. Each level looks grander, works better and is harder to knock down. Hedges, snares, walls and decorations have no levels.
- **Four more sizes.** Market town, Borough, City and Capital are earned by deeds, listed with progress on the stump's card: a winter with food to spare, five froglets taught, a big raid beaten with nobody lost, and so on.
- **Days out.** A froglet that finishes school does every job a level better for life. In the evening frogs play in the band or sit and listen, a cook's meals fill a frog further, and brave frogs leap off the diving board.
- **Great works.** A windmill, then a lighthouse, then a giant frog fountain. Up to twelve frogs build at once, and the work stops after each stage until the town hands over the goods for the next. Rabbits cannot damage them. The windmill speeds up every workshop, the lighthouse sees every raid coming and brings every explorer home, and the fountain keeps frogs damp and ponds clean.
- **Left out.** Gates, because frogs already hop over hedges and walls. The bridge became the windmill: frogs would have needed to walk above water that they can also swim in, for little gain.

### Eighteen decorations

There are now eighteen decorations. The later ten are a picket fence that joins up, pinwheels that spin faster in bad weather, a lily tub, a rose arch, a frog topiary, a hammock to rest by, fairy lights that glow at night, a garden gnome that is never quite where it was, a sundial that tells the time, and a blossom tree that changes with the seasons. Three pickets count as one decoration.

### The build menu

Six pages: Gather, Make, Homes, Town, Guard and Pretty. The pictures are taken of the real models (`js/pictures.js`), so a new building needs no icon drawn. Each tile shows the price and how many the town has. Whatever the hint line is asking for is marked Needed, and the menu opens on that page. New buildings are marked until their page has been looked at, and buildings still to come are shown in shadow with the size or place that brings them.

## What comes next

The plan for growing this into a long game (a bigger valley, more to make, frogs with wishes) is in [ROADMAP.md](ROADMAP.md).

## Still to decide

- [ ] **The final name.** "Froggy Village" is the name for now.
- [ ] **Exact odds and timings.** The toss death chance, lifespan and raid sizes are starting values to tune in playtesting.

## Keepsake pages

Milestones, the frog book and the chronicle are things to look back on, so they open taller than other cards, on a dotted album page, and pop in piece by piece the first time they open (not on every redraw; never with reduced motion).

- **Milestones**: a ring that fills as milestones are met, an "Up next" card for the first one still to do, and a medal for each, coloured by kind (family pink, town green, raids orange, the book purple, seasons blue). Met medals get a tick and a "Day N" ribbon; the rest are grey with a question mark.
- **The frog book**: a sticker album. Each colour family is its own pastel page with a strip of tape and a count. Every colour found is a frog-face sticker in that colour, with the day it was first seen; unseen ones are a frog-shaped shadow. Rare frogs get gold borders and a twinkle.
- **The chronicle**: a diary. A banner with the season, frogs living and remembered, and the youngest generation; chips to show only family news, town news, farewells or raids; a banner at each change of season; day pills; and a dotted line down the side with a little picture for each kind of entry.

## Getting out of the water

A frog leaving a pond climbs out on the bank nearest where it is going. If a building stands right on the bank there, it picks the nearest clear stretch instead, searching either way along the shore. A frog that still cannot get out tries further along the bank each time. Before this, a frog whose house was built on the shore could swim to the bank, find the house in the way, slip back in, and do it again all night.

The fix nudged one seeded test town onto a different path, where the careful test player let its town grow to 19 frogs on two bug farms going into winter, and three frogs starved as spring came. A careful player would not do that, so the test player now builds farms enough for everyone (one for every four frogs) before spare beds or more defences when winter is a week off. Over eight seeds it then loses no frogs to hunger, and its towns are the same size as before.

## The app icon

The home-screen icon is the game's own frog: the real 3D model, with the game's materials, lights and studio-sky reflections, rendered close up on its face. Behind it is a soft painted backdrop of sky blue to meadow green, with sunburst rays, bokeh and little sparkles. Every size is scaled down from one 1024-pixel render, so the small ones stay crisp. The Android (maskable) version sits a little further back, so the face stays inside the circle that launchers crop to.

## Updates on the home screen

A game kept on the home screen is mostly woken rather than started afresh, so it could run an old version for days. It now looks for a new version when it opens, each time it comes back to the front, and every 20 minutes. A new version downloads in the background, then a card asks: "An update is ready! Your town is saved first", with Later and Update. Update saves the town and switches straight away; Later hides the card for half an hour, and the new version is used anyway the next time the game starts. Files are checked with the server rather than taken from the browser's own copy, so a new version is never served stale. Bump VERSION in sw.js with every release: that is how phones learn of it.

## Second polish pass

- **Colours last.** Mixing two parents' colours for generation after generation left old towns nearly all one shade. A baby's colour now leans a little towards the nearest named colour, and the more frogs of its sort there are already, the likelier it is to take after a forgotten ancestor instead (`keepColourful` in `lives.js`). It uses dice of its own, so nothing but looks depends on it. After twenty generations a town keeps about 25 of the named colours, where it used to keep about 15.
- **The year shows.** `yearlook.js` dresses the scenery in the drawing itself: each tree turns its own gold, orange or red in autumn while leaves blow about, and in winter snow lies on roofs, trees, rocks and fields.
- **Cards keep their subject in view.** If a card or the raid banner would cover the frog or building it is about, the view slides over.
- **Signs tuck away** when they would poke out from behind the counters at the top.
- **The main menu** opens with four picture buttons. A button that cannot be pressed says what is missing.
- **Wind chimes sound like wind chimes.** Two sounds had shared the name `chime`, so they played the hatching fanfare. A test now looks for names used twice.
- Looked at and left alone: crowds at larders and wells. Longer queues, waiting and extra places to stand were tried and measured, and none of them made the crowds smaller.

## Menus at a glance (the UI pass)

Every card follows the same rules, and new ones should too:

- **A picture and a few words.** A building's description is one short line (a test keeps it under 42 letters). If a picture, a number or a colour says it, no sentence does.
- **Only say what can be acted on.** A card has at most one or two tips, and only when something is wrong or can be done. "Everything is fine" is a green tick.
- **The same pieces everywhere:** round gauges for needs, slots for workers and beds (with a dashed one for free places, and a small × to take a frog off), faces with a word under them for family and friends, chips for facts, a yellow box with the price on the button for anything to pay for.
- **The raid banner is one line:** when, which side (the arrow), and a face and a number for each kind of rabbit once a lookout has counted them. A tap opens the raid page, with what each kind does and what defences are ready.
- **Hints and messages** are one line on a small phone wherever possible. A hint still names the building it is about, because the build menu marks tiles as "Needed" by reading it.
