# The Unseeing: design document

*Working title. A choice-driven visual novel built on the Godsworn premise: a single year at an academy where the heirs of the great houses are taught to rule, and are quietly allowed to kill each other, so long as nobody sees.*

This document is the reference for writing and building the game. It is written to be pasted whole into a writing chat as context. The section **For the writing chat** at the end gives the working rules in short form.

Everything here is a proposal unless it is marked as settled. The **Open questions** section lists the decisions that still need the author.

---

## 1. The pitch

You are sent up the hill to the Academy in a dead cousin's name, with your hair dyed green on the road. Five come from each of the eight great houses, and one goes home as heir. The gate shuts behind the cart, and it does not open again until the year is out.

In the year that follows you will fall in love, swear on blood, trade secrets in the dark, and stand at the Tally Stone while names are cut into it. Every bond you make is a weapon, and you are holding the wrong end of some of them. People you trust will sell you. You will sell some of them. The game remembers all of it.

There are many endings and most of them are bloody. A very few are clean.

**What kind of game it is**
- A visual novel: backgrounds, character sprites with expressions, CG stills for the big moments, text, and choices.
- Choices branch the story, and an unlockable **flowchart** shows the paths you have taken and the ones you haven't.
- At its heart is romance and bond-building set against betrayal. Love is the thing most worth having in the Academy, and the thing most dangerous to give away.
- Play time is 6 to 10 hours for one run, and 30 hours or more to see most of the chart.

---

## 2. What is kept from Godsworn, and what is new

**Kept (settled): the general premise.**
- The Academy on the hill; the one-year term; the gate.
- **The eight great houses of Godsworn**, with their mottos, colours, reputations and marks (§4). Each sends five candidates; one heir is named per house at graduation.
- The unwritten law: killing is permitted so long as nobody sees. A killing that is *witnessed and proved* is murder, and murder hangs. "Unseen is unjudged" is cut into the plinth of the Unseeing.
- Masked staff; the Provost; the proctors; the Master-at-Arms; the Chaplain.
- The Tally Stone, where the names of the dead are cut.
- The gods called the Unseeing, and "swearing" to them.
- Blood pacts between students.
- The Standing (a ranking board), the cull at the end of each term, and graduation where the heirs are named.
- Inquests, hanging at dawn on the gallows behind the chapel, duels in a chalk ring, trials of blade and grace, the feast, funerals.
- The tone: gothic, dry, restrained, cruel in small ways, funny now and then.

**New (settled):**
- **An entirely original cast.** None of the Godsworn students appear, and no names are reused.
- **The protagonist is a Thornwick.**

**New (proposed):**
- A fixed protagonist with a written voice and a secret.
- A hand-authored plot with a spine, routes and a central mystery.
- Forty students as in Godsworn, but only 14 named, and 6 romanceable. The rest are background and names on the board.

---

## 3. Design pillars

1. **Every bond is a weapon.** Friendship, love and pacts all create *leverage*, and leverage cuts both ways. The player should never be quite sure whether they are being loved or handled, because the characters often aren't sure either.
2. **Nobody sees.** The law turns every scene into a question of *who is watching*. A conversation in the chapel is not the same as one in the cloister. Witnesses are the true currency of the game.
3. **Betrayal is fair.** When someone betrays the player, the signs were there on a careful reading: a tell, a lie that didn't fit, a letter from home. On replay the player should say "I should have seen it", never "that came from nowhere".
4. **The game remembers.** Characters refer to what you did weeks ago. Kindness and cruelty both pay out late.
5. **Death is permanent.** Any named character can die, love interests included. The story carries on without them, and their chair stays empty.
6. **Blood has weight.** Violence is sudden, brief and concrete. It is never played for spectacle, and every death costs something.
7. **Young and beautiful, and doomed.** The cast are eighteen or nineteen: attractive, vain, clever and frightened. It is a romance as much as a tragedy.

---

## 4. The world

### The Academy
- A great grey college on a hill above a river town. Its gate, chapel, Great Hall, library, cloister and quad are surrounded by a wall too high to climb (people have tried).
- Older parts lie beneath: cellars, an ossuary, the old duelling ring, and a cistern.
- The seasons run from late autumn to spring. Fog and frost, then snow, then the thaw that brings the bodies out of the drifts.
- The year is taught in two sections of four houses. Thornwick sits with Halloran, Ashgrave and Morrow; the other four houses are met at meals, in chapel, in the ring, and after dark.

### The Concord: why the killing is allowed
- Three hundred years ago the great houses nearly destroyed the kingdom in a war of succession. The **Concord** ended it.
- Instead of war, each house sends its candidates to the Academy for a year. Whatever happens there is not grounds for a feud: no vendetta may be carried out of the gate.
- In theory the Academy teaches rule: law, rhetoric, the blade, histories, grace.
- In practice, the houses learned long ago that a rival heir who dies on the stairs cannot inherit. The law of the Academy has one clause the houses care about: *unseen is unjudged.*
- **A seen killing is murder.** An inquest tries it, and the guilty hang. An unseen killing is, officially, an accident. So everyone learns to kill quietly, and to watch.
- An heir is sworn to their house at twenty. Graduates have a year or so to survive before then, and many don't.

### The Unseeing
- The gods of the realm are blind. They are called the Unseeing because they judge the heart and not the act.
- To **swear** is to make a vow before them, at night, in the chapel. It is a private act of faith, and a fashionable one. "Have you sworn yet?" is the year's first question.
- A broken oath is believed to leave a mark that the devout can see in the eyes. Whether that is true is never confirmed.
- The staff's masks are the gods' blindness made visible: a masked proctor does not see, officially. That is the joke the whole Academy runs on.

