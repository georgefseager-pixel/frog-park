# You Can’t Take It With You: game design doc

31 Dec 2026

## The game in brief

A first-person zombie survival game for phones where the reward is stuff. You drive to a street you will only ever see once, search other people’s homes, and decide what fits in your backpack and van. Then you take it home and arrange it however you like. You get one life.

*It’s the end of the world. What are you living for, if not for fun?*

**Four rules settle design arguments:**

1. **Space is the currency.** A teddy bear takes the same room as two days of water. Every item costs you something else you wanted.
2. **Fun items give no advantage.** An arcade machine can be played and a record player plays records, but nothing gives morale, bonuses or score. You take them because you want them.
3. **Risk is chosen.** You can see what you want, and roughly what it might cost, before you commit.
4. **The world never jokes.** The setting is quiet, sad and believable. The comedy comes from what the player decides to drag home.

**It is not** a combat game, a base-defence game or a crafting game. Zombies are there to put a price on time and noise.

**This is a personal project,** made for fun and not for commercial release. Don’t add accounts, analytics, ads, payments or app store preparation. When there’s a choice, pick whatever makes the game better to play, even if it takes more work. Don’t cut corners on how things feel, look or sound, and if something in this doc seems too hard, say so rather than quietly building a lesser version.

**How to read this doc:** all numbers are starting values to tune in play. Choices still to be made are listed under Open decisions.

## Core loop

A trip should take 10 to 15 minutes, with natural stopping points at home.

Every trip ends in a choice about what to leave behind:

1. **Pick a region.** Every street is new.
2. **Get in and rummage.** Noise draws zombies.
3. **Pack and haul.** Big things go by hand.
4. **Choose what to leave.** The street is gone for good.
5. **Unpack and arrange.** Anything goes anywhere.
6. **Enjoy it for a while.** Food and fuel run down, so you go back to step 1.

Die at any point and you lose everything, home included.

**The central choice is practical or fun.** A player who takes only water, tins and bandages is safer and lives longer. A player who sees a rocking horse and goes back for it is taking a real risk for something that will never help them. Both are valid ways to play, and the game never says which is right.

**Practical finds should be exciting too.** A generator, a camping stove or a water butt changes what you can do at home. The best practical items open up a new activity rather than topping up a bar.

## View and touch controls

The game is first person throughout, because decorating a home is only satisfying if you can stand in it.

| Action | Control |
| --- | --- |
| Walk | Left thumb, floating stick |
| Run | Push the stick to its edge; running is loud |
| Look | Drag anywhere on the right |
| Interact | Tap the object, or use the button that appears when you look at it |
| Shove or swing | One button, bottom right |
| Drop what you’re carrying | One large button, always visible while your hands are full |

- Buttons name the action: Search, Take, Carry, Open. Show two or three at most.
- Small items need generous aim assist. If a mug and the shelf behind it are both under the thumb, pick the mug.
- Support portrait and landscape. Portrait suits searching and packing, because the drawer sits above the backpack.
- Pause automatically when the app loses focus. A phone call must never kill the player.

## Rummaging, packing and hauling

These three actions are most of the play time, so they need to feel good before anything else is built.

### Rummaging

- Opening a drawer, wardrobe or box fills the screen with its contents, seen from above and piled up.
- You drag socks, papers and tea towels aside to see what’s underneath. Finds are partly hidden and never listed. Everything in there is a real item you can take, socks included. Common things simply turn up far more often, so there’s always something to sift through.
- Drag a find straight into the backpack grid below.
- Time keeps running and the sound of the house carries on. If a zombie reaches you, the drawer closes and you’re back in the room.

### Packing

Everything has a footprint on a grid, like Resident Evil’s inventory. Items can be rotated. The same footprint applies in the backpack and in vehicles, but furniture never goes in the backpack, even if the squares would fit.

| Space | Starting grid | Fits, for example |
| --- | --- | --- |
| Backpack | 6 × 5 | A bear, a crowbar, three tins, two bottles of water |
| Hiking rucksack (found) | 7 × 6 | A gnome collection |
| Hatchback | 8 × 6 | An armchair, a chest of drawers and a few loose finds |
| Van | 11 × 8 | A sofa, a wardrobe and a grandfather clock, with gaps to fill |
| Horsebox | 10 × 6, one space reserved for a large animal | A horse and its bucket |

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

