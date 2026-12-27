// Radio chatter. Played straight. {who} is swapped for a callsign.
// `any` is for anybody without a line of their own. A speaker of null is Control, back at base.
export const LINES = {
  control: {
    contact: ['Contact. Movement ahead of you.', 'Eyes up. You have company.', 'I have shapes on thermal. They have seen you.'],
    see_atlas: ['That is an Atlas. Do not let it get its hands on anybody.'],
    see_clutch: ['There is the clutch. While it stands, they keep coming.'],
    clutch_dead: ['Clutch is down. Everything left on that street is coming for you.'],
    hatch: ['Another one out of the clutch.', 'It is still hatching. You need to end it.'],
    see_luna: ['The pale one. Everything near it is harder to hurt. Take it first.'], see_weaver: ['Weaver. Stay out of its line. That silk will pin you.'], see_hawk: ['Something fast, up high. Keep an eye open for it coming in.'],
    wave_north: ['More of them, north end.', 'Movement to the north. They are coming down the street.'], wave_west: ['More of them, from the west.', 'West side. Watch your flank.'], wave_east: ['More of them, from the east.', 'East side. Watch your flank.'],
    lights: ['Power is on. They will have noticed.', 'That is one more lit. Something is moving towards it.'], genny_dead: ['The generator is gone. Get back to the van.'], too_few: ['There is nobody left to reach. Come home.'], one_down: ['That is one. They felt it. Keep going.', 'One more down. Do not stop.'], last_dead: ['That was the last of them. The street has gone quiet. All of the streets have gone quiet.'],
    civ_dead: ['We lost one. Keep moving.', 'Civilian down. That is on all of us.'],
    bolt: ['Rae. Rae, wait for the others. RAE!', 'Rabbit is running. Of course she is.', 'RAE!'],
  },
  rabbit: {
    kill: ['Next.', 'Stay down.', 'That was for the bus.', 'Pathetic.', 'Is that it?'], red: ["I'm not finished.", 'More.', 'Who else wants some?'],
    miss: ['Oh, come ON.', 'Hold STILL.'], hurt: ['It bit me. It actually bit me.', "I'm fine. Shut up. I'm fine."], mate_down: ['No. No, get UP.', "Somebody's down! I'll kill all of them!"],
    mate_dead: ['...', "Don't say anything. Nobody say anything."], rescue: ['Run. That way. Now.', 'Move your feet!'], back_up: ['Took you long enough.'],
  },
  frog: {
    kill: ['One does try.', 'Quite dead, I think.', 'You may thank me later.', 'Next, please.'], miss: ['That was the wind.', 'Hm. Not like me.'], hurt: ['Steady on.', 'I felt that one.'],
    mate_down: ["Man down. I'm looking at them. Cover me.", 'Hold on. That is an order, not a request.'], mate_dead: ['I had the shot. I had the shot and I took too long.', "I'll write to the family. It ought to be me."],
    rescue: ['This way, please. Quick as you can.', "You're quite safe. Off you go."], after: ['After you.', 'Please. I insist.'], leap: ['Better view up here.', 'I have the high ground, for what it is worth.'], back_up: ['Much obliged.'],
  },
  wasp: {
    kill: ['There. All done.', 'It never saw me.', 'Shh. Go to sleep.', 'I did ask nicely.'], miss: ['Oh, bother.', 'Sorry. Once more.'], hurt: ['It saw me. How did it see me?', "I'm quite all right. See to the others."],
    mate_down: ["{who} is hurt. Somebody go to them, please. I'll keep these ones busy.", "Stay with us, love. I'm looking right at you."], mate_dead: ['Which one of them did it?', "I'm not angry. Just show me which one."],
    rescue: ["You're all right now. Nice and quiet.", "Mind the step. That's it."], slip: ['Back in a moment.', "You won't know I'm there."], mark: ['That one, please.', "It's looking the wrong way. Now."], back_up: ['Thank you. That was very kind.'],
  },
  any: {
    kill: ['Target down.', 'Clear.', 'Got it.'], miss: ['Missed.', 'No hit.'], hurt: ["I'm hit.", 'Taking damage.'], mate_down: ['{who} is down!', 'We need a medic on {who}!'], mate_dead: ['{who} is gone.'], rescue: ['Go, go, go.', 'Behind us. Keep low.'], back_up: ["I'm up.", 'Back in it.'],
  },
};
export const HINTS = [
  { id: 'move', text: 'Tap a tile to see how it looks from there. Tap it again to go.' },
  { id: 'cover', text: 'Shields show cover. Stand beside something solid, with it between you and them.' },
  { id: 'two', text: 'Everybody has 2 actions. Blue tiles cost 1, amber tiles cost both.' },
  { id: 'end', text: 'When everybody is set, tap End turn.' },
  { id: 'fire', text: 'Tap a moth to take aim. Shots from the side ignore its cover.' },
  { id: 'watch', text: 'Overwatch holds your shot until something moves.' },
];
