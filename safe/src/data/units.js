// The squad, all eight of them. Who they are comes from George. See DESIGN.md.
export const SQUAD = {
  rabbit: {
    callsign: 'Rabbit', name: 'Rae', full: 'Rae None-of-your-Business', role: 'Breacher', color: '#ff4d5e',
    hp: 8, move: 6, aim: 70, weapon: 'shotgun', powers: ['bolt', 'thump'],
    passive: { id: 'red', name: 'Seeing red', text: 'The first kill she makes each turn gives her an action back.' },
    bio: 'First through every door. Has been written up eleven times and has kept all eleven.',
  },
  frog: {
    callsign: 'Frog', name: 'Freddie', full: 'Freddie Fraygill', role: 'Marksman', color: '#7ee04a',
    hp: 6, move: 5, aim: 80, weapon: 'rifle', powers: ['leap', 'after'],
    passive: { id: 'vantage', name: 'Vantage', text: 'Hits harder from high ground: 1 more damage, 10 more aim.' },
    bio: "The General's son. Everybody was ready to hate him, and then they saw him shoot.",
  },
  lizard: {
    callsign: 'Lizard', name: 'Gregor', full: 'Gregor Coe', role: 'Guardian', color: '#5a92ff',
    hp: 9, move: 5, aim: 70, weapon: 'lmg', powers: ['barrier', 'curl'],
    passive: { id: 'steady', name: 'Steady', text: 'Reaction shots are as accurate as ordinary ones.' },
    bio: "The callsign was somebody else's box on a form. He has never liked to say. Has raised his voice once, and nobody who was there has forgotten it.",
  },
  doctor: {
    callsign: 'Doctor', name: 'Willow', full: 'Willow Burrows', role: 'Field medic', color: '#ffd6c2', card: '#a26656',
    hp: 7, move: 5, aim: 72, weapon: 'smg', powers: ['patch', 'arc'],
    passive: { id: 'medic', name: 'Medic', text: 'Stops a teammate bleeding out from 5 tiles away.' },
    bio: "Four degrees and a thesis from F.U. None of them is in medicine. She has told everybody, twice, and they keep getting better anyway.",
  },
  wasp: {
    callsign: 'Wasp', name: 'Beatrix', full: 'Beatrix Kindley', role: 'Scout', color: '#ffe433',
    hp: 6, move: 7, aim: 72, weapon: 'pistols', powers: ['slip', 'mark'],
    passive: { id: 'light', name: 'Light feet', text: 'Reaction shots at her are half as likely to hit.' },
    bio: 'Learns how everybody takes their tea. Nobody has ever heard her raise her voice, or heard her coming.',
  },
  shark: {
    callsign: 'Shark', name: 'Doug', full: 'Doug Mallard', role: 'Vanguard', color: '#98a9bc',
    hp: 8, move: 6, aim: 68, weapon: 'carbine', powers: ['lunge', 'guard'],
    passive: { id: 'blood', name: 'Taste for it', text: 'Killing something right next to him heals him by 2.' },
    bio: 'Asked for the callsign Duck. Considers himself the gentle one, and nobody has had the heart to argue.',
  },
  alien: {
    callsign: 'Alien', name: 'Robin', full: 'Robin Kay', role: 'Signals', color: '#ff9cc4', card: '#b9497f',
    hp: 7, move: 5, aim: 72, weapon: 'smg', powers: ['swap', 'flare'],
    passive: { id: 'spotter', name: 'Spotter', text: 'Sees 3 tiles further than anybody else.' },
    bio: "Hadn't left her flat in eleven months when S.A.F.E. asked. Still hasn't forgiven them.",
  },
  ghost: {
    callsign: 'Ghost', name: 'Jensen', full: 'Jensen Garrett', role: 'Bomber', color: '#b07aff', card: '#6b3fc0',
    hp: 8, move: 5, aim: 70, weapon: 'launcher', powers: ['salvo', 'mine'],
    passive: { id: 'hands', name: 'Quick hands', text: 'Reloading costs no action.' },
    bio: 'Things go missing. Doors have buckets on them. Nothing has ever been proved.',
  },
};