### Hauling

- Furniture is carried by hand to the vehicle. You move slowly, make noise and can’t defend yourself.
- Containers keep their contents. You can empty the drawers, take the drawers full, or tip everything out and take only the drawers.
- Dropping your load is instant. “Do I let go of the wardrobe?” should be a regular question.

## Generated trips

Home is permanent. Every trip creates a new place, and anything you leave there is gone for good.

### Choosing a region

You pick a region, and the game generates a new street there. The region tells you roughly how dangerous it is and what kinds of building are likely, but nothing about what’s inside them.

| Region | Danger | Likely buildings | Worth going for |
| --- | --- | --- | --- |
| Suburbs | Lower | Family houses, bungalows, corner shops, a school | Everyday supplies, furniture, toys, pets |
| High street | Medium | Small shops, pubs, charity shops, flats above | Variety in a small area |
| Industrial estate | Medium | Warehouses, furniture showrooms, self-storage units | Large items, tools, sealed units that could hold anything |
| Countryside | Few zombies, but far from help and heavy on fuel | Farms, cottages, stables, a manor house | Animals, antiques |
| City centre | High | Offices, coffee shops, expensive homes, department stores, museums | Espresso machines, art, designer furniture, rare finds |

- **Likely, never certain.** Any building can appear in any region at low odds, so a village might have a tiny museum.
- **No permanent landmarks.** If you leave a museum half-searched, it’s gone. Another will turn up eventually, with different things in it.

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
6. **Decide the danger:** locked doors, zombies inside, and how many exits there are.

### Keeping it surprising

You should never walk into a room already knowing what’s there. The owner makes a house make sense afterwards, not in advance.

- **Never name the owner or their traits** in the interface. The player works it out, or doesn’t.
- **Don’t theme the whole house.** Most rooms stay normal, even in the strangest home.
- **Clues are optional and can mislead.** A garden full of gnomes doesn’t promise more inside, and the oddest homes may look dull from the street.
- **Some things don’t belong.** Roughly one container in ten holds something from the wrong room, or something nobody could explain.
- **Others got there first.** A house may have been looted, or used as a hideout by someone who left their own things behind.

**Let things fall as they may.** Don’t stage big moments or guarantee a special find on each street. Some trips will be extraordinary and some won’t, and the odds alone decide.

Traits to start with: clock collector, taxidermist, prepper, toy collector, gardener, musician, retired diver, bird keeper, amateur astronomer, magician, model railway builder, hoarder of road signs.

Shops, offices and other buildings use the same steps, with a trade in place of an owner. The people who worked there left things too, so an office desk can be as personal as a bedroom drawer.

### Leaving

Before driving off, show the packed vehicle and what’s still lying on the pavement. Confirm once. After that, the street is deleted.

## Items, animals and collections

Practical items keep you alive and let you do things. Fun items are there because you want them. The two kinds matter equally, compete for the same grid, and often need each other.

| Kind | Examples | What it does |
| --- | --- | --- |
| Supplies | Tins, water, bandages, fuel, batteries, coffee beans | Used up, by you or by your things |
| Tools | Crowbar, cricket bat, tin opener, toolbox, hiking rucksack | Quieter entry, defence, repairs, more space |
| Equipment | Generator, camping stove, water butt, wood burner, planters | Opens up something new to do at home |
| Appliances | Fridge, toaster, espresso machine, lamps | Work when powered: keep food fresh, cook, brew, light a room |
| Furniture | Sofa, bookcase, grandfather clock | Adds surfaces and storage |
| Fun | Teddy bears, gnomes, taxidermy, road signs, arcade machines, record players, other people’s wedding photos | No advantage, though some can be played or switched on |
| Animals | Cat, hen, goat, horse | Company that needs feeding; hens lay eggs |
| Common things | Socks, letters, tea towels, cutlery, phone chargers | Fill the drawers; take them if you want them |

Every item gets one line of dry, sincere description. Aim for about 60 item types in the first full version, plus the common things that fill drawers, with variations in colour and condition.

### Animals

- You have to get close without startling them, then pick them up.
- They’re awkward cargo. A cat may wriggle and make noise in the backpack, and a horse needs a horsebox.
- At home they wander freely, sit on furniture and get in the way.

