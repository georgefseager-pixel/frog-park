# Production Plan

## How each session works

You say "proceed". Each time, I:

1. Read [`../PROGRESS.md`](../PROGRESS.md) (the running log: what's done, what's next, open issues).
2. Do the next chunk of the current milestone.
3. Run the checks (linter, puzzle verifier, bot, Playwright, screenshots) and look at the results.
4. Commit and push to the working branch.
5. Update `PROGRESS.md` and tell you, briefly, what changed, with screenshots or a playtest link when there's
   something to see.

The design docs are the source of truth. If something in them turns out wrong in practice, I change the doc in the
same commit and say so.

## Milestones

| # | Milestone | Deliverable | Done when |
|---|---|---|---|
| **M0** | **Foundations** | Project scaffold; Teacup compiler + linter; state/VM; stage with placeholder art; dialogue box with blips; save/load; Playwright harness with phone screenshots | A placeholder scene plays on a phone-sized screen with text, sprites and sound |
| **M1** | **Style lock** | Approved style anchor (Friggle), Tiggle derived, a line-up sheet of 4 test characters, 3 test backgrounds, palettes locked, QA gates + post-processing scripts working | Anchor checklist passed; contact sheets reviewed; costs logged |
| **M2** | **Vertical slice** | Case 1 lodgings + tea room fully playable: investigation, 2 puzzles, Scrapbook, Mysteries Ledger, plus Basset's tutorial testimony in court, with final art for those scenes | Bot plays it; screenshot tour clean; **playtest link #1** |
| **M3** | **Case 1 complete** | All of Case 1: script, art, 8 puzzles, trial, ending; all core systems (hints, buttons, ribbits, teacups, point-at-picture, choices) | Bot reaches the end of Case 1; wrong-path pass clean; **playtest link #2** |
| **M4** | **Case 2** | Script, art, 14 puzzles, two-day trial | Bot completes Cases 1–2 |
| **M5** | **Case 3** | Script, art, 13 puzzles, mechanical testimony, flashback | Bot completes Cases 1–3 |
| **M6** | **Case 4 + epilogue** | Script, art, 8 puzzles, Tiggle at the bench, unravel animation, epilogue, credits | Bot completes the whole game |
| **M7** | **Polish** | Music and SFX final pass, Bonus menu (gallery, music room, teasers, diary), accessibility options, PWA offline, performance pass, full screenshot tour | Full checklist below passes; **release link** |

Order of work inside each case milestone: script (whole case, linted) → puzzles (verified) → art (characters,
backgrounds, items, CGs) → assembly (locations, hotspots, testimonies) → bot → screenshot review → fixes.

Writing the whole case before its art means the art list is exact and no credits go on scenes that get cut.

## Estimated effort

Roughly 30–40 working sessions of "proceed": M0 ~3, M1 ~2, M2 ~3, M3 ~4, M4–M6 ~6 each, M7 ~4. Art generation is
spread across the case milestones, so credits are spent in step with the story.

## Release checklist

- [ ] Golden-path bot completes the game; wrong-path pass finds no soft-locks
- [ ] Linter clean; puzzle verifier clean
- [ ] Every clue in the seeding table is actually in the game (grep-checked by ID)
- [ ] Screenshot tour reviewed at three phone sizes and desktop
- [ ] Every sprite passed QA gates and its character checklist
- [ ] Text: no box over 3 lines; spell-check (British); no banned words ("OK", "dead", "killed", etc.)
- [ ] Settings all work; save export/import round-trips
- [ ] Offline play works after first load
- [ ] First load < 3 MB; no console errors
- [ ] Ledger reconciled against the PixelLab balance

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The style lock never produces an anchor that's cute *and* on-model | Medium | High | Three generation routes; stop and show you the sheet rather than spend more; fallback: hand-tune the best candidate pixel by pixel with local edits |
| Character drift across ~150 sprites | Medium | High | Everything derived from masters (never chained); head-swap/mouth-swap composites; palette lock; QA gates; line-up sheets |
| Frog eyes drawn mid-face (seen in the spike) | High | Medium | No nostrils; explicit eye placement in every prompt; face-zone gate auto-rejects |
| Credits run out mid-case | Low | Medium | Per-category budget, ledger, 25%-overrun stop rule; whole-case scripts written first so the art list is exact |
| The mystery has a logic hole | Medium | High | Clue-seeding table; linter checks evidence availability; bot plays every testimony; I re-read each case against its "truth" section before building its trial |
| Scope (80k words, 43 puzzles) | Medium | Medium | Milestones deliver a complete game at every case boundary; if needed, optional puzzles and Case 2's second trial day can shrink without breaking the story |
| Audio quality without being able to hear it | High | Medium | PD melodies for motifs; harmony linter; numeric loudness/loop checks; optional 5-minute listening pass by you |
| Mobile browser quirks (iOS audio unlock, viewport height) | Medium | Low | Tap-to-begin; `dvh` units; tested at three phone sizes |
| Context resets between sessions | Certain | Low | `PROGRESS.md` + these docs carry everything; each session starts by reading them |
