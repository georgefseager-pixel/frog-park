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
    name: 'Carrot Darts', icon: '🥕', desc: 'Flings carrots the way you are hopping.',
    base: { damage: 7, cooldown: 0.9, amount: 1, area: 1, speed: 1, pierce: 1, duration: 1, knockback: 0.5 },
    levels: [{ amount: 1 }, { amount: 1, damage: 5 }, { amount: 1 }, { pierce: 1 }, { amount: 1 }, { amount: 1, damage: 5 }, { pierce: 1 }],
  },
  slash: {
    name: 'Pillow Fight', icon: '🛏️', desc: 'A big fluffy pillow whump to the side. Feathers everywhere.',
    base: { damage: 12, cooldown: 1.35, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 1 },
    levels: [{ amount: 1 }, { damage: 5 }, { damage: 5, area: 0.1 }, { damage: 5 }, { damage: 5, area: 0.1 }, { damage: 5 }, { damage: 5 }],
  },
  orbit: {
    name: 'Pom-Pom Parade', icon: '🧶', desc: 'Fluffy pom-poms bounce in circles around you.',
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
  love: { // Rosie's own: hearts that make frogs fall for her (only she gets it; each of her outfits changes how it works)
    name: 'Smitten', icon: '💘', only: 'rosie', desc: 'Throws love hearts. A frog it hits is smitten for a while and fights on your side.',
    base: { damage: 6, cooldown: 1.5, amount: 1, area: 1, speed: 1, pierce: 1, duration: 3.5, knockback: 0 },
    levels: [{ amount: 1 }, { duration: 0.5, damage: 2 }, { amount: 1 }, { cooldown: -0.25 }, { damage: 3, duration: 0.5 }, { amount: 1 }, { damage: 4, duration: 1 }],
  },
  moth: { // George's own, the counterpart to Smitten: death's-head moths that scare frogs silly
    name: 'Spooked', icon: '🦋', only: 'george', desc: "Lets loose death's-head moths. A frog a moth lands on panics and runs away from you, crashing into other frogs.",
    base: { damage: 8, cooldown: 1.5, amount: 1, area: 1, speed: 1, pierce: 1, duration: 3, knockback: 0 },
    levels: [{ amount: 1 }, { duration: 0.4, damage: 2 }, { amount: 1 }, { cooldown: -0.25 }, { damage: 3, duration: 0.4 }, { amount: 1 }, { damage: 4, duration: 0.6 }],
  },
  pool: {
    name: 'Bubble Bath', icon: '🫧', desc: 'Lobs bubble bath. Frogs hate bath time.',
    base: { damage: 8, cooldown: 3.8, amount: 1, area: 1, speed: 1, pierce: 999, duration: 2.5, knockback: 0 },
    levels: [{ amount: 1, area: 0.2 }, { damage: 5, duration: 0.5 }, { amount: 1, area: 0.2 }, { damage: 5, duration: 0.3 }, { amount: 1, area: 0.2 }, { damage: 5, duration: 0.3 }, { damage: 5 }],
  },
  // ----- Friggle Fraggle's frog toys (frog: true). Only he gets these, and he gets none of the bunnies' toys. -----
  // Their synergy: Rain Cloud and Lily Pads leave baddies SOGGY for a while (dripping, a bit slower), and the other frog
  // toys love a soggy baddie: Tongue Lash hits it harder, Big Croak stuns it, Tadpoles swim straight through it and the
  // Briefcase sends it skidding twice as far. And licking a baddie that's covered in flies is a snack (heals Friggle).
  tongue: { frog: true, name: 'Tongue Lash', icon: '👅',
    desc: 'Flicks out a long sticky tongue, licking everything in a line. Soggy baddies take 50% more, and licking one covered in flies is a tasty snack (heals).',
    base: { damage: 13, cooldown: 1.0, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 0.4 },
    levels: [{ damage: 5 }, { amount: 1 }, { area: 0.15 }, { damage: 6 }, { cooldown: -0.2 }, { amount: 1 }, { damage: 8, area: 0.15 }] },
  croak: { frog: true, name: 'Big Croak', icon: '📢',
    desc: 'A croak so loud it knocks everything nearby back. Soggy baddies are stunned for a moment.',
    base: { damage: 10, cooldown: 2.4, amount: 1, area: 1, speed: 1, pierce: 999, duration: 0.8, knockback: 1.6 },
    levels: [{ area: 0.15 }, { damage: 6 }, { cooldown: -0.3 }, { area: 0.15, duration: 0.2 }, { damage: 8 }, { cooldown: -0.3 }, { damage: 10, area: 0.2 }] },
  rain: { frog: true, name: 'Rain Cloud', icon: '🌧️',
    desc: 'A little rain cloud drizzles on the crowd and leaves them soggy, which the other frog toys love.',
    base: { damage: 5, cooldown: 3.2, amount: 1, area: 1, speed: 1, pierce: 999, duration: 3, knockback: 0 },
    levels: [{ duration: 1 }, { amount: 1 }, { damage: 3, area: 0.15 }, { duration: 1 }, { amount: 1 }, { damage: 3, area: 0.15 }, { amount: 1 }] },
  flies: { frog: true, name: 'Fly Swarm', icon: '🪰',
    desc: 'A buzzing swarm pesters a baddie, nibbling it and slowing it down. When it falls the flies move on. Tongue Lash loves a fly-covered snack.',
    base: { damage: 8, cooldown: 2.0, amount: 1, area: 1, speed: 1, pierce: 1, duration: 4, knockback: 0 },
    levels: [{ amount: 1 }, { damage: 4 }, { duration: 1.5 }, { amount: 1 }, { damage: 4 }, { cooldown: -0.4 }, { amount: 1, damage: 4 }] },
  tadpole: { frog: true, name: 'Tadpoles', icon: '🐸',
    desc: 'Wriggly tadpoles swim after the nearest baddies. They swim straight through soggy ones.',
    base: { damage: 12, cooldown: 1.2, amount: 2, area: 1, speed: 1, pierce: 1, duration: 2, knockback: 0.4 },
    levels: [{ amount: 1 }, { damage: 5 }, { amount: 1 }, { cooldown: -0.2 }, { damage: 5 }, { amount: 1 }, { damage: 6, pierce: 1 }] },
  lily: { frog: true, name: 'Lily Pads', icon: '🪷',
    desc: 'Leaves lily pads behind him. Baddies that step on one get a nip, a bounce and soggy feet.',
    base: { damage: 7, cooldown: 0.8, amount: 1, area: 1, speed: 1, pierce: 999, duration: 4, knockback: 0.8 },
    levels: [{ duration: 1 }, { damage: 3 }, { area: 0.2 }, { amount: 1 }, { damage: 3, duration: 1 }, { area: 0.2 }, { damage: 4 }] },
  briefcase: { frog: true, name: 'Briefcase', icon: '💼',
    desc: 'Flings his briefcase. It spins out and comes back, hitting everything both ways. Soggy baddies skid twice as far.',
    base: { damage: 16, cooldown: 2.0, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 1 },
    levels: [{ damage: 8 }, { amount: 1 }, { area: 0.2 }, { damage: 10 }, { amount: 1 }, { speed: 0.25, area: 0.2 }, { damage: 12 }] },
};
for (const id in WEAPONS) { WEAPONS[id].id = id; WEAPONS[id].max = WEAPONS[id].levels.length + 1; }
const FROG_HERO = 'friggle'; // the hero who uses the frog toys

// ---------- Passive items ----------
const PASSIVES = {
  might:    { name: 'Grumpy Face',    icon: '😤', max: 5, per: { might: 0.1 },     desc: '+10% damage' },
  armor:    { name: 'Patches',        icon: '🧵', max: 5, per: { armor: 1 },       desc: 'Take 1 less damage per hit' },
  maxhp:    { name: 'Extra Stuffing', icon: '🧸', max: 5, per: { maxHp: 20 },      desc: '+20 max health' },
  regen:    { name: 'Cup of Cocoa',   icon: '☕', max: 5, per: { recovery: 0.3 },  desc: 'Heal 0.3 health per second' },
  haste:    { name: 'Sugar Rush',     icon: '🍭', max: 5, per: { cooldown: -0.08 }, desc: 'Weapons fire 8% more often' },
  reach:    { name: 'Long Ears',      icon: '🐰', max: 5, per: { area: 0.1 },      desc: '+10% weapon area', frog: { name: 'Big Mouth', icon: '👄' } },
  swift:    { name: 'Bunny Hop',      icon: '🐇', max: 5, per: { speed: 0.1 },     desc: '+10% move speed', frog: { name: 'Leap Frog', icon: '🐸' } },
  linger:   { name: 'Bedtime Story',  icon: '📚', max: 5, per: { duration: 0.15 }, desc: 'Weapon effects last 15% longer' },
  multi:    { name: 'Double Trouble', icon: '✌️', max: 2, per: { amount: 1 },      desc: '+1 projectile for every weapon' },
  magnet:   { name: 'Fridge Magnet',  icon: '🧲', max: 5, per: { magnet: 0.4 },    desc: '+40% pickup range' },
  wisdom:   { name: 'Gold Star',      icon: '⭐', max: 5, per: { growth: 0.1 },    desc: '+10% experience' },
};
for (const id in PASSIVES) PASSIVES[id].id = id;
// Friggle Fraggle sees a couple of the passives under froggier names
const passiveDef = (id, char) => PASSIVES[id].frog && char === FROG_HERO ? Object.assign({}, PASSIVES[id], PASSIVES[id].frog) : PASSIVES[id];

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
  rosie: { name: 'Rosie', secret: true, r: 13, scale: 0.78, liftY: 6, bonus: {}, yells: ['ROSIE!'], yellEvery: [35, 60], pitch: 1.15,
    blurb: 'Always starts with Smitten, her own love hearts, and each outfit changes how the hearts work. Smitten frogs ignore her and pick on other frogs instead.' },
  george: { name: 'George', secret: true, r: 14, scale: 0.84, liftY: 6, bonus: {}, yells: ['GEORGE!'], yellEvery: [35, 60], pitch: 0.85,
    blurb: "Always starts with Spooked, his own death's-head moths. Where Rosie's frogs fall in love, George's panic and flee, bowling over other frogs." },
  // The boss frog himself, playable once you've beaten Christmas Eve. He brings a whole different toy box
  // (the frog toys: WEAPONS with frog: true), and only those turn up when you level up as him.
  friggle: { name: 'Friggle Fraggle', tab: 'Friggle', secret: true, frog: true, r: 14, scale: 0.84, liftY: 6, bonus: {}, pitch: 0.7,
    yells: ['RIBBIT!', "I'M THE BOSS!", 'MEETING ADJOURNED!', 'CROAK!'], yellEvery: [30, 50],
    yellStun: { r: 150, t: 1.5 }, // the boss is shouting: everything nearby stops dead for a moment
    blurb: 'The big frog in charge, now on your side. He brings his own frog toys (tongues, croaks, rain clouds, flies and more), and his yell stops everything nearby in its tracks.' },
};

