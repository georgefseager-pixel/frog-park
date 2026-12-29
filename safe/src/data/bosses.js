// What's said round the two that end a phase: before, when every siren goes, and afterwards. sim: data/phases.js says when, main.js plays them.
//
// How to change it. A scene is a list of lines, like data/story.js, with three more kinds:
//   { any: 'sirens' }       one of the people who are there says something, out of SAY.sirens below. Never the same person twice running
//   { all: 'cheer' }        everybody who's there at once, the same way
//   { if: 'dead', ... }     only when it's true (dead: somebody didn't come home. clean: everybody did. few: there are four or fewer of them left. once / often: beaten by it one time, or more. moth: you know what's coming after the nest)
// 'you' is the commander, either of them, so nobody ever says "he" or "she" about you. Grub only talks to you: the others can't hear her, or see her.
// {night} which night it is, {dead} who didn't come home, {left} how many did, {times} how many times it's beaten you.
//
// Which scene is played depends on every run before this one, not only this one:
//   first   it's never been beaten, and it's never beaten you
//   lost    it's beaten you, and you've never beaten it
//   won     you've beaten it before, even if you've lost to it since
export const SAY = {
  // every siren in the city, all at once
  sirens: {
    rabbit: ["Is that ALL of them?", 'upset'], frog: ["That's every siren in the city. All of them.", 'upset'], wasp: ["Oh my. They've never all gone off at once.", 'upset'], shark: ["Why are they all going off? They never all go off.", 'upset'],
    alien: ["That's not one siren. That's all of them.", 'upset'], ghost: ["I didn't touch it. I swear. This one isn't me.", 'upset'], lizard: ["Um. They're all going. Every single one.", 'upset'], doctor: ["That's every alarm we've got. Some of those don't even work.", 'upset'],
  },
  nest: {
    rabbit: ["Good. I've been wanting to know where they come from.", 'happy'], frog: ["So that is where they've all been coming from.", 'casual'], wasp: ["Then we'd better go and see to it.", 'casual'], shark: ["In the middle of town? There's people there.", 'upset'],
    alien: ["That's why it's been so loud over there.", 'upset'], ghost: ["A whole nest. I'm going to need more pockets.", 'happy'], lizard: ["Um. That's going to be a lot of them, isn't it?", 'upset'], doctor: ["A whole nest! Nobody's ever been right inside one.", 'happy'],
  },
  // how could you possibly know that?
  howknow: {
    rabbit: ["How d'you know that? It's only just gone off.", 'casual'], frog: ["The sirens have only just started. How can you know that?", 'casual'], wasp: ["Has somebody rung, dear? I didn't hear the phone.", 'casual'], shark: ["Did somebody call? Nobody told me.", 'casual'],
    alien: ["I can hear everything in this city, and I didn't know that.", 'casual'], ghost: ["That's my trick. Knowing things. Stop it.", 'casual'], lizard: ["Um. Nobody's told us where it is yet.", 'casual'], doctor: ["Is that a guess? It's a very good guess.", 'happy'],
  },
  cheer: {
    rabbit: ["Did you SEE that? Did you SEE it?", 'happy'], frog: ["I should like it in writing that we were magnificent.", 'happy'], wasp: ["Well done, everybody. Oh, well done.", 'happy'], shark: ["We did it! We actually did it!", 'happy'],
    alien: ["Okay. That was... okay, that was pretty good.", 'happy'], ghost: ["And the crowd goes wild!", 'happy'], lizard: ["Um. We won. I think we won.", 'happy'], doctor: ["Every single one of them! I counted!", 'happy'],
  },
  // is there anything big out there?
  justus: {
    rabbit: ["There's nothing LEFT. That's the whole point.", 'casual'], frog: ["Not a thing. We were very thorough.", 'casual'], wasp: ["Nothing at all, dear. It was only us.", 'casual'], shark: ["Nope. Just us. Why, should there be?", 'casual'],
    alien: ["I can't hear anything. And I'd hear it.", 'casual'], ghost: ["Nothing. If there was, I'd still be running.", 'casual'], lizard: ["Um. No. I looked twice.", 'casual'], doctor: ["Nothing at all. Were you expecting something?", 'casual'],
  },
  // you've gone a funny colour
  allright: {
    rabbit: ["You were WORRIED about us.", 'happy'], frog: ["One might almost think you'd been worried.", 'happy'], wasp: ["Sit down a minute. You've gone quite white.", 'casual'], shark: ["You all right, boss? D'you want some toast?", 'casual'],
    alien: ["You were really scared, weren't you?", 'casual'], ghost: ["Boss. Breathe. In, and then out.", 'happy'], lizard: ["Um. You can sit down. If you want.", 'casual'], doctor: ["Your pulse is a hundred and thirty, and you weren't even there.", 'casual'],
  },
  cost: {
    rabbit: ["We got it. We got all of it. It wasn't worth it.", 'upset'], frog: ["It's done. I'd only rather everybody had seen it.", 'upset'], wasp: ["It's gone. But we haven't all come home, dear.", 'upset'], shark: ["We won. It doesn't feel like it.", 'upset'],
    alien: ["It's so quiet in the van.", 'upset'], ghost: ["I haven't got a joke. Don't look at me.", 'upset'], lizard: ["I should have been in front.", 'upset'], doctor: ["I did everything right. I did everything RIGHT.", 'upset'],
  },
  // it's beaten once already, but not in a way any of them know about
  firsttime: {
    rabbit: ["Tired of what? We've never done it before.", 'casual'], frog: ["This was the first time, surely.", 'casual'], wasp: ["Have you seen us do it before, dear?", 'casual'], shark: ["We've only done it once!", 'happy'],
    alien: ["It happened one time. Just now.", 'casual'], ghost: ["You say that like there's been a rehearsal.", 'happy'], lizard: ["Um. We've only done it the once.", 'casual'], doctor: ["Statistically, this is the first one.", 'happy'],
  },
  footage: {
    rabbit: ["Boss. The camera on Gallows Hill. You want to see this.", 'upset'], frog: ["There's one camera still working on Gallows Hill. I think you should look.", 'upset'], wasp: ["Come and look at this. It's from the camera on Gallows Hill.", 'upset'], shark: ["Boss? The camera on Gallows Hill has seen something. Something big.", 'upset'],
    alien: ["Gallows Hill. The camera's still going. Just look at it.", 'upset'], ghost: ["Come and see this. It's Gallows Hill. I'm not joking, for once.", 'upset'], lizard: ["Um. Boss? There's something on the camera. Up at Gallows Hill.", 'upset'], doctor: ["Look at this! It's Gallows Hill. Look how BIG it is!", 'upset'],
  },
  // you've seen that before
  seenit: {
    rabbit: ["That's what? You've SEEN one of those?", 'casual'], frog: ["You say that as though you've met.", 'casual'], wasp: ["You know what that is, don't you?", 'casual'], shark: ["You know about it? What is it?", 'upset'],
    alien: ["Your heart just went mad. You've seen that before.", 'casual'], ghost: ["You've gone very still. I don't like it when you go still.", 'casual'], lizard: ["Um. Have you seen it before?", 'casual'], doctor: ["You've seen one? Where? When? How many legs?", 'happy'],
  },
  report: {
    rabbit: ["What report?", 'casual'], frog: ["I've read every report there is. That isn't in one.", 'casual'], wasp: ["It must have been a dreadful report.", 'upset'], shark: ["That must've been a really scary report.", 'upset'],
    alien: ["That's not a report face.", 'casual'], ghost: ["Remind me never to borrow your books.", 'happy'], lizard: ["Um. Did they win? In the report?", 'upset'], doctor: ["Which report? Can I borrow it?", 'happy'],
  },
  dub: {
    rabbit: ["It looks like a moth. A massive, horrible moth.", 'casual'], frog: ["It's a moth. A moth the size of a house.", 'upset'], wasp: ["It's a bit like a moth, isn't it? I used to like moths.", 'casual'], shark: ["It looks like a moth. I don't think I like moths.", 'upset'],
    alien: ["It's a moth. Why is it a MOTH?", 'upset'], ghost: ["That's a moth. We're going to need a bigger lamp.", 'happy'], lizard: ["Um. It looks a bit like a moth.", 'casual'], doctor: ["Wings, antennae, all that fluff. It's basically a moth!", 'happy'],
  },
  named: {
    rabbit: ["The Moth. Right. Let's go and swat it.", 'happy'], frog: ["The Moth. Short, and to the point.", 'casual'], wasp: ["It's a little less frightening with a name.", 'casual'], shark: ["The Moth. Okay. I can hit something called the Moth.", 'casual'],
    alien: ["Great. It's got a name. Now it's real.", 'upset'], ghost: ["I was going to say Flappy.", 'happy'], lizard: ["Um. That's a good name. For a bad thing.", 'casual'], doctor: ["I'll put it on a form.", 'happy'],
  },
  // later runs: you call it that before any of them have
  whosaid: {
    rabbit: ["Who called it that?", 'casual'], frog: ["Is that its proper name?", 'casual'], wasp: ["Is that what it's called, dear?", 'casual'], shark: ["The Moth. Yeah. It does look like one.", 'casual'],
    alien: ["That's a good name. I hate it.", 'upset'], ghost: ["I'd have gone with Flappy.", 'happy'], lizard: ["Um. Who named it?", 'casual'], doctor: ["Is that what it says on the form?", 'happy'],
  },
  itsdead: {
    rabbit: ["It's DEAD! We killed it! It's DEAD!", 'happy'], frog: ["I do hope somebody is taking photographs.", 'happy'], wasp: ["Oh, you clever things. All of you.", 'happy'], shark: ["It's dead! It's properly dead! I checked!", 'happy'],
    alien: ["I'm never going outside again. But YES.", 'happy'], ghost: ["Who's scared of a moth? Not me. Not any more.", 'happy'], lizard: ["Um. Can I sit down now?", 'happy'], doctor: ["It's enormous! We beat something ENORMOUS!", 'happy'],
  },
  glad: {
    rabbit: ["Boss, are you crying?", 'happy'], frog: ["General. I do believe you're smiling.", 'happy'], wasp: ["I can hear you smiling, you know.", 'happy'], shark: ["You sound really happy, boss!", 'happy'],
    alien: ["You can breathe now. I can hear you not breathing.", 'happy'], ghost: ["Is that a laugh? Nobody move. It might stop.", 'happy'], lizard: ["You sound happy. That's nice.", 'happy'], doctor: ["Is that you making that noise? Are you all right?", 'happy'],
  },
  bringit: {
    rabbit: ["We're WHAT?", 'upset'], frog: ["In the van? My coat is in the van.", 'upset'], wasp: ["I'll put some sheets down.", 'casual'], shark: ["It won't fit. Will it fit?", 'casual'],
    alien: ["No. Absolutely not. No.", 'upset'], ghost: ["Best souvenir EVER.", 'happy'], lizard: ["Um. I can take one end.", 'casual'], doctor: ["Can we? Can we REALLY?", 'happy'],
  },
};

