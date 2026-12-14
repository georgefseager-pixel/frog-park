// ============================================================
// lines.js — what the students say
// ============================================================
// Everything here is text, kept apart from the code that chooses it.
// Placeholders, filled in by talk.js:
//   {first} {full} {house}       the person speaking
//   {o} {ofirst} {ohouse}        someone they are talking about
//   {they} {them} {their}        pronouns of the person talked about
//   {he} {him} {his} {himself}   he/she of the person the line is about ({He} {His} capitalised);
//   {v:he} {w:his} {o:him} …     of whoever {v} {w} {o} … names; {me:he} is you, spoken of
//                                (see GW.say.gender). One person is never "they".
// Students call you by your house name, as nobles do: Halloran.

GW.lines = {
  // How each personality takes the four ways of introducing yourself (−2 … +2)
  prefs: {
    proud:     { courteous: 2, charming: 0, blunt: -2, cold: -1 },
    cruel:     { courteous: -1, charming: 0, blunt: 1, cold: 2 },
    kind:      { courteous: 1, charming: 2, blunt: 0, cold: -2 },
    cunning:   { courteous: 0, charming: -1, blunt: 1, cold: 1 },
    cheerful:  { courteous: 0, charming: 2, blunt: 0, cold: -2 },
    timid:     { courteous: 2, charming: 0, blunt: -2, cold: -2 },
    ambitious: { courteous: 0, charming: -1, blunt: 2, cold: 1 },
    pious:     { courteous: 2, charming: -1, blunt: 0, cold: -1 },
    reckless:  { courteous: -2, charming: 1, blunt: 2, cold: 0 },
    bookish:   { courteous: 1, charming: -1, blunt: 1, cold: 0 },
    charming:  { courteous: 0, charming: 2, blunt: -1, cold: -1 },
    brooding:  { courteous: -1, charming: -2, blunt: 1, cold: 2 },
    honest:    { courteous: 0, charming: -2, blunt: 2, cold: -1 },
    watchful:  { courteous: 1, charming: -1, blunt: 0, cold: 1 },
  },

  // How you introduce yourself
  intro: {
    courteous: { label: "Bow and introduce yourself formally", say: "You bow, as your mother taught you. “Halloran. An honour.”" },
    charming:  { label: "Introduce yourself with a joke", say: "“Halloran. Though if we're going to be killing each other all year, you might as well call me something friendlier.”" },
    blunt:     { label: "Give your name and nothing more", say: "“Halloran.” You leave it at that." },
    cold:      { label: "Size {him} up before answering", say: "You take your time looking {him} over before you answer. “Halloran.”" },
  },
  // Small talk: how you answer what they say
  reply: {
    courteous: "Agree, politely",
    charming:  "Make a joke of it",
    blunt:     "Say what you actually think",
    cold:      "Show you couldn't care less",
  },

  // First meeting: they speak first
  greet: {
    proud:     ["You're standing in my light. {full}. You'll have heard of us.", "Ah. A Halloran. I'd heard there'd be one more of you this year. {full}."],
    cruel:     ["Look what the carriage dragged in. {full}. Remember the name: you'll want to know who it was.", "«cousins»{full}. And you're the new Halloran. Your cousins look worried. I like that."],
    kind:      ["«-d2»You look lost. Everyone does, the first day. I'm {first}. {first} {house}.", "«d2»You look lost. Half of us still do. I'm {first}. {first} {house}.", "Hello! You're new. Well, we all are. I'm {full}, for whatever that's worth here."],
    cunning:   ["Halloran, isn't it? I make a point of knowing. {full}.", "There you are. I wondered when you'd come over. {full}."],
    cheerful:  ["Oh good, a fresh face! {full}. Isn't this place dreadful? I've not slept a wink.", "{full}! Sorry. I've been introducing myself to everyone. You're number twenty-something."],
    timid:     ["Oh. Um. Hello. I'm {first}. {house}. Sorry, were you going somewhere?", "{full}. Please don't— I mean, hello."],
    ambitious: ["{full}. I'll be heir by midwinter. Just so you know where you stand.", "So you're the Halloran. {full}. I like to meet the competition early."],
    pious:     ["The Unseeing keep you, stranger. {full}.", "Peace, Halloran. I'm {full}. Have you sworn yet? They say it's best done at night."],
    reckless:  ["{full}. Fancy a fight? No? Shame.", "Halloran! {full}. Somebody bet me I wouldn't talk to you. Pay up, {peer}— oh, {peer:he}'s gone."],
    bookish:   ["Mm? Sorry. {full}. I was reading. I'm usually reading.", "{full}. Do you know the Halloran motto's older than the house? I read that. Sorry."],
    charming:  ["Well. Aren't you a better view than the statue. {full}.", "{full}. The pleasure is all yours, or so I'm told."],
    brooding:  ["...{first}. {house}. Did you want something?", "{full}. Don't take it personally if I don't talk much."],
    honest:    ["{full}. I'll tell you now: I don't trust anyone here yet. Including you.", "{full}. You look nervous, and so you should in this place."],
    watchful:  ["You walked the long way round to get here. {full}.", "{full}. You've been looking at everyone since you came in."],
  },
  // First meeting, when they come to you: they introduce themselves before you can
  introduce: {
    proud:     ["You. Halloran. I'm told it's customary to introduce oneself, so: {full}. Now you.", "I don't usually come to people. Consider it a courtesy. {full}."],
    cruel:     ["Stop. Let me look at you. Yes, I thought so. {full}. I like to know my prey by name.", "You've been avoiding me, which was clever of you. {full}. I found you anyway."],
    kind:      ["Hello! Sorry, I've been meaning to come over since the gate. I'm {full}. Are you settling in?", "You looked like you could use a friendly face. {first}, of {house}. Hello."],
    cunning:   ["Halloran. I thought I'd save you the trouble of finding out who I am. {full}.", "We haven't been introduced, which means someone's been careless. {full}."],
    cheerful:  ["Right, you're the last one on my list! Hello! {full}. Don't run.", "Hello hello! {full}. I've decided we're going to be friends, so you might as well know my name."],
    timid:     ["S-sorry. Hello. I'm {first}. {house}. I'm trying to say hello to people. You're the third. It's going badly.", "Um. Excuse me. I'm {full}. Someone said I should meet you. I don't know why."],
    ambitious: ["«-d8»Halloran. I make a point of meeting everyone in the first week. {full}. Remember it.", "«d8»Halloran. I make a point of meeting everyone, sooner or later. You're later. {full}. Remember it.", "There you are. {full}. I've heard things about you. Let's see if they're true."],
    pious:     ["Peace on you, Halloran. I'm {full}. I pray for each of the new faces by name, so I needed yours.", "The Unseeing put you in my path. {full}. I don't believe in accidents."],
    reckless:  ["«preSup»Oi! Halloran! {full}. I bet {aH:aurel} a shilling I'd talk to you before supper. Say something.", "«!preSup»Oi! Halloran! {full}. I bet {aH:aurel} a shilling I'd talk to you before the bell. Say something.", "{full}. Want to see something stupid? Later, then. Hello."],
    bookish:   ["Sorry to interrupt, I'm {full}. I'm making a list of everyone's houses and yours is the one I know least about.", "Halloran? {full}. I've a question about your family's charter, if you've a moment. Or later. Hello."],
    charming:  ["I couldn't let another day go by without knowing your name. Mine's {full}.", "Hello, stranger. {full}. I've heard so little about you, and I'd like to fix that."],
    brooding:  ["...They said I should talk to people. So. {full}.", "{first}. {house}. That's the introduction. I'm not good at this."],
    honest:    ["I'll be plain: I don't know who you are and I'd rather know. {full}.", "{full}. I'm introducing myself because it's better than wondering about you."],
    watchful:  ["You've walked past me four times today. {full}. Now we've met.", "I've been watching you since the gate. I watch everybody. {full}."],
  },
  react: {
    good: {
      proud:     ["At least one of you was raised properly.", "Manners, in this place. I may remember you."],
      cruel:     ["Ha. You might last after all.", "Good. I can't stand the grovelling ones."],
      kind:      ["«preSup»Oh, I like you. Truly. Find me at supper.", "«!preSup»Oh, I like you. Truly. Find me at breakfast.", "That's the nicest thing anyone's said to me since the gate."],
      cunning:   ["I think I like you. I don't say that often.", "You play this well. I'll keep that in mind."],
      cheerful:  ["Ha! Oh, we're going to get on, you and I.", "Finally, someone with a pulse."],
      timid:     ["Oh. Thank you. People don't usually… thank you.", "You're nice. I didn't think anyone here would be."],
      ambitious: ["Straight to it. I respect that.", "You'll be useful. I'll remember your name."],
      pious:     ["The gods saw that, and I'll remember it.", "Well met, then. Truly."],
      reckless:  ["Ha! Good answer. I like you already.", "Oh, you'll be fun."],
      bookish:   ["Efficient. I appreciate efficiency.", "Oh, that's a relief. Hello."],
      charming:  ["Oh, you're good. We'll get along splendidly.", "Now that's how you meet someone."],
      brooding:  ["...Hm. You'll do.", "Fine. You're not as tiring as the others."],
      honest:    ["Good. Say what you mean. Always.", "Plain speech. I can work with that."],
      watchful:  ["You think before you speak. Good.", "Hm. You'll do."],
    },
    ok: ["Hm. Well. Halloran, then.", "Right. Noted.", "So I see.", "Pleased to meet you, I suppose.", "So. Now we've met.", "I'll make up my mind about you later.", "Hm. We'll see.", "Fair enough."],
    bad: {
      proud:     ["Is that how they greet people in Halloran? No wonder you're poor.", "How very… provincial."],
      cruel:     ["Oh, you'll break easily. I can tell.", "Tiresome. Run along."],
      kind:      ["Oh. Right. Sorry I bothered you.", "You don't have to be like that. Nobody's watching."],
      cunning:   ["Mm. I'll remember that.", "That told me a great deal. Thank you."],
      cheerful:  ["Gods, you're grim. Smile, someone might kill you.", "Well, that's the wind out of me."],
      timid:     ["Sorry. Sorry, I'll go.", "Right. I'll— yes."],
      ambitious: ["Waste of my time.", "You won't make heir like that."],
      pious:     ["The Unseeing do not love the graceless.", "I'll pray for you, though not kindly."],
      reckless:  ["Boring. Wake me when you've got a spine.", "Is that it? Gods, the Hallorans really are running dry."],
      bookish:   ["I'll go back to my book, then.", "Was that meant as a greeting?"],
      charming:  ["Ah. One of those. Never mind.", "Hm. No, I don't think we'll be friends."],
      brooding:  ["...Leave me alone.", "No."],
      honest:    ["That was false and we both know it.", "Don't put on a show for me."],
      watchful:  ["Interesting. I'll be watching you.", "I shan't forget that."],
    },
  },

  // Meeting again: by how they feel about you
  hello: {
    hate:   ["You've got some nerve.", "Walk away, Halloran.", "Oh, it's you. Wonderful.", "Every time I think the day can't get worse.", "Say it and go.", "I can smell you from here, Halloran.", "Do you enjoy being hated? You must."],
    cold:   ["What.", "Halloran.", "Make it quick.", "I'm busy.", "«d2»If this is about yesterday, I don't care.", "Hm. You.", "Is there something you want?"],
    plain:  ["Halloran.", "Oh, hello.", "You again. Fine.", "Yes?", "Afternoon. Or whatever it is.", "Mm? Oh, Halloran.", "Still alive, then.", "What's the news?"],
    warm:   ["Halloran! Good.", "There you are.", "I was hoping you'd come by.", "Oh, it's you. Good, I need someone sane.", "Halloran! Sit, sit.", "Just the person.", "You look tired. Good, so am I."],
    close:  ["There you are. Stay a while.", "Halloran. I've got gossip for you.", "Good. I was getting bored of everyone else.", "I was about to come and find you.", "Don't go anywhere just yet.", "«!kin»There's my favourite Halloran. Don't tell your cousins.", "«kin»There's my favourite cousin. Don't tell the others.", "You're late. I've been talking to the walls."],
  },
  refuse: ["No. Go away.", "I've nothing to say to you, Halloran.", "Keep walking.", "Touch my sleeve again and lose the hand.", "Not a word out of you.", "Find someone else to bother.", "I'd rather talk to the statue.", "Go on. Shoo."],
  bye:    ["Off you go, then.", "Watch your back, Halloran.", "Until the next bell.", "«preSup»Don't die before supper.", "Mind the proctors.", "Go on, then.", "Same time tomorrow, if we live.", "Try not to do anything interesting without me."],

  // Asking about them. First and second answers each reveal one trait.
  self: {
    proud:     ["«!kin»My house held the river before yours had a name. I intend to make sure everyone remembers it.", "«kin»Our line held the river before the other houses had names. I intend to make sure everyone remembers it.", "I've never lost at anything, and people will hold it against me."],
    cruel:     ["My father keeps hounds. I've fed them by hand since I was six. One took the top off this finger.", "I like it here. At home you have to pretend you don't want to hurt anyone."],
    kind:      ["I came here to keep my brother from coming. He's too soft for this. So am I, probably.", "I keep sweets in my pocket for the younger ones. Don't tell anyone. They'll think I'm weak."],
    cunning:   ["Me? Nobody worth your notice, and I mean to keep it so.", "If I've a problem with someone, I tell the right person about it and wait. It usually works."],
    cheerful:  ["I think it's going to be a marvellous year, if I live through it.", "I laugh when I'm frightened. I've been laughing a lot since the gate."],
    timid:     ["I wasn't meant to come. My sister was. She… couldn't, in the end.", "I don't like crowds, and I don't like bells, and this place is nothing but crowds and bells."],
    ambitious: ["Five of us came from my house. One goes home as heir. I've already ranked the other four.", "I've a list of things I'll have by the end of the year. You're not on it so far."],
    pious:     ["I was meant for the temple until my brother died. They sent me here in his place.", "I pray to the Unseeing every night. It helps me sleep."],
    reckless:  ["I jumped off the bell tower on a dare at the summer fair. Broke both legs. Won the bet.", "I don't plan things. I never have. It drives my mother mad."],
    bookish:   ["«!kin»I've read every first-year's family history. Well, skimmed. Yours is short.", "«kin»I've read every first-year's family history. Well, skimmed. Ours is the shortest. I checked twice.", "The library has a sealed wing. I'm going to get in. I just need the right excuse."],
    charming:  ["I'm good at making friends. It's the only thing I am good at, so I work at it.", "Everyone here wants something. I just ask nicely."],
    brooding:  ["...My mother writes every week. Only ever to my sister.", "I don't sleep much. The dormitory walls are thin and I hear all of it."],
    honest:    ["I don't lie. I'd call it a virtue, but the truth is I'm bad at it.", "I'll tell you what I tell everyone: if you cross me, I'll say so to your face."],
    watchful:  ["I notice things. Who sits where, who leaves early. It passes the time.", "You scuffed your left boot on the carriage step. I can't help seeing that sort of thing."],
  },
  selfDone: ["I've told you enough about me for one day.", "Ask me again tomorrow. Maybe.", "That's all you're getting today, Halloran.", "You've had your share of me. Your turn some time.", "No more. A person needs a few secrets here.", "Another day. I'm not a book."],

  // Passing the time: they start, you answer
  smalltalk: [
    "«d2»They served something grey at supper. Someone said it was mutton. Someone else said it was {H:thornwick}.",
    "«d2»Did you hear the bell last night? Three times, after curfew. I asked a proctor and he walked off.",
    "«d2»My bed is under a window that doesn't close. I've started sleeping with my boots on.",
    "The proctors are everywhere until someone has you by the collar behind the kitchens. Then you can't find one.",
    "I keep counting the first-years. I keep getting {nliving-1}.",
    "My house sent me with a letter for the Provost. I haven't delivered it. I'm afraid of what's in it.",
    "«d3»Somebody has been leaving dead crows on the chapel steps, one a day, laid out in a row.",
    "Do you think they hang you properly here? Or do they let you dangle?",
    "I tried to write home. The courier laughed at me.",
    "«d2»Someone tried to stab me in the bath yesterday. I hadn't even washed my hair.",
    "There's a stair in the east cloister that goes up and stops at a wall. Who builds a stair to a wall?",
    "The Archivist knows all our names already, even those of us who've never spoken to him.",
    "«d2»I dreamed I was on the Tally Stone last night, and they'd spelled my name wrong.",
    "«d3»One of the proctors hums when he walks, the same tune every night. I've grown rather fond of him.",
    "«d3»I've been trying to work out how they choose who gets the cold bath. There's a pattern in it somewhere.",
    "«d2»Have you noticed nobody sits under the clock in the hall? I sat there the first day and a servant moved me.",
    "«d3»My mother sent a cake with a note: 'Don't share it.' I can't tell if she means it's good or it's poisoned.",
    "«d2»The crows know who feeds them. I've been feeding them. I'm building an army.",
    "There's a name carved in my desk, forty years old, from my own house. I wonder if they made heir.",
    "«d2 !dawn»I can't decide if the Provost is tired or bored. He yawned all through the roll this morning.", "I can't decide if the Provost is tired or bored. I've never once seen him blink.",
    "«d3»They ring the dawn bell four minutes early, every day. I've timed it against my father's watch.",
    "«d2»If you hear singing from the chapel at night, stay out. A boy in my dormitory went in and he hasn't slept since.",
  ],
  // small talk: what you actually say back, in the manner you chose (said to a remark of theirs,
  // whatever it was), and how they take that manner
  smallSay: {
    courteous: ["“You may be right.”", "“I'd noticed the same.”", "“That's fair.”", "“I hadn't thought of it like that.”"],
    charming:  ["“Tell me more, and make it worse.”", "“You should write that down. I'd read it.”", "“You tell it better than most.”", "“Say that louder. Let the proctors hear.”"],
    blunt:     ["“I think you're making too much of it.”", "“I don't see it, myself.”", "“I'd stop worrying about it.”", "“That's nonsense, and you know it.”"],
    cold:      ["You shrug.", "“And?”", "“I can't say it concerns me.”", "You look past {him} at the quad."],
  },
  smallReact: {
    courteous: {
      good: ["Good. I thought it was only me.", "You're easier to talk to than most of them.", "Thank you. Nobody else listens."],
      ok:   ["Mm. Perhaps.", "Well. We'll see.", "Hm."],
      bad:  ["That's all? Fine.", "You needn't humour me.", "Polite. How dull."],
    },
    charming: {
      good: ["Ha! Don't, they'll think we're plotting.", "Ha. You're wicked. Go on, then.", "Oh, I like you. Sit closer."],
      ok:   ["Ha. Maybe.", "Hm. Clever.", "Ha."],
      bad:  ["It wasn't a joke.", "Laugh, then. I'll stop telling you things.", "Not everything's funny, {you}."],
    },
    blunt: {
      good: ["Ha. Fair. Someone had to say it.", "Plain speaking. I've missed it.", "You're right, curse you."],
      ok:   ["Hm. You may be right.", "That's one way to see it.", "Mm. Maybe."],
      bad:  ["Nobody asked for your verdict.", "Well, that's me told.", "I'll keep my thoughts to myself, then."],
    },
    cold: {
      good: ["Ha. No, it hardly matters.", "Good. I can't bear people who fuss.", "No. Why should it."],
      ok:   ["Mm.", "Right.", "Suit yourself."],
      bad:  ["Charming. I'll not bother next time.", "Forget I spoke.", "Gods, you're hard work."],
    },
  },
  tired: ["I've had enough talk for today, Halloran.", "Not now. Tomorrow.", "Go and bother someone else for a bit.", "I've no more words in me today.", "Talk tomorrow. I'm spent.", "Later, Halloran. I mean it kindly.", "Not now. My head's full."],

  // Asking about the others
  gossip: {
    friend:     ["{o}? A friend. Probably my only one here. If anything happens to {them}, I'll know who to look at.", "{ofirst} and I came up the road together. {they} snores. Don't tell {them} I told you."],
    rival:      ["{o}. If {they} drops dead in the bath, I'll have been in the library. With witnesses.", "Ask me about anyone but {o}. Actually, no, ask me. {they}'s a snake."],
    sweetheart: ["{o}? I— no. Why would you ask about {them}? There's nothing to tell.", "Don't tell anyone, Halloran. Not a soul. {o} and I… it's nothing. Forget I said anything."],
    house:      ["The {ohouse}s? Watch them. All five of them.", "Never take a drink from a {ohouse}. Ask anyone who has.", "The {ohouse}s keep together. You'll never get one alone."],
    trait: {
      cruel:     "{o} drowned a cat on the way here. For practice, {they} said.",
      kind:      ["«d2»{o} gave away {their} supper to someone yesterday. Sweet of {them}, and foolish.", "{o} would give away {their} own supper to anyone who looked hungry. Sweet of {them}, and foolish."],
      cunning:   "Keep an eye on {o}. Whatever {they} tells you, {they} told three other people something else.",
      timid:     ["«d2»{o} jumps at every bell. Dropped a whole tray at supper yesterday.", "{o} jumps at every bell. Every single one."],
      ambitious: "{o} keeps a list of names, written down. I'd hate to be on it.",
      pious:     ["«d2»{o} prays to the statue every dawn. Kneels in the dew and everything.", "{o} stops to pray at the statue whenever {they} passes it. Kneels in the wet and everything."],
      reckless:  ["«d2»{o} climbed the chapel spire last night, drunk, for a dare. Nearly made it.", "{o} will climb anything if you dare {them} to. The chapel spire's next, I hear."],
      bookish:   ["«d3»{o} has been thrown out of the library twice already, the second time for climbing the shelves.", "{o} would sleep in the library if they let {them}."],
      charming:  "Half the year is in love with {o} already. It's embarrassing to watch.",
      brooding:  "{o} sits up all night by the window. Doesn't speak to anyone. It's very romantic, apparently.",
      honest:    "{o} can't lie. You can see it all over {their} face.",
      watchful:  ["«d2»{o} knows which room everyone sleeps in. Wrote them all down the first night.", "{o} already knows which room everyone sleeps in. Don't ask me how."],
      proud:     ["«d2»{o} made a servant re-polish {their} boots three times on the first night.", "{o} sends {their} boots back to be polished until {they} can see {their} face in them."],
      cheerful:  "{o} laughs at everything, the Tally Stone included.",
    },
    none: ["I don't gossip, Halloran. Not to you, anyway.", "Ask somebody who likes you."],
  },

  // Asking about the Academy
  rumours: [
    "There's a room under the chapel they don't put on the plans. You can hear it breathing at night, they say. It's the drains, most likely.",
    "The proctors count us every dawn. If the number's lower they don't ask why, they write down the new one.",
    "Last year a girl from {H:corvane} poisoned her whole table and walked out heir. They say she sends a gift to the kitchens every midwinter.",
    "The Provost was a first-year here once. His name's on the Tally Stone. Ask him about it, if you dare.",
    "If you swear at the statue at midnight and it hears you, you can do one thing, once, that the gods won't see. So the servants say.",
    "The library's sealed wing holds the old house records. Who killed who, which heirs were bought. Every house wants it burned.",
    "Don't drink from the well by the yard. A boy did last spring and they sent his boots home.",
    "The bell tower has thirty-nine steps. The masters say forty, but I've been up twice and it's thirty-nine.",
    "They say the gate doesn't open again till the end of the year, except for the cart.",
    "There's a duelling ring in the old cellars. The proctors call it ‘extra fencing practice’.",
    "Someone tries to climb the walls every year. They don't get far, and the crows get what's left.",
    "The {H:rook}s pay their debts in teeth. They keep them in a jar in their common room.",
  ],

  // Things said aloud as you pass
  bark: {
    proud:     ["Mind the robe.", "Do you know who I am?", "Hmph."],
    cruel:     ["Something die in here?", "Run along, little Halloran.", "Heh."],
    kind:      ["«eve»Evening!", "«!eve»Morning!", "Are you all right?", "Mind how you go."],
    cunning:   ["Interesting.", "Well, well.", "Hm."],
    cheerful:  ["Ha! Hello!", "Lovely day for a funeral.", "Hello again!"],
    timid:     ["Oh— sorry.", "Excuse me.", "...hello."],
    ambitious: ["Out of the way.", "Tick tock, Halloran.", "Busy."],
    pious:     ["They see.", "Gods keep you.", "Peace."],
    reckless:  ["Oi! Halloran!", "Race you!", "Boo!"],
    bookish:   ["Mm.", "Sorry, reading.", "Where was I…"],
    charming:  ["Hello, you.", "Looking well, Halloran.", "Missed me?"],
    brooding:  ["...", "Hm.", "Tch."],
    honest:    ["Halloran.", "You look tired.", "«eve»Evening."],
    watchful:  ["I see you.", "Mm.", "Halloran."],
  },
  barkUnmet: ["Who's that?", "The new Halloran.", "That's the fifth one, isn't it?", "Don't stare.", "Hm."],
  barkUnmetKin: ["That's the fifth of us.", "Our new cousin.", "So that's the last of us.", "Hm. Family."],
  // walked into
  // someone comes and sits by you
  sitBy: ["Mind if I sit?", "This one free?", "Shove up.", "Room for one more?", "Anyone sitting here? Good.", "May I?", "Move your elbow, Halloran.", "I'm sitting here. Don't argue.", "Is this taken? It is now.", "Budge up."],
  // at table: what's on your plate, and what the people beside you say about it
  meal: {
    dawn: [["Porridge, and salt", "Grey and hot, and gone before the bell"], ["Bread and dripping", "Yesterday's loaf. Today's dripping, you hope"],
      ["Oatcakes and small beer", "Small beer at dawn: the Academy's one mercy"], ["Eggs, of a sort", "Nobody asks what laid them"]],
    midday: [["Mutton stew", "More turnip than mutton"], ["Pease pottage", "Thick enough to stand a spoon in"],
      ["Bread, cheese, an apple", "The apple is the best thing you've eaten in days"], ["Eel pie", "You try not to think about the eel"]],
    dusk: [["Roast fowl, and gravy", "Someone's house paid for this. Not yours"], ["Barley broth and black bread", "It warms you through, at least"],
      ["Venison, for once", "The high table had the best of it. You have the rest"], ["Fish, on a fast day", "Grey fish, in grey sauce"]],
    talk: ["Pass the salt.", "Don't eat the green bits.", "Is that all you're having?", "They water the beer. I'd swear to it.",
      "«!dawn»Mutton again.", "Eat. You look half-starved.", "You'll want that, if you've Swordcraft today.", "Mind the gravy, it bites.",
      "I'd kill for a honey cake.", "«d2»Same as yesterday. Same as tomorrow."],
  },
  bump: ["Watch it.", "Mind yourself, Halloran.", "Do you mind?", "Excuse you.", "There's room enough to go round.", "Oi.", "Eyes up.", "Careful."],
  bumpFond: ["Steady.", "In a hurry?", "Hello to you too.", "Careful, you."],
  bumpHostile: ["Touch me again and see.", "Walk into me again, Halloran. Go on.", "Get off.", "Mind where you put yourself."],
  groupBark: ["—and then he just fell—", "—not here, someone's coming—", "—five of them, and only one goes home—", "—I heard she bribed the cook—", "—never at night, never alone—", "—did you see his face?—"],

  // The journal's words for how someone feels about you
  affinityWord(a) {
    return a <= -7 ? "Hates you" : a <= -4 ? "Dislikes you" : a <= -2 ? "Wary of you"
      : a <= 1 ? "Indifferent" : a <= 3 ? "Warming to you" : a <= 6 ? "Friendly" : "Close";
  },
  feel: {
    up:   ["{first} liked that.", "{first} will remember that."],
    down: ["{first} didn't like that.", "{first} will remember that."],
  },
};

