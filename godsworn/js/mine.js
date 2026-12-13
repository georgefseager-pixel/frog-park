// ============================================================
// mine.js — what you say: your own lines, in many versions
// ============================================================
// Every line the player speaks from a fixed choice (how you introduce yourself, how you answer a
// taunt, what you say handing over a gift…) comes from a pool here, never a single string. A line
// can carry a condition (who you're talking to, the hour, the place, the day), and the last few
// used from each pool are remembered so the same words don't come round twice running.
//   {hn} your house's name   {me} your own first name   {first} {full} {house} the one you're
//   talking to   {he} {him} {his} them, as he or she
//   when: kin (one of your own house) / stranger / group (others standing with them) / alone /
//         d1 (the first day) / later (day 3 on) / night (after curfew) / meal (at table) / day

GW.lines.mine = {
  intro: {
    courteous: [
      "You bow, as your mother taught you. “{hn}. An honour.”",
      "You incline your head. “{me} {hn}. I'm glad to know you.”",
      "“{me} {hn}, at your service.” You bow, not too deep, not too shallow.",
      "You offer your hand, and the proper words. “{me}, of House {hn}. A pleasure.”",
      "“Forgive me, we haven't been introduced. {me} {hn}.” You bow.",
      "You straighten your collar before you bow. “{hn}. I hope we'll be friends, whatever this year brings.”",
      { when: "group", t: "You bow to each of them in turn. “{me} {hn}. An honour, all of you.”" },
      { when: "group", t: "“{hn},” you say, with a bow that takes in the whole company. “Delighted.”" },
      { when: "kin", t: "You bow, more formally than family needs. “Cousin. {me}. It's good to see a {hn} face.”" },
      { when: "night", t: "You bow, even here in the dark. “{me} {hn}. Though perhaps we'd better not be seen being introduced.”" },
      { when: "d1", t: "You bow. “{me} {hn}. Newly sworn, and already very lost.”" },
    ],
    charming: [
      "“{hn}. Though if we're going to be killing each other all year, you might as well call me something friendlier.”",
      "“{hn}. The one with the good cheekbones, if anyone asks.”",
      "“{me} {hn}. I'd shake your hand, but I've heard what happens to hands here.”",
      "“{hn}. Don't worry: I'm much less frightening than the statue. Marginally.”",
      "“{me}. {hn}. I'm told it's a name that opens doors. So far it's opened none of these.”",
      "“{hn}. Remember it; they'll need it for the Tally Stone. Hopefully not soon.”",
      "“Yes, that {hn}. No, I won't be signing anything.”",
      "“Call me {me}. Everyone else does, mostly behind my back.”",
      "“{me} {hn}. I'd tell you my best quality, but I'm saving it for a duel.”",
      "“{hn}. I've been told to watch my back here, so if I keep glancing over my shoulder, it isn't you. Probably.”",
      { when: "d1", t: "“{me} {hn}. Sworn an hour ago, lost ten minutes later. Which way is anything?”" },
      { when: "later", t: "“{me} {hn}. Still alive, which I'm told is the main thing.”" },
      { when: "group", t: "“{hn}. Is this where the dangerous ones stand? I was told to look for the dangerous ones.”" },
      { when: "group", t: "“{me} {hn}. I'd learn all your names, but at the rate this place goes, why bother?” You grin, so they know you're joking. Mostly." },
      { when: "kin", t: "“Cousin. I'd introduce myself, but you'd only correct me on the family tree.”" },
      { when: "kin", t: "“You know my name; you've heard it at every funeral. Shall we pretend we've just met?”" },
      { when: "night", t: "“{me} {hn}. And before you ask: no, I'm not supposed to be out either.”" },
      { when: "meal", t: "“{hn}. If you're after my bread, you'll have to duel me for it.”" },
    ],
    blunt: [
      "“{hn}.” You leave it at that.",
      "“{me} {hn}.” Nothing more.",
      "“{hn}. That's all you need.”",
      "You give your name, “{hn}”, and wait.",
      "“{me}.” A pause. “{hn}.”",
      "“{hn}. What do you want?”",
      { when: "group", t: "“{hn}.” You don't bother with the rest of them." },
      { when: "kin", t: "“You know who I am, cousin.”" },
      { when: "night", t: "“{hn}. Keep your voice down.”" },
    ],
    cold: [
      "You take your time looking {him} over before you answer. “{hn}.”",
      "You let the silence go on a beat too long. “{hn}.”",
      "You look {him} up and down, slowly, and only then: “{me} {hn}.”",
      "You don't offer a hand. “{hn}. And you are?” You know already.",
      "Your eyes go to {his} house colours before {his} face. “{hn}.”",
      "“{hn}.” You say it as if it should have been obvious.",
      { when: "group", t: "You look at each of them in turn, as if you're counting. “{hn}.”" },
      { when: "kin", t: "You look your cousin over as if you've never seen {him} before. “Still here, then.”" },
    ],
  },
  // answering a taunt
  answer: {
    laugh: [
      "You laugh, properly, as if it's the best thing you've heard all week.",
      "You laugh in {his} face: not cruelly, just as if {he}'s told a good one.",
      "“Oh, that's good. Did you think of it yourself?” You're still laughing.",
      "You throw your head back and laugh until people turn to look.",
      "You chuckle, and clap {him} on the shoulder. “Say it again, I missed the end.”",
      "A grin, a shrug, a laugh. “If that's the worst you've got, I'll sleep well.”",
    ],
    wit: [
      { when: "stranger", t: "“And here I was thinking House {house} had manners. Silly me.”" },
      { when: "stranger", t: "“I'd answer, but I don't want to be the cleverest thing you've heard all year. It'd go to your head.”" },
      "“Did that come to you just now? You should rest. Thinking's hard.”",
      "“I've had worse from the porter's dog, and the porter's dog was funnier.”",
      "“That's twice you've opened your mouth today. Both times a mistake.”",
      "“Keep going. Everyone's enjoying watching you work for it.”",
      { when: "stranger", t: "“Is that what passes for wit in House {house}? I'll write home. They'll be thrilled.”" },
      { when: "kin", t: "“You talk like that at home? No wonder Aunt never invites you twice.”" },
      { when: "kin", t: "“The family has one fool a generation. Nice to know it's not me.”" },
    ],
    menace: [
      "You step in close, until {he} has to look up to meet your eye, and you say nothing.",
      "You close the distance in one step and stand there. Close. Silent. Waiting.",
      "You lean in, until your breath stirs {his} hair, and say very softly: “Again?”",
      "You put a hand flat on the wall beside {his} head, and look at {him}. Just look.",
      "You don't answer. You just walk towards {him} until {he} runs out of room to step back.",
      "You smile, which is worse than anything you could have said, and come closer.",
    ],
    walk: [
      "You let it go, and walk on.",
      "You don't even look round. You keep walking.",
      "You give {him} a long look, then turn your back on {him}.",
      "“Not today,” you say, and leave {him} standing there.",
      "You shrug, and go about your business.",
    ],
  },
  // handing over a gift
  gift: {
    cake: [
      "You hold out the honey cake from the hall, wrapped in a napkin. “Saved you one.”",
      "“Here.” You unwrap the honey cake. “Before anyone else gets it.”",
      "You produce a slightly squashed honey cake from your sleeve. “It was perfect when I took it.”",
      "“I thought you might want this.” The honey cake is still a little warm.",
      { when: "meal", t: "You slide your honey cake across the table to {him}. “Go on.”" },
      { when: "night", t: "“Contraband,” you whisper, and press a honey cake into {his} hand." },
    ],
    book: [
      "You hand over the book from the library. “I thought of you when I saw it.”",
      "“You might like this.” You pass {him} the library book. “I've marked a page.”",
      "You hold out the book. “It's overdue, so don't let Vane see you with it.”",
      "“For you. Well, for you to borrow. It's the library's.”",
    ],
  },
  picks: [
    "You ask, quietly, how a person might get through a locked door.",
    "“Hypothetically,” you say, low, “if a door were locked, how would someone open it?”",
    "You lower your voice. “Do you know anyone who can open a lock without the key?”",
    "“I've a door I need to see behind,” you say quietly. “Any thoughts?”",
  ],
  recant: {
    plea: [
      "“What you told the proctors. You were mistaken. It was dark, it was quick, you couldn't be sure. Could you?”",
      "“Think about it again. What did you really see? A shape. A shadow. You can't hang someone on a shadow.”",
      "“I'm asking you, as a friend. Go back and tell them you're not sure. You're not sure, are you?”",
      "“You could have been wrong. People are, all the time. Nobody would blame you for saying so.”",
    ],
    threat: [
      "You lean in close, so nobody else hears. “Go back to the lodge. Tell them you were wrong. Or I'll make sure you're right about me.”",
      "“You saw nothing,” you say softly. “Go and tell them so. Before something happens that you do see.”",
      "You take {his} wrist, not hard. Not yet. “Take it back. Today.”",
      "“You know what I am, then. So you know what I'll do. Go and unsay it.”",
    ],
  },
  knife: [
    "Your hand finds the knife your father gave you.",
    "Your fingers close round the hilt of your father's knife, under your sleeve.",
    "The knife is in your hand before you've quite decided.",
    "You let your father's knife slide down your sleeve into your palm.",
  ],
  duel: {
    accept: ["“Name the hour.” “Now.”", "“Gladly. Now, while there's light.”", "“The quad. Now.”", "“I accept. Let's not keep the crowd waiting.”"],
    refuse: ["“Not today.”", "“Another time.”", "“I've better things to do than bleed for you.”", "“No. Ask me again when you've practised.”"],
  },
};

