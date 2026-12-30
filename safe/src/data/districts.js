// The city, and what gets reported from it.
// lost: what it costs you while there isn't a light left on there, on top of more Ants everywhere (darkBudget in tuning.js). It's only ever a cost: nobody is told what a district does for them
// until it's gone, because George wasn't sure about districts that give you something. why and text: said when it goes, and back when it's put right. short: on the night's map. mod: goes on everybody in a fight. slow: how
// many times as long a room in the House takes. siren: how much of a day there is left
export const DISTRICTS = {
  bellwether: { name: 'Bellwether', streets: ['Bellwether Street', 'Mercer Street', 'Station Approach'], at: [50, 48], lost: { icon: 'siren', art: 'siren', short: 'Shorter days', why: "There's nobody left in the middle of the city to warn us.", text: 'The siren goes sooner.', back: 'The days are back to their full length.', siren: 0.8 } },
  docks: { name: 'Old Docks', streets: ['Ropewalk', 'Tarpaulin Quay', "Cooper's Wharf"], at: [80, 71], lost: { icon: 'spanner', art: 'spanner', short: 'Slow Workshop', why: 'Nothing is coming in by river any more.', text: 'The Workshop takes twice as long.', back: 'The Workshop is back to full speed.', slow: { shop: 2 } } },
  lanes: { name: 'The Lanes', streets: ['Needle Lane', 'Threadgold Row', 'Button Alley'], at: [27, 66], lost: { icon: 'patch', art: 'bandage', short: 'Bleed out sooner', why: "That's where the bandages came from.", text: 'Anybody who goes down bleeds out a turn sooner.', back: 'There are bandages again.', mod: { bleed: -1 } } },
  linden: { name: 'Linden Park', streets: ['Linden Gate', 'Parade Walk', 'Boathouse Road'], at: [22, 28], lost: { icon: 'moon', art: 'heart', short: '1 less health', why: 'You can hear them in the trees all night. Nobody is sleeping.', text: 'Everybody has 1 less health.', back: 'Everybody can sleep again.', mod: { hp: -1 } } },
  cinder: { name: 'Cinder Row', streets: ['Cinder Row', 'Furnace Street', 'Kiln Road'], at: [78, 38], lost: { icon: 'reload', art: 'mag', short: '1 less round', why: 'The foundry has gone cold, and it made our ammunition.', text: 'Everybody carries 1 less round.', back: 'Everybody has all their ammunition again.', mod: { ammo: -1 } } },
  gallows: { name: 'Gallows Hill', streets: ['Gallows Hill', "Sexton's Way", 'Bell Street'], at: [56, 19], lost: { icon: 'eye', art: 'binos', short: '2 tiles less sight', why: 'Nobody is keeping watch from the hill.', text: 'Everybody sees 2 tiles less.', back: 'Somebody is keeping watch again.', mod: { dim: 2 } } },
};
export const LIGHTS = 3;   // how many lights a district has before it goes dark
export const MISSIONS = {
  clutch: { name: 'Destroy a clutch', short: 'Clutch', icon: 'clutch', art: 'clutch', brief: 'A clutch has taken root on {street}. While it stands, more of them keep crawling out. Destroy it, then deal with the rest.' },
  rescue: { name: 'Get them out', short: 'Rescue', icon: 'people', art: 'rescue', need: 3, count: 5, every: 3, first: 3, brief: 'Five people are stuck on {street} and it is filling up. Reach at least three, then get everybody back to the van.' },
  hold: { name: 'Hold the generator', short: 'Hold', icon: 'genny', art: 'genny', turns: 6, every: 1, first: 1, brief: 'One generator is keeping the lights on around {street}, and they can all see it. Keep it running for 6 turns.' },
  relight: { name: 'Turn the lights on', short: 'Relight', icon: 'lamp', art: 'lamp', brief: '{street} has gone completely dark. Three fuse boxes will bring it back. Every one you switch on will bring them running.' },
  // one of the others, cut off at the far end of the street. {who} {he} {him} {his} are filled in for whoever called
  join: { name: 'Get to {who}', short: 'Get to them', icon: 'flare', art: 'flare', every: 3, first: 4, brief: '{who} is cut off at the far end of {street}, and {he} has put a flare up. We can all see it, and so can they. Get somebody next to {him}, then get everybody back to the van.' },
  // the two at the end of a phase: data/phases.js
  last: { name: 'The nest', short: 'The nest', icon: 'clutch', art: 'nest', brief: 'This is where they have been coming from. Three clutches, in the middle of the city, and something big guarding them. Destroy every one.' },
  beast: { name: 'The Moth', short: 'The Moth', icon: 'eye', art: 'moth', brief: "It's on {street}. It shows you what it's going to do before it does it. Watch it, get out of its way, and keep shooting." },
};
// what a job pays
export const REWARDS = {
  kit: { name: 'Equipment', text: 'Choose something to bring back. Two things, if the threat is high.' },
  recruit: { name: 'Somebody new', text: 'Another of ours is out there. Win, and they join you.' },
  medic: { name: 'A surgeon', text: 'Clears every injury, for everybody.' },
  rare: { name: 'Out of the nest', win: 'something rare', text: "Equipment you can't get anywhere else. Every district gets a light back as well." },
};
