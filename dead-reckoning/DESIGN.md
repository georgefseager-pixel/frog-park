# Dead Reckoning: design document

*Working title. A zombie-apocalypse management game played on the real map of London, for your phone.*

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
- **The whole of London is about 50 MB** as standard map tiles (estimated from a sample; likely range 35–63 MB). A tighter custom format got it to 20 MB.
- **Your phone loads only what you look at.** A central tile, roughly 1.5 km across, is 90–160 KB.
- **It fits on GitHub Pages.** Your published games total 179 MB and the limit is 1 GB.

### How each building gets its use

The game tries these in order and stops at the first that fits:

| Step | Source | Share of buildings |
|---|---|---|
| 1 | A shop or service we recognise | 2% |
| 2 | The building's own type (house, school, church…) | 48% |
| 3 | The zone it stands in (residential, industrial…) | 48% |
| 4 | Nothing known: a guess from its size | 2% |

Step 1 is only 2% of buildings, but that is about 33,000 places to raid.

### What needs cleaning up

- **Big sites need filling in.** Guy's Hospital is recorded as one place, so only one of its buildings came out red. We'll use the site's boundary to mark the rest.
- **Chains need their own list** when borrowing from Overture. It files 134 of its Boots listings under "beauty supply" instead of pharmacy.
- **Private names stay out.** Many of Overture's listings look like firms registered to a home address. We take only known chains from it, which keeps private individuals out of a public game.
- **Heights are patchy.** Only 39% of buildings have one. The rest are estimated from type and size.

### What I ruled out

- **Google Maps:** its terms ban bulk downloading and storing places data, which is exactly what this game needs.
- **Live map services:** they'd make the game depend on someone else's server, and it wouldn't work offline.
- **Ordnance Survey's free data:** good building shapes, but no shop types. A fallback only.

### Licence

Free to use. The game must credit "© OpenStreetMap contributors" and Overture's other sources, and because the site is public, our processed map must stay under the same open licence (ODbL). One credits screen covers it.

## 3. How it plays

### The clock

The game runs on a clock you can pause, with normal and fast speeds. A day lasts about 8 minutes at normal speed. It pauses itself whenever you have a decision to make. Nothing happens while the app is closed, and there are no real-world waiting timers.

- **Morning:** see what the night cost you and set everyone's jobs.
- **Day:** send out runs, build, clear, claim ground.
- **Dusk:** get people home.
- **Night:** the dead are more active, noise carries, and attacks come.

### Choosing your base

Search or scroll to any building and tap it. You see four ratings, all worked out from real data:

- **Room:** floor area, so how many people it sleeps.
- **Strength:** what kind of building it is.
- **Exposure:** how many sides and streets it can be attacked from.
- **Supplies:** what's within walking distance.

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
| Parks, playing fields, allotments | Farmland, later on |
| Thames, canals, reservoirs | Water, once you can clean it |

**Supplies run out for good.** An emptied shop stays empty, so your surroundings are slowly used up. That is what pushes you to expand, farm or move.

### Scouting runs

1. Tap a target, or several for a round trip.
2. Pick one to four people and what they carry.
3. Choose **quiet** (slow, safer) or **fast** (loud, more hauled).
4. Watch them walk the real streets there and back.

Trouble on the way comes as short choices: *"The road's blocked at the junction. Go round, or push through?"* You see the risk before choosing. A long run may mean a night away from home.

### Your people

Survivors are named individuals with a former job, one main skill, two traits, and a health and tiredness state. Skills are **scavenge, fight, build, heal, grow**. Death is permanent.

You find people out on runs, and where you find them fits who they were: a nurse near a hospital, a mechanic near a garage. Every new arrival is a pair of hands and another mouth.

### Expanding and reinforcing

- **Claim** a building next to one you hold: clear it, then keep it staffed.
- **Reinforce** it: boarded windows, barred doors, a watch post. Taller buildings see further.
- **Give it a job:** beds, kitchen, infirmary, workshop, water store, armoury, farm.
- **Close streets:** barricade a road between two junctions. When your barricades, buildings and natural barriers form a full loop, everything inside becomes a **safe zone** where the dead no longer wander in.

Closing streets is the signature mechanic, and also the riskiest to get right, because real streets are messy. If full loops prove too fiddly, the fallback is a safe zone around each cluster of buildings you hold.

### Zombies