// ============================================================
// Bonds (Phase 4): what you can say and do to people, and what they say back
// ============================================================
Object.assign(GW.lines, {
  // How each personality takes each kind of approach (−2 … +2)
  acts: {
    proud:     { flatter: 2, confide: 0, mock: -2, threaten: -2, flirt: 0 },
    cruel:     { flatter: 0, confide: -1, mock: 1, threaten: -1, flirt: 0 },
    kind:      { flatter: 0, confide: 2, mock: -2, threaten: -2, flirt: 1 },
    cunning:   { flatter: -1, confide: 1, mock: 0, threaten: -1, flirt: 0 },
    cheerful:  { flatter: 1, confide: 1, mock: 0, threaten: -2, flirt: 2 },
    timid:     { flatter: 1, confide: 1, mock: -2, threaten: -2, flirt: -1 },
    ambitious: { flatter: 1, confide: 0, mock: -1, threaten: -1, flirt: 0 },
    pious:     { flatter: -1, confide: 2, mock: -2, threaten: -1, flirt: -2 },
    reckless:  { flatter: 0, confide: 0, mock: 1, threaten: 0, flirt: 2 },
    bookish:   { flatter: 0, confide: 1, mock: -1, threaten: -1, flirt: -1 },
    charming:  { flatter: 1, confide: 0, mock: 0, threaten: -1, flirt: 2 },
    brooding:  { flatter: -2, confide: 2, mock: 0, threaten: 0, flirt: 0 },
    honest:    { flatter: -2, confide: 2, mock: -1, threaten: -1, flirt: 0 },
    watchful:  { flatter: -1, confide: 1, mock: -1, threaten: 0, flirt: -1 },
  },
  // ...and each kind of gift
  gifts: {
    cake: { name: "a honey cake", say: "You hold out the honey cake from the hall, wrapped in a napkin. “Saved you one.”",
      likes: { cheerful: 2, kind: 1, reckless: 1, timid: 1, proud: -1, cruel: -1 } },
    book: { name: "a library book", say: "You hand over the book from the library. “I thought of you when I saw it.”",
      likes: { bookish: 3, watchful: 1, pious: 1, cunning: 1, brooding: 1, reckless: -1, cheerful: -1 } },
  },
  you: {
    flatter: ["«amWith»“You handled the master better than anyone this morning. The whole row was watching.”", "“If I had to bet on one heir in this year, it would be you.”", "«!kin»“Your house is lucky to have sent you.”", "«kin»“The family's lucky to have sent you.”"],
    confide: ["“The truth? House Halloran is nearly broke. My father sold the horses to send me here.”", "“My father gave me a knife at the gate. ‘For the year,’ he said. I haven't decided what he meant.”", "“I don't sleep. I lie there and count the doors between mine and the stairs.”"],
    // to your own family: they know the house is broke, so you tell them what it's cost
    confideKin: ["“Father sold the horses to send me here. He thinks none of us noticed. Mother cried in the stables.”", "“My father gave me a knife at the gate. ‘For the year,’ he said. I haven't decided what he meant.”", "“I don't sleep. I lie there and count the doors between mine and the stairs.”"],
    mock: ["«!kin»“Did your house pay extra for that face, or was it a gift?”", "«kin»“Did the family pay extra for that face, or was it a gift?”", "“Careful. If you think any harder, the proctors will smell smoke.”", "“I've met cleverer horses. Kinder ones too.”"],
    threaten: ["You step in close so nobody else can hear. “Cross me and nobody will ever find out what happened to you.”", "“The stairs here are steep, and people fall. Think about that.”", "You say nothing. You smile at {him} until {he} looks away."],
    flirt: ["“You know you're the only interesting thing in this whole cursed place?”", "«preSup»You hold {his} eye longer than is polite. “Sit with me at supper.”", "«!preSup»You hold {his} eye longer than is polite. “Sit with me at breakfast.”", "“If I'm going to die this year, I'd like it to be after you've smiled at me properly.”"],
  },
  // How they take it
  take: {
    flatter: {
      good: ["«!kin»Well. You've better taste than your house suggests.", "«kin»Well. You've better taste than the rest of the family.", "Ha. Go on, then. Say it again.", "That's… kind. Thank you, Halloran."],
      ok: ["Mm. Perhaps.", "Everyone says that. But thank you.", "You want something. Well, I'll pretend you don't."],
      bad: ["Save it, Halloran. I can smell it from here.", "Flattery. How very Aurel of you.", "Don't. It doesn't suit you."],
    },
    confide: {
      good: ["…Thank you for telling me. I shan't repeat it.", "I'll keep that. Here's one back, then: I'm frightened too.", "That took nerve. I won't forget it."],
      ok: ["I see. Well. It's safe with me.", "Hm. That's more than I needed, but all right.", "Why are you telling me this?"],
      bad: ["How very interesting.", "Careful who you tell things to here, Halloran.", "I'll remember that."],
    },
    gift: {
      good: ["For me? Oh— thank you. I'll keep it close.", "«?knew»You remembered! I only said it the once.", "Oh. Thank you, Halloran. That was good of you."],
      ok: ["Thank you, Halloran.", "That's thoughtful.", "Hm. Thank you."],
      bad: ["Is that meant to be a gift?", "Keep it. I don't take things from Hallorans.", "You'll have to do better than that."],
    },
    mock: {
      laugh: ["Ha! Oh, you're vicious. I like it.", "Ha. That's fair, I suppose.", "Oh, go on, that's good."],
      hurt: ["…Right.", "Why would you say that?", "You'll be sorry for that, Halloran."],
      fury: ["Say that again. I dare you.", "You'll regret that. Ask anyone who's tried.", "«!kin»My house will hear of this.", "«kin»The family will hear of this. Every word."],
    },
    threaten: {
      cowed: ["I— all right. All right.", "I didn't mean anything by it, Halloran.", "…Understood."],
      defy: ["Is that meant to frighten me? Try harder.", "Ha! You? Go and practise on the dummies.", "Brave, for a Halloran. Stupid, but brave."],
    },
    flirt: {
      good: ["…You're trouble, Halloran. Ask me again tomorrow.", "Oh, are you? Well. Sit by me, then.", "Stop it. Someone will see."],
      ok: ["Ha. You've practised that.", "You're bold, I'll give you that.", "Mm. We'll see."],
      bad: ["Not a chance.", "Is that how they court in Halloran? No wonder you're poor.", "Please don't."],
      none: ["You're sweet, Halloran, but no. I don't think of you that way.", "I'm flattered, Halloran, but no."],
      spoken: ["I'm— spoken for. Don't ask who.", "Don't. There's someone. I can't say who."],
    },
  },
  // Asking a favour
  favour: {
    ask: {
      vouch: "“If the proctors ever catch me out after curfew, would you say I was with you?”",
      cover: "“If I'm not at the next lesson, would you answer my name at roll call?”",
      watch: "“I need to be out tonight after the bell. Would you keep watch for proctors?”",
    },
    yes: ["For you? Of course.", "Consider it done.", "You'd do the same for me. Wouldn't you?"],
    yesFear: ["…Yes. Fine. Whatever you want.", "I'll do it. Just— don't look at me like that.", "All right. All right."],
    no: ["No. Ask someone who owes you.", "Why would I stick my neck out for you?", "Not a chance, Halloran."],
    later: ["I've done enough for you lately, Halloran.", "Ask me again in a few days."],
  },
  memFavour: { vouch: "Vouched for you to the proctors.", cover: "Answered your name at roll call.", watch: "Kept watch for you after curfew." },
  memLetDown: { vouch: "Promised to vouch for you. Didn't.", cover: "Promised to cover for you. Didn't.", watch: "Promised to keep watch. Never came." },
  noteLetDown: "Let you down on day {day}.",
  noteJealous: "Knows you flirted with {o}. Did not like it.",

  // When students come up to you
  opener: {
    taunt: [
      "Look, it's the fifth Halloran. Did your house sell the horses to pay for that robe?",
      "Halloran! Still alive? The book's running against you, you know.",
      "Is it true the Hallorans eat off tin plates now? I'd heard it was pewter, but times are hard.",
      "Out of my way, Halloran. Or don't. I'd enjoy that more.",
      "Somebody said you cried in the bath. I said that couldn't be true. Hallorans can't afford baths.",
    ],
    invite: [
      "Halloran! Come and sit with us. We were just saying how dull it is without you.",
      "There you are. I kept you a seat. Sit down before someone takes it.",
      "Halloran. Walk with me a minute? I want to tell you something.",
    ],
    court: [
      "Halloran. I was… I was hoping I'd run into you.",
      "You again. I keep finding you, and I may as well admit I've been looking.",
      "«preSup»Sit with me at supper tonight? Unless you've had a better offer.", "«!preSup»Sit with me at breakfast? Unless you've had a better offer.",
    ],
    appease: [
      "Halloran. I— I brought you something. No hard feelings? About before?",
      "Halloran. I've been meaning to say: whatever I said, I didn't mean it.",
    ],
  },
  answer: {   // how you answer a taunt
    laugh: { label: "Laugh it off", say: "You laugh, properly, as if it's the best thing you've heard all week." },
    wit:   { label: "Insult {him} back", say: "“At least my house paid for my place. Who paid for yours?”" },
    menace:{ label: "Step in close and stare {him} down", say: "You step in close, until {he} has to look up to meet your eye, and you say nothing." },
    walk:  { label: "Walk away", say: "You let it go, and walk on." },
  },
  answerTake: {
    laughWin: ["…Well. Fine.", "Hm. Thick skin, for a Halloran.", "Laugh all you like."],
    laughLose: ["See? Even you know it's true.", "Laughing doesn't make it less true.", "Ha. Pathetic."],
    witWin: ["…That's— that's not— shut up, Halloran.", "Very funny. Very funny.", "You'll pay for that."],
    witLose: ["Is that the best your house could teach you?", "Ha. Try again in a year. If you're here.", "Was that meant to sting?"],
    menaceWin: ["I— it was a joke, Halloran. A joke.", "All right. All right. Steady.", "…Fine. I'm going."],
    menaceLose: ["Ha! Is that it?", "Go on, then. Do something.", "You're shaking, Halloran."],
    walk: ["Run along, then.", "That's right. Walk away.", "Ha."],
  },
  invited: ["It's good to have someone to sit with. Here, take this; I took two from the hall.", "I heard something you'll want to know.", "Nothing. I just wanted the company."],

  // When someone has heard about something you did
  heard: {
    mock: { up: ["I heard what you said to {o}. Vicious, and well deserved.", "Word is you took {o} apart in front of everyone. Good."], down: ["I heard what you said to {o}. That was low, Halloran.", "«!kin»Picking on {o}? Is that what passes for wit in your house?", "«kin»Picking on {o}? Is that what passes for wit in the family now?"], close: ["{o} is my friend. You'll keep {their} name out of your mouth.", "I heard what you said to {o}. Say it to me, if you're so brave."] },
    threaten: { up: ["They say you put the fear into {o}. About time someone did.", "I heard about you and {o}. Remind me never to annoy you."], down: ["You threatened {o}? You're no better than the rest of them.", "«!kin»Threatening {o}. Charming. Is that how Hallorans make friends?", "«kin»Threatening {o}. Charming. Is that how we make friends now?"], close: ["Stay away from {o}, Halloran. I mean it.", "Touch {o} and you'll answer to me."] },
    gift: { up: ["I heard you were kind to {o}. There's little enough of that here.", "{o} told me what you did. Thank you."], down: ["Buying friends, Halloran? {o} of all people."] },
    flirt: { down: ["I know what you said to {o}. Don't say it again.", "Stay away from {o}. You don't know what you're walking into."] },
    secret: { down: ["Is it true what they're saying? About your house's money?", "Is it true your father gave you a knife at the gate? What's it for, Halloran?", "I hear you don't sleep. Counting the doors, is it? How many are there?"] },
    stoodUp: { up: ["I heard you faced down {o}. Nicely done.", "Everyone's talking about you and {o}, and most of them are on your side."], down: ["You made {o} look a fool. {they} won't forget it."] },
    humbled: { down: ["I heard {o} had a go at you, and you just took it.", "You let {o} talk to you like that? Really?"] },
    duelWon: { up: ["I heard you put {o} down in the ring. Three touches!", "Everyone's talking about you and {o} in the ring."], down: ["You humiliated {o} in front of everyone. Was that necessary?"], close: ["You think beating {o} in the ring makes you something? Try me."] },
    duelLost: { up: ["{o} beat you in the ring, I hear. Still, you turned up, which most wouldn't."], down: ["{o} put you on the flagstones in front of the whole year, they say."] },
    accused: { up: ["You named {o} at the inquest. Good. I'd have done the same."], down: ["You pointed at {o} in front of the Provost. Do you know what they do to people?"], close: ["You named {o}. {o}! I will never forgive you for that."] },
    lovers: { up: ["You and {o}? Finally. Half the year had money on it.", "I saw you with {o}. Don't look like that, I think it's lovely."], down: ["You and {o}. I might have known it would be {o}.", "Walking out with {o}, I hear. I hope you know what you're doing."], close: ["{o} is my friend. If you hurt {them}, Halloran, I'll know."] },
    exposed: { up: ["You told everyone about {o}. That was cold, Halloran, though I see it worked.", "Somebody had to say it about {o}. I'm glad it was you."], down: ["You told the whole year about {o}. Who does that?", "What you did to {o}. I won't be telling you anything, Halloran."], close: ["You ruined {o}. {o}! Get away from me."] },
    betrayed: { up: ["I heard you cut {o} loose. Sensible. I wouldn't swear to anyone here either."], down: ["You broke your oath to {o}. I'll remember that, if I'm ever tempted to swear one with you."], close: ["You swore to {o} and then you broke it. Don't ever speak to me again."] },
    thief: { up: ["I heard you got into {o}'s things. Find anything?", "They say you had a hand in {o}'s pocket. You'll have to show me how."], down: ["You went through {o}'s things. Keep away from my door.", "A thief, Halloran? {o} told everyone."] },
    killer: { up: ["They couldn't prove it. I don't need them to. {o} had it coming.", "I know what they say you did to {o}. I'm not sorry."], down: ["They let you walk out of that hall. I know what you did to {o}.", "Don't talk to me about {o}. Everyone knows, Halloran."] },
    informed: { up: ["You turned {o} in. Good. Somebody had to.", "You went to the proctors about {o}. That took nerve."], down: ["You sold {o} to the proctors. Remind me never to tell you anything.", "An informer. I didn't have you down as one, Halloran."], close: ["You gave {o} to the proctors. If {o:he} hangs, it's on you. I hope you can't sleep."] },
    reported: { up: ["You turned {o} in to the proctors. Good. Somebody had to.", "You went to the proctors about {o}. That took nerve."], down: ["You sold {o} to the proctors for a few merit. Remind me never to tell you anything.", "An informer. I didn't have you down as one, Halloran."], close: ["You went to the proctors about {o}. {o}! For merit. I hope it was worth it."] },
    rescued: { up: ["I heard you pulled {o} out of a fight. That was decent of you.", "{ofirst} says you stepped in for {them}. Not many here would."], down: ["You stuck your nose into {o}'s business, I hear. It won't be thanked."] },
    favour: { up: ["{o} stuck {their} neck out for you, I hear. Look after {them}.", "{ofirst} speaks well of you. That counts for something here."] },
  },

  // The news at breakfast
  news: {
    couple: ["{a} and {b} have started walking out together.", "{a} and {b} were seen holding hands by the lake after dark.", "{a} has eyes for nobody but {b} now, and doesn't trouble to hide it."],
    scene: ["{a} went for {b} in the hall. It nearly came to blows.", "{a} humiliated {b} in the hall, in front of everyone.", "{a} tipped a jug of wine over {b}, and the whole hall laughed."],
    friends: ["{a} and {b} are suddenly inseparable.", "{a} and {b} have become thick as thieves.", "{a} has taken up with {b}. They're never apart now."],
    fallOut: ["{a} and {b} have fallen out, though over what nobody seems to know.", "{a} and {b} aren't speaking any more.", "{a} and {b} had words, and it hasn't mended."],
    rivals: ["{a} and {b} are at each other's throats.", "There's bad blood between {a} and {b} now.", "{a} has been saying ugly things about {b} to anyone who'll listen."],
    truce: ["{a} and {b} seem to have buried the hatchet for the time being.", "{a} and {b} were seen sharing a table without a cross word."],
    lovers: ["{a} was seen crying in the cloister. {b} walked straight past.", "Whatever was going on between {a} and {b}, it isn't any more."],
  },
  barkFeel: {
    fond: ["Halloran!", "There you are.", "Sit with us later?", "Save me a seat."],
    hostile: ["Look who it is.", "Keep walking, Halloran.", "Tch.", "Smell that? Halloran."],
    afraid: ["…", "Halloran.", "Sorry— sorry.", "I didn't see you there."],
    drawn: ["Oh— hello.", "Halloran.", "«preSup»Supper tonight?", "There you are."],
  },
  helloAfraid: ["W-what is it, Halloran?", "Halloran. What do you need?", "I haven't said anything to anyone. I swear.", "Whatever it is, yes.", "I— hello. I was just going.", "Please. Not here."],
  noteLeaked: "Told others what you confided in {him}.",
  // the same lines from one of your own house
  kin: {
    "Is that how they greet people in Halloran? No wonder you're poor.": "And you call yourself a Halloran. Gods help the family.",
    "Is that how they court in Halloran? No wonder you're poor.": "Is that how you court? No wonder the family's dying out.",
    "Keep it. I don't take things from Hallorans.": "Keep it. I don't need charity from my own house.",
    "Gods, you're grim. Smile, someone might kill you.": "Gods, you're grim. Smile, cousin, one of us might kill you.",
    "Is that it? Gods, the Hallorans really are running dry.": "Is that it? Gods, the family really is running dry.",
    "Ah. A Halloran. I'd heard there'd be one more of you this year. {full}.": "Ah. The fifth of us. I'd heard there'd be one more this year. {full}, as if you didn't know.",
    "{full}. And you're the new Halloran. Your cousins look worried. I like that.": "{full}. Your cousin, for my sins. The others look worried about you. I like that.",
    "So you're the Halloran. {full}. I like to meet the competition early.": "So you're the fifth of us. {full}. Only one Halloran goes home heir, cousin. I like to meet the competition early.",
    "Is it true the Hallorans eat off tin plates now? I'd heard it was pewter, but times are hard.": "Mother writes that you were always the weak one. She's usually right.",
    "Somebody said you cried in the bath. I said that couldn't be true. Hallorans can't afford baths.": "Only one of us goes home heir, cousin. It won't be you.",
    "Look, it's the fifth Halloran. Did your house sell the horses to pay for that robe?": "Look, it's the fifth of us. Did they sell the last horse to pay for that robe?",
    "Brave, for a Halloran. Stupid, but brave.": "Brave, cousin. Stupid, but brave.",
    "Is it true what they're saying? About your house's money?": "Is it true what they're saying about the family's money? Who've you been telling?",
  },
  newsLeak: ["Word is going round that House Halloran is nearly broke. Someone Halloran trusted has been talking.", "They're saying Halloran was given a knife at the gate, ‘for the year’. Someone has been repeating confidences.", "They're saying Halloran lies awake counting the doors. Someone has been repeating confidences."],
});

