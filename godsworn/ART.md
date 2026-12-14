# Godsworn Academy: art bible

The reference for the art rework: characters, environment and 2D art, made with Meshy and cleaned up
for a phone. Everything made for the game should match this page; when something here turns out
wrong in practice, change the page first, then the assets.

Status: **draft 1**. Nothing in here has been generated yet. The trial (section 13) tests the
riskiest parts before any bulk work starts.

---

## 1. The look in one paragraph

Faceted low-poly figures in a candlelit gothic school. Shapes are simple and readable from across
the hall: a person is recognisable by silhouette, hair colour and house colour before you see a
face. Surfaces are flat colour with soft gradients, not painted detail; the light does the
modelling. The world is dark stone, black cloth, old wood and iron. **House colour is the only
saturated colour on a student**, so a crowd reads as eight houses at a glance. Faces are simple
painted features on a low-poly head, clear enough to carry an expression in a close-up. The tone
is grave rather than cute: proportions are close to real, around seven heads tall, never chibi.

### Pillars

1. **Silhouette first.** Every student has one shape nobody else has: a hat, a cut, a mask, a
   cloak line, a way of standing.
2. **Colour has a job.** Stone and black cloth make up most of the frame. House colour marks a
   person's house, hair colour picks the person out, and gold and candle flame are the highlights.
3. **Facets, not mush.** Planes should read as deliberate cuts. If a generated mesh looks like a
   melted sculpture after reduction, it fails, whatever the triangle count.
4. **One kit.** Everything is built from shared parts on one skeleton (section 4), so the cast is
   consistent and the player can be built from the same parts.
5. **Young and good-looking.** Every student is 17 to 19 and attractive by default: clear skin,
   good bone structure, bright eyes, youthful proportions. Character comes from expression,
   styling and bearing, never from plainness or age. Nobody should read as older than about twenty
   (section 5 explains what makes a face look middle-aged, and how to avoid it).
6. **No repeats.** No two students share a hairstyle, and no two share a head and hair colour
   together. Someone glimpsed across the quad should be identifiable from their hair alone.

---

## 2. Technical budgets

| | Target | Hard limit |
|---|---|---|
| Student, full (body + head + hair + accessories) | 3,000 triangles | 5,000 |
| Staff member | 3,000 | 5,000 |
| Far-away version (beyond ~18 m) | 800 | 1,200 |
| Prop, small (cup, book, candle) | 150 | 400 |
| Prop, large (table, bed, statue) | 800 | 2,000 |
| Architecture piece (wall bay, arch) | 300 | 1,000 |
| Character colour texture | shared palette (section 3) | — |
| Face texture, per head | 256 × 256 | 512 × 512 |
| Whole cast download | 5 MB | 10 MB |

- **Format:** glTF binary (`.glb`), meshes compressed with meshopt, textures as WebP or KTX2.
- **Units and axes:** 1 unit = 1 metre. Characters stand on the origin, feet at y = 0, facing +Z.
- **Height:** average student 1.70 m (women 1.60–1.75, men 1.68–1.88), matching today's scale so
  doors, benches, desks and the camera all still fit.
- **Pose for generation and rigging:** A-pose, arms about 40° from the body, feet a shoulder-width
  apart, palms down, mouth closed, eyes open, looking straight ahead.
- **Skeleton:** one humanoid skeleton for every person (section 9), with no extra bones per
  character. Hair, hats and masks attach to the head bone; satchels, scabbards and books to the
  hip or hand.
- **Materials:** one material per character for body, clothes and hair (the palette), one for
  the face, and at most one for something special (glass, a gold mask). No transparency except
  glass lenses and veils.

---

## 3. Palette

Characters are coloured from **slots**, not textures. Every face of the mesh is mapped to a
named slot, such as skin, hair, lining or metal. At runtime each person gets a small palette
texture with their own colours in those slots. This is how house colours, hair colours and the
player's choices work without a separate texture for every combination.

### Slots

| Slot | What it colours |
|---|---|
| `skin`, `skinShade` | face, hands and neck; the shadow side |
| `hair`, `hairShade` | hair, brows and beard |
| `coat`, `coatShade` | the outer garment (academy black, varied slightly per person) |
| `lining` | inside of the coat or robe, cuffs, hood lining: **the house colour** |
| `trim` | piping, sash, collar tabs: the house's darker shade |
| `metal` | buttons, clasps, buckles, house pins: the house metal |
| `shirt` | shirt, collar and stockings: off-white or grey |
| `leather` | boots, belts, gloves and satchels |
| `accent` | the one personal colour: a ribbon, scarf, earring stone or hat band |
| `eye` | iris (on the face texture) |

### Neutrals (fixed)

- Stone: cool grey-browns, from `#2a2826` to `#8a847a`.
- Academy black cloth: `#16151a` to `#2a2830`; never pure black.
- Shirt linen: `#d8d0bf`; grey linen `#a8a396`.
- Leather: `#3a2a1e`, `#4e3524`, `#5c4030`.
- Iron `#3c3d42`, gold `#c9a24a`, silver `#b8bcc4`, bronze `#9a6a3a`, copper `#b46a45`.
- Candle light `#ffcc80`; moonlight `#8fa4c8`.

### Skin

Eight tones, light to dark, each with a shade colour. They are matched to the eight tones the
game already uses (`skin: 0`–`7`), so the roster carries over unchanged.

### Hair

These are the colours the roster uses today; keep all of them:

- **Natural:** black, raven, darkBrown, brown, mahogany, chestnut, auburn, copper, ginger,
  strawberry, sandy, honey, darkBlond, blond, gold, platinum, ash, steel, silver, snow.
- **Dyed, outside Thornwick:** crimson (Vesna, as the extreme of the Morrow red), lavender
  (Yvaine) and teal (Ondine).
- **Thornwick greens:** every Thornwick wears their hair green, a house custom taken from the
  wood. Each has a different green, so they're still told apart:

  | Who | Green | Hex |
  |---|---|---|
  | Briony | mint | `#7fd3b2` |
  | Fenna | moss | `#4f6e2a` |
  | Katell | lime | `#9fd04a` |
  | Kester | emerald | `#1f8a4c` |
  | Silas | forest | `#1d4a32` |

  No other student has green hair, so a green head always means Thornwick. Ondine's teal is
  kept bluer than any of these.
