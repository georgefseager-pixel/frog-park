// What's found on the Moth once it's dead: a light grey tie, with the Fraygill crest on it. From George: it's Freddie's brother's. Timmy, Tiny Timmy, was in Alpha, and the Ants made him into that.
// Which one it is, is kept in the story save as B.tie: nothing yet, 'father' (Freddie was dead, so his father saw it) or 'frog' (Freddie knows, or has done).
//   frog    the first time ever, with Freddie. If he's never been found this run, he turns up on the hill
//   father  the first time ever, but Freddie's dead. The general rings up
//   told    the first time Freddie's alive for it after that. You know already, and he doesn't
//   again   every time after that. It's still true, and nobody but you and Grub remembers
// Lines are the same as in bosses.js. In the bay it's everybody who's alive, not only whoever went. More things you can ask with if: frog (he's alive), went (he was there), stayed (he wasn't), joins (he's just turned up), tonight (he died in this fight), gone (he died before it), others (somebody's alive besides him), doctor (Willow is)
const HILL = ['Gallows Hill', 'Over the radio'], BAY = ['Back at base', 'Nobody else will go near it'], DOOR = ['Your office', 'With the door shut'], NIGHT = ['Night {night}', 'Two in the morning'], LAST = { title: ['Find them', 'Alpha, Bravo, Charlie and Delta'] };

export const SAY = {
  // bringing it home when you know who it is
  gentle: {
    rabbit: ['Gentle? With THAT?', 'upset'], frog: ['Gentle. Right you are. I shall put my coat over it.', 'casual'], wasp: ["Of course, dear. We'll be ever so careful.", 'casual'], shark: ["I'll carry the heavy end. I won't drop it.", 'casual'],
    alien: ["You've gone all quiet. Fine. Gentle.", 'casual'], ghost: ["...You're not joking, are you? All right.", 'casual'], lizard: ["Um. I'll walk next to it.", 'casual'], doctor: ['Gentle is better anyway. You lose less.', 'casual'],
  },
  // everybody, when it's sunk in that there could be more of them
  find: {
    rabbit: ['We get them back. Every single one.', 'upset'], frog: ["We bring them home. All of them.", 'upset'], wasp: ["They'll be so frightened. We're going.", 'upset'], shark: ["We don't leave people. We don't.", 'upset'],
    alien: ["Tell me where to look. I'll look all night.", 'upset'], ghost: ["No jokes. I'm in.", 'upset'], lizard: ['Um. Yes. Whatever it takes.', 'upset'], doctor: ["I'll find out how it's done. Then I'll stop it.", 'upset'],
  },
};

// "It's dead", over the radio. The first time, and after that
const dead = [{ if: 'clean', line: { all: 'itsdead' } }, { if: 'dead', line: { any: 'itsdead' } }, { if: 'dead', line: ['you', 'Say that again.', 'neutral'] }, { if: 'dead', line: { any: 'itsdead' } }, { if: 'clean', line: ['you', "It's dead. It's really dead. And you're all still there.", 'happy'] }, { if: 'clean', line: { any: 'glad' } }, { if: 'clean', line: ['you', "You've no idea how long I've waited for that.", 'happy'] }, { if: 'dead', line: ['you', "It's dead. {dead} should have seen it.", 'upset'] }, { if: 'dead', line: { any: 'cost' } }];
const hill = { room: 'dawn', lines: [{ place: HILL }, ...dead,
  { if: 'joins', line: { pause: 0.6 } }, { if: 'joins', line: ['frog', 'I say. Is it quite dead?', 'casual'] }, { if: 'joins', line: ['you', 'Who is that? Who else is up there?', 'neutral'] }, { if: 'joins', line: ['frog', "Freddie Fraygill. I've been following that thing over the rooftops for two days.", 'casual'] }, { if: 'joins', line: ['you', "Freddie. You're alive.", 'happy'] }, { if: 'joins', line: ['frog', "So it would seem. Would there be room in the van?", 'happy'] }, { if: 'joins', line: ['you', 'There is now. Come home.', 'happy'] },
  { pause: 0.8 }, ['grub', "Don't leave it there.", 'neutral'], ['you', 'What?', 'neutral'], ['grub', "The Moth. There's something strange about it. They could hear it, too.", 'upset'], ['you', "They thought it was trying to talk. They were frightened.", 'neutral'], ['grub', 'It WAS trying to talk.', 'upset'], ['you', "It's dead, Grub. Whatever it was, it's over.", 'neutral'], ['grub', "It isn't over. You have to look at it. You have to look tonight.", 'upset'], ['you', "It's bigger than the van.", 'neutral'], ['grub', 'Please.', 'upset'], ['you', "...One more job, everybody. We're bringing it back with us.", 'neutral'], { any: 'bringit' }] };