// pick one of your lines for this moment, to this person (a: the actor, or null)
GW.say.mine = function (key, a, extra) {
  let pool = key.split(".").reduce((o, k) => o && o[k], GW.lines.mine);
  if (!pool) return "";
  if (typeof pool === "string") pool = [pool];
  const st = a && a.st ? a.st : a;
  const blk = GW.clock.blockIndex(GW.state.minutes), B = GW.school.B;
  const kin = !!(st && st.house === GW.cast.PLAYER_HOUSE);
  const group = !!(GW.people.party && GW.people.party.length > 1);
  const meal = GW.world.current.id === "hall" && (blk === B.dawn || blk === B.midday || blk === B.dusk);
  const ok = {
    kin, stranger: !kin, group, alone: !group, d1: GW.state.day <= 1, later: GW.state.day >= 3,
    night: blk === B.curfew, day: blk !== B.curfew, meal,
  };
  const fits = pool.map((x, i) => [x, i]).filter(([x]) => typeof x === "string" || (x.when || "").split(" ").every(w => ok[w]));
  // not the last few you've said from this pool
  const said = (GW.state.saidMine = GW.state.saidMine || {});
  const last = said[key] || [];
  const fresh = fits.filter(([, i]) => last.indexOf(i) < 0);
  const from = fresh.length ? fresh : fits;
  // a line written for this exact moment (kin, group, night…) wins half the time
  const special = from.filter(([x]) => typeof x !== "string");
  const list = special.length && Math.random() < 0.5 ? special : from;
  const [x, i] = list[Math.floor(Math.random() * list.length)];
  said[key] = [i].concat(last).slice(0, Math.min(3, Math.max(1, pool.length - 2)));
  let t = typeof x === "string" ? x : x.t;
  t = t.replace(/\{hn\}/g, GW.year.houseName()).replace(/\{me\}/g, GW.year.first() || GW.year.houseName());
  if (extra) for (const k in extra) t = t.split("{" + k + "}").join(extra[k]);
  return st ? GW.say.sub(t, st) : t;
};

