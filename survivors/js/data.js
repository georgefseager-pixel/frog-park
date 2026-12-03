'use strict';
// All the tunable numbers live here: weapons, passives, characters, enemies and the wave schedule.

// ---------- Weapons ----------
// base: level 1 stats. levels[i]: what you gain going to level i+2 (added to the stat).
// area / speed are multipliers (1 = normal, so area: 0.2 means +20%); duration is in seconds.
const WEAPONS = {
  bolt: {
    name: 'Spark Bolt', icon: '⚡', desc: 'Fires at the nearest enemy.',
    base: { damage: 10, cooldown: 1.1, amount: 1, area: 1, speed: 1, pierce: 1, duration: 1.6, knockback: 1 },
    levels: [{ amount: 1 }, { cooldown: -0.2 }, { amount: 1 }, { damage: 10 }, { amount: 1 }, { pierce: 1 }, { damage: 10 }],
  },
  knife: {
    name: 'Throwing Knives', icon: '🗡️', desc: 'Fast blades thrown the way you are moving.',
    base: { damage: 7, cooldown: 0.9, amount: 1, area: 1, speed: 1, pierce: 1, duration: 1, knockback: 0.5 },
    levels: [{ amount: 1 }, { amount: 1, damage: 5 }, { amount: 1 }, { pierce: 1 }, { amount: 1 }, { amount: 1, damage: 5 }, { pierce: 1 }],
  },
  slash: {
    name: 'Cleaver Slash', icon: '⚔️', desc: 'Slashes to your side, through everything in the way.',
    base: { damage: 12, cooldown: 1.35, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 1 },
    levels: [{ amount: 1 }, { damage: 5 }, { damage: 5, area: 0.1 }, { damage: 5 }, { damage: 5, area: 0.1 }, { damage: 5 }, { damage: 5 }],
  },
  orbit: {
    name: 'Orbit Stones', icon: '🌀', desc: 'Stones circle around you for a while.',
    base: { damage: 10, cooldown: 3, amount: 1, area: 1, speed: 1, pierce: 999, duration: 3, knockback: 1.5 },
    levels: [{ amount: 1 }, { speed: 0.3, area: 0.25 }, { duration: 0.5, damage: 10 }, { amount: 1 }, { speed: 0.3, area: 0.25 }, { duration: 0.5, damage: 10 }, { amount: 1 }],
  },
  aura: {
    name: 'Thorn Aura', icon: '🌵', desc: 'Hurts enemies near you, over and over.',
    base: { damage: 5, cooldown: 0.75, amount: 1, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 0.35 },
    levels: [{ area: 0.2 }, { damage: 2 }, { cooldown: -0.1, damage: 1 }, { area: 0.2 }, { damage: 2 }, { area: 0.2 }, { damage: 3 }],
  },
  axe: {
    name: 'Hurl Axe', icon: '🪓', desc: 'Thrown high in an arc, cutting through crowds.',
    base: { damage: 20, cooldown: 2.2, amount: 1, area: 1, speed: 1, pierce: 3, duration: 3, knockback: 1 },
    levels: [{ amount: 1 }, { damage: 20 }, { pierce: 2 }, { amount: 1 }, { damage: 20 }, { pierce: 2 }, { damage: 20 }],
  },
  storm: {
    name: 'Storm Call', icon: '🌩️', desc: 'Lightning strikes random enemies on screen.',
    base: { damage: 15, cooldown: 2.6, amount: 2, area: 1, speed: 1, pierce: 999, duration: 1, knockback: 0 },
    levels: [{ amount: 1 }, { area: 0.25, damage: 10 }, { amount: 1 }, { area: 0.25, damage: 10 }, { amount: 1 }, { area: 0.25, damage: 10 }, { amount: 1 }],
  },
  pool: {
    name: 'Acid Flask', icon: '🧪', desc: 'Leaves a pool that hurts everything standing in it.',
    base: { damage: 8, cooldown: 3.8, amount: 1, area: 1, speed: 1, pierce: 999, duration: 2.5, knockback: 0 },
    levels: [{ amount: 1, area: 0.2 }, { damage: 5, duration: 0.5 }, { amount: 1, area: 0.2 }, { damage: 5, duration: 0.3 }, { amount: 1, area: 0.2 }, { damage: 5, duration: 0.3 }, { damage: 5 }],
  },
};
for (const id in WEAPONS) { WEAPONS[id].id = id; WEAPONS[id].max = WEAPONS[id].levels.length + 1; }