// The Ants (A.N.T., Arthropoid Non-Terrestrials). Called moths all through the code, because that's what they
// started as and it's what is written in people's saved games. The player only ever reads Ant.
// cost: how much of a street's budget one uses up. from: the first night it can turn up.
// cost: how much of a street's budget one takes up. from: the first night there can be one. often: how likely one is to be picked, on the first night and on the last, so the small ones thin out. most: how many can go about together
export const MOTHS = {
  grub:   { name: 'Nipper', cost: 1, from: 1, often: [3, 0.8], hp: 3, move: 6, aim: 75, melee: [2, 3], cover: false, climbs: true, tip: 'Fast. Bites. Cover does nothing against it.' },
  duster: { name: 'Duster', cost: 1.9, from: 1, often: [3, 1.1], hp: 4, move: 5, aim: 60, weapon: 'dust', cover: true, climbs: true, flies: true, tip: 'Shoots from cover. Get round the side of it.' },
  hawk:   { name: 'Hawk', cost: 1.7, from: 2, often: [2.2, 1.3], hp: 4, move: 9, aim: 80, melee: [2, 3], cover: false, climbs: true, flies: true, dives: true, tip: 'Dives, bites and is gone again. Overwatch catches it on the way in.' },
  weaver: { name: 'Weaver', cost: 1.7, from: 3, often: [2, 1.4], hp: 5, move: 4, aim: 65, weapon: 'silk', cover: true, climbs: true, tip: 'Spits silk. Anybody it hits loses an action next turn.' },
  luna:   { name: 'Luna', cost: 2.4, from: 5, often: [1.4, 1.4], most: 1, hp: 6, move: 5, aim: 0, cover: true, climbs: true, flies: true, wards: true, tip: 'Every Ant within 4 tiles of it takes 1 less damage. Kill it first.' },
  atlas:  { name: 'Atlas', cost: 3.2, from: 5, often: [1.6, 1.8], most: 1, hp: 10, move: 4, aim: 75, melee: [3, 5], armour: 1, cover: false, smashes: true, tip: 'Armoured. Goes through low cover to reach you.' },
  // bursts: everything beside it gets hurt when it dies, its friends as well. lobs: aims for a turn, then drops acid where it was aiming. hovers: low cover is no good against it.
  // shell: this much comes off anything that hits it from in front. shoves: whoever it hits goes this many tiles. lurks: can't be seen until it's close. screams: winds itself up for a turn, then takes an action off everybody near it
  blister: { name: 'Blister', cost: 1.4, from: 2, often: [2, 1.8], most: 2, hp: 4, move: 5, aim: 0, cover: false, climbs: true, bursts: true, tip: 'Bursts when it dies, or when it gets to you. Shoot it next to its friends.' },
  bombardier: { name: 'Bombardier', cost: 2.2, from: 3, often: [1.8, 1.8], most: 1, hp: 5, move: 4, aim: 0, cover: true, climbs: true, lobs: true, tip: "Drops acid where it's been aiming. Move, or kill it first." },
  hornet: { name: 'Hornet', cost: 2.1, from: 5, often: [2, 2.2], most: 2, hp: 4, move: 7, aim: 62, weapon: 'sting', cover: false, climbs: true, flies: true, hovers: true, tip: 'Shoots over low cover, and the sting poisons. It has nowhere to hide.' },
  stag:   { name: 'Stag', cost: 3.4, from: 6, often: [1.8, 2.2], most: 1, hp: 11, move: 5, aim: 80, melee: [3, 5], cover: false, smashes: true, shell: 3, shoves: 2, tip: "All shell at the front. Get round behind it." },
  mantis: { name: 'Mantis', cost: 3, from: 7, often: [2, 2.2], most: 1, hp: 7, move: 8, aim: 90, melee: [4, 6], cover: false, climbs: true, lurks: true, tip: "It'll vanish again if you let it. Kill it while you can see it." },
  cicada: { name: 'Cicada', cost: 2.6, from: 8, often: [2, 2], most: 1, hp: 7, move: 4, aim: 0, cover: true, climbs: true, screams: true, tip: 'Winds up for a turn, then screams. Anybody near it loses an action.' },
  dread:  { name: '???', hp: 100, move: 0, aim: 0, cover: false, tip: "This one isn't in the book." },
  // the same one, on a night you can beat it: sim/moth.js is how it fights. big: it can't be missed, staggered or swapped with, and nothing protects it
  great:  { name: 'The Moth', hp: 76, move: 0, aim: 95, melee: [5, 7], cover: false, big: true, tip: 'It goes for whoever it was watching, or comes down where its shadow is.' },
  clutch: { name: 'Clutch', hp: 12, move: 0, aim: 0, cover: false, still: true, tip: 'A Nipper crawls out of it every few turns. Destroy it.' },
};
