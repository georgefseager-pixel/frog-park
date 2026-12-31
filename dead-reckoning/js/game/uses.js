// What a building can be, past the seven basics in hold.js. Just the list: no rules, and nothing imported.
// George: "More building uses generally, with new ones unlocking through events as you get more people… Ones that feel appropriate for
// the level of civilisation/society you have going", and "unique uses for buildings that you unlock through certain events". Each takes
// up a whole building. What they do is in town.js.

// job: [name, what it does somewhere that suits it, what it does anywhere else, picture]. Same shape as JOB in hold.js, which these join
export const MORE = {
  garden: ['Veg garden', '4 food every morning, once it’s grown', '2 food every morning, once it’s grown', 'garden'],
  homes: ['Home', 'Three people get their own front door', 'Two people get their own front door', 'homes'],
  wash: ['Wash house', 'Half as many people get ill, and everybody feels better', 'Fewer people get ill, and everybody feels a bit better', 'wash'],
  remember: ['Place to remember', 'People get over losing somebody twice as fast', 'People get over losing somebody sooner', 'remember'],
  cells: ['Lock-up', 'Half as many fights and thefts, and somewhere to put whoever starts them', 'Fewer fights and thefts, and somewhere to put whoever starts them', 'cells'],
  local: ['Pub', 'Somewhere to go in the evening. Lifts everybody. It gets noisy', 'Somewhere to go in the evening. Lifts everybody a bit. It gets noisy', 'local'],
  canteen: ['Canteen', 'People eat together and get to know each other. A proper dinner costs half', 'People eat together and get to know each other', 'canteen'],
  classroom: ['Classroom', 'Every three days or so, somebody learns something useful', 'Every five days or so, somebody learns something useful', 'classroom'],
  market: ['Swap shop', 'Traders come every couple of days, and give you a better price', 'Traders come more often', 'market'],
  radioroom: ['Radio room', 'Every morning, you know where all the hordes nearby are', 'Every morning, you know where half the hordes nearby are', 'radioroom'],
  meeting: ['Meeting room', 'Things get talked through. Half as many rows, and fewer people go off on their own', 'Things get talked through. Fewer rows', 'meeting'],
  // The ones that go with hunting (hunt.js)
  butcher: ['Butcher’s', 'Everything they hunt feeds half as many again', 'Everything they hunt feeds a quarter more', 'butcher'],
  smokehouse: ['Smokehouse', 'Fresh meat never goes off, and traders give you more for things', 'Fresh meat keeps for a week', 'smokehouse'],
  snares: ['Trapper’s shed', 'Somebody checks the snares in the nearest park every morning. The bigger the park, the more there is to eat', 'Somebody checks a few snares in the nearest park every morning. The bigger the park, the more there is to eat', 'snares'],
  // The one-offs. Somebody has to come across what they need first
  arcade: ['Arcade', 'Games in the evening. Lifts everybody, while there’s fuel for it. The generator’s loud', 'Games in the evening. Lifts everybody a bit, while there’s fuel for it. The generator’s loud', 'arcade'],
  cinema: ['Cinema', 'A film every night. Lifts everybody, while there’s fuel for it. The generator’s loud', 'A film every night. Lifts everybody a bit, while there’s fuel for it. The generator’s loud', 'cinema'],
  library: ['Library', 'Something to read. People learn faster in the classroom too', 'Something to read', 'library'],
  brewery: ['Brewery', 'Beer. Lifts everybody, and traders give you more for things', 'Beer. Lifts everybody a bit', 'brewery'],
  growroom: ['Grow room', '6 food every morning, whatever the weather, while there’s fuel for it. The generator’s loud', '4 food every morning, while there’s fuel for it. The generator’s loud', 'growroom'],
  hens: ['Hen house', '4 food every morning', '3 food every morning', 'hens'],
  forge: ['Forge', 'Everybody fights better, and barricades go up faster', 'Everybody fights a bit better, and barricades go up a bit faster', 'forge'],
  musicroom: ['Music room', 'Somebody plays most nights. Lifts everybody, and people get to know each other. You can hear it from the street', 'Somebody plays now and then. Lifts everybody a bit. You can hear it from the street', 'musicroom'],
  boxinggym: ['Boxing gym', 'Everybody fights better, and people who’ve fallen out settle it in the ring', 'Everybody fights a bit better, and people who’ve fallen out settle it in the ring', 'boxinggym'],
  sewing: ['Sewing room', 'Padded coats. Everybody who gets hurt gets hurt less', 'Padded sleeves. Everybody who gets hurt gets hurt a bit less', 'sewing'],
  bikes: ['Bike workshop', 'Everybody who goes out carries more, and gets there and back quicker', 'Everybody who goes out carries a bit more', 'bikes'],
  lab: ['Laboratory', '1 medicine every other morning', '1 medicine every three or four mornings', 'lab'],
  railway: ['Model railway', 'People go and watch the trains. Lifts everybody', 'People go and watch the trains. Lifts everybody a bit', 'railway'],
  broadcast: ['Radio station', 'Music in the evening. People for miles can hear it, and they won’t all be friendly', 'Music in the evening. People nearby can hear it, and they won’t all be friendly', 'broadcast'],
  archery: ['Archery range', 'People hunt with bows. No noise, no ammunition, and they don’t often miss', 'People hunt with bows. No noise, and no ammunition', 'archery'],
  kennels: ['Kennels', 'Dogs. They find animals twice as fast, and bark when anything comes near the house. They eat 1 food a day', 'Dogs. They find animals faster, and bark when anything comes near the house. They eat 1 food a day', 'kennels']
};