- **Where they are** follows the real city: stations, shopping streets and tower blocks are thick with them, suburbs thinner.
- **Noise draws them.** Gunfire, engines and building work all carry.
- **Hordes** move through the streets in groups you can see coming, if you have lookouts.
- **Attacks** come down real roads to specific barricades. You choose who defends which side and when to fall back. The fight then plays out by itself.

### Other survivors

Hostile groups set up in sensible places and take ground as you do, emptying buildings and closing streets. Each has a temperament: some trade, some demand a cut, some raid. You can bargain, ally, fight or take in their defectors. Your borders will meet.

The groups are fictional, and won't be based on real organisations, communities or places of worship.

### Losing and winning

If your base falls, survivors can flee and start again elsewhere with what they carry. You lose when nobody is left.

You can play on for as long as you like, with three goals to aim for:

- **Rebuild:** take back a whole borough. There are 33.
- **Escape:** ready a boat and get everyone down the Thames.
- **Cure:** gather what's needed from London's big hospitals.

### Look and feel

The screen should feel like a survivor's own paper street map, marked up as you go: red pen on lost streets, hatching over what you hold, scribbled notes, pins. It suits the subject, reads well on a small screen, and needs little artwork. Built for one thumb, held upright.

## 4. How it's built

- **A web page**, like your other games, that you can add to your home screen.
- **MapLibre**, a free map engine, for drawing, pinch-zoom and street names. My test drew the picture above with it. Phone speed is not yet proven, which is why it's the first test in Phase 0.
- **Two levels of detail.** Building by building around your base; the rest of London in 1 km squares, about 1,700 of them, each tracking hordes and who holds it. That keeps the whole city alive without draining the phone.
- **Small saves.** Only what has changed is stored on your phone. Phones can clear a website's storage, so you'll be able to export a save and load it back.
- **Offline play** for areas you've already opened.

### Publishing

- The game goes to the **`gh-pages` branch, in its own `dead-reckoning/` folder**, and touches nothing outside it.
- **`main` is never touched.**
- Source and this document live on the working branch.
- It will be at `georgefseager-pixel.github.io/frog-park/dead-reckoning/`.
- The map is rebuilt rarely, because each rebuild adds about 50 MB to the repository's history.

## 5. Phases

Each phase ends with something published that you can play on your phone. We don't start the next until the current one passes its test.

### Phase 0: The map

*All of London on your phone, with a use for every building.*

- Build the cleaned-up map from the two sources.
- Pan, zoom and search. Tap a building for its name, use and four ratings.
- "Make this my base" plants a flag and is remembered.
- First pass at the paper-map look.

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

**Passes when:** closing off your first block feels like a real win.

### Phase 3: People

*A group you care about.*

- Finding and recruiting survivors, up to around 40.
- Skills, traits, injuries, infection and morale.
- Events inside the base: arguments, illness, hard choices.

**Passes when:** losing someone makes you wince.

### Phase 4: Other groups

*You're not the only ones.*

- Hostile groups that expand, scavenge and hold territory.
- Trade, threats, raids, alliances and defectors.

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
2. **Closing streets is fiddly.** Tested in Phase 2, with the simpler fallback above.
3. **Some areas are dull or impossible.** The base ratings warn you beforehand, and Phase 6 evens out the extremes.
4. **It grows too big to finish.** Each phase is a playable game by itself, so stopping early still leaves you with something.

## 7. Decisions for you

I'll go with my suggestion on any you don't mind about.

1. **Clock or turns?** I suggest a clock you can pause, because watching people cross real streets is half the appeal.
2. **Endless, or with endings?** I suggest endless, with the three optional goals.
3. **Tone?** I suggest played straight: tense and a bit bleak, with dry humour in the writing.
4. **Name?** *Dead Reckoning* is a placeholder, and it sets the folder and web address, so it's easiest to change before Phase 0 is published.

---

*Sources: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Google Maps Platform terms](https://cloud.google.com/maps-platform/terms), [Overture places guide](https://docs.overturemaps.org/guides/places/). Map figures were measured from Overture release 2026-12-16.0 and the [BBBike](https://download.bbbike.org/osm/bbbike/London/) OpenStreetMap extract, both downloaded on 30 December 2026. Map data © OpenStreetMap contributors, Overture Maps Foundation, Microsoft, Meta, Foursquare.*