### The staff (original, masked)
- **The Provost:** the head of the Academy. Unhurried, courteous and tired. He was once a student here, and his own year's names are on the Stone. He is the keeper of the central secret.
- **The Proctors:** masked, numbered rather than named, and everywhere until you need one. They count the students at every dawn and write down the new number without asking why.
- **The Master-at-Arms:** unmasked by privilege. Blunt and fair, and the closest thing to a decent adult in the place. Runs the ring and the trials of the blade.
- **The Chaplain:** keeper of the chapel and of oaths. Hears confession, and may sell it.
- **The Physician:** signs the certificates of accidental death in a beautiful hand. Has a professional interest in the Thornwicks, and a professional fear of them.
- **The Registrar:** keeps the Standing board, the roll, and the red pen for the cull.

### The eight houses (settled: as in Godsworn)
Each house has a motto, a colour, a reputation, and a **mark** that every member wears, so the player can tell the houses apart at a glance. Each mark varies from person to person.

| House | Motto | Colour | Reputation | Mark |
|---|---|---|---|---|
| **Halloran** | Steady hands. | Slate blue, worn gold | Steady, honest, and lately rather poor, which the others have noticed. Plain wool, visible mending | **The Halloran knot**: a cream neckerchief checked with slate blue, tied on by family the day they leave home, so steady hands bring them back |
| **Ashgrave** | We endure. | Ash grey, silver | Old, cold and patient. They held the northern passes while the others were still herding goats, and never let anyone forget it | **Northern pallor**: pale hair, every one of them (platinum, ash, steel, flaxen) |
| **Morrow** | Blood remembers. | Blood red, gold | Soldiers and duellists. A Morrow never forgets a slight, and never lets one go unanswered | **Blood-dipped**: the ends of the hair dyed red on the night of their first duel |
| **Thornwick** | Patience has teeth. | Wood green, bronze | Poisoners, physicians and gardeners, which they insist are the same trade | **Green hair**, every one of them: mint, moss, lime, emerald, forest |
| **Corvane** | Seen, not heard. | Violet, silver | Spymasters to three dead kings. Nobody has ever caught a Corvane lying, which is exactly what worries people | **The painted mask**: a band of violet-black paint across the eyes |
| **Aurel** | Let them look. | Gold-ochre, gold | The richest of the eight, and the most beautiful, if you ask them. Everyone does | **Gold leaf** on the face: flecks on the cheekbones, a line on the lids |
| **Pell** | By tide and toll. | Sea teal, copper | Merchant blood that bought its way into the peerage two generations ago. The others haven't forgiven them for it, or for being right about money | **A copper ring in the left ear**, sailors' money to pay for a burial if the sea gives the body back |
| **Rook** | Nothing given. | Rust, iron | Bandits made lords by a desperate queen. They still keep the manners of the road, and pay their debts in teeth | **A black rook feather**, worn in the hair, at the collar or on a belt |

**How the houses get on**, before anyone says a word. This sets the starting Trust of whole houses towards the player:
- Thornwick is **warm with Corvane** (old allies: one house knows what is in the cup, the other knows who poured it).
- Thornwick is **cool with Aurel** (an old quarrel over a poisoned Aurel bride, never proved).
- Among the other houses:
  - warm: Halloran and Pell, Ashgrave and Corvane, Pell and Rook, Morrow and Ashgrave;
  - cool: Halloran and Morrow, Halloran and Aurel, Ashgrave and Pell, Morrow and Rook, Aurel and Pell, Corvane and Aurel.

### House Thornwick, the player's house
- **Seat:** the Thornwood, an old forest with a house in it, more glasshouse and still-room than castle. The family has always lived on what grows: medicine for kings, and the other thing.
- **The greening.** Thornwick children are taken into the wood at seven and come back with green hair. Officially it is the wood's doing. In truth it is a dye, made from thornwort to a family recipe. It must be renewed every month or the roots grow out, and the five Thornwicks at the Academy do it together, in their rooms, on the first night of each month.
- **What the others assume:** that every Thornwick carries poison. When someone is poisoned, the year looks at the green heads first.
- **What Thornwicks are taught:** that a knife is for people in a hurry. Patience has teeth.
- **The Grandmother:** the head of the house, never seen, always writing. Her letters come wrapped in leaves, and you learn to read which leaf means what.

### The year
- **Prologue:** the cart up the hill.
- **Ember Term** (late autumn): arrival, first blood, the first cull.
- **Frost Term** (deep winter): the Midwinter Feast, alliances harden, the second cull.
- **Thaw Term** (early spring): the endgame and the last week.
- **Graduation:** the heirs are named and the gate opens.

The year opens with 40 students. By graduation between 15 and 20 remain, depending on the player.

---

## 5. The protagonist

**A Thornwick (settled).** Proposed: a fixed protagonist with a name the player may change. The player chooses pronouns, and every love interest is open to any protagonist.

**The secret: you are not who you say you are.**
- The Thornwick candidate was meant to be your cousin, **Aldous Thornwick**. He was sickly and kept apart in the house's physic-wing all his life, so few people outside the wood ever saw him. He died of a fever three weeks before the cart came.
- The Grandmother could not afford to lose a place among the five, so she sent you up the hill in Aldous's name. You are a poor relation: the illegitimate child of a dead Thornwick son, raised on the edge of the wood among the gardeners.
- **You were never greened.** The Grandmother dyed your hair herself, on the road, the night before the gate. You carry a small jar of thornwort to keep it up, and not enough of it.
- Your roots are a clock. Each month's greening, done alongside your housemates, is a scene of danger. If your jar is stolen or spilled, the colour fades, and the year starts to look.
- If you are exposed, the fraud breaks the Concord. That means the cull at best and the gallows at worst. It also disgraces House Thornwick, which gives each of your four housemates a reason to protect you and a reason to destroy you.

**The Grandmother's gift.** At the gate she presses a stoppered vial into your hand: "For the year." She doesn't say what is in it. It might save one life, or end one. The player can find out, use it, give it away, or carry it to the end unopened, and each of those matters.

