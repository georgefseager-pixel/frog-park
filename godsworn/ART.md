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

The painted portraits already lean this way: faceted cloth, painted faces. The 3D models should
look like those portraits in three dimensions.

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

Swapping tiles is nearly free and gives the close-ups life. The current face library
(`art/faces`) is the reference for who each person is (eye shape, brow, jaw) but not for style.
Each student gets a new face painted to match their portrait, and the portraits are redrawn to
the same rules (section 11).

---

## 6. The cast

Personalities, names, houses and roles stay as they are in `js/roster.js`. What changes is how
they look. Every student here is young and attractive (pillar 5), every hairstyle in this
table is different (pillar 6), and every student wears their house mark (section 3). Each line gives the build and garment, head and hair, the signature that makes their
silhouette, and a note on how they stand or move (for the idle and walk variants in section 9).

### Halloran: slate blue, worn gold, the Halloran knot

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Maren** | F2 · robe, skirt | oval · copper braids wound into a crown | Halloran knot neat at her throat; visible darned patches on the cuffs; a sewing roll on her belt | Upright, hands busy |
| **Hester** | F3 · jerkin, trousers | square · dark brown undercut, swept back | Halloran knot round one wrist; bare scarred forearms; scar through one eyebrow; a farrier's apron worn as a sash | Planted feet, arms folded |
| **Tobias** | M1 · tunic, trousers | round · ginger curly mop under the cap | An oversized patched cap, his brother's, with the Halloran knot tied round the band | Bouncing, can't stand still |
| **Gareth** | M3 · coat, trousers | broad · black short crop with a short fringe; strong clean jaw | Coat buttoned to the throat over a tight Halloran knot; big hands | Still, slow to turn |
| **Wystan** | M1 · robe, trousers | narrow · sandy floppy side-parted fringe over his spectacles | Round spectacles; an armful of ledgers; his Halloran knot tied to his satchel strap | Hunched, clutching books |

### Ashgrave: ash grey, silver, fur collars, pale hair

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Isolde** | F2 · gown, skirt | long · platinum, straight to the waist, centre parting | A black mourning veil from her brow to her shoulders | Rigid, hands clasped |
| **Dagny** | F3 · coat, trousers | angular · flaxen high ponytail, shaved sides | A long scar across her face; grey fur collar; a garrison belt | Weight forward, ready |
| **Ilse** | F1 · robe, skirt | heart · ash chin-length wisps escaping her coif | A white coif; a prayer cord at her wrist; a shawl too big for her | Small, shoulders in |
| **Alaric** | M2 · cloak, trousers | angular · white-blond slicked back from a widow's peak | A long cloak clasped with the heir's silver chain | Chin up, hands behind his back |
| **Magnus** | M3 · robe, trousers | square · steel-grey textured crop with a quiff | Grey at seventeen; a fur-collared house robe | Stands a pace behind others |

### Morrow: blood red, gold, frogging, red-dipped hair

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Vesna** | F2 · gown, skirt | heart · crimson big loose waves over one shoulder | Blood-dipped all the way: the whole head dyed red; a split lip; a drop earring | Hip-shot, smiling |
| **Nerys** | F2 · robe, skirt | oval · black long and straight, red-dipped ends, two thin braids framing her face | A string of memorial tokens at her belt; a candle stub in hand | Head bowed, watching sideways |
| **Lucan** | M2 · jerkin, trousers | angular · dark blond spiky, pushed up and back, red at the tips | Eye patch; duelling glove on one hand; sword hanger | Loose, restless, too close |
| **Severin** | M1 · cloak, trousers | long · black straight curtains to his shoulders, a hand's width of red at the ends | A long black cloak, hood often up at night; pale | Drifts, never hurries |
| **Emeric** | M2 · halfcape, trousers | oval · mahogany wavy side parting, collar length, bright red ends | A half-cape over one shoulder; a stud earring; a knife he doesn't show | Open hands, easy stance |

### Thornwick: wood green, bronze, hoods, green hair

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Briony** | F4 · tunic, skirt | round · mint-green twin plaits, with the bow | A hair bow; a flowerpot or sprig in hand; soil on her cuffs | Leans in to people |
| **Fenna** | F1 · cloak, trousers | narrow · moss-green choppy bob, long fringe, under the hood | A deep green hood always up; her face half in shadow | Edges of rooms |
| **Katell** | F3 · jerkin, trousers | square · lime-green messy high bun, loose strands | A forester's leather bracers; long legs; mud on her boots | Restless, light on her feet |
| **Kester** | M2 · coat, trousers | oval · emerald-green loose curls under the hat | A soft felt hat with a feather; a deck of cards | Lounging, against walls |
| **Silas** | M3 · robe, trousers | long · forest-green long hair in a low tail at the nape | A herb satchel; hands always folded | Utterly still |

