# Progress Log

Read this first at the start of every session. Newest entries at the top.

## Current milestone: M0 Foundations (not started)

### Next steps
1. Scaffold `hollow-heart/` as a Vite + TypeScript + Preact app (`package.json`, `vite.config.ts`, `tsconfig.json`).
2. Teacup compiler + linter (`tools/content/`), with unit tests, compiling the sample scene from
   `docs/07-writing-guide.md`.
3. Game state + script VM; story mode with stage, placeholder sprites (coloured silhouettes at the real canvas sizes),
   dialogue box, typewriter, blips.
4. Playwright harness: phone-size screenshots of the sample scene.
5. Then M1 (style lock): top-up check of the PixelLab balance first.

### Open items for the user (non-blocking)
- PixelLab credits: balance $4.39; estimated need for all visuals ≈ $11.90 → suggested top-up $10.
- Optional: PixelLab Tier 2 subscription for generated music (Tier 1 for SFX). Otherwise code-made audio.

## Log

### 2026-11-29: Design
- Surveyed the PixelLab API (endpoints, limits, costs ≈ $0.008 per standard generation).
- Art spike, 18 test images, $0.13: learned that photo-conversion is too literal; code-drawn faces look flat;
  `edit-image-pixen` is excellent for expressions and for deriving new species from a master; pixen backgrounds are
  good; frogs get eyes drawn mid-face unless prevented. Results in `art/spike/` and `docs/img/`.
- User feedback: stylise much more; cute and anthropomorphic; PixelLab confirmed; credits can be topped up on request.
- Wrote the full design doc set (`docs/00`–`09`) and `art/bible.json`.
