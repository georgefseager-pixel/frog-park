// ============================================================
// events.js — the smaller things that happen to you in a day
// ============================================================
// Added to the Director's deck (director.js): each event says at which bells it can
// happen, who it can happen with (chosen from what's true now), checks again that it
// still makes sense when it's about to play, and then plays where you are. Nobody is
// fetched anywhere: whoever it's about comes to you, or it's something you come across.

// What's said in them. {he} {him} {his} are the one the line is about; {o:he} … the other.
GW.lines.events = {
  answersOpen: [
    "{first} falls into step beside you. “The answers to the next {lesson} paper. All of them, in the master's own hand. I'll let you copy them.”",
    "“You look like someone who'd like to do well in {lesson},” {first} says, very low. “I have the paper. Never mind how.”",
  ],
  answersTaken: "{first} passes you a folded sheet under {his} sleeve. You learn it by heart that night and burn it. The next {lesson} paper will tell you whether it was worth it.",
  answersThreat: ["{first} goes white. “I never showed you anything. Remember that.”", "“You wouldn't.” {first} looks at your face. “You would.” {He} goes quickly."],
  answersNo: ["“Your loss. Half the year's already had a look.”", "{first} shrugs. “Suit yourself. Don't tell anyone I asked.”"],

  dares: [
    { ask: "{first} grins at you. “I dare you to ring the chapel bell. Once, now, when it's not meant to ring.”", hard: 2,
      news: "Someone rang the chapel bell out of hours. The Warden has been asking everyone who.",
      won: "You get into the bell tower, haul on the rope once and are down the stair before the note dies away. {first} is laughing so hard {he} has to sit down.",
      lost: "A proctor is on the stair before you reach the rope. {first} has vanished." },
    { ask: "“Dare you,” says {first}, “to take the Provost's quill off the lectern in the hall. Bring it to me.”", hard: 0,
      news: "The Provost's quill has gone missing from the hall lectern, and turned up in a jug of milk.",
      won: "You walk past the lectern, and when you've gone by, the quill has gone too. {first} puts it in the milk jug at the next meal.",
      lost: "Your hand is on the quill when the steward clears his throat behind you." },
    { ask: "“I dare you to walk the top of the cloister wall,” {first} says. “All the way to the chapel corner.”", hard: 4,
      news: "Somebody walked the cloister wall end to end. Three people swear they saw it; nobody will say who.",
      won: "It's narrow, and the wind wants you off, but you get to the chapel corner. {first} is cheering below.",
      lost: "Halfway along a tile slides out from under you. You land in the flowerbed, and the gardener reports you." },
  ],
  dareBackWon: "“…All right. All right, I'll do it.” {first} goes red, then laughs. “You're worse than me.”",
  dareBackLost: "“Nice try.” {first} isn't laughing any more.",
  dareNo: ["“Dull,” says {first}, and wanders off to find someone braver.", "“I thought you'd have more nerve than that.”"],

  warnOpen: [
    "{first} catches your sleeve. “You should know: {o} is telling everyone a story about you. Not a nice one.”",
    "“Careful,” {first} says quietly. “{ofirst} has been talking about you at every table. People are listening.”",
  ],
  warnThanked: ["“That's what friends are for. Watch {o:him}.”", "“I'd want to know, in your place.”"],
  warnWon: "You get there first: a word here, a laugh there. By supper the story going round is about {ofirst}, not you.",
  warnWonNews: "{full} has been telling tales, and nobody believes {him} any more.",
  warnLost: "You try to put your own story about. It sounds like what it is: an answer. People believe {ofirst} a little more.",
  warnLet: ["“Your choice. But I'd not let it go on long.”", "{first} shrugs. “Stories die if you don't feed them. Sometimes.”"],

  droppedOpen: [
    "A folded letter lies on the flagstones, the seal already broken. The name on the outside is {full}'s.",
    "Someone has dropped a letter. It's addressed to {full}, and it's been read and read again.",
  ],
  droppedRead: "You read it quickly, fold it again, and put it back where it lay.",
  droppedSeen: "You're still reading when you look up and see {first} watching you from across the way. {He} takes the letter out of your hands without a word.",
  droppedReturned: "You find {first} and hand it back. {He} looks at the seal, then at you. “You didn't read it.” It isn't a question, but {he} looks as if {he}'d like it to be true.",
  droppedLeft: "You leave it. Whatever's in it is {first}'s business.",

  feverOpen: [
    "{first} comes to find you. “{ofirst}'s got a fever. {o:He} won't get up, and {o:he} asked for you.”",
    "“It's {ofirst},” {first} says. “{o:He}'s burning up. I have to go to my lesson. Will you go?”",
  ],
  feverNote: "A note, folded small and pushed into your hand on the stair: {first} is down with fever, and asking for you.",
  feverSat: [
    "You sit by {first}'s bed with a cup of water and a cloth. {He} sleeps for most of it, and holds on to your sleeve.",
    "{first} talks nonsense for a while, then sleeps. When {he} wakes, {he} knows you, and smiles.",
  ],
  feverSecret: "In the fever {he} says more than {he} means to.",
  feverSent: "The infirmarian comes with her bag and her bitter tea. {first} will mend.",
  feverLeft: "You have your own day to get through. Somebody else can sit with {first}.",

  diceOpen: [
    "{first} rattles something in a cup. “Dice. Small stakes. Sit down.”",
    "“There's a game in the cloister,” {first} says. “You look like you need one.”",
  ],
  diceWon: "The dice like you tonight. {first} pays up with bad grace and a grin.",
  diceLost: "You lose, and lose again. {first} is very kind about it, which is worse.",
  diceCheated: "Your dice roll exactly as you want them to. {first} never notices, and the others pay up.",
  diceCaught: "“Those aren't my dice.” {first} picks one up and drops it on the flags. It lands on six again. “Get out.”",
  diceCaughtNews: "Somebody was caught with loaded dice at {full}'s game in the cloister.",
  diceNo: ["“Your loss.”", "“Coward,” {first} says, cheerfully."],

  plotOpen: [
    "Round the corner, two voices. One of them is {full}'s. “…by the end of the week {ofirst} will be on the bottom of the board, and {o:he} won't even know who did it.”",
    "You stop at the corner. {full} is talking to someone you can't see. “{ofirst} trusts the wrong people. I mean to make sure everyone knows it.”",
  ],
  plotWarned: "You find {ofirst} and tell {o:him} what you heard. {o:He} goes very still, then thanks you.",
  plotLever: "You step round the corner. {first} stops talking. You let {him} see that you heard every word, and walk on.",
  plotWalk: "You walk on. It isn't your quarrel. Not yet.",

  homeOpen: [
    "{first} is sitting very still, a letter in {his} lap. “My mother writes every week. I never know what to say back.”",
    "“Do you miss home?” {first} asks, too quickly. “I don't. I'm only asking.”",
  ],
  homeKin: [
    "{first} has the look of someone who's been crying. “I keep thinking about the house. The kitchen. Our kitchen. You know the one.”",
    "“Do you ever think of the river at home?” {first} asks. “I dream about it. It's stupid.”",
  ],
  homeHelped: "You let {first} talk, about the house, a dog, a sister. {He} laughs at the end, and wipes {his} eyes on {his} sleeve.",
  homeTried: "You do your best. {first} thanks you, but you can tell you didn't find the right words.",
  homeHard: ["{first} looks at you as if you'd slapped {him}. “I'll remember that.”", "“Right.” {first} folds up the letter. “Right.”"],
  homeLeft: "You make an excuse and go. {first} doesn't watch you leave.",

  gifts: [
    { name: "a whetstone", skill: "blade", text: "A whetstone, wrapped in a scrap of cloth, is on your pillow. On the cloth, in {first}'s hand: “For the drill yard.”" },
    { name: "a pressed flower", text: "There's a pressed flower on your pillow, laid in a fold of paper. The paper is signed with a single letter: {first}'s." },
    { name: "a honey cake", text: "Someone has left a honey cake on your pillow, still in its paper. The paper has {first}'s house crest on the corner." },
    { name: "a book of old ciphers", skill: "guile", text: "A small book of old ciphers is on your pillow, a ribbon marking the hardest. {first} has written in the front: “Better in your hands than mine.”" },
  ],
};

