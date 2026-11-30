/* Enemy definitions. Adding an enemy = one entry here + a sprite file.
 *   hp, interval (s between bites), windup (telegraph s), bite [min,max], enrageAt (HP fraction),
 *   enrageInterval, maxRules (stack size that overloads: 3 for these early foes, 4 for later ones),
 *   minKnown (well-known words that must still fit at each stack depth), minDensity
 *   (findability per depth: answers as a share of the words the stack's best one or two cue rules
 *   bring to mind; see rules.js), avoid (rule kinds this foe never uses), bindShare
 *   (how much weighted damage fills the BIND bar; lower = easier), menus (rule-difficulty tiers per stack depth), semChance (chance a new rule is
 *   semantic, per depth), fields (preferred semantic fields, weighted), burn (field it likes to
 *   devour, and how strongly), reserve (fairness margin), exp (reward).
 *   kin: once bound, how it fights for you: its theme (words in that field power it up) and its
 *   HP as a share of Wren's max HP. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  SH.ENEMIES = [
    {
      id: 'jelly', kin: { theme: 'sweet', hp: 0.5 }, name: 'JELLY SLIME', title: 'a bubblegum slime with bunny ears', sprite: 'jelly', theme: 'meadow', level: 3,
      hp: 330, interval: 9.5, windup: 1.3, bite: [10, 14], enrageAt: 0.35, enrageInterval: 7.0,
      maxRules: 3, minKnown: [90, 45, 26, 16], minDensity: [0, 0.25, 0.12, 0.08], avoid: ['rare', 'same'], bindShare: 0.35,
      menus: [['easy'], ['easy'], ['easy', 'medium'], ['medium']],
      semChance: [0, 0.05, 0.15, 0.2],
      fields: { food: 3, fruit: 2, sweet: 2, drink: 1, creature: 1, bug: 1, vegetable: 1, family: 1, game: 1, weather: 1 },
      burn: { field: 'food', bias: 0.6 }, reserve: 14, exp: 60,
      intro: 'A jelly slime boings out of the clover!',
      loot: 'Bunny Jelly',
    },
    {
      id: 'moss', kin: { theme: 'plant', hp: 0.6 }, name: 'SPOTCAP', title: 'a grumpy mushroom with moss on its cap', sprite: 'moss', theme: 'glade', level: 7,
      hp: 370, interval: 9.0, windup: 1.2, bite: [10, 14], enrageAt: 0.35, enrageInterval: 6.6,
      maxRules: 3, minKnown: [80, 40, 22, 14], minDensity: [0, 0.2, 0.08, 0.05], avoid: ['rare', 'same'], bindShare: 0.4,
      menus: [['easy'], ['easy', 'medium'], ['medium'], ['medium', 'hard']],
      semChance: [0.55, 0.45, 0.4, 0.35],
      fields: { flower: 2, tree: 2, feeling: 3, bug: 2, land: 2, colour: 1, bird: 1, bright: 1, weather: 1, sound: 1, magic: 1 },
      burn: { field: 'feeling', bias: 0.8 }, reserve: 10, exp: 90,
      intro: 'A grumpy mushroom stomps out of the moss.',
      loot: 'Lucky Sprout',
    },
    {
      id: 'king', kin: { theme: 'flower', hp: 0.7 }, name: 'BEE QUEEN', title: 'queen of Honey Hill', sprite: 'king', theme: 'hill', level: 12,
      hp: 440, interval: 8.5, windup: 1.1, bite: [11, 15], enrageAt: 0.35, enrageInterval: 6.2,
      maxRules: 3, minKnown: [70, 35, 18, 12], minDensity: [0, 0.1, 0.05, 0.03], bindShare: 0.5,
      menus: [['easy', 'medium'], ['medium'], ['medium', 'hard'], ['hard']],
      semChance: [0.25, 0.3, 0.4, 0.45],
      fields: { myth: 2, gem: 2, music: 2, magic: 2, food: 2, sweet: 1, space: 1, dance: 1, job: 1, sport: 1, sealife: 1, metal: 1, creature: 1 },
      burn: { field: 'bright', bias: 0.5 }, reserve: 8, exp: 140,
      intro: 'The Bee Queen buzzes down. She has eaten every word on the hill.',
      loot: 'Golden Crown Crumb',
    },
    {
      // a moth that forgot what it was while circling a picnic lantern in the glade, and became both
      id: 'moth', kin: { theme: 'bright', hp: 0.45 }, name: 'LANTERNMOTH', title: 'a sleepy moth with a lantern for a belly', sprite: 'moth', theme: 'glade', level: 5,
      hp: 350, interval: 9.2, windup: 1.5, bite: [9, 13], enrageAt: 0.35, enrageInterval: 6.8,
      maxRules: 3, minKnown: [85, 42, 24, 15], minDensity: [0, 0.22, 0.1, 0.06], avoid: ['rare', 'same'], bindShare: 0.4,
      // its FLARE: as it winds up to bite, its lantern blazes; a word cast then (a parry) fills BIND twice as fast
      parryBind: 2,
      menus: [['easy'], ['easy', 'medium'], ['easy', 'medium'], ['medium']],
      semChance: [0.45, 0.4, 0.35, 0.3],
      fields: { bright: 3, space: 2, weather: 2, colour: 1, plant: 1, bug: 1 },
      burn: { field: 'bright', bias: 0.8 }, reserve: 12, exp: 75,
      intro: 'A soft glow drifts out of the dark between the trees...',
      loot: 'Glowing Wick',
    },
    {
      // a snail that crawled into a picnic teacup to keep out of the rain, and forgot which was which
      id: 'snail', kin: { theme: 'drink', hp: 0.6 }, name: 'TEACUP SNAIL', title: 'a slow, sleepy snail with a teacup for a shell', sprite: 'snail', theme: 'rain', level: 5, gait: 'crawl',
      // slow but heavy: long gaps between bites and a long, easy-to-read wind-up, but each bite really hurts
      hp: 345, interval: 13.5, windup: 2.2, bite: [16, 21], enrageAt: 0.35, enrageInterval: 10.5,
      maxRules: 3, minKnown: [85, 42, 24, 15], minDensity: [0, 0.22, 0.1, 0.06], avoid: ['rare', 'same'], bindShare: 0.4,
      menus: [['easy'], ['easy', 'medium'], ['easy', 'medium'], ['medium']],
      semChance: [0.45, 0.4, 0.35, 0.3],
      fields: { drink: 3, sweet: 3, food: 2, flower: 1, colour: 1, family: 1, feeling: 1 },
      burn: { field: 'drink', bias: 0.8 }, reserve: 12, exp: 75,
      intro: 'Something slurps in the long grass. A teacup is slowly coming this way...',
      loot: 'Rose Teacup Chip',
    },
    {
      // a frog that sat in a puddle so long it forgot it wasn't one
      id: 'frog', kin: { theme: 'water', hp: 0.5 }, name: 'PUDDLE FROG', title: 'a chubby frog with a raindrop on its head', sprite: 'frog', theme: 'rain', level: 4, gait: 'hop',
      // quick and light: short gaps, a short wind-up, small bites
      hp: 330, interval: 6.4, windup: 0.95, bite: [6, 9], enrageAt: 0.35, enrageInterval: 4.9,
      maxRules: 3, minKnown: [88, 44, 25, 16], minDensity: [0, 0.24, 0.11, 0.07], avoid: ['rare', 'same'], bindShare: 0.38,
      menus: [['easy'], ['easy', 'medium'], ['easy', 'medium'], ['medium']],
      semChance: [0.4, 0.35, 0.3, 0.25],
      fields: { water: 3, weather: 3, bug: 2, creature: 1, plant: 1, sound: 1, colour: 1 },
      burn: { field: 'water', bias: 0.8 }, reserve: 12, exp: 70,
      intro: 'SPLOSH! A frog leaps out of a puddle!',
      loot: 'Raindrop Pearl',
    },
  ];
  SH.enemyById = (id) => SH.ENEMIES.find((e) => e.id === id);
})(typeof window !== 'undefined' ? window : globalThis);