**Why the secret matters**
- It gives the player something to protect from the first scene, and something others can use against them.
- It makes every confidence a risk. Telling a lover the truth is the most intimate act in the game, and the most dangerous.
- It ties into the central mystery: someone at the Academy knew Aldous was dead before you arrived.

**What being a Thornwick gives the player**
- **Lore** of plants, physic and poison. Many scenes have an extra choice only a Thornwick would see: what is in a cup, what a smell means, what a wound needs.
- **Suspicion.** Every poisoning points at you first.
- **Patience.** Thornwick routes to power are slow and quiet: waiting, watching, the right dose at the right time. The blade is there if you want it, but your house will think less of you for it.

**Voice:** dry, watchful, quick, more frightened than they let on. They notice hands, doors, and what grows in the cracks of the cloister. They are funny under pressure, and they make the player's choices feel like *their* choices.

---

## 6. The central mystery: the Ledger

Under the romance and the knives runs one question: **why does the Academy really allow this?**

**The answer (for the writers, never stated outright before the late game):**
- The masks have eyeholes. The staff see everything.
- Every killing, every affair, every pact and every lie is written down in the **Black Ledger**, kept in the Provost's tower.
- At graduation, each house is quietly sold what the Ledger holds on the *other* houses' heirs.
- So every heir leaves the Academy owned. The Concord's peace is held together by blackmail, not by law. The Unseeing see after all.

**The mystery threads**
- **The Count.** At the gate a proctor counts the arrivals and writes one number too many. All year the dawn count is sometimes wrong in the wrong direction: there is one more student than there should be.
- **The Twice-Seen.** Someone has seen your fraud and says nothing. Notes arrive under your door from the start, warning you, and they are written in Aldous's hand.
- **The Provost's year.** His year's names on the Tally Stone include his own lover, and he cut that name himself.
- **The Ledger** itself, which can be found, read, stolen, burned, or used.

**What the player can do with it**
- **Ignore it:** most endings.
- **Expose it:** the Academy falls, and so do the houses with it. This is a war ending.
- **Steal it:** you leave as the most powerful person in the realm, and the loneliest.
- **Burn it:** the true ending. It needs the right bonds intact, and it costs someone.

---

## 7. Structure and the flowchart

### Shape: a common trunk, routes, and set pieces that always happen
- A fully branching tree explodes beyond any budget. The game uses **delayed branching** instead:
  - The **common route** runs through the Prologue and Ember Term. Your choices there set flags and bonds, and decide which route opens at Midwinter.
  - At the **Midwinter Feast** the story commits to a **route**: one love interest or bond, or the lone route if you have pushed everyone away.
  - Through Frost and Thaw Terms the route has its own scenes, but it still passes through the **fixed set pieces**: the greenings, the second cull, the inquest, the duel, and the last week. What happens at each set piece depends on your route and flags.
  - **Endings** branch off everywhere: early deaths, the culls, the inquests, and the many finales.
- Picture a river with tributaries and weirs. It splits, rejoins at set pieces, and spills out into many endings.

### The flowchart (a feature, and a spine of the design)
- Every **node** is a scene. A **branch** is a choice that changes which scene comes next. A **gate** is a scene that needs a flag (a secret known, a bond level, a person alive).
- Nodes you have seen are lit. Unseen nodes are shown as silhouettes with "?" where they are known to exist. Locked gates show a hint ("Requires: someone who owes you their life").
- **Jump** to any lit node and replay from there. The game restores the state as it was at that point, and you can carry *knowledge* forward (see below).
- The flowchart draws itself as a **map of the Academy's year**, laid out by day, with the Tally Stone at the foot. It grows like a vine, in Thornwick green.

### Knowledge carried between runs
- Some endings unlock **truths**: facts about the world or a person (e.g. "The Chaplain sells confessions", "The vial is the antidote to the house's own poison").
- In later runs, a truth can appear as a new choice ("Tell her you know about the confessions"). This is how the true ending is reached: the player needs knowledge gathered from several lives.
- Explain it in the fiction lightly, or not at all. The protagonist simply has a "feeling".

### Rough size
- Prologue and Ember Term (common): about 60,000 words.
- Six routes at 35,000 to 50,000 words each, plus a lone route: about 270,000 words.
- Endings, variants and the true route: about 50,000 words.
- **Total: about 380,000 words.** A full run reads 60,000 to 90,000 words.
- A smaller first release could ship the common route, three routes and twenty endings.

---

## 8. The cast

The cast are original, and every name here is provisional. There are 14 named students (the protagonist included) and 6 named staff. The other students are background. They need names on the Standing board and a line or two of colour, and some of them die to make the board move.

**Design rules for the cast**
- Every character is **young and good-looking** in their own way. No two share a silhouette, hairstyle or colouring. The five Thornwick greens should be five different greens.
- Each has a **want**, a **wound**, a **secret** and a **knife**:
  - the **want** is what they came for;
  - the **wound** is why they want it;
  - the **secret** is leverage over them;
  - the **knife** is how and when they will betray you, and what would stop them.
- Each wears their **house mark** and has a **signature** of their own: one item or feature that is theirs alone.
- Each love interest has a **route**, a **betrayal**, a **good ending**, and at least two **bloody endings**.

### The six love interests

**1. Cassia Morrow (House Morrow): the Knife**
- **Want:** to be heir, because the heir is the only Morrow who isn't sent to the borders to die.
- **Wound:** at fourteen her father matched her against her elder brother in a duel to settle the succession. She won. Her hair was dipped red that night, and her father has been proud of her ever since.
- **Secret:** she has already killed once at the Academy, in the first week, and nobody knows. She is the "accident" on the stairs.
- **Knife:** she is the most honest person in the game. She will tell you she may have to kill you, and she means it. She betrays only if you lie to her. If she does, she kills you herself, quickly, and stays with you while you die.
- **Route:** learning to want something that isn't on her father's list. Morrow and Thornwick: the blade and the cup, and each thinks the other's way is cowardly.
- **Good end:** over the wall together, on the one night it can be climbed. This is the only escape ending, and you both lose your names.
- **Bloody ends:** she kills you; you kill her and she lets you; both hanged, side by side.

