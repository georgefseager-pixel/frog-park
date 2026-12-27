# Decisions

Where DESIGN.md left something open, this is what was chosen. Any of it can change.

## Phase 1

**Drawing**

- **Dragging the end of a path draws more of it.** The design says dragging a waypoint moves it, and that is true for every waypoint except the last. Dragging back along the line rubs it out, but never past a waypoint that does something.
- **Dragging from a hero who already has a path starts the path again.** Undo brings the old one back.
- **A new end point is picked for you,** so you can set a wait or a direction straight away and then carry on drawing from it.
- **Crossing a wall with your finger finds the way round,** through the middle of a doorway. It avoids shut doors unless you draw through one, so nobody is sent into a room you haven't opened.
- **A second finger drops the drawing** and moves the map instead.
- Drawing near the edge of the screen slides the map.

**Orders**

- Movement and facing carry on along the path until another waypoint changes them. A thin outline on a button means "carried on from before", a filled one means "set here".
- Tapping a hero sets how they start: speed, direction and wait.
- "Look ahead" is the design's "along the path". Dragging the eye chooses a direction.
- Waits in seconds go 1, 2, 3, 5 as you tap.
- "Wait until clear" is left out until there are enemies to be clear of.
- When a path is finished, the next one starts at a walk, looking ahead.

**Running**

- Heroes open a shut door on their way through. It takes the 1.2 s of "open quietly". The other door actions are in Phase 2.
- Heroes can walk through each other.
- Tapping a signal while paused also sets time going.
- A signal only releases heroes who are already waiting. The number on the button shows how many are in place.
- The preview gives each signal as soon as everyone who will wait for it is there.
- Turning speed is 540 degrees a second.

**Screen**

- Turning the phone switches between portrait and landscape. Both work until one is chosen.
- Upright, the waypoint options take the slider's place, so the panel never covers the map. Sideways, both show.
- Fog has three levels: in view, looked at before, and never seen.
- A cell is half a metre. That is the one size written in code, because maps are drawn in cells.

**Other**

- Saving comes in Phase 4, as listed. The game already has its own named save folder.

# Phase 2

**Doors**

- One action for each waypoint. The order there is: wait, then act, then walk on.
- Tapping an action again steps through its choices (longer peek, next blast signal), then takes it off.
- Door actions belong to whoever is picked. With nobody picked: whoever is already going through that door, or whoever is closest.
- Picking locks moves to Phase 3 with the Rogue. No test room in this phase has a locked door.
- Listening marks roughly where a monster is, never exactly.
- A sweep opens its door with the last way of opening you picked, or a kick.

**Fighting**

- Health in this phase: swords 6, bows 4, goblin 3, archer 2, orc 5. Hits do 1 to 3. All of it is in `heroes.json` and `monsters.json`.
- Nobody attacks while running or opening a door.
- A monster shouts when it finishes reacting, and others who can hear come running. Killing it before that keeps the room quiet.
- Creeping heroes are noticed at 5 m, and beyond that only if they make a sound.
- An orc's shield drops while it is stunned or surprised.
- Things that happen within 0.6 s of each other give one pause, not several.
- With no plan left and monsters about, Go becomes "Hold here": everyone stands and fights for up to 2 s, or for as long as monsters are in view.
- The preview has no monsters in it, so it can't give away what you haven't seen.

**Testing only**

- The room name at the top left opens a list of rooms. "Again" restarts at once.
- Every room has a scripted plan that loses nobody (`tests/good_plans.gd`). Running or walking straight in goes wrong at least 13 times in 16.

# Phase 3

**Ground**

- "A 2 m puddle" is 2 m across. "Within 2 m" is 2 m from the middle.
- Water, oil, ice, poison and gas that a room starts with stay until something changes them.
- New surfaces replace old ones, except that pouring oil on a fire burns.
- Gas that touches a flame, or the square next to one, goes off. Poison puddles only go off when fire hits them.
- One explosion uses up the gas within 1 m, so a big cloud goes off in a handful of bangs. One chain of explosions hurts each person once.
- Clouds block sight, but you can still see 1.1 m. Arrows and spells fly through clouds.

