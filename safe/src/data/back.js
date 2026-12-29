// Somebody's been found, and walks back in. Each of them has two ways of coming through the door, something to say to
// everybody else (only used if that person's alive), how they hear that somebody isn't, and a last word.
// A line is [who, words, mood], the same as story.js. {who} {he} {him} is the person who's gone, {street} is where, {days} is how long they've been missing.
import { whereabouts } from './places.js'; import { SQUAD } from './units.js'; import { WORDS } from './chatter.js';

export const BACK = {
  rabbit: {
    in: [
      [['rabbit', "What? Stop staring. I'm back.", 'casual'], ['you', "Rae. You've been missing for {days}."], ['rabbit', "I wasn't missing. I was busy.", 'casual'], ['you', 'Doing what?'], ['rabbit', 'Them.', 'happy']],
      [['rabbit', "Who's had my locker open?", 'upset'], ['you', 'Welcome back, Rae.'], ['rabbit', "So it's YOU that's been shouting in my ear.", 'casual'], ['you', '{you}. New commander.'], ['rabbit', 'The last one did five days.', 'casual'], ['you', "I'm planning on longer.", 'happy']],
    ],
    to: {
      frog: [['frog', "We'd only just got used to the quiet.", 'casual'], ['rabbit', 'Missed you too, posh boy.', 'happy']],
      wasp: [['wasp', "You're bleeding on the rug, love.", 'upset'], ['rabbit', "It's mostly not mine.", 'casual'], ['wasp', "Sit. I'll find a cloth.", 'casual']],
      shark: [['shark', 'RAE! Come here!', 'happy'], ['rabbit', "Don't you dare hug me. Doug. DOUG.", 'upset'], ['shark', 'Too late.', 'happy']],
      alien: [['alien', 'I saw you on the cameras. You kicked a bus.', 'casual'], ['rabbit', 'It was in the way.', 'casual']],
      ghost: [['ghost', 'I kept your locker exactly how you left it.', 'happy'], ['rabbit', '...What did you do to my locker?', 'upset']],
      lizard: [['lizard', 'Um. I kept some dinner back for you. Every night.', 'casual'], ['rabbit', "...Cheers, Lizard. That's. Yeah. Cheers.", 'happy']],
      doctor: [['doctor', 'Let me see that arm.', 'upset'], ['rabbit', "It's fine, Doc.", 'casual'], ['doctor', "Not a doctor. And it's not fine, it's GREEN.", 'upset']],
    },
    gone: [['rabbit', "Where's {who}?", 'casual'], ['you', '{He} died on {street}.', 'upset'], ['rabbit', '...Right. Which one of them did it? I want to know which one.', 'upset']],
    out: [[['rabbit', 'So when do we go out again?', 'happy']], [['rabbit', "Nobody say anything nice. I'm going to bed.", 'casual']]],
  },
  frog: {
    in: [
      [['frog', "Do forgive the state of me. I've been living on a roof.", 'casual'], ['you', 'For how long?'], ['frog', '{days}. The view was tremendous. The plumbing was not.', 'happy'], ['you', "We haven't met properly. I'm {you}."], ['frog', 'Freddie Fraygill. You may have heard of my father.', 'casual'], ['you', "I've heard of you."], ['frog', '...Have you, really?', 'happy']],
      [['frog', 'I counted forty-one of them from up there. I had forty shots.', 'casual'], ['you', 'And the last one?'], ['frog', 'I dropped a chimney on it.', 'happy'], ['you', 'Good to have you, Freddie.', 'happy']],
    ],
    to: {
      rabbit: [['rabbit', "Oh, good. The silver spoon's back.", 'casual'], ['frog', 'You missed me.', 'happy'], ['rabbit', 'I missed having somebody to blame.', 'happy']],
      wasp: [['wasp', "Your jumper's got a hole in it.", 'upset'], ['frog', "It's a bite.", 'casual'], ['wasp', "Then I'll darn it with something stronger.", 'casual']],
      shark: [['shark', 'Freddie! We thought you were dead!', 'upset'], ['frog', 'So did I, for most of last night.', 'casual']],
      alien: [['alien', 'I could see you up there the whole time. You looked ridiculous.', 'casual'], ['frog', 'You might have sent somebody.', 'upset'], ['alien', 'I did. It took ages. I kept checking.', 'upset']],
      ghost: [['ghost', "I've been borrowing your good pillow.", 'happy'], ['frog', '...Burn it.', 'upset']],
      lizard: [['lizard', 'I looked after your rifle case. I dusted it.', 'casual'], ['frog', "Gregor, you're a gentleman. There are so few of us left.", 'happy']],
      doctor: [['doctor', 'Bruising, a fever and you smell of pigeons. This is brilliant.', 'happy'], ['frog', "I'm so pleased for you.", 'casual']],
    },
    gone: [['frog', "I don't see {who}.", 'casual'], ['you', 'We lost {him}. On {street}.', 'upset'], ['frog', "...I see. There was something I'd meant to say to {him}.", 'upset']],
    out: [[['frog', 'Well, then. After you, everybody.', 'happy']], [['frog', 'I shall need a bath, a sandwich and a rifle. In that order.', 'casual']]],
  },
  wasp: {
    in: [
      [['wasp', "I'm so sorry I'm late.", 'casual'], ['you', "You've been out there for {days}."], ['wasp', "Yes. I did try to ring, but everything's broken.", 'upset'], ['you', 'How many of them were there?'], ['wasp', "I'd rather not say in front of everybody.", 'casual']],
      [['you', "Where's Beatrix? She was right behind the van."], ['wasp', "I've been stood here for five minutes, dear. I didn't like to interrupt.", 'casual'], ['you', '...Welcome back.', 'happy'], ['wasp', "And you're the voice on the radio. How do you take your tea?", 'happy']],
    ],
    to: {
      rabbit: [['rabbit', "Bea! You're all right!", 'happy'], ['wasp', "Of course I am. You've not been eating.", 'upset'], ['rabbit', "Don't start.", 'happy']],
      frog: [['frog', "Thank God. I've had to make my own tea.", 'upset'], ['wasp', 'Oh, you poor thing.', 'happy']],
      shark: [['shark', "Nobody's sat in your chair. I wouldn't let them.", 'happy'], ['wasp', "You're a dear. Come here, you've toast on your chin.", 'happy']],
      alien: [['alien', "You could've answered your radio.", 'upset'], ['wasp', 'Were you worried, sweetheart?', 'happy'], ['alien', 'No. ...Yes. Obviously.', 'upset']],
      ghost: [['ghost', 'I looked after your teapot.', 'happy'], ['wasp', 'Where is it, Jensen?', 'casual'], ['ghost', '...I looked after MOST of your teapot.', 'upset']],
      lizard: [['lizard', 'I kept your mug warm. I kept filling it up. In case.', 'casual'], ['wasp', 'For {days}?', 'upset'], ['lizard', 'I knew you were coming back.', 'happy']],
      doctor: [['doctor', 'No injuries? Nothing? Not even a scratch?', 'upset'], ['wasp', 'I did bump my elbow.', 'casual'], ['doctor', 'Ooh. Show me.', 'happy']],
    },
    gone: [['wasp', 'We seem to be one short. Where is {who}?', 'casual'], ['you', "{He} didn't come home, Beatrix.", 'upset'], ['wasp', 'Oh. Oh, no. ...Sit down, all of you. Sit down. Let me look after you.', 'upset']],
    out: [[['wasp', "Now then. Who's hungry?", 'happy']], [['wasp', "It's so nice to be home. Shall we go and get them?", 'happy']]],
  },
  shark: {
    in: [
      [['shark', "Hello! Is it all right if I come in? I'm a bit messy.", 'casual'], ['you', 'Is any of that yours?'], ['shark', 'The boots are.', 'casual'], ['you', 'Good to have you back, Doug.', 'happy'], ['shark', 'Have we met? Before tonight, I mean. I feel like you know me.', 'casual'], ['you', "I'm {you}. I'm in charge. Let's start there."]],
      [['shark', 'I held a door shut for {days}.', 'casual'], ['you', 'On your own?'], ['shark', 'There were people behind it. So, yeah.', 'casual'], ['you', 'They all got out, Doug. Every one of them.', 'happy'], ['shark', "Oh. Oh, that's good. I'm going to sit on the floor for a bit.", 'happy']],
    ],
    to: {
      rabbit: [['rabbit', 'Look at the STATE of you. Get in here.', 'happy'], ['shark', "Rae! You're hugging me!", 'happy'], ['rabbit', "I'm checking for broken ribs. Shut up.", 'casual']],
      frog: [['frog', "You've lost weight, old man.", 'upset'], ['shark', 'I ran out of bread.', 'upset'], ['frog', 'Somebody fetch this man a loaf.', 'casual']],
      wasp: [['wasp', 'There you are. Let me look at you.', 'happy'], ['shark', "I'm all right, Bea.", 'happy'], ['wasp', "You're standing on one leg, dear.", 'casual']],
      alien: [['alien', "It's been really quiet. I hated it.", 'casual'], ['shark', 'You hate noise.', 'casual'], ['alien', "I know. It's very annoying.", 'upset']],
      ghost: [['ghost', "I haven't touched your bread.", 'happy'], ['shark', "There isn't any bread.", 'upset'], ['ghost', "No. There isn't any bread.", 'happy']],
      lizard: [['lizard', '...Hello, Doug.', 'happy'], ['shark', 'Hello, mate.', 'happy'], ['lizard', "I'm really glad. That's all. I'm just really glad.", 'happy']],
      doctor: [['doctor', "Nineteen stitches! That's a new record!", 'happy'], ['shark', 'Do I get a sticker?', 'happy'], ['doctor', 'You get TWO.', 'happy']],
    },
    gone: [['shark', "Where's {who}? I want to say hello.", 'happy'], ['you', 'Doug. We lost {him}, on {street}.', 'upset'], ['shark', '...But {he} was fine. {He} was fine when I left.', 'upset']],
    out: [[['shark', 'Right. Who needs something heavy lifting?', 'happy']], [['shark', "It's nice to be somewhere with a door I don't have to hold.", 'happy']]],
  },
  alien: {
    in: [
      [['alien', "Hi. I'm back. Please don't make it a thing.", 'casual'], ['you', "We're all very pleased to see you, Robin.", 'happy'], ['alien', "That's a thing. You're making it a thing.", 'upset'], ['you', "I'm {you}."], ['alien', "I know. I've been listening to you on the radio for {days}. You're all right.", 'casual']],
      [['alien', 'Do you know how long I was up that phone mast?', 'upset'], ['you', 'How long?'], ['alien', '{days}. I had four percent battery and half a cereal bar.', 'upset'], ['you', 'You kept the signal going the whole time.', 'happy'], ['alien', "Well. Yeah. You'd all have died.", 'casual']],
    ],
    to: {
      rabbit: [['rabbit', 'You stayed OUTSIDE? On PURPOSE?', 'happy'], ['alien', "Don't tell anyone.", 'casual']],
      frog: [['frog', "We've been frightfully lost without you.", 'casual'], ['alien', 'I know. I watched you go down the same street three times.', 'happy']],
      wasp: [['wasp', 'Blanket, hot chocolate, headphones. All on your chair.', 'happy'], ['alien', '...I might cry. Nobody look.', 'upset']],
      shark: [['shark', 'Can I hug you?', 'happy'], ['alien', "One second. ...Okay, that's one second.", 'casual'], ['shark', 'Best second of my week!', 'happy']],
      ghost: [['ghost', "Nobody's laughed at anything since you left.", 'happy'], ['alien', 'I never laughed.', 'casual'], ['ghost', 'You breathed out through your nose. I count that.', 'happy']],
      lizard: [['lizard', "I left your light on. So your room wasn't dark.", 'casual'], ['alien', "...That's the nicest thing anybody's ever done. Go away.", 'upset']],
      doctor: [['doctor', 'Is it true you can see body heat through a wall? Can I try?', 'happy'], ['alien', "I've been back a minute.", 'casual'], ['doctor', 'So in two minutes, then.', 'happy']],
    },
    gone: [['alien', 'I heard about {who}.', 'upset'], ['you', "I'm sorry, Robin.", 'upset'], ['alien', "I had the radio on. I couldn't turn it off.", 'upset']],
    out: [[['alien', 'Right. Sleep. Then war. In that order.', 'casual']], [['alien', 'I missed... the wifi. I missed the wifi.', 'happy']]],
  },
  ghost: {
    in: [
      [['ghost', "Nobody panic. I'm not a ghost.", 'happy'], ['you', 'Your callsign is Ghost.'], ['ghost', 'See? This one gets me.', 'happy'], ['you', 'Where have you been?'], ['ghost', 'In a wardrobe, with eleven of them outside. They never check the wardrobe.', 'casual']],
      [['ghost', 'Who left that bucket on the door?', 'upset'], ['you', 'You did. Before you went missing.'], ['ghost', "...That's quality. I got ME.", 'happy'], ['you', 'Welcome back, Jensen.'], ['ghost', "How d'you know it was me, though?", 'casual'], ['you', "I don't. Nothing's ever been proved.", 'happy']],
    ],
    to: {
      rabbit: [['rabbit', "Where's my other BOOT, Jensen?", 'upset'], ['ghost', 'I was gone for {days}! I nearly DIED!', 'happy'], ['rabbit', "WHERE'S MY BOOT?", 'upset']],
      frog: [['frog', "It's been blissfully calm.", 'casual'], ['ghost', 'You were bored out of your mind.', 'happy'], ['frog', '...Out of my mind.', 'upset']],
      wasp: [['wasp', "You're very pale, love.", 'upset'], ['ghost', "I'm fine, Bea. Honest. ...It was quite a small wardrobe.", 'upset']],
      shark: [['shark', "I told everybody you were joking. I said he'll jump out in a minute.", 'upset'], ['ghost', 'I was always going to jump out, big man.', 'happy']],
      alien: [['alien', '{days}. Not one message.', 'upset'], ['ghost', 'I was hiding, Rob.', 'casual'], ['alien', 'One. Message.', 'upset'], ['ghost', '...Sorry. I mean it.', 'upset']],
      lizard: [['lizard', "I've still got that thing you told me not to squeeze.", 'casual'], ['ghost', "You've been holding it for {days}?", 'upset'], ['lizard', 'You said not to.', 'casual']],
      doctor: [['doctor', "Are you hurt, or are you joking? I can't always tell.", 'upset'], ['ghost', 'Bit of both, Doctor.', 'happy'], ['doctor', 'Not yet. Sit down.', 'casual']],
    },
    gone: [['ghost', "Go on, then. Where's {who} hiding?", 'happy'], ['you', 'Jensen. {He} died, on {street}.', 'upset'], ['ghost', "...No. That's not... Right. Okay. Right.", 'upset']],
    out: [[['ghost', 'If anybody finds a round thing in the kitchen, leave it alone.', 'happy']], [['ghost', "It's good to be home. I've been SO well behaved.", 'happy']]],
  },
  lizard: {
    in: [
      [['lizard', 'Um. Hello. Sorry about the door.', 'casual'], ['you', 'What happened to the door?'], ['lizard', 'I knocked.', 'upset'], ['you', 'Good to see you, Gregor.', 'happy'], ['lizard', "You too. Um. I thought you'd be taller. From the radio.", 'casual'], ['you', "I'm {you}. Come and sit down.", 'happy']],
      [['lizard', 'There was a family, in a lift. I held the doors.', 'casual'], ['you', 'For how long?'], ['lizard', 'Till they stopped coming. My arms went to sleep before I did.', 'casual'], ['you', "They're safe. They asked after you.", 'happy'], ['lizard', "Did they? That's nice.", 'happy']],
    ],
    to: {
      rabbit: [['rabbit', 'LIZARD! Where have you BEEN?', 'upset'], ['lizard', 'Sorry, Rae.', 'upset'], ['rabbit', "Don't be SORRY. It was just... boring. Don't do it again.", 'casual']],
      frog: [['frog', "I say. You're bleeding, and you've brought flowers.", 'casual'], ['lizard', "They were in the road. I didn't want anybody to tread on them.", 'casual']],
      wasp: [['wasp', "Your blanket's washed, and your mug's where you left it.", 'happy'], ['lizard', '...Thank you, Beatrix. I thought about that mug a lot.', 'happy']],
      shark: [['shark', 'Mate.', 'happy'], ['lizard', 'Mate.', 'happy'], ['shark', "I'm not crying. It's the rain.", 'upset']],
      alien: [['alien', "You're dripping on my cables.", 'casual'], ['lizard', 'Sorry.', 'upset'], ['alien', "It's fine. Stay there. It's good. It's... good.", 'happy']],
      ghost: [['ghost', "I didn't put a bucket on your door. The whole time you were gone.", 'happy'], ['lizard', 'You can if you like.', 'casual'], ['ghost', 'Oh, thank GOODNESS.', 'happy']],
      doctor: [['doctor', 'When did you last sleep?', 'upset'], ['lizard', 'What day is it?', 'casual'], ['doctor', "That's a terrible answer.", 'upset']],
    },
    gone: [['lizard', "There's somebody missing. Isn't there?", 'upset'], ['you', '{who}. On {street}.', 'upset'], ['lizard', "I should have been there. I'd have stood in front of {him}.", 'upset']],
    out: [[['lizard', "I'll just stand here, if that's all right. I like it when everybody's talking.", 'happy']], [['lizard', "I'm ready. Whenever you want me.", 'casual']]],
  },
  doctor: {
    in: [
      [['doctor', "I've had the most WONDERFUL time.", 'happy'], ['you', "You've been trapped in a cellar for {days}."], ['doctor', "With a nest! I ran out of paper. Some of it's on my arm.", 'happy'], ['you', 'Welcome back, Doctor.', 'happy'], ['doctor', 'Not yet!', 'happy']],
      [['doctor', 'Does anybody need anything? Stitches? Anybody?', 'casual'], ['you', "You're the one who's been missing, Willow."], ['doctor', 'Oh. Was I? There were people hurt. It was only going to be an hour.', 'casual'], ['you', 'You treated thirty people.', 'happy'], ['doctor', 'Thirty-one. ...It should have been thirty-two.', 'upset']],
    ],
    to: {
      rabbit: [['rabbit', 'Doc! Look, I did my own stitches!', 'happy'], ['doctor', 'With WHAT?', 'upset'], ['rabbit', '...String.', 'casual']],
      frog: [['frog', "Nobody's corrected me for days. I've become insufferable.", 'casual'], ['doctor', 'You were always insufferable.', 'happy'], ['frog', 'There she is.', 'happy']],
      wasp: [['wasp', "You've lost one of your pencils.", 'casual'], ['doctor', "It's in an Ant.", 'happy'], ['wasp', 'Of course it is, dear.', 'casual']],
      shark: [['shark', 'I kept all my plasters on, like you said.', 'happy'], ['doctor', 'Doug, that was LAST week.', 'upset'], ['shark', "You didn't say when to stop!", 'upset']],
      alien: [['alien', 'Finally. Somebody who finishes my sentences.', 'happy'], ['doctor', 'Correctly.', 'happy'], ['alien', 'Correctly.', 'happy']],
      ghost: [['ghost', 'I drew a moustache on your skeleton. The one in the cupboard.', 'happy'], ['doctor', 'I know. I gave him the hat.', 'happy']],
      lizard: [['lizard', "I put your books in order. I hope it's the right order.", 'casual'], ['doctor', 'Is that by COLOUR?', 'upset'], ['lizard', 'They looked happier.', 'happy']],
    },
    gone: [['doctor', "Where's {who}? I've got a thing to show {him}.", 'happy'], ['you', 'Willow. We lost {him}, on {street}.', 'upset'], ['doctor', "But if I'd been... How long did it take? No. Don't tell me. Tell me later.", 'upset']],
    out: [[['doctor', "Right! Who's first? Sleeves up, everybody.", 'happy']], [['doctor', "I'll put the kettle on. I've got SO much to tell you about mandibles.", 'happy']]],
  },
};
// more than two gone, and it isn't one person they ask about
const FEW = [["Is this everybody? Where's everybody else?", 'upset'], ['you', 'This is everybody.', 'upset'], ['...', 'upset']];
// afterwards, when it's only the two of them. The first is the first time anybody ever comes back, right after the commander has watched them die
export const GRUB = {
  first: [['you', '...', 'upset'], ['grub', "You're crying.", 'neutral'], ['you', "I'm not. It's good to see {him}, that's all.", 'happy'], ['grub', "{He} doesn't know you saw {him} die.", 'upset'], ['you', "No. And that's how it's staying."]],
  after: [
    [['grub', "I like it when there's more of them.", 'happy'], ['you', 'So do I.', 'happy']],
    [['grub', 'You knew what {he} was going to say. Your face did.', 'neutral'], ['you', "I'll work on my face.", 'happy']],
    [['grub', 'Does it get easier? Meeting them again?', 'neutral'], ['you', 'No. It gets better, though.', 'happy']],
    [['grub', '{He} feels warm. They all do, when somebody comes back.', 'happy']],
  ],
};

