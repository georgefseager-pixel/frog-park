# Art Bible

This doc is the contract every piece of art is checked against. Its machine-readable twin is
[`../art/bible.json`](../art/bible.json): palettes, canvas sizes, prompt fragments, expression lists. The pipeline
scripts read the JSON, so the two must agree; if they disagree, the JSON wins and this doc gets fixed.

## 1. The look

**Cute, anthropomorphic, stylised pixel art.** These are plush toys who live like little Victorian people.

- **They act.** Characters lean in, recoil, bow, point, clutch their lapels, throw up their arms, sip tea. Every
  pose reads as a *person* doing something, not a toy sitting on a shelf.
- **They emote.** Big, glossy, expressive eyes (for frogs: sitting on top of the head, on the eye-bumps), eyelids
  and brows that move, mouths that open in cartoon shapes, blushes, sweat drops, tears.
- **Chibi-ish proportions.** About 2½ heads tall. Big round heads, small soft bodies, stubby mitten hands that still
  gesture clearly, big round feet.
- **Plush, not plastic.** Soft rounded silhouettes, visible stitched seams as a design accent, fabric suggested by
  texture (Friggle's smooth fleece, Tiggle's long tufty fur, Wadding's woolly curls, Cogwell's rivets).
- **Rendering.** Clean dark outline in deep plum ink (`#2a1f33`), never pure black. 3–4 tone cel shading, warm key
  light from the upper left, a cool rim light on the right edge. Minimal dithering. Saturated but soft colours for
  characters; backgrounds a step more muted so the characters pop.
- **Backgrounds.** Painterly pixel art of gas-lit Victorian interiors and foggy streets, built like stage sets:
  straight-on, centred, with clear floor space in the middle for the characters.

**Not this** (what the spike taught us; see §2): pixelated photographs of plushes; stiff, front-facing "product shots";
flat colour fills with faces drawn on top; generic cartoon frogs with huge eyes in the middle of the face.

## 2. What the art spike proved (Nov 2026, $0.13 spent)

Sixteen test generations to learn the API's habits before writing this. Contact sheets are in [`img/`](img/), the
raw images in [`../art/spike/`](../art/spike/).

| Test | Result | Verdict |
|---|---|---|
| Photo → `image-to-pixelart` ([round1](img/round1.png), 3rd) | Very faithful Friggle, clean pixel art, but it's just the photo pixelated: stiff and literal | **Not the style.** Useful only as a colour/identity reference |
| Photo as `pixflux` init image ([round1](img/round1.png), 2nd/6th) | Basically the photo, downsampled | Never for characters |
| `pixen` text only ([round1](img/round1.png), 4th; [round3](img/round3.png), 4th) | Stylised and appealing but off-model: big generic cartoon eyes in the middle of the face, no wavy smile | Good style energy; identity must be anchored |
| `edit-image-pixen` expression edits ([round2a](img/round2a.png)) | Shocked and thinking poses kept the design, colours and scale perfectly | **The workhorse for expressions and poses** |
| `edit-image-pixen` species swap ([round2a](img/round2a.png), hedgehog) | A frog turned into a hedgehog barrister, same style and scale, genuinely charming | **How every supporting character gets made** |
| `bitforge` with style image ([round2a](img/round2a.png)) | Muddy, off-style | Don't use |
| `pixen` backgrounds 320×240 ([round2b](img/round2b.png), left) | Cosy, coherent, readable tea room | **Backgrounds: pixen** |
| `pixflux` background ([round2b](img/round2b.png), right) | Good but drifted (electric bulbs in 1880) | Backup only |
| Code-built shape sketch → pixen render ([round3](img/round3.png), [round4](img/round4.png)) | On-model, but flat, stiff and lifeless | **Rejected** (and by you, rightly) |
| Code-drawn face overlays ([round5](img/round5_faces.png)) | Consistent but ugly and flat | **Rejected.** Faces come from the model. |
| Pose edit "pointing" ([round4](img/round4.png), 2nd) | Great energy, **but it drew big eyes in the middle of the face and invented striped brown socks** | Shows the two failure modes the QA gates catch |

### Known failure modes, and what we do about each

