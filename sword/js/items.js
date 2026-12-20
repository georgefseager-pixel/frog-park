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
  { id: 'piggybank', name: 'Piggy Bank', desc: 'Twice the coins. The more coins you hold, the harder you hit.', apply: S => { S.piggy = true; } },
  { id: 'cake', icon: '🎂', name: 'Birthday Cake', desc: 'Everything gets a little better. One more heart.', apply: S => { S.dmg *= 1.2; S.speed *= 1.1; S.len *= 1.1; S.maxHp += 2; } },

  // Boss items: each one turns up (in this run and every run after) once that boss has been beaten for the first time.
  { id: 'tie', boss: 'friggle', name: 'Office Tie', desc: 'Team building! Every hit also hurts every other frog in the room a bit.', apply: S => { S.tie = true; } },
  { id: 'shadow', boss: 'fraggle', name: 'Evil Twin', desc: 'A wicked shadow Rae copies you from the far side of the room, sword and all.', apply: S => { S.shadow = true; } },
  { id: 'hanky', boss: 'gecko', name: 'Shy Hanky', desc: 'Too shy to get hit: sometimes you vanish in a puff instead, and the puff goes bang.', apply: S => { S.hanky = true; } },
  { id: 'espresso', boss: 'cino', name: 'Triple Espresso', desc: 'Far too much coffee. Everything is faster, and you spill hot coffee everywhere.', apply: S => { S.speed *= 1.35; S.turn *= 1.6; S.hitCd *= 0.7; S.espresso = true; } },
  { id: 'cracker', boss: 'chriggle', name: 'Christmas Cracker', desc: 'Pull a cracker in every room: a surprise item that lasts until the room is clear.', apply: S => { S.cracker = true; } },
  { id: 'kiss', boss: 'princess', name: 'Magic Kiss', desc: 'Hits sometimes turn frogs back into harmless tadpoles. Bosses just blush.', apply: S => { S.kiss = true; } },
  { id: 'tiedye', boss: 'rhubarb', name: 'Tie-Dye Shirt', desc: 'Your sword goes fire, ice, sour, zap, fire, ice, sour, zap, one a second.', apply: S => { S.tiedye = true; } },
  { id: 'tongue', boss: 'tilly', name: 'Frog Tongue', desc: 'A sticky tongue snaps at frogs, yanks them onto your sword, and swallows little ones whole.', apply: S => { S.tongue = true; } },
  { id: 'tail', boss: 'mermiggle', name: 'Mermaid Tail', desc: 'Swim through ponds! You\'re quicker in water and blow bubbles at frogs.', apply: S => { S.swim = true; } },
  { id: 'rainbow', boss: 'fig', name: 'Rainbow Road', desc: 'You leave a rainbow behind you. Frogs that touch it get muddled and walk backwards.', apply: S => { S.rainbow = true; } },
  { id: 'glitterbomb', boss: 'glitter', name: 'Glitter Bomb', desc: 'Frogs burst into homing glitter when they die. It chains.', apply: S => { S.glitter = true; } },
  { id: 'ginger', boss: 'peppermint', name: 'Gingerbread Rae', desc: 'An extra life: run out of stuffing and you come back as a biscuit, with full hearts.', apply: S => { S.ginger = true; } },
  { id: 'sack', boss: 'moss', name: 'Goblin Sack', desc: 'Greedy! Three times the carrots, and every carrot you grab this run makes your sword stronger.', apply: S => { S.sack = true; } },
  { id: 'frost', boss: 'snow', name: 'Frost Bite', desc: 'An icy chill round you slowly freezes frogs solid. Frozen frogs shatter in one hit.', apply: S => { S.frost = true; } },
  { id: 'coconut', boss: 'aurora', name: 'Coconut Shy', desc: 'Every few seconds you lob a coconut at the nearest frog. Bonk!', apply: S => { S.coconut = true; } },
  { id: 'banana', boss: 'speshul', name: 'Banana Peels', desc: 'You drop banana peels as you run. Frogs that step on one skid, fall over and get hurt.', apply: S => { S.peel = true; } },
  { id: 'monocle', boss: 'cornelius', name: 'Monocle', desc: 'You spot every weak point: far more critical hits, and they hit harder.', apply: S => { S.crit += 0.15; S.critMult += 0.75; } },
  { id: 'thorns', boss: 'rosita', name: 'Rose Garden', desc: 'Frogs you beat sometimes leave a rose behind. Pick it up for half a heart.', apply: S => { S.rosegarden = true; } },
  { id: 'jelly', boss: 'jiggle', name: 'Jiggle Jelly', desc: 'Frogs you hit go all wobbly: slower, and they take more damage for a moment.', apply: S => { S.jelly = true; } },
  { id: 'pillbottle', name: 'Pill Bottle', desc: 'A love pill waits for you at the start of every floor. What will it do? Who knows!', apply: S => { S.pillbottle = true; } },
  { id: 'zhand', boss: 'zombiggle', name: 'Grabby Hand', desc: 'Every few seconds a zombie hand bursts out of the ground under a frog, grabs it and squeezes.', apply: S => { S.zhand = true; } },
  { id: 'skelkey', boss: 'skelefrog', name: 'Skeleton Key', desc: 'Opens every lock: gold doors and chests, without using up a key.', apply: S => { S.skelkey = true; } },
  { id: 'ghosthug', boss: 'loveghost', name: 'Little Love Ghost', desc: 'A little pink ghost floats along with you and blows kisses: hearts that chase frogs down.', apply: S => { S.ghosthug = true; } },
  { id: 'grin', boss: 'gengar', name: 'Big Grin', desc: 'Every so often you flash a horrible grin: frogs nearby get a fright, run the wrong way, and get hurt.', apply: S => { S.grin = true; } },
  { id: 'puppy', boss: 'mucky', name: 'Good Boy', desc: 'A puppy in a bobble hat joins you. He runs off, grabs frogs and shakes them about.', apply: S => { S.puppy = true; } },

  // Toys from the Toy Workshop on Rae's ship: they turn up in runs once she has had them made (shop: the price in carrots).
  { id: 'boomerang', shop: 30, name: 'Boomerang', desc: 'Every so often you throw a boomerang. It whizzes out and back, cutting through frogs both ways.', apply: S => { S.boomerang = true; } },
  { id: 'windup', shop: 25, name: 'Wind-up Key', desc: 'Keep running and you wind up: faster and faster, up to much faster.', apply: S => { S.windup = true; } },
  { id: 'hammer', shop: 35, name: 'Squeaky Hammer', desc: 'Every fifth hit goes SQUEAK and knocks out a shockwave.', apply: S => { S.hammer = true; } },
  { id: 'kite', shop: 30, name: 'Kite', desc: 'A kite flies along behind you. Frogs that touch its string get cut.', apply: S => { S.kite = true; } },
  { id: 'globe', shop: 40, name: 'Snow Globe', desc: 'Shake it up! Frogs start every room frozen solid for a moment. Bosses just shiver.', apply: S => { S.globe = true; } },
  { id: 'marbles', shop: 25, name: 'Bag of Marbles', desc: 'Getting hurt spills marbles everywhere, bowling frogs over.', apply: S => { S.marbles = true; } },
  { id: 'pinwheel', shop: 35, name: 'Pinwheel', desc: 'A breeze blows round you: frog shots near you slow right down.', apply: S => { S.pinwheel = true; } },
  { id: 'soldier', shop: 45, name: 'Toy Soldier', desc: 'A little toy soldier marches along with you and fires peas at frogs.', apply: S => { S.soldier = true; } },
  // (lv: made once the Toy Workshop is upgraded to that level)
  { id: 'waterpistol', shop: 30, lv: 2, name: 'Water Pistol', desc: 'Squirts the nearest frog every second. Soggy frogs are slow.', apply: S => { S.squirt = true; } },
  { id: 'toydrum', shop: 35, lv: 2, name: 'Toy Drum', desc: 'Every few seconds: BOOM! A ring knocks nearby frogs back and hurts them.', apply: S => { S.drum = true; } },
  { id: 'bubblewand', shop: 30, lv: 2, name: 'Bubble Wand', desc: 'Bubbles float off you, drift after frogs and pop on them.', apply: S => { S.bubbles = true; } },
  { id: 'jackbox', shop: 40, lv: 3, name: 'Jack-in-the-Box', desc: 'Every few seconds a jack-in-the-box springs up under a frog: BOING! Up it goes, and down it comes hard.', apply: S => { S.jackbox = true; } },
  { id: 'spintop', shop: 45, lv: 3, name: 'Spinning Top', desc: 'A spinning top whizzes round the room, bouncing off the walls and cutting through frogs.', apply: S => { S.spintop = true; } },
  { id: 'paperplane', shop: 35, lv: 3, name: 'Paper Plane', desc: 'Every few seconds you throw a paper plane. It loops round and homes in on a frog.', apply: S => { S.plane = true; } },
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
  { id: 'deepfreeze', needs: ['frost', 'ice'], name: 'Deep Freeze', desc: 'Frogs freeze solid twice as fast.' },
  { id: 'party', needs: ['glitterbomb', 'popper'], name: 'Party Time', desc: 'Twice the glitter.' },
  { id: 'gulp', needs: ['tongue', 'fangs'], name: 'Big Gulp', desc: 'Every frog you swallow heals half a heart.' },
  { id: 'guard', needs: ['puppy', 'collar'], name: 'Guard Dog', desc: 'Your puppy bites much harder.' },
  { id: 'blizzard', needs: ['globe', 'frost'], name: 'Blizzard', desc: 'Frogs stay frozen much longer when you come into a room.' },
  { id: 'stormkite', needs: ['kite', 'cloud'], name: 'Storm Kite', desc: 'Lightning runs down your kite string.' },
  { id: 'march', needs: ['soldier', 'baby'], name: 'Toy Parade', desc: 'A second toy soldier joins the march.' },
  { id: 'twins', needs: ['shadow', 'baby'], name: 'Family Reunion', desc: 'Your evil twin brings her own little shadow bun.' },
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
