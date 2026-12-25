// Trouble: damp skin, illness and the clinic, cold nights, lightning, and frogs so
// miserable that they pack a bundle and go. Nothing here draws or touches the page.
import { levelOf } from './levels.js';
import { clamp } from './rng.js';
import { DAY, KINDS, buildingById, rect, wardOf } from './town.js';
import {
  season, seasonOf, raining, snowing, inDrought, isWinter, weatherNow,
} from './seasons.js';
import { has } from './social.js';
import { AREAS, areaAt } from './world.js';
import { die, record, grown, ageOf, today } from './lives.js';
import { dip, waterTick, isMurky } from './water.js';
import { rationTick } from './stores.js';

const WET_TIME = 400;      // seconds from soaked to bone dry, in spring, awake
const SOAK_TIME = 6;       // seconds in the pond to be soaked again
export const THIRSTY = 0.4;  // a frog with time to spare goes for a dip below this
export const PARCHED = 0.15; // and drops everything below this
const MUD = 0.45;          // in a drought the ponds are mud, and wet a frog no further than this
const COLD_NIGHT = 0.32;   // health lost sleeping out for one winter night
const NIGHT_SECONDS = 0.3 * DAY;
const MEND = 0.35;         // health won back in a day when nothing is wrong
const GLUM = 0.15;         // mood at rock bottom
const CROWD = 1;           // how many neighbours' worth of catching one sick frog does at most
const LEAVE_GAP = 0.35;    // days between one miserable frog giving up on the town and the next
const TONIC = 3;           // how many times faster tonic cures
const LEAVE_DAYS = 1;      // days at rock bottom before a frog leaves town

// work: how fast it can work.  drain: health lost in a day (frail: for elders and froglets).
// days: how long before it clears up by itself (0: it never does).
// cure: days in the clinic to cure it.  herb: whether that takes a herb.
// reach / catching: how near a frog must be to catch it, and the chance each second.
// house: the chance of catching it overnight from a frog under the same roof.
export const ILLS = {
  sniffles: {
    name: 'the sniffles', title: 'Sniffles', work: 0.6, drain: 0.06, days: 2.5, cure: 0.3, herb: false, reach: 60, catching: 0.0008, house: 0.12,
    tip: 'A day in bed at home clears it up. So does the clinic.',
  },
  tummy: {
    name: 'a bad tummy', title: 'Bad tummy', work: 0, drain: 0.12, days: 1.5, cure: 0.3, herb: true,
    tip: 'From a fly that had gone off. Cannot work. The clinic settles it, and a larder stops it.',
  },
  rot: {
    name: 'pond rot', title: 'Pond rot', work: 0.7, drain: 0.2, days: 0, cure: 0.6, herb: true,
    tip: 'From murky water. It will not get better without the clinic. A pond keeper keeps the water clean.',
  },
  cough: {
    name: 'hopping cough', title: 'Hopping cough', work: 0.5, drain: 0.2, frail: 0.3, days: 3.5, cure: 0.8, herb: true, reach: 80, catching: 0.005, house: 0.4,
    tip: 'Catching, and hard on the old and the very young. Keep it away from the others and get it to the clinic.',
  },
};

// What the chronicle says of each way to go.
export const DEATHS = {
  old: (f) => `{0} died of old age, ${f.dead.age} days old.`,
  hunger: () => '{0} starved to death.',
  cold: () => '{0} froze in the night.',
  dry: () => '{0} dried out.',
  sniffles: () => '{0} died of the sniffles.',
  tummy: () => '{0} died of a bad tummy.',
  rot: () => '{0} died of pond rot.',
  cough: () => '{0} died of the hopping cough.',
  lightning: () => '{0} was struck by lightning.',
  toss: () => '{0} did not survive being thrown.',
  trip: () => '{0} never got over its wounds from exploring.',
  rabbit: () => '{0} was stomped by a rabbit.',
};

export const isIll = (f) => !!f.ill;
export const isFrail = (f) => f.stage === 'elder' || !!f.ill;
const outdoors = (f) => f.state !== 'inside' && f.state !== 'gone';
const sleepingOut = (f) => (f.state === 'act' && f.act && f.act.type === 'sleep') || (f.state === 'pad' && f.padNap);

