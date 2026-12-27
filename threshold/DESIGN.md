# Threshold: game design document

*Working title. 27 December 2026. A personal project: a phone game, played on an iPhone in Safari.*

Threshold is a top-down fantasy roguelike. You take a party of classic fantasy heroes down into a dungeon. Each floor is harder, and you get stronger as you go. You plan every move while the game is paused, press Go, watch it play out, then plan again.

## 1. How to use this document

This is the brief for a Claude Code project. The game lives in its own folder, `threshold/`, in a repository shared with other games. Save this file there as `threshold/DESIGN.md`.

### Branch rule: everything goes to `gh-pages`

**This repository holds several games. All work is pushed to the `gh-pages` branch, inside `threshold/`.** `main` is not used for anything.

- Start from the latest `gh-pages` and push back to `gh-pages`, both source code and playable builds.
- **Change nothing outside `threshold/`.** The other folders and the files at the top level belong to other games.
- **Never force-push, reset or clear `gh-pages`.** That would delete the other games.
- "Push it", "deploy it" and "let me test it" all mean: export the build and push it to `gh-pages`.
- If the push is refused, stop and say so. Do not push to `main` or any other branch instead.
- Work is not ready to test until the new build number is live on the test page. Section 13 has the steps.

### Rules for Claude Code

1. **Stay on script.** Build what this document describes. If you have an idea for a feature that isn't here, don't build it. Add one line to `IDEAS.md` and carry on.
2. Build one phase at a time, in the order in section 14.
3. At the start of a phase, write a short plan in `PLAN.md`, then start building. No approval is needed.
4. At the end of a phase, push the build to `gh-pages`, say what to try, and stop so it can be played.
5. Every number here is a starting value. Put it in `data/tuning.json`, never in code.
6. Where a detail is missing, choose the simplest option and note it in `DECISIONS.md`.

### First prompt to paste

```text
Read threshold/DESIGN.md in full. We are starting Phase 1.
Write PLAN.md, then build it.
Work only inside threshold/ and push to gh-pages. Never use main.
Other games share this repository, so leave their files alone.
Do not add features that are not in DESIGN.md.
Stop when Phase 1 is ready for me to try on my iPhone.
```

## 2. The game

**The core.** You see the dungeon from above, with fog of war hiding what's in each room. You decide in detail what each hero does: where they walk, which way they look, who opens the door, how they sweep the room, who casts what and when. It is easy to die. Done right, it feels like a smooth military operation, carried out by a wizard, a knight, a rogue and a cleric.

### Pillars

When two ideas conflict, the higher one wins.

1. **The plan is the game.** The fun is deciding the next move in detail and watching it work.
2. **Magic makes chaos.** Spells and surfaces combine in ways that can save you or ruin you.
3. **Builds get crazy.** Random loot stacks into combinations you didn't see coming.
4. **Death matters.** You get attached to a team, and when someone dies they are gone.
5. **It works on a phone.** If it's awkward with a thumb, it changes.

### Tone

Bright, colourful, classic fantasy. Think wizards in pointy hats, grumpy knights and goblins who are far too confident. The humour comes from **characters with big personalities**, not from jokes about the game or a wisecracking narrator. Keep it light. When somebody dies, the jokes stop.

## 3. What we take from each inspiration

| Source | What we take |
|---|---|
| Door Kickers | The core gameplay: plan in detail, breach, sweep, pause, adjust. Fog of war. High lethality |
| Divinity: Original Sin | Elements and surfaces that react with each other, and the chaos that follows |
| XCOM | Building up a team, getting attached to it, and permadeath |
| Dungeon Crawler Carl | Loot: random pulls between fights that stack into wild builds. Not its sense of humour |

### Notes on Door Kickers

This is the model for how the game plays, so these details matter:

