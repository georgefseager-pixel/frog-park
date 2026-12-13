// ============================================================
// accidents.js — places where people die by accident, and washing up after
// ============================================================
// Two places on the grounds where an accident is easy to believe:
//   the old well on the north-west lawn: a thigh-high parapet, a rotten rope, and to reach the
//     bucket you have to lean right out over the drop;
//   the old press in the library: a five-metre bookcase leaning out from the wall, held level by
//     a hymnal folded under its foot, and somebody always on tiptoe underneath.
// People stand there of their own accord (they're spots in quad.js and interiors.js), or you can
// walk someone there and give them a reason to lean. Then one push, or one kick. Whoever is about
// sees what you did (blood.js counts them); nobody about, and it was an accident.
// Also: washing blood off where people can see you do it (the fountain at the Unseeing's back).

GW.lines.accidents = {
  well: {
    push: "Tip {first} into the well",
    lure: "Show {first} the old well",
    lured: ["{first} leans out over the parapet to look down. “I can't see the water. Can you hear it?”", "{first} puts both hands on the coping and leans right out. “Is that the bucket down there?”"],
    title: "The well",
    how: "{He}'s leaning right out over the drop. Tap while the mark is in the gold, three times, before you miss three.",
    fell: [
      "A hand between the shoulder blades, and {v} goes over the coping without a sound. The splash comes a long moment later. Then nothing.",
      "{v} grabs at the rope as {v:he} goes. The rope is rotten. It comes too.",
    ],
    unseen: "Nobody saw. The rim of the well is as it was; the water is a long way down, and black. They'll find {v} when someone tastes the water.",
    botched: "{v} twists as you shove, gets an elbow over the coping and hangs there, kicking. Then {v:he}'s back over the rim and running, and {v:he} doesn't look back.",
    memory: "You pushed {him} into the old well.",
  },
  press: {
    push: "Kick the hymnal out from under the press",
    lure: "Ask {first} to reach you a book from the old press",
    lured: ["{first} goes up on tiptoe under the old press. “Which one? The red?”", "“This one?” {first} reaches up, right under the lean of the case."],
    title: "The old press",
    how: "{He}'s right under it, and the hymnal's at your foot. Tap while the mark is in the gold, three times, before you miss three.",
    fell: [
      "One kick, and the hymnal skids away across the boards. The old press leans, groans, and comes down. Five metres of oak and folios. {v} never even turns round.",
      "The case comes down like a felled tree. When the dust settles there's a hand showing under the folios, and it doesn't move.",
    ],
    unseen: "Nobody saw. Everyone said that case would come down one day.",
    botched: "The case groans, and {v} looks up just in time and throws {v:himself} sideways. It comes down where {v:he} was standing. {v} gets up, white, and looks at you, and at your foot, and at the hymnal.",
    memory: "You brought the old press down on {him}.",
  },
  // seen at the fountain
  washSeen: "You scrub at the fountain until the water in the basin runs pink. {n} watches you do it.",
  washSeenStaff: "You scrub at the fountain until the water runs pink, and when you look up a proctor is watching you from the cloister.",
  washOpen: "You wash at the fountain, quickly, in the open. The basin water runs pink and then clear, and nobody is close enough to see.",
  // for blood.js: what the year hears, and what's said at the inquest
  foundNews: {
    well: "{v} has been found in the old well. Someone noticed the water tasted wrong.",
    case: "The old press in the library came down, and {v} was under it.",
  },
  inquestOpen: {
    well: "{v}, of House {house}, was drawn out of the old well, dead, {day}. A fall, perhaps; that parapet is low. Or perhaps not. The proctors have questions, and you will answer them.",
    case: "{v}, of House {house}, was crushed under the old press in the library {day}. That case has leaned for a century. The proctors would like to know why it chose now.",
  },
  ev: {
    wellAccident: "The well's parapet is low and the rope is rotten. People have fallen before.",
    caseAccident: "Everyone always said the old press would come down one day.",
  },
};
Object.assign(GW.lines.blood.foundNews, GW.lines.accidents.foundNews);
Object.assign(GW.lines.blood.inquest.open, GW.lines.accidents.inquestOpen);
Object.assign(GW.lines.blood.ev, GW.lines.accidents.ev);