(function () {
  const D = GW.director, K = D.kit;
  const T = () => GW.talk;
  const B = () => GW.school.B;
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v) => GW.clamp(v, -10, 10);
  const L = () => GW.lines.events;
  const F = (t, st, o) => GW.say.sub(K.fill(t, st, o), st);
  const live = () => GW.cast.students.filter(s => !s.dead);
  const here = () => GW.people.actors.filter(a => a.model && !(a.hidden > 0)).map(a => a.id);
  const place = () => GW.world.current.id;
  const block = () => GW.clock.blockIndex(GW.state.minutes);
  const kin = (st) => st.house === GW.cast.PLAYER_HOUSE;
  const free = (st) => !GW.people.actor(st.id) || !GW.people.actor(st.id).follow;
  const narrator = (title, sub) => ({ title, sub: sub || "", css: "#c9a35a" });
  const toast = (a, b) => GW.ui.toast(a, b);
  const check = (skill, vs) => GW.talk.kit.check(skill, vs);
  const sayThen = (who, text, then) => T().say(who, text, then);
  function remember(id, text) { GW.bonds.remember(id, text); }
  // whoever is chosen: someone the event can believably be about
  const choose = (list) => list.length ? pick(list) : null;

  // ---------- Answers for sale ----------
  // Somebody has the answers to the next paper, and is selling.
  D.extend("answers", {
    w: 2, cool: 5,
    when(b, d) {
      if (d < 3 || (b !== B().dawn && b !== B().midday)) return null;
      if (GW.state.answers) return null;
      // the next lesson you have that isn't today's: that's the one with a paper
      let subject = null;
      for (let dd = d + 1; dd <= d + 3 && !subject; dd++) for (const bb of [B().morning, B().afternoon]) { const l = GW.school.myLesson(dd, bb); if (l && !subject && GW.school.SUBJECT[l].act === "desk") subject = l; }
      if (!subject) return null;
      const s = choose(live().filter(s => (has(s, "cunning") || has(s, "ambitious") || has(s, "reckless")) && K.bond(s.id).aff > -4));
      return s ? { id: s.id, subject } : null;
    },
    ok: (x) => K.alive(x.id),
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id);
      K.face(s, () => sayThen(K.speaker(s), F(pick(L().answersOpen), s).replace("{lesson}", GW.school.SUBJECT[x.subject].name), () => T().offer([
        { label: "Take them", fn: () => {
          b.aff = clamp(b.aff + 1); if (!b.met) { b.met = true; b.metDay = GW.state.day; }
          GW.state.answers = { subject: x.subject, day: GW.state.day };
          GW.bonds.note(s.id, "Sold you the answers for " + GW.school.SUBJECT[x.subject].name + ".");
          sayThen(null, F(L().answersTaken, s).replace("{lesson}", GW.school.SUBJECT[x.subject].name), K.done);
        } },
        { label: "Tell " + s.first + " you'll go to the proctors", fn: () => {
          b.aff = clamp(b.aff - 3); b.fear = GW.clamp((b.fear || 0) + 2, 0, 10);
          GW.bonds.record("threaten", s.id);
          sayThen(K.speaker(s), F(pick(L().answersThreat), s), K.done);
        } },
        { label: "Not interested", small: true, fn: () => sayThen(K.speaker(s), F(pick(L().answersNo), s), K.done) },
      ])));
    },
  });

  // ---------- A dare ----------
  D.extend("dare", {
    w: 2, cool: 4,
    when(b, d) {
      if (d < 2 || (b !== B().midday && b !== B().evening)) return null;
      const s = choose(live().filter(s => (has(s, "reckless") || has(s, "cheerful")) && K.bond(s.id).aff >= -2));
      return s ? { id: s.id, k: Math.floor(Math.random() * L().dares.length) } : null;
    },
    ok: (x) => K.alive(x.id) && block() !== B().curfew,
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id), dare = L().dares[x.k];
      K.face(s, () => sayThen(K.speaker(s), F(dare.ask, s), () => T().offer([
        { label: "Do it (Nerve)", fn: () => {
          const c = check("nerve", 14 + (dare.hard || 0));
          if (!b.met) { b.met = true; b.metDay = GW.state.day; }
          if (c.ok) {
            b.aff = clamp(b.aff + 3); b.trust = clamp((b.trust || 0) + 1);
            GW.bonds.record("stoodUp", s.id);
            K.news(F(dare.news, s), [s.id]);
            remember(s.id, "Took up a dare of " + GW.say.pro(s).his + " and pulled it off.");
            sayThen(null, F(dare.won, s) + "  (" + c.text + ")", K.done);
          } else {
            GW.state.merit -= 2; b.aff = clamp(b.aff + 1);
            sayThen(null, F(dare.lost, s) + "  (" + c.text + ")  −2 merit.", K.done);
          }
        } },
        { label: "Dare " + s.first + " back (Grace)", fn: () => {
          const c = check("grace", s.skills.grace);
          b.aff = clamp(b.aff + (c.ok ? 2 : -1));
          sayThen(K.speaker(s), F(c.ok ? L().dareBackWon : L().dareBackLost, s) + "  (" + c.text + ")", K.done);
        } },
        { label: "No", small: true, fn: () => { b.aff = clamp(b.aff - 1); sayThen(K.speaker(s), F(pick(L().dareNo), s), K.done); } },
      ])));
    },
  });

  // ---------- Talk behind your back ----------
  // A friend warns you: someone who loathes you is going round the year with a story.
  D.extend("warning", {
    w: 2, cool: 4,
    when(b, d) {
      if (d < 3 || b === B().curfew || b === B().dawn) return null;
      const foe = choose(K.met().filter(s => K.bond(s.id).aff <= -3));
      if (!foe) return null;
      const pal = choose(K.met().filter(s => s.id !== foe.id && K.bond(s.id).aff >= 4));
      return pal ? { id: pal.id, foe: foe.id } : null;
    },
    ok: (x) => K.alive(x.id) && K.alive(x.foe),
    play(x) {
      const s = K.by(x.id), f = K.by(x.foe), b = K.bond(s.id), bf = K.bond(f.id);
      K.face([s, f], () => sayThen(K.speaker(s), F(pick(L().warnOpen), s, f), () => T().offer([
        { label: "Thank " + s.first, fn: () => { b.trust = clamp((b.trust || 0) + 1); b.aff = clamp(b.aff + 1); sayThen(K.speaker(s), F(pick(L().warnThanked), s, f), K.done); } },
        { label: "Get your story round first (Grace)", fn: () => {
          const c = check("grace", f.skills.grace);
          if (c.ok) {
            bf.aff = clamp(bf.aff - 2); bf.fear = GW.clamp((bf.fear || 0) + 1, 0, 10);
            K.news(F(L().warnWonNews, f), [f.id]);
            sayThen(null, F(L().warnWon, s, f) + "  (" + c.text + ")", K.done);
          } else {
            GW.state.merit -= 1;
            sayThen(null, F(L().warnLost, s, f) + "  (" + c.text + ")  −1 merit.", K.done);
          }
        } },
        { label: "Let " + f.first + " talk", small: true, fn: () => sayThen(K.speaker(s), F(pick(L().warnLet), s, f), K.done) },
      ])));
    },
  });

  // ---------- A dropped letter ----------
  D.extend("dropped", {
    w: 2, cool: 5,
    when(b, d) {
      if (d < 2 || b === B().curfew) return null;
      const H = GW.state.hearts;
      const s = choose(live().filter(s => !H.known[s.id]));
      return s ? { id: s.id } : null;
    },
    ok: (x) => K.alive(x.id) && !GW.state.hearts.known[x.id] && ["quad", "dorm", "library", "hall", "school"].indexOf(place()) >= 0,
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id);
      T().scene({});
      sayThen(narrator("A letter", GW.school.PLACE_NAMES[place()] || ""), F(pick(L().droppedOpen), s), () => T().offer([
        { label: "Read it", fn: () => {
          GW.hearts.learn(s.id, "letter");
          if (Math.random() < 0.25) {
            b.aff = clamp(b.aff - 4); b.trust = clamp((b.trust || 0) - 3);
            GW.bonds.note(s.id, "Knows you read " + GW.say.pro(s).his + " letter.");
            sayThen(null, F(L().droppedSeen, s), () => T().closeScene());
          } else sayThen(null, F(L().droppedRead, s), () => T().closeScene());
        } },
        { label: "Give it back to " + s.first + ", unread", fn: () => {
          b.aff = clamp(b.aff + 3); b.trust = clamp((b.trust || 0) + 2);
          if (!b.met) { b.met = true; b.metDay = GW.state.day; }
          remember(s.id, "Gave " + GW.say.pro(s).him + " back a letter, unread.");
          sayThen(null, F(L().droppedReturned, s), () => T().closeScene());
        } },
        { label: "Leave it where it lies", small: true, fn: () => sayThen(null, F(L().droppedLeft, s), () => T().closeScene()) },
      ]));
    },
  });

  // ---------- Fever ----------
  // Someone you care about hasn't got up: one of their friends comes to tell you.
  D.extend("fever", {
    w: 2, cool: 6,
    when(b, d) {
      if (b !== B().dawn || d < 2) return null;
      const s = choose(K.met().filter(s => K.bond(s.id).aff >= 3 && here().indexOf(s.id) < 0));
      if (!s) return null;
      const by = choose(live().filter(o => o.id !== s.id && s.relations.some(r => r.id === o.id && (r.kind === "friend" || r.kind === "sweetheart"))));
      return { id: s.id, by: by ? by.id : null };
    },
    ok: (x) => K.alive(x.id) && block() === B().dawn && here().indexOf(x.id) < 0,
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id), m = x.by != null && K.alive(x.by) ? K.by(x.by) : null;
      const go = () => T().offer([
        { label: "Sit with " + s.first + " (half an hour)", fn: () => {
          GW.day.skipTo((GW.state.minutes + 30) % 1440);
          b.aff = clamp(b.aff + 3); b.trust = clamp((b.trust || 0) + 2);
          remember(s.id, "Sat with " + GW.say.pro(s).him + " through a fever.");
          let extra = "";
          if (GW.hearts.secretOf(s.id) === "sick" && GW.hearts.learn(s.id, "fever")) extra = " " + F(L().feverSecret, s);
          sayThen(null, F(pick(L().feverSat), s) + extra, K.done);
        } },
        { label: "Send for the infirmarian", fn: () => { b.aff = clamp(b.aff + 1); sayThen(null, F(L().feverSent, s), K.done); } },
        { label: "Leave " + s.first + " to it", small: true, fn: () => { if (b.aff >= 5) b.aff = clamp(b.aff - 1); sayThen(null, F(L().feverLeft, s), K.done); } },
      ]);
      if (m) K.face([m, s], () => sayThen(K.speaker(m), F(pick(L().feverOpen), m, s), go));
      else { T().scene({ cast: [s.id] }); sayThen(narrator("A note"), F(L().feverNote, s), go); }
    },
  });

  // ---------- Dice ----------
  D.extend("dice", {
    w: 2, cool: 4,
    when(b, d) {
      if (b !== B().evening) return null;
      const s = choose(live().filter(s => has(s, "reckless") || has(s, "cheerful") || has(s, "cunning")));
      return s ? { id: s.id } : null;
    },
    ok: (x) => K.alive(x.id) && block() === B().evening,
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id);
      K.face(s, () => sayThen(K.speaker(s), F(pick(L().diceOpen), s), () => T().offer([
        { label: "Play fair", fn: () => {
          if (!b.met) { b.met = true; b.metDay = GW.state.day; }
          const won = Math.random() < 0.5;
          b.aff = clamp(b.aff + 1);
          sayThen(null, F(won ? L().diceWon : L().diceLost, s), K.done);
        } },
        { label: "Load the dice (Guile)", fn: () => {
          if (!b.met) { b.met = true; b.metDay = GW.state.day; }
          const c = check("guile", s.skills.guile + (has(s, "watchful") ? 4 : 0));
          if (c.ok) { b.aff = clamp(b.aff + 1); GW.state.merit += 1; sayThen(null, F(L().diceCheated, s) + "  (" + c.text + ")  +1 merit.", K.done); }
          else {
            b.aff = clamp(b.aff - 4); b.trust = clamp((b.trust || 0) - 3);
            K.news(F(L().diceCaughtNews, s), [s.id]);
            sayThen(K.speaker(s), F(L().diceCaught, s) + "  (" + c.text + ")", K.done);
          }
        } },
        { label: "Not tonight", small: true, fn: () => sayThen(K.speaker(s), F(pick(L().diceNo), s), K.done) },
      ])));
    },
  });

  // ---------- Overheard ----------
  // Round a corner, two voices: one of them means to ruin someone.
  D.extend("plot", {
    w: 2, cool: 5,
    when(b, d) {
      if (d < 3 || b === B().curfew || b === B().dawn) return null;
      const all = [];
      for (const a of live()) {
        if (!(has(a, "cruel") || has(a, "cunning") || has(a, "ambitious"))) continue;
        for (const r of a.relations) if (r.kind === "rival" && K.alive(r.id)) all.push({ id: a.id, v: r.id });
      }
      return all.length ? pick(all) : null;
    },
    ok: (x) => K.alive(x.id) && K.alive(x.v),
    play(x) {
      const a = K.by(x.id), v = K.by(x.v), ba = K.bond(a.id), bv = K.bond(v.id);
      T().scene({ cast: [a.id, v.id] });
      sayThen(narrator("Voices", "round the corner"), F(pick(L().plotOpen), a, v), () => T().offer([
        { label: "Warn " + v.first, fn: () => {
          bv.aff = clamp(bv.aff + 3); bv.trust = clamp((bv.trust || 0) + 2);
          if (!bv.met) { bv.met = true; bv.metDay = GW.state.day; }
          remember(v.id, "Warned " + GW.say.pro(v).him + " about " + a.first + ".");
          if (Math.random() < 0.35) { ba.aff = clamp(ba.aff - 3); GW.bonds.note(a.id, "Knows you spoiled " + GW.say.pro(a).his + " plan for " + v.first + "."); }
          sayThen(null, F(L().plotWarned, a, v), () => T().closeScene());
        } },
        { label: "Let " + a.first + " know you heard", fn: () => {
          ba.fear = GW.clamp((ba.fear || 0) + 2, 0, 10); ba.aff = clamp(ba.aff - 2);
          if (!ba.met) { ba.met = true; ba.metDay = GW.state.day; }
          GW.bonds.note(a.id, "You heard " + GW.say.pro(a).him + " plotting against " + v.first + ".");
          sayThen(null, F(L().plotLever, a, v), () => T().closeScene());
        } },
        { label: "Keep walking", small: true, fn: () => { GW.bonds.note(a.id, "Plotting against " + v.first + "."); sayThen(null, F(L().plotWalk, a, v), () => T().closeScene()); } },
      ]));
    },
  });

  // ---------- Homesick ----------
  D.extend("homesick", {
    w: 2, cool: 5,
    when(b, d) {
      if (d < 2 || (b !== B().evening && b !== B().dusk)) return null;
      const s = choose(K.met().filter(s => (has(s, "timid") || has(s, "kind") || has(s, "pious") || has(s, "brooding") || kin(s)) && K.bond(s.id).aff >= 1));
      return s ? { id: s.id } : null;
    },
    ok: (x) => K.alive(x.id),
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id);
      K.face(s, () => sayThen(K.speaker(s), F(pick(kin(s) ? L().homeKin : L().homeOpen), s), () => T().offer([
        { label: "Sit and listen (Grace)", fn: () => {
          const c = check("grace", 14);
          b.aff = clamp(b.aff + (c.ok ? 3 : 1)); b.trust = clamp((b.trust || 0) + (c.ok ? 2 : 1));
          if (c.ok) remember(s.id, "Listened when " + GW.say.pro(s).he + " missed home.");
          sayThen(null, F(c.ok ? L().homeHelped : L().homeTried, s) + "  (" + c.text + ")", K.done);
        } },
        { label: "Tell " + s.first + " to harden up", fn: () => {
          b.aff = clamp(b.aff - 3);
          GW.bonds.record("mock", s.id);
          sayThen(K.speaker(s), F(pick(L().homeHard), s), K.done);
        } },
        { label: "Make an excuse", small: true, fn: () => sayThen(null, F(L().homeLeft, s), K.done) },
      ])));
    },
  });

  // ---------- Something left for you ----------
  D.extend("gift", {
    w: 2, cool: 6,
    when(b, d) {
      if (b !== B().dawn || d < 3) return null;
      const s = choose(K.met().filter(s => K.bond(s.id).aff >= 5 || (K.bond(s.id).attr || 0) >= 4));
      return s ? { id: s.id, k: Math.floor(Math.random() * L().gifts.length) } : null;
    },
    ok: (x) => K.alive(x.id) && place() === "room",
    play(x) {
      const s = K.by(x.id), b = K.bond(s.id), g = L().gifts[x.k];
      T().scene({ cast: [s.id] });
      sayThen(narrator("On your pillow"), F(g.text, s), () => {
        if (g.skill) { GW.state.skills[g.skill] = Math.min(100, GW.state.skills[g.skill] + 1); toast("+1 " + GW.school.SKILL_NAMES[g.skill], g.name); }
        b.aff = clamp(b.aff + 1);
        GW.bonds.note(s.id, "Left you " + g.name + " on day " + GW.state.day + ".");
        T().closeScene();
      });
    },
  });
})();
