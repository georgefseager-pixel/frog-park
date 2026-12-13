// Frogs getting on, or not, with each other: their traits, who likes whom, and the
// little things they get up to together in their own time. Nothing here draws.
import { clamp } from './rng.js';
import { ragThrow } from './ragdoll.js';
import { wallAt, dayFrac, WORK_TO, BED_AT, isLunch } from './town.js';
import { pondAt } from './world.js';
import { canPair, pairUp } from './lives.js';

// ---- traits ----

export const TRAITS = {
  brave: 'Brave', timid: 'Timid', hardworker: 'Hard worker', lazy: 'Lazy',
  romantic: 'Romantic', glutton: 'Glutton', hardy: 'Hardy', sickly: 'Sickly',
  clumsy: 'Clumsy', cheerful: 'Cheerful', grumpy: 'Grumpy', brainy: 'Brainy',
};
export const OPPOSITE = {
  brave: 'timid', timid: 'brave', hardworker: 'lazy', lazy: 'hardworker',
  hardy: 'sickly', sickly: 'hardy', cheerful: 'grumpy', grumpy: 'cheerful',
};

// Two different traits that do not contradict each other.
export function pickTraits(rng) {
  const all = Object.keys(TRAITS);
  const first = rng.pick(all);
  const second = rng.pick(all.filter((t) => t !== first && t !== OPPOSITE[first]));
  return [first, second];
}

export const has = (f, trait) => !!f.traits && f.traits.includes(trait);

// ---- liking ----