| # | Failure | Countermeasure |
|---|---|---|
| F1 | **Eyes drawn mid-face on frogs** (the model reads nostrils or the face as needing eyes) | (a) Our frogs have **no nostrils**. (b) Every frog prompt says *"his eyes sit on top of his head, on two round bumps"*. (c) **Face-zone gate** (§6) auto-rejects new dark/white blobs in the mid-face area. (d) For pure expression changes, the **head-swap composite** (§5.4) keeps the body identical. |
| F2 | Invented clothing/colours (brown socks) | Every edit prompt restates the outfit. **Palette gate** (§6) rejects >3% off-palette pixels, then the palette lock snaps the rest. |
| F3 | Literal photo look | Photos are never inputs for characters. Only the style anchor and approved masters are. |
| F4 | Off-model identity from text alone | Every sprite descends from an approved master by *editing*, never by fresh generation. |
| F5 | Prompt over 500 characters (edit endpoint limit) | Prompt templates (§7) are budgeted; the generator script refuses over-length prompts before spending. |
| F6 | Size drift between sprites | Fixed canvas per character; baseline alignment in post; silhouette-height gate. |
| F7 | Modern details in backgrounds (bulbs, plugs) | Background prompt suffix bans them by naming the period lighting ("gas lamps, candles, oil lamps"); manual review. |

## 3. Technical specs