GW.accidents = (function () {
  const api = {};
  const L = () => GW.lines.accidents;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // v: where the victim stands; face: what they look at; body: where they end up; hidden: out of sight
  const SPOTS = [
    { id: "well", place: "quad", how: "well", v: { x: -15, z: -10.35 }, face: { x: -15, z: -11.5 }, body: { x: -15, z: -11.5 }, hidden: true, pose: "watch" },
    { id: "press", place: "library", how: "case", v: { x: 0, z: -9.6 }, face: { x: 0, z: -11 }, body: { x: 0, z: -9.3 }, hidden: false, pose: "read" },
  ];
  let lured = null;      // { id, sp, until }: someone you walked there, leaning where you asked them to

  // is anyone standing in the deadly place, still enough to push?
  function standing(sp) {
    return GW.people.actors.find(a => a.model && !(a.hidden > 0) && !a.leaving && !a.seated && !a.panic && dist(a.pos, sp.v) < 0.75
      && (a.speed || 0) < 0.4 && (!a.staged || (lured && lured.id === a.id)) && !a.follow) || null;
  }
  // each frame, in play: the button, if there is one
  api.prompt = function () {
    const here = GW.world.current.id, p = GW.player.pos;
    if (lured) {
      const a = GW.people.actor(lured.id);
      // they won't stand there all day, and not if you've walked off
      if (!a || lured.sp.place !== here || performance.now() > lured.until || dist(p, lured.sp.v) > 7) { if (a && a.staged) GW.people.unstage(a.id); lured = null; }
    }
    for (const sp of SPOTS) {
      if (sp.place !== here || dist(p, sp.v) > 3.2) continue;
      const a = standing(sp);
      if (a) {
        const d = dist(p, a.pos);
        if (d > 0.35 && d < 2.1) return { label: GW.say.sub(L()[sp.id].push, a.st), fn: () => push(sp, a) };
        continue;
      }
      // walking with you: get them to lean
      const f = GW.people.following && GW.people.actor(GW.people.following.id);
      if (f && f.model && dist(f.pos, p) < 4.5 && dist(p, sp.v) < 2.8) return { label: GW.say.sub(L()[sp.id].lure, f.st), fn: () => lure(sp, f) };
    }
    return null;
  };
  function lure(sp, a) {
    a.follow = false; GW.people.following = null;
    GW.day.behindFade(() => {
      GW.people.stage(a.id, sp.v.x, sp.v.z, Math.atan2(sp.face.x - sp.v.x, sp.face.z - sp.v.z), { pose: sp.pose, look: new THREE.Vector3(sp.face.x, 0.2, sp.face.z) });
      lured = { id: a.id, sp, until: performance.now() + 45000 };
    }, () => { GW.setMode("play"); GW.input.clear(); GW.ui.hint(GW.say.sub(pick(L()[sp.id].lured), a.st), 5); });
  }
  function push(sp, a) {
    if (lured && lured.id === a.id) lured = null;
    const T = L()[sp.id];
    GW.blood.accident(a, {
      how: sp.how, title: T.title, howText: GW.say.sub(T.how, a.st), at: sp.body, hidden: sp.hidden,
      botched: T.botched, fell: T.fell, unseen: T.unseen, memory: T.memory,
    });
  }

  // washing in the open: who sees? (null: nobody, or nothing to see)
  api.washSeen = function () {
    const b = GW.state.blood;
    if (!b || !(b.bloody || b.knifeBloody)) return null;
    const w = GW.blood.watchers([], 12);
    if (w.staff) { b.seen.push({ id: -1, day: GW.state.day, staff: true }); return L().washSeenStaff; }
    if (!w.students.length) return L().washOpen;
    for (const id of w.students) b.seen.push({ id, day: GW.state.day });
    const one = w.students.length === 1 ? GW.cast.byId[w.students[0]] : null;
    return L().washSeen.replace("{n}", one ? one.full : w.students.length + " people");
  };
  return api;
})();