### Corvane: violet, silver, high necks, the painted mask

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Odile** | F2 · gown, skirt | oval · raven long and straight, blunt fringe | A black velvet domino mask over the painted band; violet gloves | Graceful, head tilted |
| **Yvaine** | F1 · robe, skirt | heart · lavender pixie cut, side-swept fringe | A smudged painted band behind pince-nez on a chain; ink-stained fingers | Book held to her chest |
| **Dorian** | M1 · halfcape, trousers | long · blue-black swept-back wave with a violet sheen | A razor-sharp painted band; a plain-glass monocle; perfect collar | Posing, one hand on hip |
| **Corin** | M2 · cloak, trousers | narrow · black short neat side parting | A thin painted band, and otherwise the plainest coat in the year | Unremarkable on purpose |
| **Anselm** | M3 · robe, trousers | round · dark brown short and tidy under the biretta | A biretta; a soft, narrow painted band; a breviary on a cord | Gentle, bowed head |

### Aurel: gold-ochre, gold, embroidery, gold leaf

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Sabine** | F2 · gown, skirt | angular · wine-dark long, swept over to the masked side | A gold half-mask over the left of her face (gold leaf taken as far as it goes); a drop earring | Faces the room full on |
| **Seraphine** | F2 · gown, skirt | oval · gold updo, ringlets framing her face | Her grandmother's circlet; gold leaf on her lids; hoop earrings; slashed gold sleeves | Gracious, gestures wide |
| **Zelie** | F4 · tabard, trousers | round · black big natural curls, shoulder length | Gold flecks scattered across her cheeks; a gold-trimmed tabard; hoop earrings; dice at her belt | Laughing, head back |
| **Leopold** | M3 · coat, trousers | square · blond long on top, short at the back, under the tricorn | A gold-laced tricorn; a single gold line along each cheekbone; rings; a cane | Looking down at people |
| **Florian** | M2 · tunic, trousers | oval · honey soft tousled waves to his ears | A fleck of gold at the corner of his mouth; a stud earring; an open collar; a purse he lends from | Easy, warm |

### Pell: sea teal, copper, toggles, a copper ring

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Ondine** | F3 · tunic, skirt | long · teal long fishtail plait | Hair the colour of deep water; a copper coin in her left ear; a sea coat with toggles | Calm, watching |
| **Liesel** | F2 · coat, trousers | heart · strawberry sharp angled bob | Half spectacles; a small copper ring high on her left ear; a ledger; a scar on her chin | Quick, precise |
| **Rafe** | M2 · jerkin, trousers | angular · copper shoulder length, top half tied in a knot | A thick copper hoop in his left ear; tar-stained sea jacket; bare forearms | Swagger, wide stance |
| **Ivo** | M1 · robe, trousers | round · black short tight curls | Round spectacles; a plain copper ring in his left ear; a counting board; keys at his belt | Neat, careful |
| **Thaddeus** | M3 · cloak, trousers | broad · snow-white short twists | White hair at seventeen; a green-gone copper ring in his left ear, the one he wore the night the ship sank; a drowned sailor's bell cord at his wrist | Heavy, slow |

### Rook: rust, iron, leather, a rook feather

| Who | Build / garment | Head / hair | Signature | Bearing |
|---|---|---|---|---|
| **Jessamy** | F1 · robe, skirt | round · blond curly chin-length bob | The rook feather tucked in her hair; crumbs in her pocket for the crows | Soft, apologetic |
| **Tamsin** | F4 · tunic, trousers | heart · auburn messy short shag | The rook feather pinned at her collar; pockets everywhere; an apple in hand | Light, sly grin |
| **Amarante** | F3 · halfcape, skirt | long · mahogany sleek low chignon | The rook feather pinned through her chignon; drop earring; a foreign-cut shawl from her mother | Very straight, guarded |
| **Ulric** | M3 · jerkin, trousers | broad · brown shaved close all over | The rook feather stuck through his belt; faint pox marks on one cheekbone; leather bracers | Shoulders forward |
| **Osric** | M2 · coat, trousers | square · black braided back along the scalp into a tail | The rook feather tied into the end of his braid; a scar across his cheek; a battered gate-key on a thong | Chest out, chin up |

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

- **Portraits:** repainted for the new designs, starting from a render of the finished 3D
  character so they match. Keep the current framing, the house-colour backgrounds, and the
  faceted-cloth painting style.
- **Plates (event paintings), crests and logo:** kept. The plates are already painterly scenes,
  and they can stay as they are unless the new character designs clash with what they show.
- **Face textures:** new, matched to each portrait (section 5).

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
