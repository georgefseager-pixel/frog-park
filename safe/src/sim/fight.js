// A fight, by the rules. Nothing in here draws anything: each thing you do changes the state and returns
// a list of what happened, in order, for the view to act out.
import { Field } from './field.js';
import { T } from '../data/tuning.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { SQUAD, MOTHS } from '../data/units.js';
import { mothTurn, scatter, square } from './moths.js';
import { MISSIONS } from '../data/districts.js';
import { gang } from './mapgen.js'; import { BETTER } from '../data/house.js'; import { skillOf } from '../data/skills.js'; import { wake } from './moth.js';

const PASSIVE = { light: { light: 1 }, spotter: { sight: 3 } };
export const mod = (u, k) => (u.mod?.[k] || 0) + (u.side === 'squad' && PASSIVE[def(u).passive.id]?.[k] || 0);   // what equipment, wounds and experience add
export const powersOf = u => [...new Set([...def(u).powers, ...(u.extra || [])])];
// have they chosen this one? (data/skills.js)
export const has = (u, id) => !!u?.skills?.includes(id);
// a power as this person has it: knowing you well enough makes one of them better, and so do some of the things they've chosen on the way up
export const pow = (u, id) => {
  const p = { ...POWERS[id] }, b = u?.mod?.better && BETTER[u.kind], more = []; if (!p.name) return null; if (b && b.id === id) Object.assign(p, b.change);
  for (const s of (u?.skills || []).map(skillOf)) if (s) { Object.assign(p, s.set?.[id]); for (const k in s.add?.[id]) p[k] = Math.max(1, p[k] + s.add[id][k]); if (s.note?.[id]) more.push(s.note[id]); }
  if (p.say) p.text = p.say(p); if (more.length) p.text += ' ' + more.join(' '); return p;
};
// how far round them a power goes off
export const wide = p => T[p.radius] + (p.wide || 0);
export const moveOf = u => Math.max(2, def(u).move + mod(u, 'move') - (u.load ? T.load : 0));   // load: who they've got in their arms
const lying = u => u.state === 'down' && !u.arms;   // arms: who's carrying them. Then they're not on the ground, and nothing can get at them
export const ammoOf = u => gun(u).ammo + mod(u, 'ammo');
export const def = u => (u.side === 'squad' ? SQUAD : MOTHS)[u.kind];
export const gun = u => WEAPONS[def(u).weapon];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const curve = (pts, d) => { if (d <= pts[0][0]) return pts[0][1]; for (let k = 1; k < pts.length; k++) if (d <= pts[k][0]) { const [a, va] = pts[k - 1], [b, vb] = pts[k]; return va + (vb - va) * (d - a) / (b - a); } return pts[pts.length - 1][1]; };

export class Fight {
  constructor(level, state) { this.level = level; this.s = state; this.field = new Field(level, state.f); this.ev = []; }

  // who: the squad, as names, or { kind, hp, mod, extra } for somebody part way through a run
  static begin(level, seed = 1, who = ['rabbit', 'frog', 'lizard', 'doctor'], o = {}) {
    const s = { v: 3, level: level.id, job: level.job, lit: [], mines: [], wave: null, failed: false, rng: seed >>> 0 || 1, turn: 1, side: 'squad', f: Field.fresh(level), units: [], barriers: [], seen: Array(level.w * level.h).fill(0), vis: Array(level.w * level.h).fill(0), next: 1, over: null, stats: { saved: 0, lost: 0, kills: 0 }, known: [...(o.known || [])] };
    const F = new Fight(level, s);
    const squad = who.length; if (level.far && level.job.who) who = [...who, level.job.who];   // whoever put the flare up is on the street too, at the other end of it
    who.forEach((o, n) => {
      const w = typeof o === 'string' ? { kind: o } : o, d = SQUAD[w.kind], uses = {}, u = { side: 'squad', kind: w.kind, x: level.start[n]?.[0], z: level.start[n]?.[1], ap: 2 + (w.mod?.stim || 0), cd: {}, uses, awake: true, kills: 0, shots: 0, hits: 0, dealt: 0, mod: { ...w.mod }, extra: (w.extra || []).map(e => e[0]), skills: [...(w.skills || [])] };
      for (const { uses: more, power } of u.skills.map(skillOf)) { if (power) { u.extra.push(power[0]); uses[power[0]] = power[1]; } for (const k in more) uses[k] = (uses[k] || 0) + more[k]; }   // what they've chosen, on the way up
      for (const [p, k] of [...d.powers.map(p => [p, POWERS[p].uses]), ...(w.extra || [])]) if (k) uses[p] = (uses[p] || 0) + k; for (const [p] of w.extra || []) if (d.powers.includes(p) && !POWERS[p].uses) (u.quick ||= {})[p] = 2;   // given something they could do already: they're quicker at it
      u.max = Math.max(1, d.hp + mod(u, 'hp')); u.hp = Math.min(u.max, w.hp ?? u.max); u.ammo = ammoOf(u); F.add(u); if (n >= squad) { [u.x, u.z] = level.far; u.alone = true; s.call = u.id; F.holdOut(u); }
    });
    level.pods.forEach((p, n) => { const at = F.pick(p.at); F.pod(p.who, at, n, p.guard); });
    (level.nests || []).forEach(([x, z], k) => { F.add({ side: 'moth', kind: 'clutch', x, z, pod: 99 + k, awake: false, timer: T.nestEvery }); });
    if (level.lair) wake(F, level.lair, level.job.dark);
    if (level.genny) F.add({ side: 'item', kind: 'genny', x: level.genny[0], z: level.genny[1], hp: T.gennyHp, max: T.gennyHp });
    for (const [x, z] of level.boxes || []) F.add({ side: 'item', kind: 'box', x, z, hp: 1, max: 1, on: false });
    const spots = [...level.civilians]; for (let k = 0; k < level.civilianCount && spots.length; k++) { const [c] = spots.splice(F.roll(spots.length), 1); if (!F.at(c[0], c[1])) F.add({ side: 'civ', kind: 'civ', x: c[0], z: c[1], hp: 2, max: 2, look: F.roll(4) }); }
    if (F.job.every) s.wave = F.job.first;
    if (level.awake) F.wakeAll(); level.setup?.(F);   // the first day's fights are set up by hand: data/lessons.js
    F.look(); F.ev = [];
    return F;
  }

  // ---- the job ----
  get kind() { return this.level.mission || 'clutch'; }
  get job() { return this.level.terms ? { ...MISSIONS[this.kind], ...this.level.terms } : MISSIONS[this.kind]; }
  get clutches() { return this.moths.filter(m => m.kind === 'clutch'); }
  get items() { return this.s.units.filter(u => u.side === 'item' && u.state === 'ok'); }
  get genny() { return this.items.find(u => u.kind === 'genny'); }
  get boxes() { return this.s.units.filter(u => u.kind === 'box'); }
  inZone(u) { return u.z >= T.zone; }
  canLeave() { return !this.s.over && this.s.side === 'squad' && this.team.length > 0 && this.team.every(u => this.inZone(u)); }
  // Give up and drive away. Anybody down outside the van's end of the street gets left there.
  leave() { if (!this.canLeave()) return []; const won = this.homeward && !this.s.failed; for (const u of this.squad) if (u.state === 'down') { if (this.inZone(u)) u.steady = true; else { u.state = 'dead'; u.left = true; } } if (won) { this.finish('win'); return this.done(); } this.s.over = 'fail'; this.ev.push({ t: 'over', win: false, how: 'fail' }); return this.done(); }
  // the job's done or it's gone wrong, and either way all that's left is the van
  get homeward() { const k = this.kind; return this.s.failed || (k === 'rescue' ? this.s.stats.saved >= this.job.need : k === 'join' && !this.caller.alone && this.caller.state !== 'dead'); }
  get strays() { return this.level.lesson || this.level.aim ? [] : this.squad.filter(u => u.state === 'down' && !u.alone && !this.inZone(u)); }   // still breathing, and not at the van. Nobody drives off without them unless they're told to
  fail(key) { if (this.s.failed || this.s.over) return; this.s.failed = true; this.ev.push({ t: 'fail' }); this.say(null, key); }

