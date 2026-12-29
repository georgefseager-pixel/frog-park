export type PowerId = 'mate' | 'ape' | 'spear' | 'laugh' | 'shunt' | 'plank' | 'rifle' | 'portal' | 'hard' | 'bounce' | 'behind' | 'keys' | 'inch' | 'flurry' | 'tea' | 'goo' | 'haunt' | 'shark' | 'peek' | 'crane' | 'wet' | 'sink' | 'sense' | 'box' | 'huff' | 'herd' | 'soul' | 'hole' | 'rang' | 'fly' | 'forget' | 'stop' | 'sham' | 'side' | 'coin' | 'pan' | 'chair' | 'clip' | 'trip' | 'drone' | 'shadow' | 'voice' | 'tele' | 'volt' | 'force' | 'skin' | 'laser' | 'speed' | 'ice' | 'hide' | 'blast' | 'field' | 'hook' | 'smoke' | 'blade' | 'bomb' | 'phase' | 'mind' | 'rewind' | 'swap' | 'decoy' | 'hush' | 'claw' | 'web' | 'crawl' | 'roar' | 'lunge' | 'counter' | 'toss' | 'guise' | 'nerve' | 'roll' | 'magnet' | 'lift' | 'abduct' | 'grow' | 'shrink' | 'raise' | 'hex' | 'wolf' | 'bees' | 'glide' | 'link' | 'drain' | 'regrow' | 'bull' | 'snare' | 'talk' | 'quick' | 'melt' | 'blink' | 'recall' | 'rocket' | 'bang' | 'lucky';
/** Where it all came from. You pick one at the start, and most of what you're offered comes from it. */
export type Origin = 'gadget' | 'alien' | 'rad' | 'occult' | 'beast' | 'skill' | 'none' | 'any';
export const ORIGINS: Record<Origin, { name: string; line: string; limit: string }> = {
  gadget: { name: 'Gadgets', line: 'No powers, lots of pockets.', limit: 'Quiet, with a tool for most things.' },
  alien: { name: 'Alien', line: 'Not from around here.', limit: 'Strong, but loud.' },
  rad: { name: 'Radiation', line: 'There was an accident.', limit: 'Fierce, but it runs out.' },
  occult: { name: 'Occult', line: 'You read the wrong book.', limit: 'Beat a man in the dark to win a use back, once a call.' },
  beast: { name: 'Animal', line: 'Something bit you.', limit: 'Quick, once you’re close.' },
  skill: { name: 'Trained', line: 'Nineteen years up a mountain.', limit: 'Beat a man to earn a move.' },
  none: { name: 'Nothing', line: 'Someone has to do it.', limit: 'No powers, and no wildcards.' },
  any: { name: 'Wildcard', line: 'Nobody knows, including you.', limit: 'Anything can turn up.' },
};
export const ALL_ORIGINS = Object.keys(ORIGINS) as Origin[];
/** The ones with powers of their own. */
export const SETS = ALL_ORIGINS.filter((o) => o !== 'any');
export type Family = 'move' | 'sense' | 'control' | 'force' | 'endure';
/** lethal: using it as meant kills. */
/** aim: pick it, then drag. tap: works at once. keep: always on, takes no slot. */
export interface Power { from: Origin; name: string; family: Family; use: 'aim' | 'tap' | 'keep'; does: string; catch: string; how: string; suits: PowerId[]; big?: boolean; lethal?: string }
export const POWERS: Record<PowerId, Power> = {
  laser: { from: 'alien', lethal: 'Lethal', name: 'Heat vision', family: 'force', use: 'aim', big: true, does: 'Burn whoever is in the line.', catch: '', how: '<b>Drag</b> to aim', suits: ['hide', 'speed'] },
  speed: { from: 'rad', name: 'Super speed', family: 'move', use: 'tap', big: true, does: 'Everyone else slows to a crawl.', catch: '', how: '', suits: ['laser', 'blast'] },
  ice: { from: 'alien', lethal: 'Lethal', name: 'Freeze breath', family: 'control', use: 'aim', big: true, does: 'Freeze a man solid. Hit him and he shatters.', catch: '', how: '<b>Drag</b> to breathe', suits: ['force', 'blast'] },
  blast: { from: 'rad', name: 'Energy blast', family: 'force', use: 'aim', big: true, does: 'Hurl whoever is in front of you.', catch: 'Loud', how: '<b>Drag</b> to blast', suits: ['ice', 'voice'] },
  field: { from: 'rad', name: 'Force field', family: 'endure', use: 'tap', big: true, does: 'Nothing hurts you for four seconds.', catch: '', how: '', suits: ['voice', 'volt'] },
  hide: { from: 'occult', name: 'Invisibility', family: 'sense', use: 'tap', does: 'Nobody can see you for six seconds.', catch: '', how: '', suits: ['laser', 'tele'] },
  fly: { from: 'alien', name: 'Flight', family: 'move', use: 'tap', big: true, does: 'Fly for two seconds.', catch: '', how: '<b>Left thumb</b> flies', suits: ['force'] },
  shadow: { from: 'occult', name: 'Shadow step', family: 'move', use: 'aim', does: 'Step from one shadow to another.', catch: '', how: '<b>Drag</b> to another shadow', suits: ['volt', 'tele'] },
  voice: { from: 'occult', name: 'Ventriloquism', family: 'control', use: 'aim', does: 'Put a voice anywhere. They\u2019ll go and look.', catch: '', how: '<b>Drag</b> to place the voice', suits: ['force', 'volt'] },
  tele: { from: 'occult', name: 'Telekinesis', family: 'control', use: 'aim', does: 'Snatch guns and work switches from across the room.', catch: '', how: '<b>Drag</b> to a gun, switch, door or window', suits: ['shadow'] },
  volt: { from: 'rad', name: 'Electric touch', family: 'control', use: 'aim', big: true, does: 'Send a shock down the wires to any light. It blows, and stuns whoever\u2019s under it.', catch: '', how: '<b>Drag</b> to a light', suits: ['shadow', 'voice'] },
  force: { from: 'alien', name: 'Super strength', family: 'force', use: 'aim', big: true, does: 'Punch or throw a man across the room.', catch: 'Loud', how: '<b>Hit</b> him, or pin him and <b>drag to throw</b>', suits: ['voice', 'fly'] },
  skin: { from: 'alien', name: 'Tough skin', family: 'endure', use: 'keep', does: 'Shrug off the first hit.', catch: '', how: '', suits: ['force'] },
  hook: { from: 'gadget', name: 'Grapple', family: 'move', use: 'aim', big: true, does: 'Zip to any wall or ledge.', catch: '', how: '<b>Drag</b> to fire the line', suits: ['smoke', 'blade'] },
  smoke: { from: 'gadget', name: 'Smoke bombs', family: 'sense', use: 'aim', big: true, does: 'Nobody sees through it.', catch: '', how: '<b>Drag</b> to throw', suits: ['hook', 'blade'] },
  blade: { from: 'gadget', name: 'Throwing blades', family: 'force', use: 'aim', big: true, does: 'Drop a man who hasn\u2019t seen you. Stun one who has.', catch: '', how: '<b>Drag</b> to throw', suits: ['smoke', 'hook'] },
  glide: { from: 'gadget', name: 'Glide', family: 'move', use: 'aim', big: true, does: 'Leap in a straight line, a long way. The first man you hit is out.', catch: '', how: '<b>Drag</b> to glide', suits: ['hook', 'smoke'] },
  bomb: { lethal: 'Lethal', from: 'gadget', name: 'Remote charge', family: 'control', use: 'tap', does: 'Leave it somewhere, then set it off.', catch: 'Loud', how: '<b>Tap again</b> to set it off', suits: ['hook', 'voice'] },
  phase: { from: 'rad', name: 'Phasing', family: 'move', use: 'tap', big: true, does: 'Walk through walls. Bullets go through you.', catch: '', how: '', suits: ['volt', 'blast'] },
  mind: { lethal: 'Lethal', from: 'occult', name: 'Possession', family: 'control', use: 'aim', big: true, does: 'Turn a man on his friends.', catch: '', how: '<b>Drag</b> to a man', suits: ['hide', 'voice'] },
  rewind: { from: 'rad', name: 'Rewind', family: 'endure', use: 'tap', big: true, does: 'Take back the last three seconds.', catch: '', how: '', suits: ['speed', 'phase'] },
  swap: { from: 'alien', name: 'Switch places', family: 'move', use: 'aim', big: true, does: 'Swap places with a man or a hostage.', catch: '', how: '<b>Drag</b> to swap', suits: ['fly', 'force'] },
  decoy: { from: 'gadget', name: 'Decoy', family: 'control', use: 'tap', big: true, does: 'Leave a copy of yourself for them to chase.', catch: '', how: '', suits: ['smoke', 'bomb'] },
  hush: { from: 'occult', name: 'Hush', family: 'sense', use: 'tap', big: true, does: 'Make no sound at all for eight seconds.', catch: '', how: '', suits: ['hide', 'shadow'] },
  claw: { from: 'beast', lethal: 'Lethal', name: 'Claws', family: 'force', use: 'tap', big: true, does: 'Cut down whoever is in front of you. Doors, too.', catch: '', how: '', suits: ['lunge', 'roar'] },
  web: { from: 'beast', name: 'Webs', family: 'control', use: 'aim', big: true, does: 'Stick a man to the spot, or string one across a doorway.', catch: '', how: '<b>Drag</b> to a man, or a gap', suits: ['crawl', 'lunge'] },
  crawl: { from: 'beast', name: 'Wall-crawling', family: 'move', use: 'tap', big: true, does: 'Climb walls and ceilings.', catch: '', how: '<b>Push up</b> to climb', suits: ['web', 'lunge'] },
  roar: { from: 'beast', name: 'Roar', family: 'control', use: 'tap', big: true, does: 'Everyone near you drops his gun and runs.', catch: 'Loud', how: '', suits: ['claw', 'lunge'] },
  lunge: { from: 'beast', name: 'Pounce', family: 'move', use: 'aim', big: true, does: 'Spring on a man and take him with you, through whatever\u2019s behind him.', catch: '', how: '<b>Drag</b> to a man', suits: ['claw', 'crawl'] },
  counter: { from: 'skill', name: 'Counter', family: 'endure', use: 'tap', big: true, does: 'For four seconds nothing hits you, and anyone close who tries goes down.', catch: '', how: '', suits: ['nerve', 'roll'] },
  toss: { from: 'skill', name: 'Whatever\u2019s to hand', family: 'force', use: 'aim', big: true, does: 'Throw it at a man. He drops his gun.', catch: '', how: '<b>Drag</b> to throw', suits: ['roll', 'counter'] },
  guise: { from: 'skill', name: 'Disguise', family: 'sense', use: 'tap', big: true, does: 'Wear a beaten man\u2019s clothes. Nobody looks twice from a distance.', catch: '', how: '', suits: ['nerve', 'toss'] },
  nerve: { from: 'skill', name: 'Pressure point', family: 'force', use: 'tap', big: true, does: 'One touch and he\u2019s asleep, even mid-fight.', catch: '', how: '', suits: ['guise', 'counter'] },
  roll: { from: 'skill', name: 'Roll', family: 'move', use: 'tap', big: true, does: 'Tumble past men and bullets.', catch: '', how: '', suits: ['nerve', 'toss'] },
  magnet: { from: 'gadget', name: 'Magnet', family: 'control', use: 'tap', big: true, does: 'Pull the guns out of their hands, then throw the lot.', catch: '', how: '<b>Drag</b> to throw them', suits: ['drone', 'blade'] },
  lift: { from: 'alien', name: 'Zero gravity', family: 'control', use: 'tap', big: true, does: 'Everyone near you floats. Bump into one and off he goes.', catch: '', how: '', suits: ['force', 'laser'] },
  abduct: { from: 'alien', name: 'Abduction', family: 'control', use: 'aim', big: true, does: 'A light picks up anyone who\u2019s outside. Put him down where you like.', catch: '', how: '<b>Drag</b> to a man, then <b>drag</b> to put him down', suits: ['swap', 'fly'] },
  side: { from: 'none', name: 'Sidekick', family: 'control', use: 'tap', big: true, does: 'Follows you everywhere, and does what you do. Can die.', catch: '', how: '<b>Tap</b> to make him wait, or come', suits: ['clip', 'coin'] },
  coin: { from: 'none', name: 'Loose change', family: 'control', use: 'aim', does: 'Throw a coin. They\u2019ll go and pick it up.', catch: '', how: '<b>Drag</b> to throw', suits: ['pan', 'chair'] },
  pan: { from: 'none', name: 'Frying pan', family: 'endure', use: 'tap', big: true, does: 'Hold it up. It stops one bullet from the front.', catch: '', how: '', suits: ['side', 'coin'] },
  chair: { from: 'none', name: 'Office chair', family: 'force', use: 'aim', big: true, does: 'Shove it at a man and it takes him with it.', catch: 'Loud', how: '<b>Drag</b> to shove it, or <b>tap</b> it to sit', suits: ['clip', 'coin'] },
  clip: { from: 'none', name: 'Clipboard', family: 'sense', use: 'tap', big: true, does: 'Look official. Anyone who sees you coming finds something else to do.', catch: '', how: '', suits: ['chair', 'side'] },
  trip: { from: 'none', name: 'Fuse box', family: 'control', use: 'tap', big: true, does: 'Trip the fuses. Every light in the building goes out.', catch: '', how: '', suits: ['clip', 'coin'] },
  drone: { from: 'gadget', name: 'Drone', family: 'control', use: 'tap', big: true, does: 'Hovers at your shoulder and stuns whoever sees you.', catch: '', how: '', suits: ['smoke', 'hook'] },
  sham: { from: 'beast', name: 'Play dead', family: 'control', use: 'tap', big: true, does: 'Drop dead. They relax, and you floor whoever comes to look.', catch: '', how: '<b>Move</b> to get up', suits: ['regrow', 'roar'] },
  stop: { from: 'rad', name: 'Dead stop', family: 'move', use: 'tap', big: true, does: 'Everything stops for four seconds, except you.', catch: '', how: '', suits: ['speed', 'blast'] },
  forget: { from: 'alien', name: 'Forget me', family: 'sense', use: 'tap', big: true, does: 'A flash, and anyone looking at you forgets they ever saw you.', catch: '', how: '', suits: ['abduct', 'swap'] },
  grow: { from: 'rad', name: 'Giant', family: 'force', use: 'tap', big: true, does: 'Too big for the room. Walk through men, doors and walls.', catch: 'Loud', how: '', suits: ['field', 'shrink'] },
  shrink: { from: 'rad', name: 'Shrink', family: 'sense', use: 'tap', big: true, does: 'Hard to spot, and you fit under doors.', catch: '', how: '<b>Tap again</b> to grow back', suits: ['grow', 'volt'] },
  raise: { from: 'occult', lethal: 'Lethal', name: 'Raise the dead', family: 'control', use: 'tap', big: true, does: 'A dead man gets up and fights for you.', catch: '', how: '', suits: ['mind', 'hex'] },
  hex: { from: 'occult', name: 'Hex', family: 'control', use: 'aim', big: true, does: 'Turn a man into a frog, then kick him at somebody.', catch: '', how: '<b>Drag</b> to a man', suits: ['raise', 'hide'] },
  wolf: { from: 'beast', name: 'Wolf', family: 'force', use: 'aim', big: true, does: 'It goes and gets a man, and drags him back to you.', catch: '', how: '<b>Drag</b> to a man', suits: ['roar', 'bees'] },
  bees: { from: 'beast', name: 'Bees', family: 'control', use: 'aim', big: true, does: 'He drops his gun and runs. The bees don\u2019t stop.', catch: '', how: '<b>Drag</b> to a man', suits: ['wolf', 'web'] },
  ape: { from: 'beast', name: 'Monkey', family: 'control', use: 'aim', big: true, does: 'It jumps on a man\u2019s head and covers his eyes. Anyone who takes a swing at it hits him.', catch: '', how: '<b>Drag</b> to a man', suits: ['herd', 'wolf'] },
  link: { from: 'occult', name: 'Shared fate', family: 'control', use: 'aim', big: true, does: 'Tie two men together. Whatever happens to one happens to the other.', catch: '', how: '<b>Drag</b> from one man to another', suits: ['hex', 'hide'] },
  drain: { from: 'occult', lethal: 'Lethal', name: 'Drain', family: 'endure', use: 'tap', big: true, does: 'Take a man\u2019s life. It mends one of your wounds.', catch: '', how: '', suits: ['hide', 'shadow'] },
  regrow: { from: 'beast', name: 'Grow back', family: 'endure', use: 'tap', big: true, does: 'Your wounds close up.', catch: '', how: '', suits: ['claw', 'bull'] },
  bull: { from: 'beast', name: 'Charge', family: 'force', use: 'tap', big: true, does: 'Put your head down and run through everyone. Doors, too.', catch: 'Loud', how: '', suits: ['regrow', 'roar'] },
  snare: { from: 'skill', name: 'Snare', family: 'control', use: 'tap', big: true, does: 'The next man to tread on it goes up by his ankle.', catch: '', how: '', suits: ['roll', 'toss'] },
  talk: { from: 'skill', name: 'Talk him down', family: 'control', use: 'aim', big: true, does: 'Talk to a man who isn\u2019t fighting yet, and he gives up.', catch: '', how: '<b>Drag</b> to a man', suits: ['guise', 'behind'] },
  quick: { from: 'skill', lethal: 'Lethal', name: 'Quick draw', family: 'force', use: 'tap', big: true, does: 'Everything stops while you choose two things to shoot.', catch: 'Loud', how: '<b>Tap</b> what you want to shoot', suits: ['roll', 'counter'] },
  melt: { from: 'rad', lethal: 'Lethal', name: 'Meltdown', family: 'force', use: 'tap', big: true, does: 'Go critical. Everyone near you dies, hostages too.', catch: 'Loud', how: '', suits: ['blink', 'speed'] },
  blink: { from: 'rad', name: 'Blink', family: 'move', use: 'aim', big: true, does: 'Be somewhere else, a few metres away. Walls don\u2019t matter.', catch: '', how: '<b>Drag</b> to where you want to be', suits: ['melt', 'volt'] },
  recall: { from: 'alien', name: 'Beacon', family: 'move', use: 'tap', big: true, does: 'Leave a beacon. Tap again, from anywhere, and you\u2019re back there.', catch: '', how: '<b>Tap again</b> to go back', suits: ['force', 'ice'] },
  rocket: { from: 'gadget', lethal: 'Lethal', name: 'Rocket launcher', family: 'force', use: 'aim', big: true, does: 'Boom, over there.', catch: 'Loud', how: '<b>Drag</b> to fire', suits: ['bomb', 'hook'] },
  lucky: { from: 'gadget', name: 'Mystery box', family: 'control', use: 'tap', big: true, does: 'Does something super. You find out what when you open it.', catch: '', how: '', suits: ['decoy', 'magnet'] },
  bang: { from: 'gadget', name: 'Flashbang', family: 'control', use: 'aim', big: true, does: 'Everyone who sees it is stunned.', catch: 'Loud', how: '<b>Drag</b> to throw', suits: ['blade', 'smoke'] },
  sense: { from: 'beast', name: 'Danger sense', family: 'sense', use: 'keep', does: 'Time slows when somebody\u2019s about to shoot you. Once a call.', catch: '', how: '', suits: ['lunge', 'crawl'] },
  box: { from: 'none', name: 'Cardboard box', family: 'control', use: 'tap', big: true, does: 'Get in. Stand still and you\u2019re a box.', catch: '', how: '', suits: ['coin', 'clip'] },
  huff: { from: 'alien', name: 'Huff and puff', family: 'force', use: 'tap', big: true, does: 'Blow everyone back. If there\u2019s a window behind them, somebody\u2019s going out of it.', catch: 'Loud', how: '', suits: ['ice', 'fly'] },
  herd: { from: 'beast', name: 'Goat', family: 'force', use: 'tap', big: true, does: 'Let a goat loose. It charges anything that moves.', catch: 'Including you', how: '', suits: ['wolf', 'roar'] },
  soul: { from: 'occult', name: 'Out of body', family: 'sense', use: 'tap', big: true, does: 'Ten seconds as a ghost. Go through walls, slam doors, flick lights.', catch: 'Someone might find your body', how: '<b>Move</b> to fly. <b>Tap again</b> to go back', suits: ['drain', 'hide'] },
  hole: { from: 'rad', name: 'Black hole', family: 'control', use: 'aim', big: true, does: 'It drags in men, guns and bullets. You choose which way they come out.', catch: 'Loud', how: '<b>Drag</b> to place it, then <b>drag</b> to fire them out', suits: ['blink', 'speed'] },
  rang: { from: 'gadget', name: 'Boomerang', family: 'force', use: 'aim', big: true, does: 'Hits four men on the way round, and comes back.', catch: '', how: '<b>Drag</b> to throw', suits: ['blade', 'smoke'] },
  sink: { from: 'rad', name: 'Dead weight', family: 'force', use: 'aim', big: true, does: 'Make a man weigh a ton. He goes through the floor and lands on whoever\u2019s below.', catch: 'Loud', how: '<b>Drag</b> to a man', suits: ['hole', 'blast'] },
  wet: { from: 'none', name: 'Wet floor', family: 'control', use: 'tap', big: true, does: 'The next three men to walk past slip over.', catch: '', how: '', suits: ['coin', 'box'] },
  tea: { from: 'none', name: 'Cup of tea', family: 'control', use: 'tap', does: 'The next man to smell it drinks it and nods off.', catch: '', how: '', suits: ['wet', 'coin'] },
  goo: { from: 'alien', name: 'Passenger', family: 'force', use: 'tap', big: true, does: 'Something lives under your cape. It swallows a man whole, and you can spit him at somebody.', catch: '', how: '<b>Drag</b> to spit him out', suits: ['speed', 'field'] },
  haunt: { from: 'occult', name: 'Poltergeist', family: 'control', use: 'aim', big: true, does: 'Pick a room. The furniture starts moving, and nobody stays to see why.', catch: '', how: '<b>Drag</b> to a room', suits: ['voice', 'shadow'] },
  shark: { from: 'beast', lethal: 'Lethal', name: 'Shark', family: 'force', use: 'aim', big: true, does: 'There\u2019s a shark in the floor. It goes for whoever moves, and that includes you.', catch: '', how: '<b>Drag</b> to a floor', suits: ['roar', 'bees'] },
  peek: { from: 'occult', name: 'Peekaboo', family: 'control', use: 'tap', does: 'Hide inside the furniture, and pull in the next man to walk past.', catch: '', how: '', suits: ['voice', 'shadow'] },
  crane: { from: 'gadget', name: 'Crane', family: 'force', use: 'aim', big: true, does: 'It\u2019s on remote control. The ball comes in through the wall, as far as you point.', catch: 'Loud', how: '<b>Drag</b> to where it stops', suits: ['bomb', 'smoke'] },
  rifle: { from: 'gadget', lethal: 'Lethal', name: 'Sniper rifle', family: 'force', use: 'aim', big: true, does: 'Line up a shot from right across the map.', catch: 'Loud', how: '<b>Drag</b> to look around. <b>Tap</b> to fire', suits: ['hook', 'smoke'] },
  portal: { from: 'alien', name: 'Portals', family: 'move', use: 'aim', big: true, does: 'Open two of them. What goes in one comes out of the other.', catch: '', how: '<b>Drag</b> to open one', suits: ['swap', 'fly'] },
  hard: { from: 'rad', name: 'Hard light', family: 'endure', use: 'aim', big: true, does: 'Make a wall or a bridge out of light. It lasts ten seconds.', catch: '', how: '<b>Draw</b> it', suits: ['blink', 'blast'] },
  bounce: { from: 'none', name: 'Trampoline', family: 'move', use: 'aim', big: true, does: 'Put it down anywhere. Whatever lands on it bounces.', catch: '', how: '<b>Drag</b> to where you want it', suits: ['chair', 'side'] },
  behind: { from: 'skill', name: 'Right behind you', family: 'sense', use: 'tap', big: true, does: 'Follow a man step for step. Nobody notices.', catch: '', how: '', suits: ['nerve', 'guise'] },
  keys: { from: 'none', name: 'Bunch of keys', family: 'control', use: 'tap', does: 'Lock a door. Only you can open it.', catch: '', how: '', suits: ['clip', 'trip'] },
  inch: { from: 'skill', name: 'One-inch punch', family: 'force', use: 'aim', big: true, does: 'Punch a wall, and the man on the other side goes down.', catch: '', how: '<b>Drag</b> at a wall, a door or the floor', suits: ['toss', 'counter'] },
  flurry: { from: 'skill', name: 'Flurry', family: 'force', use: 'aim', big: true, does: 'Draw a line through three men, then run along it and hit them all.', catch: '', how: '<b>Draw</b> a line', suits: ['roll', 'nerve'] },
  spear: { from: 'gadget', name: 'Harpoon', family: 'force', use: 'aim', big: true, does: 'A rope with a spear at each end. Fire both, and whatever they hit gets pulled together.', catch: '', how: '<b>Drag</b> to fire one end, then the other', suits: ['hook', 'crane'] },
  laugh: { from: 'gadget', name: 'Laughing gas', family: 'control', use: 'aim', big: true, does: 'It\u2019s in a balloon. A guard who sees it will go and pop it, and then he can\u2019t stop laughing.', catch: '', how: '<b>Drag</b> to let go of it. <b>Tap</b> to pop it', suits: ['bang', 'smoke'] },
  shunt: { from: 'alien', name: 'Shove the building', family: 'force', use: 'aim', big: true, does: 'Everyone but you falls over and slides that way.', catch: 'Loud', how: '<b>Drag</b> left or right', suits: ['huff', 'fly'] },
  mate: { from: 'none', name: 'Old cellmate', family: 'control', use: 'tap', big: true, does: 'Somebody you did time with climbs out of the floor. He might fight them, con them, frighten them, or just leave.', catch: '', how: '', suits: ['side', 'clip'] },
  plank: { from: 'none', name: 'Plank', family: 'force', use: 'tap', big: true, does: 'Carry it on your shoulder. Turn round, and it knocks out anyone next to you. It breaks after three.', catch: '', how: '<b>Tap again</b> to put it down', suits: ['wet', 'side'] },
};
/** Uses in a call. One, if it can deal with a crowd or get you out of anything; two, if it's one man or one trick at a time, or you can't tell what you'll get. An upgrade that turns a one-man power on a crowd takes one of them away. Anything that isn't here recharges: ways of getting about, and small tricks. */
export const AMMO: Partial<Record<PowerId, number>> = {
  smoke: 2, blade: 2, bomb: 1, decoy: 2, rifle: 2, magnet: 1, rocket: 1, bang: 1, lucky: 2, drone: 1, rang: 1, crane: 1, spear: 2, laugh: 1,
  laser: 2, ice: 2, swap: 1, lift: 1, abduct: 2, forget: 1, huff: 1, portal: 1, goo: 2, shunt: 1,
  speed: 1, blast: 1, field: 1, volt: 2, phase: 2, rewind: 1, stop: 1, grow: 1, shrink: 2, melt: 1, hole: 1, sink: 2, hard: 2,
  hide: 2, mind: 1, hush: 2, raise: 1, hex: 2, link: 2, drain: 2, soul: 1, haunt: 1, peek: 2,
  web: 2, roar: 1, lunge: 2, sham: 1, wolf: 2, bees: 2, ape: 2, regrow: 1, bull: 1, sense: 1, herd: 1, shark: 1,
  coin: 3, pan: 2, chair: 1, clip: 2, trip: 1, box: 2, wet: 1, tea: 2, bounce: 1, keys: 3, plank: 1, mate: 1,
};
/** Trained heroes share their moves out: two to start with, and a takedown nobody saw wins one back, twice a call at most. */
export const FOCUS = { start: 2, max: 3, back: 2 };
/** Anything but the things anybody could do. Hitting a man with a frying pan isn't a power. */
export const real = (k: PowerId | null | undefined) => !!k && POWERS[k].from !== 'none';
export const trained = (k: PowerId) => POWERS[k].from === 'skill';
/** The two that deal with a crowd take both. */
export const costs = (k: PowerId) => (k === 'quick' || k === 'flurry' ? 2 : 1);
/** The first use of a call is on the house: any power, if you're famous for them; any gadget, if you've the pockets. */
export const onHouse = (k: PowerId, titles: string[], ups: string[]) => (!!AMMO[k] || trained(k)) && ((titles.includes('super') && real(k)) || (ups.includes('p.belt') && POWERS[k].from === 'gadget'));
/** Something here can be used up. */
export const runsOut = (kit: PowerId[]) => kit.some((k) => !!AMMO[k] || trained(k));
export const ALL_POWERS = Object.keys(POWERS) as PowerId[];
export const SLOTS = 3;
export const slotted = (kit: PowerId[]) => kit.filter((k) => POWERS[k].use !== 'keep');
/** What there is to throw, going by where he is. */
export const TO_HAND: Record<string, string[]> = { flats: ['shoe', 'tin', 'plant'], bank: ['stapler', 'phone', 'mug'], depot: ['spanner', 'tin', 'mug'], tower: ['keyboard', 'stapler', 'plant'], house: ['gnome', 'book', 'shoe'], museum: ['vase', 'book', 'shoe'], club: ['bottle', 'record', 'shoe'], hospital: ['bedpan', 'phone', 'mug'], train: ['sandwich', 'shoe', 'book'], site: ['brick', 'spanner', 'mug'], docks: ['fish', 'bottle', 'spanner'], fair: ['duck', 'coconut', 'shoe'], road: ['cone', 'shoe', 'sandwich'], theatre: ['skull', 'wig', 'shoe'], zoo: ['banana', 'fish', 'shoe'], blimp: ['bottle', 'shoe', 'book'], prison: ['mug', 'shoe', 'book'] };
/** Metal: it comes when he calls. */
export const TIN = ['spanner', 'tin', 'stapler', 'bedpan', 'pen'];
