# You Can’t Take It With You: game design doc

31 Dec 2026, updated 1 Jan 2027

## The game in brief

A first-person zombie survival game for phones where the reward is stuff. You drive to a street you will only ever see once, search other people’s homes, and decide what fits in your backpack and van. Then you take it home and arrange it however you like. You get one life.

*It’s the end of the world. What are you living for, if not for fun?*

**Four rules settle design arguments:**

1. **Space is the currency.** A teddy bear takes the same room as two days of water. Every item costs you something else you wanted.
2. **Fun is what you’re surviving for.** Fun items won’t feed you or protect you, but a home with nothing to do in it is a miserable one. They ease boredom and nothing else: no score, and no help out on a trip. You take them because you want them.
3. **Risk is chosen.** You can see what you want, and roughly what it might cost, before you commit.
4. **The world never jokes.** The setting is quiet, sad and believable. The comedy comes from what the player decides to drag home.

**It is not** a combat game, a base-defence game or a crafting game. Zombies are there to put a price on time and noise, and that only works if they frighten you. Fighting is what you do when everything else has gone wrong.

**This is a personal project,** made for fun and not for commercial release. Don’t add accounts, analytics, ads, payments or app store preparation. When there’s a choice, pick whatever makes the game better to play, even if it takes more work. Don’t cut corners on how things feel, look or sound, and if something in this doc seems too hard, say so rather than quietly building a lesser version.

**How to read this doc:** all numbers are starting values to tune in play. Choices still to be made are listed under Open decisions.

## Core loop

A trip should take 10 to 15 minutes, with natural stopping points at home. **There’s one trip in a day.** Whenever you get back it’s late afternoon, and you can’t go out again until you’ve slept.

Every trip ends in a choice about what to leave behind:

1. **Pick a region, and drive there.** Every street is new, and where you park is up to you.
2. **Get in and rummage.** Noise draws zombies, so know how you’ll get out.
3. **Pack and haul.** Big things go by hand.
4. **Choose what to leave.** The street is gone for good.
5. **Unpack and arrange.** Anything goes anywhere.
6. **Enjoy it for a while.** End the day, and see how your character spent it. Food and fuel run down, so you go back to step 1.

Die at any point and you lose everything, home included.

**The central choice is practical or fun.** A player who takes only water, tins and bandages is safer, but goes home to a bare, dull house. A player who sees a rocking horse and goes back for it is taking a real risk for something they can’t eat. Both are valid ways to play, and the game never says which is right.

**Practical finds should be exciting too.** A generator, a camping stove or a water butt changes what you can do at home. The best practical items open up a new activity rather than topping up a bar.

## View and touch controls

The game is first person throughout, because decorating a home is only satisfying if you can stand in it.

| Action | Control |
| --- | --- |
| Walk | Left thumb, floating stick |
| Run | Push the stick to its edge; running is loud |
| Look | Drag anywhere on the right |
| Interact | Tap the object, or use the button that appears when you look at it |
| Shove or swing | One button, bottom right. Each one costs breath |
| Get a weapon out | Take it out of the backpack and into your hands, like anything else |
| Push off one that’s got hold of you | Tap, and keep tapping |
| Draw a curtain, open or shut a door, open or climb through a window | Look at it, and use the button. Looking at an open doorway is enough to shut its door. Only at home do doors open by themselves as you walk up to them |
| Get over a low garden wall | Face it and use the button, or just run at it |
| Shove, swing or stomp | Its own red button, above the others. It never takes the place of any other button, so you can still shut a door on one |
| Drive | The same left thumb: push forward to go, a little for a crawl and all the way for flat out, sideways to steer, back to brake and then reverse. Let go to stop. The right thumb looks about |
| Get in and out | Look at either side of the cab, and use the button. Start, Switch off and Get out are buttons once you’re in it |
| Drop what you’re carrying | One large button, always visible while your hands are full |
| Change clothes, or your bag | Put on, when you’re looking at something to wear. A button at the top left shows what you’ve got on |

- Buttons name the action: Search, Take, Carry, Open. Show two or three at most.
- Small items need generous aim assist. If a mug and the shelf behind it are both under the thumb, pick the mug.
- Support portrait and landscape. Portrait suits searching and packing, because the drawer sits above the backpack.
- **Every screen is worth looking at.** Each is a real thing with the game’s own things on it: shelves to choose your tastes from, a paper doll for changing clothes, a folding map on the van’s seat, a diary for the end of the day, and a notepad when you pause. Never words and buttons on a dark box.
- There’s a pause button, always in the same place, and it works whatever is going on. The pause screen also lets you reset your save, after asking whether you’re sure.
- Pause automatically when the app loses focus. A phone call must never kill the player.

## Rummaging, packing and hauling

These three actions are most of the play time, so they need to feel good before anything else is built.

### Rummaging

- Opening a drawer, wardrobe or box fills the screen with its contents, seen from above and piled up.
- You drag socks, papers and tea towels aside to see what’s underneath. Finds are partly hidden and never listed. Everything in there is a real item you can take, socks included. Common things simply turn up far more often, so there’s always something to sift through.
- Drag a find straight into the backpack grid below.
- Time keeps running and the sound of the house carries on. You can hear someone at the door while you’re up to your elbows in socks. If a zombie reaches you, the drawer closes and you’re back in the room.

### Packing

Everything has a footprint on a grid, like Resident Evil’s inventory. Items can be rotated. The same footprint applies in the backpack and in vehicles, but furniture never goes in the backpack, even if the squares would fit.

| Space | Starting grid | Fits, for example |
| --- | --- | --- |
| Small rucksack, which you start with | 6 × 6, with the corners off. 32 squares | A bear, a crowbar, three tins, two bottles of water |
| Better bags, when you find them | Up to 8 × 7, in all sorts of shapes. See Bags | A gnome collection |
| Hatchback | 8 × 6 | An armchair, a chest of drawers and a few loose finds |
| Van | 11 × 8 | A sofa, a wardrobe and a grandfather clock, with gaps to fill |
| Horsebox | 10 × 6, one space reserved for a large animal | A horse and its bucket |

**Everything can go across between your backpack and the van at once,** with one button each way.

- **On a trip it’s slower than doing it yourself,** one thing at a time, and it’s bunged in wherever there’s space, so less fits. It can be stopped, or taken over by hand.
- **At home it’s quick,** and packed as well as it can be.
- What’s on your belt stays there, the fuel can stays in the van, and so does anything that won’t go in a bag or would spill.

**Boxes and furniture can be packed too, and go in the van with whatever’s in them.** That’s a fair way to bring more home, within limits:

- **They fill up.** Hard things need somewhere to lie and never go into each other. Clothes squash, but only so far. When there’s no room, the thing goes back where it came from.
- **They get heavy.** Everything has a weight, so a full box is slower to carry and louder, and a box of tins is much worse than a box of socks.

Starting footprints for common items:

| Item | Footprint |
| --- | --- |
| Tin, mug, toy figure | 1 × 1 |
| Water bottle, garden gnome | 1 × 2 |
| Crowbar, cricket bat | 1 × 4 |
| Teddy bear, cat, hen | 2 × 2 |
| Armchair, chest of drawers | 4 × 3 |
| Wardrobe | 4 × 6 |
| Sofa | 7 × 3 |
| Café espresso machine | 3 × 2 |

If an item doesn’t fit where it’s dropped, try the rotated version before refusing.

### Bags

You start with a small rucksack. There are better ones out there, and each kind holds a different amount, in a different shape.

| Bag | Grid, at its widest | Where you might find one |
| --- | --- | --- |
| Small rucksack | 6 × 6, with the corners off. 32 squares | It’s yours from the start |
| School bag | 6 × 6. 36 squares | A child’s bedroom, or hung up in a hall |
| Sports holdall | 8 × 5. 40 squares | A bedroom floor |
| Hiking rucksack | 5 × 6, and a pocket of 1 × 5 down each side. 40 squares | The cupboard under the stairs, or a shed |
| Big travelling rucksack | 8 × 7, with the corners off. 52 squares | Hardly ever, in the house of someone who went places |

