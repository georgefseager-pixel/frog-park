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

### Mermiggle Mermaggle (the mermaid frog boss)
The one boss with a different shape: a stuffed frog whose bottom half is a mermaid tail. Two
references: the photo of the real plush, and the boss frog concept (so he matches the rest of the gang).

> The character is a stuffed mermaid frog, made to look like the plush toy in the first reference photo
> but drawn exactly like the frog in the second reference image: the same huge round head with eye
> bumps on the top corners, black button eyes, little nostrils, long smiling mouth line, the same soft
> pear-shaped torso and short chunky arms held slightly out from the body. His skin is bright spring
> green. Instead of legs, from the waist down he has a plump mermaid tail covered in shiny iridescent
> fish scales in teal, blue and pink. The tail goes down from the waist and curls forward along the
> ground, ending in a wide two-lobed fin lying flat on the floor in front of him, so he stands upright
> on his tail. Relaxed A-pose, facing forward.

### Moss (the goblin boss, chapter 2)
> The character is Moss, a big stuffed goblin boss, much bulkier than the others: a huge round head
> with long pointy ears sticking out to the sides, a big round knobbly nose, a wide toothy grin with two
> little tusks poking up, big glossy black eyes under bushy brows. His skin is a soft sage green with
> darker mossy green fluffy patches growing on top of his head, his shoulders and his forearms, like
> moss on a rock. He wears a ragged brown sackcloth tunic tied with a rope belt. Big heavy body, thick
> arms with big round fists held slightly out from the body, short thick legs with big bare flat feet.
> Relaxed A-pose, facing forward.

### Snow (the white bat boss, chapter 2)
> The character is Snow, a stuffed white bat boss. A round fluffy snow-white body and a big round head,
> big pointed ears with pale pink insides, a tiny pink nose, two tiny white fangs in a little smile, big
> glossy black eyes, rosy cheeks. Two big soft wings held out wide to the sides like arms, the wing
> skin pale icy blue with white bony fingers along the edge, scalloped at the bottom. Short little legs
> with tiny pink feet. Arms-and-wings held out in a relaxed A-pose, facing forward.

### Mucky (one of the dog pair, chapter 2)
> The character is Mucky, a stuffed puppy dog boss that stands upright like a teddy bear. Chocolate
> brown all over with a lighter tan muzzle and tummy, long floppy ears, a black button nose, a little
> pink tongue poking out of a happy open mouth, big glossy black eyes. On his head a big fluffy knitted
> winter bobble hat in bright blue with a big fluffy blue pompom on top. Short chunky arms held slightly
> out from the body, short legs with round paws. Relaxed A-pose, facing forward.

### Crusty (the other dog, chapter 2)
Drawn from Mucky's concept (reference/crusty-1.png is a copy of it) so the pair match.

> The character is Crusty, a stuffed puppy dog boss drawn exactly like the dog in the reference image,
> the same shape, pose and style, but black all over with a soft grey muzzle and tummy, and his big
> fluffy knitted winter bobble hat and pompom are bright red. A slightly grumpier little frown, no
> tongue. Relaxed A-pose, facing forward.

### Monkey (the jungle's enemies, and Aurora and Speshul, chapter 3)
One model for every monkey. Made mid-green on purpose, like the frogs: the game recolours the green (dark
brown for Aurora, bright green for Speshul, golden, grey, orange and so on for the monkey gang) and leaves
the cream face, ears, hands and tummy alone. Its tail goes straight up the middle of its back so that
symmetry doesn't give it two.

> The character is a cheeky stuffed toy monkey that stands upright like a teddy bear. A big round head
> with a wide pale cream heart-shaped face patch around big glossy black eyes, a round cream muzzle
> with a little smile and two tiny nostrils, two round cream-lined ears sticking out at the sides.
> Fur is one even mid-green colour all over (a plush toy colour, no fur strands), with a pale cream oval
> tummy, cream palms and cream soles. Long-ish arms held slightly out from the body with round hands,
> short legs with big round feet. A long thin tail rising straight up behind the middle of its back and
> curling into one round spiral above its head. Relaxed A-pose, facing forward.

