// ============================================================
// core.js — the game's namespace, random numbers, saved state, the clock
// ============================================================
// Everything hangs off the global GW. Later phases add to GW.state (the
// cast, bonds, standing...) and everything in it is saved.

const GW = {};

// ---------- Seeded random numbers ----------
// The whole year is dealt from one seed, so a run can be replayed or shared.
GW.rng = function (seed) {
  let s = seed >>> 0;
  const next = () => {            // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.int = (a, b) => Math.floor(next.range(a, b + 1));
  // (a line that's only true sometimes, «so marked», is left out when it isn't: see GW.say.pool;
  // st: who says it, if not whoever you're talking to)
  next.pick = (list, st) => {
    if (GW.say && GW.say.pool && Array.isArray(list)) list = GW.say.pool(list, st);
    return list[Math.floor(next() * list.length)];
  };
  return next;
};

// ---------- Small maths helpers ----------
GW.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
GW.lerp = (a, b, t) => a + (b - a) * t;
GW.smooth = (t) => t * t * (3 - 2 * t);
// shortest way round from angle a to angle b
GW.angleDelta = (a, b) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};
// frame-rate independent easing: how far to move towards a target this frame
GW.ease = (rate, dt) => 1 - Math.exp(-rate * dt);

// ---------- Saved state ----------
GW.SAVE_KEY = "godsworn.save.v1";
GW.newState = function () {
  return {
    version: 1,
    schema: 9,                   // what's saved has changed over time: see MIGRATE
    seed: (Math.random() * 0xffffffff) >>> 0,
    cast: "roster",          // the year's people are the forty designed by hand (roster.js); a save from before them keeps its dealt cast

    day: 1,
    minutes: 16 * 60,            // minutes since midnight; you arrive mid-afternoon
    player: { x: 0, z: 17, yaw: Math.PI },   // just inside the gate, facing the hall
    arrived: false,              // has the arrival scene played
    seen: {},                    // things examined
    bonds: {},                   // what each student thinks of you, and what you know of them (talk.js)
    rumours: [],                 // rumours heard about the Academy
    skills: { blade: 10, lore: 10, grace: 10, guile: 10, nerve: 14 },   // out of 100 (Hallorans have steady hands)
    merit: 0,                    // your merit; the Standing ranks everyone by it
    merits: {},                  // everyone else's, settled each dawn
    tallied: 0,                  // the last day settled
    board: {},                   // the Standing board as last drawn
    attend: { "1:1": "excused", "1:3": "excused" },   // lessons: "day:block" -> done / late / absent (you arrive after the first day's)
    place: "quad",               // where you are
    items: { cake: 0, book: 0 }, // things to give (honey cakes from the hall, books from the library)
    borrowed: 0,                 // the day you last borrowed a book
    settings: { quality: "auto", autoLevel: 0 },   // graphics: auto / high / low
    me: null,                    // who you are: { first, house, god, look } (chosen at the gate; null: the fifth Halloran)
    year: {},                    // the terms: trials sat, culls made (year.js)
  };
};
GW.state = GW.newState();
GW.hasSave = function () {
  try { return !!(localStorage.getItem(GW.SAVE_KEY) || localStorage.getItem(GW.SAVE_KEY + ".bak")); } catch (e) { return false; }
};
// Saving: the year, and once a day a second copy, so a save that's cut off
// half-written (a phone killing the app mid-save) can't lose the year.
let backedUp = -1;
GW.save = function () {
  try {
    const json = JSON.stringify(GW.state);
    localStorage.setItem(GW.SAVE_KEY, json);
    if (GW.state.day !== backedUp && GW.state.arrived) { localStorage.setItem(GW.SAVE_KEY + ".bak", json); backedUp = GW.state.day; }
  } catch (e) { /* private mode or full: play on unsaved */ }
};
// Each change to what's saved gets a step here, so an old year opens in a new
// build: SCHEMA is the latest, and a save carries the one it was made under.
GW.SCHEMA = 9;
const MIGRATE = {
  // up to Phase 8 nothing needed more than the defaults filled in below; tips
  // (Phase 8) hold back for a year already past its first day (tutor.js)
  9(d) { d.settings = d.settings || {}; if (d.settings.saver == null) d.settings.saver = false; },
};
function readSave(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && data.version === 1 && typeof data.day === "number" ? data : null;
  } catch (e) { return null; }
}
GW.load = function () {
  try {
    let data = readSave(GW.SAVE_KEY);
    if (!data) { data = readSave(GW.SAVE_KEY + ".bak"); if (data) console.warn("The save was damaged; opened yesterday's copy"); }
    if (!data) return false;
    for (let v = (data.schema || 1) + 1; v <= GW.SCHEMA; v++) if (MIGRATE[v]) MIGRATE[v](data);
    data.schema = GW.SCHEMA;
    const fresh = GW.newState();
    GW.state = Object.assign(fresh, data);
    if (!data.cast) GW.state.cast = "dealt";
    GW.state.settings = Object.assign(GW.newState().settings, data.settings || {});
    GW.state.items = Object.assign(GW.newState().items, data.items || {});
    if (!data.skills) {            // a save from before lessons: nothing to answer for yet
      GW.state.tallied = Math.max(0, GW.state.day - 1);
      for (const b of [1, 3]) GW.state.attend[GW.state.day + ":" + b] = "excused";
    }
    return true;
  } catch (e) { return false; }
};
GW.wipe = function () {
  try { localStorage.removeItem(GW.SAVE_KEY); localStorage.removeItem(GW.SAVE_KEY + ".bak"); } catch (e) { /* nothing to wipe */ }
  backedUp = -1;
  const settings = GW.state.settings;
  GW.state = GW.newState();
  GW.state.settings = settings;
};

