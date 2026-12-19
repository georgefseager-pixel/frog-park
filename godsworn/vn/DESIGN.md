# The Crowning Year: design document

*Working title. A choice-driven gothic visual novel for phones. Set at an academy where the heirs of the great houses are taught to rule, and are quietly allowed to kill each other, so long as nobody sees.*

---

## 0. How to use this document

This is the single source of truth for the game. It is written for two readers:
- **you**, the author, deciding what the game is;
- **ChatGPT**, which will write the code, help write the script, and generate the art.

**For ChatGPT:**
- Paste the whole document at the start of every new chat.
- Then name the **phase** you are working on (§12).
- The short rules ChatGPT must follow are at the end, in **Standing instructions for ChatGPT**.

Anything marked **(settled)** is decided. Everything else is a proposal until you confirm it. Open decisions are listed in §14.

**What is in it**
1. The pitch
2. The world (kept from Godsworn)
3. The story: the hidden truth, and the plot chapter by chapter
4. The cast, with art descriptions
5. Systems
6. Endings
7. Art direction: style, specifications, prompts, and every asset list
8. Interface design
9. Sound
10. Technical design (for ChatGPT)
11. Writing rules
12. Phases: what to build, in what order, and how to know each phase works
13. Asset and file naming
14. Open questions
15. Standing instructions for ChatGPT

---

## 1. The pitch

The old king is dying and has no child. By the oldest clause of the Concord, when the royal line fails, the crown passes to whichever heir **stands first** when the Academy names its graduates. This is that year: the Crowning Year. Every great house has sent its best five, and every one of them knows what is at stake.

You are **Wren Thornwick**, the youngest and least regarded of the five Thornwicks. You are the spare, and you know it. On the first night, at the opening feast, the favourite for the crown falls dead with foxglove in her wine. Foxglove is a Thornwick plant. By morning the whole year is looking at your green hair.

Someone is poisoning the contenders for the crown, and doing it in your family's style. You have to find out who before the year hangs one of you for it. Meanwhile you will fall in love, swear on blood, trade secrets in the dark, and learn exactly what your family thinks you are for.

There are many endings, and most of them are bloody. A very few are clean. One of them ends with a crown.

**The kind of game**
- A visual novel, played portrait on a phone (desktop works too).
- Painted backgrounds, character sprites with expressions, full-screen illustrated CGs for the big moments, text, and choices.
- Choices branch the story. An unlockable **flowchart** shows where you have been and lets you go back to any point.
- At its heart is **romance and bonds set against betrayal**: you can betray, and you will be betrayed.
- One run takes 5 to 8 hours. Seeing most of the chart takes 25 hours or more.

---

## 2. The world (kept from Godsworn)

### The premise (settled)
- **The Academy** stands on a hill above a river town. The heirs of the eight great houses spend one year there being taught to rule.
- **Five come from each house, and one goes home as heir.** The others go home as spares, if they go home at all.
- **The law:** "Unseen is unjudged." The words are cut into the plinth of the Unseeing in the quad. A killing nobody witnesses is, officially, an accident. A killing that is witnessed and proved is murder, and murder hangs at dawn on the gallows behind the chapel.
- **The gate** shuts behind the arrival carts and does not open until the year is out, except for the cart that takes the dead and the culled down the hill.
- **The Unseeing** are the realm's gods, said to be blind because they judge the heart and not the act. To **swear** is to make a private vow before them at night in the chapel. "Have you sworn yet?" is the year's first question.
- **Staff wear masks.** Officially, a masked proctor does not see. That is the joke the whole Academy runs on.
- **The Tally Stone** stands in the quad. The name of every student who dies is cut into it.
- **The Standing:**
  - The board in the quad ranks the year by merit. Merit comes from trials, lessons, conduct and the Provost's favour.
  - At the end of each term the bottom names are **culled**: sent home with their trunks packed.
  - **This year**, the heir who stands first at graduation also takes the crown.
- **Blood pacts:** two students cut their palms in the chapel and swear to stand together until the gate opens.
- **Inquests** are held in the Great Hall before the Provost. **Duels** are fought in a chalk ring under the Master-at-Arms. There are trials of the blade and of grace, a Midwinter Feast, and funerals at the Stone.
- **The Concord:** three hundred years ago the houses nearly destroyed the kingdom in a war of succession. The Concord ended it. The Academy replaced war, and nothing that happens inside the gate may be avenged outside it.

### The eight houses (settled)
Each house has:
- a motto;
- a colour (its hex values drive the interface);
- a reputation;
- a **mark**: something every member wears, different on each person, so the houses read at a glance in the art.

| House | Motto | Colour (UI hex) | Reputation | Mark |
|---|---|---|---|---|
| **Halloran** | Steady hands. | Slate blue `#6f82b4`; worn gold | Steady, honest, and lately rather poor, which the others have noticed. Plain wool with visible mending | **The Halloran knot**: a cream neckerchief checked with slate blue, tied on by family the day they leave home |
| **Ashgrave** | We endure. | Ash grey `#9aa0ab`; silver | Old, cold and patient. They held the northern passes while the others were still herding goats. High collars, grey fur | **Northern pallor**: pale hair on every one of them (platinum, ash, steel, flaxen) |
| **Morrow** | Blood remembers. | Blood red `#c4525f`; gold | Soldiers and duellists. A Morrow never forgets a slight. Military frogging, red sashes, duelling gloves | **Blood-dipped**: hair ends dyed red on the night of their first duel |
| **Thornwick** | Patience has teeth. | Wood green `#78a66e`; bronze | Poisoners, physicians and gardeners, which they insist are the same trade. Hoods, satchels, pouches, sprigs pinned at the collar | **Green hair**, every one of them, each a different green |
| **Corvane** | Seen, not heard. | Violet `#a283c9`; silver | Spymasters to three dead kings. Nobody has ever caught a Corvane lying, which is exactly what worries people. High necks, gloves, close-fitting | **The painted mask**: a band of violet-black paint across the eyes |
| **Aurel** | Let them look. | Gold-ochre `#d4aa52`; gold | The richest house and the most beautiful, if you ask them. Embroidery, slashed sleeves showing gold, jewellery | **Gold leaf** on the face: on the cheekbones, along the eyelids, at the lip |
| **Pell** | By tide and toll. | Sea teal `#5fa8ad`; copper | Merchant blood that bought its way into the peerage two generations ago, and is right about money. Sea coats, copper buttons, ledgers | **A copper ring in the left ear**: sailors' money for a burial |
| **Rook** | Nothing given. | Rust `#cc7a52`; iron | Bandits made lords by a desperate queen. They keep the manners of the road and pay their debts in teeth. Leather over cloth, buckles, knives | **A black rook feather**, worn in the hair, at the collar or on a belt |

**Thornwick in detail**, since it is the player's house:
- **Seat:** the Thornwood, an old forest with a house in it that is more glasshouse and still-room than castle. They have always lived on what grows: medicine for kings, and the other thing.
- **The greening:** Thornwick children go into the wood at seven and come back with green hair. Nobody outside the family knows how.
- **The Grandmother:** the head of the house. She is never seen, only felt, through letters wrapped in leaves:
  - bay for praise;
  - rue for warning;
  - yew for an order.

**How the houses feel about Thornwick at the start:**
- **Warm:** Corvane. They are old allies: one house knows what is in the cup, the other knows who poured it.
- **Cool:** Aurel. There is an old story about a Thornwick bride and an Aurel heir who died at the wedding feast.
- **Neutral:** everyone else. Being a Thornwick still makes most people a little afraid of you.

### The Academy's places
Each place is a background (§7.7):
- the gate;
- the quad, with the Standing board, the Tally Stone and the plinth of the Unseeing;
- the Great Hall;
- the chapel;
- the cloister;
- the library;
- the physic garden and glasshouse;
- the Thornwick rooms;
- your room;
- the north stairs;
- the bell tower;
- the cellars and the old duelling ring;
- the infirmary;
- the kitchens;
- the Provost's tower;
- the gallows yard behind the chapel;
- the wall.

### The calendar
- **Prologue:** the night of arrival.
- **Ember Term** (late autumn): fog, frost, first blood, the first cull.
- **Frost Term** (deep winter): snow, the Midwinter Feast, the second cull.
- **Thaw Term** (early spring): rain and melt, the endgame.
- **Graduation:** heirs named, and the crown.

Forty students arrive. Between twelve and eighteen remain at graduation, depending on the player.

---

## 3. The story

### 3.1 The hidden truth (for writers only; the player uncovers it piece by piece)

**Who is poisoning the contenders?** Your cousin **Linnet Thornwick**: gentle, freckled, singing, the one you love best in the family. She acts on the Grandmother's orders.

**The Grandmother's plan:**
- Thornwick cannot win the crown on merit. So the Grandmother sent her best poisoner, the one nobody would suspect, to clear the leading contenders one by one, quietly, at long intervals.
- Each death is meant to look like an ordinary Academy killing. The plan is for the eldest Thornwick, **Ambrose**, to rise to first on the board.
- Foxglove at the opening feast was a mistake: Linnet's first kill, done in a hurry. It points straight at the house, and everything after it is the house trying to recover.

**What you are for:**
- You are the **spare**, and the Grandmother has given you a purpose. Sewn into the lining of your trunk, without your knowledge, is a **tin of foxglove seed** with your initials on it.
- If the Academy ever gets close to the truth, the tin will be found, and you will hang for the house.
- You also carry a sealed letter, "to be opened at Midwinter". It tells you plainly what you are for, and asks you to accept it: *"If it comes to it, you will say it was you. The house will remember you."*

**Who else knows:**
- **Lord Assessor Ferrand**, the King's envoy, sent to observe the Crowning Year. He found out early, and he lets it go on.
- He wants **Hugo Morrow** crowned, because Morrow holds the army and he holds Morrow.
- His plan:
  - let the Thornwick poisoner clear Hugo's rivals;
  - expose House Thornwick at graduation;
  - watch the gallows take the only house that could still beat Hugo.
