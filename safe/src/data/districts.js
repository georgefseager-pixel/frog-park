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
  last: { name: 'The last night', short: 'The nest', icon: 'clutch', brief: 'This is where they have been coming from. Three clutches, in the middle of the city. Destroy every one of them.' },
};
// what a job pays
export const REWARDS = {
  kit: { name: 'Equipment', text: 'Choose something to bring back. Two things, if the threat is high.' },
  recruit: { name: 'Somebody new', text: 'Another of ours is working that street. Win, and they join you.' },
  medic: { name: 'A surgeon', text: 'Everybody is patched up, and old wounds are gone.' },
};
