import type { EvidenceDef } from '../src/engine/types.ts';

const e = (id: string, name: string, short: string, desc: string, extra: Partial<EvidenceDef> = {}): EvidenceDef =>
  ({ id, name, short, desc, kind: 'evidence', ...extra });
const p = (id: string, name: string, short: string, desc: string, extra: Partial<EvidenceDef> = {}): EvidenceDef =>
  ({ id, name, short, desc, kind: 'profile', icon: `profile_${id.replace(/^p_/, '')}`, ...extra });

export const EVIDENCE: Record<string, EvidenceDef> = Object.fromEntries([
  // ---------- Case 1 ----------
  e('teacup', "The Colonel's Teacup", 'Full, stone cold, with a skin on top.',
    "Poured but never touched. Full to the brim and stone cold, with a skin across the top. Whatever happened, it happened before the Colonel took a single sip."),
  e('teapot', 'Teapot in its Cosy', 'Still warm at a quarter past nine.',
    "Mrs. Crumpet's big brown teapot in a knitted cosy. Inspector Basset says it was still warm when he arrived at 9:15. \"My cosies keep a pot hot for two hours, dearie.\""),
  e('gas_key', 'Gas Tap Key', 'Gas off at the main tap from 8 pm.',
    "Mrs. Crumpet turns the tea room's gas off at the main tap at 8 o'clock every night, after closing. The only key hangs on the chain round her neck."),
  e('scene_sketch', 'Crime Scene Sketch', "Basset's drawing of the tea room at 9:15.",
    "Inspector Basset's sketch of the tea room exactly as he found it at a quarter past nine. Tap Examine to look closely.", { doc: 'sketch_c1' }),
  e('medal', 'The Golden Bobbin', "The Colonel's medal. Found in Pip's cap.",
    "The Order of the Golden Bobbin, the Colonel's medal for bravery. He always wore it. Inspector Basset found it tucked inside Pip's cap."),
  e('pip_cap', "Pip's Cap", 'Hung on the cupboard door all evening.',
    "Pip's old flat cap. He says he hung it on the coal cupboard's door handle when he went to sleep, at a quarter to eight, and didn't touch it again."),
  e('daily_stitch_1', 'The Daily Stitch (evening)', '"Thick Fluff tonight!"',
    'The evening edition of The Daily Stitch, from Pip\'s bundle. Weather: "THICK FLUFF TONIGHT! Visibility nil after 8 o\'clock. Lamplighters advise staying indoors."'),
  e('grey_fur_1', 'Tuft of Grey Fur', 'Found on the pantry roof hatch.',
    'A tuft of coarse grey fur, snagged on the frame of the pantry roof hatch. Inspector Basset says it\'s "probably a rat." Tiggle isn\'t so sure.'),
  e('mender_1', "Mender's Report: Colonel Ruffleton", 'Stilled between 8:15 and 8:45.',
    "Dr. Wadding's report. Tap Examine to read it.", { doc: 'mender_1' }),

  // ---------- Case 2 ----------
  e('programme', 'Gala Programme', 'The running order of the gala.',
    "The Museum of Curiosities gala programme. Tap Examine to read it.", { doc: 'programme' }),
  e('plinth', 'Weight-Alarm Plinth', 'Rings if the weight on it changes.',
    "The jewel's plinth has a bell that rings if the weight on it changes by more than a feather. Mr. Quill armed it at six o'clock with his key."),
  e('shards', 'Glass and Lead Shot', 'Found under the plinth. Not ruby!',
    "Red glass splinters and tiny lead pellets that Tiggle found under the plinth. Rubies don't shatter like glass. And why would a jewel be full of lead?"),
  e('spring_boots', "Marvello's Spring Boots", '"Max bounce: one foot."',
    "From Marvello's trunk. The label reads: \"Cogwell's Bounce-o-Matic: novelty springs for parlour amusement. Max bounce: one foot.\""),
  e('cabinet', 'The Vanishing Cabinet', 'Back panel latched from OUTSIDE.',
    "Marvello's trick cabinet. The front is padlocked for the act; the secret back panel is the magician's only way out. It was latched shut from the outside."),
  e('gallery_keys', 'Gallery Keys', "Only two keys: Tortle's and Quill's.",
    "Two keys lock the Curiosities Gallery: Professor Tortle's (still in his pocket) and Mr. Quill's. The gallery was found locked after the blackout."),
  e('valve_key', 'Gas Valve Room Key', "Only Mr. Quill has one.",
    "The museum's gas mains are in a locked room. The only key belongs to Mr. Quill. He says the gas \"failed all on its own\"."),
  e('gloves', "Quill's Gloves", 'A splinter of red glass in the seam.',
    "Mr. Quill's ink-stained grey gloves, from the cloakroom. Caught in a seam: a splinter of red glass."),
  e('mender_2', "Mender's Report: Prof. Tortle", 'Stilled at about 9:05.',
    "Dr. Wadding's report. Tap Examine to read it.", { doc: 'mender_2' }),
  e('notebook', "Tortle's Notebook Page", 'Torn in half. "Could it be A—"',
    "Half a page from Professor Tortle's notebook, found in his office: \"Exhibit 47 bears the Thimbleton mark — a heart, on the left arm. Could it be A—\" The rest is torn away."),
  e('grey_fur_2', 'Another Tuft of Grey Fur', 'On the gallery skylight.', 
    "Coarse grey fur caught on the frame of the gallery skylight. Just like the tuft from the tea-room hatch.", { icon: 'grey_fur_1' }),
  e('exhibit_47', 'Exhibit 47', 'A sad old patchwork rabbit.',
    "\"Exhibit 47: Antique rabbit. Maker unknown. Donated anonymously, ten years ago.\" A patchwork rabbit in a glass case. Tiggle thinks she looks sad."),
  p('p_marvello', 'The Great Marvello', 'Magician. Accused. A fox.', 'A stage magician. Everyone edges away from him because he is a fox. Accused of being Spring-Heeled Jack.'),
  p('p_tortle', 'Professor Tortle', 'The curator. Found Still.', "Curator of the Museum of Curiosities and Brother's puzzle-society friend. He wanted to tell Brother something about the old Workshop."),
  p('p_quill', 'Corvin Quill', 'Assistant curator. Precise.', 'The assistant curator. A raven with inky gloves who says "precisely" a lot.'),
  p('p_loftwick', 'Lady Loftwick', 'The museum patron. Posh.', 'A very grand poodle who pays for the museum. She knows quality when she hears it.'),

  // ---------- Case 3 ----------
  e('cylinder', "Tock's Cylinder No. 22", 'Labelled "NIGHT". Plays the argument.',
    "The wax cylinder from Tock's phonograph, labelled NIGHT. It plays Big Bean's chimes, the factory whistle, Mr. Cogwell shouting \"Nell! What are you—\", a crash, and Nell's threat."),
  e('timetable', 'Factory Timetable', 'The whistle blows once a day, at 6.',
    "Painted on the factory wall: \"The whistle sounds ONCE daily, at 6 o'clock, to end the shift. By order, A. Cogwell.\""),
  e('cat_hair', 'Black Hair in the Wax', "Pressed into the cylinder's edge.",
    "A single black hair, pressed into the soft wax near the edge of the cylinder, just where you'd hold it to change it."),
  e('note_nell', 'Note to Nell', '"Meet me at ten. — A.C." Typed.',
    "The note that brought Nell to the factory: \"Meet me on the factory floor at ten. About the strike. — A.C.\" It's typed, and every letter e is chipped."),
  e('typewriter', 'Office Typewriter', "Its 'e' key is chipped.",
    "The typewriter in Mr. Cogwell's office. The 'e' key is chipped, so every e it types has a little gap. Only Mr. Cogwell and Miss Pinch use it."),
  e('safe', "Cogwell's Safe", 'Opened with the combination, not forced.',
    "Mr. Cogwell's safe. Opened with the combination (0-4-2, his Stitching Day), not forced. The last page of the Workshop Ledger has been cut out."),
  e('ledger', 'The Workshop Ledger', "Agatha's records. Last page missing.",
    "The final volume of the Grand Workshop's ledger, listing every toy Agatha Thimbleton made. Tap Examine to read it.", { doc: 'ledger' }),
  e('diary', "Cogwell's Diary", '"He was the clerk that night."',
    "Mr. Cogwell's diary, open on his desk: \"Must speak to Fraggle about No. 1000. He was the clerk that night. He KNOWS.\""),
  e('letter_w', 'Letter Signed "W."', '"…your sister shall wake."',
    "Found in Miss Pinch's locked drawer: \"Bring me the page, and your sister shall wake. — W.\""),
  e('order_book', 'Factory Order Book', 'Recent orders. Tap Examine.',
    "The factory's order book, hidden behind the clock face. Tap Examine to read the recent orders.", { doc: 'order_book' }),
  e('mender_3', "Mender's Report: A. Cogwell", 'Stilled at 10 pm. Heart-locket taken.',
    "Dr. Wadding's report. Tap Examine to read it.", { doc: 'mender_3', icon: 'mender_1' }),
  p('p_cogwell', 'Augustus Cogwell', 'Industrialist. Tin. Found Still.', 'A tin clockwork tycoon who wants to make hearts in his factory. Found Still in his office, his heart-locket gone.'),
  p('p_nell', 'Nell Nettle', 'Union leader. Accused.', "A rag doll who leads the factory strike. She threatened Mr. Cogwell in front of everyone. Accused of Stilling him."),
  p('p_pinch', 'Velvet Pinch', "Cogwell's secretary. A cat.", 'A cool, precise black cat. She says she went home at seven, as always.'),
  p('p_tock', 'Tock', 'The Clockwork Constable.', "Cogwell's mechanical policeman. No heart: it can only play back what it heard. CLICK. WHIRR."),

  // ---------- Case 4 ----------
  e('real_pin', "Brother's Smiley Pin", 'The one I made. I took it.',
    "The smiley pin I made for Brother when I was little. The smile is lopsided, and I scratched \"T.T.\" on the back. I tore it off his coat last night. I've had it in my pocket ever since."),
  e('scene_pin', 'Smiley Pin (from the scene)', "Found in Mrs. Crumpet's paw.",
    "A smiley pin found in Mrs. Crumpet's paw at the Workshop ruins. It has a perfect, even smile. Nothing is scratched on the back."),
  e('mender_4', "Mender's Report: Martha Crumpet", 'Stilled at 5:30 am.',
    "Dr. Wadding's report. Tap Examine to read it.", { doc: 'mender_4', icon: 'mender_1' }),
  e('anon_note', 'Anonymous Note', '"The Advocate has done something terrible…"',
    "Pushed under the door of Scotland Yarn before dawn: \"The Advocate has done something terrible at the old Workshop.\" No signature."),
  e('spare_hanger', 'The Empty Hanger', "Brother's spare suit is missing.",
    "Brother has two suits: the one he wears, and a spare. The spare suit and its red tie are missing from the wardrobe. Only an empty hanger is left."),
  e('spare_suit', 'The Spare Suit', 'Found in the river. White fluff and grey fur.',
    "Brother's spare navy suit and red tie, found by Pip in the reeds of the Seams. Caught in the cloth: little curls of white fluff, and coarse grey fur."),
  e('fibre_report', 'Scotland Yarn Fibre Report', 'Imitation fleece. And WOLF fur.',
    "Scotland Yarn's fibre room report. Tap Examine to read it.", { doc: 'fibre_report' }),
  e('cipher', "Agatha's Secret Message", '"A heart kept warm never sleeps forever."',
    "The line in Mrs. Crumpet's recipe book, in Agatha's handwriting, decoded with the thimble's 3: \"A HEART KEPT WARM NEVER SLEEPS FOREVER.\""),
  e('music_box', "Wadding's Music Box", 'Plays "Pop Goes the Weasel".',
    "A little music box on Dr. Wadding's surgery desk. When Tiggle opened it, it played \"Pop Goes the Weasel\". The same tune as Spring-Heeled Jack."),
  e('hearthbox', 'The Hearthbox', "Wadding's locked warming cabinet.",
    "A tall iron cabinet in Dr. Wadding's surgery, with a little stove underneath to keep it warm. Locked. \"For medicines, little lamb.\""),
  e('photograph', 'An Old Photograph', 'Two sisters: Martha and Agatha.',
    "A faded photograph from behind the tea-room counter: two young bears… no, a teddy bear and a patchwork rabbit, arm in arm. On the back: \"Martha & Agatha Thimbleton. Sisters.\""),
  e('donation', 'Exhibit 47 Donation Letter', 'Signed with a single "W."',
    "From the museum files: the letter that came with Exhibit 47, ten years ago. \"Please accept this antique rabbit for your collection. She should be kept somewhere safe, and looked at. — W.\" The same hand as Miss Pinch's letter."),
  p('p_gerald', 'Gerald Longfellow', 'Lamplighter. A giraffe.', "Lights the lamps on Buttonhole Lane and Pudding Lane. Very tall. Not very good at seeing."),

  // ---------- Profiles ----------
  p('p_friggle', 'Friggle Fraggle', 'Gentleman Advocate. My brother!', 'The politest Advocate at the Old Bobbin. Loves tea, puzzles and patterns. Wears the pin I made him every single day.'),
  p('p_tiggle', 'Tiggle Taggle', 'Clerk of the Scrapbook. Me!', "That's me! Clerk of the Scrapbook. Fluffier than average."),
  p('p_pip', 'Pip Squeakly', 'Newsmouse. Accused.', 'Sells The Daily Stitch on Buttonhole Lane. Sleeps in the tea room\'s coal cupboard. Accused of Stilling the Colonel.'),
  p('p_colonel', 'Colonel Ruffleton', 'The victim. Found Still.', 'A retired walrus colonel. Took tea at the Crumpet & Kettle every evening. Found Still in the corner booth.'),
  p('p_crumpet', 'Mrs. Crumpet', 'Our landlady. Runs the tea room.', 'Runs the Crumpet & Kettle downstairs and lets us the rooms upstairs. Makes the best sticky buns in Londown. Always wears a silver thimble.'),
  p('p_basset', 'Inspector Basset', 'Scotland Yarn.', 'A gloomy basset hound from Scotland Yarn. Follows his nose. Arrested Pip.'),
  p('p_wadding', 'Dr. Wadding', 'The police Mender.', 'A kind, fluffy sheep. The police Mender: he examines the Stilled and writes the reports. Calls everyone "little lamb."'),
  p('p_montague', 'Montague Plumage', "The Colonel's nephew. A peacock.", "The Colonel's nephew. A very vain peacock with an enormous iridescent blue-green tail. Says he saw everything."),
  p('p_percival', 'Sir Percival', 'Crown Prosecutor. Prickly.', 'Sir Percival Pricklesworth, QC. A hedgehog in a wig. "A Pricklesworth never loses."'),
  p('p_hootleby', 'Judge Hootleby', 'The Judge. Sleepy.', 'His Honour Judge Ozias Hootleby. A kindly old owl who sometimes nods off.'),
].map(x => [x.id, x]));

