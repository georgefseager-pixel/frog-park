// What people say. Short, and not always helpful.
const LINES = {
  door: ['Front’s quicker. Round the back’s quieter.', 'Right. In, out, nobody singing.', 'After you. No, really.', 'If anyone asks, we work here.', 'Bags open. Mouths shut.', 'I used to walk past this every day.', 'Lights are off. Everyone’s lights are off.'],
  again: ['Just how we left it.', 'Back again. Nobody’s tidied up.', 'Same place, same smell. We know the way.', 'We never did finish in here.'],
  changed: ['That door was shut when we left.', 'Somebody’s been in since. Or something.', 'Listen. That’s new.'],
  brace: ['In the doorway. One at a time, if they’ve any manners.', 'Let them come to us.', 'Shoulder to shoulder. Mind my bad one.'],
  mine: ['Right. That’s ours.', 'Both bolts. And a wardrobe, to be sure.', 'I’m having the room with the curtains.', 'Somebody write our name on something.', 'First one to find a kettle wins.', 'I’ve never owned property in London before.'],
  all: ['That’s every room. Nobody home but us.', 'Clear. Say it with me. Clear.', 'I’ve looked behind every door in this place. Twice.'],
  one: ['One way in. Same way out.', 'Only the one door. I don’t love that.', 'Just the front, then. Like customers.'],
  asleep: ['Don’t. Move. It hasn’t seen us.', 'It’s just standing there. Facing the wall.', 'Shh. It’s asleep. Or whatever they do.', 'We could just… go round it.', 'Quiet hands. Quiet feet.'],
  asleeps: ['There’s {n} of them. All facing the wall.', '{N}. None of them looking. Yet.', 'Nobody sneeze. There’s {n}.'],
  dead: ['It’s seen us.', 'It’s up. It’s up!', 'Well, it knows we’re here.', 'Move or hit it. Pick one.'],
  deads: ['{N} of them, and they’ve seen us.', 'That’s {n}. That’s too many for a hello.', '{N}. Door. Now.'],
  prize: ['Oh, now that’s worth the walk.', 'Hello. What have we here?', 'Tell me that isn’t locked.', 'That. That’s coming home with us.'],
  loot: ['Dibs.', 'Somebody left in a hurry.', 'This’ll do nicely.', 'Better than nothing. A lot better.', 'Take it. They won’t mind.', 'Quick as you like.'],
  empty: ['Nothing. Not even a biscuit.', 'Somebody’s had this place already.', 'Dust and a calendar.', 'Empty. Next.', 'Well, it’s warm.'],
  clear: ['That’s that, then.', 'Sorry, love.', 'Everyone still got all their fingers?', 'I’m going to be sick. In a minute.', 'Don’t look at the name badge.'],
  grab: ['It’s got my sleeve!', 'Get off, get OFF—', 'Too close, too close.', 'That was my good coat.'],
  street: ['They’ve heard that. They’re coming up the road.', 'That’s us made enough noise. Company.', 'Listen. That’s the front door.', 'Out. Out, out, out.'],
  wake: ['Something just moved.', 'Did you hear that? It heard us.', 'That’s torn it.'],
  force: ['Mind your toes.', 'Subtle.', 'That’ll have woken Kent.', 'Open sesame.'],
  full: ['I can’t carry any more.', 'Bags are full. Swap something, or go.', 'My arms only do this much.'],
  hurt: ['I’m fine. I’m not fine. Keep going.', 'It got me. It GOT me.', 'Is that a lot of blood? That’s a lot of blood.', 'Ow. Ow, ow, ow.'],
  bitten: ['It bit me. It actually bit me.', 'That’s teeth. That’s teeth marks. Don’t look at it.', 'It got my arm. I think it got my arm.'],
  wedge: ['That’ll hold a minute.', 'Shove that chair under it.', 'Lean on it!'],
  burst: ['Door’s gone!', 'They’re through!'],
  hear: ['There’s something through there.', 'Listen. That wall’s breathing.', 'I’d not go in there. I mean, we will.'],
  out: ['Go, go, go.', 'Home. Don’t run. All right, run a bit.', 'And breathe.'],
  // on the road
  walk: ['Stay off the main road.', 'I’ve never heard {st} this quiet.', 'Past the bus. Not through the bus.', 'Somebody’s left their washing out.', 'If we’d had this traffic before, I’d have cycled.', 'There’s a fox watching us. He looks well.', '{st}. I had a terrible date on {st}.', 'Keep left. Old habits.'],
  decoy: ['This way! That’s it. Mind the kerb.', 'Come on. Keep up. Not that much.', 'Dinner! Dinner’s this way!', 'It’s like walking somebody else’s dog.'],
  decoyed: ['That’s far enough. Quiet now.', 'Lost them. Home, by the back.', 'They’re still going. Bless them.'],
  took: ['More front doors than I’ve had hot dinners.', 'I’ve never had a key to anything round here.', 'Ours. Say it again. Ours.'],
  round: ['There’s a crowd on {st}. We’re going round.', 'Not that way. {st}’s full of them.', '{N} on {st}. Round the back, quick.', 'They’re all over {st}. Left here instead.'],
  heavy: ['My arms are going to fall off. Worth it.', 'Nearly there. Don’t drop the tins.', 'I’d kill for a trolley.', 'Whoever’s on the door better open it.'],
  light: ['We’ll say we were looking.', 'Don’t say anything when we get in.', 'Well, we’ve had a nice walk.'],
  // when they get in
  dinner: ['That’s dinner. Somebody else is cooking.', 'There’s pudding in there. I’m not saying who carried it.', 'Look at that. Actual tins. With labels.'],
  back: ['You should see the state of it out there.', 'Put the kettle on. Metaphorically.', 'We’re back. All of us. Count if you like.', 'Shut the door. Shut the door!'],
  notyet: ['It’s not ours yet.', 'We’ll have it next time.', 'It’s bigger than it looks.'],
  ran: ['It was ours for about a minute.', 'There were too many of them. Sorry.', 'We’d done every room. Every room.'],
  thin: ['It’s not much.', 'Don’t look at me like that. It was empty.', 'We tried.'],
  bloody: ['Somebody get a towel. A dark one.', 'Don’t fuss. All right, fuss a bit.', 'Sit down before you fall down.'],
  lost: ['I couldn’t get to them. I tried. I couldn’t.', 'Don’t ask me about it.', 'They told me to run.'],
  morning: ['Everyone’s up. Everyone’s still here.', 'I slept. I don’t know how.', 'Tea. If you can call it that.'],
  // somebody you find
  found: ['Don’t. Please. I’m not one of them. I’m {name}. I’m {job}.', 'Are you real? Say something. Say something normal.', 'Took you long enough. Is anyone else out there?', 'I’ve been in here since it started. I’ve talked to that mop.'],
  thanks: ['I can work. I’ll carry anything.', 'Does it have a door? A door that shuts?', 'I won’t be any trouble. I’ll be a bit of trouble.'],
  // at home, to nobody in particular
  atwatch: ['Nothing. Lovely, lovely nothing.', 'That one’s wearing my old school tie.', 'There’s a light on, over there. There. No. Gone.', 'I can see my flat from here. The roof of it.', 'Pigeon. Pigeon. Pigeon. Not a pigeon.', 'If that bus moves I’m resigning.'],
  atrest: ['Five minutes. Then I’ll be useful.', 'Does anyone else miss adverts?', 'I had tickets for something. I can’t think what.', 'This mug says World’s Best Dad. I’m keeping it.', 'Somebody’s got to rest. I’ve volunteered.', 'I keep checking my phone. It’s been dead for days.'],
  atboil: ['It’s brown, but it’s hot and brown.', 'A watched pot. Go on, then.', 'I’m calling it soup.', 'That’s the frog out. Now it’s drinkable.', 'Give it another minute. And then another.'],
  atboard: ['Mind your thumbs. I didn’t.', 'That’s not coming off. Unless it does.', 'I used to pay a man to do this.', 'Pass me the long one. The other long one.', 'If this holds I’m having it on my gravestone.'],
  atfit: ['Who puts wallpaper on wallpaper?', 'It’ll look like something in a minute.', 'I’ve found forty takeaway menus and no screws.', 'Left a bit. No. My left.', 'This is going to be lovely. Lovely-ish.'],
  atwall: ['Hold that end. That’s the wrong end.', 'Cars, sofas, somebody’s piano. It’s a good wall.', 'If they want in, they can go round.', 'It leans, but it leans outwards.'],
  atout: ['It’s nearly nice, this. If you don’t look up.', 'I keep expecting somebody to ask for my ticket.', 'Somebody had window boxes. I’m watering them.', 'You can hear birds. When did we get birds back?', 'I used to hate my neighbours. You lot are all right.', 'Do you think there’s anyone left in Kent?', 'Same time tomorrow? Ha.', 'I’d give a finger for a coffee. Not a good finger.', 'First thing I’ll do after this is absolutely nothing.', 'We should put a table out here. Eat like people.'],
  looked: ['I drew it on my arm. Every road, every way out.', 'It goes on. It just goes on. But we know it now.', 'There’s shops nobody’s touched. I counted.', 'Quiet, mostly. I don’t trust quiet, but quiet.'],
  attired: ['I’m fine. I’ve been standing asleep.', 'What day is it? Don’t tell me.', 'My eyes keep closing one at a time.'],
  athungry: ['I could eat the wallpaper.', 'Was that my stomach or the door?', 'Don’t say the word toast.'],
  athurt: ['It only hurts when I’m awake.', 'Is it meant to be that colour?', 'I’ve had worse. I haven’t, actually.'],
  atnight: ['Did you hear that? No. Good.', 'It’s quieter when it’s dark. I don’t like it.', 'If somebody talks about boats in their sleep again, I’m moving out.'],
  atapart: ['Is it raining out there? I can’t see from in here.', 'I spy with my little eye. A box. Another box.', 'I’m fine in here. It’s fine. It’s a nice box room.', 'Knock if anything interesting happens.'],
  atill: ['Is it hot, or is it me? It’s me.', 'Tell my boss I’m not coming in.', 'Don’t come any closer. Actually, do. No. Don’t.'],
  atlow: ['What’s the point of doing the washing up?', 'I’m all right. I’m just sitting.', 'I counted the ceiling tiles again. Same number.', 'Leave me be a minute.'],
  atgrief: ['{name} would’ve hated this tea.', 'I keep thinking I can hear {name} on the stairs.', 'That was {name}’s chair.', 'I went to tell {name} something. Then I remembered.'],
  atclose: ['Save me a seat.', 'I’ve saved you the good blanket. Don’t tell the others.', 'You snore. I’ve decided I don’t mind.'],
  dog: ['All ribs. It’s looking at the bags.']
};
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
let recent = [];
export function line(key, v = {}) {
  const all = LINES[(v.n || 0) > 1 && LINES[key + 's'] ? key + 's' : key] || [], left = all.filter(l => !recent.includes(l)), l = (left.length ? left : all)[Math.floor(Math.random() * (left.length || all.length))] || ''; recent = [l, ...recent].slice(0, 34);
  const n = v.n < 10 ? WORDS[v.n] : 'a lot'; return l.replace(/\{(\w+)\}/g, (_, k) => k === 'n' ? n : k === 'N' ? n[0].toUpperCase() + n.slice(1) : v[k] ?? '').replace(/^\w/, c => c.toUpperCase());
}
