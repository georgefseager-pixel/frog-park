// The fixed cast's own lines: each of the forty speaks partly in their own voice, mixed in with
// the lines everyone shares (GW.say picks from these by chance, about half the time where they have one):
//   meet     how they introduce themselves, the first time
//   hello    a greeting, by how they feel about you (warm, plain, cold)
//   small    small talk only they would make
//   bye      a parting word
//   flatter  how they take flattery that lands (good) or doesn't (bad)
//   mock     how they take mockery: laugh it off, hurt, or fury
//   matter   their own secret, let slip (hint) and then told over three days as they come to trust you (tell)
// Lines can carry the «conditions» GW.say understands; one that names another of the cast carries
// «w:key», so it is only said while that one is in the year and alive.
GW.voices = {
  // Maren Halloran
  maren: {
    "meet": "Maren. Halloran, eldest of six. Hold still, your cuff’s coming down. There. Now, you walked in here like you owned it, and nobody does.",
    "hello": {
      "warm": [
        "There you are. Have you eaten? You haven’t. Sit.",
        "{you}. Give me that sleeve, I can see the hem from here."
      ],
      "plain": [
        "{you}. Mind the step, it’s loose.",
        "Morning, if it is one. What do you need?"
      ],
      "cold": [
        "I’ll not pretend I’m glad. Say what you came to say.",
        "You know what you did. I’m not going to tell you twice."
      ]
    },
    "small": [
      "I keep a needle in my collar. You’d be amazed how often someone here needs stitching, one way or the other.",
      "At home I’d have six to wake by now, and porridge on. Here I wake and there’s nobody to shout at. It’s unsettling.",
      "«w:tobias»Tobias has torn the same knee out of his breeches three times. I’ve stopped asking how. I’ve started charging him.",
      "«w:wystan»Wystan doesn’t eat when he’s reading. I put bread in his book like a marker. He eats it without noticing.",
      "«d3»I’d rather be honest and low on the Standing than high on it and lying. That’s what I tell myself at dawn, anyway."
    ],
    "bye": [
      "Go on, then. Button your coat.",
      "Mind yourself. I mean it."
    ],
    "flatter": {
      "good": [
        "Well. That’s kindly said. Don’t make a habit of it, I’ll get soft."
      ],
      "bad": [
        "Save it. I’ve five younger ones who tried that before you, and better."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Fair. I do fuss. Somebody has to."
      ],
      "hurt": [
        "My cuffs are mended because I mend them. Some of us weren’t sent here with new ones."
      ],
      "fury": [
        "Say that again and I’ll sew your mouth shut, and I’m neat about it."
      ]
    },
    "matter": {
      "tag": "the coin in their sewing box",
      "hint": [
        "Don’t look in my sewing box. There’s nothing in it. Well, there’s thread.",
        "«d2»If anyone asks, I mend for the love of it."
      ],
      "tell": [
        "I take in mending. A penny a cuff, from girls whose houses can spare it. It all goes home in the courier’s bag.",
        "Mother wrote. The roof’s on again, because of the pennies. Father doesn’t know. He thinks the harvest did it. Let him.",
        "Someone paid me silver to take in a robe. There was a pocket in the lining with a vial in it. I sewed it shut, took the silver, and said nothing. It was a Halloran robe."
      ]
    }
  },
  // Hester Halloran
  hester: {
    "meet": "Hester.",
    "hello": {
      "warm": [
        "Hm. Sit, if you like.",
        "{you}. Good."
      ],
      "plain": [
        "{you}.",
        "Mm."
      ],
      "cold": [
        "No.",
        "Not you."
      ]
    },
    "small": [
      "Proctor by the arch favours his left leg. Old break. He’d not catch you on a stair.",
      "I shod horses. You learn which ones kick by watching their ears. People are much the same.",
      "«w:gareth»Gareth’s angry. He’s been angry since the gate. I don’t ask.",
      "The smith here burns his iron. I can smell it from the quad.",
      "«d2»Someone’s been in our rooms. The latch is a hair off where I left it."
    ],
    "bye": [
      "Go on.",
      "Watch your back. I’ll watch the rest."
    ],
    "flatter": {
      "good": [
        "…Hm. Thanks."
      ],
      "bad": [
        "Don’t."
      ]
    },
    "mock": {
      "laugh": [
        "Heh. Fair."
      ],
      "hurt": [
        "…Right."
      ],
      "fury": [
        "I’ve put a nail through a horse’s hoof without it noticing. Think on that."
      ]
    },
    "matter": {
      "tag": "the scar through their eyebrow",
      "hint": [
        "People ask about the scar. I tell them a horse.",
        "«d2»It wasn’t a horse."
      ],
      "tell": [
        "A man came for the forge. Debt. Ours. He had a paper and two men behind him.",
        "He hit me with the paper’s seal still in his fist. I had a hammer in mine. Father said he fell in the millrace.",
        "I was fourteen. That’s why this place doesn’t frighten me. That’s the bit that frightens me."
      ]
    }
  },
  // Tobias Halloran
  tobias: {
    "meet": "Tobias! Halloran, unfortunately for Halloran. Dare me something. Anything. Not the cap, though. Nobody touches the cap.",
    "hello": {
      "warm": [
        "{you}! Good, I needed a witness. Watch this.",
        "There you are. I’ve had an idea, and it’s a terrible one. You’ll love it."
      ],
      "plain": [
        "Hullo, {you}. Seen any proctors? Don’t answer, I don’t want to know.",
        "{you}. What’s the trouble? I’ll take it."
      ],
      "cold": [
        "Oh. You. I’ll just… go and fall off something.",
        "Hands off the cap, {you}. I mean it, for once."
      ]
    },
    "small": [
      "Somebody dared me to ring the chapel bell at midnight. Somebody was me. I’m still deciding.",
      "Took the blame for a broken window yesterday. Wasn’t me. Felt marvellous.",
      "«w:katell»Katell says she can climb the gate faster than me. She can’t. Well. She did. Once. Rematch at the feast.",
      "My cap? My brother’s. Too big. I stuff it with a stocking. Don’t tell anyone about the stocking.",
      "«d3»I’ve lost merit four times this week. I’ve started keeping a tally on my arm. It’s rather pretty."
    ],
    "bye": [
      "Off you go. If I’m not at supper, I’m on the roof.",
      "Mind how you go. Or don’t. More fun."
    ],
    "flatter": {
      "good": [
        "Ha! Say that louder, there’s a girl over there."
      ],
      "bad": [
        "Steady on, you’ll want something next. Do you want something? I’ll probably do it."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! True. All true. Worse, actually."
      ],
      "hurt": [
        "Right. Yes. Funny. Very funny."
      ],
      "fury": [
        "Say what you like about me. Say a word about the cap and I’ll put you in the well."
      ]
    },
    "matter": {
      "tag": "the cap",
      "hint": [
        "It’s not that I’m fond of the cap. It’s just that I can’t take it off.",
        "«d2»I wake up with my hand on it. Every night."
      ],
      "tell": [
        "It was my brother’s. Aldo. He should be here, not me. He was the clever one.",
        "There was ice on the millpond. I dared him. He went. The ice went too. They brought back the cap.",
        "So now I take every dare, and every bit of blame going. I keep thinking if I take enough, it comes out even. It doesn’t. I know it doesn’t."
      ]
    }
  },
  // Gareth Halloran
  gareth: {
    "meet": "Gareth. Halloran. I don’t talk much. Don’t take it to heart.",
    "hello": {
      "warm": [
        "{you}. Sit by me.",
        "Good. I was hoping it’d be you."
      ],
      "plain": [
        "{you}.",
        "Aye. What is it?"
      ],
      "cold": [
        "I’ve not forgotten.",
        "Walk on, {you}."
      ]
    },
    "small": [
      "I don’t say I’ll do a thing unless I will. So I don’t say much.",
      "My grandfather put his hand on Vael’s altar once and kept the oath forty years. Died keeping it. I think about that.",
      "«w:hester»Hester and I don’t talk. We sit. It suits us both.",
      "Halloran used to have land past the river. We’ve the river now. And it floods.",
      "«d3»Merit. They give it for being clever in front of a master. I’m never clever in front of anyone."
    ],
    "bye": [
      "Go well.",
      "Till after."
    ],
    "flatter": {
      "good": [
        "…Thank you. I’ll remember it."
      ],
      "bad": [
        "Don’t say what you don’t mean. Not to me."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Aye. That’s me."
      ],
      "hurt": [
        "I’ll remember that too."
      ],
      "fury": [
        "You’ll want to be careful. I don’t forgive. I don’t even try."
      ]
    },
    "matter": {
      "tag": "the promise they made",
      "hint": [
        "I gave my word once already this year. Before I came. That’s my lot.",
        "«d2»There’s someone in this year I can’t stop watching. Not like that."
      ],
      "tell": [
        "I promised my uncle, at the last. He’d been ruined by a man from another house. He made me swear.",
        "I swore to see that man’s child culled, or cut into the Tally Stone if need be. The child’s here. I sit near them at meals.",
        "Thing is, I’ve come to like them. And I don’t break my word. So one of those two has to give, and I don’t know which."
      ]
    }
  },
  // Wystan Halloran
  wystan: {
    "meet": "W-Wystan. Halloran. Sorry. I mean, not sorry to be Halloran. Sorry generally. It’s a habit.",
    "hello": {
      "warm": [
        "Oh, it’s you. Good. I was hoping. That is, hello.",
        "{you}! I found something in the stacks. Footnote, mostly, but a very good footnote."
      ],
      "plain": [
        "Ah. {you}. Hello. Was I in the way?",
        "Hello. I wasn’t reading over your shoulder. Much."
      ],
      "cold": [
        "I’ll— I’ll go, shall I. Yes.",
        "Oh. Please don’t. Whatever it is."
      ]
    },
    "small": [
      "Halloran spent eleven shillings on candles last winter. Eleven. I’ve been reading in the dark to make up for it.",
      "My spectacles were my grandmother’s. The left lens is wrong for me. I see half the world rather well.",
      "«d3»I knew the answer in Lore today. I always know. I just prefer that the master looks at someone else.",
      "«w:maren»Maren keeps leaving bread in my books. I’ve found crusts in three volumes now. The librarian thinks it’s mice.",
      "«in:library»There’s a ledger here from the Academy’s founding. The margins are full of sums. Someone was very worried about money, the year the chapel roof fell in."
    ],
    "bye": [
      "Yes. Right. Goodbye. Sorry.",
      "I’ll be in the library. I’m always in the library."
    ],
    "flatter": {
      "good": [
        "Oh! Oh. I don’t— thank you. I shall write that down."
      ],
      "bad": [
        "That’s… very kind. Is it a joke? It’s a joke. Sorry."
      ]
    },
    "mock": {
      "laugh": [
        "Ha, yes. Fair. I’d mock me too, I’ve the material."
      ],
      "hurt": [
        "Yes. Well. I’d known that. I didn’t need it said aloud."
      ],
      "fury": [
        "I know what every house here owes. Including yours. I could say it in the hall. I won’t. I could."
      ]
    },
    "matter": {
      "tag": "the ledgers",
      "hint": [
        "The house ledgers don’t add up. I’ve added them nine times.",
        "«d2»There’s a sum that leaves every quarter, and the book doesn’t say where."
      ],
      "tell": [
        "Forty crowns a quarter, out of Halloran. For years. Marked only ‘for the year’s place’.",
        "I traced it. It goes to the Academy. To the Provost’s own account. It began the year I was born.",
        "They bought my seat here. Before I could read. We’re poor because of me. And I don’t know who they had to outbid."
      ]
    }
  },
  // Isolde Ashgrave
  isolde: {
    "meet": "Isolde of Ashgrave. Let it be noted that we met, and that you spoke first.",
    "hello": {
      "warm": [
        "{you}. You may sit. I shall note that you did.",
        "Ah. I had hoped it would be you. That is between us."
      ],
      "plain": [
        "{you}. Proceed.",
        "Yes? Be brief. I am listening."
      ],
      "cold": [
        "I have nothing to enter under your name today.",
        "You are noted, {you}. Not favourably."
      ]
    },
    "small": [
      "The veil is black lace from the passes. It has been washed in snow. It will outlast me.",
      "I keep the family record in my head. Every death, every marriage, every lie we have agreed upon. It is quiet company.",
      "«w:alaric»My cousin Alaric thinks he is the heir. He is. It is a different thing from deserving it.",
      "«d3»The Standing is posted at dawn. I read it as I read a register of burials: unsurprised, and taking note.",
      "«in:chapel»The chapel is cold. Good. Warm chapels make people talk."
    ],
    "bye": [
      "You may go.",
      "We shall resume. It is noted."
    ],
    "flatter": {
      "good": [
        "How unexpected. It will be entered."
      ],
      "bad": [
        "I have heard that before, from people now in the ground."
      ]
    },
    "mock": {
      "laugh": [
        "A jest. How brave of you. I shall allow it."
      ],
      "hurt": [
        "…That will be entered, also."
      ],
      "fury": [
        "I have buried my mother. I can bury a name in the record. Yours would fit on one line."
      ]
    },
    "matter": {
      "tag": "the veil",
      "hint": [
        "You are wondering what is under the veil. A face. That is all.",
        "«d2»I will take it off when the record is true. Not before."
      ],
      "tell": [
        "My mother died in winter. The record says of the cold. I wrote that line myself.",
        "She was in pain a long time. She asked me. There is a draught they keep in the passes for horses that cannot rise.",
        "I gave it to her. I held her hand. The veil is so that no one reads it on my face, and so that I do not have to see hers in a glass."
      ]
    }
  },
  // Dagny Ashgrave
  dagny: {
    "meet": "Dagny. Ashgrave, from the passes. Yes, the scar’s real. Yes, I won. Anything else?",
    "hello": {
      "warm": [
        "{you}! Good. Spar with me later, everyone else is soft.",
        "There you are. I was going to come and find you. Then I didn’t. Here you are anyway."
      ],
      "plain": [
        "{you}. What?",
        "Morning. Cold, isn’t it. Not really. I’m from the passes."
      ],
      "cold": [
        "You. I’ve nothing to say to you that wouldn’t start a fight.",
        "Walk away, {you}. I’d rather say it than do it."
      ]
    },
    "small": [
      "At the garrison we slept in our boots. Here they want them by the bed. Fools.",
      "I don’t lie. It’s not virtue. I just can’t be bothered remembering what I said.",
      "«w:lucan h:morrow»That Lucan, the Morrow with the patch. He looks at me like he’s measuring. Let him measure.",
      "«d3»I got merit in Blade and lost it in Grace in the same day. Told the Grace master why. Lost more.",
      "Snow up home by now. Wolves down to the wall. I miss it. Don’t tell anyone that."
    ],
    "bye": [
      "Right. Off.",
      "Don’t die before I see you next. It’d annoy me."
    ],
    "flatter": {
      "good": [
        "Ha! I know. Still, good to hear."
      ],
      "bad": [
        "Don’t butter me, {you}. I can smell it."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Fair hit. I’ll owe you one."
      ],
      "hurt": [
        "…That was a low one. You know it was."
      ],
      "fury": [
        "Say it again. Go on. Say it to my face, and see where you wake up."
      ]
    },
    "matter": {
      "tag": "the garrison",
      "hint": [
        "The raid I got the scar in. They say bandits. I was there. It wasn’t bandits.",
        "«d2»Someone opened the gate that night. I saw a lantern go up and down."
      ],
      "tell": [
        "Eleven dead at the garrison. Wall held for an hour, then the postern opened from inside.",
        "I saw who did it. A man of our own house. He’s on the Council now. He has a son in this year.",
        "I’ve never told a lie in my life. I’ve never told this either. I keep telling myself that’s not the same thing. It is, isn’t it."
      ]
    }
  },
  // Ilse Ashgrave
  ilse: {
    "meet": "Oh! I’m Ilse. Ashgrave. Sorry, I was praying, I didn’t see you. Sorry to the chair, too. I walked into it.",
    "hello": {
      "warm": [
        "{you}! Ismene keep you. I asked her to, this morning. Was that forward?",
        "Oh, good. I said a little prayer it would be you. Don’t tell."
      ],
      "plain": [
        "Oh. Hello, {you}. Sorry, I’m in the way.",
        "Hello. The Bellwarden keep you. Is it nearly the bell?"
      ],
      "cold": [
        "I’m sorry. I’ll go. I’m sorry.",
        "I’ll pray for you. I think I should. Excuse me."
      ]
    },
    "small": [
      "I pray before every bell. Six times a day. Seven if I wake at night, and I always wake at night.",
      "They didn’t think I’d last the journey. I counted the inns. Nine. I said a prayer at each, in case.",
      "«w:anselm»Anselm lets me kneel beside him in chapel. He doesn’t talk. It’s the kindest thing anyone’s done here.",
      "My coif’s starched. Mother sends the starch. I think she thinks if it stands up straight, so will I.",
      "«d3»I got merit in Lore! I nearly fainted. Then I lost it again in Nerve for nearly fainting."
    ],
    "bye": [
      "The gods keep you. All of them. Sorry, that’s greedy.",
      "Go safely. I’ll pray. Sorry. I’ll pray anyway."
    ],
    "flatter": {
      "good": [
        "Oh! Oh, no. Truly? Ismene forgive me, that’s lovely."
      ],
      "bad": [
        "Please don’t. I’d have to confess liking it."
      ]
    },
    "mock": {
      "laugh": [
        "Oh! Ha. I know. I apologised to a door this morning."
      ],
      "hurt": [
        "…Yes. I know. Sorry."
      ],
      "fury": [
        "The gods hear that, {you}. Every word. I hope Vael’s listening."
      ]
    },
    "matter": {
      "tag": "the vow under their coif",
      "hint": [
        "I don’t take my coif off. Not even to sleep. It’s a promise.",
        "«d2»Have you ever made a bargain with a god? Don’t."
      ],
      "tell": [
        "I had a fever at twelve. They laid out my burial linen. I cut off my hair and gave it to Ismene and vowed her what I loved best.",
        "I lived. The hair never grew right. I keep it covered. That was the easy part.",
        "My sister died that spring. She was what I loved best. I never meant her. I pray before every bell to ask the Lamp if she misheard. She never answers."
      ]
    }
  },
  // Alaric Ashgrave
  alaric: {
    "meet": "Alaric. Of Ashgrave, and its heir. You’ll have heard. If not, you have now.",
    "hello": {
      "warm": [
        "{you}. I find I don’t mind you. Treasure that.",
        "Ah. Sit. You’re one of the few I needn’t watch closely."
      ],
      "plain": [
        "{you}. Is there something?",
        "Good day. I’m sure it is, for someone."
      ],
      "cold": [
        "Ah, {you}. I remember you. Day and hour.",
        "You’re standing in my light. You usually are."
      ]
    },
    "small": [
      "I keep a little book. Slights, with the date. It saves my memory for better things.",
      "Courtesy is a door, {you}. One holds it open. One can also close it on someone’s hand.",
      "«w:dagny»Dagny thinks honesty is a virtue. It is a habit, like biting one’s nails.",
      "«w:magnus»Magnus follows me about like a grey old dog. I find I have stopped telling him not to.",
      "«d3»Third on the Standing. I shall have to discover who the other two are, and why."
    ],
    "bye": [
      "You may go.",
      "Until we next have cause."
    ],
    "flatter": {
      "good": [
        "Yes. Well observed. You may continue observing."
      ],
      "bad": [
        "I know when I’m being polished, {you}. I own a great deal of silver."
      ]
    },
    "mock": {
      "laugh": [
        "Clever. I shan’t write that one down. Probably."
      ],
      "hurt": [
        "Noted. With the date."
      ],
      "fury": [
        "You have a short memory. Mine is very long. Let us see which outlasts the year."
      ]
    },
    "matter": {
      "tag": "the book of slights",
      "hint": [
        "There’s a page in my book with your name on it. It’s quite short. For now.",
        "«d2»I began the book when I was six. Do you know the first entry?"
      ],
      "tell": [
        "Small calfskin. I’ve filled four of them. I burn them when they’re full and recopy what remains unpaid.",
        "The first entry is my father. ‘The ninth of Thaw. Said I would make a poor heir, before the steward.’",
        "Every entry since has been practice. He comes up for the last feast. I intend to be ready. I do not know yet for what."
      ]
    }
  },
  // Magnus Ashgrave
  magnus: {
    "meet": "Magnus, Ashgrave. Don’t mind me. I’ll be just behind them, keeping an eye on the door.",
    "hello": {
      "warm": [
        "{you}. Glad. Come stand where I can see you both.",
        "There you are. Good. One less to look for."
      ],
      "plain": [
        "{you}. Evening. Or near enough.",
        "Mm. {you}. All well?"
      ],
      "cold": [
        "I see you, {you}. I always do.",
        "Keep away from my cousins. That’s all."
      ]
    },
    "small": [
      "Three doors to the hall, not two. The third’s behind the tapestry. Servants use it. So will someone else, one night.",
      "Grey at seventeen. Every man of my line. Father was white at thirty. People think I’m older and tell me things.",
      "«w:ilse»Ilse doesn’t eat her bread. Gives it to me. I give it back when she’s not looking.",
      "«w:alaric»Alaric doesn’t want me watching his back. He’d notice if I stopped.",
      "«w:dagny»Dagny will start a fight. I don’t stop her. I stand where the second man would come from."
    ],
    "bye": [
      "Go on. I’ll watch you to the door.",
      "Mind the corners."
    ],
    "flatter": {
      "good": [
        "…Kind. Not needed. Kind, though."
      ],
      "bad": [
        "I’ve seen that done before. It came before a knife."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Aye. Old man Magnus. I’ve heard worse."
      ],
      "hurt": [
        "Grey isn’t old. Not quite. Not yet."
      ],
      "fury": [
        "Say what you like of me. Touch a cousin and you’ll not see me coming. Nobody does."
      ]
    },
    "matter": {
      "tag": "the grey in their hair",
      "hint": [
        "It’s not age, the grey. It’s the line. It’s a warning, if you like.",
        "«d2»My father’s forty this winter. If he sees it."
      ],
      "tell": [
        "The men of my line go grey early, and then go. None past forty-one. Grandfather, his brothers, all of them.",
        "It starts with the hands. Father’s shake now. He hides them in his sleeves at table. I’ve been watching mine.",
        "So I’ll never be heir of anything worth having. I’ve twenty years. I mean to spend them keeping the ones who’ll last. That’s all the watching ever was."
      ]
    }
  },
  // Vesna Morrow
  vesna: {
    "meet": "Vesna Morrow. Yes, the hair is dyed, and yes, the lip is split. Ask me how and I'll tell you a lovely story.",
    "hello": {
      "warm": [
        "There you are. I was getting bored of everyone else, {you}.",
        "Come here, {you}. Sit. Tell me something wicked and I'll tell you something worse."
      ],
      "plain": [
        "{you}. You look as though you want something. Most people do, around me.",
        "Oh, it's you. Well, you'll do until someone better comes along."
      ],
      "cold": [
        "Still alive, {you}? How persistent of you.",
        "Don't stand so close. People will think I've lowered my standards."
      ]
    },
    "small": [
      "I had the lip from a fencing master's ring. Or a girl I kissed in the kitchens. It changes with the audience.",
      "The dye comes from a beetle. Crushed. Thousands of them, for one head. I think about that when I'm brushing it.",
      "«w:lucan»Lucan lets me tease him about the eye. Once. Then he goes very still, and I find something else to do.",
      "«d3»I watched the Standing go up this morning. Lovely to see who cries in public and who waits till the dormitory.",
      "«meal»Pass me the salt, {you}. No, I'll do it myself. I like to see what people's hands do when I lean across them.",
      "«!kin»Everyone wants to be my friend in the first week. I keep count of the ones still trying by the third."
    ],
    "bye": [
      "Off you go. I'll miss you a little, then not at all.",
      "Run along, {you}. Do something I'll hear about."
    ],
    "flatter": {
      "good": [
        "Oh, you are sweet. I could keep you.",
        "Say it again, slower. I want to remember the shape of it."
      ],
      "bad": [
        "That was clumsy, {you}. Try flattering someone who hasn't heard it done well."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Oh, that had a little blade in it. I'm proud of you."
      ],
      "hurt": [
        "...How charming. I'll remember that, word for word."
      ],
      "fury": [
        "Say it again, {you}, and I'll give you a lip to match mine."
      ]
    },
    "matter": {
      "tag": "the split lip",
      "hint": [
        "Which story did I tell you about the lip? I lose track. Tell me, so I don't contradict myself.",
        "«d2»It opened again in the night. I always bite it when I sleep."
      ],
      "tell": [
        "The ring, the kitchen girl, the fall from a horse. None of them. I like watching people pick their favourite.",
        "It was my father. The day I came down with my hair dyed red. He said the colour was for those who had bled for it, so he obliged me.",
        "I keep it open on purpose, {you}. Every time it heals I bite it again. I want him to see it when I come home heir and he has to kneel."
      ]
    }
  },
  // Nerys Morrow
  nerys: {
    "meet": "I am Nerys, of the Morrows. I will learn your name properly, if you don't mind. I keep names.",
    "hello": {
      "warm": [
        "Vael keep you, {you}. I lit a candle for the living this morning. Yours was one.",
        "{you}. Good. You're here. I'd noticed you weren't, earlier."
      ],
      "plain": [
        "Vael keep you.",
        "{you}. Is there something you need?"
      ],
      "cold": [
        "I see you, {you}. That is all I will say.",
        "Ismene remembers everything. So do I."
      ]
    },
    "small": [
      "I have two hundred and eleven names of the Morrow dead. I say them all before the dawn bell. It takes nearly the hour.",
      "The chapel candles here are tallow. Ours at home are beeswax. The dead don't mind, I suppose, but I do.",
      "«d2»Four were missing from chapel this morning. I won't say who. They know.",
      "«w:severin»Severin's branch is not on my list. I was told not to keep it. I keep it in a separate book.",
      "«in:chapel»Speak softly here, {you}. The Bellwarden hears even in his sleep, if he slept.",
      "«d3»I read the Tally Stone more often than the Standing. Someone should."
    ],
    "bye": [
      "Go with the Lamp, {you}.",
      "I will remember you said goodbye. Not everyone does."
    ],
    "flatter": {
      "good": [
        "That is kind. I'll take it to chapel and give thanks for it."
      ],
      "bad": [
        "Flattery is a debt, {you}. I'd rather not owe you."
      ]
    },
    "mock": {
      "laugh": [
        "Hm. Vael was a soldier. He'd have laughed at that too."
      ],
      "hurt": [
        "...I will pray for you. I mean that less kindly than it sounds."
      ],
      "fury": [
        "Blood remembers, {you}. And I write it down."
      ]
    },
    "matter": {
      "tag": "the unnamed candle",
      "hint": [
        "There is one candle I light with no name. Don't ask me why. Not yet.",
        "«d2»I bought an extra candle from the chapel sacristan. He asked whom it was for. I said nobody."
      ],
      "tell": [
        "The family struck a name from the roll, years ago. I would not strike it from mine. I light a candle for a man I am not allowed to mourn.",
        "He was my father's brother. He refused a duel, at this Academy. They called it cowardice and cut him out. He died the next winter.",
        "I found him on the Tally Stone. Low down. And under his name, in a smaller hand: “refused”. Someone here keeps a list like mine, {you}. I mean to learn who."
      ]
    }
  },
  // Lucan Morrow
  lucan: {
    "meet": "Lucan. Morrow. Don't look at the patch, look at this eye; it's the one that's watching you.",
    "hello": {
      "warm": [
        "{you}! Good. Want to go and pick a fight? No? I'll pick it, you watch.",
        "There you are. I was bored enough to start one without you."
      ],
      "plain": [
        "{you}.",
        "What? I'm looking for someone to cross blades with. Unless it's you."
      ],
      "cold": [
        "Come any closer and I'll take it as an invitation, {you}.",
        "Keep walking. I've only the one eye and it's busy."
      ]
    },
    "small": [
      "The patch itches in the damp. I scratch it with a knife point. Don't make that face.",
      "I lost the eye at fifteen. Fair trade. The other boy lost more. Ask him, if you can find him.",
      "«d3»The Blade master won't pair me with anyone now. He says I don't stop when he says stop. I say he says it too soon.",
      "«out»Somebody's going to try me before the year's out. I'm leaving my left side open. Let's see who's clever.",
      "«w:vesna»Vesna calls me Cyclops when she wants something. She always wants something.",
      "«!kin»Morrows never forgive, they say. Not true. I forgive anyone who makes me bleed. It means they were worth it."
    ],
    "bye": [
      "Go on. Don't die before I get to you.",
      "Later, {you}. Keep your guard up."
    ],
    "flatter": {
      "good": [
        "Ha. Say that at the training ground, loud, so they all hear it."
      ],
      "bad": [
        "Flattery's for men who can't fight, {you}. Which are you?"
      ]
    },
    "mock": {
      "laugh": [
        "Ha! That's good. That's very good. Now do it with a sword."
      ],
      "hurt": [
        "...Fine. That one landed. Mark it down."
      ],
      "fury": [
        "Name the hour, {you}. Training ground. Bring your second."
      ]
    },
    "matter": {
      "tag": "the other boy",
      "hint": [
        "Everyone asks about the eye. Nobody asks about the other boy. Funny, that.",
        "«d2»I dreamed about the duel again. I won again. I always win in it, and I always wake up sick."
      ],
      "tell": [
        "His name was Aubric. We grew up in the same yard. We fought over a word he said about my mother. I don't remember the word.",
        "I took his sword hand. Clean at the wrist. His house sent mine a bill for it, and my father framed it.",
        "I'm not looking for the next duel, {you}. I'm looking for someone good enough to take the other eye. Then I can stop. Tell the cousins and I'll kill you."
      ]
    }
  },
  // Severin Morrow
  severin: {
    "meet": "Severin. Of the Morrows. There are other Morrows who would tell you more about me, and less of it true.",
    "hello": {
      "warm": [
        "{you}. You may walk with me, if you don't talk.",
        "...{you}. I'd hoped it would be you."
      ],
      "plain": [
        "{you}.",
        "Yes?"
      ],
      "cold": [
        "No.",
        "You are in my light, {you}."
      ]
    },
    "small": [
      "The cloister has forty-one arches. One is newer than the rest. Nobody here can tell me why.",
      "«night»You're out late, {you}. So am I. Neither of us saw the other.",
      "My grandfather's portrait hangs in a room nobody opens. I've seen it once. I have his chin.",
      "«w:nerys»Nerys keeps a book she thinks I don't know about. With my branch in it. I've never thanked her. I won't.",
      "«w:emeric»Emeric smiles at me in the hall the way you smile at a dog that may bite. Wise of him.",
      "«d3»The Standing means nothing. They cut the dead into stone, not the clever."
    ],
    "bye": [
      "Go.",
      "...Until the cloister, then."
    ],
    "flatter": {
      "good": [
        "...Hm. You mean it. That's rarer than you know."
      ],
      "bad": [
        "Don't. I've had courtesy from better liars."
      ]
    },
    "mock": {
      "laugh": [
        "...That was almost funny. Almost."
      ],
      "hurt": [
        "I see. Good to know what you are."
      ],
      "fury": [
        "My family has buried better than you, {you}. Some of them were family."
      ]
    },
    "matter": {
      "tag": "their walks in the cloister",
      "hint": [
        "You'll have heard I walk the cloister at night. It's true. Don't follow.",
        "«d2»Forty paces from the north arch. That's where I stop. Every night."
      ],
      "tell": [
        "My branch was the eldest once. My grandfather would have been the head of the house.",
        "He killed his brother here, in the cloister, to be heir. Then it came out he'd done it from behind. They cut our whole branch from the tree. Blood remembers.",
        "I had a letter in my first week. No name. It said a branch can be grafted back if it bleeds the right blood. I walk where he did it, {you}, and I haven't said no."
      ]
    }
  },
  // Emeric Morrow
  emeric: {
    "meet": "Emeric Morrow, and you needn't brace yourself. I'm the Morrow people come to when they'd rather not be stabbed.",
    "hello": {
      "warm": [
        "{you}! Just the person. Sit, I've news and nobody worth telling it to.",
        "Ah, {you}. You've the look of someone with a problem. Let me solve it; I'll enjoy it."
      ],
      "plain": [
        "{you}. Good day to you. Is it business or pleasure?",
        "Ah. {you}. What can I do for you?"
      ],
      "cold": [
        "{you}. I'm busy, and I'm being polite about it.",
        "Let's not, {you}. I'd hate to stop being reasonable."
      ]
    },
    "small": [
      "A calm voice gets further than a knife. I keep the knife anyway. Belt, left side. I like you to know where it is.",
      "«!kin»{H:corvane} sent for me twice this week to settle a quarrel. I settled it. They owe me now, and they know it.",
      "«d3»I'm ninth on the Standing. Not first; first gets poisoned. Ninth gets invited to things.",
      "«w:lucan»Lucan starts fights and I finish the conversations afterwards. Between us we're very nearly one sensible man.",
      "I have a list of everyone in the year and what they want. It's shorter than you'd think. Most of them want the same thing.",
      "«meal»Watch who sits with whom tonight, {you}. Treaties are made over the bread long before Aune hears of them."
    ],
    "bye": [
      "A pleasure, as ever. Do send for me.",
      "Off you go. Mind the stairs; I mean that kindly."
    ],
    "flatter": {
      "good": [
        "Ha, careful. I'm susceptible to good judgement."
      ],
      "bad": [
        "Very nicely done, {you}. Now tell me what it's for."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Fair. I'll have that framed."
      ],
      "hurt": [
        "...Well. I thought we were past that sort of thing."
      ],
      "fury": [
        "I'm going to stay calm, {you}. You should find that frightening."
      ]
    },
    "matter": {
      "tag": "the knife they keep",
      "hint": [
        "The knife? A gift. From my mother. It has a use she was quite specific about.",
        "«d2»I've been sharpening the knife. Habit. Ignore it."
      ],
      "tell": [
        "My mother gave it to me at the gate with a name, written on the inside of my glove. A first-year. Not to be used unless talk fails.",
        "I've talked. I've been patient. I've come to like them, which was not in my instructions.",
        "She's written. If it isn't done by midwinter she sends a cousin who'll do it loudly and badly, and hang for it. Tell me, {you}: what would a reasonable man do?"
      ]
    }
  },
  // Briony Thornwick
  briony: {
    "meet": "Oh, hello! I'm Briony. Thornwick. Would you like a sprig of mint? I've far too much of it.",
    "hello": {
      "warm": [
        "{you}! I saved you a cutting. Rosemary. For remembering, and for supper.",
        "There you are! I was hoping you'd come by. The thyme's flowered!"
      ],
      "plain": [
        "Hello, {you}! Mind the pot, it's balanced on nothing.",
        "Oh, hello. Have you eaten? You look as though you haven't."
      ],
      "cold": [
        "Oh. Hello, {you}. I'm sure you're busy.",
        "...Hello. I haven't anything for you today, sorry."
      ]
    },
    "small": [
      "I've eleven pots on my windowsill. Twelve if you count the one that's only dirt. It's thinking.",
      "I gave away my last mint this morning. Someone's stomach. I'll have more by the feast.",
      "«w:jessamy»Jessamy feeds the crows and I feed the people. We've agreed it's the same work, really.",
      "«w:fenna»Fenna says I shouldn't give things away without asking something back. I asked her what. She didn't know either.",
      "«d3»The Standing's up. I'm wherever I am. I don't mind. Plants don't grow faster for being looked at.",
      "The bow? My little sister tied it the morning I left. I can't retie it properly, so I don't take it off."
    ],
    "bye": [
      "Bye, {you}! Come back for your rosemary.",
      "Off you go. Eat something green!"
    ],
    "flatter": {
      "good": [
        "Oh! Oh, stop. No, don't stop. That was lovely."
      ],
      "bad": [
        "That's kind of you to say, I think. Is it a joke? It sounded a bit like a joke."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Oh, that's mean. And quite true. My bow is crooked."
      ],
      "hurt": [
        "Oh. I didn't think you'd... never mind. It's fine."
      ],
      "fury": [
        "I'm a Thornwick, {you}. I know which of my plants aren't for giving."
      ]
    },
    "matter": {
      "tag": "the plant they won't give away",
      "hint": [
        "Not that one. Sorry. That one's not for giving. Have the sage instead.",
        "«d2»Don't touch the grey one at the back. Wash your hands if you did."
      ],
      "tell": [
        "It came from home. Mother packed the cutting herself. She said, “For the day someone is unkind to you, and you are sure.”",
        "It's monkshood, {you}. I'm a Thornwick. I know exactly what she meant. I water it anyway. I can't seem to let it die.",
        "Mother wrote asking for a list of who owes me. I'd never kept one. I sat down to it and filled two pages without stopping, and I hated how easy it was."
      ]
    }
  },
  // Fenna Thornwick
  fenna: {
    "meet": "Fenna. Thornwick. The hood stays up; you'll get used to it, everyone does in the end.",
    "hello": {
      "warm": [
        "{you}. Come in out of the light. I've something you'll want to hear.",
        "There you are. I heard you coming three boards off. You walk honestly."
      ],
      "plain": [
        "{you}.",
        "Mm. {you}. Out and about, I see."
      ],
      "cold": [
        "I know where you sleep, {you}. Just so we understand each other.",
        "Walk on. Quietly, if you can manage it."
      ]
    },
    "small": [
      "There are nine boards in the dormitory passage that speak. I know all nine. I could walk it blind.",
      "The hood isn't to hide. It's so nobody sees which way I'm looking.",
      "«night»Shh. Third board from the stair. Step over it. Good.",
      "«w:kester»Kester cheats at cards with his left hand while you watch his right. I've told nobody. He owes me for it.",
      "«w:briony»Briony gives everything away and never notices who takes it. I notice. Someone should.",
      "«d3»I don't care about the Standing. I care who looks at it longest."
    ],
    "bye": [
      "Mind the boards.",
      "Go on. I'll know where you've gone."
    ],
    "flatter": {
      "good": [
        "...Hm. That's a good one. I'll keep it."
      ],
      "bad": [
        "You're working me, {you}. Badly. Ask what you want."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Fair. I'd have said worse about me."
      ],
      "hurt": [
        "...Right. Noted."
      ],
      "fury": [
        "Patience has teeth, {you}. Mine are small and I can wait."
      ]
    },
    "matter": {
      "tag": "the board that creaks at night",
      "hint": [
        "Someone crosses the passage at the second hour, every night. Not a proctor. They don't walk like proctors.",
        "«d2»Nine nights, now. Same board, same hour. I'm keeping count."
      ],
      "tell": [
        "I followed, once. They went down to the undercroft and came back with wet hems. There's nothing down there wet but the cistern.",
        "I went down myself in daylight. There's a ledge by the cistern with a candle-end on it, and something written on the stone in wax. Names, I think.",
        "Last night they stopped outside my door. Stood on the one board I'd hear. They knew I'd hear it, {you}. I've been the one being watched."
      ]
    }
  },
  // Katell Thornwick
  katell: {
    "meet": "Katell. Thornwick. I can outrun you, outclimb you, and I'll tell you so now to save us both the trouble.",
    "hello": {
      "warm": [
        "{you}! Race you to the well. No? Coward. Walk with me, then.",
        "There you are! I was up the bell-tower wall this morning. Don't tell anyone. Tell everyone."
      ],
      "plain": [
        "{you}. Morning. Or whatever it is.",
        "Hello. You want something? Say it straight."
      ],
      "cold": [
        "I don't like you, {you}. Better you hear it from me.",
        "Not today. I'd say something true and you wouldn't like it."
      ]
    },
    "small": [
      "I've climbed the chapel roof twice. The weathercock's loose. Someone will be killed by it, and it won't be me.",
      "My father's a forester. I could name every tree on the road here. Most of them were sick.",
      "«d3»I'm low on the Standing and I'll say why: I can't sit still in Lore. I'd rather be honest and low than lying and high.",
      "«w:silas»Silas waits. For what, he won't say. I asked him straight and he looked at me like I'd stepped on something.",
      "«out»See the ivy on the east wall? Takes my weight to the second window. I've tried.",
      "I told a lie once, when I was nine. By supper I'd confessed. I can't hold one; they come up like breakfast."
    ],
    "bye": [
      "Off you go. I'd catch you if you ran.",
      "See you, {you}. Try to keep up."
    ],
    "flatter": {
      "good": [
        "Ha! Yes. All true. Go on."
      ],
      "bad": [
        "That's not true and we both know it. Don't."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Fair. I did fall off that wall. Once."
      ],
      "hurt": [
        "...That's not fair. And you know it's not."
      ],
      "fury": [
        "Say that at the top of the bell tower, {you}. I'll meet you there. One of us comes down the quick way."
      ]
    },
    "matter": {
      "tag": "the lie they're keeping",
      "hint": [
        "I've a lie going. Days old now. It's the longest I've ever kept one. I feel sick.",
        "«d2»Don't ask me where I was this morning. I'll tell you, and I mustn't."
      ],
      "tell": [
        "I said on the first day I'd never been here before. I have. I was small. My father was the Academy's forester.",
        "They let him go when I was seven. That's what Mother was told. He never came home. The Provost's seal was on the letter.",
        "I've been over the wall into the wood past the gate. There's a mound under the yews, {you}, with no stone. I'm going to dig, and I'm not going to lie about it to anyone."
      ]
    }
  },
  // Kester Thornwick
  kester: {
    "meet": "Kester, of the Thornwicks. Do you play? Cards, I mean. No? Good, then we can be friends.",
    "hello": {
      "warm": [
        "{you}! Pull up a stool. I'll deal you in and let you win. It's the only gift I give.",
        "Ah, my favourite. Don't tell the others; they all think it's them."
      ],
      "plain": [
        "{you}. Afternoon. Or near enough.",
        "Hello, {you}. Feeling lucky? Don't."
      ],
      "cold": [
        "{you}. I'd tip my hat, but I don't, so.",
        "Ah. You. The table's full, sorry. It's always full, for you."
      ]
    },
    "small": [
      "I won three suppers and a penknife last night. I lost a boot on purpose. People like to beat me now and then.",
      "The hat? Comes off for the Provost. Nobody else. Not the gods, if they asked.",
      "«w:ivo»Ivo holds the stakes for every game in the year. Honest as a weight. It's very hard to cheat around him.",
      "«w:fenna»Fenna knows I cheat. I know she knows. We've an arrangement, and it's that neither of us says the word.",
      "«eve»There's a game in the undercroft after supper. Bring coin you don't need, or a secret you don't mind losing.",
      "«d3»Merit is just a deck the masters deal. Learn their tells and you'll climb. I've learned three."
    ],
    "bye": [
      "Off you go. Count your purse on the way.",
      "Luck, {you}. You'll need more than I'll give you."
    ],
    "flatter": {
      "good": [
        "Ha! You've a gift. Not as good as mine, but a gift."
      ],
      "bad": [
        "Oh, that's a weak hand. I'd fold, if I were you."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Lovely. I'll owe you one for that."
      ],
      "hurt": [
        "...Ah. Well. That one cost me."
      ],
      "fury": [
        "You've no idea what I know about you, {you}. Shall we play for it?"
      ]
    },
    "matter": {
      "tag": "the hat",
      "hint": [
        "Nobody touches the hat. Not even in fun. Especially not in fun.",
        "«d2»I was out last night after the bell. A proctor saw me and walked on. Don't ask why."
      ],
      "tell": [
        "I play cards with the Provost. Late, in his rooms. He sends a servant for me when the evening bell's gone.",
        "He lets me win. Then he asks who's been losing to me this week, and what they said while they lost. I tell him. He's very good company.",
        "There's a note sewn in the hatband in his hand: leave to be out after the bell. That's why it only comes off for him. Two I've named are on the Tally Stone now, {you}."
      ]
    }
  },
  // Silas Thornwick
  silas: {
    "meet": "Silas. Thornwick. That's all you need for now.",
    "hello": {
      "warm": [
        "{you}. Sit, if you like. I don't mind the company. Yours.",
        "...You came back. Good."
      ],
      "plain": [
        "{you}.",
        "Mm."
      ],
      "cold": [
        "I'm waiting for someone, {you}. It isn't you.",
        "Go away. Slowly. I'm watching how you do it."
      ]
    },
    "small": [
      "Patience has teeth. Most of the family say it like a motto. I say it like a recipe.",
      "Foxglove looks like nothing, all spring. Then it doesn't.",
      "«meal»Watch who eats from the common dish and who waits for someone else to try it. That's the year in one table.",
      "«w:katell»Katell asked me what I was waiting for. To my face. It's the most honest thing anyone's done to me here.",
      "«w:briony»Briony gave me a pot of thyme. I've kept it alive. I didn't expect to.",
      "«d3»I'm middling on the Standing. Middling isn't culled and isn't watched. I've chosen it."
    ],
    "bye": [
      "Go on.",
      "...Later, {you}."
    ],
    "flatter": {
      "good": [
        "...Thank you. I'll think about that."
      ],
      "bad": [
        "I can see the hook, {you}. Don't bother with the worm."
      ]
    },
    "mock": {
      "laugh": [
        "...Ha. All right. You get that one."
      ],
      "hurt": [
        "I'll remember that. Not now. Later."
      ],
      "fury": [
        "I can wait, {you}. That should worry you more than shouting."
      ]
    },
    "matter": {
      "tag": "what they're waiting for",
      "hint": [
        "I'm waiting. I'll know it when it comes. Don't ask for what.",
        "«d2»Nearly. Not yet. Nearly."
      ],
      "tell": [
        "My father died over one winter. Slowly. Our own house's physicians sat by him and called it a wasting.",
        "It wasn't. It was a thing only our family knows how to brew. One of the branches did it, for his seat on the house council.",
        "The one who brewed it sent a child here, {you}. One of my cousins in this year. I've had the means since the first day. I'm waiting to be sure the child knew."
      ]
    }
  },
  // Odile Corvane
  odile: {
    "meet": "Odile. Yes, the mask. It hides nothing, which is rather the point: I want you to see me watching. And you are?",
    "hello": {
      "warm": [
        "There you are. I’ve saved you a secret. A small one, but fresh.",
        "{you}. Sit close; the pillars have ears, and I’d rather they were mine."
      ],
      "plain": [
        "{you}. Tell me something I don’t know.",
        "Good day. Or is it? You’ll tell me, I expect."
      ],
      "cold": [
        "Ah. {you}. I know what you said about me. Word for word.",
        "I’d smile, but you’d only wonder what it cost you."
      ]
    },
    "small": [
      "Everyone tells a woman in a mask their secrets. I think they feel it’s already half hidden.",
      "I collect confidences the way some girls collect ribbons. Mine are better kept.",
      "«d2»Three people have confided in me since dawn. Two of them about the same boy.",
      "«w:corin»Corin heard it first. He always hears it first. Then he tells it wrong, and I have to tell it right.",
      "«meal»Watch who passes the salt to whom. Half the treaties in this hall are made over a salt cellar."
    ],
    "bye": [
      "Go on. I’ll know where you went.",
      "Keep a secret for me while you’re gone. Any secret. I’ll check."
    ],
    "flatter": {
      "good": [
        "Oh, you do it prettily. I shall keep that one."
      ],
      "bad": [
        "That’s the line you used on someone else on Tuesday. I was there."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Wicked. I’ll have that repeated by supper, with your name on it."
      ],
      "hurt": [
        "…The mask doesn’t hide what you think it hides, {you}. It hides nothing. That’s what you just hit."
      ],
      "fury": [
        "I know four things about you that you’d die to keep. I had been saving them. I have stopped."
      ]
    },
    "matter": {
      "tag": "the ribbon box",
      "hint": [
        "Someone has been at my ribbon box. Don’t laugh. It matters more than it sounds.",
        "«d2»If you see a black ribbon anywhere, on anyone, tell me. I won’t ask how you came by it."
      ],
      "tell": [
        "The ribbons are confidences. Each one knotted a certain way. Only I can read the knots. Everything anyone’s told me, in a little lacquer box.",
        "The black one’s gone. The only one whoever took it couldn’t read, and the only one that mattered. They can’t read it. They know it’s mine.",
        "It was my own. At twelve I sold a cousin’s secret to my mother. He was sent to the passes and never came back. I’ve kept everyone’s since, so I’d never have to tell mine."
      ]
    }
  },
  // Yvaine Corvane
  yvaine: {
    "meet": "Oh! I’m— Yvaine. Sorry. I’m usually in the library. I mean, I’m usually not out here. With people.",
    "hello": {
      "warm": [
        "{you}! I found the book you wanted. It was misfiled, obviously. Everything is.",
        "Oh, good, it’s you. I can stop pretending to read."
      ],
      "plain": [
        "Oh. Hello. Sorry, I was— counting.",
        "Good day, {you}. Is it the bell? I never hear the bell."
      ],
      "cold": [
        "I— was just leaving. Sorry.",
        "{you}. Please don’t. Whatever it is. Please."
      ]
    },
    "small": [
      "The library shelves Sarth under Locks, not Gods. Whoever did that should be shot. Quietly. With a footnote.",
      "I clean my pince-nez when I’m nervous. I’ve worn the left lens thin.",
      "«in:library»Don’t touch that one. Or that. Actually, sit on your hands, if you don’t mind.",
      "«d3»I knew the answer in Lore today. I always know the answer. I just never get my mouth open in time.",
      "There are books in there I wish I hadn’t read. I can’t unshelve them from my head."
    ],
    "bye": [
      "Sorry, I have to go, the catalogue won’t— it won’t correct itself.",
      "Goodbye. Mind the third step down, it’s loose. Nobody believes me."
    ],
    "flatter": {
      "good": [
        "Oh. Oh, that’s— thank you. I’ll think about that for a week."
      ],
      "bad": [
        "You don’t have to say that. People say things to me when they want a book found."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Yes. Fair. I do look like an owl someone stepped on."
      ],
      "hurt": [
        "…I’d rather you hadn’t said that. I’m going to go and sit somewhere quiet."
      ],
      "fury": [
        "I know where every book in that library is, {you}. Including the ones about you. Don’t."
      ]
    },
    "matter": {
      "tag": "the marginalia",
      "hint": [
        "Someone has been writing in the margins of the Lore books. In pencil. It’s barbarous.",
        "«in:library»Don’t open that. The margins. I— just don’t."
      ],
      "tell": [
        "The notes are good. Better than good. They correct the text, and they’re right every time. I’ve checked them all.",
        "I held one up against my own notes. The slant, the way I make my esses. It’s my hand. I have never opened those books.",
        "The newest is in a book nobody’s borrowed in forty years. Dated the last day of this year. It says, “I should never have catalogued it.” I don’t know what it is yet."
      ]
    }
  },
  // Dorian Corvane
  dorian: {
    "meet": "Dorian. Of Corvane, for now. You’ll want to remember the face; one day it will be at the head of the hall.",
    "hello": {
      "warm": [
        "{you}. You may walk with me. I was going to permit it anyway.",
        "Ah, my good {you}. I’ve been composing my first address as Provost. You’re in it."
      ],
      "plain": [
        "{you}. Brief, if you would. I have an appointment with my own reflection.",
        "Good day. You may speak."
      ],
      "cold": [
        "Ah. You. I shall remember this conversation when I’m Provost.",
        "Must you stand there? You’re in my light."
      ]
    },
    "small": [
      "The monocle is plain glass. Everyone knows. It’s not for seeing; it’s for being seen to see.",
      "I’ve measured the Provost’s chair. It will need a cushion. He sits too low.",
      "«d3»I’ve no intention of topping the Standing. Top looks like trying. Second looks like grace.",
      "«meal»Do sit up. You’re eating in the hall, not a byre. Someone may be painting this.",
      "«w:anselm»Anselm hears everyone’s sins. I expect he’ll be my chaplain. I’ll give him a better hat."
    ],
    "bye": [
      "You’re dismissed. Kindly.",
      "Go. Think about me a little. Everyone does."
    ],
    "flatter": {
      "good": [
        "Yes, well. Accurate, at least. You’ll go far in my administration."
      ],
      "bad": [
        "Clumsy. If you mean to flatter a future Provost, do it in writing."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Very well. I am a little ridiculous. It’s part of the charm."
      ],
      "hurt": [
        "…I see. The glass is plain, {you}. The rest of me isn’t. Remember that."
      ],
      "fury": [
        "I am keeping a list for my first year in office. You have just been written at the top of it."
      ]
    },
    "matter": {
      "tag": "the plain glass",
      "hint": [
        "«d2»Stand on my right, would you. I prefer my right. No reason.",
        "Don’t come at me from the left. It’s rude. That’s all."
      ],
      "tell": [
        "It is plain glass, yes. Everyone knows. Nobody has ever asked why a man wears plain glass.",
        "My left eye is going. Slowly. The monocle gives me a reason to squint that looks like contempt. Contempt they forgive.",
        "By midwinter I won’t see a blade coming from that side. A Provost needn’t fence; I need only live to be one. You’re the only one who knows which side to stand."
      ]
    }
  },
  // Corin Corvane
  corin: {
    "meet": "Corin. You didn’t hear me come up. Nobody does. Don’t take it personally.",
    "hello": {
      "warm": [
        "Psst. {you}. I’ve heard something. You’ll want it before it goes round.",
        "There you are. Been beside you since the arch, if you want to know."
      ],
      "plain": [
        "{you}.",
        "Mm. Afternoon. Or whatever it is."
      ],
      "cold": [
        "Funny. I’ve heard a thing or two about you lately. I passed them on.",
        "{you}. Keep walking. I was never here."
      ]
    },
    "small": [
      "If you heard it, I heard it first. Probably said it, too, only differently.",
      "A rumour’s like bread. Pass it on whole and it’s gone stale by supper. Change a word and it rises.",
      "«eve»Proctor on the east stair changes at the evening bell. Forty heartbeats, nobody there. Just saying.",
      "«w:odile»Odile puts things right that I put wrong. We don’t speak. We understand each other perfectly.",
      "«d2»Three people in this quad have lied to you today. I’ll tell you which for a favour."
    ],
    "bye": [
      "Didn’t see me go. Never do.",
      "Right. Forget I said anything. Everyone else will."
    ],
    "flatter": {
      "good": [
        "Hm. You noticed me. That’s rarer than it sounds."
      ],
      "bad": [
        "Nice. Who told you to say that? I’ll find out anyway."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Good one. That’ll be round the year by dusk, only better."
      ],
      "hurt": [
        "…Right. I’ll remember you said it. I remember everything said."
      ],
      "fury": [
        "By tomorrow there’ll be a story about you that isn’t true. By the day after, it will be."
      ]
    },
    "matter": {
      "tag": "the rumour that won’t change",
      "hint": [
        "There’s a rumour going round about me. I didn’t start it. That’s new.",
        "«d2»Have you heard anything about me? Exactly as you heard it. Word for word."
      ],
      "tell": [
        "Every rumour in this place goes through me sooner or later. This one came round to me already made. I don’t know whose it is.",
        "So I changed it. The way I do. Passed it on wrong. Two days later it came back word for word as it was. Rumours don’t do that. Somebody’s steering it.",
        "It says I’ll be cut into the Tally Stone before the fifteenth day. Rumours bend in this place. This one won’t. So someone means it true."
      ]
    }
  },
  // Anselm Corvane
  anselm: {
    "meet": "Anselm. Of Corvane, though I hope you’ll forgive me for it. I mean to take orders, if Vael lets me see the end of the year.",
    "hello": {
      "warm": [
        "{you}. Gods keep you. Sit, if you like. I’ve nowhere better to be than here.",
        "There you are. I lit a candle for you this morning. Don’t ask which god; all of them."
      ],
      "plain": [
        "Peace, {you}.",
        "Good day. Ismene keep your memory and Vael your edges."
      ],
      "cold": [
        "{you}. I’ll pray for you. I mean that, whatever you think.",
        "I forgive you. That’s not the same as wanting to talk."
      ]
    },
    "small": [
      "People tell me the truth. I don’t know why. I never ask for it, and it’s heavy.",
      "The biretta was my uncle’s. He took orders too. He said the hat comes before the vocation, and to wear it till it fits.",
      "«in:chapel»Don’t kneel there; that stone’s cracked. Kneel by me. Vael hears just as well on this side.",
      "«w:dorian»Dorian’s promised to make me his chaplain. I’ve promised to pray for him. I think I got the harder bargain.",
      "«night»The Bellwarden doesn’t sleep. I find that a comfort. Someone ought to be awake."
    ],
    "bye": [
      "Go with the gods. Any of them who’ll have you.",
      "Vael keep you. I’ll be in the chapel, if you need to say something to someone."
    ],
    "flatter": {
      "good": [
        "That’s kind. Too kind. I’ll confess the pleasure of it later."
      ],
      "bad": [
        "Pride is a sin, {you}. Don’t make me commit it to please you."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Gods know it’s true. I look like a crow in a hat."
      ],
      "hurt": [
        "…That’s fair, maybe. I’ll pray on it. And for you."
      ],
      "fury": [
        "I’ll forgive you. I’m obliged to. I’m not obliged to do it quickly."
      ]
    },
    "matter": {
      "tag": "the confession",
      "hint": [
        "Someone knelt by me in the chapel last night. I wish they hadn’t.",
        "Is a promise still a promise if you never had the right to make it?"
      ],
      "tell": [
        "Someone knelt beside me in the dark and confessed. I told them I’m not ordained. They confessed anyway. Everyone does, with me.",
        "It wasn’t a sin done. It was one planned. A name and a night. A priest would keep it. I’m not a priest. Not yet.",
        "The night is close. If I speak, I break a seal before I’ve taken it, and I’ll never be ordained. If I don’t, someone dies. Vael won’t answer me. Will you?"
      ]
    }
  },
  // Sabine Aurel
  sabine: {
    "meet": "Sabine. Look as long as you like; everyone does. The mask is gold, and no, you may not touch it.",
    "hello": {
      "warm": [
        "{you}. You may stand where people can see us together. It’ll do you good.",
        "Ah, there you are. Walk with me; I want to be looked at, and you help."
      ],
      "plain": [
        "{you}.",
        "Yes? Don’t hover. People will think you’re staff."
      ],
      "cold": [
        "You’re in my light, {you}.",
        "Ah. You. I had almost managed to forget you existed."
      ]
    },
    "small": [
      "The left of my face is gold. The right is merely beautiful. People never know which to look at.",
      "I’d rather be stared at than overlooked. Overlooked is how you end up on the Tally Stone, unremarked.",
      "«meal»I always sit where the candles catch the mask. It costs nothing and it costs everyone else their supper.",
      "«w:seraphine»Seraphine keeps a list of who’s been delightful to her. I keep a list of who’s looked at her instead of me. It’s shorter.",
      "«d3»Grace this morning. The master couldn’t take his eyes off me. I’ll call that merit."
    ],
    "bye": [
      "You may go. Look back once; it’s expected.",
      "Go on. I’ll be easy to find. I always am."
    ],
    "flatter": {
      "good": [
        "Yes. Well. You’re not wrong, and you said it where people heard. Good."
      ],
      "bad": [
        "Flattery is for faces that need it. Mine doesn’t."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Bold. Nobody mocks me to the mask. I rather like it."
      ],
      "hurt": [
        "…You’ve no idea what’s under this, {you}. Don’t guess aloud."
      ],
      "fury": [
        "Say it again, louder. I want the whole hall to see what you are when I’m done with you."
      ]
    },
    "matter": {
      "tag": "what’s under the mask",
      "hint": [
        "Everyone assumes there’s a scar. I let them. A scar is interesting.",
        "«d2»Don’t look at me while I sleep. Nobody looks at me while I sleep."
      ],
      "tell": [
        "You want to know what’s under it. Everyone does. That’s what it’s for, {you}. That’s all it’s for.",
        "There’s no scar. There’s nothing. A perfectly ordinary half a face. Ordinary is the one thing an Aurel can’t survive.",
        "I put it on at nine, the year my sister was born prettier. They stopped looking at her. Without it I’m only the plain one. I’ll wear it to my grave."
      ]
    }
  },
  // Seraphine Aurel
  seraphine: {
    "meet": "Seraphine. And you are delightful, I can tell already. Do let’s be friends; I shall remember that you were.",
    "hello": {
      "warm": [
        "{you}! Darling. You’re on my list, you know. Near the top.",
        "There you are. Every room is better with you in it; I’ve been saying so."
      ],
      "plain": [
        "{you}, how lovely. Lovely. Tell me everything.",
        "Good day, sweet. Is that a new cuff? It isn’t? Well, it suits you."
      ],
      "cold": [
        "{you}. Still here. How brave.",
        "Oh, it’s you. I’d forgotten. I don’t usually forget."
      ]
    },
    "small": [
      "This circlet was my grandmother’s. She wore it to three weddings and a war. All of them went her way.",
      "I keep a list of who’s been delightful to me. Not a grudge list. Just a list.",
      "«d3»I don’t care about the Standing. I care who’s on it near me. Those are the ones to marry.",
      "«meal»Aune bless a feast. Everyone’s honest after the third cup, and nobody remembers being.",
      "«w:dorian»Dorian wants to be Provost. I want to be the woman the Provost asks first. We’ll get on."
    ],
    "bye": [
      "Go on, sweet. I’ll put you down as delightful.",
      "Until supper. Wear the good cuff."
    ],
    "flatter": {
      "good": [
        "Oh, aren’t you a dear. That goes on the list. In ink."
      ],
      "bad": [
        "Darling. I invented that one. Try another."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Wicked thing. I shall forgive you by supper. Probably."
      ],
      "hurt": [
        "…Oh. I see. I’ll have to move you down the list, {you}. I hate doing that."
      ],
      "fury": [
        "I don’t shout. I write. Your name is coming off one list and onto another."
      ]
    },
    "matter": {
      "tag": "the circlet",
      "hint": [
        "«d2»Don’t knock my circlet, sweet. It’s heavier than it looks. Or— lighter. Never mind.",
        "Do you know any {H:pell} who can weigh gold honestly? For a friend."
      ],
      "tell": [
        "Grandmother gave it to me the morning I left. She doesn’t give things. She lends them, and keeps the receipt.",
        "I had it weighed. Gilt over lead. The stones are glass, good glass, but glass. She sold the real one and never said a word.",
        "Which means we aren’t what we look. Nobody must weigh the rest of us. I need a marriage made by midwinter, {you}, and it must look like love."
      ]
    }
  },
  // Zelie Aurel
  zelie: {
    "meet": "Zelie! Ha, sorry, I’m loud. Twenty on you lasting the month, by the way. Don’t let me down.",
    "hello": {
      "warm": [
        "{you}! I’ve got a bet on you. Don’t ask which way, you’ll only worry.",
        "Ha! There you are. Sit, sit. I’ll stand you a cup if you lose me a wager."
      ],
      "plain": [
        "Hullo, {you}. What are the odds of this, eh?",
        "Oh, it’s you. Lovely. Anything to bet on today?"
      ],
      "cold": [
        "Ha. You. I had you at long odds for being a bore. Pays nicely.",
        "{you}. Shift, would you? You’re blocking the dice."
      ]
    },
    "small": [
      "Our money’s new. Two generations. I don’t mind. New money still buys the good wine.",
      "I bet on everything. Rain, bells, which master trips. I bet on myself once a week. Always to win.",
      "«d3»I’ve a book on the Standing. Lovely odds on the middle. Nobody ever bets the middle.",
      "«w:leopold»Leopold calls us tradesmen. I call him Leopold. Only one of those is an insult.",
      "«out»Bet you a supper I can climb that wall before the proctor turns round. No? Coward. Lovely coward."
    ],
    "bye": [
      "Off! Wish me luck; I’ve money on the next bell.",
      "Ha, go on. Odds-on I see you tomorrow."
    ],
    "flatter": {
      "good": [
        "Ha! Go on, more. I’ve a bet you’d say something nice today."
      ],
      "bad": [
        "Ha, no. Lost money on that one. You don’t mean it."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Oh, that’s good. Fair cop. Fair cop."
      ],
      "hurt": [
        "…Ha. Yes. New money. I’ve heard it. I just didn’t think I’d hear it from you."
      ],
      "fury": [
        "Right. Name a time and a place, {you}. I’ll bet on myself and I’ll collect."
      ]
    },
    "matter": {
      "tag": "the long odds",
      "hint": [
        "«d2»What would you give for me? Odds, I mean. Honestly. I need to know.",
        "I’ve placed a bet I probably shouldn’t have. It’s fine. It’s fine!"
      ],
      "tell": [
        "I’m running a book on the cull. Odds on everybody. Half the year’s got coin on it, so don’t look like that.",
        "Your odds are better than you’d think. Mine are long. I set them myself. And I’ve a wager on me, at the long price. A big one.",
        "It isn’t my coin. It’s the family’s. Mine, ships, warehouses, all of it. Papa doesn’t know I wrote to the bank. If I’m culled, we’re paupers by spring. Ha. Ha."
      ]
    }
  },
  // Leopold Aurel
  leopold: {
    "meet": "Leopold. You may carry that for me. No? Then I don’t see what use you are, but I’ll learn your name.",
    "hello": {
      "warm": [
        "{you}. You may walk with me. Someone has to carry the conversation.",
        "Ah, you. You’re not tiresome. That’s high praise; I’ve used it twice."
      ],
      "plain": [
        "{you}.",
        "What is it? I’ve a man waiting to carry my things."
      ],
      "cold": [
        "Oh, you. I heard something unfortunate happened to you. I hope it was true.",
        "{you}. You’re still here. How inconvenient for everyone."
      ]
    },
    "small": [
      "I have never carried my own bag. I don’t intend to start in a place with this many stairs.",
      "The tricorn was my father’s. He wore it here, his year. He came home heir. One does.",
      "«d2»Someone fell on the cloister stair this morning. Badly. I watched the whole thing. Fascinating.",
      "«w:zelie»Zelie’s grandfather sold fish. You can still smell it when it rains. She thinks it’s charming.",
      "«d3»Someone below me on the Standing is happier than I am. I find that insulting."
    ],
    "bye": [
      "You’re dismissed.",
      "Go. Do try not to have any good fortune; I can’t bear it."
    ],
    "flatter": {
      "good": [
        "Naturally. But you said it well, and that is rarer."
      ],
      "bad": [
        "Don’t. Flattery is what poor people pay with."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Cutting. Do it to someone else, I want to watch."
      ],
      "hurt": [
        "…I see. Well. I’ll remember it longer than you will, {you}."
      ],
      "fury": [
        "You’ll be sorry. Not today. I like to let these things ripen."
      ]
    },
    "matter": {
      "tag": "their father’s hat",
      "hint": [
        "«d2»Don’t touch the hat. It’s lined with something more valuable than you.",
        "Do you know who was cut into the Stone in my father’s year? I do. I looked."
      ],
      "tell": [
        "My father wore this hat here. He came home heir and never once spoke of how. I found out why the lining was so stiff.",
        "Letters in it. To his dearest friend here, {aH:morrow}. The last one names a night and a place. That friend’s name is on the Tally Stone. Same year.",
        "I read them all and thought, I’ll be like him, then; it worked. Only lately I’ve wondered whether he ever slept. I don’t, much. Not since."
      ]
    }
  },
  // Florian Aurel
  florian: {
    "meet": "Florian. Hello! You look like you could use a friend, or a loan. I do both, and I’m terrible at getting either back.",
    "hello": {
      "warm": [
        "{you}! Come here. I saved you a seat and the good bread. Don’t tell anyone.",
        "There you are. Everything all right? You can tell me. Honestly."
      ],
      "plain": [
        "Hullo, {you}. Lovely day for not being murdered.",
        "{you}. Good to see you. Do you need anything? I ask everyone."
      ],
      "cold": [
        "{you}. I’m still glad you’re alive, you know. I’m just glad from further off.",
        "Oh. Hello. I’m trying to think well of you. It’s taking a while."
      ]
    },
    "small": [
      "I lent a boy my good cloak in the first week. I see it every day, going about without me. It looks well.",
      "Father says I’m too kind for the house. Mother says I’m too pretty for it to matter. They’re both right, rather.",
      "«w:zelie»I lent Zelie money for a wager. She won. She lent it back to me for another. We’ve no idea who owes whom.",
      "«meal»Pass that down, would you? The girl at the end hasn’t had any. She won’t ask.",
      "Loans are investments. In people. The returns are terrible and I don’t mind at all."
    ],
    "bye": [
      "Off you go. Look after yourself, I mean it.",
      "Come and find me if you’re short of anything. Anything."
    ],
    "flatter": {
      "good": [
        "Oh, stop. No, don’t stop. That was lovely."
      ],
      "bad": [
        "That’s sweet, but you don’t need to butter me. I’d have lent it anyway."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Fair. I do look like a painted cherub. It’s the hair."
      ],
      "hurt": [
        "…Oh. All right. I didn’t think you thought that of me."
      ],
      "fury": [
        "I’ve never once called in a debt, {you}. I think I could start with you."
      ]
    },
    "matter": {
      "tag": "the little ledger",
      "hint": [
        "I keep a little book of what I’ve lent. Not to collect. Just to know.",
        "«d2»If anyone asks, you owe me nothing. Nothing at all. That’s important."
      ],
      "tell": [
        "Every loan goes in the book. Date, name, sum, what they wanted it for. I’m very neat. Father taught me.",
        "He reads it. I send copies home every sixth day. In ten years you’ll all be heads of houses, and he means to call it in.",
        "I’ve started writing the sums wrong. Smaller. Some I leave out. If he finds out, he’ll bring me home. I’d rather be liked than be his bailiff in a nice coat."
      ]
    }
  },
  // Ondine Pell
  ondine: {
    "meet": "Ondine Pell. You’re standing like someone who expects to be pushed. Shift your weight to the back foot; it helps.",
    "hello": {
      "warm": [
        "{you}. Calm water today. I could see it from across the quad.",
        "There you are. You walk easier than you did last week. Good.",
        "«kin»Cousin. Sit by me; I’ve been watching the room and I want a second pair of eyes."
      ],
      "plain": [
        "{you}.",
        "You want something. That’s all right. Ask it straight.",
        "«!kin»{you}. Your shoulders are up round your ears. Something’s happened."
      ],
      "cold": [
        "{you}. I see you. That’s all you’ll get.",
        "Not today. I don’t like what I read in you lately.",
        "You’re holding your breath. People do that before they lie. Don’t bother."
      ]
    },
    "small": [
      "My mother can tell you the depth of a channel from the colour of the foam. I can tell you who’s afraid in a room. It’s the same trick.",
      "People lean toward what they want and away from what they fear. Watch anyone at supper. They give it all away with their elbows.",
      "«meal»Don’t sit with your back to the door. I don’t care if it’s rude. Sit where you can see the water coming.",
      "«d3»The masters never look at the Standing when it goes up. They already know. Watch their faces the day before instead.",
      "«w:rafe»Rafe talks louder when he’s frightened. He was very loud this morning. I’d like to know why.",
      "«w:thaddeus»Thaddeus looks at the cistern the way my mother looks at a bar at low tide. As if it’s waiting for him.",
      "«out»The wind’s backed round to the east. Something will go wrong today. It always does when it backs."
    ],
    "bye": [
      "Keep your weight back.",
      "Go on. I’ll be watching the water.",
      "Mind the step. You never look down."
    ],
    "flatter": {
      "good": [
        "Hm. You mean that. I can tell. Thank you.",
        "That’s honest, at least. I’ll take it."
      ],
      "bad": [
        "You looked at my hair when you said it, not at me. Try again another day.",
        "No. Your voice went up at the end. Flattery always does."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Fair. I do stare. I’ll stop when you stop being interesting.",
        "That was nearly clever. You’ll get there."
      ],
      "hurt": [
        "I see. I thought you were steadier than that.",
        "…You’ve been saving that up. I can tell."
      ],
      "fury": [
        "Say it again, and I’ll tell the whole hall what your hands do when you lie. I know, {you}. I’ve watched.",
        "Careful. I read people for a living, and I’ve read you."
      ]
    },
    "matter": {
      "tag": "their mother’s eyes",
      "hint": [
        "My mother wrote. Her hand’s gone large and crooked. She says it’s the cold.",
        "If a pilot can’t see the marks, she steers by memory. Mostly it holds."
      ],
      "tell": [
        "My mother’s going blind. She hasn’t told the harbour. She hasn’t told anyone but me, and she didn’t tell me; I saw.",
        "She still takes the ships in. By memory and by the sound of the bar. Thirty years of it. Last month a hull scraped. She laughed it off.",
        "I wrote to the harbourmaster, in my own name; I won’t lie, even for her. She’ll never pilot again, and she’ll know it was me. Better she hates me dry."
      ]
    }
  },
  // Liesel Pell
  liesel: {
    "meet": "Liesel Pell. I keep accounts, so let’s open yours: you owe me nothing yet. I find that rarely lasts.",
    "hello": {
      "warm": [
        "{you}! My favourite entry. You’re in credit, you know. Don’t spend it all at once.",
        "There you are. I’ve been saving you a seat and a bit of gossip. Both at no charge."
      ],
      "plain": [
        "{you}. Over the spectacles, I see a person who wants something. Go on.",
        "Ah. {you}. Business, or pleasure? I bill differently.",
        "«!kin»{you}. What does {hn} have that I’d want? I’m asking for the ledger."
      ],
      "cold": [
        "{you}. You’re in red ink. I’d not stand so close.",
        "I’m busy. And you’re overdrawn.",
        "Don’t. I’ve closed your account."
      ]
    },
    "small": [
      "Everything has a price. Most people simply haven’t been asked properly.",
      "I got this scar falling off a customs roof. The lesson was: check the gutter before you trust it. Half this year are gutters.",
      "«d3»Merit’s just coin they won’t let you spend. I mean to have a great deal of it when they change their minds.",
      "«w:rafe»Rafe owes me eleven favours and a pair of boots. He thinks I’ve forgotten the boots. I have not forgotten the boots.",
      "«w:ivo»Ivo won’t let me borrow his abacus. He says I’d add interest to it. He isn’t wrong.",
      "«w:tamsin h:rook»Tamsin Rook took my best pen. I let her. Now she owes me, and she doesn’t know it.",
      "The spectacles are my grandfather’s. He was a clerk before he was a lord. I wear them so nobody here forgets it, least of all me."
    ],
    "bye": [
      "I’ll put it on your account.",
      "Off you go. Don’t do anything I’d have to write down.",
      "Pleasure. Unbilled, this once."
    ],
    "flatter": {
      "good": [
        "Oh, that’s worth something. I’ll enter it as a gift, not a loan.",
        "Ha. Flattery with interest. I approve."
      ],
      "bad": [
        "Cheap. I’ve been bought for more.",
        "No, no. You’ve not paid for that sort of tone yet."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Noted, and filed under ‘owed back’.",
        "That’s good. I’ll charge you for using it on me, of course."
      ],
      "hurt": [
        "…That’s gone in the ledger, {you}. In red.",
        "I see. I’d thought you were a better investment."
      ],
      "fury": [
        "You’ll pay that back. With interest. Compounded daily.",
        "Every word, {you}. I write everything down. Everything."
      ]
    },
    "matter": {
      "tag": "the red entry",
      "hint": [
        "There’s one page in my ledger nobody gets to see. Don’t ask. I can tell you’re about to ask.",
        "Everyone in that book is in black ink. Nearly everyone."
      ],
      "tell": [
        "Everyone who owes me is in black. There’s one entry in red. It’s a debt I owe. The only one.",
        "The customs roof: I was fetching my father’s real toll books before the searchers came. A customs man caught my wrist as I fell. He could have let go. He let me go.",
        "He’s written to call it in. He wants the books. I’ve made a copy; it’s sewn into my mattress. Either I pay my debt or I ruin my father. I’ve never once not paid."
      ]
    }
  },
  // Rafe Pell
  rafe: {
    "meet": "Rafe! Rafe Pell. Went to sea at twelve, came back loud. You’ll get used to it. Everyone does, or they move tables.",
    "hello": {
      "warm": [
        "{you}! There you are! I was about to climb something out of boredom.",
        "Ha! {you}! Come here, I’ve a story and it’s mostly true."
      ],
      "plain": [
        "{you}! Afternoon. Or morning. Hard to tell in this place.",
        "Ahoy, {you}. That’s a joke. They don’t say ahoy. Nobody says ahoy.",
        "«!kin»{hn}, is it? Good. I like {hn}. I like most people, till they hit me."
      ],
      "cold": [
        "Oh. You. I’ll be over there.",
        "{you}. Not now. I’m in a fine mood and I mean to keep it.",
        "Hm. No. Go and be dull at someone else."
      ]
    },
    "small": [
      "I’ve been on the chapel roof. Lovely view. There’s a gargoyle up there with my face. Well, it has now.",
      "First voyage, the bosun put me up the mast in a gale to see if I’d cry. I didn’t. I was sick on him, though.",
      "«out»Bet you I can climb the well-house and back before the bell. Go on. Bet me.",
      "«d3»The Blade master says I lead with my chin. I say I lead with my chin because it’s my best feature.",
      "«w:thaddeus»Thaddeus and I don’t talk about the sea. I went out on it and came back. He went out on it and it gave him back. Not the same thing.",
      "«w:liesel»Liesel says I owe her a pair of boots. I owe her nothing. I owe her one boot. The other was a gift.",
      "«w:osric h:rook»Osric Rook says he’ll race me round the walls at midnight. I’ve said yes. Don’t tell the proctors. Do come and watch."
    ],
    "bye": [
      "Off I go! Shout if you need me. Shout loud.",
      "Fair winds, {you}. That one they do say.",
      "Right! Somewhere to be. Somewhere high, probably."
    ],
    "flatter": {
      "good": [
        "Ha! Say it again, louder, so the hall hears.",
        "Oh, I like you. I knew I liked you."
      ],
      "bad": [
        "What? Ha. No. You sound like a harbour clerk.",
        "Pull the other one, {you}. It’s got bells on."
      ]
    },
    "mock": {
      "laugh": [
        "HA! Oh, that’s good. That’s mean and it’s good.",
        "Ha! Fair. I am a bit much. I’m a great deal, actually."
      ],
      "hurt": [
        "…Oh. Right. Didn’t think you meant that sort.",
        "Hm. That one landed. Well done, I suppose."
      ],
      "fury": [
        "Say that on the wall-walk, {you}, with a drop either side. Go on.",
        "You want to try that again where there’s room to swing?"
      ]
    },
    "matter": {
      "tag": "their bad ear",
      "hint": [
        "What? No, I heard. Say it again, though. Other side.",
        "I like to stand on your left. Habit. Ship thing."
      ],
      "tell": [
        "My left ear’s gone. A gun went off beside my head when I was thirteen. I read lips. You’ve been very easy to read.",
        "That’s why I’m loud. If I talk over everyone, nobody notices I’ve missed half of it. The right one’s going too, slower. The surgeon said by thirty.",
        "I can’t hear footsteps on my left. Not here, where they come for you in the dark. If someone wants me dead, that’s the side. Walk on my left, {you}? For the year."
      ]
    }
  },
  // Ivo Pell
  ivo: {
    "meet": "Ivo Pell. My father keeps the toll at Saltbridge. I count things; it’s a habit, not an accusation.",
    "hello": {
      "warm": [
        "{you}. Good. I’ve counted the year three times today and you were in it each time.",
        "Ah, {you}. Sit. I’ve kept you the dry end of the bench, by my reckoning the only one."
      ],
      "plain": [
        "{you}. Good day. Forty-one steps from the door to here, if you were wondering.",
        "{you}. Is this business or company? I only ask so I can hold the right face.",
        "«!kin»{you}. {hn}, yes? I’ve a note of everyone’s house. It’s not sinister. It’s tidy."
      ],
      "cold": [
        "{you}. I’d rather not, today.",
        "I’ve nothing for you. I counted twice.",
        "No. I’m holding someone else’s stakes and I won’t have you near them."
      ]
    },
    "small": [
      "There are three hundred and twelve flagstones in the quad. Three hundred and eleven now. One’s been lifted and put back wrong.",
      "People give me their stakes because I don’t cheat. It’s rather a burden, being trusted. My pockets are always full of other people’s money.",
      "«d3»The Standing is wrong. Not by much. Somebody’s merit was added twice. I’ve said so. Nobody thanked me.",
      "«w:kester»Kester asked me to hold the pot for a card game. I counted the deck first. There were fifty-three. I gave him one back.",
      "«in:library»I clean my spectacles when I’m thinking. If I clean them more than twice, it’s not going well.",
      "«meal»There’s always one more spoon laid than bowls. Someone always goes without. I’ve stopped taking a spoon. It evens things.",
      "My father says a toll is the only honest tax: you pay, you cross. This place charges you and won’t say for what."
    ],
    "bye": [
      "Good day. Mind the loose flagstone.",
      "I’ll make a note. A kind one.",
      "Till the next bell, {you}. Count your coin."
    ],
    "flatter": {
      "good": [
        "Oh. Well. That’s… thank you. I’ll try to be worth it.",
        "That’s very fair of you. Most people only notice when I’m wrong."
      ],
      "bad": [
        "That doesn’t add up, {you}. I’d check your sums.",
        "No, I don’t think that’s true. And I don’t think you do either."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. Yes. I counted that coming. Seven words. It was very good.",
        "That’s fair. I did take the spectacles off to clean them mid-sentence."
      ],
      "hurt": [
        "…I see. I’d thought you were someone who didn’t do that.",
        "That’s not very honest of you. Unkind, I could stand."
      ],
      "fury": [
        "I hold half the year’s money. I’ve never once been tempted. You’re tempting me.",
        "Say that again, {you}, and I’ll stop being the honest one."
      ]
    },
    "matter": {
      "tag": "the purse they hold",
      "hint": [
        "I’m holding a stake I don’t like. That’s all. It’s too heavy.",
        "If I gave you a purse to hide, you wouldn’t open it. Would you?"
      ],
      "tell": [
        "Someone gave me a purse to hold, on a wager. Paid on a date. I counted it. It’s far too much for a bet.",
        "It isn’t a wager. There’s a slip inside with a name and a day, and nothing about odds. It’s a fee. Someone is paying for a death, and I’m holding the purse.",
        "I know the hand on the slip. I’ve never broken a trust. If I tell, I break one. If I don’t, I’m the honest man who held the money. I’ve till the week’s end, {you}."
      ]
    }
  },
  // Thaddeus Pell
  thaddeus: {
    "meet": "I am Thaddeus Pell. The hair is not age. The sea gave me back, and kept the colour for its trouble.",
    "hello": {
      "warm": [
        "{you}. The Lamp keep you. I was hoping you would come.",
        "Sit, {you}. It is quieter beside you than it is in my head."
      ],
      "plain": [
        "{you}.",
        "Vael keep you, {you}.",
        "«in:chapel»{you}. Sit, if you like. Quietly. They are listening, here."
      ],
      "cold": [
        "Leave me be, {you}.",
        "Not now. I am at my prayers, even when it does not look like it.",
        "The gods see what you are. I need not."
      ]
    },
    "small": [
      "I ring the bell for the drowned on the first of the month. The Bellwarden lets me. He keeps hours; I keep names.",
      "I do not go near the cistern. It is not fear. It is courtesy. The water and I have an understanding.",
      "«night»Listen. That is not the wind. That is the old bell in the tower, swinging by itself. It does that before a death.",
      "«in:chapel»Ismene remembers everything. That is meant to comfort us. I find it does not.",
      "«d3»There is a stone in the yard with names cut into it. I read it each morning. I am waiting to know whose I will ring for.",
      "«w:rafe»Rafe asked me once what it was like, in the water. I told him it was quiet. He laughed and went away. I think I frightened him.",
      "Salt does not wash out of wool. My cloak is the same one. I can taste it, some nights."
    ],
    "bye": [
      "Go with Vael.",
      "The Lamp light you home.",
      "Mind the water, {you}."
    ],
    "flatter": {
      "good": [
        "…Thank you. I will remember you in my prayers. That is not nothing.",
        "You are kind. The gods see kindness. So do I."
      ],
      "bad": [
        "Do not. Flattery is a sin before Vael. A small one, but He counts.",
        "Save it for the living, {you}."
      ]
    },
    "mock": {
      "laugh": [
        "…Ha. Yes. I am grim. I have been told.",
        "That was almost funny. I shall pray for us both."
      ],
      "hurt": [
        "…I see.",
        "You would not say that if you had been in the water."
      ],
      "fury": [
        "Vael hears oaths, {you}, and He hears mockery. I will ask Him to remember yours.",
        "I have watched men drown. You do not frighten me."
      ]
    },
    "matter": {
      "tag": "the spar",
      "hint": [
        "I ring the bell for all of them. And for one more. Never mind.",
        "Vael sees what you did. Not what you meant. Do you think that is just?"
      ],
      "tell": [
        "There were two of us in the water, after. Me and the bosun’s boy, Ned. We had a broken spar between us.",
        "The spar would hold one. Not two. We both knew it by the second hour. Neither of us said it.",
        "I did not push him. I did not hold on to him either. He reached for my hand, and I let him go, and Vael saw it. The bell I ring at the last is for my own name."
      ]
    }
  },
  // Jessamy Rook
  jessamy: {
    "meet": "Oh, I’m Jessamy. Jessamy Rook. Sorry, I’ve crumbs on my sleeve. They’re for the crows, not for me. Mostly.",
    "hello": {
      "warm": [
        "{you}! Oh, good. I was hoping it would be you.",
        "Hello, {you}. I saved you a bit of bread. It’s only a little squashed."
      ],
      "plain": [
        "Oh. Hello, {you}. Sorry. Hello.",
        "{you}. Is it all right if I— yes. Hello.",
        "«!kin»Hello. You’re {hn}, aren’t you? I’m sorry, I’m bad with houses. Good with crows."
      ],
      "cold": [
        "Oh. I— I was just going.",
        "Please don’t. Not today.",
        "I’d rather not, {you}. Sorry. I mean it, though."
      ]
    },
    "small": [
      "That one on the wall is Magistrate. That’s Old Coin, and that’s Thimble. Thimble is very clever and a dreadful thief.",
      "The crows can tell people apart. They remember kindness. They remember the other thing too, and they tell each other.",
      "«kin»Don’t mind what the cousins say about me. They’re not wrong. I am too soft. I just don’t see why that’s the worst thing.",
      "«w:ulric»Ulric threw a stone at Magistrate once. Now the crows follow him across the quad. He pretends not to notice. He notices.",
      "«w:tamsin»Tamsin brings me things for the crows. I don’t ask where she got them. It feels rude to ask.",
      "«meal»Could you pass the— sorry. The bread. Not for me. Well. Some of it.",
      "«d3»I came last in Blade again. The master said I hold the sword as if I’m apologising to it. I suppose I was."
    ],
    "bye": [
      "Bye, {you}. Sorry. Bye.",
      "I’ll tell the crows you said hello.",
      "Mind how you go. Please."
    ],
    "flatter": {
      "good": [
        "Oh! Oh, that’s— thank you. Nobody says that. Thank you.",
        "Do you mean it? You do. Oh."
      ],
      "bad": [
        "Oh. You don’t have to say things like that. I know what I am.",
        "That’s kind. I don’t think it’s true, though."
      ]
    },
    "mock": {
      "laugh": [
        "Ha— oh. Yes. I suppose I do talk to birds. They’re good listeners.",
        "That’s fair. I did walk into the door."
      ],
      "hurt": [
        "Oh. All right. I’ll just— I’ll go.",
        "…I thought you were different from the cousins."
      ],
      "fury": [
        "Don’t. You can say it to me. Don’t you ever say it near my crows.",
        "The crows remember faces, {you}. They’ll remember yours."
      ]
    },
    "matter": {
      "tag": "the crow’s gifts",
      "hint": [
        "Thimble brought me something odd this morning. Crows do that. It’s probably nothing.",
        "If a bird gave you a thing it shouldn’t have, would you give it back? To whom?"
      ],
      "tell": [
        "Thimble brings me presents. Buttons, a thimble once, which is how she got her name. Crows pay their debts.",
        "Last week she brought a scrap of paper, folded small. It was a note, in the cousins’ hand, the road-cant we use at home. It said ‘tonight, the cistern’.",
        "I put it back on the wall. I didn’t want to know. Someone went down to the cistern that night and didn’t come up. If I’d told anyone, {you}. Anyone at all—"
      ]
    }
  },
  // Tamsin Rook
  tamsin: {
    "meet": "Tamsin Rook! Lovely to meet you. Is that your pen? It’s mine now. No, I’m joking. Mostly.",
    "hello": {
      "warm": [
        "{you}! I took you an apple. Took, not brought. You’ll forgive me.",
        "There’s my favourite person. Don’t check your pockets, it spoils the moment."
      ],
      "plain": [
        "{you}! Hello, hello. Lovely buttons.",
        "Oh, {you}. What have you got for me today? Nothing? I’ll look anyway.",
        "«!kin»A {hn}! I’ve never had anything from {hn}. Hold still."
      ],
      "cold": [
        "Oh. You. I’ll keep my hands in my pockets, then. Mine, for once.",
        "Not today, {you}. Even I have standards.",
        "Off you go. Nothing on you I want."
      ]
    },
    "small": [
      "House says nothing given. Quite right. If nobody’s giving, somebody has to take. I’m only being helpful.",
      "I’ve a drawer of things. Two pens, a ribbon, a master’s seal, a tooth. I’ve no idea whose tooth. I didn’t take the tooth on purpose.",
      "«meal»Apple? Don’t ask where from. Ask how. The how’s the fun.",
      "«w:liesel h:pell»Liesel Pell thinks I owe her for a pen. I took that pen fair. Well. I took it.",
      "«w:jessamy»I bring Jessamy things for her crows. They’re all thieves too. We get on.",
      "«d3»Merit can’t be stolen, apparently. I’ve checked. I asked very politely and they still wouldn’t let me.",
      "«w:sabine h:aurel»I’ve always wondered what’s under Sabine’s mask. Not to look. To borrow."
    ],
    "bye": [
      "Bye! You’ve still got your purse. Probably.",
      "Off I pop. Count your spoons.",
      "Be lucky, {you}. Lock your trunk."
    ],
    "flatter": {
      "good": [
        "Oh, you charmer. I’ll pay you back. Well. I’ll take it and say thank you.",
        "Ha! Keep going. I take compliments too."
      ],
      "bad": [
        "Oh, that’s lifted from someone else. I know stolen goods when I see them.",
        "Very nice. What are you after? I know the look; I wear it."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Oh, I’m taking that one. That’s mine now.",
        "Ha, fair. Guilty. Always guilty."
      ],
      "hurt": [
        "…Well. That wasn’t very nice. I’m keeping your spoon.",
        "Oh. All right. Noted, {you}."
      ],
      "fury": [
        "Mock me again and see what goes missing. It won’t be a spoon.",
        "I know where you sleep, {you}. I know what’s in your trunk."
      ]
    },
    "matter": {
      "tag": "the mask they took",
      "hint": [
        "I took something I shouldn’t have. Which is saying a great deal, for me.",
        "Do the proctors ever count their masks, do you think?"
      ],
      "tell": [
        "I took a proctor’s mask off a hook in the undercroft. On a dare to myself. Nobody saw. Nobody ever sees.",
        "It fits. I’ve worn it out after the bell, with my cloak turned. Nobody stops me. Last night another one passed me in the cloister and nodded.",
        "Then one spoke to me, by a name not mine, with an order: a first-year to be taken from bed at the third hour. I didn’t go. What happens to a proctor who doesn’t?"
      ]
    }
  },
  // Amarante Rook
  amarante: {
    "meet": "Amarante Rook. You may stare at my colouring now and have done with it. Everyone does, once.",
    "hello": {
      "warm": [
        "{you}. I find I am glad to see you. It is not a feeling I have often here.",
        "Come, {you}. Stand beside me. You make the room less tiresome."
      ],
      "plain": [
        "{you}.",
        "Good day, {you}. You may speak; I am listening.",
        "«!kin»{you} of {hn}. I know what your house says of mine. Say it, if you must."
      ],
      "cold": [
        "{you}. I have nothing to say to you.",
        "Go. I am waiting for a better insult than yours.",
        "I see you. I choose not to."
      ]
    },
    "small": [
      "My mother crossed the sea to marry into Rook. They have never forgiven her the voyage, nor the accent, nor me.",
      "I keep my back straight because they wait for it to bend. It has been seventeen years. They are patient. So am I.",
      "«meal»Watch the high table. The masters pass the salt to some and not to others. It means something. I am working out what.",
      "«w:ulric»Ulric thinks I do not see him watch me. I see everything Ulric does. It is the only way to live near him.",
      "«w:osric»Osric would fight the sea if it looked at him wrong. My cousin. I would not wish to be anyone else’s, which is not the same as liking it.",
      "«d3»They post the Standing at dawn. I read it at dawn. I do not let anyone see me read it.",
      "Across the water, my mother’s people say a proud woman is one who has been insulted enough times to stop flinching."
    ],
    "bye": [
      "Good day, {you}.",
      "You may go.",
      "Mind who is watching, {you}. Someone always is."
    ],
    "flatter": {
      "good": [
        "…That was well said. I will allow it.",
        "Hm. You noticed. Few here bother."
      ],
      "bad": [
        "Do not. I have been flattered by better liars, and I saw through them too.",
        "I know when I am being handled, {you}."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. That was nearly worthy of my aunts.",
        "Very well. One. I allow you one."
      ],
      "hurt": [
        "…I see. You are like the rest of them after all.",
        "I had thought better of you. That is my mistake, not yours."
      ],
      "fury": [
        "I have stood seventeen years of that from my own blood. I will not stand one day of it from you.",
        "Remember that you said it. I will."
      ]
    },
    "matter": {
      "tag": "their mother’s tongue",
      "hint": [
        "I had a letter. I do not read it here. People watch my face.",
        "I dream in a language nobody in this place speaks. Is that strange?"
      ],
      "tell": [
        "My mother writes to me in her own tongue. I tell my cousins I cannot read it. That way they think she is a fool, writing to a daughter who cannot answer.",
        "I can read it. I answer every letter. I write it small, at night, and burn the drafts in the dormitory grate.",
        "She sails home at the month’s end and has asked me to come. If I go, Rook was right: I was always half a foreigner. If I stay, I am one of them. I have not answered."
      ]
    }
  },
  // Ulric Rook
  ulric: {
    "meet": "Ulric Rook. Look at the marks. Go on. Get it over. I’ll wait.",
    "hello": {
      "warm": [
        "{you}. You can stay. You don’t flinch. I’ve noticed.",
        "{you}. Sit. The rest can stand."
      ],
      "plain": [
        "{you}.",
        "What.",
        "«!kin»{hn}. Hm. What do you want?"
      ],
      "cold": [
        "Walk on.",
        "Don’t. I remember faces.",
        "{you}. You’ve been on my mind. That’s not good news."
      ]
    },
    "small": [
      "I don’t start fights. I find that if you wait, the other man starts it, and then whatever you do after is fair.",
      "People look at my face and then away, quick. I count how quick. The quickest ones I remember best.",
      "«d3»The Blade master tells me to finish clean. I tell him I do finish. I just don’t hurry.",
      "«w:jessamy»Jessamy’s birds follow me. I threw one stone, once. They hold a grudge. I respect it.",
      "«w:osric»Osric picks a fight with anyone who looks at him. Then he looks for me to finish it. One day I won’t come.",
      "«night»Quiet, isn’t it. Everyone asleep. Everyone thinking they’re safe.",
      "The pest-house where they put me had one window. I could see a gallows from it. I liked the gallows. It was honest."
    ],
    "bye": [
      "Go on.",
      "Mind your back.",
      "We’ll see each other."
    ],
    "flatter": {
      "good": [
        "…Huh. You can say that to my face. Most couldn’t.",
        "Hm. Not many bother. I’ll remember it."
      ],
      "bad": [
        "Don’t lie to me. Not about that.",
        "Save it. I’ve heard it from people who were looking at the wall."
      ]
    },
    "mock": {
      "laugh": [
        "Ha. All right. You’ve got a mouth on you.",
        "Heh. That’s the first one this year I haven’t heard before."
      ],
      "hurt": [
        "…Right. I’ll remember that.",
        "Hm. You’re like the rest. Good to know."
      ],
      "fury": [
        "I won’t hit you now. That would be quick.",
        "I’ve a long memory and nothing else to do with it."
      ]
    },
    "matter": {
      "tag": "the names they keep",
      "hint": [
        "I keep a list. Don’t ask what of.",
        "I crossed off another name last night. No, not like that. Not quite."
      ],
      "tell": [
        "Everyone who looked away. Since I was nine. I write the names down. I’ve a good memory, but I like to see them.",
        "Most are crossed through. I didn’t kill them. I made sure that one day, they’d have a reason to look away from me that wasn’t my face.",
        "The first name on it is mine. I looked in a basin at nine and turned away. I’ve crossed off everyone since. I’ve never been able to cross that one."
      ]
    }
  },
  // Osric Rook
  osric: {
    "meet": "Osric Rook. Yes, the scar. A gate, fourteen, alone. If you’ve a challenge, make it now; I’ve a free afternoon.",
    "hello": {
      "warm": [
        "{you}! Good. I was getting bored of being brave with nobody watching.",
        "There you are. Walk with me. If anyone starts something, you can hold my coat."
      ],
      "plain": [
        "{you}.",
        "{you}. Something to say? Say it standing up.",
        "«!kin»A {hn}. Your lot ever hold a gate? No. Thought not."
      ],
      "cold": [
        "{you}. Out of my road.",
        "I’ve met better than you on worse days.",
        "Go on. Unless you want to make something of it."
      ]
    },
    "small": [
      "Somebody dared me to walk the chapel ridge in the dark. I did it twice. The second time to show it wasn’t luck.",
      "My father tells the story of the gate at every feast. It gets longer. By next winter I’ll have held it against an army.",
      "«d3»The Blade master paired me with the biggest in the year. I think it was meant as a warning. I took it as a compliment.",
      "«w:rafe h:pell»Rafe Pell says he can beat me round the walls. He can’t. He’ll try, though. I like him for that.",
      "«w:lucan h:morrow»Lucan Morrow’s looking for his next duel. He keeps looking at me. I keep looking back.",
      "«w:ulric»Ulric thinks I need him to finish my fights. I don’t. I just like the company.",
      "Nothing given, says the house. So I take: the first blow, the last word, the high ground."
    ],
    "bye": [
      "Right. Don’t do anything brave without me.",
      "Off. Somewhere to be.",
      "Mind yourself. If you can’t, find me."
    ],
    "flatter": {
      "good": [
        "Ha! Course I am. Still, good to hear it said.",
        "You’ve an eye, {you}. I’ll give you that."
      ],
      "bad": [
        "Don’t butter me. I’m not bread.",
        "I know what I’ve done. I don’t need you to tell me in that voice."
      ]
    },
    "mock": {
      "laugh": [
        "Ha! Say that on the training ground and we’ll see who laughs.",
        "Fair. I am vain. I’ve earned it."
      ],
      "hurt": [
        "…You don’t know anything about it.",
        "«!kin»That’s low. Even for {hn}."
      ],
      "fury": [
        "Training ground. Dawn. Bring whatever you like.",
        "Say it again. Say it once more, and see what happens."
      ]
    },
    "matter": {
      "tag": "the gate they held",
      "hint": [
        "Everyone knows the story of the gate. Everyone knows it wrong.",
        "I don’t like hearing my father tell it. I smile anyway."
      ],
      "tell": [
        "It wasn’t my gate. Raiders came for the farm under our hill, and I was the only one in the yard. That much is true.",
        "I wasn’t holding it. I was trying to get it open. To run. Someone barred it from inside, with me out there.",
        "The scar’s from the bar, climbing back. My father saw it all and told it the other way round. I can’t refuse a dare, {you}. I’m still paying for the one I ran from."
      ]
    }
  },
};