- Hugo knows nothing about any of it.

**Linnet herself:**
- She is not a monster. She hates the work, and she is very good at it.
- What she does depends on what you do:
  - **Ignored,** she does what she is told, including, when you become a liability, poisoning you.
  - **Trusted and loved,** she will turn, and help you against the Grandmother and the Assessor.
  - **Exposed,** she will not run. She hangs, and sings on the scaffold.

**The two great betrayals the game is built on**
- **By your family:** the tin in your trunk, and the letter at Midwinter.
- **Of your family:** whether you expose Linnet and your house to save the people you love, or protect them and become what the Grandmother made you.

Every route is a different answer to the question **"blood or love?"**

### 3.2 The fair-play clues
The player can solve the mystery before Midwinter if they are careful. Each clue appears on the common route:
1. **Cold hands.** Linnet's hands are always cold and she always wears gloves, even at supper. Foxglove handlers wear gloves.
2. **The extra bag.** Your trunk is heavier than it should be. If you unpack it fully on the first night, you can find the tin early. That is a major branch.
3. **The thrush's song.** Linnet sings the same song every time someone dies: a Thornwood nursery song about a thrush. She sang it at the feast before Celestine fell.
4. **Rue.** The Grandmother's first letter to Ambrose is wrapped in rue (a warning). Yours is wrapped in nothing at all.
5. **The Assessor's glance.** At the first inquest he looks at the Thornwick table before the evidence is even read.
6. **The candle.** The night before each death, a candle burns late in the glasshouse.

### 3.3 Plot, chapter by chapter
Key:
- ● marks beats that always happen.
- ○ marks beats that vary with the player's choices.
- **Branch** marks the choices that matter most.

#### Prologue: The Feast of Arrival
- ● **The cart.** You ride up the hill in fog with your four cousins:
  - Ambrose, the heir apparent;
  - Sorrel, who wants Ambrose's place;
  - Gideon, bookish and anxious;
  - Linnet, who holds your hand.
- ● **The gate** shuts behind you. The Provost reads the clause of the Concord, and every face in the quad changes.
- ● **The opening feast** in the Great Hall. You meet the love interests in passing; where you sit decides whom you meet properly.
- ● **The first death.** Celestine Aurel, the favourite for the crown, raises a cup to the year and dies at the high table. Linnet is humming.
- ● The Physician names foxglove. Three hundred heads turn to the Thornwick table.
- **Branch:** what you do in the first minute.
  - Go to Celestine and try to save her. This is a Thornwick skill: it raises Lysander's Trust, but people saw you touch her cup.
  - Stay seated.
  - Watch who is watching.
- ● **That night:** unpacking. **Branch:** unpack everything (find the tin) or go to bed.

#### Ember Term
**Chapter 1: The Green Table**
- ● The year shuns the Thornwicks. Lessons, the board, the first Standing.
- ● Lysander Aurel, the dead girl's twin, swears before the whole year to see a Thornwick hang.
- ● **The Provost appoints an investigation:** two students to assist the Physician. One of them is you. ("A Thornwick knows poison best. Let us see whose side you are on.") The other is Mercy Halloran.
- ○ Free time: three evenings, each spent with one person.
- ● **Swearing night** in the chapel. Whether you swear, and to what.

