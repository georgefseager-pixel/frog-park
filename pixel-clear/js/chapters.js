// The frogs. Each one hosts a chapter of LEVELS_PER_CHAPTER levels and talks in
// their own voice. Edit the lines here freely: nothing else depends on the words.
//
//   id      also the name of the art files: art/who/<id>-<mood>.webp
//   small   drawn smaller on the menu: the littlest frogs
//   look    the frog's own menu style: background, button colour and its text colour,
//           and two pixel motifs from motifs.js that are tiled as wallpaper
//   moods   which pictures exist (neutral, happy, sad). A missing mood shows neutral.
//   stars   how hard the chapter is, 1 to 5, shown under it on the menu. The
//           chapters are listed from the gentlest to the hardest.
//   extras  the twists this chapter's levels have, in the order they come in
//           (the first at level 4, the next at level 7, and so on):
//           links, mystery, timer, lock, nap, closed, wall, rainbow.
//           The level pictures are in tools/art/<id>.mjs. After changing
//           either, run: node pixel-clear/tools/generate.mjs
//   skin    how this chapter dresses a twist: timer (bubble, ice, web, cage),
//           wall (ice, cloud, fog, shield), mystery (leaf, present, disguise)
//   hello   said on the chapter screen
//   win, lose          said on the end cards
//   start, tight, cheer  short remarks during play: at the start of a level,
//                        when one lily pad is left, and when a frog hops away full

export const LEVELS_PER_CHAPTER = 30;