### Cornelius (the orangutan boss, chapter 3)
> The character is Cornelius, a big stuffed orangutan boss that stands upright. Very wide and heavy,
> with a round pot belly. A big round face with two wide flat cheek pads making a broad disc around it,
> a pale peach-tan face with small kind glossy black eyes, a wide flat nose and a big gentle grin, a
> little tuft of shaggy hair sticking up on top. Long shaggy bright orange fur in big soft clumps (no fur
> strands, chunky plush shapes), very long arms hanging down nearly to the ground with big round
> peach-tan hands, short bowed legs with big flat feet. Relaxed A-pose, facing forward.

### Rosita (the rose boss, chapter 3)
Made from a photo of a real stuffed rose: the concept step is an image edit with the photo as reference.

> The character is Rosita, a stuffed toy rose made to look like the plush in the reference photo but
> restyled into the style above. A big soft bright red rose head made of a few chunky rounded petals
> wrapping round a round warm brown face, which has two big glossy black eyes with a little white heart
> shine in each, round pink cheeks and a small happy smile. Under the head a ring of soft green leaves
> like a collar, a thick soft green stem body standing straight up, and two big green leaves sticking
> out from the stem like arms. She stands upright on the flat bottom of her stem. Facing forward.

### Skelefrog (the skeleton boss, and the graveyard's skeletons, chapter 4)
One model for the boss and the little skeleton frogs (the game shrinks it and adds props). Bone colours
are kept as made: nothing on it is green.

> The character is Skelefrog, a stuffed toy skeleton frog that stands upright like a teddy bear. A big
> wide round frog skull for a head, ivory bone-white, with two round eye bumps on top, each with a deep
> round dark socket holding a big glossy black eye with a white highlight, and a wide happy grin of
> little square teeth. The body is a chunky rounded ribcage: a thick spine down the middle and four big
> soft rounded ribs on each side, over a solid dark charcoal-purple body underneath so it is all one
> solid toy with no holes. A round bony pelvis, arms and legs made of chunky rounded bones with knobbly
> joints, three-fingered bony hands, big flat bony frog feet. Relaxed A-pose, facing forward.

### Love Ghost (the kind pink ghost boss, chapter 4)
> The character is Love Ghost, a stuffed toy ghost. A soft rounded dome of a head flowing down into a
> plump body that ends in a wavy, scalloped hem like a sheet, with no legs: it floats. Two little stubby
> round arms held out to the sides. Soft candy pink all over, slightly paler at the hem, with a small
> darker pink heart on its tummy. A kindly face: gentle happy eyes curved like smiling half-moons, big
> rosy cheeks and a small sweet smile. Facing forward.

### Gengar (the grinning ghost boss, and the graveyard's ghosts, chapter 4)
Made mid-green on purpose: the game recolours it purple for Gengar and white, grey or pale blue for the
ghost enemies. Keep eyes and mouth unsaturated.

> The character is a stuffed toy ghost. A big round dome of a head flowing down into a plump pear-shaped
> body that ends in a wavy, scalloped hem like a sheet, with no legs: it floats. A little soft curl
> like a wisp of smoke on top of the head. Two short stubby round arms held out to the sides. One even
> mid-green colour all over (a plush toy colour). Big glossy black eyes with a white highlight, and a
> huge mischievous open grin stretching almost from side to side, dark inside with a row of little
> rounded white teeth along the top. Facing forward.

### Bunny (a caged rabbit to rescue)
Plain white so the game can recolour it (brown, grey, black, cream, spotty): only the fur is tinted,
the pink and black bits stay as they are.

> The character is a small stuffed toy rabbit sitting on all fours like a real bunny, side-on three
> quarters view, round chubby body, big round head, two tall upright ears with pale pink insides, a
> tiny pink nose, big glossy black eyes with a white shine, a round fluffy cotton tail, short front
> paws together. Plain pure white all over (no markings, no clothes), so it can be recoloured. Sweet
> and a bit worried looking.

