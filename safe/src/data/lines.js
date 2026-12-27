// Radio chatter. Played straight. {who} is swapped for a callsign.
// `any` is for anybody without a line of their own. A speaker of null is Control, back at base.
export const LINES = {
  control: {
    contact: ['Contact. Ants, ahead of you.', 'Contact. Movement ahead of you.', 'Eyes up. You have company.', 'I have shapes on thermal. They have seen you.'],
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
  shark: {
    kill: ['Sorry. Got a bit carried away.', 'There. That was quick, at least.', 'It came at me first.', "I've got it. I've got it. Got it."], miss: ['Stay still. I was going to be nice about it.', 'Fine. By hand, then.'], hurt: ['Right. I was being nice.', "That'll be another scar, then."],
    mate_down: ["{who} is down. I'm going to stand in front of them now.", 'Nobody lays a claw on {who}. Come here.'], mate_dead: ['No more being nice.', '...'],
    rescue: ["You're all right. Stay behind me.", "I know. I look worse than I am. Off you go."], guard: ['Come on, then.', "Get behind me. I'll be fine."], back_up: ['Cheers. Now, where was I?'],
  },
  alien: {
    kill: ['Called it.', "That's one. Obviously.", 'Too slow.', 'Saw that coming from the van.'], miss: ['Lag.', "That was in. I'm telling you that was in."], hurt: ["This is why I don't go outside.", 'Ow. Okay. Ow.'],
    mate_down: ["{who} is down. I said left. I said it was on the left.", '{who}? Say something. Anything. Please.'], mate_dead: ["I saw it. I saw it and I didn't say it fast enough.", '...'],
    rescue: ['That way. White van. Go on.', "Please don't hug me. Just run."], swap: ['You were standing in the wrong place. Fixed it.', "Swap. You're welcome."], flare: ["Lights on. You're welcome.", 'There. Now you can see what I see.'], back_up: ['I was having a nice lie down.'],
  },
  ghost: {
    kill: ["Wasn't me.", 'Boo.', "That one's going in the book.", 'They never look down.', 'Nobody saw that, did they?'], miss: ["Wait for it. No. No, that's just a miss.", 'That was a warm-up.'], hurt: ["Okay. That one wasn't funny.", 'Ow. All right. Good one.'],
    mate_down: ["{who}? If this is a joke, it's a really bad one.", '{who} is down. Somebody get to them. Please.'], mate_dead: ["I haven't got anything for this.", '...'],
    rescue: ["That way. Don't tread on anything round.", "Go on. I'll make some noise."], salvo: ['Surprise.', 'One each. No pushing.'], mine: ["Nobody step there. I'm serious, for once.", 'Leave that. Trust me.'], back_up: ['Did you miss me?'],
  },
  lizard: {
    kill: ['Sorry.', 'That one is finished.', 'Um. Done.', "It's all right. It's gone."], miss: ['Sorry. My fault.', "I'll do better."], hurt: ["I'm all right. Please don't stop.", "It's fine. I'm big."],
    mate_down: ['Get away from {who}. Now.', '{who} is down. I have them. Nobody touches them.'], mate_dead: ['I should have been standing there.', '...'],
    rescue: ['Um. Behind me, please.', "You're safe. I'll walk behind you."], curl: ['Um. Behind me, please.', 'Come in close. I have you.'], barrier: ['Get behind this. Please.', 'There. That should hold.'], back_up: ['Sorry. Thank you.'],
  },
  doctor: {
    kill: ['Oh. That worked.', 'Interesting.', "I'll want to look at that later.", 'As predicted. Roughly.'], miss: ['That was a test shot.', 'Hm. I forgot the wind.'], hurt: ["That's bleeding. That's mine.", "I'm fine. I've read about this."],
    mate_down: ["{who} is down. I'm coming. I know what to do.", '{who}, stay awake. Tell me anything.'], mate_dead: ["No. I hadn't finished.", '...'],
    rescue: ["You're safe. Mostly. Go that way.", "Go on. I'm right behind you."], patch: ['Hold still. This is the easy part.', 'You might feel something. Most people do.', "There. Don't look at it."], arc: ['Stand clear!', 'Everybody let go of the metal.'], back_up: ['Ow. Fascinating. Ow.'],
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
  { id: 'fire', text: 'Tap an Ant to take aim. Shots from the side ignore its cover.' },
  { id: 'watch', text: 'Overwatch holds your shot until something moves.' },
];
