// Items, synergies and the stats they add up to.
// Each item only changes numbers and flags on S; the game reads S everywhere.

export const ITEMS = [
  { id: 'carrot', icon: '🥕', name: 'Big Carrot', desc: 'Your sword is now a giant carrot. Much longer.', apply: S => { S.len *= 1.45; S.blade = 'carrot'; } },
  { id: 'knife', icon: '🧈', name: 'Butter Knife', desc: 'Short, quick and extra sharp.', apply: S => { S.len *= 0.72; S.dmg *= 1.6; S.turn *= 2; S.hitCd *= 0.8; if (S.blade === 'sword') S.blade = 'knife'; } },
  { id: 'twin', icon: '⚔️', name: 'Twin Blade', desc: 'A second sword sticks out behind you.', apply: S => { S.twin = true; } },
  { id: 'fork', icon: '🔱', name: 'Fork', desc: 'Two extra prongs either side of every blade.', apply: S => { S.fork = true; } },
  { id: 'prop', icon: '🌀', name: 'Propeller Hat', desc: 'Let go of aim and your sword spins by itself.', apply: S => { S.spin = 8; } },
  { id: 'rubber', icon: '🏓', name: 'Rubber Sword', desc: 'Huge knockback. Enemies get hurt when they slam into walls.', apply: S => { S.kb *= 3; S.rubber = true; } },
  { id: 'wand', icon: '⭐', name: 'Star Wand', desc: 'Every sword tip shoots stars.', apply: S => { S.beam = true; } },
  { id: 'fire', icon: '🌶️', name: 'Hot Sauce', desc: 'Your sword sets enemies on fire.', apply: S => { S.fire = true; } },
  { id: 'ice', icon: '🍧', name: 'Ice Lolly', desc: 'Your sword chills. Chilled enemies shatter into icy shards.', apply: S => { S.ice = true; } },
  { id: 'zap', icon: '🧦', name: 'Static Sock', desc: 'Hits zap across to nearby enemies.', apply: S => { S.zap += 2; } },
  { id: 'sour', icon: '🍋', name: 'Sour Candy', desc: 'Hits poison. Poison stacks up.', apply: S => { S.sour = true; } },
  { id: 'popper', icon: '🎉', name: 'Party Popper', desc: 'Enemies pop when they die, hurting everything nearby.', apply: S => { S.popper = true; } },
  { id: 'fangs', icon: '🧛', name: 'Plastic Fangs', desc: 'Every 10 enemies you cut heals half a heart.', apply: S => { S.vamp = true; } },
  { id: 'cookie', icon: '🍪', name: 'Growth Cookie', desc: 'Bigger Rae, bigger sword, one more heart. A bit slower.', apply: S => { S.size *= 1.35; S.swordSize *= 1.3; S.maxHp += 2; S.speed *= 0.9; S.dmg *= 1.15; } },
  { id: 'tea', icon: '🍵', name: 'Shrink Tea', desc: 'Tiny Rae, same sword. Faster and harder to hit.', apply: S => { S.size *= 0.62; S.speed *= 1.2; } },
  { id: 'shoes', icon: '👟', name: 'Zoomy Shoes', desc: 'Run a lot faster.', apply: S => { S.speed *= 1.3; S.shoes = true; } },
  { id: 'collar', icon: '📌', name: 'Spiky Collar', desc: 'Touching you hurts. Getting hurt blasts everything nearby.', apply: S => { S.thorns = true; } },
  { id: 'locket', icon: '💖', name: 'Heart Locket', desc: 'Two more hearts.', apply: S => { S.maxHp += 4; } },
  { id: 'bubble', icon: '🫧', name: 'Bubble', desc: 'Blocks the first hit in every room.', apply: S => { S.shield = true; } },
  { id: 'bee', icon: '🐝', name: 'Bee Friend', desc: 'A bee circles you and stings. It copies your sword\'s powers.', apply: S => { S.bees += 1; } },
  { id: 'baby', icon: '🐇', name: 'Baby Bun', desc: 'A little bun follows you with her own little sword.', apply: S => { S.baby = true; } },
  { id: 'crown', icon: '👑', name: 'Crown', desc: 'Much more damage while your hearts are full.', apply: S => { S.crown = true; } },
  { id: 'shades', icon: '🕶️', name: 'Cool Shades', desc: 'Lots of critical hits.', apply: S => { S.crit += 0.22; S.critMult += 1; } },
  { id: 'wizard', icon: '🧙', name: 'Wizard Hat', desc: 'Your sword tip leaves a trail of magic that hurts.', apply: S => { S.trail = true; } },
  { id: 'daisy', icon: '🌼', name: 'Dizzy Daisy', desc: 'The faster you swing, the harder you hit.', apply: S => { S.dizzy = true; } },
  { id: 'heavy', icon: '🏋️', name: 'Heavy Hilt', desc: 'Double damage and a wider blade, but it turns slowly.', apply: S => { S.dmg *= 2; S.turn *= 0.3; S.width *= 1.4; S.heavy = true; } },
  { id: 'feather', icon: '🪶', name: 'Feather', desc: 'Your sword turns instantly and hits more often.', apply: S => { S.turn *= 4; S.hitCd *= 0.7; } },
  { id: 'bell', icon: '🔔', name: 'Echo Bell', desc: 'Hits sometimes ring out a second time.', apply: S => { S.echo = true; } },
  { id: 'clover', icon: '🍀', name: 'Lucky Clover', desc: 'More hearts drop, more crits, more surprise items.', apply: S => { S.luck += 0.15; S.crit += 0.1; } },
  { id: 'jar', icon: '🍯', name: 'Honey Jar', desc: 'Enemies leave sticky honey that slows the others. It copies your sword\'s powers.', apply: S => { S.jar = true; } },
  { id: 'cloud', icon: '🌩️', name: 'Pet Cloud', desc: 'A little cloud follows you and zaps enemies.', apply: S => { S.cloud = true; } },
  { id: 'mirror', icon: '🪞', name: 'Mirror Polish', desc: 'Your sword bounces enemy shots straight back.', apply: S => { S.mirror = true; } },
  { id: 'glass', icon: '🔮', name: 'Glass Sword', desc: 'Triple damage. But you take double.', apply: S => { S.dmg *= 3; S.dmgTaken *= 2; S.glass = true; } },
  { id: 'cake', icon: '🎂', name: 'Birthday Cake', desc: 'Everything gets a little better. One more heart.', apply: S => { S.dmg *= 1.2; S.speed *= 1.1; S.len *= 1.1; S.maxHp += 2; } },
];
export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));

