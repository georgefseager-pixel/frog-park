# Collateral: the plan

*Working title. A superhero roguelike. Nothing here is final until it has been played.*

**Status:** Phases 1, 2 and 3 are playable at https://georgefseager-pixel.github.io/frog-park/hero/ and waiting for feedback.

## 1. The game in one page

You are a new superhero in a bad city. Each mission is a building, cut open so you can see into it from the side, with criminals, hostages and a problem inside. You look it over, choose a way in, and carry out a plan that takes seconds and can go wrong in one.

You start with fists, a good jump and no powers. After each building you choose one new power, so your options widen as the buildings get nastier. How you behave becomes who you are: the papers write about it, and criminals, hostages and police react to it.

**What the player should be saying**

- Before: "If I go in by the balcony, I can drop on the one with the shotgun before the other turns round."
- During: "No no no, he heard the glass. New plan."
- After: "MASKED MENACE LEAVES NINE DEAD, HOSTAGES 'GRATEFUL, I SUPPOSE'."

**Five pillars.** Every feature must serve at least one, and none may break one.

1. **The plan is the game.** Working out the approach is as much fun as doing it.
2. **Crisp and brutal.** Instant controls, decisive hits, short fights. You can die fast, and so can they.
3. **You always know why.** Every death and every alert can be traced to something you could have seen, heard or guessed.
4. **Powers are verbs, not numbers.** A new power gives you a new way to solve a building.
5. **The city remembers.** Killing, mercy, stealth and failure all change what happens next. Failing is a story, not a game over.

## 2. What we take from Gunpoint

Gunpoint (Tom Francis, 2013) is a side-view stealth puzzle game about breaking into buildings.

| What Gunpoint does | Why it feels good | What we do |
|---|---|---|
| You aim a jump with the mouse, see the arc, and let go | You commit to an exact, slightly absurd leap, and it does what it promised | **Drag to aim a leap** with a true arc. Where the line ends is where you land |
| Leaping into a guard knocks him down and pins him | Moving and attacking are the same act | **The pounce** is the basic takedown, through a window if you like |
| One shot kills you, almost as soon as you're seen, and you can flatten guards just as fast | Everything rests on who acts first | The same lethality on both sides, with a little more warning |
| Long falls don't hurt you | You can be bold, and jump first | **Falling never wounds you.** A big drop is just loud |
| The cutaway shows the whole building | You can plan, because you can see | The same: you see everything, always. The planning comes from people's routines, and from what your own noise will do to them |
| Crosslink lets you rewire switches, doors and cameras | You invent the solution, and guards walk into it | **Powers do this job**, along with doors, lights, glass and alarms that all affect each other |
| Guards follow simple, readable rules | You can predict them, and so manipulate them | Simple rules, always shown on screen |
| Death offers you a restart from seconds ago | Experiments are cheap, so you try silly things | **We can't copy this.** See below |

Francis has said he wanted to start from "What if the player is smarter than me?" We adopt that: if a power combination breaks a building open, that is a reward, not a bug.

### What Francis learned the hard way, and we get for free

His development blog changed this plan in five places.

1. **Extra routes alone are worthless.** He tried making "a building, not a level", with at least two routes to everything, and said it might be the worst level he'd ever made. Players took the easiest route and the rest was noise. What worked was **one clear, difficult, expected way in, plus the means to reject it**. So every building of ours has an obvious front-door problem, and your powers are how you refuse it.
2. **Style goals create routes.** Optional requests such as "don't hurt anyone" made the same level play differently without designing anything new. Our reputation system does this job, and callers can make requests too.
3. **Things must affect each other.** His list for exciting, unscripted play: things can change state in more interesting ways than alive or dead; they affect *each other*, not just you; the direct path is a true obstacle; and some things clearly matter.
4. **Let the jump adapt to the hand.** Testers aimed with small movements and never found their full leap. He made the game quietly rescale to however far away each player began. On a phone, where thumbs vary, we need the same idea.
5. **The prediction must be honest.** He fought mismatches between the drawn arc and the real jump. We build both from the same code from day one.

### The one real conflict

Gunpoint encourages experiments by making death nearly free. A roguelike makes death expensive. Combine them carelessly and players will creep around doing the safest thing, which kills the ingenuity we want. The lead designer of Mark of the Ninja warned of exactly this: players afraid of losing progress repeat whatever boring thing works. So ingenuity has to be affordable in other ways:

- **Trouble comes in steps.** A mistake normally means suspicion, then a search, then guns. You get a moment to rescue the plan.
- **One hit wounds, the next kills.** Being wounded is serious: you leave a blood trail and can't make a full leap. It is not yet the end.
- **You can always leave.** Get out of the building and the mission ends as a failure, the run goes on, and the paper is unkind.
- **Missions are short** (3 to 5 minutes) and a full run is about 40.
- **Practice is free.** A rooftop training building lets you try any power you have discovered, with no stakes.

### Two other influences

- **Mark of the Ninja:** hidden or visible is a clear yes or no, and you see how far a noise will carry *before* you make it. Aiming stops time with no limit (they tried a meter and called it "horrible"). Its designer also found that a 2D space works best at about one screen plus half to three-quarters of a screen in any direction. Beyond that, people get lost. That sets our building size.
- **Invisible, Inc.:** generated stealth levels. Its makers wanted players to learn the *systems*, not the levels. Uneven generated difficulty was also a common complaint, which is why our generator gets a checker (section 9).

## 3. A mission, start to finish

1. **The call.** One line of briefing: "Four gunmen, two hostages, third floor. Police are ten minutes out."
2. **Case it.** You begin outside, unseen, with no clock running. The plan view shows the whole building, who is in it and where each of them walks. Watch as long as you like.
3. **Go in.** Door, window, balcony, roof, vent, or a wall you no longer respect.
4. **Adapt.** The part where somebody turns round early.
5. **Finish or flee.** Meet the objective and get out, or cut your losses.
6. **The front page.** A headline, a few facts, and your reputation moving.
7. **Choose a power.** One of three.

**Time.** The game runs in real time. While you are aiming a leap or a power it slows right to a crawl (3% of normal speed), for as long as you like, so you have time to think. You can pause at any moment to look around, but you can't give orders while paused. *Phase 1 tests this.*

## 4. Controls on a phone

Landscape, two thumbs, no permanent on-screen joystick. Sight lines and gunfire are horizontal, so landscape shows more of what matters.

| Do this | To do this |
|---|---|
| Hold the left side and slide | Walk. Slide further to run, which is louder |
| Drag anywhere on the right side, then release | Aim and leap. Pull back into the centre to cancel |
| Tap a highlighted thing | Use it: open a door, flip a switch, free a hostage, take someone down |
| Tap a power, then drag or tap a target | Use a power. At most three active powers, on the right edge |
| Two-finger drag on the right | Look around. There is no zoom, because thumbs trigger it by accident |

- The aim line starts from your hero, not your thumb, so your hand never covers the target.
- The leap learns your thumb: it rescales to the length of your own drags, so everyone can reach full power comfortably.
- Touch targets are at least 48 px. Left-handed mirroring is still to come.
- Keyboard and mouse, and a controller, work from the start, so it can be tested on a computer.

## 5. Movement and feel

This is the part to be fussiest about. Starting values, all adjustable from a hidden tuning panel:

| Thing | Starting value |
|---|---|
| Walk / run | 3.2 / 6 metres per second, full speed within 80 ms |
| Leap | One storey up, or about 7 m across, unpowered |
| Late and early jump allowance | 100 ms each |
| Input to visible response | Within two frames |
| Falling | Never wounds you. Silent from one storey, a thud from two, very loud from three or more. One storey knocks a man out, two kill him |
| Freeze on impact | 70 ms for a pounce, 110 ms for a kill |
| Camera kick | Small, in the direction of the hit, gone in 200 ms, can be turned off |

**The signature moment** is the window pounce: slow-motion aim, release, full-speed flight, glass bursting inward, a tiny freeze on contact, the guard going over with you on top, then silence with glass still falling. If that isn't a joy to do twenty times in a row, we don't move on.

Other rules:

- The leap prediction uses the same code as the leap. It can never lie.
- You cling to walls and ledges automatically on contact and hold on until you choose to slide down or leap away. You can't climb a bare wall: that would make flight pointless. Drainpipes are the exception.
- Every action has a wind-up you can read and a recovery you can feel, and the hero's are always shorter than the enemies'.
- Sound carries half of it: thuds, glass, muffled voices, a room going quiet.

## 6. Stealth and information

### What you can see

**Everything, always.** The first version of this plan hid rooms until you had scouted or listened at doors. That's dropped: the open cutaway is the fun part, and planning needs something to look at.

So the uncertainty comes from people, not from walls:

- **Routines.** Everyone has a beat, drawn in the plan view. When two of them cross is for you to work out.
- **Consequences.** Before you commit you can see where the leap goes and how far the noise reaches, but not what each man will decide to do about it.
- **Change.** Men who've been disturbed don't go back to their old beat. The plan you made is only good until someone hears something.

**The plan view** opens before every job, running live. Once you're in, a small map in the corner shows the rooms, stairs, exits, you and what you came for. It never shows who's in there: for that you have to look.

### What they can see and hear

- **Sight:** a visible cone, blocked by walls, closed doors and darkness. Noticing you takes 0.35 to 0.9 seconds depending on distance and light, shown filling above their head.
- **Glimpses:** at the very edge of their sight they come to look, and don't raise the alarm.
- **Sound:** every noise draws a ring, and the ring is previewed while you aim. Closed doors and floors shrink it.

| Noise | Reach in the open |
|---|---|
| Sneaking, silent takedown | None, or 1 m |
| Running, opening a door | 4 m |
| Scuffle, body falling | 6 m |
| Glass breaking, door kicked in | 12 m |
| Gunshot, explosion | The whole building |

### How guards think

`Calm → Curious → Searching → Fighting → Shaken → Calm-ish`

- They notice bodies, broken glass, open doors, lights going off and colleagues who don't answer.
- They speak their thoughts in short bubbles ("Lights again?"), which gives you information and jokes at once.
- After an alert they never fully relax: they pair up, or watch the way you came in.
- **Aiming takes time.** A gunman raises, steadies (0.45 s, with a visible line) and fires. That gap is yours: hit the lights, break the line, or be on top of him.

## 7. Combat, killing and mercy

- **From behind, unseen:** a silent takedown.
- **Pounce:** pins the target, with some noise.
- **From the front:** you may win against one, will probably be wounded by two, and will die to three.

**The pistol.** An unlock in the finished game, always available for now. A button draws it; while it's out, the leap drag aims it instead, with the same slow-motion and an honest line that turns red if a hostage is in the way. One shot kills. The price is that the whole building hears it, and there are six rounds a job.

- **Holding someone up.** A man with a bat who sees it from a few metres away gives up instead of charging. He can't tell if it's empty, so you can bluff, until you pull the trigger and it clicks: anyone watching then knows, tells the men near him, and won't fall for it again. Walk over and tie him up, or don't.
- He picks the bat back up if you put the pistol away or leave him alone for a couple of seconds. Too close, and he takes his chances.
- Fire at anyone, and every man with his hands up decides he's next and fights. Anyone who saw you shoot won't surrender at all after that. Men who only heard it still might.
- Friends untie him if they find him. Men with guns never give up: they shoot.

**Killing is something your thumb does.** When someone is pinned, the first tap knocks them out. Keep hitting and they die. There is no menu and no "are you sure?". Shoving people out of high windows, taking a gun or bringing down a ceiling also counts, and the game remembers all of it.

Both choices have a real cost:

| | Knock out | Kill |
|---|---|---|
| Good | Reputation, surrenders, police goodwill | Permanent, fast, frightening |
| Bad | They wake after about 60 seconds unless tied up (2 s), or if a friend finds them | Blood and bodies alarm people. The city turns on you |

### People in the building

| Who | What they add |
|---|---|
| **Thug** (bat or knife) | Teaches the basics |
| **Gunman** | Punishes being seen |
| **Shotgunner** | Owns a room, slow to reload |
| **Lookout** | Watches windows and the roof, carries a radio |
| **Heavy** | Can't be pounced from the front |
| **Hostage-taker** | Threatens a hostage when alarmed, giving a visible countdown |
| **Technician** | Cameras, alarms, repairs the lights |
| **Hunter** | Late game. Specialises in people like you |
| **Hostages** | May freeze, run, scream or help, depending on your reputation |
| **Police** | Outside some buildings, or on their way once it gets loud. Ally, nuisance or threat |

A hostage never dies without a warning you could have acted on.

## 8. Powers

**The test for a power:** does it open a route, reveal something, change how people behave, or change the building? If it only makes a number bigger, it isn't a power. Endurance is the one exception, because you asked for it and because it lets a loud style survive.

**And it has to feel like a superpower.** The first eight were clever but timid. Every power should have a moment you'd put on a comic cover, and every offer of three includes at least one big, physical one.

| Power | What it lets you do | The catch | Upgrade ideas |
|---|---|---|---|
| **Heat vision** | Burn a line through doors, glass and everyone in the way | Kills whoever it touches, hostages included | Sweep it; cut through walls |
| **Super speed** | The world crawls for four seconds; run into people to send them flying | Long recharge | Run up walls |
| **Energy blast** | Hurl a roomful of people; aim down to launch yourself | The whole street hears it | Charge it up |
| **Force field** | Nothing hurts you, and bullets go back to the shooter | Four seconds | Put it on a hostage |
| **Invisibility** | Unseen for six seconds, even in the light | Still heard; hurting anyone ends it | Longer; hide a body |
| **Flight** | Reach anywhere; flat out, go through glass, doors and people | Short charge, refills on solid ground; the lookout can see you | Longer; carry a hostage |
| **Super hearing** | Shows how suspicious each man is, and where he's about to go | A gunshot dazes you | Hear radio calls before they're sent |
| **Super strength** | Smash walls, floors and ceilings, punch and throw people across rooms, land hard enough to stagger | Very loud, easy to kill by accident | Quiet lift; throw further |
| **Shadow step** | Jump between two dark places | Needs darkness | Bring someone with you |
| **Telekinesis** | Pull guns, lift and throw people, work switches and doors from afar | One thing at a time, needs a view | Heavier; two at once |
| **Tough skin** | Survive another hit | Blocked shots are still loud | Bullets bounce back |
| **Wall crawl** | Walk on walls and ceilings, drop on people | Slow, and you can't fight up there | Silent; hang people up |
| **Freeze breath** | Hold a person, door or alarm still | Short range; frozen people can shatter | Ice bridge |
| **Electric touch** | Lightning that jumps from man to man, and kills the lights on a floor | Alerts the technician | Choose which circuits |
| **Mind nudge** | One guard goes to look at something | Once per guard | He opens a door for you |
| **Ventriloquism** | Put a voice in another room | The searchers are then alert | Copy the boss's voice |
| **Time stutter** | Go back three seconds | Once per building | Twice |
| **Fear** | Lone enemies run or drop their gun | Hostages panic too | Works better with a dark reputation |
| **Healing** | Recover from a wound between fights | Slow, must be hidden | Heal a hostage |
| **Decoy** | Leave a copy of yourself in a window | Lasts four seconds | It can throw a punch |

