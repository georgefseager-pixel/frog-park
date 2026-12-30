// Everything Grub says in her shop. To change it, change the words: ['what she says', how she looks], where how she looks is neutral, happy or upset.
// She's out of her bubble in there because it's only the two of you. Keep them short: it all has to fit beside her on a small phone (tools/stall.mjs says if one doesn't).
// {n} is a number: how much more it costs than you've got, or how much EXP you came in with.
export const TALK = {
  // when you come in. first: the first time ever, going: there's a run going, rich, poor: you can or can't afford anything, all: you've bought everything
  first: [["I can come out when it's only you. Look around. It's all made of things you've already done.", 'happy']],
  rich: [['You came back. What do you want to be different?', 'neutral'], ["I've been practising. Pick something.", 'happy'], ["It's nicer out here. It's a bit cold, though.", 'neutral'], ['Everything you did is still in here. I kept it.', 'happy']],
  poor: [["There isn't much in here yet. You can look, though.", 'neutral'], ['Nothing you can have today. I still like it when you come.', 'happy'], ["It fills up when you're out there. I don't do anything. I just remember.", 'neutral']],
  going: [["This won't help the ones who are out there now. It'll help the next ones.", 'neutral'], ["They're waiting for you. You can have a quick look.", 'neutral']],
  all: [["That's everything. You'll have to do the rest yourselves.", 'happy'], ["There's nothing left. I looked behind me as well.", 'neutral']],
  // after a run. bad, good: how much it was worth, won: the Moth's dead
  bad: [["{n}. It's not much. It still counts.", 'neutral'], ['{n}. I kept all of it, even the sad bits.', 'upset'], ["{n}. You'll get further next time. You usually do.", 'neutral']],
  good: [['{n}. You got a long way in.', 'happy'], ["{n}. I can hardly hold it all.", 'happy']],
  won: [['{n}. You did it. And I still have to put you back.', 'upset'], ['{n}. I felt every one of those.', 'happy']],
  // straight after she's changed shape
  grown: [['Everything looks a bit lower down.', 'happy'], ['Do I sound different?', 'neutral']],
  // when you look at something: one list for each step of it. Tap it again and she says the next one
  look: {
    gift: [[["I can hold on to something small while everything else goes back.", 'neutral'], ["It's like holding my breath, only it's a helmet.", 'happy']],
      [["I've got lots of hands. I'd only been using the one.", 'happy']],
      [['There are things in the nest I know how to carry. They were made for somebody like me.', 'neutral'], ["Don't ask me what they're for.", 'upset']]],
    craft: [[["Everything they ever built here is still in my head. I'll leave some of it lying about.", 'neutral'], ["They think they're having an idea. It's me.", 'happy']],
      [["I've remembered some they never got to finish.", 'happy']],
      [["I know how the nest makes things. It isn't nice. It works, though.", 'upset'], ["You'll need a bigger bucket.", 'neutral']]],
    undo: [[["One turn. I pull, and it hasn't happened yet.", 'neutral'], ["You'll remember it. They won't.", 'neutral']],
      [['Twice is harder. I get a headache behind all four eyes.', 'upset']],
      [["Three times. Any more and she'd feel it.", 'neutral']]],
    want: [[["Think of somebody as hard as you can, and I'll make sure they're there.", 'neutral'], ["You don't have to tell me who. I'll know.", 'happy']],
      [["Two of them. You'll have to think about them both at once.", 'neutral']]],
    hands: [[["They won't remember you. Their hands will remember all of it.", 'neutral'], ["I can leave a bit of it in. Not the sad bits.", 'neutral']],
      [["They'll be better at it than they should be, and they'll all wonder why.", 'happy']]],
    more: [[["There's room for one more on the first day. I just have to lean on it.", 'neutral'], ["I like it when there's more of them.", 'happy']],
      [["Six. It'll be loud.", 'happy']]],
    keep: [[["The Lab forgets as well. I could whisper one thing to it.", 'neutral'], ["You found out how to hurt them. I'll look after it.", 'upset']],
      [["Two things. I'll say one into each ear.", 'happy']],
      [["Three. It's run out of ears. I'll have to shout.", 'neutral']]],
    close: [[["If somebody got to know you before, I can leave the door open a bit.", 'neutral'], ["They'll trust you, and they won't know why. Is that all right?", 'upset']]],
    dress: [[["They've all got other clothes. I've seen them. It won't help, but they'd like it.", 'happy'], ["I pick who. You have to not know, or it isn't a present.", 'neutral']],
      [['Somebody else wants a go now.', 'happy']], [["It's only what it looks like. They're just as hard to bite.", 'neutral']], [["That'd be half of them.", 'happy']], [['One of them keeps thinking about pockets.', 'neutral']], [["I haven't got any clothes. I'm not upset about it.", 'upset']], [["There's two left. I know which two.", 'happy']], [["There's only one left, so you know who it is.", 'neutral']]],
  },
  // you've had all of it
  gone: [["That's all there is of that one.", 'neutral'], ["You've had all of that. I checked.", 'neutral'], ["I can't do any more with that. Not yet.", 'upset']],
  // you can't afford it
  short: [['Not yet. {n} more.', 'neutral'], ["I can't. I did try. {n} more.", 'upset'], ["{n} more and it's yours.", 'neutral']],
  // you've bought something
  sold: [["There. It's in.", 'happy'], ['That tickles.', 'happy'], ['I felt that one.', 'happy'], ["Done. You'll notice it next time.", 'happy'], ['Good choice. I was hoping you would.', 'happy']],
  // and if it was somebody's clothes, once you've seen whose
  dressed: [['They feel more like themselves. I can hear it.', 'happy'], ["They won't know why they put that on this morning.", 'neutral'], ["I like that one. It looks like it'd be soft.", 'happy'], ['It smells of outside.', 'happy']],
  // she's nearly ready to grow. One list for each time. She says one now and then, after you've bought something
  soon: [[['My back itches. Is there something on it?', 'neutral'], ["I'm hungry. I don't even eat.", 'upset']], [["They keep twitching. The things on my back.", 'upset'], ['I keep bumping into things.', 'neutral']]],
  // you've poked her
  poke: [["That's my face.", 'neutral'], ['Your hands are enormous.', 'happy'], ['Do it again.', 'happy'], ['I can see you doing that. I can see everything. Four eyes.', 'neutral'], ['That one was a bit hard.', 'upset']],
};