export const SYNERGIES = [
  { id: 'steam', needs: ['fire', 'ice'], name: 'Steam Blade', desc: 'Hot and cold together: hits burst into scalding steam.' },
  { id: 'boom', needs: ['fire', 'sour'], name: 'Boom Sauce', desc: 'Poisoned enemies explode when they die.' },
  { id: 'storm', needs: ['zap', 'cloud'], name: 'Storm Front', desc: 'Your cloud zaps three times as fast, and it chains.' },
  { id: 'blender', needs: ['twin', 'prop'], name: 'Blender', desc: 'Your spinning swords go much faster.', apply: S => { S.spin *= 1.7; } },
  { id: 'fireworks', needs: ['popper', 'wand'], name: 'Fireworks', desc: 'Every pop shoots out a ring of stars.' },
  { id: 'royal', needs: ['crown', 'baby'], name: 'Royal Guard', desc: 'Baby Bun gets a full-size sword.' },
  { id: 'cannon', needs: ['carrot', 'wand'], name: 'Carrot Cannon', desc: 'You shoot big carrots that go straight through enemies.' },
  { id: 'hive', needs: ['bee', 'jar'], name: 'Beehive', desc: 'Two more bees move in.', apply: S => { S.bees += 2; } },
  { id: 'wobble', needs: ['cookie', 'tea'], name: 'Mixed Messages', desc: 'Small body, enormous sword.', apply: S => { S.swordSize *= 1.3; } },
  { id: 'disco', needs: ['shades', 'daisy'], name: 'Disco Bun', desc: 'Critical hits hit everything nearby too.' },
];

export function computeStats(owned) {
  const S = {
    maxHp: 6, speed: 4.4, dmg: 3.5, len: 1.7, width: 0.3, turn: 14, kb: 6, hitCd: 0.3,
    crit: 0.04, critMult: 2, size: 1, swordSize: 1, dmgTaken: 1, spin: 0, bees: 0, zap: 0, luck: 0,
    blade: 'sword', syn: {},
  };
  for (const id of owned) ITEM[id].apply(S);
  for (const s of SYNERGIES) if (s.needs.every(n => owned.includes(n))) { S.syn[s.id] = true; if (s.apply) s.apply(S); }
  let blades = [{ off: 0, len: 1, dmg: 1 }];
  if (S.twin) blades.push({ off: Math.PI, len: 1, dmg: 1 });
  if (S.fork) blades = blades.flatMap(b => [b, { off: b.off + 0.5, len: 0.8, dmg: 0.6 }, { off: b.off - 0.5, len: 0.8, dmg: 0.6 }]);
  S.blades = blades;
  S.maxHp = Math.min(S.maxHp, 20);
  return S;
}