### Lop (another caged rabbit, with floppy ears)
> The character is a small stuffed toy lop-eared rabbit sitting upright on its bottom like a teddy,
> facing forward, very round pear-shaped body, big round head, two long floppy ears hanging down
> beside its cheeks with pale pink insides, a tiny pink nose, big glossy black eyes with a white
> shine, chubby front paws held together in front of its tummy, big round feet. Plain pure white all
> over (no markings, no clothes), so it can be recoloured. Sweet and hopeful looking.

### Willow (the rabbit scientist who keeps Willow's Lab)
Kept as made (her own colours): she isn't recoloured.

> The character is Willow, a stuffed toy rabbit standing upright on two feet like a teddy bear, facing
> forward. Round chubby body, big round head, two tall upright ears with pale pink insides, a tiny pink
> nose, big glossy black eyes with a white shine, rosy pink cheeks and a small kind smile. Soft light
> grey fur all over. She wears a crisp white lab coat down to her knees, open at the front over her pale
> grey tummy, with a neat collar, turned-back cuffs, two front pockets and a little pink heart badge
> pinned on the chest. Short arms held a little out from her sides, big round feet. Clever and kind.

## Building style block (instead of the style block, for the ship's buildings)

> Stylised 3D building for a cute top-down video game: a small toy-like structure that stands on the
> deck of a ship. Chunky, rounded, soft shapes, slightly squashed proportions, like a soft vinyl
> designer-toy playset. Smooth matte surfaces painted in large flat areas with a gentle soft gradient,
> no realistic texture, no tiny detail. Pastel-bright palette with a few strong accent colours. Simple,
> readable silhouette that still reads when it is small on a phone screen and seen from above. Soft even
> studio lighting, no dramatic shadows. One single building, whole, centred, standing on a small flat
> square wooden base, three-quarter front view from slightly above, plain flat light grey background,
> nothing else in the picture, no people, no animals, no text, no letters, no numbers, no logo.

### Bar (the juice bar on the ship)
> A tiny beach-hut juice bar: a rounded wooden counter across the front, a pink and cream striped awning
> roof on two chunky posts, a big orange carrot-juice jug and a few chunky cups on the counter, two round
> stools in front of it, a big cut lemon and a strawberry shape stuck on the top of the awning.

### Trinket shop (the charm stall on the ship)
> A small charm stall: a rounded purple wooden kiosk with gold trim, a pointy purple and gold striped tent
> roof with a little gold star on its tip, a glass display counter across the front with tiny shiny
> trinkets inside (a dice, a gold coin, a key), a velvet curtain at the back.

### Toy workshop (the toymaker's shed on the ship)
> A small toymaker's shed: chunky cream wooden walls, a rounded sky-blue roof with a big golden wind-up
> key sticking out of the top, a wide open front with a workbench inside holding little toys (a tin
> soldier, a pinwheel), a round window on the side, a few colourful wooden toy blocks stacked beside it.

## Flesh texture (what you see inside a frog cut in half)
Not a model: a square seamless texture made straight with `gpt-image-2`.

> Seamless tileable square texture, viewed straight on, filling the whole image edge to edge. The cut
> cross-section of a cute cartoon creature's insides, in the same soft stylised toy look: smooth glossy
> pink and raspberry flesh with lighter pink marbled swirls, a few soft rounded darker red blobs, small
> pale highlights like jelly. Cute and candy-like rather than gory: think strawberry mousse and ham.
> No bones, no blood splatter, no objects, no border, no shadows, no text.

## Icon block (game icons, many to one image)
Icons are made sixteen to an image (4 by 4), then cut apart by `make_art.py icons`. The list of
icons for each sheet is in `make_art.py` (ICON_SHEETS). The image model can't draw on a transparent
background, so it draws on plain white and `make_art.py` cuts the white away: the white touching the
edges, and big white holes the dark outline goes all round (a handle, a collar). The fill from the edges
can't squeeze through gaps narrower than a few pixels, so white parts of a drawing (a skate's fur cuff,
a shoe's sole, a wing) stay even where the outline has a small break, and small white bits (eye glints,
shines) always stay. Each icon is every
drawn shape whose middle is in its cell. `make_art.py recut` does the cutting again without new art.