// The ones people ask for, once there are enough of them to need it. `at` is how big the place has to be (town.js). {p} is whoever's
// asking, {n} is how many of you there are, {park} is the nearest one
export const ASKED = {
  garden: { at: 1, suits: ['home', 'farm', 'learning', 'worship'], title: 'Something to grow', says: ['“There’s a bag of seed potatoes in that shed, and some beans,” says {p}. “It’d take a while, but it’s food nobody has to go out for.”', '“My mum had an allotment,” says {p}. “I know what I’m doing. Give me somewhere with a bit of earth and a week, and you’ll have something green on your plate.”'] },
  homes: { at: 2, suits: ['home', 'hotel'], title: 'Their own front door', says: ['“I’ve been listening to the same people snore for weeks,” says {p}. “There are empty houses inside our own barricades. Can’t a few of us just live in one?”', '“I’m not complaining,” says {p}. “But I’d like to be able to shut a door, and for it to be my door.”'] },
  wash: { at: 1, suits: ['home', 'hotel', 'industry'], title: 'Hot water', says: ['“We stink,” says {p}. “All of us. That’s how people get ill. We need somewhere with a boiler and a few baths.”', '“Two of them have been scratching all morning,” says {p}. “We need hot water and soap, and somewhere to do it that isn’t the kitchen sink.”'] },
  remember: { at: 1, suits: ['worship', 'landmark'], title: 'Somewhere to sit', says: ['“I keep thinking about {dead},” says {p}. “There’s nowhere to go and do it. I’d like a room with their picture up, where people leave you alone.”'] },
  cells: { at: 1, suits: ['arms', 'industry', 'outbuilding'], title: 'A door that locks', says: ['“What do we do the next time?” says {p}. “We can’t just shout at people. We need somewhere to put somebody till they’ve calmed down.”'] },
  local: { at: 1, suits: ['eats', 'hotel'], title: 'Somewhere to go', says: ['“Do you know what I miss?” says {p}. “Going out. Just down the road, for one drink. I could do something with one of these houses.”', '“Everybody sits in the same room every night, looking at the wall,” says {p}. “We’ve got spare houses. We’ve got a dartboard. I’m only saying.”'] },
  canteen: { at: 2, suits: ['eats', 'learning', 'food'], title: 'One big table', says: ['“There are {n} of us, and people are eating on the stairs,” says {p}. “Give me one big room and a few tables, and I’ll do the cooking.”'] },
  classroom: { at: 2, suits: ['learning', 'office', 'civic'], title: 'Lessons', says: ['“If something happened to me, would anybody else here know how to do what I do?” says {p}. “I could teach them. We all could.”'] },
  market: { at: 1, suits: ['shop', 'food', 'tools', 'gear'], title: 'Open for business', says: ['“That trader said there are more of them about,” says {p}. “If we had a shop by the road with a sign up, they’d come to us.”'] },
  radioroom: { at: 1, suits: ['office', 'landmark', 'station'], title: 'Listening in', says: ['“I’ve been on that radio at night,” says {p}. “There are people out there calling in where the hordes are, street by street. If I had a quiet room, I could write it all down.”'] },
  meeting: { at: 2, suits: ['civic', 'worship', 'office', 'learning'], title: 'Who decides?', says: ['“There are {n} of us now, and it’s still whoever talks loudest,” says {p}. “We should sit down once a week and agree things. Everybody gets a say.”'] },
  snares: { at: 0, suits: ['tools', 'outbuilding', 'farm', 'gear'], title: 'Snares', says: ['“We’re walking all the way to {park} for a couple of rabbits,” says {p}. “If I had a shed and some wire, I could leave snares there overnight and just go and fetch them.”', '“My grandad used to do this,” says {p}. “You put the wire out at night, and you go round in the morning. I’d need somewhere to keep it all, and to skin them.”'] },
  butcher: { at: 0, suits: ['food', 'eats', 'farm'], title: 'A lot of meat', says: ['“We threw half of that away,” says {p}. “If I had a proper table and somewhere cold to hang it, there’d be twice as many dinners in it.”', '“That was good meat, and we hacked it to bits on the kitchen floor,” says {p}. “Give me an empty shop, and some hooks.”'] },
  smokehouse: { at: 0, suits: ['outbuilding', 'industry', 'eats'], title: 'It won’t keep', says: ['“It’ll have gone off by the weekend,” says {p}. “If we smoked it, it’d last for weeks. All I need is a brick shed and a fire.”', '“There’s no fridge, so we’ve got about two days to eat all this,” says {p}. “People used to smoke it. I think I could work out how.”'] }
};

