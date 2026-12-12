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
