# Godsworn Academy — game plan

A gothic life-sim RPG for mobile. You are a first-year at Godsworn Academy, where the heirs of
the great houses are sent to be made fit to rule. The Academy teaches statecraft, the blade and
the gods. It also lets its students kill each other, so long as nobody sees.

Somewhere between a life sim (a school full of people with their own days and opinions), a
schoolyard brawler (classes, cliques, fights, getting away with things) and a deadly-academy
romance (bonds that can save you or get you killed).

## The one-line promise
**One year. Forty students. Make friends, make enemies, fall in love, and still be alive at
graduation.** Every year plays out differently.

## Pillars
1. **A living school.** Everyone has a timetable, a room, a temper and a goal. The school
   carries on whether or not you are watching.
2. **Bonds are the game.** Friends vouch for you, lie for you and guard your door. Rivals
   plot. Lovers know your secrets. Every relationship is a tool and a risk.
3. **Unseen is unjudged.** Killing is forbidden; being *caught* is what's punished. Murder is
   a puzzle of opportunity, witnesses, evidence and alibi, and the other students play it too.
4. **No two years alike.** The cast, their houses, secrets and grudges are dealt fresh from a
   seed each run. Stories come from the systems, nudged by a deck of events.

## Decisions I've made (change any of these)
| Decision | Choice | Why |
|---|---|---|
| Platform | Phones only. Plays in the phone's browser and installs to the home screen; no desktop version | No app-store step while we iterate; same tech as the frog park game |
| Tech | Three.js, plain JavaScript, no build step | Matches the repo; opens straight from a file or any static host |
| Look | Low-poly 3D with painted faces, like the protagonist model | Already established |
| Camera | Third person, drag to look, floating joystick to move | Reads well on a phone, shows off the characters |
| Who the students are | Adults: heirs are sworn at twenty | The game has killing and romance; nobody in it is a child |
| Session shape | One academy day ≈ 5–10 minutes of play; a year ≈ 30–40 days in three terms | Fits mobile sessions, a full run is a few evenings |
| The houses | Eight great houses each send five heirs-in-contention; one from each goes home as heir. You are the fifth Halloran | Your sharpest rivals share your name, so ambition starts at home |
| How students address you | By your house name, "Halloran" | Noble manners; and it saves naming the protagonist until there's a creation screen |
| Tone | Grim, dry, a little funny. Violence is sharp and has consequences, not gore | Bully's mischief with real stakes |

## Core loop (the target)
```
 Morning bell → class (build a skill, sit next to someone)
 Midday       → free time (talk, scheme, snoop, train)
 Afternoon    → class or trial
 Evening      → free time (feasts, trysts, pacts, ambushes)
 Curfew       → sneak out or sleep. Things happen in the night.
 ...and the Standing board is redrawn. Someone is missing at breakfast.
```

## Systems (what each one is, in a sentence)
- **Student**: house, patron god, skills (Blade, Guile, Lore, Grace, Nerve), traits, a secret, an ambition.
- **Bond** (between any two people): Affinity, Trust, Fear, Attraction, plus what each remembers of the other.
- **Timetable**: bells divide the day; classes, meals and curfew put people in places.
- **Standing**: the ranking of the year. Classes, duels, trials and reputation move it. The bottom is culled.
- **Violence**: sanctioned duels (public, ranked) and unsanctioned killing (private, risky).
- **Suspicion**: witnesses, evidence and gossip feed the proctors' investigation; alibis and framing push back.
- **Director**: a deck of events with conditions (a betrayal needs a trusted friend with a motive) that keeps each term eventful.

## The phases
Each phase ends with something you can play and react to.

### Phase 0 — The protagonist ✅
Low-poly protagonist model and viewer (`protagonist/`).