// The ones you come across. `where` is the sort of building, `need` how many it takes to move, `the` what it's called on the way,
// `there` what they see and `says` who wants it. `there` is told by the game, `says` is somebody talking
export const FOUND = {
  arcade: { where: ['eats', 'hotel', 'shop'], need: 3, the: 'the arcade machines', many: true, pic: 'f-arcade', there: 'There are three arcade cabinets and a pinball machine along the back wall. There’s a petrol generator next to them, with the cable still plugged in.', says: 'They’d work. We could run them at home. Can you imagine everybody’s faces?', suits: ['eats', 'shop', 'hotel', 'home'] },
  cinema: { where: ['learning', 'civic', 'worship', 'office', 'landmark'], need: 2, the: 'the projector', pic: 'f-cinema', there: 'There’s a film projector under a dust sheet, with a rolled-up screen and a whole shelf of films in tins.', says: 'I can’t remember the last time I saw a film. We’ve got a wall. We’ve got chairs. Let’s take it.', suits: ['learning', 'civic', 'worship', 'landmark'] },
  library: { where: ['learning', 'office', 'home'], need: 2, the: 'the books', many: true, pic: 'f-library', there: 'There are eleven boxes of books stacked up in the hall. Somebody packed them, and never came back for them.', says: 'It’s not just stories. There’s first aid in here, and plumbing, and how to keep bees. We should have these.', suits: ['learning', 'office', 'home'] },
  brewery: { where: ['eats', 'industry', 'outbuilding'], need: 4, the: 'the brewing tanks', many: true, pic: 'f-brewery', there: 'There are four steel tanks in here, and sacks of malt stacked up to the ceiling.', says: 'Somebody was brewing their own beer. We’d need a few of us to shift it, but we’d have beer.', suits: ['eats', 'industry', 'outbuilding'] },
  growroom: { where: ['home', 'industry'], need: 2, the: 'the lamps', many: true, pic: 'f-growroom', there: 'The whole room’s lined with foil. There are rows of lamps, fans and timers, and forty dead cannabis plants.', says: 'Never mind the plants. With those lamps we could grow tomatoes in January.', suits: ['home', 'industry', 'outbuilding'] },
  hens: { where: ['home', 'outbuilding', 'farm', 'learning'], need: 2, the: 'the hens', many: true, pic: 'f-hens', there: 'There’s a run in the back garden, with nine hens in it. They’re thin, but they’re alive.', says: 'That’s eggs, every single day. We’d have to carry them home in the coop, and they’re not going to be quiet about it.', suits: ['home', 'farm', 'outbuilding'] },
  forge: { where: ['industry', 'tools', 'outbuilding'], need: 4, the: 'the anvil', pic: 'f-forge', there: 'There’s a gas forge in here, with a big anvil and a rack of hammers.', says: 'You could make anything with this. Brackets, bolts, spear heads. It weighs as much as a car, though.', suits: ['industry', 'tools', 'outbuilding', 'fuel'] },
  musicroom: { where: ['worship', 'learning', 'eats', 'hotel', 'civic'], need: 4, the: 'the piano', pic: 'f-musicroom', there: 'There’s an upright piano in the corner, with the lid open.', says: 'It’s still in tune. I know it’s stupid. I know how heavy it is. I’d really like to take it.', suits: ['worship', 'learning', 'eats', 'civic', 'home'] },
  boxinggym: { where: ['gear', 'learning', 'civic', 'industry'], need: 3, the: 'the boxing ring', pic: 'f-boxinggym', there: 'There’s a boxing ring in here, with two bags and a box of gloves.', says: 'Half of that lot at home want to hit each other anyway. They could do it in here, and learn something.', suits: ['gear', 'learning', 'civic', 'industry'] },
  sewing: { where: ['shop', 'industry', 'home'], need: 2, the: 'the sewing machines', many: true, pic: 'f-sewing', there: 'There are six sewing machines in here, and rolls of canvas and leather.', says: 'If I sewed some of this into a coat, they’d have a job getting their teeth through it.', suits: ['shop', 'industry', 'home'] },
  bikes: { where: ['gear', 'station', 'shop', 'tools'], need: 2, the: 'the cargo bikes', many: true, pic: 'f-bikes', there: 'There are four cargo bikes in the back, the sort with a big box on the front, and all the tools to go with them.', says: 'You could get a week’s food in one of those. And you don’t have to carry it.', suits: ['gear', 'tools', 'station', 'shop', 'outbuilding'] },
  lab: { where: ['learning', 'medicine'], need: 2, the: 'the lab equipment', pic: 'f-lab', there: 'The store cupboard’s full of glassware and burners, and bottles with the labels still on.', says: 'I couldn’t do anything clever with it. But I could make disinfectant, and rehydration salts, and maybe penicillin if you left me alone for long enough.', suits: ['learning', 'medicine', 'office'] },
  railway: { where: ['home'], need: 3, the: 'the model railway', pic: 'f-railway', there: 'The whole loft is a model railway. There are two stations, a viaduct, and a church with a wedding going on outside.', says: 'Somebody spent thirty years on this. It comes apart in sections, look. We can’t just leave it here.', suits: ['home', 'station', 'learning'] },
  broadcast: { where: ['home', 'office'], tall: 5, need: 2, the: 'the transmitter', pic: 'f-broadcast', there: 'There’s a cupboard on the top floor with a transmitter in it, a mixing desk and about two hundred records. It’s a pirate radio station.', says: 'We could put this on our roof. Play some records, and tell people where we are. If we want people to know where we are.', suits: ['office', 'landmark'] },
  archery: { where: ['gear', 'learning', 'civic'], need: 2, the: 'the bows', many: true, pic: 'f-archery', there: 'There’s a rack of bows in the store cupboard, a dozen of them, with straw targets and boxes of arrows.', says: 'We wouldn’t have to use bullets for hunting any more, and nothing would hear us. Give me a couple of weeks and I could hit something with one.', suits: ['learning', 'gear', 'civic', 'industry'] },
  // Not in a building: somebody comes across these in a park (hunt.js)
  kennels: { where: [], need: 1, the: 'the dogs', many: true, pic: 'f-kennels', there: '', says: '', suits: ['outbuilding', 'farm', 'home'] }
};