- **Ashgrave pale:** every Ashgrave is pale-haired (section 3, house marks). Only Thaddeus,
  whose hair went white the night his ship sank, has white hair outside Ashgrave. Warm blonds
  (gold, honey, blond) are fine elsewhere; the cold, whitish shades belong to Ashgrave.

Pale, silver and white hair has to look striking on a young face, with a sheen and some cool
colour in it, never like an older person's grey.

### Houses

Each house has a lining colour, a trim shade, a metal and a character detail. The detail is what
makes a house readable in silhouette, not only by colour.

| House | Motto | Lining / trim | Metal | House detail |
|---|---|---|---|---|
| Halloran | Steady hands. | slate blue `#3c4868` / `#2c3550` | gold (worn) | Plain wool, visible mending, rolled sleeves, sturdy boots. The poorest-dressed house, and proud of it. |
| Ashgrave | We endure. | ash grey `#4a4d55` / `#33353b` | silver | High collars, grey fur at the collar, long straight lines, northern cut. They look cold. |
| Morrow | Blood remembers. | blood red `#6e2430` / `#4c1820` | gold | Military: frogging across the chest, a red sash, duelling gloves, some with a sword hanger. |
| Thornwick | Patience has teeth. | wood green `#3a5a3a` / `#284028` | bronze | Green hair, every one of them. Hoods, satchels and pouches, sprigs pinned at the collar, practical layers. |
| Corvane | Seen, not heard. | violet `#4f3866` / `#37264a` | silver | High necks, gloves, close fitting, quiet. Masks and spectacles cluster here. |
| Aurel | Let them look. | gold-ochre `#8a6a2a` / `#604818` | gold | Embroidery, slashed sleeves showing gold, jewellery, the most cloth. |
| Pell | By tide and toll. | sea teal `#2f5f63` / `#1f4245` | copper | Sea coats with toggles, copper buttons, short jackets, ledgers and keys. |
| Rook | Nothing given. | rust `#7a3f24` / `#552a16` | iron | Leather over cloth, buckles, mismatched pieces, a knife at the belt. It looks taken rather than bought. |

### House marks

Each house also has a **mark**: one thing every member carries on their person, the way every
Thornwick has green hair. It's what makes a house feel like a family rather than a uniform, and
it's what you notice first when you look across the hall. Each mark:

- belongs to one house only (nobody else wears it, so it always means that house);
- is shared by all five members and by the player if they're in that house;
- still varies from person to person, the way the five greens do.

The marks are spread over hair, face and adornment, so the houses don't all blur into hair
colours.

| House | Mark | Where it comes from | How it varies |
|---|---|---|---|
| **Halloran** | **The Halloran knot**: a cream neckerchief checked with slate blue, tied in the house knot | Tied on by your family the day you leave home, so steady hands bring you back | Worn at the throat, as a headscarf, round the wrist or tied to a belt; faded to different degrees |
| **Ashgrave** | **Northern pallor**: pale hair, every one of them | The old blood of the northern passes | Platinum, ash, steel, white-blond, flaxen |
| **Morrow** | **Blood-dipped**: the ends of the hair dyed red | Dipped on the night of their first duel, and kept that way | A hand's width of red at the tips, or more. Vesna dyes all of it |
| **Thornwick** | **Green hair** | Taken from the wood | Mint, moss, lime, emerald, forest |
| **Corvane** | **The painted mask**: a band of violet-black paint across the eyes | Spies' children learn to hide their eyes before they can read | Sharp or smudged, narrow or wide; worn under Odile's velvet mask and the others' glasses too |
| **Aurel** | **Gold leaf** on the face | Let them look | Flecks along the cheekbones, a line on the lids, a spot at the lip; Sabine's half-mask is the extreme of it |
| **Pell** | **A copper ring in the left ear** | Sailors' money, to pay for a burial if the sea gives the body back | Plain hoop, a coin, a thick ring, a small ring high on the ear. Nobody else wears copper |
| **Rook** | **A black rook feather** | The mark of the road; bandits wore them so their own would know them | In the hair, at the collar, on a hat or belt, tied into a braid |

For the player, the mark is applied automatically for whichever house they join, and they choose
how it's worn (where the feather goes, how much of the hair is dipped red).
---

## 4. The parts kit

Every student is a **recipe**: one body, one head, one hair, plus up to three accessories and
their colours. Parts are generated separately, cleaned up, and fitted to the shared skeleton.

### Bodies (garment included)

Each body is generated wearing its garment, because cloth and body don't separate cleanly.
Every build is a fit young body: "slight" means slim, and "broad" means athletic, never soft
or heavy.

**Builds:**

| Code | Build |
|---|---|
| F1 | woman, slight |
| F2 | woman, average |
| F3 | woman, tall and strong |
| F4 | woman, petite |
| M1 | man, slight |
| M2 | man, average |
| M3 | man, tall and broad |
| M4 | man, compact and muscular |

**Garments** (each build doesn't need every garment: see the cast table for what's actually used):

| Code | Garment |
|---|---|
| `robe` | academy robe: long, open, wide sleeves; the scholar's cut |
| `coat` | fitted knee coat, buttoned, with a standing collar |
| `jerkin` | sleeveless jerkin over a shirt, sleeves rolled; workers and fighters |
| `gown` | long fitted gown with an academy over-robe (women) |
| `cloak` | coat under a long cloak, hood down or up |
| `halfcape` | coat with a short cape over one shoulder |
| `tabard` | tabard over a shirt, belted |
| `tunic` | short belted tunic over trousers or a skirt |

**Lower half:** trousers with boots, or a skirt with boots. These are part of the body mesh.

**House variants** aren't separate meshes. A house's detail (Morrow frogging, Ashgrave fur
collar, Pell toggles) is an attachment, or a variant of a garment generated once per house that
uses it. The trial decides which is cheaper.

Expected count: about 24 body meshes, not 8 × 8 × 2.

### Heads

About 20: 10 women's and 10 men's, varied in shape. All are young and well-proportioned.

- **Shapes:** oval, long, square, round, heart, angular, broad, narrow, soft and high-cheeked.
- **Youth:** full cheeks over defined cheekbones, a clean jawline, a smooth neck, a short distance
  from nose to lip. No jowls, no sagging, no deep folds by the nose or mouth.
- **Faces:** each head has a flat face area where the painted face texture goes (section 5). The
  head gives the shape; the paint gives the person.
- **Ears and neck:** both are part of the head. The neck seam hides under the collar.

### Hair