// ---------- Phase 5: blood ----------
GW.lines.blood = {
  // what people cry out when they see a killing
  react: {
    flee: ["No— no, no!", "Murder! MURDER!", "Proctors! Proctors!", "Get away from me!", "Help! Someone—", "Gods, gods, gods…", "Run!"],
    freeze: ["…", "Gods.", "What did you— what did you do?", "Is that… is that blood?", "{h}… you killed {v:him}.", "No…"],
    stare: ["Well.", "…", "Hm.", "So that's what you are.", "Neatly done.", "I didn't see a thing. Remember that I said so."],
  },
  // the knife
  drawKnife: "Your hand finds the knife your father gave you.",
  watchNone: "No one is watching.",
  watchSome: "{n} could see you.",
  watchStaff: "A master is close enough to see.",
  attackHow: "Close in, quick and quiet. Tap while the mark is in the gold, three times, before you miss three.",
  killed: [
    "It's quicker than you thought it would be, and much louder. Then {v} stops moving.",
    "{v} makes one small surprised sound, as if you'd said something rude, and goes down.",
    "Afterwards your hands won't stop shaking. You have to sit down on the ground next to {v}.",
  ],
  unseen: "Nobody saw, as far as you can tell.",
  bedAsleep: ["{v} doesn't wake. One hand comes up off the blanket, and goes down again.", "{v} is asleep on {v:his} side, facing the wall. It's quick. The breathing stops, and the room is very quiet."],
  bedFought: "{v} wakes and gets a hand to your wrist, and for a long moment you're both on the bed, the blanket round your legs. Then it's over.",
  bedHeard: "There was noise. A door down the corridor opened and closed again. Someone heard something.",
  bedAfter: "You pull the blanket up over {v}. {v:He} won't be missed until breakfast. You lock the door behind you.",
  bedBotched: "{v} wakes with your hand on {v:his} throat, throws you off and is out of the door shouting before you're on your feet.",
  wereSeen: "{n} saw it. By the next bell {n:he}'ll have made up {n:his} mind: the proctors, or silence. Those who love you might even lie for you; those who fear you might keep quiet.",
  staffSaw: "A lantern at the edge of your eye, and a mask turned your way. The proctor comes on at a walk.",
  bloodHint: "There's blood on your sleeves. Anyone who comes close will see it. There's a basin in your room.",
  botched: "{v} is stronger than you thought. A shove, a tearing sleeve, and {v} is away across the flagstones, holding an arm that's bleeding through the cloth.",
  botchedQuiet: "{v} doesn't shout. {v:He} looks back once, white in the face, and keeps running. {v:He}'s too frightened of you to tell anyone.",
  botchedLoud: "{v} is shouting before {v:he}'s out of sight. You have until the next bell, at most.",
  // accidents
  fallHow: "Wait for the moment {his} weight is on the edge. Tap while the mark is in the gold, three times, before you miss three.",
  fell: [
    "A hand between the shoulders, a misstep in the dark, and {v} goes down the Great Hall steps all the way to the bottom, and doesn't get up.",
    "{v} turns to say something, and you push. {v} goes all the way down the steps.",
  ],
  fellUnseen: "Nobody saw. There's no blood on you, and no knife. Anyone can fall in the dark.",
  fallBotched: "{v} catches the rail, and your wrist, and the two of you hang there on the edge. Then {v} wrenches free and runs, white, back towards the lights.",
  ringTouch: "{s} lowers {s:his} blade, and you lunge anyway.",
  ringPreview: "One touch after the bout is over, made to look like a slip. You'll get a single exchange to make it look right: your Blade {me} against {s}'s {them}, so the timing will be {word}. Miss it, and the Master-at-Arms sees exactly what you did, and you're taken before the tribunal at once. Get it right and there is still an inquest, straight away, and he will tell it what he thinks he saw.",
  ringHow: "One exchange, made to look like a slip. Tap while the mark is in the gold, three times, before you miss three.",
  ringNext: "The proctors are already crossing the quad. The inquest will sit before the body is cold.",
  ringTalk: "Before then, you could talk to {w}.",
  noteSwore: "Swears {v}'s death in the ring was a slip.",
  noteUnsure: "Saw {v} die in the ring. Not sure it was a slip.",
  noteMeant: "Saw {v} die in the ring. Says you meant it.",
  ringClean: "It looks like plain bad luck: a slip, a lunge a heartbeat too late, a blunted point through a gap it shouldn't have found. {s} is dead before the Master-at-Arms reaches the ring. Nobody in the crowd speaks, and most of them believe it.",
  ringSeen: "Everyone saw. {s} had already lowered {s:his} blade, and you didn't stop. The crowd goes silent, and the Master-at-Arms steps over the body towards you.",
  stepsAsk: "“Walk with me a moment. You can see the whole sky from the top of the hall steps.”",
  stepsYes: ["All right. A moment.", "Why not.", "If you like."],
  stepsNo: ["With you? In the dark? No.", "I'm not going anywhere with you, Halloran."],
  stepsTop: "At the top of the steps, the quad is a well of shadow below you. {He} leans out to look.",
  stepsStars: "You look at the stars together for a while, and neither of you says much.",
  ruledAccident: "The death of {v} has been ruled an accident.",
  // poison
  herbals: ["Poisons & Remedies: three shelves, mostly remedies, and a great many marginal notes in a great many hands. Someone has pressed a sprig of nightshade in the index for convenience."],
  brewLore: "The receipts are beyond you. More hours with the histories first. (Lore 16)",
  brewSoon: "Proctor Vane is watching this shelf now. Better leave it a few days.",
  brewHave: "You already have a vial. One is plenty.",
  brewed: "An hour with a borrowed mortar in the back of the stacks, and you have a vial of something clear that smells of almonds and honey. In a cake, nobody would know.",
  refuseFood: ["From you? I'll pass, thank you.", "I'm not eating anything you've touched.", "Nice try, Halloran."],
  // bodies, blood
  bodyLook: "{v}. The eyes are open. Someone will come by soon.",
  hidden: "You drag {v} {where}. It takes longer than you'd think, and you're filthy by the end of it.",
  takeKnife: "You unwrap your father's knife from the old pennant and slide it up your sleeve. It lies cold along your forearm.",
  stowKnife: "You wrap the knife in the pennant again and bury it under the shirts.",
  stowKnifeBloody: "You wrap the knife, still sticky, in the pennant again. Anyone who searched the trunk would find it like this.",
  knifeGone: "Three shirts, a cloak, the good boots, your mother's letter. The pennant at the bottom is empty now.",
  washClean: "Cold water, a sliver of grey soap. You're as clean as you get here.",
  washed: "You scrub until the water in the basin is pink, then until it's clear again. The knife too. Your hands smell of soap and iron.",
  plantAsk: "You count doors in the dark. Whose?",
  planted: "You slide the knife, still wrapped in the Halloran pennant's torn-off corner, into the gap under {s}'s door, and walk away without hurrying.",
  scream: "A scream",
  screamBy: "has found something.",
  stares: "stares at your sleeve",
  staresSub: "They've seen the blood.",
  staffStares: "A mask turns your way",
  caughtKnife: "They find the knife up your sleeve and take it back to your trunk. −3 merit.",
  caughtBloodyKnife: "They find the knife up your sleeve and turn it over under the lantern. −6 merit, and a note made in a second book.",
  noteSawSilent: "Saw what you did. Has said nothing.",
  status: { blood: "Blood on your sleeves", knife: "A bloody knife up your sleeve", heat: "The proctors are asking about you", hunted: "Someone means you harm",
    told: "{w} has talked to the proctors: an inquest is coming", ring: "An inquest into {v}'s death in the ring", inquest: "{v} has been found: an inquest is coming" },
  // a witness makes up their mind, at the next bell
  toldToast: ["{w} has gone to the proctors", "The Provost will call an inquest. Talk to {wfirst} before then, if you dare."],
  toldNews: "{w} was seen going into the proctors' lodge, and came out pale.",
  noteLied: "Saw what you did. Will lie for you.",
  noteHedged: "Saw what you did. Told the proctors, but wasn't sure.",
  // asking a witness to take it back
  recant: {
    plead: "Ask {him} to take back what {he} told the proctors",
    threaten: "Frighten {him} into taking it back",
    pleaSay: "“What you told the proctors. You were mistaken. It was dark, it was quick, you couldn't be sure. Could you?”",
    threatSay: "You lean in close, so nobody else hears. “Go back to the lodge. Tell them you were wrong. Or I'll make sure you're right about me.”",
    yes: ["...Fine. I'll tell them I was wrong. Don't make me regret it.", "I'll go back. I'll say I can't be sure. It's half true, anyway.", "All right. But you owe me now, Halloran, and I'll collect."],
    scared: ["I— yes. Yes. I'll tell them. Just— yes.", "I didn't see anything. I never saw anything.", "I'll go now. Please."],
    no: ["No. I know what I saw.", "Ask someone else to lie for you.", "I'm sorry, Halloran. I can't lie about a thing like this."],
    defy: ["Threaten me again. Go on. I'll tell them that too.", "Is that what you said to them, before? I'm going straight to the lodge.", "You don't frighten me, Halloran. You disgust me."],
  },
  // what each witness says before the Provost, in person
  testify: {
    tell: ["I saw it. Halloran and {v}, in {place}. I saw the blade go in.", "It was Halloran. I was there. I'll swear to it.", "I saw Halloran do it. I haven't slept since."],
    hedge: ["I... I think it was Halloran. It was quick. I couldn't swear to it.", "Someone in a Halloran cloak, near {v}. I never properly saw a face.", "I told the proctors what I thought I saw. Now I'm less sure."],
    spite: ["I saw Halloran kill {v}, and I'll tell you more: {me:he}'d been following {v} for days.", "Halloran did it, and enjoyed it. I saw the look on {me:his} face.", "It was Halloran. Ask anyone in the year what Halloran is like."],
    lie: ["Halloran was with me the whole hour. I'd swear it on my house.", "Halloran? No. We were together, nowhere near {place}.", "Whoever told you that is mistaken. Halloran was with me."],
    lieBad: ["H-Halloran was with me. The whole time. I think.", "We were together. In the— in the library. Or the cloister."],
    recanted: ["I was wrong. I'm sorry. I didn't see what I said I saw.", "I've thought about it. I couldn't be sure. I take it back."],
  },
  testifyRing: {
    tell: ["{v} had lowered {v:his} blade and Halloran didn't stop. I was watching.", "That was no slip. I was at the rail. Halloran meant it.", "I've watched a hundred bouts. You don't slip like that."],
    hedge: ["It was quick. It might have been a slip. I don't know.", "I thought... I thought Halloran saw the blade was down. I couldn't swear to it.", "Halloran's point went in where it shouldn't. Whether {me:he} meant it, I can't say."],
    spite: ["Halloran meant it, and {me:he}'d been waiting for the chance. Ask anyone.", "That was no slip. I saw Halloran smile.", "Everyone knows what Halloran is. Now {v} does too."],
    lie: ["It was a slip. {v} lunged into it, and nobody's to blame.", "Halloran went white. You don't fake that. It was an accident.", "These things happen in the ring. I've seen it before."],
    lieBad: ["It was a— a slip. I think. Yes.", "An accident. It must have been."],
    recanted: ["I was wrong. It could have been a slip.", "I've thought about it. I can't say Halloran meant it."],
  },
  witnessesCalled: "The Provost calls the witnesses forward, one at a time.",

  // what the others get up to on their own account
  conductNews: {
    caught: ["{s} was caught out of bounds after curfew. Eight merit, gone before breakfast.", "A proctor brought {s} in by the collar last night. −8 on the board.", "{s} was found where students aren't meant to be, and has lost merit for it."],
    prize: ["{s} was commended before the whole class today. Six merit, and unbearable about it.", "A master read {s}'s work aloud as an example. +6 on the board.", "{s} took the day's prize, and the merit that goes with it."],
  },
  // news
  foundNews: {
    knife: "{v} was found dead in {place}. Stabbed.",
    hidden: "{v} was found hidden in {place}, days dead.",
    poison: "{v} didn't wake up this morning. They're saying it was poison.",
    poisonLate: "{v} was found dead in {place}. They're saying it was poison.",
    fall: "{v} was found at the foot of the Great Hall steps, neck broken.",
    ring: "{v} died in the ring, though the blades were blunted.",
  },
  hangedNews: "{s} was hanged at dawn for the death of {v}.",
  duelNews: ["{a} beat {b} in the ring, three touches to none.", "{a} put {b} on the flagstones in the ring.", "{a} and {b} fought in the ring. {a} won, and made sure everyone saw."],
  // the proctors' slate (Halloran first, then others)
  ev: {
    bedPicks: "The lock on the victim's door has fresh scratches round it. Someone picked it.",
    bedKey: "The door was locked when the body was found. Whoever did it had a key, or {v} let them in.",
    bedLover: "The door was locked, and {v} had given a key to only one person.",
    bedNoise: "The students on that corridor heard a struggle in the night.",
    witness: "{w} says {w:he} saw you kill {v}.",
    lured: "{w} saw {v} walk off alone with you, alive. Nobody saw {v} alive after.",
    luredUnseen: "Nobody saw {v} leave with anyone.",
    hedge: "{w} thinks {w:he} saw you near {v}, but won't swear to it.",
    spite: "{w} says you'd been following {v} for days.",
    recanted: "{w} went to the proctors, then took it back.",
    threatened: "{w} says you threatened {w:him} to keep quiet.",
    lie: "{w} swears you were with {w:him}, nowhere near {v}.",
    lieFailed: "{w} swore you were with {w:him}. Nobody believed it.",
    staff: "A proctor saw you with {v}'s blood on your hands.",
    attempt: "{v} said you'd tried to kill {v:him}, before {v:he} died.",
    there: "You were seen about {place} at the time.",
    out: "You were out of your room after curfew that night.",
    lesson: "You were in a lesson when it happened, in front of a master.",
    cakeSeen: "{n} saw you give {v} a honey cake.",
    cake: "{v} had eaten a honey cake. Someone remembers you buying them.",
    motive: "There was bad blood between you and {v}.",
    bloodStaff: "A proctor noticed blood on your sleeves.",
    blood: "{w}{n} noticed blood on your sleeves.",
    knife: "A bloody knife was found in your trunk.",
    alibi: "{f} swears you were together.",
    noAlibi: "You claimed to be with {f}. {f} says otherwise.",
    alibiAgain: "{f} swears you were together. The masks have heard you were with someone before, at another inquest. It counts for less.",
    alibiSame: "{f} swears for you again. The same friend, the same story, a second death. One of the masks writes it down slowly.",
    pointed: "Someone has been pointing at you.",
    name: "You have a name for this kind of thing.",
    npcRival: "Known rivals of {v}.",
    npcBad: "Had bad blood with {v}.",
    npcTemper: "A known temper.",
    npcThere: "Was about {place} at the time.",
    npcLesson: "Was in a lesson at the time.",
    npcGuilty: "Can't account for the hour. Sweats when asked.",
    npcSeen: "{w} saw {him} do it.",
    planted: "A knife was found under {his} door.",
    youPointed: "Halloran named {him}.",
    fallAccident: "It could have been a fall. Those steps are treacherous in the dark.",
    ringAccident: "It could have been a slip. These things happen in the ring.",
    ringMasterMild: "The Master-at-Arms says he has seen worse slips from better fencers.",
    ringMaster: "The Master-at-Arms says the bout was over when your blade moved.",
    ringMasterSure: "The Master-at-Arms says he has taught the lunge for thirty years and knows one when he sees it.",
    ringMeant: "{w} says you meant it.",
    ringUnsure: "{w} isn't sure it was a slip.",
    ringSwears: "{w} swears it was a slip.",
    ring: "It was your blade.",
    feast: "Someone saw you near the high table's cups at the feast.",
    betrayed: "{s} has told the proctors everything you told {s:him}.",
    faltered: "You couldn't get through a eulogy for {v}, and it was remarked on.",
    staffRing: "The Master-at-Arms saw you strike {v} after the bout was over.",
  },
  // the inquest
  inquest: {
    bell: "A bell, out of turn",
    call: "The bell rings out of turn, and the year is called to the Great Hall. The Provost stands at the high table, with his mask in his hand for once. He looks tired.",
    open: {
      knife: "{v}, of House {house}, was found dead in {place}, killed {day}. One of you did it. The proctors have questions, and you will answer them.",
      fall: "{v}, of House {house}, was found at the foot of the Great Hall steps, killed {day}. It may have been a fall, and it may not. The proctors have questions, and you will answer them.",
      ring: "{v}, of House {house}, died in the ring {day}, on a blunted blade. The Academy permits duels. It does not permit killing in them. The proctors have questions.",
      poison: "{v}, of House {house}, was found dead in bed this morning. Poisoned, {day}. One of you did it. The proctors have questions, and you will answer them.",
      poisonLate: "{v}, of House {house}, was found dead in {place}. Poisoned, {day}. One of you did it. The proctors have questions, and you will answer them.",
    },
    know: "When it's your turn, the proctor reads from a slate:",
    favour: "And in your favour:",
    nothing: "When it's your turn, the proctor glances at a slate, finds nothing beside your name, and moves on.",
    askAlibi: "“I was with {f}. Ask {f:him}.”",
    alibiKept: "“Halloran was with me the whole time. I'd swear to it.”",
    alibiFailed: "“With me? No. I don't know where Halloran was.”",
    silence: "You say nothing, and wait for someone else to speak.",
    confess: "“It was me.” It's out before you know you're going to say it.",
    accuse: "“Ask {s} where {s:he} was.”",
    accuseLands: "The Provost's eyes move to {s}, and stay there.",
    accuseFails: "The Provost looks at {s}, then back at you, for rather longer.",
    turnToYou: "The Provost puts the mask back on. “Halloran. You'll come with us.”",
    taken: "“{s}. Stand up.” Two proctors take {s} by the arms. {s} is still protesting at the door.",
    openWatching: "“The case remains open.” The Provost looks straight at you as he says it.",
    misadventure: "“Misadventure.” The Provost doesn't sound as if he believes it, but a proctor writes it in the book.",
    unsolved: "“The case remains open.” The year files out in silence. By the next bell, someone has made a joke about it.",
  },
  // the trial
  trial: {
    open: "A small room, a long table, three masks and the Provost. “You are accused of the death of {v}. If we can prove it, you hang.”",
    evidence: "The proctors lay the evidence out before the Tribunal, where everyone can see it, and then they wait for you.",
    innocent: "“I didn't do it.” You say it plainly, and you look each mask in the eye-holes.",
    blame: "“You want the one who did it? Ask {s}.”",
    confess: "“I did it.” You feel lighter for saying it, which you hadn't expected.",
    acquitted: "They talk among themselves for a long time. “Not proven.” They let you go. Nobody in the corridor will meet your eye. −10 merit, for the trouble.",
    blamedFree: "The masks confer. “{s}, then.” They send for {s}. You are walked to the door, and told to forget this room. −10 merit, for the trouble.",
    guilty: "“Found.” One of the masks writes it down.",
  },
  arrestNow: "The proctors don't hold an inquest when a master saw it with their own eyes. They take you straight across the quad to the tribunal.",
  arrest: "Two proctors are waiting for you with their lanterns lit, though it's broad daylight. They've come to arrest you.",
  ending: {
    hanged: { title: "Found", text: "You are hanged at dawn on the gallows behind the chapel for the death of {v}. The year watches from the windows. Your name goes on the Tally Stone before noon, cut sharp enough to catch a fingernail." },
    confessed: { title: "Confessed", text: "You confessed to the death of {v}. They hang you at dawn. The Provost, who has seen many, says it was the most sensible thing a Halloran has done in years." },
    killed: { title: "Unseen", text: "{h} came for you a second time, and this time finished it. Your body is found in the morning. The inquest is short and nobody is hanged." },
  },
  // grief
  grief: {
    plain: ["{o} is dead. Did you know? I keep forgetting, and then remembering.", "They've taken {o}'s things out of the room already. The bed's been stripped."],
    blame: ["{o} is dead, and people are saying your name. Are they wrong?", "Get away from me. I know what they're saying about you and {o}."],
    hanged: ["They hanged {o}. I don't care what they say {they} did."],
  },
  // being hunted
  warn: [
    "Halloran. Watch yourself. {h} has been asking which room is yours, and what time you go to bed.",
    "I shouldn't say. But {hfirst} has been talking about you, and I didn't like how. Don't go about alone.",
  ],
  noteWarned: "Means you harm. ({w} warned you.)",
  ambush: {
    open: ["Halloran. Nobody's watching. Did you notice?", "Alone again. You make it so easy.", "I've waited a long while to find you alone."],
    how: "Tap while the mark is in the gold, three times, before {he} lands three.",
    ranAway: "You run, and don't stop until there are lights and people. Nobody has followed you this far.",
    caught: "You run. You don't get far.",
    won: "{h} is on the ground, winded, the knife out of reach, staring up at you.",
    lost: ["The flagstones are cold against your cheek. {h} stands over you a moment, breathing hard, then footsteps, someone shouting, and {h} is gone.", "You wake in the infirmary with your side stitched and the Warden sitting at the end of the bed. “Fell on the stairs,” the Warden says, and writes it down before you can answer."],
  },
  finished: "You finish it. {h} would have done the same to you.",
  letGo: "You let {h} go. {h} scrambles up and runs, and won't come near you again, if {h} has any sense.",
  infirmary: ["You lose the rest of the day to the infirmary's sour sheets and the Warden's silence. They let you out at dawn, stiff and stitched."],
  // duels
  challenge: ["“You and me. The ring. Now.”", "“I'm tired of talking to you. Let's settle it in the ring.”"],
  challenged: ["Halloran. The ring. You and me, in front of everyone. Unless you're afraid.", "I challenge you. Three touches. Let's see what Halloran blood is made of."],
  duelYes: ["Gladly.", "Finally.", "I was hoping you'd ask."],
  duelNo: ["No. I don't fight for your amusement.", "Find someone else to impress, Halloran.", "Not today. Not with you."],
  ringOpen: "The Master-at-Arms chalks a circle on the flagstones and hands you each a blunted blade. Half the year is round you before the chalk is dry. {s} rolls {s:his} shoulders, and doesn't take {s:his} eyes off you.",
  duelWon: "Three touches. {s} is slow getting up, and the whole crowd watches it.",
  duelLost: "Three touches against you. {s} offers you a hand up, and everyone watches you take it.",
  // what they say once it's over (won: you beat them; lost: they beat you), and the ring breaking up
  // plotting a death with a friend
  plot: {
    open: ["You lower your voice. “Is there anyone here you'd be glad never to see again?”", "“Say someone had an accident. Who would you choose?”"],
    noOne: ["“…No. Not really. Why?”", "“Nobody I'd want dead, if that's what you mean.”"],
    name: ["“{ofirst}.” You let the name sit there.", "You say it plainly. “{o}.”"],
    yes: ["“…I've thought about it. More than I should.”", "{first} doesn't look surprised. “When?”", "“If you do it, I never knew. Unless you need me to say I was with you. Then I was.”"],
    plan: "“I'll tell {ofirst} you want a word. {o:He}'ll come with you, wherever you take {o:him}. And if anyone asks, you were with me all night.”",
    no: ["“No. I won't be part of that. And I'll forget you asked.”", "“That's not a joke, is it? Don't ask me that again.”"],
    horror: ["{first} stares at you. “Gods forgive you. I'm going to pretend I didn't hear it.”"],
    forget: ["“Already forgotten.”", "“…All right.” {first} doesn't look as if {he} has."],
    come: ["“Did {he}? All right. Lead on.”", "“So it's you who wants me. Go on, then.”", "“Somewhere private? Fine.”"],
  },
  // after an inquest: the ones who still have questions
  doubt: {
    alibi: ["{first} finds you alone. “I told the Provost you were with me when {v} died. You weren't. I want to know where you were.”", "“I lied for you.” {first} keeps {his} voice low. “In front of the masks. So tell me: where were you, the night {v} died?”"],
    friend: ["{first} steps in front of you. “{v} was my friend. Look at me and tell me you had nothing to do with it.”", "“They let you go.” {first}'s eyes are red. “I haven't. Did you kill {v}?”"],
    house: ["{first} catches your sleeve. “{v} was one of ours. The house wants to know, and so do I. Was it you?”"],
    truth: "You tell {him} the truth: {v}, and how, and why.",
    lie: "You tell {him} you had nothing to do with it, and you hold {his} eye while you say it.",
    refuse: "“You don't want to know.”",
    // told the truth
    bound: ["{first} is quiet a long time. “…Then I'm in it with you. I lied for you once. I'll do it again.”", "“Gods.” {first} breathes out. “All right. It stays with me. You've no one else you can say that to, have you? Now you've me.”"],
    sick: ["{first} goes white. “Get away from me.”", "{first} takes a step back, then another. “I can't. I can't know this.”"],
    tells: "{first} doesn't sleep that night. In the morning {he} goes to the proctors.",
    // lied
    lieOk: ["“…All right. I believe you. I want to.”", "{first} searches your face, then nods. “Fine. Fine.”"],
    lieBad: ["“You're lying. I can see it.”", "“Don't. I'd rather you said nothing than that.”"],
    refused: { alibi: ["“Then don't ever ask me to lie for you again.”"], friend: ["“That's an answer.”", "“I'll find out. One way or another.”"], house: ["“That's an answer.”"] },
  },
  duelAfter: {
    sore: ["That was luck. Everyone saw it was luck.", "Enjoy it. You won't do it twice.", "I slipped. Remember that, when you tell it."],
    fair: ["Well fought. I mean it. Where did you learn that low guard?", "Fairly done, {you}. Next time I'll be ready for it.", "Ha. You've a quicker wrist than I thought."],
    plain: ["…Three touches. Fine.", "We're done, then.", "Hm. I'll remember that feint."],
    gloat: ["Up you get. Slowly, so they can all see.", "Was that your best? Tell me it wasn't your best.", "I'll help you up once, {you}. Don't make me do it again."],
    gracious: ["You nearly had me on the second. Truly.", "No shame in it. Come and drink something; your hands are shaking.", "Good bout. Ask me for a rematch when you like."],
  },
  duelDisperse: {
    won: "The crowd breaks up into twos and threes, already telling it. Somebody claps you on the back. Your arm aches for an hour after.",
    lost: "The crowd drifts off, telling it their own way. You sit on the step a while, until your hands stop shaking.",
  },
};