| Thing | Spec |
|---|---|
| Stage | **320×240** native pixels; everything shares this pixel grid at 1:1 |
| Character canvas: adult | **160×192** (character 140–180 px tall) |
| Character canvas: small (Tiggle, Pip) | **128×160** (Tiggle ~110 px tall, about ⅔ of Friggle) |
| Character canvas: wide (Montague's tail) | **192×192** |
| Character canvas: tall (Gerald the giraffe) | **160×240** (his head can poke in from the top of the stage) |
| Backgrounds and CGs | **320×240** opaque |
| Evidence icons | **64×64** transparent (shown at 2× in the Scrapbook) |
| Puzzle illustrations | 320×240 or panel-sized (multiples of 4) |
| UI | Mostly CSS/SVG + a few 9-slice pixel frames (multiples of 4) |
| Sides | Always multiples of 4 (API requirement) |
| Outline | `#2a1f33` "ink", 1 px |
| Light | Key light upper-left (warm), rim light right (cool) |
| Formats | PNG-32. Final sprites packed into per-character atlases at build time. |

**Scale rule:** a sprite's canvas *is* its on-screen size. We never rescale pixel art (it breaks the grid). Height
differences between characters come from their canvases and how much of it they fill, both defined in `bible.json`.

## 4. Palettes

Each character has a locked palette (light → shadow). Approved masters are quantised to these, then every later
sprite of that character is snapped to the master's final palette. Full hex lists live in `bible.json`; the key
colours:

| Character | Key colours |
|---|---|
| Friggle | fleece sage `#b5d19b` `#93b77d` `#739a62` `#557a4c` · suit navy `#34416e` `#26305a` `#1b2244` · shirt `#f3efe4` · tie `#d8473f` `#a8302c` · pin `#fbf7ea` |
| Tiggle | lime fur `#c6ee7e` `#a3dc5a` `#7fbd3c` `#5c9a2a` · tie `#2b2b33` `#17171c` · heart patch `#e0434f` `#b02a38` |
| Percival | spines `#8a5a3b` `#6b432b` `#4c2f1f` · face `#f2e3c6` · wig `#f4f1ea` `#d6d1c6` · gown `#2d2a33` · monocle `#e2b84b` |
| Hootleby | tawny `#a77b52` `#85603f` · face disc `#efe0c2` · robes `#b8323a` `#8c2430` · ermine `#f4f1ea` |
| Basset | tan `#c99a63` `#a87b4b` · ears `#7a5233` · muzzle `#f1e6d4` · coat `#b08a58` · bowler `#3a3036` |
| Wadding | fleece `#f6f3ec` `#e2dccf` `#c9c1b0` · face `#efe2cc` · coat `#2f2b35` · spectacles `#c9a24a` |
| Wolstan (wolf) | grey `#8d8f99` `#6e707a` `#50525c` · belly `#c4c5cc` · eyes `#e8c23c` |
| Mrs. Crumpet | honey `#c8904f` `#a8743c` `#845a2c` · cap `#f6f1e6` · apron `#e9a3b0` on `#f6ecd9` · thimble `#c8ccd4` |
| Pip | grey `#9a9aa3` `#7c7c86` · ears `#e7a9b3` · cap `#6e5a44` · scarf `#b8463a` |
| Montague | body `#2f6db5` `#24528c` · tail `#2aa198` `#1d7a73` · eye-spots `#e2b84b` · waistcoat `#b49ad6` |
| Colonel | walrus `#8e7a6b` · tusks `#efe6cf` · coat `#b83232` · medals `#e2b84b` |
| Marvello | fox `#e07a35` `#b85d24` · chest `#f6ecd9` · cape `#2d2a33` lining `#c0283a` |
| Tortle | shell `#7f8a4a` · skin `#b9b07a` · tweed `#8a7b62` |
| Quill | feathers `#2b2f3d` `#1c1f2a` · gloves `#8d8e95` · ink `#1a1240` |
| Loftwick | poodle `#f7f3f0` · bow `#e88aa8` · pearls `#efe9e1` |
| Cogwell | tin `#b8bcc4` `#8e939c` · painted check `#b8463a`/`#f2e3c6` · key `#c9a24a` |
| Nell | cloth skin `#f0d2b4` · yarn hair `#c9452f` · pinafore `#6d8fbf` |
| Pinch | fur `#2a2830` `#1a1920` · lace `#f4f1ea` · eyes `#7ccf6a` |
| Tock | helmet `#23305a` · brass `#c9a24a` |
| Gerald | giraffe `#e8b964` patches `#a8692e` · cap `#5b6b4a` |
| Agatha | patchwork `#d98a8a` `#9fb58a` `#d6b25a` `#6f87a8` · tape measure `#e8cf4a` |

## 5. The pipeline

All generation goes through `tools/pixellab/` scripts. **No ad-hoc API calls**: every call is logged with its cost
in `art/ledger.csv`, and every output lands in `art/raw/` before anything is approved.

### 5.1 Phase 0: Style lock (first production task, budget $1.50)

Goal: one approved **style anchor**, a Friggle master that is cute, anthropomorphic, expressive and on-model.

1. Generate candidates by three routes, at Friggle's canvas (160×192):
   - **A. pixen, text**: 8 seeds of the anchor prompt (§7.1), which describes identity in detail and the style
     in strong words.
   - **B. pixen edit restyle**: take the best route-A candidate and edit it towards identity ("make the smile a
     wide wavy stitched line; smaller glossy black eyes on the head bumps; remove nostrils…").
   - **C. Pro Flash create** (5–6 generations each): 3 candidates with the anchor prompt and the best A/B result as
     style reference.
2. Contact sheet of all candidates next to the plush photo. Score each against the **anchor checklist**:
   - [ ] Reads instantly as *Friggle*: sage fleece frog, navy suit, red tie, smiley pin, wavy stitched smile
   - [ ] Eyes on the head-bumps; nothing eye-like in the middle of the face
   - [ ] Cute: big head, small body, soft round shapes, a friendly face
   - [ ] Anthropomorphic: a pose with personality (hands clasped, a slight lean, a polite smile)
   - [ ] Clean outline, cel shading, not muddy, not photographic
   - [ ] Survives an expression edit (test the top 2 with "shocked" and "pointing")
3. Pick one. Lock its palette. Commit it as `art/approved/friggle/master.png`, record the seed and prompt in
   `bible.json`.
4. **Tiggle is derived from the anchor**, never made separately: edit "make him a smaller, fluffier child with
   long tufty bright lime fur, a straight stitched smile, a small black clip-on tie and a red heart patch on his
   left arm, no suit" on a 128×160 canvas. Family resemblance and style are then automatic.

If none of the candidates pass, I stop and show you the sheet rather than burn credits.

### 5.2 Masters for everyone else

Every other character is **derived from an approved master by a species-and-outfit edit** (the hedgehog test
proved this keeps the style). Order of derivation, so each parent is already approved:

```
Friggle ─┬─ Tiggle ─┬─ Pip (mouse)
         │          └─ young Friggle (apron, flashback)
         ├─ Percival (hedgehog) ── Hootleby (owl) ── Tortle (tortoise)
         ├─ Basset (basset hound) ── Marvello (fox) ── Wadding (sheep) ── Wolstan (wolf, from Wadding)
         ├─ Mrs. Crumpet (teddy bear) ── Agatha (patchwork rabbit) ── Nell (rag doll)
         ├─ Montague (peacock) ── Quill (raven) ── Colonel (walrus)
         ├─ Loftwick (poodle) ── Pinch (cat) ── Satin (local palette swap of Pinch, free)
         └─ Cogwell (tin man) ── Tock (automaton) ── Gerald (giraffe, re-canvased)
```

Each master: up to 4 attempts, pass the gates (§6), pass the character's checklist (§8), get approved.
**Wadding → Wolstan** is done as an edit of the Wadding master ("the white fleece is gone; underneath he's a lean
grey wolf…") so the reveal reads as *the same toy*.

### 5.3 Expressions and poses

For each character, every entry in its expression list (§8, `bible.json`) is made by `edit-image-pixen` from the
**master**, never from another expression (no drift chains). Prompt template §7.2. Two attempts per sprite budgeted.

### 5.4 Head-swap composite (consistency insurance)

For expressions where the body shouldn't change (most of them), only the **head rectangle** of the edited result
is composited onto the master body (the head rect is defined once per character on the master). That guarantees
the suit, tie, pin and proportions are pixel-identical across all those expressions, and limits any model mistakes
to the face, where the face-zone gate catches them. Full-body poses (pointing, bowing, desk-slam) skip this.

### 5.5 Talking frames

The main cast (Friggle, Tiggle, Percival, Hootleby, Basset, Wadding) get a "mouth open" frame for their six most
common expressions: an edit "the same, mouth open mid-word". Only the **mouth rectangle** is composited back onto
the base expression, so nothing else can change. Everyone else talks by bobbing alone.

### 5.6 Breakdown animations

Four culprit breakdowns (Montague's feathers, Quill's ink, Pinch's puffball, Wadding's unravelling) are 3–5
keyframe sprites made by edits, with in-betweens from `interpolation-v2` (Pro) where it helps, plus code-driven
particles (feathers, ink drips, wool threads). Wadding's unravel is the showpiece: keyframes Wadding → half-unravelled
→ Wolstan, with wool-thread particles.

### 5.7 Backgrounds

`create-image-pixen` at 320×240, prompt template §7.3. Three seeds per location; pick the best; record the seed.
**Lighting variants** (night, fog, cold-and-dark tea room, dawn) are made **in code** with colour grading and
overlays: free, and guaranteed to be the same room. Court backgrounds get a **foreground layer** (the bench
front) cut out locally with a hand-placed polygon mask, so characters can stand *behind* the counter.

### 5.8 CGs

`create-image-pixen` at 320×240 for scenes without recognisable characters (silhouettes, objects, the fire, the
hearthbox). For CGs that must show our characters on-model, compose approved sprites onto the background in code,
then run one **Pro `edit_image`** harmonising pass ("unify lighting, add soft shadows, keep the characters
exactly as they are"), ~10–15 generations each. Budgeted for 5 CGs.

### 5.9 Evidence icons

`create-image-pixen`, 64×64, `no_background`, prompt §7.4, two seeds each. Snapped to the shared **props palette**.
Documents (reports, letters, the newspaper, the ledger page) are **not images**: they're styled HTML pages in the
game, so text stays sharp and editable.

### 5.10 UI

Built in CSS/SVG on a few generated pixel 9-slice frames: the dialogue box (wrought iron and lace), name plates,
buttons, the Scrapbook's paper, the Puzzle card. Icons (teacup, Spare Button, Ribbit, magnifier) are 16×16 or 24×24
pixen generations. The "I say!" / "That's a fib!" bubbles are SVG shapes with lettering, so they scale crisply.

**Fonts** (open licence, self-hosted): dialogue **Pixelify Sans**; titles and case cards **IM Fell English SC**
(Victorian print); Tiggle's Scrapbook notes **Patrick Hand** (crayon handwriting). Fallback if Google Fonts is
unreachable from the build: PixelLab's font generator (~$0.12 each).

### 5.11 Post-processing (local, free, automatic)

1. Alpha cleanup (remove stray semi-transparent fringe).
2. Trim, pad to canvas, **baseline-align** (feet on the canvas's bottom margin line).
3. **Palette lock** to the character's palette (nearest colour in perceptual space). FX colours (tears, sweat,
   blush) are whitelisted per character.
4. Head-swap / mouth-swap composites where applicable.
5. Metadata: anchor point, head rect, mouth rect, face zone. Written to `art/approved/<char>/meta.json`.
6. Atlas packing at build time.

## 6. Quality gates

Every candidate passes these before I even look at it. Failures are auto-rejected and (if budget allows) retried
with a new seed. All gates live in `tools/pixellab/qa.py`.

| Gate | Check | Threshold |
|---|---|---|
| G1 Format | Right canvas size; transparent background for sprites; no large semi-transparent areas | exact / <0.5% |
| G2 Palette drift | Opaque pixels far (ΔE > 12) from the character palette, measured **before** palette lock | < 3% |
| G3 Face zone | New dark (eye-like) or white blobs inside the character's mid-face zone, compared to the master | 0 new blobs > 4 px (white allowed for tears/sweat if whitelisted) |
| G4 Silhouette | Bounding-box height vs. master, for "standing" expressions | ±8% |
| G5 Change locality | For head-swap and mouth-swap items: pixels changed outside the allowed rect *before compositing* (to catch a model that redrew everything) | logged; >40% = suspicious, flag for review |

Then the human-eye pass, which in practice is me looking at **contact sheets** (`tools/pixellab/sheet.py`):

- **Character sheet:** master + all expressions, at 3×, on mid-grey, labelled. Every sprite gets the character's
  checklist (§8) ticked or rejected.
- **Line-up sheet:** every master at true scale side by side on the court background: relative heights, style
  coherence, outline weight, saturation.
- **In-context sheet:** sprites composited on their actual backgrounds, in the actual dialogue layout, screenshotted
  from the running game at phone size. If it doesn't read on a phone, it isn't done.

Approved files move from `art/raw/` to `art/approved/`, and `art/approved/manifest.json` records for each: source
call, seed, prompt, attempt count, cost, gates passed and the date approved.

## 7. Prompt templates

Every template has a fixed **style suffix** so the whole game speaks one visual language. Character-specific text
comes from `bible.json`. Length budgets keep edits under the 500-character limit.

### 7.1 Style anchor (pixen create)
```
cute anthropomorphic plush toy {SPECIES} {ROLE}, {IDENTITY}, {OUTFIT}, {POSE}, full body,
standing, facing three-quarters to the viewer.
STYLE: charming storybook pixel art, chibi proportions with a big round head and small soft body,
expressive face, clean dark plum outline, soft 3-tone cel shading, warm light from the upper left,
plush fabric texture, visible stitched seams, no background
```
Frog `{IDENTITY}` always includes: *"his glossy black eyes sit on top of his head on two round bumps; the face below
is smooth with a wide wavy stitched smile; no nostrils"*.

### 7.2 Expression / pose edit (pixen edit, ≤ 500 chars)
```
{EXPRESSION_TEXT}. Keep everything else exactly the same: same character, same {OUTFIT_SHORT},
same colours, same size and proportions{FROG_EYES}.
```
`{FROG_EYES}` = ", eyes stay on top of his head on the bumps". Example (Friggle, determined): *"Determined
expression: eyelids lowered, brows angled down over his eyes, wavy smile pressed into a firm line. Keep everything
else exactly the same: same character, same navy suit, red tie and smiley pin, same colours, same size and
proportions, eyes stay on top of his head on the bumps."* (376 chars.)

### 7.3 Background (pixen create, 320×240)
```
{LOCATION_DESCRIPTION}. Straight-on front view like a stage set, centred, clear empty floor space in the
middle foreground for characters to stand. Victorian 1880s, lit by {LIGHTING}.
STYLE: cosy painterly pixel art, rich but slightly muted colours, soft warm light, gentle shading,
no characters, no text
```
`{LIGHTING}`: "gas lamps and candles" / "grey foggy daylight" / "moonlight and gas lamps in thick fog".

### 7.4 Evidence icon (pixen create, 64×64, no background)
```
a single {OBJECT}, {DETAILS}, centred, three-quarter view, game inventory icon.
STYLE: cute pixel art, clean dark plum outline, soft cel shading, warm light from upper left
```

### 7.5 Species-swap derivation (pixen edit, ≤ 500 chars)
```
Turn him into a {SPECIES} plush toy: {IDENTITY_SHORT}, wearing {OUTFIT_SHORT}. Same cute chibi style,
same pose, same size and outline. {EXTRA}
```

## 8. Character model sheets

Format: **canvas** · **must-haves** (identity checklist: every sprite must pass) · **never** · **expressions**
(sprite IDs; ★ = gets a talking frame).

**Friggle Fraggle** · 160×192
- Must: sage fleece; eyes on the head-bumps; wide **wavy** stitched smile; navy jacket + navy shorts; white collar;
  **red tie**; **white smiley pin on his left lapel**; upright, polite posture.
- Never: nostrils; eyes on the face; a hat; any colour of tie but red; trousers (he wears shorts).
- Expressions: `neutral★` `smile★` `laugh` `thinking★` `surprised` `shocked` `nervous★` `determined★` `point` (the
  "I say!" pose) `present` (holding up a paper) `slam` (desk slam) `sad★` `bow` `tea` (sipping).

**Tiggle Taggle** · 128×160
- Must: ~⅔ Friggle's height; **long tufty bright lime fur** (clearly fluffier and brighter than Friggle); bigger
  eyes on the head-bumps; **straight** stitched smile; small **black** clip-on tie; **red heart patch on the left arm**.
- Never: any clothes but the tie; a wavy smile; the patch on the right arm.
- Expressions: `neutral★` `happy★` `excited` `thinking★` (copying Friggle's chin pose) `surprised` `scared★`
  `pout` `crying` `determined★` `point` (squeaky "I say!") `fib` ("That's a fib!", a huge full-body point, his own
  pose) `proud` (straightening his tie) `sad★` `sleepy`.

**Sir Percival Pricklesworth** · 160×192
- Must: brown felt spines; cream face; white curly barrister's wig; black gown; white bands; gold monocle.
- Expressions: `neutral★` (arms folded) `smug★` (polishing monocle) `laugh` `point` `bristle` (spines up)
  `shocked` `sweat★` `slam` `nod★`.

**Judge Hootleby** · 160×192
- Must: tawny owl, cream face disc, ear tufts, red robes with ermine, full-bottomed wig between the tufts,
  half-moon spectacles, gavel.
- Expressions: `neutral★` `sleepy★` `surprised★` `stern★` (gavel up) `smile★`.

**Inspector Basset** · 160×192
- Must: very long droopy ears; bowler hat; brown trench coat; magnifying glass.
- Expressions: `neutral★` `gloomy★` `sniff` (magnifier) `surprised★` `proud★` `sad★` `salute`.

**Dr. Ambrose Wadding** · 160×192
- Must: fluffy white curly fleece; cream face; round brass spectacles; black frock coat; stethoscope; medical bag.
  Gentle, soft, rounded, trustworthy.
- Subtle tell (every sprite): a few pixels of **grey** at one cuff, where the fleece doesn't quite cover. (A clue for
  eagle-eyed players. Whitelisted in his palette.)
- Expressions: `neutral★` (kind smile) `concerned★` `thinking★` `hum` (eyes closed, humming) `smile_teeth★` (the
  smile is a little too wide) `sweat★` `cornered` `unravel1` `unravel2`.
- **Wolstan (wolf)**, derived from Wadding: lean grey wolf, yellow eyes, the frock coat now loose on him, scraps
  of fleece. `wolf_snarl` `wolf_laugh` `wolf_sad` `wolf_defeated` `wolf_neutral`.

**Mrs. Martha Crumpet** · 160×192
- Must: plump honey teddy bear; white mob cap; floral apron; **silver thimble** on her paw.
- Expressions: `neutral` `cheerful` `worried` `crying` `scolding` `still` (slumped, used in Case 4).

**Pip Squeakly** · 128×160
- Must: small grey mouse; round pink ears; flat cap; ragged red scarf; newspapers.
- Expressions: `neutral` `cheeky` `scared` `crying` `excited` `shout` ("Extra! Extra!").

**Montague Plumage** · 192×192
- Must: blue peacock; huge iridescent teal tail with gold eye-spots; lavender waistcoat; vain posture.
- Expressions: `neutral` `smug` `nervous` `shocked` `angry` `break1` (feathers falling) `break2` (one sad plume).

**Colonel Ruffleton** · 160×192 · `still` `awake`. Walrus, huge moustache, red coat, medals.

**The Great Marvello** · 160×192 · `neutral` (flourish) `tada` `sad` `scared` `grateful` `wink`. Orange fox,
top hat, black cape with red lining, waxed whiskers.

**Professor Tortle** · 160×192 · `neutral` `excited` `still`. Tortoise, tweed, pince-nez.

**Corvin Quill** · 160×192 · `neutral` `annoyed` `nervous` `shocked` `cornered` `break` (ink-drenched). Raven,
tailcoat, ink-stained grey gloves, quill behind ear.

**Lady Loftwick** · 160×192 · `neutral` `offended` `shocked` `titter` `helpful`. White poodle, pompadour, pink bow,
pearls, lorgnette.

**Augustus Cogwell** · 160×192 · `neutral` `greedy` `angry` `still`. Tin clockwork gentleman, painted checked
suit, rivets, big brass wind-up key in his back, top hat.

**Nell Nettle** · 160×192 · `neutral` `angry` `determined` `scared` `grateful`. Rag doll, red yarn plaits, blue
gingham pinafore, button eyes, patches.

**Velvet Pinch** · 160×192 · `neutral` `smirk` `annoyed` `nervous` `shocked` `break` (puffball) `sad`. Black cat,
high lace collar, pince-nez on a chain, green eyes. **Satin** = `neutral` recoloured white locally.

**Tock** · 160×192 · `neutral` `playing` (horn aglow) `whirr` (steam puff). Brass automaton, police helmet,
phonograph horn in its chest.

**Gerald Longfellow** · 160×240 · `neutral` `squint` `surprised` `sad`. Giraffe lamplighter, flat cap, long pole.

**Agatha Thimbleton** · 160×192 · `still` (in the museum case) `waking` `smile` `wise`. Patchwork rabbit, one floppy
ear, spectacles on a cord, tape measure round her neck, **red heart patch on her left arm, exactly like Tiggle's**.

**Young Friggle** (flashback) · 160×192 · `young` `young_scared`. Friggle in a canvas clerk's apron instead of the
suit, no pin.

**Spring-Heeled Jack** · silhouettes only, inside CGs. Never a full sprite.

## 9. Backgrounds (28)

| ID | Location | Lighting variants (code) |
|---|---|---|
| `lodgings` | Friggle & Tiggle's sitting room: armchairs, fireplace, puzzle books, a mirror, a window over the lane | evening, night |
| `tearoom` | The Crumpet & Kettle: counter, cake stands, booths, lace curtains, stove | night, cold & dark (C4) |
| `lane` | Buttonhole Lane: shopfronts, gas lamps, cobbles, No. 22½ | fog, night |
| `lockbox` | Visiting room: bars, a table, a single lamp | — |
| `yard_office` | Inspector Basset's office: maps, pinboard, clutter | — |
| `fibre_room` | Scotland Yarn's fibre lab: microscopes, jars of fluff | — |
| `court_lobby` | The Old Bobbin lobby: benches, pillars, tall windows | evening |
| `court_wide` | Courtroom No. 3, wide shot | — |
| `court_defence` | Defence bench view (+ foreground layer) | — |
| `court_prosecution` | Prosecution bench view (+ foreground layer) | — |
| `court_witness` | Witness stand view (+ foreground layer) | — |
| `court_judge` | Judge's bench view (+ foreground layer) | — |
| `museum_steps` | Museum of Curiosities exterior | gala night |
| `museum_hall` | Grand Hall: the plinth, the skylight, guests' space | blackout, after |
| `museum_gallery` | Curiosities Gallery: whale skeleton, cabinets, Exhibit 47 | — |
| `museum_office` | Professor Tortle's office | — |
| `museum_roof` | The roof, chimneys, the skylights, fog, the moon | — |
| `factory_gate` | The Lint: factory gate, picket line, chimneys | — |
| `factory_floor` | Cogwell's factory floor: machines, conveyor, Tock's alcove | night |
| `cogwell_office` | Cogwell's office: safe, typewriter, big desk | night |
| `union_hall` | A plain hall with banners and benches | — |
| `docks` | The Seams riverside: moored boats, reeds, fog | dawn |
| `thimble_gardens` | Bandstand in the park | dawn |
| `workshop_ruins` | The burned Grand Workshop | dawn fog |
| `wadding_surgery` | Wadding's surgery: desk, music box, the hearthbox cabinet | — |
| `fire_workshop` | The Workshop burning (flashback) | — |
| `title_skyline` | Londown at dusk, Big Bean, the Seams | — |
| `map` | Illustrated Londown map (pixel art), locations pinned in code | — |

## 10. CGs (15)

1. Prologue: Jack leaping across the rooftops in the Fluff (silhouette).
2. C1: The Colonel slumped in the booth (gentle; a toy, not a body).
3. C2: The Heart of Londown on its plinth under the skylight.
4. C2: The blackout: Jack's silhouette across the skylight and the moon.
5. C2: Exhibit 47 in its glass case.
6. C3: The Workshop fire; Agatha (silhouette) handing over the bundle.
7. C3: The ledger page with its sketch of No. 1000 (composited sketch on a paper texture).
8. C3: Tiggle running into the fog, the pin in his paw.
9. C4: Dawn at the ruins; Friggle kneeling, Basset's lantern.
10. C4: The hearthbox opened: hearts glowing.
11. C4: The unravelling (Wadding → Wolstan) key art.
12. Epilogue: Agatha opens her eyes.
13. Epilogue: the tea party, everyone together.
14. Epilogue: the brothers on the rooftops at sunset.
15. Title screen key art: the brothers on Buttonhole Lane in the fog under a gas lamp.

## 11. Credit budget

Average observed cost: **$0.008 per standard generation** (pixen, pixflux, edit-pixen, image-to-pixelart: $0.006–
$0.011 each).

| Item | Count | Attempts | Est. cost |
|---|---|---|---|
| Phase 0 style lock (pixen + Pro Flash candidates) | ~20 | — | $1.50 |
| Character masters (derivation edits) | 23 | ×4 | $0.75 |
| Expressions and poses | ~125 | ×2 | $2.00 |
| Talking frames | ~36 | ×1.5 | $0.45 |
| Breakdown in-betweens (Pro interpolation) | 4 | ×1.5 | $0.50 |
| Backgrounds | 28 | ×3 | $0.70 |
| CGs (pixen + 5 Pro harmonising passes) | 15 | ×3 | $1.10 |
| Evidence icons | ~55 | ×2 | $0.90 |
| Puzzle illustrations | ~15 | ×3 | $0.35 |
| UI frames and icons | ~30 | ×1.5 | $0.40 |
| Background removal / clean-up passes | ~30 | ×1 | $0.25 |
| Fonts (only if Google Fonts unreachable) | 2 | ×1 | $0.25 |
| **Subtotal** | | | **$9.15** |
| Safety margin (+30%) | | | $2.75 |
| **Total visuals** | | | **≈ $11.90** |
| Already spent (spike) | | | $0.13 |
| Current balance | | | $4.39 |
| **Top-up needed** | | | **≈ $7.50 → suggest $10** |

Rules: the ledger is checked at the end of every art session; if actual spend runs **25% over** the plan for a
category, I stop and tell you before continuing. Retries beyond the budgeted attempts need a reason in the ledger.

## 12. Files

```
art/
  bible.json                 # palettes, canvases, prompts, expression lists (machine-readable)
  ledger.csv                 # every API call: time, endpoint, asset, cost, seed
  spike/                     # the original test images
  raw/<char>/<expr>_<n>.png  # every candidate, never deleted
  approved/<char>/<expr>.png # what the game uses
  approved/<char>/meta.json  # anchor, head rect, mouth rect, face zone
  approved/manifest.json     # provenance of every approved asset
  backgrounds/  cgs/  items/  ui/  puzzles/
tools/pixellab/
  pl.py      # API client (logs to ledger)
  gen.py     # batch generator driven by bible.json (dry-run shows cost first)
  qa.py      # gates G1–G5
  post.py    # cleanup, baseline, palette lock, composites, metadata
  sheet.py   # contact sheets
```

## 13. Lessons from the style lock (M1, Nov 2026)

What actually works, learned the hard way. These override anything above that disagrees.

- **Anchor:** Friggle = `pixen` text generation, seed 59 (`art/raw/friggle/A_pixen_59.png` → `art/approved/friggle/master.png`).
  Tiggle = edit of a first derivation (`tiggle_new_c`) with "brighter, more vivid lime, softly fluffy" (`tiggle_fluff_8`).
- **The frog-eye problem is real and frequent.** Asked for an expression, the edit model often draws a *second* pair
  of eyes mid-face, or moves the eyes down off the bumps. You spotted the first case; the gates now catch all of them.
- **Prompt wording that keeps eyes on the bumps:** describe changes to "the eyes on his head-bumps", and for faces that
  need eyelid changes: *"Do not add any eyes: only the eyelids of his existing eyes on top of his head …"*.
- **Poses are two steps.** Step 1: *"Change only his pose: … His head and face stay exactly as they are, unchanged."*
  Step 2 (if the face must change): a face edit on the step-1 result (`gen_expr.py --base … --as …`).
- **Frog face gates** (in `post.py`, zones measured per frog in `bible.json`):
  G3_face (white eye-whites or a mirrored pair of dark pupils in the face zone), G3_band (new ink between the
  eyes and the mouth, beyond what the master has there: the nostrils), G3_eyes (each bump still holds an eye,
  centred within 6–7 px of the master's).
- **Review at 3× or more, head close-ups.** A 2× full-body sheet hid the first double-eyes. A gate failure is only
  ever overridden after a zoomed-in look, and the reason goes in the manifest.
- **Tiny artefacts** (a stray mark or two) are erased locally by resampling neighbouring fur, never redrawn by hand.
- **Dropped:** Friggle's desk-slam pose (every candidate drew its own desk, clashing with the court bench): a slam is
  the point pose plus a screen shake. Tiggle's sleepy (every candidate drew a second pair of closed eyes).
