# Art style: Rae vs the Frogs

One look for every model and texture in the sword game. Each asset is made in two steps:

1. **Concept image** with OpenAI (`gpt-image-2`): one character, front view, plain background.
2. **3D model** with Meshy (image-to-3D) from that image.

Every concept prompt is the **style block** + the **subject block**. Never change the style block for
one asset; change it for all of them or none.

## Style block (paste at the start of every concept prompt)

> Stylised 3D character for a cute top-down video game. Chunky chibi proportions: the head is about
> half the total height, short stubby limbs, rounded soft shapes, no sharp detail. Looks like a soft
> vinyl designer toy crossed with a plush: smooth matte surfaces, colours painted in large flat areas
> with a gentle soft gradient, no fur strands, no fabric weave, no stitching, no realistic texture.
> Pastel-bright palette with a few strong accent colours. Simple, readable silhouette that still reads
> when it is very small on a phone screen and seen from above. Big glossy black eyes with one white
> highlight, small rosy cheeks. Soft even studio lighting, no dramatic shadows. Single character,
> full body, centred, standing on nothing, front view (very slightly from above), plain flat light grey
> background, nothing else in the picture, no text, no logo.

## Subject blocks

### Rae (the hero)
Made from the photos of the real Rae: the concept step is an image edit with a photo as reference.

> The character is Rae, a small beige-tan bunny made to look like the plush toy in the reference photo
> but restyled into the style above. Long soft floppy ears with pale pink insides that hang down beside
> her head to about shoulder height (not standing up). Little oval pink nose, gentle smile. She wears
> a short-sleeved black T-shirt; on the front, in chunky white letters, "EMOTIONAL" with a small red
> cross below it. Pale pink oval pads on the soles of her feet. Arms held slightly out from her body,
> hands empty, legs slightly apart (a relaxed A-pose), facing forward.

The shirt text is simplified on purpose (one word plus the cross): long text turns to mush in 3D.

### Frog grunt (the common enemy)
> The character is a small round frog enemy, the common foot soldier of a frog army. Body and head are
> one plump teardrop shape, wider at the bottom, sitting on short bent back legs, tiny front arms.
> Two huge round eyes bulging on TOP of its head (so they are seen from above), a wide cheeky grin.
> Skin is one even mid-green colour, belly a pale cream oval. No clothes. Facing forward.

### Frog brute (the big enemy, also used for bosses)
> The character is a big heavy toad enemy, a bruiser of a frog army. Very wide squat pear-shaped body,
> thick short legs planted wide, chunky arms hanging down with big round fingertips, a wide grumpy
> frown, two big round eyes on top of the head with heavy brows. Skin is one even mid-green colour
> with a few darker green round warts on the back, belly a pale cream oval. No clothes. Facing forward.

### Boss frog (the base for every boss)
Made from a photo of a real stuffed frog (a Build-A-Bear style plush): the concept step is an image
edit with the photo as reference. Every boss starts as this model, then is painted in code with its own
pattern and clothes (`js/skins.js`: tie-dye, swirls, spots, stripes, suits, onesies, all worked out
from the 3D shape) and given its own props and size (`js/enemies.js`). The whole gang are the real
stuffed frogs from photos; if one ever needs a different shape, make it the same way from its photo
and give it a JOINTS entry in `js/bossfrog.js`.

> The character is a big stuffed frog boss, made to look like the plush toy in the reference photo but
> restyled into the style above: keep the plush's proportions. A very large wide round head, as wide as
> the shoulders, with two small round eye bumps sitting on the top corners of the head and small black
> button eyes on them. Two little oval nostrils, a long thin smiling mouth line right across the face.
> An upright teddy-bear body (it stands like a bear, not crouched like a real frog): a soft pear-shaped
> torso, short chunky arms held slightly out from the body, short legs ending in big flat round paddle
> feet that point forward. Skin is one even mid-green colour all over, no belly patch, no clothes.
> Relaxed A-pose, facing forward.

Enemies are made in **mid-green on purpose**: the game recolours them in code by shifting the hue of the
green (pink, blue, purple, gold frogs, ...), and adds hats, crowns and props in code. Keep everything
that must not change colour (eyes, belly, mouth) unsaturated.

## Flesh texture (what you see inside a frog cut in half)
Not a model: a square seamless texture made straight with `gpt-image-2`.

> Seamless tileable square texture, viewed straight on, filling the whole image edge to edge. The cut
> cross-section of a cute cartoon creature's insides, in the same soft stylised toy look: smooth glossy
> pink and raspberry flesh with lighter pink marbled swirls, a few soft rounded darker red blobs, small
> pale highlights like jelly. Cute and candy-like rather than gory: think strawberry mousse and ham.
> No bones, no blood splatter, no objects, no border, no shadows, no text.

## Meshy settings (same for every model)
- Image-to-3D, latest model, textured, no PBR maps (flat, matte look), symmetry on.
- Triangle mesh around 20k faces: plenty for a phone, keeps the soft round shapes.
- Rae and the boss frog: A-pose. Other frogs: as designed.

The prompts, settings and the outputs live next to this file: `make_art.py` makes everything again
(it needs the OpenAI and Meshy services connected), concept images go in `art/concepts/`, models in `models/`.