*Time stutter* is a wink at Gunpoint's restarts, turned into something you have to find.

**Combinations are the payoff.** Electric touch makes the darkness that shadow step needs. Ventriloquism gathers three men under the ceiling that strength brings down. Freeze breath sets up an energy blast. Powers act on shared things (light, noise, doors, bodies), so combinations appear without being scripted one by one.

**Choosing.** You're offered three, from different families (move, sense, control, force, endure), including at least one that suits a power you already have. You hold three active powers and any number of passive ones. Powers start small and fork as they grow (see Phase 3½). Reputation tilts the offers slightly and never locks anything out.

## 9. Generated buildings

Random rooms don't make a good stealth level, so buildings are assembled by rules and then *checked*.

1. **Pick a type:** apartment block, bank, office, warehouse, hospital, penthouse, police station.
2. **Shape it:** storeys, width, roof, balconies, neighbouring buildings. Small enough to hold in your head: about one and a half phone screens across at normal zoom, three to six storeys.
3. **Fill it with rooms** that make sense for the type. Rooms come from hand-made pieces with variations, which keeps them looking designed.
4. **Connect it:** stairs, lift, doors, vents, ladders, weak walls.
5. **Place the problem:** objective first, then **one obvious, well-defended way to it**. This is what the building expects you to do.
6. **Give people reasons:** guards have posts, patrols, smoke breaks and conversations.
7. **Add ways to refuse:** a dark balcony, a weak ceiling, a fuse box, a phone, a chandelier. Each has its own price in risk, noise, time or lives, so none is simply the easy way.
8. **Check it.** If it fails, throw it away and build another.

**The checker requires that:**

- The objective can be reached and escaped from **with no powers at all**.
- The expected route is real, readable from outside, and hard to just walk through.
- At least two alternatives exist, each with a different price, and none beats the rest on every count.
- Every room has a reason to be there: a threat, a tool, information or a route.
- Each guard can be approached unseen at some point in his routine.
- No one can see where you start.
- Something useful can be learned from outside.
- The danger score fits this point in the run.

A simple automatic player also runs hundreds of buildings and reports the ones that are impossible, trivial or too long. Every building has a seed, so any bad one can be reproduced exactly.

**Mission types:** hostage rescue, robbery in progress, bomb, capture a boss alive, steal evidence, protect a witness, prison break, and later a trap set for you.

## 10. The run

A run is **one week**: a call each night, Monday to Sunday, with a villain on the Sunday, and a Monday paper that sums you up. The full version grows to three acts, with a villain at the end of each.

- Between buildings the city map offers **two crimes. You can only stop one.** The other happens without you and makes page four.
- Act 1 is street crime. Act 2 is organised, with radios and cameras. Act 3 is about *you*: hunters, traps and whoever you've angered.
- Callers sometimes make a request: "Nobody dies", "Don't let them see you", "Make an example of him". Honouring it earns extra reputation.
- Wounds carry over. Resting costs you a chance to stop a crime.
- Death ends the run with an obituary, written according to how you lived.
- Permanent progress unlocks **variety** (powers in the pool, building types, starting heroes, costumes), never raw strength.

## 11. Reputation

One scale, **Feared to Loved**. You start in the middle. It's the choice between a dangerous vigilante and a hero who doesn't kill.

| What you did | Moves you |
|---|---|
| Killed a man | 3 towards Feared |
| Killed him when he'd surrendered, was tied up or was out cold | 2 more towards Feared |
| Left a man alive | 2 towards Loved, or 3 if you tied him up |
| Untied a hostage yourself | 1 towards Loved |
| Let a hostage die | 12 towards Feared |
| Killed a hostage yourself | 35 towards Feared |
| Left a hostage behind | 4 towards Feared |
| They shot each other, or the police shot them | Nothing |
| Hit a police officer | 4 towards Feared |
| Killed a police officer | 20 towards Feared |
| An officer died in the raid | 5 towards Feared |

The ends are at 100. Around four calls without a death make you Loved; three brutal ones make you Feared.

| You're called | From | It helps | It hurts |
|---|---|---|---|
| **Feared** | -50 | As Dangerous, and gunmen take longer to aim | As Dangerous, and hostage-takers give you about half as long. Police shoot on sight |
| **Dangerous** | -20 | A lone man with a bat gives up at the sight of you | Hostages scream when untied. Police try to arrest you |
| **Unknown**, or **Divisive** if they've already called you something else or you're three calls in | | Nobody has prepared for you | Police judge you by what they see you do on this call |
| **Trusted** | 20 | Hostages are untied in half the time | Nobody surrenders to your gun: they know you won't use it |
| **Loved** | 50 | As Trusted, hostage-takers give you half as long again, and you choose from four rewards. Police are on your side | As Trusted |

Rules that keep it fair:

- Every reputation is a **viable way to win**, with its own advantages and problems.
- Effects show on screen when they happen ("He recognises you. He's hesitating."). Hidden bonuses would feel like luck.
- "Sometimes enemies don't shoot" is decided when a guard appears and is visible in his body language. It is never a silent dice roll at the trigger.
- You can change. Redemption and downfall both make good headlines.
- **Failing the objective never ends the run.** It costs trust, and the consequence turns up later.

## 12. The front page

The game logs what happened (who died, who saw you, how you got in, what broke, how long it took), picks the most newsworthy fact, and fills in a hand-written headline to match your reputation. No AI is used while playing, so it works offline.

- *Clean, unseen rescue:* **HOSTAGES FREED BY "NOBODY"** / Six gunmen found tied up, embarrassed
- *All saved, many dead:* **RESCUED, IF THAT'S THE WORD** / Survivors request counselling, new carpet
- *Hostage lost:* **TOO LATE** / City asks who it has been cheering for
- *Through a window:* **HERO SAVES BANK, NOT WINDOWS** / Glazier "delighted"
- *Fled:* **CAPED FIGURE SEEN LEAVING QUICKLY**
- *Brutal streak:* **WHO WILL SAVE US FROM OUR SAVIOUR?**
- *Dark legend:* **"IT WAS IN THE CEILING," SAYS MAN WHO CONFESSED TO EVERYTHING**
- *The crime you skipped:* **MEANWHILE, ACROSS TOWN**

Target: at least 60 headlines by Phase 5 and 200 by release, no repeats within a run, and a shareable image of the page.

## 13. Look and sound

**Words:** as few as possible. Name it, show it, one short line at most. Never explain what you'd learn by trying it, and never explain a rule on screen. A tag is one word: *Lethal*, *Loud*. Jokes belong in the newspaper.

**Placeholder art drawn in code, but designed.** The restrictions make it look deliberate:

- Night-time city, ink-blue and near black. Interiors are pools of warm light, and light is also a game rule, so what looks dark *is* dark.
- Flat shapes, strong silhouettes, no outlines or facial detail. You know a shotgunner by his shape.
- The hero is the only saturated colour on screen, with a cape that moves properly. The cape also shows momentum.
- Danger is always one colour, and never shown by colour alone.
- Characters are jointed figures animated in code, so running, clinging, tumbling and falling blend together.
- Comic touches used sparingly: a halftone front page, a panel-style freeze on a great takedown.
- Your costume shifts gradually with your reputation.

**Sound:** effects are generated in code at first. Music has layers that follow tension, from distant city noise to bass to drums. Silence is part of it.

Final art is decided in Phase 7, once we know the game is good. Everything is drawn through one layer, so art can be replaced without touching the rules.

## 14. How it's built

| Choice | Decision | Why |
|---|---|---|
| Platform | Web game, playable from a link, installable to the home screen | You can play each version straight away. It can be wrapped for the app stores later |
| Language | TypeScript, built with Vite | Catches mistakes early, and the repo already uses this for the pet game |
| Drawing | PixiJS (WebGL) | Fast 2D with lighting on phones |
| Movement and collision | Our own, small | Bought-in physics engines feel floaty. We need exact |
| Rules and drawing | Fully separate, fixed 60 steps per second, seeded randomness | Lets us replay any run, test without a screen and use automatic players |
| Tuning | Values in data files, with a hidden in-game panel | Feel can be adjusted on the phone itself |
| Replays | Every attempt can be saved as a tiny file and played back | You can send me the exact moment something felt wrong. Francis did this with his testers |

**Targets:** 60 frames per second on a mid-range phone, under 3 seconds to start, first download under 5 MB, works offline.

### Where things live

- Source: `hero/` on this working branch.
- Playable game: a `hero/` folder on the `gh-pages` branch, at `georgefseager-pixel.github.io/frog-park/hero/`.
- **`main` is never touched:** no commits, merges or pull requests to it.
- `gh-pages` also holds your other games. Publishing changes only the `hero/` folder.

### Checks before you get a link

Automated rule tests, a scripted playthrough at phone size, a frame-rate check, and a look at the live page itself. You'll get the link with a short note: what's new, what to try, and what I'm unsure about.

## 15. The phases

Each phase ends with something to play and a question to answer. If the answer is no, we fix that before building on top of it.

### Phase 0: Agree the plan *(done)*
This document.

### Phase 1: The Leap *(playable, awaiting feedback)*
**Question: is it fun to move and pounce, with nothing else in the game?**

- One hand-made four-storey building
- Walk, run, aimed leap, cling, climb, fall
- Breakable windows, doors, light switches
- One gunman type: sees, hears, aims, shoots
- Pounce, silent takedown, knock out or kill
- One wound, then death, with an instant restart
- Touch, keyboard and controller, plus the tuning panel and replays
- First proper version of the look, cape included

*Not yet:* powers, generation, reputation.
**Done when** you replay it without being asked, and you never feel the controls killed you.

### Phase 2: The Plan
**Question: is it satisfying to scout a building, make a plan and see it through?**

- A plan view of the whole building: people, their beats, hostages
- Noise rings and the full range of guard behaviour
- Hostages, hostage-taker, lookout, thug, shotgunner
- Casing from outside, looking around, retreat
- Three hand-made buildings, each solvable in several ways
- A first handful of headlines, because they're cheap and add a lot
- The job ends when you say so, not when the last man drops, so you can finish off the ones asleep or leave them be

| Building | The way they expect you | Other ways, and what each costs |
|---|---|---|
| **14 Mercer Street** | Front door, into a lit lobby | Second-floor window (loud); skylight (loud, one jump from the penthouse); loading bay (a thug) |
| **Halcyon Savings** | Front door, straight at the shotgun | Skylight on to the hostage-taker (past the lookout); lift shaft to the vault (silent only if you slide down the wall); back offices (two men first) |
| **Calloway Flats** | Entrance and the one staircase (shotgun, then everyone) | Roof across the street to the second-floor balcony; roof of the building behind to the top balcony, beside the hostage-taker; rooftop skylight (past the lookout) |

*Left for later:* knocked-out men waking unless tied up, and men pairing up when nervous.

**Done when** two attempts at the same building go differently, and every death has an obvious cause.

### Phase 3: The Powers *(playable, awaiting feedback)*
**Question: does one new power make you see the same building differently?**

- Eight powers: flight, foresight, strength, shadow step, telekinesis, tough skin, electric touch, ventriloquism
- Choosing one of three; three active slots; the training rooftop
- The three Phase 2 buildings, replayed with random powers
- As built: you're offered a power before your first building and one more after each win. Tough skin takes no slot. A fourth active power replaces one you carry. A picker on the title screen gives you any powers for testing
- Previews run the real game forward, so a throw, a smashed floor or a shadow step goes where it's shown.
- After feedback that they didn't feel super: six more conventional powers (heat vision, super speed, freeze breath, energy blast, force field, invisibility), strength through ceilings (steel plates at every staircase hold, so no floor can be cut off), and bigger versions of flight, strength, telekinesis and electric touch
- Foresight was built, then cut: it told you nothing a bit of patience wouldn't
- Powers that kill when used as meant carry a red Lethal mark wherever you choose or use them
- Left for later: duplicates becoming upgrades (Phase 5, with the full run), flicking doors shut on people, throwing furniture

**Done when** each power has opened a solution we hadn't planned, and no single one is always the right pick.

### Phase 3½: A Short Run *(playable, awaiting feedback)*
**Question: is growing a power over a night exciting, in buildings you already know?** If not, generating more buildings won't fix it.

- Six calls: each hand-made building once, then all three again with two more men in each
- You start with one power, in a small form. After each finished call, choose one of three: grow what you have, or fill an open slot. The second slot opens after two calls, the third after four
- Powers fork, and taking one road closes the other. Most forks have a brutal side and a merciful one
- Three combinations of two grown powers: Man of steel, Hailstorm, Nightfall
- The city adapts to what you do most, once per call and three times a night at most: boarded windows, torches, helmets, no surrender. You read about it in the paper first
- The pistol is a reward, along with a silencer, quick hands and quiet landings
- Leaving early costs you the reward, not the night. Dying ends it, with an obituary
- Practice keeps any building with any powers, grown any way you like
- *Not yet:* wounds that carry over, villains, unlocks between nights, reputation changing how people behave

**Done when** two nights with the same first power end with noticeably different heroes.

### Phase 4: The City Builds Itself *(playable, awaiting feedback)*
**Question: are generated buildings nearly as good as the hand-made ones?**

- Four sorts: flats, banks, depots and offices ("tower"). Each has its own shape: a central stair with a flat either side, a hall two floors high with a gallery, a hole between floors. Stairs swap sides, so the way up crosses each floor
- Every building has a man waiting behind the front door, and at least three rooms you can leap straight into from outside with no powers
- The checker throws a building away if you can be seen from the start, a man can't be reached, a hostage can't get out, a man never turns round, or its danger is wrong
- Danger is a budget (thug 1, gunman or lookout 1.5, shotgun or hostage-taker 2) that goes from 7 on the first call to 15 on the last
- A run is seven calls (six until 0.17.0), each a choice of two buildings you’ve never seen. A small cutaway on each card shows its shape, its lights and its hostages
- Every building has a code, such as `bank-7k3f-2`: copy it from the pause screen, type it in under Practice. A code only means the same building until the generator changes
- The automatic player tries new buildings with no powers. It wins most of them, early and late, so danger does not yet predict how hard a building is *for it*; people have to judge that
- *Not yet:* weak ceilings, fuse boxes, vents, offices that lock, police stations