**2. Laurence Aurel (House Aurel): the Golden One**
- **Want:** to be adored. He is already the favourite to be heir and the favourite of the year.
- **Wound:** his father keeps accounts of the love his children show him, and pays out accordingly.
- **Secret:** House Aurel is bankrupt. The richest house of the eight has been living on credit for ten years, and the gold leaf on his face is brass. He needs a rich marriage or a war.
- **Knife:** he courts you for the Thornwick name and its hold over the physic trade, and he means some of it. At the Midwinter Feast he will sell you to save himself, unless you have something worth more than your secret, or you sell him first.
- **Route:** a romance across an old house quarrel (Aurel and Thornwick are cool; the Aurels still believe a Thornwick poisoned one of their brides). It begins as a negotiation and slowly stops being one.
- **Good end:** a marriage of a ruined house and a lying one, made in love after all, and both heirs named.
- **Bloody ends:** poisoned at the Feast (by him, or in his place, and every eye turns to you); he hangs for a murder you committed; you push him from the bell tower.

**3. Judith Halloran (House Halloran): the Penitent**
- **Want:** to be good, in a place built to stop her.
- **Wound:** Halloran is poor. Her three elder sisters had no dowries and went to the Chaplain's cloisters. She is the first daughter sent here instead, and the first allowed a future.
- **Secret:** she does not believe in the Unseeing. She swears every night anyway, in case.
- **Knife:** she will never lie for you. If you kill in front of her, she gives evidence at the inquest and weeps while she does it. Corrupt her and she becomes the most dangerous person in the year: a zealot who decides who deserves to die.
- **Route:** faith, doubt, and whether you protect her goodness or spend it. Halloran and Thornwick share a section, so she is someone the player sees every day.
- **Good end:** she is named heir of Halloran and takes the Academy's records to the Crown's court; she keeps your secret, and it costs her.
- **Bloody ends:** she denounces you and you hang; you silence her in the chapel; she poisons the Provost with something you taught her, and burns with the tower.

**4. Rowan Thornwick (House Thornwick): the Fosterling**
- **Want:** to go home. He is the house's fosterling, the son of the Thornwood's dead head gardener, taken in and greened at seven. He is the one person here you have known since childhood.
- **Wound:** he has always been the second choice in a house that only rewards the first.
- **Secret:** he knows you are not Aldous. He knew from the cart, and he has said nothing. On greening nights he sits closest to you, so nobody else sees your roots.
- **Knife:** only one Thornwick goes home as heir, and he can win it by telling the truth about you. The longer the year runs, the more it tempts him. He is the slowest betrayal in the game and the hardest to see coming, because he truly loves you.
- **Route:** a slow burn between two people who grew up on the edge of the same wood and have no one else.
- **Good end:** he stands aside for you at graduation and you take him home. Or you stand aside for him.
- **Bloody ends:** he exposes you and you are hanged; you poison him to keep the secret and lose the only person who knew you; he takes a blade meant for you in the chalk ring.

**5. Viola Corvane (House Corvane): the Broker**
- **Want:** to know everything.
- **Wound:** Corvane children are raised in silence and allowed to speak only when they have something worth saying. Now she always has something.
- **Secret:** she sells to the Chaplain and the Provost as well as to students. She is half inside the Ledger.
- **Knife:** she trades your secrets as a matter of course, and she'll tell you she did if you ask. The real betrayal comes if you become more valuable to her dead than alive.
- **Route:** a romance as a game of leverage between two players who are evenly matched. Corvane and Thornwick are old allies, so it begins warm. It is the only route that leads straight to the Ledger.
- **Good end:** the two of you keep the Ledger and run the realm from behind it.
- **Bloody ends:** you are poisoned in the library (not by you, for once); she is found in the cistern; you burn the Ledger with her inside the tower.

**6. Proctor Seven: the Mask**
- A masked proctor who watches you more than the others do. Romance with staff is forbidden, and that is the point.
- **Who he is:** a former Rook student who survived his year by vanishing into the staff. Under the mask he is barely older than you, and he still keeps a rook feather tucked in the mask's strap.
- **Secret:** he is the author of the notes under your door. He knew the real Aldous, from the Thornwood physic-wing, where he was once sent to be cured.
- **Knife:** he belongs to the Provost. Every word you tell him may go in the Ledger, and he chooses each time whether to write it.
- **Route:** opens only on a later run (a locked gate on the flowchart). It is the road into the central mystery.
- **Good end:** he takes off the mask in the Great Hall at graduation, and the year sees.
- **Bloody ends:** you are found out and quietly erased from the roll; he is hanged as a student who never left; you take the mask yourself and stay forever.

### Your house: the other Thornwicks
- **Agnes Thornwick:** the eldest, the favourite to be heir, and your obvious first obstacle. Cold, capable, and the best poisoner of the five. She has met Aldous once, years ago, and she is trying to remember his face.
- **Ned and Mab Thornwick:** twins, inseparable, and cheerful in a way that should worry people. One of them will try to recruit you to kill Agnes. The other will warn Agnes.
- **Rowan Thornwick:** see above.

### Rivals and allies (named, not romanceable)
- **Kit Pell:** loud, brave and kind, and the first named student to die (by Chapter 2) on most paths. His copper ring pays for his own burial. Players who save him find an ally for life, and he is not easy to save.
- **Cressida Morrow:** Cassia's cousin, ambitious and cruel, and the year's most likely murderer.
- **Jonah Aurel:** Laurence's younger brother, who hates him, and who knows about the brass.
- **Bram Rook:** the loudest Rook, who settles everything in the ring and keeps a tooth from every debt.
- **Constance Ashgrave:** pale and devout, and the Chaplain's creature. She takes confessions to him the way other people take letters to the post.