// ---------- Passive items ----------
const PASSIVES = {
  might:    { name: 'Power',       icon: '💪', max: 5, per: { might: 0.1 },     desc: '+10% damage' },
  armor:    { name: 'Plating',     icon: '🛡️', max: 5, per: { armor: 1 },       desc: 'Take 1 less damage per hit' },
  maxhp:    { name: 'Vitality',    icon: '❤️', max: 5, per: { maxHp: 20 },      desc: '+20 max health' },
  regen:    { name: 'Regrowth',    icon: '💚', max: 5, per: { recovery: 0.3 },  desc: 'Heal 0.3 health per second' },
  haste:    { name: 'Haste',       icon: '⏱️', max: 5, per: { cooldown: -0.08 }, desc: 'Weapons fire 8% more often' },
  reach:    { name: 'Reach',       icon: '⭕', max: 5, per: { area: 0.1 },      desc: '+10% weapon area' },
  swift:    { name: 'Swiftness',   icon: '👟', max: 5, per: { speed: 0.1 },     desc: '+10% move speed' },
  linger:   { name: 'Persistence', icon: '⏳', max: 5, per: { duration: 0.15 }, desc: 'Weapon effects last 15% longer' },
  multi:    { name: 'Multishot',   icon: '➕', max: 2, per: { amount: 1 },      desc: '+1 projectile for every weapon' },
  magnet:   { name: 'Attractor',   icon: '🧲', max: 5, per: { magnet: 0.4 },    desc: '+40% pickup range' },
  wisdom:   { name: 'Wisdom',      icon: '📖', max: 5, per: { growth: 0.1 },    desc: '+10% experience' },
};
for (const id in PASSIVES) PASSIVES[id].id = id;

const MAX_WEAPONS = 6, MAX_PASSIVES = 6;

// ---------- Rae Rabbit ----------
// Pixel art from PixelLab: art/rae.png is a grid of 84x84 cells, one row per direction
// (in RAE.dirs order), column 0 = standing still, columns 1-8 = the walk cycle.
const RAE = {
  src: 'art/rae.png', cell: 84, walkFrames: 8, walkFps: 10,
  dirs: ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'],
  scale: 0.8,   // world units per sprite pixel (she's about 50 units tall)
  liftY: 6,     // draw the sprite this far up so her feet sit on the player's position
};

// Starting kits: Rae picks one weapon to start the run with, each with a small perk.
const KITS = [
  { weapon: 'slash', bonus: { armor: 1, maxHp: 20 },     desc: 'Tough: +1 armor, +20 health.' },
  { weapon: 'bolt',  bonus: { cooldown: -0.1 },          desc: 'Weapons fire 10% faster.' },
  { weapon: 'knife', bonus: { speed: 0.15 },             desc: '15% faster on foot.' },
  { weapon: 'aura',  bonus: { recovery: 0.4, area: 0.1 }, desc: 'Slowly heals, +10% area.' },
];