**Done when** 1,000 buildings in a row pass the checker (they do), and in a blind mix you can't reliably pick out the hand-made ones (needs a person). *This is the riskiest phase.* The fallback is larger hand-made sections with varied contents.

### Phase 4½: Make a Name *(playable, awaiting feedback)*
**Question: do two runs feel like two different heroes?**

- **Origins.** Pick one at the start; it decides which powers you're offered, how they look, and one rule that applies to all of them. At most one reward in each offer comes from outside

| Origin | Powers | The rule |
|---|---|---|
| **Gadgets** | Grapple, smoke, throwing blades, remote charge | Quiet, but runs out |
| **Alien** | Heat vision, freeze breath, flight, super strength, tough skin | Strong, and louder |
| **Radiation** | Super speed, energy blast, force field, electric touch, phasing | Fierce, slow to recharge |
| **Occult** | Invisibility, shadow step, ventriloquism, telekinesis, possession | Recharges in the dark |

- **Titles.** Do the same thing two calls running (three for Untouchable) and the papers name you. Each good one has a price. You can have several at once, and breaking it stops the game for a moment

| Title | You get | It costs | Until |
|---|---|---|---|
| No Kill Rule | Men you knock out stay out | Gunmen aim faster | You kill someone |
| No Mercy | Each kill stops witnesses in their tracks | Hostage-takers shoot sooner | You leave someone alive |
| Ghost | Slower to notice you | When one sees you, they all come | You're spotted twice in a call |
| Everyone Goes Home | Untie one and the whole room goes free; hostage-takers hesitate | You can't leave while anyone is held | You lose a hostage |
| Loose Cannon | Crash in and everyone nearby staggers | Everything you break is louder | You finish a call without breaking anything |
| Untouchable | Gunmen who miss you hesitate before firing again | Everyone spots you sooner | You're wounded |
| *Hostage Killer* | | Hostages scream, and fight the ropes | Never, that week |
| *Quitter* (one call is enough) | | One fewer call to choose from | You finish two in a row |

- **Goals.** Take them all down, free the hostages, take down a named boss, recover something, or defuse the bombs. Once it's done you can leave; the rest are optional
- **Four more kinds of building:** townhouses, museums, clubs and hospitals. Each kind has its own rooms, furniture, colours, lit sign and roof

**Done when** you can tell someone about your last run in one sentence, and it isn't the same sentence as the run before.

### Phase 4¾: The Police *(playable, awaiting feedback)*
**Question: do you try to keep them out?**

- **Outside some buildings,** mostly hostage and bomb calls: three officers and a car. It's a standoff until somebody makes a loud noise (gunfire, a blast, a smashed wall), then they go in
- **Otherwise** a loud noise starts a 35 second countdown. A quiet job never brings them
- **What they make of you** is shown by the badge over their heads: green leaves you alone, amber is undecided, red is after you. Loved gets a salute, Trusted a blind eye, Dangerous an arrest, Feared a bullet
- **In the middle** they judge you by what they see you do on this call. Freeing someone or tying a man up wins them over. A killing turns them against you. Hitting an officer turns any of them against you
- **Inside** they split up, shout before they shoot, cuff men who surrender, untie hostages and see them out. Bats surrender to them; guns don't
- **Why you don't want them:** they set off hostage-takers, kill men you'd have spared, get shot, and if they deal with half the building you get one fewer reward. Their kills aren't yours, but they are deaths
- **Arrest** fills a ring while an officer has hold of you. Get away and it empties. If it fills, the call is over

| Title | You get | It costs | Until |
|---|---|---|---|
| Friend of the Force | Police take men alive | They arrive twice as fast | An officer gets hurt |
| Above the Law | Police take twice as long to come | Every officer wants to arrest you | One does |
| *Cop Killer* (one is enough) | | Police shoot on sight, and you can't become a Friend of the Force | Never. It lasts the week |

**Done when** you've sworn at a siren.

### Phase 5: The Week
**Question: do you want another run straight after dying?**

- Full run with map, two-crime choice and wounds that carry over
- 60 or more headlines, and obituaries
- One villain, saving mid-run, unlocks

**Built (0.10.0):**

- **Two crimes, one of you.** Monday to Friday the map shows two. Each card says what happens if you don't go: one more man tomorrow, better guns tomorrow, or you get the blame. The other one plays out in the paper under "Meanwhile, across town", and turns that part of the map red.
- **Callers.** Two calls in three come with a request ("Nobody dies", "Don't be seen", "Leave nobody alive"), chosen to suit your reputation. Doing it their way moves your name and gives you a fourth reward to choose from.
- **Wounds carry over.** Start the next call wounded and one more hit kills you. Resting heals it, but both crimes happen. If you're Loved, somebody patches you up overnight.
- **They prepare for you.** From Friday, a merciful hero gets hostages taken specially, and a brutal one gets shotguns.
- **The last night is the Landlord** (Saturday until 0.17.0, Sunday since). Eden Tower grows on the map all week. He can't be touched while it has power, and its cameras find you if you stay in one room for five seconds (ten in the dark). Cut the three fuse boxes, one to a floor. The last takes the lights with it, and then he goes down like anyone else.
- **The last page.** Obituaries by how you died and how you lived, and Sunday front pages by what you did with the Landlord.
- **Saved mid-call.** Close the game mid-leap and you come back mid-leap.
- **Unlocks are variety only.** Radiation from reaching Wednesday, Occult from reaching Friday, and seven costumes for ways of living.

| Still to find out | How |
|---|---|
| Is one hit left on the last night too cruel? | Play it |
| Do people ever choose to rest? | Play it |
| Is five seconds in a room the right pressure? | `eye` in tuning |

**Done when** a merciful run and a brutal run feel like different games. **This is the first complete version.**

### Phase 6: More of Everything
**Question: is run twenty still surprising?**

- The remaining powers, with upgrades and combinations
- The remaining enemies, buildings and mission types
- ~~Three villains~~ Eight, built early (below)
- Different starting heroes, and a daily seed

**Built early (0.11.0): the villains.** One is behind each week: somebody you haven't beaten, for as long as there is one, and never the same one twice running. The papers are about them from Monday.

| Villain | Where | The puzzle | Teaches you |
|---|---|---|---|
| The Landlord | Eden Tower | Three fuse boxes power his shield | |
| The Proctor Twins | Their club | Drop one and the other picks him up | |
| Doctor Again | Hospital | Her men get back up unless tied or dead | |
| The Major | A dark house | He hunts you, and always knows where you are | |
| Overtime | Clock museum | Goes back four seconds when you beat him | Rewind (Radiation) |
| Switch | Removals depot | Swaps with one of her men when hit | Switch places (Alien) |
| Mister Everyman | Office tower | Four of him. Fakes glow in the dark | Decoy (Gadgets) |
| Hush | Private bank | Only she can hear, but what one sees they all know | Hush (Occult) |

- Beat one who has a power and you know it for good: the next hero from that origin is always offered it, and anyone else can draw it as a wildcard. It adds a choice, not strength.
- **Wildcards.** Whenever a power slot is empty, the last card is a marked Wildcard from another origin.
- **Upgrades** lead with the power they grow, and describe what that power now does.

| Still to find out | How |
|---|---|
| Is any villain unfair, or a pushover? | Practice, Villains |
| Is Rewind too forgiving? | `rewindWait` in tuning |

**Built early (0.12.0): milestones, two more origins, Glide.**

- **Six origins, four on offer each week.** Animal is quick and up close. Trained starts with two moves and earns another by beating a man by hand (since 0.17.0 only unseen, and once a call for each skill).
- **34 milestones**, on the main menu. All of them need a won week. Ten are for how you won (each origin, Loved, Feared, never missing a call), eleven for the title you won with, wanted or not, and eight for the villain you beat. Each gives one costume and one power. The powers join the pool for later weeks, and the first new one for your origin is always offered: more choice, not more strength.
- **The first costume is whatever was in the laundry.** The good ones are earned.
- **Glide** (Gadgets): a leap that goes nearly straight, and takes out the first man in the way.
- **People don't look up.** Calm men can't see much above head height, so a ceiling or a rooftop is safer. Men who are suspicious look higher, and men in a fight higher still.
- **Leaving isn't frightening.** Walking out no longer moves your reputation, whoever you leave behind. It still costs the reward and makes you a Quitter.
- Any wildcard now has a fair chance of being one that combines with what you carry.

**Added in 0.13.0**

- **Wildcard**, a seventh origin, from Wednesday of your first week: anything can be offered, at every step. Winning with it earns the Mystery box, which does something super and doesn't tell you what.
- **Stairs aren't a conveyor belt.** Men on the stairs can see, aim and swing. When one goes down at the end of a staircase the rest hang back, then come up together. Pounce on a man on the stairs and you both roll to the bottom; the aiming line shows it.
- **Walk off the map to leave**, or push on past the way out, as well as tapping Leave.
- **Pacifist** and **Express** titles, each with a milestone, a costume and a power (Forget me, Dead stop). A Pacifist can win the last night with three pieces of evidence.
- **Highlights** of the week, however it ends.
- **Fewer uses, and upgrades for more.** Pounce goes further and floors whoever is beside him.
- **They notice more.** A friend who's frozen, webbed or floating; a stolen thing; an empty chair. A disguise doesn't cover untying people, a gun in your hand or hanging off a wall. They shoot at where they last saw you in the dark, and at a possessed friend once he's started on them.
- **Pull a man off a ledge** from below. One floor knocks him out, two kill him.
- **Hostages can be hit** by anyone's bullets.
- **Quitter costs you every other title; a second walk-out is your Last Chance**: no leaving until the job is done, one fewer power on offer, for the rest of the week. Its milestone teaches Play dead.
- **A door or a window you can open at street level on both sides** of every building.

**Added in 0.14.0**

- **Ordinary powers**, weaker than the real ones but handy: Sidekick, Loose change, Frying pan, Office chair (Fire alarm until 0.29.0), Clipboard and Fuse box. Any origin can be offered one now and then.
- **Sidekick.** Follows your exact path. Does nothing until you do; then knocks out if you knock out, kills if you kill. Tap to make him wait. If he dies he's gone for the week.
- **Nothing**, a new origin. Ordinary powers only, no wildcards.
- **Two milestones**: win as Nothing; win with your sidekick alive.
- **Enemies call for help.** Someone who has seen you shouts after 0.8 s and again every 4 s, heard 15 m away. A found body does the same. Someone hurrying to a noise takes friends along. Put them down before they shout and nobody comes.
- **Windows.** You could climb through a shut window, boarded or glass. No longer. A full leap now breaks boards from any angle.

**Added in 0.15.0**

- **Captured.** Being beaten is sometimes not the end: a one in five chance, once a week. Falls and bombs still kill you. If the police got you, or arrested you, it's a police station. Otherwise it's a hideout under a launderette. An arrest always counts as your one capture; after that they let you go as before.
- **Breaking out.** You start tied to a chair two or three floors underground, wounded unless you can heal yourself or the police like you. Move to work the ropes loose while nobody's looking, or leap to snap them, loudly. Someone looks in after 80 s. If you're gone, every light goes on. One grating, hardly any windows. Get to the street.
- **What it costs.** The day, both calls and the reward. Being captured on the last night gives you one more go at the villain. What you do to officers and kidnappers still counts.
- **One-off rewards**, which take no slot. **Well Rested** heals you on the spot and only turns up when you're wounded. **Lucky Break** makes sure the next death is a capture, even the second time.
- **Break out** in Practice, to try it without being beaten first.
- "Replay" is now "Watch it back".

**Added in 0.16.0**

- **Four places out of doors**, mixed in with the other eight during the week, and under Practice, Outdoors. Code: `sim/out.ts` builds them, `sim/place.ts` runs what moves, `view/outdoors.ts` draws it.
- **Train.** Four carriages, one of them double-decked, sometimes a flat wagon. Tunnels sweep the high roof; low roofs are safe. Being hit, or coming off, costs a wound and puts you back at the rear. Men on the roof throw themselves flat if they see a tunnel coming; one who can't, or who's too busy chasing you, gets what you'd get (0.34.0). More men get on at the next stop, after 70 to 80 seconds. Once the job's done you can jump off. The clock starts with your first move.
- **Building site.** Few walls, a hole down the middle, and a crane holding a ton of bricks over somewhere they walk. It goes through up to two floors and kills whoever is underneath. A lever drops it, or you can cut it loose while standing on it.
- **Docks.** Containers, a ship with a hold below the waterline, and water. Dive and nobody can see you. A man knocked in is out of the fight (since 0.17.0 he drowns).
- **Funfair.** A ghost house, a big top, a big wheel you can ride and a bouncy castle that throws you back up. The music covers noise.
- **Powers that do something special there.** Phase and shrinking get you through a tunnel. Stopping time stops the train and the wheel. Super speed keeps up with the train and runs on water. Lasers, blades and bullets cut the crane's cable; telekinesis and magnetism pull the load down. Ice makes a floor of the water. Electricity shocks everyone at the water's edge. A blackout stops the wheel and the music.
- **Who shot you.** If the shot that kills you came from off screen, the camera follows it back to him before the Dead screen.
- "They didn't ask for you" is now "Won't have a Quitter".

**Added in 0.17.0**

- **Seven calls.** Monday to Sunday, villain on Sunday. The third power still comes after four calls.
- **New Sidekick.** After a funeral, a new one can turn up among the rewards. "Doesn't ask what happened to the last one."
- **The train goes on without you.** The only way off is the back. You tumble, lose speed and watch it go; so do the people you free. Going off the front puts you under it: a wound, and you catch hold at the rear.
- **Police by helicopter.** Loud noise on the train now brings them, as it does anywhere else. The helicopter catches up, three officers come down a rope on to the back, and it keeps pace. It won't come in with a tunnel ahead. Elsewhere the police car drives up before anyone gets out of it.
- **Powers work on what you came for** (`sim/extras.ts`). The aim names what will happen before you let go.

| Power | On | Does |
|---|---|---|
| Freeze breath | Bomb | Defuses it |
| Grapple, webs | Loot, evidence | Reel it in |
| Telekinesis | Loot, bomb, ropes, fuse box | Works it from across the room |
| Throwing blades, claws | Ropes, fuse box | Cut it |
| Heat vision, electric touch, explosions | Fuse box | Destroy it |
| Fuse box, electric touch | The Landlord | No cameras where the power is out; no protection while all of it is |
| Grapple, webs | Coming off the train | Catch it, unhurt |
| Super speed | Bomb timer | Slows with everything else |
| Force field, phasing | Bomb | You live through it |

