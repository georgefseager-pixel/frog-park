/* Enemy definitions. Adding an enemy = one entry here + a sprite file.
 *   hp, interval (s between bites), windup (telegraph s), bite [min,max], enrageAt (HP fraction),
 *   enrageInterval, menus (rule-difficulty tiers per stack depth), semChance (chance a new rule is
 *   semantic, per depth), fields (preferred semantic fields, weighted), burn (field it likes to
 *   devour, and how strongly), reserve (fairness margin), exp (reward). */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  SH.ENEMIES = [
    {
      id: 'wolf', name: 'RIMEFANG', title: 'frost wolf of the Hushwood', sprite: 'wolf', theme: 'hushwood', level: 3,
      hp: 330, interval: 6.5, windup: 0.9, bite: [10, 14], enrageAt: 0.35, enrageInterval: 4.4,
      menus: [['easy'], ['easy'], ['easy', 'medium'], ['medium']],
      semChance: [0, 0.05, 0.15, 0.2],
      fields: { creature: 3, bodypart: 2, food: 1 },
      burn: { field: 'creature', bias: 0.6 }, reserve: 14, exp: 60,
      intro: 'A frost wolf blocks the path. Its weak points are carved in rime.',
      loot: 'Rime Fang',
    },
    {
      id: 'wight', name: 'GLOAMWIGHT', title: 'lantern-bearer of the barrows', sprite: 'wight', theme: 'barrow', level: 7,
      hp: 370, interval: 6.2, windup: 0.9, bite: [10, 14], enrageAt: 0.35, enrageInterval: 4.3,
      menus: [['easy'], ['easy', 'medium'], ['medium'], ['medium', 'hard']],
      semChance: [0.55, 0.45, 0.4, 0.35],
      fields: { dark: 3, myth: 2, feeling: 2, colour: 1, bright: 1, water: 1 },
      burn: { field: 'dark', bias: 0.8 }, reserve: 10, exp: 90,
      intro: 'A lantern sways in the dark. The Gloamwight hungers for meaning.',
      loot: 'Soul-Lantern Wick',
    },
    {
      id: 'wyrm', name: 'HOARTONGUE', title: 'the Unspoken, eater of words', sprite: 'wyrm', theme: 'spire', level: 12,
      hp: 440, interval: 6.0, windup: 0.9, bite: [11, 15], enrageAt: 0.35, enrageInterval: 4.0,
      menus: [['easy', 'medium'], ['medium'], ['medium', 'hard'], ['hard']],
      semChance: [0.25, 0.3, 0.4, 0.45],
      fields: { creature: 2, weapon: 2, water: 2, myth: 2, metal: 1, gem: 1, bird: 1 },
      burn: { field: 'myth', bias: 0.5 }, reserve: 8, exp: 140,
      intro: 'The ice speaks. Hoartongue has eaten every word but yours.',
      loot: 'The Unspoken Scale',
    },
  ];
  SH.enemyById = (id) => SH.ENEMIES.find((e) => e.id === id);
})(typeof window !== 'undefined' ? window : globalThis);