### Staff, as characters
- **The Provost:** the final antagonist, and also the saddest man in the building.
- **The Master-at-Arms:** the mentor. Can be won as an ally; can die in the Thaw.
- **The Chaplain:** the broker of confessions and oaths. A villain who believes.
- **The Physician:** wants to know what the Thornwicks know, and will trade for it.

---

## 9. Systems

The systems sit under the story, unseen as numbers. The player feels them through the writing and sees their outcomes on the flowchart. They are kept simple enough for a writer to track without a spreadsheet open all day.

### Bonds
Each named character holds three hidden values toward the protagonist:
- **Trust** (−3 to +3): do they believe you? It starts from how their house feels about Thornwick (§4).
- **Heart** (0 to 5): affection and desire. Only love interests go past 3.
- **Fear** (0 to 3): what they think you could do to them. Being a Thornwick starts most people at 1.

Some combinations matter more than single values:
- high Heart with low Trust makes a jealous lover;
- high Trust with high Fear makes an obedient ally;
- high Heart with high Fear makes a lover who will kill you first.

Show the player **tiers in words**, never numbers, on each character's page in the journal ("Wary", "Warm", "Sworn", "In love", "Afraid of you").

### Secrets
- **Secrets are items.** You collect them in the journal, each with its owner and how you learned it.
- **Uses:**
  - **trade** (to get another secret, or a favour);
  - **confide** (raises Trust both ways and makes you vulnerable);
  - **threaten** (raises Fear, lowers Trust);
  - **expose** (in public, at an inquest, or to the Provost);
  - **protect** (refuse to sell it when asked).
- **Your own secret** (that you are not Aldous) is a special item. Every person who knows it is a line on the journal page called *Who knows*. That page is the game's tension meter.
- Secrets leak. A secret told to the Broker is round the year in three days unless she's in love with you.

### The roots
- Your thornwort supply is tracked: how many greenings you have left.
- Greening nights (the first of each month) are fixed scenes with your house, and each is a risk.
- The jar can be stolen, spilled or traded. Someone who knows your secret can buy your silence with a refill, or sell you by withholding one.
- Faded roots start rumours. Show the state in the text and in your sprite: a line of brown at the parting that grows week by week.

### Pacts (sworn on blood)
- Two students cut their palms in the chapel and swear before the Unseeing to stand together until the gate opens.
- A pact makes a partner far more likely to stand with you at an inquest, in a duel, or in the dark.
- **Breaking a pact** marks you **Forsworn**:
  - the devout characters can "see" it and treat you accordingly;
  - some later scenes and endings are closed to the Forsworn;
  - some are open only to them.
- Pacts can be asked of you as well. **Refusing** is remembered, and so is accepting a pact with two people who later want each other dead.

### Witnesses
The heart of the law, made mechanical.
- Every act of violence has a **witness check**: who was in the scene, or could have been?
- Scenes are tagged by **place**: public, private, holy or under-stair. Place changes who might be watching.
- Before you strike you can **look around**. It costs time, and the moment may pass.
- A witnessed killing leads to the **inquest**. An unwitnessed one becomes an "accident". Witnesses can then be bought, frightened, sworn, or silenced, and each of those has a cost.
- **Poison is the Thornwick way around witnesses**, and its cost is different: nobody sees the act, but everybody suspects your house. A poisoning raises suspicion of all five Thornwicks, and your housemates will not thank you for it.

### Inquests
Inquests are a recurring set piece, held in the Great Hall before the Provost.
- **The player's roles:** witness, accused, or accuser.
- **Choices:** what you say, who you name, whether you lie, and what you produce (a secret, a letter, a ribbon from a sleeve, a residue in a cup only a Thornwick would recognise).
- **Outcomes:** the guilty hang at dawn, the case remains open, or the wrong person hangs. Each one is remembered.
- Over the year the player may sit through three to five inquests. At least one of them is the player's own.

### The Standing
- The board in the quad ranks the whole year by merit: trials, lessons, conduct and the Provost's favour.
- It drives the **cull** at the end of Ember and Frost Terms: the bottom names are sent home with their trunks packed.
- Being culled is an ending (a quiet one, and usually a sad one).
- Standing is also the plain motive for most killings: you rise when someone above you dies. Every death moves the board, and the player sees it move.

### Letters from home
- Each house writes to its candidates. Letters raise the **pressure** on a character: "Your sister's dowry depends on this." "The Aurel boy must not be heir."
- The player gets letters from the Grandmother, wrapped in leaves (bay for praise, rue for warning, yew for an order). The player also gets notes from someone who signs as Aldous.
- Letters are the clearest **betrayal tell**. If you read a love interest's letter (by stealing it, or because they show you), you know what they are being pushed toward.

### Betrayal (both ways)
- **The player's betrayals** are explicit choices, never accidents. Mark them with weight in the writing, not a warning icon. The choice should read as what it is.
- **The characters' betrayals** come from a hidden **Knife** check on each named character at set points: Midwinter, the second cull, the last week. Each character's Knife rises with:
  - their pressure (letters, Standing, threat);
  - what you know about them;
  - whether they still have their own way out;
  - and it is lowered by Trust and by pacts.
- **Every character betrayal has at least two tells beforehand** in the text. Examples: a character who suddenly stops using your name; a borrowed knife not returned; a lie about where they were that a third person contradicts; a housemate who stops sitting beside you on greening night.
- The player can usually **turn a betrayal**:
  - get there first;
  - forgive it in the moment;
  - make the betrayer's way out unnecessary;
  - or, rarely, let it happen and survive it.