- **Heat vision is rationed.** Two uses, not three. Skewer costs one of them, so a beam that goes through people is one shot a call, and hand-to-hand wins don't refill it. Good eyesight adds one.
- **Water kills.** None of them can swim. Frozen water is a floor until it thaws.
- **A floor is enough.** Anyone who falls a whole floor is out cold, however he came to fall.
- **Dead stop** has one use, not two.
- **Skill powers say how they work.** Two uses, three at most. An unseen takedown wins one back, once a call for each skill: he wasn't on to you, hadn't already given up, and nobody else was watching. Any use won back shows as a +1 off that power's button.

Things to find out by playing:

| Question | Where to look |
|---|---|
| Which outdoor place is best, and which is annoying? Are tunnels fair? | Practice, Outdoors |
| Is any earned power dull, or the obvious pick every time? | Practice, Choose powers |
| Are the bad-title milestones fun to go for? | A week as a Quitter |
| Are stairs still too easy, or now too dangerous? | Any alarm with you upstairs |
| Is the small map enough without the plan button? | Any call |

**Added in 0.18.0**

- **Stairs.** Nobody jumps along a flight when something disturbs him, a man knocked out on the stairs slides to the bottom, and a sidekick never stops halfway up. Everybody climbs like it's a climb
- **Animation.** People turn round instead of flipping. Guards standing about check the time, scratch or stretch. Climbing over a ledge has a reach and a push
- **Leaving.** You run off the screen, and the camera lets you go
- **Tidier screens.** Speech bubbles keep clear of the map and hints, and prompts no longer sit on top of each other
- **Seven milestones for showing off** in a single call, whatever becomes of the week. Each has a costume and a new power, one for each kind of hero:

| Milestone | Feat | Costume | Power |
|---|---|---|---|
| Thirty minutes or less | Finish a call within 20 seconds | Extra olives | Cardboard box (Nothing) |
| Strike | Five men down in three seconds | League night | Goat (Animal) |
| Raining men | Three men through windows in one call | Light showers | Huff and puff (Alien) |
| Own goal | They shoot three of each other in one call | Neutral | Boomerang (Gadgets) |
| Look, no powers | Everyone down, unseen, no powers | Seen enough | Flurry (Trained; One breath until 0.34.0) |
| Working from home | Finish a call without going inside | Back in a minute | Black hole (Radiation) |
| Walk it off | Six men down in one call while hurt | Small print | Out of body (Occult) |

- **Danger sense** (Animal, always on, no milestone needed): time slows when somebody's about to shoot you. Once a call

**Added in 0.19.0**

- **A tutorial, with a story.** The first time you open the game it offers the tutorial, or you can skip it. After that it's on the main menu. You are Captain Splendid, who has never lost and says so. Eight short stages: moving and leaping, sneaking and the dark, a hostage, then flight, strength, heat vision and a force field, each on its own
- **It ends badly.** The last cry for help is a trap. The Landlord cuts off his powers and there is no way out of the alley. The paper asks who will take his place. In a flat across town, somebody in Laundry Day puts the paper down and goes out of the window
- The Landlord is Sunday's villain in the first week after you see it, unless you've already beaten him
- A hostage dying in the tutorial starts that stage again: "That didn’t happen."

**Added in 0.20.0**
- **Names that go together.** Hold two and they turn into a third, which does something neither did. You still have both, and losing either ends it
  - Everyone Goes Home + No Mercy: **Lethal Protector**. With a hostage in the room, every hit kills
  - Pacifist + Ghost: **Urban Legend**. The first man to see you each call freezes up, and it doesn’t count as being spotted
  - Friend of the Force + Everyone Goes Home: **The People’s Hero**. Two officers come in with you, batons only. Hurt one and you lose Friend of the Force. Their vests stop one bullet
  - Any two of Cop Killer, Hostage Killer and No Mercy: **Supervillain**. Two henchmen come in with you and shoot to kill
- **Powers**, on the main menu: every power you’ve unlocked. Tap one for its upgrades and what it does with others
- Rest today counts as walking out: Quitter, then Last Chance. On your Last Chance you can’t rest
- The sidekick no longer jumps up and down when you pounce in mid-air. One bullet kills him, unless he has the vest. Anyone already fighting will shoot at him
- The docks had a lookout on the ship’s bridge nobody could reach without powers. There’s a ladder now, and every building made is checked for men you can’t get to
- Titles on the calendar are no longer green on white
- Jump off the train and the hills stop with you, while the train carries on
- New tagline: “Be the Hero. Die Trying.”
- Express takes two calls in a row under 45 seconds, down from 60
- Kill anyone in a week and you can’t get No Kill Rule until the next one

**Added in 0.21.0**

- **Snipers.** One man on a roof with a rifle and a red beam. He only sees what the beam is on, but he sees it from 26 metres. The beam turns amber, then red, then white; a second and a bit after that, he fires, and one shot is enough. He's no use up close: inside two and a half metres he can't shoot. They turn up from the third call on, and some calls warn you.
- **Anyone who fights for you goes down in one hit.** The risen used to take three. Sidekicks and the people your titles bring used to take two, and officers wore a vest. A possessed man's helmet doesn't help him any more. Hand-me-down vest is the exception: it stops one hit, of any kind.
- **Being hit by a tunnel.** It used to put you on the ladder at the back in one frame. Now it knocks you flat, you tumble back along the roofs and off the end, and you catch the ladder. The same goes for falling on to the track. If it kills you, you go off the back.
- **Fixes.** The risen count as dead in the row of men at the top. Your cape settles when you do after jumping off a train, and you no longer spin backwards as you get up.
- **0.21.1: super strength finishes the job.** With it, Finish off takes one punch, not three, and killing a man you've pinned takes three, not four.
- **0.21.2: nobody survives being thrown twice.** Once a man has been thrown or punched across a room, throwing him again kills him. The aiming line turns red first.

**Added in 0.22.0**
- **Milestones, Costumes and Powers are one screen with three tabs.** A list on the left, whatever you tapped on the right. Text always fits its box.
  - Milestones: how to do it, then the costume and the power it's worth. Tap either to go and look at it
  - Costumes: yours first, then outlines of the rest. Tap one of yours to put it on. Tap an outline to see how to earn it
  - Powers: every power, with its uses, upgrades and what it does with another. Ones you haven't learned are dimmed, and say how to learn them
- **Two milestones, each with a costume and a power**
  - *Mixed reviews*: win while Divisive, with your name in the middle. Worth **Two minds** and **One-inch punch** (Trained; Debate until 0.34.0)
  - *Going down*: drop a man three floors or more. Worth **Bellhop** and **Dead weight** (Radiation): the floor gives way under a man, and he lands on whoever's below. Upgrades: Ground floor (lethal), Room for one more, Second helping
- **Cop Killer lasts the week.** You can't lose it, and you can't become a Friend of the Force while you have it.
- **Putting the police down doesn't end it.** Twenty seconds after you've dealt with the last officer, a helicopter lets three more down on the roof, or in the street if there's no way in from the roof. It keeps coming for as long as you stay. If the gang dealt with them, nobody else comes
- **Powers get you out of the chair when you're captured.** Teleporting, shrinking, phasing, claws, heat vision and most others do what you'd expect of them, some of them loudly. Ones that wouldn't help are dimmed
- **Raising the dead shows who it'll work on.** An arrow marks the dead man who'd get up, from up to five metres away. The button is dim when there's nobody, and says so if you press it. Men who are only knocked out don't count. You can use it again straight away, on the same man if he's died again. Any power that wouldn't do anything right now is dimmed the same way
- **The skylight over the shaft has to be opened** when you break out of a cell. You could climb straight through it

**Added in 0.23.0**
- **The tutorial is one continuous night.** One street, seven things to do, no loading and no cuts. You walk, leap or fly from each to the next.
  - Captain Splendid has no limits: force field, heat vision and flight never run out
  - The prompt always says whatever the button over a man's head says
  - Three men for heat vision, on three roofs of different heights. One look each, and the camera pulls out to show all of them
  - He notices when it goes wrong. Miss, fall, get seen or get hurt and he has an excuse. Lose the hostage and you go back a few seconds, not to the start
- **The ending.** Nobody speaks before they're on screen. Snipers on the roofs. The alley is lit, so there's nowhere to lose them, and it always ends the same way.
  - The front page shrinks into a pair of hands. They read it, stand, leave it on the table on the way past, look out, and run
  - The police lights go round: red, then blue, across the houses and round the walls of the room
  - The slow motion is smooth, and slows evenly to almost nothing
- **Both feet on the ground.** A new milestone: finish a call without leaping. The costume is Caretaker, and the power is Wet floor: put the sign out, and the next three men to walk past it slip and slide into whoever's there.

**Added in 0.24.0: the animation pass**

- **Everybody moves properly.** Feet plant and stay planted, knees drive, arms swing against the legs, and the stride lengthens from a stroll to a run. Nobody snaps from one pose to the next: each move carries its speed into the one after it.
- **Him.** New leap, dive, fall, landing, roll, mantle, pipe climb and hang. Three different strikes and a haymaker for super strength. Fists alternate on a pinned man. Off the train: leap, tumble, up on one knee, stand.
- **His powers have hands.** He points where he's aiming, throws what he throws, bends down to put things on the floor, and gets his phone out to order.
- **Them.** They jump when they're startled, kick back when they fire, follow through when they swing, fall the way they were hit, and drop what they were holding.
- `src/view/motion.ts` holds the moves and the blending. It's drawing only: nothing about how the game plays has changed, and old replays still work.

**Added in 0.25.0: a try-out of the motorway**

- **Practice, Outdoors, Motorway.** Five vehicles and nobody to fight: a breakdown truck, a hatchback, a car transporter, a lorry and a bank van. Get to the bank van, then get back. Legs only for now. It exists to answer one question: is jumping between moving traffic fun?
- **They change places.** Each one moves up or drops back on a pattern, so gaps open and close. Brake lights or a puff of exhaust come first. You're carried by whatever you're on, and leave with its speed.
- **The aim allows for it.** An outline shows where the thing you'll land on will be by then.
- **Height.** Car roofs are low, the transporter has two decks, the lorry is tall with rungs up the back. Low bridges sweep anyone off the top of the lorry.
- **The road.** Touch it and you're rolled back to the breakdown truck to start again.
- It was kept, and rebuilt: see 0.26.0. No drivers to fight, and nothing drops back for good.
- **Hostage Killer is for good**, like Cop Killer.
- **Winning uses back is capped.** The Occult in the dark, Sunbather, Stalker and Elbow grease each work twice a call.

**Added in 0.25.1: flight has limits**

- **The tutorial.** Captain Splendid flies for nine seconds at a time, shown on the button, and gets it back by standing still for a moment. There's a ceiling just over the rooftops, and he can't fly back past where he's been. He has an excuse for all three.
- **The ending.** The paper stays on the table as he walks past it. The leap plays right out: he lands flat on his front in the street and stays there.
- **The week.** Flight stops at the top of the picture instead of carrying on out of sight.

**Added in 0.25.2**

- **The eye.** Top left: shut and green while nobody has seen you on this call, open and red once somebody has.
- **Outdoor light switches** are on a fuse box on a pole, with a cable to the lamps. Dark stretches of open ground fade out at the edges.

**Added in 0.25.3**
- Held upright, the game turns itself on its side, but the menus were still measuring the phone: the milestones, costumes and powers menu stacked itself into two short strips with the bottom out of reach, and big headings and pictures came out too large everywhere. Everything now measures the game instead, so upright and sideways are the same to the pixel.

**Added in 0.25.4**
- Somebody else has a go at it behind the main menu: any building or outdoor place, three powers picked out of a hat, a different one of the costumes you've earned each time (0.25.5), and not much skill (`src/demo.ts`). He starts wounded, so about half the time it kills him. When he's dead, finished or stuck, it fades out and there's another. Silent, and switched off for anyone whose phone asks for less movement.

**Added in 0.26.0: the motorway, for real, and a cardboard box**

- **A fifth outdoor place.** In Practice and in the week, a different line-up every time, with any of the usual jobs. The money truck is always at the front. Code: `sim/road.ts`, `motorway()` in `sim/out.ts`, `sim/place.ts`, `view/road.ts`.
- **The big ones have insides.** Lorries (removals, meat, a library, a band on tour) with stairs and a skylight, double-deckers with a second flight to the roof, open-top tour buses, and flatbeds carrying a digger, pipes, a stone head, a boat, a container or half a house. They all hold the same speed.
- **The small ones between them can't make their minds up.** Hatchbacks, vans and pickups move up and drop back, lights and exhaust first. The aim shows where they'll be.
- **Coming off.** It costs a wound and the next one behind scoops you up. Twice kills you. Gunmen who come off stay off. Low bridges clear the tallest roofs; they shout first.
- **Leaving.** Once the job's done, off the back of any big one. Hostages get in beside the driver.
- **Police** come by helicopter, and are winched along to whichever one you're on.
- **The briefing travels along the road**, front to back, as there's too much of it to fit. Drag to look for yourself.
- **Cardboard box**, instead of Pizza, which sent a dozen men to stand in one spot. Get in, stand still, and you're a box, unless he watched you get in. Move while he's looking and he'll wonder. Three uses. Upgrades: No bottom (run in it), Jack-in-the-box (climbing out floors whoever's beside it), Flat pack (one more).
- The briefing panel no longer falls to pieces on small phones.

**Added in 0.27.0: the second animation pass, and better highlights**

- **People have bodies.** Anyone who stops being in charge of himself (knocked out, shot, thrown, sat on, drowned) falls as a real body with weight in it: it folds round what hits it, goes through windows and doors after the glass and the wood have gone, bumps down stairs, slides, and ends up lying flat. The game still decides where everybody goes, tick for tick, so replays and shared codes are unaffected. Code: `view/ragdoll.ts`, `view/limp.ts`.
- **Every hit lands.** The clock all but stops at the moment of contact, with the two of them touching, then climbs back up to speed. The camera's on springs and takes the knock. A burst goes off behind them. Hats come off, weapons fly, dust rolls out along the floor, and anyone going fast leaves lines behind him. Code: `beat.ts`, `view/impact.ts`.
- **Nobody snaps from one pose to the next.** Every joint has a speed of its own and has to slow down before it can go the other way. He runs, turns, skids, reaches for the wall and pulls himself over ledges in one movement, and covers his face going through glass. In twenty-six recorded games, big jumps from one frame to the next went from 4.6 in a thousand to 0.7. Most of what's left is his fist landing, which should be sudden.
- **Highlights.** The camera goes with whoever's been thrown. It winds down before the hit, holds, and lets go. The best few are shown twice, closer. It picks better things ("Strike", "Two floors", "Straight through the window"), doesn't show the same trick all week, and doesn't use the same words twice.
- **Water.** Bodies go under, come up and float. So do hats. Guns sink.
- Your sidekick, officers and henchmen go down when they're shot, instead of kneeling and flashing.
- He could be invisible if you reopened a saved call while he was sat on somebody. Not now.
- "From the top" in the tutorial left the pause menu up.
- `test/thrown.test.ts` throws everybody in six buildings about and checks nobody gets lost, sinks or twitches.