- **The space inside is the shape of the bag.** The small rucksack has a narrower row at the top, and its bottom corners snipped off. It should look like the bag it is, and not like a box.
- **Rarer bags have more useful shapes,** and not only more room. A holdall is long and low with square corners, so a guitar or a cricket bat goes in flat. A hiking rucksack is tall, with a pocket on each side that’s a space of its own.
- **They’re fairly rare.** About one street in four has one somewhere, so finding it is an event, and the biggest is on about one in 25.
- **There might still be something in it.** Whoever it belonged to had often packed it and never gone. What’s in it comes with it when you put it on.
- **You wear one at a time,** and swap it for another when you find one. It works the same way as changing clothes.
- **Your things come across with you,** laid out just as they were. If they won’t all go in the new one, take something out first.
- **The old one is still a thing.** Leave it where the new one was, or take it home to hang up or keep things in. It can’t go inside the bag you’re wearing.
- **You’re told what you’re getting** before you swap, such as “Hiking rucksack. Holds more.”
- **Each looks like what it is,** and comes in a few colours and made-up makes.

The sizes are a starting point, to be settled by playing.

### Hauling

- Furniture is carried by hand to the vehicle. You move slowly, make noise and can’t defend yourself.
- Containers keep their contents. You can empty the drawers by hand, or take them full.
- Dropping your load is instant. “Do I let go of the wardrobe?” should be a regular question.

## Generated trips

Home is permanent. Every trip creates a new place, and anything you leave there is gone for good.

### Choosing a region

You pick a region, and the game generates a new street there. The region tells you roughly how dangerous it is and what kinds of building are likely, but nothing about what’s inside them. The danger below is how each usually is.

| Region | Danger | Likely buildings | Worth going for |
| --- | --- | --- | --- |
| Suburbs | Lower | Family houses, bungalows, corner shops, a school | Everyday supplies, furniture, toys, pets |
| High street | Medium | Small shops, pubs, charity shops, flats above | Variety in a small area |
| Industrial estate | Medium | Warehouses, furniture showrooms, self-storage units | Large items, tools, sealed units that could hold anything |
| Countryside | Few zombies, but far from help and heavy on fuel | Farms, cottages, stables, a manor house | Animals, antiques |
| City centre | High | Offices, coffee shops, expensive homes, department stores, museums | Espresso machines, art, designer furniture, rare finds |

- **On a map.** Setting off opens an old folding map with the places ringed in biro. Each says how dangerous it is, what’s likely to be there and how much fuel it takes. The nearest can always be chosen, however little is left.
- **Places fill up if you keep going back.** Go to the same one day after day and more of them gather there each time. Stay away and it settles down again within a few days, and somewhere you’ve left alone for a week or so is quieter than usual. The reason for it is to make mixing up where you go worth your while.
  - The third day running at one place is busier than usual, and the fourth is crawling with them. Going to two places in turn takes much longer to get that bad, and three in turn never does.
  - **The map makes it plain before you go,** with a tag on the place, more of them drawn round it, and a few words on why.
- **The estate is for the van.** Its buildings have yards to drive into and wide shutters to back up to, and much of what’s in them is too big to carry far. Storage units are padlocked, one story to each: a house move that never finished, a band’s things, a gym, a market trader with forty of the same bear. Bolt cutters are quick and fairly quiet, a crowbar is louder, and forcing one by hand is slow and loud.
- **Likely, never certain.** Any building can appear in any region at low odds, so a village might have a tiny museum.
- **No permanent landmarks.** If you leave a museum half-searched, it’s gone. Another will turn up eventually, with different things in it.

### Driving in, and where to park

You drive the van yourself, from the driver’s seat, into every area and out again. Only home’s own drive is done for you. Arriving is the first decision of a trip.

- **Stop far away,** and nobody hears you, but it’s a long way back with a wardrobe.
- **Drive right up to the house,** and loading is quick, but the engine brings them with you.
- **The engine is one of the loudest things you own.** Creeping along is quieter than driving fast, and too low for them to follow: they only go to where they first heard it. At speed they can follow it all the way. Turning it off matters.
- **The van is wherever you left it.** You load it there, and you have to get back to it. Which way it’s pointing and how much room there is behind it both matter when you’re in a hurry.
- **Streets are built to be driven:** parked cars, things in the road, and at least one way in and out.
- **It can’t get stuck for good.** From anywhere it will go, there’s a way to drive it out again. It bumps to a stop against walls, parked cars and the like. Anything loose, such as a television you’ve dropped behind it, gets shoved out of the way. Heavier things slow it down more, and it all makes a noise.
- **Reversing is done by the mirror,** which gets bigger while you’re going backwards.
- **Reaching it should feel like a lucky escape.** However many are round it, they never stop it dead, so you’re never sat there with nothing you can do.
- **It isn’t a safe place to be, though.** They come to the noise, and beat on it while it’s standing still or pushing through a crowd. The side windows crack, then go, and then they can reach you. Driving off is the answer.
- **It runs them over.** Hit one at speed and it goes straight down. Slower, and the van leans on it until it loses its footing. Either way the van goes over it with a bump, and it doesn’t get up again. Each one slows you down and makes a noise, and there’s no gore.
- **Running them over damages the van.** A few do nothing but dent it. Keep it up, and the windscreen cracks, a headlamp goes, and in the end it steams. By then it’s slower, louder and harder to start.
- **It always gets you home.** However bad it is, it’s still much faster than they are and still gets through a crowd. What it costs you is quiet, and time.
- **You mend it yourself,** with a spanner in your backpack. It takes longer the worse it is, and it’s noisy, so it’s a job for home. Whatever you’ve put right stays put right if you have to stop.
- **If it looks like a house, you can go in it.** Nothing at the edge of a street is there only for show. What’s beyond is hedges, trees, walls and sky.
- **The drive there and back is part of the trip.** You see the van on the road and the time going by, never a blank screen that looks as if the game has stopped.
- **Leaving means driving out,** the way you came in.
- **Home is different.** The van takes itself out through the gate when you set off, and back in to its place at the end of the drive when you get home. You can look round meanwhile, and change your mind until you reach the gate.

### People first, then houses

Purely random loot quickly feels like noise, so each home starts with the person who lived there. No home is a dud: every one has something that might catch your eye, even if it’s only a good lamp, a full toolbox or a mug you like. Strange homes are rarer, which keeps them exciting.

| Home | Share | What you find |
| --- | --- | --- |
| Ordinary | 50% | Everyday belongings, with at least two or three things worth stopping for |
| One trait | 35% | Mostly everyday, with an interest that shows somewhere |
| Two clashing traits | 15% | One ordinary trait and one odd one, such as a doomsday prepper who collected dolls |

The generator builds each home in this order:

1. **Pick a former owner** and roll for traits using the shares above.
2. **Pick a layout** from a set of hand-made floor plans, then mirror it and vary the doors and windows.
3. **Furnish each room** from its normal list, with some rooms missing things or used for something else.
4. **Decide where the traits show.** An interest might fill a spare room or be a single box in the wardrobe.
5. **Fill surfaces and containers** mostly with everyday items, plus a share of pure chance.
6. **Decide the danger:** locked doors, zombies inside, which curtains are drawn, and which windows were left open.

**Every house has more than one way out.** There’s a front door, usually a back door, and windows. Every window is big enough to climb through, upstairs and down, and there’s always somewhere to land. Gardens join up round the sides and through gaps in fences, so the way you came in needn’t be the way you leave.

**High fences between gardens can be climbed, at a price.** It takes two seconds and well over half your breath, and you don’t always make it over, least of all when you’re already tired. Zombies can’t follow, but it’s a poor bet with one behind you. Low walls are easy.

### Keeping it surprising

You should never walk into a room already knowing what’s there. The owner makes a house make sense afterwards, not in advance.