**Forty styles, one per student** (the full list is in the cast table, section 6). Hair is the
cheapest part to generate (a few hundred triangles each), and the part that does most to make
people look different, so it's where the variety goes. Each style is attached to the head bone
and generated as one hard shell with faceted locks, never strands.

- Within a house, styles also differ in length and outline, not only in detail.
- Students who wear a hat have their style made to sit under it, so nothing clips.
- The player chooses from the same forty, mirrored, so they won't match an NPC exactly.
- No beards or stubble on students. Staff can have them, under the masks.

### Accessories

**One of a kind.** Each belongs to one person only:

| Accessory | Belongs to |
|---|---|
| gold half-mask | Sabine |
| velvet domino mask | Odile |
| eye patch | Lucan |
| monocle | Dorian |
| pince-nez | Yvaine |
| widow's veil | Isolde |
| grandmother's circlet | Seraphine |
| brother's cap | Tobias |
| felt hat | Kester |
| biretta | Anselm |
| tricorn | Leopold |
| coif | Ilse |
| hair bow | Briony |
| deep hood | Fenna |

**Shared:**

- round spectacles and half spectacles
- earrings: stud, hoop, drop
- house pin
- satchel, book, ledger
- sword hanger, belt knife
- scarf
- gloves (a palette change, not a mesh)

### Marks

Scars, freckles and moles are painted on the face texture, not modelled. They're kept clean and
fine, so they add character without making a face unattractive. The marks belong to:

| Who | Mark |
|---|---|
| Hester | a scar through one eyebrow |
| Dagny | a long scar across her face |
| Liesel | a scar on her chin |
| Osric | a scar on his cheek |
| Vesna | a split lip |
| Ulric | faint pitting along one cheekbone from the pox |

---

## 5. Faces

Faces are painted, simplified textures on the face area of a low-poly head:

- clear eye shapes with a light catch;
- a few planes of shading on the nose and cheekbones, laid out to match the facets of the head;
- a mouth line, and brows that carry the expression.

They aren't photo-real, and they aren't cartoon eyes.

### Keeping faces young

What makes the current models look middle-aged, and the rule that fixes each:

| Makes a face look older | Do instead |
|---|---|
| Shading lines under the eyes and beside the nose and mouth | No lines at all. Shade with soft planes only. |
| Narrow, heavy-lidded eyes | Larger, open eyes with a clear light catch |
| A long face, with a long gap from nose to lip | Shorter lower face, fuller lips |
| A wide, heavy jaw on men | A defined but clean jaw |
| Grey or dull skin colour | Warm, even skin with a little colour in the cheeks |
| Thin, flat-topped hair | Hair with volume and a strong outline |
| Dark grey hair colours | Deep hair colours, and a sheen on light ones |

Attractive is the baseline, not the goal: each face should still be clearly someone in particular
(a proud mouth, wary eyes, a crooked smile).

**Each face texture has six expression tiles:**

| Tile | Used for |
|---|---|
| neutral | most of the time |
| blink | every few seconds |
| speaking | mouth open, swapped with neutral while their line types out |
| hard | anger or contempt |
| afraid | fear or shock |
| grieved | grief |

Swapping tiles is nearly free and gives the close-ups life. Each face is designed from the
student's entry in section 6. The current face library (`art/faces`) is not a reference.

---

## 6. The cast

Every student is designed from scratch, starting from who they are: their nature (the two traits
in `js/roster.js`) and their history (the `about` line). The current models, faces and portraits
are not a reference. Each design starts with **the idea**, one image that sums the person up, and
everything else follows from it: how they're built, what they wear, how they do their hair and
how they stand.

A few things are kept from the current designs because they're already striking:

- the one-of-a-kind items: Sabine's gold half-mask, Odile's velvet mask, Lucan's eye patch,
  Dorian's monocle, Isolde's veil, Seraphine's circlet, Tobias's cap, Fenna's hood;
- Sabine's long wine-red hair;
- Thaddeus's white hair, which his story explains;
- **Jessamy's whole design**: the honey-blond bob with a blunt fringe, the freckles, the soft
  grey-blue eyes and the rust cape.

The rules from earlier sections apply to everyone: young and attractive (pillar 5), no two
hairstyles alike (pillar 6), and every student wears their house mark (section 3). Skin is given
as the game's tone number, 0 (lightest) to 7 (darkest).

### Halloran: honest, steady, poor. Slate blue, worn gold, the Halloran knot

**Maren** · honest, kind · *the eldest of six; mends your cuff while telling you what you did wrong*
- **The idea:** the older sister the whole house leans on. Capable, warm and put-together, on
  very little money.
- **Body:** F2 · academy robe with the sleeves pushed up, a plain apron-fronted skirt.
- **Face:** oval, soft cheeks, a dusting of freckles, frank brown eyes, straight level brows.
  Skin 2.
- **Hair:** thick auburn hair in a low coiled bun, held with a darning needle.
- **Mark and signature:** the Halloran knot neat at her throat; a needle case on a cord round her
  neck; neat darns on both cuffs.
- **Bearing:** stands square to you; her hands are always doing something.

**Hester** · watchful, brooding · *shod horses before she came; the forearms to prove it; a scar through her eyebrow*
- **The idea:** a smith's daughter, quiet strength. She says nothing, and everyone notices her
  anyway.
- **Body:** F3 · sleeveless jerkin over a shirt rolled to the elbow, a cut-down leather farrier's
  apron worn as an over-skirt on trousers, heavy boots.
- **Face:** strong and high-cheekboned, dark straight brows with a clean scar through the left,
  grey eyes, a full, closed mouth. Skin 5.
- **Hair:** dark brown, shaved short at the sides and back, the long top falling over one eye.
- **Mark and signature:** the Halloran knot round her wrist; a horseshoe nail bent into a ring.
- **Bearing:** arms folded, shoulder against a doorframe, watching.

**Tobias** · cheerful, reckless · *takes any dare and most of the blame; the cap was his brother's*
- **The idea:** the year's grinning trouble, all knees and elbows.
- **Body:** M1 · short belted tunic, odd stockings, scuffed knees, boots with mismatched laces.
- **Face:** round, a wide easy grin, a snub nose, freckles everywhere, bright blue eyes. Skin 1.
- **Hair:** a mop of ginger curls bursting out from under the cap.
- **Mark and signature:** his brother's oversized patched cap, with the Halloran knot tied round
  the band.
- **Bearing:** never still; walks backwards while he talks.