**Added in 0.28.0: one way off the motorway, a menu hero with somewhere to be, and plainer jokes**
- **Leaving the motorway works like leaving the train.** The way out is off the back of the last vehicle, and only there. The convoy drives off without him and the city behind him stops moving. This replaces 0.26.0's "off the back of any big one": he could end up standing against the car behind. Coming off anywhere else is still a fall and a wound, job done or not.
- **Hostages on the motorway** jump off the back of whatever they're on, out to the near side, bounce, and get left behind waving. They no longer ride in the cab.
- **The hero behind the main menu** picks one man and goes and gets him. He knows which stairs lead there, climbs what's in his way, only leaps when it gets him closer, and gives up on a man he isn't reaching. If he's still stuck, it cuts to a new place. Back-and-forth fell from 47% of what you watch to about 4%. `test/demo.test.ts` keeps it there.
- **Copy rule:** no echoing sentence pairs ("X. Again.", "They did A. You did B.") and no portentous subtitles. If a line would work under any game's logo, it goes. A joke needs a thing in it: cake, a tailor, a vicar.

**Added in 0.29.0: powers that make you do something, an office chair, a ghost, and Paragon**
- **The rule:** a power can start something with a whole room, or finish one man. Not both. `tools/mash.ts` measures it: stand in one good spot in each of the 13 places, press the button, count who's beaten. Super strength, the gold standard, scores 0. The office chair gets about one man a go.
- **Goat** (was Stampede). One goat. It charges anything that moves, you included, and stops when it hits something that doesn't. *Giddy up*: ride it until it's had enough. *More goat*: two at once. *Spare goat*: one more use. One press used to beat 43% of the building; now 29%, and only from the best spot there is.
- **Black hole.** It drags in men, guns and bullets, then you drag to fire them out whichever way you like. If you don't, it just drops them. *Event horizon*: wider, but no longer through walls. *No returns*: only the first man in stays in.
- **Quick draw.** Everything stops while you tap two things to shoot. Men, lamps, windows, a crane's load, the rope round a hostage. Nothing gets shot unless you picked it.
- **Huff and puff.** Anyone close goes flying; the rest stumble. *Draughty*: flying from twice as far.
- **Debate.** Drag from one man to another. They argue, then fight, and the others come to watch.
- **Four upgrades.** *Bigger magnet*: the guns stick to you, and you throw the lot. *Whiplash*: only people you brushed past while time was stopped. *Scared of the dark*: anyone alone runs to find somebody. *Good speech*: he goes and tries it on the next man.
- **Office chair** (Nothing; replaces Fire alarm). Drag to shove it: it scoops up the first man it meets and takes him through doors, down stairs and out of windows. Tap to sit in it. It stays where it stops, so it can be fetched. *Good casters*: bounces back off walls. *Extinguisher*: three goes of thrust while you're sitting in it. *Spare chair*: one more. `src/sim/chair.ts`.
- **Out of body** (Occult; replaces Bargain). Ten seconds as a ghost: through walls, slamming doors, working light switches. Your body stays slumped where you left it, and if somebody finds it you're straight back in. *Boo*: touch a man and he runs the other way, one at a time. *Meet you there*: your body turns up where the ghost stops. *Second wind*: one more use. `src/sim/soul.ts`.
- **Paragon**, a combined title: Everyone Goes Home + No Kill Rule. The first person to die each call, whoever they are and whoever did it, is only dying. Thirty seconds to reach them, two to stabilise them. A saved hostage gets up and goes home. An officer a crook shot costs you nothing if you save them. `src/sim/mend.ts`.
- **Left alone, at the player's request:** Return to sender, Giant, Battering ram, Pass through and Battering run. They're a short boost for a tricky spot.
- **The Menu button** no longer runs off the edge of the week screen when you're wounded and have a title. The reputation slider gives way first.
- **Old saves** swap Fire alarm for Office chair and Bargain for Out of body, upgrades included.
- Kept at the player's request, copy rule or not: "He got everyone home but himself" and "Crime does not".

**Added in 0.30.0: everything redrawn, powers that get on with each other, and kicking frogs**
Three passes, asked for together: art, a sweep for mechanics that don't mesh, and fun.

*Art*
- **Loot** (`src/view/loot.ts`). The crown, necklace, mask, idol, diamonds, gold, wages, takings, ledger, contract, will, tape, vaccine and the rest are each drawn properly, on a stand that suits them.
- **People** (`src/view/people.ts`). Guards, police, hostages and villains have faces, hair, hats and clothes, and moods to go with what's happening to them. The people driving on the motorway sit in proper cabs (`vehicles.ts`, `road.ts`).
- **The hero** (`src/view/costume.ts`). Every costume has its own cut, chest and face. Eyes suit the costume; the white slit only stays where it fits.
- **Rooms and streets** (`decor.ts`, `street.ts`). Paintings, statues, relics, lamps, shopfronts, rooftops, billboards, pigeons.
- **Smoke, explosions and wind** (`smoke.ts`) are one cut-out shape with a scalloped edge, not a pile of see-through circles.
- **The wolf** (`wolf.ts`) gallops, leaps, sits and howls.

- **Speed.** All that art cost half as much again to paint, so: scenery is packed once and only painted where it can be seen (`Still` in `street.ts`), the haze is baked into the buildings' colours, lamps and shadows in rooms off the screen are skipped, and so is drawing men who aren't in the picture. Indoors that's back to about what 0.29.0 cost; the motorway still takes a bit more, for its lights.

*Sweep*
- `test/mesh.test.ts` uses every power on a man in each of nine states (frozen, webbed, a frog, covered in bees, floating, giving up, on your side, on the stairs, fighting), and uses every power while you're in the middle of each of the others that takes over your body. One list says who a power can pick, and one function says what being dazed is.
- **Same code, same building.** Browsers sort differently, so a code could give two people two buildings. It can't now (`test/same.test.ts`).
- **Found and fixed:** a sidekick shattering the man you'd just frozen; beaten villains being helped back up; throwing things through the Landlord's shield; a twin getting the other one up while out cold too; brought-back men fighting each other; police firing guns they'd dropped; Challenge and Possession spent on men who were frozen solid; things left on a moving car staying behind in mid-air; "Look, no powers" given for Super strength and Glide; a penalty about boarded windows in places with none; seven upgrades with the same name as something else.
- **Tied to a chair:** Charge, Play dead, Goat, Office chair, Boomerang, Out of body and others work from there too.
- **Something to steal** in the flats, club, hospital, building site and funfair as well.

*Fun*
- **New moves.** Punt a man you've turned into a frog. Boot a man who's floating. Both take out whoever they land on. While you're tiny, tie a man's laces: he goes over at his next step. A man who hears your coin walks over and bends down for it, and can't see you while he does.
- **Disguise:** you wear what he was wearing, and he's left in his underwear. Whoever finds him asks about the trousers.
- **Rewind** runs the last few seconds backwards like a tape. **Dead stop** holds every blow until time starts, then lands them all at once.
- **You see it happen.** Telekinesis pulls the gun out of his hand and it flies to you; Whatever's to hand throws something from the building you're in; Electric touch shows you his skeleton; the light in Abduction takes him slowly and then very fast; Force field stops bullets in the air and drops them.
- **They notice** (`src/sim/gossip.ts`). Somebody nearby says something about what you just did, each thing once a call. It changes nothing in the simulation.
- **Highlights** have a title for most powers' best moment (`TURNS` in `src/reel.ts`).
- Balance is left alone. The new moves put down one man, plus whoever he hits.

**Added in 0.31.0: breaking everything, two titles, two combined titles, and reasons you can see**
- **Bombs.** The clock starts when they see you and only stops when every bomb's defused, whether or not anyone's left standing. Once it's running you can't leave. 45 seconds.
- **Things that break** (`src/sim/wreck.ts`, `src/view/wreck.ts`). Furniture, lamps, screens, crockery, barrels, pianos, dinosaurs: over a hundred kinds, each with a price. Shots, blasts, thrown men, goats and giants go through them; lamps take the light with them, barrels go up, fish tanks and basins leave the floor wet, tills spill money, car alarms go off. What you've broken pops up in pounds and adds up in the paper. It counts towards Loose Cannon.
- **Concussive Therapy** (title). Knock everyone out, three calls running, killing nobody. Men you knock out stay out. Half of them wear helmets. (No Kill Rule used to have that; now the last man standing gives up.)
- **Super** (title). Put most of them down with your powers rather than your fists, two calls running. One more use of everything, or faster recharging. Each one gets a fanfare, everyone nearby hears it, and a ring shows how far it carries. A call with no powers used loses it.
- **Wrecking Ball** = Super + Loose Cannon. Men you hit go flying, and walls don't stop them.
- **Boogeyman** = Concussive Therapy + Ghost. Take a man out unseen and the lights go out all along that floor, one room after another.
- **Reasons you can see.** Nothing happens "because it says so". The wolf drags him off by the ankle, the snare hauls him up to the ceiling, the bound man flies across the room to land on his friend, police with a good opinion of you use tasers.
- **Uses.** Two for anything that empties a room or gets you out of anywhere, three for one man at a time, five seconds between goes for anything that recharges and takes a man out. Measured by letting each power loose on three gunmen, near, far, ready and not. `test/uses.test.ts` holds it there. (Cut again in 0.34.0.)
- **Fixed:** men flung at a window broke it and then bounced back in off the sill.

