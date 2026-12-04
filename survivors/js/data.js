'use strict';
// All the tunable numbers live here: weapons, passives, characters, enemies and the wave schedule.

// ---------- Weapons ----------
// base: level 1 stats. levels[i]: what you gain going to level i+2 (added to the stat).
// area / speed are multipliers (1 = normal, so area: 0.2 means +20%); duration is in seconds.
const WEAPONS = {
  bolt: {
    name: 'Button Blaster', icon: '🔘', desc: 'Pings spare sewing buttons at the nearest frog.',
    base: { damage: 10, cooldown: 1.1, amount: 1, area: 1, speed: 1, pierce: 1, duration: 1.6, knockback: 1 },
    levels: [{ amount: 1 }, { cooldown: -0.2 }, { amount: 1 }, { damage: 10 }, { amount: 1 }, { pierce: 1 }, { damage: 10 }],
  },
  knife: {
    name: 'Carrot Darts', icon: '🥕', desc: 'Flings carrots the way Rae is hopping.',
    base: { damage: 7, cooldown: 0.9, amount: 1, area: 1, speed: 1, pierce: 1, duration: 1, knockback: 0.5 },
    levels: [{ amount: 1 }, { amount: 1, damage: 5 }, { amount: 1 }, { pierce: 1 }, { amount: 1 }, { amount: 1, damage: 5 }, { pierce: 1 }],
  },
  slash: {
    name: 'Pillow Fight', icon: '🛏️', desc: 'A big fluffy pillow whump to the side. Feathers everywhere.',
    base: { damage: 12, cooldown: 1.35, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 1 },
    levels: [{ amount: 1 }, { damage: 5 }, { damage: 5, area: 0.1 }, { damage: 5 }, { damage: 5, area: 0.1 }, { damage: 5 }, { damage: 5 }],
  },
  orbit: {
    name: 'Pom-Pom Parade', icon: '🧶', desc: 'Fluffy pom-poms bounce in circles around Rae.',
    base: { damage: 10, cooldown: 3, amount: 1, area: 1, speed: 1, pierce: 999, duration: 3, knockback: 1.5 },
    levels: [{ amount: 1 }, { speed: 0.3, area: 0.25 }, { duration: 0.5, damage: 10 }, { amount: 1 }, { speed: 0.3, area: 0.25 }, { duration: 0.5, damage: 10 }, { amount: 1 }],
  },
  aura: {
    name: 'Cuddle Zone', icon: '💗', desc: 'Too much love. Frogs that come close get squished, over and over.',
    base: { damage: 5, cooldown: 0.75, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 0.35 },
    levels: [{ area: 0.2 }, { damage: 2 }, { cooldown: -0.1, damage: 1 }, { area: 0.2 }, { damage: 2 }, { area: 0.2 }, { damage: 3 }],
  },
  axe: {
    name: 'Paper Planes', icon: '✈️', desc: 'Folds paper planes and loops them high over the crowd.',
    base: { damage: 20, cooldown: 2.2, amount: 1, area: 1, speed: 1, pierce: 3, duration: 3, knockback: 1 },
    levels: [{ amount: 1 }, { damage: 20 }, { pierce: 2 }, { amount: 1 }, { damage: 20 }, { pierce: 2 }, { damage: 20 }],
  },
  storm: {
    name: 'Wishing Stars', icon: '🌟', desc: 'Sleepy little stars drop out of the sky onto random frogs.',
    base: { damage: 15, cooldown: 2.6, amount: 2, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 0 },
    levels: [{ amount: 1 }, { area: 0.25, damage: 10 }, { amount: 1 }, { area: 0.25, damage: 10 }, { amount: 1 }, { area: 0.25, damage: 10 }, { amount: 1 }],
  },
  plaster: { // Dr Willow's: plasters that stick to a frog and keep stinging
    name: 'Sticking Plasters', icon: '🩹', desc: 'Slaps sticking plasters on frogs. They sting, and keep on stinging.',
    base: { damage: 4, cooldown: 1.2, amount: 1, area: 1, speed: 1, pierce: 1, duration: 3, knockback: 0.3 },
    levels: [{ amount: 1 }, { damage: 3 }, { duration: 1 }, { amount: 1 }, { damage: 3 }, { cooldown: -0.2, amount: 1 }, { damage: 4 }],
  },
  wool: { // Flopsy's: a ball of wool that bounces from frog to frog, unravelling as it goes
    name: 'Ball of Wool', icon: '🧶', desc: 'A ball of wool that bounces from frog to frog, trailing yarn.',
    base: { damage: 9, cooldown: 1.6, amount: 1, area: 1, speed: 1, pierce: 3, duration: 1, knockback: 0.5 },
    levels: [{ pierce: 1 }, { damage: 4 }, { amount: 1 }, { pierce: 2 }, { damage: 5 }, { cooldown: -0.3 }, { amount: 1, pierce: 1 }],
  },
  pool: {
    name: 'Bubble Bath', icon: '🫧', desc: 'Lobs bubble bath. Frogs hate bath time.',
    base: { damage: 8, cooldown: 3.8, amount: 1, area: 1, speed: 1, pierce: 999, duration: 2.5, knockback: 0 },
    levels: [{ amount: 1, area: 0.2 }, { damage: 5, duration: 0.5 }, { amount: 1, area: 0.2 }, { damage: 5, duration: 0.3 }, { amount: 1, area: 0.2 }, { damage: 5, duration: 0.3 }, { damage: 5 }],
  },
};
for (const id in WEAPONS) { WEAPONS[id].id = id; WEAPONS[id].max = WEAPONS[id].levels.length + 1; }