### Phase 1 — Walk the grounds ✅
The foundation everything else stands on.
- Phone-first shell: touch joystick, drag-look with a camera that follows by itself, pinch zoom
- Phone plumbing: automatic graphics level, install to home screen, offline play, screen kept awake
- The Cloister Quad: a walkable gothic courtyard (hall, cloisters, gate, statue, braziers)
- The protagonist walking and running, with collision
- A running clock with bells, and light that moves from afternoon through dusk to night
- Things to examine (the first scraps of the world's story), a title screen and an arrival scene
- Saved progress (where you are, what time it is, what you've seen)

*You judge:* does it feel like the place? Does it control well on your phone?

### Phase 2 — The cast ✅
- Student generator: names, houses, looks (hair, colouring, robe trim), traits, from a seed
- Students in the quad: standing, wandering, turning to look at you
- Talk to them: dialogue with a few choices (the camera comes round over your shoulder; portraits live in the journal)
- First bond values (Affinity), and a journal page listing who you've met
- Character performance: every character welded into three skinned meshes, models built one per frame and reused, no shadows from distant students

*You judge:* do the students read as different people at a glance?

### Phase 3 — The school day ✅
- Timetable and bells that actually move people between places
- New places: great hall, schoolroom, dormitory corridor and your own room (sleep), library; the training ground is in the quad
- Classes as short activities that raise skills (one mini-game per skill)
- Curfew, proctors on patrol, and being out of bounds
- The Standing board

Decisions made on the way:
- **Two sections.** The year is taught as two sections of four houses (yours: Halloran, Ashgrave,
  Morrow, Thornwick), which take the same five-day round of lessons in the opposite order, so a
  lesson never has forty people in it and rooms are never double-booked.
- **Masters and proctors are masked**, so the staff never need faces and read as one faceless
  institution.
- **A lesson is one mini-game, then time jumps to the next bell.** Sitting through four hours
  in real time would be dead play; a lesson is about a minute.
- **Merit** is the currency of the Standing: earned in lessons, lost to lateness (half an hour's
  grace), absence (doors shut two hours after the bell) and getting caught. The others' merit is
  settled from their skills each dawn, so the board moves overnight.
- **Free time is spent, not waited out**: studying in the library is an hour, practice at the
  dummies half an hour, sleep runs to dawn.
- Only the place you are in is built into the scene, and every place carries exactly four
  lights, so going through a door never stalls the phone rebuilding shaders.

*You judge:* is a day fun on its own, before any blood?

### Phase 4 — Bonds ✅
- Social actions: chat, flatter, confide, gift, mock, threaten, flirt; results depend on traits
- Students remember what you did, and tell each other
- Friends, rivals, cliques; students form bonds with each other, not just with you
- Favours: ask a friend to vouch, distract, keep watch

Decisions made on the way:
- **Four feelings, not one.** Each student holds Affinity, Trust, Fear and Attraction towards you.
  Fear fades a night at a time; the others only move when something happens.
- **Your skills matter in conversation.** Flattery and flirting are Grace, a cutting answer is
  Guile, a threat is Nerve, each against theirs; the result says what you rolled against.
- **Deeds are public, words are private.** A gift, a cruel word, a threat or how you answer a
  taunt is seen by everyone within a few strides and talked about at every bell; each listener
  takes it according to whose friend they are and what they're like. Flattery and confidences
  stay private, unless you confided in someone who'd sell you.
- **"Distract" became "answer for me at roll call"**: a friend in your section covers one missed
  lesson. With *vouch* (if you're caught after curfew) and *keep watch* (a whistle when a
  lantern comes your way, and the proctors grow sure of you more slowly) that's three favours.
  Whether a friend keeps their word is decided when they promise, by how much they trust you;
  someone doing it out of fear is the least reliable.
- **Students come to you**: rivals and the cruel to taunt you in public (laugh it off, answer
  in kind, step in close, or walk away), friends to ask you over, admirers to court you, the
  frightened to make peace.
- **The students' own web is simulated a day at a time**: who spent time with whom, and how
  their temperaments sit together. Friendships pull small cliques together, falling-outs split
  them, and the changes are the talk of breakfast. Kept slow enough that a year has a shape:
  roughly fifteen new friendships and fifteen new rivalries in the first twenty days.
- Romance beyond flirting (courting, jealousy with consequences, being someone's) waits for
  Phase 6.

*You judge:* do people feel like they have opinions?

### Polish pass ✅
A bug and rough-edge sweep before Phase 5: indoor camera, touch edge cases, curfew and
time-skip logic, favours and gossip, small-screen layout, offline updates. Details in the README.

### Phase 5 — Blood ✅
- Duelling: a quick, readable stance-and-timing duel built for thumbs
- Unsanctioned killing: isolate, strike, hide the evidence; poison and "accidents" from class skills
- Witnesses, evidence, proctor investigations, the suspicion meter, alibis and framing
- Students kill each other too, and may come for you
- Being caught: trial, and the end of your year

Decisions made on the way:
- **Four ways to kill, each from a skill.** Your father's knife (Blade and Nerve, in a struggle;
  it leaves blood). Poison (Lore 16 brews one vial from the library herbals, at most once every
  three days; given in a honey cake, they die in the night). A fall (Nerve): after dark, walk
  someone to the top of the Great Hall steps and push. No blood, no weapon, and an inquest that
  may call it misadventure. One touch too many (Blade): after winning a duel, don't stop. The
  whole ring is watching; your Blade against theirs decides whether they saw a slip or a murder.
- **A kill is a struggle, not a button.** A short timing game, your Blade and Nerve against
  theirs, and their fear of you counts for you. Lose it and they get away, bleeding and knowing,
  and they'll go to the proctors unless they love or fear you too much to.
- **Anyone within fifteen strides is a witness** (and a master within sixteen ends it on the
  spot). Witnesses decide at the next bell whether to talk: friends who trust you, and those who
  are terrified of you, stay quiet, and their silence is noted in the journal.
- **Evidence is a list you can read.** At the inquest the Provost reads out what the proctors
  have against you, and every item is a thing you did: being seen there, being out after curfew,
  blood on your sleeves (seen by anyone who came close before you washed), the bloody knife in
  your trunk, the cake you were seen giving, the bad blood between you. Being in a lesson in
  front of a master is the best alibi there is; a friend who promised to vouch is the next best.
- **Framing**: name someone at the inquest (a Guile roll; the evidence against them helps), or
  slide the bloody knife under their door before the inquest sits.
- **The suspicion meter is the inquest's arithmetic**, shown in the journal and as a red line
  under the clock. Sixty is the line: above it, and above everyone else, you go before the
  Tribunal. A student above sixty is hanged at dawn.
- **There's time between the deed and the hall.** An inquest is called at least forty minutes
  after a death is discovered, never at night, and the clock stops while it sits. Hide the body
  and it may lie for days (each dawn there's a small chance it's found).
- **The others kill too**, rarely (at most one death in four days, from the third day; about one a week), and only
  those whose hatred has gone far enough; someone may have seen it, and then the guilty hang.
  Someone who hates you enough may come for you instead: alone, out of sight, any time, curfew
  included. A friend may warn you who. Lose that fight and you wake in the infirmary; lose the
  second and your year is over.
- **Duels are the legal way to hurt someone**: three touches in a chalk ring in the quad, before
  a crowd. Parry the cut as the ring closes, watch for feints, and riposte when they're open.
  Win and it's +5 merit and a reputation; the proud and the reckless will challenge you.
- **Every ending is final.** Hanged, confessed or killed, the save is wiped and a new year begins.

*You judge:* is getting away with it tense? Is being hunted frightening?

### Phase 6 — Hearts and knives ✅
- Romance arcs (any student, any gender), jealousy, and lovers as allies or liabilities
- Secrets: every student has one; learning it is leverage
- Pacts and betrayals: allies with motives can turn; so can you
- The Director's event deck: feasts, trials, ambushes, confessions, funerals

Decisions made on the way:
- **One lover at a time.** Anyone strongly drawn to you (attraction 6+, warmth 4+, and to whom
  you could be drawn at all) can be asked to walk out with you. Someone already spoken for
  usually says no, but not always, and their old sweetheart doesn't forget it. A lover does
  favours without the usual cooldown, swears you were together at an inquest, tells you other
  people's secrets in bed, and is a small good word at the Tribunal.
- **Jealousy is a counter, not a mood.** Every flirt your lover hears about adds one. At two
  they come to have it out with you (Grace to swear it meant nothing, Guile to deny it), they
  stop swearing for you, and they start to look like a betrayer. At five they leave. A lover
  you leave or shame becomes an ex, and if you'd traded secrets, everyone hears them.
- **Every student has one secret**, dealt from the year's seed and weighted towards the small
  ones: debt, cheating, a hidden sickness, bastardy, theft, a forbidden god, spying for another
  house, a killing before the Academy. Some can be found by searching their room in the
  dormitory while they're out (twenty minutes, Guile, and a chance of being seen). Others only
  come from people: gossip from the loose-tongued, a confidence from someone who trusts you,
  a pact, a lover. Watching a beating, or hearing a confession, gives you worse ones.
- **A secret is used two ways.** Hint at it (Guile against their Nerve, harder the worse the
  secret) and they're under your thumb: frightened, obliging, and they'll swear for you. Or say
  it out loud (or spread it to someone else) and it's the breakfast news: their merit falls,
  and the worst (spying, an old killing) get them sent home. A murder said aloud hangs them.
- **Pacts are sworn on blood, and you trade secrets.** At most two. A sworn friend does
  favours, swears for you, and now and then asks something back: humble a rival, or (the cruel
  and the ambitious) kill one, by a day. Do it and they're in your debt. Refuse twice, or let
  the day pass, and the oath is over.
- **Betrayal has motives you can read.** Each night, those tied to you weigh it: ambition (more
  so in your own house), cunning, low trust, jealousy, asks you refused, and above all whether
  you killed someone they loved and they suspect it. Honest and kind people rarely turn. A
  betrayer with something on you goes to the proctors, and your latest case is opened again;
  one without just tells the year your secrets. You can break an oath too; people hear.
- **The Director deals cards at the bells**, from what's true now, and plays them when you're
  free. Fixed: a feast every sixth day at dusk (toast your house or a friend, or lace a cup), the
  Provost's trial at midday every fifth day (a skill on show, for merit), and a funeral at the
  Tally Stone the day after a body is found (speaking for your own victim takes Nerve, and
  faltering is evidence). Drawn, with cooldowns: a love letter under your door, a sworn friend's
  ask, a silent witness wanting their price, pillow talk, a confession (a killer's, or someone's
  secret), a beating in the dark (step in, watch, or walk away). Ambushes stay with Blood.
- **The journal keeps count.** People cards show your ties (lover, sworn, under your thumb,
  betrayed you, knows your secrets) and the secret you hold; the Standing has a *Hearts and
  knives* box with what's owed and by when.

*You judge:* does a run tell a story you'd retell?

### Phase 7 — The year ✅
- Character creation: name, house, look, patron god
- Three terms with trials at the end of each, culls, and graduation
- Endings that reflect what you did and who's left
- New year, new seed: a different cast and different grudges

Decisions made on the way:
- **You make yourself at the gate.** Four steps on one panel, with you turning on the gravel
  above it (drag to turn): a name (or *Another* for a random one), one of the eight houses, a
  look (skin, hair, eyes, how you wear your hair, trousers or hakama, build) and a patron god.
  The house's colours dress you; everything else is yours.
- **Your house is your family.** Its four other heirs are your cousins and your rivals for the
  one seat. You start with +4 in your house's skill, and every line that used to say
  *Halloran* now names your house. Houses have feelings about each other (Ashgrave and Pell,
  say, can't stand each other), and a student's first warmth towards you starts from what their
  house thinks of yours. If you pick a house from the other section, you swap places with the
  Hallorans, so your cousins always sit in your classes.
- **Five gods, five small boons**, each tied to a skill (+5 to start): Vael the Iron Father
  (blade: a duel you win is worth twice the merit), Ismene the Lamp (lore: you can brew poison
  sooner), Sarth the Veiled (guile: evidence against you weighs less), Aune the Fair (grace:
  everyone starts a little warmer), and the Bellwarden who does not sleep (nerve: proctors are
  slower to notice you). Other students have gods too, mostly the god of what they're best
  at, and two people with the same god start a little warmer.
- **Thirty days, three terms of ten.** On the last day of each term (days 10, 20 and 30), the
  afternoon is the **term trial** in the quad, in front of the whole year: pick the subject you
  stand on, play it, and see where you placed. Everyone else sits it too. Standing aside costs 8
  merit, and missing it costs the same.
- **The cull is at dawn after the first two trials**: the bottom four in the Standing are sent
  home, trunks and all. The journal marks them *below the line* through the term so you can see
  it coming. If you're below the line, your year is over.
- **Graduation is at dawn after the last trial.** The top-ranked survivor of each house goes
  home as its heir. If that's you, you win; if one of your cousins beats you, you're the spare.
- **Every ending is followed by an epilogue** written from what happened: who you killed and
  whether anyone found out, your lover and how it ended, who swore to you and who sold you, the
  secrets you kept and used, which cousins are still standing, and how many of the forty went
  home with their names.
- **A new year is a new seed**: a different cast, different secrets and different grudges.
  Past years are kept on the title screen as a short chronicle (*Year 412: Ilse Pell, Heir*).

*You judge:* does a whole year feel like a story with a shape, and do you want to play another?

### Juice and polish pass ✅
- A sound synth in code (bells, steps, doors, chimes, steel, dread), with an on/off switch; the
  sound and score of Phase 8 build on it
- Feedback for every number that moves (merit, skills, rank), camera shake, flashes, a day banner
- Mini-games: sparks, hit-stop, streaks, a stamped verdict; interface motion throughout
- Bug fixes from three code reviews: year flow (interrupted endings and trials come back after a
  reload, the creation camera, culled students lingering, Begin no longer wipes the old year until
  you're through the gate), the social game (pillow talk with a lover who's gone, favours and gossip
  from the dead, confessions that repeated, pact asks for targets who left), and blood and the
  school day (the dead no longer stand up again when you change rooms, which could also lock the
  game; no phantom prompts where a body was; the struggle always leaves a fair window; a double tap
  can't choose from the next menu or leak into a lesson; the Vigil steers the way you drag; the
  curfew proctor waits for you to finish talking; one error can no longer freeze the game)

### Phase 8 — Feel ✅
- Weather: a kind for each day from the seed, with odds by term (rain in Ash, snow in Frost,
  storms in Embers), changing through the day; rain and snow drawn on the GPU around the camera;
  cloud greys the sky and flattens the light; fog closes in; lightning and thunder. Snow settles
  and melts; rain leaves the stones dark and puddled. Fog, rain and snow shorten the proctors'
  sight, and the dawn and curfew bells say so
- Crows: ten birds, three instanced meshes; perches high and low; pecking, hopping, startling,
  wheeling, roosting at night; circling over unfound bodies
- Sound: a generative score in D minor with moods (title, day, hall, night, danger with a
  heartbeat, hush in lessons, ending); wind, rain and room beds; a murmur for every speaker in
  their own pitch; caws and wingbeats; Music on/off
- Art: haloes round every flame, window dust, ground mist at night, leaves, ivy
- Tutorial: ten contextual tips on the first day, each pointing at its control and shown once;
  Tips on/off

### Phase 9 — Ship ✅
- App icon rendered from the game (the Unseeing, haloed by the rose window); full icon set
- Balance from simulated years: NPC lesson and trial scores recalibrated, a lasting drive per
  student; the score you need is now a gentle slope, not a cliff
- Battery: frame caps behind the journal and menu, Battery saver (30 fps)
- Saves: written on leaving the app, a daily backup copy, schema numbers with migrations
- Offline and install checked; performance measured (draw calls, triangles, logic time, save size)
- App stores: documented (PWABuilder); needs the owner's developer accounts
- Still worth doing with real people: playtests on real phones (only a person can tell whether
  the mini-games feel fair, and only a real phone shows the true frame rate and battery drain)

### Playtest pass ✅
After the first real playtest ("everyone was sparring", "I wasn't impressed by five minutes"):
- No lessons on arrival day.
- A guided first day: the cousin at the gate, the note, the welcome supper with a rival, an ally and the cup, then meeting the year.
- Solid students with bump reactions, and nameplates.
- The arrival plays over the academy.
- Readable toasts, fair checks on the first night, a lighter lesson overlay.
- Creation keeps its scroll; uncanny and green hair.

### Second playtest pass ✅
After "conversations don't wait", "people go through the dorm wall", "I can't stay seated and eat":
- Lines wait for a tap.
- Sit at any bench, table or desk; eat at mealtimes; sit a while.
- Students come and sit by you and talk; they use the quad benches too.
- A real door out of the dormitory, which students use.
- A steady objective marker that points from the screen edge.
- Toasts and nameplates kept clear of faces and speech.

### Third playtest pass ✅
After "I was told about a fight I never saw", "they walk in a procession", "everyone has the same face":
- Events stage their people in view, and the camera frames them.
- Staggered departures, groups walking abreast, wandering paths, a gait for everyone.
- Varied head shapes, painted faces, hairstyles (bob, braid), spectacles, earrings and clothes.
- Face, hairstyle and spectacle choices in character creation; the tousled hair's temple gap closed.

### Fourth playtest pass ✅
After "the choices are ambiguous", "I want to see at a glance who people are", "the clothes overlap":
- Choice labels that say what you're doing.
- Profile cards for everyone in a conversation or an event.
- Mantle, cape, satchel, scarf and cord rebuilt so nothing passes through anything else; the robe and skirts drape over the lap and move with the legs.

### Fifth playtest pass ✅
After "the trial and menus could be more interesting", "witnesses don't react", "make the mini-games more visually interesting", "male or female, by their names":
- Gender marks on every name, chosen at creation.
- Witnesses stare, freeze or flee from a killing.
- Every mini-game restyled: rooms, motion, rings, slashes, banners.
- An inquest and trial board with evidence cards, a balance and a stamped verdict; a framed pause menu; a livelier title and journal.

### Sixth playtest pass ✅
After "can characters who like you lie for you?", "being called to trial felt arbitrary", "people should introduce themselves", "seated through an event", "the crowd doesn't speed up":
- Witness stances (afraid / lie / silent / hedge / spite / tell), testimony in person, persuading or frightening a witness into recanting, a warning and time before the inquest.
- Strangers introduce themselves; more approaches; much more everyday dialogue.
- Stand up for events; crowds gather for the trial and funerals; fast-forward for everyone.

### Seventh playtest pass ✅
After "there's a lot to keep track of; make the UI more user friendly":
- A "Now" sheet behind the clock (next duty, dangers with advice, who's looking for you, standing favours, the day's bells, what's coming).
- The clock shows the worst danger and a "+N" count; name tags lead with your tie to the person; a tip points at the clock.
- Fixes: hall door jam, creator under the notch, off-centre icons, masters hovering over their chairs.

### Eighth playtest pass ✅
After "I don't understand the accident mechanic in duels, or how it relates to the court" and "the trial should start straight away when a master saw it":
- The ring accident: a preview in plain words, a played exchange instead of a hidden roll, the crowd taking sides by allegiance, testimony and evidence in the ring's own terms, and a card that says what happens next.
- A master as witness means the tribunal at once.

### Ninth playtest pass ✅
- Clothing variety within house colours; many more animations; rest-pose fix for reused models.
- `say.js`: varied and person-specific lines, per-student voice, cousins' roles, personal matters, context remarks.
- Group conversations (bystanders, companions on approach, turn to, story); curfew options.
- "Use them": walk away alone (and the lured kill), copy work, inform. Standing made live and competitive.

### Tenth playtest pass ✅
- Per-door dormitory prompts; locked rooms (keys, picks, Guile); night break-ins; the undercroft; "out of sight" corners; absent proctors.
- Walk-with-me replaces the lure; copying removed. Group talk: tap cards to turn, group introductions, whole-company options, camera and toast fixes.
- Truants. `idle.js`: events during study, meals, sitting, practice, desk. Opinion gaps (secrets told, inquest aftermath, thief/informer deeds).
- Ring deaths go to an immediate inquest; duel staging; quad signage; more approaches; dialogue reworded plainer.

### Eleventh playtest pass ✅
- Placed events (trial, funeral, feast, brawl) call you and wait instead of teleporting; missing them has consequences.
- Join the brawl, and finish it with the knife. `events.js` adds nine events through `GW.director.extend`.
- He/she pronoun tokens throughout; seated neighbours start talk; carved door tablets replace signage.
- Continuity pass from an audit: doors, unfound deaths, rank before lessons, lesson/kin/time-bound lines.

## How I'll work
- One phase at a time, each ending in a playable build, screenshots and a short note on what to look at.
- I'll make the design calls and write them down here; you overrule whatever you like.
- This file is the plan of record: I'll tick phases off and adjust it as we learn.