- **Never name the owner or their traits** in the interface. The player works it out, or doesn’t.
- **Don’t theme the whole house.** Most rooms stay normal, even in the strangest home.
- **Clues are optional and can mislead.** A garden full of gnomes doesn’t promise more inside, and the oddest homes may look dull from the street.
- **Some things don’t belong.** Roughly one container in ten holds something from the wrong room, or something nobody could explain.
- **Others got there first.** A house may have been looted, or used as a hideout by someone who left their own things behind.
  - **Looted, or just gone through.** About one house in eight has been properly looted: most of the food, water, tools and bandages are gone, half a dozen drawers hang open and empty, and what nobody wanted is on the floor. More often than that, somebody had a quick look, took a few things and left. Even then there’s always something they missed.
  - **You can often see how they got in.** The front door is off its hinges, or splintered and hanging open, or a window downstairs is smashed. Now and then there’s a battered door that held, or a broken window with nothing taken.
  - **It matters once you’re inside.** You can walk straight in, and so can anything else: there’s no shutting yourself in behind a door that isn’t there.
  - **Most homes haven’t been touched,** and the nearest one on a first trip never has. They should look lived in.
- **Sheds and greenhouses can be searched too.** They’re at the bottom of some gardens, with a bench and whatever was left on it. Some have next to nothing in them. Others have tools, camping things, a can of fuel or even a generator. Some sheds are padlocked, and forcing one open is loud. A shut shed is somewhere to hide and a greenhouse isn’t, and there’s only ever one way out.
- **Car boots can be searched as well.** Most are locked, and need levering open with a crowbar. It takes a while, it’s noisy, and you’re out in the street with your back to everyone. Now and then somebody left one open. Inside is what people keep in the car: tools, a blanket, a can of fuel, shopping that never got unpacked. Plenty are empty, and you can’t tell until it’s up.

**Let things fall as they may.** Don’t stage big moments or guarantee a special find on each street. Some trips will be extraordinary and some won’t, and the odds alone decide.

Traits to start with: clock collector, taxidermist, prepper, toy collector, gardener, musician, retired diver, bird keeper, amateur astronomer, magician, model railway builder, hoarder of road signs.

Shops, offices and other buildings use the same steps, with a trade in place of an owner. The people who worked there left things too, so an office desk can be as personal as a bedroom drawer.

### Leaving

Before driving off, show the packed vehicle and what’s still lying on the ground outside. Confirm once. After that, the street is deleted.

## Items, animals and collections

Practical items keep you alive and let you do things. Fun items are there because you want them. The two kinds matter equally, compete for the same grid, and often need each other.

| Kind | Examples | What it does |
| --- | --- | --- |
| Supplies | Tins, fresh food that’s probably gone off, water, bandages, fuel, batteries, coffee beans | Used up, by you or by your things |
| Comforts | Toilet rolls, toothbrush, toothpaste, soap, pillows, blankets, cigarettes | Make life at home comfortable; some get used up |
| Tools | Crowbar, cricket bat, tin opener, toolbox, better bags | Quieter entry, defence, repairs, more space |
| Equipment | Generator, camping stove, water butt, wood burner, planters, seeds | Opens up something new to do at home |
| Appliances | Fridge, toaster, espresso machine, lamps | Work when powered: keep food fresh, cook, brew, light a room |
| Furniture | Sofa, bookcase, grandfather clock | Adds surfaces and storage |
| Fun | Teddy bears, gnomes, taxidermy, road signs, arcade machines, record players, other people’s wedding photos | Ease boredom; many can be read, played or switched on |
| Animals | Cat, hen, goat, horse | Company that needs feeding; hens lay eggs |
| Common things | Socks, letters, tea towels, cups, plates, cutlery, phone chargers | Fill the drawers; take them if you want them. Some make home a touch more comfortable |

Items say what they are, with a detail in brackets where it helps, such as “Jumper (Blue)”. No longer descriptions. Aim for well over 60 item types in the first full version, plus the common things that fill drawers, with variations in colour and condition. The list under Must-have finds comes first.

### Must-have finds

The project owner would be disappointed not to see these. There should be lots more besides, but none of these should be missing.

| Find | What to make |
| --- | --- |
| Soft toys | Bears, rabbits, frogs, dogs, cats, dolls, aliens and more, in several sizes. A very big one is very rare, and works like furniture: carried by hand, and packed straight into the van |
| Action figures | All sorts: aliens, robots, superheroes, dinosaurs |
| Toy models | Flying saucers, giant piloted robots, city-stamping monsters, model cars |
| A creature series | A big set of collectable little monsters, in the spirit of Pokémon. A natural second official set |
| Doll’s houses | With rooms you can put small things in |
| Other toys | Toy weapons, and whatever else a child would have kept |
| Rubber ducks | Plenty of kinds |
| Comics | With covers worth looking at, and titles and genres like books |
| Books | Lots of interesting titles and covers |
| Video games | Home consoles, handhelds, and games in their cases |
| Packs of cards | Themed ones, each with its own backs and its own jack, queen and king. They’re what you play solitaire with. See Packs of cards |
| DVDs | Films and box sets |
| Pictures | Posters, paintings and photos, to hang |
| Taxidermy | Stuffed animals, skulls and the like |
| Statues and busts | From a mantelpiece to a garden |
| Ships in bottles | Different ships, different bottles |
| Decorative firearms | On the wall. For show: they don’t fire |
| Arcade and pinball machines | More than one of each |
| Knick-knacks | Lots of small odd things for shelves |
| Garden gnomes | Many variations |
| Fun mugs | With pictures and words on |
| Tea towels | Interesting ones |
| Clothes | With good designs and graphics, to wear or to keep. See Changing clothes |
| Lampshades | Varied, and separate from the lamp: take one and put it up at home |
| Pet things | Collars, mouse cages, fish tanks, beds and bowls. See Animals |
| Houseplants and seeds | Dead plants in all sorts of pots, and packets of seeds. See Growing houseplants |
| Sporting equipment | All kinds |

- **Make them look as if different companies made them.** Soft toys especially: some plain and old-fashioned, some cutesy, some dressed and standing like people, some just like the animal. The same goes for toys, mugs and clothes. A few made-up brands, each with its own style, will do more than lots of recolours.
- **Everything is our own design.** Nothing copies a real brand, character or logo.
- **Sizes vary too,** and bigger usually means rarer.

### Food that’s gone off

It’s a few weeks since anyone did the shopping. Kitchens are full of food, and most of it is rotten.

- **Fresh food is everywhere:** bread, milk, fruit, vegetables, meat, cheese, leftovers. Nearly all of it is mouldy, sour or black, and you can see which.
- **A little of it isn’t.** Some things keep: potatoes, onions, apples, a wax-covered cheese. You have to sift through the rest to find them.
- **It gets rarer with every trip,** because it’s all getting older. Early on, a fruit bowl is worth a look. Two weeks in, a good apple is a real find, and it’s tins or nothing.
- **Good supplies are scarce.** Tins, bottled water and bandages are worth being pleased about. A house might have two or three good meals in it, not a fortnight’s.
- **Rotten food can still be taken,** like anything else. Your character won’t eat it.
- **Good fresh food doesn’t last.** It goes off at home too, until there’s a fridge that works.

### Titles and genres

Books, records, films, games and anything like them each have a title and a genre, and show both when you look at one or pick one up: “The Salt Road (Adventure)”, not “Book (Red)”. Titles are made up. Cover enough genres that finding one you like means something.

### Using things

If you’d expect to be able to use something, you can, and it needs whatever the real thing would need. Objects should rely on each other wherever that makes sense.

| To use | You need |
| --- | --- |
| A handheld console | Batteries |
| A home console | Power from a generator, a controller and a television |
| A record player | Power and a record |
| A torch or portable radio | Batteries |
| A tin | A tin opener |
| A toothbrush | Toothpaste |