// you, Grub, and what's under the fur. It never gets as far as the autopsy
const found = [{ place: BAY }, { if: 'doctor', line: ['doctor', "An autopsy! A REAL one! I'll get the big saw. Don't start without me!", 'happy'] }, { if: 'doctor', line: { pause: 0.5 } }, { if: 'doctor', line: ['you', "She's gone. Come on, then. What am I looking for?", 'neutral'] }, { if: '!doctor', line: ['you', "It's only us. Come on, then. What am I looking for?", 'neutral'] },
  ['grub', "I don't know. When I listen to an Ant, all I ever hear is my mother.", 'neutral'], ['grub', 'In this one there was something else. Something small, underneath.', 'upset'], ['you', 'And now?', 'neutral'], ['grub', "It's gone quiet.", 'upset'], ['you', "All right. I'll start at the neck. Let me get this fur out of the way.", 'neutral'],
  { fx: 'gasp' }, ['you', '...What is that?', 'upset'], ['grub', 'What? What have you found?', 'upset'], { show: 'tie', words: ['A tie', "It isn't caught on it. It's wearing it."] }, ['grub', "Ants don't have ties.", 'upset'], ['you', "No. They don't.", 'upset'], ['you', "There's something sewn on it. It's a crest.", 'upset'], { show: 'crest' }, ['you', "I know that crest. That's the Fraygills'.", 'upset']];
const agreed = [{ if: 'others', line: ['', "The door is open. They've all been stood there for a while."] }, { all: 'find', but: 'frog' }];