// ---------- Passive items ----------
const PASSIVES = {
  might:    { name: 'Grumpy Face',    icon: '😤', max: 5, per: { might: 0.1 },     desc: '+10% damage' },
  armor:    { name: 'Patches',        icon: '🧵', max: 5, per: { armor: 1 },       desc: 'Take 1 less damage per hit' },
  maxhp:    { name: 'Extra Stuffing', icon: '🧸', max: 5, per: { maxHp: 20 },      desc: '+20 max health' },
  regen:    { name: 'Cup of Cocoa',   icon: '☕', max: 5, per: { recovery: 0.3 },  desc: 'Heal 0.3 health per second' },
  haste:    { name: 'Sugar Rush',     icon: '🍭', max: 5, per: { cooldown: -0.08 }, desc: 'Weapons fire 8% more often' },
  reach:    { name: 'Long Ears',      icon: '🐰', max: 5, per: { area: 0.1 },      desc: '+10% weapon area' },
  swift:    { name: 'Bunny Hop',      icon: '🐇', max: 5, per: { speed: 0.1 },     desc: '+10% move speed' },
  linger:   { name: 'Bedtime Story',  icon: '📚', max: 5, per: { duration: 0.15 }, desc: 'Weapon effects last 15% longer' },
  multi:    { name: 'Double Trouble', icon: '✌️', max: 2, per: { amount: 1 },      desc: '+1 projectile for every weapon' },
  magnet:   { name: 'Fridge Magnet',  icon: '🧲', max: 5, per: { magnet: 0.4 },    desc: '+40% pickup range' },
  wisdom:   { name: 'Gold Star',      icon: '⭐', max: 5, per: { growth: 0.1 },    desc: '+10% experience' },
};
for (const id in PASSIVES) PASSIVES[id].id = id;

const MAX_WEAPONS = 6, MAX_PASSIVES = 6;

// ---------- Rae Rabbit ----------
// Pixel art from PixelLab: art/rae.png is a grid of 84x84 cells, one row per direction
// (in RAE.dirs order), column 0 = standing still, columns 1-8 = the walk cycle.
const RAE = {
  cell: 84, walkFrames: 8, walkFps: 10,
  dirs: ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'],
  scale: 0.8,   // world units per sprite pixel (she's about 50 units tall)
  liftY: 6,     // draw the sprite this far up so her feet sit on the player's position
};

// Starting kits: Rae picks one weapon to start the run with, each with a small perk.
// The two heroes. bonus adds to the base stats (100 health, speed 1, ...); r = hit radius;
// scale = world units per sprite pixel. yells = what pops up over their head now and then.
const CHARACTERS = {
  rae: { name: 'Rae', r: 14, scale: 0.8, liftY: 6, bonus: {}, yells: ['RAE!'], yellEvery: [35, 60], pitch: 1,
    blurb: 'A sturdy, steady bunny. Very loud.' },
  willow: { name: 'Willow', r: 11, scale: 0.7, liftY: 5, bonus: { maxHp: -20, speed: 0.12 }, pitch: 1.3,
    yells: ["I'M A DOCTOR!", 'PAGING DR WILLOW!', "DOCTOR'S ORDERS!", 'SAY AHH!'], yellEvery: [25, 40],
    yellHeal: 0.12,                  // every yell heals 12% of her max health
    checkup: { below: 0.35, every: 20 }, // and she yells right away when badly hurt (at most every 20s)
    blurb: 'Smaller, quicker and more fragile (80 health, +12% speed). Every yell patches her up a bit.' },
  flopsy: { name: 'Flopsy', r: 9, scale: 0.6, liftY: 4, bonus: { maxHp: -30, magnet: 0.3 }, pitch: 1.65,
    yells: ['THIS FLOPSY!'], yellEvery: [20, 32],
    yellBlast: { r: 130, kb: 2.2 },   // her yell is so loud it knocks frogs flying
    crowd: { n: 9, r: 70, every: 14 }, // and she yells right away when frogs crowd in (at most every 14s)
    iframes: 0.9,                      // she flops over when hit, so it takes frogs a moment to find her again
    blurb: 'The smallest bunny: 70 health and a tiny hitbox, with long ears that grab gems from further away. Her yell knocks frogs flying, and she yells when they crowd her.' },
};