- **Without them, it doesn’t work.** Trying says what’s missing in a few words, such as “Needs batteries”.
- **Things that belong together are usually found together.** A console normally has its controller beside it. Now and then it doesn’t, and you have to find one somewhere else.
- **Supplies run out.** Batteries go flat, toothpaste gets used up, and then the thing that needs them stops.
- **New things should fit in with old ones.** When adding an item, ask what it could need and what might need it.

### Growing houseplants

This is the model for the kind of extra the game should be full of: two things you’d walk straight past turn out to belong together, and looking after the result becomes part of the day.

1. **Dead plants are everywhere.** Nobody has watered them for weeks. On its own, one is a brown stalk in a pot.
2. **Seeds change what it’s for.** Bring home a dead plant and a packet of seeds, and you can clear out the pot and plant them.
3. **It needs looking after.** When you end the day, the game asks whether you want to use a bit of your water on your plants. It’s the same water you drink, so some nights the answer is no.
4. **It grows,** a little each day it’s watered, until you have a houseplant of your own to put wherever you like.
5. **Neglect kills it.** Go without watering for too long and you’re back to a dead plant in a pot, ready for more seeds.

- **The pot matters.** You keep the one you found, so a good pot is worth taking for its own sake.
- **Different seeds grow different plants,** and the packet says which.
- **Nothing explains it up front.** Look at a dead plant with seeds in the house, and the button says what you can do.

**Keep adding things like this.** Learning to play something is another. They’re small, they use what’s already in the houses, and each one gives you something new to look for.

### Water

Clean water is scarce. What there is can be poured from one thing into another, and it behaves the same way wherever it came from.

- **Empties are worth keeping.** Drink a bottle of water or a carton of milk and you’re left with the empty. Fill it again wherever you find water.
- **Very rarely, there’s some already there.** The taps are dry, but somebody may have filled the bath, a sink or a basin while they still could, and there’s what’s left in a toilet. You can see whether there’s any in it.
- **Drink it on the spot,** which is worth doing if you’re thirsty in the middle of a trip, or fill whatever you’ve got with you and take it home.
- **Anything that holds water can carry it.** With a lid on, it goes anywhere. Without one, such as a saucepan or a bucket, it has to be carried in your hands to the van, where it rides safely.
- **Open ones spill** if they’re put in your backpack, or in a drawer or a box. The game says so first.
- **You can see how much is in it,** and it has a name to match: “Saucepan (Half full)”.

### Weather on a trip

About one day in four, it’s raining or foggy while you’re out, and that changes how you go about it.

- **Rain covers your noise.** They hear you from about half as far. You don’t hear them so well either.
- **Fog hides you from each other.** They see half as far. You can see across the road, and that’s about all, so you can walk right up to one.
- **Thunder covers everything,** for a couple of seconds. There’s a flash first, so it’s the moment to put a window in.
- **You know before you go.** The map says what it’s doing, and it’s the same weather at home and everywhere else. Staying in is always an option.
- **The first couple of days are dry and clear.**

### Catching rain

Now and then it rains. Anything you’ve left outdoors in your own yard that can hold water will have filled up.

- **Anything that looks as if it would hold water does:** a saucepan, a bucket, a washing-up bowl, a vase, a mug, an old bath. Each holds as much as it looks like it should, so a mug is a couple of sips and a water butt is days of it.
- **It has to be out in the open.** Nothing fills indoors or under a roof.
- **It doesn’t rain often,** so you can’t live on it. It’s a lucky morning, and a reason to have put the saucepans out.
- **You see and hear it.** Rain on the roof and down the windows, wet ground, and water lying in whatever you left out.
- **The rundown says so:** “It rained in the night. Two saucepans and the bucket filled up.”
- **It’s the same water as any other.** See Water. Drink it, make coffee with it, or give it to the plants.
- **Nothing tells you to do it.** The first time it rains on a bucket you left out by accident, you’ll work it out.

### Learning to play something

Another example of the same kind: a guitar, or any other instrument.

1. **Bring home a guitar,** and your character will pick it up of an evening. It relieves a tiny bit of boredom, and not for long.
2. **The rundown says why:** “Tried to play the guitar. You don’t know how.” After a few nights of that it does nothing at all.
3. **A book on playing the guitar changes that.** It has to be a beginner’s one. Working through it takes several evenings, and each one eases boredom more than strumming did.
4. **Then you need the next book.** Once your character has learnt what’s in it, they’re stuck again until you find an intermediate one, and after that an advanced one.
5. **Someone who can really play never gets tired of it.** It’s one of the best things to have in the house.

- **An advanced book is no use to a beginner.** “Couldn’t follow *Advanced Guitar*.” It’s still worth keeping for later.
- **Each instrument is its own skill,** with its own books: guitar, keyboard, violin and so on.
- **The books turn up like any others,** titled and on somebody’s shelf, more often in a musician’s house.
- **It belongs to your character,** and it goes when they do.

### Animals

- You have to get close without startling them, then pick them up.
- They’re awkward cargo. A cat may wriggle and make noise in the backpack, and a horse needs a horsebox.
- At home they wander freely, sit on furniture and get in the way.
- **The pets people left behind didn’t survive,** so there are none in the houses you visit, though their things are still there. An animal is a rare find from somewhere else.
- **Pet things are for using.** Put a collar on an animal, keep small creatures in a mouse cage, or turn a fish tank into a home for something.

### Official sets

A fictional toy line, called Fathom Patrol for now, has 12 deep-sea explorer figures. You don’t know how many exist until you find a battered catalogue, which then becomes your checklist. Figures turn up in odd containers on any street and are more common in toy shops and collectors’ homes. More sets can follow the same pattern.

### Packs of cards

An ordinary pack is easy to come by. Now and then you find a themed one: deep-sea creatures, a seaside town’s souvenir pack, a brewery’s, one that came free with a comic.

- **Each has its own look,** on the box, on the backs, and on the jack, queen and king.
- **You play with the one you picked up,** so a new pack makes solitaire look different that evening.
- **They’re for collecting,** like gnomes or bears. Nothing says how many there are.

### Your own collections

Keep enough of one kind of thing at home, such as teddy bears or gnomes, and the game recognises that you’re collecting it. Adding to a collection eases boredom.

- Practical things don’t count. Forty tins are a full larder, not a collection.
- Nothing says what to collect, how many there are or how many you’ve got. Only official sets have a checklist.
- Each one you add helps a little less than the last, so a second collection is worth starting.

## Home and free placement

Home starts as an empty house with a mattress on the floor. There are no display slots, plinths or preset spots. The player puts things where they want them.

- Any item can go on any surface: floors, shelves, tables, window sills, or on top of other items.
- Pictures, signs and mounted heads hang on walls.
- Items turn freely and don’t snap to a grid. Overlapping slightly is fine, so shelves can be crammed.
- Large furniture can’t pass through walls. It slides to the nearest spot that fits.
- If you move a table with things on it, those things fall to the floor.
- There is no mains electricity, so lamps need a generator or batteries. A lit room full of your finds at night is the reward shot.

**Furniture earns its space** by adding surfaces, so stealing a bookcase to hold your gnomes makes sense. Supplies need shelves too.

**No defences to build.** No turrets, traps or wall upgrades exist.

### The compound

**The compound is safe, and it should feel safe.** Nothing that happens there can hurt you, and nothing tries to. What sends you back out into danger is need, or wanting more.

The house stands in its own ground, with a chain-link fence all the way round and a gate across the drive.

- **It’s been made safe, by someone in a hurry:** fence panels, scaffold poles, pallets and sheets of corrugated iron, a padlock and chain. More makeshift yard than castle.
- **The van has its own spot** at the end of the drive, inside the gate. It goes out through the gate and back in by itself.
- **No zombies, ever.** None at the fence, none wandering past, none in the distance, and none to be heard.
- **Everything’s lighter here.** Furniture is much easier to shift than it is out on a trip, and you can run with nearly all of it. There’s no risk, so there’s no reason to make arranging your home hard work.
- **Noise doesn’t matter here.** Run the generator, play records all night, take a wardrobe to pieces. Being as loud as you like is part of what makes it home.
- **It should be a relief to get back.** The gate shuts behind the van, and the sound changes: birds, wind, your own front door.

