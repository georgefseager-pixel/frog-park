# Tech

## Stack

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript** (strict) | Catches content/engine mismatches at build time |
| Build | **Vite** | Fast, simple static output |
| UI | **Preact** + plain CSS | Tiny (4 KB), component model for the many menus and panels |
| Stage | DOM layers (`<img>`/`<div>`) inside a 320×240 box scaled with CSS `transform`, `image-rendering: pixelated` | Easy to animate (Web Animations API), easy for Playwright to inspect and screenshot |
| Puzzles | SVG for vector puzzles (matchsticks, paths, pipes, gears), DOM for tile puzzles, `<canvas>` for the memo layer | Crisp at any size, easy hit-testing |
| Audio | Web Audio API: own sequencer, synth voices, blips; `<audio>`-free | Precise timing for blips and motifs; works offline |
| Storage | `localStorage` (saves, settings), with export/import codes | No server |
| Offline | PWA: web manifest + service worker (cache-first for assets) | Installable on the phone home screen, plays offline |
| Tests | **Vitest** (units), **Playwright** (end-to-end, screenshots) | Both run here in the container |

No game engine: the game is mostly UI, text and state machines, and a light custom engine keeps every system
inspectable and testable.

## Folder layout

```
hollow-heart/
  docs/                    # these design docs
  art/                     # art pipeline workspace (see 05-art-bible.md §12)
  content/
    cases/c1/*.tea         # scripts: scenes, locations, testimonies (Teacup script)
    cases/c2/ … c4/ … epilogue/
    evidence.ts            # every evidence item, profile and document page (typed data)
    puzzles.ts             # every puzzle: template, params, solution, hints, ribbits
    mysteries.ts           # the Mysteries Ledger + Tiggle's Thoughts objectives
    characters.ts          # names, blip voices, canvas sizes
  src/
    engine/                # state, script VM, save/load, flags
    stage/                 # rendering layers, characters, effects, transitions
    ui/                    # Preact screens and panels
    modes/                 # story, investigation, trial, puzzle controllers
    puzzles/               # one module per puzzle template
    audio/                 # sequencer, instruments, blips, sfx
    content/               # generated: compiled content (JSON) + types
  public/assets/           # built atlases, backgrounds, fonts, audio
  tools/
    pixellab/              # art pipeline (pl.py, gen.py, qa.py, post.py, sheet.py)
    content/               # Teacup compiler + linter
    puzzles/               # puzzle solvers / verifier
    bot/                   # golden-path playthrough bot
  tests/                   # vitest + playwright
```

## The script language: Teacup

Scripts are plain text (`.tea`), compiled to JSON at build time. Designed so I can write ~80,000 words quickly and a
linter can check all of it.

### Lines

```
== scene_id                         # start a scene (a label you can jump to)
> Narration text.                   # narration
friggle: Hello.                     # speech
friggle (smile): Hello.             # speech, changing expression first
friggle: (A thought.)               # thought (blue)
```

Inline markup: `{red}…{/}` clue, `{pause}` beat, `{big}…{/}` shout, `{fast}…{/}` fast typing, `{slow}…{/}`.

### Commands

| Command | Effect |
|---|---|
| `@bg id [variant] [fade\|cut\|curtain]` | Set the background |
| `@show char expr at left\|center\|right [slide]` / `@hide char` / `@move char right` / `@face char expr` | Characters on stage |
| `@music id` / `@music stop` / `@sfx id` | Audio |
| `@shake` / `@flash` / `@bubble char isay\|fib\|pardon\|observe` / `@cg id` / `@item id` | Effects |
| `@evidence add\|update\|remove id` / `@profile add id` | Scrapbook |
| `@mystery open\|solve n` | Mysteries Ledger |
| `@flag set\|clear name` / `@if expr` … `@elif` … `@else` … `@endif` | Logic (`expr`: flags, `has(evidence)`, `solved(puzzle)`, `and/or/not`) |
| `@choice` + `- Text -> scene` lines | Choices (in court, a wrong choice costs a teacup unless marked `free`) |
| `@goto scene` / `@call scene` / `@return` | Flow |
| `@puzzle 012` | Run a puzzle; continues when solved (or quit, for optional ones) |
| `@investigate location_id` | Hand control to investigation mode at a location |
| `@trial testimony_id` | Start a cross-examination |
| `@present_any [evidence|profile] -> scene, wrong -> scene` | "Show me the evidence!" |
| `@point picture_id area -> scene, wrong -> scene` | Point-at-the-picture |
| `@teacups -1` / `@teacups refill` / `@buttons +n` / `@save` / `@case_end n` | State |

### Blocks

**Location** (investigation):
```
@location tearoom name="The Crumpet & Kettle" bg=tearoom music=investigate
  examine teacup   rect=118,140,24,18 -> c1_x_teacup
  examine curtains rect=228,40,60,90  -> c1_x_curtains
  examine hatch    rect=20,30,30,30   -> c1_x_hatch   if=flag(met_basset)
  button  b1       rect=300,62,8,8
  person  basset   topics=c1_basset
  person  crumpet  topics=c1_crumpet
  move    lane, lodgings
  done-when has(teacup) and has(gas_key) and solved(002) -> c1_tearoom_done
@end
```