/** Document pages for evidence with doc: rendered as paper in the Scrapbook. */
export const DOCS: Record<string, { title: string; body: string; picture?: string }> = {
  mender_4: {
    title: "MENDER'S REPORT — Mrs. M. Crumpet",
    body: `Examined at 6:30 am, the Workshop ruins, Pudding Lane.

Condition: STILL. Heart removed.

Time of Stilling: about 5:30 am.

Method: the seam beneath the left arm was unpicked, the heart removed, and the seam sewn shut again with a neat, skilled stitch.

Also missing: a silver thimble, always worn on her right paw.

Heart: missing. By now, I fear, quite cold.

— A. Wadding, Police Mender`,
  },
  fibre_report: {
    title: 'SCOTLAND YARN — Fibre Room Report',
    body: `Samples: white fluff and grey fur from the spare suit (Seams);
grey fur from the tea-room hatch (Case of the Cold Teacup);
grey fur from the museum skylight (Case of the Spring-Heeled Phantom).

WHITE FLUFF: not wool. Not from any sheep.
Cogwell's Patent Imitation Fleece, as sold for costumes.

GREY FUR: all three samples match one another.
Coarse. Canine? No: too long, too grey.
LUPINE. That is to say: WOLF.

— B. Basset, Inspector (assisted by T. Taggle)`,
  },
  ledger: {
    title: 'THE GRAND WORKSHOP LEDGER — Final Volume',
    body: `No. 412  Col. R. Ruffleton — walrus, red coat. Heart by A.T.

No. 588  Prof. T. Tortle — tortoise, tweed. Heart by A.T.

No. 731  Heart-locket for A. Cogwell (clockwork). Heart by A.T.

No. 902  Satin — white cat. Heart by A.T.

… (many more) …

No. 999  —

[The last page has been cut out with a sharp blade.]`,
  },
  order_book: {
    title: "COGWELL'S MANUFACTORY — Order Book",
    body: `Oct 3   Imitation Fleece, 40 yards. White, curly.
        Buyer: Dr. A. Wadding.

Oct 9   Bounce-o-Matic Mk II heavy-duty springs, one pair.
        (30-foot bounce.) Paid in cash. No name given.

Oct 9   Music-box movement, one.
        Tune: "Pop Goes the Weasel". Paid in cash. No name given.

Oct 14  Novelty springs, Bounce-o-Matic (1-foot), one pair.
        Buyer: R. Foxley ("The Great Marvello").`,
  },
  mender_3: {
    title: "MENDER'S REPORT — A. Cogwell",
    body: `Examined at 11:30 pm, Cogwell's Manufactory.

Condition: STILL. Heart-locket removed.

Time of Stilling: about 10:00 pm.

Method: the chest hatch was opened with the small key from his own watch chain, and the heart-locket taken. No force used.

Heart-locket: missing.

— A. Wadding, Police Mender`,
  },
  programme: {
    title: 'THE LONDOWN MUSEUM OF CURIOSITIES — GALA',
    body: `8:00  Welcome, by Professor T. Tortle, Curator

8:15  The Great Marvello: Magic Through the Ages
      (until 8:45, in the Grand Hall)

8:30  The Curiosities Gallery closes to guests

9:00  Unveiling of the Heart of Londown
      (the lights will be dimmed for effect)

9:05  A Surprise!

9:30  Dancing`,
  },
  mender_2: {
    title: "MENDER'S REPORT — Prof. T. Tortle",
    body: `Examined at 9:20 pm, the Curiosities Gallery.

Condition: STILL. Heart removed.

Time of Stilling: about 9:05 pm, during the blackout.

Method: the seam beneath the left foreleg was unpicked, the heart removed, and the seam sewn shut again with a neat, skilled stitch.

Heart: missing. Not found at the scene.

— A. Wadding, Police Mender`,
  },
  mender_1: {
    title: "MENDER'S REPORT — Col. R. Ruffleton",
    body: `Examined at 9:40 pm, the Crumpet & Kettle.

Condition: STILL. Heart removed.

Time of Stilling: between 8:15 and 8:45 pm.

Method: the seam beneath the left flipper was unpicked, the heart removed, and the seam sewn shut again, crudely, in blue thread.

Note: one loose fibre caught in the stitches. Blue-green, iridescent, shimmering. Not from the Colonel's own coat.

Heart: missing. Not found at the scene.

— A. Wadding, Police Mender`,
  },
  sketch_c1: { title: 'Crime Scene Sketch — Insp. B. Basset', body: 'As found at 9:15 pm. Curtains drawn. Lamps out. Candle out. Colonel in the corner booth.', picture: 'sketch_c1' },
};