// The flags on the map: a line drawing each, 24 across
export const MARK = {
  garden: 'M12 20v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6zM6 20h12', homes: 'M4 11.500 12 5l8 6.500V20H4zM10 20v-5h4v5', wash: 'M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM7 12V6.500a2 2 0 0 1 4 0M13 5v2M16 5v2',
  remember: 'M9 20h6v-8H9zM12 12v-2M12 9c-1.600-1.200-1.600-3 0-5 1.600 2 1.600 3.800 0 5z', cells: 'M5 4h14v16H5zM9 4v16M12 4v16M15 4v16', local: 'M6 6h9v14H6zM15 9h2.500a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15M9 10v6M12 10v6',
  canteen: 'M7 4v6a2 2 0 0 0 4 0V4M9 12v8M9 4v5M16 4c-2 1-2.500 4-2.500 8H16zM16 4v16', classroom: 'M3 5h18v11H3zM8 20l2-4M16 20l-2-4M7 9h6M7 12h9', market: 'M4 10h16v10H4zM3 10l2-5h14l2 5M9 20v-5h6v5',
  radioroom: 'M5 9h14v10H5zM8 9l8-5M8 14a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 13h2M15 16h2', meeting: 'M8 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM16 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM3 19c0-4 2-6 5-6s5 2 5 6M14 13.500c4-1.500 7 1 7 5.500',
  arcade: 'M7 4h10v7l2 3v6H5v-6l2-3zM9 6.500h6v3H9zM9 14h.1M12 14h3', cinema: 'M4 9h11v9H4zM15 12l5-3v9l-5-3M7 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM12 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4z', library: 'M5 4h4v16H5zM9 6h4v14H9zM14 6.500l3.500-1L21 19l-3.500 1z',
  brewery: 'M6 8c0-2 12-2 12 0v10c0 2-12 2-12 0zM6 8c0 2 12 2 12 0M6 13c0 2 12 2 12 0', growroom: 'M5 5h14M8 5l-2 4M16 5l2 4M12 5v3M12 20v-6M12 16c0-2.500-2-4-5-4 0 2.500 2 4 5 4zM12 15c0-2.500 2-4 5-4 0 2.500-2 4-5 4z', hens: 'M12 4c3 0 6 5 6 9.500a6 6 0 0 1-12 0C6 9 9 4 12 4z',
  forge: 'M4 8h13c0 3-2 4-4 4v3l3 4H7l2-4v-3c-3 0-5-1-5-4zM17 8h3', musicroom: 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z', boxinggym: 'M7 12V8a3 3 0 0 1 3-3h4a4 4 0 0 1 4 4v3a4 4 0 0 1-2 3.500V16H8v-2a3 3 0 0 1-1-2zM8 19h8M7 11h5',
  sewing: 'M4 18h16M6 18V8h10a3 3 0 0 1 3 3v2h-4v-2H9M9 8V5M17 13v3', bikes: 'M6 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM18 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM6 14.500 9.500 8H15l3 6.500M9 8h2M12 14.500 15 8', lab: 'M9 4h6M10 4v6l-5 9h14l-5-9V4M8 15h8',
  railway: 'M7 4h10v11H7zM7 10h10M9.500 13h.1M14.500 13h.1M8 15l-3 5M16 15l3 5M6.500 18h11', broadcast: 'M12 20v-8M12 12a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM8 14a5 5 0 0 1 0-7M16 14a5 5 0 0 0 0-7M5.500 16.500a8.500 8.500 0 0 1 0-12M18.500 16.500a8.500 8.500 0 0 0 0-12',
  butcher: 'M4 6h12a4 4 0 0 1 4 4v4H4zM4 14v5M7 9.500h4', smokehouse: 'M5 20v-8l7-5 7 5v8zM10 20v-4h4v4M12 5c-1.500-1 1.500-2 0-3M16 6c-1.500-1 1.500-2 0-3', snares: 'M4 19 9 9M9 9a4.500 4.500 0 1 0 6 3.500M15 12.500 13 10M15 12.500l2.500-1.500',
  archery: 'M6 3c9 3 9 15 0 18M6 3v18M3 12h17M16.500 8.500 20 12l-3.500 3.500', kennels: 'M4 20V11l8-6 8 6v9zM9 20v-4a3 3 0 0 1 6 0v4'
};
// What each one looks like from the street after dark: how red, green and blue, and how far it carries
export const GLOW = { arcade: [1.9, .5, 1.8], cinema: [.8, 1, 1.9], local: [1.9, 1.2, .5], growroom: [1.500, .7, 2], forge: [2.2, .9, .3], canteen: [1.7, 1.3, .7], musicroom: [1.7, 1.2, .7], broadcast: [1.8, .4, .4], homes: [1.3, 1, .6], brewery: [1.5, 1.1, .5] };