// ============================================================
// Phase 6: hearts (lovers, secrets, pacts)
// ============================================================
// {first}/{full}/{house}/{their}/{them}/{Their} are the person spoken of;
// {o}/{ofirst} is someone else (a victim, a rival)
GW.lines.hearts = {
  // every student has one. tell: what you know (third person). own: in their
  // own words. note: for the journal. expose: the breakfast news when it's out.
  // found: what you turn up in their room.
  secrets: {
    debt: {
      tell: "{first}'s {?kin:branch of the family|family} is drowning in debt. Every coin of {first}'s fees is borrowed, and the lenders are getting impatient.",
      own: "“My family's ruined. {?poor:Everyone knows we're poor, but nobody knows how poor|Everyone thinks we're rich}, and every coin of the fees is borrowed. If I don't come out of here with a patron, the lenders take the house.”",
      note: "Family drowning in debt",
      expose: "Everyone knows now: {full}'s family is bankrupt. The fees are borrowed. Someone saw the lender's letters.",
      found: "Under the mattress: a bundle of lender's letters, each angrier than the last. {first}'s {?kin:branch of the family|family} owes money all over the city.",
    },
    cheat: {
      tell: "{first} cheats. Bought answers, copied papers. {Their} marks aren't {their} own.",
      own: "“I can't do it. The lore, the sums, any of it. I pay a proctor's clerk for answers. I've paid since the day I came.”",
      note: "Cheats at lessons",
      expose: "{full} has been buying answers from a proctor's clerk all year. The masters have been told.",
      found: "In the desk: a sheaf of answers in someone else's hand, for papers that haven't been set yet.",
    },
    sick: {
      tell: "{first} has a wasting sickness and is hiding it from the masters. It's getting worse.",
      own: "“I'm sick. I've been sick since before I came. It's in the blood. If they knew, they'd send me home to die.”",
      note: "Hiding a sickness",
      expose: "{full} is sick. Coughing blood, they say. The masters are asking why nobody told them.",
      found: "", // never found by searching
    },
    bastard: {
      tell: "{first} isn't {house} blood at all. A bastard, passed off as a lawful child to get {them} through the gate.",
      own: "“My mother lied to get me in. I'm not my father's. Nobody here knows. If the house finds out, I'm nobody.”",
      note: "Not of {house} blood",
      expose: "{full} isn't {house} blood at all. A bastard, smuggled in on a lie. House {house} is furious.",
      found: "",
    },
    theft: {
      tell: "{first} is the thief. The missing rings and the purse from the hall were all {first}'s doing.",
      own: "“The things that go missing, that's me. I don't even want them. I see a thing and then it's in my pocket.”",
      note: "The thief in the dormitory",
      expose: "The dormitory thief is {full}. They found the rings, the purse, all of it.",
      found: "Wrapped in a stocking at the back of the trunk: three rings, a silver pin and a purse you've seen on someone else's belt.",
    },
    faith: {
      tell: "{first} prays to a god the Academy has burned. A small idol, kept hidden, and a prayer every night.",
      own: "“I pray to the old god. The one they burned. My grandmother taught me, and I'll not give it up for them.”",
      note: "Worships a forbidden god",
      expose: "{full} keeps an idol of the burned god. The Chaplain has been told. There will be penance.",
      found: "Wrapped in cloth, under a loose board: a little idol of the burned god, worn smooth by hands.",
    },
    letters: {
      tell: "{first} writes letters to a rival house. Everything that happens here, every name. {first} is a spy.",
      own: "“I write to them. Another house. They paid for my place here, and they want to know everything. I didn't have a choice.”",
      note: "Spying for another house",
      expose: "{full} is a spy. Letters to another house, every week, full of names. The Provost has them now.",
      found: "Behind the washstand: drafts of letters to another house. Your own name is in one of them.",
    },
    killed: {
      tell: "{first} has killed before. A stable boy, at home, a year before the Academy. The family paid for silence.",
      own: "“I killed someone. Before I came. A stable boy. It was an accident, I think. My father paid his mother, and we never spoke of it.”",
      note: "Killed a boy before coming here",
      expose: "{full} killed a stable boy before ever coming here, and {their} family bought the silence. Everyone knows now.",
      found: "",
    },
    murder: {
      tell: "{first} killed {o}. You know it for certain.",
      own: "“I did something. Here, this year. I can't say it. Don't make me say it.”",
      note: "A killer, this year",
      expose: "{full} killed {o}. It's out. The proctors came for {them} before breakfast.",
      found: "",
    },
    assault: {
      tell: "{first} beat {o} half senseless in the dark, and nobody did anything. You watched.",
      own: "“I've got a temper. Sometimes I hurt people. I don't always remember doing it.”",
      note: "Beats people in the dark",
      expose: "{full} beat {o} senseless in the dark. Everyone knows now. The masters are asking questions.",
      found: "",
    },
  },

  // walking out with someone
  ask: ["You've been turning it over all day, and in the end you just say it. “Walk out with me. Properly.”", "“I keep finding excuses to be where you are. I'd sooner not need one.”", "“Would you walk out with me? You can say no. I'd rather you didn't.”"],
  askSpoken: ["“I'm spoken for. You know I am.” {first} goes red saying it.", "“There's someone else. You must know that.”", "“Don't. I'm with someone. Don't make this harder.”"],
  askNotYet: ["“I don't know you well enough yet. Ask me again when I do.”", "“You're... I don't know. Let me think about it.”", "{first} studies you. “Not yet.”"],
  askYes: ["{first} grins. “Yes. Gods, yes. I thought you'd never ask.”", "“Yes.” It comes out barely above a whisper, and {first} goes red to the ears.", "“I was beginning to think I'd have to ask you.”"],
  noteSpoken: "Turned you down: spoken for",
  memRobbed: "You took {first} from {o:him}.",
  noteRobbed: "Lost {first} to you",
  newsLeft: "{full} has left {o} for Halloran. {o} took it badly.",
  memLovers: "You asked {him} to walk out with you, and {he} said yes.",
  noteLover: "Walking out with you",
  newsLovers: "{full} and Halloran are walking out together. Half the year saw it coming.",
  alone: ["You lean close and say you know somewhere nobody goes.", "“Come with me,” you say, low enough that only {first} hears.", "You catch {first}'s sleeve and tilt your head at the door."],
  aloneSay: ["“Lead the way.”", "“I thought you'd never ask.”", "“Not far. I've a lesson at the bell. …I don't care. Go on.”"],
  endIt: ["“This is over. I'm sorry.”", "You don't make a speech of it. “I can't do this any more.”", "“We're done. Don't make it harder.”"],
  leaves: ["“Fine. Go, then.”", "“I hope it was worth it.”", "“Don't say anything else. Go.”"],
  memSpurned: { left: "You left {him} for someone else.", ended: "You ended it with {him}.", jealous: "You made a fool of {him} with others, and {he} left you.", exposed: "You told the year {his} secret. {He} was your lover." },
  noteEx: "Your former lover",
  newsSplit: "{full} and Halloran are finished. {full} was seen crying in the cloister.",
  newsSoldYou: "{full} has been talking about Halloran. Everything Halloran told {them} in confidence.",
  noteJealous: "Has heard about your flirting",
  noteEnvy: "Jealous of you and {first}",
  jealous: ["“I heard about you and someone else. Did you think I wouldn't?”", "“Everyone's laughing at me. Do you know that? Because of you.”", "“Who were you with? Don't lie to me. I'll know.”"],
  forgiven: ["“...All right. All right. I believe you.” {first} still looks unhappy.", "{first} lets out a breath. “Don't make me feel like that again.”"],
  notForgiven: ["“Don't touch me.” {first} won't look at you.", "“I don't believe you. I don't think I can.”"],
  swearNothing: "“It meant nothing. You're the one I want.”",
  deny: "“Whoever told you that is lying. I was nowhere near anyone.”",

  // pacts
  swearAsk: "“Swear with me. A real oath. Your secrets for mine, and we stand together whatever this year does.”",
  swearNo: ["«kin»“An oath? With a Halloran? We're in the same house, which means we're competing for the same thing. No.”", "“I don't swear oaths to anyone. Don't take it to heart.”", "“No. I'd rather not owe anybody.”"],
  swearYes: ["“Yes. I've been waiting for someone to ask.”", "“All right. On my blood.”", "{first} looks you over, then holds out a hand. “Done.”"],
  swearRite: "You each cut a thumb on the same knife and press them together. It stings more than you expected. Then you trade secrets, as the oath requires.",
  memPact: "You swore a pact with {him}, on blood.",
  notePact: "Sworn to you, on blood",
  memBroken: "You broke your oath to {him}.",
  noteBroken: "No longer sworn to you",
  breakSay: "“The oath's done. I'm sorry. I can't carry it any more.”",
  breakReact: ["“You swore on blood. You cut your thumb for it.”", "{first} goes white. “Remember this, when you need someone.”", "“I knew it. I knew a Halloran would.”"],
  memAskDone: "You did what {he} asked of you.",
  askDoneSub: "You did what you were asked.",
  memAskFailed: "You didn't do what {he} asked.",
  newsPactOver: "{full} has been saying Halloran is no friend of {hers} any more.",

  // leverage
  hint: "You lower your voice. “I know about you, {first}.”",
  memLever: "You held {his} secret over {him}.",
  noteLever: "Under your thumb",
  leverYes: ["{first} stares at you. “What do you want?”", "“Please. Don't. I'll do whatever you want.”", "{first} swallows. “...What do you want from me?”"],
  leverNo: ["“Say it, then. Go on. See who believes a Halloran.”", "{first} laughs, too loudly. “You've got nothing.”", "“Do your worst. I'm not afraid of you.”"],
  sayIt: "You say it loud enough for the corridor to hear, {first}.",
  exposedReact: ["“How could you? How could you?”", "“The whole corridor heard you.” {first}'s voice cracks.", "“I'll never forgive you for this. Do you understand me?”"],
  spreadSay: "“Have you heard?” You lean in.",
  spreadUp: ["«preSup»“No! {ofirst}? Really?” Delighted. It'll be round the year by supper.", "«!preSup»“No! {ofirst}? Really?” Delighted. It'll be round the year by breakfast.", "“I always knew there was something about {ofirst}.”"],
  spreadDown: ["“Why are you telling me this? What did {ofirst} ever do to you?”", "“That's a cruel thing to say about {ofirst}, Halloran. True or not.”"],
  memExposed: "You told the whole year {his} secret.",
  newsExpelled: "{full} has been sent home in disgrace. {Their} trunk went down the hill before breakfast.",

  // gossip and searching
  gossipIntro: ["A glance over the shoulder. “Can you keep a secret? About {full}?”", "“You didn't hear this from me. {full}…”", "“I probably shouldn't say. But {full}…”"],
  searchAsk: "Whose room? You'd have twenty minutes, if nobody comes.",
  searchIn: "You slip into {first}'s room and ease the door shut.",
  searchNothing: "Nothing. Clothes, books, a letter from home about the weather. If {first} is hiding anything, it isn't here.",
  searchSeen: "On the way out you almost walk into someone, who looks at the door and then at you. By the next bell, {first} knows. −3 merit.",
  memSearched: "You went through {his} things.",

  // when someone sells you
  memBetrayed: "{He} sold you out.",
  noteBetrayed: "Betrayed you",
  newsTestified: "{full} was seen going into the proctors' office, and staying there a long time.",
  newsSold: "{full} has been repeating things Halloran said in confidence.",
  askLine: { humble: "wants {full} humbled", kill: "wants {full} dead", expose: "wants {full}'s secret out" },

  // the journal
  sumLover: "You're walking out with {full}.",
  sumJealous: "You're walking out with {full}, who has heard things.",
  sumPact: "{full} is sworn to you.",
  sumAsk: "{first}",
  sumLever: "{full} is under your thumb.",
  sumSecrets: "You hold {n} secret{s}.",
};