export function hurt(f, amount, cause) {
  if (amount <= 0) return;
  f.health = Math.max(0, f.health - amount);
  // What has done it the most harm is what it is said to have died of.
  if (!f.harm) f.harm = {};
  f.harm[cause] = (f.harm[cause] || 0) + amount;
  let worst = cause;
  for (const k of Object.keys(f.harm)) if (f.harm[k] > f.harm[worst]) worst = k;
  f.hurtBy = worst;
}

// The frog comes down with something, unless it shrugs it off.
export function catchIll(sim, f, kind, chance = 1) {
  if (f.dead || f.ill || f.state === 'gone') return false;
  if ((f.immune || []).includes(kind)) return false;
  if (kind === 'sniffles' && (f.snifT || 0) > 0) return false;
  chance *= (has(f, 'hardy') ? 0.4 : has(f, 'sickly') ? 2 : 1) * levelOf(sim).ill;
  if (chance < 1 && !sim.luck.chance(chance)) return false;
  f.ill = { kind, t: 0, cure: 0, dosed: false };
  sim.emit('ill', { id: f.id, kind, x: f.x, y: f.y });
  return true;
}

export function recover(sim, f, how) {
  if (!f.ill) return;
  const kind = f.ill.kind;
  f.ill = null;
  if (kind === 'cough') f.immune = [...(f.immune || []), 'cough'];
  if (kind === 'sniffles') f.snifT = 3 * DAY;
  sim.emit('better', { id: f.id, kind, how, x: f.x, y: f.y });
}

// A fly from a town with no larder may have gone off.
export function afterMeal(sim, f) {
  if (sim.town.buildings.some((b) => b.built && b.kind === 'larder')) return;
  const p = (seasonOf(sim.town.day) === 'summer' ? 0.08 : 0.05) * (has(f, 'glutton') ? 1.5 : 1);
  catchIll(sim, f, 'tummy', p);
}

// Into the water: bad water can give a frog pond rot.
export function afterDip(sim, f, pond) {
  const p = dip(sim, f, pond);
  if (p > 0) catchIll(sim, f, 'rot', p);
}

// How fast an ill or weak frog works.
export function healthWork(f) {
  return (f.ill ? ILLS[f.ill.kind].work : 1) * (f.health < 0.3 ? 0.7 : 1);
}

export function healthMood(sim, f) {
  let w = 0;
  if (f.ill) w -= 0.1;
  if (f.health < 0.35) w -= 0.1;
  if (f.wet < 0.2) w -= 0.1;
  if (f.cold) w -= 0.1;
  if (outdoors(f) && f.state !== 'held') {
    // Frogs love the rain. Storms frighten the timid.
    const sky = weatherNow(sim.town);
    if (sky === 'rain') w += 0.06;
    if (sky === 'storm') w += has(f, 'timid') ? -0.12 : has(f, 'brave') ? 0.06 : 0;
  }
  return w;
}

// Where to go for water: the nearest well, or failing that a pond that is not frozen.
// Returns { well } or { pond }, or null when there is nowhere.
export function waterFor(sim, f) {
  const town = sim.town;
  let well = null, wd = Infinity;
  for (const b of town.buildings) {
    if (!b.built || b.kind !== 'well') continue;
    const r = rect(b), d = Math.hypot(r.mx - f.x, r.my - f.y);
    if (d < wd) { well = b; wd = d; }
  }
  if (sim.world.frozen) return well ? { well } : null;
  let pond = null, pd = Infinity;
  for (const p of sim.world.ponds) {
    const d = Math.hypot(p.cx - f.x, p.cy - f.y) - p.rx;
    if (d < pd) { pond = p; pd = d; }
  }
  // In a drought the ponds are mud, and murky water is best left alone: the well is worth the walk.
  if (well && (inDrought(town) || (pond && isMurky(town, pond.id)) || wd < pd + 80)) return { well };
  return { pond };
}

// ---- the clinic ----

export const patientsOf = (b) => b.patients || [];
export const wardFree = (b) => patientsOf(b).length < wardOf(b);
export const needsCare = (f) => !!f.ill || f.health < 0.5;
export function nurseOf(sim, b) {
  for (const id of b.workers) { const n = sim.frogs[id]; if (n && !n.dead && !n.ill && n.state !== 'trip') return n; }
  return null;
}

export function admit(sim, f, b) {
  if (f.ward !== null) discharge(sim, f, true);
  if (!b.patients) b.patients = [];
  b.patients.push(f.id);
  f.ward = b.id;
}

