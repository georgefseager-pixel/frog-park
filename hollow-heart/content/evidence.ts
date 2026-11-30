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
