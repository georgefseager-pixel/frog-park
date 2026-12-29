// The city, and what gets reported from it.
export const DISTRICTS = {
  bellwether: { name: 'Bellwether', streets: ['Bellwether Street', 'Mercer Street', 'Station Approach'], at: [50, 48] },
  docks: { name: 'Old Docks', streets: ['Ropewalk', 'Tarpaulin Quay', "Cooper's Wharf"], at: [80, 74] },
  lanes: { name: 'The Lanes', streets: ['Needle Lane', 'Threadgold Row', 'Button Alley'], at: [27, 66] },
  linden: { name: 'Linden Park', streets: ['Linden Gate', 'Parade Walk', 'Boathouse Road'], at: [22, 28] },
  cinder: { name: 'Cinder Row', streets: ['Cinder Row', 'Furnace Street', 'Kiln Road'], at: [78, 38] },
  gallows: { name: 'Gallows Hill', streets: ['Gallows Hill', "Sexton's Way", 'Bell Street'], at: [56, 16] },
};
export const LIGHTS = 3;   // how many lights a district has before it goes dark
export const MISSIONS = {
  clutch: { name: 'Destroy a clutch', short: 'Clutch', icon: 'clutch', brief: 'A clutch has taken root on {street}. While it stands, more of them keep crawling out. Destroy it, then clear the street.' },
  rescue: { name: 'Get them out', short: 'Rescue', icon: 'people', need: 3, count: 5, every: 3, first: 3, brief: 'Five people are stuck on {street} and it is filling up. Reach at least three, then get everybody back to the van.' },
  hold: { name: 'Hold the generator', short: 'Hold', icon: 'genny', turns: 6, every: 1, first: 1, brief: 'One generator is keeping the lights on around {street}, and they can all see it. Keep it running for 6 turns.' },
  relight: { name: 'Relight the street', short: 'Relight', icon: 'lamp', brief: '{street} has gone completely dark. Three fuse boxes will bring it back. Every one you switch on will bring them running.' },
  // one of the others, cut off at the far end of the street. {who} {he} {him} {his} are filled in for whoever called
  join: { name: 'Get to {who}', short: 'Get to them', icon: 'flare', every: 3, first: 4, brief: '{who} is cut off at the far end of {street}, and {he} has put a flare up. We can all see it, and so can they. Get somebody next to {him}, then get everybody back to the van.' },
  // the two at the end of a phase: data/phases.js
  last: { name: 'The nest', short: 'The nest', icon: 'clutch', brief: 'This is where they have been coming from. Three clutches, in the middle of the city, and something big guarding them. Destroy every one.' },
  beast: { name: 'The Moth', short: 'The Moth', icon: 'eye', brief: "It's on {street}. It shows you what it's going to do before it does it. Watch it, get out of its way, and keep shooting." },
};
// what a job pays
export const REWARDS = {
  kit: { name: 'Equipment', text: 'Choose something to bring back. Two things, if the threat is high.' },
  recruit: { name: 'Somebody new', text: 'Another of ours is on that street. Win, and they join you.' },
  medic: { name: 'A surgeon', text: 'Clears every injury, for everybody.' },
  rare: { name: 'Out of the nest', win: 'something rare', text: "Equipment you can't get anywhere else. Every district gets a light back as well." },
};
