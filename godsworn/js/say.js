// ============================================================
// say.js — who says what, and why it's never the same twice
// ============================================================
// talk.js decides what happens in a conversation; this decides the words.
//
//   • what YOU say when you flatter, mock, threaten or flirt: a wide pool,
//     with lines about the person in front of you (a trait you've learned,
//     what they're best and worst at, where they stand on the board, their
//     house, where the two of you are standing) mixed in with the rest
//   • how THEY answer: wider pools, lines only their sort would say, and a
//     manner of speaking that belongs to each of them
//   • what they call you: your house name, your own name once you're close,
//     and each of your cousins has a different word for you
//   • where and when: out after curfew, in the rain, in the library, at
//     table, the day after a death; they notice, and say so
//   • your cousins: each has a place in the family (the heir apparent, the
//     one who wants the house to stand together, the elder, the stray) and
//     talks to you from it
//   • a matter of their own: every student has something on their mind this
//     year. They let it slip, you can ask, and over days (if they trust you)
//     they tell you the rest
//   • company: what the others standing there put in
//
// Nothing is said twice in a row: GW.state.said remembers what's been used.

GW.say = (function () {
  const api = {};
  const S = () => GW.state.said || (GW.state.said = { used: {}, matter: {} });
  const bond = (id) => GW.talk.bond(id);
  const has = (st, t) => st.traits.indexOf(t) >= 0;
  const T = () => GW.lines.say;       // (read each time: year.js rewrites GW.lines for your house's name)
  // one of the fixed cast's own lines (js/voices.js), or null
  const V = (st) => (st && st.roster && GW.voices && GW.voices[st.roster]) || null;

  // ---------- When a line is true ----------
  // A line can begin with conditions in «guillemets», and is only said when all of them hold:
  //   «d3» from day 3 · «-d2» before day 2 (the first day only) · «dawn» «morn» (dawn or morning)
  //   «pm» (after the morning lesson) · «preSup» (supper not yet over) · «eve» (from the dusk bell)
  //   «night» (from the evening bell) · «meal» (at table in the hall) · «out» (in the quad)
  //   «in:library» · «few» (hardly anyone about) · «lesson» (a lesson block) · «snow1» (the first snow)
  //   «kin» (the one it's about is of your own house) · «poor» (their house is the poor one)
  //   «pme» (your house is) · «cousins» (you've living cousins, besides them)
  //   «held» «held:lore» «held2:lore» «heldWk:lore» (lessons you've sat, with them where they'd be)
  //   «am» (you sat this morning's lesson, and it's over) · «amWith» (and so did they, beside you)
  //   «h:morrow» (neither they nor you are of that house) · «w:sabine» (that one of the fixed cast is in the year, alive)
  //   «?flag» (something the caller knows) · and «!x» for the opposite of any of them.
  // `st` is the student the line is said by (or to, when you say it); none means you.
  // Pickers (GW.say.pick, every rng's pick, fresh() here) leave out lines that aren't true, and
  // take the conditions off the ones they return.
  const TAG = /^«([^»]*)»\s*/;
  api.strip = (text) => typeof text === "string" ? text.replace(/«[^»]*»\s*/g, "") : text;
  api.cur = () => (GW.talk && GW.talk.active && GW.talk.active.st) || null;
  api.flags = {};
  const ME = () => ({ id: "me", house: GW.cast.PLAYER_HOUSE, section: "A" });
  const LIVE_ATT = { done: 1, late: 1 };
  // the lessons of a subject you've sat (and, given a student, that they sat beside you): [day…]
  api.heldDays = function (subject, st) {
    const out = [], att = (GW.state && GW.state.attend) || {};
    for (const k in att) {
      if (!LIVE_ATT[att[k]]) continue;
      const [d, b] = k.split(":").map(Number), l = GW.school.myLesson(d, b);
      if (!l || (subject && l !== subject)) continue;
      if (st && st.id !== "me" && (GW.school.lesson(d, b, st.section) !== l || !GW.school.where(st, d, b).lesson)) continue;
      out.push(d);
    }
    return out.sort((p, q) => p - q);
  };
  api.held = (subject, st) => api.heldDays(subject, st).length;
  function test(tok, st, c) {
    if (tok.charAt(0) === "!") return !test(tok.slice(1), st, c);
    if (tok.charAt(0) === "?") return !!api.flags[tok.slice(1)];
    const B = GW.school.B, day = GW.state.day, blk = c.blk;
    let m = /^(-?)d(\d+)$/.exec(tok);
    if (m) return m[1] ? day < +m[2] : day >= +m[2];
    m = /^(held|held2|heldWk):?(\w*)$/.exec(tok);
    if (m) {
      const ds = api.heldDays(m[2] || null, st && st.id !== "me" ? st : null);
      return m[1] === "held" ? ds.length >= 1 : m[1] === "held2" ? ds.length >= 2 : ds.length >= 1 && day - ds[0] >= 7;
    }
    if (tok.indexOf("in:") === 0) return c.place === tok.slice(3);
    if (tok.indexOf("w:") === 0) { const k = tok.slice(2); return !!GW.cast && GW.cast.students.some(s => s.roster === k && !s.dead); }
    if (tok.indexOf("h:") === 0) { const id = tok.slice(2); return st.house !== id && GW.cast.PLAYER_HOUSE !== id; }
    switch (tok) {
      case "dawn": return blk === B.dawn;
      case "morn": return blk <= B.morning;
      case "pm": return blk > B.morning;
      case "preSup": return blk <= B.dusk;
      case "eve": return blk >= B.dusk;
      case "night": return blk >= B.evening;
      case "meal": return c.place === "hall" && (blk === B.midday || blk === B.dusk || blk === B.dawn);
      case "out": return c.place === "quad";
      case "lesson": return day >= 2 && (blk === B.morning || blk === B.afternoon);
      case "few": return GW.people ? GW.people.actors.filter(a => a.model && !(a.hidden > 0) && !a.st.dead).length <= 3 : true;
      case "snow1": return !GW.state.snowDay || GW.state.snowDay === day;
      case "kin": return st.house === GW.cast.PLAYER_HOUSE;
      case "poor": return st.house === "halloran";
      case "pme": return GW.cast.PLAYER_HOUSE === "halloran";
      case "cousins": return api.cousins().some(s => s.id !== st.id && !s.dead);
      case "am": case "amWith": {
        if (blk <= B.morning || !LIVE_ATT[GW.school.attended(day, B.morning)]) return false;
        if (tok === "am" || !st || st.id === "me") return true;
        return GW.school.lesson(day, B.morning, st.section) === GW.school.myLesson(day, B.morning) && !!GW.school.where(st, day, B.morning).lesson;
      }
    }
    return true;
  }
  // is it true, said by (or to) st, here and now?
  api.when = function (text, st, c) {
    const m = typeof text === "string" && TAG.exec(text);
    if (!m) return true;
    st = st || api.cur() || ME();
    c = c || { blk: GW.clock.blockIndex(GW.state.minutes), place: GW.world.current ? GW.world.current.id : "quad" };
    return m[1].split(/\s+/).filter(Boolean).every(t => test(t, st, c));
  };
  const tagged = (list) => { for (const x of list) if (typeof x === "string" && x.charCodeAt(0) === 171) return true; return false; };
  // the lines of a pool that are true, without their conditions (the whole pool, if none are)
  api.pool = function (list, st) {
    if (!Array.isArray(list)) return list;
    if (!tagged(list)) return list;
    const c = { blk: GW.clock.blockIndex(GW.state.minutes), place: GW.world.current ? GW.world.current.id : "quad" };
    const ok = list.filter(x => api.when(x, st, c)).map(api.strip);
    if (ok.length) return ok;
    const plain = list.filter(x => !(typeof x === "string" && TAG.test(x)));
    return plain.length ? plain : list.map(api.strip);        // (callers keep a plain line in every pool; this is only so nothing breaks)
  };
  // one of them, at random (r: an rng, or Math.random)
  api.pick = function (list, st, r) {
    const l = api.pool([].concat(list), st);
    return l.length ? l[Math.floor((r || Math.random)() * l.length)] : "";
  };
  // the i-th of them that's true (for lines chosen by who someone is, not by chance)
  api.nth = function (list, i, st) {
    const l = api.pool(list, st);
    return l.length ? l[((i % l.length) + l.length) % l.length] : "";
  };

  // a line from the pool that hasn't been used lately (and, said by st, not by them these three days)
  function fresh(key, pool, r, st) {
    if (!pool || !pool.length) return "";
    pool = api.pool(pool, st);
    if (!pool.length) return "";
    const used = S().used[key] || (S().used[key] = []);
    const keep = Math.min(pool.length - 1, 8);
    const said = st && st.id != null && st.id !== "me" ? (S().npc || (S().npc = {}))[st.id] || (S().npc[st.id] = {}) : null;
    const stale = (t) => said && said[t] != null && GW.state.day - said[t] < 3;
    let i = Math.floor(r() * pool.length), n = 0;
    while ((used.indexOf(i) >= 0 || stale(pool[i])) && n++ < pool.length) i = (i + 1) % pool.length;
    if (n > pool.length) { i = Math.floor(r() * pool.length); n = 0; while (used.indexOf(i) >= 0 && n++ < pool.length) i = (i + 1) % pool.length; }
    used.push(i);
    while (used.length > keep) used.shift();
    if (said) {
      said[pool[i]] = GW.state.day;
      for (const t in said) if (GW.state.day - said[t] >= 4) delete said[t];
    }
    return pool[i];
  }
  api.fresh = fresh;

  // ---------- Houses, people and numbers named in a line ----------
  // {H:morrow} names that house, unless it's the speaker's own or yours (then another one);
  // {aH:aurel} the same with "a"/"an"; {peer} a living student the speaker knows; {nliving},
  // {nliving-1} how many of the year are still here, in words
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty"];
  const words = (n) => n < 20 ? NUM[Math.max(0, n)] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + NUM[n % 10] : "");
  api.words = words;
  api.living = () => GW.cast.students.filter(s => !s.dead).length + 1;
  api.houseFor = function (id, st) {
    const avoid = [GW.cast.PLAYER_HOUSE, st && st.house];
    if (avoid.indexOf(id) < 0 && GW.cast.HOUSE[id]) return GW.cast.HOUSE[id].name;
    const other = GW.cast.HOUSES.filter(h => avoid.indexOf(h.id) < 0 && h.id !== id);
    return other[((st && typeof st.id === "number" ? st.id : 0) + id.length) % other.length].name;
  };
  api.peer = function (st) {
    const live = GW.cast.students.filter(s => !s.dead && (!st || s.id !== st.id));
    const fr = st && st.relations ? st.relations.filter(x => x.kind === "friend").map(x => GW.cast.byId[x.id]).filter(s => s && !s.dead) : [];
    const l = fr.length ? fr : live;
    return l.length ? l[((st && typeof st.id === "number" ? st.id : 0) * 7 + GW.state.day) % l.length] : null;
  };
  api.names = function (text, st) {
    if (typeof text !== "string" || text.indexOf("{") < 0) return text;
    // {?tok:this|that}: this if «tok» holds of them, here and now; that if not
    text = text.replace(/\{\?([!?\w:-]+):([^|}]*)\|([^}]*)\}/g, (m, tok, yes, no) => api.when("«" + tok + "»", st) ? yes : no);
    text = text.replace(/\{(a?)H:(\w+)\}/g, (m, a, id) => { const n = api.houseFor(id, st); return a ? (/^[AEIOU]/.test(n) ? "an " : "a ") + n : n; });
    if (text.indexOf("{nliving") >= 0) { const n = api.living(); text = text.replace(/\{nliving-1\}/g, words(n - 1)).replace(/\{nliving\}/g, words(n)); }
    if (text.indexOf("{peer") >= 0) { const p = api.peer(st); text = api.gender(text.replace(/\{peer\}/g, p ? p.first : "Wat"), p || "m", "peer"); }
    return text;
  };

  // ---------- Where and when ----------
  api.ctx = function (a) {
    const B = GW.school.B, blk = GW.clock.blockIndex(GW.state.minutes), place = GW.world.current.id;
    const sky = GW.weather.word(), w = GW.blood.watchers(a ? [a.id] : []);
    const dead = GW.state.blood.dead;
    let death = null;
    for (const id in dead) { const d = dead[id]; if (d.found && !GW.blood.sentHome(d) && GW.state.day - (d.foundDay || d.day) <= 1 && (!a || +id !== a.id)) death = +id; }
    if (place === "quad" && sky === "Snow" && !GW.state.snowDay) GW.state.snowDay = GW.state.day;     // (the first snow is only the first once)
    return {
      place, blk, sky,
      curfew: blk === B.curfew && place !== "room",
      out: blk === B.curfew && place !== "room" && place !== "dorm",
      night: blk >= B.evening, dawn: blk === B.dawn,
      meal: place === "hall" && (blk === B.midday || blk === B.dusk || blk === B.dawn),
      wet: place === "quad" && (sky === "Rain" || sky === "Storm"), snow: place === "quad" && sky === "Snow", fog: place === "quad" && sky === "Fog",
      alone: !w.students.length && !w.staff, company: w.students.length, staff: w.staff,
      death, seated: !!(a && a.seated),
      // they should be in a lesson, and aren't; and so, perhaps, should you
      truant: a && blk !== B.curfew ? (GW.school.where(a.st, GW.state.day, blk).truant || null) : null,
      skipping: GW.school.lesson(GW.state.day, blk, "A") || null,
    };
  };

  // ---------- What they call you ----------
  // (your house name, mostly; your own name from the ones who are fond of you; and each
  // cousin has a word of their own)
  const KIN_FORMS = ["cousin", "coz", "{me}", "little cousin", "kin"];
  api.cousins = function () {
    return GW.cast.students.filter(s => s.house === GW.cast.PLAYER_HOUSE).sort((p, q) => p.id - q.id);
  };
  api.kin = function (st) {
    if (st.house !== GW.cast.PLAYER_HOUSE) return null;
    const i = api.cousins().findIndex(s => s.id === st.id);
    return i < 0 ? null : ["heir", "ally", "elder", "stray"][i % 4];
  };
  api.address = function (st) {
    const me = GW.year.first(), HN = GW.year.houseName();
    if (st.house === GW.cast.PLAYER_HOUSE) {
      const i = Math.max(0, api.cousins().findIndex(s => s.id === st.id));
      const f = KIN_FORMS[i % KIN_FORMS.length];
      return f === "{me}" ? (me || "young " + HN) : f;
    }
    const b = bond(st.id);
    if (me && (b.aff >= 5 && st.id % 2 === 0 || b.aff >= 8)) return me;
    return HN;
  };
  // what one of your own house says differently, wherever it turns up in a line
  const KIN_SWAP = [[/\band your colours\b/g, "and our colours"], [/\bin your colours\b/g, "in our colours"]];
  api.sub = function (text, st) {
    const ad = api.address(st), cap = ad.charAt(0).toUpperCase() + ad.slice(1);
    text = api.names(api.strip(text), st);
    if (st.house === GW.cast.PLAYER_HOUSE) for (const [re, to] of KIN_SWAP) text = text.replace(re, to);
    return api.gender(text.replace(/(^|[.!?…]\s+|“)\{you\}/g, (m, pre) => pre + cap).replace(/\{you\}/g, ad)
      .replace(/\{first\}/g, st.first).replace(/\{full\}/g, st.full).replace(/\{house\}/g, GW.cast.house(st).name)
      .replace(/\{hn\}/g, GW.year.houseName()), st);
  };

  // ---------- He and she ----------
  // One person is "he" or "she", never "they": they/them is for groups, and for nobody-knows-who.
  // In any text: {he} {him} {his} {hers} {himself} (and {He} {His} …) are the person the line is
  // about; {v:he} {w:his} {o:him} {a:he} … are whoever {v} {w} {o} {a} name in the same line;
  // {me:he} is you, spoken of by someone else. he and she take the same verbs ("{he} has", "{he}'s").
  const PRO = {
    m: { he: "he", him: "him", his: "his", hers: "his", himself: "himself" },
    f: { he: "she", him: "her", his: "her", hers: "hers", himself: "herself" },
    x: { he: "they", him: "them", his: "their", hers: "theirs", himself: "themselves" },
  };
  const cap1 = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  api.pro = function (st) {
    const g = st && typeof st === "object" ? st.gender : st, p = PRO[g === "f" || g === "m" ? g : "x"], o = {};
    for (const k in p) { o[k] = p[k]; o[cap1(k)] = cap1(p[k]); }
    // the old names, for code that asks for them
    o.they = p.he; o.them = p.him; o.their = p.his; o.theirs = p.hers; o.themself = p.himself;
    o.They = cap1(p.he); o.Them = cap1(p.him); o.Their = cap1(p.his);
    return o;
  };
  const PRO_RE = (tag) => new RegExp("\\{" + (tag ? tag.replace(/[^\w]/g, "") + ":" : "") + "(he|him|his|hers|himself|He|Him|His|Hers|Himself)\\}", "g");
  // fill one person's pronouns (tag: their letter, as in {v:he}; none for the plain {he})
  api.gender = function (text, st, tag) {
    if (typeof text !== "string" || text.indexOf("{") < 0) return text;
    if (GW.state && GW.state.me && text.indexOf("{me:") >= 0) text = text.replace(PRO_RE("me"), (m, w) => api.pro(GW.state.me)[w]);
    if (!st) return text;
    const p = api.pro(st);
    return text.replace(PRO_RE(tag), (m, w) => p[w]);
  };
  // several at once: map = { "": st, v: victim, w: witness, … }
  api.genders = function (text, map) {
    for (const k in map) if (map[k]) text = api.gender(text, map[k], k);
    return text;
  };
  // last thing before the screen: whatever's left goes to the person given (if any), and then
  // to plain "they", so no brace ever shows
  api.unbrace = function (text, st) {
    text = api.strip(text);
    if (typeof text !== "string" || text.indexOf("{") < 0) return text;
    text = api.gender(api.names(text, st && typeof st === "object" ? st : null), st);
    return text.replace(/\{(?:\w+:)?(he|him|his|hers|himself|He|Him|His|Hers|Himself)\}/g, (m, w) => /^[A-Z]/.test(w) ? cap1(PRO.x[w.toLowerCase()]) : PRO.x[w]);
  };

  // ---------- A manner of speaking ----------
  // a turn of phrase that belongs to their sort, put on a plain line now and then
  const MANNER = {
    proud:     { pre: ["Hm. ", "Listen. ", "Mark this. "], post: [" Remember who told you.", " I don't say things twice."] },
    cruel:     { pre: ["Oh, {you}. ", "Tch. ", "Well. "], post: [" Don't cry about it.", " Run along."] },
    kind:      { pre: ["Oh! ", "Here, listen. ", "{you}, dear. "], post: [" Are you eating enough?", " Mind yourself, won't you?"] },
    cunning:   { pre: ["Well, well. ", "Closer. ", "Between us: "], post: [" You didn't hear it from me."] },
    cheerful:  { pre: ["Ha! ", "Oh, {you}. ", "Listen, listen. "], post: [" Ha!"] },
    timid:     { pre: ["Um. ", "I— ", "Sorry. "], post: [" Sorry.", " If that's all right.", " Please don't tell anyone I said."] },
    ambitious: { pre: ["Right. ", "Quickly, then. ", "Listen. "], post: [" Time's short."] },
    pious:     { pre: ["Gods keep us. ", "By the Unseeing. ", "Hm. "], post: [" Gods willing."] },
    reckless:  { pre: ["Ha. ", "Here. ", "Listen. "], post: [" Dare you.", " We might be dead by spring anyway."] },
    bookish:   { pre: ["Hm. ", "Oh. ", "Wait— "], post: [" It's in the Histories, if you look."] },
    charming:  { pre: ["Darling. ", "Now then. ", "{you}, sweet. "], post: [" Don't frown, it ages you."] },
    brooding:  { pre: ["… ", "Hm. "], post: [" Not that it matters."] },
    honest:    { pre: ["Plainly: ", "I'll say it straight. ", "Well. "], post: [" That's the truth of it."] },
    watchful:  { pre: ["Quietly. ", "Hm. ", "Don't look round. "], post: [" Keep your voice down."] },
  };
  api.flavour = function (text, st) {
    if (/^[“"(]/.test(text) || text.length > 110 || text.length < 6) return text;
    let h = st.id * 131 + GW.state.day * 17;
    for (let i = 0; i < text.length; i += 3) h = (h * 31 + text.charCodeAt(i)) >>> 0;
    const roll = h % 100, M = MANNER[st.traits[h % 7 < 5 ? 0 : 1]];
    if (!M || roll >= 34) return text;
    const ad = api.address(st);
    if (roll < 12 && /^[A-Z]/.test(text) && !/^(I|I'[a-z]+)\b/.test(text) && text.toLowerCase().indexOf(ad.toLowerCase()) !== 0 && text.length > 14) {
      const pre = M.pre[h % M.pre.length];
      return api.sub(pre, st) + (/[,:—] $/.test(pre) ? text.charAt(0).toLowerCase() + text.slice(1) : text);
    }
    // (no tags tacked on the end: "…I don't know why I bother." after any old line read as nonsense)
    return text;
  };

  GW.lines.say = {
    // ----- hello, by what they're like (cold / plain / warm) -----
    hello: {
      proud:     { cold: ["You may speak. Briefly.", "{you}. I was enjoying the quiet."], plain: ["{you}. You're standing in my light.", "Ah. Another heir, come to look me over."], warm: ["{you}. Good. Someone worth the breath.", "There you are. I'd begun to think you'd found better company."] },
      cruel:     { cold: ["Look what crawled over.", "Still breathing, {you}? Pity."], plain: ["{you}. Come to be entertaining?", "Oh good, a face I haven't tired of yet."], warm: ["There you are. I've had nobody worth being unkind with all day.", "{you}! Come and be horrible about everyone with me."] },
      kind:      { cold: ["Oh. Hello, {you}.", "I'd rather not, today, if it's the same to you."], plain: ["Hello, {you}. Have you eaten?", "Oh, hello! Are you keeping warm?"], warm: ["«pm»{you}! I've been looking out for you all morning.", "{you}! I've been looking out for you.", "There you are. I was getting worried."] },
      cunning:   { cold: ["{you}. What are you selling?", "I know what you want. The answer's no."], plain: ["{you}. What have you heard?", "Ah. And what does {you} want today?"], warm: ["{you}. Good. I've three things to tell you and two of them are true.", "Just who I wanted. Stand closer, this isn't for the cloister."] },
      cheerful:  { cold: ["Oh. It's you. Well, the day can't all be good.", "{you}. I'm trying to be in a good mood. Don't."], plain: ["{you}! Come and walk with me a bit.", "{you}! I was hoping someone would come by."], warm: ["«!dawn»{you}! Best thing I've seen since breakfast, and breakfast was grey.", "There you are! Come on, come on, I've news and none of it matters."] },
      timid:     { cold: ["I— I haven't done anything.", "Please. I was just standing here."], plain: ["Oh! {you}. You startled me.", "H-hello, {you}."], warm: ["Oh, it's you. Good. I can breathe.", "{you}. Thank the gods. Will you stand here a while?"] },
      ambitious: { cold: ["{you}. I haven't time for you.", "If you've come to waste my time, don't."], plain: ["«d3»{you}. Seen the board?", "Quick, then. What is it?"], warm: ["{you}. Good. I want your eye on something.", "«d3»There you are. I've been thinking about the two of us and the board."] },
      pious:     { cold: ["The gods see what you do, {you}.", "«!dawn»I prayed for patience this morning. Don't try it."], plain: ["Gods keep you, {you}.", "«d2 !dawn»{you}. Were you at chapel? I didn't see you."], warm: ["«!dawn»Gods keep you, {you}. I asked them to, this morning.", "{you}. I lit a candle for you at chapel. I hope you don't mind."] },
      reckless:  { cold: ["{you}. Here for a fight? Say yes.", "Oh, it's you. Bored already."], plain: ["{you}! Do something stupid with me.", "There you are. Dare you to something. I'll think of what."], warm: ["{you}! Good, I was about to do something I'd regret alone.", "There you are! I've an idea. You'll hate it. Come on."] },
      bookish:   { cold: ["I'm reading.", "{you}. I've lost my place now."], plain: ["Hm? Oh. {you}. One moment— no, go on.", "{you}. Did you know this place has burned down twice?"], warm: ["{you}! I found something in the stacks. You have to hear it.", "Oh good, it's you. I've been saving a fact."] },
      charming:  { cold: ["{you}. How brave of you to come over.", "Oh, {you}. And the day was going so nicely."], plain: ["{you}. You look almost rested. Who is she? Or he?", "Well, hello. Come and stand where I can see you."], warm: ["{you}, darling. I've been starved for decent company.", "There you are. Everyone else here is furniture."] },
      brooding:  { cold: ["What.", "Leave me to it, {you}."], plain: ["{you}. Still here, then.", "Hm. You."], warm: ["{you}. Stay a bit. I think too much when I'm on my own.", "You came. Good. I've not spoken to anyone all day."] },
      honest:    { cold: ["I don't like you, {you}. I'd rather say so than smile.", "Say what you came to say."], plain: ["{you}. Well met.", "Hello, {you}. No games today, I hope."], warm: ["{you}. I'm glad to see you, and I mean it.", "There you are. One honest face in the whole place."] },
      watchful:  { cold: ["I saw you coming from the far door.", "{you}. Third time you've passed me today."], plain: ["{you}. You've changed your boots.", "I thought that was your step."], warm: ["{you}. I kept the corner for us. Nobody can come up behind it.", "Good. Stand here. You can see both doors."] },
    },
    helloMore: {
      hate: ["«d2»I'd hoped you'd choked at supper.", "Do I look like I want your company?", "Whatever it is, the answer is no."],
      cold: ["Well?", "You want something. What?", "Don't stand so close."],
      plain: ["{you}. Surviving?", "Oh. Hello.", "What is it this time?", "Has the bell gone? No? Then I've a moment."],
      warm: ["{you}! I was just thinking of you.", "Good timing, for once.", "Come here, come here.", "You look like you need to talk. Sit down."],
      close: ["At last. Someone I don't have to lie to.", "There you are, {you}. The day's been long without you.", "Stay by me today. I've a bad feeling and you're good luck.", "I'd know your walk anywhere."],
    },

    // ----- your cousins: each has a place in the family -----
    kin: {
      heir: {
        meet: ["«-d2»So. The last of us arrives. {full}; you'll have heard the name at home, usually followed by ‘the promising one’. Only one of us goes back heir, {you}. I intend it to be me, and I'd rather you heard that from my own mouth.", "«d2»So. We finally speak. {full}; you'll have heard the name at home, usually followed by ‘the promising one’. Only one of us goes back heir, {you}. I intend it to be me, and I'd rather you heard that from my own mouth."],
        cold: ["{you}. Still in the running, are we?", "Don't embarrass the name today. That's all I ask of you.", "«d3»Grandmother's last letter asked where I stood on the board. She didn't mention you."],
        plain: ["«held»{you}. I saw your marks. Mine were better.", "Walk tall, at least. They judge the whole house by its worst.", "There's only one seat at the head of the table, {you}. Don't forget it."],
        warm: ["{you}. If it can't be me, and it will be me, I'd want it to be you.", "«d4»You've done the name credit this week. I said so in my letter home.", "You've done the name no harm so far. I'll say so when I write home.", "Come here. We're still family, whatever happens at the end of the year."],
        small: ["«d3»Father says winning isn't enough, people have to see you do it. So I stand at the front in every lesson.", "Father says winning isn't enough, people have to see you do it. Remember that when the lessons start.", "«poor»They've mortgaged the east fields to keep five of us here. Think on that when you skip a lesson.", "«!poor»Father has called in every favour he's owed to keep five of us here. Think on that when you skip a lesson.", "«poor»When I'm heir I'll buy the horses back. All of them. You may ride the grey.", "Uncle writes that the roof at home is leaking into the long gallery. The portraits have been moved. All but grandfather, who's nailed up."],
        bye: ["Don't shame us, {you}.", "Go on. And stand up straight."],
      },
      ally: {
        meet: "There you are! The fifth of us. I'm {full}; we met once at a funeral, you were sick on a hound. Listen: the other houses want us at each other's throats. Let's not oblige them, {you}.",
        cold: ["{you}. We're meant to be on the same side. Remember?", "«d2»I defended you at table yesterday. I'm starting to wonder why.", "I've been defending you to the others. I'm starting to wonder why.", "Whatever you're doing, {you}, the rest of us pay for it."],
        plain: ["{you}. Any trouble today? Tell me first, not the proctors.", "Five of us came and I want five of us to go home. Help me with that.", "Have you seen the others? I try to count us at every bell."],
        warm: ["«preSup»{you}! Good. Sit with the family tonight; I've saved the end of the bench.", "«!preSup»{you}! Good. Sit with the family at breakfast; I'll save the end of the bench.", "If anyone lays a hand on you, {you}, they've laid it on all of us. I've said so, loudly.", "«d3»I had a letter from home. I'll read you the kind parts."],
        small: ["«d3»Aunt sent a cheese. It arrived as a smell. I'm sharing it anyway; come by.", "I've been writing down everyone who's wronged a Halloran. I'll send the list home when the year's over.", "Do you remember the orchard at home? Forty-one trees. I count them when I can't sleep.", "The {H:morrow}s hunt as a pack. We could learn from that, {you}, the five of us."],
        bye: ["Stay where I can find you, {you}.", "Mind yourself. That's a family order."],
      },
      elder: {
        meet: "Ah, the baby. {full}. I'm the eldest of us here, which means when you make a fool of yourself they send the note to me. Try not to, {you}.",
        cold: ["{you}. What have you done now?", "I had another note about you. I've stopped reading them.", "Don't talk. Just tell me how bad it is."],
        plain: ["{you}. You've mud on your hem. Fix it before a master sees.", "Eat something. You look like a famine.", "«held»Well? Lessons attended? Enemies made? In that order.", "Well? Enemies made yet? Friends? In that order."],
        warm: ["{you}. Come here, let me look at you. Still in one piece. Good.", "I told your father I'd see you through the year. I mean to.", "You've grown into this place faster than I have. Don't tell the others I said."],
        small: ["I'm barely older than you. It doesn't feel that way, here.", "Your father wrote to me, you know, not to you. He wants me to tell him how you're getting on.", "I've buried one cousin already, the year of the fever. I'm not minded to bury another.", "The trick with the proctors is to be boring. Same route, same time, every day, and they stop looking at you."],
        bye: ["Go on. And wear a scarf.", "Don't make me write home, {you}."],
      },
      stray: {
        meet: "Oh, another one. {full}. Don't look to me for family feeling, {you}; I left mine at the gate with my luggage. The house can rot. I'm here for myself.",
        cold: ["{you}. Go and be a Halloran somewhere else.", "If this is family business, I'm an orphan today.", "I'd disown the lot of you if there were anything to be cut off from."],
        plain: ["{you}. Still carrying the family on your back? It doesn't thank you.", "What does the house want now?", "You know they'd sell either of us for a good harvest."],
        warm: ["{you}. You're the only one of them I'd pull out of a fire.", "Don't tell the others, but I'm glad it's you they sent.", "Come on. Let's go and be a disgrace to the name together."],
        small: ["They called me the spare's spare at home. At least nobody here has thought of that one.", "I've been thinking of taking another name when this is done. My mother's, maybe.", "Grandmother has a book of all our faults. Mine runs to a second volume.", "«poor»You know why we're poor? Pride. Three generations of refusing to sell anything but horses.", "«!poor»You know what holds this family together? Spite. Three generations of it."],
        bye: ["Off you trot, {you}. Give the family my worst.", "Don't die. It'd please them too much."],
      },
    },

    // ----- where you are, and when -----
    context: {
      curfewOut: {
        cold: ["What are you doing out? No. Don't tell me. I never saw you.", "If the lantern finds us, {you}, I'll say you dragged me here.", "Out after the bell. So that's one thing I know about you now."],
        plain: ["You shouldn't be out. Neither should I. Let's both be quick.", "Keep your voice down. The proctor's lantern went round not five minutes ago.", "Funny who you meet after the last bell. I won't ask if you won't."],
        warm: ["You too? Gods, my heart. I thought you were a proctor.", "Couldn't sleep either? Stay close; two of us can watch both ways.", "Out after curfew, the pair of us. If we hang, we hang together."],
      },
      curfewDorm: ["It's past the bell. They count the beds, you know.", "Keep it low. The whole corridor's pretending to sleep.", "You should be behind your door. So should I. Go on, quickly."],
      wet: ["Must we do this in the rain?", "I'm soaked to the shift. Talk fast.", "Stand under the arch, at least. You're dripping on me.", "The rain keeps the proctors in. That's the one good thing about it."],
      snow: ["My fingers have gone. Say what you want before the rest follows.", "«snow1»First snow and they still won't light the dorm fires.", "Snow, and they still won't light the dorm fires.", "Even the Unseeing's got a white hat on. Look."],
      fog: ["Can't see the far cloister. Anyone could be standing there.", "I like the fog. Nobody can tell who's talking to whom.", "«morn»Keep close. People go missing on mornings like this.", "«!morn»Keep close. People go missing in weather like this."],
      library: ["Keep your voice down. The Archivist hears everything.", "Whisper. I've been thrown out of here once already.", "Not so loud. He's only two shelves away."],
      hallMeal: ["«!dawn»Is that meant to be mutton?", "«dawn»Is that meant to be porridge?", "Sit, if you're sitting. People are looking.", "Don't eat the grey. I mean it.", "Mind what you say at table. Every bench has ears."],
      hall: ["It echoes in here. They can hear you at the far end.", "«few»I don't like this hall when it's empty. It's too big.", "Everyone in here is listening to everyone else. Have you noticed?"],
      school: ["«!lesson»Not in here. The masters come back early sometimes.", "«lesson»Not in here. The master's got eyes in the back of his head.", "I'm trying to finish this before the bell. Go on, though."],
      dorm: ["Not in the corridor. The walls are paper.", "If you're here to borrow something, I've nothing left to lend."],
      dawn: ["Too early for talk. Go on, though.", "Have they rung breakfast? I didn't sleep.", "Look at that sky. Like a bruise."],
      night: ["It's late. Be quick, before the bell.", "«out»The lamps are down. I don't like the quad after dark.", "«!out»It's gone quiet. I don't like this place after dark."],
      death: ["You've heard about {ofirst}? Everyone has by now.", "They carried {ofirst} out under a sheet. I saw the hand.", "Nobody's said {ofirst}'s name all day. Have you noticed?", "I keep looking at {ofirst}'s place on the bench."],
      watched: ["«out»Not so loud. There's a mask at the end of the cloister.", "«!out»Not so loud. There's a mask by the door.", "Smile. We're being looked at."],
      alone: ["Nobody about. Say what you like.", "We've the place to ourselves, for once."],
    },

    // ----- what YOU say -----
    you: {
      flatter: {
        any: ["«amWith»“You handled the master better than anyone this morning. Everyone noticed.”", "“If I had to bet on one heir in this year, it would be you.”", "«!kin»“Your house is lucky. I mean that.”", "«kin»“The family's lucky to have you. I mean that.”",
          "“I've been watching how you carry yourself. Half the year is trying to copy it.”", "“When you walk in, people stop talking. Have you noticed?”", "“You're the only one here I'd follow into a dark room.”",
          "“They'll be telling first-years about you in ten years.”", "“You're too good for this place. I mean it.”", "“Whatever they sent you here to learn, I think you knew it already.”",
          "“You make it look easy. I know it isn't.”", "“I asked three people who they'd least like to cross. Two of them said you.”", "«!kin»“If House {house} has any sense, they've already chosen.”", "«kin»“If the family has any sense, they've already chosen. Not me: you.”"],
        trait: {
          proud: ["«!kin pme»“Your house held its ground when mine was selling horses. It shows in you.”", "«!kin !pme»“Your house has held its ground for three hundred years. It shows in you.”", "«kin»“You carry the name better than the rest of us put together.”", "“You've never once looked down in this place. I don't know how you do it.”"],
          cruel: ["“People are afraid of you. Don't pretend you don't enjoy it; you've earned it.”", "“You've the sharpest tongue in the year. I'm glad it's not pointed at me.”"],
          kind: ["“You're the only person here who asks how anyone is and waits for the answer.”", "“Half the first-years would have gone home in a box without you.”"],
          cunning: ["“You're three moves ahead of the rest of us. I can't keep up.”", "“Nobody here plays this place as well as you. I'm taking notes.”"],
          cheerful: ["“I like hearing you laugh. Nobody else here does it.”", "“I don't know how you're still smiling. It's the bravest thing I've seen here.”"],
          timid: ["“It takes more nerve to be frightened and still turn up. You keep turning up.”", "“You notice things the loud ones miss.”"],
          ambitious: ["“You'll be heir. I'd put coin on it, if I had coin.”", "“Nobody works like you do. The board will show it by midwinter.”"],
          pious: ["“If the gods favour anyone here, it's you. They'd be fools not to.”", "“You're the only one whose prayers I'd trust to be heard.”"],
          reckless: ["“You'd go up the bell-tower ledge on a dare. I couldn't even watch.”", "“You're the only one here having any fun. The rest of us are too scared.”"],
          bookish: ["“You've read more than the masters. I think they know it.”", "“When you explain a thing, I understand it. The masters have tried and failed.”"],
          charming: ["“You could talk the mask off a proctor.”", "“The whole hall goes quiet when you speak.”"],
          brooding: ["“You see this place for what it is. Everyone else is pretending.”", "“You think more than the rest of the year put together.”"],
          honest: ["“You're the one person here whose word I'd take without a witness.”", "“You've never lied to me. Nobody else here can say that.”"],
          watchful: ["“Nothing gets past you. I feel safer with you about.”", "“You knew about the bell before anyone did.”"],
        },
        skill: {
          blade: ["«heldWk:blade»“I watched you at the drill. The Master-at-Arms stopped correcting you a week ago.”", "«held:blade»“I watched you at the drill. The Master-at-Arms hardly had to correct you.”", "“You've the best wrist in the year. I'd not want to meet it in the ring.”"],
          lore: ["«held:lore»“You answered Orrin before he'd finished asking. He didn't like it.”", "“You know the Histories better than the men who wrote them.”"],
          guile: ["«held:guile»“Sallow gave you the hard cipher and you had it before the candle moved.”", "“You see the trick in everything. I'd hate to play cards with you.”"],
          grace: ["«held2:grace»“The Dancing Master used you as the example. Again.”", "«held:grace !held2:grace»“The Dancing Master used you as the example. I'd have died.”", "“You bow better than the Dancing Master does.”"],
          nerve: ["«held:nerve»“You stood the whole Vigil without moving. I gave up after an hour.”", "“Nothing rattles you. I'd give a year's allowance for half your nerve.”"],
        },
        board: ["“{rank} on the board, and you hardly look as if you're trying.”", "“I saw the board. {rank}. Nobody's surprised but you.”"],
        place: { library: ["“You look right, here among the books. Like you own them.”"], hall: ["«meal»“Half this hall is watching you and pretending to eat.”", "«!meal»“Half this hall is watching you and pretending not to.”"], quad: ["“You stand in this quad like it was built round you.”"], night: ["“Even by lamplight you look like you know exactly what you're doing.”"] },
      },
      mock: {
        any: ["«!kin»“Did your house pay extra for that face, or was it a gift?”", "«kin»“Did the family pay extra for that face, or was it a gift?”", "“Careful. If you think any harder, the proctors will smell smoke.”", "“I've met cleverer horses. Kinder ones too.”",
          "“They sent you to represent the house? Was the dog busy?”", "“I'd insult your wits, but I see you've come unarmed.”", "“You've the look of someone who's just remembered their own name.”",
          "“Do you practise that expression, or is it how the face fell?”", "«!kin»“I hear your family motto is ‘Sorry about {first}’.”", "“You walk like a man carrying his own coffin.”",
          "«!kin»“House {house} must be so proud. Or so I assume; none of them will say.”", "«kin»“The family must be so proud of you. Or so I assume; nobody at home will say.”", "“Don't frown. You'll confuse the two thoughts you've got.”", "“Every year needs someone to come last. You've spared the rest of us.”"],
        trait: {
          proud: ["“All that pride, and all you've got is your grandfather's name.”", "“Chin any higher and you'll drown when it rains.”"],
          cruel: ["“You pull wings off flies because the flies are the only ones who can't leave.”", "“Everyone's afraid of you and nobody likes you. Not one person.”"],
          kind: ["“You're kind because you've nothing else to offer.”", "“Go on, forgive me. You forgive everyone. It's why they use you.”"],
          cunning: ["“Everyone can see you scheming. It's like watching a child hide behind a curtain.”", "“You're not half as clever as you think. Ask anyone.”"],
          cheerful: ["“Do you ever stop grinning? People are dying.”", "“Laugh while you can. It's the only thing you're first at.”"],
          timid: ["“Boo.”", "“Do you apologise to the furniture when you bump into it? I think you do.”"],
          ambitious: ["“All that climbing, and you're still looking up at everyone.”", "“You'd sell your own mother for a place on the board. And get a poor price.”"],
          pious: ["“Pray harder. The gods haven't noticed you either.”", "“All those candles and you're still in the dark.”"],
          reckless: ["“You're too stupid to be frightened. That isn't brave.”", "“One day you'll jump and nobody will bother to look down.”"],
          bookish: ["“You've read every book in the library and learned nothing a person could use.”", "“Hide behind the page. It's the best-looking thing about you.”"],
          charming: ["“Does that smile work on anyone who's met you twice?”", "“You're so charming. It must be exhausting, having nothing else.”"],
          brooding: ["“Yes, yes, we're all doomed. Some of us manage it without sighing.”", "“Do you stare into the dark, or does it just avoid your eye?”"],
          honest: ["“You tell the truth because you've not the wit to lie. It isn't a virtue.”", "“Honest {first}. They'll carve it on a very small stone.”"],
          watchful: ["“You stand about watching all day. So does a scarecrow.”", "“Peer at me again and I'll charge you for the view.”"],
        },
        skill: {
          blade: ["“I've seen you hold a sword. The sword looked embarrassed.”", "“The practice dummies have started to look smug when you walk past.”"],
          lore: ["«held:lore»“You got the founding date wrong. It's carved over the door.”", "«held2:lore»“Orrin sighs before he calls on you. Had you noticed?”", "“You think the Histories are something that happened to other people.”"],
          guile: ["“You couldn't keep a secret from a locked door.”", "«held:guile»“Sallow's ciphers aren't hard. A child could do them. Find a child.”"],
          grace: ["“You bow like a gate falling over.”", "«held:grace»“The Dancing Master winces when you stand up. I've seen him.”"],
          nerve: ["«held2:nerve»“You flinched at the Vigil, twice, and everyone saw.”", "«held:nerve !held2:nerve»“You flinched at the Vigil, and everyone saw.”", "“You jump at your own shadow, and your shadow's ashamed of you.”"],
        },
        board: ["“{rank} on the board. I didn't know the chalk went down that far.”", "“I looked for your name on the board. Then I looked lower.”"],
      },
      threaten: {
        any: ["You step in close so nobody else can hear. “Cross me and nobody will ever find out what happened to you.”", "“Walls are thin here. Stairs are steep. Remember that.”", "You don't say anything at all. You just smile, and keep smiling.",
          "“People fall in this place. Down stairs, into the well. Be careful.”", "“I know which bed is yours. I know which way the door opens.”", "You take hold of {his} sleeve, gently, and don't let go. “We understand each other. Say that we do.”",
          "“A lot of us won't finish the year. You could be the first.”", "“My father gave me a knife at the gate. I've been wondering who it's for.”", "“You'll keep out of my way. Or you'll be carried out of it.”",
          "“I've been patient with you. That's finished now.”"],
        alone: ["You look left, then right, slowly, so {he} sees you do it. “Nobody about. Think on that.”", "“Listen. There's nobody near enough to hear you.”", "“If you shouted now, {first}, who do you think would come?”"],
        curfew: ["“We're both out after the bell. Only one of us needs to be found in the morning.”", "“Nobody knows you're out here, {first}. You saw to that yourself.”"],
        company: ["You say it softly, smiling, so the others see only the smile. “When they've gone, it'll just be you and me.”", "“Your friends can't walk you everywhere.”"],
        trait: {
          timid: ["You take one step toward {him}. “Shh. You know what I could do to you.”"],
          proud: ["«!kin»“Your name won't stop a blade, whatever your house told you.”", "«kin»“Our name won't stop a blade, cousin. Whatever they told you at home.”"],
          cruel: ["“You like frightening people. I'm not people. Try it on me and see what's left of you.”"],
          pious: ["“Pray, if you like. I'll wait. Then we'll see which of us the gods are watching.”"],
          cunning: ["“You're clever enough to know I'm not bluffing.”"],
          reckless: ["“You're not afraid of dying. Fine. I can hurt you without killing you.”"],
          ambitious: ["“You want to be heir? Heirs need to be alive at the end of the year. Keep that in view.”"],
        },
      },
      flirt: {
        any: ["“You know you're the only interesting thing in this whole cursed place?”", "«preSup»You hold {his} eye longer than is polite. “Sit with me at supper.”", "«!preSup»You hold {his} eye longer than is polite. “Sit with me at breakfast.”", "“If I'm going to die this year, I'd like it to be after you've smiled at me properly.”",
          "“I keep finding reasons to walk past wherever you are. I've run out of reasons.”", "“Say my name again. Slowly. I liked how it sounded.”", "You straighten {his} collar, which didn't need it. “There. Perfect.”",
          "“They told me to make alliances here. I'd rather make a fool of myself over you.”", "“I had a speech. Then you looked at me and it's gone.”", "“Tell me something nobody here knows about you. I'll trade you one.”",
          "«preSup»“Where are you sitting tonight? I'd like to sit there too.”", "«!preSup»“Where do you sit at breakfast? I'd like to sit there too.”"],
        night: ["“The lamps are low, nobody's about, and you look like that. It's not fair.”", "“Walk with me a little. I don't like the dark on my own.”"],
        wet: ["You push a wet strand of hair off {his} forehead. “You're drenched. It suits you.”"],
        library: ["You lean in, as if there were something on the shelf behind {him}. “What are you hiding from in here? Tell me all of it.”"],
        hall: ["«meal»You pass {him} the bread before {he} asks. “You always take the bread first. I've noticed.”", "«!meal»“Every time I look down the hall, you're already looking. Or I hope you are.”"],
        chapelish: ["“I lit a candle this morning. I won't say what for. You can guess.”"],
        trait: {
          proud: ["“You look at everyone like they're beneath you. Look at me like that again.”"],
          kind: ["“You're good to everyone. I'd like you to be something more than good to me.”"],
          bookish: ["“Read to me. I don't mind what. I want to watch you turn pages.”"],
          cheerful: ["“I'd do very stupid things to hear you laugh like that at something I said.”"],
          brooding: ["“Whatever you're thinking about when you go quiet, I'd like it to be me, sometimes.”"],
          reckless: ["“Dare me to kiss you. Go on. You dare everyone to everything.”"],
          charming: ["“You flirt with the whole year. I want to know what you say when you mean it.”"],
          timid: ["“You don't have to say anything. Just don't walk away.”"],
          cruel: ["“You're dreadful to everyone. I find I want to be the exception.”"],
        },
      },
    },

    // ----- how THEY take it (added to GW.lines.take) -----
    take: {
      flatter: {
        good: ["Do you mean that? You do. Hm.", "Say it louder. The {H:morrow}s are listening.", "I'll remember you said so, {you}.", "Well. That's the nicest thing anyone's said to me since the gate.", "You've a good eye. I've always thought so.", "Careful. I could get used to you."],
        ok: ["If you say so.", "Kind of you. I think.", "Hm. And what's it going to cost me?", "I've heard worse.", "You say that to everyone. Still."],
        bad: ["And what do you want for it?", "Try it on someone who was born yesterday.", "Oh, stop. It's embarrassing for both of us.", "I can hear the hook in that, {you}.", "«!kin d8»That's the speech you gave {house}'s other heir last week. Word for word."],
        apt: ["…How did you know that mattered to me?", "You've been paying attention. Nobody else here does.", "That's— yes. I didn't think anyone had noticed."],
      },
      confide: {
        good: ["I didn't know. Thank you for trusting me with it.", "Then here's mine, so we're even: I cry in the linen press. Most nights.", "You could have told anyone that. I'm glad it was me.", "It goes no further. On my house."],
        ok: ["Oh. Well. I won't repeat it.", "«preSup»That's a heavy thing to hand someone before supper.", "«!preSup»That's a heavy thing to hand someone at this hour.", "I see. I'm not sure what you want me to do with that."],
        bad: ["Now that is worth knowing.", "Thank you, {you}. You've no idea how useful you've just been.", "You shouldn't have told me that. But I'm glad you did."],
      },
      gift: {
        good: ["Nobody's given me anything since I came through the gate.", "Oh! Is it— it is. Thank you, {you}.", "I'll keep it under my pillow, where the proctors don't look."],
        ok: ["Oh. Thank you.", "You didn't need to. But all right.", "I'll find a use for it."],
        bad: ["What's wrong with it?", "I don't want your leavings, {you}.", "A bribe. And not a good one."],
      },
      mock: {
        laugh: ["Ha! Who taught you that one?", "Vicious. Sit down, do another.", "I'll steal that. I'll say I thought of it."],
        hurt: ["That's… not fair.", "I thought you were different.", "Go away, {you}. Please.", "Everyone was listening. You knew they were.", "I'll remember that."],
        fury: ["One more word. One.", "I've put people in the infirmary for less.", "You've made an enemy, {you}.", "Laugh. Go on. See how long.", "I'll have that out of your hide in the ring."],
        apt: ["Who told you that? Who've you been talking to?", "…That's a low thing to use."],
      },
      threaten: {
        cowed: ["Don't. Please. I'll keep out of your way.", "All right, {you}. All right. You've made your point.", "I never said a word against you. I swear it.", "…Yes. I understand."],
        defy: ["Is that meant to frighten me?", "You? Don't make me laugh.", "Try it, {you}. Please. I'm begging you to try it.", "I'll tell the proctors you said that. Word for word."],
      },
    },

    // ----- small talk -----
    small: {
      curfew: ["I heard the proctor's keys a minute ago. He's on the far side now, I think.", "Do you ever wonder who else is out? I counted three shadows that weren't ours.", "They say whoever's caught out three times is sent home in the cart. I don't know anyone it's happened to."],
      wet: ["All this rain and the dorm smells like a wet dog's grave.", "The gutters spit straight down the chapel steps. Somebody will break a neck."],
      snow: ["They don't clear the snow off the Tally Stone. You can't read who's ahead. I rather like it.", "Someone built a snow proctor by the well. Mask and all. It was gone by the bell."],
      fog: ["In fog like this you could stand a yard from a murder and never know.", "I walked into the statue. It didn't apologise either."],
      library: ["There's a shelf here with no titles on the spines. I've not dared open one.", "The Archivist has a ledger of who borrows what. I'd give a lot to read it."],
      hallMeal: ["The cook's been here forty years. Thinks we're all the same child.", "They water the ale, and I think they water the water."],
      death: ["Do you think {ofirst} knew? At the end? I keep wondering if you'd know.", "They've stripped {ofirst}'s bed already. Nobody will sleep in it."],
      board: ["Have you looked at the board today? {leader} is top again. I'd like to know how.", "I dropped {n} places on the board and I've no idea why. Someone's telling tales.", "Have you looked at the board today? {leader} is top. I'd like to know how."],
    },
    reply: {
      courteous: ["“I hadn't heard that. Thank you for telling me.”", "“How interesting. Do go on.”", "“You're well informed. I'm grateful for it.”", "“I'd not have known that without you.”"],
      charming: ["“You tell it better than anyone. Go on.”", "“Ha! Say that again, I want to remember it.”", "“Go on. I like hearing you talk.”", "“I could listen to you all day.”"],
      blunt: ["“That's this place for you.”", "“Sounds about right.”", "“I'd not be surprised.”", "“Nothing here surprises me now.”"],
      cold: ["“Is that so.”", "“And?”", "“Why are you telling me?”", "“Hm.”"],
    },
    bye: {
      curfew: ["Go. Before the lantern comes round again.", "You go first. Count thirty, then I'll follow.", "We never spoke. Good night, {you}."],
      wet: ["Go and get dry.", "Go on in. You're turning blue."],
      warm: ["Come and find me later.", "Don't be a stranger, {you}.", "Mind how you go. I mean it."],
      cold: ["Finally.", "Don't hurry back.", "Go on. Go."],
      plain: ["Until the bell, then.", "See you at table.", "Right. Off you go."],
    },

    // ----- company: what the others standing there put in -----
    chime: {
      friendly: ["Oh, {you}! Don't mind me, I was only saying the same.", "{you}. Pull up a wall and lean.", "We were just talking about you. Nicely, mostly."],
      plain: ["Don't stop on my account.", "Mm. {you}.", "I'll pretend I'm not listening."],
      hostile: ["Oh, this one.", "Must we?", "I was just leaving. I've changed my mind; I'll watch."],
      stranger: ["Who's this? Oh, the fifth Halloran.", "Is this the new one?"],
    },
    audience: {
      flatterGood: ["Listen to it. I'll be sick.", "Nobody ever says that about me.", "It's true, though. I'll give you that."],
      flatterBad: ["Ha. Smooth.", "Did you hear that? Shameless.", "Butter wouldn't melt."],
      mockLaugh: ["Ha! Oh, that's cruel.", "{you} has you there.", "I'm writing that down."],
      mockAngry: ["That was uncalled for, {you}.", "Say that to me and see what happens.", "Leave {ofirst} alone."],
      threatScared: ["I— I didn't hear anything. I wasn't listening.", "Gods. {you}.", "I should go."],
      threatAngry: ["Touch {ofirst} and you answer to both of us.", "We all heard that, {you}. All of us."],
      flirt: ["Oh, spare us.", "Should I leave? I feel I should leave.", "Well, well, well."],
      confide: ["I'll pretend I didn't hear that.", "Should you be saying that in front of me?"],
      story: {
        good: ["Ha! No. You didn't.", "Tell the bit about the mask again.", "That's the best thing I've heard since I got here."],
        bad: ["…Was that the end?", "I don't see what's funny.", "Hm."],
      },
    },
    // while you read in the library
    study: {
      overhear: {
        friend: "Two voices on the far side of the stack, low and easy: {a} and {b}, sharing a book and arguing over whose turn it is to hold it. They're friends.",
        rival: "A hissed argument behind the stack. {a} and {b}. One of them says, “Say that outside,” and a chair goes back hard. There's bad blood there.",
        sweetheart: "A whisper behind the last stack, and a laugh cut short. Through the gap between the books you see {a}'s hand in {b}'s. Neither of them sees you.",
      },
      overhearOut: {
        friend: "Two voices just out of sight, low and easy: {a} and {b}, arguing over nothing and enjoying it. They're friends.",
        rival: "A hissed argument just out of sight. {a} and {b}. One of them says, “Not here,” and someone stalks off. There's bad blood there.",
        sweetheart: "A whisper just out of sight, and a laugh cut short. You catch {a}'s hand in {b}'s before they step apart. Neither of them sees you.",
      },
      proctor: ["A mask stops at your shoulder and reads a paragraph with you. The proctor makes a mark in a small book and walks on.", "A proctor comes down the aisle with a lantern, looks at your page, and nods once."],
      proctorBlood: ["A mask stops at your shoulder. It looks at the page, then for some time at your sleeve. It walks on without writing anything."],
      margin: ["Someone has written all down the margin in brown ink, years ago: a quicker way through the whole chapter. You copy it out.", "A slip of paper falls out of the binding: last year's answers to Mistress Sallow's first three ciphers, in a neat hand.", "Under the chapter heading somebody has written a list of dates, and beside each one, a corrected date. The corrections are right."],
      note: ["«preSup»{first} walks past your desk without stopping and leaves a folded paper on your page: “Supper. Our table. Don't be late.”", "«!preSup»{first} walks past your desk without stopping and leaves a folded paper on your page: “Breakfast. Our table. Don't be late.”", "A folded paper lands on your book. {first}'s hand: “You've had that same page open for ten minutes. Go to bed earlier.”"],
      sweep: "A hand comes across the desk and sends your books to the floor. The noise carries the length of the library. {first} is standing over you.",
      sweepSay: ["Clumsy of me, {you}.", "Oh. Were you reading those?"],
      sweepWin: "You get up slowly and stand very close to {first}. {first} steps back first, and goes.",
      sweepLose: "You're on your feet and saying something loud when the Archivist arrives. {first} is already gone, and you get the blame.",
    },
    // when they come over to you with nothing much: a word, a piece of news, a small thing they want
    come: {
      chat: ["{you}. Have you a minute? I've had nobody to talk to all day.", "There you are. Walk with me as far as the arch.", "«am»{you}! I wanted to ask how you got on this morning.", "I saw you from across the quad and thought I'd come over.", "Are you busy? You don't look busy."],
      news: ["{you}, have you heard?", "You'll want to know this before the others tell it wrong.", "{you}. Listen to this.", "Did nobody tell you? Come here."],
      noNews: ["Nothing's happened all day. I came over in case you knew something.", "I've no news. I was hoping you had."],
      envy: ["{rank} on the board, {you}. Don't get used to the view.", "I saw the board. {rank}. Who are you paying?", "{rank}. Well done. I mean to have that place off you before long."],
      envyModest: "“Luck, mostly. You'll pass me soon enough.”",
      envyGloat: "“Get used to looking up.”",
      envyTake: { modest: ["Hm. Perhaps I will.", "At least you know it."], gloat: ["We'll see, {you}.", "I'll remember you said that."] },
      requests: {
        notes: { ask: ["«held»{you}, lend me your notes from the last lesson? I couldn't read my own.", "«held:lore»Can I see what you wrote down for Orrin? I lost the thread halfway."], yes: "“Here. Bring them back.”", thanks: ["«preSup»You've saved me. I'll have them back to you by supper.", "«!preSup»You've saved me. I'll have them back to you at breakfast.", "Thank you. I owe you one."] },
        food: { ask: ["{you}, have you anything to eat? I missed the bell and they'd cleared the tables.", "«d2»You haven't a cake about you? I've had nothing since yesterday.", "«-d2»You haven't a cake about you? I've had nothing since the road."], yes: "You give {him} a honey cake.", thanks: ["Oh, thank the gods. Thank you.", "«preSup»I'll pay you back at supper. Two for one.", "«!preSup»I'll pay you back at breakfast. Two for one."] },
        watch: { ask: ["{you}. Stand at the arch for ten minutes and cough if you see a mask. Don't ask why.", "Do something for me? Wait by the door and tell me if a proctor comes this way."], yes: "“Ten minutes. Be quick.”", thanks: ["Done. Nobody came? Good. Thank you, {you}.", "That's all I needed. I won't forget it."], caught: "A proctor does come, and finds you loitering at the arch with no good reason for it." },
        side: { ask: ["{you}, {o} is telling people I cheated at dice. Say you believe me, where {o:he} can hear it.", "{o} says I took {their} pen. Tell {them} I'd never. {o:He}'ll listen to you."], yes: "“I'll tell them.”", thanks: ["Thank you. Nobody else would.", "Good. {o} will believe it from you."] },
        no: "“I can't. Not today.”",
        refused: ["Oh. All right.", "No? Fine. I'll ask someone else.", "I'd have done it for you."],
      },
    },
    // sending someone away
    shoo: {
      ask: ["“Would you give me the place to myself for a while? I'll explain another time.”", "“Do me a kindness and go somewhere else for an hour?”"],
      askYes: ["“Mysterious. All right. You owe me the story.”", "“Say no more. I was going anyway.”", "“Fine. Don't do anything I'd have to lie about.”"],
      tell: ["“Find somewhere else to be.”", "“Go. Now. Don't make me say it twice.”", "“You're not wanted here. Clear off.”"],
      goes: ["…Fine. I'm going.", "I'll remember this.", "Gods, all right. You only had to ask. You didn't ask."],
      stays: ["Make me.", "I was here first. You clear off.", "Is that meant to frighten me?"],
    },
    // the doors along the dormitory corridor
    door: {
      plantAsk: "{first}'s door. The gap under it is wide enough. When the proctors search, this is where they'll find the knife.",
      knock: "You knock.",
      night: "Locked for the night. Nobody is inside until the dawn bell: no masters, no proctors. You have your picks.",
      nightOk: "The lock turns over. You pull the door to behind you and stand in the dark, listening. Nothing.",
      nightFail: "The lock holds. Every scrape sounds like a shout out here.",
      nightSeen: "The lantern finds you kneeling at the lock.",
      inside: {
        inAsleep: ["The room is dark and smells of tallow. {first} is asleep, one arm over the blanket.", "You ease the door to behind you. {first} is a shape under the blanket, breathing slowly."],
        stillUp: "Still awake. Later, {he}'ll sleep.",
        inAwake: "The door opens on candlelight. {first} is sitting up on the bed, and turns to look at you.",
        silent: "You put your ear to the wood. Nothing at all.",
        inLover: "You ease the door shut. {first} is asleep, hair across the pillow.",
        emptyIn: "The bed is cold. {first} is out somewhere. You have the room to yourself.",
        searchDark: "You go through {first}'s things by feel, one drawer at a time, listening to the breathing.",
        bedside: ["You stand over the bed. {first} turns over in {his} sleep and you hold your breath.", "Close to, you can hear {first} breathing. You take the knife out."],
        left: "You step back out and turn the key. The corridor is empty.",
        wakes: "The breathing stops. {first} is sitting up, staring at you.",
        wakeSay: ["What are you doing in here?", "Get out. Get out of my room.", "I'll scream. I swear I'll scream."],
        wakeFriend: ["{you}? What's wrong? What are you doing here?", "Gods, you frightened me. What is it?"],
        excuse: "You say you had the wrong door: you're half asleep, the corridor all looks the same in the dark.",
        excuseOk: ["…Go to bed, {you}. Your own bed.", "The wrong door. Fine. Lock yours, then; I'll lock mine."],
        excuseBad: ["The wrong door. That was locked. Get out.", "You don't have a key to this door. Get out, and I'll decide in the morning who to tell."],
        ran: "You're out and down the corridor before {first} finds the candle. {He} knows who it was.",
        loverWake: "You sit on the edge of the bed and say {first}'s name. {He} opens {his} eyes, and smiles.",
        loverSay: ["You came. Shut the door.", "I hoped it was you."],
        // knocking softly at night, to fetch them out
        knockNone: ["You knock twice, softly. Nothing. Asleep, or pretending.", "You tap at the wood and wait. The breathing inside doesn't change."],
        knockOpen: "A bolt slides. The door opens a hand's width, and {first} looks out at you in the dark.",
        knockSay: { warm: ["{you}? What is it? Is something wrong?", "It's late. What's happened?"], plain: ["What do you want? It's past curfew.", "Do you know what time it is?"], cold: ["Go away, {you}.", "Whatever it is, it can wait for the bell."] },
        comeAsk: "You ask, quietly, if {he}'ll come out with you for a while.",
        comeYes: ["…Wait. Let me find my shoes.", "Gods help me. All right. Not long.", "If a proctor finds us, I'm blaming you."],
        comeNo: ["No. Go to bed, {you}.", "Out there, after curfew? No. Goodnight.", "Not tonight. Not with you."],
        comeHard: ["Are you mad? Go away before someone hears you.", "Knock on my door again at night and I'll tell the proctors."],
        knockSeen: "Halfway through your second knock, a lantern turns into the corridor.",
        pickWoke: "Something inside creaks. A voice, sleepy, frightened: “Who's there?” You go, fast.",
      },
      locked: "{first}'s door. Locked, and {first} is out. You have your picks.",
      lockedMake: "{first}'s door is locked. You have no picks, but you know enough Guile by now to make one.",
      lockedNoPicks: "{first}'s door is locked. You'd need {his} key, or a set of picks and the Guile to use them. Somebody here will know where picks come from.",
      makePick: "Half an hour with your cloak pin and the edge of the step. It's ugly, but it will turn a lock.",
      pickOk: "The lock gives, and you slip inside.",
      pickFail: "Ten minutes on your knees and the lock won't turn.",
      pickSnap: "The pick snaps off in your fingers. You get the broken end out of the keyhole. You'll need another.",
      pickSeen: "{w} was in the corridor the whole time, and watched you do it.",
      pickStaff: "“Up.” A proctor's hand is on your collar before you hear the step. “That is not your door.” −6 merit.",
      key: {
        ok: "Your hand is in and out of {first}'s pocket while {he}'s still talking. A room key, warm.",
        toast: "You have {first}'s key",
        toastSub: "Good for a day or two, until {he} changes the lock",
        fail: ["Your hand. Out of my pocket. Now.", "Did you think I wouldn't feel that?", "Thief. I'll remember this, {you}."],
        note: "Caught you with a hand in {his} pocket.",
      },
      picks: {
        ask: "You ask, quietly, how a person might get through a locked door.",
        give: ["Here. I've a spare set. You didn't get them from me.", "Take these. Feel for the pins, don't force them. And don't get caught with them."],
        teach: ["A cloak pin, bent twice. But you need the hands for it. Go to Guile lessons.", "Picks. I'm not lending mine to someone I barely know."],
        no: ["Why would you ask me that?", "I wouldn't know. And you shouldn't want to."],
      },
      answer: {
        stranger: ["Who is it? I don't know you. Go away.", "Whoever that is, I'm busy."],
        cold: ["Go away, {you}.", "I know your knock. The door stays shut."],
        plain: ["Not now, {you}. I'm changing.", "«preSup»I'm working. Find me at supper.", "«!preSup»I'm working. Find me in the morning.", "What? No. Later."],
        warm: ["{you}? Give me a minute, I'm half dressed. I'll find you after.", "Is that you? I'll come and find you at the next bell. Don't go far.", "{you}. I can't open it, the proctor's due round. But I'm glad you knocked."],
      },
      asleepAny: ["You put your ear to the wood. Slow breathing. {first} is asleep."],
      asleep: {
        timid: ["You put your ear to the wood. {first} is awake, and whispering a prayer over and over."],
        bookish: ["A line of candlelight under the door, and a page turning. {first} is reading past the bell."],
        brooding: ["Footsteps, four one way and four back. {first} is pacing."],
        pious: ["{first} is praying aloud, the long form, with all the names."],
        reckless: ["Snoring you can hear from the middle of the corridor."],
        cruel: ["Nothing at first. Then {first} laughs once, at something, alone in the dark."],
        cheerful: ["{first} is humming. At this hour."],
        watchful: ["You put your ear to the wood, and the breathing on the other side stops. {first} is listening too."],
      },
      empty: ["You put your ear to the wood. Nothing: no breath, no bedsprings. {first} is not in there."],
      dead: ["{first}'s room. The plate is still on the door. The bed has been stripped and the trunk sent home.", "Nobody has taken {first}'s name off the door yet."],
    },
    // they didn't come over alone: what the one at their shoulder says first
    group: {
      host: ["You'll not have met {names}.", "{you}, this is {names}.", "You don't know {names}, do you?"],
      intro: {
        plain: ["{full}.", "{first}. House {house}.", "{first}, of {house}."],
        proud: ["{full}. You'll have heard the name.", "{first}, of House {house}. The senior line."],
        timid: ["{first}. Um. {full}.", "I'm {first}. Sorry. {first} {house}."],
        cheerful: ["{first}! A {house}, for my sins.", "{first}. The good-looking {house}."],
        charming: ["{full}. The pleasure's mine, I'm sure.", "{first}. Ask anyone about me; they'll lie."],
        brooding: ["{full}.", "{first}. {house}. That's all there is."],
        bookish: ["{full}. You'll find me in the library.", "{first}. Sorry, I was reading. {house}."],
        ambitious: ["{full}. You'll see the name on the board.", "{first}, of {house}. Top five by midwinter."],
        honest: ["{full}. Pleased to know you.", "{first}, of {house}. I say what I think, so you're warned."],
        watchful: ["{first}. {house}. I've seen you about.", "{full}. I know your face."],
        kind: ["{full}. Come and stand with us.", "I'm {first}. {house}. You're welcome here."],
        cruel: ["{full}. Remember it.", "{first}. You'll learn the rest."],
        cunning: ["{first}, of {house}. And you are?", "{full}. I know who you are already."],
        pious: ["{first}, of {house}, gods keep it.", "{full}. Gods' welcome."],
        reckless: ["{full}. Good to meet you.", "{first}, of {house}. Put it there."],
      },
      turn: {
        plain: ["Yes?", "{you}.", "Go on.", "What is it?"],
        warm: ["Yes, {you}?", "I'm listening.", "Go on, then."],
        cold: ["What.", "Well?", "Make it short."],
        afraid: ["Yes. Yes, what?", "I'm listening."],
      },
      jest: ["You tell the one about the proctor, the goat and the chapel roof.", "You do your impression of the Provost reading the roll.", "You tell them what really happened to the last Master of Lore's wig."],
      jestTake: {
        good: ["Ha! Again, do it again.", "Oh, that's wicked.", "Stop, I'll choke.", "Where did you hear that?"],
        dour: ["Very droll.", "Hm. I suppose.", "You shouldn't say such things. It was funny, though."],
        kind: ["It was nearly funny. Keep at it.", "I've heard it told worse.", "Ha. Well. You tried."],
        bad: ["Is that the end of it?", "I don't follow.", "Hm."],
      },
      askTalk: ["You ask what they've all been talking about.", "You ask what you've walked into the middle of.", "You ask what the talk is today."],
      // the next one answering what the first said, rather than starting on something else
      talkBack: {
        warm: ["Ha. Don't get {o} started.", "That's true, that. I'd noticed.", "{o}'s right, for once.", "Mm. I said the same last night."],
        plain: ["Is that so.", "Hm. I'd heard different.", "If you say so, {o}.", "Mm."],
        cold: ["Gods, {o}, not this again.", "Nobody cares, {o}.", "You say that every day.", "That's not what happened and you know it."],
      },
      toast: ["You lift your cup to everyone at the table.", "You raise your cup: to the table, and another year alive."],
      toastTake: {
        warm: ["To the table.", "I'll drink to that.", "And to you, {you}.", "Another year."],
        cold: ["If you like.", "Hm."],
      },
    },
    with: {
      taunt: ["Go on. Say it to {me:his} face.", "This should be good.", "Tell {me:him} what you told me."],
      invite: ["We've been looking all over for you.", "Told you {me:he}'d be here."],
      introduce: ["This is the one I was telling you about.", "Go on, say hello. {me:He}'s all right."],
      court: ["I'll leave you to it.", "Don't mind me."],
    },
    story: ["You tell {him} about the time a goat got into the chapel at home during your grandmother's funeral, and who it ate.", "You tell {him} what you saw the Dancing Master do when he thought the hall was empty.", "You tell {him} the one about the proctor, the well and the {H:thornwick} heir's left boot.", "You tell {him} how your father lost a horse at cards and won it back by cheating worse.", "You tell {him} what the cook said to the Provost. With voices."],

    // ----- behind their backs -----
    walk: {
      ask: ["“Walk with me a while? I'd like the company.”", "“Come with me a moment. I want a word away from the others.”", "“Have you a minute? Walk with me.”"],
      yes: {
        close: ["Of course. Where are we going?", "Gladly. Lead on.", "I was hoping you'd ask."],
        friend: ["All right. I've a little while before the bell.", "If you like. Where to?", "Yes, why not. I could do with the air."],
        afraid: ["I— yes. If you want me to.", "All right. All right, I'm coming."],
      },
      notYet: ["Not just now. Another day, maybe.", "I should stay here. Ask me again when we know each other better.", "I'd rather stay where the others are, if it's the same to you."],
      no: ["With you? No.", "Say it here or not at all.", "I'm not going anywhere with you, {you}."],
      dismiss: "“That's all. Go on back.”",
      bye: ["Right. I'll see you at table.", "Was that it? All right.", "Until later, then."],
      leave: ["I've been long enough. I'll find you later.", "I should get back."],
      leaveBell: ["That's the bell. I have to go.", "There's the bell. I'll find you later."],
      tell: ["Since it's only us: watch {o}. I don't know what {they}'s planning, but your name is in it.", "I'll tell you something I shouldn't. The proctors keep a second ledger. I've seen who's in it.", "Since it's only us: I'd not turn my back on {o}. I've my reasons, and I'll not say them twice."],
      note: "Went walking with you.",
    },
    inform: {
      ask: "A word with the proctors, later, behind a closed door. They never ask how you know. They write it down.",
      why: { curfew: "that {first} was out after the last bell", truant: "that {first} has been missing lessons, and which", secret: "what {first} told you in confidence", matter: "what {first} told you, as a friend", trust: "the things {first} lets slip among friends" },
      done: "You tell the proctors {why}. They mark {first} down, and you up, for diligence.",
      found: "By the next bell {first} knows it was you. Someone at the lodge talked.",
      safe: "{first} has no idea who it was, and will probably come to you for comfort.",
      news: "The proctors came for {first} of House {house} on someone's word. Nobody knows whose.",
      newsFound: "{first} of House {house} was marked down on the fifth Halloran's word.",
      newsFoundFriend: "{first} of House {house} was marked down on the fifth Halloran's word. They'd been friends.",
      note: "You informed on {him}. {He} doesn't know.",
      noteFound: "Knows you informed on {him}.",
      hello: ["You. I trusted you, and you went to the proctors.", "I know it was you, {you}. I'd rather you'd used the knife."],
    },
    truant: {
      both: ["Not in class either?", "You as well. Good.", "Two of us, then."],
      why: {
        plain: ["I couldn't face {lesson} today. They can dock me.", "{lesson} can go on without me for one afternoon.", "I'm meant to be in {lesson}. I know. Don't start."],
        reckless: ["{lesson}? I'd sooner take the merit loss. The air's better out here.", "They've marked me absent from {lesson} before. What's once more?", "If I sit through {lesson} once more I'll put a pen through my own hand."],
        brooding: ["I didn't go to {lesson}. I don't see the point of any of it.", "{lesson}. No. Not today.", "Let them mark me absent. One of us dies before spring whatever my marks are."],
        cunning: ["Officially I'm in {lesson}. Someone is answering my name. You haven't seen me.", "You learn more out here during {lesson} than in it. Who goes where, when the masters are busy.", "I had business that wouldn't wait for {lesson}."],
        cruel: ["{lesson} bores me. Watching who else slinks out of it doesn't.", "I don't need {lesson}. I'm already better at it than everyone in there."],
        proud: ["I've nothing left to learn in {lesson}. The master knows it too.", "Nobody of House {house} needs to be seen at every {lesson}."],
        cheerful: ["«morn»I overslept, and then it seemed rude to walk into {lesson} halfway through.", "«!morn»I lost track of the hour, and then it seemed rude to walk into {lesson} halfway through.", "{lesson}! Is that now? Oh dear. Well, I'm here now."],
        charming: ["I told the master I was ill. I am, a little. Of {lesson}.", "Sit through {lesson} on a day like this? You can't ask it of me."],
        watchful: ["The quad is empty during {lesson}. I wanted to see who uses it.", "I'm not in {lesson}. Nor is the proctor who should be on the east door. I'd like to know where he goes."],
        kind: ["Don't tell. I couldn't sit in {lesson} today. I needed an hour to myself.", "I know I should be in {lesson}. I had a letter from home. I needed an hour with it."],
      },
      ask: "“Shouldn't you be in {lesson}?”",
      answer: {
        loathe: ["I'm no good at it, and the master enjoys saying so. I'd rather lose the merit.", "Every {lesson} lesson I come out lower on the board than I went in. So I've stopped going in.", "I hate it. I've always hated it. Is that reason enough?"],
        plain: ["Probably. Are you going to fetch a proctor?", "Yes. And tomorrow I'll go, and be told off, and it'll have been worth it.", "I'll make it up. I always do."],
        back: ["Shouldn't you?", "You're a fine one to ask, standing out here with me.", "I could ask you the same thing."],
      },
      promise: "“I never saw you.”",
      thanks: ["Thank you. I'll remember that.", "Good. Then I never saw you either.", "You're all right, {you}."],
      threat: "“The proctors would like to know who's missing from {lesson}.”",
      cowed: ["Don't. I can't lose any more merit. What do you want?", "All right. All right. I owe you one. Happy?"],
      defy: ["Tell them. It's five merit. I've lost more at cards.", "Run and tell, then. Everyone will know who did."],
      defyBack: ["And say what, that you saw me while you were skipping it yourself?"],
      note: "Skipped {lesson} on day {d}. You saw {him}.",
    },
    curfewPact: {
      ask: "“We never saw each other tonight. Agreed?”",
      yes: ["Agreed. I was in bed. So were you.", "Never saw you. Never saw me. Go carefully.", "Done. And if either of us is caught, we were alone."],
      no: ["I don't lie to the proctors, {you}. Not even for myself.", "If they ask me, I'll tell them. I'm sorry. I'd expect you to do the same."],
      threat: "“I could tell the proctors you were out. One word from me.”",
      cowed: ["Don't. Please. What do you want?", "You'd do it, too. All right. I owe you. Is that what you want to hear?"],
      defy: ["And explain how you saw me? You were out too, {you}.", "Go on, then. We'll hang side by side."],
    },
  };

  // ---------- Matters: what's on their mind this year ----------
  // hint: let slip in passing. tell: three tellings, a day apart at least, each needing more trust.
  const MATTERS = [
    { tag: "the letter from home", hint: ["«d5»I had a letter from home. I haven't opened it. It's been four days.", "I've a letter from home at the bottom of my trunk. I haven't opened it.", "Do you open your letters straight away? I can't. Not this one."],
      tell: ["It's my mother's hand on the front. She only writes when someone's dead or someone's to be married.", "I opened it. My sister's to marry {aH:morrow}. To settle a debt. She's fourteen.", "I've written back. I said if they sell her, I come home heir and I burn the contract, or I don't come home. I've never said no to them before. My hand's still shaking."] },
    { tag: "their sleepwalking", hint: ["«d2»I woke up in the cloister last night. Barefoot. I don't remember walking there.", "If you ever see me out after the bell with my eyes open and nobody in, turn me round, would you?"],
      tell: ["It started when I came here. I wake up standing. Usually by the well.", "Last night it was the hall steps. The top of them. My toes were over the edge.", "I've tied my ankle to the bedpost. With my sash. If the proctors find out they'll send me home as unfit. You're the only one who knows."] },
    { tag: "the missing ring", hint: ["Have you seen a ring? Silver, a black stone. I've lost it. I can't have lost it.", "I keep checking my finger for it."],
      tell: ["It's the house signet. My grandfather's. I'm not meant to have it; I took it from his desk.", "I didn't lose it. Someone took it off my hand while I slept. I've a fair idea who.", "It came back. On my pillow, this morning, with the stone prised out. Someone's telling me they can get into my room. I don't know which of them."] },
    { tag: "the dog at home", hint: ["I had a dog, at home. Burr. I keep whistling for him and then remembering.", "Do they let you keep animals here? No. I asked. The proctor didn't even answer."],
      tell: ["He's old. He sleeps on my bed. Nobody else lets him in.", "My brother wrote. Says Burr sits at the gate all day. Won't eat. Says he's being ‘dealt with’.", "I've been feeding one of the crows. Don't laugh. It's not the same. It comes when I whistle, though. I've called it Burr."] },
    { tag: "their cough", hint: ["It's only the damp. It's nothing. Everyone's got it.", "Don't stand too close. Not that it's catching. It isn't catching."],
      tell: ["There was blood on my sleeve this morning. Only a little.", "Our physician said a year in a cold place would finish it or finish me. My father sent me anyway. He has three other children.", "I went to the {H:thornwick}s. They gave me something. It works. They haven't said what they want for it."] },
    { tag: "the wager", hint: ["How much coin did they send you with? No reason. Just asking.", "Never play dice with {aH:aurel}. I did."],
      tell: ["I owe more than my allowance for the whole year. To three people.", "One of them's offered to forgive it. If I do a thing for them. They haven't said what.", "They said what. I'm to leave a door unlatched, one night, and not ask why. I said yes. Gods forgive me, I said yes. I don't even know whose door."] },
    { tag: "the face at the window", hint: ["Do you ever see someone at the bell-tower window? At night? There's no stair up there. I checked.", "I'm not sleeping. I keep watching the tower."],
      tell: ["It's a first-year. I'm sure of it. In our colours. But I don't know the face.", "I counted us at breakfast and got {nliving}. Then I counted the beds, and there's one more.", "I asked the Archivist who had the fortieth bed. He looked at me a long time and said: ‘Last year? Or this?’ I've stopped asking."] },
    { tag: "the poem", hint: ["If you found a piece of paper with verses on it, you'd give it back unread. Wouldn't you.", "I've lost a page. It's private. That's all I'll say."],
      tell: ["I write. Poems. It's not a thing an heir does.", "They're about someone here. If they're found, we'll both be laughed out of the year.", "I've burned them. All but one. I've sewn it into my hem. If I die here, {you}, cut it out before they send the robe home."] },
    { tag: "their brother", hint: ["My brother was here, three years ago. He didn't come home. They sent his boots.", "I've been looking for a name on the Tally Stone. Low down. Scratched out."],
      tell: ["They said a fever. I asked in the infirmary, and there was no fever that year.", "I found his mark carved under a desk in the schoolroom. And another name next to it, crossed through.", "The other name is a master's. One who still teaches here. I sit in his lesson every week and he calls me by my brother's name, and smiles."] },
    { tag: "the proctor who follows them", hint: ["Is that mask looking at me? The one by the arch. Don't turn round.", "There's one proctor who's always near me. I know the walk."],
      tell: ["Everywhere I go. The library, the hall. Twenty paces behind.", "I waited round a corner. It stopped too. It just stood. I could hear it breathing.", "It left something on my desk. A honey cake. From home; our cook's mark is on it. Nobody here knows our cook. I think I know who's under that mask, and I'm not sure I want to."] },
    { tag: "the key", hint: ["What would you do with a key if you didn't know the door?", "I found something in the linen press. Sewn into a pillow. I'm not saying what."],
      tell: ["An iron key. Old. With a tag: a number and a crow.", "I've tried nineteen doors. It turns in none of them.", "It fits the door behind the chapel altar. I heard it turn. I didn't open it. I've not the nerve alone. Some night, will you come?"] },
    { tag: "the betrothal", hint: ["Do you know anything about the {H:ashgrave}s? Their second son, in particular?", "I'm to be married, apparently. I was told by letter. As a postscript."],
      tell: ["I've never met him. He's thirty. He's buried two wives.", "If I come home heir, I can refuse. If I come home anything else, I'm a dowry with legs.", "So you see why I can't lose. If I'm not heir, I marry him."] },
    { tag: "the nightmares", hint: ["«d2»Did I shout, last night? Someone said I shouted.", "I'd rather not sleep, if it's the same to everyone."],
      tell: ["It's the same one. The quad, empty. All the doors open.", "There's a body by the statue, face down. Every night I get a step nearer to it.", "Last night I turned it over. It was wearing my face, and your colours. I don't know what that means. I thought you should know."] },
    { tag: "what they stole", hint: ["If someone took a thing, and meant to put it back, that's not really stealing. Is it.", "Don't ask me what's in my trunk."],
      tell: ["A book. From the library. From the shelf with no titles.", "It's a list. Years and years of first-years. With marks against the names. Some of them ours.", "My name's in it already. This year's page. With a mark I don't understand. Yours too, {you}. A different mark."] },
    { tag: "their voice", hint: ["Don't ask me to sing. People always ask.", "I used to sing in the chapel at home. I don't, now."],
      tell: ["The Provost heard me in the chapel, the day we came. He stopped walking.", "He's asked me to sing at the midwinter rite. Alone. In front of everyone.", "The last three who sang it went home heir. All three. The others in the year know that. I've started checking my food."] },
    { tag: "the old wound", hint: ["It aches when it rains. It's nothing. A fall from a horse.", "I don't take my glove off. Don't ask."],
      tell: ["It wasn't a horse.", "My father did it. To teach me to keep my guard up. He said I'd thank him.", "Every bout I've won here, I've won because of it. I do keep my guard up. I hate that he was right."] },
  ];
  api.matter = function (st) {
    const v = V(st);
    if (v && v.matter) return v.matter;
    return MATTERS[(st.id * 7 + (GW.cast.seed % 97)) % MATTERS.length];
  };
  const mstate = (id) => S().matter[id] || (S().matter[id] = { seen: false, stage: 0, day: 0 });
  // let slip in passing (and from then on you can ask)
  api.hint = function (a, r) {
    const m = mstate(a.id), M = api.matter(a.st), b = bond(a.id);
    if (m.stage >= 3 || b.aff < -1 || m.hintDay === GW.state.day) return null;
    const hs = api.pool(M.hint, a.st);
    if (!hs.length) return null;
    m.hintDay = GW.state.day; m.seen = true;
    return api.sub(hs[(m.hints = (m.hints || 0) + 1) % hs.length], a.st);
  };
  api.matterOption = function (a) {
    const m = mstate(a.id), M = api.matter(a.st);
    if (!m.seen || m.stage >= 3 || m.day === GW.state.day) return null;
    return { label: "Ask about " + api.own(M.tag, a.st), stage: m.stage };
  };
  api.own = (tag, st) => tag.replace(/\btheir\b/g, GW.cast.pronoun(st).their).replace(/\bthem\b/g, GW.cast.pronoun(st).them).replace(/\bthey\b/g, GW.cast.pronoun(st).they);
  // ask: returns { text, ok, last }
  api.askMatter = function (a) {
    const m = mstate(a.id), M = api.matter(a.st), b = bond(a.id);
    m.day = GW.state.day;
    const need = [[0, -10], [3, 2], [5, 4]][m.stage];      // [aff, trust]: either will do
    if (!(b.aff >= need[0] || (b.trust || 0) >= need[1])) return { ok: false, text: api.sub(["I'd rather not say more. Not yet.", "Ask me when I know you better, {you}.", "It's nothing. Forget I mentioned it."][(a.id + m.stage) % 3], a.st) };
    const text = api.sub(M.tell[m.stage], a.st);
    m.stage++;
    return { ok: true, text, last: m.stage >= 3, tag: api.own(M.tag, a.st) };
  };
  // pressed, in private: they'll say the next of it today whether or not they've let anything slip
  api.openUp = function (a) { const m = mstate(a.id); if (m.stage >= 3) return false; m.seen = true; m.day = 0; return true; };
  api.knowsMatter = (id) => (S().matter[id] || {}).stage >= 2;

  // ---------- Hello ----------
  api.hello = function (a, band, r) {
    const st = a.st, tone = band === "hate" || band === "cold" ? "cold" : band === "plain" ? "plain" : "warm";
    const role = api.kin(st), roll = r();
    let pool, key;
    const v = V(st);
    if (role && roll < 0.6) { pool = T().kin[role][tone]; key = "kh" + st.id + tone; }
    else if (v && v.hello && v.hello[tone] && r() < 0.55) { pool = v.hello[tone]; key = "vh" + st.id + tone; }
    else if (roll < 0.75) { pool = T().hello[st.traits[r() < 0.7 ? 0 : 1]][tone]; key = "th" + st.id + tone; }
    else { pool = GW.lines.hello[band].concat(T().helloMore[band]); key = "gh" + band; }
    return api.sub(fresh(key, pool, r, st), st);
  };
  api.kinMeet = (st) => { const role = api.kin(st); return role ? api.sub(api.pick(T().kin[role].meet, st), st) : null; };

  // something about where you both are, or null
  api.context = function (a, r) {
    const c = api.ctx(a), st = a.st, b = bond(a.id), C = T().context;
    const tone = b.aff <= -3 ? "cold" : b.aff >= 3 ? "warm" : "plain";
    let pool = null, key = "";
    if (c.out) { pool = C.curfewOut[tone]; key = "cxo" + tone; }
    else if (c.truant && b.ctxAt !== GW.state.day * 10 + c.blk) {
      const X = T().truant, t = st.traits.find(k => X.why[k]) || "plain";
      b.sawTruant = GW.state.day;
      return api.sub((c.skipping ? r.pick(X.both, st) + " " : "") + r.pick(X.why[t], st).replace("{lesson}", GW.school.SUBJECT[c.truant].name), st);
    }
    else if (c.curfew) { pool = C.curfewDorm; key = "cxd"; }
    else if (b.ctxAt === GW.state.day * 10 + c.blk || r() > 0.55) return null;
    else if (c.death != null && r() < 0.6) { pool = C.death; key = "cxdeath"; }
    else if (c.wet) { pool = C.wet; key = "cxw"; }
    else if (c.snow) { pool = C.snow; key = "cxs"; }
    else if (c.fog) { pool = C.fog; key = "cxf"; }
    else if (c.staff && r() < 0.5) { pool = C.watched; key = "cxm"; }
    else if (c.place === "library") { pool = C.library; key = "cxl"; }
    else if (c.meal) { pool = C.hallMeal; key = "cxh"; }
    else if (c.dawn) { pool = C.dawn; key = "cxdn"; }
    else if (c.night) { pool = C.night; key = "cxn"; }
    else if (C[c.place]) { pool = C[c.place]; key = "cx" + c.place; }
    else if (c.alone && r() < 0.5) { pool = C.alone; key = "cxa"; }
    if (!pool) return null;
    b.ctxAt = GW.state.day * 10 + c.blk;
    let s = api.sub(fresh(key, pool, r, st), st);
    if (c.death != null) s = s.replace(/\{ofirst\}/g, GW.cast.byId[c.death].first);
    return s;
  };

  // ---------- What you say ----------
  const ORD = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const WORD = ["", "First", "Second", "Third", "Fourth", "Fifth"];
  api.you = function (kind, a, r) {
    const Y = T().you[kind], st = a.st, b = bond(a.id), c = api.ctx(a);
    if (!Y) return { text: r.pick(GW.lines.you[kind]), apt: false };
    const apt = [];
    if (Y.trait) for (const t of st.traits) if (b.known.indexOf(t) >= 0 && Y.trait[t]) for (const l of Y.trait[t]) apt.push(l);
    if (Y.skill) {
      let hi = "blade", lo = "blade";
      for (const k of GW.cast.SKILLS) { if (st.skills[k] > st.skills[hi]) hi = k; if (st.skills[k] < st.skills[lo]) lo = k; }
      for (const l of Y.skill[kind === "mock" ? lo : hi]) apt.push(l);
    }
    if (Y.board && GW.state.day >= 3) {
      const order = (GW.state.board && GW.state.board.order) || [], at = order.indexOf(st.id) + 1, n = order.length;
      if (kind === "flatter" && at >= 1 && at <= 5) for (const l of Y.board) apt.push(l.replace("{rank}", WORD[at]));
      if (kind === "mock" && at && at > n - 8) for (const l of Y.board) apt.push(l.replace("{rank}", ORD(at)));
    }
    const here = [];
    if (kind === "threaten") { if (c.out) here.push(...Y.curfew); if (c.alone) here.push(...Y.alone); else if (c.company) here.push(...Y.company); }
    if (kind === "flirt") { if (c.night) here.push(...Y.night); if (c.wet) here.push(...Y.wet); if (Y[c.place]) here.push(...Y[c.place]); if (has(st, "pious")) here.push(...Y.chapelish); }
    if (kind === "flatter" && Y.place) { if (c.night) here.push(...Y.place.night); else if (Y.place[c.place]) here.push(...Y.place[c.place]); }
    const roll = r();
    let text, isApt = false;
    // (only what's true of them, here and now: no lessons before there have been any, no supper after it)
    const aptOk = api.pool(apt, st), hereOk = api.pool(here, st);
    if (aptOk.length && roll < (aptOk.length < 3 ? 0.25 : 0.5)) { text = fresh("ya" + kind + st.id, aptOk, r); isApt = true; }
    else if (hereOk.length && roll < 0.72) text = fresh("yh" + kind, hereOk, r);
    else text = fresh("y" + kind, Y.any, r, st);
    return { text: api.sub(text, st), apt: isApt };
  };
  // how they take it
  api.take = function (kind, band, a, r, apt) {
    const base = (GW.lines.take[kind] || {})[band] || [], more = (T().take[kind] || {})[band] || [];
    const A = (T().take[kind] || {}).apt, v = V(a.st), own = v && v[kind] && v[kind][band];
    if (own && own.length && r() < 0.5) return api.sub(fresh("vt" + kind + band + a.id, own, r, a.st), a.st);
    if (apt && A && (kind === "flatter" ? band !== "bad" : band !== "laugh") && r() < 0.45) return api.sub(fresh("ta" + kind, A, r, a.st), a.st);
    return api.sub(fresh("t" + kind + band, base.concat(more), r, a.st), a.st);
  };

  // ---------- Small talk ----------
  api.small = function (a, r) {
    const st = a.st, c = api.ctx(a), role = api.kin(st), roll = r();
    const hint = roll < 0.3 ? api.hint(a, r) : null;
    if (hint) return hint;
    const v = V(st);
    if (v && v.small && r() < (role ? 0.3 : 0.45)) return api.sub(fresh("vs" + st.id, v.small, r, st), st);
    if (role && roll < 0.65) return api.sub(fresh("ks" + st.id, T().kin[role].small, r, st), st);
    const X = T().small;
    // the board, as it really stands: who's top, and whether they were yesterday; whether they've dropped
    const bd = GW.state.board || {}, order = bd.order || [], prev = bd.prev || {};
    const top = order.find(id => id !== "me" && GW.cast.byId[id]);
    const boardLines = [];
    if (GW.state.day >= 3 && order.length) {
      if (top != null && top !== st.id && prev[top] === 1) boardLines.push(X.board[0]);
      const at = order.indexOf(st.id) + 1;
      if (at && prev[st.id] && at - prev[st.id] >= 2) boardLines.push(X.board[1].replace("{n}", words(at - prev[st.id])));
      if (top != null && top !== st.id && prev[top] && prev[top] !== 1) boardLines.push(X.board[2]);
    }
    const pool = c.curfew ? X.curfew : c.death != null && roll < 0.6 ? X.death : c.wet ? X.wet : c.snow ? X.snow : c.fog ? X.fog : c.place === "library" ? X.library : c.meal ? X.hallMeal : roll > 0.85 && boardLines.length ? boardLines : null;
    if (pool && roll < 0.8 || pool === boardLines) {
      let s = api.sub(fresh("sx" + c.place + c.blk, pool, r, st), st);
      if (c.death != null) s = s.replace(/\{ofirst\}/g, GW.cast.byId[c.death].first);
      return s.replace("{leader}", top != null && GW.cast.byId[top] ? GW.cast.byId[top].first : "Someone");
    }
    return api.sub(fresh("sm", GW.lines.smalltalk, r, st), st);
  };
  api.replyLabel = (style, r) => fresh("rl" + style, [GW.lines.reply[style]].concat(T().reply[style]), r);
  api.bye = function (a, r) {
    const c = api.ctx(a), b = bond(a.id), role = api.kin(a.st), roll = r();
    const v = V(a.st);
    if (v && v.bye && r() < 0.4 && !c.curfew) return api.sub(fresh("vb" + a.id, v.bye, r, a.st), a.st);
    if (role && roll < 0.5 && b.aff > -6) return api.sub(fresh("kb" + a.id, T().kin[role].bye, r, a.st), a.st);
    const pool = c.curfew ? T().bye.curfew : c.wet && roll < 0.5 ? T().bye.wet : roll < 0.45 ? GW.lines.bye : T().bye[b.aff <= -3 ? "cold" : b.aff >= 3 ? "warm" : "plain"];
    return api.sub(fresh("by" + (c.curfew ? "c" : ""), pool, r, a.st), a.st);
  };

  // ---------- Company ----------
  // what someone standing by puts in when you walk up
  api.chime = function (p, r) {
    const b = bond(p.id);
    const k = !b.met ? "stranger" : b.aff >= 3 ? "friendly" : b.aff <= -3 ? "hostile" : "plain";
    return api.sub(fresh("ch" + k, T().chime[k], r, p.st), p.st);
  };
  api.aside = function (key, p, o, r) {
    const pool = key.indexOf(".") > 0 ? T().audience.story[key.split(".")[1]] : T().audience[key];
    const os = o && o.st || o;                 // a student, or someone standing there
    return api.gender(api.sub(fresh("au" + key, pool, r), p.st).replace(/\{ofirst\}/g, os && os.first ? os.first : "them"), os, "o");
  };
  // ---------- Overheard ----------
  // two who think nobody's near: both of them here, where you are, and something between them
  // you haven't written down yet: [[a, b, kind]…]
  api.overhearPairs = function () {
    const here = {}, pairs = [];
    for (const a of (GW.people && GW.people.actors) || []) if (a.model && !(a.hidden > 0) && !a.leaving && !a.st.dead) here[a.id] = a.st;
    for (const id in here) {
      const s = here[id];
      for (const rel of s.relations) {
        const o = here[rel.id];
        if (o && s.id < o.id && T().study.overhear[rel.kind] && GW.talk.bond(s.id).notes.every(n => n.indexOf(o.full) < 0)) pairs.push([s, o, rel.kind]);
      }
    }
    return pairs;
  };
  // in words that fit where you are (behind the stacks only in the library)
  api.overheard = function (kind, s, o) {
    const E = T().study, set = GW.world.current && GW.world.current.id === "library" ? E.overhear : E.overhearOut;
    return set[kind].replace(/\{a\}/g, s.first).replace(/\{b\}/g, o.first);
  };

  api.T = T;
  return api;
})();