const FRIENDS = 0.4, FOES = -0.3;
const key = (a, b) => (a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`);
export const liking = (sim, a, b) => sim.bonds[key(a, b)] || 0;

export function changeLiking(sim, a, b, by) {
  const k = key(a, b), before = sim.bonds[k] || 0;
  const after = clamp(before + by, -1, 1);
  sim.bonds[k] = Math.round(after * 1000) / 1000;
  const at = { a: a.id, b: b.id, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  if (before < FRIENDS && after >= FRIENDS) sim.emit('friends', at);
  if (before > FOES && after <= FOES) sim.emit('fallout', at);
}

// Who this frog likes most and least, for its card.
export function friendsOf(sim, f) {
  const others = sim.frogs.filter((o) => o !== f && !o.dead).map((o) => ({ o, like: liking(sim, f, o) }));
  return {
    friends: others.filter((x) => x.like >= FRIENDS).sort((p, q) => q.like - p.like).map((x) => x.o),
    foes: others.filter((x) => x.like <= FOES).sort((p, q) => p.like - q.like).map((x) => x.o),
  };
}

// How well two personalities go together, from -1 to 1. It never changes, so the same
// pair tends to drift the same way however often they meet.
export function chemistry(a, b) {
  let c = 0;
  for (const t of a.traits || []) if (has(b, t)) c += 0.45;
  const pair = (x, y) => (has(a, x) && has(b, y)) || (has(a, y) && has(b, x));
  if (pair('cheerful', 'grumpy')) c -= 0.55;
  if (pair('hardworker', 'lazy')) c -= 0.45;
  if (pair('brave', 'timid')) c -= 0.15;
  if (pair('romantic', 'cheerful')) c += 0.2;
  if (has(a, 'cheerful') || has(b, 'cheerful')) c += 0.15;
  if (has(a, 'grumpy') || has(b, 'grumpy')) c -= 0.2;
  return clamp(c, -1, 1);
}

// ---- the things frogs do together ----

// gap: how far apart they stand, in frog units.  dur: seconds.  fun: how much fun it is.
// like: how much it brings them closer (or pushes them apart).
const ACTS = {
  chat: { gap: 38, dur: [4, 7], fun: 0.05, like: 0.1 },
  highfive: { gap: 31, dur: [1.8, 1.8], fun: 0.06, like: 0.12 },
  hug: { gap: 20, dur: [2.6, 3.4], fun: 0.08, like: 0.14 },
  dance: { gap: 40, dur: [4, 6], fun: 0.14, like: 0.12 },
  leapfrog: { gap: 27, dur: [4.2, 4.2], fun: 0.16, like: 0.11 },
  chase: { gap: 38, dur: [4, 6], fun: 0.14, like: 0.1 },
  duet: { gap: 38, dur: [3.6, 5.4], fun: 0.1, like: 0.1 },
  squabble: { gap: 34, dur: [2.8, 4], fun: -0.12, like: -0.2 },
  // Love: a serenade and a gift of a fly, and the player's blind dates.
  court: { gap: 34, dur: [6, 7], fun: 0.12, like: 0.1 },
  date: { gap: 32, dur: [2.4, 2.4], fun: 0.04, like: 0 },
};
export const ACT_KINDS = Object.keys(ACTS);

// What `a` feels like doing with `b`: a weight for each kind of get-together.
export function choices(sim, a, b) {
  const like = liking(sim, a, b);
  const A = (t) => (has(a, t) ? 1 : 0), B = (t) => (has(b, t) ? 1 : 0);
  const sad = b.mood < 0.35 ? 1 : 0;
  const pos = (x) => Math.max(0, x);
  return {
    chat: 3 + 0.6 * A('brainy') - 0.6 * A('timid'),
    highfive: pos(0.7 + like * 1.2 + 0.5 * A('cheerful') + 0.3 * A('brave') - 0.4 * A('grumpy')),
    hug: like > 0.2 || (sad && (A('cheerful') || A('romantic')))
      ? pos(0.5 + like * 2 + A('romantic') + 0.6 * A('cheerful') + 1.5 * sad - 0.8 * A('grumpy'))
      : 0,
    dance: pos(0.4 + A('cheerful') + 0.5 * B('cheerful') + 0.4 * A('romantic') + like * 0.8 - 0.4 * A('lazy') - 0.5 * A('grumpy') - 0.3 * A('timid')),
    leapfrog: pos(0.6 + 0.7 * A('brave') + 0.3 * A('cheerful') - 0.5 * A('lazy') - 0.4 * A('timid') + like * 0.5),
    chase: pos(0.6 + 0.4 * A('cheerful') + 0.2 * A('brave') - 0.5 * A('lazy') + like * 0.4),
    duet: pos(0.4 + 0.9 * A('romantic') + 0.3 * A('cheerful') + 0.3 * B('romantic') + like * 0.4),
    squabble: pos(0.12 + 1.4 * A('grumpy') + 0.6 * B('grumpy') + (like < -0.2 ? 1.5 - like * 2 : 0)
      + (a.food < 0.3 ? 0.6 : 0) + (a.rest < 0.2 ? 0.5 : 0) - 0.3 * A('cheerful') - 0.4 * A('timid') - (like > 0.5 ? 0.1 : 0)),
    // Two single, unrelated grown-ups who like each other and are in good spirits may court.
    // Romantics fall in love sooner.
    court: like >= (A('romantic') ? 0.22 : 0.34) && a.mood > 0.4 && b.mood > 0.4 && canPair(sim, a, b)
      ? 1.2 + 2 * A('romantic') + B('romantic') + like * 3
      : 0,
    date: 0,
  };
}

// How keen a frog is to seek out company at all.
function sociable(f) {
  let k = 1;
  if (has(f, 'cheerful')) k *= 1.5;
  if (has(f, 'romantic')) k *= 1.2;
  if (has(f, 'timid')) k *= 0.6;
  if (has(f, 'lazy')) k *= 0.8;
  if (has(f, 'grumpy')) k *= 0.85;
  return k * (0.6 + 0.6 * f.mood);
}

// Free to be asked over: standing about, or at work (it can down tools for a moment),
// and not desperate for food or sleep.
function free(sim, f) {
  const about = ((f.state === 'idle' || f.state === 'hop') && !f.errand) || (f.state === 'act' && f.act && f.act.type === 'work');
  // A frog the player has just sent to a building site is not to be called away from it.
  return about && f.site === null && !f.invite && (f.socialT || 0) <= 0 && f.food > 0.3 && f.rest > 0.12;
}

const SEEK = 0.75;    // chance an idle frog with spare time goes to find company
const REACH = 420;    // how far it will go to find it

// Called when a frog has nothing it needs to do. Maybe it goes to see someone.
export function maybeSocialise(sim, f) {
  const rng = sim.rng;
  if ((f.socialT || 0) > 0) return false;
  // A quick wave to a friend nearby, without stopping.
  const near = sim.frogs.find((o) => o !== f && !o.dead && o.state !== 'inside' && Math.hypot(o.x - f.x, o.y - f.y) < 110 && liking(sim, f, o) > 0.2);
  if (near && rng.chance(0.25)) {
    f.wave = 1.6;
    f.dirGoal = Math.atan2(near.x - f.x, near.y - f.y);
    f.t = 1.3;
    sim.emit('greet', { id: f.id, x: f.x, y: f.y });
    return true;
  }
  // After work and before bed is the time for seeing friends.
  const frac = dayFrac(sim.town);
  const evening = (frac >= WORK_TO && frac < BED_AT) || isLunch(sim.town);
  if (!rng.chance(Math.min(1, SEEK * sociable(f) * (evening ? 1.8 : 1)))) return false;
  const options = [];
  let total = 0;
  for (const o of sim.frogs) {
    if (o === f || !free(sim, o)) continue;
    const d = Math.hypot(o.x - f.x, o.y - f.y);
    if (d > REACH) continue;
    // Friends seek each other out; grumps go looking for trouble with frogs they dislike.
    const like = liking(sim, f, o);
    let w = (1 + Math.max(-0.8, like * 1.5)) * (1.2 - d / REACH);
    if (o.id === f.partner) w += 1.5;
    // A crush: a single frog goes out of its way to see the one it is sweet on.
    else if (like > 0.2 && canPair(sim, f, o)) w += 0.8 + like * 3 + (has(f, 'romantic') ? 1 : 0);
    if (has(f, 'grumpy') && like < -0.2) w += 0.6;
    if (w <= 0) continue;
    options.push([o, w]);
    total += w;
  }
  if (!options.length) return false;
  let r = rng() * total;
  const [other] = options.find(([, w]) => (r -= w) <= 0) || options[options.length - 1];
  return invite(sim, f, other);
}

// The frog heads over to another, which waits and waves. What they do when they
// meet is chosen now, from the mix of their natures and how they get on.
export function invite(sim, f, o, kind = null, wait = 0.1) {
  const rng = sim.rng;
  if (!kind) {
    const w = choices(sim, f, o);
    let total = 0;
    for (const k of ACT_KINDS) total += w[k];
    let r = rng() * total;
    kind = ACT_KINDS.find((k) => (r -= w[k]) <= 0) || 'chat';
  }
  const gap = ACTS[kind].gap * (f.size + o.size) / 2;
  // Meet on the near side of the other frog, or round to one side if that is wet or walled.
  const base = Math.atan2(f.y - o.y, f.x - o.x);
  let spotAt = null;
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4, Math.PI]) {
    const a = base + turn;
    const s = { x: o.x + Math.cos(a) * gap, y: o.y + Math.sin(a) * gap };
    if (!pondAt(sim.world, s.x, s.y) && !wallAt(sim.town, s.x, s.y, 10) && sim.onMeadow(s.x, s.y)) { spotAt = s; break; }
  }
  if (!spotAt) return false;
  f.errand = { type: 'social', b: null, x: spotAt.x, y: spotAt.y, face: { x: o.x, y: o.y }, with: o.id, kind };
  f.errandT = 0;
  f.dodge = 0;
  f.sit = false;
  f.target = { x: spotAt.x, y: spotAt.y };
  f.path = null;
  if (o.state === 'act') {
    // Called away from work: it takes its break now.
    sim.idle(o, 1);
    o.breakT = Math.max(o.breakT || 0, 12);
  }
  o.invite = { by: f.id, until: sim.time + 14 };
  o.sit = false;
  o.t = Math.max(o.t, 1);
  o.dirGoal = Math.atan2(f.x - o.x, f.y - o.y);
  o.wave = 1.2;
  sim.nextHop(f, wait);
  return true;
}

// The invited frog keeps waiting while its visitor is still on the way.
export function stillWaiting(sim, f) {
  const inv = f.invite;
  if (!inv) return false;
  const by = sim.frogs[inv.by];
  const coming = by && by.errand && by.errand.type === 'social' && by.errand.with === f.id;
  if (!coming || sim.time > inv.until) { f.invite = null; return false; }
  f.dirGoal = Math.atan2(by.x - f.x, by.y - f.y);
  f.t = 0.4;
  return true;
}

// The visitor has arrived: if the other frog is still there, they begin.
export function meet(sim, f, e) {
  const o = sim.frogs[e.with];
  if (!o || o.state !== 'idle' || !o.invite || o.invite.by !== f.id) {
    if (o && o.invite && o.invite.by === f.id) o.invite = null;
    sim.idle(f, 0.4);
    return;
  }
  o.invite = null;
  begin(sim, f, o, e.kind);
}

// Starts a get-together straight away, with both frogs where they stand.
export function begin(sim, f, o, kind) {
  const rng = sim.rng;
  const spec = ACTS[kind];
  const dur = rng.range(spec.dur[0], spec.dur[1]);
  const shared = { kind, t: 0, dur, gap: spec.gap * (f.size + o.size) / 2, step: 0, next: 0, talker: f.id };
  if (kind === 'chase' && !roomToRun(sim, f, o)) shared.kind = kind = 'chat';
  if (kind === 'date') {
    // Whether they click is down to how they get on, their natures and their spirits.
    const p = clamp(0.35 + liking(sim, f, o) * 0.5 + chemistry(f, o) * 0.35 + 0.15 * (has(f, 'romantic') + has(o, 'romantic'))
      + (Math.min(f.mood, o.mood) - 0.5) * 0.4, 0.1, 0.9);
    shared.click = rng.chance(p);
  }
  sim.startAct(f, { type: 'social', with: o.id, lead: true, ...shared }, o);
  sim.startAct(o, { type: 'social', with: f.id, lead: false, ...shared }, f);
  if (kind === 'leapfrog') {
    // Line up one behind the other, both facing the way they will go.
    const d = Math.atan2(o.x - f.x, o.y - f.y);
    f.dirGoal = o.dirGoal = d;
    f.act.dx = Math.sin(d); f.act.dy = Math.cos(d);
  }
  if (kind === 'chase') {
    f.act.cx = (f.x + o.x) / 2; f.act.cy = (f.y + o.y) / 2;
    f.act.ang = Math.atan2(f.y - f.act.cy, f.x - f.act.cx);
  }
  sim.emit('social', { kind, a: f.id, b: o.id, x: (f.x + o.x) / 2, y: (f.y + o.y) / 2 });
}

// A circle of open grass for a game of tag.
function roomToRun(sim, f, o) {
  const cx = (f.x + o.x) / 2, cy = (f.y + o.y) / 2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, x = cx + Math.cos(a) * 46, y = cy + Math.sin(a) * 46;
    if (pondAt(sim.world, x, y) || wallAt(sim.town, x, y, 12) || !sim.onMeadow(x, y)) return false;
  }
  return true;
}

// ---- while they are together ----

const face = (f, x, y) => { f.dirGoal = Math.atan2(x - f.x, y - f.y); };

// Each tick, for each of the pair. The lead frog runs the shared timing for both.
export function updateSocial(sim, f, dt) {
  const a = f.act, o = sim.frogs[a.with];
  if (!o || o.state !== 'act' || !o.act || o.act.type !== 'social' || o.act.with !== f.id) {
    // The other one was picked up, knocked over or wandered off.
    f.z = 0;
    f.socialT = 12;
    sim.idle(f, 0.5);
    return;
  }
  if (!a.lead) return;
  const b = o.act;
  a.t += dt; b.t = a.t;
  const t = a.t, rng = sim.rng;
  const mid = { x: (f.x + o.x) / 2, y: (f.y + o.y) / 2 };

  // Standing pairs face each other and settle at the right distance.
  if (a.kind !== 'leapfrog' && a.kind !== 'chase') {
    face(f, o.x, o.y); face(o, f.x, f.y);
    const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy) || 1;
    const want = a.gap, k = Math.min(1, dt * 4);
    if (Math.abs(d - want) > 1) {
      const x = o.x + (dx / d) * (d + (want - d) * k), y = o.y + (dy / d) * (d + (want - d) * k);
      if (!pondAt(sim.world, x, y) && !wallAt(sim.town, x, y, 8)) { f.x = x; f.y = y; }
    }
  }

  switch (a.kind) {
    case 'chat':
      // They take turns to talk.
      if (t >= a.next) {
        a.next = t + rng.range(1, 1.9);
        a.talker = a.step++ % 2 === 0 ? f.id : o.id;
        if (rng.chance(0.3)) { const who = a.talker === f.id ? f : o; who.sqV += 1.2; }
      }
      a.talking = a.talker === f.id; b.talking = a.talker === o.id;
      break;
    case 'highfive':
      a.up = b.up = t > 0.4 && t < 1.15;
      if (a.step === 0 && t > 0.95) {
        a.step = 1;
        f.sqV += 2; o.sqV += 2;
        sim.emit('clap', { x: mid.x, y: mid.y });
      }
      break;
    case 'hug':
      if (a.step === 0 && t > 0.35) {
        a.step = 1;
        f.sqV += 1.6; o.sqV += 1.6;
        sim.emit('hug', { a: f.id, b: o.id, x: mid.x, y: mid.y });
      }
      break;
    case 'dance': {
      // Bouncing in turn, with a twirl every so often.
      f.z = Math.abs(Math.sin(t * 6.2)) * 12;
      o.z = Math.abs(Math.sin(t * 6.2 + Math.PI / 2)) * 12;
      const spin = Math.max(0, Math.sin(t * 1.7)) ** 6 * 12 * dt;
      f.dirGoal += spin; o.dirGoal -= spin;
      if (t >= a.next) { a.next = t + 1.2; sim.emit('note', { x: mid.x, y: mid.y }); }
      break;
    }
    case 'leapfrog': leapfrog(sim, f, o, dt); break;
    case 'chase': {
      // Round and round: the lead frog chases the other.
      const w = 2.5 * (1 + 0.3 * Math.sin(t * 1.3));
      a.ang += w * dt;
      const r = 40;
      for (const [frog, lag] of [[o, 0], [f, -0.95]]) {
        const ang = a.ang + lag;
        const x = a.cx + Math.cos(ang) * r, y = a.cy + Math.sin(ang) * r;
        const k = Math.min(1, dt * (t < 0.6 ? 4 : 12));
        frog.x += (x - frog.x) * k; frog.y += (y - frog.y) * k;
        frog.dirGoal = Math.atan2(-Math.sin(ang), Math.cos(ang));
        frog.z = Math.abs(Math.sin(t * 9 + lag * 2)) * 8;
      }
      if (t >= a.next) { a.next = t + 1.4; sim.emit('giggle', { x: mid.x, y: mid.y, pitch: rng.chance(0.5) ? f.pitch : o.pitch }); }
      break;
    }
    case 'duet':
      // A croak each, in turn.
      if (t >= a.next) {
        a.next = t + 0.85;
        sim.croak(a.step++ % 2 === 0 ? f : o);
        if (a.step % 2 === 0) sim.emit('note', { x: mid.x, y: mid.y });
      }
      break;
    case 'court':
      // A serenade, a gift of a fly, then a shy wait for an answer.
      if (t < 3.2 && t >= a.next) {
        a.next = t + 0.8;
        sim.croak(f);
        sim.emit('note', { x: mid.x, y: mid.y });
      }
      if (a.step === 0 && t > 3.6) {
        a.step = 1;
        a.gift = b.gift = sim.town.flies > 0;
        if (a.gift) { sim.town.flies--; sim.emit('gift', { a: f.id, b: o.id, x: mid.x, y: mid.y }); }
        o.sqV += 1.5;
      }
      break;
    case 'date':
      if (a.step === 0 && t > 1.1) {
        a.step = 1;
        if (a.click) {
          f.sqV += 2; o.sqV += 2;
          sim.emit('hug', { a: f.id, b: o.id, x: mid.x, y: mid.y });
        } else {
          // Not a match: a slap, and the matchmade frog reels.
          a.slap = b.slap = true;
          slap(sim, o, f);
          return;
        }
      }
      break;
    case 'squabble':
      f.z = Math.abs(Math.sin(t * 11)) * 2.5;
      o.z = Math.abs(Math.sin(t * 11 + 1)) * 2.5;
      if (t >= a.next) { a.next = t + rng.range(0.5, 0.9); sim.emit('grumble', { x: mid.x, y: mid.y, pitch: a.step++ % 2 ? f.pitch : o.pitch }); }
      break;
    default:
  }
  if (t >= a.dur) finish(sim, f, o);
}

// One frog crouches and the other vaults over it, then the other way round.
function leapfrog(sim, f, o, dt) {
  const a = f.act, b = o.act;
  const JUMP = 1.4, AIR = 0.62;
  const n = Math.floor(a.t / JUMP), u = (a.t % JUMP) / JUMP * JUMP;
  if (n >= 3) { f.z = o.z = 0; return; }
  const jumper = n % 2 === 0 ? f : o, under = jumper === f ? o : f;
  if (a.step <= n) {
    // A new jump: from behind the crouching frog to as far in front of it.
    a.step = n + 1;
    const from = { x: jumper.x, y: jumper.y };
    const to = { x: under.x + a.dx * a.gap, y: under.y + a.dy * a.gap };
    if (pondAt(sim.world, to.x, to.y) || wallAt(sim.town, to.x, to.y, 10) || !sim.onMeadow(to.x, to.y)) { a.dur = a.t; return; }
    a.from = from; a.to = to;
    a.jumper = jumper.id;
  }
  const jA = jumper.act, uA = under.act;
  uA.crouch = true; jA.crouch = false;
  const s = clamp((u - 0.3) / AIR, 0, 1);
  jumper.x = a.from.x + (a.to.x - a.from.x) * s;
  jumper.y = a.from.y + (a.to.y - a.from.y) * s;
  jumper.z = Math.sin(s * Math.PI) * 44 * jumper.size;
  jA.flying = s > 0 && s < 1;
  under.z = 0;
  if (u > 0.3 && !jA.took) { jA.took = true; jumper.sqV += 2.4; }
  if (s >= 1 && jA.took) { jA.took = false; jumper.sqV += 3; sim.emit('boing', { x: jumper.x, y: jumper.y, strength: 0.35 }); }
  b.flying = o === jumper ? jA.flying : false;
}

// They part, a little closer or a little further apart than before.
function finish(sim, f, o) {
  const rng = sim.rng, a = f.act, spec = ACTS[a.kind];
  const chem = chemistry(f, o);
  changeLiking(sim, f, o, spec.like + chem * 0.08 + rng.range(-0.05, 0.05));
  for (const frog of [f, o]) {
    frog.fun = clamp(frog.fun + spec.fun * (spec.fun > 0 && has(frog, 'grumpy') ? 0.5 : 1), 0, 0.35);
    frog.socialT = rng.range(8, 22) * (has(frog, 'cheerful') ? 0.6 : has(frog, 'timid') ? 1.5 : 1);
    frog.z = 0;
  }
  if (a.kind === 'hug' && o.mood < 0.4) o.mood = Math.min(1, o.mood + 0.12); // a hug helps
  if (a.kind === 'court') {
    const p = clamp(0.3 + liking(sim, f, o) * 0.6 + 0.2 * has(f, 'romantic') + 0.1 * has(o, 'romantic') + (a.gift ? 0.1 : 0), 0.1, 0.9);
    if (canPair(sim, f, o) && rng.chance(p)) pairUp(sim, f, o);
    else sim.emit('shrug', { a: f.id, b: o.id, x: o.x, y: o.y });
  }
  if (a.kind === 'date' && a.click && canPair(sim, f, o)) pairUp(sim, f, o);
  if (a.kind === 'squabble') {
    // It may end in a shove from the crosser of the two, which sends the other flying.
    const bully = has(o, 'grumpy') && !has(f, 'grumpy') ? o : f, victim = bully === f ? o : f;
    const p = 0.3 + 0.3 * (has(bully, 'grumpy') ? 1 : 0) + 0.15 * (has(bully, 'brave') ? 1 : 0) - 0.15 * (has(bully, 'timid') ? 1 : 0);
    sim.idle(f, rng.range(0.3, 0.8));
    sim.idle(o, rng.range(0.3, 0.8));
    if (rng.chance(p)) {
      const dx = victim.x - bully.x, dy = victim.y - bully.y, d = Math.hypot(dx, dy) || 1;
      sim.loosen(victim);
      victim.knockT = 0.4;
      victim.sqV += 2;
      ragThrow(victim.rag, (dx / d) * 150, (dy / d) * 150, 190, rng.range(4, 7) * (rng.chance(0.5) ? 1 : -1), 0.3);
      bully.sqV += 2;
      sim.emit('shove', { a: bully.id, b: victim.id, x: victim.x, y: victim.y, pitch: victim.pitch });
    }
    // The pair stomp off away from each other.
    for (const [me, them] of [[f, o], [o, f]]) {
      if (me.state !== 'idle') continue;
      const dx = me.x - them.x, dy = me.y - them.y, d = Math.hypot(dx, dy) || 1;
      me.target = sim.clampToMeadow({ x: me.x + (dx / d) * 120, y: me.y + (dy / d) * 120 });
      me.path = null;
      sim.nextHop(me, rng.range(0.1, 0.4));
    }
    return;
  }
  sim.idle(f, rng.range(0.4, 1.2));
  sim.idle(o, rng.range(0.4, 1.2));
  if (spec.fun >= 0.08) { f.joy = 1; o.joy = 1; }
}

// A slap across the chops: the slapped frog spins away and sits down dizzy.
function slap(sim, by, f) {
  const dx = f.x - by.x, dy = f.y - by.y, d = Math.hypot(dx, dy) || 1;
  changeLiking(sim, f, by, -0.15);
  by.socialT = f.socialT = 40;
  sim.idle(by, 0.8);
  by.sqV += 1.5;
  sim.loosen(f);
  f.knockT = 0.4;
  f.hard = true;
  ragThrow(f.rag, (dx / d) * 90, (dy / d) * 90, 150, 9, 0.3);
  sim.emit('slap', { a: by.id, b: f.id, x: f.x, y: f.y, pitch: f.pitch });
}

// ---- other frogs' company ----

// A cheerful frog nearby lifts the mood; a grumpy one drags it down.
export function company(sim, f) {
  let k = 0;
  for (const o of sim.frogs) {
    if (o === f || o.dead || o.state === 'inside') continue;
    if (Math.abs(o.x - f.x) > 130 || Math.abs(o.y - f.y) > 130) continue;
    if (Math.hypot(o.x - f.x, o.y - f.y) > 130) continue;
    if (has(o, 'cheerful')) k += 0.05;
    if (has(o, 'grumpy')) k -= 0.05;
    if (o.stage === 'elder') k += 0.03; // elders are a comfort to have about
  }
  return clamp(k, -0.1, 0.1);
}

// Words for the frog card.
export function socialWords(sim, f) {
  const a = f.act;
  const other = a && a.type === 'social' ? sim.frogs[a.with] : f.errand && f.errand.type === 'social' ? sim.frogs[f.errand.with] : null;
  if (!other) return null;
  if (!a || a.type !== 'social') return `Off to see ${other.name}`;
  return {
    chat: `Chatting with ${other.name}`, highfive: `High-fiving ${other.name}`, hug: `Hugging ${other.name}`,
    dance: `Dancing with ${other.name}`, leapfrog: `Playing leapfrog with ${other.name}`, chase: `Playing tag with ${other.name}`,
    duet: `Croaking a duet with ${other.name}`, squabble: `Squabbling with ${other.name}`,
    court: a.lead ? `Courting ${other.name}` : `Being courted by ${other.name}`, date: `On a blind date with ${other.name}`,
  }[a.kind];
}

// ---- getting to know each other without trying ----

// Frogs who spend their days side by side warm to each other a little at a time:
// workmates, frogs under one roof and frogs eating together. Natures that clash
// rub each other up the wrong way instead. This only ever nudges: real friendships
// and feuds are made by the things frogs do together.
const RUB = { work: 0.0013, home: 0.0016, meal: 0.004, play: 0.002 };
const DRIFT_TOP = 0.55, DRIFT_FLOOR = -0.35;

const working = (f) => f.state === 'act' && f.act && (f.act.type === 'work' || f.act.type === 'build');
const eating = (f) => f.state === 'act' && f.act && f.act.type === 'eat';

// How the pair spend this second together, or null if they are not.
function together(a, b) {
  if (a.state === 'inside' && b.state === 'inside') {
    const ha = a.ward ?? a.home ?? a.nest, hb = b.ward ?? b.home ?? b.nest;
    return ha !== null && ha === hb ? 'home' : null;
  }
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (working(a) && working(b)) {
    if (a.act.b === b.act.b) return 'work';
    return d < 90 ? 'near' : null;
  }
  if (eating(a) && eating(b) && d < 110) return 'meal';
  // Splashing about in the pond, or lounging on the grass, side by side.
  const lazing = (f) => f.state === 'swim' || f.state === 'pad' || (f.state === 'idle' && !f.errand);
  if (lazing(a) && lazing(b) && d < 80) return 'play';
  return null;
}

export function bondTick(sim, dt) {
  sim.bondT = (sim.bondT || 0) + dt;
  if (sim.bondT < 1) return;
  const step = sim.bondT;
  sim.bondT = 0;
  const fs = sim.frogs.filter((f) => !f.dead && f.state !== 'held' && f.state !== 'air');
  for (let i = 0; i < fs.length; i++) {
    const a = fs[i];
    if (a.natterT > 0) a.natterT -= step;
    for (let j = i + 1; j < fs.length; j++) {
      const b = fs[j];
      const how = together(a, b);
      if (!how) continue;
      const rate = how === 'near' ? RUB.work * 0.5 : RUB[how];
      const chem = chemistry(a, b);
      const by = rate * step * (0.5 + chem);
      const like = liking(sim, a, b);
      if (by > 0 && like < DRIFT_TOP) changeLiking(sim, a, b, Math.min(by, DRIFT_TOP - like));
      else if (by < 0 && like > DRIFT_FLOOR) changeLiking(sim, a, b, Math.max(by, DRIFT_FLOOR - like));
      // Workmates natter as they go: a chat bubble now and then, without stopping.
      if ((how === 'work' || how === 'near') && chem > -0.3 && !(a.natterT > 0) && !(b.natterT > 0) && sim.rng.chance(0.025 * step)) {
        const talker = sim.rng.chance(0.5) ? a : b;
        talker.natterT = 2.4;
        sim.emit('natter', { a: a.id, b: b.id, x: talker.x, y: talker.y });
      }
    }
  }
}