// Rae's outfits (picked on the title screen). Each sheet has the same layout as RAE above.
// weapon = the starting weapon that suits the outfit; bonus = a small stat perk (same keys as passives).
const COSTUMES = [
  // ---- Rae
  { id: 'firstaid', name: 'First-Aid Rae', short: 'First Aid', src: 'art/rae.png',
    look: 'Her trusty black tee with a little red cross.', weapon: 'aura', bonus: { recovery: 0.4, area: 0.1 }, perk: 'Slowly heals, +10% area.' },
  { id: 'dress', name: 'Party Rae', short: 'Party', src: 'art/rae_dress.png',
    look: 'A pink polka-dot party dress.', weapon: 'bolt', bonus: { cooldown: -0.1 }, perk: 'Weapons fire 10% faster.' },
  { id: 'bare', name: 'Just Rae', short: 'Just Rae', src: 'art/rae_bare.png',
    look: 'No clothes. Just fluff.', weapon: 'knife', bonus: { speed: 0.15 }, perk: '15% faster on her feet.' },
  { id: 'suit', name: 'Boss Rae', short: 'Boss', src: 'art/rae_suit.png',
    look: "A smart blue suit and red tie, just like Friggle Fraggle's.", weapon: 'axe', bonus: { growth: 0.15 }, perk: '+15% experience.' },
  { id: 'clown', name: 'Clown Rae', short: 'Clown', src: 'art/rae_clown.png',
    look: 'White face paint, a red nose and big pom-pom buttons.', weapon: 'orbit', bonus: { duration: 0.2 }, perk: 'Weapon effects last 20% longer.' },
  { id: 'pjs', name: 'Sleepy Rae', short: 'Sleepy', src: 'art/rae_pjs.png',
    look: 'Starry pyjamas and a floppy nightcap.', weapon: 'slash', bonus: { armor: 1, maxHp: 20 }, perk: '+1 armor, +20 health.' },
  { id: 'fairy', name: 'Fairy Rae', short: 'Fairy', src: 'art/rae_fairy.png',
    look: 'Sparkly wings and a frilly tutu.', weapon: 'storm', bonus: { might: 0.1 }, perk: '+10% damage.' },
  { id: 'frog', name: 'Froggy Rae', short: 'Froggy', src: 'art/rae_frog.png',
    look: 'A frog onesie, to blend in with the enemy. It does not work.', weapon: 'pool', bonus: { magnet: 0.4 }, perk: '+40% pickup range (long frog tongue).' },
  // ---- Willow
  { id: 'w_doctor', char: 'willow', name: 'Dr Willow', short: 'Doctor', src: 'art/willow.png',
    look: "A crisp white lab coat. She's a doctor, she'll have you know.", weapon: 'plaster', bonus: { recovery: 0.2 }, perk: 'Heals 0.2/s.' },
  { id: 'w_bare', char: 'willow', name: 'Just Willow', short: 'Fluffy', src: 'art/willow_bare.png',
    look: 'No clothes. Just grey fleece.', weapon: 'aura', bonus: { area: 0.15 }, perk: '+15% area.' },
  { id: 'w_teacher', char: 'willow', name: 'Miss Willow', short: 'Teacher', src: 'art/willow_teacher.png',
    look: 'Cardigan, glasses and a pile of marking.', weapon: 'axe', bonus: { growth: 0.2 }, perk: '+20% experience.' },
  { id: 'w_garden', char: 'willow', name: 'Gardener Willow', short: 'Gardener', src: 'art/willow_garden.png',
    look: 'Dungarees, a floppy sun hat and wellies.', weapon: 'knife', bonus: { magnet: 0.3 }, perk: '+30% pickup range.' },
  { id: 'w_astro', char: 'willow', name: 'Astronaut Willow', short: 'Astronaut', src: 'art/willow_astro.png',
    look: 'A puffy white space suit and a bubble helmet.', weapon: 'storm', bonus: { cooldown: -0.08 }, perk: 'Weapons fire 8% faster.' },
  { id: 'w_chef', char: 'willow', name: 'Chef Willow', short: 'Chef', src: 'art/willow_chef.png',
    look: "A tall chef's hat, a white jacket and a wooden spoon.", weapon: 'orbit', bonus: { maxHp: 25 }, perk: '+25 health (she tastes everything).' },
  { id: 'w_detective', char: 'willow', name: 'Detective Willow', short: 'Detective', src: 'art/willow_detective.png',
    look: 'A deerstalker, a tweed cape and a magnifying glass.', weapon: 'bolt', bonus: { might: 0.1 }, perk: '+10% damage (she finds the weak spots).' },
  { id: 'w_hero', char: 'willow', name: 'Super Willow', short: 'Superhero', src: 'art/willow_hero.png',
    look: 'A purple suit with a gold star, a red cape and a mask.', weapon: 'slash', bonus: { armor: 1 }, perk: '+1 armor.' },
  // ---- Flopsy Flora
  { id: 'f_dress', char: 'flopsy', name: 'Flopsy Flora', short: 'Crochet', src: 'art/flopsy.png',
    look: 'Her handmade crochet dress: pink top, frilly blue skirt.', weapon: 'wool', bonus: { duration: 0.15 }, perk: 'Effects last 15% longer.' },
  { id: 'f_bare', char: 'flopsy', name: 'Just Flopsy', short: 'Fluffy', src: 'art/flopsy_bare.png',
    look: 'No clothes. Just fluff and flowery feet.', weapon: 'knife', bonus: { speed: 0.12 }, perk: '12% faster movement.' },
  { id: 'f_straw', char: 'flopsy', name: 'Strawberry Flopsy', short: 'Strawberry', src: 'art/flopsy_straw.png',
    look: 'A round strawberry dress and a leafy bonnet.', weapon: 'bolt', bonus: { maxHp: 20 }, perk: '+20 health.' },
  { id: 'f_bee', char: 'flopsy', name: 'Bumble Flopsy', short: 'Bee', src: 'art/flopsy_bee.png',
    look: 'A fuzzy stripy bee suit, wings and bobbly antennae.', weapon: 'orbit', bonus: { cooldown: -0.1 }, perk: 'Weapons fire 10% faster.' },
  { id: 'f_rain', char: 'flopsy', name: 'Puddle Flopsy', short: 'Rainy Day', src: 'art/flopsy_rain.png',
    look: "A yellow raincoat, sou'wester and red wellies.", weapon: 'pool', bonus: { area: 0.15 }, perk: '+15% area.' },
  { id: 'f_princess', char: 'flopsy', name: 'Princess Flopsy', short: 'Princess', src: 'art/flopsy_princess.png',
    look: 'A puffy pink ball gown and a tiny golden tiara.', weapon: 'storm', bonus: { might: 0.1 }, perk: '+10% damage.' },
  { id: 'f_pirate', char: 'flopsy', name: 'Pirate Flopsy', short: 'Pirate', src: 'art/flopsy_pirate.png',
    look: 'A stripy top, a red bandana and an eyepatch.', weapon: 'axe', bonus: { growth: 0.15 }, perk: '+15% experience (treasure!).' },
  { id: 'f_winter', char: 'flopsy', name: 'Snowy Flopsy', short: 'Winter', src: 'art/flopsy_winter.png',
    look: 'A chunky jumper, a bobble hat, a long scarf and mittens.', weapon: 'aura', bonus: { armor: 1 }, perk: '+1 armor (very well padded).' },
].filter(c => !c.soon); // soon = art not made yet
for (const c of COSTUMES) c.char = c.char || 'rae';