- The player draws a path for each trooper, then adds facing directions and actions along it. [Everything else in the interface comes from the path](https://gamingtrend.com/feature/interviews/humble-mumble-killhouse-games-talks-door-kickers).
- The [building layout is visible from the start](https://www.pcgamer.com/door-kickers-review/), like a blueprint. Fog hides the enemies inside. Knowing the walls but not the threats is what makes planning possible.
- Players can [switch between planning and running at any time](https://en.wikipedia.org/wiki/Door_Kickers).
- Troopers can be told to hold until an area is clear, or until one of [four go orders](https://en.wikipedia.org/wiki/Door_Kickers) is given. That is how two teams breach two doors together.
- Troopers attack automatically when an enemy enters their sight cone. Your job is to have them facing the right way at the right moment.
- Door Kickers on iPhone has had [complaints about its controls](https://apps.apple.com/se/app/door-kickers/id975683986). Drawing plans by touch is the main thing to get right early.

### Notes on Divinity

The reactions people remember are simple: [oil ignites, poison explodes, water freezes or carries electricity, fire on water makes steam](https://www.gamepressure.com/originalsinii/environmental-effects-and-combinations/zea274). We use a small set of these and make each one matter.

## 4. A run

A run is ten floors. Expect 10 to 15 minutes a floor, played in short sittings.

**On each floor**

1. Look at the map and pick a door.
2. Listen, peek or scout to learn what you can.
3. Plan the breach.
4. Press Go. Watch, pause, adjust, repeat until the room is clear.
5. Open the loot box and give what's inside to a hero.
6. Choose the next door, or take the stairs.

**Between floors**, the party makes camp. Everyone heals, heroes level up, and dead heroes are replaced.

| Floors | Area | What's new |
|---|---|---|
| 1 to 3 | Goblin Warren | Wooden doors, tight rooms, lots of noise. Boss: the Goblin King |
| 4 to 6 | Flooded Crypt | Skeletons, ghosts, water everywhere. Boss: the Skeleton King |
| 7 to 9 | Fire Caverns | Imps, golems, oil and lava. |
| 10 | The Dragon's Lair | The dragon |

The run ends when the dragon is dead or the whole party is. Nothing carries over to the next run.

## 5. Planning and running

### The loop

**Plan while paused. Press Go. Pause. Plan again.** All the thinking happens while time is stopped.

- **Tap Go** to run the plan. It keeps running until you pause, something important happens, or the plan is finished.
- **Tap the map** to pause. There is no limit on pausing.

The game pauses by itself when:

- A new enemy comes into view.
- A hero is hit or catches fire.
- An enemy starts a big attack or spell.
- Every hero has finished, or is waiting for a signal.

### Orders

Drag from a hero to draw a path. Tap the path to add a waypoint. Each waypoint can have:

| Setting | Options |
|---|---|
| Movement | Creep, walk or run |
| Facing | Along the path, or a chosen direction |
| Action | Use a door, an ability or an item |
| Wait | A number of seconds, until clear, or for a signal |

| Movement | Speed | Noise radius | Notes |
|---|---|---|---|
| Creep | 1.2 m/s | 1 m | Harder to notice |
| Walk | 2.5 m/s | 4 m | Can attack on the move |
| Run | 4.5 m/s | 8 m | Can't attack while running |

**Signals.** There are three: Sun, Moon and Star. Any number of waypoints can wait for the same signal. Tap it once and everyone waiting moves together.

**Attacking.** Heroes attack enemies in their sight cone automatically, or can be told to hold until a signal. They never wander off or change their route by themselves.

### Sweep presets

Drawing four full routes for every room would be slow on a phone, so presets give a starting plan to edit:

1. Tap a door and choose **Stack up**. Heroes line up either side of it.
2. Choose a sweep:
    - **Split:** heroes peel off left and right along the near wall.
    - **Cross:** each hero crosses to the far side of the doorway.
    - **Hold:** cover the room from outside.
    - **Two doors:** half the party takes each door, on one signal.
3. The game draws normal paths, and every part of them can be changed.

### Plan preview

While paused, a slider moves ghost copies of the heroes along their paths, so you can check that both doors open at the same moment. It only uses what the party knows, and never gives away a hidden enemy.

### Rules while time is running

Everyone moves at once while the plan runs, so these keep it fair:

- **No dice rolls.** An attack with a clear line, in range, always hits. The uncertainty comes from the fog.
- **Same plan, same result.** The game is fully predictable underneath.
- **Big attacks are shown before they land,** as a shape on the floor.
- **When a hero dies, the game says what killed them,** in one line.

## 6. Sight, sound and doors

**Sight.** Each hero sees a 110 degree cone, 9 m long, plus 1.5 m all round. The party shares what it sees. Walls and doors are always visible on the map. Enemies are hidden until seen, and leave a fading marker when they drop out of view. Smoke and steam block sight.

**Sound.** Noise has a radius. Walls block it and closed doors halve it. Enemies who hear something come to look, and alerted enemies call others. Show the noise radius while planning.

| Door action | Time | Noise | Result |
|---|---|---|---|
| Listen | 2.0 s | None | Rough positions of enemies within 5 m of the door |
| Peek | 0.4 s or more | 1 m | A narrow look inside. Enemies facing the door notice after 0.6 s |
| Open quietly | 1.2 s | 2 m | Enemies notice only when they see someone |
| Kick | 0.4 s | 12 m | Wooden doors only. Surprises the room and stuns anyone right behind it for 1 s |
| Blast | 1.5 s to set, then on a signal | 20 m | Destroys the door, 2 damage just behind it, longer surprise |
| Pick lock | 4.0 s | 2 m | Opens locked doors. Rogue only |

### Who strikes first

This is what makes a breach work or fail:

- An alert enemy attacks 0.5 s after a hero comes into view.
- **Surprise** adds 0.6 s for a kick or quiet entry, and 1.0 s for a blast.
- A hero already facing an enemy attacks after 0.3 s. A hero facing the wrong way has to turn first.

A well-planned entry clears the room before it can react. A sloppy one gets people killed.

## 7. Health and death

Health is low and shown as pips, so every hit matters.

- At 0 health, a hero is **dead**. Not knocked out, not saved by a friend. Dead.
- Two goblin archers with a clear shot kill a wizard in one volley.
- Friendly fire is on. Your own fireball doesn't care who is standing in it.
- Armour absorbs damage first and comes back after each fight. Health only comes back through healing or at camp.

**Ability uses.** Abilities refill either after each **fight** or each **floor**. There are no cooldown timers, so nobody stands around waiting. A fight is over when no enemy on the floor is alert, which means noise can chain one fight into the next without a refill.

## 8. Classes

Classic fantasy classes, each with a clear job in a breach. Build the first four in Phase 3 and the rest in Phase 7.

| Class | Job | Starting abilities | Weakness |
|---|---|---|---|
| Knight | First through the door | **Shield Wall:** blocks everything from the front while standing still. **Shield Bash** (fight): knocks an enemy back 3 m | Slow, exposed from behind |
| Rogue | Scouting, locks, backstabs | **Sneak** (fight): unseen for 3 s while creeping. **Oil Flask** (2 per floor): 2 m puddle of oil | Falls apart in a fair fight |
| Wizard | Big magic | **Fireball** (fight): 3 damage in 2 m and sets it alight. **Lightning Bolt** (fight): shocks everything in a line | Very fragile |
| Cleric | Keeps everyone alive | **Heal** (4 per floor): restores 3 health. **Holy Water** (fight): 2 m splash of water, does 2 damage to undead | Little damage |
| Barbarian | Makes his own door | **Smash** (2 per floor): straight through a thin wall. **Roar** (fight): nearby enemies turn to face him | Extremely loud |
| Ranger | Holds long corridors | **Overwatch:** shoots the first enemy to enter a line. **Frost Arrow** (fight): ice where it lands | Poor in tight rooms |
| Druid | Poison, wind and roots | **Spores** (fight): 3 m cloud of poison gas. **Gust** (fight): pushes clouds and people 3 m | Slow to deal damage |
| Bard | Noise, used on purpose | **Lure** (fight): makes a sound somewhere else. **Power Chord** (fight): stuns everyone within 3 m for 1 s, friends too | Needs a team around him |

| Starting stats | Health | Armour | Basic attack |
|---|---|---|---|
| Knight | 8 | 3, front only | Sword, 2 damage |
| Rogue | 5 | 0 | Daggers, 2 damage, 4 from behind or if unnoticed |
| Wizard | 4 | 0 | Magic bolt, 1 damage, 7 m |
| Cleric | 6 | 1 | Mace, 1 damage |

The starting classes combine naturally: the Rogue's oil and the Wizard's fire, or the Cleric's water and the Wizard's lightning.

## 9. Elements and surfaces

Each half-metre of floor can hold one surface and one cloud.

| Name | Effect | Lasts |
|---|---|---|
| Water | Makes you Wet | Until changed |
| Oil | Half speed, makes you Oily | Until changed |
| Ice | You slide to the end of your current line | 12 s |
| Fire | 1 damage per second, burns wooden doors in 4 s | 6 s |
| Poison puddle | Poisons you: 1 damage every 2 s for 6 s | 15 s |
| Poison gas (cloud) | Poisons you while you're in it | 10 s |
| Steam (cloud) | Blocks sight | 6 s |
| Smoke (cloud) | Blocks sight | 8 s |

### Reactions

The element in the column hits what's already there.

| Already there | Fire | Frost | Lightning | Water | Wind |
|---|---|---|---|---|---|
| Water | Steam | Ice | Electrified for 3 s, stuns for 1.5 s | Nothing | Nothing |
| Oil | Burns and spreads | Nothing | Burns and spreads | Oil spreads 1 m | Nothing |
| Ice | Water | Lasts longer | Nothing | Ice spreads 1 m | Nothing |
| Fire | Lasts longer | Goes out | Nothing | Goes out, makes steam | Spreads 2 m |
| Poison puddle | Explodes | Nothing | Nothing | Washed away | Poison gas |
| Poison gas | Explodes | Becomes a puddle | Explodes | Washed away | Pushed 3 m |
| Steam | Nothing | Water | Electrified for 3 s, stuns inside | Nothing | Pushed 3 m |
| Smoke | Nothing | Nothing | Nothing | Cleared | Pushed 3 m |

- Explosions do 3 damage within 2 m and leave smoke.
- Oily units catch fire. Wet units don't burn, but are stunned twice as long by lightning.
- Frost freezes Wet units solid for 3 s. Dry units are slowed, and freeze if hit by frost again.
- When targeting a spell, show the area and any friends in it. Show the first reaction, but not the whole chain. A little surprise is the point.
- Chains play out in visible steps, so you can follow the disaster.

## 10. Loot and builds

This is where the run gets wild. **Every fight won drops one loot box. Open it and you get one random thing.** You can't choose what comes out, only who gets it.

- A normal box holds one card. A boss box holds three.
- Nine floors of 4 to 6 fights gives around 50 pulls in a run, or about 12 per hero.
- Cards are common, rare or epic, with better odds deeper down.
- A duplicate makes the first copy stronger.

| Type | What it is | Limit per hero |
|---|---|---|
| Ability | Something new to do | Four on the bar. Swap freely between fights |
| Passive | Always on | **No limit. They stack** |
| Gear | A weapon or something worn | One of each |

### How cards work

Every card is data: when something happens, check a condition, then do something. Class abilities and monster powers use the same system, so everything can interact with everything.

```json
{
  "id": "hot_feet",
  "name": "Hot Feet",
  "type": "passive",
  "rarity": "common",
  "text": "Running leaves a trail of fire.",
  "hooks": [{
    "on": "unit_changed_cell",
    "if": { "unit": "self", "movement": "run" },
    "do": [{ "op": "place_surface", "surface": "fire",
             "at": "previous_cell", "seconds": 3 }]
  }]
}
```

Broken combinations are welcome, endless loops are not. Stop any chain after 20 linked triggers.

### First 24 cards

| Card | Type | Effect |
|---|---|---|
| Blink | Ability | Teleport up to 4 m to somewhere you can see |
| Trade Places | Ability | Swap with anyone you can see, friend or enemy |
| Chain Lightning | Ability | Hits one target and jumps to three more. Wet targets don't count towards the three |
| Grease Bomb | Ability | 3 m of oil |
| Frost Nova | Ability | Frost in 3 m around you |
| Whirlwind | Ability | Wind in every direction, 3 m |
| Toad Hex | Ability | Turns an enemy into a toad for 4 s |
| Emergency Chicken | Ability | Releases a chicken. Goblins can't help chasing it |
| Hot Feet | Passive | Running leaves a trail of fire |
| Fireproof | Passive | Fire doesn't hurt you |
| Leaky Flask | Passive | When you're hit, you spill oil |
| Lightning Rod | Passive | Lightning doesn't hurt you. It jumps to the nearest enemy |
| Poison Drinker | Passive | Poison heals you |
| Shatter | Passive | Your hits kill frozen enemies outright and leave ice |
| Fog Eyes | Passive | You see through smoke and steam |
| Heavy Boots | Passive | Doors you kick send a gust of wind into the room |
| Spellkick | Passive | Once per fight, kicking a door casts your last spell through it for free |
| Echo | Passive | Once per fight, your signalled action, and everything it sets off, happens twice |
| Patient Shot | Passive | Each second standing still adds 1 damage to your next shot, up to 3 |
| Bigger Boom | Passive | Explosions you cause are 1 m wider and do 1 more damage |
| Glass Cannon | Passive | Double damage. Your maximum health is 2 |
| Bouncing Bow | Gear | Shots bounce off one wall |
| Soggy Cloak | Gear | You are always Wet |
| A Door | Gear | It's a door. Carry it as a shield |

### Combos to look forward to

- **Leaky Flask + Fireproof + Hot Feet:** a hero who spills oil, sets it alight and doesn't mind at all.
- **Soggy Cloak + Lightning Rod + a friendly Wizard:** throw lightning at your own Knight and watch it jump to the enemy.
- **Spellkick + Echo + Fireball:** one kick, two free fireballs.
- **Heavy Boots + Poison Drinker + a poison puddle:** fill the room with gas, then stroll in and heal.
- **Soggy enemies + Frost Nova + Shatter:** freeze the room, then break it.
- **Glass Cannon + Fog Eyes + steam:** a hero nobody can see, who kills anything, and mustn't be touched.

## 11. Your team

The party is four heroes. You build them up over a run, and you can lose them for good.

### Getting attached

- **Every hero is somebody.** Each has a name, a face, a class and a big personality. You can rename and recolour them.
- **They level up.** After every second floor, survivors gain a level and you choose one of two class upgrades.
- **They become your build.** The loot you give someone makes them unlike any other hero you'll have.

### Personalities

Each hero gets one personality. It affects what they say, not how strong they are.

| Personality | In a word | Sounds like |
|---|---|---|
| Show-off | Loves an audience | "I hope somebody saw that." |
| Worrier | Expects the worst | "It's quiet. I hate quiet." |
| Grump | Too old for this | "Another door. Wonderful." |
| Know-it-all | Has read about this | "Actually, that's a lesser goblin." |
| Sunshine | Relentlessly positive | "Nobody's on fire! Great start!" |
| Hothead | Wants to kick it | "We could just kick it." |

Lines are short and appear as speech bubbles at natural moments: stacking up, a clean room, a near miss, a good pull, a friend's death. No more than one or two per fight, and no repeats until the list runs out.

### Losing someone

- Death is permanent and saves immediately. There is no undo and no going back to an earlier save.
- **Everything goes with them:** their level, their loot, their build.
- The music drops out and the others react in character. Even the Show-off has nothing clever to say.
- The rest of the party finishes the floor one hero short.

### Replacing them

At camp, choose one of three recruits. They come one level behind and carrying a single random card. They're useful, but they aren't who you lost.

## 12. Monsters

Familiar fantasy monsters, each asking a different question.

| Monster | Floors | Health | What it does |
|---|---|---|---|
| Goblin | 1 to 5 | 3 | Rushes you, usually with friends |
| Goblin archer | 1 to 5 | 2 | Covers long lines. Takes 0.7 s to draw |
| Goblin drummer | 1 to 5 | 2 | Wakes the floor if not stopped within 2 s |
| Wolf | 2 to 6 | 2 | Fast, and hears twice as far |
| Orc | 3 to 7 | 5 | Carries a shield. Get behind it |
| Skeleton | 4 to 8 | 3 | Gets up again after 6 s unless smashed or burned |
| Ghost | 4 to 8 | 3 | Walks through walls |
| Slime | 4 to 9 | 6 | Leaves poison and splits when cut |
| Mimic | 5 to 9 | 6 | Pretends to be a loot box, or a door |
| Fire imp | 7 to 10 | 2 | Throws fire. Explodes when killed |
| Golem | 7 to 10 | 8 | Slow, fireproof, leaks oil when damaged |
| Ogre | 6 to 10 | 12 | Walks straight through thin walls |

**Behaviour.** Monsters are unaware, suspicious, alert or searching, shown by an icon. They only know what they have seen or heard.

**Bosses**

- **Goblin King (floor 3).** A throne room with five doors. He sends goblins round behind you through any you leave open.
- **Skeleton King (floor 6).** Skeletons keep rising until three bone piles in separate rooms are destroyed, so the party has to split up.
- **The Dragon (floor 10).** Its fire breath fills half the lair, but it can't turn quickly. Keep moving, use cover, and don't stand in the oil.

## 13. Phone interface and technical design

### Screen

Start in **portrait**. Try landscape in Phase 1 and keep whichever feels better.

```text
+------------------------------+
| Floor 3                [map] |
|                              |
|                              |
|         the dungeon          |
|      (draw, pan, zoom)       |
|                              |
|                              |
| [undo]                       |
|------------------------------|
| preview slider               |
| [Sun]   [Moon]   [Star]      |
| (hero)(hero)(hero)(hero)     |
| [abilities]          [ GO ]  |
+------------------------------+
```

| Gesture | Result |
|---|---|
| Drag from a hero | Draw a path |
| Drag on empty floor | Pan |
| Pinch | Zoom |
| Tap a path | Add a waypoint |
| Drag a waypoint | Move it |
| Drag a waypoint's outer handle | Set facing |
| Tap a waypoint | Options in the bottom panel |
| Tap a door | Door actions and sweep presets |
| Tap a hero | Select them and fade the other paths |
| Hold on anything | Explain it |

- Touch targets are at least 44 points across.
- Show a magnified view above the finger while drawing, so it never hides the target.
- Paths snap to doorways and avoid walls.
- Only the selected hero's path can be edited, so overlapping paths don't get in the way.
- Undo works on every planning step until Go is pressed.
- Save whenever the game pauses or closes, and come back to exactly the same moment.

### Look and sound

Bright colours, chunky shapes and heroes you can recognise by outline at a small size. Spells and surfaces are the most vivid things on screen, and each surface has its own pattern as well as its own colour. Use plain shapes until Phase 8.

### Technology

| Area | Choice | Why |
|---|---|---|
| Engine | Godot 4.8 ([current stable version](https://godotengine.org/news/release)) | Free, good at 2D, text files Claude Code can edit |
| Language | GDScript with static types | [C# projects can't be exported to the web](https://docs.godotengine.org/en/4.8/tutorials/export/exporting_for_web.html) |
| Renderer | Compatibility | [The only one that works on the web](https://docs.godotengine.org/en/4.8/tutorials/export/exporting_for_web.html) |
| Data | JSON files | Easy to edit and check |

**Keep the game rules separate from the screen.** This is the one structural rule that matters.

```text
touch input -> commands -> GAME RULES -> events -> drawing and sound
                               |
                               +-> save
```

- The rules are plain GDScript classes with no scene nodes, so they can be tested without a window.
- They advance in fixed steps of 50 ms. The drawing smooths between steps.
- Positions are whole numbers in millimetres, so the same plan always gives the same result.
- Random numbers are used for dungeon layout and loot, never in combat.

### Folders

The playable build sits at the top of `threshold/`, along with `DESIGN.md`, `PLAN.md`, `DECISIONS.md`, `IDEAS.md` and `CLAUDE.md`. The Godot project sits in `threshold/src/`:

```text
sim/      game rules: units, orders, doors, sight, sound, surfaces, cards
gen/      dungeon generation
data/     tuning, classes, cards, monsters, reactions, rooms, lines
view/     drawing, effects, sound
ui/       planning, panels, camp
tests/    automated tests
tools/    setup and deploy scripts
```

If the repository already has a `CLAUDE.md` at the top level, leave it unchanged.

### Running Godot in the cloud

Claude Code runs in the cloud, where Godot isn't installed by default. Godot's editor window isn't needed: importing, testing and exporting all work from the command line. Save this as `threshold/src/tools/setup.sh`, and run it whenever the `godot` command is missing. It takes about a minute.

```bash
#!/bin/bash
# Installs Godot 4.8 and its web export templates. Safe to run twice.
set -e
V=4.8
command -v godot >/dev/null && exit 0
URL=https://github.com/godotengine/godot/releases/download/$V-stable
T=$HOME/.local/share/godot/export_templates/$V.stable
W=$(mktemp -d); cd "$W"
curl -fsSL -o g.zip "$URL/Godot_v$V-stable_linux.x86_64.zip" &
curl -fsSL -o t.zip "$URL/Godot_v$V-stable_export_templates.tpz"
wait
unzip -q g.zip && install -m 755 "Godot_v$V-stable_linux.x86_64" /usr/local/bin/godot
mkdir -p "$T"
unzip -q -o -j t.zip 'templates/web_nothreads_*' templates/version.txt -d "$T"
cd / && rm -rf "$W"
godot --headless --version
```

- Run tests with `godot --headless --path . --script <test file>`.
- Run `godot --headless --path . --import` once in a fresh copy of the project before exporting.
- Export with `godot --headless --path . --export-release "Web" <output>/index.html`.
- Write scenes and scripts as text files. Keep scenes simple and create most things in code.
- Add `.godot/` to `threshold/src/.gitignore`.

### Getting it onto the iPhone

The game is played in Safari through the repository's existing GitHub Pages site, at the usual address followed by `/threshold/`. Write this once as `threshold/src/tools/deploy.sh` and always use it:

1. Run all tests. Stop if any fail.
2. Pull the latest `gh-pages`, since another game may have changed.
3. Give the build a new number. Show it in the corner of the game and write it to `threshold/version.txt`.
4. Export the web build into `threshold/`, with `index.html` at the top of that folder.
5. Open the build in a headless browser at iPhone size and take a screenshot. Stop if it's blank or shows errors.
6. Check the list of changed files. **If any is outside `threshold/`, stop.**
7. Commit, then make a normal push to `origin gh-pages`. Never force it.
8. Load `threshold/version.txt` from the live site until it shows the new number.
9. Say the build number, the address and what to try.

**Web build notes**

- Leave **Thread Support off**. [Single-threaded builds work well on iOS](https://docs.godotengine.org/en/4.8/tutorials/export/exporting_for_web.html).
- Leave **Progressive Web App off**, because its offline storage can keep showing an old build.
- Sound only starts after the first tap.
- Games on the same site address share browser storage, so give this one its own named save folder.

### Starting CLAUDE.md

```text
# Threshold
Read DESIGN.md before any task. Current phase: 1.

## BRANCH: READ THIS BEFORE EVERY PUSH
- Everything goes to gh-pages. main is not used.
- This repo holds other games. Change nothing outside threshold/.
- NEVER force-push, reset or clear gh-pages.
- "Push it" or "let me test it" means: run src/tools/deploy.sh.
- If the push is refused, stop and tell me.
- Not done until the live version.txt shows the new build number.

## GODOT
- If godot is missing, run src/tools/setup.sh. There is no editor window.

## RULES
- Do not add features that are not in DESIGN.md. Put ideas in IDEAS.md.
- Work only on the current phase. No approval needed during it.
- At the end of a phase, deploy and stop so I can play it.
- sim/ must not use anything from view/ or ui/.
- No numbers in code. Use data/tuning.json.
- Test every rule in sim/. Run all tests before deploying.
- No randomness in combat.
- Tone: bright, classic fantasy, big personalities, light humour.
```

## 14. Development phases

Each phase answers one question. **Move on when the answer is yes, after playing it on your phone.**

| Phase | Name | The question |
|---|---|---|
| 1 | Setup and drawing plans | Does planning feel good by touch? |
| 2 | The breach | Is clearing one room fun, with no magic? |
| 3 | Classes and elements | Does magic add good chaos? |
| 4 | One floor | Does a whole dungeon floor work? |
| 5 | Loot and builds | Do runs get crazy in different ways? |
| 6 | The team | Does losing someone feel bad? |
| 7 | The full dungeon | Are all ten floors worth playing? |
| 8 | Polish | Does it look, sound and feel right? |

### Phase 1: Setup and drawing plans

**Set up:** the `threshold/` folder, the Godot project, the separate rules layer, automated tests and the deploy script.

**Then build:** one handmade map with rooms and doors. Four heroes as plain shapes. Paths, waypoints, facing, movement speeds, waits, signals, sight cones, fog of war, Go, pause, undo and the preview slider.

**Not yet:** enemies or combat.

**Claude Code checks**

- [ ] One command runs all the tests.
- [ ] The deploy script updates `gh-pages`, and stops if a file outside `threshold/` has changed.
- [ ] The preview matches what really happens, for 200 random plans.
- [ ] Paths never go through walls.
- [ ] Every planning step can be undone.

**You check**

- [ ] You can plan two pairs going through two doors at the same moment, without fighting the controls.
- [ ] Doing it feels satisfying, even with nothing to fight.
- [ ] You've chosen portrait or landscape.

**Move on when** drawing a plan feels natural. **If it doesn't,** fix it here. Everything else is built on it.

### Phase 2: The breach

**Build:** door actions, noise, enemy awareness, reaction times, surprise, attacks, health, death, automatic pauses and sweep presets. Goblins, archers and orcs. Two melee heroes and two ranged ones, with no abilities. Eight handmade rooms with instant restart, for testing only.

**Not yet:** magic, classes, loot.

**Claude Code checks**

- [ ] A good scripted plan clears each room with nobody lost.
- [ ] Running in with no plan loses most of the time.
- [ ] Every sweep preset produces normal, editable paths.

**You check**

- [ ] A good plan feels like a smooth military operation.
- [ ] A bad one gets people killed, and you know why.
- [ ] You keep replaying rooms to do them more cleanly.

**Move on when** one room with plain shapes is properly fun. **This is the most important phase.** If it isn't fun yet, adjust reaction times first, then the rooms. More content won't fix it.

### Phase 3: Classes and elements

**Build:** Knight, Rogue, Wizard and Cleric. All the surfaces, clouds and reactions. Friendly fire. The card system that abilities run on. Eight more test rooms with water, oil and poison in them.

**Not yet:** loot, other classes.

**Claude Code checks**

- [ ] Every cell of the reaction table has a passing test.
- [ ] Chain reactions always end.
- [ ] It runs smoothly on an iPhone with a room full of fire.

**You check**

- [ ] You've set off a combination you didn't plan, and it was funny or brilliant.
- [ ] Each class changes how you take a room.
- [ ] Planning still matters more than throwing fire at everything.

**Move on when** magic makes plans more interesting and the chaos is still followable.

### Phase 4: One floor

**Build:** a floor generator that joins handmade rooms together, with 20 rooms to start. Sound travelling between rooms, abilities refilling after fights, drummers and wolves, stairs, saving and resuming.

**Rules for every floor:** 4 to 6 fights, most rooms with two or more ways in, everything reachable with any party, and no room too big for the screen.

**Claude Code checks**

- [ ] 1,000 generated floors all follow the rules.
- [ ] Closing the game at any moment brings you back to the same place.

**You check**

- [ ] A floor takes about 10 to 15 minutes.
- [ ] Two floors in a row feel different.
- [ ] Making too much noise has got you into trouble.

**Move on when** you finish a floor and want to do another.

### Phase 5: Loot and builds

**Build:** loot boxes, the first 24 cards, giving cards to heroes, swapping abilities, floors 1 to 3 and the Goblin King.

**Claude Code checks**

- [ ] Every combo in section 10 has a passing test.
- [ ] Every pair of cards works together without errors or endless loops.

**You check**

- [ ] Opening a box is exciting.
- [ ] Who gets it is a real decision.
- [ ] Two runs have ended up with very different teams.
- [ ] You've found a combination that made you say "wait, that works?"

**Move on when** you start another run just to see what you get.

### Phase 6: The team

**Build:** names, faces, colours, personalities and their lines, levels and class upgrades, camp, permanent death and recruits.

**Claude Code checks**

- [ ] A death can't be undone by closing the game.
- [ ] Lines don't repeat until the list runs out.

**You check**

- [ ] You have a favourite.
- [ ] Losing them feels bad.
- [ ] You carry on with the run anyway.
- [ ] The lines make you smile and don't get annoying.

**Move on when** you've changed a plan to protect someone you like.

### Phase 7: The full dungeon

**Build,** playing after each step:

1. Floors 4 to 6, their monsters and the Skeleton King.
2. Barbarian and Ranger.
3. Floors 7 to 9 and their monsters.
4. Druid and Bard.
5. The Dragon.
6. More cards, up to about 70, and more rooms, up to about 50.

**Claude Code checks**

- [ ] Thousands of generated floors pass at every depth.
- [ ] Every pair of cards still works.

**You check**

- [ ] Each area makes you play differently.
- [ ] Later floors are harder, and your team is much stronger.
- [ ] You've beaten the dragon at least once, and it wasn't easy.

**Move on when** you still find new combinations after ten runs.

### Phase 8: Polish

**Build:** the real art, animation, sound and music, a gentle introduction on floor 1, and performance fixes.

**You check**

- [ ] It looks bright and fun, and you can tell everything apart on a small screen.
- [ ] Doors, spells and hits sound great.
- [ ] A friend can pick it up and play without help.

**Finished when** you'd happily hand your phone to someone and say "try this".

## 15. Assumptions

These details weren't in the original idea. Any of them can change.

| Assumption | Why it's here |
|---|---|
| Party of four | Fits a phone screen, and allows two pairs for two doors |
| No dice rolls in combat | Suits a game about careful plans |
| Friendly fire is on | Adds to the chaos |
| One loot box after every fight, one random card each | Keeps pulls frequent and truly random |
| Ten floors, three areas and a dragon | A clear goal for a run |
| Nothing carries over between runs | Simplest version of a roguelike |

## Sources

- Door Kickers: [designer interview](https://gamingtrend.com/feature/interviews/humble-mumble-killhouse-games-talks-door-kickers), [PC Gamer review](https://www.pcgamer.com/door-kickers-review/), [Wikipedia](https://en.wikipedia.org/wiki/Door_Kickers), [App Store page](https://apps.apple.com/se/app/door-kickers/id975683986)
- Divinity: Original Sin 2: [surface combinations](https://www.gamepressure.com/originalsinii/environmental-effects-and-combinations/zea274)
- Claude Code: [cloud environments](https://code.claude.com/docs/en/cloud-environments.md)
- Godot: [releases](https://godotengine.org/news/release), [exporting for the web](https://docs.godotengine.org/en/4.8/tutorials/export/exporting_for_web.html)