// Rae's outfits (picked on the title screen). Each sheet has the same layout as RAE above.
// weapon = the starting weapon that suits the outfit; bonus = a small stat perk (same keys as passives).
const COSTUMES = [
  // ---- Rae
  { id: 'firstaid', name: 'Support Bear Rae', short: 'Support Bear', src: 'art/rae.png?v=20261220174227',
    look: 'Her trusty black tee with a big red cross.', weapon: 'aura', bonus: { recovery: 0.4, area: 0.1 }, perk: 'Slowly heals, +10% area.' },
  { id: 'dress', name: 'Party Rae', short: 'Party', src: 'art/rae_dress.png?v=20261220174227',
    look: 'A pink polka-dot party dress.', weapon: 'bolt', bonus: { cooldown: -0.1 }, perk: 'Weapons fire 10% faster.' },
  { id: 'bare', name: 'Just Rae', short: 'Just Rae', src: 'art/rae_bare.png?v=20261220174227',
    look: 'No clothes. Just fluff.', weapon: 'knife', bonus: { speed: 0.15 }, perk: '15% faster on her feet.' },
  { id: 'suit', name: 'Boss Rae', short: 'Boss', src: 'art/rae_suit.png?v=20261220174227',
    look: "A smart blue suit and red tie, just like Friggle Fraggle's.", weapon: 'axe', bonus: { growth: 0.15 }, perk: '+15% experience.' },
  { id: 'clown', name: 'Clown Rae', short: 'Clown', src: 'art/rae_clown.png?v=20261220174227',
    look: 'White face paint, a red nose and big pom-pom buttons.', weapon: 'orbit', bonus: { duration: 0.2 }, perk: 'Weapon effects last 20% longer.' },
  { id: 'pjs', name: 'Sleepy Rae', short: 'Sleepy', src: 'art/rae_pjs.png?v=20261220174227',
    look: 'Starry pyjamas and a floppy nightcap.', weapon: 'slash', bonus: { armor: 1, maxHp: 20 }, perk: '+1 armor, +20 health.' },
  { id: 'fairy', name: 'Fairy Rae', short: 'Fairy', src: 'art/rae_fairy.png?v=20261220174227',
    look: 'Sparkly wings and a frilly tutu.', weapon: 'storm', bonus: { might: 0.1 }, perk: '+10% damage.' },
  { id: 'frog', name: 'Froggy Rae', short: 'Froggy', src: 'art/rae_frog.png?v=20261220174227',
    look: 'A frog onesie, to blend in with the enemy. It does not work.', weapon: 'pool', bonus: { magnet: 0.4 }, perk: '+40% pickup range (long frog tongue).' },
  { id: 'rae_xmas', name: 'Santa Rae', short: 'Santa', src: 'art/rae_xmas.png?v=20261220174227',
    look: 'A red Santa suit with white fur trim, a shiny black belt and a floppy Santa hat.', weapon: 'wool', bonus: { greed: 0.25 }, perk: '+25% shiny buttons (ho ho ho).' },
  // ---- Willow
  { id: 'w_doctor', char: 'willow', name: 'Dr Willow', short: 'Doctor', src: 'art/willow.png?v=20261220174227',
    look: "A crisp white lab coat. She's a doctor, she'll have you know.", weapon: 'plaster', bonus: { recovery: 0.2 }, perk: 'Heals 0.2/s.' },
  { id: 'w_bare', char: 'willow', name: 'Just Willow', short: 'Fluffy', src: 'art/willow_bare.png?v=20261220174227',
    look: 'No clothes. Just grey fleece.', weapon: 'aura', bonus: { area: 0.15 }, perk: '+15% area.' },
  { id: 'w_teacher', char: 'willow', name: 'Miss Willow', short: 'Teacher', src: 'art/willow_teacher.png?v=20261220174227',
    look: 'Cardigan, glasses and a pile of marking.', weapon: 'axe', bonus: { growth: 0.2 }, perk: '+20% experience.' },
  { id: 'w_garden', char: 'willow', name: 'Gardener Willow', short: 'Gardener', src: 'art/willow_garden.png?v=20261220174227',
    look: 'Dungarees, a floppy sun hat and wellies.', weapon: 'knife', bonus: { magnet: 0.3 }, perk: '+30% pickup range.' },
  { id: 'w_astro', char: 'willow', name: 'Astronaut Willow', short: 'Astronaut', src: 'art/willow_astro.png?v=20261220174227',
    look: 'A puffy white space suit and a bubble helmet.', weapon: 'storm', bonus: { cooldown: -0.08 }, perk: 'Weapons fire 8% faster.' },
  { id: 'w_chef', char: 'willow', name: 'Chef Willow', short: 'Chef', src: 'art/willow_chef.png?v=20261220174227',
    look: "A tall chef's hat, a white jacket and a wooden spoon.", weapon: 'orbit', bonus: { maxHp: 25 }, perk: '+25 health (she tastes everything).' },
  { id: 'w_detective', char: 'willow', name: 'Detective Willow', short: 'Detective', src: 'art/willow_detective.png?v=20261220174227',
    look: 'A deerstalker, a tweed cape and a magnifying glass.', weapon: 'bolt', bonus: { might: 0.1 }, perk: '+10% damage (she finds the weak spots).' },
  { id: 'w_hero', char: 'willow', name: 'Super Willow', short: 'Superhero', src: 'art/willow_hero.png?v=20261220174227',
    look: 'A purple suit with a gold star, a red cape and a mask.', weapon: 'slash', bonus: { armor: 1 }, perk: '+1 armor.' },
  { id: 'w_xmas', char: 'willow', name: 'Elf Willow', short: 'Elf', src: 'art/willow_xmas.png?v=20261220174227',
    look: "A green elf tunic, stripy tights and a pointy hat with a jingly bell. Santa's best helper.", weapon: 'orbit', bonus: { speed: 0.1, growth: 0.1 }, perk: '10% faster, +10% experience.' },
  // ---- Flopsy Flora
  { id: 'f_dress', char: 'flopsy', name: 'Flopsy Flora', short: 'Crochet', src: 'art/flopsy.png?v=20261220174227',
    look: 'Her handmade crochet dress: pink top, frilly blue skirt.', weapon: 'wool', bonus: { duration: 0.15 }, perk: 'Effects last 15% longer.' },
  { id: 'f_bare', char: 'flopsy', name: 'Just Flopsy', short: 'Fluffy', src: 'art/flopsy_bare.png?v=20261220174227',
    look: 'No clothes. Just fluff and flowery feet.', weapon: 'knife', bonus: { speed: 0.12 }, perk: '12% faster movement.' },
  { id: 'f_straw', char: 'flopsy', name: 'Strawberry Flopsy', short: 'Strawberry', src: 'art/flopsy_straw.png?v=20261220174227',
    look: 'A round strawberry dress and a leafy bonnet.', weapon: 'bolt', bonus: { maxHp: 20 }, perk: '+20 health.' },
  { id: 'f_bee', char: 'flopsy', name: 'Bumble Flopsy', short: 'Bee', src: 'art/flopsy_bee.png?v=20261220174227',
    look: 'A fuzzy stripy bee suit, wings and bobbly antennae.', weapon: 'orbit', bonus: { cooldown: -0.1 }, perk: 'Weapons fire 10% faster.' },
  { id: 'f_rain', char: 'flopsy', name: 'Puddle Flopsy', short: 'Rainy Day', src: 'art/flopsy_rain.png?v=20261220174227',
    look: "A yellow raincoat, sou'wester and red wellies.", weapon: 'pool', bonus: { area: 0.15 }, perk: '+15% area.' },
  { id: 'f_princess', char: 'flopsy', name: 'Princess Flopsy', short: 'Princess', src: 'art/flopsy_princess.png?v=20261220174227',
    look: 'A puffy pink ball gown and a tiny golden tiara.', weapon: 'storm', bonus: { might: 0.1 }, perk: '+10% damage.' },
  { id: 'f_pirate', char: 'flopsy', name: 'Pirate Flopsy', short: 'Pirate', src: 'art/flopsy_pirate.png?v=20261220174227',
    look: 'A stripy top, a red bandana and an eyepatch.', weapon: 'axe', bonus: { growth: 0.15 }, perk: '+15% experience (treasure!).' },
  { id: 'f_winter', char: 'flopsy', name: 'Snowy Flopsy', short: 'Winter', src: 'art/flopsy_winter.png?v=20261220174227',
    look: 'A chunky jumper, a bobble hat, a long scarf and mittens.', weapon: 'aura', bonus: { armor: 1 }, perk: '+1 armor (very well padded).' },
  { id: 'f_xmas', char: 'flopsy', name: 'Reindeer Flopsy', short: 'Reindeer', src: 'art/flopsy_xmas.png?v=20261220174227',
    look: 'A cosy reindeer onesie with felt antlers, a red pompom nose and a jingle bell collar.', weapon: 'slash', bonus: { speed: 0.12, maxHp: 10 }, perk: '12% faster, +10 health (dashing through the snow).' },
  // ---- Rosie
  // Every Rosie outfit starts with Smitten; `love` is how her hearts work in it (see charmFrog in weapons.js).
  { id: 'r_tee', char: 'rosie', name: 'Rosie', short: 'Rosie', src: 'art/rosie.png?v=20261220174227', love: 'fight',
    look: 'Her favourite faded band tee, her red bob and her pink glasses.', weapon: 'love', bonus: { growth: 0.1 },
    perk: 'Smitten frogs fight other frogs for her. +10% experience.' },
  { id: 'r_goth', char: 'rosie', name: 'Goth Rosie', short: 'Goth', src: 'art/rosie_goth.png?v=20261220174227', love: 'break',
    look: 'Black lace, a velvet choker, stripy tights and very big boots.', weapon: 'love', bonus: {},
    perk: "Heartbreaker: charms are shorter, but when one wears off the frog's heart breaks with a bang that hurts every frog nearby." },
  { id: 'r_sleepy', char: 'rosie', name: 'Sleepy Rosie', short: 'Sleepy', src: 'art/rosie_sleepy.png?v=20261220174227', love: 'sleep',
    look: 'An enormous fluffy pink oodie. Part jumper, part blanket, all day.', weapon: 'love', bonus: {},
    perk: "Sweet dreams: her hearts burst into a sleepy puff that hurts every frog in it. They nod off for twice as long, can't hurt her, and take 50% more damage." },
  { id: 'r_teacher', char: 'rosie', name: 'Miss Rosie', short: 'Teacher', src: 'art/rosie_teacher.png?v=20261220174227', love: 'line',
    look: 'A cosy lilac cardigan, a pleated skirt and her school lanyard.', weapon: 'love', bonus: {},
    perk: 'School trip: smitten frogs line up behind her and follow her everywhere, barging any frog in the way.' },
  { id: 'r_cosplay', char: 'rosie', name: 'Cosplay Rosie', short: 'Cosplay', src: 'art/rosie_cosplay.png?v=20261220174227', love: 'spirit',
    look: "Maya Fey's spirit medium robes and magatama, from Phoenix Wright.", weapon: 'love', bonus: {},
    perk: 'Channelling: when a smitten frog is defeated, its spirit floats out and charms the next frog.' },
  { id: 'r_fancy', char: 'rosie', name: 'Fancy Rosie', short: 'Fancy', src: 'art/rosie_fancy.png?v=20261220174227', love: 'dazzle',
    look: 'A glitzy sequinned party dress and a sparkly necklace.', weapon: 'love', bonus: {},
    perk: 'Dazzling: every heart bounces on to two more frogs, but the charm fades a bit sooner.' },
  { id: 'r_xmas', char: 'rosie', name: 'Festive Rosie', short: 'Festive', src: 'art/rosie_xmas.png?v=20261220174227', love: 'gift',
    look: 'A red velvet dress with white fur trim, a holly clip in her hair and a sprig of mistletoe.', weapon: 'love', bonus: {},
    perk: 'Secret Santa: when a charm wears off, the frog leaves her a present: a gem, and sometimes shiny buttons.' },
  // ---- George
  { id: 'g_moth', char: 'george', name: 'George', short: 'George', src: 'art/george.png?v=20261220174227',
    look: 'His moth jumper, light blue jeans, white trainers and his shaggy hair.', weapon: 'moth', bonus: { might: 0.1 }, fear: 'crash',
    perk: 'Spooked frogs crash into other frogs. +10% damage.' },
  { id: 'g_comfy', char: 'george', name: 'Comfy George', short: 'Comfy', src: 'art/george_comfy.png?v=20261220174227', fear: 'cosy',
    look: 'A loose light green tee and baggy green shorts. Feet up.', weapon: 'moth', bonus: { maxHp: 20 },
    perk: 'Comfort zone: every frog he spooks gives him 2 health back. +20 health.' },
  { id: 'g_sleepy', char: 'george', name: 'Sleepy George', short: 'Sleepy', src: 'art/george_sleepy.png?v=20261220174227', fear: 'bleary',
    look: 'Green boxers and nothing else. Not even his glasses.', weapon: 'moth', bonus: {},
    perk: "Bleary-eyed: he can't see without his glasses, so his moths flutter off any old way, but there are twice as many." },
  { id: 'g_work', char: 'george', name: 'Work George', short: 'Work', src: 'art/george_work.png?v=20261220174227', fear: 'fired',
    look: "A navy suit and red tie, just like Friggle Fraggle's.", weapon: 'moth', bonus: {},
    perk: "You're fired: a spooked frog that runs off the screen is gone for good (and leaves its gem behind)." },
  { id: 'g_fancy', char: 'george', name: 'Fancy George', short: 'Fancy', src: 'art/george_fancy.png?v=20261220174227', fear: 'orbit',
    look: 'A big fluffy white jumper and brown chinos.', weapon: 'moth', bonus: {},
    perk: "Moths love wool: they circle his fluffy jumper first, spooking any frog that comes close, then fly off." },
  { id: 'g_hero', char: 'george', name: 'Super George', short: 'Superhero', src: 'art/george_hero.png?v=20261220174227', fear: 'fling',
    look: 'Blue suit, red cape, red boots and a big G on his chest.', weapon: 'moth', bonus: {},
    perk: 'Super strength: spooked frogs are flung away like cannonballs, bowling over everything in their path.' },
  { id: 'g_xmas', char: 'george', name: 'Christmas Jumper George', short: 'Christmas', src: 'art/george_xmas.png?v=20261220174227', fear: 'woof',
    look: 'A chunky green Christmas jumper with a big golden dog face on it, light blue jeans and white trainers.', weapon: 'moth', bonus: {},
    perk: 'Good boy: the dog on his jumper barks at every frog he spooks, scaring up to 3 more frogs nearby.' },
  // ---- Friggle Fraggle (frog toys only)
  { id: 'fr_suit', char: 'friggle', name: 'Friggle Fraggle', short: 'Suit', src: 'art/friggle_suit.png?v=20261220174227',
    look: 'His navy business suit and red tie. Every inch the boss.', weapon: 'tongue', bonus: { might: 0.1 }, perk: '+10% damage.' },
  { id: 'fr_bare', char: 'friggle', name: 'Just Friggle', short: 'Naked', src: 'art/friggle_bare.png?v=20261220174227',
    look: 'No suit, no tie. Just frog.', weapon: 'tadpole', bonus: { speed: 0.12 }, perk: '12% faster on his feet.' },
  { id: 'fr_bowtie', char: 'friggle', name: 'Bowtie Friggle', short: 'Bowtie', src: 'art/friggle_bowtie.png?v=20261220174227',
    look: 'A big pink fluffy bow tie, and nothing else at all.', weapon: 'croak', bonus: { area: 0.15 }, perk: '+15% area.' },
  { id: 'fr_gown', char: 'friggle', name: 'Dressing Gown Friggle', short: 'Gown', src: 'art/friggle_gown.png?v=20261220174227',
    look: 'A teal dressing gown with the belt tied in a bow. Working from home.', weapon: 'rain', bonus: { recovery: 0.4, maxHp: 10 }, perk: 'Slowly heals, +10 health.' },
  { id: 'fr_formal', char: 'friggle', name: 'Formal Friggle', short: 'Formal', src: 'art/friggle_formal.png?v=20261220174227',
    look: 'A black suit and a black bow tie, for the very biggest meetings.', weapon: 'briefcase', bonus: { growth: 0.15 }, perk: '+15% experience.' },
].filter(c => !c.soon); // soon = art not made yet
for (const c of COSTUMES) c.char = c.char || 'rae';