**Added in 0.32.0: complications** (since 0.51.0 they're picked under Custom, from the start, with no limit of three)
- Beat a week and the next one starts by asking whether you'd like it harder. Pick up to three, or none. They give you nothing for it. The calendar, the front page and the death screen all show which ones you had, and a won week ticks off the ones you did it with. Practice has them too (`src/sim/woes.ts`, `test/woes.test.ts`).
- None of them picks a play style for you. They change what you can count on.
- **Blindness.** You see what's near you. Everything else is noises (`src/view/veil.ts`).
- **Amnesia.** One power a night, never last night's, and it comes with more of its upgrades as the week goes on.
- **Thin Skin.** One bullet will do it.
- **Jitters.** Nothing slows down while you aim.
- **Hiccups.** Now and then, with a warning ring first, and people hear them. A fright stops them for a bit.
- **Insomnia.** Men you knock out get up again in half a minute, unless they're tied up.
- **Under the Weather.** Lightning shows everyone where you are, thunder hides the noise, and it rains in through whatever you've broken (`src/view/weather.ts`).
- **Paranoia.** You're being followed. A man in a mac goes everywhere you went, exactly the way you did it, eight seconds later. Stand about and he hits you. One punch puts him out; tie him up and they send another (`src/sim/tail.ts`).
- **Monday Blues.** Monday starts as hard as Thursday.
- Each has its own obituary.

**Added in 0.33.0: what being two things at once gets you**
- Concussive Therapy, Super and every combined title now has a milestone (win a week with it), and with it a costume and a power. The combined ones say which two titles make them (`src/sim/famous.ts`, `src/view/famous.ts`, `test/famous.test.ts`).
- **Cup of tea** (Concussive Therapy). Leave one out. The next man to smell it wanders over, drinks it and nods off with the mug in his lap.
- **Phone box** (Super; replaced by Portals in 0.34.0).
- **Passenger** (Lethal Protector). Something lives under your cape, and it eats the next three men you get close to. (One man, and you spit him at somebody, since 0.34.0.)
- **Poltergeist** (Urban Legend). Pick a room. The furniture gets up and nobody stays to see why.
- **Peekaboo** (Boogeyman). Get inside the furniture. The next man to walk past goes in, and you come out. Upgraded, you come out of some other furniture.
- **Big fan** (The People’s Hero; replaced by Trampoline in 0.34.0).
- **Truce** (Paragon; replaced by Hard light in 0.34.0).
- **Crane** (Wrecking Ball; called Planning permission until 0.34.0). A wrecking ball comes in through the wall, as far as you point.
- **Shark** (Supervillain). There’s a shark in the floor. (It cruises the whole floor since 0.34.0.)
- They all break things, get remarked on, and turn up in the highlights.
- The man in the mac swims after you with his newspaper held out of the water, and waits outside if you’re in a wardrobe.

**New version prompt** (`src/fresh.ts`, `test/fresh.test.ts`). Opened from the Home Screen, the game looks for a newer build on opening, on coming back to it and every ten minutes, and offers it from a menu. Never during a call, or with one half done, because that's saved as your moves.

**Added in 0.34.0: powers with an idea in them, eighty-nine pairs, and a leap you can't spam**
- **The test every power now has to pass.** What is it? What are you doing when you use it? Does it change how you play, or is it "point at him and he's gone"? Is it like nothing else in the game? Can it empty a building on its own? A power can start something with a whole room, or finish one man, never both.
- **Out and in** (`src/sim/kit.ts`, `src/view/kit.ts`, `test/kit.test.ts`). The milestones and origins stay as they were.
  - Armour → **Sniper rifle** (Gadgets). The camera goes to the scope. Line up a shot from the far end of the map. Bullets go through open portals. *Thermal sight*, *Tranquillisers*.
  - Phone box → **Portals** (Alien). Two gates, 14 m to place, 12 seconds. Everything goes through: you, them, furniture, bullets, blades, beams, rockets. *Mind the gap*, *Slingshot*, *Open borders*.
  - Truce → **Hard light** (Radiation). A wall or a bridge, drawn with a finger, ten seconds. *One way*, *High beam*, *Spare bulb*.
  - Big fan → **Trampoline** (nothing). Anything that lands on it bounces. *New springs*, *Folds flat*, *Next door's, too*.
  - Challenge → **Right behind you** (Trained). Follow a man step for step and nobody notices. *Change partners*, *Pickpocket*.
  - "Look, over there!" → **Bunch of keys** (nothing). Lock a door; only you can open it. *Master key*, *Mind your fingers*, *Cut another*.
  - Debate → **One-inch punch** (Trained). Punch a wall and the man on the other side goes down. *Two-inch punch*, *Plasterboard*.
  - One breath → **Flurry** (Trained). Draw a line through three men, run along it, hit them all. *While you're there*, *Loose ends*.
- **Rebuilt** (`src/sim/feats.ts`, `beasts.ts`, `tricks.ts`; `src/view/feats.ts`).
  - **Electric touch.** Down the wires to any light: it blows, and whoever's under it is stunned. *Bad wiring* (the switch is live) replaces Blackout.
  - **Webs.** Stick one man to the spot, or string one across a doorway for the next man through.
  - **Wolf.** Goes by the doors and stairs, takes his gun and drags him back to you. *Good boy*: he's out cold by the time he gets there.
  - **Bees.** Fly round corners, up stairs and through broken windows. Shut doors stop them.
  - **Huff and puff.** A gale for as long as you stand there. Doors burst, windows break, and whoever's nearest an open edge goes out of it. *Made of straw* replaces Draughty.
  - **Roar.** They drop their guns, run, hide, and come back without them.
  - **Zero gravity.** Bump into a floating man and off he goes, in a straight line, until something stops him. *One small step* (you float, too) replaces Gravity's back.
  - **Magnet.** Takes the guns off them and throws the lot.
  - **Pounce.** You take him with you, through doors and glass and off the edge.
  - **Abduction.** Only people outside, from as far as you can see. You put him down where you like. *Skylight* replaces Group booking.
  - **Passenger.** Swallows one man whole. You carry him, then spit him at somebody. *Clean plate* replaces Fussy eater.
  - **Shark.** A fin goes round one floor for ten seconds after anything that moves, you included. *Professional courtesy* replaces Left open.
  - **Clipboard.** Anyone who sees you coming finds something else to do. Corner one and he reads it.
  - **Switch places.** Works on a hostage. You're on your knees in their place, and nobody notices until you move.
  - **Forget me.** Only men who are looking at you. *New here* (they think you work there) replaces Mass amnesia.
  - **Disguise.** Men answer your "Evening."
  - **Shared fate.** Drag from one man to the other; you choose both.
  - **Crane.** Anyone who hears or sees the ball coming throws himself flat and it goes over him.
  - **Possession** is as it was, with one use, not two.
- **Talk him down** (`src/sim/chat.ts`, `src/view/chat.ts`, `test/chat.test.ts`) is a short conversation, line by line. They look at you. What's said depends on whether you're loved, trusted, unknown, divisive, dangerous or feared, what he does, where you are and what you're wearing. A loud noise or losing sight of you ends it. *Between you and me* replaces Very good speech.
- **Pairs** (`PAIRS` in `src/sim/ups.ts`, `src/sim/pairs.ts`, `src/view/pairs.ts`, `test/pairs.test.ts`). Eighty-nine upgrades that need two powers, up from eight. Owning both is enough. Every reward card shows "Possible upgrade with" and the icon of the power it goes with, and that power lights up in the row above. Both buttons light up when a pair goes off.
- **Uses** (`AMMO` and `FOCUS` in `src/sim/powers.ts`, `test/uses.test.ts`). One if it can deal with a crowd or get you out of anything, two if it's one man or one trick at a time. "One more use" is one more use. Upgrades that turn a one-man power on a crowd cost a use. Winning uses back: an unseen takedown gives a Trained hero one, twice a call at most; anything else that does it gives one, once a call. Super and Deeper pockets make the first use free.
- **The leap** (`test/leap.test.ts`). A man falls for it once. Leap at him again from the front and he catches you and throws you off; the aiming line shows it, green when he'll go down, amber and bouncing back when he won't. From behind, from above, on the stairs, unseen or with Super strength it still works. Leaping off a man you're on top of lets go of him, and shows its line like any other leap (it used to grab him again on the spot and drag him along). Let the same man up twice and he comes up swinging.
- **Reach.** Almost everything you point at a man needs a clear line to him. What gets round corners has a way of doing it you can see: Bees and Wolf by the doors and stairs, Electric touch down the wires, the sound of Roar, Shark along the floor, One-inch punch through the wall. Abduction only works outside.
- **Tunnels and bridges** hit men, too. They throw themselves flat if they've seen it coming and have their hands free.
- **Two men side by side** don't get in each other's way or shoot each other, and a man on the floor stops nothing that's aimed at you.
- **Stunned men** come round and look for you where they last saw you. They used to know where you'd gone, through walls.
- **Gone:** the comic-book captions, the money that popped up when things broke (Wrecking Ball still shows it), and the two gold rings on a pair.
- **Text:** a power's name and one short line say what you do. Nothing says when to use it.
- **Weeks in progress** carry on with each old power and upgrade swapped for the new one.
- **Fixed:** a man stunned while bending for a coin forgot about you when he came round; a black hole near the ceiling could pull a man through to the floor above; bees never left a policeman somebody else had knocked out; leaping off a pinned man.

**Added in 0.37.0: the last four villains leave you a power**

(`src/sim/spoils.ts` for the rules, `src/view/spoils.ts` for the drawing, `test/spoils.test.ts`.)

| Power | From | What it does | Upgrades |
| --- | --- | --- | --- |
| Harpoon | The Whaler | Fire one end, then the other. Each sticks in a man, a wall or a ceiling, then the rope winds in and men are knocked out. Two walls won't do. Goes slack after 4.2 seconds. Two uses | *Left hanging*: men pulled to a ceiling stay there. *Third time lucky*: a third end, one use fewer. *More rope* |
| Laughing gas | Chuckles | Let go of a balloon. Up to two calm guards who see it go over, and one pokes it. Or tap to pop it. Nobody in the gas can do anything but laugh. It makes you laugh as well, and that's loud. One use | *Infectious*: men who see them laughing start. *In stitches*: twice as long. *Party bag* |
| Shove the building | Ticket Inspector | Everyone goes over and slides the way you shove, through doors and windows. Longer on the floor if they hit something. You need your feet on something. One use | *Bend your knees*: further. *And back again*: it slides them back. *Load of bricks* |
| Plank | The Foreman | On your shoulder. Turn round and it knocks out anyone close, on both sides. Breaks after three men. Put it down and pick it up for nothing. One use | *Ten-footer*: longer. *Solid oak*: five men. *Timber merchant* |

Pairs: *Earth wire* (Harpoon, Electric touch), *Helium* (Laughing gas, Zero gravity), *Nothing's nailed down* (Shove the building, Poltergeist), *To me, to you* (Plank, Sidekick).

**Added in 0.36.0: every villain's place has a rule of its own**

(`src/sim/lair.ts` for the rules, `src/view/lairs.ts` for the drawing.) `dress()` furnishes the level once it's laid out and says no if it won't fit, so the generator tries again. `house()` runs every tick from `villainy()`. Their men wear their colours (`crewWear`), over the outline of whatever sort they are.

| Villain | Where | What's different |
| --- | --- | --- |
| Landlord | Eden Tower | As before |
| Proctor Twins | Two towers and a bridge | Men go about in pairs. Drop one and the other comes and gets him up |
| Doctor Again | Hospital | Three more in bed. Each time one goes down, one gets up |
| The Major | Lodge | Bear traps. Hold you 1.3 seconds, no wound. Knock out any man you throw in one |
| Overtime | Clock museum | A pendulum across the big hall. Throws you, knocks men out. The clock strikes every 30 seconds and covers noise |
| Switch | Depot | Every 15 seconds she swaps you with one of her men. Be off your feet and it misses |
| Everyman | Offices, all the same | A photocopier prints another every 18 seconds, up to four, until it's broken or the power's off |
| Hush | Bank | Inside walls are glass and the doors are gone |
| Chuckles | Funfair | Throws bouncing bombs. Run into one to kick it. Balloons of laughing gas stop men fighting |
| The Whaler | Docks | Harpoon reels you in. Hits whoever's in the way. Leap to get off. Searchlight outdoors |
| Ticket Inspector | Train | Emergency brakes every 19 seconds. Everyone standing falls over |
| The Foreman | Building site | Wrecking ball through your floor every 14 seconds. Hits him too |

The last four gave a costume and a milestone but no power until 0.37.0.

**Added in 0.38.0: the theatre**
A sixth place that isn't an ordinary building (`src/sim/playhouse.ts` builds it, `src/sim/show.ts` is the rules, `src/view/theatre.ts` and `src/view/sets.ts` draw it). There's a play on and a full house.
- **Being seen on stage is fine.** The audience thinks you're in it, and so does anybody who isn't on the stage with you. Men on the stage know better, but they won't shoot in front of an audience, or in the seats: they come and hit you. They don't raise the alarm.
- **What stops the show.** Somebody dies in view, a gun goes off or something blows up in view, or the police arrive. The house lights come up, the audience runs, the curtain comes down, everybody knows, and the police are rung.
- **Trapdoors.** Drop through one, open one from underneath, or pull the lever at the side of the stage and open them all. Open for 2.6 seconds, then 11 to wind back up.
- **Scenery.** Up to three pieces hang over the stage. Untie one at the side and it comes down and you go up; untie it from above and it just comes down. Knocks out whoever's under it. Under it yourself, it costs you a wound. A bullet or a blade through the rope does it too.
- **Four plays.** *Panto:* get behind somebody on stage and the audience tells him. He says you aren't, then he looks. *Opera:* nobody can hear much. *Murder mystery:* the first body is the one they were expecting. The lights go out for four seconds and then they clap. *Tragedy:* they're expecting everybody to die, so killing on stage doesn't stop it.
- **Four kinds of house:** grand (stage, stalls, boxes, fly tower, dressing rooms), one below the street, a room over a pub, and one with seats on both sides of the stage.
- Checked by `test/show.test.ts`, `test/gen-theatre.test.ts` and `test/bot-new-theatre.test.ts`.

**Changed in 0.52.3: letting prisoners out costs you a little trust**

- One point off for each prisoner you let out at the prison, by the door or with the lever (`loosed` in `src/headline.ts`, `verdict` in `src/sim/rep.ts`). It's on the front page with the rest: “3 prisoners freed −3”. Knocking a man out is worth two the other way.
- The one who won't come out doesn't count, and neither does your old cellmate. Nor does the informer once he's shut himself back in his cell. The rest count whatever happens to them afterwards.

**Changed in 0.52.2: knocking a man off the blimp kills him**

- Nearly everybody you could reach the edge with wears a parachute, and it opened by itself, for men who were out cold, and out of sight. So he dropped off the bottom of the screen and was marked as knocked out.
- Now a parachute wants somebody awake to open it (`pulls` in `src/sim/aloft.ts`). Knock him out and over and he's dead, parachute or not, police too. He's marked dead as he drops out of sight, and there's a thud a bit later.
- If he goes over awake (the gas goes and the deck tips, or he slides off the balloon) he opens it. Off the back that's straight away, where you can see it. Off the front he has to drop clear of the ship first.
- Only the blimp was like this. The mech, the train, the motorway and the rest were checked.

**Added in 0.52.0: Test it**

- **A small *Test it* button** under each power on offer. Upgrades and skills don’t get one. It takes you to a lock-up under a railway arch with that power and nothing else, and *Back* returns you to the same choice.
- **From the main menu too** (0.52.1): *Powers* has the same button under every power, the ones you haven’t earned included. The lock-up belongs to whoever would have that power, *Back* returns you to the same one, and a call you’re half way through is still there.
- **The lock-up** (`src/sim/lab.ts` is the rules, `src/view/lab.ts` draws it): a two-storey hall, a dark store, a loft over it and a yard outside. Whose it is depends on your origin: servers and screens, a tarpaulin over something, barrels, a chalk circle, a cat tree, a training dummy, a ping-pong table.
- **The robots.** Home-made: a bucket, a toaster or a saucepan for a head. They behave like anybody else, so they patrol, notice you, turn round and look for you, but when one shoots a flag comes out with BANG on it, and then he leaves you alone for a bit. Knocked over, he reboots where he is. Wrecked, another is let down through a hatch.
- **Set out for the power.** `SET` says how many robots, where they stand, which way they face and where you start. Anything about being shot at gets robots that fire tennis balls. Disguise and Raise the dead start with one already on the floor. Grow back and Drain start you with a wound. Crane, Abduction, Sniper rifle and Huff and puff start you where they’re any use. Traps get robots that walk the whole hall.
- **Unlimited uses**, one second’s wait at most. Whatever you break is mended after a few seconds, once nobody’s standing where it goes.
- **None of it counts:** no money, titles, milestones, highlights or replay, nothing saved, no police and no complications. Closing the game in there brings you back to the choice.
- **Fixed:** police and hit squads coming down a rope weren’t drawn until they landed.
- Checked by `test/lab.test.ts` (`test/hands.ts` tries every power out) and `node tools/screens.cjs <url> lab,labmenu,labma,labmb,labmc`.

**Added in 0.51.0: how hard do you want it?**

- **First page of a new week: Easy, Normal, Hard, Custom.** Kept as a twist on every call (`src/sim/ease.ts`), so replays, highlights and coming back half-way all remember it. Practice has it too.
- **What changes** (Easy / Hard against Normal). Men: about 30% fewer / 25% more, never the ones who matter to the job. Time to notice you, aim and swing: 1.6 / 0.7. Reloading, police, hostage countdowns, hit squads and the cell guard's rounds: 1.4 / 0.8. Bombs: 60 s / 45 s / 40 s. Death traps: 19 s / 14 s / 12 s. Hit squad: one fewer / one more. A siege is over sooner on Easy.
- **Taken alive instead of shot:** 60% on Easy, any number of times; 20% on Normal, once a week; 5% on Hard, once a week.
- **Custom is Hard plus complications**, at least one and up to all nine, available from the start. Each one renames it: Very Hard, Too Hard, Unfair, Inhumane, Cruel and Unusual, Against Medical Advice, A Cry for Help, Obituary Already Written, Die Trying.
- **Milestones, costumes, powers and titles pay no attention to it.** The page ticks off the ones you've won a week on.
- **Measured** with a blunt automated player and no powers, 473 calls across every place: it dies on 15% of calls on Easy, 28% on Normal, 47% on Hard, and wins 64%, 54% and 36%.

**Added in 0.50.0: death traps**
- **When.** Caught alive on the last night by the villain’s own men (not the police), you wake up in something he’s set up for you. Once a week at most, and the odds of being caught at all are what they were: one in five, once a week, or always with a Lucky Break. `lock` in `src/sim/run.ts` decides, `rack` hands the hideout a twist called `trap-<villain>`.
- **What happens** (`src/sim/trap.ts` is the rules, `src/view/trap.ts` draws it). Black bars. He says two things, sets it going with a remote, walks to a lift, says one more and he’s gone. About ten to fifteen seconds; a tap moves him on, and once it’s been set going a tap takes you straight to the chair. Nothing else you press counts, nobody looks in and the clocks don’t run. Then 14 seconds (`T.trap`) before it gets you. The ropes take 7.5 of them if you’re quiet; jumping snaps them at once and is loud. After that it’s the same hideout and the same way out.
- **Twelve of them.** Landlord: a wall on rams. Proctors: two saws, one from above and one from below. Doctor Again: a laser along the floor. The Major: a lion, and a cage that’s opening. Overtime: a pendulum that drops a bit each swing. Switch: a grand piano on a fraying rope. Everyman: a briefcase with a timer on it. Hush: sand, and not a word. Chuckles: a cannon with a slow fuse. The Whaler: the room fills up and there’s a shark in it. The Inspector: you’re on the line and the 9.14 is due. The Foreman: a pile driver.
- **They’re really there.** The wall pushes you, the bars stop you and the laser hurts. Opening the door lets the Whaler’s water out, and the shark with it. Anybody else standing where you were gets it instead, and that’s not your doing. It goes off whether you’re in the chair or not. You’re only dead if you’re where it lands when it lands.
- Half the hideouts are the other way round, with the door on the left; everything’s worked out one way and turned (`turned`, `setting`).
- **Afterwards.** The papers have a headline for each if you get out and a notice for each if you don’t. Go back for him and he’s got something to say about it. *Death trap* in Practice picks one at random.
- The hint about the ropes goes once you’re out of them.
- Checked by `test/trap.test.ts` and `node tools/screens.cjs <url> rack`.

**Added in 0.49.0: hit squads, and gang leaders who are somebody**
- **Hit squads** (`src/sim/hit.ts` is the rules, `src/view/posse.ts` draws what they come in). Two weeks in three have one night, Tuesday to Saturday, when the villain of the week has men standing by (`Run.hit`, a twist called `hit-<villain>`). Nothing says so beforehand. The first noise that would bring the police brings them too: it says whose they are, a countdown starts, and they’re there in 12 seconds (the police take 35). Stay quiet and they never come. Never the first night or the last, and never when somebody’s breaking in, when you’ve been captured or at the villain’s own base.
- **How they come.** By road, on the other side of the building from the police, if there’s a street and you’re in the bottom half. Otherwise by helicopter, onto the roof if there’s a way down from it. Trains, lorries, blimps and mechs always get the helicopter; if you get well away from them there, it picks them up and moves them.
- **What they do.** Out one at a time. The first goes to where the noise was, the others to rooms nobody’s looked in lately, away from each other. If one has had you in view for a second he radios the floor you’re on and the rest come. They keep looking until they find you. They aren’t part of the job: “everyone down” doesn’t count them, but the call isn’t quiet until they’re dealt with, and you can walk out on them. They leave hostages and the courier’s case alone.
- **Twelve of them,** in their boss’s clothes and colours, with their own lines: bailiffs’ van (the Landlord), red saloon and four men (the Proctors), ambulance, camouflaged pickup with antlers, brown saloon with a clock on the door, removals van, a plain grey car, a purple van with its lights off and nobody talking (Hush), a very small yellow car with five clowns in it, fish van, rail replacement bus, site pickup with a ladder. Each has a helicopter to match.
- Orange figures at the top once they’re here. Their own headlines and obituaries. *Hit squad* in Practice.
- **Gang leaders.** Twelve different people to look at, all in white, and the women are women: The Accountant, Mother Quill, Lady Wick, The Upholsterer and Aunt Agatha. Hints say “her” for them, and for Doctor Again, Switch and Hush.
- Writing on a car now reads the right way round when it’s driving left (the police car’s didn’t).
- Something that knocked you off your feet in the middle of a punch, or while you were tying or untying somebody, left you still doing it to nobody, and could stop the game dead. `letGo` in `src/sim/sim.ts` now ends whatever your hands were doing.
- Somebody searching for you who ends up right up against you now sees you. Before, he could stand on your toes and look over your head.
- Checked by `test/hit.test.ts`, `test/foes.test.ts` and `test/week.test.ts`.

**Added in 0.48.0: prisoners who could be anybody, men who tidy up, and an old cellmate**
- **Prisoners.** The signs over the cells have gone; there’s a number and nothing else. What somebody does is decided when his door opens (`turnsOut` in `src/sim/lags.ts`): assault 30, fraud 22, escape 18, informing 12, stays put 10, the polite one 8. Never more than one each of the last three, and repeats get less likely. His clothes, what he’s doing in there and what he says to you as you pass are dealt separately and mean nothing. A third of prisons had fewer than three people locked up in them, and one in sixteen had nobody; now it’s a fifth, and about one in eighty.
- **Windows.** A man who sees one that was shut (or passes it) goes over, looks out and pulls it down, three times in four; otherwise he has a look and leaves it. Not if you’re in it. Broken ones he can only look at. Doors were already being shut. `src/sim/tidy.ts`.
- **Lights.** Whoever’s in a room when the lights go still puts them back on. Now a man who only walks into one that was lit and isn’t does too, a bit more than half the time. If he leaves it he leaves it for good, but the next man might not. Not if the power’s off, and not in a city with torches. Measured over a minute with nobody interfering: windows noticed and shut went from 16% to 64%; rooms nobody was in, from under 1% back on to 33%.
- **Open day** (milestone): start a riot by opening every cell in a prison, with the lever in the control room or one at a time. Costume *Good behaviour* (broad arrows and a black eye). Power *Old cellmate*: you whistle, a bit of the floor opens and somebody you did time with climbs out. One use. He might fight them (three, then back down his hole), con them out of their guns (three), frighten them, or just leave. Never two the same with *Bunk beds* (two of them turn up). *Owes you one*: five, not three. *Repeat offender*: one more use. With Disguise, *Fell off a lorry*: he’s in one of their uniforms, and nobody shoots at him until he’s hit somebody. He never turns on you, and whoever he knocks out, it wasn’t you.
- Checked by `test/prison.test.ts`, `test/tidy.test.ts`, `test/wonders.test.ts` and `test/pairs.test.ts`.

**Added in 0.47.0: the prison**
A tenth place that isn't an ordinary building (`src/sim/prison.ts` builds it, `src/sim/nick.ts` is the rules, `src/view/jail.ts` draws it). A gang of jailbreakers has taken it over, the prisoners are still locked up in it, and the hostages are warders. Offered during the week with the usual jobs, and couriers turn up there. Nothing to do with being arrested or captured: those are still `cells` and `den`.
- **Four plans,** each laid out differently every time. *Wing*: one long hall, three or four landings of cells, with a drop down the middle, zigzag gaps, a bridge or half a landing. *Drum*: two halls with a watchtower standing between them. *Yard*: two blocks with an exercise yard and a tower on legs between them. *Down*: most of it's under the ground.
- **Lockdown.** There are alarm handles on the walls. Pull one and there's a klaxon for 1.4 seconds, then every gate in the place comes down for 14. Yellow and black on the floor shows where. Anyone underneath is knocked out (you're wounded). You can see, shoot and hear through the bars. Tiny or phasing you fit between them; super strength, Giant or Charge bends them for good; a power cut lifts them. A man who's on to you, with a handle near him and room to run, goes for it. Get to him first and it's off. It holds up a courier like anybody else.
- **The prisoners.** Let them out one at a time, or all at once from the control room if there is one. Until 0.48.0 a sign over the door said what he’d do; now it’s only decided when the door opens. The kinds: *Assault* hits gang members until there aren't any or he's had enough, and then wants a word with you; *Fraud* talks up to three men out of their guns; *Escaping* runs for it, and they go after him; *Perjury* tells them where you are; *Life* won’t come out; and one very polite man, who everybody runs away from. Whoever they knock out, it wasn't you. If the police are outside they put their hands up. You're only offered one to hit if he's telling on you or coming for you.
- **Netting** across the drops. It's springy, and it saves whoever falls on it, you or them. Cut it from the edge and it comes down on whoever's under it. Blades, lasers and bullets through the end of it do the same.
- **Searchlight.** A lookout in the tower works it: one side, then the other. In it you're lit up for everyone; half a second and he's seen you and pulls the alarm. Once he knows about you it stays on you, or hunts about where he last saw you. Knock him out and it stops where it is. There's a switch by him.
- **Ways round.** A tunnel out to the street, behind a poster in an empty cell or under the vaulting horse in the yard: both ways, and nobody sees you in it. A laundry chute down two floors, which also takes anyone you've knocked out; he lands in the basket and nobody finds him.
- In the papers: a riot, prisoners missing, men knocked out by gates, and the man from the end cell.
- Checked by `test/prison.test.ts`, `test/gen-prison.test.ts` and `test/bot-new-prison.test.ts`.