**Topics** (Talk):
```
@topics c1_basset
  "The scene"        -> c1_basset_scene
  "The medal"        -> c1_basset_medal
  "Pip's arrest"     -> c1_basset_arrest    if=flag(saw_cap)
  present teacup     -> c1_basset_pr_teacup
  present *          -> c1_basset_pr_default
@end
```

**Testimony** (cross-examination):
```
@testimony c1_t2 witness=montague title="What I Saw"
  s1: I was taking my evening constitutional down Buttonhole Lane at half past eight.
      press -> c1_t2_p1
  s3: By the bright {red}gaslight{/} I saw it, plain as day: that mouse, leaping at my poor uncle!
      press -> c1_t2_p3
      present gas_key -> c1_t2_win
  s4: I rushed to the door, but the villain had already hidden himself.
      press -> c1_t2_p4
  wrong -> c1_t2_wrong          # default for a wrong present (costs a teacup)
  hunch -> c1_t2_hunch          # Tiggle's Hunch text
@end
```

### The compiler and linter (`tools/content/`)

The build fails if any of these are true:

- A scene, location, topic set, testimony, puzzle, evidence item, character, expression, background, CG, sound or music
  ID is referenced but doesn't exist.
- A scene is unreachable, or a reachable scene has no way out (dead end).
- A text box is over 3 lines at the default text size (measured with the real font metrics).
- A testimony's correct `present` item can't have been obtained before that testimony on every path (computed by
  walking the flow graph with evidence sets).
- A `done-when` condition can't be satisfied by the location's own examine/talk/puzzle outcomes.
- A required puzzle is optional-quittable, or an optional puzzle blocks progress.
- A character speaks with an expression that has no sprite.
- A mystery is solved before it's opened.

It also outputs a **script report**: word counts, box counts, per-character line counts, each case's estimated
reading time.

## Puzzles

Each puzzle is an entry in `content/puzzles.ts` (TypeScript, so it's type-checked): number, title, giver, template, template parameters, answer (or answer checker),
hints, ribbits, required flag. Templates are Preact components with a common interface:

```ts
interface PuzzleTemplate<P, S> {
  init(params: P): S;                 // starting state
  view(state: S, act: (a) => void);   // renders the interaction area
  check(state: S, params: P): boolean; // is the current state a correct answer?
}
```

**Verifier** (`tools/puzzles/verify.ts`): for every state-space puzzle (sliding, toggle, crossing, jugs, pipes, path,
stack, matchstick), a BFS/DFS solver proves it's solvable, reports the minimum move count, checks uniqueness where
the design requires it, and writes the solution used for Super Hints. For answer-type puzzles it re-computes the
answer from the parameters where possible (e.g. 009, 016, 025, 032, 040). Runs in CI; the build fails on a mismatch.

## Engine

- **One state object** (`GameState`): current scene/position, flags, Scrapbook, mysteries, puzzles (found, solved,
  ribbits, hints bought), buttons, teacups, read-line set, settings. Pure functions update it; the UI renders from
  it. Saves are this object, serialised (versioned, with migrations).
- **Script VM:** steps through compiled scene instructions; waits for the UI where needed (text, choices, puzzles).
  Deterministic, so the bot can run it headlessly.
- **Modes:** Story, Investigation, Trial and Puzzle controllers sit on top of the VM and decide what the panel shows.
- **Asset loading:** per-case bundles (sprites, backgrounds, audio) preloaded at case start with a progress bar;
  the title screen and Case 1 load first.

## How I test what I can't play (my substitute for a human playtester)

1. **Content linter** (above): structure, references, fairness of evidence availability.
2. **Puzzle verifier** (above): every puzzle solvable and its answer right.
3. **Golden-path bot** (`tools/bot/`): drives the real engine headlessly through the whole game, making the correct
   choice everywhere (presents, choices, puzzle answers from the puzzle data), visiting every location and examining
   every hotspot. It must reach the credits. A second pass takes **every wrong option** once to check penalties and
   recovery (teacups, retries) never soft-lock the game.
4. **Playwright end-to-end:** the real UI in Chromium at phone sizes (iPhone 13 390×844, Pixel 7 412×915, iPhone SE
   375×667) plus one desktop size. A smoke test per case (start, investigate, solve a puzzle, win a testimony), and a
   **screenshot tour**: every location, every court position, every character's sprites in place, every puzzle
   template, every menu. I review the tour images like a QA pass (layout, clipping, readability, overlaps, art in
   context).
5. **Hotspot overlay screenshots:** each location rendered with its hotspot rectangles drawn on top, to check they
   sit on the right objects.
6. **Performance check:** bundle sizes, first load under 3 MB for title + Case 1, 60 fps animations in a throttled
   Chromium profile.
7. **Unit tests** for the VM, save migration, puzzle checkers and text layout.

## Deployment

- **Playtest link (default):** the built game published as a private **Claude artifact** (multi-file), which you can
  open on your phone from a link. Re-published at each milestone; same URL.
- **GitHub Pages (optional):** a workflow file builds `hollow-heart/` and deploys it; you'd need to switch Pages on in
  the repo settings once. Not required.
- The build is fully static; any static host works.

## Compatibility targets

iOS Safari 16+, Chrome for Android 110+, desktop Chrome/Firefox/Safari current. Portrait first; landscape and desktop
supported with the side-by-side layout. Touch, mouse and keyboard.
