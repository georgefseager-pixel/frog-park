// Godsworn: things that happen while you're doing something else. You sit on a bench and let
// the hour go by, you eat, you write at your desk, you work at the dummies: and the school goes
// on around you. Each of these has a small deck; one card may turn up while you're at it.
"use strict";

GW.idle = (function () {
  const api = {};
  const pick = (l, st) => GW.say.pick(l, st);       // (only what's true here and now: see GW.say.when)
  const T = () => GW.talk, S = () => GW.school;
  const live = () => GW.cast.students.filter(s => !s.dead);
  const who = (s) => ({ title: s.full, sub: "House " + GW.cast.house(s).name, css: GW.cast.house(s).css, id: s.id });
  const bump = (id, aff, trust) => { const b = T().bond(id); b.aff = GW.clamp(b.aff + (aff || 0), -10, 10); b.trust = GW.clamp((b.trust || 0) + (trust || 0), -10, 10); };
  // a few lines of narration, then whatever follows
  const tell = (lines, after, cast) => () => {
    if (GW.mode() !== "play") return;
    GW.setMode("talk"); GW.ui.show("hud", false);
    T().scene(cast ? { cast } : {});
    const step = (i) => i < lines.length ? T().say(lines[i].who || null, lines[i].text || lines[i], () => step(i + 1)) : (after ? after() : T().closeScene());
    step(0);
  };
  const here = () => GW.people.actors.filter(a => a.model && !(a.hidden > 0) && !a.leaving && !a.st.dead);
  const day = () => GW.state.day;
  const once = (key, days) => { const o = (GW.state.idle = GW.state.idle || {}); if (o[key] != null && day() - o[key] < (days || 1)) return false; o[key] = day(); return true; };

  const L = {
    air: {
      quad: ["A crow lands on the Tally Stone and picks at something in the carving.", "Somewhere above, a shutter bangs twice in the wind.", "The gate chain rattles in the wind.", "Two proctors cross the far cloister without speaking."],
      hall: ["A kitchen boy carries out a tray of bones.", "The banners move though the doors are shut.", "A servant is scrubbing at a stain on the high table."],
      library: ["A page turns somewhere behind the stacks.", "Proctor Vane's pen stops. Starts again.", "«!night»Dust comes down through the light from the window.", "«night»A candle gutters at the end of the long table."],
      dorm: ["A door opens down the corridor and closes again, carefully.", "Somebody is practising a lute badly behind one of the doors.", "A floorboard creaks near the linen press."],
      undercroft: ["Water drips somewhere behind the tuns.", "A candle end gutters and recovers.", "Something small runs along the foot of the wall."],
    },
    wet: ["The rain comes on harder. You stay where you are.", "Water runs off the cloister roof in a sheet."],
    drill: "You watch the other section at drill. The Master-at-Arms corrects the same fault in six of them, and you check your own grip.",
    idle: ["“{hn}.” A proctor has stopped in front of you. “You have a lesson. This is not it.”", "A mask turns your way from across the room, and stays turned. You have a lesson, and you're not in it."],
    letter: "{first} goes past in a hurry. A folded paper drops out of {their} sleeve and lands by your foot. {They} hasn't noticed.",
    letterLove: "A love letter to {b}, unsigned. Two pages of it.",
    letterHome: "From home. The harvest was bad, the steward has gone, and {first} is to “do whatever the year requires”. It's underlined.",
    letterBack: ["Oh. Thank you. I'd have been sick if anyone had read that.", "That's mine. …Thank you, {you}."],
    letterCaught: ["You read it. I can see you read it.", "Give me that. How much did you see?"],
    letterSly: ["Thank you. I didn't know I'd dropped it."],
    meal: {
      pour: ["{first} fills your cup without being asked.", "{first} pushes the bread along to you before you reach for it.", "{first} cuts the last of the cheese in two and gives you the bigger half."],
      snub: ["{first} moves the salt to the far side of {his} plate when you reach for it.", "{first} eats with {his} shoulder turned to you."],
      talk: "Down the table they've stopped pretending to whisper:",
      empty: "The kitchen has set a place for {v} again. The plate sits there all through the meal.",
      board: "Somebody at the next table is reciting the standing from memory. {top} is still first. Your name comes {place}.",
      cousin: "{first} stands, cup up. “{hn}!” A few of your House answer. The other tables look round.",
      stare: "{first} is watching you from the next table and hasn't touched {his} food. When you look up, {he} doesn't look away.",
    },
    practise: {
      good: ["{first} was watching from the cloister. {He} goes in without a word.", "{first} stopped to watch your last pass. “Remind me not to duel you.”"],
      bad: ["{first} was watching from the cloister, and laughed.", "{first} watched your last pass. “The dummy nearly had you.”"],
      master: "The Master-at-Arms crosses behind you and moves your elbow in with two fingers. Then he walks on.",
    },
    desk: {
      open: "Your desk. A candle, a quill, paper with the Academy's crest. Everything you write goes out through the porter's lodge, and the porter reads everything.",
      home: ["«d3»You write home. You say the food is good and your marks are fair, and leave out the rest.", "«-d3»You write home. You say the food is good and the masters are fair, and leave out the rest.", "You write to your mother. Three drafts. The one you keep says you are well.", "«pme»You write home and ask after the horses, and the roof, and whether the grey has foaled.", "«!pme»You write home and ask after the house, and the roof, and whether the old dog still waits at the gate."],
      homeNerve: "Your hand is steadier when you've finished.",
      read: ["You read by the candle until the lines swim.", "A chapter of the verse. Somebody has pencilled answers to the poems in the margins."],
      noteFriend: ["«preSup»There's a paper under your door when you look up. “Sit with us at supper. {first}.”", "«!preSup»There's a paper under your door when you look up. “Sit with us at breakfast. {first}.”"],
      noteFoe: "There's a paper under your door when you look up. No name. “We know which room is yours.” You know the hand: {first}.",
      noteLove: "A paper under the door, folded small. One line: “I looked for you today.” It smells of {first}'s soap.",
      knock: "Someone knocks twice and goes away before you get to the door. Nobody in the corridor.",
    },
    brewSeen: "When you look up from the page, {first} is at the end of the stack with a book open, not reading it.",
  };
  api.lines = L;
  const fill = (t, s) => {
    const f = s.gender === "f";
    return GW.say.sub(t, s).replace(/\{their\}/g, f ? "her" : "his").replace(/\{They\}/g, f ? "She" : "He").replace(/\{they\}/g, f ? "she" : "he");
  };

  // ---------- Overhearing: two people who think nobody's near ----------
  function overhear() {
    // (only two who are both here, where you are)
    const pairs = GW.say.overhearPairs();
    if (!pairs.length) return null;
    const [s, o, kind] = pick(pairs), word = kind === "sweetheart" ? "Secretly in love with " : kind === "friend" ? "Friends with " : "Rivals with ";
    return tell([GW.say.overheard(kind, s, o)], () => {
      GW.bonds.note(s.id, word + o.full + "."); GW.bonds.note(o.id, word + s.full + ".");
      GW.ui.toast("Overheard", s.first + " and " + o.first + ": written in your journal");
      T().closeScene();
    });
  }
  // ---------- A dropped letter ----------
  function letter() {
    const c = here().filter(a => !a.seated && !a.approach);
    if (!c.length || !once("letter", 3)) return null;
    const a = pick(c), s = a.st, b = T().bond(s.id);
    const love = s.relations.find(x => x.kind === "sweetheart" && GW.cast.byId[x.id] && !GW.cast.byId[x.id].dead);
    const inside = love ? L.letterLove.replace("{b}", GW.cast.byId[love.id].full) : fill(L.letterHome, s);
    const learn = () => GW.bonds.note(s.id, love ? "Writes love letters to " + GW.cast.byId[love.id].full + "." : "The family at home is in trouble. Told to do whatever the year requires.");
    return tell([fill(L.letter, s)], () => T().offer([
      { label: "Give it back unread", fn: () => T().say(who(s), fill(pick(L.letterBack), s), () => { bump(s.id, 2, 2); b.met = true; GW.bonds.remember(s.id, "Dropped a letter. You gave it back unread."); GW.ui.toast(s.first + " is grateful", "Trusts you more"); T().closeScene(); }) },
      { label: "Read it, then give it back", fn: () => {
        const ok = GW.state.skills.guile + Math.random() * 20 > s.skills.guile + (s.traits.indexOf("watchful") >= 0 ? 12 : 6);
        learn();
        T().say(null, inside, () => T().say(who(s), fill(pick(ok ? L.letterSly : L.letterCaught), s), () => {
          b.met = true;
          if (ok) { bump(s.id, 1, 1); GW.bonds.remember(s.id, "Dropped a letter. You gave it back."); }
          else { bump(s.id, -3, -4); GW.bonds.remember(s.id, "Caught you reading {his} letter."); GW.ui.toast(s.first + " saw you read it", "Trusts you less"); }
          T().closeScene();
        }));
      } },
      { label: "Keep it", fn: () => { learn(); T().say(null, inside, () => { GW.ui.toast("Kept", "Written in your journal"); T().closeScene(); }); } },
    ]), [s.id]);
  }
  // ---------- Sitting and letting the hour go by ----------
  api.sit = function () {
    const st = GW.state, place = GW.world.current.id, blk = GW.clock.blockIndex(st.minutes), B = S().B;
    if (blk === B.curfew) return null;
    // you should be somewhere else
    const mine = S().myLesson(st.day, blk);
    if (mine && !S().attended(st.day, blk) && GW.staff.actors.length && once("idle" + blk)) {
      return tell([pick(L.idle).replace("{hn}", GW.year.houseName())], () => { st.merit -= 1; GW.ui.toast("−1 merit", "Idling through a lesson"); T().closeScene(); });
    }
    const deck = [];
    const o = overhear(); if (o) deck.push(o);
    const l = letter(); if (l) deck.push(l);
    // the other section's drill, watched from a bench
    if (place === "quad" && !mine && S().lesson(st.day, blk, "B") === "blade" && once("drill", 2)) deck.push(() => {
      st.skills.blade = Math.min(100, st.skills.blade + 1);
      GW.ui.toast("Watching the drill", "+1 Blade"); GW.people.react && 0;
      GW.ui.hint(L.drill, 6);
    });
    // nothing much: the place goes on being itself
    const sky = GW.weather.word();
    deck.push(() => GW.ui.hint(place === "quad" && (sky === "Rain" || sky === "Storm") ? pick(L.wet) : pick(L.air[place] || L.air.quad), 5));
    deck.push(() => GW.people.satDown());          // somebody takes it as an invitation
    return pick(deck);
  };

  // ---------- At table ----------
  api.meal = function () {
    const st = GW.state, deck = [];
    const next = here().filter(a => a.seated && Math.hypot(a.pos.x - GW.player.pos.x, a.pos.z - GW.player.pos.z) < 1.9);
    for (const a of next) {
      const b = T().bond(a.id);
      if (b.met && b.aff >= 1) deck.push(() => { bump(a.id, 1, 0); GW.people.react && GW.people.say(a, "Here.", 2); GW.ui.hint(fill(pick(L.meal.pour), a.st), 5); });
      else if (b.met && b.aff <= -3) deck.push(() => GW.ui.hint(fill(pick(L.meal.snub), a.st), 5));
    }
    const news = (st.social.news || []).filter(n => st.day - n.day <= 1);
    if (news.length) deck.push(tell([L.meal.talk, "“" + pick(news).text + "”"]));
    const dead = Object.keys(st.blood.dead).map(id => GW.cast.byId[id]).filter(s => s && st.blood.dead[s.id].found && !GW.blood.sentHome(st.blood.dead[s.id]) && st.day - (st.blood.dead[s.id].foundDay || st.blood.dead[s.id].day) <= 2);
    if (dead.length && once("empty" + dead[0].id, 99)) deck.push(tell([L.meal.empty.replace("{v}", dead[0].full)]));
    const cousin = here().find(a => a.seated && a.st.house === GW.cast.PLAYER_HOUSE);
    if (cousin && once("toast", 4)) deck.push(tell([{ who: who(cousin.st), text: fill(L.meal.cousin, cousin.st).replace(/^[^“]*/, "") }], () => {
      for (const a of here()) if (a.st.house === GW.cast.PLAYER_HOUSE && T().bond(a.id).met) bump(a.id, 1, 0);
      GW.ui.toast("Your House drinks to itself", "Your cousins think better of you"); T().closeScene();
    }, [cousin.st.id]));
    const foe = here().find(a => T().bond(a.id).met && T().bond(a.id).aff <= -5);
    if (foe && once("stare", 3)) deck.push(() => { GW.bonds.note(foe.id, "Watched you all through a meal on day " + st.day + "."); GW.ui.hint(fill(L.meal.stare, foe.st), 6); });
    return deck.length && Math.random() < 0.75 ? pick(deck) : null;
  };

  // ---------- After half an hour at the dummies ----------
  api.practised = function (score) {
    if (Math.random() < 0.25 && GW.staff.actors.length && once("elbow", 2)) {
      GW.state.skills.blade = Math.min(100, GW.state.skills.blade + 1);
      return setTimeout(() => { if (GW.mode() === "play") { GW.ui.hint(L.practise.master, 6); GW.ui.toast("A correction", "+1 Blade"); } }, 3200);
    }
    const c = here().filter(a => !a.seated && Math.hypot(a.pos.x - GW.player.pos.x, a.pos.z - GW.player.pos.z) < 16 && T().bond(a.id).met);
    if (!c.length || Math.random() < 0.4) return;
    const a = pick(c), b = T().bond(a.id), good = score >= 0.6;
    setTimeout(() => {
      if (GW.mode() !== "play") return;
      GW.ui.hint(fill(pick(good ? L.practise.good : L.practise.bad), a.st), 5.5);
      if (good && b.aff < 0) b.fear = GW.clamp((b.fear || 0) + 1, 0, 10);
      else if (good && (a.st.traits.indexOf("reckless") >= 0 || a.st.traits.indexOf("ambitious") >= 0)) bump(a.id, 1, 0);
      else if (!good && b.aff < 0) b.fear = GW.clamp((b.fear || 0) - 1, 0, 10);
    }, 3200);
  };

  // ---------- Your desk ----------
  api.desk = function () {
    const st = GW.state, D = L.desk;
    const under = () => {
      // something under the door while your back was turned
      if (Math.random() > 0.45) return null;
      const met = live().filter(s => T().bond(s.id).met);
      const lover = GW.hearts.lover() != null ? GW.cast.byId[GW.hearts.lover()] : null;
      const friend = met.filter(s => T().bond(s.id).aff >= 4), foe = met.filter(s => T().bond(s.id).aff <= -4);
      if (lover && !lover.dead && Math.random() < 0.5) return fill(D.noteLove, lover);
      if (foe.length && Math.random() < 0.4) { const s = pick(foe); GW.bonds.note(s.id, "Pushed a threat under your door on day " + st.day + "."); return fill(D.noteFoe, s); }
      if (friend.length) { const s = pick(friend); bump(s.id, 0, 1); return fill(pick(D.noteFriend, s), s); }
      return D.knock;
    };
    const spend = (mins, lines, after) => {
      let bell = null;
      T().closeScene();
      GW.day.fade(() => { bell = GW.day.skipTo((st.minutes + mins) % 1440); }, () => {
        const u = under();
        GW.setMode("card");
        GW.ui.openCard("Your desk", lines.concat(u ? [u] : [], bell ? [bell.toll + ": " + bell.note] : []), { onEnd: () => { GW.setMode("play"); if (after) after(); GW.save(); } });
      });
    };
    const opts = [];
    opts.push({ label: "Write home (30 min)", fn: () => {
      const steady = once("home", 4);
      spend(30, [pick(D.home)].concat(steady ? [D.homeNerve] : []), () => { if (steady) { st.skills.nerve = Math.min(100, st.skills.nerve + 1); GW.ui.toast("A letter home", "+1 Nerve"); } });
    } });
    if (st.items.book > 0) opts.push({ label: "Read by the candle (30 min)", fn: () => {
      const gain = once("read", 1);
      spend(30, [pick(D.read)], () => { if (gain) { st.skills.lore = Math.min(100, st.skills.lore + 1); GW.ui.toast("Half an hour's reading", "+1 Lore"); } });
    } });
    opts.push({ label: "Leave it", small: true, fn: () => T().closeScene() });
    GW.setMode("talk"); GW.ui.show("hud", false);
    T().scene({});
    T().say(null, D.open, () => T().offer(opts));
  };

  // ---------- At the herbals ----------
  api.brewSeen = function () {
    const c = here().filter(a => T().bond(a.id).met && (a.st.traits.indexOf("watchful") >= 0 || a.st.traits.indexOf("cunning") >= 0 || a.st.traits.indexOf("bookish") >= 0));
    if (!c.length || Math.random() < 0.5) return null;
    const a = pick(c);
    GW.bonds.note(a.id, "Saw you copying from Poisons & Remedies on day " + GW.state.day + ".");
    return fill(L.brewSeen, a.st);
  };
  return api;
})();