const NIGHT = ['Night {night}', 'Two in the morning'], DOOR = ['Your office', 'With the door shut'], HOME = ['Back at base', 'An hour later'], HILL = ['Gallows Hill', 'Over the radio'], BAY = ['Back at base', 'Nobody else will go near it'];
const four = [{ if: 'few', line: ['grub', "You'll need everybody you've got.", 'neutral'] }, { if: '!few', line: ['grub', "You can only take four of them.", 'neutral'] }];

export const BOSSES = {
  nest: {
    before: {
      first: [[
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'sirens' }, ['you', "It's Bellwether. There's a nest there, right in the middle of the city.", 'neutral'], { any: 'nest' }, ['you', 'Get your kit on. All of you. Two minutes.', 'neutral']] },
        { room: 'office', lines: [{ place: DOOR }, ['grub', "You're shaking.", 'neutral'], ['you', 'There was a nest the night they all died. We nearly had it.', 'upset'], ['you', 'And then that thing came down out of the sky.', 'upset'], ['grub', 'I remember.', 'upset'], ['you', "All eight of them, Grub. If it's there tonight, they're not ready for it.", 'upset'], ['you', 'Is it out there? Can you feel it?', 'neutral'], ['grub', "Not close. But I'm only small. I can't feel very far.", 'neutral'], ['you', "And if we don't go?", 'neutral'], ['grub', "Then there'll be more of them every night, until there isn't a city.", 'upset'], ['you', '...Right.', 'neutral'], ...four, { title: ['The nest', 'Choose who goes'] }] },
      ]],
      lost: [[
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'sirens' }, ['you', "It's the nest. It's in Bellwether.", 'upset'], { any: 'howknow' }, ['you', 'Call it a bad feeling. Get your kit on.', 'neutral']] },
        { room: 'office', lines: [{ place: DOOR }, { if: 'once', line: ['you', "I've lost them there before.", 'upset'] }, { if: 'often', line: ['you', "That nest has beaten me {times}. Every time I've got this far.", 'upset'] }, ['grub', "You know what's in there now, though. You didn't before.", 'happy'], ['you', 'And if that thing comes down on them as well?', 'upset'], ['grub', "Then we go back, and you'll know that too.", 'neutral'], ['you', "They're not ready.", 'upset'], ['grub', "They're readier than last time. I've been watching.", 'happy'], ['you', "...I'm not losing them to that street again.", 'neutral'], { title: ['The nest', 'Choose who goes'] }] },
      ], [
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'sirens' }, ['you', 'I know where that is.', 'upset'], { any: 'howknow' }, ['you', 'Bellwether. A nest. Three clutches, and something big stood guard.', 'neutral']] },
        { room: 'office', lines: [{ place: DOOR }, ['grub', "You've gone quiet.", 'neutral'], ['you', "I'm working out what I did wrong last time.", 'upset'], ['grub', 'Do you want me to tell you?', 'neutral'], ['you', '...No.', 'neutral'], ['grub', 'Good. It was a long list.', 'happy'], ['you', "Is it out there? The big one?", 'upset'], ['grub', "I can't feel it. That's all I can promise.", 'neutral'], ['you', "It'll have to do.", 'neutral'], { title: ['The nest', 'Choose who goes'] }] },
      ]],
      won: [[
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'sirens' }, ['you', "It's the nest, in Bellwether. Boots on.", 'neutral'], { any: 'howknow' }, ['you', "I've had some practice.", 'happy']] },
        { room: 'office', lines: [{ place: DOOR }, ['grub', "You're not shaking this time.", 'happy'], ['you', "We've beaten it before.", 'neutral'], ['grub', "You have. They haven't.", 'neutral'], ['you', "...No. They don't know that they can.", 'upset'], ['grub', 'Then tell them.', 'happy'], { title: ['The nest', 'Choose who goes'] }] },
      ], [
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'sirens' }, ['you', 'Right on time.', 'neutral'], { any: 'howknow' }, ['you', "It's a nest, and we're going to burn it. Two minutes, everybody.", 'neutral']] },
        { room: 'office', lines: [{ place: DOOR }, { if: 'moth', line: ['you', "The nest, we can do. It's what comes after it.", 'upset'] }, { if: '!moth', line: ['you', "I know we can do it. I still don't like sending them.", 'upset'] }, { if: 'moth', line: ['grub', "That's four nights away.", 'neutral'] }, { if: '!moth', line: ['grub', "I'd worry if you did.", 'happy'] }, { if: 'moth', line: ['you', "It never feels like four nights.", 'upset'] }, ['grub', 'One thing at a time. This one first.', 'neutral'], { title: ['The nest', 'Choose who goes'] }] },
      ]],
    },
    // you've beaten it. first is the first time ever, whether or not it had beaten you before
    after: {
      first: [[
        { room: 'night', lines: [{ place: HOME }, { if: 'clean', line: { all: 'cheer' } }, { if: 'dead', line: { any: 'cost' } }, { if: 'dead', line: ['you', 'I know. Sit down. All of you.', 'upset'] }, ['you', 'Was there anything else out there? Anything big?', 'upset'], { any: 'justus' }, { if: 'clean', line: ['you', "...No. No, that's good. That's very good.", 'happy'] }, { if: 'clean', line: { any: 'allright' } }, { if: 'clean', line: ['you', "I've never been better. Go and eat something. All of you.", 'happy'] }, { if: 'dead', line: ['you', '...No. I wasn\'t. {dead} would be proud of you. Go and get some sleep.', 'upset'] }, { pause: 0.9 }, ['grub', "It didn't come.", 'happy'], { if: 'clean', line: ['you', "No. It didn't.", 'happy'] }, { if: 'dead', line: ['you', "It didn't have to.", 'upset'] }, { if: 'clean', line: ['grub', "You're allowed to breathe out now.", 'happy'] }, { if: 'dead', line: ['grub', "{left} came home. The night it came, nobody did.", 'neutral'] }] },
      ]],
      won: [[
        { room: 'night', lines: [{ place: HOME }, { if: 'clean', line: { all: 'cheer' } }, { if: 'dead', line: { any: 'cost' } }, { if: 'clean', line: ['you', 'I never get tired of that.', 'happy'] }, { if: 'clean', line: { any: 'firsttime' } }, { if: 'clean', line: ['you', '...Of hearing you lot shout. Go and eat something.', 'happy'] }, { if: 'dead', line: ['you', "{dead} got us there. We don't waste it.", 'upset'] }, { pause: 0.9 }, { if: 'moth', line: ['grub', "It'll be on its way now.", 'neutral'] }, { if: 'moth', line: ['you', 'I know. Let them have tonight.', 'neutral'] }, { if: '!moth', line: ['grub', "It still hasn't come.", 'happy'] }, { if: '!moth', line: ['you', "Don't say that out loud.", 'happy'] }, { if: '!moth', line: ['grub', "I didn't. I never do.", 'happy'] }] },
      ], [
        { room: 'night', lines: [{ place: HOME }, { any: 'cheer', if: 'clean' }, { any: 'cheer', if: 'clean' }, { any: 'cost', if: 'dead' }, ['you', 'Nothing big out there?', 'neutral'], { any: 'justus' }, { if: 'clean', line: ['you', 'Good. Then somebody put the kettle on.', 'happy'] }, { if: 'dead', line: ['you', 'Then get some sleep, if you can.', 'upset'] }, { pause: 0.9 }, { if: 'moth', line: ['you', 'Four nights.', 'neutral'] }, { if: 'moth', line: ['grub', "Four nights. I'll be bigger by then. A bit.", 'happy'] }, { if: '!moth', line: ['you', 'So what comes next?', 'neutral'] }, { if: '!moth', line: ['grub', "I don't know. I only ever remember as far as you've been.", 'neutral'] }] },
      ]],
    },
    // how it ended, when this is what ended it. all: nobody walked away. some: they got out, and it's still there
    fall: {
      all: [[['you', 'It was the nest. It was only the nest.', 'upset'], ['grub', "It'll still be there next time. So will you.", 'neutral']], [['you', 'There were too many of them.', 'upset'], ['grub', 'There always are. You got further in than I thought you would.', 'happy']]],
      some: [[['you', 'We got out.', 'neutral'], ['grub', "The nest didn't stop, though. By the morning there'll be too many of them for anybody.", 'upset'], ['you', '...Take us back, then.', 'upset']]],
    },
  },
  moth: {
    before: {
      first: [[
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', "...", 'upset'], ['you', "That's it.", 'upset'], { any: 'seenit' }, ['you', '...In a report. Once.', 'neutral'], { any: 'report' }, ['you', "It doesn't matter. It's here, and we need something to call it.", 'neutral'], { any: 'dub' }, ['you', 'The Moth, then.', 'neutral'], { any: 'named' }] },
        { room: 'office', lines: [{ place: DOOR }, ['you', "That's what killed them, Grub. All eight.", 'upset'], ['grub', 'I know. I felt it come down.', 'upset'], ['you', 'Are they ready?', 'upset'], ['grub', '...', 'neutral'], ['grub', 'I think so.', 'neutral'], ['you', 'You think so.', 'neutral'], ['grub', "Back then, they'd had one day, and they'd only just met you.", 'happy'], ['grub', "And it always looks at somebody before it goes for them. I can feel it looking. I'll tell you who.", 'neutral'], ['you', "...Then let's go and get it.", 'neutral'], { title: ['The Moth', 'Choose who goes'] }] },
      ]],
      lost: [[
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', "There you are.", 'upset'], { any: 'seenit' }, ['you', 'We call it the Moth.', 'neutral'], { any: 'whosaid' }, ['you', 'Somebody I used to know called it that.', 'upset']] },
        { room: 'office', lines: [{ place: DOOR }, { if: 'once', line: ['you', "It's beaten me once already. Twice, with the first day.", 'upset'] }, { if: 'often', line: ['you', "It's beaten me {times}. More, with the first day.", 'upset'] }, ['you', 'Are they ready?', 'upset'], ['grub', 'You asked me that last time.', 'neutral'], ['you', 'And what did you say?', 'neutral'], ['grub', 'I said I thought so.', 'neutral'], ['you', 'And now?', 'neutral'], ['grub', 'Now I think so a bit more.', 'happy'], { title: ['The Moth', 'Choose who goes'] }] },
      ], [
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', "I know what it is. It's the Moth.", 'upset'], { any: 'whosaid' }, ['you', 'Somebody braver than me named it.', 'neutral'], { any: 'named' }] },
        { room: 'office', lines: [{ place: DOOR }, ['you', 'It looks at them, and then it goes for them. So they get out of its sight.', 'neutral'], ['grub', 'And when it goes up?', 'neutral'], ['you', 'It comes down where the shadow is. If nobody is under it, it gets stuck.', 'neutral'], ['grub', "See? You know more about it than I do now.", 'happy'], ['you', 'It cost enough.', 'upset'], ['grub', "They're ready. I think they are.", 'neutral'], { title: ['The Moth', 'Choose who goes'] }] },
      ]],
      won: [[
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', "Evening.", 'neutral'], { any: 'seenit' }, ['you', "That's the Moth, and it isn't as big as it looks.", 'happy'], { any: 'whosaid' }, ['you', 'A friend of mine. Get your kit on.', 'happy']] },
        { room: 'office', lines: [{ place: DOOR }, ['grub', "You don't sound frightened.", 'neutral'], ['you', "I'm always frightened. I've just got better at it.", 'happy'], ['grub', "Are they ready?", 'neutral'], ['you', "That's my line.", 'happy'], ['grub', "I know. I think they are, and I want another look at it.", 'happy'], { title: ['The Moth', 'Choose who goes'] }] },
      ], [
        { room: 'echo', lines: [{ place: NIGHT }, { fx: 'sirens' }, { any: 'footage' }, { ant: 'film' }, ['you', "It's the Moth. We've been expecting it.", 'neutral'], { any: 'whosaid' }, ['you', "Never mind that. It's been beaten before, and it's about to be beaten again.", 'happy'], { any: 'named' }] },
        { room: 'office', lines: [{ place: DOOR }, ['you', 'One more time, then.', 'neutral'], ['grub', "It won't be any easier because you've done it before.", 'neutral'], ['you', 'No. But I know that it can be done.', 'neutral'], ['grub', 'So do I. Go on. I want to know what it is.', 'happy'], { title: ['The Moth', 'Choose who goes'] }] },
      ]],
    },
    after: {
      first: [[
        { room: 'dawn', lines: [{ place: HILL }, { if: 'clean', line: { all: 'itsdead' } }, { if: 'dead', line: { any: 'itsdead' } }, { if: 'dead', line: ['you', 'Say that again.', 'neutral'] }, { if: 'dead', line: { any: 'itsdead' } }, { if: 'clean', line: ['you', "It's dead. It's really dead. And you're all still there.", 'happy'] }, { if: 'clean', line: { any: 'glad' } }, { if: 'clean', line: ['you', "You've no idea how long I've waited for that.", 'happy'] }, { if: 'dead', line: ['you', "It's dead. {dead} should have seen it.", 'upset'] }, { if: 'dead', line: { any: 'cost' } }, { pause: 0.8 }, ['grub', 'Bring it home.', 'neutral'], ['you', 'What?', 'neutral'], ['grub', 'The Moth. All of it. Bring it here.', 'neutral'], ['you', "It's bigger than the van, Grub.", 'neutral'], ['grub', "Please. I have to look at it. There's something wrong with it.", 'upset'], ['you', "...One more job, everybody. We're bringing it back with us.", 'neutral'], { any: 'bringit' }] },
        { room: 'bay', tune: 'grub', lines: [{ place: BAY }, ['you', "There. It's dead. It can't hurt anybody.", 'neutral'], ['grub', 'Closer, please.', 'neutral'], ['you', "...", 'neutral'], ['grub', '...Oh.', 'upset'], ['you', 'What is it?', 'neutral'], ['grub', "It isn't right.", 'upset'], ['you', "None of them are right. They're Ants.", 'neutral'], ['grub', "No. This one's strange. I've never felt anything like it.", 'upset'], ['you', 'Strange how?', 'upset'], ['grub', "I don't know yet. I need longer with it.", 'neutral'], ['you', 'Then take as long as you need.', 'neutral'], ['grub', "I don't think we've got long.", 'upset']] },
      ]],
      won: [[
        { room: 'dawn', lines: [{ place: HILL }, { if: 'clean', line: { all: 'itsdead' } }, { if: 'dead', line: { any: 'itsdead' } }, { if: 'dead', line: ['you', "It's dead. {dead} should have seen it.", 'upset'] }, ['you', "Well done. Now bring it home. All of it.", 'neutral'], { any: 'bringit' }, ['you', "Don't ask. Mind the claws.", 'happy']] },
        { room: 'bay', tune: 'grub', lines: [{ place: BAY }, ['grub', 'Closer. Bit closer. There.', 'neutral'], ['you', 'Is it the same as last time?', 'neutral'], ['grub', "Yes. That's what I don't like about it.", 'upset'], ['you', 'Have you worked it out?', 'neutral'], ['grub', 'I nearly had it. Hold it still.', 'neutral'], ['you', "It's dead, Grub.", 'neutral'], ['grub', "Then it shouldn't be difficult.", 'happy']] },
      ], [
        { room: 'dawn', lines: [{ place: HILL }, { any: 'itsdead' }, { any: 'itsdead', if: 'clean' }, { if: 'clean', line: ['you', 'All of you, and it. That never gets old.', 'happy'] }, { if: 'clean', line: { any: 'firsttime' } }, { if: 'dead', line: { any: 'cost' } }, ['you', "Put it in the van. Grub's- I've got something to check.", 'neutral'], { any: 'bringit' }] },
        { room: 'bay', tune: 'grub', lines: [{ place: BAY }, ['you', 'Quickly. How long have we got?', 'neutral'], ['grub', 'Not long. Shh. I am looking.', 'neutral'], ['grub', "...It's still strange. It's strange in more places than I thought.", 'upset'], ['you', 'Is that good?', 'neutral'], ['grub', "It's interesting. I don't think it's good.", 'neutral']] },
      ]],
    },
    fall: {
      all: [[['you', 'It just kept looking at them.', 'upset'], ['grub', "Next time, don't let it. It can't go for what it can't see.", 'neutral']], [['you', "It's too big.", 'upset'], ['grub', "It bled. I saw it. If it can bleed, it can stop.", 'neutral']], [['you', 'I told you they were ready.', 'upset'], ['grub', 'No. I told YOU. I said I thought so.', 'upset'], ['you', '...Take me back.', 'upset']]],
      some: [[['you', 'We got out.', 'neutral'], ['grub', "It's coming down the hill behind you. I can feel it.", 'upset'], ['you', '...Take us back, then.', 'upset']]],
    },
  },
};
// she's hardly had time to look at it. The first time you kill the Moth, and then every time after that
export const DAWN = {
  first: [['you', "The sun's coming up. We did it. We actually did it.", 'happy'], ['grub', "You did. And my mother won't have it. I can feel her winding it all back.", 'upset'], ['you', "What about the Moth? You've hardly started.", 'upset'], ['grub', "I had a good look. I'll remember it. She can't take that.", 'neutral'], ['you', 'And was there something?', 'neutral'], ['grub', 'There was something. Bring me another one.', 'happy']],
  won: [
    [['you', 'Held it again.', 'happy'], ['grub', "She's furious. It's wonderful. Hold on, here it comes.", 'happy']],
    [['grub', 'Not yet! I was just getting to the good bit!', 'upset'], ['you', 'Is she doing it now?', 'neutral'], ['grub', "Yes. I'll need another one.", 'upset'], ['you', "I'll see what I can do.", 'happy']],
    [['you', 'Did you get anything?', 'neutral'], ['grub', "A bit more. It's like trying to read a book while somebody shuts it.", 'neutral'], ['you', "Then we'll open it again.", 'happy']],
  ],
};