export const TIE = {
  frog: [[hill, { room: 'bay', tune: 'grub', home: true, lines: [...found, { pause: 0.8 },
    ['frog', "You've been down here an hour. I thought you might like some tea.", 'happy'], ['you', "Freddie. Don't come any closer.", 'upset'], { if: 'went', line: ['frog', "I've just shot the thing. I think I can bear to look at it.", 'casual'] }, { if: 'stayed', line: ['frog', "I've seen dead ones before, you know.", 'casual'] }, { if: 'joins', line: ['frog', "I followed it for two days. I think I can bear to look at it.", 'casual'] },
    ['frog', '...Where did you get that?', 'upset'], ['you', 'It was round its neck.', 'upset'], ['frog', "No. No, that can't be... May I see it?", 'upset'], ['', 'You give it to him. The tea goes all over the floor.'],
    ['frog', "We each had one made. Mine's red. The grey one is my brother's.", 'upset'], ['you', "I didn't know you had a brother.", 'upset'], ['frog', 'Timmy. Tiny Timmy, I used to call him. He was in Alpha.', 'upset'], ['you', 'Alpha were wiped out.', 'upset'], ['frog', "That's what they told us. They never found him. They never found any of them.", 'upset'],
    { pause: 1 }, ['frog', "It's still tied. I taught him that knot.", 'upset'], ['you', 'Freddie...', 'upset'], ['frog', "This didn't get caught on that thing. He was wearing it.", 'upset'], ['frog', "They took him away. They took him, and they turned him into THAT.", 'upset'],
    { if: 'went', line: ['frog', 'And I shot at him. I was so pleased with myself.', 'upset'] }, { if: 'joins', line: ['frog', "And I've spent two days trying to get a clear shot at him.", 'upset'] }, { if: 'stayed', line: ['frog', 'And I was sat in here, cheering.', 'upset'] }, ['you', "You couldn't have known. None of us did.", 'upset'], ['grub', 'It was him. The small thing, underneath. That was him.', 'upset'], ['you', '...', 'upset'],
    { pause: 0.8 }, ['you', 'Freddie. If they never found any of them, there could be more.', 'upset'], ['frog', "They might still be alive. They might be sat somewhere in the dark, waiting for their turn.", 'upset'], ['you', "Or it's been done to them already. And that's worse.", 'upset'], ['frog', "We have to find them. I don't care what it takes. We HAVE to find them.", 'upset'],
    ...agreed, ['you', "Then that's what we do. We find them. All of them.", 'neutral'], ['frog', '...Thank you.', 'upset'], LAST] }]],

  father: [[hill, { room: 'bay', tune: 'grub', home: true, lines: [...found, ['grub', 'Is it Freddie\'s?', 'upset'], ['you', "No. Freddie's was red.", 'upset'], { fx: 'call' },
    { if: 'tonight', line: ['general', "Commander. I've had tonight's report. I want my son's things sent home.", 'neutral'] }, { if: '!tonight', line: ['general', "Commander. I've rung about Freddie. I want my son's things sent home.", 'neutral'] }, ['you', "General Fraygill. I'm so sorry.", 'upset'], ['general', "He was told to stay behind a desk. I told him. He never would...", 'neutral'],
    ['general', "What's that you've got in your hand?", 'neutral'], ['you', 'We found it tonight. It was on the one from Gallows Hill. It was round its neck.', 'upset'], ['general', 'Hold it up. Closer.', 'neutral'], { pause: 1 },
    ['general', "That's Timmy's.", 'upset'], ['you', 'Timmy?', 'upset'], ['general', "I had one made for each of my boys. Red for Freddie. Grey for Timmy.", 'upset'], ['general', "Tiny Timmy, his brother called him. He was in Alpha.", 'upset'], ['you', 'Alpha were wiped out.', 'upset'], ['general', "So I was told. They never found him. They never found any of them.", 'upset'],
    ['you', "It wasn't caught on it, General. It was wearing it.", 'upset'], ['general', '...Say what you mean, Commander.', 'neutral'], ['you', "I think it was him. I think they took him, and they turned him into that.", 'upset'], ['', 'For a long time there is only the noise of the line.'],
    ['general', "And you've killed him.", 'upset'], ['you', '...Yes.', 'upset'], ['general', "Good. That's... good. He'd have wanted somebody to.", 'upset'], ['grub', 'It was him. The small thing, underneath. That was him.', 'upset'], ['you', '...', 'upset'],
    ['you', 'General. If they never found any of them, there could be more.', 'upset'], ['general', "Four squads. Still alive, or worse than dead.", 'upset'], ['general', "I've nobody left to lose. Other people have. You HAVE to find them.", 'upset'], ['general', "That isn't an order. I'm asking.", 'upset'], ['you', 'You have my word.', 'neutral'], { fx: 'hangup' },
    ...agreed, ['you', "Then that's what we do. We find them. All of them.", 'neutral'], LAST] }]],

  // you know, and he doesn't
  told: [[{ room: 'dawn', lines: [{ place: HILL }, { any: 'itsdead' }, { if: 'clean', line: { any: 'itsdead' } }, { if: 'clean', line: ['you', "Well done. All of you. I mean it.", 'neutral'] }, { if: 'dead', line: ['you', "It's dead. {dead} should have seen it.", 'upset'] }, ['you', 'Now bring it home. And be gentle with it.', 'upset'], { any: 'gentle' }, { pause: 0.8 }, ['grub', "Freddie's still alive, this time.", 'upset'], ['you', "I know. I'll tell him myself.", 'upset']] },
    { room: 'bay', tune: 'grub', home: true, here: 'frog', lines: [{ place: ['Back at base', 'You asked Freddie to come on his own'] }, ['frog', "You wanted to see me? If it's about the van, it was like that when I got in.", 'casual'], ['you', 'Sit down, Freddie.', 'upset'], ['frog', "Oh dear. Nobody's ever said that and followed it with anything nice.", 'casual'], ['you', "I've got something here that belongs to your family.", 'upset'], { show: 'tie', words: ['The tie', "You didn't let anybody else touch it."] },
    ['frog', '...Where did you find that?', 'upset'], ['you', "It was round its neck. It was wearing it.", 'upset'], ['frog', "But that's Timmy's. That's Tiny Timmy's. He's my...", 'upset'], ['you', 'Your brother. He was in Alpha.', 'upset'], ['frog', "How could you possibly know that? I've never told a soul in here.", 'upset'], ['you', 'Your father told me.', 'upset'], ['frog', "My father doesn't talk about Timmy. He doesn't talk about him to ME.", 'upset'], ['you', "He did once. You weren't there.", 'upset'],
    { pause: 1 }, ['frog', "So that was him. That thing on the hill. They took him, and they did that to him.", 'upset'], { if: 'went', line: ['frog', 'And I had him in my sights.', 'upset'] }, { if: 'went', line: ['you', "I should have told you before you went. I'm sorry.", 'upset'] }, ['frog', 'What did he say? My father?', 'upset'], ['you', "He said Timmy would have wanted somebody to stop it.", 'upset'], ['frog', "...Yes. He would.", 'upset'], ['frog', "Was there any of him left? Did he know who we were?", 'upset'],
    ['grub', "Only a bit. It was very small, and it was thinking about home.", 'upset'], ['you', 'There was a bit of him left. He was thinking about home.', 'upset'], ['', 'He folds it up very carefully, and puts it in his pocket.'],
    ['frog', "They never found any of the others, either. Four squads.", 'upset'], ['you', 'I know. They might still be alive.', 'upset'], ['frog', "Then we have to find them. Before it's done to anybody else's brother.", 'upset'], ...agreed, ['you', 'We will. I gave somebody my word.', 'neutral'], LAST] }]],

  again: [[
    { room: 'dawn', lines: [{ place: HILL }, { any: 'itsdead' }, { if: 'clean', line: { any: 'itsdead' } }, { if: 'dead', line: ['you', "It's dead. {dead} should have seen it.", 'upset'] }, ['you', 'Bring it home. And be gentle with it.', 'neutral'], { any: 'gentle' }] },
    { room: 'bay', tune: 'grub', home: true, lines: [{ place: BAY }, { if: '!frog', line: ['you', 'Hello, Timmy.', 'upset'] }, { if: '!frog', line: ['grub', "He can't hear you. It's gone quiet.", 'upset'] }, { if: '!frog', line: ['you', 'I know. I wanted somebody to say it.', 'upset'] }, { if: '!frog', line: ['', 'You take the tie off him, and you tell the others who he was.'] },
      { if: 'frog', line: ['', 'You take the tie off him yourself. Then you ask for Freddie, and you shut the door.'] }, { if: 'frog', line: ['frog', '...Tiny Timmy. I used to call him that.', 'upset'] }, { if: 'frog', line: ['you', 'I know.', 'upset'] }, { if: 'frog', line: ['frog', "There'll be others like him. We have to find them.", 'upset'] }, { all: 'find', but: 'frog' }, ['you', 'We find them. All of them.', 'neutral']] },
  ], [
    { room: 'dawn', lines: [{ place: HILL }, { any: 'itsdead' }, { if: 'dead', line: { any: 'cost' } }, ['you', "Stay with it. I don't want it left on its own.", 'upset'], { any: 'gentle' }] },
    { room: 'bay', tune: 'grub', home: true, lines: [{ place: BAY }, ['you', 'Is there anything in there about where they took him?', 'neutral'], ['grub', 'No. He was only thinking about home.', 'upset'], ['you', '...', 'upset'], { if: 'frog', line: ['', "Freddie comes down in the end. You give him the tie, and you stay with him until he's ready to come up."] }, { if: 'frog', line: ['frog', "I should like to go and find the rest of them, please.", 'upset'] }, { if: 'frog', line: ['you', 'So should I.', 'neutral'] }, { if: '!frog', line: ['you', "I'll look after this. For Freddie.", 'upset'] }, { if: '!frog', line: { any: 'find' } }, { if: '!frog', line: ['you', 'Yes. We will.', 'neutral'] }] },
  ]],
};