### Official sets

A fictional toy line, called Fathom Patrol for now, has 12 deep-sea explorer figures. You don’t know how many exist until you find a battered catalogue, which then becomes your checklist. Figures turn up in odd containers on any street and are more common in toy shops and collectors’ homes. More sets can follow the same pattern.

### Your own collections

These need no system at all. If someone fills a room with blue mugs, that’s a collection. The game never detects, counts or rewards it.

## Home and free placement

Home starts as an empty house with a mattress on the floor. There are no display slots, plinths or preset spots. The player puts things where they want them.

- Any item can go on any surface: floors, shelves, tables, window sills, or on top of other items.
- Pictures, signs and mounted heads hang on walls.
- Items turn freely and don’t snap to a grid. Overlapping slightly is fine, so shelves can be crammed.
- Large furniture can’t pass through walls. It slides to the nearest spot that fits.
- If you move a table with things on it, those things fall to the floor.
- There is no mains electricity, so lamps need a generator or batteries. A lit room full of your finds at night is the reward shot.

**Furniture earns its space** by adding surfaces, so stealing a bookcase to hold your gnomes makes sense. Supplies need shelves too.

**Defence is a side effect.** Zombies can’t get past a wardrobe pushed against the door, but no turrets, traps or wall upgrades exist.

## Reasons to go back out

The rhythm is: come home, unpack, enjoy it for a while, notice you’re short of something, and head out again. Two forces drive it.

- **Need pushes.** Food and water run down whatever you do.
- **Want pulls.** The things you bring home need other things. The more you own, the more reasons you have to leave.

Only food and water are compulsory. Every other loop starts because the player chose to bring something home.

| You bring home | So now you need | Which leads to |
| --- | --- | --- |
| A generator | Fuel, extension leads | Power for a few things at once, never everything |
| An arcade machine | Power, and a new fuse if it’s broken | Playing it, and wanting a second one |
| An espresso machine | Power, water, beans | A morning coffee, and hunting for cups |
| A fridge | Constant power | Fresh food that lasts, at a steady cost in fuel |
| A record player | Power, records | A search through every shelf of records you pass |
| A camping stove | Gas canisters | Hot meals from tins and dried food |
| Planters | Seeds, compost, water | A slow supply of fresh food |
| Hens or a cat | Feed | Eggs, or simply a cat |
| Too many gnomes | Another bookcase | A bigger space problem |

### Power is the main loop

- **The generator and the van use the same fuel.** An evening of arcade games might cost you the trip to the countryside.
- **Each generator runs a limited number of things.** You choose what’s plugged in tonight.
- **Generators are loud.** Running one can bring zombies to your door, so where you put it matters.

### Broken and incomplete finds

Some of the best items come home not quite working: a clock without its key, a projector without film, a jukebox with a blown fuse. Repairs mean finding the right part and fitting it. There are no recipes or crafting menus.

### Keeping the balance

- A good haul should buy two or three quiet days. Home must have time to be enjoyable.
- Time passes while you play, cook and rearrange, so relaxing slowly creates the next trip.
- The game never gives quests or tells you what to fetch. The player looks around, sees what’s missing, and decides.

## Survival, zombies and death

Survival exists to push the player out of the door. Playing carefully should work: you can live a long time in an empty house.

### Needs

- Food and water fall steadily. At zero, health drains slowly enough to allow one more trip.
- Fuel limits how far you can go, so distant regions cost more. It also runs your generator.
- Sleeping at home passes the night. Staying out after dark is allowed and dangerous.

### Zombies and noise

Zombies are slow walkers who react to sound first and sight second. The player can outrun one, but not while carrying a sofa.

| Action | Heard from about |
| --- | --- |
| Walking | 4 m |
| Running, or carrying furniture | 10 m |
| Dropping something heavy | 15 m |
| Forcing a door by hand | 25 m |
| Forcing a door with a crowbar | 8 m |
| Starting the van | 30 m |
| Running a generator | 20 m, for as long as it’s on |

A shove buys a second or two. Weapons help against one or two zombies and fail against a crowd.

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
- **Sound:** wind, distant groans, and very good drawer, zip and floorboard sounds. Use music only at home and when the title appears after death.
- **Writing:** short and dry. No winks at the player, no pop-culture references and no punchlines.