export function discharge(sim, f, quiet = false) {
  const b = f.ward !== null ? buildingById(sim.town, f.ward) : null;
  if (b && b.patients) b.patients = b.patients.filter((id) => id !== f.id);
  f.ward = null;
  if (f.state === 'inside') sim.comeOut(f, b);
  if (!quiet) sim.emit('discharged', { id: f.id, x: f.x, y: f.y });
}

// A patient tucked up in the clinic. The nurse doses it with a herb and it mends.
export function wardTick(sim, f, b, dt) {
  const town = sim.town;
  const nurse = nurseOf(sim, b);
  f.rest = Math.min(1, f.rest + dt / 50);
  f.wet = Math.max(f.wet, 0.6);
  if (f.food < 0.4) {
    if (town.flies > 0) { town.flies--; f.food = Math.min(1, f.food + 0.45); } else if (town.pies > 0) { town.pies--; f.food = 1; }
  }
  if (f.ill) {
    const ill = ILLS[f.ill.kind];
    // Tonic, if there is any, does the work of the herb and much more.
    if (nurse && !f.ill.tonic && town.tonic > 0) {
      town.tonic--;
      f.ill.tonic = f.ill.dosed = true;
      const r = rect(b);
      sim.emit('dose', { id: f.id, b: b.id, tonic: true, x: r.mx, y: r.my });
    }
    if (nurse && ill.herb && !f.ill.dosed && town.herbs > 0) {
      town.herbs--;
      f.ill.dosed = true;
      const r = rect(b);
      sim.emit('dose', { id: f.id, b: b.id, x: r.mx, y: r.my });
    }
    let speed = ill.herb ? (f.ill.dosed ? 1 : nurse ? 0.25 : 0) : (nurse ? 1.4 : 1);
    if (nurse) {
      const level = Math.min(5, 1 + Math.floor((nurse.skill.clinic || 0) / 300));
      speed *= (1 + 0.25 * (level - 1)) * (has(nurse, 'brainy') ? 1.2 : 1);
      nurse.skill.clinic = (nurse.skill.clinic || 0) + dt * (has(nurse, 'brainy') ? 1.4 : 1);
    }
    if (f.ill.tonic) speed *= TONIC;
    f.ill.cure += (dt * speed) / (ill.cure * DAY);
    if (f.ill.cure >= 1) recover(sim, f, 'clinic');
  } else {
    f.health = Math.min(1, f.health + (dt * (nurse ? 1.4 : 0.7)) / DAY);
    if (f.health >= 0.75) discharge(sim, f);
  }
}

// ---- leaving town ----

// The frog has reached the edge of the meadow with its bundle, and is gone.
// `cause` is 'left' for a frog that has had enough, or 'lost' for one that never came back from exploring.
export function depart(sim, f, cause = 'left', words = '{0} packed a bundle and left town.') {
  if (f.carrying !== null) { const body = sim.frogs[f.carrying]; if (body) { body.carrier = null; body.claim = null; } f.carrying = null; }
  sim.quitJob(f);
  sim.leaveHome(f);
  f.site = null; f.nest = null; f.bedPad = -1; f.padNap = false; f.away = false;
  f.dead = { day: sim.town.day, cause, age: Math.floor(ageOf(sim, f)) };
  f.stage = 'dead';
  f.state = 'gone';
  f.act = null; f.errand = null; f.hop = null; f.target = null; f.path = null; f.invite = null;
  if (f.partner !== null) {
    const p = sim.frogs[f.partner];
    if (p && !p.dead && p.partner === f.id) { p.partner = null; p.widowed = f.id; p.grief = Math.max(p.grief || 0, 1.5); p.mourning = null; }
  }
  record(sim, cause, [f.id], words);
  sim.emit(cause, { id: f.id, x: f.x, y: f.y });
}

// Where a leaving frog heads for: the bottom of the meadow, straight below it.
export const wayOut = (sim, f) => { const b = sim.world.bounds; return { x: clamp(f.x, b.minX + 40, b.maxX - 40), y: b.maxY }; };

// ---- every second ----

const CAN_DIE = new Set(['idle', 'act', 'dizzy']);

