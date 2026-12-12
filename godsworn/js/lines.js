// ============================================================
// lines.js — what the students say
// ============================================================
// Everything here is text, kept apart from the code that chooses it.
// Placeholders, filled in by talk.js:
//   {first} {full} {house}       the person speaking
//   {o} {ofirst} {ohouse}        someone they are talking about
//   {they} {them} {their}        pronouns of the person talked about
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
    courteous: { label: "Bow, and give your name properly", say: "A bow, the way your mother drilled it into you. “Halloran. An honour.”" },
    charming:  { label: "Smile, and make it easy", say: "“Halloran. Though if we're going to be killing each other all year, you might as well call me something friendlier.”" },
    blunt:     { label: "Just say it", say: "“Halloran.” You leave it at that." },
    cold:      { label: "Look them over first", say: "You take your time looking them over before you answer. “Halloran.”" },
  },
  // Small talk: how you answer what they say
  reply: {
    courteous: "Agree, politely",
    charming:  "Make a joke of it",
    blunt:     "Say what you actually think",
    cold:      "Shrug it off",
  },

  // First meeting: they speak first
  greet: {
    proud:     ["You're standing in my light. {full}. You'll have heard of us.", "Ah. A Halloran. I'd heard there'd be one more of you this year. {full}."],
    cruel:     ["Look what the carriage dragged in. {full}. Remember the name: you'll want to know who it was.", "{full}. And you're the new Halloran. Your cousins look worried. I like that."],
    kind:      ["You look lost. Everyone does, the first day. I'm {first}. {first} {house}.", "Hello! You're new. Well, we all are. I'm {full}, for whatever that's worth here."],
    cunning:   ["Halloran, isn't it? I make a point of knowing. {full}.", "There you are. I wondered when you'd come over. {full}."],
    cheerful:  ["Oh good, a fresh face! {full}. Isn't this place dreadful? I love it.", "{full}! Sorry. I've been introducing myself to everyone. You're number twenty-something."],
    timid:     ["Oh. Um. Hello. I'm {first}. {house}. Sorry, were you going somewhere?", "{full}. Please don't— I mean, hello."],
    ambitious: ["{full}. I'll be heir by midwinter. Just so you know where you stand.", "So you're the Halloran. {full}. I like to meet the competition early."],
    pious:     ["The Unseeing keep you, stranger. {full}.", "Peace, Halloran. I'm {full}. Have you sworn yet? They say it's best done at night."],
    reckless:  ["{full}. Fancy a fight? No? Shame.", "Halloran! {full}. Somebody bet me I wouldn't talk to you. Pay up, Corwin— oh, he's gone."],
    bookish:   ["Mm? Sorry. {full}. I was reading. I'm usually reading.", "{full}. Do you know the Halloran motto's older than the house? I read that. Sorry."],
    charming:  ["Well. Aren't you a better view than the statue. {full}.", "{full}, and the pleasure is entirely yours. That's a joke. Mostly."],
    brooding:  ["...{first}. {house}. Did you want something?", "{full}. Don't take it personally if I don't talk much."],
    honest:    ["{full}. I'll tell you now: I don't trust anyone here yet. Including you.", "{full}. You look nervous. That's sensible."],
    watchful:  ["You walked the long way round to get here. {full}.", "{full}. You've been looking at everyone. So have I."],
  },
  react: {
    good: {
      proud:     ["At least one of you was raised properly.", "Manners. How rare. I may remember you."],
      cruel:     ["Ha. You might last after all.", "Good. I can't stand the grovelling ones."],
      kind:      ["Oh, I like you. Truly. Find me at supper.", "That's the nicest thing anyone's said to me since the gate."],
      cunning:   ["Careful. I could get to like you, and then where would we be.", "You play this well. Noted."],
      cheerful:  ["Ha! Oh, we're going to be friends. I've decided.", "Finally, someone with a pulse."],
      timid:     ["Oh. Thank you. People don't usually… thank you.", "You're kind. That's dangerous here. I won't tell."],
      ambitious: ["Straight to it. I respect that.", "You'll be useful. That's a compliment, from me."],
      pious:     ["The gods saw that. So did I.", "Well met, then. Truly."],
      reckless:  ["Ha! Good answer. I like you already.", "Oh, you'll be fun."],
      bookish:   ["Efficient. I appreciate efficiency.", "That's… actually a relief. Hello."],
      charming:  ["Oh, you're good. We'll get along splendidly.", "Now that's how you meet someone."],
      brooding:  ["...Hm. You'll do.", "Fine. You're not as tiring as the others."],
      honest:    ["Good. Say what you mean. Always.", "Plain speech. I can work with that."],
      watchful:  ["Careful, measured. I approve.", "Hm. You'll do."],
    },
    ok: ["Hm. Well. Halloran, then.", "Right. Noted.", "So I see.", "Pleased to meet you. I think."],
    bad: {
      proud:     ["Is that how they greet people in Halloran? No wonder you're poor.", "How very… provincial."],
      cruel:     ["Oh, you'll break easily. I can tell.", "Tiresome. Run along."],
      kind:      ["Oh. Right. Sorry I bothered you.", "You don't have to be like that. Nobody's watching."],
      cunning:   ["Mm. I'll remember that.", "That told me a great deal. Thank you."],
      cheerful:  ["Gods, you're grim. Smile, someone might kill you.", "Well, that's the wind out of me."],
      timid:     ["Sorry. Sorry, I'll go.", "Right. I'll— yes."],
      ambitious: ["Waste of my time.", "You won't make heir like that."],
      pious:     ["The Unseeing do not love the graceless.", "I'll pray for you. Not kindly."],
      reckless:  ["Boring. Wake me when you've got a spine.", "Is that it? Gods, the Hallorans really are running dry."],
      bookish:   ["I'll go back to my book, then.", "Was that meant to be charming? It wasn't."],
      charming:  ["Ah. One of those. Never mind.", "Hm. No, I don't think we'll be friends."],
      brooding:  ["...Leave me alone.", "No."],
      honest:    ["That was false and we both know it.", "Don't put on a show for me."],
      watchful:  ["Interesting. I'll be watching you.", "Noted. Not favourably."],
    },
  },

  // Meeting again: by how they feel about you
  hello: {
    hate:   ["You've got some nerve.", "Walk away, Halloran.", "Oh, it's you. Wonderful."],
    cold:   ["What.", "Halloran.", "Make it quick."],
    plain:  ["Halloran.", "Oh, hello.", "You again. Fine.", "Yes?"],
    warm:   ["Halloran! Good.", "There you are.", "I was hoping you'd come by."],
    close:  ["There you are. Stay a while.", "Halloran. I saved you a lie or two.", "Good. I was getting bored of everyone else."],
  },
  refuse: ["No. Go away.", "I've nothing to say to you, Halloran.", "Keep walking.", "Touch my sleeve again and lose the hand."],
  bye:    ["Off you go, then.", "Watch your back, Halloran.", "Until the next bell.", "Don't die before supper."],

  // Asking about them. First and second answers each reveal one trait.
  self: {
    proud:     ["My house held the river before yours had a name. I intend to make sure everyone remembers it.", "I don't lose. I've never lost. I find that people take that personally."],
    cruel:     ["My father keeps hounds. He taught me to feed them by hand. You learn who bites.", "I like this place. It's honest about what people are."],
    kind:      ["I came here to keep my brother from coming. He's too soft for this. So am I, probably.", "I keep sweets in my pocket for the younger ones. Don't tell anyone. They'll think I'm weak."],
    cunning:   ["Me? I'm nobody. That's rather the point.", "I find most problems solve themselves, if you whisper to the right person at the right time."],
    cheerful:  ["Honestly? I think it's going to be a marvellous year. If I live.", "I laugh when I'm frightened. I've been laughing a lot since the gate."],
    timid:     ["I wasn't meant to come. My sister was. She… couldn't, in the end.", "I don't like crowds. Or people. Or loud bells. This was a terrible choice of school."],
    ambitious: ["Five of us came from my house. One goes home as heir. I've already ranked the other four.", "I've a list. Things I'll have by the end of the year. You're not on it. Yet."],
    pious:     ["I was meant for the temple. Then my brother died. Now I'm meant for this.", "The Unseeing watch everything. They just don't say. I find that comforting."],
    reckless:  ["I jumped off the bell tower on a dare at the summer fair. Broke both legs. Won the bet.", "I don't plan. Plans are for people who expect to get old."],
    bookish:   ["I've read every first-year's family history. Well, skimmed. Yours is short.", "The library has a sealed wing. I'm going to get in. I just need the right excuse."],
    charming:  ["I make friends. It's a skill, like fencing, but nobody bleeds. Usually.", "Everyone here wants something. I just ask nicely."],
    brooding:  ["...My mother sent five of us. She only wrote to one.", "I don't sleep much. The dormitory walls are thin. You hear things."],
    honest:    ["I don't lie. It's not a virtue; I'm just bad at it.", "I'll tell you what I tell everyone: if you cross me, I'll say so to your face."],
    watchful:  ["I notice things. Who sits where, who leaves early. It passes the time.", "You've a scuff on your left boot from the carriage step. I notice things."],
  },
  selfDone: ["I've told you enough about me for one day.", "Ask me again tomorrow. Maybe.", "That's all you're getting today, Halloran."],

  // Passing the time: they start, you answer
  smalltalk: [
    "They served something grey at supper. Someone said it was mutton. Someone else said it was Thornwick.",
    "Did you hear the bell last night? Three times, after curfew. Nobody will say why.",
    "My bed is under a window that doesn't close. I've started sleeping with my boots on.",
    "The proctors watch everything except the one corner you need them to.",
    "I keep counting the first-years. I keep getting thirty-nine.",
    "My house sent me with a letter for the Headmistress. I haven't delivered it. I'm afraid of what's in it.",
    "Somebody has been leaving dead crows on the chapel steps. One a day. Lined up neatly.",
    "Do you think they hang you properly here? Or do they let you dangle?",
    "I tried to write home. The courier laughed at me.",
    "The food's terrible, the beds are worse and someone tried to stab me in the bath. I'm having a lovely time.",
  ],
  smallReact: {
    good: ["Ha. Yes. Exactly that.", "I knew I liked you.", "You're better company than I expected.", "Oh, that's good. I'm stealing that."],
    ok:   ["Hm. Maybe.", "I suppose.", "Mm.", "If you say so."],
    bad:  ["Gods, never mind.", "Forget I said anything.", "You're hard work, Halloran.", "...Right."],
  },
  tired: ["I've had enough talk for today, Halloran.", "Not now. Tomorrow.", "Go and bother someone else for a bit."],

  // Asking about the others
  gossip: {
    friend:     ["{o}? A friend. Probably my only one here. If anything happens to {them}, I'll know who to look at.", "{ofirst} and I came up the road together. {they} snores. Don't tell {them} I told you."],
    rival:      ["{o}. If {they} drops dead in the bath, I'll have been in the library. With witnesses.", "Ask me about anyone but {o}. Actually, no, ask me. {they}'s a snake."],
    sweetheart: ["{o}? I— no. Why would you ask about {them}? There's nothing to tell.", "Don't tell anyone, Halloran. Not a soul. {o} and I… it's nothing. Forget I said anything."],
    house:      ["The {ohouse}s? Watch them. All five of them.", "Never take a drink from a {ohouse}. That's not gossip, that's survival.", "The {ohouse}s keep together. You'll never get one alone."],
    trait: {
      cruel:     "{o} drowned a cat on the way here. For practice, {they} said.",
      kind:      "{o} gave away {their} supper to someone yesterday. Fool. Sweet, but a fool.",
      cunning:   "Keep an eye on {o}. Whatever {they} tells you, {they} told three other people something else.",
      timid:     "{o} jumps at every bell. Someone will notice that and use it.",
      ambitious: "{o} has a list. A literal list. I'd hate to be on it.",
      pious:     "{o} prays to the statue every dawn. Kneels in the dew and everything.",
      reckless:  "{o} climbed the chapel spire last night. Drunk. On a dare. Nearly made it.",
      bookish:   "{o} has already been thrown out of the library twice. Once for talking. Once for climbing.",
      charming:  "Half the year is already in love with {o}. The other half is lying about it.",
      brooding:  "{o} sits up all night by the window. Doesn't speak to anyone. It's very romantic, apparently.",
      honest:    "{o} can't lie to save {their} life. Which may become literal.",
      watchful:  "{o} knows where everyone sleeps. I don't know how. I don't want to know how.",
      proud:     "{o} made a servant re-polish {their} boots three times on the first night.",
      cheerful:  "{o} laughs at everything. Even the Tally Stone. Especially the Tally Stone.",
    },
    none: ["I don't gossip, Halloran. Not to you, anyway.", "Ask somebody who likes you."],
  },

  // Asking about the Academy
  rumours: [
    "There's a room under the chapel they don't put on the plans. You can hear it breathing at night, they say. It's probably the drains. Probably.",
    "The proctors count us every dawn. If the number's lower, they don't ask why. They just change the number.",
    "Last year a girl from Corvane poisoned her whole table and walked out heir. They say she sends a gift to the kitchens every midwinter.",
    "The Headmistress was a first-year here once. Her name's on the Tally Stone. Nobody can explain that.",
    "If you swear at the statue at midnight and it hears you, you can do one thing, once, that the gods won't see. That's the story.",
    "The library's sealed wing holds the old house records. Who killed who, which heirs were bought. Every house wants it burned.",
    "Don't drink from the well by the yard. Don't ask why. Just don't.",
    "The bell tower has thirty-nine steps. There used to be forty.",
    "They say the gate only opens for two things: carts, and heirs.",
    "There's a duelling ring in the old cellars. The proctors call it ‘extra fencing practice’.",
    "Every year someone tries to climb the walls. Every year the crows eat well.",
    "The Rooks pay their debts in teeth. That's not a figure of speech.",
  ],

  // Things said aloud as you pass
  bark: {
    proud:     ["Mind the robe.", "Do you know who I am?", "Hmph."],
    cruel:     ["Something die in here?", "Run along, little Halloran.", "Heh."],
    kind:      ["Evening!", "Are you all right?", "Mind how you go."],
    cunning:   ["Interesting.", "Well, well.", "Hm."],
    cheerful:  ["Ha! Hello!", "Lovely day for a funeral.", "Hello again!"],
    timid:     ["Oh— sorry.", "Excuse me.", "...hello."],
    ambitious: ["Out of the way.", "Tick tock, Halloran.", "Busy."],
    pious:     ["They see.", "Gods keep you.", "Peace."],
    reckless:  ["Oi! Halloran!", "Race you!", "Boo!"],
    bookish:   ["Mm.", "Sorry, reading.", "Where was I…"],
    charming:  ["Hello, you.", "Looking well, Halloran.", "Missed me?"],
    brooding:  ["...", "Hm.", "Tch."],
    honest:    ["Halloran.", "You look tired.", "Evening."],
    watchful:  ["I see you.", "Mm.", "Halloran."],
  },
  barkUnmet: ["Who's that?", "The new Halloran.", "That's the fifth one, isn't it?", "Don't stare.", "Hm."],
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
    flatter: ["“You handled the master better than anyone this morning. Everyone noticed.”", "“If I had to bet on one heir in this year, it would be you.”", "“Your house is lucky. I mean that.”"],
    confide: ["“The truth? House Halloran is nearly broke. My father sold the horses to send me here.”", "“My father gave me a knife at the gate. ‘For the year,’ he said. I haven't decided what he meant.”", "“I don't sleep. I lie there and count the doors between mine and the stairs.”"],
    mock: ["“Did your house pay extra for that face, or was it a gift?”", "“Careful. If you think any harder, the proctors will smell smoke.”", "“I've met cleverer horses. Kinder ones too.”"],
    threaten: ["You step in close, close enough to be heard by no one else. “Cross me and nobody will ever find out what happened to you.”", "“Walls are thin here. Stairs are steep. Remember that.”", "You don't say anything at all. You just smile, and keep smiling."],
    flirt: ["“You know you're the only interesting thing in this whole cursed place?”", "You hold their eye a beat too long. “Sit with me at supper.”", "“If I'm going to die this year, I'd like it to be after you've smiled at me properly.”"],
  },
  // How they take it
  take: {
    flatter: {
      good: ["Well. You've better taste than your house suggests.", "Ha. Go on, then. Say it again.", "That's… kind. Thank you, Halloran."],
      ok: ["Mm. Perhaps.", "Everyone says that. But thank you.", "You want something. Fine. I'll pretend you don't."],
      bad: ["Save it, Halloran. I can smell it from here.", "Flattery. How very Aurel of you.", "Don't. It doesn't suit you."],
    },
    confide: {
      good: ["…Thank you for telling me. It stays with me.", "I'll keep that. Here's one back, then: I'm frightened too.", "That took nerve. I won't forget it."],
      ok: ["I see. Well. It's safe with me.", "Hm. That's more than I needed, but all right.", "Why are you telling me this?"],
      bad: ["How very interesting.", "Careful who you tell things to here, Halloran.", "I'll remember that. I remember everything."],
    },
    gift: {
      good: ["For me? Oh— I'll treasure it. Or eat it. Both.", "You remembered. Nobody here remembers anything.", "That's… thank you. Really."],
      ok: ["Thank you, Halloran.", "That's thoughtful.", "Hm. Thank you."],
      bad: ["Is that meant to be a gift?", "Keep it. I don't take things from Hallorans.", "You'll have to do better than that."],
    },
    mock: {
      laugh: ["Ha! Oh, you're vicious. I like it.", "Ha. That's fair, actually.", "Oh, go on, that's good."],
      hurt: ["…Right.", "Why would you say that?", "You'll be sorry for that, Halloran."],
      fury: ["Say that again. I dare you.", "You'll regret that. Ask anyone who's tried.", "My house will hear of this."],
    },
    threaten: {
      cowed: ["I— all right. All right.", "I didn't mean anything by it, Halloran.", "…Understood."],
      defy: ["Is that meant to frighten me? Try harder.", "Ha! You? Go and practise on the dummies.", "Brave, for a Halloran. Stupid, but brave."],
    },
    flirt: {
      good: ["…You're trouble, Halloran. Ask me again tomorrow.", "Oh, are you? Well. Sit by me, then.", "Stop it. No— don't stop it."],
      ok: ["Ha. Smooth.", "You're bold, I'll give you that.", "Mm. We'll see."],
      bad: ["Not a chance.", "Is that how they court in Halloran? No wonder you're poor.", "Please don't."],
      none: ["You're sweet, Halloran. But no. Not like that.", "I'm flattered. Truly. But no."],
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
    later: ["I've done enough for you this week, Halloran.", "Ask me again in a few days."],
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
      "Is it true the Hallorans eat off tin plates now? Asking for a friend.",
      "Out of my way, Halloran. Or don't. I'd enjoy that more.",
      "Somebody said you cried in the bath. I said that couldn't be true. Hallorans can't afford baths.",
    ],
    invite: [
      "Halloran! Come and sit with us. We were just saying how dull it is without you.",
      "There you are. I kept you a seat. Don't make a thing of it.",
      "Halloran. Walk with me a minute? I want to tell you something.",
    ],
    court: [
      "Halloran. I was… I was hoping I'd run into you.",
      "You again. I keep finding you. I've stopped pretending it's an accident.",
      "Sit with me at supper tonight? Unless you've had a better offer.",
    ],
    appease: [
      "Halloran. I— I brought you something. No hard feelings? About before?",
      "Halloran. I've been meaning to say: whatever I said, I didn't mean it.",
    ],
  },
  answer: {   // how you answer a taunt
    laugh: { label: "Laugh it off", say: "You laugh, properly, as if it's the best thing you've heard all week." },
    wit:   { label: "Answer in kind", say: "“At least my house paid for my place. Who paid for yours?”" },
    menace:{ label: "Step in close", say: "You step in close, until they have to look up to meet your eye. You don't say anything." },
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
    mock: { up: ["I heard what you said to {o}. Vicious. I approve.", "Word is you took {o} apart in front of everyone. Good."], down: ["I heard what you said to {o}. That was low, Halloran.", "Picking on {o}? Is that what passes for wit in your house?"], close: ["{o} is my friend. You'll keep {their} name out of your mouth.", "I heard what you said to {o}. Say it to me, if you're so brave."] },
    threaten: { up: ["They say you put the fear into {o}. About time someone did.", "I heard about you and {o}. Remind me never to annoy you."], down: ["You threatened {o}? You're no better than the rest of them.", "Threatening {o}. Charming. Is that how Hallorans make friends?"], close: ["Stay away from {o}, Halloran. I mean it.", "Touch {o} and you'll answer to me."] },
    gift: { up: ["I heard you were kind to {o}. That's rarer than it should be, here.", "{o} told me what you did. Thank you."], down: ["Buying friends, Halloran? {o} of all people."] },
    flirt: { down: ["I know what you said to {o}. I know.", "Stay away from {o}. You don't know what you're walking into."] },
    secret: { down: ["Is it true what they're saying? About your house's money?", "Is it true your father gave you a knife at the gate? What's it for, Halloran?", "I hear you don't sleep. Counting the doors, is it? How many are there?"] },
    stoodUp: { up: ["I heard you faced down {o}. Nicely done.", "Everyone's talking about you and {o}. In a good way, mostly."], down: ["You made {o} look a fool. {they} won't forget it."] },
    humbled: { down: ["I heard {o} had a go at you, and you just took it.", "You let {o} talk to you like that? Really?"] },
    duelWon: { up: ["I heard you put {o} down in the ring. Three touches!", "Everyone's talking about you and {o} in the ring."], down: ["You humiliated {o} in front of everyone. Was that necessary?"], close: ["You think beating {o} in the ring makes you something? Try me."] },
    duelLost: { up: ["{o} beat you in the ring, I hear. Still, you showed up. That's more than most."], down: ["{o} put you on the flagstones, they say. In front of everyone."] },
    accused: { up: ["You named {o} at the inquest. Good. Somebody had to."], down: ["You pointed at {o}. In front of the Provost. Do you know what they do to people?"], close: ["You named {o}. {o}! I will never forgive you for that."] },
    favour: { up: ["{o} stuck {their} neck out for you, I hear. Look after {them}.", "{ofirst} speaks well of you. That's not nothing, here."] },
  },

  // The news at breakfast
  news: {
    scene: ["{a} went for {b} at supper. It nearly came to blows.", "{a} humiliated {b} in the hall, in front of everyone.", "{a} tipped a jug of wine over {b}. Nobody laughed. Then everyone did."],
    friends: ["{a} and {b} are suddenly inseparable.", "{a} and {b} have become thick as thieves.", "{a} has taken up with {b}. They're never apart now."],
    fallOut: ["{a} and {b} have fallen out. Nobody will say why.", "{a} and {b} aren't speaking any more.", "Something's broken between {a} and {b}."],
    rivals: ["{a} and {b} are at each other's throats.", "There's bad blood between {a} and {b} now.", "{a} has started keeping a list. {b} is on it."],
    truce: ["{a} and {b} seem to have buried the hatchet. For now.", "{a} and {b} were seen sharing a table. Peacefully."],
    lovers: ["{a} was seen crying in the cloister. {b} walked straight past.", "Whatever was going on between {a} and {b}, it isn't any more."],
  },
  barkFeel: {
    fond: ["Halloran!", "There you are.", "Sit with us later?", "Save me a seat."],
    hostile: ["Look who it is.", "Keep walking, Halloran.", "Tch.", "Smell that? Halloran."],
    afraid: ["…", "Halloran.", "Sorry— sorry.", "I didn't see you there."],
    drawn: ["Oh— hello.", "Halloran.", "Supper tonight?", "There you are."],
  },
  helloAfraid: ["W-what is it, Halloran?", "Halloran. What do you need?", "I haven't said anything to anyone. I swear."],
  noteLeaked: "Told others what you confided in them.",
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
    "Is it true the Hallorans eat off tin plates now? Asking for a friend.": "Mother writes that you were always the weak one. She's usually right.",
    "Somebody said you cried in the bath. I said that couldn't be true. Hallorans can't afford baths.": "Only one of us goes home heir, cousin. It won't be you.",
    "Look, it's the fifth Halloran. Did your house sell the horses to pay for that robe?": "Look, it's the fifth of us. Did they sell the last horse to pay for that robe?",
    "Brave, for a Halloran. Stupid, but brave.": "Brave, cousin. Stupid, but brave.",
  },
  newsLeak: ["Word is going round that House Halloran is nearly broke. Someone Halloran trusted has been talking.", "They're saying Halloran was given a knife at the gate, ‘for the year’. Someone has been repeating confidences.", "They're saying Halloran lies awake counting the doors. Someone has been repeating confidences."],
});