## Days at home

Two stats sit alongside food, water and health: **comfort** and **boredom**. Both depend on the home you’ve made and what’s in it.

### Ending the day

Once you’re back from a trip and have put everything where you want it, you can end the day. The night passes, and you get a short rundown of what your character did with what’s in the house. For example:

> Ate beans, cold.
> Read *The Long Field* again.
> Used the last of the toilet roll.
> Slept badly on the mattress.
> No toothbrush or toothpaste.

- **Your character eats and drinks for themselves,** from whatever you’ve brought home: fresh food first, before it goes off, then the rest. You can still eat something yourself whenever you like.
- **Going without shows.** “Nothing to eat.” It says so whenever the cupboard’s bare, even on a night you could do without. A night with food and water leaves you better off than when you went to bed, and a night without leaves you clearly worse.
- **Everything in it really happened.** It names actual items you own, and anything eaten or used up is gone from where you put it.
- **Your character can only use what works.** A console with no power or controller doesn’t count.
- **Say when something runs out,** such as the last toilet roll, so it’s never a surprise later.
- **Plain and short.** A few lines in the game’s usual voice, with the things that changed most first.
- **It asks before spending water on plants.** If you have any growing, you choose whether they get some. See Growing houseplants.

### What affects comfort and boredom

| At home | Effect |
| --- | --- |
| A mattress on the floor | A poor night’s sleep. A proper bed is better, and better still with pillows and blankets |
| No toilet roll | Uncomfortable |
| No toothbrush and toothpaste | A little uncomfortable, every day |
| An instrument | Very little until your character can play it. See Learning to play something |
| A book you haven’t read | Eases boredom, most of all in a favourite genre. Rereading one does less each time |
| Nothing to do | Boredom climbs |
| A console, records or an arcade machine that works | Eases boredom, less so if it’s the same thing every night |
| Anything else you could pass an evening with: a pack of cards, a dartboard, a jigsaw | Eases boredom a bit, and wears off with repeating |
| A collection that’s growing | Eases boredom |
| Somewhere to sit, light in the evening, hot food | More comfortable |
| A cup to drink from, or a plate and cutlery to eat with | A tiny bit more comfortable. See Little touches |
| Houseplants you’re keeping alive | A little of both: more comfortable, and less bored |
| Cigarettes and a light | More comfortable if your character smokes, and uncomfortable without. Nothing at all if they don’t. See Smoking |

- **Lots of small things that add up.** Most effects are minor, and no single item makes or breaks a home. The more kinds of thing that count, the better.
- **More of the same helps less.** A second sofa does much less than a first.
- **It starts hard and gets better.** With a mattress and an empty house, your character struggles. Someone who survives long enough, and brings enough home, ends up very happy.

### Little touches

Ordinary things make ordinary life slightly nicer. Each is a very small boost to comfort, and they add up.

| You have | So your character |
| --- | --- |
| A cup or a glass | Drinks from it, and not straight from the bottle |
| A plate or a bowl, and cutlery | Eats a proper meal, and not out of the tin with their fingers |
| A table and a chair | Sits down to eat it |
| A tea towel, a doormat, a bath mat, curtains, a lampshade | Has a home that feels a bit more looked after |

- **Very minor, every time.** Nobody should go out for a fork because they have to. It should be a pleasant surprise that picking one up did anything.
- **Only ever a boost.** Going without costs nothing, and your character doesn’t complain about it. Nagging is for the things that matter, such as toilet roll.
- **They go together.** A plate does a little, and so does a fork. Both, at a table, with hot food, do a little more.
- **Once is enough.** One cup gives the whole boost. Ten don’t give ten.
- **The rundown shows it, now and then.** “Ate beans, off a plate.”
- **It makes junk worth a second look.** The mug at the back of a cupboard, or the odd fork in a drawer, has a use after all.

This is a way of thinking about the whole phase, not a full list. Wherever an everyday thing could make a small difference, let it.

### Your character’s tastes

When you start a new game, you choose what your character likes: a favourite and a least favourite genre of book, music, film and game. Ask only about things that really turn up, and keep it to a minute or so.

- **Favourites help most.** Reading a favourite genre eases boredom much more than an ordinary one. A least favourite helps only a little, but it’s still better than nothing.
- **Your character picks favourites first.** At the end of the day they reach for something they love, then something new, then something they’ve had before, and only then something they dislike.
- **The rundown shows it,** such as “Read *The Cold Nursery*. Hated it.”
- **It changes what you bring home.** A shelf of crime novels should be a find for one player and easy to leave for another.

### Changing clothes

You’re always wearing something, and you can change it for anything you find. A button at the top left shows what you’ve got on.

- **Swapping is quick.** Pick up something to wear and you can put it on there and then. What you were wearing goes where the new one came from.
- **Most clothes are the same as each other** as far as the rules go. You wear the blue jumper because you like the blue jumper.
- **Clothes can get ripped.** When a zombie gets you, it may tear your jumper, and you can see that it’s torn. Until you change it you’re easier to hurt, so a spare is worth having.
- **A few make a small difference,** and the game says what before you put them on, in a few words:

| Wearing | Does | It says |
| --- | --- | --- |
| A leather jacket | Takes some of the harm out of an attack | Tougher |
| Slippers | Make your steps quieter | Quieter |
| Running shoes | Let you run for longer before you’re out of breath | Runs further |
| A diving helmet | Takes a lot of the harm out of an attack, but can be heard a long way off | Much tougher. Much louder |
| A tool belt | Keeps one weapon on you, out of your bag | Holds a weapon |
| A coat with big pockets | Keeps a few small things out of your bag | Holds 4 small things |
| A bum bag | The same, round your waist, and a bit roomier | Holds 6 small things |
| Flippers | Slap with every step | Louder |

- **Some give you extra slots.** They’re separate from your bag, so they’re room you didn’t have before. What’s on your belt is quicker to get out than what’s in your bag, which could make all the difference. You see the slots beside your bag when you pack.
- **Take it off and you have to empty it first,** or carry what was in it some other way.
- **Small, apart from the odd daft one.** Nobody should have to dress for battle. The diving helmet is meant to be a rare and ridiculous find, with a real price to wearing it.
- **Anything you aren’t wearing is still a thing.** It can be folded, hung up, put in a drawer or left on the floor. On a wall it goes on a hanger, so a favourite shirt can be a decoration.
- **You can see what you’ve got on:** on the button, on your own arms and legs, and all laid out when you press it.

### Smoking

When you start a new game, you can also choose for your character to be a smoker. It’s off unless you turn it on.

- **A smoker has a few a day,** if there are any and there’s something to light them with. It makes them more comfortable, and the rundown says so: “Smoked three on the back step”.
- **Without any, they’re uncomfortable,** more than going without a toothbrush and less than going without toilet roll. It’s one of the things the game says they’re missing.
- **Cigarettes are a find.** They turn up where a smoker would have left them: a coat pocket, a kitchen drawer, beside an armchair with an ashtray. The houses of people who didn’t smoke have none.
- **They’re a supply.** A packet has so many in it and runs out, and each needs a light. Matches and lighters are worth having for the camping stove too.
- **If your character doesn’t smoke, they never touch them,** and never ask for them.
- **Little touches count here too:** an ashtray, a proper lighter, somewhere to sit outside.
- **The brands are made up,** like every other brand in the game.

### Saying what’s missing

The game tells you what your character is going without, such as a toothbrush and toothpaste, so there’s a reason to go out and find it. Show the few things that matter most, not a full list. Name the thing, but never where to find it.

## Reasons to go back out