export function updateHealth(sim, dt) {
  sim.healthT = (sim.healthT || 0) + dt;
  if (sim.healthT < 1) return;
  const step = sim.healthT;
  sim.healthT = 0;
  const town = sim.town, luck = sim.luck;
  const s = season(town), sky = weatherNow(town);
  const wetting = raining(town), snow = snowing(town), drought = inDrought(town), winter = isWinter(town);
  waterTick(sim, step);
  rationTick(sim);
  const now = today(town);
  // Bodies left lying for a day start to spread sickness.
  const foul = sim.here.filter((o) => o.state === 'dead' && now - (o.dead.at ?? o.dead.day) >= 1);

  for (const f of sim.here) {
    if (f.dead) continue;
    if (f.snifT > 0) f.snifT -= step;
    const inside = f.state === 'inside';
    const held = f.state === 'held';
    const sleeping = inside || sleepingOut(f);

    // Skin: wet from the pond or the rain, drying the rest of the time.
    if (f.state === 'swim') {
      const top = drought ? MUD : 1;
      if (f.wet < top) f.wet = Math.min(top, f.wet + (step / SOAK_TIME) * (drought ? 0.4 : 1));
    } else if (f.state === 'pad') f.wet = Math.min(1, f.wet + step / 30);
    else if (wetting && !inside) f.wet = Math.min(1, f.wet + step / 20);
    else if (snow && !inside) f.wet = Math.min(1, f.wet + step / 120);
    else if (!held) {
      const rate = s.dry * (sky === 'heat' ? 2.2 : 1) * (drought ? 1.4 : 1) * (sleeping ? 0.5 : 1) * (inside ? 0.5 : 1) * (f.near?.dew !== undefined ? 0.7 : 1) * (AREAS[areaAt(f.x)].dry || 1);
      f.wet = Math.max(0, f.wet - (step / WET_TIME) * rate);
    }
    if (f.near?.fountain !== undefined && f.wet < 0.6) f.wet = 0.6; // the spray
    if (f.wet <= 0.001) {
      if (!f.dryWarn) { f.dryWarn = true; sim.emit('parched', { id: f.id, x: f.x, y: f.y }); }
      if (!held) hurt(f, (step * 0.5) / DAY, 'dry');
    } else if (f.wet > 0.3) f.dryWarn = false;

    // Cold: a winter night out of doors.
    const chilled = winter && sleepingOut(f);
    if (chilled) {
      hurt(f, ((step * COLD_NIGHT) / NIGHT_SECONDS) * (snow ? 1.4 : 1) * (has(f, 'hardy') ? 0.6 : 1), 'cold');
      if (!f.cold) sim.emit('cold', { id: f.id, x: f.x, y: f.y });
    }
    f.cold = chilled;
    if (sleepingOut(f)) f.outT = (f.outT || 0) + step;

    // Illness runs its course.
    if (f.ill) {
      const ill = ILLS[f.ill.kind];
      f.ill.t += step;
      const frail = f.stage === 'elder' || f.stage === 'froglet';
      const nursed = f.ward !== null && inside;
      const ease = nursed ? (nurseOf(sim, buildingById(town, f.ward) || { workers: [] }) ? 0.3 : 0.7) : inside ? 0.8 : 1; // a warm bed helps a little
      if (!held) hurt(f, (step * (frail && ill.frail ? ill.frail : ill.drain) * ease) / DAY, f.ill.kind);
      // A day in its own bed sees off the sniffles.
      if (f.ill.kind === 'sniffles' && inside && !nursed) {
        f.ill.cure += step / (0.5 * DAY);
        if (f.ill.cure >= 1) recover(sim, f, 'rest');
      }
      if (f.ill) {
        const tough = has(f, 'hardy') ? 0.7 : has(f, 'sickly') ? 1.4 : 1;
        const days = ill.days || (has(f, 'hardy') ? 3 : 0);
        if (days && f.ill.t > days * DAY * tough) recover(sim, f, 'itself');
      }
      if (f.ill && f.ill.kind === 'cough' && !inside && (f.coughT = (f.coughT || 0) - step) <= 0) {
        f.coughT = luck.range(5, 10);
        sim.emit('cough', { id: f.id, x: f.x, y: f.y });
      }
      // Catching illnesses pass to frogs standing close by.
      if (f.ill && ill.reach && !inside) {
        // However packed the town, one frog passes it on no faster than to one neighbour at a time:
        // otherwise a crowd of forty all falls ill in a day, with nobody left to feed it.
        const close = sim.here.filter((o) => o !== f && !o.dead && o.state !== 'inside' && Math.abs(o.x - f.x) <= ill.reach && Math.abs(o.y - f.y) <= ill.reach);
        const each = ill.catching * step * Math.min(1, CROWD / close.length);
        for (const o of close) if (!o.ill) catchIll(sim, o, f.ill.kind, each);
      }
    } else if (f.wet > 0.001 && f.food > 0.25 && !chilled) {
      f.health = Math.min(1, f.health + ((step * MEND) / DAY) * (inside ? 2 : 1));
      if (f.health >= 1) f.harm = null;
    }
    if (foul.length && !inside && foul.some((o) => Math.abs(o.x - f.x) < 160 && Math.abs(o.y - f.y) < 160)) {
      catchIll(sim, f, 'rot', (0.3 * step) / DAY);
    }

    // At the end of its strength.
    if (f.health <= 0) {
      if (inside) {
        if (f.ward !== null) discharge(sim, f, true);
        else sim.comeOut(f, buildingById(town, f.home ?? f.nest));
      }
      if (CAN_DIE.has(f.state)) { die(sim, f, f.hurtBy || 'cold'); continue; }
    }

    // Misery: a grown frog at rock bottom for a whole day packs a bundle and goes.
    if (grown(f) && f.ward === null) {
      if (f.away) {
        if (f.mood > 0.3) { f.away = false; f.glumT = 0; if (f.errand && f.errand.type === 'leave') f.errand = null; sim.emit('stayed', { id: f.id, x: f.x, y: f.y }); }
      } else if (f.mood < GLUM) {
        const before = f.glumT || 0;
        f.glumT = before + step;
        if (before < 0.5 * LEAVE_DAYS * DAY && f.glumT >= 0.5 * LEAVE_DAYS * DAY) sim.emit('restless', { id: f.id, x: f.x, y: f.y });
        // They do not all go at once: when one has given up, the rest hold on a while longer.
        if (f.glumT >= LEAVE_DAYS * DAY && now - (town.gaveUp ?? -9) >= LEAVE_GAP) { town.gaveUp = now; f.away = true; sim.emit('leaving', { id: f.id, x: f.x, y: f.y }); }
      } else if (f.glumT > 0) f.glumT = Math.max(0, f.glumT - 2 * step);
    }
  }

  // Lightning, in a storm: now and then a bolt comes down somewhere in the meadow.
  if (sky === 'storm') {
    if ((sim.boltT = (sim.boltT ?? luck.range(3, 8)) - step) <= 0) {
      sim.boltT = luck.range(7, 14);
      const b = sim.world.bounds;
      strike(sim, luck.range(b.minX, b.maxX), luck.range(b.minY, b.maxY));
    }
  } else sim.boltT = undefined;
}

