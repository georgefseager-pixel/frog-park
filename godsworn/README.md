# Godsworn Academy

A gothic life-sim RPG for mobile. One year at an academy where the heirs of the great houses
are taught to rule, and are quietly allowed to kill each other, so long as nobody sees.

The full plan is in [PLAN.md](PLAN.md). This is **Phase 9: Ship**, the last of the plan.

![Phase 1](screenshots/overview.png)

## Playing it
It's a phone game: touch only, upright or sideways.

| | |
|---|---|
| Move | Drag on the left half of the screen. A joystick appears under your thumb: push gently to walk, fully to run |
| Look | Drag anywhere else. Left alone, the camera swings round behind you as you walk, so one thumb is enough |
| Zoom | Pinch |
| Talk, examine, go through a door, take your seat | The button that appears bottom right |
| Read on | Tap anywhere |
| Menu | ☰ top right (graphics level, sound, music, tips, battery saver, full screen, start again) |

Progress saves by itself (where you are, the time, what you've read, your skills and merit).

**Getting it onto a phone.** The game is a folder of plain files with nothing to download at
run time, so it works anywhere that serves web pages:
- With GitHub Pages switched on for this repository, visit `.../godsworn/` on the phone.
- On Android (Chrome) it then offers **Install app**; on iPhone use **Share → Add to Home
  Screen**. Installed, it opens full screen like any other game and plays with no signal.

**Graphics** are set to *auto*: the game starts sharp and steps down by itself until the
phone holds a steady frame rate. The menu can pin it to *high* or *low*. **Battery saver**
holds the game to 30 frames a second.

**Putting it in the app stores** (optional, and it needs your developer accounts): the game is
already an installable web app with a full icon set (`icons/icon-1024.png` is the store icon),
so the simplest route is [PWABuilder](https://www.pwabuilder.com): give it the game's address
and it packages an Android app for Google Play (a Trusted Web Activity, so updates still come
straight from the website) and an Xcode project for the App Store. Apple reviews wrapped web
apps more strictly than Google; the game's offline play and full-screen touch controls are
what they look for.

## Update prompt

When a new version is published, the game downloads it in the background (it checks on opening, whenever you come back to it, and every half hour). Then it asks: **"A new version of the Academy is ready."**
- **Update now** saves your year, swaps in the new version and reloads. The title screen then says "Updated to the latest version"; tap Continue.
- If you're in the middle of a lesson, a conversation or a scene, it waits until you've finished.
- **Later** puts it off for twenty minutes, or until you next open the game.

The service worker no longer takes over on its own. A new release waits until the game asks it to. The very first install still takes over at once.

## Feel: the jank pass (systems plan, phase 2)

A scripted play on a phone-sized screen now watches every frame for anything that breaks the
spell: camera snaps, people jumping or sliding, people popping in or out of view, sitting on
air, long frames, and modes waiting on nothing. What it found, and what changed:

- **Going through a door.** The new place used to be built while the screen was only about
  three-quarters dark, and the fade lifted in the same moment. You could see the room swap and
  people pop into it. Now the screen goes fully black first (a quicker fade in), the move
  happens, and the black holds until the new place has drawn and the people near you are built
  (at most a second and a bit). Then it lifts. Every time skip and event move uses the same path.
- **Leaving a room.** People heading out used to vanish a stride short of the door. They now
  walk right into the doorway before they go.
- **Standing about.** Two people standing still who end up too close now drift apart at a
  shuffle. They used to slide.
- **Starting a conversation.** The close-up face is kept for the last six people you've
  talked to, so talking to someone again no longer stalls the first frame.
- **Never frozen.** If the game is ever in a card, conversation or fade with nothing on screen
  to answer, it hands you back control after a couple of seconds (ten for a fade).

The heavy work of loading a place now happens entirely under the black.

## A year that moves on its own (systems plan, phase 1)

See `PLAN.md` for the whole plan. Phase 1 adds `schemes.js`: students who want things and go after
them over days, whether or not you're there.

- **Schemes.** Each one has an owner, a target (a student or you), stages on a clock, and traces.
  - `climb`: rumours, then spoiled work, against whoever is just above the owner on the board.
  - `grudge`: a public humiliation, a beating in the dark, and for the cruel, a killing.
  - `leverage`: someone learns a secret and bleeds its owner for merit until they break.
  - `questions`: after a death, the dead one's friend investigates and names someone to the
    proctors, right or wrong. That reopens the case.
  - `silence`: a student who killed goes after their witness.
  - `feud`: a hanging, or the year believing you did it, sets one house against another.
- **How you see them:**
  - a rumour in the news;
  - a line overheard as you pass (`GW.schemes.bark`);
  - a scene staged in front of you when you're in the room (director kind `scheme`);
  - someone walking up to you (`talk.wants` → `"scheme"`), or coming to find you behind a fade
    when it's urgent.
- **How you get in.** Every ask offers a way in:
  - join the scheme, warn the target, or stay out;
  - "Leave {him} to me", which sets up a plotted death with an alibi (`blood.plots`);
  - steer an investigator towards someone else, or tell them the truth;
  - frighten them off;
  - take a witness to the proctors, guard them tonight, or hold what you know over the killer.
- **Dread** (`GW.schemes.dread()`, 0–10; levels at 2, 5 and 8):
  - Rises with each body found and each open verdict; a hanging lowers it; it cools each day.
  - Level 1: proctors stay at their posts.
  - Level 2: nobody walks alone with someone they don't trust, and only the bold are out after
    curfew.
  - Level 3: the dormitory is searched at dawn after a death. Your knife is confiscated, and if
    it's bloody you're named. A knife you planted is found where you left it.
  - The Provost's notices go up on the hall door as each level is reached.
- **NPC deaths now come from schemes.** The random nightly killing is rarer. No student kills twice
  within a week, and no two NPC killings fall within four days.
- **Journal → Heard** has a "Going on around you" box listing what you've noticed, and the mood of
  the Academy.
- **Simulator:** a Playwright script drives `bonds.simulateDay` and `schemes.onBell` for thirty
  days with no player. A passive month gives about 30 schemes, 3–5 murders and a few hangings. A
  player who kills nightly has the Academy in full lockdown by day five.

## Night, nerve and what people know (twelfth playtest)

- **After curfew** nobody lounges in the open. Anyone out slips between the dark corners (`prowl`
  in people.js uses the same nooks as hiding a body), leaning and watching, and hurries between them.
- **Company at night.** You can ask friends to walk with you after curfew (the bold come readily,
  others only if they're close and trust you), and the curfew bell no longer sends a follower home.
  At a dormitory door at night you can **knock softly and ask them to come out**; a sleeper may not
  hear, a friend listens for you, a cold one may hold it against you, and a passing proctor catches you.
- **Doors and followers.** With someone walking with you, the door prompt wins and "Talk" moves to
  the second button.
- **Clearing a place.** "Tell {him} to clear off (Nerve)" (or, for a friend, "Ask {him} to leave you
  be") sends someone out of the area; they keep away for a couple of hours (`GW.state.shooed`).
- **Fades.** Dice, dares, sitting with a sick friend, returning a letter and warning someone now end
  with a fade and the time it took (`D.kit.away(mins)`). "Slip away together" works like a walk: your
  lover follows you somewhere quiet.
- **After an inquest you walked away from**, whoever lied for you and the dead one's friends come to
  ask. Tell the truth (it can bind a close friend to you, or send them to the proctors and reopen the
  case), lie to their face (Guile), or refuse.
- **Alibis wear thin.** Each alibi after the first counts for less (55%, 30%, 15%), and the masks note
  it when the same friend swears for you again.
- **Plotting a death.** With a very close friend, alone, you can talk about getting rid of someone.
  If they agree, the target will walk with you when you mention your friend's name, and at the
  inquest the friend tells the story you agreed on.
- Lockpicks snap more often when a pick fails; accusing someone at an inquest costs far more of their
  (and their friends') good opinion; inquests sit sooner after a body is found; the day's "already
  asked" marks reset at the dawn bell, not midnight; people no longer sit in mid-air after events.

## Events, continuity and he or she (eleventh playtest)

- **Events wait for you.** The Provost's trial, funerals, feasts and the cloister fight no longer fetch you out of the Great Hall. The bell rings, a toast says where, and the line under the clock reads "The Provost's trial · the quad · now". Go there and it plays. Stay away and it happens without you: missing the trial costs 2 merit, missing a friend's funeral is remembered, and the fight becomes news.
- **Join a fight.** When you find someone beating a rival in the dark, you can step in, watch, walk away, or **join in on the stronger side** (Blade). If your knife is on you, you can then **finish it**. The one you helped holds the victim down and isn't going to the proctors.
- **More events** (`events.js`). Nine more can happen, each only when it makes sense: answers to your next written paper for sale, dares, a friend warning you about gossip, a dropped letter, a friend down with fever, dice in the cloister, an overheard plot, a homesick friend or cousin, and a gift left on your pillow. Events also come round more often.
- **He or she.** One person is "he" or "she", never "they". They/them is kept for groups and for people nobody can name.
- **Seated neighbours talk.** Whoever is sitting next to you on a bench or at table may turn and start a conversation.
- **Signs.** The parchment boards, banners, lanterns and the finger-post in the quad are gone. Each door has its name carved into a stone tablet above it and a small bronze plate beside it.
- **Continuity.**
  - A door only answers if its owner is really in their room, not standing in the corridor or walking with you.
  - Nobody grieves a death that hasn't been found.
  - Nobody talks about rank before the first lessons have been marked.
  - Lines that assume lessons already held, a different house from yours, or another hour are gated or reworded.
- Removed: luring someone onto the hall steps (they're 60 cm high).

### Painted faces and painted moments (`faces.js`, `plates.js`)

Forty painted faces (twenty women, twenty men, across the seven skin bands) are shared out among
each year's cast by gender and skin tone, so hardly two students look alike. Each face ships as the
painting with its brows painted out and its irises grey, plus a mask (red: brow strokes, green:
irises); the game fills the brows with the character's brow colour and the irises with their eye
colour, and matches the painting to their exact skin. Faces load in the background; the drawn face
stands in until then. In the mirror, "Another face" steps through the faces painted for your
skin (the choice is kept in `look.painted`; `look.face` is still the face shape). Seventeen painted plates (tall, framed for an upright phone) sit behind the
big moments: the arrival, the dawn board, feasts, trials, the inquest, deaths, duels, the cull,
graduation and more. The house crests head each house in the mirror and are cut into the stone over every
dormitory door (`art/crests/etched.webp`, an atlas of all eight baked as carved stone). Art lives
in `art/` (plates, faces, house crests).

### Their own voices (`voices.js`)

Each of the forty has lines of their own, mixed in with the shared ones: how they introduce
themselves, greetings warm, plain and cold, small talk, goodbyes, how they take flattery and
mockery, and a secret of their own told over three days as they come to trust you. A line naming
another of the cast carries «w:key» and is only said while that one is in the year and alive.
In a group, the portrait in the talk panel is always the one you're talking to (dimmed while
someone else speaks).

### Endings that go somewhere

A duel no longer stops dead: whoever you fought has their say (sore or fair if you beat them,
gloating or gracious if they beat you), the ring breaks up, and the screen fades on ten minutes
passing. Events that send you off (going to the proctors, leaving a funeral early, walking away
from a fight) fade out and skip the time it took, so it feels like you went.

### Hoods

A hood worn up closes over the crown, and whatever hair would show through is pressed in under
it: inside the cloth at the top, and gathered short and narrow below, so long hair, braids and
tails don't hang out under the hem. It stops at the jaw; from there a capelet of the same cloth
hangs from the shoulders (the body, not the head), so it covers boxy shoulders and doesn't swing
through them when the head turns.

### Characters designed by hand (`roster.js`)

The cast is fixed: forty students designed by hand, five to a house, each with a name, traits, a
look chosen from the wardrobe, a description, and one-of-a-kind items that are theirs alone (Sabine
Aurel's gold half-mask, Lucan Morrow's eyepatch, Dorian Corvane's monocle). Your own student takes
the place of one from your house, a different one each game. Every one of the forty has
a drawn portrait in a gothic graphic-novel style (`art/portraits/<key>.webp`, ink line over muted
colour, drawn from a close-up of the model, the
bust keyed out of a flat background). `GW.roster.frame` sets it in a gold-edged frame over their house
colour, zoomed in on the face: in the corner of the talk panel (dimmed while you answer),
on their card at the top of a talk, and on their journal card. Friendships, secrets and fates are still dealt.

### Your own words vary too (`mine.js`)

What you say yourself now comes from pools as deep as everyone else's: introductions in each
style (18 jokes for a charming one), answers to taunts, gifts, picking sides, recanting, drawing a
knife, accepting or refusing a duel. Lines know whether you're among kin, in a group, on the first
day, at night or at a meal, and you never repeat any of your last three. About thirty lines that
used to be a single fixed string (toasts, alibis, oaths, threats, favours) now read through
`GW.say.vary()`, which hands back a different variant each time; it is re-installed whenever your
house's name is swapped into the lines.

### Accidents, and somewhere to wash (`accidents.js`)
- **Washing.**
  - The basin in your room now stands under the window where you can see it.
  - There's a **fountain** at the Unseeing's back, in the open: anyone close enough sees the water run pink.
  - The **cistern** in the undercroft is private.
- **The old well** on the north-west lawn: a thigh-high parapet and a rotten rope. People go and lean over it of their own accord, and you can walk someone there ("Show them the old well"). Then: "Tip them into the well". The body is out of sight until someone tastes the water. You can also put a body down the well.
- **The old press** in the library: a five-metre bookcase leaning out from the north wall, held level by a hymnal folded under its foot. Somebody is often reaching for a book beneath it, and you can ask whoever you're walking with to fetch you one. Then: "Kick the hymnal out from under the press".
- **The odds.** It's a Nerve struggle. Their back is to you, which helps, but a watchful one is harder. Everyone close enough sees what you did. If you fail, they know you tried. If nobody saw, the inquest is inclined to call it an accident.

## Locks, quiet corners and a school that carries on (tenth playtest)

- **Every door in the dormitory is its own door.** Walk up to a name: knock if they're in, listen at night, slide a knife
  under it. When they're out the room is **locked**. You get in with their key (lifted from their pocket on a Guile check,
  good for two days; a lover's door is open to you) or with lock picks (from someone sly who trusts you, or bent from a
  cloak pin once your Guile is 25) and a Guile roll, ten minutes on your knees, with whoever is in the corridor watching.
- **Walk with me.** Someone who likes and trusts you enough will follow where you lead, through doors, until the next bell
  or until you send them back. What you do with them is up to you. Near-strangers say no; after curfew almost everyone does.
- **Out of sight.** The corners you'd hide a body in are marked "out of sight" on the clock: there only someone close can
  see. Proctors are away from their posts about four bells in ten. Under the library is **the undercroft**, where nobody is
  posted and nobody goes. After curfew, picks will get you into the locked buildings, which are empty until dawn.
- **Group talk.** The cards at the top are buttons: tap one to turn to that person, without a second round of hellos. One
  introduction covers everyone present you haven't met. "To all of them…" tells a story, cracks a joke, asks what the talk
  is, or raises a cup at table. The camera keeps out of walls, and toasts sit below the cards.
- **Truants.** Some students skip lessons (the reckless often, the bookish never, and most have one lesson they hate).
  They say so when you talk to them, and you can ask, promise silence, threaten, or inform.
- **Things happen while you're busy** (`js/idle.js`). Studying seats you at a desk; meals take a quarter of an hour; sitting
  a while, practising, writing at your desk and copying from the herbals can each turn up an event: something overheard, a
  dropped letter, a proctor asking why you're idle, a note under your door, a correction from the Master-at-Arms.
- **Opinions follow from what you do.** Tell someone a secret and they judge you by whose it was. Walk free from an inquest
  and the year still decides for itself: the dead one's friends and House turn on you, their rivals warm, the rest grow
  wary. Being caught thieving, informing, or threatening someone over curfew or truancy gets about like any other deed.
- **The ring.** A death at drill goes straight to an inquest, with the Master-at-Arms giving his view of whether it was a slip.
  Duels now show your opponent, and the lesson join zones are wider.
- **Finding your way.** Each quad door has a name board, coloured banners with an emblem and a lantern in the same colour;
  a finger-post stands near the statue.
- **A door at night.** With their key or picks you can let yourself into an occupied room. Early in the night some
  are still up (reading, praying, pacing) and see you at once; after one o'clock they're asleep. Inside, by touch:
  search their things (each move risks waking them), use the knife in their bed (a private death, found at breakfast;
  the inquest weighs a picked lock, a key, and any noise in the corridor), or leave. Wake them and you talk your
  way out, run, or finish it in the dark. A lover wakes glad to see you.
- **Hats and face pieces.** Nine hats (the old cap among them, no longer tied to an outfit), eye patches, gold half
  masks, velvet masks, monocles, pince-nez and drop earrings, dealt by temperament so the year looks varied; all of
  them choosable at creation.
- **People come up to you more often**, with more reasons: small talk, news, envy of your standing, a favour to ask.

## Company, betrayal and a year full of different people (ninth playtest)

- **Everyone looks different.** Ten cuts of dress (issued robe, house-colour robe, pale robe, belted gown, short coat and
  boots, tunic, tabard, long cloak, half-cape, sleeveless robe) and a drawer of smaller things (fur collars, hoods, caps,
  scarves, armbands, bracers, a pauldron, scroll cases, pouches). The house colour is always on them somewhere; where it
  sits changes. Temperament leans the choice, and no two in a house dress alike. The creator has an Outfit row.
- **Everyone moves.** Weight shifts and fidgets by temperament, yawns early and late, shivering in the rain, hands to a
  brazier; eight ways of gesturing while talking, and listeners who nod, shake their heads and laugh; reading, praying,
  leaning, eating, writing, watching and cheering; three sparring strokes; a lean into a start, a stumble when barged, a
  frightened run; flinching, kneeling by a body, hands to the mouth; mourners at a funeral.
- **Nothing is said the same way twice** (`js/say.js`). What you say when you flatter, mock, threaten or flirt comes from a
  wide pool, and half the time it is about *them*: a trait you've learned, what they're best or worst at, where they stand
  on the board, where the two of you are. A true thing lands harder, for better and worse. Their answers are wider too,
  each temperament has turns of phrase of its own, and nobody repeats a line until the pool has gone round.
- **Your cousins are four different people.** The heir apparent, the one who wants the house to stand together, the
  eldest who gets the notes about you, and the stray who'd see the family rot. Each has a different word for you, a
  different first meeting, and their own talk of home.
- **Everyone has something on their mind.** A letter unopened, a missing signet, a proctor who follows them, a key with no
  door. They let it slip; you can ask; over days, if they trust you, they tell you the rest.
- **Where and when matters.** They notice the rain, the library hush, the grey at table, a death the day before. Out after
  curfew together, you can agree you never saw each other, or hold it over them. A threat works better with nobody about.
- **Conversations have company.** Whoever is standing with them is in it: they put a word in, they laugh or bristle at
  what you say, a secret told in company travels, and you can turn to them or tell the lot of them a story. People who
  come over to you sometimes bring a friend.
- **What a friend is good for** ("Use them…"). Ask them to come away with you, alone: they follow you somewhere out of
  sight, and there you can talk, ask what they're keeping from you, or use the knife on someone who never sees it coming.
  Whoever watched you leave together will say so afterwards. Copy their work. Inform on them to the proctors: merit for
  you, a marking-down for them, and with luck they never learn who it was.
- **The Standing is a race.** Every student wins merit in lessons and loses it to lateness, truancy and the proctors, and
  the board is chalked up after every lesson. A perfect record keeps you first by a hair; a middling one puts you mid-table.
- **Fixed:** people who had been sitting kept folded legs when they stood up elsewhere.

## The ring, the crowd and the court (eighth playtest)
- **"Make it look like an accident" explains itself.** After you win a duel, choosing it first tells you what you're about to do:
  - your Blade against theirs, and whether the timing will be forgiving, fair or tight;
  - who in the crowd would swear it was a slip, who isn't sure, and who would say you meant it;
  - what failure means.
  Then you choose "Do it" or "Lower your blade".
- **It's a moment you play.** One exchange (tap in the gold three times before you miss three). Your Blade against theirs sets how wide the gold is.
  - Miss it: the Master-at-Arms saw exactly what you did.
  - Land it: it looked like a slip to him, and the crowd decides the rest.
- **The crowd's allegiances count.** Each person at the ring takes a side by how they feel about you and about the dead. Lovers, sworn friends and the frightened say it was a slip. People who like you a little aren't sure. Enemies, and those who loved the dead, say you meant it.
  - The card afterwards names who is saying what, and tells you there'll be an inquest in a couple of hours.
  - Before then you can ask (or frighten) the ones against you into taking it back.
- **At the inquest** each of them speaks in the ring's own words, and what they say weighs less than someone who saw a knife go in. Under the line, the Provost rules it **misadventure** and it's over for good.
- **A master saw it: no waiting.** If a master sees a killing with their own eyes (in the ring, with the knife, or a failed attempt), the proctors take you straight to the tribunal as soon as the card closes. The tribunal gives next to no chance of acquittal in that case.

## The day at a glance (seventh playtest)
- **Tap the clock.** The clock now has a ▾, and tapping it pauses the game and opens a single sheet that answers "what am I supposed to be doing?":
  - **Now:** your next duty, what to do about it ("Follow the ▼ marker to the schoolroom… on time until 07:30", or how long until the doors shut if you're late), and when the next bell rings.
  - **Hanging over you:** every danger, each with advice:
    - blood on you, or a bloody knife up your sleeve;
    - who has talked to the proctors, when the inquest sits, and who to find before then;
    - witnesses still making up their minds;
    - the proctors' interest, and anyone who means you harm;
    - what a sworn friend asked of you and by when, and a jealous lover.
  - **Looking for you:** who would come up to you, and why (wants your company, sweet on you, wants to fight, wants to make peace, a real enemy with something to say), and where they probably are. In the first fortnight, it also says how many of the year you haven't met yet.
  - **On your side:** favours that are standing: who'll vouch for you, answer at roll call, or keep watch tonight.
  - **Today's bells:** the whole day, with your lessons and where they are. Each is marked now, done, late, covered or missed.
  - **Coming:** the next trial and the cull, and where you stand against the cull line.
- **A tidier clock.** It shows only the worst thing hanging over you, with a "+2" badge if there's more.
- **Name tags say what matters.** Over the person you're facing, the tag leads with what they are to you, then how they feel: "Your lover · fond of you", "Saw what you did · wary", "Told the proctors", "Sworn to you", "Means you harm".
- A first-day tip points at the clock.
- **Fixes from the same pass:**
  - the Great Hall empties properly through its one door instead of jamming;
  - the character creator keeps you clear of a phone's notch;
  - the menu, journal and close icons are centred;
  - the masters sit in their chairs at the high table instead of hovering over them.

## Allegiances at the inquest, people who come to you, and events that get you up (sixth playtest)
- **Who saw it matters.** Each witness to a killing makes up their mind by the next bell, by how they feel about you and about the dead:
  - Too frightened of you: they say nothing.
  - They love you, or are sworn to you: they keep quiet and lie for you at the inquest ("Halloran was with me"). A lie only holds if no master saw it and at most one other person says otherwise.
  - They like and trust you: they keep quiet.
  - They like you a little: they tell, but won't swear to it, so it counts for less.
  - They hate you, or loved the dead: they tell, and add what they can.
- **You hear about it, and you get time.** When someone goes to the proctors, you're told who ("Vesna Morrow and 2 others have talked to the proctors"), and the line stays on your clock until the inquest sits. A found body gives about a hundred seconds of warning (never at night), not twenty-seven. Talk to a witness before then:
  - "Ask them to take back what they told the proctors" works on liking, trust and Grace.
  - "Frighten them into taking it back" works on fear, Blade and Nerve. Fail, and they tell the proctors you threatened them.
  - Either way, you're shown your odds.
- **The inquest hears them.** The Provost calls the witnesses forward, and each speaks in person: the ones who saw it, the unsure ones, the spiteful ones, the liars and the ones who took it back. Only then is the slate read. A master who saw it with their own eyes still means arrest, at once.
- **People come to you.** In the first fortnight, strangers walk up and introduce themselves in their own words: the outgoing always, the shy now and then. Everyone approaches a little more often, more so in the first five days.
- **More to say.** There are many more lines for greetings, goodbyes, refusals, small talk and its replies, sitting down beside you and "not now", so the same ones come round far less often.
- **Events get you up.** If an event pulls you away while you're sitting, you stand up first. The Provost's trial and funerals gather the year in a crowd round the spot, and the camera pulls back so you can see them. Scenes with nobody in front of you keep the camera over your shoulder instead of leaving it behind.
- **Fast-forward means everyone.** While you sit a while, everyone else moves at three times speed as well.

## Court, crowds, lessons with style, and male or female (fifth playtest)
- **Male or female.** Every student is one or the other, with ♀ or ♂ beside their name wherever it's shown: in talk, on the profile cards, in the journal. At the gate you choose which you are ("A young man" or "A young woman"); the name suggestions follow.
- **Witnesses react to a killing.** Everyone within sight turns to the body with their hands up and says something. Then, by temperament, they stare on, stand frozen for a while, or bolt for the dorms and the hall. The card waits a beat with the camera pulled back so you can see it happen.
- **Lessons with style.** Every mini-game now plays in a room of its own behind it: braziers in the ring, bookshelves for Histories, a chandelier for Courtesy, a lamp over the table for Ciphers, a chapel window for the Vigil. Embers, dust and ash drift through.
  - Swordcraft and the duel have a real opponent. Their sword winds up and swings through the mark, leaving ghosts behind it. The mark glows as the blow comes, the ring turns gold at the moment to parry, and a parry leaves a bright slash.
  - Histories runs on an hourglass. Courtesy blooms each form above the master's hands. The cups in Ciphers are metal, cast shadows and smear as they move. The Vigil's flame leans and gutters, the dark closes in when it does, and eyes open in it when something frightens you. The struggle is a blade with your heartbeat running underneath.
  - Every game also gets shockwave rings, a red bloom when you're hurt, gold corner brackets, a "Begin" banner, diamond tally pips, a pulsing gold start button, and a "3 in a row" call-out.
- **The court.** Inquests and trials now put the case at the top of the screen.
  - The dead appear in a black frame. Evidence is laid out as cards, the ones against you sealed in red and the ones for you in gold, with witnesses gathered onto one card.
  - A balance runs from "Unseen" to "Hanged", with you on it, the proctors' other suspect, and a red line marking the rope. It moves when an alibi or an accusation lands.
  - The verdict is stamped across it: Guilty, Acquitted, Misadventure, Left open.
- **Menus.** The pause menu is a framed panel.
  - It shows your name and house, your standing, your merit and where you are.
  - A big Resume button sits above a grid of settings, each with a lit on/off pill.
  - It sits above banners, so the bell no longer shows through.
  - The title has rising embers, a gilded, shimmering name and a gold start button. The journal's tabs and skill bars glow.

## Who's who, plainer choices, and clothes that fit (fourth playtest)

- **Profile cards.** In a conversation, and whenever an event involves people (a fight in the cloister, a
  confession, a request, a witness's price, a lover's gossip, a funeral, an inquest), small cards at the top of the
  screen show who's involved: a portrait, their name and house (or "Your cousin"), how they feel about you with a
  bar, what binds you (your lover, sworn to you, under your thumb, trusts you, afraid of you, you know their secret),
  what they are to each other ("Rival of Dagny"), and the traits you've learnt. The one speaking is lit.
- **Choices say what they do.** "Smile, and make it easy" is now *Introduce yourself with a joke*; "Just say it" is
  *Give your name and nothing more*; "Answer in kind" is *Insult them back*; "Pass the time" is *Make small talk*;
  "Do it" is *Stab them*; "Lace a cup…" is *Poison someone's cup…*; the cousin's three answers say their intent
  (*Offer a truce: "Let's not make it ugly."*); and so on through the hearts, blood and event menus.
- **Clothes no longer pass through each other.**
  - The mantle is a rounded capelet that covers the tops of the sleeves (they used to poke through it).
  - The cape is the mantle plus a drape down the back that hangs between the arms, not through them.
  - The satchel is now a book strap under the robe and a pouch at the sash, instead of a bag sunk into the robe.
  - The scarf wraps outside the stand collar.
  - The cord tie sits over the robe's facings.
  - Hands clasped behind the back are behind the robe, not inside it.
- **Cloth follows the legs.** Below the hips the front of the robe, the kimono skirt and the hakama are
  skinned partly to the thighs and, below the knee, to the shins (`GW.build.skinRig`, `userData.drape`). Seated,
  the robe falls over the lap and down past the knees instead of the legs coming out through it; walking, it moves
  with the stride.

## Events you can see, crowds that drift, and faces of their own (third playtest)

- **Events happen in front of you.** When an event needs people, they're there: a fight in the cloister puts you
  round the corner with the two of them against the wall, one pinning the other, before you choose; a confession,
  a request or a price is made by someone standing in front of you, and the camera frames them. Afterwards they
  go back to what they were doing. (`GW.people.stage` / `unstage`; `face()` and the brawl in `js/director.js`.)
- **No more processions.** Students leave at different moments, walk at their own pace, and go in twos and threes
  with friends side by side; paths wander a little instead of following one line. Each student has their own gait:
  a quicker or slower step, more or less arm swing, a slouch or a straight back, a sway, and some walk with their
  hands clasped behind them or arms folded.
- **The tousled hair no longer shows scalp at the temples.**
- **Faces of their own.** Every student's head is shaped differently (cheekbones, jaw width and length, brow, nose
  size and length) and the painted face varies too (eye size, spacing and tilt, the arch of the brows, mouth width).
  Some wear spectacles or earrings. Two new hairstyles: a **bob** and a **braid**.
- **Clothes of their own.** Robe length, hood, cape or bare shoulders, the clasp (chain, brooch or cord), the colour
  of the kimono beneath, narrow or bell sleeves, scarves, waistcoats, gloves, satchels and boots all vary.
- **Twenty more hair colours**: natural shades (raven, mahogany, copper, strawberry, honey, sandy, steel, white) and
  uncanny ones (gold, orange, coral, scarlet, wine, plum, lilac, blush, peach, cobalt, indigo, cyan), in the creator
  and among the students.
- **Character creation** has the new hairstyles, a **Face** row (Fine, Sharp, Strong, Soft, Long) and **Spectacles**.

## Sitting down, and a quality-of-life pass (second playtest)

- **Sit anywhere there's a seat** (`js/seat.js`): the hall benches, the library chairs, the schoolroom desks and the
  stone benches in the quad. Walk up to a free one and a **Sit** button appears (a small second button above the main
  one, so it never fights with *Talk*). Push the stick to get up again.
- **Eat at mealtimes.** At breakfast, dinner and supper in the hall the button reads **Sit and eat**: a plate of
  something (porridge, eel pie, venison if the high table left any), and whoever's beside you passes remarks.
- **Sit a while** lets the hour go by quickly until the next bell, or until you touch anything.
- **People come and sit by you.** While you're sitting, someone who likes you, wants something from you, or means
  to needle you may take the seat next to yours ("Mind if I sit?") and start a conversation. They stay a while
  afterwards before going back to what they were doing. The conversation camera frames the two of you from across
  the table.
- Students sit on the quad benches in their free time too, alone or two and three together.
- **Conversations wait for you.** A line stays up until you tap; only the run into a set of choices carries on by
  itself. The ▸ shows whenever a tap will move things on.
- **The dormitory has a door to the quad**: a tall arched door with a lamp over it. Students walk to the
  door and go through it, rather than into the wall; arrivals come in through it too.
- **The objective marker** stays put: off screen it sits on the nearest edge and points the way (it used to jump to
  the top-left corner when its bobbing animation overrode its position).
- Toasts that arrive mid-conversation appear at the top of the screen, clear of the face you're talking to.
  A nameplate gives way to anyone else's speech bubble.

## The first day, and a feel pass (after the playtest)

The first five minutes were a walk round an empty afternoon. Now:

- **A guided first day** (`js/prologue.js`):
  - One of your cousins comes across the quad to meet you. You choose how to take them: truce, caution, or "it'll be me". They tell you where your room is.
  - In your room, a note on the pillow: *"Don't drink what they pass you at supper."*
  - At the dusk bell comes the **welcome supper**. The Provost lays out the stakes: merit, the Standing, the cull and the Tally Stone. Then a student from a rival house mocks yours in front of the whole hall.
  - You answer with Grace, Guile or Nerve, each shown with your own number, or you let it go. Someone from a friendly house speaks up for you, and becomes your first ally.
  - Then a cup comes down the table: drink it, pass it to your tormentor, or pour it away.
  - The evening asks you to meet three of the year.
- **Students are solid.** You stop against them instead of shoving them about. Walking into someone gets a look and a word: "Watch it", or worse from someone who hates you. The masters and proctors don't move for anyone.
- **Nameplates.** The student you're facing shows their name and how they feel about you, or only their house if you haven't met.
- **The arrival plays over the academy**, a slow sweep round the quad that settles over your shoulder, instead of black cards.
- **Readability:**
  - Result toasts have a dark pool behind them, so they read over pale stone.
  - Tips wait until a toast has been read.
  - In conversation you step back to speaking distance, so the camera can see their face.
  - Lessons show the room behind the mini-game.
- **Eight green hair colours** join the uncanny set.

## Playtest fixes (after Phase 9)

- **Arrival day is free.** Lessons start on day 2. On the first afternoon the year is settling in: some are in the quad, some in the dorm, a few in the hall or library. The objective line says "Settle in · lessons begin tomorrow".
- **Character creation keeps your place.** Picking a house, a colour or a god no longer jumps the list back to the top or replays its fade. Changing tabs still starts at the top.
- **Uncanny hair.** Eighteen unnatural colours join the ten natural ones: snow, silver, ice, sky, midnight, violet, lavender, rose, magenta and crimson, and eight greens (forest, moss, emerald, jade, teal, mint, seafoam, lime). About one student in four wears one. Brows follow the hair, a little darker.

## What's in Phase 9 — ship
<img src="icons/icon-512.png" width="160" align="right" alt="The app icon: the faceless statue of the Unseeing, haloed by the rose window">

- **An app icon**, rendered from the game itself: the faceless bronze hood of the Unseeing,
  haloed by the Great Hall's rose window at night. A full set: 1024 for the stores, 512 and 192,
  maskable versions for Android's shaped icons, the iPhone home-screen icon, favicons.
- **Balance.** Simulated years showed the cull was close to impossible to survive: the other
  students' scores ran up towards perfect by the second term. Now the year averages about 0.4
  at the start and 0.55 at the end, each student has a lasting drive (some work, some coast),
  and the field spreads out. Averaging *poor* in lessons gets you culled by the second term;
  *adequate* keeps you mid-table; *excellent* puts you at the top. Skipping lessons still costs
  about ten merit a time.
- **Battery**: the world is drawn four times a second behind the journal and twelve behind the
  menu (both pause the game), and the *Battery saver* option holds play to 30 frames a second.
  Sound already stops when you leave the app.
- **Saves you can't lose**: the game saves the moment you leave the app (a phone may close it
  in the background), keeps a second copy from the start of each day that it falls back on if
  the save is ever damaged, and carries a version number with a step for each change, so a
  year begun in an older build opens in a newer one.
- **Checked**: offline play with the network cut (all 44 files cached, icons included); 30 draw
  calls and 23k triangles in the busiest scene; about 0.1 ms of game logic per frame; a whole
  year's save is under 30 KB. The statue's face is a void again (the bronze showed through), and
  crows sit properly on its shoulders.

## What's in Phase 8 — feel
The Academy now has weather, birds, a score and a voice, and it teaches you itself.

![Snow on the quad, in the Term of Frost](screenshots/snow.png)

- **Weather**, a different sky each day, dealt from the year's seed: the Term of Ash is grey and
  wet, the Term of Frost brings snow, the Term of Embers brings storms; morning fog lifts by
  mid-morning and comes back at dusk. Rain streaks past the camera and darkens the stones into
  puddles; snow drifts down, settles on the lawns and dusts the flags, and melts again; storms
  flash and thunder. Cloud flattens the light and hides the stars. The weather is on the clock
  (*The Cloister Quad · Rain*), the dawn bell says what the day will bring, and the curfew bell
  says whether the night will hide you: **fog, rain and snow cut how far the proctors can see**.
- **Crows** on the merlons, the gatehouse, the tower ledges, the buttresses, the dead trees, the
  benches, the statue's shoulders and the lawns. They peck and hop and turn their heads; come
  close or run and they go up cawing, wheel over the quad and settle elsewhere. Most go to roost
  at night. And over a death nobody has found yet, a few of them circle, low and patient.
- **A score**, made as it plays: a slow piece in D minor (pad, bass and wandering bell notes)
  whose mood follows the day: the title, daylight, the hall at meals, night, the end, silence in
  lessons, and a heartbeat when you're out after curfew or being watched. Under it, **the air**:
  wind outside (stronger at night and in storms), rain on the stones, muffled once you're
  indoors, and a low room tone within. *Music: on/off* is in the menu.
- **Voices**: as someone's words appear, a soft murmur in their own pitch, so you can hear who's
  speaking.
- **The art**: a warm halo round every candle and brazier, dust turning in the window light of
  the hall, the schoolroom and the library, mist lying on the quad at night and in fog, fallen
  leaves under the dead trees, ivy climbing the south wall and the towers.
- **The first day teaches itself**: a short note appears the first time something matters
  (walking, your next duty, talking, your lesson, examining, the journal, merit and the cull,
  curfew, the proctors' eye, the bells), points at the thing it's about, and goes once you've
  done it. Each is shown once. *Tips: on/off* in the menu (turning them back on shows them all again).

## Juice and polish (after Phase 7)
The game now answers back.
- **Sound**, all made on the phone as it plays (no sound files): the Academy's bronze bell at every
  hour (three strokes at curfew), footsteps on gravel and stone, doors, the page turning, steel on
  steel in the duel, chimes for a right answer, a low swell when something terrible happens, and
  a warm chord when someone is drawn to you. *Sound: on/off* is in the menu.
- **Rewards you can see**: merit, skills and your place in the Standing float up when they change
  (*+5 merit*, *Lore +1*, *▲ 3 · 12th in the Standing*), and the clock glints.
- **Lessons hit harder**: sparks on a clean parry, a shove and a beat of stillness when you're
  struck, a streak counter, a note for each courtesy, and the master's verdict stamped across
  the screen at the end.
- **The camera** shakes at the bell, at a body, at being caught, and widens a little when you run.
- **A new day** is announced across the middle of the screen, with the term and the days to the
  trial. Panels rise into place, choices arrive one after another, buttons give under the thumb,
  and the ending reads itself out a line at a time.
- Phones set to reduce motion get the quiet version.

## What's in Phase 7 — the year
One year: thirty days, three terms, forty heirs, eight houses, eight seats.
- **Make yourself at the gate**: a name, one of the eight houses (your cousins are its other
  four heirs, and its friends and enemies become yours), a look, and a patron god whose small
  boon bends the year your way. The house's skill and the god's skill both get you a head start.
- **Term trials** on days 10, 20 and 30: the afternoon is spent in the quad in front of the whole
  year. Pick your subject and see where you place.
- **The cull**: at dawn after the first two trials, the bottom four in the Standing go home. The
  journal marks who's *below the line*, and that might be you.
- **Graduation**: after the last trial, the best of each house goes home as its heir. Beat your
  cousins, or be the spare.
- **Endings with an epilogue**: who you killed and whether anyone knew, who you loved, who stood
  by you and who sold you, which cousins are left, how many of the forty went home.
- **Another year**: every new year deals a new cast with new secrets and grudges, and the
  title screen remembers the years you've played.

## What's in Phase 6 — hearts and knives
Everyone wants something, and everyone is hiding something.
- **Lovers**: someone drawn to you can be asked to walk out with you (it's among the choices at
  the bottom of a conversation). Steal moments alone; toast them at a feast. They'll do you
  favours, swear for you at an inquest and tell you other people's secrets. They also hear
  about every flirt, and a jealous lover comes to have it out with you.
- **Secrets**: every student has one. Learn it from gossip, a confidence, a lover, a pact, a
  confession, or by searching their room in the dormitory while they're out (*Search a room…*
  in the dormitory corridor). Then **hint at what you know** to put them under your thumb,
  or **say it out loud** (or spread it) and let the year do the rest. The worst secrets get
  people sent home.
- **Pacts**: swear an oath on blood with a friend who trusts you, and trade secrets. They'll
  swear for you and do you favours; now and then they'll ask something back, by a day.
- **Betrayal**: the ambitious, the cunning, the jealous and the wronged may sell you: to the
  proctors (your latest case opens again), or to the year (your secrets get out).
- **Events**: feasts every sixth day, the Provost's trials, funerals at the Tally Stone, love
  letters, confessions, a witness wanting their price, a beating in the dark.
- The **journal** shows your ties and the secrets you hold on each person's card, and a
  *Hearts and knives* box on the Standing page.

## What's in Phase 5 — blood
The Academy doesn't mind killing. It minds being made a fool of.
- **Your father's knife** is in your trunk. Take it, and **Draw your knife** appears among the
  cruel things you can do in a conversation; it tells you who could see. Then a short struggle
  (tap in the gold, three times before you miss three). If it goes wrong they get away, and
  they'll talk unless they love you or fear you more than the rope.
  While it's on you a small dagger shows under the menu button (red and pulsing once it's bloody);
  tap it for where it is and what being caught with it would cost.
- **Accidents**: after
  winning a duel, one touch too many (Blade): the crowd decides what it saw. An accident leaves
  no blood, and an inquest that finds little against you rules it misadventure.
- **Poison**: with Lore 16 the herbals in the library give you one vial at a time; lace a honey
  cake and give it. They don't wake up.
- **Hiding it**: a body near a dark corner can be dragged into it ("Hide the body"); one in the
  open is found by the next person to come by. Blood on your sleeves is seen by anyone who comes
  close until you wash at the basin in your room. A bloody knife left in your trunk is evidence;
  slide it under someone else's door instead.
- **The inquest**: a bell out of turn calls the year to the Great Hall. The Provost reads out the
  evidence against you, and you can ask a friend who promised to vouch to speak for you, point
  at someone else, keep quiet, or confess. Suspicion over sixty takes you before the Tribunal;
  a student over sixty is hanged.
- **The Tribunal**: plead innocence, blame the likeliest suspect, or confess. Grace and Guile
  help. Being found ends the year.
- **The others** kill each other now and then, and the inquests are called the same way. One of
  them may come for you, alone and in the dark; a friend may warn you who. Fight or run.
- **Duels**: challenge someone (or be challenged) to three touches in the ring. Parry the
  incoming cut at the side the ring closes on, watch for feints, then tap the gold on their chest
  to riposte.
- The **journal** marks the dead, and the Standing page has a *Blood* box: suspicion, open
  cases, what you're carrying, and who means you harm. A red line under the clock warns you when
  someone could notice.

## Polish pass (after Phase 4)
A sweep for bugs and rough edges across the whole game:
- **Camera indoors.** Just inside a door or with a wall at your back, the camera now climbs and
  looks over your shoulder into the room, instead of filling the screen with the back of your
  head. It never ends up inside a wall.
- **Controls.** A tap anywhere reads on, including the lower left where the stick lives (the
  stick only appears when you can walk). The stick lets go if the phone is turned, locked or
  switched away mid-drag. Begin and Continue can't fire twice, and *Start the year again*
  asks for a second tap.
- **Curfew.** The bell no longer strands you in a half-closed conversation; the proctor waits
  until you've finished. Studying late, or reopening the game, no longer lets you stay in a
  shut room all night. Reading a card or talking freezes the proctors' suspicion instead of
  wiping it.
- **Time skips** (study, practice, sleep, a lesson) always ring the bells they pass and tell
  you what happened, absences and favours included.
- **Favours.** A friend who kept watch is thanked only if you were actually out; a favour that
  ran out no longer stops anyone offering it again; people you're on good terms with can be
  asked and say no, or "not again so soon".
- **Gossip.** Friends of the person you wronged speak as friends, and strangers don't claim to
  be. A leaked confidence is about what you actually said, and makes the next morning's talk.
  Your notes are updated when two people fall out. Fellow Hallorans call you *cousin* and don't
  sneer at their own house.
- **The Standing** is only redrawn at dawn, and the journal says which figure is which. The
  other students' skills stop at 100, as yours do. Study tires after two hours a day.
- **Fixes:** a rare crash when many students were on screen; the corner turrets of the quad
  can no longer be walked into; panels and menus fit (and scroll) on the smallest phones; the
  offline copy is replaced whole when the game updates, never half old and half new.

## What's in Phase 4 — bonds
- **More to say.** Once you've met someone: *Ask…* (about them, the others, the Academy),
  *Be friendly…* (pass the time, flatter, confide in them, give a gift), *Be cruel…* (mock,
  threaten), *Flirt*, and *Ask a favour…*. Each works once a day per person, and how it lands
  depends on their two personalities, and on your Grace, Guile or Nerve against theirs.
- **Four feelings.** Every student holds Affinity, Trust, Fear and Attraction towards you. Their
  greetings, the things they call out as you pass, and whether they'll talk to you at all follow
  from those.
- **They remember, and they talk.** What you do in front of people is seen by everyone nearby
  and passed on to their friends at every bell. A friend of someone you mocked will tell you
  exactly what they think of it; their rival might thank you. A confidence told to the wrong
  person gets out.
- **They come to you.** Rivals and the cruel taunt you in public (laugh it off, answer in kind,
  step in close, or walk away, and everyone watching remembers which); friends ask you over;
  admirers seek you out; people you've frightened try to make peace.
- **Gifts**: honey cakes from the end of the east table in the hall at mealtimes, books from the
  library desk. Different people like different things.
- **Favours**: a friend who trusts you (or someone afraid of you) will vouch for you if you're
  caught after curfew, answer your name at roll call, or keep watch for proctors tonight. They
  may not keep their word.
- **The year's own web.** The students spend their days together and form friendships, fall
  out, make rivals and break up, a little each day. Cliques grow and split, and so who walks
  with whom changes. The news is in your journal (and on your lips at breakfast).
- **The journal** now shows how far each person trusts, fears or is drawn to you, what passed
  between you, the talk at breakfast, what the year says about you, and what's in your pockets.

## What's in Phase 3 — the school day
- **The day runs on bells.** Dawn, morning lessons, midday meal, afternoon lessons, supper at
  dusk, your own evening, then curfew. The line under the clock always says where you ought to
  be, and a gold mark hangs over the way there.
- **Six places**: the quad, the Great Hall (long tables, the high table on its dais), the
  schoolroom, the library, the dormitory corridor with a door for every first-year (their names
  on the plates), and your own room. Doors are barred when a place is shut.
- **Everyone moves.** At each bell the students get up and go where their timetable, their
  friends or their temper sends them: they file out of one door and in at another, sit down at
  desks and at supper, line up for drill. A few skip lessons; a few are out after curfew.
- **Five lessons, five mini-games**, each about a minute and kinder as your skill grows:
  *Swordcraft* (parry the master's cuts), *Histories* (answer before the sand runs out),
  *Ciphers* (follow the seal under the cups), *Courtesy* (repeat the master's forms), *The Vigil*
  (keep a candle flame steady through the night's frights). Do well for skill and merit;
  arrive late and lose some; miss it and lose more.
- **Free time**: study in the library, practise at the dummies, talk, or wander.
- **Curfew**: after the curfew bell you belong in your room. Masked proctors walk the quad with
  lanterns; the eye at the top of the screen fills while one has seen you. Fill it and you're
  marched back to your room and docked merit. The statue hides you.
- **Sleep** in your own bed to skip to dawn. Each dawn the Standing board is redrawn.
- **The Standing**: everyone in the year ranked by merit, with who rose and who fell,
  on the notice board in the quad and in the journal, with your skills and the week's lessons.

## What's in Phase 2 — the cast
- **Thirty-nine other first-years**, dealt from the year's seed: eight houses (Halloran,
  Ashgrave, Morrow, Thornwick, Corvane, Aurel, Pell, Rook), five heirs-in-contention from each
  (you are the fifth Halloran). Each student has a name, a house, two personalities out of
  fourteen, a face, hair, colouring and build of their own, friends, rivals and sometimes a
  secret sweetheart. A new year deals a new cast.
- **Students in the quad**: a different handful out at each bell. Friends stand in circles
  talking and take turns; loners lean on the cloister piers, read the notices, pray at the
  statue, hack at the dummies or wander. At each bell some leave by the hall, dormitory or
  library doors and others come out. They step out of your way, turn their heads to watch you,
  and turn to face you if you linger. They say things as you pass.
- **Talking**: walk up to someone and press **Talk**. Introduce yourself one of four ways
  (each personality likes some and hates others), then ask about them, about the others,
  about the Academy, or pass the time. Each works once a day per person.
- **Affinity**: what each student thinks of you, from −10 to +10.
- **The journal** (the button by the menu): everyone you've met with a portrait, how they
  feel about you, what you've learnt about them; people you've only heard of; the houses.
- **Performance**: each character is welded into three skinned meshes (from about 130
  pieces), models are built one per frame and kept for reuse, and distant students throw no
  shadows. A full quad of twelve students draws in about 45 calls.

## What's in Phase 1
- **The Cloister Quad**: the Great Hall with its rose window and towers, cloister walks on
  both sides, the gatehouse, the statue of the Unseeing ringed by braziers, four dead lawns,
  the notice board, the Tally Stone and the training ground.
- **The protagonist**, walking and running, with collision.
- **The clock**: time passes (one academy day is 16 real minutes for now), seven bells divide
  the day, and the light moves through afternoon, dusk, night and dawn. Windows and braziers
  come alive after dark.
- **Eight things to examine**, which carry the first scraps of the story.
- **A title screen, an arrival scene, a pause menu.**
- **Phone plumbing**: automatic graphics level, screen kept awake while playing, full screen
  where the phone allows it, install to the home screen, offline play.

## How the code is laid out
Plain JavaScript and Three.js, no build step. Everything hangs off one global, `GW`.

| File | What it does |
|---|---|
| `js/core.js` | Seeded random numbers, the saved game state, the clock and its bells |
| `js/fx.js` | Juice: the sound synth (bells, steps, chimes, clangs, crows), camera shake, flashes, floating rewards, the day banner |
| `js/music.js` | The generative score and its moods, wind, rain and room tone, the murmur of voices, thunder |
| `js/input.js` | Touch turned into "move, look, zoom, act, tap" |
| `js/build.js` | Tools for building low-poly architecture and merging it into a few meshes; painted textures |
| `js/world.js` | The places, and moving between them: only the one you are in is in the scene; collision; routes for walkers |
| `js/quad.js` | The Cloister Quad: geometry, doors, things to examine, where people stand |
| `js/interiors.js` | The Great Hall, the schoolroom, the library, the dormitory corridor and your room |
| `js/sky.js` | Sky, sun, moon, stars and the light at each hour |
| `js/weather.js` | Each day's weather from the seed; rain and snow drawn on the GPU; cloud, fog, lightning; what it does to the proctors' sight |
| `js/crows.js` | The crows of the quad: perches, pecking, taking flight, wheeling, roosting, circling the unfound dead (three instanced meshes) |
| `js/character.js` | Builds any character from a "look" (skin, hair, eyes, face, house colours, build); paints faces. The protagonist is the default look (also shown by the viewer in `../protagonist/`) |
| `js/anim.js` | Walking, running, idle poses, looking and gesturing, for everyone |
| `js/player.js` | The protagonist's movement; the follow camera |
| `js/cast.js` | The houses and what they think of each other, and dealing out the year's students (and their gods) from the seed |
| `js/lines.js` | Everything the students say |
| `js/schedule.js` | The timetable, where every student is at each bell, doors open and shut, merit and the Standing |
| `js/people.js` | Students in the place you're in: seats, desks and circles, coming and going at the bells, barks |
| `js/staff.js` | The masked masters and proctors; patrols, lanterns, and being seen after curfew |
| `js/talk.js` | Conversations: everything you can say and do to someone, and students coming up to you |
| `js/bonds.js` | Trust, fear and attraction; the students' web of friends and rivals, day by day; gossip about your deeds; favours; the news; your reputation |
| `js/journal.js` | The journal (people, rumours, the Standing, the houses), and portraits drawn from the models |
| `js/games.js` | The five lesson mini-games, the duel and the struggle |
| `js/blood.js` | Deaths, bodies, blood and the knife, poison, witnesses and evidence, inquests and the Tribunal, the others' killings, being hunted, duels, endings |
| `js/hearts.js` | Lovers and jealousy, everyone's secret, leverage and exposure, pacts and their asks, betrayal |
| `js/director.js` | The event deck: feasts, trials, funerals, letters, confessions, prices, pillow talk, brawls |
| `js/year.js` | The calendar of terms, term trials, culls, graduation, the patron gods, your house in every line, endings and their epilogues, the chronicle of years |
| `js/create.js` | Making yourself at the gate: name, house, look and god, with you turning on the gravel |
| `js/day.js` | Living the day: doors, lessons, studying, practice, sleep, bells, curfew and being caught |
| `js/ui.js` | Clock, act button, bell toasts, text cards, screens |
| `js/tutor.js` | The first day's tips: when each appears, what it points at, when it's done |
| `js/seat.js` | Sitting: free seats nearby, sit and stand, eat at mealtimes, sit a while; who comes to sit by you lives in `people.js` |
| `js/say.js` | The words: varied lines for you and for them, what each student calls you, your cousins' places in the family, what's on each student's mind, where-and-when remarks, and what bystanders put in |
| `js/idle.js` | Things that happen while you're doing something else: sitting, eating, practising, at your desk, at the herbals. |
| `js/now.js` | The day at a glance: tap the clock for what's next, what's hanging over you, who's looking for you, the day's bells and what's coming |
| `js/court.js` | The court: the case, the balance and the verdict at the top of the screen during an inquest or trial |
| `js/who.js` | Who's who: profile cards at the top of the screen for the people in a conversation or an event |
| `js/prologue.js` | The guided first day: the cousin at the gate, the note, the welcome supper (rival, ally, the cup), meeting the year |
| `js/main.js` | Start-up, the loop, the flow between screens, graphics level and other phone housekeeping |
| `lib/three.min.js` | Three.js r149, bundled so the game needs nothing from the internet |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install to home screen and offline play |

For testing: add `?skip` to the address to jump straight into play, `?hour=21` to set the time,
`?day=3` the day, `?place=hall` where to start,
and `?q=high` or `?q=low` to pin the graphics level. A keyboard and mouse also work (WASD, drag,
E, Esc), purely so the game can be tested without a phone in hand.
