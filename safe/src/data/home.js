// What people say in the S.A.F.E. House: when they're picked up (held), put down in a room, when the siren goes, and first thing in the day if part of the city has no lights left (dark). One of each list is picked.
export const CHAT = {
  rabbit: {
    dark: ["Another one we didn't get to.", 'Give me ten minutes and a torch.'],
    held: ['Put me DOWN.', 'I have LEGS.', 'I will bite you.'], rest: ['Boots are going on the table.', 'Finally.'], office: ["What've I done now?", "I didn't do it. What was it?"], med: ["It's a scratch.", "I'm fine. This is fine."],
    train: ["Who's holding the bag?", 'This is the good room.'], shop: ['Does it explode? It should.', 'Pass me the big hammer.'], lab: ['Can I poke it?', "It's looking at me funny."], siren: ['FINALLY.', 'Go, go, GO.'],
  },
  frog: {
    dark: ["You used to be able to see all of it from here.", 'Somebody ought to do something. Us, I suppose.'],
    held: ['I say. Steady on.', 'Mind the hair.', 'One usually asks.'], rest: ['Now, where was I? Chapter nine.', 'My chair, I think.'], office: ['Is this about my father?', 'You wanted a word?'], med: ['Do be gentle.', "It only hurts when I'm spoken to."],
    train: ['In these shoes?', 'If I must perspire.'], shop: ['Which end does one hold?', "I'll supervise."], lab: ['What a horrible little thing.', 'Is it supposed to do that?'], siren: ['Ah. So much for chapter nine.', 'After you, everybody.'],
  },
  lizard: {
    dark: ["Um. It's really dark out there.", "I left my lamp on. In case anybody's lost."],
    held: ["Um. Sorry. I'm heavy.", "Um. Please don't drop me."], rest: ["I'll just sit here. Out of the way."], office: ['Um. Am I in trouble?', 'I can come back later.'], med: ["Sorry. I've bent the bed.", 'Other people can go first.'],
    train: ["I'll try not to break this one."], shop: ["I like it in here. It's quiet.", 'Um. I brought my own hammer.'], lab: ['Sorry, little thing.', "I won't touch anything."], siren: ["Um. I think that's us.", 'Everybody get behind me.'],
  },
  doctor: {
    dark: ["They spread faster in the dark. I've got a graph.", "We're going back for them, aren't we?"],
    held: ['Ooh. Is this for science?', 'My notes! Mind my notes!'], rest: ["I'll just finish writing this up."], office: ["I've brought slides."], med: ["I'm on the wrong side of this.", 'Nobody look at my chart.'],
    train: ["I've read about this.", 'Is my heart meant to do that?'], shop: ["I've got a theory about glue.", "Hold this. Don't breathe on it."], lab: ["Oh, you're GORGEOUS.", 'Best room in the house.'], siren: ['I only needed five more minutes!', "Who's had my bandages?"],
  },
  wasp: {
    dark: ["All those windows, and nobody in.", "We'll get it back, dears."],
    held: ['Oh! Hello, dear.', 'Mind your back, love.'], rest: ["I'll put the kettle on.", "Who's for a biscuit?"], office: ["I've brought you a tea.", 'You look tired, dear.'], med: ["I'm not one to make a fuss."],
    train: ["I'll be gentle with it.", "It won't hear me coming."], shop: ["Let's see what wants mending."], lab: ['Somebody ought to dust in here.', 'Now, where do they keep the heart?'], siren: ['Coats on, everybody.', "I'll leave the light on."],
  },
  shark: {
    dark: ["I don't like it when the lights go out.", 'We can get it back. Can we get it back?'],
    held: ['Whoa! Hi!', "Careful. I'm mid-toast."], rest: ['Anybody want the crusts?', 'Is there any jam?'], office: ['Can I bring my toast?', 'Is it a good chat or a bad chat?'], med: ["It's all right. I'm brave."],
    train: ["I'll go easy on it.", 'Look how heavy THIS one is.'], shop: ["Sanding's very calming.", "Can I paint it when it's done?"], lab: ["Aw. It's got little hands.", 'Is it sad? It looks sad.'], siren: ["I'm bringing the toast.", 'Come on, team!'],
  },
  alien: {
    dark: ["I can hear them from up here.", "I like the dark. Not like this."],
    held: ['No. Nope. Put me back.', 'I was ASLEEP.'], rest: ['Wake me up never.', "Don't sit on me."], office: ['Could this have been a message?', 'Is it about people?'], med: ['A bed. You can all go now.', 'Does this one recline?'],
    train: ['Exercise. How awful.', "I'm sweating. I hate it."], shop: ["Nobody talk to me while I'm soldering.", "I've already fixed it in my head."], lab: ['It gets its own tank. Lucky.', 'Same, mate. Same.'], siren: ["It's LOUD.", "Can't it be tomorrow?"],
  },
  ghost: {
    dark: ["I'd make a joke, but look at it.", 'Somebody forgot to pay the bill. ...Too soon?'],
    held: ['Wheee.', "You'll never prove it was me."], rest: ['Nobody check the kettle.', "I'm only leaning."], office: ['Whatever they told you, it was funny.', 'Nice desk. Shame if it went missing.'], med: ["Who wants to sign my bandage?"],
    train: ["I've put a face on the bag.", 'Does running away count?'], shop: ["It's not a bomb. It's a surprise.", 'Who wants to press the button?'], lab: ['What if I tap the glass?', 'Can we keep it?'], siren: ["That one wasn't me.", 'Showtime.'],
  },
};
// the same, from somebody you've got as close to as you can. Said about half the time, when you pick them up or put them down in your office
export const DEAR = {
  rabbit: { friend: ['Put me down, or I tell everybody your middle name.', 'Oi. Best friends ASK.'], more: ["...Go on, then. Don't let them see.", 'You could just hold my hand.'] },
  frog: { friend: ['Ah. You again. Good.', 'Mind the hair. Friends may mind it for me.'], more: ['One could get used to this.', "People are looking. Let them."] },
  lizard: { friend: ["Um. Hello. It's you."], more: ['Um. Hi.', "You don't have to put me down yet."] },
  doctor: { friend: ['Best friend! Mind my notes!'], more: ['Nineteen beats. Every time.', "I'm adding this to the graph."] },
  wasp: { friend: ["Oh, it's you, dear. Lovely.", 'Have you had your dinner?'], more: ['Cold hands, dear. Come here.', 'I heard you coming, for once.'] },
  shark: { friend: ['Best friend!', 'I saved you the end bit.'], more: ['I could carry YOU, you know.', 'Hello, you.'] },
  alien: { friend: ['Fine. But only you.'], more: ["...Don't put me down.", 'Five more minutes. You as well.'] },
  ghost: { friend: ['All right, best friend. Check your pockets.'], more: ['Missed me, did you?', 'Still got your watch.'] },
};