**Added in 0.46.0: what they do all day, and the courier’s car**
- **Routines.** Most men have something to do now. `src/sim/rota.ts` decides who does what once the building’s finished, with dice of its own, so the buildings themselves haven’t changed. `src/sim/routine.ts` is them doing it. `src/view/pastimes.ts` draws it. The plan view shows each man’s whole route and a small picture of what he stops for.
- **Rounds:** walks to two or three other rooms and back, stairs included, in about half a minute. **Smoke:** opens a window, leans out, shuts it after him (out of doors he finds an edge). **Chat:** two of them meet and talk. **Cards:** two to four round a table, one of them getting up now and then to look round. **Tea:** makes one and takes it to somebody. **On the door:** two take turns by whatever you came for. **Phone:** paces about talking to his mum. **Telly:** in an armchair. **Asleep:** likewise, till somebody walks past and wakes him.
- **Places:** fishing off the docks and the pier; feeding the animals at the zoo (they come to the bucket, and leave everything else alone while they eat); being sick over the side of the blimp.
- **Not paying attention.** Phone, telly, cards and being sick: slow to notice you. Phone and telly: hardly hear. Asleep: only something loud. Kill the power and the man watching telly nods off.
- **They miss each other.** If one doesn’t turn up for his chat, his go, his tea or his turn on the door, the other goes to where he should be. If he finds him, fine. If he doesn’t, he’s on his guard and walks the whole floor from then on. Anybody who’s had a fright doesn’t go back to what he was doing.
- Left as they were: the boss, lookouts, snipers, hostage-takers, the man on the front door, the courier and his minder, anyone in a jail, the motorway, and anywhere you’re looking after a witness. Nobody’s routine takes him near where you start, across the stage during the play, or up on the train roof. Nobody leaves the premises (bar the odd fisherman on the pier), so nobody strolls into the police if they’re already outside.
- **The courier’s car.** Block the exhaust (a potato). It coughs, and somebody may come to look. When he gets to it, it won’t start, and he’s stuck there. Wrecking it works too (`src/sim/courier.ts`).
  The police pull up behind it, not on top of it.
- **No clock starts till you press Go in.** The mech’s, the blimp’s, the wait before anyone comes for the witness, and hiccups all hold while the map’s up. The men still go about their business. A recording keeps how long you looked (`plan` in `src/sim/replay.ts`).
- **Portals.** Riding a man through to a lower one, or sending him through in the office chair, used to count as falling all the way down and killed him. Now only what he really falls counts.
- Checked by `test/routine.test.ts`, `test/courier.test.ts`, `test/clocks.test.ts` and `test/kit.test.ts`.

**Added in 0.45.0: feeding the animals, and things left in the road**
- **Milestone: Don’t feed the animals** (Show off). Feed a man to an animal at the zoo. Costume: *In a while*, a crocodile with your face in its mouth. Power: *Monkey*.
- **Monkey** (`src/sim/monkey.ts`; two uses). Drag to a man. It runs there by any way that’s open, gets on his head and covers his eyes for eight seconds, four for a boss. He can’t see or shoot, and wanders the way he was facing: turns round at walls, barges through doors, walks off edges and into enclosures. A man who comes to help takes a swing at it, misses, and knocks him out (nobody’s takedown but his own, so a Pacifist can use it). Then it runs back to you.
- Its upgrades: *You’re next* (it jumps on whoever took the swing, twice at most) or *Thieving monkey* (it takes his gun), and *Spare monkey*. With the goat: *Jockey*, a monkey on the goat, which jumps on the next man when the goat hits one.
- **Things that land on moving ground go with it.** On the motorway, the train, the mech and the blimp, a goat dropped over the side sat there as if it was parked. Now it gallops after you on the hard shoulder, tires and is left behind (`chases` in `src/sim/goat.ts`), and you can have another. Trampolines and a dead sidekick are swept away too (`leaves` in `src/sim/place.ts`).
- Checked by `test/tricks.test.ts`, `test/pairs.test.ts` and “anything you drop in the road” in `test/road.test.ts`.

**Fixed in 0.44.1: the bomb under the blimp**
- On the ships with two balloons there's an open deck slung between the cabins. The only way on to it was through the cabin doors on the lowest floor, so from the walkway right above it a bomb down there looked as if it was hanging in the sky. There's a ladder down to it now, on every one of them (`drop` in `src/sim/blimp.ts`).
- `flaws` in `src/sim/out.ts` turns down a place where two ladders start less than a metre apart on the same floor. You could only ever take the nearer.
- What a bomb (or anything else you came for) stands on is steel, everywhere (`steel` in `src/sim/sim.ts`). A hole there left it hanging in the air, and on a blimp there's no ground underneath to stop you making one.
- Checked by "getting to everything" in `test/blimp.test.ts`.

**Added in 0.44.0: the blimp**
Another moving place (`src/sim/blimp.ts` builds it, `src/sim/aloft.ts` is the rules, `src/view/blimp.ts` and `src/view/chute.ts` draw it). Offered during the week and in Practice (Other places, Blimp; and Bring down a blimp). Laid out differently every time.
- **Three shapes.** One long rigid ship with the rooms inside the hull and gondolas slung under it; one big soft balloon with the rooms hanging below; and two balloons side by side with a bridge over the top. Ladders run up through the balloon to the top deck. Different rooms, colours, names and adverts.
- **The balloon** is a curved skin you can walk on near the top and bounce off if you drop on it. Past a certain slope you slide. The men can't stand on it at all: they slide off.
- **Off the side.** Going over the side leaves, as on the mech. Your cape is your parachute. The men who work outside wear one (you can see the pack), and so do the police, but somebody's got to be awake to open it (see 0.52.2). Anybody else who goes over dies. Hostages jump off the back, one at a time.
- **The gas.** Two or three valves, each for one bag. Open one (or shoot the bag) and that end drops: men stagger, men on the open decks slide along, and some of them go over. Anybody near a leak talks in a squeaky voice for a bit. Open them all and the ship sinks and lands in the street, and you can walk off. Smash the controls and the engines cut out.
- **Jobs** (`GOALS.blimp`): the usual ones except the witness and the courier, plus **Bring down the blimp** (goal `stop`, `what: 'clouds'`), which comes up most. The clock runs from the moment you're aboard. Open every valve before it gets into the clouds. Too late and it's gone, and you with it, alive. Counts as gentle, so it can be the Pacifist's call.
- **The briefing** says how many men and what the job is, and only names the men worth knowing about.
- Checked by `test/blimp.test.ts`, `test/gen-blimp.test.ts` and `test/bot-new-blimp.test.ts`.