**People**

- Fire on the floor hurts at once, then once a second. Only oily people catch fire, for 3 s after leaving it.
- Wet lasts 6 s, and standing in fire dries you four times faster. Oily lasts 8 s.
- A lightning bolt does 1 damage and stuns for 0.75 s. Electrified water or steam stuns everyone for 1.5 s, once.
- On ice you move fast along your line, can't attack, and don't stop until the next waypoint.
- Monsters won't step into fire, gas or electrified water unless they're already in it.
- Nobody's basic attack hits a friend. Spells hit everyone.
- Fire and poison ignore armour. The pause for being hurt by them comes once, when they start.

**Classes**

- The Knight's Shield Wall also stops arrows for anyone right behind him.
- The Rogue's 4 damage counts when the target isn't alert, or from more than 120 degrees off its front.
- Sneak sets the waypoint to Creep for you. Attacking ends it.
- Spells land at the first wall or shut door in the way, even if that's in your face.
- A heal that can't reach isn't used up.
- Monsters have the keys to locked doors. Blasting opens anything.
- The Rogue picks a lock if their path goes through a locked door. Anyone else stops there.

**Testing only**

- Rooms 9 to 16 have the four classes. Rooms 1 to 8 keep the plain party.
- `tests/bot.gd` is a simple player that wins every one of the new rooms. A room with 626 squares on fire costs about 1 ms a step on the build machine; it hasn't been timed on an iPhone.

# Phase 4

**Floors**

- Rooms are multiples of 3 m so any two can stand side by side. A floor is 12 to 21 m across and has 7 to 11 rooms.
- "Most rooms" with two ways in means at least 70% of them.
- "Everything reachable with any party" means without going through a locked door. Locked doors only appear where there is another way round.
- No room is bigger than 8.5 m across, so any room fits on the screen at a comfortable size.
- The start and the stairs are the two rooms with the most doors between them.
- Until there's a camp (Phase 6), going down heals everybody and brings the dead back.
- A run ends when everyone is dead. Floors after the third use the third's recipe for now.

**Monsters**

- A drummer starts as soon as it's alert, and drums again every 2 s. Any hit, stun or push makes it start over. It never attacks.
- The drum makes everyone on the floor run to where the drummer last saw you.
- A wolf treats every sound as twice as loud. It has 2 health, 2 damage and runs at 5.4 m/s.

**Running**

- The game also pauses when a fight ends and when a drummer starts.
- "Hold here" stops after 2 s unless a fight is going on.
- Tapping the stairs sends everybody there.

**Saving**

- The save is written after every change, every second while time runs, and when the page is hidden. It's about 4 kB.
- It lives in the browser's own storage under `threshold/run`, because that finishes writing even while the page is closing.
- Coming back always finds the game paused.
- Up to 12 steps of undo are kept.
- A test player (`tests/bot.gd`) with no patience clears about two floors in three on floors 1 and 2, and one in six on floor 3 with no loot.

# Phase 5

**Cards**

- "3 m of oil" for Grease Bomb means 3 m across. "In 3 m around you" for Frost Nova and Whirlwind means 3 m in every direction.
- Chain Lightning's jumps go to the nearest person, friend or enemy.
- Toads hop about, can't hurt anyone, and can be hit. A toad's drum doesn't count.
- A chicken can't be caught for its first 4 s. After that a goblin eats it, which takes 1.2 s. It clucks, and clucking is noise.
- Lightning Rod jumps to the nearest enemy you could see, within 9 m.
- Spellkick needs you to have cast something. It remembers between floors.
- Echo needs a signal, because the card says "your signalled action".
- Glass Cannon doubles everything they do, spells included.
- A Door blocks three hits from the front in each fight.
- Bouncing Bow is a weapon. Soggy Cloak and A Door are both worn, so you have to choose.
- Every card says what a duplicate adds. Most add a use, a second or a metre.

**Boxes**