## Technical notes for Claude Code

**Suggested starting point:** a browser game in TypeScript with Three.js and Vite. It runs on a phone from a link, needs no app store to test, and is all text files, which suits Claude Code. It can be wrapped as an app later with Capacitor. Godot is the main alternative if a visual editor matters more.

### Structure

- **Items are data.** One definition per type holds its name, footprint, size, kind, description, surfaces, model and what it needs to work, such as power, fuel or a part. Adding an item should never need new game code.
- **One record per object.** Each item has an id, a type, a variation and exactly one location: in the world, backpack, vehicle, hands or another container. This prevents duplicates and makes “take the drawers full” work without special handling.
- **Trips come from a seed.** The same seed always builds the same street, which makes bugs repeatable. Keep the generator separate from rendering so it can be tested on its own.
- **Two kinds of place.** Home is saved in full. A trip saves its seed plus what has changed, and is discarded on leaving.
- **Tuning numbers live in one file:** hunger, noise distances, zombie speed, grid sizes, loot shares and region odds.

### Performance on phones

- Target 60 frames a second on a mid-range phone, and never drop below 30.
- Draw repeated items together, hide interiors that can’t be seen, and limit real-time lights to the nearest three or four.
- The hardest case is a home with 500 placed items. Build that test scene early.

### Automated tests worth having

- Packing: fit, rotate, reject and swap.
- Items: moving one never duplicates or loses it.
- Generator: across 1,000 seeds, every house can be entered, every room reached, and every home holds at least two or three things worth stopping for.
- Saves: saving and loading gives back an identical home.

## Build phases for Claude Code

Build one phase at a time, and play it on a real phone before starting the next. Phases 1 and 2 matter most: if rummaging and arranging aren’t satisfying on their own, zombies won’t fix that.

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

- **Build:** food, water and sleep, noise distances, zombies that hear and see, shoving and weapons, locked doors, injuries, death, and the last look at home ending on the title.
- **Leave out:** infection, and fuel until Phase 6.
- **Done when:** a death wipes the save, no single hit can kill, and closing the app never costs a life.
- **Play test:** have you ever dropped something you loved so you could run?

### Phase 5: Generated streets

- **Build:** the suburbs only, with former owners, traits, several floor plans, surprises, and two-storey houses.
- **Leave out:** the other regions.
- **Done when:** the generator tests pass across 1,000 seeds.
- **Play test:** does every house make you stop for something?

### Phase 6: Power and things that need things

- **Build:** generators, shared fuel, power limits, a playable arcade machine, an espresso machine, a fridge, a camping stove, and finds that need a part.
- **Leave out:** animals and planters.
- **Done when:** fuel can be spent on either the van or the generator, and running a generator attracts zombies.
- **Play test:** do you go out again because you want to, before you have to?

### Phase 7: More to want

- **Build:** the other regions and their buildings, animals, planters, the toy catalogue, more vehicles, and about 60 item types. Split this into one published update per region.
- **Leave out:** new systems that aren’t in this doc.
- **Done when:** each region has its own buildings and at least five items you rarely find elsewhere.
- **Play test:** do two players end up with completely different homes?

### Phase 8: Polish

- **Build:** sound, lighting, first-time hints, performance and battery use.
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
| Do you drive the vehicle yourself? | Drive in first person, or cut between places | Cut between places until Phase 7 |
| Can you move house? | One home for life, or move and leave behind what won’t fit | One home for life |
| How many floors do houses have? | Bungalows only, or two storeys | Bungalows first; add upstairs in Phase 5 |
| Do bites infect you? | Yes, as in Project Zomboid, or injuries only | Injuries only, so death stays fair |
| What survives death? | Nothing at all, or a single photo of the lost home | Nothing at all |

## Maybe later: winter

Not part of any phase. Don’t build this unless the project owner asks for it.

The game starts in autumn, and winter arrives if you live long enough. It would give long lives a harder stretch and make some finds matter more:

- **Heating:** wood burners need firewood, and electric heaters eat into your fuel.
- **Warmth:** coats, blankets and thick curtains become things you look for.
- **Food:** planters stop producing, so stored tins count.
- **Travel:** snow slows hauling, and days are shorter.

Consider it after Phase 7, if trips start to feel unnecessary once a home is well stocked.
