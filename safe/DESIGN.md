# S.A.F.E. design doc

Version 1. This is a rough draft and all of it can change. Anything marked **Open** needs a decision from George, and none of those block Phase 1.

**Play it:** https://georgefseager-pixel.github.io/frog-park/safe/

## The game in one paragraph

Something comes for the city at night. S.A.F.E. is the small, elite and not entirely well-adjusted unit that goes out to meet it. You command a squad of four in turn-based fights on city streets, and look after them at the base while you wait for the next siren. People die and stay dead. Every run you start with a different few of the same cast, and lose different ones.

## The rules of tone

1. **Everybody is based on a real toy, and the game never says so.** Nobody winks. The joke belongs to the person who knows.
2. **Play it straight.** The characters can be funny. The situation isn't.
3. **The likeness is in the details.** The toy shows up in the character's temperament, colour, callsign, kit and voice, and never as a costume.
4. **Deaths count.** No comedy deaths and no taking them back.

A test for any new line or picture: would it hold up for somebody who had never seen the toy? If so, it's right, and the person who has will enjoy it twice.

## The name

**Special Assault Force Echo.** George chose "Special Assault"; the rest is my suggestion and can still change. Echo is the radio word for E, so it sounds like a real unit, and it leaves a question hanging: what happened to Alpha, Bravo, Charlie and Delta? That could stay a dark little detail or grow into the story.

Others that start the same way:

| Option | Why |
|---|---|
| Special Assault and Forced Entry | What a breaching team really does. Very SWAT. |
| Special Assault Force, Extraordinary | Closer to the superhero side. |
| Special Assault and Field Extraction | They go in, and they bring people out. |

There's also a meaning that could sit underneath and never be explained: **Stuffed Animals Fighting Evil**. It could turn up once, very late, somewhere easy to miss.

The badge is a shield with a stitched seam. Stitching can be the quiet motif throughout: on uniforms, on the base's walls, in how wounds are treated.

## The cast

George builds the cast. Nobody gets added, named or characterised without him.

| | Rabbit | Frog |
|---|---|---|
| **Name** | Rae | Freddie Fraygill |
| **Toy** | Rae Rabbit: a violent toddler who shouts her own name | Friggle Fraggle: a polite, gentlemanly spring-green frog |
| **Character** | Alt, abrasive, quick to anger | Eton, a general's son, arrogant, and maddeningly good at his job |
| **Role** | Breacher. Gets close and stays there. | Marksman. High ground and long shots. |
| **Uniform** | Red. The headset's two aerials are the ears. | Green. The goggles pushed up on his head are the eyes. |
| **Off duty** | Black jacket, piercings, a cross-eyed rabbit on the shirt | Green cable-knit, school tie |
| **Powers** | **Bolt** (a free run) and **Thump** (stamps the road apart) | **Leap** (over anything, onto roofs) and **After you** (gives up an action so a teammate gets one) |
| **Always on** | **Seeing red**: her first kill each turn gives her an action back | **Vantage**: better from high ground |
| **The toy in it** | When she bolts, somebody shouts "RAE!" down the radio after her. | His best power is good manners. |

**Three** and **Four** are stand-ins, a guardian and a field tech, with their visors down because nobody has been cast behind them. Their powers can go to anybody, or be thrown away.

### What I need for each new character

Copy this and fill in as much or as little as you like.

```
Toy (name, animal, colour):
What the toy is like:
Who they'd be as a person (name, age, background, how they talk):
What they're like to work with:
Who they get on with, and who they don't:
Something they always do or say:
Look in uniform / off duty:
How you'd expect them to fight:
```

## A fight

This part is built. All the numbers live in `src/data/`, so they're quick to change.

- **Turns.** Everybody on your side goes, then everything on theirs. Each person has 2 actions. Moving costs 1 (blue tiles) or 2 (amber tiles). Firing ends that person's turn.
- **Cover.** Low cover takes 20 off a shot's chance, high cover takes 40, and bracing takes off 20 more. It only works from the side it's on. Get round it and the shot is likelier to be critical.
- **Seeing.** People see 10 tiles, round corners but not through walls. When you spot something new it scatters for cover, and then you finish your move.
- **Losing sight.** A moth that slips out of view breaks up into the dark, eyes last, and leaves a faint shape marked "Last seen". The shape stays until you can see that spot again, or the moth itself.
- **Overwatch.** Hold your shot for the first thing that moves.
- **High ground.** 15 better aim. The bus and the van roof both count.
- **Destruction.** Blasts and big moths break low cover for good.
- **Going down.** At 0 health somebody bleeds out over 3 turns. A teammate can stop the bleeding, and a medic can get them up. If nobody comes, they're dead.
- **Close-ups.** Shots and most powers cut to a camera at street level. The game looks for an angle with nothing in the way, and stays overhead if there isn't one. Tapping hurries things along, and the menu can turn close-ups off.
- **Honest odds.** The number shown is the number rolled, and the panel lists everything that went into it.