**Added in 0.43.0: the zoo**
An eighth place that isn't an ordinary building (`src/sim/zoo.ts` builds it, `src/sim/pens.ts` is the rules, `src/view/zoo.ts`, `src/view/beasts4.ts` and `src/view/quad.ts` draw it). Offered during the week with the usual jobs, and couriers turn up there. Laid out differently every time: two or three pits, a goat, houses, and one or two of the monkeys, flamingos, big animals, a glasshouse, a tower and somewhere to sit.
- **Pits.** Lions (two), a tiger, a bear, or crocodiles (two, in water). You cross over on a glass floor, a walkway, a glass walkway, past a ledge that sticks out over it, or through a house with a gallery. The glass breaks like any other, and then it isn't a floor.
- **Falling in.** They growl, then they run, then they leap: between half a second and just over one from the growl (`WILD`). A man is dead, knocked out or not, and dragged off. If you put him there, you killed him. You're bitten once and thrown clear, and the second one kills you. Hostages and friends are fair game. Men who see it say so.
- **What stops them.** Dinner: there's a bucket by every pit, it keeps them busy for 25 seconds, whoever drops in, and there's only one. Being a giant, riding a goat, a loose goat or a roar sends them into the den. A cardboard box or playing dead and they just sniff at you. A force field stops the bite. Land on one's head and it has to sit down (not crocodiles).
- **The goat** in Pets' corner. Open the gate and it's the same goat as the power, on its own side.
- **The monkeys.** Open the cage and each of them takes a gun off somebody and sits on a roof with it. Nobody's hurt.
- **The flamingos** put up with walking. Run through and they all go up, and everybody within 15 metres hears.
- **Zebras, a giraffe, an elephant and penguins** only look. Penguins follow you up and down.
- A courier who falls in leaves the case in there with him.
- In the highlights: a man being eaten, a monkey taking a gun, and landing on something's head.
- The player behind the main menu (`src/demo.ts`) knows not to walk over the edge.
- Checked by `test/zoo.test.ts`, `test/gen-zoo.test.ts` and `test/bot-new-zoo.test.ts`.

**Added in 0.42.0: mechs in the week, and stopping one**
The mech is in `OUTSIDE` now, so it's offered like anywhere else, with the four jobs that suit it (`GOALS.mech`): free the hostages, take them all down, take down a villain, and the new one, which comes up twice as often as each of the others.
- **Stop the mech** (goal `stop`). It's on its way to a gasworks, a power station, an oil refinery or a fireworks factory (`src/sim/panels.ts`). The clock runs from the moment you're aboard, seen or not: 70 to 100 seconds, worked out from how far it is round the panels on foot (`clock` in `src/sim/mech.ts`). It's on the card and in the briefing.
- **Control panels:** two on the easiest, otherwise three, each with a man nearby. One is where the driver would sit. Switch them off by hand (a second each) or break them. Powers that reach things reach these too.
- **The last one off.** It takes 2.2 seconds to stop (`HALT`): the legs brace, it vents steam, the headlamp dies, the camera pulls back to show it and the street stops going past. It always stops short, even with a second left (`SHORT`). Everybody aboard but you is thrown forwards. Then you jump off.
- **Too late.** An alarm, the camera pulls back, and it walks into the place. Everybody aboard dies. Get off early and you live, but it gets there without you: a flash over the rooftops, and the front page says so. It counts as running out on the job.
- Works out as gentle (`gentle`), so it can be the Pacifist's call. What yesterday did to today (extra men, helmets and so on) leaves the clock and the panels alone.
- **Sounds:** seven names were used twice in `src/audio.ts`, so the second of each was never heard. Being arrested, raising the dead and a few others had somebody else's sound. Renamed, with a test.
- Checked by `test/stop.test.ts` and `test/mech.test.ts`.

**Added in 0.41.0: the walking mech, in Practice only**
Practice, Other places, Walking mech. `src/sim/mech.ts` builds it, `src/sim/place.ts` has the rules, `src/view/mech.ts` draws it and `town` in `src/view/street.ts` draws the city. It's in `TRIAL` (`src/sim/yard.ts`), so it's never offered during the week.
- **The place.** Rooms inside, with ladders and hatches between them, and decks outside: arms, claws, tails, necks, shoulders, balconies and the roofs. The level itself never moves. The street goes past eight or nine metres below, and the legs keep up with it.
- **Four bodies:** two legs (guns or hands for arms), four legs (a head on a neck, sometimes a tail), six legs (claws) and somebody's house on chicken legs. Different rooms, floors, limbs, colours and names each time.
- **Jumping off leaves.** Anywhere you go over the side, you've left: the job's done if it was done, and not if it wasn't. The aim turns yellow and the hint says so before you let go. You can't walk off by accident: he stops at the last bit of floor until the job's done. Nobody dies of the drop; you roll in the road and it walks away from you.
- **Everybody else.** A man knocked over the side is dead in the road and left behind. Hostages you free go off the back by parachute. The police come down from a helicopter. Bombs you leave ticking go off.
- **The controls** (`cockpit`, or `helm` where the room's too small). Smash them and it winds down to a stop. Nothing else changes: it's just something you can do.
- Checked by `test/mech.test.ts`, `test/gen-mech.test.ts` and `test/bot-new-mech.test.ts`.

**Fixed in 0.40.1: things going through ceilings, and the bridge that never came**
- **Furniture** (`furnish` in `src/sim/yard.ts`, `test/room.test.ts`). Outdoor places (docks, train, fair, site, motorway, and the villains who live there) now know how wide each thing is (`WIDE`), and how high (`HEAD`), so nothing goes through a wall, a gallery or a ceiling. What hangs (`HUNG`) can hang over furniture, but not over a light. Low rooms get things that fit: `torpedo`, `still`, `harmonium`, `mirrorball`. The test draws everything in every kind of place and measures it.
- **Warnings** (`warn` in `src/sim/place.ts`). The horn and the shout used to go off when a bridge or a tunnel was a few seconds from the front of the queue, which at the back was six seconds early. They're now timed to you, or to whoever's shouting if he's further forward, and only somebody near you shouts.
- **Bridges** are five metres across (`SPAN`), on two pillars, with a shadow that goes over the traffic and a sound (`swoop`) as they go over you, so there's something to see from the road.

**Added in 0.40.0: the courier, holding out for the police, and a call for Pacifists**
- **Offers** (`scout` in `src/sim/run.ts`, `test/peace.test.ts`). Every pair of calls has at least one a Pacifist can do: free hostages, steal something, or defuse bombs (`gentle`). The villain on Sunday can already be arrested on evidence. The two are still never the same kind of job or the same kind of place. A Quitter only gets one call, so it's that one.
- **The witness** no longer needs everybody down. They ring the police as the first lot arrive; that's 50 seconds, plus 20 for each further lot (half for The Badge, double for an Outlaw). If the witness is alive when the police get there the job's done, the gang run for it, and men who got away aren't counted as beaten. Losing the witness still loses the job.
- **The courier** is a seventh job (`src/sim/parcel.ts` sets it up, `src/sim/courier.ts` is the rules, `src/view/courier.ts` draws it). One of the men has what you came for in a case. You know which from the briefing on.
  - **Left alone** he walks between three or four rooms, puts the case down in each for about six seconds, and stands next to it with his back to it. Taking it then is quiet enough for a Ghost or a Pacifist. A hook, a boomerang, a web or Telekinesis has it straight out of his hand.
  - **If he sees you, or hears anything loud** (from twice as far as the others would), he runs for a car waiting in the street. From the shout it's usually nine or ten seconds. Get in front of him and he turns round, twice.
  - **Knock him down** and he drops it. Any other man who sees it picks it up and runs with it.
  - **In the car** he has two seconds at a locked door. After that he's gone and there's nothing to do but leave. That ends a run towards a title, but doesn't make you a Quitter.
  - **The police:** the car won't wait for a siren. If they get to a dropped case first, they have it.
  - From the middle of the week he may have a gunman who goes where he goes.
  - Not on the train, the motorway or at the theatre, in villains' bases or in jails.
- Checked by `test/courier.test.ts` and `test/siege.test.ts`.

**Added in 0.39.0: protect the witness**
A sixth job, in about one ordinary building in six (`src/sim/besiege.ts` works out the ways in and who comes by which, `src/sim/siege.ts` is the rules, `src/view/siege.ts` draws it). You're already inside with somebody who saw something, and the gang come to them.

- **Before they come:** 35 seconds, or less if you press "I'm ready". The briefing marks every way in.
- **Ways in:** street doors, ladders up to windows and ledges, planks across from next door's roof. They come in two to four lots, 20 seconds apart, or six seconds after the last lot are all down. Ladders and planks can be pushed off, with whoever's on them.
- **Doors** can be bolted by hand. A bolt holds for about five seconds of battering, and once a door's been smashed in it can't be bolted again.
- **The witness** follows you, or hides behind the nearest big thing if told to. They won't go outside. The first hit puts them on the floor for three seconds while the gang come to check. The second kills them, and the gang go home.
- **One man in each lot only wants the witness.** He says so on the way in, and ignores the noise of you fighting the others. Decoys and voices still work on him. Never more than nine men, before whatever the week adds.
- **Walking out** by an exit leaves the witness to be killed, and counts as a call you left. You can't do it by accident.
- Police are never there first. Express isn't judged on these calls. Losing the witness ends Everyone Goes Home.
- Not in the special places, villains' bases or jails.
- `generate` gives you the building with the gang coming; `plain` gives you the same building as an ordinary job. The two calls you're offered are never both this.
- Checked by `test/siege.test.ts`, and `held` in `test/gen.ts` (every man gets in, in every building tested).

**Added in 0.35.0: places you haven't seen before**
- **Buildings** (`src/sim/shape.ts`, `src/sim/gen.ts`, `src/view/grand.ts`). Ten shapes: slab, stepped, zig-zag, podium and tower, twins with a gap or a bridge, courtyard, arch, overhang, sunk underground, saw-tooth. Cellars, halls two and three floors high with galleries, glass roofs along the whole length, shafts, terraces. Each kind of place has its own leanings: a tower is never a bunker, a club often is.
- **Stages.** The train (`rails.ts`), motorway (`road.ts`, `haul.ts`), funfair (`fun.ts`), docks (`quay.ts`), building site (`works.ts`), hideouts and cells (`cell.ts`) are all put together from scratch each time. Which carriages, which lorries and what's on them, which rides and whether it's on a pier, what's tied up, how far the builders have got.
- **How alike.** Lay two of the same kind over each other, either way round, and count what matches. Closest match in 24, before and after: buildings 78% → 57%, train 88 → 68, site 94 → 79, docks 93 → 65, fair 89 → 46, motorway 64 → 54.
- **No repeats.** The game remembers the last few of each kind and offers the least like them, and never the same kind of place twice running.
- **Ladders** (`test/ladder.test.ts`). A stair with `ladder: true`, where there'd be one. You climb facing it, so you're drawn from behind, and slide down faster than you go up. Men use them.
- **Talk him down** (`src/sim/said.ts`). About 300 conversations, and it remembers across calls which you've heard. *Between you and me*: the man you talked to talks to one other, and that's the end of it.
- **Upgrades that got in each other's way** (`test/clash.test.ts`): two that share a power now do both jobs.
- **Super** doesn't count the powers anybody could have (the Nothing ones), for winning it, keeping it or the free use.
- **Snipers** (`brink`, `arc` in `src/sim/sim.ts`, `sight` in `src/view/scene.ts`). The rifle, the beam and the man all go by one angle. He never points it at the floor he's standing on.
- **Motorway.** Knocked into the road is dead.
- **The end of the tutorial.** He falls like a body and hits the pavement like one.
- **Icon.** New one for the home screen.

### Phase 7: Look and Sound
**Question: would someone stop scrolling for this?**

- Choose final art from two or three real in-game tests: refined code art, pixel art or illustrated
- Final animation, music, sound and front page design

### Phase 8: Ready for Strangers
**Question: can someone who's never heard of it have a good first ten minutes?**

- Teaching through the first building, without walls of text
- Difficulty tuning from real play
- Colour-blind, reduced motion, text size, left-handed and assist options
- Performance on older phones, store packaging if you want it, final name and icon

## 16. What could go wrong

| Risk | What we do about it |
|---|---|
| Precise leaps are fiddly on a touchscreen | Phase 1 is mostly about this: slowed time, offset aim, gentle snapping to windows and ledges |
| Permanent death makes people play too safely | The measures in section 2. If they aren't enough, add one second chance per act |
| Alternate routes turn out to be noise, as they first did in Gunpoint | One clear expected way in, and a different price on every alternative. We prove it by hand in Phase 2 before generating anything |
| Generated buildings feel samey or unfair | Hand-made rooms, the checker, and a phase of its own |
| Too much information on a small screen | Show detail only near you or when aiming. Test at real phone size |
| One power combination beats everything | Buildings and enemies that counter it in Act 3. Fun first, balance second |
| Being good is simply the best choice | Every reputation has real costs. We compare win rates by style |
| It grows forever | Phases 1 to 5 are the game. Phase 6 onwards is optional extra |

## 17. Decisions

**Settled:** landscape; one wound, then death; time slows to a crawl while aiming, without limit; working title Collateral.

**Still open** (the default stands unless you say otherwise):

1. **How bloody?** *Default: stylised, with dark silhouettes and little gore.* Brutality shown through impact and sound.
2. **Tone?** *Default: serious danger, dry humour,* mostly in the papers and what guards say.
3. **Hero?** *Default: one masked figure you can recolour,* with other heroes later.

Collateral has not been checked for existing use. That needs doing before any store release.

## Sources

**Read in full**
- [Level Design Is Hard, Choice Is Weird, Tom Francis](https://www.pentadact.com/2011-11-20-gunpoint-is-delayed-level-design-is-hard-choice-is-weird/): alternate routes, choice, play style incentives
- [Tiny Design, Tom Francis](https://www.pentadact.com/2015-06-05-tiny-design/): the self-adjusting jump
- [Gunpoint: The Mechanic, Tom Francis](https://www.pentadact.com/2011-01-10-gunpoint-the-mechanic/): Crosslink, replays, what makes play exciting
- [The Gunpoint review, Kotaku](https://kotaku.com/gunpoint-the-kotaku-review-511051656)
- [Gunpoint, Wikipedia](https://en.wikipedia.org/wiki/Gunpoint_(video_game))
- [Mark of the Ninja's five stealth design rules, Game Developer](https://www.gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules)

**Search summaries only**
- [Invisible, Inc. programmer on procedurally generated stages, Shacknews](https://shacknews.com/article/89531/invisible-inc-programmer-discusses-design-stealth-and-procedurally-generated-stages)
- [Invisible, Inc.: adjusting difficulty for procedural generation, Shacknews](https://www.shacknews.com/article/82772/invisible-inc-adjusting-difficulty-for-procedural-generation)

The one detail that comes from my general knowledge of Gunpoint is that a pounced guard is pinned under you.