The rhythm is: come home, unpack, enjoy it for a while, notice you’re short of something, and head out again. Nothing ever drives you out of the compound. You leave because you need something, or because you want more, and three forces see to that.

- **Need pushes.** Food and water run down whatever you do.
- **Home nags.** Your character gets bored and uncomfortable, and says what they’re missing.
- **Want pulls.** The things you bring home need other things. The more you own, the more reasons you have to leave.

Only food and water are compulsory. Comfort and boredom make the rest worth having, and most other loops start because the player chose to bring something home.

| You bring home | So now you need | Which leads to |
| --- | --- | --- |
| A generator | Fuel, extension leads | Power for a few things at once, never everything |
| An arcade machine | Power, and a new fuse if it’s broken | Playing it, and wanting a second one |
| An espresso machine | Power, water, beans | A morning coffee, and hunting for cups |
| A fridge | Constant power | Fresh food that lasts, at a steady cost in fuel |
| A games console | Power, a television, a controller | Evenings that aren’t dull, and a hunt for a second controller |
| A handheld console | Batteries | Something to do without the generator |
| A bookcase | Books you haven’t read | Checking every shelf you pass |
| A guitar | A beginner’s book, then harder ones | Something to get better at, and a reason to read every spine |
| A record player | Power, records | A search through every shelf of records you pass |
| A camping stove | Gas canisters | Hot meals from tins and dried food |
| A dead houseplant | Seeds, and a little water each day | A plant of your own, and then a windowsill of them |
| Planters | Seeds, compost, water | A slow supply of fresh food: three pickings from each bag of compost |
| A bucket, a saucepan, a water butt | Leaving outdoors, and a bit of rain | Free water, now and then |
| Hens or a cat | Feed | Eggs, or simply a cat |
| Too many gnomes | Another bookcase | A bigger space problem |

### Power is the main loop

- **The generator and the van use the same fuel.** An evening of arcade games might cost you the trip to the countryside.
- **Each generator runs a limited number of things.** You choose what’s plugged in tonight.
- **Fuel is the only price.** A generator is loud, but at home nobody minds.

### Broken and incomplete finds

Some of the best items come home not quite working: a clock without its key, a projector without film, a jukebox with a blown fuse. Repairs mean finding the right part and fitting it. There are no recipes or crafting menus.

### Keeping the balance

- A good haul should buy two or three quiet days, with no need to go out at all. Home must have time to be enjoyable.
- Time passes while you play, cook and rearrange, so relaxing slowly creates the next trip.
- The game never gives quests. It says what your character is missing, and the player decides whether to do anything about it.

## Survival, zombies and death

Survival exists to push the player out of the door. Playing carefully should work: you can live a long time in an empty house, but not happily.

### Needs

- Food and water fall steadily. At zero, health drains slowly enough to allow one more trip, and the screen says “Starving” or “Dying of thirst” for as long as it does. Nobody should ever drop dead without knowing why.
- An open wound bleeds, which drains health for a while and then stops by itself. A bandage stops it there and then. Bleeding never kills you, and never leaves you so weak that the next bite would. The screen says “Bleeding”, with a drop for each wound.
- Fuel limits how far you can go, so distant regions cost more. It also runs your generator.
- Comfort and boredom depend on your home. See Days at home.
- You get home in the late afternoon however quick you were, with the evening to put things away, eat and potter about.
- Ending the day at home passes the night, and shows you what you ate and drank. Staying out after dark is allowed and dangerous.

### Zombies and noise

Zombies react to sound first and sight second. One is a problem. Two are a reason to leave. Five will kill anyone who stands and fights.

- **There are plenty of them.** Several are about on any street when you get there, and some are shut in the houses. Every loud noise brings more, and they don’t all go away again.
- **You get a moment when you arrive.** Nobody’s waiting right where you come in, and it’s a little while before they notice you: longest on your first trip, when the nearest house has nobody in it either. Most of it is kept for when you’ve got out of the van. Get indoors before it runs out.
- **There’s always a house you can get to.** The way to the first one is clear, on every trip, and nobody new turns up until you’ve been indoors. Somebody might still be at the back of it, or upstairs, and the houses further on promise nothing.
- **More with every trip.** The first street has half a dozen. Ten trips in, there are twice as many, and quiet is harder to come by.
- **Leaving works, if you do it at once.** Someone who goes when they’re noticed nearly always gets away. Someone who finishes the drawer first gets hurt, and someone who stays dies.
- **You’re quicker than they are.** Keep walking and none of them will catch you. Run and you leave them behind. What they have is numbers, and that they don’t give up.
- **So it’s stopping that gets you caught.** A shut door, a dead end, another one coming the other way, one more drawer, or your arms full of sofa.
- **They grab.** Arms up, then a short lunge, so there’s always a moment to step back or shove. Keep moving and it misses. Once one has hold of you, you have a couple of seconds to push it off before it bites. Its friends don’t wait their turn.
- **They’re heavy.** They’re thrown about by a blow, they fall differently every time, and they get back up. Stopping one for good takes several.

| Action | Heard from about |
| --- | --- |
| Walking | 3 m |
| Running | 8 m |
| Carrying furniture | 4 m for a chair, up to 12 m for something very heavy |
| Shifting a bed about a room | 12 m |
| Taking furniture apart, or putting it back together | 10 m, for as long as it takes |
| Disconnecting a cooker | 8 m, for as long as it takes |
| Dropping something | 3 to 4 m for a chair, 14 m or more for something heavy |
| Forcing a door by hand | 25 m |
| Forcing a door with a crowbar | 7 m |
| Levering open a car boot | 12 m |
| Opening a window, or climbing through one | 4 to 5 m |
| Shoving or swinging | 4 m, and 7 m when it lands |
| Stomping on one that’s down | 6 m |
| Breaking a window | 22 m |
| A zombie banging on a door | 12 m, so one brings others |
| A door coming down | 17 m |
| Starting the van | 30 m |
| Driving | 9 m with the engine ticking over, 11 m at a crawl, 35 m or more at speed |
| Running into something | 8 m for a scrape, 24 m for a zombie, 30 m for a crash. Furniture is in between, and louder the heavier it is |
| Getting in or out of the van | 5 to 6 m |
| Mending the van | 10 m, for as long as it takes |
| Running a generator | 20 m, for as long as it’s on. Only out on a trip: at home, noise does nothing |
| Playing a radio or a record | 11 m, for as long as it’s on. Only out on a trip, too |
| Pouring fuel, or cooking on a stove | 4 m |

They don’t hear you too easily. Walk, keep your distance and take care, and it’s being seen that gives you away: they need a second or two to be sure of you, and the one that is calls the others.

**Any noise is dangerous.** Nearly everything you do can be heard by something, and some things carry much further than others. Heavier is always louder. Whenever a new action is added, decide how far away it can be heard.

### Shut in

The heart of a trip is being in someone’s house with something outside that wants to come in. For example:

> You shut the front door behind you and draw the curtains. Ten minutes later you drop a saucepan. There’s a bang on the front door, then another. You have perhaps half a minute, a full backpack and your eye on a grandfather clock. The back door is in the kitchen.

