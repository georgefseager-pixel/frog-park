'use strict';
// Everything that carries over between runs: shiny buttons, Sewing Box upgrades, lifetime stats and unlocked outfits.
// Stored in localStorage, so progress lives in the browser it was played in.

const SAVE_KEY = 'surv.save';
const freshStats = () => ({
  runs: 0, kills: 0, chests: 0, buttons: 0, hearts: 0, flops: 0, charms: 0, spooks: 0, bestTime: 0, winsAny: 0,
  beat: {}, maxed: {}, evolved: {}, seen: {}, killsBy: {}, bestStage: {}, winsStage: {}, runsAs: {}, wins: {}, bestLevel: {}, bestAs: {}, killsStage: {}, bestStageAs: {}, rec: {},
});

const Save = {
  d: null,

  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (_) {}
    if (!d) {
      d = { buttons: 0, up: {}, unlocked: {}, unlockAll: false, grumpy: false, st: freshStats() };
      // Players from before progression keep credit for their best run
      try {
        const best = JSON.parse(localStorage.getItem('surv.best') || 'null');
        if (best) { d.st.bestTime = best.time; d.st.runs = 1; if (best.time >= WIN_TIME) d.st.winsAny = 1; }
      } catch (_) {}
    }
    d.st = Object.assign(freshStats(), d.st);
    d.up = d.up || {}; d.unlocked = d.unlocked || {};
    for (const b in d.st.beat) d.st.seen[b] = true; // bosses beaten before the Frog Book existed
    if (d.st.bestStage.house === undefined) d.st.bestStage.house = d.st.bestTime; // every run before stages was in the House
    this.d = d;
    this.checkUnlocks();
    this.write();
  },
  write() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.d)); } catch (_) {} },
  reset() { try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem('surv.best'); } catch (_) {} this.load(); },

  // ---- outfits ----
  isUnlocked(c) { return this.d.unlockAll || !UNLOCKS[c.id] || !!this.d.unlocked[c.id]; },
  heroUnlocked(id) { return COSTUMES.some(c => c.char === id && this.isUnlocked(c)); },
  weaponAvailable(id) { const need = WEAPON_UNLOCK[id]; return !need || this.isUnlocked(COSTUMES.find(c => c.id === need)); },
  // Returns the outfits that became unlocked just now
  checkUnlocks() {
    const fresh = [];
    for (const c of COSTUMES) {
      const rule = UNLOCKS[c.id];
      if (rule && !this.d.unlocked[c.id] && rule[1](this.d.st)) { this.d.unlocked[c.id] = true; fresh.push(c); }
    }
    return fresh;
  },

  // ---- each outfit's record (stages and final bosses beaten, normal and Grumpy) ----
  record(id) { return this.d.st.rec[id] || { s: {}, b: {}, gs: {}, gb: {} }; },
  badges(id) { // which of the four full sets this outfit has done
    const r = this.record(id), all = k => (k === 's' || k === 'gs' ? Object.keys(STAGES) : FINAL_BOSSES).every(x => r[k][x]);
    return RECORD_BADGES.filter(b => all(b.k));
  },

  // ---- stages ----
  stageUnlocked(id) { const u = STAGES[id].unlock; return this.d.unlockAll || !u || u[1](this.d.st); },

  // ---- Sewing Box ----
  rank(id) { return this.d.up[id] || 0; },
  price(u) { return u.cost * (this.rank(u.id) + 1); },
  buy(u) {
    const r = this.rank(u.id);
    if (r >= u.max || this.d.buttons < this.price(u)) return false;
    this.d.buttons -= this.price(u); this.d.up[u.id] = r + 1; this.write();
    return true;
  },
  refundAll() {
    for (const u of UPGRADES) for (let r = this.rank(u.id); r > 0; r--) this.d.buttons += u.cost * r;
    this.d.up = {}; this.write();
  },
  // Stat bonuses from upgrades, in the same units as BASE_STATS (plus greed / luck / reroll / revive)
  bonus() {
    const b = {};
    for (const u of UPGRADES) { const r = this.rank(u.id); for (const k in u.per) b[k] = (b[k] || 0) + u.per[k] * r; }
    return b;
  },

  // ---- Frog Book: the first defeat of a frog is saved straight away, so a closed tab doesn't lose it ----
  spot(type) {
    if (this.d.st.seen[type]) return false;
    this.d.st.seen[type] = true; this.write();
    return true;
  },

  // ---- end of a run: fold its numbers into the lifetime stats, pay out, unlock things ----
  endRun(run) {
    const st = this.d.st, ch = run.char;
    st.runs++; st.kills += run.kills; st.chests += run.chests; st.hearts += run.hearts; st.flops += run.flops; st.charms += run.charms || 0; st.spooks += run.spooks || 0;
    st.buttons += run.buttons; this.d.buttons += run.buttons;
    st.bestTime = Math.max(st.bestTime, run.time);
    st.runsAs[ch] = (st.runsAs[ch] || 0) + 1;
    st.bestLevel[ch] = Math.max(st.bestLevel[ch] || 0, run.level);
    st.bestAs[ch] = Math.max(st.bestAs[ch] || 0, run.time);
    st.bestStage[run.stage] = Math.max(st.bestStage[run.stage] || 0, run.time);
    st.killsStage[run.stage] = (st.killsStage[run.stage] || 0) + run.kills;
    const sa = run.stage + ':' + ch; st.bestStageAs[sa] = Math.max(st.bestStageAs[sa] || 0, run.time);
    // this outfit's record: stages survived (not Randomiser ones) and final bosses beaten (anywhere). Grumpy counts for both.
    if (run.costume) {
      const r = st.rec[run.costume] = st.rec[run.costume] || { s: {}, b: {}, gs: {}, gb: {} };
      if (run.win && !run.random) { r.s[run.stage] = 1; if (run.grumpy) r.gs[run.stage] = 1; }
      for (const b in run.beat) if (FINAL_BOSSES.includes(b)) { r.b[b] = 1; if (run.grumpy) r.gb[b] = 1; }
    }
    if (run.random) { // Randomiser: a Random Token for every win (no use for them yet)
      st.randomRuns = (st.randomRuns || 0) + 1;
      if (run.win) { st.randomWins = (st.randomWins || 0) + 1; this.d.tokens = (this.d.tokens || 0) + 1; run.tokens = 1; }
    }
    if (run.win) { st.winsAny++; st.wins[ch] = (st.wins[ch] || 0) + 1; st.winsStage[run.stage] = (st.winsStage[run.stage] || 0) + 1; }
    for (const k in run.killsBy) st.killsBy[k] = (st.killsBy[k] || 0) + run.killsBy[k];
    Object.assign(st.beat, run.beat); Object.assign(st.maxed, run.maxed); Object.assign(st.evolved, run.evolved);
    const fresh = this.checkUnlocks();
    this.write();
    return fresh;
  },
};