// ---------- Enemies: the frogs ----------
// hp scales up over time (see Enemies.spawn). xp = value of the gem dropped.
// art: PixelLab sprite sheet, one row of cells: column 0 standing, then the move frames (facing
// right; mirrored in code when moving left), played forwards then backwards. footY = the pixel row of the feet in a cell,
// scale = world units per sprite pixel. Enemies without art use the placeholder `shape`.
const ENEMIES = {
  tiggle:   { name: 'Tiggle Taggle',    hp: 8,  speed: 50, dmg: 6,  r: 11, xp: 1, color: '#8fcf4a', shape: 'blob',
              art: { src: 'art/tiggle.png', frames: 8, fps: 12, scale: 0.75, top: 11, footY: 58, hop: true } },
  frighead: { name: 'Frighead',         hp: 5,  speed: 88, dmg: 4,  r: 10, xp: 1, color: '#8fcf4a', shape: 'bat', wobble: true, float: true,
              art: { src: 'art/frighead.png', frames: 0, scale: 0.6 } },
  fraggle:  { name: 'Fraggle Friggle',  hp: 18, speed: 60, dmg: 8,  r: 13, xp: 2, color: '#4a4a4a', shape: 'skull',
              art: { src: 'art/fraggle.png', frames: 8, fps: 10, scale: 0.6, top: 13, footY: 75 } },
  tilly:    { name: 'Tilly Tealbottom', hp: 55, speed: 38, dmg: 12, r: 18, xp: 3, color: '#4cc3d6', shape: 'brute', kb: 0.5, sleepy: true,
              art: { src: 'art/tilly.png', frames: 8, fps: 7, scale: 0.85, top: 12, footY: 72 } },
  fig:       { name: 'Fig',               hp: 30, speed: 80, dmg: 10, r: 12, xp: 2, color: '#e2463f', shape: 'wisp', rainbow: true,
               art: { src: 'art/fig.png', frames: 8, fps: 14, scale: 0.6, top: 12, footY: 72 } },
  princess:  { name: 'Princess',          hp: 45, speed: 56, dmg: 10, r: 14, xp: 3, color: '#ff7fbf', shape: 'blob',
               art: { src: 'art/princess.png', frames: 8, fps: 10, scale: 0.65, top: 15, footY: 78 } },
  mermiggle: { name: 'Mermiggle Mermaggle', hp: 28, speed: 48, dmg: 8, r: 14, xp: 3, color: '#8fdc4a', shape: 'blob',
               spit: { range: 330, keep: 175, every: 2.6, speed: 170, dmg: 7, kind: 'water' },
               art: { src: 'art/mermiggle.png', frames: 8, fps: 9, scale: 0.65, top: 12, footY: 68 } },
  chriggle:  { name: 'Chriggle Chraggle', hp: 22, speed: 52, dmg: 8,  r: 13, xp: 2, color: '#1f6f6a', shape: 'blob',
               art: { src: 'art/chriggle.png', frames: 8, fps: 10, scale: 0.62, top: 13, footY: 74 } },
  // The elite: every minute from 2:00, drops a treasure chest
  cino:      { name: 'Cino',              hp: 400, speed: 52, dmg: 18, r: 28, xp: 40, color: '#c98a4b', shape: 'brute', kb: 0.15, elite: true,
               art: { src: 'art/cino.png', frames: 8, fps: 8, scale: 1.0, top: 13, footY: 71 } },
  // Bosses (5:00, 10:00, 14:00): walk at you, wind up (flashing), then charge, plus a trick each
  rhubarb:    { name: 'Rhubarb',        hp: 3000, speed: 64, dmg: 28, r: 40, xp: 150, color: '#e0457b', shape: 'boss', kb: 0, boss: 'march',
                art: { src: 'art/rhubarb.png', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 112 } },
  peppermint: { name: 'Peppermint',     hp: 4000, speed: 56, dmg: 28, r: 40, xp: 150, color: '#b8743a', shape: 'boss', kb: 0, boss: 'throw',
                spit: { range: 520, every: 2.4, speed: 190, dmg: 12, kind: 'mint', fan: 5 },
                art: { src: 'art/peppermint.png', frames: 8, fps: 8, scale: 0.95, top: 18, footY: 105 } },
  friggle:    { name: 'Friggle Fraggle', hp: 5500, speed: 60, dmg: 32, r: 42, xp: 200, color: '#6f9a5a', shape: 'boss', kb: 0, boss: 'summon',
                art: { src: 'art/friggle.png', frames: 8, fps: 8, scale: 1.0, top: 20, footY: 109 } },
};
for (const id in ENEMIES) ENEMIES[id].id = id;