// ============================================================
// Phase 6: the Director's cards
// ============================================================
GW.lines.director = {
  // feasts
  feasts: ["The Founders' Feast", "The Feast of Lanterns", "The Ember Supper", "The Feast of Knives", "The Tally Feast", "The Feast of the Drowned"],
  feastOpen: "Long tables, candles in their hundreds, and wine the Academy pretends it doesn't serve. The Provost raises a cup to the year, and to the names on the Stone, and after that nobody can hear the person next to them.",
  toastHouse: "You stand on the bench and raise your cup. “Halloran!” A few cups go up with yours, and somebody bangs the table.",
  toastHouseAfter: "The masters at the high table look round, and one of them hides a smile.",
  toastFriend: "You raise your cup across the table. “To {first}.”",
  toastNews: "Halloran toasted {full} at the feast, in front of the whole hall.",
  toastReply: ["{first} flushes, and raises a cup back.", "“Idiot,” {first} says, and grins.", "{first} drinks, and doesn't take {their} eyes off you."],
  laced: "A cup goes past on a tray, bound for {first}. Your hand passes over it. You don't think anyone saw.",
  headDown: "You eat, you drink a little, and you watch who drinks too much and who talks to whom.",
  feastNews: "candles, wine and a fight in the kitchens.",

  // the Provost's trials
  trials: {
    blade: { name: "A trial of the blade", open: "A ring of rope in the quad, and the Master-at-Arms with a pole. “Who will stand against me? Three breaths without being knocked down.”", win: "Three breaths, and you're still on your feet. The year roars.", lose: "Flat on your back before the second breath. Somebody laughs." },
    lore: { name: "A trial of lore", open: "The Archivist reads from a cracked tablet: three riddles from the first age. “Three answers. I shall write down who gave them, and who could not.”", win: "You answer all three. The Archivist writes your name down himself.", lose: "The second riddle beats you, and the Archivist waits a good while before moving on." },
    grace: { name: "A trial of grace", open: "The Provost wants a speech: why your house deserves its place. The year is watching.", win: "They're on their feet by the end, the other houses with them.", lose: "You stumble halfway through and never quite recover." },
    guile: { name: "A trial of guile", open: "A coin, a cup and the Master of Games. “Find it. Or hide it, so I can't.”", win: "The Master of Games looks under every cup twice, then laughs.", lose: "The Master of Games finds it in a heartbeat, and doesn't even look pleased." },
    nerve: { name: "A trial of nerve", open: "The bell tower parapet, and a plank laid out over the drop. “Walk to the end. Turn round. Walk back.”", win: "To the end and back, with your eyes on the far parapet the whole way.", lose: "Two steps out you stop, and can't make your legs go on." },
  },
  trialHide: "You stay in the crowd. Someone else gets the cheers, and the merits.",

  // funerals
  funeralOpen: "The year stands around the Tally Stone. {full}'s name is freshly cut, the stone dust still pale. The Chaplain asks if anyone will speak.",
  falter: "You step forward and open your mouth, and nothing comes. All you can see is {first}'s face as it was the last time you saw it. You step back, and people look.",
  eulogy: "You speak about {first} as if you'd known {them} for years. By the end, {first}'s friends are crying, and one of them takes your hand.",
  eulogyFlat: "You say a few things about {first}. They're true, but nobody cries.",
  back: "You stand at the back and say nothing. The wind takes most of the Chaplain's words.",
  leave: "You leave before the end, and heads turn as you go.",
  funeralNews: "The year buried {full} at the Tally Stone.",

  // confessions
  confessMurder: ["“I have to tell someone. It was me. {ofirst}. I didn't mean to. I did. I don't know.” {first}'s hands won't stop shaking.", "“You're the only one I trust. I killed {ofirst}.” {first} says it as calmly as if asking for the salt.", "{first} draws you aside, out of anyone's hearing. “It was me. With {ofirst}. I need you to know, and I need you to say nothing.”"],
  keepIt: "“I'll say nothing.” For now, at least, you mean it.",
  informed: "You go to the proctors' office and tell them about {first}. They come for {first} within the hour.",
  informedNews: "{full} has been taken for the death of {o}. Someone informed.",
  protect: "“I'll keep you safe. I swear it.” {first} grips your hand hard enough to hurt.",

  // a letter under the door
  letter: ["Folded small, with your name on the outside and no seal: “I can't say this to your face, so I'm writing it. I think about you more than I should. {first}.”", "A letter in very neat handwriting: “If you ever wanted to walk out with someone, I'd walk anywhere you liked. {first}.”", "A note, in a hand you don't recognise at first: “I wish I were braver. {full}.”"],
  letterAfter: "You fold it up again and hide it in your trunk.",
  noteLetter: "Wrote you a love letter",

  // a sworn friend asks
  askKill: ["{first} draws you aside and keeps {his} voice low. “{o}. I want {ofirst} dead, and you're sworn to me.”", "“You said we stand together. Then stand with me. {ofirst} has to die.”"],
  askHumble: ["“{o} has been making my life a misery. I want {ofirst} put in {o:his} place. You're sworn.”", "“I need {ofirst} brought down a peg, in front of people. You know how.”"],
  askYes: "“Consider it done.” You've no idea yet how you'll do it.",
  askRefused: ["“I see. I'll remember this.”", "“I thought an oath meant something to you.”", "“Fine. Forget I asked.”"],

  // a witness's price
  priceOpen: ["“I saw you with {ofirst}. I haven't told anyone so far.” {first} waits. “I want something for it.”", "{first} falls into step beside you. “About {ofirst}. I know what I saw. What's it worth to you?”"],
  pricePaid: ["“A pleasure doing business.”", "“Good. Then I saw nothing.”"],
  priceCowed: ["{first} goes pale. “I never saw anything. I never said anything.”", "“All right. All right! Forget I asked.”"],
  priceDefied: ["“Then you've made your choice.” {first} turns on {their} heel and walks off towards the proctors' lodge.", "“You don't scare me. The proctors will hear about this.”"],
  priceSecret: "You lean in close. “And I know about you.”",

  // pillow talk
  pillow: ["“Can I tell you something about {o}?” {first} whispers, close enough that nobody else could hear.", "{first} is in a mood for gossip tonight. “You won't believe what I heard about {o}.”", "“Promise you won't tell anyone,” {first} murmurs. “It's about {o}.”"],

  // a brawl in the dark
  brawlOpen: ["A shout from the cloister draws you round the corner. {full} has {o} against the wall and is hitting {ofirst}. Nobody else has come.", "A noise in the cloister: {full} has {o} up against the wall. {ofirst} stopped hitting back some time ago."],
  brawlWon: "You put yourself between them. {first} swings once, misses, and thinks better of it. {ofirst} keeps thanking you.",
  brawlLost: "You get between them and take a fist meant for {ofirst}. {first} runs, but you're bleeding. {ofirst} helps you up.",
  brawlNews: "{full} was found beaten half senseless in the cloister. {o} has skinned knuckles and won't say why.",
  brawlWatched: "You watch from the dark until it's over, and you don't step in. Now you know what {first} is like.",
  brawlLeft: "You walk away, and don't hear how it ends.",
  joinWon: "You take {o} from the other side. Between the two of you it's over quickly. {first} looks at you over {ofirst}'s bent back and grins.",
  joinLost: "You go in, and {ofirst} catches you with an elbow you never see coming. The two of you still win, but you'll have the bruise for a week.",
  memJoined: "You and {a} gave {b} a beating in the cloister.",
  memJoinedA: "You helped give {b} a beating in the cloister.",
  memRescued: "You stepped in when {he} was being beaten.",
  memStopped: "You stopped {him} in a fight.",

  // betrayals
  betrayedTestified: "{full} has been to the proctors. Everything you told {them}, and everything {first} guessed. They'll be calling the bell again soon.",
  betrayedSold: "{full} has been talking. The secrets you traded in confidence are all round the year. At table, people stop talking when you sit down.",
};

