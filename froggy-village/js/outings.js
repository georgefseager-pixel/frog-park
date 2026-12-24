// What frogs do for the fun of it, or the good of it, in their own time: lessons at the
// school, music at the bandstand of an evening, and leaping off the diving board.
// Nothing here draws or touches the page.
import { KINDS, rect, spot, buildingById, dayFrac, isWorkTime, isLunch, WORK_TO, speedOf, gainAt } from './town.js';
import { pondAngle, pondEdge, pondDepth } from './world.js';
import { weatherNow, inDrought } from './seasons.js';
import { grown } from './lives.js';
import { has } from './social.js';

export const SCHOOLING = 90;     // seconds of lessons that make a scholar
const LESSON = [30, 45], PLAYTIME = [5, 12];
const BAND_TO = 0.715;          // the band packs up just before bed
const BAND = 3;                 // players in the band
const HEARERS = 26;             // the most that will crowd round one bandstand
const DIVE_GAP = [70, 150];

const builtOf = (sim, kind) => sim.town.buildings.filter((b) => b.built && b.kind === kind);
const middle = (b) => { const r = rect(b); return { x: r.mx, y: r.my }; };
const dist = (f, b) => { const m = middle(b); return Math.hypot(m.x - f.x, m.y - f.y); };
const closest = (f, list) => list.reduce((a, b) => (!a || dist(f, b) < dist(f, a) ? b : a), null);
// The frogs at something, or on their way to it.
const at = (sim, b, type) => sim.here.filter((o) => !o.dead && ((o.act && o.act.type === type && o.act.b === b.id) || (o.errand && o.errand.type === type && o.errand.b === b.id)));

// ---- the school ----

// (Lessons carry on while the teacher pops out for a fly.)
export const teacherOf = (sim, b) => b.workers.map((id) => sim.frogs[id]).find((o) => o && !o.dead && !o.ill && o.state !== 'trip') || null;
export const seatsOf = (b) => gainAt(b, 'seats', KINDS.school.seats);
export const pupilsOf = (sim, b) => at(sim, b, 'lesson');

// ---- the café ----

// A café with a cook, if it is handy enough to beat the nearest larder.
export function cafeFor(sim, f, store) {
  const all = builtOf(sim, 'cafe').filter((b) => b.workers.some((id) => sim.frogs[id] && !sim.frogs[id].dead));
  const cafe = closest(f, all);
  return cafe && dist(f, cafe) < (store ? dist(f, store) : 0) + 420 ? cafe : null;
}
// A cooked fly fills a frog further, and is a treat.
export const mealAt = (b) => ({ fill: gainAt(b, 'fill', 0.6), fun: 0.18 });

// ---- the diving board ----

// Which way the board points, and where a diver goes in: the nearest water.
export function boardOf(world, b) {
  const m = middle(b);
  let best = null, bestD = Infinity;
  for (const p of world.ponds) {
    const e = pondEdge(p, pondAngle(p, m.x, m.y), 1), d = pondDepth(p, m.x, m.y) > 0 ? 0 : Math.hypot(e.x - m.x, e.y - m.y);
    if (d < bestD) { best = p; bestD = d; }
  }
  if (!best) return null;
  const dir = Math.atan2(best.cx - m.x, best.cy - m.y), ux = Math.sin(dir), uy = Math.cos(dir);
  // The first good deep spot along that line.
  let far = 60;
  while (far < 260 && pondDepth(best, m.x + ux * far, m.y + uy * far) < 0.3) far += 8;
  return { dir, ux, uy, x: m.x, y: m.y, pond: best, near: bestD, far };
}
export const BOARD_HIGH = [34, 44, 56];

// ---- deciding ----

// Something to go and do, for a frog with time on its hands: { type, b, at, slot }, or null.
export function outing(sim, f) {
  const town = sim.town, rng = sim.rng, day = dayFrac(town);
  if (f.ill || f.carrying !== null || f.food < 0.3 || (sim.raid && sim.raid.stage === 'on')) return null;
  const sky = weatherNow(town), wet = sky === 'rain' || sky === 'storm' || sky === 'snow';

  // Froglets go to school while there is a teacher.
  if (f.stage === 'froglet' && !f.taught && isWorkTime(town) && !isLunch(town) && (f.playT || 0) <= sim.time) {
    const b = closest(f, builtOf(sim, 'school').filter((s) => teacherOf(sim, s) && at(sim, s, 'lesson').length < seatsOf(s)));
    if (b) {
      const used = new Set(at(sim, b, 'lesson').map((o) => (o.act?.type === 'lesson' ? o.act.slot : o.errand.slot)));
      let slot = 0; while (used.has(slot)) slot++;
      return { type: 'lesson', b, at: spot(b, 'seat', slot), slot };
    }
  }

  // Music in the evening, when the work is done.
  if (day >= WORK_TO && day < BAND_TO - 0.02 && !wet && f.bandDay !== town.day) {
    const b = closest(f, builtOf(sim, 'band').filter((s) => dist(f, s) < gainAt(s, 'reach', KINDS.band.hear)));
    if (b) {
      f.bandDay = town.day;
      const here = at(sim, b, 'play');
      if (here.length < BAND && grown(f)) {
        const used = new Set(here.map((o) => (o.act?.type === 'play' ? o.act.slot : o.errand.slot)));
        let slot = 0; while (used.has(slot)) slot++;
        return { type: 'play', b, at: spot(b, 'work', slot), slot };
      }
      const n = at(sim, b, 'listen').length;
      if (n < HEARERS) {
        const m = middle(b), a = (0.12 + 0.76 * (((n * 5) % 9) / 8)) * Math.PI, r = 84 + Math.floor(n / 9) * 27 + rng.range(-5, 5);
        const p = sim.clearSpot(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.85);
        return { type: 'listen', b, at: { x: p.x, y: p.y, face: m } };
      }
    }
  }

  // Off the diving board and into the pond.
  if (!wet && !sim.world.frozen && !inDrought(town) && grown(f) && f.stage !== 'elder' && day < BAND_TO && (f.diveT || 0) <= sim.time) {
    const b = closest(f, builtOf(sim, 'board').filter((s) => dist(f, s) < 600 && at(sim, s, 'dive').length < 2));
    if (b) {
      f.diveT = sim.time + rng.range(...DIVE_GAP);
      if (rng.chance(0.6)) {
        const B = boardOf(sim.world, b);
        return { type: 'dive', b, at: { x: B.x - B.ux * 34, y: B.y - B.uy * 34, face: { x: B.x, y: B.y } } };
      }
    }
  }
  return null;
}