- **Hiding works.** With the doors shut and the curtains drawn, they can’t see you. If you keep quiet, the ones outside walk past.
- **Open curtains don’t.** Anything that can see you through a window knows you’re there. Drawn curtains make a room darker, so it’s harder to search.
- **Doors buy time, and then they go.** A zombie that knows you’re in there bangs until the door splinters and comes down. A front door lasts longer than a bedroom door, and a locked one longer still. More of them are quicker, but not by much, because there’s only so much room in a doorway. On its own, one takes about a minute to get through a front door and half a minute for a bedroom door. A broken door stays broken.
- **You can see how long you’ve got.** The wood splits a little more with every blow, and a dark shape stands behind the frosted glass.
- **You can see a door going.** It lurches with every blow, and more each time. Splits open round the lock and then across the panels, bits of wood fly off and lie on the floor, and by the end there are holes in it.
- **Windows too.** They bang on the glass, break it and drag themselves in over the sill. Glass goes sooner than a door does, but climbing through takes them a few seconds, and it’s loud. They drop in head first, lie flat on the floor, and have to pick themselves up.
- **Low garden walls trip them up.** You can hop over one. They fall over it, and have to get up again on the other side.
- **You can shut a door on one.** If it’s in the doorway and the door’s on your side, leaning on it sends the zombie back out. You can’t pull a door shut through one.
- **Heavy furniture holds a door.** Nothing gets past a wardrobe pushed against it, but it’s loud to move, and it’s one way out fewer for you. Light things don’t hold anything: a door isn’t saved by a pair of shoes.
- **There’s another way out.** The back door, a bedroom window, over the sill and round the side. Looking for it is the first thing a careful player does.
- **Getting in works the same way.** Some houses are locked up. Find a window that was left open, force the door, or break the glass. Climbing in through broken glass cuts you.
- **A way out is never cut off by accident.** An open door mustn’t end up standing across the only passage.

### Fighting

- **Your hands hold one thing.** To use a crowbar you have to have got it out, and while it’s in your hands you can’t carry a clock. Put it down somewhere handy, or keep it in the backpack and lose the seconds it takes to get it out.
- **Every swing costs breath.** So do shoving and running. Out of breath, your swings are slow and do almost nothing. Nobody wins by tapping quickly.
- **Blows have weight:** a wind-up, a jolt when they land, and a moment to recover. Miss, and you’re open.
- **Weapons wear out.** Each has so many blows in it, and levering doors open counts too. You can see it coming: a cricket bat cracks, and a crowbar bends, well before it goes. Then one day it breaks in your hands, usually with one of them in front of you. A spare is worth the room.
- **One or two, if you’re ready.** A rested player with a crowbar can deal with one, and two at a push. A crowd always wins.
- **A shove buys a second or two,** which is usually better spent leaving.
- **One that’s gone down can be stomped on** before it gets up. It takes a few, each costs breath, and you can’t do it with furniture in your arms. Its friends won’t wait while you’re at it.

### Death

There is one life and one save. Death wipes everything in this game, including the home and every collection.

That only works if death feels earned:

- No instant kills. Attacks have a visible wind-up, and several hits are needed.
- Danger builds in stages: a noise, a shape, a blocked exit, an injury.
- The player can always drop what they’re holding and run.
- The save is written continuously, so quitting neither cheats death nor causes it.

When you die, you get one slow, silent look around your home with everything where you left it. Then it’s gone, and the title appears on its own: *You Can’t Take It With You*. Show no score, no statistics and no “game over”.

## Tone, look and sound

Play it straight. The game treats a stuffed bear and a bottle of water with the same seriousness.

- **Setting:** ordinary British streets, a few weeks after everyone left. Bins are still out, and there are half-packed suitcases in the halls.
- **Look:** simple, realistic shapes with muted colours, low sun and fog. Avoid cartoon proportions. Fun items can be the brightest things in the scene.
- **Interiors:** daylight comes through windows, and rooms feel lived in. Each owner’s taste shows in the wallpaper and furniture.
- **Gore:** little to none.
- **Sound:** wind, distant groans, and very good drawer, zip and floorboard sounds. No groans at home. Use music only at home and when the title appears after death.
- **Writing:** short and dry. No winks at the player, no pop-culture references and no punchlines.

## Technical notes for Claude Code

**Suggested starting point:** a browser game in TypeScript with Three.js and Vite. It runs on a phone from a link, needs no app store to test, and is all text files, which suits Claude Code. It can be wrapped as an app later with Capacitor. Godot is the main alternative if a visual editor matters more.

### Structure

- **Items are data.** One definition per type holds its name, footprint, size, weight, kind, title and genre, surfaces, model, what it needs to work (power, fuel, batteries, a part or another item), what it uses up, and what it does for comfort and boredom. Adding an item should never need new game code.
- **One record per object.** Each item has an id, a type, a variation and exactly one location: in the world, backpack, vehicle, hands or another container. This prevents duplicates and makes “take the drawers full” work without special handling.
- **Trips come from a seed.** The same seed always builds the same street, which makes bugs repeatable. Keep the generator separate from rendering so it can be tested on its own.
- **Two kinds of place.** Home is saved in full. So is the street while you’re on it, and it’s discarded on leaving.
- **Tuning numbers live in one file:** hunger, comfort, boredom, noise distances, zombie speed, grid sizes, loot shares and region odds.

### Performance on phones

- Target 60 frames a second on a mid-range phone, and never drop below 30.
- Draw repeated items together, hide interiors that can’t be seen, and limit real-time lights to the nearest three or four.
- The hardest case is a home with 500 placed items. Build that test scene early.

### Automated tests worth having

- Packing: fit, rotate, reject and swap.
- Items: moving one never duplicates or loses it.
- Generator: across 1,000 seeds, every house can be entered, every room reached, every house has two ways out, no open door blocks a passage, and every home holds at least two or three things worth stopping for.
- Danger: a player who stands still and swings at a crowd dies, one who leaves by the back or a window gets away, and one who hides quietly behind drawn curtains isn’t found.
- Saves: saving and loading gives back an identical home.
- Days: the rundown only mentions things that are in the home and work, whatever it says was used up is gone, and no single item changes a stat by much.

## Build phases for Claude Code

Phases 0 to 6 are built. Build one phase at a time, and play it on a real phone before starting the next. Phases 1 and 2 matter most: if rummaging and arranging aren’t satisfying on their own, zombies won’t fix that.

### Rules for every phase

- **This repository holds other games. Leave them alone.** Work only inside this game’s own folder, `cant-take-it-with-you/`. Never edit, move or delete another game’s files on any branch.
- **Never commit or push to `main`.** This applies to source code, builds and quick fixes. Only the project owner changes `main`.
- **Keep source code on a branch called `cant-take-it-with-you`.** Commit and push there as you work.
- **Publish the playable game to `gh-pages`, inside this game’s folder only.** Update `cant-take-it-with-you/` and leave everything else on the branch exactly as it was. Many publishing tools replace the whole branch by default, which would delete the other games. Never force-push to `gh-pages`.
- **Check before every push.** Look at the branch and the list of changed files. If a push would touch `main` or anything outside this game’s folder, stop and ask.
- **Never deliver a build as a Claude artifact.** The project owner tests on a phone and can’t open artifacts there. The GitHub Pages link is the only way to play it.
- **Keep saves separate.** Games on the same GitHub Pages address share browser storage. Start every storage name with `cant-take-it-with-you`, and when the player dies, delete only this game’s data. Never clear all storage.
- **Don’t wipe test saves without warning.** Give saves a version number, and say when a change will reset them.
- **Stay inside the current phase.** Note ideas for later phases, but don’t build them.
- **Finish a phase properly:** tests pass, the build is published, the live link opens on a phone, and the other games still work.
- **Then stop.** Share the link, say what to test, and wait for a go-ahead before the next phase.

**Never spend the project owner’s money without permission.** The repository has art APIs set up that charge for every use. Don’t call them, run scripts or workflows that call them, or use their keys, unless the project owner has expressly said yes in the current conversation. Permission covers only the job it was given for. The same goes for any other paid service. If paid art would really help, say what it’s for and roughly how many images or models it needs, then wait. Until then, make art in code or use free assets whose licence allows it.

### Phase 0: Project and publishing

- **Check first:** see how the other games in the repository are published, and which branch GitHub Pages serves. If it isn’t `gh-pages`, stop and ask, because switching could take the other games offline.
- **Build:** the project skeleton, a tuning file, a test runner, and one command that builds the game and updates only its folder on `gh-pages`. Set the site’s base path to the repository name followed by `cant-take-it-with-you`.
- **Leave out:** any gameplay.
- **Done when:** a simple 3D room opens from the GitHub Pages link on a phone, `main` is untouched, and every other game on `gh-pages` is unchanged.

### Phase 1: One room, one drawer, one backpack