// ---------- Lines that used to be one fixed string ----------
// Each of these is read wherever it's needed as a single string; from here on, every read gets one
// of several (the original among them), never the one just used. Tokens are as the callers expect.
GW.lines.mine.vary = {
  "favour.ask.vouch": [
    "“If the proctors ever catch me out after curfew, would you say I was with you?”",
    "“Would you swear I was with you, if anyone asks where I was one night?”",
    "“If a proctor asks, I was with you. Would you say so?”",
  ],
  "favour.ask.cover": [
    "“If I'm not at the next lesson, would you answer my name at roll call?”",
    "“Answer for me at roll call next lesson? Just my name, that's all.”",
    "“If I'm missing at the next bell, say “here” for me?”",
  ],
  "favour.ask.watch": [
    "“I need to be out tonight after the bell. Would you keep watch for proctors?”",
    "“Watch the corridor for me tonight, after the bell? Whistle if a lantern comes.”",
    "“I've somewhere to be after curfew. Would you keep an eye out for me?”",
  ],
  "blood.inquest.askAlibi": ["“I was with {f}. Ask {f:him}.”", "“Ask {f}. We were together.”", "“{f} will tell you. I was with {f:him} the whole time.”"],
  "blood.inquest.alibiKept": ["“Halloran was with me the whole time. I'd swear to it.”", "“We were together. I'd have noticed if Halloran had gone anywhere.”", "“With me. All evening. I'll swear it on the Unseeing.”"],
  "blood.inquest.alibiFailed": ["“With me? No. I don't know where Halloran was.”", "“I didn't see Halloran at all. I'm sorry. I didn't.”", "“That's not true. I was on my own.”"],
  "blood.inquest.confess": ["“It was me.” It's out before you know you're going to say it.", "“Stop. It was me.” The hall goes so quiet you can hear the candles.", "You stand up. “I did it.” Nobody breathes."],
  "blood.inquest.accuse": ["“Ask {s} where {s:he} was.”", "“Why not ask {s}? Ask {s:him} where {s:he} went that night.”", "“{s} had more reason than any of us.”"],
  "blood.trial.innocent": ["“I didn't do it.” You say it plainly, and you look each mask in the eye-holes.", "“I am innocent.” Your voice doesn't shake. You're proud of that.", "“You have the wrong student.” You meet every mask in turn."],
  "blood.trial.blame": ["“You want the one who did it? Ask {s}.”", "“Look at {s}. I'm not the one with blood on my conscience.”", "“{s}. Ask {s:him} where {s:he} was.”"],
  "blood.trial.confess": ["“I did it.” You feel lighter for saying it, which you hadn't expected.", "“Yes. It was me.” The masks don't move.", "“I did it, and I'd do it again.” It isn't true. It might be."],
  "hearts.swearNothing": ["“It meant nothing. You're the one I want.”", "“Nothing happened. Nothing that matters. You matter.”", "“That was nothing. You know it was nothing.”"],
  "hearts.deny": ["“Whoever told you that is lying. I was nowhere near anyone.”", "“Lies. Someone wants us apart.”", "“I don't know who told you that, but they're wrong.”"],
  "hearts.swearAsk": ["“Swear with me. A real oath. Your secrets for mine, and we stand together whatever this year does.”", "“An oath, you and I. Whatever this year does, we stand together. Swear it?”", "“Let's make it real. A sworn oath. My back to yours, all year.”"],
  "hearts.breakSay": ["“The oath's done. I'm sorry. I can't carry it any more.”", "“I'm releasing you from it. The oath. It's over.”", "“I can't stand with you any more. The oath is broken.”"],
  "hearts.hint": ["You lower your voice. “I know about you, {first}.”", "“I know your secret, {first},” you say, very quietly.", "You lean close. “I know, {first}. All of it.”"],
  "hearts.spreadSay": ["“Have you heard?” You lean in.", "“You didn't hear this from me…” You lean in.", "“Can you keep something to yourself?” You can't, and you're counting on it."],
  "director.toastFriend": ["You raise your cup across the table. “To {first}.”", "You stand and lift your cup. “To {first}, the best of us.”", "“To {first}!” you call, and the table drinks with you."],
  "director.keepIt": ["“I'll say nothing.” For now, at least, you mean it.", "“It stays with me.” You hope you can keep that promise.", "“Nobody will hear it from me.”"],
  "director.protect": ["“I'll keep you safe. I swear it.” {first} grips your hand hard enough to hurt.", "“Nobody touches you while I'm here.” {first} holds on to your sleeve.", "“Stay near me. I'll see you through this.” {first} nods, white."],
  "director.askYes": ["“Consider it done.” You've no idea yet how you'll do it.", "“Leave it with me.”", "“I'll see to it.” You hope you can."],
  "director.priceSecret": ["You lean in close. “And I know about you.”", "“Careful. I know your secret too.”", "“Before you threaten me, remember what I know about you.”"],
  "say.come.envyModest": ["“Luck, mostly. You'll pass me soon enough.”", "“It won't last. Nothing does here.”", "“The board changes every dawn. Don't take it to heart.”"],
  "say.come.envyGloat": ["“Get used to looking up.”", "“Work harder, then.”", "“Someone has to be at the top. Might as well be me.”"],
  "say.come.requests.notes.yes": ["“Here. Bring them back.”", "“Take them. Don't let anyone copy them.”", "“Here. My hand's bad, so good luck.”"],
  "say.come.requests.watch.yes": ["“Ten minutes. Be quick.”", "“Go on. I'll keep an eye out.”", "“Quickly, then. I'll whistle if anyone comes.”"],
  "say.come.requests.side.yes": ["“I'll tell them.”", "“I'll back you. Let them try me.”", "“You're in the right. I'll say so.”"],
  "say.come.requests.no": ["“I can't. Not today.”", "“Sorry. Not this time.”", "“Ask someone else. I can't.”", "“No. I'm sorry.”"],
  "say.walk.dismiss": ["“That's all. Go on back.”", "“I'll let you go. Thank you for the walk.”", "“Go on, I've kept you long enough.”"],
  "say.truant.ask": ["“Shouldn't you be in {lesson}?”", "“Isn't it {lesson} now?”", "“Skipping {lesson}?”"],
  "say.truant.promise": ["“I never saw you.”", "“I didn't see a thing.”", "“You weren't here. Nor was I.”"],
  "say.truant.threat": ["“The proctors would like to know who's missing from {lesson}.”", "“I wonder what the master would say if I told {lesson} where you are.”", "“One word to a proctor and you're on the list for {lesson}.”"],
  "say.curfewPact.ask": ["“We never saw each other tonight. Agreed?”", "“You didn't see me. I didn't see you. Yes?”", "“Neither of us was here. Agreed?”"],
  "say.curfewPact.threat": ["“I could tell the proctors you were out. One word from me.”", "“I wonder what the proctors would make of you, out after the bell.”", "“You'd hate it if a proctor heard where you were tonight.”"],
};
GW.say.vary = function () {
  const V = GW.lines.mine && GW.lines.mine.vary;
  if (!V) return;
  const said = {};
  for (const path in V) {
    const ks = path.split("."), key = ks.pop();
    const parent = ks.reduce((o, k) => o && o[k], GW.lines);
    if (!parent || !(key in parent)) continue;
    const d = Object.getOwnPropertyDescriptor(parent, key);
    if (d && d.get) continue;
    const pool = V[path].slice();
    if (typeof d.value === "string" && pool.indexOf(d.value) < 0) pool.unshift(d.value);
    Object.defineProperty(parent, key, {
      configurable: true, enumerable: true,
      get() { let i = Math.floor(Math.random() * pool.length); if (i === said[path] && pool.length > 1) i = (i + 1) % pool.length; said[path] = i; return pool[i]; },
      set(v) { pool.length = 0; pool.push(v); },
    });
  }
};
GW.say.vary();