// Arrived there. Returns what to get on with, or null if it is over or there is no room.
export function settle(sim, f, e, b) {
  if (!b || !b.built) return null;
  if (e.type === 'lesson') return teacherOf(sim, b) ? { type: 'lesson', b: b.id, slot: e.slot, t: sim.rng.range(...LESSON) } : null;
  if (e.type === 'play') return { type: 'play', b: b.id, slot: e.slot, beat: sim.rng.range(0.2, 1) };
  if (e.type === 'listen') return { type: 'listen', b: b.id, beat: sim.rng.range(0, 1) };
  if (e.type === 'dive') return at(sim, b, 'dive').some((o) => o !== f && o.act?.type === 'dive') ? null : { type: 'dive', b: b.id, t: 0 };
  return null;
}
export const OUTINGS = new Set(['lesson', 'play', 'listen', 'dive']);

// Getting on with it. Returns true while it goes on, false when it is done.
export function outingAct(sim, f, dt) {
  const a = f.act, b = buildingById(sim.town, a.b), rng = sim.rng;
  if (!b || !b.built) return false;
  if (a.type === 'lesson') {
    const teacher = teacherOf(sim, b);
    if (!teacher || !isWorkTime(sim.town) || (a.t -= dt) <= 0) { f.playT = sim.time + rng.range(...PLAYTIME); f.fun = Math.min(1, f.fun + 0.1); return false; }
    f.school = (f.school || 0) + dt * speedOf(b) * (has(f, 'brainy') ? 1.4 : 1) * (1 + 0.12 * Math.floor((teacher.skill.school || 0) / 300));
    if (rng.chance(dt * 0.12)) { f.sqV += 1.6; sim.emit('lesson', { id: f.id, b: b.id, x: f.x, y: f.y }); }
    if (f.school >= SCHOOLING) {
      f.taught = true;
      f.joy = 2.5;
      sim.emit('taught', { id: f.id, b: b.id, x: f.x, y: f.y });
      return false;
    }
    return true;
  }
  if (a.type === 'play' || a.type === 'listen') {
    if (dayFrac(sim.town) >= BAND_TO || (sim.raid && sim.raid.stage === 'on')) return false;
    const band = a.type === 'play' || sim.here.some((o) => o.act && o.act.type === 'play' && o.act.b === b.id);
    if (band) f.fun = Math.min(0.75, f.fun + dt * 0.035);
    if ((a.beat -= dt) <= 0) {
      a.beat += a.type === 'play' ? 0.5 : 1;
      if (band) f.sqV += a.type === 'play' ? 1.5 : 1.1;
      if (a.type === 'play' && a.slot === 0) sim.emit('band', { b: b.id, n: (a.n = (a.n || 0) + 1), x: f.x, y: f.y });
    }
    return true;
  }
  // The dive: up the ladder, along the board, two good bounces, and away.
  const B = boardOf(sim.world, b), high = gainAt(b, 'high', BOARD_HIGH[0]);
  if (!B || sim.world.frozen) { f.z = 0; return false; }
  a.t += dt;
  const along = (d) => { f.x = B.x + B.ux * d; f.y = B.y + B.uy * d; };
  f.dirGoal = B.dir;
  if (a.t < 0.9) { along(-34); f.z = high * Math.min(1, a.t / 0.8); return true; }
  if (a.t < 1.5) { along(-34 + 68 * ((a.t - 0.9) / 0.6)); f.z = high; return true; }
  if (a.t < 2.7) {
    // Bouncing on the tip.
    const u = ((a.t - 1.5) % 0.6) / 0.6, n = Math.floor((a.t - 1.5) / 0.6);
    along(34);
    f.z = high + (14 + n * 14) * 4 * u * (1 - u);
    if (a.n !== n) { a.n = n; f.sqV += 3; sim.emit('boing', { id: f.id, x: f.x, y: f.y }); }
    return true;
  }
  along(34);
  f.act = null; f.errand = null; f.path = null;
  f.state = 'hop';
  f.hop = { sx: f.x, sy: f.y, tx: B.x + B.ux * B.far, ty: B.y + B.uy * B.far, t: 0, dur: 0.75 + high * 0.006, h: 26 + high * 0.7, z0: high, crouched: true, dive: gainAt(b, 'fun', 0.4) };
  f.target = { x: f.hop.tx, y: f.hop.ty };
  sim.emit('dive', { id: f.id, x: f.x, y: f.y });
  return true;
}