A test player that is sensible but not clever wins about 4 fights in 5 and loses a little over one person per fight. A run needs to be kinder than that per fight, or nobody survives to the end, so this will soften in Phase 2.

## The monsters

The moths are staying **as placeholders for now**. There is a reason behind them, if it's ever useful: everything threatening the city is something that threatens a stuffed toy, played completely straight. They come at night, they come to the light, and they eat what the city is made of.

| Moth | What it does | What it makes you do |
|---|---|---|
| **Grub** | Fast, bites, cover is no help | Kill it before it arrives |
| **Duster** | Shoots from cover | Get round the side |
| **Atlas** | Huge, armoured, walks through low cover | Focus fire, keep moving |
| **Clutch** | Hatches more grubs until destroyed | Push forward |

If the idea sticks, the rest of the household is waiting: the washing machine (a flood, drowned things), the dog (one enormous animal, never seen whole), scissors, damp and mould, the hoover, the charity shop bag. If it doesn't, swapping them out only means new models and a page of numbers.

Being drawn to light could also become a rule: shoot out a street lamp to hide, or throw a flare to pull them away.

## The base (later)

Almost a small life sim. Between sirens you move people around a building and they get on with things: train, sleep, cook, argue, build equipment, visit the infirmary. You see them in their own clothes. Time passes until the siren goes, and whoever is closest to ready goes out.

- **What people do** changes how they fight: skills trained, wounds healed, kit built.
- **Who they do it with** changes how they fight together. Friends cover for each other. A death hits whoever was close.
- **The place fills up** with what has happened: a wall of names, an empty bunk, somebody's mug.

**Open.** How much direct control do you want: placing people yourself, giving them jobs and letting them get on with it, or mostly watching?

## A run

- The cast is fixed. Which few you start with isn't. The rest can turn up during the run, or not at all.
- Dead is dead for that run. In the next one, everybody is alive again.
- A run is a set number of nights that get worse, with a choice of where to go each night.
- Losing should still leave something behind: a file on a character unlocked, a new recruit in the pool, a scene you hadn't seen.

**Open.** How long should a run be? My guess is 8 to 10 fights of about 10 minutes each, over a few evenings, saved as you go.

## Phases

| | What it adds | What it needs from George |
|---|---|---|
| **1. One street** (now) | One full fight on one map, 4 fighters, 8 powers, 4 enemies, rescues, placeholder art, sound, saving | Is it fun? Is it too hard, too easy, too slow? |
| **2. A run of fights** | Maps that change each time, 3 or 4 kinds of mission, wounds that last, permadeath, a random starting squad, more monsters | What the real monsters are, if not moths |
| **3. The base, first version** | One building, people wandering about off duty, training, healing, building kit, the siren | How much control, and what rooms |
| **4. Cast and story** | The real squad, their voices and scenes, a reason for all of it | The cast sheets, and the story |
| **5. Depth** | Friendships and grudges, traits, equipment trees, bosses, an ending | What the ending should be |
| **6. Final art and sound** | Real portraits, 3D characters, music and voices where they earn it | **Permission to use paid art services**, and sign-off on each character |

Phases 4 and 6 can move earlier once the cast exists. The street, cars and buildings were made to last, and shouldn't need replacing.

## Look and sound

- **3D:** stylised, flat bands of light, ink outlines, rain, wet roads, pools of lamplight. Cartoon shapes in a serious mood.
- **Portraits:** serious anime, two for every character (uniform and off duty). The present ones are drawn in code to fix the idea of each person and are meant to be replaced.
- **Sound:** all made in code for now. Low, slow music that tightens when something is hunting you.
- **No paid art or AI service has been used, and none will be until George says so.**

## Questions, most useful first

1. How did the street feel to play? Too hard, too slow, anything annoying on the phone?
2. Who are Three and Four?
3. Special Assault Force Echo: does it stay?
4. How hands-on should the base be?
5. What are the real monsters? (No hurry. Moths will do until then.)
