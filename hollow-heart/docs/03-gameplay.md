# Gameplay

## The loop

Each case cycles through four modes:

```
 STORY ──▶ INVESTIGATION ──▶ TRIAL ──▶ STORY (ending)
   ▲            │  ▲            │
   │            ▼  │            ▼
   └────────  PUZZLES (handed out by characters, found in scenery)
```

- **Story:** dialogue scenes, cutscenes, CGs. Tap to advance.
- **Investigation:** explore locations, examine scenery, talk to people, collect evidence and Spare Buttons,
  solve puzzles. Progress is gated by required evidence, required puzzles and required conversations.
- **Trial:** cross-examine witnesses, present evidence, answer the Judge's questions, point at pictures. Lose
  all your teacups and the day restarts from the last testimony.
- **Puzzles:** self-contained brain-teasers. Most are optional; 13 are required to advance the story.

## Screen layout (phone, portrait)

The layout borrows the two-screen idea: a **stage** on top for the picture, a **panel** underneath for
everything you touch. One thumb reaches it all.

```
┌───────────────────────────┐
│ ☰            ✦ 12   ◎ 340 │  ← top bar: menu · Spare Buttons · Ribbits
├───────────────────────────┤
│                           │
│         STAGE             │  ← 320×240 pixel-art stage, scaled to the screen width
│   background + characters │     (characters, CGs, court, puzzle illustration)
│                           │
├───────────────────────────┤
│ ┌ Friggle ┐               │
│ │ I say, Tiggle, mind the │  ← dialogue box: name plate, 3 lines, ▼ to advance
│ │ teapot. It's still warm.│
│ └─────────────────────▼───┘│
├───────────────────────────┤
│                           │
│          PANEL            │  ← context controls: actions, choices, Scrapbook,
│   [Examine] [Talk] [Move] │     puzzle UI, cross-examination buttons
│        [Scrapbook]        │
└───────────────────────────┘
```

- **Stage** is a fixed 320×240 native canvas (4:3), scaled to the full screen width with crisp nearest-neighbour
  scaling. Everything drawn on it shares one pixel grid.
- **Dialogue box** sits *below* the stage so it never covers the art (small phones need every pixel of picture).
- **Panel** fills the rest. On tall phones it has room for big buttons; on short phones the panel scrolls.
- **Landscape / desktop:** the stage and panel sit side by side; same logic, wider screen.
- Safe-area insets respected (notches, home indicators).

## Controls

| Action | Input |
|---|---|
| Advance text | Tap the dialogue box or the stage |
| Finish a line instantly | Tap while it's typing |
| Fast-forward (already-read lines only) | Hold the ▶▶ button |
| Examine | In Examine mode, tap the stage. A magnifier shows where you tapped. |
| Choose | Tap a choice button |
| Menu | ☰ |
| Back | ← button on every sub-screen; browser/Android back does the same |

Everything works with a mouse too, and with the keyboard on desktop (Space/Enter advance, Esc back, arrow keys
for menus and statements).

## Story mode

- Typewriter text with per-character **blips** (each character has their own pitch/timbre: see
  [06-audio.md](06-audio.md)).
- **Characters talk by bobbing**: a little squash-and-stretch hop at each phrase, like a plush being jiggled.
  The main cast also has a "mouth open" frame that alternates while text types.
- **Text colour codes:** red = an important clue, blue = inner thoughts (in parentheses), green = Tiggle's
  Scrapbook notes.