- Nobody has to walk to a box. It opens from anywhere once the fight is over, because walking back for it wasn't a decision.
- What's in every box is settled when the floor is built, so closing the game can't change it.
- Odds on the first floor are 70% common, 25% rare and 5% epic. By the ninth they're 36, 39 and 25.
- A fifth ability goes in the bag. New gear throws away the old gear, and it says so before you choose.
- Going down with a box unopened is allowed, but "Open the box" shows first.

**The Goblin King**

- He's on floor 3 and the stairs are in his room, so there's no going round him.
- He has 16 health, wide swings, and calls two goblins every 7 s until he has called eight.
- They come out through any other open door and round behind you. With every other door shut they come straight at you.
- For now, beating floor 3 ends the run with a win.

**Testing only**

- With loot, the careless test player clears four in five first floors, half of the second floors and about one in five throne rooms.
- `?debug&seed=8` always gives the same run and `?debug&box` starts it with a box to open.

# Phase 6

- Four people with four different personalities start a run. There is no choosing the first party.
- "After every second floor" means after floors 2, 4, 6 and 8, so four upgrades at most.
- Upgrades mostly change numbers: health, armour, damage, speed, or an ability's uses, reach or strength.
- Recruits come in three different classes. A party can end up with two of the same class.
- A recruit's upgrades are chosen for them at random.
- "A near miss" is being hit and left on 1 health. "A clean room" is a fight nobody was hurt in. "A good pull" is a rare or epic card.
- Whoever has said least speaks next, so nobody hogs the talking.
- A death always gets a line, even if two have been said in that fight.
- Renaming uses the phone's own box to type in. Names are 14 letters at most.
- The practice rooms keep nameless heroes, and nobody mourns in them.
- Runs saved before this version get names when they are opened.

## Phase 7: the full dungeon

- **Floors 4 to 6** use their own rooms and stone colours. The Goblin King is still on floor 3.
- **Thin walls** are drawn with cracks from the start, so a Barbarian can plan round them. Only his Smash or an ogre opens one, and the hole stays.
- **Skeletons** leave bones and get up after 6 s. Walking over the bones smashes them, and so do maces, hammers, fire and explosions.
- **Mimics** look like a box or a door. An eye opens every few seconds if you watch. Tapping one springs it, and each guards a real box.
- **The Skeleton King** can't stay dead while a bone pile stands. When he goes for good, every skeleton he raised goes with him.
- **Slimes** split when cut, not when shot, burned or hit with something blunt.
- **A new party** is four different classes, with a Knight or a Barbarian among them.
- **Overwatch** needs no button. After a second standing still, a Ranger shoots whoever crosses the line ahead at once, for double damage.
- **Lure** can be aimed at places you can't see, because sound goes through walls.
- **Lava** stops feet, not eyes, arrows or spells. Pushing somebody in does 3 damage and they climb straight back out. It lights oil and gas beside it, and boils water into steam.
- **Fire imps** fizz for a second after they die, then go off. The circle shows how far.
- **Golems** leak oil when hit. Fire does nothing to them, but it does plenty to whoever is standing in the oil.
- **The Dragon** has 240 health. It breathes about every 4.5 s, after 1.8 s of drawing breath, and the red shape shows exactly where the fire will go. Pillars and a Knight's Shield Wall stop it.
- **Bosses** stay in their own rooms and shake off stuns three times as fast.
- **Beating the dragon** wins the run at once, whoever else is still about.
- **70 cards** in the boxes: the first 24 and 46 more. 50 rooms, some found only in one part of the dungeon.
- **Difficulty** was set with a test player that pauses often and dodges. It wins about 1 run in 12.

## Phase 8: polish without the art

- **No art yet.** Real art waits for George's approval. Everything is still drawn in code.
- **Sounds and tunes are made from plain maths** by `src/tools/make_sounds.py`, so there's nothing to license and no service involved. Run it again to change one. They were checked with a meter, not by ear.
- **Two tunes on every floor play together.** The drums are always running, silently, and fade up when a fight starts. Each part of the dungeon plays them at its own speed. The camp has a tune of its own, and a death stops the music.
- **You only hear what the party would know about.** A sound never gives away something you can't see.
- **Sound, Music and Hints** can be turned off in the menu behind the floor's name. The phone remembers.
- **On iPhone the silent switch** also silences the game.
- **Movement is only for show.** People hop as they walk, lunge when they hit and flinch when they're hurt. The rules never know. The screen doesn't shake if the phone is set to reduce motion.
- **The introduction** is eight hints on floor 1, one at a time, each only until you've done it once or seen it three times. Turning Hints on again starts them over, for a friend.
- **The number on a signal** counts people, not charges on doors.
- **Speed:** each frame works out what two heroes can see, taking turns, instead of all four.