// ---------- Enemies: the frogs ----------
// hp scales up over time (see Enemies.spawn). xp = value of the gem dropped.
// art: PixelLab sprite sheet, one row of cells: column 0 standing, then the move frames (facing
// right; mirrored in code when moving left), played forwards then backwards. footY = the pixel row of the feet in a cell,
// scale = world units per sprite pixel. Enemies without art use the placeholder `shape`.
const ENEMIES = {
  tiggle:   { name: 'Tiggle Taggle',    hp: 8,  speed: 50, dmg: 6,  r: 11, xp: 1, color: '#8fcf4a', shape: 'blob',
              art: { src: 'art/tiggle.png?v=20261220174227', frames: 8, fps: 12, scale: 0.75, top: 11, footY: 58, hop: true } },
  frighead: { name: 'Frighead',         hp: 5,  speed: 88, dmg: 4,  r: 10, xp: 1, color: '#8fcf4a', shape: 'bat', wobble: true, float: true,
              art: { src: 'art/frighead.png?v=20261220174227', frames: 0, scale: 0.6 } },
  fraggle:  { name: 'Fraggle Friggle',  hp: 18, speed: 60, dmg: 8,  r: 13, xp: 2, color: '#4a4a4a', shape: 'skull',
              art: { src: 'art/fraggle.png?v=20261220174227', frames: 8, fps: 10, scale: 0.6, top: 13, footY: 75 } },
  tilly:    { name: 'Tilly Tealbottom', hp: 55, speed: 38, dmg: 12, r: 18, xp: 3, color: '#4cc3d6', shape: 'brute', kb: 0.5, sleepy: true,
              art: { src: 'art/tilly.png?v=20261220174227', frames: 8, fps: 7, scale: 0.85, top: 12, footY: 72 } },
  fig:       { name: 'Fig',               hp: 30, speed: 80, dmg: 10, r: 12, xp: 2, color: '#e2463f', shape: 'wisp', rainbow: true,
               art: { src: 'art/fig.png?v=20261220174227', frames: 8, fps: 14, scale: 0.6, top: 12, footY: 72 } },
  princess:  { name: 'Princess',          hp: 45, speed: 56, dmg: 10, r: 14, xp: 3, color: '#ff7fbf', shape: 'blob',
               art: { src: 'art/princess.png?v=20261220174227', frames: 8, fps: 10, scale: 0.65, top: 15, footY: 78 } },
  mermiggle: { name: 'Mermiggle Mermaggle', hp: 28, speed: 48, dmg: 8, r: 14, xp: 3, color: '#8fdc4a', shape: 'blob',
               spit: { range: 330, keep: 175, every: 2.6, speed: 170, dmg: 7, kind: 'water' },
               art: { src: 'art/mermiggle.png?v=20261220174227', frames: 8, fps: 9, scale: 0.65, top: 12, footY: 68 } },
  chriggle:  { name: 'Chriggle Chraggle', hp: 22, speed: 52, dmg: 8,  r: 13, xp: 2, color: '#1f6f6a', shape: 'blob',
               art: { src: 'art/chriggle.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, top: 13, footY: 74 } },
  // The elite: every minute from 2:00, drops a treasure chest
  cino:      { name: 'Cino',              hp: 400, speed: 52, dmg: 18, r: 28, xp: 40, color: '#c98a4b', shape: 'brute', kb: 0.15, elite: true,
               art: { src: 'art/cino.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 13, footY: 71 } },
  // Bosses (5:00, 10:00, 14:00): walk at you, wind up (flashing), then charge, plus a trick each
  rhubarb:    { name: 'Rhubarb',        hp: 3000, speed: 64, dmg: 28, r: 40, xp: 150, color: '#e0457b', shape: 'boss', kb: 0, boss: 'march',
                art: { src: 'art/rhubarb.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 112 } },
  peppermint: { name: 'Peppermint',     hp: 4000, speed: 56, dmg: 28, r: 40, xp: 150, color: '#b8743a', shape: 'boss', kb: 0, boss: 'throw',
                spit: { range: 520, every: 2.4, speed: 190, dmg: 12, kind: 'mint', fan: 5 },
                art: { src: 'art/peppermint.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 18, footY: 105 } },
  friggle:    { name: 'Friggle Fraggle', hp: 5500, speed: 60, dmg: 32, r: 42, xp: 200, color: '#6f9a5a', shape: 'boss', kb: 0, boss: 'summon',
                summon: 'tiggle', summonText: 'Friggle Fraggle calls his staff!',
                art: { src: 'art/friggle.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 20, footY: 109 } },

  // ----- frogs from the other stages -----
  // armor: fraction of damage shrugged off. skid: zooms along in bursts. split: pops into two of these when beaten.
  // book: which Frog Book page a frog counts towards (if not its own).
  sockle:    { name: 'Sockle',            hp: 14, speed: 58, dmg: 7,  r: 12, xp: 2, color: '#d94848', shape: 'blob',
               art: { src: 'art/sockle.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, hop: true, top: 12, footY: 72 } },
  buzzle:    { name: 'Buzzle',            hp: 6,  speed: 90, dmg: 5,  r: 10, xp: 1, color: '#f2c230', shape: 'bat', wobble: true, float: true,
               art: { src: 'art/buzzle.png?v=20261220174227', frames: 8, fps: 16, scale: 0.55, top: 14, footY: 75 } },
  shelly:    { name: 'Shelly',            hp: 60, speed: 32, dmg: 12, r: 16, xp: 3, color: '#8a6a3c', shape: 'brute', kb: 0.4, armor: 0.3,
               art: { src: 'art/shelly.png?v=20261220174227', frames: 8, fps: 6, scale: 0.75, top: 13, footY: 71 } },
  toadstool: { name: 'Toadstool',         hp: 20, speed: 55, dmg: 8,  r: 13, xp: 2, color: '#d8423a', shape: 'blob',
               art: { src: 'art/toadstool.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, top: 12, footY: 72 } },
  crumbs:    { name: 'Crumbs',            hp: 7,  speed: 72, dmg: 5,  r: 10, xp: 1, color: '#c98f4a', shape: 'blob',
               art: { src: 'art/crumbs.png?v=20261220174227', frames: 8, fps: 14, scale: 0.55, top: 12, footY: 68 } },
  sprinkles: { name: 'Sprinkles',         hp: 6,  speed: 92, dmg: 5,  r: 10, xp: 1, color: '#ff8fc8', shape: 'blob',
               art: { src: 'art/sprinkles.png?v=20261220174227', frames: 8, fps: 14, scale: 0.55, top: 14, footY: 78 } },
  teabag:    { name: 'Teabag',            hp: 20, speed: 54, dmg: 8,  r: 13, xp: 2, color: '#8a5a34', shape: 'blob',
               art: { src: 'art/teabag.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, top: 14, footY: 75 } },
  jammy:     { name: 'Jammy',             hp: 55, speed: 36, dmg: 12, r: 17, xp: 3, color: '#c8283c', shape: 'brute', kb: 0.5, armor: 0.3,
               art: { src: 'art/jammy.png?v=20261220174227', frames: 8, fps: 7, scale: 0.75, top: 14, footY: 75 } },
  duckle:    { name: 'Duckle',            hp: 12, speed: 66, dmg: 6,  r: 12, xp: 1, color: '#f6d743', shape: 'blob', skid: true,
               art: { src: 'art/duckle.png?v=20261220174227', frames: 8, fps: 12, scale: 0.6, top: 12, footY: 72 } },
  bubbles:   { name: 'Bubbles',           hp: 18, speed: 50, dmg: 7,  r: 13, xp: 2, color: '#c9b8f0', shape: 'blob', split: 'bubblet',
               art: { src: 'art/bubbles.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, hop: true, top: 13, footY: 71 } },
  bubblet:   { name: 'Little Bubbles',    hp: 5,  speed: 72, dmg: 4,  r: 8,  xp: 1, color: '#c9b8f0', shape: 'blob', book: 'bubbles',
               art: { src: 'art/bubbles.png?v=20261220174227', frames: 8, fps: 14, scale: 0.38, hop: true, top: 13, footY: 71 } },
  sponge:    { name: 'Sponge',            hp: 70, speed: 33, dmg: 12, r: 17, xp: 3, color: '#f3d34a', shape: 'brute', kb: 0.4, armor: 0.25,
               art: { src: 'art/sponge.png?v=20261220174227', frames: 8, fps: 7, scale: 0.75, top: 13, footY: 72 } },
  // stage elites
  gnorman:   { name: 'Gnorman',           hp: 420, speed: 50, dmg: 18, r: 28, xp: 40, color: '#d23b3b', shape: 'brute', kb: 0.15, elite: true,
               art: { src: 'art/gnorman.png?v=20261220174227', frames: 8, fps: 8, scale: 0.82, top: 18, footY: 92 } },
  muffin:    { name: 'Big Muffin',        hp: 420, speed: 50, dmg: 18, r: 28, xp: 40, color: '#8a5ad0', shape: 'brute', kb: 0.15, elite: true,
               art: { src: 'art/muffin.png?v=20261220174227', frames: 8, fps: 8, scale: 0.82, top: 16, footY: 92 } },
  sudsy:     { name: 'Sudsy',             hp: 420, speed: 50, dmg: 18, r: 28, xp: 40, color: '#bfe4ff', shape: 'brute', kb: 0.15, elite: true,
               art: { src: 'art/sudsy.png?v=20261220174227', frames: 8, fps: 8, scale: 0.82, top: 16, footY: 95 } },
  // stage bosses
  prickles:  { name: 'Prickles',          hp: 4000, speed: 62, dmg: 28, r: 40, xp: 150, color: '#8a5a2b', shape: 'boss', kb: 0, boss: 'march',
               art: { src: 'art/prickles.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 109 } },
  lilypad:   { name: 'Queen Lilypad',     hp: 5500, speed: 58, dmg: 32, r: 42, xp: 200, color: '#2f8a4a', shape: 'boss', kb: 0, boss: 'summon',
               summon: 'buzzle', summonText: 'Queen Lilypad calls her bees!',
               art: { src: 'art/lilypad.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 19, footY: 108 } },
  teapot:    { name: 'Mrs Teapot',        hp: 4000, speed: 56, dmg: 28, r: 40, xp: 150, color: '#7aa0d8', shape: 'boss', kb: 0, boss: 'throw',
               spit: { range: 520, every: 2.2, speed: 200, dmg: 12, kind: 'tea', fan: 5 },
               art: { src: 'art/teapot.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 112 } },
  chef:      { name: 'Chef Frogbert',     hp: 5500, speed: 60, dmg: 32, r: 42, xp: 200, color: '#f2f2f2', shape: 'boss', kb: 0, boss: 'summon',
               summon: 'crumbs', summonText: 'Chef Frogbert calls for more biscuits!',
               art: { src: 'art/chef.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 21, footY: 112 } },
  quack:     { name: 'Captain Quack',     hp: 3000, speed: 64, dmg: 28, r: 40, xp: 150, color: '#f6d743', shape: 'boss', kb: 0, boss: 'march',
               art: { src: 'art/quack.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 20, footY: 112 } },
  splash:    { name: 'Admiral Splash',    hp: 4000, speed: 56, dmg: 28, r: 40, xp: 150, color: '#3d6fa8', shape: 'boss', kb: 0, boss: 'throw',
               spit: { range: 520, every: 2.4, speed: 180, dmg: 12, kind: 'bubble', fan: 6 },
               art: { src: 'art/splash.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 20, footY: 109 } },

  // ----- the Graveyard (the hardest stage) -----
  // revive: beaten the first time, it falls into a heap and gets back up after reviveT seconds with that share of its
  // health, unless you smash the heap first. ghost: fades out now and then, and your toys go straight through it.
  skelefrog: { name: 'Skelefrog',         hp: 10, speed: 58, dmg: 7,  r: 12, xp: 2, color: '#e8e0c8', shape: 'skull', revive: 0.4, reviveT: 2.2,
               art: { src: 'art/skelefrog.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, top: 13, footY: 75 } },
  boogle:    { name: 'Boogle',            hp: 16, speed: 66, dmg: 7,  r: 12, xp: 2, color: '#cfe6ff', shape: 'wisp', float: true, ghost: true,
               art: { src: 'art/boogle.png?v=20261220174227', frames: 8, fps: 9, scale: 0.62, top: 14, footY: 68 } },
  mumble:    { name: 'Mumble',            hp: 70, speed: 34, dmg: 13, r: 17, xp: 3, color: '#d8cfb0', shape: 'brute', kb: 0.4, armor: 0.25,
               art: { src: 'art/mumble.png?v=20261220174227', frames: 8, fps: 7, scale: 0.75, top: 13, footY: 75 } },
  digby:     { name: 'Digby',             hp: 460, speed: 50, dmg: 20, r: 28, xp: 40, color: '#4f6a3a', shape: 'brute', kb: 0.15, elite: true,
               art: { src: 'art/digby.png?v=20261220174227', frames: 8, fps: 8, scale: 0.82, top: 17, footY: 96 } },
  jack:      { name: "Jack O'Hopper",     hp: 3600, speed: 66, dmg: 30, r: 40, xp: 150, color: '#f08a24', shape: 'boss', kb: 0, boss: 'march',
               art: { src: 'art/jack.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 112 } },
  frogula:   { name: 'Count Frogula',     hp: 4800, speed: 58, dmg: 30, r: 40, xp: 150, color: '#8a9a8a', shape: 'boss', kb: 0, boss: 'throw',
               spit: { range: 540, every: 2.0, speed: 210, dmg: 13, kind: 'bat', fan: 7 },
               art: { src: 'art/frogula.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 109 } },
  zombiggle: { name: 'Zombiggle',         hp: 6000, speed: 54, dmg: 34, r: 42, xp: 200, color: '#7d8f5a', shape: 'boss', kb: 0, boss: 'summon',
               summon: 'skelefrog', summonText: 'Zombiggle raises the dead!', revive: 0.4, reviveT: 3, reviveText: "Zombiggle won't stay down!",
               art: { src: 'art/zombiggle.png?v=20261220174227', frames: 8, fps: 7, scale: 1.0, top: 21, footY: 112 } },

  // ----- Christmas Eve (the hardest stage of all) -----
  // spit kind snowball: Snowfrogs lob snowballs. splitN/splitText: how many pop out and what the banner says (Pressie: elves!).
  snowfrog:  { name: 'Snowfrog',          hp: 24, speed: 50, dmg: 7,  r: 12, xp: 2, color: '#eef4ff', shape: 'blob',
               spit: { range: 320, keep: 160, every: 3.2, speed: 175, dmg: 7, kind: 'snowball' },
               art: { src: 'art/snowfrog.png?v=20261220174227', frames: 8, fps: 9, scale: 0.62, top: 14, footY: 71 } },
  elfrog:    { name: 'Elfrog',            hp: 10,  speed: 92, dmg: 5,  r: 10, xp: 1, color: '#3fae4a', shape: 'bat',
               art: { src: 'art/elfrog.png?v=20261220174227', frames: 8, fps: 15, scale: 0.55, top: 12, footY: 72 } },
  gingerfrog:{ name: 'Gingerfrog',        hp: 34, speed: 60, dmg: 9,  r: 13, xp: 2, color: '#c07a3a', shape: 'blob', split: 'crumbs',
               art: { src: 'art/gingerfrog.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, top: 12, footY: 72 } },
  pressie:   { name: 'Pressie',           hp: 70, speed: 42, dmg: 10, r: 15, xp: 3, color: '#d23a3a', shape: 'brute', kb: 0.5,
               split: 'elfrog', splitN: 3, splitText: 'Surprise!',
               art: { src: 'art/pressie.png?v=20261220174227', frames: 8, fps: 9, scale: 0.7, top: 12, footY: 68 } },
  prancer:   { name: 'Prancer',           hp: 30, speed: 80, dmg: 9,  r: 12, xp: 2, color: '#8a5a32', shape: 'blob', skid: true,
               art: { src: 'art/prancer.png?v=20261220174227', frames: 8, fps: 13, scale: 0.62, top: 12, footY: 72 } },
  nutcroaker:{ name: 'Nutcroaker',        hp: 520, speed: 52, dmg: 22, r: 28, xp: 40, color: '#c8323a', shape: 'brute', kb: 0.15, elite: true, armor: 0.2,
               art: { src: 'art/nutcroaker.png?v=20261220174227', frames: 8, fps: 8, scale: 0.82, top: 15, footY: 89 } },
  abominable:{ name: 'Abominable Snowfrog', hp: 4200, speed: 68, dmg: 32, r: 42, xp: 150, color: '#e6f0ff', shape: 'boss', kb: 0, boss: 'march',
               art: { src: 'art/abominable.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 18, footY: 106 } },
  baubelle:  { name: 'Bauble Belle',      hp: 5400, speed: 58, dmg: 32, r: 40, xp: 150, color: '#f2d36b', shape: 'boss', kb: 0, boss: 'throw',
               spit: { range: 540, every: 1.9, speed: 210, dmg: 14, kind: 'bauble', fan: 7 },
               art: { src: 'art/baubelle.png?v=20261220174227', frames: 8, fps: 8, scale: 0.95, top: 21, footY: 112 } },
  frogmas:   { name: 'Father Frogmas',    hp: 7000, speed: 56, dmg: 36, r: 44, xp: 200, color: '#d8323a', shape: 'boss', kb: 0, boss: 'summon',
               summon: 'elfrog', summonText: 'Father Frogmas calls his elves!',
               art: { src: 'art/frogmas.png?v=20261220174227', frames: 8, fps: 7, scale: 1.05, top: 19, footY: 109 } },

  // ----- Rabbitpocalypse: the tables have turned, and the bunnies are the baddies -----
  hopscotch: { name: 'Hopscotch',         hp: 14, speed: 62, dmg: 6,  r: 11, xp: 1, color: '#9a8a78', shape: 'blob',
               art: { src: 'art/hopscotch.png?v=20261220174227', frames: 8, fps: 12, scale: 0.6, hop: true, top: 13, footY: 71 } },
  dustbunny: { name: 'Dust Bunny',        hp: 6,  speed: 110, dmg: 4, r: 9,  xp: 1, color: '#b8b8c0', shape: 'bat',
               art: { src: 'art/dustbunny.png?v=20261220174227', frames: 8, fps: 14, scale: 0.5, hop: true, top: 12, footY: 68 } },
  chomper:   { name: 'Chomper',           hp: 34, speed: 42, dmg: 10, r: 14, xp: 3, color: '#c9a27a', shape: 'brute', kb: 0.5,
               art: { src: 'art/chomper.png?v=20261220174227', frames: 8, fps: 9, scale: 0.68, top: 12, footY: 72 } },
  jackalope: { name: 'Jackalope',         hp: 22, speed: 82, dmg: 9,  r: 12, xp: 2, color: '#c8955a', shape: 'blob', skid: true,
               art: { src: 'art/jackalope.png?v=20261220174227', frames: 8, fps: 13, scale: 0.62, top: 12, footY: 72 } },
  hocus:     { name: 'Hocus',             hp: 18, speed: 50, dmg: 7,  r: 12, xp: 2, color: '#f2f2f2', shape: 'blob',
               spit: { range: 340, keep: 170, every: 3, speed: 190, dmg: 8, kind: 'card' },
               art: { src: 'art/hocus.png?v=20261220174227', frames: 8, fps: 9, scale: 0.6, top: 13, footY: 75 } },
  eggbunny:  { name: 'Egg Bunny',         hp: 38, speed: 45, dmg: 9,  r: 14, xp: 3, color: '#f4c6dc', shape: 'brute', kb: 0.5,
               split: 'dustbunny', splitN: 3, splitText: 'Egg-splosion!',
               art: { src: 'art/eggbunny.png?v=20261220174227', frames: 8, fps: 9, scale: 0.62, top: 13, footY: 75 } },
  hareington:{ name: 'Sir Hareington',    hp: 26, speed: 55, dmg: 10, r: 13, xp: 2, color: '#a8b0bc', shape: 'blob', armor: 0.2,
               art: { src: 'art/hareington.png?v=20261220174227', frames: 8, fps: 10, scale: 0.62, top: 13, footY: 74 } },
  bruiser:   { name: 'Bruiser',           hp: 560, speed: 54, dmg: 24, r: 28, xp: 40, color: '#555a62', shape: 'brute', kb: 0.15, elite: true, armor: 0.15,
               art: { src: 'art/bruiser.png?v=20261220174227', frames: 8, fps: 8, scale: 0.8, top: 17, footY: 96 } },
  thumper:   { name: 'General Thumper',   hp: 4400, speed: 70, dmg: 32, r: 42, xp: 150, color: '#a0683a', shape: 'boss', kb: 0, boss: 'march',
               art: { src: 'art/thumper.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 23, footY: 109 } },
  rabbini:   { name: 'The Great Rabbini', hp: 5600, speed: 58, dmg: 32, r: 40, xp: 150, color: '#7a4ab8', shape: 'boss', kb: 0, boss: 'throw',
               spit: { range: 540, every: 1.8, speed: 220, dmg: 14, kind: 'card', fan: 7 },
               art: { src: 'art/rabbini.png?v=20261220174227', frames: 8, fps: 8, scale: 1.0, top: 19, footY: 109 } },
  cottontail:{ name: 'Queen Cottontail',  hp: 7200, speed: 56, dmg: 36, r: 44, xp: 200, color: '#f4f4f8', shape: 'boss', kb: 0, boss: 'summon',
               summon: 'hopscotch', summonText: 'Queen Cottontail calls her subjects!',
               art: { src: 'art/cottontail.png?v=20261220174227', frames: 8, fps: 7, scale: 1.05, top: 19, footY: 109 } },
  // The final boss: Rae herself, huge and furious (the bunnies have a queen, but Rae is the boss). Every few seconds she
  // stops, takes a deep breath and yells RAE! so loud it hurts anyone near her: get away from her while she winds up.
  raeboss:   { name: 'Rae Rabbit',        hp: 9000, speed: 62, dmg: 38, r: 44, xp: 250, color: '#c89a6a', shape: 'boss', kb: 0, boss: 'yell',
               roar: { every: [6, 8], wind: 0.9, r: 240, dmg: 22 },
               art: { src: 'art/raeboss.png?v=20261220174227', frames: 8, fps: 8, scale: 1.1, top: 19, footY: 105 } },

  // ----- Gecko: very shy, never fights. Turns up now and then in any stage, looking around; runs off when you get close.
  // Catch him and he drops a pile of shiny buttons. (idle: the first column of his looking-around frames)
  gecko:     { name: 'Gecko',             hp: 90, speed: 175, dmg: 0, r: 12, xp: 10, color: '#8fd8c8', shape: 'blob', shy: true, kb: 0.6,
               where: 'Anywhere, very rarely',
               art: { src: 'art/gecko.png?v=20261220174227', frames: 8, fps: 16, scale: 0.62, idle: 9, idleFps: 6, top: 13, footY: 68 } },
};
for (const id in ENEMIES) ENEMIES[id].id = id;
// Gecko: the chance he turns up in a run, and how long he stays if you never find him
const GECKO = { chance: 0.25, from: 60, to: 720, stay: 50, buttons: 60, near: 200 };

// Furniture art (PixelLab map objects), listed in full so the one-file build can inline them
const PROP_ART = {
  armchair: 'art/props/armchair.png?v=20261220174227',
  bath_bucket: 'art/props/bath_bucket.png?v=20261220174227',
  bath_stool: 'art/props/bath_stool.png?v=20261220174227',
  bathtub: 'art/props/bathtub.png?v=20261220174227',
  bed: 'art/props/bed.png?v=20261220174227',
  birdbath: 'art/props/birdbath.png?v=20261220174227',
  book_stack: 'art/props/book_stack.png?v=20261220174227',
  cat_bowl: 'art/props/cat_bowl.png?v=20261220174227',
  coffee_table: 'art/props/coffee_table.png?v=20261220174227',
  deckchair: 'art/props/deckchair.png?v=20261220174227',
  dining_chair: 'art/props/dining_chair.png?v=20261220174227',
  dining_table: 'art/props/dining_table.png?v=20261220174227',
  flour_sack: 'art/props/flour_sack.png?v=20261220174227',
  flowerpot: 'art/props/flowerpot.png?v=20261220174227',
  footstool: 'art/props/footstool.png?v=20261220174227',
  garden_bench: 'art/props/garden_bench.png?v=20261220174227',
  highchair: 'art/props/highchair.png?v=20261220174227',
  houseplant: 'art/props/houseplant.png?v=20261220174227',
  kitchen_chair: 'art/props/kitchen_chair.png?v=20261220174227',
  kitchen_table: 'art/props/kitchen_table.png?v=20261220174227',
  laundry_basket: 'art/props/laundry_basket.png?v=20261220174227',
  pedal_bin: 'art/props/pedal_bin.png?v=20261220174227',
  picnic_table: 'art/props/picnic_table.png?v=20261220174227',
  rock: 'art/props/rock.png?v=20261220174227',
  rubber_duck: 'art/props/rubber_duck.png?v=20261220174227',
  saucepan: 'art/props/saucepan.png?v=20261220174227',
  shampoo_bottle: 'art/props/shampoo_bottle.png?v=20261220174227',
  stool: 'art/props/stool.png?v=20261220174227',
  toilet_rolls: 'art/props/toilet_rolls.png?v=20261220174227',
  towel_rail: 'art/props/towel_rail.png?v=20261220174227',
  toy_blocks: 'art/props/toy_blocks.png?v=20261220174227',
  tree_stump: 'art/props/tree_stump.png?v=20261220174227',
  watering_can: 'art/props/watering_can.png?v=20261220174227',
  wheelbarrow: 'art/props/wheelbarrow.png?v=20261220174227',
  gravestone: 'art/props/gravestone.png?v=20261220174227',
  cross_grave: 'art/props/cross_grave.png?v=20261220174227',
  pumpkin: 'art/props/pumpkin.png?v=20261220174227',
  dead_tree: 'art/props/dead_tree.png?v=20261220174227',
  stone_bench: 'art/props/stone_bench.png?v=20261220174227',
  crypt: 'art/props/crypt.png?v=20261220174227',
  lamp_post: 'art/props/lamp_post.png?v=20261220174227',
  coffin: 'art/props/coffin.png?v=20261220174227',
  xmas_tree: 'art/props/xmas_tree.png?v=20261220174227',
  snowman: 'art/props/snowman.png?v=20261220174227',
  sleigh: 'art/props/sleigh.png?v=20261220174227',
  ginger_house: 'art/props/ginger_house.png?v=20261220174227',
  rabbit_hutch: 'art/props/rabbit_hutch.png?v=20261220174227',
  giant_carrot: 'art/props/giant_carrot.png?v=20261220174227',
  scarecrow: 'art/props/scarecrow.png?v=20261220174227',
  hay_bale: 'art/props/hay_bale.png?v=20261220174227',
  garden_sign: 'art/props/garden_sign.png?v=20261220174227',
  cabbage: 'art/props/cabbage.png?v=20261220174227',
  turnip: 'art/props/turnip.png?v=20261220174227',
  lettuce: 'art/props/lettuce.png?v=20261220174227',
  burrow: 'art/props/burrow.png?v=20261220174227',
  snowy_bench: 'art/props/snowy_bench.png?v=20261220174227',
  xmas_lamp: 'art/props/xmas_lamp.png?v=20261220174227',
  present: 'art/props/present.png?v=20261220174227',
  candy_cane: 'art/props/candy_cane.png?v=20261220174227',
  snow_pile: 'art/props/snow_pile.png?v=20261220174227',
};
// The solid parts of each piece of furniture, measured on its picture in pixels, where they meet the floor:
// [x, y, r] is a leg (a small circle), [x, y, rx, ry] is a base (an ellipse). Tables and chairs are solid only at
// their legs (walk between them, underneath); things without legs are solid across their base.
const PROP_SOLID = {
  armchair: [[17, 174, 7], [95, 203, 10], [190, 176, 8]],
  bath_bucket: [[90, 165, 66, 28]],
  bath_stool: [[26, 140, 9], [88, 168, 12], [137, 146, 7]],
  bathtub: [[62, 166, 12], [262, 166, 12]],
  bed: [[32, 286, 8], [272, 284, 8]],
  birdbath: [[91, 213, 42, 18]],
  book_stack: [[80, 137, 76, 32]],
  cat_bowl: [[75, 75, 71, 30]],
  coffee_table: [[10, 152, 7], [142, 210, 9], [252, 147, 7]],
  deckchair: [[8, 205, 6], [120, 267, 7], [205, 233, 6]],
  dining_chair: [[9, 260, 6], [76, 295, 6], [146, 258, 6]],
  dining_table: [[22, 213, 7], [146, 260, 7], [287, 163, 7], [176, 148, 5]],
  flour_sack: [[66, 167, 63, 26]],
  flowerpot: [[106, 230, 44, 19]],
  footstool: [[17, 141, 6], [108, 172, 7], [203, 141, 6]],
  garden_bench: [[24, 163, 7], [40, 133, 4], [255, 135, 4], [271, 163, 7]],
  highchair: [[7, 251, 5], [105, 286, 6], [193, 248, 5], [74, 208, 5]],
  houseplant: [[101, 254, 34, 14]],
  kitchen_chair: [[16, 221, 5], [73, 250, 5], [151, 234, 5], [86, 208, 5]],
  kitchen_table: [[38, 218, 17], [130, 268, 17], [281, 195, 17]],
  laundry_basket: [[105, 151, 88, 37]],
  pedal_bin: [[76, 190, 71, 30]],
  picnic_table: [[62, 219, 3], [76, 242, 3], [132, 242, 3], [149, 221, 3], [98, 236, 3]],
  rock: [[97, 114, 78, 33]],
  rubber_duck: [[64, 111, 60, 25]],
  saucepan: [[66, 104, 60, 25]],
  shampoo_bottle: [[66, 197, 62, 26]],
  stool: [[5, 228, 6], [38, 272, 7], [149, 258, 6], [117, 216, 6]],
  toilet_rolls: [[89, 148, 84, 35]],
  towel_rail: [[15, 243, 12], [170, 243, 12]],
  toy_blocks: [[64, 173, 49, 21]],
  tree_stump: [[95, 150, 52, 22]],
  watering_can: [[132, 141, 50, 21]],
  wheelbarrow: [[207, 195, 28, 10], [108, 220, 9]],
  gravestone: [[69, 156, 54, 13]],
  cross_grave: [[72, 186, 50, 11]],
  pumpkin: [[72, 112, 64, 17]],
  dead_tree: [[140, 334, 26, 10]],
  stone_bench: [[32, 84, 20, 6], [248, 84, 20, 6]],
  crypt: [[127, 232, 104, 22]],
  lamp_post: [[28, 286, 12, 5]],
  coffin: [[108, 128, 100, 32]],
  xmas_tree: [[119, 330, 44, 14]],
  snowman: [[88, 212, 52, 16]],
  sleigh: [[150, 166, 128, 14]],
  ginger_house: [[118, 180, 100, 22]],
  snow_pile: [[28, 30, 26, 7]],
  snowy_bench: [[26, 158, 7], [44, 128, 5], [280, 128, 5], [300, 158, 7]],
  xmas_lamp: [[24, 289, 13, 5]],
  present: [[65, 116, 56, 19]],
  candy_cane: [[42, 156, 16, 6]],
  rabbit_hutch: [[12, 192, 9], [111, 238, 9], [186, 208, 9]],
  giant_carrot: [[68, 240, 58, 14]],
  scarecrow: [[73, 266, 10, 5]],
  hay_bale: [[85, 115, 76, 24]],
  garden_sign: [[48, 195, 12, 5]],
  cabbage: [[88, 100, 70, 18]],
  turnip: [[44, 105, 26, 8]],
  lettuce: [[28, 52, 22, 7]],
  burrow: [[74, 66, 70, 13]],
};

// ---------- Stages ----------
// Every stage shares the same pace (how many frogs per second, and the minimum on screen, from time t)
// but has its own frogs, elite, swarms, rings, bosses, floor and furniture.
const PACE = [[0, 0.7, 10], [30, 1.2, 18], [60, 1.8, 30], [120, 3.0, 50], [180, 3.6, 70], [240, 4.2, 90],
  [300, 5.0, 110], [420, 6.0, 140], [540, 7.0, 170], [660, 8.0, 200], [780, 9.5, 240]];
// props: furniture images in art/props; s = world size per image pixel; under = you can walk underneath it (between its legs)
const STAGES = {
  house: {
    name: 'The House', icon: '🏠', floor: 'house',
    poster: ['tiggle', 'fig'], // the two frogs on the Get Ready picture
    blurb: 'Giant chairs, tables and beds to scurry under.',
    types: [{ tiggle: 1 }, { tiggle: 3, frighead: 1 }, { tiggle: 2, frighead: 2 }, { tiggle: 2, frighead: 1, fraggle: 2 },
      { fraggle: 3, frighead: 2, tilly: 1 }, { fraggle: 2, tilly: 1, fig: 1, sockle: 1 }, { tilly: 2, fig: 2, frighead: 2, mermiggle: 1, sockle: 2 },
      { fig: 2, tilly: 2, princess: 1.75, mermiggle: 1, sockle: 1 }, { fig: 3, princess: 2.75, tilly: 2, mermiggle: 1, sockle: 2 },
      { fig: 3, princess: 2.75, tilly: 3, fraggle: 2, mermiggle: 1, sockle: 1 }, { fig: 4, princess: 3.75, tilly: 3, mermiggle: 2, sockle: 2 }],
    elite: 'cino', swarm: ['frighead', 'fig'], swarmText: 'Here they come!', ring: 'chriggle', ringText: 'Carol singers! Surrounded!',
    bosses: ['rhubarb', 'peppermint', 'friggle'],
    bits: [{ id: 'toy_blocks', s: 1.2 }, { id: 'book_stack', s: 1.2 }, { id: 'houseplant', s: 1.15 }], // solid things dotted about (no walking under these)
    props: [{ id: 'armchair', s: 1.25, under: true }, { id: 'dining_table', s: 1.25, under: true }, { id: 'dining_chair', s: 1.25, under: true },
      { id: 'bed', s: 1.35, under: true }, { id: 'footstool', s: 1.3, under: true }, { id: 'coffee_table', s: 1.3, under: true }],
  },
  garden: {
    name: 'The Garden', icon: '🌷', floor: 'grass',
    poster: ['buzzle', 'toadstool'],
    blurb: 'Bees, snails and toadstools. Mind the fairy rings.',
    unlock: ['Survive 5 minutes in the House.', st => (st.bestStage.house || 0) >= 300],
    types: [{ tiggle: 1 }, { tiggle: 3, buzzle: 1 }, { tiggle: 2, buzzle: 2 }, { tiggle: 2, buzzle: 1, toadstool: 2 },
      { toadstool: 3, buzzle: 2, shelly: 1 }, { toadstool: 2, shelly: 1, fig: 1 }, { shelly: 2, fig: 2, buzzle: 2, mermiggle: 1 },
      { fig: 2, shelly: 2, toadstool: 2, mermiggle: 1 }, { fig: 3, toadstool: 3, shelly: 2, mermiggle: 1 },
      { fig: 3, toadstool: 3, shelly: 3, buzzle: 2, mermiggle: 1 }, { fig: 4, toadstool: 4, shelly: 3, mermiggle: 2 }],
    elite: 'gnorman', swarm: ['buzzle', 'fig'], swarmText: 'Buzz buzz!', ring: 'toadstool', ringText: 'Fairy ring! Surrounded!',
    bosses: ['rhubarb', 'prickles', 'lilypad'],
    bits: [{ id: 'rock', s: 1.3 }, { id: 'tree_stump', s: 1.3 }, { id: 'watering_can', s: 1.2 }],
    props: [{ id: 'garden_bench', s: 1.25, under: true }, { id: 'picnic_table', s: 1.25, under: true }, { id: 'deckchair', s: 1.25, under: true },
      { id: 'wheelbarrow', s: 1.3, under: true }, { id: 'flowerpot', s: 1.3 }, { id: 'birdbath', s: 1.3 }],
  },
  kitchen: {
    name: 'The Kitchen', icon: '🍳', floor: 'kitchen',
    poster: ['crumbs', 'jammy'],
    blurb: 'Biscuits, jam and a lot of tea. Something smells delicious.',
    unlock: ['Survive 5 minutes in the Garden.', st => (st.bestStage.garden || 0) >= 300],
    types: [{ crumbs: 1 }, { crumbs: 2.75, sprinkles: 1 }, { crumbs: 1.75, sprinkles: 2 }, { crumbs: 1.75, sprinkles: 0.9, teabag: 2 },
      { teabag: 3, sprinkles: 1.75, jammy: 1 }, { teabag: 2, jammy: 1, crumbs: 2 }, { jammy: 2, teabag: 2, sprinkles: 1.75, princess: 1 },
      { princess: 1.75, jammy: 2, teabag: 2, crumbs: 2 }, { princess: 2.75, jammy: 2, teabag: 3, crumbs: 2 },
      { princess: 2.75, jammy: 3, teabag: 3, sprinkles: 2 }, { princess: 3.75, jammy: 3, teabag: 4, crumbs: 2 }],
    elite: 'muffin', swarm: ['sprinkles', 'sprinkles'], swarmText: 'Sugar rush!', ring: 'crumbs', ringText: 'Crumbs everywhere! Surrounded!',
    bosses: ['peppermint', 'teapot', 'chef'],
    bits: [{ id: 'flour_sack', s: 1.25 }, { id: 'saucepan', s: 1.2 }, { id: 'pedal_bin', s: 1.2 }],
    props: [{ id: 'kitchen_table', s: 1.25, under: true }, { id: 'kitchen_chair', s: 1.25, under: true }, { id: 'stool', s: 1.25, under: true },
      { id: 'highchair', s: 1.25, under: true }, { id: 'cat_bowl', s: 1.3 }],
  },
  bath: {
    name: 'Bath Time', icon: '🛁', floor: 'bath',
    poster: ['duckle', 'bubbles'],
    blurb: 'Bubbles that pop into more bubbles, and an admiral in charge.',
    unlock: ['Survive 5 minutes in the Kitchen.', st => (st.bestStage.kitchen || 0) >= 300],
    types: [{ duckle: 1 }, { duckle: 3, bubbles: 1 }, { duckle: 2, bubbles: 2 }, { duckle: 2, bubbles: 1.75, mermiggle: 1 },
      { bubbles: 2.75, duckle: 2, sponge: 1 }, { bubbles: 1.75, sponge: 1, mermiggle: 1, tilly: 1 }, { sponge: 2, tilly: 2, duckle: 2, mermiggle: 1 },
      { tilly: 2, sponge: 2, bubbles: 1.75, mermiggle: 2 }, { tilly: 3, sponge: 2, bubbles: 2.75, mermiggle: 1 },
      { tilly: 3, sponge: 3, bubbles: 2.75, duckle: 2, mermiggle: 1 }, { tilly: 4, sponge: 3, bubbles: 3.75, mermiggle: 2 }],
    elite: 'sudsy', swarm: ['duckle', 'duckle'], swarmText: 'Rubber duck race!', ring: 'bubbles', ringText: 'Bubble trouble! Surrounded!',
    bosses: ['quack', 'splash', 'friggle'], summon: { friggle: 'duckle' },
    bits: [{ id: 'shampoo_bottle', s: 1.2 }, { id: 'toilet_rolls', s: 1.15 }, { id: 'bath_bucket', s: 1.15 }],
    props: [{ id: 'bathtub', s: 1.35, under: true }, { id: 'bath_stool', s: 1.3, under: true }, { id: 'towel_rail', s: 1.25, under: true },
      { id: 'laundry_basket', s: 1.3 }, { id: 'rubber_duck', s: 1.2 }],
  },
  graveyard: {
    name: 'The Graveyard', icon: '🪦', floor: 'grave', night: true,
    hard: { hp: 1.35, dmg: 1.25, rate: 1.15 }, // a hard stage: tougher frogs that hit harder, and more of them
    poster: ['skelefrog', 'boogle'],
    blurb: 'The hardest stage. Bones that get back up, see-through ghosts, and Zombiggle.',
    unlock: ['Survive 10 minutes at Bath Time.', st => (st.bestStage.bath || 0) >= 600],
    types: [{ skelefrog: 1 }, { skelefrog: 3, frighead: 1 }, { skelefrog: 2, frighead: 2, boogle: 1 }, { skelefrog: 2, boogle: 2, fraggle: 2 },
      { fraggle: 3, boogle: 2, mumble: 1 }, { fraggle: 2, mumble: 1, skelefrog: 2, boogle: 1 }, { mumble: 2, boogle: 2, fraggle: 2, skelefrog: 2 },
      { mumble: 2, boogle: 2, skelefrog: 3, fraggle: 2 }, { mumble: 3, boogle: 3, skelefrog: 3, fraggle: 2 },
      { mumble: 3, boogle: 3, skelefrog: 4, fraggle: 3 }, { mumble: 4, boogle: 4, skelefrog: 4, fraggle: 2 }],
    elite: 'digby', swarm: ['frighead', 'boogle'], swarmText: 'Whoooooo!', ring: 'skelefrog', ringText: "They're rising! Surrounded!",
    bosses: ['jack', 'frogula', 'zombiggle'],
    bits: [{ id: 'gravestone', s: 1.15 }, { id: 'cross_grave', s: 1.15 }, { id: 'pumpkin', s: 1.0 }],
    props: [{ id: 'crypt', s: 1.3 }, { id: 'stone_bench', s: 1.8, under: true }, { id: 'dead_tree', s: 1.3 }, { id: 'lamp_post', s: 1.2 }, { id: 'coffin', s: 1.2 }],
  },
  xmas: {
    name: 'Christmas Eve', icon: '🎄', floor: 'snow', snow: true,
    hard: { hp: 1.8, dmg: 1.5, rate: 1.3 }, // harder than the Graveyard: the toughest frogs, hitting hardest, and the most of them
    poster: ['chriggle', 'elfrog'],
    blurb: 'The hardest stage of all. Snowball fights, presents full of elves, and Father Frogmas.',
    unlock: ['Survive 5 minutes with any bunny.', st => st.bestTime >= 300],
    types: [{ snowfrog: 1 }, { snowfrog: 3, elfrog: 1 }, { snowfrog: 2, elfrog: 2, chriggle: 1 }, { chriggle: 2, elfrog: 2, gingerfrog: 2 },
      { gingerfrog: 2, chriggle: 2, prancer: 1, elfrog: 1 }, { gingerfrog: 2, prancer: 1, pressie: 1, chriggle: 2, snowfrog: 1 },
      { pressie: 1.5, prancer: 2, gingerfrog: 2, chriggle: 2, elfrog: 2 }, { pressie: 2, prancer: 2, gingerfrog: 3, chriggle: 2, snowfrog: 1 },
      { pressie: 2, prancer: 3, gingerfrog: 3, chriggle: 3, elfrog: 2 }, { pressie: 3, prancer: 3, gingerfrog: 3, chriggle: 3, snowfrog: 2 },
      { pressie: 3, prancer: 4, gingerfrog: 4, chriggle: 3, elfrog: 3 }],
    elite: 'nutcroaker', swarm: ['elfrog', 'prancer'], swarmText: ['Elves on the loose!', 'Reindeer stampede!'],
    ring: 'chriggle', ringText: "Chriggle Chraggle's carol singers! Surrounded!",
    bosses: ['abominable', 'baubelle', 'frogmas'],
    bits: [{ id: 'present', s: 1.0 }, { id: 'candy_cane', s: 1.0 }, { id: 'snow_pile', s: 1.6 }],
    props: [{ id: 'xmas_tree', s: 1.3 }, { id: 'snowy_bench', s: 1.3, under: true }, { id: 'snowman', s: 1.2 }, { id: 'sleigh', s: 1.2 },
      { id: 'ginger_house', s: 1.2 }, { id: 'xmas_lamp', s: 1.2 }],
  },  rabbit: {
    name: 'Rabbitpocalypse', icon: '🐇', floor: 'veg', secret: true, // stays hidden until it's unlocked
    hard: { hp: 1.3, dmg: 1.3, rate: 1.1 }, // late-game: tough, though not quite Christmas Eve
    poster: ['hopscotch', 'chomper'],
    blurb: 'The tables have turned: the bunnies are the baddies now. Burrows, carrots, a magician, a queen... and one very angry bunny.',
    unlock: ['Survive all 15 minutes at Christmas Eve.', st => (st.winsStage.xmas || 0) >= 1],
    types: [{ hopscotch: 1 }, { hopscotch: 3, dustbunny: 1 }, { hopscotch: 2, dustbunny: 2, chomper: 1 }, { hopscotch: 2, chomper: 2, jackalope: 1 },
      { jackalope: 2, chomper: 2, hocus: 1, hopscotch: 1 }, { chomper: 2, hocus: 1, eggbunny: 1, jackalope: 2 },
      { eggbunny: 1.5, hareington: 1, jackalope: 2, hocus: 1, hopscotch: 2 }, { hareington: 2, eggbunny: 2, chomper: 2, hocus: 1, jackalope: 2 },
      { hareington: 2, eggbunny: 2, jackalope: 3, hocus: 2, chomper: 2 }, { hareington: 3, eggbunny: 3, jackalope: 3, hocus: 2, chomper: 2 },
      { hareington: 3, eggbunny: 3, jackalope: 4, hocus: 2, chomper: 3 }],
    elite: 'bruiser', swarm: ['dustbunny', 'jackalope'], swarmText: ['Dust bunnies!', 'Jackalope stampede!'],
    ring: 'hopscotch', ringText: "They're popping out of their burrows! Surrounded!",
    bosses: ['thumper', 'rabbini', 'cottontail', 'raeboss'], bossTimes: [240, 480, 690, 840], // four bosses here, and the last one is... Rae?!
    bits: [{ id: 'turnip', s: 1.1 }, { id: 'lettuce', s: 1.7 }, { id: 'burrow', s: 1.2 }],
    props: [{ id: 'rabbit_hutch', s: 1.3, under: true }, { id: 'giant_carrot', s: 1.2 }, { id: 'scarecrow', s: 1.2 }, { id: 'hay_bale', s: 1.2 },
      { id: 'garden_sign', s: 1.2 }, { id: 'cabbage', s: 1.2 }],
  },

};
const BOSS_TIMES = [300, 600, 840];
// A stage's waves (from its types) and its one-off events. Also used for Randomiser's mixed-up stages (js/random.js).
function buildStage(S) {
  S.waves = PACE.map(([t, rate, min], i) => ({ t, rate, min, types: S.types[i] }));
  // One-off events: swarms fly straight across the screen, rings close in around you, elites and bosses drop treasure chests.
  const ev = S.events = [];
  for (let t = 120; t < 900; t += 60) if (t % 300) ev.push({ t, type: 'elite', enemy: S.elite });
  for (let t = 75; t < 900; t += 150) ev.push({ t, type: 'swarm', enemy: t < 400 ? S.swarm[0] : S.swarm[1], count: 30 + Math.floor(t / 15) });
  for (let t = 150; t < 900; t += 150) ev.push({ t, type: 'ring', enemy: S.ring, count: 32 + Math.floor(t / 20) });
  S.bosses.forEach((b, i) => ev.push({ t: (S.bossTimes || BOSS_TIMES)[i], type: 'boss', enemy: b, summon: S.summon && S.summon[b] }));
  ev.sort((a, b) => a.t - b.t);
}
for (const id in STAGES) { STAGES[id].id = id; buildStage(STAGES[id]); }
// Each stage's last boss (the House and Bath Time share Friggle Fraggle). Every outfit keeps a record of which stages it
// has beaten and which of these it has beaten, in normal and Grumpy Mode (Save.d.st.rec), with a badge for each full set.
const FINAL_BOSSES = [...new Set(Object.values(STAGES).map(S => S.bosses[S.bosses.length - 1]))];
const RECORD_BADGES = [
  { k: 's',  icon: '🏆', name: 'Beat every stage' },
  { k: 'b',  icon: '👑', name: 'Beat every final boss' },
  { k: 'gs', icon: '🏆', name: 'Beat every stage in Grumpy Mode', grumpy: true },
  { k: 'gb', icon: '👑', name: 'Beat every final boss in Grumpy Mode', grumpy: true },
];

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
  love:    { name: 'Head Over Heels',  with: 'might',  desc: 'A shower of hearts. Charms last longer and smitten frogs fight twice as hard.', add: { damage: 6, amount: 2, duration: 2 }, devoted: 2 },
  moth:    { name: 'Fright Night',     with: 'linger', desc: 'Clouds of moths, and fear is catching: a spooked frog spooks every frog it crashes into.', add: { damage: 5, amount: 2, duration: 1 }, spread: 0.5 },
  wool:    { name: "Cat's Cradle",     with: 'magnet', desc: 'Yarn that bounces on and on, tangling every frog it touches.', add: { damage: 8, amount: 1, pierce: 6 }, tangle: 2 },
  // Friggle Fraggle's frog toys
  tongue:  { name: 'Chameleon Tongue', with: 'magnet', desc: 'Three tongues at a time, much longer, and every lick slurps up the gems along it.', add: { damage: 10, amount: 2, area: 0.4 }, slurp: true },
  croak:   { name: 'Bullfrog Bellow',  with: 'might',  desc: 'An enormous croak with an echo. Everything it hits is stunned, soggy or not.', add: { damage: 12, area: 0.5 }, echo: true },
  rain:    { name: 'Thunderstorm',     with: 'linger', desc: 'Storm clouds follow him about, and lightning strikes the soggy baddies under them.', add: { damage: 5, amount: 1, area: 0.3 }, thunder: true },
  flies:   { name: 'Plague of Flies',  with: 'haste',  desc: 'When a pestered baddie falls, its flies split up and pester two more, and they nibble twice as fast.', add: { damage: 3, amount: 1 }, plague: true },
  tadpole: { name: 'Frogspawn',        with: 'maxhp',  desc: 'Every tadpole that hits something hatches two more.', add: { damage: 6, amount: 1 }, spawn: true },
  lily:    { name: 'Water Garden',     with: 'regen',  desc: 'The lily pads bloom into lotus flowers, and standing on one heals him.', add: { damage: 5, area: 0.4, duration: 1 }, heal: 3 },
  briefcase: { name: 'Hostile Takeover', with: 'armor', desc: 'Two briefcases at a time, spilling paperwork that stings everything it lands on.', add: { damage: 15, amount: 1, area: 0.3 }, papers: true },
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
const CORE_STAGES = ['house', 'garden', 'kitchen', 'bath']; // the first four stages (not the Graveyard)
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
  // Rosie and George are secret bunnies (`secret` in CHARACTERS): big, rare rewards, and nameless until found
  // (both leave out the Graveyard and Gecko: the first four stages are enough)
  r_tee:       ['Fill in every Frog Book page from the House, Garden, Kitchen and Bath Time.', st => BESTIARY.every(b => !CORE_STAGES.includes(frogHome(b.id).id) || st.seen[b.id])],
  g_moth:      ['Survive all 15 minutes in the House, Garden, Kitchen and Bath Time.', st => CORE_STAGES.every(id => (st.winsStage[id] || 0) >= 1)],
  r_goth:      ['Charm 300 frogs with Smitten (all runs together).', st => st.charms >= 300],
  r_sleepy:    ['Play 3 runs as Rosie.',                         st => (st.runsAs.rosie || 0) >= 3],
  r_teacher:   ['Reach level 30 as Rosie.',                      st => (st.bestLevel.rosie || 0) >= 30],
  r_cosplay:   ['Evolve Smitten.',                               st => !!st.evolved.love],
  r_fancy:     ['Survive all 15 minutes as Rosie.',              st => (st.wins.rosie || 0) >= 1],
  g_comfy:     ['Play 3 runs as George.',                        st => (st.runsAs.george || 0) >= 3],
  g_sleepy:    ['Spook 300 frogs with Spooked (all runs together).', st => st.spooks >= 300],
  g_work:      ['Reach level 30 as George.',                     st => (st.bestLevel.george || 0) >= 30],
  g_fancy:     ['Evolve Spooked.',                               st => !!st.evolved.moth],
  g_hero:      ['Survive all 15 minutes as George.',             st => (st.wins.george || 0) >= 1],
  // Christmas outfits: all earned at Christmas Eve (its own run stats: killsStage, bestStageAs 'stage:bunny')
  rae_xmas:    ['Make 1,000 frogs vanish at Christmas Eve (all runs together).', st => (st.killsStage.xmas || 0) >= 1000],
  w_xmas:      ['Survive 5 minutes at Christmas Eve as Willow.', st => (st.bestStageAs['xmas:willow'] || 0) >= 300],
  f_xmas:      ['Survive 5 minutes at Christmas Eve as Flopsy.', st => (st.bestStageAs['xmas:flopsy'] || 0) >= 300],
  r_xmas:      ['Survive 7:30 at Christmas Eve as Rosie.',       st => (st.bestStageAs['xmas:rosie'] || 0) >= 450],
  g_xmas:      ['Survive 7:30 at Christmas Eve as George.',      st => (st.bestStageAs['xmas:george'] || 0) >= 450],
  // Friggle Fraggle: beating Christmas Eve opens up a whole world of frogs (him, his toys and Rabbitpocalypse)
  fr_suit:     ['Survive all 15 minutes at Christmas Eve.',      st => (st.winsStage.xmas || 0) >= 1],
  fr_bare:     ['Play 3 runs as Friggle Fraggle.',               st => (st.runsAs.friggle || 0) >= 3],
  fr_bowtie:   ['Reach level 30 as Friggle Fraggle.',            st => (st.bestLevel.friggle || 0) >= 30],
  fr_gown:     ['Survive 10 minutes in Rabbitpocalypse.',        st => (st.bestStage.rabbit || 0) >= 600],
  fr_formal:   ['Survive all 15 minutes in Rabbitpocalypse.',    st => (st.winsStage.rabbit || 0) >= 1],
};

// ---------- Frog Book (bestiary) ----------
// Each frog's page fills in the first time you defeat one. Stars for defeating more of them (all runs together).
// Grouped by the stage they're first met in; where they turn up is worked out from STAGES (frogWhere).
const BESTIARY = [
  { id: 'tiggle',     bio: 'Always in a hurry, never sure where to. Wears his little tie to everything, including bed.' },
  { id: 'frighead',   bio: 'Just a head. Nobody knows where the rest of him went, and he would rather not talk about it.' },
  { id: 'fraggle',    bio: 'Dresses up as a skeleton every day, not just at Halloween. The little red heart is real, and it is enormous.' },
  { id: 'cino',       bio: 'Smells like a coffee shop. Struts about like he owns the place. Guards a treasure chest.' },
  { id: 'chriggle',   bio: 'Knows every word to every carol and will sing all of them at you, from every side, at once.' },
  { id: 'tilly',      bio: 'Fast asleep in her dressing gown. Sleepwalks with her arms out and sometimes stops for a little snooze.' },
  { id: 'fig',        bio: 'The fastest frog around. Leaves a rainbow behind him wherever he goes.' },
  { id: 'sockle',     bio: 'Lives in the odd sock that went missing from the wash. Hops everywhere, because the sock goes all the way up.' },
  { id: 'rhubarb',    bio: 'Takes his royal guard duty very seriously. Marches in perfectly straight lines, then stamps and charges.' },
  { id: 'mermiggle',  bio: 'Sparkly, sequinned and a bit of a show-off. Keeps her distance and spits water, then comes for a closer look.' },
  { id: 'princess',   bio: 'Royalty, in gingham pyjamas. Skips everywhere because walking is for peasants.' },
  { id: 'peppermint', bio: 'Baked fresh, iced by hand. Throws fans of spinning peppermint sweets and never runs out.' },
  { id: 'friggle',    bio: 'The big frog in charge of the whole Frogpocalypse. Calls for backup whenever things get tricky.' },
  { id: 'buzzle',     bio: 'Half frog, half bumblebee, all buzz. Arrives in clouds and has never once made any honey.' },
  { id: 'toadstool',  bio: 'Grew overnight in the flower bed. Likes to stand in circles with his friends, especially around you.' },
  { id: 'shelly',     bio: 'Carries her house on her back. Slow, but the shell takes a lot of the hits.' },
  { id: 'gnorman',    bio: 'Was a garden ornament for years. Got tired of fishing. Guards a treasure chest now instead.' },
  { id: 'prickles',   bio: 'Wears a hedgehog costume all year round. Marches in straight lines and charges, prickles first.' },
  { id: 'lilypad',    bio: 'Queen of the pond and everything around it. Calls in her bees when she needs a hand.' },
  { id: 'crumbs',     bio: 'Fell out of the biscuit tin and never went back. Leaves a trail of crumbs wherever he scurries.' },
  { id: 'sprinkles',  bio: 'Ate the sprinkles straight off the doughnut, then wore the doughnut. Has not stopped running since.' },
  { id: 'teabag',     bio: 'Terribly polite. Says sorry every time he bumps into you, and then bumps into you again.' },
  { id: 'jammy',      bio: 'Lives in a jam jar. Very sticky. The glass jar keeps a lot of the hits off.' },
  { id: 'muffin',     bio: 'Fresh out of the oven and very proud of his blueberries. Guards a treasure chest.' },
  { id: 'teapot',     bio: 'Always says the kettle has just boiled. Throws hot tea about the place, which is very bad manners.' },
  { id: 'chef',       bio: 'Runs the kitchen and shouts a lot. Calls in fresh biscuits whenever he is losing.' },
  { id: 'duckle',     bio: 'Never takes off the rubber ring. Skids across the wet floor in sudden zooms.' },
  { id: 'bubbles',    bio: 'Made of soap and good intentions. Pop him and you get two smaller Bubbles.' },
  { id: 'sponge',     bio: 'Soaks up water, bath foam and quite a lot of damage. Squelches when he walks.' },
  { id: 'sudsy',      bio: 'Had far too much bubble bath. Waves the back scrubber about. Guards a treasure chest.' },
  { id: 'quack',      bio: 'Not a duck. Will be very upset if you say he is a duck. Marches and charges.' },
  { id: 'splash',     bio: 'Commands the bath tub fleet, which is one toy boat. Fires broadsides of soap bubbles.' },
  { id: 'skelefrog',  bio: 'All bones and no stuffing. Falls to bits when you beat him, then pulls himself back together, unless you smash the pile first.' },
  { id: 'boogle',     bio: 'A very small ghost who says boo a lot. Fades away now and then, and your toys go straight through him.' },
  { id: 'mumble',     bio: 'Wrapped up for a long nap and still grumpy about being woken. The bandages soak up a lot of the hits.' },
  { id: 'digby',      bio: 'Digs holes all night and fills them in again in the morning. Grumbles constantly. Guards a treasure chest.' },
  { id: 'jack',       bio: 'Carved his own pumpkin and is very proud of it. Marches in straight lines and charges, grinning.' },
  { id: 'frogula',    bio: 'Has not seen the sun for three hundred years and is very pale about it. Throws swarms of bats.' },
  { id: 'zombiggle',  bio: 'Stitched back together more times than anyone can count. Raises skeletons from the ground, and will not stay down.' },
  { id: 'snowfrog',   bio: 'Built by somebody in the garden this morning and not at all happy about the carrot. Lobs snowballs from a safe distance.' },
  { id: 'elfrog',     bio: "One of Father Frogmas's little helpers. Very fast, very cheeky, and the bell on his hat gives him away every time." },
  { id: 'gingerfrog', bio: 'Freshly baked and still warm. Crumbles into two angry crumbs when you beat him.' },
  { id: 'pressie',    bio: "Don't open it before Christmas. Actually, don't open it at all: it's full of elves." },
  { id: 'prancer',    bio: 'Practising for the big night. Bounds about in sudden dashes and cannot stop himself.' },
  { id: 'nutcroaker', bio: 'Stands to attention all year and has finally been told to march. Very stiff, very proud, very hard to crack. Guards a treasure chest.' },
  { id: 'abominable', bio: 'Lives at the top of the snowy hill and is grumpy about everybody sledging on it. Marches and charges.' },
  { id: 'baubelle',   bio: "Fell off the top of the Christmas tree and is taking it out on everyone. Throws fans of glass baubles." },
  { id: 'frogmas',    bio: 'Has a list. You are not on the nice part of it. Calls in his elves whenever he is losing.' },
  { id: 'hopscotch',  bio: 'A scruffy little bunny who never walks anywhere. Hops in from all sides, and pops up out of burrows all round you.' },
  { id: 'dustbunny',  bio: 'Lives under the sofa. Nobody has hoovered there in years, and now there are thousands of them.' },
  { id: 'chomper',    bio: 'Will not let go of that carrot. Slow and round, and takes a lot of knocking over.' },
  { id: 'jackalope',  bio: 'Half bunny, half deer, all nonsense. Bounds about in sudden leaps and comes in stampedes.' },
  { id: 'hocus',      bio: "A magician's apprentice. Keeps a safe distance and flicks playing cards at you. Pick a card. Any card. Ow." },
  { id: 'eggbunny',   bio: 'Hatched out of an Easter egg and never quite got out. Crack the shell and three Dust Bunnies tumble out.' },
  { id: 'hareington', bio: 'A very serious knight with a wooden sword. The tin armour takes 20% off every hit.' },
  { id: 'bruiser',    bio: "The Queen's bouncer. Your name isn't on the list. Guards a treasure chest." },
  { id: 'thumper',    bio: 'Runs the warren like an army. Marches in straight lines, then stamps his foot and charges.' },
  { id: 'rabbini',    bio: 'The greatest magician in the burrow. Throws fans of playing cards and never runs out of tricks.' },
  { id: 'cottontail', bio: 'Queen of all the bunnies. Calls in her subjects whenever she needs a hand.' },
  { id: 'raeboss',    bio: 'The biggest, loudest bunny of all, and the real boss of the burrow. When she takes a deep breath, RUN.' },
  { id: 'gecko',      bio: 'Very shy. Looks around nervously and runs off if you get too close. Nobody knows where he keeps finding all those buttons.' },
];
// The first stage a frog turns up in (the Frog Book groups pages by it)
const SHY_HOME = { icon: '👀', name: 'Somewhere' };
function frogHome(id) {
  if (ENEMIES[id].shy) return SHY_HOME; // Gecko could be anywhere
  for (const sid in STAGES) { const S = STAGES[sid]; if (S.bosses.includes(id) || S.elite === id || S.events.some(e => e.enemy === id) || S.waves.some(w => w.types[id])) return S; }
  return STAGES.house;
}
// Where (and when) a frog turns up, worked out from the stages
function frogWhere(id) {
  const out = [], d = ENEMIES[id];
  for (const sid in STAGES) {
    const S = STAGES[sid], name = S.name.replace(/^The /, '');
    const bi = S.bosses.indexOf(id);
    if (bi >= 0) { out.push(`${name} boss at ${fmtTime((S.bossTimes || BOSS_TIMES)[bi])}`); continue; }
    if (S.elite === id) { out.push(`${name}, every minute from 2:00`); continue; }
    let t = Infinity;
    for (const w of S.waves) if (w.types[id]) { t = w.t; break; }
    for (const e of S.events) if (e.enemy === id) { t = Math.min(t, e.t); break; }
    if (t < Infinity) out.push(t ? `${name} from ${fmtTime(t)}` : `${name} from the start`);
  }
  return d.where || out.join(' · ') || (d.split ? '' : 'somewhere');
}
// Defeats needed for each of a frog's three stars
const BESTIARY_STARS = { normal: [10, 100, 1000], elite: [1, 10, 50], boss: [1, 3, 10] };
const BESTIARY_FIND_BONUS = 10; // shiny buttons for spotting a new frog
const starKind = e => e.boss || e.shy ? 'boss' : e.elite ? 'elite' : 'normal'; // Gecko is as rare as a boss
const frogStars = (id, n) => BESTIARY_STARS[starKind(ENEMIES[id])].filter(k => n >= k).length;