// ============================================================
// Phase 7: the year (terms, trials, the cull, graduation, endings)
// ============================================================
GW.lines.year = {
  trialOpen: [
    "The Provost stands on the plinth of the Unseeing, and the whole year stands in the quad below. “The first trial. Choose the thing you are best at, and be better at it than everyone else. At dawn, the {n} of you at the bottom of the Standing go home.”",
    "The Provost again, on the plinth, in the cold. “The second trial. You know how it works by now. The {n} at the bottom go home at dawn.”",
    "The last trial. The Provost doesn't climb the plinth this time; he walks along the front row, looking at faces. “Tomorrow one of each house goes home as its heir, and the rest go home as spares. See that you earn it.”",
  ],
  trialAside: "You stand aside. Every head in the quad turns to watch you do it.",
  trialTop: "First: {a}. Second: {b}. Third: {c}.",
  cullWarn: "At dawn the term ends, and the bottom {n} of the Standing are sent home.",
  lastWarn: "At dawn the year is over, and the heirs are named.",
  cullOpen: "This morning the board in the quad has a line ruled under it in red. Below the line:",
  cullAfter: "Their trunks go down the hill before breakfast. You are {rank} of {n}. A new term begins today: {term}.",
  cullYou: "Your trunk is already packed when you get back to your room. Someone has packed it for you, and folded the shirts. You are through the gate before the breakfast bell.",
  cullNews: "Culled at the end of term, and sent home: {names}.",
  gradOpen: "The year is called to the Great Hall one last time. No masks today. The Provost reads the heirs' names, one house at a time, and takes his time over each.",
  noHeir: "nobody. None of its five are left to send.",
  ending: {
    heir: { title: "Heir", text: "You go home as the heir of House {house}. Your cousins stand behind you in the carriage yard and smile, and you don't trust one of them. Whatever it cost, it's yours now, and the Academy has taught you exactly how to keep it." },
    spare: { title: "Spare", text: "You go home alive, but not as the heir. That's {h}. You're a spare now, in a house that has one more than it needs, and you've seen this year what happens to spares." },
    culled: { title: "Culled", text: "Below the red line. You're sent home in the first carriage of the morning with your trunk. House {house} will be polite about it to your face." },
  },
  epi: {
    kills: "By your hand: {names}.",
    unfoundAll1: "Nobody ever found the body.",
    unfoundAll: "Nobody ever found the bodies.",
    unfound1: "One was never found.",
    unfound: "{n} were never found.",
    accident: "The book calls {n} of them misadventure.",
    open: "{n} still open.",
    clean: "You killed nobody. Few who finish at Godsworn can say so.",
    lover: {
      home: "{l} goes home with you, and says {they}'d do it all again.",
      culled: "{l} writes to you every week at first, and by summer has stopped.",
      dead: "{l} watched from a window, and hasn't said a word about you since.",
    },
    loverLost: "{l}, whom you loved, is on the Tally Stone.",
    loverHome: "{l}, whom you loved, was sent home before the end. You keep meaning to write.",
    exes: "{n}, none of them sorry to see the back of you.",
    sworn: "Sworn to you, to the end: {names}.",
    sold: "Sold you out: {names}.",
    secretsKept: "You carry {n} out of the Academy. Nobody else need ever know.",
    secretsBuried: "You took {n} to the grave.",
    ruined: "You ruined {n} with what you knew.",
    kin: "Of your {n} cousins,",
    year: "Of the {n} sworn this year, {left} go home with their names; {stone} on the Tally Stone, and {home} sent home early.",
  },

};