- Stage effects: screen shake, flash, slide-in/slide-out, zoom punch, speed lines, the **"I say!" bubble** (a
  big hand-drawn speech bubble with Friggle's word in it, a flash, a shake, a sound).
- **Auto mode** and **text speed** in Settings. Lines you've already read can be skipped.
- **Backlog:** swipe down on the dialogue box (or tap ⌃) to read the last 50 lines.

## Investigation mode

The panel shows four actions:

| Action | What it does |
|---|---|
| **Examine** | Tap anything on the stage. Hotspots give a line from Friggle or Tiggle; some give evidence, some start puzzles, some hide Spare Buttons. A tick appears on things you've examined. |
| **Talk** | Choose a person present, then a topic (topics with new information are marked ✦). Some topics only appear once you have certain evidence. You can also **present** Scrapbook items to anyone for a reaction. |
| **Move** | Go to a connected location, or open the **Londown map** to travel across town. |
| **Scrapbook** | Evidence and Profiles. Tap an item for its full page; some items can be examined further (zoom in, turn over, open). |

- **"What next?"**: the Mysteries Ledger page has a **"Tiggle's Thoughts"** line under the current objective
  ("I think we should talk to Pip, Brother!"). No getting stuck.
- When all required items in an investigation are found, Friggle says so, and Move shows the way forward (to court,
  or to the next day).
- **Puzzles** are offered by characters ("I say, would you care for a little puzzle?") or found by examining
  things (a strange lock, a scribbled note). Optional ones can be declined and come back later.
- **Spare Buttons:** 3–5 hidden per location, found by tapping the right spot (a sparkle and a "pop"). Each is
  found once.

## Puzzle mode

```
┌───────────────────────────┐
│ PUZZLE No. 012   ◎ 30     │
│ Marvello's Cups           │
├───────────────────────────┤
│  (illustration or the     │  ← stage area: the puzzle picture
│   puzzle's own drawing)   │
├───────────────────────────┤
│ "Three cups, one marble.  │  ← the question, scrollable
│  I swap the left and …"   │
├───────────────────────────┤
│                           │  ← interaction area (template-specific)
│   [cup]   [cup]   [cup]   │
│                           │
├───────────────────────────┤
│ [Hints ✦] [Memo] [Quit] [Submit] │
└───────────────────────────┘
```

- **Hints:** three per puzzle, plus a **Super Hint**. Hint 1–3 cost 1 Spare Button each, the Super Hint 2. Once
  bought, hints stay unlocked.
- **Memo:** a transparent scribble layer over the puzzle for working things out (pen, eraser, clear).
- **Quit:** leave without penalty (optional puzzles only).
- **Value:** each puzzle is worth 10–60 **Ribbits**. Each wrong answer knocks 10% of the original value off, to a
  floor of 40%.
- **Correct!** screen: the answer explained in a few lines + a stamp ("Splendid!", with Friggle's thumbs up).
  **Not quite** screen: "Try again?" / "Quit." Story-required puzzles can't be quit, only retried.
- Solved puzzles go into **Tiggle's Puzzle Book** (replayable, sorted by number; replays award nothing).
- Missed optional puzzles go to the **Lost Property Office** at Scotland Yarn (opens in Case 2), so nothing is
  ever lost for good.

## Trial mode

### The courtroom

Four camera positions, each its own background: **defence bench**, **prosecution bench**, **witness stand**,
**judge's bench**, plus a **wide shot**. A quick horizontal pan connects them when the speaker changes.
Characters stand behind the bench (a separate foreground layer) so the counter cuts across their middle.

### Teacups

Your composure: **five teacups** at the start of each trial day. A wrong presentation or wrong answer breaks one
(a big blunder at a climactic moment breaks two). Lose them all and the Judge loses patience: **"Court is
adjourned… for a nice lie down."** Retry from the start of the current testimony, with teacups refilled. There's no
permanent game over.

### Testimony → cross-examination

1. The witness gives their **testimony** (3–6 statements, title card at the top: "— What I Saw —").
2. Then **cross-examination**: statements cycle one at a time. The panel shows:

```
┌───────────────────────────┐
│  ◀   Statement 3 of 5   ▶ │
├───────────────────────────┤
│  [ Pardon me— ]  (press)  │
│  [ Observe! ]   (present) │
│  [ Scrapbook ]            │
└───────────────────────────┘
```

- **Press** ("Pardon me—"): the witness elaborates. Pressing can reveal extra statements, unlock new testimony,
  add evidence, or give a hint. Pressing is never penalised.
- **Present** ("Observe!"): open the Scrapbook and pick evidence or a profile to present against the current
  statement. Right item at the right statement: **"I SAY!"** Wrong: a teacup breaks and the Judge or Percival
  scolds you.
- Some statements accept two different correct answers with different dialogue (noted in [02-story.md](02-story.md)).

### Other trial interactions

| Interaction | How it works |
|---|---|
| **Choice** | The Judge or Friggle asks a question; pick one of 2–4 answers. Wrong costs a teacup. |
| **Present on demand** | "Show me the evidence that proves it!" Pick from the Scrapbook. |
| **Point at the picture** | Open a picture (a crime-scene sketch, a photograph) and tap the spot that proves your point. |
| **Mechanical testimony** | (Case 3) Statements are sound clips. Press to replay. |
| **Tiggle's Hunch** | Stuck? Tiggle whispers a nudge ("Psst, Brother… the curtains…"). Costs 1 Spare Button. In Case 4, Pip does the whispering for Tiggle. |

### Case 4: Tiggle at the bench

Same rules, new voice. His buttons read **"Wait!"** (press) and **"Look!"** (present). His objection starts as a
squeaky copy of "I say!" and, at the climax, becomes his own **"That's a fib!"** with its own bubble, sound and
animation. His teacups are a doll's tea set.

## Meta systems

### Tiggle's Scrapbook
- Two tabs: **Evidence** and **Profiles**. Crayon-style page per item: icon, name, one-line description, full
  description.
- Items with **[Examine]** open a detail view: zoomable picture with hotspots, or a document (reports, letters,
  the newspaper, the ledger page) rendered as a styled paper page.
- Items update as you learn more (e.g. the Exhibit 47 card gains its donor's "W."), with a "✦ Updated" badge.

### The Mysteries Ledger
Numbered open questions (No. 1–19, all listed in [02-story.md](02-story.md#the-mysteries-ledger-complete)).
Solved ones get a "SOLVED" stamp. The top shows **the current objective** and **Tiggle's Thoughts**.

### Ribbits and unlocks
Total Ribbits unlock extras on the title screen's **Bonus** menu:

| Ribbits | Unlock |
|---|---|
| 300 | **Gallery**: character art and CGs |
| 600 | **Music Room**: every track |
| 900 | **Mrs. Crumpet's Teatime Teasers**: 5 bonus puzzles |
| 1200 | **Tiggle's Diary**: a short illustrated epilogue page per case, in Tiggle's voice |

(Maximum available from the 43 main puzzles: ~1,500.)

### Saving
- **Autosave** at every scene change, puzzle solve and testimony start. One autosave slot per profile plus 3
  manual slots.
- Saves live in the browser's local storage. **Export/Import save** (as a short code) in Settings so a save can
  move between devices.
- **Case Select:** once a case is finished it can be replayed from its start.

## Onboarding (Case 1 teaches everything)

| Moment | Teaches |
|---|---|
| Lodgings, Puzzle 001 | Puzzles: reading, submitting, hints (one free Spare Button given), memo |
| Friggle appoints Tiggle Clerk of the Scrapbook | The Scrapbook |
| Downstairs | Examine, Talk, topics, finding a Spare Button (Tiggle finds the first one) |
| Buttonhole Lane | Move, the map |
| The Mysteries Ledger appears | Objectives, Tiggle's Thoughts |
| Trial, Basset's testimony | Cross-examination, press, present, teacups (the first wrong present here is free) |
| Montague's testimony 3 | Point at the picture |
| Montague's testimony 4 | Presenting profiles; choices |

Tutorials are short in-character lines from Friggle teaching Tiggle, never walls of text, with a one-tap
"Got it" card the first time a new control appears.

## Difficulty and fairness rules

- Every contradiction must be answerable from evidence the player **already holds** when the testimony starts.
- Every required puzzle has a Super Hint that all but gives the answer. Nobody gets stuck.
- No timers, no reflex tests. (One exception: the Case 4 recess has a ticking music box for atmosphere, but nothing
  is timed.)
- Required progress is never hidden in an obscure hotspot. Hotspots needed to advance are large, and Tiggle's
  Thoughts point at them.
- Puzzles never depend on English wordplay that doesn't translate, outside knowledge, or colour alone.

## Accessibility

- Text size: Normal / Large / Extra Large (the dialogue box grows; the stage shrinks a little).
- Text speed and auto-advance.
- High-contrast dialogue box option.
- Every puzzle is solvable without colour vision (shapes/labels back up colour).
- **Reduce motion**: turns off shakes, flashes and pans.
- Separate volume sliders: music, effects, text blips.
- No audio-only information: sounds always come with captions (vital for Tock's recordings).
- Large tap targets (minimum 44×44 CSS px).

## Settings

Text speed · Auto mode · Text size · High contrast · Reduce motion · Music / SFX / Blip volume · Haptics (Android) ·
Export / Import save · Reset game · Credits.

## Screen list

Title · Case Select · Bonus (Gallery, Music Room, Teasers, Diary) · Settings · Story · Investigation · Talk ·
Map · Scrapbook (list, item page, examine view, document view) · Mysteries Ledger · Puzzle intro card · Puzzle ·
Hints · Puzzle result · Puzzle Book · Lost Property Office · Trial (testimony, cross-exam, choice, point-at-picture)
· Adjourned (game over) · Verdict · Save/Load · Credits.