// ---------- Enemies: the frogs ----------
// hp scales up over time (see Enemies.spawn). xp = value of the gem dropped.
// art: PixelLab sprite sheet, one row of cells: column 0 standing, then the move frames (facing
// right; mirrored in code when moving left), played forwards then backwards. footY = the pixel row of the feet in a cell,
// scale = world units per sprite pixel. Enemies without art use the placeholder `shape`.
const ENEMIES = {
  tiggle:   { name: 'Tiggle Taggle',    hp: 8,  speed: 50, dmg: 6,  r: 11, xp: 1, color: '#8fcf4a', shape: 'blob',
              art: { src: 'art/tiggle.png', frames: 8, fps: 12, scale: 0.75, footY: 58, hop: true } },
  frighead: { name: 'Frighead',         hp: 5,  speed: 88, dmg: 4,  r: 10, xp: 1, color: '#8fcf4a', shape: 'bat', wobble: true, float: true,
              art: { src: 'art/frighead.png', frames: 0, scale: 0.6 } },
  fraggle:  { name: 'Fraggle Friggle',  hp: 18, speed: 60, dmg: 8,  r: 13, xp: 2, color: '#4a4a4a', shape: 'skull',
              art: { src: 'art/fraggle.png', frames: 8, fps: 10, scale: 0.6, footY: 77 } },
  tilly:    { name: 'Tilly Tealbottom', hp: 55, speed: 38, dmg: 12, r: 18, xp: 3, color: '#4cc3d6', shape: 'brute', kb: 0.5, sleepy: true,
              art: { src: 'art/tilly.png', frames: 8, fps: 7, scale: 0.85, footY: 72 } },
  wisp:  { hp: 30,   speed: 76, dmg: 10, r: 12, xp: 2,   color: '#4fc3d9', shape: 'wisp' },
  elite: { hp: 400,  speed: 52, dmg: 18, r: 30, xp: 40,  color: '#e0b030', shape: 'brute', kb: 0.15, elite: true },
  boss:  { hp: 3000, speed: 60, dmg: 28, r: 46, xp: 150, color: '#c22a4a', shape: 'boss',  kb: 0,    boss: true },
};
for (const id in ENEMIES) ENEMIES[id].id = id;

// ---------- Wave schedule ----------
// From time t (seconds): which enemies spawn (weighted), how many per second, and the minimum on screen.
const WAVES = [
  { t: 0,   types: { tiggle: 1 },                       rate: 0.7, min: 10 },
  { t: 30,  types: { tiggle: 3, frighead: 1 },               rate: 1.2, min: 18 },
  { t: 60,  types: { tiggle: 2, frighead: 2 },               rate: 1.8, min: 30 },
  { t: 120, types: { tiggle: 2, frighead: 1, fraggle: 2 },     rate: 3.0, min: 50 },
  { t: 180, types: { fraggle: 3, frighead: 2, tilly: 1 },    rate: 3.6, min: 70 },
  { t: 240, types: { fraggle: 2, tilly: 1, wisp: 1 },   rate: 4.2, min: 90 },
  { t: 300, types: { tilly: 2, wisp: 2, frighead: 2 },     rate: 5.0, min: 110 },
  { t: 420, types: { wisp: 2, tilly: 2, fraggle: 2 },   rate: 6.0, min: 140 },
  { t: 540, types: { wisp: 3, tilly: 3, frighead: 2 },     rate: 7.0, min: 170 },
  { t: 660, types: { wisp: 3, tilly: 4, fraggle: 2 },   rate: 8.0, min: 200 },
  { t: 780, types: { wisp: 4, tilly: 4, frighead: 3 },     rate: 9.5, min: 240 },
];

// One-off events: swarms fly straight across the screen, rings close in around you,
// elites and bosses drop treasure chests.
const EVENTS = [];
for (let t = 120; t < 900; t += 60) if (t % 300) EVENTS.push({ t, type: 'elite' });
for (let t = 75; t < 900; t += 150) EVENTS.push({ t, type: 'swarm', enemy: t < 400 ? 'frighead' : 'wisp', count: 30 + Math.floor(t / 15) });
for (let t = 150; t < 900; t += 150) EVENTS.push({ t, type: 'ring', enemy: t < 300 ? 'tiggle' : t < 600 ? 'fraggle' : 'tilly', count: 32 + Math.floor(t / 20) });
EVENTS.push({ t: 300, type: 'boss' }, { t: 600, type: 'boss' }, { t: 840, type: 'boss' });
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
