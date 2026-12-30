// What people say in a fight. sim/talk.js decides when, and who's there to say it.
//
// How to read it, and change it:
//   "Rae: Next."                          Rae says it. She has to be there and on her feet.
//   ["Rae: Next.", "Freddie: One each."]  An exchange. Everybody in it has to be there, or it isn't used.
//   "[atlas] Rae: Timber."                Only when that's true. Several can go in one pair of brackets, with commas.
//   "Next."                               No name in front: it's whoever the list belongs to.
//   "them: Cheers."                       Whoever it was done to.
//   "Boss: Keep moving."                  The commander, on the radio.
//   {who} {he} {him} {his} {He} {His}      The other person: the one it was done to, or the one who's hurt.
//
// What can go in the brackets:
//   the job      clutch rescue hold relight join last (the nest) beast (the Moth)          the weather   rain drizzle storm clear mist, or inside
//   where        street arcade station warehouse baths park pier carpark cemetery (!street is anywhere else)
//   the Ant      nipper duster hawk weaver luna atlas blister bombardier hornet stag mantis cicada
//   people       with Doug, to Doug (done to), by Doug (done by), gone Doug (lost earlier in the run), new Doug (just joined), sore Doug (wounded)
//   the city     dark (somewhere's got no lights left), dark docks (or bellwether lanes linden cinder gallows: that one has)
//   crit         only for the critical hits people say out loud: kill (it's dead)
//   shots        crit lucky (a bad chance came off) sure (a good chance missed) again (missed twice running) far near roof marked watch (overwatch)
//   kills        three five end (that was the last one)
//   being hurt   big low
//   the night    early late
//   the van      two (more than one of them is still lying out there)
//   the end      clean (nobody hurt) close (a near thing) lost (somebody died)
//   the Moth     known (you've seen the tie, so you know who it is. !known is before that)
//                what it's just murmured: noise (only a noise yet), nearly (nearly words), word (that was a word), where (it can't find somebody), stuck, ff (the one it only ever makes at Freddie)
export const CHATTER = {
  // ---- before anything has happened ----
  open: [
    // what it's costing when a district's gone dark: data/districts.js
    ["[dark] Rae: There's more of them than there used to be.", "Freddie: They do seem to like it dark."], ["[dark] Boss: There are more of them about since the lights went. Count them as you go."],
    ["[dark cinder] Freddie: One doesn't seem to have been given a full magazine.", "Rae: None of us have. So don't miss."], ["[dark cinder] Boss: Go easy on the ammunition. There's no more coming from Cinder Row."],
    ["[dark linden] Willow: Did anybody sleep?", "Robin: I could hear them in the trees. All night.", "Willow: ...Nobody, then."], ["[dark linden] Boss: I know nobody's slept. Stay close, and look after each other."],
    ["[dark gallows] Boss: There's nobody watching from the hill any more. You won't see them until they're close."], ["[dark gallows] Jensen: I can't see a thing.", "Gregor: Um. I don't think they mind."],
    ["[dark lanes] Willow: I'm nearly out of bandages. Nobody go down, please.", "Rae: Wasn't planning to."], ["[dark lanes] Boss: We're short of bandages. If somebody goes down, get to them fast."],
    ["[dark docks] Doug: The docks are all dark now. I liked the docks.", "Beatrix: We'll get them back, dear."],
    ["[dark bellwether] Robin: The whole middle of the city's off. It's so quiet.", "Beatrix: That isn't as nice as it sounds, is it?"],
    ["[clutch, street] Boss: One clutch, somewhere up that street. Find it. Finish it.", "Rae: Finally. One I can remember."],
    ["[clutch] Willow: They like to lay somewhere warm. It won't be far in.", "Robin: Great. Love knowing that."],
    ["[clutch] Jensen: I brought something for it.", "Freddie: Is it ticking?", "Jensen: ...Not yet."],
    ["[clutch] Doug: Do we have to do the clutch? They're only just hatched.", "Willow: They eat people, Doug.", "Doug: ...Fair enough."],
    ["[clutch] Boss: Every minute that thing stands, there are more of them.", "Freddie: Then we shan't dawdle."],
    ["[rescue] Boss: Five people in there. I want them home.", "Doug: Right then. Nobody gets left."],
    ["[rescue] Beatrix: They'll be frightened. Speak softly to them, please.", "Rae: I AM speaking softly."],
    ["[rescue] Gregor: Um. I can carry two.", "Boss: I know you can."],
    ["[rescue] Doug: Should I go first, or will I scare them?", "Beatrix: Visor up, love. You've got a kind face."],
    ["[rescue] Robin: Five heartbeats. Four of them are going really fast.", "Boss: And the other one?", "Robin: ...Going really slow."],
    ["[rescue] Freddie: People first. Ants second. My reputation third.", "Rae: That's new."],
    ["[hold] Boss: That generator is all the light this district has got left. Stand in front of it.", "Gregor: I can do that."],
    ["[hold] Robin: One light on in the whole district, and we're stood next to it.", "Jensen: Cosy."],
    ["[hold] Rae: So we just wait here and they come to us?", "Boss: Yes.", "Rae: ...I love this one."],
    ["[hold, street] Freddie: Pick a window each. Nobody shoots mine.", "Doug: Which one's yours?", "Freddie: All of them."],
    ["[relight] Boss: Three fuse boxes. They'll come running every time you touch one.", "Jensen: So it's a doorbell."],
    ["[relight] Robin: I can't see a thing.", "Beatrix: No. Neither can they, if we're quiet."],
    ["[relight] Willow: They steer by light. So this is about to get interesting.", "Freddie: I do wish you'd stop using that word."],
    ["[relight] Gregor: It's very dark.", "Rae: You're not scared of the dark, are you?", "Gregor: Um. No.", "Rae: ...Stick by me anyway."],
    ["[last] Boss: This is where they come from. Three of them, and all three have to go.", "Rae: Good."],
    ["[last] Doug: If this goes wrong, I just wanted to say-", "Rae: Don't.", "Doug: ...All right."],
    ["[last] Jensen: I haven't got a joke for this one.", "Robin: ...That's the scariest thing you've ever said."],
    ["[last] Freddie: It has been a privilege. I shan't be saying it twice.", "Willow: That's fine. I recorded it."],
    ["[last] Gregor: Everybody stay behind me. Please. Just tonight.", "Beatrix: Not tonight, love. Beside you."],
    // the Moth. By now it's been given its name
    ["[beast] Boss: There it is. Nobody take their eyes off it.", "Robin: I can't. I've tried."],
    ["[beast] Boss: It picks somebody, and then it goes for them. If it's you, get out of its sight.", "Rae: Or I could just hit it.", "Boss: Rae."],
    ["[beast] Willow: Look at the size of those wings.", "Freddie: I should prefer to look at them from further off."],
    ["[beast] Doug: It's looking at us.", "Beatrix: Then look back, love. All of us."],
    ["[beast] Gregor: Um. That's bigger than me.", "Doug: It's bigger than both of us, mate."],
    ["[beast] Jensen: I'm going to need a bigger round thing.", "Boss: Use all of the small ones."],
    ["[beast] Boss: You've beaten everything they've sent. This is one more. Take it apart."],
    ["[storm] Gregor: I don't love thunder.", "Doug: Me neither, mate. We'll stick together."],
    ["[storm] Freddie: Fire on the thunder. They'll never hear it.", "Rae: Or fire whenever you like, and let them hear it."],
    ["[storm] Boss: The storm's sitting right on top of you. Keep off the metal."],
    ["[storm] Willow: Lightning, wet ground, and I'm holding two electrodes.", "Jensen: Everyone stand near somebody else."],
    ["[rain] Robin: It's raining. I had a blanket.", "Beatrix: I packed you one. It's in the van.", "Robin: ...Thanks."],
    ["[rain] Rae: I'm soaked.", "Freddie: It's bracing.", "Rae: I'll brace you in a minute."],
    ["[rain] Doug: Nice bit of rain.", "Robin: You and I have never agreed on anything."],
    ["[drizzle, street] Beatrix: Mind the road. It's slippery, and I don't want to have to say so twice."],
    ["[drizzle] Jensen: Good night for it.", "Gregor: Is it?", "Jensen: No. I'm being brave."],
    ["[early] Boss: Nobody be a hero. I'd sooner have you back."],
    ["[early] Rae: You're not going to talk the whole time, are you?", "Boss: Only when you're doing it wrong.", "Rae: ...So the whole time."],
    ["[late] Boss: They're getting worse. So are the streets. Stay close to each other."],
    ["[late] Doug: I'm so tired I could sleep stood up.", "Gregor: You did. On the way here."],
    ["[late] Freddie: Remember when it was only one or two of them?", "Beatrix: I try not to, dear."],
    // ---- where it is, if it isn't a street: data/places.js ----
    ["[arcade] Boss: Shops shut at six. Something's been in there since. Check behind every counter."],
    ["[arcade] Rae: Finally. A reason to go shopping."],
    ["[arcade] Robin: One of those dummies just moved.", "Willow: It's a draught.", "Robin: From WHERE?"],
    ["[arcade] Beatrix: I buy my buttons in here.", "Freddie: Then we shall be careful of the button shop."],
    ["[station] Boss: Nothing's run through here since the lights went. Clear the platforms, then the train.", "Rae: Mind the gap.", "Boss: ...Yes, thank you."],
    ["[station] Gregor: Um. Is the electric off? On the rails?", "Boss: It's off.", "Gregor: Are you sure?", "Boss: Fairly."],
    ["[station] Freddie: I have never once been on time for a train.", "Beatrix: This one waited, dear."],
    ["[station] Doug: Does anybody else want to get on and just see where it goes?", "Robin: Yes."],
    ["[warehouse] Boss: Long rows and high shelves. Look down every one before you walk past it."],
    ["[warehouse] Jensen: So many places to hide. It's beautiful.", "Boss: They'll be thinking the same."],
    ["[warehouse] Gregor: I can see over most of it.", "Robin: Show-off."],
    ["[warehouse] Willow: Nobody shoot the drums until I've read the labels.", "Rae: How long's that going to take?", "Willow: How good's your aim?"],
    ["[baths] Doug: Oh, I like it here.", "Boss: You're not going in.", "Doug: ...I know."],
    ["[baths] Rae: The sign says no running.", "Boss: Run."],
    ["[baths] Robin: Everything echoes. I can hear them. I just can't tell you where."],
    ["[baths] Beatrix: Wet tiles, everybody. Little steps.", "Freddie: I shall do my very best."],
    ["[park] Boss: Trees on both sides and nobody about. Don't get spread out."],
    ["[park] Rae: I'm not going on the slide.", "Doug: Nobody asked you to go on the slide.", "Rae: ...After, though."],
    ["[park] Willow: They're drawn to the damp. And the dark. And the leaves.", "Jensen: So, a park."],
    ["[park] Freddie: Lovely spot for it. One could almost bring a hamper.", "Beatrix: I did, dear."],
    ["[pier] Boss: Water on three sides. Some of them will be coming up out of it."],
    ["[pier] Doug: I can smell the sea!", "Robin: That's chips."],
    ["[pier] Jensen: I could win one of those prizes.", "Freddie: You'd steal one.", "Jensen: I could win it quietly."],
    ["[pier] Gregor: The floor's moving. Is it meant to move?", "Beatrix: Don't look down, love."],
    ["[carpark] Boss: Seven floors up, and the ramp's the only way down. Keep off the edge."],
    ["[carpark] Robin: You can see the whole city from up here.", "Freddie: How does it look?", "Robin: ...Dark."],
    ["[carpark] Rae: Can I stand on the cars?", "Boss: Will it help?", "Rae: Does it have to?"],
    ["[carpark] Jensen: Everybody remember where we parked.", "Rae: Shut up, Jensen."],
    ["[cemetery] Boss: Some of those graves are open. I don't think it was the gravediggers."],
    ["[cemetery] Rae: Jensen. You must feel right at home.", "Jensen: Don't.", "Rae: What with being a ghost.", "Jensen: I said DON'T."],
    ["[cemetery] Beatrix: Good evening.", "Doug: Who are you talking to?", "Beatrix: It's only polite, love."],
    ["[cemetery] Gregor: I'm trying not to stand on anybody."],
    ["[mist] Robin: I can't see the end of my own arm.", "Freddie: Then nor can they.", "Robin: I really don't think that's how it works."],
    ["[mist] Boss: Fog's come down. Stay where you can see each other."],
    ["[clear] Doug: Look at that. No rain.", "Robin: Don't say it out loud."],
    ["[inside] Robin: It's warm. It's dry. I love this one.", "Rae: It's full of Ants.", "Robin: ...I liked this one."],
    // somebody who's only just joined
    ["[new Rae] Rae: Am I in front? I'm in front.", "Boss: You've been back a day.", "Rae: And I've been bored for all of it."],
    ["[new Freddie] Freddie: Do try to keep up. I shall endeavour to leave you some."],
    ["[new Beatrix] Beatrix: It's nice to be out with everybody again. Shall we?"],
    ["[new Doug] Doug: First one back. Don't worry about me. Actually, do a bit."],
    ["[new Robin] Robin: For the record, I'd like it known I was asleep.", "Boss: Noted."],
    ["[new Jensen] Jensen: Miss me?", "Boss: Four people have checked their pockets.", "Jensen: So, yes."],
    ["[new Gregor] Gregor: Um. I'm back. I'll just go at the front, if that's all right."],
    ["[new Willow] Willow: I've had two whole days to read. I've got SO many ideas."],
    // somebody who's hurt, and came anyway
    ["[sore Rae] Boss: Rae, you should be in bed.", "Rae: You should mind your own business."],
    ["[sore Freddie] Boss: Freddie, how's the wound?", "Freddie: Terribly dashing, thank you."],
    ["[sore Beatrix] Boss: Beatrix, you're limping.", "Beatrix: Only a little. Quietly."],
    ["[sore Doug] Boss: Doug, you're not healed.", "Doug: I'm healed enough to stand in front of somebody."],
    ["[sore Robin] Boss: Robin, are you fit for this?", "Robin: I've never been fit for this."],
    ["[sore Jensen] Boss: Jensen, take it slowly.", "Jensen: Everything's slow. The painkillers are lovely."],
    ["[sore Gregor] Boss: Gregor, you're still bandaged.", "Gregor: Sorry. I'll try not to bleed on anything."],
    ["[sore Willow] Boss: Willow, who signed you off?", "Willow: I did. I was very thorough."],
    // somebody who isn't here any more
    ["[gone Rae] Boss: Somebody has to go through the door first.", "Doug: That was Rae's job."],
    ["[gone Rae] Freddie: It's horribly quiet with nobody insulting me."],
    ["[gone Freddie] Rae: Nobody say 'after you'. I mean it."],
    ["[gone Freddie] Willow: The roof looks empty."],
    ["[gone Beatrix] Doug: Nobody did the flask. She always did the flask."],
    ["[gone Beatrix] Robin: I keep looking behind me. She was always just behind me."],
    ["[gone Doug] Gregor: There's a lot more room in the van.", "Boss: ...I know."],
    ["[gone Doug] Rae: This one's for Doug. All of it. All of them."],
    ["[gone Robin] Jensen: She'd have told us what's round that corner by now."],
    ["[gone Robin] Beatrix: I brought her blanket. I don't know why."],
    ["[gone Jensen] Robin: Nothing in my boots this morning. I checked twice."],
    ["[gone Jensen] Freddie: I found his buckets. I couldn't take them down."],
    ["[gone Gregor] Willow: Nobody's stood in front of us. It feels cold."],
    ["[gone Gregor] Rae: Stay behind... No. Never mind. Come on."],
    ["[gone Willow] Doug: Try not to get hurt. There's nobody to... Just try not to."],
    ["[gone Willow] Freddie: She'd have told us it was interesting."],
  ],

  // ---- nothing in sight, and nobody bleeding ----
  quiet: [
    ["Rae: Hurry up, Freddie.", "Freddie: One doesn't hurry a rifle."],
    ["Freddie: You've blood on your ears.", "Rae: They're not my ears. And it's not my blood."],
    ["Rae: You could just knock, you know. When you come up behind people.", "Beatrix: I did, dear."],
    ["Rae: Doug. Why do you say sorry to them?", "Doug: Manners."],
    ["[street] Robin: Rae, there's nothing behind that door.", "Rae: I'm kicking it anyway.", "Robin: I know. I'm just saying."],
    ["Rae: Where's my other glove?", "Jensen: Which glove?", "Rae: JENSEN."],
    ["Gregor: Rae? You can walk behind me. If you want.", "Rae: I don't walk behind anybody.", "Rae: ...Beside. I'll do beside."],
    ["Willow: Your heart rate's a hundred and forty.", "Rae: That's just what it does, Doc.", "Willow: Not a doctor. And it shouldn't."],
    ["Beatrix: You take it black, don't you, Freddie? No sugar.", "Freddie: ...I've never told anybody that."],
    ["Doug: Freddie, what's it like, being posh?", "Freddie: Quiet. You'd hate it."],
    ["[street] Freddie: Robin, what do you see?", "Robin: Street. More street. Your big head."],
    ["Freddie: There's something in my scope.", "Jensen: Is it a moustache?", "Freddie: ...It is a moustache."],
    ["[street] Freddie: Gregor, you needn't duck. The doorway's nine feet high.", "Gregor: Sorry. Habit."],
    ["Willow: Is it true your father's a general?", "Freddie: Is it true you've four degrees?", "Willow: One of them's useful. I haven't worked out which."],
    ["Beatrix: Doug, you've a button loose. I'll see to it when we're home.", "Doug: You're the best, Bea."],
    ["Beatrix: Have you eaten today, Robin?", "Robin: Define eaten.", "Beatrix: Oh, sweetheart."],
    ["Jensen: How do you do it? Nobody ever hears you coming.", "Beatrix: Slippers.", "Jensen: ...Is that a joke?"],
    ["Beatrix: You're humming, Gregor.", "Gregor: Sorry.", "Beatrix: No, don't stop."],
    ["Willow: Beatrix, how did you learn to walk like that?", "Beatrix: You put the other foot down first."],
    ["Doug: Robin, do you want my jacket?", "Robin: It'd be a tent.", "Doug: Do you want a tent?"],
    ["Doug: Who's been in my bread?", "Jensen: Define bread."],
    ["Doug: You all right up there, Gregor?", "Gregor: We're the same height.", "Doug: I know. It's just nice to say it to somebody."],
    ["Willow: Doug, you had eleven stitches in that arm yesterday.", "Doug: Nine. Two fell out."],
    ["Jensen: Rob, if you had to be stuck in a lift with one of us?", "Robin: The lift."],
    ["Robin: Gregor, move left a bit. No, other left.", "Gregor: Sorry.", "Robin: That's better. You're a good wall."],
    ["Willow: Their eyesight's extraordinary, you know.", "Robin: So is mine. Nobody writes papers about me.", "Willow: ...Could I?"],
    ["Jensen: Greg. Hold this a second.", "Gregor: What is it?", "Jensen: Don't squeeze it."],
    ["Willow: Jensen, is one of those round things missing from your belt?", "Jensen: ...It's fine.", "Willow: Where IS it?"],
    ["[!inside] Gregor: Willow? I've got a splinter.", "Willow: You've got a piece of LAMP POST in you.", "Gregor: Oh. That's why it hurts."],
    ["Boss: You're all very quiet. What have you done?", "Jensen: Why does everybody look at me?"],
    ["Boss: Spread out a little. If I can see you all at once, so can they."],
    ["[street] Boss: Quiet street. I don't trust it.", "Robin: You don't trust anything.", "Boss: It's served me well."],
    ["Boss: How is everybody holding up?", "Doug: Bit peckish."],
    ["Boss: You're doing well. All of you. Don't let it go to your heads.", "Freddie: Too late by about twenty years."],
    ["[arcade] Boss: Doug. Put the hat back.", "Doug: ...How did you know?"],
    ["[arcade] Beatrix: Somebody's left the till open. Close it, would you, Gregor?", "Gregor: Yes, Bea."],
    ["[station] Robin: The announcement keeps saying sorry for the delay.", "Doug: That's nice of it."],
    ["[station] Freddie: First class, I take it, is at the front.", "Rae: Get off the train, Freddie."],
    ["[warehouse] Rae: Boo.", "Freddie: Rae. I very nearly shot you."],
    ["[warehouse] Willow: Everything in here is labelled. It's WONDERFUL."],
    ["[baths] Gregor: Is anybody else too hot?", "Willow: It's the water. Twenty-nine degrees.", "Doug: That's perfect, that is.", "Boss: No."],
    ["[baths] Jensen: Someone's left their armbands.", "Rae: Put them on. I dare you."],
    ["[park] Beatrix: Listen. No birds.", "Boss: ...I noticed."],
    ["[park] Jensen: Greg, if you were a tree, what would you be?", "Gregor: ...Is this a trick?"],
    ["[pier] Robin: Something's moving under the boards.", "Gregor: Please say it's the sea.", "Robin: ...It's the sea."],
    ["[pier] Rae: Who turned the lights on?", "Willow: They're on a timer. It thinks it's August."],
    ["[carpark] Doug: Somebody's left their window down.", "Beatrix: Then wind it up for them, dear."],
    ["[carpark] Boss: Rae. Get down off that.", "Rae: I can see MORE from up here.", "Boss: So can they. See you, I mean."],
    ["[cemetery] Rae: What does that one say?", "Robin: 'At rest'.", "Rae: Lucky them."],
    ["[cemetery] Willow: This one was a hundred and four!", "Doug: Good for her."],
    ["[gone Doug] Robin: I keep leaving room for Doug to get past."],
    ["[gone Jensen] Rae: I found my glove. In my own pocket. He'd put it back."],
    ["[gone Beatrix] Freddie: I had to make my own tea this morning. It was dreadful."],
    ["[gone Gregor] Doug: I said sorry to a door today. I think I was doing it for him."],
    ["[gone Rae] Jensen: I left her locker alone. First time ever."],
    ["[gone Freddie] Beatrix: Somebody's darned his jumper. I think it was Rae.", "Rae: ...It had a hole in it."],
    ["[gone Robin] Doug: Her headphones are still playing. I haven't liked to turn them off."],
    ["[gone Willow] Gregor: I've still got her pencil. She'd want it back."],
    ["[storm] Robin: That was thunder, right?", "Doug: Yep.", "Robin: That one wasn't."],
    ["[relight] Beatrix: It's rather peaceful in the dark, isn't it?", "Rae: You're so weird, Bea."],
    ["[rescue] Gregor: I can hear somebody crying. That way, I think."],
    ["[last] Robin: Nobody's talking.", "Willow: No.", "Robin: I'd actually like somebody to talk."],
  ],

  // ---- they've been seen ----
  contact: [
    "Boss: Contact. Ants, ahead of you.", "Boss: Eyes up. You have company.", "Boss: Movement ahead. They've seen you.",
    ["Robin: Told you. Straight ahead.", "Boss: Everybody into cover."],
    ["Rae: THERE they are.", "Boss: Rae, wait for the-", "Rae: Too late."],
    ["Freddie: I see them. Do hold still, everybody."], ["Beatrix: Company. Heads down, please."], ["Doug: Here we go, then. Stay close to me."],
    ["Jensen: Ooh. Visitors."], ["Gregor: Um. There. Over there. Sorry, I should have said."], ["Willow: Contact! Look at the way they move together. Look at that!"],
    "Boss: There. Straight ahead. Nobody stand up.", "Boss: That's them. Pick your spots before you pick a fight.", ["Robin: Contact. I'd like to go home now, please."], ["Rae: Knock knock.", "Freddie: I believe one says that first."], ["Freddie: There. Past the end of my barrel. Do try to keep them there."], ["Gregor: They've seen us. It's all right. I'm in front."],
    ["[arcade] Boss: Between the shops. They've seen you."], ["[arcade] Jensen: That one's not a dummy. THAT ONE IS NOT A DUMMY."],
    ["[station] Boss: On the platform. They've seen you."], ["[station] Doug: They're on the train! Have they got tickets?", "Rae: DOUG."],
    ["[warehouse] Boss: Between the shelves. Get something solid in front of you."], ["[warehouse] Robin: Two rows over. They can hear us as well."],
    ["[baths] Boss: Other side of the water. They've seen you."], ["[baths] Freddie: Poolside. How very unhygienic."],
    ["[park] Boss: In the trees. They've seen you."], ["[park] Beatrix: Over by the flower beds. They've trodden on EVERYTHING."],
    ["[pier] Boss: On the boards, ahead of you. They've seen you."], ["[pier] Rae: Roll up, roll up."],
    ["[carpark] Boss: Between the cars. They've seen you."], ["[carpark] Gregor: Um. That's not a car."],
    ["[cemetery] Boss: Between the stones. They've seen you."], ["[cemetery] Doug: Something moved. Something definitely moved.", "Robin: It's them. It's only them.", "Doug: Oh, thank goodness."],
    ["[nipper] Willow: Nippers. All jaw and no patience.", "Rae: I like them already."],
    ["[nipper] Boss: Nippers. Cover won't stop a bite, so don't let them reach you."],
    ["[nipper] Beatrix: Nippers. Don't let them get around your feet."], ["[nipper] Doug: Little ones! They're the worst ones!"], ["[nipper] Robin: Fast ones. Low down. Watch your ankles."],
    ["[duster] Freddie: Dusters, and they've found cover. Somebody go round the side."],
    ["[duster] Jensen: Dusters. They always hide. I respect it."],
    ["[duster] Boss: Dusters. Get round the side of them, or they'll sit there all night."],
    ["[hawk] Robin: Something fast, up high. I can't keep a lock on it."],
    ["[hawk] Boss: Hawk. It'll dive on you and be gone. Set a watch and catch it on the way in."],
    ["[hawk] Freddie: A Hawk. At last, something worth a bullet."],
    ["[hawk] Doug: Up there! Look UP!"], ["[hawk] Willow: Look at that wing-loading! ...And DUCK!"], ["[hawk] Rae: Come down here and say that!"], ["[hawk] Beatrix: A Hawk. Eyes to the sky, everybody."], ["[hawk] Gregor: It's fast. I'm not fast. Could somebody else do this one?"], ["[hawk] Boss: Hawk overhead. Stay near each other. It likes them on their own."], ["[hawk] Jensen: Fast one. I can't throw at that."],
    ["[weaver] Boss: Weaver. Stay out of its line. That silk will pin you."],
    ["[weaver] Willow: That's a Weaver! Do you know how strong that silk is?", "Rae: Doc. I don't want to find out."],
    ["[weaver] Beatrix: A Weaver. I don't care for those at all."],
    ["[weaver] Robin: Sticky one. Far side. It's looking right at us."], ["[weaver] Rae: Ugh. Not in the hair. ANYWHERE but the hair."], ["[weaver] Boss: Weaver at the back. If it catches somebody, cover them till they're loose."], ["[weaver] Freddie: Weaver. I shall need this coat cleaned."], ["[weaver] Doug: It's one of the sticky ones!"], ["[weaver] Gregor: Weaver. Don't let it see you. Let it see me."], ["[weaver] Jensen: Oh, I hate these. I've only just got the last lot off."],
    ["[luna] Boss: The pale one. Everything near it is harder to hurt. Take it first."],
    ["[luna] Willow: The pale one's protecting the rest. Kill that, and they come apart."],
    ["[luna] Robin: The glowy one's in charge. Hit the glowy one."], ["[luna] Freddie: The pale one is mine. Kindly keep the others off me."], ["[luna] Doug: It's sort of beautiful.", "Rae: Shoot it, Doug."],
    ["[atlas] Boss: That's an Atlas. Don't let it get its hands on anybody."],
    ["[atlas] Doug: That one's bigger than me.", "Gregor: And me."],
    ["[atlas] Rae: Oh, HELLO. Mine.", "Boss: Rae, it's armoured."],
    ["[atlas] Robin: Nope. Big one. Nope.", "Boss: Hold your nerve, Robin."],
    ["[atlas] Boss: Atlas. Take the armour off it before you do anything else."], ["[atlas] Beatrix: Oh, that IS a large one. Slowly, everybody. And backwards."], ["[atlas] Freddie: An Atlas. I shall need more than the one bullet."], ["[atlas] Jensen: That's not an Ant, that's a bus."], ["[atlas] Gregor: It'll come straight through that cover. Don't stay behind it."],
    ["[blister] Boss: Blister. It bursts when it dies. Kill it a long way off."], ["[blister] Willow: It's swollen! It's under enormous pressure! Don't let it get near-", "Rae: Got it, Doc."],
    ["[blister] Rae: That one's going to POP.", "Boss: Then don't be stood next to it."], ["[blister] Jensen: It's a walking grenade. I feel understood."], ["[blister] Doug: That one doesn't look well."], ["[blister] Freddie: What a revolting object. Do shoot it while it's over there."],
    ["[blister] Robin: It's glowing. Things that glow explode. That's the rule."], ["[blister] Beatrix: Not near us, please. Let it burst on its friends."], ["[blister] Gregor: Um. Can somebody shoot that one before it gets here?"],
    ["[bombardier] Boss: Bombardier. It has to aim first. When you see where, don't be there."], ["[bombardier] Willow: It mixes the acid in its tail! That's brilliant! It's also pointing at us!"], ["[bombardier] Robin: Artillery. Right at the back. Of course it is."],
    ["[bombardier] Jensen: It throws things? That's MY job."], ["[bombardier] Freddie: Acid. On this coat. I think not."], ["[bombardier] Beatrix: That one's keeping well back, isn't it? Leave it to me."], ["[bombardier] Rae: Oi! Come and fight me up CLOSE!"], ["[bombardier] Doug: It's got its tail up. What's it got its tail up for?"], ["[bombardier] Gregor: Don't stand still. Not with that one there."],
    ["[hornet] Boss: Hornet. It shoots down over low cover. Get behind something tall."], ["[hornet] Beatrix: A hornet. No relation."], ["[hornet] Jensen: Bea, one of your lot's here.", "Beatrix: That is NOT one of my lot."], ["[hornet] Robin: It's hovering. It's just hovering there. Looking at us."],
    ["[hornet] Rae: Come DOWN here and sting me, then!"], ["[hornet] Freddie: It's simply hanging there. One almost feels guilty. One doesn't."], ["[hornet] Willow: If it stings you, tell me. Straight away. Nobody be brave about it."], ["[hornet] Doug: I don't like hornets. I didn't even like the small ones."], ["[hornet] Gregor: Keep your heads down. Um. Lower than that."],
    ["[stag] Boss: Stag. The front of it's solid. Don't waste your rounds. Get round behind it."], ["[stag] Freddie: I've nothing that will go through that. Somebody turn it round."], ["[stag] Doug: I'll keep it looking at me. The rest of you, go round."], ["[stag] Rae: Headbutt contest. Me and it. Right now.", "Boss: No."],
    ["[stag] Gregor: That's a much better shield than mine."], ["[stag] Robin: The weak point's on its back. It's literally glowing. Go round."], ["[stag] Willow: All shell at the front, and nothing at the back! Nobody tell it!"], ["[stag] Jensen: Keep it busy, somebody. I'll be round the back. As usual."], ["[stag] Beatrix: It can't look both ways at once, can it?"],
    ["[mantis] Boss: Mantis! Kill it now, before it hides again."], ["[mantis] Robin: THAT'S what was following us."], ["[mantis] Willow: A Mantis! I've never seen one hold still! Shoot it!"],
    ["[cicada] Boss: Cicada. When it starts to buzz, you've got one turn. Kill it, or get clear."], ["[cicada] Robin: My headset's picking something up. It HURTS."], ["[cicada] Willow: It hasn't screamed yet. When it does, cover your ears. It won't help."], ["[cicada] Rae: I can be louder than that."],
    ["[cicada] Jensen: Here comes the band."], ["[cicada] Doug: It's humming. Is it nice humming, or bad humming?"], ["[cicada] Gregor: I don't like loud noises."], ["[cicada] Beatrix: That one's about to make a dreadful noise."], ["[cicada] Freddie: Somebody silence that thing. Me, for preference."],
  ],
  // a Bombardier has picked a spot, and then: it's come down, and nobody was there
  acid: ["Boss: It's aiming. See that mark? Don't be standing on it.", "Boss: Acid, next turn, right on that mark. Move.", "Robin: There's a marker on the floor. Get OFF the marker.", "Willow: It's going to drop acid there! It'll eat straight through that cover!", "Doug: It's aiming at us! Everybody shift!", "Freddie: I believe that's meant for us. Shall we not be here?", "Rae: It's aiming. So hit it FIRST.", "Beatrix: Not there, dears. Anywhere but there.", "Jensen: X marks the spot. Don't be the spot.", "Gregor: Move, please. Everybody. That's going to hurt."],
  acid_miss: ["Boss: Nobody there. Well moved.", "Jensen: Missed. Try again.", "Willow: Look what it's done to the GROUND.", "Freddie: Right on the mark. Happily, we weren't.", "Doug: It's melting. That would have been us.", "Rae: HA! Missed!", "Robin: That's where I was. That's exactly where I was.", "Beatrix: Oh, what a mess. Mind where you tread.", "Gregor: It missed. Good. Um. Keep moving."],
  // a Mantis: something's out there, there it is, and it's gone again
  rustle: ["Boss: Something's moving out there, and I can't see it. Stay close together.", "Boss: You're not alone. Watch each other's backs.", "Robin: Something moved. I didn't see it. I HEARD it.", "Jensen: Somebody's sneaking about. It isn't me.", "Beatrix: Hush. There. Did you hear that?", "Freddie: I dislike being hunted. One's usually at the other end of it.", ["Doug: Was that you?", "Rae: Was WHAT me?"], "Gregor: Um. There's something here that isn't us.", "Rae: I can HEAR you! Come out!", "Willow: Something's walking. Long legs. Very light. Very close."],
  found: ["Boss: There! Mantis! Kill it before it goes again.", "Robin: It was right THERE. It was right there the whole time.", "Jensen: Found you. Takes one to know one.", "Rae: GOT you. Come here.", "Doug: Don't DO that!", "Freddie: Ah. So that's what was breathing.", "Willow: It's been standing there the whole time! Look how still it is!", "Beatrix: Hello, dear. We can see you now.", "Gregor: There. By me. Um. Right by me."],
  vanish: ["Boss: It's gone again. It'll be back. Nobody stand on their own.", "Rae: Where'd it GO? Coward!", "Robin: I had it. I had it, and I lost it.", "Willow: It goes the colour of whatever's behind it! That's a real problem, actually.", "Jensen: That's my trick. I want it back.", "Freddie: Gone. How very rude.", "Doug: Where is it? Where IS it?", "Beatrix: It's only hiding. So we'll wait.", "Gregor: Get in close to me. It won't get past me."],
  // a Cicada: winding up, and going off with nobody near it
  wind: ["Boss: It's winding up! Kill it, or get away from it!", "Boss: You've got one turn before it screams. Use it.", "Robin: It's getting louder. It's getting LOUDER.", "Willow: It's about to go off! Shoot it or run!", "Rae: Somebody shut it UP!", "Doug: Everybody back! Get away from it!", "Beatrix: Fingers in your ears, everybody. Or a bullet in that one.", "Freddie: I'd be obliged if somebody would stop that noise.", "Jensen: It's building up to something. I know a wind-up when I hear one.", "Gregor: It's going to be loud. Please. Somebody."],
  scream_miss: ["Boss: It's screaming at nobody. Good. Now kill it.", "Jensen: Wrong crowd, mate.", "Rae: Is that IT?", "Robin: We got out of range. We actually got out of range.", "Freddie: All that fuss for an empty house.", "Willow: I could feel that in my TEETH, and I'm all the way over here!"],
  many: [   // four or more in sight at once
    ["Robin: That's a lot. That's too many. That's a lot.", "Boss: One at a time. Closest first."], ["Freddie: One does hate a crowd."], ["Rae: More for me."],
    ["Doug: Everybody behind me. I mean it this time."], ["Jensen: They've bunched up. That's the nicest thing anyone's ever done for me."], ["Beatrix: There are rather a lot of them. Stay together, please."],
    ["Gregor: There's too many. Get in close to me. Please."], ["Willow: I count... no. I'd rather not count."], "Boss: Too many to stand and trade with. Fall back if you have to.",
  ],
  see_clutch: [
    "Boss: There's the clutch. While it stands, they keep coming.", ["Willow: That's it. That's the clutch. It's still wet.", "Robin: I'm going to be sick."], ["Jensen: That's what I brought the round things for."],
    ["Rae: Found it. Can I?", "Boss: You can."], ["Beatrix: There's the nest. Poor things. Let's be quick about it."],
  ],
  hatch: ["Boss: Another one out of the clutch.", "Boss: It's still hatching. You need to end it.", "Rae: They're making MORE of them?", "Willow: Another one's hatched. That was faster than the last.", "Doug: There's another little one. Oh, it bites."],
  wave_north: ["Boss: More of them, north end.", "[inside] Boss: They're coming through the wall! North end!", "[pier] Boss: More of them, up over the end of the pier!", "[cemetery] Boss: More of them. Coming in through the trees.", "[street] Boss: Movement to the north. They're coming down the street.", ["[street] Robin: More. Top of the street.", "Freddie: Naturally."], "Beatrix: More of them up ahead. Mind yourselves.", ["Rae: Oh, good. I was getting bored.", "Boss: North end. Several."], ["Freddie: Reinforcements, dead ahead. Theirs, sadly."], "[street] Doug: There's more coming down the road!", ["Jensen: More guests. Did anybody invite more guests?"], "Gregor: Straight ahead. A lot of them. Um. Quite a lot.", ["Rae: Behind them. MORE of them.", "Doug: Where are they all coming from?"], "Freddie: A second helping, straight in front of us.", "Robin: More. Dead ahead. I've stopped counting.", "Beatrix: Here come the rest of them. Is everybody loaded?", ["[inside] Jensen: They've made their own door.", "Boss: North wall. Get ready."], ["Willow: Another wave! They must be calling each other.", "Robin: Can they stop?"], "Boss: Here they come again. North end. Hold your ground."],
  wave_west: ["Boss: More of them, from the west.", "[inside] Boss: They're coming through the west wall. Turn round!", "[pier] Boss: Up over the side! On your left!", ["[inside] Robin: That hole in the wall on the left? There's something coming out of it."], "Boss: West side. Watch your flank.", ["Robin: Left. LEFT. I said it was left."], "Gregor: Left side. I'll go. I'll stand there.", "Freddie: Movement on our left. Do turn round, somebody.", "Rae: LEFT! Coming in on the left!", "Doug: Left side! Watch your left!", "Beatrix: To the left, everybody. Quickly, please.", "Willow: They're coming round the west side! They're flanking! That's clever!", "Jensen: Company on the left. Nobody panic. I'm panicking a bit."],
  wave_east: ["Boss: More of them, from the east.", "[inside] Boss: They're coming through the east wall. Turn round!", "[pier] Boss: Up over the side! On your right!", ["[inside] Doug: There's a hole in the wall. There's... Oh, there's loads of them in it."], "Boss: East side. Watch your flank.", ["Robin: Right-hand side. Lots of legs."], "Doug: More on the right. I've got them. I think I've got them.", "Freddie: On our right. How very tiresome.", "Rae: RIGHT SIDE! Look right!", "Beatrix: Something's coming in from the right.", "Gregor: Right side. Get behind me.", "Willow: East side! I can hear them clicking!", "Jensen: Right-hand side. Wave hello."],
  lights: ["Boss: Power's on. They'll have noticed.", "Boss: That's one more lit. Something is moving towards it.", ["Robin: Lights. Finally. I take back nothing."], ["Doug: That's better. You can see their faces.", "Rae: That's not better."], "Willow: Light's on. And here come the ones who like it."],
  clutch_dead: ["Boss: The clutch is down. Everything that's left is coming for you.", ["Jensen: And that's the clutch.", "Boss: Well done. Now turn round."], ["Rae: Burn, you horrible thing.", "Boss: The rest of them felt that. Get ready."]],
  one_down: ["Boss: That's one. They felt it. Keep going.", "Boss: One more down. Don't stop."],
  last_dead: ["Boss: That was the last of them. Listen. It's gone quiet.", "Boss: That's all three. That's the whole nest."],

  // ---- the Moth. {who} is whoever it's looking at ----
  moth_watch: [
    "Boss: {who}, it's looking at you. Get something solid between you.", "Boss: It's picked {who}. Get out of its sight.", "Boss: {who}, it's you it wants. Move.", "Boss: Next one's you, {who}. Don't be where it can see you.",
    "[!by Rae] Rae: {who}! MOVE!", "[!by Freddie] Freddie: {who}, you appear to have an admirer.", "[!by Beatrix] Beatrix: {who}, dear. Out of the way, as quick as you can.", "[!by Doug] Doug: {who}, it's looking right at you! Get behind something!",
    "[!by Robin] Robin: It's looking at {who}. It's ONLY looking at {who}.", "[!by Jensen] Jensen: {who}. Don't look now.", "[!by Gregor] Gregor: {who}. Get behind something. Please.", "[!by Willow] Willow: It turns its head before it goes. {who}, it's going for you!",
    "[by Rae] Rae: What are YOU looking at?", "[by Freddie] Freddie: Yes. I see it. It has rather seen me, too.", "[by Beatrix] Beatrix: Oh. It's me, is it?", "[by Doug] Doug: It's me it wants. Everybody stay away from me.",
    "[by Robin] Robin: No. No no no. Not me.", "[by Jensen] Jensen: I don't like being looked at. It's sort of my whole thing.", "[by Gregor] Gregor: Good. Let it look at me.", "[by Willow] Willow: It's looking at me. I'd really like it to stop.",
  ],
  moth_two: ["Boss: It's watching two of you. {who}, you're one. Both of you, get out of its sight.", "Boss: Two of you this time. It's hurt, and it's angry.", "Robin: It's looking at two people at once. How is it DOING that?", "Willow: It's picked two! It's never picked two!"],
  moth_up: ["Boss: It's gone up. Find the shadow, and don't be under it.", "Boss: It's coming down where that shadow is. Everybody out.", ["Robin: Where's it gone? Where's it GONE?", "Boss: Up. Watch for the shadow."], "Freddie: Straight up. How very unsporting.", ["Rae: Come back down here!", "Beatrix: It will, dear. Do move."], "Gregor: The ground's gone dark over there. Get out of it. Please."],
  moth_stuck: ["Boss: It's stuck. Everything you've got, NOW.", "Boss: Nobody under it. It's stuck. Hit it!", "Willow: Its claws are in the road! Shoot it while it's stuck!", ["Rae: MISSED!", "Boss: Its turn's over. Yours isn't. Hit it."], "Doug: It's stuck! Go on, go on, go ON!", "Freddie: Much obliged. I do like them to hold still.", "Jensen: Aw. Did you have a fall?"],
  // it's murmured something (MURMUR, at the bottom). {who} is whoever it's looking at, or looking for. None of them know what it is. You might
  murmur: [
    // only a noise
    "[noise] Rae: What's it doing? What's that NOISE?", "[noise] Freddie: Is it humming? Why is it humming?", "[noise] Beatrix: Listen. It's making a sort of a sound.", "[noise] Doug: Is that it breathing? It doesn't sound like breathing.",
    "[noise] Robin: That isn't clicking. They always click. Why isn't it clicking?", "[noise] Jensen: Is it muttering? I think it's muttering.", "[noise] Gregor: Um. It's making a noise. It sounds sad.", "[noise] Willow: That's not a noise they make. I've got a list.",
    "[noise, !known] Boss: What is that noise? ...Never mind. Keep at it.", ["[noise, known] Robin: That isn't clicking. They always click.", "Boss: ...Try not to listen to it."],
    // nearly words
    ["[nearly, !known] Rae: It's like it's trying to TALK.", "Boss: It's an Ant, Rae. They don't talk."], ["[nearly, known] Rae: It's like it's trying to TALK.", "Boss: ...I know. Don't stop."],
    "[nearly] Freddie: This will sound absurd, but I think it's trying to say something.", "[nearly] Beatrix: It's almost as though it's trying to speak, isn't it?",
    ["[nearly, !known] Doug: Is it talking? It's not talking. Is it?", "Boss: No. Eyes on it, Doug."], ["[nearly, known] Doug: Is it talking? It's not talking. Is it?", "Boss: ...Keep your head down, Doug."],
    "[nearly] Robin: It's trying to say something. I can hear it trying.", "[nearly] Jensen: Did it just say something? That wasn't me. I swear that wasn't me.", "[nearly] Gregor: Um. I think it wants to tell us something.",
    ["[nearly, !known] Willow: It's almost like it's trying to speak! They can't speak!", "Boss: Then write it down later."], ["[nearly, known] Willow: It's almost like it's trying to speak! They can't speak!", "Boss: I know, Willow. Don't stop."],
    // that was a word
    "[word] Rae: That was a WORD. Tell me that wasn't a word.", "[word] Freddie: That was very nearly English.", "[word] Beatrix: Oh, don't. It sounds almost like a person.", "[word] Doug: I don't like this. It sounds like somebody.",
    "[word] Robin: It said a word. It said a WORD.", "[word] Jensen: I can do any voice there is. I couldn't do that one.", "[word] Gregor: Um. I don't think it's angry. I think it's frightened.", "[word] Willow: That was a vowel. Ants do NOT have vowels.",
    "[word, !known] Boss: Don't listen to it. Finish it.", "[word, known] Boss: It's all right. It's nearly over.", ["[word, known] Boss: It's all right. It's nearly over.", "Robin: Who are you talking to?", "Boss: ...Nobody. Keep going."],
    // it's saying it to them
    "[to Rae, !noise] Rae: If you've got something to say to me, SAY it!", "[to Beatrix, !noise] Beatrix: I'm sorry, dear. I can't understand you.", "[to Doug, !noise] Doug: I don't know what you want! I'm sorry!", "[to Robin, !noise] Robin: It's talking to me. Why is it talking to ME?",
    "[to Jensen, !noise] Jensen: I don't speak Ant.", "[to Gregor, !noise] Gregor: Um. Hello.", "[to Willow, !noise] Willow: Say that again! No. Don't say that again.",
    // it can't find somebody
    "[where] Boss: Stay hidden, {who}. Don't answer it.", "[where, !to Rae] Rae: Is it calling for {who}?", "[where, !to Freddie] Freddie: Did it just ask where {who} was?", "[where, !to Doug] Doug: Did it just say 'where'?", "[where, !to Robin] Robin: It's looking for {who}. It sounds like it's asking.",
    "[where, !to Jensen] Jensen: Nobody answer that.", "[where, !to Willow] Willow: That sounded like a question!", "[where, to Beatrix] Beatrix: I very nearly answered it.", "[where, to Gregor] Gregor: I nearly said 'here'.", "[where, to Jensen] Jensen: I'm not in.", "[where, to Robin] Robin: Do NOT tell it where I am.",
    // it's stuck, and it doesn't like it
    "[stuck] Rae: Stop making that NOISE!", "[stuck] Freddie: I do wish it wouldn't do that.", "[stuck] Beatrix: Oh, that's a horrible sound. Quickly, everybody.", "[stuck] Doug: It sounds like it's hurting.", "[stuck] Robin: Make it stop. Please make it stop.", "[stuck] Jensen: That's not funny. Even I don't think that's funny.",
    ["[stuck, !known] Gregor: Um. It sounds like it's asking us to stop.", "Boss: They don't ask, Gregor."], ["[stuck, known] Gregor: Um. It sounds like it's asking us to stop.", "Boss: ...Keep going, Gregor."], "[stuck] Willow: That sounded like 'no'. It can't have been.", "[stuck, !known] Boss: Ignore it. It's only noise.", "[stuck, known] Boss: Be quick. Please.",
    // the one it only makes at Freddie
    "[ff, !known] Freddie: It made a noise at me. Only at me.", "[ff] Freddie: I could have sworn it was about to say- No. Never mind.", ["[ff, !known] Robin: It doesn't make that noise at anybody else, Freddie.", "Freddie: How flattering."], ["[ff, known] Freddie: Why does it only make that noise at me?", "Boss: ...Keep your head down, Freddie."], ["[ff, known] Rae: Why's it like that with YOU?", "Freddie: I haven't the faintest idea.", "Boss: Stay back from it, Freddie. Please."],
  ],
  // it's down, and the last thing it does is say something
  moth_dead: ["Boss: It's down. Stay back from it. ...It's down.", "[known] Boss: That's it. It's over. ...I'm so sorry.", "[known] Boss: You can stop now. It's all right. You can stop.",
    ["[!known] Rae: What did it say? It SAID something.", "Boss: It's down. Come away from it, Rae."], ["[!known] Freddie: I could swear it spoke.", "Boss: It's down. That's what matters."], ["[!known] Beatrix: It said something, dear. Just then.", "Boss: Come away from it, all of you."], ["[!known] Doug: It said something. Right at the end.", "Boss: It's down, Doug. Come away."],
    ["[!known] Robin: ...Did it just say 'home'?", "Boss: It's down. Come away from it, Robin."], ["[!known] Jensen: That wasn't me. That was... that was IT.", "Boss: It's down. Stay back from it."], ["[!known] Gregor: Um. I think it said 'home'.", "Boss: It's over, Gregor. Come away."], ["[!known] Willow: That was a word. That was definitely a word.", "Boss: It's down. Nobody touch it."],
    ["[known] Robin: ...Did it just say 'home'?", "Boss: ...Yes. I think it did."], ["[known] Gregor: Um. I think it said 'home'.", "Boss: I know. Come away, Gregor."], ["[known] Beatrix: It said something, dear. Just then.", "Boss: I know. I heard it, too."], ["[known] Freddie: I could swear it spoke.", "Boss: ...Come away from it, Freddie."]],
  civ_dead: ["Boss: We lost one. Keep moving.", "Boss: Civilian down. That one's on me. Keep going.", "Doug: They were right there. They were right THERE.", "Beatrix: Oh, no. Oh, I'm so sorry.", "Rae: They were just trying to get HOME!", "Gregor: I was too slow.", "Robin: ...I saw them. I saw them and I didn't say."],
  genny_dead: ["Boss: The generator's gone. We can't hold this. Get back to the van."], too_few: ["Boss: There's nobody left to reach. Come home."],
  bolt: ["Boss: Rae. Rae, wait for the others. RAE!", ["Freddie: Rabbit's running. Of course she is."], "Boss: RAE!", ["Robin: And she's off.", "Boss: RAE!"], ["Doug: Wait for me! ...She never waits for me."], ["Gregor: Rae! Rae, not on your own!"]],

  // ---- one of the others has put a flare up ----
  // the first word from them, over the radio, before anybody has moved
  called: {
    Rae: [["I'm FINE. There's just loads of them.", "Boss: We're coming to you, Rae.", "Well, hurry up, before I've had them all."], ["Nobody said you had to come and get me.", "Boss: You put a flare up.", "...I was aiming at one of them."], ["Is that a VAN? Did you bring the van?", "Boss: Stay where you are, Rae.", "No promises."]],
    Freddie: [["I appear to be in a spot of bother.", "Boss: How many of them, Freddie?", "I stopped counting when it got rude."], ["If anybody's passing, I could use a hand. No rush.", "Boss: How long have you got?", "...A little rush."], ["Lovely evening. I'm surrounded.", "Boss: Keep your head down. We're coming."]],
    Beatrix: [["Hello, dear. I'm so sorry to be a nuisance.", "Boss: How many of them are there?", "Oh, quite a few. They haven't noticed me yet."], ["I've put a light up for you. I hope that's all right.", "Boss: Stay there, Beatrix. We're coming to you."], ["I don't want anybody getting hurt on my account.", "Boss: Nor do we. Sit tight."]],
    Doug: [["Hello? It's Doug. I don't want to be a bother.", "Boss: You're not a bother. Where are you?", "Under the big red light."], ["There's a lot of them, and there's one of me.", "Boss: Not for long."], ["Is that you? Is that really you?", "Boss: It's us, Doug. Stay where you are.", "Okay. I'm staying. I'm REALLY staying."]],
    Robin: [["I went outside. ONE time.", "Boss: Stay down, Robin. We're coming to you.", "I'm not going anywhere. That's sort of the problem."], ["They can all see that flare, can't they?", "Boss: So can we.", "...Okay. Hurry. Please."], ["That's your van. I can hear your van. Everything can hear your van.", "Boss: Keep your head down, Robin."]],
    Jensen: [["Good news. I've found all of the Ants.", "Boss: Stay hidden, Jensen. We're on our way.", "I'm right behind you. ...No, I'm not. Worth a try."], ["Knock, knock.", "Boss: Jensen, where are you?", "Big red light. Quick as you like."], ["I'd like to stop playing hide and seek now.", "Boss: Five more minutes. We're coming."]],
    Gregor: [["Um. Hello. I'm a bit stuck.", "Boss: We're coming to get you, Gregor.", "Mind how you go. There's quite a lot of them."], ["I can hold them for a while. Not for ages.", "Boss: You won't have to."], ["You don't have to come. If it's dangerous.", "Boss: We're coming."]],
    Willow: [["Hello! I'm completely surrounded. It's fascinating.", "Boss: Willow, keep your head down.", "I AM. I'm drawing them."], ["I've got bandages for everybody except me.", "Boss: Stay put, Doctor. We're coming.", "Not a doctor yet! But thank you!"], ["They like the flare! I didn't know they'd like the flare!", "Boss: Get behind something, Willow."]],
  },
  // still waiting
  waiting: {
    Rae: ["Any time you like!", "I'm not hiding. I'm RESTING.", "There's one looking at me. I'm looking at it back."],
    Freddie: ["I don't wish to nag.", "Still here. Still dashing.", "One does feel a little outnumbered."],
    Beatrix: ["I can hear you. You're getting closer, aren't you?", "Mind yourselves on the way. I'm quite all right.", "I do hope nobody's hurrying on my account. ...Perhaps a little."],
    Doug: ["I can hear shooting. Is that you? I hope it's you.", "I'm not worried. I'm a bit worried.", "I'm still here! Just so you know!"],
    Robin: ["I can see you from here. You're SO slow.", "Lots of heartbeats. One of them's mine. Hurry.", "I'm being really quiet, and I'd like some credit for it."],
    Jensen: ["Not to rush you, but one of them just sniffed my foot.", "I've been quiet for ages. It's killing me.", "I'd wave, but, you know."],
    Gregor: ["I'm still here.", "Don't get hurt coming for me. Please.", "It's all right. I can wait."],
    Willow: ["There's one about a metre away. It's GORGEOUS.", "I've run out of things to write on.", "If you could hurry AND not frighten them, that'd be ideal."],
  },
  // somebody's got to them. "them" is whoever it was
  reached: {
    Rae: [["What took you so long?", "them: You're welcome."], ["[to Freddie] Oh, not YOU.", "them: I can go away again, if you'd prefer."], ["[to Doug] Don't hug me. There's a WAR on.", "them: Later, then."], ["[to Gregor] ...Hello, Lizard.", "them: Hello, Rae. Um. Are you hurt?", "Shut up. No. A bit."], ["Right. MY turn.", "Boss: You're with us now, Rae. Then it's back to the van. All of you."]],
    Freddie: [["There you are. I was about to start without you.", "them: Are you hurt?", "Only my pride."], ["[to Rae] Rae. I've never been so pleased to see you.", "them: Say that again. LOUDER."], ["[to Beatrix] Beatrix. Thank heavens.", "them: Up you get, dear. Tea's in the van."], ["Splendid. Shall we?", "Boss: Good to have you, Freddie. Back to the van, everybody."]],
    Beatrix: [["Oh, you came all this way. Thank you.", "them: Always."], ["[to Doug] Hello, love. Have you eaten?", "them: Bea! I'm rescuing you!"], ["[to Jensen] Jensen, dear, you're shaking.", "them: That's you, Bea.", "So it is."], ["There we are. Now, then. Which of them was it you were having trouble with?"], ["Thank you, dear. I'll take it from here.", "Boss: Back to the van, Beatrix. All of you."]],
    Doug: [["You came! You actually came!", "them: Of course we came."], ["[to Gregor] Hello, mate.", "them: Hello, mate."], ["[to Rae] RAE! You're-", "them: Hug me when we're in the VAN, Doug."], ["Right. Get behind me. I've got you.", "Boss: Good to have you, Doug. Now bring them home."]],
    Robin: [["You took your time.", "them: Nice to see you too."], ["[to Jensen] If you jump out at me, I'll scream.", "them: I would never. ...Not today."], ["[to Doug] I'm not crying. It's the smoke.", "them: There isn't any smoke.", "It's the SMOKE, Doug."], ["Okay. Good. Great. Can we go now?", "Boss: Back to the van. All of you."]],
    Jensen: [["Boo.", "them: ...I came ALL this way."], ["[to Robin] You came outside for me?", "them: Don't make it a thing."], ["[to Freddie] My hero.", "them: Do get up, Garrett."], ["Took you long enough. I'd nearly run out of material.", "Boss: Save it for the van. Everybody out."]],
    Gregor: [["You came for me.", "them: Obviously."], ["[to Rae] Hello, Rae.", "them: Get UP, you big lump. We're going home."], ["[to Willow] I'm all right. Um. Mostly.", "them: Mostly isn't a number, Gregor."], ["Thank you. I'll go in front now.", "Boss: Good to have you, Gregor. Back to the van, everybody."]],
    Willow: [["Oh, good! Is anybody hurt?", "them: We came to save YOU.", "Yes, but is anybody HURT?"], ["[to Beatrix] Did you bring a flask?", "them: Of course I did, dear."], ["[to Robin] You're out of the house!", "them: Yes. And I want it noted."], ["Perfect timing. I've got samples.", "Boss: Bring them with you. Back to the van, everybody."]],
  },
  got_down: ["Boss: You've got {him}. Stop the bleeding, then bring {him} home.", "Boss: {He}'s still breathing. Don't let that change.", ["Boss: Is {he} alive?", "Beatrix: Yes. Only just. Quickly, now."], ["Doug: It's all right, {who}. We're here. We're here."], ["Rae: Don't you DARE, {who}. Not after we came all this way."]],
  wave_flare: ["Boss: They've seen the flare. More of them, going for {who}.", "Boss: {who}, heads down. You've got company.", "Boss: More of them, and it's {who} they're after. Move.", ["Robin: They're not coming for us. They're going for {who}.", "Boss: Then go faster."], ["Rae: Oi! Leave {him} ALONE!"], ["Doug: They're all going after {who}! Come on!"], ["Freddie: They seem rather taken with {who}. We should hurry."], ["Gregor: They're going for {who}. I need to be over there."]],
  too_late: ["Boss: ...We were too late. Come home.", "Boss: That's it. {He}'s gone. Back to the van, all of you.", "Boss: We were so close. ...Get back to the van.", ["Doug: We were nearly THERE.", "Boss: I know. Come home, Doug."], ["Robin: I can still hear {his} radio.", "Boss: Turn it off, Robin. Come back."]],

  // ---- got one ----
  kill: {
    Rae: ["Next.", "Stay down.", "Pathetic.", "Is that it?", "Who's next? You? You look like you're next.", "[near] Close enough to smell it. Yuck.", "[nipper] Bite THAT.", "[duster] Come out from behind that, did you? Shame.", "[atlas] The bigger they are, the more I like it.", "[hawk] Not so fast now, are you?", "[crit] Did you SEE that?", "[three] That's three. I'm just getting warm.", "[five] Five! Five! Somebody write that down!", "[lucky] Never doubted it. Shut up.", "[stag] Who's got a shell NOW?", "[mantis] Hide from THAT.", "[cicada] And STAY quiet.",
      ["That was for the bus.", "Doug: What bus?", "It KNOWS what bus."], ["Mine!", "Freddie: That was very clearly mine."], ["[end] That's all of them? Really? That's IT?"], ["[saved] Get your teeth OFF {him}!", "them: ...Cheers, Rae."], ["[crit] Oi, Freddie. Beat that.", "Freddie: Give me a moment."]],
    Freddie: ["One does try.", "Quite dead, I think.", "You may thank me later.", "Next, please.", "[far] From here, if you please. Did everybody see that?", "[roof] The view really is superb.", "[hawk] Clean through the wing. Like grouse.", "[atlas] One in the eye. They all have an eye.", "[crit] I'd frame that one.", "[lucky] Perfectly ordinary shot. Perfectly ordinary.", "[three] Three. One tries not to count. Three, though.", "[five] That's five. I shall be mentioning that to my father.", "[hornet] Swatted.", "[mantis] Nothing hides from me twice.", "[bombardier] That's for the coat.",
      ["There. All yours, Rae.", "Rae: It's DEAD, Freddie.", "You're welcome."], ["[watch] I was hoping it would do that."], ["[saved] Do step away from {him}. Thank you.", "them: Good shot, Freddie."], ["[end] And that, I believe, is that."]],
    Beatrix: ["There. All done.", "It never saw me.", "Shh. Go to sleep.", "I did ask nicely.", "[near] It didn't feel a thing. I made sure.", "[weaver] No more knitting for you.", "[atlas] Such a big thing. Down you go.", "[crit] Oh, that was a good one. Sorry. It was, though.", "[three] That's three. I do hope nobody's counting.", "[five] I'd rather not say how many that is.", "[lucky] Goodness. I didn't think that would work.", "[hornet] There's only room for one of us, dear.", "[cicada] There. Peace and quiet.", "[stag] You should have looked behind you.",
      ["[near] Excuse me.", "Jensen: Bea, that was TERRIFYING.", "Thank you, dear."], ["[saved] Nobody touches {who}. Nobody at all.", "them: ...Remind me never to upset you."], ["[end] That's everybody, I think. Is anybody hurt?"]],
    Doug: ["Sorry. Got a bit carried away.", "There. That was quick, at least.", "It came at me first.", "I've got it. I've got it. Got it.", "[near] Too close. You came too close.", "[nipper] Only little. Sorry, little one.", "[atlas] And I'm the GENTLE one.", "[crit] ...Was that me? That was me.", "[three] That's three, is it? I lost count. I went a bit red.", "[five] I'd like to sit down for a minute after this.", "[cicada] That's better. That's MUCH better.", "[blister] Is it on me? It's on me, isn't it?", "[hornet] I got the hornet! I got it!",
      ["Sorry!", "Rae: Stop saying SORRY to them!"], ["[near] Is it dead?", "Willow: Doug, it's in two pieces.", "But is it DEAD?"], ["[saved] You leave {him} ALONE.", "them: Thanks, big man."], ["[end] All done? Is everybody all right?"]],
    Robin: ["Called it.", "That's one. Obviously.", "Too slow.", "Saw that coming from the van.", "[far] I'm better at a distance. With everything.", "[hawk] Fast. Not faster than me.", "[atlas] Boss down.", "[crit] Clip that. Somebody clip that.", "[lucky] Skill. That was skill.", "[three] Three. That's basically a streak.", "[five] Okay, five. I'm actually kind of enjoying this. Don't tell anyone.", "[cicada] Muted.", "[bombardier] Artillery's down.", "[mantis] I see you. I SEE you. Got you.",
      ["Got one. Can I go home?", "Boss: No.", "Worth asking."], ["[saved] Get off my friend. My... colleague.", "them: You said friend.", "I said colleague."], ["[end] That's the lot. I checked. I always check."]],
    Jensen: ["Wasn't me.", "Boo.", "That one's going in the book.", "They never look down.", "Nobody saw that, did they?", "[near] Knock, knock.", "[duster] Found you. My turn to hide.", "[atlas] Timber.", "[crit] Oh, that's going to leave a mark. And a hole.", "[three] Three! I'd bow, but I'm busy.", "[five] Five. I should be on a poster.", "[lucky] Totally planned.", "[bombardier] There's only one of us who throws things round here.", "[mantis] Hide and seek champion. Right here.", "[blister] Pop.",
      ["Did you like that one, Freddie?", "Freddie: You've got some on my BOOTS.", "So that's a yes."], ["[saved] Behind you, {who}! ...Got it. It's got. You're fine.", "them: You didn't even make a joke.", "Give me a second."], ["[end] Is that everyone? I had a big finish planned."]],
    Gregor: ["Sorry.", "That one is finished.", "Um. Done.", "It's all right. It's gone.", "[near] I did tell it to stop.", "[atlas] It was bigger than me. That doesn't happen much.", "[watch] I said nobody gets past.", "[crit] Oh. That was a lot. Sorry.", "[three] I don't want to know how many that is.", "[five] Please don't tell anybody I'm good at this.", "[stag] It should have looked behind it.", "[cicada] Oh, that's nice. It's gone quiet.", "[mantis] It was right next to somebody. It isn't now.",
      ["Sorry.", "Jensen: Greg, it's an ANT.", "Still."], ["[saved] You're all right, {who}. It can't reach you now.", "them: Thanks, Gregor."], ["[end] It's quiet. Is it over? I think it's over."]],
    Willow: ["Oh. That worked.", "Interesting.", "I'll want to look at that later.", "As predicted. Roughly.", "[nipper] Weak behind the head. I knew it!", "[atlas] The joints! Aim for the joints! It works!", "[luna] That's the shield down. Go, go, go!", "[weaver] Could somebody save me some of that silk?", "[crit] Right through the ganglion! Oh, that's textbook!", "[three] Three. That's nearly a sample size.", "[five] Five! That IS a sample size!", "[lucky] Statistically, that shouldn't have happened.", "[stag] No shell at the back! I SAID there was no shell at the back!", "[blister] Nobody breathe in!", "[hornet] Save me the sting! Save me the sting!",
      ["Nobody step on that one. I want it.", "Rae: That's disgusting, Doc.", "Not a doctor."], ["[saved] Not my patient! Get away from my patient!", "them: I'm your patient?", "You're all my patients."], ["[end] That's all of them. Does anybody need anything? Anybody? No?"]],
  },
  // a critical hit. Said out loud over the radio, so these are recordings: what's here has to be what was recorded, letter for letter (tools/sound/people.py, tests/voices.test.js). [kill]: only if it's dead
  crit: {
    Rae: ["[kill] Stay down!", "[kill] Next!", "Is that it?", "Did you SEE that?", "Too easy!", "Pathetic!", "Who else wants some?"], Freddie: ["Right between the eyes.", "One does try.", "Oh, beautiful shot!", "You're welcome!"], Beatrix: ["There we are!", "Oh, that was a good one!", "Sorry, dear!", "Got you!"],
    Doug: ["Whoa, was that me?", "Sorry, mate!", "Got 'im!", "Come on, then!", "[kill] Down you go!"], Robin: ["Called it.", "Critical hit. Obviously.", "Nailed it.", "Easy.", "That was skill.", "[kill] Too slow!"], Jensen: ["Boo!", "Ooh, that's gonna leave a mark!", "Surprise!", "Ta-da!", "[kill] And it's gone!"],
    Gregor: ["Oh! Sorry.", "That was a lot.", "Leave them alone!", "Stay back!", "Got you.", "[kill] It's all right. It's done."], Willow: ["Oh, that's textbook!", "It worked! It actually worked!", "Fascinating!", "I knew it!", "That's science!"],
  },
  double: {   // more than one at once
    Rae: ["TWO! Get IN!", "Two for one!"], Freddie: ["Two birds. You know the rest."], Beatrix: ["Oh, both of them. How tidy."], Doug: ["Both of them? I only meant the one!"], Robin: ["Double kill. Yes, I'm going to say it. Double kill."],
    Jensen: [["And THAT'S why I carry so many.", "Boss: How many do you HAVE?"], "Ta-da.", "They were standing so nicely together."], Gregor: ["Oh. That was more than one. Sorry."], Willow: [["It JUMPED! Did you see it jump?", "Robin: I'm still seeing it."], "Two at once. That's just efficient."],
  },
  gang: {   // somebody else has something to say about it
    Rae: ["Freddie: Subtle as ever.", "Beatrix: Lovely, Rae. Now come back a bit.", "Doug: Go on, Rae!", "Robin: She's terrifying. I'm so glad she's ours.", "Gregor: Rae, be careful. Please.", "Willow: Rae, you're bleeding. Is that yours?", "Boss: Good. Now breathe."],
    Freddie: ["Rae: Yeah, all right. That was good. Don't look at me.", "Doug: Every time! He does it every TIME!", "Robin: Nice shot. I'm not saying it again.", "Jensen: I'd clap, but his head's big enough.", "Boss: Your father would be proud. I certainly am."],
    Beatrix: ["Rae: Remind me never to nick your biscuits.", "Doug: She's so nice, and then she does THAT.", "Robin: I didn't even see her move. I see everything.", "Jensen: I'm never hiding her teapot again.", "Boss: Beautifully done, Beatrix."],
    Doug: ["Rae: YES, Doug!", "Freddie: Remind me to stay on your good side.", "Beatrix: Very good, love. You can put it down now.", "Robin: Okay. Doug's gone. That's fight Doug.", "Jensen: And that's the man who shares his toast.", "Boss: Easy, Doug. It's dead."],
    Robin: ["Rae: Get you! Look at that!", "Beatrix: Well done, sweetheart.", "Doug: Robin got one! Did everybody see?", "Jensen: She smiled. I saw it. That's twice.", "Boss: Good eyes, Robin."],
    Jensen: ["Rae: Bit close to my HEAD, Jensen.", "Freddie: I'll be hearing that in my sleep.", "Beatrix: Very loud, dear. Well done.", "Gregor: Was that supposed to be that big?", "Boss: I'm going to pretend that was the plan."],
    Gregor: ["Rae: That's what I'm TALKING about, Lizard!", "Freddie: Solid work, Gregor.", "Beatrix: Thank you, Gregor. That was brave.", "Doug: Good lad!", "Jensen: Don't say sorry. Do NOT say sorry.", "Boss: That's exactly where I needed you."],
    Willow: ["Rae: Nice one, Doc.", "Freddie: Is there anything you haven't read about?", "Doug: She got it! With SCIENCE!", "Robin: Nerd. Good nerd.", "Boss: Well done. Take notes later."],
  },

  // ---- missed ----
  miss: {
    Rae: ["Oh, come ON.", "Hold STILL.", "[sure] It was RIGHT THERE!", "[again] This gun is BROKEN.", ["[sure] Who built this thing?", "Willow: It's not the gun, Rae.", "It IS the gun."], ["Not a word, Freddie.", "Freddie: I was merely going to cough."]],
    Freddie: ["That was the wind.", "Hm. Not like me.", "[sure] I don't miss those. I simply don't.", "[again] We shall never speak of this.", ["[sure] ...", "Rae: Say it. Say you missed.", "I grazed it with intent."]],
    Beatrix: ["Oh, bother.", "Sorry. Once more.", "[sure] Goodness. I'm better than that.", "[again] Now I'm getting cross."],
    Doug: ["Stay still. I was going to be nice about it.", "Fine. By hand, then.", "[again] I'm no good at the far away ones."],
    Robin: ["Lag.", "That was in. I'm telling you that was in.", "[sure] Ninety percent, my foot.", "[again] I want to speak to whoever made this."],
    Jensen: ["Wait for it. No. No, that's just a miss.", "That was a warm-up.", "[sure] It dodged. They're not supposed to dodge.", "[again] Okay, now it's just embarrassing."],
    Gregor: ["Sorry. My fault.", "I'll do better.", "[again] Sorry. Sorry, everybody.", ["Sorry!", "Beatrix: Don't you worry, love. Try again."]],
    Willow: ["That was a test shot.", "Hm. I forgot the wind.", "[sure] That's very unlikely. That's actually quite interesting.", "[again] I'm going to need a bigger sample."],
  },
  dodged: {   // it went for them, and missed
    Rae: ["HA! Missed me!", "Is that all you've got?"], Freddie: ["That was my good ear.", "Rather close."], Beatrix: ["Oh! That was rude."], Doug: ["Went right past me!", "Missed. Everybody's missing. Good."], Robin: ["Nope. Nope. Too close.", "That went past my FACE."], Jensen: ["Whoa. Okay. Hi.", "Missed! ...I should move."], Gregor: ["It missed. It's all right. It missed."], Willow: ["That was about four centimetres. I'd say four."],
  },

  // ---- hurt, and still on their feet ----
  hurt: {
    Rae: ["It bit me. It actually BIT me.", "I'm fine. Shut up. I'm fine.", "Oh, you're going to WISH you hadn't.", "[big] OW! Right. RIGHT. You're mine.", "[low] I've had worse. I've had worse than this off a DOOR.", ["[low] I can keep going!", "Boss: Rae, get back. That's an order.", "I said I can KEEP GOING!"], "[big] Freddie: Rae? You're hit. Rae, fall back!", "[low] Gregor: Rae, get behind me. NOW."],
    Freddie: ["Steady on.", "I felt that one.", "That was very nearly my good side.", "[big] Good God. That's rather a lot of blood.", "[low] I'm quite all right. I'm going to stop looking at it.", "[big] Rae: Freddie! Get DOWN, you idiot!", "[low] Beatrix: Freddie's badly hurt. Somebody get to him."],
    Beatrix: ["It saw me. How did it see me?", "I'm quite all right. See to the others.", "Oh, now, that wasn't called for.", "[big] Oh. Oh, that's a deep one.", "[low] I think I'd like to sit down.", "[big] Doug: Bea! They HURT Bea!", "[low] Rae: Bea, get out of there! GET OUT!"],
    Doug: ["Right. I was being nice.", "That'll be another scar, then.", "Ow. Sorry. I mean, ow.", "[big] OW! That HURT!", "[low] I'm still up. I'm still up. Just about.", "[low] Beatrix: Doug, that's enough now. Come back to us.", "[big] Willow: Doug, that needs a doctor! A real one!"],
    Robin: ["This is why I don't go outside.", "Ow. Okay. Ow.", "Ping. Too high.", "[big] That's my arm. I USE that arm.", "[low] Somebody. Anybody. Help would be good.", "[big] Doug: Robin! Get behind me! NOW!", "[low] Jensen: Rob, get out of there. I'm not messing about."],
    Jensen: ["Okay. That one wasn't funny.", "Ow. All right. Good one.", "Did anyone else see that? Tell me it looked good.", "[big] That was MY blood. I was using that.", "[low] I'm fine. Look at me smiling. I've got it painted on.", "[low] Robin: He's stopped joking. Somebody go and get him.", "[big] Beatrix: Jensen, how bad is it? The truth, please."],
    Gregor: ["I'm all right. Please don't stop.", "It's fine. I'm big.", "That's all right. Better me.", "[big] Ah. That... that got through.", "[low] I can still stand. I'm still standing.", "[low] Willow: Gregor, you're not a wall! Walls don't BLEED!", "[big] Rae: Gregor! It HURT him! It hurt GREGOR!"],
    Willow: ["That's bleeding. That's mine.", "I'm fine. I've read about this.", "Ow! Oh, that's a much bigger bite radius than I thought.", "[big] That's deep. That's really very deep.", "[low] I can tell you exactly how bad this is. I'd rather not.", "[low] Gregor: Willow's hurt. Everybody get to Willow.", "[big] Rae: Doc! Get your head DOWN!"],
  },
  web: { Rae: ["What IS this? Get it OFF me!", "It's on my HANDS. I'm going to be SICK.", ["I can't MOVE!", "Freddie: Now she stops."], ["GET IT OFF!", "Gregor: I'm coming, Rae. Hold still.", "I've got no CHOICE!"]], Freddie: ["I appear to be stuck. How undignified.", "This coat is ruined. Utterly ruined.", ["I've been... glued.", "Rae: HA!"]], Beatrix: ["Oh, it's all in my hair.", "I seem to be caught. Do carry on without me."], Doug: ["I can't move my arms. I can't move my ARMS.", "It's really strong, this stuff. It's REALLY strong."], Robin: ["Nope. Nope nope nope. It's on me.", "I'm stunlocked. I hate being stunlocked."], Jensen: ["Okay, who's got scissors?", "I'm stuck. Nobody look. ...You're all looking."], Gregor: ["I'm stuck. Go round me. I'm sorry.", "It's all right. I wasn't going far.", ["I can't get my arms out.", "Willow: Don't pull! It tightens if you pull!"]], Willow: ["It's setting! Ooh. It's really setting.", ["I'm stuck, but look at the TENSILE STRENGTH.", "Rae: Doc. Priorities."]] },

  // stung by a Hornet, screamed at by a Cicada, thrown by a Stag
  // what should have done that, and didn't, because of the mask they're wearing
  sealed: { Rae: ["HA! Can't touch me!", "Mask's on. Try harder."], Freddie: ["Filtered. How civilised.", "I barely noticed."], Beatrix: ["The mask's holding, thank goodness.", "Not today, thank you."], Doug: ["Mask works! It actually works!", "Didn't feel a thing."], Robin: ["Seal's good. I checked it nine times.", "Did it work? It worked."], Jensen: ["Two masks. Still gorgeous.", "Can't hear you. Got my mask on."], Gregor: ["The mask's holding. I'm all right.", "It's fine. I can breathe."], Willow: ["It filters EVERYTHING! Look at it filter!", "I'd like it noted that the mask works."] },
  venom: { Rae: ["It STUNG me! It actually STUNG me!", ["My arm's gone a funny colour.", "Willow: Rae, come here. Now. Please."]], Freddie: ["Stung. Like a schoolboy.", "I feel rather peculiar."], Beatrix: ["Oh. That's rather sharp.", ["It's stung me. How funny.", "Jensen: Bea, are you okay?", "I'll let you know."]], Doug: ["Ow! It's still hurting! Why's it still hurting?", "I've gone all shaky."], Robin: ["I'm poisoned. I can feel it ticking.", "Does anybody have an antidote? Anybody?"], Jensen: ["Is my hand meant to be that size?", "I can't feel my face. Is it still handsome?"], Gregor: ["It stings. It's all right. It stings quite a lot.", "Um. I feel a bit sick."], Willow: ["It's venom! It's mild! I THINK it's mild!", "I'm poisoned. This is useful. Somebody write this down."] },
  daze: { Rae: ["WHAT? I can't HEAR you!", "My HEAD. Oh, I'm going to kill it."], Freddie: ["I can hear nothing but bells.", "I beg your pardon? ...I beg your pardon?"], Beatrix: ["Goodness. The ground's moving.", "I can't quite... Give me a moment."], Doug: ["Everything's gone wobbly.", "Are you talking? I can't hear you!"], Robin: ["Ow ow ow. My HEADPHONES.", "It's in my head. Get it out of my HEAD."], Jensen: ["What? Say it again? WHAT?", "Worst song I've ever heard."], Gregor: ["That was very loud.", "I need a minute. Sorry. Just a minute."], Willow: ["A hundred and forty decibels! What? I SAID, A HUNDRED AND FORTY!", "Am I shouting? I can't tell if I'm shouting!"] },
  shove: { Rae: ["Get your stupid head out of my STOMACH!", "Right. RIGHT. Now I'm angry."], Freddie: ["I have just been THROWN.", "My dignity's back there somewhere."], Beatrix: ["Goodness. I seem to have moved.", "Well, that wasn't very gentle."], Doug: ["Nobody's ever knocked ME over before.", "Oof. That's a big one. That's a BIG one."], Robin: ["I'm out of cover. I'm OUT OF COVER.", "Ow. I flew. I actually flew."], Jensen: ["Wheee. Ow.", "I meant to do that."], Gregor: ["That's never happened before.", "Oh. So that's what that's like."], Willow: ["The FORCE of that! Ow! The force of it!", "I'm all right. I landed on my notes."] },

  // ---- down, and bleeding ----
  down: {
    Rae: ["Freddie: Rae? RAE. Get up, that's an ORDER!", "Beatrix: Rae's hurt. Somebody go to her. Now, please.", "Doug: Rae's down! I'm coming! Don't you move!", "Robin: No. No, no, no. She's the one who doesn't go down.", "Jensen: Rae? Say something rude. Come on. Anything.", "Gregor: Get AWAY from her!", "Willow: She's still swearing. That means she's breathing. I'm coming!", "I'm fine. I'm FINE. I just need to lie here a second."],
    Freddie: ["Rae: Freddie! Get up, you posh idiot, get UP!", "Beatrix: Freddie, darling, press on it. Hard as you can.", "Doug: They got Freddie. Right. RIGHT.", "Robin: Freddie's down. He's not even complaining. That's bad.", "Jensen: Freddie? Mate? Tell me off. Go on.", "Gregor: Hold on, Freddie. I'm going to stand in front of you.", "Willow: Freddie, keep talking! Tell me about your father! Anything!", "It would appear that I'm bleeding. How very tiresome."],
    Beatrix: ["Rae: They got Bea? Which one? WHICH ONE?", "Freddie: Beatrix! Cover her! Somebody cover her!", "Doug: Not her. Not HER. Get off her!", "Robin: Bea's down. She didn't even make a noise.", "Jensen: Bea? No. No, not you. You're the nice one.", "Gregor: I'm coming, Beatrix. I'm coming.", "Willow: Beatrix, don't you DARE be polite about this. Shout!", "I'm so sorry. I seem to have fallen over."],
    Doug: ["Rae: DOUG! Nobody puts Doug on the floor. NOBODY!", "Freddie: Doug's down. If it can do that to Doug, everybody get BACK!", "Beatrix: Doug, my love, stay with me. Look at me.", "Robin: Doug fell over. Doug doesn't fall over.", "Jensen: Big man? Come on, big man. Up you get.", "Gregor: I can carry him. I'm the only one who can. Cover me!", "Willow: He's losing a lot of blood. There's a lot of him to lose it. Hold on, Doug!", "I'm all right. I'm all right. Is everybody else all right?"],
    Robin: ["Rae: ROBIN! You're not getting out of this that easy!", "Freddie: Robin's hit! We're blind without her. Get to her!", "Beatrix: Robin, sweetheart, I'm here. We're all here.", "Doug: Get off her! She's half your size! GET OFF!", "Jensen: Rob? Don't you log off. Don't you DARE log off.", "Gregor: Somebody help her. Please. PLEASE.", "Willow: Robin, how many fingers? Robin. ROBIN.", "Ow. I knew it. I knew I should have stayed in."],
    Jensen: ["Rae: Get up, Jensen. It's not funny. GET UP!", "Freddie: If this is one of yours, Garrett, I'll never forgive you. ...Garrett?", "Beatrix: Jensen, that's quite enough now. Jensen?", "Doug: He's not messing about. He's really hurt!", "Robin: That's not a bit. That's real blood. THAT'S REAL BLOOD.", "Gregor: He's gone quiet. He never goes quiet. Somebody get to him!", "Willow: Jensen, hold still and don't be clever. I'm coming.", "Knock, knock. ...No? Okay. Ow."],
    Gregor: ["Rae: Gregor! Oh, you're DEAD. Every one of you is DEAD!", "Freddie: Gregor's down. Good God. Close up, close UP!", "Beatrix: Oh, Gregor. You shouldn't have to stand in front of everybody.", "Doug: Gregor! I'm coming, mate! I'll carry you!", "Robin: The wall's down. I mean Gregor. GREGOR'S down.", "Jensen: Greg? Greg. Say sorry for something. Please.", "Willow: He's trying to get up. Gregor, STOP trying to get up!", "Sorry. I'm sorry. I'm in the way."],
    Willow: ["Rae: The Doc's down! Who does the Doc when it's the DOC?", "Freddie: Willow's hit. Willow, tell me what to do. Tell me what to DO!", "Beatrix: You showed me this, Willow. I remember. I'm coming.", "Doug: They went for the Doctor! Leave her ALONE!", "Robin: She'd know what to do. She's the one who KNOWS what to do!", "Jensen: Doctor? Doctor! ...She didn't correct me. She always corrects me.", "Gregor: I've got plasters. It's not enough. Somebody help!", "That's an artery. No, it isn't. Is it? Could somebody check?"],
  },
  bleed: {   // one turn left
    any: ["Boss: {who} has got a minute, if that. Somebody get to {him}!", "Boss: We're about to lose {who}. Drop everything. GO.", "Rae: Hang ON, {who}! I'm coming, all right? Hang ON!", "Freddie: {who}, eyes open. That is not a request.", "Beatrix: Stay awake, {who}. Tell me what you want for breakfast.", "Doug: Don't you go. Don't you go anywhere, {who}!", "Robin: {who}'s fading. I can see it on my screen. PLEASE hurry.", "Jensen: Stay with us, {who}. I haven't finished annoying you.", "Gregor: {who}'s gone very still. We have to go NOW.", "Willow: {who}'s got about a minute. I've done the maths. RUN!"],
  },
  // ---- gone. Shouted right across the screen, so keep them short ----
  dead: {
    Rae: ["Freddie: No. No! You don't get to DIE on me!", "Beatrix: Not Rae. Oh, not our Rae.", "Doug: She was just there. She was just THERE!", "Robin: Get up. You always get up. GET UP!", "Jensen: She owes me a fight. She OWES me one!", "Gregor: RAE!", "Willow: Let me GO! I can bring her back!"],
    Freddie: ["Rae: FREDDIE! You don't go first! You DON'T!", "Beatrix: Oh, Freddie. Oh, my dear.", "Doug: He said 'after you'. He always says after YOU!", "Robin: He doesn't miss, and he doesn't DIE!", "Jensen: FREDDIE! Say something smug!", "Gregor: I should have been next to him!", "Willow: He was just TALKING to me!"],
    Beatrix: ["Rae: BEA! I'll burn every last ONE of you!", "Freddie: She never made a sound. She never made a SOUND!", "Doug: She was the best of us! NOT HER!", "Robin: She always packed me a BLANKET!", "Jensen: Bea? ...Bea, please. PLEASE.", "Gregor: Give her BACK!", "Willow: Why is there no PULSE?"],
    Doug: ["Rae: DOUG! NO! Get OFF him!", "Freddie: They've killed Doug. They've killed DOUG!", "Beatrix: Oh, Doug. What have they done to you?", "Robin: He said he'd be fine. He SAID!", "Jensen: Big man? ...No. No, no, no, NO!", "Gregor: He was my FRIEND!", "Willow: I couldn't stop it! There was too MUCH!"],
    Robin: ["Rae: ROBIN! No! We only just got her OUTSIDE!", "Freddie: She saw everything. How did she not see THAT?", "Beatrix: She was so brave. She'd have hated me saying it.", "Doug: She didn't even want to COME!", "Jensen: Rob? ...I saved you a seat. ROB!", "Gregor: She was RIGHT behind me!", "Willow: Robin, don't you DARE! ROBIN!"],
    Jensen: ["Rae: JENSEN! Tell me it's a joke! TELL ME!", "Freddie: Get up, man. The joke's over. ...Garrett?", "Beatrix: He only ever teased the ones he loved.", "Doug: He was only just LAUGHING!", "Robin: This isn't FUNNY, Jensen!", "Gregor: Jensen? ...It's gone so quiet.", "Willow: I've got his sock. Why have I got his SOCK?"],
    Gregor: ["Rae: GREGOR! Right. That's IT. Every last ONE!", "Freddie: He stood in front of us. He always DID!", "Beatrix: He never hurt a thing he didn't have to.", "Doug: It should've been me! It should've been ME!", "Robin: He said he'd be right behind me. He SAID!", "Jensen: Greg? ...Say sorry. Please say sorry.", "Willow: He wouldn't STOP trying to stand up!"],
    Willow: ["Rae: DOC! Somebody fix her! She always fixes US!", "Freddie: Four degrees, and she died in a GUTTER!", "Beatrix: She'd have known what to do. She'd have KNOWN!", "Doug: She patched me up this morning. This MORNING!", "Robin: She was the only one who got it. NO!", "Jensen: Say 'not yet'! Doctor, say NOT YET!", "Gregor: I've got all these PLASTERS!"],
  },
  after_dead: ["Boss: ...Keep moving. All of you. We'll do this later. Keep MOVING.", "Boss: Look at me. Look in front of you. Not down there. We're getting the rest of you home.", "Boss: I've got {him}. I'll bring {him} home. You keep fighting.", "Boss: Don't stop. {who} wouldn't have.", "Boss: ...That one's mine. I'll carry it. You hold that line."],
  alone: {   // the last one standing
    Rae: [["Just me, then. Good. GOOD. Come ON!", "Boss: Rae, get to the van.", "Make me."]], Freddie: [["It seems I'm to do it all myself.", "Boss: Get out of there, Freddie.", "Not without them."]], Beatrix: ["It's only me. That's all right. I'm very quiet, and I'm very angry."], Doug: ["Nobody left to be nice for. Come here."], Robin: [["Everyone's gone. Everyone's gone and it's just me and it's OUTSIDE.", "Boss: I'm right here, Robin. I'm not going anywhere."]], Jensen: ["No audience, then. Fine. I'll do it for me."], Gregor: ["I'm still here. You'll have to go through me. Nobody ever has."], Willow: [["I can fix this. I can fix all of them. I just need ten minutes.", "Boss: You've got two. GO."]],
  },

  // ---- somebody is seen to ----
  steady: {   // the bleeding's stopped, and they're still down
    Rae: ["You're not dying. I've decided.", ["[to Freddie] That's stopped it. You OWE me, Fraygill.", "Freddie: Put it on my account."]], Freddie: ["There. Lie still, and don't argue.", ["[to Rae] Stop wriggling.", "Rae: Stop PRESSING.", "Never."]], Beatrix: ["There we are. You rest now. I've got you."], Doug: ["I've got you. Big hands. Good for this."], Robin: ["I looked it up. You just push. I'm pushing. Don't die."], Jensen: ["Lie there and look pretty, {who}."], Gregor: ["It's stopped. You're all right. I'll be right here."], Willow: ["Bleeding's stopped. Don't move. I mean it. I'll know."],
  },
  patch: {
    Rae: ["Hold still. I'm being GENTLE."], Freddie: ["I did a course. Half a course."], Beatrix: ["There. Good as new."], Doug: ["That's you sorted. Off you go."], Robin: ["Healing. I'm never playing support again."], Jensen: ["That'll hold. Probably. No, it will."], Gregor: ["It's got a pattern on it. The plaster. Sorry."],
    Willow: ["Hold still. This is the easy part.", "You might feel something. Most people do.", "There. Don't look at it.", ["Clear!", "them: OW!", "See? That's a GOOD sign."], ["[to Doug] You're due another nine stitches after this.", "Doug: Can I have the blue thread?"], ["[to Freddie] It'll scar.", "Freddie: Visibly?", "Very.", "Freddie: Excellent."], ["[to Rae] All done. You were very brave.", "Rae: Say that again and I'll bite you."], ["[to Gregor] You could have said something sooner.", "Gregor: You looked busy."], ["[to Robin] There. You're fine.", "Robin: Is that a medical opinion, Doctor?", "Not yet."], ["[to Jensen] Stop laughing, I'll miss the vein.", "Jensen: It TICKLES."], ["[to Beatrix] Why didn't you say you were hurt?", "Beatrix: I didn't want to be a bother."]],
  },
  back_up: {   // up again
    Rae: ["Took you long enough.", "Where is it? Where's the one that got me?"], Freddie: ["Much obliged.", "Right. Where had we got to?"], Beatrix: ["Thank you. That was very kind.", "I'm up. Goodness. How embarrassing."], Doug: ["Cheers. Now, where was I?", "Did I miss much?"], Robin: ["I was having a nice lie down.", "Respawned. Great. Hate it."], Jensen: ["Did you miss me?", "I saw a light. It was a street light. Bit disappointing."], Gregor: ["Sorry. Thank you.", "I'm up. I'm all right. Who's hurt?"], Willow: ["Ow. Fascinating. Ow.", "I'm writing this up. I was CLINICALLY annoyed."],
  },

  // ---- people running for the van ----
  rescue: {
    Rae: ["Run. That way. Now.", "Move your feet!", ["Go on, go, GO!", "Beatrix: Rae. Softly.", "...Please go."]], Freddie: ["This way, please. Quick as you can.", "You're quite safe. Off you go."], Beatrix: ["You're all right now. Nice and quiet.", "Mind the step. That's it."], Doug: ["You're all right. Stay behind me.", "I know. I look worse than I am. Off you go."], Robin: ["That way. White van. Go on.", "Please don't hug me. Just run."], Jensen: ["That way. Don't tread on anything round.", "Go on. I'll make some noise."], Gregor: ["Um. Behind me, please.", "You're safe. I'll walk behind you."], Willow: ["You're safe. Mostly. Go that way.", "Go on. I'm right behind you."],
  },
  // up into somebody's arms
  carry: {
    Rae: ["Got you. Don't bleed on my boots.", "Up you come, {who}. I've GOT you.", ["Come here. I'm not leaving you.", "Boss: Good. Go."]],
    Freddie: ["Up we go. Mind the hair.", "I have {him}. Do cover us, somebody.", "Hold on to me, {who}. That's an order."],
    Beatrix: ["There we are. I've got you, love.", "Come on, {who}. Home now.", ["I have {him}.", "Boss: Can you manage?", "I've managed worse."]],
    Doug: ["I've got you, {who}. You're all right.", "Up you come. I won't drop you.", "Nobody shoot. I'm carrying {who}."],
    Robin: ["Okay. Okay, I've got {him}. {He}'s heavy.", "I've got you, {who}. Your heart's still going. I can hear it."],
    Jensen: ["Come on, {who}. You owe me for this.", "Got you. No jokes. Just hold on."],
    Gregor: ["I've got you, {who}. You don't weigh anything.", ["I have {him}.", "Boss: I know you do."]],
    Willow: ["Don't move. I'll do the moving.", "I've got {who}. {He}'s breathing. Don't jostle us."],
  },
  // it's time to go, and somebody's still lying out there
  stray: ["Boss: {who}'s still out there. Somebody go and get {him}.", "Boss: We're not leaving {who}. Pick {him} up and bring {him} home.", "Boss: {who}'s down and {he}'s not at the van. Go and get {him}.", ["Doug: What about {who}?", "Boss: You're carrying {him}. Go."], ["Beatrix: {who}'s still breathing.", "Boss: Then somebody pick {him} up. Now."], ["Rae: We're not leaving {who}.", "Boss: Nobody said we were. Go and get {him}."], "[two] Boss: There's more than one of us still down out there. Get them all."],
  enough: ["Boss: That's enough of them. Everybody back to the van. NOW.", ["Boss: That's three home. Get yourselves back here.", "Doug: What about the others?", "Boss: ...If you can. Not if you can't."]],

  // ---- powers, and what people think of them ----
  red: { Rae: ["I'm not finished.", "More.", "Who else wants some?", "AGAIN!", "Still going!", "One's never enough.", ["And another thing!", "Boss: Rae, breathe."], ["NEXT!", "Doug: She's off again!"]] },
  after: { Freddie: [["After you.", "them: Cheers."], ["Please. I insist."], ["[to Rae] After you, Rae.", "Rae: ...Ta."], ["[to Rae] Ladies first.", "Rae: Where?"], ["[to Doug] After you, Doug.", "Doug: Oh, no, after you.", "Freddie: DOUG."], ["[to Gregor] After you, Gregor.", "Gregor: Sorry. Thank you. Sorry."], ["[to Robin] After you.", "Robin: You just don't want to go first."], ["[to Jensen] After you, Garrett.", "Jensen: What's behind me? Why am I first?"], ["[to Beatrix] After you, Beatrix.", "Beatrix: How lovely. Thank you."], ["[to Willow] After you, Doctor.", "Willow: Not yet. But thank you."]] },
  leap: { Freddie: ["Better view up here.", "I have the high ground, for what it is worth.", ["Up we go.", "Rae: Show-off."], ["Much better.", "Gregor: Please don't fall off."]] },
  slip: { Beatrix: ["Back in a moment.", "You won't know I'm there.", ["Excuse me a moment.", "Robin: ...Where'd she go? Where did she GO?"], ["Don't wait for me.", "Doug: Bea? ...She's gone. I hate it when she does that."]] },
  mark: { Beatrix: ["That one, please.", "It's looking the wrong way. Now.", ["There. Just under the arm.", "Freddie: Much obliged."], ["That one, Rae.", "Rae: Oh, I like you."], ["That one, please, Doug.", "Doug: On it."]] },
  guard: { Doug: ["Come on, then.", "Get behind me. I'll be fine.", ["Nothing gets past me.", "Gregor: I know the feeling."]] },
  lunge: { Doug: ["Coming through!", "SORRY!", ["Here I come!", "Freddie: He does announce himself, doesn't he?"]] },
  swap: { Robin: [["You were standing in the wrong place. Fixed it.", "them: Whoa."], ["Swap. You're welcome."], ["[to Rae] Swap.", "Rae: WARN me!"], ["[to Freddie] Swap.", "Freddie: I was COMFORTABLE there."], ["[to Doug] Swap. Sorry, Doug.", "Doug: I left my stomach over there."], ["[to Gregor] Need you over here.", "Gregor: Oh. Hello."], ["[to Jensen] Swap.", "Jensen: Again! Do it again!"], ["[to Willow] Swap.", "Willow: How does that even WORK?"], ["[to Beatrix] Swap.", "Beatrix: Oh! You might have said, dear."]] },
  flare: { Robin: ["Lights on. You're welcome.", "There. Now you can see what I see.", ["Say cheese.", "Freddie: Ah. There you all are."]] },
  salvo: { Jensen: ["Surprise.", "One each. No pushing.", ["Everybody might want to duck.", "Freddie: Might?"]] },
  mine: { Jensen: ["Nobody step there. I'm serious, for once.", "Leave that. Trust me.", ["That's a present. It's not for you.", "Gregor: Which bit do I not step on?", "The bit that's beeping."]] },
  barrier: { Gregor: ["Get behind this. Please.", "There. That should hold.", ["Everybody in behind here.", "Beatrix: Thank you, Gregor."], ["That'll hold for a bit.", "Robin: Good wall. You and it."]] },
  curl: { Gregor: ["I've got you. Stay close.", "Come in close. I have you.", ["Stay right beside me.", "Willow: I'm not going anywhere."], ["Get in close. I don't mind.", "Rae: ...Budge up, then."]] },
  thump: { Rae: ["Feel THAT?", "I said, get OFF!", ["BOOM!", "Freddie: She does her own sound effects."]] },
  arc: { Willow: ["Stand clear!", "Everybody let go of the metal.", "Two hundred joules!", "This is technically for hearts.", ["Hands off the lamp posts!", "Gregor: Sorry. Sorry."], ["And... NOW!", "Rae: I love it when she does that."], ["Clear!", "Jensen: She loves saying that."], ["Charging!", "Doug: My hair's gone up. Has your hair gone up?"]] },
  empty: {   // that was the last shot in it
    Rae: ["I'm out!", "Empty! Cover me!"], Freddie: ["Dry. One moment."], Beatrix: ["Oh, I'm all out."], Doug: ["Empty. I've still got hands."], Robin: ["Reloading. Don't let anything touch me."], Jensen: ["Out! Nobody tell them!"], Gregor: ["I'm empty. Sorry. Sorry."], Willow: ["That was the last one! I did count!"],
  },
  watch: {
    Rae: ["Go on. Move. I DARE you.", "I hate waiting.", ["Watching.", "Freddie: She can stand still. Who knew?"]], Freddie: ["Take your time. I have all night.", "First thing that twitches."], Beatrix: ["I'll keep an eye out.", "Off you go. I've got your back."], Doug: ["Nothing's getting past.", "I'll stand here and look big."], Robin: ["Watching. It's what I do.", "Camping. It's a valid strategy."], Jensen: ["Hide and seek. I'm seeking.", "Ready when you are, creepy."], Gregor: ["I'll watch the road. You go.", "I'll stay here. I don't mind staying."], Willow: ["Observing. Patiently. For me.", "First one that moves goes in my notes."],
  },

  // ---- how it's going, at the start of a turn ----
  lonely: {   // a long way in front of everybody else, with Ants about
    Rae: ["Boss: Rae, you're a long way out on your own.", "Freddie: Rae, would you please WAIT?", "Gregor: Rae, you're too far. I can't reach you."], Freddie: ["Boss: Freddie, you've nobody near you. Watch your back.", "Rae: Oi, Freddie! You having a private party?"], Beatrix: ["Boss: Beatrix, that's far enough.", "Doug: Where's Bea? She's miles away."], Doug: ["Boss: Doug, let them catch up with you.", "Beatrix: Doug, love, you've got a bit ahead."], Robin: ["Boss: Robin, you're exposed. Get back to somebody.", "Doug: Robin's all on her own over there!"], Jensen: ["Boss: Jensen, whatever you're planning, do it nearer the others.", "Robin: Jensen, you're on your own out there. Come back."], Gregor: ["Boss: Gregor, there's nobody left behind you to protect. Come back.", "Willow: Gregor, wait for us!"], Willow: ["Boss: Willow, get back to the others. That's not a sample, it's an Ant.", "Gregor: Willow's too far away. I'm going to her."],
  },
  bad: [   // more than one of them hurt or down, and plenty of Ants left
    ["Boss: This is going badly. There's no shame in the van."], ["Doug: We're all right. We're all right. Are we all right?", "Boss: We will be."], ["Robin: I'm looking at the numbers and I don't like the numbers.", "Boss: Stop looking at the numbers."], ["Freddie: I've been in tighter spots.", "Rae: When?", "Freddie: ...I'm thinking."], ["Rae: We're not losing to THESE."], ["Beatrix: Deep breaths, everybody. One thing at a time."], ["Willow: If nobody else gets hurt, we live. That's the whole plan."], ["Gregor: I'm not letting anybody else fall over. Not one more."], ["Jensen: So when does the good bit start?"],
  ],
  good: [   // nobody hurt, and hardly any left
    ["Boss: That's how it's done. Finish it."], ["Freddie: I believe we're winning.", "Rae: Don't SAY it!"], ["Doug: Nearly there! Nearly there, everybody!"], ["Robin: Not many left. Don't get cocky.", "Jensen: Me? Cocky?"], ["Beatrix: Nearly done. Then I'll put the kettle on."], ["Rae: That's all you've got? That's ALL?"], ["Gregor: Is everybody still here? Good. That's good."], ["Willow: No casualties. I've got all these bandages and nobody to put them on.", "Rae: Sorry to let you down, Doc."],
  ],
  nearly: ["Boss: One more push. Hold that generator and it's done.", ["Boss: Nearly there. Do not let them near it.", "Gregor: They won't get near it."], ["Freddie: Last stretch. Nobody do anything heroic.", "Rae: No promises."], "Doug: Almost morning. Come on, come ON."],
  one_box: ["Boss: One box left. Get to it.", ["Robin: One more light. Then I'm turning them ALL on at home.", "Boss: Get to it."], "Jensen: One more doorbell to ring."],

  // ---- and out ----
  win: [
    ["[street] Boss: Street's clear. Come home."], ["[!street] Boss: That's it clear. Come home."], ["Boss: That's it. That's the job. Good work."], ["Rae: And STAY out."], ["Freddie: And that, I think, will do."], ["Beatrix: That's the last of it. Mind how you go on the way back."], ["Doug: Is that us? Are we done? Can we have toast?"], ["Robin: Done. Bed. Goodbye."], ["Jensen: Thank you, you've been a lovely audience."], ["[rain] Gregor: It's over. Listen. You can hear the rain."], ["[inside] Gregor: It's over. Listen. You can hear the rain on the roof."], ["Willow: Can I have five minutes with the big one?", "Boss: No.", "Willow: THREE minutes?"], ["Boss: One more street with its lights on. That's you. You did that."], ["[clean] Boss: Not a scratch on any of you. I'm almost impressed.", "Rae: Almost?"], ["[clean] Beatrix: Everybody home in one piece. Tea, I think."], ["[clean] Doug: All of us! ALL of us! Look!"], ["[clean] Freddie: Textbook. I'd like it noted that it was textbook."],
    ["[lost] Boss: ...It's done. Bring {him} home."], ["[join, !lost] Boss: You went out for one person, and you brought {him} back. Good."], ["[join, !lost] Boss: Everybody in? Count again. ...One more than we left with. That's the job."], ["[join, !lost] Doug: We got {him}! We actually got {him}!"], ["[join, !lost] Rae: Budge up. There's one more of us."], ["[join, !lost] Beatrix: Budge up, everybody. Make some room for {who}."], ["[lost] Doug: We won. It doesn't feel like it."], ["[lost] Rae: Don't. Nobody say 'well done'."], ["[lost] Gregor: I'll carry {him}. Nobody else. I'll do it."], ["[lost] Robin: ...Can somebody else talk, please?"], ["[lost] Jensen: ..."], ["[lost] Freddie: {who} had that. {who} very nearly had that."], ["[lost] Willow: I wasn't fast enough. I'll be faster."], ["[lost] Beatrix: Come along, everybody. Let's take {him} home."],
    ["[close] Boss: That was far too close. Get in the van."], ["[close] Robin: We lived. How did we live?"], ["[close] Willow: Everybody sit down. I'm going to need more thread."], ["[close] Rae: Easy.", "Freddie: You're being CARRIED, Rae."], ["[close] Jensen: Again! Again! ...No, I'm kidding. Never again."],
  ],
};

// he, him, his
export const WORDS = { Rae: ['she', 'her', 'her'], Freddie: ['he', 'him', 'his'], Beatrix: ['she', 'her', 'her'], Doug: ['he', 'him', 'his'], Robin: ['she', 'her', 'her'], Jensen: ['he', 'him', 'his'], Gregor: ['he', 'him', 'his'], Willow: ['she', 'her', 'her'] };

// What the Moth murmurs, over its own head. It gets nearer to a word the more it's hurt. What anybody makes of it is `murmur` and `moth_dead`, further up. George wants it vague: nobody should be able to guess who it is from this.
export const MURMUR = {
  noise: ['...hhhhh...', '...mmm... mmmh...', '...hhh... nnn...', '...sss... hhh...'],
  nearly: ['...hhh... ohhh... mm...', '...ohh... mmm...', '...kkh... ohh... ll...', '...lll... eeese...', '...hhh... elll...'],
  word: ['...hhh... ome...', '...c... cold...', '...d... dark...', '...pl... ease...'],
  where: ['...whh... ere...', '...w... where...'],
  stuck: ['...nnn... no...', '...hhh... urt...'],
  ff: ['...ff... fff...', '...fff... rrr...'],
  last: ['...h... home...'],
};