**Chapter 2: First Inquest**
- ● Gideon Thornwick is accused of Celestine's murder. He was seen near the wine. The inquest is held in the Great Hall.
- ○ You can defend him, stay silent, or point elsewhere. Defending him well needs clues; pointing elsewhere needs a scapegoat.
- **Branch:** Gideon hangs, or Gideon is cleared, or someone else hangs in his place (a background student or a love interest's friend).
- ● The **first hanging** or the **first funeral**, at dawn.

**Chapter 3: The Ring**
- ● The trial of the blade. Hugo Morrow wins it and becomes the new favourite for the crown.
- ○ A duel in the chalk ring with whoever you have offended most.
- ● **The second poisoning:** a Pell girl, second on the board, dies in the infirmary of what looks like a fever. Only a Thornwick would recognise it as hemlock.
- **Branch:** report it as poison (Thornwick suspicion rises, but Mercy's Trust rises too), or call it fever and keep the house safe.

**Chapter 4: The First Cull**
- ● The board with a red line under it. Below the line, trunks go down the hill.
- ○ You are culled (an early ending) or you survive.
- ○ The love interest you are closest to finds you after the cull. This sets up Midwinter.
- ● The Grandmother writes to Ambrose (rue) and to Linnet (yew). She doesn't write to you at all.

#### Frost Term
**Chapter 5: The Midwinter Feast** (the midpoint and the route lock)
- ● Candles in their hundreds, wine the Academy pretends not to serve, and masks for the students too, one night a year.
- ● Before the feast you open the Grandmother's letter and learn what you are for. If you found the tin earlier, you already suspected.
- ● Every love interest makes their move tonight: a confession, a proposal, or a knife.
- ● **The third poisoning:** a cup meant for Hugo Morrow. Who drinks it depends on the route. It might be Hugo, Ambrose, Teodor, a love interest, or you.
- **Branch: the route is set here,** by the strongest bond and by what you do about the cup.

**Chapter 6: Snow**
- ○ Route chapter. The love interest's secret is revealed, and so is their wound.
- ● You learn for certain that Linnet is the poisoner (on every route, in different ways).
- **Branch:** confront Linnet, protect her, or report her.

**Chapter 7: The Second Inquest**
- ● Someone is caught. Who, and whether it is the truth, depends on everything so far. You may be the accused (the tin found), the witness, or the accuser.
- **Branch:** who hangs. This is the game's biggest fork in the road.

**Chapter 8: The Second Cull**
- ● The red line again. Fewer names, more friends.
- ○ The love interest's **knife moment**. The first betrayal lands here on most routes.

#### Thaw Term
**Chapter 9: The Thaw**
- ● The snow melts and brings up what it buried.
- ● News from court: the king is dying faster. The Standing is now the race for the throne.
- ○ The Lord Assessor's part comes to light on the routes that dig for it.

**Chapter 10: Blood Pacts**
- ○ The final alliances. Your pact partners call in what you owe.
- ● Ambrose is murdered by Sorrel (an ordinary Academy killing, unseen), unless the player intervenes. Thornwick's heir apparent is gone, and the house's hopes now rest on Sorrel or on you.

**Chapter 11: The Last Week**
- ● The heirs are nearly decided, and killing is at its height.
- ○ The route's final betrayal, or its final trust.
- ○ Linnet's last order from the Grandmother arrives. The name on it is yours, or your lover's.

**Chapter 12: The Crowning**
- ● Graduation in the Great Hall, with no masks. The heirs are named one house at a time.
- ● The Lord Assessor makes his move, unless you have already stopped him.
- ● The first name on the board is read out for the crown.
- ● **Endings.**

---

## 4. The cast

Every named character is **original** (settled). Every student is **eighteen or nineteen**: young, good-looking in their own way, and distinct in silhouette, hair and colour. No two share a hairstyle. Each wears their house mark. The physical descriptions below are the **art reference** and must be used word for word in image prompts (§7.4).

Each character has:
- a **want**, a **wound** and a **secret**;
- a **knife**: how and when they would betray you;
- a **voice**: how they speak.

Love interests also have a **route** and **endings**.

### 4.1 The protagonist

**Wren Thornwick (settled: a Thornwick).** The name can be changed; the default is Wren. The player chooses he, she or they.
- **Want:** to matter to the family for once.
- **Wound:** the spare. You were raised as the one who would carry Ambrose's bags.
- **Gifts:**
  - **lore** of plants, physic and poison. Many scenes offer an extra choice that only a Thornwick would see: a smell, a colour in the bottom of a cup, a wound that needs a poultice;
  - **patience**.
- **Voice:** dry, watchful, quick, more frightened than they let on. They notice hands, doors, and what grows in the cracks of the cloister.
- **Shown in art:** never as a sprite. Wren appears:
  - in the journal portrait;
  - in CGs, often from behind or over the shoulder, so the emerald hair is the protagonist's signature in the frame.
- **Two looks to choose from** at the start, which affects only the journal portrait and the CGs:
  - **Look A:** emerald-green hair to the shoulders, cut blunt, one thin braid at the left temple; heart-shaped face; hazel-green eyes; light olive skin; a small scar through the right eyebrow; dark green hooded coat over a cream shirt; a leather satchel of seed-packets; a pressed-leaf locket at the throat.
  - **Look B:** emerald-green hair, ear-length, loose and swept back off the forehead; a narrow face with a strong jaw; hazel-green eyes; light olive skin; a small scar through the right eyebrow; the same coat, satchel and locket.

### 4.2 House Thornwick (your cousins)

**Linnet Thornwick: the cousin, and the poisoner**
- **Want:** to go home to the glasshouses and never do this again.
- **Wound:** the Grandmother chose her for this at nine years old.
- **Secret:** everything (§3.1).
- **Knife:** on orders she will poison you, and she will cry while she does it. Win her trust and she turns against the Grandmother.
- **Voice:** soft, warm, a little old-fashioned. She talks about plants when she is frightened and sings when she is very frightened.
- **Look:** small and soft-featured; a round face with freckles across the nose; mint-green hair in one long thick plait wound with a faded pink ribbon, worn over the left shoulder; warm brown eyes; fair skin with rosy cheeks. She wears a moss-green house dress with a linen apron, and thin grey kid gloves always on. A sprig of rosemary is pinned at her collar.

**Ambrose Thornwick: the heir apparent**
- **Want:** the crown, and he believes he deserves it.
- **Wound:** he has never been allowed to fail at anything, so he has never learned how.
- **Knife:** he would give any cousin to the gallows to protect his name, and he does not know the Grandmother would do the same to him.
- **Voice:** clipped, superior, occasionally and unexpectedly kind.
- **Look:** tall and lean; a long elegant face with a sharp nose and high cheekbones; deep forest-green hair, swept back and oiled smooth; cold grey eyes; pale skin. He wears an immaculate high-collared bottle-green coat with bronze buttons and carries a small silver pillbox he turns in his fingers.

**Sorrel Thornwick: the rival**
- **Want:** Ambrose's place.
- **Wound:** better than him at everything except being born first.
- **Knife:** she kills Ambrose in Thaw Term. She will kill you too if you stand between her and the board.
- **Voice:** blunt, impatient, funny when she forgets herself.
- **Look:** athletic and broad-shouldered; a square jaw with a small white scar on the chin; lime-green hair cropped very short, nearly shaved at the sides, longer on top; sharp hazel eyes; tanned skin. She wears practical green riding clothes with rolled sleeves, knee boots, and a hunting knife at the hip.

**Gideon Thornwick: the scholar**
- **Want:** to be left alone with his books.
- **Wound:** sent because the house needed five, not because anyone thought he would win.
- **Knife:** none. He would never betray you, and that is why the house will spend him first.
- **Voice:** hesitant, precise, apologises too much, suddenly brave.
- **Look:** slight build; a gentle oval face; moss-green hair in loose untidy curls to the jaw; round wire spectacles; soft brown eyes; medium brown skin. He wears an ink-stained green waistcoat over a shirt with the sleeves pushed up, and has a pencil behind his ear.

### 4.3 The love interests

Six are romanceable. Each is a suspect, a potential victim, and a potential betrayer.

**1. Lysander Aurel: the Avenger** (enemies to lovers)
- **Want:** a Thornwick on the gallows for his sister.
- **Wound:** Celestine was the better twin, and everyone said so, including him.
- **Secret:** he and Celestine had quarrelled that afternoon. He had told her he hoped she would choke.
- **Knife:** if he learns the truth about Linnet and the house, he will expose all of you in the Great Hall, whatever he feels for you. Only proof that you chose him over your blood will stop him.
- **Route:** grief and fury slowly turning. The most dramatic route, and the one where loving him means giving up your family completely.
- **Voice:** formal, elegant, cutting, and raw underneath.
- **Look:** tall, slim and beautiful; a fine-boned face with a straight nose and full mouth; honey-blond hair in loose waves to the shoulders; amber eyes; warm golden-tan skin; gold leaf along both cheekbones. He wears a black mourning doublet slashed to show gold silk, and keeps his dead sister's gold hairpin (a small sun) pinned in his own hair.
- **Endings:** *Gold and Green* (good), *The Twin's Pin* (bloody), *Let Them Look* (bloody).

**2. Mercy Halloran: the Investigator**
- **Want:** the truth, wherever it leads.
- **Wound:** her house is poor and honest, and that has never once been rewarded.
- **Secret:** her family has sold the Halloran vote to the Lord Assessor in return for paying its debts. She doesn't know what it was sold for.
- **Knife:** she will follow the evidence to your house and give it to the Provost, even if she loves you. Unless you give it to her first.
- **Route:** two detectives on opposite sides of the answer. The route that best solves the mystery, and the one most likely to put you on the gallows.
- **Voice:** plain, quick, practical, a dry wit she hides behind her notebook.
- **Look:** short and sturdy; a round open face with a strong brow; dark brown hair in a tidy low bun with a pencil pushed through it; steady dark brown eyes; warm deep brown skin. She wears the Halloran knot (cream and slate blue) tied at her throat, a mended slate-blue wool dress, and fingerless gloves, and carries a battered notebook.
- **Endings:** *Steady Hands* (good), *The Evidence* (bloody), *The Notebook* (bloody).

**3. Ines Corvane: the Watcher**
- **Want:** to be the person who knows the most when the music stops.
- **Wound:** Corvane children are raised in silence; she was not allowed to speak at table until she was twelve.
- **Secret:** she reports on you, by letter, to your own Grandmother. Corvane and Thornwick are old allies, and she was sent to watch you.
- **Knife:** if the Grandmother orders it, Ines will hand you to Linnet. She will tell you afterwards that she was sorry, if you are alive to hear it.
- **Route:** a romance between two people who are both lying. The route that leads to the Grandmother herself.
- **Voice:** soft, amused, asks questions instead of answering them.
- **Look:** slender and poised; a sharp elegant face with a pointed chin; glossy black hair in a precise chin-length bob with a straight heavy fringe; a band of violet-black paint across the eyes, temple to temple; pale grey eyes; pale olive skin. She wears a high-necked violet dress with silver buttons and black silk gloves, and carries a black lace fan.
- **Endings:** *Seen, Not Heard* (good), *The Report* (bloody), *Two Liars* (bloody).

**4. Hugo Morrow: the Favourite**
- **Want:** to be worthy of the crown everyone keeps telling him is his.
- **Wound:** his uncle the Lord Assessor raised him to be a king, and he only ever wanted to be a soldier.
- **Secret:** he is afraid of blood. He has never killed anyone, and he has lied about it since he was fifteen.
- **Knife:** when he learns his uncle cleared his path with your family's poison, he will choose the crown or you, in public, at the Crowning.
- **Route:** the open, warm, honest romance, which slowly reveals that the person at the centre of the plot is innocent and is being used. The route that leads to the Assessor.
- **Voice:** loud, warm, easy laughter, and terrible at lying.
- **Look:** tall and broad, a soldier's build; a strong square face with a crooked once-broken nose and a quick grin; dark auburn hair tied back in a short queue, the loose ends dipped crimson; green-brown eyes; ruddy tan skin. He wears a blood-red military coat with black frogging across the chest and a crimson sash. Duelling gloves are tucked in his belt.
- **Endings:** *The Crowning* (good: Hugo crowned with you beside him), *Uncle* (bloody), *The Ring* (bloody).

**5. Wynn Rook: the Smuggler**
- **Want:** money, out, and a ship.
- **Wound:** every Rook is told their house was bought with a queen's pity, and Wynn has never forgiven anyone for it.
- **Secret:** Wynn runs letters over the wall at night. They have carried every one of the Grandmother's letters, and they have read them.
- **Knife:** Wynn sells to whoever pays most. The highest bidder is the Lord Assessor, unless you pay more, in something other than money.
- **Route:** a thief's romance of night climbs, rooftops and the wall. It holds the only escape ending.
- **Voice:** fast, mocking, slangy (road cant), with sudden quiet honesty.
- **Look:** lean and wiry, quick-looking; an angular face with a wide mouth and a gap between the front teeth; rust-red hair in many thin braids tied back with leather cord, one black rook feather braided in at the left temple; bright green eyes; light brown skin with freckles. Wynn wears a battered rust-brown leather jerkin over a mismatched shirt, fingerless gloves, a knife at the belt, and a ring of keys.
- **Pronouns:** they/them (proposed).
- **Endings:** *Over the Wall* (good, the escape), *Nothing Given* (bloody), *Highest Bidder* (bloody).

**6. Teodor Ashgrave: the Dying Boy**
- **Want:** to do one thing that matters before he dies.
- **Wound:** consumption. He will not live to be twenty, and his house sent him anyway, to make up the five.
- **Secret:** he saw Linnet at the wine on the first night, and he has told no one, because he likes her.
- **Knife:** he will offer to confess to the poisonings, to hang in your place. Letting him do it is the cruellest thing in the game.
- **Route:** the tender, quiet route of books, the infirmary, and a deadline. Its good ending is still sad.
- **Voice:** gentle, wry, unafraid, quotes poetry and then apologises for it.
- **Look:** tall and very thin, delicate; a long pale face with hollow cheeks and faint shadows under the eyes; platinum-white hair, long and straight past the shoulders, worn loose; ice-blue eyes; very pale skin. He wears an ash-grey coat with a high grey fur collar and always holds a white handkerchief.
- **Endings:** *We Endure* (good, bittersweet), *In Your Place* (bloody: he hangs for you), *The Infirmary* (bloody).

### 4.4 Other students

- **Celestine Aurel** (dies in the Prologue; Lysander's twin):
  - **Character:** radiant, ambitious, favourite for the crown.
  - **Look:** honey-blond hair in an elaborate crown braid; amber eyes; gold leaf across the eyelids; a cream-and-gold gown.
  - **Art:** one sprite (2 expressions), one CG, and a portrait for the journal.
- **Oswin Pell** (comic relief and information):
  - **Character:** runs a book on who dies next, and pays out in copper.
  - **Look:** stocky, cheerful; black close-cropped curls; dark brown skin; copper ring in the left ear; a teal sea coat with copper toggles; a ledger under his arm.
- **Background students:** 25 more names for the board. Each gets one line of description and is drawn only in group CGs.

### 4.5 Staff and outsiders

- **Provost Mardell:**
  - **Character:** head of the Academy. A woman in her fifties, courteous, unhurried, unreadable. She wants the Crowning Year to finish cleanly, whoever wins.
  - **Look:** iron-grey hair in a severe braid; a plain silver mask over the upper face; black robes with a silver chain.
- **Lord Assessor Ferrand:**
  - **Character:** the King's envoy and the true antagonist. Charming, reasonable, patient. Hugo's uncle. He is the only adult at the Academy who doesn't wear a mask, because he says he has nothing to hide.
  - **Look:** a handsome man in his forties; neat dark beard going grey; black and deep crimson court clothes with a fur-trimmed half-cape; a gold chain of office.
- **Master Daw, the Master-at-Arms:**
  - **Character:** unmasked by privilege, blunt and fair. Missing two fingers on the left hand. Can be a mentor.
  - **Look:** grey stubble; scarred forearms; a leather jerkin.
- **The Physician:**
  - **Character:** names the poisons and signs the certificates. Wants Thornwick knowledge, and will trade.
  - **Look:** a beaked plague-doctor-style mask in brown leather; a black coat.
- **The Chaplain:**
  - **Character:** keeper of oaths, and sells confessions.
  - **Look:** a smooth white mask with no mouth; grey robes; a censer.
- **The proctors:**
  - **Character:** numbered, not named.
  - **Look:** identical white porcelain full-face masks with a black number painted on the brow; black hooded robes.
- **The Grandmother:**
  - **Character:** never appears at the Academy. Seen only in the Prologue flashback CG and in one late-game scene.
  - **Look:** a tiny old woman in black veils among the glasshouse plants, with green-stained fingers.

---

## 5. Systems

The systems are hidden under the writing. The player feels them through what characters say and sees their outcomes on the flowchart and in the journal. Keep them simple enough to track in the script.

### 5.1 Bonds
Each named character holds three values toward Wren:
- **Trust** (−3 to +3): do they believe you? It starts from their house's feeling about Thornwick.
- **Heart** (0 to 5): affection and desire. Only love interests can go above 3.
- **Fear** (0 to 3): what they think you could do to them. Most characters start at 1, because you are a Thornwick.

Combinations matter:
- high Heart with low Trust makes a jealous lover;
- high Trust with high Fear makes an obedient ally;
- high Heart with high Fear makes someone who will betray you first.

The journal shows **words, never numbers**: Cold, Wary, Civil, Warm, Close, Sworn, In love, Afraid of you.

### 5.2 Suspicion
- **Thornwick Suspicion** (0 to 10) is how hard the year is looking at the green table.
- **What raises it:** poisonings, careless choices, being seen near cups, and defending your cousins too well.
- **What lowers it:** helping the investigation, alibis, public good deeds, and pinning it on someone else.
- **At 10,** the next inquest accuses a Thornwick. If the tin is still in your trunk, it is you.
- **Shown** in the journal as the year's mood: "They nod to you in the cloister", "They move their cups when you pass".

### 5.3 Secrets
- **Secrets are items** in the journal, each with its owner and how you learned it.
- **Uses:**
  - trade;
  - confide (Trust rises both ways, and you become exposed);
  - threaten (Fear up, Trust down);
  - expose (in public or at an inquest);
  - protect (refuse to sell it).
- **The journal page "What they have on you"** lists what others know about your house. This is the tension meter of the game.

### 5.4 Clues
- Clues are items too, gathered in the **Evidence** page.
- An inquest choice can only be made if you hold the right clue or clues ("Produce the glove", "Name the song").
- Clues persist between runs as **truths** (§5.9) once you reach an ending that confirms them.

### 5.5 Pacts
- **Swearing a pact:** blood in the chapel; the partner stands with you at inquests, duels and in the dark.
- **Breaking one** marks you **Forsworn**:
  - devout characters treat you coldly;
  - some later choices close;
  - some open.
- **Refusing a pact** is remembered.

### 5.6 Witnesses
- Any act of violence asks: **who could have seen?**
- Each scene has a place tag (public, private, holy, hidden) that sets the risk.
- Before you act you can **look around**, at the cost of the moment possibly passing.
- **Seen** means an inquest. **Unseen** means an "accident". Witnesses can be bought, frightened, sworn or silenced.

### 5.7 The Standing
- The board ranks the year by merit, earned in lessons, trials and choices.
- Every death moves the board, and the player sees it move.
- The **cull** at the end of Ember and Frost Terms removes the bottom names. Being culled is an ending.
- The **crown** goes to whoever stands first at the Crowning. The player can aim for it, or help someone else to it.

### 5.8 Betrayal (both ways)
- **Your betrayals** are explicit choices, written as what they are, never marked with warnings or icons.
- **Their betrayals** come from a hidden **Knife** check at fixed points: Midwinter, the second cull, and the last week.
- The Knife rises with:
  - pressure (letters, Standing, threats);
  - what you know about them;
  - whether they have another way out.
- It falls with Trust and pacts.
- **Every betrayal has at least two tells beforehand** in the text. Examples:
  - someone stops using your name;
  - a borrowed thing is not returned;
  - a lie about where they were that a third person contradicts;
  - a letter in a hand you recognise.
- You can usually **turn a betrayal**:
  - by getting there first;
  - by forgiving it in the moment;
  - by removing their reason;
  - or, rarely, by surviving it.

### 5.9 Truths carried between runs
- Some endings unlock **truths**: facts the player now knows (for example "Linnet sings before a death" or "The Assessor is Hugo's uncle").
- In later runs, a truth unlocks new choices: "Ask Linnet why she sings."
- The true ending needs several truths. The protagonist simply has a feeling; nothing else explains it.

### 5.10 Time
- **Days are scenes, not a clock.** Each chapter has fixed story scenes, plus two to four **free evenings**, where you choose whom to spend time with.
- The others notice whom you choose.

---

## 6. Endings

There are about 30 endings. Each has:
- a **title**;
- a short **ending text** (100 to 400 words);
- an **ending card** illustration;
- a place on **the Tally Stone**, the ending gallery.

| # | Title | How it comes about |
|---|---|---|
| 1 | **Foxglove** | Poisoned by Linnet in Ember Term because you asked the wrong question too soon |
| 2 | **Below the Line** | Culled at the end of Ember Term |
| 3 | **Below the Line, Again** | Culled at the end of Frost Term |
| 4 | **The Tin** | The foxglove tin found in your trunk; hanged for the house |
| 5 | **Hanged at Dawn** | Seen killing someone; hanged behind the chapel |
| 6 | **The Wrong Neck** | You let Gideon hang for Celestine, and you live with it |
| 7 | **The Chalk Ring** | Killed in a duel |
| 8 | **The Midwinter Cup** | You drink the cup meant for Hugo |
| 9 | **Bell Tower** | Pushed, or you push |
| 10 | **Forsworn** | Broke a pact; your partner kills you in the chapel |
| 11 | **Blood** | You protect the house to the end, Ambrose is crowned, and you are the Grandmother's favourite now |
| 12 | **Patience Has Teeth** | You take Linnet's place and poison your own way to first on the board. Crowned |
| 13 | **The Thrush** | You expose Linnet; she hangs singing; Thornwick is broken |
| 14 | **Two Cousins** | You and Linnet run the poison together, and the Assessor hangs you both |
| 15 | **Gold and Green** | Lysander's good ending |
| 16 | **The Twin's Pin** | Lysander kills you with his sister's hairpin |
| 17 | **Let Them Look** | Lysander exposes your house in the Great Hall; every Thornwick hangs |
| 18 | **Steady Hands** | Mercy's good ending: the truth told, the Assessor broken, both of you alive |
| 19 | **The Evidence** | Mercy gives evidence, and you hang |
| 20 | **Seen, Not Heard** | Ines's good ending: you take the Grandmother's place together |
| 21 | **The Report** | Ines hands you to Linnet |
| 22 | **The Crowning** | Hugo's good ending: crowned, with you beside him |
| 23 | **Uncle** | Hugo chooses the crown over you, and his uncle sees you hanged |
| 24 | **Over the Wall** | Wynn's good ending: escape, nameless, by ship |
| 25 | **Highest Bidder** | Wynn sells you to the Assessor |
| 26 | **We Endure** | Teodor's good ending: one last spring |
| 27 | **In Your Place** | Teodor hangs for you |
| 28 | **Clean Hands** | You killed nobody, betrayed nobody, and were named heir. The hardest ending |
| 29 | **The Empty Board** | Everyone you loved is dead, and you are crowned |
| 30 | **Green** (true ending) | Linnet saved and turned, the Grandmother's plan and the Assessor's both exposed, the Concord's crown refused. Costs one life you would have saved |

**Ending rules**
- Early death endings are short: one page, the card, then the Stone, then back to the flowchart.
- Most endings unlock a truth or a locked node on the flowchart, so every death teaches something.
- Every love interest has at least one ending where they die because of you, and one where you die because of them.
- At least four endings are happy without being bloodless.

---

## 7. Art direction

The art has to be **consistent** across hundreds of images made by an image generator. That depends on four things:
- one **style anchor** used in every prompt;
- fixed **character descriptions** used word for word (§4);
- a **reference sheet** made first for every character and attached to every later image of them;
- strict **framing specifications**.

### 7.1 The look
**Painted gothic romance.**
- **Method:** semi-realistic digital painting with a visible oil-paint texture, like a classic illustrated novel cover. The faces are clean, readable and attractive, and closer to Western illustration than to anime. Line art is soft or absent; the edges are painted.
- **Mood:** candlelight, fog, frost and stone. Beautiful young people in a cruel old building.
- **Light:**
  - Warm candle-gold key light against cool blue-grey shadow.
  - Night scenes lean blue; interiors lean amber.
- **Colour:**
  - Muted and earthy overall. Each house colour is the one saturated note on its people.
  - Blood is the only pure red in the game, and it is used sparingly.
- **Avoid:**
  - glossy 3D-render looks;
  - plastic skin;
  - chibi proportions;
  - modern clothing or hairstyles;
  - text or watermarks in images;
  - extra fingers;
  - over-sexualisation.
  - Characters must look eighteen to twenty-one: never childlike, never middle-aged.

**The style anchor**, pasted at the start of every image prompt:

> Painted gothic romance illustration. Semi-realistic digital oil painting with visible brushwork, like a classic illustrated novel cover. Attractive, clean, readable faces, Western illustration style, not anime, not 3D. Muted earthy palette of stone greys, deep greens and soot browns, with warm candle-gold light and cool blue-grey shadow. Late-1700s-inspired clothing, academy and noble fashion. No text, no logos, no watermark.

**Period:** loosely late eighteenth century. The fashion of a fictional kingdom: frock coats, waistcoats, high collars, cravats and neckerchiefs, long gowns with fitted bodices, riding clothes, cloaks. There are no powdered wigs. The hair is free and romantic.

### 7.2 Image types and specifications

| Type | Size (px) | Background | Framing | Count (full game) |
|---|---|---|---|---|
| **Character reference sheet** | 1536×1024 | Plain warm grey `#8a8580` | Front view and three-quarter view, full body, side by side | 1 per character (~20) |
| **Sprite** | 1024×1536 | **Transparent** PNG | Waist-up to mid-thigh; head top at about 6% from the top; centred; body in three-quarter view turned toward the viewer's left, face toward the viewer | Base + expressions (§7.5) |
| **Background** | 1024×1536 (portrait) | Full scene | Eye-level camera. Keep the **middle 60%** horizontally free of key details (sprites stand there). Lower third can be darker (the text box sits there) | ~20 places × variants (§7.7) |
| **CG** (event illustration) | 1024×1536 | Full scene | Composed for portrait; important faces in the upper two-thirds | ~35 (§7.8) |
| **Ending card** | 1024×1536 | Full scene, darker and quieter | Single still image, symbolic | 30 (can reuse or crop CGs) |
| **Journal portrait** | 512×512 | Painted vignette, house colour behind | Head and shoulders | 1 per named character |
| **UI art** | Various | Transparent where needed | §8 | ~15 pieces |
| **House crests** | 512×512 | Transparent | Simple emblem | 8 |

**Lighting rule for sprites:** sprites use **neutral, soft, even light from the front-left** with no strong coloured cast. The engine tints sprites to match each scene (warm indoors, blue at night) with a CSS filter. This is what makes one sprite set work in every background.

**Sprite pose rule:** each character has **one base pose**. Expressions change **only the face** and, at most, the hands. Body, clothes, hair and framing stay identical between expressions so that swapping them never makes the character jump.

### 7.3 The workflow for consistent characters
1. **Reference sheet first.** Generate the character reference sheet from the style anchor plus the description in §4. Regenerate until it is right. This image is now the character's **canon**: save it in `art/ref/`.
2. **Base sprite.** Generate the base sprite with the reference sheet **attached as an input image**, transparent background, neutral expression.
3. **Expressions by editing.** Each expression is an **edit of the base sprite** (attach the base sprite as input): *"Change only the facial expression to [expression]. Keep everything else identical: same pose, same clothes, same hair, same framing, same lighting."*
4. **Check** each new image against the reference sheet before accepting it. Reject:
   - drift in hair colour or hairstyle;
   - a missing house mark;
   - changes in age;
   - extra or missing accessories.
5. **CGs:** attach the reference sheets of every character in the scene, and name each one in the prompt with their description.
6. Keep a **log** (`art/ART_LOG.md`) of each accepted image with its final prompt, so it can be reproduced.

### 7.4 Prompt templates

**Reference sheet:**
```
[STYLE ANCHOR]
Character reference sheet for a visual novel. Two views of the same character side by side:
full body front view, and full body three-quarter view. Plain warm grey background, soft even
studio light. Age 18 to 19.
Character: [NAME], House [HOUSE].
[PHYSICAL DESCRIPTION FROM §4, WORD FOR WORD]
House mark clearly visible: [MARK].
```

**Base sprite:**
```
[STYLE ANCHOR]
Visual novel character sprite. Use the attached reference sheet: this exact character.
Framed from mid-thigh up, centred, body turned three-quarters toward the viewer's left,
face toward the viewer. Head near the top of the frame. Transparent background.
Soft neutral even light from the front-left. Neutral, composed expression.
[PHYSICAL DESCRIPTION FROM §4]
```

**Expression edit:**
```
Edit the attached sprite. Change only the facial expression to: [EXPRESSION DETAIL].
Keep everything else identical: same pose, clothes, hair, accessories, framing, lighting
and transparent background.
```

**Background:**
```
[STYLE ANCHOR]
Visual novel background, portrait orientation, no people. [PLACE DESCRIPTION FROM §7.7].
[TIME/WEATHER VARIANT]. Eye-level view. Keep the centre of the image uncluttered, with the
main architectural interest at the edges and top. The lower third slightly darker.
```

**CG:**
```
[STYLE ANCHOR]
Visual novel event illustration, portrait orientation, cinematic composition.
Scene: [CG DESCRIPTION FROM §7.8].
Characters (use the attached reference sheets): [NAME: short description] ...
The protagonist, if present, is seen from behind or over the shoulder, emerald-green hair visible.
```

### 7.5 Expressions
**Standard set, for every love interest and every Thornwick (8):**

| Key | Expression |
|---|---|
| `neutral` | calm, composed, mouth closed |
| `smile` | a warm, genuine small smile |
| `smirk` | a knowing half-smile, one corner of the mouth |
| `sad` | eyes lowered, brows drawn, mouth soft |
| `angry` | brows down, jaw set, eyes hard |
| `shock` | eyes wide, lips parted |
| `flustered` | a faint blush, eyes glancing aside, a small embarrassed smile |
| `cold` | a flat stare, no warmth, chin slightly raised |

**Special expressions for each character (2 to 4 each):**

| Character | Specials |
|---|---|
| Linnet | `sing` (eyes half-closed, singing softly), `tears` (crying, trying to smile), `dread` |
| Ambrose | `scorn`, `fear` |
| Sorrel | `grin` (fierce), `blood` (spatter on face and collar) |
| Gideon | `nervous` (pushing up spectacles), `brave` |
| Lysander | `grief` (tears, furious), `tender` |
| Mercy | `thinking` (pencil to lip), `resolve` |
| Ines | `fan` (the fan raised over the lower face), `unmasked` (no paint, rubbed off, vulnerable) |
| Hugo | `laugh` (head back), `hurt` |
| Wynn | `grin` (gap-toothed), `serious` |
| Teodor | `cough` (handkerchief to mouth, a spot of blood), `peace` (eyes closed, smiling) |

**Variant outfits:** a separate base sprite plus `neutral`, `smile` and `shock` for each.
- **The Midwinter Feast mask:** every love interest and every Thornwick wears a decorative half-mask in their house colour.
- **Wounded:** Sorrel, Hugo and Lysander, with a torn sleeve, a cut and blood.

**Minor characters** (staff, Celestine, Oswin) get `neutral` plus two expressions.

### 7.6 Asset count for sprites (full game)
- 4 Thornwick cousins × (base + 8 standard + specials + feast variant): about 60 images.
- 6 love interests × the same: about 90 images.
- Minor characters: about 25 images.
- **Total sprites: about 175 images.** Expect to make roughly twice that, because of rejections.

### 7.7 Backgrounds
Each place has a description to use in prompts, and a list of variants. **Bold** marks the variants needed in Phase 1.

| Key | Place | Description for prompts | Variants |
|---|---|---|---|
| `gate` | The gate | A massive iron-bound oak gate in a high grey stone wall, a gatehouse arch with a portcullis, a muddy cart road, crows on the wall | **fog_dusk**, snow, rain |
| `quad` | The quad | A wide stone courtyard surrounded by grey gothic college buildings; at one side a tall black stone slab (the Tally Stone) carved with names; a plinth with a blindfolded stone figure (the Unseeing); a wooden notice board | **day**, night, snow, thaw |
| `hall` | The Great Hall | A vast gothic dining hall: long oak tables, hundreds of candles, a high table on a dais, banners of eight houses in eight colours, a hammerbeam roof | **feast**, day, midwinter (greenery, masks on tables), inquest (benches arranged, the Provost's chair centred) |
| `chapel` | The chapel | A narrow dark chapel, a blindfolded stone god above the altar, banks of votive candles, stained glass in muted colours | **night**, day |
| `cloister` | The cloister | A covered stone walkway around a small garden with a dead tree, arches, ivy | day, **night**, snow |
| `library` | The library | Tall dark bookcases with ladders, a reading table with candles, a high arched window | day, night |
| `glasshouse` | Physic garden and glasshouse | A Victorian-style iron-and-glass glasshouse full of medicinal plants, foxgloves, hanging bundles of herbs, potting benches, condensation | day, **night** (one candle burning) |
| `thornwick_room` | The Thornwick common room | A cosy cluttered room with green-painted panelling, dried herbs hanging from beams, a fire, a long table of jars and mortars | **evening**, night |
| `bedroom` | Wren's room | A narrow stone room under the eaves, a single bed, a travelling trunk, a small window with frost, a candle | **night**, morning |
| `stairs` | The north stairs | A steep spiral stone staircase descending into darkness, a single wall lantern | night |
| `tower` | The bell tower | A wooden bell chamber high up with a huge bronze bell, open arches showing a drop and the landscape below | night, dawn |
| `cellars` | Cellars and the old ring | A vaulted brick cellar, a chalk circle on the floor, torches | night |
| `ring` | The duelling ring (quad) | A chalk circle drawn on flagstones in the quad, students gathered at a distance (silhouettes), a rack of blunted swords | day |
| `infirmary` | The infirmary | A long white-washed ward with iron beds and curtains, bottles on shelves, pale window light | day, night |
| `kitchens` | The kitchens | A great stone kitchen with a hearth, copper pots, wine casks, a door to a cellar | night |
| `provost` | The Provost's study | A tower study, black panelling, a silver mask on a stand, a large ledger on a lectern, a window over the hill | night |
| `gallows` | The gallows yard | A bleak walled yard behind the chapel with a wooden gallows, frost on the ground, a grey dawn sky | dawn |
| `wall` | The wall at night | The top of a high stone wall with ivy, the moonlit valley and river town beyond | night |
| `cart` | The cart road (prologue) | A covered cart on a steep road up a fog-bound hill, a dark academy silhouette above | fog_dusk |
| `thornwood` | The Thornwood (flashback) | An old forest of thorn trees around a cluster of glasshouses glowing with lamplight | night |

### 7.8 CGs (event illustrations)
**Phase 1 CGs are marked ★.**

1. ★ **The cart:** five green-haired young people in a fogbound cart, seen from behind, the Academy looming. Wren in the foreground.
2. ★ **The toast:** Celestine Aurel at the high table, cup raised and candlelight on her gold, the moment before.
3. ★ **She falls:** Celestine collapsing, the cup spilling, Lysander catching her, the hall rising.
4. ★ **Three hundred heads:** the whole hall turning toward the Thornwick table, from behind the Thornwicks.
5. **The tin:** Wren's hands lifting a small tin from a slit trunk lining; seeds spill; candlelight.
6. **Lysander's oath:** Lysander on the plinth of the Unseeing, his hand cut, swearing before the year.
7. **Gideon's inquest:** Gideon standing alone before the Provost in the Great Hall.
8. **The first hanging:** the gallows at dawn, seen from a distance through a window, small and terrible.
9. **The chalk ring:** Hugo mid-lunge in the ring, grinning, the crowd behind.
10. **The board:** the Standing board with a red line ruled under the names, students crowding.
11. **The Midwinter Feast:** the hall full of masked students and candles, Linnet singing at the edge.
12. **The Midwinter cup:** a hand reaching for a cup, others watching, one face too still.
13. **The letter:** Wren reading the Grandmother's letter by a candle, a yew sprig on the desk.
14. **Linnet confesses:** Linnet in the glasshouse at night, gloves off, hands stained, crying.
15. **The second inquest:** the full Great Hall, an accused standing, the Assessor at the Provost's side.
16. **Thaw:** the quad in melting snow, something dark emerging from a drift.
17. **Ambrose:** Ambrose dead at the foot of the north stairs, Sorrel's knife on the step.
18. **The Crowning:** the Great Hall, the Provost holding a simple iron crown aloft.

**One romance CG per love interest (6), and one ending CG per love interest (6):**
- **Lysander:** in the snowy cloister, pressing his sister's pin into Wren's palm.
- **Mercy:** asleep on her notebook in the library, Wren's coat over her shoulders.
- **Ines:** wiping the paint from her eyes by a mirror, her eyes visible for the first time.
- **Hugo:** on the wall at dawn, laughing, his coat around Wren.
- **Wynn:** on the roof at night, both silhouetted against the moon.
- **Teodor:** in the infirmary window at dawn, holding Wren's hand.

**Plus:**
- **The Grandmother:** a tiny veiled figure among the glasshouse plants, by lamplight.
- **The Assessor:** at the window of the Provost's tower, smiling.

### 7.9 Consistency checklist (use for every accepted image)
- [ ] Hair colour and style match the reference.
- [ ] The house mark is visible and correct.
- [ ] The house colour appears in the clothes.
- [ ] Looks eighteen to twenty-one.
- [ ] Hands have five fingers and look natural.
- [ ] No text, logo or watermark.
- [ ] Sprite: transparent background, same framing as the base.
- [ ] The style matches the anchor: painted, not 3D, not anime.

---

## 8. Interface design

### 8.1 Principles
- **Phone-first portrait.** The game is designed for a 9:16 screen held in one hand. All controls must be reachable with a thumb.
- **Desktop and landscape:** the 9:16 stage sits in the centre. The space either side shows a blurred, darkened copy of the current background.
- **The art is the star.** The interface is dark, quiet and thin, and it never covers a face.
- **Diegetic touches:** parchment, ink, wax seals, carved stone, but used lightly. The interface must still read instantly.

### 8.2 Colours (UI)

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#14110f` | Main dark panels |
| `--soot` | `#2a2420` | Raised panels, buttons |
| `--parchment` | `#e9dfc8` | Text on dark; light panels |
| `--bone` | `#cfc4ad` | Secondary text |
| `--gold` | `#c9a24a` | Highlights, focus, important buttons |
| `--blood` | `#8e1f24` | Deaths, endings, danger; used rarely |
| `--thorn` | `#78a66e` | The player's colour; the flowchart vine; Wren's name plate |
| House colours | §2 | Name plates and journal tabs per character |

### 8.3 Type
- **Headings, names and titles:** *IM Fell English SC* (Google Fonts), an old-printed small-caps style.
- **Body text and dialogue:** *EB Garamond* (Google Fonts), at 19px on phones with a line height of 1.5. A setting can raise it to 24px.
- **Optional dyslexia-friendly font:** *Atkinson Hyperlegible*.

### 8.4 The main screen (in play)
Layout from top to bottom, portrait:
1. **Top bar** (transparent, 44px):
   - left: the chapter name in small caps;
   - right: three icons for **Log**, **Journal** and **Menu**.
2. **Stage** (full screen behind everything): the background, cover-fit, with sprites standing on the bottom edge of the stage. There are up to three sprite positions: `left`, `center`, `right`. When two characters are present, use left and right.
3. **The text box**, bottom 30% of the screen:
   - **Panel:** `--ink` at 88% opacity, a 1px `--gold` line at the top, and a faint parchment grain texture.
   - **Name plate:** a tab sitting on the top-left edge of the box. It is filled in the speaker's house colour, with their house crest icon and their name in IM Fell. Narration has no name plate.
   - **Text:** EB Garamond in `--parchment`, revealed letter by letter at an adjustable speed. A tap shows the whole line, and a second tap advances.
   - **Advance marker:** a small pulsing gold thorn at the bottom-right when the line is complete.
4. **Choices:**
   - Choices appear as **stacked cards** in the middle of the screen, above the text box. The background dims to 60%.
   - Each card is a `--soot` panel with a gold border, EB Garamond text, and full width minus 24px margins.
   - Cards fade in one after another (80ms stagger).
   - Choices that need something show it in small italic under the text: *"Requires: the glove"*. A choice you can't take is shown greyed only if you have seen it before in a previous run.
   - **Timed choices** (rare; only for violence) show a candle along the top edge of the choice box, burning down.
5. **Thought text** (Wren's inner voice) is set in italic with no name plate.

**Speaker emphasis:** the speaking character's sprite is full brightness and very slightly larger (102%). Others are dimmed to 70% brightness.

### 8.5 Transitions and effects
- **Scene change:** fade to black (0.4s), then fade in (0.5s).
- **Sprite enter/exit:** a 0.25s fade with a 12px slide.
- **Expression change:** a 0.15s crossfade.
- **CG reveal:** fade from black (0.8s).
- **Violence:**
  - a quick 2-frame white flash;
  - a small screen shake (6px, 0.3s);
  - optionally a red vignette pulse.
  - Effects are never repeated more than once per scene. A setting can turn shake off.
- **Death:**
  - the screen desaturates over 1.5s;
  - then the **ending card** appears;
  - then the title is "carved" letter by letter in IM Fell;
  - then *"Cut into the Tally Stone"*.
- **Night tint:** a CSS filter on sprites (`brightness(0.8) saturate(0.85) hue-rotate(-8deg)` as a starting point), set per scene by a tag.
- **Weather overlays** (optional, later): drifting fog, snow particles, rain streaks, as a transparent canvas over the background.

### 8.6 Other screens

**Title screen**
- **Background:** the gate in fog at dusk, animated slowly (a drifting fog layer and flickering crows).
- **Title:** the game's title in large IM Fell, with a thorn ornament beneath.
- **Buttons:** Continue, New Game, Flowchart, Tally Stone, Settings. They are stacked in the lower third.

**New game**
- Choose a name (default Wren).
- Choose pronouns.
- Choose Look A or Look B (two portrait cards).

**Log (backlog)**
- A scrolling list of the last 200 lines, with speaker names in their house colours.
- Tap a line to jump back to it. This is allowed only within the current chapter, and it asks for confirmation.

**Journal**
- A book-like panel with tabs along the side:
  1. **People:** a grid of journal portraits.
     - Tap one to see their name, house, crest, bond tier in words, what you know about them, secrets you hold on them, and memories (key moments you shared).
     - The dead have their portrait greyed, with a thin black ribbon across the corner.
  2. **Evidence:** clues found, each with a small icon (a glove, a cup, a leaf, a song) and a line of text.
  3. **Secrets:** what you hold, and **What they have on you**.
  4. **Letters:** each letter shown as a sheet of paper, with the leaf it came wrapped in.
  5. **Standing:** the current board, with a red line where the cull will fall.
  6. **The year's mood:** Thornwick Suspicion, shown in words.

**Flowchart**
- **Layout:** a tall, scrolling chart. Each chapter is a horizontal band with its name on the left.
- **Nodes:**
  - Scenes are **wax-seal circles**.
  - Seen nodes show the house colour of the main character in the scene.
  - Unseen nodes that you know exist show a grey seal with "?".
- **Links:** nodes are joined by a **thorn vine** (`--thorn`), drawn in SVG.
- **Endings:** small **headstone** shapes at the ends of branches. A found ending shows its title; an unfound one shows "?".
- **Tapping a node** opens a card:
  - the scene title and a one-line summary;
  - the date in the year;
  - **"Return here"**, which asks for confirmation and warns that later progress in this run will be lost (saves are kept).
- **Locked nodes** show their requirement as a hint: *"Requires: someone who owes you their life"*.

**Tally Stone (ending gallery)**
- A tall black stone slab, a single background image.
- Endings appear as names "cut" into it in IM Fell, in the order you found them. Undiscovered endings appear as faint scratches.
- Tap a name to see the ending card and text again.

**Save/Load**
- Nine slots plus one autosave. Each shows:
  - a thumbnail (the background of that moment);
  - the chapter;
  - the date in the year;
  - the time saved.

**Settings**
- text speed;
- auto-advance speed;
- text size;
- font (default / dyslexia-friendly);
- music volume and sound volume;
- screen shake on/off;
- timed choices on/off;
- gore descriptions full/softened;
- content notes.

### 8.7 UI art to generate
| Key | Description |
|---|---|
| `ui/title_logo` | The title in carved, gothic serif lettering with a thorn ornament, gold on transparent (or set it as text in IM Fell instead, which is safer) |
| `ui/crest_[house]` ×8 | Simple monochrome emblems, flat, centred, on transparent background, as icons: Halloran a knot; Ashgrave a mountain peak; Morrow a sword through a drop; Thornwick a thorny branch; Corvane a closed eye; Aurel a sun; Pell an anchor with a coin; Rook a feather |
| `ui/seal` | A wax seal disc, blank, for flowchart nodes (tinted by CSS) |
| `ui/headstone` | A small headstone silhouette for flowchart endings |
| `ui/tally_stone` | Full-screen background: a tall black stone slab in fog |
| `ui/parchment` | A tileable faint parchment grain texture |
| `ui/leaf_[bay/rue/yew]` | Three leaf sprigs for letters |
| `ui/evidence_[key]` | Small painted icons for clues: glove, cup, tin, leaf, sheet of music, candle, key, letter |

Most of the interface (panels, buttons, the vine) should be **built in CSS and SVG**, not images. That keeps it sharp and light.

---

## 9. Sound

Sound is optional until Phase 3.
- **Music:** around 12 tracks:
  - title theme;
  - the Academy by day;
  - night;
  - tension;
  - inquest;
  - feast;
  - grief;
  - romance (shared);
  - Linnet's song (a simple folk melody);
  - the Crowning;
  - two ending themes (dark and light).
- **Sounds:** about 20:
  - a door, footsteps on stone, a bell, a cup set down, glass breaking;
  - a crowd gasp, a blade drawn, a body falling;
  - a rope (implied), a quill writing, paper unfolding;
  - wind, rain, fire crackle;
  - a choice tap;
  - the ending carve.
- **Sources:** royalty-free libraries (with licences recorded in `audio/CREDITS.md`), or AI music tools. Keep the licence of every file.

---

## 10. Technical design (for ChatGPT)

### 10.1 Stack
- **Plain HTML, CSS and JavaScript.** No framework and no build step: the game must run by opening `index.html` through any simple static web server.
- **Ink** for the story script:
  - Ink is a scripting language made for branching narrative.
  - The script is written in `.ink` files, compiled to `.json` with **inklecate** (the Ink compiler) or the **Inky** editor.
  - The JSON is run in the browser by **inkjs** (one JS file in `lib/`).
- **Saves** live in `localStorage`.
- It must work offline. A service worker (`sw.js`) and a `manifest.webmanifest` are added in Phase 4, so it installs like an app on phones.
- Hosting: any static host (GitHub Pages works).

### 10.2 Folder structure
```
index.html
manifest.webmanifest
sw.js
css/
  main.css            (tokens from §8.2, layout, components)
js/
  main.js             (boot, screen manager)
  story.js            (wraps inkjs: continue, choices, tags, variables, save/restore state)
  stage.js            (backgrounds, sprites, CGs, tints, transitions, effects)
  textbox.js          (name plate, text reveal, advance)
  choices.js          (choice cards, requirements, timers)
  journal.js          (people, evidence, secrets, letters, standing, mood)
  flowchart.js        (nodes, vine, return-here)
  gallery.js          (Tally Stone)
  saves.js            (slots, autosave, thumbnails)
  settings.js
  audio.js
  data/
    characters.js     (id, display name, house, colours, sprite list, portrait)
    houses.js         (id, name, motto, colour, crest)
    places.js         (background keys and variants)
    endings.js        (id, title, card image, Tally Stone order)
lib/
  ink.js              (inkjs)
story/
  main.ink            (includes all chapters; declares all variables)
  prologue.ink
  ch01.ink ... ch12.ink
  endings.ink
  main.json           (compiled; this is what the game loads)
art/
  ref/                (character reference sheets, not shipped)
  sprites/[character]/[pose]_[expression].webp
  bg/[place]_[variant].webp
  cg/[key].webp
  end/[key].webp
  portraits/[character].webp
  ui/...
audio/
  music/  sfx/
```

All art ships as **WebP** (quality 85). Sprites keep transparency. Original PNGs are kept outside the shipped folder.

### 10.3 Script conventions (Ink tags)
Ink lines can carry **tags** (text after `#`). The engine reads them to drive the presentation. This is the contract between the script and the code:

| Tag | Meaning | Example |
|---|---|---|
| `# bg: place_variant` | Change background (with fade) | `# bg: hall_feast` |
| `# tint: day/night/candle/dawn` | Sprite tint for the scene | `# tint: candle` |
| `# show: id expression position` | Show or change a sprite | `# show: linnet smile left` |
| `# hide: id` | Remove a sprite | `# hide: linnet` |
| `# cg: key` / `# cg: off` | Show or hide a full-screen CG | `# cg: she_falls` |
| `# music: key` / `# music: off` | Change music (crossfade) | `# music: feast` |
| `# sfx: key` | Play a sound | `# sfx: glass_break` |
| `# fx: shake/flash/blood/desat` | One-off effect | `# fx: flash` |
| `# node: id \| Title \| Summary` | Marks a flowchart node; the engine saves a snapshot here | `# node: p_feast \| The Feast \| Celestine raises a cup.` |
| `# ending: id` | Triggers an ending screen | `# ending: foxglove` |
| `# clue: id` | Adds a clue to the journal | `# clue: gloves` |
| `# secret: id` | Adds a secret | `# secret: lysander_quarrel` |
| `# letter: id` | Adds a letter | `# letter: grandmother_midwinter` |
| `# memory: char \| text` | Adds a line to a character's memories | `# memory: mercy \| She lent you her pencil.` |
| `# chapter: Name` | Sets the top-bar chapter name | `# chapter: The Green Table` |
| `# timer: seconds` | Next choice is timed | `# timer: 6` |

**Speakers:** a line starting with `ID:` is dialogue by that character, so `mercy: You touched the cup.` shows Mercy's name plate. A line with no speaker is narration. A line starting with `>` is Wren's thought, shown in italic.

**Variables:** all game state lives in **Ink variables**, declared in `main.ink`, so the script can read them and the engine can display them:
- **Bonds:**
  - `trust_mercy`, `heart_mercy`, `fear_mercy` (one set per character);
  - `knife_[id]` (hidden).
- **Suspicion and Standing:**
  - `suspicion`;
  - `standing` (the player's merit);
  - `rank`.
- **State:**
  - `alive_[id]` (true/false);
  - `forsworn`;
  - `has_tin`;
  - `found_tin`;
  - `route` (none, lysander, mercy, ines, hugo, wynn, teodor, linnet, alone).
- **Pacts:** `pact_[id]`.
- **Truths carried between runs:** stored by the engine outside the Ink state, and passed in at the start of each run as variables `truth_[id]`.

**Choices with requirements** are written with Ink conditions: `* {has_clue_gloves} [Produce the glove.]`. The engine can show unmet requirements if the choice text ends with a tag: `* [Produce the glove.] # req: the glove`.

### 10.4 Saving and the flowchart
- **Saving** stores the inkjs state JSON (`story.state.toJson()`), plus the current stage (background, sprites, music), plus the journal data.
- **The flowchart:** every time a `# node:` tag is reached, the engine saves a **snapshot** (the same data as a save) under that node's id, in a separate `localStorage` key. "Return here" loads that snapshot.
- **Seen nodes and found endings** are stored in a **global profile** that is never wiped by new games.
- **The chart's shape** (which node leads to which) is written by hand in `js/data/flowchart.js`, as a list of nodes with chapter, position and links. It is simpler and more reliable than working it out from the Ink file.

### 10.5 Performance and phones
- Preload the next scene's background and sprites during the current scene.
- Keep WebP backgrounds under about 300 KB and sprites under about 200 KB.
- Use `100dvh` and safe-area insets (`env(safe-area-inset-bottom)`), so the text box is never under the iPhone home bar.
- Use touch only. Never rely on hover.
- Test on a real phone at every phase.

---

## 11. Writing rules

### Voice
- **Period voice, written plainly.** Short sentences. Concrete nouns. No modern idioms, no therapy-speak, no winking at the audience.
- Characters are clever, educated, frightened young people in an old institution: formal when it suits them, cruel when it's quicker, funny when they're scared.
- **Narration** is in Wren's close first person, present tense (proposed). It is dry, observant and physical: hands, cups, candles, frost. As a Thornwick, Wren notices plants, smells, and what's left in the bottom of a cup.
- **Understatement over spectacle.** The target register: *"Your name goes on the Tally Stone before noon, cut sharp enough to catch a fingernail."*

### Banned (the "AI slop" list)
- "a testament to", "tapestry", "dance of", "symphony of";
- "the weight of [abstract noun]", "something shifted", "a beat";
- "eyes that held…", "let out a breath she didn't know she was holding";
- "it's not X, it's Y" as a habit;
- "and that's okay";
- characters announcing their feelings in full sentences;
- everyone sounding equally witty;
- villains who explain their plans.

### Each voice
| Character | Rhythm |
|---|---|
| Wren | dry, observant, quick, private fear |
| Linnet | soft, warm, old-fashioned; talks about plants when frightened, sings when very frightened |
| Ambrose | clipped, superior, the occasional surprising kindness |
| Sorrel | blunt, impatient, funny by accident |
| Gideon | hesitant, precise, apologising, then suddenly brave |
| Lysander | formal, elegant, cutting, raw underneath |
| Mercy | plain, quick, practical, dry |
| Ines | soft, amused, questions instead of answers |
| Hugo | loud, warm, laughing, a bad liar |
| Wynn | fast, mocking road cant, sudden honesty |
| Teodor | gentle, wry, poetry, then apology |
| The Assessor | reasonable, kind-sounding, never raises his voice |
| The Provost | courteous, final |

### Romance, betrayal, death
- Romance is built on **tension and restraint**. Touch is rare and therefore huge. On the page: up to a kiss and a closed door (proposed).
- **Love must cost something.** Every route asks the player to give up a safety.
- Every love interest should seem capable of betraying you, right to the end, including those who never do.
- **Betrayals need a reason the player can respect**, at least two tells beforehand, and a moment where the player *sees it land*.
- **Deaths:** brief and concrete, one precise detail. Every named death gets a Tally Stone scene, and the dead are remembered afterwards: an empty chair, a habit taken up by someone who loved them.

### Choices
- Two to four options. They are written as what Wren says or does, never as moral labels.
- About one meaningful choice every 600 to 1,000 words, plus the free evenings.
- Telegraph that a choice matters, but not how it will turn out.
- A choice that kills you in the same chapter must have a tell beforehand.

### Production rules for the script
- **State bible:** every variable, where it is set and where it is read, listed in `story/STATE.md`. Update it with every scene.
- **The empty-chair rule:** any scene with a character who might be dead needs a version without them, or a substitute. Write group scenes with roles ("whoever is closest to you"), filled from whoever is alive.
- **Branch on what matters** (route, life and death, the tin, the big secrets). Use variant lines, not variant scenes, for small differences.

---

## 12. Phases

There are five phases. Each ends with a **check** you can play on your phone. Don't start the next phase until the check passes and you are happy. The first two phases are deliberately cheap: they prove the look and the engine before the big spend on writing and art.

### Phase 0: The Look (art and tone test)
**Goal:** prove that ChatGPT can make art that is good and consistent, and that the writing voice is right, before anything is built.

**Make:**
1. The style anchor test: 4 trial images of the same scene (the Great Hall feast) to settle the style. Pick one, and adjust the anchor text if needed.
2. **Reference sheets** for 3 characters: **Linnet, Lysander, Mercy**.
3. **Base sprite plus all 8 standard expressions** for Linnet and Lysander (18 images).
4. **2 backgrounds:** `hall_feast` and `bedroom_night`.
5. **1 CG:** *She falls*.
6. **UI mock-up:** one static image (or a quick HTML page from ChatGPT) of the play screen, with the hall background, Linnet's sprite, the text box, a name plate, and two choice cards.
7. **Writing sample:** the Prologue's feast scene (about 1,500 words), written to §11.

**Check (all must pass):**
- [ ] Linnet's 9 sprite images look like one person, and Lysander's 9 do too.
- [ ] Sprites sit naturally on both backgrounds with the tint filter.
- [ ] The CG's characters are recognisably the same as their sprites.
- [ ] The UI mock-up reads clearly on a phone screen.
- [ ] The writing sample sounds right, with nothing from the banned list.
- [ ] You like it.

**If it fails:** change the style anchor or the art direction now. It is cheap now and very expensive later.

**Cost:** about 30 to 50 images, plus one writing session.

### Phase 1: The Slice (engine and Prologue)
**Goal:** a complete, working game engine, with the Prologue fully playable on a phone.

**Build:**
- The whole engine from §10: story.js with all the tags in §10.3, the stage, the text box, choices, transitions, saves (slots and autosave), the log, settings, title screen and new-game screen.
- A first version of the journal (People and Evidence) and the flowchart (nodes, vine, return-here).
- One ending (`foxglove`, triggered by a test choice) with the ending card and the Tally Stone.

**Write:**
- The complete **Prologue** in Ink (about 8,000 to 10,000 words). This includes the unpack-the-trunk branch and at least 12 choices, and it ends at the start of Chapter 1.

**Art:**
- Phase 0 assets, plus:
  - base sprites with 8 expressions for **Ambrose, Sorrel, Gideon, Celestine** (minor set);
  - backgrounds `gate_fog_dusk`, `cart_fog_dusk`, `quad_day`, `thornwick_room_evening`, `chapel_night`;
  - CGs ★1 to ★4;
  - the 8 house crests;
  - journal portraits for everyone who appears.

**Check:**
- [ ] The Prologue plays start to finish on a phone without errors, in portrait, with the text box clear of the home bar.
- [ ] Every Ink tag in the Prologue does what it should.
- [ ] Save in the middle, close the browser, reopen, load: same background, sprites, music and text.
- [ ] The flowchart shows the Prologue's nodes; "Return here" restores the exact state at a node; choosing differently creates a new branch on the chart.
- [ ] The test ending plays, and it appears on the Tally Stone after restarting.
- [ ] It feels like a real game for 20 minutes.

### Phase 2: The Common Route (Ember Term)
**Goal:** all the systems working, across a long stretch of story.

**Build:**
- All systems from §5:
  - bonds (shown in words);
  - suspicion;
  - clues and secrets;
  - pacts;
  - the Standing board, with the cull screen;
  - free-evening choice screens (a map-like choice of where and with whom);
  - the inquest presentation (accuse, defend, produce evidence);
  - the full journal.
- Truths that carry between runs (stored in the profile, passed into Ink).

**Write:**
- Chapters 1 to 4 (about 50,000 words), including the first inquest, the duel, the first cull, and 6 to 8 endings.

**Art:**
- Reference sheets and full sprites (standard and special expressions) for all six love interests and the four cousins.
- Sprites for the minor staff.
- All Ember Term backgrounds.
- CGs 5 to 10.
- Evidence icons.

**Check:**
- [ ] Three very different playthroughs of Ember Term give visibly different bonds, journal contents and endings.
- [ ] The state bible (`STATE.md`) matches the script, with no variable set and never read, and none read and never set.
- [ ] A dead character never appears afterwards (test by killing each possible victim).
- [ ] The journal's words match what has happened.
- [ ] You still want to play it.

### Phase 3: One Full Route (decision point)
**Goal:** one complete route through to its endings. This proves the whole shape of the game, and is the point to decide whether to commit to the rest.

**Write:**
- Chapter 5 (the Midwinter Feast, all of it, with the route lock).
- Then **one** route through Chapters 6 to 12 (about 45,000 words) with all its endings.
- Recommended: **Mercy**, because her route explains the mystery most fully and touches every system.

**Build:**
- the route lock;
- knife checks;
- the second inquest;
- the Crowning presentation;
- music and sound (§9).

**Art:**
- Feast variants;
- CGs for Midwinter, the letter, Linnet's confession, the second inquest and the Crowning;
- Mercy's romance and ending CGs;
- the remaining backgrounds that route uses.

**Check:**
- [ ] The whole game, from Prologue to an ending on Mercy's route, plays on a phone with no errors.
- [ ] The mystery resolves fairly: a tester can say who the poisoner was and how they could have known.
- [ ] Every ending on the route is reachable, and the flowchart shows the paths to them.
- [ ] **Decide:** continue to Phase 4, cut the scope (for example to three routes), or change course.

### Phase 4: The Full Game
**Goal:** the remaining routes, the true ending and polish.

**Write:**
- The remaining five routes, Linnet's turn, the true ending *Green*, and all remaining endings.
- Then an editing pass on the whole script against §11.

**Art:**
- All remaining CGs and ending cards;
- the Tally Stone;
- weather overlays;
- any sprites still missing.

**Build:**
- PWA (service worker, manifest, icons);
- a full accessibility settings pass;
- performance tuning;
- final flowchart layout.

**Check:**
- [ ] Every node on the flowchart is reachable.
- [ ] Every ending is reachable.
- [ ] The game installs to a phone's home screen and plays offline.
- [ ] A complete run takes 5 to 8 hours.

---

## 13. Asset and file naming

- **Character ids** (used everywhere):
  - Thornwicks: `wren`, `linnet`, `ambrose`, `sorrel`, `gideon`;
  - love interests: `lysander`, `mercy`, `ines`, `hugo`, `wynn`, `teodor`;
  - others: `celestine`, `oswin`;
  - staff: `provost`, `assessor`, `daw`, `physician`, `chaplain`, `proctor`.
- **Sprites:** `art/sprites/[id]/[pose]_[expression].webp`. Examples: `art/sprites/linnet/base_smile.webp`, `art/sprites/hugo/feast_neutral.webp`.
- **Backgrounds:** `art/bg/[place]_[variant].webp`, for example `art/bg/hall_feast.webp`.
- **CGs:** `art/cg/[key].webp`, for example `art/cg/she_falls.webp`.
- **Ending cards:** `art/end/[ending_id].webp`.
- **Portraits:** `art/portraits/[id].webp`.
- **Reference sheets** (not shipped): `art/ref/[id].png`.
- **Ink knots** are named by chapter and scene: `ch02_inquest`, `ch05_feast_cup`.
- **Flowchart node ids** match the knot names.

---

## 14. Open questions for the author

1. **Title:** *The Crowning Year*, *Patience Has Teeth*, *Foxglove*, *The Tally Stone*, or another.
2. **Narration:** first person present (proposed), first person past, or close third?
3. **Pronouns and looks:** confirm that the player chooses pronouns and one of two looks, and that every love interest is open to every protagonist.
4. **Wynn's pronouns:** they/them (proposed), or he or she?
5. **How explicit:** violence and romance levels; anything to rule out (self-harm, suicide)?
6. **The art style:** the painted semi-realistic look in §7.1, or something else (more anime, more storybook)? Phase 0 is where this gets tested.
7. **First release size:** the full game, or Prologue + common route + three routes?
8. **Sound:** AI-generated, a library, or a composer?

---

## 15. Standing instructions for ChatGPT

Follow these in every chat about this game.

**Code**
- Plain HTML, CSS and JavaScript with inkjs. No frameworks and no build tools. The game runs from a static server.
- Follow the folder structure in §10.2 and the Ink tag contract in §10.3 exactly. If something new is needed, propose a new tag first and add it to the table.
- When changing a file, give the **complete file**, not fragments, unless asked otherwise.
- Phone-first portrait. Test layouts at 390×844, with safe-area insets.
- Keep the interface to the colours, fonts and components in §8.
- After each change, list what to test by hand on a phone.

**Art**
- Every image prompt starts with the style anchor (§7.1). Characters are always described word for word from §4, with their reference sheet attached.
- Follow the sizes and framing in §7.2. Sprites always have a transparent background and the base pose. Expressions are edits of the base sprite that change only the face.
- Check every image against §7.9 before saying it is done.
- Log every accepted image's prompt in `art/ART_LOG.md`.

**Writing**
- Follow §11. Use only the characters in this document unless asked to invent more. Everyone is eighteen or older.
- Write scenes in Ink with the tags in §10.3. At the end of each scene, list the **variables read** and **variables set**, and update `story/STATE.md`.
- Every betrayal needs a reason and at least two tells before it. Every death is permanent and remembered.

**Process**
- Work only on the current phase (§12). Don't build ahead.
- At the end of a phase, go through its check list item by item and report honestly what passes and what doesn't.
