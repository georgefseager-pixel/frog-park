// near/far: aim changes with distance. [distance, change] points, straight lines between them.
export const WEAPONS = {
  shotgun: { name: 'Breaching shotgun', dmg: [4, 6], crit: 15, critDmg: 3, ammo: 3, range: 11, curve: [[1, 25], [3, 15], [5, 0], [8, -25], [12, -45]], shots: 1, sound: 'shotgun' },
  rifle:   { name: 'Marksman rifle',    dmg: [3, 5], crit: 15, critDmg: 3, ammo: 3, range: 16, curve: [[1, -20], [3, -5], [5, 0], [12, 0], [16, -10]], shots: 1, sound: 'rifle' },
  lmg:     { name: 'Support gun',       dmg: [3, 4], crit: 5,  critDmg: 2, ammo: 4, range: 13, curve: [[1, 5], [4, 5], [8, 0], [13, -15]], shots: 5, sound: 'lmg' },
  smg:     { name: 'Compact carbine',   dmg: [2, 4], crit: 10, critDmg: 2, ammo: 4, range: 12, curve: [[1, 20], [4, 12], [7, 0], [12, -20]], shots: 3, sound: 'smg' },
  dust:    { name: 'Wing dust',         dmg: [1, 3], crit: 5,  critDmg: 1, ammo: 99, range: 10, curve: [[1, 10], [6, 0], [12, -15]], shots: 1, sound: 'dust' },
  pistols: { name: 'Twin sidearms',     dmg: [2, 4], crit: 20, critDmg: 2, ammo: 4, range: 11, curve: [[1, 22], [4, 12], [7, -5], [11, -30]], shots: 2, sound: 'smg' },
  carbine: { name: 'Burst rifle',       dmg: [3, 4], crit: 10, critDmg: 2, ammo: 3, range: 14, curve: [[1, 5], [5, 5], [10, 0], [14, -15]], shots: 3, sound: 'lmg' },
  launcher: { name: 'Drum launcher',    dmg: [3, 4], crit: 10, critDmg: 2, ammo: 3, range: 14, curve: [[1, 5], [5, 5], [10, 0], [14, -15]], shots: 3, sound: 'lmg' },
  silk:    { name: 'Silk',              dmg: [1, 2], crit: 0,  critDmg: 0, ammo: 99, range: 9, curve: [[1, 10], [6, 0], [9, -10]], shots: 1, sound: 'dust', webs: true },
  sting:   { name: 'Sting',             dmg: [1, 3], crit: 5,  critDmg: 1, ammo: 99, range: 9, curve: [[1, 10], [6, 0], [9, -10]], shots: 1, sound: 'sting', venom: true },
};
