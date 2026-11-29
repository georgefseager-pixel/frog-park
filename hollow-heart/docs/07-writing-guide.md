# Writing Guide

## Tone

Warm, witty and a bit theatrical, with real stakes underneath. The comedy is character comedy (vanity, pomp,
gloom, Tiggle's earnestness) plus a steady drip of puns. The drama is played straight: when a toy is Stilled, nobody
jokes. Courtroom scenes escalate: polite → pointed → explosive → a big emotional landing.

Touchstones for *feel* (never for content): the gentle melancholy and puzzle-loving decency of the Layton games; the
snap, puns and melodrama of Ace Attorney; a Victorian storybook narrator's affection for everyone in it.

## Hard rules

1. **A text box holds at most 3 lines, about 105 characters.** Split long speeches. One idea per box.
2. **Every line sounds like its speaker.** Cover the name plate: you should still know who's talking.
3. **British English**, lightly Victorian. "Rather," "dreadful," "I dare say," "splendid." **Never** "OK," "guys,"
   "awesome," or anything that sounds like this century.
4. **No swearing.** Insults are toy-shaped: "you moth-eaten mop," "you over-stuffed pincushion."
5. **Nobody dies.** Toys are *Stilled*. Never "dead," "killed," "murdered" (except Percival's legal Latin gaffes
   that the Judge corrects).
6. **Clue colour is precious.** `{red}` only for the words a player must remember. At most one red phrase per box.
7. **Fair play.** If a contradiction depends on a fact, that fact was shown to the player before the testimony, in
   a line they had to read or an item they had to collect.
8. **The player is never ahead of Friggle for long.** If a clue is obvious, someone notices it within a scene or two
   (unless it's a deliberate long-game seed from the clue table).
9. **Jokes stop for grief.** Stilling discoveries, the brothers' fight, the hearthbox opening: no gags.
10. **Puns:** about one per scene, preferably in names, signs and newspaper headlines. Never in a sad moment.

## Formatting conventions

| Kind | How it's written | How it shows |
|---|---|---|
| Speech | `friggle: Good morning.` | Name plate + text |
| Speech with expression | `friggle (smile): Good morning.` | Sprite changes before the line |
| Thought | `friggle: (Saved by vocabulary.)` | Blue text in parentheses |
| Narration | `> Buttonhole Lane. Seven o'clock.` | No name plate, italic |
| Clue | `{red}the gas tap key{/}` | Red text |
| Pause | `{pause}` | Short beat in the typing |
| Shout | `{big}I SAY!{/}` | Larger text, shake |

The full script syntax is in [08-tech.md](08-tech.md#the-script-language-teacup).

## Voice sheets

**Friggle Fraggle.** Courteous, precise, warm; long polite sentences that end in a sharp point. Apologises reflexively.
Gets *quieter* when angry. Thoughts are wry. Never sarcastic to anyone weaker than him.
- "I do beg your pardon, Inspector, but I'm afraid the teacup disagrees with you."
- "Manners first, then answers."
- (thought) "Breathe, Friggle. Gentlemen do not panic. They simply perspire with dignity."

**Tiggle Taggle.** Short, excited sentences. Capitals when thrilled. Asks "why" a lot. Copies Friggle's phrases
slightly wrong ("Manners first, then… pancakes?"). Brutally honest without meaning to be. In Case 4, his sentences
get shorter and braver.
- "Brother! BROTHER! There's a clue under the table and it's STICKY!"
- "Why are grown-ups always 'just stepping out for air'? Where does all the air go?"
- "I'm not a lamb. And I'm not a copy. I'm Tiggle."

**Sir Percival Pricklesworth, QC.** Florid, grandiose, theatrical; mangled Latin; refers to himself in the third
person when riled. Honest underneath.
- "Ipso facto, et cetera, QED, Mr. Fraggle! The mouse is guilty in at least three dead languages!"
- "A Pricklesworth never loses. A Pricklesworth occasionally… *pauses to reconsider.*"

**Judge Hootleby.** Drowsy, kindly, easily swayed, sometimes unexpectedly sharp. "Hoo—hm."
- "Hoo—hm. Objection… sustained? Overruled? Which one did I say last time? Let's have the other one."

**Inspector Basset.** Slow, gloomy, plain-spoken, follows his nose. "By my nose!"
- "By my nose, Mr. Fraggle, it's an open-and-shut case. They always are, until you open them."

**Dr. Ambrose Wadding.** Soft, soothing, sympathetic, medical. Calls everyone "my dear lamb" or "little lamb." Hums.
Never raises his voice until the end. After the unmasking: clipped, bitter, tired.
- "There, there, little lamb. Nothing anyone could have done."
- (after) "You want a confession? Here it is. I was *good* at being a sheep."

**Mrs. Martha Crumpet.** Northern, warm, bustling. "Dearie," "love," "ee," food as comfort.
- "Sit down, dearie, before you fall down. There's a bun with your name on it. Well, with icing on it."

**Pip Squeakly.** Cockney, quick, cheeky, drops his h's. "Extra! Extra!" "Blimey."
- "Extra! Extra! Mouse wrongly accused, toff in a suit gets 'im off! Read all about it! ('S'me. I'm the mouse.)"

**Montague Plumage.** Vain, petulant, name-drops himself. "Do you know who I *am*?"
- "I was taking my evening constitutional. Peacocks must be *seen*, Mr. Fraggle."

**The Great Marvello.** Showman to the core, hurt underneath. "Ta-daaa!"
- "Everyone always thinks it's the fox. One vanishing pocket watch, *years* ago, and it's 'lock up your valuables.'"

**Corvin Quill.** Pedantic, clipped, "Precisely."
- "The plinth was armed at six o'clock. Not five fifty-nine. Not six-oh-one. *Precisely* six."

**Lady Lavinia Loftwick.** Grand, snobbish, oblivious, accidentally helpful.
- "I know quality when I hear it, Mr. Fraggle. And *that* was a cheap wine glass."

**Augustus Cogwell.** Blustering tycoon, everything is business. Steam when angry.
- "Hearts, Fraggle! Imagine a factory that makes *hearts*! Think of the dividends!"

**Nell Nettle.** Fiery, fair, working-class pride.
- "I said he'd pay. I meant *wages*, you great tin kettle."

**Velvet Pinch.** Cool, precise, purring, devastating when she cracks.
- "I left at seven. I always leave at seven. Punctuality is one of my many virtues."

**Tock.** Only plays recordings or states facts in capitals. "CLICK. WHIRR."
- "CLICK. WHIRR. CYLINDERS ARE CHANGED BY THE SECRETARY. WHIRR."

**Gerald Longfellow.** Gentle, slow, short-sighted, starts every line with "Ah."
- "Ah — I'd know Mr. Fraggle anywhere. Well. Anywhere well lit."

**Agatha Thimbleton.** Calm, wise, wry, a craftswoman's turns of phrase.
- "A heart's only a little bit of red cloth, dear. It's what you stitch into it that counts."

## Sample scene: the opening of Case 1

This shows the voice, the pacing and the script format together. (It's a first draft of the real thing.)

```
== c1_lodgings_open
@bg lodgings
@music tiggle
@show tiggle point at center
> 22½ Buttonhole Lane. Seven o'clock in the morning.
tiggle (point): {big}I SAY!{/}
tiggle (point): I say!! {pause}I… {big}SAY!!!{/}
tiggle (pout): Hmm. When Brother says it, the whole courtroom goes quiet.
tiggle (pout): When I say it, next door's budgie says it back.
@sfx door
@show friggle tea at left
@move tiggle right
friggle (smile): Good morning, Tiggle. And whom are we objecting to at this hour?
tiggle (excited): The mirror, Brother! It says I can't be an Advocate!
friggle: Does it, indeed. And how did the mirror put its case?
tiggle (sad): It showed me. I'm very small. And very fluffy. And very, VERY green.
friggle (thinking): Three facts, plainly presented. A strong opening.
friggle (smile): But an Advocate isn't measured in inches, Tiggle. Nor in fluff.
tiggle (surprised): Then what's he measured in?
friggle (bow): Manners first, then answers. The rest is merely paperwork.
tiggle (thinking): Brother… why AM I fluffier than you?
friggle (nervous): Ah. Well. Some of us are simply more… {pause}exuberantly stitched.
tiggle (happy): Exuberantly! That's a good word. I'm writing it down!
friggle: (Saved by vocabulary. Again.)
tiggle (neutral): Brother, your pin's wonky.
friggle (smile): It's meant to be wonky. You made it wonky.
tiggle (pout): I was very little.
friggle: And I'd sooner go without my head than without it.
friggle (present): Which reminds me. I have something for you.
@item scrapbook
friggle: Tiggle Taggle, I hereby appoint you {red}Clerk of the Scrapbook{/}.
tiggle (excited): A REAL clerk?! With a REAL book? For REAL clues?!
friggle (smile): Real clues, real evidence, and the occasional real sticky bun.
friggle: Crumbs on the pages are discouraged. But expected.
tiggle (proud): I won't let you down, Brother. Not ever.
friggle: (He straightened a tie that was already straight. I wonder where he gets that from.)
tiggle (thinking): Now I just need a tie that's as good as yours. Can I borrow one?
friggle: The drawer at the back of the wardrobe. Mind, it's darker than the inside of a teapot back there.
@puzzle 001
tiggle (happy): Got one! It's red! I'm practically— {pause}oh. It's longer than I am.
friggle (smile): Perhaps the clip-on, for today.
tiggle (proud): The clip-on's my favourite anyway. It's very serious.
@sfx door_bang
@show crumpet worried at center
crumpet (worried): Mr. Fraggle! Oh, Mr. Fraggle, come quick!
crumpet (crying): It's the Colonel, love. In my tea room. He's… he's gone {red}Still{/}.
@music stop
@shake
crumpet (crying): And they've taken our Pip. They say he did it!
friggle (determined): …Tiggle. Fetch the Scrapbook.
tiggle (determined): Already got it, Brother.
@mystery open 1
@goto c1_tearoom_arrive
```

## Naming conventions

- Puns on London places: Londown, the Seams, the Lint, Cottonwick, Big Bean, Scotland Yarn, the Old Bobbin,
  Buttonham Palace.
- Character names: alliterative or descriptive (Pricklesworth, Basset, Quill, Pinch, Cogwell, Longfellow).
- Newspaper headlines: always a pun ("STITCH IN TIME SAVES MOUSE!").
- Evidence names: plain and descriptive ("The Colonel's Teacup"), so they're easy to find in a hurry.