export const CHAPTERS = [
  {
    id: 'friggle', name: 'Friggle Fraggle', theme: 'Tea time', tint: '#4f79c9',
    stars: 1, extras: ['links'], skin: {},
    look: { bg: 'linear-gradient(170deg, #6f97e0, #2f4f9e)', accent: '#e5484d', accentInk: '#fff', motifs: ['tie', 'teacup'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['Good day! How kind of you to join me.'],
    win: ['Splendid! Thank you ever so much.', 'Oh, well played! Most gracious of you.'],
    lose: ['Oh dear. I do beg your pardon.', 'No matter. Shall we try again, if you please?'],
    start: ['After you, I insist.'], tight: ['Pardon me, we are rather short of lily pads.'], cheer: ['Thank you kindly!', 'Marvellous!'],
  },
  {
    id: 'biggle', name: 'Biggle Baggle', theme: 'Mischief', tint: '#f48fb8',
    stars: 1, extras: ['mystery', 'links'], skin: {},
    look: { bg: 'linear-gradient(170deg, #dcf7cf, #9fdc8a)', accent: '#ff8fc0', accentInk: '#fff', motifs: ['bow', 'star'] },
    moods: ['neutral', 'sad'],
    hello: ['HEHEHE!'],
    win: ['HEHEHE!', 'HEHEHEHEHE!'],
    lose: ['Heh... hehe...', 'Hehehe?'],
    start: ['Hehe!'], tight: ['Heh... heh?'], cheer: ['HEHE!', 'Hehehe!'],
  },
  {
    id: 'tiggle', name: 'Tiggle Taggle', theme: 'Bath time', tint: '#9aa3ad', small: true,
    stars: 1, extras: ['timer', 'links', 'mystery'], skin: { timer: 'bubble' },
    look: { bg: 'linear-gradient(170deg, #cdeaf6, #8fc3dd)', accent: '#f3d34a', accentInk: '#5a4a10', motifs: ['duck', 'bubble'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['Tiggle here! Play now?'],
    win: ['Frogs full! Yay!', 'We did! We did it!'],
    lose: ['No room. Tiggle sad.', 'Oh no. Again? Please?'],
    start: ['Go go go!'], tight: ['Pads... nearly gone!'], cheer: ['Yum yum!'],
  },
  {
    id: 'froggle', name: 'Froggle', theme: 'The pond', tint: '#7cc65a',
    stars: 2, extras: ['closed', 'links', 'mystery'], skin: {},
    look: { bg: 'linear-gradient(170deg, #cdf3c3, #7ccf73)', accent: '#ff8fc0', accentInk: '#fff', motifs: ['fly', 'lilypad'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['Ribbit!'],
    win: ['Ribbit ribbit!', 'RIBBIT!'],
    lose: ['Ribbit...', 'Croak.'],
    start: ['Ribbit?'], tight: ['Ribbit?!'], cheer: ['Ribbit!'],
  },
  {
    id: 'tilly', name: 'Tilly Tealbottom', theme: 'The garden', tint: '#5fc4bd',
    stars: 2, extras: ['closed', 'timer', 'links', 'mystery'], skin: { timer: 'bubble' },
    look: { bg: 'linear-gradient(170deg, #b3ebe4, #4fb9b1)', accent: '#2fa39a', accentInk: '#fff', motifs: ['daisy', 'pearl'] },
    moods: ['neutral', 'sad'],
    hello: ['Hello, dear! Lovely to see you.'],
    win: ['Oh, wonderful! Well done, dear.', "How lovely! You're so clever."],
    lose: ["Never mind, dear. You'll get it next time.", 'Oh, bad luck! Have another go.'],
    start: ['Take your time, dear.'], tight: ["Careful now, we're nearly full."], cheer: ['Lovely!'],
  },
  {
    id: 'princess', name: 'Princess', theme: 'The castle', tint: '#f7a1c0',
    stars: 2, extras: ['lock', 'links', 'mystery'], skin: {},
    look: { bg: 'linear-gradient(170deg, #ffd3e4, #f58fb9)', accent: '#f3c544', accentInk: '#6b4a00', motifs: ['crown', 'gem'] },
    moods: ['neutral', 'sad'],
    hello: ['You may serve me. Do try to keep up.'],
    win: ['Finally. I suppose that will do.', 'Obviously. I am the best.'],
    lose: ['Ugh! This is YOUR fault.', 'Unacceptable. Do it again.'],
    start: ["Don't mess this up."], tight: ['Excuse me? Where is MY lily pad?'], cheer: ['As it should be.'],
  },
  {
    id: 'pip', name: "Philip 'Pip' Periwinkle", theme: "The gentlefrogs' club", tint: '#a98bd9',
    stars: 3, extras: ['lock', 'links', 'timer', 'mystery'], skin: { timer: 'bubble' },
    look: { bg: 'linear-gradient(170deg, #d6c4f3, #9274d2)', accent: '#f3c544', accentInk: '#5a3f00', motifs: ['tophat', 'monocle'] },
    moods: ['neutral', 'sad'],
    hello: ['How do you do? Philip Periwinkle, at your service.'],
    win: ['I say! Capital work, old bean.', 'Jolly good show! Simply ripping.'],
    lose: ['Good heavens. Most irregular.', 'Botheration! Chin up, once more.'],
    start: ['Tally-ho!'], tight: ['I say, steady on! We are running out of pads.'], cheer: ['Splendid, what?'],
  },
  {
    id: 'rhubarb', name: 'Rhubarb', theme: 'The allotment', tint: '#ec6f9a',
    stars: 3, extras: ['closed', 'lock', 'links', 'mystery'], skin: {},
    look: { bg: 'linear-gradient(170deg, #ffeef2, #ffc2d3)', accent: '#46b85e', accentInk: '#fff', motifs: ['rhubarb', 'cap'] },
    moods: ['neutral', 'sad'],
    hello: ['Ey up, love! Fancy a game?'],
    win: ["That's proper champion, that!", "By 'eck, tha's smashed it!"],
    lose: ["Eee, that's gone a bit wrong, love.", 'Never mind, pet. Put kettle on and go again.'],
    start: ["Reet, let's crack on."], tight: ["Ey, steady! We're nearly out o' pads."], cheer: ['Grand!'],
  },
  {
    id: 'cino', name: 'Cino', theme: 'The coffee shack', tint: '#c9a27a',
    stars: 3, extras: ['nap', 'links', 'closed', 'mystery'], skin: {},
    look: { bg: 'linear-gradient(170deg, #f5e6cf, #d4ad80)', accent: '#7a4a2a', accentInk: '#fff', motifs: ['bean', 'cup'] },
    moods: ['neutral', 'sad'],
    hello: ["Yo, dude. Grab a coffee, let's hang."],
    win: ['Duuude! Smooth as a flat white.', "Totally tubular, bro. Coffee's on me."],
    lose: ['Bummer, bro. Total wipeout.', 'No stress, dude. Sip, breathe, go again.'],
    start: ['Chill vibes only, bro.'], tight: ['Whoa, dude, the pads are gnarly full.'], cheer: ['Rad!'],
  },
  {
    id: 'pep', name: 'Peppermint', theme: 'The bakery', tint: '#b5763f',
    stars: 3, extras: ['nap', 'timer', 'links', 'lock', 'mystery'], skin: { timer: 'bubble' },
    look: { bg: 'linear-gradient(170deg, #fbeed8, #e8c493)', accent: '#e5484d', accentInk: '#fff', motifs: ['gingerbread', 'candy'] },
    moods: ['neutral', 'sad'],
    hello: ["Hi, I'm Pep! Want to play?"],
    win: ['Sweet! That was a treat!', 'Yes! Fresh out of the oven!'],
    lose: ['Aw, crumbs.', 'Oh, biscuits! Can we try again?'],
    start: ['Ready, steady, bake!'], tight: ["Uh oh, we're crammed like a cookie jar!"], cheer: ['Yummy!'],
  },
  {
    id: 'chriggle', name: 'Chriggle Chraggle', theme: 'Christmas Eve', tint: '#3d8b4a',
    stars: 4, extras: ['mystery', 'timer', 'links', 'nap'], skin: { timer: 'ice', mystery: 'present' },
    look: { bg: 'linear-gradient(170deg, #58b96c, #256b3a)', accent: '#e5484d', accentInk: '#fff', motifs: ['present', 'star'] },
    moods: ['neutral', 'sad'],
    hello: ["Is it Christmas yet? Let's play until it is!"],
    win: ['Best present ever! Merry Christmas!', "It's like Christmas morning!"],
    lose: ['Oh no... like Christmas with no presents.', "That's going on the naughty list. Try again!"],
    start: ['Unwrap them all!'], tight: ['Fuller than a stocking on Christmas Eve!'], cheer: ['Ho ho ho!'],
  },
  {
    id: 'ilc', name: 'ILC', theme: 'Winter wonderland', tint: '#d9534f', small: true,
    stars: 4, extras: ['wall', 'timer', 'links', 'mystery'], skin: { timer: 'ice', wall: 'ice', mystery: 'present' },
    look: { bg: 'linear-gradient(170deg, #f38a80, #c93f3a)', accent: '#46b85e', accentInk: '#fff', motifs: ['tree', 'snowflake'] },
    moods: ['neutral', 'sad'],
    hello: ['I love Christmas!'],
    win: ['I love Christmas!', 'I LOVE CHRISTMAS!'],
    lose: ['I love Christmas...', 'I... love Christmas?'],
    start: ['I love Christmas!'], tight: ['I love Christmas?!'], cheer: ['I love Christmas!'],
  },
  {
    id: 'mermiggle', name: 'Mermiggle Mermaggle', theme: 'Under the sea', tint: '#35b3a2',
    stars: 4, extras: ['timer', 'lock', 'links', 'closed', 'mystery'], skin: { timer: 'bubble' },
    look: { bg: 'linear-gradient(170deg, #8ae6d8, #2fa3b0)', accent: '#ffcf99', accentInk: '#6b3f0a', motifs: ['fish', 'shell'] },
    moods: ['neutral', 'sad'],
    hello: ['Ladies and gentlefrogs... Mermiggle Mermaggle!'],
    win: ['Mermiggle Mermaggle! Mermiggle Mermaggle!', 'Take a bow! Mermiggle Mermaggle!'],
    lose: ['Mermiggle... Mermaggle...', 'The show must go on! Encore!'],
    start: ['And a-one, and a-two...'], tight: ['A full house! Too full, darling!'], cheer: ['Mermiggle Mermaggle!'],
  },
  {
    id: 'fig', name: 'Fig', theme: 'The dance floor', tint: '#f59a3a',
    stars: 4, extras: ['rainbow', 'links', 'nap', 'timer', 'mystery'], skin: { timer: 'bubble' },
    look: { bg: 'linear-gradient(#f47a7a, #f7a95c 20%, #f5da5c 40%, #77cf79 60%, #68adec 80%, #ae87e6)', accent: 'linear-gradient(90deg, #f26b6b, #f59a45, #e9c53a, #5fbf62, #5a9fe6, #a67be0)', accentInk: '#fff', motifs: ['note', 'whitestar'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['(does a little hello dance)'],
    win: ['(does a very happy little dance)', '(spins, points, takes a bow)'],
    lose: ['(does a slow, sad little dance)', '(shuffles sadly)'],
    start: ['(wiggles)'], tight: ['(worried little dance)'], cheer: ['(happy wiggle)'],
  },
  {
    id: 'glitter', name: 'Glitter', theme: 'Over the rainbow', tint: '#b9a5f0',
    stars: 5, extras: ['rainbow', 'wall', 'links', 'closed', 'lock', 'mystery'], skin: { wall: 'cloud' },
    look: { bg: 'linear-gradient(160deg, #ffc9e6, #d9c7ff 35%, #bfe4ff 68%, #c9f5d9)', accent: '#b48cf2', accentInk: '#fff', motifs: ['star', 'sparkle'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['Hi! I brought extra sparkles today.'],
    win: ['Magic! Sparkles for everyone!', 'Ta-da! I knew you could do it!'],
    lose: ['Oh no, my magic fizzled.', "Poof... let's wish for another go."],
    start: ['Sprinkle sprinkle!'], tight: ["Uh oh, my wand can't make more pads!"], cheer: ['Sparkly!'],
  },
  {
    id: 'zombiggle', name: 'Zombiggle Zombaggle', theme: 'The graveyard', tint: '#8fa08a',
    stars: 5, extras: ['wall', 'timer', 'lock', 'links', 'nap', 'mystery'], skin: { timer: 'web', wall: 'fog' },
    look: { bg: 'linear-gradient(170deg, #9db29a, #4f6154)', accent: '#f5933a', accentInk: '#fff', motifs: ['bone', 'tombstone'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['Uuuurgh... helloooo...'],
    win: ['Braaains! Er... I mean, well done!', 'Uuurgh! So fuuull!'],
    lose: ['Uuuurgh... no rooom...', 'Zombiggle... try agaaain...'],
    start: ['Treeeats...'], tight: ['Paaads... nearly gooone...'], cheer: ['Nom nom!'],
  },
  {
    id: 'fraggle', name: 'Fraggle Friggle', theme: 'The secret lair', tint: '#7a4aa6',
    stars: 5, extras: ['mystery', 'lock', 'timer', 'links', 'nap', 'wall', 'closed'], skin: { timer: 'cage', wall: 'shield', mystery: 'disguise' },
    look: { bg: 'linear-gradient(170deg, #7653ad, #2b1d47)', accent: '#e5484d', accentInk: '#fff', motifs: ['eyes', 'spark'] },
    moods: ['neutral', 'happy', 'sad'],
    hello: ['It is I... er, a perfectly ordinary frog. Mwahaha!'],
    win: ['Mwahaha! All according to my evil plan!', 'Yes! YES! The pond is MINE!'],
    lose: ['Curses! Foiled again!', 'Nooo! My beautiful evil plan!'],
    start: ['Nobody suspects a thing...'], tight: ['Drat! Too many frogs, not enough pads!'], cheer: ['Excellent. Most evil.'],
  },
];