> A sheet of cute chunky game icons for a cosy toy-box game, all in one consistent style: soft rounded
> plush-toy shapes, a thick soft dark brown outline, gentle shading with a little glossy highlight, bright
> cheerful pastel-candy colours. The image is a 4 by 4 grid of 16 separate icons: 4 rows and 4 columns of
> equal square cells, read left to right, top to bottom. Each icon is one single object, centred in its
> own cell and filling about 70% of it, with clear empty space all around; nothing touches or crosses into
> another cell. No text, no letters, no numbers, no labels, no grid lines, no frames, no shadows on the
> ground. Plain flat pure white background.

## Story illustration block (cutscenes and the main menu)
> A wide storybook illustration for a cosy cute video game, like a painted picture-book page: soft
> rounded shapes, warm gentle lighting, pastel-bright colours with a few strong accents, soft painterly
> shading, a little depth of field. The characters are chunky chibi plush toys (soft vinyl crossed with a
> plush, smooth matte, big glossy black eyes with one white highlight, small rosy cheeks), drawn to match
> the reference images exactly: Rae is the small beige-tan bunny with long floppy ears with pink insides
> and a black T-shirt with "EMOTIONAL" and a small red cross on it; the other rabbits are plush bunnies
> like the reference rabbits in assorted soft colours; the frogs are round green plush frogs like the
> reference frog. Any grown-up people are only seen from the chest down (hands, arms, jumpers, slippers),
> never their faces. The scene fills the whole wide picture edge to edge with the main action near the
> middle (it will be cropped and panned on a tall phone screen). No text, no letters, no speech bubbles,
> no borders, no logo.

## Story title logo
> A game title logo on a plain flat pure white background. The words "The Hopping" on the first line and "of
> Rae" on the second line, in big chunky rounded bubbly cartoon letters, cream and soft pink with a thick
> dark brown outline and a little glossy shine, slightly bouncy, with a little orange carrot tucked by the word
> "Hopping". Sitting on top of the letters: the tan plush bunny from the reference image
> (long floppy ears with pink insides, black T-shirt) proudly holding up a big silver sword, with a cute
> round green plush frog peeking from behind the last letter. Cosy toy-box style, soft pastel colours,
> nothing else in the picture.

## App icon
> A square app icon for a cosy cute video game, painted edge to edge with no border, no rounded corners and
> no text. Close-up of the tan plush bunny from the reference image (long floppy ears with pink insides,
> big glossy black eyes, rosy cheeks, black T-shirt) with a brave happy grin, holding a big silver sword
> up beside her face, her head and ears filling most of the picture and centred. Behind her a soft blurred
> summer pond in sky blue and fresh green with a lily pad. Chunky chibi plush-toy style, soft vinyl crossed
> with a plush, warm gentle lighting, pastel-bright colours. Keep her whole face and ears well inside the
> middle four-fifths of the square so it still reads when the corners are rounded off.

## Title logo
> A game title logo on a plain flat pure white background. The words "Rae Rabbit" on the first line and "vs the
> Frogs" on the second line, in big chunky rounded bubbly cartoon letters, cream and soft pink with a thick
> dark brown outline and a little glossy shine, slightly bouncy. Peeking over the top of the letters: the
> tan plush bunny from the reference image (long floppy ears with pink insides, black T-shirt) holding a
> big silver sword, and two cute round green plush frogs on the other side. Cosy toy-box style, soft
> pastel colours, nothing else in the picture.

## Meshy settings (same for every model)
- Image-to-3D, latest model, textured, no PBR maps (flat, matte look), symmetry on.
- Triangle mesh around 20k faces: plenty for a phone, keeps the soft round shapes.
- Rae and the boss frog: A-pose. Other frogs: as designed.
- Ship buildings: symmetry auto, and straight to their small triangle count (no separate remesh).

The prompts, settings and the outputs live next to this file: `make_art.py` makes everything again
(it needs the OpenAI and Meshy services connected), concept images go in `art/concepts/`, models in `models/`.