// ---------- Wave schedule ----------
// From time t (seconds): which enemies spawn (weighted), how many per second, and the minimum on screen.
const WAVES = [
  { t: 0,   types: { tiggle: 1 },                                   rate: 0.7, min: 10 },
  { t: 30,  types: { tiggle: 3, frighead: 1 },                      rate: 1.2, min: 18 },
  { t: 60,  types: { tiggle: 2, frighead: 2 },                      rate: 1.8, min: 30 },
  { t: 120, types: { tiggle: 2, frighead: 1, fraggle: 2 },          rate: 3.0, min: 50 },
  { t: 180, types: { fraggle: 3, frighead: 2, tilly: 1 },           rate: 3.6, min: 70 },
  { t: 240, types: { fraggle: 2, tilly: 1, fig: 1 },                rate: 4.2, min: 90 },
  { t: 300, types: { tilly: 2, fig: 2, frighead: 2, mermiggle: 1 }, rate: 5.0, min: 110 },
  { t: 420, types: { fig: 2, tilly: 2, princess: 2, mermiggle: 1 }, rate: 6.0, min: 140 },
  { t: 540, types: { fig: 3, princess: 3, tilly: 2, mermiggle: 1 }, rate: 7.0, min: 170 },
  { t: 660, types: { fig: 3, princess: 3, tilly: 3, fraggle: 2, mermiggle: 1 }, rate: 8.0, min: 200 },
  { t: 780, types: { fig: 4, princess: 4, tilly: 3, mermiggle: 2 }, rate: 9.5, min: 240 },
]