const NUM = ['', 'a whole day', 'two days', 'three days', 'four days', 'five days', 'six days', 'seven days', 'eight days'], up = s => s.replace(/^./, c => c.toUpperCase());
// kind: who's back. mates: who's alive to see it. gone: [{ kind, street }], the latest one last. first: nobody has ever come back before
export function welcome(kind, { mates = [], gone = [], night = 2, first = false, rand = Math.random } = {}) {
  const B = BACK[kind], one = l => l[Math.floor(rand() * l.length)], mix = [...mates].filter(m => m !== kind).sort(() => rand() - 0.5), last = gone.at(-1), words = k => WORDS[SQUAD[k].name];
  const fill = k => ([who, s, mood]) => { const w = k && words(k); return [who, up(whereabouts(s, last?.street || 'the street').replaceAll('{days}', NUM[Math.min(8, Math.max(1, night))]).replaceAll('{who}', k ? SQUAD[k].name : '').replaceAll('{he}', w?.[0]).replaceAll('{him}', w?.[1]).replaceAll('{He}', w && up(w[0]))), mood || (who === 'you' ? 'neutral' : 'casual')]; };
  const door = one(B.in), lines = [{ place: ['Back at base', `${SQUAD[kind].name} is home`] }, ...door.map(fill())]; for (const m of mix.slice(0, last || first || door.length > 5 ? 1 : 2)) lines.push(...B.to[m].map(fill()));
  if (gone.length > 2) lines.push(...FEW.map(l => l.length === 3 ? l : [kind, ...l])); else if (last) lines.push(...B.gone.map(fill(last.kind)));
  lines.push(...one(B.out).map(fill())); if (first) lines.push({ pause: 1 }, ...GRUB.first.map(fill(kind))); else if (rand() < 0.35) lines.push({ pause: 1 }, ...one(GRUB.after).map(fill(kind))); return { room: 'echo', grub: true, lines };
}