### Time and pacing
- **Days are scenes, not a clock.** Each chapter offers a handful of free choices about where to spend an evening (the "free time" pattern), between fixed story scenes.
- Free time is where routes are built: each evening is spent with one person, and the others notice.

---

## 10. The spine: key story points

Chapters are listed with the beats that always happen (●), the beats that vary (○), and what branches.

### Prologue: The Cart
- ● The night before: the Grandmother greens your hair by lamplight at an inn, and says almost nothing.
- ● The cart up the hill in fog, with four green heads around you. You rehearse being Aldous. Rowan won't look at you.
- ● The gate. The Grandmother's vial: "For the year." A proctor counts the arrivals and writes one number too many.
- ● The Provost's address in the Great Hall: the Concord, the law, the Stone. "The Academy does not see what it is not shown."
- ○ You meet three or four love interests in passing, depending on where you sit at supper.
- **Branch:** how you answer when someone says "You don't look like a Thornwick".

### Ember Term
**Chapter 1: First Week**
- ● Lessons with Halloran, Ashgrave and Morrow; the quad; the board goes up.
- ● The first note under your door: *"Aldous never could hold a knife like that."*
- ○ Free time: evenings to spend.
- ● **Swearing:** a night at the chapel. Whether you swear, and to what.

**Chapter 2: First Blood**
- ● A student is found at the foot of the north stairs: an "accident".
- ○ Kit Pell, depending on your choices, is the second to die, or is saved by you.
- ● **First funeral** at the Tally Stone; the year watches the name being cut.
- **Branch:** whether you saw anything, and what you do with it.

**Chapter 3: The Ring**
- ● The trial of the blade, then a challenge to a duel in the chalk ring.
- ○ Who challenges you depends on whom you have offended.
- ● **The first greening:** the five Thornwicks dye their hair together, and Agnes looks at your parting for a long moment.
- ● First pact offers.

**Chapter 4: The First Cull**
- ● The board with a red line under it. Names below it are sent home.
- ○ You are culled (an early ending) or you survive.
- ○ Agnes Thornwick may be dead by now. If so, the twins look at you differently, and the year looks at the Thornwicks.
- **Branch:** your strongest bond leads into Midwinter.

### Frost Term
**Chapter 5: The Midwinter Feast** (the midpoint; the route lock)
- ● The great set piece: candles in their hundreds, wine the Academy pretends not to serve, and masks for the students too, one night a year.
- ● Every love interest makes their move tonight: a confession, a proposal, or a knife.
- ● A cup is poisoned. Whose, and who drinks it, depends on the route, but every eye in the hall goes to the Thornwick table. The player may be the only one who can tell what was in it.
- **Branch: the route is set here.** The lone route opens if no bond is strong enough.

**Chapter 6: Snow**
- ○ Route chapter. The love interest's secret is revealed, and so is their wound.
- ● The second note: *"They know at home. Who told them?"*
- ● A letter from the Grandmother, wrapped in yew.

**Chapter 7: The Inquest**
- ● A death is witnessed, and the year is called to the Great Hall.
- ○ You may be accused, a witness, or the accuser. Who died, and who saw, depends on the route.
- **Branch:** who hangs.

**Chapter 8: The Second Cull**
- ● The red line again. Fewer names now, and more of them are friends.
- ○ The love interest's **Knife check**. The first betrayal lands here on most routes.

### Thaw Term
**Chapter 9: The Thaw**
- ● The snow melts and brings up what it buried.
- ○ The truth about Aldous comes out to someone new.
- ● The Ledger is first seen or heard of.
- ● Your thornwort is running low.

**Chapter 10: Blood Pacts**
- ○ Alliances harden for the final week: your pact partner calls in what you owe.

**Chapter 11: The Last Week**
- ● The heirs are nearly decided. Killing is at its height.
- ● Each house's candidates face each other; only one goes home. For you, that means the other green heads.
- ○ The route's final betrayal, or its final trust.

**Chapter 12: The Gate**
- ● Graduation in the Great Hall. No masks.
- ● The heirs are named, one house at a time, and the Provost takes his time over each.
- ● **Endings.**

---

## 11. Endings