// One-off events: swarms fly straight across the screen, rings close in around you,
// elites and bosses drop treasure chests.
const EVENTS = [];
for (let t = 120; t < 900; t += 60) if (t % 300) EVENTS.push({ t, type: 'elite', enemy: 'cino' });
for (let t = 75; t < 900; t += 150) EVENTS.push({ t, type: 'swarm', enemy: t < 400 ? 'frighead' : 'fig', count: 30 + Math.floor(t / 15) });
for (let t = 150; t < 900; t += 150) EVENTS.push({ t, type: 'ring', enemy: 'chriggle', count: 32 + Math.floor(t / 20) }); // carol singers close in
EVENTS.push({ t: 300, type: 'boss', enemy: 'rhubarb' }, { t: 600, type: 'boss', enemy: 'peppermint' }, { t: 840, type: 'boss', enemy: 'friggle' });
EVENTS.sort((a, b) => a.t - b.t);

const WIN_TIME = 900;      // survive 15 minutes
const MAX_ENEMIES = 420;   // keeps phones happy

// Experience needed to go from `level` to level+1
function xpForLevel(level) {
  if (level < 20) return 5 + (level - 1) * 10;
  if (level < 40) return 195 + (level - 20) * 13;
  return 455 + (level - 40) * 22;
}

// Turns a level's stat changes into readable text
const STAT_TEXT = {
  damage: v => `+${v} damage`, cooldown: v => `${v}s cooldown`, amount: v => `+${v} projectile${v > 1 ? 's' : ''}`,
  area: v => `+${Math.round(v * 100)}% area`, speed: v => `+${Math.round(v * 100)}% speed`, pierce: v => `passes through +${v} enem${v > 1 ? 'ies' : 'y'}`,
  duration: v => `+${v}s duration`, knockback: v => `+${Math.round(v * 100)}% knockback`,
};
function describeLevel(delta) {
  return Object.keys(delta).map(k => STAT_TEXT[k](delta[k])).join(', ');
}

// ---------- Progression ----------
// Toy evolutions: a toy at max level + its partner passive, then a treasure chest from 5:00 on.
// add: extra weapon stats on top of max level. The other fields switch on special behaviour in weapons.js.
const EVO_AFTER = 300;
const EVOS = {
  bolt:    { name: 'Button Storm',     with: 'multi',  desc: 'Buttons burst out in every direction, nonstop.', add: { damage: 10, amount: 4, pierce: 2 }, ring: true },
  knife:   { name: 'Carrot Stampede',  with: 'swift',  desc: 'Carrots fly forwards and backwards, through everything.', add: { damage: 10, amount: 2, pierce: 4 }, back: true },
  slash:   { name: 'Duvet Day',        with: 'linger', desc: 'A giant duvet whump on both sides. Frogs it hits nod off.', add: { damage: 20, area: 0.4, amount: 1 }, sleep: 2.5 },
  orbit:   { name: 'Pom-Pom Carnival', with: 'haste',  desc: 'Pom-poms that never stop parading.', add: { damage: 15, amount: 2, area: 0.3 }, forever: true },
  aura:    { name: 'Group Hug',        with: 'maxhp',  desc: 'A huge hug. Every squish gives you a little health back.', add: { damage: 6, area: 0.5 }, lifesteal: 0.1 },
  axe:     { name: 'Jumbo Jets',       with: 'reach',  desc: 'Enormous paper jets that plough through crowds.', add: { damage: 30, amount: 1, pierce: 10, area: 0.6 } },
  storm:   { name: 'Shooting Stars',   with: 'wisdom', desc: 'A whole shower of wishing stars.', add: { damage: 15, amount: 4, area: 0.3, cooldown: -0.8 } },
  pool:    { name: 'Hot Tub',          with: 'regen',  desc: 'Bubbly hot tubs. Stand in one to heal.', add: { damage: 8, area: 0.5, duration: 1.5 }, heal: 4 },
  plaster: { name: 'Plaster Cast',     with: 'armor',  desc: 'Frogs get wrapped up in plaster and can\'t move.', add: { damage: 4, amount: 2, duration: 1 }, freeze: true },
  wool:    { name: "Cat's Cradle",     with: 'magnet', desc: 'Yarn that bounces on and on, tangling every frog it touches.', add: { damage: 8, amount: 1, pierce: 6 }, tangle: 2 },
};
for (const id in EVOS) EVOS[id].id = id;

