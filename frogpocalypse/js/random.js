'use strict';
// Randomiser: a run where everything is picked at random, only ever from things you've already unlocked.
// - a random outfit (so a random bunny, or Friggle), with a random starting toy
// - a random stage to play on (its floor, furniture and music)
// - the baddies are a mix from all your unlocked stages, but each one still turns up around the time it would at home:
//   every baddie in the stage's waves may be swapped for one from another stage that first appears at a similar time,
//   and the elite, swarms, surrounds and bosses are each picked from the same slot on another stage
// - a random toy box: the level-up cards only offer toys from a random mix of bunny toys and frog toys
// Winning one earns a Random Token (Save.d.tokens). They don't do anything yet.

const RANDOM = {
  keep: 0.45,     // chance each baddie in the waves stays as it is (otherwise it's swapped)
  near: 1,        // a swap can come from up to this many waves earlier or later (PACE: 0:30 to a minute or so apart)
  toys: 8,        // toys in the toy box (more than you can carry, so the cards still vary)
};

const Randomiser = {
  // Everything for one run, picked now so the reveal can show it before you start.
  roll() {
    const kits = COSTUMES.filter(c => Save.isUnlocked(c));
    const stages = Object.keys(STAGES).filter(id => Save.stageUnlocked(id)).map(id => STAGES[id]);
    const base = pick(stages);
    const pool = this.toyBox();
    const outfit = pick(kits);
    const kit = Object.assign({}, outfit, { weapon: pool[0] }); // the same outfit (look and perk), a random starting toy
    return { outfit, kit, base, pool, stage: this.mixStage(base, stages) };
  },

  // A random mix of every toy you could get: bunny toys, frog toys (once Friggle's found), and Rosie's and George's
  // own toys once they're found. With frog toys about, there are always at least two of each kind.
  toyBox() {
    const ok = id => { const w = WEAPONS[id]; return w.frog ? Save.heroUnlocked(FROG_HERO) : Save.weaponAvailable(id) && (!w.only || Save.heroUnlocked(w.only)); };
    const all = shuffle(Object.keys(WEAPONS).filter(ok));
    const frogs = all.filter(id => WEAPONS[id].frog), buns = all.filter(id => !WEAPONS[id].frog);
    const box = [];
    if (frogs.length) box.push(...frogs.slice(0, 2), ...buns.slice(0, 2));
    for (const id of all) if (box.length < RANDOM.toys && !box.includes(id)) box.push(id);
    return shuffle(box);
  },

  // A copy of the stage to play on, with its baddies mixed up from all the unlocked stages.
  mixStage(base, stages) {
    const from = new Set([base]); // the stages the baddies came from (for how tough they are)
    // when each baddie first turns up in each stage (as a wave number), from the stages you've unlocked
    const first = [];
    for (const S of stages) {
      const seen = new Set();
      S.types.forEach((t, i) => { for (const id in t) if (!seen.has(id)) { seen.add(id); first.push({ id, i, S }); } });
    }
    const swap = {};
    for (const { id, i } of first.filter(f => f.S === base)) {
      const c = first.filter(f => f.id !== id && Math.abs(f.i - i) <= RANDOM.near);
      if (Math.random() < RANDOM.keep || !c.length) { swap[id] = id; continue; }
      const f = pick(c); swap[id] = f.id; from.add(f.S);
    }
    const types = base.types.map(t => {
      const out = {};
      for (const id in t) out[swap[id]] = (out[swap[id]] || 0) + t[id];
      return out;
    });
    // the elite, the two swarms and the surround each come from any unlocked stage, with that stage's banner
    const eliteS = pick(stages), ringS = pick(stages), swarmS = [pick(stages), pick(stages)];
    const swarmLine = (S, k) => Array.isArray(S.swarmText) ? S.swarmText[k] : S.swarmText;
    // bosses by when they come: early (around 5:00), middle (around 10:00) or last (14:00)
    const slot = t => t < 400 ? 0 : t < 750 ? 1 : 2;
    const bossPool = [[], [], []];
    for (const S of stages) S.bosses.forEach((b, i) => bossPool[slot((S.bossTimes || BOSS_TIMES)[i])].push({ b, S }));
    const used = new Set(), summon = {};
    const bosses = base.bosses.map((b, i) => {
      const c = bossPool[slot((base.bossTimes || BOSS_TIMES)[i])].filter(x => !used.has(x.b));
      const x = c.length ? pick(c) : { b, S: base };
      used.add(x.b); from.add(x.S);
      if (x.S.summon && x.S.summon[x.b]) summon[x.b] = x.S.summon[x.b]; // e.g. Friggle Fraggle calls Duckles at Bath Time
      return x.b;
    });
    for (const S of [eliteS, ringS, ...swarmS]) from.add(S);
    // as tough as the stages the baddies came from, on average
    const H = [...from].map(S => S.hard || { hp: 1, dmg: 1, rate: 1 }), avg = k => H.reduce((n, h) => n + h[k], 0) / H.length;
    const hard = H.some(h => h.hp > 1) ? { hp: avg('hp'), dmg: avg('dmg'), rate: avg('rate') } : null;
    const S = Object.assign({}, base, {
      random: true, icon: '🎲', name: 'Randomiser: ' + base.name.replace(/^The /, ''), hard, types,
      elite: eliteS.elite, ring: ringS.ring, ringText: ringS.ringText,
      swarm: [swarmS[0].swarm[0], swarmS[1].swarm[1]], swarmText: [swarmLine(swarmS[0], 0), swarmLine(swarmS[1], 1)],
      bosses, summon, from: [...from].map(x => x.id),
    });
    buildStage(S);
    return S;
  },
};

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