// A bolt of lightning at (x, y). Any frog right under it is frazzled.
export function strike(sim, x, y) {
  const hit = [];
  for (const f of sim.here) {
    if (f.dead || f.state === 'inside' || f.state === 'held' || f.state === 'air') continue;
    const d = Math.hypot(f.x - x, f.y - y);
    if (d < 45) {
      hurt(f, 0.3, 'lightning');
      f.mood = Math.max(0, f.mood - 0.15);
      if (f.state === 'idle' || f.state === 'act' || f.state === 'hop') {
        f.act = null; f.errand = null; f.hop = null; f.z = 0;
        f.state = 'dizzy';
        f.t = 2.6;
      }
      f.sqV += 4;
      hit.push(f.id);
    } else if (d < 260) f.sqV += 1.5;
  }
  sim.emit('lightning', { x, y, hit });
}

// At dawn: what the night did. A night out of doors may bring on the sniffles, and
// catching illnesses pass between frogs under one roof.
export function nightToll(sim, snowed) {
  const s = season(sim.town);
  for (const f of sim.here) {
    if (f.dead) continue;
    const out = (f.outT || 0) > 30;
    f.outT = 0;
    if (out) catchIll(sim, f, 'sniffles', s.rough * (snowed ? 1.3 : 1));
    else if (isWinter(sim.town)) catchIll(sim, f, 'sniffles', 0.02);
  }
  for (const b of sim.town.buildings) {
    if (!b.built || !KINDS[b.kind].beds) continue;
    const here = sim.here.filter((f) => !f.dead && f.state === 'inside' && f.ward === null && (f.home === b.id || f.nest === b.id));
    for (const sick of here) {
      if (!sick.ill || !ILLS[sick.ill.kind].house) continue;
      for (const o of here) if (o !== sick) catchIll(sim, o, sick.ill.kind, ILLS[sick.ill.kind].house);
    }
  }
}