// Toys that join the level-up pool only once their bunny is unlocked
const WEAPON_UNLOCK = { plaster: 'w_doctor', wool: 'f_dress' };

// The Sewing Box: permanent upgrades bought with shiny buttons. Rank n costs cost * n.
const UPGRADES = [
  { id: 'maxHp',    name: 'Extra Stuffing', icon: '🧸', max: 5, cost: 40,  per: { maxHp: 10 },      desc: '+10 max health' },
  { id: 'might',    name: 'Grumpy Face',    icon: '😤', max: 5, cost: 60,  per: { might: 0.05 },    desc: '+5% damage' },
  { id: 'armor',    name: 'Patches',        icon: '🧵', max: 3, cost: 120, per: { armor: 1 },       desc: 'Take 1 less damage per hit' },
  { id: 'recovery', name: 'Cup of Cocoa',   icon: '☕', max: 5, cost: 50,  per: { recovery: 0.1 },  desc: 'Heal 0.1 health per second' },
  { id: 'cooldown', name: 'Sugar Rush',     icon: '🍭', max: 4, cost: 90,  per: { cooldown: -0.025 }, desc: 'Weapons fire 2.5% more often' },
  { id: 'area',     name: 'Long Ears',      icon: '🐰', max: 4, cost: 60,  per: { area: 0.05 },     desc: '+5% weapon area' },
  { id: 'speed',    name: 'Bunny Hop',      icon: '🐇', max: 4, cost: 50,  per: { speed: 0.04 },    desc: '+4% move speed' },
  { id: 'duration', name: 'Bedtime Story',  icon: '📚', max: 3, cost: 70,  per: { duration: 0.08 }, desc: 'Weapon effects last 8% longer' },
  { id: 'magnet',   name: 'Fridge Magnet',  icon: '🧲', max: 4, cost: 40,  per: { magnet: 0.15 },   desc: '+15% pickup range' },
  { id: 'growth',   name: 'Gold Star',      icon: '⭐', max: 5, cost: 70,  per: { growth: 0.04 },   desc: '+4% experience' },
  { id: 'greed',    name: 'Piggy Bank',     icon: '🐷', max: 5, cost: 50,  per: { greed: 0.1 },     desc: '+10% shiny buttons' },
  { id: 'luck',     name: 'Lucky Clover',   icon: '🍀', max: 3, cost: 80,  per: { luck: 0.1 },      desc: 'More 4-card level-ups and 3-prize chests' },
  { id: 'reroll',   name: 'Shake the Box',  icon: '🎲', max: 3, cost: 100, per: { reroll: 1 },      desc: '+1 re-roll of the level-up cards each run' },
  { id: 'revive',   name: 'Second Wind',    icon: '💖', max: 1, cost: 600, per: { revive: 1 },      desc: 'Once a run, pop back up at half health' },
  { id: 'amount',   name: 'Double Trouble', icon: '✌️', max: 1, cost: 900, per: { amount: 1 },      desc: '+1 projectile for every weapon' },
];