// ---------- The clock ----------
// The Academy runs on bells. Each bell starts a block of the day; later
// phases hang the timetable (classes, meals, curfew) on these blocks.
GW.BELLS = [
  { at: 5 * 60, name: "Dawn", toll: "The dawn bell", note: "Curfew lifts. The Standing is redrawn." },
  { at: 7 * 60, name: "Morning", toll: "The morning bell", note: "Classes begin." },
  { at: 12 * 60, name: "Midday", toll: "The midday bell", note: "The hall is open." },
  { at: 14 * 60, name: "Afternoon", toll: "The afternoon bell", note: "Afternoon lessons." },
  { at: 18 * 60, name: "Dusk", toll: "The dusk bell", note: "Supper in the hall. The braziers are lit." },
  { at: 20 * 60, name: "Evening", toll: "The evening bell", note: "Your time is your own." },
  { at: 22 * 60, name: "Curfew", toll: "The curfew bell", note: "Be in your room. The proctors walk the quad." },
];
GW.GAME_MINUTES_PER_SECOND = 1.5;   // one academy day lasts 16 real minutes (for now)

GW.clock = {
  blockIndex(minutes) {
    let idx = GW.BELLS.length - 1;                 // before dawn it is still last night's curfew
    for (let i = 0; i < GW.BELLS.length; i++) if (minutes >= GW.BELLS[i].at) idx = i;
    return idx;
  },
  block() { return GW.BELLS[this.blockIndex(GW.state.minutes)]; },
  // the day as people live it: it turns at the dawn bell, not at midnight (the small hours are still last night)
  wakingDay() { return GW.state.minutes < GW.BELLS[0].at ? GW.state.day - 1 : GW.state.day; },
  hours() { return GW.state.minutes / 60; },
  label() {
    const m = Math.floor(GW.state.minutes);
    const hh = String(Math.floor(m / 60)).padStart(2, "0"), mm = String(m % 60).padStart(2, "0");
    return hh + ":" + mm + " · " + this.block().name;
  },
  // Move time on. Returns the bell that just rang, if one did.
  advance(dtSeconds) {
    const st = GW.state;
    const before = this.blockIndex(st.minutes);
    st.minutes += dtSeconds * GW.GAME_MINUTES_PER_SECOND;
    if (st.minutes >= 24 * 60) { st.minutes -= 24 * 60; st.day += 1; }
    const after = this.blockIndex(st.minutes);
    return after !== before ? GW.BELLS[after] : null;
  },
};