- **Build:** first-person walking and looking, a chest of drawers that opens full screen, piled-up contents to drag around, the backpack grid with rotation, and about 15 items, mostly common ones. Everything in the drawer can be taken.
- **Leave out:** zombies, needs, saving and furniture carrying.
- **Done when:** every item can be found, packed, rotated and put back with one thumb, and the packing tests pass.
- **Play test:** is searching a drawer fun with nothing at stake?

### Phase 2: An empty home

- **Build:** carrying, free placement, rotating, wall hanging, stacking, falling items, and saving and loading. Include a test scene with 500 placed items.
- **Leave out:** trips and vehicles. Provide a pile of furniture and objects to play with.
- **Done when:** a decorated home reloads exactly as it was left, and the 500-item scene stays above 30 frames a second.
- **Play test:** do you keep rearranging things after the test is over?

### Phase 3: One house and a van

- **Build:** one hand-made furnished house, hauling furniture outside, the van grid, containers that keep their contents, the leaving screen, and a simple cut to home and back.
- **Leave out:** random generation, driving and danger.
- **Done when:** a full trip works from home and back, and nothing is ever duplicated or lost except what was left behind.
- **Play test:** do you agonise over what to leave behind?

### Phase 4: Zombies, noise and one life

- **Build:** food, water and sleep, noise distances (including moving heavy things and taking furniture apart), zombies that hear and see, shoving and weapons, locked doors, injuries, death, and the last look at home ending on the title.
- **Leave out:** infection, fuel until Phase 7, the rundown until Phase 5, and comfort and boredom until Phase 8. Sleeping should be how a day ends, so the rundown has a place to go.
- **Done when:** a death wipes the save, no single hit can kill, and closing the app never costs a life.
- **Play test:** have you ever dropped something you loved so you could run?

### Phase 5: Streets, and getting out of them

- **Build, the street:** the suburbs only, with several houses to a street, former owners, traits, several floor plans, surprises, back gardens, and ways round the side. Everything is on one floor.
- **Build, the danger:** everything under Zombies and noise, Shut in, and Fighting. Curtains, back doors, windows to open, climb through and break, doors that are broken down, many more zombies, being grabbed, getting a weapon out, and breath. Better animation for all of it, above all being grabbed, blows landing, and falling.
- **Build, the day:** food that’s gone off, good supplies much scarcer, and the first version of the rundown when you sleep: what you ate and drank, or that there was nothing, and how you are for it.
- **Leave out:** the other regions, driving, upstairs, and comfort and boredom.
- **Done when:** the generator tests pass across 1,000 seeds, every house has at least two ways out, nobody can stand in one spot swinging and survive a crowd, and hiding quietly with the curtains drawn works.
- **Play test:** does every house make you stop for something? Has a noise ever sent you out of the back door?

### Phase 6: Driving and the compound

- **Build:** driving the van by hand, in and out of every area except home, where it drives itself, streets laid out for it, parking anywhere and loading there, engine noise, and the compound at home with its fence and gate. Two-storey houses, with stairs that zombies use too.
- **Leave out:** fuel until Phase 7, and other vehicles until Phase 9.
- **Done when:** the van can be parked anywhere it fits and loaded there, it can’t get stuck for good, there are no zombies anywhere at home, and a trip starts and ends at home’s gate.
- **Play test:** did you think about where to park? Was it a relief to get home?

### Phase 7: Power and things that need things

- **Build:** generators, shared fuel, power limits, a playable arcade machine, an espresso machine, a fridge, a camping stove, finds that need a part, and things that depend on each other: a handheld console and its batteries, and a home console with its controller and television.
- **Leave out:** animals and planters.
- **Done when:** fuel can be spent on either the van or the generator, and a generator can’t run everything at once.
- **Play test:** do you go out again because you want to, before you have to?

### Phase 8: Days at home

- **Build:** comfort and boredom, the full rundown, being told what’s missing, things that run out, rereading, recognising collections, and the everyday items this needs, such as toothbrushes, toothpaste, soap, bedding, films and games. Little touches, such as eating off a plate. Growing houseplants, from a dead one and some seeds. Instruments, and learning to play them from books. Choosing your character’s tastes when a new game starts, and favourite and least favourite genres changing how much things help. Choosing whether they smoke, and cigarettes. Water that can be poured: empties to keep and refill, the odd full bath or sink, and open things that spill in a bag. Rain, every so often, and things left out in the yard filling up with it.
- **Leave out:** anything that makes comfort or boredom a way to die.
- **Done when:** the rundown matches what’s really in the home, at least 30 kinds of item affect it, and a well-filled home is clearly happier than a bare one.
- **Play test:** does the rundown make you want to go and find something?

### Phase 9: More to want

- **Build:** the other regions and their buildings, animals and the things they use, planters, the toy catalogue, more vehicles, and well over 60 item types, with everything under Must-have finds. Split this into one published update for clothes and bags, which comes first, then one per region.
- **Build, clothes and bags:** wearing what you find, and swapping it with what you’ve got on. Jumpers that get ripped, the few clothes that make a difference, belts and pockets that hold things, and better bags to find, each with its own shape inside.
- **Leave out:** new systems that aren’t in this doc.
- **Done when:** each region has its own buildings and at least five items you rarely find elsewhere, and nothing under Must-have finds is missing.
- **Play test:** do two players end up with completely different homes?

### Phase 10: Polish

- **Build:** music, sound, lighting, first-time hints, performance and battery use.
- **Done when:** a new player can get through their first trip without being told how, at a steady 60 frames a second on a mid-range phone.

### Prompts to paste

Save this doc in the repository as `cant-take-it-with-you/design.md`, on the `cant-take-it-with-you` branch. Then start with:

```text
Read cant-take-it-with-you/design.md. This repository has other games in
it, so work only in the cant-take-it-with-you folder and don't change
anything else. Copy "Rules for every phase" into a CLAUDE.md in that folder.
Then do Phase 0 only. Keep source on the cant-take-it-with-you branch,
publish to this game's folder on gh-pages without touching the other games,
and never commit or push to main. Don't use any art APIs or other paid
services unless I expressly say yes, because they cost me money. I test on
my phone and can't open artifacts there, so give me the GitHub Pages link
and tell me what to check.
```

For each later phase, change the number:

```text
Read cant-take-it-with-you/design.md and the CLAUDE.md beside it, then start
Phase 1. Stay within its scope. When everything under "Done when" is true,
publish to this game's folder on gh-pages, not main, and leave the other
games alone. Then give me the link, tell me what to play test, and stop.
```

## Open decisions

None of these block Phases 0 to 3.

| Question | Options | Suggested default |
| --- | --- | --- |
| What happens if you drive into a zombie? | Nothing, it’s knocked down, or it damages the van | Decided: the van runs it over, and it stays down. It’s loud, it slows you, and too many of them damage the van. There’s no gore |
| Can you move house? | One home for life, or move and leave behind what won’t fit | One home for life |
| How many floors do houses have? | Bungalows only, or two storeys | Bungalows first; add upstairs in Phase 6 |
| Do bites infect you? | Yes, as in Project Zomboid, or injuries only | Injuries only, so death stays fair |
| What does being bored or uncomfortable do to you? | Nothing but the telling, small costs such as sleeping badly and healing slowly, or real danger | Small costs, never death |
| What survives death? | Nothing at all, or a single photo of the lost home | Nothing at all |

## Maybe later: winter

Not part of any phase. Don’t build this unless the project owner asks for it.

The game starts in autumn, and winter arrives if you live long enough. It would give long lives a harder stretch and make some finds matter more:

- **Heating:** wood burners need firewood, and electric heaters eat into your fuel.
- **Warmth:** coats, blankets and thick curtains become things you look for.
- **Food:** planters stop producing, so stored tins count.
- **Travel:** snow slows hauling, and days are shorter.

Consider it after Phase 9, if trips start to feel unnecessary once a home is well stocked.