## After George played build 11: one building, done properly

This replaces what DESIGN.md says wherever the two disagree. ISSUES.md says why. Nothing else is to be built until George has played it and said it's right.

- **One building** (`src/raid.tscn`, map made by `src/tools/make_gatehouse.py`). The old ten floors stay in the code, but nothing leads to them.
- **No signals.** People stop at shut doors by themselves and wait. The big button sends everybody in together.
- **One chest a building,** three cards in it, opened once every guard is down.
- **Sight decides fights.** Views are 90 degrees wide. Aim only builds while somebody is pointing at their target, and it's lost when the view breaks. Swinging round to aim is slower than looking about.
- **Hits settle it.** A goblin or an archer usually goes down in one, a hero who isn't in armour in one or two. From behind does more and goes round a shield.
- **Looking at a spot.** Tap somebody's line and an eye appears there. Drag it, and from that point on they watch that spot while they walk. Tap the place again to take it away. The eye at the end works the same way.
- **People act on what they can see themselves** while they have somewhere to go. Only somebody with nothing left to do turns to help a friend.
- **Bows and staffs stop to shoot,** then carry on. They don't stop for a raised shield, because standing there wouldn't help.
- **Guards hold their posts.** A noise turns them to the door it came from, and they go on watching it. Guards on their rounds go to look, and (since build 13) one goblin from each room that hears something loud. Goblins who have seen somebody run after them. Orcs never leave their room.
- **A door they aren't watching startles them,** for 0.9 s. One they are watching hardly does.
- **Peeking** takes half a second, shows the room through a crack and wakes nobody. What was seen stays on the map until somebody looks there again.
- **Yellow** is what a guard who hasn't noticed you can see, **red** is one who has. **Red stripes** are floor in a room you're about to enter that nobody will have looked at.
- **What people say** is shown in the bar, because a bubble would cover the room.

## After George played build 12 (build 13)

George said it was better, and asked for three things: an opening that can be used, a bigger building to scroll round with better touch controls, and powers that work.

- **Nobody starts with a line drawn.** Drawing the plan is the game. A white fingertip shows how until the map is touched, Go says what's missing instead of being greyed out, and the rings are other places to start.
- **The building has corridors,** one from front to back and one from side to side. Eight rooms, five ways in, 12 guards. Rangers and guards with bows can shoot most of the way down a corridor.
- **The map scrolls.** A raid opens on the whole building, then goes down to the team. Drag empty floor to move, flick to slide, pinch out to see it all. Arrows at the edge show people who are off the screen.
- **The map follows a line to the edge.** It was meant to before, but a mix-up between two numbers stopped it. A finger that rests before it moves also draws now.
- **Only the line of whoever is picked** can be grabbed in the middle, so moving the map doesn't catch on lines.
- **One goblin from each room comes to look** at a loud noise, about 2 seconds later, opening doors on the way. Archers and orcs stay. You hear footsteps before you see them.
- **The last guards come to you** once every room is safe.
- **Powers go where you point them, seen or not.** Pick somebody, press the power, tap a spot. They use it from the first place on their line with a clear view, before they stop to shoot anybody. The small mark on the line is that place. If they have no line, or it never gets there, a way is made: through the door and one step in.
- **A power that can't happen says so.** The target turns red with a cross while planning. If it still wasn't used when time stops, the bar says so.
- **Powers that go off all round somebody** (Frost Nova and the like) want a spot as well. They used to go off in the yard the moment time ran.
- **Undo** puts powers back as well as lines, and picking a door no longer hides the powers.
