# Godsworn: the systems plan

## The problem

Most of what happens now happens *because the player did something*, or because a random event
card was drawn. The students have opinions of each other and of you, but they don't *want* anything
over time. Nothing builds. A death is a death, then an inquest, then the year carries on as before.
Kill someone every night and the school barely changes its habits.

Meanwhile the pieces we've polished (dialogue, inquests, alibis, walks, knives, secrets, pacts,
duels) mostly talk to the player and rarely to each other.

The fix is not more events. It is a layer underneath that every system reads from and writes to:

1. **Students with agendas** who pursue them over days, with or without you.
2. **An Academy that reacts** to what has happened, and keeps reacting.
3. **A director that pulls you in** to what the world is doing, rather than dealing random cards.
4. **One set of verbs**, shared by you and the students, so anything they can do to each other
   they can do to you, and anything you can do they can do back.

And underneath all of it, it has to *feel* good: no snapping, stalling, teleporting or dead air.

---

## Phase 1 — A year that moves on its own (the engine)

*Goal: switch the game off for three days and things have still happened, and some of them were
about you.*

1. **Schemes** (`schemes.js`). Each student can hold an agenda that grows out of who they are (their
   traits, their house, their secret, their rivals, how they've been treated). An agenda becomes a
   *scheme*: a plot in stages, with an owner, a target, accomplices, a clock, and traces left in the
   world. Schemes advance at each bell whether or not you are there. The first six kinds:
   - **Climb.** An ambitious student pulls down someone above them on the board: rumours, then
     sabotage. The target can be you.
   - **Grudge.** A slight escalates: humiliation, a beating in the dark, and for the cruel, a killing.
     The target can be you.
   - **Leverage.** Someone learns another's secret and bleeds them for it. The victim may come to you.
   - **Questions.** After a death, someone who loved the dead starts asking: who was where, what was
     seen. They name the killer to the proctors in the end, right or wrong. If it was you, they come
     for you. If it was a student, the world may solve its own murder.
   - **Silence.** A student who killed goes after whoever saw it. The witness may come to you first.
   - **Feud.** A death or a hanging sets one house against another: cold shoulders, brawls,
     demands that you pick a side.
2. **Surfacing.** A scheme you can't see might as well not exist. Every stage leaves something:
   - a rumour in the news;
   - an overheard line as you pass the plotters;
   - a scene played in front of you if you're in the room;
   - a student who comes to find you, to recruit you, warn you, beg you or threaten you.
3. **You in the middle.** At every stage there is a way in: join, warn the target, take over, sell
   them out, or turn it to your own ends. Stopping a scheme has its own consequences.
4. **Dread: the Academy's fear.** Every death found raises it, an unsolved one more, a hanging
   relieves it, and time slowly cools it. As it climbs the school changes:
   - proctors stay at their posts;
   - students stop walking alone with people they don't trust, and go to bed at the bell instead of
     prowling;
   - the Provost makes announcements;
   - the dormitory is searched at dawn.
   Kill every night and within a week the Academy is a different, much harder place.
5. **Threads in the journal.** Everything you've noticed about what others are up to, in one place.
6. **A headless simulator** that plays thirty days with no player, for tuning how often things happen
   and how often they end in blood.

*Done when:* a run where the player does nothing still produces several schemes, a few visible
scenes, a recruitment or two, and at least one thing aimed at the player. A run where the player
kills every night visibly changes the Academy's rules by the end of the first week.

## Phase 2 — Feel (the jank pass)

*Goal: nothing breaks the spell.* Start with a recorded audit: play the first three days on a phone
viewport and log every stall, snap, pop, overlap and dead moment. Then fix them as a class, not one
by one. Likely suspects:

- **Transitions.** One fade-and-arrive path for every move between places and every time skip. No
  bare teleports, and the camera settles instead of snapping.
- **People.**
  - Walking that eases in and out.
  - No sliding, no sitting on air, no popping into existence in view.
  - People get up from benches properly.
  - Crowds part.
- **Conversation flow.**
  - The camera frames the speaker.
  - No double taps and no empty boxes.
  - Choices appear in the same place every time.
  - Typing speed matches reading speed.
  - Leaving a conversation never leaves the player frozen.
- **Mode stalls.** No state where the game is waiting for input the player can't see (cards
  hidden behind talk, talk waiting under a fade).
- **Feedback.** Every action answers within a frame: sound, motion or text.
- **Performance.** Steady frame rate on a mid-range phone; no hitch when a place loads or a
  character is built.

## Phase 3 — Pulled in (the director, rebuilt)

*Goal: being passive is hard, and ignoring something is itself a choice.*

- The director stops drawing random cards and instead asks "what in the world is ripe?": schemes at a
  turning point, consequences due, people who want something from you now.
- **Obligations** with deadlines: a promise, a debt, an alibi you owe, a pact called in. Missing one
  has a cost, and the costs land.
- **Dilemmas:** two people who both have a claim on you want opposite things tonight.
- **Escalation if ignored:** the person you put off comes back angrier, or goes to someone else
  (who then owes *them*).
- The line under the clock shows the live threads, not just the next lesson.

## Phase 4 — One set of verbs

*Goal: lots of options, and the students use the same ones.*

- Spread a rumour, true or false, and watch where it travels.
- Frame someone: plant the knife, lie at the inquest, steer an investigator.
- Blackmail with what you know, and be blackmailed.
- Recruit accomplices, and have them turn.
- Protect someone: walk with them, stand watch, take a beating meant for them.
- Investigate deaths you didn't cause.
- Sabotage lessons and duels; cheat; bribe.

Each verb writes to the same state the schemes read, so whatever you do feeds what others do next.

## Phase 5 — Memory and counter-play

*Goal: the world learns your style and answers it.*

- **A killer is hunted:** more investigators, vigilantes, a trap laid with a lure.
- **A schemer is out-schemed:** someone starts collecting on *you*.
- **A saint is tested:** people bring you their worst problems, and some of them lie.
- **Factions form and break** over what you did, and houses remember at the end of the year.
- **Reputation decides who approaches you, and why.**

## Phase 6 — An ending that sums it up, and runs that differ

- Graduation reads back the year's threads: who rose, who fell, who hanged, and who knew.
- Agendas are seeded per run, so the same cast schemes differently each time.
- The simulator is used for tuning: death rates, scheme rates and how often the player is pulled in
  are all held inside target ranges.

---

### Working rules

- Every new system has to read from at least two others and write to at least two others.
- Anything shown as text should, where possible, also be *seen*: someone walking somewhere,
  standing somewhere, carrying something.
- Each phase ends with a play test on a phone viewport, a regression run, docs, and a deploy.