// ---- the night it comes, once you know who it is. Nobody else does ----
export const KNOWN = [[
  { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', 'There he is.', 'upset'], { any: 'seenit' }, ['you', 'Yes. We call it the Moth.', 'upset'], { any: 'whosaid' }, ['you', "It'll do for tonight. Get your kit on.", 'upset']] },
  { room: 'office', lines: [{ place: DOOR }, ['you', "That's somebody's brother, Grub.", 'upset'], ['grub', 'I know. I can hear him.', 'upset'], ['you', 'Is there any way of getting him out of there?', 'upset'], ['grub', "Not one that I know.", 'upset'], ['you', 'Then the kindest thing we can do is stop it.', 'upset'], { if: 'frog', line: ['grub', 'Are you going to tell Freddie?', 'neutral'] }, { if: 'frog', line: ['you', 'Not when he might have to shoot at it.', 'upset'] }, { title: ['The Moth', 'Choose who goes'] }] },
], [
  { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', "It's called the Moth. We do this quickly, and we do it properly.", 'neutral'], { any: 'named' }] },
  { room: 'office', lines: [{ place: DOOR }, ['you', "I keep thinking he'll look at one of them and stop.", 'upset'], ['grub', "He doesn't know who anybody is. It isn't his fault.", 'upset'], ['you', "No. It's theirs.", 'neutral'], ['grub', '...', 'upset'], ['you', 'Not yours, Grub.', 'neutral'], ['grub', "I know. It still feels like it.", 'upset'], { title: ['The Moth', 'Choose who goes'] }] },
]];
// and if he kills all of them
export const LOST = [[['you', "He killed them. He doesn't even know that he did it.", 'upset'], ['grub', "No. He'd be so sorry.", 'upset'], ['you', 'Take me back.', 'upset']], [['you', 'It just kept looking at them.', 'upset'], ['grub', "Next time, don't let him. He can't go for what he can't see.", 'neutral']]];

// ---- the sun comes up, and her mother takes it all back. none: a win from before there was a tie ----
const back = [['you', 'So we know something she doesn\'t want us to know.', 'neutral'], ['grub', "Both of us do. She can't take it off me, and she can't take it off you.", 'neutral'], ['you', "Then take me back. We've got people to find.", 'neutral']];
export const DAWN = {
  none: [[['you', 'Held it again.', 'happy'], ['grub', "She's furious. It's wonderful. Hold on, here it comes.", 'happy']]],
  frog: [[['you', "The sun's coming up.", 'neutral'], ['grub', "My mother won't have it. I can feel her winding it all back.", 'upset'], ['you', 'Not now. We only just found out.', 'upset'], ['grub', "I know. And Freddie won't remember any of it.", 'upset'], ['you', 'And his brother will be up on that hill again.', 'upset'], ['grub', 'Yes.', 'upset'], ...back]],
  father: [[['you', "The sun's coming up.", 'neutral'], ['grub', "My mother won't have it. I can feel her winding it all back.", 'upset'], ['you', 'Then Freddie will be alive again.', 'neutral'], ['grub', "Yes. And so will Timmy. The way he is now.", 'upset'], ['you', "One day I'm going to have to tell him.", 'upset'], ...back]],
  told: [[['you', "He's asleep. He's still got hold of it.", 'upset'], ['grub', "She's winding it back. He won't have it when he wakes up.", 'upset'], ['you', "He'll go back to thinking Timmy died with the rest of Alpha.", 'upset'], ['grub', 'No. But you will.', 'neutral'], ['you', "...Then take me back. We've got people to find.", 'neutral']]],
  again: [
    [['grub', "Here it comes. She's never once been late.", 'neutral'], ['you', 'Could you hear him, this time?', 'upset'], ['grub', 'Right up to the end.', 'upset'], ['you', "...Then let's go and find the others.", 'neutral']],
    [['you', "That's one of them we know about.", 'neutral'], ['grub', "There'll be more. We'll find them.", 'neutral'], ['you', 'Take me back.', 'neutral']],
    [['grub', "She's furious. She always is, when you get this far.", 'neutral'], ['you', "Good. She's got something that belongs to us.", 'neutral']],
  ],
};

// which of them it is. knows: B.tie. frog: how Freddie is: 'ok', 'dead', or nothing if he hasn't been found yet this run
export const which = (knows, frog) => !knows ? (frog === 'dead' ? 'father' : 'frog') : knows === 'father' && frog === 'ok' ? 'told' : 'again';
export const after = (knows, how) => how === 'again' ? knows : how === 'father' ? 'father' : 'frog';
