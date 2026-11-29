# Friggle Fraggle and the Hollow Heart — Design Overview

*A Londown Mystery.* A story-driven puzzle-and-courtroom game for phones, starring Friggle Fraggle, a
polite gentleman frog in a navy suit, and his little brother Tiggle Taggle, who wants to be exactly like him.

This folder is the complete plan. Everything else in `hollow-heart/` gets built from it.

| Doc | What's in it |
|---|---|
| [00-overview.md](00-overview.md) | This page: the pitch, the pillars, the scope, the decisions made, what I need from you |
| [01-world-and-characters.md](01-world-and-characters.md) | Londown, its rules (hearts, Stilling, the law), the glossary, and the full cast |
| [02-story.md](02-story.md) | The whole plot: four cases, every twist, every clue, every contradiction and its solution |
| [03-gameplay.md](03-gameplay.md) | How it plays: investigation, puzzles, trials, the screens, the systems, the numbers |
| [04-puzzles.md](04-puzzles.md) | All 43 puzzles, with their answers, hints and the templates that run them |
| [05-art-bible.md](05-art-bible.md) | Art direction, the generation pipeline, the consistency rules, the asset list and the credit budget |
| [06-audio.md](06-audio.md) | Music, leitmotifs, sound effects, text blips |
| [07-writing-guide.md](07-writing-guide.md) | Tone, each character's voice, formatting rules, and a sample scene |
| [08-tech.md](08-tech.md) | Engine architecture, the script language, the data formats, the tooling, testing and deployment |
| [09-production-plan.md](09-production-plan.md) | Milestones, how each session works, risks, and how I check my own work |

---

## The pitch

Londown is a foggy, gas-lit, Victorian city where every citizen is a stuffed toy. Each toy is alive because of a
little hand-stitched heart sewn inside them. Lately, toys have been found **Still**: hearts gone, lying lifeless
as ordinary toys. The newspapers blame a phantom that leaps across the rooftops in the fog: **Spring-Heeled
Jack-in-the-Box**.

Friggle Fraggle, Esq., the most courteous Advocate at the Old Bobbin, defends the wrongly accused, solves every
puzzle anyone hands him, and never, ever raises his voice (except to say *"I say!"*). Tiggle, his fluffy little
brother, carries the Scrapbook of evidence and copies everything Friggle does.

Over four cases the brothers follow the trail of the stolen hearts from a tea room to a museum gala, a clockwork
factory and the burned ruins of the Grand Workshop where every toy in Londown was once made. The trail leads to
a secret Friggle has kept for ten years: **Tiggle is not his batch-brother at all.** In the last case Friggle is
accused of the crime himself, and Tiggle, alone, has to stand up in court and defend him in his own voice.

## The three pillars

1. **A mystery that plays fair, then pulls the rug.** Every twist is foreshadowed by clues the player can
   actually see (see the clue-seeding table in [02-story.md](02-story.md)). The final reveal makes you want to
   replay Case 1.
2. **Puzzles you want to solve.** 43 hand-designed brain teasers handed out by the people of Londown, each worth
   *Ribbits*, with three hints for those who need them. No filler, nothing that needs outside knowledge.
3. **Courtroom drama with manners.** Cross-examine witnesses, press them politely, present the evidence that
   breaks their story, and watch them come apart at the seams (sometimes literally).

Underneath all three: **a story about two brothers.** Tiggle learns that being Friggle's brother doesn't mean
being a copy of him, and Friggle learns that a family you choose is no less a family.

## What kind of game this is (and isn't)

- **Genre:** Story-led detective adventure: Layton-style exploration and brain-teasers, Ace-Attorney-style
  investigation and cross-examination. Those games are the *genre* touchstones; everything here (names,
  characters, terms, UI, art, music) is original. We never use their terms ("Objection!", "Hold it!",
  "picarats", "hint coins", "Court Record") or their visual designs.
- **Platform:** Phone first, portrait orientation, one-handed tap controls. Built as a web app (installable
  PWA), so it also plays in any desktop browser. No app store needed. See [08-tech.md](08-tech.md).
- **Length:** About 6–8 hours across four cases plus an epilogue. 43 puzzles (13 required, 30 optional) plus 5
  post-game bonus puzzles.
- **Audience/rating:** Everyone 7+. Peril and mystery, no gore: toys are *Stilled*, never killed, and the
  ending reveals that the Stilled can be woken.
- **Look:** Cute, anthropomorphic, stylised pixel art: chunky plush characters with big expressive faces,
  acting like little people, on painterly gas-lit backgrounds. See [05-art-bible.md](05-art-bible.md).
- **Language:** British English throughout.

## Scope at a glance

| | Count |
|---|---|
| Cases | 4 (+ prologue and epilogue) |
| Speaking characters | 22 (+ Spring-Heeled Jack) |
| Character sprites (poses/expressions) | ~150 |
| Backgrounds | 28 (+ lighting variants made in code) |
| Special illustrations (CGs) | 15 |
| Evidence items | ~55 |
| Puzzles | 43 + 5 bonus |
| Trials | 4 (7 trial days) |
| Script | ~5,500 text boxes (~80,000 words) |
| Music | 14 tracks + 3 music-box motifs |

## Decisions I've made (veto any of them, otherwise they stand)

1. **The game lives in `hollow-heart/`** in this repo, next to (and separate from) *Night Shift at Lilypad
   Park*, which stays untouched.
2. **Title:** *Friggle Fraggle and the Hollow Heart*.
3. **Web/PWA, not a native app:** I can build, test and screenshot it here; you can play it from a link on your
   phone. It can be wrapped for app stores later if you ever want.
4. **The plushies' Build-A-Bear branding is not used.** Tiggle's arm badge becomes a plain red heart patch, which
   the story turns into a major plot point.
5. **Friggle's and Tiggle's real physical differences become canon.** Friggle is a smooth sage-green fleece
   frog; Tiggle is a fluffier, brighter lime frog. It's a running joke ("Why am I fluffier than you?") and then
   the evidence for the big twist.
6. **The smiley-face pin on Friggle's lapel was made by Tiggle**, and it's the key piece of evidence in the
   final trial.
7. **PixelLab** for all generated art (and for music/SFX if your plan allows). Pixel art suits the API and the
   genre's history.
8. **Talking characters bob and squash like plushies** instead of needing full lip-sync, with a single "mouth
   open" frame for the main cast.
9. **Hints cost Spare Buttons** found by tapping the scenery; puzzles are scored in **Ribbits**; a trial
   mistake breaks one of five **teacups** of composure.

## What I need from you

Only two things, and neither blocks the start.

**1. PixelLab credits.** The art spike used $0.13; the balance is **$4.39**. My estimate for all the visuals,
with retries and a 40% safety margin, is **about $12** (breakdown in [05-art-bible.md](05-art-bible.md#credit-budget)).
Adding **$8–10** covers it. I log every generation's cost in `art/ledger.csv` and stop to tell you if spending
runs more than 25% over plan.

**2. Optional: a PixelLab subscription tier for audio.** Their music generator needs Tier 2 and sound effects
need Tier 1. With it, the full soundtrack and SFX cost about $3 in usage. Without it, I'll make the music and
effects in code (the Plan B in [06-audio.md](06-audio.md)), which works but will sound more retro.

Nothing else. Story, puzzles, design, code and art direction are all decided in these docs.