// ---------- Phase 5: blood ----------
GW.lines.blood = {
  // the knife
  drawKnife: "Your hand finds the knife your father gave you.",
  watchNone: "No one is watching.",
  watchSome: "{n} could see you.",
  watchStaff: "A master is close enough to see.",
  attackHow: "Close in, quick and quiet. Tap while the mark is in the gold, three times, before you miss three.",
  killed: [
    "It's quicker than you thought it would be, and much louder. Then it's quiet, and {v} isn't anyone any more.",
    "{v} makes one small sound, surprised, as if you'd said something rude. Then nothing.",
    "Afterwards your hands won't stop shaking. {v}'s are quite still.",
  ],
  unseen: "Nobody saw. You're almost sure nobody saw.",
  wereSeen: "{n} saw it. They'll go to the proctors at the next bell, unless they love you or fear you more than the rope.",
  staffSaw: "A lantern, at the edge of your eye. A mask, turned your way. It doesn't hurry. It doesn't need to.",
  bloodHint: "There's blood on your sleeves. Anyone who comes close will see it. There's a basin in your room.",
  botched: "{v} is stronger than you thought. A shove, a tearing sleeve, and {v} is away across the flagstones, holding an arm that's bleeding through the cloth.",
  botchedQuiet: "{v} doesn't shout. {v} looks back once, white, and you understand that {v} will never tell anyone. Not while you're alive.",
  botchedLoud: "{v} is shouting before {v} reaches the cloister. You have until the next bell, at most.",
  // accidents
  fallHow: "Wait for the moment their weight is on the edge. Tap while the mark is in the gold, three times, before you miss three.",
  fell: [
    "A hand between the shoulders, a misstep in the dark, and {v} goes down the Great Hall steps all the way to the bottom. Then nothing.",
    "{v} turns to say something, and you push. The steps do the rest. They are very old steps, and very hard.",
  ],
  fellUnseen: "Nobody saw. There's no blood on you, and no knife. Anyone can fall in the dark.",
  fallBotched: "{v} catches the rail, and your wrist, and for a long moment you're both on the edge. Then {v} wrenches free and runs, white, back towards the lights.",
  ringTouch: "{s} lowers their blade. Yours doesn't stop.",
  ringClean: "It looks like the worst kind of luck: a slip, a lunge one heartbeat too late, a blunted point through a gap it shouldn't have found. {s} is dead before the Master-at-Arms reaches the ring. Nobody in the crowd says anything. Most of them believe it.",
  ringSeen: "Everyone saw. {s} had already lowered their blade, and you didn't stop, and the crowd goes very quiet. The Master-at-Arms looks at you over the body and doesn't need to say anything.",
  stepsAsk: "“Walk with me a moment. You can see the whole sky from the top of the hall steps.”",
  stepsYes: ["All right. A moment.", "Why not.", "If you like."],
  stepsNo: ["With you? In the dark? No.", "I'm not going anywhere with you, Halloran."],
  stepsTop: "At the top of the steps, the quad is a well of shadow below you. They lean out to look.",
  stepsStars: "You look at the stars together for a while. It's almost pleasant.",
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
  takeKnife: "You unwrap your father's knife from the old pennant and slide it up your sleeve. It sits there like a held breath.",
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
  staresSub: "Blood. They'll remember it.",
  staffStares: "A mask turns your way",
  caughtKnife: "They find the knife up your sleeve and take it back to your trunk. −3 merit.",
  caughtBloodyKnife: "They find the knife up your sleeve. They look at it for a long time. −6 merit, and something written down that isn't merit.",
  noteSawSilent: "Saw what you did. Has said nothing.",
  status: { blood: "Blood on your sleeves", knife: "A bloody knife up your sleeve", heat: "The proctors are asking about you", hunted: "Someone means you harm" },
  // news
  foundNews: {
    knife: "{v} was found dead in {place}. Stabbed.",
    hidden: "{v} was found hidden in {place}, days dead.",
    poison: "{v} didn't wake up this morning. They're saying it was poison.",
    fall: "{v} was found at the foot of the Great Hall steps, neck broken.",
    ring: "{v} died in the ring. The blades were blunted. It shouldn't have been possible.",
  },
  hangedNews: "{s} was hanged at dawn for the death of {v}.",
  duelNews: ["{a} beat {b} in the ring, three touches to none.", "{a} put {b} on the flagstones in the ring.", "{a} and {b} fought in the ring. {a} won, and made sure everyone saw."],
  // the proctors' slate (Halloran first, then others)
  ev: {
    witness: "{w} says they saw you kill {v}.",
    staff: "A proctor saw you with {v}'s blood on your hands.",
    attempt: "{v} said you'd tried to kill them, before they died.",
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
    pointed: "Someone has been pointing at you.",
    name: "You have a name for this kind of thing.",
    npcRival: "Known rivals of {v}.",
    npcBad: "Had bad blood with {v}.",
    npcTemper: "A known temper.",
    npcThere: "Was about {place} at the time.",
    npcLesson: "Was in a lesson at the time.",
    npcGuilty: "Can't account for the hour. Sweats when asked.",
    npcSeen: "{w} saw them do it.",
    planted: "A knife was found under their door.",
    youPointed: "Halloran named them.",
    fallAccident: "It could have been a fall. Those steps are treacherous in the dark.",
    ringAccident: "Half the ring swears it was a slip.",
    ring: "It was your blade.",
    staffRing: "The Master-at-Arms saw you strike {v} after the bout was over.",
  },
  // the inquest
  inquest: {
    bell: "A bell, out of turn",
    call: "The bell rings out of turn, and the year is called to the Great Hall. The Provost stands at the high table, mask in hand for once, so you can see how tired he is.",
    open: {
      knife: "{v}, of House {house}, was found dead in {place}, killed {day}. One of you did it. The proctors have questions, and you will answer them.",
      fall: "{v}, of House {house}, was found at the foot of the Great Hall steps, killed {day}. Perhaps they fell. Perhaps they didn't. The proctors have questions, and you will answer them.",
      ring: "{v}, of House {house}, died in the ring {day}, on a blunted blade. The Academy permits duels. It does not permit accidents it hasn't approved. The proctors have questions.",
      poison: "{v}, of House {house}, was found dead in bed this morning. Poisoned, {day}. One of you did it. The proctors have questions, and you will answer them.",
    },
    know: "When it's your turn, the proctor reads from a slate:",
    favour: "And in your favour:",
    nothing: "When it's your turn, the proctor glances at a slate, finds nothing beside your name, and moves on.",
    askAlibi: "“I was with {f}. Ask them.”",
    alibiKept: "“Halloran was with me. All evening. I'd swear to it.”",
    alibiFailed: "“With me? No. I don't know where Halloran was.”",
    silence: "You say nothing. You let the silence do the work.",
    confess: "“It was me.” It's out before you know you're going to say it.",
    accuse: "“Ask {s} where they were.”",
    accuseLands: "The Provost's eyes move to {s}, and stay there.",
    accuseFails: "The Provost looks at {s}, then back at you, for rather longer.",
    turnToYou: "The Provost puts the mask back on. “Halloran. You'll come with us.”",
    taken: "“{s}. Stand up.” Two proctors take {s} by the arms. {s} is still protesting at the door.",
    openWatching: "“The case remains open.” The Provost looks at no one in particular, which in this hall means you.",
    misadventure: "“Misadventure.” The Provost doesn't sound as if he believes it, but the word goes in the book, and the book is what matters.",
    unsolved: "“The case remains open.” The year files out in silence. By supper, someone has made a joke about it.",
  },
  // the trial
  trial: {
    open: "A small room, a long table, three masks and the Provost. “You are accused of the death of {v}. The Academy does not mind killing. It minds being made a fool of.”",
    evidence: "The evidence:",
    innocent: "“I didn't do it.” You say it plainly, and you look each mask in the eye-holes.",
    blame: "“You want the one who did it? Ask {s}.”",
    confess: "“I did it.” The relief is the worst part.",
    acquitted: "A long silence. “Not proven.” They let you go. Nobody in the corridor will meet your eye. −10 merit, for the trouble.",
    blamedFree: "The masks confer. “{s}, then.” They send for {s}. You are walked to the door, and told to forget this room. −10 merit, for the trouble.",
    guilty: "“Found.” The word falls like a latch.",
  },
  arrest: "Two proctors are waiting for you, lanterns lit in broad daylight, which is how you know.",
  ending: {
    hanged: { title: "Found", text: "You are hanged at dawn on the gallows behind the chapel for the death of {v}. The year watches from the windows. Your name goes on the Tally Stone before noon, cut sharp enough to catch a fingernail." },
    confessed: { title: "Confessed", text: "You confessed to the death of {v}. They hang you at dawn. The Provost, who has seen many, says it was the most sensible thing a Halloran has done in years." },
    killed: { title: "Unseen", text: "{h} came for you a second time, and this time finished it. Your body is found in the morning. The inquest is short. Nobody is hanged. Unseen is unjudged." },
  },
  // grief
  grief: {
    plain: ["{o} is dead. Did you know? I keep forgetting, and then remembering.", "They've taken {o}'s things out of the room already. Already."],
    blame: ["{o} is dead, and people are saying your name. Are they wrong?", "Get away from me. I know what they're saying about you and {o}."],
    hanged: ["They hanged {o}. I don't care what they say {they} did."],
  },
  // being hunted
  warn: [
    "Halloran. Watch yourself. {h} has been asking which room is yours, and what time you go to bed.",
    "I shouldn't say. But {hfirst} has been talking about you, and not the way people talk. Don't go about alone.",
  ],
  noteWarned: "Means you harm. ({w} warned you.)",
  ambush: {
    open: ["Halloran. Nobody's watching. Did you notice?", "Alone again. You make it so easy.", "It's nothing personal. Well. It is, a bit."],
    how: "Tap while the mark is in the gold, three times, before they land three.",
    ranAway: "You run, and don't stop until there are lights and people. Behind you, nobody follows. Not yet.",
    caught: "You run. You don't get far.",
    won: "{h} is on the ground, winded, the knife out of reach, staring up at you.",
    lost: ["The flagstones are cold against your cheek. {h} stands over you a moment, breathing hard, then footsteps, someone shouting, and {h} is gone.", "You wake in the infirmary with your side stitched and the Warden sitting at the end of the bed. “Fell on the stairs,” the Warden says. It isn't a question."],
  },
  finished: "You finish it. {h} meant to do the same to you; that's what you'll tell yourself, later, and it'll be true.",
  letGo: "You let {h} go. {h} scrambles up and runs, and won't come near you again, if {h} has any sense.",
  infirmary: ["You lose the rest of the day to the infirmary's sour sheets and the Warden's silence. They let you out at dawn, stiff and stitched."],
  // duels
  challenge: ["“You and me. The ring. Now.”", "“I'm tired of talking to you. Let's settle it in the ring.”"],
  challenged: ["Halloran. The ring. You and me, in front of everyone. Unless you're afraid.", "I challenge you. Three touches. Let's see what Halloran blood is made of."],
  duelYes: ["Gladly.", "Finally.", "I was hoping you'd ask."],
  duelNo: ["No. I don't fight for your amusement.", "Find someone else to impress, Halloran.", "Not today. Not with you."],
  ringOpen: "The Master-at-Arms chalks a circle on the flagstones and hands you each a blunted blade. A crowd gathers faster than seems possible. {s} rolls their shoulders, and doesn't take their eyes off you.",
  duelWon: "Three touches. {s} stays down a moment longer than necessary. The crowd remembers that, too.",
  duelLost: "Three touches against you. {s} offers you a hand up, which is worse.",
};