// How each outfit is earned (st = lifetime stats, see save.js). Outfits without a rule start unlocked.
const UNLOCKS = {
  suit:        ['Beat Rhubarb, the 5:00 boss.',                 st => st.beat.rhubarb],
  clown:       ['Make 2,500 frogs vanish (all runs together).', st => st.kills >= 2500],
  pjs:         ['Play 5 runs.',                                  st => st.runs >= 5],
  fairy:       ['Get Wishing Stars to max level.',               st => st.maxed.storm],
  frog:        ['Survive all 15 minutes.',                       st => st.winsAny >= 1],
  w_doctor:    ['Survive 5 minutes with any bunny.',             st => st.bestTime >= 300],
  w_bare:      ['Play 3 runs as Willow.',                        st => (st.runsAs.willow || 0) >= 3],
  w_teacher:   ['Reach level 30 as Willow.',                     st => (st.bestLevel.willow || 0) >= 30],
  w_garden:    ['Open 15 treasure chests (all runs together).',  st => st.chests >= 15],
  w_astro:     ['Evolve any toy.',                               st => Object.keys(st.evolved).length >= 1],
  w_chef:      ['Pick up 20 healing hearts (all runs together).', st => st.hearts >= 20],
  w_detective: ['Beat Peppermint, the 10:00 boss.',              st => st.beat.peppermint],
  w_hero:      ['Survive all 15 minutes as Willow.',             st => (st.wins.willow || 0) >= 1],
  f_dress:     ['Survive 10 minutes with any bunny.',            st => st.bestTime >= 600],
  f_bare:      ['Play 3 runs as Flopsy.',                        st => (st.runsAs.flopsy || 0) >= 3],
  f_straw:     ['Collect 1,000 shiny buttons (all runs together).', st => st.buttons >= 1000],
  f_bee:       ["Knock 300 frogs flying with Flopsy's yell.",    st => st.flops >= 300],
  f_rain:      ['Get Bubble Bath to max level.',                 st => st.maxed.pool],
  f_princess:  ['Beat Friggle Fraggle, the 14:00 boss.',         st => st.beat.friggle],
  f_pirate:    ['Evolve 3 different toys.',                      st => Object.keys(st.evolved).length >= 3],
  f_winter:    ['Survive all 15 minutes as Flopsy.',             st => (st.wins.flopsy || 0) >= 1],
};

// ---------- Frog Book (bestiary) ----------
// Each frog's page fills in the first time you defeat one. Stars for defeating more of them (all runs together).
// Listed in the order they turn up. `when` is shown even before they're spotted, as a hint.
const BESTIARY = [
  { id: 'tiggle',     when: 'from the start',        bio: 'Always in a hurry, never sure where to. Wears his little tie to everything, including bed.' },
  { id: 'frighead',   when: 'swarms from 1:15',      bio: 'Just a head. Nobody knows where the rest of him went, and he would rather not talk about it.' },
  { id: 'fraggle',    when: 'from 2:00',             bio: 'Dresses up as a skeleton every day, not just at Halloween. The little red heart is real, and it is enormous.' },
  { id: 'cino',       when: 'every minute from 2:00', bio: 'Smells like a coffee shop. Struts about like he owns the park. Guards a treasure chest.' },
  { id: 'chriggle',   when: 'carol rings from 2:30', bio: 'Knows every word to every carol and will sing all of them at you, from every side, at once.' },
  { id: 'tilly',      when: 'from 3:00',             bio: 'Fast asleep in her dressing gown. Sleepwalks with her arms out and sometimes stops for a little snooze.' },
  { id: 'fig',        when: 'from 4:00',             bio: 'The fastest frog in the park. Leaves a rainbow behind him wherever he goes.' },
  { id: 'rhubarb',    when: 'boss at 5:00',          bio: 'Takes his royal guard duty very seriously. Marches in perfectly straight lines, then stamps and charges.' },
  { id: 'mermiggle',  when: 'from 5:00',             bio: 'Sparkly, sequinned and a bit of a show-off. Keeps her distance and spits water, then comes for a closer look.' },
  { id: 'princess',   when: 'from 7:00',             bio: 'Royalty, in gingham pyjamas. Skips everywhere because walking is for peasants.' },
  { id: 'peppermint', when: 'boss at 10:00',         bio: 'Baked fresh, iced by hand. Throws fans of spinning peppermint sweets and never runs out.' },
  { id: 'friggle',    when: 'final boss at 14:00',   bio: 'The big frog in charge of the whole Frogpocalypse. Calls in Tiggle Taggles from the office whenever things get tricky.' },
];
// Defeats needed for each of a frog's three stars
const BESTIARY_STARS = { normal: [10, 100, 1000], elite: [1, 10, 50], boss: [1, 3, 10] };
const BESTIARY_FIND_BONUS = 10; // shiny buttons for spotting a new frog
const frogStars = (id, n) => (BESTIARY_STARS[ENEMIES[id].boss ? 'boss' : ENEMIES[id].elite ? 'elite' : 'normal']).filter(k => n >= k).length;