  // ---- small things ----
  rand() { let t = (this.s.rng = (this.s.rng + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  roll(n) { return Math.floor(this.rand() * n); }
  pick(a) { return a[this.roll(a.length)]; }
  between([a, b]) { return a + this.roll(b - a + 1); }
  add(u) { u.id = this.s.next++; u.state = 'ok'; if (u.side === 'moth') { const d = MOTHS[u.kind]; u.hp = u.max = d.hp; u.armour = d.armour || 0; u.ap = 0; if (d.lurks) u.hid = true; if (d.shell) u.way = 0; } this.s.units.push(u); return u; }
  pod(who, at, n, guard) { const free = at.map(a => [...a]); who.forEach((k, j) => { const near = free[j % free.length]; const spot = this.free(near[0], near[1]); this.add({ side: 'moth', kind: k, x: spot[0], z: spot[1], pod: n, guard: !!guard, awake: false }); }); }
  unit(id) { return this.s.units.find(u => u.id === id); }
  at(x, z) { return this.s.units.find(u => u.x === x && u.z === z && (u.state === 'ok' || lying(u))); }
  get squad() { return this.s.units.filter(u => u.side === 'squad'); }
  get up() { return this.s.units.filter(u => u.side === 'squad' && u.state === 'ok'); }
  get team() { return this.up.filter(u => !u.alone); }   // everybody you can give an order to
  get untouched() { return this.s.turn === 1 && this.s.side === 'squad' && this.team.every(u => u.ap > 1); }   // nobody has done anything yet
  get caller() { return this.unit(this.s.call); }   // whoever put the flare up, if that's the job
  get moths() { return this.s.units.filter(u => u.side === 'moth' && u.state === 'ok'); }
  get civs() { return this.s.units.filter(u => u.side === 'civ' && u.state === 'ok'); }
  taken(except) { return new Set(this.s.units.filter(u => u !== except && (u.state === 'ok' || lying(u))).map(u => this.field.i(u.x, u.z)).concat(except?.side === 'moth' && this.hold || [])); }
  free(x, z, who = {}) {   // the closest empty tile to a spot
    let best = null, bd = 1e9; for (let cz = 0; cz < this.field.h; cz++) for (let cx = 0; cx < this.field.w; cx++) { const d = Math.hypot(cx - x, cz - z); if (d < bd && this.field.standAt(cx, cz) === 0 && !this.at(cx, cz)) { bd = d; best = [cx, cz]; } } return best;
  }
  say(who, key) { this.ev.push({ t: 'say', who, key }); }
  done() {
    this.tow(); if (!this.s.over && this.homeward) { const l = this.strays.filter(o => !o.arms && !o.told); for (const o of l) o.told = true; if (l.length) { this.ev.push({ t: 'stray', ids: l.map(o => o.id) }); this.say(null, 'stray'); } }   // told once each, straight away: finding out at the van is too late
    const e = this.ev; this.ev = []; return e; }
  high(u) { return Math.max(0, this.field.standAt(u.x, u.z)); }

  // ---- seeing ----
  sightOf(u) { return (this.level.dark ? T.darkSight : T.sight - mod(u, 'dim')) + mod(u, 'sight'); }   // dim: nobody's keeping watch from the hill. It's no worse than a street with no lights at all
  isLit(x, z) { return this.s.lit.some(l => Math.hypot(l.x - x, l.z - z) <= l.r); }
  sees(a, b) { return this.field.sees(a.x, a.z, b.x, b.z, this.isLit(b.x, b.z) ? Math.max(T.sight, this.sightOf(a)) : this.sightOf(a)); }
  still(u) { return !!def(u).still; }
  visible(u) { return u.up ? false : u.hid && u.side === 'moth' ? this.isLit(u.x, u.z) || this.up.some(s => dist(s, u) <= T.lurk && this.sees(s, u)) : !!u.least || !!def(u)?.big || this.isLit(u.x, u.z) || this.up.some(s => this.sees(s, u)); }
  // from: where it's coming from. Some of them are only hard on one side
  soak(t, from) { if (t.soft && t.mark || t.bare) return 0; return (t.armour || 0) + (from && this.shelled(t, from) ? def(t).shell : 0) + (t.side === 'moth' && t.kind !== 'luna' && !def(t).big && this.moths.some(l => l.kind === 'luna' && l.awake && dist(l, t) <= T.ward) ? 1 : 0); }
  shelled(t, from) { return !!def(t)?.shell && !t.bare && !(t.soft && t.mark) && Math.cos(Math.atan2(from.x - t.x, from.z - t.z) - (t.way || 0)) > -T.shellArc; }
  inView() { return this.moths.filter(m => this.visible(m)); }
  look() {
    this.tow();
    const vis = Array(this.field.w * this.field.h).fill(0);
    for (const u of this.squad) if (u.state === 'ok') { this.field.look(u.x, u.z, vis, this.sightOf(u)); } else if (u.state === 'down') this.field.look(u.x, u.z, vis, 2);
    if (this.s.lit.length) for (let z = 0; z < this.field.h; z++) for (let x = 0; x < this.field.w; x++) if (this.isLit(x, z)) vis[this.field.i(x, z)] = 1;
    vis.forEach((v, i) => { if (v) this.s.seen[i] = 1; });
    this.s.vis = vis;
  }
  // Somebody has moved: anything unaware that can now be seen wakes up, and so does the rest of its pod
  notice() {
    const woke = []; for (const m of this.moths) if (m.hid && this.visible(m)) { m.hid = false; if (m.awake) { this.ev.push({ t: 'unhide', id: m.id }); this.say(null, 'found'); } }
    for (const m of this.moths) if (!m.awake && (this.isLit(m.x, m.z) || !m.hid && this.team.some(u => !u.hid && this.sees(u, m)))) for (const o of this.moths) if (o.pod === m.pod && !o.awake) { o.awake = true; o.fresh = this.s.side === 'moth'; woke.push(o); }
    if (!woke.length) return false;
    const met = woke.filter(o => !o.hid); if (met.length) this.ev.push({ t: 'reveal', ids: met.map(o => o.id), vis: [...this.s.vis] });
    if (met.length) this.say(null, met[0].kind === 'clutch' ? 'see_clutch' : ['mantis', 'cicada', 'stag', 'luna', 'atlas', 'hornet', 'bombardier', 'blister', 'weaver', 'hawk'].filter(k => met.some(o => o.kind === k)).map(k => 'see_' + k)[0] || 'contact');
    for (const o of met) if (!def(o).still) { scatter(this, o); square(this, o); }
    return true;
  }
  wakeAll() { for (const m of this.moths) m.awake = true; }
  noise(x, z) { this.s.noise = [x, z]; }

  // more damage to something because of the state it's in
  keen(a, t) { return t.side !== 'moth' ? 0 : (has(a, 'first') && t.hp >= t.max ? T.keen : 0) + (has(a, 'blood') && t.hp < t.max ? T.keen : 0); }
  // 1 if the Lab has taken one of these apart
  known(t) { return t.side === 'moth' && this.s.known?.includes(t.kind) ? 1 : 0; }

  // ---- the odds ----
  odds(a, t, opt = {}) {
    const d = def(a), td = def(t), ax = opt.x ?? a.x, az = opt.z ?? a.z, parts = [], F = this.field;
    const D = Math.hypot(ax - t.x, az - t.z), extra = mod(a, 'dmg') + (t.mark ? T.markDmg : 0) + (t.open ? T.openDmg : 0) + (a.side === 'squad' ? this.known(t) + this.keen(a, t) + (a.rush ? T.rush : 0) : 0), add = (n, v) => { v = Math.round(v); if (v) parts.push([n, v]); return v; };
    const aim = d.aim + mod(a, 'aim') + (a.side === 'moth' && !d.big ? T.antAim : 0); if (d.melee) { const hit = Math.min(100, aim); return { hit, crit: 5, dmg: d.melee, parts: [['Aim', hit]], flanked: false, cover: 0 }; }
    const w = WEAPONS[d.weapon]; let hit = add('Aim', aim); if (mod(a, 'still') && !a.moved && ax === a.x && az === a.z) hit += add('Bipod', mod(a, 'still'));
    hit += add(D <= 5 ? 'Close range' : 'Distance', curve(w.curve, D));
    const ha = Math.max(0, F.standAt(ax, az)), ht = this.high(t), above = ha - ht >= T.highStep;
    if (above) hit += add('High ground', T.highGround + (d.passive?.id === 'vantage' ? 10 : 0));
    let cover = 0, flanked = false, over = false;
    if (t.side === 'squad' || td?.cover) {
      cover = F.coverFrom(t.x, t.z, ax, az); if ((d.hovers || mod(a, 'pierce')) && cover === 1) { cover = 0; over = true; }
      if (cover) hit += add(cover === 2 ? 'High cover' : 'Low cover', -(cover === 2 ? T.fullCover : T.halfCover) - (t.brace ? T.braceBonus : 0));
      flanked = !cover && !over && t.state !== 'down';
    }
    if (td?.shell) flanked = !this.shelled(t, { x: ax, z: az });
    if (t.mark) hit += add('Marked', T.markAim); if (t.side === 'moth' && this.isLit(t.x, t.z)) hit += add('In the light', T.inLight); if (opt.salvo) hit += add('Salvo', pow(a, 'salvo').aim); if (a.calm) hit += add('No pressure', T.calm);
    if (a.dial === t.id) hit += add('Dialled in', T.dialledIn);
    if (opt.reaction && mod(a, 'watch')) hit += add('Ready for it', mod(a, 'watch'));
    if (opt.reaction && mod(t, 'light')) { const r = Math.round(hit * 0.5); add('Light feet', r - hit); hit = r; }
    if (opt.reaction && d.passive?.id !== 'steady') { const r = Math.round(hit * T.reaction); add('Reaction', r - hit); hit = r; }
    hit = Math.max(T.minHit, Math.min(T.maxHit, Math.round(hit)));
    const crit = a.hid && has(a, 'nowhere') ? 100 : Math.min(100, w.crit + mod(a, 'crit') + (flanked ? (a.side === 'moth' ? T.mothFlankCrit : T.flankCrit) : 0)), more = above && d.passive?.id === 'vantage' ? 1 : 0;
    return { hit, crit: opt.reaction ? 0 : crit, dmg: [w.dmg[0] + more + extra, w.dmg[1] + more + extra], parts, flanked, cover, inRange: D <= w.range };
  }
  targets(u, x = u.x, z = u.z) {
    const w = gun(u); if (!w) return [];
    return this.moths.filter(m => Math.hypot(m.x - x, m.z - z) <= w.range && this.visible(m) && this.field.sees(x, z, m.x, m.z, Math.max(T.sight, this.sightOf(u))));
  }

  // ---- hurting ----
  // is somebody of ours curled up right beside them, with nothing solid in between?
  beside(g) { const r = pow(g, 'curl').reach; return this.s.units.filter(t => t !== g && t.side !== 'moth' && t.kind !== 'box' && (t.state === 'ok' || lying(t)) && Math.max(Math.abs(g.x - t.x), Math.abs(g.z - t.z)) <= r && this.field.clear(g.x, g.z, t.x, t.z)); }
  shielded(t) { return this.up.some(g => g.curl && this.beside(g).includes(t)); }
  // how much of a hit gets through to them
  through(t, dmg, opt = {}) {
    const soak = this.soak(t, opt.from); if (soak && !opt.pierce) dmg = Math.max(1, dmg - soak); if (opt.bite && mod(t, 'bite')) dmg = Math.max(1, dmg - mod(t, 'bite'));
    if (t.alone) dmg = Math.max(1, dmg - T.dugIn); if (t.guard && has(t, 'hide')) dmg = Math.max(1, dmg - T.hide); if (t.curl) return Math.min(dmg, T.curlMost); return this.shielded(t) ? Math.max(1, dmg - T.curlBeside) : dmg;
  }
  // the one time they should have died and don't: they've got something to come back for. They're still down, but they've stopped bleeding
  stays(t) { if (t.side !== 'squad' || t.state !== 'down' || t.stayed || !mod(t, 'stay') || this.level.doom) return false; t.stayed = t.steady = true; t.hp = 0; this.ev.push({ t: 'stay', id: t.id }); return true; }
  harm(t, dmg, by, opt = {}) {
    if (t.state === 'dead' || t.state === 'gone') return;
    dmg = this.through(t, dmg, { from: by, ...opt }); const plate = t.side === 'squad' && t.state === 'ok' && mod(t, 'react') && !t.reacted && dmg > 1; if (plate) { t.reacted = true; dmg = 1; } const shell = !opt.pierce && by && this.shelled(t, by), held = !!t.curl || this.shielded(t) || !!plate;
    if (t.least) dmg = Math.max(1, Math.min(dmg, t.hp - t.least)); const took = Math.min(dmg, t.hp); t.hp = Math.max(t.least || -99, t.hp - dmg);   // least: this one can't be killed yet
    if (by) by.dealt = (by.dealt || 0) + took;
    this.ev.push({ t: 'hurt', id: t.id, dmg, crit: !!opt.crit && !held, hp: Math.max(0, t.hp), held, ...(shell && { shell }), ...(plate && { plate }) });
    if (t.side === 'moth' && !t.awake) for (const o of this.moths) if (o.pod === t.pod) o.awake = true;
    if (t.hp > 0) { if (t.least) this.level.struck?.(this, t); if (opt.stun && !t.least && !def(t)?.big) { t.stun = true; t.lob = null; t.wind = 0; this.ev.push({ t: 'stun', id: t.id }); } if (t.side === 'squad' && t.hp <= t.max / 3) this.say(t.id, 'hurt'); return; }
    t.hp = 0; if (t.side === 'squad' && t.state === 'ok' && mod(t, 'adrenaline') && !t.surged) { t.surged = true; t.hp = 1; this.ev.push({ t: 'status', id: t.id, what: 'adrenaline' }); return; }
    const g = t.side === 'squad' && t.state === 'ok' && this.up.find(o => has(o, 'notyet') && !o.saved && dist(o, t) <= T.near); if (g) { g.saved = true; t.hp = 1; this.ev.push({ t: 'status', id: t.id, by: g.id, what: 'adrenaline' }); return; }
    t.ow = t.brace = t.guard = t.curl = false; t.hid = false; t.venom = t.wind = 0; t.lob = null;
    if (t.side === 'squad' && t.state === 'ok') { t.state = 'down'; t.fell = true; t.bleed = T.bleedTurns + mod(t, 'bleed'); t.ap = 0; this.ev.push({ t: 'down', id: t.id }); this.lower(t); const f = this.team.find(u => u !== t); if (f) this.say(f.id, 'mate_down'); }
    else if (this.stays(t)) return;
    else {
      t.state = 'dead'; this.ev.push({ t: 'dead', id: t.id, by: by?.id }); this.lower(t);
      if (t.side === 'squad') { const f = this.team[0]; if (f) this.say(f.id, 'mate_dead'); }
      if (t.kind === 'genny') this.fail('genny_dead');
      if (t.side === 'civ') { this.s.stats.lost++; this.say(null, 'civ_dead'); }
      if (t.side === 'moth') {
        this.s.stats.kills++; if (by) by.kills = (by.kills || 0) + 1;
        if (t.kind === 'clutch') { if (this.kind === 'last') { for (const m of this.clutches) m.awake = true; if (!this.level.doom) this.say(null, this.clutches.length ? 'one_down' : 'last_dead'); } else { this.wakeAll(); this.say(null, 'clutch_dead'); } }
        else if (def(t)?.big) this.say(null, 'moth_dead'); else if (by?.side === 'squad') this.say(by.id, 'kill');
        if (by && def(by).passive?.id === 'red' && (!by.red || has(by, 'rage')) && this.s.side === 'squad') { by.red = true; by.bonus = true; }
      }
    }
    this.look(); this.ev.push({ t: 'vis', vis: [...this.s.vis] });
    if (t.side === 'moth' && t.state === 'dead' && by?.state === 'ok' && by.side === 'squad' && def(by).passive.id === 'blood' && by.hp < by.max && (has(by, 'hungry') || Math.max(Math.abs(by.x - t.x), Math.abs(by.z - t.z)) <= 1)) { by.hp = Math.min(by.max, by.hp + (has(by, 'hungry') ? T.hungry : T.bloodHeal)); this.ev.push({ t: 'heal', id: by.id, by: by.id, hp: by.hp, vis: [...this.s.vis] }); }
    if (t.side === 'moth' && t.state === 'dead' && by?.state === 'ok') { if (has(by, 'again')) this.ready(by, 'bolt', 'thump'); if (has(by, 'gone')) this.ready(by, 'slip'); }
    if (def(t)?.bursts && t.state === 'dead') this.burst(t, by); this.check();
    if (t.side === 'moth' && t.state === 'dead' && by?.side === 'squad' && by.state === 'ok' && mod(by, 'shed') && !by.hid && !this.s.over) { by.hid = true; this.ev.push({ t: 'status', id: by.id, what: 'shed' }); }
  }
  // something they've used is good to go again
  ready(u, ...ids) { const l = ids.filter(id => u.cd[id] > 0); for (const id of l) u.cd[id] = 0; if (l.length) this.ev.push({ t: 'status', id: u.id, what: 'ready', which: l }); }
  // it can't do anything until it's got its breath back. Whatever it was about to do is off
  stagger(m) { if (m.state !== 'ok' || m.least || def(m).big || def(m).still || m.stun) return; m.stun = true; m.lob = null; m.wind = 0; this.ev.push({ t: 'stun', id: m.id }); }
  // the next one along, if a shot went straight through this one
  behind(a, t) {
    const L = dist(a, t) || 1, dx = (t.x - a.x) / L, dz = (t.z - a.z) / L; let best = null, far = T.through; for (const m of this.moths) { if (m === t || m.up) continue; const x = m.x - t.x, z = m.z - t.z, on = x * dx + z * dz, off = Math.abs(x * dz - z * dx); if (on > 0.4 && on <= far && off <= 0.75 && this.field.clear(t.x, t.z, m.x, m.z)) { best = m; far = on; } } return best;
  }
  // everything beside it, whoever's side it's on. Whoever killed it gets the credit for the rest
  burst(m, by) { const hit = this.blast(m.x, m.z, T.burst, true).sort((a, b) => (a.side === 'moth') - (b.side === 'moth')); this.ev.push({ t: 'burst', id: m.id, x: m.x, z: m.z }); for (const o of hit) if (!this.s.over) this.harm(o, this.between(T.burstDmg), o.side === 'moth' ? by : m, { pierce: true }); }
  // Blister rounds: whatever they shoot dead goes off, and only Ants are hurt by it. One going off doesn't set off the next
  splash(m, by) { const n = mod(by, 'gland'); if (!n || m.kind === 'clutch' || def(m).bursts || def(m).big || this.s.over) return; const hit = this.blast(m.x, m.z, T.burst); this.ev.splice(this.ev.findLastIndex(e => e.t === 'dead' && e.id === m.id) + 1 || this.ev.length, 0, { t: 'burst', id: m.id, x: m.x, z: m.z });   // straight after it dies, while it's still being watched
    for (const o of hit) if (!this.s.over) this.harm(o, n + this.known(o), by, { pierce: true }); }
  // Barbed plates: whatever bit them wishes it hadn't
  barb(t, m) { const n = t.side === 'squad' && t.state === 'ok' && mod(t, 'barbs'); if (!n || m.state !== 'ok' || this.s.over) return; this.ev.push({ t: 'status', id: t.id, what: 'barbs', on: m.id }); this.harm(m, n, t, { pierce: true }); }
  pop(m) { m.hp = 0; m.state = 'dead'; this.ev.push({ t: 'dead', id: m.id, self: true }); this.look(); this.ev.push({ t: 'vis', vis: [...this.s.vis] }); this.burst(m); this.check(); }
  // knocked off their feet and away from it, for as far as there's room
  shove(a, t, n) {
    const L = dist(a, t) || 1, dx = Math.round((t.x - a.x) / L), dz = Math.round((t.z - a.z) / L), path = [[t.x, t.z]]; t.brace = t.ow = false;
    while (n-- > 0) { const [x, z] = path.at(-1), X = x + dx, Z = z + dz; if (!this.field.inside(X, Z) || this.field.standAt(X, Z) !== this.field.standAt(x, z) || this.at(X, Z) || !this.field.clear(x, z, X, Z)) break; path.push([X, Z]); }
    if (path.length > 1) { [t.x, t.z] = path.at(-1); if (t.side === 'moth') t.lob = null; } this.look(); this.ev.push({ t: 'shove', id: t.id, by: a.id, path, vis: [...this.s.vis] });
  }
  fire(a, t, opt = {}) {
    if (def(a).melee) { this.riposte(a, t); if (a.state !== 'ok' || a.halt) return false; }
    const o = this.odds(a, t, opt); a.hid = a.rush = false; const next = has(a, 'through') && this.behind(a, t), w = gun(a), sure = this.s.sure && a.side === 'squad'; let hit = this.roll(100) < o.hit || sure; const crit = hit && this.roll(100) < o.crit;
    let dmg = (sure ? o.dmg[1] : this.between(o.dmg)) + (crit ? (w?.critDmg ?? 2) : 0);
    if (this.level.soft && t.side !== 'moth' && this.through(t, dmg, { bite: !!def(a).melee }) >= t.hp) hit = false;   // nobody goes down while they're still learning
    a.shots = (a.shots || 0) + 1; if (hit) a.hits = (a.hits || 0) + 1;
    if (w && a.side === 'squad' && !opt.salvo && !opt.free) a.ammo--;
    this.ev.push({ t: def(a).melee ? 'bite' : 'shot', from: a.id, to: t.id, hit, crit, p: o.hit, reaction: !!opt.reaction, more: !!opt.more });
    if (a.side === 'squad') this.noise(a.x, a.z);
    if (hit) { a.dial = null; if (t.side === 'moth' && has(a, 'crack') && !t.bare && (t.armour || def(t).shell)) { t.bare = true; this.ev.push({ t: 'status', id: t.id, what: 'bare' }); } this.harm(t, dmg, a, { crit, bite: !!def(a).melee, pierce: !!mod(a, 'pierce') }); if (t.state === 'dead' && t.side === 'moth') this.splash(t, a); if (next && next.state === 'ok' && !this.s.over) { this.ev.push({ t: 'through', from: a.id, by: t.id, to: next.id }); this.harm(next, dmg, a, { pierce: !!mod(a, 'pierce') }); } if (opt.reaction && has(a, 'stop') && t.state === 'ok' && !def(t).big) { t.halt = true; this.stagger(t); } if (def(a).melee) this.barb(t, a); if (a.state !== 'ok') return true; if (w?.webs && t.side === 'squad' && t.state === 'ok') { t.web = true; this.ev.push({ t: 'status', id: t.id, what: 'web' }); } if (w?.venom && t.side === 'squad' && t.state === 'ok' && !mod(t, 'sealed')) { t.venom = T.venomTurns; this.ev.push({ t: 'status', id: t.id, what: 'venom' }); } if (def(a).shoves && t.side === 'squad' && t.state === 'ok' && !t.curl) this.shove(a, t, def(a).shoves); } else { a.dial = t.id; if (has(a, 'second') && !a.redo && !opt.free && this.s.side === 'squad') { a.redo = true; a.bonus = 'second'; } if (a.side === 'squad' && !opt.reaction) this.say(a.id, 'miss'); }
    return hit;
  }

  // somebody on guard cuts whatever comes within reach, once each a turn
  riposte(m, only) { for (const g of this.up) if (g.guard && (!only || g === only) && m.state === 'ok' && !g.cut?.includes(m.id) && (def(m).big ? dist(g, m) <= 1.3 + pow(g, 'guard').reach : Math.max(Math.abs(g.x - m.x), Math.abs(g.z - m.z)) <= pow(g, 'guard').reach) && this.field.clear(g.x, g.z, m.x, m.z)) { (g.cut ||= []).push(m.id); this.ev.push({ t: 'cut', from: g.id, to: m.id, guard: true }); this.harm(m, POWERS.guard.dmg + this.known(m) + this.keen(g, m), g, { pierce: true }); } }
  trip(m) { const k = this.s.mines.findIndex(q => Math.hypot(q.x - m.x, q.z - m.z) <= T.mineReach); if (k < 0) return; const q = this.s.mines[k], by = this.unit(q.by), p = pow(by, 'mine'), r = p.blast ? p.blast + 0.3 : T.mineReach, left = q.left > 1; if (left) q.left--; else this.s.mines.splice(k, 1); this.ev.push({ t: 'mineGo', x: q.x, z: q.z, r, left }); for (const o of this.blast(q.x, q.z, r)) this.harm(o, p.dmg + this.known(o), by, { pierce: true }); }

  // ---- moving ----
  // Walks a path one tile at a time, because seeing something or being shot at can happen on the way.
  walk(u, path, opt = {}) {
    const fresh = seen => ({ t: 'move', id: u.id, path: [[u.x, u.z]], vis: [], foes: [], seen: [seen], how: opt.how || 'run', dash: !!opt.dash }); let leg = fresh(u.side !== 'moth' || this.visible(u)); this.ev.push(leg);
    const cut = () => { leg = fresh(leg.seen[leg.seen.length - 1]); this.ev.push(leg); };
    u.brace = u.guard = u.curl = false; if (path.length) u.moved = true;
    for (let k = 0; k < path.length; k++) {
      const [x, z] = path[k], o = this.at(x, z), over = u.side === 'squad' && o?.side === 'squad' && o.state === 'down' && k < path.length - 1; if (o && o !== u && !over) break;
      if (u.side === 'moth' && this.field.standAt(x, z) < 0) { const p = this.field.propAt(x, z); if (p < 0) break; this.field.smash(p); this.ev.push({ t: 'smash', prop: p }); cut(); }
      if (u.way !== undefined) u.way = Math.atan2(x - u.x, z - u.z); u.x = x; u.z = z; leg.path.push([x, z]);
      if (u.side === 'squad') { this.look(); leg.vis.push([...this.s.vis]); leg.foes.push(this.inView().map(m => m.id)); leg.seen.push(true); }
      else leg.seen.push(this.visible(u));
      const n = this.ev.length;
      if (!opt.quiet && !over) this.reactions(u);   // nobody gets shot on top of a friend: two people can't share a tile
      if (u.side === 'moth' && u.state === 'ok') { this.trip(u); if (u.state === 'ok') this.riposte(u); }
      // Seeing something new doesn't stop anybody: it scatters, keeping out of the way, and they finish the move.
      if (u.side === 'squad' && u.state === 'ok') { this.hold = path.slice(k + 1).map(([a, b]) => this.field.i(a, b)); this.notice(); this.hold = null; }
      if (this.ev.length > n) cut();
      if (u.state !== 'ok' || u.halt || this.s.over) break;
    }
    this.ev = this.ev.filter(e => e.t !== 'move' || e.path.length > 1);
    if (u.side === 'squad' && u.state === 'ok') this.rescue(u);
  }
  reactions(u) {
    const foes = u.side === 'squad' ? this.moths : this.up;
    for (const f of foes) {
      if (!f.ow || u.state !== 'ok' || f.state !== 'ok' || u.hid || mod(u, 'ghost')) continue;
      if (u.side === 'moth' && (!u.awake || (u.hid && !this.visible(u)))) continue;
      if (dist(f, u) > gun(f).range || !this.sees(f, u) || (f.side === 'squad' && f.ammo < 1)) continue;
      if (this.odds(f, u, { reaction: true }).hit < 20) continue;
      f.ow = f.ow > 1 && f.ammo > 1 ? 1 : false; this.ev.push({ t: 'react', id: f.id, ...(f.ow && { again: true }) }); this.fire(f, u, { reaction: true });
    }
  }
  rescue(u) {
    const c = this.caller; if (c?.alone && c !== u && (c.state === 'ok' || c.state === 'down') && u.state === 'ok' && Math.max(Math.abs(c.x - u.x), Math.abs(c.z - u.z)) <= 1 && this.field.clear(u.x, u.z, c.x, c.z)) this.join(c, u);
    for (const c of this.civs) if (Math.max(Math.abs(c.x - u.x), Math.abs(c.z - u.z)) <= 1 && this.sees(u, c)) {
      const r = this.field.reach(c.x, c.z, 60, new Set()), home = this.field.i(...this.level.exit);
      c.state = 'gone'; this.s.stats.saved++; this.ev.push({ t: 'rescue', id: c.id, by: u.id, path: r.cost.has(home) ? r.path(home).slice(0, 14) : [[c.x, c.z]] }); this.say(u.id, 'rescue');
    }
  }

  // cut off: they keep their head down, and shoot at the first thing that moves. Every so often they have to reload instead
  holdOut(u) { u.ap = 0; if (u.state !== 'ok') return; u.brace = true; if (u.ammo > 0) u.ow = true; else u.ammo = ammoOf(u); }
  // somebody's got to them: they're one of the squad from here on, and it's their turn too
  join(c, by) { c.alone = false; c.brace = c.ow = false; if (c.state === 'ok') { c.ap = 2; c.ammo = ammoOf(c); } this.ev.push({ t: 'joined', id: c.id, by: by.id, down: c.state === 'down' }); }

  // ---- what the player can do ----
  can(u, power) {
    if (this.s.over || this.s.side !== 'squad' || u.state !== 'ok' || u.alone) return false;
    if (power === 'drop') return !!u.load; if (power === 'carry') return u.ap > 0 && !u.load && this.liftable(u).length > 0; if (u.load && !['brace', 'switch'].includes(power)) return false;   // both hands full
    if (power === 'fire') return u.ap > 0 && u.ammo > 0 && !u.shot;
    if (power === 'reload') return u.ap > 0 && u.ammo < ammoOf(u);
    if (power === 'overwatch') return u.ap > 0 && u.ammo > 0;
    if (power === 'brace') return u.ap > 0;
    if (power === 'switch') return u.ap > 0 && !!this.boxBy(u);
    if (power === 'steady') return u.ap > 0 && this.savable(u).length > 0;
    if (power === 'word' && u.ap > 1) return false; const p = pow(u, power); return !!p && powersOf(u).includes(power) && u.ap >= Math.max(p.cost, p.cost === 0 ? 0 : 1) && (u.ap > 0 || p.cost === 0) && !(u.cd[power] > 0) && !(p.uses && !u.uses[power]);
  }
  boxBy(u) { return this.boxes.find(b => !b.on && Math.max(Math.abs(b.x - u.x), Math.abs(b.z - u.z)) <= 1); }
  savable(u) { const r = def(u).passive?.id === 'medic' ? 5 : 1.5; return this.squad.filter(o => lying(o) && !o.steady && dist(o, u) <= r + 0.01 && this.sees(u, o)); }
  // The squad can step over one of their own who's down, but not stop there. Otherwise somebody down in a gap shuts in whoever is behind them.
  range(u) { const t = this.taken(u), over = this.squad.filter(o => o !== u && lying(o)).map(o => this.field.i(o.x, o.z)); for (const i of over) t.delete(i); const r = this.field.reach(u.x, u.z, moveOf(u) * 2, t); for (const i of over) r.cost.delete(i); return r; }
  leapSpots(u) {
    const r = pow(u, 'leap').range, out = [], t = this.taken(u);
    for (let z = 0; z < this.field.h; z++) for (let x = 0; x < this.field.w; x++) { const d = Math.hypot(x - u.x, z - u.z), i = this.field.i(x, z); if (d > 0 && d <= r && this.field.standAt(x, z) >= 0 && !t.has(i) && this.s.seen[i] && this.level.ground[z][x] !== 'i') out.push([x, z]); }
    return out;
  }
  spend(u, n, ends) { u.ap = ends ? 0 : Math.max(0, u.ap - n); if (u.bonus) { const what = u.bonus === true ? 'red' : u.bonus; u.bonus = false; u.ap += 1; this.ev.push({ t: 'status', id: u.id, what }); if (what === 'red') this.say(u.id, 'red'); } }

  move(u, x, z) {
    const r = this.range(u), i = this.field.i(x, z), c = r.cost.get(i); if (!c || u.ap < 1 || u.state !== 'ok') return [];
    const n = c <= moveOf(u) + 0.01 ? 1 : 2; if (n > u.ap) return [];
    this.spend(u, n);
    this.walk(u, r.path(i).slice(1));
    this.after(u); return this.done();
  }
  shoot(u, t) { if (!this.can(u, 'fire') || !this.targets(u).includes(t)) return []; const flit = has(u, 'flit'), twice = has(u, 'planted') && !u.moved && !u.again; this.fire(u, t); this.spend(u, flit ? 0 : 1, !flit && !twice); if (flit) u.shot = true; if (twice) u.again = true; this.after(u); return this.done(); }
  reload(u) { if (!this.can(u, 'reload')) return []; u.ammo = ammoOf(u); this.ev.push({ t: 'status', id: u.id, what: 'reload' }); this.spend(u, def(u).passive?.id === 'hands' || mod(u, 'autoload') ? 0 : 1); return this.done(); }
  overwatch(u) { if (!this.can(u, 'overwatch')) return []; u.ow = mod(u, 'twice') ? 2 : true; this.spend(u, 1, true); this.ev.push({ t: 'status', id: u.id, what: 'overwatch' }); return this.done(); }
  brace(u) { if (!this.can(u, 'brace')) return []; u.brace = true; this.spend(u, 1, true); this.ev.push({ t: 'status', id: u.id, what: 'brace' }); return this.done(); }
  steady(u, o) { if (!this.savable(u).includes(o)) return []; o.steady = true; this.spend(u, 1); this.ev.push({ t: 'status', id: o.id, by: u.id, what: 'steady' }); return this.done(); }

  // ---- carrying somebody ----
  liftable(u) { return this.squad.filter(o => o !== u && !o.alone && lying(o) && Math.max(Math.abs(o.x - u.x), Math.abs(o.z - u.z)) <= 1 && this.field.clear(u.x, u.z, o.x, o.z)); }
  // up into their arms. Whoever's carrying keeps a hand on the wound, so they don't bleed, but there's no hand left for anything else
  carry(u, o) { if (!this.can(u, 'carry') || !this.liftable(u).includes(o)) return []; u.load = o.id; o.arms = u.id; u.ow = u.guard = u.curl = u.hid = false; this.spend(u, 1); this.ev.push({ t: 'carry', id: o.id, by: u.id }); this.say(u.id, 'carry'); this.after(u); return this.done(); }
  drop(u) { if (!this.can(u, 'drop')) return []; this.lower(u); this.look(); this.check(); return this.done(); }
  // down again, as near as there's room, and behind something if there is anything
  lower(u) {
    const o = u.load && this.unit(u.load); if (!o) return; const f = this.field, y = f.standAt(u.x, u.z), l = [];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const x = u.x + dx, z = u.z + dz; if ((dx || dz) && x >= 0 && z >= 0 && x < f.w && z < f.h && f.standAt(x, z) >= 0 && !this.at(x, z) && f.clear(u.x, u.z, x, z)) l.push([x, z, Math.max(...f.covers(x, z)) - Math.abs(f.standAt(x, z) - y) * 3 - (dx && dz ? 0.1 : 0) + (z >= T.zone && u.z >= T.zone ? 5 : 0)]); }
    const [x, z] = l.sort((a, b) => b[2] - a[2])[0] || this.free(u.x, u.z); u.load = null; o.arms = null; o.x = x; o.z = z; this.ev.push({ t: 'lower', id: o.id, by: u.id, x, z });
  }
  tow() { for (const o of this.squad) if (o.arms) { const c = this.unit(o.arms); o.x = c.x; o.z = c.z; } }   // wherever they go, whoever they've got goes too

  // Switch on a fuse box: that part of the street is lit for good, and something notices
  switchOn(u) {
    const b = this.boxBy(u); if (!b || !this.can(u, 'switch')) return []; b.on = true; this.spend(u, 1); this.s.lit.push({ x: b.x, z: b.z, r: T.boxLight }); this.look(); const n = this.boxes.filter(o => o.on).length;
    this.ev.push({ t: 'lights', id: b.id, by: u.id, vis: [...this.s.vis] }); this.noise(b.x, b.z); this.check(); if (!this.s.over) { this.say(null, 'lights'); this.reinforce(b); } this.after(u); return this.done();
  }

  // who would be caught by something going off at (x, z)
  blast(x, z, r, all) { return this.s.units.filter(o => o.kind !== 'box' && (o.state === 'ok' || lying(o)) && (all || o.side === 'moth') && Math.hypot(o.x - x, o.z - z) <= r && (this.field.clear(x, z, o.x, o.z) || Math.hypot(o.x - x, o.z - z) < 1.5)); }
  shatter(x, z, r) { this.level.props.forEach((p, n) => { if (!p.low || this.s.f.gone.includes(n)) return; for (let cz = p.z; cz < p.z + p.d; cz++) for (let cx = p.x; cx < p.x + p.w; cx++) if (Math.hypot(cx - x, cz - z) <= r && this.field.smash(n)) { this.ev.push({ t: 'smash', prop: n }); return; } }); }
  barrierTiles(u, x, z) {
    const dx = x - u.x, dz = z - u.z, side = Math.abs(dx) > Math.abs(dz) ? [0, 1] : [1, 0];
    return (pow(u, 'barrier').tiles > 3 ? [-2, -1, 0, 1, 2] : [-1, 0, 1]).map(k => [x + side[0] * k, z + side[1] * k]).filter(([a, b]) => this.field.standAt(a, b) === 0 && !this.at(a, b));
  }
  powerTargets(u, id) {
    const p = pow(u, id);
    if (id === 'after') return this.team.filter(o => o !== u && dist(o, u) <= p.range && this.sees(u, o));
    if (id === 'patch') return this.squad.filter(o => (o.state === 'down' || (o.state === 'ok' && o.hp < o.max)) && dist(o, u) <= p.range && (o === u || this.sees(u, o)));
    if (id === 'arc' || id === 'mark') return this.inView().filter(m => dist(m, u) <= p.range && this.sees(u, m) && !(id === 'mark' && m.mark));
    if (id === 'lunge') { const R = this.range(u); return this.inView().filter(m => this.lungeAt(u, m, R)); }
    if (id === 'swap') return this.s.units.filter(o => o !== u && o.state === 'ok' && o.side !== 'item' && !(o.side === 'moth' && (def(o).still || def(o).big || !this.visible(o))) && dist(o, u) <= p.range && this.sees(u, o));
    if (id === 'salvo') return this.targets(u);
    return [];
  }
  boltOf(u) { return moveOf(u) * (pow(u, 'bolt').far || 1) + 0.01; }
  // the way to a tile next to a moth, if there is one within a single move
  lungeAt(u, m, R = this.range(u)) { const far = moveOf(u) * (pow(u, 'lunge').far || 1) + 0.01; let best = null, bc = 1e9; for (let z = m.z - 1; z <= m.z + 1; z++) for (let x = m.x - 1; x <= m.x + 1; x++) { const i = this.field.i(x, z), c = this.field.inside(x, z) ? R.cost.get(i) : undefined; if (c === undefined || c > far || c >= bc || !this.field.clear(x, z, m.x, m.z)) continue; bc = c; best = R.path(i).slice(1); } return best; }
  arcChain(t, u) { const hit = [t], most = 1 + pow(u, 'arc').jumps; while (hit.length < most) { const last = hit[hit.length - 1], n = this.moths.filter(m => !hit.includes(m) && dist(m, last) <= T.arcJump && this.visible(m)).sort((a, b) => dist(a, last) - dist(b, last))[0]; if (!n) break; hit.push(n); } return hit; }

  // one more action, even if they'd finished
  another(o, by) { o.ap = Math.max(o.ap, Math.min(2, o.ap + 1)); o.ow = o.shot = false; this.ev.push({ t: 'status', id: o.id, by: by.id, what: 'after' }); }
  // arg: a unit for ally and enemy powers, [x, z] for the ones you aim at the ground
  power(u, id, arg) {
    const p = pow(u, id); if (!this.can(u, id)) return [];
    const pay = () => { if (p.dmg || id === 'salvo') u.hid = false; if (p.cd) u.cd[id] = Math.max(1, p.cd - mod(u, 'cd') - (u.quick?.[id] || 0)); if (p.uses) u.uses[id]--; this.spend(u, p.cost, p.ends); };
    if (id === 'bolt') { const r = this.range(u), i = this.field.i(...arg), c = r.cost.get(i); if (!c || c > this.boltOf(u)) return []; pay(); this.say(null, 'bolt'); this.walk(u, r.path(i).slice(1), { quiet: true, how: 'bolt' }); if (has(u, 'rush')) u.rush = true; }
    else if (id === 'leap') {
      if (!this.leapSpots(u).some(s => s[0] === arg[0] && s[1] === arg[1])) return [];
      pay(); u.brace = u.curl = false; u.moved = true; const from = [u.x, u.z]; u.x = arg[0]; u.z = arg[1]; this.look(); this.ev.push({ t: 'leap', id: u.id, from, to: [...arg], vis: [...this.s.vis], foes: this.inView().map(m => m.id) }); if (this.high(u) > 1) this.say(u.id, 'leap'); this.notice(); this.rescue(u);
    } else if (id === 'thump') { const r = wide(p), hit = this.blast(u.x, u.z, r); pay(); this.ev.push({ t: 'thump', id: u.id, r }); this.shatter(u.x, u.z, r); this.noise(u.x, u.z); for (const m of hit) { this.harm(m, p.dmg + this.known(m), u, { stun: true }); if (has(u, 'clear') && m.state === 'ok' && !def(m).big && !def(m).still && !this.s.over) { this.shove(u, m, 2); this.trip(m); } } if (u.bonus) this.spend(u, 0); }
    else if (id === 'after') { if (!this.powerTargets(u, id).includes(arg)) return []; pay(); this.another(arg, u); if (has(u, 'pressure')) arg.calm = true; this.say(u.id, 'after'); }
    else if (id === 'barrier') {
      const cells = this.barrierTiles(u, arg[0], arg[1]); if (!cells.length || dist(u, { x: arg[0], z: arg[1] }) > p.range) return [];
      pay(); for (const [x, z] of cells) { const i = this.field.i(x, z); this.s.f.block[i] = 1.4; this.s.f.stand[i] = -1; } this.s.barriers.push({ cells, turns: p.turns }); this.look(); this.ev.push({ t: 'barrier', by: u.id, cells, vis: [...this.s.vis] }); this.say(u.id, 'barrier');
    } else if (id === 'frag') {
      if (dist(u, { x: arg[0], z: arg[1] }) > p.range) return [];
      const hit = this.blast(arg[0], arg[1], T.fragRadius, true); pay(); this.ev.push({ t: 'frag', id: u.id, x: arg[0], z: arg[1] }); this.noise(...arg); this.shatter(arg[0], arg[1], T.fragRadius);
      for (const m of hit) this.harm(m, p.dmg + this.known(m), u, { pierce: true });
    } else if (id === 'patch') { if (!this.powerTargets(u, id).includes(arg)) return []; pay(); const was = arg.state; if (arg.arms) this.lower(this.unit(arg.arms)); arg.state = 'ok'; arg.steady = false; arg.venom = 0; arg.hp = Math.min(arg.max, arg.hp + (was === 'down' ? (has(u, 'upyouget') ? 6 : 3) : p.heal)); if (was === 'down') arg.ap = has(u, 'upyouget') ? 2 : 0; this.look(); this.ev.push({ t: 'heal', id: arg.id, by: u.id, hp: arg.hp, up: was === 'down', vis: [...this.s.vis] }); this.say(...(was === 'down' && arg !== u ? [arg.id, 'back_up'] : [u.id, 'patch']));
      if (has(u, 'ward')) for (const o of this.up) if (o !== arg && o.hp < o.max && dist(o, arg) <= T.wardOf) { o.venom = 0; o.hp = Math.min(o.max, o.hp + p.heal); this.ev.push({ t: 'status', id: o.id, by: u.id, what: 'ward', hp: o.hp }); } }
    else if (id === 'arc') { if (!this.powerTargets(u, id).includes(arg)) return []; const hit = this.arcChain(arg, u); pay(); this.ev.push({ t: 'arc', id: u.id, ids: hit.map(m => m.id) }); this.say(u.id, 'arc'); this.noise(u.x, u.z); for (const m of hit) this.harm(m, p.dmg + this.known(m), u, { stun: true, pierce: true }); if (has(u, 'standclear') && hit.some(m => m.state === 'dead')) u.cd.arc = Math.min(u.cd.arc, 1); }
    else if (id === 'word') { pay(); u.ap = Math.min(2, u.ap + 1); u.ow = u.shot = false; this.ev.push({ t: 'status', id: u.id, what: 'word' }); }
    else if (id === 'slip') { pay(); u.hid = true; this.ev.push({ t: 'status', id: u.id, what: 'slip' }); this.say(u.id, 'slip'); }
    else if (id === 'guard') { pay(); u.guard = true; u.cut = []; this.ev.push({ t: 'status', id: u.id, what: 'guard' }); this.say(u.id, 'guard'); }
    else if (id === 'curl') { pay(); u.curl = true; this.ev.push({ t: 'status', id: u.id, what: 'curl', r: p.reach + 0.5 }); this.say(u.id, 'curl'); }
    else if (id === 'mark') { if (!this.powerTargets(u, id).includes(arg)) return []; pay(); const two = has(u, 'pair') && this.inView().filter(m => m !== arg && !m.mark && dist(m, arg) <= T.pair && this.sees(u, m)).sort((a, b) => dist(a, arg) - dist(b, arg))[0]; for (const m of [arg, two]) if (m) { m.mark = 2; m.soft = has(u, 'soft'); } this.ev.push({ t: 'status', id: arg.id, by: u.id, what: 'mark', ...(two && { also: two.id }) }); this.say(u.id, 'mark');
      const o = has(u, 'mind') && this.team.filter(o => o !== u && o.ammo > 0 && this.targets(o).includes(arg)).sort((a, b) => dist(a, arg) - dist(b, arg))[0]; if (o) { const ow = o.ow, moved = o.bonus; this.fire(o, arg, { free: true }); if (o.state === 'ok') { o.ow = ow; if (o.bonus && !moved) { o.bonus = false; this.another(o, o); } } } }
    else if (id === 'lunge') {
      const path = this.powerTargets(u, id).includes(arg) && this.lungeAt(u, arg); if (!path) return [];
      pay(); if (path.length) this.walk(u, path, { how: 'bolt' }); if (u.state === 'ok' && arg.state === 'ok' && Math.max(Math.abs(u.x - arg.x), Math.abs(u.z - arg.z)) <= 1) { this.ev.push({ t: 'cut', from: u.id, to: arg.id }); this.harm(arg, this.between(p.dmg) + mod(u, 'dmg') + (arg.mark ? T.markDmg : 0) + this.known(arg) + this.keen(u, arg), u); if (has(u, 'frenzy') && !u.redo && arg.state === 'dead' && u.state === 'ok') { u.redo = true; this.ready(u, 'lunge'); u.ap = Math.max(u.ap, 1); } if (u.bonus) this.spend(u, 0); }
    } else if (id === 'swap') {
      if (!this.powerTargets(u, id).includes(arg)) return []; pay(); const a = [u.x, u.z], b = [arg.x, arg.z]; [u.x, u.z] = b; [arg.x, arg.z] = a; u.brace = arg.brace = u.curl = arg.curl = false; u.moved = arg.moved = true; this.look(); if (arg.side === 'moth' && !arg.awake) for (const o of this.moths) if (o.pod === arg.pod) o.awake = true;
      this.ev.push({ t: 'swap', id: u.id, with: arg.id, from: a, to: b, vis: [...this.s.vis], foes: this.inView().map(m => m.id) }); this.say(u.id, 'swap'); if (has(u, 'static') && !this.s.over) { if (arg.side === 'moth') this.stagger(arg); else if (arg.side === 'squad' && !arg.alone) this.another(arg, u); } if (arg.side === 'moth') { this.trip(arg); this.riposte(arg); } if (arg.alone) this.join(arg, u); this.notice(); this.rescue(u);
    } else if (id === 'flare') { if (dist(u, { x: arg[0], z: arg[1] }) > p.range) return []; pay(); this.s.lit.push({ x: arg[0], z: arg[1], r: T.flareRadius, turns: p.turns }); this.look(); this.ev.push({ t: 'flare', id: u.id, x: arg[0], z: arg[1], vis: [...this.s.vis], foes: this.inView().map(m => m.id) }); this.say(u.id, 'flare'); this.noise(...arg); if (has(u, 'dazzle')) for (const m of this.moths) if (Math.hypot(m.x - arg[0], m.z - arg[1]) <= T.dazzle) this.stagger(m); }
    else if (id === 'salvo') { const hit = this.targets(u); if (!hit.length || u.ammo < 1) return []; pay(); this.say(u.id, 'salvo'); u.ammo--; hit.forEach((m, n) => { if (m.state === 'ok' && u.state === 'ok') this.fire(u, m, { salvo: true, more: n > 0 }); }); if (has(u, 'boo') && u.state === 'ok' && !this.s.over) { u.hid = true; this.ev.push({ t: 'status', id: u.id, what: 'shed' }); } }
    else if (id === 'channels') { pay(); this.ev.push({ t: 'status', id: u.id, what: 'channels' }); for (const o of this.team) if (o !== u) this.another(o, u); }
    else if (id === 'mine') { if (dist(u, { x: arg[0], z: arg[1] }) > p.range || this.field.standAt(...arg) !== 0 || this.at(...arg)) return []; pay(); this.s.mines.push({ x: arg[0], z: arg[1], by: u.id, ...(has(u, 'twice') && { left: 2 }) }); this.ev.push({ t: 'mine', id: u.id, x: arg[0], z: arg[1] }); this.say(u.id, 'mine'); }
    this.after(u); return this.done();
  }
  mineSpot(u, x, z) { return this.field.standAt(x, z) === 0 && !this.at(x, z) && dist(u, { x, z }) <= pow(u, 'mine').range && !this.s.mines.some(q => q.x === x && q.z === z); }
  after() { this.look(); if (this.s.side === 'squad') this.notice(); this.check(); }

  // ---- turns ----
  endTurn() {
    if (this.s.over || this.s.side !== 'squad') return [];
    this.s.side = 'moth'; this.ev.push({ t: 'turn', side: 'moth', turn: this.s.turn }); for (const m of this.moths) if (m.mark) m.mark--;
    for (const u of this.squad) if (u.state === 'down' && !u.steady && !u.arms) { u.bleed--; if (u.bleed <= 0 && this.stays(u)) continue; if (u.bleed <= 0) { u.state = 'dead'; this.ev.push({ t: 'dead', id: u.id, bled: true }); const f = this.team[0]; if (f) this.say(f.id, 'mate_dead'); this.check(); } else this.ev.push({ t: 'bleed', id: u.id, left: u.bleed }); }
    if (!this.s.over) this.level.doom ? this.level.doom(this) : mothTurn(this);
    if (!this.s.over && !this.level.doom) this.hatch();
    if (!this.s.over && this.kind === 'hold' && !this.s.failed && this.s.turn >= this.job.turns) this.finish('win');
    if (!this.s.over && this.s.wave !== null && !this.s.failed && --this.s.wave <= 0) { this.s.wave = this.job.every; if (!(this.kind === 'hold' && this.s.turn >= this.job.turns - 1)) this.reinforce(this.caller?.alone && this.caller); }
    if (!this.s.over) {
      this.s.side = 'squad'; this.s.turn++;
      for (const b of this.s.barriers) if (--b.turns <= 0) { for (const [x, z] of b.cells) { const i = this.field.i(x, z); this.s.f.block[i] = 0; this.s.f.stand[i] = 0; } this.ev.push({ t: 'barrierEnd', cells: b.cells }); }
      this.s.barriers = this.s.barriers.filter(b => b.turns > 0); for (const l of this.s.lit) if (l.turns && --l.turns <= 0) { l.r = -1; this.ev.push({ t: 'flareEnd', x: l.x, z: l.z }); } this.s.lit = this.s.lit.filter(l => l.r > 0);
      for (const u of this.squad) { u.shot = u.again = u.redo = u.rush = u.calm = false; u.ow = u.brace = u.red = u.bonus = u.guard = u.curl = u.hid = u.moved = false; if (u.state === 'ok' && mod(u, 'regen') && u.hp < u.max) { u.hp = Math.min(u.max, u.hp + mod(u, 'regen')); this.ev.push({ t: 'status', id: u.id, what: 'regen', hp: u.hp }); } if (u.state === 'ok') u.ap = u.web || u.daze ? 1 : 2; u.web = u.daze = false; if (u.venom && u.state === 'ok') { u.venom--; if (u.hp > 1) { u.hp--; this.ev.push({ t: 'venom', id: u.id, hp: u.hp, left: u.venom }); } } for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--; if (u.alone) this.holdOut(u); }
      this.look(); this.ev.push({ t: 'vis', vis: [...this.s.vis] }); this.notice();
      this.ev.push({ t: 'turn', side: 'squad', turn: this.s.turn });
    }
    return this.done();
  }
  hatch() {
    for (const nest of this.clutches) {
      if (!nest.awake || --nest.timer > 0) continue; nest.timer = T.nestEvery;
      if (this.moths.filter(m => m.hatched).length >= T.nestLimit) continue;
      const at = this.free(nest.x, nest.z + 2); if (!at) continue;
      const g = this.arrive('grub', at, { pod: 98, hatched: true }); if (this.visible(g)) this.say(null, 'hatch');
    }
  }
  arrive(kind, at, o) { const g = this.add({ side: 'moth', kind, x: at[0], z: at[1], awake: true, ...o }); this.ev.push({ t: 'spawn', id: g.id, x: g.x, z: g.z, seen: this.visible(g), edge: !o.hatched }); return g; }
  // More of them, from an edge of the street nobody is watching, and not on top of anybody
  reinforce(by) {
    const far = ([x, z]) => Math.min(...this.up.map(u => Math.hypot(u.x - x, u.z - z))), free = (this.level.edges || []).filter(([x, z]) => !this.at(x, z) && this.field.standAt(x, z) === 0), good = free.filter(p => far(p) >= 8 && !this.s.vis[this.field.i(...p)]), pool = good.length ? good : free.filter(p => far(p) >= 6); if (!pool.length) return;
    const at = by ? pool.sort((a, b) => Math.hypot(a[0] - by.x, a[1] - by.z) - Math.hypot(b[0] - by.x, b[1] - by.z))[this.roll(Math.min(3, pool.length))] : this.pick(pool), { who } = gang(() => this.rand(), Math.min(by?.alone ? T.callWave : 99, Math.max(1, this.level.wave || 1.6)), this.level.job?.night || 1); if (!who.length) return;
    const pod = 200 + this.s.next; for (const k of who) { const p = this.free(...at); if (p) this.arrive(k, p, { pod }); } this.say(null, by?.alone ? 'wave_flare' : 'wave_' + (at[0] === 0 ? 'west' : at[0] === this.field.w - 1 ? 'east' : 'north'));
  }
  finish(how) { if (this.s.over) return; this.s.over = how; if (how === 'win') { for (const u of this.squad) if (u.state === 'down') u.steady = true; if (this.kind !== 'rescue') this.s.stats.saved += this.civs.length; } else if (how === 'lose') for (const u of this.squad) if (u.state === 'down') u.state = 'dead'; this.ev.push({ t: 'over', win: how === 'win', how }); }
  check() {
    this.tow();
    if (this.s.over) return; const k = this.kind;
    if (!this.team.length) return this.finish('lose');
    if (this.s.failed) return;
    if (this.s.held) return; if (k === 'clutch') { if (!this.moths.length) this.finish('win'); }
    else if (k === 'last') { if (!this.clutches.length) this.finish('win'); }
    else if (k === 'beast') { if (!this.moths.some(m => def(m).big)) this.finish('win'); }
    else if (k === 'relight') { if (this.boxes.every(b => b.on)) this.finish('win'); }
    else if (k === 'rescue') { if (this.s.stats.saved >= this.job.need) { if (this.up.every(u => this.inZone(u)) && !this.strays.length) this.finish('win'); } else if (this.s.stats.saved + this.civs.length < this.job.need) this.fail('too_few'); }
    else if (k === 'join') { const c = this.caller; if (c.state === 'dead') this.fail('too_late'); else if (!c.alone && this.up.every(u => this.inZone(u)) && !this.strays.length) this.finish('win'); }
  }
}