**Gareth** · honest, brooding · *slow to speak, slower to forgive; gives his word seldom*
- **The idea:** an oak. Large, calm, gentle-looking, and immovable once he's decided.
- **Body:** M3 · plain coat buttoned to the throat, an inch short at the wrists (he's outgrown it).
- **Face:** broad, a strong straight nose, deep-set dark eyes, full lips, serious. Skin 7.
- **Hair:** black, cropped very short with a crisp line at the brow and temples.
- **Mark and signature:** the Halloran knot tied tight under his collar; his father's iron oath
  ring.
- **Bearing:** stands still and turns his whole body to look at you.

**Wystan** · bookish, timid · *knows the answer and hopes not to be asked; reads the house ledgers*
- **The idea:** a worried young clerk who knows exactly how bad things are.
- **Body:** M1 · a robe a size too big, ink on the cuffs.
- **Face:** narrow, large anxious hazel eyes behind round spectacles, long lashes, a soft mouth.
  Skin 3.
- **Hair:** sandy, soft and floppy, the fringe always in his eyes.
- **Mark and signature:** the Halloran knot tied to his satchel strap; a battered ledger; a pencil
  behind his ear.
- **Bearing:** hunched, hugging his books.

### Ashgrave: old, cold, patient. Ash grey, silver, fur collars, pale hair

**Isolde** · proud, brooding · *veiled since her mother's funeral; speaks as if for the family record*
- **The idea:** a tomb effigy come to life. Severe, still and beautiful.
- **Body:** F2 · black mourning gown with a high collar and sleeves to the knuckles, grey fur at
  the shoulders.
- **Face:** long, high cheekbones, cool grey eyes, fine dark brows, a still mouth. Skin 0.
- **Hair:** platinum, very long and straight, a centre parting, under the veil.
- **Mark and signature:** pale hair; the black veil from brow to shoulder; her mother's locket.
- **Bearing:** rigid, hands clasped at the waist; she glides.

**Dagny** · reckless, honest · *raised at a northern garrison; the scar; first into any fight*
- **The idea:** a soldier's daughter off the mountain, windburnt, bright and fierce.
- **Body:** F3 · a short military jacket with a grey fur collar, trousers tucked into tall boots,
  a broad garrison belt.
- **Face:** angular, strong brows, ice-blue eyes, a wide mouth, a clean scar across the bridge of
  the nose and one cheek. Skin 3, weathered.
- **Hair:** flaxen, a high ponytail with shaved sides and two thin braids at the temples.
- **Mark and signature:** pale hair; a pewter wolf badge from the garrison.
- **Bearing:** weight forward, thumbs in her belt.

**Ilse** · timid, pious · *sickly since childhood; prays before every bell; apologises to furniture*
- **The idea:** a candle in a draught. Fragile, luminous, half-hidden.
- **Body:** F1 · robe under a knitted grey shawl far too big for her, a white coif.
- **Face:** heart-shaped, large pale blue eyes, a small mouth, very fair. Skin 0.
- **Hair:** ash-blonde and wispy, two soft pieces escaping the coif at her cheeks.
- **Mark and signature:** pale hair; the coif; a wooden prayer cord looped round her wrist.
- **Bearing:** small, shoulders in, half-steps.

**Alaric** · cruel, proud · *the heir; courteous the way a locked door is courteous*
- **The idea:** the perfect cold prince. Immaculate, symmetrical, unsmiling.
- **Body:** M2 · a long dark cloak clasped across the chest with a silver chain, a high fur
  collar, gloves.
- **Face:** angular, sharp cheekbones, narrow pale grey eyes, a straight nose, a thin, controlled
  mouth. Skin 1.
- **Hair:** white-blond, slicked hard back from a widow's peak.
- **Mark and signature:** pale hair; the heir's silver chain; grey leather gloves he never takes
  off.
- **Bearing:** chin up, hands behind his back.

**Magnus** · watchful, honest · *grey at seventeen like every man of his line; watches the room for his cousins*
- **The idea:** a bodyguard nobody hired. Big, calm, steel-haired.
- **Body:** M3 · a plain fur-collared house robe over broad shoulders.
- **Face:** square, heavy level brows, steady dark grey eyes, a kind mouth. Skin 4.
- **Hair:** steel-grey with a sheen, a short textured crop pushed up at the front.
- **Mark and signature:** pale hair (the extreme of it); a wolf's tooth on a thong.
- **Bearing:** a pace behind the others, eyes moving.

### Morrow: soldiers and duellists. Blood red, gold, frogging, red-dipped hair

**Vesna** · cruel, charming · *dyes her hair the house colour; a split lip with three stories*
- **The idea:** a beautiful wound. Glamorous, laughing and dangerous.
- **Body:** F2 · a fitted gown with military frogging, a cinched waist, slashed sleeves showing
  red.
- **Face:** heart-shaped, full lips with a small healed split, dark eyes, heavy lashes, a beauty
  mark. Skin 4.
- **Hair:** dyed crimson all over, big loose waves over one shoulder.
- **Mark and signature:** blood-dipped to the roots; a garnet drop earring; rings on every finger.
- **Bearing:** hip-shot, head tilted, smiling.

**Nerys** · pious, watchful · *keeps the Morrow dead by name and lights a candle for each*
- **The idea:** keeper of the family graves. Quiet, dark, devoted.
- **Body:** F2 · a long dark robe, a red sash, a string of carved memorial tokens at her belt.
- **Face:** oval, deep-set dark eyes, straight brows, a serious mouth. Skin 6.
- **Hair:** black, very long and straight, two thin braids framing her face, red at the ends.
- **Mark and signature:** red-dipped ends; a candle stub in a small iron holder.
- **Bearing:** head bowed, watching from under her brows.

**Lucan** · reckless, cruel · *lost the eye in a duel at fifteen and counts it a fair price*
- **The idea:** a rakish young wolf. Handsome, scarred and hungry for the next fight.
- **Body:** M2 · a sleeveless frogged jerkin over an open shirt, a sword hanger, one duelling
  glove.
- **Face:** angular, a sharp jaw, a crooked grin, one ice-blue eye, the eye patch. Skin 1.
- **Hair:** dark blond, spiky, pushed up and back, red at the tips.
- **Mark and signature:** red tips; the eye patch; the single glove.
- **Bearing:** loose and restless; stands too close.

**Severin** · brooding, proud · *the last of a branch nobody mentions; walks the cloister at night*
- **The idea:** the family ghost. Pale, long-haired, romantic, and wrong somehow.
- **Body:** M1 · a long black cloak with a high collar, hood up at night.
- **Face:** long and very pale, dark grey eyes, fine features, an unreadable mouth. Skin 0.
- **Hair:** black, straight curtains to his shoulders, a hand's width of red at the ends.
- **Mark and signature:** red ends; a family ring with the crest filed off.
- **Bearing:** drifts; never hurries.

**Emeric** · charming, ambitious · *the reasonable Morrow; a calm voice, and he keeps the knife anyway*
- **The idea:** the diplomat in uniform. Open, easy and handsome, with a hand never far from the
  blade.
- **Body:** M2 · a frogged coat with a short half-cape over one shoulder.
- **Face:** oval, warm hazel eyes, an easy smile with dimples. Skin 4.
- **Hair:** mahogany, wavy, side-parted, collar length, bright red ends.
- **Mark and signature:** red ends; a gold stud earring; a knife in his boot.
- **Bearing:** open hands, relaxed shoulders.

### Thornwick: poisoners, physicians, gardeners. Wood green, bronze, hoods, green hair

**Briony** · kind, cheerful · *grows things on her windowsill and gives them away*
- **The idea:** a spring garden. Soft, sunny, a little untidy.
- **Body:** F4 · a short tunic with an apron full of seed pockets, a skirt, soil on her cuffs.
- **Face:** round, rosy cheeks, freckles, warm brown eyes, a wide smile. Skin 4.
- **Hair:** mint green, twin plaits with small flowers worked in, and the bow.
- **Mark and signature:** green hair; a seedling in a cracked cup.
- **Bearing:** leans in to whoever she's talking to.

**Fenna** · cunning, watchful · *hood always up; knows which floorboards creak and whose door they lead to*
- **The idea:** a fox in the undergrowth. Hooded, sharp, half in shadow.
- **Body:** F1 · a deep-hooded cloak over close clothes and trousers.
- **Face:** narrow, a pointed chin, narrow green eyes, a small knowing smile. Skin 1.
- **Hair:** moss green, a choppy bob with a long fringe, under the hood.
- **Mark and signature:** green hair; the deep hood.
- **Bearing:** at the edges of rooms.

**Katell** · honest, reckless · *a forester's daughter; outruns and outclimbs anyone*
- **The idea:** a wild hare. Lean, long-legged, sun-browned, always moving.
- **Body:** F3 · a jerkin, trousers, leather bracers, tall muddy boots.
- **Face:** high cheekbones, a wide grin, bright hazel eyes. Skin 5.
- **Hair:** lime green, a messy high bun with loose strands and a twig stuck in it.
- **Mark and signature:** green hair; the bracers.
- **Bearing:** restless, light on her feet.

**Kester** · cunning, cheerful · *wins at cards a little too often; the hat comes off for nobody but the Provost*
- **The idea:** a charming cardsharp. A rakish hat and a sly smile.
- **Body:** M2 · an open coat over a waistcoat.
- **Face:** oval, foxy green eyes, a crooked smile. Skin 2.
- **Hair:** emerald green, loose curls under the hat.
- **Mark and signature:** green hair; a soft felt hat with a feather; a card up his sleeve.
- **Bearing:** lounging against walls.

**Silas** · brooding, watchful · *patience has teeth; he has been waiting for something since the first day*
- **The idea:** still water. Tall and composed, with a poisoner's calm.
- **Body:** M3 · a long robe with a herb satchel.
- **Face:** long, large dark calm eyes, a straight mouth. Skin 6.
- **Hair:** forest green, long, tied in a low tail at the nape.
- **Mark and signature:** green hair; a sprig of nightshade at his collar.
- **Bearing:** utterly still.

### Corvane: spymasters. Violet, silver, high necks, the painted mask

**Odile** · cunning, charming · *never without the velvet mask; collects confidences the way other girls collect ribbons*
- **The idea:** a masquerade that never ends. Elegant and playful; she knows more about you than
  you've told her.
- **Body:** F2 · a close high-necked gown in black with violet lining, long violet gloves, a
  narrow waist and a long line from neck to hem.
- **Face:** oval, violet eyes, a small pointed chin, a mouth that's always about to smile. Skin 2.
- **Hair:** raven, long and straight with a heavy blunt fringe level with the mask.
- **Mark and signature:** the painted band under the black velvet domino mask; a ribbon tied round
  one glove for every secret she's kept (there are a lot).
- **Bearing:** graceful, head tilted, one gloved hand lifted as she talks.

**Yvaine** · bookish, timid · *lives in the library; has read things in there she wishes she had not*
- **The idea:** the girl who opened the wrong book. Bright, clever, and quietly frightened by what
  she knows.
- **Body:** F1 · a high-necked robe, cuffs black with ink, a cardigan-like knitted over-sleeve on
  one arm.
- **Face:** heart-shaped, wide grey eyes, a small mouth, ink on one cheek she hasn't noticed.
  Skin 3.
- **Hair:** lavender, a pixie cut with a long side-swept fringe she hides behind.
- **Mark and signature:** a smudged painted band (she does it in a hurry) behind pince-nez on a
  silver chain; a library book clutched to her chest.
- **Bearing:** small and turned in, glancing over her shoulder.

**Dorian** · proud, ambitious · *prettier than he needs to be; the monocle is plain glass; means to be Provost*
- **The idea:** a peacock in black. He has decided he is important, and dresses for the office he
  hasn't got yet.
- **Body:** M1 · a slim, perfectly cut coat with a violet-lined half-cape, an immaculate high
  collar, a silver chain at the waistcoat.
- **Face:** long and fine-boned, violet eyes, long lashes, a faintly amused mouth. Skin 2.
- **Hair:** blue-black with a violet sheen, a sculpted swept-back wave.
- **Mark and signature:** the painted band drawn razor-sharp; the plain-glass monocle on a silver
  cord.
- **Bearing:** posed, one hand on his hip, always where the light is best.

**Corin** · watchful, cunning · *seen, not heard, and manages not to be seen either; passes rumours on changed*
- **The idea:** the man you forget you saw. Everything about him is designed to slide off the eye,
  except his eyes, which are striking once you notice them.
- **Body:** M2 · a plain dark cloak, a plain coat, no ornament, soft-soled shoes.
- **Face:** narrow, regular and handsome in a way that doesn't stick, very dark eyes with
  unusually long lashes. Skin 7.
- **Hair:** black, short and neat with a side parting; nothing to remember.
- **Mark and signature:** the thinnest painted band in the house, barely a line; a pocketbook he
  writes in without looking.
- **Bearing:** stands where nobody looks: by a pillar, behind a group, at the edge of the light.

**Anselm** · pious, kind · *means to take orders when the year is done; the only Corvane anyone tells the truth to*
- **The idea:** the confessor. Big, soft-spoken and safe, which is a heavy thing to be in a house
  of spies.
- **Body:** M3 · a long plain robe like a cassock, a biretta, broad shoulders under it.
- **Face:** round, kind dark brown eyes, a gentle mouth, a calm brow. Skin 5.
- **Hair:** dark brown, short and tidy under the biretta.
- **Mark and signature:** a soft, narrow painted band; a breviary on a cord at his belt.
- **Bearing:** head bowed toward whoever's talking; he listens with his whole body.

### Aurel: rich and beautiful. Gold-ochre, gold, embroidery, gold leaf

**Sabine** · proud, cunning · *the gold half-mask, never once removed; would rather be stared at than overlooked*
- **The idea:** a gilded statue that looks back. She has turned what she hides into the thing
  everyone looks at.
- **Body:** F2 · a tall-collared ivory and gold gown under a gold-ochre cape, everything sharp at
  the shoulder.
- **Face:** angular, amber eyes, an arched brow on the bare side, a slight, knowing smile. Skin 1.
- **Hair:** (kept) wine red, long and straight, swept over to the masked side, a few pieces
  standing up at the crown.
- **Mark and signature:** (kept) the gold half-mask over the left of her face, gold leaf taken as
  far as it goes; a garnet drop earring.
- **Bearing:** faces the room full on, never turns her masked side away.

**Seraphine** · charming, ambitious · *her grandmother's circlet; delightful to everyone; keeps a list of who was delightful back*
- **The idea:** the gracious queen-in-waiting. Warm in public and keeping score.
- **Body:** F2 · a full gown with slashed sleeves showing gold silk, an embroidered bodice, a long
  train of over-robe.
- **Face:** oval, soft hazel eyes, a generous smile, dimples. Skin 4.
- **Hair:** gold, an updo crowned by the circlet, ringlets framing her face.
- **Mark and signature:** gold leaf along her lids; her grandmother's circlet; gold hoop earrings;
  a little gilt-edged notebook (the list).
- **Bearing:** gracious, wide gestures, a hand on your arm.

**Zelie** · cheerful, reckless · *laughs loudest in the hall, bets on everything; her family's money is new and she won't apologise for it*
- **The idea:** new money and proud of it. Too much gold on purpose, and the best time anyone's
  having.
- **Body:** F4 · a gold-trimmed tabard over a shirt with full sleeves, trousers, gold buttons on
  everything.
- **Face:** round, a huge laugh, bright dark eyes. Skin 6.
- **Hair:** black, big natural curls to the shoulder, a gold cord wound through them.
- **Mark and signature:** gold flecks thrown across her cheeks like spilt coin; stacked hoop
  earrings; dice at her belt.
- **Bearing:** laughing with her head back, arms flung out.

**Leopold** · proud, cruel · *has never carried his own bag; finds others' misfortunes interesting and their fortunes insulting*
- **The idea:** a bored young lord. Handsome, idle and quietly vicious.
- **Body:** M3 · a long embroidered coat, lace at the throat and cuffs, a gold-laced tricorn, a
  cane he doesn't need.
- **Face:** square, a cleft chin, heavy-lidded pale blue eyes (bored, not old), a sneer at rest.
  Skin 3.
- **Hair:** blond, long on top and short at the back, under the tricorn.
- **Mark and signature:** a single gold line drawn along each cheekbone; rings; the cane.
- **Bearing:** looks down at people, weight on the cane.

**Florian** · charming, kind · *too good-natured for his house and too well-liked for it to matter; lends money he'll never see again*
- **The idea:** the golden boy with an open hand.
- **Body:** M2 · a short tunic, the collar open, a gold sash worn loose, sleeves rolled.
- **Face:** oval, warm hazel eyes, a ready smile, a light dusting of freckles. Skin 4.
- **Hair:** honey, soft tousled waves to his ears.
- **Mark and signature:** a fleck of gold at the corner of his mouth; a gold stud earring; the
  purse he lends from.
- **Bearing:** easy, open, turned toward you.

### Pell: merchant and sea blood. Sea teal, copper, toggles, a copper ring

**Ondine** · watchful, honest · *a harbour pilot's daughter; reads people the way her mother reads water*
- **The idea:** a calm sea. Unhurried and level-eyed, with depth under it.
- **Body:** F3 · a long sea coat with wooden toggles, a teal-lined hood down, a skirt over sea
  boots.
- **Face:** long, calm dark eyes, full lips, an even gaze. Skin 7.
- **Hair:** teal, a long fishtail plait over one shoulder.
- **Mark and signature:** a copper coin worn in her left ear; a brass pilot's whistle on a cord.
- **Bearing:** still, watching, rocking slightly as if on a deck.

**Liesel** · ambitious, cunning · *keeps a real ledger of favours owed, with interest; the chin scar from a customs roof*
- **The idea:** a young banker with a knife-edge mind.
- **Body:** F2 · a short fitted coat with copper buttons, trousers, a ledger strapped at her hip.
- **Face:** heart-shaped, sharp blue eyes, a quick smile, a clean small scar on her chin. Skin 1.
- **Hair:** strawberry blonde, a sharp angled bob, shorter at the back.
- **Mark and signature:** a small copper ring high on her left ear; half spectacles; the ledger.
- **Bearing:** quick and precise; she writes as you talk.

**Rafe** · reckless, cheerful · *went to sea at twelve and came back loud; climbs anything, says anything*
- **The idea:** a sailor ashore. Sun, salt and swagger.
- **Body:** M2 · a short tar-stained sea jacket open over a striped shirt, sleeves shoved up, bare
  forearms, a sailor's knife.
- **Face:** angular, a broad grin, sea-green eyes, sun-browned. Skin 2.
- **Hair:** copper, shoulder length, the top half tied up in a knot.
- **Mark and signature:** a thick copper hoop in his left ear; a knotted rope bracelet.
- **Bearing:** a wide stance, as if the floor might move.

**Ivo** · bookish, honest · *a toll-keeper's son; counts everything and cheats at nothing; holds the stakes*
- **The idea:** the honest scales. Neat, careful, trusted by everyone.
- **Body:** M1 · a tidy robe, a keyring and a small purse at his belt, everything buttoned.
- **Face:** round, steady brown eyes behind round spectacles, a serious, kind mouth. Skin 6.
- **Hair:** black, short tight curls, neatly kept.
- **Mark and signature:** a plain copper ring in his left ear; a pocket counting board.
- **Bearing:** neat and upright; checks things twice.

**Thaddeus** · pious, brooding · *hair went white the night his ship went down; rings the bell for the drowned*
- **The idea:** the one the sea gave back. A young face under white hair, and the stillness of
  someone who shouldn't be alive.
- **Body:** M3 · a heavy sea cloak over a dark coat.
- **Face:** broad, dark solemn eyes, a full mouth, a strong brow. Skin 7.
- **Hair:** (kept) snow white, short twists; the only white head outside Ashgrave.
- **Mark and signature:** the green-gone copper ring he wore the night the ship sank; a bell cord
  wound round his wrist.
- **Bearing:** heavy and slow; he stops at windows that face the sea.

### Rook: bandits made lords. Rust, iron, leather, a rook feather

**Jessamy** · kind, timid · *too soft for Rook; feeds the crows on the wall and names every one*
- **The idea:** kept as she is. A soft girl in a hard house.
- **Body:** F1 · the rust cape over a plain shirt and grey robe.
- **Face:** round, soft grey-blue eyes, freckles across her nose, a small mouth. Skin 0.
- **Hair:** (kept) honey blonde, a straight bob with a blunt fringe.
- **Mark and signature:** the rook feather tucked behind her ear; crumbs in her pocket for the
  crows.
- **Bearing:** soft and apologetic; she startles.

**Tamsin** · cheerful, cunning · *nothing given, so she takes: apples, pens, glances, secrets*
- **The idea:** a magpie. A cheerful little thief everyone forgives.
- **Body:** F4 · a short leather-trimmed tunic over trousers, more pockets than anyone needs.
- **Face:** heart-shaped, a sly grin, quick hazel eyes, a turned-up nose. Skin 3.
- **Hair:** auburn, a messy short shag.
- **Mark and signature:** the rook feather pinned at her collar; an apple (not hers) in her hand.
- **Bearing:** light on her feet, hands never quite still.

**Amarante** · proud, watchful · *her mother married into Rook from across the sea and was never forgiven; waiting for the next insult*
- **The idea:** an exiled princess. Foreign, composed and braced.
- **Body:** F3 · a half-cape over a long skirt, her mother's patterned shawl worn across the
  shoulders, gold at her wrists.
- **Face:** long, high cheekbones, dark watchful eyes, a firm mouth. Skin 5.
- **Hair:** mahogany, a sleek low chignon.
- **Mark and signature:** the rook feather pinned through her chignon; a drop earring.
- **Bearing:** very straight, chin level, eyes on the room.

**Ulric** · brooding, cruel · *had the pox as a child and has been paying the world back since; he ends fights, slowly*
- **The idea:** a hard man who looks it. Handsome in a cold, closed way.
- **Body:** M3 · a sleeveless leather jerkin, leather bracers, a heavy belt.
- **Face:** broad, a hard jaw, pale grey eyes, faint pox marks along one cheekbone. Skin 2.
- **Hair:** brown, shaved close all over.
- **Mark and signature:** the rook feather stuck through his belt; scarred knuckles.
- **Bearing:** shoulders forward, unhurried; he waits for you to move first.

**Osric** · reckless, proud · *held a gate alone at fourteen and has been trying to live up to it since; can't refuse a challenge*
- **The idea:** a young hero living up to his own story.
- **Body:** M2 · a long rust-lined coat, a broad belt with a knife, boots built for standing in
  gateways.
- **Face:** square, bright dark eyes, a proud mouth, the scar across his cheek. Skin 6.
- **Hair:** black, braided back along the scalp into a tail.
- **Mark and signature:** the rook feather tied into the end of his braid; the battered gate key
  on a thong.
- **Bearing:** chest out, chin up.

---

## 7. Staff

Everyone who works for the Academy goes masked. The masks stay, and become the strongest
silhouettes in the game.

| Who | Body | Mask | Signature |
|---|---|---|---|
| **The Provost** | tall, robed to the floor | gilded porcelain, serene | A chain of office; a black staff; always lit from above |
| **The Master-at-Arms** | broad, short coat | porcelain master's mask | A sword belt; padded fencing jacket |
| **Master Orrin** (lore) | average, scholar's robe | porcelain master's mask | Grey hair; an armful of scrolls |
| **Mistress Sallow** (guile) | slight, close robe | porcelain master's mask | Black gloves; a ring of keys |
| **The Dancing Master** (grace) | tall, slender | porcelain master's mask | A long cane for keeping time; pale hair |
| **The Warden** (nerve) | heavy, long coat | porcelain master's mask | A lantern; a heavy cudgel |
| **Proctors** | coats and capes | blank dark mask, no features | A lantern at night; a short staff; all alike |
| **Proctor Vane** (library) | slight, robe | blank dark mask | Grey hair in a tail; spectacles over the mask |

The masters' masks share one mesh with different painted details. The proctors' mask is blank, so
you can't tell one proctor from another, and that sameness is deliberate.

---

## 8. The player

The player is built from the same kit:
- a choice of build (two for each gender),
- 6 heads,
- 10 hair styles,
- 8 skin tones,
- the hair colours,
- the garment.

The house is decided by the story, which sets lining, trim, metal and the house mark (section 3).
In Ashgrave or Thornwick, the mark replaces the player's chosen hair colour with the house's
range. Faces for the player use a
small set of painted faces matched to the heads. The camera is mostly behind the player, so the
garment's back and the hair matter more than the face.

---

## 9. Skeleton and animation

**Skeleton.** One standard humanoid skeleton shared by everyone:
- hips, spine (3 bones), neck, head;
- shoulders, upper and lower arms, hands (one bone per hand, no fingers);
- upper and lower legs, feet, toes.

No finger bones: hands are posed in the mesh, open or in a loose fist.

**Clips.** Today's procedural poses map onto clips, which three.js blends by weight in the same way
our code blends poses now. Priority A is needed before characters can go into the game at all.

| Priority | Clips |
|---|---|
| **A** | idle (3 variants: still, restless, arms folded), walk, brisk walk, run, sit (bench), sit and eat, sit and write (desk), stand and talk (2 gesture loops), turn on the spot |
| **B** | lean on a wall, hands behind back, read standing, pray (kneel), kneel, watch (hand to chin), cheer, aghast, shock, mourn, cold (arms wrapped) |
| **C** | spar stance and lunge, struggle (two-person, paired), stab, fall, lie dead, lie asleep, get up from bench, sit down onto bench, knock at a door, sneak walk, carry a lantern |

Each student has a bearing (section 6). Bearing picks their idle variant, walk speed and posture
offset, so a crowd doesn't move in unison.

---

## 10. Environment

### Rule

**Layouts stay in code. Visuals are swapped.** Every room keeps today's floor plan, collision,
seats, doors and walking routes. New meshes are placed where today's code-built shapes are.
That way movement, stealth, sight lines and seating keep working through the change.

### Architecture kit

Built on a grid to match today's room sizes (to be measured in the trial):

- **Walls:** plain bay, bay with lancet window, bay with stained glass, bay with door, corner, end.
- **Cloister:** arch bay, pillar, vaulted ceiling section, low parapet.
- **Roof and ceiling:** beam set, vault, timber roof section.
- **Floors:** flagstone tile set, timber boards, rug.
- **Doors:** arched oak door (opens), iron-banded cellar door, dorm room door.
- **Exterior:** tower, gatehouse, buttress, stair, chapel front, bell turret.

### Props by place

| Place | Props |
|---|---|
| **The Cloister Quad** | the well, statue on plinth, braziers, stone benches, bare trees, fountain, gate, bell, gravestones, crows |
| **The Great Hall** | long tables, benches, the high table and its chairs, candelabra, hanging banners for all eight houses, hearth, plates, cups, bread, tureens |
| **The Schoolroom** | desks with benches, the master's lectern, blackboard, globe, shelves of slates |
| **The Library** | tall bookshelves (several fills), reading tables, ladders, reading lamps, map chest |
| **The Undercroft** | casks, crates, tomb niches, a sarcophagus, iron candle stands, chains |
| **The dormitory** | beds with curtains, trunks, washstands, dorm room doors, the plank bridge |
| **Your room** | bed, desk, chair, wardrobe, window seat, candle |
| **Everywhere** | candles, sconces, lanterns, books, letters, a knife, a body bag |

### Light

The look depends on lighting as much as on the models:
- warm candle pools indoors;
- cold moonlight and fog outside at night;
- grey daylight through windows.

Flat-shaded facets need a strong key light to read, so every room gets one clear main light
direction rather than even fill.

---

## 11. 2D art

- **Portraits:** all redrawn at the end, from the finished 3D characters, so they match the new
  designs. Keep the current framing and the house-colour backgrounds.
- **Plates (event paintings), crests and logo:** kept. The plates are already painterly scenes,
  and they can stay as they are unless the new character designs clash with what they show.
- **Face textures:** new, designed from section 6 (section 5).

---

## 12. Making an asset

### Pipeline

1. **Concept sheet.** One image per part or character: front and side, A-pose, flat even light,
   plain grey background. Colours come from the palette. Made with an image model from the
   template below, then checked against this page.
2. **Generate in Meshy.** Use image-to-3D from the concept sheet, in its low-poly or faceted
   mode if there is one. Try 2–4 times and keep the best.
3. **Clean up** (scripted where possible):
   - reduce to budget;
   - fix holes;
   - check the scale and origin;
   - delete the base or ground plane if one was made.
4. **Palettise.** Map each face of the mesh to a palette slot, keyed by its generated colour.
   This replaces Meshy's texture with the shared palette, so the part can be recoloured.
5. **Rig.** Fit the part to the shared skeleton and weight it. Accessories are parented to a bone.
6. **Check** it against the list below, in the game, in the hall at supper, on a phone.
7. **Export** a `.glb` file into `art/models/` with its recipe entry.

### Concept prompt template (characters)

> Full-body character concept, front and side views, A-pose, for a low-poly faceted 3D game.
> An attractive, youthful {age}-year-old {woman/man} student at a gothic academy, {build}. Wearing {garment} in black
> academy cloth with {lining colour} lining and {metal} fittings, {house detail}. {Hair colour and
> style}. {House mark}. {Signature}. Simple flat planes, clean facets, flat colour with soft gradients, no fine
> texture, no text, plain grey background, even flat light, neutral expression, mouth closed.

### What fails an asset

- The silhouette reads as anyone else's at hall distance.
- The person looks older than about twenty, or plain rather than good-looking.
- The hairstyle is too close to another student's.
- It's over the triangle budget, or has hidden faces inside the mesh.
- Cloth or hair clips through the body in any priority A clip.
- Colour outside the palette, or lighting baked into the colour.
- A face that isn't symmetric where it should be, or eyes that aren't level.
- Anything modern: zips, trainers, modern glasses frames.

---

## 13. The trial

Before any bulk work, build:

- **Bodies:** two: F2 in a gown and M2 in a coat.
- **Heads:** three.
- **Hair:** three styles: long, crop and tail.
- **Accessory:** Lucan's eye patch.
- **Hall props:** a long table, a bench, a candelabrum and a banner.
- **Walls:** three hall wall pieces.

Odile and Lucan also test two of the house marks: the Corvane painted band under a mask, and the
Morrow red-dipped hair.

Then assemble **Odile** and **Lucan**, and set them in the hall at supper alongside the current
crowd.

**Questions it answers:**

1. Does Meshy's low-poly output look deliberately faceted, or melted after reduction?
2. Do separately generated heads, hair and bodies fit together without visible seams?
3. Can palettisation be done mostly by script?
4. Does the shared skeleton deform the garments acceptably when sitting and walking?
5. Frame rate and load time on the user's phone, compared with today.
6. Do painted faces hold up in a conversation close-up?
7. How many generations does one finished part take? This sets the budget for the full kit.

**Go-ahead decision:** if 1–4 pass and 5 is no worse than today, carry on with the full kit, house
by house.

---

## 14. Open questions

- The Meshy plan and its licence terms: commercial use and private assets.
- The generation budget for the trial and for the full kit.
- Which image model makes the concept sheets. We have OpenAI access; anything else needs a key.
- Whether today's room dimensions should change while the architecture is being redone. That's
  only worth doing if the rooms are also being redesigned, because collision, seats and routes
  would all need re-checking.