Aim for **30 or more endings** across the chart. Each has a title, a short ending text, and an entry on the **Tally Stone**: the ending gallery, where your name (or another's) is cut for each death ending you find.

Kinds of ending:
- **Heir:** you are named heir of Thornwick. Some heir endings are triumphs and some are hollow.
- **Death:** most of the chart.
- **Culled:** sent home to the wood and the Grandmother.
- **Lovers':** happy, tragic or both.
- **Truth:** the Ledger endings.

A sample catalogue:

| # | Ending | How it comes about |
|---|---|---|
| 1 | **The Stairs** | You trusted the wrong person in the first week. Found at the foot of the north stairs |
| 2 | **Below the Line** | Culled at the end of Ember Term. The Grandmother does not come down to meet the cart |
| 3 | **Below the Line, Again** | Culled at the end of Frost Term, with your secret still safe |
| 4 | **Roots** | Your hair fades and your fraud is exposed; hanged as a cheat of the Concord |
| 5 | **Hanged at Dawn** | Seen killing someone; hanged behind the chapel |
| 6 | **The Wrong Neck** | You let someone else hang for your crime, and you are named heir |
| 7 | **The Feast** | Poisoned at Midwinter, which nobody believes of a Thornwick |
| 8 | **The Cup You Poured** | You poisoned someone at Midwinter and the wrong person drank it |
| 9 | **The Chalk Ring** | Killed in a duel |
| 10 | **Cistern** | Found in the cistern at the thaw |
| 11 | **The Bell Tower** | You push, or you are pushed |
| 12 | **Forsworn** | Broke a pact; your partner kills you in the chapel |
| 13 | **Patience Has Teeth** | Every rival dead by your hand, none of them seen, none of them suspected. Named heir. Your grandmother writes to say she is proud of you |
| 14 | **Clean Hands** | You killed nobody, and you are named heir. One of the hardest endings |
| 15 | **Clean Hands, Empty House** | You killed nobody, and everyone you loved died |
| 16 | **The Vial** | You drink the Grandmother's gift to save yourself, or someone drinks it in your place |
| 17 | **Over the Wall** | Cassia's good ending: escape, nameless, together |
| 18 | **Her Father's Daughter** | Cassia kills you, and stays while you die |
| 19 | **Two Ropes** | You and Cassia, hanged side by side |
| 20 | **Gold and Green** | Laurence's good ending: a marriage of two houses that are lying about everything |
| 21 | **Brass** | Laurence sells you at the Feast, and is named heir |
| 22 | **Testimony** | Judith gives evidence against you; you hang |
| 23 | **Steady Hands** | Judith's good ending: she takes the records to the Crown |
| 24 | **Second Choice** | Rowan tells the truth about you and is named heir in your place |
| 25 | **The Wood** | Rowan's good ending: you go home together, one of you heir |
| 26 | **What He Took** | Rowan dies in the ring for you |
| 27 | **Owned** | Viola's good ending: the two of you keep the Ledger |
| 28 | **Library** | Viola poisons you among the books |
| 29 | **Unmasked** | Proctor Seven's good ending |
| 30 | **The Mask** | You take the mask and stay at the Academy forever |
| 31 | **War** | You expose the Ledger; the Concord breaks and the realm burns |
| 32 | **Alone at the Gate** | The lone route: heir, untouched, and nobody to tell |
| 33 | **Ash** (true ending) | The Ledger burned, the Provost's year ended, and the gate open. Costs at least one life you would have saved |

**Ending rules**
- Early death endings are **short and fast**: a page of text, the Stone, and back to the flowchart. A death must never feel like wasted time.
- Most endings unlock a **truth** or a **gate** on the flowchart, so every death teaches the player something.
- Every love interest has at least one ending where they die *because* of you, and one where you die because of them.
- At least three endings are good without being bloodless. Keep happy endings rare enough to be earned, but make sure they exist.

---

## 12. Features

- **The flowchart:** browse it, jump to any seen node, and see locked gates with hints (see §7).
- **The journal:**
  - **People:** portrait, house, bond tier in words, the secrets you hold on them, and your memories of them.
  - **Secrets:** the inventory, including *Who knows* about you.
  - **Letters:** received, stolen and forged, with the Grandmother's leaves pressed between the pages.
  - **The Standing:** the board as it stood last.
  - **The still-room:** the thornwort you have left, the vial, and anything else a Thornwick has gathered.
- **The Tally Stone:** the ending gallery, with the names cut.
- **Backlog, auto-advance, skip-seen** (mandatory for a branching VN), **multiple save slots**, and quick save.
- **Choice timers**, used rarely and only in violent moments (the ring, a knife in the dark), and never on emotional choices. There should be an option to turn them off.
- **Gallery** of CGs, and **music room**.
- **Accessibility:**
  - text size and speed;
  - a dyslexia-friendly font option;
  - content notes available on request (violence, death, poisoning, self-harm references, suicide references if used);
  - an option to soften gore descriptions.
- **Platform:**
  - Phone first and portrait friendly, like Godsworn.
  - Also on desktop.
  - A web PWA is the easiest first build. Ren'Py is the standard engine if a desktop/Steam release matters more.

---

## 13. Writing and tone

### Voice
- **Period voice, written plainly.** Short sentences. Concrete nouns. No modern idioms, no therapy-speak, no winking at the audience.
- Characters speak like clever, educated, frightened young people in an old institution: formal when it suits them, cruel when it's quicker, funny when they're scared.
- The narration is in the protagonist's close third or first person (decide once). It is dry and observant, and notices the physical: hands, doors, candles, frost, blood under fingernails. Being a Thornwick, it also notices plants, smells, and what is left in the bottom of a cup.
- **Understatement over spectacle.** The Godsworn line: "Your name goes on the Tally Stone before noon, cut sharp enough to catch a fingernail." That is the register.

### Things to avoid ("AI slop" and its cousins)
- Stock phrases:
  - "a testament to", "tapestry", "dance of", "a symphony of";
  - "the weight of", "something shifted";
  - "eyes that held galaxies";
  - "they didn't know whether to laugh or cry";
  - "it's not X, it's Y" constructions as a habit;
  - "and that's okay".
- Dialogue that explains the characters' feelings in full sentences. People in this world hide what they feel. Let it leak out sideways.
- Everyone being witty in the same way. Each character's speech needs its own rhythm:
  - Cassia: short, flat, literal;
  - Laurence: long, warm, flattering, with a sting at the end;
  - Judith: careful, scriptural, then suddenly blunt;
  - Rowan: plain, rural, teasing, protective; he still talks like the gardeners;
  - Viola: questions answered with questions, and prices;
  - Seven: almost nothing, and only true things.
- Purple violence. One precise detail per death is worth more than a paragraph.
- Villains who explain themselves. The Provost never monologues. The Grandmother never explains anything at all.
- Over-signposted choices. A choice reads as what the protagonist would say or do, not as a menu of morality ("Betray her [EVIL]").

### Romance
- Built on **tension and restraint**: what is not said, what is risked, who is watching. Touch is rare and therefore huge.
- Intimacy happens on the page up to a kiss and a closed door. Anything more explicit stays off the page (a decision for the author).
- **Love must cost something.** Every route asks the player to give up a safety: a secret, a pact, a chance at heirship, or a life.
- Every love interest should be someone the player could *believe* is about to betray them, right up to the end, including those who never do.
- Letting someone see your roots is the game's great intimacy. Write it like one.

### Betrayal
- Give the betrayer a **reason the player can respect**. The best betrayals leave the player thinking "I'd have done the same".
- Let the player **see it land**: the face, the words, the moment the room goes quiet.
- Let consequences come **late**. A betrayal in Ember Term should pay off in Thaw.

### Death
- Bodies are written briefly and honestly. The **Tally Stone** scene is the game's mourning ritual; give every named death one.
- Characters who die stay dead, and the others **remember them**: an empty chair at supper, a name said wrongly, a habit taken up by the one who loved them.
- Poison is slow, and the Thornwick narrator knows exactly what is happening. That should be the most frightening thing in the game, not the most graphic.

---

## 14. Things to keep in mind (production)

1. **State bible.** Keep one list of every flag, bond and secret, with where it is set and where it is read. Without it, branching stories fill with contradictions: a dead character greeting you at breakfast, or a secret mentioned that was never learned.
2. **The empty-chair rule.** Any scene featuring a character who might be dead needs a version without them, or a substitute. Write group scenes with **roles** ("the person who comforts you", "the person who accuses"), filled by whichever character qualifies. Greening nights need versions for every number of living Thornwicks.
3. **Control the branches.** Branch on what matters (route, life and death, secrets) and *vary text* for the rest. Use variant lines, not variant scenes, for small differences.
4. **No dead ends without warning.** A choice that leads to death within the same chapter needs a tell. Death endings are fine, *random* death endings are not.
5. **No unwinnable states.** If a run has locked itself out of every good ending, let the player know by the start of Thaw Term (the journal can hint: "There is no one left who would help you").
6. **Choice frequency.** About one meaningful choice every 600 to 1,000 words, plus free-time choices. Long stretches without choices are fine at set pieces, never in route chapters.
7. **Telegraph consequence, not outcome.** The player should know a choice matters, without knowing exactly how.
8. **Replay value is the design.** Second and third runs must reveal new truths, not just new text. Every route should recontextualise something in the others: Cassia's route reveals who died on the stairs; Seven's reveals who wrote the notes; Rowan's reveals what Aldous was really like.
9. **Scope in stages.** Build the common route and one complete route first, with its endings, then test whether the systems feel right before writing the rest.
10. **Art list.** Plan it early:
    - **Sprites:** 14 students plus 6 staff, 6 to 10 expressions each, with variants for the Feast (masks), the ring, blood, and mourning. The protagonist needs root-fade stages.
    - **Background students:** 26 more faces for the board, the hall and the ring, each wearing their house mark.
    - **CGs:** about 40, with at least two per love interest, plus the greening, the Feast, each inquest, each cull, the hanging, the Ledger and the gate.
    - **Backgrounds:** about 25, each with day, night and snow variants (the gate, Great Hall, chapel, quad, the board, cloister, library, the Thornwick rooms, the protagonist's room, the stairs, the bell tower, the cellars, the ring, the cistern, the Tally Stone, the gallows, the Provost's tower, the infirmary, the kitchens, the physic garden, the wall).
11. **Music.** Around 15 to 20 tracks: a theme for the Academy, one per love interest, set pieces (Feast, inquest, ring, cull, greening), and silence used deliberately.
12. **Engine and script format.** Write the script in a format that branches natively: **Ink** (with inkjs for a web build) or **Ren'Py**. Keep the prose in the script files, not in code.
13. **Ratings and content.** Violence, death, poisoning, implied sex and alcohol are in. Self-harm and suicide need a decision. Under-18s are out: every character is explicitly eighteen or over.

---

## 15. Open questions for the author

1. **Protagonist:** fixed name, or player-named? Fixed gender, or chosen? (Proposed: renameable, pronouns chosen, all routes open.)
2. **Perspective:** first person or close third?
3. **The secret:** keep the dead cousin and the dyed hair, or give the Thornwick protagonist a different secret?
4. **The Ledger twist:** keep it, change it, or drop the central mystery and keep the story purely about bonds and survival?
5. **Proctor Seven:** a staff romance, or swap for a sixth student?
6. **How explicit:** violence and romance levels; any content to rule out?
7. **Size of the first release:** the full plan, or common route plus three routes?
8. **Engine:** web (phone first, like Godsworn) or Ren'Py (desktop/Steam)?
9. **Art direction:** painted anime-adjacent VN sprites, or something closer to the Godsworn concept art style?
10. **Title.** *The Unseeing*, *Godsworn*, *Patience Has Teeth*, *The Tally Stone*, *Nobody Sees*, or other.

---

## For the writing chat

Use this block as standing instructions when drafting.

- The game is a choice-driven gothic visual novel: one year at an academy where noble heirs may kill each other so long as nobody sees. A seen killing is murder and hangs.
- The eight houses are Halloran, Ashgrave, Morrow, Thornwick, Corvane, Aurel, Pell and Rook, with the mottos, reputations and marks in §4. Five candidates come from each; one goes home as heir.
- The protagonist is a Thornwick: green-haired, raised among poisoners and physicians, and secretly an impostor in a dead cousin's name, with dyed hair that must be kept up.
- All characters are original. Use only the cast in this document unless asked to invent more. Never reuse names from the Godsworn game. Everyone is eighteen or older.
- The core loop is **bond, secret, betrayal**:
  - every relationship creates leverage;
  - every betrayal has a reason and at least two tells;
  - every death is permanent and remembered.
- Track state explicitly. When drafting a scene, list the **flags read** and **flags set** at its end, plus bond changes in the form `Cassia: Trust +1, Heart +1`.
- Write in period voice, plainly. Short sentences, concrete detail, understatement. No modern idioms and no stock AI phrasing (see §13). Each character speaks in their own rhythm.
- Choices should read as things the protagonist would say or do, not as moral labels. Usually 2 to 4 options.
- Mark branches in the script as `→ node-name`, gates as `[requires: flag]`, and endings as `ENDING: Title`.
- When unsure about a fact of the world, check this document first. If it isn't here, propose an answer and flag it as new.