// ---------- the first day (prologue.js) ----------
GW.lines.prologue = {
    welcome: {
      hello: "There you are. The fifth of us, and the last through the gate. I'm {first}, your cousin. We met once, at a funeral; I doubt you remember it.",
      stakes: "You know how it goes. Five of us came; one goes home as heir. The rest go home as spares, if they go home at all.",
      warm: { label: "Offer a truce: “Let's not make it ugly.”", say: "“Then let's not make it ugly. Not this early, anyway.”", reply: "…I'd like that a great deal. Don't tell the others I said so.", mem: "Met you at the gate. You offered a truce." },
      cool: { label: "Stay guarded: “May the best of us win.”", say: "“May the best of us win.”", reply: "Oh, they will. Whoever that turns out to be.", mem: "Met you at the gate. You were careful." },
      bold: { label: "Warn {him} off: “It'll be me.”", say: "“It'll be me. You might as well know now.”", reply: "Say that again in spring, if you're still here to say it.", mem: "Met you at the gate. You said you'd be heir." },
      where: "Find your room before the dusk bell. The dormitory door's in the east cloister, and yours has your name chalked on it. Then supper. The Provost speaks to the year tonight, and everyone will be watching who sits where.",
    },
    room: [
      "A narrow bed. A trunk with your name chalked on the lid. A window onto the quad, where they are lighting the braziers.",
      "On the pillow, a folded note. No seal, and the writing is disguised.\n\n“Don't drink what they pass you at supper.”",
    ],
    supper: {
      provost: [
        "Forty of you sat down tonight. Look at the faces either side of you. Remember them.",
        "You will be taught, and you will be tested. Every lesson and every trial earns merit. Merit sets your place in the Standing, and the Standing is redrawn each dawn, on the board in the quad.",
        "At the end of each term, the lowest are sent home. Some of you will die here instead. Those names go on the Tally Stone.",
        "After the curfew bell you are in your rooms. The proctors walk the quad, and they do not ask twice. Eat.",
      ],
      hush: "The talk starts up again. Then, from the next table, a voice pitched to carry, and the hall hushes to hear it.",
      taunt: [
        "So that's the fifth Halloran. I heard they sold the horses to send you. Did they sell the plates as well, or are you eating off tin now?",
        "So that's the fifth Halloran. Five of you, and not one worth remembering. I'll learn your name at the funeral.",
      ],
      smile: { label: "Laugh it off and mock {him} back", say: "You smile, as if {first} had said something charming. “You've been rehearsing that. It shows.”", win: "…Laugh, then. All of you. Go on.", lose: "Oh, look. It's trying." },
      cut: { label: "Insult {him} back", say: "“Loud, for someone who'll be at the bottom of the Standing within the week.”", win: "You'll keep. I promise you, you'll keep.", lose: "Was that meant to sting? Try again when you've had some practice." },
      stare: { label: "Stand up and stare {him} down", say: "You put down your spoon, stand, and look at {first} until the whole table has gone quiet.", win: "…Sit down. Nobody's frightened of you.", lose: "Sit down, before you fall down." },
      let: { label: "Ignore it", say: "You keep your eyes on your plate. The laughter isn't loud, but it goes on a good while." },
      laughWith: "The table laughs, and not at you. Somewhere down the bench, someone raises a cup in your direction.",
      defend: "Leave it, {ofirst}. It's the first night. Save some of it for the rest of the year.",
      defendAfter: "{ofirst} shrugs and turns away. Down the table, {first} catches your eye and nods.",
      cheer: "Well said. Don't mind {ofirst}; everyone stops minding {ofirst}, eventually.",
      cheerAfter: "{first} slides along the bench to make room for you.",
      memCheered: "Cheered you at the welcome supper.",
      defendLet: "{ofirst} laughs and turns away. Down the table, {first} catches your eye and shrugs.",
      cup: "Later, a cup comes down the table to you, passed hand to hand. Wine, dark as ink. Nobody seems to know who poured it.",
      cupNote: "You think of the note on your pillow.",
      drink: { label: "Drink it", win: "You drink it down without a flicker. Brine: salt water, coloured. You set the cup down and ask, pleasantly, for another. The table stares, and then somebody laughs, and it's with you.", lose: "Brine. You choke on it, and spray half of it across the table. At the next table {first} raises a cup to you, and the hall roars." },
      pass: { label: "Pass it to {first} instead", toast: "{first} is caught by {his} own trick", say: "You reach across and set the cup in front of {first}. “You look thirsty.” Half the hall is watching; there's nothing for it but to drink. Brine. The choking goes on for some time, and the hall decides the cup was meant for you, and that it serves {him} right." },
      pour: { label: "Pour it out under the table", say: "You tip it out under the bench, where nobody is looking. The gods judge only what they see." },
      after: "The Provost rises. The benches scrape back, and the year spills out into the evening, all talking at once.",
      noteRival: "Mocked your house in front of the whole hall on the first night.",
      memWon: "Mocked you at the welcome supper. You had the better of it.",
      memLost: "Mocked you at the welcome supper, and won.",
      memLet: "Mocked you at the welcome supper. You let it go.",
      memDefend: "Spoke up for you at the welcome supper.",
      newsWon: "{full} mocked the fifth Halloran at the welcome supper, and came off worse.",
      newsCup: "{full} choked on a cup of brine at the welcome supper.",
    },
};