// ---- putting a scene together: only the people who are there, and only what's true ----
const NUM = ['Nobody', 'One of them', 'Two of them', 'Three of them', 'Four of them'], TIMES = ['', 'once', 'twice'];
const listed = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
// id: which boss. when: 'before' or 'after'. how: first, lost or won. o: { who: whoever is there, alive: how many there are altogether, dead: names, night, lost: how often it's beaten you, moth: have you met what comes next, pick(list, key): choose one }
export function scene(id, when, how, o) {
  const rand = o.rand || Math.random, pick = o.pick || (l => l[Math.floor(rand() * l.length)]), is = { dead: !!o.dead?.length, clean: !o.dead?.length, few: o.alive <= 4, once: o.lost === 1, often: o.lost > 1, moth: !!o.moth }, ok = t => !t || (t[0] === '!' ? !is[t.slice(1)] : is[t]);
  const fill = s => s.replace('{night}', o.night).replaceAll('{dead}', listed(o.dead || [])).replace('{left}', NUM[Math.min(4, o.who.length)]).replace('{times}', TIMES[o.lost] || `${o.lost} times`);
  let bag = []; const next = last => { if (!bag.length) bag = [...o.who].sort(() => rand() - 0.5); const n = o.who.length > 1 && bag[0] === last ? 1 : 0; if (n && bag.length < 2) bag.push(...[...o.who].filter(k => k !== last).sort(() => rand() - 0.5)); return bag.splice(n, 1)[0]; }; let last = null; const said = {};
  // whoever has already said theirs doesn't say it again
  const one = key => { const left = o.who.filter(k => !said[key]?.includes(k)); if (!left.length) return null; let k = next(last), n = 0; while (!left.includes(k) && n++ < 20) k = next(last); if (!left.includes(k)) k = left[0]; last = k; (said[key] ||= []).push(k); return [k, ...SAY[key][k]]; };
  return pick(BOSSES[id][when][how], `${id}_${when}_${how}`).map(S => ({ ...S, grub: true, lines: S.lines.filter(l => ok(l.if)).map(l => l.line || l).map(l => l.any ? one(l.any) : l.all ? (o.who.length > 1 ? (said[l.all] = [...o.who], { all: o.who.map(k => [k, ...SAY[l.all][k]]), names: true }) : one(l.all)) : l.place ? { place: l.place.map(fill) } : Array.isArray(l) ? [l[0], fill(l[1]), l[2]] : l).filter(Boolean) }));
}
