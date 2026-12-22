# Drawing the level pictures

Every level of Froggy Feast is one small pixel picture. Frogs eat it away a
colour at a time, so the picture is the thing the player looks at for the whole
level, and a thumbnail of it is the level's button on the menu. It has to be
charming, and it has to be obvious what it is.

Pictures are drawn in code with `draw.mjs` (read it: every tool has a comment).
Each chapter is one file, `tools/art/<chapter>.mjs`, that exports a list:

```js
import { scene, layer } from './draw.mjs';
const S = 24;                       // the chapter's size, from PLAN.md
const part = () => layer(S, S);

export const pictures = [
  ['teacup', () => {                // name: lower case, unique in the chapter
    const s = scene(S, S, 'C');     // the picture, filled with a background
    const cup = part();             // each object on its own see-through layer
    ...
    return s.draw(cup);             // return the finished scene
  }],
  ...
];
```

`friggle.mjs` (24 x 24) and `fraggle.mjs` (40 x 40) hold worked examples in the
house style. Read them before drawing.

## Looking at what you drew

```
node pixel-clear/tools/art/sheet.mjs <chapter> <out.png> --only=1-6 --zoom=10 --cols=3
```

Then open the PNG and look at it. Never judge a picture from its code. Look at
no more than six pictures per sheet, or they get too small to judge: use zoom 10
for sizes up to 28, zoom 8 for 30 to 34, zoom 7 for 36 to 40. `--zoom=3` shows
how they read as menu thumbnails. The tool also prints each picture's colour
counts and warns about the two faults below.

## Hard rules (the game needs these)

1. Use only the 16 palette letters in `draw.mjs`. Every cell must be filled:
   start from `scene(S, S, bg)`.
2. Keep to the chapter's number of colours per picture (PLAN.md).
3. Every colour in a picture needs at least 5 pixels, and 10 or more is
   better. A frog has to be sent for each colour, and a frog that eats two
   pixels is no fun. If a colour has fewer, use more of it or swap it for a
   colour already there.
4. No one colour over about half the picture (the tool flags anything over
   55 per cent). A flat background is the usual culprit: make the subject
   bigger, add a ground band, or pattern the background with a second colour.
5. No letters, words or numbers in the art.

## The house style

**Big, bold subject.** The subject fills most of the frame: about 70 to 85
per cent of the width or height, centred, with a margin of one to three pixels.
A small thing floating in a sea of background is the most common failure.

**Dark outline.** Build each object on its own layer, then call `.outline()`
to put a one pixel line round it (black `K` by default). Overlapping objects
each keep their own outline, which is what makes them read as separate things.
Draw back to front. Soft things in the background (clouds, steam, distant
hills) can go without an outline so they sit back.

**Light from the top left.** After the outline, shade the bottom and right of
each main colour with its darker neighbour: `.shade('R')` uses the `RAMP` in
`draw.mjs` (`.shade('W', 'M')` picks another). Add one small shine with
`.glint(x, y)` near the top left of anything round or shiny. Three tones per
material at most: base, shadow, shine. From size 32 up, use
`.shade(c, lo, { depth: 2 })` on the big shapes. Use
`.edge(base, to, 'br', { against: 'K' })` when the shadow should only follow
the outline and not every detail inside.

**Flat, clean colour.** Big areas stay one flat colour. No noise, no dithering
across large areas, no gradients made of speckle. A picture is a few clear
shapes.

**Hand-placed detail.** The last ten per cent makes the picture: eyes, a
sparkle, seeds on a strawberry, a window, a button. Place these pixel by pixel
with `.px(...)` or as a little bitmap with `.rows(...)`. Symmetrical subjects:
draw the left half and `.mirror(axis)`.

**Cute, not realistic.** Round shapes, stubby proportions, simple faces.
Animals and characters always get a face; food and objects get one
(`.face(...)`) only now and then, roughly one picture in four, where it adds
charm. Eyes are one or two dark pixels; a smile is three.

**Backgrounds.** One colour that contrasts with the subject (never a colour
that also covers a big part of the subject where they touch), plus something
simple to stop it being a dead flat slab: a ground band, a table edge, polka
dots, stripes, a few stars or sparkles, a sun and a cloud. Keep it quiet: the
background must never compete with the subject. Vary the background colour
from one picture to the next, so the menu of thirty thumbnails looks lively.

**Scenes at larger sizes.** From size 30 up a picture should be more than a
bigger icon. Give the subject a setting or companions (a ghost in front of a
moonlit window, a volcano on an island at night), use more of the palette,
and put real detail into the main subject. There is still one clear subject.

## Getting shapes right

- Curves: `ell` and `circ` take half-pixel centres. An even-width shape centred
  in an even-width picture wants a centre such as 11.5, not 12.
- `outline()` grows the shape by a pixel all round, so draw the fill one pixel
  smaller than the final size.
- A feature one pixel wide plus its outline is three pixels wide. Thin things
  (stems, strings, whiskers) are often better as a bare line of `K` or a
  colour with no outline.
- Things that should touch must overlap by a pixel before outlining, or draw
  them on one layer, so the outline does not cut between them.
- Diagonal lines look best at steady steps (1:1, 2:1, 1:2). `curve`, `arc` and
  `line` at thickness 1 are tidied for you.
- If two parts of one colour meet, they merge. Separate them with an outline,
  a shadow line, or a different colour.
- Need a helper the toolkit lacks? Write it in your own chapter file. Do not
  edit `draw.mjs`.

## How to work

1. Read `draw.mjs`, this file, the examples, and your chapter's line in
   `PLAN.md`.
2. Draw the pictures in batches of five or six. Render each batch and look.
3. For every picture ask: would a stranger name it in two seconds? Is the
   subject big? Is the outline unbroken? Does the shading sit on the bottom
   right? Any stray pixels, lumpy curves, muddy colours, lopsided shapes that
   should be symmetrical? Does it still read at `--zoom=3`?
4. Fix and render again. Expect every picture to need two or three rounds, and
   some to need redrawing from scratch with a different pose or framing.
   A picture that is merely recognisable is not finished: it should be one you
   would be pleased to see in a published mobile game.
5. Put the thirty in order from the simplest (few colours, bold shapes) to the
   most detailed, since levels get harder through the chapter.
6. Finish with one whole-chapter pass at `--zoom=3 --cols=10` to check variety
   of backgrounds and that nothing looks out of place.
